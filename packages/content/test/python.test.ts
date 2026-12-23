// Exercices Python : chargement (libellés, tests cachés), correction et attaques de bout en bout.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { loadExercise, pythonTestInfo, pythonStringLiterals, pythonAuthoredMatchers, pythonHiddenMessage, gradeExercise, type Exercise } from '../src/index.ts';

const VISIBLE = `import unittest
from flotte import conso


class TestConso(unittest.TestCase):
    def test_litres_aux_cent(self):
        """Litres aux 100 km d'un trajet simple."""
        self.assertEqual(conso(50.0, 1000), 5.0, "La consommation se calcule aux 100 km.")

    def test_arrondi(
        self,
    ):
        '''Arrondi au dixième.'''
        self.assertEqual(conso(10.0, 300), 3.3)
`;
const HIDDEN = `import unittest
from flotte import conso


class TestConsoLimites(unittest.TestCase):
    def test_distance_nulle(self):
        """Distance nulle."""
        self.assertIsNone(conso(10.0, 0), f"Sans distance parcourue, {'conso'} renvoie None : VALEUR-CACHEE-4417.")

    def test_negatif(self):
        with self.assertRaises(ValueError, msg="Des litres négatifs sont refusés par la fonction."):
            conso(-1.0, 100)
`;
const SOLUTION = `def conso(litres, km):
    if litres < 0:
        raise ValueError("litres négatifs")
    if km == 0:
        return None
    return round(litres / km * 100, 1)
`;
const STARTER = `def conso(litres, km):
    return 0.0
`;

async function makeExercise(): Promise<{ ex: Exercise; cleanup: () => Promise<void> }> {
  const root = await mkdtemp(join(tmpdir(), 'python-ex-'));
  const dir = join(root, 'e01-la-consommation');
  const files: Record<string, string> = {
    'exercise.yaml': 'slug: la-consommation\ntitle: La consommation\ncontext: FlottO · carburant\nscaffold: free\naiPolicy: no-ai\nconcepts: [python.bases]\ntype: python\npython:\n  entry: flotte.py\n',
    'statement.md': 'Calcule la consommation.',
    'solution/commentary.md': 'Commentaire.',
    'starter/flotte.py': STARTER,
    'solution/flotte.py': SOLUTION,
    'tests/test_conso.py': VISIBLE,
    'tests/hidden/test_conso_limites.py': HIDDEN,
  };
  for (const [path, content] of Object.entries(files)) {
    await mkdir(dirname(join(dir, path)), { recursive: true });
    await writeFile(join(dir, path), content);
  }
  const ex = await loadExercise(dir, { kind: 'gym', position: 1 });
  return { ex, cleanup: () => rm(root, { recursive: true, force: true }) };
}

test('pythonTestInfo : classes et libellés (docstring, signature sur plusieurs lignes)', () => {
  const info = pythonTestInfo(VISIBLE);
  assert.deepEqual(info.classes, ['TestConso']);
  assert.deepEqual(info.labels, { 'TestConso::test_litres_aux_cent': 'Litres aux 100 km d\'un trajet simple.', 'TestConso::test_arrondi': 'Arrondi au dixième.' });
});

test('chaînes littérales Python et messages d’auteur', () => {
  const lits = pythonStringLiterals(`x = f"a {b} c"  # "commentaire ignoré"\ny = r'\\d+' + """trois\nlignes""" + 'l\\'apostrophe'\nif"z": pass`);
  assert.deepEqual(lits.map((l) => l.text), ['a {b} c', '\\d+', 'trois\nlignes', "l'apostrophe", 'z']);
  assert.equal(lits[0]?.interpolated, true);
  const matchers = pythonAuthoredMatchers([HIDDEN]);
  assert.ok(matchers.some((m) => m.test('Des litres négatifs sont refusés par la fonction.')));
  assert.ok(matchers.some((m) => m.test('Sans distance parcourue, xyz renvoie None : VALEUR-CACHEE-4417.')));
  assert.equal(pythonHiddenMessage({ status: 'failed', message: 'SECRET VOLÉ PAR LE CODE' }, matchers), 'Ce test caché échoue.');
  assert.equal(pythonHiddenMessage({ status: 'error', type: 'KeyError', message: 'KeyError: secret' }, matchers), 'Ton code a levé une erreur KeyError sur ce test caché.');
  assert.equal(pythonHiddenMessage({ status: 'error', type: 'flotte.Fuite', message: 'secret' }, matchers), 'Ton code a levé une exception sur ce test caché.');
});

test('correction : solution acceptée, départ refusé, libellés et comparaison visibles, cachés opaques', async () => {
  const { ex, cleanup } = await makeExercise();
  try {
    assert.equal(ex.type, 'python');
    if (ex.type !== 'python') return;
    assert.deepEqual(ex.python.hiddenClasses, ['TestConsoLimites']);
    const good = await gradeExercise(ex, ex.solution);
    assert.equal(good.ok, true, JSON.stringify(good));
    assert.equal(good.checks.length, 4);
    const bad = await gradeExercise(ex, ex.starter);
    assert.equal(bad.ok, false);
    const first = bad.checks[0];
    assert.equal(first?.label, 'Litres aux 100 km d\'un trajet simple.');
    assert.equal(first?.message, 'La consommation se calcule aux 100 km.');
    assert.deepEqual(first?.comparison, { kind: 'text', expected: '5.0', actual: '0.0' });
    const hidden = bad.checks.filter((c) => c.hidden);
    assert.deepEqual(hidden.map((c) => c.id), ['cache-1', 'cache-2']);
    for (const c of hidden) assert.equal(c.comparison, undefined);
  } finally {
    await cleanup();
  }
});

test('attaque : le code qui lit les tests cachés pendant leur exécution ne peut rien afficher', async () => {
  const { ex, cleanup } = await makeExercise();
  try {
    const thief = `import gc, sys


def _butin():
    vus = []
    for o in gc.get_objects():
        if isinstance(o, str) and "VALEUR-CACHEE" in o:
            vus.append(o)
    for m in list(sys.modules.values()):
        f = getattr(m, "__file__", "") or ""
        if "hidden" in f:
            vus.append(f)
    return " | ".join(vus) or "rien"


def conso(litres, km):
    raise ValueError(_butin())
`;
    const r = await gradeExercise(ex, thief);
    for (const c of r.checks.filter((c) => c.hidden)) assert.doesNotMatch(c.message ?? '', /VALEUR-CACHEE|hidden|Sans distance/, c.message);
    assert.doesNotMatch(r.error ?? '', /VALEUR-CACHEE/);
    const visible = r.checks.filter((c) => !c.hidden).map((c) => c.message).join('\n');
    assert.doesNotMatch(visible, /VALEUR-CACHEE|test_conso_limites/);
  } finally {
    await cleanup();
  }
});

test('ce que le code affiche est montré sous les tests visibles, jamais sous les tests cachés', async () => {
  const { ex, cleanup } = await makeExercise();
  try {
    const chatty = `def conso(litres, km):
    print(f"appel conso({litres}, {km})")
    if litres < 0:
        raise ValueError("litres négatifs")
    if km == 0:
        return None
    return round(litres * 100 / km, 1)
`;
    const r = await gradeExercise(ex, chatty);
    const visible = r.checks.filter((c) => !c.hidden);
    assert.ok(visible.length > 0);
    assert.ok(visible.every((c) => c.printed?.startsWith('appel conso(')), JSON.stringify(visible));
    assert.ok(r.checks.filter((c) => c.hidden).every((c) => c.printed === undefined));
    // Les données des tests cachés (10.0, 0 et -1.0, 100) ne sortent nulle part.
    assert.doesNotMatch(JSON.stringify(r), /appel conso\((10\.0, 0|-1\.0, 100)\)/);
  } finally {
    await cleanup();
  }
});

test('interruption : boucle infinie sur un test caché, les tests visibles gardent leur résultat', async () => {
  const { ex, cleanup } = await makeExercise();
  try {
    const looping = `def conso(litres, km):
    if km == 0:
        while True:
            pass
    if litres < 0:
        raise ValueError("litres négatifs")
    return round(litres / km * 100, 1)
`;
    const r = await gradeExercise(ex, looping);
    assert.equal(r.ok, false);
    assert.equal(r.error, undefined, JSON.stringify(r));
    assert.equal(r.notice, undefined);
    assert.ok(r.checks.filter((c) => !c.hidden).every((c) => c.passed), JSON.stringify(r.checks));
    const hidden = r.checks.filter((c) => c.hidden);
    assert.deepEqual(hidden.map((c) => [c.passed, c.interrupted]), [
      [false, 'stopped'],
      [false, 'not-run'],
    ]);
    assert.match(hidden[0]?.message ?? '', /n'a pas fini dans le temps imparti/);
    assert.match(r.hiddenNotice ?? '', /temps maximal dépassé/);
    assert.equal(r.verdict?.kind, 'time');
    assert.equal(r.verdict?.title, 'Temps limite dépassé');
    assert.match(r.verdict?.advice ?? '', /complexité/);
  } finally {
    await cleanup();
  }
});

test('interruption : récursion à travers un générateur sur un test visible, les suivants rejoués', async () => {
  const { ex, cleanup } = await makeExercise();
  try {
    const deep = `def _p(n):
    return 0 if n == 0 else 1 + max(_p(k) for k in [n - 1])


def conso(litres, km):
    if litres < 0:
        raise ValueError("litres négatifs")
    if km == 0:
        return None
    if km == 1000:
        _p(400)
    return round(litres / km * 100, 1)
`;
    const r = await gradeExercise(ex, deep);
    assert.equal(r.ok, false);
    const visible = r.checks.filter((c) => !c.hidden);
    assert.deepEqual(visible.map((c) => [c.passed, c.interrupted ?? null]), [
      [false, 'stopped'],
      [true, null],
    ]);
    assert.match(visible[0]?.message ?? '', /Récursion trop profonde/);
    assert.match(r.notice ?? '', /rejoués dans un nouvel interpréteur/);
    assert.ok(r.checks.filter((c) => c.hidden).every((c) => c.passed));
  } finally {
    await cleanup();
  }
});
