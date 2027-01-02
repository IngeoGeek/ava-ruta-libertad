// El motor de los videos del álbum: cada frase tiene una escena, y una escena es una función que dibuja según el tiempo.
// Todo se dibuja de nuevo en cada cuadro, así que se puede pausar, devolver o saltar a cualquier parte.
import { persona, kuntur, QUIEN, TINTA } from './cinegente.js';
import { COSA, FONDO, tx, globoD, placa, mapaCo } from './cinecosas.js';
const { min, max, sin, abs, PI, round } = Math;
export const pinza = (u) => (u < 0 ? 0 : u > 1 ? 1 : u), suave = (u) => { u = pinza(u); return u * u * (3 - 2 * u); }, sale = (u) => 1 - (1 - pinza(u)) ** 3, resorte = (u) => { u = pinza(u); return u === 0 ? 0 : u === 1 ? 1 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; }, bote = (u) => { u = pinza(u); const n = 7.5625; return u < 0.364 ? n * u * u : u < 0.727 ? n * (u -= 0.545) * u + 0.75 : u < 0.909 ? n * (u -= 0.818) * u + 0.9375 : n * (u -= 0.9545) * u + 0.984375; };
// lo que recibe cada escena
class Escena {
  constructor(m) { this.m = m; this.x = m.c; }
  // de 0 a 1 desde t0, en d segundos: parejo, suave o con rebote
  u(t0, d = 0.5) { return pinza((this.t - t0) / d); } s(t0, d = 0.5) { return suave((this.t - t0) / d); } r(t0, d = 0.5) { return resorte((this.t - t0) / d); }
  va(t0, d, a, b) { return a + (b - a) * this.s(t0, d); }
  entre(a, b) { return this.t >= a && this.t < b; }
  // en qué segundo se dice una palabra de la frase
  di(p, n = 0) { let i = -1; for (let j = 0; j <= n; j++) { i = this.txt.indexOf(p, i + 1); if (i < 0) { this.m.falta?.(p, this.txt); return 1e9; } } return this.seg(i) - 0.08; }
  // la escena sigue a la anterior: no hay corte
  sigue() { this.sig = true; }
  // un sonido en un instante
  son(t0, n, k) { if (t0 < 1e6) this.m.suena(this.n, t0, this.t, n, k); }
  cam(x, y, k = 1, r = 0) { const c = this.x; if (this.m.calma) return; c.scale(k, k); c.rotate(r); c.translate(-x, -y); this.ck = k; }
  fondo(n, o = {}) { this.m.fondo(n, o, this.g); }
  // entra, se mueve y sale. Todo lo demás pasa por aquí
  pon(x, y, s, o, f) {
    const en = o.en ?? -9, t = this.t, K = this.m.calma; if (t < en) return; const d = o.du || 0.46, u = en === -9 ? 1 : pinza((t - en) / d), q = o.sal === undefined ? 0 : pinza((t - o.sal) / (o.ds || 0.3)); if (q >= 1) return;
    let dx = 0, dy = 0, k = 1, r = o.r || 0, a = o.al ?? 1; const c = this.x, h = o.fa ?? x * 0.013 + y * 0.007, g = this.g;
    if (K) a *= u; else switch (u < 1 ? o.ent || (this.serio ? 'fade' : 'pop') : '') { case 'pop': k = max(0.001, resorte(u)); break; case 'cae': dy = -(1 - bote(u)) * (o.de || 760); break; case 'izq': dx = -(1 - sale(u)) * (o.de || 900); break; case 'der': dx = (1 - sale(u)) * (o.de || 900); break; case 'abajo': dy = (1 - sale(u)) * (o.de || 620); break; case 'arriba': dy = -(1 - sale(u)) * (o.de || 620); break; case 'gira': k = max(0.001, suave(u)); r -= (1 - suave(u)) * 3; break; case 'sella': k = 1 + (1 - sale(u)) * 1.6; a *= min(1, u * 3); break; case 'fade': a *= suave(u); break; }
    if (q) { const e = q * q; if (K) a *= 1 - q; else switch (o.sale || 'fade') { case 'pop': k *= 1 - e; break; case 'izq': dx -= e * 1000; break; case 'der': dx += e * 1000; break; case 'arriba': dy -= e * 900; break; case 'abajo': dy += e * 800; break; case 'cae': dy += e * 900; r += e * 0.9; break; default: a *= 1 - q; } }
    if (!K) switch (o.mueve) { case 'flota': dy += sin(g * 1.9 + h) * 9; break; case 'late': k *= 1 + 0.045 * sin(g * 4.6 + h); break; case 'mece': r += sin(g * 1.9 + h) * 0.06; break; case 'vibra': dx += sin(g * 57) * 4; r += sin(g * 43) * 0.012; break; case 'gira': r += g * (o.vg || 0.6); break; case 'brinca': dy -= abs(sin(g * 5.2 + h)) * 18; break; }
    c.save(); c.translate(x + dx, y + dy); if (r) c.rotate(r); k *= s; c.scale(o.flip ? -k : k, k); if (a < 1) c.globalAlpha *= a; f(c, u); c.restore();
  }
  // lista de gestos en el tiempo: ['quieto', 2.1, 'punta', 4, 'saluda']
  ges(G) { if (!Array.isArray(G)) return { ges: G }; let g = G[0], g0 = null, t0 = -9; for (let i = 1; i < G.length; i += 2) if (this.t >= G[i]) { g0 = g; g = G[i + 1]; t0 = G[i]; } return { ges: g, ges0: g0, gu: pinza((this.t - t0) / 0.24) }; }
  per(id, x, y, s, o = {}) { const g = this.g, en = o.en ?? -9, an = o.anda ?? ((o.ent === 'izq' || o.ent === 'der') && this.t < en + (o.du || 0.46) ? 1 : 0), D = typeof id === 'string' ? QUIEN[id] : id, h = o.habla; this.pon(x, y, s, o, (c) => persona(c, D, { t: g, ...this.ges(o.ges || 'quieto'), anda: this.m.calma ? 0 : an, mira: o.mira, animo: o.animo, mano: o.mano, detras: o.detras, ladea: o.ladea, boca: h ? this.boca : 0, habla: h ? 1 : 0 })); }
  kun(x, y, s, o = {}) { const h = o.habla ?? this.q === 'kuntur'; this.pon(x, y, s, o, (c) => kuntur(c, { t: this.g, ...this.ges(o.ges || 'quieto'), mira: o.mira, animo: o.animo || (this.serio ? 'serio' : ''), boca: h ? this.boca : 0, habla: h ? 1 : 0 })); }
  obj(n, x, y, s, o = {}) { this.pon(x, y, s, o, (c) => COSA[n](c, this.g, o)); }
  // letras. z: tamaño; o.bor: borde; o.k: color
  tex(t, x, y, z, o = {}) { this.pon(x, y, 1, o, (c) => String(t).split('|').forEach((s, i) => tx(c, s, 0, i * z * 1.02, z, o.k || TINTA, { al: o.a, bor: o.bor ?? z * 0.2, bk: o.bk || '#FFFFFF', f: o.f }))); }
  placa(t, x, y, z, o = {}) { this.pon(x, y, 1, o, (c) => placa(c, t, 0, 0, z, o.k || TINTA, o.tk || '#FFFFFF')); }
  globo(t, x, y, z, o = {}) { this.pon(x, y, 1, o, (c) => globoD(c, t, 0, 0, z, { p: o.p === undefined ? -1 : o.p, k: o.k || '#FFFFFF', tk: o.tk || TINTA, abajo: o.arr ? -1 : 1, w: o.w || 0 })); }
  dib(x, y, s, o, f) { this.pon(x, y, s, o, f); }
  mapa(z = 62, x = 0, y = 0, o = {}) { let f; this.pon(x, y, 1, o, (c) => { f = mapaCo(c, z); }); const [a, b] = [x, y]; return f ? (la, lo) => { const p = f(la, lo); return [p[0] + a, p[1] + b]; } : null; }
}
export class Motor {
  // suena(nombre, volumen): para los efectos. calma: sin movimientos, para quien los apaga
  constructor(cv, { suena = null, calma = false } = {}) { this.cv = cv; this.c = cv.getContext('2d'); this.fx = suena; this.calma = calma; this.fo = new Map(); this.dichos = new Set(); this.z = new Escena(this); this.ult = -1; this.foto = null; }
  // ancho y alto de la pantalla; arr, aba y der: lo que tapan el título, los subtítulos y, acostado, el panel de la derecha
  mide(w, h, dpr, arr = 0, aba = 0, der = 0) { this.w = w; this.h = h; this.dpr = dpr; this.cv.width = round(w * dpr); this.cv.height = round(h * dpr); const H = h - arr - aba, A = w - der; this.cx = A / 2; this.cy = arr + H / 2; this.S = max(min(A / 884, H / 934), this.cx / 1380, (w - this.cx) / 1380, this.cy / 1380, (h - this.cy) / 1380); /* a lo ancho todo cabe en ±442; a lo alto, entre -430 y 482: si falta campo abajo, el dibujo sube un poco */ this.cy -= min(26, max(0, 482 - H / 2 / this.S)) * this.S; this.fo.clear(); this.foto = null; this.hay = false; }
  suena(n, t0, t, f, k) { const c = n + f + t0.toFixed(2); if (this.dichos.has(c)) return; if (t >= t0) { this.dichos.add(c); if (t - t0 < 0.3) this.fx?.(f, k); } }
  // al devolver o saltar, los sonidos que vienen después vuelven a estar por sonar
  salta() { this.dichos.clear(); this.ult = -1; this.foto = null; }
  fondo(n, o, g) {
    const F = FONDO[n], c = this.c, W = 1400, z = this.z; if (F.fijo) { const k = n + JSON.stringify(o); let b = this.fo.get(k); if (!b) { if (this.fo.size > 2) this.fo.delete(this.fo.keys().next().value); const e = this.S * this.dpr, M = 1.16, x0 = max(-W, (-this.cx / this.S) * M), x1 = min(W, ((this.w - this.cx) / this.S) * M), y0 = max(-W, (-this.cy / this.S) * M), y1 = min(W, ((this.h - this.cy) / this.S) * M), q = document.createElement('canvas'); q.width = Math.ceil((x1 - x0) * e); q.height = Math.ceil((y1 - y0) * e); const d = q.getContext('2d'); d.scale(e, e); d.translate(-x0, -y0); d.lineJoin = 'round'; F.fijo(d, o); b = { q, x0, y0, w: q.width / e, h: q.height / e }; this.fo.set(k, b); } c.drawImage(b.q, b.x0, b.y0, b.w, b.h); } F.vivo?.(c, this.calma ? 1 : g, o); void z;
  }
  // pinta la escena f en el instante t. i: { n, q, dur, T, g, M (marcas en segundos), boca, serio }
  pinta(f, t, i) {
    const c = this.c, z = this.z, e = this.S * this.dpr, nueva = i.n !== this.ult; if (nueva && this.ult >= 0 && !this.calma) { const p = (this.foto ||= document.createElement('canvas')); p.width = this.cv.width; p.height = this.cv.height; p.getContext('2d').drawImage(this.cv, 0, 0); this.hay = true; } else if (nueva) this.hay = false; this.ult = i.n;
    Object.assign(z, { a: 1e9, b: 1e9, c: 1e9, d: 1e9 }, i.M, { n: i.n, q: i.q, t, dur: i.dur, T: i.T, g: i.g, boca: i.boca || 0, serio: !!i.serio, k: i.k, ideas: i.ideas || [], tit: i.tit || '', txt: i.txt || '', seg: i.seg || (() => 1e9), V: this.h > this.w, W: this.w / 2 / this.S, arr: -this.cy / this.S, aba: (this.h - this.cy) / this.S, sig: false, ck: 1 });
    c.setTransform(e, 0, 0, e, this.cx * this.dpr, this.cy * this.dpr); c.globalAlpha = 1; c.lineJoin = 'round'; c.lineCap = 'round'; f(z); c.setTransform(1, 0, 0, 1, 0, 0);
    if (z.sig) this.hay = false; if (this.hay) { const u = pinza(t / 0.42); if (u >= 1) this.hay = false; else { const k = 1 + suave(u) * 0.07; c.globalAlpha = 1 - suave(u); c.drawImage(this.foto, (this.cv.width * (1 - k)) / 2, (this.cv.height * (1 - k)) / 2, this.cv.width * k, this.cv.height * k); c.globalAlpha = 1; } }
  }
}
