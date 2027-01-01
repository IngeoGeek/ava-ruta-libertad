// Convierte cualquier cosa del banco (rumor, hecho, lugar o mensaje) en una pregunta de tres opciones, para la final, el repaso y el juego de hoy
import { HECHOS } from '../contenido/tiempo.js';
import { LUGARES } from '../contenido/mapa.js';
import { JUEGOS as SETS } from '../contenido/clasifica.js';
const { random, abs } = Math, MIS = Object.fromEntries(SETS.map((s) => [s.id, s]));
export const baraja = (L, r = random) => L.map((x) => [r(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
// lo que se lee en voz alta cuando la pregunta se arma con dos frases ya grabadas: texto → [frase, frase]
export const JUNTAS = new Map();
const dos = (a, b, t = `${a} ${b}`) => { JUNTAS.set(t, [a, b]); return t; };
export function comoM(q, r = random) {
  if (q.k === 'm') return q; const b = { id: q.id, h: q.h, d: q.d, tema: q.tema, por: q.por, f: q.f, k: 'm' };
  if (q.k === 'r') return { ...b, q: dos('¿Verdad o rumor?', q.q, `¿Verdad o rumor? «${q.q.replace(/\.$/, '')}».`), ok: q.v ? 'Es verdad' : 'Es un rumor', no: [q.v ? 'Es un rumor' : 'Es verdad', 'No hay cómo saberlo'] };
  if (q.k === 'e') { const S = []; for (const h of baraja(HECHOS, r)) if (h.id !== q.id && abs(h.a - q.a) > 0.4 && h.y !== q.y && !S.includes(h.y) && S.length < 2) S.push(h.y); return { ...b, q: dos('¿Cuándo pasó?', q.q, `¿Cuándo pasó? ${q.q}.`), ok: q.y, no: S }; }
  if (q.k === 'g') { const L = baraja(Object.keys(LUGARES).filter((k) => k !== q.l), r); return { ...b, q: q.q, ok: LUGARES[q.l].n, no: L.slice(0, 2).map((k) => LUGARES[k].n) }; }
  const s = MIS[q.j], no = s.c.filter((_, i) => i !== q.c); if (no.length < 2) no.push('Ninguna de las dos'); return { ...b, q: dos(s.q, q.q), ok: s.c[q.c], no: no.slice(0, 2) };
}
