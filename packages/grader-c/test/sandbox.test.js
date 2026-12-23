import { test } from 'node:test';
import assert from 'node:assert/strict';
import { INSTALL_DIR, localExecutor, runCTests, sandboxExecutor, sandboxInstallFiles } from '../src/index.js';

/** Fausse sandbox : reçoit les fichiers comme l'API de Vercel, puis joue le rôle de run.sh avec le lanceur local. */
function fakeSandbox({ cut = false } = {}) {
  const disk = new Map();
  const calls = [];
  const sbx = {
    async writeFiles(files) {
      for (const f of files) disk.set(f.path, f.content);
    },
    async runCommand(params) {
      calls.push(params);
      const [id, ms, options] = params.args;
      const prefix = `/vercel/c-runs/${id}/src/`;
      const files = Object.fromEntries([...disk].filter(([p]) => p.startsWith(prefix)).map(([p, c]) => [p.slice(prefix.length), c]));
      disk.clear();
      const out = (await localExecutor().exec({ files, options, timeoutMs: Number(ms) })).toString('base64').replace(/(.{76})/g, '$1\n');
      return { exitCode: 0, stdout: async () => (cut ? out.slice(0, 40) : `${out}\n`) };
    },
  };
  return { sbx, calls };
}

const files = {
  'code.c': 'int twice(int x) { return 2 * x; }',
  'tests/test_a.c':
    '#include "epreuve.h"\nint twice(int);\nTEST(a, "a") { EGAL(4, twice(2), "été : twice(2)"); }\nTEST(b, "b") { EGAL(5, twice(2), "été : twice(2)"); }',
};

test('sandbox : mêmes résultats que l’exécuteur local, run.sh en sudo', async () => {
  const { sbx, calls } = fakeSandbox();
  const r = await runCTests({ files, executor: sandboxExecutor({ withSandbox: (fn) => fn(sbx) }) });
  assert.deepEqual(
    r.tests.map((t) => [t.status, t.message]),
    [
      ['passed', undefined],
      ['failed', 'été : twice(2)'],
    ],
  );
  assert.equal(calls[0].cmd, '/opt/level-up-c/run.sh');
  assert.equal(calls[0].sudo, true);
  assert.match(calls[0].args[0], /^[0-9a-f-]{36}$/);
});

test('sandbox : sortie coupée, panne du correcteur, jamais une réussite', async () => {
  const { sbx } = fakeSandbox({ cut: true });
  const r = await runCTests({ files, executor: sandboxExecutor({ withSandbox: (fn) => fn(sbx) }) });
  assert.equal(r.ok, false);
  assert.equal(r.error.kind, 'internal');
});

test('fichiers d’installation : lanceur, scripts et testeur', async () => {
  const installed = await sandboxInstallFiles();
  assert.deepEqual(installed.map((f) => f.path.slice(INSTALL_DIR.length + 1)).sort(), ['epreuve.c', 'epreuve.h', 'install.sh', 'lanceur.c', 'run.sh']);
});
