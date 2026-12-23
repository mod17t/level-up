// Exécuteur de production : une sandbox Vercel (réseau coupé) où le correcteur C a été installé par sandbox/install.sh
// avant la création de l'instantané. Le code de l'apprenant y tourne sous l'utilisateur sans droits `luc`.
// Ce module ne dépend pas du SDK : l'appelant fournit la sandbox.
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { HARNESS_FILES, RUNNER_SOURCE, safeRelative } from './local.js';

/** Dossier où l'instantané reçoit les fichiers d'installation (effacé par install.sh). */
export const INSTALL_DIR = '/vercel/c-install';
const RUNS_DIR = '/vercel/c-runs';
const FILES_TIMEOUT_MS = 10_000;
/** En plus du délai des tests : la compilation (20 s au plus, voir lanceur.c) et le service. */
const COMMAND_MARGIN_MS = 30_000;

/** Les fichiers à déposer dans une sandbox avant de lancer `bash <INSTALL_DIR>/install.sh <INSTALL_DIR>`. */
export async function sandboxInstallFiles() {
  const [harnessSources, runner, run, install] = await Promise.all([
    harnessFiles(),
    readFile(RUNNER_SOURCE, 'utf8'),
    readFile(new URL('../sandbox/run.sh', import.meta.url), 'utf8'),
    readFile(new URL('../sandbox/install.sh', import.meta.url), 'utf8'),
  ]);
  return [
    { path: `${INSTALL_DIR}/lanceur.c`, content: runner },
    { path: `${INSTALL_DIR}/run.sh`, content: run, mode: 0o755 },
    { path: `${INSTALL_DIR}/install.sh`, content: install, mode: 0o755 },
    // Pour la correction d'essai de fin d'installation.
    ...Object.entries(harnessSources).map(([name, content]) => ({ path: `${INSTALL_DIR}/${name}`, content })),
  ];
}

/** Lit les deux fichiers du testeur : ils partent avec chaque correction, l'instantané n'en garde pas de copie. */
let harness;
export async function harnessFiles() {
  harness ??= Object.fromEntries(await Promise.all(Object.entries(HARNESS_FILES).map(async ([name, path]) => [name, await readFile(path, 'utf8')])));
  return harness;
}

/**
 * @param {{ withSandbox: <T>(fn: (sbx: import('./index.d.ts').CSandbox) => Promise<T>) => Promise<T> }} options
 * @returns {import('./index.d.ts').CExecutor}
 */
export function sandboxExecutor({ withSandbox }) {
  return {
    exec({ files, options, timeoutMs }) {
      const ms = Math.max(1, Math.min(600_000, Math.round(timeoutMs)));
      return withSandbox(async (sbx) => {
        const id = randomUUID();
        const entries = Object.entries(files).map(([path, content]) => ({ path: `${RUNS_DIR}/${id}/src/${safeRelative(path)}`, content }));
        await sbx.writeFiles(entries, { signal: AbortSignal.timeout(FILES_TIMEOUT_MS) });
        const cmd = await sbx.runCommand({
          cmd: '/opt/level-up-c/run.sh',
          args: [id, String(ms), options],
          sudo: true,
          timeoutMs: ms + COMMAND_MARGIN_MS,
          signal: AbortSignal.timeout(ms + COMMAND_MARGIN_MS + 5_000),
        });
        // Sortie en base64 : l'API rend du texte, et le code de l'apprenant peut afficher n'importe quels octets.
        return Buffer.from((await cmd.stdout()).replace(/\s+/g, ''), 'base64');
      });
    },
  };
}
