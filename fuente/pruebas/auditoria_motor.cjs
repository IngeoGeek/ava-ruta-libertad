// Auditoría del juego (jsdom): cierre a mitad de ruta y reenvío, compatibilidad con progresos
// de versiones anteriores, tamaño y rendimiento, service worker sin conexión, accesibilidad y móvil.
// Uso: node pruebas/auditoria_motor.cjs   (datos ficticios; la «hoja» es un fetch simulado, no hay red)
const fs = require('fs'); const path = require('path'); const vm = require('vm'); const { JSDOM, VirtualConsole } = require('jsdom');
const RAIZ = path.join(__dirname, '..', '..'); const DIST = path.join(__dirname, '..', 'dist'); const HIST = '/tmp/audit/hist';
// Versiones anteriores sacadas del historial de git (se extraen solas si faltan).
(() => { const { execSync } = require('child_process'); const raiz = path.join(__dirname, '..', '..'); fs.mkdirSync(HIST, { recursive: true });
  for (const c of ['4d7acf9', '13fddeb', 'afd6aa8']) for (const [dest, src] of [[`proy_${c}.json`, 'descargas/ruta-libertad.proyecto-ava.json'], [`ruta_${c}.html`, 'ruta-libertad/index.html']]) {
    const f = path.join(HIST, dest); if (!fs.existsSync(f)) fs.writeFileSync(f, execSync(`git show ${c}:${src}`, { cwd: raiz, maxBuffer: 64e6 })); } })();

let fallas = 0; const ok = (c, m, det = '') => { console.log((c ? 'OK    ' : 'FALLA ') + m + (det ? ' · ' + det : '')); if (!c) fallas++; return c; };
const info = (m) => console.log('      ' + m); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const URL_FALSA = 'https://script.google.com/macros/s/PRUEBA/exec';
const conUrl = (h) => { const m = /<script id="ava-config" type="application\/json">([\s\S]*?)<\/script>/.exec(h); const c = JSON.parse(m[1]); c.registro.url = URL_FALSA; c.registro.clave = 'clave-de-prueba'; return h.replace(m[1], () => JSON.stringify(c).replace(/</g, '\\u003c')); };

function abrir(html, store = {}, { online = true, red = 'ok' } = {}) {
  const errs = []; const vc = new VirtualConsole(); const posts = [];
  vc.on('jsdomError', (e) => { const m = String(e && (e.message || e)); if (!/Not implemented|getContext/.test(m)) errs.push(m); });
  vc.on('error', (...a) => { const m = a.join(' '); if (!/WebGL/.test(m)) errs.push(m); });
  const A = { posts, red };
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.org/ruta-libertad/', virtualConsole: vc,
    beforeParse(w) { for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
      Object.defineProperty(w.navigator, 'onLine', { configurable: true, get: () => A.online });
      w.matchMedia = () => ({ matches: false, addListener() { }, removeListener() { } });
      w.fetch = async (url, opt = {}) => { if (opt.method === 'POST') { if (A.red === 'caida') throw new TypeError('Failed to fetch'); posts.push(JSON.parse(opt.body)); } return { ok: true, type: 'basic', json: async () => ({ ok: true }) }; };
      w.document.fonts = { load: async () => [] }; w.HTMLCanvasElement.prototype.getContext = () => null; w.speechSynthesis = undefined;
      w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => { }; } });
  A.online = online; const w = dom.window, d = w.document, $ = (id) => d.getElementById(id);
  const cfg = JSON.parse($('ava-config').textContent);
  return Object.assign(A, { w, d, $, errs, cfg, vis: (id) => { const e = $(id); return !!e && !e.hidden; }, click: (e) => { if (!e) throw new Error('falta un elemento'); e.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); },
    store() { const o = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); o[k] = w.localStorage.getItem(k); } return o; },
    prog(c, s) { return JSON.parse(w.localStorage.getItem(`ava:${cfg.id}:prog:${c}|${s}`) || 'null'); },
    cola() { return JSON.parse(w.localStorage.getItem(`ava:${cfg.id}:cola`) || '[]'); } });
}
async function entrar(A, c, s) { await sleep(500); A.$('code').value = c; A.$('nick').value = s; A.click(A.$('play')); await sleep(200); }
const botones = (A, re) => [...A.$('encBody').querySelectorAll('button')].filter((b) => re.test(b.textContent.trim()));
async function responderTodo(A, enc) {
  for (let paso = 0; paso < 200 && A.vis('enc'); paso++) {
    const m = /Pregunta (\d+) de/.exec(A.$('encProg').textContent);
    if (!m) { const b = botones(A, /^(Empezar|Seguir donde ibas|Enviar respuestas|Sí, enviar así|Comenzar|Continuar)$/)[0]; if (!b) return 'sin_boton'; A.click(b); await sleep(30); continue; }
    const it = enc.items.filter((x) => x && x.texto)[+m[1] - 1]; const ta = A.$('encBody').querySelector('textarea');
    if (ta) { ta.value = 'Respuesta de prueba'; A.click(botones(A, /^Siguiente$/)[0]); await sleep(5); continue; }
    const ops = [...A.$('encBody').querySelectorAll('.eopt')]; A.click(ops.find((x) => it.correcta && x.textContent.trim() === it.correcta) || ops[0]); await sleep(260);
  }
  return 'fin';
}
const ids = (posts) => posts.flatMap((p) => p.eventos.map((e) => e.id));

(async () => {
  const RUTA = fs.readFileSync(path.join(RAIZ, 'ruta-libertad', 'index.html'), 'utf8');

  // ---------- B1: cerrar a mitad de ruta sin señal, volver con señal ----------
  console.log('\n== B1 Cierre a mitad de ruta y reenvío ==');
  {
    const H = conUrl(RUTA); let A = abrir(H, {}, { online: false }); ok(!!A.cfg.registro.url, 'copia de prueba con una hoja simulada');
    await entrar(A, 'T21', 'Garza'); A.click(A.$('sGo')); await sleep(80); await responderTodo(A, A.cfg.encuestas.previa); await sleep(300);
    // abrir la segunda estación y salir en mitad de ella
    A.click(A.$('rDots').querySelectorAll('.sdot')[1]); await sleep(40); A.click(A.$('sGo')); await sleep(200);
    A.w.dispatchEvent(new A.w.Event('pagehide')); await sleep(50);
    const P1 = A.prog('T21', 'Garza'); const c1 = A.cola(); const pend1 = c1.filter((e) => !e._ok).length; const xp1 = P1.xp;
    ok(P1 && P1.done[A.cfg.modulos[0].estaciones[0].id] && P1.enc && P1.enc.previa, 'sin señal: la prueba inicial queda guardada en el celular', `xp ${xp1}, eventos pendientes ${pend1}`);
    ok(A.posts.length === 0, 'sin señal no intenta enviar');
    const s1 = A.store(); A.w.close();
    // reabrir con señal
    let B = abrir(H, s1, { online: true }); await entrar(B, 'T21', 'Garza'); await sleep(1500);
    const P2 = B.prog('T21', 'Garza'); const enviados = ids(B.posts); const unicos = new Set(enviados);
    ok(P2 && P2.xp === xp1 && JSON.stringify(P2.done) === JSON.stringify(P1.done) && JSON.stringify(P2.enc) === JSON.stringify(P1.enc), 'al volver: XP, estaciones hechas y prueba inicial iguales', `xp ${P2 && P2.xp}`);
    ok(c1.filter((e) => !e._ok).every((e) => unicos.has(e.id)), 'al volver con señal: se envía todo lo que quedó pendiente', `${unicos.size} eventos en ${B.posts.length} envíos`);
    ok(enviados.length === unicos.size, 'ningún evento se envía dos veces en la misma sesión');
    ok(B.cola().filter((e) => !e._ok).length === 0, 'la cola queda sin pendientes', `${B.cola().filter((e) => !e._ok).length} pendientes`);
    const s2 = B.store(); B.w.close();
    const C = abrir(H, s2, { online: true }); await entrar(C, 'T21', 'Garza'); await sleep(1200);
    const repetidos = ids(C.posts).filter((x) => unicos.has(x)); ok(repetidos.length === 0, 'en la sesión siguiente no reenvía lo ya confirmado', `${repetidos.length} repetidos`);
    ok(A.errs.length + B.errs.length + C.errs.length === 0, 'sin errores JS', [...A.errs, ...B.errs, ...C.errs].slice(0, 2).join(' / '));
    // red caída (con señal pero sin respuesta): no marca como enviado
    const s3 = C.store(); C.w.close(); const D = abrir(H, s3, { online: true }); D.red = 'caida'; await entrar(D, 'T22', 'Búho'); await sleep(1200);
    ok(D.cola().filter((e) => !e._ok).length > 0, 'si la red falla al enviar, los eventos siguen pendientes para reintentar', `${D.cola().filter((e) => !e._ok).length} pendientes`);
    D.w.close();
  }

  // ---------- B2: progresos de versiones anteriores ----------
  console.log('\n== B2 Compatibilidad con progresos de versiones anteriores ==');
  for (const v of ['4d7acf9', 'afd6aa8']) {
    const viejo = fs.readFileSync(path.join(HIST, `ruta_${v}.html`), 'utf8'); const A = abrir(viejo, {}, { online: false });
    await entrar(A, 'T31', 'Tucán'); A.click(A.$('sGo')); await sleep(80); const r = await responderTodo(A, A.cfg.encuestas.previa); await sleep(300);
    const P0 = A.prog('T31', 'Tucán'); info(`${v}: previa guardada como ${JSON.stringify(P0 && P0.enc && P0.enc.previa)} · xp ${P0 && P0.xp} · hechas ${P0 ? Object.keys(P0.done).length : 0}`);
    ok(!!(P0 && Object.keys(P0.done).length), `${v}: la versión anterior guardó progreso (${r})`);
    const s = A.store(); A.w.close();
    const B = abrir(RUTA, s, { online: false }); await entrar(B, 'T31', 'Tucán'); await sleep(300); const P1 = B.prog('T31', 'Tucán');
    ok(P1 && P1.xp === P0.xp && Object.keys(P0.done).every((k) => P1.done[k]), `${v}: la versión nueva conserva XP y estaciones hechas`, `xp ${P1 && P1.xp}`);
    B.click(B.$('rDots').querySelectorAll('.sdot')[1]); await sleep(40);
    ok(!B.$('sGo').disabled, `${v}: no bloquea las estaciones de quien ya hizo la prueba inicial`, B.$('sInfo').textContent.slice(0, 80));
    // panel docente
    B.click(B.$('mDoc') || B.$('docBtn') || B.d.querySelector('[data-docente]') || B.$('dOpen')); await sleep(50);
    ok(B.errs.length === 0, `${v}: sin errores JS al continuar`, B.errs.slice(0, 2).join(' / ')); B.w.close();
  }

  // ---------- B3: tamaño y rendimiento ----------
  console.log('\n== B3 Tamaño y rendimiento ==');
  {
    for (const f of ['ruta-libertad/index.html', 'ruta-libertad/sw.js', 'creador/index.html', 'descargas/ruta-libertad-un-solo-archivo.html', 'descargas/ruta-libertad.proyecto-ava.json']) info(`${f}: ${(fs.statSync(path.join(RAIZ, f)).size / 1e6).toFixed(2)} MB`);
    const t0 = Date.now(); const A = abrir(RUTA); for (let i = 0; i < 100 && !A.w.__AVA_LISTO; i++) await sleep(50); const t = Date.now() - t0;
    info(`arranque en jsdom (sin 3D, solo indicativo): ${t} ms`); ok(A.w.__AVA_LISTO, 'el juego termina de arrancar');
    await entrar(A, 'T41', 'Mirla'); A.click(A.$('sGo')); await sleep(80); await responderTodo(A, A.cfg.encuestas.previa); await sleep(300);
    const c = A.cola(); const bytes = JSON.stringify(c).length; const prog = A.w.localStorage.getItem(`ava:${A.cfg.id}:prog:T41|Mirla`).length;
    info(`tras la prueba inicial: ${c.length} eventos en cola (${(bytes / c.length).toFixed(0)} caracteres por evento) · progreso del estudiante ${prog} caracteres`);
    const porEst = bytes / c.length; const tope = 5000 * porEst; info(`tope de la cola (5000 eventos) ≈ ${(tope / 1e6).toFixed(2)} M caracteres en el celular`);
    ok(tope < 2.5e6, 'la cola no puede pasar de la mitad del espacio del navegador', `${(tope / 1e6).toFixed(2)} M`);
    A.w.close();
  }

  // ---------- B4: service worker ----------
  console.log('\n== B4 Sin conexión (service worker) ==');
  for (const app of ['ruta-libertad', 'creador']) {
    const code = fs.readFileSync(path.join(RAIZ, app, 'sw.js'), 'utf8'); const L = {}; const cajas = {}; let online = true; const BASE = `https://x.org/${app}/`; const K = (r) => new URL((r && r.url) || r, BASE).href;
    const mkRes = (body, status = 200) => ({ body, status, ok: status < 400, clone() { return mkRes(body, status); } });
    const caches = { async open(n) { cajas[n] = cajas[n] || new Map(); const m = cajas[n]; return { async addAll(urls) { for (const u of urls) m.set(K(u), mkRes('<' + u + '>')); }, async put(r, res) { m.set(K(r), res); }, async match(r) { return m.get(K(r)); } }; },
      async keys() { return Object.keys(cajas); }, async delete(n) { delete cajas[n]; return true; }, async match(r) { for (const m of Object.values(cajas)) { const x = m.get(K(r)); if (x) return x; } return undefined; } };
    const self = { addEventListener(t, f) { L[t] = f; }, skipWaiting() { }, clients: { claim() { } }, location: { href: `https://x.org/${app}/sw.js` }, registration: { scope: `https://x.org/${app}/` } };
    const fetchSim = async (r) => { if (!online) throw new TypeError('sin red'); return mkRes('RED:' + ((r && r.url) || r)); };
    vm.runInNewContext(code, { self, location: { origin: 'https://x.org', href: BASE + 'sw.js' }, caches, fetch: fetchSim, URL, Response: function (b, o) { return mkRes(b, (o || {}).status || 200); }, Promise, console, Request: function (u) { this.url = u; } });
    const ev = (extra) => { const p = []; return Object.assign({ waitUntil(x) { p.push(x); }, respondWith(x) { p.push(x); this.r = x; }, _p: p }, extra); };
    let e = ev(); L.install(e); await Promise.all(e._p); const n = Object.keys(cajas)[0];
    ok(n && cajas[n].size >= 3, `${app}: instala y guarda ${cajas[n] ? cajas[n].size : 0} archivos (${n})`);
    if (L.activate) { e = ev(); L.activate(e); await Promise.all(e._p); }
    online = false; const nav = { url: `https://x.org/${app}/`, mode: 'navigate', method: 'GET', destination: 'document', headers: { get() { return ''; } } };
    e = ev({ request: nav }); L.fetch(e); const r1 = e.r ? await e.r : null; ok(r1 && /index\.html|\.\//.test(r1.body), `${app}: sin red, abrir la página devuelve la copia guardada`, r1 && r1.body.slice(0, 30));
    const ico = { url: `https://x.org/${app}/icon-192.png`, mode: 'no-cors', method: 'GET', destination: 'image', headers: { get() { return ''; } } };
    e = ev({ request: ico }); L.fetch(e); const r2 = e.r ? await e.r : null; ok(r2 && /icon-192/.test(r2.body), `${app}: sin red, los íconos salen de la copia`);
    online = true; e = ev({ request: nav }); L.fetch(e); const r3 = e.r ? await e.r : null; ok(r3 && /^RED:/.test(r3.body), `${app}: con red, la página se pide primero a la red (toma la versión nueva)`);
  }

  // ---------- B5/B6: accesibilidad y móvil (revisión del DOM y del CSS) ----------
  console.log('\n== B5 Accesibilidad y B6 móvil (revisión estática del DOM) ==');
  for (const [nom, f] of [['juego', path.join(RAIZ, 'ruta-libertad', 'index.html')], ['creador', path.join(RAIZ, 'creador', 'index.html')]]) {
    const html = fs.readFileSync(f, 'utf8'); const vc = new VirtualConsole();
    const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.org/x/', virtualConsole: vc, beforeParse(w) { w.matchMedia = () => ({ matches: false, addListener() { }, removeListener() { } }); w.fetch = async () => ({ ok: true, json: async () => ({}) }); w.document.fonts = { load: async () => [] }; w.HTMLCanvasElement.prototype.getContext = () => null; w.speechSynthesis = undefined; w.TextEncoder = require('util').TextEncoder; w.URL.createObjectURL = () => 'blob:x'; w.alert = () => { }; } });
    await sleep(1200); const d = dom.window.document;
    const nombre = (e) => (e.getAttribute('aria-label') || e.getAttribute('title') || e.textContent || (e.querySelector('img') && e.querySelector('img').alt) || '').trim();
    const sinNombre = [...d.querySelectorAll('button')].filter((b) => !nombre(b)); ok(sinNombre.length === 0, `${nom}: todos los botones tienen nombre`, sinNombre.slice(0, 5).map((b) => b.id || b.className).join(', '));
    const flechas = [...d.querySelectorAll('button')].filter((b) => /^[←→↑↓✕×☰⟲↻]$/.test(b.textContent.trim()) && !b.getAttribute('aria-label') && !b.title);
    ok(flechas.length === 0, `${nom}: botones de solo símbolo tienen texto para lector de pantalla`, flechas.slice(0, 6).map((b) => `${b.id || b.className}«${b.textContent.trim()}»`).join(', '));
    const inputs = [...d.querySelectorAll('input:not([type=hidden]):not([type=file]),textarea,select')].filter((i) => !(i.labels && i.labels.length) && !i.getAttribute('aria-label') && !i.getAttribute('placeholder') && !i.title);
    ok(inputs.length === 0, `${nom}: campos con etiqueta`, inputs.slice(0, 5).map((i) => i.id || i.name || i.type).join(', '));
    const imgs = [...d.querySelectorAll('img')].filter((i) => !i.hasAttribute('alt')); ok(imgs.length === 0, `${nom}: imágenes con texto alternativo`, `${imgs.length} sin alt`);
    ok(/^es/.test(d.documentElement.lang), `${nom}: idioma del documento declarado`, d.documentElement.lang);
    const vp = (d.querySelector('meta[name=viewport]') || {}).content || ''; ok(/width=device-width/.test(vp) && !/user-scalable=no|maximum-scale=1(\D|$)/.test(vp), `${nom}: viewport móvil sin bloquear el zoom`, vp);
    const css = [...d.querySelectorAll('style')].map((s) => s.textContent).join('\n');
    ok(/prefers-reduced-motion/.test(css), `${nom}: respeta «reducir movimiento»`);
    const quitaFoco = /outline\s*:\s*(none|0)\s*[;}]/.test(css.replace(/[^{}]*:focus[^{}]*\{[^}]*\}/g, '')); ok(!quitaFoco, `${nom}: el foco del teclado se ve (ninguna regla lo quita)`, /:focus-visible/.test(css) ? 'con estilo propio' : 'anillo del navegador');
    const live = d.querySelectorAll('[aria-live],[role=status],[role=alert]').length; ok(live > 0, `${nom}: avisos anunciados al lector de pantalla (aria-live)`, `${live}`);
    const inputFont = /(?:input|textarea|select)[^{]*\{[^}]*font-size\s*:\s*(\d+)px/.exec(css); ok(!inputFont || +inputFont[1] >= 16, `${nom}: campos de texto a 16 px o más (evita el zoom automático en iPhone)`, inputFont ? inputFont[1] + 'px' : 'heredan');
    const vh = /100vh/.test(css) && !/100dvh|100svh|-webkit-fill-available/.test(css); ok(!vh, `${nom}: altura de pantalla segura en celular (100dvh)`);
    const minH = [...css.matchAll(/min-height\s*:\s*(\d+)px/g)].map((m) => +m[1]); info(`${nom}: alturas mínimas de botones en el CSS: ${[...new Set(minH)].sort((a, b) => a - b).join(', ')} px`);
    const pequeños = [...css.matchAll(/([^{}]*button[^{}]*|\.[a-z]*b[a-z]*)\{[^}]*min-height\s*:\s*(\d+)px/g)].filter((m) => +m[2] < 32).map((m) => m[1].trim().slice(0, 40) + ' ' + m[2] + 'px');
    if (pequeños.length) info(`${nom}: reglas con botones bajos: ${pequeños.join(' ; ')}`);
    dom.window.close();
  }

  console.log(fallas ? `\n${fallas} FALLAS` : '\nTODO OK'); process.exit(fallas ? 1 : 0);
})().catch((e) => { console.log('ERROR', e.stack); process.exit(2); });
