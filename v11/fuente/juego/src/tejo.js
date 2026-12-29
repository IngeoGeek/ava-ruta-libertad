// Tejo: se mantiene el botón para medir la fuerza y se suelta sobre el blanco de la respuesta. También sirve para encender faroles.
import * as T from 'three';
import { Reto, baraja } from './retos.js';
import { Malla, osc } from './malla.js';
import { matMalla, lin } from './luz.js';
import { FIG } from './ui.js';
const { sin, cos, min, max, PI, hypot, abs } = Math;
export class Tejo extends Reto {
  encuadre(v) { return v ? { z: this.d.forma === 'farol' ? -3.4 : -3.0, pz: 1, px: 0.34, zoom: 1.25, ref: 290 } : { z: 1.7, pz: 0.9, px: 0.4, zoom: 1.22, ref: 118 }; }
  async corre() {
    const { J, d } = this, K = max(...d.preg.map((q) => q.o.length)), sep = (K > 2 ? 2.95 : 4.0) * (this.M.w < this.M.h ? 0.88 : 1.2); this.L = d.preg; this.zT = -2.7; this.zL = 2.5; this.far = d.forma === 'farol'; this.B = Array.from({ length: K }, (_, n) => this.blanco(n, (n - (K - 1) / 2) * sep));
    const p = new Malla(); p.bola(0, 0, 0, 0.075, 0.075, 0.075, '#FFF3C4', 8, 6); this.gu = new T.InstancedMesh(p.geometria(), matMalla({ inst: true }), 14); this.gu.material.uniforms.uYo.value = 1; this.gu.frustumCulled = false; this.gu.visible = false; this.M.esc.add(this.gu); const r = new Malla(); r.torno([[0.5, 0], [0.62, 0.03], [0.5, 0.06], [0.44, 0.03], [0.5, 0]], 30, '#FFFFFF'); this.an2 = this.M.movil(r, { sombra: false, yo: true }); this.an2.visible = false;
    const t = new Malla(); if (this.far) t.de(5, () => t.bola(0, 0, 0, 0.17, 0.2, 0.17, '#FFC24A', 12, 8)); else t.de(3, () => t.torno([[0, -0.07], [0.17, -0.07], [0.235, -0.02], [0.235, 0.02], [0.17, 0.07], [0, 0.07]], 22, '#9AA6BC')); this.tj = this.M.movil(t, { yo: true }); this.tj.visible = false; this.m4 = new T.Matrix4(); const n = J.nivelH(this.h); if (n >= 3) this.nieblas(1); if (d.di) J.kun(d.di);
    for (let i = 0; i < this.L.length; i++) await this.ronda(this.L[i], i); await J.espera(0.3); this.acaba(); return this.fin;
  }
  blanco(n, x) {
    const M = this.M, X = this.X(x), Z = this.Z(this.zT), y = M.altura(X, Z), c = FIG[n][1], m = new Malla(), b = { n, x: X, z: Z, y, no: false, k: 1 };
    if (this.far) { m.torno([[0.42, 0], [0.4, 0.14], [0.2, 0.22], [0.13, 0.4], [0.11, 1.15], [0.2, 1.24]], 14, (u, v) => osc('#3A4366', 0.86 + 0.3 * v)); for (let i = 0; i < 6; i++) { const a = (i / 6) * PI * 2; m.capsula([sin(a) * 0.3, 1.26, cos(a) * 0.3], [sin(a) * 0.36, 1.98, cos(a) * 0.36], 0.026, 0.026, '#2A3152', 6); } m.torno([[0.36, 1.22], [0.36, 1.29]], 6, '#2A3152'); m.torno([[0.44, 1.98], [0.42, 2.06], [0.2, 2.3], [0.05, 2.36], [0.07, 2.46], [0, 2.5]], 6, '#2A3152'); m.de(6, () => m.torno([[0.27, 1.28], [0.32, 1.98]], 6, '#7C88AE')); b.h = 1.62; const l = new Malla(); l.de(5, () => l.torno([[0.12, 1.32], [0.3, 1.5], [0.31, 1.86], [0.12, 1.95]], 12, c)); b.l = M.movil(l, { yo: true, sombra: false }); b.l.position.set(X, y, Z); b.l.visible = false; }
    else { m.en(0, 0.42, 0, 34, 0, 0, () => { m.bloque(0, -0.1, 0, 1.62, 0.2, 1.62, 0.04, '#8A5A34', { base: true }); m.bloque(0, 0.06, 0, 1.4, 0.1, 1.4, 0.03, (X0, Y0, Z0) => osc('#B97B4E', 0.94 + 0.1 * sin(X0 * 13) * sin(Z0 * 11)), { base: true }); m.de(3, () => m.torno([[0.24, 0.15], [0.3, 0.17], [0.3, 0.21], [0.24, 0.22], [0.21, 0.18], [0.24, 0.15]], 22, '#7E8AA3')); }); for (const s of [-1, 1]) m.capsula([s * 0.6, 0, -0.62], [s * 0.6, 0.72, -0.56], 0.07, 0.06, '#6B4426', 7); const q = new Malla(); q.en(0, 0.42, 0, 34, 0, 0, () => { for (let i = 0; i < 4; i++) q.en(0, 0.165, 0, 0, i * 90 + 45, 0, () => { q.poli([[0, 0.012, 0.17], [-0.17, 0.012, 0.5], [0.17, 0.012, 0.5]], c, true); q.poli([[0, 0.03, 0.2], [-0.1, 0.03, 0.44], [0.1, 0.03, 0.44]], osc(c, 1.2), true); }); }); b.l = M.movil(q, { yo: true, sombra: false }); b.l.position.set(X, y, Z); b.h = 0.75; }
    b.m = M.movil(m); b.m.position.set(X, y, Z); b.col = { t: 'disco', x: X, z: Z, r: 0.55, y0: y - 0.5, y1: y + 1.4, sube: false }; M.sup.push(b.col); b.pos = { x: X, y, z: Z }; b.et = this.J.pan.et('', { pos: b.pos, vis: true }, { c: 'fgr', dy: this.far ? 0.36 : b.h + 0.85, fig: n }); b.et.vis = false; this.ets.push(b.et); return b;
  }
  ronda(q, i) {
    const { J } = this, o = baraja(q.o.map((t, j) => ({ t, j, ok: j === q.ok }))); this.act = q; this.i = i; this.B.forEach((b, n) => { b.o = o[n] || null; b.no = false; b.et.vis = !!b.o; b.et.clase('no', false); b.l.visible = !this.far && !!b.o; if (!this.far) this.M.par.polvo(b.x, b.y + 0.6, b.z, 3); }); this.o = o; this.abreP(q.id, q.d || 1); this.tarj(); J.voces.cadena([['kuntur', q.q], ...o.map((x) => ['kuntur', x.t])]); return new Promise((ok) => { q.listo = ok; });
  }
  tarj() { const q = this.act; if (!q) return; this.J.pan.tarjeta({ tit: q.c || this.d.tit, t: q.q, vz: [['kuntur', q.q], ...this.o.map((x) => ['kuntur', x.t])], ops: this.o.map((x, f) => ({ t: x.t, f })), pista: q.pista || this.d.pista, n: this.L.length, i: this.i }); this.B.forEach((b, n) => { if (b.no) this.J.pan.opcion(n, 'no'); }); }
  boton() { return this.act && !this.ocup ? { t: this.car ? '¡Suelta!' : 'Mantén', i: this.far ? 'fuego' : 'cuerda', pri: 1 } : null; }
  presiona(ab) { if (!this.act || this.ocup) return true; const J = this.J; if (ab) { this.car = 0.0001; this.td = 0; J.son.fx('toma'); } else if (this.car) this.tira(); return true; }
  suelta2() { this.car = 0; this.gu.visible = this.an2.visible = false; }
  mira() { const H = this.J.H.pos, p = 1 - abs(1 - (this.td % 2)), z = H.z - (2.0 + p * 8.2); let b = null, dm = 1.3; for (const t of this.B) if (t.o && !t.no) { const d = max(abs(t.x - H.x) / 1.0, abs(t.z - z) / 1.15); if (d < dm && d < 1.12) { dm = d; b = t; } } return { x: b ? b.x : H.x, z: b ? b.z : max(z, this.Z(-6.6)), y: b ? b.y + b.h : this.M.altura(H.x, max(z, this.Z(-6.6))) + 0.05, b }; }
  tira() {
    const { J, tj } = this, H = J.H, a = this.mira(), y0 = H.pos.y + 0.95, x0 = H.pos.x + 0.25, z0 = H.pos.z - 0.2; this.car = 0; this.ocup = true; this.gu.visible = this.an2.visible = false; H.mirando = { x: a.x, z: a.z }; H.p.haz('senala', 0.45); J.son.fx('lanza'); tj.visible = true; const d = hypot(a.x - x0, a.z - z0), s = 0.3 + d * 0.036;
    J.anima(s, (k) => { tj.position.set(x0 + (a.x - x0) * k, y0 + (a.y - y0) * k + sin(k * PI) * (1.1 + d * 0.13), z0 + (a.z - z0) * k); tj.rotation.set(k * 9, k * 4, 0); if (this.far && Math.random() < 0.8) this.M.par.pon({ x: tj.position.x, y: tj.position.y, z: tj.position.z, vy: 0.5, t: 1, s: 0.16, s1: 0, v: 0.5, c: '#FFB02E', b: 1 }); }).then(() => { H.mirando = null; if (!this.vivo) return; if (a.b) { tj.visible = false; this.juzga(a.b); return; } J.son.fx('tejo'); this.M.par.polvo(a.x, a.y, a.z, 9); J.pan.dice(this.far ? 'Casi. Suelta cuando el aro se ponga dorado sobre el farol.' : 'Casi. Suelta cuando el aro se ponga dorado sobre la cancha.'); J.espera(0.9).then(() => { tj.visible = false; if (this.vivo) { this.ocup = false; this.tarj(); } }); });
  }
  juzga(b) {
    const { J, M } = this, q = this.act, ok = b.o.ok, p = b.pos, y = b.y + b.h; this.anota(ok, 'fallo');
    if (ok) {
      const pr = this.cierraP(); this.act = null; this.ult = b; if (this.far) { b.l.visible = true; this.n0 = (this.n0 || 0) + 1; J.son.fx('poder'); M.par.chispas(p.x, y, p.z, 26, '#FFC24A', 4); M.par.aro(p.x, y, p.z, '#FFD88A', 3, 0.7); J.pan.grita(['¡Encendido!'], 'oro', 1); } else { b.l.visible = false; J.son.fx('mecha'); J.cam.mueve(0.6); M.par.humo(p.x, y, p.z, 10, '#E9DFD0', 1.2); M.par.chispas(p.x, y, p.z, 28, '#FFD75A', 5); M.par.confeti(p.x, y, p.z, 22); M.par.aro(p.x, y, p.z, '#FFE27A', 3.2, 0.45); }
      J.pan.opcion(b.n, 'si'); J.bien(p.x, y + 0.6, p.z + 1.2, pr); if (!this.far) J.pan.grita([['¡Mecha!', '¡Moñona!'][this.i % 2]], 'oro', 1.1); J.pan.dice(q.b, 'ok'); J.voces.di('kuntur', q.b); M.vida(this.I.x, this.I.z, 1.5 + this.I.R * 0.62 * ((this.i + 1) / this.L.length)); J.leer(q.b).then(() => { if (this.vivo) { this.ocup = false; q.listo(); } });
    } else {
      b.no = true; b.et.clase('no', true); J.son.fx('puaj'); M.par.humo(p.x, y, p.z, 12, '#7E7AB8', 1.1); if (!this.far) b.l.visible = false; const x = q.no?.[b.o.j] || q.pista || this.d.pista || 'Lee otra vez la pregunta.'; J.mal(); J.pan.dice(x, 'mal'); J.voces.di('kuntur', x); J.leer(x).then(() => { if (this.vivo && this.act === q) { this.ocup = false; this.tarj(); } });
    }
  }
  paso(dt) {
    const { J, M } = this, H = J.H; if (this.act && H.pos.z < this.Z(this.zL)) H.pos.z = this.Z(this.zL); if (this.car) { const n = J.nivelH(this.h); this.car += dt; this.td += dt * (0.62 + 0.07 * n); const a = this.mira(), y0 = H.pos.y + 0.95, d = hypot(a.x - H.pos.x, a.z - H.pos.z), v = this._v || (this._v = new T.Vector3()), q = this._q || (this._q = new T.Quaternion()), s = this._s || (this._s = new T.Vector3()); H.p.rumD = PI; for (let i = 0; i < 14; i++) { const k = (i + 0.5 + ((J.t * 2) % 1)) / 14.5; v.set(H.pos.x + 0.25 * (1 - k) + (a.x - H.pos.x) * k, y0 + (a.y - y0) * k + sin(k * PI) * (1.1 + d * 0.13), H.pos.z + (a.z - H.pos.z) * k); s.setScalar(0.7 + 0.6 * k); this.gu.setMatrixAt(i, this.m4.compose(v, q, s)); } this.gu.instanceMatrix.needsUpdate = true; this.gu.visible = this.an2.visible = true; this.an2.position.set(a.x, a.y + 0.06, a.z); const e = (a.b ? 1.25 : 0.85) + 0.08 * sin(J.t * 12); this.an2.scale.set(e, 1, e); const c = a.b ? '#FFC93C' : '#FFFFFF'; if (this._c !== c) { this._c = c; const w = lin(c, a.b ? 1.4 : 1); this.an2.material.uniforms.uTin.value.set(w.x, w.y, w.z, 0); if (a.b) J.son.fx('toque'); } }
    if (this.far) for (const b of this.B) if (b.l.visible) { b.l.scale.setScalar(1 + 0.04 * sin(J.t * 9 + b.n)); if (Math.random() < dt * 5) M.par.pon({ x: b.x, y: b.y + 1.9, z: b.z, vy: 0.7, t: 1, s: 0.1, s1: 0, v: 0.8, c: '#FFC24A', b: 1 }); }
  }
  sale() { const b = this.ult || this.B[0]; return [b.x, b.y + b.h, b.z]; }
  pista() { return this.act?.pista || this.d.pista; }
  ayudaC() { const X = this.B.filter((b) => b.o && !b.o.ok && !b.no); if (!X.length || !this.act) return 0; const b = X[(Math.random() * X.length) | 0]; b.no = true; b.et.clase('no', true); this.J.pan.opcion(b.n, 'no'); return 1; }
  queda() { this.M.esc.remove(this.gu); this.M.quitaObj(this.an2); this.M.quitaObj(this.tj); }
  alLimpiar() { this.M.esc.remove(this.gu); }
  // para las pruebas: se para frente al blanco correcto y suelta en el momento justo
  robot() { const b = this.B.find((x) => x.o?.ok); if (!b || this.ocup || !this.act) return null; const H = this.J.H; if (abs(H.pos.x - b.x) > 0.5 || H.pos.z > this.Z(3.9)) return { ir: [[b.x, this.Z(3.0)]] }; this.presiona(true); for (let i = 0; i < 90; i++) { this.J.cuadro(1 / 30, false); if (this.mira().b === b) break; } return { foto: 1, luego: () => this.presiona(false) }; }
}
export { cos };
