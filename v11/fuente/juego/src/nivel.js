// Arma una página: islas, caminos entre islas, plumas, personas y lo que ya quedó resuelto.
import * as T from 'three';
import { Malla, azar } from './malla.js';
import { matMalla } from './luz.js';
import { P as PIEZAS } from './piezas.js';
import { Isla } from './isla.js';
import { Personaje } from './personajes.js';
import { GENTE } from './elenco.js';
import { hecho } from './tiempo.js';
const { sin, cos, min, max, PI, hypot, atan2 } = Math;
// salida suave con rebote
export const rebote = (q) => (q >= 1 ? 1 : 1 - (1 - q) ** 3 * cos(q * 9.5));

// ---- puente de hojas del libro: se despliega hoja por hoja
export class Puente {
  constructor(N, a, b, { ancho = 2.1, arco = 0.35, tipo = 'hoja', ya = false } = {}) {
    const M = N.M; this.M = M; this.N = N; const [x0, y0, z0] = a, [x1, y1, z1] = b, L = hypot(x1 - x0, z1 - z0), n = Math.max(3, Math.round(L / 0.56)), rum = atan2(x1 - x0, z1 - z0); this.a = a; this.b = b; this.L = L; this.rum = rum; this.t = 0; this.on = false; this.H = []; const r = azar(n * 7 + (x0 * 13 | 0)); const m0 = new Malla(); if (tipo === 'hoja') { m0.bloque(0, -0.1, 0, ancho, 0.1, 0.52, 0.03, '#FFF3D6', { base: true, n: 1 }); for (let i = 0; i < 3; i++) m0.caja(-0.08 * ancho + (i % 2) * 0.1, 0.004, -0.13 + i * 0.13, ancho * (0.62 - (i === 2 ? 0.2 : 0)), 0.006, 0.026, '#C2A276'); m0.caja(ancho * 0.43, 0.004, 0, 0.03, 0.006, 0.4, '#D8734A'); } else PIEZAS.tabla(m0, r, { w: ancho, d: 0.5 }); const g = m0.geometria();
    this.inst = new T.InstancedMesh(g, M.matI, n); this.inst.frustumCulled = false; M.esc.add(this.inst); M.som.agrega(this.inst, M.matSI); M.obj.add(this.inst); this.n = n; for (let i = 0; i < n; i++) { const q = (i + 0.5) / n; this.H.push({ q, x: x0 + (x1 - x0) * q, y: y0 + (y1 - y0) * q + sin(q * PI) * arco, z: z0 + (z1 - z0) * q, g: rum + (r() - 0.5) * 0.09, k: 0 }); }
    // superficie: tres tramos para seguir el arco
    this.sup = []; const K = 4; for (let i = 0; i < K; i++) { const p = (q) => [x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + sin(q * PI) * arco, z0 + (z1 - z0) * q], c = p(i / K), d = p((i + 1) / K), l = L / K; this.sup.push({ t: 'caja', x: (c[0] + d[0]) / 2, z: (c[2] + d[2]) / 2, hx: ancho / 2, hz: l / 2 + 0.12, rum, y0: min(c[1], d[1]) - 0.3, y1: (c[1] + d[1]) / 2, inc: (d[1] - c[1]) / l, sube: true, off: true, puente: true }); } M.sup.push(...this.sup); if (ya) this.abre(true); else this._pinta();
  }
  abre(ya = false) { this.on = true; this.t = ya ? 99 : 0; for (const s of this.sup) s.off = false; if (ya) { for (const h of this.H) h.k = 1; this._pinta(); } }
  _pinta() { const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(); this.H.forEach((h, i) => { const k = h.k; e.set((1 - k) * -2.2, h.g, 0, 'YXZ'); q.setFromEuler(e); const w = max(0.0001, k); m.compose(v.set(h.x, h.y - (1 - k) * 1.4, h.z), q, s.set(w, w, w)); this.inst.setMatrixAt(i, m); }); this.inst.instanceMatrix.needsUpdate = true; }
  actualiza(dt) { if (!this.on || this.t > 90) return; this.t += dt; let fin = true; this.H.forEach((h, i) => { const q = (this.t - i * 0.06) / 0.42; const k = q <= 0 ? 0 : rebote(q); if (q > 0 && !h.s) { h.s = 1; this.N.J.son.fx('hoja', i); if (i % 2 === 0) this.M.par.chispas(h.x, h.y + 0.1, h.z, 3, '#FFE08A', 1.4); } h.k = min(1.12, k); if (q < 1) fin = false; }); this._pinta(); if (fin) this.t = 99; }
}
// ---- plumas doradas para recoger
let gPl = null; const mallaPluma = () => gPl || (gPl = (() => { const m = new Malla(); m.de(3, () => { for (const s of [1, -1]) m.sup((u, v) => { const w = 0.115 * sin(PI * min(1, v * 0.9 + 0.1)) ** 0.8, x = (u - 0.5) * 2 * w; return [x + 0.05 * v * v, -0.26 + v * 0.56, s * (0.018 - Math.abs(x) * 0.12)]; }, 4, 8, (u, v) => [1, 0.72 + 0.16 * v, 0.18 + 0.2 * v], { inv: s < 0 }); m.capsula([-0.005, -0.38, 0], [0.03, 0.2, 0], 0.013, 0.008, '#FFF3C4', 6); }); return m.geometria(); })());
export class Plumas {
  constructor(N, max_ = 90) { this.N = N; this.M = N.M; this.L = []; this.inst = new T.InstancedMesh(mallaPluma(), this.M.matI, max_); this.inst.count = 0; this.inst.frustumCulled = false; this.inst.userData.comparte = true; this.M.esc.add(this.inst); this.M.som.agrega(this.inst, this.M.matSI); this.M.obj.add(this.inst); this.m = new T.Matrix4(); this.q = new T.Quaternion(); this.e = new T.Euler(); this.v = new T.Vector3(); this.s = new T.Vector3(); this.max = max_; }
  pon(x, y, z, o = {}) { if (this.L.length >= this.max) return null; const p = { x, y, z, t: Math.random() * 6, k: 0, ...o }; this.L.push(p); return p; }
  // salen de un punto y caen alrededor
  suelta(x, y, z, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = 0.9 + Math.random() * 1.3; this.pon(x, y, z, { vx: cos(a) * r * 1.3, vz: sin(a) * r * 1.3, vy: 5 + Math.random() * 2, cae: 1, id: null }); } }
  actualiza(dt, H) {
    const J = this.N.J, T0 = this.L, im = J.iman ? 3.4 : 1.5; for (let i = T0.length - 1; i >= 0; i--) { const p = T0[i]; p.t += dt; p.k = min(1, p.k + dt * 4); if (p.cae) { p.vy -= 16 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const s = this.M.piso(p.x, p.z, p.y + 0.6, 0.5), y = s ? s.h + 0.62 : -99; if (p.vy < 0 && p.y <= y) { p.y = y; p.cae = 0; } if (p.y < -14) { T0.splice(i, 1); continue; } } const dx = H.pos.x - p.x, dy = H.pos.y + 0.8 - p.y, dz = H.pos.z - p.z, d = hypot(dx, dy, dz); if (d < im && (!p.cae || p.t > 0.5) && p.t > 0.25) { const f = min(1, dt * (10 - d * 2)); p.x += dx * f; p.y += dy * f; p.z += dz * f; if (d < 0.62) { T0.splice(i, 1); J.pluma(p); this.M.par.chispas(p.x, p.y, p.z, 5, '#FFE27A', 1.8); } } }
    let n = 0; for (const p of T0) { this.e.set(0.22, p.t * 2.6, 0.32, 'YXZ'); this.q.setFromEuler(this.e); const s = 1.15 * rebote(p.k); this.inst.setMatrixAt(n++, this.m.compose(this.v.set(p.x, p.y + sin(p.t * 2.2) * 0.09, p.z), this.q, this.s.set(s, s, s))); } this.inst.count = n; this.inst.instanceMatrix.needsUpdate = true;
  }
}

export class Nivel {
  constructor(J, pag) { this.J = J; this.M = J.M; this.d = pag; this.puentes = {}; this.gente = {}; this.mov = []; this.restos = []; this.tk = new Set(); }
  // construye el mundo de la página; hechas: cuántas etapas ya están resueltas
  arma(hechas) {
    const { M, J, d } = this; M.limpia(); M.hora(d.hora); M.nHora = d.hora; const U = J.U; U.uGris.value = 1; if (d.auto && !d.listo) this._caminos(d); this.islas = d.islas.map((q) => M.isla(q)); const r = azar(d.n * 17 + 5); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const i of this.islas) { x0 = min(x0, i.x); x1 = max(x1, i.x); z0 = min(z0, i.z); z1 = max(z1, i.z); }
    for (let i = 0; i < 26; i++) { const x = x0 - 34 + r() * (x1 - x0 + 68), z = z0 - 40 + r() * (z1 - z0 + 62); if (this.islas.some((q) => hypot(q.x - x, q.z - z) < q.R + 5)) continue; M.cielo.cumulo(x, -10.5 + r() * 3.4, z, 2.4 + r() * 2.6, r, 6); }
    this.plumas = new Plumas(this); (d.plumas || []).forEach(([x, z, y = 0.75, isla = 0], i) => { const id = `${d.n}-${i}`, I = this.islas[isla]; if (!J.p.hechos.includes('pl' + id)) this.plumas.pon(I.x + x, (I.alt(I.x + x, I.z + z) ?? I.y) + y, I.z + z, { id }); });
    for (const p of d.pasos || []) this._pasos(p); (d.etapas || []).forEach((e, i) => { if (e.sigue) { const q = e.sigue; if (q.tipo === 'puente') { const A = this.islas[q.de], B = this.islas[q.a], pa = q.p0 || this.borde(A, B), pb = q.p1 || this.borde(B, A); this.puentes[i] = new Puente(this, pa, pb, { ya: i < hechas, ...(q.op || {}) }); } } });
    for (let i = 0; i < hechas; i++) { this.resuelta(i, true); if (d.etapas[i].reto.tipo === 'puente') hecho(this, d.etapas[i]); } return this;
  }
  // caminos de tierra desde la plaza hasta cada puente: salen de la dirección en que queda la otra isla
  _caminos(d) { d.listo = true; for (const e of d.etapas) { const q = e.sigue?.tipo === 'puente' ? e.sigue : e.reto.tipo === 'puente' ? e.reto : null; if (!q) continue; for (const [i, j] of [[q.de, q.a], [q.a, q.de]]) { const A = d.islas[i], B = d.islas[j], a = atan2(B.z - A.z, B.x - A.x), rz = A.rz ?? A.rx, R = 1 / hypot(cos(a) / A.rx, sin(a) / rz), et = d.etapas.find((x) => x.isla === i), c = et?.reto.en || [0, 0], p = (r) => [cos(a) * r, sin(a) * r]; (A.caminos ||= []).push([[[c[0] + (p(3)[0] - c[0]) * 0.6, c[1] + (p(3)[1] - c[1]) * 0.6], p(R * 0.62), p(R + 0.6)], 1.9]); } } }
  // punto del borde de una isla mirando hacia otra, un poco adentro
  borde(A, B, m = 0.55) { const a = atan2(B.z - A.z, B.x - A.x), r = A.rad(a) - m, x = A.x + cos(a) * r, z = A.z + sin(a) * r; return [x, (A.alt(x, z, 0) ?? A.y) + 0.03, z]; }
  // camino de saltos: piezas que flotan, algunas se mueven
  _pasos(p) {
    const { M } = this, m = new Malla(), r = azar((p.s || 3) * 9); const { t = 'islote', x, y = 0, z, R = 1.1, v = null } = p; if (t === 'islote') { m.torno([[0, -1.5], [R * 0.34, -1.1], [R * 0.72, -0.62], [R * 0.98, -0.24], [R * 1.02, -0.1]], 13, (u, w) => [0.55 + 0.12 * w, 0.38 + 0.1 * w, 0.27 + 0.08 * w], { onda: (a, w) => 0.1 * R * sin(a * 3 + w * 4) * (1 - w) }); m.torno([[R * 1.02, -0.12], [R * 1.06, -0.04], [R * 0.98, 0.02], [0, 0.03]], 20, (u, w) => (w < 0.4 ? [0.3, 0.56, 0.2] : [0.45, 0.7, 0.27])); m.de(4, () => { for (let i = 0; i < 4; i++) { const a = r() * 6.28, q = R * (0.6 + r() * 0.3); m.en(cos(a) * q, 0.02, sin(a) * q, () => PIEZAS.florcita(m, r, 0, 0, 0)); } }); }
    else if (t === 'libro') { m.bloque(0, -0.36, 0, 1.9, 0.36, 1.5, 0.06, p.c || '#B5392F', { base: true }); m.bloque(0.04, -0.3, 0.03, 1.84, 0.24, 1.46, 0.03, '#FFF3DC', { base: true }); m.bloque(0, -0.07, 0, 1.92, 0.07, 1.52, 0.03, p.c || '#B5392F', { base: true }); m.de(3, () => { m.caja(0, 0.004, 0, 1.2, 0.008, 0.05, '#F2C14A'); m.caja(0, 0.004, 0.2, 0.8, 0.008, 0.04, '#F2C14A'); }); } else if (t === 'cajon') m.en(0, -0.98, 0, 0, 0, 0, 1.36, () => PIEZAS.cajon(m, r)); else if (t === 'tambor') m.en(0, -0.86, 0, () => PIEZAS.tambor(m, r)); else if (t === 'letra') m.en(0, -1.05, 0, 0, 0, 0, [1.7, 1, 1.7], () => PIEZAS.tipoLetra(m, r));
    const o = M.movil(m), s = t === 'islote' || t === 'tambor' ? { t: 'disco', x, z, r: t === 'tambor' ? 0.74 : R, y0: y - 1, y1: y, sube: true, bota: t === 'tambor' } : { t: 'caja', x, z, hx: t === 'libro' ? 0.95 : t === 'letra' ? 0.68 : 0.49, hz: t === 'libro' ? 0.75 : t === 'letra' ? 0.68 : 0.49, rum: 0, y0: y - 1, y1: y, sube: true }; s.dx = s.dz = 0; s.golpe = 0; M.sup.push(s); const f = r() * 6; let hund = 0; const upd = (t0, dt) => { const nx = x + (v ? sin(t0 * v[2] + f) * v[0] : 0), nz = z + (v ? sin(t0 * v[2] + f) * v[1] : 0); s.dx = nx - s.x; s.dz = nz - s.z; s.x = nx; s.z = nz; const enc = this.J.H?.suelo === s; hund += ((enc ? 0.16 : 0) - hund) * min(1, dt * 6); s.golpe = max(0, s.golpe - dt * 3); s.y1 = y + sin(t0 * 1.1 + f) * 0.07 - hund; o.position.set(nx, s.y1, nz); o.rotation.y = t === 'libro' || t === 'letra' || t === 'cajon' ? 0 : f; const g = s.golpe; o.scale.set(1 + g * 0.1, 1 - g * 0.3 * sin(g * 12), 1 + g * 0.1); }; upd(0, 0); this.mov.push(upd);
  }
  // persona que queda libre y se instala en la isla
  persona(q, x, z, { rum = 0, ya = true } = {}) { let p = this.gente[q]; if (!p) { p = new Personaje(this.M, GENTE[q]); this.gente[q] = p; } p.pon(x, z, rum); p.ver(true); p.u.uYo.value = 1; if (ya) p.u.uEsp.value = 0; return p; }
  // camina hasta un punto en línea recta y se queda ahí
  camina(p, x, z, rum = 0) { p.ocup = true; p.mira = null; const f = (t0, dt) => { if (p.lleg) return; const dx = x - p.pos.x, dz = z - p.pos.z, d = hypot(dx, dz), v = 2.6; if (d < 0.08) { p.lleg = 1; p.vel = 0; p.rumD = rum; p.ocup = false; return; } const q = min(1, (v * dt) / d); p.pos.x += dx * q; p.pos.z += dz * q; p.pos.y = this.M.altura(p.pos.x, p.pos.z); p.rumD = atan2(dx, dz); p.vel = v; }; p.lleg = 0; this.mov.push(f); }
  resuelta(i, ya = false) { const e = this.d.etapas[i], I = this.islas[e.isla]; const V = this.islas[e.voz?.isla ?? e.isla]; this.M.vida(I.x, I.z, I.R + 4, { ya }); if (V !== I) this.M.vida(V.x, V.z, V.R + 4, { ya }); if (ya && e.voz) [].concat(e.voz.q).forEach((q, k) => this.persona(q, V.x + e.voz.x + k * 1.4, V.z + e.voz.z, { rum: 0.1 })); }
  // de noche solo caben cinco luces: se prenden las de los faroles más cercanos
  _faroles(H) { if (!this.fl) { this.fl = []; for (const [k, i] of this.d.islas.entries()) for (const [q, x, z] of i.cosas || []) if (q === 'farola') this.fl.push([this.islas[k].x + x, (this.islas[k].alt(this.islas[k].x + x, this.islas[k].z + z) ?? 0) + 2.1, this.islas[k].z + z]); } const P = H.pos; this.M.luces([...this.fl].sort((a, b) => hypot(a[0] - P.x, a[2] - P.z) - hypot(b[0] - P.x, b[2] - P.z)).slice(0, 5).map(([x, y, z]) => [x, y, z, 1])); }
  actualiza(dt, H, cam) { const t = this.M.t; if (this.d.hora === 'noche' && (this.tf = (this.tf || 0) - dt) <= 0) { this.tf = 0.4; this._faroles(H); } for (const f of this.mov) f(t, dt); for (const k in this.puentes) this.puentes[k].actualiza(dt); this.plumas?.actualiza(dt, H); for (const k in this.gente) { const p = this.gente[k]; if (!p.vis) continue; const d = hypot(H.pos.x - p.pos.x, H.pos.z - p.pos.z); if (!p.ocup) { p.mira = d < 5 ? H.pos : null; if (d < 2.4 && !p.salud && p.u.uEsp.value === 0) { p.salud = 1; p.haz('saluda', 1.4); } if (d > 6) p.salud = 0; } p.actualiza(dt, cam); } }
  quita() { for (const k in this.gente) this.gente[k].quita(); this.gente = {}; for (const r of this.restos) { for (const t of r.ti || []) t.quita(); r.alQuitar?.(); } this.restos = []; }
}
export { Isla, matMalla };
