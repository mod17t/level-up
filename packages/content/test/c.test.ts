// Exercices C et assembleur : chargement (libellés, tests cachés), correction de bout en bout, rien ne fuit d'un test caché.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { cTestInfo, gradeExercise, loadExercise, type Exercise } from '../src/index.ts';

const yaml = (extra: string) => `slug: essai-c\ntype: c\ntitle: Essai de C\ncontext: Silice\nscaffold: free\naiPolicy: no-ai\nconcepts: [c.essai]\n${extra}`;
const BASE: Record<string, string> = {
  'exercise.yaml': yaml('c: { entry: somme.c }\n'),
  'statement.md': 'Écris `somme`.\n',
  'solution/commentary.md': 'On additionne.\n',
  'starter/somme.c': '#include "somme.h"\n\nint somme(const int *t, int n) {\n    (void)t;\n    (void)n;\n    return 0;\n}\n',
  'solution/somme.c': '#include "somme.h"\n\nint somme(const int *t, int n) {\n    int s = 0;\n    for (int i = 0; i < n; i++) s += t[i];\n    return s;\n}\n',
  'support/somme.h': 'int somme(const int *t, int n);\n',
  'tests/test_somme.c':
    '#include "epreuve.h"\n#include "somme.h"\n\nTEST(trois, "Somme de trois nombres") {\n    int t[] = {1, 2, 3};\n    EGAL(6, somme(t, 3), "somme de {1, 2, 3}");\n}\n',
  'tests/hidden/cache_somme.c':
    '#include <stdlib.h>\n#include "epreuve.h"\n#include "somme.h"\n\nTEST(vide, "Tableau vide") {\n    EGAL(0, somme(NULL, 0), "Un tableau vide a une somme nulle");\n}\n\nTEST(exact, "Pas une case de plus") {\n    int *t = malloc(sizeof *t);\n    t[0] = 4417;\n    EGAL(4417, somme(t, 1), "Un seul nombre, %d case", 1);\n    free(t);\n}\n',
};

async function withExercise(files: Record<string, string>, fn: (e: Exercise) => Promise<void>) {
  const root = await mkdtemp(join(tmpdir(), 'c-essai-'));
  const dir = join(root, 'e01-essai-c');
  try {
    for (const [p, content] of Object.entries(files)) {
      await mkdir(dirname(join(dir, p)), { recursive: true });
      await writeFile(join(dir, p), content);
    }
    await fn(await loadExercise(dir, { kind: 'lab' } as never));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

test('chargement : libellés, fichiers cachés, options par défaut', async () => {
  assert.deepEqual(cTestInfo('tests/test_x.c', 'TEST(a, "Un \\"mot\\"") {}\nTEST(b, "Deux")\n{ }'), { file: 'test_x', labels: { 'test_x::a': 'Un "mot"', 'test_x::b': 'Deux' } });
  await withExercise(BASE, async (e) => {
    assert.ok(e.type === 'c');
    assert.deepEqual(e.c.hiddenClasses, ['cache_somme']);
    assert.equal(e.c.labels['test_somme::trois'], 'Somme de trois nombres');
    assert.equal(e.c.sanitize && e.c.leaks, true);
  });
  await assert.rejects(withExercise({ ...BASE, 'tests/test_somme.c': '#include "epreuve.h"\nint x; TEST(a, "a") {}\n' }, async () => {}), /commence sa ligne/);
});

test('correction : solution acceptée, départ refusé avec les deux valeurs, avertissements du fichier de l’apprenant', async () => {
  await withExercise(BASE, async (e) => {
    const good = await gradeExercise(e, e.solution);
    assert.equal(good.ok, true, JSON.stringify(good));
    assert.equal(good.checks.length, 3);
    assert.equal(good.warnings, undefined);
    const bad = await gradeExercise(e, e.starter);
    assert.equal(bad.ok, false);
    assert.deepEqual(bad.checks[0]?.comparison, { kind: 'text', expected: '6', actual: '0' });
    const warned = await gradeExercise(e, e.solution.replace('int s = 0;', 'int s = 0, inutile;'));
    assert.equal(warned.ok, true);
    assert.deepEqual(warned.warnings, ['Ligne 4 : variable « inutile » jamais utilisée']);
  });
});

test('test caché : nature de la faute, sans lieu, valeur ni nom de fichier', async () => {
  await withExercise(BASE, async (e) => {
    const r = await gradeExercise(e, e.solution.replace('i < n', 'i <= n').replace('int s = 0;', 'int s = 0;\n    if (n == 0) return 0;\n    if (n == 3) return 6;'));
    const hidden = r.checks.filter((c) => c.hidden);
    assert.deepEqual(hidden.map((c) => c.passed), [true, false]);
    assert.equal(hidden[1]?.message, 'Sur ce test caché, ton code sort des limites d’un bloc obtenu par malloc.');
    assert.doesNotMatch(JSON.stringify(hidden), /4417|cache_somme|ligne/);
    // Message choisi par le code de l'apprenant : jamais recopié.
    const wrong = await gradeExercise(e, e.starter);
    assert.equal(wrong.checks.filter((c) => c.hidden)[1]?.message, 'Un seul nombre, 1 case');
  });
});

test('test caché : un registre abîmé est nommé', async () => {
  const asm = (body: string) => `.intel_syntax noprefix\n.text\n.globl un\nun:\n${body}    ret\n.section .note.GNU-stack,"",@progbits\n`;
  const files = {
    'exercise.yaml': yaml('c: { entry: un.s }\n'),
    'statement.md': 'Écris `un`.\n',
    'solution/commentary.md': 'On rend 1.\n',
    'starter/un.s': asm('    mov eax, 0\n'),
    'solution/un.s': asm('    mov eax, 1\n'),
    'support/un.h': '#include <stdint.h>\nint64_t un(int64_t x);\n',
    'tests/test_un.c': '#include "epreuve.h"\n#include "un.h"\n\nTEST(un, "Rend 1") {\n    EGAL(1, un(0), "le résultat");\n}\n',
    'tests/hidden/cache_un.c': '#include "epreuve.h"\n#include "un.h"\n\nTEST(intacts, "Registres") {\n    EGAL(1, APPEL(un, 0), "le résultat");\n}\n',
  };
  await withExercise(files, async (e) => {
    assert.equal((await gradeExercise(e, e.solution)).ok, true);
    const r = await gradeExercise(e, asm('    mov r12, 5\n    mov eax, 1\n'));
    assert.equal(r.checks.find((c) => c.hidden)?.message, 'La fonction rend le registre r12 à son appelant avec une autre valeur');
  });
});

test('arrêts : récursion et boucle infinie donnent un verdict', async () => {
  await withExercise({ ...BASE, 'exercise.yaml': yaml('timeoutMs: 1000\nc: { entry: somme.c }\n') }, async (e) => {
    const deep = await gradeExercise(e, '#include "somme.h"\nint somme(const int *t, int n) { return somme(t, n + 1) + 1; }\n');
    assert.equal(deep.verdict?.kind, 'stack');
    const loop = await gradeExercise(e, '#include "somme.h"\nint somme(const int *t, int n) { while (n >= 0) { if (t) n = 3; } return 0; }\n');
    assert.equal(loop.verdict?.kind, 'time');
  });
});

test('mode write-tests : la suite passe sur le code juste et voit les versions boguées', async () => {
  const suite = (body: string) => `#include "epreuve.h"\n#include "somme.h"\n\nTEST(mien, "Mon test") {\n    ${body}\n}\n`;
  const files: Record<string, string> = {
    'exercise.yaml': yaml('c: { entry: tests/test_mien.c, mode: write-tests, subject: somme.c }\n'),
    'statement.md': BASE['statement.md'] as string,
    'solution/commentary.md': 'x\n',
    'starter/tests/test_mien.c': suite('VRAI(1, "à écrire");'),
    'solution/tests/test_mien.c': suite('int t[] = {1, 2, 3}; EGAL(6, somme(t, 3), "somme");'),
    'support/somme.h': BASE['support/somme.h'] as string,
    'support/somme.c': BASE['solution/somme.c'] as string,
    'mutants/m1.c': `// mutant: oublie la dernière case\n${(BASE['solution/somme.c'] as string).replace('i < n', 'i < n - 1')}`,
  };
  await withExercise(files, async (e) => {
    assert.equal((await gradeExercise(e, e.solution)).ok, true);
    const lazy = await gradeExercise(e, e.starter);
    assert.deepEqual(lazy.checks.map((c) => c.passed), [true, false]);
    const wrong = await gradeExercise(e, suite('int t[] = {1, 2}; EGAL(4, somme(t, 2), "1 + 2");'));
    assert.deepEqual(wrong.checks[0]?.comparison, { kind: 'text', expected: '4', actual: '3' });
  });
});

test('assembleur : même correction, registres à préserver compris', async () => {
  const files: Record<string, string> = {
    'exercise.yaml': yaml('c: { entry: double.s }\n'),
    'statement.md': 'Écris `fois2`.\n',
    'solution/commentary.md': 'x\n',
    'starter/double.s': '.intel_syntax noprefix\n.globl fois2\nfois2:\n    ret\n',
    'solution/double.s': '.intel_syntax noprefix\n.globl fois2\nfois2:\n    lea rax, [rdi + rdi]\n    ret\n',
    'tests/test_double.c': '#include "epreuve.h"\nlong fois2(long x);\n\nTEST(quatre, "Le double de 4") {\n    EGAL(8, APPEL(fois2, 4), "fois2(4)");\n}\n',
  };
  await withExercise(files, async (e) => {
    assert.equal((await gradeExercise(e, e.solution)).ok, true);
    const sale = await gradeExercise(e, '.intel_syntax noprefix\n.globl fois2\nfois2:\n    mov rbx, rdi\n    lea rax, [rbx + rbx]\n    ret\n');
    assert.match(sale.checks[0]?.message ?? '', /registre rbx/);
  });
});
