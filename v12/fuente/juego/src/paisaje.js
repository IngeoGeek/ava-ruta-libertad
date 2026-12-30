// Lo que se ve a lo lejos: la playa y la ciudad con la Sierra Nevada detrás, o el horizonte abierto. Se mueve despacio con la cámara, como en la vida real.
import * as T from 'three';
import { BASE, raw } from './luz.js';
import { Malla, hx, osc, mez, azar } from './malla.js';
const { sin, cos, PI, abs, max, min, hypot } = Math;
const mat = () => raw(`uniform mat4 viewMatrix,projectionMatrix;uniform vec3 uPo;in vec3 position;in vec4 aN,aC;out vec3 vW,vN,vC;out float vF;void main(){vec3 w=position+uPo;vW=w;vN=aN.xyz/127.;vF=aN.w/100.;vC=pow(aC.rgb/255.,vec3(2.2));gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  BASE + `in vec3 vW,vN,vC;in float vF;void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;float d=smoothstep(-.25,.7,dot(N,uSolD));vec3 o=vC*(mix(uSueC,uCieC,N.y*.5+.5)+uSolC*d*.9);if(uNoc>.4&&vF<.2){float e=step(.93,texture(uRui,floor(vW.xy*1.4)/64.).r)*step(vW.y,14.)*step(-2.,vW.y);o+=e*vec3(2.4,1.5,.6)*uNoc;}float f=clamp(vF+smoothstep(6.,-6.,vW.y)*.18,0.,1.);o=mix(o,mix(uBruC,uMed,smoothstep(10.,60.,vW.y)*.6),f);sal=vec4(salida(olvido(o,vW)),1.);}`, { uPo: { value: new T.Vector3() } }, { side: T.DoubleSide });

function sierra(m, z, x0, x1, alto, c1, c2, nieb, s, nieve = 0, picos = null) {
  const r = azar(s), F = Array.from({ length: 6 }, () => [r() * 6.28, 0.6 + r()]); const h = (x) => { const u = x * 0.018; let v = 0.52 + 0.26 * sin(u * 1.0 + F[0][0]) + 0.15 * sin(u * 2.3 + F[1][0]) + 0.10 * abs(sin(u * 4.1 + F[2][0])) + 0.06 * abs(sin(u * 9.3 + F[3][0])); if (picos) for (const [px, a, k] of picos) v += k * Math.exp(-(((x - px) / a) ** 2)); return max(0.08, v) * alto; };
  m.hueso = nieb; m.sup((u, v) => { const x = x0 + (x1 - x0) * u, H = h(x), q = v ** 0.85; return [x + sin(v * 9 + x * 0.09) * 2.2 * (1 - v), H * q - 7, z + (1 - v) * alto * 0.55 + sin(x * 0.13 + v * 7) * 2.4 * (1 - v * v)]; }, Math.round((x1 - x0) / 5), 9, (u, v) => { const x = x0 + (x1 - x0) * u, y = h(x) * v ** 0.85; if (nieve && y > nieve + 5 * sin(x * 0.21) + 3 * sin(x * 0.53)) return hx('FFFFFF'); return osc(mez(c1, c2, v), 0.92 + 0.1 * sin(x * 0.37 + v * 5)); }, { inv: true }); m.hueso = 0;
}
function palma(m, x, y, z, h, s, n = 9) { m.hueso = n; m.tubo(Array.from({ length: 5 }, (_, i) => { const t = i / 4; return [x + s * t * t, y + h * t, z]; }), (v) => 0.26 - 0.1 * v, '9A7248', 5); for (let i = 0; i < 8; i++) { const a = i * 0.785 + s; m.sup((u, v) => { const w = 0.42 * sin(PI * min(1, v + 0.06)), L = 2.9; return [x + s + cos(a) * L * v - sin(a) * (u - 0.5) * 2 * w, y + h + 0.5 * v - 1.9 * v * v, z + sin(a) * L * v + cos(a) * (u - 0.5) * 2 * w]; }, 1, 5, i % 2 ? '3F9A4C' : '57B457'); } m.hueso = 0; }
function casa(m, x, z, w, h, d, c, t, n = 12) { m.hueso = n; m.caja(x, -1.4, z, w, h, d, c, { base: true }); const y = -1.4 + h, a = w / 2 + 0.35, b = d / 2 + 0.35; m.poli([[x - a, y, z + b], [x + a, y, z + b], [x + a - 0.6, y + 1.5, z], [x - a + 0.6, y + 1.5, z]], t); m.poli([[x + a, y, z - b], [x - a, y, z - b], [x - a + 0.6, y + 1.5, z], [x + a - 0.6, y + 1.5, z]], osc(hx(t), 0.8)); m.poli([[x + a, y, z + b], [x + a, y, z - b], [x + a - 0.6, y + 1.5, z]], osc(hx(t), 0.9)); m.poli([[x - a, y, z - b], [x - a, y, z + b], [x - a + 0.6, y + 1.5, z]], osc(hx(t), 0.9)); const k = max(1, Math.round(w / 2.4)); for (let i = 0; i < k; i++) { const q = x - w / 2 + (w / k) * (i + 0.5); m.caja(q, 0.1, z + d / 2 + 0.03, 0.8, 1.5, 0.06, i % 2 ? '2F7D86' : '7A4A2A', { base: true }); if (h > 4) m.caja(q, 2.7, z + d / 2 + 0.03, 0.8, 1.1, 0.06, '2F7D86', { base: true }); } m.hueso = 0; }

// playa, malecón, casas, catedral y Sierra
export function ciudad() {
  const m = new Malla(), r = azar(41);
  sierra(m, -205, -250, 250, 96, '6F9BC4', '8FB3D6', 58, 5, 74, [[-32, 36, 0.62], [22, 30, 0.68], [88, 46, 0.3]]); sierra(m, -172, -230, 230, 56, '4F8E8E', '6FA8A6', 44, 9, 0, [[60, 50, 0.3], [-90, 40, 0.3]]); sierra(m, -146, -210, 210, 30, '3F8A5E', '63A86A', 30, 14); sierra(m, -128, -190, 190, 17, '5C9C52', '8BBB5C', 20, 21, 0, [[-70, 30, 0.5], [95, 34, 0.55]]);
  // playa
  m.hueso = 10; m.sup((u, v) => { const x = -200 + 400 * u; return [x, -4.9 + 3.6 * v ** 0.7, -92 - 22 * v + 3.4 * sin(x * 0.05) + 1.6 * sin(x * 0.13)]; }, 60, 5, (u, v) => mez('F7E3B4', 'FFF1CC', v), { inv: true }); m.caja(0, -1.6, -118, 400, 0.4, 14, 'E9DEC6'); m.hueso = 0;
  const C = ['FFFDF6', 'FFE9C4', 'F9D9C8', 'DDF1EE', 'FFF3D2', 'F6C8A8', 'E6F0D8'], TE = ['C6573A', 'B9492F', 'D2683F']; let x = -104; while (x < 104) { const w = 6 + r() * 6; if (abs(x + w / 2) > 11) casa(m, x + w / 2, -116 - r() * 5, w, 3.6 + (r() < 0.4 ? 2.4 : 0) + r(), 7, C[(r() * C.length) | 0], TE[(r() * 3) | 0]); x += w + 0.7 + r() * 2.5; }
  // catedral blanca con su torre y su cúpula
  m.hueso = 10; m.caja(0, -1.4, -120, 13, 8.6, 14, 'FFFFFF', { base: true }); m.poli([[-6.5, 7.2, -112.9], [6.5, 7.2, -112.9], [0, 11.4, -112.9]], 'FFFFFF'); m.caja(-7.6, -1.4, -115, 4.4, 13.6, 4.6, 'FFFFFF', { base: true }); m.caja(-7.6, 12.2, -115, 3.4, 2.8, 3.6, 'F4EEDC', { base: true }); m.en(-7.6, 15, -115, () => m.torno([[1.9, 0], [1.5, 1.4], [0, 2.5]], 10, 'F0E6CF')); m.en(2.5, 7.2, -121, () => m.torno([[4, 0], [4, 1.8], [3.3, 4], [1.6, 5.6], [0, 6.1]], 16, 'F0E6CF', { suave: 2 })); m.caja(0, -1.4, -112.8, 2.4, 4.6, 0.3, '7A4A2A', { base: true }); m.en(0, 6.6, -112.75, 90, 0, 0, () => m.torno([[0, 0], [1.3, 0], [1.3, 0.1]], 16, '2F7D86')); for (const s of [-1, 1]) m.caja(s * 4.1, 0.6, -112.8, 1.1, 2.6, 0.3, '2F7D86', { base: true }); m.hueso = 0;
  for (let i = 0; i < 30; i++) { const q = -112 + i * 7.8 + r() * 3; if (abs(q) < 9) continue; palma(m, q, -1.6, -107 - r() * 3, 5.6 + r() * 2.6, (r() - 0.5) * 2.4); } return m;
}
// horizonte de mar abierto con cabos a los lados
export function mar() { const m = new Malla(); sierra(m, -190, -240, -60, 24, '5E94A0', '7FAFB2', 46, 31, 0, [[-190, 40, 0.5]]); sierra(m, -150, -210, -84, 17, '4C8A72', '72A874', 28, 35); sierra(m, -200, 70, 250, 20, '6B9DB0', '88B4C0', 52, 38); return m; }
export class Paisaje {
  constructor(M, tipo = 'ciudad') { this.M = M; const g = (tipo === 'ciudad' ? ciudad() : mar()).geometria(); this.mat = mat(); this.o = new T.Mesh(g, this.mat); this.o.frustumCulled = false; this.o.renderOrder = 3; this.u = this.mat.uniforms.uPo.value; M.esc.add(this.o); M.obj.add(this.o); this.k = 0.9; this.z0 = 0; }
  actualiza(cam) { this.u.set(cam.position.x * 0.8, 0, cam.position.z * this.k + this.z0); }
}
// globos y banderines que flotan junto a la pista
export function globo(m, c1, c2, e = 1) { m.tipo = 9; m.bola(0, 0, 0, 1.5 * e, 1.75 * e, 1.5 * e, c1, 20, 14); m.tipo = 8; m.torno([[0.28, -1.95], [0.5, -1.72], [0.2, -1.6]].map(([r, y]) => [r * e, y * e]), 12, c2); m.capsula([0, -1.9 * e, 0], [0.2, -5 * e, 0], 0.03, 0.03, 'FFFFFF', 5); m.tipo = 0; }
export { palma, casa };
void hypot;
