// Kuntur, la mascota: cóndor joven con cabeza grande, ojos expresivos, collar de plumas y la brújula del cronista al cuello.
import { hx, osc, mez } from './malla.js';
const { sin, cos, PI, max, min, abs } = Math;
const AZ = '27304F', AZ2 = '3A466F', NO = '1A2038', CR = 'FFF8EA', CR2 = 'EFE4CF', NA = 'FF9F2E', CO = 'F0735C', OR = 'F6B32C';
export const Y0 = 1.195;   // centro de la cabeza: el mismo origen que usa el sombreador para dibujar el rostro
//            cadera        cuerpo        cabeza        ala izq (hombro, codo)      ala der                     pata izq                    pata der                      cola             pico          brújula
export const PIV_AVE = [[0, 0.2, 0], [0, 0.24, 0], [0, 0.93, 0], [0.225, 0.8, 0], [0.47, 0.8, 0], [-0.225, 0.8, 0], [-0.47, 0.8, 0], [0.135, 0.2, 0], [0.135, 0.07, 0], [-0.135, 0.2, 0], [-0.135, 0.07, 0], [0, 0.34, -0.2], [0, 1.065, 0.28], [0, 0.86, 0.2]];
export const PAD_AVE = [-1, 0, 1, 1, 3, 1, 5, 0, 7, 0, 9, 1, 2, 1];

export function condor(m) {
  // cuerpo de huevo; el pecho es de plumas azules en escama (oscuro: es un cóndor, no un pingüino)
  m.con(1, () => {
    m.bola(0, 0.5, -0.005, 0.318, 0.368, 0.292, (u, v) => { const a = u * 2 * PI, f = max(0, cos(a)), y = -cos(PI * v), b = f > 0.36 && y > -0.9 && y < 0.7 ? min(1, (f - 0.36) * 6) * min(1, (0.7 - y) * 6) : 0, e = 0.5 + 0.5 * sin(v * 52 + (Math.round(u * 28) % 2) * PI); return mez(osc(hx(AZ), 0.94 + 0.2 * e), osc(hx('4F5C8E'), 0.84 + 0.3 * e), b); }, 36, 24);
    // collar esponjado en dos vueltas
    for (let i = 0; i < 15; i++) { const a = (i / 15) * 2 * PI; m.bola(0.222 * sin(a), 0.85 + 0.014 * sin(i * 2.3), 0.208 * cos(a), 0.09, 0.076, 0.09, i % 2 ? CR : CR2, 10, 8); }
    for (let i = 0; i < 13; i++) { const a = ((i + 0.5) / 13) * 2 * PI; m.bola(0.186 * sin(a), 0.92 + 0.012 * cos(i * 1.7), 0.174 * cos(a), 0.084, 0.07, 0.084, i % 2 ? CR : 'FBF1DF', 10, 8); }
    m.tubo(Array.from({ length: 13 }, (_, i) => { const t = i / 12, x = -0.13 + 0.26 * t, q = 1 - (2 * t - 1) ** 2; return [x, 0.835 - 0.14 * q, 0.262 + 0.034 * q]; }), 0.0125, 'C8342B', 6);
  });
  // cola en abanico
  m.con(11, () => { for (let i = -2; i <= 2; i++) m.en(0, 0.36, -0.2, -58, i * 17, 0, () => { m.bola(0, -0.15, 0, 0.062, 0.17, 0.022, i % 2 ? AZ2 : AZ, 10, 8); m.bola(0, -0.27, 0.002, 0.05, 0.055, 0.021, NO, 9, 6); }); });
  // cabeza
  m.con(2, () => {
    m.tipo = 6; m.bola(0, Y0, 0, 0.392, 0.36, 0.35, AZ, 42, 30); m.tipo = 0;
    // cresta de cóndor, lisa y redonda
    m.bola(0, Y0 + 0.352, 0.075, 0.05, 0.102, 0.165, CO, 18, 13); m.bola(0, Y0 + 0.31, 0.215, 0.044, 0.062, 0.062, 'F58A72', 12, 9);
    // plumitas de la nuca
    for (let i = -1; i <= 1; i++) for (let k = 0; k < 2; k++) m.en(i * (0.1 + k * 0.05), Y0 + 0.14 - k * 0.14, -0.315 + abs(i) * 0.025, -122, i * 20, 0, () => m.bola(0, 0.05, 0, 0.042, 0.075, 0.026, (i + k) % 2 ? AZ : AZ2, 9, 7));
    // pico superior corto y curvo
    m.tipo = 4; m.sup((u, v) => { const a = 2 * PI * u, w = 0.118 * Math.pow(1 - v, 0.55) + 0.007, h = 0.07 * Math.pow(1 - v, 0.5) + 0.007; return [w * cos(a), Y0 - 0.085 - 0.018 * v - 0.07 * v * v * v + h * max(-0.25, sin(a)), 0.29 + 0.185 * v - 0.035 * v * v]; }, 20, 12, (u, v) => mez(hx(OR), hx(NA), min(1, v * 1.25)), { cu: true }); m.tipo = 0;
    for (const s of [1, -1]) m.bola(s * 0.04, Y0 - 0.048, 0.362, 0.0085, 0.0065, 0.008, 'B4641A', 6, 5);
  });
  m.con(12, () => { m.tipo = 4; m.sup((u, v) => { const a = 2 * PI * u, w = 0.098 * Math.pow(1 - v, 0.55) + 0.006, h = 0.055 * Math.pow(1 - v, 0.5) + 0.005; return [w * cos(a), Y0 - 0.106 - 0.01 * v + h * min(0.16, sin(a)), 0.285 + 0.128 * v]; }, 16, 8, (u, v) => osc(mez(hx(OR), hx(NA), v), 0.9), { cu: true }); m.tipo = 0; m.bola(0, Y0 - 0.1, 0.335, 0.056, 0.01, 0.05, 'E2574C', 10, 5); });
  // brújula colgada del collar
  m.con(13, () => m.en(0, 0.64, 0.312, 84, 0, 0, () => {
    m.tipo = 3; m.torno([[0, -0.014], [0.082, -0.014], [0.092, -0.004], [0.092, 0.008], [0.082, 0.017], [0.068, 0.014], [0.066, 0.008], [0, 0.008]], 28, (u, v) => (v > 0.8 ? hx('FFF6E0') : hx('F2B63C'))); m.tipo = 0;
    m.poli([[0, 0.013, -0.056], [0.015, 0.013, 0], [-0.015, 0.013, 0]].reverse(), 'D8342B'); m.poli([[0.015, 0.013, 0], [0, 0.013, 0.056], [-0.015, 0.013, 0]].reverse(), '1F2A55'); m.tipo = 3; m.bola(0, 0.014, 0, 0.009, 0.006, 0.009, 'F2B63C', 7, 5); m.capsula([0, 0, -0.09], [0, 0, -0.118], 0.014, 0.012, 'F2B63C', 7); m.tipo = 0;
  }));
  // alas: hombro con banda blanca y mano de plumas redondas
  for (const s of [1, -1]) {
    const a = s > 0 ? 3 : 5; m.con(a, () => { m.bola(s * 0.34, 0.8, -0.01, 0.165, 0.085, 0.142, AZ, 18, 12); for (let i = 0; i < 3; i++) m.bola(s * (0.25 + i * 0.085), 0.79, -0.115, 0.066, 0.045, 0.095, i % 2 ? AZ2 : AZ, 10, 8); m.bola(s * 0.425, 0.806, -0.004, 0.072, 0.082, 0.136, CR, 14, 10); });
    m.con(a + 1, () => { m.bola(s * 0.545, 0.8, -0.01, 0.115, 0.076, 0.124, AZ2, 16, 10); for (let i = 0; i < 4; i++) m.en(s * 0.58, 0.8, 0.05 - i * 0.05, 0, s * (-7 + i * 17), 0, () => m.bola(s * (0.12 - i * 0.004), 0, 0, 0.135 - i * 0.008, 0.036, 0.05, i % 2 ? NO : AZ, 13, 8)); });
    m.con(s > 0 ? 7 : 9, () => m.bola(s * 0.138, 0.19, 0.012, 0.105, 0.092, 0.108, AZ, 13, 9));
    m.con(s > 0 ? 8 : 10, () => { m.capsula([s * 0.138, 0.15, 0.012], [s * 0.138, 0.06, 0.018], 0.042, 0.04, NA, 10); for (let i = -1; i <= 1; i++) m.capsula([s * 0.138, 0.042, 0.03], [s * 0.138 + i * 0.076, 0.038, 0.155 - abs(i) * 0.024], 0.044, 0.038, NA, 10); m.capsula([s * 0.138, 0.04, 0.02], [s * 0.138, 0.036, -0.055], 0.036, 0.028, NA, 8); });
  }
}

// rostro: antifaz claro en forma de corazón, ojos grandes con brillo, rubor y cejas de pluma
export const CARA_AVE = `vec3 caraA(vec3 c){if(vL.z<-.02)return c;vec2 p=vL.xy/.372;float k=smoothstep(-.02,.09,vL.z),sg=sign(p.x),ab=uCara.x,al=uCara.y;vec2 a=vec2(abs(p.x),p.y);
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
