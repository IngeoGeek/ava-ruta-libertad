// Prueba de humo en node + jsdom (sin WebGL: el motor entra en modo NO3D)
const fs = require('fs'); const { JSDOM, VirtualConsole } = require('jsdom');
const file = process.argv[2] || __dirname + '/../dist/ruta-libertad.html';
const errs = []; const vc = new VirtualConsole();
vc.on('jsdomError', (e) => { const m = String(e && (e.message || e)); if (!/Not implemented: HTMLCanvasElement|getContext/.test(m)) errs.push('jsdomError: ' + m + (e.detail ? ' ' + (e.detail.stack || e.detail) : '')); });
vc.on('error', (...a) => { const m = a.join(' '); if (!/Error creating WebGL context/.test(m)) errs.push('console.error: ' + m); });
const posted = [];
const dom = new JSDOM(fs.readFileSync(file, 'utf8'), { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.org/ava/', virtualConsole: vc,
  beforeParse(w) { w.matchMedia = () => ({ matches: false, addListener() { }, removeListener() { } }); w.fetch = async (u, o) => { posted.push(JSON.parse(o.body)); return { ok: true, json: async () => ({ ok: true }) }; };
    w.document.fonts = { load: async () => [] }; w.HTMLCanvasElement.prototype.getContext = () => null; w.speechSynthesis = undefined; } });
const w = dom.window, d = w.document, $ = (id) => d.getElementById(id);
const vis = (id) => { const e = $(id); return e && !e.hidden; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (e) => { if (!e) throw new Error('no hay elemento'); e.dispatchEvent(new w.MouseEvent('click', { bubbles: true })); };
const log = (...a) => console.log(...a);
(async () => {
  await sleep(600);
  log('listo:', !!w.__AVA_LISTO, '| menú visible:', vis('menu'), '| título:', d.title, '|', $('mTit').textContent);
  log('personajes:', d.querySelectorAll('#chars button').length);
  // ingreso con validación
  click($('play')); await sleep(50); log('error sin datos:', $('loginErr').textContent);
  $('code').value = 'A01'; $('nick').value = 'Cóndor<b>'; click($('play')); await sleep(200);
  log('ruta visible:', vis('ruta'), '| quién:', $('rWho').textContent, '| estación:', $('sTitle').textContent, '|', $('sKind').textContent);
  log('puntos de la ruta:', d.querySelectorAll('#rDots .sdot').length, 'bloqueadas:', d.querySelectorAll('#rDots .sdot.lock').length);
  // encuesta previa
  click($('sGo')); await sleep(100); log('encuesta visible:', vis('enc'), $('encTitle').textContent);
  for (let k = 0; k < 600 && vis('enc'); k++) {
    const body = $('encBody'); const b = body.querySelector('.eopt, .lk, button.big, .eta button, button');
    const ta = body.querySelector('textarea'); if (ta) { ta.value = 'Me gustó la carrera'; ta.dispatchEvent(new w.Event('input', { bubbles: true })); }
    const btns = [...body.querySelectorAll('button')]; const pick = btns.find((x) => !/Escuchar|Prefiero/.test(x.textContent)) || btns[0];
    if (!pick) { log('sin botones en encuesta', body.innerHTML.slice(0, 200)); break; } click(pick); await sleep(30);
  }
  await sleep(100); log('tras encuesta, stDone:', vis('stDone'), $('dTitle').textContent, $('dPts').textContent, $('dXp').textContent, '|', $('dBadge').textContent);
  click($('dOk')); await sleep(100);
  log('siguiente estación:', $('sTitle').textContent, $('sKind').textContent, '| xp:', $('xpTxt').textContent, $('xpLvl').textContent);
  // lectura
  click($('sGo')); await sleep(100); log('lectura visible:', vis('lect'), $('lTitle').textContent);
  for (let k = 0; k < 20 && vis('lect'); k++) { const bs = [...$('lBody').querySelectorAll('button')].filter((x) => !x.disabled && !/Escuchar|Atrás|Volver/.test(x.textContent)); const b = bs.find((x) => /Terminar/.test(x.textContent)) || bs.find((x) => /Seguir|pregunta/.test(x.textContent)) || bs[0]; if (!b) break; click(b); await sleep(40); }
  await sleep(100); log('tras lectura stDone:', vis('stDone'), $('dPts').textContent, $('dStars').textContent.length);
  click($('dOk')); await sleep(100);
  log('estación 3:', $('sTitle').textContent, $('sKind').textContent);
  click($('sGo')); await sleep(100); log('estación 3 abre su juego (2D):', vis('mini'), $('miniKind') && $('miniKind').textContent); click($('miniClose')); await sleep(80); log('vuelve a la ruta:', vis('ruta'));
  // sincronización simulada
  if (w.__probarSync) {}
  // panel docente
  click($('rMenuBtn')); await sleep(50); click($('mExit')); await sleep(100); log('menú tras salir:', vis('menu'));
  click($('docBtn')); await sleep(50); log('pin visible:', vis('pinBox')); $('pinIn').value = '2027'; click($('pinOk')); await sleep(100);
  log('docente visible:', vis('docente'), '| eventos:', $('dEv').textContent, '| pendientes:', $('dPend').textContent, '| filas:', d.querySelectorAll('#dUsers tr').length);
  log('fila 1:', d.querySelector('#dUsers tr') && d.querySelector('#dUsers tr').textContent);
  const keys = Object.keys(w.localStorage); log('claves:', keys.length, keys.slice(0, 8).join(' '));
  const cola = JSON.parse(w.localStorage.getItem('ava:ruta-libertad-8:cola') || '[]'); log('eventos en cola:', cola.length, 'tipos:', [...new Set(cola.map((e) => e.tipo))].join(','));
  log('ejemplo respuesta:', String(JSON.stringify(cola.find((e) => e.tipo === 'respuesta'))).slice(0, 300));
  log('ERRORES:', errs.length); errs.slice(0, 8).forEach((e) => log(' ', e.slice(0, 600)));
  process.exit(0);
})().catch((e) => { log('FALLO', e.stack); log('ERRORES:', errs.slice(0, 5)); process.exit(1); });
