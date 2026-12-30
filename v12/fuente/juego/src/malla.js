// Taller de mallas en JavaScript: superficies suaves con color y hueso por vértice.
// Ejes de three.js: x derecha (oriente), y arriba, z hacia el frente (sur).
import { BufferGeometry, BufferAttribute, Matrix4 } from 'three';

export const hx = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };
export const osc = (c, k) => { if (typeof c === 'string') c = hx(c); return [Math.max(0, Math.min(1, c[0] * k)), Math.max(0, Math.min(1, c[1] * k)), Math.max(0, Math.min(1, c[2] * k))]; };
export const mez = (a, b, t) => { if (typeof a === 'string') a = hx(a); if (typeof b === 'string') b = hx(b); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
const C = (c) => (typeof c === 'string' ? hx(c) : c);
const PI = Math.PI, G = PI / 180;
// azar con semilla: el mundo sale igual en todos los celulares
export const azar = (s) => { s = (s * 2654435761) >>> 0 || 1; return () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

export class Malla {
  constructor() { this.p = []; this.n = []; this.c = []; this.h = []; this.t = []; this.i = []; this.M = [new Matrix4()]; this._pon(); this.hueso = 0; this.tipo = 0; this.det = 1; }
  _pon() { const e = this.M[this.M.length - 1].elements; this.e = e; this.k = [1 / (e[0] * e[0] + e[1] * e[1] + e[2] * e[2] || 1), 1 / (e[4] * e[4] + e[5] * e[5] + e[6] * e[6] || 1), 1 / (e[8] * e[8] + e[9] * e[9] + e[10] * e[10] || 1)]; this.inv = this.M[this.M.length - 1].determinant() < 0; }
  // contexto con traslación, giro (grados) y escala
  en(x, y, z, rx, ry, rz, e, fn) {
    if (typeof rx === 'function') { fn = rx; rx = ry = rz = 0; e = 1; } else if (typeof e === 'function') { fn = e; e = 1; }
    const m = new Matrix4().makeTranslation(x, y, z).multiply(new Matrix4().makeRotationY(ry * G)).multiply(new Matrix4().makeRotationX(rx * G)).multiply(new Matrix4().makeRotationZ(rz * G));
    const s = Array.isArray(e) ? e : [e, e, e]; m.multiply(new Matrix4().makeScale(...s));
    this.M.push(this.M[this.M.length - 1].clone().multiply(m)); this._pon(); fn(this); this.M.pop(); this._pon(); return this;
  }
  con(hueso, fn) { const a = this.hueso; this.hueso = hueso; fn(this); this.hueso = a; return this; }
  de(tipo, fn) { const a = this.tipo; this.tipo = tipo; fn(this); this.tipo = a; return this; }
  _v(P, N, col) {
    const e = this.e, k = this.k, x = P[0], y = P[1], z = P[2], a = N[0] * k[0], b = N[1] * k[1], c = N[2] * k[2];
    this.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
    let X = e[0] * a + e[4] * b + e[8] * c, Y = e[1] * a + e[5] * b + e[9] * c, Z = e[2] * a + e[6] * b + e[10] * c; const l = Math.sqrt(X * X + Y * Y + Z * Z) || 1; this.n.push(X / l, Y / l, Z / l);
    this.c.push(col[0], col[1], col[2]); this.h.push(this.hueso); this.t.push(this.tipo); return this.p.length / 3 - 1;
  }
  // superficie paramétrica f(u,v) -> [x,y,z]; col puede ser función (u,v); cu: cerrada en u
  sup(f, nu, nv, col, { cu = false, inv = false } = {}) {
    if (this.det < 1) { nu = Math.max(4, Math.round(nu * this.det)); nv = Math.max(2, Math.round(nv * this.det)); }
    const P = [], cf = typeof col === 'function' ? col : null, c0 = cf ? null : C(col), ce = this.inv !== inv;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv));
    const at = (i, j) => P[Math.max(0, Math.min(nv, j)) * (nu + 1) + (cu ? ((i % nu) + nu) % nu : Math.max(0, Math.min(nu, i)))];
    const b = this.p.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const a = at(i - 1, j), d = at(i + 1, j), e = at(i, j - 1), g = at(i, j + 1); let U = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], V = [g[0] - e[0], g[1] - e[1], g[2] - e[2]];
      if (Math.abs(U[0]) + Math.abs(U[1]) + Math.abs(U[2]) < 1e-7) { const w = j === 0 ? 1 : j === nv ? nv - 1 : j, q = at(i - 1, w), r = at(i + 1, w); U = [r[0] - q[0], r[1] - q[1], r[2] - q[2]]; }
      const X = U[1] * V[2] - U[2] * V[1], Y = U[2] * V[0] - U[0] * V[2], Z = U[0] * V[1] - U[1] * V[0], l = Math.sqrt(X * X + Y * Y + Z * Z) || 1, s = inv ? -1 / l : 1 / l; this._v(at(i, j), [X * s, Y * s, Z * s], cf ? C(cf(i / nu, j / nv)) : c0);
    }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, d = a + 1, e = a + nu + 1, g = e + 1; if (ce) this.i.push(a, e, d, d, e, g); else this.i.push(a, d, e, d, g, e); }
    return this;
  }
  // sólido de revolución sobre y. perfil [[r,y],…] de abajo hacia arriba
  torno(perfil, n, col, { elip = 1, onda = null, a0 = 0, a1 = 1, suave = 1, inv = false } = {}) {
    const m = perfil.length - 1, nv = m * suave;
    const cat = (k, t) => { if (suave === 1) return perfil[k]; const q = (i) => perfil[Math.max(0, Math.min(m, i))], [a, b, c, d] = [q(k - 1), q(k), q(k + 1), q(k + 2)]; return [0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t)); };
    return this.sup((u, v) => { const s = v * m, k = Math.min(m, Math.floor(s + 1e-9)), [r, y] = k >= m ? perfil[m] : cat(k, s - k), a = (a0 + (a1 - a0) * u) * 2 * PI, o = onda ? onda(a, v) : 0; return [(Math.max(0, r) + o) * Math.sin(a), y, (Math.max(0, r) + o) * elip * Math.cos(a)]; }, n, nv, col, { cu: a1 - a0 >= 1, inv });
  }
  // elipsoide (e<1: caja redondeada)
  bola(x, y, z, rx, ry, rz, col, n = 14, m = 10, { e = 1, v0 = 0, v1 = 1, u0 = 0, u1 = 1 } = {}) {
    const q = (w) => Math.sign(w) * Math.abs(w) ** e;
    return this.sup((u, v) => { const t = PI * (v0 + (v1 - v0) * v), a = 2 * PI * (u0 + (u1 - u0) * u); return [x + rx * q(Math.sin(t)) * q(Math.sin(a)), y - ry * q(Math.cos(t)), z + rz * q(Math.sin(t)) * q(Math.cos(a))]; }, n, m, col, { cu: u1 - u0 >= 1 });
  }
  // cápsula cónica entre dos puntos
  capsula(a, b, ra, rb, col, n = 10, { chata = 1 } = {}) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d) || 1e-6, w = d.map((q) => q / L), up = Math.abs(w[1]) < 0.95 ? [0, 1, 0] : [0, 0, 1];
    let r = [w[1] * up[2] - w[2] * up[1], w[2] * up[0] - w[0] * up[2], w[0] * up[1] - w[1] * up[0]]; const l = Math.hypot(...r); r = r.map((q) => q / l); const s = [r[1] * w[2] - r[2] * w[1], r[2] * w[0] - r[0] * w[2], r[0] * w[1] - r[1] * w[0]];
    const K = [[-1, 0], [-0.8, 0.6], [-0.45, 0.89], [0, 1], [1, 1], [1.45, 0.89], [1.8, 0.6], [2, 0]];
    return this.sup((u, v) => { const [k, q] = K[Math.round(v * 7)], t = -2 * PI * u, ex = k <= 0 ? k * ra : k >= 1 ? L + (k - 1) * rb : k * L, rr = q * (k <= 0 ? ra : rb), x = rr * Math.sin(t), y = rr * Math.cos(t) * chata; return [0, 1, 2].map((i) => a[i] + w[i] * ex + r[i] * x - s[i] * y); }, n, 7, col, { cu: true });
  }
  tubo(pts, rad, col, n = 7) {
    const m = pts.length - 1, R = typeof rad === 'function' ? rad : () => rad, T = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(m, i + 1)], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1; return d.map((q) => q / l); });
    let r = Math.abs(T[0][1]) < 0.9 ? [T[0][2], 0, -T[0][0]] : [1, 0, 0]; const F = T.map((w) => { const k = r[0] * w[0] + r[1] * w[1] + r[2] * w[2]; r = r.map((q, i) => q - k * w[i]); const l = Math.hypot(...r) || 1; r = r.map((q) => q / l); return [r, [w[1] * r[2] - w[2] * r[1], w[2] * r[0] - w[0] * r[2], w[0] * r[1] - w[1] * r[0]]]; });
    return this.sup((u, v) => { const k = Math.round(v * m), a = 2 * PI * u, q = R(v), [e, f] = F[k]; return pts[k].map((c, i) => c + (e[i] * Math.cos(a) + f[i] * Math.sin(a)) * q); }, n, m, col, { cu: true });
  }
  // caras planas
  poli(P, col, doble = false) {
    const a = P[0], b = P[1], c = P[2], U = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], V = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; const N = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]];
    const cc = C(col), I = P.map((p) => this._v(p, N, cc)), ce = this.inv; for (let k = 1; k < I.length - 1; k++) ce ? this.i.push(I[0], I[k + 1], I[k]) : this.i.push(I[0], I[k], I[k + 1]);
    if (doble) this.poli([...P].reverse(), col); return this;
  }
  caja(x, y, z, w, h, d, col, { base = false } = {}) {
    const a = w / 2, c = d / 2, y0 = base ? y : y - h / 2, y1 = y0 + h, V = [[x - a, y0, z - c], [x + a, y0, z - c], [x + a, y0, z + c], [x - a, y0, z + c], [x - a, y1, z - c], [x + a, y1, z - c], [x + a, y1, z + c], [x - a, y1, z + c]], q = C(col);
    [[0, 1, 2, 3, 0.8], [7, 6, 5, 4, 1.05], [3, 2, 6, 7, 1], [1, 0, 4, 5, 0.97], [2, 1, 5, 6, 0.95], [0, 3, 7, 4, 0.95]].forEach(([i, j, k, l, s]) => this.poli([V[i], V[j], V[k], V[l]], osc(q, s))); return this;
  }
  // caja con los bordes redondeados: se ve de juguete y toma mejor la luz
  bloque(x, y, z, w, h, d, r, col, { base = false, n = 2 } = {}) {
    const y0 = base ? y + h / 2 : y, a = w / 2 - r, b = h / 2 - r, c = d / 2 - r, cf = typeof col === 'function' ? col : null, c0 = cf ? null : C(col);
    // seis caras y sus redondeos: esfera partida en ocho y separada
    const K = []; for (let i = 0; i <= n; i++) K.push([-1, (i / n) * 90 - 90]); for (let i = 0; i <= n; i++) K.push([1, (i / n) * 90]);
    const A = []; for (const [sx, sz, a0] of [[1, 1, 0], [1, -1, 90], [-1, -1, 180], [-1, 1, 270]]) for (let i = 0; i <= n; i++) A.push([sx, sz, (a0 + (i / n) * 90) * G]); A.push(A[0]);
    const b0 = this.p.length / 3, W = A.length;
    for (const [sy, t] of K) for (const [sx, sz, an] of A) { const ct = Math.cos(t * G), N = [ct * Math.sin(an), Math.sin(t * G), ct * Math.cos(an)], P = [x + sx * a + N[0] * r, y0 + sy * b + N[1] * r, z + sz * c + N[2] * r]; this._v(P, N, cf ? C(cf(P[0] - x, P[1] - y0, P[2] - z)) : c0); }
    for (let j = 0; j < K.length - 1; j++) for (let i = 0; i < W - 1; i++) { const p = b0 + j * W + i, q = p + 1, u = p + W, v = u + 1; this.inv ? this.i.push(p, u, q, q, u, v) : this.i.push(p, q, u, q, v, u); }
    // tapas
    for (const s of [-1, 1]) { const Y = y0 + s * h / 2, V = [[x - a, Y, z - c], [x + a, Y, z - c], [x + a, Y, z + c], [x - a, Y, z + c]].map((p) => this._v(p, [0, s, 0], cf ? C(cf(p[0] - x, Y - y0, p[2] - z)) : c0)); (s < 0) !== this.inv ? this.i.push(V[0], V[1], V[2], V[0], V[2], V[3]) : this.i.push(V[0], V[2], V[1], V[0], V[3], V[2]); }
    return this;
  }
  viga(p, q, g, col, g2 = g) {
    const d = [0, 1, 2].map((i) => q[i] - p[i]), L = Math.hypot(...d), w = d.map((k) => k / L), up = Math.abs(w[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]; let r = [w[1] * up[2] - w[2] * up[1], w[2] * up[0] - w[0] * up[2], w[0] * up[1] - w[1] * up[0]]; const l = Math.hypot(...r); r = r.map((k) => k / l); const u = [r[1] * w[2] - r[2] * w[1], r[2] * w[0] - r[0] * w[2], r[0] * w[1] - r[1] * w[0]];
    const e = (o, a, b) => o.map((k, i) => k + r[i] * a * g / 2 + u[i] * b * g2 / 2), A = [e(p, -1, -1), e(p, 1, -1), e(p, 1, 1), e(p, -1, 1)], B = [e(q, -1, -1), e(q, 1, -1), e(q, 1, 1), e(q, -1, 1)], cc = C(col);
    this.poli([A[3], A[2], A[1], A[0]], cc); this.poli(B, cc); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.poli([A[i], A[j], B[j], B[i]], osc(cc, [0.86, 0.95, 1.05, 0.95][i])); } return this;
  }
  // roca facetada: caras planas de una bola deformada
  roca(x, y, z, rx, ry, rz, col, rnd, det = 1, amp = 0.22) {
    const t = (1 + Math.sqrt(5)) / 2; let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((v) => { const l = Math.hypot(...v); return v.map((q) => q / l); });
    let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    for (let d = 0; d < det; d++) { const mm = new Map(), me = (a, b) => { const k = a < b ? a + '_' + b : b + '_' + a; if (!mm.has(k)) { const v = [0, 1, 2].map((i) => V[a][i] + V[b][i]), l = Math.hypot(...v); mm.set(k, V.push(v.map((q) => q / l)) - 1); } return mm.get(k); }; F = F.flatMap(([a, b, c]) => { const p = me(a, b), q = me(b, c), r = me(c, a); return [[a, p, r], [b, q, p], [c, r, q], [p, q, r]]; }); }
    const W = V.map((v) => { const k = 1 + (rnd() - 0.5) * 2 * amp; return [x + v[0] * rx * k, y + v[1] * ry * k, z + v[2] * rz * k]; }), cf = typeof col === 'function' ? col : null, c0 = C(cf ? [1, 1, 1] : col);
    for (const [a, b, c] of F) { const my = (V[a][1] + V[b][1] + V[c][1]) / 3; this.poli([W[a], W[b], W[c]], cf ? cf(my, rnd) : osc(c0, 0.82 + 0.2 * my + 0.12 * rnd())); } return this;
  }
  // copia otra malla ya hecha dentro del contexto actual
  pega(o, tinte = null, hueso = null) {
    const b = this.p.length / 3, e = this.e, k = this.k, n = o.p.length; for (let i = 0; i < n; i += 3) {
      const x = o.p[i], y = o.p[i + 1], z = o.p[i + 2], a = o.n[i] * k[0], bb = o.n[i + 1] * k[1], c = o.n[i + 2] * k[2]; this.p.push(e[0] * x + e[4] * y + e[8] * z + e[12], e[1] * x + e[5] * y + e[9] * z + e[13], e[2] * x + e[6] * y + e[10] * z + e[14]);
      const X = e[0] * a + e[4] * bb + e[8] * c, Y = e[1] * a + e[5] * bb + e[9] * c, Z = e[2] * a + e[6] * bb + e[10] * c, l = Math.sqrt(X * X + Y * Y + Z * Z) || 1; this.n.push(X / l, Y / l, Z / l);
      if (tinte) this.c.push(o.c[i] * tinte[0], o.c[i + 1] * tinte[1], o.c[i + 2] * tinte[2]); else this.c.push(o.c[i], o.c[i + 1], o.c[i + 2]);
    }
    for (let i = 0; i < o.h.length; i++) { this.h.push(hueso ?? o.h[i]); this.t.push(o.t[i]); } const I = o.i; if (this.inv) for (let i = 0; i < I.length; i += 3) this.i.push(I[i] + b, I[i + 2] + b, I[i + 1] + b); else for (let i = 0; i < I.length; i++) this.i.push(I[i] + b); return this;
  }
  get vertices() { return this.p.length / 3; }
  geometria() {
    const g = new BufferGeometry(), nv = this.p.length / 3; g.setAttribute('position', new BufferAttribute(new Float32Array(this.p), 3));
    const n = new Int8Array(nv * 4), c = new Uint8Array(nv * 4); for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++) { n[i * 4 + k] = Math.round(this.n[i * 3 + k] * 127); c[i * 4 + k] = Math.round(Math.max(0, Math.min(1, this.c[i * 3 + k])) * 255); } n[i * 4 + 3] = this.h[i]; c[i * 4 + 3] = this.t[i]; }
    // normal.w lleva el hueso (o cuánto lo mueve el viento) y color.w el tipo de material
    g.setAttribute('aN', new BufferAttribute(n, 4, false)); g.setAttribute('aC', new BufferAttribute(c, 4, false)); g.setIndex(nv < 65536 ? new BufferAttribute(new Uint16Array(this.i), 1) : new BufferAttribute(new Uint32Array(this.i), 1)); g.computeBoundingSphere(); return g;
  }
}
