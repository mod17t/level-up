export type TestStatus = 'passed' | 'failed' | 'error' | 'skipped';

export interface TestCaseResult {
  /** Nom de la méthode de test, par exemple `testSums`. */
  name: string;
  /** Classe de test, par exemple `FinesTest`. */
  className: string;
  status: TestStatus;
  /** Message d'échec (le message pédagogique de l'assertion, puis le détail de PHPUnit). */
  message?: string;
  /** Classe de l'exception ou de l'échec (`TypeError`, `PHPUnit\\Framework\\ExpectationFailedException`…). */
  type?: string;
  /**
   * Présent si PHP s'est arrêté pendant ce test (délai, mémoire, pile, exit…), ou `not-run` si le test
   * n'a pas pu être exécuté après cet arrêt. Le message dit alors pourquoi, sans rien des données du test.
   */
  interrupted?: InterruptReason | 'not-run';
  /** Ce que le code a affiché pendant ce test (echo, print, var_dump…), tronqué. */
  printed?: string;
}

export type InterruptReason = 'timeout' | 'memory' | 'stack' | 'disk' | 'fatal' | 'crash' | 'exit';

export interface PhpTestRun {
  /** Fichiers à placer sous /app : code de l'apprenant, tests, bootstrap. Clé = chemin relatif. */
  files: Record<string, string>;
  /** Dossier des tests, relatif à /app. */
  testsDir: string;
  /** Fichier de bootstrap PHPUnit, relatif à /app. */
  bootstrap?: string;
  /** Délai maximal en millisecondes (5000 par défaut). */
  timeoutMs?: number;
}

export interface PhpRunResult {
  /** Vrai si tous les tests passent. */
  ok: boolean;
  tests: TestCaseResult[];
  durationMs: number;
  /**
   * Exécution interrompue avant la fin : le test fautif et les tests non exécutés sont marqués, les
   * autres gardent leur résultat. `ok` est alors toujours faux.
   */
  interrupted?: { reason: InterruptReason; message: string };
  /** Erreur globale, avant tout test : délai dépassé, erreur fatale (syntaxe, bootstrap…) ou erreur interne. */
  error?: { kind: 'timeout' | 'fatal' | 'internal' | 'limit'; message: string };
  /** Avertissements non bloquants (sortie tronquée…). */
  warnings?: string[];
  /** Sortie texte de PHPUnit, pour le débogage. */
  output: string;
}

export function runPhpUnit(run: PhpTestRun): Promise<PhpRunResult>;

/** Analyse un rapport JUnit XML produit par PHPUnit. Exporté pour les tests. */
export function parseJUnit(xml: string): TestCaseResult[];
