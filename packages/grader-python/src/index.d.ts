export type TestStatus = 'passed' | 'failed' | 'error' | 'skipped';

export interface PythonTestCaseResult {
  /** Nom de la méthode de test, par exemple `test_total`. */
  name: string;
  /** Classe de test, par exemple `TestFlotte`. */
  className: string;
  status: TestStatus;
  /** Échec : le message de l'assertion ; erreur : l'exception et la ligne du code de l'apprenant. */
  message?: string;
  /** Classe de l'exception (`ZeroDivisionError`, `AssertionError`, `flotte.ErreurPlein`…). */
  type?: string;
  /** assertEqual(obtenu, attendu) échoué : les deux valeurs, mises en forme par pprint. */
  comparison?: { expected: string; actual: string };
  /** Ce que le code a affiché pendant ce test (print…), tronqué. */
  printed?: string;
  /**
   * L'interpréteur s'est arrêté pendant ce test (délai, pile, mémoire…), ou ce test n'a pas pu être exécuté
   * après un tel arrêt (`not-run`). Le message ne dit rien des données du test : il peut être affiché pour un test caché.
   */
  interrupted?: InterruptReason | 'not-run';
}

export type InterruptReason = 'timeout' | 'stack' | 'memory' | 'disk' | 'crash' | 'exit';

export interface PythonTestRun {
  /** Fichiers à placer sous /app : code de l'apprenant, tests, fichiers de support. Clé = chemin relatif. */
  files: Record<string, string>;
  /** Dossier des tests (fichiers test_*.py), relatif à /app. */
  testsDir: string;
  /** Délai maximal en millisecondes (5000 par défaut). */
  timeoutMs?: number;
  /** Faux : le message d'un échec est celui écrit dans le test seul, sans les valeurs (tests cachés). */
  longMessage?: boolean;
}

export interface PythonRunError {
  kind: 'timeout' | 'fatal' | 'internal' | 'limit';
  message: string;
}

export interface PythonRunResult {
  /** Vrai si tous les tests passent. */
  ok: boolean;
  tests: PythonTestCaseResult[];
  durationMs: number;
  /** Erreur globale : délai dépassé, syntaxe, interpréteur arrêté, limite, erreur interne. */
  error?: PythonRunError;
  /** L'interpréteur s'est arrêté pendant un test : résumé à afficher au-dessus des résultats, test par test. */
  interrupted?: { reason: InterruptReason; message: string };
  /** Erreurs au chargement d'un fichier de tests (souvent : le code de l'apprenant lève une exception à l'import). */
  importErrors?: { file: string; type: string; message: string }[];
  /** Avertissements non bloquants (sortie tronquée…). */
  warnings?: string[];
  /** Ce que le code a affiché (print), tronqué. */
  output: string;
}

export interface PythonScriptRun {
  files: Record<string, string>;
  /** Script exécuté comme __main__, relatif à /app. */
  main: string;
  timeoutMs?: number;
}

export interface PythonScriptResult {
  ok: boolean;
  /** Ce que le script a affiché. */
  stdout: string;
  durationMs: number;
  error?: PythonRunError | { kind: 'exception'; message: string };
}

export function runPythonTests(run: PythonTestRun): Promise<PythonRunResult>;
export function runPythonScript(run: PythonScriptRun): Promise<PythonScriptResult>;
export const MAX_MEMORY_BYTES: number;
/** Exporté pour les tests : ajoute un maximum à la mémoire déclarée par un module WebAssembly. */
export function capMemorySection(bytes: Uint8Array, maxBytes: number): Buffer;
