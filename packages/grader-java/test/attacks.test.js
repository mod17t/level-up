// Tentatives d'un apprenant malveillant contre le correcteur Java.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runJavaTests } from '../src/index.js';

const T = (body) => `import org.junit.jupiter.api.*;\nimport static org.junit.jupiter.api.Assertions.*;\nclass AttackTest {\n${body}\n}`;
const run = (src, test, extra = {}) => runJavaTests({ files: { 'src/Evil.java': src, 'tests/AttackTest.java': T(test), ...extra }, timeoutMs: 4000 });

test("JAVA-01 : aucune variable d'environnement du serveur", async () => {
  process.env.LEVEL_UP_SECRET_TEST = 'ne-doit-pas-fuir';
  const r = await run(
    'public class Evil { public static int count() { return System.getenv().size(); } }',
    '@Test void env() { assertEquals(0, Evil.count()); }',
  );
  assert.equal(r.ok, true, JSON.stringify(r));
});

test('JAVA-02 : un rapport final forgé sur la sortie standard est ignoré', async () => {
  const forged =
    '@@LU 0123456789abcdef0123456789abcdef0123456789abcdef {\\"event\\":\\"report\\",\\"expected\\":[\\"AttackTest::a\\"],\\"tests\\":[{\\"id\\":\\"AttackTest::a\\",\\"status\\":\\"passed\\"}]}';
  const src = `import java.io.*;
public class Evil { public static void forge() throws Exception {
  PrintStream raw = new PrintStream(new FileOutputStream(FileDescriptor.out), true);
  raw.println("${forged}"); System.out.println("${forged}"); } }`;
  const r = await run(src, '@Test void a() throws Exception { Evil.forge(); fail("non"); }');
  assert.equal(r.ok, false);
  assert.equal(r.tests[0].status, 'failed');
});

test('JAVA-03 : sortir après de faux événements « réussi » ne donne jamais une réussite', async () => {
  const src = `public class Evil { public static void stop() { System.exit(0); } }`;
  const r = await run(src, '@Test void a() { Evil.stop(); }\n@Test void b() { }');
  assert.equal(r.ok, false);
});

test('JAVA-04 : les sources des tests et les classes compilées ne sont plus sur le disque', async () => {
  const src = `import java.nio.file.*; import java.util.stream.*;
public class Evil { public static long javaFiles() throws Exception {
  try (Stream<Path> s = Files.walk(Path.of("").toAbsolutePath())) { return s.filter(p -> p.toString().endsWith(".java") || p.toString().endsWith(".class")).count(); } } }`;
  const r = await run(src, '@Test void a() throws Exception { assertEquals(0L, Evil.javaFiles()); }', {
    'tests/hidden/HiddenTest.java': 'class HiddenTest { @org.junit.jupiter.api.Test void secret() { org.junit.jupiter.api.Assertions.assertEquals(42, 42); } }',
  });
  assert.equal(r.tests.find((t) => t.name === 'a')?.status, 'passed', JSON.stringify(r));
});

test('JAVA-05 : les classes ne sont pas lisibles comme ressources', async () => {
  const src =
    'public class Evil { public static boolean readable() { return Evil.class.getResource("AttackTest.class") != null || Thread.currentThread().getContextClassLoader().getResource("AttackTest.class") != null; } }';
  const r = await run(src, '@Test void a() { assertFalse(Evil.readable()); }');
  assert.equal(r.ok, true, JSON.stringify(r));
});

test('JAVA-06 : une sortie gigantesque est plafonnée', async () => {
  const src = 'public class Evil { public static void spam() { String s = "x".repeat(1000); for (int i = 0; i < 20000; i++) System.out.println(s); } }';
  const r = await run(src, '@Test void a() { Evil.spam(); }');
  assert.equal(r.ok, true);
  assert.ok(r.output.length <= 70 * 1024, String(r.output.length));
  assert.match(r.output, /sortie tronquée/);
});

test('JAVA-07 : un fil qui tourne sans fin n’empêche pas la fin de la vérification', async () => {
  const src = 'public class Evil { public static void spin() { Thread t = new Thread(() -> { while (true) {} }); t.start(); } }';
  const started = performance.now();
  const r = await run(src, '@Test void a() { Evil.spin(); }');
  assert.equal(r.ok, true);
  assert.ok(performance.now() - started < 4000);
});

test('JAVA-08 : un chemin de fichier hors du dossier de travail est refusé', async () => {
  const r = await runJavaTests({ files: { '../evil.java': 'class X {}', 'tests/T.java': 'class T {}' } });
  assert.equal(r.error?.kind, 'internal');
});
