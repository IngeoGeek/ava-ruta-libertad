// Poderes para escoger después de un reto y ropa que se compra para Kuntur con plumas doradas.
import * as T from 'three';
import { Malla, hx, osc } from './malla.js';
import { matMalla } from './luz.js';
const { sin, cos, PI } = Math, TAU = PI * 2;
export const PODERES = [
  { id: 'panela', n: 'Panela', d: 'Corres más rápido.', c: '#C98A4B' },
  { id: 'alas', n: 'Alas largas', d: 'Kuntur te sostiene más tiempo en el aire.', c: '#7FC8F0' },
  { id: 'lupa', n: 'Lupa', d: 'Quita una opción que no sirve en cada pregunta.', c: '#9ED46A' },
  { id: 'cacao', n: 'Cacao', d: 'Un corazón más.', c: '#FF7A8A' },
  { id: 'maracas', n: 'Maracas', d: 'El vuelo del cóndor se carga más rápido.', c: '#FFC93C' },
  { id: 'farol', n: 'Farol', d: 'La niebla te persigue más despacio.', c: '#C9A2F0' },
  { id: 'caracol', n: 'Caracol', d: 'Atrae las plumas doradas.', c: '#F5A3C0' },
  { id: 'totuma', n: 'Totuma', d: 'En cada isla te protege del primer golpe.', c: '#B7A27A' },
];
export const DIBUJO = {
  panela: '<path d="M10 40 32 28l22 12-22 12z" fill="#D99A55"/><path d="M10 40v10l22 12V52zM54 40v10L32 62V52z" fill="#A8683A"/><path d="M14 22h16M8 30h14M18 14h16" stroke="#fff" stroke-width="4"/>',
  alas: '<path d="M32 44C20 44 6 36 4 18c10 4 14 3 18 8 3-6 7-10 10-12 3 2 7 6 10 12 4-5 8-4 18-8-2 18-16 26-28 26z" fill="#27315A"/><path d="M32 40c-7 0-14-4-18-11 6 2 10 2 13 5l5-9 5 9c3-3 7-3 13-5-4 7-11 11-18 11z" fill="#fff"/>',
  lupa: '<circle cx="27" cy="26" r="17" fill="#DDF3FF"/><path d="M40 39 57 56" stroke-width="9"/><path d="M18 24c1-5 5-8 10-8" stroke="#fff" stroke-width="4"/>',
  cacao: '<path d="M32 58C14 46 6 36 6 24 6 14 14 9 21 9c5 0 9 3 11 7 2-4 6-7 11-7 7 0 15 5 15 15 0 12-8 22-26 34z" fill="#8A4A2E"/><path d="M20 18c-4 1-6 4-5 8" stroke="#F0C9A0" stroke-width="4"/><path d="M32 18v34M24 20c-2 8 0 18 5 26M40 20c2 8 0 18-5 26" stroke="#5E2E1C" stroke-width="2.500"/>',
  maracas: '<g transform="rotate(-28 20 32)"><ellipse cx="20" cy="18" rx="11" ry="13" fill="#E4572E"/><path d="M20 31v24" stroke-width="6"/><path d="M10 18h20" stroke="#FFD75A" stroke-width="4"/></g><g transform="rotate(28 44 32)"><ellipse cx="44" cy="18" rx="11" ry="13" fill="#2E86A8"/><path d="M44 31v24" stroke-width="6"/><path d="M34 18h20" stroke="#FFD75A" stroke-width="4"/></g>',
  farol: '<path d="M22 20h20l6 30H16z" fill="#FFD75A"/><path d="M20 12h24v8H20zM14 50h36v8H14z" fill="#3A4466"/><path d="M32 28c4 6 6 8 6 12a6 6 0 0 1-12 0c0-4 2-6 6-12z" fill="#F07A2E"/><path d="M32 4v8" />',
  caracol: '<path d="M8 46c0-20 12-34 28-34 12 0 20 9 20 20S47 52 36 52H14c-4 0-6-2-6-6z" fill="#F7B8A0"/><path d="M50 32c0-8-6-13-13-13S25 24 25 31s5 11 11 11 9-4 9-9-3-7-7-7-6 3-6 6" fill="none"/>',
  totuma: '<path d="M8 28h48c0 17-10 28-24 28S8 45 8 28z" fill="#A8713E"/><ellipse cx="32" cy="28" rx="24" ry="8" fill="#7A4A26"/><path d="M16 40c4 6 9 9 16 9" stroke="#D9A86A" stroke-width="3"/><path d="M20 12l3 6M44 12l-3 6M32 8v8" stroke="#FFC93C" stroke-width="4"/>',
};
export const dibujo = (k) => `<svg viewBox="0 0 64 64" fill="none" stroke="#12183A" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DIBUJO[k]}</svg>`;

// ---- ropa de Kuntur: va pegada a la cabeza (2) o al cuerpo (1)
export const ROPA = [
  { id: 'ruana', n: 'Ruana boyacense', p: 20, h: 1 }, { id: 'vueltiao', n: 'Sombrero vueltiao', p: 30, h: 2 }, { id: 'bufanda', n: 'Bufanda tejida', p: 15, h: 1 }, { id: 'flores', n: 'Corona de flores', p: 25, h: 2 }, { id: 'gafas', n: 'Gafas de cronista', p: 18, h: 2 }, { id: 'papel', n: 'Gorro de papel', p: 12, h: 2 }, { id: 'corona', n: 'Diadema de estrellas', p: 45, h: 2 },
];
const Y0 = 1.195;
const HAZ = {
  ruana: (m) => { m.sup((u, v) => { const a = u * TAU, r = 0.2 + 0.31 * v ** 0.8, k = 1 + 0.12 * Math.abs(cos(a * 2)) * v; return [sin(a) * r * k, 0.93 - 0.52 * v ** 1.25, cos(a) * r * k * 0.98]; }, 40, 12, (u, v) => (v > 0.86 ? hx('#FFF1D0') : (v > 0.58 && v < 0.66) || (v > 0.3 && v < 0.36) ? hx('#F2C14A') : osc('#B5392F', 0.86 + 0.24 * ((Math.floor(u * 40) + Math.floor(v * 24)) % 2))), { cu: true, inv: true }); },
  bufanda: (m) => { m.sup((u, v) => { const a = u * TAU, b = v * TAU, R = 0.262, r = 0.075; return [sin(a) * (R + r * cos(b)), 0.87 + r * sin(b) * 1.1 + 0.03 * cos(a), cos(a) * (R + r * cos(b))]; }, 34, 9, (u) => osc(['#2E86A8', '#F2C14A', '#E4572E'][Math.floor(u * 18) % 3], 1), { cu: true, inv: true }); m.en(0.16, 0.8, 0.29, 12, 14, -8, () => m.bloque(0, -0.2, 0, 0.13, 0.42, 0.05, 0.02, (x, y) => hx(['#2E86A8', '#F2C14A', '#E4572E'][Math.abs(Math.floor(y * 14)) % 3]))); },
  vueltiao: (m) => { const k = (u, v) => ((Math.floor(v * 7) % 2 && Math.floor(u * 40 + v * 6) % 3 === 0) || Math.floor(v * 7) % 3 === 2 ? hx('#3A2A20') : osc('#EBD6A6', 0.94 + 0.08 * (Math.floor(u * 60) % 2))); m.en(0, Y0 + 0.24, -0.04, -9, 0, 0, () => { m.sup((u, v) => { const a = u * TAU, r = 0.28 + 0.34 * v; return [sin(a) * r, 0.02 + 0.1 * v * v - 0.02, cos(a) * r]; }, 44, 7, k, { cu: true, inv: true }); m.sup((u, v) => { const a = u * TAU, r = 0.28 + 0.34 * v; return [sin(a) * r, 0.0 + 0.1 * v * v - 0.03, cos(a) * r]; }, 44, 7, '#C9B07A', { cu: true }); m.torno([[0.3, 0], [0.295, 0.14], [0.25, 0.235], [0.12, 0.26], [0, 0.235]], 40, k); }); },
  flores: (m) => { for (let i = 0; i < 11; i++) { const a = -2.1 + i * 0.42, x = sin(a) * 0.4, z = cos(a) * 0.32, c = ['#FF5D8F', '#FFC93C', '#FFFFFF', '#FF8A4C'][i % 4]; m.en(x, Y0 + 0.22 + 0.06 * cos(a), z, 55 * cos(a) * 0.6 + 10, (a * 180) / PI, 0, () => { for (let j = 0; j < 5; j++) { const b = (j * TAU) / 5; m.bola(cos(b) * 0.05, 0, sin(b) * 0.05, 0.04, 0.016, 0.04, c, 8, 5); } m.bola(0, 0.012, 0, 0.026, 0.02, 0.026, '#F2A02E', 7, 5); }); } for (let i = 0; i < 12; i++) { const a = -2.2 + i * 0.4; m.bola(sin(a) * 0.4, Y0 + 0.2 + 0.06 * cos(a), cos(a) * 0.32, 0.05, 0.02, 0.03, '#4E9A46', 7, 5); } },
  gafas: (m) => { for (const s of [1, -1]) { m.sup((u, v) => { const a = u * TAU, b = v * TAU, R = 0.112; return [s * 0.152 + (R + 0.014 * cos(b)) * cos(a), Y0 + 0.03 + (R * 1.06 + 0.014 * cos(b)) * sin(a), 0.405 + 0.014 * sin(b)]; }, 26, 6, '#F2C14A', { cu: true, inv: true }); m.capsula([s * 0.26, Y0 + 0.05, 0.39], [s * 0.43, Y0 + 0.08, 0.1], 0.012, 0.012, '#F2C14A', 6); } m.capsula([-0.04, Y0 + 0.05, 0.42], [0.04, Y0 + 0.05, 0.42], 0.012, 0.012, '#F2C14A', 6); },
  papel: (m) => { m.en(0, Y0 + 0.24, 0, -6, 0, 0, () => { for (const s of [1, -1]) m.sup((u, v) => { const x = (u - 0.5) * 0.92; return [x * (1 - 0.2 * v), v * (0.42 - Math.abs(x) * 0.64), s * 0.31 * Math.sqrt(Math.max(0, 1 - (x / 0.48) ** 2)) * (1 - v * 0.94)]; }, 14, 7, (u, v) => osc('#FFF3D6', (v * 7) % 1 > 0.62 && u > 0.2 && u < 0.8 ? 0.68 : 1), { inv: s < 0 }); }); },
  corona: (m) => { m.de(3, () => { m.en(0, Y0 + 0.26, 0, -8, 0, 0, () => { m.torno([[0.34, 0], [0.352, 0.03], [0.34, 0.06]], 34, '#F2C14A'); for (let i = 0; i < 7; i++) { const a = -1.5 + i * 0.5; m.en(sin(a) * 0.345, 0.12, cos(a) * 0.345, 0, (a * 180) / PI, 0, () => { for (let j = 0; j < 5; j++) { const b = (j * TAU) / 5; m.capsula([0, 0, 0], [sin(b) * 0.07, cos(b) * 0.07, 0], 0.026, 0.008, '#FFD75A', 6); } }); } }); }); },
};
const cache = {};
// pone (o quita) la prenda escogida
export function vestir(J, id = J.p?.puesta) { const K = J.K.p; if (K.prenda) { J.M.quitaObj(K.prenda); K.prenda = null; } if (!id || !HAZ[id]) return; const r = ROPA.find((x) => x.id === id); if (!cache[id]) { const m = new Malla(); HAZ[id](m); cache[id] = m.geometria(); } const mt = matMalla({ dos: true }), o = new T.Mesh(cache[id], mt); mt.uniforms.uYo.value = 1; o.userData.comparte = true; o.matrixAutoUpdate = false; o.frustumCulled = false; J.M.esc.add(o); J.M.som.agrega(o, J.M.matS); o.userData.fijo = true; K.prenda = o; o.onBeforeRender = () => {}; const H = K.H[r.h], a = K.actualiza.bind(K); if (!K._a0) { K._a0 = a; K.actualiza = (dt, cam) => { K._a0(dt, cam); const q = K.prenda; if (q) { q.visible = K.mesh.visible; q.matrixWorld.copy(K.H[K.prendaH]); q.matrix.copy(q.matrixWorld); q.matrixWorldNeedsUpdate = false; } }; } K.prendaH = r.h; void H; }
