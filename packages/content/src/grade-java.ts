// Correction des exercices Java : tests JUnit 5 compilés et exécutés par @level-up/grader-java (une JVM par
// exécution : locale en développement et pour la vérification du contenu, sandbox Vercel en production).
import { runJavaTests, type JavaExecutor, type JavaRunResult, type TestCaseResult } from '@level-up/grader-java';
import type { PythonTestFiles } from './bundle-types.ts';
import {
  GraderInternalError,
  hiddenInterruptedMessage,
  humanizeTestName,
  interruptedMark,
  interruptionNotice,
  noticeFields,
  referenceFailure,
  type Check,
  type Comparison,
  type GradeResult,
} from './grade.ts';

export type JavaGradingConfig = PythonTestFiles & {
  entry: string;
  mode?: 'implement' | 'write-tests';
  subject?: string;
  mutants?: { label: string; source: string }[];
};

const ESCAPES: Record<string, string> = { n: '\n', t: '\t', r: '\r', '"': '"', "'": "'", '\\': '\\', s: ' ', b: '\b', f: '\f' };

/** Chaînes littérales d'un fichier Java (hors commentaires), décodées ; les blocs de texte """…""" compris. */
export function javaStringLiterals(source: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < source.length) {
    if (source.startsWith('//', i)) {
      const end = source.indexOf('\n', i);
      i = end === -1 ? source.length : end;
      continue;
    }
    if (source.startsWith('/*', i)) {
      const end = source.indexOf('*/', i + 2);
      i = end === -1 ? source.length : end + 2;
      continue;
    }
    const c = source[i];
    if (c === "'") {
      // Caractère littéral : '"' ne doit pas ouvrir une chaîne.
      const end = source.indexOf("'", source[i + 1] === '\\' ? i + 3 : i + 2);
      i = end === -1 ? source.length : end + 1;
      continue;
    }
    if (c !== '"') {
      i++;
      continue;
    }
    const block = source.startsWith('"""', i);
    const quote = block ? '"""' : '"';
    let j = i + quote.length;
    let text = '';
    while (j < source.length && !source.startsWith(quote, j)) {
      const ch = source[j] as string;
      if (!block && ch === '\n') break;
      if (ch === '\\' && j + 1 < source.length) {
        const e = source[j + 1] as string;
        text += ESCAPES[e] ?? (e === '\n' ? '' : `\\${e}`);
        j += 2;
        continue;
      }
      text += ch;
      j++;
    }
    if (block) {
      // Bloc de texte : indentation commune retirée, première ligne (vide) ignorée.
      const lines = text.replace(/^[^\n]*\n/, '').split('\n');
      const indent = Math.min(...lines.filter((l) => l.trim()).map((l) => (l.match(/^ */) as RegExpMatchArray)[0].length));
      text = lines.map((l) => l.slice(Number.isFinite(indent) ? indent : 0)).join('\n');
    }
    out.push(text);
    i = j + quote.length;
  }
  return out;
}

const NUMBER = '[-+]?[0-9.,_]{1,24}(?:[eE][-+]?[0-9]+)?';
const SHORT_TEXT = '[^\\n]{0,40}';
const FORMAT = /%(?:\d+\$)?[-#+ 0,(]*\d*(?:\.\d+)?([bBhHsScCdoxXeEfgGaA%n])/g;

/**
 * Messages qu'un auteur a écrits dans des tests Java : les chaînes littérales d'au moins trois mots. Les
 * remplacements de String.format / formatted (%s, %d…) deviennent des jokers bornés.
 */
export function javaAuthoredMatchers(sources: string[]): RegExp[] {
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const out: RegExp[] = [];
  for (const source of sources) {
    for (const text of javaStringLiterals(source)) {
      if (!/\S\s+\S+\s+\S/.test(text)) continue;
      const pieces: string[] = [];
      let last = 0;
      for (const m of text.matchAll(FORMAT)) {
        const kind = m[1] as string;
        pieces.push(escape(text.slice(last, m.index)), kind === '%' ? '%' : kind === 'n' ? '\\n' : /[doxXeEfgGaA]/.test(kind) ? NUMBER : SHORT_TEXT);
        last = m.index + m[0].length;
      }
      pieces.push(escape(text.slice(last)));
      out.push(new RegExp(`^${pieces.join('')}$`));
    }
  }
  return out;
}

/** « attendu : <a>, obtenu : <b> » (message de JUnit traduit) : ce que le test attendait et ce que le code renvoie. */
export function javaComparison(message: string | undefined): { message?: string; expected: string; actual: string } | undefined {
  const m = message?.match(/^(?:([\s\S]*?) ==> )?attendu : <([\s\S]*)>, obtenu : <([\s\S]*)>$/);
  if (!m) return undefined;
  return { ...(m[1] ? { message: m[1] } : {}), expected: m[2] as string, actual: m[3] as string };
}

/** Message d'un test caché : seulement un message écrit par l'auteur, ou un message générique. */
export function javaHiddenMessage(t: Pick<TestCaseResult, 'status' | 'message' | 'interrupted'>, matchers: RegExp[]): string {
  if (t.interrupted) return hiddenInterruptedMessage(t.interrupted, 'Java');
  if (t.status === 'error') {
    // Ces deux erreurs arrivent déjà traduites par le lanceur (translateMessage) ; le nom brut reste reconnu.
    if (/^(?:java\.lang\.StackOverflowError\b|Récursion trop profonde)/.test(t.message ?? ''))
      return 'Récursion trop profonde sur ce test caché : la pile d’appels est épuisée. Vérifie que chaque appel se rapproche du cas de base, ou remplace la récursion par une boucle.';
    if (/^(?:java\.lang\.OutOfMemoryError\b|Mémoire épuisée)/.test(t.message ?? '')) return 'Mémoire épuisée sur ce test caché : ton code garde trop de données en même temps.';
    // « java.lang.ArithmeticException: / by zero (Fichier.java, ligne 12) » : seul le type d'une exception du JDK
    // est montré (ni son message, ni l'endroit : ce pourrait être une ligne du test caché).
    const type = t.message?.match(/^((?:java|javax)\.[\w.$]+)/)?.[1];
    return type ? `Ton code a levé une exception ${type.slice(type.lastIndexOf('.') + 1)} sur ce test caché.` : 'Ton code a levé une exception sur ce test caché.';
  }
  if (t.status === 'skipped') return 'Ce test caché a été ignoré.';
  const head = (t.message ?? '').split(' ==> ')[0]?.trim() ?? '';
  return head && matchers.some((m) => m.test(head)) ? head : 'Ce test caché échoue.';
}

/**
 * Erreur bloquante des tests cachés. Une erreur de compilation dans le fichier de l'apprenant est la sienne : on la
 * montre. Dans un fichier de tests cachés, on dit seulement que son code ne correspond pas à ce qui est attendu.
 */
function hiddenRunError(r: JavaRunResult, entry: string): string {
  const error = r.error as NonNullable<JavaRunResult['error']>;
  if (error.kind === 'timeout') return `Tests cachés : ${error.message}`;
  if (error.kind === 'internal') return 'Tests cachés : le correcteur a rencontré une erreur interne.';
  if (r.compileErrors) {
    const own = r.compileErrors.find((e) => e.file === entry);
    return own
      ? `Erreur de compilation dans ${own.file}, ligne ${own.line} : ${own.message}`
      : 'Tests cachés : ils ne compilent pas avec ton code (une classe ou une méthode attendue manque, ou sa signature est différente de celle de l’énoncé).';
  }
  return 'Tests cachés : ton code a arrêté la JVM avant le premier test (System.exit…).';
}

const testFiles = (tests: Record<string, string>, hidden: boolean) =>
  Object.fromEntries(Object.entries(tests).filter(([path]) => path.startsWith('tests/hidden/') === hidden));

/** Échec d'un test écrit par l'apprenant sur le code correct : son message, et les deux valeurs côte à côte. */
function writtenTestFailure(message: string | undefined) {
  const parsed = javaComparison(message);
  if (!parsed) return undefined;
  return { ...(parsed.message ? { message: parsed.message } : {}), comparison: { expected: parsed.expected, actual: parsed.actual } };
}

/** L'apprenant écrit les tests : ils passent sur le code correct, puis échouent sur chaque mutant. */
async function gradeWrittenTests(cfg: JavaGradingConfig, code: string, timeoutMs: number, elapsed: () => number, executor?: JavaExecutor): Promise<GradeResult> {
  const subject = cfg.subject as string;
  const run = (subjectSource: string) => runJavaTests({ files: { ...cfg.support, [subject]: subjectSource, [cfg.entry]: code }, timeoutMs, ...(executor ? { executor } : {}) });
  const reference = await run(cfg.support[subject] as string);
  if (reference.error?.kind === 'internal') throw new GraderInternalError(reference.error.message);
  if (reference.error) return { ok: false, error: reference.error.message, checks: [], durationMs: elapsed() };
  const failing = reference.tests.filter((t) => t.status !== 'passed');
  const first = failing[0];
  const checks: Check[] = [
    {
      id: 'reference',
      label: `Tes ${reference.tests.length} test${reference.tests.length > 1 ? 's' : ''} passent sur le code correct`,
      hidden: false,
      passed: failing.length === 0,
      ...(first ? referenceFailure(failing.length, first, first.interrupted ? undefined : writtenTestFailure(first.message)) : {}),
    },
  ];
  for (const [i, m] of (cfg.mutants ?? []).entries()) {
    if (failing.length > 0) {
      checks.push({ id: `mutant-${i + 1}`, label: `Détecte : ${m.label}`, hidden: false, passed: false, message: 'À vérifier une fois tes tests justes sur le code correct.' });
      continue;
    }
    const r = await run(m.source);
    if (r.error?.kind === 'internal') throw new GraderInternalError(r.error.message);
    const detected = Boolean(r.error) || !r.ok;
    checks.push({
      id: `mutant-${i + 1}`,
      label: `Détecte : ${m.label}`,
      hidden: false,
      passed: detected,
      ...(detected ? {} : { message: 'Tous tes tests passent sur cette version boguée : aucun ne vérifie ce cas.' }),
    });
  }
  return { ok: checks.every((c) => c.passed), ...noticeFields(interruptionNotice(reference.interrupted, false)), checks, durationMs: elapsed() };
}

export async function gradeJava(cfg: JavaGradingConfig, code: string, timeoutMs: number, elapsed: () => number, executor?: JavaExecutor): Promise<GradeResult> {
  if (cfg.mode === 'write-tests') return gradeWrittenTests(cfg, code, timeoutMs, elapsed, executor);
  const runWith = (tests: Record<string, string>) => runJavaTests({ files: { ...cfg.support, ...tests, [cfg.entry]: code }, timeoutMs, ...(executor ? { executor } : {}) });

  let hiddenIndex = 0;
  const toCheck = (t: TestCaseResult, hidden: boolean, matchers: RegExp[]): Check => {
    const parsed = !hidden && t.status === 'failed' ? javaComparison(t.message) : undefined;
    const message = t.status === 'passed' ? undefined : hidden ? javaHiddenMessage(t, matchers) : (parsed?.message ?? t.message);
    const comparison: Comparison | undefined = parsed ? { kind: 'text', expected: parsed.expected, actual: parsed.actual } : undefined;
    return {
      // Identifiant opaque pour un test caché : ni nom de classe, ni nom de méthode vers le navigateur.
      id: hidden ? `cache-${++hiddenIndex}` : `${t.className}::${t.name}`,
      label: cfg.labels[`${t.className}::${t.name}`] ?? humanizeTestName(t.name),
      hidden,
      passed: t.status === 'passed',
      ...(message ? { message } : {}),
      ...(comparison ? { comparison } : {}),
      ...(!hidden && t.printed ? { printed: t.printed } : {}),
      ...interruptedMark(t),
    };
  };

  // Deux exécutions séparées : les tests cachés ne sont jamais compilés dans l'exécution dont les messages sont
  // affichés en entier (valeurs comprises).
  const visibleTests = testFiles(cfg.tests, false);
  const hiddenTests = testFiles(cfg.tests, true);
  const checks: Check[] = [];
  let notice: string | undefined;
  let hiddenNotice: string | undefined;
  let ok = true;
  if (Object.keys(visibleTests).length > 0) {
    const r = await runWith(visibleTests);
    if (r.error?.kind === 'internal') throw new GraderInternalError(r.error.message);
    if (r.error) return { ok: false, error: r.error.message, checks: [], durationMs: elapsed() };
    checks.push(...r.tests.map((t) => toCheck(t, false, [])));
    notice = interruptionNotice(r.interrupted, false);
    ok = r.ok;
  }
  if (Object.keys(hiddenTests).length > 0) {
    const r = await runWith(hiddenTests);
    if (r.error?.kind === 'internal') throw new GraderInternalError(r.error.message);
    if (r.error) return { ok: false, error: hiddenRunError(r, cfg.entry), ...noticeFields(notice), checks, durationMs: elapsed() };
    const matchers = javaAuthoredMatchers(Object.values(hiddenTests));
    checks.push(...r.tests.map((t) => toCheck(t, true, matchers)));
    hiddenNotice = interruptionNotice(r.interrupted, true);
    ok = ok && r.ok;
  }
  return { ok: ok && checks.length > 0, ...noticeFields(notice, hiddenNotice), checks, durationMs: elapsed() };
}
