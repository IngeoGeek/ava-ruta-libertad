// Los retos: en todos hay que leer, decidir y moverse. Cada uno devuelve una promesa que se cumple al resolverlo.
import * as T from 'three';
import { Tinajon } from './tinajon.js';
import { Bloque } from './bloque.js';
import { Bocanada, Ola, Rumor } from './niebla.js';
import { baraja, el } from './ui.js';
import { azar, Malla } from './malla.js';
import { matMalla, lin } from './luz.js';
import { P as PIEZAS } from './piezas.js';
import { charco } from './agua.js';
import { Personaje } from './personajes.js';
import { GENTE } from './elenco.js';
import { rebote } from './nivel.js';
import { Bote, Libro } from './receptores.js';
const { sin, cos, min, max, PI, hypot, atan2, abs } = Math;

export class Reto {
  constructor(J, e, I) { this.J = J; this.M = J.M; this.e = e; this.d = e.reto; this.I = I; const c = this.d.en || [0, 0]; this.cx = I.x + c[0]; this.cz = I.z + c[1]; this.r = this.d.r || 6.4; this.bl = []; this.ti = []; this.bo = []; this.ol = []; this.ev = []; this.ets = []; this.t = 0; this.h = this.d.h || J.pag.hab; this.fallos = 0; this.tot = 0; this.vivo = true; this.fin = new Promise((ok) => { this._ok = ok; }); }
  // en vertical la pantalla es angosta: las piezas se acercan un poco al centro
  get an() { return this.M.w < this.M.h ? 0.84 : this.r > 6.9 ? 1.14 : 1.28; }
  X(x) { return this.cx + x; } Z(z) { return this.cz + z; }
  tina(o) { const t = new Tinajon(this.M, { ...o, x: this.X(o.x), z: this.Z(o.z) }); t.mira = this.J.H.pos; t.giraCon = true; this.ti.push(t); return t; }
  bloque(d, x, z, o) { const b = new Bloque(this.M, d, this.X(x), this.Z(z), o); this.bl.push(b); b.et = this.J.pan.et(d.t, b, { c: 'pz', dy: 0.98 }); b.et.pega = true; b.act = this.J.act({ de: b, r: 1.25, t: 'Tomar', i: d.ic, cond: () => b.estado === 'suelo' && !this.J.H.carga && b.vis && !b.no, fn: () => this.toma(b) }); return b; }
  quitaB(b) { b.et?.quita(); b.act?.(); b.quita(); const i = this.bl.indexOf(b); if (i >= 0) this.bl.splice(i, 1); }
  toma(b) { if (this.d.tuto) this.J.tip2?.(); b.estado = 'mano'; b.brilla(false); this.J.H.toma(b); this.J.son.fx('toma'); this.J.pan.lleva(b.d); b.et.vis = false; this.alTomar?.(b); }
  suelta() { const b = this.J.H.suelta(); if (!b) return; const H = this.J.H, a = H.p.rum, x = H.pos.x + sin(a) * 0.8, z = H.pos.z + cos(a) * 0.8, y = this.M.altura(x, z); this.J.pan.lleva(null); b.et.vis = true; if (y < this.I.y - 2) { b.vuelve(); return; } b.lanza(x, y, z, 0.3, 0.3, () => { b.estado = 'suelo'; }); this.J.son.fx('pone'); }
  // niebla que molesta: cantidad según la habilidad de cada quien
  nieblas(n, op = {}) { for (let i = 0; i < n; i++) { const a = -PI / 2 + (i - (n - 1) / 2) * 0.9 + 0.2, r = this.r * 0.8; this.bocanada(this.X(cos(a) * r), this.Z(sin(a) * r), op); } }
  bocanada(x, z, op = {}) { const J = this.J, b = new Bocanada(J, x, z, { vel: (1.25 + 0.2 * J.nivelH(this.h)) * (J.tiene('farol') ? 0.6 : 1), ...op }); this.M.par.humo(x, b.pos.y, z, 6, '#8E89C8', 0.8); this.bo.push(b); return b; }
  ola(x, z, op) { this.ol.push(new Ola(this.J, x, z, op)); }
  // aletazo: espanta la niebla cercana
  golpea(x, z, r = 2.6) { let n = 0; for (const b of this.bo) if (!b.ida && hypot(b.pos.x - x, b.pos.z - z) < r) { b.golpe(this.J.H.pos.x, this.J.H.pos.z); n++; b.fin = () => { if (Math.random() < 0.7) this.J.niv.plumas.suelta(b.pos.x, b.pos.y, b.pos.z, 1); }; } return n; }
  cercaN(x, z, r) { let m = null, d = r; for (const b of this.bo) { if (b.ida) continue; const q = hypot(b.pos.x - x, b.pos.z - z); if (q < d) { d = q; m = b; } } return m; }
  // ---- registro de cada pregunta: primer intento, intentos y tiempo
  abreP(id, d = 2) { this.q = { id, d, e: [], t: this.J.t }; }
  anota(ok, truco = 'fallo') { this.q?.e.push(ok ? 'ok' : truco); }
  cierraP() { const q = this.q; if (!q) return; this.q = null; this.tot++; const ok = q.e[0] === 'ok'; if (!ok) this.fallos++; this.J.registra({ m: 'ruta', id: q.id, h: this.h, d: q.d, e: q.e, s: Math.round(this.J.t - q.t) }); this.J.mideH(this.h, ok, q.e.length); return ok; }
  get estrellas() { return this.tot ? (this.fallos === 0 ? 3 : this.fallos / this.tot <= 0.5 ? 2 : 1) : 3; }
  actualiza(dt, cam) { this.t += dt; for (const b of [...this.bl]) b.actualiza(dt); for (const t of this.ti) t.actualiza(dt, cam); this.bo = this.bo.filter((b) => !b.actualiza(dt)); this.ol = this.ol.filter((o) => !o.actualiza(dt)); this.paso?.(dt, cam); }
  acaba() { this.vivo = false; for (const b of this.bo) b.golpe(b.pos.x + Math.random() - 0.5, b.pos.z + 1); if (this.J.H.carga) { const b = this.J.H.suelta(); this.J.pan.lleva(null); b.et?.quita(); } for (const b of [...this.bl]) { b.et?.quita(); b.act?.(); this.M.par.humo(b.pos.x, b.pos.y + 0.3, b.pos.z, 4, '#FFE9B8', 0.6); b.quita(); } this.bl = []; for (const f of this.ev) f(); this.ev = []; for (const e of this.ets) e.quita(); this.ets = []; this._ok({ estrellas: this.estrellas }); }
  // al salir de la página a medias
  limpia() { this.vivo = false; for (const b of this.bl) { b.act?.(); b.quita(); } for (const t of this.ti) t.quita(); for (const b of this.bo) b.quita(); for (const o of this.ol) o.quita(); for (const f of this.ev) f(); this.alLimpiar?.(); }
  ayudaC() { return false; }
  pista() { return null; }
}

// ---------------------------------------------------------------- 1. Darle al Tinajón la prueba que desmiente su rumor
export class Alimenta extends Reto {
  async corre() {
    const { J, d } = this, n = J.nivelH(this.h), L = d.jarras.slice(0, d.max || 4), K = L.length, sep = K > 3 ? 3.1 : 3.7, F = ['redonda', 'alta', 'ancha', 'redonda']; this.L = L;
    L.forEach((q, i) => { const x = (i - (K - 1) / 2) * sep, z = -3.1 - (i % 2 ? 0.7 : 0) + abs(x) * 0.12; q.t = this.tina({ x, z, f: F[(i + (d.f0 || 0)) % 4], e: d.e || 1.05, i: i + (d.f0 || 0) * 2 + J.pag.n }); q.ok = [].concat(q.ok); q.t.act = J.act({ de: q.t, r: q.t.radio + 1.35, t: 'Dar', i: 'voz', pri: 2, cond: () => J.H.carga && !q.t.libre && this.act === q, fn: () => this.da(q) }); this.ev.push(q.t.act); });
    // piezas: las que hacen falta y distractores según el nivel
    const usa = new Set(L.flatMap((q) => q.ok[0])), ex = d.piezas.filter((p) => !usa.has(p.id)), nd = min(ex.length, d.dis ?? (n <= 0 ? 1 : n <= 2 ? 2 : 3)); const P = baraja([...d.piezas.filter((p) => usa.has(p.id)), ...baraja(ex).slice(0, nd)]), pos = d.pos || (P.length <= 3 ? [[-3, 2.2], [0, 3.1], [3, 2.2]] : P.length === 4 ? [[-3.5, 1.5], [-1.4, 3.7], [1.4, 3.7], [3.5, 1.5]] : P.length === 5 ? [[-3.7, 1.0], [-2.6, 3.6], [0, 4.6], [2.6, 3.6], [3.7, 1.0]] : [[-3.9, 0.6], [-3.2, 3.0], [-1.2, 4.7], [1.2, 4.7], [3.2, 3.0], [3.9, 0.6]]);
    this.P = P; for (let i = 0; i < P.length; i++) { const p = pos[i]; const b = this.bloque({ ...P[i], ci: i + J.pag.n }, p[0] * this.an, p[1]); b.k = 0; b.sale = -0.12 * i; } if (n >= 2 && !d.sinN) this.nieblas(min(3, n - 1)); J.son.fx('puf');
    for (let i = 0; i < K; i++) { if (!this.vivo) return; await this.ronda(L[i], i, K); } await J.espera(0.5); this.acaba(); return this.fin;
  }
  ronda(q, i, K) {
    const { J } = this; this.act = q; this.i = i; q.t.pon('habla'); const vt = this.M.w < this.M.h; q.et = J.pan.et(vt ? '' : `«${q.dice}»`, q.t, { c: vt ? 'ru ico1' : 'ru', ic: vt ? 'voz' : null, dy: q.t.alto + (vt ? 0.2 : 0.35) }); q.et.pega = true; this.ets.push(q.et); this.abreP(q.id, q.d || 2); this.tarj(); J.voces.di('tinajon', q.dice); J.K.mirF = undefined; const n = J.nivelH(this.h); if (n >= 3 || J.tiene('lupa')) { if (J.tiene('lupa')) J.espera(0.8).then(() => this.act === q && this.apaga(1)); }
    return new Promise((ok) => { q.listo = ok; });
  }
  tarj() { const q = this.act; this.J.pan.tarjeta({ tit: 'El Tinajón repite un rumor', t: `«${q.dice}»`, vz: [['tinajon', q.dice]], rumor: true, pista: q.pista, n: this.L.length, i: this.i }); if (this.J.H.carga) this.J.pan.lleva(this.J.H.carga.d); }
  // apaga una pieza que no sirve
  apaga(n = 1) { const q = this.act; if (!q) return 0; const X = baraja(this.bl.filter((b) => !b.no && !q.ok.includes(b.d.id) && b !== this.J.H.carga)).slice(0, n); for (const b of X) { b.no = true; b.u.uGr.value = 0.85; b.et.clase('no', true); } return X.length; }
  enciende() { for (const b of this.bl) if (b.no) { b.no = false; b.u.uGr.value = 0; b.et.clase('no', false); } }
  da(q) {
    const { J } = this, b = J.H.suelta(), p = q.t.punto(new T.Vector3()); J.pan.lleva(null); J.H.p.haz('senala', 0.5); J.son.fx('lanza'); q.t.pon('hambre'); this.ocup = true; b.lanza(p.x, p.y - 0.28, p.z, 0.42, 1.1, () => { b.vis = false; q.t.pon('mastica'); J.son.fx('traga'); let k = 0; const m = J.cada(0.17, () => { J.son.fx('masca'); if (++k > 3) m(); }); J.espera(0.75).then(() => this.juzga(q, b)); }, 0.45);
  }
  juzga(q, b) {
    if (!this.vivo) return; const { J, M } = this, ok = q.ok.includes(b.d.id), p = q.t.punto(new T.Vector3()); this.ocup = false; this.anota(ok, q.no?.[b.d.id]?.[1] || 'fallo');
    if (ok) {
      const pr = this.cierraP(); q.t.libera(); J.son.fx('libre'); M.par.mariposas(p.x, p.y + 0.8, p.z, 7); M.par.chispas(p.x, p.y + 0.6, p.z, 16); M.par.aro(p.x, p.y + 0.3, p.z, '#FFE9A8', 2.4, 0.6); q.et.quita(); this.enciende(); this.act = null; const f = (this.i + 1) / this.L.length; M.vida(this.I.x, this.I.z, 1.5 + (this.I.R * 0.62) * f); J.bien(p.x, p.y + 1.2, p.z, pr); J.pan.dice(q.b, 'ok'); J.voces.di('kuntur', q.b); J.K.p.haz('alegre', 1.6);
      const falta = this.L.slice(this.i + 1).some((z) => z.ok[0] === b.d.id); if (falta) { const c = b.casa; b.vis = true; b.pos.copy(c); b.k = 0; b.sale = 0; b.estado = 'suelo'; b.et.vis = true; } else { this.quitaB(b); }
      J.leer(q.b).then(() => { if (this.vivo) q.listo(); });
    } else {
      q.t.pon('puaj'); J.son.fx('puaj'); M.par.humo(p.x, p.y, p.z + 0.2, 7, '#7E7AB8', 0.9); b.vis = true; b.pos.copy(p); b.et.vis = false; b.vuelve(); J.espera(0.75).then(() => { if (b.et) b.et.vis = true; }); const x = q.no?.[b.d.id]?.[0] || `${b.d.v} Es cierto, pero no responde a este rumor.`; J.mal(p.x, p.y + 1, p.z); J.pan.dice(x, 'mal'); J.voces.di('kuntur', x); const n = J.nivelH(this.h); if (n >= 1 && !this.d.sinN && this.bo.length < 3) J.espera(0.9).then(() => this.vivo && this.bocanada(p.x + 0.4, p.z + 1.3)); J.leer(x).then(() => { if (this.vivo && this.act === q) this.tarj(); });
    }
  }
  paso() { const b = this.J.H.carga; for (const q of this.L || []) { const t = q.t; if (t.libre || this.ocup) continue; if (this.act !== q) { if (t.estado !== 'espera' && t.estado !== 'puaj') t.pon('espera'); continue; } const c = b && hypot(t.pos.x - this.J.H.pos.x, t.pos.z - this.J.H.pos.z) < t.radio + 1.7; if (t.estado === 'puaj') continue; if (c && t.estado !== 'hambre') t.pon('hambre'); else if (!c && t.estado !== 'habla') t.pon('habla'); } }
  pista() { const q = this.act; return q ? q.pista : null; }
  ayudaC() { return this.apaga(2); }
}

// ---------------------------------------------------------------- 2. Repartir: cada pieza va a la tinaja que le corresponde
export class Clasifica extends Reto {
  async corre() {
    const { J, d } = this, n = J.nivelH(this.h), C = d.cajas, K = C.length, F = ['ancha', 'redonda', 'ancha', 'alta']; this.C = C;
    C.forEach((c, i) => { const x = (i - (K - 1) / 2) * (K > 2 ? (this.M.w > this.M.h ? 4.7 : 3.6) : 4.4), z = -3.0 + abs(x) * 0.16; c.t = this.hazCaja(c, i, x, z, F[i % 4]); c.et = J.pan.et(c.n, c.t, { c: 'cat', dy: c.t.colgado ? -0.62 : c.t.alto + 0.3 }); c.et.pega = true; if (c.s) c.et.n.append(el('small', {}, c.s)); this.ets.push(c.et); c.t.cejaD = 0; c.n0 = 0; this.ev.push(J.act({ de: c.t, r: c.t.radio + 1.35, t: 'Dar', i: c.ic || 'voz', pri: 2, cond: () => J.H.carga && !this.ocup, fn: () => this.da(c, i) })); });
    if (d.fogon) this.fogon();
    let it = d.items; if (d.n) { const f = it.filter((x) => (x.d || 1) <= (n >= 2 ? 3 : 2)); it = this.elige(f, d.n, K); } this.it = baraja(it); this.k = 0; this.tarj(); J.voces.di('kuntur', d.pide); const pos = [[-3.2, 2.2], [0, 3.6], [3.2, 2.2]], v = min(3, d.ver || 3); this.pos = pos; this.cola = [...this.it]; for (let i = 0; i < min(v, it.length); i++) this.pone(i); if (n >= 2) this.nieblas(min(2, n - 1)); await new Promise((ok) => { this.listo = ok; }); await J.espera(0.4); for (const c of C) { c.t.libera(); this.M.par.mariposas(c.t.pos.x, c.t.pos.y + 1.4, c.t.pos.z, 4); } J.son.fx('libre'); await J.espera(0.9); this.acaba(); return this.fin;
  }
  // quién recibe: una tinaja, un libro abierto o una canoa amarrada
  hazCaja(c, i, x, z, f) { const fo = this.d.forma, e = this.M.w < this.M.h ? 0.94 : 1; if (fo !== 'libro' && fo !== 'bote') return this.tina({ x, z, f, e: 1.02, i: i + this.J.pag.n * 2 }); if (fo === 'bote' && !this.agua) this.agua = charco(this.M, this.X(0), this.Z(-3.5), 5.6, 2.1); const t = fo === 'bote' ? new Bote(this.M, this.X(x * 0.92), this.Z(-2.9), { i, e }) : new Libro(this.M, this.X(x * 0.94), this.Z(z), { i, e }); this.ti.push(t); return t; }
  // que cada caja tenga al menos una pieza
  elige(L, n, K) { const R = []; for (let c = 0; c < K; c++) R.push(...baraja(L.filter((x) => x.s === c)).slice(0, 1)); return [...R, ...baraja(L.filter((x) => !R.includes(x)))].slice(0, max(n, K)); }
  pone(i) { const x = this.cola.shift(); if (!x) return; const p = this.pos[i]; const b = this.bloque({ ic: x.ic, t: x.t, largo: x.l || x.t, ci: this.k0 = (this.k0 || 0) + 1 }, p[0] * this.an, p[1]); b.x = x; b.slot = i; b.k = 0; b.sale = 0; this.J.son.fx('puf'); }
  tarj() { this.J.pan.tarjeta({ tit: this.d.tit, t: this.d.pide, vz: [['kuntur', this.d.pide]], pista: this.d.pista, n: this.it.length, i: this.k }); if (this.J.H.carga) this.J.pan.lleva(this.J.H.carga.d); }
  alTomar(b) { if (this.q?.id !== b.x.id) this.abreP(b.x.id, b.x.d || 2); if (b.x.l) this.J.voces.di('kuntur', b.x.l); }
  da(c, i) { const { J } = this, b = J.H.suelta(), p = c.t.punto(new T.Vector3()); J.pan.lleva(null); J.H.p.haz('senala', 0.5); J.son.fx('lanza'); c.t.pon('hambre'); this.ocup = true; b.lanza(p.x, p.y - 0.28, p.z, 0.42, 1.1, () => { b.vis = false; c.t.pon('mastica'); J.son.fx('traga'); J.espera(0.55).then(() => this.juzga(c, i, b, p)); }, 0.45); }
  juzga(c, i, b, p) {
    if (!this.vivo) return; const { J, M, d } = this, x = b.x, ok = x.s === i || (x.vale || []).includes(i); this.ocup = false; this.anota(ok, 'fallo'); if (ok) { const pr = this.cierraP(); c.n0++; c.t.pon('espera'); c.t.paint = min(0.94, c.t.paint + 1 / max(1, this.it.filter((z) => z.s === i).length)); c.t.gris = 1 - c.t.paint; c.t.golpe(-2.4); c.t.guarda?.(); this.k++; J.bien(p.x, p.y + 1.2, p.z, pr); M.par.chispas(p.x, p.y + 0.5, p.z, 12); M.vida(this.I.x, this.I.z, 1.5 + this.I.R * 0.62 * (this.k / this.it.length)); J.pan.dice(x.b, 'ok'); J.voces.di('kuntur', x.b); const s = b.slot; this.quitaB(b); d.alPoner?.(this, c, i); this.alPoner?.(i); J.espera(0.5).then(() => this.vivo && this.pone(s)); J.leer(x.b).then(() => { if (!this.vivo) return; if (this.k >= this.it.length) this.listo(); else if (!J.H.carga) this.tarj(); }); }
    else { c.t.pon('puaj'); J.son.fx('puaj'); M.par.humo(p.x, p.y, p.z + 0.2, 7, '#7E7AB8', 0.9); b.vis = true; b.pos.copy(p); b.et.vis = false; b.vuelve(); J.espera(0.75).then(() => { if (b.et) b.et.vis = true; }); const m = x.no?.[i] || c.mal || 'Piénsalo otra vez.'; J.mal(p.x, p.y + 1, p.z); J.pan.dice(m, 'mal'); J.voces.di('kuntur', m); if (J.nivelH(this.h) >= 1 && this.bo.length < 2) J.espera(0.9).then(() => this.vivo && this.bocanada(p.x + 0.4, p.z + 1.3)); J.leer(m).then(() => { if (this.vivo && this.k < this.it.length && !J.H.carga) this.tarj(); }); }
  }
  // la hoguera se arma con lo que se acierta: la leña se apila, la chispa enciende y sale humo
  fogon() { const m = new Malla(), r = azar(5), x = this.X(0), z = this.Z(0.5), y = this.M.altura(x, z); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; m.en(cos(a) * 0.72, 0, sin(a) * 0.72, a, 0, 0, 0.2 + r() * 0.05, () => PIEZAS.roca(m, r)); } const g = this.M.movil(m); g.position.set(x, y, z); this.fg = { x, y, z, n: [0, 0, 0], L: [g] }; this.ev.push(this.J.cada(0.07, () => { const f = this.fg, p = this.M.par; if (f.n[1]) { const k = 0.6 + 0.2 * f.n[0]; p.pon({ x: x + (Math.random() - 0.5) * 0.5, y: y + 0.25, z: z + (Math.random() - 0.5) * 0.5, vy: 1.5 + Math.random() * k * 1.4, t: 1, s: 0.2 + 0.16 * k, s1: 0.03, v: 0.6 + 0.2 * Math.random(), c: Math.random() < 0.5 ? '#FFB02E' : '#FF6A2A', b: 1.2 }); } if (f.n[2] && Math.random() < 0.4) p.pon({ x, y: y + 1.1, z, vx: (Math.random() - 0.5) * 0.4, vy: 1.1, vz: -0.3, t: 2, s: 0.3, s1: 0.9, v: 1.8, c: '#8C93B5', a: 0.45 }); })); }
  alPoner(i) { const f = this.fg; if (!f) return; f.n[i]++; if (i === 0) { const m = new Malla(), k = f.n[0], a = k * 1.9; m.en(0, 0.1 + k * 0.1, 0, a, 0, 0.3, () => m.capsula([-0.62, 0, 0], [0.62, 0, 0], 0.115, 0.1, '#7A4A2B', 9)); const g = this.M.movil(m); g.position.set(f.x, f.y, f.z); f.L.push(g); this.M.par.polvo(f.x, f.y, f.z, 6); } else if (i === 1) { this.J.son.fx('mecha'); this.M.par.chispas(f.x, f.y + 0.5, f.z, 24, '#FFB02E', 4); } }
  alLimpiar() { this.fg?.L.forEach((m) => this.M.quitaObj(m)); this.fg = null; }
  alQuitar() { this.alLimpiar(); }
  pista() { return this.d.pista; }
  ayudaC() { const b = this.J.H.carga || this.bl[0]; if (!b) return 0; const c = this.C[b.x.s]; c.t.u.uToque.value.set(2.4, 1.8, 0.6); c.t.golpe(2); this.M.par.aro(c.t.pos.x, c.t.pos.y + 0.4, c.t.pos.z, '#FFE27A', 2.2, 0.9); return 1; }
}
export { Bloque, Tinajon, Rumor, Personaje, GENTE, PIEZAS, matMalla, lin, Malla, azar, rebote, T, el, baraja };
