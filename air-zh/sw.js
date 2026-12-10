const base = self.registration.scope;
const prefix = 'airkey-suite-zh:' + base + ':';
const cacheName = prefix + 'manual-1796946';
const paths = [
  "icon-192.png",
  "icon-512.png",
  "index.html",
  "manifest.webmanifest",
  "../ahu-report/index-zh.html",
  "../ahu-report/outdoor-zh.html",
  "../air-flow/index-zh.html",
  "../air-network/index-zh.html",
  "../particle-model/index-zh.html",
  "../service-fluid/index-zh.html"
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
