// Balanza de razones: cada razón va al plato de quien la tenía. Cuando están todas, la barra queda pareja.
import { Clasifica } from './retos.js';
import { Plato } from './receptores.js';
import { Malla, osc } from './malla.js';
const { sin, cos, max, min } = Math;
export class Balanza extends Clasifica {
  encuadre(v) { return v ? { z: -1.5, pz: 0.92, px: 0.28, zoom: 1.27 } : { z: 0.7, pz: 0.7, px: 0.5, zoom: 1.2 }; }
  arma() {
    const L = (this.L = 2.62 * (this.M.w < this.M.h ? 0.88 : 1.12)), x = this.X(0), z = this.Z(-3.1), y = this.M.altura(x, z), m = new Malla(); m.bloque(0, 0, 0, 1.5, 0.22, 1.1, 0.06, '#8A5A34', { base: true }); m.bloque(0, 0.2, 0, 1.0, 0.16, 0.76, 0.05, '#A8713E', { base: true }); m.de(3, () => m.torno([[0.24, 0.34], [0.17, 0.5], [0.12, 1.1], [0.16, 1.5], [0.11, 1.9], [0.12, 2.8], [0.2, 2.94], [0.1, 3.1]], 16, (u, v) => osc('#D9A441', 0.82 + 0.26 * v))); const p = this.M.movil(m); p.position.set(x, y, z); p.material.uniforms.uYo.value = 1;
    const b = new Malla(); b.de(3, () => { b.sup((u, v) => { const X = (u - 0.5) * 2 * (L + 0.12), r = 0.075 + 0.07 * cos((u - 0.5) * 3.14), a = v * 6.283; return [X, r * cos(a) + 0.12 * cos((u - 0.5) * 3.14), r * sin(a)]; }, 24, 8, '#E0AE4E', { cu: false }); b.bola(0, 0.16, 0, 0.2, 0.2, 0.2, '#C9862E', 12, 8); for (const s of [-1, 1]) b.bola(s * (L + 0.06), 0, 0, 0.11, 0.11, 0.11, '#C9862E', 10, 7); b.torno([[0.04, 0.3], [0.03, 0.62], [0.12, 0.7], [0, 0.86]], 10, '#F2C14A'); }); const o = this.M.movil(b, { yo: true }); o.position.set(x, y + 3.0, z); this.bz = { p, o, x, y, z, a: 0, v: 0 }; this.col = { t: 'disco', x, z, r: 0.5, y0: y - 0.5, y1: y + 3, sube: false }; this.M.sup.push(this.col); this.J.niv.mov.push((t, dt) => this.cuelga(dt));
  }
  hazCaja(c, i) { if (!this.bz) this.arma(); const s = i ? 1 : -1, p = new Plato(this.M, this.X(s * this.L), this.Z(-3.1), { i, c: i ? '#D9A441' : '#D08A3E' }); p.s = s; this.ti.push(p); return p; }
  cuelga(dt) { const b = this.bz; if (!b?.o.parent) return; const n = this.C.map((c) => c.n0 || 0), h = this.ti.map((p) => (p.estado === 'mastica' ? 1 : 0)), d = this.fin0 ? 0 : max(-0.2, min(0.2, ((n[0] + h[0]) - (n[1] + h[1])) * 0.085)); b.v += ((d - b.a) * 26 - b.v * 4.2) * dt; b.a += b.v * dt; b.o.rotation.z = b.a; for (const p of this.ti) { p.pos.x = b.x + p.s * this.L * cos(b.a); p.pos.y = b.y + 3.0 + p.s * this.L * sin(b.a) - p.H; } }
  alPoner(i) { if (this.C.every((c, k) => c.n0 >= this.it.filter((x) => x.s === k).length)) { this.fin0 = 1; this.J.son.fx('sello'); } void i; }
  alLimpiar() { const i = this.M.sup.indexOf(this.col); if (i >= 0) this.M.sup.splice(i, 1); }
}
