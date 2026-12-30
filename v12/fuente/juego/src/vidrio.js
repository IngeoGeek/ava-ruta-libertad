// Vidrio de feria: placas con borde de luz y reflejos, grietas que crecen y pedazos que salen volando. Lo usan la torre y el puente.
import * as T from 'three';
import { BASE, raw, lin } from './luz.js';
import { Malla } from './malla.js';
import { figura, RESP } from './pista.js';
const { sin, cos, PI, min, max, random, abs, hypot, floor } = Math, TAU = PI * 2;
export const NEUTRO = 'BFEFFF';
// placa con borde. C: contorno [[x, z], …]. aE dice qué tan lejos está cada punto del borde: 1 en el centro, 0 en la orilla, −1 en los lados
export function placa(C, h = 0.3, b = 0.06) {
  const A = C.reduce((s, [x, z], i) => { const [u, w] = C[(i + 1) % C.length]; return s + x * w - u * z; }, 0); if (A > 0) C = [...C].reverse(); const p = [], n = [], e = [], v = (P, N, k) => { p.push(...P); n.push(...N); e.push(k); }, cx = C.reduce((s, q) => s + q[0], 0) / C.length, cz = C.reduce((s, q) => s + q[1], 0) / C.length, m = C.length;
  for (let i = 0; i < m; i++) { const [x0, z0] = C[i], [x1, z1] = C[(i + 1) % m], k = (x, z) => { const dx = cx - x, dz = cz - z, l = hypot(dx, dz) || 1; return [x + (dx / l) * b, z + (dz / l) * b]; }, [a0, c0] = k(x0, z0), [a1, c1] = k(x1, z1), l = hypot(x1 - x0, z1 - z0) || 1, N = [-(z1 - z0) / l, 0, (x1 - x0) / l], B = [N[0] * 0.7, 0.71, N[2] * 0.7];
    v([cx, 0, cz], [0, 1, 0], 1); v([a0, 0, c0], [0, 1, 0], 0); v([a1, 0, c1], [0, 1, 0], 0); for (const [P, Q, R, S, M, q] of [[[a0, 0, c0], [x0, -b, z0], [x1, -b, z1], [a1, 0, c1], B, -0.5], [[x0, -b, z0], [x0, -h, z0], [x1, -h, z1], [x1, -b, z1], N, -1]]) { v(P, M, q); v(Q, M, q); v(R, M, q); v(P, M, q); v(R, M, q); v(S, M, q); } }
  // revisa que cada cara mire hacia afuera
  for (let i = 0; i < p.length; i += 9) { const a = p.slice(i, i + 3), u = p.slice(i + 3, i + 6), w = p.slice(i + 6, i + 9), U = u.map((q, k) => q - a[k]), W = w.map((q, k) => q - a[k]), X = [U[1] * W[2] - U[2] * W[1], U[2] * W[0] - U[0] * W[2], U[0] * W[1] - U[1] * W[0]], j = i, d = X[0] * n[j] + X[1] * n[j + 1] + X[2] * n[j + 2]; if (d < 0) { for (let k = 0; k < 3; k++) { const t = p[i + 3 + k]; p[i + 3 + k] = p[i + 6 + k]; p[i + 6 + k] = t; } const q = i / 3; const t = e[q + 1]; e[q + 1] = e[q + 2]; e[q + 2] = t; } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(n), 3)); g.setAttribute('aE', new T.BufferAttribute(new Float32Array(e), 1)); return g;
}
export const rect = (w, d) => [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]];
export const hexa = (R) => Array.from({ length: 6 }, (_, i) => [cos(PI / 6 + (i * PI) / 3) * R, sin(PI / 6 + (i * PI) / 3) * R]);
// iT: color y transparencia · iK: grieta, brillo, semilla, ancho del borde
export const matVidrio = () => raw(`uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;in float aE;in mat4 instanceMatrix;in vec4 iT,iK;out vec3 vW,vN,vL;out float vE;flat out vec4 vT,vK;void main(){mat4 M=modelMatrix*instanceMatrix;vec4 w=M*vec4(position,1.);vW=w.xyz;vL=position;vN=mat3(M)*normal;vE=aE;vT=iT;vK=iK;gl_Position=projectionMatrix*viewMatrix*w;}`,
  BASE + `in vec3 vW,vN,vL;in float vE;flat in vec4 vT,vK;float h1(float n){return fract(sin(n*127.1)*43758.5453);}
vec2 grieta(vec2 p,float s,float k){p-=(vec2(h1(s),h1(s+3.1))-.5)*.7;float r=length(p)+1e-4,a=atan(p.y,p.x),d=9.;for(int i=0;i<8;i++){float f=float(i),b=(f+h1(s+f*1.7)*.8)*.7854-3.1416;float q=abs(mod(a-b-sin(r*6.+f*2.+s)*.13*min(1.,r*2.)+3.1416,6.2832)-3.1416)*r;d=min(d,r<k*(.8+h1(s+f*5.1)*1.7)?q:9.);}for(int i=0;i<3;i++){float f=float(i),R=(.24+f*.30)*(.85+.3*h1(s+f*9.));if(R<k*1.25&&h1(floor(a*2.4+f*4.)+s)<.66)d=min(d,abs(r-R-abs(fract(a*1.9+s+f)-.5)*.13));}float w=fwidth(vL.x)*.9+.008;return vec2(1.-smoothstep(w*.55,w*1.5,d),1.-smoothstep(w*1.5,w*5.5,d));}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);if(dot(N,V)<0.)N=-N;float s=sombra(vW,N),a=vT.a;vec3 c=vT.rgb;bool ar=vE>=0.;float bw=vK.w,bo=ar?1.-smoothstep(bw,bw*1.7,vE):(vE>-.75?1.:.55);vec3 o=luz(c,N,vW,1.,0.,s);
if(ar){float q=fract((dot(vL.xz,vec2(.8,.6))+dot(vW.xz-cameraPosition.xz,vec2(.09,.05)))*.34+h1(vK.z)*.5),f=smoothstep(.0,.025,q-.28)*smoothstep(.0,.025,.45-q)+.8*smoothstep(.0,.02,q-.51)*smoothstep(.0,.02,.57-q);o+=(uCieC*.45+uSolC*.16)*f*.42*(.45+.55*s);a+=f*.10;o=mix(o,o*1.3+uCieC*.10,smoothstep(.5,.0,vE)*.5);}
float co=step(.6,vT.a);if(ar){a+=(1.-a)*smoothstep(.62,.0,vE)*.6*co;o*=1.+.12*co;}float fr=pow(1.-abs(dot(N,V)),3.);o+=uMed*fr*(ar?.7-.42*co:.7);a=max(a,fr*.75);vec3 H=normalize(V+uSolD);o+=uSolC*pow(max(dot(N,H),0.),90.)*.8*s;
o=mix(o,mix(c,vec3(1.),.66)*(uCieC*.62+uSolC*.40*mix(.45,1.,s)),bo*.88);a=mix(a,.97,bo);o=mix(o,c*1.9+vec3(.32,.26,.06),vK.y*.62);a=mix(a,.96,vK.y*.7);
if(ar&&vK.x>.01){vec2 g=grieta(vL.xz,floor(vK.z*97.)+1.,vK.x);o*=1.-.5*g.y;a=max(a,g.y*.55);o=mix(o,vec3(1.7),g.x);a=max(a,g.x);}
o=olvido(o,vW);vec3 z=salida(bruma(o,vW));a=clamp(a,0.,1.);sal=vec4(z*a,a);}`, {}, { transparent: true, depthWrite: false, side: T.FrontSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
const inst = (g, n) => { for (const k of ['iT', 'iK']) g.setAttribute(k, new T.InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(T.DynamicDrawUsage)); return g; };
const m4 = new T.Matrix4(), cua = new T.Quaternion(), eul = new T.Euler(), v3 = new T.Vector3(), v3b = new T.Vector3();

export class Vidrios {
  constructor(M, C, n, { h = 0.3, fig = 0.62, grupo = null, borde = 0.07, op = 0.74 } = {}) {
    this.M = M; this.op = op; this.n = n; this.t = 0; const o = (this.o = new T.InstancedMesh(inst(placa(C, h), n), matVidrio(), n)); o.frustumCulled = false; o.renderOrder = 3; M.esc.add(o); M.obj.add(o); this.fi = ['tri', 'cir', 'cua', 'rom'].map((k) => { const f = new Malla(); figura(f, k, 0, 0.014, 0, fig, 'FFFFFF', 'y', '12183A'); return M.copias(f, n, { sombra: false }); }); if (grupo) for (const x of [o, ...this.fi]) grupo.add(x); this.fk = RESP.map((r) => ['tri', 'cir', 'cua', 'rom'].indexOf(r[1])); this.tT = o.geometry.getAttribute('iT'); this.tK = o.geometry.getAttribute('iK');
    this.L = Array.from({ length: n }, (_, k) => ({ k, x: 0, y: 0, z: 0, e: 1, ve: 0, eD: 1, c: lin(NEUTRO), cD: lin(NEUTRO), a: 0.42, aD: 0.42, g: 0, gD: 0, lu: 0, luD: 0, f: -1, fe: 0, on: false, ap: 0, s: random(), b: borde, vis: true }));
  }
  // f: color de respuesta (0 a 3) o −1 para dejarlo transparente
  prende(q, f, es = random() * 0.2) { if (f >= 0) q.f = f; q.on = f >= 0; q.cD = lin(f >= 0 ? RESP[f][0] : NEUTRO); q.aD = f >= 0 ? this.op : 0.42; q.ap = es; }
  rompe(q) { q.e = q.eD = 0; q.ve = 0; q.g = q.gD = 0; q.lu = q.luD = 0; q.fe = 0; q.on = false; } vuelve(q) { q.eD = 1; q.s = random(); }
  dibuja(dt) {
    this.t += dt; const e = 1 - Math.exp(-13 * dt), T4 = this.tT, K = this.tK; for (const q of this.L) { q.ap -= dt; if (q.ap <= 0) { q.c.lerp(q.cD, e); q.a += (q.aD - q.a) * e; q.fe += ((q.on ? 1 : 0) - q.fe) * min(1, dt * 15); } q.g += (q.gD - q.g) * min(1, dt * 9); q.lu += (q.luD - q.lu) * min(1, dt * 8); if (q.eD > 0 && (q.e < 0.999 || abs(q.ve) > 0.01)) { q.ve += ((1 - q.e) * 260 - q.ve * 17) * dt; q.e = max(0.01, q.e + q.ve * dt); }
      const r = q.vis ? max(0.0001, q.e) : 0.0001; m4.makeScale(r, r > 0.01 ? 1 : 0.0001, r).setPosition(q.x, q.y, q.z); this.o.setMatrixAt(q.k, m4); T4.setXYZW(q.k, q.c.x, q.c.y, q.c.z, q.a); K.setXYZW(q.k, q.g, q.lu, q.s, q.b); for (let a = 0; a < 4; a++) { const w = q.vis && q.f >= 0 && this.fk[q.f] === a ? max(0.0001, q.fe * min(1, q.e)) : 0.0001; m4.makeScale(w, 1, w).setPosition(q.x, q.y, q.z); this.fi[a].setMatrixAt(q.k, m4); } }
    this.o.instanceMatrix.needsUpdate = T4.needsUpdate = K.needsUpdate = true; for (const f of this.fi) f.instanceMatrix.needsUpdate = true;
  }
}
// pedazos de vidrio que vuelan, giran y caen
export class Esquirlas {
  constructor(M, n = 170) { this.M = M; this.n = n; this.i = 0; const o = (this.o = new T.InstancedMesh(inst(placa([[0, 0.62], [0.5, -0.32], [-0.44, -0.38]], 0.12, 0.05), n), matVidrio(), n)); o.frustumCulled = false; o.renderOrder = 4; M.esc.add(o); M.obj.add(o); this.L = Array.from({ length: n }, () => ({ v: 0 })); m4.makeScale(0, 0, 0); for (let k = 0; k < n; k++) o.setMatrixAt(k, m4); this.tT = o.geometry.getAttribute('iT'); this.tK = o.geometry.getAttribute('iK'); }
  // rompe una placa de radio R en el punto dado
  rompe(x, y, z, R, c, { n = 12, vx = 0, vz = 0, f = 1 } = {}) { const k = typeof c === 'string' ? lin(c) : c; for (let i = 0; i < n; i++) { const a = ((i + random() * 0.7) / n) * TAU * (i % 2 ? 1 : -1), r = R * (0.2 + random() * 0.7), q = this.L[this.i]; Object.assign(q, { x: x + cos(a) * r, y: y - 0.1, z: z + sin(a) * r, vx: vx + cos(a) * (0.6 + random() * 2.2) * f, vy: (random() < 0.4 ? 2.4 + random() * 3 : -random() * 2) * f, vz: vz + sin(a) * (0.6 + random() * 2.2) * f, rx: random() * 0.7, ry: random() * 6, rz: random() * 0.7, wx: (random() - 0.5) * 13, wy: (random() - 0.5) * 9, wz: (random() - 0.5) * 13, s: R * (0.42 + random() * 0.4), v: 1.7 }); this.tT.setXYZW(this.i, k.x, k.y, k.z, 0.8); this.tK.setXYZW(this.i, 0, 0.12, random(), 0.09); this.i = (this.i + 1) % this.n; } this.tT.needsUpdate = this.tK.needsUpdate = true; for (let i = 0; i < 5; i++) { const a = random() * TAU; this.M.par.pon({ x: x + cos(a) * R * 0.6, y: y + 0.1, z: z + sin(a) * R * 0.6, vx: cos(a) * 2.4 * f, vy: 1.4 + random() * 2.4, vz: sin(a) * 2.4 * f, t: 1, s: 0.13 + random() * 0.12, s1: 0, v: 0.5 + random() * 0.4, c: '#FFFFFF', g: 5, vr: 5, b: 1 }); } this.vivo = true; }
  dibuja(dt) { if (!this.vivo) return; let v = false; const ag = this.M.agua ?? -5; for (let i = 0; i < this.n; i++) { const q = this.L[i]; if (q.v <= 0) continue; q.v -= dt; q.vy -= 23 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.rx += q.wx * dt; q.ry += q.wy * dt; q.rz += q.wz * dt; if (q.y < ag - 0.3) q.v = 0; const e = q.v <= 0 ? 0 : q.s * min(1, q.v * 4); m4.compose(v3.set(q.x, q.y, q.z), cua.setFromEuler(eul.set(q.rx, q.ry, q.rz)), v3b.set(e, e, e)); this.o.setMatrixAt(i, m4); v ||= q.v > 0; } this.o.instanceMatrix.needsUpdate = true; this.vivo = v; }
}
void floor;
