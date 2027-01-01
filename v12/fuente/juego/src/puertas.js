// «Las puertas del Rumor»: carrera con muros de tres puertas. Solo la respuesta correcta se abre; las otras rebotan.
import { DICE } from '../contenido/kuntur.js';
import * as T from 'three';
import { Prueba, RESP, COL } from './carrera.js';
import { figura, letrero } from './pista.js';
import { Malla, hx, osc } from './malla.js';
import { Solido } from './fisica.js';
import { TRAMOS, escogeTramos, adornos } from './tramos.js';
import { Rumor } from './rumor.js';
const { sin, cos, PI, abs, max, min, floor } = Math;
export const PISTA_H = DICE.pista;
const AP = 2.98;   // separación entre puertas

class Muro {
  constructor(G, i, z, q) {
    const { P, M } = G, y = P.y; Object.assign(this, { G, i, z, y, q, ab: false, tr: [0, 0, 0], tx: 0 }); const ops = G.baraja([[q.ok, true], ...q.no.map((x) => [x, false])]); this.ops = ops; this.b = ops.findIndex((o) => o[1]); this.xs = [-AP, 0, AP]; this.f = G.baraja([0, 1, 2, 3]).slice(0, 3); this.xOk = this.xs[this.b];
    // marco inflable
    const m = P.al, R = 0.36; m.tipo = 8; for (const [k, x] of [-1.5, -0.5, 0.5, 1.5].entries()) { const X = x * AP; m.en(X, y, z, () => m.torno([[R + 0.14, 0], [R + 0.18, 0.16], [R + 0.02, 0.32], [R, 1.7], [R, 3.2]], 16, (u, v) => (floor(v * 9 + 0.5) % 2 ? hx(k % 3 ? 'FFFFFF' : 'FFF1C9') : hx(COL.uva)), { suave: 2 })); P.sol(2, X, y + 1.8, z, R, 1.8); }
    m.bloque(0, y + 3.72, z, AP * 3 + 1.1, 1.05, 0.95, 0.42, COL.uva, { n: 4 }); m.tipo = 0; P.sol(0, 0, y + 3.72, z, (AP * 3 + 1.1) / 2, 0.52, 0.48); const l = letrero(M, `Puerta ${i + 1} de ${G.items.length}`, 4.3, 0.86, { fondo: '#2B1F66', borde: '#FFC93C' }); l.position.set(0, y + 3.74, z + 0.5); P.let.push(l); for (const s of [-1, 1]) { m.tipo = 8; m.bola(s * (AP * 1.5 + 0.1), y + 4.5, z, 0.42, 0.42, 0.42, COL.mango, 16, 11); m.tipo = 0; }
    this.p = this.xs.map((x, k) => { const [c] = RESP[this.f[k]], g = new Malla(), w = AP - 0.78, h = 3.12; g.tipo = 8; g.bloque(0, h / 2 + 0.03, 0, w, h, 0.34, 0.15, c, { n: 3 }); g.tipo = 0; for (const f of [1, -1]) { const e = 0.2, W = w / 2 - e, H0 = 0.24, H1 = h - e; const L = [[W, H0], [W, H1], [-W, H1], [-W, H0]].map(([a, b]) => [a * f, b, f * 0.176]); g.poli(L, osc(hx(c), 1.0)); } figura(g, RESP[this.f[k]][1], 0, 1.72, 0.18, 0.92, 'FFFFFF', 'z', osc(hx(c), 0.55)); const o = M.movil(g, { propio: true, alto: true }); o.position.set(x, y, z); const s = P.F.pon(new Solido(0, x, y + h / 2, z, w / 2 + 0.06, h / 2, 0.17, { movil: true, rebote: 0.6 })), D = { o, s, x, k, a: 0, va: 0, k0: 0, ok: ops[k][1], gris: 0 }; s.alTocar = (cu, nx, ny, nz) => this.toca(D, cu, nz); return D; });
  }
  // alguien choca con una puerta
  toca(D, cu, nz) {
    const c = cu.due, G = this.G; if (this.ab || nz < 0.4 || !c || G.fase !== 'corre') return; if (c.yo) { if (c.est === 'tumbo') return; if (G.t - this.tx < 0.5) return; this.tx = G.t; if (G.act !== this.i) return; if (D.ok) { G.acierta(this, D); } else G.falla(this, D, c); } else if (c.prueba === this.i * 10 + D.k) { c.prueba = null; if (D.ok) this.abre(D); else { this.niega(D, c); G.ayuda(this, D); } }
  }
  niega(D, c) { D.va = -5; D.gris = 1; D.o.material.uniforms.uTin.value.set(0.62, 0.62, 0.72, 0.35); c.rebote(D.s, 0, 0, 1, 7.4); this.G.M.par.chispas(c.x, c.y + 1, this.z + 0.4, 10, '#FFFFFF', 3); this.tr[D.k] = 1; }
  abre(D) { this.ab = true; D.s.off = true; D.cae = 0.0001; const { M, J } = this.G; J.son.fx('puerta'); if (!this.G.ser) M.par.confeti(D.x, this.y + 2, this.z, 26); M.par.aro(D.x, this.y + 1.5, this.z + 0.4, '#FFE27A', 2.6, 0.5); for (const q of this.p) if (q !== D) q.o.material.uniforms.uTin.value.set(0.5, 0.5, 0.6, 0); }
  actualiza(dt) { for (const D of this.p) { if (D.cae) { D.cae = min(1, D.cae + dt * (1.6 + D.cae * 4)); const k = D.cae, r = k < 0.86 ? (k / 0.86) ** 2 : 1 - 0.1 * sin(((k - 0.86) / 0.14) * PI); D.o.rotation.x = (-PI / 2) * r; D.o.scale.set(1, 1, 1 - 0.72 * k); D.o.position.y = this.y + 0.03 * k; if (k >= 0.86 && !D.pum) { D.pum = 1; this.G.M.par.polvo(D.x, this.y, this.z - 2, 14, '#FFFFFF'); this.G.J.cam.mueve(0.28); } } else { D.va += (-D.a * 130 - D.va * 7) * dt; D.a += D.va * dt; D.o.rotation.x = D.a * 0.12; } const t = D.o.material.uniforms.uTin.value; t.w = max(0, t.w - dt * 1.6); } }
}

export class Puertas extends Prueba {
  static id = 'puertas'; static musica = 'puertas'; static tipo = 'Carrera'; static n = 'Las puertas del Rumor'; static corto = 'Solo la respuesta correcta se abre'; static ic = 'puerta'; static voz = DICE.voz.puertas; static cuantas = 5; static min = '2 min';
  arma() {
    const P = this.P, n = this.items.length, PA = [['coral', 'mango', 'mar', 'lima'], ['rosa', 'uva', 'cielo', 'menta'], ['naranja', 'mar', 'mango', 'rosa'], ['lima', 'cielo', 'coral', 'uva']]; P.pal = PA[this.sem % 4]; this.muros = []; this.zonas = []; const S = escogeTramos(this.r, n);
    // salida
    P.punto(0, 0, 0); P.losa(0, 0, 1, 10.4, 14, { t: 11, c: COL.uva, c2: '8F74EC' }); P.losa(0, 0, 8.6, 10.4, 1.2, { c: COL.mango, t: 8, h: 1.1 }); for (const s of [-1, 1]) P.baranda(s * 5.1, 8, -5.6, 0); P.arco(-5.2, 0, 'Salida', { w: 10.2, h: 5.6 }); P.corta(); let z = -6;
    for (let i = 0; i < n; i++) { const d = n < 2 ? 0.3 : i / (n - 1); z = TRAMOS[S[i]](P, z, d); P.corta(); z = this.muro(i, z, this.items[i]); P.corta(); }
    // recta final
    P.punto(0, P.y, z - 1); P.losa(0, P.y, z - 7, 10.4, 14, { t: 11, c: COL.mango, c2: 'FFC658' }); for (const s of [-1, 1]) P.baranda(s * 5.1, z - 0.4, z - 13.6, P.y); P.arco(z - 4, P.y, 'Meta', { w: 10.2, h: 5.6, c1: COL.coral, fondo: '#B3262E' }); this.zMeta = z - 4; P.nodo(z - 5, -3.4, 3.4); this.zFin = z - 14; adornos(P, 0, this.zFin); this.act = -1; this.rum = new Rumor(this.M, 1.25); const m = this.muros[0]; this.rum.pon(0, m.y + 4.4, m.z - 0.2); this.vista = { v: [57, 8.4, 11.4, 0.5, -5.2], h: [48, 7.4, 9.4, 0.5, -4.6] };
  }
  // zona para leer, muro y salida del muro
  muro(i, z, q) { const P = this.P, y = P.y, L = 10.5; P.punto(0, y, z - 1.4); const c = i % 2 ? COL.menta : 'FFD06A'; P.losa(0, y, z - (L + 5) / 2, 10.4, L + 5, { t: 10, c, c2: c }); for (const s of [-1, 1]) P.baranda(s * 5.1, z - 0.3, z - L - 4.8, y, { c1: COL.uva }); const m = new Muro(this, i, z - L, q); this.muros.push(m); this.zonas.push(z + 1.5); P.nodo(z - 1.2, -3.4, 3.4); P.nodo(z - L + 2, 0, 0, { hace: (r, dt) => this.guia(m, r, dt) }); P.nodo(z - L - 1.6, 0, 0, { f: () => m.xOk }); P.nodo(z - L - 4, -3.2, 3.2); return z - L - 5; }
  paseo(v) { const z = this.zMeta, m = this.muros[0]; return v ? [[[5, P0(this) + 8, z * 0.5 + 10], [0, 1, z * 0.5 - 12], 58], [[2.4, 5.4, m.z + 15], [0, 1.6, m.z], 56]] : [[[9, 8, z * 0.5 + 10], [0, 1, z * 0.5 - 12], 50], [[4.5, 4.4, m.z + 12], [0, 1.8, m.z], 46]]; }
  // ---- cada paso
  regla(dt) { for (const m of this.muros) if (abs(m.z - this.yo.z) < 60) m.actualiza(dt); if (this.fase !== 'corre' && this.fase !== 'fin') return; for (const c of this.todos) if (!c.meta && c.z < this.zMeta && c.est !== 'agua') this.llega(c); if (this.fase !== 'corre') return; const y = this.yo, k = this.act + 1; if (k < this.muros.length && y.z < this.zonas[k] && (this.act < 0 || this.muros[this.act].ab)) this.pregunta(k); const m = this.muros[this.act]; if (m && !m.ab) this.apura(m); }
  dibuja(dt) { this.rum.mir = this.yo.c; this.rum.actualiza(dt); }
  pregunta(i) { const { J } = this, m = this.muros[i], q = m.q; this.act = i; this.abre(i); m.t0 = this.t; m.lee = this.lectura(q.q, m.ops.map((o) => o[0])); m.ay = 0; J.pan.tarjeta({ tit: 'Corre a la puerta correcta', t: q.q, ops: m.ops.map((o, k) => ({ f: m.f[k], t: o[0] })), n: this.items.length, i, h: this.hist(), vz: [['narra', q.q]] }); J.son.modo(1); J.son.fx('hoja'); this.lanza(q.q); this.mudaR(i); }
  acierta(m, D) { const { J, yo } = this, pts = this.responde(m.i, true); m.abre(D); this.elogio(pts, D.x, m.y + 2.4, m.z); this.alegra(0.7); this.rum.haz('susto'); J.son.fx('susto'); this.explica(m); this.mudaR(m.i + 1); }
  // se va a pintar el muro que sigue; después del último, huye
  mudaR(i) { const s = this.muros[i]; this.J.espera(0.35).then(() => { if (!this.vivo) return; if (s) this.rum.va(0, s.y + 4.5, s.z - 0.2, 2.2); else { this.rum.va(9, this.P.y + 12, this.zMeta - 18, 1.4); this.rum.haz('huye'); this.J.son.fx('huye'); } }); }
  falla(m, D, c) { const { J } = this; this.responde(m.i, false, m.ops[D.k][0]); m.niega(D, c); J.son.fx('muro'); J.cam.mueve(0.34); this.burla(); J.pan.opcion(D.k, 'no'); J.pan.grita(['¡Rebotaste!'], 'mal', 0.9); if (this.res[m.i].n === 1) J.kun(PISTA_H[m.q.h]); m.t0 = this.t; }
  // un rival probó y no era: la opción queda tachada
  ayuda(m, D) { if (this.act !== m.i) return; this.res[m.i].ay = (this.res[m.i].ay || 0) + 1; this.J.pan.opcion(D.k, 'no'); this.J.son.fx('boing', 0.5); }
  explica(m) { const { J } = this; J.pan.dice(m.q.por, 'ok', this.si + m.q.ok); J.son.modo(0); this.porque(m.q.por, true); const i = m.i; J.espera(this.oir(m.q.por, 3.4)).then(() => { if (this.act === i && this.vivo && this.fase === 'corre') J.pan.tarjeta(null); }); }
  // si nadie se decide, los rivales van probando: primero las falsas y al final la buena
  apura(m) { const e = this.t - m.t0 - m.lee * (this.J.est.a.lento ? 1.5 : 1), T = [7, 14, 23]; if (m.ay0 === undefined) m.ay0 = 0; const k = m.ay0; if (k > 2 || e < T[k]) return; const L = m.p.filter((D) => !D.ok && !m.tr[D.k]), D = k < 2 ? L[0] : m.p[m.b]; m.ay0++; if (!D) return; const r = this.riv.filter((c) => c.gI === m.i && !c.prueba && c.est === 'pie').sort((a, b) => abs(a.x - D.x) - abs(b.x - D.x))[0]; if (r) r.prueba = m.i * 10 + D.k; else if (k === 2) { m.abre(D); } if (k === 2) { this.omite(m.i); this.J.pan.racha(0); const f = () => { if (!m.ab) return false; this.J.pan.dice(m.q.por, '', 'Era esta: ' + m.q.ok); this.J.son.modo(0); this.J.espera(5).then(() => { if (this.act === m.i && this.vivo) this.J.pan.tarjeta(null); }); return true; }; this.J.cuando(f); } }
  // para las pruebas automáticas
  piloto(c) { const m = this.muros[this.act]; if (!m || m.ab || c.z > m.z + 9.5) return false; const D = m.p[this.falle && !m.ya ? (m.b + 1) % 3 : m.b]; if (D !== m.p[m.b] && m.tr[D.k]) m.ya = 1; c.hacia(D.x, abs(c.x - D.x) > 0.8 ? max(m.z + 1.6, c.z - 1) : m.z - 1); return true; }
  // qué hace cada rival frente al muro
  guia(m, r, dt) {
    if (r.gI !== m.i) { r.gI = m.i; r.gT = 0; const bien = this.r() < 0.42, F = m.p.filter((D) => !D.ok); r.op = bien ? m.b : F[m.i % 2 ? 0 : 1].k; r.gx = m.xs[r.op] + (this.r() - 0.5) * 1.7; r.gz = m.z + 2.3 + this.r() * 3.2; } r.gT += dt;
    if (m.ab) { const d = abs(r.x - m.xOk); r.pose = null; if (r.z < m.z + 1.4 && d < 0.95) return false; if (r.z < m.z - 0.4) return false; r.hacia(m.xOk + (r.car - 0.5) * 1.1, d < 1 ? m.z - 1 : m.z + 1.5 + min(2, d * 0.4)); return true; }
    if (r.prueba != null) { r.pose = null; const D = m.p[r.prueba % 10]; if (floor(r.prueba / 10) !== m.i) { r.prueba = null; return true; } r.hacia(D.x, r.z > m.z + 1.2 && abs(r.x - D.x) > 0.9 ? m.z + 1.4 : m.z - 0.6); return true; }
    const d = r.hacia(r.gx, r.gz); if (d < 0.6) { r.para(); r.p.rumD = PI + sin(r.gT * 0.8 + r.i) * 0.5; if (!r.p.gesto && Math.random() < dt * 0.5) r.haz(Math.random() < 0.6 ? 'duda' : 'senala', 1.6); if (Math.random() < dt * 0.16) r.salta(); } return true;
  }
}
const P0 = (g) => g.P.y; void T; void cos;
