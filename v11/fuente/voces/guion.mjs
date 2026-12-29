// Todo lo que se dice en la V11. Sale de los mismos textos que se ven en pantalla: si un texto cambia, su voz queda pendiente y se graba otra vez.
// Uso: node guion.mjs → escribe guion.json con [archivo, quién, texto de pantalla, texto para la voz]
import { PAGINAS, PROLOGO, NORTE } from '../juego/contenido/paginas.js'; import { FINAL, CONCEDE } from '../juego/contenido/pagina6.js'; import { DUELOS, TESIS, RUTA } from '../juego/contenido/casos.js'; import { PRUEBAS, QUIEN_CUENTA, DICHOS } from '../juego/contenido/base.js'; import fs from 'fs';
const L = [], vistos = new Set();
const pon = (n, q, t, voz = null) => { if (typeof t !== 'string' || !/\p{L}/u.test(t)) return; if (q === 'yo') { pon(n, 'yo-nina', t, voz); pon(n, 'yo-nino', t, voz); return; } const k = q + '|' + t; if (vistos.has(k)) return; vistos.add(k); L.push([n, q, t, voz || t]); }, dl = (n, A) => { for (const x of A || []) pon(n, x[0], x[2] ?? x[1]); }, K = (n, t, v) => pon(n, 'kuntur', t, v);
// una opción suelta se oye mejor con mayúscula y punto
const op = (n, t) => K(n, t, t[0].toUpperCase() + t.slice(1) + (/[.!?…»]$/.test(t) ? '' : '.'));
// ---- en todas las páginas
PROLOGO.cine.forEach((t) => pon(0, 'narra', t)); for (const k of ['dlg', 'antes', 'sale']) dl(0, PROLOGO[k]);
for (const t of ['Te tengo. Respira y seguimos: lo que ya resolviste no se pierde.', '¡Ya puedo hacer el vuelo del cóndor! Toca mi botón.', 'Listo: menos niebla y menos opciones.', 'La N marca el norte. Arriba de la pantalla siempre es norte.', 'Seguimos donde íbamos.', 'Piénsalo otra vez.', 'Eso pasó más tarde. Todavía falta un hecho más antiguo.', 'Falta una tabla: la más reciente.', 'Písala para probarla. Si dudas, puedes quitarla.', 'Lee otra vez la pregunta.', '¡Súbete! Vamos a repasar volando: pasa por el arco de la respuesta correcta.', 'Todas las voces de esta página están libres. Ahora escríbela con buenas razones, para que nadie la vuelva a borrar.']) K(0, t);
for (const r of ['norte', 'nororiente', 'oriente', 'suroriente', 'sur', 'suroccidente', 'occidente', 'noroccidente']) K(0, `Vamos hacia el ${r}.`);
const vuelo = (n, q) => { K(n, q.q, q.q.replace(/…$/, '…')); q.o.forEach((t) => op(n, t)); K(n, q.b); };
for (const P of PAGINAS) {
  const n = P.n; for (const e of P.etapas) {
    dl(n, e.antes); dl(n, e.voz?.t); dl(n, e.luego); const r = e.reto; for (const k of ['di', 'pide', 'mal', 'pista']) K(n, r[k]);
    if (r.jarras) for (const j of r.jarras) { pon(n, 'tinajon', j.dice); K(n, j.b); K(n, j.pista); const si = new Set([].concat(j.ok)); for (const p of r.piezas) if (!si.has(p.id)) K(n, j.no?.[p.id]?.[0] || `${p.v} Es cierto, pero no responde a este rumor.`); }
    if (r.dichos) for (const j of r.dichos) { pon(n, 'rumor', j.dice); K(n, j.b); K(n, j.pista); const si = new Set([].concat(j.ok)); for (const p of r.piezas) if (!si.has(p.id)) K(n, j.no?.[p.id]?.[0] || `${p.v} Es cierto, pero no tumba esta frase.`); }
    if (r.cajas) { for (const c of r.cajas) K(n, c.mal); for (const x of r.items) { K(n, x.l); K(n, x.b); Object.values(x.no || {}).forEach((t) => K(n, t)); } }
    if (r.preg) for (const q of r.preg) { K(n, q.q); q.o.forEach((t) => op(n, t)); K(n, q.b); K(n, q.pista); Object.values(q.no || {}).forEach((t) => K(n, t)); }
    if (r.casos) for (const c of r.casos) { K(n, c.t); K(n, c.b); K(n, c.no); }
    if (r.hechos) r.hechos.forEach((h, i) => { K(n, h.l); K(n, h.b); if (i < r.hechos.length - 2) K(n, `¿Qué pasó después de «${h.t}»?`); });
    if (e.sigue?.di) K(n, e.sigue.di); (e.sigue?.q || []).forEach((q) => vuelo(n, q));
  }
  const q = RUTA.find((x) => x.id === P.escribe); if (q?.pista) K(n, q.pista); pon(n, 'narra', P.cronica);
}
// ---- la Gran Lectura
dl(6, FINAL.abre); for (const d of DUELOS) { pon(6, 'olvido', d.dice); K(6, FINAL.pistas[d.id]); d.o.forEach((o) => K(6, o[2])); dl(6, [d.al]); } K(6, 'Es cierta, pero no responde a esa frase.'); dl(6, FINAL.pide); K(6, FINAL.trae); K(6, FINAL.noapoya); K(6, 'Lee qué muestra cada prueba y pregúntate: ¿ayuda a explicar mi respuesta?'); TESIS.forEach((t) => pon(6, 'yo', t.t)); pon(6, 'yo', FINAL.dosVoz); CONCEDE.forEach((c) => pon(6, 'yo', 'Y reconozco algo: ' + c[0].toLowerCase() + c.slice(1))); dl(6, FINAL.cae); dl(6, FINAL.fin); dl(6, FINAL.post);
// ---- las pruebas del libro
for (const k of Object.keys(PRUEBAS)) { const P = PRUEBAS[k]; pon(7, QUIEN_CUENTA[k] || 'narra', P.x); pon(7, 'narra', DICHOS(P)); }
void NORTE; fs.writeFileSync(new URL('guion.json', import.meta.url), JSON.stringify(L, null, 0).replace(/\],\[/g, '],\n['));
const c = {}, a = {}; for (const [n, q, t] of L) { (c[q] = c[q] || [0, 0])[0]++; c[q][1] += t.length; (a[n] = a[n] || [0, 0])[0]++; a[n][1] += t.length; }
console.log(`${L.length} frases, ${L.reduce((s, x) => s + x[2].length, 0)} letras`); console.log(Object.entries(c).sort((x, y) => y[1][1] - x[1][1]).map(([k, v]) => `${k} ${v[0]}/${v[1]}`).join(' · ')); console.log('por archivo', Object.entries(a).map(([k, v]) => `v${k} ${v[0]}/${v[1]}`).join(' · '));
