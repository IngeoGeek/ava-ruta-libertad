// El aprendiz: correr, saltar, planear con Kuntur, cargar piezas y volver si cae a la niebla. También la cámara y el vuelo de Kuntur.
import * as T from 'three';
import { U } from './luz.js';
import { Personaje } from './personajes.js';
import { Isla } from './isla.js';
const { min, max, sin, cos, abs, PI, hypot } = Math, TAU = PI * 2;
const lim = (v, a, b) => max(a, min(b, v)), suave = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt)), giro = (a, b) => Math.atan2(sin(b - a), cos(b - a));

export class Heroe {
  constructor(M, ficha) { this.M = M; this.p = new Personaje(M, { ...ficha, yo: true }); this.p.siempre = true; this.pos = this.p.pos; this.v = new T.Vector3(); this.suelo = null; this.seguro = new T.Vector3(); this.aire = 0; this.coy = 0; this.buf = 0; this.plan = 0; this.maxPlan = 1.7; this.gas = 1.7; this.vel = 5.4; this.carga = null; this.inv = 0; this.atur = 0; this.activo = true; this.ent = { x: 0, z: 0, salto: false }; this.ev = () => {}; this.rebote = 0; this.esc = 0; this.dir = 0; this.y0 = 0; }
  pon(x, z, rum = 0, y = null) { this.pos.set(x, y ?? this.M.altura(x, z), z); this.p.rum = rum; this.p.rumD = null; this.v.set(0, 0, 0); this.seguro.copy(this.pos); this.suelo = null; }
  salta() { this.buf = 0.14; }
  empuja(dx, dz, f = 6) { const l = hypot(dx, dz) || 1; this.v.x = (dx / l) * f; this.v.z = (dz / l) * f; this.v.y = max(this.v.y, 4); this.atur = 0.28; this.suelo = null; }
  actualiza(dt, cam) {
    const { M, p, pos, v, ent } = this, act = this.activo && this.atur <= 0; this.atur = max(0, this.atur - dt); this.inv = max(0, this.inv - dt); this.buf -= dt; let ix = act ? ent.x : 0, iz = act ? ent.z : 0; const l = hypot(ix, iz); if (l > 1) { ix /= l; iz /= l; }
    const s = this.suelo, vm = this.vel * (this.carga ? 0.94 : 1), ac = s ? 14 : 7.5; if (this.atur <= 0) { v.x = suave(v.x, ix * vm, ac, dt); v.z = suave(v.z, iz * vm, ac, dt); }
    // salto, con un margen después del borde
    this.coy = s ? 0.11 : this.coy - dt; if (this.buf > 0 && this.coy > 0 && act) { v.y = 7.7; this.buf = 0; this.coy = 0; this.suelo = null; this.salt = 1; this.ev('salto'); M.par.polvo(pos.x, pos.y, pos.z, 5); p.golpe = -0.18; }
    if (!this.suelo) { if (this.salt && !ent.salto && v.y > 3) { v.y *= 0.55; this.salt = 0; } const pl = ent.salto && v.y < 0.6 && this.gas > 0 && act && this.aire > 0.12; if (pl) { if (!this.plan) this.ev('planea'); this.gas -= dt; v.y = suave(v.y, -1.25, 9, dt); } else v.y -= 21 * dt; this.plan = pl ? 1 : 0; v.y = max(v.y, -17); this.aire += dt; } else { this.plan = 0; this.aire = 0; this.gas = this.maxPlan; }
    // mover y chocar
    let x = pos.x + v.x * dt, z = pos.z + v.z * dt; if (s && s.dx !== undefined) { x += s.dx; z += s.dz; } if (!this.libre) [x, z] = M.choca(x, z, pos.y, 0.3);
    if (this.cerco) { const c = this.cerco, dx = x - c.x, dz = z - c.z, d = hypot(dx, dz); if (d > c.r) { x = c.x + (dx / d) * c.r; z = c.z + (dz / d) * c.r; } }
    pos.x = x; pos.z = z; const y1 = pos.y + v.y * dt, h = M.piso(x, z, max(pos.y, y1), this.suelo ? 0.46 : 0.12);
    if (h && ((this.suelo && y1 <= h.h + 0.3 && v.y <= 0.01) || (!this.suelo && v.y <= 0 && y1 <= h.h + 0.02))) {
      if (!this.suelo) { const cae = -v.y; if (cae > 3) { this.ev('cae', cae); M.par.polvo(x, h.h, z, min(9, 2 + cae * 0.6 | 0)); p.golpe = min(0.3, cae * 0.028); } if (h.s.bota) { v.y = 11.6; pos.y = h.h + 0.02; this.salt = 0; this.gas = this.maxPlan; h.s.golpe = 1; this.ev('tambor', h.s); this.suelo = null; p.golpe = -0.3; } else { v.y = 0; pos.y = h.h; this.suelo = h.s; h.s.pisa?.(this); } } else { pos.y = suave(pos.y, h.h, 26, dt); if (abs(pos.y - h.h) < 0.02) pos.y = h.h; v.y = 0; this.suelo = h.s; }
    } else { pos.y = y1; if (this.suelo) { this.suelo = null; this.aire = 0; } }
    const S = this.suelo; if (S instanceof Isla && S.borde(x, z) > 0.9 && !S.sinSeguro) this.seguro.copy(pos); else if (S && S.seguro) this.seguro.copy(pos); if (S?.isla || S instanceof Isla) this.isla = S.isla || S;
    if (pos.y < (this.isla?.y ?? 0) - 8.5 && !this.cayendo) { this.cayendo = true; this.ev('niebla'); }
    // figura
    const q = hypot(v.x, v.z); if (q > 0.6 && this.atur <= 0 && !this.mirando) p.rumD = Math.atan2(v.x, v.z); else if (this.mirando) p.rumD = Math.atan2(this.mirando.x - pos.x, this.mirando.z - pos.z); p.vel = this.suelo ? q : 0; p.aire = suave(p.aire, this.suelo ? 0 : this.plan ? 0.35 : 0.8, 14, dt); p.carga = suave(p.carga, this.carga || this.plan ? 1 : 0, 14, dt); if (this.plan) { p.incl = suave(p.incl, 0.24, 8, dt); } else p.incl = suave(p.incl, 0, 10, dt);
    p.sq = (p.sq || 0) + ((p.golpe || 0) - (p.sq || 0)) * min(1, dt * 26); p.golpe = suave(p.golpe || 0, 0, 13, dt); const e = p.d.alto || 1; p.esc0 = e; p.apl = p.sq; p.ver(this.inv <= 0 || (this.inv * 12 | 0) % 2 === 0); p.actualiza(dt, cam); U.uHe.value.set(pos.x, pos.y, pos.z);
    if (this.carga) { const c = this.carga, k = min(1, (c.tk = (c.tk ?? 0) + dt * 7)); const bx = pos.x + sin(p.rum) * 0.06, bz = pos.z + cos(p.rum) * 0.06, by = pos.y + 1.62 + (this.suelo ? abs(sin(p.fase)) * 0.05 * p.andar : 0); c.pos.set(c.ox + (bx - c.ox) * k, c.oy + (by - c.oy) * k + sin(k * PI) * 0.45, c.oz + (bz - c.oz) * k); c.rum = c.rum + giro(c.rum, p.rum) * min(1, dt * 12); }
    // polvo al correr
    if (S && q > 4 && (this.pv = (this.pv || 0) - dt) < 0) { this.pv = 0.17; M.par.polvo(pos.x - v.x * 0.05, pos.y, pos.z - v.z * 0.05, 1); this.ev('paso'); }
  }
  toma(c) { this.carga = c; c.tk = 0; c.ox = c.pos.x; c.oy = c.pos.y; c.oz = c.pos.z; }
  suelta() { const c = this.carga; this.carga = null; return c; }
  quita() { this.p.quita(); }
}

// ---------------------------------------------------------------- cámara: siempre mira al norte
export class Camara {
  constructor(M) { this.M = M; this.c = M.cam; this.t = new T.Vector3(); this.p = new T.Vector3(); this.k = 1; this.zoom = 1; this.zD = 1; this.adel = new T.Vector3(); this.foco = null; this.peso = 0; this.pD = 0; this.pesoX = 0; this.pX = 0; this.temb = 0; this.toma = null; this.kt = 0; this.alto = 0; this.ini = true; this.giro = 0; this.zX = 1; this.baja = this.bajaD = 0; }
  // en pantallas bajas la tarjeta se come el espacio: la escena se aleja un poco y baja para caber entre la tarjeta y los botones
  hueco(tope, pie) {
    const { w, h } = this.M, r = this.ref; this.zX = 1; this.bajaD = 0; if (!this.foco || !r) return;
    if (w < h) { const z = (this.zX = lim((((744 - r) * h) / 844) / max(120, h - 100 - tope), 1, r > 250 ? 1.32 : 1.2)); this.bajaD = lim(tope / 2 - 50 - ((r / 2 - 50) * h) / 844 / z, 0, h * 0.16); }
    else if (h < 480 && pie) { const z = (this.zX = lim((((328 - r) * h) / 390) / max(80, h - 62 - pie), 1, 1.3)); this.bajaD = lim(19 - pie / 2 - ((19 - r / 2) * h) / 390 / z, h * -0.12, 0); }
  }
  base() { const a = this.M.w / this.M.h; if (a < 1) { const k = lim((a - 0.42) / 0.5, 0, 1); return { f: 50 - 6 * k, y: 12.4 - 1.6 * k, z: 10.8 - 0.6 * k, ty: 0.2, tz: 0.7 }; } return { f: 40, y: 10.6, z: 11.6, ty: 0.7, tz: -0.5 }; }
  // toma de cine: de un punto a otro en algunos segundos
  plano(pos, mira, f = 40) { this.toma = { p: new T.Vector3(...pos), m: new T.Vector3(...mira), f }; }
  suelta() { this.toma = null; }
  actualiza(dt, H) {
    const b = this.base(), c = this.c; this.zoom = suave(this.zoom, this.zD * this.zX, 3, dt); this.baja = suave(this.baja, this.bajaD, 3, dt); this.peso = suave(this.peso, this.pD, 3, dt); this.pesoX = suave(this.pesoX, this.pX, 3, dt); if (H) { const vx = H.v.x, vz = H.v.z; this.adel.x = suave(this.adel.x, vx * 0.22, 2.2, dt); this.adel.z = suave(this.adel.z, vz * 0.26, 2.2, dt); const y = H.suelo ? H.pos.y : max(H.pos.y - 1.2, min(this.t.y, H.pos.y)), q = this.t, k = this.ini ? 1e4 : 7; let tx = H.pos.x + this.adel.x, tz = H.pos.z + this.adel.z; if (this.foco) { tx += (this.foco.x - tx) * this.pesoX; tz += (this.foco.z - tz) * this.peso; } q.x = suave(q.x, tx, k, dt); q.z = suave(q.z, tz, k, dt); q.y = suave(q.y, y, this.ini ? 1e4 : 4, dt); this.ini = false; }
    const z = this.zoom, P = this.p.set(this.t.x, this.t.y + b.y * z, this.t.z + b.z * z + b.tz), mx = this.t.x, my = this.t.y + b.ty, mz = this.t.z + b.tz; this.kt = suave(this.kt, this.toma ? 1 : 0, 3.4, dt); if (this.toma) this.ult = this.toma; let f = b.f; const Q = this._q || (this._q = new T.Vector3()); Q.set(mx, my, mz); if (this.kt > 0.002 && this.ult) { const k = this.kt * this.kt * (3 - 2 * this.kt); P.lerp(this.ult.p, k); Q.lerp(this.ult.m, k); f += (this.ult.f - f) * k; }
    if (this.temb > 0) { this.temb = max(0, this.temb - dt * 1.8); const a = this.temb * this.temb * 0.4, t = this.M.t * 42; P.x += sin(t) * a; P.y += sin(t * 1.3 + 1) * a; Q.x += sin(t * 0.9) * a * 0.5; }
    c.position.copy(P); const dy = Math.round(this.baja * (1 - this.kt) * 2) / 2, K = dy * 1e8 + this.M.w * 1e4 + this.M.h; if (c.fov !== f || K !== this.vK) { c.fov = f; this.vK = K; if (abs(dy) > 0.4) c.setViewOffset(this.M.w, this.M.h, 0, -dy, this.M.w, this.M.h); else if (c.view?.enabled) c.clearViewOffset(); else c.updateProjectionMatrix(); } c.lookAt(Q); c.updateMatrixWorld(); this.M.foco.set(this.t.x, this.t.y, this.t.z - 1.5); this.M.rs = this.M.w < this.M.h ? 13.5 * z : 15.5 * z;
  }
  mueve(k = 0.5) { this.temb = min(1, max(this.temb, k)); }
}

// ---------------------------------------------------------------- Kuntur vuela al lado, sostiene al planear, señala y da aletazos
export class Kuntur {
  constructor(M, ficha) { this.M = M; this.p = new Personaje(M, ficha); this.p.siempre = true; this.pos = this.p.pos; this.p.vuelo = true; this.v = new T.Vector3(); this.modo = 'sigue'; this.t = 0; this.k = ficha.alto || 0.74; this.rumbo = 0; this.lado = -1; }
  pon(x, y, z) { this.pos.set(x, y, z); this.v.set(0, 0, 0); }
  // vuela hasta un punto; avisa al llegar
  va(x, y, z, { vel = 9, mira = null } = {}) { this.modo = 'va'; this.d = new T.Vector3(x, y, z); this.vm = vel; this.mir = mira; return new Promise((ok) => { this.lleg = ok; this.tm = 0; }); }
  sigue() { this.modo = 'sigue'; this.lleg?.(); this.lleg = null; }
  // giro completo de celebración
  pirueta() { this.pir = 0.0001; }
  aletazo(x, y, z, fn) { this.at = { x, y, z, t: 0, fn, ox: this.pos.x, oy: this.pos.y, oz: this.pos.z, h: 0 }; }
  actualiza(dt, cam, H) {
    this.t += dt; const { p, pos, v } = this, t = this.t; let tx, ty, tz, k = 5.5, mir = null; const h = H?.pos;
    if (this.at) { const a = this.at; a.t += dt; const q = min(1, a.t / 0.26), w = min(1, max(0, (a.t - 0.26) / 0.34)); if (q < 1) { pos.set(a.ox + (a.x - a.ox) * q, a.oy + (a.y + 0.9 - a.oy) * q + sin(q * PI) * 0.5, a.oz + (a.z - a.oz) * q); } else { if (!a.h) { a.h = 1; a.fn?.(); } pos.y += dt * 3 * (1 - w); } p.rum = Math.atan2(a.x - a.ox, a.z - a.oz); p.incl = 0.5 * sin(q * PI) - 0.5 * (1 - w) * (q >= 1 ? 1 : 0); v.set(0, 0, 0); if (w >= 1) { this.at = null; p.incl = 0; } }
    else {
      if (this.modo === 'fijo') { p.actualiza(dt, cam); return; }
      if (H && H.plan && this.modo === 'sigue') { tx = h.x - sin(H.p.rum) * 0.05; ty = h.y + 1.72; tz = h.z - cos(H.p.rum) * 0.05; k = 22; mir = H.p.rum; }
      else if (this.modo === 'va') { tx = this.d.x; ty = this.d.y; tz = this.d.z; k = 4.2; this.tm += dt; if (this.mir) mir = Math.atan2(this.mir.x - pos.x, this.mir.z - pos.z); if (hypot(tx - pos.x, ty - pos.y, tz - pos.z) < 0.45 || this.tm > 4) { const f = this.lleg; this.lleg = null; f?.(); } }
      else if (h) { const q = this.lado; tx = h.x + q * 1.15 + sin(t * 0.9) * 0.18; ty = h.y + 1.35 + sin(t * 1.7) * 0.13; tz = h.z - 0.35 + cos(t * 0.7) * 0.14; k = 4.6; if (abs(h.x + q * 1.15 - pos.x) > 6) this.lado = Math.sign(pos.x - h.x) || 1; }
      else { tx = pos.x; ty = pos.y; tz = pos.z; }
      const vx = pos.x, vz = pos.z; pos.x = suave(pos.x, tx, k, dt); pos.y = suave(pos.y, ty, k, dt); pos.z = suave(pos.z, tz, k, dt); const mvx = (pos.x - vx) / max(dt, 1e-3), mvz = (pos.z - vz) / max(dt, 1e-3), q = hypot(mvx, mvz); v.set(mvx, 0, mvz);
      const r = mir !== null ? mir : q > 1.6 ? Math.atan2(mvx, mvz) : H ? H.p.rum * 0 + (this.mirF ?? 0.25 * -this.lado) : p.rum; p.rum += giro(p.rum, r) * min(1, dt * 7); p.incl = suave(p.incl, min(0.55, q * 0.05), 6, dt); if (this.pir) { this.pir += dt * 1.5; p.rum += dt * 13; pos.y += sin(this.pir * PI) * dt * 2; if (this.pir > 1) this.pir = 0; }
    }
    p.actualiza(dt, cam);
  }
  quita() { this.p.quita(); }
}
export { lim, suave, giro, TAU };
