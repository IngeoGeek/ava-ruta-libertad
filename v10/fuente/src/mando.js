// Control de los minijuegos sobre toda la pantalla: arrastrar, deslizar, tocar y teclado.
import { el, $ } from './ui.js';
export class Mando {
  constructor(J, { desliza = null, toca = null, tecla = null, pulsa = null } = {}) {
    this.J = J; this.dx = 0; this.k = new Set(); this.p = null; const n = (this.n = el('div.mando')); $('#hud').prepend(n); $('#hud').classList.add('cm'); J.mando = this; J._capas();
    n.addEventListener('pointerdown', (e) => { e.preventDefault(); try { n.setPointerCapture(e.pointerId); } catch { /* sin captura */ } if (this.p) return; this.p = { id: e.pointerId, x: e.clientX, x0: e.clientX, y0: e.clientY, ox: e.clientX, oy: e.clientY, t: performance.now(), d: false }; pulsa?.(e.clientX, e.clientY); });
    n.addEventListener('pointermove', (e) => { const p = this.p; if (!p || p.id !== e.pointerId) return; this.dx += e.clientX - p.x; p.x = e.clientX; if (!desliza) return; const a = e.clientX - p.x0, b = e.clientY - p.y0; const d = Math.abs(a) > Math.abs(b) ? (a > 0 ? 'der' : 'izq') : b > 0 ? 'baja' : 'sube'; if (Math.max(Math.abs(a), Math.abs(b)) > (d === p.u ? Math.max(150, innerWidth * 0.35) : 34)) { desliza(d); p.d = true; p.u = d; p.x0 = e.clientX; p.y0 = e.clientY; } });   // un solo gesto largo cuenta una vez
    const fin = (e) => { const p = this.p; if (!p || p.id !== e.pointerId) return; this.p = null; if (!p.d && performance.now() - p.t < 420 && Math.hypot(e.clientX - p.ox, e.clientY - p.oy) < 14) toca?.(e.clientX, e.clientY); }; for (const t of ['pointerup', 'pointercancel']) n.addEventListener(t, fin);
    this.kd = (e) => { if (J.pausado || J.ui.ocupada) return; const c = e.code; if (/^(Arrow|Space)/.test(c)) e.preventDefault(); this.k.add(c); if (e.repeat) return; const d = { ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der', ArrowUp: 'sube', KeyW: 'sube', Space: 'sube', ArrowDown: 'baja', KeyS: 'baja' }[c]; if (d) desliza?.(d); tecla?.(c); }; this.ku = (e) => this.k.delete(e.code); addEventListener('keydown', this.kd); addEventListener('keyup', this.ku);
  }
  // lo arrastrado desde la última lectura, en píxeles
  arrastre() { const d = this.dx; this.dx = 0; return d; }
  get eje() { const t = this.k; return (t.has('ArrowRight') || t.has('KeyD') ? 1 : 0) - (t.has('ArrowLeft') || t.has('KeyA') ? 1 : 0); }
  quita() { removeEventListener('keydown', this.kd); removeEventListener('keyup', this.ku); this.n.remove(); $('#hud').classList.remove('cm'); if (this.J.mando === this) this.J.mando = null; this.J._capas(); }
}
// panel de un minijuego hecho en HTML, debajo de la barra de avance
export function panel(J, c = '', ...h) { const n = el('div.pan' + (c ? '.' + c : ''), {}, ...h); $('#hud').append(n); $('#hud').classList.add('cm'); return { n, quita: () => { n.remove(); if (!J.mando) $('#hud').classList.remove('cm'); } }; }
export const estrellas = (err, a, b) => (err <= a ? 3 : err <= b ? 2 : 1);
export const alta = (J) => J.esc.h > J.esc.w;
export const DOR = { c: [255, 214, 96], tipo: 1, r0: 0.2, r1: 0.02, up: 2.6, g: 3 }, GRIS = { c: [150, 160, 175], r0: 0.3, r1: 0.8, a: 0.5, up: 1.1, v: 0.8, t: 1.1 };
