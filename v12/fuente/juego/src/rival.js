// Rivales del computador: siguen la pista, saltan, se equivocan y se caen. No son expertos: a veces corren todos para el lado que no es.
import { Corredor, VEL } from './corredor.js';
import { Aspa } from './pista.js';
const { min, max, abs, hypot, random, PI, sin } = Math;
export class Rival extends Corredor {
  constructor(J, ficha, i) { super(J, ficha, false); this.i = i; this.hab = 0.5; this.n = 0; this.ti = 0; this.ax = 0; }
  prepara(P, { hab = 0.5, carril = 0.5 } = {}) { this.P = P; this.hab = hab; this.car = carril; this.car0 = carril; this.n = 0; this.ti = random() * 0.1; this.trab = 0; this.zu = 1e9; this.quieto = 0; this.dest = null; this.base = 0.9 + 0.12 * hab + random() * 0.04; this.fac = this.base; return this; }
  // va hacia un punto; devuelve qué tan lejos está
  hacia(x, z, f = 1) { const dx = x - this.x, dz = z - this.z, d = hypot(dx, dz); if (d < 0.18) { this.ix = this.iz = 0; return d; } const k = f * min(1, d / 0.7); this.ix = (dx / d) * k; this.iz = (dz / d) * k; return d; }
  para() { this.ix = this.iz = 0; }
  piensa(dt) {
    if (this.fijo || this.ani) return; this.ti -= dt; const J = this.J; if (this.est === 'agua') { if (this.te > 0.9 + this.i * 0.05) this.vuelve(); return; } if (this.ti > 0) return; const paso = 0.066; this.ti = paso;
    if (this.dest) { const D = this.dest, d = this.hacia(D.x, D.z, D.f ?? 1); this._peligros(); if (d < (D.r ?? 0.4)) D.llega?.(this); return; }
    const N = this.P?.nav, q = N?.[this.n]; if (!q) { if (!N?.length) { this.para(); return; } this.hacia(this.P.x + (this.car - 0.5) * 5, this.z - 6); return; }
    if (q.hace) { if (q.hace(this, paso)) return; this.n++; return; }
    let tx; if (q.xs) { if (this._xn !== this.n) { this._xn = this.n; const c = this.P.x + (this.car - 0.5) * 7; const L = q.xs.map((x, i) => [abs(x - c) + random() * 1.6, i]).sort((a, b) => a[0] - b[0]); this._x = q.xs[L[0][1]]; } tx = this._x; } else tx = q.x0 + (q.x1 - q.x0) * this.car; if (q.f) tx = q.f(this) ?? tx; tx += this.ax;
    const dz = q.z - this.z, dx = tx - this.x, listo = !q.espera || q.espera(this, max(0, -dz) / VEL);
    if (dz > -0.3 && !(q.salta && !this.c.piso && dz > -0.3 && !this.ya)) { if (listo) { if (q.salta && this.c.piso) { if (abs(dx) > 1.1 && !q.suelto) { this.hacia(tx, q.z + 0.5); return; } if (random() < 0.045 * (1 - this.hab)) this.ax = 0; else this.salta(); this.sal2 = q.lanza ? 0.42 : 0; } this.n++; this.ax = 0; this.car = max(0.04, min(0.96, this.car + (random() - 0.5) * 0.16)); } else { this.para(); this.pose = 'espera'; return; } }
    else if (!listo && dz > -1.1) { this.para(); return; }
    this.pose = null; const l = hypot(dx * 1.25, dz) || 1; this.ix = max(-1, min(1, (dx * 1.25) / l)); this.iz = min(-0.25, dz / l); if (q.recto) { this.ix = max(-1, min(1, dx * 1.6)); }
    if (this.sal2 > 0 && (this.sal2 -= paso) <= 0 && !this.c.piso) this.salta(); this._peligros();
    // si se queda trabado, cambia de carril o salta
    if (this.z < this.zu - 0.4) { this.zu = this.z; this.trab = 0; } else if ((this.trab += paso) > 1.5) { this.trab = 0; this.car = random(); this.ax = (random() - 0.5) * 2; if (this.c.piso) this.salta(); if ((this.nt = (this.nt || 0) + 1) > 4) { this.nt = 0; this.pasa('agua'); } }
    // que la carrera se mantenga reñida
    const y = J.yoC, D = y ? this.z - y.z : 0; this.fac = this.base * (D < -16 ? 0.8 : D < -8 ? 0.92 : D > 24 ? 1.2 : D > 10 ? 1.08 : 1); void sin;
  }
  _peligros() { if (!this.c.piso || this.est !== 'pie') return; for (const o of this.P.ob) { if (!(o instanceof Aspa) || abs(o.z - this.z) > o.L + 1 || abs(o.y - this.y) > 2) continue; const t = o.llega(this.x + this.c.vx * 0.14, this.z + this.c.vz * 0.14); if (t < 0.24) { if (this.uA !== o || J_t(this) - this.tA > 0.9) { this.uA = o; this.tA = J_t(this); if (random() < 0.5 + 0.48 * this.hab) this.salta(); } } } }
  // vuelve a la pista colgado de una sombrilla
  vuelve() { const p = this.punto || this.P.pts[0] || { x: 0, y: 0, z: 0 }, x = p.x + (random() - 0.5) * 4; this.c.pon(x, p.y + 4.2, p.z + (random() - 0.5) * 1.4); this.c.peso = 0.3; this.pasa('pie'); this.pose = 'cuelga'; this.zu = this.z; this.J.M.par.humo(x, p.y + 4.6, p.z, 5, '#FFFFFF', 0.7); this.p.rum = PI; this.n = p.n ?? this.n; const c = this.c, f = () => { if (c.piso || c.aire > 2.4) { c.peso = 1; this.pose = null; return true; } return false; }; this.J.cuando(f); }
}
const J_t = (r) => r.J.t;
