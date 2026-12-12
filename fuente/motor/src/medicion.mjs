// Medición de los instrumentos (saberes previos, prueba final y cualquier encuesta con preguntas calificables).
// Funciones puras: no tocan el DOM ni el almacenamiento, así que se prueban en node sin navegador.
//
// Reglas (versión omision-no-es-error-v1):
//  - Cada ítem es de conocimiento (tiene respuesta correcta), de percepción (likert, escala, sí/no) o de contexto
//    (opción sin respuesta correcta, pregunta abierta). Un ítem puede fijar su clase con `clase`.
//  - Los totales salen del instrumento, no de lo que el estudiante respondió: previstos = ítems de conocimiento.
//  - Una omisión nunca cuenta como respuesta incorrecta. Si falta al menos un ítem de conocimiento, el intento
//    queda «Incompleto» y el porcentaje comparable queda vacío. Los datos crudos se guardan igual.
//  - Las preguntas de percepción y de contexto no cambian el porcentaje de conocimiento.

export const REGLA = 'omision-no-es-error-v1';
export const CLASES = ['conocimiento', 'percepcion', 'contexto'];

export function clase(it) {
  if (it && CLASES.includes(it.clase)) return it.clase;
  if (it && it.tipo === 'opcion' && it.correcta != null && String(it.correcta) !== '') return 'conocimiento';
  if (it && ['likert', 'escala', 'si_no'].includes(it.tipo)) return 'percepcion';
  return 'contexto';
}

export function itemsDe(enc) { return ((enc && enc.items) || []).filter((it) => it && it.texto); }
export function previstos(enc) { return itemsDe(enc).filter((it) => clase(it) === 'conocimiento').length; }
export const esMedible = (enc) => previstos(enc) > 0;

// Huella corta de la forma (ids, tipos, textos, opciones y claves). Cambia si alguien edita el instrumento.
export function versionForma(enc) {
  if (enc && enc.version != null && String(enc.version).trim()) return String(enc.version).trim();
  const s = JSON.stringify(itemsDe(enc).map((it) => [it.id, it.tipo, it.texto, it.opciones || [], it.correcta || '', clase(it)]));
  let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return 'h' + h.toString(16).padStart(8, '0');
}

const respondida = (a) => !!a && a.respuesta != null && String(a.respuesta).trim() !== '';

// ans: { idÍtem: { respuesta, valor } }. Devuelve el resultado del intento.
export function puntuar(enc, ans = {}, forma = '') {
  const items = itemsDe(enc); const cuenta = (cl) => { const l = items.filter((it) => clase(it) === cl); return { previstos: l.length, respondidos: l.filter((it) => respondida(ans[it.id])).length }; };
  const K = items.filter((it) => clase(it) === 'conocimiento');
  const resp = K.filter((it) => respondida(ans[it.id]));
  const correctos = resp.filter((it) => String(ans[it.id].respuesta) === String(it.correcta)).length;
  const prev = K.length, n = resp.length, omit = prev - n;
  const estado = prev === 0 ? 'no_aplica' : omit > 0 ? 'incompleto' : 'completo';
  return {
    forma, version: versionForma(enc), regla: REGLA,
    previstos: prev, respondidos: n, correctos, incorrectos: n - correctos, omitidos: omit,
    cobertura: prev ? Math.round(n / prev * 1000) / 1000 : null,
    estado, pct: estado === 'completo' ? Math.round(correctos * 1000 / prev) / 10 : null,
    percepcion: cuenta('percepcion'), contexto: cuenta('contexto'),
    total: { previstos: items.length, respondidos: items.filter((it) => respondida(ans[it.id])).length },
  };
}

export const ESTADO_TXT = { completo: 'Completo', incompleto: 'Incompleto', no_aplica: 'Sin preguntas calificables', por_recalcular: 'Por recalcular (versión anterior)', sin_intento: 'Sin responder', borrador: 'En curso' };
export function pctTxt(p) { return p == null || p === '' || !isFinite(p) ? '' : Number(p).toFixed(1).replace('.', ',') + ' %'; }
export function coberturaTxt(r) { return r && r.previstos ? `${r.respondidos}/${r.previstos}` : ''; }

// Resumen que se guarda en PROG.enc[forma]. Las versiones anteriores guardaban un texto «aciertos/respondidas»
// que no permite saber cuántas preguntas faltaron: se marca como «por recalcular».
export function resumen(r, extra = {}) {
  return Object.assign({ estado: r.estado, previstos: r.previstos, respondidos: r.respondidos, correctos: r.correctos, omitidos: r.omitidos, pct: r.pct, version: r.version, regla: r.regla }, extra);
}
export function leerResumen(v) {
  if (v == null || v === '') return null;
  if (typeof v === 'string') return { legado: true, txt: v, estado: 'por_recalcular', previstos: null, respondidos: null, correctos: null, omitidos: null, pct: null };
  return v;
}
// Texto corto para el panel y el CSV: «Incompleto · 1/9 respondidas» o «Completo · 5/9 correctas · 55,6 %»
export function resumenTxt(v) {
  const r = leerResumen(v); if (!r) return '';
  if (r.legado) return `${r.txt} (${ESTADO_TXT.por_recalcular})`;
  if (r.estado === 'completo') return `Completo · ${r.correctos}/${r.previstos} correctas · ${pctTxt(r.pct)}`;
  if (r.estado === 'incompleto') return `Incompleto · ${r.respondidos}/${r.previstos} respondidas`;
  return ESTADO_TXT[r.estado] || '';
}
