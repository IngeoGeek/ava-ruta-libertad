// ================== Creador de ambientes gamificados ==================
const $ = (id) => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const clone = (o) => JSON.parse(JSON.stringify(o));
const rid = (p) => p + Math.random().toString(36).slice(2, 7);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
function toast(t, ms = 2200) { const e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => { e.hidden = true; }, ms); }
function descargar(nombre, data, tipo) { const b = data instanceof Blob ? data : new Blob([data], { type: tipo || 'text/plain;charset=utf-8' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombre; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); }
const slug = (s) => String(s || 'ava').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'ava';

const norm = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

// --------- datos embebidos ---------
const MOTOR = $('motor').textContent.split('<%/script').join('</script').split('<%!--').join('<!--');
const PLANTILLA = JSON.parse($('plantilla').textContent);
const CODIGO_GS = $('codigogs').textContent.split('<%/').join('</');
const ENC_KEYS = { previa: 'Saberes previos', entorno: 'Evaluación del ambiente', final: 'Finalización' };
// Color de texto (blanco o tinta oscura) con mejor contraste WCAG sobre un fondo de color.
function tintaSobre(fondo) { const m = /^#?([0-9a-f]{6})$/i.exec(String(fondo || '').trim()); if (!m) return '#FFFFFF'; const n = parseInt(m[1], 16); const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const lum = (x) => 0.2126 * lin((x >> 16) & 255) + 0.7152 * lin((x >> 8) & 255) + 0.0722 * lin(x & 255); const lf = lum(n), lb = 1, lo = lum(0x111536); const cb = (lb + 0.05) / (lf + 0.05), co = (lf + 0.05) / (lo + 0.05); if (Math.max(cb, co) < 4.5 && (lf + 0.05) / 0.05 > Math.max(cb, co)) return '#000000'; return cb >= co ? '#FFFFFF' : '#111536'; }
const TIPOS = {
  encuesta: { n: 'Encuesta', c: '#2F6BFF', d: 'Saberes previos, evaluación del ambiente o finalización.' },
  lectura: { n: 'Lectura', c: '#22A35A', d: 'Texto corto con botón «Escuchar» y preguntas de comprensión por niveles (literal, inferencial y crítico).' },
  carrera: { n: 'Carrera por colores', c: '#FF5FA2', d: 'Preguntas de 4 opciones con tiempo. Se corre esquivando obstáculos, se lee con calma y luego se salta. Quien falla mira una fuente en el Archivo y vuelve.' },
  cestas: { n: 'Cestas', c: '#F97316', d: 'Llevar cada tarjeta a su cesta: sirve para clasificar (causas, tipos, ejemplos).' },
  vf: { n: 'Verdadero o falso', c: '#DB2777', d: 'Afirmaciones rápidas con explicación: sirve para desmontar ideas equivocadas.' },
  parejas: { n: 'Parejas', c: '#0EA5E9', d: 'Unir cada concepto con su pareja, o jugar a la memoria.' },
  completar: { n: 'Completar el texto', c: '#65A30D', d: 'Poner las palabras que faltan en un párrafo.' },
  puente: { n: 'Puente del tiempo', c: '#C08A4E', d: 'Ordenar hechos del más antiguo al más reciente.' },
  museo: { n: 'Museo', c: '#7A1F2B', d: 'Seis salas 3D de la Independencia con realidad aumentada.' },
  cierre: { n: 'Cierre del módulo', c: '#7C3AED', d: 'Cápsula de resumen (video o presentación narrada), ideas clave, repaso de los errores del módulo y una pregunta para pensar.' },
  aventura: { n: 'Aventura de plataformas', c: '#E4572E', d: 'Nivel para correr y saltar donde la regla es la idea: farol (causas), rumores (fuentes), páramo (tiempo), miradas (perspectiva) o torre (cambio). Se editan los textos; el recorrido es fijo.' },
  noticia: { n: 'Noticia (llega el barco)', c: '#1D6F8F', d: 'Un barco trae una noticia en textos cortos y le da al estudiante una misión.' },
  cadena: { n: 'Pista de las causas', c: '#D9622B', d: 'Bloques de causa y consecuencia: el que no encaja se desmorona y aparece una pista.' },
  balsa: { n: 'La balsa de las dos orillas', c: '#0F8B8D', d: 'Clasificar razones de dos miradas, probarlas y escribir una frase de cada una.' },
  lente: { n: 'Antes y después', c: '#5B6EE1', d: 'Comparar una plaza en dos épocas: qué cambió, qué siguió igual y para quién.' },
  cabildo: { n: 'Cabildo individual', c: '#8A3B2E', d: 'Personajes opinan y el estudiante responde con las pruebas de su morral.' },
  vitrina: { n: 'Mi vitrina', c: '#B8860B', d: 'Escoger tres pruebas del morral y responder la gran pregunta por escrito.' },
};
// valores de partida de los retos de la versión 5
const RETOS = {
  aventura: () => { const e = PLANTILLA.modulos.flatMap((m) => m.estaciones).find((x) => x.tipo === 'aventura') || {}; const { id, tipo, titulo, insignia, libre, ...r } = clone(e); return r; },
  noticia: () => ({ textos: [{ quien: 'El mensajero', t: '' }], mision: '', boton: '¡Vamos!' }),
  cadena: () => ({ instruccion: 'Elige el bloque que sigue. Si no encaja, se desmorona.', inicio: '', eslabones: [{ q: '¿Qué pasó por eso?', ok: '', bad: ['', ''], pista: '', ex: '', corto: '' }], final: '' }),
  balsa: () => ({ instruccion: '', pregunta: '¿Quién pudo dar esta razón?', orillas: ['Orilla 1', 'Orilla 2'], cajas: [{ t: '', l: 0, ex: '' }], pruebas: [{ lado: 0, q: '', ok: '', bad: ['', ''], pista: '', ex: '' }], frases: [{ q: '', inicio: '' }] }),
  lente: () => ({ instruccion: 'Mueve la línea blanca para comparar.', epocas: ['Antes', 'Después'], elementos: [{ t: '', antes: '', despues: '', r: 0, quien_ve: 'artesana', ex: '' }] }),
  cabildo: () => ({ instruccion: 'Son personajes inventados.', rondas: [{ pj: 'cabildante', nombre: '', dice: '', ok: ((P.pruebas || [])[0] || {}).id || '', bad: (P.pruebas || []).slice(1, 3).map((x) => x.id), pista: '', ex: '' }] }),
  vitrina: () => ({ inicio: '' }),
};
const MAT_TIPOS = { texto: 'Lectura', linea: 'Línea de tiempo', fuente: 'Fuente primaria', enlace: 'Enlace a una página', video: 'Video (enlace)' };
const NIVELES_LECT = { literal: 'Literal (lo que dice el texto)', inferencial: 'Inferencial (lo que se deduce)', critico: 'Crítico (opinar con argumentos)' };
const MAX_EST = 60;
const ETIQUETAS = ['HECHOS', 'LÍNEA DE TIEMPO', 'PERSONAJES', 'CONCEPTOS', 'RELEVANCIA HISTÓRICA', 'FUENTES COMO EVIDENCIA', 'CAMBIO Y CONTINUIDAD', 'CAUSA → CONSECUENCIA', 'PERSPECTIVA HISTÓRICA', 'DIMENSIÓN ÉTICA', 'OTRAS PERSPECTIVAS', 'FUENTES'];
const SOMBREROS = { ninguno: 'Sin sombrero', vueltiao: 'Sombrero vueltiao (Caribe)', aguadeno: 'Sombrero aguadeño (paisa)', fieltro: 'Sombrero de fieltro (Boyacá)', llanero: 'Sombrero llanero', paja: 'Sombrero de paja', gorro_lana: 'Gorro de lana (páramo)', panoleta: 'Pañoleta', gorra: 'Gorra', boina: 'Boina', casco_minero: 'Casco minero con lámpara', casco_obra: 'Casco de obra', birrete: 'Birrete de grado', copa: 'Sombrero de copa', chaco: 'Chacó militar' };
const PRENDAS = { ninguna: 'Ninguna', poncho: 'Poncho al hombro (paisa)', panuelo: 'Pañuelo rabo de gallo (llanero)', pollera: 'Pollera (falda amplia)', chaleco: 'Chaleco', bata: 'Bata (laboratorio o salud)' };
const RUANAS = { llanera: 'Corta, con ribete', boyacense: 'Boyacense, de lana con franjas' };
const ACCESORIOS = { ninguno: 'Ninguno', mochila: 'Mochila tejida', carriel: 'Carriel', tiple: 'Tiple', maracas: 'Maracas', libro: 'Libro', lupa: 'Lupa', balon: 'Balón', pica: 'Pica de minero', canasta: 'Canasta', pez: 'Pez', bandera: 'Bandera', lanza: 'Lanza' };
const ITEM_TIPOS = { likert: 'Acuerdo (5 caritas)', escala: 'Escala numérica', si_no: 'Sí / No', opcion: 'Opción múltiple', abierta: 'Respuesta abierta' };
const PRESETS = {
  'Independencia': { cielo: '#8FD0FF', agua: '#2F7FD1', principal: '#1E2A78', acento: '#FFC83D', pista1: '#FF5FA2', pista2: '#9B5DE5', plataforma: '#FFC83D', interfaz: '#111536' },
  'Selva': { cielo: '#A7F3D0', agua: '#0F766E', principal: '#14532D', acento: '#FACC15', pista1: '#16A34A', pista2: '#65A30D', plataforma: '#F59E0B', interfaz: '#052E16' },
  'Desierto': { cielo: '#FDE68A', agua: '#0EA5E9', principal: '#7C2D12', acento: '#FB923C', pista1: '#EA580C', pista2: '#D97706', plataforma: '#FCD34D', interfaz: '#431407' },
  'Noche': { cielo: '#312E81', agua: '#1E3A8A', principal: '#0F172A', acento: '#A78BFA', pista1: '#EC4899', pista2: '#6366F1', plataforma: '#C4B5FD', interfaz: '#0B1026' },
  'Mar Caribe': { cielo: '#7DD3FC', agua: '#0284C7', principal: '#075985', acento: '#FDE047', pista1: '#06B6D4', pista2: '#F472B6', plataforma: '#FDE047', interfaz: '#0C2A4A' },
};
const COLOR_N = { cielo: 'Cielo', agua: 'Agua', principal: 'Títulos', acento: 'Acento (botones)', pista1: 'Pista 1', pista2: 'Pista 2', plataforma: 'Plataformas', interfaz: 'Bordes y texto' };

// --------- proyecto ---------
function nuevaEstacion(tipo, enc) {
  const base = { id: rid('e'), tipo, titulo: TIPOS[tipo].n, insignia: '' };
  if (tipo === 'encuesta') { base.encuesta = enc || (() => { const usadas = todas().filter((x) => x.s.tipo === 'encuesta').map((x) => x.s.encuesta); return Object.keys(ENC_KEYS).find((k) => !usadas.includes(k)) || 'entorno'; })(); base.titulo = ENC_KEYS[base.encuesta]; }
  if (tipo === 'lectura') Object.assign(base, { parrafos: [''], preguntas: [{ nivel: 'literal', tag: 'HECHOS', q: '', ok: '', bad: ['', '', ''], ex: '' }] });
  if (tipo === 'carrera') Object.assign(base, { tiempo: 15, preguntas: [{ tag: 'HECHOS', q: '', ok: '', bad: ['', '', ''], ex: '' }], fuentes: [] });
  if (tipo === 'puente') Object.assign(base, { hechos: [{ n: '', f: '' }, { n: '', f: '' }, { n: '', f: '' }] });
  if (tipo === 'cestas') Object.assign(base, { instruccion: '', cestas: [{ nombre: 'Grupo 1', color: '#7DD3FC' }, { nombre: 'Grupo 2', color: '#FDBA74' }], items: [{ t: '', c: 0, ex: '' }] });
  if (tipo === 'parejas') Object.assign(base, { modo: 'unir', pares: [{ a: '', b: '', ex: '' }, { a: '', b: '', ex: '' }] });
  if (tipo === 'vf') Object.assign(base, { tiempo: 15, afirmaciones: [{ t: '', v: true, ex: '' }] });
  if (tipo === 'completar') Object.assign(base, { texto: '', extras: [], ex: '' });
  if (tipo === 'cierre') Object.assign(base, { video: '', diapositivas: [{ titulo: '', texto: '' }], ideas: [{ t: '', d: '' }], pensar: '' });
  if (RETOS[tipo]) Object.assign(base, RETOS[tipo]());
  return base;
}
function moduloNuevo(n, ests) { return { id: rid('m'), titulo: 'Módulo ' + n, objetivo: '', material: [{ tipo: 'texto', titulo: '', texto: '' }], estaciones: ests || [] }; }
function proyectoVacio() {
  const p = clone(PLANTILLA);
  Object.assign(p, { id: 'mi-ava-' + Math.random().toString(36).slice(2, 6), titulo: 'Mi ambiente de aprendizaje', subtitulo: '', etiqueta: '', institucion: '', docente: '', curso: '', revision: 1, registro: { url: '', clave: '' }, solo2D: false, mapa: 'clasico', pruebas: [], granPregunta: '' });
  p.ingreso.codigos = [];
  p.encuestas = { previa: { titulo: 'Saberes previos', intro: 'Cuéntanos qué sabes antes de empezar. No es un examen.', items: [] }, entorno: clone(PLANTILLA.encuestas.entorno), final: { titulo: 'Encuesta de finalización', intro: 'Responde de nuevo para ver cuánto aprendiste.', items: [] } };
  p.modulos = [moduloNuevo(1, [nuevaEstacion('encuesta', 'previa'), nuevaEstacion('lectura'), nuevaEstacion('carrera'), nuevaEstacion('encuesta', 'entorno'), nuevaEstacion('encuesta', 'final')])];
  delete p.estaciones; return p;
}
function normEst(s) {
  if (!s.id) s.id = rid('e'); const T = s.tipo;
  if (T === 'carrera') { s.preguntas = Array.isArray(s.preguntas) ? s.preguntas : []; s.fuentes = Array.isArray(s.fuentes) ? s.fuentes : []; }
  if (T === 'puente') s.hechos = Array.isArray(s.hechos) ? s.hechos : [];
  if (T === 'lectura') { s.parrafos = Array.isArray(s.parrafos) ? s.parrafos : []; if (!Array.isArray(s.preguntas)) s.preguntas = s.pregunta ? [s.pregunta] : []; delete s.pregunta; s.preguntas.forEach((q) => { if (!NIVELES_LECT[q.nivel]) q.nivel = 'literal'; }); }
  if (T === 'cestas') { s.cestas = Array.isArray(s.cestas) && s.cestas.length ? s.cestas : [{ nombre: '', color: '#7DD3FC' }, { nombre: '', color: '#FDBA74' }]; s.items = Array.isArray(s.items) ? s.items : []; }
  if (T === 'parejas') { s.pares = Array.isArray(s.pares) ? s.pares : []; if (s.modo !== 'memoria') s.modo = 'unir'; }
  if (T === 'vf') { s.afirmaciones = Array.isArray(s.afirmaciones) ? s.afirmaciones : []; if (s.tiempo == null) s.tiempo = 15; }
  if (T === 'completar') { s.texto = s.texto || ''; s.extras = Array.isArray(s.extras) ? s.extras : []; }
  if (T === 'cierre') { s.diapositivas = Array.isArray(s.diapositivas) ? s.diapositivas : []; s.ideas = Array.isArray(s.ideas) ? s.ideas : []; s.video = String(s.video || ''); s.pensar = String(s.pensar || ''); }
}
function normalizar(src) {
  src = src || PLANTILLA; let p = Object.assign(clone(PLANTILLA), src);
  if (src.mapa == null) p.mapa = 'clasico'; if (!Array.isArray(src.pruebas)) p.pruebas = []; if (src.granPregunta == null) p.granPregunta = ''; // un proyecto anterior no hereda el mapa ni las pruebas de la Ruta
  p.tema = Object.assign({}, PLANTILLA.tema, p.tema || {}); p.ingreso = Object.assign({}, PLANTILLA.ingreso, p.ingreso || {}); if (!Array.isArray(p.ingreso.codigos)) p.ingreso.codigos = [];
  p.gamificacion = p.gamificacion || clone(PLANTILLA.gamificacion); p.gamificacion.puntos = Object.assign({}, PLANTILLA.gamificacion.puntos, p.gamificacion.puntos || {}); if (!Array.isArray(p.gamificacion.niveles)) p.gamificacion.niveles = clone(PLANTILLA.gamificacion.niveles);
  p.registro = Object.assign({ url: '', clave: '' }, p.registro || {}); p.encuestas = p.encuestas || {};
  if (/^\s*1810\s*[–-]\s*1819\s*$/.test(String(p.subtitulo || ''))) p.subtitulo = 'Independencia de Colombia';
  for (const k of Object.keys(ENC_KEYS)) { p.encuestas[k] = Object.assign({ titulo: ENC_KEYS[k], intro: '', items: [] }, p.encuestas[k] || {}); if (!Array.isArray(p.encuestas[k].items)) p.encuestas[k].items = []; }
  p.personajes = Array.isArray(p.personajes) ? p.personajes : [];
  // versión 1 (sin módulos): toda la ruta pasa a ser un solo módulo
  if (!Array.isArray(src.modulos) || !src.modulos.length) p.modulos = [{ id: 'm1', titulo: '', objetivo: '', material: [], estaciones: Array.isArray(src.estaciones) ? clone(src.estaciones) : [] }];
  delete p.estaciones;
  const mids = new Set();
  p.modulos.forEach((m, k) => { if (!m.id || mids.has(m.id)) m.id = rid('m'); mids.add(m.id); m.titulo = m.titulo || ''; m.objetivo = m.objetivo || ''; m.material = Array.isArray(m.material) ? m.material : []; m.material.forEach((x) => { if (!MAT_TIPOS[x.tipo]) x.tipo = 'texto'; }); m.estaciones = Array.isArray(m.estaciones) ? m.estaciones : []; m.estaciones.forEach(normEst); });
  p.solo2D = !!p.solo2D; p.formato = 'ava-gamificado'; p.version = 2; return p;
}
function todas() { const r = []; let g = 0; P.modulos.forEach((m, mi) => m.estaciones.forEach((s, si) => r.push({ s, mi, si, g: ++g }))); return r; }
function numGlobal(mi, si) { let g = 0; for (let k = 0; k < mi; k++) g += P.modulos[k].estaciones.length; return g + si + 1; }
let P = normalizar(store.get('creador:proyecto', null) || PLANTILLA);
let TAB = store.get('creador:tab', 'guia'), MSEL = 0, SEL = -1, PJSEL = 0, ENCSEL = 'previa';
// Guarda el proyecto en el navegador. Si no cabe (cuota llena), lo dice en la cabecera y deja un aviso fijo.
function avisoGuardado(txt) { let a = $('avisoGuardado'); if (!a) { a = el('div', 'aviso-fijo'); a.id = 'avisoGuardado'; a.setAttribute('role', 'alert'); $('editCol').prepend(a); } a.hidden = !txt; a.textContent = txt || ''; if (txt) { const b = boton('Guardar proyecto ahora', () => guardarArchivo(), 'hb acc'); a.append(' ', b); } }
function guardarLocal() {
  P.revision = (P.revision || 0) + 1; let ok = store.set('creador:proyecto', P);
  if (!ok && store.get('creador:anterior', null)) { try { localStorage.removeItem('creador:anterior'); } catch (e) { } ok = store.set('creador:proyecto', P); if (ok) toast('Se borró la copia del proyecto anterior para hacer espacio.', 3500); }
  const mb = (JSON.stringify(P).length / 1e6).toFixed(1).replace('.', ',');
  $('hProj').textContent = (P.titulo || 'Sin título') + (ok ? ' · guardado en este navegador' : ' · SIN GUARDAR en este navegador');
  avisoGuardado(ok ? '' : `Los últimos cambios no se guardaron en este navegador: el proyecto (${mb} MB, sobre todo por los videos subidos) no cabe. No cierre esta pestaña sin usar «Guardar proyecto», y prefiera enlaces https para los videos.`);
  return ok;
}
let saveT = 0; function cambio(sinVista) { clearTimeout(saveT); saveT = setTimeout(() => { saveT = 0; guardarLocal(); if (!sinVista) refrescarVista(); }, 700); }
function guardarPendiente() { if (saveT) { clearTimeout(saveT); saveT = 0; guardarLocal(); } }
addEventListener('pagehide', guardarPendiente); document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') guardarPendiente(); });
// Antes de reemplazar el proyecto se deja una copia para recuperarlo; si no cabe, se descarga como archivo.
function reemplazarProyecto(nuevo) {
  guardarPendiente(); const actual = JSON.stringify(P);
  if (!store.set('creador:anterior', JSON.parse(actual))) { descargar(slug(P.titulo) + '-copia.proyecto-ava.json', actual, 'application/json'); toast('Se descargó una copia del proyecto anterior, porque no cabía en el navegador.', 4000); }
  P = normalizar(nuevo); MSEL = PJSEL = 0; SEL = -1;
}

// --------- armar el AVA ---------
function configJSON(cfg) { return JSON.stringify(cfg).replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--'); }
function armarAVA(cfg, pwa) {
  let h = MOTOR; const i = h.indexOf('__AVA_CONFIG__'); if (i < 0) throw new Error('Motor dañado');
  h = h.slice(0, i) + configJSON(cfg) + h.slice(i + '__AVA_CONFIG__'.length);
  h = h.replace('__AVA_TITULO__', () => esc(cfg.titulo || 'AVA'));
  if (pwa) h = h.replace('<!--PWA-->', () => pwa);
  return h;
}

// --------- vista previa ---------
let prevURL = null, prevT = 0;
function refrescarVista() {
  clearTimeout(prevT); prevT = setTimeout(() => {
    try { const cfg = clone(P); cfg.registro = { url: '', clave: '' }; const h = armarAVA(cfg); if (prevURL) URL.revokeObjectURL(prevURL); prevURL = URL.createObjectURL(new Blob([h], { type: 'text/html' })); $('prev').src = prevURL; }
    catch (e) { toast('No se pudo armar la vista previa: ' + e.message, 4000); }
  }, 250);
}
$('prevRef').onclick = refrescarVista;
$('prevReset').onclick = () => { try { Object.keys(localStorage).filter((k) => k.startsWith('ava:' + P.id + ':')).forEach((k) => localStorage.removeItem(k)); } catch (e) { } refrescarVista(); toast('Avance de la vista previa reiniciado'); };
$('verBtn').onclick = () => { const prev = document.body.classList.toggle('solo-prev'); document.body.classList.toggle('solo-edit', !prev); $('verBtn').textContent = prev ? 'Volver a editar' : 'Ver el AVA'; if (prev) refrescarVista(); window.scrollTo(0, 0); };

// --------- ayudas de formulario ---------
function campo(lbl, obj, key, opt = {}) {
  const L = el('label', 'f'); L.append(el('span', '', lbl)); let inp;
  if (opt.tipo === 'area') { inp = el('textarea'); inp.value = obj[key] ?? ''; if (opt.filas) inp.rows = opt.filas; }
  else if (opt.tipo === 'select') { inp = el('select'); for (const [v, t] of Object.entries(opt.opciones)) { const o = el('option', '', t); o.value = v; inp.append(o); } inp.value = obj[key] ?? Object.keys(opt.opciones)[0]; }
  else { inp = el('input'); inp.type = opt.tipo || 'text'; inp.value = obj[key] ?? ''; if (opt.min != null) inp.min = opt.min; if (opt.max != null) inp.max = opt.max; if (opt.ph) inp.placeholder = opt.ph; if (opt.max_len) inp.maxLength = opt.max_len; }
  if (opt.ph && inp.placeholder !== undefined) inp.placeholder = opt.ph;
  const upd = () => { let v = inp.value; if (opt.tipo === 'number') v = v === '' ? '' : +v; obj[key] = v; if (opt.on) opt.on(v); if (!opt.local) cambio(opt.sinVista); };
  inp.addEventListener(opt.tipo === 'select' || opt.tipo === 'color' ? 'change' : 'input', upd); if (opt.tipo === 'color') inp.addEventListener('input', upd);
  L.append(inp); if (opt.ayuda) L.append(el('span', 'hint', opt.ayuda)); return L;
}
function check(lbl, obj, key, on, local) { const L = el('label', 'chk'); const i = el('input'); i.type = 'checkbox'; i.checked = !!obj[key]; i.onchange = () => { obj[key] = i.checked; on && on(); if (!local) cambio(); }; L.append(i, el('span', '', lbl)); return L; }
function boton(txt, fn, cls = 'sb') { const b = el('button', cls, txt); b.type = 'button'; b.onclick = fn; return b; }
function card(titulo, hint) { const c = el('div', 'card'); if (titulo) c.append(el('h2', '', titulo)); if (hint) c.append(el('p', 'hint', hint)); return c; }
function mover(arr, i, d) { const j = i + d; if (j < 0 || j >= arr.length) return false; [arr[i], arr[j]] = [arr[j], arr[i]]; return true; }

// --------- pestañas ---------
const TABS = { guia: 'Guía', general: 'General', apariencia: 'Apariencia', personajes: 'Personajes', ruta: 'Módulos y estaciones', encuestas: 'Encuestas', nube: 'Registro y nube', empaquetar: 'Empaquetar' };
function pintarTabs() { const n = $('tabs'); n.innerHTML = ''; for (const [k, t] of Object.entries(TABS)) { const b = boton(t, () => { TAB = k; store.set('creador:tab', k); pintar(); }, k === TAB ? 'on' : ''); n.append(b); } }
function pintar() { pintarTabs(); const p = $('panel'); p.innerHTML = ''; (VIEWS[TAB] || VIEWS.general)(p); $('hProj').textContent = (P.titulo || 'Sin título') + ' · guardado en este navegador'; }

const VIEWS = {};
VIEWS.general = (p) => {
  const c = card('Datos del ambiente', 'Así aparece en la pantalla de entrada del celular.');
  const g = el('div', 'grid');
  g.append(campo('Título', P, 'titulo', { max_len: 60 }), campo('Subtítulo', P, 'subtitulo', { max_len: 60 }), campo('Etiqueta superior', P, 'etiqueta', { ph: 'CIENCIAS SOCIALES · GRADO 8.°', max_len: 60 }),
    campo('Institución', P, 'institucion', { max_len: 80 }), campo('Docente (sale en el certificado)', P, 'docente', { max_len: 80 }), campo('Curso', P, 'curso', { max_len: 20 }));
  c.append(g); p.append(c);
  const c2 = card('Cómo entran los estudiantes', 'Por protección de datos de menores (Ley 1581 de 2012) se usa un código y un seudónimo, no el nombre.');
  const g2 = el('div', 'grid'); g2.append(check('Pedir código del estudiante', P.ingreso, 'pedirCodigo'), campo('Texto del campo código', P.ingreso, 'etiquetaCodigo'), campo('Texto del campo seudónimo', P.ingreso, 'etiquetaSeudonimo'));
  c2.append(g2); const cod = { t: (P.ingreso.codigos || []).join('\n') };
  c2.append(campo('Lista de códigos del curso (uno por línea, opcional)', cod, 't', { tipo: 'area', ayuda: 'Si la llena, solo entran esos códigos. Si la deja vacía, entra cualquier código.', on: (v) => { P.ingreso.codigos = [...new Set(String(v).split(/[\n,;]+/).map((x) => x.trim().toUpperCase()).filter(Boolean))].slice(0, 500); } }));
  c2.append(boton('Generar códigos A01…A40', () => { const n = Math.max(1, Math.min(200, +prompt('¿Cuántos códigos?', '40') || 0)); if (!n) return; P.ingreso.codigos = Array.from({ length: n }, (_, i) => 'A' + String(i + 1).padStart(2, '0')); cambio(); pintar(); }));
  p.append(c2);
  const c3 = card('Ruta, equipos y panel docente');
  const g3 = el('div', 'grid'); g3.append(campo('Orden de las estaciones', P, 'desbloqueo', { tipo: 'select', opciones: { secuencial: 'En orden (se abren una tras otra)', libre: 'Libre (todas abiertas)' } }),
    campo('PIN del panel docente', P, 'pinDocente', { max_len: 12, ayuda: 'Con este PIN la docente ve los ingresos y descarga el registro en el celular.' }),
    campo('Identificador interno', P, 'id', { max_len: 40, ayuda: 'Separa los datos de este ambiente en el celular. Si lo cambia después de usarlo, el avance guardado no se ve.', on: (v) => { P.id = slug(v); } }));
  if (!P.medicion || typeof P.medicion !== 'object') P.medicion = { induccion: '' };
  const gm = el('div', 'grid'); gm.append(campo('Modalidad del ambiente', P, 'modalidad', { tipo: 'select', opciones: { practica: 'Práctica (estudiar y repetir con libertad)', investigacion: 'Investigación (prueba inicial cerrada antes de estudiar)' } }));
  const cm = el('div'); cm.append(gm, el('p', 'hint', 'En Investigación, la primera encuesta con respuestas correctas es la prueba inicial: el estudiante la responde antes de ver los materiales, puede guardarla y seguir después, y si deja preguntas sin responder el resultado queda «Incompleto» (nunca se cuentan como error). Para un nuevo intento, la docente lo autoriza en el panel docente y el primero se conserva.'),
    campo('Instrucción antes de la prueba inicial (opcional)', P.medicion, 'induccion', { tipo: 'area', filas: 3, max_len: 600, ayuda: 'Si la deja vacía se usa un texto neutral: responder sin ayuda, se puede omitir una pregunta y seguir después.' }));
  c3.append(g3, cm, check('Usar juegos sin 3D en todos los equipos', P, 'solo2D'), el('p', 'hint', 'Más liviano para computadores o celulares viejos. Si lo deja apagado, el ambiente usa 3D cuando el equipo puede y cambia solo a 2D cuando no.')); p.append(c3);
  const c4 = card('Puntos y niveles', 'Puntos por acierto y nombres de los niveles. La experiencia (XP) solo sube cuando el estudiante mejora su mejor resultado.');
  const g4 = el('div', 'grid'); const PN = { acierto: 'Acierto en la carrera', rapidez: 'Por segundo sobrante', calabozo: 'Archivo correcto', puente: 'Puente sin caídas', caida: 'Resta por caída', minimoPuente: 'Mínimo del puente', lectura: 'Lectura correcta', encuesta: 'Encuesta respondida', museo: 'Por sala del museo', item: 'Por tarjeta o ítem acertado (juegos nuevos)', racha: 'Bono por racha (desde 3 aciertos seguidos)', minijuego: 'Al terminar un juego nuevo', cierre: 'Al terminar el cierre del módulo' };
  for (const [k, t] of Object.entries(PN)) g4.append(campo(t, P.gamificacion.puntos, k, { tipo: 'number', min: 0, max: 1000 }));
  c4.append(g4, el('h3', '', 'Niveles'));
  const g5 = el('div', 'grid'); P.gamificacion.niveles.forEach((nv, i) => { const r = el('div', 'row'); r.append(campo(`Nivel ${i + 1}`, nv, 'n', { max_len: 20 }), campo('Desde XP', nv, 'xp', { tipo: 'number', min: 0 })); g5.append(r); });
  c4.append(g5, el('p', 'hint', 'XP máxima aproximada de esta ruta: ' + xpMax() + '. Ponga el último nivel por debajo de esa cifra para que se pueda alcanzar.'));
  p.append(c4);
};
function rachaMax(n) { let s = 0; for (let r = 3; r <= n; r++) s += Math.min(5, r - 2); return s; }
function xpMax() {
  const pt = P.gamificacion.puntos; const it = +pt.item || 0, rc = +pt.racha || 0, mj = +pt.minijuego || 0; let s = 0;
  for (const { s: e } of todas()) {
    if (e.tipo === 'encuesta') s += +pt.encuesta || 0;
    if (e.tipo === 'lectura') s += +pt.lectura || 0;
    if (e.tipo === 'carrera') s += Math.min(10, (e.preguntas || []).length) * ((+pt.acierto || 0) + (+pt.rapidez || 0) * (+e.tiempo || 15) * 0.6);
    if (e.tipo === 'puente') s += +pt.puente || 0; if (e.tipo === 'cadena') s += (e.eslabones || []).length * (+pt.acierto || 0) + mj; if (e.tipo === 'cabildo') s += (e.rondas || []).length * (+pt.acierto || 0) + mj; if (e.tipo === 'balsa') s += (e.cajas || []).length * it * 2 + (e.pruebas || []).length * (+pt.acierto || 0) + mj; if (e.tipo === 'lente') s += (e.elementos || []).length * it * 3 + mj; if (e.tipo === 'vitrina') s += (+pt.acierto || 0) + mj; if (e.tipo === 'aventura') s += 5 * (+pt.acierto || 0); if (e.tipo === 'noticia') s += +pt.noticia || 0;
    if (e.tipo === 'museo') s += (+pt.museo || 0) * 6;
    if (e.tipo === 'cierre') s += (+pt.cierre || 0) + it * 1.5 + Math.min(6, (e.ideas || []).filter((x) => x.t).length) * it / 2 + (e.pensar ? it * 2 : 0) + 3 * it;
    const n = e.tipo === 'cestas' ? Math.min(24, (e.items || []).filter((x) => x.t).length) : e.tipo === 'parejas' ? Math.min(8, (e.pares || []).filter((x) => x.a && x.b).length) : e.tipo === 'vf' ? Math.min(15, (e.afirmaciones || []).filter((x) => x.t).length) : e.tipo === 'completar' ? huecos(e.texto).length : 0;
    if (n) s += n * it + rachaMax(n) * rc + mj + (e.tipo === 'vf' ? n * (+e.tiempo || 15) * 2 * 0.5 : 0);
  }
  return Math.round(s);
}

VIEWS.apariencia = (p) => {
  const c = card('Colores del mundo', 'Elija un estilo listo o cambie cada color. La vista previa se actualiza sola.');
  const pr = el('div', 'presets'); for (const [n, t] of Object.entries(PRESETS)) { const b = boton(n, () => { Object.assign(P.tema, t); cambio(); pintar(); }, ''); b.style.background = t.principal; pr.append(b); }
  c.append(pr, el('h3', '', 'Colores')); const g = el('div', 'grid'); for (const [k, t] of Object.entries(COLOR_N)) g.append(campo(t, P.tema, k, { tipo: 'color' })); c.append(g); p.append(c);
};

// --------- personajes (vista 2D del cabezón) ---------
const HAT_SVG = {
  vueltiao: (c) => `<ellipse cx="60" cy="33" rx="54" ry="10" fill="${c || '#F1E9D2'}" stroke="#111536" stroke-width="3"/><ellipse cx="60" cy="33" rx="42" ry="7" fill="none" stroke="#111536" stroke-width="3"/><path d="M39 33 L42 4 H78 L81 33 Z" fill="${c || '#F1E9D2'}" stroke="#111536" stroke-width="3"/><path d="M41 13 H79 M40 23 H80" stroke="#111536" stroke-width="4"/>`,
  aguadeno: (c) => `<ellipse cx="60" cy="33" rx="50" ry="9" fill="${c || '#F8FAFC'}" stroke="#111536" stroke-width="3"/><path d="M39 33 L41 4 Q60 -1 79 4 L81 33 Z" fill="${c || '#F8FAFC'}" stroke="#111536" stroke-width="3"/><rect x="40" y="22" width="40" height="8" fill="#111536"/>`,
  fieltro: (c) => `<ellipse cx="60" cy="32" rx="42" ry="7" fill="${c || '#3F2A1D'}" stroke="#111536" stroke-width="3"/><path d="M40 32 Q40 6 60 6 Q80 6 80 32 Z" fill="${c || '#3F2A1D'}" stroke="#111536" stroke-width="3"/><rect x="40" y="25" width="40" height="4" fill="#111536"/>`,
  gorro_lana: (c) => `<path d="M20 50 Q20 8 60 8 Q100 8 100 50 Z" fill="${c || '#B91C1C'}" stroke="#111536" stroke-width="3"/><rect x="20" y="40" width="80" height="11" rx="4" fill="#F8FAFC" stroke="#111536" stroke-width="2"/><path d="M30 26 H90" stroke="#F8FAFC" stroke-width="4"/><circle cx="60" cy="6" r="9" fill="#F8FAFC" stroke="#111536" stroke-width="2"/>`,
  boina: (c) => `<ellipse cx="62" cy="24" rx="44" ry="13" fill="${c || '#1F2937'}" stroke="#111536" stroke-width="3"/><rect x="60" y="6" width="4" height="7" fill="${c || '#1F2937'}"/>`,
  casco_minero: (c) => `<path d="M18 50 Q18 8 60 8 Q102 8 102 50 Z" fill="${c || '#FACC15'}" stroke="#111536" stroke-width="3"/><path d="M12 50 H108" stroke="#111536" stroke-width="5" stroke-linecap="round"/><rect x="50" y="20" width="20" height="16" rx="4" fill="#374151" stroke="#111536" stroke-width="2"/><circle cx="60" cy="28" r="6" fill="#FEF08A"/>`,
  casco_obra: (c) => `<path d="M18 50 Q18 8 60 8 Q102 8 102 50 Z" fill="${c || '#F97316'}" stroke="#111536" stroke-width="3"/><path d="M60 9 V48" stroke="#111536" stroke-width="3"/><path d="M12 50 H108" stroke="#111536" stroke-width="5" stroke-linecap="round"/>`,
  birrete: (c) => `<path d="M34 38 Q34 22 60 22 Q86 22 86 38 Z" fill="${c || '#111536'}"/><path d="M12 18 L60 6 L108 18 L60 30 Z" fill="${c || '#111536'}" stroke="#111536" stroke-width="2"/><path d="M60 18 L98 22 L98 40" stroke="#FACC15" stroke-width="3" fill="none"/>`,
  llanero: (c) => `<ellipse cx="60" cy="30" rx="44" ry="7" fill="${c || '#8B5E34'}" stroke="#111536" stroke-width="3"/><path d="M38 30 Q40 8 60 8 Q80 8 82 30 Z" fill="${c || '#8B5E34'}" stroke="#111536" stroke-width="3"/><rect x="38" y="22" width="44" height="6" fill="#111536"/>`,
  chaco: (c) => `<rect x="38" y="2" width="44" height="30" rx="4" fill="${c || '#111536'}" stroke="#111536" stroke-width="3"/><circle cx="60" cy="4" r="6" fill="#E11D48" stroke="#111536" stroke-width="2"/><path d="M36 32 H84 L80 38 H40 Z" fill="${c || '#111536'}"/>`,
  paja: (c) => `<ellipse cx="60" cy="30" rx="46" ry="7" fill="${c || '#E8D29A'}" stroke="#111536" stroke-width="3"/><path d="M37 30 Q37 8 60 8 Q83 8 83 30 Z" fill="${c || '#E8D29A'}" stroke="#111536" stroke-width="3"/><rect x="37" y="23" width="46" height="5" fill="#C2410C"/>`,
  copa: (c) => `<ellipse cx="60" cy="30" rx="32" ry="5" fill="${c || '#3B2416'}" stroke="#111536" stroke-width="3"/><rect x="42" y="-4" width="36" height="34" rx="3" fill="${c || '#3B2416'}" stroke="#111536" stroke-width="3"/><rect x="42" y="22" width="36" height="6" fill="#B91C1C"/>`,
  panoleta: (c) => `<path d="M24 52 Q24 10 60 10 Q96 10 96 52 Q80 30 60 30 Q40 30 24 52 Z" fill="${c || '#F97316'}" stroke="#111536" stroke-width="3"/><circle cx="60" cy="10" r="7" fill="${c || '#F97316'}" stroke="#111536" stroke-width="2"/>`,
  gorra: (c) => `<path d="M26 40 Q26 10 60 10 Q94 10 94 40 Z" fill="${c || '#6B7280'}" stroke="#111536" stroke-width="3"/><path d="M60 38 H100 Q98 46 60 44 Z" fill="${c || '#4B5563'}" stroke="#111536" stroke-width="3"/>`,
};
const ACC_SVG = {
  mochila: '<path d="M40 100 L94 140" stroke="#E11D48" stroke-width="4"/><rect x="88" y="132" width="24" height="26" rx="5" fill="#F59E0B" stroke="#111536" stroke-width="2"/><path d="M88 140 H112 M88 147 H112" stroke="#16A34A" stroke-width="3"/><path d="M88 153 H112" stroke="#2563EB" stroke-width="3"/>',
  carriel: '<path d="M40 100 L94 140" stroke="#5B3A1E" stroke-width="4"/><rect x="88" y="134" width="24" height="18" rx="3" fill="#7C4A21" stroke="#111536" stroke-width="2"/><rect x="88" y="134" width="24" height="7" fill="#5B3A1E"/>',
  tiple: '<line x1="22" y1="138" x2="48" y2="104" stroke="#6B4F2A" stroke-width="5"/><ellipse cx="22" cy="140" rx="12" ry="9" fill="#C08A4E" stroke="#111536" stroke-width="2"/><circle cx="24" cy="138" r="3" fill="#3F2A1D"/>',
  maracas: '<circle cx="24" cy="128" r="8" fill="#EA580C" stroke="#111536" stroke-width="2"/><circle cx="96" cy="128" r="8" fill="#EA580C" stroke="#111536" stroke-width="2"/>',
  lupa: '<line x1="92" y1="140" x2="100" y2="124" stroke="#111536" stroke-width="4"/><circle cx="104" cy="114" r="10" fill="#BFE3FF" stroke="#111536" stroke-width="3"/>',
  balon: '<circle cx="18" cy="136" r="12" fill="#F8FAFC" stroke="#111536" stroke-width="2"/><path d="M18 130 L23 134 L21 140 H15 L13 134 Z" fill="#111536"/>',
  pica: '<line x1="90" y1="140" x2="104" y2="96" stroke="#6B4F2A" stroke-width="5"/><path d="M88 98 Q104 86 120 96 L118 100 Q104 92 90 102 Z" fill="#9CA3AF" stroke="#111536" stroke-width="2"/>',
  lanza: '<line x1="98" y1="160" x2="98" y2="30" stroke="#6B4F2A" stroke-width="5"/><path d="M92 34 L98 14 L104 34 Z" fill="#D1D5DB" stroke="#111536" stroke-width="2"/><rect x="99" y="40" width="12" height="9" fill="#E11D48"/>',
  bandera: (c) => `<line x1="98" y1="160" x2="98" y2="50" stroke="#6B4F2A" stroke-width="4"/><rect x="99" y="50" width="26" height="18" fill="${c}" stroke="#111536" stroke-width="2"/>`,
  libro: '<rect x="12" y="118" width="18" height="24" rx="2" fill="#7C2D12" stroke="#111536" stroke-width="2"/><rect x="15" y="121" width="12" height="18" fill="#F8FAFC"/>',
  canasta: '<path d="M6 128 H34 L30 146 H10 Z" fill="#C08A4E" stroke="#111536" stroke-width="2"/><circle cx="14" cy="126" r="4" fill="#E11D48"/><circle cx="24" cy="125" r="4" fill="#FFC83D"/>',
  pez: '<ellipse cx="18" cy="138" rx="14" ry="7" fill="#60A5FA" stroke="#111536" stroke-width="2"/><path d="M4 138 L-4 132 L-4 144 Z" fill="#60A5FA"/>',
};
function pjSVG(o, acento) {
  const sk = o.piel || '#C68A5E', sh = o.camisa || '#1D4ED8', pa = o.pantalon || '#374151', ha = o.cabello || '#2B1B10', hc = o.colorSombrero || '';
  const hat = HAT_SVG[o.sombrero] ? HAT_SVG[o.sombrero](hc) : '';
  const acc = o.accesorio === 'bandera' ? ACC_SVG.bandera(acento) : (ACC_SVG[o.accesorio] || '');
  const pr = o.colorPrenda || ''; const ruB = o.ruana && o.estiloRuana === 'boyacense';
  const prenda = { poncho: `<path d="M33 96 h17 l2 56 h-17 Z" fill="${pr || '#F8FAFC'}" stroke="#111536" stroke-width="2"/><path d="M35 142 h16 M35 147 h16" stroke="#B91C1C" stroke-width="2"/>`, panuelo: `<path d="M46 96 H74 L60 116 Z" fill="${pr || '#DC2626'}" stroke="#111536" stroke-width="2"/>`, chaleco: `<path d="M38 98 h15 l-2 48 h-13 Z M82 98 h-15 l2 48 h13 Z" fill="${pr || '#7C2D12'}" stroke="#111536" stroke-width="2"/>`, bata: `<path d="M34 96 H86 L90 160 H30 Z" fill="${pr || '#F8FAFC'}" stroke="#111536" stroke-width="3"/><rect x="54" y="98" width="12" height="58" fill="${sh}"/>`, pollera: `<path d="M38 132 H82 L106 166 Q60 178 14 166 Z" fill="${pr || '#DC2626'}" stroke="#111536" stroke-width="3"/><path d="M18 162 Q60 172 102 162" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/>` }[o.prenda] || '';
  return `<svg viewBox="-10 -10 140 190" xmlns="http://www.w3.org/2000/svg">
  <rect x="44" y="140" width="13" height="30" rx="6" fill="${pa}" stroke="#111536" stroke-width="3"/><rect x="63" y="140" width="13" height="30" rx="6" fill="${pa}" stroke="#111536" stroke-width="3"/>
  <rect x="38" y="96" width="44" height="52" rx="14" fill="${sh}" stroke="#111536" stroke-width="3"/>
  ${o.prenda === 'pollera' || o.prenda === 'bata' ? prenda : ''}
  ${o.ruana && !ruB ? `<path d="M34 100 L86 100 L94 138 L26 138 Z" fill="${o.ruana}" stroke="#111536" stroke-width="3"/>` : ''}
  ${ruB ? `<path d="M32 98 L88 98 L100 150 L20 150 Z" fill="${o.ruana}" stroke="#111536" stroke-width="3"/><path d="M24 132 H96 M23 139 H97" stroke="#fff" stroke-width="3" opacity=".55"/>` : ''}
  ${o.prenda && o.prenda !== 'pollera' && o.prenda !== 'bata' ? prenda : ''}
  ${o.correajes ? '<path d="M42 100 L78 144 M78 100 L42 144" stroke="#F8FAFC" stroke-width="5"/>' : ''}
  ${o.delantal ? '<rect x="46" y="112" width="28" height="34" rx="3" fill="#F5F5F4" stroke="#111536" stroke-width="2"/>' : ''}
  ${o.corbatin ? '<path d="M52 98 L60 104 L68 98 L68 110 L60 104 L52 110 Z" fill="#111536"/>' : ''}
  <rect x="24" y="104" width="12" height="30" rx="6" fill="${sh}" stroke="#111536" stroke-width="3"/><rect x="84" y="104" width="12" height="30" rx="6" fill="${sh}" stroke="#111536" stroke-width="3"/>
  <circle cx="30" cy="138" r="7" fill="${sk}" stroke="#111536" stroke-width="2"/><circle cx="90" cy="138" r="7" fill="${sk}" stroke="#111536" stroke-width="2"/>
  <circle cx="60" cy="58" r="40" fill="${sk}" stroke="#111536" stroke-width="3"/>
  <path d="M22 54 Q24 18 60 18 Q96 18 98 54 Q86 34 60 34 Q34 34 22 54 Z" fill="${ha}"/>
  ${o.mono ? `<circle cx="60" cy="16" r="10" fill="${ha}"/>` : ''}
  <ellipse cx="46" cy="62" rx="6" ry="8" fill="#111536"/><ellipse cx="74" cy="62" rx="6" ry="8" fill="#111536"/><circle cx="48" cy="59" r="2.2" fill="#fff"/><circle cx="76" cy="59" r="2.2" fill="#fff"/>
  <ellipse cx="36" cy="76" rx="7" ry="4" fill="#F472B6" opacity=".55"/><ellipse cx="84" cy="76" rx="7" ry="4" fill="#F472B6" opacity=".55"/>
  <path d="M52 80 Q60 87 68 80" stroke="#111536" stroke-width="3" fill="none" stroke-linecap="round"/>
  ${hat}${acc}</svg>`;
}
const PJ_GRUPOS = {
  regiones: { n: 'Regiones de Colombia', l: [
    { nombre: 'Campesino del Caribe', piel: '#8D5A3B', cabello: '#1F140C', camisa: '#F8FAFC', pantalon: '#E5D3B3', sombrero: 'vueltiao', accesorio: 'mochila' },
    { nombre: 'Cumbiambera', piel: '#5A3420', cabello: '#111111', camisa: '#FDE68A', pantalon: '#7C2D12', sombrero: 'ninguno', prenda: 'pollera', colorPrenda: '#DC2626', mono: true, accesorio: 'ninguno' },
    { nombre: 'Campesina boyacense', piel: '#C68A5E', cabello: '#2B1B10', camisa: '#F8FAFC', pantalon: '#1F2937', sombrero: 'fieltro', ruana: '#6B4F3A', estiloRuana: 'boyacense', mono: true, accesorio: 'canasta' },
    { nombre: 'Arriero paisa', piel: '#E7B98F', cabello: '#5B3A1E', camisa: '#F8FAFC', pantalon: '#1F2937', sombrero: 'aguadeno', prenda: 'poncho', accesorio: 'carriel' },
    { nombre: 'Llanero', piel: '#B57A4F', cabello: '#2B1B10', camisa: '#F8FAFC', pantalon: '#E5D3B3', sombrero: 'llanero', prenda: 'panuelo', colorPrenda: '#DC2626', accesorio: 'maracas' },
    { nombre: 'Pescadora del Pacífico', piel: '#4A2C1A', cabello: '#111111', camisa: '#0EA5E9', pantalon: '#F8FAFC', sombrero: 'paja', mono: true, accesorio: 'pez' },
    { nombre: 'Tiplero del altiplano', piel: '#D29A6E', cabello: '#111111', camisa: '#1D4ED8', pantalon: '#374151', sombrero: 'gorro_lana', colorSombrero: '#B91C1C', ruana: '#9CA3AF', estiloRuana: 'boyacense', accesorio: 'tiple' },
    { nombre: 'Minero', piel: '#8D5A3B', cabello: '#1F140C', camisa: '#1E3A8A', pantalon: '#374151', sombrero: 'casco_minero', prenda: 'chaleco', colorPrenda: '#F97316', accesorio: 'pica' } ] },
  escuela: { n: 'Escuela y oficios', l: [
    { nombre: 'Estudiante', piel: '#C68A5E', cabello: '#2B1B10', camisa: '#2563EB', pantalon: '#374151', sombrero: 'gorra', colorSombrero: '#DC2626', accesorio: 'mochila' },
    { nombre: 'Lectora', piel: '#6B4128', cabello: '#111111', camisa: '#9333EA', pantalon: '#1F2937', sombrero: 'ninguno', mono: true, accesorio: 'libro' },
    { nombre: 'Científica', piel: '#E7B98F', cabello: '#7C2D12', camisa: '#0EA5E9', pantalon: '#374151', sombrero: 'ninguno', prenda: 'bata', mono: true, accesorio: 'lupa' },
    { nombre: 'Deportista', piel: '#5A3420', cabello: '#111111', camisa: '#16A34A', pantalon: '#F8FAFC', sombrero: 'ninguno', accesorio: 'balon' },
    { nombre: 'Constructora', piel: '#B57A4F', cabello: '#2B1B10', camisa: '#1D4ED8', pantalon: '#1F2937', sombrero: 'casco_obra', prenda: 'chaleco', colorPrenda: '#F97316', mono: true, accesorio: 'ninguno' },
    { nombre: 'Graduado', piel: '#8D5A3B', cabello: '#111111', camisa: '#111536', pantalon: '#111536', sombrero: 'birrete', accesorio: 'libro' },
    { nombre: 'Músico', piel: '#D29A6E', cabello: '#5B3A1E', camisa: '#FACC15', pantalon: '#374151', sombrero: 'boina', accesorio: 'tiple' },
    { nombre: 'Explorador', piel: '#C68A5E', cabello: '#2B1B10', camisa: '#65A30D', pantalon: '#E5D3B3', sombrero: 'paja', prenda: 'chaleco', colorPrenda: '#7C2D12', accesorio: 'lupa' } ] },
};
function pjNuevo(b) { return Object.assign({ prenda: 'ninguna', accesorio: 'ninguno', sombrero: 'ninguno' }, clone(b), { id: rid('pj') }); }
function pjAzar() {
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const pieles = ['#F1C9A5', '#E7B98F', '#D29A6E', '#C68A5E', '#B57A4F', '#8D5A3B', '#6B4128', '#4A2C1A'], cab = ['#111111', '#2B1B10', '#5B3A1E', '#7C2D12', '#A16207'], ropa = ['#DC2626', '#2563EB', '#16A34A', '#FACC15', '#9333EA', '#0EA5E9', '#F97316', '#F8FAFC', '#111536'];
  const o = { id: rid('pj'), nombre: 'Personaje ' + (P.personajes.length + 1), piel: pick(pieles), cabello: pick(cab), camisa: pick(ropa), pantalon: pick(['#374151', '#1F2937', '#E5D3B3', '#1E3A8A', '#7C2D12']),
    sombrero: pick(Object.keys(SOMBREROS).filter((k) => k !== 'chaco' && k !== 'copa')), accesorio: pick(Object.keys(ACCESORIOS).filter((k) => k !== 'lanza')), prenda: pick(Object.keys(PRENDAS)), colorPrenda: pick(ropa), mono: Math.random() < 0.45 };
  if (Math.random() < 0.25) { o.ruana = pick(['#6B4F3A', '#9CA3AF', '#C81E3A', '#1E3A8A']); o.estiloRuana = pick(['llanera', 'boyacense']); if (o.prenda === 'poncho' || o.prenda === 'bata') o.prenda = 'ninguna'; }
  return o;
}
function galeriaPJ() {
  modal('Galería de personajes', (b, close) => {
    b.append(el('p', 'hint', 'Toque un personaje para agregarlo (máximo 12 en el ambiente). Luego puede editarlo.'));
    for (const gr of Object.values(PJ_GRUPOS)) {
      b.append(el('h3', '', gr.n)); const L = el('div'); L.className = 'pjgal'; L.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(105px,1fr));gap:8px;margin:6px 0 12px';
      gr.l.forEach((x) => { const d = el('div', 'pj'); d.innerHTML = pjSVG(x, P.tema.acento); d.append(el('div', '', x.nombre)); d.onclick = () => { if (P.personajes.length >= 12) { toast('Ya hay 12 personajes: elimine uno primero'); return; } P.personajes.push(pjNuevo(x)); PJSEL = P.personajes.length - 1; cambio(); close(); pintar(); toast('Agregado: ' + x.nombre); }; L.append(d); });
      b.append(L);
    }
    const r = el('div', 'row'); r.append(boton('Cerrar', close, 'hb')); b.append(r);
  });
}
function grupoPJ() {
  modal('Cambiar todo el grupo de personajes', (b, close) => {
    b.append(el('p', 'hint', 'Los personajes actuales se reemplazan por el grupo que elija.'));
    const r = el('div', 'row');
    for (const [k, gr] of Object.entries(PJ_GRUPOS)) r.append(boton(gr.n, () => { P.personajes = gr.l.map(pjNuevo); PJSEL = 0; cambio(); close(); pintar(); }, 'hb'));
    r.append(boton('Independencia (ejemplo)', () => { P.personajes = clone(PLANTILLA.personajes); PJSEL = 0; cambio(); close(); pintar(); }, 'hb'), boton('Seis al azar', () => { P.personajes = []; for (let i = 0; i < 6; i++) P.personajes.push(pjAzar()); PJSEL = 0; cambio(); close(); pintar(); }, 'hb'), boton('Cancelar', close, 'hb'));
    b.append(r);
  });
}
VIEWS.personajes = (p) => {
  const c = card('Personajes', 'Cada estudiante elige uno al entrar. Son cabezones propios del ambiente (hasta 12). En la vista previa se ven en 3D.');
  const list = el('div'); list.id = 'pjList';
  P.personajes.forEach((o, i) => { const b = el('div', 'pj' + (i === PJSEL ? ' on' : '')); b.innerHTML = pjSVG(o, P.tema.acento); b.append(el('div', '', o.nombre || 'Sin nombre')); b.onclick = () => { PJSEL = i; pintar(); }; list.append(b); });
  c.append(list);
  const rowG = el('div', 'row'); rowG.append(boton('+ Elegir de la galería', () => galeriaPJ(), 'sb add'), boton('Personaje al azar', () => { if (P.personajes.length >= 12) { toast('Máximo 12 personajes'); return; } P.personajes.push(pjAzar()); PJSEL = P.personajes.length - 1; cambio(); pintar(); }, 'sb'), boton('Cambiar todo el grupo…', () => grupoPJ(), 'sb'));
  c.append(el('p', 'hint', 'La galería trae personajes de las regiones de Colombia, de la escuela y de oficios. Después puede cambiarles el nombre, los colores, el sombrero, la prenda y el objeto.'), rowG);
  c.append(el('div', 'row'), boton('+ Agregar personaje en blanco', () => { if (P.personajes.length >= 12) { toast('Máximo 12 personajes'); return; } const base = { id: rid('pj'), nombre: 'Nuevo personaje', piel: '#C68A5E', cabello: '#2B1B10', camisa: '#2563EB', pantalon: '#374151', sombrero: 'ninguno', accesorio: 'ninguno', prenda: 'ninguna' }; P.personajes.push(base); PJSEL = P.personajes.length - 1; cambio(); pintar(); }, 'sb add'));
  p.append(c);
  const o = P.personajes[PJSEL]; if (!o) return;
  const c2 = card('Editar: ' + (o.nombre || 'personaje')); const ed = el('div', 'pjed'); const big = el('div', 'big'); big.innerHTML = pjSVG(o, P.tema.acento);
  const redraw = () => { big.innerHTML = pjSVG(o, P.tema.acento); const card0 = $('pjList').children[PJSEL]; if (card0) { card0.innerHTML = pjSVG(o, P.tema.acento); card0.append(el('div', '', o.nombre || 'Sin nombre')); } };
  const g = el('div', 'grid');
  g.append(campo('Nombre (oficio o papel)', o, 'nombre', { max_len: 30, on: redraw }));
  for (const [k, t] of [['piel', 'Piel'], ['cabello', 'Cabello'], ['camisa', 'Camisa'], ['pantalon', 'Pantalón']]) g.append(campo(t, o, k, { tipo: 'color', on: redraw }));
  g.append(campo('Sombrero', o, 'sombrero', { tipo: 'select', opciones: SOMBREROS, on: redraw }));
  const hc = { v: o.colorSombrero || '#8B5E34' }; const hcL = campo('Color del sombrero', hc, 'v', { tipo: 'color', on: (v) => { o.colorSombrero = v; redraw(); } });
  g.append(hcL, campo('Accesorio en la mano', o, 'accesorio', { tipo: 'select', opciones: ACCESORIOS, on: redraw }));
  const ru = { on: !!o.ruana, c: o.ruana || '#C81E3A' };
  g.append(check('Ruana', ru, 'on', () => { o.ruana = ru.on ? ru.c : ''; redraw(); }), campo('Color de la ruana', ru, 'c', { tipo: 'color', on: (v) => { if (ru.on) o.ruana = v; redraw(); } }), campo('Tipo de ruana', o, 'estiloRuana', { tipo: 'select', opciones: RUANAS, on: redraw }));
  const pcol = { v: o.colorPrenda || '#DC2626' };
  g.append(campo('Prenda', o, 'prenda', { tipo: 'select', opciones: PRENDAS, on: redraw }), campo('Color de la prenda', pcol, 'v', { tipo: 'color', on: (v) => { o.colorPrenda = v; redraw(); } }));
  g.append(check('Correajes cruzados', o, 'correajes', redraw), check('Corbatín', o, 'corbatin', redraw), check('Delantal', o, 'delantal', redraw), check('Moño en el pelo', o, 'mono', redraw));
  const acts = el('div', 'row'); acts.append(boton('Usar color de sombrero original', () => { o.colorSombrero = ''; cambio(); pintar(); }), boton('Duplicar', () => { if (P.personajes.length >= 12) return; const d = clone(o); d.id = rid('pj'); d.nombre += ' (copia)'; P.personajes.splice(PJSEL + 1, 0, d); PJSEL++; cambio(); pintar(); }),
    boton('← Mover', () => { if (mover(P.personajes, PJSEL, -1)) { PJSEL--; cambio(); pintar(); } }), boton('Mover →', () => { if (mover(P.personajes, PJSEL, 1)) { PJSEL++; cambio(); pintar(); } }),
    boton('Eliminar', () => { if (P.personajes.length <= 1) { toast('Debe quedar al menos un personaje'); return; } if (!confirm('¿Eliminar este personaje?')) return; P.personajes.splice(PJSEL, 1); PJSEL = Math.max(0, PJSEL - 1); cambio(); pintar(); }, 'sb del'));
  ed.append(big, el('div')); ed.lastChild.append(g, acts); c2.append(ed); p.append(c2);
};

// --------- ventanas y pegar desde Excel ---------
function modal(titulo, build) {
  const bg = el('div', 'modal'); const box = el('div', 'mbox'); const h = el('div', 'mhead'); h.append(el('h2', '', titulo)); const close = () => bg.remove();
  h.append(boton('Cerrar', close)); box.append(h); build(box, close); bg.onclick = (e) => { if (e.target === bg) close(); }; bg.append(box); document.body.append(bg); return close;
}
function filasPegadas(t) { return String(t || '').split(/\r?\n/).filter((l) => l.trim()).map((l) => (l.includes('\t') ? l.split('\t') : l.split(';')).map((x) => x.trim())); }
const CABECERAS = /^(pregunta|tarjeta|elemento|concepto|afirmaci[oó]n|hecho|enunciado|texto|columna)/i;
function pegar(titulo, columnas, ejemplo, aplicar) {
  modal('Pegar desde Excel: ' + titulo, (b, close) => {
    b.append(el('p', 'hint', 'Seleccione las filas en Excel o en Hojas de cálculo de Google, cópielas y péguelas aquí. Una fila por elemento, con las columnas en este orden:'));
    const ol = el('ol', 'steps'); columnas.forEach((cn) => ol.append(el('li', '', cn))); b.append(ol);
    b.append(el('p', 'hint', 'Si lo escribe a mano, separe las columnas con punto y coma. Ejemplo: ' + ejemplo));
    const ta = el('textarea'); ta.rows = 8; ta.className = 'pega'; const info = el('p', 'hint', ''); const rep = { on: false };
    ta.oninput = () => { const f = filasPegadas(ta.value); info.textContent = f.length ? `${f.length} filas. Primera: ${f[0].join(' | ')}` : ''; };
    b.append(ta, info, check('Reemplazar lo que ya hay (si no, se agrega al final)', rep, 'on', null, true));
    const r = el('div', 'row'); r.append(boton('Importar', () => { let f = filasPegadas(ta.value); if (f.length && CABECERAS.test(f[0][0] || '') && f.length > 1) f = f.slice(1); if (!f.length) { toast('No hay filas para importar'); return; } const n = aplicar(f, rep.on); close(); cambio(); pintar(); toast(`${n} filas importadas`); }, 'hb acc'), boton('Cancelar', close, 'hb'));
    b.append(r); setTimeout(() => ta.focus(), 60);
  });
}
const esVerdad = (x) => /^(v|verdadero|true|s[ií]|1|x)$/i.test(String(x || '').trim());
function agregarLista(arr, nuevos, reemplazar, max) { if (reemplazar) arr.length = 0; let n = 0; for (const x of nuevos) { if (arr.length >= max) { toast(`Se llegó al máximo de ${max}; algunas filas no se agregaron.`, 3500); break; } arr.push(x); n++; } return n; }

// --------- módulos y estaciones ---------
function preguntaEditor(q, titulo, opt = {}) {
  const box = el('div', 'item'); const ih = el('div', 'ih'); ih.append(el('b', '', titulo)); if (opt.acciones) opt.acciones.forEach((b) => ih.append(b)); box.append(ih);
  const g = el('div', 'grid');
  if (!opt.sinTag) { const tg = el('select'); for (const t of ETIQUETAS) { const o = el('option', '', t); o.value = t; tg.append(o); } if (q.tag && !ETIQUETAS.includes(q.tag)) { const o = el('option', '', q.tag); o.value = q.tag; tg.append(o); } tg.value = q.tag || 'HECHOS'; tg.onchange = () => { q.tag = tg.value; cambio(); }; const L = el('label', 'f'); L.append(el('span', '', 'Tipo de pregunta'), tg); g.append(L); }
  if (opt.fuente) g.append(campo('Fuente (nombre del documento)', q, 'src', { max_len: 120 }), campo('Fragmento transcrito (opcional)', q, 'fragmento', { tipo: 'area', filas: 3, ayuda: 'Cópielo tal cual del documento. Si lo deja vacío, el juego muestra «lo agrega la docente».' }));
  box.append(g, campo('Pregunta', q, 'q', { tipo: 'area', filas: 2, max_len: 300 }));
  const g2 = el('div', 'grid'); g2.append(campo('Respuesta correcta', q, 'ok', { max_len: 140 }));
  q.bad = Array.isArray(q.bad) ? q.bad : []; while (q.bad.length < 3) q.bad.push('');
  q.bad.forEach((_, k) => g2.append(campo(`Distractor ${k + 1}${k > 0 ? ' (opcional)' : ''}`, q.bad, k, { max_len: 140 })));
  box.append(g2);
  if (!opt.fuente) box.append(campo('Explicación después de responder (opcional)', q, 'ex', { tipo: 'area', filas: 2, max_len: 400, ayuda: 'Diga en una o dos frases por qué la correcta es la correcta. Es lo que más ayuda a aprender del error.' }));
  box.append(el('p', 'hint', 'En el juego las respuestas se barajan cada vez. Evite que la correcta sea siempre la más larga.'));
  return box;
}
function flecha(txt, fn, off) { const b = boton(txt, fn); b.setAttribute('aria-label', txt === '↑' ? 'Subir' : 'Bajar'); b.title = b.getAttribute('aria-label'); if (off) b.disabled = true; return b; }
function filaAcciones(arr, i, extra) { return [flecha('↑', () => { if (mover(arr, i, -1)) { cambio(); pintar(); } }, i === 0), flecha('↓', () => { if (mover(arr, i, 1)) { cambio(); pintar(); } }, i === arr.length - 1), boton('Eliminar', () => { arr.splice(i, 1); if (extra) extra(); cambio(); pintar(); }, 'sb del')]; }
function itemBox(titulo, acciones) { const it = el('div', 'item'); const ih = el('div', 'ih'); ih.append(el('b', '', titulo)); acciones.forEach((b) => ih.append(b)); it.append(ih); return it; }
function agregarEstacion(tipo) {
  if (todas().length >= MAX_EST) { toast(`Máximo ${MAX_EST} estaciones en total`); return; }
  const m = P.modulos[MSEL]; const pos = SEL < 0 ? m.estaciones.length : SEL + 1; m.estaciones.splice(pos, 0, nuevaEstacion(tipo)); SEL = pos; cambio(); pintar();
}
function moverEstacion(mi, si, d) {
  const m = P.modulos[mi]; const j = si + d;
  if (j >= 0 && j < m.estaciones.length) { mover(m.estaciones, si, d); MSEL = mi; SEL = j; }
  else { const mj = mi + d; if (mj < 0 || mj >= P.modulos.length) return; const [s] = m.estaciones.splice(si, 1); const dest = P.modulos[mj].estaciones; if (d < 0) { dest.push(s); SEL = dest.length - 1; } else { dest.unshift(s); SEL = 0; } MSEL = mj; }
  cambio(); pintar();
}
VIEWS.ruta = (p) => {
  if (!P.modulos[MSEL]) { MSEL = 0; SEL = -1; }
  const c = card('Módulos y estaciones', 'El ambiente se organiza en módulos (unidades, niveles o temas). Cada módulo tiene un objetivo, material para estudiar y sus estaciones de juego. El estudiante los recorre en orden. Toque un módulo o una estación para editarlo.');
  P.modulos.forEach((m, mi) => {
    const box = el('div', 'mod'); const h = el('div', 'mh' + (mi === MSEL && SEL < 0 ? ' on' : ''));
    h.append(el('span', 'n', 'M' + (mi + 1)), el('span', 't', m.titulo || '(módulo sin título)'), el('span', 'cnt', `${m.estaciones.length} est. · ${m.material.length} mat.`));
    h.append(flecha('↑', (e) => { e.stopPropagation(); if (mover(P.modulos, mi, -1)) { MSEL = mi - 1; SEL = -1; cambio(); pintar(); } }, mi === 0), flecha('↓', (e) => { e.stopPropagation(); if (mover(P.modulos, mi, 1)) { MSEL = mi + 1; SEL = -1; cambio(); pintar(); } }, mi === P.modulos.length - 1));
    h.onclick = () => { MSEL = mi; SEL = -1; pintar(); }; box.append(h);
    m.estaciones.forEach((s, i) => {
      const r = el('div', 'st' + (mi === MSEL && i === SEL ? ' on' : '')); r.append(el('span', 'n', String(numGlobal(mi, i))));
      const pl = el('span', 'pill', TIPOS[s.tipo] ? TIPOS[s.tipo].n : s.tipo); const fondoPl = (TIPOS[s.tipo] || {}).c || '#888888'; pl.style.background = fondoPl; pl.style.color = tintaSobre(fondoPl); r.append(pl, el('span', 't', s.titulo || '(sin título)'));
      r.append(flecha('↑', (e) => { e.stopPropagation(); moverEstacion(mi, i, -1); }, mi === 0 && i === 0), flecha('↓', (e) => { e.stopPropagation(); moverEstacion(mi, i, 1); }, mi === P.modulos.length - 1 && i === m.estaciones.length - 1));
      r.onclick = () => { MSEL = mi; SEL = i; pintar(); }; box.append(r);
    });
    if (!m.estaciones.length) box.append(el('p', 'hint', 'Este módulo todavía no tiene estaciones.'));
    c.append(box);
  });
  c.append(boton('+ Agregar módulo', () => { if (P.modulos.length >= 10) { toast('Máximo 10 módulos'); return; } P.modulos.splice(MSEL + 1, 0, moduloNuevo(MSEL + 2)); MSEL++; SEL = -1; cambio(); pintar(); }, 'sb add'));
  p.append(c);
  const m = P.modulos[MSEL]; if (!m) return;
  const s = m.estaciones[SEL];
  if (!s) { SEL = -1; editorModulo(p, m); } else editorEstacion(p, m, s);
};
function editorModulo(p, m) {
  const c = card(`Módulo ${MSEL + 1}`, 'El estudiante ve el nombre del módulo en la ruta y abre su material con el botón «Estudiar». Si saca menos de 3 estrellas en un juego, el ambiente le sugiere repasar este material.');
  c.append(campo('Nombre del módulo', m, 'titulo', { max_len: 60, ph: 'Ej.: La Campaña Libertadora de 1819' }), campo('Lo que el estudiante va a aprender (objetivo)', m, 'objetivo', { tipo: 'area', filas: 2, max_len: 300, ph: 'Ej.: Ordenar las batallas de 1819 y explicar por qué Boyacá fue decisiva.' }));
  c.append(el('h3', '', 'Material para estudiar'));
  if (!m.material.length) c.append(el('p', 'hint', 'Sin material, el botón «Estudiar» solo muestra el objetivo.'));
  m.material.forEach((x, i) => {
    const it = itemBox(`${i + 1}. ${MAT_TIPOS[x.tipo] || 'Material'}`, filaAcciones(m.material, i)); const g = el('div', 'grid');
    g.append(campo('Clase', x, 'tipo', { tipo: 'select', opciones: MAT_TIPOS, on: () => pintar() }), campo('Título', x, 'titulo', { max_len: 80 }));
    it.append(g);
    if (x.tipo === 'linea') { x.hitos = Array.isArray(x.hitos) ? x.hitos : []; it.append(campo('Indicación (opcional)', x, 'texto', { max_len: 200, ph: 'Ej.: Toca cada fecha para leer qué pasó.' }));
      x.hitos.forEach((h, k) => { const hb = itemBox(`Hito ${k + 1}`, filaAcciones(x.hitos, k)); const gh = el('div', 'grid'); gh.append(campo('Fecha', h, 'fecha', { max_len: 30, ph: 'Ej.: 20 jul 1810' }), campo('Hecho', h, 'titulo', { max_len: 80 })); hb.append(gh, campo('Qué pasó (opcional)', h, 'texto', { tipo: 'area', filas: 2, max_len: 500 })); it.append(hb); });
      it.append(boton('+ Hito', () => { if (x.hitos.length >= 20) { toast('Máximo 20 hitos'); return; } x.hitos.push({ fecha: '', titulo: '', texto: '' }); cambio(); pintar(); }, 'sb add')); it.append(el('p', 'hint', 'Póngalos de más antiguo a más reciente. Verifique cada fecha.')); c.append(it); return; }
    if (x.tipo === 'fuente') { it.append(campo('Referencia del documento', x, 'referencia', { max_len: 200, ph: 'Ej.: Acta de independencia, 20 de julio de 1810 (archivo y signatura).' }), campo('Fragmento transcrito tal cual', x, 'texto', { tipo: 'area', filas: 5, max_len: 3000, ayuda: 'Cópielo del documento original. Si lo deja vacío, el estudiante verá «lo agrega la docente».' }), campo('Pregunta guía para leer la fuente (opcional)', x, 'guia', { tipo: 'area', filas: 2, max_len: 300 }), campo('Enlace al documento digitalizado (opcional)', x, 'url', { tipo: 'url', ph: 'https://', on: (v) => { x.url = String(v).trim(); } })); c.append(it); return; }
    if (x.tipo !== 'texto') it.append(campo('Dirección (https://…)', x, 'url', { tipo: 'url', ph: 'https://', ayuda: 'Se abre aparte y necesita internet. El resto del ambiente sigue funcionando sin conexión.', on: (v) => { x.url = String(v).trim(); } }));
    it.append(campo(x.tipo === 'texto' ? 'Texto (separe los párrafos con una línea en blanco)' : 'Qué debe mirar o hacer (opcional)', x, 'texto', { tipo: 'area', filas: x.tipo === 'texto' ? 6 : 2, max_len: 3000, ayuda: x.tipo === 'texto' ? 'Tiene botón «Escuchar». Use hechos verificados y frases cortas.' : '' }));
    c.append(it);
  });
  const add = el('div', 'row'); for (const [t, n] of Object.entries(MAT_TIPOS)) add.append(boton('+ ' + n, () => { if (m.material.length >= 12) { toast('Máximo 12 materiales por módulo'); return; } m.material.push(t === 'linea' ? { tipo: t, titulo: '', texto: '', hitos: [{ fecha: '', titulo: '', texto: '' }, { fecha: '', titulo: '', texto: '' }] } : { tipo: t, titulo: '', texto: '', url: '' }); cambio(); pintar(); }, 'sb add'));
  c.append(add); p.append(c);
  const c2 = card('Agregar una estación a este módulo', 'Toque el juego que quiere agregar. Se pone al final del módulo y puede moverlo con las flechas.');
  const gt = el('div', 'tipos'); for (const [t, T] of Object.entries(TIPOS)) { const b = el('button', 'tipo'); b.type = 'button'; b.style.borderLeftColor = T.c; b.append(el('b', '', T.n), el('span', '', T.d)); b.onclick = () => agregarEstacion(t); gt.append(b); }
  c2.append(gt); p.append(c2);
  const c3 = card(); const r = el('div', 'row');
  r.append(boton('Duplicar módulo', () => { if (P.modulos.length >= 10) return; const d = clone(m); d.id = rid('m'); d.titulo += ' (copia)'; d.estaciones.forEach((s) => { s.id = rid('e'); }); P.modulos.splice(MSEL + 1, 0, d); MSEL++; cambio(); pintar(); }),
    boton('Eliminar módulo', () => { if (P.modulos.length <= 1) { toast('Debe quedar al menos un módulo'); return; } if (!confirm(`¿Eliminar el módulo y sus ${m.estaciones.length} estaciones?`)) return; P.modulos.splice(MSEL, 1); MSEL = Math.max(0, MSEL - 1); cambio(); pintar(); }, 'sb del'));
  c3.append(r); p.append(c3);
}
function editorEstacion(p, m, s) {
  const T = TIPOS[s.tipo] || { n: s.tipo, d: '' };
  const c2 = card(`Estación ${numGlobal(MSEL, SEL)}: ${T.n}`, T.d);
  const g = el('div', 'grid'); g.append(campo('Título de la estación', s, 'titulo', { max_len: 60 }), campo('Insignia al terminarla (opcional)', s, 'insignia', { max_len: 40, ph: 'Ej.: Cronista del 20 de julio' }));
  if (P.modulos.length > 1) { const mo = {}; P.modulos.forEach((x, k) => { mo[k] = `Módulo ${k + 1}${x.titulo ? ': ' + x.titulo : ''}`; }); const sel = { v: String(MSEL) }; g.append(campo('Está en el', sel, 'v', { tipo: 'select', opciones: mo, sinVista: true, on: (v) => { const k = +v; if (k === MSEL) return; m.estaciones.splice(SEL, 1); P.modulos[k].estaciones.push(s); MSEL = k; SEL = P.modulos[k].estaciones.length - 1; pintar(); } })); }
  c2.append(g);
  c2.append(check('Práctica libre: no es obligatoria para avanzar', s, 'libre'));
  const ED = EDITORES[s.tipo] || (RETOS[s.tipo] ? editorReto : null); if (ED) ED(c2, s);
  const acts = el('div', 'row'); acts.append(boton('← Volver al módulo', () => { SEL = -1; pintar(); }), boton('Duplicar estación', () => { if (todas().length >= MAX_EST) { toast(`Máximo ${MAX_EST} estaciones`); return; } const d = clone(s); d.id = rid('e'); d.titulo += ' (copia)'; m.estaciones.splice(SEL + 1, 0, d); SEL++; cambio(); pintar(); }), boton('Eliminar estación', () => { if (!confirm('¿Eliminar esta estación?')) return; m.estaciones.splice(SEL, 1); SEL = Math.min(SEL, m.estaciones.length - 1); cambio(); pintar(); }, 'sb del'));
  c2.append(acts); p.append(c2);
}
// editor general de los retos: recorre los datos de la estación y muestra un campo para cada texto
const CAMPO_N = { nivel: 'Nivel (farol, rumores, paramo, miradas o torre)', regla: 'Regla del juego', lenos: 'Leños', dice: 'Lo que dice', falla: 'Aviso cuando la chispa se apaga', exito: 'Aviso al ganar', cierre: 'Lo que pasó en el juego', idea: 'Pregunta después de jugar', docs: 'Documentos', rumores: 'Rumores', doc: 'Código del documento que lo desmiente', puerta: 'Letrero de la puerta', pueblo: 'Frases de la gente', abre: 'Aviso al abrir', companeros: 'Compañeros', n: 'Nombre', pasos: 'Pasos', no: 'Opción falsa', miradas: 'Miradas', muro: 'Letrero del muro', muroTxt: 'Lo que dice ante el muro', fin: 'Lo que dice al final', cofre: 'Prueba del cofre', cofreTxt: 'Texto del cofre', desde: 'Año inicial', personas: 'Personas', leyes: 'Leyes', a: 'Año', entra: 'Aviso de entrada', porque: 'Aviso después de entrar', textos: 'Textos', quien: 'Quién habla', t: 'Texto', mision: 'Misión', boton: 'Texto del botón', instruccion: 'Instrucción', inicio: 'Inicio', eslabones: 'Bloques', q: 'Pregunta', ok: 'Respuesta correcta', bad: 'Respuestas falsas', pista: 'Pista', ex: 'Explicación', corto: 'Nombre corto del bloque', final: 'Frase final', pregunta: 'Pregunta guía', orillas: 'Orillas', cajas: 'Razones', l: 'Orilla (0, 1 o 2 = las dos)', pruebas: 'Pruebas', lado: 'Orilla (0 o 1)', frases: 'Frases para escribir', epocas: 'Épocas', elementos: 'Pistas', antes: 'Antes', despues: 'Después', r: 'Respuesta (0 cambió, 1 siguió igual, 2 solo para algunos)', quien_ve: 'Personaje que se muestra', para: '¿Para quién?', rondas: 'Personas', pj: 'Personaje (cabildante, miliciano, indigena, esclavizada)', nombre: 'Nombre', pide: 'Qué se pide' };
function editorReto(c, o, dentro) {
  if (!dentro && o.tipo === 'cabildo') c.append(el('p', 'hint', 'Las respuestas son códigos de pruebas del morral: ' + ((P.pruebas || []).map((x) => `${x.id} = ${x.t}`).join(' · ') || 'este proyecto no tiene pruebas') + '.'));
  Object.keys(o).forEach((k) => { if (['id', 'tipo', 'titulo', 'insignia', 'libre'].includes(k) && !dentro) return; const v = o[k], n = CAMPO_N[k] || k;
    if (typeof v === 'boolean') c.append(check(k === 'ok' ? 'Es leña buena (causa de antes)' : n, o, k)); else if (typeof v === 'number') c.append(campo(n, o, k, { tipo: 'number', min: 0, max: ['a', 'desde'].includes(k) ? 2100 : 2 }));
    else if (typeof v === 'string') c.append(campo(n, o, k, v.length > 60 || ['t', 'dice', 'mision', 'ex', 'pista', 'q'].includes(k) ? { tipo: 'area', filas: 2, max_len: 600 } : { max_len: 200 }));
    else if (Array.isArray(v) && v.every((x) => typeof x === 'string')) { const tx = { t: v.join('\n') }; c.append(campo(n + ' (una por línea)', tx, 't', { tipo: 'area', filas: Math.max(2, v.length), on: (z) => { o[k] = String(z).split('\n').map((x) => x.trim()).filter(Boolean); } })); }
    else if (Array.isArray(v)) { c.append(el('h3', '', n)); v.forEach((x, i) => { const b = itemBox(`${n} ${i + 1}`, filaAcciones(v, i)); editorReto(b, x, true); c.append(b); }); const mod = v[0] ? JSON.parse(JSON.stringify(v[0], (kk, z) => (typeof z === 'string' ? '' : z))) : null; if (mod) c.append(boton('+ Agregar', () => { v.push(clone(mod)); cambio(); pintar(); }, 'sb add')); }
    else if (v && typeof v === 'object') { const b = itemBox(n, []); editorReto(b, v, true); c.append(b); } });
}
const EDITORES = {};
EDITORES.encuesta = (c2, s) => { c2.append(campo('¿Qué encuesta se responde aquí?', s, 'encuesta', { tipo: 'select', opciones: ENC_KEYS }), el('p', 'hint', 'Las preguntas se editan en la pestaña Encuestas. Cada encuesta se responde una sola vez, para cuidar los datos de la investigación.')); c2.append(boton('Editar esa encuesta', () => { ENCSEL = s.encuesta; TAB = 'encuestas'; pintar(); })); };
EDITORES.lectura = (c2, s) => {
  const tx = { t: (s.parrafos || []).join('\n\n') }; c2.append(campo('Texto (separe las partes con una línea en blanco)', tx, 't', { tipo: 'area', filas: 8, ayuda: 'Cada parte se muestra en una pantalla con botón «Escuchar». Use hechos verificados.', on: (v) => { s.parrafos = String(v).split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean); } }));
  c2.append(el('h3', '', 'Preguntas de comprensión'), el('p', 'hint', 'Se responden al terminar de leer. Conviene una de cada nivel: literal (lo que dice el texto), inferencial (lo que se deduce) y crítico (valorar con argumentos). La hoja resume los aciertos por nivel.'));
  s.preguntas.forEach((q, k) => { const box = preguntaEditor(q, `Pregunta ${k + 1}`, { acciones: filaAcciones(s.preguntas, k) }); box.insertBefore(campo('Nivel de comprensión', q, 'nivel', { tipo: 'select', opciones: NIVELES_LECT }), box.children[1]); c2.append(box); });
  const ad = el('div', 'row'); for (const [nv, tx] of Object.entries(NIVELES_LECT)) ad.append(boton('+ ' + tx.split(' (')[0], () => { if (s.preguntas.length >= 6) { toast('Máximo 6 preguntas por lectura'); return; } s.preguntas.push({ nivel: nv, tag: 'HECHOS', q: '', ok: '', bad: ['', '', ''], ex: '' }); cambio(); pintar(); }, 'sb add'));
  c2.append(ad);
};
EDITORES.carrera = (c2, s) => {
  c2.append(campo('Segundos por pregunta', s, 'tiempo', { tipo: 'number', min: 8, max: 40 }), el('p', 'hint', `Hasta 10 rondas. Hay ${s.preguntas.length}. Quien falla va al Archivo, responde una pregunta sobre una fuente y vuelve: nadie queda eliminado.`));
  s.preguntas.forEach((q, i) => c2.append(preguntaEditor(q, `Ronda ${i + 1}`, { acciones: filaAcciones(s.preguntas, i) })));
  const r = el('div', 'row'); r.append(boton('+ Agregar pregunta', () => { if (s.preguntas.length >= 10) { toast('Máximo 10 rondas'); return; } s.preguntas.push({ tag: 'HECHOS', q: '', ok: '', bad: ['', '', ''], ex: '' }); cambio(); pintar(); }, 'sb add'),
    boton('Pegar desde Excel', () => pegar('preguntas de la carrera', ['Pregunta', 'Respuesta correcta', 'Distractor 1', 'Distractor 2 (opcional)', 'Distractor 3 (opcional)', 'Explicación (opcional)', 'Tipo de pregunta (opcional: HECHOS, CAUSA → CONSECUENCIA…)'], '¿En qué año fue la Batalla de Boyacá?; 1819; 1810; 1815; 1830; Fue el 7 de agosto de 1819.',
      (f, rep) => agregarLista(s.preguntas, f.filter((x) => x[0] && x[1]).map((x) => ({ tag: (x[6] || 'HECHOS').toUpperCase(), q: x[0], ok: x[1], bad: [x[2] || '', x[3] || '', x[4] || ''], ex: x[5] || '' })), rep, 10))));
  c2.append(r, el('h3', '', 'Archivo: preguntas sobre fuentes primarias'));
  if (!s.fuentes.length) c2.append(el('p', 'hint', 'Sin fuentes, quien cae ve la respuesta correcta con su explicación y vuelve a la carrera.'));
  s.fuentes.forEach((q, i) => c2.append(preguntaEditor(q, `Fuente ${i + 1}`, { fuente: true, sinTag: true, acciones: [boton('Eliminar', () => { s.fuentes.splice(i, 1); cambio(); pintar(); }, 'sb del')] })));
  c2.append(boton('+ Agregar fuente', () => { s.fuentes.push({ src: '', fragmento: '', q: '', ok: '', bad: ['', '', ''] }); cambio(); pintar(); }, 'sb add'));
};
EDITORES.puente = (c2, s) => {
  c2.append(el('p', 'hint', 'Escriba los hechos del más antiguo (1) al más reciente. En el juego salen revueltos y sin fechas; la tabla mal puesta se rompe al pisarla. Las fechas se encienden solo en el cruce correcto. Entre 2 y 6 hechos.'));
  s.hechos.forEach((h, i) => { const it = itemBox(`Lugar ${i + 1}`, filaAcciones(s.hechos, i)); const g2 = el('div', 'grid'); g2.append(campo('Hecho (sin la fecha)', h, 'n', { max_len: 40 }), campo('Fecha que se enciende', h, 'f', { max_len: 24, ph: '7 ago 1819' })); it.append(g2); c2.append(it); });
  const r = el('div', 'row'); r.append(boton('+ Agregar hecho', () => { if (s.hechos.length >= 6) { toast('Máximo 6 tablas'); return; } s.hechos.push({ n: '', f: '' }); cambio(); pintar(); }, 'sb add'),
    boton('Pegar desde Excel', () => pegar('hechos del puente', ['Hecho (sin la fecha)', 'Fecha'], 'Batalla de Boyacá; 7 ago 1819', (f, rep) => agregarLista(s.hechos, f.filter((x) => x[0]).map((x) => ({ n: x[0], f: x[1] || '' })), rep, 6))));
  c2.append(r);
};
EDITORES.museo = (c2) => c2.append(el('p', 'hint', 'El museo trae seis salas de la Independencia (Casa del Florero, San Felipe, Pantano de Vargas, Puente de Boyacá y Quinta de San Pedro Alejandrino) con modelos 3D y realidad aumentada. En equipos sin 3D las salas se leen como texto. Se gana leyendo al menos una sala hasta el final. Por ahora sus salas no se editan desde aquí.'));
EDITORES.cestas = (c2, s) => {
  c2.append(campo('Instrucción para el estudiante (opcional)', s, 'instruccion', { max_len: 160, ph: 'Ej.: Lleva cada causa a su cesta: ¿vino de afuera o nació adentro?' }));
  c2.append(el('h3', '', 'Cestas (de 2 a 4)'));
  const renum = (k) => s.items.forEach((it) => { if (+it.c === k) it.c = 0; else if (+it.c > k) it.c = +it.c - 1; });
  s.cestas.forEach((b, k) => { const it = itemBox(`Cesta ${k + 1}`, s.cestas.length > 2 ? [boton('Eliminar', () => { s.cestas.splice(k, 1); renum(k); cambio(); pintar(); }, 'sb del')] : []); const g = el('div', 'grid'); g.append(campo('Nombre', b, 'nombre', { max_len: 40 }), campo('Color', b, 'color', { tipo: 'color' })); it.append(g); c2.append(it); });
  if (s.cestas.length < 4) c2.append(boton('+ Agregar cesta', () => { s.cestas.push({ nombre: 'Grupo ' + (s.cestas.length + 1), color: ['#7DD3FC', '#FDBA74', '#86EFAC', '#F9A8D4'][s.cestas.length] }); cambio(); pintar(); }, 'sb add'));
  c2.append(el('h3', '', `Tarjetas (${s.items.length}; se juegan hasta 24)`));
  const opc = {}; s.cestas.forEach((b, k) => { opc[k] = b.nombre || `Cesta ${k + 1}`; });
  s.items.forEach((x, i) => { const it = itemBox(`Tarjeta ${i + 1}`, filaAcciones(s.items, i)); const g = el('div', 'grid'); const cs = { v: String(x.c ?? 0) }; g.append(campo('Texto de la tarjeta', x, 't', { max_len: 90 }), campo('Va en la cesta', cs, 'v', { tipo: 'select', opciones: opc, on: (v) => { x.c = +v; } })); it.append(g, campo('Explicación si se equivoca (opcional)', x, 'ex', { max_len: 300 })); c2.append(it); });
  const r = el('div', 'row'); r.append(boton('+ Agregar tarjeta', () => { if (s.items.length >= 24) { toast('Máximo 24 tarjetas'); return; } s.items.push({ t: '', c: 0, ex: '' }); cambio(); pintar(); }, 'sb add'),
    boton('Pegar desde Excel', () => pegar('tarjetas de las cestas', ['Texto de la tarjeta', 'Cesta: su número (1 a 4) o su nombre', 'Explicación (opcional)'], 'Napoleón invadió España en 1808; 1; Fue un hecho ocurrido en Europa.', (f, rep) => {
      if (s.cestas.every((b) => !b.nombre || /^Grupo \d+$/.test(b.nombre)) && f.some((x) => x[1] && !/^\d+$/.test(x[1].trim()))) { s.cestas.length = 0; s.items.forEach((x) => { x.c = 0; }); } let sinCesta = 0;
      const filas = f.filter((x) => x[0]).map((x) => { const v = String(x[1] || '1').trim(); let c = /^\d+$/.test(v) ? +v - 1 : s.cestas.findIndex((b) => norm(b.nombre) === norm(v)); if (c < 0 && v && s.cestas.length < 4) { s.cestas.push({ nombre: v, color: ['#7DD3FC', '#FDBA74', '#86EFAC', '#F9A8D4'][s.cestas.length] }); c = s.cestas.length - 1; } if (c < 0 || c >= s.cestas.length) sinCesta++; return { t: x[0], c: Math.max(0, Math.min(s.cestas.length - 1, c)), ex: x[2] || '' }; });
      if (s.cestas.length < 2) s.cestas.push({ nombre: 'Grupo ' + (s.cestas.length + 1), color: '#FDBA74' }); const n = agregarLista(s.items, filas, rep, 24); if (sinCesta) setTimeout(() => toast(`${sinCesta} tarjetas no tenían una cesta válida (máximo 4) y quedaron en la primera: revíselas.`, 4500), 2300); return n; })));
  c2.append(r);
};
EDITORES.parejas = (c2, s) => {
  c2.append(campo('Forma de jugar', s, 'modo', { tipo: 'select', opciones: { unir: 'Unir: dos columnas, tocar una y luego su pareja', memoria: 'Memoria: voltear cartas hasta encontrar las parejas' } }));
  c2.append(el('p', 'hint', `Entre 2 y 8 parejas. Hay ${s.pares.length}. Ejemplos: personaje y hecho, concepto y definición, fecha y acontecimiento.`));
  s.pares.forEach((x, i) => { const it = itemBox(`Pareja ${i + 1}`, filaAcciones(s.pares, i)); const g = el('div', 'grid'); g.append(campo('Lado A', x, 'a', { max_len: 60 }), campo('Lado B', x, 'b', { max_len: 90 })); it.append(g, campo('Explicación (opcional)', x, 'ex', { max_len: 300 })); c2.append(it); });
  const r = el('div', 'row'); r.append(boton('+ Agregar pareja', () => { if (s.pares.length >= 8) { toast('Máximo 8 parejas'); return; } s.pares.push({ a: '', b: '', ex: '' }); cambio(); pintar(); }, 'sb add'),
    boton('Pegar desde Excel', () => pegar('parejas', ['Lado A', 'Lado B', 'Explicación (opcional)'], 'Camilo Torres; Escribió el Memorial de agravios (1809)', (f, rep) => agregarLista(s.pares, f.filter((x) => x[0] && x[1]).map((x) => ({ a: x[0], b: x[1], ex: x[2] || '' })), rep, 8))));
  c2.append(r);
};
EDITORES.cierre = (c2, s) => {
  c2.append(el('p', 'hint', 'Va al final del módulo. Tiene cuatro pasos: la cápsula de resumen, las ideas clave en tarjetas, el repaso (el estudiante vuelve a responder las preguntas que falló en este módulo; si no falló ninguna, recibe un reto de pensamiento histórico) y una pregunta para pensar cuya respuesta llega a su hoja.'));
  c2.append(el('h3', '', '1. Cápsula de resumen'));
  c2.append(campo('Video (enlace https, opcional)', s, 'video', { tipo: 'url', ph: 'https://… archivo .mp4', ayuda: 'Si no hay video, o el celular no tiene internet, se muestra la presentación de abajo, narrada con la voz del celular. Un video de YouTube no se reproduce aquí: use un enlace directo a un .mp4.', on: (v) => { s.video = String(v).trim(); } }));
  if (/^data:/.test(s.video)) c2.append(el('p', 'hint', 'Hay un video pequeño guardado dentro del proyecto.'));
  const sub = el('input'); sub.type = 'file'; sub.accept = 'video/mp4,video/webm'; sub.onchange = () => { const f = sub.files && sub.files[0]; if (!f) return; if (f.size > 1.2e6) { toast('El video pesa más de 1,2 MB. Use un enlace https o comprímalo.', 3500); sub.value = ''; return; } const r = new FileReader(); r.onload = () => { s.video = String(r.result); cambio(); pintar(); toast('Video guardado dentro del proyecto'); }; r.readAsDataURL(f); };
  const lb = el('label', 'f'); lb.append(el('span', '', 'O subir un video corto (máximo 1,2 MB, funciona sin internet)'), sub); c2.append(lb);
  if (s.video) c2.append(boton('Quitar el video', () => { s.video = ''; cambio(); pintar(); }, 'sb del'));
  c2.append(el('p', 'hint', `Presentación: hasta 8 diapositivas. Hay ${s.diapositivas.length}. Una idea por diapositiva, con frases cortas.`));
  s.diapositivas.forEach((d, i) => { const it = itemBox(`Diapositiva ${i + 1}`, filaAcciones(s.diapositivas, i)); it.append(campo('Título', d, 'titulo', { max_len: 60 }), campo('Texto', d, 'texto', { tipo: 'area', filas: 2, max_len: 220 })); c2.append(it); });
  c2.append(boton('+ Agregar diapositiva', () => { if (s.diapositivas.length >= 8) { toast('Máximo 8 diapositivas'); return; } s.diapositivas.push({ titulo: '', texto: '' }); cambio(); pintar(); }, 'sb add'));
  c2.append(el('h3', '', '2. Ideas clave'), el('p', 'hint', `Tarjetas que el estudiante voltea: al frente una palabra (Causa, Cambio, Evidencia…) y atrás la idea. Hasta 6. Hay ${s.ideas.length}.`));
  s.ideas.forEach((x, i) => { const it = itemBox(`Idea ${i + 1}`, filaAcciones(s.ideas, i)); it.append(campo('Frente de la tarjeta', x, 't', { max_len: 40 }), campo('Reverso: la idea', x, 'd', { tipo: 'area', filas: 2, max_len: 200 })); c2.append(it); });
  c2.append(boton('+ Agregar idea', () => { if (s.ideas.length >= 6) { toast('Máximo 6 ideas'); return; } s.ideas.push({ t: '', d: '' }); cambio(); pintar(); }, 'sb add'));
  c2.append(el('h3', '', '3. Pregunta para pensar'), campo('Pregunta abierta (opcional)', s, 'pensar', { tipo: 'area', filas: 2, max_len: 300, ayuda: 'La respuesta llega a la hoja de registro como «reflexión». Conviene que pida opinar con argumentos o ponerse en el lugar de alguien de la época.' }));
};
EDITORES.vf = (c2, s) => {
  c2.append(campo('Segundos por afirmación', s, 'tiempo', { tipo: 'number', min: 5, max: 60 }), el('p', 'hint', `Hasta 15 afirmaciones. Hay ${s.afirmaciones.length}. Mezcle verdaderas y falsas; las falsas funcionan mejor si recogen un error común.`));
  s.afirmaciones.forEach((x, i) => { const it = itemBox(`Afirmación ${i + 1}`, filaAcciones(s.afirmaciones, i)); const vv = { v: x.v === false ? 'f' : 'v' };
    it.append(campo('Afirmación', x, 't', { tipo: 'area', filas: 2, max_len: 220 })); const g = el('div', 'grid'); g.append(campo('Es', vv, 'v', { tipo: 'select', opciones: { v: 'Verdadera', f: 'Falsa' }, on: (v) => { x.v = v === 'v'; } })); it.append(g, campo('Explicación (opcional)', x, 'ex', { max_len: 300, ayuda: 'Si es falsa, diga cuál es el dato correcto.' })); c2.append(it); });
  const r = el('div', 'row'); r.append(boton('+ Agregar afirmación', () => { if (s.afirmaciones.length >= 15) { toast('Máximo 15 afirmaciones'); return; } s.afirmaciones.push({ t: '', v: true, ex: '' }); cambio(); pintar(); }, 'sb add'),
    boton('Pegar desde Excel', () => pegar('afirmaciones', ['Afirmación', 'V o F', 'Explicación (opcional)'], 'La Batalla de Boyacá fue en 1819; V; Fue el 7 de agosto de 1819.', (f, rep) => agregarLista(s.afirmaciones, f.filter((x) => x[0]).map((x) => ({ t: x[0], v: esVerdad(x[1]), ex: x[2] || '' })), rep, 15))));
  c2.append(r);
};
function huecos(t) { return (String(t || '').match(/\[[^\]]+\]/g) || []).map((x) => x.slice(1, -1).trim()); }
EDITORES.completar = (c2, s) => {
  const vista = el('p', 'hint', '');
  const ver = () => { const h = huecos(s.texto); vista.textContent = h.length ? `Espacios: ${h.join(' · ')}` : 'Todavía no hay espacios: ponga entre corchetes las palabras que el estudiante debe completar.'; vista.className = h.length ? 'hint' : 'warn'; };
  c2.append(campo('Texto con espacios', s, 'texto', { tipo: 'area', filas: 5, max_len: 900, ayuda: 'Ponga entre corchetes cada palabra que falta. Ejemplo: El 7 de agosto de [1819] se libró la Batalla de [Boyacá].', on: ver }), vista);
  const ex = { t: (s.extras || []).join(', ') }; c2.append(campo('Palabras de más para despistar (separadas por coma, opcional)', ex, 't', { max_len: 300, on: (v) => { s.extras = String(v).split(',').map((x) => x.trim()).filter(Boolean).slice(0, 8); } }));
  c2.append(campo('Explicación al terminar (opcional)', s, 'ex', { tipo: 'area', filas: 2, max_len: 400 })); ver();
};

// --------- guía para la docente ---------
VIEWS.guia = (p) => {
  const c = card('Cómo crear su ambiente en seis pasos', 'No necesita saber programar. Todo se guarda solo en este navegador mientras trabaja, y la vista previa muestra cómo lo verá el estudiante.');
  const ol = el('ol', 'steps');
  [['General', 'escriba el título, el curso y cómo entran los estudiantes (código y seudónimo).'], ['Apariencia y Personajes', 'elija los colores del mundo y los personajes que los estudiantes pueden escoger.'], ['Módulos y estaciones', 'cree un módulo por tema o nivel; a cada uno póngale un objetivo, material para estudiar y sus juegos.'], ['Encuestas', 'escriba las preguntas de saberes previos, de evaluación del ambiente y de finalización.'], ['Registro y nube', 'conecte, si quiere, una hoja de Google para recibir los ingresos y las respuestas.'], ['Empaquetar', 'revise los avisos y descargue el ambiente: un solo archivo que funciona sin internet en el celular o en cualquier computador.']]
    .forEach(([t, d]) => { const li = el('li'); li.append(el('b', '', t + ': '), document.createTextNode(d)); ol.append(li); });
  c.append(ol, el('p', 'hint', '¿Ya tiene las preguntas en Excel? En cada juego hay un botón «Pegar desde Excel».'));
  c.append(el('div', 'row')); c.lastChild.append(boton('Empezar con el asistente', asistente, 'hb acc'), boton('Ir a Módulos y estaciones', () => { TAB = 'ruta'; store.set('creador:tab', TAB); pintar(); }, 'hb'));
  p.append(c);
  const c2 = card('¿Qué juego usar para qué?');
  const ul = el('ul', 'guia'); for (const [t, T] of Object.entries(TIPOS)) { const li = el('li'); li.append(el('b', '', T.n + ': '), document.createTextNode(T.d)); ul.append(li); }
  c2.append(ul); p.append(c2);
  const c3 = card('Por qué el ambiente funciona así', 'Cada parte del ambiente responde a una idea de la investigación sobre gamificación y aprendizaje en línea.');
  const ul3 = el('ul', 'guia');
  [['Necesidades psicológicas básicas', 'la teoría de la autodeterminación (Ryan y Deci, 2000) plantea que la motivación crece cuando la persona siente autonomía, competencia y relación con otros. Por eso el estudiante elige su personaje y cuándo estudiar, ve su avance en estrellas, niveles e insignias, y al final recibe un certificado.'],
    ['Práctica de recuperación', 'recordar una respuesta afianza más la memoria que volver a leer (Roediger y Butler, 2011; Adesope et al., 2017). Cada juego obliga a recordar, no solo a mirar.'],
    ['Retroalimentación', 'la retroalimentación útil dice dónde está el error y cómo corregirlo (Hattie y Timperley, 2007). Por eso cada pregunta puede llevar una explicación y el juego sugiere repasar el material cuando el resultado es bajo.'],
    ['Flujo', 'el modelo de flujo para juegos educativos (Kiili, 2005) pide metas claras, retroalimentación inmediata y un reto ajustado. Cada módulo declara su objetivo, los juegos responden al instante y los niveles suben poco a poco.'],
    ['Presencia docente', 'el modelo de comunidad de indagación (Garrison et al., 2000) muestra que el diseño y la guía de la docente sostienen el aprendizaje en línea. El material de cada módulo y el panel docente cumplen ese papel.'],
    ['Mecánicas, dinámicas y estéticas', 'el marco MDA (Hunicke et al., 2004) separa las reglas (puntos, tiempo, cestas) de lo que producen al jugar (rachas, repaso) y de la experiencia que buscan (reto, descubrimiento).'],
    ['Evidencia', 'el metaanálisis de Sailer y Homner (2020) encontró efectos positivos de la gamificación en el aprendizaje cognitivo (g = 0,49), motivacional (g = 0,36) y conductual (g = 0,25), mayores cuando hay narrativa y juego con otros.']]
    .forEach(([t, d]) => { const li = el('li'); li.append(el('b', '', t + ': '), document.createTextNode(d)); ul3.append(li); });
  c3.append(ul3); p.append(c3);
  const c4 = card('Consejos para preguntas que enseñan');
  const ul4 = el('ul', 'guia'); ['Una idea por estación y entre 5 y 10 preguntas por juego.', 'Distractores creíbles: errores que los estudiantes de verdad cometen.', 'Que la respuesta correcta no sea siempre la más larga.', 'Una explicación corta en cada pregunta: es lo que convierte el error en aprendizaje.', 'Hechos, fechas y nombres verificados en fuentes confiables.', 'Antes de usarlo con estudiantes, que la licenciada del área revise preguntas y distractores, y que expertos validen los ítems de la evaluación del ambiente.'].forEach((t) => ul4.append(el('li', '', t)));
  c4.append(ul4); p.append(c4);
};
// --------- asistente para un ambiente nuevo ---------
function asistente() {
  modal('Crear un ambiente nuevo', (b, close) => {
    b.append(el('p', 'hint', 'El proyecto actual se reemplaza. Queda una copia que puede recuperar en Empaquetar; para conservarlo aparte, use antes «Guardar proyecto».'));
    const o = { titulo: 'Mi ambiente de aprendizaje', etiqueta: '', docente: '', institucion: '', curso: '', nmod: 3, previa: true, cierre: true, pjs: 'regiones' };
    const J = { lectura: true, carrera: true, cestas: true, vf: true, parejas: false, completar: false, puente: false, cierre: true };
    const g = el('div', 'grid'); g.append(campo('Título', o, 'titulo', { max_len: 60, local: true }), campo('Área y grado', o, 'etiqueta', { max_len: 60, ph: 'CIENCIAS NATURALES · GRADO 6.°', local: true }), campo('Docente', o, 'docente', { max_len: 80, local: true }), campo('Institución', o, 'institucion', { max_len: 80, local: true }), campo('Curso', o, 'curso', { max_len: 20, local: true }), campo('¿Cuántos módulos (temas o niveles)?', o, 'nmod', { tipo: 'number', min: 1, max: 8, local: true }), campo('Personajes', o, 'pjs', { tipo: 'select', opciones: { regiones: 'Regiones de Colombia', escuela: 'Escuela y oficios', independencia: 'Independencia (los del ejemplo)', azar: 'Seis al azar' }, local: true }));
    b.append(g, el('h3', '', 'Juegos en cada módulo'));
    const gj = el('div', 'grid'); for (const t of Object.keys(J)) gj.append(check(TIPOS[t].n, J, t, null, true)); b.append(gj);
    b.append(el('h3', '', 'Encuestas'), check('Saberes previos al inicio', o, 'previa', null, true), check('Evaluación del ambiente y finalización al final', o, 'cierre', null, true));
    const r = el('div', 'row');
    r.append(boton('Crear el ambiente', () => {
      const n = Math.max(1, Math.min(8, Math.round(+o.nmod || 1))); const juegos = Object.keys(J).filter((t) => J[t]);
      const total = n * juegos.length + (o.previa ? 1 : 0) + (o.cierre ? 2 : 0); if (total > MAX_EST) { toast(`Serían ${total} estaciones; el máximo es ${MAX_EST}. Elija menos módulos o juegos.`, 3500); return; }
      const p = proyectoVacio(); Object.assign(p, { titulo: o.titulo || 'Mi ambiente de aprendizaje', etiqueta: o.etiqueta, docente: o.docente, institucion: o.institucion, curso: o.curso }); p.id = slug(p.titulo) + '-' + Math.random().toString(36).slice(2, 6);
      p.personajes = o.pjs === 'independencia' ? clone(PLANTILLA.personajes) : (o.pjs === 'azar' ? Array.from({ length: 6 }, () => pjAzar()) : PJ_GRUPOS[o.pjs].l.map(pjNuevo));
      p.modulos = []; for (let k = 0; k < n; k++) { const e = []; if (k === 0 && o.previa) e.push(nuevaEstacion('encuesta', 'previa')); juegos.forEach((t) => e.push(nuevaEstacion(t))); if (k === n - 1 && o.cierre) e.push(nuevaEstacion('encuesta', 'entorno'), nuevaEstacion('encuesta', 'final')); p.modulos.push(moduloNuevo(k + 1, e)); }
      reemplazarProyecto(p); TAB = 'ruta'; store.set('creador:tab', TAB); guardarLocal(); close(); pintar(); refrescarVista(); toast('Ambiente creado: ahora llene cada módulo');
    }, 'hb acc'), boton('Usar el ejemplo de la Independencia', () => { reemplazarProyecto(PLANTILLA); TAB = 'ruta'; guardarLocal(); close(); pintar(); refrescarVista(); }, 'hb'), boton('Ambiente casi vacío', () => { reemplazarProyecto(proyectoVacio()); TAB = 'general'; guardarLocal(); close(); pintar(); refrescarVista(); }, 'hb'));
    b.append(r);
  });
}

// --------- encuestas ---------
VIEWS.encuestas = (p) => {
  const c = card('Encuestas', 'Tres instrumentos: saberes previos (al inicio), evaluación del ambiente y finalización (al final). Cada respuesta queda en el registro con el código y el seudónimo.');
  const r = el('div', 'row'); for (const [k, t] of Object.entries(ENC_KEYS)) r.append(boton(`${t} (${P.encuestas[k].items.length})`, () => { ENCSEL = k; pintar(); }, 'sb' + (k === ENCSEL ? ' add' : ''))); c.append(r); p.append(c);
  const E = P.encuestas[ENCSEL]; const c2 = card(ENC_KEYS[ENCSEL]);
  const usada = todas().some(({ s }) => s.tipo === 'encuesta' && s.encuesta === ENCSEL); if (!usada) c2.append(el('p', 'warn', 'Ninguna estación usa esta encuesta. Agréguela en Módulos y estaciones.'));
  c2.append(campo('Título', E, 'titulo', { max_len: 60 }), campo('Presentación (se muestra antes de empezar)', E, 'intro', { tipo: 'area', filas: 3, max_len: 500 }));
  if (ENCSEL === 'final') c2.append(boton('Copiar aquí las preguntas de saberes previos con respuesta correcta', () => { const src = P.encuestas.previa.items.filter((it) => it.tipo === 'opcion' && it.correcta); if (!src.length) { toast('Saberes previos no tiene preguntas con respuesta correcta'); return; } const ya = new Set(E.items.map((it) => it.texto)); let n = 0; src.forEach((it) => { if (ya.has(it.texto)) return; const d = clone(it); d.id = rid('c'); E.items.push(d); n++; }); cambio(); pintar(); toast(n + ' preguntas copiadas: así compara antes y después'); }));
  E.items.forEach((it, i) => {
    const box = el('div', 'item'); const ih = el('div', 'ih'); ih.append(el('b', '', `Ítem ${i + 1}`));
    const ts = el('select'); for (const [v, t] of Object.entries(ITEM_TIPOS)) { const o = el('option', '', t); o.value = v; ts.append(o); } ts.value = it.tipo; ts.onchange = () => { it.tipo = ts.value; if (it.tipo === 'opcion' && !Array.isArray(it.opciones)) it.opciones = ['', '']; if (it.tipo === 'escala') { it.min = it.min ?? 1; it.max = it.max ?? 5; } cambio(); pintar(); };
    ih.append(ts, flecha('↑', () => { if (mover(E.items, i, -1)) { cambio(); pintar(); } }, i === 0), flecha('↓', () => { if (mover(E.items, i, 1)) { cambio(); pintar(); } }, i === E.items.length - 1), boton('Eliminar', () => { E.items.splice(i, 1); cambio(); pintar(); }, 'sb del'));
    box.append(ih, campo('Enunciado', it, 'texto', { tipo: 'area', filas: 2, max_len: 300 }));
    if (it.tipo === 'opcion') {
      const op = { t: (it.opciones || []).join('\n') }; box.append(campo('Opciones (una por línea)', op, 't', { tipo: 'area', filas: 4, on: (v) => { it.opciones = String(v).split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 6); if (it.correcta && !it.opciones.includes(it.correcta)) it.correcta = ''; } }));
      const sel = { v: it.correcta || '' }; const opts = { '': 'Ninguna (es de opinión o de contexto)' }; (it.opciones || []).forEach((o) => { opts[o] = o; });
      box.append(campo('Respuesta correcta (para medir conocimiento)', sel, 'v', { tipo: 'select', opciones: opts, on: (v) => { it.correcta = v || undefined; if (!v) delete it.correcta; } }));
      box.append(el('p', 'hint', 'Si marca la correcta, las opciones se barajan y el registro guarda acierto 1 o 0. Al cambiar las opciones, toque otra pestaña y vuelva para elegir la correcta.'));
    }
    if (it.tipo === 'escala') { const g = el('div', 'grid'); it.etiquetas = Array.isArray(it.etiquetas) ? it.etiquetas : ['', '']; g.append(campo('Desde', it, 'min', { tipo: 'number', min: 0, max: 10 }), campo('Hasta', it, 'max', { tipo: 'number', min: 1, max: 10 }), campo('Texto del extremo bajo', it.etiquetas, 0), campo('Texto del extremo alto', it.etiquetas, 1)); box.append(g); }
    c2.append(box);
  });
  const add = el('div', 'row'); add.append(el('span', 'hint', 'Agregar ítem:')); for (const [v, t] of Object.entries(ITEM_TIPOS)) add.append(boton('+ ' + t, () => { const it = { id: rid(ENCSEL[0]), tipo: v, texto: '' }; if (v === 'opcion') it.opciones = ['', '']; if (v === 'escala') Object.assign(it, { min: 1, max: 5, etiquetas: ['Nada', 'Mucho'] }); E.items.push(it); cambio(); pintar(); }, 'sb add'));
  c2.append(add);
  if (ENCSEL === 'entorno') c2.append(el('p', 'hint', 'Los ítems de esta encuesta conviene validarlos con expertos antes de aplicarlos (validez de contenido).'));
  p.append(c2);
};

// --------- registro y nube ---------
function claveNueva() { const a = new Uint8Array(12); (crypto.getRandomValues ? crypto.getRandomValues(a) : a.forEach((_, i) => { a[i] = Math.random() * 256; })); return Array.from(a, (b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join(''); }
function codigoGS() { return CODIGO_GS.replace('__CLAVE__', String(P.registro.clave || '').replace(/[^a-z0-9]/gi, '')); }
VIEWS.nube = (p) => {
  if (!P.registro.clave) { P.registro.clave = claveNueva(); cambio(true); }
  const c = card('Registro de accesos', 'Cada celular guarda quién entra, a qué hora y cuántas veces, y todas las respuestas, aunque no haya internet. Cuando hay señal, los envía a una hoja de Google de la docente, que se descarga como Excel.');
  c.append(el('h3', '', 'Pasos para conectar la hoja (una sola vez)'));
  const ol = el('ol', 'steps'); ['En su Google Drive cree una hoja de cálculo nueva (por ejemplo, «Registro AVA»).', 'En la hoja: Extensiones > Apps Script. Borre lo que haya y pegue el código de abajo (ya trae la clave de este ambiente).', 'Guarde, elija la función prepararHoja y toque Ejecutar. Google pedirá permisos: acéptelos con su cuenta.', 'Implementar > Nueva implementación > Aplicación web. Ejecutar como: «Yo». Quién tiene acceso: «Cualquier persona».', 'Copie la URL que termina en /exec y péguela aquí abajo. Luego toque «Probar conexión».'].forEach((t) => ol.append(el('li', '', t)));
  c.append(ol);
  const pre = el('pre', 'code', codigoGS()); c.append(pre);
  c.append(el('div', 'row')); c.lastChild.append(boton('Copiar código', async () => { try { await navigator.clipboard.writeText(codigoGS()); toast('Código copiado'); } catch (e) { toast('No se pudo copiar: use «Descargar Codigo.gs»'); } }), boton('Descargar Codigo.gs', () => descargar('Codigo.gs', codigoGS())));
  p.append(c);
  const c2 = card('Conexión de este ambiente');
  c2.append(campo('URL de la aplicación web (termina en /exec)', P.registro, 'url', { tipo: 'url', ph: 'https://script.google.com/macros/s/…/exec', sinVista: true, on: (v) => { P.registro.url = String(v).trim(); } }));
  const kr = el('div', 'row'); kr.append(el('span', 'hint', 'Clave del ambiente: '), el('b', '', P.registro.clave), boton('Cambiar clave', () => { if (!confirm('Si cambia la clave debe pegar de nuevo el código en Apps Script y volver a implementar. ¿Seguir?')) return; P.registro.clave = claveNueva(); cambio(true); pintar(); }));
  c2.append(kr);
  const res = el('p', 'hint', '');
  c2.append(el('div', 'row')); c2.lastChild.append(boton('Probar conexión', async () => { const u = P.registro.url; if (!/^https:\/\/script\.google(usercontent)?\.com\//.test(u)) { res.textContent = 'La URL debe empezar por https://script.google.com/'; res.className = 'bad'; return; } res.textContent = 'Probando…'; res.className = 'hint';
    try { const r = await fetch(u + (u.includes('?') ? '&' : '?') + 'clave=' + encodeURIComponent(P.registro.clave || ''), { method: 'GET' }); const j = await r.json(); const okc = j && j.ok && j.clave !== false; res.textContent = !(j && j.ok) ? 'Respondió, pero no como se esperaba. Revise el paso 4.' : j.clave === false ? `La hoja «${j.hoja}» responde, pero su clave no es la de este ambiente: pegue otra vez el código de arriba e implemente una versión nueva.` : `Conectado con la hoja «${j.hoja}»${j.clave === true ? ' y la clave coincide' : ''}.`; res.className = okc ? 'ok' : 'bad'; } catch (e) { res.textContent = 'No respondió. Revise que haya internet, que la implementación sea para «Cualquier persona» y que la URL termine en /exec.'; res.className = 'bad'; } }),
  boton('Enviar un registro de prueba', async () => { const u = P.registro.url; if (!/^https:\/\//.test(u)) { toast('Primero pegue la URL'); return; } const ev = { id: (crypto.randomUUID ? crypto.randomUUID() : rid('p') + Date.now()), ava: P.id, dispositivo: 'creador', codigo: 'PRUEBA', seudonimo: 'Docente', tipo: 'acceso', n_acceso: 1, personaje: 'Prueba', fecha: new Date().toISOString(), fecha_local: new Date().toLocaleDateString('sv'), hora_local: new Date().toTimeString().slice(0, 8) };
    try { await fetch(u, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ava: P.id, titulo: P.titulo, clave: P.registro.clave, eventos: [ev] }) }); res.textContent = 'Enviado. Abra la hoja: en «Accesos» debe aparecer una fila con el código PRUEBA. Puede borrarla después.'; res.className = 'ok'; } catch (e) { res.textContent = 'No se pudo enviar: ' + e.message; res.className = 'bad'; } }));
  c2.append(res, el('p', 'hint', 'Hojas que se crean: Resumen (ingresos por estudiante, por hora y por día, resultados del grupo, comprensión por nivel y minutos de uso por día), Accesos, Progreso (una fila por estudiante con minutos de uso, avance, XP, saberes previos y prueba final), Encuestas, Respuestas y Actividad. Para el Excel: Archivo > Descargar > Microsoft Excel. Sin hoja, el panel docente del celular descarga un CSV.'));
  p.append(c2);
};

// --------- empaquetar ---------
function validar() {
  const err = [], av = [];
  if (!String(P.titulo || '').trim()) err.push('Falta el título del ambiente.');
  if (!P.personajes.length) err.push('Agregue al menos un personaje.');
  const T = todas(); if (!T.length) err.push('El ambiente no tiene estaciones.');
  P.modulos.forEach((m, mi) => { const n = `Módulo ${mi + 1}`; if (!m.estaciones.length) av.push(`${n}: no tiene estaciones${m.material.length ? '; solo se verá su material' : ' y no se mostrará'}.`); if (!String(m.titulo || '').trim() && P.modulos.length > 1) av.push(`${n}: no tiene nombre.`);
    m.material.forEach((x, k) => { if (x.tipo === 'linea' && !(x.hitos || []).filter((h) => h.titulo || h.fecha).length) av.push(`${n}, material ${k + 1}: la línea de tiempo no tiene hitos.`); if (x.tipo === 'fuente' && String(x.url || '').trim() && !/^https?:\/\/\S+$/i.test(String(x.url).trim())) err.push(`${n}, material ${k + 1}: el enlace de la fuente debe empezar por https://`); if ((x.tipo === 'enlace' || x.tipo === 'video') && !/^https?:\/\/\S+$/i.test(String(x.url || '').trim())) err.push(`${n}, material ${k + 1}: la dirección debe empezar por https://`); if (x.tipo === 'texto' && !String(x.texto || '').trim()) av.push(`${n}, material ${k + 1}: la lectura está vacía y no se mostrará.`); }); });
  const ids = new Set(); T.forEach(({ s, g, mi }) => { const n = `Estación ${g} (${(TIPOS[s.tipo] || {}).n || s.tipo}, módulo ${mi + 1})`; if (ids.has(s.id)) s.id = rid('e'); ids.add(s.id);
    if (s.tipo === 'encuesta') { const E = P.encuestas[s.encuesta]; if (!E || !E.items.length) err.push(`${n}: la encuesta «${ENC_KEYS[s.encuesta] || s.encuesta}» no tiene ítems.`); else E.items.forEach((it, k) => { if (!String(it.texto || '').trim()) err.push(`${n}: el ítem ${k + 1} no tiene enunciado.`); if (it.tipo === 'opcion' && (it.opciones || []).length < 2) err.push(`${n}: el ítem ${k + 1} necesita al menos 2 opciones.`); }); }
    if (s.tipo === 'lectura') { if (!(s.parrafos || []).length) err.push(`${n}: no tiene texto.`); (s.preguntas || []).forEach((q, k) => { if (!q.q || !q.ok || !(q.bad || []).filter(Boolean).length) err.push(`${n}: la pregunta ${k + 1} necesita enunciado, respuesta correcta y al menos un distractor.`); }); if (!(s.preguntas || []).length) av.push(`${n}: la lectura no tiene preguntas de comprensión.`); }
    if (s.tipo === 'carrera') { const ok = (s.preguntas || []).filter((q) => q.q && q.ok && (q.bad || []).filter(Boolean).length); if (!ok.length) err.push(`${n}: necesita al menos una pregunta completa.`); else if (ok.length < (s.preguntas || []).length) av.push(`${n}: ${(s.preguntas.length - ok.length)} preguntas incompletas no se jugarán.`);
      const sinEx = ok.filter((q) => !String(q.ex || '').trim()).length; if (ok.length && sinEx === ok.length) av.push(`${n}: ninguna pregunta tiene explicación; agregarla ayuda a aprender del error.`);
      (s.preguntas || []).forEach((q, k) => { const bad = (q.bad || []).filter(Boolean); if (q.ok && bad.length && bad.every((b) => q.ok.length > b.length + 15)) av.push(`${n}, ronda ${k + 1}: la correcta es mucho más larga que los distractores.`); });
      (s.fuentes || []).forEach((f, k) => { if (!f.fragmento) av.push(`${n}, fuente ${k + 1}: sin fragmento transcrito (el juego mostrará «lo agrega la docente»).`); }); }
    if (s.tipo === 'puente') { const h = (s.hechos || []).filter((x) => x.n); if (h.length < 2) err.push(`${n}: necesita al menos 2 hechos con nombre.`); if (h.some((x) => !x.f)) av.push(`${n}: hay hechos sin fecha.`); }
    if (s.tipo === 'cestas') { const cs = (s.cestas || []).filter((b) => String(b.nombre || '').trim()); if (cs.length < 2) err.push(`${n}: necesita al menos 2 cestas con nombre.`); const its = (s.items || []).filter((x) => String(x.t || '').trim()); if (!its.length) err.push(`${n}: no tiene tarjetas.`); if (its.length > 24) av.push(`${n}: tiene ${its.length} tarjetas y se juegan 24 al azar.`);
      (s.cestas || []).forEach((b, k) => { if (its.length && !its.some((x) => +x.c === k)) av.push(`${n}: la cesta «${b.nombre || k + 1}» no tiene tarjetas.`); }); }
    if (s.tipo === 'parejas') { const pr = (s.pares || []).filter((x) => x.a && x.b); if (pr.length < 2) err.push(`${n}: necesita al menos 2 parejas completas.`); if (pr.length < (s.pares || []).length) av.push(`${n}: hay parejas incompletas que no se jugarán.`); const A = pr.map((x) => norm(x.a)); if (new Set(A).size < A.length) av.push(`${n}: hay dos parejas con el mismo lado A.`); }
    if (s.tipo === 'vf') { const af = (s.afirmaciones || []).filter((x) => String(x.t || '').trim()); if (!af.length) err.push(`${n}: no tiene afirmaciones.`); else if (af.length > 2 && (af.every((x) => x.v !== false) || af.every((x) => x.v === false))) av.push(`${n}: todas las afirmaciones son ${af[0].v === false ? 'falsas' : 'verdaderas'}; conviene mezclarlas.`); }
    if (s.tipo === 'cierre') { if (s.video && !/^(https:\/\/\S+|data:video\/)/i.test(String(s.video).trim())) err.push(`${n}: el video debe ser un enlace que empiece por https://`); if (!s.video && !(s.diapositivas || []).some((d) => d.titulo || d.texto) && !(s.ideas || []).some((x) => x.t) && !s.pensar) av.push(`${n}: el cierre está vacío; solo mostrará el repaso de errores.`); }
    if (s.tipo === 'completar') { const h = huecos(s.texto); if (!h.length) err.push(`${n}: el texto no tiene palabras entre corchetes.`); if (h.length > 10) av.push(`${n}: ${h.length} espacios pueden ser muchos para una sola pantalla.`); } });
  if (P.registro.url && !/^https:\/\/script\.google\.com\/.+\/exec$/.test(P.registro.url)) err.push('La URL de la hoja no parece de Apps Script (debe terminar en /exec).');
  if (!P.registro.url) av.push('Sin hoja en la nube: los registros quedan en cada celular y se descargan en CSV desde el panel docente.');
  if (P.modalidad === 'investigacion' && !T.some(({ s }) => s.tipo === 'encuesta' && (((P.encuestas || {})[s.encuesta] || {}).items || []).some((it) => it && it.tipo === 'opcion' && it.correcta)))
    av.push('Modalidad Investigación sin prueba inicial: ninguna encuesta de la ruta tiene preguntas con respuesta correcta, así que nada se bloquea.');
  const tam = JSON.stringify(P).length; if (tam > 3.5e6) av.push(`El proyecto pesa ${(tam / 1e6).toFixed(1).replace('.', ',')} MB. El navegador guarda hasta unos 5 MB, compartidos con otras páginas del mismo sitio: use enlaces https para los videos y «Guardar proyecto» con frecuencia.`);
  if (!String(P.pinDocente || '').trim()) av.push('El panel docente no tiene PIN: cualquiera podría verlo o borrar los datos del celular.');
  const ul = P.gamificacion.niveles.map((n) => +n.xp || 0); if (Math.max(...ul) > xpMax()) av.push(`El último nivel (${Math.max(...ul)} XP) supera la XP máxima aproximada (${xpMax()}).`);
  return { err, av };
}
async function iconoPNG(size) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size; const g = cv.getContext('2d'); if (!g) return new Uint8Array();
  g.fillStyle = P.tema.principal || '#1E2A78'; g.fillRect(0, 0, size, size); g.fillStyle = P.tema.acento || '#FFC83D'; g.beginPath(); g.arc(size / 2, size / 2, size * 0.36, 0, 7); g.fill();
  g.fillStyle = P.tema.interfaz || '#111536'; g.font = `800 ${Math.round(size * 0.36)}px 'Baloo 2', sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const ini = String(P.titulo || 'AVA').split(/\s+/).filter((w) => w.length > 2).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || 'A'; g.fillText(ini, size / 2, size / 2 + size * 0.02);
  const b = await new Promise((r) => cv.toBlob(r, 'image/png')); return new Uint8Array(await b.arrayBuffer());
}
// ZIP sin compresión (método 0) con CRC32
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u) { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zip(files) {
  const enc = new TextEncoder(); const parts = [], cen = []; let off = 0; const d = new Date(); const dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF, dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF;
  for (const f of files) { const name = enc.encode(f.name); const data = typeof f.data === 'string' ? enc.encode(f.data) : f.data; const crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, dt, true); h.setUint16(12, dd, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
    parts.push(new Uint8Array(h.buffer), name, data);
    const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, dt, true); c.setUint16(14, dd, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, off, true);
    cen.push(new Uint8Array(c.buffer), name); off += 30 + name.length + data.length; }
  const csz = cen.reduce((a, b) => a + b.length, 0); const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csz, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...cen, new Uint8Array(e.buffer)], { type: 'application/zip' });
}
function swJS(ver) { return `const C='ava-${ver}';const F=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>{const y=x.clone();caches.open(C).then(c=>c.put('./index.html',y));return x}).catch(()=>caches.match('./index.html')));return}
e.respondWith(caches.match(r).then(x=>x||fetch(r)))});`; }
const PWA = '<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png"><meta name="apple-mobile-web-app-capable" content="yes"><script>if("serviceWorker" in navigator)addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});</script>';
async function compartirAVA(err, nombre) {
  if (err.length && !confirm('Hay errores sin corregir. ¿Compartir de todos modos?')) return;
  const html = armarAVA(P); const fn = nombre + '.html';
  let f = null; try { f = new File([html], fn, { type: 'text/html' }); } catch (e) { f = null; }
  if (f && navigator.canShare && navigator.canShare({ files: [f] })) {
    try { await navigator.share({ files: [f], title: P.titulo || 'Ambiente de aprendizaje', text: 'Abra este archivo en Chrome del celular. Funciona sin internet.' }); toast('Listo: ambiente compartido.'); return; }
    catch (e) { if (e && e.name === 'AbortError') { toast('Compartir cancelado.'); return; } }
  }
  descargar(fn, html, 'text/html;charset=utf-8');
  modal('El ambiente quedó en Descargas', (b, close) => {
    b.append(el('p', '', `Se guardó como «${fn}». Para hacerlo llegar a los estudiantes:`));
    const ol = document.createElement('ol');
    ['Por WhatsApp: abra el chat del curso, toque el clip 📎, elija «Documento» y busque el archivo en Descargas.', 'Por Bluetooth o cable: envíe el archivo al celular del estudiante.', 'El estudiante lo abre con Chrome. No necesita internet ni instalar nada.'].forEach((t) => ol.append(el('li', '', t)));
    b.append(ol); const r = el('div', 'row'); r.append(boton('Entendido', close, 'hb acc')); b.append(r);
  });
}
VIEWS.empaquetar = (p) => {
  const { err, av } = validar();
  const c = card('Revisión antes de entregar');
  if (!err.length) c.append(el('p', 'ok', '✓ Listo para empaquetar.')); else { c.append(el('p', 'bad', `Hay ${err.length} cosas por corregir:`)); const u = el('ul', 'val'); err.forEach((t) => u.append(el('li', 'bad', t))); c.append(u); }
  if (av.length) { c.append(el('p', 'warn', 'Avisos:')); const u = el('ul', 'val'); av.forEach((t) => u.append(el('li', 'warn', t))); c.append(u); }
  c.append(el('p', 'hint', 'Recuerde: las preguntas y distractores deben revisarse con la licenciada del área antes de usarlos con estudiantes.'));
  const ant = store.get('creador:anterior', null);
  if (ant && ant.modulos) c.append(el('p', 'hint', `Hay una copia del proyecto que se reemplazó por última vez: «${ant.titulo || 'sin título'}».`), boton('Recuperar el proyecto anterior', () => { const act = clone(P); P = normalizar(ant); MSEL = PJSEL = 0; SEL = -1; store.set('creador:anterior', act); guardarLocal(); pintar(); refrescarVista(); toast('Proyecto recuperado. El que tenía abierto quedó como copia.', 3500); }, 'hb'));
  p.append(c);
  const nombre = slug(P.titulo);
  const c1 = card('Compartir con los estudiantes (un solo paso)');
  c1.append(el('p', '', 'Este botón arma el ambiente completo en un solo archivo (juego, personajes, preguntas, encuestas y registro) y abre el menú de compartir del celular para enviarlo por WhatsApp, Bluetooth, correo o Drive. El estudiante lo abre en Chrome y funciona sin internet.'));
  const r1 = el('div', 'row');
  r1.append(boton('📤 Compartir ambiente', () => compartirAVA(err, nombre), 'hb acc'));
  c1.append(r1, el('p', 'hint', 'Si el equipo no permite compartir archivos (por ejemplo, algunos computadores), el archivo se descarga y aquí mismo le decimos cómo enviarlo. Para que se instale como app en los celulares, use el ZIP de abajo y publíquelo en una página web.'));
  p.append(c1);
  const c2 = card('Otras formas de entregar');
  const r = el('div', 'row');
  r.append(boton('Descargar AVA (un solo archivo)', () => { if (err.length && !confirm('Hay errores sin corregir. ¿Descargar de todos modos?')) return; descargar(nombre + '.html', armarAVA(P), 'text/html;charset=utf-8'); toast('Ábralo en Chrome del celular: funciona sin internet.'); }, 'hb acc'),
    boton('Descargar AVA instalable (ZIP)', async () => { if (err.length && !confirm('Hay errores sin corregir. ¿Descargar de todos modos?')) return; const ver = (P.revision || 1) + '-' + Date.now().toString(36);
      const man = { name: P.titulo || 'AVA', short_name: String(P.titulo || 'AVA').slice(0, 12), start_url: './', scope: './', display: 'standalone', orientation: 'any', background_color: P.tema.cielo || '#8FD0FF', theme_color: P.tema.principal || '#1E2A78', icons: [{ src: 'icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }] };
      const leeme = `${P.titulo}\n\nCómo publicarlo para instalarlo en los celulares:\n1. Suba TODO el contenido de esta carpeta (index.html, sw.js, manifest.webmanifest y los íconos) a un sitio web con https, por ejemplo un repositorio público de GitHub con GitHub Pages activado.\n2. Abra la dirección en Chrome del celular con internet, toque el menú ⋮ y luego «Instalar app» o «Agregar a pantalla principal».\n3. Desde ese momento funciona sin internet. Los registros se envían a la hoja cuando vuelve la señal.\n\nSin sitio web: el archivo index.html también se puede pasar por cable, Bluetooth o WhatsApp y abrirse en Chrome (sin instalar).\n`;
      const files = [{ name: 'index.html', data: armarAVA(P, PWA) }, { name: 'sw.js', data: swJS(ver) }, { name: 'manifest.webmanifest', data: JSON.stringify(man, null, 1) }, { name: 'icon-192.png', data: await iconoPNG(192) }, { name: 'icon-512.png', data: await iconoPNG(512) }, { name: 'LEEME.txt', data: leeme }];
      descargar(nombre + '-instalable.zip', zip(files)); }, 'hb'),
    boton('Guardar proyecto (.json)', guardarArchivo, 'hb'));
  c2.append(r, el('p', 'hint', '«Descargar AVA» guarda el mismo archivo que comparte el botón de arriba. El ZIP es para publicarlo en una página (por ejemplo GitHub Pages) e instalarlo como app. Guarde el proyecto para seguir editándolo después o compartirlo con otra docente.'));
  p.append(c2);
};

// --------- archivos del proyecto ---------
function guardarArchivo() { descargar(slug(P.titulo) + '.proyecto-ava.json', JSON.stringify(P, null, 1), 'application/json'); toast('Proyecto guardado en Descargas'); }
$('guardarBtn').onclick = guardarArchivo;
$('abrirBtn').onclick = () => $('abrirFile').click();
$('abrirFile').onchange = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const d = JSON.parse(await f.text()); if (!d || (d.formato && d.formato !== 'ava-gamificado') || !Array.isArray(d.estaciones) && !Array.isArray(d.modulos)) throw new Error('No es un proyecto del creador'); if (!confirm(`Abrir «${d.titulo || f.name}» reemplaza el proyecto actual («${P.titulo || 'sin título'}»). Queda una copia que puede recuperar en Empaquetar. ¿Continuar?`)) return; reemplazarProyecto(d); guardarLocal(); pintar(); refrescarVista(); toast('Proyecto abierto: ' + P.titulo); } catch (err) { toast('No se pudo abrir: ' + err.message, 3500); } };
$('nuevoBtn').onclick = asistente;

pintar(); refrescarVista();
window.__creador = { get P() { return P; }, armarAVA, validar, zip, crc32, pintar, VIEWS, setTab(t) { TAB = t; pintar(); }, normalizar, proyectoVacio, todas, asistente, pegar, filasPegadas, xpMax, setSel(m, e) { MSEL = m; SEL = e; pintar(); } };
