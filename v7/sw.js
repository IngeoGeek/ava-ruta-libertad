const CACHE = 'expediente-santa-marta-7-001';
const FILES = [
  './',
  './index.html',
  './puerto.css',
  './historia.js',
  './bahia.js',
  './gabinete.js',
  './juego.js',
  './taller.js',
  './registro.js',
  './rosa.svg',
  './rosa-192.png',
  './rosa-512.png',
  './manifest.webmanifest',
];
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('expediente-santa-marta-7-') && k !== CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  e.respondWith(
    caches
      .open(CACHE)
      .then(async (c) => (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)),
  );
});
