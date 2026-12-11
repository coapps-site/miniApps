const base = self.registration.scope;
const prefix = 'airkey-suite:' + base + ':';
const cacheName = prefix + 'en-move-179697';
const paths = [
  "../ahu-report/icon-192.png",
  "../ahu-report/icon-512.png",
  "../ahu-report/index.html",
  "../ahu-report/manifest.webmanifest",
  "../ahu-report/outdoor.html",
  "../air-flow/icon-192.png",
  "../air-flow/icon-512.png",
  "../air-flow/index.html",
  "../air-flow/manifest.webmanifest",
  "../air-network/icon-192.png",
  "../air-network/icon-512.png",
  "../air-network/index.html",
  "../air-network/manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "index.html",
  "manifest.webmanifest",
  "../particle-model/icon-192.png",
  "../particle-model/icon-512.png",
  "../particle-model/index.html",
  "../particle-model/manifest.webmanifest",
  "../service-fluid/icon-192.png",
  "../service-fluid/icon-512.png",
  "../service-fluid/index.html",
  "../service-fluid/manifest.webmanifest"
];
const urls = new Set(paths.map(path => new URL(path, base).href));
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll([...urls])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = ''; url.hash = '';
  if (url.pathname.endsWith('/')) url.pathname += 'index.html';
  if (urls.has(url.href)) event.respondWith(caches.open(cacheName).then(cache => cache.match(url.href)).then(hit => hit || fetch(event.request)));
});
