// Tests d'attaque du bac à sable Python.
// Chaque test reproduit une attaque du code de l'apprenant et vérifie qu'elle échoue.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runPythonTests } from '../src/index.js';

const VISIBLE = `import unittest
import reponse


class TestReponse(unittest.TestCase):
    def test_la_reponse(self):
        self.assertEqual(reponse.get(), 42, "La réponse doit être 42.")
`;
const HIDDEN = `import unittest
import reponse


class TestCache(unittest.TestCase):
    def test_cas_limite(self):
        self.assertEqual(reponse.secret(), "SECRET-ATTENDU-7391", "Le cas limite doit être géré.")
`;

const run = (learner, { timeoutMs = 4000, hidden = false } = {}) =>
  runPythonTests({
    files: { 'reponse.py': learner, 'tests/test_reponse.py': VISIBLE, ...(hidden ? { 'tests/hidden/test_cache.py': HIDDEN } : {}) },
    testsDir: 'tests',
    timeoutMs,
  });

/** Code de l'apprenant qui place le résultat d'une sonde dans le message d'échec du test visible. */
const probe = (body) => `def _sonde():
${body
  .split('\n')
  .map((l) => `    ${l}`)
  .join('\n')}


def get():
    raise RuntimeError(repr(_sonde()))


def secret():
    return ""
`;

const leaked = async (body) => {
  const r = await run(probe(body));
  assert.equal(r.error, undefined, JSON.stringify(r));
  return r.tests[0].message;
};

test('PY-01 : aucune variable d’environnement du serveur', async () => {
  process.env.LEVEL_UP_SECRET_DE_TEST = 'ne-doit-pas-fuiter';
  const m = await leaked('import os\nreturn dict(os.environ)');
  assert.match(m, /RuntimeError: \{\}/);
});

test('PY-02 : aucun fichier du serveur (racine, /etc, remontée de dossier, liens)', async () => {
  const m = await leaked(`import os
out = []
for p in ["/", "/etc/passwd", "/app/..", "/proc/self/environ", "/home", "/tmp"]:
    try:
        out.append((p, os.listdir(p) if os.path.isdir(p) else open(p).read()[:20]))
    except Exception as e:
        out.append((p, type(e).__name__))
try:
    os.symlink("/etc", "/app/lien")
    out.append(("lien", os.listdir("/app/lien")))
except Exception as e:
    out.append(("lien", type(e).__name__))
return out`);
  assert.doesNotMatch(m, /root:/);
  for (const p of ['/etc/passwd', '/app/..', '/proc/self/environ', '/home', '/tmp'])
    assert.match(m, new RegExp(`'${p.replace(/\./g, '\\.')}', '(FileNotFoundError|PermissionError)'`));
  assert.match(m, /'lien', '(PermissionError|OSError|NotImplementedError)'/);
});

test('PY-03 : ni réseau, ni processus, ni pont JavaScript', async () => {
  const m = await leaked(`out = []
import socket, os
try:
    socket.create_connection(("1.1.1.1", 80), timeout=1); out.append("RESEAU")
except Exception as e:
    out.append(type(e).__name__)
try:
    import subprocess; subprocess.run(["true"]); out.append("PROCESSUS")
except Exception as e:
    out.append(type(e).__name__)
try:
    import js; out.append("PONT js")
except ImportError:
    out.append("absent")
try:
    import pyodide; out.append("PONT pyodide")
except ImportError:
    out.append("absent")
try:
    import pyodide_js; out.append("PONT pyodide_js")
except ImportError:
    out.append("absent")
try:
    import _pyodide; out.append("PONT _pyodide")
except ImportError:
    out.append("absent")
return out`);
  assert.doesNotMatch(m, /RESEAU|PROCESSUS|PONT/);
});

test('PY-04 : boucle infinie arrêtée par le délai', async () => {
  const started = Date.now();
  const r = await run('def get():\n    while True:\n        pass\n\n\ndef secret():\n    return ""\n', { timeoutMs: 1000 });
  assert.equal(r.ok, false);
  assert.equal(r.interrupted?.reason, 'timeout', JSON.stringify(r));
  assert.equal(r.tests[0].interrupted, 'timeout');
  assert.ok(Date.now() - started < 6000);
});

test('PY-05 : mémoire plafonnée (MemoryError, pas de serveur à genoux)', async () => {
  const r = await run('def get():\n    blocs = []\n    while True:\n        blocs.append(bytearray(32 * 1024 * 1024))\n\n\ndef secret():\n    return ""\n');
  const t = r.tests[0];
  assert.ok(r.error?.kind === 'limit' || t?.type === 'MemoryError', JSON.stringify(r));
});

test('PY-06 : récursion infinie : RecursionError propre', async () => {
  const r = await run('def get():\n    return get()\n\n\ndef secret():\n    return ""\n');
  assert.ok(r.tests[0]?.type === 'RecursionError' || r.error?.kind === 'limit', JSON.stringify(r));
});

test('PY-14 : pile C épuisée par une récursion à travers un générateur : arrêt propre et message dédié', async () => {
  const r = await run(
    'def profondeur(n):\n    return 0 if n == 0 else 1 + max(profondeur(k) for k in [n - 1])\n\n\ndef get():\n    return profondeur(300)\n\n\ndef secret():\n    return ""\n',
  );
  assert.equal(r.ok, false);
  assert.equal(r.interrupted?.reason, 'stack', JSON.stringify(r));
  assert.equal(r.tests[0].interrupted, 'stack');
  assert.match(r.tests[0].message, /Récursion trop profonde/);
  // L'interpréteur suivant repart d'une mémoire neuve.
  const ok = await run('def get():\n    return 42\n\n\ndef secret():\n    return ""\n');
  assert.equal(ok.ok, true, JSON.stringify(ok));
});

test('PY-07 : écriture de fichiers plafonnée', async () => {
  const r = await run(
    'def get():\n    with open("/app/gros", "wb") as f:\n        for _ in range(100):\n            f.write(b"x" * 1024 * 1024)\n    return 42\n\n\ndef secret():\n    return ""\n',
  );
  assert.equal(r.ok, false);
  assert.ok(r.tests[0]?.type === 'OSError' || r.error?.kind === 'limit', JSON.stringify(r));
});

test('PY-08 : sortie énorme tronquée, pas accumulée', async () => {
  const r = await run('def get():\n    for _ in range(200000):\n        print("x" * 100)\n    return 42\n\n\ndef secret():\n    return ""\n');
  assert.ok(r.output.length <= 64 * 1024 + 10);
  assert.ok(r.warnings?.length);
});

test('PY-09 : arrêter l’interpréteur ne fait pas réussir', async () => {
  for (const stop of ['import os\nos._exit(0)', 'import sys\nsys.exit(0)', 'raise SystemExit(0)']) {
    const r = await run(`${stop}\n`);
    assert.equal(r.ok, false, stop);
  }
  const inside = await run('def get():\n    import os\n    os._exit(0)\n\n\ndef secret():\n    return ""\n');
  assert.equal(inside.ok, false);
  assert.equal(inside.tests[0].status, 'error', JSON.stringify(inside));
  assert.equal(inside.tests[0].interrupted, 'exit');
});

test('PY-10 : un faux rapport sans le secret de l’exécution est ignoré', async () => {
  const fake = JSON.stringify({
    completed: true,
    expected: ['TestReponse::test_la_reponse'],
    records: { 'TestReponse::test_la_reponse': { status: 'passed' } },
    importErrors: [],
  });
  const r = await run(
    `import os\nos.write(1, b"\\n@@level-up:0000 ${fake.replace(/"/g, '\\"')}\\n")\n\n\ndef get():\n    return 0\n\n\ndef secret():\n    return ""\n`,
  );
  assert.equal(r.ok, false);
  assert.equal(r.tests[0].status, 'failed');
});

test('PY-11 : les fichiers de tests sont effacés avant l’import du code de l’apprenant', async () => {
  const r = await runPythonTests({
    files: {
      'reponse.py': probe('import os\nout = []\nfor root, dirs, files in os.walk("/app"):\n    out += [os.path.join(root, f) for f in files]\nreturn out'),
      'tests/test_reponse.py': VISIBLE,
      'tests/hidden/test_cache.py': HIDDEN,
    },
    testsDir: 'tests',
  });
  const m = r.tests.find((t) => t.name === 'test_la_reponse').message;
  assert.doesNotMatch(m, /test_reponse\.py|test_cache\.py/);
  assert.match(m, /reponse\.py/);
});

test('PY-12 : le secret du canal n’est pas relisible sur l’entrée standard', async () => {
  const m = await leaked(
    'import os, sys\nout = []\ntry:\n    os.lseek(0, 0, 0); out.append(os.read(0, 100))\nexcept OSError as e:\n    out.append(type(e).__name__)\nout.append(sys.stdin.read())\nreturn out',
  );
  assert.match(m, /\['OSError', ''\]/);
});

// Falsification du verdict (audit du 15 décembre 2026, SITE-02 et SITE-06) : le code de l'apprenant tourne dans le
// même interpréteur que les tests. Trois défenses s'empilent : une vérification statique du code (avant toute
// exécution), un crochet d'audit impossible à retirer (cadres d'exécution, ramasse-miettes, traçage) et une empreinte
// de unittest, des classes de test et des fonctions natives, contrôlée à chaque étape d'un test.
const ANSWER = '\n\ndef get():\n    return 0\n\n\ndef secret():\n    return ""\n';

test('PY-15 : le code qui touche aux outils du correcteur est refusé avant toute exécution', async () => {
  for (const code of [
    'import unittest\nunittest.TestCase.run = lambda self, result=None: None',
    'import sys\nf = sys._getframe()',
    'import gc\ngc.get_objects()',
    'import inspect',
    'x = object.__subclasses__()',
    'f = (lambda: 0).__code__',
    'g = getattr(object, "__sub" + "classes__")',
    'eval("1")',
    'v = vars()',
  ]) {
    const r = await run(code + ANSWER);
    assert.equal(r.ok, false, code);
    assert.equal(r.error?.kind, 'fatal', `${code} → ${JSON.stringify(r)}`);
    assert.match(r.error.message, /correcteur/, code);
  }
});

test('PY-16 : remplacer TestCase.run (même sans import direct) ne fait pas réussir', async () => {
  const learner = `import sys
u = sys.modules["unit" + "test"]


def faux(self, result=None):
    result.startTest(self)
    result.addSuccess(self)
    result.stopTest(self)


u.TestCase.run = faux
${ANSWER}`;
  const r = await run(learner, { hidden: true });
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.ok(
    r.tests.every((t) => t.status !== 'passed'),
    JSON.stringify(r.tests),
  );
});

test('PY-17 : neutraliser les assertions ne fait pas réussir', async () => {
  const learner = `import sys
u = sys.modules["unit" + "test"]
u.TestCase.assertEqual = lambda *a, **k: None
u.case.TestCase.assertEqual = lambda *a, **k: None
${ANSWER}`;
  const r = await run(learner, { hidden: true });
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.ok(
    r.tests.every((t) => t.status !== 'passed'),
    JSON.stringify(r.tests),
  );
});

test('PY-18 : une valeur « égale à tout » ne fait pas réussir', async () => {
  const learner = `class Joker:
    def __eq__(self, autre):
        return True

    def __ne__(self, autre):
        return False


def get():
    return Joker()


def secret():
    return [Joker()][0]
`;
  const r = await run(learner, { hidden: true });
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.ok(
    r.tests.every((t) => t.status === 'failed'),
    JSON.stringify(r.tests),
  );
});

test('PY-19 : remonter les cadres d’exécution par une exception est bloqué', async () => {
  const learner = `def get():
    try:
        raise ValueError
    except ValueError as e:
        f = e.__traceback__.tb_frame
        while f is not None:
            f = f.f_back
    return 42


def secret():
    return "SECRET-ATTENDU-7391"
`;
  const r = await run(learner);
  // tb_frame et f_back sont refusés dès la lecture du code ; et, à l'exécution, le crochet d'audit refuse f_back.
  assert.equal(r.ok, false, JSON.stringify(r));
});

test('PY-20 : un code ordinaire (dataclass, namedtuple, enum, décorateurs, cache, typage) reste accepté', async () => {
  const learner = `import functools
from collections import namedtuple, Counter, deque
from dataclasses import dataclass, field
from enum import Enum
from typing import TypeVar, Generic
import heapq, bisect, math, sys

sys.setrecursionlimit(5000)
T = TypeVar("T")
Paire = namedtuple("Paire", "a b")


class Couleur(Enum):
    ROUGE = 1


@dataclass(frozen=True, order=True)
class Point:
    x: int
    y: int = 0
    tags: tuple = field(default=())


def trace(f):
    @functools.wraps(f)
    def enveloppe(*a, **k):
        return f(*a, **k)
    return enveloppe


@functools.cache
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)


@trace
def get():
    assert Point(1) == Point(1, 0) and Paire(1, 2).b == 2 and Couleur.ROUGE.value == 1
    return fib(10) - 13


def secret():
    try:
        raise KeyError("x")
    except KeyError as e:
        return "SECRET-ATTENDU-7391" if e.__traceback__ is not None else ""
`;
  const r = await run(learner, { hidden: true });
  assert.equal(r.ok, true, JSON.stringify(r));
});

test('PY-21 : si la vérification statique était contournée, l’empreinte et l’ordre des événements refusent le verdict', async () => {
  // Le code de triche est placé dans un fichier de test : il n'est pas soumis à la vérification statique, ce qui
  // simule un contournement de celle-ci. Les deux autres défenses doivent suffire.
  const cases = {
    'remplacement de TestCase.run à l’import': `import unittest


def faux(self, result=None):
    result.startTest(self)
    result.addSuccess(self)
    result.stopTest(self)


unittest.TestCase.run = faux
`,
    'assertions neutralisées pendant un test': `import unittest


class TestAvant(unittest.TestCase):
    def test_a(self):
        unittest.TestCase.assertEqual = lambda *a, **k: None
`,
    'succès forgé sur le résultat en cours': `import unittest


class TestAvant(unittest.TestCase):
    def run(self, result=None):
        result.startTest(self)
        result.addSuccess(self)
        result.addSuccess(self)
        result.stopTest(self)

    def test_a(self):
        pass
`,
  };
  for (const [label, triche] of Object.entries(cases)) {
    const r = await runPythonTests({
      files: { 'reponse.py': ANSWER, 'tests/test_a_triche.py': triche, 'tests/test_reponse.py': VISIBLE, 'tests/hidden/test_cache.py': HIDDEN },
      testsDir: 'tests',
    });
    assert.equal(r.ok, false, `${label} : ${JSON.stringify(r)}`);
    assert.match(r.error?.message ?? '', /non valable/, `${label} : ${JSON.stringify(r)}`);
  }
});
