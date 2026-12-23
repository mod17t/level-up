// pnpm content:check  : valide le contenu et exécute chaque solution de référence contre ses tests.
// pnpm --filter @level-up/content build : compile le contenu pour l'application.
import { mkdir, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { computeExpected, LocalCliExecutor, type Engine } from '@level-up/grader-sql';
import { runPhpUnit } from '@level-up/grader-php';
import { runPythonScript } from '@level-up/grader-python';
import { runCProgram } from '@level-up/grader-c';
import { runJavaTests } from '@level-up/grader-java';
import { loadCatalog, sqlHash, ContentError, findExerciseDirs } from './load.ts';
import { gradeExercise, normalizeOutput } from './grade.ts';
import type { ContentBundle, Exercise, PredictExercise } from './bundle-types.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
// LEVEL_UP_CONTENT : vérifier un autre dossier de contenu (tests de l'outil lui-même).
const CONTENT = process.env.LEVEL_UP_CONTENT ? resolve(process.env.LEVEL_UP_CONTENT) : join(ROOT, 'content');
const OUT = join(ROOT, 'apps/web/src/lib/server/generated/content.json');

/** Moteurs MySQL joignables, d'après MYSQL57_ADDR et MYSQL84_ADDR (« hôte:port »). */
function localExecutor() {
  const parse = (v: string | undefined) => {
    if (!v) return undefined;
    const [host, port] = v.split(':');
    return { host: host ?? '127.0.0.1', port: Number(port ?? 3306) };
  };
  const e57 = parse(process.env.MYSQL57_ADDR);
  const e84 = parse(process.env.MYSQL84_ADDR);
  if (!e57 || !e84) return undefined;
  return new LocalCliExecutor({ endpoints: { '5.7': e57, '8.4': e84 } as Record<Engine, { host: string; port: number }> });
}

async function build() {
  const catalog = await loadCatalog(CONTENT);
  const bundle: ContentBundle = { generatedAt: new Date().toISOString(), ...catalog };
  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(bundle));
  console.log(
    `Contenu compilé : ${catalog.seasons.length} saison(s), ${catalog.notions.length} notion(s), ${catalog.exercises.length} exercice(s), ${catalog.exams.reduce((n, e) => n + e.subjects.length, 0)} sujet(s) d’épreuve, ${catalog.atelier.length} projet(s) d’atelier → ${OUT.replace(ROOT + '/', '')}`,
  );
}

/** Exécute un extrait PHP dans php-wasm et vérifie que sa sortie est la réponse de référence. */
async function checkPredictPhp(ex: PredictExercise): Promise<string | null> {
  const source = ex.predict.code.source.trimStart().startsWith('<?php') ? ex.predict.code.source : `<?php\n${ex.predict.code.source}`;
  const expected = Buffer.from(ex.predict.answers[0] as string, 'utf8').toString('base64');
  const test = `<?php
use PHPUnit\\Framework\\TestCase;
final class PredictTest extends TestCase {
  public function testOutput(): void {
    ob_start();
    require __DIR__ . '/../snippet.php';
    $out = (string) ob_get_clean();
    $lines = array_map(fn ($l) => rtrim($l, " \\t"), explode("\\n", str_replace(["\\r\\n", "\\r"], "\\n", $out)));
    $this->assertSame(base64_decode('${expected}'), rtrim(implode("\\n", $lines), "\\n"));
  }
}
`;
  const r = await runPhpUnit({ files: { 'snippet.php': source, 'tests/PredictTest.php': test }, testsDir: 'tests', timeoutMs: ex.timeoutMs });
  if (r.error) return `l'extrait ne s'exécute pas (${r.error.message.slice(0, 200)})`;
  if (!r.ok) return `la sortie réelle de l'extrait n'est pas la réponse de référence : ${r.tests[0]?.message?.slice(0, 400) ?? ''}`;
  return null;
}

/** Exécute un extrait Python (CPython WASI) et vérifie que sa sortie est la réponse de référence. */
async function checkPredictPython(ex: PredictExercise): Promise<string | null> {
  const r = await runPythonScript({ files: { 'extrait.py': ex.predict.code.source }, main: 'extrait.py', timeoutMs: ex.timeoutMs });
  if (r.error) return `l'extrait ne s'exécute pas jusqu'au bout (${r.error.message.slice(0, 200)})`;
  const actual = normalizeOutput(r.stdout);
  if (actual !== ex.predict.answers[0]) return `la sortie réelle de l'extrait n'est pas la réponse de référence :\n${actual.slice(0, 400)}`;
  return null;
}

/** Compile et exécute un extrait Java (sa première classe porte main) et vérifie que sa sortie est la réponse de référence. */
async function checkPredictJava(ex: PredictExercise): Promise<string | null> {
  const name = ex.predict.code.source.match(/^(?:(?:public|final|abstract)\s+)*class\s+(\w+)/m)?.[1];
  if (!name) return "l'extrait Java doit déclarer une classe (la première porte la méthode main)";
  const test = `import org.junit.jupiter.api.Test;\n\nclass PredictionSortieTest {\n    @Test\n    void sortie() throws Exception {\n        ${name}.main(new String[0]);\n    }\n}\n`;
  const r = await runJavaTests({ files: { [`src/${name}.java`]: ex.predict.code.source, 'tests/PredictionSortieTest.java': test }, timeoutMs: ex.timeoutMs });
  if (!r.ok) return `l'extrait ne s'exécute pas jusqu'au bout (${(r.error?.message ?? r.tests[0]?.message ?? '').slice(0, 300)})`;
  const actual = normalizeOutput(r.output);
  if (actual !== ex.predict.answers[0]) return `la sortie réelle de l'extrait n'est pas la réponse de référence :\n${actual.slice(0, 400)}`;
  return null;
}

/** Compile et exécute un programme C (contrôles de mémoire compris) et vérifie que sa sortie est la réponse de référence. */
async function checkPredictC(ex: PredictExercise): Promise<string | null> {
  const r = await runCProgram({ files: { 'extrait.c': ex.predict.code.source }, timeoutMs: ex.timeoutMs });
  if (r.error) return `l'extrait ne s'exécute pas jusqu'au bout (${r.error.message.slice(0, 300)})`;
  const actual = normalizeOutput(r.output);
  if (actual !== ex.predict.answers[0]) return `la sortie réelle de l'extrait n'est pas la réponse de référence :\n${actual.slice(0, 400)}`;
  return null;
}

/** Vérifications propres à chaque type : la solution passe, une réponse fausse échoue. */
async function checkNonSql(ex: Exclude<Exercise, { type: 'sql' }>): Promise<{ problem?: string; info: string }> {
  if (ex.type === 'php') {
    const graded = await gradeExercise(ex, ex.solution);
    if (!graded.ok) return { problem: `la solution de référence échoue : ${graded.error ?? failing(graded.checks)}`, info: '' };
    if ((await gradeExercise(ex, ex.starter)).ok) return { problem: 'le code de départ passe déjà tous les tests', info: '' };
    return { info: `PHP, ${graded.checks.length} tests, ${graded.durationMs} ms` };
  }
  if (ex.type === 'python') {
    const graded = await gradeExercise(ex, ex.solution);
    if (!graded.ok) return { problem: `la solution de référence échoue : ${graded.error ?? failing(graded.checks)}`, info: '' };
    if ((await gradeExercise(ex, ex.starter)).ok) return { problem: 'le code de départ passe déjà tous les tests', info: '' };
    return { info: `Python, ${graded.checks.length} tests, ${graded.durationMs} ms` };
  }
  if (ex.type === 'java') {
    const graded = await gradeExercise(ex, ex.solution);
    if (!graded.ok) return { problem: `la solution de référence échoue : ${graded.error ?? failing(graded.checks)}`, info: '' };
    if ((await gradeExercise(ex, ex.starter)).ok) return { problem: 'le code de départ passe déjà tous les tests', info: '' };
    return { info: `Java, ${graded.checks.length} tests, ${graded.durationMs} ms` };
  }
  if (ex.type === 'c') {
    const graded = await gradeExercise(ex, ex.solution);
    if (!graded.ok) return { problem: `la solution de référence échoue : ${graded.error ?? failing(graded.checks)}`, info: '' };
    if (graded.warnings) return { problem: `la solution de référence a des avertissements de gcc : ${graded.warnings.join(' ; ')}`, info: '' };
    if ((await gradeExercise(ex, ex.starter)).ok) return { problem: 'le code de départ passe déjà tous les tests', info: '' };
    return { info: `C, ${graded.checks.length} tests, ${graded.durationMs} ms` };
  }
  if (ex.type === 'quiz') {
    const good = Object.fromEntries(ex.quiz.questions.map((q) => [q.id, q.choices.filter((c) => c.correct).map((c) => c.id)]));
    const bad = Object.fromEntries(ex.quiz.questions.map((q) => [q.id, q.choices.filter((c) => !c.correct).map((c) => c.id).slice(0, 1)]));
    if (!(await gradeExercise(ex, JSON.stringify({ answers: good }))).ok) return { problem: 'les bonnes réponses ne sont pas acceptées', info: '' };
    if ((await gradeExercise(ex, JSON.stringify({ answers: bad }))).ok) return { problem: 'des réponses fausses sont acceptées', info: '' };
    return { info: `quiz, ${ex.quiz.questions.length} question(s)` };
  }
  if (ex.type === 'predict') {
    if (ex.predict.code.language === 'php') {
      const problem = await checkPredictPhp(ex);
      if (problem) return { problem, info: '' };
    }
    if (ex.predict.code.language === 'python') {
      const problem = await checkPredictPython(ex);
      if (problem) return { problem, info: '' };
    }
    if (ex.predict.code.language === 'java') {
      const problem = await checkPredictJava(ex);
      if (problem) return { problem, info: '' };
    }
    if (ex.predict.code.language === 'c') {
      const problem = await checkPredictC(ex);
      if (problem) return { problem, info: '' };
    }
    if (!(await gradeExercise(ex, JSON.stringify({ output: ex.predict.answers[0] }))).ok) return { problem: 'la réponse de référence est refusée', info: '' };
    const executed = ['php', 'python', 'java', 'c'].includes(ex.predict.code.language);
    return { info: `prédiction ${ex.predict.code.language}${executed ? ', sortie vérifiée en exécutant le code' : ''}` };
  }
  const right = ex.parsons.lines.filter((l) => !l.distractor).map((l) => l.id);
  const graded = await gradeExercise(ex, JSON.stringify({ lines: right }));
  if (!graded.ok) return { problem: `l'ordre de référence échoue : ${graded.error ?? failing(graded.checks)}`, info: '' };
  if ((await gradeExercise(ex, JSON.stringify({ lines: [...right].reverse() }))).ok) return { problem: "l'ordre inverse est accepté : l'exercice ne vérifie rien", info: '' };
  return { info: `Parsons, ${right.length} lignes + ${ex.parsons.lines.length - right.length} intrus${ex.parsons.php || ex.parsons.python ? ', programme exécuté' : ''}` };
}

const failing = (checks: { passed: boolean; label: string }[]) => checks.filter((c) => !c.passed).map((c) => c.label).join(', ');

async function check() {
  const executor = localExecutor();
  const catalog = await loadCatalog(CONTENT, { requireExpected: !executor });
  // Les sujets d'épreuve sont vérifiés comme les exercices : solution qui passe, départ qui échoue.
  // CONTENT_CHECK_ONLY=slug1,slug2 : ne vérifie que ces exercices (pour itérer vite pendant l'écriture).
  const only = new Set((process.env.CONTENT_CHECK_ONLY ?? '').split(',').map((x) => x.trim()).filter(Boolean));
  const exercises = [...catalog.exercises, ...catalog.exams.flatMap((e) => e.subjects)].filter((e) => only.size === 0 || only.has(e.slug));
  if (only.size > 0 && exercises.length !== only.size) throw new ContentError(`CONTENT_CHECK_ONLY : exercice(s) introuvable(s) parmi ${[...only].join(', ')}`);
  let failures = 0;
  const fail = (slug: string, msg: string) => {
    failures++;
    console.error(`✗ ${slug} : ${msg}`);
  };
  const dirs = await findExerciseDirs(CONTENT);

  // Chaque correction tourne dans son propre processus : plusieurs exercices sont vérifiés à la fois (un cœur reste
  // libre pour que les délais des tests restent justes). L'affichage suit l'ordre du contenu.
  const checkOne = async (ex: Exercise): Promise<{ ok?: string; problems: string[] }> => {
    if (ex.type === 'sql') {
      if (!executor) return { ok: `• ${ex.slug} : résultats attendus présents et à jour (moteurs MySQL absents, solution non réexécutée)`, problems: [] };
      try {
        const results = await computeExpected({ engine: ex.sql.engine, ordered: ex.sql.ordered, datasets: ex.sql.datasets }, ex.solution, executor);
        const target = dirs.find((d) => d.endsWith(`-${ex.slug}`));
        if (!target) throw new Error('dossier introuvable');
        const hash = sqlHash(ex.solution, ex.sql.datasets, ex.sql.engine);
        await writeFile(join(target, 'expected.json'), JSON.stringify({ hash, results }, null, 2) + '\n');
        const graded = await gradeExercise({ ...ex, sql: { ...ex.sql, expected: results } }, ex.solution, { sqlExecutor: executor });
        const starter = await gradeExercise({ ...ex, sql: { ...ex.sql, expected: results } }, ex.starter, { sqlExecutor: executor }).catch(() => undefined);
        const problems = [
          ...(graded.ok ? [] : ['la solution de référence ne passe pas ses propres vérifications']),
          ...(starter?.ok ? ['le code de départ passe déjà toutes les vérifications'] : []),
        ];
        return problems.length > 0 ? { problems } : { ok: `✓ ${ex.slug} (SQL ${ex.sql.engine}, ${ex.sql.datasets.length} jeux)`, problems };
      } catch (e) {
        return { problems: [(e as Error).message] };
      }
    }
    const { problem, info } = await checkNonSql(ex);
    return problem ? { problems: [problem] } : { ok: `✓ ${ex.slug} (${info})`, problems: [] };
  };
  const jobs = Math.max(1, Number(process.env.CONTENT_CHECK_JOBS) || availableParallelism() - 1);
  const pending = new Map<number, Promise<{ ok?: string; problems: string[] }>>();
  let next = 0;
  let active = 0;
  const launch = () => {
    while (next < exercises.length && active < jobs) {
      const ex = exercises[next] as Exercise;
      active++;
      const run = checkOne(ex).catch((e: unknown) => ({ problems: [String((e as Error)?.message ?? e)] }));
      void run.then(() => {
        active--;
        launch();
      });
      pending.set(next, run);
      next++;
    }
  };
  launch();
  for (let i = 0; i < exercises.length; i++) {
    const result = await (pending.get(i) as Promise<{ ok?: string; problems: string[] }>);
    pending.delete(i);
    if (result.ok) console.log(result.ok);
    for (const problem of result.problems) fail((exercises[i] as Exercise).slug, problem);
  }
  if (failures > 0) {
    console.error(`\n${failures} problème(s) dans le contenu.`);
    process.exit(1);
  }
  if (only.size > 0) {
    console.log(`\n${exercises.length} exercice(s) vérifié(s) sans problème.`);
    return;
  }
  console.log(
    `\nContenu valide : ${catalog.seasons.length} saison(s), ${catalog.seasons.reduce((n, s) => n + s.steps.length, 0)} étape(s), ${catalog.notions.length} notion(s), ${catalog.exercises.length} exercice(s), ${catalog.exams.reduce((n, e) => n + e.subjects.length, 0)} sujet(s) d’épreuve, ${catalog.atelier.length} projet(s) d’atelier.`,
  );
}

const cmd = process.argv[2];
try {
  if (cmd === 'build') await build();
  else if (cmd === 'check') await check();
  else {
    console.error('Usage : node src/cli.ts <build|check>');
    process.exit(2);
  }
} catch (e) {
  if (e instanceof ContentError) {
    console.error(`✗ ${e.message}`);
    process.exit(1);
  }
  throw e;
}
