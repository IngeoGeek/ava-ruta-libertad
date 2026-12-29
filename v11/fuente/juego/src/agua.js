// Agua de río y de charco: cinta que sigue una línea o disco. Corre, hace espuma en las orillas y también pierde el color.
import * as T from 'three';
import { BASE, raw, lin } from './luz.js';
const { sin, cos, max, PI, hypot } = Math;
const VS = `uniform mat4 viewMatrix,projectionMatrix;uniform float uT;in vec3 position;in vec2 uv;out vec3 vW;out vec2 vU;void main(){vU=uv;vW=position;vW.y+=sin(uv.y*1.6-uT*2.2)*.012;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
const FS = BASE + `in vec3 vW;in vec2 vU;uniform vec3 uA1,uA2;uniform float uFl;void main(){float b=abs(vU.x-.5)*2.,y=vU.y-uT*uFl;float n=texture(uRui,vec2(vU.x*.55,y*.10)).g,m=texture(uRui,vec2(vU.x*1.1+.3,y*.23)).b,k=texture(uRui,vec2(vU.x*1.9,y*.31-uT*.05)).r;vec3 c=mix(uA2,uA1,smoothstep(.05,.95,b+(n-.5)*.5));float es=smoothstep(.60,.66,m*.62+n*.42)*(.35+.65*smoothstep(.2,.9,b));float or=smoothstep(.80,.92,b+(k-.5)*.22);c=mix(c,vec3(.93,.99,1.),max(es*.55,or*.88));float s=sombra(vW,vec3(0.,1.,0.));vec3 V=normalize(cameraPosition-vW),N=normalize(vec3((n-.5)*.9,1.,(m-.5)*.9));vec3 o=c*(uCieC*.95+uSolC*s*.78);vec3 h=normalize(V+uSolD);o+=uSolC*pow(max(dot(N,h),0.),70.)*.8*s;o+=mix(uMed,uCen,.4)*pow(1.-max(dot(N,V),0.),3.)*.5;if(uNoc>.01)for(int i=0;i<${5};i++){vec3 q=uLuz[i].xyz-vW;float l2=dot(q,q);o+=(c*.6+.2)*uLuzC*uLuz[i].w/(1.+l2*.3)*smoothstep(70.,20.,l2);}o=recuerdo(o,vida(vW.xz));sal=vec4(salida(bruma(o,vW)),1.);}`;
const mat = (o = {}) => raw(VS, FS, { uA1: { value: lin(o.c1 || '#7FE0DC') }, uA2: { value: lin(o.c2 || '#1F9CB4') }, uFl: { value: o.fl ?? 1.4 } }, { side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
const malla = (M, P, U, I, o) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(U), 2)); g.setIndex(I); g.computeBoundingSphere(); const m = new T.Mesh(g, mat(o)); m.renderOrder = 1; M.esc.add(m); M.obj.add(m); return m; };
const siega = (M, f) => { for (const i of M.islas) i.siega?.(f); };
// puntos [[x,z],…] en el mundo; ancho en metros (o función de 0 a 1)
export function rio(M, pts, ancho, o = {}) {
  const w = typeof ancho === 'function' ? ancho : () => ancho, C = new T.CatmullRomCurve3(pts.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'centripetal'), L = C.getLength(), n = Math.ceil(L / 0.35), k = 8, P = [], U = [], I = [];
  for (let i = 0; i <= n; i++) { const q = i / n, p = C.getPointAt(q), t = C.getTangentAt(q), r = w(q) / 2; for (let j = 0; j <= k; j++) { const s = (j / k - 0.5) * 2, x = p.x - t.z * s * r, z = p.z + t.x * s * r, h = M.altura(x, z), hc = M.altura(p.x, p.z); P.push(x, max(h, hc) > -20 ? max(h > -20 ? h : hc, hc - 0.05) + 0.035 : (o.y ?? 0), z); U.push(j / k, q * L); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = a + k + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const m = malla(M, P, U, I, o); m.curva = C; m.largo = L; const S = [], ns = Math.ceil(L / 0.4); for (let i = 0; i <= ns; i++) { const p = C.getPointAt(i / ns); S.push([p.x, p.z, (w(i / ns) / 2 + 0.02) ** 2]); } siega(M, (x, z) => S.some(([a, b, r]) => (x - a) ** 2 + (z - b) ** 2 < r)); return m;
}
export function charco(M, x, z, rx, rz, o = {}) {
  const P = [], U = [], I = [], n = 48, k = 7; for (let j = 0; j <= k; j++) for (let i = 0; i <= n; i++) { const a = (i / n) * PI * 2, r = (j / k) * (1 + 0.05 * sin(a * 3 + 1) + 0.04 * sin(a * 5)), X = x + cos(a) * r * rx, Z = z + sin(a) * r * rz, h = M.altura(X, Z); P.push(X, (h > -20 ? h : M.altura(x, z)) + 0.035, Z); U.push(0.5 + 0.5 * (j / k), X * 0.7 + Z); }
  siega(M, (X, Z) => ((X - x) / rx) ** 2 + ((Z - z) / rz) ** 2 < 1.02);
  for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, b = a + n + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } return malla(M, P, U, I, { fl: 0.35, ...o });
}
export { hypot };
