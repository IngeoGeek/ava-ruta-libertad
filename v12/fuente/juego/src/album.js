// El álbum: cinco páginas de cinco láminas. Una lámina se pinta cuando se aciertan preguntas de su tema, y entonces abre su video (cine.js); leerla se puede siempre.
import { el, ico } from './ui.js';
import { LAM } from './laminas.js';
import { TEMA, LAM_SERIAS } from '../contenido/temas.js';
import { visto, botonVideo } from './cine.js';
// ¿hay alguna que pida calma?
export const serias = (L) => L.some(([k, i]) => LAM_SERIAS.includes(`${k}${i}`));
const num = (t, i) => String((t.k - 1) * 5 + i + 1);
// una lámina del álbum
export function carta(J, t, i, abre) { const g = J.est.laminas(t.k) > i, [q] = t.tar[i]; return el('button.lam' + (g ? '.g' : ''), { type: 'button', style: `--t:${t.c}`, 'aria-label': `Lámina ${num(t, i)}. ${q} ${g ? `Ganada. ${visto(J, t.k, i) ? 'Video visto' : 'Tiene un video sin ver'}` : 'Por ganar'}`, onclick: abre }, el('span.ar', { html: LAM[t.k][i], 'aria-hidden': 'true' }), el('i.nu', {}, num(t, i)), g ? el('i.pv' + (visto(J, t.k, i) ? '.vis' : '.nv'), { 'aria-hidden': 'true' }, ico('play')) : null, el('b', {}, q)); }
// la sexta casilla de cada página: la estela de color que se gana al llenarla
export const premioTema = (J, t) => { const g = J.est.laminas(t.k) > 4; return el('div.lam.pre' + (g ? '.g' : ''), { style: `--t:${t.c}`, role: 'img', 'aria-label': g ? 'Estela de color ganada' : 'Estela de color: se gana al llenar la página' }, el('span.ar', {}, ico('estrella')), el('b', {}, g ? 'Tu estela' : 'Premio: una estela')); };
// las que se acaban de ganar, en la pantalla de resultados. Al tocarlas se voltean y se leen
export function nuevas(J, L) {
  if (!L?.length) return null; const V = L.slice(0, 3); return el('div.nlam', {}, el('h3', {}, serias(L) ? (L.length === 1 ? 'Lámina nueva, para leer con calma' : `${L.length} láminas nuevas, para leer con calma`) : L.length === 1 ? '¡Lámina nueva para tu álbum!' : `¡${L.length} láminas nuevas para tu álbum!`), el('div.fl', {}, V.map(([k, i], j) => { const t = TEMA[k], [q, r] = t.tar[i], b = el('button.vol', { type: 'button', style: `--t:${t.c};animation-delay:${0.5 + j * 0.22}s`, 'aria-label': `${q} Toca para leerla`, onclick: () => { const v = b.classList.toggle('vu'); J.son.fx('hoja'); b.setAttribute('aria-label', v ? `${q} ${r}` : `${q} Toca para leerla`); if (v) J.voces.di('narra', `${q} ${r}`); else J.voces.calla(); } }, el('span.ca', {}, el('span.ar', { html: LAM[k][i], 'aria-hidden': 'true' }), el('i.nu', {}, num(t, i)), el('b', {}, q)), el('span.at', { 'aria-hidden': 'true' }, r)); return b; })), V.map(([k, i]) => botonVideo(J, k, i, { t: V.length > 1 ? `Video: ${TEMA[k].tar[i][0]}` : '¡Mira su video!' })), L.length > 3 ? el('p.nota', {}, `Y ${L.length - 3} más en tu álbum, también con su video.`) : el('p.nota', {}, V.length > 1 ? 'Toca una lámina para leerla.' : 'Toca la lámina para leerla.'));
}
