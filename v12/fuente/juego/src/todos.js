// Todos los juegos, en el orden en que aparecen en los menús.
import { Puertas } from './puertas.js';
import { Colores } from './colores.js';
import { Torre } from './torre.js';
import { Balancin } from './balancin.js';
import { Canoas } from './canoas.js';
import { Mapa } from './mapa.js';
import { SITIOS } from '../contenido/mapa.js';
import { Faro } from './faro.js';
import { Tiempo } from './tiempo.js';
import { HECHOS } from '../contenido/tiempo.js';
import { PREG, RUMORES } from '../contenido/preguntas.js';
import { MENSAJES } from './estado.js';
import { azar } from './malla.js';
// las canoas llevan mensajes de un mismo grupo: se escoge el que más falta le hace a cada quien
function grupo(J, op) {
  const e = J.est, H = e.d.docente.oculta, p = op.sem != null && op.fijo ? null : e.p, r = op.fijo ? azar(op.sem) : Math.random, T = op.temas, G = {}; for (const m of MENSAJES) (G[m.j] ||= []).push(m);
  let L = Object.values(G); const F = T ? L.filter((l) => T.includes(l[0].tema)) : L; if (F.length) L = F;
  // las que sacó la docente se quitan después de sortear, para que el reto siga igual en los demás dispositivos
  let ve = (m) => !H[m.id]; const sirve = (l) => { const v = l.filter(ve); return v.length >= 5 && new Set(v.map((x) => x.c)).size > 1; }, nota = (l) => l.reduce((s, m) => { const o = p?.items[m.id]; return s + (o ? (o.f ? -1.4 : 0.5 + o.c * 0.3) : 0); }, 0) / l.length + r() * 0.6;
  const O = L.map((l) => [nota(l), l]).sort((a, b) => a[0] - b[0]).map(([, l]) => l); let l = O.find(sirve) || Object.values(G).find(sirve); if (!l) { l = O[0]; ve = () => true; }
  const b = (a) => a.map((x) => [r(), x]).sort((x, y) => x[0] - y[0]).map(([, x]) => x).filter(ve), S = []; for (const c of new Set(l.map((x) => x.c))) { const x = b(l.filter((y) => y.c === c))[0]; if (x) S.push(x); } for (const x of b(l)) if (S.length < (op.n || 6) && !S.includes(x)) S.push(x); return b(S);
}
export const JUEGOS = [
  { C: Torre, id: 'torre', de: () => PREG, n: 5 },
  { C: Tiempo, id: 'tiempo', de: () => HECHOS.slice(0, -4), n: 6 },
  { C: Colores, id: 'colores', de: () => PREG, n: 5 },
  { C: Balancin, id: 'balancin', de: () => RUMORES, n: 6 },
  { C: Canoas, id: 'canoas', de: () => MENSAJES, n: 6, arma: grupo },
  { C: Mapa, id: 'mapa', de: () => SITIOS, n: 5 },
  { C: Puertas, id: 'puertas', de: () => PREG, n: 5 },
  { C: Faro, id: 'faro', de: () => PREG, n: 3 },
];
export const JUEGO = Object.fromEntries(JUEGOS.map((j) => [j.id, j]));
