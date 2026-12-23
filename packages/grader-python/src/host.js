// Processus hôte d'une seule exécution de l'interpréteur. Il compile python.wasm (vérifié et plafonné par le
// serveur), lance le thread de travail (worker.js), relaie ses messages, puis le serveur le tue. Chaque exécution a
// ainsi son propre moteur V8 : rien n'est partagé d'une exécution à l'autre, et un plantage du moteur n'emporte que
// ce processus (voir index.js).
import { Worker } from 'node:worker_threads';

process.once('message', async ({ worker, wasm, workerData, resourceLimits }) => {
  try {
    const module = await WebAssembly.compile(wasm);
    const thread = new Worker(new URL(worker), { workerData: { ...workerData, module }, resourceLimits, env: {} });
    thread.on('message', (msg) => process.send(msg));
    thread.once('error', (e) => process.send({ workerError: { code: e?.code, stack: String(e?.stack ?? e) } }));
    thread.once('exit', (code) => process.send({ workerExit: code }));
  } catch (e) {
    process.send({ workerError: { stack: String(e?.stack ?? e) } });
  }
});
