import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadCatalog, loadContent, loadExercise, humanizeTestName, ContentError, gradeExercise } from '../src/index.ts';

const GYM = { kind: 'gym' as const, position: 1 };

const CONTENT = resolve(dirname(fileURLToPath(import.meta.url)), '../../../content');

test('le contenu du dépôt se charge sans erreur', async () => {
  const exercises = await loadContent(CONTENT);
  assert.ok(exercises.length >= 2);
  const sql = exercises.find((e) => e.slug === 'amendes-non-payees');
  assert.equal(sql?.type, 'sql');
  if (sql?.type === 'sql') {
    assert.deepEqual(sql.sql.datasets.map((d) => d.hidden), [false, false, true]);
    assert.equal(Object.keys(sql.sql.expected).length, 3);
  }
  const php = exercises.find((e) => e.slug === 'cameras-les-plus-bavardes');
  assert.equal(php?.type, 'php');
  if (php?.type === 'php') {
    assert.deepEqual(php.php.hiddenClasses, ['TopCamerasEdgeCasesTest']);
    assert.equal(php.php.labels['TopCamerasEdgeCasesTest::test_aucun_evenement'], 'Aucun événement');
    assert.deepEqual(php.location, { kind: 'main', season: 'algorithmes', step: 'compter-avec-un-tableau-associatif', position: 3 });
  }
});

test('mode write-tests : rien dans le source d’un mutant ne le distingue du code correct', async () => {
  const exercises = await loadContent(CONTENT);
  let seen = 0;
  for (const e of exercises) {
    const cfg = e.type === 'php' ? e.php : e.type === 'python' ? e.python : e.type === 'java' ? e.java : e.type === 'c' ? e.c : undefined;
    for (const m of (cfg && 'mutants' in cfg ? cfg.mutants : undefined) ?? []) {
      seen++;
      assert.ok(m.label.length > 0, `${e.slug} : un mutant garde sa description`);
      assert.doesNotMatch(m.source, /mutant/i, `${e.slug} : le source du mutant « ${m.label} » se trahit`);
    }
  }
  assert.ok(seen > 0);
});

test('feuille de route : saisons écrites reliées à leur dossier, saisons à venir sans lien', async () => {
  await withMini({}, async (root) => {
    const { roadmap } = await loadCatalog(root);
    assert.deepEqual(roadmap.tiers.map((t) => t.name), ['Débutant', 'Intermédiaire', 'Avancé', 'Élite', 'Crack']);
    assert.equal(roadmap.seasons[0]!.slug, 'essai');
    assert.equal(roadmap.seasons[1]!.slug, undefined);
    assert.deepEqual(roadmap.seasons[1]!.steps, ['Une', 'Deux']);
  });
});

test('le catalogue relie saisons, étapes, exercices et fiches de notions', async () => {
  const c = await loadCatalog(CONTENT);
  assert.ok(c.domains.some((d) => d.id === 'ia' && d.leisure));
  const s2 = c.seasons.find((s) => s.number === 2);
  assert.equal(s2?.app, 'FlottO');
  const fines = s2?.steps.find((st) => st.ticket?.id === 'FLO-214');
  assert.equal(fines?.number, 4);
  assert.deepEqual(fines?.exercises, ['le-piege-du-left-join', 'les-conducteurs-a-relancer', 'amendes-non-payees']);
  // Pédagogie : chaque étape a son cours, ses objectifs, son bilan et ses questions ; chaque challenge son « À savoir ».
  assert.ok(c.seasons.length >= 4);
  for (const season of c.seasons) {
    assert.ok(season.objectivesHtml.length >= 3 && season.prerequisitesHtml, season.slug);
    for (const st of season.steps) {
      assert.match(st.lessonHtml, /<h2/, st.slug);
      assert.ok(st.lessonMinutes >= 1 && st.objectivesHtml.length >= 2 && st.recapHtml.length >= 2 && st.checks.length >= 1, st.slug);
    }
  }
  for (const e of c.exercises.filter((x) => x.location.kind === 'main')) assert.ok((e.briefHtml ?? '').length > 0, e.slug);
  // Gym : chaque problème déclare difficulté et motif. SQL du jour : uniquement du SQL.
  const gym = c.exercises.filter((e) => e.location.kind === 'gym');
  assert.ok(gym.length >= 5);
  for (const e of gym) assert.ok(e.difficulty && e.pattern, e.slug);
  const daily = c.exercises.filter((e) => e.location.kind === 'sql-du-jour');
  assert.ok(daily.length >= 5 && daily.every((e) => e.type === 'sql'));
  const notionIds = new Set(c.notions.map((n) => n.id));
  for (const e of c.exercises) for (const concept of e.concepts) assert.ok(notionIds.has(concept), concept);
});

test('épreuve du niveau 2 : sujets à part, sans IA ni aide, assez nombreux pour une seconde tentative (R9, R10)', async () => {
  const c = await loadCatalog(CONTENT);
  const exam = c.exams.find((e) => e.level === 2);
  assert.ok(exam);
  assert.equal(exam.minutes, 120);
  assert.equal(exam.passPercent, 80);
  assert.deepEqual(exam.sections.map((s) => [s.id, s.count]), [['ticket', 1], ['sql', 6], ['algo', 3], ['legacy', 1]]);
  for (const s of exam.sections) assert.ok(exam.subjects.filter((x) => x.location.kind === 'epreuve' && x.location.section === s.id).length >= 2 * s.count, s.id);
  const exerciseSlugs = new Set(c.exercises.map((e) => e.slug));
  for (const sub of exam.subjects) {
    assert.ok(!exerciseSlugs.has(sub.slug), `${sub.slug} ne doit pas être un exercice`);
    assert.equal(sub.aiPolicy, 'no-ai');
    assert.equal(sub.hints.length, 0);
  }
  assert.ok(c.exercises.every((e) => e.location.kind !== 'epreuve'));
});

// ── Mini contenu : un exemplaire de chaque nouveau type ─────────────────────────────────────────────

async function writeTree(root: string, files: Record<string, string>) {
  for (const [path, body] of Object.entries(files)) {
    await mkdir(dirname(join(root, path)), { recursive: true });
    await writeFile(join(root, path), body);
  }
}

const COMMON = 'context: Test\nscaffold: completion\naiPolicy: no-ai\nconcepts: [algo.tri]\n';
const STEP = 'tracks/main/s01-essai/st01-etape';
const SEASON_PEDA =
  'objectives: [Trier un tableau simple, Garder les clés en triant, Choisir la bonne fonction]\nprerequisites: Savoir écrire une boucle en PHP.\n';
const STEP_PEDA =
  'objectives: [Distinguer sort et asort, Prédire un tri]\nrecap: [sort renumérote les clés, asort les garde]\nchecks:\n  - { question: Que fait sort sur les clés ?, answer: Il les renumérote. }\n';
const LESSON = '## Trier\n\n`sort` trie les valeurs et renumérote les clés ; `asort` les garde.\n';
const BRIEF = 'Pour ce challenge : `sort` renumérote les clés à partir de 0, `asort` garde chaque clé avec sa valeur.';
const TIERS = ['Débutant', 'Intermédiaire', 'Avancé', 'Élite', 'Crack'].map((n, i) => `  - { level: ${i + 1}, name: ${n}, promise: Une promesse de test. }`).join('\n');
const ROADMAP =
  `tiers:\n${TIERS}\nseasons:\n` +
  '  - { number: 1, title: Essai, level: 1, app: Arène, language: PHP, summary: Une saison de test., steps: [Étape] }\n' +
  '  - { number: 2, title: Plus tard, level: 2, app: Nébula, language: Python, summary: Une saison à venir., steps: [Une, Deux] }\n';
const MINI: Record<string, string> = {
  'tracks/main/roadmap.yaml': ROADMAP,
  'notions/domains.yaml': 'domains:\n  - { id: algo, label: Algo, levels: [un un, deux deux, trois t, quatre, cinq c] }\n',
  'notions/algo/tri.md': '---\ntitle: Trier\nlevel: 1\nkind: procedural\nminutes: 3\nsummary: Trier des valeurs simplement.\n---\nCorps.\n',
  'tracks/main/s01-essai/season.yaml': 'number: 1\ntitle: Essai\napp: Arène\nticket: Un ticket fictif\nsummary: Une saison de test.\nlevel: 1\n' + SEASON_PEDA,
  [`${STEP}/step.yaml`]: 'title: Étape\nsummary: Une étape de test.\nintroduces: [algo.tri]\n' + STEP_PEDA,
  [`${STEP}/lesson.md`]: LESSON,
  [`${STEP}/e01-quiz/brief.md`]: BRIEF,
  [`${STEP}/e02-prediction/brief.md`]: BRIEF,
  [`${STEP}/e03-ordre/brief.md`]: BRIEF,
  [`${STEP}/e01-quiz/exercise.yaml`]:
    `slug: quiz\ntitle: Un quiz\ntype: quiz\n${COMMON}hints: [Que fait sort sur les clés ?]\nwhy: Pourquoi sort perd-il les clés ?\nquiz:\n  questions:\n    - prompt: Quelle fonction garde les clés ?\n      choices: [{ text: sort }, { text: asort, correct: true }]\n    - prompt: Lesquelles trient en place ?\n      choices: [{ text: sort, correct: true }, { text: usort, correct: true }, { text: array_slice }]\n`,
  [`${STEP}/e01-quiz/statement.md`]: 'Réponds.',
  [`${STEP}/e01-quiz/solution/commentary.md`]: 'Commentaire.',
  [`${STEP}/e01-quiz/solution/why.md`]: 'Parce que sort renumérote.',
  [`${STEP}/e02-prediction/exercise.yaml`]:
    `slug: prediction\ntitle: Prédire\ntype: predict\n${COMMON}predict:\n  code: { language: php, source: "<?php\\n$a = [3, 1, 2];\\nsort($a);\\necho implode(',', $a), PHP_EOL;\\necho count($a);" }\n  answers: ["1,2,3\\n3"]\n`,
  [`${STEP}/e02-prediction/statement.md`]: 'Que affiche ce code ?',
  [`${STEP}/e02-prediction/solution/commentary.md`]: 'Commentaire.',
  [`${STEP}/e03-ordre/exercise.yaml`]:
    `slug: ordre\ntitle: Remettre en ordre\ntype: parsons\n${COMMON}parsons:\n  language: sql\n  lines: [SELECT name, FROM drivers, ORDER BY name]\n  distractors: [GROUP BY name]\n`,
  [`${STEP}/e03-ordre/statement.md`]: 'Remets les lignes dans l’ordre.',
  [`${STEP}/e03-ordre/solution/commentary.md`]: 'Commentaire.',
};

async function withMini<T>(extra: Record<string, string | null>, fn: (root: string) => Promise<T>): Promise<T> {
  const root = await mkdtemp(join(tmpdir(), 'content-'));
  try {
    const files = { ...MINI, ...extra };
    await writeTree(root, Object.fromEntries(Object.entries(files).filter(([, v]) => v !== null)) as Record<string, string>);
    return await fn(root);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
}

test("quiz : la bonne réponse ne se repère pas à sa longueur", async () => {
  const c = await loadCatalog(CONTENT);
  const all = [...c.exercises, ...c.exams.flatMap((x) => x.subjects)];
  const flagged: string[] = [];
  for (const e of all) {
    if (e.type !== 'quiz') continue;
    e.quiz.questions.forEach((q, i) => {
      if (q.multiple) return;
      const ok = q.choices.find((x) => x.correct)!;
      const longest = Math.max(...q.choices.filter((x) => !x.correct).map((x) => x.text.length));
      // Une réponse courte (« Artefact » contre « Cache ») ne trahit rien ; au-delà, la bonne
      // réponse ne doit pas dépasser nettement toutes les autres.
      if (ok.text.length >= 25 && ok.text.length > longest * 1.3) flagged.push(`${e.slug}#${i}`);
    });
  }
  assert.deepEqual(flagged, []);
});

test("quiz : dans chaque saison, « prendre la plus longue » ne paie pas", async () => {
  // Sous la règle des 1,3 ×, la bonne réponse peut encore être la plus longue presque à chaque fois.
  // Au hasard, elle l'est dans 1 question sur 3 (3 choix) : au-delà de 40 % sur une saison, l'indice se voit.
  const c = await loadCatalog(CONTENT);
  const bySeason = new Map<string, { longest: number; total: number }>();
  for (const e of c.exercises) {
    if (e.type !== 'quiz' || e.location.kind !== 'main') continue;
    const s = bySeason.get(e.location.season) ?? { longest: 0, total: 0 };
    for (const q of e.quiz.questions) {
      if (q.multiple) continue;
      const ok = q.choices.find((x) => x.correct)!;
      const longest = Math.max(...q.choices.filter((x) => !x.correct).map((x) => x.text.length));
      s.total += 1;
      if (ok.text.length > longest) s.longest += 1;
    }
    bySeason.set(e.location.season, s);
  }
  assert.ok(bySeason.size >= 10);
  const over = [...bySeason]
    .filter(([, s]) => s.total > 0 && s.longest / s.total > 0.4)
    .map(([season, s]) => `${season} : ${s.longest}/${s.total}`);
  assert.deepEqual(over, []);
});

test("quiz : aucun choix n'est le début d'un autre choix de la même question", async () => {
  // Un distracteur tronqué (« … ignore les index » / « … ignore les index et préfère tout parcourir »)
  // s'élimine avec son jumeau : la question perd un vrai choix.
  const c = await loadCatalog(CONTENT);
  // Sujets d'épreuve compris.
  const all = [...c.exercises, ...c.exams.flatMap((x) => x.subjects)];
  const twins: string[] = [];
  for (const e of all) {
    if (e.type !== 'quiz') continue;
    e.quiz.questions.forEach((q, i) => {
      const texts = q.choices.map((x) => x.text.trim());
      if (texts.some((a, j) => a.length >= 20 && texts.some((b, k) => k !== j && b.startsWith(a)))) twins.push(`${e.slug}#${i}`);
    });
  }
  assert.deepEqual(twins, []);
});

test('quiz : bonnes réponses acceptées, réponse partielle ou fausse refusée sans donner la bonne', async () => {
  await withMini({}, async (root) => {
    const ex = (await loadContent(root)).find((e) => e.slug === 'quiz');
    assert.ok(ex?.type === 'quiz');
    assert.equal(ex.whyHtml?.includes('renumérote'), true);
    assert.deepEqual(ex.hints, ['Que fait sort sur les clés ?']);
    const [q1, q2] = ex.quiz.questions;
    assert.ok(q1 && q2);
    assert.equal(q1.multiple, false);
    assert.equal(q2.multiple, true);
    const ids = (q: typeof q1, correct: boolean) => q.choices.filter((c) => c.correct === correct).map((c) => c.id);
    const good = await gradeExercise(ex, JSON.stringify({ answers: { q1: ids(q1, true), q2: ids(q2, true) } }));
    assert.equal(good.ok, true);
    const partial = await gradeExercise(ex, JSON.stringify({ answers: { q1: ids(q1, true), q2: ids(q2, true).slice(0, 1) } }));
    assert.equal(partial.ok, false);
    assert.equal(partial.checks[1]?.message, 'Incomplet : il y a plusieurs bonnes réponses.');
    const wrong = await gradeExercise(ex, JSON.stringify({ answers: { q1: ids(q1, false) } }));
    assert.equal(wrong.checks[0]?.message, 'Réponse incorrecte.');
    assert.equal(wrong.checks[1]?.message, 'Pas de réponse.');
    assert.doesNotMatch(JSON.stringify(wrong), /asort/);
    assert.equal((await gradeExercise(ex, 'pas du JSON')).error?.startsWith('Réponse illisible'), true);
  });
});

test('prédiction : comparaison à l’identique, aux espaces de fin près ; « presque » si seuls les blancs diffèrent', async () => {
  await withMini({}, async (root) => {
    const ex = (await loadContent(root)).find((e) => e.slug === 'prediction');
    assert.ok(ex?.type === 'predict');
    assert.equal((await gradeExercise(ex, JSON.stringify({ output: '1,2,3  \r\n3\n\n' }))).ok, true);
    const almost = await gradeExercise(ex, JSON.stringify({ output: '1, 2, 3\n3' }));
    assert.match(almost.checks[0]?.message ?? '', /Presque/);
    const wrong = await gradeExercise(ex, JSON.stringify({ output: '3,2,1\n3' }));
    assert.equal(wrong.checks[0]?.message, "Ce n'est pas la sortie de ce code.");
  });
});

test('texte à trous : le nombre de lignes justes est dit, jamais lesquelles', async () => {
  await withMini({}, async (root) => {
    const base = (await loadContent(root)).find((e) => e.slug === 'prediction');
    assert.ok(base?.type === 'predict');
    const ex: typeof base = { ...base, predict: { code: { language: 'text', source: 'Base : (1). Hérédité : (2), (3).' }, answers: ['30\nB\nA', '30\nb\na'] } };
    const check = async (output: string) => (await gradeExercise(ex, JSON.stringify({ output }))).checks[0];
    assert.equal((await check('30\nb\na'))?.passed, true);
    assert.match((await check('30\nA\nB'))?.message ?? '', /^1 ligne juste sur 3\./);
    assert.match((await check('30\nB\nC'))?.message ?? '', /^2 lignes justes sur 3\./);
    assert.equal((await check('0\nC\nC'))?.message, 'Aucune ligne juste sur 3.');
    assert.equal((await check('30\nB'))?.message, 'Il faut 3 lignes, une par réponse. Tu en as écrit 2.');
    assert.equal((await check(''))?.message, 'Pas de réponse.');
  });
});

test('Parsons : ordre et intrus vérifiés ; identifiants opaques', async () => {
  await withMini({}, async (root) => {
    const ex = (await loadContent(root)).find((e) => e.slug === 'ordre');
    assert.ok(ex?.type === 'parsons');
    const right = ex.parsons.lines.filter((l) => !l.distractor).map((l) => l.id);
    const intrus = ex.parsons.lines.find((l) => l.distractor)?.id as string;
    for (const l of ex.parsons.lines) assert.match(l.id, /^[a-f0-9]{12}$/);
    assert.equal((await gradeExercise(ex, JSON.stringify({ lines: right }))).ok, true);
    const swapped = await gradeExercise(ex, JSON.stringify({ lines: [right[1], right[0], right[2]] }));
    assert.equal(swapped.checks.find((c) => c.id === 'ordre')?.passed, false);
    const withIntrus = await gradeExercise(ex, JSON.stringify({ lines: [...right, intrus] }));
    assert.equal(withIntrus.checks[0]?.message, 'Un intrus s’est glissé dans ta solution.');
    const missing = await gradeExercise(ex, JSON.stringify({ lines: right.slice(0, 2) }));
    assert.equal(missing.checks[0]?.message, 'Il manque une ligne.');
    assert.equal((await gradeExercise(ex, JSON.stringify({ lines: ['inconnu'] }))).error?.startsWith('Réponse illisible'), true);
    assert.equal((await gradeExercise(ex, JSON.stringify({ lines: [right[0], right[0]] }))).error?.startsWith('Réponse illisible'), true);
  });
});

const EXAM = 'level: 2\ntitle: Épreuve\nminutes: 60\npassPercent: 80\nsections:\n  - { id: quiz, title: Quiz, count: 1, about: Des questions de cours. }\n';

test('incohérences du contenu refusées avec un message clair', async () => {
  const cases: [Record<string, string | null>, RegExp][] = [
    [{ [`${STEP}/e01-quiz/solution/why.md`]: null }, /why\.md/],
    [{ 'notions/algo/tri.md': null }, /notion « algo\.tri » sans fiche/],
    [{ [`${STEP}/step.yaml`]: 'title: Étape\nsummary: Une étape de test.\nintroduces: [algo.inconnue]\n' + STEP_PEDA }, /notion introduite algo\.inconnue/],
    [{ [`${STEP}/lesson.md`]: null }, /lesson\.md/],
    [{ [`${STEP}/lesson.md`]: 'Un cours sans section.' }, /lesson\.md/],
    [{ [`${STEP}/e02-prediction/brief.md`]: null }, /brief\.md/],
    [{ [`${STEP}/step.yaml`]: 'title: Étape\nsummary: Une étape de test.\nintroduces: [algo.tri]\n' }, /step\.yaml invalide/],
    [{ 'notions/domains.yaml': 'domains:\n  - { id: sql, label: SQL, levels: [a a a, b b b, c c c, d d d, e e e] }\n' }, /domaine « algo »/],
    [{ 'gym/e01-perdu/exercise.yaml': 'x: 1' }, /exercise\.yaml invalide/],
    [{ 'ailleurs/e01-perdu/exercise.yaml': 'x: 1' }, /hors de la structure/],
    [{ 'epreuves/niveau-3/exam.yaml': EXAM, 'epreuves/niveau-3/intro.md': 'Intro.' }, /dossier doit s'appeler niveau-2/],
    [{ 'epreuves/niveau-2/exam.yaml': EXAM, 'epreuves/niveau-2/intro.md': 'Intro.' }, /section quiz : 0 sujet\(s\), il en faut au moins 2/],
    [{ 'epreuves/niveau-2/exam.yaml': EXAM, 'epreuves/niveau-2/intro.md': 'Intro.', 'epreuves/niveau-2/sujets/autre/x': '' }, /section inconnue/],
    [{ 'tracks/main/roadmap.yaml': null }, /roadmap\.yaml invalide/],
    [{ 'tracks/main/roadmap.yaml': ROADMAP.replace('title: Essai', 'title: Autre') }, /saison 1 : titre, palier ou contexte différent/],
    [{ 'tracks/main/roadmap.yaml': ROADMAP.replace('steps: [Étape]', 'steps: [Étape, Bis]') }, /saison 1 : étapes/],
    [{ 'tracks/main/roadmap.yaml': ROADMAP.replace('number: 2,', 'number: 3,') }, /saison 3 à la place 2/],
    [{ 'tracks/main/roadmap.yaml': ROADMAP + '  - { number: 3, title: Recul, level: 1, app: Volta, language: Python, summary: Un palier qui recule., steps: [A b c, D e f] }\n' }, /palier inférieur/],
  ];
  for (const [extra, re] of cases) await withMini(extra, (root) => assert.rejects(loadCatalog(root), re));
});

test('un exercice mal décrit est refusé avec un message clair', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'content-'));
  const ex = join(dir, 'e01-test');
  await mkdir(ex);
  await writeFile(join(ex, 'exercise.yaml'), 'slug: test\ntitle: T\ntype: php\n');
  await assert.rejects(loadExercise(ex, GYM), (e: Error) => e instanceof ContentError && /exercise\.yaml invalide/.test(e.message));
  await rm(dir, { recursive: true });
});

test('un jeu SQL dont la solution a changé exige de recalculer les résultats attendus', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'content-'));
  const ex = join(dir, 'e01-mini');
  await mkdir(join(ex, 'datasets'), { recursive: true });
  await mkdir(join(ex, 'solution'));
  await writeFile(
    join(ex, 'exercise.yaml'),
    "slug: mini\ntitle: Mini\ntype: sql\ncontext: Test\nscaffold: free\naiPolicy: no-ai\nconcepts: [sql.select]\nsql: { engine: '8.4', ordered: false }\n",
  );
  await writeFile(join(ex, 'statement.md'), 'x');
  await writeFile(join(ex, 'starter.sql'), 'SELECT 1');
  await writeFile(join(ex, 'solution', 'solution.sql'), 'SELECT 2');
  await writeFile(join(ex, 'solution', 'commentary.md'), 'x');
  await writeFile(join(ex, 'datasets', 'a.sql'), '-- description: Vide\nSELECT 1;');
  await writeFile(join(ex, 'expected.json'), JSON.stringify({ hash: 'ancien', results: {} }));
  await assert.rejects(loadExercise(ex, GYM), /périmé/);
  await rm(dir, { recursive: true });
});

test('humanise les noms de tests', () => {
  assert.equal(humanizeTestName('test_tous_les_conducteurs'), 'Tous les conducteurs');
  assert.equal(humanizeTestName('testSumsUnpaid'), 'Sums unpaid');
});

test('un test caché ne montre que le message pédagogique, pas la valeur attendue', async () => {
  const { pedagogicalPart } = await import('../src/grade.ts');
  assert.equal(
    pedagogicalPart("S'il y a moins de caméras que la limite, on les renvoie toutes.\nFailed asserting that two arrays are identical.\n--- Expected\n+++ Actual"),
    "S'il y a moins de caméras que la limite, on les renvoie toutes.",
  );
  assert.equal(pedagogicalPart('Failed asserting that false is true.'), 'Ce test caché échoue.');
});

test("un test caché ne montre qu'un message écrit par l'auteur, jamais un texte contrôlé par le code de l'apprenant", async () => {
  const { authoredMessageMatchers, hiddenMessage } = await import('../src/grade.ts');
  const source = `<?php
// Commentaire avec une apostrophe : l'auteur ne doit pas décaler la lecture.
final class T extends TestCase {
  public function test_a(): void {
    $this->assertSame(['CAM-04' => 2], X::f([]), 'S\\'il y a moins de caméras, on les renvoie toutes.');
    $this->assertTrue(true, "Le paramètre \\$limit doit être respecté.");
  }
}`;
  const matchers = authoredMessageMatchers([source]);
  const failed = (message: string) => ({ status: 'failed' as const, message });
  assert.equal(
    hiddenMessage(failed("S'il y a moins de caméras, on les renvoie toutes.\nFailed asserting that two arrays are identical."), matchers),
    "S'il y a moins de caméras, on les renvoie toutes.",
  );
  assert.equal(hiddenMessage(failed('Le paramètre $limit doit être respecté.'), matchers), 'Le paramètre $limit doit être respecté.');
  // Fausse erreur d'assertion levée par le code de l'apprenant pour faire sortir le test caché.
  assert.equal(hiddenMessage(failed('PD9waHAKCnVzZSBQSFBVbml0'), matchers), 'Ce test caché échoue.');
  assert.equal(
    hiddenMessage({ status: 'error', message: 'EXFIL PD9waHAK', type: 'App\\FakeException' }, matchers),
    'Ton code a levé une exception sur ce test caché.',
  );
});
