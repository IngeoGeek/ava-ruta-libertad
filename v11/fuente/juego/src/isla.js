// Islas flotantes: suelo, roca, pasto y flores a partir de una silueta y unas pocas medidas.
import * as T from 'three';
import { U, BASE, VIEN, raw, lin } from './luz.js';
import { azar } from './malla.js';

const TAU = Math.PI * 2;
export const TEMAS = {
  costa: { pa: '#418F35', pb: '#78B23F', p1: '#B4D857', p2: '#62B03C', ti: '#D9AE72', tj: '#BE8D55', pi: '#CDB78F', ro: '#B08058', rs: '#6F4C40', fl: ['#FFF6D8', '#FF8F9E', '#FFD23F'] },
  ciudad: { pa: '#40893A', pb: '#75AC42', p1: '#AFD25A', p2: '#5CA840', ti: '#CB9763', tj: '#AF774B', pi: '#C9AF87', ro: '#A8755A', rs: '#694650', fl: ['#FFFFFF', '#FF6F61', '#FFC93C'] },
  muralla: { pa: '#5A8F36', pb: '#97B346', p1: '#CDD45C', p2: '#7DAE42', ti: '#DDB57C', tj: '#C2935A', pi: '#C8AD80', ro: '#B78B62', rs: '#785449', fl: ['#FFE27A', '#FF9F5A', '#FFFFFF'] },
  llano: { pa: '#6C9234', pb: '#ADB043', p1: '#DDD05C', p2: '#93B244', ti: '#C6935A', tj: '#A97745', pi: '#B9A57C', ro: '#A67D55', rs: '#664A3D', fl: ['#FFD23F', '#FFFFFF', '#FF9F5A'] },
  paramo: { pa: '#5A7D49', pb: '#8E9A58', p1: '#C4B974', p2: '#7B985B', ti: '#97795A', tj: '#7B6248', pi: '#A7ABA4', ro: '#7F8589', rs: '#4D5562', fl: ['#F7E27E', '#E8DDF7', '#FFFFFF'] },
  selva: { pa: '#2E7A37', pb: '#62A53E', p1: '#96CB4C', p2: '#48993C', ti: '#C79C70', tj: '#AD8259', pi: '#B9A17A', ro: '#96694C', rs: '#583F3A', fl: ['#FF7A59', '#FFD23F', '#F58FD0'] },
  noche: { pa: '#3F8152', pb: '#74A65C', p1: '#A0C86E', p2: '#5A9C5E', ti: '#BC936B', tj: '#9C7451', pi: '#B8AFA4', ro: '#8A6E76', rs: '#4E4460', fl: ['#FFFFFF', '#FFE27A', '#C9B4FF'] },
};

// ---- pasto: una mata son cinco hojas; la tarjeta de video repite miles
let mata = null, flor = null;
function hazMata() {
  const p = [], t = [], ix = [], r = azar(5); for (let b = 0; b < 6; b++) {
    const a = (b / 6) * TAU + r() * 0.7, d = 0.03 + r() * 0.11, ox = Math.cos(a) * d, oz = Math.sin(a) * d, f = a + (r() - 0.5) * 1.4, lx = Math.cos(f), lz = Math.sin(f), h = 0.62 + r() * 0.48, c = 0.12 + r() * 0.26, w = 0.05 + r() * 0.022, i0 = p.length / 3;
    for (const [q, k] of [[0, 1], [0.45, 0.86], [1, 0]]) for (const s of k ? [-1, 1] : [0]) { p.push(ox + lx * c * q * q - lz * s * w * k * 0.5, h * q, oz + lz * c * q * q + lx * s * w * k * 0.5); t.push(q); }
    ix.push(i0, i0 + 1, i0 + 2, i0 + 1, i0 + 3, i0 + 2, i0 + 2, i0 + 3, i0 + 4);
  } return { p: new T.BufferAttribute(new Float32Array(p), 3), t: new T.BufferAttribute(new Float32Array(t), 1), ix: new T.BufferAttribute(new Uint16Array(ix), 1) };
}
function hazFlor() {
  const p = [], t = [], ix = [], v = (x, y, z, k) => { p.push(x, y, z); t.push(k); return t.length - 1; };
  const a = v(-0.012, 0, 0, 0), b = v(0.012, 0, 0, 0), c = v(0, 0.9, 0, 0.4); ix.push(a, b, c); const o = v(0, 0.92, 0, 2); const R = []; for (let i = 0; i < 10; i++) { const an = (i / 10) * TAU, r = i % 2 ? 0.062 : 0.088; R.push(v(Math.cos(an) * r, 0.93 + (i % 2 ? 0 : 0.03), Math.sin(an) * r, 1)); } for (let i = 0; i < 10; i++) ix.push(o, R[(i + 1) % 10], R[i]);
  return { p: new T.BufferAttribute(new Float32Array(p), 3), t: new T.BufferAttribute(new Float32Array(t), 1), ix: new T.BufferAttribute(new Uint16Array(ix), 1) };
}
const COLP = `vec3 colPasto(vec2 p){float a=textureLod(uRui,p*.031,0.).g,b=textureLod(uRui,p*.19,0.).b;return mix(uPa,uPb,smoothstep(.36,.66,a*.72+b*.28));}\n`;
const VPASTO = `uniform mat4 viewMatrix,projectionMatrix;uniform vec3 uHe,uPa,uPb,uP1,uP2;in vec3 position;in float aT;in vec4 iP,iD;out vec3 vC,vW;out vec2 vV;` + BASE + VIEN.replace('uniform vec4 uVie;uniform float uT;', 'uniform vec4 uVie;') + COLP;
const matPasto = (ex) => raw(VPASTO + `void main(){float al=.24+iD.x*.34;float L=length(iP.xyz-cameraPosition);al*=smoothstep(62.,46.,L);float c=cos(iP.w),s=sin(iP.w);vec3 p=position*vec3(.75+iD.x*.6,1.,.75+iD.x*.6);p.y*=al;p.xz=mat2(c,-s,s,c)*p.xz;vec3 w=iP.xyz+p;float k=aT*aT;w+=viento(w,k*al*.42);
  vec2 q=w.xz-uHe.xz;float dq=length(q)+.001,em=smoothstep(1.,.2,dq)*smoothstep(1.,.1,abs(iP.y-uHe.y));w.xz+=q/dq*em*.36*aT;w.y-=em*al*.55*aT;
  float ca=(iD.w-.5)*2.;w.xz+=normalize(iP.xz-uIs.xy)*max(ca,0.)*k*.4;w.y-=max(ca,0.)*k*.34;
  vec3 b=colPasto(iP.xz),t=mix(uP2,uP1,clamp(iD.y*1.2-.1+(textureLod(uRui,iP.xz*.031,0.).g-.5)*1.3,0.,1.));vec3 co=mix(b*.60,mix(b*1.05,t,.78),smoothstep(0.,.95,aT));float so=sombra(iP.xyz+vec3(0.,.12,0.),vec3(0.,1.,0.));
  vec3 V=normalize(cameraPosition-w);float tr=pow(max(dot(-V,uSolD),0.),2.);vec3 am=mix(uSueC,uCieC,.82);vec3 o=co*(am*(.62+.38*aT)+uSolC*so*(.72+.16*aT))+co*uSolC*so*tr*aT*vec3(.8,1.,.3)*.9;
  if(uNoc>.01)for(int i=0;i<5;i++){vec3 q3=uLuz[i].xyz-w;float l2=dot(q3,q3);o+=co*uLuzC*uLuz[i].w/(1.+l2*.22)*.7*smoothstep(90.,30.,l2);}
  vV=vida(iP.xz);vC=recuerdo(o,vV);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`.replace('void main', 'uniform vec4 uIs;void main'),
  BASE + 'in vec3 vC,vW;in vec2 vV;void main(){sal=vec4(salida(bruma(vC,vW)),1.);}', ex, { side: T.DoubleSide });
const matFlor = (ex) => raw(VPASTO + `uniform vec3 uF[3];void main(){float al=.34+iD.x*.3;float L=length(iP.xyz-cameraPosition);float g=smoothstep(56.,42.,L);float c=cos(iP.w),s=sin(iP.w);vec3 p=position*(.9+iD.x*.7)*g;p.y=position.y*al*g;p.xz=mat2(c,-s,s,c)*p.xz;vec3 w=iP.xyz+p;w+=viento(w,min(aT,1.)*al*.36);vec2 q=w.xz-uHe.xz;float dq=length(q)+.001,em=smoothstep(.9,.2,dq)*smoothstep(1.,.1,abs(iP.y-uHe.y));w.xz+=q/dq*em*.3*min(aT,1.);w.y-=em*al*.5*min(aT,1.);
  vec3 f=uF[int(iD.y*2.99)];vec3 co=aT<.5?uPa*.8:aT>1.5?vec3(1.,.72,.18)*mix(1.,.5,step(.9,f.r*f.g*f.b*1.4)*.0):f;float so=sombra(iP.xyz+vec3(0.,.2,0.),vec3(0.,1.,0.));vec3 o=co*(mix(uSueC,uCieC,.85)+uSolC*so*.8);if(uNoc>.01)for(int i=0;i<5;i++){vec3 q3=uLuz[i].xyz-w;float l2=dot(q3,q3);o+=co*uLuzC*uLuz[i].w/(1.+l2*.22)*.7*smoothstep(90.,30.,l2);}vV=vida(iP.xz);vC=recuerdo(o,vV);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  BASE + 'in vec3 vC,vW;in vec2 vV;void main(){sal=vec4(salida(bruma(vC,vW)),1.);}', ex, { side: T.DoubleSide });

const matSuelo = (ex) => raw(`uniform mat4 viewMatrix,projectionMatrix;in vec3 position,normal;out vec3 vW,vN;void main(){vW=position;vN=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  `uniform vec3 uPa,uPb,uTi,uTj,uPi;uniform vec4 uIs,uPl[3];uniform sampler2D uMas;` + BASE + COLP + `in vec3 vW,vN;float hz(float n){return fract(sin(n*12.9898)*43758.5453);}
  vec4 losa(vec2 p,float e){float d=length(p);vec3 c;float b;if(e<1.5){float k=floor(d/.92),n=max(5.,floor(6.2832*(k+.5)*.92/1.02));float a=atan(p.y,p.x)/6.2832+.5+k*.137,u=a*n;vec2 f=vec2(fract(u),fract(d/.92));float id=floor(u)+k*57.;b=min(min(f.x,1.-f.x)*6.2832*max(d,.3)/n,min(f.y,1.-f.y)*.92);float r=hz(id);c=uPi*(.84+.26*r)*mix(vec3(1.),vec3(1.06,.98,.92),hz(id+3.));if(k>2.5&&k<3.5)c*=vec3(.93,.80,.70);}
  else if(e<2.5){float k=floor(p.x/.46);vec2 f=vec2(fract(p.x/.46),fract(p.y/2.6+hz(k)*.9));b=min(min(f.x,1.-f.x)*.46,min(f.y,1.-f.y)*2.6);c=mix(vec3(.50,.27,.12),vec3(.66,.40,.20),hz(k+floor(p.y/2.6+hz(k)*.9)*7.));c*=.85+.3*texture(uRui,vec2(p.x*.9,p.y*.07)).r;}
  else if(e<3.5){vec2 g=p/vec2(.62,.31);float k=floor(g.y);g.x+=mod(k,2.)*.5;vec2 f=fract(g);b=min(min(f.x,1.-f.x)*.62,min(f.y,1.-f.y)*.31);c=mix(vec3(.52,.18,.10),vec3(.70,.30,.17),hz(floor(g.x)+k*31.));}
  else{b=1.;c=mix(uTi,uTj,texture(uRui,p*.12).g)*(.9+.2*texture(uRui,p*.7).r);}
  float j=smoothstep(.022,.06,b);c=mix(c*.34,c*(1.+.10*smoothstep(.16,.06,b)),j);c*=.9+.2*texture(uRui,p*.33).r;return vec4(c,j);}
  void main(){vec3 N=normalize(vN);vec2 q=(vW.xz-uIs.xy)*uIs.z+.5;vec4 m=texture(uMas,q);float n2=texture(uRui,vW.xz*.21).b,n3=texture(uRui,vW.xz*.83).r,n4=texture(uRui,vW.xz*.09).g;vec3 c=colPasto(vW.xz)*(.72+.34*n3);
  float k=smoothstep(.40,.60,m.r+(n2-.5)*.34);vec3 t=mix(uTi,uTj,smoothstep(.3,.7,n4))*(.84+.3*n3);t=mix(t,t*vec3(1.16,1.13,1.08),step(.93,texture(uRui,vW.xz*.37).a));c=mix(c,t,k);c*=mix(1.,.80,smoothstep(.0,.5,k)*smoothstep(1.,.5,k));
  float ao=1.-m.b*.62;for(int i=0;i<3;i++){if(uPl[i].z<=0.)continue;vec2 p=vW.xz-uPl[i].xy;float d=length(p)+(n2-.5)*.28;float a=smoothstep(.06,-.06,d-uPl[i].z);if(a>0.){vec4 l=losa(p,uPl[i].w);vec3 e=mix(l.rgb,l.rgb*.62+uPa*.22,smoothstep(.55,.78,n4)*(1.-l.a*.75));c=mix(c,e,a);}ao*=1.-.24*smoothstep(.5,0.,abs(d-uPl[i].z-.12));}
  float s=sombra(vW,N);vec3 o=luz(c,N,vW,ao,0.,s);sal=vec4(salida(bruma(recuerdo(o,vida(vW.xz)),vW)),1.);}`, ex);
const matRoca = (ex) => raw(`uniform mat4 viewMatrix,projectionMatrix;in vec3 position;out vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  `uniform vec3 uRo,uRs,uPa;uniform vec4 uIs;` + BASE + `in vec3 vW;void main(){vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));float y=uIs.w-vW.y;float n=texture(uRui,vec2(vW.x+vW.z,vW.y)*.085).g,n2=texture(uRui,vec2(vW.x-vW.z,vW.y*2.2)*.21).b;vec3 c=mix(uRo,uRs,smoothstep(.0,8.,y+(n-.5)*5.));c*=.78+.4*n2;c=mix(c,c*vec3(1.25,1.12,.95),smoothstep(.54,.60,fract(y*.33+n*1.3)));c=mix(c,uPa*.75,smoothstep(1.5,.25,y+(n2-.5)*2.6));float ao=mix(.42,1.,smoothstep(-.4,1.6,y))*mix(1.,.7,smoothstep(2.,9.,y));float s=1.;vec3 o=luz(c,N,vW,ao,0.,s*smoothstep(-.1,.5,N.y+.35+.3*dot(N,uSolD)));sal=vec4(salida(bruma(recuerdo(o,vida(vW.xz)),vW)),1.);}`, ex);

export class Isla {
  // d: { id, x, z, y, rx, rz, n, rot, ru, s, prof, tema, caminos, plazas:[[x,z,r,estilo]], bultos:[[x,z,r,h]], sombras:[[x,z,r]], pasto, flores }
  constructor(M, d) {
    Object.assign(this, { M, d, id: d.id, x: d.x, z: d.z, y: d.y || 0, rx: d.rx || 12, rz: d.rz || d.rx || 12, n: d.n || 2.5, rot: (d.rot || 0) * Math.PI / 180, ru: d.ru ?? 0.07, s: d.s || 1, prof: d.prof || 11 });
    const r = azar(this.s * 97 + 13); this.fa = Array.from({ length: 5 }, (_, i) => [i + 2 + (r() * 2 | 0), r() * TAU, (0.55 + r() * 0.6) / (1 + i * 0.75)]); this.R = Math.max(this.rx, this.rz) * (1 + this.ru * 2.1) + 1.4; this.t = TEMAS[d.tema || 'costa']; this.plazas = d.plazas || []; this.ob = []; this.g = new T.Group(); this.g.matrixAutoUpdate = false; M.esc.add(this.g);
    this.vis = new T.Sphere(new T.Vector3(this.x, this.y - 3, this.z), this.R + 5);
  }
  rad(a) { const b = a - this.rot, c = Math.abs(Math.cos(b)) / this.rx, s = Math.abs(Math.sin(b)) / this.rz; let k = 0; for (const [f, p, q] of this.fa) k += Math.sin(a * f + p) * q; return (c ** this.n + s ** this.n) ** (-1 / this.n) * (1 + this.ru * k * 0.6); }
  // altura del suelo en un punto del mundo, o null si está fuera
  alt(x, z, m = 0.12) { const X = x - this.x, Z = z - this.z, d = Math.hypot(X, Z); if (d > this.rad(Math.atan2(Z, X)) - m) return null; return this.y + this._b(X, Z); }
  _b(X, Z) { let h = 0; for (const [bx, bz, br, bh] of this.d.bultos || []) { const q = Math.hypot(X - bx, Z - bz) / br; if (q < 1) { const k = 1 - q * q; h += bh * k * k; } } return h + (this.M.ruido.en((X + this.x) * 0.021, (Z + this.z) * 0.021) - 0.5) * (this.d.onda ?? 0.5) * this._llano(X, Z); }
  _llano(X, Z) { let k = 1; for (const [px, pz, pr] of this.plazas) { const q = Math.hypot(X - px, Z - pz); k = Math.min(k, Math.max(0, Math.min(1, (q - pr) / 3))); } return k; }
  borde(x, z) { const X = x - this.x, Z = z - this.z; return this.rad(Math.atan2(Z, X)) - Math.hypot(X, Z); }
  levanta() {
    const { g, x: cx, z: cz, y, R, t, d } = this, NA = 84, NR = 13, rnd = azar(this.s * 31 + 7);
    // máscara: rojo camino, azul sombra de contacto
    const px = 256, cv = document.createElement('canvas'); cv.width = cv.height = px; const c = cv.getContext('2d', { willReadFrequently: true }), k = px / (2 * R), X = (v) => (v + R) * k; c.fillStyle = '#000'; c.fillRect(0, 0, px, px); c.globalCompositeOperation = 'lighter'; c.lineCap = c.lineJoin = 'round';
    for (const [pts, w = 1.7] of d.caminos || []) for (let q = 0; q < 6; q++) { c.strokeStyle = 'rgba(255,0,0,.19)'; c.lineWidth = w * k * (1.36 - q * 0.14); c.beginPath(); pts.forEach(([a, b], i) => { if (!i) c.moveTo(X(a), X(b)); else { const [p, r] = pts[i - 1], n = pts[i + 1]; if (n) c.quadraticCurveTo(X(a), X(b), X((a + n[0]) / 2), X((b + n[1]) / 2)); else c.lineTo(X(a), X(b)); void p; void r; } }); c.stroke(); }
    for (const [a, b, r, f = 0.9] of [...(d.sombras || []), ...this.ob]) { const q = c.createRadialGradient(X(a), X(b), 0, X(a), X(b), r * 1.55 * k); q.addColorStop(0, `rgba(0,0,255,${f})`); q.addColorStop(0.55, `rgba(0,0,255,${f * 0.72})`); q.addColorStop(1, 'rgba(0,0,255,0)'); c.fillStyle = q; c.fillRect(0, 0, px, px); }
    const id = c.getImageData(0, 0, px, px).data, mas = (a, b, ch) => id[((Math.max(0, Math.min(px - 1, X(b) | 0))) * px + Math.max(0, Math.min(px - 1, X(a) | 0))) * 4 + ch] / 255; this.mas = mas;
    const tx = new T.CanvasTexture(cv); tx.flipY = false; tx.colorSpace = T.NoColorSpace; tx.generateMipmaps = true; tx.minFilter = T.LinearMipmapLinearFilter; this.tx = tx;
    const pl = [0, 1, 2].map((i) => { const p = this.plazas[i]; return p ? new T.Vector4(cx + p[0], cz + p[1], p[2], p[3] || 1) : new T.Vector4(); });
    const col = (h) => ({ value: lin(h) }), ex = { uPa: col(t.pa), uPb: col(t.pb), uP1: col(t.p1), uP2: col(t.p2), uTi: col(t.ti), uTj: col(t.tj), uPi: col(t.pi), uRo: col(t.ro), uRs: col(t.rs), uMas: { value: tx }, uIs: { value: new T.Vector4(cx, cz, 1 / (2 * R), y) }, uPl: { value: pl }, uF: { value: t.fl.map((h) => lin(h, 1.05)) } };
    // suelo
    const P = [cx, y + this._b(0, 0), cz], I = [], ra = Array.from({ length: NA }, (_, i) => this.rad((i / NA) * TAU));
    for (let j = 1; j <= NR + 2; j++) for (let i = 0; i < NA; i++) { const a = (i / NA) * TAU, q = j <= NR ? j / NR : 1, e = j - NR, r = ra[i] * q + (e === 1 ? 0.16 : e === 2 ? 0.2 : 0), lx = Math.cos(a) * r, lz = Math.sin(a) * r; P.push(cx + lx, y + this._b(lx, lz) - (e === 1 ? 0.12 : e === 2 ? 0.42 : j === NR ? 0.02 : 0), cz + lz); }
    for (let i = 0; i < NA; i++) I.push(0, 1 + ((i + 1) % NA), 1 + i); for (let j = 0; j < NR + 1; j++) for (let i = 0; i < NA; i++) { const a = 1 + j * NA + i, b = 1 + j * NA + ((i + 1) % NA), e = a + NA, f = b + NA; I.push(a, b, e, b, f, e); }
    const gs = new T.BufferGeometry(); gs.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); gs.setIndex(I); gs.computeVertexNormals(); const ms = new T.Mesh(gs, matSuelo(ex)); g.add(ms);
    // roca
    const Q = [], J = [], NV = 9, fr = Array.from({ length: 4 }, () => [2 + (rnd() * 5 | 0), rnd() * TAU, rnd()]), pf = [1.012, 0.965, 0.93, 0.83, 0.72, 0.57, 0.42, 0.27, 0.13, 0];
    for (let j = 0; j <= NV; j++) for (let i = 0; i < NA; i++) { const a = (i / NA) * TAU, q = j / NV; let n = 0; for (const [f, p, w] of fr) n += Math.sin(a * f + p + q * 3) * (0.4 + 0.6 * w); const pi = 1 + (j && j < NV ? (rnd() - 0.5) * 0.17 + n * 0.055 * q : 0), r = ra[i] * pf[j] * pi, lx = Math.cos(a) * r, lz = Math.sin(a) * r, h = j === 0 ? y + this._b(Math.cos(a) * ra[i], Math.sin(a) * ra[i]) - 0.3 : y - this.prof * (q ** 1.12) * (0.86 + 0.16 * n * q + rnd() * 0.12) - 0.35; Q.push(cx + lx + (j > 5 ? fr[0][2] * (q - 0.5) * 2 : 0), h, cz + lz); }
    for (let j = 0; j < NV; j++) for (let i = 0; i < NA; i++) { const a = j * NA + i, b = j * NA + ((i + 1) % NA), e = a + NA, f = b + NA; if ((i + j) % 2) J.push(a, b, e, b, f, e); else J.push(a, b, f, a, f, e); }
    const gr = new T.BufferGeometry(); gr.setAttribute('position', new T.BufferAttribute(new Float32Array(Q), 3)); gr.setIndex(J); gr.computeBoundingSphere(); g.add(new T.Mesh(gr, matRoca(ex)));
    // sombra que la isla da a lo que está debajo no hace falta: solo se dibuja lo de arriba
    this._pasto(ex, rnd); this.mats = ex; for (const m of g.children) m.matrixAutoUpdate = false; return this;
  }
  _pasto(ex, rnd) {
    const { R, x: cx, z: cz, d } = this, dens = d.pasto ?? 13; if (!mata) { mata = hazMata(); flor = hazFlor(); } const P = [], D = [], FP = [], FD = [], n = Math.floor(4 * R * R * dens), libre = (X, Z, m = 0) => this.plazas.every(([a, b, r]) => (X - a) ** 2 + (Z - b) ** 2 > (r + m) ** 2);
    for (let i = 0; i < n; i++) {
      const X = (rnd() * 2 - 1) * R, Z = (rnd() * 2 - 1) * R, a = Math.atan2(Z, X), e = this.rad(a) - Math.hypot(X, Z), u = rnd(); if (e < 0.02) continue; const c = this.mas(X, Z, 0); if (c > 0.3 + u * 0.3) continue; if (!libre(X, Z, 0.08)) continue; if (this.mas(X, Z, 2) > 0.86) continue;
      const h = this.y + this._b(X, Z), m = this.M.ruido.en((X + cx) * 0.05, (Z + cz) * 0.05), al = Math.max(0.16, Math.min(1, 0.36 + (m - 0.5) * 1.7 + rnd() * 0.42)) * (e < 0.6 ? 0.75 : 1) * (c > 0.12 ? 0.55 : 1);
      if (rnd() < 0.045 * (d.flores ?? 1) * (m > 0.5 ? 2 : 0.5) && e > 0.4) { FP.push(cx + X, h, cz + Z, rnd() * TAU); FD.push(rnd() * 255, rnd() * 255, 0, 0); } P.push(cx + X, h - 0.015, cz + Z, rnd() * TAU); D.push(al * 255, rnd() * 255, 0, 127);
    }
    for (let i = 0, k = Math.floor(R * 26); i < k; i++) { const a = rnd() * TAU, r = this.rad(a) + 0.02 + rnd() * 0.12, X = Math.cos(a) * r, Z = Math.sin(a) * r; if (this.mas(X, Z, 0) > 0.4) continue; P.push(cx + X, this.y + this._b(X, Z) - 0.1 - rnd() * 0.12, cz + Z, rnd() * TAU); D.push((0.35 + rnd() * 0.5) * 255, rnd() * 255, 0, 200 + rnd() * 55); }
    // orden al azar: dibujar menos matas deja el pasto parejo
    const N = P.length / 4, or = Array.from({ length: N }, (_, i) => i); for (let i = N - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [or[i], or[j]] = [or[j], or[i]]; } const A = new Float32Array(N * 4), B = new Uint8Array(N * 4); or.forEach((o, i) => { for (let q = 0; q < 4; q++) { A[i * 4 + q] = P[o * 4 + q]; B[i * 4 + q] = D[o * 4 + q]; } });
    const hace = (base, A1, B1, mat) => { const ge = new T.InstancedBufferGeometry(); ge.setAttribute('position', base.p); ge.setAttribute('aT', base.t); ge.setIndex(base.ix); ge.setAttribute('iP', new T.InstancedBufferAttribute(A1, 4)); ge.setAttribute('iD', new T.InstancedBufferAttribute(B1, 4, true)); ge.instanceCount = A1.length / 4; ge.boundingSphere = new T.Sphere(new T.Vector3(cx, this.y, cz), R + 1); const m = new T.Mesh(ge, mat); this.g.add(m); return m; };
    this.pasto = hace(mata, A, B, matPasto(ex)); this.nPasto = N; if (FP.length) this.flores = hace(flor, new Float32Array(FP), new Uint8Array(FD), matFlor(ex)); this.calidad(this.M.cal?.pasto ?? 1);
  }
  // corta el pasto y las flores que queden dentro de algo (un río, un charco)
  siega(dentro) { for (const [m, k0] of [[this.pasto, 1], [this.flores, 0]]) { if (!m) continue; const g = m.geometry, a = g.attributes.iP, b = g.attributes.iD, A = a.array, B = b.array, N = A.length / 4; let k = 0; const tope = k0 ? this.nPasto : g.instanceCount; for (let i = 0; i < tope; i++) { if (dentro(A[i * 4], A[i * 4 + 2])) continue; if (k !== i) for (let q = 0; q < 4; q++) { A[k * 4 + q] = A[i * 4 + q]; B[k * 4 + q] = B[i * 4 + q]; } k++; } if (k === N) continue; a.needsUpdate = b.needsUpdate = true; if (k0) this.nPasto = k; else g.instanceCount = k; } this.calidad(this.M.cal?.pasto ?? 1); }
  calidad(q) { if (this.pasto) this.pasto.geometry.instanceCount = Math.floor(this.nPasto * q); }
  quita() { this.M.esc.remove(this.g); this.g.traverse((o) => { if (o.isMesh) { if (o !== this.pasto && o !== this.flores) o.geometry.dispose(); o.material.dispose(); } }); this.tx?.dispose(); }
}
