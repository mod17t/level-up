import { runPhpUnit, type PhpRunResult, type TestCaseResult } from '@level-up/grader-php';
import { gradeSql, type ResultSet, type SqlExecutor } from '@level-up/grader-sql';
import { z } from 'zod';
import type { Exercise } from './bundle-types.ts';
import { parsePhpUnitFailure } from './phpunit-diff.ts';
import { gradePython } from './grade-python.ts';
import { gradeJava } from './grade-java.ts';
import { gradeC } from './grade-c.ts';
import type { CExecutor } from '@level-up/grader-c';
import type { JavaExecutor } from '@level-up/grader-java';

export interface Check {
  id: string;
  label: string;
  hidden: boolean;
  passed: boolean;
  /** Ce qui ne va pas, jamais comment corriger. */
  message?: string;
  table?: { columns: string[]; missingRows?: (string | null)[][]; extraRows?: (string | null)[][] };
  /** Vérification visible échouée : ce que renvoie ton code, à côté de ce qui est attendu. Jamais pour un test caché. */
  comparison?: Comparison;
  /** Ce que le code de l'apprenant a affiché pendant ce test (echo, print…). Jamais pour un test caché. */
  printed?: string;
  /** Pourquoi l'exécution s'est arrêtée pendant ce test (délai, mémoire, pile…), pour le verdict affiché en tête. */
  stopReason?: string;
  /** L'exécution s'est arrêtée pendant ce test (`stopped`), ou ce test n'a pas pu tourner après cet arrêt (`not-run`). */
  interrupted?: 'stopped' | 'not-run';
}

export type Comparison =
  | { kind: 'text'; expected: string; actual: string; partial?: boolean }
  | { kind: 'table'; expected: ResultSet; actual: ResultSet };

export interface GradeResult {
  ok: boolean;
  /** Erreur bloquante : syntaxe, délai dépassé, requête refusée… */
  error?: string;
  /**
   * Vérification interrompue (délai dépassé, récursion sans fin, mémoire épuisée…) : ce qui s'est passé.
   * Les vérifications restent détaillées, le test fautif et ceux qui n'ont pas pu tourner sont marqués.
   */
  notice?: string;
  /** Même chose pour les tests cachés : seulement la raison de l'arrêt. Jamais montré pendant une épreuve. */
  hiddenNotice?: string;
  checks: Check[];
  preview?: ResultSet;
  durationMs: number;
  /** Avertissements du compilateur sur le code de l'apprenant (C) : ils n'empêchent pas de réussir. */
  warnings?: string[];
  /** Verdict en tête des résultats quand l'exécution a été arrêtée (temps, mémoire, pile), à la manière des sites d'entraînement. */
  verdict?: Verdict;
}

export interface Verdict {
  kind: 'time' | 'memory' | 'stack';
  title: string;
  advice: string;
}

export interface GradeDeps {
  /** Exécuteur SQL (Vercel Sandbox en production, MySQL local en CI). */
  sqlExecutor?: SqlExecutor;
  /** Exécuteur Java (sandbox Vercel en production) ; JVM locale par défaut (développement, vérification du contenu). */
  javaExecutor?: JavaExecutor;
  /** Exécuteur C (sandbox Vercel en production) ; gcc de la machine par défaut. */
  cExecutor?: CExecutor;
}

/** « test_tous_les_conducteurs_apparaissent » ou « testSumsUnpaid » → phrase lisible. */
export function humanizeTestName(name: string): string {
  const s = name
    .replace(/^test_?/, '')
    .replace(/_/g, ' ')
    .replace(/([a-zà-ÿ])([A-Z])/g, '$1 $2')
    .trim()
    .toLowerCase();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/**
 * Pour un test caché, on ne garde que le message pédagogique de l'assertion, écrit par l'auteur,
 * sans le détail de PHPUnit (valeurs attendues, diff) qui donnerait la réponse.
 */
export function pedagogicalPart(message: string): string {
  const cut = message.search(/\n?(Failed asserting|--- Expected|Expectation failed)/);
  const head = (cut >= 0 ? message.slice(0, cut) : message.split('\n')[0] ?? '').trim();
  return head || 'Ce test caché échoue.';
}

/** Raisons d'arrêt communes aux correcteurs PHP et Python. */
type StopReason = 'timeout' | 'memory' | 'stack' | 'disk' | 'fatal' | 'crash' | 'exit' | 'not-run';

/**
 * Message d'un test caché interrompu : un texte fixe par raison, jamais le texte produit pendant
 * l'exécution (une erreur fatale peut porter un message choisi par le code de l'apprenant, et
 * l'emplacement d'une mémoire épuisée est lui aussi un canal de fuite).
 */
export function hiddenInterruptedMessage(reason: string, engine: 'PHP' | 'Python' | 'Java' | 'C'): string {
  switch (reason as StopReason) {
    case 'timeout':
      return "Ce test caché n'a pas fini dans le temps imparti : boucle infinie, ou traitement trop lent pour ce volume de données.";
    case 'memory':
      return 'Mémoire épuisée pendant ce test caché : le plus souvent une récursion sans fin, ou une structure qui grandit sans fin.';
    case 'stack':
      return "Récursion trop profonde pendant ce test caché : la pile d'appels est épuisée.";
    case 'disk':
      return 'Ton code a écrit trop de données dans des fichiers pendant ce test caché.';
    case 'fatal':
      return 'Ton code a provoqué une erreur fatale pendant ce test caché.';
    case 'crash':
      return engine === 'PHP'
        ? "Le moteur PHP s'est arrêté brutalement pendant ce test caché."
        : engine === 'Java'
          ? "La JVM s'est arrêtée brutalement pendant ce test caché."
          : "L'interpréteur Python s'est arrêté brutalement pendant ce test caché.";
    case 'not-run':
      return "Ce test caché n'a pas pu être exécuté : l'exécution s'est arrêtée pendant un test précédent.";
    default:
      return engine === 'PHP'
        ? 'Ton code a arrêté PHPUnit pendant ce test caché (exit, die…).'
        : engine === 'Java'
          ? 'Ton code a arrêté la JVM pendant ce test caché (System.exit, Runtime.halt…).'
          : engine === 'C'
            ? 'Ton code a arrêté le programme pendant ce test caché (exit…).'
            : "Ton code a arrêté l'interpréteur pendant ce test caché (sys.exit, os._exit…).";
  }
}

const HIDDEN_NOTICE_REASONS: Record<string, string> = {
  timeout: 'temps maximal dépassé',
  memory: 'mémoire épuisée',
  stack: 'récursion trop profonde',
  disk: 'trop de données écrites dans des fichiers',
  fatal: 'erreur fatale',
  crash: 'arrêt brutal du moteur',
  exit: 'arrêt demandé par ton code',
};

/** Avertissement d'une exécution interrompue. Pour les tests cachés, seulement la raison, jamais le détail. */
export function interruptionNotice(interrupted: { reason: string; message: string } | undefined, hidden: boolean): string | undefined {
  if (!interrupted) return undefined;
  if (!hidden) return interrupted.message;
  return `Tests cachés : vérification interrompue (${HIDDEN_NOTICE_REASONS[interrupted.reason] ?? 'arrêt du code'}). Chaque test caché est détaillé ci-dessous.`;
}

/** Champs d'avertissement d'un résultat : celui des tests visibles, puis celui des tests cachés. */
export function noticeFields(visible?: string, hidden?: string): Pick<GradeResult, 'notice' | 'hiddenNotice'> {
  return { ...(visible ? { notice: visible } : {}), ...(hidden ? { hiddenNotice: hidden } : {}) };
}

/** Marque d'une vérification interrompue, d'après le résultat d'un test du correcteur. */
export function interruptedMark(t: { interrupted?: string }): { interrupted?: 'stopped' | 'not-run'; stopReason?: string } {
  if (!t.interrupted) return {};
  return t.interrupted === 'not-run' ? { interrupted: 'not-run' } : { interrupted: 'stopped', stopReason: t.interrupted };
}

/**
 * Verdict affiché en tête des résultats (SITE : retour à la LeetCode / Codewars) : ce qui a arrêté le code, et comment
 * s'y prendre, sans jamais rien dire de la solution ni des données d'un test.
 */
export function verdictFor(reason: string | undefined, timeoutMs: number): Verdict | undefined {
  const seconds = (timeoutMs / 1000).toLocaleString('fr-FR');
  switch (reason) {
    case 'timeout':
      return {
        kind: 'time',
        title: 'Temps limite dépassé',
        advice:
          `Ton code n'a pas terminé en ${seconds} s. Deux causes possibles : une boucle qui ne s'arrête jamais (vérifie que sa ` +
          `condition finit par devenir fausse), ou un algorithme trop lent pour la taille des données. Estime sa complexité : ` +
          `pour 100 000 éléments, un algorithme en O(n²) fait environ 10 milliards d'opérations, un O(n log n) environ ` +
          `2 millions. Optimise ton algorithme pour réduire sa complexité.`,
      };
    case 'memory':
      return {
        kind: 'memory',
        title: 'Limite de mémoire dépassée',
        advice:
          `Ton code a utilisé plus de mémoire que permis. Causes fréquentes : une récursion sans fin (le cas de base n'est ` +
          `jamais atteint), ou un tableau, une liste ou une chaîne qui grandit sans fin dans une boucle. Sinon, ton ` +
          `algorithme garde trop de données à la fois : optimise-le pour qu'il prenne moins de mémoire (ne garde que ce qui ` +
          `sert encore, évite les copies inutiles, traite les éléments au fur et à mesure).`,
      };
    case 'stack':
      return {
        kind: 'stack',
        title: 'Récursion trop profonde',
        advice:
          `La pile d'appels est épuisée. Vérifie que chaque appel récursif se rapproche du cas de base. Si cette profondeur ` +
          `est normale pour la taille des données, remplace la récursion par une boucle avec une pile explicite.`,
      };
    default:
      return undefined;
  }
}

/** Ajoute le verdict : d'abord la raison d'arrêt d'un test visible, sinon d'un test caché, sinon l'erreur globale. */
function withVerdict(result: GradeResult, timeoutMs: number): GradeResult {
  const stopped = result.checks.find((c) => !c.hidden && c.stopReason) ?? result.checks.find((c) => c.hidden && c.stopReason);
  let reason = stopped?.stopReason;
  if (!reason && result.error) {
    if (/temps maximal/.test(result.error)) reason = 'timeout';
    else if (/mémoire autorisée|Mémoire épuisée/.test(result.error)) reason = 'memory';
    else if (/Récursion trop profonde|pile d'appels/.test(result.error)) reason = 'stack';
  }
  const verdict = verdictFor(reason, timeoutMs);
  return verdict ? { ...result, verdict } : result;
}

/** La correction elle-même a échoué (erreur interne du correcteur), indépendamment du code soumis. */
export class GraderInternalError extends Error {
  constructor(detail: string) {
    super(`Erreur interne du correcteur : ${detail.slice(0, 2000)}`);
    this.name = 'GraderInternalError';
  }
}

/** Exceptions de PHP dont le nom peut être affiché : le code de l'apprenant ne choisit pas ce nom. */
const BUILTIN_ERRORS = new Set([
  'Error', 'TypeError', 'ValueError', 'ArgumentCountError', 'ArithmeticError', 'DivisionByZeroError',
  'UnhandledMatchError', 'Exception', 'ErrorException', 'RuntimeException', 'LogicException',
  'InvalidArgumentException', 'DomainException', 'LengthException', 'OutOfRangeException',
  'OutOfBoundsException', 'RangeException', 'OverflowException', 'UnderflowException',
  'UnexpectedValueException', 'JsonException',
]);

/**
 * Message affiché pour un test caché. Le code de l'apprenant peut lever n'importe quelle exception
 * (y compris une fausse ExpectationFailedException) avec le message de son choix : l'afficher lui
 * permettrait d'exfiltrer ce qu'il a lu pendant les tests cachés. On n'affiche donc que des
 * messages écrits par l'auteur dans la source des tests cachés.
 */
export function hiddenMessage(t: Pick<TestCaseResult, 'status' | 'message' | 'type' | 'interrupted'>, matchers: RegExp[]): string {
  if (t.interrupted) return hiddenInterruptedMessage(t.interrupted, 'PHP');
  if (t.status === 'error') {
    // Error levée par PHP sur une pile C trop profonde (message traduit par le correcteur).
    if (t.type === 'Error' && (t.message ?? '').includes("Récursion trop profonde : la pile d'appels de PHP est épuisée")) {
      return "Récursion trop profonde sur ce test caché : la pile d'appels de PHP est épuisée.";
    }
    const name = (t.type ?? '').replace(/^\\/, '');
    return BUILTIN_ERRORS.has(name)
      ? `Ton code a levé une erreur ${name} sur ce test caché.`
      : 'Ton code a levé une exception sur ce test caché.';
  }
  if (t.status === 'skipped') return 'Ce test caché a été ignoré.';
  const head = pedagogicalPart(t.message ?? '');
  return matchers.some((m) => m.test(head)) ? head : 'Ce test caché échoue.';
}

/**
 * Expressions reconnaissant les messages qu'un auteur a écrits dans des tests PHP : les chaînes
 * littérales d'au moins trois mots. Les spécificateurs de sprintf et les variables interpolées
 * deviennent des jokers bornés (nombres, ou au plus 40 caractères pour %s).
 */
export function authoredMessageMatchers(sources: string[]): RegExp[] {
  const out: RegExp[] = [];
  for (const source of sources) {
    for (const literal of phpStringLiterals(source)) {
      if (!/\S\s+\S+\s+\S/.test(literal.text)) continue;
      out.push(literalToRegExp(literal));
    }
  }
  return out;
}

const SPRINTF = /%(?:\d+\$)?[-+ 0]*(?:'.)?\d*(?:\.\d+)?([bcdeEfFgGiosuxX%])/g;
const INTERPOLATION = /\{\$[^}]*\}|\$[A-Za-z_][A-Za-z0-9_]*(?:->[A-Za-z_][A-Za-z0-9_]*|\[[^\]]*\])?/g;
const NUMBER = '[-+]?[0-9.,]{1,24}(?:[eE][-+]?[0-9]+)?';
const SHORT_TEXT = '[^\\n]{0,40}';

function literalToRegExp({ text, interpolated }: { text: string; interpolated: boolean }): RegExp {
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const tokens: { index: number; length: number; pattern: string }[] = [];
  for (const m of text.matchAll(SPRINTF)) {
    const kind = m[1];
    tokens.push({ index: m.index, length: m[0].length, pattern: kind === '%' ? '%' : kind === 's' ? SHORT_TEXT : NUMBER });
  }
  if (interpolated) {
    for (const m of text.matchAll(INTERPOLATION)) tokens.push({ index: m.index, length: m[0].length, pattern: SHORT_TEXT });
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
  return new RegExp(`^${pieces.join('')}$`);
}

const DOUBLE_QUOTED_ESCAPES: Record<string, string> = { n: '\n', t: '\t', r: '\r', '"': '"', '\\': '\\' };

/** Chaînes littérales d'un fichier PHP (hors commentaires), décodées. */
export function phpStringLiterals(source: string): { text: string; interpolated: boolean }[] {
  const out: { text: string; interpolated: boolean }[] = [];
  let i = 0;
  while (i < source.length) {
    const c = source[i];
    const next = source[i + 1];
    if ((c === '/' && next === '/') || (c === '#' && next !== '[')) {
      const end = source.indexOf('\n', i);
      i = end === -1 ? source.length : end;
      continue;
    }
    if (c === '/' && next === '*') {
      const end = source.indexOf('*/', i + 2);
      i = end === -1 ? source.length : end + 2;
      continue;
    }
    if (c === "'" || c === '"') {
      let j = i + 1;
      let text = '';
      let interpolated = false;
      while (j < source.length && source[j] !== c) {
        const ch = source[j] as string;
        if (ch === '\\' && j + 1 < source.length) {
          const e = source[j + 1] as string;
          if (c === "'") text += e === "'" || e === '\\' ? e : `\\${e}`;
          else if (e === '$') text += '%%DOLLAR%%';
          else text += DOUBLE_QUOTED_ESCAPES[e] ?? `\\${e}`;
          j += 2;
          continue;
        }
        if (c === '"' && ch === '$' && /[A-Za-z_{]/.test(source[j + 1] ?? '')) interpolated = true;
        if (c === '"' && ch === '{' && source[j + 1] === '$') interpolated = true;
        text += ch;
        j++;
      }
      out.push({ text: text.replaceAll('%%DOLLAR%%', '$'), interpolated });
      i = j + 1;
      continue;
    }
    i++;
  }
  return out;
}

/** Erreur bloquante pendant les tests cachés : jamais le texte brut, qui peut venir du code de l'apprenant. */
function hiddenRunError(error: NonNullable<PhpRunResult['error']>): string {
  if (error.kind === 'timeout' || error.kind === 'limit') return `Tests cachés : ${error.message}`;
  if (/Allowed memory size/.test(error.message)) return 'Tests cachés : ton code a dépassé la mémoire autorisée.';
  if (error.kind === 'internal') return 'Tests cachés : le correcteur a rencontré une erreur interne.';
  return 'Tests cachés : ton code a provoqué une erreur fatale ou a interrompu PHPUnit (exit, die…).';
}

type PhpGradingConfig = {
  entry: string;
  bootstrap?: string;
  support: Record<string, string>;
  tests: Record<string, string>;
  labels: Record<string, string>;
  mode?: 'implement' | 'write-tests';
  subject?: string;
  mutants?: { label: string; source: string }[];
};

/**
 * L'apprenant écrit les tests. Ils doivent passer sur le code correct, puis échouer sur chaque mutant (une version
 * boguée du même code) : un test qui ne détecte aucun bug ne vérifie rien.
 */
async function gradeWrittenTests(php: PhpGradingConfig, code: string, timeoutMs: number, elapsed: () => number): Promise<GradeResult> {
  const subject = php.subject as string;
  const run = (subjectSource: string) =>
    runPhpUnit({
      files: { ...php.support, [subject]: subjectSource, [php.entry]: code },
      testsDir: 'tests',
      timeoutMs,
      ...(php.bootstrap ? { bootstrap: php.bootstrap } : {}),
    });
  const reference = await run(php.support[subject] as string);
  if (reference.error?.kind === 'internal') throw new GraderInternalError(reference.error.message);
  if (reference.error) return { ok: false, error: reference.error.message, checks: [], durationMs: elapsed() };
  const failing = reference.tests.filter((t) => t.status !== 'passed');
  const checks: Check[] = [];
  if (reference.tests.length === 0) {
    return { ok: false, error: 'Aucun test exécuté : écris au moins une méthode publique dont le nom commence par « test ».', checks, durationMs: elapsed() };
  }
  const first = failing[0];
  const parsed = first?.message && !first.interrupted ? parsePhpUnitFailure(first.message) : undefined;
  checks.push({
    id: 'reference',
    label: `Tes ${reference.tests.length} test${reference.tests.length > 1 ? 's' : ''} passent sur le code correct`,
    hidden: false,
    passed: failing.length === 0,
    ...(first ? referenceFailure(failing.length, first, parsed) : {}),
  });
  // Les mutants ne sont exécutés que si les tests sont justes : sinon, « détecter » un mutant ne voudrait rien dire.
  for (const [i, m] of (php.mutants ?? []).entries()) {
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

/** Message de la vérification « tes tests passent sur le code correct » quand l'un d'eux échoue ou n'aboutit pas. */
export function referenceFailure(
  count: number,
  first: { name: string; message?: string; interrupted?: string },
  parsed?: { message?: string; comparison?: { expected: string; actual: string; partial?: boolean } },
): Pick<Check, 'message' | 'comparison'> {
  const name = humanizeTestName(first.name);
  if (first.interrupted) {
    return { message: `« ${name} » n'est pas allé au bout sur le code correct : ${first.message ?? 'exécution interrompue.'}` };
  }
  return {
    message: `${count > 1 ? `${count} tests échouent sur le code correct, dont « ${name} »` : `« ${name} » échoue sur le code correct`} : ton test attend autre chose que ce que fait le code.${parsed?.message && parsed.message !== first.message ? `\n${parsed.message}` : ''}`,
    ...(parsed?.comparison ? { comparison: { kind: 'text' as const, ...parsed.comparison } } : {}),
  };
}

async function gradePhp(php: PhpGradingConfig, code: string, timeoutMs: number, elapsed: () => number): Promise<GradeResult> {
  if (php.mode === 'write-tests') return gradeWrittenTests(php, code, timeoutMs, elapsed);
  const pick = (hidden: boolean) =>
    Object.fromEntries(Object.entries(php.tests).filter(([path]) => path.startsWith('tests/hidden/') === hidden));
  const runWith = (tests: Record<string, string>) =>
    runPhpUnit({
      files: { ...php.support, ...tests, [php.entry]: code },
      testsDir: 'tests',
      timeoutMs,
      ...(php.bootstrap ? { bootstrap: php.bootstrap } : {}),
    });
  let hiddenIndex = 0;
  const toCheck = (t: TestCaseResult, hidden: boolean, matchers: RegExp[]): Check => {
    let message = t.status === 'passed' ? undefined : hidden ? hiddenMessage(t, matchers) : t.message;
    let comparison: Comparison | undefined;
    if (!hidden && message && t.status === 'failed' && !t.interrupted) {
      const parsed = parsePhpUnitFailure(message);
      message = parsed.message;
      if (parsed.comparison) comparison = { kind: 'text', ...parsed.comparison };
    }
    return {
      // Identifiant opaque pour un test caché : ni nom de classe, ni nom de méthode vers le navigateur.
      id: hidden ? `cache-${++hiddenIndex}` : `${t.className}::${t.name}`,
      label: php.labels[`${t.className}::${t.name}`] ?? humanizeTestName(t.name),
      hidden,
      passed: t.status === 'passed',
      ...(message ? { message } : {}),
      ...(comparison ? { comparison } : {}),
      // Ce que ton code a affiché : jamais pour un test caché (un echo sortirait ses données).
      ...(!hidden && t.printed ? { printed: t.printed } : {}),
      ...interruptedMark(t),
    };
  };

  // Deux exécutions séparées : les tests cachés ne sont jamais chargés dans l'exécution dont
  // les messages sont affichés en entier (diff compris).
  const visibleTests = pick(false);
  const hiddenTests = pick(true);
  const checks: Check[] = [];
  let notice: string | undefined;
  let hiddenNotice: string | undefined;
  let ok = true;
  if (Object.keys(visibleTests).length > 0) {
    const r = await runWith(visibleTests);
    // Erreur interne (thread de correction planté) : ce n'est pas la faute du code de l'apprenant, et le détail
    // (pile d'appels, chemins du serveur) ne doit pas lui être montré. L'appelant la journalise.
    if (r.error?.kind === 'internal') throw new GraderInternalError(r.error.message);
    if (r.error) return { ok: false, error: r.error.message, checks: [], durationMs: elapsed() };
    checks.push(...r.tests.map((t) => toCheck(t, false, [])));
    notice = interruptionNotice(r.interrupted, false);
    ok = r.ok;
  }
  if (Object.keys(hiddenTests).length > 0) {
    const r = await runWith(hiddenTests);
    if (r.error?.kind === 'internal') throw new GraderInternalError(r.error.message);
    if (r.error) return { ok: false, error: hiddenRunError(r.error), ...noticeFields(notice), checks, durationMs: elapsed() };
    const matchers = authoredMessageMatchers(Object.values(hiddenTests));
    checks.push(...r.tests.map((t) => toCheck(t, true, matchers)));
    hiddenNotice = interruptionNotice(r.interrupted, true);
    ok = ok && r.ok;
  }
  return { ok: ok && checks.length > 0, ...noticeFields(notice, hiddenNotice), checks, durationMs: elapsed() };
}

// Réponses des exercices sans code : un objet JSON envoyé dans le champ « code ».
const QuizAnswer = z.object({ answers: z.record(z.string().max(16), z.array(z.string().max(32)).max(8)) }).strict();
const PredictAnswer = z.object({ output: z.string().max(4000) }).strict();
const ParsonsAnswer = z.object({ lines: z.array(z.string().max(32)).max(40) }).strict();

function parseAnswer<T>(schema: z.ZodType<T>, code: string): T | null {
  try {
    const r = schema.safeParse(JSON.parse(code));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

const UNREADABLE = 'Réponse illisible : recharge la page et réessaie.';

/** Sortie comparée à l'identique, aux espaces de fin de ligne et aux lignes vides finales près. */
export function normalizeOutput(s: string): string {
  return s
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((l) => l.replace(/[ \t]+$/, ''))
    .join('\n')
    .replace(/\n+$/, '');
}

/** Texte à trous : combien de lignes sont justes, jamais lesquelles (ce serait donner la réponse par élimination). */
function proofProgress(answers: string[], given: string): string {
  const lines = given.split('\n').map((l) => l.trim());
  const expected = answers.map((a) => a.split('\n').map((l) => l.trim()));
  const total = expected[0]?.length ?? 0;
  if (expected.every((e) => e.length !== lines.length)) return `Il faut ${total} ligne${total > 1 ? 's' : ''}, une par réponse. Tu en as écrit ${lines.length}.`;
  const right = Math.max(...expected.filter((e) => e.length === lines.length).map((e) => e.filter((l, i) => l === lines[i]).length));
  return right === 0 ? `Aucune ligne juste sur ${lines.length}.` : `${right} ligne${right > 1 ? 's justes' : ' juste'} sur ${lines.length}. Relis-les une par une.`;
}

export async function gradeExercise(exercise: Exercise, code: string, deps: GradeDeps = {}): Promise<GradeResult> {
  const started = performance.now();
  const elapsed = () => Math.round(performance.now() - started);

  if (exercise.type === 'php') return withVerdict(await gradePhp(exercise.php, code, exercise.timeoutMs, elapsed), exercise.timeoutMs);
  if (exercise.type === 'python') return withVerdict(await gradePython(exercise.python, code, exercise.timeoutMs, elapsed), exercise.timeoutMs);
  if (exercise.type === 'java') return withVerdict(await gradeJava(exercise.java, code, exercise.timeoutMs, elapsed, deps.javaExecutor), exercise.timeoutMs);

  if (exercise.type === 'c') return withVerdict(await gradeC(exercise.c, code, exercise.timeoutMs, elapsed, deps.cExecutor), exercise.timeoutMs);

  if (exercise.type === 'quiz') {
    const answer = parseAnswer(QuizAnswer, code);
    if (!answer) return { ok: false, error: UNREADABLE, checks: [], durationMs: elapsed() };
    const checks: Check[] = exercise.quiz.questions.map((q, i) => {
      const chosen = new Set(answer.answers[q.id] ?? []);
      const correct = new Set(q.choices.filter((c) => c.correct).map((c) => c.id));
      const passed = chosen.size === correct.size && [...chosen].every((id) => correct.has(id));
      // Jamais la bonne réponse : seulement « juste » ou « pas encore ».
      const message = passed
        ? undefined
        : chosen.size === 0
          ? 'Pas de réponse.'
          : q.multiple && [...chosen].every((id) => correct.has(id))
            ? 'Incomplet : il y a plusieurs bonnes réponses.'
            : 'Réponse incorrecte.';
      return { id: q.id, label: `Question ${i + 1}`, hidden: false, passed, ...(message ? { message } : {}) };
    });
    return { ok: checks.every((c) => c.passed), checks, durationMs: elapsed() };
  }

  if (exercise.type === 'predict') {
    const answer = parseAnswer(PredictAnswer, code);
    if (!answer) return { ok: false, error: UNREADABLE, checks: [], durationMs: elapsed() };
    // Un texte à compléter (preuve à trous…) : une réponse par ligne, et non la sortie d'un programme.
    const proof = exercise.predict.code.language === 'text';
    const given = normalizeOutput(answer.output);
    const passed = exercise.predict.answers.includes(given);
    const squash = (s: string) => s.replace(/\s+/g, '');
    const almost = !passed && exercise.predict.answers.some((a) => squash(a) === squash(given));
    const message = passed
      ? undefined
      : given === ''
        ? 'Pas de réponse.'
        : almost
          ? 'Presque : le contenu est bon, vérifie les espaces et les retours à la ligne.'
          : proof
            ? proofProgress(exercise.predict.answers, given)
            : "Ce n'est pas la sortie de ce code.";
    return {
      ok: passed,
      checks: [{ id: 'sortie', label: proof ? 'Tes réponses' : 'La sortie prédite', hidden: false, passed, ...(message ? { message } : {}) }],
      durationMs: elapsed(),
    };
  }

  if (exercise.type === 'parsons') {
    const answer = parseAnswer(ParsonsAnswer, code);
    const byId = new Map(exercise.parsons.lines.map((l) => [l.id, l]));
    if (!answer || answer.lines.some((id) => !byId.has(id)) || new Set(answer.lines).size !== answer.lines.length) {
      return { ok: false, error: UNREADABLE, checks: [], durationMs: elapsed() };
    }
    const placed = answer.lines.map((id) => byId.get(id) as (typeof exercise.parsons.lines)[number]);
    const expected = exercise.parsons.lines.filter((l) => !l.distractor);
    if (placed.length === 0) return { ok: false, error: 'Aucune ligne placée.', checks: [], durationMs: elapsed() };

    const { php } = exercise.parsons;
    if (php) {
      // Le programme reconstitué est exécuté : tout ordre qui passe les tests est accepté.
      const assembled = [php.before, ...placed.map((l) => l.text), php.after].join('\n');
      return gradePhp(php, assembled, exercise.timeoutMs, elapsed);
    }
    const { python } = exercise.parsons;
    if (python) {
      const assembled = [python.before, ...placed.map((l) => l.text), python.after].join('\n');
      return gradePython(python, assembled, exercise.timeoutMs, elapsed);
    }
    const intruders = placed.filter((l) => l.distractor).length;
    const missing = expected.length - placed.filter((l) => !l.distractor).length;
    const orderOk = intruders === 0 && missing === 0 && placed.every((l, i) => l.text === expected[i]?.text);
    const checks: Check[] = [
      {
        id: 'lignes',
        label: 'Les bonnes lignes, sans intrus',
        hidden: false,
        passed: intruders === 0 && missing === 0,
        ...(intruders > 0
          ? { message: intruders === 1 ? 'Un intrus s’est glissé dans ta solution.' : `${intruders} intrus se sont glissés dans ta solution.` }
          : missing > 0
            ? { message: missing === 1 ? 'Il manque une ligne.' : `Il manque ${missing} lignes.` }
            : {}),
      },
      {
        id: 'ordre',
        label: 'Les lignes dans le bon ordre',
        hidden: false,
        passed: orderOk,
        ...(orderOk ? {} : { message: intruders === 0 && missing === 0 ? "L'ordre n'est pas encore le bon." : 'À vérifier une fois les bonnes lignes choisies.' }),
      },
    ];
    return { ok: orderOk, checks, durationMs: elapsed() };
  }

  if (!deps.sqlExecutor) throw new Error("Aucun exécuteur SQL configuré : impossible de corriger un exercice SQL.");
  const r = await gradeSql(
    { engine: exercise.sql.engine, ordered: exercise.sql.ordered, datasets: exercise.sql.datasets, expected: exercise.sql.expected },
    code,
    deps.sqlExecutor,
  );
  const checks: Check[] = r.checks.map((c) => ({
    id: c.dataset,
    label: c.description,
    hidden: c.hidden,
    passed: c.passed,
    ...(c.message ? { message: c.message } : {}),
    ...(c.actual && c.expected ? { comparison: { kind: 'table' as const, expected: c.expected, actual: c.actual } } : {}),
    ...(c.columns ? { table: { columns: c.columns, ...(c.missingRows ? { missingRows: c.missingRows } : {}), ...(c.extraRows ? { extraRows: c.extraRows } : {}) } } : {}),
  }));
  return { ok: r.ok, ...(r.error ? { error: r.error } : {}), checks, ...(r.preview ? { preview: r.preview } : {}), durationMs: elapsed() };
}
