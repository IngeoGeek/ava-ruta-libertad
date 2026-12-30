// Kuntur vuela junto a quien corre, lo anima, lo rescata del agua y da volteretas cuando algo sale bien.
import * as T from 'three';
import { Personaje } from './personajes.js';
import { suave } from './camara.js';
const { min, max, sin, cos, PI, hypot, atan2, sign, abs } = Math, giro = (a, b) => atan2(sin(b - a), cos(b - a));
export class Kuntur {
  constructor(M, ficha) { this.M = M; this.p = new Personaje(M, ficha); this.p.siempre = true; this.pos = this.p.pos; this.p.vuelo = true; this.modo = 'sigue'; this.t = 0; this.lado = -1; this.sitio = null; this.v = new T.Vector3(); }
  pon(x, y, z) { this.pos.set(x, y, z); }
  va(x, y, z, { vel = 5, mira = null } = {}) { this.modo = 'va'; this.d = new T.Vector3(x, y, z); this.vm = vel; this.mir = mira; return new Promise((ok) => { this.lleg = ok; this.tm = 0; }); }
  sigue() { this.modo = 'sigue'; this.lleg?.(); this.lleg = null; }
  pirueta() { this.pir = 0.0001; }
  actualiza(dt, cam, H) {
    this.t += dt; const { p, pos } = this, t = this.t; if (this.modo === 'fijo') { p.actualiza(dt, cam); return; } let tx = pos.x, ty = pos.y, tz = pos.z, k = 5, mir = null;
    if (this.modo === 'va') { tx = this.d.x; ty = this.d.y; tz = this.d.z; k = this.vm; this.tm += dt; if (this.mir) mir = atan2(this.mir.x - pos.x, this.mir.z - pos.z); if (hypot(tx - pos.x, ty - pos.y, tz - pos.z) < 0.45 || this.tm > 4) { const f = this.lleg; this.lleg = null; f?.(); } }
    else if (H && this.sitio) { const S = this.sitio; tx = S.x + sin(t * 0.7) * 0.3; ty = S.y + sin(t * 1.6) * 0.18; tz = S.z; k = 3.4; mir = atan2(H.x - pos.x, H.z - pos.z); }
    else if (H) { const q = this.lado, D = this.lee ? 2.3 : 1.95; tx = H.x + q * D + sin(t * 0.9) * 0.2; ty = H.c.y + (this.lee ? 1.55 : 2) + sin(t * 1.7) * 0.16; tz = H.z + (this.lee ? 0.7 : -0.7) + cos(t * 0.7) * 0.16; k = 5.5; if (H.x * q > 2.6 && this.t - (this.tl || 0) > 1.5) { this.lado = -q; this.tl = this.t; } }
    const ax = pos.x, az = pos.z; pos.x = suave(pos.x, tx, k, dt); pos.y = suave(pos.y, ty, k * 0.8, dt); pos.z = suave(pos.z, tz, k * 1.6, dt); const vx = (pos.x - ax) / max(dt, 1e-3), vz = (pos.z - az) / max(dt, 1e-3), q = hypot(vx, vz);
    const r = mir !== null ? mir : q > 1.8 ? atan2(vx, vz) : H ? PI + (this.mirF ?? 0.5 * -this.lado) : p.rum; p.rum += giro(p.rum, r) * min(1, dt * 6); p.incl = suave(p.incl, min(0.5, q * 0.045), 6, dt); if (this.pir) { this.pir += dt * 1.5; p.rum += dt * 13; pos.y += sin(this.pir * PI) * dt * 2.4; if (this.pir > 1) this.pir = 0; } p.actualiza(dt, cam); void sign; void abs;
  }
  quita() { this.p.quita(); }
}
