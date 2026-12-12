// Pruebas de la Entrega 1: puntuación por intento, modos práctica e investigación, borrador y reapertura.
// Uso:  node pruebas/medicion.cjs                 (todos los casos sobre dist/)
//       node pruebas/medicion.cjs --caso1 <html>  (solo el caso 1, para reproducir el error en una versión anterior)
// Datos ficticios: códigos T01…T09 y seudónimos inventados.
const fs = require('fs'); const path = require('path'); const { JSDOM, VirtualConsole } = require('jsdom');
const DIST = path.join(__dirname, '..', 'dist');
let fallas = 0; const ok = (c, m) => { console.log((c ? 'OK    ' : 'FALLA ') + m); if (!c) fallas++; return c; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function abrir(html, store = {}, url = 'https://example.org/ava/') {
  const errs = []; const vc = new VirtualConsole();
  vc.on('jsdomError', (e) => { const m = String(e && (e.message || e)); if (!/Not implemented|getContext/.test(m)) errs.push(m); });
  vc.on('error', (...a) => { const m = a.join(' '); if (!/WebGL/.test(m)) errs.push(m); });
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url, virtualConsole: vc,
    beforeParse(w) { for (const [k, v] of Object.entries(store)) w.localStorage.setItem(k, v);
      w.matchMedia = () => ({ matches: false, addListener() { }, removeListener() { } }); w.fetch = async () => ({ ok: true, json: async () => ({ ok: true }) });
      w.document.fonts = { load: async () => [] }; w.HTMLCanvasElement.prototype.getContext = () => null; w.speechSynthesis = undefined;
      w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => { }; } });
  const w = dom.window, d = w.document, $ = (id) => d.getElementById(id);
  const cfg = JSON.parse($('ava-config').textContent);
  return { w, d, $, errs, cfg, vis: (id) => { const e = $(id); return !!e && !e.hidden; }, click: (e) => { if (!e) throw new Error('falta un elemento'); e.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); },
    store() { const o = {}; for (let i = 0; i < w.localStorage.length; i++) { const k = w.localStorage.key(i); o[k] = w.localStorage.getItem(k); } return o; },
    prog(c, s) { return JSON.parse(w.localStorage.getItem(`ava:${cfg.id}:prog:${c}|${s}`) || 'null'); },
    cola() { return JSON.parse(w.localStorage.getItem(`ava:${cfg.id}:cola`) || '[]'); }, cerrar() { w.close(); } };
}
async function entrar(A, codigo, seud) { await sleep(500); A.$('code').value = codigo; A.$('nick').value = seud; A.click(A.$('play')); await sleep(150); }
const botones = (A, re) => [...A.$('encBody').querySelectorAll('button')].filter((b) => re.test(b.textContent.trim()));

// Responde el instrumento abierto. plan(ítem, clase) devuelve 'ok' | 'mal' | 'omitir' | 'si' (cualquier valor) | 'cerrar'.
async function responder(A, enc, plan, { enviar = true } = {}) {
  const items = enc.items.filter((it) => it && it.texto); const clase = (it) => it.tipo === 'opcion' && it.correcta ? 'conocimiento' : ['likert', 'escala', 'si_no'].includes(it.tipo) ? 'percepcion' : 'contexto';
  for (let paso = 0; paso < 200 && A.vis('enc'); paso++) {
    const prog = A.$('encProg').textContent; const m = /Pregunta (\d+) de/.exec(prog);
    if (!m) { // portada o cierre
      const ir = botones(A, /^(Empezar|Seguir donde ibas)$/)[0]; if (ir) { A.click(ir); await sleep(20); continue; }
      if (!enviar) return 'en_cierre';
      const env = botones(A, /^Enviar respuestas$/)[0]; if (env) { A.click(env); await sleep(20); const conf = botones(A, /^Sí, enviar así$/)[0]; if (conf) { A.click(conf); await sleep(20); } continue; }
      return 'sin_boton';
    }
    const it = items[+m[1] - 1]; const accion = plan(it, clase(it));
    if (accion === 'cerrar') { A.click(A.$('encClose')); await sleep(20); const s = botones(A, /^Salir y seguir después$/)[0]; if (s) { A.click(s); await sleep(20); } return 'cerrado'; }
    const ta = A.$('encBody').querySelector('textarea');
    if (ta) { ta.value = accion === 'omitir' ? '' : 'Respuesta de prueba'; A.click(botones(A, /^Siguiente$/)[0]); await sleep(5); continue; }
    if (accion === 'omitir') { A.click(A.$('encBody').querySelector('.skip')); await sleep(5); continue; }
    const ops = [...A.$('encBody').querySelectorAll('.eopt')];
    const b = accion === 'ok' ? ops.find((x) => x.textContent.trim() === it.correcta) : accion === 'mal' ? ops.find((x) => x.textContent.trim() !== it.correcta) : ops[0];
    A.click(b); await sleep(260);
  }
  return 'fin';
}
const conocimiento = (enc) => enc.items.filter((it) => it.tipo === 'opcion' && it.correcta);
const ultimoEv = (A, tipo, forma) => A.cola().filter((e) => e.tipo === tipo && (!forma || e.encuesta === forma)).pop();

async function caso1(html, etiqueta) {
  const A = abrir(html); const enc = A.cfg.encuestas.previa; const k1 = conocimiento(enc)[0].id;
  await entrar(A, 'T01', 'Colibrí'); A.click(A.$('sGo')); await sleep(80);
  await responder(A, enc, (it, cl) => (it.id === k1 ? 'ok' : 'omitir')); await sleep(100);
  const P = A.prog('T01', 'Colibrí') || {}; const ev = ultimoEv(A, 'encuesta', 'previa') || {}; const pg = ultimoEv(A, 'progreso') || {};
  console.log(`  [${etiqueta}] PROG.enc.previa = ${JSON.stringify(P.enc && P.enc.previa)}`);
  console.log(`  [${etiqueta}] evento encuesta: aciertos=${ev.aciertos} n_items=${ev.n_items} estado=${ev.estado} pct=${JSON.stringify(ev.pct)} | progreso.previa=${JSON.stringify(pg.previa)}`);
  const r = (P.enc || {}).previa || {};
  ok(r.estado === 'incompleto' && r.previstos === 9 && r.respondidos === 1 && r.correctos === 1 && r.pct == null, `caso 1 (${etiqueta}): 1 correcta y 8 omitidas → cobertura 1/9, Incompleto, sin porcentaje comparable`);
  ok(ev.n_items === 9 && ev.omitidos === 8 && ev.estado === 'incompleto' && ev.pct === '', `caso 1 (${etiqueta}): el evento para la hoja lleva 9 previstas, 8 omitidas y el % vacío`);
  ok(pg.previa_estado === 'incompleto' && pg.previa_pct === '', `caso 1 (${etiqueta}): la foto de progreso no muestra 100 %`);
  const filas = A.cola().filter((e) => e.tipo === 'respuesta' && e.encuesta === 'previa');
  ok(filas.length === enc.items.length && filas.filter((e) => e.omitida === 1).length === enc.items.length - 1, `caso 1 (${etiqueta}): se guardan las ${enc.items.length} filas crudas, ${enc.items.length - 1} marcadas como omitidas`);
  A.cerrar(); return A;
}

async function unitarias() {
  const M = await import(path.join(__dirname, '..', 'motor', 'src', 'medicion.mjs'));
  const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'plantillas', 'independencia.json'), 'utf8'));
  const prev = cfg.encuestas.previa; const K = prev.items.filter((it) => M.clase(it) === 'conocimiento');
  ok(prev.items.length === 14 && K.length === 9, `instrumento de referencia: ${prev.items.length} ítems iniciales, ${K.length} calificables`);
  const cl = prev.items.map((it) => M.clase(it)); ok(cl.filter((c) => c === 'contexto').length === 2 && cl.filter((c) => c === 'percepcion').length === 3, 'clases: 2 de contexto, 9 de conocimiento y 3 de percepción');
  const ans = (pares) => Object.fromEntries(pares.map(([id, r]) => [id, { respuesta: r, valor: 1 }]));
  const malo = (it) => it.opciones.find((o) => o !== it.correcta);
  let r = M.puntuar(prev, ans([[K[0].id, K[0].correcta]]), 'previa');
  ok(r.previstos === 9 && r.respondidos === 1 && r.omitidos === 8 && r.estado === 'incompleto' && r.pct === null && M.coberturaTxt(r) === '1/9', 'unitaria 1: 1 correcta, 8 omitidas → 1/9, Incompleto, sin %');
  r = M.puntuar(prev, {}, 'previa');
  ok(r.respondidos === 0 && r.estado === 'incompleto' && r.pct === null && r.cobertura === 0 && M.coberturaTxt(r) === '0/9', 'unitaria 2: sin respuestas → 0/9, sin calificación ni división por cero');
  r = M.puntuar(prev, ans(K.map((it, i) => [it.id, i < 5 ? it.correcta : malo(it)])), 'previa');
  ok(r.estado === 'completo' && r.correctos === 5 && r.incorrectos === 4 && r.pct === 55.6 && M.pctTxt(r.pct) === '55,6 %', `unitaria 3: 5 correctas y 4 incorrectas → 9/9, ${M.pctTxt(r.pct)}`);
  r = M.puntuar(prev, ans(K.map((it) => [it.id, it.correcta])), 'previa');
  ok(r.estado === 'completo' && r.pct === 100 && r.percepcion.respondidos === 0 && r.percepcion.previstos === 3, 'unitaria 4: 9 correctas con la percepción omitida → 100 % de conocimiento');
  const otra = { titulo: 'Fracciones', items: [{ id: 'a', tipo: 'opcion', texto: '1/2 + 1/2', opciones: ['1', '2'], correcta: '1' }, { id: 'b', tipo: 'opcion', texto: '1/4 de 8', opciones: ['2', '4'], correcta: '2' }, { id: 'c', tipo: 'opcion', texto: '3/3', opciones: ['1', '3'], correcta: '1' }, { id: 'd', tipo: 'opcion', texto: '2/4', opciones: ['1/2', '2'], correcta: '1/2' }, { id: 'e', tipo: 'likert', texto: 'Me gustan las fracciones' }] };
  r = M.puntuar(otra, ans([['a', '1'], ['b', '2'], ['c', '1'], ['d', '2']]), 'otra');
  ok(r.previstos === 4 && r.correctos === 3 && r.pct === 75 && M.pctTxt(r.pct) === '75,0 %', 'unitaria 5: otra materia, 4 calificables y 3 correctas → 75,0 %');
  const leg = M.leerResumen('1/1'); ok(leg.legado && leg.estado === 'por_recalcular' && leg.pct === null, 'dato de una versión anterior («1/1») queda marcado por recalcular, sin %');
  ok(M.versionForma(prev) === M.versionForma(JSON.parse(JSON.stringify(prev))) && M.versionForma(prev) !== M.versionForma(cfg.encuestas.final), 'la versión de la forma es estable y distingue la prueba inicial de la final');
  ok(M.puntuar(cfg.encuestas.entorno, {}, 'entorno').estado === 'no_aplica', 'la encuesta de ambiente no tiene puntaje de conocimiento (no aplica)');
}

(async () => {
  const solo1 = process.argv.indexOf('--caso1'); if (solo1 >= 0) { await caso1(fs.readFileSync(process.argv[solo1 + 1], 'utf8'), path.basename(process.argv[solo1 + 1])); console.log(fallas ? `\n${fallas} FALLAS` : '\nTODO OK'); process.exit(fallas ? 1 : 0); }
  console.log('— Funciones de medición (sin navegador)'); await unitarias();
  const html = fs.readFileSync(path.join(DIST, 'ruta-libertad.html'), 'utf8');
  require('./medicion_casos.cjs')({ abrir, entrar, responder, botones, conocimiento, ultimoEv, caso1, ok, sleep, html, DIST, fs, path }).then((n) => {
    console.log(fallas ? `\n${fallas} FALLAS` : '\nTODO OK'); process.exit(fallas ? 1 : 0); });
})().catch((e) => { console.log('ERROR', e.stack); process.exit(1); });
