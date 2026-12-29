// «Ayúdanos a mejorar»: encuesta de opinión con caritas. Se abre en cualquier momento y lo respondido queda guardado aunque se cierre a medias.
import { ESCALA, ROLES, DIM, ABIERTAS, FRASES } from '../contenido/encuesta.js';
import { el, ico } from './ui.js';
export const TONO = ['#E2573A', '#F2A04E', '#F7D35B', '#A5D58C', '#4DB07C'];
const BOCA = ['<path d="M8.200 17.200c.9-2 2.200-2.900 3.800-2.900s2.900.9 3.800 2.900"/>', '<path d="M8.700 16.500c.9-1 2-1.500 3.300-1.500s2.400.5 3.300 1.500"/>', '<path d="M8.700 15.700h6.600"/>', '<path d="M8.500 14.700c.9 1.200 2.100 1.800 3.500 1.800s2.600-.6 3.500-1.800"/>', '<path d="M7.600 13.700h8.800c-.6 2.700-2.100 4.100-4.400 4.100s-3.800-1.400-4.400-4.100z" fill="#fff"/>'];
export const carita = (i) => el('span.cara', { 'aria-hidden': 'true', html: `<svg viewBox="0 0 24 24" fill="none" stroke="#12183A" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" fill="${TONO[i]}"/><path d="M8.700 9v1.300M15.300 9v1.300" stroke-width="2.300"/>${BOCA[i]}</svg>` });

// una frase con sus cinco caritas
function frase([k, t, na], R, guarda) {
  const d = el('div.dicho', { 'aria-hidden': 'true' }), B = ESCALA.map((n, i) => el('button.cb', { type: 'button', role: 'radio', 'aria-label': n, onclick: () => pone(i + 1) }, carita(i))), n = na ? el('button.nop2', { type: 'button', 'aria-pressed': 'false', onclick: () => pone(R[k] === 'na' ? undefined : 'na') }, 'Todavía no lo he probado') : null, c = el('div.lk', {}, el('p', { id: 'fr' + k }, t), el('div.c5', { role: 'radiogroup', 'aria-labelledby': 'fr' + k }, B), d, n);
  const pinta = () => { const v = R[k]; B.forEach((b, i) => { b.setAttribute('aria-checked', v === i + 1 ? 'true' : 'false'); }); c.classList.toggle('ya', v !== undefined); if (n) { n.setAttribute('aria-pressed', v === 'na' ? 'true' : 'false'); } d.replaceChildren(...(typeof v === 'number' ? [el('b', {}, ESCALA[v - 1])] : v === 'na' ? [] : [el('span', {}, ESCALA[0]), el('span', {}, ESCALA[4])])); }, pone = (v) => { if (v === undefined) delete R[k]; else R[k] = v; c.classList.remove('falta'); pinta(); guarda(v); }; pinta(); c.k = k; return c;
}

// Devuelve true si la persona llegó hasta el final
export async function encuesta(J) {
  const u = J.ui, E = J.est, b = E.borrador, g = () => E.guarda(), N = DIM.length + 1, suelta = J.frena();
  const hoja = (i, cuerpo, valida) => new Promise((ok) => {
    let avisado = false; const zona = el('div', { style: 'margin-top:11px' }), sale = (v) => { o.cerrar(); ok(v); }, sigue = () => { const [m, duro] = valida?.() || []; if (m && (duro || !avisado)) { if (!duro) avisado = true; zona.replaceChildren(u.nota(m)); J.son.fx('casi'); o.cu.querySelector('.falta')?.scrollIntoView({ block: 'center', behavior: E.a.calma ? 'auto' : 'smooth' }); return; } sale(1); };
    const D = DIM[i], o = u.hoja({ tit: 'Ayúdanos a mejorar', sub: D ? `${i + 1} de ${N} · ${D.t}` : `${N} de ${N} · Con tus palabras`, icono: 'mejora', clase: 'ancha', cierra: () => sale(0), cuerpo: [el('div.prog', { style: 'margin:0 0 13px' }, Array.from({ length: N }, (_, k) => el('i' + (k <= i ? '.on' : '')))), cuerpo, zona], pie: [i ? u.boton('Atrás', () => sale(-1), { c: 'plano' }) : null, u.boton(D ? 'Seguir' : 'Terminar', sigue, { c: 'oro', i2: D ? 'sig' : 'si' })] });
  });
  let i = Math.min(b.paso || 0, N - 1), fin = false;
  while (!fin) {
    let r = 0; if (i < DIM.length) {
      const D = DIM[i], F = D.it.map((x) => frase(x, b.r, (v) => { J.son.fx(v === undefined ? 'toque' : 'pone'); g(); })), rol = i ? null : el('div.rol', {}, el('p', {}, '¿Quién responde?'), el('div.r4', { role: 'radiogroup', 'aria-label': '¿Quién responde?' }, ROLES.map(([k, t]) => el('button', { type: 'button', role: 'radio', 'aria-checked': b.rol === k ? 'true' : 'false', onclick: (e) => { b.rol = k; g(); J.son.fx('toque'); [...e.currentTarget.parentNode.children].forEach((x) => { const s = x === e.currentTarget ? 'true' : 'false'; x.setAttribute('aria-checked', s); }); } }, t))));
      r = await hoja(i, [i ? null : el('p.lee', { style: 'margin-bottom:11px' }, 'Toca la carita que muestra qué tan de acuerdo estás. No es una nota y no guardamos tu apodo.'), rol, el('div.lks', {}, F)], () => { if (!i && !b.rol) return ['Falta decir quién responde: toca una opción de arriba.', true]; const f = F.filter((c) => b.r[c.k] === undefined); F.forEach((c) => c.classList.toggle('falta', f.includes(c))); return f.length ? [`${f.length === 1 ? 'Te falta una frase' : `Te faltan ${f.length} frases`}. Si prefieres no responder, toca «Seguir» otra vez.`] : null; });
    } else r = await hoja(i, [el('p.lee', { style: 'margin-bottom:11px' }, 'Esta parte es opcional. No escribas tu nombre, tu teléfono ni tu dirección.'), el('div.abi', {}, ABIERTAS.map(([k, t, ej]) => el('label', {}, t, el('textarea', { rows: 3, maxlength: 240, placeholder: ej, oninput: (e) => { b[k] = e.target.value; g(); } }, b[k]))))]);
    if (r === 0) { suelta(); return false; } i += r; b.paso = i; g(); if (i >= N) fin = true;
  }
  if (!FRASES.some(([k]) => typeof b.r[k] === 'number') && !b.gusto.trim() && !b.cambio.trim()) { b.paso = 0; g(); suelta(); u.aviso('No marcaste ninguna frase, así que no guardamos nada', { i: 'mejora', seg: 4 }); return false; }
  E.opina(); J.son.fx('sello');
  await new Promise((ok) => { const o = u.hoja({ tit: '¡Gracias!', sub: 'Tu opinión quedó guardada en este dispositivo', icono: 'mejora', llena: false, clase: 'medio', cierra: () => { o.cerrar(); ok(); }, cuerpo: [el('div.gra', {}, carita(4), el('p.lee', {}, 'Con lo que nos cuentas sabemos qué funciona y qué hay que arreglar. Puedes volver a responder cuando quieras: vale tu última respuesta.'))], pie: [J.compartible ? u.boton('Enviar a mi profe', () => J.enviaOpinion(), { i: 'comparte' }) : null, u.boton('Listo', () => { o.cerrar(); ok(); }, { c: 'oro' })] }); });
  suelta(); return true;
}
