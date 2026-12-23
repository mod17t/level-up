// Service worker : rend l'application installable et la garde utilisable par une mauvaise connexion.
// Seuls les fichiers publics de l'application (scripts, styles, polices, icônes) sont mis en cache, jamais une
// page ni une réponse du serveur : tes données et tes exercices ne restent pas sur l'appareil.
import { immutable, assets } from '$app/manifest';
import { version } from '$app/env';
import { self as sw } from '$app/service-worker';

const CACHE = `level-up-${version}`;
// Chemins relatifs à la racine du site (pas de chemin de base configuré).
const abs = (path: string) => (path.startsWith('/') ? path : `/${path}`);
const ASSETS = new Set([...immutable, ...assets].map((f) => abs(f.path)));
const OFFLINE = '/offline.html';

sw.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll([...ASSETS]))
      .then(() => sw.skipWaiting()),
  );
});

sw.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => sw.clients.claim()),
  );
});

sw.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== sw.location.origin) return;

  // Fichiers de l'application : immuables pour une version donnée, servis depuis le cache.
  if (ASSETS.has(url.pathname)) {
    event.respondWith(caches.match(url.pathname).then((hit) => hit ?? fetch(request)));
    return;
  }
  // Pages : toujours le réseau ; sans connexion, une page d'explication plutôt qu'une erreur du navigateur.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => (await caches.match(OFFLINE)) ?? Response.error()));
  }
});
