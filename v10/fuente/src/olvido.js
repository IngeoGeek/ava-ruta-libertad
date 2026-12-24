// El Olvido: niebla gris con ojos que borra los colores. Y las olas de luz que los devuelven cuando ayudas a alguien.
import { Points, BufferGeometry, BufferAttribute, Vector3, Vector4 } from 'three';
import { U, GLUZ, raw } from './escena.js';
const { sin, cos, PI, min, max, sqrt, random } = Math;

export class Olvido {
  constructor(esc) {
    this.esc = esc; const n = 34, P = new Float32Array((n + 2) * 4), K = new Float32Array(n + 2); for (let i = 0; i < n; i++) { const h = 1 - (i / (n - 1)) * 2, r = sqrt(1 - h * h), a = i * 2.39996, cola = i > n - 9, q = (i - n + 9) / 9; P.set(cola ? [0.5 * sin(q * 5), -0.9 - q * 1.5, 0.3 * cos(q * 4), 0.95 - q * 0.62] : [r * sin(a) * 1.02, h * 0.86, r * cos(a) * 0.72, 1.12 + 0.3 * random()], i * 4); K[i] = i * 0.73; }
    for (const s of [0, 1]) { P.set([s ? 0.36 : -0.36, 0.14, 1.0, 0.3], (n + s) * 4); K[n + s] = -1 - s; } const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(P, 4)); g.setAttribute('aK', new BufferAttribute(K, 1));
    this.u = { uO: { value: new Vector3() }, uS: { value: 1 }, uA: { value: 0 }, uM: { value: new Vector3(0, 0, 1) }, uD: { value: 0 } };
    this.me = new Points(g, raw(`uniform mat4 viewMatrix,projectionMatrix;uniform vec3 uO,uM;uniform float uS,uT,uPix,uD;in vec4 position;in float aK;out float vK;out float vS;void main(){vec3 p=position.xyz;float f=uT*1.1+aK;if(aK>=0.){p+=vec3(sin(f*1.3),cos(f*1.1),sin(f*.9+2.))*.13;p*=1.+uD*2.2*fract(aK*.37);p.y+=uD*2.*fract(aK*.61);}vec3 z=normalize(uM),x=normalize(cross(vec3(0.,1.,0.),z)),y=vec3(0.,1.,0.);vec3 w=uO+(x*p.x+y*p.y+z*p.z)*uS;w.y+=sin(uT*1.4)*.12*uS;vec4 m=viewMatrix*vec4(w,1.);if(aK<0.)m.z+=.55*uS;gl_Position=projectionMatrix*m;gl_PointSize=min(uPix*position.w*uS*2./max(-m.z,.4),900.);vK=aK;vS=fract(aK*.619);}`,
      GLUZ + `in float vK,vS;uniform float uA,uD;void main(){vec2 q=gl_PointCoord-.5;if(vK<0.){float pa=smoothstep(.05,.12,abs(fract(uT*.21)-.5)*2.-.0+(.0));vec2 e=q/vec2(.23,.44*max(pa,.12));float a=1.-smoothstep(.86,1.04,length(e));if(a<.02)discard;sal=vec4(1.,1.,.93,a*uA*(1.-uD));return;}float r=length(q)*2.;float n=texture(uRuido,q*.55+vS+uT*.012).g;float a=smoothstep(1.,.12,r+(n-.5)*.5);a*=a*.62*uA*(1.-uD);if(a<.008)discard;vec3 c=mix(vec3(.17,.18,.25),vec3(.52,.54,.62),clamp(n*1.35-.35-q.y*.7,0.,1.));sal=vec4(c,a);}`, this.u, { transparent: true, depthWrite: false })); this.me.frustumCulled = false; this.me.renderOrder = 8; this.me.visible = false; esc.s.add(this.me); this.k = 0; this.kD = 0; this.pos = new Vector3(); this.des = null; this.tam = 1; this.mira = null;
  }
  // aparece en un punto del mundo; tam: metros de radio
  pon(x, y, z, tam = 1) { this.pos.set(x, y, z); this.des = null; this.kD = 0; this.u.uD.value = 0; this.tam = tam; this.quiere = 1; }
  ve(x, y, z) { this.des = [x, y, z]; }
  // se deshace en jirones
  huye() { this.quiere = 0; this.desh = true; }
  oculta() { this.quiere = 0; this.k = 0; this.me.visible = false; this.desh = false; }
  actualiza(dt) { this.k += ((this.quiere ? 1 : this.desh ? 1 : 0) - this.k) * min(1, dt * 2.4); if (this.desh) { this.kD = min(1, this.kD + dt * 0.75); if (this.kD >= 1) { this.desh = false; this.k = 0; } } this.me.visible = this.k > 0.02; if (!this.me.visible) return; if (this.des) { const [x, y, z] = this.des, k = min(1, dt * 1.3); this.pos.x += (x - this.pos.x) * k; this.pos.y += (y - this.pos.y) * k; this.pos.z += (z - this.pos.z) * k; } const m = this.mira || this.esc.cam.position; this.u.uO.value.copy(this.pos); this.u.uM.value.set(m.x - this.pos.x, 0, m.z - this.pos.z + 1e-4); this.u.uS.value = this.tam * (0.7 + 0.3 * this.k); this.u.uA.value = min(1, this.k * 1.1); this.u.uD.value = this.kD * this.kD; }
}

// ---------------------------------------------------------------- círculos de color que crecen al ayudar a un personaje
export class Color {
  constructor(esc) { this.esc = esc; this.L = []; this.f = 0; this.fq = 0; this.cielo = 0; }
  // fuerza: cuánto gris hay fuera de los círculos (0 a 1)
  gris(f, ya = false) { this.fq = f; if (ya) this.f = f; }
  limpia() { this.L = []; U.uOl.value.forEach((v) => v.set(0, 0, 0, 0)); }
  // luz en el plano del motor (x, y): crece hasta r
  luz(x, y, r, ya = false) { const z = -y; if (this.L.length >= 6) { const c = this.L.reduce((a, b) => (a.r < b.r ? a : b)); this.L = this.L.filter((q) => q !== c); } const o = { x, z, r, v: ya ? r : 0, b: ya ? 0 : 1 }; this.L.push(o); return o; }
  get listo() { return this.L.every((o) => o.v >= o.r - 0.05); }
  actualiza(dt) {
    this.f += (this.fq - this.f) * min(1, dt * 1.6); let ar = 0; for (const o of this.L) { if (o.v < o.r) { o.v = min(o.r, o.v + dt * (3.2 + o.r * 0.42)); if (random() < 0.7) { const a = random() * 2 * PI, x = o.x + o.v * sin(a), z = o.z + o.v * cos(a); this.esc.chispa(x, this.esc.altura(x, z) + 0.2 + random() * 1.6, z, { t: 1.1, vy: 1.1, r0: 0.2, r1: 0.02, c: [255, 214, 110], tipo: 1 }); } } else o.b = max(0, o.b - dt * 0.9); ar += o.v * o.v; }
    const q = max(0, 1 - ar / 2600); this.cielo += (q - this.cielo) * min(1, dt * 0.8); U.uOk.value.set(this.f, this.f * this.cielo); for (let i = 0; i < 6; i++) { const o = this.L[i], v = U.uOl.value[i]; if (o) v.set(o.x, o.z, o.v, o.b); else v.set(0, 0, 0, 0); }
  }
}
export { Vector4 };
