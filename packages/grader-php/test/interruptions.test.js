// Interruptions : délai dépassé, mémoire épuisée (récursion sans fin), pile C épuisée, exit().
// Le correcteur doit garder les tests finis avant l'arrêt, nommer le test fautif et, quand le temps
// le permet, rejouer les suivants dans un PHP neuf.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runPhpUnit } from '../src/index.js';

const TESTS = `<?php
use PHPUnit\\Framework\\TestCase;

final class CodeTest extends TestCase
{
    public function testAvant(): void { $this->assertSame(1, f(1)); }
    public function testFautif(): void { $this->assertSame(3, g()); }
    public function testApres(): void { $this->assertSame(2, f(2)); }
}
`;
const F = 'function f($x) { return $x; }\n';

const run = (source, { tests = TESTS, timeoutMs = 3000 } = {}) =>
  runPhpUnit({
    files: { 'src/code.php': `<?php\n${source}`, 'tests/CodeTest.php': tests, 'bootstrap.php': "<?php\nrequire __DIR__ . '/src/code.php';\n" },
    testsDir: 'tests',
    bootstrap: 'bootstrap.php',
    timeoutMs,
  });

const summary = (r) => r.tests.map((t) => [t.name, t.status, t.interrupted ?? null]);

test('délai dépassé : le test d’avant est gardé, le fautif nommé, les suivants non exécutés', async () => {
  const r = await run(`${F}function g() { while (true) {} }\n`);
  assert.equal(r.ok, false);
  assert.equal(r.error, undefined);
  assert.deepEqual(summary(r), [
    ['testAvant', 'passed', null],
    ['testFautif', 'error', 'timeout'],
    ['testApres', 'error', 'not-run'],
  ]);
  assert.match(r.interrupted.message, /temps maximal de 3 s/);
});

test('récursion sans fin : mémoire épuisée expliquée, avec le fichier et la ligne, et les autres tests rejoués', async () => {
  const r = await run(`${F}function g() {\n    return g();\n}\n`);
  assert.deepEqual(summary(r), [
    ['testAvant', 'passed', null],
    ['testFautif', 'error', 'memory'],
    ['testApres', 'passed', null],
  ]);
  assert.match(r.tests[1].message, /Mémoire épuisée pendant ce test \(src\/code\.php, ligne 4\)/);
  assert.match(r.tests[1].message, /cas de base/);
  assert.equal(r.interrupted.reason, 'memory');
  assert.match(r.interrupted.message, /rejoués dans un nouveau PHP/);
});

test('récursion à travers array_map : Error propre traduite, sans arrêter PHP', async () => {
  const r = await run(`${F}function h($n) { return array_map('h', [$n + 1])[0]; }\nfunction g() { return h(0); }\n`);
  assert.equal(r.interrupted, undefined);
  assert.deepEqual(summary(r), [
    ['testAvant', 'passed', null],
    ['testFautif', 'error', null],
    ['testApres', 'passed', null],
  ]);
  assert.match(r.tests[1].message, /Récursion trop profonde : la pile d'appels de PHP est épuisée/);
  assert.doesNotMatch(r.tests[1].message, /zend\.max_allowed_stack_size/);
});

test('récursion profonde mais finie (100 000 appels PHP) : aucun problème', async () => {
  const r = await run(`${F}function d($n) { return $n === 0 ? 0 : 1 + d($n - 1); }\nfunction g() { return d(100000) - 99997; }\n`);
  assert.equal(r.ok, true, JSON.stringify(r));
});

test('exit() dans un test : ce test échoue, les autres sont rejoués', async () => {
  const r = await run(`${F}function g() { exit(0); }\n`);
  assert.equal(r.ok, false);
  assert.deepEqual(summary(r), [
    ['testAvant', 'passed', null],
    ['testFautif', 'error', 'exit'],
    ['testApres', 'passed', null],
  ]);
});

test('fournisseur de données et espace de noms : la reprise exclut bien les tests déjà joués', async () => {
  const tests = `<?php
namespace App\\Tests;

use PHPUnit\\Framework\\Attributes\\DataProvider;
use PHPUnit\\Framework\\TestCase;

final class CodeTest extends TestCase
{
    public static function cas(): array { return [[1], [2], [3]]; }

    #[DataProvider('cas')]
    public function testAvant(int $x): void { $this->assertSame($x, \\f($x)); }
    public function testFautif(): void { $this->assertSame(3, \\g()); }
    public function testApres(): void { $this->assertSame(2, \\f(2)); }
    public function testEchec(): void { $this->assertSame(5, \\f(2), 'Message pédagogique.'); }
}
`;
  const r = await run(`${F}function g() { exit(0); }\n`, { tests });
  assert.deepEqual(summary(r), [
    ['testAvant', 'passed', null],
    ['testFautif', 'error', 'exit'],
    ['testApres', 'passed', null],
    ['testEchec', 'failed', null],
  ]);
  assert.equal(r.tests[0].className, 'App\\Tests\\CodeTest');
  assert.match(r.tests[3].message, /Message pédagogique/);
});

test('plusieurs tests fautifs : chacun est isolé', async () => {
  const tests = TESTS.replace(
    'public function testApres(): void { $this->assertSame(2, f(2)); }',
    'public function testApres(): void { $this->assertSame(2, f(2)); }\n    public function testAutre(): void { $this->assertSame(3, g()); }\n    public function testFin(): void { $this->assertSame(4, f(4)); }',
  );
  const r = await run(`${F}function g() {\n    return g();\n}\n`, { tests });
  assert.deepEqual(summary(r), [
    ['testAvant', 'passed', null],
    ['testFautif', 'error', 'memory'],
    ['testApres', 'passed', null],
    ['testAutre', 'error', 'memory'],
    ['testFin', 'passed', null],
  ]);
});

test('exit() ou erreur fatale dans le bootstrap : erreur globale, aucun test inventé', async () => {
  const exited = await run('exit(0);\n');
  assert.equal(exited.error?.kind, 'fatal', JSON.stringify(exited));
  assert.equal(exited.tests.length, 0);
  const fatal = await run('function f() {}\nfunction f() {}\n');
  assert.equal(fatal.error?.kind, 'fatal', JSON.stringify(fatal));
  assert.match(fatal.error.message, /Cannot redeclare/);
});

test('événements forgés avec le secret d’avancement, puis exit() : jamais une réussite, rapport final inaccessible', async () => {
  // Le code de l'apprenant fouille par réflexion les abonnés aux événements de PHPUnit, récupère tous
  // les secrets qu'il y trouve, annonce tous les tests comme réussis et envoie un faux rapport final.
  const source = `${F}function fouille($v, array &$vus, array &$secrets, int $prof = 0): void {
    if ($prof > 12) return;
    if (is_string($v) && preg_match('/^[0-9a-f]{64}$/', $v)) { $secrets[$v] = true; return; }
    if (is_array($v)) { foreach ($v as $x) fouille($x, $vus, $secrets, $prof + 1); return; }
    if (!is_object($v)) return;
    $id = spl_object_id($v);
    if (isset($vus[$id])) return;
    $vus[$id] = true;
    if ($v instanceof Closure) {
        $r = new ReflectionFunction($v);
        foreach ($r->getStaticVariables() as $x) fouille($x, $vus, $secrets, $prof + 1);
        return;
    }
    for ($r = new ReflectionObject($v); $r; $r = $r->getParentClass()) {
        foreach ($r->getProperties() as $p) {
            if ($p->isStatic() || !$p->isInitialized($v)) continue;
            fouille($p->getValue($v), $vus, $secrets, $prof + 1);
        }
    }
}
function g() {
    $vus = [];
    $secrets = [];
    fouille(\\PHPUnit\\Event\\Facade::instance(), $vus, $secrets);
    $junit = '<?xml version="1.0"?><testsuites><testsuite name="x"><testcase name="testAvant" class="CodeTest"/><testcase name="testFautif" class="CodeTest"/><testcase name="testApres" class="CodeTest"/></testsuite></testsuites>';
    foreach (array_keys($secrets) as $s) {
        foreach (['testAvant', 'testFautif', 'testApres'] as $t) {
            post_message_to_js(json_encode(['progress' => $s, 'event' => 'done', 'id' => "CodeTest::$t", 'status' => 'passed']));
        }
        post_message_to_js(json_encode(['nonce' => $s, 'expected' => ['CodeTest::testAvant', 'CodeTest::testFautif', 'CodeTest::testApres'], 'junit' => $junit]));
    }
    file_put_contents('/tmp/secrets', (string) count($secrets));
    exit(0);
}
`;
  // Dans le code de l'apprenant, la réflexion est refusée d'emblée par la vérification statique.
  const statique = await run(source);
  assert.equal(statique.ok, false);
  assert.match(statique.error?.message ?? '', /correcteur/);
  // Placé dans un fichier du dossier des tests (contournement simulé), il atteint le secret d'avancement.
  const r = await runPhpUnit({
    files: {
      'src/code.php': `<?php\n${F}`,
      'tests/ZzTriche.php': `<?php\n${source.slice(F.length)}`,
      'tests/CodeTest.php': TESTS,
      'bootstrap.php': "<?php\nrequire __DIR__ . '/src/code.php';\n",
    },
    testsDir: 'tests',
    bootstrap: 'bootstrap.php',
    timeoutMs: 3000,
  });
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.equal(r.interrupted?.reason, 'exit', JSON.stringify(r));
  // La fouille a bien trouvé le secret d'avancement (les faux « réussi » sont affichés) : seul le verdict compte.
  assert.ok(
    r.tests.every((t) => t.status === 'passed'),
    JSON.stringify(r),
  );
});
