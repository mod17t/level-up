import { localExecutor } from './local.js';
import { harnessFiles } from './sandbox.js';
import { explainSanitizer, explainUndefined, parseCompilerOutput } from './messages.js';

export { localExecutor };
export { sandboxExecutor, sandboxInstallFiles, INSTALL_DIR } from './sandbox.js';
export { explainSanitizer, explainUndefined, parseCompilerOutput, translateCompileMessage } from './messages.js';

/** Longueur maximale de ce que le code affiche pendant un test. */
const PRINTED_CHARS = 4000;
const SIGNALS = { 4: 'SIGILL', 5: 'SIGTRAP', 6: 'SIGABRT', 7: 'SIGBUS', 8: 'SIGFPE', 9: 'SIGKILL', 11: 'SIGSEGV', 15: 'SIGTERM', 24: 'SIGXCPU', 25: 'SIGXFSZ' };

const timeoutMessage = (ms) => `Ton code a dépassé le temps maximal de ${ms / 1000} s : boucle infinie, ou traitement trop lent pour ce volume de données.`;
const MEMORY_MESSAGE = 'Mémoire épuisée pendant ce test : plus de 256 Mo utilisés (allocation dans une boucle sans fin, ou blocs jamais libérés).';

/** Enregistrements du lanceur : « nom longueur\n<octets>\n ». Rend undefined si la suite n'est pas complète. */
export function readRecords(buffer) {
  const records = [];
  let i = 0;
  while (i < buffer.length) {
    const end = buffer.indexOf(10, i);
    if (end === -1) return undefined;
    const m = buffer.toString('latin1', i, end).match(/^([a-z-]+) (\d+)$/);
    if (!m) return undefined;
    const size = Number(m[2]);
    if (end + 1 + size >= buffer.length) return undefined;
    records.push({ name: m[1], data: buffer.subarray(end + 1, end + 1 + size) });
    i = end + 2 + size;
    if (m[1] === 'fin') return records;
  }
  return undefined;
}

const numbers = (data) => data.toString().split(' ').map(Number);

/** Signal qui a arrêté un test sans contrôle de mémoire (code en assembleur, ou contrôles désactivés). */
function signalFault(signal) {
  switch (SIGNALS[signal]) {
    case 'SIGSEGV':
    case 'SIGBUS':
      return { kind: 'segfault', message: 'Accès interdit : ton code utilise une adresse qui ne lui appartient pas (erreur de segmentation).' };
    case 'SIGFPE':
      return { kind: 'division', message: 'Division entière par zéro, ou quotient trop grand.' };
    case 'SIGABRT':
      return { kind: 'abort', message: 'Ton code a appelé abort (un assert faux, le plus souvent).' };
    case 'SIGILL':
      return { kind: 'illegal', message: 'Instruction invalide : le processeur a rencontré des octets qui ne sont pas une instruction.' };
    default:
      return { kind: 'signal', message: `Ton code a été arrêté par le signal ${SIGNALS[signal] ?? signal}.` };
  }
}

/** Résultat d'un test, d'après ce que le lanceur en rapporte. */
function readTest(file, name, parts, timeoutMs) {
  const test = { className: file.replace(/^.*\//, '').replace(/\.c$/, ''), name };
  if (parts['pas-joue'])
    return { ...test, status: 'error', message: "Ce test n'a pas pu être exécuté : le temps maximal était écoulé.", interrupted: 'not-run' };
  const [code, signal, late, memory] = numbers(parts['fin-test']);
  let printed = (parts.sortie ?? Buffer.alloc(0)).toString();
  const done = (result) => ({
    ...test,
    ...result,
    ...(printed ? { printed: printed.slice(0, PRINTED_CHARS) } : {}),
  });
  if (late)
    return done({
      status: 'error',
      message: `Ce test n'a pas fini dans le temps imparti (${timeoutMs / 1000} s pour l'ensemble des tests) : boucle infinie, ou traitement trop lent pour ce volume de données.`,
      interrupted: 'timeout',
    });
  if (memory) return done({ status: 'error', message: MEMORY_MESSAGE, interrupted: 'memory' });
  // Appel du haut de la pile sans fichier (assembleur) : on y remet la ligne trouvée par le lanceur.
  const line = (parts.ligne ?? Buffer.alloc(0)).toString().match(/^\S+:\d+/)?.[0];
  const raw = (parts.rapport ?? Buffer.alloc(0)).toString();
  const report = line ? raw.replace(/^(\s*#0 0x[0-9a-f]+) .*$/m, `$1 in fonction ${line}`) : raw;
  if (parts.verdict && !signal && code === 0) {
    const end = parts.verdict.indexOf(10);
    const word = parts.verdict.toString('latin1', 0, end);
    if (word === 'ok') return done({ status: 'passed' });
    if (word === 'echec') {
      const [message = '', expected = '', actual = ''] = parts.verdict.toString('utf8', end + 1).split('\0');
      return done({ status: 'failed', message, expected, actual });
    }
    if (word === 'fuite') {
      const fault = explainSanitizer(report) ?? { kind: 'leak', message: 'Fuite de mémoire : un bloc obtenu par malloc n’est jamais libéré.' };
      return done({ status: 'error', message: fault.message, fault: fault.kind });
    }
  }
  const undefinedBehaviour = !report && code === 1 ? explainUndefined(printed) : undefined;
  const fault = explainSanitizer(report) ?? undefinedBehaviour ?? (signal ? signalFault(signal) : undefined);
  if (undefinedBehaviour) printed = undefinedBehaviour.printed;
  if (fault?.kind === 'stack') return done({ status: 'error', message: fault.message, interrupted: 'stack' });
  if (fault) return done({ status: 'error', message: fault.message, fault: fault.kind });
  return done({ status: 'error', message: `Ton code a arrêté le programme pendant ce test (exit, code ${code}).`, interrupted: 'exit' });
}

const describeError = (e) => `Erreur de compilation${e.file ? ` dans ${e.file}, ligne ${e.line}` : ''} : ${e.message}`;

/** Compile les fichiers puis les exécute ; rend les enregistrements du lanceur, ou l'erreur qui a tout arrêté. */
async function launch({ files, options, timeoutMs, executor }) {
  let records;
  try {
    records = readRecords(await executor.exec({ files, options, timeoutMs }));
  } catch (e) {
    return { error: { kind: 'internal', message: String(e?.message ?? e) } };
  }
  if (!records) return { error: { kind: 'internal', message: "Le correcteur C n'a pas répondu jusqu'au bout." } };
  const get = (name) => records.find((r) => r.name === name)?.data;
  const failure = get('panne');
  if (failure) return { error: { kind: 'internal', message: failure.toString() } };
  const [code, signal, late] = numbers(get('compilation'));
  const diagnostics = get('diagnostics').toString();
  const { errors, warnings } = parseCompilerOutput(diagnostics);
  if (code !== 0 || signal || late) {
    if (late) return { error: { kind: 'fatal', message: 'La compilation n’a pas fini dans le temps imparti.' } };
    const first = errors[0];
    if (!first) {
      // gcc n'a rien reproché au code : sa dernière phrase, ou une panne de la machine (jamais une faute de l'apprenant).
      const last =
        diagnostics
          .trim()
          .split('\n')
          .find((l) => /error/i.test(l)) ?? '';
      if (code === 127 || code === 126 || /temporarily unavailable|cannot execute|Cannot allocate memory/.test(diagnostics))
        return { error: { kind: 'internal', message: `gcc n'a pas pu travailler (code ${code}) : ${last.slice(0, 300)}` } };
      return { error: { kind: 'fatal', message: `Erreur de compilation${last ? ` : ${last.slice(0, 300)}` : '.'}` }, compileErrors: [], warnings };
    }
    return { error: { kind: 'fatal', message: describeError(first) }, compileErrors: errors, warnings };
  }
  return { records, warnings };
}

/**
 * Compile le code de l'apprenant avec les tests, puis exécute chaque test dans son propre processus.
 * @param {import('./index.d.ts').CTestRun} run
 */
export async function runCTests({ files, timeoutMs = 8000, sanitize = true, leaks = true, executor = localExecutor() }) {
  const started = performance.now();
  const elapsed = () => Math.round(performance.now() - started);
  const options = sanitize ? (leaks ? 'mf' : 'm') : 'x';
  const run = await launch({ files: { ...files, ...(await harnessFiles()) }, options, timeoutMs, executor });
  const warnings = run.warnings ?? [];
  if (run.error)
    return { ok: false, tests: [], durationMs: elapsed(), warnings, error: run.error, ...(run.compileErrors ? { compileErrors: run.compileErrors } : {}) };

  const before = run.records.find((r) => r.name === 'avant');
  if (before) {
    const [, , late] = numbers(before.data);
    const error = late
      ? { kind: 'timeout', message: timeoutMessage(timeoutMs) }
      : { kind: 'fatal', message: 'Ton code a arrêté le programme avant le premier test.' };
    return { ok: false, tests: [], durationMs: elapsed(), warnings, error };
  }

  const tests = [];
  let current;
  const close = () => {
    if (current) tests.push(readTest(current.file, current.name, current.parts, timeoutMs));
  };
  for (const r of run.records) {
    if (r.name === 'test') {
      close();
      const [file = '', name = ''] = r.data.toString().split('\t');
      current = { file, name, parts: {} };
    } else if (r.name === 'fin') close();
    else if (current) current.parts[r.name] ??= r.data;
  }
  if (tests.length === 0)
    return {
      ok: false,
      tests,
      durationMs: elapsed(),
      warnings,
      error: { kind: 'fatal', message: 'Aucun test trouvé : un fichier de tests déclare ses tests avec TEST(nom, "libellé").' },
    };
  const result = { ok: tests.every((t) => t.status === 'passed'), tests, durationMs: elapsed(), warnings };
  const stopped = tests.find((t) => t.interrupted === 'timeout') ?? tests.find((t) => t.interrupted && t.interrupted !== 'not-run');
  if (stopped) {
    const reason = stopped.interrupted;
    const head = reason === 'timeout' ? timeoutMessage(timeoutMs) : stopped.message;
    const tail = tests.some((t) => t.interrupted === 'not-run')
      ? "Les tests qui ont fini avant l'arrêt sont détaillés ci-dessous ; les suivants n'ont pas pu être exécutés."
      : 'Chaque test tourne à part : les résultats des autres sont détaillés ci-dessous.';
    result.interrupted = { reason, message: `${head} ${tail}` };
  }
  return result;
}

/** Compile et exécute un programme complet (avec son main) : sert à vérifier la sortie des extraits à prédire. */
export async function runCProgram({ files, timeoutMs = 8000, executor = localExecutor() }) {
  const run = await launch({ files, options: 'pmf', timeoutMs, executor });
  if (run.error) return { output: '', error: run.error };
  const [code, signal, late, memory] = numbers(run.records.find((r) => r.name === 'programme').data);
  const output = run.records.find((r) => r.name === 'sortie').data.toString();
  if (late) return { output, error: { kind: 'timeout', message: timeoutMessage(timeoutMs) } };
  if (memory || signal) return { output, error: { kind: 'fatal', message: memory ? MEMORY_MESSAGE : signalFault(signal).message } };
  if (code !== 0)
    return {
      output,
      error: {
        kind: 'fatal',
        message: explainUndefined(output)?.message ?? `le programme se termine avec le code ${code} (erreur de mémoire, fuite, ou main qui ne rend pas 0)`,
      },
    };
  return { output };
}
