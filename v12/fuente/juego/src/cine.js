// El reproductor de los videos del álbum: una voz que cuenta, dibujos que se mueven con ella, subtítulos y una barra para devolverse.
// Nada se descarga como video: cada uno son unos 250 KB de voz y las escenas se dibujan en el momento.
import { VIDEOS, limpia, reparto, marcas } from '../contenido/videos.js';
import { MARCAS } from '../contenido/marcas.js';
import { VOCES } from '../contenido/voces.js';
import { TEMA, TEMAS, LAM_SERIAS } from '../contenido/temas.js';
import { ESCENAS } from './escenas.js';
import { Motor } from './cinemotor.js';
import { clave } from './voces.js';
import { el, ico } from './ui.js';
const { min, max, abs, sin, floor, sqrt } = Math, plazo = (ms) => new Promise((ok) => setTimeout(() => ok(null), ms));
// parte la frase en pedazos que quepan en tres renglones, siempre en una pausa. Devuelve [posición, texto]
export function trozos(t, lim = 92) {
  const F = []; let a = 0; for (let i = 0; i < t.length; i++) if (/[.?!…:;]/.test(t[i]) && /^[»)"]*(\s|$)/.test(t.slice(i + 1))) { let j = i + 1; while (/[»)"]/.test(t[j] || '')) j++; F.push([a, j]); while (t[j] === ' ') j++; a = j; i = j - 1; } if (a < t.length) F.push([a, t.length]);
  const S = []; for (const [x, y] of F) { let i = x; while (y - i > lim) { const q = t.slice(i, y), m = q.length / 2, C = [...q.matchAll(/, |(?= y )|(?= que )|(?= con )|(?= para )| /g)].map((r) => [r.index + (r[0] === ', ' ? 2 : r[0] === ' ' ? 1 : 1), r[0] === ', ' ? 0 : r[0] === ' ' ? 34 : 12]).filter(([p]) => p <= lim && p > 14); if (!C.length) break; const p = C.reduce((b, c) => (abs(c[0] - min(m, lim - 4)) + c[1] < abs(b[0] - min(m, lim - 4)) + b[1] ? c : b)); S.push([i, i + p[0]]); i += p[0]; } S.push([i, y]); }
  const R = []; for (const [x, y] of S) { const u = R.at(-1); if (u && y - u[0] <= lim) u[1] = y; else R.push([x, y]); } return R.map(([x, y]) => [x, t.slice(x, y).trim()]);
}
// entre dos pausas medidas, el tiempo se reparte parejo
const medido = (A, p) => { let i = 1; while (i < A.length - 1 && A[i][0] < p) i++; const [x, a] = A[i - 1], [y, b] = A[i]; return y === x ? b : a + ((b - a) * max(0, min(1, (p - x) / (y - x)))); };
// el video completo, con el segundo en que empieza cada frase
export function arma(id, lim) {
  const k = +id[0], i = +id[1], V = VIDEOS[id], n = V.l.length; let ini = 0; const L = V.l.map(([q, t], j) => { const txt = limpia(t), c = clave(q, txt), v = VOCES[c], R = reparto(txt), dur = v ? v[3] : max(1.6, txt.replace(/\d/g, 'xxxxx').length / 14.8), A = MARCAS[c], seg = (p) => (A ? medido(A, R[p]) : R[p] * dur), M = {}; for (const [m, p] of Object.entries(marcas(t))) M[m] = seg(p) - 0.08; const T = dur + (j === n - 1 ? 1.5 : q === 'kuntur' ? 0.62 : 0.44), l = { q, txt, c, v, dur, T, ini, M, seg, sub: trozos(txt, lim).map(([p, s]) => [max(0, seg(p) - 0.06), s]) }; ini += T; return l; });
  return { id, k, i, n: (k - 1) * 5 + i + 1, tit: TEMA[k].tar[i][0], L, tot: ini, ideas: V.i, f: V.f, serio: LAM_SERIAS.includes(id) };
}
export const dura = (id) => { const s = Math.round(arma(id).tot); return s < 60 ? `${s} segundos` : `${floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`; };
// ---- qué videos están abiertos y cuáles ya se vieron
export const abierto = (J, k, i) => J.est.laminas(k) > i;
export const visto = (J, k, i) => !!J.est.p?.vistos?.[k]?.includes(i);
export const nVistos = (p) => Object.values(p?.vistos || {}).reduce((s, L) => s + L.length, 0);
const marca = (J, k, i) => { const p = J.est.p; if (!p) return; const L = ((p.vistos ||= {})[k] ||= []); if (!L.includes(i)) { L.push(i); J.est.guarda(); } };
// cuántos están abiertos y sin ver: es el número que sale sobre «Mi álbum» en la portada
export const sinVer = (J) => (J.est.p ? TEMAS.reduce((s, t) => s + t.tar.filter((_, i) => abierto(J, t.k, i) && !visto(J, t.k, i)).length, 0) : 0);
// el que sigue: primero uno que no se haya visto; todos: para la docente, que los puede ver sin ganarlos
const sigue = (J, k, i, todos) => { const T = TEMAS.flatMap((t) => t.tar.map((_, j) => [t.k, j])).filter(([a, b]) => todos || abierto(J, a, b)), p = T.findIndex(([a, b]) => a === k && b === i), R = [...T.slice(p + 1), ...(todos ? [] : T.slice(0, max(0, p)))]; return (todos ? R[0] : R.find(([a, b]) => !visto(J, a, b))) || null; };
export class Cine {
  constructor(J, k, i, { todos = false, al = null } = {}) { this.J = J; this.todos = todos; this.al = al; this.tok = 0; this.bo = 0; this.carga(k, i); }
  carga(k, i) { const w = innerWidth, lado = w > innerHeight && innerHeight < 520, fs = 21 * (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--k')) || 1), an = (lado ? w * 0.38 : min(w, 900)) - 64; this.V = arma(`${k}${i}`, max(40, min(104, floor(an / (fs * 0.53)) * (lado ? 4 : 3) - 8))); }
  // ---- pantalla
  abre() {
    const J = this.J, u = J.ui, son = J.son; J.cine = this; u.calla(); J.voces.calla(); son.arranca(); this.manual = J.manual; J.manual = true; this.mus = son.tema; this.cal = son.calma; this.cv = el('canvas', { 'aria-hidden': 'true' }); this.m = new Motor(this.cv, { calma: !!J.est.a.calma || matchMedia('(prefers-reduced-motion:reduce)').matches, suena: (f, v) => son.fx(f, v) });
    this.tt = el('h2'); this.nu = el('i.nu'); this.qn = el('b.vdqn'); this.su = el('p.vdsu', { 'aria-live': 'off' }); this.pp = el('button.bt.oro.red', { type: 'button', onclick: () => this.alterna() }); this.ba = el('input', { type: 'range', min: 0, step: 0.1, value: '0', 'aria-label': 'Parte del video', oninput: () => this.arrastra(+this.ba.value), onchange: () => this.suelto(+this.ba.value) }); this.ti = el('span.vdti', { 'aria-hidden': 'true' });
    this.ra = el('div.vdra', {}, this.ba, (this.ma = el('div.vdma', { 'aria-hidden': 'true' }))); this.gr = el('button.vdgr', { type: 'button', 'aria-label': 'Seguir', onclick: () => this.alterna() }, ico('play'));
    this.nodo = el('div.vdo', {}, this.cv, el('div.vdto', { onclick: () => this.alterna() }), this.gr, (this.es = el('div.vdes', { role: 'status' }, el('i'), el('span', {}, 'Cargando la voz'))), (this.ca = el('header.vdca', {}, this.nu, this.tt, u.boton('', () => this.cierra(), { c: 'red', i: 'x', tit: 'Cerrar el video' }))), (this.pa = el('div.vdpa', {}, (this.t2 = el('p.vdt2', { 'aria-hidden': 'true' })), this.qn, this.su, el('div.vdco', {}, this.pp, u.boton('', () => this.salta(this.donde() - 10), { c: 'red plano', i: 'diez', tit: 'Devolver 10 segundos' }), this.ra, this.ti))), (this.fi = el('div.vdfi', { hidden: true })));
    this.o = u.abre(this.nodo, { llena: true, cierra: () => this.cierra(), clase: 'vdve' }); this.te = (e) => { if (this.ido || J.ui.pila.at(-1) !== this.o) return; if (e.key === ' ' && e.target.tagName !== 'BUTTON') { e.preventDefault(); this.alterna(); } else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.target !== this.ba) this.salta(this.donde() + (e.key === 'ArrowLeft' ? -5 : 5)); }; addEventListener('keydown', this.te); this.oc = () => { if (document.hidden) this.para(); }; document.addEventListener('visibilitychange', this.oc); this.rs = () => this.mide(); addEventListener('resize', this.rs); if (window.ResizeObserver) { this.ob = new ResizeObserver(() => this.mide()); this.ob.observe(this.nodo); }
    this.pinta0(); this.mide(); let a = performance.now(); this.f = (t) => { if (this.ido) return; requestAnimationFrame(this.f); if (t - a < 30) return; const dt = min(0.1, (t - a) / 1000); a = t; this.cuadro(dt); }; requestAnimationFrame(this.f); this.pon(0, 0); if (!J.est.a.voces || J.est.a.mudo) u.aviso('Las voces están apagadas. Sigue los subtítulos, o enciéndelas en «Ajustes».', { i: 'oye', seg: 4.5 }); return this;
  }
  // título, marcas de la barra y música del video que toca
  pinta0() { const V = this.V, son = this.J.son; this.nodo.style.setProperty('--t', TEMA[V.k].c); this.nu.textContent = V.n; this.tt.textContent = V.tit; this.t2.replaceChildren(el('i.nu', {}, V.n), el('span', {}, V.tit)); this.nodo.setAttribute('aria-label', `Video: ${V.tit}`); this.ba.max = V.tot.toFixed(1); this.ma.replaceChildren(...V.L.slice(1).map((l) => el('i', { style: `left:${(100 * l.ini) / V.tot}%` }))); this.fi.hidden = true; this.fi.replaceChildren(); this.nodo.classList.toggle('vdse', V.serio); this.acabo = false; son.musica({ 1: 'orilla', 2: 'canoas', 3: 'tiempo', 4: 'mapa', 5: 'orilla' }[V.k]); son.modo(V.serio ? 1 : 0); }
  mide() { const w = this.nodo.clientWidth, h = this.nodo.clientHeight; if (!w || !h) return; const lado = w > h && h < 520, P = this.pa.getBoundingClientRect(), C = this.ca.getBoundingClientRect(), k = `${w}|${h}|${lado ? P.width : P.height}|${C.height}`; if (k === this.med) return; this.med = k; this.nodo.classList.toggle('vdl', lado); this.m.mide(w, h, min(2, window.devicePixelRatio || 1), lado ? 0 : C.height, lado ? 0 : P.height + 10, lado ? P.width + 16 : 0); this.sucio = true; }
  // ---- tiempo. El reloj es el del sonido, así el dibujo nunca se separa de la voz
  reloj() { const c = this.J.son.c; return this.conS && c ? c.currentTime - (c.outputLatency || 0) : performance.now() / 1000; }
  donde() { return this.V.L[this.n].ini + this.t; }
  async pon(n, t = 0, quieto = false) {
    const J = this.J, l = this.V.L[n], id = ++this.tok; this.corta(); this.n = n; this.t = t; this.buf = null; this.va = false; this.sucio = true; if (quieto) { this.botones(); return; }
    this.va = true; this.botones(); let b = null; if (J.voces.activa && l.v) { this.esp = true; const ve = setTimeout(() => { if (id === this.tok && this.esp) this.es.classList.add('on'); }, 380); b = await Promise.race([J.voces._sonido(l.c, l.v), plazo(7000)]); clearTimeout(ve); if (id !== this.tok) return; this.esp = false; this.es.classList.remove('on'); } this.buf = b; if (this.va) this.arranca(); const s = this.V.L[n + 1]; if (s?.v && J.voces.activa) J.voces._sonido(s.c, s.v);
  }
  arranca() {
    const son = this.J.son, c = son.c, t = this.t, b = this.buf; this.conS = !!b && c?.state === 'running'; if (this.conS) { const a = c.currentTime + 0.03; if (t < b.duration) { const g = c.createGain(), s = c.createBufferSource(); g.connect(son.vz); s.buffer = b; s.connect(g); s.start(a, max(0, t)); this.src = { s, g }; } this.cero = a - t; } else this.cero = performance.now() / 1000 - t;
    son.baja(true); if (son.on) son.fx_.gain.setTargetAtTime(son.vf * 0.5, c.currentTime, 0.05);
  }
  corta() { const x = this.src; this.src = null; if (!x) return; try { const c = this.J.son.c, t = c.currentTime; x.g.gain.setTargetAtTime(0, t, 0.015); x.s.stop(t + 0.08); } catch { /* ya terminó */ } }
  para() { if (!this.va) return; this.va = false; this.tok++; this.esp = false; this.es.classList.remove('on'); this.corta(); this.J.son.baja(false); this.botones(); }
  sigue() { if (this.va || this.acabo) return; this.pon(this.n, this.t); }
  alterna() { if (this.acabo) return; this.J.son.arranca(); this.va ? this.para() : this.sigue(); }
  botones() { this.pp.replaceChildren(ico(this.va ? 'pausa' : 'play')); this.pp.setAttribute('aria-label', this.va ? 'Pausar' : 'Seguir'); this.nodo.classList.toggle('vdq', !this.va && !this.acabo && !this.arr); }
  // a qué frase y a qué segundo de ella corresponde un momento del video
  busca(s) { const L = this.V.L; s = max(0, min(this.V.tot - 0.3, s)); let n = L.length - 1; while (n && L[n].ini > s) n--; return [n, s - L[n].ini]; }
  salta(s) { if (this.acabo) return this.repite(s); const [n, t] = this.busca(s), v = this.va; this.m.salta(); this.pon(n, t, !v); }
  arrastra(s) { if (!this.arr) { this.arr = true; this.iba = this.va; if (this.va) { this.va = false; this.tok++; this.corta(); } } const [n, t] = this.busca(s); this.n = n; this.t = t; this.m.salta(); this.sucio = true; this.nodo.classList.remove('vdq'); }
  suelto(s) { this.arr = false; const [n, t] = this.busca(s); this.pon(n, t, !this.iba); }
  repite(s = 0) { this.acabo = false; this.fi.hidden = true; this.m.salta(); const [n, t] = this.busca(s); this.pon(n, t); }
  // cuánto abre la boca quien habla: la fuerza de la voz en ese instante
  labios(t) { const b = this.buf, l = this.V.L[this.n]; let v = 0; if (b) { const d = b.getChannelData(0), i = floor(t * b.sampleRate); let s = 0, n = 0; for (let j = max(0, i - 500); j < min(d.length, i + 500); j += 5) { s += d[j] * d[j]; n++; } v = n ? min(1, sqrt(s / n) * 6) : 0; } else if (t < l.dur) v = min(1, abs(sin(t * 12.7) * 0.7 + sin(t * 20.3) * 0.5)); return (this.bo += ((this.va ? v : 0) - this.bo) * 0.55); }
  cuadro(dt) {
    const son = this.J.son; son.actualiza?.(dt, null); const l = this.V.L[this.n]; if (this.va && !this.esp && !this.arr) { this.t = max(this.t, this.reloj() - this.cero); if (this.t >= l.T) { if (this.n < this.V.L.length - 1) { this.pon(this.n + 1, 0); } else this.fin(); return; } } else if (!this.sucio) return;
    this.sucio = false; const V = this.V, t = max(0, this.t), L = V.L[this.n]; this.m.pinta(ESCENAS[V.id][this.n], t, { n: this.n, q: L.q, dur: L.dur, T: L.T, g: L.ini + t, M: L.M, seg: L.seg, txt: L.txt, boca: this.labios(t), serio: V.serio, k: V.k, ideas: V.ideas, tit: V.tit });
    let s = L.sub[0][1]; for (const [a, x] of L.sub) if (t >= a) s = x; if (s !== this.sub) { this.sub = s; this.su.textContent = s; } const q = L.q === 'kuntur' ? 'Kuntur' : 'Narrador'; if (q !== this.qui) { this.qui = q; this.qn.textContent = q; this.pa.classList.toggle('vdk', q === 'Kuntur'); }
    const d = L.ini + t; if (!this.arr) this.ba.value = d.toFixed(1); this.ra.style.setProperty('--v', (100 * d) / V.tot + '%'); const r = max(0, Math.round(V.tot - d)), x = `${floor(r / 60)}:${String(r % 60).padStart(2, '0')}`; if (x !== this.tx) { this.tx = x; this.ti.textContent = x; this.ba.setAttribute('aria-valuetext', `Faltan ${r} segundos`); }
  }
  // ---- al final: las tres ideas, la pregunta para pensar y qué sigue
  fin() {
    const J = this.J, V = this.V, u = J.ui; this.va = false; this.acabo = true; this.tok++; this.corta(); J.son.baja(false); if (!this.todos) marca(J, V.k, V.i); this.botones(); J.son.fx(V.serio ? 'campana' : 'racha', V.serio ? 0.5 : 1); const s = sigue(J, V.k, V.i, this.todos), ult = V.L.at(-1).txt;
    const pie = [u.boton('Repetir', () => this.repite(), { c: 'plano', i: 'otra' }), s ? u.boton('Siguiente', () => { this.carga(...s); this.m.salta(); this.pinta0(); this.mide(); this.pon(0, 0); }, { c: 'oro', i2: 'sig' }) : u.boton('Listo', () => this.cierra(), { c: 'oro', i: 'si' })];
    this.fi.replaceChildren(el('section.hoja', {}, el('header.cab', {}, ico('video'), el('div.tt', {}, el('h2', {}, 'Quédate con esto'), el('p', {}, V.tit)), u.boton('', () => this.cierra(), { c: 'red', i: 'x', tit: 'Cerrar' })), el('div.cu', {}, el('ol.vdid', {}, V.ideas.map((t, i) => el('li', { style: `animation-delay:${0.1 + i * 0.13}s` }, t))), el('div.vdpe', {}, el('b', {}, 'Para pensar'), el('p', {}, ult))), el('div.pie', {}, pie))); this.fi.hidden = false; this.fi.querySelector('.pie .oro')?.focus?.({ preventScroll: true });
  }
  cierra() { if (this.ido) return; const J = this.J, son = J.son; this.ido = true; if (J.cine === this) J.cine = null; this.tok++; this.va = false; this.corta(); removeEventListener('keydown', this.te); removeEventListener('resize', this.rs); document.removeEventListener('visibilitychange', this.oc); this.ob?.disconnect(); son.baja(false); son._vol?.(); son.modo(this.cal); if (this.mus && this.mus !== son.tema) son.musica(this.mus); J.manual = this.manual; this.o.cerrar(); this.cv.width = this.cv.height = 1; this.m.fo.clear(); this.al?.(); }
}
export const verVideo = (J, k, i, o) => new Cine(J, k, i, o).abre();
// botón para abrir el video de una lámina ya ganada
export const botonVideo = (J, k, i, { t = 'Ver el video', c = 'teal', al = null, todos = false } = {}) => { const b = J.ui.boton(t, () => verVideo(J, k, i, { al, todos }), { c, i: 'video' }); b.classList.add('bvi'); return b; };
