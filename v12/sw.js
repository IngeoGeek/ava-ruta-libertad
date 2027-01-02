// Guarda el juego para usarlo sin internet y lo mantiene al día. El armado pone la versión y las listas de archivos
const VER = '202701020119-1f7e162f48', N = 'ruta-v12-' + VER, L = ["manifest.webmanifest","datos/peinados.webp?v=278d1f8c","iconos/icono-180.png","iconos/icono-192.png","iconos/icono-512.png","iconos/icono-mascara-512.png"], V = ["voces/amb-f0999af6.ogg","voces/banda-e7bbf6f2.ogg","voces/fx-92a5b6c8.ogg","voces/v0-12615091.ogg","voces/v1-7bed2f26.ogg","voces/v11-d0ff9803.ogg","voces/v12-52cbc901.ogg","voces/v13-fb132dd4.ogg","voces/v14-f7c207b5.ogg","voces/v15-f5ae3685.ogg","voces/v2-4b5c20dd.ogg","voces/v3-ea5f1a53.ogg","voces/v4-aaff203f.ogg","voces/v5-bc3969ff.ogg","voces/v6-f7147828.ogg"];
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
  for (const k of await caches.keys()) if (k.startsWith('ruta-v12-') && k !== N) await caches.delete(k);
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
// una frase de voz es un pedazo del archivo: si ya está guardado se corta aquí; si no, se pide solo ese pedazo
const pedazo = async (r) => { const x = await caches.match(r.url); if (!x) return fetch(r); const b = await x.blob(), m = /bytes=(\d+)-(\d*)/.exec(r.headers.get('range')) || [0, 0, ''], a = +m[1], z = Math.min(b.size - 1, m[2] ? +m[2] : b.size - 1); return new Response(b.slice(a, z + 1), { status: 206, headers: { 'content-type': 'audio/ogg', 'content-range': `bytes ${a}-${z}/${b.size}`, 'content-length': String(z - a + 1) } }); };
self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url), base = new URL('./', location).pathname; if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.headers.has('range')) { e.respondWith(pedazo(r)); return; }
  if (r.mode === 'navigate') { if (u.pathname.replace(/index\.html$/, '') === base) e.respondWith(abre(r.url)); return; }
  e.respondWith(caches.match(r).then((x) => x || fetch(r).then((y) => { if (y.ok && u.pathname.startsWith(base + 'voces/')) { const z = y.clone(); e.waitUntil(caches.open(N).then((c) => c.put(r, z))); } return y; }).catch(() => caches.match(r, { ignoreSearch: true }).then((z) => z || Response.error()))));
});
