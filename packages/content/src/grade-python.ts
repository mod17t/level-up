// Correction des exercices Python : tests unittest exécutés par @level-up/grader-python (CPython WASI).
import { runPythonTests, type PythonRunResult, type PythonTestCaseResult } from '@level-up/grader-python';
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

export type PythonGradingConfig = PythonTestFiles & {
  entry: string;
  mode?: 'implement' | 'write-tests';
  subject?: string;
  mutants?: { label: string; source: string }[];
};

/** Exceptions intégrées à Python dont le nom peut être affiché pour un test caché. */
const BUILTIN_ERRORS = new Set([
  'Exception', 'TypeError', 'ValueError', 'KeyError', 'IndexError', 'AttributeError', 'ZeroDivisionError',
  'NameError', 'UnboundLocalError', 'RecursionError', 'MemoryError', 'NotImplementedError', 'RuntimeError',
  'StopIteration', 'LookupError', 'ArithmeticError', 'OverflowError', 'ImportError', 'ModuleNotFoundError',
  'OSError', 'FileNotFoundError', 'UnicodeDecodeError', 'UnicodeEncodeError', 'json.decoder.JSONDecodeError',
]);

const ESCAPES: Record<string, string> = { n: '\n', t: '\t', r: '\r', '"': '"', "'": "'", '\\': '\\' };

/** Chaînes littérales d'un fichier Python (hors commentaires), décodées ; « interpolated » pour une f-string. */
export function pythonStringLiterals(source: string): { text: string; interpolated: boolean }[] {
  const out: { text: string; interpolated: boolean }[] = [];
  let i = 0;
  while (i < source.length) {
    const c = source[i] as string;
    if (c === '#') {
      const end = source.indexOf('\n', i);
      i = end === -1 ? source.length : end;
      continue;
    }
    if (c !== "'" && c !== '"') {
      i++;
      continue;
    }
    // Préfixe de chaîne (f, r, rb…) collé au guillemet, et non fin d'identifiant.
    const prefix = (source.slice(Math.max(0, i - 3), i).match(/(?:^|[^\w])([rRbBuUfF]{1,2})$/)?.[1] ?? '').toLowerCase();
    const raw = prefix.includes('r');
    const quote = source.startsWith(c.repeat(3), i) ? c.repeat(3) : c;
    let j = i + quote.length;
    let text = '';
    while (j < source.length && !source.startsWith(quote, j)) {
      const ch = source[j] as string;
      if (quote.length === 1 && ch === '\n') break;
      if (ch === '\\' && j + 1 < source.length) {
        const e = source[j + 1] as string;
        text += raw ? `\\${e}` : (ESCAPES[e] ?? (e === '\n' ? '' : `\\${e}`));
        j += 2;
        continue;
      }
      text += ch;
      j++;
    }
    out.push({ text, interpolated: prefix.includes('f') });
    i = j + quote.length;
  }
  return out;
}

const NUMBER = '[-+]?[0-9.,_]{1,24}(?:[eE][-+]?[0-9]+)?';
const SHORT_TEXT = '[^\\n]{0,40}';
const PERCENT = /%(?:\([^)]*\))?[-+ #0]*\d*(?:\.\d+)?([diouxXeEfFgGcrsa%])/g;
const BRACES = /\{\{|\}\}|\{[^{}]*\}/g;

/**
 * Messages qu'un auteur a écrits dans des tests Python : les chaînes littérales d'au moins trois mots.
 * Les remplacements ({x}, {}, %s, %d…) deviennent des jokers bornés.
 */
export function pythonAuthoredMatchers(sources: string[]): RegExp[] {
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const out: RegExp[] = [];
  for (const source of sources) {
    for (const { text } of pythonStringLiterals(source)) {
      if (!/\S\s+\S+\s+\S/.test(text)) continue;
      const tokens: { index: number; length: number; pattern: string }[] = [];
      for (const m of text.matchAll(PERCENT)) {
        tokens.push({ index: m.index, length: m[0].length, pattern: m[1] === '%' ? '%' : /[diouxXeEfFgG]/.test(m[1] as string) ? NUMBER : SHORT_TEXT });
      }
      for (const m of text.matchAll(BRACES)) {
        tokens.push({ index: m.index, length: m[0].length, pattern: m[0] === '{{' ? '\\{' : m[0] === '}}' ? '\\}' : SHORT_TEXT });
      }
      tokens.sort((a, b) => a.index - b.index);
      const pieces: string[] = [];
      let last = 0;
      for (const t of tokens) {
        if (t.index < last) continue;
        pieces.push(escape(text.slice(last, t.index)), t.pattern);
        last = t.index + t.length;
      }
      pieces.push(escape(text.slice(last)));
      out.push(new RegExp(`^${pieces.join('')}$`));
    }
  }
  return out;
}

/** Message d'un test caché : seulement un message écrit par l'auteur, ou un message générique. */
export function pythonHiddenMessage(t: Pick<PythonTestCaseResult, 'status' | 'message' | 'type' | 'interrupted'>, matchers: RegExp[]): string {
  if (t.interrupted) return hiddenInterruptedMessage(t.interrupted, 'Python');
  if (t.status === 'error') {
    const name = t.type ?? '';
    if (name === 'RecursionError') return 'Ton code a levé une erreur RecursionError sur ce test caché : récursion trop profonde.';
    return BUILTIN_ERRORS.has(name) ? `Ton code a levé une erreur ${name} sur ce test caché.` : 'Ton code a levé une exception sur ce test caché.';
  }
  if (t.status === 'skipped') return 'Ce test caché a été ignoré.';
  const head = (t.message ?? '').trim();
  return head && matchers.some((m) => m.test(head)) ? head : 'Ce test caché échoue.';
}

function hiddenRunError(error: NonNullable<PythonRunResult['error']>): string {
  if (error.kind === 'timeout' || error.kind === 'limit') return `Tests cachés : ${error.message}`;
  if (error.kind === 'internal') return 'Tests cachés : le correcteur a rencontré une erreur interne.';
  return 'Tests cachés : ton code a levé une exception au chargement ou a arrêté l’interpréteur (sys.exit…).';
}

const testFiles = (tests: Record<string, string>, hidden: boolean) =>
  Object.fromEntries(Object.entries(tests).filter(([path]) => path.startsWith('tests/hidden/') === hidden));

/** L'apprenant écrit les tests : ils passent sur le code correct, puis échouent sur chaque mutant. */
async function gradeWrittenTests(py: PythonGradingConfig, code: string, timeoutMs: number, elapsed: () => number): Promise<GradeResult> {
  const subject = py.subject as string;
  const run = (subjectSource: string) => runPythonTests({ files: { ...py.support, [subject]: subjectSource, [py.entry]: code }, testsDir: 'tests', timeoutMs });
  const reference = await run(py.support[subject] as string);
  if (reference.error?.kind === 'internal') throw new GraderInternalError(reference.error.message);
  if (reference.error) return { ok: false, error: reference.error.message, checks: [], durationMs: elapsed() };
  if (reference.tests.length === 0) {
    return { ok: false, error: 'Aucun test exécuté : écris au moins une méthode dont le nom commence par « test » dans une classe unittest.TestCase.', checks: [], durationMs: elapsed() };
  }
  const failing = reference.tests.filter((t) => t.status !== 'passed');
  const first = failing[0];
  const checks: Check[] = [
    {
      id: 'reference',
      label: `Tes ${reference.tests.length} test${reference.tests.length > 1 ? 's' : ''} passent sur le code correct`,
      hidden: false,
      passed: failing.length === 0,
      ...(first?.interrupted ? referenceFailure(failing.length, first) : {}),
      ...(first && !first.interrupted
        ? {
            message: `${failing.length > 1 ? `${failing.length} tests échouent sur le code correct, dont « ${humanizeTestName(first.name)} »` : `« ${humanizeTestName(first.name)} » échoue sur le code correct`} : ton test attend autre chose que ce que fait le code.${first.message ? `\n${first.message}` : ''}`,
            ...(first.comparison ? { comparison: { kind: 'text' as const, ...first.comparison } } : {}),
          }
        : {}),
    },
  ];
  for (const [i, m] of (py.mutants ?? []).entries()) {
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

export async function gradePython(py: PythonGradingConfig, code: string, timeoutMs: number, elapsed: () => number): Promise<GradeResult> {
  if (py.mode === 'write-tests') return gradeWrittenTests(py, code, timeoutMs, elapsed);
  const runWith = (tests: Record<string, string>, hidden: boolean) =>
    runPythonTests({ files: { ...py.support, ...tests, [py.entry]: code }, testsDir: 'tests', timeoutMs, longMessage: !hidden });

  let hiddenIndex = 0;
  const toCheck = (t: PythonTestCaseResult, hidden: boolean, matchers: RegExp[]): Check => {
    const message = t.status === 'passed' ? undefined : hidden ? pythonHiddenMessage(t, matchers) : t.message;
    const comparison: Comparison | undefined = !hidden && t.status === 'failed' && t.comparison ? { kind: 'text', ...t.comparison } : undefined;
    return {
      // Identifiant opaque pour un test caché : ni nom de classe, ni nom de méthode vers le navigateur.
      id: hidden ? `cache-${++hiddenIndex}` : `${t.className}::${t.name}`,
      label: py.labels[`${t.className}::${t.name}`] ?? humanizeTestName(t.name),
      hidden,
      passed: t.status === 'passed',
      ...(message ? { message } : {}),
      ...(comparison ? { comparison } : {}),
      // Ce que ton code a affiché : jamais pour un test caché (un print sortirait ses données).
      ...(!hidden && t.printed ? { printed: t.printed } : {}),
      ...interruptedMark(t),
    };
  };

  // Deux exécutions séparées : les tests cachés ne sont jamais chargés dans l'exécution dont
  // les messages sont affichés en entier (valeurs comprises).
  const visibleTests = testFiles(py.tests, false);
  const hiddenTests = testFiles(py.tests, true);
  const checks: Check[] = [];
  let notice: string | undefined;
  let hiddenNotice: string | undefined;
  let ok = true;
  if (Object.keys(visibleTests).length > 0) {
    const r = await runWith(visibleTests, false);
    if (r.error?.kind === 'internal') throw new GraderInternalError(r.error.message);
    if (r.error) return { ok: false, error: r.error.message, checks: [], durationMs: elapsed() };
    checks.push(...r.tests.map((t) => toCheck(t, false, [])));
    for (const [i, e] of (r.importErrors ?? []).entries()) {
      checks.push({ id: `chargement-${i + 1}`, label: `Chargement de ${e.file}`, hidden: false, passed: false, message: e.message });
    }
    notice = interruptionNotice(r.interrupted, false);
    ok = r.ok;
  }
  if (Object.keys(hiddenTests).length > 0) {
    const r = await runWith(hiddenTests, true);
    if (r.error?.kind === 'internal') throw new GraderInternalError(r.error.message);
    if (r.error) return { ok: false, error: hiddenRunError(r.error), ...noticeFields(notice), checks, durationMs: elapsed() };
    const matchers = pythonAuthoredMatchers(Object.values(hiddenTests));
    checks.push(...r.tests.map((t) => toCheck(t, true, matchers)));
    if ((r.importErrors ?? []).length > 0) {
      checks.push({ id: `cache-${++hiddenIndex}`, label: 'Chargement des tests cachés', hidden: true, passed: false, message: 'Ton code a levé une exception au chargement de tests cachés.' });
    }
    hiddenNotice = interruptionNotice(r.interrupted, true);
    ok = ok && r.ok;
  }
  return { ok: ok && checks.length > 0, ...noticeFields(notice, hiddenNotice), checks, durationMs: elapsed() };
}
