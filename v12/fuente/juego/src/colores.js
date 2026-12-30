// «¡Al color!»: se lee la pregunta, el piso se prende de colores y hay que quedar parado en el color de la respuesta. Lo demás se cae.
import { DICE } from '../contenido/kuntur.js';
import { Prueba, RESP, COL } from './carrera.js';
import { figura } from './pista.js';
import { Malla, hx, osc } from './malla.js';
import { Solido } from './fisica.js';
import { lin } from './luz.js';
import { adornos } from './tramos.js';
import { Rumor } from './rumor.js';
import * as T from 'three';
const { sin, cos, PI, abs, max, min, floor, hypot, random } = Math;
const L = 2.96, NEU = ['F3DDB4', 'EBCB92'];
// alfombra de losetas que cambian de color, tiemblan, se hunden y vuelven a subir. La usan también el mapa y la final
export class Losetas {
  constructor(G, cols, filas, { x = 0, z = 0, y = 0, libre = [] } = {}) {
    Object.assign(this, { G, cols, filas, x, z, y }); const { M, P } = G, m = new Malla(); m.tipo = 8; m.bloque(0, -0.34, 0, L - 0.08, 0.68, L - 0.08, 0.24, 'FFFFFF', { n: 3 }); m.tipo = 0; const n = cols * filas; this.o = M.copias(m, n); this.fi = ['tri', 'cir', 'cua', 'rom'].map((k) => { const f = new Malla(); figura(f, k, 0, 0.012, 0, 0.86, 'FFFFFF', 'y', '12183A'); return M.copias(f, n, { sombra: false }); }); this.fk = RESP.map((r) => ['tri', 'cir', 'cua', 'rom'].indexOf(r[1])); this.tC = this.o.geometry.getAttribute('iT'); this.m4 = new T.Matrix4(); this.L = [];
    for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) { const X = x + (i - (cols - 1) / 2) * L, Z = z + (j - (filas - 1) / 2) * L, s = P.F.pon(new Solido(0, X, y - 0.34, Z, L / 2 - 0.02, 0.34, L / 2 - 0.02, { movil: true })), q = { i, j, k: j * cols + i, X, Z, s, dy: 0, vy: 0, est: 'pie', f: -1, tem: 0, c: lin(NEU[(i + j) % 2]), cD: lin(NEU[(i + j) % 2]), fe: 0, libre: libre.includes(j * cols + i), ap: 0 }; s.los = q; this.L.push(q); }
    for (const q of this.L) this._pon(q); void P;
  }
  _pon(q) { const t = q.tem > 0 ? sin(this.G.t * 62 + q.k) * 0.035 * q.tem : 0, y = this.y + q.dy + t; this.m4.makeRotationY(t * 0.4).setPosition(q.X + t * 0.6, y, q.Z); this.o.setMatrixAt(q.k, this.m4); this.tC.setXYZW(q.k, q.c.x, q.c.y, q.c.z, 1); for (let a = 0; a < 4; a++) { const e = q.f >= 0 && this.fk[q.f] === a ? max(0.001, q.fe) : 0.0001; this.m4.makeScale(e, 1, e).setPosition(q.X, y, q.Z); this.fi[a].setMatrixAt(q.k, this.m4); } }
  // f: color de respuesta (0 a 3) o -1 para apagar
  prende(q, f) { q.f = f >= 0 ? f : q.f; q.on = f >= 0; q.cD = lin(f >= 0 ? RESP[f][0] : NEU[(q.i + q.j) % 2]); q.ap = random() * 0.22; }
  tiembla(q, v = 1) { q.tem = v; } hunde(q) { q.est = 'cae'; q.vy = 0; q.tem = 0; q.s.off = false; } vuelve(q) { q.est = 'sube'; q.dy = -6; q.s.off = false; }
  en(px, pz) { const i = floor((px - this.x) / L + this.cols / 2), j = floor((pz - this.z) / L + this.filas / 2); return i < 0 || j < 0 || i >= this.cols || j >= this.filas ? null : this.L[j * this.cols + i]; }
  paso(dt) { for (const q of this.L) { if (q.est === 'cae') { q.vy = max(-13, q.vy - 30 * dt); q.dy += q.vy * dt; if (q.dy < -7) { q.dy = -7; q.est = 'fuera'; q.s.off = true; } } else if (q.est === 'sube') { q.dy += (0.02 - q.dy) * min(1, dt * 6.5); if (q.dy > -0.02) { q.dy = 0; q.est = 'pie'; } } q.s.va(q.X, this.y - 0.34 + q.dy, q.Z, dt); } }
  dibuja(dt) { const e = 1 - Math.exp(-13 * dt); for (const q of this.L) { q.ap -= dt; if (q.ap <= 0) { q.c.lerp(q.cD, e); q.fe += ((q.on ? 1 : 0) - q.fe) * min(1, dt * 15); } this._pon(q); } this.o.instanceMatrix.needsUpdate = true; this.tC.needsUpdate = true; for (const f of this.fi) f.instanceMatrix.needsUpdate = true; }
}

export class Colores extends Prueba {
  static id = 'colores'; static tipo = 'Resistencia'; static n = '¡Al color!'; static corto = 'Párate en el color de la respuesta'; static ic = 'dado'; static voz = DICE.voz.colores; static musica = 'champeta'; static cuantas = 5; static ya = '¡Aguanta!';
  arma() {
    const { P, M } = this, v = M.h > M.w, co = v ? 3 : 5, fi = v ? 5 : 3, W = (co * L) / 2, D = (fi * L) / 2; this.lineal = false; this.W = W; this.D = D; P.pal = ['uva', 'rosa', 'mango', 'mar']; const ce = floor((co * fi) / 2); this.ce = ce; this.lo = new Losetas(this, co, fi); P.punto(0, 0, 0); this.lo.L[ce].libre = true;
    // marco inflable alrededor y poste del centro
    for (const s of [-1, 1]) { P.baranda(s * (W + 0.35), D + 0.35, -D - 0.35, -0.12, { r: 0.34, c1: COL.uva, alto: 0.42 }); this.tubo(s * (D + 0.35), W + 0.35); } for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) P.patas(x * (W + 0.35), 0, z * (D + 0.35), 1.6, 1.6); P.m.tipo = 8; P.m.torno([[0.5, -8], [0.5, -0.7], [0.66, -0.2], [0.62, 0.02]], 18, (u, w) => (floor(w * 14) % 2 ? hx('FFFFFF') : hx(COL.rosa))); P.m.tipo = 0; this.as = P.aspa(0, 0, 0, { L: min(W, D) + (v ? 1.9 : 1.9), w: 1.05, fase: this.r() * 6, c1: COL.coral, c2: COL.mango, alto: 0.46 }); this.as.sube = 14; this.as.dy = 14;
    // tribunas flotantes con banderines
    for (const s of [-1, 1]) { P.losa(s * (W + 5.4), 0.6, -1.5, 3.4, 7, { c: s > 0 ? COL.mango : COL.menta, t: 9 }); P.losa(s * (W + 6.9), 1.5, -1.5, 1.6, 7, { c: COL.crema, t: 8, h: 1.6, patas: false }); } P.corta(); adornos(P, -14, -60); this.rum = new Rumor(M, 1.5); this.rum.pon(0, 1.2, -D - 4.2); this.salX = W - 1.2;
    this.vista = { v: [55, 17.4, 10.4, 0, -2.0], h: [44, 11.6, 9.2, 0, -2.0] }; this.foco0 = { x: 0, z: 0, y: 0, kx: 0.3, kz: 0.22 };
  }
  tubo(z, w) { const P = this.P, n = 16; P.m.tipo = 8; P.m.tubo(Array.from({ length: n + 1 }, (_, i) => [-w + (2 * w * i) / n, 0.3, z]), 0.34, (u, v) => hx(floor((v * 2 * w) / 1.3) % 2 ? 'FFFFFF' : COL.uva), 12); P.m.tipo = 0; P.sol(0, 0, 0.3, z, w, 0.62, 0.31, { rebote: 2.4 }); }
  salida() { super.salida(); this.J.cam.foco = this.foco0; const C = this.todos; C.forEach((c, i) => { c.pts = 0; const a = (i / C.length) * PI * 2 + 1.5, x = i ? cos(a) * (this.W - 1.1) : 0, z = i ? sin(a) * (this.D - 1.1) : this.D - 1.4; c.pon(x, 0.02, z, Math.atan2(-x, -z)); c.punto = this.P.pts[0]; }); this.J.cam.foco = this.foco0; }
  monta() { super.monta(); this.J.cam.foco = this.foco0; }
  paseo(v) { return v ? [[[6, 7, 15], [0, 0, 0], 50], [[-4, 9, 15], [0, 0, -1], 52]] : [[[9, 5, 12], [0, 0, 0], 44], [[-6, 7, 13], [0, 0, -1], 44]]; }
  avance(c) { return (c.pts || 0) * 100 - (c.yo ? 0 : 0.5); }
  zona(c) { if (c.est === 'agua' || c.y < -1) return null; const l = this.lo.en(c.x, c.z); return l && !l.libre && l.op != null ? l.op : null; }
  buena(z) { return this.ops[z][1]; }
  regla(dt) { this.lo.paso(dt); if (this.fase === 'corre') for (const r of this.riv) this.guia(r, dt); }
  dibuja(dt) { this.J.K.sitio ||= { x: this.W * 0.72, y: 1.7, z: -this.D - 3 }; this.lo.dibuja(dt); this.rum.mir = this.yo.c; this.rum.actualiza(dt); }
  // ---- rondas
  async arranca() { const { J } = this, n = this.items.length; for (let i = 0; i < n; i++) { await this.ronda(i, i / max(1, n - 1)); if (!this.vivo) return; } const R = this.res.map((r, i) => (r.ok ? -1 : i)).filter((i) => i >= 0).slice(0, 2); if (R.length) { J.pan.tarjeta(null); J.pan.grita(['¡Revancha!', 'Vuelve lo que se te escapó'], 'oro', 1.9); J.voces.di('kuntur', DICE.revancha); J.son.fx('fanfa'); await J.espera(2); for (const i of R) { await this.ronda(i, 0.4, true); if (!this.vivo) return; } } J.pan.tarjeta(null); this._puestos(true); this.acaba(); }
  async ronda(i, d, rev = false) {
    const { J, lo } = this, q = this.items[i], ops = this.baraja([[q.ok, true], ...q.no.map((x) => [x, false])]), F = this.baraja([0, 1, 2, 3]).slice(0, 3); this.abre(i); this.ops = ops; this.F = F; this.modo = 'lee'; this.as.sube = 14; for (const l of lo.L) lo.prende(l, -1); J.pan.tarjeta({ tit: rev ? '¡Revancha! Léela otra vez' : 'Lee con calma', t: q.q, ops: ops.map((o, k) => ({ f: F[k], t: o[0] })), n: rev ? 0 : this.items.length, i, h: this.hist(), vz: [['narra', q.q]] }); J.son.modo(1); J.son.fx('hoja'); J.voces.di('narra', q.q); await this.lee(q.q, ops.map((o) => o[0])); if (!this.vivo) return;
    // se prende el piso
    const li = lo.L.filter((l) => !l.libre), O = this.baraja(li.map((_, k) => k % 3)); li.forEach((l, k) => { l.op = O[k]; lo.prende(l, F[O[k]]); }); this.modo = 'va'; this.t1 = this.t; const a = J.est.a, Tt = (6.6 - d * 1.1) * (a.lento ? 1.5 : 1); this.Tt = Tt; for (const r of this.riv) { r.re = 0.25 + random() * 1.5; r.op = null; r.duda = random() < 0.3; } J.son.modo(0); J.pan.grita('¡Al color!', 'oro', 0.9); J.son.fx('ya'); if (d > 0.35 && !a.tranquilo) { this.as.sube = 0; this.as.w = (0.95 + d * 0.5) * (i % 2 ? -1 : 1); this.as.fase += -this.as.w * this.P.t + this.as.a; } let p = 3; const f = () => { if (this.modo !== 'va' || !this.vivo) return true; const s = this.Tt - (this.t - this.t1); J.pan.reloj(s / this.Tt); if (s < p && p > 0) { p--; J.son.fx('pip'); } for (const l of li) lo.tiembla(l, s < 0.9 ? 0.8 : 0); return false; }; J.cuando(f); await this.plazo(); if (!this.vivo) return;
    // se cae lo que no era
    this.modo = 'cae'; J.pan.reloj(null); for (const l of li) lo.tiembla(l, 0); this.as.sube = 14; const y = this.yo, z = this.quedo(), ok = z !== null && ops[z][1]; if (ok && this.zona(y) !== z && y.est !== 'agua') { const t = li.filter((b) => b.op === z).sort((a, b) => hypot(a.X - y.x, a.Z - y.z) - hypot(b.X - y.x, b.Z - y.z))[0]; this.rescate(y, { x: t.X, y: 0.02, z: t.Z }); } for (const c of this.riv) { const q2 = lo.en(c.x, c.z); if (q2 && !q2.libre && ops[q2.op][1] && c.y > -1 && c.est !== 'agua') { c.pts++; c.haz('alegre', 1.4); } } for (const b of li) if (!ops[b.op][1]) lo.hunde(b); lo.hunde(lo.L[this.ce]); J.son.fx('loseta'); J.cam.mueve(0.3); const pts = this.responde(i, ok, z !== null ? ops[z][0] : null);
    if (ok) { y.pts++; this.elogio(pts, y.x, y.y + 1.6, y.z); this.alegra(1.2); this.rum.haz('susto'); J.pan.dice(q.por, 'ok', this.si + q.ok); } else { J.son.fx('casi'); this.burla(); J.pan.grita(z !== null ? ['¡Al agua!'] : ['¡Te faltó pisar un color!'], 'mal', 1.1); J.pan.dice(q.por, '', 'Era: ' + q.ok); } J.voces.di('narra', q.por); this._puestos(true); this.J.espera(1.75).then(() => { if (!this.vivo) return; for (const b of lo.L) if (b.est !== 'pie') lo.vuelve(b); for (const b of lo.L) lo.prende(b, -1); }); await J.espera(this.oir(q.por, 3.9)); while (this.vivo && y.est === 'agua') await J.espera(0.2); this.modo = 'lee';
  }
  _puestos(ya) { if (ya) this.tp = 8; super._puestos(); }
  async cayo(c) { if (this.fase === 'fin') return; await this.J.espera(this.modo === 'cae' ? 1.3 : 0.5); if (!this.vivo) return; await this.rescate(c, this.P.pts[0]); }
  // los rivales pasean mientras se lee y luego escogen; no siempre bien
  guia(r, dt) {
    if (r.est === 'agua' || r.fijo || r.meta) return; const { lo } = this; r.gT = (r.gT || 0) - dt; if (this.modo === 'va') { r.re -= dt; if (r.op == null) { if (r.re > 0) { r.para(); r.dest = null; return; } const b = this.ops.findIndex((o) => o[1]), F = [0, 1, 2].filter((k) => k !== b), p = 0.34 + 0.36 * r.hab; r.op = random() < p ? b : F[floor(random() * 2)]; this.aLo(r); r.haz('senala', 0.4); } else if (r.duda && this.t - this.t1 > this.Tt * 0.5) { r.duda = false; if (random() < 0.7) { r.op = this.ops.findIndex((o) => o[1]); this.aLo(r); } } return; }
    if (this.modo === 'cae') { r.dest = null; r.para(); return; } if (r.gT < 0) { r.gT = 1.6 + random() * 2.6; const q = lo.L[floor(random() * lo.L.length)]; r.dest = { x: q.X + (random() - 0.5) * 1.4, z: q.Z + (random() - 0.5) * 1.4, f: 0.55, llega: (c) => { c.dest = null; c.para(); if (random() < 0.4) c.haz(random() < 0.5 ? 'duda' : 'saluda', 1.4); } }; }
    if (!r.dest) r.para();
  }
  aLo(r) { const L0 = this.lo.L.filter((l) => !l.libre && l.op === r.op).map((l) => [hypot(l.X - r.x, l.Z - r.z) + this.riv.filter((c) => c !== r && c.lx === l).length * 1.6 + random() * 2, l]).sort((a, b) => a[0] - b[0]); const l = L0[0][1]; r.lx = l; r.dest = { x: l.X + (random() - 0.5) * 1.6, z: l.Z + (random() - 0.5) * 1.6, r: 0.35, llega: (c) => { c.dest = null; c.para(); } }; }
  llega() { /* aquí no hay meta */ }
  frase(n, de) { return n === 1 ? ['¡Primer lugar!', 'Nadie se mojó menos que tú'] : n <= 3 ? [`¡Puesto ${n}!`, 'Subes al podio'] : ['¡Se acabó!', `Puesto ${n} de ${de}`]; }
  piloto(c) { if (this.modo !== 'va') { c.para(); return true; } const b = this.ops.findIndex((o) => o[1]), k = this.falle > 0 && !this._f?.[this.i] ? (b + 1) % 3 : b, l = this.lo.L.filter((x) => !x.libre && x.op === k).sort((p, q) => hypot(p.X - c.x, p.Z - c.z) - hypot(q.X - c.x, q.Z - c.z))[0]; if (this.Tt - (this.t - this.t1) < 0.1 && k !== b) (this._f ||= {})[this.i] = 1; c.hacia(l.X, l.Z); c.P = this.P; c._peligros(); return true; }
}
void osc; void abs;
