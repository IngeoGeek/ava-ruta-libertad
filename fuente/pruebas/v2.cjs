// Recorre TODA la ruta v2 sin 3D (jsdom): módulos, material, cestas, V/F, parejas, completar, carrera 2D, puente 2D, museo 2D, encuestas.
const fs = require('fs'); const { JSDOM, VirtualConsole } = require('jsdom');
const file = process.argv[2] || __dirname + '/../dist/ruta-libertad.html';
const errs = []; const vc = new VirtualConsole();
vc.on('jsdomError', (e) => { const m = String(e && (e.message || e)); if (!/Not implemented: HTMLCanvasElement|getContext/.test(m)) errs.push('jsdomError: ' + m + (e.detail ? ' ' + (e.detail.stack || e.detail) : '')); });
vc.on('error', (...a) => { const m = a.join(' '); if (!/Error creating WebGL context/.test(m)) errs.push('console.error: ' + m); });
const dom = new JSDOM(fs.readFileSync(file, 'utf8'), { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.org/ava/', virtualConsole: vc,
  beforeParse(w) { w.matchMedia = () => ({ matches: false, addListener() { }, removeListener() { } }); w.fetch = async () => ({ ok: true, json: async () => ({ ok: true }) });
    w.document.fonts = { load: async () => [] }; w.HTMLCanvasElement.prototype.getContext = () => null; w.speechSynthesis = undefined; w.document.elementFromPoint = () => null; } });
const w = dom.window, d = w.document, $ = (id) => d.getElementById(id);
const vis = (id) => { const e = $(id); return e && !e.hidden; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (e) => { if (!e) throw new Error('no hay elemento'); e.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); };
const log = (...a) => console.log(...a);
const CFG = JSON.parse($('ava-config').textContent); const EST = CFG.modulos.flatMap((m) => m.estaciones.filter((e) => !e.libre)); const CFGT = CFG;
const bTxt = (root, re) => [...root.querySelectorAll('button')].find((b) => !b.hidden && !b.disabled && re.test(b.textContent));
const avanzar = async (re = /Siguiente|Ver resultado|Volver a la carrera|Seguir/) => { const b = bTxt($('miniBody'), re); if (b) { click(b); await sleep(30); return true; } return false; };
const res = {};
async function jugar(st) {
  const t = st.tipo;
  if (t === 'encuesta') { for (let k = 0; k < 600 && vis('enc'); k++) { const body = $('encBody'); const ta = body.querySelector('textarea'); if (ta) { ta.value = 'Bien'; ta.dispatchEvent(new w.Event('input', { bubbles: true })); } const bs = [...body.querySelectorAll('button')]; const p = bs.find((x) => !/Escuchar|Prefiero/.test(x.textContent)); if (!p) break; click(p); await sleep(20); } return; }
  if (t === 'lectura') { for (let k = 0; k < 20 && vis('lect'); k++) { const bs = [...$('lBody').querySelectorAll('button')].filter((x) => !x.disabled && !/Escuchar|Atrás|Volver/.test(x.textContent)); const b = bs.find((x) => /Terminar/.test(x.textContent)) || bs.find((x) => /Seguir|pregunta/.test(x.textContent)) || [...$('lBody').querySelectorAll('.opt')].find((o) => ((st.preguntas && st.preguntas.length ? st.preguntas : [st.pregunta]).filter(Boolean)).some((q) => o.querySelector('.ot').textContent === q.ok)) || bs[0]; if (!b) break; click(b); await sleep(20); } return; }
  if (t === 'cestas') { let n = 0; for (let k = 0; k < 40 && vis('mini'); k++) { const card = d.querySelector('.mcard'); const it = st.items.find((i) => i.t === card.textContent); if (!it) { if (!(await avanzar())) break; continue; }
      const idx = n === 1 ? (it.c + 1) % st.cestas.length : it.c; n++; click(d.querySelectorAll('.mbask')[idx]); await sleep(700); await avanzar(); } res.cestas = $('miniPts').textContent; return; }
  if (t === 'vf') { let n = 0; for (let k = 0; k < 40 && vis('mini'); k++) { const q = $('miniBody').querySelector('.encq').textContent; const a = st.afirmaciones.find((x) => x.t === q); const v = n === 2 ? !a.v : a.v; n++;
      click(bTxt($('miniBody'), v ? /^Verdadero$/ : /^Falso$/)); await sleep(30); if (n === 1) res.vfFb = $('miniBody').querySelector('.mfb').textContent.slice(0, 80); await avanzar(); } return; }
  if (t === 'parejas' && st.modo === 'memoria') { const cards = () => [...d.querySelectorAll('.mmc')]; const par = (b) => st.pares.findIndex((p) => p.a === b.querySelector('.tx').textContent || p.b === b.querySelector('.tx').textContent);
      const c0 = cards()[0]; const otra = cards().find((b) => par(b) !== par(c0)); click(c0); click(otra); await sleep(1100); res.memoriaFallo = cards().filter((b) => b.classList.contains('up')).length;
      for (let k = 0; k < 20; k++) { const libres = cards().filter((b) => !b.classList.contains('done')); if (!libres.length) break; const a = libres[0]; const b = libres.find((x) => x !== a && par(x) === par(a)); click(a); click(b); await sleep(10); }
      res.memoria = $('miniProg').textContent; click(bTxt($('miniBody'), /Ver resultado/)); await sleep(30); return; }
  if (t === 'parejas') { const L = [...d.querySelectorAll('.mcol')[0].children], R = [...d.querySelectorAll('.mcol')[1].children];
      click(L[0]); const pa = st.pares.find((p) => p.a === L[0].textContent); const malo = R.find((r) => r.textContent !== pa.b); click(malo); await sleep(20);
      for (const l of L) { const p = st.pares.find((x) => x.a === l.textContent); click(l); click(R.find((r) => r.textContent === p.b)); await sleep(10); }
      res.parejas = $('miniProg').textContent; await avanzar(); return; }
  if (t === 'completar') { const words = [...st.texto.matchAll(/\[([^\]]+)\]/g)].map((m) => m[1]); const chips = () => [...d.querySelectorAll('.mbank .mchip')].filter((c) => !c.hidden);
      // primer intento: dos palabras cambiadas
      const orden = words.slice(); [orden[0], orden[1]] = [orden[1], orden[0]];
      for (const wd of orden) click(chips().find((c) => c.textContent === wd)); await sleep(10); click(bTxt($('miniBody'), /^Revisar$/)); await sleep(1000);
      res.completar1 = $('miniBody').querySelector('.mfb').textContent;
      const holes = [...d.querySelectorAll('.mhole')]; for (let i = 0; i < holes.length; i++) if (!holes[i].classList.contains('good')) { click(holes[i]); click(chips().find((c) => c.textContent === words[i])); }
      click(bTxt($('miniBody'), /^Revisar$/)); await sleep(30); res.completar2 = $('miniBody').querySelector('.mfb').textContent; await avanzar(); return; }
  if (t === 'carrera') { let n = 0; for (let k = 0; k < 40 && vis('mini'); k++) { const q = $('miniBody').querySelector('.encq'); if (!q) break; const Q = st.preguntas.find((x) => x.q === q.textContent); const F = (st.fuentes || []).find((x) => x.q === q.textContent);
      if (Q) { const ops = [...$('miniBody').querySelectorAll('.opt')]; const o = n === 1 ? ops.find((x) => !x.textContent.includes(Q.ok)) : ops.find((x) => x.textContent.includes(Q.ok)); n++; click(o); await sleep(20); if (bTxt($('miniBody'), /Archivo/)) { res.calab = true; click(bTxt($('miniBody'), /Archivo/)); await sleep(20); continue; } await avanzar(); }
      else if (F) { click(bTxt($('miniBody'), new RegExp('^' + F.ok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'))); await sleep(20); res.calabTxt = $('miniBody').querySelector('.mfb').textContent; await avanzar(); } else break; } return; }
  if (t === 'puente') { const tray = () => [...d.querySelectorAll('.mtray .mchip')]; const H = st.hechos.map((h) => h.n); const orden = H.slice(); [orden[3], orden[4]] = [orden[4], orden[3]];
      for (const h of orden) click(tray().find((c) => c.textContent === h)); click(bTxt($('miniBody'), /Cruzar/)); await sleep(20); res.puente1 = $('miniBody').querySelector('.mfb').textContent;
      for (let k = 0; k < 10; k++) { const sl = [...d.querySelectorAll('.mslot')].find((s) => s.classList.contains('full') && !s.classList.contains('good')); if (!sl) break; click(sl); }
      while (tray().length) { const libre = [...d.querySelectorAll('.mslot')].findIndex((s) => !s.classList.contains('full')); click(tray().find((c) => c.textContent === H[libre])); }
      click(bTxt($('miniBody'), /Cruzar/)); await sleep(20); res.puente2 = $('miniBody').querySelector('.mfb').textContent + ' | fechas: ' + d.querySelectorAll('.mfch').length; await avanzar(); return; }
  if (t === 'cierre') { res.cierre = []; for (let k = 0; k < 60 && vis('mini'); k++) { const mb = $('miniBody'); const paso = $('miniProg').textContent; if (!res.cierre.includes(paso.split(' · ')[1])) res.cierre.push(paso.split(' · ')[1]);
      if (k === 0) { res.cierreVideo = !!mb.querySelector('video'); res.cierreVideoSrc = (mb.querySelector('video') || {}).src ? mb.querySelector('video').src.slice(0, 22) : ''; }
      const ids = [...mb.querySelectorAll('.cidea')].filter((c) => !c.classList.contains('vista')); if (ids.length) { ids.forEach((c) => click(c)); await sleep(10); }
      const op = [...mb.querySelectorAll('.opt')].filter((o) => !o.disabled); if (op.length) { if (!res.repasoQ) res.repasoQ = mb.querySelector('.encq').textContent.slice(0, 70); click(op[0]); await sleep(20); }
      const ta = mb.querySelector('textarea.eta'); if (ta && !ta.value) { ta.value = 'Creo que los criollos querían más poder sin romper del todo con el rey.'; ta.dispatchEvent(new w.Event('input', { bubbles: true })); }
      const b = bTxt(mb, /Ya la vi|Seguir|Siguiente|Guardar y seguir|Terminar módulo/); if (!b || b.disabled) break; click(b); await sleep(30); } return; }
  // retos de la versión 5
  const mb = () => $('miniBody'); const op = (sel, tx) => [...mb().querySelectorAll(sel)].find((x) => x.textContent === tx || x.querySelector('b') && x.querySelector('b').textContent === tx);
  const escribe = () => { const ta = mb().querySelector('textarea.eta'); ta.value += ' cada grupo tenía sus propias razones y sus miedos.'; ta.dispatchEvent(new w.Event('input', { bubbles: true })); };
  if (t === 'noticia') { for (let k = 0; k < 12 && vis('mini'); k++) { click(mb().querySelector('.encgo')); await sleep(10); } return; }
  if (t === 'aventura') { const N = { a: 0 }; for (let k = 0; k < 20 && vis('mini'); k++) { const q = mb().querySelector('.encq'); if (!q) { click(mb().querySelector('.encgo')); break; } const T = q.textContent; let ok; if (st.nivel === 'farol') { const l = st.lenos.find((x) => T.includes('«' + x.t + '»')); ok = l.ok ? 'Sí, venía de antes' : 'No, pasó después'; } else if (st.nivel === 'rumores') { const r = st.rumores.find((x) => T.includes(x.t)); ok = st.docs.find((d) => d.id === r.doc).t; } else if (st.nivel === 'paramo') ok = st.pasos.find((x) => T.includes('«' + x.antes + '»')).ok; else if (st.nivel === 'miradas') ok = st.miradas.find((v) => v.r.some((z) => T.includes('«' + z + '»'))).n; else ok = String(st.leyes[st.personas.findIndex((g) => T.includes(g.n + '?')) - 1].a); click(op('.eopt', ok)); await sleep(5); click(mb().querySelector('.big')); await sleep(5); void N; } return; }
  if (t === 'cadena') { for (let k = 0; k < st.eslabones.length; k++) { const x = st.eslabones[k]; if (k === 1) { click(op('.eopt', x.bad[0])); res.cadenaPista = mb().querySelector('.mfb').textContent; } click(op('.eopt', x.ok)); await sleep(10); if (k === 1) res.cadena60 = mb().querySelector('.mfb').textContent; click(mb().querySelector('.big')); await sleep(10); } click(mb().querySelector('.encgo')); return; }
  if (t === 'balsa') { for (let k = 0; k < st.cajas.length; k++) { const q = mb().querySelector('.encq').textContent.slice(1, -1); const x = st.cajas.find((c) => c.t === q); click(mb().querySelectorAll('.tres button')[x.l]); await sleep(5); click(mb().querySelector('.big')); await sleep(5); } for (const x of st.pruebas) { click(op('.eopt', x.ok)); await sleep(5); click(mb().querySelector('.big')); await sleep(5); } for (let k = 0; k < st.frases.length; k++) { escribe(); click(mb().querySelector('.big')); await sleep(5); } return; }
  if (t === 'lente') { for (const x of st.elementos) { click(mb().querySelectorAll('.tres button')[x.r]); await sleep(5); click(mb().querySelector('.big')); await sleep(5); if (x.para) { click(op('.eopt', x.para.ok)); await sleep(5); click(mb().querySelector('.big')); await sleep(5); } } return; }
  if (t === 'cabildo') { const PR = CFGT.pruebas; for (const x of st.rondas) { click(op('.prow', PR.find((q) => q.id === x.ok).t)); await sleep(5); click(mb().querySelector('.big')); await sleep(5); } return; }
  if (t === 'vitrina') { res.vitrinaPruebas = mb().querySelectorAll('.prow').length; [...mb().querySelectorAll('.prow')].slice(0, 3).forEach((b) => click(b)); click(mb().querySelector('.encgo')); await sleep(10); escribe(); click(mb().querySelector('.big')); return; }
  if (t === 'museo') { for (let k = 0; k < 40 && vis('mini'); k++) { const b = bTxt($('miniBody'), /Seguir leyendo|Siguiente sala|Terminar el museo/); if (!b) break; click(b); await sleep(10); } return; }
}
(async () => {
  await sleep(600);
  $('code').value = 'A01'; $('nick').value = 'Cóndor'; click($('play')); await sleep(200);
  log('módulo:', vis('sModRow') ? $('sMod').textContent : '(oculto)', '| estudiar:', !$('sStudy').hidden, '| separadores:', d.querySelectorAll('.msep').length, '| puntos:', d.querySelectorAll('.sdot').length);
  click($('sStudy')); await sleep(50); log('estudio:', vis('estudio'), $('eTitle').textContent, '| materiales:', d.querySelectorAll('.emat').length); click($('eBack')); await sleep(50); log('vuelve a la ruta:', vis('ruta'));
  for (let i = 0; i < EST.length; i++) {
    const st = EST[i]; if ($('sTitle').textContent !== st.titulo) { log('ESPERABA', st.titulo, 'Y HAY', $('sTitle').textContent); break; }
    click($('sGo')); await sleep(60);
    if (st.tipo !== 'encuesta' && st.tipo !== 'lectura' && !vis('mini')) { log('NO ABRIÓ', st.tipo, $('toast').textContent); break; }
    await jugar(st); await sleep(80);
    log(`${String(i + 1).padStart(2)} ${st.tipo.padEnd(9)} hecha:${vis('stDone')} ${$('dTitle').textContent} · ${$('dPts').textContent} pts · ${'★'.repeat(($('dStars').innerHTML.match(/<b>/g) || []).length)} · repasar:${!$('dRev').hidden}`);
    if (!vis('stDone')) { log('  cuerpo:', ($('miniBody') || {}).textContent.slice(0, 200)); break; }
    click($('dOk')); await sleep(60);
  }
  log('detalles:', JSON.stringify(res));
  { const id = JSON.parse(d.getElementById('ava-config').textContent).id; const ks = Object.keys(w.localStorage).filter((k) => k.startsWith('ava:' + id) && /prog/i.test(k)); ks.forEach((k) => { const v = JSON.parse(w.localStorage.getItem(k)); log('prog', k, Object.keys(v.done || {}).length, 'cert', !!v.cert, JSON.stringify(v.done)); }); }
  log('XP final:', $('xpTxt').textContent, $('xpLvl').textContent);
  const cola = JSON.parse(w.localStorage.getItem('ava:' + JSON.parse(d.getElementById('ava-config').textContent).id + ':cola') || '[]'); const tipos = {}; cola.forEach((e) => (tipos[e.tipo] = (tipos[e.tipo] || 0) + 1)); log('eventos:', cola.length, JSON.stringify(tipos));
  log('ejemplo cestas:', String(JSON.stringify(cola.find((e) => e.tipo === 'cestas'))).slice(0, 260));
  click($('rMenuBtn')); await sleep(30); click($('mCert')); await sleep(30); log('certificado:', vis('cert'), $('certTxt').textContent);
  log('ERRORES:', errs.length); errs.slice(0, 8).forEach((e) => log(' ', e.slice(0, 600)));
  process.exit(0);
})().catch((e) => { log('FALLO', e.stack); log('ERRORES:', errs.slice(0, 5)); process.exit(1); });
