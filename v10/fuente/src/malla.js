// Taller de mallas en JavaScript: superficies suaves con color y hueso por vértice.
// Ejes de three.js: x derecha, y arriba, z hacia el frente del personaje.
import { BufferGeometry, BufferAttribute, Matrix4, Vector3 } from 'three';

export const hx = (h) => { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); };
export const osc = (c, k) => c.map((v) => Math.max(0, Math.min(1, v * k)));
export const mez = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const C = (c) => (typeof c === 'string' ? hx(c) : c);
const PI = Math.PI;

export class Malla {
  constructor() { this.p = []; this.n = []; this.c = []; this.h = []; this.t = []; this.i = []; this.M = [new Matrix4()]; this.hueso = 0; this.tipo = 0; }
  // contexto con traslación, giro (grados) y escala
  en(x, y, z, rx, ry, rz, e, fn) {
    if (typeof rx === 'function') { fn = rx; rx = ry = rz = 0; e = 1; } else if (typeof e === 'function') { fn = e; e = 1; }
    const g = PI / 180, m = new Matrix4().makeTranslation(x, y, z).multiply(new Matrix4().makeRotationY(ry * g)).multiply(new Matrix4().makeRotationX(rx * g)).multiply(new Matrix4().makeRotationZ(rz * g));
    const s = Array.isArray(e) ? e : [e, e, e]; m.multiply(new Matrix4().makeScale(...s));
    this.M.push(this.M[this.M.length - 1].clone().multiply(m)); fn(this); this.M.pop(); return this;
  }
  con(hueso, fn) { const a = this.hueso; this.hueso = hueso; fn(this); this.hueso = a; return this; }
  _v(P, N, col) {
    const m = this.M[this.M.length - 1], v = new Vector3(...P).applyMatrix4(m); this.p.push(v.x, v.y, v.z);
    const e = m.elements, n = new Vector3(...N), sx = Math.hypot(e[0], e[1], e[2]), sy = Math.hypot(e[4], e[5], e[6]), sz = Math.hypot(e[8], e[9], e[10]);
    n.set(n.x / (sx * sx), n.y / (sy * sy), n.z / (sz * sz)).transformDirection(m); this.n.push(n.x, n.y, n.z); this.c.push(...col); this.h.push(this.hueso); this.t.push(this.tipo); return this.p.length / 3 - 1;
  }
  // superficie paramétrica f(u,v) -> [x,y,z]; col puede ser función (u,v); cu: cerrada en u
  sup(f, nu, nv, col, { cu = false, inv = false } = {}) {
    const P = [], cf = typeof col === 'function' ? col : null, c0 = cf ? null : C(col), ce = this.M[this.M.length - 1].determinant() < 0 !== inv;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(f(i / nu, j / nv));
    const at = (i, j) => P[Math.max(0, Math.min(nv, j)) * (nu + 1) + (cu ? ((i % nu) + nu) % nu : Math.max(0, Math.min(nu, i)))];
    const b = this.p.length / 3;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const a = at(i - 1, j), d = at(i + 1, j), e = at(i, j - 1), g = at(i, j + 1); let U = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], V = [g[0] - e[0], g[1] - e[1], g[2] - e[2]];
      if (Math.hypot(...U) < 1e-7) { const w = j === 0 ? 1 : j === nv ? nv - 1 : j, q = at(i - 1, w), r = at(i + 1, w); U = [r[0] - q[0], r[1] - q[1], r[2] - q[2]]; }
      let N = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]]; const l = Math.hypot(...N) || 1; const s = inv ? -1 / l : 1 / l; N = N.map((q) => q * s); this._v(at(i, j), N, cf ? C(cf(i / nu, j / nv)) : c0);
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
    const m = this.M[this.M.length - 1]; const a = P[0], b = P[1], c = P[2], U = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], V = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; let N = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]]; const l = Math.hypot(...N) || 1; N = N.map((q) => q / l);
    const cc = C(col), I = P.map((p) => this._v(p, N, cc)), ce = m.determinant() < 0; for (let k = 1; k < I.length - 1; k++) ce ? this.i.push(I[0], I[k + 1], I[k]) : this.i.push(I[0], I[k], I[k + 1]);
    if (doble) this.poli([...P].reverse(), col); return this;
  }
  caja(x, y, z, w, h, d, col, { base = false } = {}) {
    const a = w / 2, c = d / 2, y0 = base ? y : y - h / 2, y1 = y0 + h, V = [[x - a, y0, z - c], [x + a, y0, z - c], [x + a, y0, z + c], [x - a, y0, z + c], [x - a, y1, z - c], [x + a, y1, z - c], [x + a, y1, z + c], [x - a, y1, z + c]], q = C(col);
    [[0, 1, 2, 3, 0.8], [7, 6, 5, 4, 1.05], [3, 2, 6, 7, 1], [1, 0, 4, 5, 0.97], [2, 1, 5, 6, 0.95], [0, 3, 7, 4, 0.95]].forEach(([i, j, k, l, s]) => this.poli([V[i], V[j], V[k], V[l]], osc(q, s))); return this;
  }
  viga(p, q, g, col, g2 = g) {
    const d = [0, 1, 2].map((i) => q[i] - p[i]), L = Math.hypot(...d), w = d.map((k) => k / L), up = Math.abs(w[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]; let r = [w[1] * up[2] - w[2] * up[1], w[2] * up[0] - w[0] * up[2], w[0] * up[1] - w[1] * up[0]]; const l = Math.hypot(...r); r = r.map((k) => k / l); const u = [r[1] * w[2] - r[2] * w[1], r[2] * w[0] - r[0] * w[2], r[0] * w[1] - r[1] * w[0]];
    const e = (o, a, b) => o.map((k, i) => k + r[i] * a * g / 2 + u[i] * b * g2 / 2), A = [e(p, -1, -1), e(p, 1, -1), e(p, 1, 1), e(p, -1, 1)], B = [e(q, -1, -1), e(q, 1, -1), e(q, 1, 1), e(q, -1, 1)], cc = C(col);
    this.poli([A[3], A[2], A[1], A[0]], cc); this.poli(B, cc); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.poli([A[i], A[j], B[j], B[i]], osc(cc, [0.86, 0.95, 1.05, 0.95][i])); } return this;
  }
  geometria() {
    const g = new BufferGeometry(), nv = this.p.length / 3; g.setAttribute('position', new BufferAttribute(new Float32Array(this.p), 3));
    const n = new Int8Array(nv * 4), c = new Uint8Array(nv * 4); for (let i = 0; i < nv; i++) { for (let k = 0; k < 3; k++) { n[i * 4 + k] = Math.round(this.n[i * 3 + k] * 127); c[i * 4 + k] = Math.round(this.c[i * 3 + k] * 255); } n[i * 4 + 3] = this.h[i]; c[i * 4 + 3] = this.t[i]; }
    // normal.w lleva el hueso y color.w el tipo de material
    g.setAttribute('aN', new BufferAttribute(n, 4, false)); g.setAttribute('aC', new BufferAttribute(c, 4, false)); g.setIndex(nv < 65536 ? new BufferAttribute(new Uint16Array(this.i), 1) : new BufferAttribute(new Uint32Array(this.i), 1)); g.computeBoundingSphere(); return g;
  }
}
