// Motor visual: mapa de luz por capas, suelo, mar, cielo, sierra, lluvia, humo, faroles y aves.
import * as T from 'three';
import { inflateSync } from 'fflate';

const { Vector3, Vector4, Color } = T;
export const lin = (h, k = 1) => { const c = new Color(h); return new Vector3(c.r * k, c.g * k, c.b * k); };   // sRGB -> lineal
const V = (x, y, z) => new Vector3(x, y, z);

// ---------------------------------------------------------------- momentos del día (uno por página)
// Orientación real de Santa Marta: el mar (+z) queda al occidente y la Sierra (-z) al oriente; el norte es -x y el sur, +x.
export const MOMENTOS = {
  alba: { base: 'alba', sol: [0.50, 0.40, -0.76], solC: [1.62, 0.90, 0.46], cielo: [0.36, 0.42, 0.68], farol: 0.34, noche: 0.28, exp: 1.0, cenit: '#4F7FC9', medio: '#A9C4E6', horiz: '#FFCF9A', brillo: '#FFB56B', nieC: '#E9C9B4', nieS: '#FFC68A', nie: 0.0058, tope: 0.80, nubes: 0.42, nubeC: '#FFE3CC', nubeS: '#B593A8', agua: '#1C8C99', hondo: '#1D5C86', viento: 0.55, mojado: 0, lluvia: 0, estrellas: 0.12, bichos: 0 },
  mediodia: { base: 'mediodia', sol: [0.28, 0.86, 0.42], solC: [1.42, 1.26, 1.00], cielo: [0.40, 0.55, 0.76], farol: 0, noche: 0, exp: 1.0, cenit: '#1F78D1', medio: '#6DB6EA', horiz: '#CFEAF2', brillo: '#FFF6D8', nieC: '#BFDDE8', nieS: '#F4EFDB', nie: 0.0042, tope: 0.74, nubes: 0.5, nubeC: '#FFFFFF', nubeS: '#9FBAD0', agua: '#19A9AE', hondo: '#0F6A9A', viento: 1.35, mojado: 0, lluvia: 0, estrellas: 0, bichos: 0 },
  lluvia: { base: 'mediodia', sol: [0.28, 0.86, 0.42], solC: [0.22, 0.24, 0.26], cielo: [0.74, 0.86, 0.95], farol: 0.42, noche: 0.42, exp: 1.02, cenit: '#5F7183', medio: '#8798A3', horiz: '#B4C0C2', brillo: '#C8D0CE', nieC: '#A6B5B8', nieS: '#B9C4C2', nie: 0.0105, tope: 0.94, nubes: 1.0, nubeC: '#A9B5BC', nubeS: '#5C6C79', agua: '#3C7F86', hondo: '#2B5A6E', viento: 1.0, mojado: 1, lluvia: 1, estrellas: 0, bichos: 0 },
  ocaso: { base: 'ocaso', sol: [-0.25, 0.30, 0.92], solC: [1.90, 0.80, 0.34], cielo: [0.44, 0.40, 0.64], farol: 0.50, noche: 0.42, exp: 1.06, cenit: '#39509F', medio: '#C08BA6', horiz: '#FFA562', brillo: '#FF8E3C', nieC: '#D9A093', nieS: '#FF9F58', nie: 0.0060, tope: 0.84, nubes: 0.48, nubeC: '#FFC59A', nubeS: '#8A5F88', agua: '#2E7F93', hondo: '#27497F', viento: 0.6, mojado: 0, lluvia: 0, estrellas: 0.1, bichos: 0.35 },
  noche: { base: 'mediodia', sol: [0.28, 0.86, 0.42], solC: [0.155, 0.24, 0.46], cielo: [0.092, 0.142, 0.30], farol: 1.0, noche: 1, exp: 1.3, cenit: '#0A1338', medio: '#1C2C61', horiz: '#3B4E86', brillo: '#9FB6E8', nieC: '#1E2C5A', nieS: '#33457C', nie: 0.0066, tope: 0.86, nubes: 0.34, nubeC: '#4A5C93', nubeS: '#141E47', agua: '#11375C', hondo: '#0A1F46', viento: 0.45, mojado: 0, lluvia: 0, estrellas: 1, bichos: 1 },
  manana: { base: 'manana', sol: [0.50, 0.62, 0.56], solC: [1.52, 1.22, 0.86], cielo: [0.42, 0.55, 0.75], farol: 0, noche: 0, exp: 1.04, cenit: '#2B86D9', medio: '#86C3EC', horiz: '#E6F1EC', brillo: '#FFF0C4', nieC: '#CFE2E6', nieS: '#FFF0D0', nie: 0.0044, tope: 0.76, nubes: 0.36, nubeC: '#FFFFFF', nubeS: '#B4C6D8', agua: '#1BB0B0', hondo: '#11709F', viento: 0.8, mojado: 0, lluvia: 0, estrellas: 0, bichos: 0.2 },
};
const FAROL = V(9.0, 4.7, 1.75);

// ---------------------------------------------------------------- uniformes compartidos
export const U = {
  uT: { value: 0 }, uLuz: { value: null }, uMez: { value: new T.Vector2(1, 0) }, uCielo: { value: V(1, 1, 1) }, uSolC: { value: V(1, 1, 1) }, uFar: { value: V(0, 0, 0) }, uLm: { value: new Vector4(1, 1, 1, 1) },
  uSolD: { value: V(0, 1, 0) }, uNoche: { value: 0 }, uExp: { value: 1 }, uNieC: { value: V(1, 1, 1) }, uNieS: { value: V(1, 1, 1) }, uNie: { value: new T.Vector2(0.005, 0.8) }, uViento: { value: 1 }, uMojado: { value: 0 }, uNubes: { value: 0 },
  uCenit: { value: V(0, 0, 1) }, uMedio: { value: V(0, 0, 1) }, uHoriz: { value: V(1, 1, 1) }, uBrillo: { value: V(1, 1, 1) }, uNubeC: { value: V(1, 1, 1) }, uNubeS: { value: V(1, 1, 1) }, uEstr: { value: 0 }, uAgua: { value: V(0, 1, 1) }, uHondo: { value: V(0, 0, 1) }, uRuido: { value: null }, uPix: { value: 800 }, uRayo: { value: 0 }, uOl: { value: Array.from({ length: 6 }, () => new Vector4(0, 0, 0, 0)) }, uOk: { value: new T.Vector2(0, 0) }, uYo: { value: 0 }, uFg: { value: new Vector4(0, -99, 0, 0) },
};
const PREC = 'precision highp float;\nprecision highp int;\n';
const GVER = `uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform vec3 cameraPosition;uniform float uT,uViento;\n`;
export const GLUZ = `uniform vec3 cameraPosition,uCielo,uSolC,uFar,uSolD,uNieC,uNieS,uCenit,uMedio,uHoriz,uBrillo;uniform vec2 uNie,uMez;uniform float uT,uNoche,uExp,uMojado,uNubes,uRayo,uYo;uniform sampler2D uRuido;uniform vec4 uOl[6];uniform vec2 uOk;
vec3 olvido(vec3 c,vec3 w){if(uOk.x<.01||uYo>.5)return c;float k=1.,b=0.;for(int i=0;i<6;i++){if(uOl[i].z<.05)continue;float d=length(w.xz-uOl[i].xy)-uOl[i].z;k=min(k,smoothstep(-1.4,1.8,d));b=max(b,uOl[i].w*smoothstep(2.2,0.,abs(d)));}k*=uOk.x;float g=dot(c,vec3(.30,.58,.12));return mix(c,vec3(g)*vec3(.90,.95,1.04)*.86+vec3(.030,.034,.042),k*.93)+b*vec3(1.1,.66,.20);}
vec3 niebla(vec3 c,vec3 w){vec3 d=w-cameraPosition;float L=length(d);d/=L;float f=(1.-exp(-pow(L*uNie.x,1.3)))*uNie.y;float s=pow(max(dot(d,uSolD),0.),5.);return olvido(mix(c,mix(uNieC,uNieS,s),f),w);}
vec3 salida(vec3 c){c*=uExp;c+=uRayo*vec3(.5,.55,.65);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));float l=dot(c,vec3(.3,.58,.12));return clamp(mix(vec3(l),c,1.05),0.,1.);}
float nubeSol(vec3 w){float n=texture(uRuido,w.xz*.0046+uT*vec2(.0021,.0012)).g;return 1.-.42*uNubes*smoothstep(.47,.66,n)*(1.-uNoche);}
vec3 cieloDe(vec3 d){float h=max(d.y,0.);return mix(mix(uHoriz,uMedio,smoothstep(0.,.22,h)),uCenit,smoothstep(.12,.75,h));}\n`;
const raw = (vertexShader, fragmentShader, extra = {}, op = {}) => new T.RawShaderMaterial({ glslVersion: T.GLSL3, uniforms: { ...U, ...extra }, vertexShader: PREC + vertexShader, fragmentShader: PREC + 'out vec4 sal;\n' + fragmentShader, ...op });

// ---------------------------------------------------------------- ruido en mosaico
function texRuido() {
  const n = 256, d = new Uint8Array(n * n * 4), rnd = ((s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646)(77);
  const capa = (f) => { const g = new Float32Array(f * f).map(() => rnd()), o = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = (x / n) * f, v = (y / n) * f, i = u | 0, j = v | 0; let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const q = (p, r) => g[(r % f) * f + (p % f)]; o[y * n + x] = (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; } return o; };
  const L = { 4: capa(4), 8: capa(8), 16: capa(16), 32: capa(32), 64: capa(64), 128: capa(128) };
  for (let i = 0; i < n * n; i++) { d[i * 4] = 255 * (0.55 * L[128][i] + 0.45 * L[64][i]); d[i * 4 + 1] = 255 * (0.42 * L[4][i] + 0.28 * L[8][i] + 0.16 * L[16][i] + 0.09 * L[32][i] + 0.05 * L[64][i]); d[i * 4 + 2] = 255 * (0.6 * L[16][i] + 0.4 * L[32][i]); d[i * 4 + 3] = 255 * rnd(); }
  const t = new T.DataTexture(d, n, n, T.RGBAFormat); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

// ---------------------------------------------------------------- carga
const TIPOS = { u1: Uint8Array, i1: Int8Array, i2: Int16Array, u2: Uint16Array, f4: Float32Array };
function abre(buf) {
  const n = new DataView(buf).getUint32(0, true), info = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), o = 4 + n + ((4 - (n % 4)) % 4), z = inflateSync(new Uint8Array(buf, o), { out: new Uint8Array(info.bruto) }), arr = {};
  for (const [k, [of, tam, tp]] of Object.entries(info.b)) arr[k] = new TIPOS[tp](z.buffer, z.byteOffset + of, tam);
  const suma = (a) => { const r = a.slice(); for (let i = 1; i < r.length; i++) r[i] += r[i - 1]; return r; };
  for (const k of ['px', 'py', 'pz', 'uu', 'uv', 'idx', 'ti', 'alt']) arr[k] = suma(arr[k]); return { info, arr };
}

function mezcla(de, a1, e) { const m = {}; for (const q of Object.keys(a1)) { const a = de[q], b = a1[q]; if (typeof b === 'number') m[q] = a + (b - a) * e; else if (Array.isArray(b)) m[q] = b.map((v, i) => a[i] + (v - a[i]) * e); else if (typeof b === 'string' && b[0] === '#') { const c = typeof a === 'string' ? lin(a) : a; m[q] = c.clone().lerp(lin(b), e); } else m[q] = b; } return m; }
export class Escena {
  constructor(canvas, op = {}) {
    this.r = new T.WebGLRenderer({ canvas, antialias: op.suave !== false, stencil: true, alpha: false, powerPreference: 'high-performance' }); this.r.autoClear = true; this.r.setClearColor(0x9fc4dd); this.r.info.autoReset = true;
    this.s = new T.Scene(); this.s.matrixAutoUpdate = false; this.cam = new T.PerspectiveCamera(58, 1, 0.15, 900); this.dpr = 1; this.maxDpr = Math.min(window.devicePixelRatio || 1, 2); this.t = 0; this.fuentes = {}; this.actual = null; this.aves = []; this.salp = []; U.uRuido.value = texRuido();
  }
  async cargar(leer, prog) {
    const { info, arr } = abre(await leer('mundo.bin')); this.info = info; this.arr = arr; prog(0.25);
    const img = async (n) => { const b = await leer(n + '.webp'), u = URL.createObjectURL(new Blob([b], { type: 'image/webp' })), i = new Image(); i.src = u; await (i.decode ? i.decode() : new Promise((ok, no) => { i.onload = ok; i.onerror = no; })); URL.revokeObjectURL(u); return i; };
    let k = 0; const N = info.bases.length + 2, con = async (n) => { const i = await img(n); prog(0.25 + 0.6 * (++k / N)); return i; };
    const [suelo, plaza, ...luces] = await Promise.all(['suelo', 'plaza', ...info.bases.map((b) => 'luz_' + b)].map(con)); info.bases.forEach((b, i) => { this.fuentes[b] = luces[i]; });
    this._mallas(suelo, plaza); prog(0.92); this._agua(); this._cielo(); this._lejos(); this._efectos(); prog(1);
  }
  // ---- combina cuatro luces base en una sola textura RGBA
  _pack(a, b) {
    if (!this.rt) { this.rt = new T.WebGLRenderTarget(2048, 2048, { depthBuffer: false, magFilter: T.LinearFilter, minFilter: T.LinearFilter, generateMipmaps: false }); this.pc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.ps = new T.Scene(); this.pm = new T.RawShaderMaterial({ glslVersion: T.GLSL3, depthTest: false, depthWrite: false, uniforms: { a: { value: null }, b: { value: null }, c: { value: null }, d: { value: null } }, vertexShader: PREC + 'in vec3 position;in vec2 uv;out vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: PREC + 'in vec2 v;out vec4 o;uniform sampler2D a,b,c,d;void main(){o=vec4(texture(a,v).r,texture(b,v).r,texture(c,v).r,texture(d,v).r);}' }); this.ps.add(new T.Mesh(new T.PlaneGeometry(2, 2), this.pm)); }
    const mk = (n) => { const t = new T.Texture(this.fuentes[n]); t.format = T.RedFormat; t.magFilter = t.minFilter = T.NearestFilter; t.generateMipmaps = false; t.unpackAlignment = 1; t.needsUpdate = true; return t; }, L = ['cielo', a, b, 'faroles'].map(mk), u = this.pm.uniforms; [u.a.value, u.b.value, u.c.value, u.d.value] = L;
    this.r.setRenderTarget(this.rt); this.r.render(this.ps, this.pc); this.r.setRenderTarget(null); L.forEach((t) => t.dispose()); U.uLuz.value = this.rt.texture; const lm = (n) => this.info.lmax[this.info.bases.indexOf(n)]; U.uLm.value.set(lm('cielo'), lm(a), lm(b), lm('faroles')); this.par = [a, b];
  }
  // ---- cambia de momento con transición (segundos)
  momento(n, seg = 0) {
    const M = MOMENTOS[n], prev = this.estado; if (!M) return Promise.resolve(); this.nombre = n; const de = prev ? { ...prev } : null, a = { ...M };
    if (!prev || !seg) { this._pack(M.base, M.base); U.uMez.value.set(1, 0); this.estado = a; this._aplica(a); this.tr = null; return Promise.resolve(); }
    this._pack(prev.base, M.base); U.uMez.value.set(1, 0); return new Promise((ok) => { this.tr = { de, a, t: 0, seg, ok }; });
  }
  _aplica(m) {
    const s = V(...m.sol).normalize(); U.uSolD.value.copy(s); U.uSolC.value.set(...m.solC); U.uCielo.value.set(...m.cielo); U.uFar.value.copy(FAROL).multiplyScalar(m.farol * (this.kFarol ?? 1)); U.uNoche.value = m.noche; U.uExp.value = m.exp; U.uNie.value.set(m.nie, m.tope); U.uViento.value = m.viento; U.uMojado.value = m.mojado; U.uNubes.value = m.nubes; U.uEstr.value = m.estrellas;
    const c = (u, h) => (typeof h === 'string' ? U[u].value.copy(lin(h)) : U[u].value.copy(h)); c('uCenit', m.cenit); c('uMedio', m.medio); c('uHoriz', m.horiz); c('uBrillo', m.brillo); c('uNieC', m.nieC); c('uNieS', m.nieS); c('uNubeC', m.nubeC); c('uNubeS', m.nubeS); c('uAgua', m.agua); c('uHondo', m.hondo); this.lluvia = m.lluvia; this.bichos = m.bichos;
  }
  // cambia solo el clima y el color de la luz, sin tocar las luces horneadas (para los recorridos fuera del puerto)
  tinte(M, seg = 2) { this.tn = { de: this.tnA || { ...this.estado }, a: { ...M }, t: 0, seg: Math.max(0.01, seg) }; }
  sinTinte() { this.tn = this.tnA = null; if (this.estado) this._aplica(this.estado); }
  faroles(k) { this.kFarol = k; if (this.estado) U.uFar.value.copy(FAROL).multiplyScalar(this.estado.farol * k); }

  _mallas(suelo, plaza) {
    const { info, arr: a } = this, tx = (i) => { const t = new T.Texture(i); t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(4, this.r.capabilities.getMaxAnisotropy()); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.needsUpdate = true; return t; };
    const luzf = `uniform sampler2D uLuz;uniform vec4 uLm,uFg;vec3 luzDe(vec2 u,vec3 w){vec4 l=texture(uLuz,u);l*=l*uLm;vec3 L=l.r*uCielo+(l.g*uMez.x+l.b*uMez.y)*uSolC*nubeSol(w)+l.a*uFar;if(uFg.w>.01){vec3 d=uFg.xyz-w;L+=uFg.w*vec3(1.5,.68,.22)/(1.+dot(d,d)*.15)*(.35+.65*l.r);}return L;}\n`;
    const vs = GVER + `in vec4 position;in vec2 aUv;in vec4 aCol;out vec2 vUv;out vec3 vCol,vW;out float vE,vV;void main(){vec4 w=modelMatrix*vec4(position.xyz,1.);vV=position.w;float s=position.w*uViento;if(s>0.){float f=sin(uT*1.5+w.x*.31+w.z*.27)*.55+sin(uT*3.3+w.x*.8-w.z*.6)*.28+.42;w.x+=s*f*.62;w.z+=s*f*.3;w.y-=s*f*.16;}vW=w.xyz;vUv=aUv;vCol=aCol.rgb*aCol.rgb*(aCol.rgb*.305+.68)+aCol.rgb*.0125;vE=aCol.a;gl_Position=projectionMatrix*viewMatrix*w;}`;
    // los banderines de la plaza, sus cuerdas y las hojas sueltas se deshacen si la cámara pasa muy cerca; va en un material aparte porque descartar píxeles es caro en celulares
    const cerca = `if(vV>.012){float pz=step(2.3,vW.y)*step(vW.y,4.2)*step(abs(vW.x),16.3)*step(-19.3,vW.z)*step(vW.z,9.3);if(length(vW-cameraPosition)<mix(3.9,7.6,pz)-1.5*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))))discard;}`, fs = (q) => GLUZ + luzf + `in vec2 vUv;in vec3 vCol,vW;in float vE,vV;void main(){${q}vec3 L=luzDe(vUv,vW),c=vCol;if(uMojado>.01){vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));float up=smoothstep(.35,.95,N.y);c*=1.-.32*uMojado*up;vec3 vd=normalize(vW-cameraPosition);float fr=pow(1.-max(dot(-vd,N),0.),4.);c=c*L+cieloDe(reflect(vd,N))*fr*up*.55*uMojado*min(L.g,1.);}else c*=L;c+=vE*vE*uNoche*vec3(2.9,1.45,.42);sal=vec4(salida(niebla(c,vW)),1.);}`;
    this.matEst = raw(vs, fs('')); const fol = raw(vs, fs(cerca), {}, { side: T.DoubleSide }); this.est = new T.Group(); this.s.add(this.est);
    for (const z of info.trozos) {
      const [v0, nv] = z.v, [i0, ni] = z.i, P = new Int16Array(nv * 4), Uv = new Uint16Array(nv * 2), K = new Uint8Array(nv * 4);
      for (let i = 0; i < nv; i++) { const j = v0 + i; P[i * 4] = a.px[j]; P[i * 4 + 1] = a.pz[j]; P[i * 4 + 2] = -a.py[j]; P[i * 4 + 3] = a.ga[j] * 128; Uv[i * 2] = a.uu[j]; Uv[i * 2 + 1] = a.uv[j]; K[i * 4] = a.cr[j]; K[i * 4 + 1] = a.cg[j]; K[i * 4 + 2] = a.cb[j]; K[i * 4 + 3] = a.gb[j]; }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 4, true)); g.setAttribute('aUv', new T.BufferAttribute(Uv, 2, true)); g.setAttribute('aCol', new T.BufferAttribute(K, 4, true)); const ix = a.idx.slice(i0, i0 + ni), I = new ix.constructor(ni); let n1 = 0; const plz = (j) => { const q = j * 4, y = (P[q + 1] / 32767) * z.e[2] + z.c[2]; return P[q + 3] > 0 && y > 2.2 && y < 4.3 && Math.abs((P[q] / 32767) * z.e[0] + z.c[0]) < 16.4 && Math.abs((P[q + 2] / 32767) * z.e[1] - z.c[1] + 5) < 14.4; }; for (const mueve of [false, true]) for (let t = 0; t < ni; t += 3) { const m = t >= z.n1 || plz(ix[t]) || plz(ix[t + 1]) || plz(ix[t + 2]); if (m === mueve) { I[n1] = ix[t]; I[n1 + 1] = ix[t + 1]; I[n1 + 2] = ix[t + 2]; n1 += 3; } if (!mueve && t === ni - 3) g.n1 = n1; } g.setIndex(new T.BufferAttribute(I, 1)); g.addGroup(0, g.n1, 0); if (ni > g.n1) g.addGroup(g.n1, ni - g.n1, 1); g.boundingSphere = new T.Sphere(V(0, 0, 0), Math.sqrt(3));
      const m = new T.Mesh(g, [this.matEst, fol]); m.position.set(z.c[0], z.c[2], -z.c[1]); m.scale.set(z.e[0], z.e[2], z.e[1]); m.updateMatrix(); m.matrixAutoUpdate = false; this.est.add(m);
    }
    // suelo
    const n = a.tp.length / 3, P = new Float32Array(n * 3); for (let i = 0; i < n; i++) { P[i * 3] = a.tp[i * 3]; P[i * 3 + 1] = a.tp[i * 3 + 2]; P[i * 3 + 2] = -a.tp[i * 3 + 1]; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('aUv', new T.BufferAttribute(new Uint16Array(a.tu), 2, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(a.ti), 1)); g.computeBoundingSphere(); const e = info.ext, p = info.plaza;
    this.matSuelo = raw(GVER + `in vec3 position;in vec2 aUv;out vec2 vUv;out vec3 vW;void main(){vW=position;vUv=aUv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
      GLUZ + luzf + `in vec2 vUv;in vec3 vW;uniform sampler2D uSuelo,uPlaza;uniform vec4 uE,uP;void main(){vec2 b=vec2(vW.x,-vW.z);vec2 q=(b-uP.xz)/(uP.yw-uP.xz);vec3 c;float pl=step(0.,min(min(q.x,q.y),min(1.-q.x,1.-q.y)));vec3 s=texture(uSuelo,(b-uE.xz)/(uE.yw-uE.xz)).rgb,z=texture(uPlaza,q).rgb;c=mix(s,z,pl);vec4 r1=texture(uRuido,vW.xz*.41),r2=texture(uRuido,vW.xz*.083);float dist=length(vW-cameraPosition),k=1.-smoothstep(14.,46.,dist);c*=1.+((r1.r-.5)*mix(.62,.26,pl)+(r1.b-.5)*.22)*k+(r2.b-.5)*.24;vec3 L=luzDe(vUv,vW);
if(uMojado>.01){float ch=smoothstep(.50,.60,r2.g+.10*r1.b)*uMojado*step(.3,vW.y);c*=1.-(.34+.22*ch)*uMojado;vec3 vd=normalize(vW-cameraPosition);vec2 on=(texture(uRuido,vW.xz*.5+uT*.21).rg-.5)*.10+(texture(uRuido,vW.xz*.9-uT*.17).rg-.5)*.08;vec3 N=normalize(vec3(on.x,1.,on.y));float fr=.05+.95*pow(1.-max(dot(-vd,N),0.),4.);c=c*L+cieloDe(reflect(vd,N))*fr*(.16+.84*ch)*uMojado*min(L.g,1.1);}else c*=L;sal=vec4(salida(niebla(c,vW)),1.);}`, { uSuelo: { value: tx(suelo) }, uPlaza: { value: tx(plaza) }, uE: { value: new Vector4(...e) }, uP: { value: new Vector4(...p) } });
    const m = new T.Mesh(g, this.matSuelo); m.matrixAutoUpdate = false; m.frustumCulled = false; this.s.add(m); this.suelo = m;
  }
  _agua() {
    const { info, arr } = this, [w, h] = info.gm, t = new T.DataTexture(new Uint8Array(arr.mar), w, h, T.RedFormat); t.magFilter = t.minFilter = T.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; const e = info.ext, luces = info.luces.filter((l) => l[1] < -30 && l[2] < 6).slice(0, 8).map((l) => V(l[0], l[2], -l[1])); while (luces.length < 8) luces.push(V(0, -99, 0));
    const g = new T.PlaneGeometry(1500, 1500, 1, 1); g.rotateX(-Math.PI / 2);
    this.matMar = raw(GVER + `in vec3 position;out vec3 vW;void main(){vW=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`,
      GLUZ + `in vec3 vW;uniform sampler2D uMar;uniform vec4 uE;uniform vec3 uAgua,uHondo,uLamp[8];void main(){vec2 b=vec2(vW.x,-vW.z),q=(b-uE.xz)/(uE.yw-uE.xz);vec2 c=clamp(q,.002,.998);float h=texture(uMar,c).r*5.5-4.;float fuera=max(max(-q.x,q.x-1.),max(-q.y,q.y-1.))*200.;if(fuera>0.)h=min(h,.4)-fuera*.05;
float r=smoothstep(34.,38.,b.x)*(1.-smoothstep(52.,56.,b.x))*smoothstep(-34.,-26.,b.y);vec2 fl=mix(vec2(.012,.02),vec2(.006,.085),r)*uT;vec4 n1=texture(uRuido,vW.xz*.055+fl),n2=texture(uRuido,vW.xz*.021-fl*.6+.3),n3=texture(uRuido,vW.xz*.23+fl*2.4);float sw=.075*sin(uT*.85+n2.b*5.+b.x*.12)+.03*sin(uT*1.9+n1.b*7.),d=sw-h;if(d<.0)discard;
float dist=length(vW-cameraPosition),far=1.-smoothstep(30.,190.,dist);vec2 g=((n1.rb-.5)*.55+(n2.rb-.5)*.5+(n3.rb-.5)*.36*far)*mix(.62,.34,smoothstep(20.,160.,dist));vec3 N=normalize(vec3(g.x,1.6,g.y)),vd=normalize(vW-cameraPosition),R=reflect(vd,N);R.y=abs(R.y);float fr=.03+.72*pow(1.-max(dot(-vd,N),0.),5.);
vec3 luz=uCielo*.9+uSolC*.34*nubeSol(vW);vec3 ag=mix(uAgua*1.15,uHondo,1.-exp(-max(d-.1,0.)*mix(.62,.9,r)));ag=mix(ag,ag*vec3(.86,1.02,.86),r*.6);vec3 col=ag*luz*1.05+ag*uNoche*.25;col+=ag*luz*(n3.b-.5)*.5*far;col=mix(col,cieloDe(R)*mix(1.,.9,r),fr);
float gl=pow(max(dot(R,uSolD),0.),mix(90.,340.,far));col+=uSolC*gl*(1.6+uNoche*3.)*step(.05,1.-uMojado);
if(uNoche>.05){for(int i=0;i<8;i++){vec3 k=uLamp[i]-vW;float s=max(dot(k,R),0.);vec3 z=k-R*s;float m=dot(z,z);col+=vec3(2.6,1.25,.42)*uNoche*.5/(1.+m*5.5)*step(.1,s);}}
float esp=smoothstep(.34,.0,d)*smoothstep(.30,.62,n3.b*.5+n1.r*.6+.12*sin(d*26.-uT*1.6)),ola=smoothstep(.86,1.,sin(d*4.6-uT*.75+n2.b*6.))*smoothstep(1.7,.25,d)*smoothstep(.38,.6,n1.b)*(1.-r);float borde=smoothstep(.05,.0,d);float fo=clamp(max(max(esp*.85,ola*.62),borde*.7),0.,1.);col=mix(col,vec3(.96,.99,1.)*(luz*.92),fo);float al=mix(smoothstep(-.02,.95,d)*.55+.40,1.,max(fr,fo));al=mix(al,1.,smoothstep(25.,70.,dist));al*=smoothstep(0.,.035,d);if(uMojado>.5){float g2=step(.988,texture(uRuido,floor(vW.xz*3.)*.0371+floor(uT*9.)*.137).a)*far;col+=g2*.22;}
sal=vec4(salida(niebla(col,vW)),al);}`, { uMar: { value: t }, uE: { value: new Vector4(...e) }, uLamp: { value: luces } }, { transparent: true, depthWrite: false });
    const m = new T.Mesh(g, this.matMar); m.position.y = 0.05; m.frustumCulled = false; m.renderOrder = 2; this.s.add(m); this.mar = m;
  }
  _cielo() {
    this.matCielo = raw(`uniform mat4 viewMatrix,projectionMatrix;in vec3 position;out vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=p.xyww;}`,
      GLUZ + `in vec3 vD;uniform float uEstr;uniform vec3 uNubeC,uNubeS;float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}void main(){vec3 d=normalize(vD);vec3 c=cieloDe(d);float s=max(dot(d,uSolD),0.);c+=uBrillo*(pow(s,7.)*.32+pow(s,46.)*.42)*(1.-uMojado*.9);float bajo=smoothstep(.0,-.06,d.y);
if(uEstr>.01&&d.y>.0){vec3 q=d*150.,i=floor(q);float r=hh(i);float e=step(.9955,r)*smoothstep(.62,.1,length(fract(q)-.5))*(.55+.45*sin(uT*(1.+r*3.)+r*90.));c+=e*uEstr*smoothstep(.02,.3,d.y)*vec3(1.,.96,.85)*1.5;}
float disco=mix(smoothstep(.9988,.9994,s)*5.,smoothstep(.99905,.9994,s)*1.25,uNoche*step(.9,uNoche));if(uNoche>.9){vec3 o=normalize(uSolD+vec3(.011,.004,0.));disco*=1.-.55*smoothstep(.9990,.9996,dot(d,o))*.5;}c+=uBrillo*disco*(1.-uMojado);
if(d.y>.005){vec2 p=d.xz/(d.y+.16);vec2 w=uT*vec2(.0017,.0009);float n=texture(uRuido,p*.052+w).g*.62+texture(uRuido,p*.147+w*1.8).g*.28+texture(uRuido,p*.41+w*2.3).b*.10;float cob=mix(.60,.33,uNubes),a=smoothstep(cob,cob+.15,n)*smoothstep(.01,.14,d.y);float l=smoothstep(cob+.02,cob+.26,n+.05*texture(uRuido,p*.3).b);vec3 nc=mix(uNubeC*(1.05+uBrillo*pow(s,4.)*.5),uNubeS,l*.72);c=mix(c,nc,a*.93);}
c=mix(c,uNieC,bajo);c=mix(c,mix(uNieC,uNieS,pow(s,5.)),smoothstep(.11,.0,d.y)*uNie.y*.62);if(uOk.y>.01){float g=dot(c,vec3(.30,.58,.12));c=mix(c,vec3(g)*vec3(.93,.97,1.03),uOk.y*.86);}sal=vec4(salida(c),1.);}`, {}, { side: T.BackSide, depthWrite: false, depthFunc: T.LessEqualDepth });
    const m = new T.Mesh(new T.SphereGeometry(1, 32, 20), this.matCielo); m.frustumCulled = false; m.renderOrder = 1; this.s.add(m);
  }
  _lejos() {
    const a = this.arr, n = a.lp.length / 3, P = new Int16Array(n * 4), K = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { P[i * 4] = a.lp[i * 3]; P[i * 4 + 1] = a.lp[i * 3 + 2]; P[i * 4 + 2] = -a.lp[i * 3 + 1]; const t = (i / 3) | 0; for (let k = 0; k < 3; k++) K[i * 4 + k] = a.lc[t * 3 + k]; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 4, true)); g.setAttribute('aCol', new T.BufferAttribute(K, 4, true)); g.boundingSphere = new T.Sphere(V(0, 0, 0), 1.8);
    const mt = raw(GVER + `in vec4 position;in vec4 aCol;out vec3 vW,vC;void main(){vec4 w=modelMatrix*vec4(position.xyz,1.);vW=w.xyz;vC=pow(aCol.rgb,vec3(2.2));gl_Position=projectionMatrix*viewMatrix*w;}`, GLUZ + `in vec3 vW,vC;void main(){vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(N,cameraPosition-vW)<0.)N=-N;float s=max(dot(N,uSolD),0.);vec3 c=vC*(uCielo*(.62+.3*N.y)+uSolC*s*.82*nubeSol(vW*.35));vec3 d=normalize(vW-cameraPosition);float L=length(vW-cameraPosition),f=1.-exp(-L*uNie.x*mix(.62,1.4,uMojado));f*=.93;float a=smoothstep(105.,20.,vW.y);vec3 nb=mix(mix(uNieC,uMedio,smoothstep(8.,86.,vW.y)*.86),uNieS,pow(max(dot(d,uSolD),0.),5.)*.8);c=mix(c,nb,f*mix(.80,1.,a));if(uOk.y>.01){float g=dot(c,vec3(.30,.58,.12));c=mix(c,vec3(g)*vec3(.93,.97,1.03),uOk.y*.86);}sal=vec4(salida(c),1.);}`, {}, { side: T.DoubleSide });
    const m = new T.Mesh(g, mt); m.scale.setScalar(340); m.updateMatrix(); m.matrixAutoUpdate = false; m.frustumCulled = false; this.s.add(m);
  }
  _efectos() {
    const { info } = this;
    // halos de los faroles
    const n = info.luces.length, P = new Float32Array(n * 4); info.luces.forEach((l, i) => P.set([l[0], l[2], -l[1], l[3]], i * 4)); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 4)); g.boundingSphere = new T.Sphere(V(0, 0, 0), 200);
    this.halos = new T.Points(g, raw(`uniform mat4 viewMatrix,projectionMatrix;uniform float uPix,uT,uNoche;in vec4 position;out float vA;void main(){vec4 m=viewMatrix*vec4(position.xyz,1.);m.z+=.45;gl_Position=projectionMatrix*m;gl_PointSize=min(uPix*2.7/max(-m.z,.5),420.);vA=(.86+.14*sin(uT*7.+position.x*9.))*uNoche*(1.-smoothstep(60.,150.,-m.z)*.6);}`, `in float vA;uniform vec3 uFar;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=pow(1.-r,2.6)*.52+pow(max(1.-r*3.4,0.),2.)*.9;sal=vec4(vec3(1.,.62,.24)*a*vA*min(uFar.r*.22,1.2),1.);}`, {}, { transparent: true, depthWrite: false, blending: T.AdditiveBlending })); this.halos.renderOrder = 6; this.s.add(this.halos);
    // humo de los fogones
    const H = info.humo, m = 9, Q = new Float32Array(H.length * m * 4); H.forEach((h, i) => { for (let k = 0; k < m; k++) Q.set([h[0], h[2], -h[1], (i * 0.37 + k / m)], (i * m + k) * 4); }); const gh = new T.BufferGeometry(); gh.setAttribute('position', new T.BufferAttribute(Q, 4)); gh.boundingSphere = new T.Sphere(V(0, 0, 0), 200);
    this.humo = new T.Points(gh, raw(`uniform mat4 viewMatrix,projectionMatrix;uniform float uPix,uT,uViento;in vec4 position;out float vA;void main(){float k=fract(position.w+uT*.085);vec3 p=position.xyz;p.y+=k*4.6;p.x+=k*k*2.4*uViento+sin(k*9.+position.w*20.)*.18;p.z+=k*k*1.1*uViento;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(uPix*(.5+k*2.1)/max(-m.z,.5),300.);vA=smoothstep(0.,.12,k)*(1.-k)*.34;}`, `in float vA;uniform vec3 uCielo,uSolC;void main(){float r=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.1,r)*vA;vec3 c=(uCielo+uSolC*.35)*.72;sal=vec4(pow(c/(1.+c*.6),vec3(.4545)),a);}`, {}, { transparent: true, depthWrite: false })); this.humo.renderOrder = 5; this.s.add(this.humo);
    // lluvia
    const nl = 900, L = new Float32Array(nl * 2 * 4); for (let i = 0; i < nl; i++) { const q = [Math.random(), Math.random(), Math.random()]; for (let k = 0; k < 2; k++) L.set([...q, k], (i * 2 + k) * 4); } const gl = new T.BufferGeometry(); gl.setAttribute('position', new T.BufferAttribute(L, 4)); this.uLl = { value: 0 };
    this.agua = new T.LineSegments(gl, raw(`uniform mat4 viewMatrix,projectionMatrix;uniform vec3 cameraPosition;uniform float uT;in vec4 position;out float vA;void main(){vec3 b=vec3(26.,15.,26.),p=position.xyz*b;p.y-=uT*(17.+position.x*6.);p.x+=uT*2.2;p=mod(p-cameraPosition,b)-b*.5+cameraPosition;p-=vec3(-.09,.62,0.)*position.w;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;vA=mix(.02,.34,position.w)*smoothstep(.5,3.,-m.z);}`, `in float vA;uniform float uLl;void main(){sal=vec4(.86,.93,.97,vA*uLl);}`, { uLl: this.uLl }, { transparent: true, depthWrite: false })); this.agua.frustumCulled = false; this.agua.renderOrder = 8; this.agua.visible = false; this.s.add(this.agua);
    // salpicaduras, polvo, chispas y brillos: un solo sistema de partículas en CPU
    this.np = 260; this.pp = { p: new Float32Array(this.np * 3), k: new Float32Array(this.np * 4), c: new Uint8Array(this.np * 4) }; this.pl = Array.from({ length: this.np }, () => ({ v: 0 })); this.pi = 0; const gp = new T.BufferGeometry(); gp.setAttribute('position', new T.BufferAttribute(this.pp.p, 3)); gp.setAttribute('aK', new T.BufferAttribute(this.pp.k, 4)); gp.setAttribute('aC', new T.BufferAttribute(this.pp.c, 4, true)); this.gp = gp;
    this.part = new T.Points(gp, raw(`uniform mat4 viewMatrix,projectionMatrix;uniform float uPix;in vec3 position;in vec4 aK,aC;out vec4 vC;out float vF;void main(){vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(uPix*aK.x/max(-m.z,.3),260.);vC=vec4(aC.rgb,aK.y);vF=aK.z;}`, `in vec4 vC;in float vF;void main(){vec2 q=gl_PointCoord-.5;float r=length(q)*2.,a;if(vF<.5)a=smoothstep(1.,.25,r);else if(vF<1.5){float s=max(0.,1.-r);a=s*s+pow(max(0.,1.-abs(q.x*q.y)*90.),2.)*s;}else a=smoothstep(1.,.86,r)*smoothstep(.62,.8,r);if(a*vC.a<.01)discard;sal=vec4(vC.rgb,a*vC.a);}`, {}, { transparent: true, depthWrite: false })); this.part.frustumCulled = false; this.part.renderOrder = 7; this.s.add(this.part);
    // aves
    const ga = new T.BufferGeometry(), A = [], ala = (s) => { A.push(0, 0, 0.13, 0, 0, 0, 0, -0.16, 0, s * 0.5, 0.0, 0.05, 1, s * 0.5, 0, -0.13, 1, s * 1.12, 0, -0.12, 2); }; void ala;
    const vt = [[0, .02, .34, 0], [.075, 0, .05, 0], [-.075, 0, .05, 0], [0, 0, -.34, 0], [0, .06, .05, 0], [.06, .02, .13, 0], [.05, .02, -.12, 0], [.52, .02, .10, 1], [.52, .02, -.13, 1], [1.12, .02, -.13, 2], [-.06, .02, .13, 0], [-.05, .02, -.12, 0], [-.52, .02, .10, 1], [-.52, .02, -.13, 1], [-1.12, .02, -.13, 2]], ix = [0, 1, 4, 0, 4, 2, 1, 3, 4, 4, 3, 2, 0, 2, 1, 1, 2, 3, 5, 7, 6, 6, 7, 8, 7, 9, 8, 10, 11, 12, 11, 13, 12, 12, 13, 14];
    ga.setAttribute('position', new T.BufferAttribute(new Float32Array(vt.flat()), 4)); ga.setIndex(ix); this.nAves = 13; const ma = raw(GVER + `in vec4 position;in mat4 instanceMatrix;out vec3 vC,vW;void main(){float f=float(gl_InstanceID),w=sin(uT*(5.2+mod(f,3.)*.7)+f*2.1)*(.35+.65*smoothstep(-.2,.6,sin(uT*.35+f)));vec3 p=position.xyz;float k=position.w;if(k>.5)p.y+=w*.24*k-(k>1.5?.05:0.);vec4 g=instanceMatrix*vec4(p,1.);vW=g.xyz;vC=k>1.5?vec3(.05,.06,.08):f>8.5?vec3(.26,.22,.19):vec3(.95,.95,.96);gl_Position=projectionMatrix*viewMatrix*g;}`, GLUZ + `in vec3 vC,vW;void main(){sal=vec4(salida(niebla(vC*(uCielo*.8+uSolC*.42),vW)),1.);}`, {}, { side: T.DoubleSide });
    this.mAves = new T.InstancedMesh(ga, ma, this.nAves); this.mAves.frustumCulled = false; this.s.add(this.mAves); for (let i = 0; i < this.nAves; i++) this.aves.push({ r: 9 + Math.random() * 20, h: i > 8 ? 1.1 + Math.random() * 0.8 : 7 + Math.random() * 9, v: (0.10 + Math.random() * 0.10) * (i % 2 ? 1 : -1), a: Math.random() * 6.28, cx: i > 8 ? 20 - 14 * (i - 9) : (Math.random() - 0.5) * 60, cz: i > 8 ? 58 + (i - 9) * 7 : 38 + Math.random() * 26 });
    // luciérnagas y mariposas
    const nb = 90, B = new Float32Array(nb * 4), zonas = [[40, -4, 13, 18], [70, 8, 16, 14], [-20, 10, 8, 10], [20, 16, 8, 8], [47, 20, 9, 9]]; for (let i = 0; i < nb; i++) { const z = zonas[i % zonas.length], x = z[0] + (Math.random() - 0.5) * 2 * z[2], y = z[1] + (Math.random() - 0.5) * 2 * z[3]; B.set([x, this.altura(x, -y) + 0.5 + Math.random() * 2, -y, Math.random()], i * 4); } const gb = new T.BufferGeometry(); gb.setAttribute('position', new T.BufferAttribute(B, 4)); this.uBi = { value: 0 };
    this.lucier = new T.Points(gb, raw(`uniform mat4 viewMatrix,projectionMatrix;uniform float uPix,uT;in vec4 position;out float vA;void main(){vec3 p=position.xyz;float f=position.w*40.;p+=vec3(sin(uT*.5+f)*.9,sin(uT*.8+f*2.)*.45,cos(uT*.43+f*1.7)*.9);vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(uPix*.17/max(-m.z,.5),40.);vA=pow(max(0.,sin(uT*1.3+f*3.)),3.);}`, `in float vA;uniform float uBi;void main(){float r=length(gl_PointCoord-.5)*2.;float a=pow(max(1.-r,0.),2.);sal=vec4(vec3(.85,1.,.35)*a*vA*uBi*1.6,1.);}`, { uBi: this.uBi }, { transparent: true, depthWrite: false, blending: T.AdditiveBlending })); this.lucier.frustumCulled = false; this.lucier.renderOrder = 7; this.s.add(this.lucier);
  }
  // tipo: 0 suave, 1 destello, 2 aro
  chispa(x, y, z, { vx = 0, vy = 0, vz = 0, g = 0, t = 0.8, r0 = 0.1, r1 = 0.1, c = [255, 255, 255], a = 0.9, tipo = 0, roce = 0 } = {}) { const q = this.pl[this.pi]; this.pi = (this.pi + 1) % this.np; Object.assign(q, { v: t, t, x, y, z, vx, vy, vz, g, r0, r1, c, a, tipo, roce }); }
  estallido(x, y, z, n, op = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (op.v ?? 1.4) * (0.4 + Math.random() * 0.8); this.chispa(x, y, z, { ...op, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vy: (op.up ?? 2) * (0.5 + Math.random() * 0.7), t: (op.t ?? 0.8) * (0.6 + Math.random() * 0.7), c: op.cs ? op.cs[i % op.cs.length] : op.c }); } }

  // ---- consultas del terreno (x, z de three.js)
  altura(x, z) { const { info, arr } = this, [nx, ny, q] = info.ga, u = Math.max(0, Math.min(nx - 1.001, (x - info.ext[0]) / q)), v = Math.max(0, Math.min(ny - 1.001, (-z - info.ext[2]) / q)), i = u | 0, j = v | 0, a = u - i, b = v - j, h = arr.alt, o = i * ny + j, h00 = h[o], h10 = h[o + ny], h01 = h[o + 1], h11 = h[o + ny + 1]; if (Math.max(h00, h10, h01, h11) - Math.min(h00, h10, h01, h11) > 42) return h[(a > 0.5 ? i + 1 : i) * ny + (b > 0.5 ? j + 1 : j)] / 100; return ((h00 * (1 - a) + h10 * a) * (1 - b) + (h01 * (1 - a) + h11 * a) * b) / 100; }
  dist(x, z) { const { info, arr } = this, [nx, ny, q] = info.gd, u = Math.max(0, Math.min(nx - 1.001, (x - info.ext[0]) / q - 0.5)), v = Math.max(0, Math.min(ny - 1.001, (-z - info.ext[2]) / q - 0.5)), i = u | 0, j = v | 0, a = u - i, b = v - j, d = arr.dis, o = i * ny + j; return ((d[o] * (1 - a) + d[o + ny] * a) * (1 - b) + (d[o + 1] * (1 - a) + d[o + ny + 1] * a) * b) * 0.0625; }
  techo(x, z) { const { info, arr } = this, [nx, ny, q] = info.ga, i = Math.round((x - info.ext[0]) / q), j = Math.round((-z - info.ext[2]) / q); return i < 0 || j < 0 || i >= nx || j >= ny ? 0 : arr.tec[i * ny + j] / 10; }
  sonda(x, z, o = [0, 0, 0]) {
    const { info, arr } = this, [w, h] = info.gs, e = info.ext, u = Math.max(0, Math.min(w - 1.001, ((x - e[0]) / (e[1] - e[0])) * w - 0.5)), v = Math.max(0, Math.min(h - 1.001, ((-z - e[2]) / (e[3] - e[2])) * h - 0.5)), i = u | 0, j = v | 0, a = u - i, b = v - j, lee = (k) => { const s = arr.sonda, f = k * w * h + j * w + i, q = (n) => s[n] * s[n]; return ((q(f) * (1 - a) + q(f + 1) * a) * (1 - b) + (q(f + w) * (1 - a) + q(f + w + 1) * a) * b) * info.lmax[k] / 65025; };
    const [p, q] = this.par, m = U.uMez.value, B = info.bases; o[0] = lee(0); o[1] = lee(B.indexOf(p)) * m.x + (m.y > 0 ? lee(B.indexOf(q)) * m.y : 0); o[2] = lee(5); return o;
  }

  tam(w, h) { this.w = w; this.h = h; this.r.setPixelRatio(this.dpr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); this._pix(); }
  _pix() { U.uPix.value = (this.h * this.dpr) / (2 * Math.tan((this.cam.fov * Math.PI) / 360)); }
  calidad(d) { d = Math.max(0.7, Math.min(this.maxDpr, d)); if (Math.abs(d - this.dpr) > 0.04) { this.dpr = d; this.r.setPixelRatio(d); this.r.setSize(this.w, this.h, false); this._pix(); } }

  actualiza(dt) {
    this.t += dt; U.uT.value = this.t; const tr = this.tr;
    if (tr) {
      tr.t += dt; const k = Math.min(1, tr.t / tr.seg), e = k * k * (3 - 2 * k), m = mezcla(tr.de, tr.a, e);
      this._aplica(m); U.uMez.value.set(1 - e, e); m.base = tr.a.base; this.estado = m; if (k >= 1) { this.tr = null; this.estado = { ...tr.a }; this._aplica(this.estado); this._pack(tr.a.base, tr.a.base); U.uMez.value.set(1, 0); tr.ok(); }
    }
    if (this.tn) { const n = this.tn; n.t = Math.min(n.seg, n.t + dt); const k = n.t / n.seg; this.tnA = mezcla(n.de, n.a, k * k * (3 - 2 * k)); this._aplica(this.tnA); }
    this.uLl.value += ((this.lluvia || 0) - this.uLl.value) * Math.min(1, dt * 1.2); this.agua.visible = this.uLl.value > 0.02; this.uBi.value = this.bichos || 0; this.lucier.visible = this.uBi.value > 0.01; this.halos.visible = U.uNoche.value > 0.02; U.uRayo.value *= Math.exp(-dt * 3.5);
    const M = this._M || (this._M = new T.Matrix4()), Q = this._Q || (this._Q = new T.Quaternion()), E = this._E || (this._E = new T.Euler()), S = this._S || (this._S = V(1, 1, 1)); this.aves.forEach((b, i) => { b.a += b.v * dt * (i > 8 ? 0.5 : 1); const x = b.cx + Math.cos(b.a) * b.r, z = b.cz + Math.sin(b.a) * b.r * 0.8, y = b.h + Math.sin(this.t * 0.4 + i) * 0.7, rum = Math.atan2(-Math.sin(b.a) * b.v, Math.cos(b.a) * b.v * 0.8); E.set(0, rum, b.v > 0 ? 0.3 : -0.3); Q.setFromEuler(E); S.setScalar(i > 8 ? 1.05 : 0.72); M.compose(this._P || (this._P = V(0, 0, 0)), Q, S); M.setPosition(x, y, z); this.mAves.setMatrixAt(i, M); }); this.mAves.instanceMatrix.needsUpdate = true;
    if (this.uLl.value > 0.3 && this.foco) for (let i = 0; i < 3; i++) { const x = this.foco.x + (Math.random() - 0.5) * 15, z = this.foco.z + (Math.random() - 0.5) * 15, y = this.altura(x, z); if (y > 0.1) this.chispa(x, y + 0.03, z, { t: 0.32, r0: 0.04, r1: 0.2, a: 0.42, tipo: 2, c: [225, 238, 245] }); }
    const { p, k, c } = this.pp; for (let i = 0; i < this.np; i++) { const q = this.pl[i]; if (q.v > 0) { q.v -= dt; q.vy -= q.g * dt; if (q.roce) { const f = Math.exp(-q.roce * dt); q.vx *= f; q.vy *= f; q.vz *= f; } q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const w = 1 - Math.max(0, q.v) / q.t; p[i * 3] = q.x; p[i * 3 + 1] = q.y; p[i * 3 + 2] = q.z; k[i * 4] = q.r0 + (q.r1 - q.r0) * w; k[i * 4 + 1] = q.a * (w < 0.12 ? w / 0.12 : 1 - (w - 0.12) / 0.88); k[i * 4 + 2] = q.tipo; c[i * 4] = q.c[0]; c[i * 4 + 1] = q.c[1]; c[i * 4 + 2] = q.c[2]; } else k[i * 4 + 1] = k[i * 4] = 0; } for (const a of ['position', 'aK', 'aC']) this.gp.attributes[a].needsUpdate = true;
  }
  pinta() { this.r.render(this.s, this.cam); }
}
export { raw, T };
