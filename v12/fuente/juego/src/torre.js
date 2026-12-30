// «La torre de vidrio»: cinco pisos de vidrio en medio de la bahía. Se lee la pregunta, los vidrios se prenden de colores y los equivocados se quiebran:
// quien esté encima cae al piso de abajo. La torre se mece cada vez más, y al final se desploma con todos encima.
import { DICE } from '../contenido/kuntur.js';
import { Prueba, RESP, COL } from './carrera.js';
import { Malla, hx } from './malla.js';
import { Solido } from './fisica.js';
import { lin } from './luz.js';
import { Rumor } from './rumor.js';
import { Vidrios, Esquirlas, hexa } from './vidrio.js';
import { el } from './ui.js';
import * as T from 'three';
const { sin, cos, PI, abs, max, min, floor, hypot, random, sqrt, atan2, round } = Math, TAU = PI * 2;
const W = 2.02, RH = W / sqrt(3), FI = 1.5 * RH, H = 5.2, NP = 5, RB = 5.72, CEN = 9;   // ancho del vidrio, radio, fila, alto de cada piso, pisos, radio de la baranda y vidrio del centro
export const CEL = []; for (let r = -2; r <= 2; r++) { const n = 5 - abs(r); for (let i = 0; i < n; i++) CEL.push([(i - (n - 1) / 2) * W, r * FI]); }
const CP = ['mar', 'menta', 'mango', 'coral', 'uva'];
// contorno de seis lados con esquinas suaves
const seis = (R, y, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * TAU, b = ((a + 1e-6) % (PI / 3)) - PI / 6, r = min((R * cos(PI / 6)) / cos(b), R * 0.965); return [cos(a) * r, y, sin(a) * r]; });

export class Torre extends Prueba {
  static id = 'torre'; static tipo = 'Resistencia'; static n = 'La torre de vidrio'; static corto = 'Párate en el vidrio correcto o caes un piso'; static ic = 'torre'; static voz = DICE.voz.torre; static musica = 'puya'; static cuantas = 5; static ya = '¡Aguanta!';
  arma() {
    const { P, M, J } = this, v = M.h > M.w; this.lineal = false; this.hora = 'tarde'; M.hora('tarde'); this.Y0 = J.F.agua - 1; this.G = new T.Group(); this.G.position.set(0, this.Y0, 0); M.esc.add(this.G); this.mr = 0; this.am = 0; this.cx = this.cz = 0; this.cin = [0, 0]; M.agua = J.F.agua;
    this.vi = new Vidrios(M, hexa(RH * 0.975), NP * 19, { h: 0.34, fig: 0.66, grupo: this.G }); this.esq = new Esquirlas(M, 190); this.pisos = []; for (let k = 0; k < NP; k++) this.pisos.push(this.piso(k)); this.kV = NP - 1; this.pone(0, 0, 0);
    // punto de regreso de cada piso
    for (const p of this.pisos) { P.punto(0, p.y, 2.95); p.punto = P.pts[P.pts.length - 1]; }
    // balsa donde termina la fiesta
    P.losa(0, J.F.agua + 0.75, 17.5, 9, 6, { t: 9, c: COL.mango, patas: false }); P.m.tipo = 8; for (const s of [-1, 1]) P.m.capsula([s * 3.6, J.F.agua, 20], [s * 3.6, J.F.agua, 15], 0.62, 0.62, 'FFFFFF', 12); P.m.tipo = 0; P.corta(); M.cielo.espuma(0, 17.5, 5.4, 3.9); M.cielo.espuma(0, 0, 7, 7);
    this.rum = new Rumor(M, 1.7); this.rum.pon(-7.6, this.pisos[NP - 1].y + 1.2, -6.4); this.vista = { v: [57, 18.8, 9.6, 0, -1.5], h: [45, 13.6, 8.2, 0, -1.5] }; this.foco0 = { x: 0, z: 0, y: this.pisos[NP - 1].y, kx: 0.22, kz: 0.16 }; this.torreta(); void v;
  }
  // un piso: armazón, columnas hasta el de abajo, vidrios y su física
  piso(k) {
    const { M, J } = this, y = k * H, c = COL[CP[k]], m = new Malla(), F = J.F, pie = k ? -H : J.F.agua - 1.4; m.tipo = 8; const ra = (u, w) => hx(floor(w * 36) % 2 ? 'FFFFFF' : c); m.tubo(seis(RB - 0.3, -0.2), 0.27, c, 10); m.tubo(seis(RB, 0.52), 0.19, ra, 10);
    for (let i = 0; i < 6; i++) { const a = (i * PI) / 3, X = cos(a) * RB * 0.955, Z = sin(a) * RB * 0.955; m.tubo(Array.from({ length: 9 }, (_, q) => [X, 0.5 + ((pie - 0.5) * q) / 8, Z]), 0.17, (u, w) => hx(floor(w * 9) % 2 ? 'FFFFFF' : c), 9); m.bola(X, 0.66, Z, 0.3, 0.3, 0.3, 'FFC93C', 12, 9); const b = a + PI / 6, x = cos(b) * RB * 0.855, z = sin(b) * RB * 0.855; m.capsula([x, -0.2, z], [x, 0.5, z], 0.11, 0.11, 'FFFFFF', 8); if (i % 2 === 0) { const a2 = a + PI / 3, X2 = cos(a2) * RB * 0.955, Z2 = sin(a2) * RB * 0.955; m.capsula([X, -0.3, Z], [X2, pie + 0.4, Z2], 0.07, 0.07, 'FFFFFF', 7); m.capsula([X2, -0.3, Z2], [X, pie + 0.4, Z], 0.07, 0.07, 'FFFFFF', 7); } }
    m.torno([[0.62, pie + 0.4], [0.62, -0.5], [1.02, -0.34], [1.06, 0.5], [0.98, 0.86], [0.6, 1.02], [0, 1.06]], 24, (u, w) => (w > 0.52 ? hx(floor(u * 12) % 2 ? 'FFFFFF' : c) : hx(floor(w * 20) % 2 ? 'FFFFFF' : c)), { suave: 2 });
    m.tipo = 0; const o = M.movil(m); this.G.add(o); o.position.y = y - this.Y0; const p = { k, y, o, S: [], ti: [] }, S = (q, lx, ly, lz, ry) => { F.pon(q); p.S.push({ s: q, lx, ly: y + ly - this.Y0, lz, ry }); return q; };
    CEL.forEach(([x, z], i) => { const q = this.vi.L[k * 19 + i]; q.x = x; q.y = y - this.Y0; q.z = z; q.vis = i !== CEN; const t = { i, k, q, op: -1, x, z, s: i === CEN ? null : S(new Solido(0, x, y - 0.17, z, W / 2, 0.17, FI / 2, { movil: true }), x, -0.17, z, 0) }; if (t.s) { t.s.cinta = this.cin; t.s.loma = true; } p.ti.push(t); });
    S(new Solido(2, 0, y + 0.45, 0, 1.0, 0.6, 1.0, { movil: true, rebote: 2.6, bota: 8.2 }), 0, 0.45, 0, 0); p.ba = []; for (let i = 0; i < 6; i++) { const a = PI / 6 + (i * PI) / 3, d = RB * 0.866; p.ba.push(S(new Solido(0, 0, y, 0, RB * 0.5, 0.42, 0.2, { movil: true, rebote: 2.2 }), cos(a) * d, 0.32, sin(a) * d, atan2(-cos(a), -sin(a)))); } return p;
  }
  // mueve toda la torre: figura y física juntas
  pone(ax, az, dt) {
    const G = this.G; G.rotation.set(ax, 0, az); G.updateMatrix(); const e = G.matrix.elements, X = [e[0], e[1], e[2]], Y = [e[4], e[5], e[6]], Z = [e[8], e[9], e[10]]; this.ej = [X, Y, Z]; const k = this.J.est.a.tranquilo ? 6 : 16; this.cin[0] = max(-2, min(2, Y[0] * k)); this.cin[1] = max(-2, min(2, Y[2] * k)); if (dt) { this.gir = [(ax - (this.ax ?? ax)) / dt, (az - (this.az ?? az)) / dt]; } this.ax = ax; this.az = az;
    for (const p of this.pisos) for (const q of p.S) { const { s, lx, ly, lz, ry } = q; s.va(e[12] + X[0] * lx + Y[0] * ly + Z[0] * lz, e[13] + X[1] * lx + Y[1] * ly + Z[1] * lz, e[14] + X[2] * lx + Y[2] * ly + Z[2] * lz, dt); if (s.t) continue; if (!ry) { s.X = X; s.Y = Y; s.Z = Z; } else { const c = cos(ry), n = sin(ry); s.X = X.map((v, i) => v * c - Z[i] * n); s.Y = Y; s.Z = X.map((v, i) => v * n + Z[i] * c); } }
  }
  // de coordenadas del mundo a las de la torre
  aTorre(c) { const e = this.G.matrix.elements, dx = c.x - e[12], dy = c.y - e[13], dz = c.z - e[14], [X, Y, Z] = this.ej; return [dx * X[0] + dy * X[1] + dz * X[2], dx * Y[0] + dy * Y[1] + dz * Y[2] + this.Y0, dx * Z[0] + dy * Z[1] + dz * Z[2]]; }
  aMundo(x, y, z) { return new T.Vector3(x, y - this.Y0, z).applyMatrix4(this.G.matrix); }
  en(c) { const [x, y, z] = this.aTorre(c), p = this.pisos[c.pi]; if (!p || y < p.y - 0.9 || y > p.y + 2.4) return null; let m = 1.3, r = null; for (const t of p.ti) { if (!t.s) continue; const d = hypot(t.x - x, t.z - z); if (d < m) { m = d; r = t; } } return r; }
  zona(c) { const t = c.est === 'agua' ? null : this.en(c); return t && t.op >= 0 ? t.op : null; }
  buena(z) { return this.ops[z][1]; }
  // ---- arranque
  salida() { super.salida(); const C = this.todos, y = this.pisos[NP - 1].y; C.forEach((c, i) => { c.pts = 0; c.pi = NP - 1; const a = (i / C.length) * TAU + PI / 2, R = 3.6; c.pon(cos(a) * R, y + 0.03, sin(a) * R, atan2(-cos(a), -sin(a))); c.punto = this.pisos[NP - 1].punto; }); this.J.cam.foco = this.foco0; }
  monta() { super.monta(); this.J.cam.foco = this.foco0; }
  get sitio() { return this._si ||= { x: 4.7, y: 0, z: -7.2 }; }
  paseo(v) { const y = this.pisos[NP - 1].y; return v ? [[[10, -2.5, 27], [0, 11, 0], 62], [[7, y + 5.5, 17], [0, y - 3.5, 0], 56]] : [[[14, -2.5, 24], [0, 10, 0], 52], [[10, y + 4.6, 14], [0, y - 2.5, 0], 46]]; }
  avance(c) { return (c.pi ?? 0) * 1000 + (c.pts || 0) * 10 - (c.yo ? 0 : 0.5); }
  // torrecita de la orilla: cuántos van en cada piso
  torreta() { this.hudT = el('div.torreta', { role: 'img', 'aria-label': 'Piso en el que vas' }, ...Array.from({ length: NP }, (_, i) => el('div.pi', { style: `--c:#${COL[CP[NP - 1 - i]]}` }, el('b', {}, String(NP - i)), el('span')))); this.J.pan.hud.append(this.hudT); }
  pintaT() { const F = this.todos.map((c) => (c.pi ?? 0) + (c.yo ? 'y' : '')).join(); if (F === this._ft) return; this._ft = F; for (let i = 0; i < NP; i++) { const k = NP - 1 - i, n = this.hudT.children[i], C = this.todos.filter((c) => c.pi === k); n.classList.toggle('yo', this.yo.pi === k); n.lastChild.replaceChildren(...C.map((c) => el('i' + (c.yo ? '.yo' : '')))); } }
  limpia() { super.limpia(); this.hudT?.remove(); if (this.G) this.G.removeFromParent(); }
  // ---- a cada paso
  regla(dt) {
    const t = this.P.t; this.am += ((this.amp ?? 0.01) - this.am) * min(1, dt * 0.9); const A = this.am; if (this.cae) { const c = this.cae; c.t += dt; c.v += (0.05 + 1.5 * sin(min(1.4, c.a + 0.05))) * dt; c.a = min(1.45, c.a + c.v * dt); this.cz = c.s * c.a; this.cx = c.a * 0.24; }
    this.pone(A * (0.7 * sin(t * 0.86 + 0.4) + 0.3 * sin(t * 1.43 + 1.9)) + this.cx, A * (0.7 * sin(t * 1.02) + 0.3 * sin(t * 1.67 + 0.7)) + this.cz, dt); for (const p of this.pisos) for (const q of p.rom || []) if (!q.ya && (q.t -= dt) <= 0) this.quiebra(p, q);
    for (const c of this.todos) { if (this.modo === 'fin' && c.est === 'agua' && !c.yo) { c.fijo = true; c.p.ver(false); } if (c.est === 'agua' || c.ani || c.meta) continue; const [x, y, z] = this.aTorre(c); if (this.modo !== 'fin' && c.pi > 0 && y < this.pisos[c.pi].y - 1.1 && hypot(x, z) < RB) { c.pi--; c.punto = this.pisos[c.pi].punto; if (c.yo) this.bajo(); } if (hypot(x, z) < 1.25 && y > this.pisos[c.pi].y + 0.6 && c.c.piso) { const l = hypot(x, z) || 1; c.c.vx += (x / l) * 30 * dt; c.c.vz += (z / l) * 30 * dt; } }
    if (this.fase === 'corre') for (const r of this.riv) this.guia(r, dt);
  }
  bajo() { const y = this.yo; this.foco0.y = this.pisos[y.pi].y; this.kV = y.pi; this.J.son.fx('huye', 0.5); this._puestos(true); }
  dibuja(dt) {
    const yo = this.yo, kv = this.cine ? NP - 1 : this.kV, Y = this.pisos[min(NP - 1, kv)].y; for (const p of this.pisos) { const v = p.k <= kv; p.o.visible = v && !p.fuera; for (const t of p.ti) if (t.s) t.q.vis = v; } for (const c of this.riv) { const v = (this.cine && !(this.modo === 'fin' && c.est === 'agua')) || (!this.cine && c.y < Y + 3.5); if (this.fase === 'corre' && this.G.visible && c.p.vis !== v) { c.p.ver(v); if (v) c.dibuja(0.001, this.M.cam); } }
    this.vi.dibuja(dt); this.esq.dibuja(dt); this.rum.mir = yo.c; if (!this.cine) this.rum.va(-7.4, Y + 1.3, -6.2, 2.6); this.rum.actualiza(dt); this.pintaT(); this.sitio.y = Y + 1.5; this.J.K.sitio = this.cine ? null : this.sitio;
  }
  // ---- los vidrios se rompen y vuelven
  rompeP(p, malos, a = 0) { p.rom = malos.map((t) => { t.q.gD = 1; t.q.luD = 0; return { q: t, t: a + 0.05 + ((t.z + 4) / 8) * 0.22 + random() * 0.16, ya: false }; }); }
  quiebra(p, r) { r.ya = true; const { q: t } = r; if (t.s.off) return; t.s.off = true; const ve = p.k <= (this.cine ? NP - 1 : this.kV), w = this.aMundo(t.x, p.y, t.z); if (ve) { this.esq.rompe(w.x, w.y, w.z, RH, t.q.c, { n: p.k === this.yo.pi || this.cine ? 11 : 5 }); if (p.k >= this.yo.pi - 1) this.J.son.fx('vidrio', p.k === this.yo.pi || this.cine ? 0.8 : 0.3); } this.vi.rompe(t.q); for (const c of this.todos) { if (c.pi !== p.k || c.fijo || c.ani || c.est === 'agua') continue; const [x, y, z] = this.aTorre(c); if (hypot(x - t.x, z - t.z) < W * 0.56 && y < p.y + 0.5) { c.c.despega(); c.pasa('tumbo'); c.dT = 0.45; c.inm = 1.2; c.c.vx *= 0.3; c.c.vz *= 0.3; c.c.vy = 1.6; c.sx = (random() - 0.5) * 9; c.sz = (random() - 0.5) * 9; if (c.yo) this.J.cam.mueve(0.4); } } }
  rehace(p) { p.rom = null; for (const t of p.ti) { if (!t.s) continue; t.op = -1; this.vi.prende(t.q, -1); t.q.gD = 0; t.q.luD = 0; if (t.s.off) { t.s.off = false; this.vi.vuelve(t.q); } } }
  // ---- rondas
  async arranca() { const { J } = this, n = this.items.length; for (let i = 0; i < n; i++) { await this.ronda(i, i / max(1, n - 1)); if (!this.vivo) return; } const R = this.res.map((r, i) => (r.ok ? -1 : i)).filter((i) => i >= 0).slice(0, 2); if (R.length) { J.pan.tarjeta(null); J.pan.grita(['¡Revancha!', 'Si aciertas, Kuntur te sube un piso'], 'oro', 2.1); J.voces.di('kuntur', DICE.revancha); J.son.fx('fanfa'); await J.espera(2.2); for (const i of R) { await this.ronda(i, 0.7, true); if (!this.vivo) return; } } await this.final(); }
  reparte(p) { const A = this.baraja([0, 0, 1, 1, 2, 2]), B = this.baraja([0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2]); for (const t of p.ti) { if (!t.s) continue; t.op = hypot(t.x, t.z) < W * 1.2 ? A.pop() : B.pop(); this.vi.prende(t.q, this.F[t.op], random() * 0.3); } }
  async ronda(i, d, rev = false) {
    const { J } = this, q = this.items[i], ops = this.baraja([[q.ok, true], ...q.no.map((x) => [x, false])]), F = this.baraja([0, 1, 2, 3]).slice(0, 3), a = J.est.a, yo = this.yo; this.abre(i); this.ops = ops; this.F = F; this.modo = 'lee'; this.amp = (0.012 + d * 0.02) * (a.calma ? 0.3 : 1); for (const p of this.pisos) this.rehace(p); J.pan.tarjeta({ tit: rev ? '¡Revancha! Léela otra vez' : 'Lee con calma', t: q.q, ops: ops.map((o, k) => ({ f: F[k], t: o[0] })), n: rev ? 0 : this.items.length, i, h: this.hist(), vz: [['narra', q.q]] }); J.son.modo(1); J.son.fx('hoja'); J.voces.di('narra', q.q); await this.lee(q.q, ops.map((o) => o[0])); if (!this.vivo) return;
    // se prenden los vidrios y la torre se mueve más
    for (const p of this.pisos) this.reparte(p); this.modo = 'va'; this.t1 = this.t; const Tt = (this.Tt = (7.2 - d * 1.2) * (a.lento ? 1.5 : 1)); for (const r of this.riv) { r.re = 0.25 + random() * 1.6; r.op = null; r.duda = random() < 0.3; } this.amp = (0.026 + d * 0.05) * (a.tranquilo ? 0.45 : 1) * (a.calma ? 0.5 : 1); J.son.modo(0); J.pan.grita(['¡Al vidrio correcto!'], 'oro', 0.95); J.son.fx('ya'); if (d > 0.2) J.espera(1.1).then(() => { if (this.modo === 'va') J.son.fx('tambalea'); }); let p3 = 3, gr = 0;
    J.cuando(() => { if (this.modo !== 'va' || !this.vivo) return true; const s = this.Tt - (this.t - this.t1); J.pan.reloj(s / this.Tt); if (s < p3 && p3 > 0) { p3--; J.son.fx('pip'); J.son.fx('grieta', 0.7); gr++; for (const p of this.pisos) for (const t of p.ti) if (t.s) t.q.gD = 0.13 * gr + random() * 0.08; } return false; }); await this.plazo(); if (!this.vivo) return;
    // se quiebra lo que no era
    this.modo = 'cae'; J.pan.reloj(null); const z = this.quedo(), ok = z !== null && ops[z][1]; if (ok && this.zona(yo) !== z && yo.est !== 'agua') { const p = this.pisos[yo.pi], [x, , w] = this.aTorre(yo), t = p.ti.filter((u) => u.s && u.op === z).sort((a, b) => hypot(a.x - x, a.z - w) - hypot(b.x - x, b.z - w))[0], m = this.aMundo(t.x, p.y, t.z); this.rescate(yo, { x: m.x, y: m.y, z: m.z }); } for (const c of this.riv) { const u = c.est === 'agua' ? null : this.en(c); if (u && ops[u.op][1]) { c.pts++; J.espera(0.5).then(() => c.haz('alegre', 1.3)); } } const pts = this.responde(i, ok, z !== null ? ops[z][0] : null);
    for (const p of this.pisos) { for (const u of p.ti) if (u.s && ops[u.op][1]) { u.q.gD = 0; u.q.luD = 1; } this.rompeP(p, p.ti.filter((u) => u.s && !ops[u.op][1])); } J.son.fx('grieta', 1.2); J.cam.mueve(0.34); const mio = yo.pi; if (ok) { J.quieto = true; J.espera(0.95).then(() => { J.quieto = false; }); }
    J.espera(0.52).then(() => { if (this.vivo) for (const p of this.pisos) if (p.k < mio) this.rehaceSolo(p); }); J.espera(1.5).then(() => { if (this.vivo) for (const p of this.pisos) this.rehace(p); });
    if (ok) { yo.pts++; await J.espera(0.42); if (!this.vivo) return; this.elogio(pts, yo.x, yo.y + 1.6, yo.z); this.alegra(1.2); this.rum.haz('susto'); J.pan.dice(q.por, 'ok', this.si + q.ok); if (rev && yo.pi < NP - 1) { await J.espera(0.9); if (!this.vivo) return; yo.pi++; yo.punto = this.pisos[yo.pi].punto; this.foco0.y = this.pisos[yo.pi].y; this.kV = yo.pi; J.pan.grita(['¡Arriba!', `Vuelves al piso ${yo.pi + 1}`], 'oro', 1.2); await this.rescate(yo, this.sobre(yo.pi)); } }
    else { await J.espera(0.3); if (!this.vivo) return; this.burla(); J.pan.grita(z !== null ? (mio ? ['¡Crac!', `Caes al piso ${mio}`] : ['¡Crac!', 'Al agua']) : ['¡Te faltó pisar un vidrio!'], 'mal', 1.2); J.pan.dice(q.por, '', 'Era: ' + q.ok); } J.voces.di('narra', q.por); this.amp = 0.02 * (a.calma ? 0.3 : 1); this._puestos(true); await J.espera(this.oir(q.por, 3.9)); while (this.vivo && (yo.est === 'agua' || yo.ani)) await J.espera(0.2); this.modo = 'lee';
  }
  // en los pisos de abajo el vidrio vuelve antes de que alguien le caiga encima
  rehaceSolo(p) { for (const r of p.rom || []) r.ya = true; for (const t of p.ti) if (t.s?.off) { t.s.off = false; this.vi.prende(t.q, -1); t.q.gD = 0; this.vi.vuelve(t.q); } }
  sobre(k) { const w = this.aMundo(0, this.pisos[k].y, 2.95); return { x: w.x, y: w.y, z: w.z, i: k, n: 0 }; }
  _puestos(ya) { if (ya) this.tp = 8; super._puestos(); }
  async cayo(c) { if (this.fase === 'fin' || this.modo === 'fin') return; await this.J.espera(0.6); if (!this.vivo || this.modo === 'fin') return; await this.rescate(c, this.sobre(c.pi)); }
  // ---- la torre se desploma
  async final() {
    const { J, M, yo } = this, v = M.h > M.w, k = yo.pi, ca = J.est.a.calma; this.modo = 'fin'; this._puestos(true); const pu = this.puesto; this.conPuesto = false; this.pintaT(); this.pisoF = k + 1; J.pan.tarjeta(null); this.cine = true; this.amp = ca ? 0.03 : 0.085; J.pan.grita(['¡La torre se cae!', `Aguantaste hasta el piso ${k + 1}`], 'mal', 2.2); J.son.fx('tambalea'); J.cam.mueve(0.6); J.cam.vk = 2.4; J.cam.plano(v ? [9, 15, 41] : [13, 13, 32], [0, 9.5, 0], v ? 60 : 50); for (const c of this.riv) { c.dest = null; c.para(); c.haz('susto', 2); } J.quieto = true; await J.espera(1.25); if (!this.vivo) return; for (const p of this.pisos) for (const t of p.ti) if (t.s) t.q.gD = 0.7 + random() * 0.3; J.son.fx('grieta', 1.3); await J.espera(0.75); if (!this.vivo) return; this.cae = { t: 0, a: 0.05, v: 0.12, s: 1 }; J.son.fx('derrumbe'); J.cam.mueve(1);
    for (let i = 0; i < NP; i++) { const p = this.pisos[i]; this.rompeP(p, p.ti.filter((t) => t.s && !t.s.off), i * 0.05); for (const b of p.S) if (!b.s.t || b.s.bota) b.s.off = b.s.off || !p.ti.some((t) => t.s === b.s); for (const c of this.todos) if (c.pi === i) { c.c.despega(); c.pasa('tumbo'); c.dT = 3; c.inm = 3; c.c.vx = -2.4 - random() * 3; c.c.vz = 2 + random() * 3.5; c.c.vy = 4.5 + random() * 2.5; c.sx = 5; c.sz = 4 + random() * 4; } if (i % 2 === 0) J.cam.mueve(0.6); await J.espera(0.17); if (!this.vivo) return; }
    await J.espera(1.5); if (!this.vivo) return; for (const p of this.pisos) J.espera(random() * 0.2).then(() => { p.fuera = true; }); for (let i = 0; i < 7; i++) J.chapuzon(-3 - i * 2.4, (random() - 0.5) * 7); J.son.fx('chapuz', 1.3); J.cam.mueve(0.7); await J.espera(0.8); if (!this.vivo) return;
    // todos a la balsa
    J.quieto = false; const y = J.F.agua + 0.77; this.G.visible = false; this.hudT.remove(); for (const c of this.riv) { c.pasa('pie'); c.fijo = true; c.p.ver(false); c.pose = null; } this.riv.slice(0, 5).forEach((c, i) => { c.p.ver(true); c.pon((i - 2) * 1.6, y, 15.6 - (i % 2) * 0.5, 0); c.fijo = true; c.rumF = 0; c.baile = ['salto', 'cumbia', 'ola', 'helice'][i % 4]; }); J.cam.vk = 3; J.cam.plano([2.5, y + 4, 27], [0, y + 0.6, 17], 50); yo.c.pon(yo.x, max(yo.y, J.F.agua), yo.z); await this.rescate(yo, { x: 0, y, z: 18.2 }); if (!this.vivo) return; this.puesto = pu; this.acaba();
  }
  // ---- rivales
  guia(r, dt) {
    if (r.est === 'agua' || r.fijo || r.meta || this.modo === 'fin') return; r.gT = (r.gT || 0) - dt; const p = this.pisos[r.pi];
    if (this.modo === 'va') { r.re -= dt; if (r.op == null) { if (r.re > 0) { r.para(); r.dest = null; return; } const b = this.ops.findIndex((o) => o[1]), F = [0, 1, 2].filter((k) => k !== b); r.op = random() < 0.46 + 0.38 * r.hab ? b : F[floor(random() * 2)]; this.aVi(r, p); r.haz('senala', 0.4); } else if (r.duda && this.t - this.t1 > this.Tt * 0.5) { r.duda = false; if (random() < 0.6) { r.op = this.ops.findIndex((o) => o[1]); this.aVi(r, p); } } else if (!r.dest && r.vd) { const w = this.aMundo(r.vd.x, p.y, r.vd.z); if (hypot(w.x - r.x, w.z - r.z) > 0.55) r.dest = { x: w.x, z: w.z, f: 0.7, r: 0.3, llega: (c) => { c.dest = null; c.para(); } }; } return; }
    r.vd = null; if (this.modo === 'cae') { r.dest = null; r.para(); return; } if (r.gT < 0) { r.gT = 1.6 + random() * 2.8; const t = p.ti[floor(random() * 19)]; if (t.s) r.dest = { x: t.x + (random() - 0.5), z: t.z + (random() - 0.5), f: 0.5, llega: (c) => { c.dest = null; c.para(); if (random() < 0.45) c.haz(['duda', 'saluda', 'susto'][floor(random() * 3)], 1.4); } }; } if (!r.dest) r.para();
  }
  aVi(r, p) { const L = p.ti.filter((t) => t.s && t.op === r.op).map((t) => [hypot(t.x - r.x, t.z - r.z) + this.riv.filter((c) => c !== r && c.pi === r.pi && c.vd === t).length * 1.7 + random() * 1.8, t]).sort((a, b) => a[0] - b[0]), t = L[0][1]; r.vd = t; r.dest = { x: t.x + (random() - 0.5) * 0.8, z: t.z + (random() - 0.5) * 0.8, r: 0.32, llega: (c) => { c.dest = null; c.para(); } }; }
  llega() { /* aquí no hay meta */ }
  frase(n, de) { return n === 1 ? ['¡Primer lugar!', 'Nadie aguantó más alto'] : n <= 3 ? [`¡Puesto ${n}!`, `Aguantaste hasta el piso ${this.pisoF}`] : [`¡Piso ${this.pisoF}!`, `Puesto ${n} de ${de}`]; }
  piloto(c) { if (this.modo !== 'va') { c.para(); return true; } const b = this.ops.findIndex((o) => o[1]), mal = this.falle > 0 && !this._f?.[this.i], k = mal ? (b + 1) % 3 : b, p = this.pisos[c.pi], [x, , z] = this.aTorre(c), t = p.ti.filter((q) => q.s && q.op === k).sort((m, n) => hypot(m.x - x, m.z - z) - hypot(n.x - x, n.z - z))[0]; if (this.Tt - (this.t - this.t1) < 0.1 && mal) { (this._f ||= {})[this.i] = 1; } const w = this.aMundo(t.x, p.y, t.z); c.hacia(w.x, w.z); return true; }
}
void round; void lin; void RESP;
