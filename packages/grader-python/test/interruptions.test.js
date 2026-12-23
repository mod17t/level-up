// Interruptions : délai dépassé, pile épuisée, interpréteur arrêté, récursion trop profonde.
// Le correcteur doit garder les tests finis avant l'arrêt, nommer le test fautif
// et, quand le temps le permet, rejouer les suivants dans un interpréteur neuf.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runPythonTests } from '../src/index.js';

const TESTS = `import unittest
import code


class TestCode(unittest.TestCase):
    def test_avant(self):
        self.assertEqual(code.f(1), 1)

    def test_fautif(self):
        self.assertEqual(code.g(), 3)

    def test_apres(self):
        self.assertEqual(code.f(2), 2)
`;

const PILE = 'def p(n):\n    return 0 if n == 0 else 1 + max(p(k) for k in [n - 1])\n\n\n';
const F = 'def f(x):\n    return x\n\n\n';

const run = (source, tests = TESTS, timeoutMs = 3000) =>
  runPythonTests({ files: { 'code.py': source, 'tests/test_code.py': tests }, testsDir: 'tests', timeoutMs });

const summary = (r) => r.tests.map((t) => [t.name, t.status, t.interrupted ?? null]);

test('délai dépassé : le test d’avant est gardé, le fautif nommé, les suivants non exécutés', async () => {
  const r = await run(`${F}def g():\n    while True:\n        pass\n`);
  assert.equal(r.ok, false);
  assert.equal(r.error, undefined);
  assert.deepEqual(summary(r), [
    ['test_avant', 'passed', null],
    ['test_fautif', 'error', 'timeout'],
    ['test_apres', 'error', 'not-run'],
  ]);
  assert.equal(r.interrupted.reason, 'timeout');
  assert.match(r.interrupted.message, /temps maximal de 3 s/);
  assert.match(r.interrupted.message, /n'ont pas pu être exécutés/);
  assert.match(r.tests[2].message, /Pas exécuté/);
});

test('pile épuisée : le test fautif est isolé et les suivants rejoués', async () => {
  const r = await run(`${PILE}${F}def g():\n    return p(400)\n`);
  assert.deepEqual(summary(r), [
    ['test_avant', 'passed', null],
    ['test_fautif', 'error', 'stack'],
    ['test_apres', 'passed', null],
  ]);
  assert.equal(r.interrupted.reason, 'stack');
  assert.match(r.tests[1].message, /Récursion trop profonde/);
  assert.match(r.interrupted.message, /rejoués dans un nouvel interpréteur/);
});

test('plusieurs tests qui épuisent la pile : chacun est isolé', async () => {
  const tests = `import unittest
import code


class TestCode(unittest.TestCase):
    def test_a(self):
        self.assertEqual(code.p(400), 400)

    def test_b(self):
        self.assertEqual(code.f(1), 1)

    def test_c(self):
        self.assertEqual(code.p(500), 500)

    def test_d(self):
        self.assertEqual(code.f(2), 2)
`;
  const r = await run(`${PILE}${F}`, tests);
  assert.deepEqual(summary(r), [
    ['test_a', 'error', 'stack'],
    ['test_b', 'passed', null],
    ['test_c', 'error', 'stack'],
    ['test_d', 'passed', null],
  ]);
});

test('interpréteur arrêté dans un test : ce test échoue, les autres sont rejoués', async () => {
  const r = await run(`import os\n\n\n${F}def g():\n    os._exit(0)\n`);
  assert.equal(r.ok, false);
  assert.deepEqual(summary(r), [
    ['test_avant', 'passed', null],
    ['test_fautif', 'error', 'exit'],
    ['test_apres', 'passed', null],
  ]);
});

test('RecursionError : message en français, sans arrêter les autres tests', async () => {
  const r = await run(`${F}def g():\n    return g()\n`);
  assert.equal(r.interrupted, undefined);
  assert.deepEqual(summary(r), [
    ['test_avant', 'passed', null],
    ['test_fautif', 'error', null],
    ['test_apres', 'passed', null],
  ]);
  assert.match(r.tests[1].message, /récursion trop profonde \(plus de \d+ appels imbriqués\)/);
  assert.match(r.tests[1].message, /cas de base/);
});

test('boucle infinie à l’import : erreur globale, aucun test inventé', async () => {
  const r = await run('while True:\n    pass\n', TESTS, 1000);
  assert.equal(r.ok, false);
  assert.equal(r.error?.kind, 'timeout', JSON.stringify(r));
});

test('tout passe : aucune interruption signalée', async () => {
  const r = await run(`${F}def g():\n    return 3\n`);
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.equal(r.interrupted, undefined);
});

test('arrêt entre la fin des tests et le rapport final : jamais une réussite', async () => {
  // Tous les tests réussissent (événements d'avancement « réussi »), puis l'interpréteur est arrêté
  // avant le rapport final signé.
  const hook = `import os, unittest\n_run = unittest.TestSuite.run\n_depth = [0]\n\n\ndef _wrapped(self, result, debug=False):\n    _depth[0] += 1\n    out = _run(self, result, debug)\n    _depth[0] -= 1\n    if _depth[0] == 0:\n        os._exit(0)\n    return out\n\n\nunittest.TestSuite.run = _wrapped\n\n\n`;
  // Un tel code est refusé d'emblée par la vérification statique ; on le place donc dans un fichier de test pour
  // simuler un contournement : l'arrêt avant le rapport signé ne doit toujours pas compter comme une réussite.
  const r = await runPythonTests({
    files: { 'code.py': `${F}def g():\n    return 3\n`, 'tests/test_0_crochet.py': hook, 'tests/test_code.py': TESTS },
    testsDir: 'tests',
    timeoutMs: 3000,
  });
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.equal(r.interrupted?.reason, 'exit', JSON.stringify(r));
  const statique = await run(`${hook}${F}def g():\n    return 3\n`);
  assert.equal(statique.ok, false);
  assert.match(statique.error?.message ?? '', /correcteur/);
});
