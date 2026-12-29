// Lo que se ve encima del mundo: corazones, voces, brújula, tarjeta de la pregunta, botones, etiquetas y avisos grandes.
import { el, ico, $, figura } from './ui.js';
import { svg } from './iconos.js';
export const CORAZON = '<svg viewBox="0 0 32 30"><path class="f" d="M16 28C6 21 2 15.500 2 9.500 2 5 5.300 2 9.200 2c3 0 5.500 1.700 6.800 4.300C17.300 3.700 19.800 2 22.800 2 26.700 2 30 5 30 9.500c0 6-4 11.500-14 18.500z"/><path class="b" d="M8.500 6.500c-2 .3-3 2-2.800 4"/></svg>';
export const PLUMA = '<svg viewBox="0 0 24 24"><path d="M20.500 2.500C12 3 6.500 8 5.500 16.500 13 16 19 11.500 20.500 2.500z" fill="#FFC93C" stroke="#12183A" stroke-width="1.800" stroke-linejoin="round"/><path d="M3 21.500 14 9" stroke="#12183A" stroke-width="2.200" stroke-linecap="round"/></svg>';
const KUN = '<svg viewBox="0 0 48 48"><path d="M9 28c0-12 6-20 15-20s15 8 15 20c0 8-6 13-15 13S9 36 9 28z" fill="#27315A" stroke="#12183A" stroke-width="2.500"/><path d="M20 9c0-4 2-6 4-6.500 2 .5 4 2.500 4 6.500" fill="#FF8A6E" stroke="#12183A" stroke-width="2"/><path d="M24 20c-3-5-12-4-12 4 0 7 6 11 12 11s12-4 12-11c0-8-9-9-12-4z" fill="#FFE9D2"/><circle cx="18" cy="24" r="4.200" fill="#fff" stroke="#12183A" stroke-width="1.600"/><circle cx="30" cy="24" r="4.200" fill="#fff" stroke="#12183A" stroke-width="1.600"/><circle cx="18.500" cy="24.500" r="2.200" fill="#12183A"/><circle cx="29.500" cy="24.500" r="2.200" fill="#12183A"/><path d="M20.500 27.500h7L24 33z" fill="#FFB52E" stroke="#12183A" stroke-width="1.600" stroke-linejoin="round"/></svg>';
const ALAS = '<svg viewBox="0 0 48 48" fill="none" stroke="#12183A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M24 36V13M14 22 24 12l10 10"/><path d="M11 40h26" stroke-width="3.400"/></svg>';
export const RUMBO8 = ['norte', 'nororiente', 'oriente', 'suroriente', 'sur', 'suroccidente', 'occidente', 'noroccidente'];
export const rumbo8 = (dx, dz) => RUMBO8[(Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) + 8) % 8];

export class Pantalla {
  constructor(J) {
    this.J = J; this.hud = $('#hud'); this.etq = $('#etq'); this.L = new Set(); const b = (c, h, t, fn) => el('button.' + c, { type: 'button', 'aria-label': t, html: h, onclick: fn });
    this.cor = el('div.cor', { role: 'img', 'aria-label': 'Corazones' }); this.voz = el('button.voz', { type: 'button', 'aria-label': 'Voces recuperadas', onclick: () => J.libro('voces') }); this.plu = el('button.plu', { type: 'button', 'aria-label': 'Plumas doradas', onclick: () => J.libro('kuntur') }, el('i', { html: PLUMA }), el('b', {}, '0'));
    this.agu = el('i.agu'); this.rum = el('span'); this.bru = el('button.brj', { type: 'button', 'aria-label': 'Brújula', onclick: () => J.norte() }, el('i.ros', {}, el('b.n', {}, 'N'), el('b.e', {}, 'E'), el('b.s', {}, 'S'), el('b.o', {}, 'O')), this.agu); this.pau = b('pau', '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke="#12183A" stroke-width="4" stroke-linecap="round"/></svg>', 'Pausa', () => J.pausa());
    this.arr = el('div.arr', {}, this.cor, this.voz, this.plu, el('span.hue'), this.bru, this.pau);
    this.tt = el('b.tt'); this.tx = el('p'); this.ll = el('div.lleva', { hidden: true }); this.pt = el('div.pts'); this.op = el('div.rsp', { hidden: true }); this.oir = b('oir', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4.500v-15L8 9z" fill="currentColor"/><path d="M16.500 8.500c2 2 2 5 0 7M19.500 5.500c4 4 4 9 0 13"/></svg>', 'Escuchar', () => J.oyeTarjeta()); this.pis = b('pis', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.300" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21.500h4M12 2.500a6.500 6.500 0 0 0-4 11.700c.8.7 1 1.300 1 2.300h6c0-1 .2-1.600 1-2.300A6.500 6.500 0 0 0 12 2.500z"/></svg>', 'Pista', () => J.pideP());
    this.tar = el('div.tar', { hidden: true }, el('div.cu0', {}, this.tt, this.tx, this.op, this.ll, this.pt), el('div.bts', {}, this.oir, this.pis));
    this.meta = el('button.mta', { type: 'button', hidden: true, onclick: () => J.norte() });
    this.acc = el('button.ac', { type: 'button', 'aria-label': 'Acción' }, el('i'), el('span')); this.sal = b('st', ALAS, 'Saltar. Mantén para planear', () => {}); this.esp = el('button.es', { type: 'button', 'aria-label': 'Vuelo del cóndor' }, el('i.an'), el('i.ku', { html: KUN }));
    this.bot = el('div.bot', {}, el('div.f1', {}, this.esp, this.sal), this.acc); this.hud.append(this.arr, this.meta, this.tar, this.bot); this.com = el('div', { id: 'com', 'aria-live': 'polite' }); this.hud.after(this.com); this.med = 0;
  }
  on(v) { this.hud.classList.toggle('on', v); this.etq.classList.toggle('on', v); }
  // ---- cabecera
  corazones(n, m) { if (n === this._c && m === this._m) return; const baja = n < this._c; this._c = n; this._m = m; this.cor.replaceChildren(...Array.from({ length: m }, (_, i) => el('i' + (n >= (i + 1) * 2 ? '' : n === i * 2 + 1 ? '.me' : '.va'), { html: CORAZON }))); this.cor.setAttribute('aria-label', `${n / 2} de ${m} corazones`); if (baja) { this.cor.classList.remove('sac'); void this.cor.offsetWidth; this.cor.classList.add('sac'); } }
  voces(n, m) { this.voz.replaceChildren(el('i', { html: svg('voz') }), el('b', {}, `${n}/${m}`)); this.voz.setAttribute('aria-label', `Voces recuperadas: ${n} de ${m}`); this.voz.hidden = !m; }
  plumas(n) { const b = this.plu.lastChild; if (b.textContent === String(n)) return; b.textContent = n; this.plu.classList.remove('sal2'); void this.plu.offsetWidth; this.plu.classList.add('sal2'); }
  brujula(dx, dz, ver) { this.agu.style.opacity = ver ? 1 : 0; if (ver) { let a = Math.atan2(dx, -dz) * 57.2958; const p = this._a ?? a; let g = a - (((p % 360) + 360) % 360); g = ((g + 540) % 360) - 180; a = p + g * 0.25; this._a = a; this.agu.style.transform = `rotate(${a.toFixed(1)}deg)`; } }
  objetivo(t) { this.meta.hidden = !t; if (t) this.meta.replaceChildren(ico('brujula'), el('span', {}, t)); }
  // ---- tarjeta
  tarjeta(o) { if (!o) { this.tar.hidden = true; this.J.tarj = null; return; } this.J.tarj = o; this.tar.hidden = false; this.tt.textContent = o.tit || ''; this.tt.hidden = !o.tit; const t = this.J.ui.texto(o.t); if (this.tx.textContent !== t) { this.tx.replaceChildren(...[].concat(this.J.ui.glosa ? this.J.ui.glosa(t) : t)); this.tar.classList.remove('en'); void this.tar.offsetWidth; this.tar.classList.add('en'); } this.tar.classList.remove('ok', 'mal'); this.tar.classList.toggle('ru', !!o.rumor); this.pis.hidden = !o.pista; this.op.hidden = !o.ops; this.tar.classList.toggle('conop', !!o.ops); if (o.ops) { this.op.classList.toggle('dos', o.ops.length === 2 && o.ops.every((x) => x.t.length < 25)); this.op.replaceChildren(...o.ops.map((x) => el('span', {}, figura(x.f), el('b', {}, this.J.ui.texto(x.t))))); } this.pt.replaceChildren(...(o.n ? Array.from({ length: o.n }, (_, i) => el('i' + (i < o.i ? '.si' : i === o.i ? '.ya' : ''))) : [])); this.lleva(null); }
  lleva(d) { this.ll.hidden = !d; if (d) this.ll.replaceChildren(el('i', { html: svg(d.ic) }), el('span', {}, d.largo || d.t)); }
  // marca una respuesta como apagada, buena o mala
  opcion(f, c) { const o = this.J.tarj?.ops; if (!o) return; const i = o.findIndex((x) => x.f === f); this.op.children[i]?.classList.add(c); }
  dice(t, c = '') { this.tx.textContent = this.J.ui.texto(t); this.tar.className = 'tar en ' + c; this.op.hidden = true; }
  // ---- botones
  accion(o) { const k = o ? o.t + o.i : ''; if (k === this._ac) return; this._ac = k; this.acc.classList.toggle('no', !o); this.acc.firstChild.innerHTML = o ? svg(o.i || 'chispa') : ''; this.acc.lastChild.textContent = o ? o.t : ''; this.acc.classList.toggle('va', !!o?.pri); }
  especial(k) { if (Math.abs(k - this.med) < 0.004) return; this.med = k; this.esp.style.setProperty('--m', (k * 100).toFixed(1)); this.esp.classList.toggle('li', k >= 1); }
  // ---- letreros grandes en el centro
  grita(t, c = '', seg = 1.3) { const n = el('div.gr' + (c ? '.' + c.split(' ').join('.') : ''), {}, ...[].concat(t).map((x, i) => el(i ? 'small' : 'b', {}, x))); this.com.replaceChildren(n); clearTimeout(this._tg); this._tg = setTimeout(() => { n.classList.add('ido'); setTimeout(() => n.remove(), 260); }, seg * 1000); }
  // ---- etiquetas pegadas al mundo
  et(t, pos, { c = '', dy = 0, ic = null, fig = null } = {}) { const n = el('div.et' + (c ? '.' + c.split(' ').join('.') : ''), {}, ic && el('i', { html: svg(ic) }), fig !== null ? figura(fig) : null, el('span', {}, t)); this.etq.append(n); const o = { n, pos, dy, cat: /\bcat\b/.test(c), gu: !/\bpz\b/.test(c), fg: fig !== null, vis: true, p: {}, texto: (x) => { n.lastChild.textContent = x; o.an = 0; }, clase: (k, v) => n.classList.toggle(k, v), quita: () => { this.L.delete(o); n.classList.add('ido'); setTimeout(() => n.remove(), 180); } }; this.L.add(o); return o; }
  // Las etiquetas de piezas y cajas no se tapan ni quedan detrás de la tarjeta: si dos se cruzan, se abren hacia los lados o la de más atrás sube.
  etiquetas() {
    const M = this.J.M, w = M.w, h = M.h, V = this.lv || (this.lv = []); V.length = 0; let nc = 0, ac = 0;
    if (!(this.nq = ((this.nq || 0) + 1) % 8) || this.tope == null) { const t = this.tar; this.tope = !t.hidden && t.offsetTop < h * 0.4 ? t.offsetTop + t.offsetHeight + 7 : w > h ? 65 : 58; this.pie = !t.hidden && t.offsetTop >= h * 0.4 ? t.offsetHeight + 8 : 0; this.obs = [...this.hud.querySelectorAll('.kun:not(.ido),.tips:not(.ido)')].map((n) => ({ fijo: true, an: n.offsetWidth / 2, al: n.offsetHeight, x: n.offsetLeft + n.offsetWidth / 2, y: n.offsetTop + n.offsetHeight, ex: 0, ey: 0 })); }
    for (const o of this.L) {
      const P = o.pos; let v = o.vis && P.vis !== false;
      if (v) {
        const y = (P.pos || P).y + o.dy, q = P.pos || P; M.pantalla(q.x, y, q.z, o.p); v = o.p.v && o.p.x > -70 && o.p.x < w + 70 && o.p.y > (o.gu ? 30 : Math.max(30, this.tope - 4)) && o.p.y < h + 30;
        if (v) { if (!o.an) { o.an = o.n.offsetWidth / 2 || 40; o.al = o.n.offsetHeight || 26; } o.x = o.pega ? Math.max(o.an + 6, Math.min(w - o.an - 6, o.p.x)) : o.p.x; o.y = o.pega || o.fg ? Math.max(o.p.y, this.tope + o.al) : o.p.y; o.ex = o.ey = 0; V.push(o); if (o.cat && o.pega) { nc++; ac += o.an * 2 + 5; } }
      }
      if (v !== o.v) { o.v = v; o.n.style.opacity = v ? 1 : 0; if (v) { o.an = 0; o.sx = o.sy = null; } }
    }
    if (V.length && this.obs.length) { for (const c of this.obs) for (const o of V) { if (!o.pega || !o.an || Math.abs(o.x - c.x) >= o.an + c.an || o.y <= c.y - c.al || o.y - o.al >= c.y) continue; const de = c.x + c.an + 4 - o.x + o.an, su = o.y - c.y + c.al + 4, ba = c.y + 4 - o.y + o.al, sP = o.y - su - o.al >= this.tope, dP = o.x + de + o.an < w; if (sP && su <= Math.min(dP ? de : 1e9, ba)) o.y -= su; else if (dP && de <= ba * 1.6) o.x += de; else o.y += ba; } V.push(...this.obs); } const cabe = ac + 8 <= w; if (!cabe && nc > 2) for (const o of V) if (o.cat && o.pega && !o.est) { o.est = true; o.n.classList.add('est'); o.an = 0; }
    for (let k = 0; k < 24; k++) {
      let mueve = false;
      for (let i = 1; i < V.length; i++) for (let j = 0; j < i; j++) {
        const a = V[j], b = V[i]; if ((!a.pega && !b.pega) || !a.an || !b.an) continue; const dx = b.x + b.ex - a.x - a.ex, ox = a.an + b.an + 4 - Math.abs(dx); if (ox <= 0.5) continue;
        const dy = b.y + b.ey - b.al / 2 - a.y - a.ey + a.al / 2, oy = (a.al + b.al) / 2 + 4 - Math.abs(dy); if (oy <= 0.5) continue; mueve = true;
        if (ox < oy * 1.3 || (a.cat && b.cat && cabe)) { const s = dx >= 0 ? 1 : -1, r = a.pega && b.pega ? 0.5 : 1; if (a.pega) a.ex -= s * ox * r; if (b.pega) b.ex += s * ox * r; }
        else { const c = dy > 1 ? a : dy < -1 || !a.pega ? b : a, d = c === a ? b : a; const e = c.pega ? Math.min(oy, Math.max(0, c.y + c.ey - c.al - this.tope)) : 0; c.ey -= e; if (d.pega) d.ey += oy - e; }
        for (const c of [a, b]) if (c.pega) c.ex = Math.max(c.an + 6, Math.min(w - c.an - 6, c.x + c.ex)) - c.x;
      }
      if (!mueve) break;
      if (k === 23) { V.sort((a, b) => a.y + a.ey - a.al - (b.y + b.ey - b.al)); for (let i = 1; i < V.length; i++) for (let j = 0; j < i; j++) { const a = V[j], b = V[i]; if (b.pega && a.an && b.an && Math.abs(b.x + b.ex - a.x - a.ex) < a.an + b.an + 2 && b.y + b.ey - b.al < a.y + a.ey + 3 && b.y + b.ey > a.y + a.ey - a.al) b.ey = a.y + a.ey + b.al + 4 - b.y; } }
    }
    for (const o of V) { if (o.fijo) continue; o.sx = o.sx == null ? o.ex : o.sx + (o.ex - o.sx) * 0.22; o.sy = o.sy == null ? o.ey : o.sy + (o.ey - o.sy) * 0.22; o.n.style.transform = `translate(-50%,-100%) translate(${(o.x + o.sx).toFixed(1)}px,${(o.y + o.sy).toFixed(1)}px)`; }
  }
  limpiaE() { for (const o of [...this.L]) { o.n.remove(); } this.L.clear(); }
}

// ---------------------------------------------------------------- mando: palanca donde caiga el pulgar, botones y teclado
export class Controles {
  constructor(J) {
    this.J = J; this.x = 0; this.z = 0; this.salto = false; this.activa = true; const z = $('#zona'), pal = $('#pal'), bol = pal.firstElementChild; let id = null, ox = 0, oy = 0; const R = 50; this.k = new Set();
    const fin = () => { id = null; this.x = this.z = 0; pal.classList.remove('on'); };
    z.addEventListener('pointerdown', (e) => { if (!this.activa || id !== null) { J.toca?.(e); return; } J.son.arranca(); id = e.pointerId; ox = e.clientX; oy = e.clientY; const m = 64; ox = Math.max(m, Math.min(innerWidth - m, ox)); oy = Math.max(m, Math.min(innerHeight - m, oy)); pal.style.left = ox + 'px'; pal.style.top = oy + 'px'; bol.style.transform = ''; pal.classList.add('on'); try { z.setPointerCapture(id); } catch { /* nada */ } J.quitaPista?.(); });
    z.addEventListener('pointermove', (e) => { if (e.pointerId !== id) return; let dx = e.clientX - ox, dy = e.clientY - oy; const l = Math.hypot(dx, dy); if (l > R * 1.35) { ox += dx * (1 - (R * 1.35) / l); oy += dy * (1 - (R * 1.35) / l); pal.style.left = ox + 'px'; pal.style.top = oy + 'px'; dx = e.clientX - ox; dy = e.clientY - oy; } const q = Math.min(1, Math.hypot(dx, dy) / R), a = Math.atan2(dy, dx), f = q < 0.16 ? 0 : (q - 0.16) / 0.84; this.x = Math.cos(a) * Math.min(1, f * 1.15); this.z = Math.sin(a) * Math.min(1, f * 1.15); bol.style.transform = `translate(${Math.cos(a) * q * R}px,${Math.sin(a) * q * R}px)`; });
    for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) z.addEventListener(t, (e) => { if (e.pointerId === id) fin(); }); this.fin = fin;
    const P = J.pan; const sost = (n, ab, su) => { n.addEventListener('pointerdown', (e) => { e.preventDefault(); J.son.arranca(); n.classList.add('ap'); try { n.setPointerCapture(e.pointerId); } catch { /* nada */ } ab(); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) n.addEventListener(t, () => { if (n.classList.contains('ap')) { n.classList.remove('ap'); su?.(); } }); n.addEventListener('contextmenu', (e) => e.preventDefault()); };
    sost(P.sal, () => { this.salto = true; J.salta(); }, () => { this.salto = false; }); sost(P.acc, () => J.accion(true), () => J.accion(false)); sost(P.esp, () => J.especial());
    const T = { ArrowUp: 'n', KeyW: 'n', ArrowDown: 's', KeyS: 's', ArrowLeft: 'o', KeyA: 'o', ArrowRight: 'e', KeyD: 'e' };
    addEventListener('keydown', (e) => { if (e.target.closest?.('input,textarea') || e.ctrlKey || e.metaKey) return; if (J.ui.ocupada || !this.activa) return; const c = e.code; if (T[c]) { this.k.add(T[c]); this.tec(); e.preventDefault(); J.son.arranca(); } else if (e.repeat) { if (c === 'Space') e.preventDefault(); } else if (c === 'Space') { e.preventDefault(); this.salto = true; J.son.arranca(); J.salta(); } else if (c === 'KeyE' || c === 'Enter' || c === 'KeyJ') { e.preventDefault(); J.son.arranca(); J.accion(true); } else if (c === 'KeyQ' || c === 'KeyK') J.especial(); else if (c === 'KeyH') J.pideP(); else if (c === 'KeyL') J.oyeTarjeta(); else if (c === 'Escape' || c === 'KeyP') J.pausa(); });
    addEventListener('keyup', (e) => { const c = e.code; if (T[c]) { this.k.delete(T[c]); this.tec(); } if (c === 'Space') this.salto = false; if (c === 'KeyE' || c === 'Enter' || c === 'KeyJ') J.accion(false); }); addEventListener('blur', () => { this.k.clear(); this.tec(); this.salto = false; fin(); });
  }
  tec() { if (!this.k.size && !this._t) return; this._t = this.k.size > 0; this.x = (this.k.has('e') ? 1 : 0) - (this.k.has('o') ? 1 : 0); this.z = (this.k.has('s') ? 1 : 0) - (this.k.has('n') ? 1 : 0); }
  suelta() { this.k.clear(); this.x = this.z = 0; this.salto = false; this.fin(); }
}
