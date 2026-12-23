import { fork } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

// Chaque exécution tourne dans son propre processus (host.js), qui compile python.wasm et héberge le thread de
// travail (worker.js). Avec des threads dans le processus du serveur, l'arrêt de l'un pendant qu'un autre démarrait
// a fait planter tout le processus sous Node 24. Un processus par exécution ne partage rien avec les autres, et un
// plantage n'emporte que lui : l'exécution est alors relancée une fois.

const WORKER_URL = new URL('./worker.js', import.meta.url);
const HOST_PATH = fileURLToPath(new URL('./host.js', import.meta.url));
const RUNNER_URL = new URL('./runner.py', import.meta.url);
// Chemin écrit en toutes lettres : l'adaptateur Vercel trace ainsi le fichier pour le déployer.
const WASM_URL = new URL('../node_modules/@antonz/python-wasi/dist/python.wasm', import.meta.url);
/** Empreinte de python.wasm (CPython 3.12.0, VMware Labs) : un fichier modifié n'est jamais exécuté. */
const WASM_SHA256 = 'e5dc5a398b07b54ea8fdb503bf68fb583d533f10ec3f930963e02b9505f7a763';

/** Mémoire WebAssembly maximale de l'interpréteur : au-delà, Python lève MemoryError. */
export const MAX_MEMORY_BYTES = 256 * 1024 * 1024;

const LIMIT_MESSAGES = {
  memory: 'Ton code a dépassé la mémoire autorisée.',
  stack:
    "Récursion trop profonde : la pile d'appels de l'interpréteur est épuisée. Celle du correcteur est plus petite que celle de Python sur ton ordinateur, surtout quand l'appel récursif passe par un générateur, par une fonction comme sum, max ou sorted, ou par un décorateur comme functools.cache.",
  disk: 'Ton code a écrit trop de données dans des fichiers (32 Mo au maximum).',
  output: 'Ton code a affiché trop de texte : la sortie a été tronquée.',
};

const leb = (bytes, pos) => {
  let value = 0;
  let shift = 0;
  let byte;
  do {
    byte = bytes[pos++];
    value += (byte & 0x7f) * 2 ** shift;
    shift += 7;
  } while (byte & 0x80);
  return [value, pos];
};
const encodeLeb = (value) => {
  const out = [];
  do {
    let byte = value & 0x7f;
    value = Math.floor(value / 128);
    if (value > 0) byte |= 0x80;
    out.push(byte);
  } while (value > 0);
  return out;
};

/**
 * Donne un maximum à la mémoire déclarée par le module (section 5). Sans maximum, l'instruction memory.grow
 * de WebAssembly peut prendre plusieurs gigaoctets au serveur, hors de toute limite du thread.
 * Exporté pour les tests.
 */
export function capMemorySection(bytes, maxBytes) {
  const maxPages = Math.floor(maxBytes / 65536);
  let pos = 8;
  while (pos < bytes.length) {
    const start = pos;
    const id = bytes[pos++];
    let size;
    [size, pos] = leb(bytes, pos);
    if (id === 5) {
      let p = pos;
      let count;
      [count, p] = leb(bytes, p);
      if (count !== 1) throw new Error(`python.wasm : ${count} mémoires déclarées`);
      const flags = bytes[p++];
      let min;
      [min, p] = leb(bytes, p);
      if (flags & 1) [, p] = leb(bytes, p);
      if (flags & ~1) throw new Error('python.wasm : mémoire partagée ou 64 bits inattendue');
      if (min > maxPages) throw new Error('python.wasm : mémoire minimale supérieure au plafond');
      const body = [...encodeLeb(1), 1, ...encodeLeb(min), ...encodeLeb(maxPages)];
      return Buffer.concat([bytes.subarray(0, start), Buffer.from([5, ...encodeLeb(body.length), ...body]), bytes.subarray(pos + size)]);
    }
    pos += size;
  }
  throw new Error('python.wasm : aucune mémoire déclarée');
}

let prepared;
/** python.wasm vérifié et plafonné une fois par processus ; chaque exécution le compile dans son propre processus. */
function pythonWasm() {
  prepared ??= (async () => {
    const bytes = await readFile(WASM_URL);
    const digest = createHash('sha256').update(bytes).digest('hex');
    if (digest !== WASM_SHA256) throw new Error(`python.wasm : empreinte inattendue (${digest})`);
    return { wasm: capMemorySection(bytes, MAX_MEMORY_BYTES), runner: await readFile(RUNNER_URL, 'utf8') };
  })();
  prepared.catch(() => {
    prepared = undefined;
  });
  return prepared;
}

/** Fin de la sortie d'erreur du processus hôte gardée pour expliquer un plantage. */
const HOST_STDERR_CHARS = 2000;

/** Marge pour le démarrage de l'interpréteur (~0,3 s), ajoutée au délai de chaque exécution. */
const STARTUP_MARGIN_MS = 1500;
/** Temps minimal restant pour relancer un interpréteur sur les tests qui n'ont pas encore tourné. */
const MIN_RESUME_MS = 1000;
/** Nombre maximal d'interpréteurs pour une même série de tests (la première exécution et ses reprises). */
const MAX_ATTEMPTS = 4;

/**
 * Lance un interpréteur dans son propre processus et attend son rapport, au plus budgetMs millisecondes.
 * Le résultat porte aussi l'avancement reçu en cours de route : le plan des tests, ceux qui ont fini, et
 * celui qui était en cours si l'interpréteur a été arrêté.
 */
function executeOnce(files, config, budgetMs) {
  const started = performance.now();
  const progress = { plan: undefined, done: {}, current: undefined };
  const done = (result) => ({ ...result, progress, durationMs: Math.round(performance.now() - started) });
  const onProgress = (event) => {
    if (event.event === 'plan' && Array.isArray(event.expected) && !progress.plan) {
      progress.plan = { expected: event.expected.map(String), importErrors: Array.isArray(event.importErrors) ? event.importErrors : [] };
    } else if (event.event === 'start' && typeof event.id === 'string') {
      progress.current = event.id;
    } else if (event.event === 'done' && typeof event.id === 'string' && event.entry && typeof event.entry === 'object') {
      progress.done[event.id] = event.entry;
      if (progress.current === event.id) progress.current = undefined;
    }
  };
  return pythonWasm().then(
    ({ wasm, runner }) =>
      new Promise((resolve) => {
        const host = fork(HOST_PATH, [], {
          // Ni les options de Node du serveur (chargeurs, inspecteur…), ni ses variables d'environnement (secrets).
          execArgv: [],
          env: {},
          serialization: 'advanced',
          stdio: ['ignore', 'ignore', 'pipe', 'ipc'],
        });
        let stderr = '';
        host.stderr.on('data', (chunk) => (stderr = (stderr + chunk).slice(-HOST_STDERR_CHARS)));
        let settled = false;
        const finish = (msg) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          host.kill('SIGKILL');
          resolve(done(msg));
        };
        const timer = setTimeout(() => finish({ timeout: true }), Math.max(0, budgetMs));
        host.on('message', (msg) => {
          if (msg?.progress) onProgress(msg.progress);
          else if (msg?.workerError) {
            const { code, stack } = msg.workerError;
            finish(/ERR_WORKER_OUT_OF_MEMORY/.test(String(code)) ? { limits: ['memory'] } : { internalError: stack });
          } else if (msg && 'workerExit' in msg) finish({ internalError: `Le correcteur Python s'est arrêté (code ${msg.workerExit}).` });
          else finish(msg);
        });
        host.once('error', (e) => finish({ internalError: String(e?.stack ?? e) }));
        host.once('exit', (code, signal) =>
          finish({
            hostCrash: true,
            internalError: `Le correcteur Python s'est arrêté brutalement (${signal ?? `code ${code}`}).${stderr ? `\n${stderr.trim()}` : ''}`,
          }),
        );
        host.send({ worker: WORKER_URL.href, wasm, workerData: { runner, files, config }, resourceLimits: { maxOldGenerationSizeMb: 256 } });
      }),
    (e) => done({ internalError: String(e?.stack ?? e) }),
  );
}

/** Comme executeOnce, relancée une fois si le processus hôte a planté (le moteur, pas le code de l'apprenant). */
async function execute(files, config, budgetMs) {
  const started = performance.now();
  const first = await executeOnce(files, config, budgetMs);
  const left = budgetMs - (performance.now() - started);
  return first.hostCrash && left >= MIN_RESUME_MS ? executeOnce(files, config, left) : first;
}

const TAMPERED_MESSAGE =
  'Correction non valable : ton code a modifié le correcteur (unittest, fonctions natives ou classes de test). Écris la solution sans toucher aux outils de test.';

const timeoutMessage = (timeoutMs) =>
  `Ton code a dépassé le temps maximal de ${timeoutMs / 1000} s : boucle infinie, ou traitement trop lent pour ce volume de données.`;

/** Erreur globale commune aux deux modes, ou undefined si le lanceur a rendu son rapport. */
function globalError(msg, timeoutMs) {
  if (msg.timeout) return { kind: 'timeout', message: timeoutMessage(timeoutMs) };
  if (msg.internalError) return { kind: 'internal', message: msg.internalError };
  const report = msg.report;
  if (report?.syntaxError) {
    const { file, line, message } = report.syntaxError;
    return { kind: 'fatal', message: `Erreur de syntaxe dans ${file}, ligne ${line} : ${message}` };
  }
  if (typeof report?.forbidden?.message === 'string') return { kind: 'fatal', message: report.forbidden.message.slice(0, 1000) };
  if (report?.completed) return undefined;
  const limits = msg.limits ?? [];
  const blocking = limits.find((l) => l === 'memory' || l === 'stack' || l === 'disk');
  if (blocking) return { kind: 'limit', message: LIMIT_MESSAGES[blocking] };
  if (msg.crash) return { kind: 'fatal', message: "L'interpréteur Python s'est arrêté brutalement pendant l'exécution de ton code." };
  return { kind: 'fatal', message: "Les tests ne sont pas allés au bout : ton code a arrêté l'interpréteur (sys.exit, os._exit…)." };
}

/** Pourquoi un interpréteur s'est arrêté avant son rapport : délai, limite, plantage, ou arrêt demandé par le code. */
function stopReason(msg) {
  if (msg.timeout) return 'timeout';
  const blocking = (msg.limits ?? []).find((l) => l === 'memory' || l === 'stack' || l === 'disk');
  if (blocking) return blocking;
  return msg.crash ? 'crash' : 'exit';
}

/** Message du test pendant lequel l'interpréteur s'est arrêté. Il ne dit rien des données du test (tests cachés). */
function interruptedMessage(reason, timeoutMs) {
  switch (reason) {
    case 'timeout':
      return `Ce test n'a pas fini dans le temps imparti (${timeoutMs / 1000} s pour l'ensemble des tests) : boucle infinie, ou traitement trop lent pour ce volume de données.`;
    case 'stack':
      return LIMIT_MESSAGES.stack;
    case 'memory':
      return 'Ce test a dépassé la mémoire autorisée : une structure qui grandit sans fin, ou des données bien trop volumineuses.';
    case 'disk':
      return LIMIT_MESSAGES.disk;
    case 'crash':
      return "L'interpréteur Python s'est arrêté brutalement pendant ce test.";
    default:
      return "Ce test a arrêté l'interpréteur (sys.exit, os._exit…).";
  }
}

const NOT_RUN_MESSAGES = {
  timeout: 'Pas exécuté : le temps maximal a été atteint pendant un test précédent.',
  other: "Pas exécuté : l'interpréteur s'est arrêté pendant un test précédent, et il ne restait pas assez de temps pour le relancer.",
};

function toTestResult(id, r) {
  const [className, name] = id.split('::');
  const status = ['passed', 'failed', 'error', 'skipped'].includes(r.status) ? r.status : 'error';
  return {
    name,
    className,
    status,
    ...(typeof r.message === 'string' ? { message: r.message } : {}),
    ...(typeof r.type === 'string' ? { type: r.type } : {}),
    ...(r.comparison && typeof r.comparison.expected === 'string' && typeof r.comparison.actual === 'string'
      ? { comparison: { expected: r.comparison.expected, actual: r.comparison.actual } }
      : {}),
    ...(typeof r.printed === 'string' && r.printed ? { printed: r.printed.slice(0, 4000) } : {}),
  };
}

/** @param {import('./index.d.ts').PythonTestRun} run */
export async function runPythonTests({ files, testsDir, timeoutMs = 5000, longMessage = true }) {
  const tests = Object.keys(files)
    .filter((f) => f.startsWith(`${testsDir}/`) && /(^|\/)test_[\w]*\.py$/.test(f))
    .sort();
  const learner = Object.keys(files).filter((f) => f.endsWith('.py') && !f.startsWith(`${testsDir}/`));
  const started = performance.now();
  const deadline = started + timeoutMs + STARTUP_MARGIN_MS;
  const elapsed = () => Math.round(performance.now() - started);

  const records = {};
  const interrupted = {};
  let plan;
  let output = '';
  let outputTruncated = false;
  let stop;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const skip = [...Object.keys(records), ...Object.keys(interrupted)];
    const msg = await execute(files, { mode: 'tests', tests, learner, longMessage, compare: true, skip }, deadline - performance.now());
    if (msg.internalError) return { ok: false, tests: [], output, durationMs: elapsed(), error: { kind: 'internal', message: msg.internalError } };
    plan ??= msg.progress.plan;
    Object.assign(records, msg.progress.done);
    if ((msg.limits ?? []).includes('output')) outputTruncated = true;
    if (msg.report?.completed && msg.report.tampered) {
      return { ok: false, tests: [], output: String(msg.report.output ?? ''), durationMs: elapsed(), error: { kind: 'fatal', message: TAMPERED_MESSAGE } };
    }
    if (msg.report?.completed) {
      output += String(msg.report.output ?? '');
      if (msg.report.outputTruncated) outputTruncated = true;
      plan ??= { expected: Array.isArray(msg.report.expected) ? msg.report.expected : [], importErrors: [] };
      if (msg.report.records && typeof msg.report.records === 'object') Object.assign(records, msg.report.records);
      if (Array.isArray(msg.report.importErrors)) plan.importErrors = msg.report.importErrors;
      stop = undefined;
      break;
    }
    // L'interpréteur s'est arrêté avant son rapport. Sans plan, on ne sait rien des tests : erreur globale.
    if (!plan) {
      const error = globalError(msg, timeoutMs);
      return { ok: false, tests: [], output: String(msg.report?.output ?? msg.stderr ?? ''), durationMs: elapsed(), error };
    }
    stop = stopReason(msg);
    const current = msg.progress.current;
    if (!current || records[current]) break;
    // Le test en cours est marqué ; les suivants sont rejoués dans un nouvel interpréteur s'il reste du temps.
    interrupted[current] = stop;
    const remaining = plan.expected.filter((id) => !records[id] && !interrupted[id]);
    if (remaining.length === 0) {
      stop = undefined;
      break;
    }
    if (stop === 'timeout' || deadline - performance.now() < MIN_RESUME_MS) break;
  }

  const importErrors = plan.importErrors;
  if (plan.expected.length === 0) {
    const first = importErrors[0];
    const message = first ? `Erreur au chargement des tests : ${first.message}` : 'Aucun test exécuté.';
    return { ok: false, tests: [], output, durationMs: elapsed(), error: { kind: 'fatal', message }, ...(first ? { importErrors } : {}) };
  }
  const results = [];
  for (const id of plan.expected.slice(0, 500)) {
    const [className, name] = id.split('::');
    if (records[id]) results.push(toTestResult(id, records[id]));
    else if (interrupted[id])
      results.push({ name, className, status: 'error', message: interruptedMessage(interrupted[id], timeoutMs), interrupted: interrupted[id] });
    else if (stop)
      results.push({ name, className, status: 'error', message: NOT_RUN_MESSAGES[stop === 'timeout' ? 'timeout' : 'other'], interrupted: 'not-run' });
    else
      results.push({ name, className, status: 'error', message: importErrors[0]?.message ?? "Ce test n'a pas été exécuté : ton code a interrompu les tests." });
  }
  const result = { ok: results.every((t) => t.status === 'passed') && importErrors.length === 0, tests: results, output, durationMs: elapsed() };
  if (importErrors.length > 0) result.importErrors = importErrors;
  const reasons = Object.values(interrupted);
  if (reasons.length > 0 || stop) {
    const first = reasons.includes('timeout') || stop === 'timeout' ? 'timeout' : (reasons[0] ?? stop);
    const head = first === 'timeout' ? timeoutMessage(timeoutMs) : interruptedMessage(first, timeoutMs);
    const tail = stop
      ? "Les tests qui ont fini avant l'arrêt sont détaillés ci-dessous ; les suivants n'ont pas pu être exécutés."
      : 'Les autres tests ont été rejoués dans un nouvel interpréteur : leurs résultats sont détaillés ci-dessous.';
    result.interrupted = { reason: first, message: `${head} ${tail}` };
    // Une exécution interrompue n'est jamais une réussite, même si tous les tests annoncés ont
    // réussi : les événements d'avancement ne portent pas la garantie du rapport final.
    result.ok = false;
  }
  const warnings = [];
  if (outputTruncated) warnings.push(LIMIT_MESSAGES.output);
  if (warnings.length > 0) result.warnings = warnings;
  return result;
}

/** @param {import('./index.d.ts').PythonScriptRun} run */
export async function runPythonScript({ files, main, timeoutMs = 5000 }) {
  const learner = Object.keys(files).filter((f) => f.endsWith('.py'));
  const msg = await execute(files, { mode: 'script', main, learner }, timeoutMs + STARTUP_MARGIN_MS);
  const error = globalError(msg, timeoutMs);
  if (error) return { ok: false, stdout: String(msg.report?.output ?? ''), durationMs: msg.durationMs, error };
  const raised = typeof msg.report.error === 'string' ? msg.report.error : undefined;
  return {
    ok: !raised,
    stdout: String(msg.report.output ?? ''),
    durationMs: msg.durationMs,
    ...(raised ? { error: { kind: 'exception', message: raised } } : {}),
  };
}
