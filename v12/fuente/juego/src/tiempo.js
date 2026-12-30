// «El puente de vidrio»: en cada fila hay tres vidrios y solo aguanta el de lo que pasó primero. La isla que sigue sale del mar cuando se pisa bien.
import { DICE } from '../contenido/kuntur.js';
import { Prueba, COL } from './carrera.js';
import { Malla, hx } from './malla.js';
import { Vidrios, Esquirlas, rect } from './vidrio.js';
import { Solido } from './fisica.js';
import { TRAMOS, escogeTramos, adornos } from './tramos.js';
import { Rumor } from './rumor.js';
import { HECHOS } from '../contenido/tiempo.js';
const { sin, cos, PI, abs, max, min, floor, random } = Math;
const AN = 3.02, FO = 3.7, IS = 4.2;   // entre tablas, fondo de la tabla y fondo de la isla

// vidrio con color y figura: si no era, se agrieta y se rompe
class Tabla {
  constructor(F, k, x, y, z, f, ev, ok) { Object.assign(this, { F, k, x, y, z, f, ev, ok, est: 'pie', t: 0 }); const { P, vi } = F.G, q = (this.q = vi.L[F.G.nv++]); Object.assign(q, { x, y, z }); vi.prende(q, f, 0); this.s = P.F.pon(new Solido(0, x, y - 0.17, z, (AN - 0.3) / 2, 0.17, FO / 2, { movil: true })); this.s.alTocar = (cu, nx, ny) => { if (ny > 0.5) F.pisa(this, cu.due); }; P.m.tipo = 8; for (const s of [-1, 1]) P.m.tubo(Array.from({ length: 6 }, (_, i) => [x + s * (AN / 2 - 0.16), y - 0.3, z + FO / 2 + 0.3 - ((FO + 0.6) * i) / 5]), 0.12, (u, v) => hx(floor(v * 9) % 2 ? 'FFFFFF' : COL.uva), 8); P.m.tipo = 0; }
  rompe() { if (this.est !== 'pie') return; this.est = 'rota'; this.t = 0; this.q.gD = 1; this.q.g = 0.5; if (abs(this.F.G.yo.z - this.z) < 14) this.F.G.J.son.fx('grieta'); }
  prende() { this.est = 'lista'; this.t = 0; this.q.luD = 1; const M = this.F.G.M; M.par.aro(this.x, this.y + 0.1, this.z, '#FFE27A', 3, 0.5); M.par.chispas(this.x, this.y + 0.4, this.z, 18, '#FFD75A', 3.4); }
  actualiza(dt) { this.t += dt; if (this.est === 'rota' && !this.s.off && this.t > 0.13) { this.s.off = true; const G = this.F.G; for (const s of [1, -1]) G.esq.rompe(this.x, this.y, this.z + s * 0.9, 1.25, this.q.c, { n: 9 }); G.vi.rompe(this.q); if (abs(G.yo.z - this.z) < 16) G.J.son.fx('vidrio', 0.9); } if (this.est === 'lista') this.q.luD = 0.62 + 0.3 * sin(this.t * 5) * (this.t < 4 ? 1 : 0); }
}
// una fila: isla para leer, tres tablas y la isla siguiente
class Fila {
  constructor(G, i, z, ev) {
    Object.assign(this, { G, i, z, ab: false, ev }); const { P, M } = G, y = (this.y = P.y); const L = HECHOS.filter((h) => h.a > ev.a + 0.001 && !G.usa.has(h.id)), d = i / max(1, G.items.length - 1), lejos = 5 * (1 - d) ** 1.5, orden = (a) => abs(a.a - ev.a - 0.15 - lejos) + G.r() * 1.2, V = [...(L.length >= 2 ? L : HECHOS.filter((h) => h.a > ev.a + 0.001))].sort((a, b) => a._o - b._o); for (const h of V) h._o = orden(h); V.sort((a, b) => a._o - b._o); const D = [V[0], V.find((h) => h !== V[0] && abs(h.a - V[0].a) > 0.004) || V[1]].filter(Boolean); for (const h of [ev, ...D]) G.usa.add(h.id); this.evs = G.baraja([ev, ...D]); this.f = G.baraja([0, 1, 2, 3]).slice(0, this.evs.length); this.b = this.evs.indexOf(ev);
    this.zt = z - IS - FO / 2 - 0.08; this.tb = this.evs.map((e, k) => new Tabla(this, k, (k - (this.evs.length - 1) / 2) * AN, y, this.zt, this.f[k], e, e === ev)); this.xOk = this.tb[this.b].x; this.zs = z - IS - FO - 0.16;
  }
  pisa(T, c) { const G = this.G; if (!c || T.est !== 'pie' || G.fase !== 'corre') return; if (c.yo) { if (G.act !== this.i || this.ab) { if (!T.ok) this.parte(T, c); return; } if (T.ok) G.acierta(this, T); else G.falla(this, T, c); } else if (T.ok) { if (this.ab) return; if (c.prueba === this.i * 10 + T.k) { c.prueba = null; this.abre(T); } } else { this.parte(T, c); if (c.prueba === this.i * 10 + T.k) { c.prueba = null; G.ayuda(this, T); } } }
  parte(T) { T.rompe(); }
  abre(T) { this.ab = true; T.prende(); this.G.J.son.fx('fecha'); this.G.sube(this.i + 1); for (const q of this.tb) { const e = this.G.J.pan.et(q.ev.y, { x: q.x, y: this.y + 0.35, z: q.z + 0.3 }, { c: 'fe' + (q.ok ? ' ya' : ''), dy: 0 }); if (!q.ok) e.vis = q.est === 'pie'; this.G.J.espera(5.5).then(() => e.quita()); } }
  actualiza(dt) { for (const q of this.tb) q.actualiza(dt); }
}

export class Tiempo extends Prueba {
  static id = 'tiempo'; static tipo = 'Puente'; static n = 'El puente de vidrio'; static corto = 'Pisa lo que pasó primero: lo demás se rompe'; static ic = 'puente'; static voz = DICE.voz.tiempo; static ya = '¡Pisa con cuidado!'; static musica = 'orilla'; static cuantas = 6;
  arma() {
    const P = this.P, n = this.items.length; P.pal = [['mango', 'coral', 'rosa', 'uva'], ['cielo', 'menta', 'lima', 'mar'], ['naranja', 'rosa', 'uva', 'cielo']][this.sem % 3]; this.vi = new Vidrios(this.M, rect(AN - 0.3, FO), n * 3, { h: 0.3, fig: 0.86, borde: 0.075, op: 0.84 }); this.nv = 0; this.esq = new Esquirlas(this.M, 90); this.usa = new Set(this.items.map((e) => e.id)); this.filas = []; this.isl = []; this.zonas = []; this.act = -1; this.hora = 'manana';
    P.punto(0, 0, 0); P.losa(0, 0, 1, 10.4, 14, { t: 11, c: COL.mango, c2: 'FFC658' }); P.losa(0, 0, 8.6, 10.4, 1.2, { c: COL.coral, t: 8, h: 1.1 }); for (const s of [-1, 1]) P.baranda(s * 5.1, 8, -5.6, 0); P.arco(-5.2, 0, 'Salida', { w: 10.2, h: 5.6, c1: COL.coral }); P.corta(); let z = -6; const cada = 2, S = escogeTramos(this.r, max(0, Math.ceil(n / cada) - 1), ['pendulos', 'acordeones', 'cocos', 'rodadero', 'cangrejos']); let k = 0;
    const O = [...this.items].sort((a, b) => a.a - b.a), It = O.length > 3 ? [O[floor(O.length / 2)], ...O.filter((_, i) => i !== floor(O.length / 2))] : O; void It;
    for (let i = 0; i < n; i++) { const fijo = i % cada === 0; if (fijo && i) { z = TRAMOS[S[k]](P, z, 0.25 + 0.2 * k); k++; P.corta(); } this.isla(i, z, fijo); const f = new Fila(this, i, z, this.items[i]); this.filas.push(f); this.zonas.push(z + (fijo ? 1.5 : 0.4)); P.nodo(z - 1, -3.2, 3.2); P.nodo(z - IS + 1.4, 0, 0, { hace: (r, dt) => this.guia(f, r, dt) }); P.nodo(f.zs + 1.4, 0, 0, { f: () => f.xOk }); z = f.zs; if ((i + 1) % cada === 0 || i === n - 1) { this.llegada(i + 1, z, i === n - 1); z -= i === n - 1 ? 14 : 4.6; P.nodo(z + 3, -3, 3); } P.corta(); }
    this.zFin = z; P.arco(z + 9.6, 0, 'Meta', { w: 10.2, h: 5.6, c1: COL.mango, fondo: '#B3262E' }); P.corta(); adornos(P, 0, z); this.rum = new Rumor(this.M, 1.2); const q = this.filas[0]; this.rum.pon(0, q.y + 2.4, q.zs - 3); this.vista = { v: [57, 9.6, 10.8, 0.2, -4.6], h: [48, 8.4, 9.2, 0.2, -3.8] };
  }
  // isla de lectura. Las que van en medio están hundidas hasta que se acierte
  isla(i, z, fija) { const P = this.P, y = P.y, c = i % 2 ? COL.menta : 'FFD06A'; P.punto(0, y, z - IS / 2); if (fija) { P.losa(0, y, z - IS / 2, 10, IS, { t: 10, c, c2: c }); for (const s of [-1, 1]) P.baranda(s * 4.9, z - 0.3, z - IS + 0.1, y, { c1: COL.coral }); } else this.isl[i] = this.flota(0, y, z - IS / 2, 10, IS, c, 10); }
  llegada(i, z, fin) { const P = this.P, y = P.y, L = fin ? 14 : 4.6; P.punto(0, y, z - 2.2); this.isl[i] = this.flota(0, y, z - L / 2, 10, L - 0.1, fin ? COL.coral : 'FFD06A', fin ? 11 : 10); if (fin) this.zMeta = z - 4.4; }
  flota(x, y, z, w, d, c, t) { const m = new Malla(), { P, M } = this; P.losa(0, 0, 0, w, d, { c, c2: c, t, m, h: 0.7 }); m.tipo = 8; for (const s of [-1, 1]) m.capsula([s * (w / 2 - 0.6), -0.85, d / 2 - 0.5], [s * (w / 2 - 0.6), -0.85, -d / 2 + 0.5], 0.45, 0.45, 'FFFFFF', 12); m.tipo = 0; const o = M.movil(m), s = P.F.pon(new Solido(0, x, y - 0.35 - 7, z, w / 2, 0.35, d / 2, { movil: true })), q = { o, s, x, y, z, dy: -7, on: false }; o.position.set(x, y - 7, z); P.M.cielo.espuma(x, z, w / 2 + 0.6, d / 2 + 0.8); return q; }
  sube(i) { const q = this.isl[i]; if (q) { q.on = true; const M = this.M; for (let k = 0; k < 10; k++) M.par.pon({ x: (random() - 0.5) * 9, y: this.J.F.agua + 0.3, z: q.z + (random() - 0.5) * 4, vx: 0, vy: 4 + random() * 4, vz: 0, t: 0, s: 0.2, s1: 0.04, v: 0.9, c: '#EAFBFF', g: 10, a: 0.9 }); } }
  paseo(v) { const f = this.filas[0], z = -6.6; return v ? [[[5, 12, z], [0, 0, f.zt - 14], 58], [[1.4, 7.8, z + 0.4], [0, -0.6, f.zt - 1.6], 60]] : [[[8, 9, z], [0, 0, f.zt - 10], 50], [[4.4, 5.8, z], [0, 0, f.zt - 1], 50]]; }
  regla(dt) {
    for (const f of this.filas) if (abs(f.z - this.yo.z) < 60) f.actualiza(dt); for (const q of this.isl) if (q && (q.on || q.dy > -7)) { q.dy += ((q.on ? 0 : -7) - q.dy) * min(1, dt * 7); if (q.on && q.dy > -0.015) q.dy = 0; q.s.va(q.x, q.y - 0.35 + q.dy, q.z, dt); q.o.position.set(q.x, q.y + q.dy, q.z); } if (this.fase !== 'corre' && this.fase !== 'fin') return; for (const c of this.todos) if (!c.meta && c.z < this.zMeta && c.est !== 'agua' && c.y > -1) this.llega(c); if (this.fase !== 'corre') return; const y = this.yo, k = this.act + 1; if (k < this.filas.length && y.z < this.zonas[k] && y.c.piso && (this.act < 0 || this.filas[this.act].ab)) this.pregunta(k); const f = this.filas[this.act]; if (f && !f.ab) this.apura(f);
  }
  dibuja(dt) { this.vi.dibuja(dt); this.esq.dibuja(dt); this.rum.mir = this.yo.c; this.rum.actualiza(dt); }
  pregunta(i) { const { J } = this, f = this.filas[i]; this.act = i; this.abre(i); f.t0 = this.t; f.lee = this.lectura('', f.evs.map((e) => e.q)); const ops = f.evs.map((e, k) => ({ f: f.f[k], t: e.q })); J.pan.tarjeta({ tit: f.evs.length === 2 ? '¿Cuál de los dos pasó primero?' : '¿Qué pasó primero? Písalo', t: '', ops, n: this.items.length, i, h: this.hist(), vz: [['narra', '¿Qué pasó primero?'], ...f.evs.map((e) => ['narra', e.q])] }); J.son.modo(1); J.son.fx('hoja'); J.voces.cadena([['narra', '¿Qué pasó primero?'], ...f.evs.map((e) => ['narra', e.q])]); this.mudaR(i); }
  mudaR(i) { const f = this.filas[i]; if (f) this.rum.va(0, f.y + 2.3, f.zs - 2.6, 2.4); else { this.rum.va(9, 12, this.zFin - 10, 1.4); this.rum.haz('huye'); } }
  acierta(f, T) { const { J, yo } = this, pts = this.responde(f.i, true); f.abre(T); this.elogio(pts, T.x, f.y + 1.4, T.z); this.alegra(0.6); this.rum.haz('susto'); this.cuenta1(f, this.ser ? 'Correcto. Este es el orden' : '¡Eso es! Este es el orden'); J.espera(0.3).then(() => { if (this.vivo) this.mudaR(f.i + 1); }); }
  // muestra las fechas en orden
  cuenta1(f, tit) { const { J } = this, O = [...f.evs].sort((a, b) => a.a - b.a); J.pan.lista(tit, O.map((e) => ({ f: f.f[f.evs.indexOf(e)], t: `${e.y}: ${e.q[0].toLowerCase() === 'n' || /^[A-ZÁÉÍÓÚ]/.test(e.q) ? e.q : e.q}`, c: e === f.ev ? 'si' : 'fe1' }))); J.son.modo(0); J.voces.di('narra', f.ev.por); const i = f.i; J.espera(5.2).then(() => { if (this.act === i && this.vivo && this.fase === 'corre') J.pan.tarjeta(null); }); }
  falla(f, T) { const { J } = this; this.responde(f.i, false, T.ev.q); f.parte(T); J.cam.mueve(0.3); this.burla(); J.pan.opcion(T.k, 'no'); J.pan.grita('¡Se rompió!', 'mal', 0.9); this.pi = f.ev.pi; f.t0 = this.t; }
  alVolver() { if (this.pi && this.act >= 0 && !this.filas[this.act].ab) this.J.kun(this.pi); this.pi = null; }
  ayuda(f, T) { if (this.act !== f.i) return; this.res[f.i].ay = (this.res[f.i].ay || 0) + 1; this.J.pan.opcion(T.k, 'no'); }
  apura(f) { const e = this.t - f.t0 - f.lee * (this.J.est.a.lento ? 1.6 : 1), T = [8, 16, 26]; f.ay0 ??= 0; const k = f.ay0; if (k > 2 || e < T[k]) return; const M = f.tb.filter((q) => !q.ok && q.est === 'pie'), D = k < 2 ? M[0] : f.tb[f.b]; f.ay0++; if (!D) return; const r = this.riv.filter((c) => c.gI === f.i && c.prueba == null && c.est === 'pie').sort((a, b) => abs(a.x - D.x) - abs(b.x - D.x))[0]; if (r) r.prueba = f.i * 10 + D.k; else if (k === 2) f.abre(D); if (k === 2) { this.omite(f.i); this.J.pan.racha(0); this.J.cuando(() => { if (!f.ab) return false; this.cuenta1(f, 'Este era el orden'); return true; }); } }
  guia(f, r, dt) {
    if (r.gI !== f.i) { r.gI = f.i; r.gT = 0; r.gx = (this.r() - 0.5) * 7.6; r.gz = f.z - 1 - this.r() * (IS - 2.3); r.osa = this.r() < 0.16; } r.gT += dt; if (f.ab) { r.pose = null; const d = abs(r.x - f.xOk); if (r.z < f.z - IS + 0.9 && d < 0.9) return false; if (r.z < f.z - IS - 0.6) return false; r.hacia(f.xOk + (r.car - 0.5) * 1.1, d < 1 ? f.zt : f.z - IS + 1.3); return true; }
    if (r.prueba != null) { r.pose = null; if (floor(r.prueba / 10) !== f.i) { r.prueba = null; return true; } const D = f.tb[r.prueba % 10]; r.hacia(D.x, abs(r.x - D.x) > 0.8 ? f.z - IS + 1.2 : D.z); return true; }
    const d = r.hacia(r.gx, r.gz); if (d < 0.5) { r.para(); r.p.rumD = PI + sin(r.gT * 0.8 + r.i) * 0.5; if (!r.p.gesto && random() < dt * 0.5) r.haz(random() < 0.6 ? 'duda' : 'senala', 1.6); if (random() < dt * 0.14) r.salta(); } return true;
  }
  piloto(c) { const f = this.filas[this.act]; if (!f || f.ab || c.z > f.z + 0.5) return false; const D = f.tb[this.falle && !f.ya ? (f.b + 1) % f.tb.length : f.b]; if (this.res[f.i].n) f.ya = 1; c.hacia(D.x, abs(c.x - D.x) > 0.7 ? f.z - IS + 1.4 : D.z); return true; }
}
void cos;
