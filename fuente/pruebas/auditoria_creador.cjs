// Auditoría del creador (jsdom). Recorre botones, persistencia, cuota, reemplazo del proyecto,
// ida y vuelta de archivo, proyectos anteriores y coherencia editor → juego generado.
// Uso: node pruebas/auditoria_creador.cjs [ruta a creador.html]  (datos ficticios; no usa red)
const fs = require('fs'); const path = require('path'); const { JSDOM, VirtualConsole } = require('jsdom');
const HTML = fs.readFileSync(process.argv[2] || path.join(__dirname, '..', 'dist', 'creador.html'), 'utf8');
const HIST = '/tmp/audit/hist';
// Versiones anteriores sacadas del historial de git (se extraen solas si faltan).
(() => { const { execSync } = require('child_process'); const raiz = path.join(__dirname, '..', '..'); fs.mkdirSync(HIST, { recursive: true });
  for (const c of ['4d7acf9', '13fddeb', 'afd6aa8']) for (const [dest, src] of [[`proy_${c}.json`, 'descargas/ruta-libertad.proyecto-ava.json'], [`ruta_${c}.html`, 'ruta-libertad/index.html']]) {
    const f = path.join(HIST, dest); if (!fs.existsSync(f)) fs.writeFileSync(f, execSync(`git show ${c}:${src}`, { cwd: raiz, maxBuffer: 64e6 })); } })();
let fallas = 0; const R = []; const ok = (c, m, det = '') => { console.log((c ? 'OK    ' : 'FALLA ') + m + (det ? ' · ' + det : '')); R.push({ c: !!c, m, det }); if (!c) fallas++; return c; };
const info = (m) => console.log('      ' + m);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const crc = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };

// localStorage con cuota parecida a la de Chrome (≈5 M caracteres por origen) si se pide.
function abrir(store = {}, { cuota = 0 } = {}) {
  const errs = []; const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => { const m = String(e && (e.message || e)); if (!/Not implemented|getContext|navigation/.test(m)) errs.push(m); });
  vc.on('error', (...a) => errs.push(a.join(' ')));
  const T = { descargas: [], blobs: 0, fileClicks: 0 };
  const dom = new JSDOM(HTML, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.org/creador/', virtualConsole: vc, beforeParse(w) {
    for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
    if (cuota) { const ls = w.localStorage; const orig = ls.setItem.bind(ls); const usado = () => { let n = 0; for (let i = 0; i < ls.length; i++) { const k = ls.key(i); n += k.length + ls.getItem(k).length; } return n; };
      Object.defineProperty(w.Storage.prototype, 'setItem', { configurable: true, value(k, v) { const prev = ls.getItem(k); const n = usado() - (prev ? k.length + prev.length : 0) + k.length + String(v).length; if (n > cuota) { const e = new w.DOMException('quota', 'QuotaExceededError'); throw e; } return orig(k, v); } }); }
    w.TextEncoder = require('util').TextEncoder; w.alert = () => { }; w.confirm = () => (T.confirmar === undefined ? true : T.confirmar); w.prompt = (a, d) => d;
    w.URL.createObjectURL = (b) => { T.blobs++; T.ultimoBlob = b; return 'blob:x' + T.blobs; }; w.URL.revokeObjectURL = () => { };
    w.HTMLCanvasElement.prototype.getContext = () => null; w.matchMedia = () => ({ matches: false, addListener() { }, removeListener() { } });
    const aclick = w.HTMLAnchorElement.prototype.click; w.HTMLAnchorElement.prototype.click = function () { if (this.download) T.descargas.push({ nombre: this.download, blob: T.ultimoBlob }); else aclick.call(this); };
    const iclick = w.HTMLInputElement.prototype.click; w.HTMLInputElement.prototype.click = function () { if (this.type === 'file') { T.fileClicks++; return; } iclick.call(this); };
    w.navigator.share = undefined; Object.defineProperty(w.navigator, 'serviceWorker', { configurable: true, value: { register: async (u) => { T.sw = (T.sw || 0) + 1; return {}; } } });
  } });
  const w = dom.window, d = w.document;
  return { w, d, T, errs, get C() { return w.__creador; }, $: (id) => d.getElementById(id),
    dump() { const o = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); o[k] = w.localStorage.getItem(k); } return o; },
    click(e) { e.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); } };
}
const listo = async (A) => { for (let i = 0; i < 40 && !A.C; i++) await sleep(100); return !!A.C; };
const leerBlob = (A, b) => new Promise((res) => { const r = new A.w.FileReader(); r.onload = () => res(String(r.result)); r.readAsText(b); });
// Simula elegir un archivo en un <input type=file>.
function elegir(A, input, nombre, texto, tipo = 'application/json', size) {
  const f = new A.w.File([texto], nombre, { type: tipo }); if (!f.text) f.text = async () => texto; if (size) Object.defineProperty(f, 'size', { value: size });
  Object.defineProperty(input, 'files', { configurable: true, get: () => [f] }); input.dispatchEvent(new A.w.Event('change'));
}
const firma = (A) => [JSON.stringify(A.C.P).length, crc(JSON.stringify(A.C.P)), crc(A.$('panel').innerHTML), !!A.d.querySelector('.modal'), A.$('toast').hidden ? '' : A.$('toast').textContent, A.T.descargas.length, A.T.blobs, A.T.fileClicks, A.d.body.className, crc(A.$('tabs').innerHTML)].join('|');

(async () => {
  // ---------- C1: barrido de botones ----------
  console.log('\n== C1 Botones del creador ==');
  {
    const A = abrir(); await listo(A); const C = A.C; let total = 0; const sinEfecto = []; const errAntes = () => A.errs.length;
    const SNAP = JSON.stringify(C.P); const restaurar = () => { const P = C.P; for (const k of Object.keys(P)) delete P[k]; Object.assign(P, JSON.parse(SNAP)); };
    const probar = async (b, ctx) => {
      const t = b.textContent.trim() || b.title || b.getAttribute('aria-label') || '(sin texto)'; if (b.disabled) { R.desactivados = (R.desactivados || 0) + 1; return; } const f0 = firma(A); const e0 = errAntes();
      A.click(b); await sleep(b.id === 'prevRef' ? 320 : 30); total++;
      const f1 = firma(A); const m = A.d.querySelector('.modal'); const e1 = errAntes();
      if (e1 > e0) ok(false, `botón «${t}» (${ctx}) sin errores JS`, A.errs.slice(e0).join(' / '));
      if (f0 === f1) sinEfecto.push(`${ctx}: «${t}»`);
      if (m) m.remove(); restaurar();
    };
    // cabecera
    for (const id of ['verBtn', 'verBtn', 'prevRef', 'prevReset', 'guardarBtn', 'abrirBtn']) await probar(A.$(id), 'cabecera');
    ok(A.T.descargas.some((x) => /\.proyecto-ava\.json$/.test(x.nombre)), 'Guardar proyecto descarga un .proyecto-ava.json');
    ok(A.T.fileClicks >= 1, 'Abrir proyecto abre el selector de archivo');
    // pestañas y botones de cada panel (con el ejemplo cargado). Se prueba cada botón en una copia nueva del panel.
    const tabs = ['guia', 'general', 'apariencia', 'personajes', 'encuestas', 'nube', 'empaquetar'];
    for (const tab of tabs) {
      C.setTab(tab); await sleep(20); const n = A.$('panel').querySelectorAll('button').length;
      for (let i = 0; i < n; i++) { C.setTab(tab); await sleep(5); const b = A.$('panel').querySelectorAll('button')[i]; if (!b) break; await probar(b, tab); }
    }
    // módulos y estaciones: vista de módulo y un editor de cada tipo
    const vistos = new Set(); const sels = [[0, -1]]; C.P.modulos.forEach((m, mi) => m.estaciones.forEach((s, si) => { const k = s.tipo + (s.forma || ''); if (!vistos.has(k)) { vistos.add(k); sels.push([mi, si]); } }));
    for (const [mi, si] of sels) {
      const tipo = si < 0 ? 'módulo' : (C.P.modulos[mi] && C.P.modulos[mi].estaciones[si] || {}).tipo; if (!tipo) continue; C.setTab('ruta'); C.setSel(mi, si); await sleep(5); const n = A.$('panel').querySelectorAll('button').length;
      // los botones se prueban en una ventana limpia cada 25, para que borrar/mover no deje el editor vacío
      for (let i = 0; i < n; i++) { C.setTab('ruta'); C.setSel(Math.min(mi, C.P.modulos.length - 1), si); await sleep(5); const b = A.$('panel').querySelectorAll('button')[i]; if (!b) break; await probar(b, 'ruta/' + tipo); }
    }
    info(`botones probados: ${total} · desactivados en su extremo (flechas): ${R.desactivados || 0}`);
    C.setTab('ruta'); C.setSel(0, -1); const m1 = C.P.modulos[1].titulo; const sube = A.$('panel').querySelectorAll('.mh')[1].querySelector('button[aria-label=Subir]'); A.click(sube); await sleep(20);
    ok(C.P.modulos[0].titulo === m1, 'la flecha Subir de un módulo intermedio sí lo mueve'); restaurar();
    ok(A.errs.length === 0, 'barrido de botones sin errores de JavaScript', A.errs.slice(0, 3).join(' / '));
    if (sinEfecto.length) info('sin efecto visible (revisar uno a uno): ' + sinEfecto.join(' ; '));
    R.sinEfecto = sinEfecto; R.totalBotones = total;
  }

  // ---------- C2: persistencia al cerrar ----------
  console.log('\n== C2 Persistencia ==');
  {
    let A = abrir(); await listo(A); A.C.setTab('general'); const inp = [...A.$('panel').querySelectorAll('label.f')].find((l) => /^Título/.test(l.querySelector('span').textContent)).querySelector('input');
    inp.value = 'Título auditado'; inp.dispatchEvent(new A.w.Event('input')); await sleep(900);
    let s = A.dump(); A.w.close(); let B = abrir(s); await listo(B);
    ok(B.C.P.titulo === 'Título auditado', 'edición guardada sobrevive a cerrar y reabrir (tras 0,9 s)');
    ok(/guardado/.test(B.$('hProj').textContent), 'cabecera muestra el proyecto al reabrir', B.$('hProj').textContent);
    // cerrar antes de que corra el guardado diferido (700 ms)
    B.C.setTab('general'); const inp2 = [...B.$('panel').querySelectorAll('label.f')].find((l) => /^Título/.test(l.querySelector('span').textContent)).querySelector('input');
    inp2.value = 'Cambio de último segundo'; inp2.dispatchEvent(new B.w.Event('input')); await sleep(100);
    B.w.dispatchEvent(new B.w.Event('pagehide')); Object.defineProperty(B.d, 'visibilityState', { configurable: true, value: 'hidden' }); B.d.dispatchEvent(new B.w.Event('visibilitychange'));
    s = B.dump(); B.w.close(); const C2 = abrir(s); await listo(C2);
    ok(C2.C.P.titulo === 'Cambio de último segundo', 'edición hecha 0,1 s antes de cerrar la pestaña se conserva', 'quedó: ' + C2.C.P.titulo);
    // la pestaña activa se recuerda
    C2.C.setTab('nube'); const tb = [...C2.$('tabs').querySelectorAll('button')].find((b) => /Nube|Registro/i.test(b.textContent)); if (tb) C2.click(tb); s = C2.dump(); C2.w.close();
    const D = abrir(s); await listo(D); ok(/nube|registro/i.test(D.$('tabs').querySelector('.on').textContent), 'recuerda la última pestaña', D.$('tabs').querySelector('.on').textContent); D.w.close();
  }

  // ---------- C3: proyecto grande y cuota del navegador ----------
  console.log('\n== C3 Cuota ==');
  {
    const grande = fs.readFileSync(path.join(HIST, 'proy_afd6aa8.json'), 'utf8'); info(`proyecto con videos: ${(grande.length / 1e6).toFixed(2)} M caracteres`);
    const A = abrir({}, { cuota: 5.2e6 }); await listo(A); elegir(A, A.$('abrirFile'), 'ruta.proyecto-ava.json', grande); await sleep(200);
    ok(A.C.P.modulos.length === 6, 'abre el proyecto de 3 MB');
    ok(!!A.dump()['creador:proyecto'], 'lo guarda en el navegador (cabe en la cuota)');
    // subir videos de 1,1 MB al cierre hasta pasar la cuota
    let fallo = null; const cierres = []; A.C.P.modulos.forEach((m, mi) => m.estaciones.forEach((s, si) => { if (s.tipo === 'cierre') cierres.push([mi, si]); }));
    for (let k = 0; k < cierres.length && !fallo; k++) {
      const [mi, si] = cierres[k]; A.C.setTab('ruta'); A.C.setSel(mi, si); const fi = A.$('panel').querySelector('input[type=file]');
      elegir(A, fi, 'v.mp4', 'x'.repeat(1150000), 'video/mp4', 1150000); await sleep(150); await sleep(800);
      const guardado = A.dump()['creador:proyecto'] || ''; const enMem = JSON.stringify(A.C.P).length;
      info(`video ${k + 1}: proyecto en memoria ${(enMem / 1e6).toFixed(2)} M · guardado ${(guardado.length / 1e6).toFixed(2)} M · cabecera «${A.$('hProj').textContent}»`);
      if (guardado.length + 1000 < enMem) fallo = { k, cab: A.$('hProj').textContent, toast: A.$('toast').hidden ? '' : A.$('toast').textContent, persistente: !!A.d.querySelector('#avisoGuardado:not([hidden])') };
    }
    if (fallo) { A.C.setTab('empaquetar'); ok(/El proyecto pesa/.test(A.$('panel').textContent), 'la revisión avisa del tamaño del proyecto'); const g = [...A.d.querySelectorAll('#avisoGuardado button')][0]; const n0 = A.T.descargas.length; if (g) A.click(g); ok(A.T.descargas.length === n0 + 1, 'el aviso permite descargar el proyecto completo'); }
    ok(!!fallo, 'se llega a la cuota con videos subidos (condición reproducida)');
    if (fallo) {
      ok(!/guardado en este navegador/.test(fallo.cab), 'al fallar el guardado la cabecera no dice «guardado»', fallo.cab);
      ok(fallo.persistente, 'queda un aviso visible y permanente mientras no se guarde', fallo.toast);
    }
    A.w.close();
  }

  // ---------- C4/C5: reemplazar el proyecto y archivo de ida y vuelta ----------
  console.log('\n== C4 Reemplazo del proyecto ==');
  {
    const A = abrir(); await listo(A); A.C.P.titulo = 'Mi trabajo de una semana'; A.C.P.modulos[0].titulo = 'Módulo propio'; A.$('guardarBtn'); await sleep(10);
    A.C.setTab('general'); const inp = [...A.$('panel').querySelectorAll('label.f')].find((l) => /^Título/.test(l.querySelector('span').textContent)).querySelector('input'); inp.value = 'Mi trabajo de una semana'; inp.dispatchEvent(new A.w.Event('input')); await sleep(900);
    // abrir otro archivo
    A.T.confirmar = false; elegir(A, A.$('abrirFile'), 'otro.json', fs.readFileSync(path.join(HIST, 'proy_4d7acf9.json'), 'utf8')); await sleep(200);
    ok(A.C.P.titulo === 'Mi trabajo de una semana', 'al abrir otro archivo pide confirmación (si dice que no, no reemplaza)', 'título ahora: ' + A.C.P.titulo);
    A.T.confirmar = true; elegir(A, A.$('abrirFile'), 'otro.json', fs.readFileSync(path.join(HIST, 'proy_4d7acf9.json'), 'utf8')); await sleep(200);
    const ant = A.dump()['creador:anterior']; ok(!!ant && JSON.parse(ant).titulo === 'Mi trabajo de una semana', 'guarda una copia del proyecto anterior antes de reemplazarlo');
    // asistente: ejemplo de la Independencia
    A.$('nuevoBtn').click(); await sleep(10); const bEj = [...A.d.querySelectorAll('.mbox button')].find((b) => /ejemplo/.test(b.textContent)); A.click(bEj); await sleep(50);
    const ant2 = A.dump()['creador:anterior']; ok(!!ant2 && JSON.parse(ant2).modulos.length === JSON.parse(fs.readFileSync(path.join(HIST, 'proy_4d7acf9.json'), 'utf8')).modulos.length, 'el asistente también deja copia del proyecto que reemplaza');
    // recuperar
    A.C.setTab('empaquetar'); await sleep(10); const rec = [...A.d.querySelectorAll('button')].find((b) => /Recuperar/.test(b.textContent));
    ok(!!rec, 'hay un botón para recuperar el proyecto anterior');
    if (rec) { A.click(rec); await sleep(50); ok(A.C.P.modulos.length === 4, 'recuperar devuelve el proyecto reemplazado', `${A.C.P.titulo} · ${A.C.P.modulos.length} módulos`); }
    ok(A.errs.length === 0, 'sin errores JS', A.errs.join(' / ')); A.w.close();
  }
  console.log('\n== C5 Guardar y abrir el archivo ==');
  {
    const A = abrir(); await listo(A); A.C.setTab('general'); const P0 = JSON.stringify(A.C.P); A.$('guardarBtn').click(); await sleep(20);
    const dl = A.T.descargas.pop(); const txt = await leerBlob(A, dl.blob); const B = abrir(); await listo(B); elegir(B, B.$('abrirFile'), dl.nombre, txt); await sleep(200);
    const limpiar = (o) => { const c = JSON.parse(JSON.stringify(o)); delete c.revision; return JSON.stringify(c); };
    ok(limpiar(B.C.P) === limpiar(JSON.parse(P0)), 'proyecto guardado y vuelto a abrir queda idéntico', `${txt.length} caracteres`);
    A.w.close(); B.w.close();
  }

  // ---------- C6: proyectos de versiones anteriores ----------
  console.log('\n== C6 Proyectos anteriores ==');
  for (const v of ['4d7acf9', '13fddeb', 'afd6aa8']) {
    const txt = fs.readFileSync(path.join(HIST, `proy_${v}.json`), 'utf8'); const orig = JSON.parse(txt);
    const A = abrir(); await listo(A); elegir(A, A.$('abrirFile'), v + '.json', txt); await sleep(200);
    const P = A.C.P; const val = A.C.validar();
    ok(P.modulos.length === orig.modulos.length && A.C.todas().length === orig.modulos.reduce((n, m) => n + m.estaciones.length, 0), `${v}: abre con sus ${P.modulos.length} módulos y ${A.C.todas().length} estaciones`);
    ok(!val.err.length, `${v}: valida sin errores`, val.err.join(' / '));
    ok(P.modalidad === 'practica', `${v}: sin modalidad queda en práctica`, P.modalidad);
    // ningún texto de estación se pierde
    const textos = (o) => JSON.stringify(o.modulos.map((m) => m.estaciones.map((s) => [s.id, s.tipo, s.titulo, (s.preguntas || []).length, (s.items || []).length, (s.afirmaciones || []).length, (s.pares || []).length])));
    ok(textos(P) === textos(orig), `${v}: estaciones y número de preguntas iguales al archivo`);
    const h = A.C.armarAVA(JSON.parse(JSON.stringify(P))); const cfg = JSON.parse(/<script id="ava-config" type="application\/json">([\s\S]*?)<\/script>/.exec(h)[1]);
    ok(cfg.modulos.length === P.modulos.length && cfg.titulo === P.titulo, `${v}: el juego generado lleva los mismos módulos`);
    fs.writeFileSync(path.join(HIST, '..', `gen_${v}.html`), h); A.w.close();
  }

  // ---------- C7: editor → juego ----------
  console.log('\n== C7 Editor → juego ==');
  {
    const A = abrir(); await listo(A); const C = A.C; const F = (lbl) => { const L = [...A.$('panel').querySelectorAll('label.f')].find((l) => l.querySelector('span').textContent.startsWith(lbl)); return L && L.querySelector('input,textarea,select'); };
    const escribir = (e, v) => { e.value = v; e.dispatchEvent(new A.w.Event(e.tagName === 'SELECT' ? 'change' : 'input')); };
    C.setTab('general'); escribir(F('Título'), 'Ambiente auditado');
    C.setTab('ruta'); const mi = 0; const si = C.P.modulos[0].estaciones.findIndex((s) => s.tipo === 'carrera'); C.setSel(mi, si);
    const q = [...A.$('panel').querySelectorAll('textarea,input')].find((e) => e.value === C.P.modulos[0].estaciones[si].preguntas[0].q); if (q) escribir(q, '¿Pregunta editada en la auditoría?');
    C.setTab('personajes'); const nom = F('Nombre'); if (nom) escribir(nom, 'Personaje Auditado');
    C.setTab('apariencia'); const col = A.$('panel').querySelector('input[type=color]'); const colVal = '#123456'; if (col) { col.value = colVal; col.dispatchEvent(new A.w.Event('input')); col.dispatchEvent(new A.w.Event('change')); }
    await sleep(900);
    ok(C.P.titulo === 'Ambiente auditado' && C.P.modulos[0].estaciones[si].preguntas[0].q === '¿Pregunta editada en la auditoría?' && C.P.personajes[0].nombre === 'Personaje Auditado', 'los campos del editor cambian el proyecto', `pj=${C.P.personajes[0].nombre}`);
    const h = C.armarAVA(JSON.parse(JSON.stringify(C.P))); const cfg = JSON.parse(/<script id="ava-config" type="application\/json">([\s\S]*?)<\/script>/.exec(h)[1]);
    ok(cfg.titulo === 'Ambiente auditado' && cfg.modulos[0].estaciones[si].preguntas[0].q === '¿Pregunta editada en la auditoría?' && cfg.personajes[0].nombre === 'Personaje Auditado', 'el juego generado lleva título, pregunta y personaje editados');
    ok(!col || JSON.stringify(cfg).includes(colVal), 'el juego generado lleva el color editado', col ? '' : 'sin selector de color en Apariencia');
    fs.writeFileSync(path.join(HIST, '..', 'gen_editado.html'), h);
    // el juego generado muestra lo editado en pantalla
    const { JSDOM: J2 } = require('jsdom'); const vc = new VirtualConsole(); const errs = []; vc.on('jsdomError', (e) => { const m = String(e.message || e); if (!/Not implemented|getContext/.test(m)) errs.push(m); });
    const G = new J2(h, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.org/g/', virtualConsole: vc, beforeParse(w) { w.matchMedia = () => ({ matches: false, addListener() { }, removeListener() { } }); w.fetch = async () => ({ ok: true, json: async () => ({}) }); w.document.fonts = { load: async () => [] }; w.HTMLCanvasElement.prototype.getContext = () => null; w.speechSynthesis = undefined; } });
    await sleep(800); const txt = G.window.document.body.textContent;
    ok(txt.includes('Ambiente auditado') && txt.includes('Personaje Auditado'), 'el juego arranca y muestra el título y el personaje editados');
    ok(errs.length === 0, 'el juego generado arranca sin errores JS', errs.slice(0, 2).join(' / '));
    G.window.close(); A.w.close();
  }

  fs.writeFileSync(path.join(HIST, '..', 'creador_resultado.json'), JSON.stringify({ fallas, R, sinEfecto: R.sinEfecto, totalBotones: R.totalBotones }, null, 1));
  console.log(fallas ? `\n${fallas} FALLAS` : '\nTODO OK');
  process.exit(fallas ? 1 : 0);
})().catch((e) => { console.log('ERROR', e.stack); process.exit(2); });
