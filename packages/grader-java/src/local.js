// Exécuteur local : la JVM de la machine (développement, vérification du contenu, CI). En production, le correcteur
// passe par une sandbox Vercel (voir apps/web), avec le même lanceur et la même archive JUnit.
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

export const JUNIT_JAR = fileURLToPath(new URL('../assets/junit-platform-console-standalone-1.13.4.jar', import.meta.url));
export const RUNNER_SOURCE = fileURLToPath(new URL('../runner/LevelUpRunner.java', import.meta.url));

/** Options de la JVM : tas plafonné, démarrage rapide (un seul cœur de compilation à la volée). */
export const JVM_OPTIONS = ['-Xmx256m', '-Xss8m', '-XX:+UseSerialGC', '-XX:TieredStopAtLevel=1', '-XX:-UsePerfData', '-Dfile.encoding=UTF-8'];

const sha256 = (path) => createHash('sha256').update(readFileSync(path)).digest('hex');

/** Chemin de `name` dans le PATH, ou dans JAVA_HOME/bin. */
function findTool(name) {
  const home = process.env.JAVA_HOME;
  if (home && existsSync(join(home, 'bin', name))) return join(home, 'bin', name);
  for (const dir of (process.env.PATH ?? '').split(delimiter)) {
    if (dir && existsSync(join(dir, name))) return join(dir, name);
  }
  throw new Error(`${name} introuvable : installe un JDK 21 (ou règle JAVA_HOME).`);
}

let runnerDir;
/** Compile le lanceur une fois par processus, dans un dossier propre à sa source et à l'archive JUnit. */
function compiledRunner(javac) {
  if (runnerDir) return runnerDir;
  const expected = readFileSync(`${JUNIT_JAR}.sha256`, 'utf8').trim();
  const actual = sha256(JUNIT_JAR);
  if (actual !== expected) throw new Error(`Archive JUnit inattendue (${actual}).`);
  const dir = join(tmpdir(), `level-up-java-runner-${sha256(RUNNER_SOURCE).slice(0, 16)}`);
  if (!existsSync(join(dir, 'LevelUpRunner.class'))) {
    execFileSync(javac, ['--release', '21', '-encoding', 'UTF-8', '-d', dir, '-cp', JUNIT_JAR, RUNNER_SOURCE], { env: {}, stdio: 'pipe' });
  }
  runnerDir = dir;
  return dir;
}

/** Un chemin relatif sans « .. » ni chemin absolu : les fichiers restent dans le dossier de travail. */
function safeRelative(path) {
  const clean = normalize(path);
  if (clean.startsWith('..') || clean.startsWith('/') || clean.includes('\0')) throw new Error(`Chemin refusé : ${path}`);
  return clean;
}

/**
 * @param {{ java?: string, javac?: string }} [options]
 * @returns {import('./index.d.ts').JavaExecutor}
 */
export function localExecutor(options = {}) {
  let tools;
  const resolve = () => (tools ??= { java: options.java ?? findTool('java'), javac: options.javac ?? findTool('javac') });
  return {
    async exec({ files, stdin, timeoutMs }) {
      const { java, javac } = resolve();
      const runner = compiledRunner(javac);
      const work = await mkdtemp(join(tmpdir(), 'level-up-java-'));
      try {
        for (const [path, content] of Object.entries(files)) {
          const target = join(work, 'src', safeRelative(path));
          await mkdir(dirname(target), { recursive: true });
          await writeFile(target, content);
        }
        return await new Promise((resolvePromise) => {
          const child = spawn(java, [...JVM_OPTIONS, '-cp', `${JUNIT_JAR}${delimiter}${runner}`, 'LevelUpRunner', join(work, 'src'), join(work, 'out')], {
            cwd: work,
            // Ni les variables du serveur (secrets), ni JAVA_TOOL_OPTIONS.
            env: {},
            stdio: ['pipe', 'pipe', 'ignore'],
          });
          let stdout = '';
          let bytes = 0;
          child.stdout.setEncoding('utf8');
          child.stdout.on('data', (chunk) => {
            bytes += Buffer.byteLength(chunk);
            if (bytes <= 4 * 1024 * 1024) stdout += chunk;
          });
          let timedOut = false;
          const timer = setTimeout(
            () => {
              timedOut = true;
              child.kill('SIGKILL');
            },
            Math.max(0, timeoutMs),
          );
          child.once('error', (e) => {
            clearTimeout(timer);
            resolvePromise({ stdout, code: null, signal: null, timedOut, error: String(e) });
          });
          child.once('close', (code, signal) => {
            clearTimeout(timer);
            resolvePromise({ stdout, code, signal: timedOut ? null : signal, timedOut });
          });
          child.stdin.on('error', () => undefined);
          child.stdin.end(stdin);
        });
      } finally {
        await rm(work, { recursive: true, force: true });
      }
    },
  };
}
