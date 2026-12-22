const CACHE = 'expediente-santa-marta-7-3d-002';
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
  './motor.js',
  './material.js',
  '../ruta-libertad/icon-192.png',
  '../ruta-libertad/icon-512.png',
  ...['santamarta', 'florero', 'sanfelipe', 'vargas', 'boyaca', 'plaza', 'quinta'].map(
    (key) => '../ruta-libertad/modelos/' + key + '.glb',
  ),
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
  if (
    e.request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    !FILES.some((f) => new URL(f, self.registration.scope).pathname === url.pathname)
  )
    return;
  e.respondWith(
    caches
      .open(CACHE)
      .then(async (c) => (await c.match(e.request, { ignoreSearch: true })) || fetch(e.request)),
  );
});
