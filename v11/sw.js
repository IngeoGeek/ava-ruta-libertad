// Guarda el juego para usarlo sin internet y lo mantiene al día. El armado pone la versión y las listas de archivos
const VER = '202612290000-09c4fe235b', N = 'ruta-v11-' + VER, L = ["manifest.webmanifest","datos/peinados.webp?v=278d1f8c","iconos/icono-180.png","iconos/icono-192.png","iconos/icono-512.png","iconos/icono-mascara-512.png"], V = ["voces/v0-a3927d46.mp3","voces/v1-84cb5455.mp3","voces/v2-8cd82a6b.mp3","voces/v3-af5e11c5.mp3","voces/v4-67cd6450.mp3","voces/v5-3d6705f3.mp3","voces/v6-c5a5e1ab.mp3","voces/v7-5c7eb731.mp3"];
const version = (t) => (/__VER='([^']+)'/.exec(t) || [])[1] || '', hoja = (t) => new Response(t, { headers: { 'content-type': 'text/html; charset=utf-8' } }), plazo = (ms) => new Promise((ok) => setTimeout(() => ok(null), ms));
// lo que cambia de nombre cuando cambia por dentro: si una versión anterior ya lo tenía, se copia y no se vuelve a descargar
const trae = async (c, u) => { if (/\?v=|^voces\//.test(u)) { try { const x = await caches.match(u); if (x) { await c.put(u, x); return; } } catch { /* la copia anterior no se pudo leer: se descarga */ } } const r = await fetch(u, { cache: 'reload' }); if (!r.ok) throw new Error(u); return c.put(u, r); };
const avisa = async () => { for (const w of await self.clients.matchAll({ type: 'window' })) w.postMessage({ v: VER }); };
self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(N); let t = ''; for (const k of await caches.keys()) try { const x = await (await caches.open(k)).match('index.html'); if (x) { const s = await x.text(); if (version(s) === VER) t = s; } } catch { /* otra pestaña la está escribiendo: se descarga */ }
  if (!t) { const r = await fetch('index.html?v=' + VER, { cache: 'reload' }); t = r.ok ? await r.text() : ''; } if (version(t) !== VER) throw new Error('Todavía no está completa la versión ' + VER);
  await c.put('index.html', hoja(t)); await Promise.all(L.map((u) => trae(c, u))); await self.skipWaiting();
})()));
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  const c = await caches.open(N); for (const u of V) { const x = await caches.match(u); if (x) await c.put(u, x); }
  for (const k of await caches.keys()) if (k.startsWith('ruta-v11-') && k !== N) await caches.delete(k);
  await self.clients.claim(); await avisa();
})()));
self.addEventListener('message', (e) => {
  if (e.data === 'version') e.waitUntil(avisa());
  if (e.data === 'voces') e.waitUntil((async () => { const c = await caches.open(N); let n = 0; for (const u of V) { try { if (!(await c.match(u))) await trae(c, u); n++; } catch { /* se intenta otra vez en la próxima visita */ } } e.source?.postMessage({ voces: [n, V.length] }); })());
});
// al abrir se pregunta si hay una versión más nueva: con señal se abre esa y, si no, la guardada
const abre = async (url) => {
  const c = await caches.open(N), g = await c.match('index.html'), baja = async () => { const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); const t = await r.text(); if (version(t) >= VER) await c.put('index.html', hoja(t)); return hoja(t); };
  if (!g) return baja(); const v = await Promise.race([fetch('version.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((j) => j?.v || null).catch(() => null), plazo(1300)]); if (!v || v <= VER) return g; return (await Promise.race([baja().catch(() => null), plazo(6000)])) || g;
};
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url), base = new URL('./', location).pathname; if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') { if (u.pathname.replace(/index\.html$/, '') === base) e.respondWith(abre(r.url)); return; }
  e.respondWith(caches.match(r).then((x) => x || fetch(r).then((y) => { if (y.ok && u.pathname.startsWith(base + 'voces/')) { const z = y.clone(); e.waitUntil(caches.open(N).then((c) => c.put(r, z))); } return y; }).catch(() => caches.match(r, { ignoreSearch: true }).then((z) => z || Response.error()))));
});
