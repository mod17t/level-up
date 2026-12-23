// Thread de travail : exécute PHPUnit dans php-wasm puis renvoie un résultat compact.
// Le thread principal le termine si le délai est dépassé (boucle infinie, etc.).
//
// Modèle de menace : le code de l'apprenant s'exécute DANS le même interpréteur PHP que PHPUnit.
// Il peut donc lire le système de fichiers virtuel, utiliser la réflexion, appeler exit()…
// Ce fichier limite ce qu'il peut atteindre (réseau, journaux du serveur, mémoire, disque, sortie)
// et rend la falsification du résultat difficile (canal signé par un secret, tests chargés avant
// son code puis effacés du disque).
import { parentPort, workerData } from 'node:worker_threads';
import { readFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import { loadNodeRuntime } from '@php-wasm/node';
import { PHP, setPhpIniEntries, __private__dont__use } from '@php-wasm/universal';
import { parseJUnit, cleanMessage } from './junit.js';

/** Limites d'une exécution. Exportées pour la documentation et les tests (via index.js). */
export const LIMITS = {
  /** Mémoire WebAssembly totale de PHP (le memory_limit de PHP ne couvre ni GD, ni libxml, et l'apprenant peut le relever). */
  wasmMemoryBytes: 512 * 1024 * 1024,
  /** Octets que PHP peut écrire dans le système de fichiers virtuel (en mémoire du serveur). */
  fsWriteBytes: 32 * 1024 * 1024,
  /** Sortie texte conservée (le reste est jeté au fil de l'eau). */
  outputBytes: 64 * 1024,
  /** Longueur maximale d'un message d'échec renvoyé. */
  messageChars: 4000,
  /** Ce qu'un test a affiché, gardé au plus (caractères). */
  printedChars: 4000,
  /** Nombre maximal de cas de test renvoyés. */
  maxTests: 500,
  /** Événements d'avancement relayés au plus (début et fin de chaque test). */
  progressEvents: 4000,
  /**
   * Pile C que PHP s'autorise (zend.max_allowed_stack_size). Au-delà, une récursion à travers une
   * fonction interne (array_map, usort, __toString…) lève une Error « Infinite recursion? » au lieu
   * de faire déborder la pile de WebAssembly (1,25 Mio environ) ou celle du thread (8 Mo, voir index.js).
   */
  stackBytes: 768 * 1024,
};

/** Événements de PHPUnit relayés pendant l'exécution : [interface, classe d'événement, statut]. */
/** Fonctions qu'un exercice n'utilise jamais et qui servent à inspecter ou contourner le correcteur. */
const PHP_DENIED_FUNCTIONS = [
  'debug_backtrace',
  'debug_print_backtrace',
  'get_declared_classes',
  'post_message_to_js',
  'call_user_func',
  'call_user_func_array',
  'forward_static_call',
  'forward_static_call_array',
  'constant',
  'bindto',
  'get_defined_vars',
  'spl_autoload_register',
  'class_alias',
];

const OUTCOMES = [
  ['Test\\PassedSubscriber', 'Test\\Passed', 'passed'],
  ['Test\\FailedSubscriber', 'Test\\Failed', 'failed'],
  ['Test\\ErroredSubscriber', 'Test\\Errored', 'error'],
  ['Test\\SkippedSubscriber', 'Test\\Skipped', 'skipped'],
  ['Test\\MarkedIncompleteSubscriber', 'Test\\MarkedIncomplete', 'skipped'],
];

// Fonctions désactivées : pas de processus, pas de réseau, pas d'e-mail.
const DISABLED_FUNCTIONS = [
  'proc_open',
  'proc_close',
  'proc_get_status',
  'proc_terminate',
  'proc_nice',
  'exec',
  'shell_exec',
  'system',
  'passthru',
  'popen',
  'pcntl_exec',
  'curl_init',
  'curl_exec',
  'curl_multi_exec',
  'curl_multi_init',
  'curl_share_init',
  'fsockopen',
  'pfsockopen',
  'stream_socket_client',
  'stream_socket_server',
  'stream_socket_pair',
  'socket_create',
  'socket_connect',
  'mysqli_connect',
  'mysqli_real_connect',
  'mysqli_init',
  'mail',
  'mb_send_mail',
  'dl',
  'putenv',
  'phpinfo',
].join(',');
// Classes inutiles pour apprendre et dangereuses ici : réseau (mysqli, SOAP), mémoire hors limite (Imagick).
const DISABLED_CLASSES = ['mysqli', 'SoapClient', 'SoapServer', 'Imagick', 'ImagickDraw', 'ImagickPixel', 'ImagickPixelIterator', 'ImagickKernel'].join(',');

const PHAR_URL = new URL('../assets/phpunit-10.5.phar', import.meta.url);
const ENOSPC = 51; // code errno d'Emscripten

/** Plafonne la croissance de toute mémoire WebAssembly créée dans ce thread. */
function capWasmMemory(maxBytes, onLimit) {
  const grow = WebAssembly.Memory.prototype.grow;
  WebAssembly.Memory.prototype.grow = function (deltaPages) {
    if (this.buffer.byteLength + deltaPages * 65536 > maxBytes) {
      onLimit();
      throw new RangeError('Level Up : mémoire maximale atteinte');
    }
    return grow.call(this, deltaPages);
  };
}

/** Quota d'écriture dans MEMFS (les fichiers vivent dans la mémoire du serveur, hors de toute limite). */
function capFilesystem(FS, maxBytes, onLimit) {
  const ops = FS.filesystems.MEMFS.ops_table;
  let used = 0;
  const charge = (bytes) => {
    if (bytes <= 0) return;
    if (used + bytes > maxBytes) {
      onLimit();
      throw new FS.ErrnoError(ENOSPC);
    }
    used += bytes;
  };
  const write = ops.file.stream.write;
  ops.file.stream.write = function (stream, buffer, offset, length, position, canOwn) {
    charge(position + length - (stream.node.usedBytes ?? 0));
    return write.call(this, stream, buffer, offset, length, position, canOwn);
  };
  const setattr = ops.file.node.setattr;
  ops.file.node.setattr = function (node, attr) {
    if (attr && attr.size !== undefined && attr.size !== null) charge(attr.size - (node.usedBytes ?? 0));
    return setattr.call(this, node, attr);
  };
}

/** Garde les premiers octets d'un flux (stdout, stderr) et jette le reste au lieu de l'accumuler. */
function capStream(module, prop, maxBytes, onLimit) {
  let inner;
  let seen = 0;
  const capped = (chunk) => {
    const room = maxBytes - seen;
    seen += chunk.length;
    if (room <= 0) return onLimit();
    if (chunk.length > room) {
      onLimit();
      chunk = chunk.subarray(0, room);
    }
    inner?.(chunk);
  };
  Object.defineProperty(module, prop, {
    configurable: true,
    get: () => (inner ? capped : undefined),
    set: (fn) => {
      inner = fn;
    },
  });
}

async function main() {
  const { files, testsDir, bootstrap, skip = [] } = workerData;
  // php-wasm choisit sa variante JSPI quand Node la propose (Node 24) : WebAssembly y tourne sur une pile
  // secondaire de 984 Kio, indépendante de celle du thread, qu'une récursion à travers array_map ou usort
  // épuise avant le garde-fou de PHP. La variante asyncify utilise la pile du thread (8 Mo, voir
  // index.js) : même comportement, mesuré, quelle que soit la version de Node. Ce thread seulement.
  delete WebAssembly.Suspending;
  const limits = new Set();

  capWasmMemory(LIMITS.wasmMemoryBytes, () => limits.add('memory'));
  const runtime = await loadNodeRuntime('8.3', {
    emscriptenOptions: {
      processId: 1,
      // Sinon getenv('_') révèle le chemin du serveur.
      thisProgram: 'php',
      // /dev/tty, /dev/stdout et /dev/stderr d'Emscripten écrivent par défaut dans les journaux du serveur.
      print: () => {},
      printErr: () => {},
    },
  });
  const php = new PHP(runtime);
  const mod = php[__private__dont__use];

  // php-wasm relaie les sockets de PHP vers de vraies connexions TCP du serveur (mysqli, PDO…) :
  // on coupe ce relais. Plus aucune connexion sortante n'est possible.
  mod.outboundNetworkProxyServer?.closeAllConnections?.();
  mod.outboundNetworkProxyServer?.close();
  if (mod.websocket) mod.websocket.url = () => 'ws://127.0.0.1:1/';

  php.mkdir('/opt');
  php.writeFile('/opt/phpunit.phar', new Uint8Array(await readFile(PHAR_URL)));
  await setPhpIniEntries(php, {
    allow_url_fopen: '0',
    allow_url_include: '0',
    disable_functions: DISABLED_FUNCTIONS,
    disable_classes: DISABLED_CLASSES,
    memory_limit: '128M',
    display_errors: '1',
    html_errors: '0',
    log_errors: '0',
    error_reporting: 'E_ALL',
    'zend.max_allowed_stack_size': String(LIMITS.stackBytes),
    // Le cache d'opcodes sur disque (/internal/shared/opcache) exposerait les tests compilés.
    'opcache.enable': '0',
    'opcache.enable_cli': '0',
  });
  // Filet de sécurité : si un processus était quand même demandé, on refuse immédiatement.
  php.setSpawnHandler(() => {
    throw new Error('Processus interdits dans le bac à sable.');
  });
  php.mkdir('/app');
  for (const [path, content] of Object.entries(files)) {
    const full = `/app/${path}`;
    php.mkdir(full.slice(0, full.lastIndexOf('/')));
    php.writeFile(full, content);
  }
  const testFiles = Object.keys(files)
    .filter((f) => f.startsWith(`${testsDir}/`) && f.endsWith('.php'))
    .map((f) => `/app/${f}`);

  // Secret de cette exécution : seul le script de lancement le connaît (lu puis effacé avant
  // que le code de l'apprenant ne s'exécute). Un message sans ce secret est ignoré.
  const nonce = randomBytes(32).toString('hex');
  php.mkdir('/internal/level-up');
  php.writeFile('/internal/level-up/nonce', nonce);
  // Second secret, pour les seuls événements d'avancement. Il vit dans des objets abonnés aux
  // événements de PHPUnit, que la réflexion peut atteindre : il ne doit pas permettre de forger le
  // rapport final. Un événement forgé ne peut que changer l'affichage d'une exécution interrompue,
  // qui n'est jamais une réussite (voir index.js).
  const progressNonce = randomBytes(32).toString('hex');
  php.writeFile('/internal/level-up/progress', progressNonce);

  capFilesystem(mod.FS, LIMITS.fsWriteBytes, () => limits.add('disk'));
  capStream(mod, 'onStdout', LIMITS.outputBytes, () => limits.add('output'));
  capStream(mod, 'onStderr', LIMITS.outputBytes, () => limits.add('output'));

  // 1. Vérification de syntaxe du code de l'apprenant, pour un message précis (fichier, ligne).
  const learnerFiles = Object.keys(files).filter((f) => f.endsWith('.php') && !f.startsWith(`${testsDir}/`));
  // Puis vérification statique (audit du 15 décembre 2026, SITE-01) : rien de ce qui sert à inspecter ou réécrire
  // PHPUnit (réflexion, classes internes de PHPUnit, pile d'appels, appels à nom calculé…) n'est utile à un exercice.
  // Au premier lancement seulement : les fichiers ne changent pas entre les reprises (skip vient de l'hôte).
  const lint =
    skip.length > 0
      ? { text: '' }
      : await php.run({
          code: `<?php
foreach (${JSON.stringify(learnerFiles)} as $f) {
  try { $tokens = token_get_all(file_get_contents('/app/' . $f), TOKEN_PARSE); }
  catch (ParseError $e) { echo json_encode(['file' => $f, 'line' => $e->getLine(), 'message' => $e->getMessage()]); exit; }
  $tokens = array_values(array_filter($tokens, fn ($t) => !is_array($t) || !in_array($t[0], [T_WHITESPACE, T_COMMENT, T_DOC_COMMENT], true)));
  $deny = ${JSON.stringify(PHP_DENIED_FUNCTIONS)};
  $refuse = static function (string $what, int $line) use ($f): void {
    echo json_encode(['forbidden' => true, 'file' => $f, 'line' => $line, 'what' => $what]);
    exit;
  };
  foreach ($tokens as $i => $t) {
    if (!is_array($t)) continue;
    [$kind, $text, $line] = $t;
    $name = strtolower(ltrim($text, '\\\\'));
    $next = $tokens[$i + 1] ?? null;
    if (in_array($kind, [T_STRING, T_NAME_QUALIFIED, T_NAME_FULLY_QUALIFIED, T_NAME_RELATIVE], true)) {
      if (preg_match('/^(reflection|phpunit|sebastianbergmann)/', $name) || in_array($name, $deny, true)) $refuse($text, $line);
      if ($name === 'closure' && is_array($next) && $next[0] === T_DOUBLE_COLON) $refuse('Closure::', $line);
    } elseif ($kind === T_EVAL) {
      $refuse('eval', $line);
    } elseif ($kind === T_CONSTANT_ENCAPSED_STRING && preg_match('/reflection|phpunit|sebastianbergmann/i', $text)) {
      $refuse($text, $line);
    } elseif ($kind === T_NEW && ($next === '(' || (is_array($next) && $next[0] === T_VARIABLE))) {
      $refuse('new avec un nom de classe calculé', $line);
    } elseif ($kind === T_VARIABLE && is_array($next) && $next[0] === T_DOUBLE_COLON && $text !== '$this'
      && !(is_array($tokens[$i + 2] ?? null) && strtolower($tokens[$i + 2][1]) === 'class'
        && ($tokens[$i + 3] ?? null) !== '(')) {
      // $objet::class ne fait que lire un nom de classe ; $nom::methode() appelle une classe au nom calculé.
      $refuse($text . '::', $line);
    }
  }
}`,
        });
  if (lint.text.trim().startsWith('{')) {
    const found = JSON.parse(lint.text);
    if (found.forbidden) parentPort.postMessage({ forbidden: { file: found.file, line: found.line, what: String(found.what).slice(0, 80) } });
    else parentPort.postMessage({ syntaxError: found });
    return;
  }

  // 2. Exécution de PHPUnit.
  const junitPath = `/tmp/junit-${randomBytes(8).toString('hex')}.xml`;
  const args = ['phpunit', '--no-progress', '--colors=never', '--do-not-cache-result', '--log-junit', junitPath];
  if (bootstrap) args.push('--bootstrap', `/app/${bootstrap}`);
  // Reprise après un arrêt : les tests déjà joués (ou fautifs) sont exclus.
  if (skip.length > 0) {
    const ids = skip.map((id) => String(id).replace(/[.\\+*?[^\]$(){}=!<>|:\-#/]/g, '\\$&')).join('|');
    args.push('--filter', `/^(?!(?:${ids})(?: with data set .*)?$)/s`);
  }
  args.push(`/app/${testsDir}`);
  // Tout se passe dans une fonction : ses variables locales (secret, liste des tests attendus)
  // sont hors de portée du code de l'apprenant ($GLOBALS, get_defined_vars, debug_backtrace).
  const code = `<?php
(static function (): void {
  $nonce = file_get_contents('/internal/level-up/nonce');
  unlink('/internal/level-up/nonce');
  $argv = ${JSON.stringify(args)};
  $_SERVER['argv'] = $argv;
  $_SERVER['argc'] = count($argv);
  require 'phar:///opt/phpunit.phar/vendor/autoload.php';
  $progress = file_get_contents('/internal/level-up/progress');
  unlink('/internal/level-up/progress');

  // Les classes de test sont compilées AVANT tout code de l'apprenant, puis leurs fichiers sont
  // vidés : réécrire un test n'a plus d'effet, et la source (valeurs attendues) n'est plus lisible.
  // PHPUnit retrouve ensuite ces classes déjà chargées grâce à leur nom de fichier.
  $before = get_declared_classes();
  foreach (${JSON.stringify(testFiles)} as $file) { require_once $file; }
  $expected = [];
  $map = [];
  foreach (array_diff(get_declared_classes(), $before) as $class) {
    $r = new ReflectionClass($class);
    $map[$r->getFileName()][] = $class;
    if ($r->isAbstract() || !$r->isSubclassOf(\\PHPUnit\\Framework\\TestCase::class)) continue;
    foreach ($r->getMethods(ReflectionMethod::IS_PUBLIC) as $m) {
      if ($m->isStatic() || $m->getDeclaringClass()->getName() === \\PHPUnit\\Framework\\TestCase::class) continue;
      $isTest = str_starts_with($m->getName(), 'test')
        || $m->getAttributes(\\PHPUnit\\Framework\\Attributes\\Test::class) !== []
        || str_contains((string) $m->getDocComment(), '@test');
      if ($isTest) $expected[] = $class . '::' . $m->getName();
    }
  }
  // Sans cela, PHPUnit 10.5 ne retrouve que le premier fichier déjà chargé (voir TestSuiteLoader).
  $loaderMap = new ReflectionProperty(\\PHPUnit\\Runner\\TestSuiteLoader::class, 'fileToClassesMap');
  $loaderMap->setValue(null, $map + $loaderMap->getValue());
  foreach (${JSON.stringify(testFiles)} as $file) {
    file_put_contents($file, "<?php\\n// Contenu retiré pendant l'exécution.\\n");
  }

  // Avancement test par test : si l'exécution s'arrête (délai, mémoire, exit…), les tests finis
  // avant l'arrêt gardent leur résultat et le test en cours est identifié.
  $send = static function (array $event) use ($progress): void {
    \\post_message_to_js(json_encode(['progress' => $progress] + $event, JSON_INVALID_UTF8_SUBSTITUTE));
  };
  $send(['event' => 'plan', 'expected' => $expected]);
  $describe = static function ($event, string $status): array {
    $test = $event->test();
    $out = ['event' => 'done', 'id' => $test->isTestMethod() ? $test->className() . '::' . $test->methodName() : $test->id(), 'status' => $status];
    if (method_exists($event, 'throwable')) {
      $t = $event->throwable();
      $out['message'] = substr($test->id() . "\\n" . trim($t->description() . PHP_EOL . $t->stackTrace()), 0, 20000);
      $out['type'] = $t->className();
    }
    return $out;
  };
  $facade = \\PHPUnit\\Event\\Facade::instance();
  $facade->registerSubscriber(new class($send) implements \\PHPUnit\\Event\\Test\\PreparationStartedSubscriber {
    public function __construct(private readonly \\Closure $send) {}
    public function notify(\\PHPUnit\\Event\\Test\\PreparationStarted $event): void {
      $test = $event->test();
      ($this->send)(['event' => 'start', 'id' => $test->isTestMethod() ? $test->className() . '::' . $test->methodName() : $test->id()]);
    }
  });
${OUTCOMES.map(
  ([iface, ev, status]) => `  $facade->registerSubscriber(new class($send, $describe) implements \\PHPUnit\\Event\\${iface} {
    public function __construct(private readonly \\Closure $send, private readonly \\Closure $describe) {}
    public function notify(\\PHPUnit\\Event\\${ev} $event): void { ($this->send)(($this->describe)($event, '${status}')); }
  });`,
).join('\n')}

  // Ce que le code de l'apprenant affiche pendant un test (echo, print, var_dump) : relayé pour être montré sous
  // ce test, sur les tests visibles seulement (le correcteur du contenu ne le garde pas pour les tests cachés).
  $facade->registerSubscriber(new class($send) implements \\PHPUnit\\Event\\Test\\PrintedUnexpectedOutputSubscriber {
    public function __construct(private readonly \\Closure $send) {}
    public function notify(\\PHPUnit\\Event\\Test\\PrintedUnexpectedOutput $event): void {
      ($this->send)(['event' => 'output', 'text' => substr($event->output(), 0, ${LIMITS.printedChars})]);
    }
  });

  try {
    (new \\PHPUnit\\TextUI\\Application())->run($argv);
  } catch (\\Throwable $e) {
    echo "\\n[level-up] ", get_class($e), ': ', $e->getMessage();
  }
  $junit = is_file(${JSON.stringify(junitPath)}) ? (string) file_get_contents(${JSON.stringify(junitPath)}) : '';

  // Contrôles d'intégrité (SITE-01) : le rapport JUnit est recoupé avec le résultat tenu par PHPUnit, et l'on
  // vérifie qu'aucun abonné aux événements ni comparateur n'a été ajouté par le code de l'apprenant.
  $integrity = ['problems' => [], 'failed' => [], 'run' => -1];
  try {
    $result = \\PHPUnit\\TestRunner\\TestResult\\Facade::result();
    $integrity['run'] = $result->numberOfTestsRun();
    $events = [];
    $all = [$result->testErroredEvents(), $result->testFailedEvents()];
    array_walk_recursive($all, static function ($e) use (&$events): void { $events[] = $e; });
    foreach ($events as $event) {
      if (!method_exists($event, 'test')) continue;
      $test = $event->test();
      $integrity['failed'][] = $test->isTestMethod() ? $test->className() . '::' . $test->name() : $test->id();
    }
    $factory = \\SebastianBergmann\\Comparator\\Factory::getInstance();
    $custom = new ReflectionProperty($factory, 'customComparators');
    foreach ($custom->getValue($factory) as $c) { $integrity['problems'][] = 'comparator'; }
    // Abonnés et traceurs : seuls ceux de PHPUnit (archive phar) et de ce lanceur sont légitimes.
    $trusted = static function (object $o): bool {
      $file = (string) (new ReflectionObject($o))->getFileName();
      return $file === '' || str_starts_with($file, 'phar://') || str_starts_with($file, '/internal/');
    };
    $facade = \\PHPUnit\\Event\\Facade::instance();
    $prop = static function (object $o, string $name) {
      for ($r = new ReflectionObject($o); $r; $r = $r->getParentClass()) {
        if ($r->hasProperty($name)) { $p = $r->getProperty($name); return $p->isInitialized($o) ? $p->getValue($o) : null; }
      }
      return null;
    };
    $deferring = $prop($facade, 'deferringDispatcher');
    $direct = is_object($deferring) ? $prop($deferring, 'dispatcher') : null;
    foreach ([$facade, $deferring, $direct, $prop($facade, 'emitter')] as $o) {
      if (is_object($o) && !$trusted($o)) $integrity['problems'][] = get_class($o);
    }
    if (is_object($direct)) {
      foreach ((array) $prop($direct, 'subscribers') as $list) {
        foreach ((array) $list as $sub) { if (is_object($sub) && !$trusted($sub)) $integrity['problems'][] = 'subscriber'; }
      }
      foreach ((array) $prop($direct, 'tracers') as $tracer) {
        if (is_object($tracer) && !$trusted($tracer)) $integrity['problems'][] = 'tracer';
      }
    }
  } catch (\\Throwable $e) {
    $integrity['problems'][] = 'integrity-check: ' . get_class($e);
  }
  \\post_message_to_js(json_encode(['nonce' => $nonce, 'expected' => $expected, 'junit' => $junit, 'integrity' => $integrity], JSON_INVALID_UTF8_SUBSTITUTE));
})();`;

  let report;
  let relayed = 0;
  php.onMessage((data) => {
    try {
      const msg = JSON.parse(String(data));
      if (msg && msg.nonce === nonce && report === undefined) report = { expected: msg.expected, junit: msg.junit, integrity: msg.integrity };
      else if (msg && msg.progress === progressNonce && relayed < LIMITS.progressEvents) {
        relayed++;
        const event = progressEvent(msg);
        if (event) parentPort.postMessage({ progress: event });
      }
    } catch {
      // Message de l'apprenant : ignoré.
    }
    return '';
  });

  let output = '';
  let trap;
  try {
    const response = await php.run({ code });
    output = response.text;
  } catch (e) {
    // php-wasm lève une exception quand PHP s'arrête sur une erreur fatale (syntaxe, mémoire…),
    // ou quand WebAssembly lui-même s'arrête (pile épuisée : « Maximum call stack size exceeded »…).
    output = String(e?.response?.text ?? '') + '\n' + String(e?.response?.errors ?? e?.message ?? e);
    if (!e?.response) trap = String(e?.message ?? e).slice(0, 200);
  }
  output = output.slice(0, LIMITS.outputBytes);

  if (!report) {
    // PHPUnit n'est pas allé au bout (exit(), erreur fatale, mémoire…) : un éventuel rapport JUnit
    // présent sur le disque n'est pas pris en compte, il a pu être écrit par le code de l'apprenant.
    parentPort.postMessage({ output, tests: [], completed: false, limits: [...limits], ...(trap ? { trap } : {}) });
    return;
  }
  const tests = summarize(report);
  parentPort.postMessage({
    output,
    tests,
    expected: report.expected,
    completed: true,
    limits: [...limits],
    ...(tampered(report, tests) ? { tampered: true } : {}),
  });
}

/** Événement d'avancement relayé au thread principal : forme vérifiée, tailles bornées. */
function progressEvent(msg) {
  const str = (v, max) => (typeof v === 'string' ? v.slice(0, max) : undefined);
  if (msg.event === 'plan' && Array.isArray(msg.expected)) {
    return {
      event: 'plan',
      expected: msg.expected
        .slice(0, LIMITS.maxTests)
        .map((id) => str(id, 500))
        .filter(Boolean),
    };
  }
  if (msg.event === 'output') {
    const text = str(msg.text, LIMITS.printedChars);
    return text ? { event: 'output', text } : undefined;
  }
  const id = str(msg.id, 500);
  if (!id) return undefined;
  if (msg.event === 'start') return { event: 'start', id };
  if (msg.event === 'done' && ['passed', 'failed', 'error', 'skipped'].includes(msg.status)) {
    const event = { event: 'done', id, status: msg.status };
    const message = str(msg.message, 20000);
    if (message !== undefined) {
      const cleaned = cleanMessage(message, id.split('::')[0]);
      event.message = cleaned.length > LIMITS.messageChars ? `${cleaned.slice(0, LIMITS.messageChars)}\n… (message tronqué)` : cleaned;
    }
    const type = str(msg.type, 200);
    if (type) event.type = type;
    return event;
  }
  return undefined;
}

/**
 * Vrai si le rapport JUnit contredit le résultat tenu par PHPUnit (un test « réussi » dans l'un, en échec dans
 * l'autre), ou si le code de l'apprenant a ajouté un abonné aux événements ou un comparateur.
 */
function tampered({ integrity }, tests) {
  if (!integrity || typeof integrity !== 'object') return true;
  if (Array.isArray(integrity.problems) && integrity.problems.length > 0) return true;
  const failed = new Set(Array.isArray(integrity.failed) ? integrity.failed.map(String) : []);
  return tests.some((t) => t.status === 'passed' && failed.has(`${t.className}::${t.name}`));
}

/** Garde uniquement les tests attendus (ceux des fichiers de tests) et tronque les messages. */
function summarize({ expected, junit }) {
  const wanted = new Set(Array.isArray(expected) ? expected : []);
  const baseName = (name) => name.replace(/ with data set .*$/s, '');
  const tests = [];
  for (const t of parseJUnit(String(junit ?? ''))) {
    const id = `${t.className}::${baseName(t.name)}`;
    if (!wanted.has(id)) continue;
    if (tests.length >= LIMITS.maxTests) continue;
    if (t.message !== undefined && t.message.length > LIMITS.messageChars) {
      t.message = `${t.message.slice(0, LIMITS.messageChars)}\n… (message tronqué)`;
    }
    tests.push(t);
  }
  return tests;
}

main().catch((e) => parentPort.postMessage({ internalError: String(e?.stack ?? e) }));
