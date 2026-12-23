// Thread de travail : exécute le lanceur Python (runner.py) dans CPython WASI, puis renvoie un résultat compact.
// Le thread principal le termine si le délai est dépassé (boucle infinie, etc.).
//
// Pourquoi c'est sûr : le module WebAssembly n'importe QUE les fonctions WASI fournies ici par
// @bjorn3/browser_wasi_shim. Le système de fichiers est un arbre en mémoire construit pour cette exécution
// (aucun fichier du serveur), les sockets ne sont pas implémentées, aucune variable d'environnement n'est
// transmise. Contrairement à Pyodide, il n'existe aucun pont de Python vers JavaScript.
import { parentPort, workerData } from 'node:worker_threads';
import { randomBytes } from 'node:crypto';
import { WASI, File, OpenFile, ConsoleStdout, PreopenDirectory, Directory } from '@bjorn3/browser_wasi_shim';

/** Limites d'une exécution (la mémoire WebAssembly est plafonnée dans le module lui-même, voir wasm.js). */
export const LIMITS = {
  /** Octets que Python peut écrire dans le système de fichiers en mémoire. */
  fsWriteBytes: 32 * 1024 * 1024,
  /** Octets lus sur la sortie standard (rapport du lanceur compris). */
  stdoutBytes: 8 * 1024 * 1024,
  /** Octets gardés de la sortie d'erreur (trace d'un plantage de l'interpréteur). */
  stderrBytes: 16 * 1024,
  /** Nombre maximal de cas de test renvoyés. */
  maxTests: 500,
};

const enc = new TextEncoder();
const dec = new TextDecoder('utf-8', { fatal: false });

/** Quota d'écriture dans les fichiers en mémoire : chaque agrandissement de fichier est décompté. */
function capFilesystem(maxBytes, onLimit) {
  let used = 0;
  const ERRNO_NOSPC = 51;
  const charge = (grow) => {
    if (grow <= 0) return true;
    if (used + grow > maxBytes) {
      onLimit();
      return false;
    }
    used += grow;
    return true;
  };
  const proto = OpenFile.prototype;
  const write = proto.fd_write;
  proto.fd_write = function (data) {
    if (!charge(Number(this.file_pos) + data.byteLength - this.file.data.byteLength)) return { ret: ERRNO_NOSPC, nwritten: 0 };
    return write.call(this, data);
  };
  const pwrite = proto.fd_pwrite;
  proto.fd_pwrite = function (data, offset) {
    if (!charge(Number(offset) + data.byteLength - this.file.data.byteLength)) return { ret: ERRNO_NOSPC, nwritten: 0 };
    return pwrite.call(this, data, offset);
  };
  const setSize = proto.fd_filestat_set_size;
  proto.fd_filestat_set_size = function (size) {
    if (!charge(Number(size) - this.file.data.byteLength)) return ERRNO_NOSPC;
    return setSize.call(this, size);
  };
}

/**
 * Lit les événements d'avancement du lanceur (lignes « marqueur {"event": …} ») dans la sortie standard, quelle
 * que soit la façon dont elle est découpée. Une ligne démesurée sans fin de ligne est abandonnée.
 */
function progressReader(marker, onEvent) {
  const decoder = new TextDecoder('utf-8', { fatal: false });
  let pending = '';
  return (chunk) => {
    pending += decoder.decode(chunk, { stream: true });
    const lines = pending.split('\n');
    pending = lines.pop() ?? '';
    if (pending.length > 1024 * 1024) pending = '';
    for (const line of lines) {
      if (!line.startsWith(marker)) continue;
      try {
        const payload = JSON.parse(line.slice(marker.length));
        if (payload && typeof payload.event === 'string') onEvent(payload);
      } catch {
        // Ligne illisible : ignorée.
      }
    }
  };
}

/** Flux de sortie qui garde les premiers octets et jette le reste. */
function capturedStream(maxBytes, onLimit, onChunk) {
  const chunks = [];
  let size = 0;
  const fd = new ConsoleStdout((chunk) => {
    onChunk?.(chunk);
    const room = maxBytes - size;
    size += chunk.byteLength;
    if (room <= 0) return onLimit();
    if (chunk.byteLength > room) onLimit();
    chunks.push(chunk.slice(0, room));
  });
  return { fd, text: () => dec.decode(Buffer.concat(chunks)) };
}

/** { 'a/b.py': '…' } → arbre de répertoires en mémoire. */
function buildTree(files) {
  const root = new Map();
  for (const [path, content] of Object.entries(files)) {
    const parts = path.split('/');
    let dir = root;
    for (const part of parts.slice(0, -1)) {
      let next = dir.get(part);
      if (!next) {
        next = new Directory(new Map());
        dir.set(part, next);
      }
      dir = next.contents;
    }
    dir.set(parts.at(-1), new File(enc.encode(content)));
  }
  return root;
}

async function main() {
  const { module, runner, files, config } = workerData;
  const limits = new Set();
  capFilesystem(LIMITS.fsWriteBytes, () => limits.add('disk'));

  // Secret de cette exécution, lu par le lanceur sur l'entrée standard puis fermé.
  const nonce = randomBytes(24).toString('hex');
  const marker = `@@level-up:${nonce} `;
  // Avancement test par test, relayé au fil de l'exécution : si le thread est arrêté (délai dépassé), le thread
  // principal sait déjà quels tests ont fini et lequel était en cours.
  const progress = progressReader(marker, (event) => parentPort.postMessage({ progress: event }));
  const stdout = capturedStream(LIMITS.stdoutBytes, () => limits.add('output'), progress);
  const stderr = capturedStream(LIMITS.stderrBytes, () => {});
  const fds = [
    new OpenFile(new File(enc.encode(`${nonce}\n`), { readonly: true })),
    stdout.fd,
    stderr.fd,
    new PreopenDirectory('/app', buildTree(files)),
    new PreopenDirectory('/opt/level-up', new Map([['runner.py', new File(enc.encode(runner), { readonly: true })]])),
  ];
  const args = ['python', '-I', '-B', '-X', 'utf8', '/opt/level-up/runner.py', JSON.stringify(config)];
  const wasi = new WASI(args, [], fds, { debug: false });
  const instance = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: wasi.wasiImport });

  let exitCode;
  let crash;
  try {
    exitCode = wasi.start(instance);
  } catch (e) {
    // Piège WebAssembly : pile épuisée (récursion trop profonde), mémoire, instruction « unreachable »…
    // La pile C de CPython vit dans la mémoire linéaire, sous la mémoire de départ : la dépasser fait lire ou écrire
    // hors des bornes. C'est la seule cause réaliste d'un tel piège ; une allocation refusée donne une MemoryError.
    const message = String(e?.message);
    crash = e instanceof RangeError || /out of bounds|stack/i.test(message) ? 'stack' : /memory/i.test(message) ? 'memory' : 'crash';
    if (crash !== 'crash') limits.add(crash);
  }

  // Le rapport final est la ligne marquée qui n'est pas un événement d'avancement.
  let report;
  for (const line of stdout.text().split('\n')) {
    if (!line.startsWith(marker)) continue;
    try {
      const payload = JSON.parse(line.slice(marker.length));
      if (payload && typeof payload === 'object' && payload.event === undefined) report = payload;
    } catch {
      // Ligne illisible : ignorée.
    }
  }
  const tail = stderr.text();
  if (!report && /MemoryError/.test(tail)) limits.add('memory');
  parentPort.postMessage({ report, exitCode, crash, stderr: tail.slice(-4000), limits: [...limits] });
}

main().catch((e) => parentPort.postMessage({ internalError: String(e?.stack ?? e) }));
