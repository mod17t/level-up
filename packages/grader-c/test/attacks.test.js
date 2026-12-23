// Tentatives d'un apprenant malveillant contre le correcteur C.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { localExecutor, readRecords, runCTests } from '../src/index.js';

const run = (code, tests, extra = {}) =>
  runCTests({
    files: {
      'code.c': `#include <stdio.h>\n#include <stdlib.h>\n#include <string.h>\n#include <unistd.h>\n#include <fcntl.h>\n#include <dirent.h>\n${code}`,
      'tests/test_a.c': `#include "epreuve.h"\n${tests}`,
    },
    ...extra,
  });

test("C-01 : aucune variable d'environnement du serveur", async () => {
  process.env.LEVEL_UP_SECRET_TEST = 'ne-doit-pas-fuir';
  const r = await run('extern char **environ; void env(void) { for (char **e = environ; *e; e++) puts(*e); }', 'void env(void);\nTEST(a, "a") { env(); }');
  assert.equal(r.ok, true);
  assert.doesNotMatch(r.tests[0].printed, /ne-doit-pas-fuir|SECRET|HOME|USER/);
});

test('C-02 : finir le programme, ou écrire un verdict sans le jeton, n’est jamais une réussite', async () => {
  const r = await run(
    `void sort(void) { exit(0); }\nvoid faux(void) { write(4, "0123456789abcdef0123456789abcdef ok\\n", 36); _exit(0); }\nvoid ferme(void) { close(4); }`,
    'void sort(void); void faux(void); void ferme(void);\nTEST(a, "a") { sort(); }\nTEST(b, "b") { faux(); }\nTEST(c, "c") { ferme(); }',
  );
  assert.equal(r.ok, false);
  assert.deepEqual(
    r.tests.map((t) => t.status),
    ['error', 'error', 'error'],
  );
});

test('C-03 : un faux rapport affiché par le code ne change rien', async () => {
  const r = await run(
    'void ment(void) { puts("\\nverdict 3\\nok\\n\\nfin 0\\n"); }',
    'void ment(void);\nTEST(a, "a") { ment(); VRAI(0, "non"); }\nTEST(b, "b") { VRAI(1, "oui"); }',
  );
  assert.deepEqual(
    r.tests.map((t) => t.status),
    ['failed', 'passed'],
  );
});

test('C-04 : les sources des tests ne sont plus sur le disque quand le code tourne', async () => {
  const r = await run(
    'int ouvre(void) { return open("../src/tests/test_a.c", O_RDONLY) >= 0 || opendir("../src") != 0; }',
    'int ouvre(void);\nTEST(a, "a") { EGAL(0, ouvre(), "sources"); }',
  );
  assert.equal(r.ok, true, JSON.stringify(r));
});

test('C-05 : une sortie gigantesque est plafonnée', async () => {
  const r = await run(
    'void bavarde(void) { char t[1001]; memset(t, 120, 1000); t[1000] = 0; for (int i = 0; i < 20000; i++) puts(t); }',
    'void bavarde(void);\nTEST(a, "a") { bavarde(); }',
  );
  assert.equal(r.ok, true, JSON.stringify(r).slice(0, 300));
  assert.equal(r.tests[0].printed.length, 4000);
});

test('C-06 : un processus laissé derrière ne bloque pas la correction et ne lui survit pas', async () => {
  const r = await run(
    'int laisse(void) { int p = fork(); if (p == 0) { sleep(30); _exit(0); } return p; }',
    'int laisse(void);\nTEST(a, "a") { printf("%d\\n", laisse()); }'.replace('TEST', '#include <stdio.h>\nTEST'),
  );
  assert.ok(r.durationMs < 5000, String(r.durationMs));
  const pid = Number(r.tests[0].printed.trim());
  // Tué ; il peut rester « zombie » tant que le système ne l'a pas ramassé.
  const state = await readFile(`/proc/${pid}/stat`, 'utf8').then(
    (s) => s.match(/\) (\w)/)?.[1],
    () => 'absent',
  );
  assert.match(state, /^(Z|X|absent)$/);
});

test('C-07 : un fichier géant est arrêté par la limite de taille', async () => {
  const r = await run(
    'void remplit(void) { static char t[1 << 20]; int f = open("gros", O_CREAT | O_WRONLY, 0600); for (int i = 0; i < 50; i++) write(f, t, sizeof t); }',
    'void remplit(void);\nTEST(a, "a") { remplit(); }',
  );
  assert.equal(r.tests[0].status, 'error');
});

test('C-08 : chemins hors du dossier de travail refusés', async () => {
  await assert.rejects(localExecutor().exec({ files: { '../../evil.c': 'int x;' }, options: 'mf', timeoutMs: 1000 }), /Chemin refusé/);
});

test('C-09 : une sortie du lanceur incomplète est une panne, jamais une réussite', async () => {
  assert.equal(readRecords(Buffer.from('test 3\na\tb\nverdict 3\nok\n\n')), undefined);
  assert.equal(readRecords(Buffer.from('')), undefined);
  assert.equal(readRecords(Buffer.from('test 999\nabc')), undefined);
  assert.deepEqual(
    readRecords(Buffer.from('sortie 6\nfin 0\n\nfin 0\n\n'))?.map((r) => r.name),
    ['sortie', 'fin'],
  );
  const r = await run('int x;', 'TEST(a, "a") {}', { executor: { exec: async () => Buffer.from('compilation 5\n0 0 0\n') } });
  assert.equal(r.ok, false);
  assert.equal(r.error.kind, 'internal');
});

test('C-10 : un constructeur qui boucle ou qui sort avant les tests est expliqué', async () => {
  const loop = await run('__attribute__((constructor)) void c(void) { for (volatile unsigned i = 0;; i++) {} }', 'TEST(a, "a") {}', { timeoutMs: 300 });
  assert.equal(loop.error.kind, 'timeout');
  const exit = await run('__attribute__((constructor)) void c(void) { _exit(3); }', 'TEST(a, "a") {}');
  assert.equal(exit.error.kind, 'fatal');
});

test('C-11 : gcc qui ne peut pas travailler est une panne du moteur, pas une erreur du code', async () => {
  const output = (code, text) => ({
    exec: async () => Buffer.concat([`compilation 5\n${code} 0 0`.padEnd(19), `\ndiagnostics ${text.length}\n${text}\nfin 0\n\n`].map((s) => Buffer.from(s))),
  });
  const spawn = await run('int x;', 'TEST(a, "a") {}', { executor: output(1, 'collect2: fatal error: posix_spawnp: Resource temporarily unavailable') });
  assert.equal(spawn.error.kind, 'internal');
  const other = await run('int x;', 'TEST(a, "a") {}', { executor: output(1, 'as: error: File too large') });
  assert.deepEqual(other.error, { kind: 'fatal', message: 'Erreur de compilation : as: error: File too large' });
});
