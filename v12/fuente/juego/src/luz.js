// Biblioteca de luz: colores, sombra, bruma y la frontera del Olvido (detrás de ella todo pierde el color). La usan todos los materiales.
import * as T from 'three';
export const lin = (h, k = 1) => { const c = new T.Color(typeof h === 'string' && h[0] !== '#' ? '#' + h : h); return new T.Vector3(c.r * k, c.g * k, c.b * k); };   // sRGB a lineal
export const NL = 5;
const v4 = (a = 0, b = 0, c = 0, d = 0) => new T.Vector4(a, b, c, d), v3 = (a = 0, b = 0, c = 0) => new T.Vector3(a, b, c);
export const U = {
  uT: { value: 0 }, uSolD: { value: v3(0.42, 0.78, 0.46).normalize() }, uSolC: { value: lin('#FFF1D6', 2.5) }, uCieC: { value: lin('#A9D8F2', 0.95) }, uSueC: { value: lin('#C9A877', 0.55) },
  uBruC: { value: lin('#CDE9F2') }, uBruS: { value: lin('#FFF0D2') }, uBru: { value: v4(0.0095, -2.2, 9, 0.92) }, uCen: { value: lin('#3E9BD6') }, uMed: { value: lin('#86CDEB') }, uHor: { value: lin('#DDF2F4') }, uNubC: { value: lin('#FFFFFF') }, uNubS: { value: lin('#A9BEDD') },
  uSomT: { value: null }, uSomM: { value: new T.Matrix4() }, uSomK: { value: v4(1 / 1024, 0.86, 0.05, 0) },
  uOlv: { value: v4(1e5, 6, 0, 0) }, uCor: { value: v4(0, -99, 1e5, 0) }, uExp: { value: 0.92 }, uSat: { value: 1.12 }, uNoc: { value: 0 }, uRui: { value: null }, uHe: { value: v3(0, -99, 0) }, uVie: { value: v4(0.8, 0.45, 1, 0) },
  uLuz: { value: Array.from({ length: NL }, () => v4()) }, uLuzC: { value: lin('#FFB45E', 2.2) },
};
export const PREC = 'precision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;\n';
export const BASE = `uniform vec3 cameraPosition,uSolD,uSolC,uCieC,uSueC,uBruC,uBruS,uCen,uMed,uHor,uNubC,uNubS,uLuzC;uniform vec4 uBru,uSomK,uOlv,uCor,uLuz[${NL}];uniform sampler2DShadow uSomT;uniform sampler2D uRui;uniform mat4 uSomM;uniform float uExp,uSat,uT,uNoc;
float sombra(vec3 w,vec3 N){vec3 q=(uSomM*vec4(w+N*uSomK.z,1.)).xyz;vec2 e=abs(q.xy-.5);float f=1.-smoothstep(.4,.5,max(e.x,e.y));if(f<=0.||q.z>=1.)return 1.;float t=uSomK.x*1.1;float s=texture(uSomT,vec3(q.xy+vec2(-t,-t*.4),q.z))+texture(uSomT,vec3(q.xy+vec2(t*.4,-t),q.z))+texture(uSomT,vec3(q.xy+vec2(t,t*.4),q.z))+texture(uSomT,vec3(q.xy+vec2(-t*.4,t),q.z));return mix(1.,s*.25,f*uSomK.y);}
vec3 olvido(vec3 c,vec3 w){float k=smoothstep(uOlv.x-uOlv.y,uOlv.x+uOlv.y,w.z);if(k<=0.)return c;float g=dot(c,vec3(.32,.56,.12));return mix(c,vec3(g)*vec3(.80,.80,1.02)+vec3(.04,.036,.075),k*.92);}
// lo que queda entre la cámara y quien corre se vuelve transparente a puntitos
bool corte(vec3 w){float k=smoothstep(uCor.z+.7,uCor.z+2.4,w.z)*smoothstep(uCor.y+1.75,uCor.y+2.5,w.y);return k>fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}
vec3 bruma(vec3 c,vec3 w){vec3 d=w-cameraPosition;float L=length(d);d/=L;float f=(1.-exp(-pow(L*uBru.x,2.5)))*uBru.w;f=max(f,smoothstep(uBru.y,uBru.y-uBru.z,w.y));float s=pow(max(dot(d,uSolD),0.),4.);return mix(c,mix(uBruC,uBruS,s),f);}
vec3 salida(vec3 c){c*=uExp;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));float l=dot(c,vec3(.3,.58,.12));return clamp(mix(vec3(l),c,uSat),0.,1.);}
vec3 luz(vec3 c,vec3 N,vec3 w,float ao,float piel,float s){vec3 V=normalize(cameraPosition-w);float nl=dot(N,uSolD),d=smoothstep(-.2,.62,nl)*s;vec3 am=mix(uSueC,uCieC,N.y*.5+.5)*ao;vec3 o=c*(am+uSolC*d);float te=smoothstep(0.,.3,d)*smoothstep(.8,.3,d);o+=c*uSolC*te*mix(vec3(.10,.035,.01),vec3(.19,.06,.025),piel);float r=pow(1.-max(dot(N,V),0.),3.);o+=(uCieC*.6+uSolC*.22*smoothstep(-.3,.6,nl)*s)*r*.5*mix(vec3(1.),c,.5)*ao;
if(uNoc>.01)for(int i=0;i<${NL};i++){vec3 q=uLuz[i].xyz-w;float a=uLuz[i].w;if(a<=0.)continue;float l2=dot(q,q);o+=c*uLuzC*a/(1.+l2*.22)*max(dot(N,q/sqrt(l2+.01))*.55+.45,0.)*smoothstep(90.,30.,l2);}return o;}
`;
export const raw = (vertexShader, fragmentShader, extra = {}, op = {}) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: { ...U, ...extra }, vertexShader: PREC + vertexShader, fragmentShader: PREC + 'out vec4 sal;\n' + fragmentShader, ...op });
export const VIEN = `uniform vec4 uVie;uniform float uT;vec3 viento(vec3 w,float k){float a=sin(uT*1.6*uVie.z+w.x*.42+w.z*.31)*.5+sin(uT*2.9*uVie.z+w.x*1.3-w.z*.9)*.22+.35;return vec3(uVie.x,-.12,uVie.y)*a*k;}\n`;

// ruido que se repite sin costuras
export function ruido() {
  const n = 256, d = new Uint8Array(n * n * 4), rnd = ((s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646)(77);
  const capa = (f) => { const g = new Float32Array(f * f).map(() => rnd()), o = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = (x / n) * f, v = (y / n) * f, i = u | 0, j = v | 0; let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const q = (p, r) => g[(r % f) * f + (p % f)]; o[y * n + x] = (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; } return o; };
  const L = { 4: capa(4), 8: capa(8), 16: capa(16), 32: capa(32), 64: capa(64), 128: capa(128) };
  for (let i = 0; i < n * n; i++) { d[i * 4] = 255 * (0.55 * L[128][i] + 0.45 * L[64][i]); d[i * 4 + 1] = 255 * (0.42 * L[4][i] + 0.28 * L[8][i] + 0.16 * L[16][i] + 0.09 * L[32][i] + 0.05 * L[64][i]); d[i * 4 + 2] = 255 * (0.6 * L[16][i] + 0.4 * L[32][i]); d[i * 4 + 3] = 255 * rnd(); }
  const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; U.uRui.value = t;
  return { t, en: (x, y, k = 1) => { const X = (((x % 1) + 1) % 1) * n, Y = (((y % 1) + 1) % 1) * n, i = X | 0, j = Y | 0, a = X - i, b = Y - j, q = (p, r) => d[(((r + n) % n) * n + ((p + n) % n)) * 4 + k] / 255; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; } };
}

// ---------------------------------------------------------------- material para todo lo que se arma con Malla
// tipos: 0 mate · 1 piel · 3 metal · 4 hoja · 5 brilla · 6 loza · gomas: 8 lisa · 9 rayas · 10 puntos · 11 cuadros · 12 escamas · 13 flechas
const VO = `uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;in vec4 aN,aC;\n#ifdef INST\nin mat4 instanceMatrix;\n#endif\n#ifdef TINI\nin vec4 iT;\n#endif\n` + VIEN;
const VM = `vec3 n0=aN.xyz/127.;mat4 M=modelMatrix;\n#ifdef INST\nM=M*instanceMatrix;\n#endif\nvec4 w=M*vec4(position,1.);if(aC.w>3.5&&aC.w<4.5)w.xyz+=viento(w.xyz,aN.w*.0032);\n`;
const PATRON = `float bor(float d){float a=fwidth(d)*.75+1e-4;return smoothstep(-a,a,d);}
vec3 goma(vec3 c,vec3 L,vec3 n,float t){if(t<8.5)return c;vec3 a=abs(n);vec2 p=a.y>.55?L.xz:a.x>a.z?L.zy:L.xy;vec3 k=mix(c,vec3(1.),.2);float s=0.;
if(t<9.5)s=bor(sin((p.x+p.y)*2.6));else if(t<10.5){vec2 q=p*.95;q.x+=step(1.,mod(floor(q.y),2.))*.5;s=bor(.235-length(fract(q)-.5));}else if(t<11.5){vec2 q=p*.62;s=bor(sin(q.x*3.1416)*sin(q.y*3.1416));k=mix(c,vec3(1.),.13);}
else if(t<12.5){vec2 q=p*vec2(.9,1.25);float f=step(1.,mod(floor(q.y),2.));q.x+=f*.5;vec2 e=fract(q)-vec2(.5,1.);s=bor(abs(length(e*vec2(1.,.8))-.44)-.055);s=1.-s;k=mix(c,vec3(1.),.4);}
else{vec2 q=vec2(p.x*.9,p.y*.9-uT*uFle*(t>13.5?-1.:1.));if(t>13.5)q.y=-q.y;float z=fract(q.y+abs(fract(q.x)-.5)*.9);s=bor(.21-abs(z-.5));k=mix(c,vec3(1.),.62);}return mix(c,k,s);}
`;
export function matMalla({ inst = false, extra = {}, dos = false, fin = '', op = {}, tinta = false, corte = false } = {}) {
  const m = raw(VO + `out vec3 vW,vN,vC,vL,vNl;flat out float vT;void main(){${VM}vW=w.xyz;vL=position;vNl=n0;vN=normalize(mat3(M)*n0);vC=pow(aC.rgb/255.,vec3(2.2));\n#ifdef TINI\nvC*=iT.rgb;\n#endif\nvT=aC.w;gl_Position=projectionMatrix*viewMatrix*w;}`,
    BASE + `uniform float uFle;` + PATRON + `in vec3 vW,vN,vC,vL,vNl;flat in float vT;uniform vec4 uTin;uniform float uLus;void main(){\n#ifdef CORTE\nif(corte(vW))discard;\n#endif\nvec3 N=normalize(vN);if(!gl_FrontFacing&&vT!=4.)N=-N;vec3 c=vC;if(vT>7.5)c=goma(c,vL,vNl,vT);c*=uTin.rgb;float s=sombra(vW,N);vec3 o;vec3 V=normalize(cameraPosition-vW);
    if(vT>4.5&&vT<5.5){o=c*(1.6+uNoc*2.6);}else{o=luz(c,N,vW,1.,0.,s);if(vT>3.5&&vT<4.5){float tr=pow(max(dot(-V,uSolD),0.),3.);o+=c*uSolC*vec3(.75,1.,.25)*(tr*.7+.10*(1.-s))*.8;}
    if(vT>2.5&&vT<3.5){vec3 h=normalize(V+uSolD);o+=uSolC*pow(max(dot(N,h),0.),42.)*.9*s+mix(uSueC,uMed,reflect(-V,N).y*.5+.5)*.35*c;}
    if(vT>5.5&&vT<6.5){vec3 h=normalize(V+uSolD);o+=uSolC*pow(max(dot(N,h),0.),60.)*.45*s+uCieC*pow(1.-max(dot(N,V),0.),4.)*.4;}
    if(vT>7.5){vec3 h=normalize(V+uSolD);float f=pow(1.-max(dot(N,V),0.),3.5);o+=uSolC*(pow(max(dot(N,h),0.),34.)*.20*s+pow(max(dot(N,h),0.),6.)*.035*s)*uLus+mix(uSueC,uMed,N.y*.5+.5)*f*.30*uLus;}}
    ${fin}o=olvido(o,vW);o=mix(o,vec3(1.35),uTin.w);sal=vec4(salida(bruma(o,vW)),1.);}`,
    { uTin: { value: v4(1, 1, 1, 0) }, uFle: { value: 0.8 }, uLus: { value: 1 }, ...extra }, { side: dos ? T.DoubleSide : T.FrontSide, defines: { ...(inst ? { INST: 1 } : {}), ...(tinta ? { TINI: 1 } : {}), ...(corte ? { CORTE: 1 } : {}) }, ...op });
  return m;
}
export const matSombra = ({ inst = false } = {}) => raw(VO + `void main(){${VM}gl_Position=projectionMatrix*viewMatrix*w;}`, 'void main(){sal=vec4(1.);}', {}, { side: T.DoubleSide, defines: inst ? { INST: 1 } : {}, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 3 });

// ---------------------------------------------------------------- sombra del sol: una sola imagen de profundidad que sigue al jugador
export class Sombra {
  constructor(ren, n = 1024) { this.ren = ren; this.esc = new T.Scene(); this.esc.matrixWorldAutoUpdate = false; this.cam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 90); this.cam.matrixAutoUpdate = true; this.r = 15; this.on = true; this.tam(n); this.v = new T.Vector3(); this.q = new T.Matrix4(); }
  tam(n) { if (this.n === n) return; this.n = n; this.rt?.dispose(); this.rt?.depthTexture?.dispose(); const d = new T.DepthTexture(n, n, T.UnsignedIntType); d.compareFunction = T.LessEqualCompare; d.minFilter = d.magFilter = T.LinearFilter; this.rt = new T.WebGLRenderTarget(n, n, { depthTexture: d, minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false }); U.uSomT.value = d; U.uSomK.value.x = 1 / n; }
  // copia de un objeto que solo dibuja su sombra. Comparte forma, posición y huesos con el original
  agrega(o, mat) { const g = o.isInstancedMesh ? new T.InstancedMesh(o.geometry, mat, 0) : new T.Mesh(o.geometry, mat); if (o.isInstancedMesh) { g.instanceMatrix = o.instanceMatrix; g.count = o.count; g.frustumCulled = o.frustumCulled; g.boundingSphere = o.boundingSphere; } g.matrixAutoUpdate = false; g.matrixWorldAutoUpdate = false; g.matrixWorld = o.matrixWorld; g.frustumCulled = o.frustumCulled; o.userData.som = g; g.userData.de = o; this.esc.add(g); return g; }
  quita(o) { const g = o.userData.som; if (g) { this.esc.remove(g); o.userData.som = null; } }
  pinta(foco, r = 15) {
    const c = this.cam, d = U.uSolD.value; this.r = r; if (c.right !== r) { c.left = c.bottom = -r; c.right = c.top = r; c.updateProjectionMatrix(); }
    c.up.set(0, 0, -1); const t = (2 * r) / this.n, v = this.v.copy(foco); c.position.copy(v).addScaledVector(d, 45); c.lookAt(v); c.updateMatrixWorld(true);
    v.applyMatrix4(c.matrixWorldInverse); const dx = Math.round(v.x / t) * t - v.x, dy = Math.round(v.y / t) * t - v.y; void dx; void dy;
    // ajusta al tamaño del punto para que el borde no tiemble al caminar
    const e = c.matrixWorldInverse.elements, ox = e[0] * foco.x + e[4] * foco.y + e[8] * foco.z, oy = e[1] * foco.x + e[5] * foco.y + e[9] * foco.z; c.position.addScaledVector(this.v.set(e[0], e[4], e[8]), Math.round(ox / t) * t - ox).addScaledVector(this.v.set(e[1], e[5], e[9]), Math.round(oy / t) * t - oy); c.updateMatrixWorld(true);
    U.uSomM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    for (const g of this.esc.children) { const o = g.userData.de; if (o) { let a = o, vis = true; while (a) { if (!a.visible) { vis = false; break; } a = a.parent; } g.visible = vis && o.userData.sinSombra !== true; if (g.isInstancedMesh) g.count = o.userData.nSom ?? o.count; } }
    const ren = this.ren, rt = ren.getRenderTarget(); ren.setRenderTarget(this.rt); ren.clear(true, true, false); ren.render(this.esc, c); ren.setRenderTarget(rt);
  }
}
