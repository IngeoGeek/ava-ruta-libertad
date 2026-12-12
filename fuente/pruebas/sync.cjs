// Prueba de envío a la nube con fetch simulado (sin red real)
const fs = require('fs'); const { JSDOM, VirtualConsole } = require('jsdom');
const tpl = fs.readFileSync(__dirname + '/../dist/motor_plantilla.html', 'utf8');
const cfg = JSON.parse(fs.readFileSync(__dirname + '/../plantillas/independencia.json', 'utf8'));
cfg.registro = { url: 'https://script.google.com/macros/s/PRUEBA/exec', clave: 'clave-prueba' }; cfg.ingreso.codigos = ['A01', 'A02'];
const html = tpl.replace('__AVA_CONFIG__', JSON.stringify(cfg).replace(/<\//g, '<\\/')).replace('__AVA_TITULO__', 'Prueba');
let online = false, modo = 'ok'; const posted = []; const errs = []; const vc = new VirtualConsole(); vc.on('jsdomError', (e) => errs.push(String(e.message || e)));
const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.org/', virtualConsole: vc,
  beforeParse(w) { w.fetch = async (u, o) => { if (!online) throw new TypeError('Failed to fetch'); if (!o.body) return { ok: true, type: 'cors', json: async () => ({ ok: true, hoja: 'Hoja prueba', clave: modo !== 'clave' }) }; if (modo === 'clave') return { ok: true, type: 'cors', json: async () => ({ ok: false, error: 'clave' }) }; posted.push({ u, o: { ...o, body: JSON.parse(o.body) } }); if (modo === 'opaco') return { type: 'opaque', ok: false, json: async () => { throw new Error('opaque'); } }; return { ok: true, type: 'cors', json: async () => ({ ok: true, recibidos: JSON.parse(o.body).eventos.length }) }; };
    Object.defineProperty(w.navigator, 'onLine', { get: () => online }); w.document.fonts = { load: async () => [] }; w.HTMLCanvasElement.prototype.getContext = () => null; } });
const w = dom.window, $ = (id) => w.document.getElementById(id); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const click = (e) => e.dispatchEvent(new w.MouseEvent('click', { bubbles: true }));
(async () => {
  await sleep(500);
  $('code').value = 'Z99'; $('nick').value = 'x'; click($('play')); await sleep(80); console.log('código no inscrito:', $('loginErr').textContent);
  $('code').value = 'a02'; $('nick').value = 'Tigre'; click($('play')); await sleep(200);
  console.log('sin señal → chip:', $('rSync').textContent, '| enviados:', posted.length);
  online = true; w.dispatchEvent(new w.Event('online')); await sleep(300);
  console.log('con señal → chip:', $('rSync').textContent, '| envíos:', posted.length);
  const b = posted[0] && posted[0].o.body; if (b) console.log('lote:', b.ava, b.titulo, 'clave ok:', b.clave === 'clave-prueba', 'eventos:', b.eventos.length, 'tipos:', b.eventos.map((e) => e.tipo).join(','), '| método', posted[0].o.method, posted[0].o.mode, posted[0].o.headers && JSON.stringify(posted[0].o.headers));
  if (b) console.log('campos:', Object.keys(b.eventos[0]).join(','));
  // segundo ingreso del mismo estudiante = n_acceso 2
  click($('rMenuBtn')); await sleep(30); click($('mExit')); await sleep(60); $('code').value = 'A02'; $('nick').value = 'Tigre'; click($('play')); await sleep(300);
  const all = posted.flatMap((p) => p.o.body.eventos); const acc = all.filter((e) => e.tipo === 'acceso');
  console.log('accesos enviados:', acc.map((e) => `${e.codigo}|${e.seudonimo}|n=${e.n_acceso}`).join(' ; '), '| ids únicos:', new Set(all.map((e) => e.id)).size === all.length);
  // respuesta opaca: se marca como enviado y no se duplica
  modo = 'opaco'; const n0 = posted.length; click($('rMenuBtn')); await sleep(30); click($('mProg')); await sleep(30); console.log('mi progreso:', $('pgMin').textContent, '|', $('pgEst').textContent, '|', $('pgPct').textContent, '|', $('pgMods').children.length, 'módulos');
  click($('pgClose')); await sleep(20); click($('rMenuBtn')); await sleep(20); click($('mExit')); await sleep(400);
  const op = posted.slice(n0).flatMap((p) => p.o.body.eventos); console.log('opaco: envíos', posted.length - n0, 'ids únicos:', new Set(op.map((e) => e.id)).size === op.length, 'tipos:', [...new Set(op.map((e) => e.tipo))].join(','));
  // clave equivocada: no se marca y el panel docente lo avisa
  modo = 'clave'; $('code').value = 'A01'; $('nick').value = 'Puma'; click($('play')); await sleep(300); click($('rMenuBtn')); await sleep(20); click($('mExit')); await sleep(300);
  click($('docBtn')); await sleep(30); $('pinIn').value = '2027'; click($('pinOk')); await sleep(50);
  console.log('clave mala → por enviar:', $('dPend').textContent, '| aviso:', $('dErr').textContent.slice(0, 70), '| filas tabla:', $('dUsers').children.length, '| cols:', $('dUsers').children[0].children.length);
  click($('dProbar')); await sleep(80); console.log('probar conexión:', w.document.getElementById('toast').textContent);
  modo = 'ok'; click($('dSync')); await sleep(400); console.log('clave buena → por enviar:', $('dPend').textContent);
  console.log('ERRORES:', errs.length, errs.slice(0, 3));
  process.exit(0);
})();
