import { fork } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseJUnit } from './junit.js';

// Chaque exécution tourne dans son propre processus (host.js), qui héberge le thread de travail (worker.js).
// Avec des threads dans le processus du serveur, l'arrêt d'un thread pendant qu'un autre compilait php.wasm a fait
// planter tout le processus sous Node 24 (« Check failed: jit_page… », puis une erreur de segmentation, vus en CI).
// Un processus par exécution ne partage rien avec les autres, et un plantage n'emporte que lui : l'exécution est
// alors relancée une fois.
export { parseJUnit };

const WORKER_URL = new URL('./worker.js', import.meta.url);
const HOST_PATH = fileURLToPath(new URL('./host.js', import.meta.url));

/** Le délai couvre le démarrage de PHP et le chargement de PHPUnit : on ajoute une marge fixe. */
const STARTUP_MARGIN_MS = 1500;
/** Temps minimal restant pour relancer PHP sur les tests qui n'ont pas encore tourné. */
const MIN_RESUME_MS = 1000;
/** Fin de la sortie d'erreur du processus hôte gardée pour expliquer un plantage. */
const HOST_STDERR_CHARS = 2000;
/** Nombre maximal d'exécutions de PHPUnit pour une même série de tests (la première et ses reprises). */
const MAX_ATTEMPTS = 4;

const LIMIT_MESSAGES = {
  memory: 'Ton code a dépassé la mémoire autorisée.',
  disk: 'Ton code a écrit trop de données dans des fichiers (32 Mo au maximum).',
  output: 'Ton code a affiché trop de texte : la sortie a été tronquée.',
};

const STATUSES = ['passed', 'failed', 'error', 'skipped'];
const SEVERITY = { passed: 0, skipped: 1, failed: 2, error: 3 };

/**
 * Lance PHPUnit dans un thread et attend son résultat, au plus budgetMs millisecondes.
 * Le résultat porte aussi l'avancement reçu en cours de route : le plan des tests, ceux qui ont fini,
 * et celui qui était en cours si PHP a été arrêté.
 */
function execute(workerData, budgetMs) {
  const progress = { plan: undefined, done: {}, current: undefined, printed: {} };
  let lastStarted;
  const onProgress = (event) => {
    if (event.event === 'plan' && Array.isArray(event.expected) && !progress.plan) {
      progress.plan = event.expected.map(String);
    } else if (event.event === 'start' && typeof event.id === 'string') {
      progress.current = event.id;
      lastStarted = event.id;
    } else if (event.event === 'output' && typeof event.text === 'string' && lastStarted) {
      // PHPUnit signale la sortie après le résultat du test : elle revient au dernier test commencé.
      progress.printed[lastStarted] = ((progress.printed[lastStarted] ?? '') + event.text).slice(0, PRINTED_CHARS);
    } else if (event.event === 'done' && typeof event.id === 'string' && STATUSES.includes(event.status)) {
      // Avec un fournisseur de données, un test finit une fois par jeu : on garde le pire résultat.
      const previous = progress.done[event.id];
      if (!previous || SEVERITY[event.status] > SEVERITY[previous.status]) progress.done[event.id] = event;
      if (progress.current === event.id) progress.current = undefined;
    }
  };
  return new Promise((resolve) => {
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
      resolve({ ...msg, progress });
    };
    const timer = setTimeout(() => finish({ timeout: true }), Math.max(0, budgetMs));
    host.on('message', (msg) => {
      if (msg?.progress) onProgress(msg.progress);
      else if (msg?.workerError) {
        const { code, stack } = msg.workerError;
        finish(/ERR_WORKER_OUT_OF_MEMORY/.test(String(code)) ? { limits: ['memory'], output: '' } : { internalError: stack });
      } else if (msg && 'workerExit' in msg) finish({ internalError: `Le correcteur PHP s'est arrêté (code ${msg.workerExit}).` });
      else finish(msg);
    });
    host.once('error', (e) => finish({ internalError: String(e?.stack ?? e) }));
    host.once('exit', (code, signal) =>
      finish({
        hostCrash: true,
        internalError: `Le correcteur PHP s'est arrêté brutalement (${signal ?? `code ${code}`}).${stderr ? `\n${stderr.trim()}` : ''}`,
      }),
    );
    host.send({
      worker: WORKER_URL.href,
      workerData,
      // Le tas JavaScript du thread. La mémoire de PHP (WebAssembly), les fichiers et la sortie
      // sont plafonnés dans le thread lui-même (voir LIMITS dans worker.js). La pile native de 8 Mo
      // laisse à PHP le temps de détecter lui-même une récursion trop profonde (zend.max_allowed_stack_size).
      resourceLimits: { maxOldGenerationSizeMb: 512, stackSizeMb: 8 },
    });
  });
}

const timeoutMessage = (timeoutMs) =>
  `Ton code a dépassé le temps maximal de ${timeoutMs / 1000} s : boucle infinie, ou traitement trop lent pour ce volume de données.`;

/** Ce qu'un test a affiché, gardé au plus (caractères ; même valeur que LIMITS.printedChars du thread). */
const PRINTED_CHARS = 4000;

const MEMORY_RE = /Allowed memory size of \d+ bytes exhausted[^\n]*/;
const STACK_TRAP_RE = /call stack|stack overflow|out of bounds|null function|signature mismatch|unreachable/i;

/** Première erreur fatale de PHP dans la sortie, nettoyée (chemins /app retirés). */
function fatalLine(output) {
  const fatal = output.match(/(PHP )?(Parse error|Fatal error)[^\n]*/) ?? output.match(/Error in bootstrap script: [^\n]*\n[^\n]*/);
  return fatal
    ? fatal[0]
        .replace(/<\/?b>|<br \/>/g, '')
        .replace(/ in \/app\//, ' dans ')
        .trim()
    : undefined;
}

/** Pourquoi PHP s'est arrêté avant la fin de PHPUnit. */
function stopReason(msg) {
  if (msg.timeout) return 'timeout';
  const limits = msg.limits ?? [];
  if (limits.includes('memory')) return 'memory';
  if (limits.includes('disk')) return 'disk';
  const output = String(msg.output ?? '');
  if (MEMORY_RE.test(output)) return 'memory';
  if (msg.trap) return STACK_TRAP_RE.test(msg.trap) ? 'stack' : 'crash';
  if (/Fatal error/.test(output)) return 'fatal';
  return 'exit';
}

/** « dans src/Panier.php, ligne 12 » si l'arrêt a eu lieu dans le code de l'apprenant (jamais dans un test). */
function learnerLocation(output, testsDir) {
  const m = output.match(/ in \/app\/([^\s]+) on line (\d+)/);
  if (!m || m[1].startsWith(`${testsDir}/`)) return '';
  return ` (${m[1]}, ligne ${m[2]})`;
}

/** Message du test pendant lequel PHP s'est arrêté. Il ne dit rien des données du test (tests cachés). */
function interruptedMessage(reason, { timeoutMs, output = '', testsDir }) {
  switch (reason) {
    case 'timeout':
      return `Ce test n'a pas fini dans le temps imparti (${timeoutMs / 1000} s pour l'ensemble des tests) : boucle infinie, ou traitement trop lent pour ce volume de données.`;
    case 'memory':
      return `Mémoire épuisée pendant ce test${learnerLocation(output, testsDir)} : le plus souvent une récursion sans fin (la fonction s'appelle elle-même sans jamais atteindre son cas de base), ou un tableau qui grandit sans fin dans une boucle.`;
    case 'stack':
      return "Récursion trop profonde : la pile d'appels est épuisée. Cela arrive avec une récursion sans fin, ou très profonde, qui passe par une fonction interne (array_map, usort, un générateur…). Vérifie que chaque appel se rapproche du cas de base.";
    case 'disk':
      return LIMIT_MESSAGES.disk;
    case 'fatal': {
      const line = fatalLine(output);
      return line ? `Erreur fatale pendant ce test : ${line}` : 'Erreur fatale pendant ce test.';
    }
    case 'crash':
      return "Le moteur PHP s'est arrêté brutalement pendant ce test.";
    default:
      return 'Ce test a arrêté PHPUnit (exit, die…).';
  }
}

const NOT_RUN_MESSAGES = {
  timeout: 'Pas exécuté : le temps maximal a été atteint pendant un test précédent.',
  other: "Pas exécuté : PHP s'est arrêté pendant un test précédent, et il ne restait pas assez de temps pour le relancer.",
};

// PHP 8.3 détecte une pile C trop profonde (zend.max_allowed_stack_size) et lève une Error en anglais.
const STACK_ERROR_RE = /Maximum call stack size of \d+ bytes \(zend\.max_allowed_stack_size - zend\.reserved_stack_size\) reached\. Infinite recursion\?/g;
const STACK_ERROR_FR =
  "Récursion trop profonde : la pile d'appels de PHP est épuisée. Vérifie que chaque appel se rapproche du cas de base ; si une telle profondeur est normale pour ces données, remplace la récursion par une boucle ou une pile explicite.";

const translate = (t) =>
  typeof t.message === 'string' && t.message.includes('Infinite recursion?') ? { ...t, message: t.message.replace(STACK_ERROR_RE, STACK_ERROR_FR) } : t;

const TAMPERED_MESSAGE = 'Correction non valable : ton code a modifié PHPUnit ou le rapport de tests. Écris la solution sans toucher aux outils de test.';

/** @param {import('./index.d.ts').PhpTestRun} run */
export async function runPhpUnit({ files, testsDir, bootstrap, timeoutMs = 5000 }) {
  const started = performance.now();
  const deadline = started + timeoutMs + STARTUP_MARGIN_MS;
  const elapsed = () => Math.round(performance.now() - started);
  const fail = (error, output = '') => ({ ok: false, tests: [], output, durationMs: elapsed(), error });

  let plan;
  const records = {}; // id → événement « done » (exécutions interrompues)
  const finals = {}; // id → cas JUnit (exécution allée au bout)
  const interrupted = {}; // id → { reason, output }
  const printed = {}; // id → ce que le test a affiché (echo, print…)
  let output = '';
  let outputTruncated = false;
  let stop;
  let completed = false;
  let hostRetried = false;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const skip = [...Object.keys(records), ...Object.keys(interrupted)];
    const msg = await execute({ files, testsDir, bootstrap, skip }, deadline - performance.now());
    if (msg.hostCrash && !hostRetried && deadline - performance.now() >= MIN_RESUME_MS) {
      // Un plantage du moteur, pas du code de l'apprenant (PHP tourne en WebAssembly) : on rejoue une fois.
      hostRetried = true;
      attempt--;
      continue;
    }
    if (msg.internalError) return fail({ kind: 'internal', message: msg.internalError }, output);
    if (msg.syntaxError) {
      const { file, line, message } = msg.syntaxError;
      return fail({ kind: 'fatal', message: `Erreur de syntaxe dans ${file}, ligne ${line} : ${message}` });
    }
    if (msg.forbidden) {
      const { file, line, what } = msg.forbidden;
      return fail({
        kind: 'fatal',
        message: `Ton code utilise « ${what} » (${file}, ligne ${line}), qui sert à inspecter ou modifier PHPUnit ou le correcteur. Aucun exercice n'en a besoin : écris la solution avec les outils du cours.`,
      });
    }
    plan ??= msg.progress.plan;
    for (const [id, text] of Object.entries(msg.progress.printed ?? {})) printed[id] ??= text;
    const attemptOutput = String(msg.output ?? '');
    if (attempt === 0) output = attemptOutput;
    if ((msg.limits ?? []).includes('output')) outputTruncated = true;

    if (msg.completed && msg.tampered) {
      return fail({ kind: 'fatal', message: TAMPERED_MESSAGE }, attemptOutput);
    }
    if (msg.completed) {
      plan ??= Array.isArray(msg.expected) ? msg.expected.map(String) : [];
      for (const t of Array.isArray(msg.tests) ? msg.tests : []) {
        const id = `${t.className}::${t.name.replace(/ with data set .*$/s, '')}`;
        (finals[id] ??= []).push(translate(t));
      }
      stop = undefined;
      completed = true;
      break;
    }
    Object.assign(records, msg.progress.done);

    // PHP s'est arrêté avant la fin de PHPUnit. Avant le premier test (plan inconnu, bootstrap…),
    // on ne sait rien des tests : erreur globale.
    const current = msg.progress.current;
    const nothingRan = Object.keys(records).length === 0 && Object.keys(interrupted).length === 0;
    if (!plan || (!current && nothingRan)) {
      if (msg.timeout) return fail({ kind: 'timeout', message: timeoutMessage(timeoutMs) });
      const blocking = (msg.limits ?? []).find((l) => l === 'memory' || l === 'disk');
      if (blocking) return fail({ kind: 'limit', message: LIMIT_MESSAGES[blocking] }, attemptOutput);
      const message = fatalLine(attemptOutput) ?? "PHPUnit n'est pas allé au bout : ton code a arrêté l'exécution (exit, die…) ou provoqué une erreur fatale.";
      return fail({ kind: 'fatal', message }, attemptOutput);
    }
    stop = stopReason(msg);
    if (!current) break;
    // Le test en cours est marqué ; les suivants sont rejoués dans un nouveau PHP s'il reste du temps.
    delete records[current];
    interrupted[current] = { reason: stop, output: attemptOutput };
    const remaining = plan.filter((id) => !records[id] && !interrupted[id]);
    if (remaining.length === 0) {
      stop = undefined;
      break;
    }
    if (stop === 'timeout' || deadline - performance.now() < MIN_RESUME_MS) break;
  }

  if (plan.length === 0) return fail({ kind: 'fatal', message: 'Aucun test exécuté.' }, output);

  const tests = [];
  for (const id of plan) {
    if (tests.length >= 500) break;
    const [className, name] = id.split('::');
    if (finals[id]) tests.push(...finals[id]);
    else if (records[id]) {
      const r = records[id];
      tests.push(
        translate({ name, className, status: r.status, ...(r.message !== undefined ? { message: r.message } : {}), ...(r.type ? { type: r.type } : {}) }),
      );
    } else if (interrupted[id]) {
      const { reason, output: out } = interrupted[id];
      tests.push({ name, className, status: 'error', message: interruptedMessage(reason, { timeoutMs, output: out, testsDir }), interrupted: reason });
    } else if (stop) {
      tests.push({ name, className, status: 'error', message: NOT_RUN_MESSAGES[stop === 'timeout' ? 'timeout' : 'other'], interrupted: 'not-run' });
    } else {
      tests.push({ name, className, status: 'error', message: "Ce test n'a pas été exécuté : ton code a interrompu PHPUnit." });
    }
  }
  // Ce que chaque test a affiché, sur le premier cas de ce test (fournisseur de données : une seule fois).
  const shown = new Set();
  for (const t of tests) {
    const id = `${t.className}::${t.name.replace(/ with data set .*$/s, '')}`;
    if (printed[id] && !shown.has(id)) {
      t.printed = printed[id];
      shown.add(id);
    }
  }
  const result = { ok: completed && tests.every((t) => t.status === 'passed'), tests, output, durationMs: elapsed() };
  const reasons = Object.values(interrupted).map((i) => i.reason);
  if (reasons.length > 0 || stop) {
    const first = reasons.includes('timeout') || stop === 'timeout' ? 'timeout' : (reasons[0] ?? stop);
    const firstOutput = Object.values(interrupted).find((i) => i.reason === first)?.output ?? '';
    const head = first === 'timeout' ? timeoutMessage(timeoutMs) : interruptedMessage(first, { timeoutMs, output: firstOutput, testsDir });
    const tail = stop
      ? "Les tests qui ont fini avant l'arrêt sont détaillés ci-dessous ; les suivants n'ont pas pu être exécutés."
      : 'Les autres tests ont été rejoués dans un nouveau PHP : leurs résultats sont détaillés ci-dessous.';
    result.interrupted = { reason: first, message: `${head} ${tail}` };
    // Une exécution interrompue n'est jamais une réussite : les événements d'avancement ne portent pas
    // la garantie du rapport final.
    result.ok = false;
  }
  if (outputTruncated) result.warnings = [LIMIT_MESSAGES.output];
  return result;
}
