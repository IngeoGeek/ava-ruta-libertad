// Física de juguete: cajas giradas, bolas y cilindros que pueden moverse, y corredores hechos de dos bolas apiladas.
// Todo va a paso fijo (1/60 s), de modo que se juega igual en un celular lento que en uno rápido.
const { min, max, abs, sqrt, sin, cos, hypot, floor, ceil } = Math;
export const GRAV = 26, PASO = 1 / 60;
const C = { d: 0, x: 0, y: 1, z: 0 };   // último contacto: hondura y dirección para salir

export class Solido {
  // t: 0 caja (a, b, c: medios lados) · 1 bola (a: radio) · 2 cilindro de pie (a: radio, b: medio alto)
  constructor(t, x, y, z, a, b = a, c = a, o = {}) { this.t = t; this.x = x; this.y = y; this.z = z; this.a = a; this.b = b; this.c = c; this.vx = this.vy = this.vz = this.wx = this.wy = this.wz = 0; this.movil = false; this.off = false; Object.assign(this, o); this.gira(o.rx || 0, o.ry || 0, o.rz || 0); this.rad = t === 0 ? hypot(a, b, c) : t === 1 ? a : hypot(a, b); }
  gira(rx, ry, rz) { const cx = cos(rx), sx = sin(rx), cy = cos(ry), sy = sin(ry), cz = cos(rz), sz = sin(rz); this.X = [cy * cz + sy * sx * sz, cx * sz, cy * sx * sz - sy * cz]; this.Y = [sy * sx * cz - cy * sz, cx * cz, sy * sz + cy * sx * cz]; this.Z = [sy * cx, -sx, cy * cx]; return this; }
  // lleva el sólido a otro lugar y calcula su velocidad
  va(x, y, z, dt) { if (dt > 0) { this.vx = (x - this.x) / dt; this.vy = (y - this.y) / dt; this.vz = (z - this.z) / dt; } this.x = x; this.y = y; this.z = z; return this; }
  // velocidad de la superficie en un punto
  vel(px, py, pz, o) { const x = px - this.x, y = py - this.y, z = pz - this.z; o[0] = this.vx + this.wy * z - this.wz * y; o[1] = this.vy + this.wz * x - this.wx * z; o[2] = this.vz + this.wx * y - this.wy * x; if (this.cinta) { o[0] += this.cinta[0]; o[2] += this.cinta[1]; } return o; }
  // ¿una bola toca este sólido? Deja en C por dónde y cuánto hay que sacarla
  toca(px, py, pz, r) {
    const dx = px - this.x, dy = py - this.y, dz = pz - this.z;
    if (this.t === 1) { const R = this.a + r, q = dx * dx + dy * dy + dz * dz; if (q >= R * R) return false; const d = sqrt(q) || 1e-5; C.d = R - d; C.x = dx / d; C.y = dy / d; C.z = dz / d; return true; }
    if (this.t === 2) { const h = hypot(dx, dz), ey = abs(dy) - this.b, eh = h - this.a; if (ey >= r || eh >= r) return false; if (eh <= 0 && ey <= 0) { if (-ey < -eh) { C.d = r - ey; C.x = C.z = 0; C.y = dy < 0 ? -1 : 1; } else { C.d = r - eh; C.x = dx / (h || 1); C.z = dz / (h || 1); C.y = 0; } return true; } if (eh <= 0) { C.d = r - ey; C.x = C.z = 0; C.y = dy < 0 ? -1 : 1; return true; } if (ey <= 0) { C.d = r - eh; C.x = dx / h; C.z = dz / h; C.y = 0; return true; } const d = hypot(eh, ey); if (d >= r) return false; C.d = r - d; C.x = (dx / h) * (eh / d); C.z = (dz / h) * (eh / d); C.y = ((dy < 0 ? -1 : 1) * ey) / d; return true; }
    const { X, Y, Z, a, b, c } = this, lx = dx * X[0] + dy * X[1] + dz * X[2], ly = dx * Y[0] + dy * Y[1] + dz * Y[2], lz = dx * Z[0] + dy * Z[1] + dz * Z[2], qx = max(-a, min(a, lx)), qy = max(-b, min(b, ly)), qz = max(-c, min(c, lz)); let ex = lx - qx, ey = ly - qy, ez = lz - qz; const q = ex * ex + ey * ey + ez * ez; if (q >= r * r) return false;
    if (q > 1e-9) { const d = sqrt(q); C.d = r - d; ex /= d; ey /= d; ez /= d; } else { const px2 = a - abs(lx), py2 = b - abs(ly), pz2 = c - abs(lz); ex = ey = ez = 0; if (py2 <= px2 && py2 <= pz2) { ey = ly < 0 ? -1 : 1; C.d = r + py2; } else if (px2 <= pz2) { ex = lx < 0 ? -1 : 1; C.d = r + px2; } else { ez = lz < 0 ? -1 : 1; C.d = r + pz2; } }
    C.x = ex * X[0] + ey * Y[0] + ez * Z[0]; C.y = ex * X[1] + ey * Y[1] + ez * Z[1]; C.z = ex * X[2] + ey * Y[2] + ez * Z[2]; return true;
  }
}

const CEL = 4;
export class Fisica {
  constructor() { this.limpia(); }
  limpia() { this.cel = new Map(); this.mov = []; this.fij = []; this.agua = -5; this.t = 0; this.ser = 0; }
  pon(s) { s.id = this.ser++; if (s.movil) { this.mov.push(s); return s; } this.fij.push(s); const e = s.t === 0 ? abs(s.X[2]) * s.a + abs(s.Y[2]) * s.b + abs(s.Z[2]) * s.c : s.a; for (let i = floor((s.z - e - 1) / CEL); i <= floor((s.z + e + 1) / CEL); i++) { let L = this.cel.get(i); if (!L) this.cel.set(i, (L = [])); L.push(s); } return s; }
  quita(s) { if (s.movil) this.mov = this.mov.filter((q) => q !== s); else { this.fij = this.fij.filter((q) => q !== s); for (const [k, L] of this.cel) if (L.includes(s)) this.cel.set(k, L.filter((q) => q !== s)); } }
  cerca(x, y, z, R, S) { S.length = 0; const L = this.cel.get(floor(z / CEL)); if (L) for (const s of L) { if (s.off) continue; const d = s.rad + R; if (abs(s.x - x) < d && abs(s.y - y) < d) S.push(s); } for (const s of this.mov) { if (s.off) continue; const d = s.rad + R; if (abs(s.x - x) < d && abs(s.y - y) < d && abs(s.z - z) < d) S.push(s); } return S; }
  // altura del suelo debajo de un punto (para colocar cosas y para los rivales)
  suelo(x, y, z, prof = 6) { let m = -1e9, q = null; const L = this.cel.get(floor(z / CEL)) || [], ve = (s) => { if (s.off || s.sensor) return; for (let h = y; h > y - prof; h -= 0.25) { if (s.toca(x, h, z, 0.12)) { if (C.y > 0.5) { const a = h + C.d / C.y - 0.12; if (a > m) { m = a; q = s; } } break; } } }; for (const s of L) if (abs(s.x - x) < s.rad + 0.2) ve(s); for (const s of this.mov) if (abs(s.x - x) < s.rad + 0.2 && abs(s.z - z) < s.rad + 0.2) ve(s); return q ? { y: m, s: q } : null; }
}

const S0 = [], V0 = [0, 0, 0];
// el cuerpo de un corredor: pies en (x, y, z)
export class Cuerpo {
  constructor(F) { this.F = F; this.x = this.y = this.z = 0; this.vx = this.vy = this.vz = 0; this.gx = this.gy = this.gz = 0; this.r = 0.36; this.r2 = 0.33; this.h2 = 0.98; this.piso = null; this.nx = this.nz = 0; this.ny = 1; this.aire = 0; this.libre = false; }
  pon(x, y, z) { this.x = x; this.y = y; this.z = z; this.vx = this.vy = this.vz = this.gx = this.gy = this.gz = 0; this.piso = null; this.aire = 0; }
  // suelta el suelo: la velocidad de la plataforma pasa a ser propia
  despega() { if (this.piso) { this.vx += this.gx; this.vz += this.gz; this.vy += max(0, this.gy); this.gx = this.gy = this.gz = 0; this.piso = null; } }
  paso(dt) {
    if (this.libre) return; const era = this.piso;
    if (era) this.vy = min(2.2, -(this.nx * this.vx + this.nz * this.vz) / this.ny) - 1.4; else this.vy = max(-21, this.vy - GRAV * (this.peso ?? 1) * dt);
    const dx = (this.vx + this.gx) * dt, dy = (this.vy + min(0, this.gy)) * dt, dz = (this.vz + this.gz) * dt, n = min(5, max(1, ceil(hypot(dx, dy, dz) / 0.2))); this.F.cerca(this.x + dx / 2, this.y + 0.65, this.z + dz / 2, 1.5, S0); this.piso = null; this.techo = false;
    for (let i = 0; i < n; i++) { this.x += dx / n; this.y += dy / n; this.z += dz / n; for (let k = 0; k < 3 && this._saca(); k++); }
    // baja una rampa sin despegarse
    if (era && !this.piso && !this.salto) { const y = this.y; this.y -= 0.2; this._saca(true); if (!this.piso) this.y = y; }
    if (this.piso) { const s = this.piso; s.vel(this.x, this.y, this.z, V0); if (this.agarra && s.loma && s.cinta) { V0[0] -= s.cinta[0]; V0[2] -= s.cinta[1]; } if (!era) { this.vx -= V0[0]; this.vz -= V0[2]; } this.gx = V0[0]; this.gy = V0[1]; this.gz = V0[2]; this.aire = 0; if (this.vy < 0) this.vy = 0; } else { if (era) { this.piso = era; this.despega(); this.vy = max(this.vy, -0.4); } this.aire += dt; }
  }
  _saca(solo = false) {
    let hubo = false; for (const s of S0) {
      if (s.off) continue; for (let q = 0; q < 2; q++) {
        const r = q ? this.r2 : this.r, h = q ? this.h2 : r; if (!s.toca(this.x, this.y + h, this.z, r)) continue; const { d, x: nx, y: ny, z: nz } = C;
        if (s.sensor) { this.alEntrar?.(s); continue; } if (solo && !(q === 0 && ny > 0.55)) continue; if (s.pasa?.(this)) continue; if (this.salvo && s.golpe) { if (s.alFirme) s.alFirme(this, nx, ny, nz); else this.due?.aguanta?.(); continue; }
        s.vel(this.x - nx * r, this.y + h - ny * r, this.z - nz * r, V0); const va = V0[0] * nx + V0[1] * ny + V0[2] * nz, vp = (this.vx + this.gx) * nx + this.vy * ny + (this.vz + this.gz) * nz, ce = va - vp;
        if (q === 0 && ny > 0.55) { this.y += d / ny; if (s.bota && vp < 0.5 && !solo) { this.rebota?.(s, 0, 1, 0, s.bota); hubo = true; continue; } if (vp < 0.6 || solo) { this.piso = s; this.nx = nx; this.ny = ny; this.nz = nz; } }
        else { this.x += nx * d; this.y += ny * d; this.z += nz * d; if (ny < -0.6) this.techo = true; const w = this.vx * nx + this.vz * nz; if (w < 0) { this.vx -= nx * w; this.vz -= nz * w; } if (ny < -0.5 && this.vy > 0) this.vy = 0; }
        if (s.golpe && va > (s.umbral ?? 1.7)) this.golpea?.(s, nx, ny, nz, va); else if (s.rebote && ce > 1.2) this.rebota?.(s, nx, ny, nz, s.rebote); if (ce > 0.4 || s.siempre) s.alTocar?.(this, nx, ny, nz); hubo = true;
      }
    } return hubo;
  }
}
export { C as contacto };
