// Los Tinajones: tinajas de barro con cara. Llenas de niebla repiten un rumor; con la prueba correcta se pintan, florecen y sueltan la voz que tenían atrapada.
import * as T from 'three';
import { BASE, raw, lin } from './luz.js';
import { Malla, hx, osc, mez, azar } from './malla.js';
import { hoja } from './piezas.js';
const { sin, cos, PI, abs, max, min } = Math, TAU = PI * 2, NB = 9;
// formas: [ancho, alto, altura de la panza]
export const FORMAS = { redonda: [1, 1, 0], alta: [0.82, 1.24, 0.06], ancha: [1.24, 0.86, -0.05], chica: [0.96, 0.92, 0.02] };
const PERF = [[0, 0.05], [0.34, 0.05], [0.45, 0.1], [0.575, 0.3], [0.655, 0.55], [0.675, 0.75], [0.64, 0.95], [0.54, 1.13], [0.43, 1.25], [0.375, 1.32], [0.38, 1.38], [0.45, 1.46], [0.465, 1.5], [0.43, 1.52], [0.33, 1.47], [0.3, 1.34], [0, 1.2]];
const cache = new Map();
function forma(f, barro) {
  const k = f + barro; if (cache.has(k)) return cache.get(k); const [w, h] = FORMAS[f], m = new Malla(), c = hx(barro), r = azar(9), P = PERF.map(([a, b]) => [a * w, b * h]);
  m.con(1, () => { m.tipo = 1; m.torno(P.slice(0, 14), 48, (u, v) => osc(c, 0.92 + 0.1 * sin(v * 90) * 0.3 + 0.04 * sin(u * TAU * 3)), { suave: 2 }); m.tipo = 0; m.torno(P.slice(13), 30, (u, v) => osc(c, 0.55 - 0.42 * v)); 
    // cachetes de barro y pie
    m.torno([[0.33 * w, 0.0], [0.37 * w, 0.03], [0.35 * w, 0.075]], 26, osc(c, 0.8)); });
  // tapa con perilla
  m.con(2, () => { m.tipo = 1; m.torno([[0.0, 1.5], [0.47, 1.5], [0.5, 1.53], [0.46, 1.575], [0.3, 1.63], [0.12, 1.665], [0.085, 1.69], [0.13, 1.75], [0.1, 1.82], [0, 1.84]].map(([a, b]) => [a * w, b * h]), 30, osc(c, 1.02)); m.tipo = 0; });
  // asas que hacen de brazos
  for (const s of [1, -1]) m.con(s > 0 ? 3 : 4, () => { const x0 = 0.52 * w, y0 = 1.1 * h; m.tubo([[s * x0 * 0.86, y0, 0], [s * (x0 + 0.17), y0 + 0.06, 0.02], [s * (x0 + 0.33), y0 - 0.06, 0.05], [s * (x0 + 0.36), y0 - 0.25, 0.08], [s * (x0 + 0.27), y0 - 0.37, 0.12]], (v) => 0.068 + 0.012 * sin(v * PI), osc(c, 0.94), 10); m.bola(s * (x0 + 0.25), y0 - 0.41, 0.13, 0.105, 0.095, 0.105, osc(c, 1.0), 12, 9); m.bola(s * (x0 + 0.17), y0 - 0.37, 0.185, 0.045, 0.045, 0.05, osc(c, 1.0), 8, 6); });
  // boca: labio de barro, garganta oscura y lengua. Se abre con el hueso 5
  const by = 0.56 * h, rad = (y) => { for (let k = 1; k < P.length; k++) if (y <= P[k][1]) { const t = (y - P[k - 1][1]) / (P[k][1] - P[k - 1][1]); return P[k - 1][0] + (P[k][0] - P[k - 1][0]) * t; } return 0.6; }, zb = (x, y) => Math.sqrt(max(0.02, rad(by + y) ** 2 - x * x)), bz = zb(0, 0);
  m.con(5, () => { m.sup((u, v) => { const a = u * TAU, b = v * TAU, R = 0.3, q = 0.05, x = (R + q * cos(b)) * cos(a), y = (0.19 + q * cos(b)) * sin(a); return [x, by + y, zb(x, y) + q * sin(b) * 0.95 + 0.004]; }, 34, 10, osc(c, 1.12), { cu: true, inv: true }); m.tipo = 2; m.sup((u, v) => { const a = u * TAU, x = 0.3 * v * cos(a), y = 0.19 * v * sin(a); return [x, by + y, zb(x, y) + 0.014]; }, 30, 7, '#3A1420', { cu: true, inv: true }); m.tipo = 0; });
  m.con(6, () => { m.capsula([0.2 * w, 0.1, 0.06], [0.22 * w, 0.02, 0.2], 0.12, 0.125, osc(c, 0.86), 12); }); m.con(7, () => { m.capsula([-0.2 * w, 0.1, 0.06], [-0.22 * w, 0.02, 0.2], 0.12, 0.125, osc(c, 0.86), 12); });
  // la mata que florece al final
  m.con(8, () => { const y = 1.36 * h, F = ['#FF5D8F', '#FFC93C', '#FF8A4C', '#FFFFFF', '#C58BFF']; m.tipo = 4; for (let i = 0; i < 26; i++) { const a = i * 2.4, e = 0.35 + r() * 1.0, L = 0.36 + r() * 0.24, D = [cos(a) * cos(e), sin(e), sin(a) * cos(e)], N = [-cos(a) * sin(e) * 0.6, cos(e) + 0.35, -sin(a) * sin(e) * 0.6]; const l = Math.hypot(...N); hoja(m, [cos(a) * 0.16 * w, y - 0.02, sin(a) * 0.16 * w], N.map((q) => q / l), D, L, 0.16, hx('#2F8A3E'), hx('#9BDB5E')); } for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.5, e = 0.55 + (i % 3) * 0.32, L = 0.42 + (i % 2) * 0.12, p = [cos(a) * cos(e) * L, y + sin(e) * L, sin(a) * cos(e) * L], col = hx(F[i % F.length]), N = [cos(a) * 0.5, 0.85, sin(a) * 0.5]; for (let j = 0; j < 6; j++) { const b = j * TAU / 6, t = [cos(b), 0.28, sin(b)]; hoja(m, p, N, t.map((q) => q / Math.hypot(...t)), 0.15, 0.115, osc(col, 0.9), osc(col, 1.15)); } m.tipo = 0; m.bola(p[0], p[1] + 0.022, p[2], 0.035, 0.028, 0.035, '#F2B02E', 7, 5); m.tipo = 4; } m.tipo = 0; });
  const g = m.geometria(); g.boundingSphere = new T.Sphere(new T.Vector3(0, 0.8, 0), 1.6); const q = { g, by, bz, w, h }; cache.set(k, q); return q;
}
const VH = `uniform mat4 viewMatrix,projectionMatrix;uniform mat4 uH[${NB}];in vec3 position;in vec4 aN,aC;`;
const VS0 = VH + `void main(){gl_Position=projectionMatrix*viewMatrix*(uH[int(aN.w+.5)]*vec4(position,1.));}`;
const VP = VH + `out vec3 vW,vN,vC,vL;flat out float vT;void main(){mat4 m=uH[int(aN.w+.5)];vec4 w=m*vec4(position,1.);vW=w.xyz;vN=mat3(m)*aN.xyz;vC=pow(aC.rgb/255.,vec3(2.2));vT=aC.w;vL=position;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FP = BASE + `in vec3 vW,vN,vC,vL;flat in float vT;uniform vec4 uCa,uCb,uPt,uFo;uniform vec3 uC1,uC2,uC3,uToque;uniform float uEsp;
float ba(float y,float a,float b){return smoothstep(a-.012,a+.012,y)*smoothstep(b+.012,b-.012,y);}
// dibujos propios inspirados en la geometría de la cerámica: zigzag, rombos, puntos y espigas
vec4 pinta(float an,float y){float n=an/6.2832;vec3 c=vec3(0.);float a=0.;float e=uPt.y;
float y1=.98,y2=1.16;if(e<.5){float z=abs(fract(n*14.)-.5)*2.;float q=(y-y1)/(y2-y1);float l=smoothstep(.16,.08,abs(q-.2-.6*z));c=uC1;a=ba(y,y1-.03,y1)+ba(y,y2,y2+.03);if(l>0.&&q>0.&&q<1.){a=max(a,l);c=mix(c,uC2,l);}}
else if(e<1.5){float q=(y-y1)/(y2-y1),x=fract(n*12.)-.5;float d=abs(x)*1.9+abs(q-.5)*1.7;c=uC1;a=ba(y,y1-.03,y1)+ba(y,y2,y2+.03);if(q>0.&&q<1.){float l=smoothstep(.86,.78,d);a=max(a,l);c=mix(c,mix(uC2,uC3,smoothstep(.42,.36,d)),l);}}
else{float q=(y-y1)/(y2-y1),x=fract(n*18.)-.5;c=uC1;a=ba(y,y1-.03,y1)+ba(y,y2,y2+.03);float d=length(vec2(x*.95,(q-.5)*.62));if(q>0.&&q<1.){float l=smoothstep(.31,.26,d);a=max(a,l);c=mix(c,mix(uC2,uC1,smoothstep(.15,.11,d)),l);}}
float yb=.23,q=(y-yb)/.12;if(q>-.2&&q<1.2){float x=abs(fract(n*20.)-.5)*2.;float l=smoothstep(.1,.0,q-x)*step(0.,q);a=max(a,max(l,ba(y,yb-.03,yb)));c=mix(c,uC3,max(l,ba(y,yb-.03,yb)));}
return vec4(c,clamp(a,0.,1.));}
vec3 ojos(vec3 c,float an,float y,inout float br){vec2 p=vec2(an*.66*uFo.x,y-(.92*uFo.y));float s=sign(p.x);vec2 g=uCb.xy*vec2(.045,.04),e=vec2(p.x-s*.2,p.y);float ab=max(uCa.x,.04);vec2 R=vec2(.150,.185*uCa.x+.004);float d=length(e/R);
float ar=uCa.y;if(ar>.5){float l=(1.-smoothstep(.020,.034,abs(e.y-.05+e.x*e.x*5.)))*(1.-smoothstep(.115,.14,abs(e.x)));return mix(c,vec3(.05,.02,.03),l);}
float o=1.-smoothstep(.95,1.03,d);float lin=smoothstep(1.24,1.12,d);c=mix(c,vec3(.10,.035,.03),lin*.9);vec3 q=vec3(.98,.97,.94)*mix(1.,.82,smoothstep(.1,1.,e.y/max(R.y,.01)));float di=length((e-g+vec2(s*.02,0.))/vec2(.082,.1));q=mix(q,vec3(.06,.03,.05),1.-smoothstep(.93,1.05,di));q=mix(q,vec3(1.),1.-smoothstep(.026,.038,length(e-g-vec2(-.012,.045))));q=mix(q,vec3(1.),(1.-smoothstep(.012,.022,length(e-g-vec2(.04,-.035))))*.8);c=mix(c,q,o);br=max(br,o*.6);
// parpado bravo o triste
float pa=e.y-(.135*ab+uCa.z*s*e.x*1.05+.07-abs(uCa.z)*.10);if(lin>0.)c=mix(c,vC*.86,smoothstep(-.008,.008,pa)*lin);
// ceja
vec2 r=vec2(e.x,e.y-.215-uCa.w*.05-uCa.z*s*e.x*.95);float ce=(1.-smoothstep(.024,.036,abs(r.y+r.x*r.x*1.2)))*(1.-smoothstep(.12,.145,abs(r.x)));c=mix(c,vC*.30,ce);return c;}
void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);vec3 c=vC;float br=0.;float an=atan(vL.x,vL.z),y=vL.y;float n=texture(uRui,vec2(an*.31,y*.7)).b;
float gr=uPt.z;c=mix(c,vec3(dot(c,vec3(.3,.6,.1)))*vec3(.80,.86,1.06),gr*.62)*(1.-.12*gr);if(vT>.5&&vT<1.5){c*=.9+.2*n;float yy=y/uFo.y;float k=smoothstep(.0,.05,uPt.x*2.15-.1-yy-(n-.5)*.35);if(uPt.x>.001){vec4 p=pinta(an,yy);c=mix(c,mix(c*1.06,p.rgb,p.a*.94),k);float bo=smoothstep(.10,.0,abs(uPt.x*2.15-.12-yy-(n-.5)*.35))*step(uPt.x,.999);c+=bo*vec3(1.6,.95,.25);br=k*.5;}
if(abs(an)<1.05&&yy>.55&&yy<1.32)c=ojos(c,an,y,br);
// rubor
vec2 b=vec2((abs(an)-.62)*.66,yy-.70);c=mix(c,vec3(.85,.16,.10),smoothstep(.13,.02,length(b))*(.18+.35*uPt.x)*(1.-gr*.7));}
if(vT>1.5&&vT<2.5){float yy=y-.56*uFo.y;c=mix(vec3(.10,.018,.03),vec3(.025,.006,.012),smoothstep(-.02,.10,yy));float le=length((vec2(vL.x,yy)-vec2(0.,-.115))/vec2(.17,.095));c=mix(c,vec3(.78,.15,.17)*(1.-.35*smoothstep(.05,.0,abs(vL.x))),smoothstep(1.04,.94,le));}
float s=sombra(vW,N);vec3 o=luz(c,N,vW,1.,0.,vT>1.5&&vT<2.5?.35:s);if(br>0.){vec3 h=normalize(V+uSolD);o+=uSolC*pow(max(dot(N,h),0.),48.)*.35*s*br;}
float r=pow(1.-max(dot(N,V),0.),2.);o=mix(o,uToque,uToque.r+uToque.g+uToque.b>0.?.5*r+.12:0.);sal=vec4(salida(bruma(o,vW)),1.);}`;
const PALETA = [['#FFF1D0', '#7A1F1A', '#F2B63C'], ['#F2B63C', '#1F6F78', '#FFF1D0'], ['#FFF1D0', '#23315F', '#E4572E'], ['#2AA39B', '#FFF1D0', '#7A1F1A'], ['#F7D9A0', '#4A1F3D', '#2AA39B']];
const BARRO = ['#C4683C', '#B95A38', '#CE7A48', '#A9553C', '#C97050'];
const M4 = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), V1 = new T.Vector3(), V2 = new T.Vector3();
let ns = 0;
export class Tinajon {
  constructor(M, { x = 0, z = 0, y = null, e = 1, f = 'redonda', rum = 0, i = ns++ } = {}) {
    const q = forma(f, BARRO[i % BARRO.length]), p = PALETA[i % PALETA.length]; Object.assign(this, { M, q, e, i, rum, fo: f, pos: new T.Vector3(x, y ?? M.altura(x, z), z), t: Math.random() * 9, estado: 'espera', te: 0, boca: 0.15, bocaD: 0.15, paint: 0, gris: 1, flor: 0, ojo: 1, ceja: 0.55, cejaD: 0.55, feliz: 0, mira: null, mx: 0, my: 0, parp: 2, sq: 0, vsq: 0, hop: 0, vis: true, tapa: 0, vt: 0, gira: 0, luzT: 0 }); this.suelo = this.pos.y; this.x0 = x; this.z0 = z;
    this.H = Array.from({ length: NB }, () => new T.Matrix4()); this.u = { uH: { value: this.H }, uCa: { value: new T.Vector4(1, 0, 0.5, 0) }, uCb: { value: new T.Vector4() }, uPt: { value: new T.Vector4(0, i % 3, 1, 0) }, uFo: { value: new T.Vector4(q.w, q.h, 0, 0) }, uC1: { value: lin(p[0]) }, uC2: { value: lin(p[1]) }, uC3: { value: lin(p[2]) }, uToque: { value: new T.Vector3() }, uEsp: { value: 0 } };
    this.mat = raw(VP, FP, this.u); this.mesh = new T.Mesh(q.g, this.mat); this.mesh.frustumCulled = false; this.mesh.matrixAutoUpdate = false; M.esc.add(this.mesh); this.mat2 = raw(VS0, 'void main(){sal=vec4(1.);}', this.u, { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 3 }); M.som.agrega(this.mesh, this.mat2);
    this.col = { t: 'disco', x, z, r: 0.62 * e * q.w, y0: this.pos.y - 0.5, y1: this.pos.y + 1.4 * e, sube: false }; M.sup.push(this.col);
  }
  get radio() { return 0.66 * this.e * this.q.w; }
  get alto() { return 1.85 * this.e * this.q.h; }
  // punto de la boca en el mundo
  punto(o = new T.Vector3()) { const r = this.q.bz * this.e; return o.set(this.pos.x + sin(this.rum) * r, this.pos.y + this.q.by * this.e, this.pos.z + cos(this.rum) * r); }
  pon(s) { this.estado = s; this.te = 0; return this; }
  libera() { this.pon('libre'); this.libre = true; this.bocaD = 0; this.vsq = -3; }
  quita() { this.M.som.quita(this.mesh); this.M.esc.remove(this.mesh); this.mat.dispose(); this.mat2.dispose(); const i = this.M.sup.indexOf(this.col); if (i >= 0) this.M.sup.splice(i, 1); }
  golpe(v) { this.vsq += v; }
  actualiza(dt, cam) {
    this.t += dt; this.te += dt; const t = this.t, s = this.estado, e = this.e, o = (k, v, r = 8) => { this[k] += (v - this[k]) * min(1, dt * r); };
    // resorte: aplasta y estira
    this.vsq += (-this.sq * 190 - this.vsq * 11) * dt; this.sq = max(-0.34, min(0.34, this.sq + this.vsq * dt));
    let hop = 0, inc = 0, lado = 0, brL = 0.1, brR = 0.1, temb = 0;
    if (s === 'espera') { const f = (t * 0.55 + this.i * 0.37) % 1; hop = 0; lado = sin(t * 1.7 + this.i) * 0.05; brL = 0.15 + 0.12 * sin(t * 2.1); brR = 0.15 + 0.12 * sin(t * 2.1 + 1); this.bocaD = 0.16 + 0.1 * abs(sin(t * 1.3)) * (f > 0.6 ? 1.6 : 1); this.cejaD = 0.5; }
    else if (s === 'habla') { this.bocaD = 0.25 + 0.6 * abs(sin(t * 8.7) * sin(t * 5.1)); lado = sin(t * 3.1) * 0.07; brL = 0.5 + 0.4 * sin(t * 4.3); brR = 0.5 + 0.4 * sin(t * 3.7 + 1); }
    else if (s === 'hambre') { const k = abs(sin(t * 5.2)); hop = k * 0.16; if (k < 0.12 && !this._p) { this._p = 1; this.golpe(1.6); } else if (k > 0.3) this._p = 0; this.bocaD = 1; brL = brR = 0.9 + 0.5 * sin(t * 10.4); this.cejaD = -0.15; }
    else if (s === 'mastica') { this.bocaD = 0.12 + 0.42 * max(0, sin(t * 15)); this.golpe(sin(t * 15) * 0.5); lado = sin(t * 7.5) * 0.05; this.cejaD = 0; brL = brR = 0.3; }
    else if (s === 'puaj') { const k = min(1, this.te / 0.3); inc = -0.22 * sin(k * PI) + (this.te < 0.7 ? 0.1 : 0); this.bocaD = this.te < 0.55 ? 1 : 0.2; this.cejaD = 0.85; temb = this.te < 0.5 ? 1 : 0; brL = brR = 1.1; if (this.te > 1.1) this.pon('espera'); }
    else if (s === 'libre') { const k = min(1, this.te / 1.3); this.paint = max(this.paint, k); o('gris', 0, 3); if (this.te > 0.7) o('flor', 1, 3.4); this.feliz = this.te > 0.25 ? 1 : 0; this.cejaD = 0; hop = this.te < 2.6 ? abs(sin(this.te * 6.2)) * 0.3 * max(0, 1 - this.te / 2.6) : 0; lado = sin(t * 2.4) * 0.05; brL = brR = this.te < 2.4 ? 1.6 + 0.4 * sin(t * 12) : 0.15 + 0.1 * sin(t * 2); this.bocaD = this.te < 1.6 ? 0.8 : 0.32; if (this.te < 0.9) this.gira = this.te / 0.9; else this.gira = 0; }
    o('boca', this.bocaD, 16); o('ceja', this.cejaD, 9); o('hop', hop, 30); o('tapa', s === 'libre' ? 1 : s === 'hambre' ? 0.35 : s === 'habla' ? 0.12 + 0.1 * abs(sin(t * 9)) : 0.03 + 0.03 * sin(t * 3), 10);
    // mirada
    let gx = 0, gy = 0; if (this.mira) { let a = Math.atan2(this.mira.x - this.pos.x, this.mira.z - this.pos.z) - this.rum; a = Math.atan2(sin(a), cos(a)); gx = max(-1, min(1, a)); gy = max(-0.8, min(0.8, (this.mira.z - this.pos.z) * -0.09)); if (this.giraCon) this.rum += max(-1, min(1, a)) * min(1, dt * 2.2); } o('mx', gx, 7); o('my', gy, 7); this.parp -= dt; let ab = 1; if (this.parp < 0.16) { ab = abs(this.parp / 0.08); if (this.parp < 0) { this.parp = 2 + Math.random() * 3; ab = 1; } }
    this.u.uCa.value.set(min(1, ab), this.feliz > 0.5 ? 1 : 0, this.ceja, s === 'hambre' ? 0.8 : 0); this.u.uCb.value.set(this.mx, this.my, 0, 0); this.u.uPt.value.set(this.paint, this.i % 3, this.gris, 0); const q = this.u.uToque.value; if (q.x + q.y + q.z > 0) q.multiplyScalar(max(0, 1 - dt * 6)); if (q.x + q.y + q.z < 0.02) q.set(0, 0, 0);
    // huesos
    const H = this.H, { by, bz, w, h } = this.q, sy = 1 - this.sq + sin(t * 2.2) * 0.012, sx = 1 / Math.sqrt(sy), x = this.pos.x + (temb ? sin(t * 60) * 0.03 : 0), y = this.pos.y + this.hop * e; this.mesh.visible = this.vis; if (!this.vis) return;
    E.set(inc, this.rum + this.gira * TAU, lado, 'YXZ'); H[0].compose(V1.set(x, y, this.pos.z), Q.setFromEuler(E), V2.set(e, e, e)); H[1].copy(H[0]).multiply(M4.makeScale(sx, sy, sx));
    const pi = (n, pa, px, py, pz, rx, ry, rz, a = 1, b = 1, c = 1) => { E.set(rx, ry, rz, 'YXZ'); M4.compose(V1.set(px, py, pz), Q.setFromEuler(E), V2.set(a, b, c)); H[n].multiplyMatrices(H[pa], M4).multiply(M4.makeTranslation(-px, -py, -pz)); };
    pi(2, 1, 0, 1.5 * h, -0.42 * w, -this.tapa * 1.9, 0, 0, s === 'libre' ? max(0.001, 1 - this.flor * 1.4) : 1, s === 'libre' ? max(0.001, 1 - this.flor * 1.4) : 1, s === 'libre' ? max(0.001, 1 - this.flor * 1.4) : 1); pi(3, 1, 0.45 * w, 1.1 * h, 0, 0, 0, brL); pi(4, 1, -0.45 * w, 1.1 * h, 0, 0, 0, -brR); const bo = max(0.1, this.boca); pi(5, 1, 0, by, bz, 0, 0, 0, 0.72 + 0.34 * min(1, bo), bo * 1.12 + 0.05, 1); pi(6, 0, 0.2 * w, 0.1, 0, this.hop > 0.05 ? 0.4 : 0, 0, 0); pi(7, 0, -0.2 * w, 0.1, 0, this.hop > 0.05 ? 0.4 : 0, 0, 0); const f = max(0.001, this.flor * (1 + 0.12 * sin(min(1, this.flor) * PI * 2))); pi(8, 1, 0, 1.3 * h, 0, 0, t * 0.0, sin(t * 1.4) * 0.05, f, f, f);
    // niebla que se escapa
    if (!this.libre && cam && (this.luzT -= dt) < 0) { this.luzT = 0.16 + Math.random() * 0.14; const a = Math.random() * TAU; this.M.par.pon({ x: x + cos(a) * 0.2 * e * w, y: y + 1.52 * e * h, z: this.pos.z + sin(a) * 0.2 * e * w, vx: cos(a) * 0.16, vy: 0.42 + Math.random() * 0.3, vz: sin(a) * 0.16, t: 2, s: 0.1 * e, s1: 0.34 * e, v: 1.3 + Math.random() * 0.8, c: '#8E93B4', a: 0.42, vr: 0.5 }); }
  }
}
