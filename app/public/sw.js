// Mode hors ligne : chaque page visitée reste utilisable sans réseau. Aucune donnée saisie n'est mise en cache.
const CACHE = 'sentineltools-v1';
const STATIC = /^\/_next\/static\//;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

async function trim(cache) {
  const keys = await cache.keys();
  if (keys.length > 600) await Promise.all(keys.slice(0, keys.length - 500).map((k) => cache.delete(k)));
}

async function respond(req, url) {
  const cache = await caches.open(CACHE);
  // Fichiers au nom haché : immuables, cache d'abord. Le reste : réseau d'abord, donc jamais de version périmée en ligne.
  if (STATIC.test(url.pathname)) {
    const hit = await cache.match(req);
    if (hit) return hit;
  }
  try {
    const res = await fetch(req);
    if (res.ok && res.type === 'basic' && !res.redirected && res.status === 200) {
      await cache.put(req, res.clone());
      await trim(cache);
    }
    return res;
  } catch (err) {
    const hit = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
    if (hit) return hit;
    const home = req.mode === 'navigate' ? await cache.match('/') : undefined;
    if (home) return home;
    throw err;
  }
}

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  // Les requêtes DoH (autre origine) ne passent jamais par le cache.
  if (e.request.method !== 'GET' || url.origin !== self.location.origin || e.request.headers.has('range') || url.pathname === '/healthz') return;
  e.respondWith(respond(e.request, url));
});
