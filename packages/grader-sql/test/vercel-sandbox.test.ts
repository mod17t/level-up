// Fiabilité de l'exécuteur Vercel Sandbox, avec un double du SDK (aucun appel à Vercel).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { VercelSandboxExecutor, SqlEngineError, type SandboxApi, type SandboxHandle } from '../src/index.ts';

/** Sortie d'une exécution réussie, avec le marqueur aléatoire que le script écrit (`B=__LVLUP_…__`). */
const okOutput = (boundary: string) => `${boundary} EXIT 0\n${boundary} SIZE 4\n${boundary} STDERR\n\n${boundary} STDOUT\nn\n1\n`;
const REQ = { engine: '8.4' as const, setupSql: 'CREATE TABLE t (n INT);', query: 'SELECT 1 AS n' };

/** Erreur au format du SDK (APIError : `response.status`, `json.error.code`). */
const apiError = (status: number, code = '') => Object.assign(new Error(code || `HTTP ${status}`), { response: { status }, json: { error: { code } } });

interface FakeOptions {
  /** Sandboxes « running » que renvoie la liste (laissées par une autre instance). */
  listed?: string[];
  listDelayMs?: number;
  createError?: Error;
  createDelayMs?: number;
}

/** Double du SDK. Une sandbox « morte » échoue comme une sandbox arrêtée (410), tout en se disant encore « running ». */
function fakeApi(o: FakeOptions = {}) {
  const dead = new Set<string>();
  const created: string[] = [];
  const commands: string[] = [];
  const handle = (name: string, expiresAt = new Date(Date.now() + 10 * 60_000)): SandboxHandle & { status: string } => {
    /** Marqueur de chaque script écrit, par chemin : des corrections simultanées partagent la sandbox. */
    const boundaries = new Map<string, string>();
    return {
      name,
      status: 'running',
      expiresAt,
      async mkDir() {
        if (dead.has(name)) throw apiError(410);
      },
      async writeFiles(files) {
        if (dead.has(name)) throw apiError(410);
        for (const f of files) {
          const m = typeof f.content === 'string' ? f.content.match(/^B=(__LVLUP_[a-f0-9]+__)$/m) : null;
          if (m) boundaries.set(f.path, m[1]!);
        }
      },
      async runCommand(cmd, args) {
        if (dead.has(name)) throw apiError(410);
        commands.push(`${name}:${cmd}`);
        return {
          exitCode: 0,
          stdout: async () => (cmd === 'bash' ? okOutput(boundaries.get(args[0] ?? '') ?? '') : ''),
        };
      },
      async extendTimeout() {
        if (dead.has(name)) throw apiError(410);
      },
    };
  };
  const wait = (ms = 0, signal?: AbortSignal) =>
    new Promise<void>((resolve, reject) => {
      const t = setTimeout(resolve, ms);
      signal?.addEventListener('abort', () => {
        clearTimeout(t);
        reject(signal.reason);
      });
    });
  const api: SandboxApi = {
    async list({ signal }) {
      await wait(o.listDelayMs, signal);
      return { sandboxes: (o.listed ?? []).map((name) => ({ name, status: 'running' })) };
    },
    async get({ name }) {
      return handle(name);
    },
    async create(params) {
      await wait(o.createDelayMs);
      if (o.createError) throw o.createError;
      const name = String(params.name) + '-' + created.length;
      created.push(name);
      return handle(name);
    },
  };
  return { api, dead, created, commands, handle };
}

test('réutilise la sandbox entre deux requêtes tant qu’elle tourne', async () => {
  const f = fakeApi();
  const ex = new VercelSandboxExecutor({ snapshotId: 'snap', owner: 'moi', api: f.api });
  assert.deepEqual(await ex.run(REQ), { ok: true, columns: ['n'], rows: [['1']] });
  assert.equal((await ex.run(REQ)).ok, true);
  assert.equal(f.created.length, 1);
});

test('sandbox arrêtée entre deux requêtes (10 min) : nouvelle tentative sur une sandbox neuve, puis elle est gardée', async () => {
  const f = fakeApi();
  const ex = new VercelSandboxExecutor({ snapshotId: 'snap', owner: 'moi', api: f.api });
  await ex.run(REQ);
  f.dead.add(f.created[0]!); // arrêtée par Vercel, mais l'objet local se dit toujours « running »
  assert.equal((await ex.run(REQ)).ok, true);
  assert.equal(f.created.length, 2);
  // La référence morte n'est plus utilisée.
  assert.equal((await ex.run(REQ)).ok, true);
  assert.equal(f.created.length, 2);
});

test('sandbox expirée d’après sa date connue : on n’essaie même pas de s’en servir', async () => {
  const f = fakeApi();
  const expired = f.handle('ancienne', new Date(Date.now() - 1000));
  f.api.get = async () => expired;
  const ex = new VercelSandboxExecutor({
    snapshotId: 'snap',
    owner: 'moi',
    api: { ...f.api, list: async () => ({ sandboxes: [{ name: 'ancienne', status: 'running' }] }) },
  });
  assert.equal((await ex.run(REQ)).ok, true);
  assert.equal(f.created.length, 1);
  assert.ok(!f.commands.some((c) => c.startsWith('ancienne')));
});

test('deux corrections simultanées ne créent qu’une seule sandbox', async () => {
  const f = fakeApi({ createDelayMs: 30 });
  const ex = new VercelSandboxExecutor({ snapshotId: 'snap', owner: 'moi', api: f.api });
  const results = await Promise.all([ex.run(REQ), ex.run(REQ), ex.run(REQ)]);
  assert.ok(results.every((r) => r.ok));
  assert.equal(f.created.length, 1);
});

test('deux corrections simultanées sur une sandbox morte ne recréent qu’une sandbox', async () => {
  const f = fakeApi();
  const ex = new VercelSandboxExecutor({ snapshotId: 'snap', owner: 'moi', api: f.api });
  await ex.run(REQ);
  f.dead.add(f.created[0]!);
  const results = await Promise.all([ex.run(REQ), ex.run(REQ)]);
  assert.ok(results.every((r) => r.ok));
  assert.equal(f.created.length, 2);
});

test('Sandbox.list trop lent : on n’attend pas, on crée une sandbox', async () => {
  const f = fakeApi({ listDelayMs: 60_000 });
  const ex = new VercelSandboxExecutor({ snapshotId: 'snap', owner: 'moi', api: f.api });
  const started = Date.now();
  assert.equal((await ex.run(REQ)).ok, true);
  assert.ok(Date.now() - started < 8_000, `trop long : ${Date.now() - started} ms`);
  assert.equal(f.created.length, 1);
});

test('reprend la sandbox d’une autre instance trouvée par son étiquette', async () => {
  const f = fakeApi({ listed: ['sql-moi-ailleurs'] });
  const ex = new VercelSandboxExecutor({ snapshotId: 'snap', owner: 'moi', api: f.api });
  assert.equal((await ex.run(REQ)).ok, true);
  assert.equal(f.created.length, 0);
  assert.ok(f.commands[0]?.startsWith('sql-moi-ailleurs'));
});

test('instantané supprimé : erreur classée, sans boucle de recréation', async () => {
  const f = fakeApi({ createError: apiError(410, 'snapshot_not_found') });
  const ex = new VercelSandboxExecutor({ snapshotId: 'snap', owner: 'moi', api: f.api });
  await assert.rejects(ex.run(REQ), (e: unknown) => e instanceof SqlEngineError && e.reason === 'snapshot_missing');
  // L'échec n'est pas mémorisé : une fois l'instantané refait, la correction suivante fonctionne.
  f.api.create = async (p) => f.handle(String(p.name));
  assert.equal((await ex.run(REQ)).ok, true);
});

test('quota épuisé : erreur classée', async () => {
  const f = fakeApi({ createError: apiError(429) });
  const ex = new VercelSandboxExecutor({ snapshotId: 'snap', owner: 'moi', api: f.api });
  await assert.rejects(ex.run(REQ), (e: unknown) => e instanceof SqlEngineError && e.reason === 'quota');
});

test('runCommand qui échoue deux fois : erreur « moteur indisponible », pas un message de requête refusée', async () => {
  const f = fakeApi();
  const ex = new VercelSandboxExecutor({ snapshotId: 'snap', owner: 'moi', api: f.api });
  await ex.run(REQ);
  const realCreate = f.api.create;
  f.api.create = async (p) => {
    const s = await realCreate(p);
    f.dead.add(s.name);
    return s;
  };
  f.dead.add(f.created[0]!);
  await assert.rejects(ex.run(REQ), (e: unknown) => e instanceof SqlEngineError && e.reason === 'unavailable');
});

test('sortie de script tronquée (commande tuée) : traitée comme une panne et rejouée', async () => {
  const f = fakeApi();
  let calls = 0;
  const realCreate = f.api.create;
  f.api.create = async (p) => {
    const s = await realCreate(p);
    const run = s.runCommand.bind(s);
    s.runCommand = async (cmd, args, opts) => {
      if (cmd === 'bash' && calls++ === 0) return { exitCode: 137, stdout: async () => '' };
      return run(cmd, args, opts);
    };
    return s;
  };
  const ex = new VercelSandboxExecutor({ snapshotId: 'snap', owner: 'moi', api: f.api });
  assert.equal((await ex.run(REQ)).ok, true);
  assert.equal(f.created.length, 2);
});

test('withSandbox : le correcteur Java partage la sandbox de l’apprenant avec SQL', async () => {
  const f = fakeApi();
  const ex = new VercelSandboxExecutor({ snapshotId: 'snap', owner: 'moi', api: f.api });
  await ex.run(REQ);
  const name = await ex.withSandbox(async (sbx) => sbx.name);
  assert.equal(name, f.created[0]);
  assert.equal(f.created.length, 1);
});

test('withSandbox : sandbox morte, une seule nouvelle tentative sur une neuve ; panne définitive classée', async () => {
  const f = fakeApi();
  const ex = new VercelSandboxExecutor({ snapshotId: 'snap', owner: 'moi', api: f.api });
  await ex.run(REQ);
  f.dead.add(f.created[0]!);
  let calls = 0;
  const used = await ex.withSandbox(async (sbx) => {
    calls++;
    await sbx.writeFiles([]);
    return sbx.name;
  });
  assert.equal(calls, 2);
  assert.equal(used, f.created[1]);
  // Une erreur qui persiste sur la sandbox neuve remonte, classée, sans troisième essai.
  calls = 0;
  await assert.rejects(
    ex.withSandbox(async () => {
      calls++;
      throw new Error('pas de réponse');
    }),
    (e: unknown) => e instanceof SqlEngineError && e.reason === 'unavailable',
  );
  assert.equal(calls, 2);
});
