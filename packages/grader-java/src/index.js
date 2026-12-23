import { randomBytes } from 'node:crypto';
import { localExecutor } from './local.js';

export { localExecutor };
export { sandboxExecutor, sandboxInstallFiles, parseRunOutput, INSTALL_DIR } from './sandbox.js';

/** Le délai couvre le démarrage de la JVM et la compilation : on ajoute une marge fixe. */
const STARTUP_MARGIN_MS = 2500;
/** Temps minimal restant pour relancer une JVM sur les tests qui n'ont pas encore tourné. */
const MIN_RESUME_MS = 1500;
/** Nombre maximal d'exécutions pour une même série de tests (la première et ses reprises). */
const MAX_ATTEMPTS = 4;
/** Longueur maximale de ce que le code affiche pendant un test. */
const PRINTED_CHARS = 4000;

const STATUSES = ['passed', 'failed', 'error', 'skipped'];
const SEVERITY = { passed: 0, skipped: 1, failed: 2, error: 3 };

const timeoutMessage = (timeoutMs) =>
  `Ton code a dépassé le temps maximal de ${timeoutMs / 1000} s : boucle infinie, ou traitement trop lent pour ce volume de données.`;

const NOT_RUN = {
  timeout: "Ce test n'a pas pu être exécuté : le temps maximal était écoulé.",
  other: "Ce test n'a pas pu être exécuté après l'arrêt de la JVM.",
};

/** Message du test pendant lequel la JVM s'est arrêtée. Il ne dit rien des données du test (tests cachés). */
function interruptedMessage(reason, timeoutMs) {
  switch (reason) {
    case 'timeout':
      return `Ce test n'a pas fini dans le temps imparti (${timeoutMs / 1000} s pour l'ensemble des tests) : boucle infinie, ou traitement trop lent pour ce volume de données.`;
    case 'memory':
      return 'Mémoire épuisée pendant ce test : une structure qui grandit sans fin, ou une récursion sans fin qui garde des objets.';
    case 'crash':
      return 'La JVM s’est arrêtée brutalement pendant ce test (le plus souvent : mémoire épuisée).';
    default:
      return 'Ce test a arrêté la JVM (System.exit, Runtime.halt…).';
  }
}

/** Messages de JUnit et de la JVM, en français quand on les reconnaît. */
export function translateMessage(message) {
  if (typeof message !== 'string') return message;
  if (/^java\.lang\.StackOverflowError\b/.test(message))
    return `Récursion trop profonde : la pile d'appels est épuisée${message.match(/ \([^)]*, ligne \d+\)/)?.[0] ?? ''}. Vérifie que chaque appel se rapproche du cas de base.`;
  if (/^java\.lang\.OutOfMemoryError\b/.test(message))
    return 'Mémoire épuisée pendant ce test : une structure qui grandit sans fin, ou une récursion sans fin qui garde des objets.';
  return message
    .replace(/ ==> expected: <([\s\S]*)> but was: <([\s\S]*)>$/, ' ==> attendu : <$1>, obtenu : <$2>')
    .replace(/^expected: <([\s\S]*)> but was: <([\s\S]*)>$/, 'attendu : <$1>, obtenu : <$2>')
    .replace(/ ==> expected: <true> but was: <false>$/, ' ==> attendu : vrai, obtenu : faux')
    .replace(/ ==> expected: <false> but was: <true>$/, ' ==> attendu : faux, obtenu : vrai');
}

/** Les messages de javac les plus courants, en français ; les autres restent tels quels. */
const COMPILE_MESSAGES = [
  [/^'(.+)' expected$/, '« $1 » attendu'],
  [/^cannot find symbol\n\s*symbol:\s*(.+?)(\n\s*location:\s*(.+))?$/s, (m, sym, _l, loc) => `symbole introuvable : ${sym}${loc ? ` (dans ${loc})` : ''}`],
  [/^cannot find symbol/, 'symbole introuvable'],
  [/^incompatible types: (.+) cannot be converted to (.+)$/, 'types incompatibles : $1 ne peut pas être converti en $2'],
  [/^incompatible types: possible lossy conversion from (.+) to (.+)$/, 'types incompatibles : conversion de $1 en $2 avec perte possible'],
  [/^missing return statement$/, 'instruction return manquante'],
  [/^unreachable statement$/, 'instruction inaccessible'],
  [/^variable (.+) might not have been initialized$/, 'la variable $1 n’a peut-être pas été initialisée'],
  [/^variable (.+) is already defined in (.+)$/, 'la variable $1 est déjà définie dans $2'],
  [/^class (.+) is public, should be declared in a file named (.+)$/, 'la classe publique $1 doit être dans un fichier nommé $2'],
  [/^reached end of file while parsing$/, 'fin de fichier atteinte en cours d’analyse (accolade fermante manquante ?)'],
  [/^illegal start of expression$/, 'début d’expression invalide'],
  [/^not a statement$/, 'ce n’est pas une instruction'],
  [/^unreported exception (.+); must be caught or declared to be thrown$/, 'exception $1 non traitée : il faut l’attraper ou la déclarer avec throws'],
  [/^(.+) is not abstract and does not override abstract method (.+) in (.+)$/, '$1 n’est pas abstraite et ne redéfinit pas la méthode abstraite $2 de $3'],
  [/^cannot assign a value to final variable (.+)$/, 'impossible d’affecter une valeur à la variable final $1'],
];

export function translateCompileMessage(message) {
  for (const [re, fr] of COMPILE_MESSAGES) {
    if (re.test(message)) return message.replace(re, fr);
  }
  return message;
}

/**
 * Lit la sortie d'une exécution : seuls comptent les lignes signées. Le rapport final porte un secret qui ne
 * vit que dans une variable locale du lanceur ; les événements d'avancement, un second secret, atteignable par
 * le code de l'apprenant (voir runner/LevelUpRunner.java).
 */
export function readChannel(stdout, finalSecret, progressSecret) {
  const progress = { plan: undefined, done: {}, current: undefined, abort: undefined };
  let report;
  for (const line of stdout.split('\n')) {
    const m = line.match(/^@@LU ([0-9a-f]+) (\{.*\})$/);
    if (!m) continue;
    let body;
    try {
      body = JSON.parse(m[2]);
    } catch {
      continue;
    }
    if (m[1] === finalSecret && body.event === 'report' && report === undefined) report = body;
    else if (m[1] === progressSecret) {
      if (body.event === 'plan' && Array.isArray(body.expected) && !progress.plan) progress.plan = body.expected.map(String);
      else if (body.event === 'abort' && body.reason === 'memory') progress.abort = 'memory';
      else if (body.event === 'start' && typeof body.id === 'string') progress.current = body.id;
      else if (body.event === 'done' && typeof body.id === 'string' && body.entry && STATUSES.includes(body.entry.status)) {
        const previous = progress.done[body.id];
        // Un test paramétré finit une fois par jeu de données : on garde le pire résultat.
        if (!previous || SEVERITY[body.entry.status] > SEVERITY[previous.status]) progress.done[body.id] = body.entry;
        if (progress.current === body.id) progress.current = undefined;
      }
    }
  }
  return { report, progress };
}

const asTest = (id, entry) => {
  const [className, name] = id.split('::');
  const t = { name, className, status: entry.status };
  if (typeof entry.name === 'string' && entry.name !== `${name}()`) t.label = entry.name;
  if (typeof entry.message === 'string') t.message = translateMessage(entry.message);
  if (typeof entry.printed === 'string' && entry.printed) t.printed = entry.printed.slice(0, PRINTED_CHARS);
  return t;
};

/**
 * Compile le code de l'apprenant et les tests JUnit 5, puis exécute les tests, test par test.
 * @param {import('./index.d.ts').JavaTestRun} run
 */
export async function runJavaTests({ files, timeoutMs = 8000, executor = localExecutor() }) {
  const started = performance.now();
  const deadline = started + timeoutMs + STARTUP_MARGIN_MS;
  const elapsed = () => Math.round(performance.now() - started);
  const fail = (error, output = '') => ({ ok: false, tests: [], output, durationMs: elapsed(), error });

  let plan;
  const records = {};
  const interrupted = {};
  let finals;
  let output = '';
  let stop;
  let crashRetried = false;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const skip = [...Object.keys(records), ...Object.keys(interrupted)];
    const finalSecret = randomBytes(24).toString('hex');
    const progressSecret = randomBytes(24).toString('hex');
    const budget = deadline - performance.now();
    let run;
    try {
      run = await executor.exec({ files, stdin: `${finalSecret}\n${progressSecret}\n${skip.join('\t')}\n`, timeoutMs: budget });
    } catch (e) {
      return fail({ kind: 'internal', message: String(e?.message ?? e) }, output);
    }
    if (run.error) return fail({ kind: 'internal', message: `La JVM n'a pas pu démarrer : ${run.error}` }, output);
    const { report, progress } = readChannel(run.stdout, finalSecret, progressSecret);

    if (report?.compileErrors) {
      const errors = report.compileErrors.filter((e) => e && typeof e.message === 'string');
      const first = errors[0];
      const message = first
        ? `Erreur de compilation dans ${first.file}, ligne ${first.line} : ${translateCompileMessage(first.message)}`
        : 'Erreur de compilation.';
      return {
        ...fail({ kind: 'fatal', message }),
        compileErrors: errors.map((e) => ({ file: String(e.file), line: Number(e.line), message: translateCompileMessage(e.message) })),
      };
    }
    if (report) {
      plan ??= Array.isArray(report.expected) ? report.expected.map(String) : [];
      if (attempt === 0) output = typeof report.output === 'string' ? report.output : '';
      finals = {};
      for (const entry of Array.isArray(report.tests) ? report.tests : []) {
        if (!entry || typeof entry.id !== 'string' || !STATUSES.includes(entry.status)) continue;
        const previous = finals[entry.id];
        if (!previous || SEVERITY[entry.status] > SEVERITY[previous.status]) finals[entry.id] = entry;
      }
      stop = undefined;
      break;
    }

    // La JVM s'est arrêtée sans rapport final.
    const reason = run.timedOut ? 'timeout' : run.signal ? 'crash' : (progress.abort ?? 'exit');
    if (reason === 'crash' && !crashRetried && Object.keys(progress.done).length === 0 && deadline - performance.now() >= MIN_RESUME_MS) {
      // Un arrêt brutal avant le premier test ne vient pas d'un test : on rejoue une fois.
      crashRetried = true;
      attempt--;
      continue;
    }
    plan ??= progress.plan;
    Object.assign(records, progress.done);
    const current = progress.current;
    const nothingRan = Object.keys(records).length === 0 && Object.keys(interrupted).length === 0;
    if (!plan || (!current && nothingRan)) {
      if (run.timedOut) return fail({ kind: 'timeout', message: timeoutMessage(timeoutMs) });
      if (reason === 'crash') return fail({ kind: 'internal', message: `La JVM s'est arrêtée brutalement (${run.signal}).` });
      return fail({
        kind: 'fatal',
        message: 'Les tests ne sont pas allés au bout : ton code a arrêté la JVM (System.exit, Runtime.halt…) avant le premier test.',
      });
    }
    stop = reason;
    if (!current) break;
    delete records[current];
    interrupted[current] = reason;
    const remaining = plan.filter((id) => !records[id] && !interrupted[id]);
    if (remaining.length === 0) {
      stop = undefined;
      break;
    }
    if (reason === 'timeout' || deadline - performance.now() < MIN_RESUME_MS) break;
  }

  if (!plan || plan.length === 0)
    return fail({ kind: 'fatal', message: 'Aucun test trouvé : les classes de test doivent contenir des méthodes annotées @Test.' }, output);

  const tests = [];
  for (const id of plan) {
    if (tests.length >= 500) break;
    const [className, name] = id.split('::');
    if (finals?.[id]) tests.push(asTest(id, finals[id]));
    else if (records[id]) tests.push(asTest(id, records[id]));
    else if (interrupted[id])
      tests.push({ name, className, status: 'error', message: interruptedMessage(interrupted[id], timeoutMs), interrupted: interrupted[id] });
    else if (stop) tests.push({ name, className, status: 'error', message: NOT_RUN[stop === 'timeout' ? 'timeout' : 'other'], interrupted: 'not-run' });
    else tests.push({ name, className, status: 'error', message: "Ce test n'a pas été exécuté." });
  }
  const result = { ok: finals !== undefined && tests.every((t) => t.status === 'passed'), tests, output, durationMs: elapsed() };
  const reasons = Object.values(interrupted);
  if (reasons.length > 0 || stop) {
    const first = reasons.includes('timeout') || stop === 'timeout' ? 'timeout' : (reasons[0] ?? stop);
    const head = first === 'timeout' ? timeoutMessage(timeoutMs) : interruptedMessage(first, timeoutMs);
    const tail = stop
      ? "Les tests qui ont fini avant l'arrêt sont détaillés ci-dessous ; les suivants n'ont pas pu être exécutés."
      : 'Les autres tests ont été rejoués dans une nouvelle JVM : leurs résultats sont détaillés ci-dessous.';
    result.interrupted = { reason: first, message: `${head} ${tail}` };
    // Une exécution interrompue n'est jamais une réussite : l'avancement ne porte pas la garantie du rapport final.
    result.ok = false;
  }
  return result;
}
