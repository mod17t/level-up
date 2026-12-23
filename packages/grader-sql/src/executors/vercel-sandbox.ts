import { randomUUID } from 'node:crypto';
import { Sandbox } from '@vercel/sandbox';
import type { SqlExecutor, SqlRunRequest, SqlRunResult } from '../types.ts';
import { buildRunScript, parseScriptOutput, toRunResult } from '../script.ts';
import { parseBatchOutput } from '../tsv.ts';

/** Ce dont l'exécuteur a besoin d'une sandbox (sous-ensemble de `Sandbox`, remplaçable dans les tests). */
export interface SandboxHandle {
  readonly name: string;
  readonly expiresAt?: Date | undefined;
  mkDir(path: string, opts?: { signal?: AbortSignal }): Promise<unknown>;
  writeFiles(files: { path: string; content: string | Uint8Array; mode?: number }[], opts?: { signal?: AbortSignal }): Promise<unknown>;
  runCommand(cmd: string, args: string[], opts?: { timeoutMs?: number; signal?: AbortSignal }): Promise<{ exitCode: number; stdout(): Promise<string> }>;
  extendTimeout(duration: number, opts?: { signal?: AbortSignal }): Promise<unknown>;
}

/** Ce dont l'exécuteur a besoin du SDK Vercel Sandbox (remplaçable dans les tests). */
export interface SandboxApi {
  list(params: { tags: Record<string, string>; signal?: AbortSignal }): Promise<{ sandboxes: { name: string; status?: string }[] }>;
  get(params: { name: string; signal?: AbortSignal }): Promise<SandboxHandle & { readonly status?: string }>;
  create(params: Record<string, unknown> & { signal?: AbortSignal }): Promise<SandboxHandle>;
}

const sdk: SandboxApi = {
  list: (p) => Sandbox.list(p),
  get: (p) => Sandbox.get(p),
  create: (p) => Sandbox.create(p as Parameters<typeof Sandbox.create>[0]),
};

export interface VercelSandboxOptions {
  /** Instantané préparé par apps/web/src/lib/server/modules/sql-engine (page Réglages) (MySQL 5.7 et 8.4 installés). */
  snapshotId: string;
  /** Une sandbox par apprenant : elle est réutilisée tant qu'elle tourne. */
  owner: string;
  region?: 'fra1' | 'cdg1' | 'iad1';
  /** Durée de vie d'une sandbox inactive avant arrêt automatique (10 minutes par défaut). */
  lifetimeMs?: number;
  /** SDK à utiliser (tests). */
  api?: SandboxApi;
}

/** Délais maximaux des appels au service Vercel Sandbox : sans eux, un appel bloqué durerait jusqu'à l'arrêt de la fonction. */
export const SANDBOX_TIMEOUTS = { list: 5_000, get: 5_000, create: 30_000, files: 10_000, command: 30_000, extend: 5_000 };

export type SqlEngineFailure = 'snapshot_missing' | 'quota' | 'forbidden' | 'timeout' | 'unavailable';

/** Le moteur SQL n'a pas pu exécuter la requête (panne d'infrastructure, pas une erreur de l'apprenant). */
export class SqlEngineError extends Error {
  readonly reason: SqlEngineFailure;
  constructor(reason: SqlEngineFailure, message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'SqlEngineError';
    this.reason = reason;
  }
}

/** Classe une erreur du SDK (APIError : `response.status`, `json.error.code`) ou du réseau. */
export function classifySandboxError(error: unknown): SqlEngineError {
  if (error instanceof SqlEngineError) return error;
  const e = error as { name?: string; message?: string; response?: { status?: number }; json?: { error?: { code?: string; message?: string } } };
  const status = e?.response?.status;
  const code = e?.json?.error?.code ?? '';
  const text = `${code} ${e?.json?.error?.message ?? ''} ${e?.message ?? ''}`;
  if (/snapshot/i.test(text) && (status === 404 || status === 410 || /not.?found/i.test(text))) {
    return new SqlEngineError('snapshot_missing', 'Instantané du moteur SQL introuvable.', { cause: error });
  }
  if (status === 429 || status === 402 || /quota|limit|rate/i.test(code)) return new SqlEngineError('quota', 'Quota Vercel Sandbox atteint.', { cause: error });
  if (status === 401 || status === 403) return new SqlEngineError('forbidden', 'Accès à Vercel Sandbox refusé.', { cause: error });
  if (e?.name === 'TimeoutError' || e?.name === 'AbortError') return new SqlEngineError('timeout', 'Vercel Sandbox ne répond pas à temps.', { cause: error });
  return new SqlEngineError('unavailable', 'Vercel Sandbox indisponible.', { cause: error });
}

/** Erreur définitive : inutile de réessayer avec une autre sandbox. */
const isFinal = (e: SqlEngineError) => e.reason === 'snapshot_missing' || e.reason === 'quota' || e.reason === 'forbidden';

/**
 * Exécute les requêtes dans une micro-VM Vercel Sandbox, sans aucun accès réseau.
 * Les moteurs MySQL démarrent à la première requête (0,4 s pour 5.7, 0,7 s pour 8.4).
 *
 * Fiabilité :
 * - l'état `status` d'un objet Sandbox est celui de la dernière réponse de l'API, jamais rafraîchi :
 *   une sandbox arrêtée (délai de 10 minutes écoulé) peut encore s'y dire « running ». On ne s'y fie donc pas :
 *   on utilise la date d'expiration connue, et si l'exécution échoue sur la sandbox réutilisée, on l'oublie
 *   et on réessaie une fois sur une sandbox neuve ;
 * - un seul démarrage à la fois par exécuteur : des corrections simultanées partagent la même sandbox ;
 * - chaque appel au service a un délai maximal ; les erreurs sont classées (instantané supprimé, quota…).
 */
export class VercelSandboxExecutor implements SqlExecutor {
  private readonly opts: Required<Omit<VercelSandboxOptions, 'api'>>;
  private readonly api: SandboxApi;
  private current: Promise<SandboxHandle> | undefined;

  constructor(opts: VercelSandboxOptions) {
    const { api, ...rest } = opts;
    this.opts = { region: 'fra1', lifetimeMs: 10 * 60_000, ...rest };
    this.api = api ?? sdk;
  }

  /** Sandbox partagée par les corrections en cours ; démarrée une seule fois même si plusieurs la demandent ensemble. */
  private acquire(fresh = false): Promise<SandboxHandle> {
    if (!this.current) {
      const pending = this.findOrCreate(fresh);
      this.current = pending;
      // Un démarrage raté n'est pas mémorisé : la prochaine correction recommencera.
      pending.catch(() => this.forget(pending));
    }
    return this.current;
  }

  private forget(p: Promise<SandboxHandle> | undefined) {
    if (p && this.current === p) this.current = undefined;
  }

  private async findOrCreate(fresh: boolean): Promise<SandboxHandle> {
    const tags = { owner: `level-up-sql-${this.opts.owner}` };
    if (!fresh) {
      // Sandbox laissée par une autre instance de la fonction : on la reprend. En cas de lenteur ou d'échec, on en crée une.
      const { sandboxes } = await this.api.list({ tags, signal: AbortSignal.timeout(SANDBOX_TIMEOUTS.list) }).catch(() => ({ sandboxes: [] }));
      for (const candidate of sandboxes.filter((s) => s.status === 'running')) {
        const s = await this.api.get({ name: candidate.name, signal: AbortSignal.timeout(SANDBOX_TIMEOUTS.get) }).catch(() => undefined);
        if (s && s.status === 'running' && !expiresSoon(s)) return s;
      }
    }
    try {
      return await this.api.create({
        name: `sql-${this.opts.owner}-${Date.now()}`,
        source: { type: 'snapshot', snapshotId: this.opts.snapshotId },
        networkPolicy: 'deny-all',
        resources: { vcpus: 1 },
        timeout: this.opts.lifetimeMs,
        persistent: false,
        region: this.opts.region,
        tags,
        signal: AbortSignal.timeout(SANDBOX_TIMEOUTS.create),
      });
    } catch (e) {
      throw classifySandboxError(e);
    }
  }

  async run(req: SqlRunRequest): Promise<SqlRunResult> {
    return this.withSandbox((sbx) => this.execute(sbx, req));
  }

  /**
   * Prête la sandbox de l'apprenant à `fn` (le correcteur Java s'en sert aussi : l'instantané contient le JDK).
   * Même fiabilité que pour SQL : une sandbox qui expire est remplacée, et si `fn` échoue sur la sandbox
   * réutilisée, on réessaie une fois sur une neuve. `fn` ne doit lever qu'en cas de panne, jamais pour une
   * erreur de l'apprenant.
   */
  async withSandbox<T>(fn: (sbx: SandboxHandle) => Promise<T>): Promise<T> {
    const first = this.acquire();
    const sbx = await first;
    if (expiresSoon(sbx)) {
      this.forget(first);
      return this.use(await this.acquire(true), fn);
    }
    try {
      return await this.use(sbx, fn);
    } catch (e) {
      const failure = classifySandboxError(e);
      // La sandbox réutilisée est sans doute arrêtée : on l'oublie et on réessaie une fois sur une sandbox neuve.
      this.forget(first);
      if (isFinal(failure)) throw failure;
      return this.use(await this.acquire(true), fn);
    }
  }

  private async use<T>(sbx: SandboxHandle, fn: (sbx: SandboxHandle) => Promise<T>): Promise<T> {
    try {
      const result = await fn(sbx);
      // Sandbox utilisée : on repousse son arrêt si elle approche de la fin de sa durée de vie.
      if (expiresSoon(sbx, 5 * 60_000)) await sbx.extendTimeout(5 * 60_000, { signal: AbortSignal.timeout(SANDBOX_TIMEOUTS.extend) }).catch(() => undefined);
      return result;
    } catch (e) {
      throw classifySandboxError(e);
    }
  }

  private async execute(sbx: SandboxHandle, req: SqlRunRequest): Promise<SqlRunResult> {
    const engine = req.engine === '5.7' ? '57' : '84';
    const dir = `/vercel/run/${randomUUID()}`;
    const { script, boundary } = buildRunScript({
      mysql: `/vercel/mysql/m84/bin/mysql -S /vercel/mysql/run/${engine}.sock`,
      dir,
      timeoutMs: req.timeoutMs ?? 3000,
      ensureEngine: `[ -S /vercel/mysql/run/${engine}.sock ] || /vercel/mysql/start.sh ${engine}`,
      // Client 8.4.7 (≥ 8.4.3) : désactive aussi la commande \! (shell), en plus de --binary-mode.
      learnerFlags: '--skip-system-command',
    });
    await sbx.mkDir(dir, { signal: AbortSignal.timeout(SANDBOX_TIMEOUTS.files) }).catch(() => undefined);
    await sbx.writeFiles(
      [
        { path: `${dir}/setup.sql`, content: req.setupSql },
        { path: `${dir}/query.sql`, content: req.query },
        { path: `${dir}/run.sh`, content: script, mode: 0o755 },
      ],
      { signal: AbortSignal.timeout(SANDBOX_TIMEOUTS.files) },
    );
    const cmd = await sbx.runCommand('bash', [`${dir}/run.sh`], {
      timeoutMs: SANDBOX_TIMEOUTS.command,
      signal: AbortSignal.timeout(SANDBOX_TIMEOUTS.command + 5_000),
    });
    const stdout = await cmd.stdout();
    void sbx.runCommand('rm', ['-rf', dir]).catch(() => undefined);
    const parsed = parseScriptOutput(stdout, boundary);
    // Le script n'est pas allé au bout (commande tuée, machine arrêtée) ou MySQL ne démarre pas :
    // c'est une panne du moteur, pas une erreur de l'apprenant.
    if (parsed.adminError || (!stdout.includes(`${boundary} EXIT`) && !parsed.setupError)) {
      throw new SqlEngineError('unavailable', `Le moteur MySQL ${req.engine} n'a pas répondu (code ${cmd.exitCode}).`);
    }
    return toRunResult(req.engine, parsed, parseBatchOutput);
  }
}

/** La sandbox s'arrête-t-elle bientôt (ou est-elle déjà arrêtée) d'après la date d'expiration connue ? */
function expiresSoon(s: SandboxHandle, marginMs = 15_000): boolean {
  const at = s.expiresAt?.getTime();
  return at !== undefined && at - Date.now() < marginMs;
}
