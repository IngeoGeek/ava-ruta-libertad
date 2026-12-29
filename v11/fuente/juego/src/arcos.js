// Arcos: tres portales, uno por respuesta. Se camina por el correcto; el viento del páramo empuja hacia los lados.
import * as T from 'three';
import { Reto, baraja } from './retos.js';
import { Malla, osc } from './malla.js';
import { BASE, raw, lin } from './luz.js';
import { P as PIEZAS } from './piezas.js';
import { azar } from './malla.js';
import { FIG } from './ui.js';
import { rebote } from './nivel.js';
const { sin, cos, min, max, PI, abs } = Math;
const VC = `uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;in vec2 uv;out vec2 vU;out vec3 vW;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FC = BASE + `in vec2 vU;in vec3 vW;uniform vec3 uCo;uniform float uK,uNo;void main(){vec2 p=vU*2.-1.;float ar=p.y>0.?length(p*vec2(1.,1.)):abs(p.x);float n=texture(uRui,vU*vec2(.55,.8)+vec2(uT*.03,-uT*.16)).g,m=texture(uRui,vU*vec2(1.3,.9)+vec2(-uT*.05,-uT*.27)).b;float a=smoothstep(1.,.82,ar)*uK;vec3 c=mix(uCo*.55,uCo*1.25+.12,smoothstep(.3,.75,n*.6+m*.5));c+=vec3(1.)*smoothstep(.62,.72,m)*.35;c=mix(c,vec3(.17,.16,.26)*(.6+n),uNo);sal=vec4(salida(bruma(c*1.1,vW)),a*(.62+.3*m+.1*uNo));}`;
export class Arcos extends Reto {
  A = [];
  encuadre(v) { return v ? { z: -2.8, pz: 1, px: 0.24, zoom: 1.3, ref: 290 } : { z: 1.7, pz: 0.9, px: 0.4, zoom: 1.24, ref: 118 }; }
  async corre() {
    const { J, d, M } = this, K = max(...d.preg.map((q) => q.o.length)), sep = (K > 2 ? 2.9 : 3.8) * (M.w < M.h ? 0.9 : 1.2); this.L = d.preg; this.zA = -2.4; this.ap = 0.72; this.A = Array.from({ length: K }, (_, n) => this.arco(n, (n - (K - 1) / 2) * sep)); this.vt = 2.6; this.vs = 1; const n = J.nivelH(this.h); if (n >= 3) this.nieblas(1);
    const a = new Malla(); a.de(5, () => a.torno([[0.86, 0], [0.95, 0.05], [0.86, 0.09], [0.78, 0.05], [0.86, 0]], 40, '#9FD8F2')); this.sal = M.movil(a, { yo: true, sombra: false }); this.sal.position.set(this.X(0), M.altura(this.X(0), this.Z(3.5)) + 0.05, this.Z(3.5)); if (d.di) J.kun(d.di);
    for (let i = 0; i < this.L.length; i++) await this.ronda(this.L[i], i); await J.espera(0.3); this.sal.visible = false; this.acaba(); return this.fin;
  }
  arco(n, x) {
    const M = this.M, X = this.X(x), Z = this.Z(this.zA), y = M.altura(X, Z), c = FIG[n][1], m = new Malla(), r = azar(n * 7 + 3); m.en(0, 0, 0, 0, 0, 0, 0.92, () => PIEZAS.arco(m, r, { w: 2.35, h: 2.35, d: 0.6, c: '#D9D3C6', cb: c, piedra: '#A9A294' })); const o = M.movil(m, { yo: true }), g = new T.PlaneGeometry(this.ap * 2.0, 2.0); g.deleteAttribute('normal'); const t = raw(VC, FC, { uCo: { value: lin(c) }, uK: { value: 0 }, uNo: { value: 0 } }, { transparent: true, depthWrite: false, side: T.DoubleSide }), k = new T.Mesh(g, t); k.renderOrder = 5; M.esc.add(k); M.obj.add(k); k.material.uniforms.uTin = undefined; delete k.material.uniforms.uTin;
    const b = { n, x: X, z: Z, y, m: o, c: k, k: 0, kD: 0, no: false, col: [-1, 1].map((s) => { const q = { t: 'caja', x: X + s * (this.ap + 0.24), z: Z, hx: 0.2, hz: 0.28, rum: 0, y0: y - 0.5, y1: y + 3, sube: false, off: true }; M.sup.push(q); return q; }) }; b.pos = { x: X, y, z: Z }; b.et = this.J.pan.et('', { pos: b.pos, vis: true }, { c: 'fgr', dy: 1.15, fig: n }); b.et.vis = false; this.ets.push(b.et); this.pinta(b); return b;
  }
  pinta(b) { const k = max(0.001, b.k), e = rebote(min(1, b.k)); b.m.position.set(b.x, b.y - (1 - min(1, b.k)) * 0.6, b.z); b.m.scale.set(0.6 + 0.4 * e, max(0.001, e), 0.6 + 0.4 * e); b.m.visible = b.k > 0.01; b.c.visible = b.k > 0.5; b.c.position.set(b.x, b.y + 1.0, b.z); b.c.material.uniforms.uK.value = max(0, (k - 0.5) * 2); b.c.material.uniforms.uNo.value += ((b.no ? 1 : 0) - b.c.material.uniforms.uNo.value) * 0.12; }
  ronda(q, i) { const { J } = this, o = baraja(q.o.map((t, j) => ({ t, j, ok: j === q.ok }))); this.act = q; this.i = i; this.o = o; this.A.forEach((b, n) => { b.o = o[n] || null; b.no = false; b.kD = b.o ? 1 : 0; b.et.vis = !!b.o; b.et.clase('no', false); for (const c of b.col) c.off = !b.o; if (b.o) this.M.par.polvo(b.x, b.y, b.z, 8); }); J.son.fx('cruje'); this.abreP(q.id, q.d || 1); this.tarj(); this.zp = J.H.pos.z; J.voces.cadena([['kuntur', q.q], ...o.map((x) => ['kuntur', x.t])]); return new Promise((ok) => { q.listo = ok; }); }
  tarj() { const q = this.act; if (!q) return; this.J.pan.tarjeta({ tit: q.c || this.d.tit, t: q.q, vz: [['kuntur', q.q], ...this.o.map((x) => ['kuntur', x.t])], ops: this.o.map((x, f) => ({ t: x.t, f })), pista: q.pista || this.d.pista, n: this.L.length, i: this.i }); this.A.forEach((b, n) => { if (b.no) this.J.pan.opcion(n, 'no'); }); }
  elige(b) {
    const { J, M } = this, H = J.H, q = this.act, ok = b.o.ok; this.anota(ok, 'fallo'); if (ok) {
      const pr = this.cierraP(); this.act = null; this.ocup = true; this.ult = b; J.son.fx('aro'); J.son.fx('combo', J.racha + 1); M.par.confeti(b.x, b.y + 1, b.z, 20); M.par.aro(b.x, b.y + 1, b.z, FIG[b.n][1], 3, 0.5); J.bien(b.x, b.y + 1.4, b.z + 1.5, pr); J.pan.dice(q.b, 'ok'); J.voces.di('kuntur', q.b); M.vida(this.I.x, this.I.z, 1.5 + this.I.R * 0.62 * ((this.i + 1) / this.L.length)); J.pan.opcion(b.n, 'si');
      const fin = this.i >= this.L.length - 1; J.quieto = (J.quieto || 0) + 1; H.p.ver(false); H.inv = 0; H.v.set(0, 0, 0); H.libre = true; const act = H.actualiza; H.actualiza = () => {}; const x0 = H.pos.x, z0 = H.pos.z, x1 = this.X(0), z1 = this.Z(fin ? 2.4 : 3.5); J.anima(0.55, (k) => { const e = k * k * (3 - 2 * k); H.pos.set(x0 + (x1 - x0) * e, M.altura(x1, z1), z0 + (z1 - z0) * e); M.par.pon({ x: H.pos.x, y: H.pos.y + 0.8 + sin(e * PI) * 2, z: H.pos.z, t: 1, s: 0.2, s1: 0, v: 0.6, c: '#BFE8FF', b: 1 }); }).then(() => { H.actualiza = act; H.libre = false; H.pon(x1, z1, PI); H.p.ver(true); J.quieto--; M.par.aro(x1, H.pos.y + 0.6, z1, '#BFE8FF', 1.8, 0.4); J.son.fx('caer', 0.6); for (const a of this.A) { a.kD = 0; a.et.vis = false; for (const c of a.col) c.off = true; } }); J.leer(q.b).then(() => { if (this.vivo) { this.ocup = false; q.listo(); } });
    } else {
      b.no = true; b.et.clase('no', true); J.pan.opcion(b.n, 'no'); J.son.fx('puaj'); M.par.humo(b.x, b.y + 1, b.z + 0.4, 12, '#7E7AB8', 1.2); H.pos.z = b.z + 0.7; H.empuja(0, 1, 6); this.ocup = true; J.espera(0.5).then(() => { this.ocup = false; }); const x = q.no?.[b.o.j] || q.pista || this.d.pista || 'Lee otra vez la pregunta.'; J.mal(); J.pan.dice(x, 'mal'); J.voces.di('kuntur', x); if (J.nivelH(this.h) >= 1 && this.bo.length < 2) J.espera(0.8).then(() => this.vivo && this.act === q && this.bocanada(b.x, b.z + 1.2)); J.leer(x).then(() => { if (this.vivo && this.act === q) this.tarj(); });
    }
  }
  paso(dt) {
    const { J, M } = this, H = J.H, za = this.Z(this.zA); if (!this.sal) return; for (const b of this.A) { b.k = b.kD > b.k ? min(1, b.k + dt * 2.4) : max(b.kD, b.k - dt * 3); this.pinta(b); } const s = this.sal; s.rotation.y += dt; s.scale.setScalar(1 + 0.05 * sin(J.t * 3));
    if (this.act && !this.ocup && !J.quieto) { const b = this.A.find((a) => a.o && abs(H.pos.x - a.x) < this.ap - 0.02); if (H.pos.z < za + 0.2) { if (b && !b.no && H.pos.z <= za) this.elige(b); else if (!b || b.no) H.pos.z = za + 0.2; } }
    // viento: avisa, sopla y descansa
    if (this.d.viento && !J.quieto && this.act) { this.vt -= dt; const f = 1.7 + 0.35 * J.nivelH(this.h); if (this.vt < 0.7 && !this.va) { this.va = 1; this.vs = -this.vs; J.son.fx('viento'); } if (this.vt < 0) { if (H.activo && !J.calma) H.pos.x += this.vs * f * dt * (H.suelo ? 1 : 1.35); if (this.vt < -1.6) { this.vt = 3.4 + Math.random() * 1.4; this.va = 0; } } if (this.va) for (let i = 0; i < 2; i++) M.par.pon({ x: H.pos.x - this.vs * (5 + Math.random() * 3), y: H.pos.y + 0.2 + Math.random() * 2.6, z: H.pos.z + (Math.random() - 0.5) * 9, vx: this.vs * (9 + Math.random() * 5), vy: -0.4, vz: 0.6, t: 0, s: 0.06, s1: 0.05, v: 1.1, c: '#FFFFFF', a: 0.85 }); }
  }
  sale() { const b = this.ult || this.A[0]; return [b.x, b.y + 1.2, b.z]; }
  pista() { return this.act?.pista || this.d.pista; }
  ayudaC() { const X = this.A.filter((b) => b.o && !b.o.ok && !b.no); if (!X.length || !this.act) return 0; const b = X[(Math.random() * X.length) | 0]; b.no = true; b.et.clase('no', true); this.J.pan.opcion(b.n, 'no'); return 1; }
  robot() { if (!this.act || this.ocup) return null; const b = this.A.find((a) => a.o?.ok); return { ir: [[b.x, this.Z(this.zA + 1.5)], [b.x, this.Z(this.zA - 0.7)]] }; }
}
export { cos, osc };
