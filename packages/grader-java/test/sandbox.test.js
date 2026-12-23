import test from 'node:test';
import assert from 'node:assert/strict';
import { localExecutor, parseRunOutput, runJavaTests, sandboxExecutor, sandboxInstallFiles, INSTALL_DIR } from '../src/index.js';

/**
 * Fausse sandbox : reçoit les fichiers comme l'API de Vercel, puis joue le rôle de run.sh avec la JVM locale
 * (mêmes entrées : identifiant, délai, secrets sur l'entrée standard ; même sortie, avec la ligne @@LUEXIT).
 */
function fakeSandbox({ trailer = true } = {}) {
  const local = localExecutor();
  const disk = new Map();
  const calls = [];
  const sbx = {
    async writeFiles(files) {
      for (const f of files) disk.set(f.path, f.content);
    },
    async runCommand(params) {
      calls.push({ cmd: params.cmd, args: params.args, sudo: params.sudo });
      let stdin = '';
      for await (const chunk of params.stdin) stdin += chunk;
      const [id, ms] = params.args;
      const prefix = `/vercel/java-runs/${id}/src/`;
      const files = {};
      for (const [path, content] of disk) {
        if (path.startsWith(prefix)) {
          files[path.slice(prefix.length)] = content;
          disk.delete(path);
        }
      }
      const r = await local.exec({ files, stdin, timeoutMs: Number(ms) });
      const code = r.timedOut ? 137 : (r.code ?? 128 + 11);
      const out = trailer ? `${r.stdout}\n@@LUEXIT ${code} ${r.timedOut ? 1 : 0}\n` : r.stdout;
      return { exitCode: 0, stdout: async () => out };
    },
  };
  return { sbx, calls, disk };
}

const CALC = `package app;
public class Calc {
  public static int twice(int x) { return 2 * x; }
  public static void spin() { while (true) {} }
}
`;
const TESTS = `package tests;
import org.junit.jupiter.api.*;
import static org.junit.jupiter.api.Assertions.assertEquals;
@TestMethodOrder(MethodOrderer.MethodName.class)
class CalcTest {
  @Test void a_twice() { assertEquals(4, app.Calc.twice(2)); }
  @Test void b_spins() { app.Calc.spin(); }
  @Test void c_after() { assertEquals(6, app.Calc.twice(3)); }
}
`;

test('sandbox : mêmes résultats que la JVM locale, secrets sur l’entrée standard, run.sh en sudo', async () => {
  const { sbx, calls, disk } = fakeSandbox();
  const executor = sandboxExecutor({ withSandbox: (fn) => fn(sbx) });
  const r = await runJavaTests({ files: { 'app/Calc.java': CALC, 'tests/CalcTest.java': TESTS }, timeoutMs: 2500, executor });
  assert.deepEqual(
    r.tests.map((t) => [t.name, t.status, t.interrupted ?? null]),
    [
      ['a_twice', 'passed', null],
      ['b_spins', 'error', 'timeout'],
      ['c_after', 'error', 'not-run'],
    ],
  );
  assert.equal(calls[0].cmd, '/opt/level-up-java/run.sh');
  assert.equal(calls[0].sudo, true);
  assert.match(calls[0].args[0], /^[0-9a-f-]{36}$/);
  assert.equal(disk.size, 0);
});

test('sandbox : sans la ligne de fin, panne du correcteur (erreur interne, jamais une réussite)', async () => {
  const { sbx } = fakeSandbox({ trailer: false });
  const executor = sandboxExecutor({ withSandbox: (fn) => fn(sbx) });
  const r = await runJavaTests({
    files: { 'app/Calc.java': CALC, 'tests/CalcTest.java': TESTS.replace('@Test void b_spins() { app.Calc.spin(); }', '') },
    executor,
  });
  assert.equal(r.ok, false);
  assert.equal(r.error?.kind, 'internal');
});

test('sandbox : chemin hors du dossier de travail refusé avant tout envoi', async () => {
  const { sbx, disk } = fakeSandbox();
  const executor = sandboxExecutor({ withSandbox: (fn) => fn(sbx) });
  const r = await runJavaTests({ files: { '../../opt/level-up-java/run.sh': 'x' }, executor });
  assert.equal(r.error?.kind, 'internal');
  assert.equal(disk.size, 0);
});

test('parseRunOutput : seule la dernière ligne compte, délai et signaux', () => {
  assert.deepEqual(parseRunOutput('abc\n@@LUEXIT 0 0\n'), { stdout: 'abc', code: 0, signal: null, timedOut: false });
  // Une fausse ligne écrite par l'apprenant avant la vraie ne change rien.
  assert.deepEqual(parseRunOutput('x\n@@LUEXIT 0 0\nsuite\n@@LUEXIT 124 1\n'), { stdout: 'x\n@@LUEXIT 0 0\nsuite', code: null, signal: null, timedOut: true });
  assert.equal(parseRunOutput('\n@@LUEXIT 139 0\n')?.signal, 'SIGSEGV');
  assert.equal(parseRunOutput('\n@@LUEXIT 1 0\n')?.signal, null);
  assert.equal(parseRunOutput('rien'), undefined);
  assert.equal(parseRunOutput('\n@@LUEXIT 0 0\nfaux après'), undefined);
});

test('fichiers d’installation : archive JUnit, lanceur et scripts', async () => {
  const files = await sandboxInstallFiles();
  assert.deepEqual(files.map((f) => f.path.slice(INSTALL_DIR.length + 1)).sort(), [
    'LevelUpRunner.java',
    'install.sh',
    'junit.jar',
    'junit.jar.sha256',
    'run.sh',
  ]);
  const jar = files.find((f) => f.path.endsWith('junit.jar'));
  assert.ok(jar.content instanceof Uint8Array && jar.content.length > 1_000_000);
});
