// Cielo, mar de nubes, nubes de bulto y luz de cada momento del día.
import * as T from 'three';
import { U, BASE, raw, lin } from './luz.js';

const H = (sol, solC, sk, cie, ck, sue, uk, bru, brS, cen, med, hor, nubC, nubS, bd, ex, sat, noc = 0) => ({ sol, solC, sk, cie, ck, sue, uk, bru, brS, cen, med, hor, nubC, nubS, bd, ex, sat, noc });
// dirección del sol (oriente, arriba, sur) y colores
export const HORAS = {
  alba: H([0.62, 0.62, 0.42], '#FFDCAE', 2.7, '#A8C9EA', 0.95, '#D8A07A', 0.62, '#F6DDD0', '#FFE3B4', '#5C9FD8', '#A9D3EA', '#FFE2C8', '#FFF6EA', '#B9B2D8', 0.0085, 0.66, 1.1),
  dia: H([0.42, 0.8, 0.44], '#FFF0D2', 2.7, '#9CCDF2', 0.92, '#CDB17E', 0.58, '#CFEDF4', '#FFF4DA', '#2A8FDB', '#74CBF2', '#CFF1F6', '#FFFFFF', '#9DBDEB', 0.0085, 0.62, 1.1),
  paramo: H([-0.38, 0.8, 0.5], '#F6F2E4', 2.05, '#B4D2DA', 1.12, '#A9AE92', 0.6, '#D3E3E2', '#F2F2E2', '#6FA6BE', '#A9CFD6', '#E1EEEA', '#F7FBFA', '#9DB6C0', 0.0125, 0.7, 1.04),
  ocaso: H([-0.72, 0.5, 0.42], '#FFC078', 2.9, '#B59BD8', 0.92, '#D98A62', 0.68, '#F3BFA6', '#FFD08A', '#5E62B4', '#D98FB0', '#FFC78E', '#FFE3C6', '#A87FBE', 0.009, 0.68, 1.1),
  noche: H([-0.36, 0.78, 0.5], '#A9BEFF', 1.05, '#5E78C8', 0.74, '#3A4684', 0.6, '#33457F', '#5D74B8', '#0D1540', '#22336F', '#4B62A6', '#8FA3DC', '#2C3B78', 0.0095, 1.0, 1.08, 1),
  fiesta: H([0.5, 0.76, 0.46], '#FFEBC4', 2.8, '#A6D9F4', 1.02, '#D9B178', 0.62, '#E3EFEA', '#FFEFC8', '#2E86D2', '#86D0EC', '#FFF0D0', '#FFFFFF', '#B4BCE4', 0.008, 0.64, 1.12),
};
// colores que deben verse en pantalla tal cual: se deshace el revelado que hace salida()
const des = (h, ex, k = 1) => { const c = lin(h), f = (y) => { y = Math.min(0.965, y * k); const a = 2.51 - 2.43 * y, b = 0.03 - 0.59 * y; return (-b + Math.sqrt(b * b + 4 * a * 0.14 * y)) / (2 * a) / ex; }; return c.set(f(c.x), f(c.y), f(c.z)); };
export function pasa(h) {   // estado completo de una hora, para poder mezclar dos
  const v = new T.Vector3(...h.sol).normalize(); return { solD: v, solC: lin(h.solC, h.sk), cie: lin(h.cie, h.ck), sue: lin(h.sue, h.uk), bru: des(h.bru, h.ex), brS: des(h.brS, h.ex), cen: des(h.cen, h.ex), med: des(h.med, h.ex), hor: des(h.hor, h.ex), nubC: des(h.nubC, h.ex), nubS: des(h.nubS, h.ex), bd: h.bd, ex: h.ex, sat: h.sat, noc: h.noc };
}
const K = [['solD', 'uSolD'], ['solC', 'uSolC'], ['cie', 'uCieC'], ['sue', 'uSueC'], ['bru', 'uBruC'], ['brS', 'uBruS'], ['cen', 'uCen'], ['med', 'uMed'], ['hor', 'uHor'], ['nubC', 'uNubC'], ['nubS', 'uNubS']];
export function ponHora(a, b = a, t = 0) { for (const [k, u] of K) U[u].value.copy(a[k]).lerp(b[k], t); U.uSolD.value.normalize(); const m = (k) => a[k] + (b[k] - a[k]) * t; U.uBru.value.x = m('bd'); U.uExp.value = m('ex'); U.uSat.value = m('sat'); U.uNoc.value = m('noc'); }

export class Cielo {
  constructor(esc) {
    const domo = new T.Mesh(new T.SphereGeometry(1, 32, 20), raw('uniform mat4 viewMatrix,projectionMatrix;in vec3 position;out vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*50.,1.);gl_Position=p.xyww;}',
      BASE + `in vec3 vD;float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}void main(){vec3 d=normalize(vD);float h=d.y;vec3 c=mix(mix(uHor,uMed,smoothstep(-.02,.24,h)),uCen,smoothstep(.16,.85,h));float s=max(dot(d,uSolD),0.);c=mix(c,uBruS,pow(s,5.)*.42*(1.-uNoc));
      c+=uSolC*(smoothstep(.9988,.9994,s)*1.6+pow(s,220.)*.35)*(1.-uNoc*.4);
      if(h>.01){vec2 p=d.xz/(h+.16)*.055+vec2(uT*.0011,0.);float n=texture(uRui,p).g*.62+texture(uRui,p*2.7+.31).g*.26+texture(uRui,p*7.1).b*.12;float l=texture(uRui,p+uSolD.xz*.012).g;float k=smoothstep(.5,.68,n)*smoothstep(.01,.16,h);c=mix(c,mix(uNubS,uNubC,smoothstep(-.06,.09,n-l+.03))*mix(1.,.5,uNoc),k*.86);}
      if(uNoc>.01){vec3 q=floor(d*170.);float e=step(.9972,hh(q))*smoothstep(.05,.3,h);c+=e*vec3(.9,.95,1.)*(.55+.45*sin(uT*2.+hh(q+3.)*40.))*uNoc;}sal=vec4(salida(mix(uBruC,c,smoothstep(-.10,.03,h))),1.);}`, {}, { depthWrite: false, depthTest: true, side: T.BackSide }));
    domo.frustumCulled = false; domo.renderOrder = 5; esc.add(domo); this.domo = domo;
    // mar de nubes: una sábana ondulada que sigue a la cámara
    const g = new T.PlaneGeometry(190, 190, 76, 76); g.rotateX(-Math.PI / 2); this.uCe = { value: new T.Vector2() };
    const rel = `float nb(vec2 p){return textureLod(uRui,p*.0125+vec2(uT*.0006,uT*.0004),0.).g*.66+textureLod(uRui,p*.031-vec2(uT*.0011,0.),0.).g*.34;}`;
    const mar = new T.Mesh(g, raw(`uniform mat4 viewMatrix,projectionMatrix;uniform vec2 uCe;uniform sampler2D uRui;uniform float uT;in vec3 position;out vec3 vW;${rel}void main(){vec3 w=position+vec3(uCe.x,0.,uCe.y);float n=nb(w.xz);w.y=-16.+smoothstep(.34,.7,n)*8.5;vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      BASE + `in vec3 vW;${rel}void main(){vec2 p=vW.xz;float a=nb(p),f=texture(uRui,p*.042+uT*.0012).g,b=nb(p+uSolD.xz*3.2),fb=texture(uRui,p*.042+uT*.0012+uSolD.xz*.03).g;float l=clamp(.5+(a-b)*4.6+(f-fb)*.7+(a-.5)*.9,0.,1.);l=l*l*(3.-2.*l);vec3 c=mix(uNubS,uNubC,l);vec3 d=vW-cameraPosition;float L=length(d);float k=1.-exp(-pow(L*uBru.x*.95,2.2));float s=pow(max(dot(d/L,uSolD),0.),4.);sal=vec4(salida(mix(c,mix(uBruC,uBruS,s),k)),1.);}`, { uCe: this.uCe }));
    mar.frustumCulled = false; mar.renderOrder = 4; esc.add(mar); this.mar = mar;
    // nubes de bulto alrededor de las islas
    const b = new T.IcosahedronGeometry(1, 3); b.deleteAttribute('uv'); this.nMax = 150; const nu = new T.InstancedMesh(b, raw(`uniform mat4 viewMatrix,projectionMatrix;uniform float uT;uniform sampler2D uRui;in vec3 position;in mat4 instanceMatrix;out vec3 vW,vN;out float vK;void main(){vec3 n=position;float r=textureLod(uRui,n.xy*.31+n.z*.17+instanceMatrix[3].xz*.13,0.).g;vec4 w=instanceMatrix*vec4(n*(.82+r*.42),1.);w.x+=sin(uT*.07+instanceMatrix[3].z)*1.2;vW=w.xyz;vN=normalize(mat3(instanceMatrix)*n);vK=instanceMatrix[3].y;gl_Position=projectionMatrix*viewMatrix*w;}`,
      BASE + `in vec3 vW,vN;in float vK;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);float f=max(dot(N,V),0.),n=texture(uRui,vW.xy*.09+vW.z*.05).g;float l=smoothstep(-.55,.75,dot(N,uSolD)+(n-.5)*.9);vec3 c=mix(uNubS,uNubC,l)*(1.+.05*l);float a=smoothstep(.02,.5,f+(n-.5)*.35);vec3 d=vW-cameraPosition;float L=length(d);float k=1.-exp(-pow(L*uBru.x*.9,2.));c=mix(c,uBruC,max(k,smoothstep(-5.,-13.,vW.y)*.85));sal=vec4(salida(c),a*.94);}`, {}, { transparent: true, depthWrite: false }), this.nMax);
    nu.frustumCulled = false; nu.count = 0; nu.renderOrder = 6; esc.add(nu); this.nubes = nu; this.M = new T.Matrix4(); this.k = 0;
  }
  limpia() { this.k = 0; this.nubes.count = 0; }
  // un cúmulo: varias bolas juntas, planas por debajo
  cumulo(x, y, z, t, rnd, n = 7) { const q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(); for (let i = 0; i < n && this.k < this.nMax; i++) { const a = rnd() * 6.283, r = i ? Math.sqrt(rnd()) * t : 0, k = t * (i ? 0.42 + rnd() * 0.36 : 0.78); p.set(x + Math.cos(a) * r * 1.5, y + k * 0.28 + rnd() * t * 0.12, z + Math.sin(a) * r * 0.8); s.set(k * 1.25, k * 0.78, k); this.nubes.setMatrixAt(this.k++, this.M.compose(p, q, s)); } this.nubes.count = this.k; this.nubes.instanceMatrix.needsUpdate = true; }
  actualiza(cam) { this.uCe.value.set(Math.round(cam.position.x / 2.5) * 2.5, Math.round((cam.position.z - 18) / 2.5) * 2.5); }
}
