// Director: arranca el mundo, junta corredores, corre los juegos, reparte puntos y abre los menús.
import { Mundo, U, T, Malla } from './mundo.js';
import { Fisica, PASO } from './fisica.js';
import { Corredor } from './corredor.js';
import { Rival } from './rival.js';
import { Kuntur } from './compa.js';
import { Camara } from './camara.js';
import { Personaje, NH } from './personajes.js';
import { azar } from './malla.js';
import { SOBRIAS } from '../contenido/temas.js';
import { YO0, aprendiz, RIVALES, GENTE } from './elenco.js';
import { Sonido } from './audio.js';
import { Estado } from './estado.js';
import { UI, $, el, ico } from './ui.js';
import { Pantalla, Controles } from './pantalla.js';
import { Voces, HAY_VOCES } from './voces.js';
import { PEINADOS } from './crea.js';
import { Docente } from './docente.js';
import * as Menus from './menus.js';
import { Atras } from './atras.js';
import { datoDeHoy, sostiene } from './datos.js';
const { min, max, hypot, ceil, floor, random, abs } = Math;
export const INCRUSTADO = (() => { try { return window.self !== window.top; } catch { return true; } })();
const oro = (n) => n;

export class Juego {
  constructor(leer, leeVoz = () => Promise.reject(new Error('sin voces'))) {
    this._dato = leer; this.U = U; this.est = new Estado(); this.son = new Sonido(leeVoz); this.ui = new UI(this.est, this.son); this.voces = this.ui.voces = new Voces(this.son, this.est, leeVoz); this.son.vv = this.est.a.voces; this.ui.aplica(); this.doc = new Docente(this); this.t = 0; this.rel = []; this.cu = []; this.pr = null; this.show = null; this.modo = 'carga'; this.imgs = {}; this.vel = 1; this.rapido = 1; this.riv = []; this.corr = []; this.ses = 0; this.ui.cambio = () => { if (this.ui.ocupada) this.con?.suelta(); };
  }
  get p() { return this.est.p; }
  get esc() { return this.M; }
  get jugando() { return this.modo === 'juego'; }
  // ================================================================ arranque
  async inicia() {
    const b = $('#carga .bar i'), prog = (k) => { b.style.transform = `scaleX(${0.03 + 0.97 * k})`; }, resp = () => new Promise((r) => setTimeout(r)); datoDeHoy(this.est); const abre = sostiene(() => this.dia?.aplica()); prog(0.1); await new Promise((r) => setTimeout(r, 30)); const c = this.est.a.calidad; this.M = new Mundo($('#c'), { nivel: c === 'baja' ? 0 : c === 'media' ? 1 : 2, auto: c === 'auto' }); this.F = new Fisica(); prog(0.25); await resp(); this.cam = new Camara(this.M); this.jug = { mirarA: (o) => (o ? this.cam.plano(o.p, o.q, o.fov) : this.cam.suelta()) }; this.pan = new Pantalla(this); this.con = new Controles(this);
    this.yoC = new Corredor(this, aprendiz(YO0), true); this.yoC.alAgua = () => this.pr?.cayo?.(this.yoC); this.per = this.yoC.p; this.K = new Kuntur(this.M, GENTE.kuntur); this._flecha(); prog(0.4); await resp(); for (const [i, r] of RIVALES.entries()) { const q = new Rival(this, { ...aprendiz(r.y, 0.62), n: r.n }, i); q.p.ver(false); this.rivT = [...(this.rivT || []), q]; if (i % 3 === 2) { prog(0.4 + 0.05 * i); await resp(); } } this.corr = [this.yoC]; this.img('peinados.webp').then((u) => { this.pei = u; }); addEventListener('resize', () => this.M.tam()); window.visualViewport?.addEventListener('resize', () => this.M.tam()); Menus.escenaPortada(this); prog(0.95); await resp(); this.atras = new Atras(this); this._bucle(); prog(1); this.portada(); abre();
    document.addEventListener('visibilitychange', () => { const o = document.hidden; this.son.duerme(o); if (o) { this.con.suelta(); this.est.guarda(); if (this.jugando && !this.pausado && !this.ui.ocupada && !this.saliendo) this.pausa(); } });
  }
  img(n) { return this.imgs[n] || (this.imgs[n] = this._dato(n).then((b) => URL.createObjectURL(new Blob([b], { type: 'image/webp' }))).catch(() => '')); }
  peinado(k) { const i = max(0, PEINADOS.indexOf(k)); return this.pei ? `background-image:url(${this.pei});background-position:${((i % 4) / 3) * 100}% ${(Math.floor(i / 4) / 2) * 100}%` : ''; }
  _avatar(y) { const a = aprendiz(y); if (this.per.d.id === a.id) return; const o = this.per, n = new Personaje(this.M, a); n.pos.copy(o.pos); n.rum = o.rum; n.siempre = true; o.quita(); this.yoC.p = this.per = n; this.yoC.d = a; }
  // flecha dorada sobre la cabeza: en medio del grupo se sabe quién eres
  _flecha() { const m = new Malla(); m.tipo = 5; m.torno([[0, 0], [0.2, 0.26], [0.2, 0.32], [0, 0.34]], 4, 'FFC21E'); const o = this.M.movil(m, { sombra: false }); this.M.obj.delete(o); o.visible = false; this.fle = o; }
  // cuántos rivales corren
  arma(n) { this.riv = this.rivT.slice(0, n); for (const r of this.rivT.slice(n)) { r.p.ver(false); r.fijo = true; } for (const r of this.riv) r.p.ver(true); this.corr = [this.yoC, ...this.riv]; this.yoC.p.ver(true); }
  cor() { for (const c of this.corr) c.dibuja(0.001, this.M.cam); }
  // ================================================================ bucle
  _bucle() { let a = performance.now(); const f = (t) => { requestAnimationFrame(f); this.atras.mira(t); if (this.manual) return; const ms = t - a; a = t; this.cuadro(min(0.05, ms / 1000)); this.M.mide(ms); }; requestAnimationFrame(f); }
  cuadro(dt, pinta = true) {
    dt *= this.vel; if (!this.pausado) { const n = max(1, ceil(dt / PASO - 0.02)), h = dt / n; if (this.pr) for (let i = 0; i < n; i++) this.paso(h); this.sim(dt); } this.cam.actualiza(dt, this.modo === 'juego' ? this.yoC : null); this.M.avanza(this.pausado ? 0 : dt); if (pinta) { this.M.pinta(); this.pan.etiquetas(); } this.son.actualiza(dt, this.amb || (this.amb = { mar: 0.55, rio: 0, viento: 0.35, lluvia: 0, noche: 0 }));
  }
  // física a paso fijo
  paso(h) { const y = this.yoC, c = this.con, li = this.modo === 'juego' && !this.ui.ocupada && !this.quieto; if (!this.auto) { y.ix = li ? c.x : 0; y.iz = li ? c.z : 0; } this.pr.paso(h); }
  sim(dt) {
    this.t += dt; for (let i = this.rel.length - 1; i >= 0; i--) { const r = this.rel[i]; if (r && this.t >= r.t) { this.rel.splice(i, 1); r.fn(); } } for (let i = this.cu.length - 1; i >= 0; i--) if (this.cu[i]?.(dt)) this.cu.splice(i, 1); this.extra?.(dt); this.pr?.cuadro(dt); for (const c of this.corr) if (c.p.vis !== false) c.dibuja(dt, this.M.cam); const f = this.fle, y = this.yoC, vf = this.modo === 'juego' && !y.baile && y.est !== 'agua'; f.visible = vf; if (vf) { f.position.set(y.p.pos.x, y.p.pos.y + 1.92 + (y.lleva ? 0.7 : 0) + Math.sin(this.t * 5) * 0.07, y.p.pos.z); f.rotation.y = this.t * 2.4; } this.K.lee = !!this.tarj?.ops && !this.pan.op.hidden; this.K.actualiza(dt, this.M.cam, this.modo === 'juego' ? this.yoC : null); if (this.modo === 'juego') this.pan.enAire(!this.yoC.c.piso && this.yoC.est === 'pie' && this.yoC.c.aire > 0.12);
  }
  espera(s) { return new Promise((ok) => { this.rel.push({ t: this.t + s, fn: ok }); }); }
  // se llama en cada cuadro hasta que devuelva verdadero
  cuando(fn) { this.cu.push(fn); }
  frena() { this.pausado = (this.pausado || 0) + 1; this.con?.suelta(); let f = false; return () => { if (!f) { f = true; this.pausado--; } }; }
  negro(v) { const n = $('#neg'); n.classList.toggle('on', v); return new Promise((r) => setTimeout(r, (this.est.a.calma ? 60 : v ? 330 : 220) * (this.rapido < 0.2 ? 0.05 : 1))); }
  // ================================================================ lo que hacen los corredores se oye y se ve
  salta() { if (this.modo === 'juego' && this.pr && !this.ui.ocupada && !this.quieto) { if (this.pr.boton?.()) return; this.yoC.salta(); } }
  // vibración corta en celulares que la tienen (se apaga en Ajustes)
  vibra(p) { if (this.est.a.vibra !== false && this.jugando) try { navigator.vibrate?.(p); } catch { /* sin vibración */ } }
  oye(n, c, v) {
    const s = this.son, yo = c === this.yoC; if (yo) { if (n === 'salto') s.fx('brinco'); else if (n === 'lanza') s.fx('lanza'); else if (n === 'panza') s.fx('panza'); else if (n === 'golpe') { s.fx('golpe', min(1.2, 0.6 + v * 0.06)); this.vibra(40); this.cam.mueve(0.42); } else if (n === 'tambor') s.fx('bombo'); else if (n === 'boing') s.fx('boing'); else if (n === 'cae') s.fx('caer', min(1.1, v / 11)); else if (n === 'agua') { s.fx('chapuz'); this.vibra(55); if (random() < 0.5) s.muestra?.('susto', 0.7, { a: 0.1 }); } else if (n === 'paso') s.fx('paso', 'piedra'); return; }
    const y = this.yoC, d = hypot(c.x - y.x, c.z - y.z); if (d > 12 || this.t - (this._to || 0) < 0.09) return; const k = 0.5 * (1 - d / 14); this._to = this.t; if (n === 'golpe') s.fx('golpe', k); else if (n === 'tambor') { if (k > 0.25) s.fx('boing', k); } else if (n === 'boing') s.fx('boing', k); else if (n === 'agua') s.fx('chapuz', k * 1.2);
  }
  chapuzon(x, z) { const y = this.F.agua; this.M.par.aro(x, y + 0.08, z, '#FFFFFF', 2.2, 0.6); for (let i = 0; i < 12; i++) { const a = random() * 6.283, f = 1 + random() * 2.4; this.M.par.pon({ x, y: y + 0.1, z, vx: Math.cos(a) * f, vy: 3 + random() * 4, vz: Math.sin(a) * f, t: 0, s: 0.16 + random() * 0.14, s1: 0.03, v: 0.9, c: '#EAFBFF', g: 11, a: 0.95, b: 0.3 }); } }
  // ---- Kuntur comenta sin detener el juego
  kun(t, seg = 0) { const d = this.voces.di('kuntur', t), s = max(seg, d ? d.seg + 0.5 : 1.7 + t.length * 0.05); this.K.p.habla = d ? d.seg : 1.6; if (!d) this.son.voz(1.9, 4); this.pan.kun(t, s); return this.espera(s); }
  oyeTarjeta() { const t = this.tarj; if (!t) return; if (this.voces.sonando) { this.voces.calla(); return; } const L = [...(t.vz || []), ...(t.ops && !this.pan.op.hidden ? t.ops.map((o) => ['narra', o.t]) : [])].filter(([q, x], i, A) => this.voces.hay(q, x) && A.findIndex((y) => y[1] === x) === i); if (L.length) this.voces.cadena(L); else this.ui.lee(this.ui.texto([this.pan.tx.textContent, ...(t.ops && !this.pan.op.hidden ? t.ops.map((o) => o.t) : [])].join('. '))); }
  // ================================================================ correr un juego
  // la portada es una sola y se quita antes de empezar cualquier juego, venga de donde venga. «Otro juego» la dejaba puesta encima
  sinPortada() { this.pant?.remove(); this.pant = null; document.querySelectorAll('.port').forEach((x) => x.remove()); }
  async corre(Clase, op) {
    this.voces.alista('kuntur', Clase.voz); if (op.items[0]) this.voces.alista('narra', op.items[0].q); const s = ++this.ses; await this.negro(true); this.sinPortada(); this._limpia(); this.ui.av.replaceChildren(); this.modo = 'juego'; this.estela = null; op.sor ??= this.sorpresa(Clase.id, op.items, op.sem, !!op.reto); const g = (this.pr = new Clase(this, op)); g.monta(); this.disfraza(op.sor); this.K.modo = 'sigue'; this.K.p.vuelo = true; this.K.pon(this.yoC.x - 2, this.yoC.y + 3, this.yoC.z - 1); this.son.musica(Clase.musica || 'fiesta'); this.son.modo(0); this.son.publico(0.55); this.pan.on(true); $('#hud').classList.remove('fin'); this.cam.actualiza(0.016, this.yoC); await this.negro(false); if (s !== this.ses) return null; const r = await g.corre(); if (s !== this.ses) return null; return r;
  }
  // una de cada tres partidas trae sorpresa, nunca la primera vez de un juego. Con preguntas sobrias solo cambia la hora del día. En un reto sale la misma para todos
  sorpresa(id, items, sem, reto) { const r = azar((sem || 1) * 13 + 5), n = this.est.p?.juegos[id]?.n || 0; if (window.__sor !== undefined) return window.__sor; if (r() > 0.36 || (!reto && n < 1)) return null; const ser = items.some((q) => SOBRIAS.includes(q.id)), L = [...(id === 'faro' ? [] : id === 'torre' ? ['noche'] : ['noche', 'tarde']), ...(ser ? [] : ['cabezones', 'copiones', 'tallas'])].filter((x) => reto || x !== this.sUlt); if (!L.length) return null; const s = L[floor(r() * L.length)]; if (!reto) this.sUlt = s; return s; }
  disfraza(s) {
    if (s === 'noche' || s === 'tarde') this.M.hora(s); const grande = (p, k) => { p.esB = Array(NH).fill(1); p.esB[2] = k; };
    if (s === 'cabezones') for (const c of this.corr) grande(c.p, 1.5); if (s === 'tallas') this.riv.forEach((c, i) => { c.p.esc0 = [1.34, 0.72, 1.16, 0.8, 1.45, 0.66][i % 6]; });
    if (s === 'copiones' && this.p) { const d = { ...aprendiz(this.p.yo, 0.62) }; for (const c of this.riv) { const a = c.p, b = new Personaje(this.M, { ...d, n: a.d.n }); b.pos.copy(a.pos); b.rum = a.rum; a.ver(false); c.pReal = a; c.p = b; } }
  }
  desdisfraza() { for (const c of [this.yoC, ...(this.rivT || [])]) { if (!c) continue; if (c.pReal) { c.p.quita(); c.p = c.pReal; c.pReal = null; } c.p.esB = null; c.p.esc0 = c.p.d.alto || 1; } }
  _limpia() { this.desdisfraza(); this.voces.calla(); this.rel = []; this.cu = []; this.pr?.limpia(); this.pr = null; this.quieto = 0; this.extra = null; this.con.suelta(); this.pan.limpiaE(); this.pan.tarjeta(null); this.pan.com.replaceChildren(); document.querySelectorAll('.kun,.tips').forEach((x) => x.remove()); this.pan.lis.hidden = true; for (const c of [this.yoC, ...this.rivT]) { c.reinicia(); c.pose = null; c.rumF = null; c.c.peso = 1; c.gI = -1; c.prueba = null; } this.K.modo = 'sigue'; this.K.sitio = null; this.K.p.incl = 0; this.cam.suelta(true); this.cam.foco = null; }
  async volver() { this.ses++; await this.negro(true); this._limpia(); this.est.deshace(); this.show = null; this.pan.on(false); this.modo = 'portada'; Menus.escenaPortada(this); this.portada(); await this.negro(false); }
  // salir de la partida: de una vez y sin guardar lo que iba a medias
  async sale() { if (this.modo !== 'juego' || this.saliendo) return; this.saliendo = true; this.son.fx('toque'); this.con?.suelta(); try { await this.volver(); } finally { this.saliendo = false; } }
  portada() { this.modo = 'portada'; Menus.portada(this); this.dia?.enPortada(); }
  // ---- menús
  pausa() { Menus.pausa(this); } ayuda() { Menus.ayuda(this); } ajustes() { Menus.ajustes(this); } mejora() { return Menus.mejora(this); } instala() { return Menus.instala(this); } verQR() { Menus.verQR(this); } comparte(f, t) { return Menus.comparte(this, f, t); } enviaOpinion() { return Menus.enviaOpinion(this); } tutorial(g) { return Menus.tutorial(this, g); }
  get instalable() { return !!window.__inst; } get enlace() { return !/^https?:$/.test(location.protocol) || INCRUSTADO ? null : location.origin + location.pathname.replace(/index\.html$/, ''); } get compartible() { return !INCRUSTADO; }
}
export { HAY_VOCES, el, ico, T, oro, abs };
