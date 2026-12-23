// Correction des exercices C et assembleur : compilés par gcc et exécutés par @level-up/grader-c, un processus par test
// (machine locale en développement et pour la vérification du contenu, sandbox Vercel en production).
import { runCTests, type CDiagnostic, type CExecutor, type CRunResult, type TestCaseResult } from '@level-up/grader-c';
import type { CExercise } from './bundle-types.ts';
import { javaStringLiterals } from './grade-java.ts';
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

export type CGradingConfig = CExercise['c'];

const FORMAT = /%[-+ 0#]*\d*(?:\.\d+)?(?:hh|h|ll|l|z|j|t)?([diuoxXfFeEgGcsp%])/g;

/** Messages qu'un auteur a écrits dans des tests C (au moins trois mots) ; les formats de printf deviennent des jokers bornés. */
export function cAuthoredMatchers(sources: string[]): RegExp[] {
  const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return sources.flatMap((source) =>
    javaStringLiterals(source)
      .filter((text) => /\S\s+\S+\s+\S/.test(text))
      .map((text) => {
        const pieces: string[] = [];
        let last = 0;
        for (const m of text.matchAll(FORMAT)) {
          const kind = m[1] as string;
          pieces.push(escape(text.slice(last, m.index)), kind === '%' ? '%' : /[csp]/.test(kind) ? '[^\\n]{0,40}' : '[-+]?[0-9a-fA-Fx.]{1,24}');
          last = m.index + m[0].length;
        }
        pieces.push(escape(text.slice(last)));
        return new RegExp(`^${pieces.join('')}$`);
      }),
  );
}

/** Faute détectée pendant un test caché : sa nature, jamais l'endroit ni les valeurs. */
const HIDDEN_FAULTS: Record<string, string> = {
  'heap-overflow': 'ton code sort des limites d’un bloc obtenu par malloc',
  'use-after-free': 'ton code utilise un bloc déjà libéré',
  'double-free': 'ton code libère deux fois le même bloc',
  'bad-free': 'ton code passe à free une adresse qui ne vient pas de malloc',
  'stack-buffer': 'ton code sort des limites d’un tableau local',
  'global-buffer': 'ton code sort des limites d’une variable globale',
  dangling: 'ton code utilise une variable locale qui n’existe plus',
  null: 'ton code utilise un pointeur NULL',
  segfault: 'ton code utilise une adresse qui ne lui appartient pas',
  leak: 'un bloc obtenu par malloc n’est jamais libéré',
  align: 'ton code utilise une adresse mal alignée pour ce type',
  overlap: 'une copie de mémoire a des zones source et destination qui se chevauchent',
  'negative-size': 'une taille négative est passée à une fonction de copie',
  value: 'ton code lit une valeur impossible pour son type',
  overflow: 'un calcul sur des entiers signés déborde',
  shift: 'un décalage de bits est impossible pour ce type',
  bounds: 'un indice sort du tableau',
  division: 'une division par zéro a lieu',
  abort: 'ton code a appelé abort (un assert faux, le plus souvent)',
};

/** Message du testeur lui-même (APPEL, dans epreuve.c) : il nomme une règle de la convention d'appel, rien du test caché. */
const REGISTER_CHANGED = /^La fonction rend le registre r(?:bx|bp|1[2-5]) à son appelant avec une autre valeur$/;

/** Message d'un test caché : seulement un message écrit par l'auteur ou celui des registres, sinon un message générique. */
export function cHiddenMessage(t: Pick<TestCaseResult, 'status' | 'message' | 'interrupted' | 'fault'>, matchers: RegExp[]): string {
  if (t.interrupted) return hiddenInterruptedMessage(t.interrupted, 'C');
  if (t.status === 'error') return `Sur ce test caché, ${HIDDEN_FAULTS[t.fault ?? ''] ?? 'ton code provoque une erreur à l’exécution'}.`;
  const message = t.message ?? '';
  return message && [REGISTER_CHANGED, ...matchers].some((m) => m.test(message)) ? message : 'Ce test caché échoue.';
}

/** Avertissements de gcc sur le fichier de l'apprenant : ils n'empêchent pas de réussir, ils préviennent. */
const ownWarnings = (warnings: CDiagnostic[], entry: string) => {
  const own = warnings.filter((w) => w.file === entry).map((w) => `Ligne ${w.line} : ${w.message}`);
  return own.length > 0 ? { warnings: own } : {};
};

const testFiles = (tests: Record<string, string>, hidden: boolean) =>
  Object.fromEntries(Object.entries(tests).filter(([path]) => path.startsWith('tests/hidden/') === hidden));

const comparisonOf = (t: TestCaseResult): Comparison | undefined =>
  t.expected !== undefined && t.actual !== undefined ? { kind: 'text', expected: t.expected, actual: t.actual } : undefined;

function hiddenRunError(error: NonNullable<CRunResult['error']>): string {
  if (error.kind === 'timeout') return `Tests cachés : ${error.message}`;
  return 'Tests cachés : ils ne compilent pas avec ton code (une fonction attendue manque, ou sa signature est différente de celle de l’énoncé).';
}

type Runner = (files: Record<string, string>) => Promise<CRunResult>;

/** L'apprenant écrit les tests : ils passent sur le code correct, puis échouent sur chaque mutant. */
async function gradeWrittenTests(cfg: CGradingConfig, code: string, elapsed: () => number, run: Runner): Promise<GradeResult> {
  const subject = cfg.subject as string;
  const runOn = (source: string) => run({ ...cfg.support, [subject]: source, [cfg.entry]: code });
  const reference = await runOn(cfg.support[subject] as string);
  if (reference.error?.kind === 'internal') throw new GraderInternalError(reference.error.message);
  const warnings = ownWarnings(reference.warnings, cfg.entry);
  if (reference.error) return { ok: false, error: reference.error.message, ...warnings, checks: [], durationMs: elapsed() };
  const failing = reference.tests.filter((t) => t.status !== 'passed');
  const first = failing[0];
  const checks: Check[] = [
    {
      id: 'reference',
      label: `Tes ${reference.tests.length} test${reference.tests.length > 1 ? 's' : ''} passent sur le code correct`,
      hidden: false,
      passed: failing.length === 0,
      ...(first
        ? referenceFailure(failing.length, first.interrupted ? first : { name: first.name }, {
            ...(first.message ? { message: first.message } : {}),
            ...(first.expected !== undefined && first.actual !== undefined ? { comparison: { expected: first.expected, actual: first.actual } } : {}),
          })
        : {}),
    },
  ];
  for (const [i, m] of (cfg.mutants ?? []).entries()) {
    const base = { id: `mutant-${i + 1}`, label: `Détecte : ${m.label}`, hidden: false };
    if (failing.length > 0) {
      checks.push({ ...base, passed: false, message: 'À vérifier une fois tes tests justes sur le code correct.' });
      continue;
    }
    const r = await runOn(m.source);
    if (r.error?.kind === 'internal') throw new GraderInternalError(r.error.message);
    const detected = Boolean(r.error) || !r.ok;
    checks.push({ ...base, passed: detected, ...(detected ? {} : { message: 'Tous tes tests passent sur cette version boguée : aucun ne vérifie ce cas.' }) });
  }
  return { ok: checks.every((c) => c.passed), ...noticeFields(interruptionNotice(reference.interrupted, false)), ...warnings, checks, durationMs: elapsed() };
}

export async function gradeC(cfg: CGradingConfig, code: string, timeoutMs: number, elapsed: () => number, executor?: CExecutor): Promise<GradeResult> {
  const run: Runner = (files) => runCTests({ files, timeoutMs, sanitize: cfg.sanitize, leaks: cfg.leaks, ...(executor ? { executor } : {}) });
  if (cfg.mode === 'write-tests') return gradeWrittenTests(cfg, code, elapsed, run);

  let hiddenIndex = 0;
  const toCheck = (t: TestCaseResult, hidden: boolean, matchers: RegExp[]): Check => {
    const message = t.status === 'passed' ? undefined : hidden ? cHiddenMessage(t, matchers) : t.message;
    const comparison = !hidden && t.status === 'failed' ? comparisonOf(t) : undefined;
    return {
      // Identifiant opaque pour un test caché : ni nom de fichier, ni nom de test vers le navigateur.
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

  // Deux programmes séparés : les tests cachés ne sont jamais liés à l'exécution dont les messages sont affichés en entier.
  const visibleTests = testFiles(cfg.tests, false);
  const hiddenTests = testFiles(cfg.tests, true);
  const checks: Check[] = [];
  let notice: string | undefined;
  let hiddenNotice: string | undefined;
  let warnings: { warnings?: string[] } = {};
  let ok = true;
  if (Object.keys(visibleTests).length > 0) {
    const r = await run({ ...cfg.support, ...visibleTests, [cfg.entry]: code });
    if (r.error?.kind === 'internal') throw new GraderInternalError(r.error.message);
    warnings = ownWarnings(r.warnings, cfg.entry);
    if (r.error) return { ok: false, error: r.error.message, ...warnings, checks: [], durationMs: elapsed() };
    checks.push(...r.tests.map((t) => toCheck(t, false, [])));
    notice = interruptionNotice(r.interrupted, false);
    ok = r.ok;
  }
  if (Object.keys(hiddenTests).length > 0) {
    const r = await run({ ...cfg.support, ...hiddenTests, [cfg.entry]: code });
    if (r.error?.kind === 'internal') throw new GraderInternalError(r.error.message);
    if (r.error) return { ok: false, error: hiddenRunError(r.error), ...noticeFields(notice), ...warnings, checks, durationMs: elapsed() };
    const matchers = cAuthoredMatchers(Object.values(hiddenTests));
    checks.push(...r.tests.map((t) => toCheck(t, true, matchers)));
    hiddenNotice = interruptionNotice(r.interrupted, true);
    ok = ok && r.ok;
  }
  return { ok: ok && checks.length > 0, ...noticeFields(notice, hiddenNotice), ...warnings, checks, durationMs: elapsed() };
}
