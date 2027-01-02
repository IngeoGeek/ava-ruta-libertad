// Lo que comparten las escenas de los videos: la entrada de Kuntur, «Quédate con esto», el globo para pensar, filas de gente, mesas, líneas de tiempo y mapas
import { COSA, tx, globoD, nieve, confeti, chinche, flecha, puntos, estrella, caja, linea } from './cinecosas.js';
import { P, O, TINTA, persona, kuntur, QUIEN } from './cinegente.js';
import { aqui } from '../contenido/mapaco.js';
const { sin, PI, max, min, abs } = Math;
// claro, medio y fuerte de cada tema
export const COL = { 1: ['#FFDDB8', '#FFC78F', '#FF8A3D'], 2: ['#D3EAFB', '#ABD5F5', '#4FA3E3'], 3: ['#FFF0C4', '#FFE08A', '#FFC93C'], 4: ['#EADFFB', '#D4BEF3', '#B07CE8'], 5: ['#D9F3DD', '#B2E2BC', '#57B86B'] };
// en los temas duros, los mismos rayos pero apagados
const QUEDO = { 3: ['#E8E3D3', '#DAD3BF'], 4: ['#E0DBE9', '#D0C8DE'], 5: ['#DEE7DD', '#CDDACD'] };
export const rayos = (z) => { const [a, b] = (z.serio && QUEDO[z.k]) || COL[z.k]; z.fondo('rayos', { a, b }); };
// parte un texto para que quepa en un ancho
export function parte(c, t, w, z) { c.font = `800 ${z}px 'Baloo 2',sans-serif`; const L = ['']; for (const p of t.split(' ')) { const q = L.at(-1) ? L.at(-1) + ' ' + p : p; if (c.measureText(q).width > w && L.at(-1)) L.push(p); else L[L.length - 1] = q; } return L; }
export function texto(c, t, x, y, w, z, k = TINTA, al = 'left') { let L = parte(c, t, w, z); while (L.length > 3 && z > 30) L = parte(c, t, w, (z -= 4)); L.forEach((s, i) => tx(c, s, x, y + (i - (L.length - 1) / 2) * z * 1.05 + z * 0.34, z, k, { al })); return L.length; }
// Kuntur llega a contarlo. El título va en la cabecera del reproductor
export function llega(z, o = {}) { if (o.fondo) z.fondo(o.fondo, o.fo); else rayos(z); z.kun(o.x ?? -235, o.y ?? 345, o.s || 1.62, { en: 0, ent: z.serio ? 'fade' : 'abajo', du: 0.6, ges: o.ges || ['saluda', 1.3, 'quieto'], mira: o.mira ?? 0.6 }); }
// las tres ideas. F: qué se dibuja en cada círculo
export function ideas(z, ...F) {
  rayos(z); z.placa('Quédate con esto', 0, -388, 46, { en: 0, ent: z.serio ? 'fade' : 'arriba', de: 220 });
  [z.a, z.b, z.c].forEach((en, i) => { const y = -222 + i * 244; z.son(en, z.serio ? 'hoja' : 'tono', i); z.dib(0, y, 1, { en, ent: z.serio ? 'fade' : i % 2 ? 'der' : 'izq' }, (c) => { caja(c, -424, -108, 848, 216, '#FFFFFF', 40, 7); c.save(); c.translate(-304, 0); O(c, 0, 0, 92, 92, COL[z.k][1], 0); c.beginPath(); c.arc(0, 0, 90, 0, 7); c.clip(); F[i]?.(c, z.g, z); c.restore(); O(c, -304, 0, 92, 92, null, 7); texto(c, z.ideas[i], -186, 0, 580, 56); }); });
}
const NUBE = 'M-250 96Q-352 84-340-22-332-108-246-118-232-236-106-240-34-312 74-268 196-290 236-180 340-150 334-34 344 84 236 110 190 206 60 184-34 236-136 176-214 190-250 96z';
// Kuntur se queda pensando: lo que imagina se ve en el globo
export function piensa(z, f, o = {}) { rayos(z); const c = z.x; z.dib(-196, 118, 1, { en: 0.12 }, (q) => O(q, 0, 0, 26, 22, '#fff', 7)); z.dib(-226, 160, 1, { en: 0.05 }, (q) => O(q, 0, 0, 13, 11, '#fff', 6)); z.dib(76, -128, 1.03, { en: 0.2, du: 0.5 }, (q) => { P(q, NUBE, o.k || '#FFFFFF', 8); q.save(); q.clip(new Path2D(NUBE)); f(z); q.restore(); P(q, NUBE, null, 8); }); z.kun(-296, 350, 1.42, { ges: o.ges || ['quieto', min(z.a, 2), 'piensa', z.dur - 0.9, z.serio ? 'quieto' : 'saluda'], mira: 0.7 }); void c; }
// una fila de personas
export function fila(z, L, y, s, o = {}) { const n = L.length, a = o.x0 ?? -330, b = o.x1 ?? 330, v = (q, i) => (typeof q === 'function' ? q(i) : q); L.forEach((id, i) => z.per(id, n > 1 ? a + ((b - a) * i) / (n - 1) : (a + b) / 2, y + (o.zig ? (i % 2) * o.zig : 0), s, { en: o.en === undefined ? -9 : o.en + (o.paso || 0) * i, ent: o.ent, du: o.du, de: o.de, sal: o.sal, sale: o.sale, ges: v(o.ges, i), mira: v(o.mira, i), animo: v(o.animo, i), flip: v(o.flip, i), habla: o.habla, mueve: o.mueve, anda: o.anda })); }
// gente detrás de una mesa con mantel. L: [quién, cuándo, gesto]
export function mesa(z, L, o = {}) { const n = L.length, w = o.w || 760, y = o.y ?? 340, x = o.x || 0, s = o.s || 1.48; L.forEach(([id, en = -9, ges = 'quieto', ex = {}], i) => id && z.per(id, x + (n > 1 ? -w / 2 + 86 + ((w - 172) * i) / (n - 1) : 0), y - 46, s, { en, ent: 'abajo', de: 260, ges, ...ex })); z.dib(x, y, 1, { en: o.en ?? -9, ent: 'abajo', de: 300 }, (c) => { P(c, `M${-w / 2}-132H${w / 2}L${w / 2 + 14} 12H${-w / 2 - 14}z`, o.k || '#2E7A56', 8); for (let i = 0; i < 9; i++) linea(c, new Path2D(`M${-w / 2 + (w * (i + 0.5)) / 9}-128V8`), 'rgba(18,24,58,.16)', 7); caja(c, -w / 2 - 12, -152, w + 24, 30, '#B06A35', 9, 7.5); }); }
// línea de tiempo. A: [x, año, cuándo, dibujo, color]
export function linea_(z, y, A, o = {}) { const a = o.x0 ?? -400, b = o.x1 ?? 400; z.dib(0, y, 1, { en: o.en ?? 0, ent: 'fade' }, (c) => { const q = z.s(o.en ?? 0, 0.9), x = a + (b - a) * q; c.lineCap = 'round'; for (const [w, k] of [[26, TINTA], [13, o.k || '#FFFFFF']]) { c.beginPath(); c.moveTo(a, 0); c.lineTo(x, 0); c.lineWidth = w; c.strokeStyle = k; c.stroke(); } P(c, `M${x - 6}-28L${x + 40} 0L${x - 6} 28z`, o.k || '#FFFFFF', 7); }); for (const [x, t, en, f, k] of A) { z.dib(x, y, 1, { en }, (c) => { O(c, 0, 0, 22, 22, k || COL[z.k][2], 7); tx(c, t, 0, 78, o.z || 54, TINTA, { bor: 12 }); f?.(c, z.g); }); } }
// mapa de papel de Colombia sobre la mesa y sus ciudades
export const CIU = { Cartagena: [10.4, -75.5], 'Santa Marta': [11.24, -74.21], Ciénaga: [11, -74.25], Cali: [3.45, -76.53], Pamplona: [7.38, -72.65], Socorro: [6.47, -73.26], Santafé: [4.6, -74.08], Antioquia: [6.56, -75.83], Quibdó: [5.69, -76.66], Neiva: [2.93, -75.28], Tunja: [5.54, -73.36], Socha: [6, -72.69], Pisba: [5.72, -72.49], Vélez: [6.01, -73.67], Cúcuta: [7.89, -72.5], Boyacá: [5.45, -73.43] };
export function mapa(z, o = {}) { z.fondo('madera'); return z.mapa(o.z || 62, o.x || 0, o.y || 0, o); }
export function pin(z, f, n, en, { k = '#FF5D5D', lado = 1, z: t = 40, sub = '', e = 1, son = 0, nom = n } = {}) { if (!f) return; const [x, y] = f(...CIU[n]); if (son && en > -9) z.son(en, 'sello', 0.7); z.dib(x, y, 1, { en, ent: 'cae', de: 300, du: 0.5 }, (c) => { chinche(c, 0, 0, k, e, nom, lado, t); if (sub) { const v = t * 0.86; c.font = `800 ${v}px 'Baloo 2',sans-serif`; const w = c.measureText(sub).width + 22, X = lado > 0 ? 30 * e : -30 * e - w; caja(c, X, -22 * e, w, v * 1.24, TINTA, 10, 0); tx(c, sub, X + w / 2, -22 * e + v * 0.96, v, '#FFE27A'); } }); return [x, y]; }
// un papel grande para leer: título y renglones; los resaltados entran cuando se dicen. L: [texto, cuándo, color]
export function pliego(z, x, y, w, h, o, L) { z.dib(x, y, 1, o, (c) => { P(c, new Path2D(`M${-w / 2} ${-h / 2}H${w / 2}V${h / 2}Q${w * 0.25} ${h / 2 + 20} 0 ${h / 2}T${-w / 2} ${h / 2}z`), '#FFF6DF', 8); const z1 = o.z || 46; let Y = -h / 2 + (o.tit ? 64 : 30); if (o.tit) { tx(c, o.tit, 0, Y, o.zt || 46, '#8A4B22'); Y += 22; linea(c, new Path2D(`M${-w / 2 + 40} ${Y}H${w / 2 - 40}`), '#CDB283', 5); Y += 34; } for (const [t, en, k] of L) { if (t === null) { linea(c, new Path2D(`M${-w / 2 + 40} ${Y + 14}H${w / 2 - 40 - (en || 0)}`), '#CDB283', 9); Y += 40; continue; } const R = parte(c, t, w - 76, z1), al = z.s(en, 0.35); if (k && al > 0) { const an = Math.max(...R.map((s) => c.measureText(s).width)) + 32; c.save(); c.globalAlpha *= al; caja(c, -w / 2 + 24, Y - 4, an * al, R.length * z1 * 1.08 + 14, k, 12, 0); c.restore(); } R.forEach((s, i) => { c.save(); if (z.t < en) c.globalAlpha *= 0.22; tx(c, s, -w / 2 + 40, Y + z1 * 0.86 + i * z1 * 1.08, z1, TINTA, { al: 'left' }); c.restore(); }); Y += R.length * z1 * 1.08 + 30; } o.fin?.(c, Y); }); }
// fila de tarjetas con dibujo, palabra y explicación. L: [cuándo, palabra, explicación, dibujo]
export function fichas(z, L, o = {}) { const n = L.length, h = o.h || (n > 3 ? 190 : 230), y0 = o.y ?? -((n - 1) * (h + 24)) / 2; L.forEach(([en, a, b, f], i) => { z.son(en, 'tono', i); z.dib(0, y0 + i * (h + 24), 1, { en, ent: z.serio ? 'fade' : i % 2 ? 'der' : 'izq' }, (c) => { caja(c, -424, -h / 2, 848, h, '#FFFFFF', 34, 7); c.save(); c.translate(-306, 0); O(c, 0, 0, h * 0.39, h * 0.39, COL[z.k][1], 6); c.beginPath(); c.arc(0, 0, h * 0.37, 0, 7); c.clip(); f?.(c, z.g); c.restore(); if (b) { texto(c, a, -186, -h * 0.2, 580, 56, o.k || '#B5303A'); texto(c, b, -186, h * 0.17, 580, 44); } else texto(c, a, -186, 0, 580, o.z || 60); }); }); }
// una nota de música
export const nota = (c) => { O(c, -22, 44, 22, 17, TINTA, 0); O(c, 44, 30, 22, 17, TINTA, 0); linea(c, new Path2D('M-3 42V-58L63-72V28'), TINTA, 11); linea(c, new Path2D('M-3-52L63-66'), TINTA, 20); };
// la costa de cerca: Cartagena, Santa Marta y Ciénaga
export function costa(z, o = {}) { z.fondo('madera'); const Z = o.z || 158, [x] = aqui(10.8, o.lo || -74.62); return z.mapa(Z, -x * Z, (13.9 * Z) / 2 - 424, o); }
// sombrero de paja en el suelo
export const sombrero = (c) => { O(c, 0, 0, 62, 16, '#E8C98A', 7); P(c, 'M-34-4Q-36-44 0-46T34-4Q0 10-34-4z', '#E8C98A', 7); linea(c, new Path2D('M-34-12Q0 2 34-12'), '#8A4B22', 8); };
// zapatos de hoy
export const tenis = (c) => { for (const x of [-58, 58]) { c.save(); c.translate(x, 0); P(c, 'M-44-4Q-48-44-34-60H2Q10-40 34-34 52-28 50-4z', '#4FA3E3', 7); P(c, 'M-48-8H54Q56 8 44 8H-38Q-50 8-48-8z', '#FFFFFF', 7); linea(c, new Path2D('M-4-48L10-36M-12-38L4-26'), '#FFFFFF', 6); c.restore(); } };
// una ventana con marco de madera; f: lo que se ve; tapa: de 0 a 1, cuánto se borra
export function ventana(z, x, y, w, h, o, f, tapa = 0) { z.dib(x, y, 1, o, (c) => { caja(c, -w / 2 - 18, -h / 2 - 18, w + 36, h + 36, '#8A4B22', 12, 8); c.save(); c.beginPath(); c.rect(-w / 2, -h / 2, w, h); c.clip(); f(c); if (tapa > 0) { c.fillStyle = `rgba(255,255,255,${0.95 * tapa})`; c.fillRect(-w / 2, -h / 2, w, h); } c.restore(); caja(c, -w / 2, -h / 2, w, h, null, 0, 7); caja(c, -w / 2 - 34, h / 2 + 14, w + 68, 30, '#A5602F', 8, 7); }); }
// un plato
export const plato = (c, t, lleno) => { O(c, 0, 0, 92, 30, '#D9DCE6', 7); O(c, 0, -6, 66, 18, lleno ? '#D98A4A' : '#F4F5FA', 5); };
// un muñequito para contar
export const peon = (c, k = '#4FA3E3') => { P(c, 'M-15 0Q-17-30 0-33T15 0z', k, 4.6); O(c, 0, -42, 11, 11, k, 4.6); };
export function cuenta(c, n, col, k, q = 1, dx = 40, dy = 64) { const f = Math.ceil(n / col); for (let i = 0; i < n * q; i++) { c.save(); c.translate(((i % col) - (min(col, n) - 1) / 2) * dx, (Math.floor(i / col) - (f - 1) / 2) * dy + 26); peon(c, k); c.restore(); } }
// un objeto dentro de un círculo o de una tarjeta
export const ic = (n, s = 0.5, y = 0, o = {}, x = 0) => (c, g) => { c.save(); c.translate(x, y); c.scale(s, s); COSA[n](c, g, o); c.restore(); };
export const varios = (...F) => (c, g, z) => F.forEach((f) => f(c, g, z));
export const cara = (id, s = 0.95, y = 178, e = {}, x = 0) => (c, g) => { c.save(); c.translate(x, y); c.scale(s, s); if (id === 'kuntur') kuntur(c, { t: g, ...e }); else persona(c, QUIEN[id], { t: g, ...e }); c.restore(); };
export const letra = (t, s = 90, k = TINTA, y = 0) => (c) => tx(c, t, 0, y + s * 0.34, s, k, { bor: s * 0.18 });
// tarjeta blanca con un dibujo y un rótulo
export function tarjeta(z, x, y, w, h, t, o, f) { z.dib(x, y, 1, o, (c) => { caja(c, -w / 2, -h / 2, w, h, o.k || '#FFFFFF', 30, 7); c.save(); c.translate(0, t ? -26 : 0); f?.(c, z.g); c.restore(); if (t) texto(c, t, 0, h / 2 - (t.includes('|') ? 60 : 38), w - 30, o.z || 38, TINTA, 'center'); }); }
// de noche: un velo azul encima del fondo
export const noche = (z, a = 0.5) => { const c = z.x; c.save(); c.globalAlpha = a; c.fillStyle = '#101A5C'; c.fillRect(-1500, -1500, 3000, 3000); c.restore(); };
export const velo = (z, k, a) => { const c = z.x; if (a <= 0) return; c.save(); c.globalAlpha = a; c.fillStyle = k; c.fillRect(-1500, -1500, 3000, 3000); c.restore(); };
// banderas: la del rey, la de Cartagena de 1811 y la de la República
export const REY = { k: ['#FFF6E4'], cruz: 1 }, CTG = { k: Object.assign([], { cuadros: ['#D8452F', '#FFC93C', '#2E8B4F'] }) }, REP = {};
export { nieve, confeti, aqui, flecha, puntos, chinche, globoD, tx, caja, linea, estrella, COSA, P, O, TINTA, PI, abs, sin, max, min };
