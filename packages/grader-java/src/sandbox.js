// Exécuteur de production : une sandbox Vercel (réseau coupé) où le correcteur Java a été installé par
// sandbox/install.sh avant la création de l'instantané. Le code de l'apprenant y tourne sous l'utilisateur sans
// droits `lujava` (voir sandbox/run.sh). Ce module ne dépend pas du SDK : l'appelant fournit la sandbox.
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { normalize } from 'node:path';
import { Readable } from 'node:stream';
import { JUNIT_JAR, RUNNER_SOURCE } from './local.js';

const RUN_SCRIPT = new URL('../sandbox/run.sh', import.meta.url);
const INSTALL_SCRIPT = new URL('../sandbox/install.sh', import.meta.url);

/** Dossier où l'instantané reçoit les fichiers d'installation (effacé par install.sh). */
export const INSTALL_DIR = '/vercel/java-install';
const RUNS_DIR = '/vercel/java-runs';
/** Délais des appels au service, en plus du délai de la JVM. */
const FILES_TIMEOUT_MS = 10_000;
const COMMAND_MARGIN_MS = 15_000;

const SIGNALS = { 6: 'SIGABRT', 9: 'SIGKILL', 11: 'SIGSEGV', 15: 'SIGTERM', 25: 'SIGXFSZ' };

/** Les fichiers à déposer dans une sandbox avant de lancer `bash <INSTALL_DIR>/install.sh <INSTALL_DIR>`. */
export async function sandboxInstallFiles() {
  const [jar, sha, runner, run, install] = await Promise.all([
    readFile(JUNIT_JAR),
    readFile(`${JUNIT_JAR}.sha256`, 'utf8'),
    readFile(RUNNER_SOURCE, 'utf8'),
    readFile(RUN_SCRIPT, 'utf8'),
    readFile(INSTALL_SCRIPT, 'utf8'),
  ]);
  return [
    { path: `${INSTALL_DIR}/junit.jar`, content: new Uint8Array(jar) },
    { path: `${INSTALL_DIR}/junit.jar.sha256`, content: sha },
    { path: `${INSTALL_DIR}/LevelUpRunner.java`, content: runner },
    { path: `${INSTALL_DIR}/run.sh`, content: run, mode: 0o755 },
    { path: `${INSTALL_DIR}/install.sh`, content: install, mode: 0o755 },
  ];
}

function safeRelative(path) {
  const clean = normalize(path);
  if (clean.startsWith('..') || clean.startsWith('/') || clean.includes('\0')) throw new Error(`Chemin refusé : ${path}`);
  return clean;
}

/**
 * Sortie de run.sh : ce que la JVM a écrit, puis « @@LUEXIT <code> <0|1> ». Seule la dernière ligne de ce
 * format compte (le code de l'apprenant peut en écrire une fausse avant). Exporté pour les tests.
 */
export function parseRunOutput(text) {
  const m = text.match(/\n@@LUEXIT (\d+) ([01])\n?$/);
  if (!m) return undefined;
  const code = Number(m[1]);
  const timedOut = m[2] === '1';
  return {
    stdout: text.slice(0, m.index),
    code: timedOut ? null : code,
    signal: !timedOut && code > 128 ? (SIGNALS[code - 128] ?? `signal ${code - 128}`) : null,
    timedOut,
  };
}

/**
 * @param {{ withSandbox: <T>(fn: (sbx: import('./index.d.ts').JavaSandbox) => Promise<T>) => Promise<T> }} options
 * @returns {import('./index.d.ts').JavaExecutor}
 */
export function sandboxExecutor({ withSandbox }) {
  return {
    exec({ files, stdin, timeoutMs }) {
      const ms = Math.max(1, Math.min(600_000, Math.round(timeoutMs)));
      return withSandbox(async (sbx) => {
        const id = randomUUID();
        const dir = `${RUNS_DIR}/${id}`;
        const entries = Object.entries(files).map(([path, content]) => ({ path: `${dir}/src/${safeRelative(path)}`, content }));
        await sbx.writeFiles(entries, { signal: AbortSignal.timeout(FILES_TIMEOUT_MS) });
        // Les secrets passent par l'entrée standard : jamais sur le disque de la sandbox.
        const cmd = await sbx.runCommand({
          cmd: '/opt/level-up-java/run.sh',
          args: [id, String(ms)],
          sudo: true,
          stdin: Readable.from([stdin]),
          timeoutMs: ms + COMMAND_MARGIN_MS,
          signal: AbortSignal.timeout(ms + COMMAND_MARGIN_MS + 5_000),
        });
        const parsed = parseRunOutput(await cmd.stdout());
        // Sans la dernière ligne, run.sh n'est pas allé au bout (sandbox arrêtée, correcteur absent) : panne, pas
        // une erreur de l'apprenant.
        if (!parsed) throw new Error(`Le correcteur Java de la sandbox n'a pas répondu (code ${cmd.exitCode}).`);
        return parsed;
      });
    },
  };
}
