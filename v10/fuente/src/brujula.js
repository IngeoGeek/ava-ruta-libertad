// Brújula y mapa del puerto. Norte real: -x del motor · sur: +x · occidente (mar): +z · oriente (Sierra): -z.
import { Vector3 } from 'three';
import { SITIOS } from '../contenido/historia.js';
import { el, ico } from './ui.js';
const R = 180 / Math.PI;
export const RUMBOS = ['norte', 'nororiente', 'oriente', 'suroriente', 'sur', 'suroccidente', 'occidente', 'noroccidente'];
export const SIGLA = ['N', 'NE', 'E', 'SE', 'S', 'SO', 'O', 'NO'];
// grados desde el norte, como en una brújula, de un desplazamiento (dx, dz) del motor
export const grados = (dx, dz) => (Math.atan2(-dz, -dx) * R + 360) % 360;
export const rumbo = (dx, dz) => { const i = Math.round(grados(dx, dz) / 45) % 8; return { i, n: RUMBOS[i], s: SIGLA[i] }; };
const ANILLO = Array.from({ length: 24 }, (_, i) => `<path d="M50 7.500v${i % 6 ? (i % 3 ? 3.500 : 5) : 0}" transform="rotate(${i * 15} 50 50)" stroke="#12183A" stroke-width="1.600"/>`).join('');
const LETRAS = [['N', 0, '#D8342B', 17], ['E', 90, '#12183A', 13.5], ['S', 180, '#12183A', 13.5], ['O', 270, '#12183A', 13.5]].map(([t, a, c, s]) => `<g transform="rotate(${a} 50 50)"><text x="50" y="22.500" text-anchor="middle" font-family="Baloo 2,sans-serif" font-weight="800" font-size="${s}" fill="${c}" class="le" data-a="${a}">${t}</text></g>`).join('');

export class Brujula {
  constructor(fn) {
    this.n = el('button.bru', { type: 'button', 'aria-label': 'Brújula del cronista. Tócala si te pierdes', onclick: fn, html: `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48.500" fill="#12183A"/><circle cx="50" cy="50" r="46" fill="#F2B63C"/><circle cx="50" cy="50" r="42.500" fill="#FFF6E0"/><g class="an">${ANILLO}<path d="M50 3.500l4 6.500h-8z" fill="#D8342B" stroke="#12183A" stroke-width="1"/>${LETRAS}</g><g class="ag"><path d="M50 15.500 58.500 50 50 45.500 41.500 50z" fill="#FFC21E" stroke="#12183A" stroke-width="2.200" stroke-linejoin="round"/><path d="M50 80 55 52 50 54.500 45 52z" fill="#C9BFA4" stroke="#12183A" stroke-width="1.800" stroke-linejoin="round"/></g><circle cx="50" cy="50" r="5" fill="#D8342B" stroke="#12183A" stroke-width="2"/><path d="M50 -1l5.500 8h-11z" fill="#fff" stroke="#12183A" stroke-width="1.600"/></svg>` });
    this.t = el('span.bt2'); this.t.hidden = true; this.n.append(this.t); this.an = this.n.querySelector('.an'); this.ag = this.n.querySelector('.ag'); this.a = 0; this.b = 0; this.v = new Vector3(); this.sin = false; this.ult = '';
  }
  // cam: cámara · P: jugador · g: destino {x, z} o null
  actualiza(dt, cam, P, g) {
    cam.getWorldDirection(this.v); const h = grados(this.v.x, this.v.z), k = Math.min(1, dt * 10), gira = (de, a) => { const d = ((a - de + 540) % 360) - 180; return de + d * k; }; this.a = gira(this.a, -h); this.an.setAttribute('transform', `rotate(${this.a.toFixed(1)} 50 50)`); for (const t of this.an.querySelectorAll('.le')) { const a = +t.dataset.a; t.setAttribute('transform', `rotate(${(-a - this.a).toFixed(1)} 50 18)`); }
    const ver = !!g && !this.sin; this.ag.style.opacity = ver ? 1 : 0; let s = ''; if (g) { const dx = g.x - P.x, dz = g.z - P.z, d = Math.hypot(dx, dz); if (ver) { this.b = gira(this.b, grados(dx, dz) - h); this.ag.setAttribute('transform', `rotate(${this.b.toFixed(1)} 50 50)`); } s = d < 3 ? 'aquí' : this.sin ? '' : Math.round(d) + ' m'; } if (s !== this.ult) { this.ult = s; this.t.textContent = s; this.t.hidden = !s; }
  }
}

// ---------------------------------------------------------------- mapa ilustrado, con el norte arriba
export const MARCO = { x0: -78, x1: 112, y0: -62, y1: 46 };
export const enMapa = (x, y) => [((y - MARCO.y0) / (MARCO.y1 - MARCO.y0)) * 100, ((x - MARCO.x0) / (MARCO.x1 - MARCO.x0)) * 100];
// op: { sitios: claves que se rotulan, opciones: [{ k, c, t }], meta: {x, z}, fn }
export function mapa(J, op = {}) {
  const P = J.per.pos, caja = el('div.map'), a = el('img', { alt: 'Mapa del puerto de Santa Marta con el norte arriba', draggable: false }), b = el('img.col', { alt: '', 'aria-hidden': 'true', draggable: false }); J.img('mapa.webp').then((u) => { a.src = b.src = u; });
  const C = J.color.L.filter((o) => o.v > 1), gris = J.color.fq > 0.05; if (gris) { a.classList.add('gris'); const m = C.map((o) => { const [x, y] = enMapa(o.x, -o.z); return `radial-gradient(${((o.r / (MARCO.y1 - MARCO.y0)) * 100).toFixed(1)}% ${((o.r / (MARCO.x1 - MARCO.x0)) * 100).toFixed(1)}% at ${x.toFixed(1)}% ${y.toFixed(1)}%,#000 86%,transparent 100%)`; }).join(',') || 'linear-gradient(transparent,transparent)'; b.style.webkitMaskImage = b.style.maskImage = m; } else b.hidden = true;
  caja.append(a, b, el('div.rosa', { html: '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="28" fill="#FFF6E0" stroke="#12183A" stroke-width="2.500"/><path d="M30 12l4 18h-8z" fill="#D8342B"/><path d="M30 48l4-18h-8z" fill="#12183A"/><g font-family="Baloo 2,sans-serif" font-weight="800" font-size="11" text-anchor="middle" fill="#12183A"><text x="30" y="11.500" fill="#D8342B">N</text><text x="30" y="57">S</text><text x="53" y="34">E</text><text x="7.500" y="34">O</text></g></svg>' }));
  const op2 = op.opciones ? Object.fromEntries(op.opciones.map((o) => [o.k, o])) : {}; for (const k of op.sitios || Object.keys(SITIOS)) { const s = SITIOS[k], [x, y] = enMapa(s.x, s.y); if (!op2[k]) caja.append(el('span.sit', { style: `left:${x}%;top:${y}%` }, s.n)); }
  for (const o of op.opciones || []) { const s = SITIOS[o.k], [x, y] = enMapa(s.x, s.y), n = el('button.pin', { type: 'button', style: `left:${x}%;top:${y}%;--f:${o.c}`, 'aria-label': s.n, onclick: () => op.fn?.(o.k) }, el('b', {}, o.t), el('span', {}, s.n)); o.pin = n; caja.append(n); }
  if (op.meta) { const [x, y] = enMapa(op.meta.x, -op.meta.z); caja.append(el('span.met', { style: `left:${x}%;top:${y}%` }, ico('brujula'))); }
  if (op.yo !== false) { const [x, y] = enMapa(P.x, -P.z), v = new Vector3(); J.esc.cam.getWorldDirection(v); caja.append(el('span.yo', { style: `left:${x}%;top:${y}%`, html: `<svg viewBox="0 0 30 30" style="transform:rotate(${grados(v.x, v.z)}deg)"><path d="M15 2 25 26 15 20.500 5 26z" fill="#1F7A80" stroke="#fff" stroke-width="2.500" stroke-linejoin="round"/></svg>` })); }
  return caja;
}
