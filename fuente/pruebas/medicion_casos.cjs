// Casos de integración de la Entrega 1 (se llaman desde pruebas/medicion.cjs). Datos ficticios.
// Cada caso abre el HTML real en jsdom, entra con un estudiante inventado y responde tocando los botones.
module.exports = async function (T) {
  const { abrir, entrar, responder, botones, conocimiento, ultimoEv, caso1, ok, sleep, html, DIST, fs, path } = T;
  const tpl = fs.readFileSync(path.join(DIST, 'motor_plantilla.html'), 'utf8');
  const conCfg = (cfg) => tpl.replace('__AVA_CONFIG__', JSON.stringify(cfg).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--')).replace('__AVA_TITULO__', 'AVA de prueba');
  const sinNaN = (A) => !JSON.stringify(A.cola()).match(/NaN|Infinity|undefined/);
  const segun = (fn) => (it, cl) => fn(it, cl);

  console.log('\n— Ruta de la Libertad publicada (modalidad Investigación)');
  { const A = abrir(html); ok(A.cfg.modalidad === 'investigacion', 'la Ruta de la tesis se arma en modalidad Investigación'); await sleep(600); A.cerrar(); }
  await caso1(html, 'Ruta publicada');

  // Bloqueo antes y después de la prueba inicial
  { const A = abrir(html); await entrar(A, 'T10', 'Garza');
    const enc = A.cfg.encuestas.previa;
    ok(A.$('sStudy').hidden, 'bloqueo: «Estudiar» oculto antes de la prueba inicial');
    A.click(A.$('rDots').querySelectorAll('.sdot')[2]); await sleep(30);
    ok(A.$('sGo').disabled && /Primero termina/.test(A.$('sInfo').textContent), 'bloqueo: otra estación aparece bloqueada con el motivo');
    A.click(A.$('rMenuBtn')); await sleep(20);
    ok(A.$('mProg').hidden && A.$('mCert').hidden && A.$('mRank').hidden && !A.$('mNota').hidden && !A.$('mExit').hidden, 'bloqueo: el menú deja solo «Cambiar de estudiante» y explica por qué');
    A.click(A.$('mClose')); await sleep(20);
    A.click(A.$('rDots').querySelectorAll('.sdot')[0]); await sleep(30); A.click(A.$('sGo')); await sleep(60);
    ok(/Responde por tu cuenta|sin buscar/.test(A.$('encBody').textContent), 'inducción neutral en la portada de la prueba inicial');
    await responder(A, enc, (it, cl) => (cl === 'conocimiento' ? 'ok' : 'si')); await sleep(80); A.click(A.$('dOk')); await sleep(20);
    ok(!A.$('sStudy').hidden || A.$('sModRow').hidden, 'después de cerrar la prueba inicial se abre «Estudiar»');
    A.click(A.$('rMenuBtn')); await sleep(20); ok(!A.$('mProg').hidden && A.$('mNota').hidden, 'después de cerrar la prueba inicial el menú vuelve a estar completo'); A.click(A.$('mClose'));
    ok(A.errs.length === 0, 'sin errores de JavaScript (bloqueo) ' + A.errs.slice(0, 2).join(' | ')); A.cerrar(); }

  // Caso 2: sin respuestas
  { const A = abrir(html); await entrar(A, 'T02', 'Tucán'); A.click(A.$('sGo')); await sleep(60); const enc = A.cfg.encuestas.previa;
    let aviso = false; const orig = botones;
    await responder(A, enc, () => 'omitir', { enviar: false });
    ok(/faltan 14 preguntas|Respondiste 0 de 14/.test(A.$('encBody').textContent), 'caso 2: el cierre muestra 0 de 14 respondidas');
    A.click(botones(A, /^Enviar respuestas$/)[0]); await sleep(20); aviso = !!botones(A, /^Sí, enviar así$/)[0] && /sin responder/.test(A.$('encBody').textContent);
    ok(aviso, 'caso 2: antes de enviar con omisiones pide confirmar (Investigación)');
    A.click(botones(A, /^Sí, enviar así$/)[0]); await sleep(80);
    const r = (A.prog('T02', 'Tucán').enc || {}).previa || {}; const ev = ultimoEv(A, 'encuesta', 'previa') || {};
    ok(r.estado === 'incompleto' && r.respondidos === 0 && r.previstos === 9 && r.pct == null && ev.cobertura === 0 && ev.pct === '', 'caso 2: 0 respuestas → 0/9, sin calificación');
    ok(sinNaN(A), 'caso 2: ningún registro tiene NaN, Infinity ni undefined (sin división por cero)'); A.cerrar(); }

  // Caso 3: 5 correctas y 4 incorrectas
  { const A = abrir(html); await entrar(A, 'T03', 'Cóndor'); A.click(A.$('sGo')); await sleep(60); const enc = A.cfg.encuestas.previa; const K = conocimiento(enc).map((x) => x.id);
    await responder(A, enc, (it, cl) => (cl === 'conocimiento' ? (K.indexOf(it.id) < 5 ? 'ok' : 'mal') : 'si')); await sleep(80);
    const r = A.prog('T03', 'Cóndor').enc.previa; const ev = ultimoEv(A, 'encuesta', 'previa');
    ok(r.estado === 'completo' && r.respondidos === 9 && r.correctos === 5 && r.pct === 55.6 && ev.pct === 55.6 && ev.incorrectos === 4, `caso 3: 5 correctas y 4 incorrectas → 9/9, ${r.pct} %`);
    ok(ultimoEv(A, 'progreso').previa_pct === 55.6 && /55,6 %/.test(ultimoEv(A, 'progreso').previa), 'caso 3: la foto de progreso lleva 55,6 %'); A.cerrar(); }

  // Caso 4: 9 correctas con la percepción omitida
  { const A = abrir(html); await entrar(A, 'T04', 'Mono'); A.click(A.$('sGo')); await sleep(60); const enc = A.cfg.encuestas.previa;
    await responder(A, enc, (it, cl) => (cl === 'conocimiento' ? 'ok' : cl === 'percepcion' ? 'omitir' : 'si')); await sleep(80);
    const r = A.prog('T04', 'Mono').enc.previa; const filas = A.cola().filter((e) => e.tipo === 'respuesta' && e.encuesta === 'previa');
    ok(r.estado === 'completo' && r.pct === 100, 'caso 4: 9 correctas con la percepción omitida → 100 % de conocimiento');
    ok(filas.filter((e) => e.clase === 'percepcion' && e.omitida === 1).length === 3 && filas.filter((e) => e.clase === 'contexto').length === 2, 'caso 4: las filas separan percepción (3 omitidas) y contexto (2)'); A.cerrar(); }

  // Caso 5: otra materia, 4 calificables y 3 correctas
  { const cfg = { formato: 'ava-gamificado', version: 2, id: 'fracciones-prueba', titulo: 'Fracciones', modalidad: 'investigacion', desbloqueo: 'libre', pinDocente: '1111', registro: { url: '', clave: '' }, solo2D: true,
      encuestas: { diag: { titulo: 'Diagnóstico de fracciones', items: [
        { id: 'a', tipo: 'opcion', texto: '¿Cuánto es 1/2 + 1/2?', opciones: ['1', '2', '1/4'], correcta: '1' }, { id: 'b', tipo: 'opcion', texto: '¿Cuánto es 1/4 de 8?', opciones: ['2', '4', '8'], correcta: '2' },
        { id: 'c', tipo: 'opcion', texto: '¿Cuánto es 3/3?', opciones: ['1', '3', '0'], correcta: '1' }, { id: 'd', tipo: 'opcion', texto: '¿Qué fracción equivale a 2/4?', opciones: ['1/2', '2', '4/2'], correcta: '1/2' },
        { id: 'e', tipo: 'likert', texto: 'Me siento seguro con las fracciones' }] } },
      modulos: [{ titulo: 'Fracciones', objetivo: 'Sumar fracciones', material: [{ tipo: 'texto', titulo: 'Repaso', texto: 'Una fracción tiene numerador y denominador.' }],
        estaciones: [{ id: 'f1', tipo: 'encuesta', titulo: 'Diagnóstico', encuesta: 'diag' }, { id: 'f2', tipo: 'lectura', titulo: 'Lectura', parrafos: ['Texto de prueba.'] }] }] };
    const A = abrir(conCfg(cfg)); await entrar(A, 'T05', 'Ardilla');
    ok(A.$('sStudy').hidden, 'caso 5: con desbloqueo libre, Investigación igual bloquea «Estudiar» hasta el diagnóstico');
    A.click(A.$('rDots').querySelectorAll('.sdot')[1]); await sleep(30); ok(A.$('sGo').disabled, 'caso 5: con desbloqueo libre, la lectura sigue bloqueada hasta el diagnóstico');
    A.click(A.$('rDots').querySelectorAll('.sdot')[0]); await sleep(30); A.click(A.$('sGo')); await sleep(60);
    await responder(A, cfg.encuestas.diag, (it, cl) => (it.id === 'b' ? 'mal' : cl === 'conocimiento' ? 'ok' : 'si')); await sleep(80);
    A.click(A.$('dOk')); await sleep(20); const r = A.prog('T05', 'Ardilla').enc.diag;
    ok(r.previstos === 4 && r.correctos === 3 && r.pct === 75, `caso 5: otra materia, 4 calificables y 3 correctas → ${r.pct} %`);
    ok(!A.$('sStudy').hidden, 'caso 5: después del diagnóstico se abre el material del módulo');
    ok(A.errs.length === 0, 'caso 5: sin errores de JavaScript ' + A.errs.slice(0, 2).join(' | ')); A.cerrar(); }

  // Caso 6: cerrar y recargar a mitad de la prueba
  { const A = abrir(html); await entrar(A, 'T06', 'Danta'); A.click(A.$('sGo')); await sleep(60); const enc = A.cfg.encuestas.previa; const K = conocimiento(enc).map((x) => x.id);
    let n = 0; await responder(A, enc, (it, cl) => (cl !== 'conocimiento' ? 'si' : n++ < 3 ? 'ok' : 'cerrar')); await sleep(60);
    ok(!A.vis('enc'), 'caso 6: «Salir y seguir después» cierra la prueba');
    const P1 = A.prog('T06', 'Danta'); const bor = P1.intentos.previa[0];
    ok(bor.estado === 'borrador' && Object.keys(bor.ans).length === 5 && !P1.done.e01 && !(P1.enc || {}).previa, 'caso 6: el borrador guarda 5 respuestas (2 de contexto y 3 de conocimiento) sin cerrar la medición');
    ok(!!ultimoEv(A, 'intento_pausa', 'previa'), 'caso 6: queda el registro de la pausa');
    const store = A.store(); A.cerrar();
    const B = abrir(html, store); await entrar(B, 'T06', 'Danta');
    ok(B.$('sGo').textContent === 'Continuar' && /5 de 14/.test(B.$('sInfo').textContent), 'caso 6: al recargar, la estación ofrece «Continuar» con 5 de 14 guardadas');
    ok(B.$('sStudy').hidden && !B.vis('estudio'), 'caso 6: al recargar, los materiales siguen cerrados');
    B.click(B.$('rMenuBtn')); await sleep(20); ok(B.$('mProg').hidden, 'caso 6: al recargar, el menú sigue reducido'); B.click(B.$('mClose'));
    B.click(B.$('sGo')); await sleep(60); ok(/5 respuestas guardadas/.test(B.$('encBody').textContent) && !!botones(B, /^Seguir donde ibas$/)[0], 'caso 6: la portada ofrece «Seguir donde ibas»');
    A.click = B.click; await responder(B, enc, (it, cl) => (cl === 'conocimiento' ? 'ok' : 'si')); await sleep(80);
    const r = B.prog('T06', 'Danta').enc.previa;
    ok(r.estado === 'completo' && r.correctos === 9 && B.prog('T06', 'Danta').intentos.previa.length === 1, 'caso 6: al terminar es un solo intento con las 9 respuestas (las guardadas se conservaron)');
    ok(B.errs.length === 0, 'caso 6: sin errores de JavaScript ' + B.errs.slice(0, 2).join(' | ')); B.cerrar(); }

  // Caso 7: reabrir después de terminar
  { const A = abrir(html); await entrar(A, 'T07', 'Puma'); A.click(A.$('sGo')); await sleep(60); const enc = A.cfg.encuestas.previa; const K = conocimiento(enc).map((x) => x.id);
    await responder(A, enc, (it, cl) => (cl === 'conocimiento' ? (K.indexOf(it.id) < 5 ? 'ok' : 'mal') : 'si')); await sleep(80);
    A.click(A.$('dOk')); await sleep(20); A.click(A.$('rMenuBtn')); await sleep(20); A.click(A.$('mExit')); await sleep(40);
    A.click(A.$('docBtn')); await sleep(20); A.$('pinIn').value = '2027'; A.click(A.$('pinOk')); await sleep(40);
    ok(A.vis('docente') && /Completo · 5\/9 correctas · 55,6 %/.test(A.$('dUsers').textContent), 'caso 7: el panel docente muestra la prueba inicial de cada estudiante');
    { let blob = null; A.w.URL.createObjectURL = (x) => { blob = x; return 'blob:x'; }; A.click(A.$('dProgCsv')); await sleep(20);
      const txt = blob ? await new Promise((res) => { const fr = new A.w.FileReader(); fr.onload = () => res(fr.result); fr.readAsText(blob); }) : ''; const [h, ...rows] = txt.replace(/^\ufeff/, '').split('\n'); const hs = h.split(';'); const fila = (rows.find((r) => /Puma/.test(r)) || '').split(';').map((x) => x.replace(/^"|"$/g, ''));
      const c = (n) => fila[hs.indexOf(n)];
      ok(c('previa_estado') === 'Completo' && c('previa_pct') === '55,6' && c('previa_previstas') === '9' && c('modalidad') === 'investigacion' && c('regla') === 'omision-no-es-error-v1', 'caso 7: el CSV del panel lleva estado, 9 previstas, 55,6 y la regla'); }
    A.$('dReabEst').value = 'T07|Puma'; A.$('dReabEnc').value = 'previa'; A.click(A.$('dReabOk')); await sleep(20);
    ok(/puede hacer un nuevo intento/.test(A.$('dReabMsg').textContent) && !!ultimoEv(A, 'reapertura', 'previa'), 'caso 7: la docente autoriza un nuevo intento y queda registrado');
    A.click(A.$('dClose')); await entrar(A, 'T07', 'Puma');
    A.click(A.$('rDots').querySelectorAll('.sdot')[0]); await sleep(30);
    ok(A.$('sGo').textContent === 'Nuevo intento', 'caso 7: la estación ofrece «Nuevo intento»');
    A.click(A.$('sGo')); await sleep(60); await responder(A, enc, (it, cl) => (cl === 'conocimiento' ? 'ok' : 'si')); await sleep(80);
    const P = A.prog('T07', 'Puma'); const L = P.intentos.previa; const ev = ultimoEv(A, 'encuesta', 'previa');
    ok(P.enc.previa.pct === 55.6 && P.enc.previa.intento === 1 && P.enc.previa.intentos === 2, 'caso 7: el primer intento queda intacto (55,6 %) como resultado comparable');
    ok(L.length === 2 && L[0].resultado.pct === 55.6 && L[1].n === 2 && !!L[1].reapertura && L[1].resultado.pct === 100, 'caso 7: el segundo intento se guarda aparte (100 %) con la marca de reapertura');
    ok(ev.intento === 2 && ev.reapertura === 1, 'caso 7: el evento del segundo intento lleva intento 2 y reapertura');
    A.click(A.$('dOk')); A.click(A.$('rDots').querySelectorAll('.sdot')[0]); await sleep(30); ok(A.$('sGo').disabled, 'caso 7: sin otra autorización no se abre un tercer intento');
    ok(A.errs.length === 0, 'caso 7: sin errores de JavaScript ' + A.errs.slice(0, 2).join(' | ')); A.cerrar(); }

  // Datos de una versión anterior («1/1»)
  { const pre = 'ava:ruta-libertad-8:'; const prog = { done: { e01: { puntos: 50, estrellas: 3, veces: 1, fecha: '2026-11-30T10:00:00.000Z' } }, xp: 50, enc: { previa: '1/1' } };
    const store = { [pre + 'prog:T08|Oso']: JSON.stringify(prog), [pre + 'usuarios']: JSON.stringify({ 'T08|Oso': { codigo: 'T08', seud: 'Oso', pj: 'lancera', xp: 50, est: 1, seg: 0, cert: false, ult: '2026-11-30T10:00:00.000Z' } }) };
    const A = abrir(html, store); await entrar(A, 'T08', 'Oso'); const pg = ultimoEv(A, 'progreso');
    ok(pg.previa_estado === 'por_recalcular' && pg.previa_pct === '' && /Por recalcular/.test(pg.previa), 'dato anterior «1/1»: se envía como «por recalcular» y sin %');
    ok(!A.$('sStudy').hidden || A.$('sModRow').hidden, 'dato anterior: la prueba ya hecha no vuelve a bloquear al estudiante');
    A.click(A.$('rMenuBtn')); await sleep(20); A.click(A.$('mExit')); await sleep(30); A.click(A.$('docBtn')); await sleep(20); A.$('pinIn').value = '2027'; A.click(A.$('pinOk')); await sleep(30);
    ok(/Por recalcular/.test(A.$('dUsers').textContent), 'dato anterior: el panel docente lo marca «Por recalcular»'); A.cerrar(); }

  // Caso 8: otra Ruta generada desde el creador
  console.log('\n— Creador: ambiente nuevo en modalidad Investigación');
  { const { JSDOM } = require('jsdom'); const ch = fs.readFileSync(path.join(DIST, 'creador.html'), 'utf8'); const errs = [];
    const dom = new JSDOM(ch, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.org/creador.html', beforeParse(w) {
      w.TextEncoder = require('util').TextEncoder; w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => { }; w.alert = () => { }; w.confirm = () => true; w.prompt = (a, d) => d;
      w.addEventListener('error', (e) => errs.push(e.message)); w.HTMLCanvasElement.prototype.getContext = () => null; } });
    await sleep(600); const w = dom.window, C = w.__creador;
    ok(C.P.modalidad === 'practica', 'creador: la plantilla abre en modalidad Práctica');
    ok(C.normalizar({ formato: 'ava-gamificado', version: 2, titulo: 'Viejo', modulos: [] }).modalidad === 'practica', 'creador: un proyecto anterior sin modalidad queda en Práctica');
    C.setTab('general'); const L = [...w.document.querySelectorAll('label.f')].find((l) => /^Modalidad del ambiente/.test(l.querySelector('span').textContent)); const sel = L && L.querySelector('select');
    ok(!!sel, 'creador: la pestaña General tiene el selector de modalidad');
    sel.value = 'investigacion'; sel.dispatchEvent(new w.Event('change')); ok(C.P.modalidad === 'investigacion', 'creador: elegir «Investigación» cambia el proyecto');
    C.P.titulo = 'Ruta de prueba del creador'; C.P.id = 'ruta-prueba-creador';
    const v = C.validar(); ok(!v.err.length && !v.av.some((x) => /Investigación sin prueba inicial/.test(x)), 'creador: la ruta valida sin errores en Investigación ' + JSON.stringify(v.err));
    const gen = C.armarAVA(JSON.parse(JSON.stringify(C.P))); ok(errs.length === 0, 'creador: sin errores de JavaScript ' + errs.slice(0, 2).join(' | ')); w.close();
    await caso1(gen, 'portable del creador');
    // el mismo portable en Práctica: las reglas de puntaje son iguales, pero no hay bloqueo ni aviso al salir
    const prac = gen.replace('"modalidad":"investigacion"', '"modalidad":"practica"'); const A = abrir(prac); await entrar(A, 'T09', 'Loro');
    ok(!A.$('sStudy').hidden || A.$('sModRow').hidden, 'Práctica: «Estudiar» disponible antes de la prueba inicial');
    A.click(A.$('sGo')); await sleep(60); let n = 0; await responder(A, A.cfg.encuestas.previa, (it, cl) => (n++ < 2 ? 'si' : 'cerrar')); await sleep(40);
    ok(!A.vis('enc') && A.prog('T09', 'Loro').intentos.previa[0].estado === 'borrador', 'Práctica: cerrar no pide confirmación y el borrador igual se guarda');
    A.cerrar(); }
};
