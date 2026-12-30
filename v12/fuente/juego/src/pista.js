// Taller de pistas: losas de goma, barandas, arcos y obstáculos del Caribe (maracas, tambores, acordeones, cocos, cangrejos, balsas y caracolas).
// y es siempre la cara de arriba. Se corre hacia −z. Cada pieza se dibuja y al mismo tiempo se agrega a la física.
import * as T from 'three';
import { BASE, raw } from './luz.js';
import { Malla, hx, osc, mez, azar } from './malla.js';
import { Solido } from './fisica.js';
const { sin, cos, PI, abs, max, min, hypot, round, floor, atan2 } = Math, TAU = PI * 2;
export const COL = { mar: '19B5C9', arena: 'FFE3A8', coral: 'FF5D5D', mango: 'FFB21E', lima: '8BD346', rosa: 'EF5FA7', uva: '7A5BE0', crema: 'FFF6E6', cielo: '4FA3E3', verde: '57B86B', tinta: '2A3263', blanco: 'FFFFFF', naranja: 'FF8A3D', menta: '6FDCC0' };
// color y figura de cada respuesta: los mismos de la tarjeta
export const RESP = [['FFC93C', 'tri'], ['4FA3E3', 'cir'], ['57B86B', 'cua'], ['F0654A', 'rom']];
const FIGP = { tri: [[0, 0.62], [0.68, -0.5], [-0.68, -0.5]], cua: [[-0.52, 0.52], [0.52, 0.52], [0.52, -0.52], [-0.52, -0.52]], rom: [[0, 0.72], [0.62, 0], [0, -0.72], [-0.62, 0]], cir: Array.from({ length: 26 }, (_, i) => [0.6 * sin((-i / 26) * TAU), 0.6 * cos((-i / 26) * TAU)]) };
// figura plana en relieve. eje: 'y' acostada en el piso, 'z' de pie mirando al jugador
export function figura(m, k, x, y, z, e, c, eje = 'z', borde = '12183A') { const P = FIGP[k], pon = (s, o, cc) => { const L = P.map(([a, b]) => (eje === 'z' ? [x + a * e * s, y + b * e * s, z + o] : [x + a * e * s, y + o, z - b * e * s])), n = L.length, A = L.reduce((q, p) => [q[0] + p[0] / n, q[1] + p[1] / n, q[2] + p[2] / n], [0, 0, 0]); for (let i = 0; i < n; i++) { const p = L[i], q = L[(i + 1) % n], t = [A, p, q]; const N = [(p[1] - A[1]) * (q[2] - A[2]) - (p[2] - A[2]) * (q[1] - A[1]), (p[2] - A[2]) * (q[0] - A[0]) - (p[0] - A[0]) * (q[2] - A[2]), (p[0] - A[0]) * (q[1] - A[1]) - (p[1] - A[1]) * (q[0] - A[0])]; if ((eje === 'z' ? N[2] : N[1]) < 0) t.reverse(); m.poli(t, cc); } }; if (borde) pon(1.2, 0.012, borde); pon(1, 0.024, c); }

// letrero con texto, dibujado en un lienzo pequeño
const matL = (t) => raw('uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;in vec2 uv;out vec2 vU;out vec3 vW,vN;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}', BASE + 'in vec2 vU;in vec3 vW,vN;uniform sampler2D uTx;void main(){if(corte(vW))discard;vec4 t=texture(uTx,vU);if(t.a<.4)discard;vec3 c=pow(t.rgb,vec3(2.2)),N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 o=luz(c,N,vW,1.,0.,sombra(vW,N))*.8+c*.35;sal=vec4(salida(bruma(olvido(o,vW),vW)),1.);}', { uTx: { value: t } }, { side: T.DoubleSide });
export function letrero(M, txt, w, h, { fondo = '#12183A', tinta = '#FFFFFF', borde = '#FFC93C', px = 128 } = {}) { const c = document.createElement('canvas'), W = (c.width = round(w * px)), H = (c.height = round(h * px)), g = c.getContext('2d'), R = H * 0.26, b = H * 0.06; g.beginPath(); g.roundRect ? g.roundRect(b, b, W - 2 * b, H - 2 * b, R) : g.rect(b, b, W - 2 * b, H - 2 * b); g.fillStyle = fondo; g.fill(); g.lineWidth = b * 1.6; g.strokeStyle = borde; g.stroke(); let f = H * 0.66; g.textAlign = 'center'; g.textBaseline = 'middle'; do { g.font = `800 ${f}px "Baloo 2",sans-serif`; f *= 0.94; } while (g.measureText(txt).width > W - R * 1.7 && f > 10); g.fillStyle = tinta; g.fillText(txt, W / 2, H * 0.55); const t = new T.CanvasTexture(c); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; const o = new T.Mesh(new T.PlaneGeometry(w, h), matL(t)); M.esc.add(o); M.obj.add(o); o.userData.tex = t; return o; }

export class Pista {
  constructor(J, sem = 1) { this.J = J; this.M = J.M; this.F = J.F; this.r = azar(sem); this.sem = sem; this.m = new Malla(); this.al = new Malla(); this.ob = []; this.nav = []; this.vi = []; this.pts = []; this.t = 0; this.z = 0; this.y = 0; this.x = 0; this.an = 9; this.fijas = []; this.pal = ['coral', 'mango', 'mar', 'lima']; this.nc = 0; this.let = []; }
  col(i = this.nc++) { return COL[this.pal[i % this.pal.length]]; }
  sol(t, x, y, z, a, b, c, o) { return this.F.pon(new Solido(t, x, y, z, a, b, c, o)); }
  // cierra un pedazo de malla quieta: así se dibuja solo lo que está a la vista
  corta() { if (this.m.vertices) this.fijas.push(this.M.fijo(this.m)); if (this.al.vertices) this.fijas.push(this.M.fijo(this.al, { alto: true })); this.m = new Malla(); this.al = new Malla(); }
  // ---- piezas
  // losa: bloque redondeado con un panel de color encima. t: dibujo del panel
  losa(x, y, z, w, d, { h = 0.7, c = null, c2 = null, t = 10, r = 0.22, patas = true, rx = 0, fis = {}, panel = true, m = this.m } = {}) {
    c ||= this.col(); c2 ||= c; const cb = osc(mez(c, 'FFFFFF', 0.08), 0.93), pon = () => { m.tipo = 8; m.bloque(0, -h / 2, 0, w, h, d, min(r, h / 2 - 0.01), cb, { n: 3 }); if (panel) { const e = 0.26, X = w / 2 - e, Z = d / 2 - e, q = 0.2, P = []; for (const [sx, sz, a0] of [[1, 1, 0], [1, -1, 1], [-1, -1, 2], [-1, 1, 3]]) for (let i = 0; i <= 3; i++) { const a = (a0 + i / 3) * PI / 2; P.push([sx * (X - q) + sin(a) * q, 0.008, sz * (Z - q) + cos(a) * q]); } m.tipo = t; m.poli(P, mez(c2, 'FFFFFF', 0.03)); } m.tipo = 0; };
    m.en(x, y, z, rx * 57.29578, 0, 0, pon); if (m === this.m) this.sol(0, x - 0, y - (h / 2) * cos(rx), z - (h / 2) * sin(rx), w / 2, h / 2, d / 2, { rx, ...fis }); if (patas && m === this.m) this.patas(x, y - h, z, w, d, rx); return this;
  }
  // patas con flotador que entran al mar
  patas(x, y, z, w, d, rx = 0) { const a = this.F.agua, nx = w > 6 ? 2 : 1, nz = max(1, round(d / 9)); for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) { const X = x + (nx === 1 ? 0 : (i ? 1 : -1) * (w / 2 - 1.3)), Z = z + (nz === 1 ? 0 : ((k + 0.5) / nz - 0.5) * d), Y = y - (Z - z) * Math.tan(rx) - 0; const R = min(0.55, w * 0.18), L = Y - a + 1; if (L < 0.6) continue; this.m.tipo = 8; this.m.en(X, a - 1, Z, () => { this.m.torno([[R, 0], [R, L * 0.5], [R * 1.12, L + 0.12]], 14, (u, v) => (floor(v * L * 0.9) % 2 ? hx('FFFFFF') : hx('FFD27A'))); this.m.torno([[R + 0.05, 0.72], [R + 0.36, 0.8], [R + 0.44, 1.0], [R + 0.36, 1.2], [R + 0.05, 1.28]], 18, (u) => (floor(u * 8) % 2 ? hx('FF5D5D') : hx('FFFFFF')), { suave: 2 }); }); this.m.tipo = 0; this.M.cielo.espuma(X, Z, R + 1.15); } }
  // tubo inflable a rayas; con física de baranda
  baranda(x, z0, z1, y, { r = 0.3, c1 = 'FF5D5D', c2 = 'FFFFFF', alto = 0.38, y1 = y, fis = true } = {}) { const L = abs(z1 - z0), n = max(4, round(L / 0.55)); this.m.tipo = 8; this.m.tubo(Array.from({ length: n + 1 }, (_, i) => [x, y + alto + (y1 - y) * (i / n), z0 + (z1 - z0) * (i / n)]), (v) => r * (v < 0.02 || v > 0.98 ? 0.72 : 1), (u, v) => hx(floor((v * L) / 1.3) % 2 ? c2 : c1), 12); for (const [z, yy] of [[z0, y], [z1, y1]]) this.m.bola(x, yy + alto, z, r * 0.95, r * 0.95, r * 0.95, c1, 12, 8); this.m.tipo = 0; if (fis) { const rx = Math.atan2(y1 - y, -(z1 - z0)); this.sol(0, x, (y + y1) / 2 + alto, (z0 + z1) / 2, r * 0.9, r + 0.28, hypot(L, y1 - y) / 2, { rx, rebote: 2.4 }); } return this; }
  // arco inflable con letrero
  arco(z, y, txt, { w = 11, h = 6, c1 = 'FFB21E', c2 = 'FFFFFF', fondo = '#12183A', borde = '#FFC93C' } = {}) { const R = 0.55, P = []; for (let i = 0; i <= 30; i++) { const a = PI * (1 - i / 30); P.push([this.x + (w / 2) * Math.sign(cos(a)) * abs(cos(a)) ** 0.55, y + h * max(0, sin(a)) ** 0.6, z]); } this.al.tipo = 8; this.al.tubo([[P[0][0], y - 0.7, z], ...P, [P[30][0], y - 0.7, z]], R, (u, v) => hx(floor(v * 22) % 2 ? c2 : c1), 14); this.al.tipo = 0; for (const s of [-1, 1]) this.sol(2, this.x + (s * w) / 2, y + h * 0.3, z, R, h * 0.4); if (txt) { const o = letrero(this.M, txt, min(w * 0.62, 1.1 + txt.length * 0.62), 1.5, { fondo, borde }); o.position.set(this.x, y + h - 0.35, z + R + 0.12); this.let.push(o); } return this; }
  punto(x, y, z) { this.pts.push({ x, y, z, i: this.pts.length, n: this.nav.length }); return this; }
  nodo(z, x0, x1, o = {}) { this.nav.push({ z, x0, x1, y: this.y, ...o }); return this; }
  // ---- obstáculos que se mueven
  pon(o) { this.ob.push(o); return o; }
  aspa(x, y, z, o = {}) { return this.pon(new Aspa(this, x, y, z, o)); }
  pendulo(x, y, z, o = {}) { return this.pon(new Pendulo(this, x, y, z, o)); }
  cocos(o) { return this.pon(new Cocos(this, o)); }
  acordeon(lado, y, z, o = {}) { return this.pon(new Acordeon(this, lado, y, z, o)); }
  cangrejo(x0, x1, y, z, o = {}) { return this.pon(new Cangrejo(this, x0, x1, y, z, o)); }
  balsa(f, y, w, d, o = {}) { return this.pon(new Balsa(this, f, y, w, d, o)); }
  tambor(x, y, z, o = {}) { return this.pon(new Tambor(this, x, y, z, o)); }
  viento(o) { return this.pon(new Viento(this, o)); }
  actualiza(dt) { this.t += dt; for (const o of this.ob) o.actualiza(this.t, dt); }
}

// ---------------------------------------------------------------- maraca doble que gira a ras del suelo: se salta
export class Aspa {
  constructor(P, x, y, z, { L = 4, alto = 0.5, w = 1.5, fase = 0, c1 = COL.coral, c2 = COL.mango, brazos = 2, poste = true, g = 0.16 } = {}) {
    Object.assign(this, { P, x, y, z, L, w, fase, alto, brazos }); this.peligroso = true; const m = new Malla(); m.tipo = 8; m.torno([[0.62, -alto], [0.66, -alto + 0.12], [0.4, 0.05], [0.44, 0.24], [0.3, 0.4], [0, 0.44]], 20, c2, { suave: 2 }); const n = brazos === 1 ? [1] : [1, -1]; for (const s of n) { m.capsula([0, 0, 0], [s * (L - 0.5), 0, 0], g, g * 0.9, 'FFF6E6', 10); m.tipo = 10; m.bola(s * (L - 0.1), 0, 0, 0.56, 0.42, 0.42, c1, 18, 12); m.tipo = 8; }
    this.o = P.M.movil(m); this.o.position.set(x, y + alto, z); const S = (t, a, b, c) => P.F.pon(new Solido(t, x, y + alto, z, a, b, c, { movil: true, golpe: 1, umbral: 1.5, fz: 1 })); this.s = S(0, brazos === 1 ? L / 2 : L, g, g); this.h = n.map((s) => { const q = S(1, 0.42); q.s = s; return q; }); if (poste) P.sol(2, x, y + 0.2, z, 0.5, 0.42); }
  actualiza(t, dt) { if (this.sube != null) { this.dy = (this.dy ?? this.sube) + (this.sube - (this.dy ?? this.sube)) * min(1, dt * 3); const Y = this.y + this.alto + this.dy; this.o.position.y = Y; this.o.visible = this.dy < 9; this.s.y = Y; for (const h of this.h) h.y = Y; } const a = this.fase + this.w * t, c = cos(a), s = sin(a), { x, z, L } = this; this.a = a; this.o.rotation.y = a; const S = this.s; S.gira(0, a, 0); S.wy = this.w; if (this.brazos === 1) { S.x = x + (c * L) / 2; S.z = z - (s * L) / 2; S.vx = (-this.w * s * L) / 2; S.vz = (-this.w * c * L) / 2; } for (const h of this.h) { const l = (L - 0.1) * h.s; h.x = x + c * l; h.z = z - s * l; h.vx = -this.w * s * l; h.vz = -this.w * c * l; } void dt; }
  // segundos que faltan para que pase por un punto
  llega(px, pz) { if (this.dy > 0.9) return 9; const d = hypot(px - this.x, pz - this.z); if (d > this.L + 0.7) return 9; const p = atan2(-(pz - this.z), px - this.x), v = this.brazos === 1 ? TAU : PI; let g = this.w > 0 ? p - this.a : this.a - p; g = ((g % v) + v) % v; return max(0, g - 0.4 / max(1, d)) / abs(this.w); }
}

// ---------------------------------------------------------------- coco colgado que se mece de lado a lado
export class Pendulo {
  constructor(P, x, y, z, { L = 4.1, amp = 0.95, per = 2.9, fase = 0, R = 0.78, an = 4.6, c = '8A5530' } = {}) {
    Object.assign(this, { P, x, y, z, L, amp, per, fase, R }); this.Y = y + L + R * 0.72; const m = P.al; m.tipo = 8; for (const s of [-1, 1]) m.tubo([[x + s * an, y - 1.2, z], [x + s * an, this.Y - 0.5, z], [x + s * (an - 0.4), this.Y + 0.1, z]], 0.24, (u, v) => hx(floor(v * 9) % 2 ? 'FFFFFF' : COL.uva), 10); m.capsula([x - an + 0.4, this.Y + 0.1, z], [x + an - 0.4, this.Y + 0.1, z], 0.24, 0.24, COL.uva, 12); m.tipo = 0; for (const s of [-1, 1]) P.sol(2, x + s * an, y + 1.2, z, 0.24, 2);
    const b = new Malla(); b.capsula([0, 0, 0], [0, -L + R, 0], 0.07, 0.07, 'FFF6E6', 8); b.tipo = 8; b.bola(0, -L, 0, R, R * 0.96, R, (u, v) => osc(hx(c), 0.84 + 0.22 * (0.5 + 0.5 * sin(u * 60 + v * 12))), 22, 15); b.tipo = 0; for (const [a, h] of [[-0.24, 0.16], [0.24, 0.16], [0, -0.14]]) b.bola(a, -L + h, R * 0.93, 0.11, 0.12, 0.09, '3A2114', 9, 7); b.capsula([0, -L + R * 0.9, 0], [0, -L + R + 0.16, 0], 0.16, 0.1, 'B9793F', 8); this.o = P.M.movil(b); this.o.position.set(x, this.Y, z); this.s = P.F.pon(new Solido(1, x, y + 1, z, R, R, R, { movil: true, golpe: 1.15, umbral: 1.0 })); }
  px(t) { return this.x + sin(this.amp * sin((TAU * t) / this.per + this.fase)) * this.L; }
  actualiza(t, dt) { const a = this.amp * sin((TAU * t) / this.per + this.fase); this.o.rotation.z = a; this.s.va(this.x + sin(a) * this.L, this.Y - cos(a) * this.L, this.z, dt); }
  // ¿estará lejos cuando el corredor pase?
  libre(px, seg) { const q = this.P.t + seg; return abs(this.px(q) - px) > this.R + 0.95 && abs(this.px(q + 0.16) - px) > this.R + 0.8; }
}

// ---------------------------------------------------------------- cocos que ruedan cuesta abajo
export class Cocos {
  constructor(P, { z0, z1, y0, y1, x = P.x, an = 3.2, n = 5, vel = 5.4, R = 0.62 }) { Object.assign(this, { P, z0, z1, y0, y1, x, an, n, vel, R }); this.dur = (z0 - z1) / vel + 1.4; const m = new Malla(); m.tipo = 8; m.bola(0, 0, 0, R, R * 0.95, R, (u, v) => osc(hx('8A5530'), 0.82 + 0.26 * (0.5 + 0.5 * sin(u * 50 + v * 14))), 18, 13); m.tipo = 0; for (const [a, h] of [[-0.2, 0.14], [0.2, 0.14], [0, -0.13]]) m.bola(a, h, R * 0.92, 0.095, 0.1, 0.08, '3A2114', 8, 6); const g = m.geometria(); this.L = Array.from({ length: n }, (_, i) => { const o = P.M.movil(g), s = P.F.pon(new Solido(1, 0, -50, 0, R, R, R, { movil: true, golpe: 1, umbral: 1.0 })); return { o, s, f: i / n, k: -1, x: 0 }; }); P.M.obj.add(this.L[0].o); this.gg = g; }
  actualiza(t, dt) { const pe = (this.y1 - this.y0) / (this.z1 - this.z0); for (const c of this.L) { const q = t / this.dur + c.f, k = floor(q), u = (q - k) * this.dur; if (k !== c.k) { c.k = k; const h = sin((k * 7.13 + c.f * 31.7 + this.P.sem) * 12.9898) * 43758.5453; c.x = this.x + ((h - floor(h)) * 2 - 1) * this.an; c.s.z = 1e3; } const z = this.z1 + this.vel * u, en = z < this.z0, y = en ? this.y0 + (z - this.z0) * pe + this.R * 0.98 : this.y0 + this.R - 11 * ((z - this.z0) / this.vel) ** 2, nu = c.s.z > 500; c.s.va(c.x, y, z, nu ? 0 : dt); if (nu) c.s.vz = this.vel; c.o.position.set(c.x, y, z); c.o.rotation.x = (this.vel * u) / this.R; const e = min(1, u * 4); c.o.scale.setScalar(e); c.s.off = e < 0.9; } }
}

// ---------------------------------------------------------------- acordeón que sale de la pared y empuja
export class Acordeon {
  constructor(P, lado, y, z, { e0 = 0.9, e1 = 5.6, per = 3.4, fase = 0, d = 1.7, h = 1.5, c1 = COL.coral, xb = P.x + lado * (P.an / 2 + 0.2) } = {}) { Object.assign(this, { P, lado, y, z, e0, e1, per, fase, xb }); const m = new Malla(), n = 9; m.tipo = 8; for (let i = 0; i < n; i++) m.bloque((i + 0.5) / n, h / 2, 0, 0.9 / n, h * (i % 2 ? 0.86 : 0.97), d * (i % 2 ? 0.86 : 0.97), 0.03, i % 2 ? 'FFFFFF' : c1, { n: 1 }); this.fu = P.M.movil(m); const t = new Malla(); t.tipo = 8; t.bloque(0, h / 2, 0, 0.42, h * 1.06, d * 1.08, 0.16, c1, { n: 3 }); t.tipo = 0; for (let i = 0; i < 5; i++) t.caja(-0.215, h * 0.22 + i * 0.2, 0.36, 0.02, 0.15, 0.46, 'FFFFFF'); for (let i = 0; i < 3; i++) t.bola(-0.2, h * 0.3 + i * 0.3, -0.36, 0.07, 0.07, 0.07, 'FFC93C', 8, 6); this.ta = P.M.movil(t); P.m.tipo = 8; P.m.bloque(xb + lado * 0.35, y + h / 2, z, 0.8, h * 1.12, d * 1.14, 0.18, osc(hx(c1), 0.8), { n: 3 }); P.m.tipo = 0; this.s = P.F.pon(new Solido(0, xb, y + h / 2, z, 1, h / 2, d / 2, { movil: true, golpe: 1.1, umbral: 2.2 })); this.e = e0; }
  ext(t) { const q = (((t / this.per + this.fase) % 1) + 1) % 1, s = (x) => x * x * (3 - 2 * x); const k = q < 0.1 ? 0 : q < 0.2 ? s((q - 0.1) / 0.1) : q < 0.36 ? 1 : q < 0.72 ? 1 - s((q - 0.36) / 0.36) : 0; const pre = q < 0.1 ? 0.25 * sin(q * 10 * PI * 4) * 0.4 : 0; return this.e0 + (this.e1 - this.e0) * k + pre; }
  actualiza(t, dt) { const e = this.ext(t), ve = dt > 0 ? (e - this.e) / dt : 0, { lado, xb } = this; this.e = e; this.fu.position.set(xb, this.y, this.z); this.fu.scale.set(-lado * e, 1, 1); if (lado > 0) this.fu.scale.x = -e; this.ta.position.set(xb - lado * e, this.y, this.z); this.ta.rotation.y = lado > 0 ? 0 : PI; const s = this.s; s.x = xb - (lado * e) / 2; s.a = e / 2 + 0.2; s.rad = hypot(s.a, s.b, s.c); s.vx = -lado * ve; }
  libre(seg) { const t = this.P.t; for (let i = 0; i <= 4; i++) if (this.ext(t + (seg * i) / 4 + 0.05) > this.e0 + 0.7) return false; return true; }
}

// ---------------------------------------------------------------- cangrejo gigante que va y viene
export class Cangrejo {
  constructor(P, x0, x1, y, z, { per = 4.2, fase = 0, e = 1 } = {}) { Object.assign(this, { P, x0, x1, y, z, per, fase }); const m = new Malla(), R = 0.85 * e; m.tipo = 8; m.bola(0, 0.5 * e, 0, R, 0.42 * e, 0.62 * e, 'F0532D', 22, 13, { e: 0.92 }); m.bola(0, 0.36 * e, 0.05, R * 0.94, 0.3 * e, 0.62 * e, 'FFC9A0', 18, 9, { e: 0.92 }); for (const s of [1, -1]) { m.capsula([s * 0.24 * e, 0.78 * e, 0.34 * e], [s * 0.28 * e, 1.08 * e, 0.4 * e], 0.05 * e, 0.05 * e, 'F0532D', 8); m.capsula([s * 0.75 * e, 0.55 * e, 0.3 * e], [s * 1.12 * e, 0.85 * e, 0.5 * e], 0.12 * e, 0.12 * e, 'D9431F', 9); for (const q of [0.5, -0.4]) m.capsula([s * 1.14 * e, 0.92 * e, 0.52 * e], [s * (1.14 + 0.16 * cos(q)) * e, 1.36 * e, (0.52 + 0.26 * q) * e], 0.19 * e, 0.05 * e, 'F0532D', 10); for (let i = 0; i < 3; i++) m.capsula([s * 0.7 * e, 0.4 * e, (0.15 - i * 0.24) * e], [s * 1.14 * e, 0.04, (0.22 - i * 0.34) * e], 0.08 * e, 0.045 * e, 'D9431F', 7); } m.tipo = 0; for (const s of [1, -1]) { m.bola(s * 0.28 * e, 1.18 * e, 0.42 * e, 0.17 * e, 0.19 * e, 0.17 * e, 'FFFFFF', 14, 10); m.bola(s * 0.27 * e, 1.18 * e, 0.55 * e, 0.085 * e, 0.105 * e, 0.06 * e, '12183A', 10, 7); } m.capsula([-0.16 * e, 0.42 * e, 0.63 * e], [0.16 * e, 0.42 * e, 0.63 * e], 0.03, 0.03, '7A2414', 6); this.o = P.M.movil(m); this.s = P.F.pon(new Solido(2, x0, y + 0.45 * e, z, 0.98 * e, 0.45 * e, 1, { movil: true, golpe: 0.85, umbral: -9 })); }
  px(t) { return this.x0 + (this.x1 - this.x0) * (0.5 - 0.5 * cos((TAU * t) / this.per + this.fase)); }
  actualiza(t, dt) { const x = this.px(t); this.s.va(x, this.s.y, this.z, dt); this.o.position.set(x, this.y + abs(sin(t * 13)) * 0.06, this.z); this.o.rotation.set(0, 0, sin(t * 13) * 0.05); }
  libre(px, seg) { return abs(this.px(this.P.t + seg) - px) > 1.75; }
}

// ---------------------------------------------------------------- balsa que lleva a la gente
export class Balsa {
  constructor(P, f, y, w, d, { c = COL.mango, t = 9, fis = {}, h = 0.5 } = {}) { Object.assign(this, { P, f, y, w, d, h }); const m = new Malla(); P.losa(0, 0, 0, w, d, { h, c, t, m, r: 0.2 }); m.tipo = 8; for (const s of [-1, 1]) m.capsula([s * (w / 2 - 0.42), -h - 0.1, d / 2 - 0.3], [s * (w / 2 - 0.42), -h - 0.1, -d / 2 + 0.3], 0.36, 0.36, 'FFFFFF', 12); m.tipo = 0; this.o = P.M.movil(m); const [x, z] = f(0); this.s = P.F.pon(new Solido(0, x, y - h / 2, z, w / 2, h / 2, d / 2, { movil: true, ...fis })); this.yo = 0; }
  actualiza(t, dt) { const [x, z, dy = 0] = this.f(t), y = this.y + sin(t * 1.7 + this.y * 3 + this.w) * 0.05 + dy; this.s.va(x, y - this.h / 2, z, dt); this.o.position.set(x, y, z); }
  // ¿estará al frente en unos segundos?
  cerca(px, pz, seg, r = this.w / 2) { const [x, z] = this.f(this.P.t + seg); return abs(x - px) < r && abs(z - pz) < this.d / 2 + 3.4; }
}

// ---------------------------------------------------------------- tambor: impulsa hacia arriba
export class Tambor {
  constructor(P, x, y, z, { R = 1.7, bota = 12.4, c = COL.coral, h = 1.5 } = {}) { Object.assign(this, { P, x, y, z, R }); this.k = 0; this.v = 0; const m = new Malla(); m.tipo = 8; m.torno([[R * 0.8, -h], [R * 0.98, -h * 0.5], [R, -0.1]], 28, (u) => (floor(u * 14) % 2 ? hx(c) : hx('FFF6E6')), { suave: 2 }); m.torno([[R + 0.02, -0.26], [R + 0.16, -0.16], [R + 0.13, 0.0], [R - 0.06, 0.03]], 28, COL.mango, { suave: 2 }); m.torno([[R - 0.02, 0.0], [R * 0.6, 0.05], [0, 0.06]], 28, 'FFFDF4', { suave: 2 }); m.tipo = 9; m.torno([[R * 0.5, 0.062], [R * 0.3, 0.068], [0, 0.07]], 22, c); m.tipo = 0; this.o = P.M.movil(m); this.o.position.set(x, y, z); this.s = P.sol(2, x, y - h / 2, z, R + 0.05, h / 2, 1, { bota, tambor: this }); P.M.cielo.espuma(x, z, R + 0.6); }
  suena() { this.v = -9; }
  actualiza(t, dt) { this.v += (-this.k * 260 - this.v * 11) * dt; this.k += this.v * dt; this.o.scale.set(1 - this.k * 0.25, 1 + this.k * 0.6, 1 - this.k * 0.25); this.o.position.y = this.y + this.k * 0.4 + sin(t * 1.6 + this.x) * 0.02; }
}

// ---------------------------------------------------------------- caracola que sopla por ratos
export class Viento {
  constructor(P, { z0, z1, lado = -1, y = P.y, f = 15, per = 3.6, fase = 0, x = P.x + lado * (P.an / 2 + 2.2) }) { Object.assign(this, { P, z0, z1, lado, y, f, per, fase, x }); const m = P.m, z = (z0 + z1) / 2; m.tipo = 8; m.en(x, y + 1.2, z, 0, lado < 0 ? 90 : -90, 0, 1.35, () => { m.sup((u, v) => { const a = v * TAU * 2.4, r = 0.95 * (1 - v) ** 1.25 + 0.03, q = u * TAU; return [cos(a) * 0.42 * (1 - v) + r * cos(q) * cos(a) * 0.7, sin(a) * 0.42 * (1 - v) + r * sin(q) * 0.85, 0.9 - v * 2.5 + r * cos(q) * sin(a) * 0.4]; }, 16, 46, (u, v) => (floor(v * 23) % 2 ? hx('FFE9D6') : hx('F79BB0')), { cu: true }); }); m.tipo = 0; P.losa(x, y - 0.35, z, 2.6, 3.2, { c: COL.uva, t: 8, h: 0.6 }); this.on = 0; P.vi.push(this); }
  fuerza(t) { const q = (((t / this.per + this.fase) % 1) + 1) % 1; return q < 0.5 ? sin((q / 0.5) * PI) ** 0.7 : 0; }
  actualiza(t, dt) { this.on = this.fuerza(t); if (this.on > 0.15 && Math.random() < dt * 34) { const p = this.P, z = this.z0 + (this.z1 - this.z0) * Math.random(); p.M.par.pon({ x: this.x - this.lado * 1.4, y: this.y + 0.3 + Math.random() * 1.8, z, vx: -this.lado * (9 + Math.random() * 5), vy: 0, vz: 0, t: 0, s: 0.12 + Math.random() * 0.12, s1: 0.02, v: 0.9, c: '#FFFFFF', a: 0.75, b: 0.6 }); } }
  // empuja a quien esté en su franja
  sopla(c, dt) { if (this.on < 0.1 || c.z > this.z0 || c.z < this.z1 || c.y < this.y - 1.5) return; c.vx -= this.lado * this.f * this.on * dt * (c.piso ? 1 : 0.8); }
}
