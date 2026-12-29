// Lugares que reciben piezas sin ser tinajas: platos de una balanza, canoas amarradas y libros abiertos. Todos responden a lo mismo que un Tinajón.
import * as T from 'three';
import { Malla, azar, osc, hx } from './malla.js';
import { P as PIEZAS } from './piezas.js';
const { sin, cos, min, max, PI } = Math;
export const MINI = ['#F7C948', '#6FC3E8', '#F08A6B', '#9ED46A', '#C9A2F0', '#F5A3C0', '#7FD6C2'];
class Receptor {
  constructor(M, x, z, { e = 1, i = 0 } = {}) { this.M = M; this.e = e; this.i = i; this.pos = new T.Vector3(x, M.altura(x, z), z); this.y0 = this.pos.y; this.x0 = x; this.z0 = z; this.t = Math.random() * 9; this.te = 0; this.estado = 'espera'; this.paint = 0; this.gris = 1; this.u = { uToque: { value: new T.Vector3() } }; this.sq = 0; this.vsq = 0; this.libre = false; this.vis = true; this.rum = 0; this.boca = 0.6; this.L = []; this.mini = []; }
  obj(m, op) { const o = this.M.movil(m, op); this.L.push(o); return o; }
  pon(s) { this.estado = s; this.te = 0; return this; }
  golpe(v) { this.vsq += v; }
  punto(o = new T.Vector3()) { return o.set(this.pos.x, this.pos.y + this.boca, this.pos.z); }
  libera() { this.pon('libre'); this.libre = true; }
  // las piezas aceptadas se quedan a la vista, en pequeño
  guarda(c = null) { const m = new Malla(), k = this.mini.length, q = [[-0.34, 0.12], [0.34, 0.12], [0, -0.3], [0, 0.42], [-0.3, -0.34], [0.32, -0.34]][k % 6]; m.bloque(0, 0.2, 0, 0.4, 0.4, 0.4, 0.06, c || MINI[(k + this.i * 3) % 7], { n: 2 }); const o = this.obj(m, { yo: true }); this.mini.push({ o, x: q[0] * this.e, z: q[1] * this.e, y: k > 5 ? 0.4 : 0, r: k * 1.3, k: 0 }); }
  _resorte(dt) { this.t += dt; this.te += dt; this.vsq += (-this.sq * 170 - this.vsq * 10) * dt; this.sq = max(-0.4, min(0.4, this.sq + this.vsq * dt)); const q = this.u.uToque.value; if (q.x > 0) q.multiplyScalar(max(0, 1 - dt * 3)); const w = min(0.5, q.x * 0.22); for (const m of this.L) if (m.material.uniforms?.uTin) m.material.uniforms.uTin.value.w = w; }
  _mini(dt, y) { for (const m of this.mini) { m.k = min(1, m.k + dt * 4); const s = m.k * (1 + 0.25 * sin(m.k * PI)); m.o.position.set(this.pos.x + m.x, y + m.y, this.pos.z + m.z); m.o.rotation.y = m.r; m.o.scale.setScalar(max(0.001, s)); } }
  quita() { for (const m of this.L) this.M.quitaObj(m); this.L = []; if (this.col) { const i = this.M.sup.indexOf(this.col); if (i >= 0) this.M.sup.splice(i, 1); } }
}
// ---- plato colgado de la balanza: la posición la pone la barra
export class Plato extends Receptor {
  constructor(M, x, z, op = {}) { super(M, x, z, op); const m = new Malla(), c = op.c || '#D9A441'; m.de(3, () => { m.torno([[0, 0], [0.62, 0.02], [0.98, 0.14], [1.08, 0.26], [1.02, 0.27], [0.92, 0.18], [0.58, 0.09], [0, 0.07]], 30, (u, v) => osc(c, 0.86 + 0.22 * v)); }); for (let i = 0; i < 3; i++) { const a = (i / 3) * PI * 2 + 0.52; m.tubo([[sin(a) * 1.02, 0.25, cos(a) * 1.02], [sin(a) * 0.5, 1.25, cos(a) * 0.5], [0, 2.3, 0]], 0.022, '#8A6A3E', 5); } m.bola(0, 2.32, 0, 0.09, 0.09, 0.09, '#C9A046', 8, 6); this.m = this.obj(m, { yo: true }); this.boca = 0.55; this.radio = 1.0; this.alto = 2.5; this.H = 2.32; this.colgado = true; }
  actualiza(dt) { this._resorte(dt); if (this.estado === 'puaj' && this.te > 0.6) this.pon('espera'); const s = this.estado === 'puaj' ? sin(this.te * 34) * 0.12 * max(0, 1 - this.te / 0.6) : 0; this.m.position.copy(this.pos); this.m.position.y += this.sq * 0.4; this.m.rotation.set(s * 0.4, 0, s + sin(this.t * 1.3 + this.i) * 0.012); this._mini(dt, this.pos.y + 0.08 + this.sq * 0.4); }
}
// ---- canoa amarrada en la orilla
export class Bote extends Receptor {
  constructor(M, x, z, op = {}) { super(M, x, z, op); const m = new Malla(), C = [['#2F7F98', '#F6E3BC'], ['#C4503A', '#FFE9B8'], ['#4E8A46', '#FFF1D0'], ['#8A5AA8', '#FFE9D2']][this.i % 4]; m.en(0, 0, 0, 0, op.rum ?? 90, 0, 0.82, () => PIEZAS.bote(m, azar(3 + this.i), { c: C[0], c2: C[1] })); this.m = this.obj(m); this.boca = 0.6; this.radio = 0.72; this.alto = 1.0; this.va = 0; }
  actualiza(dt) { this._resorte(dt); if (this.estado === 'puaj' && this.te > 0.6) this.pon('espera'); if (this.libre) { this.va += dt; this.pos.z = this.z0 - max(0, this.va - 0.4) ** 2 * 0.7; if (this.va > 3.4) this.vis = false; } const b = sin(this.t * 1.9 + this.i) * 0.035 + (this.estado === 'puaj' ? sin(this.te * 30) * 0.05 * max(0, 1 - this.te / 0.6) : 0), y = this.y0 + 0.02 + b - max(0, this.sq) * 0.3; this.m.visible = this.vis; const k = this.va > 2.2 ? max(0.001, 1 - (this.va - 2.2) / 1.2) : 1; this.m.position.set(this.pos.x, y, this.pos.z); this.m.rotation.set(b * 0.8, sin(this.t * 0.8 + this.i) * 0.05, b * 1.4); this.m.scale.setScalar(k); this._mini(dt, y + 0.2); for (const q of this.mini) { q.x *= 1; q.o.visible = this.vis; if (k < 1) q.o.scale.setScalar(k); } if (this.m.material.uniforms.uYo) this.m.material.uniforms.uYo.value = this.paint > 0.05 ? 1 : 0; }
}
// ---- libro abierto en su atril: pasa la hoja cuando recibe algo
export class Libro extends Receptor {
  constructor(M, x, z, op = {}) {
    super(M, x, z, op); const c = ['#B5392F', '#2E6FA0', '#5B4A7E', '#2F7F56'][this.i % 4], m = new Malla(); m.torno([[0.42, 0], [0.4, 0.08], [0.13, 0.16], [0.1, 0.62], [0.2, 0.7]], 14, (u, v) => osc('#8A5A34', 0.85 + 0.2 * v)); m.en(0, 0.76, 0, 34, 0, 0, () => { for (const s of [-1, 1]) m.en(s * 0.46, 0.02, 0, 0, 0, s * 9, () => { m.bloque(0, 0, 0, 0.96, 0.05, 1.2, 0.02, c, { base: true, n: 1 }); m.bloque(-s * 0.02, 0.045, 0, 0.88, 0.13, 1.1, 0.03, '#FFF3DC', { base: true, n: 1 }); for (let k = 0; k < 5; k++) m.caja(-s * 0.02, 0.178, -0.36 + k * 0.17, 0.6 - (k === 4 ? 0.22 : 0), 0.004, 0.03, '#C2A276'); }); }); this.m = this.obj(m);
    const h = new Malla(); h.sup((u, v) => [u * 0.86, 0.03 * sin(u * PI), (v - 0.5) * 1.06], 8, 2, '#FFFBEF'); h.sup((u, v) => [u * 0.86, 0.03 * sin(u * PI) - 0.006, (v - 0.5) * 1.06], 8, 2, '#F4E6C4', { inv: true }); this.h = this.obj(h, { sombra: false, yo: true }); this.h.visible = false; this.boca = 1.0; this.radio = 0.62; this.alto = 1.35; this.pag = 9; this.col = { t: 'disco', x, z, r: 0.42, y0: this.y0 - 0.5, y1: this.y0 + 1.2, sube: false }; M.sup.push(this.col);
  }
  pon(s) { if (s === 'mastica' || s === 'libre') this.pag = 0; return super.pon(s); }
  actualiza(dt) { this._resorte(dt); if (this.estado === 'puaj' && this.te > 0.6) this.pon('espera'); this.pag += dt * 1.9; const s = this.estado === 'puaj' ? sin(this.te * 34) * 0.1 * max(0, 1 - this.te / 0.6) : 0, k = 1 + this.sq * 0.5; this.m.position.set(this.pos.x, this.y0, this.pos.z); this.m.rotation.set(0, s, 0); this.m.scale.set(k, 2 - k, k); this.m.material.uniforms.uYo.value = this.paint > 0.05 || this.libre ? 1 : 0; const q = this.pag; this.h.visible = q < 1; if (q < 1) { const a = q * q * (3 - 2 * q) * PI; this.h.position.set(this.pos.x, this.y0 + 0.76 + 0.17, this.pos.z + 0.02); this.h.rotation.set(0.593, 0, a, 'XYZ'); } if (this.paint > 0.1 && Math.random() < dt * 5 * this.paint) this.M.par.pon({ x: this.pos.x + (Math.random() - 0.5) * 1.2, y: this.y0 + 1, z: this.pos.z + (Math.random() - 0.5) * 0.7, vy: 0.7, t: 1, s: 0.1, s1: 0, v: 0.9, c: '#FFD75A', b: 1 }); this._mini(dt, -50); }
  guarda() {}
}
export { hx };
