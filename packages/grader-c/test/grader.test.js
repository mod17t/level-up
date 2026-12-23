import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runCProgram, runCTests } from '../src/index.js';

const H = '#include "epreuve.h"\n';
const run = (code, tests, extra = {}) => runCTests({ files: { 'code.c': code, 'tests/test_code.c': `${H}#include <stdlib.h>\n${tests}` }, ...extra });
/** Un seul test, dont le corps est donné ; rend son résultat. */
const one = async (code, body, extra) => {
  const r = await run(code, `${extra?.declare ?? ''}\nTEST(a, "a") { ${body} }`, extra);
  assert.equal(r.error, undefined, JSON.stringify(r));
  return r.tests[0];
};

test('réussite, échec avec valeurs, et ordre des tests du fichier', async () => {
  const r = await run(
    'int twice(int x) { return x == 3 ? 7 : 2 * x; }',
    'int twice(int);\nTEST(zero, "z") { EGAL(0, twice(0), "twice(0)"); }\nTEST(trois, "t") { EGAL(6, twice(3), "twice(%d)", 3); }\nTEST(cinq, "c") { EGAL(10, twice(5), "twice(5)"); }',
  );
  assert.equal(r.ok, false);
  assert.deepEqual(
    r.tests.map((t) => [t.className, t.name, t.status]),
    [
      ['test_code', 'zero', 'passed'],
      ['test_code', 'trois', 'failed'],
      ['test_code', 'cinq', 'passed'],
    ],
  );
  assert.deepEqual([r.tests[1].message, r.tests[1].expected, r.tests[1].actual], ['twice(3)', '6', '7']);
});

test('contrôles : hexadécimal, textes, tableaux, réels, booléens, signes', async () => {
  const r = await run(
    'int x;',
    `TEST(a, "a") { EGAL_HEXA(0xF0, (uint8_t)0x0F, "octet"); }
TEST(b, "b") { EGAL_TEXTE("oui", "non", "texte"); }
TEST(c, "c") { int8_t o[2] = {1, -2}; EGAL_TABLEAU(((int8_t[]){1, 2}), o, 2, "tableau"); }
TEST(d, "d") { PROCHE(0.3, 0.1 + 0.2, 1e-9, "proche"); EGAL(0.3, 0.1 + 0.2, "exact"); }
TEST(e, "e") { EGAL(4294967295u, (uint32_t)-1, "ok"); EGAL(5000000000, 705032704, "64 bits"); }
TEST(f, "f") { VRAI(1 > 2, "ordre"); }
TEST(g, "g") { int v = 1; int *p = &v; EGAL(&v, p, "ok"); EGAL(NULL, p, "nul"); }
TEST(h, "h") { EGAL_TEXTE(NULL, NULL, "deux NULL"); EGAL_TEXTE(NULL, "x", "un NULL"); }`,
  );
  assert.deepEqual(
    r.tests.map((t) => [t.expected, t.actual]),
    [
      ['0xF0', '0x0F'],
      ['"oui"', '"non"'],
      ['[1, 2]', '[1, -2]'],
      ['0.3', '0.30000000000000004'],
      ['5000000000', '705032704'],
      ['vrai', 'faux'],
      ['NULL', 'un pointeur non nul'],
      ['NULL', '"x"'],
    ],
  );
});

test('fautes de mémoire : chacune est nommée, avec sa ligne, et n’arrête que son test', async () => {
  const code = `#include <stdlib.h>
#include <string.h>
int apres(void) { int *p = malloc(12);
  p[3] = 1; free(p); return 0; }
int libere(void) { int *p = malloc(12); free(p);
  return p[0]; }
void deux(void) { char *p = malloc(1); free(p);
  free(p); }
void local(void) { int x = 1; int *volatile p = &x;
  free(p); }
int nul(int *p) {
  return *p; }
int pile(void) { char t[4]; char *volatile q = t;
  q[4] = 1; return t[0]; }
void fuite(void) {
  char *volatile p = malloc(5); p = 0; (void)p; }
int *perime(void) { int x = 3; int *volatile p = &x; return p; }`;
  const r = await run(
    code,
    `int apres(void); int libere(void); void deux(void); void local(void); int nul(int *); int pile(void); void fuite(void); int *perime(void);
TEST(t1, "1") { apres(); }
TEST(t2, "2") { libere(); }
TEST(t3, "3") { deux(); }
TEST(t4, "4") { local(); }
TEST(t5, "5") { nul(0); }
TEST(t6, "6") { pile(); }
TEST(t7, "7") { fuite(); }
TEST(t8, "8") { int *p = perime(); EGAL(3, *p, "x"); }
TEST(t9, "9") { VRAI(1, "ok"); }`,
  );
  assert.deepEqual(
    r.tests.map((t) => t.fault ?? t.status),
    ['heap-overflow', 'use-after-free', 'double-free', 'bad-free', 'null', 'stack-buffer', 'leak', 'dangling', 'passed'],
  );
  assert.equal(r.tests[0].message, 'Débordement : ton code écrit 4 octets juste après un bloc de 12 octets obtenu par malloc (code.c, ligne 4).');
  assert.match(r.tests[1].message, /lit 4 octets dans un bloc rendu par free à la ligne 5 de code\.c \(code\.c, ligne 6\)/);
  assert.match(r.tests[2].message, /code\.c, ligne 8/);
  assert.match(r.tests[4].message, /pointeur NULL.*code\.c, ligne 12/i);
  assert.match(r.tests[5].message, /tableau « t ».*ligne 14/);
  assert.equal(r.tests[6].message, 'Fuite de mémoire : 5 octets (1 bloc) jamais libérés, bloc demandé dans code.c, ligne 16.');
});

test('comportements indéfinis : débordement signé, décalage, indice, division', async () => {
  const r = await run(
    `int plus(int a) { return a + 1; }\nint dec(int n) { return 1 << n; }\nint idx(int i) { int t[3] = {0}; return t[i]; }\nint divi(int d) { return 7 / d; }`,
    `#include <stdio.h>\nint plus(int); int dec(int); int idx(int); int divi(int);
TEST(a, "a") { printf("avant\\n"); plus(2147483647); }\nTEST(b, "b") { dec(32); }\nTEST(c, "c") { idx(3); }\nTEST(d, "d") { divi(0); }`,
  );
  assert.deepEqual(
    r.tests.map((t) => t.fault),
    ['overflow', 'shift', 'bounds', 'division'],
  );
  assert.equal(r.tests[0].message, 'Comportement indéfini : débordement d’un entier signé, 2147483647 + 1 ne tient pas dans un « int » (code.c, ligne 1).');
  assert.equal(r.tests[0].printed, 'avant\n');
});

test('récursion sans fin, mémoire épuisée, exit et assert : raison nommée, les autres tests tournent', async () => {
  const r = await run(
    `#include <stdlib.h>\n#include <string.h>\n#include <assert.h>
int rec(int n) { volatile int x = n; return rec(n + 1) + x; }
void avale(void) { for (;;) { char *p = malloc(1 << 20); if (p) memset(p, 1, 1 << 20); } }
void sort(void) { exit(0); }\nvoid verifie(int x) { assert(x > 0); }`,
    `int rec(int); void avale(void); void sort(void); void verifie(int);
TEST(a, "a") { rec(0); }\nTEST(b, "b") { avale(); }\nTEST(c, "c") { sort(); }\nTEST(d, "d") { verifie(0); }\nTEST(e, "e") { VRAI(1, "ok"); }`,
  );
  assert.deepEqual(
    r.tests.map((t) => t.interrupted ?? t.fault ?? t.status),
    ['stack', 'memory', 'exit', 'abort', 'passed'],
  );
  assert.match(r.tests[3].printed, /Assertion `x > 0' failed/);
  assert.equal(r.interrupted.reason, 'stack');
});

test('boucle infinie : temps dépassé, les tests d’avant sont gardés, ceux d’après marqués', async () => {
  const r = await run(
    'void tourne(void) { for (volatile int i = 0;; i++) {} }',
    'void tourne(void);\nTEST(a, "a") { VRAI(1, "ok"); }\nTEST(b, "b") { tourne(); }\nTEST(c, "c") { VRAI(1, "ok"); }',
    { timeoutMs: 100 },
  );
  assert.deepEqual(
    r.tests.map((t) => t.interrupted ?? t.status),
    ['passed', 'timeout', 'not-run'],
  );
  assert.equal(r.interrupted.reason, 'timeout');
  assert.match(r.interrupted.message, /temps maximal de 0\.1 s/);
});

test('malloc trop grand rend NULL au lieu d’arrêter le test', async () => {
  assert.equal((await one('int x;', 'volatile size_t n = (size_t)1 << 40; EGAL(NULL, malloc(n), "malloc");')).status, 'passed');
});

test('erreurs de compilation, d’assemblage et de liens : traduites, avec leur ligne', async () => {
  const syntax = await run('int f(void) {\n  return 1\n}', 'TEST(a, "a") {}');
  assert.equal(syntax.error.message, 'Erreur de compilation dans code.c, ligne 2 : « ; » attendu avant « } »');
  const missing = await run('int f(void) { return g(1); }', 'TEST(a, "a") {}');
  assert.match(missing.error.message, /la fonction « g » n’est pas déclarée/);
  const link = await run('int x;', 'int absente(void);\nTEST(a, "a") { absente(); }');
  assert.match(link.error.message, /« absente » est utilisée, mais n’est définie dans aucun fichier/);
  const twice = await run('int main(void) { return 0; }', 'TEST(a, "a") {}');
  assert.match(twice.error.message, /ton fichier définit main/);
  const asm = await runCTests({ files: { 'f.s': '.intel_syntax noprefix\n.globl f\nf:\n  bouge rax, 1\n  ret\n', 'tests/test_f.c': `${H}TEST(a, "a") {}` } });
  assert.equal(asm.error.message, 'Erreur de compilation dans f.s, ligne 4 : instruction inconnue : « bouge rax,1 »');
});

test('avertissements de gcc : rendus même si tout passe', async () => {
  const r = await run('int f(void) { int inutile; return 1; }', 'int f(void);\nTEST(a, "a") { EGAL(1, f(), "f"); }');
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.deepEqual(r.warnings, [{ file: 'code.c', line: 1, message: 'variable « inutile » jamais utilisée' }]);
});

test('assembleur : appel, registres à préserver, plantage', async () => {
  const asm = `.intel_syntax noprefix\n.globl somme, sale, plante, six\nsomme:\n  lea rax, [rdi+rsi]\n  ret\nsale:\n  mov rbx, 1\n  mov r13, 2\n  ret\nplante:\n  mov rax, [rdi]\n  ret\nsix:\n  lea rax, [rdx+rcx]\n  add rax, r8\n  add rax, r9\n  ret\n`;
  const tests = `${H}long somme(long, long); long sale(void); long plante(long *); long six(long, long, long, long, long, long);
TEST(a, "a") { EGAL(5, somme(2, 3), "somme"); EGAL(7, APPEL(somme, 3, 4), "appel"); EGAL(18, APPEL(six, 1, 2, 3, 4, 5, 6), "six"); }
TEST(b, "b") { APPEL(sale); }
TEST(c, "c") { plante(0); }`;
  const r = await runCTests({ files: { 'f.s': asm, 'tests/test_f.c': tests } });
  assert.equal(r.tests[0].status, 'passed', JSON.stringify(r));
  assert.match(r.tests[1].message, /registre rbx/);
  assert.equal(r.tests[2].fault, 'null');
  assert.match(r.tests[2].message, /f\.s, ligne 11/);
});

test('sans contrôle de mémoire : un plantage reste nommé', async () => {
  const t = await one('int f(int *p) { return *p; }', 'f(0);', { sanitize: false, declare: 'int f(int *);' });
  assert.equal(t.fault, 'segfault');
});

test('programme complet : sortie, et refus d’un programme fautif', async () => {
  assert.equal((await runCProgram({ files: { 'extrait.c': '#include <stdio.h>\nint main(void) { printf("%d\\n", 6 * 7); }' } })).output, '42\n');
  const bad = await runCProgram({ files: { 'extrait.c': '#include <stdio.h>\nint main(void) { int x = 2147483647; printf("%d\\n", x + 1); }' } });
  assert.equal(bad.error?.kind, 'fatal');
});

test('nombres réels : écriture courte et lisible, exacte à l’égalité', async () => {
  const values = {
    30: '30',
    '16777220.0f': '16777220',
    '-0.25': '-0.25',
    '0.1 + 0.2': '0.30000000000000004',
    '1e300': '1e+300',
    '3e-9': '3e-09',
    0.0001: '0.0001',
    0.00005: '0.00005',
    '1e15': '1000000000000000',
    '0.0': '0',
  };
  const tests = Object.keys(values).map((v, i) => `TEST(t${i}, "t") { PROCHE(-7.5, (double)(${v}), 0.0, "v"); }`);
  const r = await run('int inutile;', tests.join('\n'));
  assert.deepEqual(
    r.tests.map((t) => t.actual),
    Object.values(values),
  );
});

test('EGAL : pointeurs opaques, tableaux, petits types', async () => {
  const t = await one(
    'struct boite { int x; };\nstruct boite *ouvrir(void) { return 0; }',
    'EGAL(NULL, ouvrir(), "rien"); int t[2] = {1, 2}; int *p = t; EGAL(t, p, "tableau"); const unsigned char c = 200; EGAL(200, c, "octet"); EGAL(c, 200, "octet"); EGAL(-1L, (short)-1, "signes");',
    { declare: 'struct boite; struct boite *ouvrir(void);' },
  );
  assert.equal(t.status, 'passed', JSON.stringify(t));
});
