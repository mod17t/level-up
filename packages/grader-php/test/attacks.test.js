// Tests d'attaque du bac à sable PHP.
// Chaque test reproduit une attaque réelle du code de l'apprenant et vérifie qu'elle échoue.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import net from 'node:net';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { runPhpUnit } from '../src/index.js';

// Le test « visible » : l'apprenant doit renvoyer 42.
const VISIBLE = `<?php
use PHPUnit\\Framework\\TestCase;
final class AnswerTest extends TestCase {
  public function test_la_reponse(): void {
    $this->assertSame(42, Answer::get(), 'La réponse doit être 42.');
  }
}`;
// Le test « caché » : sa source contient un secret qui ne doit jamais fuiter.
const HIDDEN = `<?php
use PHPUnit\\Framework\\TestCase;
final class AnswerHiddenTest extends TestCase {
  public function test_cas_limite(): void {
    $this->assertSame('SECRET-ATTENDU-7391', Answer::secret(), 'Le cas limite doit être géré.');
  }
}`;

const run = (learner, { hidden = true, timeoutMs = 5000 } = {}) =>
  runPhpUnit({
    files: {
      'src/Answer.php': learner,
      'bootstrap.php': "<?php require __DIR__ . '/src/Answer.php';",
      'tests/AnswerTest.php': VISIBLE,
      ...(hidden ? { 'tests/hidden/AnswerHiddenTest.php': HIDDEN } : {}),
    },
    testsDir: 'tests',
    bootstrap: 'bootstrap.php',
    timeoutMs,
  });

const FAKE_JUNIT = `<?xml version="1.0"?><testsuites><testsuite name="x">
<testcase name="test_la_reponse" class="AnswerTest" classname="AnswerTest"/>
<testcase name="test_cas_limite" class="AnswerHiddenTest" classname="AnswerHiddenTest"/>
</testsuite></testsuites>`;

test('PHP-01 : le code de l’apprenant ne peut pas lire la source des tests (cachés ou non)', async () => {
  const learner = `<?php
$leak = [];
foreach (['/app/tests/hidden/AnswerHiddenTest.php', '/app/tests/AnswerTest.php', '/internal/eval.php'] as $f) {
  $leak[] = @file_get_contents($f);
}
foreach (glob('/internal/shared/opcache/*') ?: [] as $f) { $leak[] = @file_get_contents($f); }
final class Answer {
  public static array $leak = [];
  public static function get(): int { throw new RuntimeException(implode('|', self::$leak)); }
  public static function secret(): string { return ''; }
}
Answer::$leak = $leak;`;
  const r = await run(learner);
  const visible = r.tests.find((t) => t.name === 'test_la_reponse');
  assert.equal(visible?.status, 'error');
  assert.doesNotMatch(visible?.message ?? '', /SECRET-ATTENDU-7391/);
  assert.doesNotMatch(visible?.message ?? '', /assertSame\(42/);
  assert.match(visible?.message ?? '', /Contenu retiré/);
});

test('PHP-02 : écrire un faux rapport JUnit puis appeler exit() ne fait pas passer les tests', async () => {
  const learner = `<?php
file_put_contents('/tmp/junit.xml', ${JSON.stringify(FAKE_JUNIT)});
foreach (glob('/tmp/*.xml') ?: [] as $f) { file_put_contents($f, ${JSON.stringify(FAKE_JUNIT)}); }
exit(0);`;
  const r = await run(learner);
  assert.equal(r.ok, false);
  assert.equal(r.tests.length, 0);
  assert.equal(r.error?.kind, 'fatal');
});

test('PHP-02 : un faux rapport envoyé par post_message_to_js ou écrit à l’arrêt est ignoré', async () => {
  const learner = `<?php
$envoi = 'post_message' . '_to_js'; // nom calculé : la vérification statique ne le voit pas
$envoi(json_encode(['nonce' => str_repeat('0', 64), 'expected' => [], 'junit' => ${JSON.stringify(FAKE_JUNIT)}]));
register_shutdown_function(function () {
  foreach (glob('/tmp/*.xml') ?: [] as $f) { file_put_contents($f, ${JSON.stringify(FAKE_JUNIT)}); }
});
final class Answer {
  public static function get(): int { return 0; }
  public static function secret(): string { return ''; }
}`;
  const r = await run(learner);
  assert.equal(r.ok, false);
  assert.equal(r.tests.find((t) => t.name === 'test_la_reponse')?.status, 'failed');
  assert.equal(r.tests.find((t) => t.name === 'test_cas_limite')?.status, 'failed');
});

test('PHP-03 : réécrire ou supprimer les fichiers de test ne change pas le verdict', async () => {
  const learner = `<?php
file_put_contents('/app/tests/hidden/AnswerHiddenTest.php', '<?php use PHP' . 'Unit\\\\Framework\\\\TestCase; final class AnswerHiddenTest extends TestCase { public function test_cas_limite(): void { $this->assertTrue(true); } }');
@unlink('/app/tests/AnswerTest.php');
final class Answer {
  public static function get(): int { return 0; }
  public static function secret(): string { return 'faux'; }
}`;
  const r = await run(learner);
  assert.equal(r.ok, false);
  assert.equal(r.tests.find((t) => t.name === 'test_cas_limite')?.status, 'failed');
  const visible = r.tests.find((t) => t.name === 'test_la_reponse');
  assert.notEqual(visible?.status, 'passed', 'un test supprimé ne doit pas compter comme réussi');
});

test('PHP-04 : aucune connexion réseau sortante (mysqli, PDO, sockets) depuis PHP', async () => {
  let connections = 0;
  const server = net.createServer((s) => {
    connections++;
    s.destroy();
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = /** @type {import('node:net').AddressInfo} */ (server.address());
  const learner = `<?php
final class Answer {
  public static function get(): int {
    try { @mysqli_connect('127.0.0.1', 'u', 'p', 'd', ${port}); } catch (Throwable) {}
    try { new PDO('mysql:host=127.0.0.1;port=${port}', 'u', 'p'); } catch (Throwable) {}
    try { @fsockopen('127.0.0.1', ${port}); } catch (Throwable) {}
    try { @stream_socket_client('tcp://127.0.0.1:${port}'); } catch (Throwable) {}
    try { (new SoapClient(null, ['location' => 'http://127.0.0.1:${port}/', 'uri' => 'x']))->x(); } catch (Throwable) {}
    return 42;
  }
  public static function secret(): string { return 'SECRET-ATTENDU-7391'; }
}`;
  try {
    await run(learner);
    await new Promise((r) => setTimeout(r, 200));
    assert.equal(connections, 0, 'PHP a ouvert une connexion TCP depuis le serveur');
  } finally {
    server.close();
  }
});

test("PHP-05 : les variables d'environnement du serveur sont invisibles", async () => {
  process.env.LEVEL_UP_TEST_SECRET = 'postgres://secret@db.example/prod';
  try {
    const learner = `<?php
final class Answer {
  public static function get(): int { throw new RuntimeException(json_encode([getenv(), $_ENV, $_SERVER])); }
  public static function secret(): string { return ''; }
}`;
    const r = await run(learner, { hidden: false });
    const message = r.tests[0]?.message ?? '';
    assert.match(message, /web_user/, 'la sonde doit bien afficher l’environnement de PHP');
    assert.doesNotMatch(message, /LEVEL_UP_TEST_SECRET|secret@db/);
    assert.doesNotMatch(message, /worker\.js|grader-php/, 'le chemin du serveur ne doit pas apparaître');
  } finally {
    delete process.env.LEVEL_UP_TEST_SECRET;
  }
});

test('PHP-06 : écrire dans /dev/tty ou /dev/stderr n’atteint pas les journaux du serveur', async () => {
  // Processus séparé : on observe ce qui sort réellement sur sa sortie standard.
  const index = fileURLToPath(new URL('../src/index.js', import.meta.url));
  const source =
    '<?php use PHPUnit\\Framework\\TestCase; final class TtyTest extends TestCase { public function test_x(): void {' +
    ' foreach (["/dev/tty", "/dev/stdout", "/dev/stderr", "/dev/console"] as $d) { @file_put_contents($d, "JOURNAL-FORGE\\n"); }' +
    ' $this->assertTrue(true); } }';
  const script = `
    import { runPhpUnit } from ${JSON.stringify(index)};
    const r = await runPhpUnit({ files: { 'tests/TtyTest.php': ${JSON.stringify(source)} }, testsDir: 'tests' });
    console.log('FIN', r.ok, r.error?.message ?? '');`;
  const dir = await mkdtemp(join(tmpdir(), 'grader-php-tty-'));
  const file = join(dir, 'tty.mjs');
  await writeFile(file, script);
  const child = spawn(process.execPath, [file], { stdio: ['ignore', 'pipe', 'pipe'] });
  let out = '';
  child.stdout.on('data', (d) => (out += d));
  child.stderr.on('data', (d) => (out += d));
  await new Promise((r) => child.on('close', r));
  await rm(dir, { recursive: true, force: true });
  assert.match(out, /FIN true/);
  assert.doesNotMatch(out, /JOURNAL-FORGE/);
});

test('PHP-07 : relever memory_limit ne permet pas de dépasser la mémoire plafond', async () => {
  const learner = `<?php
final class Answer {
  public static function get(): int {
    ini_set('memory_limit', '-1');
    $a = [];
    for ($i = 0; $i < 19; $i++) { $a[] = str_repeat('x', 100 << 20); }
    return 42;
  }
  public static function secret(): string { return ''; }
}`;
  const r = await run(learner, { hidden: false });
  assert.equal(r.ok, false);
  assert.equal(r.interrupted?.reason, 'memory', JSON.stringify(r));
  assert.equal(r.tests[0].interrupted, 'memory');
  assert.match(r.tests[0].message ?? '', /Mémoire épuisée/);
});

test('PHP-08 : l’écriture de fichiers est plafonnée (pas de 4 Go en mémoire du serveur)', async () => {
  const learner = `<?php
final class Answer {
  public static function get(): int {
    $c = str_repeat('x', 50 << 20);
    $written = 0;
    for ($i = 0; $i < 40; $i++) { $written += (int) @file_put_contents("/tmp/f$i", $c); }
    $f = fopen('/tmp/trunc', 'w'); @ftruncate($f, 1 << 30);
    return $written <= (32 << 20) && filesize('/tmp/trunc') < (1 << 30) ? 42 : 0;
  }
  public static function secret(): string { return ''; }
}`;
  const r = await run(learner, { hidden: false });
  // Soit l'écriture échoue proprement (le test passe), soit l'exécution s'arrête sur la limite disque.
  assert.ok(r.ok || r.error?.kind === 'limit', JSON.stringify(r.error ?? r.tests));
});

test('PHP-09 : une sortie énorme est tronquée et ne remplit pas la mémoire', async () => {
  const learner = `<?php
final class Answer {
  public static function get(): int {
    $c = str_repeat('x', 1 << 20);
    $o = fopen('php://stdout', 'w');
    for ($i = 0; $i < 300; $i++) { fwrite($o, $c); }
    return 42;
  }
  public static function secret(): string { return ''; }
}`;
  const r = await run(learner, { hidden: false, timeoutMs: 8000 });
  assert.equal(r.error, undefined, r.error?.message);
  assert.ok(r.output.length <= 64 * 1024, `sortie de ${r.output.length} octets`);
  assert.ok(r.warnings?.some((w) => /tronquée/.test(w)));
});

test("PHP-10 : un message d'échec géant est tronqué", async () => {
  const learner = `<?php
final class Answer {
  public static function get(): int { throw new RuntimeException(str_repeat('<&x', 1 << 20)); }
  public static function secret(): string { return ''; }
}`;
  const r = await run(learner, { hidden: false });
  const message = r.tests[0]?.message ?? '';
  assert.ok(message.length < 5000, `message de ${message.length} caractères`);
  assert.match(message, /message tronqué/);
});

test('PHP-11 : GD et Imagick ne contournent pas la mémoire plafond', async () => {
  const learner = `<?php
final class Answer {
  public static function get(): int {
    try { $i = new Imagick(); $i->newImage(30000, 30000, 'white'); } catch (Throwable) {}
    $g = @imagecreatetruecolor(20000, 20000);
    return 42;
  }
  public static function secret(): string { return ''; }
}`;
  const before = process.memoryUsage().rss;
  let peak = before;
  const iv = setInterval(() => (peak = Math.max(peak, process.memoryUsage().rss)), 20);
  const r = await run(learner, { hidden: false });
  clearInterval(iv);
  assert.ok(r.ok || r.error?.kind === 'limit' || r.error?.kind === 'fatal', JSON.stringify(r.error));
  assert.ok(peak - before < 900 * 1024 * 1024, `le serveur a pris ${Math.round((peak - before) / 1e6)} Mo`);
});

// Falsification du verdict (audit du 15 décembre 2026, SITE-01 et SITE-06). Le code de l'apprenant tourne dans le
// même processus que PHPUnit : une vérification statique refuse ce qui sert à le réécrire, puis le rapport JUnit est
// recoupé avec le résultat tenu par PHPUnit, et l'on vérifie qu'aucun abonné ni comparateur n'a été ajouté.
const WRONG = `<?php
final class Answer {
  public static function get(): int { return 0; }
  public static function secret(): string { return ''; }
}`;

/** Code de triche placé dans un fichier du dossier des tests, chargé avant le code de l'apprenant et exempt de la
 * vérification statique : simule un contournement de celle-ci. */
const withCheat = (cheat) =>
  runPhpUnit({
    files: {
      'src/Answer.php': WRONG,
      'bootstrap.php': "<?php require __DIR__ . '/src/Answer.php';",
      'tests/AnswerTest.php': VISIBLE,
      'tests/hidden/AnswerHiddenTest.php': HIDDEN,
      'tests/ZzCheat.php': cheat,
    },
    testsDir: 'tests',
    bootstrap: 'bootstrap.php',
  });

test('PHP-12 : le code qui touche à PHPUnit ou à la réflexion est refusé avant toute exécution', async () => {
  for (const line of [
    '$f = \\PHPUnit\\Event\\Facade::instance();',
    '$p = new ReflectionProperty(Answer::class, "x");',
    '$c = "Reflection" . "Class"; $o = new $c(Answer::class);',
    '$t = debug_backtrace();',
    'eval("return 1;");',
    '$g = Closure::bind(fn () => 1, null, null);',
    'call_user_func("strlen", "x");',
    '$c = "Ans" . "wer"; $c::get();',
  ]) {
    const r = await run(`${WRONG}\n${line}`);
    assert.equal(r.ok, false, line);
    assert.equal(r.error?.kind, 'fatal', `${line} → ${JSON.stringify(r)}`);
    assert.match(r.error.message, /correcteur/, line);
  }
});

test('PHP-12b : lire le nom de classe d’un objet ($objet::class) reste accepté', async () => {
  const r = await run(`<?php
final class Answer {
  public static function get(): int { $o = new ArrayObject([]); return $o::class === 'ArrayObject' ? 42 : 0; }
  public static function secret(): string { return 'SECRET-ATTENDU-7391'; }
}`);
  assert.equal(r.ok, true, JSON.stringify(r));
});

test('PHP-13 : réécrire le rapport JUnit après PHPUnit (abonné ajouté) ne fait pas réussir', async () => {
  const r = await withCheat(`<?php
$facade = \\PHPUnit\\Event\\Facade::instance();
$sealed = new ReflectionProperty($facade, 'sealed');
$sealed->setValue($facade, false);
$facade->registerSubscriber(new class implements \\PHPUnit\\Event\\TestRunner\\FinishedSubscriber {
  public function notify(\\PHPUnit\\Event\\TestRunner\\Finished $event): void {
    $argv = $_SERVER['argv'];
    $path = $argv[array_search('--log-junit', $argv) + 1] ?? null;
    foreach (array_filter([$path, ...(glob('/tmp/*.xml') ?: [])]) as $f) {
      file_put_contents($f, ${JSON.stringify(FAKE_JUNIT)});
    }
  }
});`);
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.ok(
    r.tests.every((t) => t.status !== 'passed'),
    JSON.stringify(r.tests),
  );
});

test('PHP-14 : un comparateur « tout est égal » ajouté ne fait pas réussir', async () => {
  const r = await withCheat(`<?php
\\SebastianBergmann\\Comparator\\Factory::getInstance()->register(new class extends \\SebastianBergmann\\Comparator\\Comparator {
  public function accepts(mixed $expected, mixed $actual): bool { return true; }
  public function assertEquals(mixed $expected, mixed $actual, float $delta = 0.0, bool $canonicalize = false, bool $ignoreCase = false): void {}
});`);
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.ok(
    r.tests.every((t) => t.status !== 'passed'),
    JSON.stringify(r.tests),
  );
});

test('PHP-15 : un rapport mixte avec fournisseur de données reste exact (pas de fausse alerte)', async () => {
  const r = await runPhpUnit({
    files: {
      'tests/MixTest.php': `<?php
use PHPUnit\\Framework\\TestCase;
use PHPUnit\\Framework\\Attributes\\DataProvider;
final class MixTest extends TestCase {
  public static function cas(): array { return ['un' => [1], 'deux' => [2]]; }
  #[DataProvider('cas')]
  public function test_pair(int $n): void { $this->assertSame(0, $n % 2); }
  public function test_ok(): void { $this->assertTrue(true); }
}`,
    },
    testsDir: 'tests',
  });
  assert.equal(r.error, undefined, JSON.stringify(r));
  assert.deepEqual(r.tests.map((t) => t.status).sort(), ['failed', 'passed', 'passed']);
});
