import { gradeExercise, type Exercise, type GradeResult } from '@level-up/content';
import { localExecutor as localC, sandboxExecutor as sandboxC, type CExecutor, type CSandbox } from '@level-up/grader-c';
import { localExecutor, sandboxExecutor, type JavaExecutor, type JavaSandbox } from '@level-up/grader-java';
import { LocalCliExecutor, SqlEngineError, VercelSandboxExecutor, type Engine, type SqlExecutor } from '@level-up/grader-sql';
import { describeError, logEvent } from '../../log.ts';

/** Port de correction, utilisé par le module Learning. */
export interface Grader {
  grade(exercise: Exercise, code: string, learnerId: string): Promise<GradeResult>;
}

/**
 * La correction n'a pas pu avoir lieu (moteur absent ou en panne, serveur saturé…). Ce n'est pas une erreur
 * de l'apprenant : la tentative n'est pas comptée, et le message lui dit quoi faire.
 */
export class GradingUnavailableError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'GradingUnavailableError';
  }
}

export interface GradingConfig {
  /** Instantané Vercel Sandbox avec MySQL 5.7 et 8.4 (production), lu à chaque correction SQL. */
  sqlSnapshotId?: () => Promise<string | undefined>;
  /** Moteurs MySQL locaux « hôte:port » (développement, CI). */
  mysql57Addr?: string;
  mysql84Addr?: string;
  /** Exécuteur SQL imposé (tests). */
  sqlExecutor?: (learnerId: string, snapshotId: string) => SqlExecutor;
  /** Vrai si l'instantané courant contient aussi le correcteur Java (préparé depuis son ajout). */
  javaSnapshotReady?: () => Promise<boolean>;
  /** Vrai si l'instantané courant contient aussi le correcteur C. */
  cSnapshotReady?: () => Promise<boolean>;
  /** JVM et gcc de la machine (développement, CI) au lieu de la sandbox de l'apprenant. */
  javaLocal?: boolean;
  /** Hors Vercel en production : l'exécution locale (sans isolation) est refusée, Java et C sont indisponibles. */
  javaLocalRefused?: boolean;
  /** Exécuteur Java imposé (tests). */
  javaExecutor?: (learnerId: string) => JavaExecutor;
  /** Exécuteur C imposé (tests). */
  cExecutor?: (learnerId: string) => CExecutor;
  /** Corrections PHP simultanées au maximum dans une instance (chacune occupe ~300 Mo). */
  phpConcurrency?: number;
  /** Durée maximale d'une correction, attente comprise, pour tous les langages (tests). Par défaut : DEADLINES. */
  deadlineMs?: number;
  /** Corrections en attente d'une place au plus, par file (PHP, Java local) ; au-delà, refus immédiat. */
  maxQueue?: number;
  /** Corrections lancées au plus par apprenant et par minute. */
  perMinute?: number;
  /** Horloge (tests). */
  now?: () => number;
}

/**
 * Durée maximale d'une correction, attente comprise ; la fonction Vercel est arrêtée à 120 s (vite.config.ts), et le
 * navigateur attend un peu plus longtemps. Java et C ont plus de temps : en mode write-tests, une JVM (ou une compilation) par version
 * boguée, l'une après l'autre (la sandbox n'a qu'un cœur, et run.sh arrête tous les processus de l'apprenant).
 */
export const DEADLINES = { java: 110_000, c: 110_000, other: 50_000 } as const;

export const MESSAGES = {
  sqlNotReady: 'Le moteur SQL n’est pas encore préparé : ouvre Réglages pour le préparer.',
  javaNotReady: 'Le moteur de correction Java n’est pas encore préparé : ouvre Réglages et prépare de nouveau le moteur. Ta tentative n’a pas été comptée.',
  javaLocalRefused:
    'La correction Java est désactivée sur ce serveur : hors de Vercel, ton code Java s’exécuterait sans isolation. Ta tentative n’a pas été comptée.',
  cNotReady: 'Le correcteur C n’est pas encore préparé : ouvre Réglages et prépare de nouveau le moteur. Ta tentative n’a pas été comptée.',
  cLocalRefused: 'La correction du C est désactivée sur ce serveur : hors de Vercel, ton code s’exécuterait sans isolation. Ta tentative n’a pas été comptée.',
  cDown: 'Le correcteur C n’a pas répondu : réessaie dans un instant. Ta tentative n’a pas été comptée.',
  javaDown: 'Le moteur Java n’a pas répondu : réessaie dans un instant. Ta tentative n’a pas été comptée.',
  snapshotMissing: 'L’instantané du moteur SQL est introuvable : prépare-le de nouveau dans Réglages. Ta tentative n’a pas été comptée.',
  quota: 'Le quota gratuit de Vercel Sandbox est atteint pour le moment : réessaie plus tard. Ta tentative n’a pas été comptée.',
  forbidden: 'L’application n’a pas accès à Vercel Sandbox (identifiants du projet) : vérifie la configuration. Ta tentative n’a pas été comptée.',
  sqlDown: 'Le moteur SQL n’a pas répondu : réessaie dans un instant. Ta tentative n’a pas été comptée.',
  internal: 'La correction a rencontré un problème interne : réessaie dans un instant. Ta tentative n’a pas été comptée.',
  deadline: 'La correction a pris trop de temps : réessaie dans un instant. Ta tentative n’a pas été comptée.',
  inFlight: 'Une correction de ton code est déjà en cours : attends son résultat avant de soumettre de nouveau. Ta tentative n’a pas été comptée.',
  tooFast: 'Tu as lancé beaucoup de corrections en une minute : attends un peu avant de soumettre de nouveau. Ta tentative n’a pas été comptée.',
  busy: 'Le serveur corrige déjà beaucoup de soumissions : réessaie dans un instant. Ta tentative n’a pas été comptée.',
} as const;

/**
 * Correcteurs Java et C hors Vercel (SITE-03) : la JVM ou le gcc de la machine exécute le code sans isolation. Elle sert en
 * développement (`isDev`) ; dans une application construite, ou avec NODE_ENV=production, elle est refusée, sauf
 * dérogation explicite LEVEL_UP_UNSAFE_LOCAL_JAVA=1 (tests, CI). Sur Vercel, la sandbox de l'apprenant corrige.
 */
export function javaMode(env: Record<string, string | undefined>, isDev: boolean): { javaLocal: boolean; javaLocalRefused: boolean } {
  if (env.VERCEL) return { javaLocal: false, javaLocalRefused: false };
  const production = !isDev || env.NODE_ENV === 'production';
  const allowed = !production || env.LEVEL_UP_UNSAFE_LOCAL_JAVA === '1';
  return { javaLocal: allowed, javaLocalRefused: !allowed };
}

const parseAddr = (v: string) => {
  const [host, port] = v.split(':');
  return { host: host || '127.0.0.1', port: Number(port || 3306) };
};

/**
 * Sémaphore : au plus `max` tâches à la fois, les autres attendent leur tour. La file d'attente est bornée
 * (`maxQueue`) : au-delà, la tâche est refusée tout de suite (GradingUnavailableError) au lieu d'attendre sans fin.
 */
export function limiter(max: number, maxQueue = Infinity) {
  let active = 0;
  const queue: (() => void)[] = [];
  return async <T>(task: () => Promise<T>): Promise<T> => {
    if (active >= max) {
      if (queue.length >= maxQueue) throw new GradingUnavailableError(MESSAGES.busy);
      await new Promise<void>((resolve) => queue.push(resolve));
    }
    active++;
    try {
      return await task();
    } finally {
      active--;
      queue.shift()?.();
    }
  };
}

function withDeadline<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new GradingUnavailableError(MESSAGES.deadline)), ms);
  });
  return Promise.race([promise, deadline]).finally(() => clearTimeout(timer));
}

function sqlFailureMessage(e: unknown, fallback: string = MESSAGES.sqlDown): string {
  if (e instanceof SqlEngineError) {
    if (e.reason === 'snapshot_missing') return MESSAGES.snapshotMissing;
    if (e.reason === 'quota') return MESSAGES.quota;
    if (e.reason === 'forbidden') return MESSAGES.forbidden;
  }
  return fallback;
}

/** Exécuteur qui retient la dernière erreur de la sandbox : le correcteur la réduit à un message, on garde sa cause. */
function tracking<Run, Out>(inner: { exec(run: Run): Promise<Out> }) {
  const state: { lastError?: unknown } = {};
  const executor = {
    async exec(run: Run): Promise<Out> {
      try {
        return await inner.exec(run);
      } catch (e) {
        state.lastError = e;
        throw e;
      }
    },
  };
  return { executor, state };
}

export function createGrader(config: GradingConfig): Grader {
  const sandboxes = new Map<string, { snapshotId: string; executor: SqlExecutor }>();
  const maxQueue = config.maxQueue ?? 8;
  const runPhp = limiter(config.phpConcurrency ?? 2, maxQueue);
  const runLocalCode = limiter(2, maxQueue);
  // Débit par apprenant (par instance) : une correction à la fois, et au plus `perMinute` par minute.
  const perMinute = config.perMinute ?? 20;
  const clock = config.now ?? Date.now;
  const inFlight = new Set<string>();
  const recent = new Map<string, number[]>();
  /** Réserve une place pour l'apprenant, ou lève une erreur qui lui dit d'attendre. */
  const admit = (learnerId: string) => {
    if (inFlight.has(learnerId)) throw new GradingUnavailableError(MESSAGES.inFlight);
    const now = clock();
    const times = (recent.get(learnerId) ?? []).filter((t) => t > now - 60_000);
    if (times.length >= perMinute) {
      recent.set(learnerId, times);
      throw new GradingUnavailableError(MESSAGES.tooFast);
    }
    times.push(now);
    recent.set(learnerId, times);
    inFlight.add(learnerId);
  };
  const javaBySandbox = new WeakMap<SqlExecutor, JavaExecutor>();
  const cBySandbox = new WeakMap<SqlExecutor, CExecutor>();
  let javaLocal: JavaExecutor | undefined;
  let local: SqlExecutor | undefined;
  if (config.mysql57Addr && config.mysql84Addr) {
    local = new LocalCliExecutor({
      endpoints: { '5.7': parseAddr(config.mysql57Addr), '8.4': parseAddr(config.mysql84Addr) } as Record<Engine, { host: string; port: number }>,
    });
  }
  const makeExecutor = config.sqlExecutor ?? ((learnerId, snapshotId) => new VercelSandboxExecutor({ snapshotId, owner: learnerId.slice(0, 8) }));

  const sqlExecutorFor = async (learnerId: string): Promise<SqlExecutor | undefined> => {
    if (local) return local;
    const snapshotId = await config.sqlSnapshotId?.();
    if (!snapshotId) return undefined;
    let entry = sandboxes.get(learnerId);
    if (!entry || entry.snapshotId !== snapshotId) {
      entry = { snapshotId, executor: makeExecutor(learnerId, snapshotId) };
      sandboxes.set(learnerId, entry);
    }
    return entry.executor;
  };

  /** Java tourne dans la même sandbox que MySQL : une machine par apprenant, isolée, sans réseau. */
  const javaExecutorFor = async (learnerId: string): Promise<JavaExecutor | undefined> => {
    if (config.javaExecutor) return config.javaExecutor(learnerId);
    if (config.javaLocal) return (javaLocal ??= localExecutor());
    if (config.javaLocalRefused) return undefined;
    if (!(await config.javaSnapshotReady?.())) return undefined;
    const sql = await sqlExecutorFor(learnerId);
    if (!(sql instanceof VercelSandboxExecutor)) return undefined;
    let java = javaBySandbox.get(sql);
    if (!java) {
      java = sandboxExecutor({ withSandbox: (fn) => sql.withSandbox((sbx) => fn(sbx as unknown as JavaSandbox)) });
      javaBySandbox.set(sql, java);
    }
    return java;
  };

  /** Le C aussi : même sandbox, autre utilisateur sans droits. */
  const cExecutorFor = async (learnerId: string): Promise<CExecutor | undefined> => {
    if (config.cExecutor) return config.cExecutor(learnerId);
    if (config.javaLocal) return localC();
    if (config.javaLocalRefused) return undefined;
    if (!(await config.cSnapshotReady?.())) return undefined;
    const sql = await sqlExecutorFor(learnerId);
    if (!(sql instanceof VercelSandboxExecutor)) return undefined;
    let c = cBySandbox.get(sql);
    if (!c) {
      c = sandboxC({ withSandbox: (fn) => sql.withSandbox((sbx) => fn(sbx as unknown as CSandbox)) });
      cBySandbox.set(sql, c);
    }
    return c;
  };

  const gradeNow = async (exercise: Exercise, code: string, learnerId: string): Promise<GradeResult> => {
    if (exercise.type === 'java') {
      const base = await javaExecutorFor(learnerId);
      if (!base) throw new GradingUnavailableError(config.javaLocalRefused ? MESSAGES.javaLocalRefused : MESSAGES.javaNotReady);
      const { executor, state } = tracking(base);
      try {
        const grade = () => gradeExercise(exercise, code, { javaExecutor: executor });
        return await (config.javaLocal ? runLocalCode(grade) : grade());
      } catch (e) {
        logEvent('error', 'grading.java_engine_failed', { slug: exercise.slug, error: describeError(state.lastError ?? e) });
        throw new GradingUnavailableError(sqlFailureMessage(state.lastError, MESSAGES.javaDown), { cause: state.lastError ?? e });
      }
    }
    if (exercise.type === 'c') {
      const base = await cExecutorFor(learnerId);
      if (!base) throw new GradingUnavailableError(config.javaLocalRefused ? MESSAGES.cLocalRefused : MESSAGES.cNotReady);
      const { executor, state } = tracking(base);
      try {
        const grade = () => gradeExercise(exercise, code, { cExecutor: executor });
        return await (config.javaLocal ? runLocalCode(grade) : grade());
      } catch (e) {
        logEvent('error', 'grading.c_engine_failed', { slug: exercise.slug, error: describeError(state.lastError ?? e) });
        throw new GradingUnavailableError(sqlFailureMessage(state.lastError, MESSAGES.cDown), { cause: state.lastError ?? e });
      }
    }
    if (exercise.type === 'sql') {
      const sqlExecutor = await sqlExecutorFor(learnerId);
      if (!sqlExecutor) throw new GradingUnavailableError(MESSAGES.sqlNotReady);
      try {
        return await gradeExercise(exercise, code, { sqlExecutor });
      } catch (e) {
        logEvent('error', 'grading.sql_engine_failed', { slug: exercise.slug, error: describeError(e) });
        throw new GradingUnavailableError(sqlFailureMessage(e), { cause: e });
      }
    }
    try {
      return await runPhp(() => gradeExercise(exercise, code));
    } catch (e) {
      // Le thread de correction a planté (erreur interne de php-wasm…) : on journalise le détail, l'apprenant voit un message simple.
      logEvent('error', 'grading.php_internal', { slug: exercise.slug, error: describeError(e) });
      throw new GradingUnavailableError(MESSAGES.internal, { cause: e });
    }
  };

  return {
    async grade(exercise, code, learnerId) {
      const started = performance.now();
      const deadlineMs = config.deadlineMs ?? (exercise.type === 'java' || exercise.type === 'c' ? DEADLINES[exercise.type] : DEADLINES.other);
      try {
        admit(learnerId);
        // La place n'est libérée qu'à la vraie fin de la correction, même si le délai maximal a déjà répondu à
        // l'apprenant : sinon des corrections abandonnées mais toujours en cours pourraient s'empiler. Filet de
        // sécurité : un moteur qui ne répondrait jamais ne bloque pas l'apprenant au-delà de deux délais maximaux.
        const work = gradeNow(exercise, code, learnerId);
        const release = () => {
          clearTimeout(stuck);
          inFlight.delete(learnerId);
        };
        const stuck = setTimeout(release, 2 * deadlineMs);
        stuck.unref?.();
        work.then(release, release);
        const result = await withDeadline(work, deadlineMs);
        logEvent('info', 'grading.done', {
          slug: exercise.slug,
          type: exercise.type,
          ok: result.ok,
          durationMs: Math.round(performance.now() - started),
          codeLength: code.length,
        });
        return result;
      } catch (e) {
        const unavailable = e instanceof GradingUnavailableError ? e : new GradingUnavailableError(MESSAGES.internal, { cause: e });
        logEvent('warn', 'grading.unavailable', {
          slug: exercise.slug,
          type: exercise.type,
          durationMs: Math.round(performance.now() - started),
          reason: unavailable.message,
          ...(e instanceof GradingUnavailableError ? {} : { error: describeError(e) }),
        });
        throw unavailable;
      }
    },
  };
}
