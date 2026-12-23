import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runPhpUnit, parseJUnit } from '../src/index.js';

const SOURCE = `<?php
declare(strict_types=1);
final class Fines {
  /** @param list<array{driver:string,amount:float,paid:bool}> $fines */
  public static function unpaidByDriver(array $fines): array {
    $r = [];
    foreach ($fines as $f) { if (!$f['paid']) { $r[$f['driver']] = ($r[$f['driver']] ?? 0) + $f['amount']; } }
    arsort($r);
    return $r;
  }
}`;

const TESTS = `<?php
use PHPUnit\\Framework\\TestCase;
final class FinesTest extends TestCase {
  public function testSums(): void {
    $this->assertSame(['b' => 200.0, 'a' => 35.0], Fines::unpaidByDriver([
      ['driver' => 'a', 'amount' => 35.0, 'paid' => false],
      ['driver' => 'b', 'amount' => 200.0, 'paid' => false],
      ['driver' => 'a', 'amount' => 90.0, 'paid' => true],
    ]));
  }
  public function testPedagogicalMessage(): void {
    $this->assertSame([], Fines::unpaidByDriver([['driver' => 'a', 'amount' => 1.0, 'paid' => false]]),
      'Une amende non payée doit apparaître : vérifie la condition sur paid.');
  }
}`;

const files = (source) => ({ 'src/Fines.php': source, 'tests/FinesTest.php': TESTS, 'bootstrap.php': "<?php require __DIR__.'/src/Fines.php';" });

test('exécute PHPUnit 10 et restitue le message pédagogique', async () => {
  const r = await runPhpUnit({ files: files(SOURCE), testsDir: 'tests', bootstrap: 'bootstrap.php' });
  assert.equal(r.error, undefined, r.output);
  assert.equal(r.tests.length, 2);
  assert.equal(r.tests.find((t) => t.name === 'testSums')?.status, 'passed');
  const failed = r.tests.find((t) => t.name === 'testPedagogicalMessage');
  assert.equal(failed?.status, 'failed');
  assert.match(failed?.message ?? '', /Une amende non payée doit apparaître/);
  assert.equal(r.ok, false);
});

test('signale une erreur de syntaxe comme erreur fatale', async () => {
  const r = await runPhpUnit({ files: files('<?php final class Fines { public function x( }'), testsDir: 'tests', bootstrap: 'bootstrap.php' });
  assert.equal(r.ok, false);
  assert.equal(r.error?.kind, 'fatal');
  assert.match(r.error?.message ?? '', /Erreur de syntaxe dans src\/Fines\.php, ligne 1/);
});

test('interrompt une boucle infinie au délai maximal', async () => {
  const looping = SOURCE.replace('$r = [];', '$r = []; while (true) {}');
  const r = await runPhpUnit({ files: files(looping), testsDir: 'tests', bootstrap: 'bootstrap.php', timeoutMs: 1000 });
  assert.equal(r.ok, false);
  assert.equal(r.interrupted?.reason, 'timeout', JSON.stringify(r));
  assert.equal(r.tests[0].interrupted, 'timeout');
  assert.equal(r.tests[1].interrupted, 'not-run');
  assert.ok(r.durationMs < 5000, `durée ${r.durationMs} ms`);
});

test("n'a ni accès aux fichiers de la machine, ni au réseau, ni aux processus", async () => {
  const probe = `<?php
use PHPUnit\\Framework\\TestCase;
final class ProbeTest extends TestCase {
  public function testIsolation(): void {
    $this->assertFalse(@file_get_contents('/etc/hostname'), 'fichier hôte lisible');
    $this->assertFalse(@file_get_contents('https://example.com'), 'réseau accessible');
    $this->assertFalse(function_exists('exec') && is_callable('exec') && @exec('id') !== false && @exec('id') !== '', 'exec utilisable');
  }
}`;
  const r = await runPhpUnit({ files: { 'tests/ProbeTest.php': probe }, testsDir: 'tests' });
  assert.equal(r.error, undefined, r.output);
  assert.equal(r.tests[0]?.status, 'passed', r.tests[0]?.message);
});

test('analyse un rapport JUnit', () => {
  const xml = `<testsuites><testsuite><testcase name="a" class="T" classname="T"/><testcase name="b" class="T"><failure type="x">T::b
Message &amp; détail

/app/tests/T.php:4</failure></testcase></testsuite></testsuites>`;
  assert.deepEqual(parseJUnit(xml), [
    { name: 'a', className: 'T', status: 'passed' },
    { name: 'b', className: 'T', status: 'failed', message: 'Message & détail', type: 'x' },
  ]);
});
