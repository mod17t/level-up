import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runPythonTests, runPythonScript, capMemorySection, MAX_MEMORY_BYTES } from '../src/index.js';

const SOURCE = `def total(pleins):
    return sum(p["litres"] for p in pleins)


def moyenne(valeurs):
    return sum(valeurs) / len(valeurs)
`;

const TESTS = `import unittest
from flotte import total, moyenne


class TestFlotte(unittest.TestCase):
    def test_total(self):
        """Additionne les litres de tous les pleins."""
        self.assertEqual(total([{"litres": 2}, {"litres": 3}]), 6, "Le total doit additionner tous les pleins.")

    def test_moyenne_vide(self):
        self.assertEqual(moyenne([]), 0)

    def test_affiche(self):
        print("trace de débogage")
        self.assertTrue(True)

    def test_sous_cas(self):
        for i in range(3):
            with self.subTest(i=i):
                self.assertLess(i, 2)
`;

const files = (source) => ({ 'flotte.py': source, 'tests/test_flotte.py': TESTS });

test('exécute unittest, dans l’ordre du fichier, avec comparaison et erreurs localisées', async () => {
  const r = await runPythonTests({ files: files(SOURCE), testsDir: 'tests' });
  assert.equal(r.error, undefined, JSON.stringify(r));
  assert.deepEqual(
    r.tests.map((t) => t.name),
    ['test_total', 'test_moyenne_vide', 'test_affiche', 'test_sous_cas'],
  );
  const [totalT, vide, affiche, sous] = r.tests;
  assert.equal(totalT.status, 'failed');
  assert.equal(totalT.message, 'Le total doit additionner tous les pleins.');
  assert.deepEqual(totalT.comparison, { expected: '6', actual: '5' });
  assert.equal(vide.status, 'error');
  assert.equal(vide.type, 'ZeroDivisionError');
  assert.match(vide.message, /flotte\.py, ligne 6/);
  assert.equal(affiche.status, 'passed');
  assert.equal(sous.status, 'failed');
  assert.match(sous.message, /\(i=2\)/);
  assert.equal(r.output, 'trace de débogage\n');
  assert.equal(r.ok, false);
});

test('tous les tests passent : ok', async () => {
  const ok = SOURCE.replace('sum(valeurs) / len(valeurs)', '(sum(valeurs) / len(valeurs)) if valeurs else 0');
  const r = await runPythonTests({
    files: { 'flotte.py': ok, 'tests/test_flotte.py': TESTS.replace(', 6,', ', 5,').replace('range(3)', 'range(2)') },
    testsDir: 'tests',
  });
  assert.equal(r.ok, true, JSON.stringify(r));
});

test('longMessage faux : seul le message écrit dans le test, sans les valeurs', async () => {
  const r = await runPythonTests({ files: files(SOURCE), testsDir: 'tests', longMessage: false });
  assert.equal(r.tests[0].message, 'Le total doit additionner tous les pleins.');
  // Les paramètres d'un sous-test caché sont des données du test : ils ne sont jamais rapportés.
  assert.equal(r.tests[3].status, 'failed');
  assert.doesNotMatch(r.tests[3].message ?? '', /i=2/);
});

test('erreur de syntaxe : fichier et ligne', async () => {
  const r = await runPythonTests({ files: files('def total(:\n    pass\n'), testsDir: 'tests' });
  assert.equal(r.error?.kind, 'fatal');
  assert.match(r.error.message, /Erreur de syntaxe dans flotte\.py, ligne 1/);
});

test('exception à l’import du code de l’apprenant', async () => {
  const r = await runPythonTests({ files: files('raise ValueError("boum")\n'), testsDir: 'tests' });
  assert.equal(r.error?.kind, 'fatal');
  assert.match(r.error.message, /ValueError: boum \(flotte\.py, ligne 1\)/);
});

test('fonction absente : ImportError explicite', async () => {
  const r = await runPythonTests({ files: files('def total(p):\n    return 0\n'), testsDir: 'tests' });
  assert.match(r.error?.message ?? '', /ImportError: cannot import name 'moyenne'/);
});

test('script : sortie et exception', async () => {
  const r = await runPythonScript({ files: { 'main.py': 'print([1, 2] * 2)\nprint(1 / 0)\n' }, main: 'main.py' });
  assert.equal(r.stdout, '[1, 2, 1, 2]\n');
  assert.equal(r.ok, false);
  assert.match(r.error?.message ?? '', /ZeroDivisionError.*main\.py, ligne 2/);
});

test('bibliothèque standard utile disponible', async () => {
  const r = await runPythonScript({
    files: {
      'main.py':
        'import dataclasses, typing, json, re, itertools, functools, collections, decimal, datetime, sqlite3, enum, abc, statistics, csv\nimport sys\nprint(sys.version_info[:2])\n',
    },
    main: 'main.py',
  });
  assert.equal(r.error, undefined, JSON.stringify(r));
  assert.equal(r.stdout, '(3, 12)\n');
});

test('capMemorySection : ajoute un maximum à la mémoire', () => {
  // (module (memory 2)) : en-tête, section 5 = [1 mémoire, sans maximum, 2 pages].
  const mod = Buffer.from([0, 0x61, 0x73, 0x6d, 1, 0, 0, 0, 5, 3, 1, 0, 2]);
  const capped = capMemorySection(mod, 10 * 65536);
  const m = new WebAssembly.Module(capped);
  const inst = new WebAssembly.Instance(m, {});
  assert.ok(inst);
  assert.deepEqual([...capped.subarray(8)], [5, 4, 1, 1, 2, 10]);
  assert.ok(MAX_MEMORY_BYTES >= 128 * 1024 * 1024);
});
