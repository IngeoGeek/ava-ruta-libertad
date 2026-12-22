// ================== estado, registro y cámara ==================
const reg = createRegistro(CFG.id ? CFG : Object.assign({ id: 'ava' }, CFG), { onChange: () => syncChip() });
const DB = reg.store;
// Cada respuesta equivocada queda en PROG.err[estación] para el repaso del cierre del módulo.
function anotarError(tipo, o) {
  if (!PROG || !o || !o.estacion || !o.pregunta || o.correcta == null || o.correcta === '' || o.acierto !== 0 || ['respuesta', 'puente', 'repaso', 'reflexion'].includes(tipo)) return;
  const E = PROG.err = PROG.err || {}; const l = E[o.estacion] = E[o.estacion] || []; const q = String(o.pregunta).slice(0, 400);
  if (l.some((x) => x.q === q)) return; l.push({ q, ok: String(o.correcta).slice(0, 300), el: String(o.respuesta || '').slice(0, 300), tipo }); if (l.length > 30) l.shift(); }
{ const add0 = reg.add.bind(reg); reg.add = (tipo, o) => { try { anotarError(tipo, o); } catch (e) { } return add0(tipo, o); }; }
// modo ligero: sin 3D en los juegos y menos carga gráfica (para celulares de gama baja)
const LIGERO = DB.get('ligero', false) === true;
const USE2D = NO3D || CFG.solo2D === true || LIGERO;
if (LIGERO && !NO3D) { try { renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; } catch (e) { } }
let player = null, USER = null, PROG = null, CUR = 0, ACTIVE = null;
let pjSel = PJ[0].id;

const S = { mode: 'login', t: 0, phase: '', pt: 0, q: 0, order: [], choice: -1, score: 0, timer: 0, fails: 0, walkX: -9.6, calab: null, falling: -1, hits: 0, rounds: 5, tlim: 15 };
const START = [0, 0.6], STANDBY = [0, -37.4];
const posP = new THREE.Vector3(0, 0, 0.6); let target = null, faceCam = true;
function spotFor(i) { return [TILEPOS[i][0] + 0.4, TILEPOS[i][1] + 0.6]; }

function resize() { const w = window.innerWidth, h = window.innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
window.addEventListener('resize', resize); resize();
function camFor(target, back, height, lookOffY = 0) {
  const a = cam.aspect; const k = a < 1 ? clamp(0.85 / a, 1, 2.3) : 1; cam.fov = a < 1 ? 58 : 50; cam.updateProjectionMatrix();
  return [[target[0], height * k, target[2] + back * k], [target[0], lookOffY, target[2]]];
}
let camP = new THREE.Vector3(0, 6, 12), camL = new THREE.Vector3(0, 1, -8);
function smoothCam(pos, look, dt, rate = 3) { const k = 1 - Math.exp(-rate * dt); camP.lerp(new THREE.Vector3(...pos), k); camL.lerp(new THREE.Vector3(...look), k); cam.position.copy(camP); cam.lookAt(camL); }
// Centro del espacio que deja libre la tarjeta: abajo en vertical, a la derecha en horizontal
let HUECO = { t: -9, v: [0, 0], alto: 1 };
function huecoLibre(caja, panel) { if (S.t - HUECO.t < 0.15 && HUECO.p === panel) return HUECO.v; const w = window.innerWidth, h = window.innerHeight; const p = $(panel), b = $(caja); let v = [0, 0], alto = h; if (p && b && !p.hidden) { const r = b.getBoundingClientRect(); if (r.height) { if (w / h < 1) { const sup = 58, inf = Math.max(sup + 60, r.top); alto = inf - sup; v = [0, h / 2 - (sup + inf) / 2]; } else if (r.left > w * 0.3) v = [w / 2 - r.left / 2, 0]; else if (r.top > h * 0.4) { alto = r.top - 58; v = [0, h / 2 - (58 + r.top) / 2]; } } } HUECO = { t: S.t, v, alto, p: panel }; return v; }
function viewShift() { const w = window.innerWidth, h = window.innerHeight; cam.clearViewOffset();
  if (S.mode === 'race') { const libre = ['intro', 'run', 'respawn', 'fundido'].includes(S.phase); S.vk = lerp(S.vk || 0, libre ? 0 : 1, 0.12); if (w / h < 1) cam.setViewOffset(w, h, 0, -h * 0.2 * S.vk, w, h); else cam.setViewOffset(w, h, -w * 0.18 * S.vk, 0, w, h); }
  if (S.mode === 'puente' || S.mode === 'mini') { const [ox, oy] = huecoLibre(S.mode === 'puente' ? 'bridgeBox' : 'miniSheet', S.mode === 'puente' ? 'bridgeUI' : 'mini'); S.ox = lerp(S.ox || 0, ox, 0.15); S.oy = lerp(S.oy || 0, oy, 0.15); cam.setViewOffset(w, h, S.ox, S.oy, w, h); }
  if (S.mode === 'ruta') { if (w / h < 1) cam.setViewOffset(w, h, 0, h * 0.16, w, h); else cam.setViewOffset(w, h, w * 0.18, 0, w, h); } }

// ================== interfaz general ==================
const PANELES = ['menu', 'ruta', 'rMenu', 'stDone', 'enc', 'lect', 'hud', 'qcard', 'calab', 'bridgeUI', 'rankPanel', 'cert', 'pinBox', 'docente', 'museo', 'arOverlay', 'mini', 'estudio', 'progreso', 'morral', 'libre', 'runUI', 'avUI'];
function showPanel(id) { const ids = Array.isArray(id) ? id : [id]; for (const p of PANELES) { const e = $(p); if (e) e.hidden = !ids.includes(p); } $('menuBottom').hidden = !ids.includes('menu') || ids.includes('rankPanel') || ids.includes('pinBox') || ids.includes('docente'); const pt = $('pjTag'); if (pt) pt.hidden = NO3D || $('menuBottom').hidden; if (!$('menuBottom').hidden && typeof MENU !== 'undefined') MENU.frameT = -9; }
function toast(txt, color = '#111536', ms = 1600) { const t = $('toast'); t.textContent = txt; t.style.background = color; t.hidden = false; t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; clearTimeout(toast.h); toast.h = setTimeout(() => (t.hidden = true), ms); }
function setScore() { $('pts').textContent = S.score; }
const inFrameTop = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
function descargar(nombre, texto, tipo = 'text/csv') { try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto], { type: tipo })); a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); return true; } catch (e) { toast('No se pudo descargar aquí', '#E11D48'); return false; } }

// textos e identidad del ambiente
(function aplicarTema() {
  try { document.title = CFG.titulo || 'Ambiente gamificado'; } catch (e) { }
  const r = document.documentElement.style; r.setProperty('--principal', T.principal); r.setProperty('--acento', T.acento); r.setProperty('--interfaz', T.interfaz); r.setProperty('--cielo', T.cielo);
  const mt = document.querySelector('meta[name=theme-color]'); if (mt) mt.content = T.principal;
  $('mEtiq').textContent = CFG.etiqueta || ''; $('mEtiq').hidden = !CFG.etiqueta; $('mTit').textContent = CFG.titulo || 'Ambiente de aprendizaje'; $('mSub').textContent = CFG.subtitulo || '';
  $('mInst').textContent = [CFG.institucion, CFG.curso ? 'Curso ' + CFG.curso : ''].filter(Boolean).join(' · ');
  const ing = CFG.ingreso || {}; $('codeWrap').hidden = ing.pedirCodigo === false; $('codeLab').textContent = ing.etiquetaCodigo || 'Tu código'; $('nickLab').textContent = ing.etiquetaSeudonimo || 'Tu seudónimo';
})();

// ================== sincronización con la nube ==================
function hayUrl() { return !!((CFG.registro || {}).url || '').trim(); }
function syncChip() { const c = $('rSync'); if (!c) return; const n = reg.pendientes(); c.className = 'chip';
  if (!hayUrl()) { c.textContent = 'Guardado aquí'; c.classList.add('off'); return; }
  if (navigator.onLine === false) { c.textContent = n ? `Sin señal · ${n} guardados` : 'Sin señal'; c.classList.add('off'); return; }
  if (n) { c.textContent = `${n} por enviar`; c.classList.add('wait'); } else { c.textContent = 'Nube al día'; c.classList.add('ok'); } }
async function syncTodo() { if (!hayUrl()) return { ok: false, motivo: 'sin_url' }; let total = 0; for (let k = 0; k < 20; k++) { const r = await reg.sync(); if (!r.ok) return Object.assign(r, { total }); total += r.n || 0; if (!r.n || reg.pendientes() === 0) break; } syncChip(); return { ok: true, total }; }
window.addEventListener('online', () => { syncChip(); syncTodo(); });
window.addEventListener('offline', syncChip);
setInterval(() => { if (USER && reg.pendientes() && navigator.onLine !== false) syncTodo(); }, 45000);

// ================== tiempo de uso ==================
// Solo cuenta el tiempo con la app a la vista y con algún toque en el último minuto y medio.
let hiddenAt = 0, sesionT0 = Date.now();
['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((t) => window.addEventListener(t, () => reg.actividad(), { passive: true, capture: true }));
function sumarSeg(seg) { if (PROG && seg > 0) { PROG.seg = (PROG.seg || 0) + seg; guardarProg(); } }
function tiempoReg(est) { const seg = reg.registrarTiempo({ estacion: est || (ACTIVE ? ACTIVE.id : '') }); sumarSeg(seg); return seg; }
function segTotal() { return (PROG ? PROG.seg || 0 : 0) + reg.tiempoPendiente(); }
function minTxt(seg) { const m = Math.round(seg / 60); return m < 1 ? (seg > 0 ? 'menos de 1 min' : '0 min') : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; }
document.addEventListener('visibilitychange', () => { reg.visible(!document.hidden); if (!USER) return;
  if (document.hidden) { hiddenAt = Date.now(); tiempoReg(); reg.add('pausa', { estacion: ACTIVE ? ACTIVE.id : '' }); voz.stop(); reg.beacon(); }
  else if (hiddenAt) { reg.add('regreso', { estacion: ACTIVE ? ACTIVE.id : '', segundos: Math.round((Date.now() - hiddenAt) / 1000) }); hiddenAt = 0; syncTodo(); } });
window.addEventListener('pagehide', () => { if (!USER) return; tiempoReg(); reg.add('salida', { segundos: Math.round((Date.now() - sesionT0) / 1000) }); reg.beacon(); });
setInterval(() => { if (USER && !document.hidden) tiempoReg(); }, 180000);

// ================== aviso de modo ligero ==================
// Si el celular dibuja muy pocos cuadros por segundo en 3D, se ofrece el modo ligero una sola vez.
// Solo cuentan los cuadros de la ruta con la pestaña visible y enfocada. Las pausas largas (pestaña en
// segundo plano, ventana tapada, carga de una estación) no se cuentan como lentitud: se descarta el
// cuadro y se reinicia la ventana de medición. Se necesitan 3 ventanas lentas seguidas.
function crearMedidorFps(op = {}) {
  const VENT = op.ventana || 4000, MIN = op.minFps || 18, PAUSA = op.pausa || 400, CALENT = op.calentamiento || 3000, SEGUIDAS = op.seguidas || 3;
  let prev = 0, inicioActivo = 0, n = 0, acum = 0, malas = 0;
  const reiniciar = () => { prev = 0; n = 0; acum = 0; };
  return {
    reiniciar() { reiniciar(); inicioActivo = 0; malas = 0; },
    // t: hora del cuadro en ms; activo: la ruta está a la vista y la página tiene el foco
    cuadro(t, activo) {
      if (!activo) { reiniciar(); inicioActivo = 0; return false; }
      if (!inicioActivo) inicioActivo = t;
      if (t - inicioActivo < CALENT) { prev = t; return false; }
      if (!prev) { prev = t; return false; }
      const dt = t - prev; prev = t;
      if (dt > PAUSA) { n = 0; acum = 0; return false; }
      n++; acum += dt;
      if (acum >= VENT) { const fps = n * 1000 / acum; n = 0; acum = 0;
        if (fps < MIN) malas++; else malas = 0;
        if (malas >= SEGUIDAS) { malas = 0; return true; } }
      return false;
    },
  };
}
(function vigilarFps() {
  if (USE2D || DB.get('ligero_preguntado', false)) return; const med = crearMedidorFps();
  const foco = () => { try { return document.hasFocus(); } catch (e) { return true; } };
  window.addEventListener('blur', () => med.reiniciar()); document.addEventListener('visibilitychange', () => med.reiniciar());
  function f(t) {
    const activo = !document.hidden && foco() && !!USER && S.mode === 'ruta';
    if (med.cuadro(t, activo)) { const b = $('lowfps'); if (b && !DB.get('ligero_preguntado', false)) b.hidden = false; return; }
    requestAnimationFrame(f); }
  requestAnimationFrame(f);
})();
function ponerLigero(v) { DB.set('ligero', !!v); DB.set('ligero_preguntado', true); toast(v ? 'Modo ligero activado. Se reinicia la app…' : 'Modo completo activado. Se reinicia la app…', '#1D4ED8', 1400); setTimeout(() => location.reload(), 1200); }
$('lowYes').onclick = () => ponerLigero(true);
$('lowNo').onclick = () => { DB.set('ligero_preguntado', true); $('lowfps').hidden = true; };
