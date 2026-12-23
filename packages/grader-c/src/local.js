// Exécuteur local : gcc de la machine (développement, vérification du contenu, CI). En production, le correcteur passe
// par une sandbox Vercel (voir sandbox.js), avec le même lanceur.
import { execFileSync, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, mkdirSync, readFileSync, renameSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

export const RUNNER_SOURCE = fileURLToPath(new URL('../runner/lanceur.c', import.meta.url));
export const HARNESS_FILES = {
  'epreuve.h': fileURLToPath(new URL('../runner/epreuve.h', import.meta.url)),
  'epreuve.c': fileURLToPath(new URL('../runner/epreuve.c', import.meta.url)),
};

let runner;
/** Compile le lanceur une fois par machine, dans un dossier propre à sa source. */
function compiledRunner() {
  if (runner) return runner;
  if (!existsSync('/usr/bin/gcc')) throw new Error('gcc introuvable : installe gcc (paquet build-essential) sous Linux x86-64.');
  const source = readFileSync(RUNNER_SOURCE);
  const dir = join(tmpdir(), `level-up-c-runner-${process.getuid?.() ?? 0}-${createHash('sha256').update(source).digest('hex').slice(0, 16)}`);
  const target = join(dir, 'lanceur');
  if (!existsSync(target)) {
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    chmodSync(dir, 0o700);
    // Renommé à la fin : deux processus qui compilent en même temps ne lancent jamais un fichier incomplet.
    const draft = join(dir, `lanceur-${process.pid}`);
    execFileSync('/usr/bin/gcc', ['-std=gnu17', '-O2', '-o', draft, RUNNER_SOURCE], { env: { PATH: '/usr/bin:/bin' }, stdio: 'pipe' });
    renameSync(draft, target);
  }
  runner = target;
  return target;
}

/** Un chemin relatif sans « .. » ni chemin absolu : les fichiers restent dans le dossier de travail. */
export function safeRelative(path) {
  const clean = normalize(path);
  if (clean.startsWith('..') || clean.startsWith('/') || clean.includes('\0')) throw new Error(`Chemin refusé : ${path}`);
  return clean;
}

/** @returns {import('./index.d.ts').CExecutor} */
export function localExecutor() {
  return {
    async exec({ files, options, timeoutMs }) {
      const command = compiledRunner();
      const work = await mkdtemp(join(tmpdir(), 'level-up-c-'));
      try {
        for (const dir of ['src', 'bin', 'tmp', 'exec', 'rapports']) await mkdir(join(work, dir));
        for (const [path, content] of Object.entries(files)) {
          const target = join(work, 'src', safeRelative(path));
          await mkdir(dirname(target), { recursive: true });
          await writeFile(target, content);
        }
        return await new Promise((resolve, reject) => {
          // Ni variable d'environnement du serveur, ni entrée standard.
          const child = spawn(command, [work, String(Math.max(1, Math.round(timeoutMs))), options, '-'], {
            cwd: work,
            env: {},
            stdio: ['ignore', 'pipe', 'ignore'],
          });
          const chunks = [];
          child.stdout.on('data', (c) => chunks.push(c));
          // Le lanceur tient lui-même le délai ; ceci n'arrive que s'il se bloque.
          const timer = setTimeout(() => child.kill('SIGKILL'), timeoutMs + 30_000);
          child.once('error', (e) => {
            clearTimeout(timer);
            reject(e);
          });
          child.once('close', () => {
            clearTimeout(timer);
            resolve(Buffer.concat(chunks));
          });
        });
      } finally {
        await rm(work, { recursive: true, force: true });
      }
    },
  };
}
