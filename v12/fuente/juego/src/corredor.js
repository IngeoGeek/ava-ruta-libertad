// Un corredor: cuerpo con física, estados (correr, saltar, lanzarse, tumbarse, levantarse) y la figura que lo muestra. Sirve igual para el estudiante y para los rivales.
import { Cuerpo } from './fisica.js';
import { Personaje } from './personajes.js';
const { min, max, abs, sin, cos, hypot, exp, atan2, PI, round } = Math, TAU = PI * 2;
export const VEL = 6.3, SALTO = 9.35;
const giro = (a, b) => atan2(sin(b - a), cos(b - a));

export class Corredor {
  constructor(J, ficha, yo = false) {
    this.J = J; this.yo = yo; this.d = ficha; this.p = new Personaje(J.M, ficha); this.p.siempre = yo; this.c = new Cuerpo(J.F); this.c.due = this; this.c.golpea = (s, x, y, z, v) => this.golpe(s, x, y, z, v); this.c.rebota = (s, x, y, z, f) => this.rebote(s, x, y, z, f); this.ix = this.iz = 0; this.vel = VEL; this.fac = 1; this.reinicia();
  }
  reinicia() { this.est = 'pie'; this.te = 0; this.buf = 0; this.coy = 0; this.inm = 0; this.lento = 0; this.turbo = 0; this.meta = 0; this.caidas = 0; this.punto = null; this.lleva = null; this.fijo = false; this.baile = null; this.ani = null; this.p.gesto = null; this.p.mareo = 0; if (this.p.gir) this.p.gir.x = this.p.gir.z = 0; this.p.carga = 0; this.c.libre = false; this.gx = this.gz = 0; this.tGol = -9; this.nGol = 0; this.brinca = 0; this.salvo = false; this.c.salvo = this.c.agarra = false; }
  get x() { return this.c.x; } get y() { return this.c.y; } get z() { return this.c.z; }
  pon(x, y, z, rum = PI) { this.c.pon(x, y, z); this.p.pos.set(x, y, z); this.p.rum = rum; this.p.rumD = null; this.est = 'pie'; this.te = 0; if (this.p.gir) this.p.gir.x = this.p.gir.z = 0; return this; }
  // quien suelta la palanca y está de pie se queda donde está: nadie lo corre de su sitio
  get firme() { return this.yo && !this.fijo && !this.ani && this.est === 'pie' && (!!this.c.piso || this.brinca > 0) && hypot(this.ix, this.iz) < 0.12; }
  // saltito que da solo para dejar pasar una barra por debajo
  brinco() { const c = this.c; if (!c.piso) return; c.despega(); c.vy = 7.4; c.salto = true; this.brinca = 0.8; this.p.golpe = -0.22; this.J.oye?.('salto', this); }
  // algo lo toca mientras está a salvo: se oye y se ve, pero no lo mueve
  aguanta() { if (this.brinca > 0 || this.J.t - (this.tAg ?? -9) < 0.8) return; this.tAg = this.J.t; this.p.golpe = 0.14; this.J.son.fx('boing', 0.35); this.J.M.par.chispas(this.x, this.y + 0.9, this.z, 5, '#FFFFFF', 2); }
  pasa(e) { this.est = e; this.te = 0; }
  salta() { this.buf = 0.15; }
  // de cabeza hacia adelante
  lanza() { const c = this.c, l = hypot(this.ix, this.iz), r = l > 0.2 ? atan2(this.ix, this.iz) : this.p.rum; if (this.lleva) return; c.despega(); const v = min(9.6, hypot(c.vx, c.vz) * 0.55 + 5.6); c.vx = sin(r) * v; c.vz = cos(r) * v; c.vy = max(c.vy * 0.3, 0) + 3.1; this.p.rumD = r; this.pasa('lanza'); this.J.oye?.('lanza', this); }
  // un obstáculo lo manda a volar
  golpe(s, nx, ny, nz, v) {
    if (this.inm > 0 || this.est === 'vuela' || this.est === 'agua' || this.fijo || this.salvo) return; this.tGol = this.J.t; this.nGol++; const c = this.c, f = (s.golpe || 1) * (this.yo ? 0.9 : 1), q = min(11, 3.2 + max(0, v) * 0.72) * f; c.despega(); c.vx = nx * q + s.vx * 0.25; c.vz = nz * q + s.vz * 0.25; c.vy = max(3.6, min(6.6, 3.6 + v * 0.3)) * min(1.1, f); this.pasa('tumbo'); this.dT = 0.72 + min(0.4, v * 0.03); this.inm = 1.5; const l = hypot(c.vx, c.vz) || 1; this.sx = (c.vz / l) * 9; this.sz = (-c.vx / l) * 9; this.p.mareo = 0; this.J.oye?.('golpe', this, v); this.J.M.par.chispas(this.x, this.y + 0.8, this.z, 7, '#FFFFFF', 2.6); this.alGolpe?.(s);
  }
  rebote(s, nx, ny, nz, f) { const c = this.c; if (this.fijo || this.est === 'agua' || this.est === 'vuela') return; if (ny > 0.5) { c.despega(); c.vy = f; this.pasa('pie'); this.inm = max(this.inm, 0.3); c.salto = true; s.tambor?.suena(); this.p.golpe = -0.32; this.J.oye?.('tambor', this); this.J.M.par.aro(this.x, this.y + 0.1, this.z, '#FFE9A8', 1.6, 0.35); return; } c.despega(); c.vx = c.vx * 0.3 + nx * f; c.vz = c.vz * 0.3 + nz * f; if (f > 4) { this.tGol = this.J.t; this.nGol++; c.vy = max(c.vy, 2.6); this.pasa('tumbo'); this.dT = 0.5; const l = f || 1; this.sx = (c.vz / l) * 7; this.sz = (-c.vx / l) * 7; this.inm = 0.8; this.J.oye?.('boing', this); } }
  empujon(vx, vz, vy = 3) { if (this.inm > 0 || this.fijo) return; const c = this.c; c.despega(); c.vx += vx; c.vz += vz; c.vy = max(c.vy, vy); this.pasa('tumbo'); this.dT = 0.5; this.inm = 1; this.sx = vz * 1.1; this.sz = -vx * 1.1; }
  // paso fijo
  paso(dt) {
    const c = this.c; this.te += dt; this.buf -= dt; this.inm = max(0, this.inm - dt); this.lento = max(0, this.lento - dt); this.turbo = max(0, this.turbo - dt); if (this.fijo || this.ani) return; let ix = this.ix, iz = this.iz; const l = hypot(ix, iz); if (l > 1) { ix /= l; iz /= l; }
    const s = c.piso, vm = this.vel * this.fac * (this.lento > 0 ? 0.36 : 1) * (this.turbo > 0 ? 1.5 : 1) * (this.lleva ? 0.92 : 1); let k;
    switch (this.est) {
      case 'pie': k = s ? (s.hielo ? 2 : 13) : 4.6; c.vx += (ix * vm - c.vx) * (1 - exp(-k * dt)); c.vz += (iz * vm - c.vz) * (1 - exp(-k * dt)); if (l > 0.12) this.p.rumD = atan2(ix, iz); this.coy = s ? 0.1 : this.coy - dt; if (s) c.salto = false; if (this.buf > 0) { if (this.coy > 0 && !c.salto) { c.despega(); c.vy = SALTO * (this.lento > 0 ? 0.8 : 1); c.salto = true; this.coy = 0; this.buf = 0; this.p.golpe = -0.24; this.J.oye?.('salto', this); this.J.M.par.polvo(this.x, this.y, this.z, this.yo ? 5 : 2, '#FFFFFF'); } else if (!s && c.aire > 0.12 && !this.lleva) { this.buf = 0; this.lanza(); } } break;
      case 'lanza': k = 0.7; c.vx += (ix * vm - c.vx) * (1 - exp(-k * dt)); c.vz += (iz * vm - c.vz) * (1 - exp(-k * dt)); if (s) { this.pasa('panza'); this.p.golpe = 0.2; this.J.oye?.('panza', this); this.J.M.par.polvo(this.x, this.y, this.z, 4, '#FFFFFF'); } break;
      case 'panza': k = s?.hielo ? 0.6 : 3.0; c.vx *= exp(-k * dt); c.vz *= exp(-k * dt); if (this.te > 0.5 || (this.te > 0.16 && hypot(c.vx, c.vz) < 2)) this.pasa('sube'); break;
      case 'tumbo': k = s ? 2.6 : 0.3; c.vx *= exp(-k * dt); c.vz *= exp(-k * dt); if (this.te > this.dT && (s || this.te > 2.4)) { this.pasa('sube'); this.p.mareo = 0.9; } break;
      case 'sube': k = 9; c.vx += (ix * vm * 0.45 - c.vx) * (1 - exp(-k * dt)); c.vz += (iz * vm * 0.45 - c.vz) * (1 - exp(-k * dt)); if (this.te > 0.26) this.pasa('pie'); break;
      default: break;
    }
    const a0 = !c.piso, v0 = c.vy; if (this.yo) { c.agarra = this.firme; c.salvo = this.salvo; } c.paso(dt); if (this.brinca > 0) this.brinca = c.piso ? 0 : this.brinca - dt; if (c.piso && a0 && v0 < -4) { this.p.golpe = min(0.32, -v0 * 0.026); if (this.yo) this.J.oye?.('cae', this, -v0); this.J.M.par.polvo(this.x, this.y, this.z, this.yo ? 5 : 2, '#FFFFFF'); }
    if (c.y < c.F.agua - 0.1 && this.est !== 'agua') { this.pasa('agua'); this.caidas++; c.vx *= 0.2; c.vz *= 0.2; this.J.oye?.('agua', this); this.J.chapuzon?.(this.x, this.z); this.alAgua?.(); }
  }
  // cuadro a cuadro: figura
  dibuja(dt, cam) {
    const { p, c } = this; if (this.ani) { this.ani(dt); } const q = p.pos; q.set(c.x, c.y, c.z); p.vy = c.vy; const h = hypot(c.vx, c.vz), g = p.gir || (p.gir = { x: 0, y: 0, z: 0 }); p.vel = this.est === 'pie' && c.piso && !this.fijo ? min(h, 9) * (hypot(this.ix, this.iz) < 0.1 && h < 1.5 ? 0 : 1) : 0;
    p.pose = this.baile ? 'baila' : this.pose || (this.est === 'pie' ? (c.piso || c.aire < 0.09 ? 'pie' : 'aire') : this.est === 'agua' ? 'tumbo' : this.est === 'vuela' ? 'cuelga' : this.est); if (this.baile) p.baile = this.baile; p.carga = this.lleva ? 1 : 0;
    if (this.est === 'tumbo') { g.x += this.sx * dt * (c.piso ? 0.62 : 1); g.z += this.sz * dt * (c.piso ? 0.62 : 1); } else { const m = 1 - exp(-15 * dt); g.x -= (g.x - round(g.x / TAU) * TAU) * m; g.z -= (g.z - round(g.z / TAU) * TAU) * m; if (this.est !== 'agua' && abs(giro(0, g.x)) < 0.02 && abs(giro(0, g.z)) < 0.02) g.x = g.z = 0; }
    if (this.rumF != null) p.rumD = this.rumF; p.actualiza(dt, cam); if (this.lleva) { const L = this.lleva, y = c.y + 1.86 + (p.vel > 1 ? abs(sin(p.fase)) * 0.06 : 0); L.k = min(1, (L.k ?? 0) + dt * 6); const e = L.k; L.pon(L.ox + (c.x + sin(p.rum) * 0.1 - L.ox) * e, L.oy + (y - L.oy) * e, L.oz + (c.z + cos(p.rum) * 0.1 - L.oz) * e, p.rum); }
    // la estela: un color por cada página completa del álbum
    if (this.yo && p.vel > 3.5 && (this.pe = (this.pe || 0) - dt) < 0) { this.pe = 0.05; const E = (this.J.estela ||= this.J.est.estela); if (E.length) this.J.M.par.pon({ x: c.x + (Math.random() - 0.5) * 0.5, y: c.y + 0.25 + Math.random() * 0.7, z: c.z + 0.1, vx: 0, vy: 0.35, vz: 0.6, t: 0, s: 0.16, s1: 0.02, v: 0.7, c: E[(this.ne = (this.ne || 0) + 1) % E.length], a: 0.9, b: 0.6 }); }
    if (c.piso && p.vel > 4.5 && this.est === 'pie' && (this.pv = (this.pv || 0) - dt) < 0) { this.pv = this.yo ? 0.15 : 0.32; this.J.M.par.polvo(c.x, c.y, c.z, 1, this.turbo > 0 ? '#FFE27A' : '#FFFFFF'); if (this.yo) this.J.oye?.('paso', this); } if (this.turbo > 0 && this.yo && Math.random() < dt * 40) this.J.M.par.pon({ x: c.x, y: c.y + 0.7, z: c.z + 0.3, vx: (Math.random() - 0.5), vy: 0.4, vz: 3, t: 1, s: 0.18, s1: 0, v: 0.5, c: '#FFD75A', b: 1 });
  }
  toma(o) { this.lleva = o; o.k = 0; o.ox = o.x; o.oy = o.y; o.oz = o.z; }
  suelta() { const o = this.lleva; this.lleva = null; return o; }
  haz(g, s) { this.p.haz(g, s); }
  quita() { this.p.quita(); }
}
// dos corredores no caben en el mismo sitio: se empujan. Al estudiante lo mueven poco cuando corre y nada cuando está quieto
export function empujones(L, J) { for (let i = 0; i < L.length; i++) { const a = L[i]; if (a.fijo || a.ani || a.est === 'agua') continue; for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (b.fijo || b.ani || b.est === 'agua') continue; const dx = b.x - a.x, dz = b.z - a.z, dy = b.y - a.y; if (abs(dy) > 1.1) continue; const q = dx * dx + dz * dz; if (q > 0.5 || q < 1e-6) continue; const d = Math.sqrt(q), m = (0.707 - d) * 0.5, nx = dx / d, nz = dz / d; const fa = a.yo && a.firme, fb = b.yo && b.firme, ka = a.yo ? (fa ? 0 : 0.3) : fb ? 2 : 1, kb = b.yo ? (fb ? 0 : 0.3) : fa ? 2 : 1; a.c.x -= nx * m * ka; a.c.z -= nz * m * ka; b.c.x += nx * m * kb; b.c.z += nz * m * kb; const va = a.c.vx * nx + a.c.vz * nz, vb = b.c.vx * nx + b.c.vz * nz, r = va - vb; if (r > 0.6) { a.c.vx -= nx * r * 0.32 * ka; a.c.vz -= nz * r * 0.32 * ka; b.c.vx += nx * r * 0.32 * kb; b.c.vz += nz * r * 0.32 * kb; if (a.est === 'lanza' && r > 5 && !b.yo) { b.empujon(nx * 4, nz * 4); J.oye?.('golpe', b, 5); } if (b.est === 'lanza' && r > 5 && !a.yo) { a.empujon(-nx * 4, -nz * 4); J.oye?.('golpe', a, 5); } } } } }
export { giro };
