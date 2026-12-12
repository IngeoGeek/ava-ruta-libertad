/**
 * Registro del AVA gamificado en una hoja de Google.
 * La hoja recibe los registros que envían los celulares cuando tienen internet.
 * Se puede descargar como Excel: Archivo > Descargar > Microsoft Excel (.xlsx).
 *
 * Pasos (una sola vez):
 *  1. Cree una hoja de cálculo nueva en su Drive.
 *  2. Extensiones > Apps Script. Borre lo que haya y pegue todo este código.
 *  3. Guarde. Elija la función prepararHoja y toque Ejecutar (acepte los permisos).
 *  4. Implementar > Nueva implementación > Tipo: Aplicación web.
 *     Ejecutar como: Yo. Quién tiene acceso: Cualquier persona.
 *  5. Copie la URL que termina en /exec y péguela en el creador (pestaña Registro y nube).
 *
 * Si ya tenía una versión anterior: pegue este código encima, guarde, ejecute prepararHoja otra vez
 * y en Implementar > Gestionar implementaciones edite la existente y elija «Nueva versión».
 * Así la URL /exec no cambia y aparece la pestaña Progreso.
 */
const CLAVE = '2vft32qg7v68';          // la misma clave que aparece en el creador
const ZONA = 'America/Bogota';

const HOJAS = {
  Accesos: ['Fecha y hora', 'Fecha', 'Hora', 'Código', 'Seudónimo', 'N.º de ingreso', 'Personaje', 'Dispositivo', 'AVA'],
  Progreso: ['Código', 'Seudónimo', 'Primer ingreso', 'Último registro', 'Ingresos', 'Minutos de uso', 'Pausas', 'Estaciones completadas', 'Total de estaciones', 'Avance %', 'XP', 'Nivel', 'Saberes previos', 'Saberes previos %', 'Prueba final', 'Prueba final %', 'Certificado', 'Progreso a la fecha', 'Segundos de uso',
    'Saberes previos: estado', 'Saberes previos: respondidas', 'Saberes previos: correctas', 'Saberes previos: previstas', 'Saberes previos: versión',
    'Prueba final: estado', 'Prueba final: respondidas', 'Prueba final: correctas', 'Prueba final: previstas', 'Prueba final: versión', 'Modalidad', 'Regla de puntuación'],
  Encuestas: ['Fecha y hora', 'Código', 'Seudónimo', 'Encuesta', 'Ítem', 'Pregunta', 'Respuesta', 'Valor', 'Correcta', 'Acierto', 'Dispositivo', 'Clase', 'Omitida', 'Intento', 'Versión'],
  Intentos: ['Fecha y hora', 'Código', 'Seudónimo', 'Instrumento', 'Versión', 'Intento', 'Reapertura', 'Modalidad', 'Estado', 'Cierre', 'Previstas', 'Respondidas', 'Correctas', 'Incorrectas', 'Omitidas', 'Cobertura %', '% (solo completo)', 'Segundos', 'Regla', 'Id'],
  Respuestas: ['Fecha y hora', 'Código', 'Seudónimo', 'Tipo', 'Estación', 'Ítem', 'Pregunta', 'Respuesta', 'Correcta', 'Acierto', 'Segundos', 'Puntos', 'Detalle', 'Nivel de lectura'],
  Actividad: ['Fecha y hora', 'Fecha', 'Hora', 'Código', 'Seudónimo', 'Tipo', 'N.º de ingreso', 'Estación', 'Encuesta', 'Ítem', 'Pregunta', 'Respuesta', 'Valor', 'Correcta', 'Acierto', 'Segundos', 'Puntos', 'Detalle', 'AVA', 'Dispositivo', 'Id', 'Recibido', 'Nivel de lectura'],
};
// Regla de puntuación (omision-no-es-error-v1): la omisión no cuenta como error. El % solo se escribe cuando el
// instrumento está completo; si faltan preguntas calificables queda «Incompleto» y el % vacío. Los datos de versiones
// anteriores (texto «a/b» sin estado) no traen lo necesario para recalcular y se marcan «Por recalcular».
const ESTADOS = { completo: 'Completo', incompleto: 'Incompleto', no_aplica: 'No aplica', borrador: 'En curso', por_recalcular: 'Por recalcular (versión anterior)' };
const JUEGO = ['carrera', 'calabozo', 'puente', 'lectura', 'museo', 'cestas', 'parejas', 'vf', 'completar', 'repaso', 'reflexion', 'estacion_fin'];

function prepararHoja() {
  const ss = SpreadsheetApp.getActiveSpreadsheet(); ss.setSpreadsheetTimeZone(ZONA);
  Object.keys(HOJAS).forEach(function (n) {
    let sh = ss.getSheetByName(n); if (!sh) sh = ss.insertSheet(n);
    // los encabezados se reescriben siempre: las columnas nuevas quedan al final y no mueven los datos
    sh.getRange(1, 1, 1, HOJAS[n].length).setValues([HOJAS[n]]).setFontWeight('bold').setBackground('#FFC83D'); sh.setFrozenRows(1);
    if (n === 'Progreso') { sh.getRange('C:D').setNumberFormat('yyyy-mm-dd hh:mm'); sh.getRange('R:R').setNumberFormat('yyyy-mm-dd hh:mm'); }
    else sh.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm:ss');
  });
  let ids = ss.getSheetByName('_ids'); if (!ids) { ids = ss.insertSheet('_ids'); ids.hideSheet(); }
  let r = ss.getSheetByName('Resumen'); if (!r) r = ss.insertSheet('Resumen', 0);
  r.clear();
  r.getRange('A1').setValue('Ingresos por estudiante').setFontWeight('bold');
  r.getRange('A2').setFormula("=IFERROR(QUERY(Accesos!A:E,\"select D, E, count(A), min(A), max(A) where D is not null group by D, E order by D label count(A) 'Ingresos', min(A) 'Primer ingreso', max(A) 'Último ingreso'\",1),\"Todavía no hay ingresos\")");
  r.getRange('H1').setValue('Ingresos por hora del día').setFontWeight('bold');
  r.getRange('H2').setFormula("=IFERROR(QUERY(Accesos!A:A,\"select hour(A), count(A) where A is not null group by hour(A) label hour(A) 'Hora', count(A) 'Ingresos'\",1),\"\")");
  r.getRange('K1').setValue('Ingresos por día').setFontWeight('bold');
  r.getRange('K2').setFormula("=IFERROR(QUERY(Accesos!B:B,\"select B, count(B) where B is not null group by B label count(B) 'Ingresos'\",1),\"\")");
  r.getRange('N1').setValue('Resultados del grupo').setFontWeight('bold');
  r.getRange('N2').setFormula("=IFERROR(QUERY(Progreso!A:Q,\"select count(B), avg(F), sum(F), avg(J), avg(N), avg(P) where B is not null label count(B) 'Estudiantes', avg(F) 'Minutos promedio', sum(F) 'Minutos en total', avg(J) 'Avance promedio %', avg(N) 'Saberes previos % (solo completos)', avg(P) 'Prueba final % (solo completos)'\",1),\"\")");
  r.getRange('N5').setValue('Comprensión en las lecturas por nivel').setFontWeight('bold');
  r.getRange('N6').setFormula("=IFERROR(QUERY(Respuestas!D:N,\"select N, count(J), avg(J) where D = 'lectura' and N is not null and N <> '' group by N label N 'Nivel', count(J) 'Respuestas', avg(J) 'Proporción de aciertos'\",1),\"\")");
  r.getRange('N11').setValue('Tiempo de uso por día (minutos)').setFontWeight('bold');
  r.getRange('N12').setFormula("=IFERROR(QUERY(Actividad!B:P,\"select B, sum(P)/60 where F = 'tiempo' group by B label sum(P)/60 'Minutos'\",1),\"\")");
  r.getRange('T1').setValue('Intentos de medición por estado').setFontWeight('bold');
  r.getRange('T2').setFormula("=IFERROR(QUERY(Intentos!D:Q,\"select D, I, count(D), avg(Q) where D is not null group by D, I label count(D) 'Intentos', avg(Q) '% promedio (solo completos)'\",1),\"\")");
  r.getRange('D:E').setNumberFormat('yyyy-mm-dd hh:mm');
  SpreadsheetApp.flush();
}

function doGet(e) {
  const c = e && e.parameter ? e.parameter.clave : null;
  return salida({ ok: true, hoja: SpreadsheetApp.getActiveSpreadsheet().getName(), clave: c == null ? null : String(c) === CLAVE });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const d = JSON.parse(e.postData.contents || '{}');
    if (String(d.clave || '') !== CLAVE) return salida({ ok: false, error: 'clave' });
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    if (!ss.getSheetByName('Actividad') || !ss.getSheetByName('Progreso') || !ss.getSheetByName('Intentos')) prepararHoja();
    const idsSh = ss.getSheetByName('_ids'); const n = idsSh.getLastRow();
    const vistos = new Set(n ? idsSh.getRange(1, 1, n, 1).getValues().map(function (r) { return String(r[0]); }) : []);
    const ahora = new Date(); const filas = { Accesos: [], Encuestas: [], Intentos: [], Respuestas: [], Actividad: [] }; const nuevos = []; const prog = {};
    (d.eventos || []).slice(0, 500).forEach(function (ev) {
      const id = String(ev.id || ''); if (!id || vistos.has(id)) return; vistos.add(id); nuevos.push([id]);
      const f = ev.fecha ? new Date(ev.fecha) : ahora; const v = function (k) { return ev[k] == null ? '' : ev[k]; };
      const t = String(v('tipo')).slice(0, 40);
      filas.Actividad.push([f, v('fecha_local'), v('hora_local'), v('codigo'), v('seudonimo'), t, v('n_acceso'), v('estacion'), v('encuesta'), v('item'), v('pregunta'), v('respuesta'), v('valor'), v('correcta'), v('acierto'), v('segundos'), v('puntos'), v('detalle'), v('ava') || d.ava || '', v('dispositivo'), id, ahora, v('nivel')]);
      if (t === 'acceso') filas.Accesos.push([f, v('fecha_local'), v('hora_local'), v('codigo'), v('seudonimo'), v('n_acceso'), v('personaje'), v('dispositivo'), v('ava') || d.ava || '']);
      if (t === 'respuesta') filas.Encuestas.push([f, v('codigo'), v('seudonimo'), v('encuesta'), v('item'), v('pregunta'), v('respuesta'), v('valor'), v('correcta'), v('acierto'), v('dispositivo'), v('clase'), v('omitida'), v('intento'), v('forma_version')]);
      if (t === 'encuesta' && v('forma')) filas.Intentos.push([f, v('codigo'), v('seudonimo'), v('forma'), v('forma_version'), v('intento'), Number(v('reapertura')) ? 'Sí' : 'No', v('modalidad'), ESTADOS[v('estado')] || v('estado'), v('cierre'), v('n_items'), v('respondidos'), v('aciertos'), v('incorrectos'), v('omitidos'), v('cobertura'), v('estado') === 'completo' ? v('pct') : '', v('segundos'), v('regla'), id]);
      if (JUEGO.indexOf(t) >= 0) filas.Respuestas.push([f, v('codigo'), v('seudonimo'), t, v('estacion'), v('item'), v('pregunta'), v('respuesta'), v('correcta'), v('acierto'), v('segundos'), v('puntos'), v('detalle'), t === 'lectura' ? v('nivel') : '']);
      // acumulado por estudiante para la pestaña Progreso
      if (!v('seudonimo')) return; const k = String(v('codigo')) + '|' + String(v('seudonimo'));
      const p = prog[k] || (prog[k] = { codigo: String(v('codigo')), seud: String(v('seudonimo')), ini: f, fin: f, ingresos: 0, seg: 0, pausas: 0, ult: null });
      if (f < p.ini) p.ini = f; if (f > p.fin) p.fin = f;
      if (t === 'acceso') p.ingresos++;
      if (t === 'tiempo') p.seg += Math.max(0, Math.min(3600, Number(v('segundos')) || 0));
      if (t === 'pausa') p.pausas++;
      if (t === 'progreso' && (!p.ult || f >= p.ult.f)) p.ult = { f: f, ev: ev };
    });
    Object.keys(filas).forEach(function (k) { const rows = filas[k]; if (!rows.length) return; const sh = ss.getSheetByName(k); sh.getRange(sh.getLastRow() + 1, 1, rows.length, rows[0].length).setValues(limpiar(rows)); });
    actualizarProgreso(ss, prog);
    if (nuevos.length) idsSh.getRange(n + 1, 1, nuevos.length, 1).setValues(nuevos);
    return salida({ ok: true, nuevos: nuevos.length });
  } catch (err) {
    return salida({ ok: false, error: String(err) });
  } finally { try { lock.releaseLock(); } catch (e2) { } }
}

// Una fila por estudiante (código + seudónimo). Los tiempos e ingresos se suman; el avance se toma
// de la foto de progreso más reciente que envió el celular.
function actualizarProgreso(ss, prog) {
  const keys = Object.keys(prog); if (!keys.length) return;
  const sh = ss.getSheetByName('Progreso'); const nc = HOJAS.Progreso.length; const last = sh.getLastRow();
  const datos = last > 1 ? sh.getRange(2, 1, last - 1, nc).getValues() : []; const pos = {};
  datos.forEach(function (r, i) { pos[String(r[0]) + '|' + String(r[1])] = i; });
  // Medición: el % viene ya calculado por el celular (previa_pct) y solo existe si el intento está completo.
  // Un texto «a/b» sin estado es de una versión anterior (contaba solo las respondidas): no se recalcula.
  const med = function (e, f) { const est = String(e[f + '_estado'] || '');
    if (est) return { txt: String(e[f] || ''), pct: est === 'completo' && e[f + '_pct'] !== '' && e[f + '_pct'] != null ? Number(e[f + '_pct']) : '', estado: ESTADOS[est] || est, resp: e[f + '_respondidas'], corr: e[f + '_correctas'], prev: e[f + '_previstas'], ver: e[f + '_version'] };
    if (String(e[f] || '')) return { txt: String(e[f]), pct: '', estado: ESTADOS.por_recalcular, resp: '', corr: '', prev: '', ver: '' };
    return { txt: '', pct: '', estado: '', resp: '', corr: '', prev: '', ver: '' }; };
  keys.forEach(function (k) {
    const p = prog[k]; let i = pos[k]; let r;
    if (i == null) { r = [p.codigo, p.seud, p.ini, p.fin, 0, 0, 0, '', '', '', '', '', '', '', '', '', '', '', 0]; datos.push(r); i = datos.length - 1; pos[k] = i; } else r = datos[i];
    while (r.length < nc) r.push('');
    if (!(r[2] instanceof Date) || p.ini < r[2]) r[2] = p.ini;
    if (!(r[3] instanceof Date) || p.fin > r[3]) r[3] = p.fin;
    r[4] = (Number(r[4]) || 0) + p.ingresos; r[6] = (Number(r[6]) || 0) + p.pausas;
    r[18] = (Number(r[18]) || 0) + p.seg; r[5] = Math.round(r[18] / 6) / 10;
    if (p.ult && (!(r[17] instanceof Date) || p.ult.f >= r[17])) { const e = p.ult.ev;
      r[7] = Number(e.completadas) || 0; r[8] = Number(e.total) || ''; r[9] = Number(e.valor) || 0; r[10] = Number(e.puntos) || 0; r[11] = String(e.nivel || '');
      const a = med(e, 'previa'), b = med(e, 'final');
      r[12] = a.txt; r[13] = a.pct; r[14] = b.txt; r[15] = b.pct; r[16] = Number(e.certificado) ? 'Sí' : 'No'; r[17] = p.ult.f;
      r[19] = a.estado; r[20] = a.resp; r[21] = a.corr; r[22] = a.prev; r[23] = a.ver; r[24] = b.estado; r[25] = b.resp; r[26] = b.corr; r[27] = b.prev; r[28] = b.ver; r[29] = String(e.modalidad || ''); r[30] = String(e.regla || ''); }
  });
  if (datos.length) sh.getRange(2, 1, datos.length, nc).setValues(limpiar(datos));
}

// evita que un texto que empieza con = + - @ se lea como fórmula en la hoja
function limpiar(rows) { return rows.map(function (r) { return r.map(function (c) { return (typeof c === 'string' && /^[=+\-@]/.test(c)) ? "'" + c : (typeof c === 'string' ? c.slice(0, 1000) : c); }); }); }
function salida(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
