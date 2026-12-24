// Revisa el banco de casos con reglas de calidad. Uso: node validar.mjs   (sale con error si algo falla)
import { HAB, TRAMPAS, FUENTES, PRUEBAS, GLOSARIO } from './base.js';
import { RUTA, DUELOS, TESIS } from './casos.js';
import { BANCO, PRE, POST, RESERVA } from './banco.js';
import { CAPS, SITIOS, MINIS, PROLOGO } from './historia.js';

const errores = [], avisos = [];
const E = (id, m) => errores.push(`${id}: ${m}`);
const A = (id, m) => avisos.push(`${id}: ${m}`);
const palabras = (s) => s.trim().split(/\s+/).length;
const ids = new Set();

function frases(s) { return s.replace(/«|»|¡|¿/g, '').split(/(?<=[.!?…:;])\s+/).filter((x) => x.trim()); }

function caso(q, tipo) {
  if (ids.has(q.id)) E(q.id, 'id repetido'); ids.add(q.id);
  if (!HAB[q.h]) E(q.id, `habilidad desconocida ${q.h}`);
  if (![1, 2, 3].includes(q.d)) E(q.id, 'dificultad fuera de 1 a 3');
  if (!q.p.trim().endsWith('…')) E(q.id, 'el enunciado no queda abierto con «…»');
  if (q.o.length !== 4) E(q.id, `tiene ${q.o.length} opciones`);
  const ok = q.o.filter((o) => o[1] === null);
  if (ok.length !== 1 || q.o[0][1] !== null) E(q.id, 'debe haber una sola correcta y va primero');
  q.o.forEach((o, i) => {
    if (o[1] !== null && !TRAMPAS[o[1]]) E(q.id, `trampa desconocida ${o[1]}`);
    if (tipo !== 'prueba' && !(o[2] && o[2].length > 15)) E(q.id, `opción ${i + 1} sin explicación`);
    if (tipo === 'prueba' && o.length !== 2) E(q.id, `opción ${i + 1} de la prueba no debe llevar explicación`);
    if (palabras(o[0]) > 25) E(q.id, `opción ${i + 1} con ${palabras(o[0])} palabras`);
    if (/[.]$/.test(o[0])) E(q.id, `opción ${i + 1} termina en punto`);
    const ini = o[0].replace(/^«/, '')[0];
    if (ini !== ini.toLowerCase() && !/^«?(Llanos|Santa|Cartagena|Santafé|Boyacá|Morillo|Labatut|María|José|Santiago|Napoleón|Pedro|Mamatoco|Colombia)/.test(o[0])) E(q.id, `opción ${i + 1} empieza en mayúscula`);
  });
  const L = q.o.map((o) => o[0].length), r = Math.max(...L) / Math.min(...L);
  q._r = r; q._larga = L[0] === Math.max(...L) && L.filter((x) => x === L[0]).length === 1;
  q._corta = L[0] === Math.min(...L) && L.filter((x) => x === L[0]).length === 1;
  if (r > 1.45) E(q.id, `longitudes desparejas (${r.toFixed(2)})`);
  if (new Set(q.o.map((o) => o[0].toLowerCase())).size !== 4) E(q.id, 'opciones repetidas');
  if (palabras(q.c) > 78) E(q.id, `caso con ${palabras(q.c)} palabras`);
  if (palabras(q.c) < 24) A(q.id, `caso corto (${palabras(q.c)} palabras)`);
  for (const f of frases(q.c)) if (palabras(f) > 27) A(q.id, `frase larga (${palabras(f)}): ${f.slice(0, 60)}…`);
  const tr = new Set(q.o.slice(1).map((o) => o[1]));
  if (tr.size < 2) A(q.id, `solo ${tr.size} tipo de trampa`);
  if (tipo !== 'prueba') {
    if (!q.rec || !q.pista) E(q.id, 'falta «para recordar» o la pista');
    if (!q.f?.length) E(q.id, 'sin fuente'); else q.f.forEach((k) => FUENTES[k] || E(q.id, `fuente ${k} no existe`));
    (q.pr || []).forEach((k) => PRUEBAS[k] || E(q.id, `prueba ${k} no existe`));
  }
  const todo = [q.c, q.p, q.rec, q.pista, ...q.o.flat()].filter(Boolean).join(' ');
  if (/1810\s*[-–]\s*1819/.test(todo)) E(q.id, 'usa la periodización que el equipo descartó');
  if (/\b(todas las anteriores|ninguna de las anteriores)\b/i.test(todo)) E(q.id, 'opción comodín');
  if (/\bNO\b/.test(q.p)) A(q.id, 'enunciado en negativo');
  if (/  /.test(todo)) E(q.id, 'doble espacio');
}

RUTA.forEach((q) => caso(q, 'ruta')); BANCO.forEach((q) => caso(q, 'banco'));
[...PRE, ...POST, ...RESERVA].forEach((q) => caso(q, 'prueba'));
if (PRE.length !== 5 || POST.length !== 5) E('entrada', 'deben ser cinco preguntas');

for (const q of RUTA.filter((x) => x.par)) { const o = RUTA.find((x) => x.id === q.par); if (!o || o.par !== q.id) E(q.id, 'par contrastado mal enlazado'); }
for (let c = 1; c <= 5; c++) if (RUTA.filter((q) => q.cap === c).length !== 4) E('cap' + c, 'debe tener 4 casos');
for (let c = 1; c <= 5; c++) if (Object.values(PRUEBAS).filter((p) => p.cap === c).length !== 4) E('cap' + c, 'debe tener 4 pruebas');
for (const h of 'CFTPKA') for (const d of [1, 2, 3]) { const n = BANCO.filter((q) => q.h === h && q.d === d).length; if (n !== 2) E('banco', `${h}${d}: ${n} casos`); }
PRE.forEach((a, i) => { const b = POST[i]; if (a.h !== b.h || a.d !== b.d) E(a.id, 'forma paralela distinta'); if (a.o.map((x) => x[1]).join() !== b.o.map((x) => x[1]).join()) A(a.id, 'trampas en distinto orden que ' + b.id); });
for (const u of DUELOS) { if (!u.prs.includes(u.pr)) E(u.id, 'prueba correcta fuera de la lista'); if (!TRAMPAS[u.tr]) E(u.id, 'truco desconocido'); if (u.o.filter((o) => o[1]).length !== 1) E(u.id, 'debe tener una razón correcta'); u.prs.forEach((k) => PRUEBAS[k] || E(u.id, `prueba ${k}`)); const L = u.o.map((o) => o[0].length); if (Math.max(...L) / Math.min(...L) > 1.45) E(u.id, 'razones desparejas ' + L); }
for (const t of TESIS) t.si.forEach((k) => PRUEBAS[k] || E(t.id, `prueba ${k}`));
for (const [k, p] of Object.entries(PRUEBAS)) { p.f.forEach((f) => FUENTES[f] || E(k, `fuente ${f}`)); if (palabras(p.x) > 62) A(k, `texto con ${palabras(p.x)} palabras`); for (const f of frases(p.x)) if (palabras(f) > 26) A(k, `frase larga (${palabras(f)}): ${f.slice(0, 60)}…`); }

// ---- la historia: cada paso dice qué hacer y para qué; cada pregunta y cada prueba se usa una sola vez
const usoQ = {}, usoP = {}, usoM = {}; const quita = (s) => s.replace(/\{([^{}|]*)\|([^{}|]*)\}/g, '$1').replace('{yo}', 'Colibrí');
for (const C of CAPS) {
  for (const k of ['t', 'anio', 'frase', 'norte', 'lugar']) if (!C[k]) E('cap' + C.n, 'falta ' + k);
  const minis = C.pasos.filter((p) => p.tipo === 'mini'); if (C.n < 6 && minis.length !== 3) E('cap' + C.n, `tiene ${minis.length} minijuegos`);
  C.pasos.forEach((p, i) => { const id = `cap${C.n}.${i}`; if (p.tipo !== 'mapa' && (!p.guia || !p.para)) E(id, 'falta decir qué hacer o para qué'); if (p.para && palabras(p.para) > 24) A(id, `el para qué tiene ${palabras(p.para)} palabras`);
    if (p.tipo === 'mini') { usoM[p.id] = (usoM[p.id] || 0) + 1; if (!MINIS[p.id]) E(id, 'minijuego sin ficha: ' + p.id); (p.pr || []).forEach((k) => { usoP[k] = (usoP[k] || 0) + 1; }); } if (p.tipo === 'prueba') usoP[p.pr] = (usoP[p.pr] || 0) + 1; if (p.tipo === 'decide') { usoQ[p.id] = (usoQ[p.id] || 0) + 1; if (!p.bien) E(id, 'la decisión no cambia nada'); } if (p.tipo === 'escribe') p.casos.forEach((k) => { usoQ[k] = (usoQ[k] || 0) + 1; });
    if (p.tipo === 'mapa') { if (p.ops.filter((o) => o[1]).length !== 1) E(id, 'debe haber un solo lugar correcto'); p.ops.forEach((o) => { if (!SITIOS[o[0]]) E(id, 'lugar desconocido ' + o[0]); if (!o[2]) E(id, 'lugar sin razón'); }); } });
  for (const L of [C.intro, ...C.pasos.flatMap((p) => [p.dlg, p.fin, p.bien])]) for (const [q, t] of L || []) if (palabras(quita(t)) > 25) A('cap' + C.n, `${q} habla ${palabras(quita(t))} palabras: ${t.slice(0, 50)}…`);
}
RUTA.forEach((q) => { if (usoQ[q.id] !== 1) E(q.id, `se usa ${usoQ[q.id] || 0} veces en la historia`); }); Object.keys(PRUEBAS).forEach((k) => { if (usoP[k] !== 1) E(k, `se entrega ${usoP[k] || 0} veces`); }); Object.keys(MINIS).forEach((k) => { if (k !== 'vientos' && usoM[k] !== 1) E(k, `minijuego usado ${usoM[k] || 0} veces`); });
if (/m[eé]rito|concurso/i.test(JSON.stringify([CAPS, PROLOGO, MINIS, HAB, TRAMPAS, GLOSARIO, DUELOS, RUTA, BANCO, PRE, POST]))) E('texto', 'habla de mérito o de concurso');

// ---- la encuesta: una idea por frase, en positivo, corta y con las mismas cinco opciones
{ const { ESCALA, DIM, ABIERTAS, FRASES } = await import('./encuesta.js'), c = FRASES.map(([k]) => k); if (ESCALA.length !== 5) E('encuesta', 'la escala no tiene cinco opciones'); if (new Set(c).size !== c.length) E('encuesta', 'hay códigos repetidos'); for (const D of DIM) for (const [k, t] of D.it) { if (k[0] !== D.k) E(k, 'código de otra dimensión'); if (palabras(t) > 20) E(k, `frase de ${palabras(t)} palabras`); if (!/\.$/.test(t) || /[¿?]/.test(t)) E(k, 'debe ser una afirmación'); if (/\b(no|nunca|jamás|tampoco|difícil|mal)\b/i.test(t)) E(k, 'frase en negativo'); } if (ABIERTAS.length !== 2) A('encuesta', 'preguntas abiertas: ' + ABIERTAS.length); console.log(`Encuesta: ${FRASES.length} frases en ${DIM.length} dimensiones · la más larga tiene ${Math.max(...FRASES.map((f) => palabras(f[1])))} palabras`); }

const T = [...RUTA, ...BANCO], Q = [...PRE, ...POST];
const pct = (a, n) => Math.round((100 * a) / n);
const rep = (n, l) => { console.log(`${n}: ${l.length} casos · correcta más larga ${pct(l.filter((q) => q._larga).length, l.length)} % · más corta ${pct(l.filter((q) => q._corta).length, l.length)} % · razón media ${(l.reduce((s, q) => s + q._r, 0) / l.length).toFixed(2)} · palabras por caso ${Math.round(l.reduce((s, q) => s + palabras(q.c), 0) / l.length)}`); };
rep('Ruta', RUTA); rep('Repaso', BANCO); rep('Entrada y salida', Q); rep('Todo', [...T, ...Q]);
const tr = {}; for (const q of [...T, ...Q]) for (const o of q.o.slice(1)) tr[o[1]] = (tr[o[1]] || 0) + 1; console.log('Trampas:', JSON.stringify(tr));
console.log('Por habilidad:', Object.keys(HAB).map((h) => h + ':' + [...T, ...Q].filter((q) => q.h === h).length).join(' '), '· por dificultad:', [1, 2, 3].map((d) => d + ':' + [...T, ...Q].filter((q) => q.d === d).length).join(' '));
if (pct([...T, ...Q].filter((q) => q._larga).length, T.length + Q.length) > 30) E('banco', 'la correcta es la más larga en demasiados casos');
avisos.forEach((x) => console.log('aviso', x)); errores.forEach((x) => console.log('ERROR', x));
console.log(errores.length ? `\n${errores.length} errores` : '\nSin errores', '·', avisos.length, 'avisos'); process.exit(errores.length ? 1 : 0);
