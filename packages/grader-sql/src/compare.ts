import type { DatasetCheck, ResultSet } from './types.ts';

type Row = (string | null)[];

const isNumber = (v: string) => /^-?\d+(\.\d+)?([eE][-+]?\d+)?$/.test(v);

/** Égalité de deux valeurs : numérique si les deux sont des nombres (225 = 225.00). */
export function sameValue(a: string | null, b: string | null): boolean {
  if (a === null || b === null) return a === b;
  if (isNumber(a) && isNumber(b)) return Math.abs(Number(a) - Number(b)) < 1e-9;
  return a === b;
}

const sameRow = (a: Row, b: Row) => a.length === b.length && a.every((v, i) => sameValue(v, b[i] ?? null));
const key = (r: Row) => JSON.stringify(r.map((v) => (v !== null && isNumber(v) ? String(Number(v)) : v)));

const lignes = (n: number) => `${n} ligne${n > 1 ? 's' : ''}`;
const EMPTY = 'Ta requête ne renvoie aucune ligne.';
/**
 * Sur un jeu caché, un seul bit : le nombre de lignes attendues ou fausses permettrait de sonder son contenu par
 * essais successifs (WHERE … de plus en plus précis).
 */
export const HIDDEN_MISMATCH = 'Ta requête ne renvoie pas le résultat attendu sur ce jeu caché.';

/**
 * Compare le résultat de l'apprenant au résultat attendu et explique l'écart.
 * Le message dit ce qui ne va pas, jamais comment corriger.
 */
export function compareResults(
  expected: ResultSet,
  actual: ResultSet,
  opts: { ordered: boolean; hidden: boolean; dataset: string; description: string },
): DatasetCheck {
  const base = { dataset: opts.dataset, description: opts.description, hidden: opts.hidden };

  // Un résultat vide peut n'avoir aucune colonne (selon le pilote) : on parle de lignes, pas de « 0 () colonnes ».
  // Sur un jeu caché, même « aucune ligne » dirait si des lignes correspondent au filtre : on le tait aussi.
  if (actual.rows.length === 0 && actual.columns.length === 0 && expected.rows.length > 0) {
    if (opts.hidden) return { ...base, passed: false, message: HIDDEN_MISMATCH };
    return { ...base, passed: false, message: EMPTY };
  }
  if (actual.columns.length !== expected.columns.length) {
    return {
      ...base,
      passed: false,
      message: `On attend ${expected.columns.length} colonne(s) (${expected.columns.join(', ')}), ta requête en renvoie ${actual.columns.length} (${actual.columns.join(', ')}).`,
    };
  }
  const wrongNames = expected.columns.filter((c, i) => c.toLowerCase() !== (actual.columns[i] ?? '').toLowerCase());
  if (wrongNames.length > 0) {
    return {
      ...base,
      passed: false,
      message: `Colonnes attendues, dans l'ordre : ${expected.columns.join(', ')}. Les tiennes : ${actual.columns.join(', ')}.`,
    };
  }

  const remaining = new Map<string, number>();
  for (const r of actual.rows) remaining.set(key(r), (remaining.get(key(r)) ?? 0) + 1);
  const missing: Row[] = [];
  for (const r of expected.rows) {
    const k = key(r);
    const n = remaining.get(k) ?? 0;
    if (n > 0) remaining.set(k, n - 1);
    else missing.push(r);
  }
  const expectedLeft = new Map<string, number>();
  for (const r of expected.rows) expectedLeft.set(key(r), (expectedLeft.get(key(r)) ?? 0) + 1);
  const extra: Row[] = [];
  for (const r of actual.rows) {
    const k = key(r);
    const n = expectedLeft.get(k) ?? 0;
    if (n > 0) expectedLeft.set(k, n - 1);
    else extra.push(r);
  }

  if (missing.length === 0 && extra.length === 0) {
    if (opts.ordered && !expected.rows.every((r, i) => sameRow(r, actual.rows[i] ?? []))) {
      return { ...base, passed: false, message: 'Les bonnes lignes sont là, mais pas dans le bon ordre.' };
    }
    return { ...base, passed: true };
  }

  if (opts.hidden) return { ...base, passed: false, message: HIDDEN_MISMATCH };
  let message: string;
  if (actual.rows.length === 0) {
    message = EMPTY;
  } else if (actual.rows.length !== expected.rows.length) {
    message = `Ta requête renvoie ${lignes(actual.rows.length)}, on en attend ${expected.rows.length}.`;
  } else {
    message = `Ta requête renvoie le bon nombre de lignes, mais ${lignes(missing.length)} ne correspond${missing.length > 1 ? 'ent' : ''} pas au résultat attendu.`;
  }
  return {
    ...base,
    passed: false,
    message,
    columns: expected.columns,
    ...(missing.length > 0 ? { missingRows: missing.slice(0, 3) } : {}),
    ...(extra.length > 0 ? { extraRows: extra.slice(0, 3) } : {}),
  };
}
