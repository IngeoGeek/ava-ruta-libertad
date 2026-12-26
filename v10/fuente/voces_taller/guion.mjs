// Todo lo que se dice en el juego. Sale de los mismos textos que se ven en pantalla: si un texto cambia, su voz queda pendiente y se graba otra vez.
// Uso: node guion.mjs → escribe guion.json con [archivo, quién, texto de pantalla, texto para la voz]
import * as H from '../contenido/historia.js'; import { DUELOS, TESIS, RUTA } from '../contenido/casos.js'; import { PRUEBAS, CURIOSIDADES, QUIEN_CUENTA, DICHOS } from '../contenido/base.js'; import fs from 'fs';
const L = [], vistos = new Set(), D = H.DICE, X = H.LECTURA;
const pon = (n, q, t, voz = null) => { if (typeof t !== 'string' || !/\p{L}/u.test(t)) return; if (q === 'yo') { pon(n, 'yo-nina', t, voz); pon(n, 'yo-nino', t, voz); return; } const k = q + '|' + t; if (vistos.has(k)) return; vistos.add(k); L.push([n, q, t, voz || t]); };
const dl = (n, A) => { for (const x of A || []) if (Array.isArray(x)) pon(n, x[0], x[2] || x[1]); }, par = (n, q, p) => pon(n, q, p.join(' '));
// prólogo y lo que se oye en todas las páginas
// la frase del Olvido, dentro de la narración, la dice el Olvido
H.PROLOGO.cine.forEach((t) => { const m = /^(.*:) «(.*?)»?\.?$/.exec(t); pon(0, 'narra', t, m ? [['narra', m[1]], ['olvido', m[2] + '.']] : null); }); for (const k of ['dlg', 'antes', 'brujula', 'fin']) dl(0, H.PROLOGO[k]);
for (const t of ['norte', 'sur', 'oriente', 'occidente']) { pon(0, 'kuntur', D.rumbo(t)); pon(0, 'kuntur', D.vientos[t]); } par(0, 'kuntur', D.vientos.fin);
for (const r of ['norte', 'nororiente', 'oriente', 'suroriente', 'sur', 'suroccidente', 'occidente', 'noroccidente']) pon(0, 'kuntur', D.sigue(r)); pon(0, 'kuntur', D.aqui); pon(0, 'kuntur', D.gira); par(0, 'kuntur', D.jirones); CURIOSIDADES.forEach((t) => pon(0, 'kuntur', t));
const fichas = (n) => { for (const [id, m] of Object.entries(H.MINIS)) if (m.cap === n && id !== 'lectura') pon(n, 'kuntur', m.como); }; fichas(0);
for (const C of H.CAPS) {
  const n = C.n; pon(n, 'narra', D.pagina(n, C.t)); pon(n, 'olvido', C.frase); pon(n, 'narra', C.norte); dl(n, C.intro); fichas(n);
  for (const p of C.pasos) {
    pon(n, 'kuntur', p.para); if (p.tipo === 'mapa') { pon(n, p.quien, p.pista); for (const o of p.ops) pon(n, 'kuntur', o[2]); } dl(n, p.dlg); dl(n, p.fin); dl(n, p.bien);
    for (const id of [p.tipo === 'decide' ? p.id : null, ...(p.casos || [])].filter(Boolean)) { const q = RUTA.find((x) => x.id === id); if (!q) throw new Error('sin pregunta ' + id); pon(n, 'kuntur', q.pista); }
    if (p.tipo === 'prueba' && p.act?.modo === 'pregunta') { for (const o of p.act.op) pon(n, p.con, o[2]); }
    for (const k of [p.tipo === 'prueba' ? p.pr : null, ...(Array.isArray(p.pr) ? p.pr : [])].filter(Boolean)) { const P = PRUEBAS[k]; if (!P) throw new Error('sin prueba ' + k); pon(n, QUIEN_CUENTA[k] || 'narra', P.x); pon(n, 'narra', DICHOS(P)); }
  }
  pon(n, 'narra', C.cronica); pon(n, 'narra', C.mientras); if (C.puente) pon(n, 'kuntur', C.puente);
}
// minijuegos
for (const a of H.AGUAS.otros) pon(1, 'capitan', D.aguas.otra(a)); par(1, 'capitan', D.aguas.fin); H.FLORERO.forEach((t) => pon(1, 'jacinta', t));
for (const q of H.HOGUERA.lenos) { pon(1, 'kuntur', q.t); pon(1, 'kuntur', q.b); } Object.values(H.HOGUERA.mal).forEach((t) => pon(1, 'kuntur', t)); par(1, 'kuntur', D.hoguera.fin);
for (const q of H.PAPELES.it) { pon(2, 'editor', q.t); pon(2, 'editor', q.b); } pon(2, 'editor', D.papeles.si); pon(2, 'editor', D.papeles.no); H.TAMBORES.forEach((t) => pon(2, 'lancero', D.tambores.va(t))); pon(2, 'lancero', D.tambores.casi); D.imprenta.pasos.forEach((t) => pon(2, 'editor', t)); pon(2, 'editor', D.imprenta.sale);
H.SENALES.forEach((s) => pon(3, 'centinela', s.n)); pon(3, 'centinela', D.senales.otra); par(3, 'centinela', D.senales.fin);
for (const c of H.CORREO) { pon(3, 'tomas', c.ini); pon(3, 'tomas', c.pide); pon(3, 'tomas', c.mal); pon(3, 'tomas', D.correo.va(c.ok)); pon(3, 'tomas', D.correo.guia(c.ok)); } pon(3, 'tomas', D.correo.fin);
D.puente.agua.forEach((t) => pon(3, 'kuntur', t)); H.PUENTE.forEach((q, i) => { pon(3, 'kuntur', D.puente.rompe(q)); pon(3, 'kuntur', D.puente.ayuda(i + 1, q)); });
for (const p of H.LINDEROS.pasos) { pon(4, 'labrador', p.t); pon(4, 'labrador', p.b); } pon(4, 'kuntur', D.linderos.fuera); pon(4, 'labrador', D.linderos.fin[1]); par(4, 'rosa', D.siembra.ini); par(4, 'rosa', D.siembra.fin);
pon(4, 'remero', D.balsa.ini); for (const q of H.BALSA.it) { pon(4, 'remero', q.t); pon(4, 'remero', q.b); } pon(4, 'remero', D.balsa.si); pon(4, 'remero', D.balsa.no); pon(4, 'remero', D.balsa.fin);
par(5, 'kuntur', D.sigilo.ini); pon(5, 'ronda', D.sigilo.altoVoz); pon(5, 'kuntur', D.sigilo.vieron); par(5, 'kuntur', D.sigilo.fin);
for (const g of H.FILA.gente) { pon(5, 'escribana', D.fila.quien(g)); pon(5, 'escribana', g.b); } par(5, 'escribana', D.fila.fin(H.FILA.gente.filter((g) => g.v).length, H.FILA.gente.length)); for (const q of H.FAROLES.it) { pon(5, 'kuntur', q.t); pon(5, 'kuntur', q.b); } dl(5, D.faroles.fin);
// la Gran Lectura
dl(6, X.abre); for (const d of DUELOS) { pon(6, 'olvido', d.dice); pon(6, 'yo', X.muestra(PRUEBAS[d.pr].t, d.o.find((o) => o[1])[0])); pon(6, d.al[0], d.al[1]); } dl(6, X.pide); TESIS.forEach((t) => pon(6, 'yo', t.t)); pon(6, 'yo', X.dosVoz); H.CONCEDE.forEach((c) => pon(6, 'yo', X.reconoce(c))); dl(6, X.cae); dl(6, X.fin); dl(6, X.post);
fs.writeFileSync(new URL('guion.json', import.meta.url), JSON.stringify(L, null, 0).replace(/\],\[/g, '],\n['));
const c = {}, a = {}; for (const [n, q, t] of L) { (c[q] = c[q] || [0, 0])[0]++; c[q][1] += t.length; (a[n] = a[n] || [0, 0])[0]++; a[n][1] += t.length; }
console.log(`${L.length} frases, ${L.reduce((s, x) => s + x[2].length, 0)} letras`); console.log(Object.entries(c).sort((x, y) => y[1][1] - x[1][1]).map(([k, v]) => `${k} ${v[0]}/${v[1]}`).join(' · ')); console.log('por archivo', Object.entries(a).map(([k, v]) => `v${k} ${v[0]}/${v[1]}`).join(' · '));
