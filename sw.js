// This service worker used to control the whole site at scope "/". The English
// launcher has moved to /en/ to give it its own, non-overlapping install scope
// (see docs commit message for why). This replacement does one thing: unregister
// itself and clear its old caches, so any browser that still has the old root-scoped
// worker installed cleans up and falls back to plain network requests for "/",
// which now just serves a small redirect page to /en/.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.map(key => caches.delete(key))))
      .then(() => self.registration.unregister())
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then(clientsList => clientsList.forEach(client => client.navigate(client.url)))
  );
});
