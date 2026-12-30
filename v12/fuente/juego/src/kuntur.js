// Kuntur, la mascota: cóndor joven con cabeza grande, ojos expresivos, collar de plumas y la brújula del cronista al cuello.
import { hx, osc, mez } from './malla.js';
const { sin, cos, PI, max, min, abs } = Math;
const AZ = '27315A', AZ2 = '38467A', NO = '182042', CR = 'FFF8EA', CR2 = 'EFE4CF', NA = 'FF9F2E', CO = 'F0735C', OR = 'F6B32C';
export const Y0 = 1.195;   // centro de la cabeza: el mismo origen que usa el sombreador para dibujar el rostro
//            cadera        cuerpo        cabeza        ala izq (hombro, codo)      ala der                     pata izq                    pata der                      cola             pico          brújula
export const PIV_AVE = [[0, 0.2, 0], [0, 0.24, 0], [0, 0.93, 0], [0.225, 0.8, 0], [0.47, 0.8, 0], [-0.225, 0.8, 0], [-0.47, 0.8, 0], [0.135, 0.2, 0], [0.135, 0.07, 0], [-0.135, 0.2, 0], [-0.135, 0.07, 0], [0, 0.34, -0.2], [0, 1.065, 0.28], [0, 0.86, 0.2]];
export const PAD_AVE = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9, 1, 2, 1];

// pluma suave: tres tramos, con la luz de la bola que cubre. Es lo que lo hace ver esponjado
function pluma(m, P, N, T, L, W, c, c2) {
  const S = [N[1] * T[2] - N[2] * T[1], N[2] * T[0] - N[0] * T[2], N[0] * T[1] - N[1] * T[0]], q = (t, w, u) => [0, 1, 2].map((i) => P[i] + T[i] * L * t + S[i] * W * w + N[i] * u * W);
  const A = m._v(q(0, 0, 0), N, c), B = m._v(q(0.42, 0.5, 0.05), N, c), C = m._v(q(0.42, -0.5, 0.05), N, c), D = m._v(q(0.45, 0, 0.26), N, c2), E = m._v(q(0.8, 0.3, 0.02), N, c2), F = m._v(q(0.8, -0.3, 0.02), N, c2), G = m._v(q(1, 0, -0.06), N, c2);
  m.i.push(A, D, B, A, C, D, B, D, E, C, F, D, D, G, E, D, F, G);
}
// cubre un elipsoide con plumas en filas, todas hacia abajo como en un ave
function plumaje(m, x, y, z, rx, ry, rz, filas, L, W, col, { a0 = 0, a1 = 2 * PI, h0 = 0.95, h1 = -0.85, abre = 0.32, sal = 0.97, deja = null } = {}) {
  for (let j = 0; j < filas; j++) { const h = h0 + (h1 - h0) * (j / (filas - 1)), q = Math.sqrt(max(0, 1 - h * h)), n = max(5, Math.round(((a1 - a0) * q * (rx + rz) / 2) / (W * 0.62))); for (let i = 0; i < n; i++) { const a = a0 + ((i + (j % 2) * 0.5) / n) * (a1 - a0), N0 = [q * sin(a), h, q * cos(a)]; if (deja && deja(N0)) continue; const P = [x + N0[0] * rx * sal, y + N0[1] * ry * sal, z + N0[2] * rz * sal]; let N = [N0[0] / rx, N0[1] / ry, N0[2] / rz]; let l = Math.hypot(...N); N = N.map((w) => w / l); let T = [-N[0] * -N[1], -1 + N[1] * N[1], -N[2] * -N[1]]; T = [N[0] * N[1], N[1] * N[1] - 1, N[2] * N[1]]; l = Math.hypot(...T) || 1; T = T.map((w, k) => w / l + N[k] * abre); l = Math.hypot(...T); T = T.map((w) => w / l); const k = 0.9 + 0.2 * abs(sin(i * 12.9 + j * 7.7)), [c, c2] = col(N0, j, i); pluma(m, P, N, T, L * k, W, c, c2); } }
}
const cc = (h, k = 1) => osc(hx(h), k);

export function condor(m) {
  // cuerpo de huevo, muy redondo, cubierto de plumas azules; el pecho lleva plumón claro
  m.con(1, () => {
    m.bola(0, 0.5, -0.01, 0.335, 0.36, 0.31, AZ, 22, 16);
    plumaje(m, 0, 0.5, -0.01, 0.345, 0.37, 0.32, 9, 0.155, 0.13, (N, j, i) => { const f = max(0, N[2]), p = f > 0.52 && abs(N[0]) < 0.62 && N[1] < 0.62 ? min(1, (f - 0.52) * 5) : 0, k = 0.92 + 0.16 * ((i * 7 + j * 3) % 3) / 2; return [osc(mez(hx(AZ), hx('8C9AC9'), p * 0.75), k), osc(mez(hx('3C4A80'), hx('C9D3F0'), p * 0.85), k)]; }, { h0: 0.72, h1: -0.88 });
    // collar de plumón blanco, bien esponjado: es la seña del cóndor
    m.bola(0, 0.86, 0, 0.27, 0.11, 0.26, CR2, 20, 9);
    for (let j = 0; j < 5; j++) { const n = 21 - j, r0 = 0.285 - 0.018 * j, y = 0.775 + j * 0.042; for (let i = 0; i < n; i++) { const a = ((i + (j % 2) * 0.5) / n) * 2 * PI, N = [sin(a) * 0.8, 0.5 + j * 0.07, cos(a) * 0.8], l = Math.hypot(...N), T = [sin(a) * 0.92, -0.62 + j * 0.27, cos(a) * 0.92], q = Math.hypot(...T); pluma(m, [sin(a) * r0 * 0.86, y, cos(a) * r0 * 0.83], N.map((w) => w / l), T.map((w) => w / q), 0.18 + 0.022 * ((i * 5 + j) % 3), 0.15, cc(CR2, 0.98), cc('FFFFFF')); } }
    m.tubo(Array.from({ length: 13 }, (_, i) => { const t = i / 12, x = -0.14 + 0.28 * t, q = 1 - (2 * t - 1) ** 2; return [x, 0.79 - 0.12 * q, 0.302 + 0.036 * q]; }), 0.013, 'C8342B', 6);
  });
  // cola en abanico
  m.con(11, () => { for (let i = -3; i <= 3; i++) { const a = i * 0.24, N = [sin(a) * 0.2, 0.86, -0.5], l = Math.hypot(...N); pluma(m, [sin(a) * 0.07, 0.4, -0.24], N.map((w) => w / l), [sin(a) * 0.8, -0.32, -0.86 * cos(a)].map((w) => w / Math.hypot(sin(a) * 0.8, 0.32, 0.86 * cos(a))), 0.36 - abs(i) * 0.02, 0.13, cc(i % 2 ? AZ2 : AZ), cc(i % 2 ? AZ : NO)); pluma(m, [sin(a) * 0.07, 0.392, -0.24], N.map((w) => -w / l), [sin(a) * 0.8, -0.32, -0.86 * cos(a)].map((w) => w / Math.hypot(sin(a) * 0.8, 0.32, 0.86 * cos(a))), 0.35 - abs(i) * 0.02, 0.13, cc(NO), cc(NO)); } });
  // cabeza grande y redonda, con cachetes y copete
  m.con(2, () => {
    m.tipo = 6; m.bola(0, Y0, 0, 0.44, 0.4, 0.39, AZ, 44, 32); m.tipo = 0;
    plumaje(m, 0, Y0, 0, 0.44, 0.4, 0.39, 7, 0.15, 0.13, (N, j, i) => { const k = 0.94 + 0.14 * ((i * 5 + j) % 3) / 2; return [cc(AZ, k), cc('3C4A80', k)]; }, { a0: 1.02, a1: 2 * PI - 1.02, h0: 0.93, h1: -0.72, abre: 0.4 });
    // plumón claro que enmarca la cara
    for (const s of [1, -1]) for (let i = 0; i < 5; i++) { const t = i / 4, a = s * (1.12 + 0.05 * sin(t * 3)), h = 0.1 - t * 0.62, q = Math.sqrt(1 - h * h), N = [q * sin(a), h, q * cos(a)], T = [s * 0.7, -0.62, -0.12], l = Math.hypot(...T); pluma(m, [N[0] * 0.43, Y0 + h * 0.4, N[2] * 0.38], N, T.map((w) => w / l), 0.13, 0.11, cc('E9EEFB'), cc('FFFFFF')); }
    // copete despeinado
    for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.32, N = [sin(a) * 0.6, 0.6, 0.55], l = Math.hypot(...N), T = [sin(a) * 0.75, 0.9 - abs(a) * 0.25, -0.22 - 0.1 * (i % 2)], q = Math.hypot(...T); pluma(m, [sin(a) * 0.09, Y0 + 0.365, 0.05], N.map((w) => w / l), T.map((w) => w / q), 0.25 - abs(i - 3) * 0.022, 0.095, cc('F0735C'), cc('FF9A7E')); pluma(m, [sin(a) * 0.09, Y0 + 0.365, 0.045], N.map((w) => -w / l), T.map((w) => w / q), 0.24 - abs(i - 3) * 0.022, 0.095, cc('D9583F'), cc('F0735C')); }
    // pico corto y curvo
    m.tipo = 4; m.sup((u, v) => { const a = 2 * PI * u, w = 0.122 * Math.pow(1 - v, 0.55) + 0.007, h = 0.074 * Math.pow(1 - v, 0.5) + 0.007; return [w * cos(a), Y0 - 0.085 - 0.02 * v - 0.085 * v * v * v + h * max(-0.25, sin(a)), 0.335 + 0.17 * v - 0.035 * v * v]; }, 20, 12, (u, v) => mez(hx(OR), hx(NA), min(1, v * 1.25)), { cu: true }); m.tipo = 0;
    for (const s of [1, -1]) m.bola(s * 0.042, Y0 - 0.045, 0.402, 0.0085, 0.0065, 0.008, 'B4641A', 6, 5);
  });
  m.con(12, () => { m.tipo = 4; m.sup((u, v) => { const a = 2 * PI * u, w = 0.1 * Math.pow(1 - v, 0.55) + 0.006, h = 0.055 * Math.pow(1 - v, 0.5) + 0.005; return [w * cos(a), Y0 - 0.108 - 0.01 * v + h * min(0.16, sin(a)), 0.33 + 0.115 * v]; }, 16, 8, (u, v) => osc(mez(hx(OR), hx(NA), v), 0.9), { cu: true }); m.tipo = 0; m.bola(0, Y0 - 0.102, 0.375, 0.058, 0.01, 0.045, 'E2574C', 10, 5); });
  // brújula colgada del collar
  m.con(13, () => m.en(0, 0.62, 0.352, 84, 0, 0, 1.15, () => {
    m.tipo = 3; m.torno([[0, -0.014], [0.082, -0.014], [0.092, -0.004], [0.092, 0.008], [0.082, 0.017], [0.068, 0.014], [0.066, 0.008], [0, 0.008]], 24, (u, v) => (v > 0.8 ? hx('FFF6E0') : hx('F2B63C'))); m.tipo = 0;
    m.poli([[0, 0.013, -0.056], [0.015, 0.013, 0], [-0.015, 0.013, 0]].reverse(), 'D8342B'); m.poli([[0.015, 0.013, 0], [0, 0.013, 0.056], [-0.015, 0.013, 0]].reverse(), '1F2A55'); m.tipo = 3; m.bola(0, 0.014, 0, 0.009, 0.006, 0.009, 'F2B63C', 7, 5); m.capsula([0, 0, -0.09], [0, 0, -0.118], 0.014, 0.012, 'F2B63C', 7); m.tipo = 0;
  }));
  // alas: hombro azul, franja blanca y plumas largas separadas como dedos
  for (const s of [1, -1]) {
    const a = s > 0 ? 3 : 5, up = (z) => [0, 0.94, z], ab = (P, T, L, W, c, c2, z = 0.1) => { const l = Math.hypot(...T); T = T.map((w) => w / l); pluma(m, P, [0, 0.98, z], T, L, W, c, c2); pluma(m, [P[0], P[1] - 0.012, P[2]], [0, -0.98, z], T, L, W, osc(c, 0.75), osc(c2, 0.8)); }; void up;
    m.con(a, () => { m.capsula([s * 0.22, 0.8, 0.02], [s * 0.47, 0.8, 0.02], 0.085, 0.07, AZ, 12); for (let i = 0; i < 5; i++) { const x = s * (0.24 + i * 0.055); ab([x, 0.835, 0.03], [s * 0.18, -0.04, -1], 0.2, 0.12, cc(AZ), cc('3C4A80')); ab([x, 0.815, -0.06], [s * 0.2, -0.02, -1], 0.26, 0.12, cc(CR2), cc('FFFFFF')); } });
    m.con(a + 1, () => { m.capsula([s * 0.47, 0.8, 0.02], [s * 0.64, 0.8, 0.015], 0.068, 0.045, AZ2, 11); for (let i = 0; i < 4; i++) ab([s * (0.49 + i * 0.05), 0.83, 0.03], [s * (0.3 + i * 0.12), -0.03, -1], 0.19, 0.11, cc(AZ), cc('3C4A80')); for (let i = 0; i < 6; i++) { const f = -0.12 + i * 0.27; ab([s * (0.5 + min(i, 4) * 0.036), 0.806, -0.03 + i * 0.012], [s * sin(f + 0.32), 0.02 + i * 0.012, -cos(f + 0.32)], 0.27 + 0.022 * i, 0.1, cc(i % 2 ? AZ : NO, 1.05), cc(i > 3 ? NO : AZ)); } });
    m.con(s > 0 ? 7 : 9, () => { m.bola(s * 0.138, 0.19, 0.012, 0.115, 0.1, 0.118, AZ, 13, 9); plumaje(m, s * 0.138, 0.2, 0.012, 0.115, 0.1, 0.118, 3, 0.1, 0.09, () => [cc(AZ), cc('3C4A80')], { h0: 0.35, h1: -0.55 }); });
    m.con(s > 0 ? 8 : 10, () => { m.capsula([s * 0.138, 0.15, 0.012], [s * 0.138, 0.06, 0.018], 0.042, 0.04, NA, 10); for (let i = -1; i <= 1; i++) m.capsula([s * 0.138, 0.042, 0.03], [s * 0.138 + i * 0.082, 0.038, 0.165 - abs(i) * 0.024], 0.046, 0.04, NA, 10); m.capsula([s * 0.138, 0.04, 0.02], [s * 0.138, 0.036, -0.055], 0.036, 0.028, NA, 8); });
  }
}

// rostro: antifaz claro en forma de corazón, ojos grandes con brillo, rubor y cejas de pluma
export const CARA_AVE = `vec3 caraA(vec3 c){if(vL.z<-.02)return c;vec2 p=vL.xy/.415;float k=smoothstep(-.02,.09,vL.z),sg=sign(p.x),ab=uCara.x,al=uCara.y;vec2 a=vec2(abs(p.x),p.y);
float m=min(length((a-vec2(.355,.09))/vec2(.43,.50)),length((p-vec2(0.,-.34))/vec2(.60,.44)));c=mix(c,vec3(1.,.715,.545),(1.-smoothstep(.94,1.01,m))*k);
c=mix(c,vec3(.96,.20,.15),smoothstep(1.,.1,length((a-vec2(.64,-.27))/vec2(.17,.12)))*.62*k);
vec2 g=uCara2.xy*vec2(.055,.045),e=vec2(p.x-sg*.365,p.y-.075);vec2 R=vec2(.222,.282*max(ab,.05));float d=length(e/R),ojo=(1.-smoothstep(.96,1.02,d))*(1.-al);
vec3 q=vec3(.97,.965,.955)*mix(vec3(1.),vec3(.80,.84,.95),smoothstep(.2,1.,e.y/R.y));vec2 i=(e-g+vec2(sg*.028,0.))/vec2(.172,.228);float di=length(i);vec3 ir=mix(vec3(.83,.36,.045),vec3(.085,.028,.012),smoothstep(-.95,.45,i.y));q=mix(q,ir,1.-smoothstep(.95,1.04,di));vec2 pu=(e-g+vec2(sg*.028,0.))/vec2(.108,.150);q=mix(q,vec3(.006,.005,.010),1.-smoothstep(.9,1.06,length(pu)));
float b1=1.-smoothstep(.052,.066,length((e-g-vec2(-.040,.098))*vec2(1.,.86))),b2=1.-smoothstep(.022,.032,length(e-g-vec2(.062,-.090)));q=mix(q,vec3(1.),max(b1,b2*.85)*smoothstep(.3,.6,ab));
float lin=smoothstep(1.13,1.05,d)*smoothstep(.94,1.0,d)*(.35+.65*smoothstep(-.2,.5,e.y/R.y));c=mix(c,q,ojo*k);c=mix(c,vec3(.020,.022,.06),lin*(1.-al)*k);if(ab<.3){float li=(1.-smoothstep(.018,.03,abs(e.y+.03-e.x*e.x*1.6)))*(1.-smoothstep(.17,.2,abs(e.x)));c=mix(c,vec3(.02,.022,.06),li*(1.-al)*k);}
float ar=(1.-smoothstep(.030,.044,abs(e.y-.085+e.x*e.x*4.4)))*(1.-smoothstep(.175,.205,abs(e.x)));c=mix(c,vec3(.020,.022,.06),ar*al*k);
vec2 r=vec2(a.x-.36,p.y-.475-uCara.w*.07+(a.x-.36)*uCara.z*.8+(a.x-.36)*(a.x-.36)*1.4);float ce=(1.-smoothstep(.030,.046,abs(r.y)))*(1.-smoothstep(.105,.14,abs(r.x)));c=mix(c,uPelo,ce*k);return c;}
`;

// postura y gestos
export function animaAve(P, dt, t) {
  const r = P.rot, B = P.esB, o = (n, v, k = 7) => { P[n] = (P[n] || 0) + (v - (P[n] || 0)) * min(1, dt * k); return P[n]; }, k = o('_v', P.vuelo ? 1 : 0, 5), q = 1 - k; for (const x of r) x[0] = x[1] = x[2] = 0;
  // vuelo: aleteo amplio con pausas de planeo · en tierra: alas recogidas como abrazo
  const plan = max(0, sin(t * 0.8)) * 0.6, al = sin(t * 10.5) * (1 - plan) * 0.72 + 0.16, re = sin(t * 2.3); let by = k * sin(t * 10.5) * -0.035 + q * abs(sin(t * 1.15)) * 0.012, inc = 0.5 * k;
  r[3][2] = al * k - (1.24 + re * 0.03) * q; r[4][2] = (al * 0.8 - 0.12) * k - 0.3 * q; r[5][2] = -r[3][2]; r[6][2] = -r[4][2]; r[3][1] = 0.12 * q; r[5][1] = -0.12 * q; r[4][1] = -0.1 * k; r[6][1] = 0.1 * k; for (const i of [3, 4, 5, 6]) B[i] = 1 + 0.42 * k; r[7][0] = r[9][0] = 0.85 * k; r[8][0] = r[10][0] = 0.55 * k; r[11][0] = -0.25 * k + re * 0.05; r[1][0] = re * 0.012; r[1][2] = sin(t * 0.7) * 0.03 * q; r[13][0] = 0.32 * k + sin(t * 2.6) * 0.05; r[13][2] = sin(t * 1.9) * 0.09;
  r[2][0] = sin(t * 1.25) * 0.05 - 0.34 * k; r[2][1] = sin(t * 0.55) * 0.22 * q; r[2][2] = sin(t * 0.83) * 0.09 * q;
  // caminar a saltitos
  if (!P.vuelo && P.vel > 0.1) { const s = abs(sin(P.fase)); by += s * 0.09; r[7][0] = r[9][0] = -0.35 * s; r[1][2] += sin(P.fase) * 0.12; r[3][2] += 0.35 * s; r[5][2] -= 0.35 * s; }
  let ale = 0, boca = 0, cej = 0, alt = 0; P.habla = max(0, P.habla - dt); const h = o('_h', P.habla > 0 ? 1 : 0, 7);
  if (h > 0.01) { boca = (0.25 + 0.75 * abs(sin(t * 9.3) * sin(t * 5.7 + 1))) * h; const w = sin(t * 3.3), z = sin(t * 2.1 + 1); r[2][0] += sin(t * 4.7) * 0.055 * h; r[2][2] += w * 0.07 * h; if (k < 0.4) { r[3][2] += (0.55 + 0.32 * w) * h; r[5][2] -= (0.5 + 0.32 * z) * h; r[4][2] += 0.25 * h; r[6][2] -= 0.25 * h; } alt = 0.35 * h; }
  if (P.gesto) {
    P.tg += dt; const g = P.gesto, e = min(1, P.tg / 0.2) * min(1, max(0, (P.durG - P.tg) / 0.25)), s = P.tg;
    if (g === 'saluda') { r[3][2] = r[3][2] * (1 - e) + (0.95 + sin(s * 12) * 0.32) * e; r[4][2] = r[4][2] * (1 - e) + (0.35 + sin(s * 12) * 0.3) * e; r[2][2] += 0.13 * e; ale = e; } else if (g === 'alegre') { const j = abs(sin(s * 8)); by += 0.2 * j * e; r[3][2] = r[3][2] * (1 - e) + (0.75 + 0.55 * sin(s * 16)) * e; r[5][2] = -r[3][2]; r[4][2] = 0.3 * e; r[6][2] = -0.3 * e; r[2][0] -= 0.12 * e; ale = e; boca = max(boca, 0.8 * e); } else if (g === 'senala') { r[3][2] = r[3][2] * (1 - e) + 0.12 * e; r[3][1] = r[3][1] * (1 - e) - 1.25 * e; r[4][2] = r[4][2] * (1 - e); r[2][1] += 0.25 * e; cej = 0.3 * e; } else if (g === 'niega') { r[2][1] += sin(s * 11) * 0.42 * e; cej = -0.4 * e; } else if (g === 'asiente') { r[2][0] += sin(s * 10) * 0.2 * e; ale = 0.0; } else if (g === 'piensa') { r[5][2] = r[5][2] * (1 - e) + 0.5 * e; r[6][2] = r[6][2] * (1 - e) - 2.1 * e; r[2][2] -= 0.2 * e; r[2][0] -= 0.1 * e; alt = 0.6 * e; } else if (g === 'susto') { by += 0.1 * abs(sin(s * 9)) * e; r[3][2] = r[3][2] * (1 - e) + 0.6 * e; r[5][2] = -r[3][2]; alt = 1.2 * e; boca = max(boca, 0.6 * e); }
    if (P.tg > P.durG) P.gesto = null;
  }
  // mirada, parpadeo y expresión
  let gx = 0, gy = 0; if (P.mira) { const dx = P.mira.x - P.pos.x, dz = P.mira.z - P.pos.z, dy = (P.mira.y ?? P.pos.y) - P.pos.y + 0.35; let g = Math.atan2(dx, dz) - P.rum; g = Math.atan2(sin(g), cos(g)); if (abs(g) < 2.2) { gx = max(-1.1, min(1.1, g)); gy = max(-0.45, min(0.45, Math.atan2(dy, Math.hypot(dx, dz)))); } } P.mx += (gx - P.mx) * min(1, dt * 5); P.my += (gy - P.my) * min(1, dt * 5); r[2][1] += P.mx * 0.85; r[1][1] += P.mx * 0.15; r[2][0] -= P.my * 0.8;
  P.parp -= dt; let ab = 1; if (P.parp < 0.14) { ab = abs(P.parp / 0.07); if (P.parp < 0) { P.parp = 1.8 + Math.random() * 3.2; ab = 1; } } const c1 = P.u.uCara.value, c2 = P.u.uCara2.value; c1.x = min(1, ab); c1.y = o('_al', ale > 0.4 ? 1 : 0, 16); c1.z = o('_ce', P.animo < 0.25 ? -0.9 : cej, 7); c1.w = o('_at', P.animo < 0.25 ? 0.4 : alt, 7); c2.x = P.mx * 0.9 + sin(t * 0.9) * 0.12; c2.y = P.my * 0.8; r[12][0] = o('_bo', boca, 24) * 0.5;
  P._matrices(by, 0, inc + P.incl); P._luz();
}
