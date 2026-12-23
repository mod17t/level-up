export type TestStatus = 'passed' | 'failed' | 'error';
export type InterruptReason = 'timeout' | 'memory' | 'stack' | 'exit';

export interface TestCaseResult {
  /** Nom donné à TEST(…), par exemple `double_de_deux`. */
  name: string;
  /** Fichier de tests sans extension, par exemple `test_bits`. */
  className: string;
  status: TestStatus;
  /** Message du contrôle qui a échoué, ou ce qui a arrêté le test. */
  message?: string;
  /** Contrôle échoué : valeurs attendue et obtenue, déjà mises en forme. */
  expected?: string;
  actual?: string;
  /** Ce que le code a affiché pendant ce test (4 000 caractères au plus). */
  printed?: string;
  /** Faute détectée (débordement, bloc déjà libéré, fuite, comportement indéfini, signal…). */
  fault?: string;
  /** Présent si le test a été arrêté, ou `not-run` s'il n'a pas pu être exécuté. */
  interrupted?: InterruptReason | 'not-run';
}

export interface CDiagnostic {
  /** Fichier concerné ; vide pour une erreur de l'éditeur de liens. */
  file: string;
  line: number;
  message: string;
}

export interface CExecutor {
  /** Compile et exécute dans un dossier de travail neuf ; rend la sortie brute du lanceur (runner/lanceur.c). */
  exec(run: { files: Record<string, string>; options: string; timeoutMs: number }): Promise<Buffer>;
}

export interface CTestRun {
  /** Sources par chemin relatif : code de l'apprenant (`bits.c`, `somme.s`), en-têtes, tests (`tests/test_bits.c`). */
  files: Record<string, string>;
  /** Délai maximal en millisecondes pour l'ensemble des tests (8000 par défaut), hors compilation. */
  timeoutMs?: number;
  /** Contrôles de mémoire et de comportement indéfini (ASan, UBSan). Vrai par défaut. */
  sanitize?: boolean;
  /** Un bloc jamais libéré fait échouer le test. Vrai par défaut. */
  leaks?: boolean;
  executor?: CExecutor;
}

export interface CRunResult {
  ok: boolean;
  tests: TestCaseResult[];
  durationMs: number;
  /** Avertissements de gcc (20 au plus). */
  warnings: CDiagnostic[];
  interrupted?: { reason: InterruptReason; message: string };
  error?: { kind: 'timeout' | 'fatal' | 'internal'; message: string };
  /** Erreurs de compilation (20 au plus), en plus de la première, reprise dans `error`. */
  compileErrors?: CDiagnostic[];
}

export function runCTests(run: CTestRun): Promise<CRunResult>;
export function runCProgram(run: { files: Record<string, string>; timeoutMs?: number; executor?: CExecutor }): Promise<{
  output: string;
  error?: { kind: 'timeout' | 'fatal' | 'internal'; message: string };
}>;
export function localExecutor(): CExecutor;
export function readRecords(buffer: Buffer): { name: string; data: Buffer }[] | undefined;
export function parseCompilerOutput(text: string): { errors: CDiagnostic[]; warnings: CDiagnostic[] };
export function translateCompileMessage(message: string): string;
export function explainSanitizer(report: string): { kind: string; message: string } | undefined;
export function explainUndefined(printed: string): { kind: string; message: string; printed: string } | undefined;

/** Ce dont l'exécuteur de production a besoin d'une sandbox Vercel (sous-ensemble de `Sandbox` du SDK). */
export interface CSandbox {
  writeFiles(files: { path: string; content: string | Uint8Array; mode?: number }[], opts?: { signal?: AbortSignal }): Promise<unknown>;
  runCommand(params: {
    cmd: string;
    args: string[];
    sudo?: boolean;
    timeoutMs?: number;
    signal?: AbortSignal;
  }): Promise<{ exitCode: number | null; stdout(): Promise<string> }>;
}

/** Exécuteur de production : sandbox Vercel où sandbox/install.sh a installé le correcteur. */
export function sandboxExecutor(options: { withSandbox: <T>(fn: (sbx: CSandbox) => Promise<T>) => Promise<T> }): CExecutor;
/** Fichiers à déposer dans une sandbox avant `bash <INSTALL_DIR>/install.sh <INSTALL_DIR>`. */
export function sandboxInstallFiles(): Promise<{ path: string; content: string | Uint8Array; mode?: number }[]>;
export const INSTALL_DIR: string;
