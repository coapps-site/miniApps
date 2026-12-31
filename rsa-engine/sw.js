// Cache Storage is shared across every service worker registered under this origin -- the
// launchers' own service workers (en/sw.js, air-zh/sw.js) keep their caches under their own
// "airkey-suite:"/"airkey-suite-zh:" prefixes. This worker's activate handler must only ever
// delete caches under ITS OWN prefix, never every cache it doesn't recognize, or it silently
// wipes out the launchers' offline installs whenever this engine's own cache version bumps.
const CACHE_PREFIX = 'rsa-engine:';
const CACHE_NAME = CACHE_PREFIX + 'v5';
const PRECACHE_URLS = [
  './',
  './index.html',
  './complex.html',
  // The -zh pages are served from this same directory and registered by this same worker
  // (there is no separate rsa-engine-zh/sw.js), but were missing from this list -- a first-time
  // visitor to index-zh.html/complex-zh.html got a registered, "ready" service worker that had
  // never actually cached either page, so the very first offline reload failed outright.
  './index-zh.html',
  './complex-zh.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/maskable-icon-512.png'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    // caches.match(request) with no cache name searches every cache in the origin, including
    // any older/foreign cache left over from a previous version naming scheme (e.g. the
    // pre-prefix "rsa-engine-v4") or another worker's cache -- it can return a stale response
    // even after this worker has moved on to a new CACHE_NAME. Scope the lookup to this
    // worker's own current cache only, so a stale entry elsewhere can never shadow a fresh one.
    caches.open(CACHE_NAME).then((cache) => cache.match(event.request)).then((cached) => {
      const fetchPromise = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
