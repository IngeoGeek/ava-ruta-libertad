// Cielo, mar de la bahía, espuma y luz de cada momento del día.
import * as T from 'three';
import { U, BASE, raw, lin } from './luz.js';

const H = (sol, solC, sk, cie, ck, sue, uk, bru, brS, cen, med, hor, nubC, nubS, bd, ex, sat, noc, m1, m2) => ({ sol, solC, sk, cie, ck, sue, uk, bru, brS, cen, med, hor, nubC, nubS, bd, ex, sat, noc, m1, m2 });
// dirección del sol (oriente, arriba, sur) y colores; al final, agua baja y agua honda
export const HORAS = {
  dia: H([0.46, 0.8, 0.40], '#FFF1D4', 2.75, '#A6D6F7', 1.12, '#D9C08A', 0.66, '#CFEFF7', '#FFF6DE', '#1E8FE6', '#66CBF7', '#CFF3FA', '#FFFFFF', '#A5C6F0', 0.0056, 0.485, 1.25, 0, '#34DCD2', '#0C86BE'),
  manana: H([0.62, 0.66, 0.38], '#FFE3B8', 2.8, '#B5D8F5', 0.98, '#E3B98A', 0.68, '#FCE9D6', '#FFEBC0', '#3E9BE4', '#8FD6F2', '#FFEBD2', '#FFFAF0', '#C2BDE2', 0.0060, 0.50, 1.23, 0, '#54DCCB', '#1C93BC'),
  tarde: H([-0.62, 0.56, 0.42], '#FFC987', 3.0, '#BFA6E2', 0.95, '#E39A6A', 0.72, '#FAD0AC', '#FFDC98', '#4B7FD6', '#F0A9B4', '#FFD7A0', '#FFEACB', '#C58FBE', 0.0064, 0.53, 1.22, 0, '#4FC9C4', '#2A6FAE'),
  olvido: H([-0.35, 0.78, 0.5], '#F1E4FF', 2.2, '#A9A6E6', 1.0, '#8E7FB0', 0.7, '#B9B2E2', '#E6D6F7', '#5A57B8', '#9A92DA', '#D2C8F0', '#F2EBFF', '#8E86C8', 0.0085, 0.68, 1.12, 0.12, '#5CB6D6', '#3B4FA6'),
  noche: H([-0.34, 0.80, 0.48], '#B7C8FF', 1.35, '#6A84D4', 0.86, '#4A5596', 0.66, '#3A4F92', '#6E86CC', '#0E1748', '#253A7C', '#5570B4', '#97ABE2', '#33448A', 0.0072, 1.0, 1.14, 1, '#2C7FB0', '#12306E'),
};
// colores que deben verse en pantalla tal cual: se deshace el revelado que hace salida()
const des = (h, ex, k = 1) => { const c = lin(h), f = (y) => { y = Math.min(0.965, y * k); const a = 2.51 - 2.43 * y, b = 0.03 - 0.59 * y; return (-b + Math.sqrt(b * b + 4 * a * 0.14 * y)) / (2 * a) / ex; }; return c.set(f(c.x), f(c.y), f(c.z)); };
export function pasa(h) { const v = new T.Vector3(...h.sol).normalize(); return { solD: v, solC: lin(h.solC, h.sk), cie: lin(h.cie, h.ck), sue: lin(h.sue, h.uk), bru: des(h.bru, h.ex), brS: des(h.brS, h.ex), cen: des(h.cen, h.ex), med: des(h.med, h.ex), hor: des(h.hor, h.ex), nubC: des(h.nubC, h.ex), nubS: des(h.nubS, h.ex), m1: lin(h.m1), m2: lin(h.m2), bd: h.bd, ex: h.ex, sat: h.sat, noc: h.noc }; }
const MAR = { uM1: { value: lin('#3FE0D6') }, uM2: { value: lin('#0F8FC4') }, uMy: { value: -5 }, uCe: { value: new T.Vector2() } };
const K = [['solD', 'uSolD'], ['solC', 'uSolC'], ['cie', 'uCieC'], ['sue', 'uSueC'], ['bru', 'uBruC'], ['brS', 'uBruS'], ['cen', 'uCen'], ['med', 'uMed'], ['hor', 'uHor'], ['nubC', 'uNubC'], ['nubS', 'uNubS']];
export function ponHora(a, b = a, t = 0) { for (const [k, u] of K) U[u].value.copy(a[k]).lerp(b[k], t); MAR.uM1.value.copy(a.m1).lerp(b.m1, t); MAR.uM2.value.copy(a.m2).lerp(b.m2, t); U.uSolD.value.normalize(); const m = (k) => a[k] + (b[k] - a[k]) * t; U.uBru.value.x = m('bd'); U.uBru.value.y = -60; U.uExp.value = m('ex'); U.uSat.value = m('sat'); U.uNoc.value = m('noc'); }

export class Cielo {
  constructor(esc) {
    const domo = new T.Mesh(new T.SphereGeometry(1, 32, 20), raw('uniform mat4 viewMatrix,projectionMatrix;in vec3 position;out vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*50.,1.);gl_Position=p.xyww;}',
      BASE + `in vec3 vD;float hh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}void main(){vec3 d=normalize(vD);float h=d.y;vec3 c=mix(mix(uHor,uMed,smoothstep(-.02,.22,h)),uCen,smoothstep(.14,.8,h));float s=max(dot(d,uSolD),0.);c=mix(c,uBruS,pow(s,5.)*.38*(1.-uNoc));
      c+=uSolC*(smoothstep(.9988,.9994,s)*1.6+pow(s,220.)*.35)*(1.-uNoc*.4);
      if(h>.01){vec2 p=d.xz/(h+.16)*.055+vec2(uT*.0014,0.);float n=texture(uRui,p).g*.62+texture(uRui,p*2.7+.31).g*.26+texture(uRui,p*7.1).b*.12;float l=texture(uRui,p+uSolD.xz*.012).g;float k=smoothstep(.52,.62,n)*smoothstep(.02,.16,h);c=mix(c,mix(uNubS,uNubC,smoothstep(-.06,.07,n-l+.03))*mix(1.,.5,uNoc),k*.9);}
      if(uNoc>.3){vec3 q=floor(d*170.);float e=step(.9972,hh(q))*smoothstep(.05,.3,h);c+=e*vec3(.9,.95,1.)*(.55+.45*sin(uT*2.+hh(q+3.)*40.))*uNoc;}sal=vec4(salida(mix(uBruC,c,smoothstep(-.03,.05,h))),1.);}`, {}, { depthWrite: false, depthTest: true, side: T.BackSide }));
    domo.frustumCulled = false; domo.renderOrder = 5; esc.add(domo); this.domo = domo;
    // el mar: turquesa cerca de la orilla, hondo a lo lejos, con destellos y encajes de espuma
    const g = new T.PlaneGeometry(420, 420, 1, 1); g.rotateX(-Math.PI / 2);
    const mar = new T.Mesh(g, raw(`uniform mat4 viewMatrix,projectionMatrix;uniform vec2 uCe;uniform float uMy;in vec3 position;out vec3 vW;void main(){vec3 w=position+vec3(uCe.x,uMy,uCe.y);vW=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
      BASE + `uniform vec3 uM1,uM2;in vec3 vW;float cel(vec2 p){vec2 i=floor(p),f=fract(p);float m=1.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y));vec2 h=texture(uRui,(i+g+.5)/256.).ra;h=.5+.42*sin(uT*.9+6.2831*h);m=min(m,length(g+h-f));}return m;}
      void main(){vec2 p=vW.xz;vec3 d=vW-cameraPosition;float L=length(d);vec3 V=-d/L;float lej=smoothstep(16.,120.,L);float n1=texture(uRui,p*.021+vec2(uT*.006,uT*.004)).g,n2=texture(uRui,p*.047-vec2(uT*.009,-uT*.003)).g,n3=texture(uRui,p*.13+vec2(uT*.012,0.)).b;vec3 N=normalize(vec3((n1+n2*.7+n3*.35-1.02)*.55,1.,(n2+n1*.5-n3*.3-.62)*.55));
      vec3 c=mix(uM1,uM2,clamp(smoothstep(8.,95.,L)*.85+(n1-.5)*.55,0.,1.));float s=sombra(vW,vec3(0.,1.,0.));vec3 o=c*(uCieC*.82+uSolC*mix(.42,.60,s));float e=cel(p*.27+vec2(n1,n2)*.9);float en=smoothstep(.60,.74,e+(n3-.5)*.12)*(1.-lej)*.34;o=mix(o,(uCieC*.7+uSolC*.42)*vec3(.9,1.,1.),en);float f=pow(1.-max(dot(N,V),0.),4.);o=mix(o,mix(uHor,uMed,.45),f*.55);vec3 h=normalize(V+uSolD);o+=uSolC*pow(max(dot(N,h),0.),210.)*1.6*s;o+=uSolC*pow(max(dot(normalize(N+vec3((n3-.5)*.7,0.,(n2-.5)*.7)),h),0.),420.)*2.*s;
      if(uNoc>.01)for(int i=0;i<5;i++){vec3 q=uLuz[i].xyz-vW;float l2=dot(q,q);o+=(c*.6+.16)*uLuzC*uLuz[i].w/(1.+l2*.06)*smoothstep(700.,60.,l2);}o=olvido(o,vW);float k=1.-exp(-pow(L*uBru.x*1.15,2.2));float su=pow(max(dot(d/L,uSolD),0.),4.);sal=vec4(salida(mix(o,mix(uBruC,uBruS,su),k)),1.);}`, MAR));
    mar.frustumCulled = false; mar.renderOrder = 4; esc.add(mar); this.mar = mar;
    // espuma donde las patas entran al agua
    const q = new T.PlaneGeometry(2, 2); q.rotateX(-Math.PI / 2); this.nE = 220; const es = new T.InstancedMesh(q, raw(`uniform mat4 viewMatrix,projectionMatrix;uniform float uMy;in vec3 position;in mat4 instanceMatrix;out vec2 vP;out vec3 vW;out float vF;void main(){vP=position.xz;vec4 w=instanceMatrix*vec4(position,1.);w.y=uMy+.03;vF=instanceMatrix[3].x*3.1+instanceMatrix[3].z;vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
      BASE + `in vec2 vP;in vec3 vW;in float vF;void main(){float d=length(vP),a=atan(vP.y,vP.x);float n=texture(uRui,vec2(a*.32+vF,uT*.03)).g,m=texture(uRui,vW.xz*.16+uT*.02).b;float r=.52+.05*sin(uT*1.6+vF);float k=smoothstep(r-.09,r-.02,d+(n-.5)*.2)*smoothstep(r+.10,r+.02,d+(n-.5)*.24);float k2=smoothstep(.0,.04,abs(fract(uT*.28+vF)-0.))*smoothstep(.05,.0,abs(d-(.55+.42*fract(uT*.28+vF))+(m-.5)*.08))*(1.-fract(uT*.28+vF));vec3 c=(uCieC*.8+uSolC*.5);c=olvido(c,vW);sal=vec4(salida(bruma(c,vW)),max(k*.85,k2*.5));}`, { uMy: MAR.uMy }, { transparent: true, depthWrite: false }), this.nE);
    es.frustumCulled = false; es.count = 0; es.renderOrder = 6; esc.add(es); this.esp = es; this.kE = 0;
    // nubes de bulto en el horizonte
    const b = new T.IcosahedronGeometry(1, 3); b.deleteAttribute('uv'); this.nMax = 90; const nu = new T.InstancedMesh(b, raw(`uniform mat4 viewMatrix,projectionMatrix;uniform float uT;uniform sampler2D uRui;in vec3 position;in mat4 instanceMatrix;out vec3 vW,vN;void main(){vec3 n=position;float r=textureLod(uRui,n.xy*.31+n.z*.17+instanceMatrix[3].xz*.13,0.).g;vec4 w=instanceMatrix*vec4(n*(.82+r*.42),1.);w.x+=sin(uT*.05+instanceMatrix[3].z)*2.;vW=w.xyz;vN=normalize(mat3(instanceMatrix)*n);gl_Position=projectionMatrix*viewMatrix*w;}`,
      BASE + `in vec3 vW,vN;void main(){vec3 N=normalize(vN),V=normalize(cameraPosition-vW);float f=max(dot(N,V),0.),n=texture(uRui,vW.xy*.05+vW.z*.03).g;float l=smoothstep(-.5,.7,dot(N,uSolD)+(n-.5)*.7);vec3 c=mix(uNubS,uNubC,l);float a=smoothstep(.02,.42,f+(n-.5)*.3);c=mix(c,uBruC,.18);sal=vec4(salida(olvido(c,vW)),a*.96);}`, {}, { transparent: true, depthWrite: false }), this.nMax);
    nu.frustumCulled = false; nu.count = 0; nu.renderOrder = 7; esc.add(nu); this.nubes = nu; this.M = new T.Matrix4(); this.k = 0;
  }
  limpia() { this.k = 0; this.nubes.count = 0; this.kE = 0; this.esp.count = 0; }
  nivel(y) { MAR.uMy.value = y; }
  espuma(x, z, r, r2 = r) { if (this.kE >= this.nE) return; this.M.makeScale(r * 2, 1, r2 * 2).setPosition(x, 0, z); this.esp.setMatrixAt(this.kE++, this.M); this.esp.count = this.kE; this.esp.instanceMatrix.needsUpdate = true; }
  cumulo(x, y, z, t, rnd, n = 7) { const q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3(); for (let i = 0; i < n && this.k < this.nMax; i++) { const a = rnd() * 6.283, r = i ? Math.sqrt(rnd()) * t : 0, k = t * (i ? 0.42 + rnd() * 0.36 : 0.78); p.set(x + Math.cos(a) * r * 1.6, y + k * 0.28 + rnd() * t * 0.12, z + Math.sin(a) * r * 0.8); s.set(k * 1.25, k * 0.78, k); this.nubes.setMatrixAt(this.k++, this.M.compose(p, q, s)); } this.nubes.count = this.k; this.nubes.instanceMatrix.needsUpdate = true; }
  actualiza(cam) { MAR.uCe.value.set(cam.position.x, cam.position.z - 60); }
}
export { MAR };
