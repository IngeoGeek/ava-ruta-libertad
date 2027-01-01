// «¿Sabías que…?»: el dato que sale mientras carga el juego, el globo de Kuntur en la portada y la lista para leerlos todos con calma.
import { CURIOSIDADES, FUENTES } from '../contenido/base.js';
import { TEMA } from '../contenido/temas.js';
import { $, el, ico } from './ui.js';
const { min, max, random } = Math, INCRUSTADO = (() => { try { return window.self !== window.top; } catch { return true; } })();
// cada vez que se abre el juego sale el siguiente, así pasan todos antes de repetir. Se recuerda cuál fue para mostrarlo de primero en la lista
export function datoDeHoy(est) { const n = CURIOSIDADES.length, i = CURIOSIDADES.findIndex((d) => d.id === est.a.dato), d = CURIOSIDADES[i < 0 ? (random() * n) | 0 : (i + 1) % n]; est.a.dato = d.id; est.guarda(); const p = $('#dato p'); if (p) p.textContent = d.x; return d; }
// quien quiera leer toca «Leer con calma»: la pantalla de carga espera hasta que toque «Entrar». Si nadie toca, se va sola, pero nunca antes de VISTO:
// en un celular rápido el juego carga en un segundo y no alcanzaba ni a verse. Devuelve la función que avisa que el juego ya cargó
const VISTO = 2600;
export function sostiene(alCerrar) {
  const c = $('#carga'), b = $('#dato button'); if (!c || !b) return () => {}; let quieto = false, listo = false, va = null; const t0 = performance.now();
  const cierra = () => { va = null; c.classList.add('ido'); setTimeout(() => { c.remove(); alCerrar?.(); }, 700); }, muestra = () => { c.classList.toggle('quieto', quieto); c.classList.toggle('listo', listo); b.className = 'bt chico ' + (quieto && listo ? 'oro' : 'plano'); b.disabled = quieto && !listo; b.textContent = !quieto ? 'Leer con calma' : listo ? 'Entrar al juego' : 'Sin afán, te espero'; };
  b.onclick = () => { if (quieto && listo) return cierra(); quieto = true; clearTimeout(va); c.classList.remove('ido'); muestra(); };
  // con el juego ya listo, un toque por fuera del dato entra de una vez
  c.onclick = (e) => { if (listo && !quieto && va && !e.target.closest('#dato')) { clearTimeout(va); cierra(); } };
  return () => { listo = true; if (quieto) { muestra(); b.focus({ preventScroll: true }); } else va = setTimeout(cierra, max(150, VISTO - (performance.now() - t0))); };
}
// globo de Kuntur en la portada: está siempre. Se acomoda sobre su cabeza y, si ahí no cabe, debajo de sus patas
export function globo(J, cab, caja) {
  const b = el('button.globo', { type: 'button', onclick: () => { J.son.arranca(); J.son.fx('toque'); sabias(J); } }, '¿Sabías que…?'), A = {}, B = {};
  const pon = () => { if (!b.isConnected) return; const M = J.M, k = J.K.p.pos, w = b.offsetWidth, h = b.offsetHeight, l = cab.getBoundingClientRect().bottom + 3, r = caja.getBoundingClientRect(), lado = M.w >= M.h, tope = (lado ? r.left : M.w) - 8; M.pantalla(k.x, k.y + 1.56, k.z, A); M.pantalla(k.x, k.y - 0.05, k.z, B); const sube = A.y - 11 - h, abajo = sube < l - 16 && B.y + 14 + h < (lado ? M.h : r.top) - 6, x = max(8, min(tope - w, A.x - w * 0.34)); b.classList.toggle('abajo', abajo); b.style.left = x + 'px'; b.style.top = (abajo ? B.y + 14 : max(l, sube)) + 'px'; b.style.setProperty('--p', max(16, min(w - 26, A.x - x - 5)) + 'px'); b.classList.add('on'); };
  const gira = () => { if (b.isConnected) pon(); else removeEventListener('resize', gira); }; addEventListener('resize', gira); requestAnimationFrame(() => requestAnimationFrame(pon)); return b;
}
// la lista completa. El último que salió al cargar va de primero
export function sabias(J, vuelve = null) {
  const u = J.ui, ult = J.est.a.dato, L = [...CURIOSIDADES].sort((a, b) => (b.id === ult) - (a.id === ult)), fu = (k) => { const [n, h] = FUENTES[k]; return [el('span', {}, n), INCRUSTADO || !h ? null : [' ', el('a', { href: h, target: '_blank', rel: 'noopener' }, 'Abrir')]]; };
  // tocar otro dato mientras suena uno cambia a ese; tocar el mismo lo detiene
  let va = null; const oye = (d) => { const b = u.escucha(() => d.x, () => [['narra', d.x]]); b?.addEventListener('click', () => { if (va !== d.id) u.calla(); va = d.id; }, true); return b; };
  const ficha = (d) => { const t = TEMA[d.t], de = el('div.sqr', { hidden: true }, d.f.map((k) => el('small', {}, fu(k)))), ab = el('button.sqb', { type: 'button', 'aria-expanded': 'false', onclick: () => { J.son.fx('toque'); de.hidden = !de.hidden; ab.setAttribute('aria-expanded', String(!de.hidden)); } }, '¿De dónde sale?'); return el('article.sq' + (d.id === ult ? '.ult' : ''), { style: `--t:${t?.c || '#8FD3E8'}` }, d.id === ult ? el('small.sqc', {}, 'Salió cuando abriste el juego') : null, el('div.sqf', {}, ico(t?.ic || 'ave'), el('p', {}, u.glosa(d.x))), el('div.sqp', {}, ab, oye(d)), de); };
  const o = u.hoja({ tit: '¿Sabías que…?', sub: 'Datos curiosos para leer con calma', icono: 'ave', cierra: () => { u.calla(); o.cerrar(); vuelve?.(); }, cuerpo: [L.map(ficha)] }); return o;
}
