// Processus hôte d'une seule exécution de PHPUnit. Il lance le thread de travail (worker.js) avec les limites
// reçues, relaie ses messages au serveur, puis le serveur le tue. Chaque exécution a ainsi son propre moteur V8 :
// rien n'est partagé d'une exécution à l'autre, et un plantage du moteur n'emporte que ce processus (voir index.js).
import { Worker } from 'node:worker_threads';

process.once('message', ({ worker, workerData, resourceLimits }) => {
  const thread = new Worker(new URL(worker), { workerData, resourceLimits, env: {} });
  thread.on('message', (msg) => process.send(msg));
  thread.once('error', (e) => process.send({ workerError: { code: e?.code, stack: String(e?.stack ?? e) } }));
  thread.once('exit', (code) => process.send({ workerExit: code }));
});
