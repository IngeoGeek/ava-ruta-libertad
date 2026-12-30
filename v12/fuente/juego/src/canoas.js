// «Cada cosa a su canoa»: se recoge un mensaje del montón, se lee y se lleva corriendo a la canoa que le toca, esquivando maracas y cangrejos. Si no era, la canoa lo devuelve.
import { DICE } from '../contenido/kuntur.js';
import { Prueba, RESP, COL } from './carrera.js';
import { figura } from './pista.js';
import { Malla, hx, osc } from './malla.js';
import { Rumor } from './rumor.js';
import { JUEGOS as SETS } from '../contenido/clasifica.js';
const { sin, cos, PI, abs, max, min, floor, hypot, random, atan2 } = Math;
const MIS = Object.fromEntries(SETS.map((s) => [s.id, s]));
// un mensaje: cajita con sobre. Va en las manos, en el piso o por el aire
class Bulto {
  constructor(G, yo) { this.G = G; const m = new Malla(), c = yo ? 'FFF6E6' : 'E9CFA0'; m.tipo = 8; m.bloque(0, 0.29, 0, 0.78, 0.58, 0.6, 0.12, c, { n: 3 }); m.tipo = 0; m.bloque(0, 0.6, 0, 0.62, 0.03, 0.44, 0.01, yo ? 'FFFFFF' : 'F7E7C6', { n: 1 }); m.caja(0, 0.3, 0, 0.12, 0.6, 0.62, yo ? 'FF5D5D' : 'B98A4E'); m.tipo = 6; m.bola(0, 0.62, 0, 0.12, 0.05, 0.12, yo ? 'C8342B' : '8A5A2A', 12, 8); m.tipo = 0; this.o = G.M.movil(m); this.o.visible = false; this.x = this.y = this.z = 0; this.est = 'no'; }
  pon(x, y, z, r = 0) { this.x = x; this.y = y; this.z = z; this.o.position.set(x, y, z); this.o.rotation.set(0, r, 0); this.o.visible = true; }
  // vuela en arco hasta un punto
  vuela(x, y, z, seg, fn, alto = 2.2) { this.est = 'aire'; Object.assign(this, { x0: this.x, y0: this.y, z0: this.z, x1: x, y1: y, z1: z, t: 0, seg, fn, alto }); }
  actualiza(dt) { if (this.est !== 'aire') return; this.t += dt / this.seg; const k = min(1, this.t); this.pon(this.x0 + (this.x1 - this.x0) * k, this.y0 + (this.y1 - this.y0) * k + sin(k * PI) * this.alto, this.z0 + (this.z1 - this.z0) * k, k * 6.28); this.o.rotation.x = k * 6.28; if (k >= 1) { this.est = 'piso'; this.o.rotation.set(0, 0, 0); const f = this.fn; this.fn = null; f?.(); } }
}

export class Canoas extends Prueba {
  static id = 'canoas'; static tipo = 'Encargo'; static n = 'Cada cosa a su canoa'; static corto = 'Lleva cada mensaje a la canoa que le toca'; static ic = 'canoa'; static voz = DICE.voz.canoas; static musica = 'fiesta'; static cuantas = 6; static ya = '¡A repartir!';
  arma() {
    const { P, M, J } = this, v = M.h > M.w; this.lineal = false; this.v = v; this.cupo = min(7, M.cal.riv); this.set = MIS[this.items[0].j]; const C = this.set.c, n = C.length, an = v ? 9.6 : 16, z0 = v ? 7.4 : 5, z1 = v ? -5 : -3.6, zc = (z0 + z1) / 2; this.an = an; this.z0 = z0; this.z1 = z1; P.punto(0, 0, z0 - 3.4); P.losa(0, 0, zc, an, z0 - z1, { t: 11, c: 'FFD98A', c2: 'FFD98A', h: 0.8 }); for (const s of [-1, 1]) P.baranda(s * (an / 2 - 0.1), z0, z1, 0, { c1: COL.mar, r: 0.28 }); this.tubo(z0 - 0.1, an / 2, COL.mar); this.F = this.baraja([0, 1, 2, 3]).slice(0, n); this.can = C.map((t, k) => this.canoa(k, n, t));
    // tres montones de mensajes
    this.mon = (v ? [-2.9, 0, 2.9] : [-4.6, 0, 4.6]).map((x) => { const z = z0 - 1.75, m = P.m; m.tipo = 8; m.en(x, 0, z, () => m.torno([[1.32, 0.02], [1.32, 0.16], [1.16, 0.2], [0, 0.2]], 26, COL.uva)); m.tipo = 0; for (const [a, b, c, r] of [[-0.42, 0.2, 0.22, 12], [0.42, 0.2, 0.16, -14], [0, 0.2, -0.42, 40], [0.02, 0.76, -0.02, 6]]) m.en(x + a, b, z + c, 0, r, 0, 1, () => { m.tipo = 8; m.bloque(0, 0.28, 0, 0.74, 0.56, 0.58, 0.1, 'F3E2BE', { n: 2 }); m.tipo = 0; m.caja(0, 0.29, 0, 0.1, 0.58, 0.6, 'B98A4E'); }); return { x, z }; }); P.m.tipo = 0;
    P.corta(); // obstáculos
    const w = (J.est.a.tranquilo ? 0.6 : 1) * 1.25; if (v) { P.aspa(-2.35, 0, 1.0, { L: 2.15, w, fase: this.r() * 6, c1: COL.coral, c2: COL.mango }); P.aspa(2.35, 0, 1.0, { L: 2.15, w: -w, fase: this.r() * 6, c1: COL.rosa, c2: COL.mango }); P.cangrejo(-3.2, 3.2, 0, -1.7, { per: J.est.a.tranquilo ? 7 : 4.8 }); } else { P.aspa(-4.4, 0, 0.7, { L: 2.4, w, fase: this.r() * 6, c1: COL.coral, c2: COL.mango }); P.aspa(4.4, 0, 0.7, { L: 2.4, w: -w, fase: this.r() * 6, c1: COL.rosa, c2: COL.mango }); P.cangrejo(-1.4, 1.4, 0, 0.4, { per: J.est.a.tranquilo ? 6 : 3.6 }); }
    P.y = 0; this.rum = new Rumor(M, 1.35); this.rum.pon(v ? an / 2 + 1.5 : an / 2 + 1.7, 1, v ? 2.6 : 0); this.vista = { v: [55, 17.2, 10.8, 0, -1.4], h: [49, 12.6, 10, 0, -2] }; this.foco0 = { x: 0, z: v ? 0.6 : 0.3, y: 0, kx: 0.2, kz: 0.1 };
    this.bul = []; this.k = 0;
  }
  tubo(z, w, c) { const P = this.P, n = 18; P.m.tipo = 8; P.m.tubo(Array.from({ length: n + 1 }, (_, i) => [-w + (2 * w * i) / n, 0.36, z]), 0.28, (u, v) => hx(floor((v * 2 * w) / 1.3) % 2 ? 'FFFFFF' : c), 12); P.m.tipo = 0; P.sol(0, 0, 0.36, z, w, 0.6, 0.26, { rebote: 2 }); }
  canoa(k, n, t) {
    const { P, M, v, z1 } = this, [co, fi] = RESP[this.F[k]], pa = v ? (n === 3 ? 3.1 : 4) : n === 3 ? 5.1 : 6.4, x = (k - (n - 1) / 2) * pa, z = z1 + 1.15, m = P.m, w = v ? 2.55 : 3; m.tipo = 8; m.bloque(x, 0.05, z, w, 0.1, 2.1, 0.04, co, { n: 2 }); m.tipo = 0; figura(m, fi, x, 0.115, z, 0.92, 'FFFFFF', 'y'); P.sol(0, x, 0.02, z1 - 0.02, w / 2 + 0.2, 0.2, 0.12);
    const c = new Malla(), L = v ? 2.75 : 3.5, sup = (e, inv) => c.sup((u, q) => { const a = PI * u, s = sin(PI * min(0.995, max(0.005, q))), b = 0.8 * s ** 0.5 * e, h = 0.62 * s ** 0.45 * e, y = 0.34 * abs(2 * q - 1) ** 3.2; return [(q - 0.5) * L * (e < 1 ? 0.95 : 1), y - sin(a) * h, cos(a) * b]; }, 14, 20, inv ? osc(hx(co), 0.62) : (u, q) => (u < 0.1 || u > 0.9 ? hx('FFFFFF') : hx(co)), { inv }); c.tipo = 8; sup(1, false); sup(0.9, true); for (const s of [-1, 1]) c.capsula([s * L * 0.2, 0.02, -0.55], [s * L * 0.2, 0.02, 0.55], 0.1, 0.1, 'E7B06A', 8);
    c.capsula([0, -0.2, 0], [0, 1.0, 0], 0.07, 0.07, 'FFF6E6', 8); c.en(0, 1.35, 0, -34, 0, 0, 1, () => { c.tipo = 8; c.bloque(0, 0, 0, 1.5, 1.2, 0.12, 0.05, co, { n: 2 }); c.tipo = 0; figura(c, fi, 0, 0, 0.08, 0.56, 'FFFFFF', 'z'); }); c.tipo = 0; const o = M.movil(c), q = { k, t, x, z, zc: z1 - 1.75, o, h: 0, vh: 0, ida: 0, f: this.F[k] }; o.position.set(x, -0.3, q.zc); M.cielo.espuma(x, q.zc, L / 2 + 0.3, 1.1); q.et = this.J.pan.et(t, { x, y: 1.15, z: q.zc - (v ? 0.9 : 0.6) }, { c: 'can', dy: 0 }); return q;
  }
  monta() { super.monta(); this.J.cam.foco = this.foco0; }
  salida() { super.salida(); this.J.cam.foco = this.foco0; const C = this.todos; C.forEach((c, i) => { c.pts = 0; const x = i ? (((i - 1) % 7) - 3) * (this.an / 8.2) : 0; c.pon(x, 0.02, i ? this.z0 - 4.6 - (i % 2) * 0.9 : this.z0 - 3.6); c.punto = this.P.pts[0]; const b = new Bulto(this, c.yo); c.bul = b; this.bul.push(b); c.alGolpe = () => this.bota(c); c.fa = null; c.lec = 0; }); }
  paseo(v) { return v ? [[[6, 4, -12.6], [0, 0, 1], 60], [[-4, 8, 15], [0, 0, -1], 54]] : [[[9, 4, -11], [0, 0, 1], 52], [[-7, 7, 13], [0, 0, -1], 46]]; }
  avance(c) { return (c.pts || 0) * 100 - (c.yo ? 0 : 0.5); }
  limpia() { for (const c of this.todos) { c.lleva = null; c.alGolpe = null; c.bul = null; } super.limpia(); }
  arranca() { this.tarj(null); }
  // tarjeta: el mensaje que se lleva, o la lista de canoas
  tarj(q, tit) { const n = this.items.length; this.J.pan.tarjeta({ tit: tit || (q ? this.set.q : 'Recoge un mensaje del montón'), t: q ? q.q : '', ops: this.can.map((c) => ({ f: c.f, t: c.t })), n, i: this.k, h: this.hist(), vz: q ? [['narra', q.q]] : [] }); this.J.son.modo(q ? 1 : 0); }
  // ---- a cada paso
  regla(dt) {
    for (const b of this.bul) b.actualiza(dt); for (const q of this.can) { const t = this.P.t; q.vh += (-q.h * 90 - q.vh * 7) * dt; q.h += q.vh * dt; if (q.sale) q.ida += dt * dt * 60 * 0.05 + dt * q.ida * 1.6; q.o.position.set(q.x + sin(t * 0.7 + q.k) * 0.08, -0.3 + sin(t * 1.5 + q.k * 2) * 0.05 + q.h, q.zc - q.ida); q.o.rotation.set(sin(t * 1.1 + q.k) * 0.04 + q.h * 0.4, 0, sin(t * 1.3 + q.k * 3) * 0.04); } if (this.fase !== 'corre') return;
    for (const c of this.todos) { if (c.meta || c.est === 'agua' || c.ani) continue; const b = c.bul; if (c.lleva) { if (c.est !== 'pie') continue; const q = this.tapete(c); if (!q) c.deb = c.tap = null; else if (c.y < 1.5 && (!c.yo || this.quiere(c, q, dt))) this.entrega(c, q); } else if (b.est === 'piso') { if (c.est === 'pie' && hypot(b.x - c.x, b.z - c.z) < 1.05) { b.est = 'mano'; c.toma(b); c.tap = this.tapete(c) || null; c.enc = true; c.tt = c.tq = c.tf = 0; this.J.son.fx(c.yo ? 'toque' : 'nada'); } } else if (b.est === 'no' && c.est === 'pie' && c.y < 1.2 && c.pts < this.items.length) { const p = this.mon.find((q) => hypot(q.x - c.x, q.z - c.z) < 1.65); if (p) this.recoge(c, p); } }
    for (const r of this.riv) this.guia(r, dt);
  }
  dibuja(dt) { this.J.K.sitio ||= this.v ? { x: -this.an / 2 + 0.6, y: 2.1, z: this.z1 - 3.6 } : { x: -this.an / 2 - 1.4, y: 2, z: -2 }; this.rum.mir = this.yo.c; this.rum.actualiza(dt); }
  recoge(c, p) { const b = c.bul; b.pon(p.x, 0.8, p.z); b.est = 'mano'; c.toma(b); if (c.yo) { const q = this.items[this.k]; this.q = q; if (this.res[this.k].t0 == null) this.abre(this.k); this.tarj(q); this.J.son.fx('hoja'); this.J.voces.di('narra', q.q); } else { c.lec = 0.8 + random() * 2.2; c.q = this.baraja(this.set.it)[0]; c.fa = []; } }
  // tapete de canoa donde está parado alguien
  tapete(c) { return this.can.find((p) => abs(p.x - c.x) < (this.v ? 1.25 : 1.5) && abs(p.z - c.z) < 1.15); }
  // se entrega a la canoa hacia la que se camina, o donde uno se detiene. Quien pasa de largo por un tapete, o recogió el mensaje parado encima (enc), lo conserva
  quiere(c, q, dt) { if (c.tap !== q) { c.tap = q; c.enc = false; c.tt = c.tq = c.tf = 0; } const m = hypot(c.ix, c.iz), va = m > 0.2 && c.iz < 0 && abs(c.x + (c.ix / max(0.05, -c.iz)) * (c.z - this.z1) - q.x) < (this.v ? 1.5 : 1.9); c.tt += dt; c.tq = m < 0.2 ? c.tq + dt : 0; c.tf = va ? c.tf + dt : 0; return c.enc ? c.tq > 0.9 || c.tf > 0.25 : va || c.tq > 0.1 || c.tt > 0.7; }
  // un golpe: el mensaje salta de las manos
  bota(c) { const b = c.lleva; if (!b) return; c.suelta(); const a = random() * 6.28, L = this.an / 2 - 0.9; b.vuela(max(-L, min(L, c.x + cos(a) * 1.5)), 0, max(this.z1 + 2.6, min(this.z0 - 0.9, c.z + sin(a) * 1.5)), 0.55, null, 1.6); if (c.yo) this.J.pan.grita('¡Recógelo!', 'mal', 0.8); }
  async entrega(c, q) {
    if (c.deb === q) return; const { J } = this, m = c.yo ? this.q : c.q, C = m.c ?? m[2], ok = C === q.k; c.deb = q; const b = c.lleva; if (c.yo && this.fall?.includes(q.k)) return; c.suelta(); b.vuela(q.x, 0.2, q.zc, 0.5, () => { q.vh = ok ? -2.2 : 2.6; if (ok) { b.o.visible = false; b.est = 'no'; if (c.yo) J.son.fx('chapuz', 0.4); } else { if (c.yo) J.son.fx('boing'); b.vuela(c.x, 0, c.z + 0.6, 0.6, null, 2.6); } }, 1.9);
    if (!c.yo) { if (ok) { c.pts++; c.fa = null; c.haz('alegre', 0.8); if (c.pts >= this.items.length) this.llega(c); } else c.fa.push(q.k); return; }
    const i = this.k, pts = this.responde(i, ok, q.t); await J.espera(0.42); if (!this.vivo || this.k !== i) return;
    if (ok) { this.fall = null; this.elogio(pts, q.x, 1.2, q.zc); this.M.par.aro(q.x, 0.2, q.zc, '#FFE27A', 2.6, 0.5); this.alegra(0.9, false); this.rum.haz('susto'); this.k++; c.pts = this.k; J.pan.dice(m.por, 'ok', this.si + q.t); J.son.modo(0); J.voces.di('narra', m.por); this._puestos(true); if (this.k >= this.items.length) { await J.espera(1.7); if (!this.vivo) return; this.zarpa(); return; } const k = this.k; J.espera(4.2).then(() => { if (this.vivo && this.fase === 'corre' && this.k === k && !this.yo.lleva && this.yo.bul.est === 'no') this.tarj(null); }); }
    else { (this.fall ||= []).push(q.k); J.pan.opcion(q.k, 'no'); J.pan.grita('¡Esa no es!', 'mal', 0.9); this.burla(); J.cam.mueve(0.2); if (this.fall.length === 1 && !this.dA) { this.dA = true; J.kun(this.set.ay); } }
  }
  async zarpa() { const { J, yo } = this; J.pan.tarjeta(null); J.quieto = 1; for (const q of this.can) { q.sale = true; q.ida = 0.02; q.et.quita(); } J.son.fx('ola'); J.pan.grita('¡Todo entregado!', 'oro', 1.2);
    // se despeja la pista y quien ganó brinca hasta el muelle para la foto
    for (const o of this.P.ob) { if (o.brazos) { o.dy ??= 0; o.sube = 14; } else if (o.px) { this.M.par.humo(o.o.position.x, 0.6, o.z, 8, '#FFFFFF', 1); o.o.visible = false; o.s.y = -60; o.actualiza = () => {}; } } await J.espera(0.35); if (!this.vivo) return; yo.fijo = true; yo.c.vx = yo.c.vy = yo.c.vz = 0; const x0 = yo.x, z0 = yo.z, z1 = this.z1 + (this.v ? 1.8 : 1.3); let k = 0; J.son.fx('brinco'); await new Promise((ok) => J.cuando((dt) => { k = min(1, k + dt / 0.7); yo.pon(x0 * (1 - k), 0.02 + sin(k * PI) * 2.3, z0 + (z1 - z0) * k, 0.15); if (k >= 1) ok(); return k >= 1; })); if (!this.vivo) return; this.M.par.polvo(0, 0.1, z1, 10, '#FFF3D0'); J.son.fx('caer', 0.8); this._puestos(true); this.lleg.push(yo); yo.meta = this.lleg.length; this.puesto = yo.meta; this.acaba(); }
  llega(c) { if (c.meta) return; this.lleg.push(c); c.meta = this.lleg.length; c.dest = null; c.para(); c.baile = 'salto'; }
  _puestos(ya) { if (ya) this.tp = 8; super._puestos(); }
  frase(n, de) { return n === 1 ? ['¡Primer lugar!', 'Entregaste todo antes que nadie'] : n <= 3 ? [`¡Puesto ${n}!`, 'Subes al podio'] : ['¡Todo entregado!', `Puesto ${n} de ${de}`]; }
  async cayo(c) { if (this.fase === 'fin') return; const b = c.bul; if (c.lleva) c.suelta(); b.est = 'no'; b.o.visible = false; await this.J.espera(0.5); if (!this.vivo) return; await this.rescate(c, this.P.pts[0]); }
  // ---- rivales
  guia(r, dt) {
    if (r.meta || r.fijo || r.ani) return; if (r.est === 'agua') { if (r.lleva) r.suelta(); r.bul.est = 'no'; r.bul.o.visible = false; return; } const b = r.bul, a = (x, z, f = 1) => { r.dest = { x, z, f, r: 0.3, llega: (c) => { c.dest = null; c.para(); } }; };
    if (r.lleva) { r.lec -= dt; if (r.lec > 0) { r.dest = null; r.para(); if (!r.p.gesto && random() < dt) r.haz('duda', 1); return; } if (r.meC !== r.q || r.dest == null) { r.meC = r.q; const C = r.q[2], O = this.can.map((q) => q.k).filter((k) => !r.fa?.includes(k)), k = random() < 0.34 + 0.4 * r.hab || O.length === 1 ? C : O[floor(random() * O.length)], q = this.can[O.includes(k) ? k : O[0]]; a(q.x + (random() - 0.5) * 1.2, q.z - 0.1); r.fac = r.base * (0.84 + 0.14 * r.hab) * (this.yo.pts - r.pts > 2 ? 1.12 : r.pts - this.yo.pts > 2 ? 0.8 : 1); } return; }
    if (b.est === 'aire') { r.para(); r.dest = null; return; } if (b.est === 'piso') { a(b.x, b.z); return; } if (!r.dest || r.meM == null) { const p = this.mon[floor(random() * 3)]; r.meM = 1; a(p.x + (random() - 0.5) * 0.8, p.z - 1.25 + random() * 0.3); }
  }
  piloto(c) { const b = c.bul; if (c.lleva) { const m = this.q, mal = this.falle && !this.fall && this.can.length > 1, k = mal ? (m.c + 1) % this.can.length : m.c, q = this.can[k]; c.P = this.P; c.hacia(q.x, q.z - 0.1); c._peligros(); return true; } if (b.est === 'piso') { c.hacia(b.x, b.z); return true; } if (b.est === 'aire') { c.para(); return true; } const p = this.mon.slice().sort((x, y) => abs(x.x - c.x) - abs(y.x - c.x))[0]; c.P = this.P; c.hacia(p.x, p.z - 1.2); c._peligros(); return true; }
}
void atan2;
