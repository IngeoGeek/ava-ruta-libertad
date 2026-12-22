// ================== ingreso ==================
const charList = $('chars');
PJ.forEach((p) => { const b = document.createElement('button'); b.className = 'charbtn'; b.type = 'button'; b.dataset.k = p.id; const sw = document.createElement('i'); const hx = (v) => '#' + (Number(v) >>> 0).toString(16).padStart(6, '0').slice(-6); sw.style.background = hx(p.o.shirt); sw.style.borderColor = hx(p.o.skin); b.append(sw, document.createTextNode(p.label)); b.onclick = () => elegirPj(p.id); charList.appendChild(b); });
{ const u = DB.get('ultimo', {}); if (u.pj && PJ.some((p) => p.id === u.pj)) pjSel = u.pj; $('nick').value = u.seud || ''; $('code').value = u.codigo || ''; }
document.querySelectorAll('.charbtn').forEach((x) => x.classList.toggle('sel', x.dataset.k === pjSel)); setMenuChar(pjSel, true); MENU.f = MENU.cur;
const limpia = (s, n) => String(s || '').replace(/[<>"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
$('play').onclick = () => {
  const ing = CFG.ingreso || {}; const err = $('loginErr'); err.textContent = '';
  const codigo = ing.pedirCodigo === false ? '' : limpia($('code').value, 20).toUpperCase(); const seud = limpia($('nick').value, 16);
  if (ing.pedirCodigo !== false && !codigo) { err.textContent = 'Escribe tu código.'; $('code').focus(); return; }
  const lista = (ing.codigos || []).map((c) => String(c).trim().toUpperCase()).filter(Boolean);
  if (lista.length && !lista.includes(codigo)) { err.textContent = 'Ese código no está en la lista del curso. Pídeselo a tu profe.'; $('code').focus(); return; }
  if (!seud) { err.textContent = 'Escribe tu seudónimo.'; $('nick').focus(); return; }
  ac(); entrar(codigo, seud, pjSel);
};
function progKey(u) { return 'prog:' + (u.codigo || '') + '|' + u.seud; }
function entrar(codigo, seud, pj) {
  USER = { codigo, seud, pj }; DB.set('ultimo', USER); sesionT0 = Date.now();
  PROG = Object.assign({ done: {}, xp: 0 }, DB.get(progKey(USER), {})); PROG.pj = pj;
  const ev = reg.login(codigo, seud, { personaje: pjById(pj).label }); reg.iniciarTiempo(); reg.visible(!document.hidden);
  guardarProg(); enviarProgreso('ingreso'); toast(ev.n_acceso > 1 ? `¡Hola otra vez, ${seud}! Ingreso n.° ${ev.n_acceso}` : `¡Bienvenido, ${seud}!`, '#1D4ED8', 1800);
  if (player) player.parent && player.parent.remove(player); player = makeChar(pjById(pj).o, sceneM); DIO.reg = -1;
  CUR = primeraDisponible(); const [x, z] = RPOS[CUR] || [0, 0]; player.position.set(x, 0, z); S.hop = null;
  irRuta(true); syncTodo();
}
function guardarProg() { if (!USER) return; DB.set(progKey(USER), PROG); const us = DB.get('usuarios', {}); us[(USER.codigo || '') + '|' + USER.seud] = { codigo: USER.codigo, seud: USER.seud, pj: USER.pj, xp: PROG.xp, est: hechas(), seg: PROG.seg || 0, cert: !!PROG.cert, ult: new Date().toISOString() }; DB.set('usuarios', us); }
function hechas() { return PROG ? ESTACIONES.filter((s) => PROG.done[s.id]).length : 0; }
function avance() { return ESTACIONES.length ? Math.round(hechas() / ESTACIONES.length * 100) : 0; }
// Foto del progreso del estudiante: la hoja guarda la última en la pestaña Progreso.
function enviarProgreso(motivo) { if (!USER || !PROG) return;
  reg.add('progreso', Object.assign({ puntos: PROG.xp, nivel: nivel(PROG.xp).n, valor: avance(), completadas: hechas(), total: ESTACIONES.length, segundos: PROG.seg || 0, certificado: PROG.cert ? 1 : 0 },
    camposMedicion(PROG), { modalidad: MODALIDAD, regla: REGLA, detalle: `${hechas()}/${ESTACIONES.length} estaciones · ${minTxt(PROG.seg || 0)} · ${motivo}` })); }

// ================== medición: modalidad, intentos y bloqueo ==================
// Práctica: el estudiante estudia y repite con libertad. Investigación: la prueba inicial (primer instrumento con
// preguntas calificables) se responde antes de ver materiales; mientras haya un instrumento medido a medio responder,
// la ruta solo deja abrir ese instrumento. Cada intento se guarda aparte en PROG.intentos[forma]; PROG.enc[forma]
// conserva siempre el resumen del primer intento cerrado (el comparable).
const MODALIDAD = CFG.modalidad === 'investigacion' ? 'investigacion' : 'practica';
const encDe = (s) => (CFG.encuestas || {})[s && s.encuesta];
const MEDIDAS = ESTACIONES.filter((s) => s.tipo === 'encuesta' && esMedible(encDe(s)));
const DIAG = MEDIDAS[0] || null;
function intentosDe(p, forma) { p.intentos = p.intentos || {}; return (p.intentos[forma] = p.intentos[forma] || []); }
function borradorDe(p, forma) { const l = (p && p.intentos && p.intentos[forma]) || []; const u = l[l.length - 1]; return u && u.estado === 'borrador' ? u : null; }
const conRespuestas = (it) => !!it && Object.keys(it.ans || {}).length > 0;
function estacionBloqueo() {
  if (MODALIDAD !== 'investigacion' || !PROG) return null;
  const abierto = MEDIDAS.find((s) => conRespuestas(borradorDe(PROG, s.encuesta))); if (abierto) return abierto;
  if (DIAG && !PROG.done[DIAG.id]) return DIAG; return null;
}
const bloqueoMedicion = () => !!estacionBloqueo();
function camposMedicion(p) { const enc = (p && p.enc) || {}; const o = {};
  ['previa', 'final'].forEach((f) => { const r = leerResumen(enc[f]); const b = borradorDe(p, f);
    o[f] = r ? resumenTxt(r) : (b ? ESTADO_TXT.borrador : ''); o[f + '_estado'] = r ? r.estado : (b ? 'borrador' : '');
    o[f + '_pct'] = r && r.pct != null ? r.pct : ''; o[f + '_respondidas'] = r && r.respondidos != null ? r.respondidos : ''; o[f + '_correctas'] = r && r.correctos != null ? r.correctos : '';
    o[f + '_previstas'] = r && r.previstos != null ? r.previstos : ''; o[f + '_version'] = r && r.version ? r.version : ''; });
  return o; }

// ================== progreso y niveles ==================
const hecha = (i) => !!(PROG && PROG.done[ESTACIONES[i].id]);
const abierta = (i) => { const b = estacionBloqueo(); if (b) return ESTACIONES[i] === b; return CFG.desbloqueo === 'libre' || ESTACIONES.slice(0, i).every((s) => PROG && PROG.done[s.id]); };
function primeraDisponible() { const b = estacionBloqueo(); if (b) return ESTACIONES.indexOf(b); for (let i = 0; i < ESTACIONES.length; i++) if (!hecha(i) && abierta(i)) return i; return Math.max(0, ESTACIONES.length - 1); }
function nivel(xp) { let k = 0; NIVELES.forEach((n, i) => { if (xp >= n.xp) k = i; }); return { i: k, n: NIVELES[k].n, sig: NIVELES[k + 1] || null, base: NIVELES[k].xp }; }
function pintarXP() { const L = nivel(PROG.xp); $('xpLvl').textContent = L.n; $('xpTxt').textContent = L.sig ? `${PROG.xp} / ${L.sig.xp} XP` : `${PROG.xp} XP`; $('xpFill').style.width = (L.sig ? Math.round((PROG.xp - L.base) / (L.sig.xp - L.base) * 100) : 100) + '%'; }
const TIPO_TXT = { encuesta: 'Encuesta', lectura: 'Lectura', carrera: 'Carrera por colores', puente: 'Puente del tiempo', museo: 'Museo', cestas: 'Cestas', parejas: 'Parejas', vf: 'Verdadero o falso', completar: 'Completar el texto', cierre: 'Cierre del módulo', noticia: 'Noticia', cadena: 'Pista de las causas', balsa: 'La balsa', lente: 'Antes y después', cabildo: 'Cabildo', vitrina: 'Mi vitrina', aventura: 'Aventura' };
function estrellasTxt(n) { return '★★★'.split('').map((s, k) => (k < n ? '★' : '☆')).join(''); }
const CORTO = { encuesta: 'PRUEBA', lectura: 'LEER', carrera: 'CORRER', puente: 'PUENTE', museo: 'MUSEO', cestas: 'CESTAS', parejas: 'UNIR', vf: 'V O F', completar: 'FRASES', cierre: 'BITÁC.', noticia: 'BARCO', cadena: 'CAUSAS', balsa: 'BALSA', lente: 'LENTE', cabildo: 'CABILDO', vitrina: 'VITRINA', aventura: 'JUGAR' };
function pintarRuta() {
  if (!USER) return; $('rWho').textContent = USER.seud; $('rWho').title = pjById(USER.pj).label; pintarXP(); syncChip(); pintarMorralBtn();
  const dots = $('rDots'); dots.innerHTML = '';
  ESTACIONES.forEach((s, i) => { if (MODS.length > 1 && MODS[s._mod].ini === i) { const sp = document.createElement('span'); sp.className = 'msep'; sp.textContent = 'M' + MODS[s._mod].n; sp.title = MODS[s._mod].titulo; dots.appendChild(sp); }
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'listitem'); const d = PROG.done[s.id];
    b.className = 'sdot' + (d ? ' done' : '') + (!abierta(i) ? ' lock' : '') + (i === CUR ? ' cur' : '');
    b.innerHTML = `<span>${i + 1}</span><small>${d ? estrellasTxt(d.estrellas) : (abierta(i) ? (CORTO[s.tipo] || KIND[s.tipo].n.slice(0, 7)) : 'BLOQ.')}</small>`; b.setAttribute('aria-label', `${i + 1}. ${s.titulo}`);
    b.onclick = () => elegir(i); dots.appendChild(b); });
  const cur = dots.querySelectorAll('.sdot')[CUR]; if (cur && cur.scrollIntoView) try { cur.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) { }
  const s = ESTACIONES[CUR]; if (!s) { $('sTitle').textContent = 'Este ambiente todavía no tiene estaciones'; $('sGo').hidden = true; return; }
  const md = MODS[s._mod]; const conMod = MODS.length > 1 || (md && (md.titulo || md.material.length)); $('sModRow').hidden = !conMod;
  if (conMod) { const lb = $('sLibre'); lb.hidden = !md.libres.length || !PROG.done[(ESTACIONES[md.ini] || {}).id] || bloqueoMedicion(); $('sMod').textContent = `Módulo ${md.n}${md.titulo ? ' · ' + md.titulo : ''}`; $('sStudy').hidden = !(md.material.length || md.objetivo) || bloqueoMedicion(); }
  $('sKind').textContent = `${CUR + 1} · ${KIND[s.tipo].n}`; $('sKind').style.background = KIND[s.tipo].css; $('sKind').style.color = tintaSobre(KIND[s.tipo].css); $('sTitle').textContent = s.titulo || TIPO_TXT[s.tipo];
  const d = PROG.done[s.id]; const go = $('sGo'); go.hidden = false; go.disabled = false; go.classList.toggle('done', !!d);
  const bq = estacionBloqueo(); const bor = s.tipo === 'encuesta' ? borradorDe(PROG, s.encuesta) : null; const reab = s.tipo === 'encuesta' && PROG.reabrir && PROG.reabrir[s.encuesta];
  if (!abierta(CUR)) { $('sInfo').textContent = bq ? `Primero termina «${bq.titulo || 'la prueba inicial'}». Después se abre el resto de la ruta.` : 'Completa las estaciones anteriores para abrir esta.'; go.textContent = 'Bloqueada'; go.disabled = true; }
  else if (bor && conRespuestas(bor)) { const n = Object.keys(bor.ans).length, t = ((encDe(s) || {}).items || []).length; $('sInfo').textContent = `Tienes ${n} de ${t} respuestas guardadas.`; go.textContent = 'Continuar'; }
  else if (d && reab) { $('sInfo').textContent = 'Tu docente autorizó un nuevo intento. El primero queda guardado tal como lo enviaste.'; go.textContent = 'Nuevo intento'; }
  else if (d) { $('sInfo').textContent = `Completada: ${estrellasTxt(d.estrellas)} · ${d.puntos} puntos${s.insignia ? ' · Insignia: ' + s.insignia : ''}`; go.textContent = s.tipo === 'encuesta' ? 'Ya respondida' : 'Repetir'; go.disabled = s.tipo === 'encuesta'; }
  else { $('sInfo').textContent = INFO[s.tipo](s) + (s.insignia ? ` · Gana la insignia «${s.insignia}».` : ''); go.textContent = 'Empezar'; }
  plats.forEach((p, i) => { const e = hecha(i) ? 'done' : (abierta(i) ? 'open' : 'lock'); if (p.estado !== e) { p.estado = e; if (DIORAMA) { pintarPlatDio(p, i, e); return; } const tx = platTex(i, e); if (tx) { if (p.top.map) p.top.map.dispose(); p.top.map = tx; p.top.needsUpdate = true; } p.side.color.set(e === 'lock' ? 0x9CA3AF : KIND[ESTACIONES[i].tipo].c); p.flag.visible = e === 'done'; } });
}
const INFO = {
  encuesta: (s) => { const e = (CFG.encuestas || {})[s.encuesta] || {}; return `${(e.items || []).length} preguntas, una por pantalla. Responde con sinceridad.`; },
  lectura: (s) => `${(s.parrafos || []).length} partes cortas para leer o escuchar${s.pregunta ? ', y una pregunta al final' : ''}.`,
  carrera: (s) => `${Math.min(10, (s.preguntas || []).length)} rondas. Corre, esquiva, lee con calma y salta a la baldosa correcta.`,
  puente: (s) => `Ordena ${Math.min(6, (s.hechos || []).length)} hechos del más antiguo al más reciente y cruza.`,
  museo: () => 'Recorre las salas y lee cada historia hasta el final. Puedes ver los modelos en realidad aumentada.',
  cestas: (s) => `Clasifica ${Math.min(24, (s.items || []).length)} tarjetas en ${(s.cestas || []).length} cestas. Cuantas más seguidas aciertes, más puntos.`,
  parejas: (s) => (s.modo === 'memoria' ? `Juego de memoria: encuentra ${Math.min(8, (s.pares || []).length)} parejas volteando cartas.` : `Une ${Math.min(8, (s.pares || []).length)} parejas de conceptos.`),
  vf: (s) => `${Math.min(15, (s.afirmaciones || []).length)} afirmaciones. Decide si son verdaderas o falsas antes de ${s.tiempo || 15} s.`,
  completar: (s) => `Completa ${partesTexto(String(s.texto || '')).filter((p) => p.h).length} espacios con el banco de palabras.`,
  noticia: () => 'Llega un barco al puerto con una noticia. Escúchala y descubre tu misión.',
  cadena: (s) => `Arma la pista con ${(s.eslabones || []).length} causas y consecuencias. Si un bloque no encaja, se desmorona.`,
  balsa: (s) => `Carga ${(s.cajas || []).length} razones y cruza el río. La balsa solo navega si llevas las dos miradas.`,
  lente: (s) => `Compara la misma plaza en dos épocas: ${(s.elementos || []).length} pistas para descubrir qué cambió y para quién.`,
  cabildo: (s) => `${(s.rondas || []).length} personas te hablan. Respóndeles con las pruebas de tu morral.`,
  aventura: (s) => s.regla || 'Corre, salta y resuelve el nivel.',
  vitrina: () => 'Escoge tres pruebas de tu morral y responde la gran pregunta con tus palabras.',
  cierre: (s) => [s.video || (s.diapositivas || []).length ? 'Mira la cápsula de resumen' : '', (s.ideas || []).length ? 'voltea las ideas clave' : '', 'repasa tus errores', s.pensar ? 'responde una pregunta para pensar' : ''].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase()) + '.',
};
$('sStudy').onclick = () => { const s = ESTACIONES[CUR]; if (s) { sfx.tap(); abrirEstudio(s._mod, 'ruta'); } };
function elegir(i) { if (i === CUR) return; sfx.tap(); const from = RPOS[CUR], to = RPOS[i]; CUR = i; if (player && from && to) S.hop = { from, to, t0: S.t, dur: Math.min(1.4, 0.45 + Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.02) }; pintarRuta(); }
function irRuta(instant) { S.mode = 'ruta'; ACTIVE = null; showPanel(['ruta']); pintarRuta(); if (instant) { const [p, l] = camRuta(); camP.set(...p); camL.set(...l); } }
function camRuta() { const [x, z] = RPOS[CUR] || [0, 0]; if (DIORAMA) { const v = cam.aspect < 1; cam.fov = v ? 56 : 46; cam.updateProjectionMatrix(); const xn = RPOS[CUR + 1] ? RPOS[CUR + 1][0] : x; return v ? [[x * 0.8, 7.4, z + 17], [lerp(x, xn, 0.45), 3.1, z - 8]] : [[x * 0.7, 6.2, z + 15], [lerp(x, xn, 0.4), 3.0, z - 8]]; } return camFor([x, 0, z], 15, 10, 0.5); }
$('sGo').onclick = () => { const s = ESTACIONES[CUR]; if (!s || !abierta(CUR)) return; abrirEstacion(s); };

// tocar una plataforma en 3D también la elige
const ray = new THREE.Raycaster(); let downXY = null;
canvas.addEventListener('pointerdown', (e) => { downXY = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => { if (S.mode !== 'ruta' || !downXY || NO3D) return; if (Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]) > 10) return;
  const v = new THREE.Vector2((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1); ray.setFromCamera(v, cam); const h = ray.intersectObjects(platMeshes, false)[0]; if (h) elegir(h.object.userData.st); });

// ================== abrir y cerrar estaciones ==================
function abrirEstacion(s) {
  tiempoReg('');
  ACTIVE = s; S.stT0 = Date.now(); if (PROG && s.tipo !== 'cierre' && s.tipo !== 'encuesta') { PROG.err = PROG.err || {}; PROG.err[s.id] = []; } reg.add('estacion_inicio', { estacion: s.id, detalle: `${s.tipo}: ${s.titulo || ''}` });
  if (s.tipo === 'encuesta') { abrirEncuesta(s); return; }
  if (s.tipo === 'lectura') {
    showPanel(['lect']);
    runLectura(s, { sfx, colores: COLORES, shapeSvg: SHAPE_SVG, onClose: () => salirEstacion(s), onDone: ({ aciertos, total, detalles, segundos }) => {
      if (!detalles.length) reg.add('lectura', { estacion: s.id, detalle: 'lectura sin preguntas', segundos });
      detalles.forEach((d, i) => reg.add('lectura', { estacion: s.id, item: i + 1, pregunta: d.q, respuesta: d.elegida, correcta: d.ok, acierto: d.acierto ? 1 : 0, nivel: d.nivel, detalle: d.tag, segundos: d.segundos }));
      const fr = total ? aciertos / total : 1;
      terminarEstacion(s, { puntos: Math.round(PTS.lectura * (0.4 + 0.6 * fr)), estrellas: fr === 1 ? 3 : fr >= 0.5 ? 2 : 1, segundos, msg: total > 1 ? `${aciertos} de ${total} respuestas correctas` : '' }); } });
    return;
  }
  const falta = (m) => { toast(m, '#E11D48', 2200); ACTIVE = null; };
  if (s.tipo === 'cestas') { if ((s.cestas || []).filter((c) => c && c.nombre).length < 2 || !(s.items || []).some((it) => it && it.t)) return falta('Estas cestas necesitan al menos 2 cestas y 1 tarjeta'); startCestas(s); return; }
  if (s.tipo === 'parejas') { if ((s.pares || []).filter((p) => p && p.a && p.b).length < 2) return falta('Este juego necesita al menos 2 parejas'); startParejas(s); return; }
  if (s.tipo === 'vf') { if (!(s.afirmaciones || []).some((a) => a && a.t)) return falta('Este juego todavía no tiene afirmaciones'); startVF(s); return; }
  if (s.tipo === 'completar') { if (!/\[[^\]]+\]/.test(String(s.texto || ''))) return falta('Este texto todavía no tiene espacios para completar'); startCompletar(s); return; }
  if (s.tipo === 'carrera') { if (!(s.preguntas || []).length) return falta('Esta carrera todavía no tiene preguntas'); if (USE2D) startCarrera2D(s); else startRace(s); return; }
  if (s.tipo === 'puente') { if ((s.hechos || []).length < 2) return falta('Este puente necesita al menos 2 hechos'); if (USE2D) startPuente2D(s); else startBridge(s); return; }
  if (s.tipo === 'cierre') { startCierre(s); return; }
  const reto = { noticia: startNoticia, cadena: startCadena, balsa: startBalsa, lente: startLente, cabildo: startCabildo, vitrina: startVitrina, aventura: startAventura }[s.tipo]; if (reto) { reto(s); return; }
  if (s.tipo === 'museo' && USE2D) { startMuseo2D(s); return; }
  if (s.tipo === 'museo') { openMuseo(); return; }
}
function abrirEncuesta(s) {
  const enc = encDe(s); const forma = s.encuesta;
  if (!enc || !(enc.items || []).length) { toast('Esta encuesta todavía no tiene preguntas', '#E11D48'); ACTIVE = null; return; }
  const L = intentosDe(PROG, forma); let it = borradorDe(PROG, forma); const reab = PROG.reabrir && PROG.reabrir[forma];
  if (PROG.done[s.id] && !it && !reab) { toast('Ya respondiste esta encuesta. ¡Gracias!', '#1D4ED8'); ACTIVE = null; return; }
  const med = esMedible(enc); const version = versionForma(enc);
  if (!it) { // un intento nuevo; si hubo un resultado de una versión anterior de la app, cuenta como el intento 1
    const legado = !L.length && PROG.enc && typeof PROG.enc[forma] === 'string' ? 1 : 0;
    it = { n: L.length + legado + 1, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), forma, version, modalidad: MODALIDAD, estado: 'borrador', inicio: new Date().toISOString(), fin: '', idx: 0, ans: {}, reapertura: reab || null, resultado: null };
    L.push(it); if (reab) delete PROG.reabrir[forma]; guardarProg();
    reg.add('intento_inicio', { estacion: s.id, encuesta: forma, valor: it.n, detalle: `intento ${it.n}${it.reapertura ? ' · reapertura autorizada' : ''} · ${MODALIDAD}` });
  } else if (it.version !== version) reg.add('aviso', { estacion: s.id, encuesta: forma, detalle: `el instrumento cambió durante el intento (${it.version} → ${version})` });
  showPanel(['enc']);
  runEncuesta(enc, { sfx, modo: MODALIDAD, medible: med, induccion: (CFG.medicion || {}).induccion, inicial: { ans: it.ans, i: it.idx },
    onCambio: (ans, i) => { it.ans = ans; it.idx = Math.max(0, i); guardarProg(); },
    onClose: (info) => {
      if (!conRespuestas(it)) { L.splice(L.indexOf(it), 1); if (it.reapertura) { PROG.reabrir = PROG.reabrir || {}; PROG.reabrir[forma] = it.reapertura; } }
      else reg.add('intento_pausa', { estacion: s.id, encuesta: forma, valor: info ? info.respondidas : '', detalle: `intento ${it.n} guardado sin enviar: ${info ? info.respondidas + ' de ' + info.total : ''} respondidas` });
      guardarProg(); enviarProgreso('pausa ' + forma); salirEstacion(s); },
    onDone: (resps, seg, ans) => {
      const r = puntuar(enc, ans, forma); const cl = {}; (enc.items || []).forEach((x) => { cl[x.id] = clase(x); });
      Object.assign(it, { estado: 'cerrado', fin: new Date().toISOString(), ans, idx: resps.length, segundos: seg, cierre: r.total.respondidos === r.total.previstos ? 'completo' : 'parcial_voluntario', resultado: r });
      resps.forEach((x) => reg.add('respuesta', { estacion: s.id, encuesta: forma, item: x.item, pregunta: x.texto, respuesta: x.respuesta, valor: x.valor, correcta: x.correcta || '', acierto: x.correcta && !x.omitida ? (x.acierto ? 1 : 0) : '', omitida: x.omitida ? 1 : 0, clase: cl[x.item] || '', intento: it.n, forma_version: r.version }));
      if (med) { PROG.enc = PROG.enc || {}; if (PROG.enc[forma] == null) PROG.enc[forma] = resumen(r, { intento: it.n, fecha: it.fin, modalidad: MODALIDAD });
        const pe = PROG.enc[forma]; if (pe && typeof pe === 'object') pe.intentos = L.filter((x) => x.estado === 'cerrado').length; }
      reg.add('encuesta', { estacion: s.id, encuesta: forma, valor: r.total.respondidos, aciertos: med ? r.correctos : '', n_items: med ? r.previstos : '', respondidos: med ? r.respondidos : '', incorrectos: med ? r.incorrectos : '', omitidos: med ? r.omitidos : r.total.previstos - r.total.respondidos,
        cobertura: r.cobertura == null ? '' : r.cobertura, estado: r.estado, pct: r.pct == null ? '' : r.pct, forma, forma_version: r.version, intento: it.n, reapertura: it.reapertura ? 1 : 0, cierre: it.cierre, modalidad: MODALIDAD, regla: r.regla,
        detalle: `${r.total.respondidos} de ${r.total.previstos} respondidas` + (med ? ` · ${ESTADO_TXT[r.estado]} · ${r.correctos}/${r.previstos} correctas` + (r.pct != null ? ' · ' + pctTxt(r.pct) : '') : '') + (it.n > 1 ? ` · intento ${it.n}` : ''), segundos: seg });
      const abre = MODALIDAD === 'investigacion' && DIAG === s && !PROG.done[s.id];
      terminarEstacion(s, { puntos: PTS.encuesta, estrellas: 3, segundos: seg, msg: '¡Gracias por responder!' });
      if (abre && !bloqueoMedicion()) $('dLvl').textContent = 'Ya puedes estudiar los materiales y seguir la ruta.'; } });
}
function salirEstacion(s) { tiempoReg(s.id); if (AV.on) avSalir(); reg.add('estacion_salida', { estacion: s.id, segundos: Math.round((Date.now() - (S.stT0 || Date.now())) / 1000) }); voz.stop(); irRuta(); }
$('quit').onclick = () => { if (ACTIVE) salirEstacion(ACTIVE); else irRuta(); };
function terminarEstacion(s, r) {
  const prev = PROG.done[s.id]; const gan = prev ? Math.max(0, r.puntos - prev.puntos) : r.puntos; const lvlAntes = nivel(PROG.xp).i;
  PROG.xp += gan; PROG.done[s.id] = { puntos: Math.max(prev ? prev.puntos : 0, r.puntos), estrellas: Math.max(prev ? prev.estrellas : 0, r.estrellas), veces: (prev ? prev.veces : 0) + 1, fecha: new Date().toISOString() };
  const seg = r.segundos != null ? r.segundos : Math.round((Date.now() - (S.stT0 || Date.now())) / 1000);
  reg.add('estacion_fin', { estacion: s.id, detalle: `${s.tipo}: ${s.titulo || ''}`, puntos: r.puntos, valor: r.estrellas, segundos: seg });
  const gano = prev ? [] : PRUEBAS.filter((p) => p.est === s.id); if (gano.length) { PROG.xp += PTS.prueba * gano.length; gano.forEach((p) => reg.add('prueba', { estacion: s.id, item: p.id, detalle: p.t, puntos: PTS.prueba })); }
  if (!prev && s.insignia) reg.add('insignia', { estacion: s.id, detalle: s.insignia });
  tiempoReg(s.id); guardarProg(); ACTIVE = null;
  $('dTitle').textContent = r.msg || (r.estrellas === 3 ? '¡Excelente!' : r.estrellas === 2 ? '¡Muy bien!' : '¡Lo lograste!');
  $('dStars').innerHTML = [0, 1, 2].map((k) => (k < r.estrellas ? '<b>★</b>' : '★')).join('');
  $('dPts').textContent = r.puntos; $('dXp').textContent = PROG.xp;
  const bd = $('dBadge'); bd.hidden = !(!prev && s.insignia); if (!bd.hidden) { bd.innerHTML = MEDAL; bd.append(document.createTextNode('Nueva insignia: ' + s.insignia)); }
  const pb = $('dPrueba'); pb.hidden = !gano.length; if (gano.length) { pb.innerHTML = ''; pb.append(icoPrueba(gano[0]), el('div', '', '')); pb.lastChild.append(el('b', '', gano.length > 1 ? `¡${gano.length} pruebas para tu morral!` : '¡Prueba para tu morral!'), el('div', 'mex', gano.map((p) => p.t).join(' · '))); }
  const L = nivel(PROG.xp); $('dLvl').textContent = L.i > lvlAntes ? `¡Subiste de nivel! Ahora eres ${L.n}.` : (prev && !gan ? 'Tu mejor puntaje se conserva.' : (L.sig ? `Te faltan ${L.sig.xp - PROG.xp} XP para ser ${L.sig.n}.` : ''));
  const mdo = MODS[s._mod]; $('dRev').hidden = !(r.estrellas < 3 && mdo && (mdo.material.length || mdo.objetivo)); $('dRev').onclick = () => abrirEstudio(s._mod, 'repaso');
  CUR = primeraDisponible(); showPanel(['stDone']); S.mode = 'ruta'; S.pendHop = true;
  if (player && player.parent !== sceneM) { player.parent && player.parent.remove(player); sceneM.add(player); player.scale.setScalar(1); player.rotation.set(0, 0, 0); player.visible = true; }
  if (player) { const [x, z] = RPOS[CUR] || [0, 0]; player.position.set(x, 0, z); }
  const [p, l] = camRuta(); camP.set(...p); camL.set(...l); sfx.ok(); if (r.estrellas === 3) setTimeout(() => confeti(60), 150);
  if (ESTACIONES.every((e) => PROG.done[e.id]) && !PROG.cert) { PROG.cert = new Date().toISOString(); guardarProg(); reg.add('ruta_completa', { puntos: PROG.xp }); $('dLvl').textContent += ' ¡Completaste toda la ruta! Abre tu certificado en el menú.'; }
  enviarProgreso('estacion ' + s.id); syncTodo();
}
const MEDAL = `<svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true"><path d="M10 2h5l3 8-5 2zM22 2h-5l-3 8 5 2z" fill="#E11D48" stroke="#111536" stroke-width="1.5"/><circle cx="16" cy="20" r="9" fill="${T.acento}" stroke="#111536" stroke-width="2"/><path d="M16 14.5l1.7 3.5 3.8.5-2.8 2.6.7 3.8-3.4-1.8-3.4 1.8.7-3.8-2.8-2.6 3.8-.5z" fill="#fff" stroke="#111536" stroke-width="1"/></svg>`;
$('dOk').onclick = () => { irRuta(); };

// ================== menú, ranking, certificado ==================
$('rMenuBtn').onclick = () => { const box = $('rIns'); box.innerHTML = ''; ESTACIONES.filter((s) => s.insignia).forEach((s) => { const sp = document.createElement('span'); sp.className = 'ins' + (PROG.done[s.id] ? '' : ' no'); sp.textContent = s.insignia; box.appendChild(sp); }); $('mLigero').textContent = LIGERO ? 'Usar modo completo (3D)' : 'Modo ligero (para celulares lentos)'; $('mLigero').hidden = NO3D || CFG.solo2D === true;
  const bq = bloqueoMedicion(); ['mProg', 'mRank', 'mCert'].forEach((k) => { $(k).hidden = bq; }); $('rIns').hidden = bq; $('mNota').hidden = !bq;
  if (bq) $('mNota').textContent = `Primero termina «${estacionBloqueo().titulo || 'la prueba inicial'}». Después se abren los materiales y el resto del menú.`; showPanel(['ruta', 'rMenu']); };
$('mClose').onclick = () => showPanel(['ruta']);
$('mExit').onclick = () => { tiempoReg(); reg.detenerTiempo(); enviarProgreso('salida'); reg.add('salida', { segundos: Math.round((Date.now() - sesionT0) / 1000) }); reg.salir(); USER = null; PROG = null; syncTodo(); S.mode = 'login'; showPanel('menu'); $('nick').value = ''; $('code').value = ''; };
$('mRank').onclick = () => { renderRank($('rankList2')); showPanel(['rankPanel']); };
$('rankBtn').onclick = () => { renderRank($('rankList2')); showPanel(['menu', 'rankPanel']); };
$('closeRank').onclick = () => { if (USER) irRuta(); else showPanel('menu'); };
function renderRank(el) {
  const us = Object.values(DB.get('usuarios', {})).sort((a, b) => b.xp - a.xp); el.innerHTML = '';
  if (!us.length) { const d = document.createElement('div'); d.className = 'hint'; d.textContent = 'Todavía nadie ha entrado en este celular.'; el.appendChild(d); return; }
  const yo = (r) => USER && r.seud === USER.seud && r.codigo === USER.codigo; const lista = us.map((r, i) => [r, i]).filter(([r, i]) => i < 5 || yo(r));
  lista.forEach(([r, i]) => { const row = document.createElement('div'); row.className = 'rrow'; if (yo(r)) row.classList.add('me');
    const a = document.createElement('span'); a.className = 'rp'; a.textContent = i + 1; const b = document.createElement('span'); b.className = 'rn'; b.textContent = `${r.seud} · ${nivel(r.xp).n} · ${r.est}/${ESTACIONES.length}`; const c = document.createElement('span'); c.className = 'rs'; c.textContent = r.xp; row.append(a, b, c); el.appendChild(row); });
}
$('mCert').onclick = () => {
  const faltan = ESTACIONES.filter((s) => !PROG.done[s.id]).length;
  if (faltan) { toast(`Te ${faltan === 1 ? 'falta 1 estación' : `faltan ${faltan} estaciones`} para el certificado`, '#1D4ED8', 2200); return; }
  $('certAva').textContent = [CFG.titulo, CFG.subtitulo].filter(Boolean).join(' · '); $('certName').textContent = USER.seud;
  $('certTxt').textContent = `${USER.codigo ? 'Código ' + USER.codigo + ' · ' : ''}completó las ${ESTACIONES.length} estaciones con ${PROG.xp} XP y alcanzó el nivel ${nivel(PROG.xp).n}.`;
  const box = $('certIns'); box.innerHTML = ''; ESTACIONES.filter((s) => s.insignia).forEach((s) => { const sp = document.createElement('span'); sp.className = 'ins'; sp.textContent = s.insignia; box.appendChild(sp); });
  const f = new Date(PROG.cert || Date.now()); $('certFoot').textContent = [CFG.institucion, CFG.docente ? 'Docente: ' + CFG.docente : '', f.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })].filter(Boolean).join(' · ');
  reg.add('certificado', {}); showPanel(['cert']); };
$('certClose').onclick = () => irRuta();

// ================== panel docente ==================
$('docBtn').onclick = () => { $('pinIn').value = ''; $('pinErr').textContent = ''; if (!String(CFG.pinDocente || '').trim()) { abrirDocente(); return; } showPanel(['menu', 'pinBox']); setTimeout(() => $('pinIn').focus(), 50); };
$('pinNo').onclick = () => showPanel('menu');
$('pinOk').onclick = () => { if ($('pinIn').value.trim() === String(CFG.pinDocente).trim()) abrirDocente(); else { $('pinErr').textContent = 'PIN incorrecto.'; } };
$('pinIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('pinOk').onclick(); });
function abrirDocente() {
  const q = reg.cola(); $('dEv').textContent = q.length; $('dPend').textContent = reg.pendientes(); const ls = DB.get('ultima_sync', null); $('dLast').textContent = ls ? new Date(ls).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' }) : '—'; $('dDev').textContent = reg.dispositivo;
  $('dNube').textContent = hayUrl() ? 'Los registros se envían a la hoja de cálculo cuando hay internet.' : 'Este ambiente no tiene hoja en la nube: descarga el CSV para guardar los registros.';
  const tb = $('dUsers'); tb.innerHTML = ''; const acc = DB.get('accesos', {});
  const lista = Object.values(DB.get('usuarios', {})).sort((a, b) => (a.codigo + a.seud).localeCompare(b.codigo + b.seud));
  lista.forEach((u) => { const tr = document.createElement('tr'); const pu = DB.get('prog:' + (u.codigo || '') + '|' + u.seud, {});
    const ini = DIAG ? (leerResumen((pu.enc || {})[DIAG.encuesta]) ? resumenTxt((pu.enc || {})[DIAG.encuesta]) : (borradorDe(pu, DIAG.encuesta) ? ESTADO_TXT.borrador : ESTADO_TXT.sin_intento)) : '—';
    [`${u.codigo ? u.codigo + ' · ' : ''}${u.seud}`, acc[(u.codigo || '') + '|' + u.seud] || 0, `${u.est}/${ESTACIONES.length}`, minTxt(u.seg || 0), u.xp, ini].forEach((v) => { const td = document.createElement('td'); td.textContent = v; tr.appendChild(td); }); tb.appendChild(tr); });
  if (!tb.children.length) { const tr = document.createElement('tr'); const td = document.createElement('td'); td.colSpan = 6; td.textContent = 'Nadie ha entrado todavía en este celular.'; tr.appendChild(td); tb.appendChild(tr); }
  const ue = reg.ultimoError; $('dErr').textContent = ue === 'clave' ? 'La hoja rechazó la clave: revisa que la clave del ambiente sea la misma del código de la hoja.' : ue && ue !== 'red' ? 'La hoja respondió: ' + ue : ''; $('dErr').hidden = !$('dErr').textContent;
  pintarReabrir(lista);
  $('dCsv').hidden = inFrameTop; $('dProgCsv').hidden = inFrameTop; $('dReset').textContent = 'Borrar los datos de este celular'; showPanel(['menu', 'docente']);
}
$('dClose').onclick = () => showPanel('menu');
// Reabrir un instrumento: el intento original no se toca; el siguiente queda como intento n+1 con la marca de reapertura.
function pintarReabrir(lista) { const box = $('dReab'); const encs = ESTACIONES.filter((s) => s.tipo === 'encuesta');
  box.hidden = !lista.length || !encs.length; if (box.hidden) return;
  const su = $('dReabEst'), si = $('dReabEnc'); su.innerHTML = ''; si.innerHTML = '';
  lista.forEach((u) => { const o = document.createElement('option'); o.value = (u.codigo || '') + '|' + u.seud; o.textContent = `${u.codigo ? u.codigo + ' · ' : ''}${u.seud}`; su.appendChild(o); });
  encs.forEach((s) => { const o = document.createElement('option'); o.value = s.encuesta; o.textContent = s.titulo || s.encuesta; si.appendChild(o); });
  $('dReabMsg').textContent = ''; }
$('dReabOk').onclick = () => { const key = $('dReabEst').value, forma = $('dReabEnc').value; if (!key || !forma) return;
  const pk = 'prog:' + key; const pu = DB.get(pk, null); const [codigo, ...rs] = key.split('|'); const seud = rs.join('|');
  const st = ESTACIONES.find((s) => s.encuesta === forma); const cerrado = pu && ((pu.done || {})[st ? st.id : ''] || ((pu.intentos || {})[forma] || []).some((x) => x.estado === 'cerrado'));
  if (!pu || !cerrado) { $('dReabMsg').textContent = 'Ese estudiante todavía no ha enviado este instrumento.'; return; }
  if (borradorDe(pu, forma)) { $('dReabMsg').textContent = 'Ese estudiante ya tiene un intento abierto.'; return; }
  pu.reabrir = pu.reabrir || {}; pu.reabrir[forma] = { fecha: new Date().toISOString(), por: 'docente' }; DB.set(pk, pu);
  reg.add('reapertura', { codigo, seudonimo: seud, encuesta: forma, estacion: st ? st.id : '', detalle: 'nuevo intento autorizado desde el panel docente; el primero se conserva' });
  $('dReabMsg').textContent = `Listo: ${seud} puede hacer un nuevo intento. El primero queda guardado.`; };
$('dSync').onclick = async () => { if (!hayUrl()) { toast('Este ambiente no tiene hoja en la nube', '#E11D48', 2200); return; } if (navigator.onLine === false) { toast('No hay internet en este momento', '#E11D48'); return; } $('dSync').disabled = true; const r = await syncTodo(); $('dSync').disabled = false; toast(r.ok ? `Enviados: ${r.total}` : 'No se pudo enviar. Intenta más tarde.', r.ok ? '#16803C' : '#E11D48', 2200); abrirDocente(); };
$('dCsv').onclick = () => { if (!reg.cola().length) { toast('Aún no hay registros', '#E11D48'); return; } descargar(`registro_${CFG.id || 'ava'}_${reg.dispositivo}.csv`, reg.csv()); };
$('dProbar').onclick = async () => { if (!hayUrl()) { toast('Este ambiente no tiene hoja en la nube', '#E11D48', 2200); return; } $('dProbar').disabled = true; const r = await reg.probar(); $('dProbar').disabled = false;
  if (r.ok && r.clave !== false) toast('Conexión correcta con la hoja' + (r.hoja ? ': ' + r.hoja : ''), '#16803C', 2600);
  else if (r.ok) toast('La hoja responde, pero la clave no coincide', '#E11D48', 3000);
  else toast(r.motivo === 'red' ? 'No se pudo llegar a la hoja (¿hay internet? ¿la URL termina en /exec?)' : 'La hoja no respondió como se esperaba', '#E11D48', 3200); };
$('dProgCsv').onclick = () => { const us = Object.values(DB.get('usuarios', {})); if (!us.length) { toast('Aún no hay estudiantes', '#E11D48'); return; } const acc = DB.get('accesos', {});
  const esc = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"'; const cols = ['codigo', 'seudonimo', 'ingresos', 'estaciones', 'total', 'avance_%', 'minutos', 'xp', 'nivel', 'saberes_previos', 'prueba_final', 'certificado', 'ultimo_registro', 'modalidad', 'previa_estado', 'previa_respondidas', 'previa_correctas', 'previa_previstas', 'previa_pct', 'final_estado', 'final_respondidas', 'final_correctas', 'final_previstas', 'final_pct', 'regla'];
  const filas = us.map((u) => { const p = DB.get('prog:' + (u.codigo || '') + '|' + u.seud, {}); const m = camposMedicion(p); return [u.codigo, u.seud, acc[(u.codigo || '') + '|' + u.seud] || 0, u.est, ESTACIONES.length, ESTACIONES.length ? Math.round(u.est / ESTACIONES.length * 100) : 0, Math.round((u.seg || 0) / 60), u.xp, nivel(u.xp || 0).n, m.previa, m.final, u.cert ? 'sí' : 'no', u.ult ? new Date(u.ult).toLocaleString('es-CO') : '', MODALIDAD,
    ...['previa', 'final'].flatMap((f) => [ESTADO_TXT[m[f + '_estado']] || '', m[f + '_respondidas'], m[f + '_correctas'], m[f + '_previstas'], m[f + '_pct'] === '' ? '' : String(m[f + '_pct']).replace('.', ',')]), REGLA].map(esc).join(';'); });
  descargar(`progreso_${CFG.id || 'ava'}_${reg.dispositivo}.csv`, '\ufeff' + [cols.join(';'), ...filas].join('\n')); };
// ================== mi progreso (estudiante) ==================
$('mProg').onclick = () => { if (!bloqueoMedicion()) abrirProgreso(); };
$('mLigero').onclick = () => ponerLigero(!LIGERO);
function abrirProgreso() { if (!USER || !PROG) return; const L = nivel(PROG.xp); $('pgMin').textContent = minTxt(segTotal()); $('pgEst').textContent = `${hechas()}/${ESTACIONES.length}`; $('pgXp').textContent = PROG.xp; $('pgLvl').textContent = L.n;
  $('pgFill').style.width = avance() + '%'; $('pgPct').textContent = `Llevas el ${avance()} % de la ruta`;
  const box = $('pgMods'); box.innerHTML = ''; MODS.forEach((m, mi) => { const est = ESTACIONES.filter((s) => s._mod === mi); if (!est.length) return; const ok = est.filter((s) => PROG.done[s.id]).length;
    const r = document.createElement('div'); r.className = 'pgrow'; const n = document.createElement('span'); n.textContent = m.titulo || `Módulo ${mi + 1}`; const v = document.createElement('b'); v.textContent = `${ok}/${est.length}`; if (ok === est.length) r.classList.add('ok'); r.append(n, v); box.appendChild(r); });
  const n = reg.pendientes(); $('pgSync').textContent = !hayUrl() ? 'Tu avance queda guardado en este celular.' : n ? `Hay ${n} registros guardados que se enviarán cuando haya internet.` : 'Todo tu avance ya llegó a la nube.';
  showPanel(['progreso']); }
$('pgClose').onclick = () => irRuta();
let resetArm = 0;
$('dReset').onclick = () => { if (Date.now() - resetArm > 4000) { resetArm = Date.now(); $('dReset').textContent = 'Toca otra vez para borrar (no se puede deshacer)'; return; }
  const pend = reg.pendientes(); if (pend && hayUrl()) toast(`Ojo: ${pend} registros no se habían enviado`, '#E11D48', 2000);
  try { const pre = `ava:${CFG.id || 'ava'}:`; Object.keys(localStorage).filter((k) => k.startsWith(pre) && k !== pre + 'dispositivo').forEach((k) => localStorage.removeItem(k)); } catch (e) { }
  setTimeout(() => location.reload(), 900); };
