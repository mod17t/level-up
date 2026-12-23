import { readFile, readdir, stat } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { join, relative, basename, extname } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { marked } from 'marked';
import type { ZodType } from 'zod';
import { ExerciseMeta, DatasetHeader, ExpectedFile, DomainsFile, NotionHeader, SeasonMeta, StepMeta, RoadmapFile, AtelierProjectMeta, ExamMeta } from './schema.ts';
import { checkAtelierFile } from './atelier-check.ts';
import { normalizeOutput } from './grade.ts';
import type { AtelierProject, ContentBundle, Roadmap, Exam, Domain, Exercise, ExerciseLocation, Notion, Season, Step, ParsonsLine } from './bundle-types.ts';

export class ContentError extends Error {}

async function exists(p: string) {
  return stat(p).then(
    () => true,
    () => false,
  );
}

async function walk(dir: string): Promise<string[]> {
  if (!(await exists(dir))) return [];
  const out: string[] = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(full);
  }
  return out.sort();
}

/** Sous-dossiers directs dont le nom suit `<préfixe><numéro>-<slug>`, triés par numéro. */
async function numberedDirs(dir: string, prefix: string): Promise<{ path: string; number: number; slug: string }[]> {
  if (!(await exists(dir))) return [];
  const re = new RegExp(`^${prefix}(\\d+)-([a-z0-9-]+)$`);
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const m = entry.isDirectory() ? entry.name.match(re) : null;
    if (m) out.push({ path: join(dir, entry.name), number: Number(m[1]), slug: m[2] as string });
  }
  return out.sort((a, b) => a.number - b.number);
}

/** Trouve tous les dossiers d'exercices (ceux qui contiennent un exercise.yaml). */
export async function findExerciseDirs(contentRoot: string): Promise<string[]> {
  return (await walk(contentRoot)).filter((f) => basename(f) === 'exercise.yaml').map((f) => f.slice(0, -'/exercise.yaml'.length));
}

const read = (p: string) => readFile(p, 'utf8');
const md = async (s: string) => marked.parse(s);
const inline = async (s: string) => marked.parseInline(s);
/** Durée de lecture : environ 180 mots par minute pour un texte technique, code compris. */
const readingMinutes = (text: string) => Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 180));
const SCAFFOLD_ORDER = ['worked-example', 'completion', 'free', 'ticket'] as const;

function parseWith<T>(schema: ZodType<T>, raw: unknown, where: (m: string) => Error, file: string): T {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) throw where(`${file} invalide — ${parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join(' ; ')}`);
  return parsed.data;
}

/** Sépare l'en-tête YAML (entre deux lignes « --- ») du corps Markdown. */
export function splitFrontMatter(source: string): { header: unknown; body: string } {
  const m = source.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) return { header: {}, body: source };
  return { header: parseYaml(m[1] as string), body: m[2] as string };
}

export function parseDatasetHeader(sql: string) {
  const header: Record<string, unknown> = {};
  for (const line of sql.split('\n')) {
    const m = line.match(/^--\s*(\w+)\s*:\s*(.*)$/);
    if (!m) break;
    header[m[1] as string] = m[2] === 'true' ? true : m[2] === 'false' ? false : (m[2] as string).trim();
  }
  return DatasetHeader.parse(header);
}

/** Empreinte des entrées qui déterminent les résultats attendus d'un exercice SQL. */
export function sqlHash(solution: string, datasets: { name: string; setupSql: string }[], engine: string) {
  const h = createHash('sha256').update(engine).update('\0').update(solution);
  for (const d of datasets) h.update('\0').update(d.name).update('\0').update(d.setupSql);
  return h.digest('hex').slice(0, 16);
}

/**
 * Identifiant opaque d'une ligne ou d'un choix : il dépend du texte (et du rang parmi les textes identiques, qui sont
 * interchangeables), jamais de la position attendue. Le navigateur ne peut donc rien en déduire.
 */
export function opaqueId(scope: string, text: string, occurrence: number): string {
  return createHash('sha256').update(scope).update('\0').update(text).update('\0').update(String(occurrence)).digest('hex').slice(0, 12);
}

function withOpaqueIds<T extends { text: string }>(scope: string, items: T[]): (T & { id: string })[] {
  const seen = new Map<string, number>();
  return items.map((item) => {
    const n = seen.get(item.text) ?? 0;
    seen.set(item.text, n + 1);
    return { ...item, id: opaqueId(scope, item.text, n) };
  });
}

export interface LoadOptions {
  /** Si faux, un fichier expected.json manquant ou périmé n'est pas une erreur (pendant content:check). */
  requireExpected?: boolean;
}

async function loadPhpTests(dir: string, where: (m: string) => Error) {
  const testFiles = await walk(join(dir, 'tests'));
  if (testFiles.length === 0) throw where('aucun test dans tests/');
  const tests: Record<string, string> = {};
  const hiddenClasses: string[] = [];
  const labels: Record<string, string> = {};
  for (const f of testFiles) {
    const rel = relative(dir, f);
    const source = await read(f);
    tests[rel] = source;
    const className = basename(f, extname(f));
    if (rel.startsWith('tests/hidden/')) hiddenClasses.push(className);
    // Libellés lisibles : attribut #[TestDox('…')] placé juste avant la méthode de test.
    for (const m of source.matchAll(/#\[TestDox\((['"])((?:\\.|(?!\1).)*)\1\)\]\s*public function (\w+)/g)) {
      labels[`${className}::${m[3]}`] = (m[2] as string).replace(/\\(['"\\])/g, '$1');
    }
  }
  return { tests, hiddenClasses, labels, support: await loadSupport(dir) };
}

/**
 * Classes de test et libellés d'un fichier de tests Python : la première ligne de la docstring d'une méthode
 * test_… devient son libellé. Exporté pour les tests.
 */
export function pythonTestInfo(source: string): { classes: string[]; labels: Record<string, string> } {
  const classes: string[] = [];
  const labels: Record<string, string> = {};
  let current: string | undefined;
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  for (const [i, line] of lines.entries()) {
    const cls = line.match(/^class (\w+)\s*[(:]/);
    if (cls) {
      current = cls[1] as string;
      classes.push(current);
      continue;
    }
    if (/^\S/.test(line)) current = undefined;
    const def = line.match(/^\s+def (test\w*)\s*\(/);
    if (!def || !current) continue;
    // La docstring suit la ligne de signature (éventuellement sur plusieurs lignes).
    let j = i;
    while (j < lines.length && !/:\s*(#.*)?$/.test(lines[j] as string)) j++;
    const doc = lines.slice(j + 1).join('\n').match(/^\s*[rRuU]?("""|''')\s*([^\n]*?)\s*(?:\1|\n)/);
    if (doc?.[2]) labels[`${current}::${def[1]}`] = doc[2];
  }
  return { classes, labels };
}

async function loadPythonTests(dir: string, where: (m: string) => Error) {
  const testFiles = (await walk(join(dir, 'tests'))).filter((f) => /\/test_\w*\.py$/.test(f));
  if (testFiles.length === 0) throw where('aucun test dans tests/ (fichiers test_*.py)');
  const tests: Record<string, string> = {};
  const hiddenClasses: string[] = [];
  const labels: Record<string, string> = {};
  const names = new Set<string>();
  for (const f of testFiles) {
    const rel = relative(dir, f);
    if (names.has(basename(f))) throw where(`deux fichiers de tests s'appellent ${basename(f)} (les modules doivent avoir des noms distincts)`);
    names.add(basename(f));
    const source = await read(f);
    tests[rel] = source;
    const info = pythonTestInfo(source);
    if (info.classes.length === 0) throw where(`${rel} : aucune classe de test`);
    if (rel.startsWith('tests/hidden/')) hiddenClasses.push(...info.classes);
    Object.assign(labels, info.labels);
  }
  return { tests, hiddenClasses, labels, support: await loadSupport(dir) };
}

/**
 * Classes de test et libellés d'un fichier de tests JUnit : `@DisplayName("…")` d'une méthode devient son libellé,
 * sous la clé « Classe::méthode » (nom simple de la classe, comme le correcteur). Exporté pour les tests.
 */
export function javaTestInfo(source: string): { classes: string[]; labels: Record<string, string> } {
  const text = source.replace(/\r\n?/g, '\n');
  const declarations = [...text.matchAll(/^(?:(?:public|final|abstract)\s+)*class\s+(\w+)/gm)].map((m) => ({ name: m[1] as string, index: m.index }));
  const labels: Record<string, string> = {};
  const DISPLAY = /@DisplayName\(\s*"((?:\\.|[^"\\])*)"\s*\)(?:\s*@\w+(?:\([^)]*\))?)*\s*(?:(?:public|protected|private)\s+)?void\s+(\w+)\s*\(/g;
  for (const m of text.matchAll(DISPLAY)) {
    const owner = declarations.filter((d) => d.index < m.index).at(-1);
    if (owner) labels[`${owner.name}::${m[2]}`] = (m[1] as string).replace(/\\(["\\])/g, '$1');
  }
  return { classes: declarations.map((d) => d.name), labels };
}

async function loadJavaTests(dir: string, where: (m: string) => Error) {
  const testFiles = (await walk(join(dir, 'tests'))).filter((f) => f.endsWith('.java'));
  if (testFiles.length === 0) throw where('aucun test dans tests/ (fichiers *.java)');
  const tests: Record<string, string> = {};
  const hiddenClasses: string[] = [];
  const labels: Record<string, string> = {};
  const names = new Set<string>();
  for (const f of testFiles) {
    const rel = relative(dir, f);
    const source = await read(f);
    tests[rel] = source;
    const info = javaTestInfo(source);
    if (info.classes.length === 0) throw where(`${rel} : aucune classe de test`);
    for (const name of info.classes) {
      // Le correcteur identifie un test par le nom simple de sa classe : deux classes homonymes se confondraient.
      if (names.has(name)) throw where(`deux classes de test s'appellent ${name} (les noms simples doivent être distincts)`);
      names.add(name);
    }
    if (rel.startsWith('tests/hidden/')) hiddenClasses.push(...info.classes);
    Object.assign(labels, info.labels);
  }
  return { tests, hiddenClasses, labels, support: await loadSupport(dir) };
}

/** Tests et libellés d'un fichier de tests C : `TEST(nom, "libellé")`, sous la clé « fichier::nom ». Exporté pour les tests. */
export function cTestInfo(path: string, source: string): { file: string; labels: Record<string, string> } {
  const file = basename(path, '.c');
  const labels: Record<string, string> = {};
  for (const m of source.matchAll(/^TEST\(\s*(\w+)\s*,\s*"((?:\\.|[^"\\])*)"\s*\)/gm)) labels[`${file}::${m[1]}`] = (m[2] as string).replace(/\\(["\\])/g, '$1');
  return { file, labels };
}

async function loadCTests(dir: string, where: (m: string) => Error) {
  const testPaths = (await walk(join(dir, 'tests'))).filter((f) => f.endsWith('.c'));
  if (testPaths.length === 0) throw where('aucun test dans tests/ (fichiers *.c)');
  const tests: Record<string, string> = {};
  const hiddenClasses: string[] = [];
  const labels: Record<string, string> = {};
  const names = new Set<string>();
  for (const f of testPaths) {
    const rel = relative(dir, f);
    const source = await read(f);
    tests[rel] = source;
    const info = cTestInfo(rel, source);
    if (names.has(info.file)) throw where(`deux fichiers de tests s'appellent ${info.file}.c (les noms doivent être distincts)`);
    names.add(info.file);
    const declared = [...source.matchAll(/\bTEST\(/g)].length;
    if (declared === 0) throw where(`${rel} : aucun TEST(nom, "libellé")`);
    if (declared !== Object.keys(info.labels).length) throw where(`${rel} : chaque TEST(nom, "libellé") commence sa ligne, avec un nom unique et un libellé littéral`);
    if (rel.startsWith('tests/hidden/')) hiddenClasses.push(info.file);
    Object.assign(labels, info.labels);
  }
  return { tests, hiddenClasses, labels, support: await loadSupport(dir) };
}

async function loadMutants(dir: string, ext: '.php' | '.py' | '.java' | '.c', where: (m: string) => Error) {
  const mutants: { label: string; source: string }[] = [];
  const header = ext === '.py' ? /^#\s*mutant:\s*(.+)$/m : /^\/\/\s*mutant:\s*(.+)$/m;
  for (const f of (await walk(join(dir, 'mutants'))).filter((f) => f.endsWith(ext))) {
    const raw = await read(f);
    const found = raw.match(header);
    const label = found?.[1]?.trim();
    if (!found || !label) throw where(`${relative(dir, f)} : en-tête « ${ext === '.py' ? '#' : '//'} mutant: description » manquant`);
    // L'en-tête est retiré avec son saut de ligne : sinon une suite de tests pourrait reconnaître un mutant en
    // lisant son source (ou au décalage des numéros de ligne) au lieu d'en vérifier le comportement.
    const end = found.index! + found[0].length;
    const source = raw.slice(0, found.index) + raw.slice(raw[end] === '\r' ? end + 2 : raw[end] === '\n' ? end + 1 : end);
    mutants.push({ label, source });
  }
  if (mutants.length === 0) throw where('mode write-tests : au moins un mutant dans mutants/');
  return mutants;
}

async function loadSupport(dir: string): Promise<Record<string, string>> {
  const support: Record<string, string> = {};
  for (const f of await walk(join(dir, 'support'))) support[relative(join(dir, 'support'), f)] = await read(f);
  return support;
}

export async function loadExercise(dir: string, location: ExerciseLocation, opts: LoadOptions = {}): Promise<Exercise> {
  const where = (msg: string) => new ContentError(`${dir} : ${msg}`);
  const meta = parseWith(ExerciseMeta, parseYaml(await read(join(dir, 'exercise.yaml'))), where, 'exercise.yaml');
  if (basename(dir).replace(/^e\d+-/, '') !== meta.slug) throw where(`le dossier doit s'appeler eNN-${meta.slug}`);

  const statement = await read(join(dir, 'statement.md')).catch(() => {
    throw where('statement.md manquant');
  });
  const commentary = await read(join(dir, 'solution', 'commentary.md')).catch(() => {
    throw where('solution/commentary.md manquant');
  });
  let whyHtml: string | undefined;
  if (meta.why) {
    const why = await read(join(dir, 'solution', 'why.md')).catch(() => {
      throw where('`why` est défini : solution/why.md (explication de référence) est obligatoire');
    });
    whyHtml = await md(why);
  }
  let briefHtml: string | undefined;
  if (location.kind === 'main') {
    const brief = await read(join(dir, 'brief.md')).catch(() => {
      throw where('brief.md manquant : « À savoir pour ce challenge », affiché avant l’énoncé');
    });
    if (brief.trim().length < 80) throw where('brief.md trop court');
    briefHtml = await md(brief);
  }
  if (meta.type !== 'php' && meta.type !== 'python' && meta.type !== 'java' && meta.type !== 'c' && meta.type !== 'sql' && meta.type !== 'parsons' && meta.scaffold === 'ticket') {
    throw where('un exercice « ticket » est forcément du code (PHP, Python, Java ou SQL)');
  }

  const common = {
    slug: meta.slug,
    title: meta.title,
    context: meta.context,
    scaffold: meta.scaffold,
    aiPolicy: meta.aiPolicy,
    concepts: meta.concepts,
    timeoutMs: meta.timeoutMs,
    hints: meta.hints,
    ...(meta.why ? { why: meta.why, whyHtml } : {}),
    ...(meta.estimatedMinutes ? { estimatedMinutes: meta.estimatedMinutes } : {}),
    ...(meta.difficulty ? { difficulty: meta.difficulty } : {}),
    ...(meta.pattern ? { pattern: meta.pattern } : {}),
    statementHtml: await md(statement),
    ...(briefHtml ? { briefHtml } : {}),
    commentaryHtml: await md(commentary),
    location,
  };
  const version = (payload: unknown) => createHash('sha256').update(JSON.stringify(payload)).digest('hex').slice(0, 12);

  if (meta.type === 'php') {
    const starter = await read(join(dir, 'starter', meta.php.entry)).catch(() => {
      throw where(`code de départ manquant (starter/${meta.php.entry})`);
    });
    const solution = await read(join(dir, 'solution', meta.php.entry)).catch(() => {
      throw where(`solution de référence manquante (solution/${meta.php.entry})`);
    });
    const writeTests = meta.php.mode === 'write-tests';
    const loaded = writeTests
      ? { tests: {}, hiddenClasses: [], labels: {}, support: await loadSupport(dir) }
      : await loadPhpTests(dir, where);
    let mutants: { label: string; source: string }[] | undefined;
    if (writeTests) {
      if (!meta.php.subject || !loaded.support[meta.php.subject]) throw where('mode write-tests : php.subject doit désigner un fichier de support/');
      if (!meta.php.entry.startsWith('tests/')) throw where('mode write-tests : le fichier de l’apprenant (entry) est dans tests/');
      mutants = await loadMutants(dir, '.php', where);
    }
    const php = {
      entry: meta.php.entry,
      ...loaded,
      mode: meta.php.mode,
      ...(meta.php.bootstrap ? { bootstrap: meta.php.bootstrap } : {}),
      ...(writeTests ? { subject: meta.php.subject, mutants } : {}),
    };
    if (meta.php.bootstrap && !loaded.support[meta.php.bootstrap]) throw where(`bootstrap ${meta.php.bootstrap} absent de support/`);
    const base = { ...common, starter, solution };
    return { ...base, type: 'php', php, contentVersion: version({ base, php }) };
  }

  if (meta.type === 'python') {
    const { entry, mode, subject } = meta.python;
    const starter = await read(join(dir, 'starter', entry)).catch(() => {
      throw where(`code de départ manquant (starter/${entry})`);
    });
    const solution = await read(join(dir, 'solution', entry)).catch(() => {
      throw where(`solution de référence manquante (solution/${entry})`);
    });
    const writeTests = mode === 'write-tests';
    const loaded = writeTests
      ? { tests: {}, hiddenClasses: [], labels: {}, support: await loadSupport(dir) }
      : await loadPythonTests(dir, where);
    let mutants: { label: string; source: string }[] | undefined;
    if (writeTests) {
      if (!subject || !loaded.support[subject]) throw where('mode write-tests : python.subject doit désigner un fichier de support/');
      if (!/^tests\/test_\w*\.py$/.test(entry)) throw where('mode write-tests : le fichier de l’apprenant (entry) est tests/test_….py');
      mutants = await loadMutants(dir, '.py', where);
    } else if (entry.startsWith('tests/')) {
      throw where('le fichier de l’apprenant (entry) ne peut pas être dans tests/');
    }
    const python = { entry, ...loaded, mode, ...(writeTests ? { subject, mutants } : {}) };
    const base = { ...common, starter, solution };
    return { ...base, type: 'python', python, contentVersion: version({ base, python }) };
  }

  if (meta.type === 'java') {
    const { entry, mode, subject } = meta.java;
    const starter = await read(join(dir, 'starter', entry)).catch(() => {
      throw where(`code de départ manquant (starter/${entry})`);
    });
    const solution = await read(join(dir, 'solution', entry)).catch(() => {
      throw where(`solution de référence manquante (solution/${entry})`);
    });
    const writeTests = mode === 'write-tests';
    const loaded = writeTests
      ? { tests: {}, hiddenClasses: [], labels: {}, support: await loadSupport(dir) }
      : await loadJavaTests(dir, where);
    let mutants: { label: string; source: string }[] | undefined;
    if (writeTests) {
      if (!subject || !loaded.support[subject]) throw where('mode write-tests : java.subject doit désigner un fichier de support/');
      if (!/^tests\/[\w/]+\.java$/.test(entry) || entry.startsWith('tests/hidden/')) throw where('mode write-tests : le fichier de l’apprenant (entry) est tests/….java');
      mutants = await loadMutants(dir, '.java', where);
    } else if (entry.startsWith('tests/')) {
      throw where('le fichier de l’apprenant (entry) ne peut pas être dans tests/');
    }
    if (Object.keys(loaded.support).some((p) => !p.endsWith('.java'))) throw where('support/ ne contient que des fichiers .java');
    const java = { entry, ...loaded, mode, ...(writeTests ? { subject, mutants } : {}) };
    const base = { ...common, starter, solution };
    return { ...base, type: 'java', java, contentVersion: version({ base, java }) };
  }

  if (meta.type === 'c') {
    const { entry, mode, subject, sanitize, leaks } = meta.c;
    const starter = await read(join(dir, 'starter', entry)).catch(() => {
      throw where(`code de départ manquant (starter/${entry})`);
    });
    const solution = await read(join(dir, 'solution', entry)).catch(() => {
      throw where(`solution de référence manquante (solution/${entry})`);
    });
    const writeTests = mode === 'write-tests';
    const loaded = writeTests ? { tests: {}, hiddenClasses: [], labels: {}, support: await loadSupport(dir) } : await loadCTests(dir, where);
    let mutants: { label: string; source: string }[] | undefined;
    if (writeTests) {
      if (!subject || !loaded.support[subject]) throw where('mode write-tests : c.subject doit désigner un fichier de support/');
      if (!/^tests\/[\w/]+\.c$/.test(entry) || entry.startsWith('tests/hidden/')) throw where('mode write-tests : le fichier de l’apprenant (entry) est tests/….c');
      mutants = await loadMutants(dir, '.c', where);
    } else if (entry.startsWith('tests/')) {
      throw where('le fichier de l’apprenant (entry) ne peut pas être dans tests/');
    }
    if (Object.keys(loaded.support).some((p) => !/\.[chs]$/.test(p))) throw where('support/ ne contient que des fichiers .c, .h et .s');
    if (loaded.support[entry]) throw where(`support/${entry} porte le nom du fichier de l’apprenant`);
    const c = { entry, ...loaded, mode, sanitize, leaks, ...(writeTests ? { subject, mutants } : {}) };
    const base = { ...common, starter, solution };
    return { ...base, type: 'c', c, contentVersion: version({ base, c }) };
  }

  if (meta.type === 'sql') {
    const starter = await read(join(dir, 'starter.sql')).catch(() => {
      throw where('code de départ manquant (starter.sql)');
    });
    const solution = await read(join(dir, 'solution', 'solution.sql')).catch(() => {
      throw where('solution de référence manquante (solution/solution.sql)');
    });
    const datasetFiles = (await walk(join(dir, 'datasets'))).filter((f) => f.endsWith('.sql'));
    if (datasetFiles.length === 0) throw where('aucun jeu de données dans datasets/');
    const datasets = [];
    for (const f of datasetFiles) {
      const setupSql = await read(f);
      const header = parseDatasetHeader(setupSql);
      datasets.push({ name: basename(f, '.sql'), description: header.description, hidden: header.hidden, setupSql });
    }
    if (datasets.every((d) => d.hidden)) throw where('au moins un jeu de données doit être visible');
    const hash = sqlHash(solution, datasets, meta.sql.engine);
    let expected = {};
    const expectedPath = join(dir, 'expected.json');
    if (await exists(expectedPath)) {
      const file = ExpectedFile.parse(JSON.parse(await read(expectedPath)));
      if (file.hash !== hash && opts.requireExpected !== false) {
        throw where('expected.json est périmé : lance `pnpm content:check` avec les moteurs MySQL pour le recalculer');
      }
      expected = file.results;
    } else if (opts.requireExpected !== false) {
      throw where('expected.json manquant : lance `pnpm content:check` avec les moteurs MySQL');
    }
    const sql = { engine: meta.sql.engine, ordered: meta.sql.ordered, datasets, expected };
    const base = { ...common, starter, solution };
    return { ...base, type: 'sql', sql, contentVersion: version({ base, sql: { ...sql, expected: hash } }) };
  }

  if (meta.type === 'quiz') {
    const questions = [];
    for (const [i, q] of meta.quiz.questions.entries()) {
      const correctCount = q.choices.filter((c) => c.correct).length;
      if (correctCount === 0) throw where(`question ${i + 1} : aucune bonne réponse`);
      if (correctCount === q.choices.length) throw where(`question ${i + 1} : tous les choix sont bons`);
      questions.push({
        id: `q${i + 1}`,
        promptHtml: await md(q.prompt),
        ...(q.code ? { code: q.code } : {}),
        multiple: correctCount > 1,
        choices: withOpaqueIds(`${meta.slug}:q${i + 1}`, q.choices),
      });
    }
    // « Solution » affichée après la réussite : les bonnes réponses, question par question.
    const solution = questions
      .map((q, i) => `${i + 1}. ${q.choices.filter((c) => c.correct).map((c) => c.text).join(' · ')}`)
      .join('\n');
    const base = { ...common, starter: '', solution };
    const quiz = { questions };
    return { ...base, type: 'quiz', quiz, contentVersion: version({ base, quiz }) };
  }

  if (meta.type === 'predict') {
    const predict = { code: meta.predict.code, answers: meta.predict.answers.map(normalizeOutput) };
    const base = { ...common, starter: '', solution: predict.answers[0] as string };
    return { ...base, type: 'predict', predict, contentVersion: version({ base, predict }) };
  }

  // Parsons
  const p = meta.parsons;
  const lines: ParsonsLine[] = withOpaqueIds(meta.slug, [
    ...p.lines.map((text) => ({ text, distractor: false })),
    ...p.distractors.map((text) => ({ text, distractor: true })),
  ]);
  for (const d of p.distractors) if (p.lines.includes(d)) throw where(`l'intrus « ${d} » est aussi une ligne de la solution`);
  let php;
  if (p.php) {
    const loaded = await loadPhpTests(dir, where);
    php = { entry: p.php.entry, before: p.php.before, after: p.php.after, ...loaded, ...(p.php.bootstrap ? { bootstrap: p.php.bootstrap } : {}) };
    if (p.php.bootstrap && !loaded.support[p.php.bootstrap]) throw where(`bootstrap ${p.php.bootstrap} absent de support/`);
  } else if (p.language === 'php' && (await exists(join(dir, 'tests')))) {
    throw where('des tests PHP existent : déclare parsons.php (fichier reconstitué) pour qu’ils soient exécutés');
  }
  let python;
  if (p.python) {
    python = { entry: p.python.entry, before: p.python.before, after: p.python.after, ...(await loadPythonTests(dir, where)) };
  } else if (p.language === 'python' && (await exists(join(dir, 'tests')))) {
    throw where('des tests Python existent : déclare parsons.python (fichier reconstitué) pour qu’ils soient exécutés');
  }
  const parsons = { language: p.language, lines, ...(php ? { php } : {}), ...(python ? { python } : {}) };
  const base = { ...common, starter: '', solution: p.lines.join('\n') };
  return { ...base, type: 'parsons', parsons, contentVersion: version({ base, parsons }) };
}

async function loadDomains(root: string): Promise<Domain[]> {
  const where = (m: string) => new ContentError(`content/notions/domains.yaml : ${m}`);
  const file = join(root, 'notions', 'domains.yaml');
  if (!(await exists(file))) throw where('fichier manquant');
  const { domains } = parseWith(DomainsFile, parseYaml(await read(file)), where, 'domains.yaml');
  return domains;
}

async function loadNotions(root: string, domains: Domain[]): Promise<Notion[]> {
  const out: Notion[] = [];
  const known = new Set(domains.map((d) => d.id));
  for (const f of (await walk(join(root, 'notions'))).filter((f) => f.endsWith('.md'))) {
    const where = (m: string) => new ContentError(`${relative(root, f)} : ${m}`);
    const domain = basename(join(f, '..'));
    if (!known.has(domain)) throw where(`domaine « ${domain} » absent de domains.yaml`);
    const { header, body } = splitFrontMatter(await read(f));
    const meta = parseWith(NotionHeader, header, where, 'en-tête');
    const name = basename(f, '.md');
    if (!/^[a-z0-9-]+$/.test(name)) throw where('nom de fichier en minuscules et tirets');
    out.push({ id: `${domain}.${name}`, domain, ...meta, bodyHtml: await md(body) });
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

async function loadSeasons(root: string, exercises: Exercise[], opts: LoadOptions): Promise<Season[]> {
  const seasons: Season[] = [];
  for (const s of await numberedDirs(join(root, 'tracks', 'main'), 's')) {
    const where = (m: string) => new ContentError(`${relative(root, s.path)} : ${m}`);
    const meta = parseWith(SeasonMeta, parseYaml(await read(join(s.path, 'season.yaml')).catch(() => '')) ?? {}, where, 'season.yaml');
    if (meta.number !== s.number) throw where(`numéro ${meta.number} différent de celui du dossier (${s.number})`);
    const steps: Step[] = [];
    for (const st of await numberedDirs(s.path, 'st')) {
      const sw = (m: string) => new ContentError(`${relative(root, st.path)} : ${m}`);
      const stepMeta = parseWith(StepMeta, parseYaml(await read(join(st.path, 'step.yaml')).catch(() => '')) ?? {}, sw, 'step.yaml');
      const context = await read(join(st.path, 'context.md')).catch(() => null);
      const lesson = await read(join(st.path, 'lesson.md')).catch(() => {
        throw sw('lesson.md manquant : le cours de l’étape, à lire avant son premier challenge');
      });
      if (!/^## /m.test(lesson)) throw sw('lesson.md : le cours est découpé en sections « ## … »');
      const slugs: string[] = [];
      let previous = -1;
      for (const e of await numberedDirs(st.path, 'e')) {
        const ex = await loadExercise(e.path, { kind: 'main', season: s.slug, step: st.slug, position: e.number }, opts);
        // Progression pédagogique : on ne revient pas à un palier plus guidé au sein d'une étape.
        const rank = SCAFFOLD_ORDER.indexOf(ex.scaffold);
        if (rank < previous) throw sw(`${ex.slug} : palier « ${ex.scaffold} » après un palier moins guidé (ordre attendu : ${SCAFFOLD_ORDER.join(', ')})`);
        previous = rank;
        exercises.push(ex);
        slugs.push(e.slug);
      }
      if (slugs.length === 0) throw sw('aucun exercice dans cette étape');
      steps.push({
        slug: st.slug,
        number: st.number,
        title: stepMeta.title,
        summaryHtml: await md(stepMeta.summary),
        ...(stepMeta.ticket ? { ticket: { id: stepMeta.ticket.id, textHtml: await md(stepMeta.ticket.text) } } : {}),
        ...(context ? { contextHtml: await md(context) } : {}),
        introduces: stepMeta.introduces,
        exercises: slugs,
        lessonHtml: await md(lesson),
        lessonMinutes: readingMinutes(lesson),
        objectivesHtml: await Promise.all(stepMeta.objectives.map(inline)),
        recapHtml: await Promise.all(stepMeta.recap.map(inline)),
        checks: await Promise.all(stepMeta.checks.map(async (c) => ({ questionHtml: await inline(c.question), answerHtml: await md(c.answer) }))),
      });
    }
    if (steps.length === 0) throw where('aucune étape');
    seasons.push({
      slug: s.slug,
      number: meta.number,
      title: meta.title,
      app: meta.app,
      ticket: meta.ticket,
      summaryHtml: await md(meta.summary),
      level: meta.level,
      ...(meta.claudeMoment ? { claudeMomentHtml: await md(meta.claudeMoment) } : {}),
      objectivesHtml: await Promise.all(meta.objectives.map(inline)),
      prerequisitesHtml: await md(meta.prerequisites),
      steps,
    });
  }
  return seasons;
}

/**
 * Projets de l'Atelier IA. Chaque fichier vérifié a un exemple de référence (examples/<chemin>) qui doit passer
 * ses vérificateurs sans échec : sinon, c'est la consigne ou le vérificateur qui se trompe.
 */
async function loadAtelier(root: string): Promise<AtelierProject[]> {
  const out: AtelierProject[] = [];
  for (const p of await numberedDirs(join(root, 'atelier'), 'p')) {
    const where = (m: string) => new ContentError(`${relative(root, p.path)} : ${m}`);
    const meta = parseWith(AtelierProjectMeta, parseYaml(await read(join(p.path, 'project.yaml')).catch(() => '')) ?? {}, where, 'project.yaml');
    const brief = await read(join(p.path, 'brief.md')).catch(() => null);
    if (!brief) throw where('brief.md manquant');
    for (const f of meta.files) {
      const example = await read(join(p.path, 'examples', f.path)).catch(() => null);
      if (example === null) throw where(`exemple de référence manquant : examples/${f.path}`);
      const failed = checkAtelierFile(f.check, example, { path: f.path, calls: f.calls, events: f.events }).filter((c) => c.status === 'fail');
      if (failed.length) throw where(`l'exemple examples/${f.path} échoue : ${failed.map((c) => `${c.label} (${c.detail ?? ''})`).join(' ; ')}`);
    }
    out.push({ slug: p.slug, number: p.number, ...meta, briefHtml: await md(brief) });
  }
  return out;
}

/**
 * Épreuves de passage : content/epreuves/niveau-N/ (exam.yaml, intro.md) et leurs sujets, rangés par section
 * dans sujets/<section>/eNN-slug. Un sujet d'épreuve est un exercice ordinaire, mais sans aide d'orientation ni
 * question « Pourquoi ? », et réservé à l'épreuve (R10).
 */
async function loadExams(root: string, opts: LoadOptions): Promise<Exam[]> {
  const exams: Exam[] = [];
  const base = join(root, 'epreuves');
  if (!(await exists(base))) return exams;
  for (const entry of (await readdir(base, { withFileTypes: true })).filter((e) => e.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    const dir = join(base, entry.name);
    const where = (m: string) => new ContentError(`${dir} : ${m}`);
    const meta = parseWith(ExamMeta, parseYaml(await read(join(dir, 'exam.yaml'))), where, 'exam.yaml');
    if (entry.name !== `niveau-${meta.level}`) throw where(`le dossier doit s'appeler niveau-${meta.level}`);
    const intro = await read(join(dir, 'intro.md')).catch(() => {
      throw where('intro.md manquant');
    });
    const subjects: Exercise[] = [];
    const sectionIds = new Set(meta.sections.map((s) => s.id));
    for (const sub of await readdir(join(dir, 'sujets')).catch(() => [] as string[])) {
      if (!sectionIds.has(sub)) throw where(`sujets/${sub} : section inconnue (déclarées : ${[...sectionIds].join(', ')})`);
    }
    for (const section of meta.sections) {
      const found = await numberedDirs(join(dir, 'sujets', section.id), 'e');
      // Assez de sujets pour une première tentative et une seconde sur des sujets inédits (R9).
      if (found.length < 2 * section.count) throw where(`section ${section.id} : ${found.length} sujet(s), il en faut au moins ${2 * section.count}`);
      for (const e of found) {
        const ex = await loadExercise(e.path, { kind: 'epreuve', level: meta.level, section: section.id, position: e.number }, opts);
        if (ex.aiPolicy !== 'no-ai') throw new ContentError(`${e.path} : un sujet d'épreuve est sans IA (aiPolicy: no-ai)`);
        if (ex.hints.length > 0 || ex.why) throw new ContentError(`${e.path} : pas d'aide ni de question « Pourquoi ? » dans une épreuve`);
        subjects.push(ex);
      }
    }
    exams.push({ ...meta, introHtml: await md(intro), subjects });
  }
  const levels = new Set<number>();
  for (const e of exams) {
    if (levels.has(e.level)) throw new ContentError(`épreuve du niveau ${e.level} en double`);
    levels.add(e.level);
  }
  return exams.sort((a, b) => a.level - b.level);
}

/**
 * Feuille de route : chaque saison écrite y figure à l'identique (numéro, titre, palier, contexte, étapes dans
 * l'ordre), et les numéros se suivent sans trou. Les saisons sans dossier sont « à venir ».
 */
async function loadRoadmap(root: string, seasons: Season[]): Promise<Roadmap> {
  const file = join(root, 'tracks', 'main', 'roadmap.yaml');
  const where = (m: string) => new ContentError(`tracks/main/roadmap.yaml : ${m}`);
  const meta = parseWith(RoadmapFile, parseYaml(await read(file).catch(() => '')) ?? {}, where, 'roadmap.yaml');
  meta.tiers.forEach((t, i) => {
    if (t.level !== i + 1) throw where(`palier ${t.level} à la place ${i + 1}`);
  });
  meta.seasons.forEach((p, i) => {
    if (p.number !== i + 1) throw where(`saison ${p.number} à la place ${i + 1} : les numéros se suivent`);
    if (i > 0 && p.level < meta.seasons[i - 1]!.level) throw where(`saison ${p.number} : palier inférieur à la saison précédente`);
  });
  const built = new Map(seasons.map((s) => [s.number, s]));
  for (const s of seasons) {
    const p = meta.seasons.find((x) => x.number === s.number);
    if (!p) throw where(`saison ${s.number} (${s.slug}) absente de la feuille de route`);
    if (p.title !== s.title || p.level !== s.level || p.app !== s.app) {
      throw where(`saison ${s.number} : titre, palier ou contexte différent de ${s.slug}/season.yaml`);
    }
    const titles = s.steps.map((st) => st.title);
    if (titles.join('|') !== p.steps.join('|')) throw where(`saison ${s.number} : étapes [${p.steps.join(', ')}] au lieu de [${titles.join(', ')}]`);
  }
  return {
    tiers: meta.tiers,
    seasons: meta.seasons.map((p) => ({ ...p, ...(built.has(p.number) ? { slug: built.get(p.number)!.slug } : {}) })),
  };
}

/** Charge et valide tout le contenu : domaines, notions, saisons, Gym, SQL du jour, épreuves, Atelier IA. */
export async function loadCatalog(contentRoot: string, opts: LoadOptions = {}): Promise<Omit<ContentBundle, 'generatedAt'>> {
  const domains = await loadDomains(contentRoot);
  const notions = await loadNotions(contentRoot, domains);
  const exercises: Exercise[] = [];
  const seasons = await loadSeasons(contentRoot, exercises, opts);
  for (const e of await numberedDirs(join(contentRoot, 'gym'), 'e')) {
    const ex = await loadExercise(e.path, { kind: 'gym', position: e.number }, opts);
    if (!ex.difficulty || !ex.pattern) throw new ContentError(`${e.path} : un problème du Gym déclare difficulty et pattern`);
    exercises.push(ex);
  }
  for (const e of await numberedDirs(join(contentRoot, 'sql-du-jour'), 'e')) {
    const ex = await loadExercise(e.path, { kind: 'sql-du-jour', position: e.number }, opts);
    if (ex.type !== 'sql') throw new ContentError(`${e.path} : le SQL du jour ne contient que des exercices SQL`);
    exercises.push(ex);
  }

  const exams = await loadExams(contentRoot, opts);
  const examSubjects = exams.flatMap((e) => e.subjects);

  // Cohérence globale.
  const all = await findExerciseDirs(contentRoot);
  if (all.length !== exercises.length + examSubjects.length) {
    const loaded = new Set([...exercises, ...examSubjects].map((e) => e.slug));
    const lost = all.filter((d) => !loaded.has(basename(d).replace(/^e\d+-/, '')));
    throw new ContentError(`exercices hors de la structure (saison/étape, gym, sql-du-jour, épreuves) : ${lost.join(', ')}`);
  }
  const seen = new Set<string>();
  for (const e of [...exercises, ...examSubjects]) {
    if (seen.has(e.slug)) throw new ContentError(`slug en double : ${e.slug}`);
    seen.add(e.slug);
  }
  const notionIds = new Set(notions.map((n) => n.id));
  for (const e of [...exercises, ...examSubjects]) {
    for (const c of e.concepts) if (!notionIds.has(c)) throw new ContentError(`${e.slug} : notion « ${c} » sans fiche (content/notions/${c.replace('.', '/')}.md)`);
  }
  for (const n of notions) {
    for (const c of n.seeAlso) if (!notionIds.has(c)) throw new ContentError(`notion ${n.id} : « voir aussi » ${c} inconnue`);
  }
  for (const s of seasons) {
    for (const st of s.steps) {
      for (const c of st.introduces) if (!notionIds.has(c)) throw new ContentError(`${s.slug}/${st.slug} : notion introduite ${c} inconnue`);
    }
  }
  const numbers = new Set<number>();
  for (const s of seasons) {
    if (numbers.has(s.number)) throw new ContentError(`saison ${s.number} en double`);
    numbers.add(s.number);
  }
  const roadmap = await loadRoadmap(contentRoot, seasons);
  const atelier = await loadAtelier(contentRoot);
  return { domains, notions, seasons, roadmap, exercises, atelier, exams };
}

/** Raccourci : uniquement les exercices. */
export async function loadContent(contentRoot: string, opts: LoadOptions = {}): Promise<Exercise[]> {
  return (await loadCatalog(contentRoot, opts)).exercises;
}
