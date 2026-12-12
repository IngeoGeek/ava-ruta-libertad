// Prueba de nube/Codigo.gs con una hoja simulada
const fs = require('fs'), vm = require('vm');
function Sheet(name) { this.name = name; this.rows = []; this.hidden = false; }
Sheet.prototype = { appendRow(r) { this.rows.push(r.slice()); }, getLastRow() { return this.rows.length; }, setFrozenRows() { }, hideSheet() { this.hidden = true; }, clear() { this.rows = []; this.f = {}; },
  getRange(a, c, nr, nc) { const sh = this; if (typeof a === 'string') return { setNumberFormat() { return this; }, setValue(v) { (sh.f = sh.f || {})[a] = v; return this; }, setFormula(v) { (sh.f = sh.f || {})[a] = v; return this; }, setFontWeight() { return this; }, setBackground() { return this; } };
    return { setFontWeight() { return this; }, setBackground() { return this; }, setValues(v) { v.forEach((row, i) => { const cur = sh.rows[a - 1 + i] || []; const nr = cur.slice(); row.forEach((x, j) => { nr[(c || 1) - 1 + j] = x; }); sh.rows[a - 1 + i] = nr; }); return this; }, getValues() { return sh.rows.slice(a - 1, a - 1 + nr).map((r) => r.slice(0, nc)); } }; } };
const ss = { sheets: {}, getSheetByName(n) { return this.sheets[n] || null; }, insertSheet(n) { return (this.sheets[n] = new Sheet(n)); }, setSpreadsheetTimeZone() { }, getName() { return 'Prueba'; } };
const ctx = { SpreadsheetApp: { getActiveSpreadsheet: () => ss, flush() { } }, LockService: { getScriptLock: () => ({ waitLock() { }, releaseLock() { } }) },
  ContentService: { createTextOutput: (t) => ({ t, setMimeType() { return this; } }), MimeType: { JSON: 'json' } }, Set, Date, JSON, String };
ctx.ContentService.createTextOutput = (t) => ({ t, setMimeType() { return this; } });
vm.createContext(ctx); vm.runInContext(fs.readFileSync(__dirname + '/../nube/Codigo.gs', 'utf8').replace('__CLAVE__', 'k1'), ctx);
const post = (b) => JSON.parse(ctx.doPost({ postData: { contents: JSON.stringify(b) } }).t);
const ev = (id, tipo, x = {}) => Object.assign({ id, tipo, fecha: '2026-12-12T13:05:00.000Z', fecha_local: '2026-12-12', hora_local: '08:05:00', codigo: 'A01', seudonimo: 'Tigre', ava: 'x', dispositivo: 'd1' }, x);
console.log('clave mala:', post({ clave: 'no', eventos: [ev('1', 'acceso')] }));
ctx.prepararHoja();
const lote = [ev('1', 'acceso', { n_acceso: 1, personaje: 'Soldado' }), ev('2', 'respuesta', { encuesta: 'previa', item: 's1', pregunta: '¿?', respuesta: 'Sí' }), ev('3', 'carrera', { pregunta: 'q', respuesta: '=HYPERLINK("x")', acierto: 1, puntos: 140 }), ev('4', 'estacion_inicio')];
console.log('1er envío:', post({ clave: 'k1', ava: 'x', eventos: lote }));
console.log('reenvío (dedupe):', post({ clave: 'k1', ava: 'x', eventos: lote.concat([ev('5', 'acceso', { n_acceso: 2 })]) }));
for (const n of ['Accesos', 'Encuestas', 'Respuestas', 'Actividad', '_ids']) console.log(n, ss.sheets[n].rows.length - (n === '_ids' ? 0 : 1), 'filas', n === 'Respuestas' ? JSON.stringify(ss.sheets[n].rows[1].slice(1, 9)) : '');
console.log('Accesos fila:', JSON.stringify(ss.sheets.Accesos.rows[1].slice(1)));
console.log('_ids oculta:', ss.sheets._ids.hidden, '| Resumen fórmulas:', Object.keys(ss.sheets.Resumen.f || {}).join(','));

// progreso: tiempo, pausas y foto de avance
const lote2 = [ev('10', 'tiempo', { segundos: 90, fecha: '2026-12-12T13:10:00.000Z' }), ev('11', 'tiempo', { segundos: 150, fecha: '2026-12-12T13:12:00.000Z' }), ev('12', 'pausa'),
  ev('13', 'progreso', { fecha: '2026-12-12T13:20:00.000Z', completadas: 5, total: 14, valor: 36, puntos: 620, nivel: 'Mensajero', previa: '7/10', final: '', certificado: 0 }),
  ev('14', 'progreso', { fecha: '2026-12-12T13:15:00.000Z', completadas: 4, total: 14, valor: 29, puntos: 500, nivel: 'Aprendiz', previa: '7/10' }),
  ev('15', 'lectura', { estacion: 'e02', pregunta: 'q', acierto: 1, nivel: 'inferencial' }), ev('16', 'tiempo', { segundos: 60, codigo: 'A02', seudonimo: 'Puma' })];
console.log('envío progreso:', post({ clave: 'k1', ava: 'x', eventos: lote2 }));
console.log('reenvío progreso (no suma dos veces):', post({ clave: 'k1', ava: 'x', eventos: lote2 }));
const P = ss.sheets.Progreso.rows; console.log('Progreso encabezado:', P[0].length, 'cols | filas:', P.length - 1);
const fA = P.find((r) => r[1] === 'Tigre'); console.log('Tigre:', JSON.stringify({ ingresos: fA[4], min: fA[5], pausas: fA[6], est: fA[7], tot: fA[8], av: fA[9], xp: fA[10], nivel: fA[11], previa: fA[12], previaPct: fA[13], cert: fA[16], seg: fA[18] }));
const fB = P.find((r) => r[1] === 'Puma'); console.log('Puma:', JSON.stringify({ min: fB[5], seg: fB[18], est: fB[7] }));
console.log('Respuestas nivel:', ss.sheets.Respuestas.rows.filter((r) => r[3] === 'lectura').map((r) => r[13]).join(','), '| Resumen:', Object.keys(ss.sheets.Resumen.f || {}).join(','));
console.log('doGet:', ctx.doGet({ parameter: { clave: 'k1' } }).t, ctx.doGet({ parameter: { clave: 'mal' } }).t, ctx.doGet({}).t);

// ---- medición (Entrega 1): % solo con instrumento completo, omisión ≠ error, datos antiguos por recalcular ----
let fallas = 0; const ok = (c, m) => { console.log((c ? 'OK    ' : 'FALLA ') + m); if (!c) fallas++; };
const H = (n) => ss.sheets[n].rows[0];
const col = (n, name) => H(n).indexOf(name);
ok(fA[13] === '' && fA[col('Progreso', 'Saberes previos: estado')] === 'Por recalcular (versión anterior)', 'hoja: «7/10» antiguo queda sin % y marcado Por recalcular');
const lote3 = [
  ev('20', 'progreso', { fecha: '2026-12-12T14:00:00.000Z', codigo: 'B01', seudonimo: 'Caimán', completadas: 1, total: 14, previa: 'Incompleto · 1/9 respondidas', previa_estado: 'incompleto', previa_pct: '', previa_respondidas: 1, previa_correctas: 1, previa_previstas: 9, previa_version: 'h1', modalidad: 'investigacion', regla: 'omision-no-es-error-v1' }),
  ev('21', 'progreso', { fecha: '2026-12-12T14:00:00.000Z', codigo: 'B02', seudonimo: 'Oso', completadas: 1, total: 14, previa: 'Completo · 5/9 correctas · 55,6 %', previa_estado: 'completo', previa_pct: 55.6, previa_respondidas: 9, previa_correctas: 5, previa_previstas: 9, previa_version: 'h1', modalidad: 'investigacion', regla: 'omision-no-es-error-v1' }),
  ev('22', 'encuesta', { codigo: 'B01', seudonimo: 'Caimán', encuesta: 'previa', forma: 'previa', forma_version: 'h1', intento: 1, reapertura: 0, modalidad: 'investigacion', estado: 'incompleto', cierre: 'parcial_voluntario', n_items: 9, respondidos: 1, aciertos: 1, incorrectos: 0, omitidos: 8, cobertura: 11.1, pct: '', segundos: 40, regla: 'omision-no-es-error-v1' }),
  ev('23', 'encuesta', { codigo: 'B02', seudonimo: 'Oso', encuesta: 'previa', forma: 'previa', forma_version: 'h1', intento: 1, reapertura: 0, modalidad: 'investigacion', estado: 'completo', cierre: 'completo', n_items: 9, respondidos: 9, aciertos: 5, incorrectos: 4, omitidos: 0, cobertura: 100, pct: 55.6, segundos: 200, regla: 'omision-no-es-error-v1' }),
  ev('24', 'encuesta', { codigo: 'B03', seudonimo: 'Loro', encuesta: 'entorno', valor: 3, detalle: 'versión anterior sin forma' }),
  ev('25', 'respuesta', { codigo: 'B01', seudonimo: 'Caimán', encuesta: 'previa', item: 'c2', pregunta: 'q', respuesta: '', correcta: 'x', acierto: '', omitida: 1, clase: 'conocimiento', intento: 1, forma_version: 'h1' }),
  ev('26', 'reapertura', { codigo: 'B01', seudonimo: 'Caimán', encuesta: 'previa', detalle: 'nuevo intento autorizado' })];
console.log('envío medición:', post({ clave: 'k1', ava: 'x', eventos: lote3 }));
const P2 = ss.sheets.Progreso.rows; const fila = (s) => P2.find((r) => r[1] === s);
const C = fila('Caimán'), O = fila('Oso');
ok(C[13] === '' && C[col('Progreso', 'Saberes previos: estado')] === 'Incompleto' && C[col('Progreso', 'Saberes previos: respondidas')] === 1 && C[col('Progreso', 'Saberes previos: previstas')] === 9, 'hoja: 1 de 9 → Incompleto, % vacío, 1 respondida de 9');
ok(O[13] === 55.6 && O[col('Progreso', 'Saberes previos: estado')] === 'Completo' && O[col('Progreso', 'Modalidad')] === 'investigacion', 'hoja: 5/9 completo → 55,6 % y modalidad');
const I = ss.sheets.Intentos.rows; ok(I.length === 3, 'hoja: Intentos tiene 2 filas (la encuesta antigua sin forma no entra) → ' + (I.length - 1));
const iC = I.find((r) => r[2] === 'Caimán'); ok(iC && iC[col('Intentos', 'Estado')] === 'Incompleto' && iC[col('Intentos', '% (solo completo)')] === '' && iC[col('Intentos', 'Omitidas')] === 8 && iC[col('Intentos', 'Cierre')] === 'parcial_voluntario', 'hoja: intento incompleto con 8 omitidas, sin %, cierre parcial');
const e25 = ss.sheets.Encuestas.rows.find((r) => r[4] === 'c2'); ok(e25 && e25[col('Encuestas', 'Omitida')] === 1 && e25[col('Encuestas', 'Acierto')] === '' && e25[col('Encuestas', 'Clase')] === 'conocimiento', 'hoja: la omisión queda Omitida=1 y Acierto vacío (no es error)');
ok(ss.sheets.Actividad.rows.some((r) => r[5] === 'reapertura'), 'hoja: la reapertura queda en Actividad');
ok(post({ clave: 'k1', ava: 'x', eventos: lote3 }).nuevos === 0 && ss.sheets.Intentos.rows.length === 3, 'hoja: reenviar no duplica intentos');
console.log(fallas ? `\n${fallas} FALLAS` : '\nTODO OK (hoja simulada)'); process.exitCode = fallas ? 1 : 0;
