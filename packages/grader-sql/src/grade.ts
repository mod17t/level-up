import { checkSingleSelect } from './statement.ts';
import { compareResults } from './compare.ts';
import type { Dataset, DatasetCheck, Engine, ResultSet, SqlExecutor } from './types.ts';

export interface SqlExerciseSpec {
  engine: Engine;
  ordered: boolean;
  datasets: Dataset[];
  /** Résultats attendus par jeu de données, calculés à partir de la solution de référence. */
  expected: Record<string, ResultSet>;
}

export interface SqlGradeResult {
  ok: boolean;
  /** Erreur bloquante (requête refusée, plusieurs requêtes…) : aucun jeu n'a pu être vérifié. */
  error?: string;
  checks: DatasetCheck[];
  /** Résultat de ta requête sur le premier jeu visible, pour l'afficher. */
  preview?: ResultSet;
}

export async function gradeSql(spec: SqlExerciseSpec, query: string, executor: SqlExecutor): Promise<SqlGradeResult> {
  const single = checkSingleSelect(query);
  if (!single.ok) return { ok: false, error: single.error, checks: [] };

  const checks: DatasetCheck[] = [];
  let preview: ResultSet | undefined;
  for (const ds of spec.datasets) {
    const result = await executor.run({ engine: spec.engine, setupSql: ds.setupSql, query: single.sql });
    if (!result.ok) {
      // La même erreur se répéterait sur chaque jeu : on s'arrête à la première.
      // Sur un jeu caché, le texte de MySQL peut contenir des données du jeu, choisies par la
      // requête (ExtractValue, conversion, clé dupliquée…) : on ne l'affiche pas.
      return { ok: false, error: ds.hidden ? hiddenDatasetError(result.error) : result.error, checks };
    }
    if (!ds.hidden && !preview) preview = { columns: result.columns, rows: result.rows.slice(0, 50) };
    const expected = spec.expected[ds.name];
    if (!expected) throw new Error(`Résultat attendu manquant pour le jeu « ${ds.name} »`);
    const check = compareResults(expected, result, { ordered: spec.ordered, hidden: ds.hidden, dataset: ds.name, description: ds.description });
    // Jeu visible : ses données sont dans l'énoncé, montrer l'attendu ne révèle rien de caché.
    if (!check.passed && !ds.hidden) {
      const cut = (r: ResultSet) => ({ columns: r.columns, rows: r.rows.slice(0, 50) });
      check.actual = cut(result);
      check.expected = cut(expected);
    }
    checks.push(check);
  }
  return { ok: checks.every((c) => c.passed), checks, ...(preview ? { preview } : {}) };
}

/** Message d'erreur pour un jeu caché : la nature de l'erreur, jamais son texte. */
export function hiddenDatasetError(error: string): string {
  if (/temps maximal/.test(error)) return 'Sur un jeu de données caché : ta requête a dépassé le temps maximal.';
  if (/trop de données/.test(error)) return 'Sur un jeu de données caché : ta requête renvoie trop de données.';
  const code = error.match(/ERROR (\d{4})/)?.[1];
  return `Ta requête échoue sur un jeu de données caché${code ? ` (erreur MySQL ${code})` : ''}.`;
}

/** Calcule les résultats attendus en exécutant la solution de référence sur chaque jeu. */
export async function computeExpected(spec: Omit<SqlExerciseSpec, 'expected'>, solution: string, executor: SqlExecutor): Promise<Record<string, ResultSet>> {
  const single = checkSingleSelect(solution);
  if (!single.ok) throw new Error(`Solution de référence invalide : ${single.error}`);
  const out: Record<string, ResultSet> = {};
  for (const ds of spec.datasets) {
    const r = await executor.run({ engine: spec.engine, setupSql: ds.setupSql, query: single.sql });
    if (!r.ok) throw new Error(`La solution de référence échoue sur « ${ds.name} » : ${r.error}`);
    out[ds.name] = { columns: r.columns, rows: r.rows };
  }
  return out;
}
