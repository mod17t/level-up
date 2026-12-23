import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runJavaTests, translateMessage, translateCompileMessage, readChannel } from '../src/index.js';

const CALC_TEST = `import org.junit.jupiter.api.*;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import static org.junit.jupiter.api.Assertions.*;

class CalcTest {
    @Test @DisplayName("Le double de 2") void deux() { assertEquals(4, Calc.twice(2)); }
    @Test void trois() { assertEquals(6, Calc.twice(3), "Le double de 3"); }
    @ParameterizedTest @CsvSource({"0,0", "5,10", "-1,-2"}) void plusieurs(int n, int attendu) { assertEquals(attendu, Calc.twice(n)); }
}`;
const run = (calc, extra = {}, timeoutMs = 4000) => runJavaTests({ files: { 'src/Calc.java': calc, 'tests/CalcTest.java': CALC_TEST, ...extra }, timeoutMs });
const statuses = (r) => Object.fromEntries(r.tests.map((t) => [t.name, t.status]));

test('tout passe : ok, un résultat par méthode (les jeux paramétrés regroupés), nom affiché', async () => {
  const r = await run('public final class Calc { public static int twice(int n) { return n * 2; } }');
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.deepEqual(statuses(r), { deux: 'passed', trois: 'passed', plusieurs: 'passed' });
  assert.equal(r.tests.find((t) => t.name === 'deux').label, 'Le double de 2');
  assert.equal(r.tests[0].className, 'CalcTest');
});

test("un échec : message de l'assertion en français ; le pire jeu d'un test paramétré l'emporte", async () => {
  const r = await run('public final class Calc { public static int twice(int n) { return n == 5 ? 11 : n * 2; } }');
  assert.equal(r.ok, false);
  assert.deepEqual(statuses(r), { deux: 'passed', trois: 'passed', plusieurs: 'failed' });
  assert.match(r.tests.find((t) => t.name === 'plusieurs').message, /attendu : <10>, obtenu : <11>/);
});

test('erreur de compilation : fichier, ligne et message en français, aucun test', async () => {
  const r = await run('public final class Calc {\n  public static int twice(int n) { return n * 2 }\n}');
  assert.equal(r.error?.kind, 'fatal');
  assert.match(r.error.message, /src\/Calc\.java, ligne 2 : « ; » attendu/);
  assert.deepEqual(r.tests, []);
  assert.equal(r.compileErrors.length, 1);
});

test('une exception : type, message et ligne du code de l’apprenant', async () => {
  const r = await run(
    'public final class Calc {\n  public static int twice(int n) {\n    if (n == 3) throw new IllegalStateException("trois");\n    return n * 2;\n  }\n}',
  );
  const t = r.tests.find((x) => x.name === 'trois');
  assert.equal(t.status, 'error');
  assert.match(t.message, /^java\.lang\.IllegalStateException: trois \(Calc\.java, ligne 3\)/);
});

test('boucle infinie : le test en cours est nommé, les précédents gardent leur résultat', async () => {
  const r = await run('public final class Calc { public static int twice(int n) { if (n == 3) while (true) {} return n * 2; } }', {}, 2000);
  assert.equal(r.ok, false);
  assert.equal(r.interrupted?.reason, 'timeout');
  const t = r.tests.find((x) => x.name === 'trois');
  assert.equal(t.interrupted, 'timeout');
  assert.equal(r.tests.find((x) => x.name === 'deux').status, 'passed');
});

test('System.exit pendant un test : ce test est marqué, les suivants sont rejoués dans une nouvelle JVM', async () => {
  const r = await run('public final class Calc { public static int twice(int n) { if (n == 2) System.exit(0); return n * 2; } }');
  assert.equal(r.ok, false);
  assert.equal(r.interrupted?.reason, 'exit');
  assert.deepEqual(statuses(r), { deux: 'error', trois: 'passed', plusieurs: 'passed' });
});

test('System.exit avant le premier test : erreur globale', async () => {
  const r = await run('public final class Calc { static { System.exit(0); } public static int twice(int n) { return n * 2; } }', {
    'tests/AaaTest.java': 'class AaaTest { static { Calc.twice(1); } @org.junit.jupiter.api.Test void a() {} }',
  });
  assert.equal(r.ok, false);
  assert.ok(r.error || r.interrupted, JSON.stringify(r));
});

test('récursion sans fin : message en français', async () => {
  const r = await run('public final class Calc { public static int twice(int n) { return twice(n + 1); } }');
  assert.match(r.tests[0].message, /^Récursion trop profonde/);
});

test('mémoire épuisée : test marqué, les suivants rejoués', async () => {
  const r = await run(
    'import java.util.*;\npublic final class Calc { static List<long[]> l = new ArrayList<>(); public static int twice(int n) { if (n == 2) while (true) l.add(new long[1 << 20]); return n * 2; } }',
  );
  const t = r.tests.find((x) => x.name === 'deux');
  assert.match(t.message, /^Mémoire épuisée/);
  assert.equal(t.interrupted, 'memory');
  assert.equal(r.tests.find((x) => x.name === 'trois').status, 'passed', 'les tests suivants sont rejoués');
});

test('aucun test trouvé : erreur claire', async () => {
  const r = await runJavaTests({ files: { 'src/Calc.java': 'public final class Calc {}', 'tests/CalcTest.java': 'class CalcTest {}' } });
  assert.equal(r.error?.kind, 'fatal');
  assert.match(r.error.message, /Aucun test/);
});

test('traductions', () => {
  assert.equal(translateMessage('expected: <1> but was: <2>'), 'attendu : <1>, obtenu : <2>');
  assert.equal(translateCompileMessage('missing return statement'), 'instruction return manquante');
});

test('readChannel : seules les lignes signées comptent', () => {
  const out = '@@LU aa {"event":"report","tests":[]}\n@@LU bb {"event":"plan","expected":["A::b"]}\n@@LU cc {"event":"report","tests":[{"id":"x"}]}\n';
  const { report, progress } = readChannel(out, 'aa', 'bb');
  assert.deepEqual(report, { event: 'report', tests: [] });
  assert.deepEqual(progress.plan, ['A::b']);
});

test('ce que le code affiche est rendu test par test, plafonné, sans mélange entre les tests', async () => {
  const r = await run(
    'public final class Calc { public static int twice(int n) { System.out.println("n = " + n + " é"); if (n == 3) for (int i = 0; i < 100000; i++) System.err.print("xy"); return n * 2; } }',
  );
  assert.equal(r.ok, true, JSON.stringify(r).slice(0, 500));
  const printed = Object.fromEntries(r.tests.map((t) => [t.name, t.printed]));
  assert.equal(printed.deux, 'n = 2 é\n');
  assert.equal(printed.trois.length, 4000);
  assert.ok(printed.trois.startsWith('n = 3 é\nxyxy'));
  assert.match(printed.plusieurs, /^n = -?\d+ é\n$/);
  const silent = await run('public final class Calc { public static int twice(int n) { return n * 2; } }');
  assert.ok(silent.tests.every((t) => !('printed' in t)));
});
