// La cámara va detrás del corredor, mira hacia adelante y se acomoda a la pantalla vertical u horizontal. También hace tomas de cine.
import * as T from 'three';
import { U } from './luz.js';
const { min, max, abs, sin, exp } = Math;
export const lim = (v, a, b) => max(a, min(b, v)), suave = (a, b, k, dt) => a + (b - a) * (1 - exp(-k * dt));
export class Camara {
  constructor(M) { this.M = M; this.c = M.cam; this.t = new T.Vector3(); this.p = new T.Vector3(); this.q = new T.Vector3(); this.P = new T.Vector3(); this.Q = new T.Vector3(); this.zoom = 1; this.zD = 1; this.temb = 0; this.toma = null; this.kt = 0; this.ini = true; this.vista = null; this.fx = 0; this.baja = 0; this.sigX = 0.78; this.ade = 0; }
  // vista: { v: [fov, alto, atrás, miraY, miraZ], h: [...] } para cada juego
  base() { const a = this.M.w / this.M.h, V = this.vista || {}; if (a < 1) { const b = V.v || [57, 8.6, 11.6, 0.4, -4.6], k = lim((0.5 - a) / 0.08, 0, 1); return [b[0] + 3 * k, b[1] + 0.4 * k, b[2] + 0.6 * k, b[3], b[4]]; } return V.h || [48, 7.4, 9.4, 0.5, -4.4]; }
  plano(pos, mira, f = 42, ya = false) { this.toma = { p: new T.Vector3(...pos), m: new T.Vector3(...mira), f }; if (ya) { this.kt = 1; this.ult = this.toma; } }
  suelta(ya = false) { this.toma = null; if (ya) this.kt = 0; }
  mueve(k = 0.5) { this.temb = min(1, max(this.temb, k)); }
  actualiza(dt, H) {
    const [f0, al, at, my, mz] = this.base(), c = this.c; this.zoom = suave(this.zoom, this.zD, 3, dt); if (H) { if (H.c.piso || this.ini) this.ys = H.y; const y = H.est === 'vuela' ? H.y : H.c.piso ? H.y : max((this.ys ?? 0) - 1.2, H.y - 1.1, min(this.t.y, H.y)), k = this.ini ? 1e4 : 9; this.ade = suave(this.ade, lim(H.c.vz * -0.16, -0.4, 1.3), 2.5, dt); const F = this.foco; this.t.x = suave(this.t.x, F ? F.x + (H.x - F.x) * (F.kx ?? 0.35) : H.x * this.sigX + (this.cx || 0) * (1 - this.sigX), k, dt); this.t.y = suave(this.t.y, F ? F.y ?? 0 : y, this.ini ? 1e4 : 4.5, dt); this.t.z = suave(this.t.z, F ? F.z + (H.z - F.z) * (F.kz ?? 0.35) : H.z - this.ade, k, dt); this.ini = false; }
    const z = this.zoom, P = this.P.set(this.t.x, this.t.y + al * z, this.t.z + at * z), Q = this.Q.set(this.t.x, this.t.y + my, this.t.z + mz); let f = f0; this.kt = suave(this.kt, this.toma ? 1 : 0, this.vk || 3.6, dt); if (this.toma) this.ult = this.toma; if (this.kt > 0.002 && this.ult) { const k = this.kt * this.kt * (3 - 2 * this.kt); P.lerp(this.ult.p, k); Q.lerp(this.ult.m, k); f += (this.ult.f - f) * k; }
    if (this.temb > 0) { this.temb = max(0, this.temb - dt * 1.9); if (!document.documentElement.classList.contains('calma')) { const a = this.temb * this.temb * 0.42, t = this.M.t * 44; P.x += sin(t) * a; P.y += sin(t * 1.3 + 1) * a; Q.x += sin(t * 0.9) * a * 0.5; } }
    if (H && this.kt < 0.5) U.uCor.value.set(0, H.y, H.z, 1); else U.uCor.value.set(0, 0, 1e5, 0); c.position.copy(P); if (abs(c.fov - f) > 0.01) { c.fov = f; c.updateProjectionMatrix(); } c.lookAt(Q); c.updateMatrixWorld(); const L = this.kt > 0.5 && this.ult ? this.ult.m : null; if (L) this.M.foco.set(L.x, L.y, L.z); else this.M.foco.set(this.t.x, this.t.y, this.t.z - 7); this.M.rs = this.rs || 18;
  }
}
