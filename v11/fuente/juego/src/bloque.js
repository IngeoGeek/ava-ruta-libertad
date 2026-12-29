// Piezas que se cargan: bloques de juguete con un ícono en cada cara. El texto va en una etiqueta de la pantalla.
import * as T from 'three';
import { BASE, raw, lin } from './luz.js';
import { Malla } from './malla.js';
import { atlas, casilla } from './iconos.js';
const COL = ['#F7C948', '#6FC3E8', '#F08A6B', '#9ED46A', '#C9A2F0', '#F5A3C0', '#7FD6C2']; let geo = null, n0 = 0; const E = new T.Euler();
const VX = `uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;in vec4 aN;out vec3 vW,vN,vL,vM;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vM=aN.xyz/127.;vN=normalize(mat3(modelMatrix)*vM);vL=position;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FX = BASE + `in vec3 vW,vN,vL,vM;uniform sampler2D uAt;uniform vec2 uCas;uniform vec3 uCo,uToque;uniform float uGr,uDim;void main(){vec3 N=normalize(vN),a=abs(vM);vec2 u=a.y>max(a.x,a.z)?vec2(vL.x,vL.z):a.x>a.z?vec2(-sign(vM.x)*vL.z,-vL.y):vec2(sign(vM.z)*vL.x,-vL.y);u/=.62;float bo=max(abs(u.x),abs(u.y));vec3 c=mix(uCo,uCo*.72,smoothstep(.37,.40,bo));c=mix(c,vec3(1.,.975,.92),smoothstep(.385,.365,bo)*.93);float cara=step(.86,max(a.y,max(a.x,a.z)));vec2 q=u/.70+.5;if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.&&vM.y>-.5){vec4 t=texture(uAt,(uCas+q)/8.);c=mix(c,pow(t.rgb/max(t.a,.01),vec3(2.2)),t.a*cara);}
c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.8,.85,1.),uGr);float s=sombra(vW,N);vec3 o=luz(c,N,vW,1.,0.,s);vec3 V=normalize(cameraPosition-vW);float r=pow(1.-max(dot(N,V),0.),2.);vec3 h=normalize(V+uSolD);o+=uSolC*pow(max(dot(N,h),0.),40.)*.25*s;o=mix(o,uToque,uToque.r+uToque.g+uToque.b>0.?.30+.5*r:0.);sal=vec4(salida(bruma(o,vW)),1.);}`;
export class Bloque {
  constructor(M, d, x, z, { y = null, e = 1 } = {}) {
    if (!geo) { const m = new Malla(); m.bloque(0, 0.31, 0, 0.62, 0.62, 0.62, 0.085, '#FFFFFF', { n: 3 }); geo = m.geometria(); } this.M = M; this.d = d; this.i = n0++; this.e = e; this.pos = new T.Vector3(x, y ?? M.altura(x, z), z); this.casa = this.pos.clone(); this.rum = (Math.random() - 0.5) * 0.7; this.t = Math.random() * 9; this.estado = 'suelo'; this.vis = true; this.sale = 0;
    const [a, b] = casilla(d.ic || 'duda'); this.u = { uAt: { value: atlas() }, uCas: { value: new T.Vector2(a, b) }, uCo: { value: lin(d.col || COL[(d.ci ?? this.i) % COL.length]) }, uToque: { value: new T.Vector3() }, uGr: { value: 0 }, uDim: { value: 0 } }; this.mat = raw(VX, FX, this.u); this.mesh = new T.Mesh(geo, this.mat); this.mesh.matrixAutoUpdate = false; this.mesh.userData.comparte = true; M.esc.add(this.mesh); M.som.agrega(this.mesh, M.matS); this.k = 0;
  }
  brilla(v) { this.br = v; }
  // salta en arco hasta un punto
  lanza(x, y, z, seg = 0.55, alto = 1.4, fin = null, k1 = 1) { this.estado = 'aire'; this.a = { ox: this.pos.x, oy: this.pos.y, oz: this.pos.z, x, y, z, t: 0, s: seg, h: alto, fin, k0: this.k, k1 }; }
  vuelve() { const c = this.casa; this.lanza(c.x, c.y, c.z, 0.7, 1.9, () => { this.estado = 'suelo'; this.M.par.polvo(c.x, c.y, c.z, 6); this.sq = 0.3; }); }
  actualiza(dt) {
    this.t += dt; if (!this.vis) { this.mesh.visible = false; return; } this.mesh.visible = true; if (this.k < 1 && this.estado !== 'aire') { this.sale += dt; const q = Math.max(0, Math.min(1, this.sale / 0.5)); this.k = q >= 1 ? 1 : 1 - Math.pow(1 - q, 3) * Math.cos(q * 9); }
    let y = 0, rx = 0, g = this.rum; if (this.estado === 'suelo') { y = this.br ? 0.1 + Math.sin(this.t * 5) * 0.05 : 0; g += Math.sin(this.t * 0.8 + this.i) * 0.12; } else if (this.estado === 'aire') { const a = this.a; a.t += dt; const q = Math.min(1, a.t / a.s); this.pos.set(a.ox + (a.x - a.ox) * q, a.oy + (a.y - a.oy) * q + Math.sin(q * Math.PI) * a.h, a.oz + (a.z - a.oz) * q); this.k = a.k0 + (a.k1 - a.k0) * q * q; rx = q * 6.283 * (a.vu ?? 1); if (q >= 1) { const f = a.fin; this.a = null; this.estado = 'quieto'; f?.(); } }
    this.sq = (this.sq || 0) * Math.exp(-9 * dt); const s = this.e * Math.max(0.001, this.k), m = this.mesh.matrix; E.set(rx, g, 0, 'YXZ'); m.makeRotationFromEuler(E); const e = m.elements, sy = s * (1 - this.sq), sx = s * (1 + this.sq * 0.5); for (let i = 0; i < 3; i++) { e[i] *= sx; e[4 + i] *= sy; e[8 + i] *= sx; } e[12] = this.pos.x; e[13] = this.pos.y + y; e[14] = this.pos.z; if (rx) { e[13] += 0.31 * s; e[12] -= e[4] * 0.31; e[13] -= e[5] * 0.31; e[14] -= e[6] * 0.31; } this.mesh.matrixWorldNeedsUpdate = true;
    const q = this.u.uToque.value, w = this.br ? 0.55 + 0.45 * Math.sin(this.t * 7) : 0; q.set(2.2 * w, 1.6 * w, 0.55 * w).multiplyScalar(this.br ? 1 : 0);
  }
  quita() { this.M.som.quita(this.mesh); this.M.esc.remove(this.mesh); this.mat.dispose(); }
}
