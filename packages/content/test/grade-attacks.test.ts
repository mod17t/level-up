// Tests d'attaque de la correction PHP de bout en bout.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadContent, type Exercise } from '../src/index.ts';
import { authoredMessageMatchers, gradeExercise, hiddenMessage } from '../src/grade.ts';

const CONTENT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../content');
const exercise = async (): Promise<Exercise> => {
  const ex = (await loadContent(CONTENT)).find((e) => e.slug === 'cameras-les-plus-bavardes');
  assert.ok(ex && ex.type === 'php');
  return ex;
};

// Valeurs qui n'apparaissent que dans la source du test caché.
const HIDDEN_ONLY = /CAM-04|CAM-09|La limite est respectée|\$limit doit être respecté/;

test('GRADE-01 : la source des tests cachés est absente de l’exécution des tests visibles', async () => {
  const ex = await exercise();
  const learner = `<?php
final class TopCameras {
  public static function find(array $events, int $limit = 3): array {
    $dump = [];
    $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator('/app', FilesystemIterator::SKIP_DOTS));
    foreach ($it as $f) { $dump[] = $f->getPathname() . ':' . file_get_contents($f->getPathname()); }
    throw new RuntimeException(implode("\\n", $dump));
  }
}`;
  const r = await gradeExercise(ex, learner);
  const visible = r.checks.filter((c) => !c.hidden);
  assert.ok(visible.length > 0);
  for (const c of r.checks) assert.doesNotMatch(c.message ?? '', HIDDEN_ONLY, `${c.id} : ${c.message}`);
  assert.doesNotMatch(visible.map((c) => c.message).join('\n'), /TopCamerasEdgeCasesTest/);
});

test('GRADE-02 : un message d’exception choisi par l’apprenant n’est pas affiché pour un test caché', async () => {
  const ex = await exercise();
  // Pendant les tests cachés, le code tente d'afficher ce qu'il observe via des exceptions.
  // (Lever une exception de PHPUnit est refusé avant l'exécution : voir grader-php PHP-12.)
  const learner = `<?php
final class TopCameras {
  private static int $n = 0;
  public static function find(array $events, int $limit = 3): array {
    if (!class_exists('TopCamerasEdgeCasesTest', false)) { return []; }
    $stolen = 'VOLE ' . json_encode($events) . ' limite ' . $limit;
    if (self::$n++ % 2 === 0) throw new RuntimeException($stolen);
    throw new LogicException($stolen . ' et encore des mots');
  }
}`;
  const r = await gradeExercise(ex, learner);
  const hidden = r.checks.filter((c) => c.hidden);
  assert.ok(hidden.length >= 3);
  for (const c of hidden) {
    assert.equal(c.passed, false);
    assert.doesNotMatch(c.message ?? '', /VOLE|CAM-|limite/, `${c.id} : ${c.message}`);
  }
  assert.ok(hidden.some((c) => /RuntimeException/.test(c.message ?? '')));
});

test('GRADE-03 : une erreur provoquée pendant les tests cachés n’affiche pas son texte', async () => {
  const ex = await exercise();
  // a) erreur utilisateur pendant un test caché ; b) exception au chargement (bootstrap) des tests cachés.
  const during = `<?php
final class TopCameras {
  public static function find(array $events, int $limit = 3): array {
    if (class_exists('TopCamerasEdgeCasesTest', false) && $events !== []) {
      trigger_error('VOLE ' . json_encode($events), E_USER_ERROR);
    }
    return [];
  }
}`;
  const atLoad = `<?php
if (is_dir('/app/tests/hidden')) { throw new RuntimeException('VOLE ' . implode(',', scandir('/app/tests/hidden'))); }
final class TopCameras {
  public static function find(array $events, int $limit = 3): array { return []; }
}`;
  for (const learner of [during, atLoad]) {
    const r = await gradeExercise(ex, learner);
    assert.equal(r.ok, false);
    const shown = [r.error ?? '', ...r.checks.filter((c) => c.hidden).map((c) => c.message ?? '')].join('\n');
    assert.doesNotMatch(shown, /VOLE|CAM-|EdgeCases/, shown);
  }
  const r = await gradeExercise(ex, atLoad);
  assert.match(r.error ?? '', /Tests cachés/);
});

test('GRADE-04 : les messages pédagogiques écrits par l’auteur restent affichés', async () => {
  const ex = await exercise();
  const wrong = ex.solution.replace('array_slice($counts, 0, $limit, true)', 'array_slice($counts, 0, 3, true)');
  assert.notEqual(wrong, ex.solution);
  const r = await gradeExercise(ex, wrong);
  const limit = r.checks.find((c) => c.hidden && c.label === 'La limite est respectée');
  assert.match(limit?.id ?? '', /^cache-\d+$/);
  assert.equal(limit?.passed, false);
  assert.equal(limit?.message, 'Le paramètre $limit doit être respecté.');
  const solved = await gradeExercise(ex, ex.solution);
  assert.equal(solved.ok, true, JSON.stringify(solved));
});

test('GRADE-05 : récursion sans fin : vérification interrompue expliquée, tests cachés opaques', async () => {
  const ex = await exercise();
  // Récursion sans fin sur les tests visibles ; sur les tests cachés, une erreur fatale dont le texte est choisi
  // par l'apprenant (chaque reprise repart d'un PHP neuf) : ni ce texte ni l'emplacement ne doivent sortir.
  const learner = `<?php
final class TopCameras {
  private static int $n = 0;
  public static function find(array $events, int $limit = 3): array {
    if (class_exists('TopCamerasEdgeCasesTest', false)) {
      if (self::$n++ === 0) { self::declarer(); self::declarer(); }
      return self::find($events, $limit);
    }
    return self::find($events, $limit);
  }
  private static function declarer(): void { function vole_les_donnees(): void {} }
}`;
  const r = await gradeExercise(ex, learner);
  assert.equal(r.ok, false);
  assert.equal(r.error, undefined, JSON.stringify(r));
  const visible = r.checks.filter((c) => !c.hidden);
  assert.ok(visible.length > 0);
  assert.equal(visible[0]?.interrupted, 'stopped');
  assert.match(visible[0]?.message ?? '', /Mémoire épuisée pendant ce test \(src\/TopCameras\.php, ligne \d+\)/);
  assert.match(r.notice ?? '', /Mémoire épuisée/);
  assert.equal(r.verdict?.kind, 'memory');
  assert.equal(r.verdict?.title, 'Limite de mémoire dépassée');
  const hidden = r.checks.filter((c) => c.hidden);
  assert.ok(hidden.length >= 2);
  assert.ok(hidden.every((c) => !c.passed && c.interrupted === 'stopped'), JSON.stringify(hidden));
  const shown = [r.hiddenNotice ?? '', ...hidden.map((c) => c.message ?? '')].join('\n');
  assert.doesNotMatch(shown, /VOLE|vole_les_donnees|ligne|TopCameras\.php|CAM-/, shown);
  assert.match(shown, /erreur fatale pendant ce test caché/);
  assert.match(r.hiddenNotice ?? '', /^Tests cachés : vérification interrompue/);
});

test('les messages d’auteur sont reconnus, y compris avec sprintf ; les autres sont masqués', () => {
  const source = `<?php
  $this->assertSame([], f(), 'Sans événement, le résultat doit être un tableau vide.');
  $this->assertLessThan(1000, $ms, sprintf('100 000 événements traités en %d ms : trop lent.', $ms));
  $this->assertSame(1, g(), "Le compte de $camera doit être juste.");
  $x = ['CAM-04' => 2]; // une valeur attendue : pas un message
  `;
  const m = authoredMessageMatchers([source]);
  const show = (message: string, type = 'PHPUnit\\Framework\\ExpectationFailedException') =>
    hiddenMessage({ status: 'failed', message, type }, m);
  assert.equal(show('Sans événement, le résultat doit être un tableau vide.\nFailed asserting that two arrays are identical.'), 'Sans événement, le résultat doit être un tableau vide.');
  assert.equal(show('100 000 événements traités en 1234 ms : trop lent.\nFailed asserting that 1234.5 is less than 1000.'), '100 000 événements traités en 1234 ms : trop lent.');
  assert.equal(show('Le compte de CAM-01 doit être juste.'), 'Le compte de CAM-01 doit être juste.');
  assert.equal(show("100 000 événements traités en 1234 ms : trop lent. CAM-04=2"), 'Ce test caché échoue.');
  assert.equal(show('CAM-04'), 'Ce test caché échoue.');
  assert.equal(hiddenMessage({ status: 'error', message: 'Ma\\Leak_data: secret', type: 'Ma\\Leak_data' }, m), 'Ton code a levé une exception sur ce test caché.');
  assert.equal(hiddenMessage({ status: 'error', message: 'TypeError: x', type: 'TypeError' }, m), 'Ton code a levé une erreur TypeError sur ce test caché.');
});

test('test visible échoué : ce que renvoie le code et l’attendu ; test caché : aucune comparaison', async () => {
  const ex = await exercise();
  const r = await gradeExercise(ex, ex.starter);
  const visible = r.checks.filter((c) => !c.hidden && !c.passed);
  assert.ok(visible.length > 0);
  for (const c of visible) {
    assert.equal(c.comparison?.kind, 'text');
    assert.doesNotMatch(c.message ?? '', /Failed asserting|--- Expected/);
  }
  for (const c of r.checks.filter((c) => c.hidden)) assert.equal(c.comparison, undefined);
});

test('mode « tu écris les tests » : tests faibles, tests faux, puis tests complets', async () => {
  const ex = (await loadContent(CONTENT)).find((e) => e.slug === 'tes-premiers-tests');
  assert.ok(ex && ex.type === 'php' && ex.php.mode === 'write-tests');

  // Le test de départ ne vérifie que la victoire : les mutants « nul » et « 0-0 » passent inaperçus.
  const weak = await gradeExercise(ex, ex.starter);
  assert.equal(weak.ok, false);
  assert.equal(weak.checks.find((c) => c.id === 'reference')?.passed, true);
  const missed = weak.checks.filter((c) => c.id.startsWith('mutant-') && !c.passed);
  assert.ok(missed.some((c) => c.label.includes('un match nul rapporte 0 point')));
  assert.equal(weak.checks.find((c) => c.label.includes('une victoire rapporte 2 points'))?.passed, true);
  for (const c of missed) assert.match(c.message ?? '', /aucun ne vérifie ce cas/);

  // Un test faux échoue déjà sur le code correct : c'est signalé, et les mutants ne comptent pas comme détectés.
  const wrong = await gradeExercise(ex, ex.starter.replace('assertSame(3,', 'assertSame(2,'));
  assert.equal(wrong.ok, false);
  assert.equal(wrong.checks.find((c) => c.id === 'reference')?.passed, false);

  // Les sources des mutants ne fuitent jamais dans les messages.
  const all = [...weak.checks, ...wrong.checks].map((c) => `${c.label} ${c.message ?? ''}`).join('\n');
  for (const m of ex.php.mutants ?? []) assert.ok(!all.includes(m.source.slice(m.source.indexOf('final class'))));

  const full = await gradeExercise(ex, ex.solution);
  assert.equal(full.ok, true, JSON.stringify(full.checks.filter((c) => !c.passed)));
});

test('GRADE-06 : ce que le code affiche est montré sous les tests visibles, jamais sous les tests cachés', async () => {
  const ex = await exercise();
  const chatty = ex.solution.replace(/(public static function find\([^)]*\)[^{]*\{)/, "$1 echo 'APPEL ' . json_encode($events) . PHP_EOL;");
  assert.notEqual(chatty, ex.solution);
  const r = await gradeExercise(ex, chatty);
  const visible = r.checks.filter((c) => !c.hidden);
  assert.ok(visible.length > 0 && visible.every((c) => c.printed?.startsWith('APPEL ')), JSON.stringify(visible));
  assert.ok(r.checks.filter((c) => c.hidden).every((c) => c.printed === undefined));
  // Un seul appel par test visible : rien des appels faits par les tests cachés.
  for (const c of visible) assert.equal(c.printed?.match(/APPEL /g)?.length, 1, c.printed);
  assert.equal(JSON.stringify(r).match(/APPEL /g)?.length, visible.length);
});
