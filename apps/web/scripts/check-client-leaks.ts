// Vérifie, après `vite build`, qu'aucune solution, aucun commentaire de solution, aucun test caché ni aucune donnée
// cachée ne figure dans ce qui est servi au navigateur. Échoue (code 1) à la moindre trace.
//
//   node scripts/check-client-leaks.ts
//
// Contrôle témoin : les mêmes marqueurs doivent être trouvés dans le code serveur, où le contenu est embarqué.
// Sinon le contrôle ne prouverait rien (marqueurs mal formés, format de construction changé…).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import type { ContentBundle } from '@level-up/content';
import { findLeaks, leakMarkers, type LeakMarker } from '../src/lib/server/modules/catalog/leak-markers.ts';

const root = new URL('..', import.meta.url).pathname;
const TEXT = /\.(js|mjs|cjs|css|html?|json|svg|txt|map|xml|webmanifest)$/;

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : TEXT.test(name) ? [path] : [];
  });
}

function scan(dirs: string[], markers: LeakMarker[]) {
  const found: { file: string; marker: LeakMarker }[] = [];
  let count = 0;
  for (const dir of dirs) {
    for (const file of files(dir)) {
      count++;
      for (const marker of findLeaks(readFileSync(file, 'utf8'), markers)) found.push({ file: relative(root, file), marker });
    }
  }
  return { found, count };
}

const bundlePath = join(root, 'src/lib/server/generated/content.json');
const clientDirs = ['.svelte-kit/output/client', '.vercel/output/static'].map((d) => join(root, d)).filter((d) => existsSync(d));
const serverDir = join(root, '.svelte-kit/output/server');
if (!existsSync(bundlePath) || clientDirs.length === 0 || !existsSync(serverDir)) {
  console.error('Construis d’abord l’application : pnpm --filter @level-up/web build');
  process.exit(1);
}

const bundle = JSON.parse(readFileSync(bundlePath, 'utf8')) as ContentBundle;
// Sujets d'épreuve compris : leur solution et leurs tests cachés ne doivent jamais atteindre le navigateur.
const all = [...bundle.exercises, ...bundle.exams.flatMap((e) => e.subjects)];
const markers = leakMarkers(all);
const perExercise = all.map((e) => [e.slug, markers.filter((m) => m.exercise === e.slug).length] as const);
const empty = perExercise.filter(([, n]) => n === 0);
if (empty.length > 0) {
  console.error(`Aucun marqueur pour : ${empty.map(([s]) => s).join(', ')}. Le contrôle ne prouverait rien.`);
  process.exit(1);
}

const server = scan([serverDir], markers);
const seenOnServer = new Set(server.found.map((f) => f.marker.text));
const unseen = markers.filter((m) => !seenOnServer.has(m.text));
if (unseen.length > 0) {
  console.error('Contrôle témoin en échec : ces marqueurs sont introuvables dans le code serveur, où le contenu est embarqué.');
  console.error('La recherche ne les reconnaîtrait donc pas non plus côté client :');
  for (const m of unseen) console.error(`  ${m.exercise}, ${m.source} : « ${m.text} »`);
  process.exit(1);
}

const client = scan(clientDirs, markers);
if (client.found.length > 0) {
  console.error('FUITE : du contenu réservé au serveur figure dans les fichiers servis au navigateur.');
  for (const { file, marker } of client.found) console.error(`  ${file} : ${marker.exercise}, ${marker.source} : « ${marker.text} »`);
  process.exit(1);
}

console.log(
  `Aucune fuite : ${markers.length} marqueurs (${perExercise.map(([s, n]) => `${s} ${n}`).join(', ')}) absents de ` +
    `${client.count} fichiers client ; contrôle témoin : tous trouvés dans le code serveur.`,
);
