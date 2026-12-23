export type TestStatus = 'passed' | 'failed' | 'error' | 'skipped';
export type InterruptReason = 'timeout' | 'memory' | 'crash' | 'exit';

export interface TestCaseResult {
  /** Nom de la méthode de test, par exemple `doubleDeDeux`. */
  name: string;
  /** Classe de test, par exemple `CalcTest`. */
  className: string;
  /** Nom d'affichage (@DisplayName), s'il diffère de la méthode. */
  label?: string;
  status: TestStatus;
  /** Message d'échec (assertion, ou exception avec son emplacement). */
  message?: string;
  /** Ce que le code a affiché pendant ce test (4 000 caractères au plus). */
  printed?: string;
  /** Présent si la JVM s'est arrêtée pendant ce test, ou `not-run` s'il n'a pas pu être exécuté ensuite. */
  interrupted?: InterruptReason | 'not-run';
}

export interface JavaExecution {
  /** Sortie standard (le canal signé du lanceur, et ce que le code de l'apprenant y écrirait directement). */
  stdout: string;
  code: number | null;
  /** Signal qui a tué la JVM (hors délai dépassé). */
  signal: string | null;
  timedOut: boolean;
  /** La JVM n'a pas pu démarrer. */
  error?: string;
}

export interface JavaExecutor {
  /** Écrit les fichiers sous un dossier de travail neuf, lance le lanceur avec `stdin`, et tue la JVM au délai. */
  exec(run: { files: Record<string, string>; stdin: string; timeoutMs: number }): Promise<JavaExecution>;
}

export interface JavaTestRun {
  /** Code de l'apprenant et tests (`src/…`, `tests/…`). Clé = chemin relatif, sans paquetage Java. */
  files: Record<string, string>;
  /** Délai maximal en millisecondes (8000 par défaut), hors démarrage de la JVM. */
  timeoutMs?: number;
  /** JVM locale par défaut. */
  executor?: JavaExecutor;
}

export interface JavaRunResult {
  ok: boolean;
  tests: TestCaseResult[];
  durationMs: number;
  interrupted?: { reason: InterruptReason; message: string };
  error?: { kind: 'timeout' | 'fatal' | 'internal'; message: string };
  /** Erreurs de compilation (20 au plus), en plus du message de la première dans `error`. */
  compileErrors?: { file: string; line: number; message: string }[];
  /** Ce que le code de l'apprenant a affiché (64 Kio au plus). */
  output: string;
}

export function runJavaTests(run: JavaTestRun): Promise<JavaRunResult>;
export function localExecutor(options?: { java?: string; javac?: string }): JavaExecutor;
export function translateMessage(message: string): string;
export function readChannel(stdout: string, finalSecret: string, progressSecret: string): unknown;
export function translateCompileMessage(message: string): string;

/** Ce dont l'exécuteur de production a besoin d'une sandbox Vercel (sous-ensemble de `Sandbox` du SDK). */
export interface JavaSandbox {
  writeFiles(files: { path: string; content: string | Uint8Array; mode?: number }[], opts?: { signal?: AbortSignal }): Promise<unknown>;
  runCommand(params: {
    cmd: string;
    args: string[];
    sudo?: boolean;
    stdin?: import('node:stream').Readable;
    timeoutMs?: number;
    signal?: AbortSignal;
  }): Promise<{ exitCode: number | null; stdout(): Promise<string> }>;
}

/** Exécuteur de production : sandbox Vercel où sandbox/install.sh a installé le correcteur. */
export function sandboxExecutor(options: { withSandbox: <T>(fn: (sbx: JavaSandbox) => Promise<T>) => Promise<T> }): JavaExecutor;
/** Fichiers à déposer dans une sandbox avant `bash <INSTALL_DIR>/install.sh <INSTALL_DIR>`. */
export function sandboxInstallFiles(): Promise<{ path: string; content: string | Uint8Array; mode?: number }[]>;
export const INSTALL_DIR: string;
/** Sortie de sandbox/run.sh : ce que la JVM a écrit, puis « @@LUEXIT <code> <délai dépassé> ». */
export function parseRunOutput(text: string): JavaExecution | undefined;
