/** Moteurs MySQL disponibles pour les exercices. */
export type Engine = '5.7' | '8.4';

/** Un résultat de requête : noms de colonnes, puis lignes (NULL = null). */
export interface ResultSet {
  columns: string[];
  rows: (string | null)[][];
}

export interface SqlRunRequest {
  engine: Engine;
  /** Script exécuté en administrateur pour créer le schéma et les données du jeu de test. */
  setupSql: string;
  /** Requête de l'apprenant, exécutée par un utilisateur limité à la lecture. */
  query: string;
  /** Délai maximal d'exécution de la requête, en millisecondes. */
  timeoutMs?: number;
}

export type SqlRunResult = ({ ok: true } & ResultSet) | { ok: false; error: string };

/** Port : où et comment les requêtes sont exécutées (Vercel Sandbox, MySQL local…). */
export interface SqlExecutor {
  run(request: SqlRunRequest): Promise<SqlRunResult>;
}

/** Un jeu de données d'un exercice SQL. */
export interface Dataset {
  name: string;
  /** Description affichée à l'apprenant (décrit les données, jamais la solution). */
  description: string;
  setupSql: string;
  /** Un jeu caché n'affiche ni ses lignes ni ses écarts détaillés. */
  hidden: boolean;
}

export interface DatasetCheck {
  dataset: string;
  description: string;
  hidden: boolean;
  passed: boolean;
  /** Ce qui ne va pas, sans dire comment corriger. */
  message?: string;
  /** Pour un jeu visible : jusqu'à 3 lignes attendues absentes, et 3 lignes en trop. */
  missingRows?: (string | null)[][];
  extraRows?: (string | null)[][];
  columns?: string[];
  /** Pour un jeu visible échoué : ce que renvoie la requête et ce qui est attendu (50 lignes au plus chacun). */
  actual?: ResultSet;
  expected?: ResultSet;
}
