// Canoas del voto: baja una canoa con una persona y hay que moverse a un lado u otro para decidir por dónde sigue, según la regla de la época.
import * as T from 'three';
import { Reto, baraja } from './retos.js';
import { rio } from './agua.js';
import { Malla, azar, osc, hx } from './malla.js';
import { P as PIEZAS } from './piezas.js';
import { Personaje } from './personajes.js';
const { sin, cos, min, max, PI, atan2, abs } = Math; const S = (q) => q * q * (3 - 2 * q);
export class Canoas extends Reto {
  encuadre(v) { return v ? { z: -1.5, pz: 0.92, px: 0.14, zoom: 1.27 } : { z: 0.2, pz: 0.9, px: 0.4, zoom: 1.2 }; }
  async corre() {
    const { J, d, M } = this, q = M.w < M.h ? 0.88 : 1.15, N = this.I.z - this.I.rz + 0.5, y0 = M.altura(this.X(0), this.Z(0)); this.lado = 0; this.g = 0; const W = (a) => a.map(([x, z]) => [this.X(x), this.Z(z)]); this.tr = rio(M, [[this.X(0.5), N], [this.X(-0.5), this.Z(-7)], [this.X(0.3), this.Z(-4)], [this.X(0), this.Z(-1)]], 2.5); this.ra = [-1, 1].map((s) => rio(M, W([[0, -1.9], [s * 0.5, -0.4], [s * 2.2 * q, 1.2], [s * 3.1 * q, 3.4], [s * 3.3 * q, 6.6], [s * 3.3 * q, 10]]), (k) => 2.2 - 0.3 * k));
    const p = new Malla(); p.capsula([0, -0.1, 0], [0, 1.35, 0], 0.12, 0.1, '#8A5A34', 9); p.torno([[0.3, -0.05], [0.26, 0.12], [0.14, 0.2]], 12, '#9C9488'); const pm = M.movil(p, { yo: true }); pm.position.set(this.X(0), y0, this.Z(1.0)); const f = new Malla(); f.bloque(0.1, 0, 0, 1.25, 0.34, 0.12, 0.04, '#F2B63C', { n: 1 }); f.poli([[0.7, 0.36, 0.06], [0.7, -0.36, 0.06], [1.2, 0, 0.06]], '#F2B63C', true); f.poli([[0.7, 0.36, -0.06], [0.7, -0.36, -0.06], [1.2, 0, -0.06]], '#D8962A', true); f.bola(0, 0, 0, 0.17, 0.17, 0.17, '#8A5A34', 10, 7); this.fl = M.movil(f, { yo: true }); this.fl.position.set(this.X(0), y0 + 1.45, this.Z(1.0)); this.col = { t: 'disco', x: this.X(0), z: this.Z(1.0), r: 0.3, y0: y0 - 0.5, y1: y0 + 2, sube: false }; M.sup.push(this.col); this.y0 = y0;
    this.es = [-1, 1].map((s) => { const e = J.pan.et(s < 0 ? d.si : d.nop, { pos: { x: this.X(s * 2.7 * q), y: y0, z: this.Z(2.3) }, vis: true }, { c: 'cat', dy: 0.75 }); e.pega = true; this.ets.push(e); return e; }); const L = (this.L = d.baraja === false ? d.casos : baraja(d.casos).slice(0, d.n || 6)); for (let i = 0; i < L.length; i++) await this.caso(L[i], i); await J.espera(0.3); this.acaba(); return this.fin;
  }
  canoa(q) { const m = new Malla(), r = azar(q.id.length * 7 + q.id.charCodeAt(q.id.length - 1)); m.en(0, 0, 0, 0, 90, 0, 0.86, () => PIEZAS.bote(m, r, { c: ['#2F7F98', '#C4503A', '#4E8A46', '#8A5AA8', '#C98A2E', '#3E6EA8'][q.id.charCodeAt(q.id.length - 1) % 6], c2: '#F6E3BC' })); const o = this.M.movil(m, { yo: true }), p = new Personaje(this.M, { id: q.id, n: q.n, alto: 0.94, animo: 0.6, ...q.p }); p.siempre = true; p.u.uYo.value = 1; p.sienta = 1; return { o, p }; }
  caso(q, i) { const { J } = this; this.act = q; this.i = i; this.s = 0; this.rama = 0; this.g = 0; this.c = this.canoa(q); this.c.k = 0; this.abreP(q.id, q.d || 2); this.tarj(); J.voces.di('kuntur', q.t); J.son.fx('ola'); return new Promise((ok) => { q.listo = ok; }); }
  tarj() { const q = this.act; if (!q) return; this.J.pan.tarjeta({ tit: this.d.pide, t: q.t, vz: [['kuntur', q.t]], pista: this.d.pista, n: this.L.length, i: this.i }); }
  boton() { return this.act && this.lado && !this.rama ? { t: '¡Pase!', i: 'canoa', pri: 1 } : null; }
  presiona(ab) { this.ap = ab && !!this.act && !!this.lado; return !!this.act; }
  llega() {
    const { J, M } = this, q = this.act, ok = (this.lado < 0) === !!q.v, C = this.c; this.anota(ok, 'fallo'); const p = C.o.position; if (ok) {
      const pr = this.cierraP(); this.act = null; this.rama = this.lado; this.s = 0; C.p.haz(q.v ? 'alegre' : 'triste', 1.8); J.bien(p.x, p.y + 1.4, p.z + 1, pr); J.pan.dice(q.b, 'ok'); J.voces.di('kuntur', q.b); M.vida(this.I.x, this.I.z, 1.5 + this.I.R * 0.62 * ((this.i + 1) / this.L.length)); this.ap = false; Promise.all([J.leer(q.b), new Promise((r) => { this.fuera = r; })]).then(() => { if (this.vivo) q.listo(); });
    } else { this.vuel = 1; J.son.fx('puaj'); M.par.humo(p.x, p.y + 0.6, p.z, 9, '#7E7AB8', 1); C.p.haz('niega', 1.2); const x = q.no || this.d.mal; J.mal(); J.pan.dice(x, 'mal'); J.voces.di('kuntur', x); this.ap = false; J.leer(x).then(() => { if (this.vivo && this.act === q) this.tarj(); }); if (J.nivelH(this.h) >= 1 && this.bo.length < 1) J.espera(1).then(() => this.vivo && this.bocanada(this.X(0), this.Z(-2))); }
  }
  paso(dt) {
    if (!this.fl) return; const { J, M } = this, H = J.H, n = J.nivelH(this.h), dx = H.pos.x - this.X(0); if (this.act && !this.vuel) { const l = dx < -0.7 ? -1 : dx > 0.7 ? 1 : this.lado; if (l !== this.lado) { this.lado = l; J.son.fx('madera', l > 0 ? 3 : 1); this.es[0].clase('cer', l < 0); this.es[1].clase('cer', l > 0); } } const a = this.lado < 0 ? PI * 1.12 : this.lado > 0 ? -PI * 0.12 : -PI / 2 + 0.5 * sin(J.t * 2); this.fa = (this.fa ?? -PI / 2) + atan2(sin(a - (this.fa ?? -PI / 2)), cos(a - (this.fa ?? -PI / 2))) * min(1, dt * 9); this.fl.rotation.set(-0.35, this.fa, 0, 'YXZ'); this.fl.position.y = this.y0 + 1.45 + 0.03 * sin(J.t * 4);
    const C = this.c; if (!C) return; C.k = min(1, C.k + dt * 1.6); const seg = 13 - n * 1.3; if (this.vuel) { this.s -= dt * 0.42; this.g += dt * 9; if (this.s <= 0.3) { this.vuel = 0; this.g = 0; this.lado = 0; this.es[0].clase('cer', false); this.es[1].clase('cer', false); } } else if (this.act) { const v = (this.ap ? 0.45 : 1 / seg) * dt; this.s = min(1, this.s + v * (J.quieto ? 0 : 1)); if (this.s >= 0.985) { if (this.lado) this.llega(); else this.g += dt * 1.2; } } else if (this.rama) { this.s = min(1, this.s + dt * 0.42); if (this.s >= 1) { this.fuera?.(); this.saca(C); this.c = null; return; } }
    const R = this.rama ? this.ra[this.rama < 0 ? 0 : 1] : this.tr, u = this.rama ? 0.16 + 0.84 * this.s : 0.06 + 0.86 * this.s, p = R.curva.getPointAt(min(1, u)), t = R.curva.getTangentAt(min(1, u)), y = M.altura(p.x, p.z), b = sin(J.t * 2.1) * 0.03, k = S(C.k) * (this.rama && this.s > 0.8 ? max(0.001, 1 - (this.s - 0.8) / 0.2) : 1), rum = atan2(t.x, t.z) + this.g, Y = (y > -20 ? y : this.y0) + 0.02 + b; C.o.position.set(p.x, Y, p.z); C.o.rotation.set(b, rum, b * 1.6); C.o.scale.setScalar(max(0.001, k)); C.p.pos.set(p.x, Y - 0.12, p.z); C.p.rum = rum; C.p.rumD = null; C.p.esc0 = max(0.001, k * 0.94); C.p.actualiza(dt, M.cam); if (Math.random() < dt * 14 && k > 0.5) M.par.pon({ x: p.x - sin(rum) * 0.9, y: Y + 0.06, z: p.z - cos(rum) * 0.9, vx: (Math.random() - 0.5) * 0.8, vy: 0.2, vz: (Math.random() - 0.5) * 0.8, t: 0, s: 0.12, s1: 0.3, v: 0.6, c: '#FFFFFF', a: 0.6 });
  }
  saca(C) { this.M.quitaObj(C.o); C.p.quita(); }
  sale() { return [this.X(0), this.y0 + 1.2, this.Z(-1.4)]; }
  pista() { return this.d.pista; }
  ayudaC() { const q = this.act; if (!q) return 0; const e = this.es[q.v ? 0 : 1]; this.M.par.aro(e.pos.pos.x, this.y0 + 0.4, e.pos.pos.z, '#FFE27A', 2.2, 0.9); return 1; }
  alLimpiar() { if (this.c) this.saca(this.c); }
  robot() { const q = this.act; if (!q || this.vuel) return null; const s = q.v ? -1 : 1; if (this.lado !== s) return { ir: [[this.X(s * 1.6), this.Z(2.6)]] }; this.ap = true; return null; }
}
export { T, abs, osc, hx };
