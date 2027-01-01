// Base de todos los juegos: pista, corredores, cuenta regresiva, puntos, preguntas y premios. Cada juego solo define su pista y sus reglas.
import { DICE } from '../contenido/kuntur.js';
import { SOBRIAS } from '../contenido/temas.js';
import * as T from 'three';
import { Pista, Cangrejo, RESP, COL } from './pista.js';
import { Paisaje } from './paisaje.js';
import { empujones } from './corredor.js';
import { PASO } from './fisica.js';
import { U } from './luz.js';
import { azar } from './malla.js';
import { CARA } from './caras.js';
const { min, max, abs, sin, cos, PI, hypot, floor } = Math;
export const PTS = [0, 100, 60, 30];
// sorpresas de la partida: solo cambian cómo se ve, nunca las reglas
export const SORP = { noche: 'Hoy se corre de noche', tarde: 'Hoy se corre al atardecer', cabezones: 'Amanecimos cabezones', copiones: 'Todos se copiaron de ti', tallas: 'Unos grandotes y otros chiquiticos' };
const SERIA = new Set(SOBRIAS), CAIDO = new Set(['tumbo', 'sube', 'agua', 'vuela']);
export class Prueba {
  // op: { items, sem, tema }
  constructor(J, op) { this.J = J; this.M = J.M; this.op = op; this.items = op.items; this.sem = op.sem || 1; this.r = azar(this.sem * 7 + 3); this.res = this.items.map((q) => ({ id: q.id, h: q.h, d: q.d, tema: q.tema, q, n: 0, ok: 0, s: 0 })); this.i = 0; this.vivo = true; this.fase = 'arma'; this.t = 0; this.seg = 0; this.lleg = []; this.puesto = 0; this.racha = 0; this.puntos = 0; this.caidas = 0; this.hora = 'dia'; this.fondo = 'ciudad'; this.tareas = []; }
  get yo() { return this.J.yoC; } get riv() { return this.J.riv; } get todos() { return this.J.corr; }
  baraja(a) { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = floor(this.r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
  // ---- montaje
  monta() {
    const { J, M } = this; M.limpia(); J.F.limpia(); M.hora(this.hora); this.P = new Pista(J, this.sem); this.arma(); this.P.corta(); this.pai = new Paisaje(M, this.fondo); const r = azar(this.sem + 77); for (const [x, y, z, t] of [[-46, 26, -150, 9], [52, 32, -165, 11], [-90, 34, -170, 12], [95, 26, -160, 10], [8, 40, -190, 12]]) M.cielo.cumulo(x + (r() - 0.5) * 14, y, z, t, r); this.nz = M.cielo.nubes; this.nz.position.set(0, 0, 0);
    for (const c of J.riv) c.p.ver(false); J.arma(this.cupo ?? M.cal.riv); this.salida(); J.cam.vista = this.vista || null; J.cam.foco = null; J.cam.cx = 0; J.cam.zD = 1; J.cam.ini = true; J.cam.suelta(true); J.cam.rs = null;
  }
  // filas de corredores en la salida
  salida() { const L = this.baraja(this.riv), P = this.P, p0 = P.pts[0] || { x: 0, y: 0, z: 0 }; this.yo.reinicia(); this.yo.pon(p0.x, p0.y + 0.02, p0.z - 0.4); this.yo.punto = p0; this.yo.p.siempre = true; L.forEach((c, i) => { c.reinicia(); const f = floor((i + 1) / 4) + (i < 2 ? 0 : 0), k = i < 2 ? (i ? 1.7 : -1.7) : ((i - 2) % 4 - 1.5) * 1.75, z = p0.z + (i < 2 ? -0.3 : 1.2 + floor((i - 2) / 4) * 1.35); void f; c.pon(p0.x + k + (this.r() - 0.5) * 0.4, p0.y + 0.02, z + (this.r() - 0.5) * 0.4); c.punto = p0; c.prepara(P, { hab: 0.25 + 0.7 * this.r(), carril: this.r() }); c.pose = 'espera'; c.p.ver(true); }); this.yo.pose = 'espera'; this.J.cor(); }
  // ---- secuencia
  async corre() {
    const { J } = this; this.fase = 'presenta'; J.pan.puntos(J.show?.puntos || 0); J.pan.puesto(0); await this.presenta(); if (!this.vivo) return null; await this.cuenta(); if (!this.vivo) return null; this.fase = 'corre'; this.arranca?.(); const f = await new Promise((ok) => { this.fin = ok; }); if (!this.vivo) return null; return f;
  }
  async presenta() { const { J, M } = this, d = this.constructor; J.cam.vk = 2.2; const v = M.h > M.w, n = this.paseo?.(v); if (n) { J.cam.plano(...n[0], true); J.cam.plano(...n[1]); } J.pan.on(false); J.son.fx('fanfa'); J.pan.grita([d.n, d.corto], 'tit', 2.7); J.voces.di('kuntur', (J.est.p?.juegos[d.id]?.n || 0) > 1 && Math.random() < 0.6 ? DICE.otra[d.id] : d.voz || d.n); await J.espera(2.9 * J.rapido); if (!this.vivo) return; if (this.op.sor) { const s = this.op.sor, t = DICE.sorpresa[s]; J.pan.grita(['¡Sorpresa!', SORP[s]], 'oro', 2.1); J.son.fx('gorro'); J.voces.di('kuntur', t); await J.espera(2.3 * J.rapido); if (!this.vivo) return; } J.cam.vk = 3.2; J.cam.suelta(); J.pan.on(true); await J.espera(0.75 * J.rapido); if (this.vivo) await J.tutorial?.(this); }
  async cuenta() { const { J } = this; J.cam.vk = null; for (const n of ['3', '2', '1']) { if (!this.vivo) return; J.pan.grita(n, 'num', 0.62); J.son.fx('cuenta', 3 - +n); await J.espera(0.72 * J.rapido); } if (!this.vivo) return; J.pan.grita(this.constructor.ya || '¡A correr!', 'oro', 0.9); J.son.fx('ya'); for (const c of this.todos) c.pose = null; this.t0 = J.t; }
  // ---- reloj
  paso(dt) { this.t += dt; if (this.fase === 'corre') this.seg += dt; this.P.actualiza(dt); const C = this.todos, j = this.fase === 'corre' || this.fase === 'fin'; for (const c of C) { if (c.yo) { if (!j || this.J.quieto || c.ciego) { c.ix = c.iz = 0; c.buf = 0; } else if (this.J.auto) this.J.auto(c, dt); } else if (j) c.piensa(dt); else { c.ix = c.iz = 0; } } for (const v of this.P.vi) for (const c of C) v.sopla(c.c, dt); const y = this.yo; y.salvo = this.fase === 'corre' && this.abrigo(y); if (y.salvo && y.c.piso) this.esquiva(y); if (this.zona && this.modo === 'va') this.escoge(dt); for (const c of C) c.paso(dt); empujones(C, this.J); this.regla?.(dt); }
  cuadro(dt) { for (let i = this.tareas.length - 1; i >= 0; i--) if (this.tareas[i](dt)) this.tareas.splice(i, 1); this.dibuja?.(dt); const L = this.P.pts, y = this.yo; if (L.length && this.lineal !== false) for (const p of L) if (y.z < p.z + 0.5 && p.z < (y.punto?.z ?? 1e9)) y.punto = p; for (const c of this.riv) for (const p of L) if (c.z < p.z && p.z < (c.punto?.z ?? 1e9)) c.punto = p; this.pai.actualiza(this.M.cam); this.nz.position.set(this.M.cam.position.x * 0.7, 0, this.M.cam.position.z * 0.85); if (this.fase === 'corre' && this.conPuesto !== false) this._puestos(); }
  _puestos() { if ((this.tp = (this.tp || 0) + 1) % 9) return; const C = this.todos, y = this.yo; let n = 1; for (const c of C) if (c !== y && !y.meta && (c.meta || this.avance(c) > this.avance(y))) n++; if (y.meta) n = y.meta; this.J.pan.puesto(n, C.length); this.puesto = n; }
  avance(c) { return -c.z; }
  // alguien cruza la meta
  llega(c) { if (c.meta) return; this.lleg.push(c); c.meta = this.lleg.length; c.baile = null; if (c.yo) { this.puesto = c.meta; this.acaba(); } else { c.dest = { x: this.P.x + (this.r() - 0.5) * 7, z: c.z - 1.5 - this.r() * 4, llega: (q) => { q.dest = null; q.fijo = true; q.baile = ['salto', 'cumbia', 'ola', 'helice'][floor(this.r() * 4)]; q.rumF = this.r() * 0.8 - 0.4; } }; } }
  async acaba() { if (this.fase === 'fin') return; const { J, yo, M } = this; this.fase = 'fin'; J.pan.tarjeta(null); J.pan.limpiaE(); J.pan.hud.classList.add('fin'); yo.fijo = true; yo.c.vx = yo.c.vz = 0; yo.pose = null; yo.rumF = 0.15; yo.baile = J.est.p?.baile || 'salto'; for (const c of this.riv) { if (this.lineal === false && !c.fijo) { c.dest = null; c.para(); } else if (!c.fijo && c.z >= yo.z + 7) { c.fijo = true; c.p.ver(false); continue; } if (!c.fijo && c.z > yo.z - 0.6 && c.z < yo.z + 7 && abs(c.x - yo.x) < 2.6) { M.par.humo(c.x, c.y + 0.6, c.z, 5, '#FFFFFF', 0.8); c.fijo = true; c.pon(yo.x + (c.i % 2 ? -1 : 1) * (1.5 + (c.i % 3) * 0.9), c.y, yo.z - 1.6 - (c.i % 4) * 0.7, 0); c.rumF = 0; c.baile = ['salto', 'cumbia', 'ola', 'helice'][c.i % 4]; } } J.son.fx('meta'); J.vibra([25, 60, 25, 60, 70]); M.par.confeti(yo.x, yo.y + 1.6, yo.z, 46); J.cam.mueve(0.3); const v = M.h > M.w; J.cam.vk = 4; J.cam.plano([yo.x + 0.8, yo.y + 2.5, yo.z + (v ? 6.2 : 5.2)], [yo.x, yo.y + (v ? 1.35 : 1.15), yo.z], v ? 50 : 40); const n = this.puesto; J.son.publico(1); J.voces.di('kuntur', J.voces.una(n === 1 ? DICE.primero : n && n <= 3 ? DICE.podio : DICE.llego)); J.pan.grita(n ? this.frase(n, this.todos.length) : ['¡Lo lograste!'], n && n <= 3 ? 'oro alto' : 'alto', 2.3); J.K.va(yo.x - (v ? 1.05 : 1.9), yo.y + (v ? 2.15 : 1.5), yo.z - 0.7, { mira: { x: yo.x + 0.6, z: yo.z + 9 } }); J.K.pirueta(); await J.espera(2.7 * J.rapido); if (this.vivo) { for (const [q, b] of this.notas || []) J.est.anota(q, b); this.notas = null; this.fin?.(this.balance()); } }
  frase(n, de) { return n === 1 ? ['¡Primer lugar!', 'Llegaste antes que todos'] : n <= 3 ? [`¡Puesto ${n}!`, 'Subes al podio'] : ['¡Llegaste!', `Puesto ${n} de ${de}`]; }
  balance() { const n = this.res.length, b = this.res.filter((r) => r.ok === 1).length, k = this.res.reduce((s, r) => s + (r.ok === 1 ? 1 : r.ok === 2 ? 0.45 : r.ok === 3 ? 0.2 : 0), 0) / max(1, n); return { juego: this.constructor.id, items: this.res, bien: b, n, k, est: k >= 0.8 ? 3 : k >= 0.5 ? 2 : 1, puesto: this.puesto, de: this.todos.length, caidas: this.yo.caidas, seg: Math.round(this.seg), puntos: this.puntos }; }
  // ---- llegar es responder. En los juegos de pararse en la respuesta, zona(c) dice en cuál está parado alguien, o null
  // quien ya llegó, o se detiene a leer, está a salvo: ni golpes, ni resbalones, ni empujones. Salta solo cuando le pasa una barra o un cangrejo
  abrigo(c) { return c.firme && !!(this.zona || this.J.tarj?.ops); }
  esquiva(y) { for (const o of this.P.ob) if (o.brazos ? abs((o.y ?? 0) - y.y) < 2 && o.llega(y.x, y.z) < 0.17 : o instanceof Cangrejo && abs(o.o.position.z - y.z) < 1.05 && abs(o.o.position.x - y.x) < 1.35 && abs(o.o.position.y - y.y) < 1.5) { y.brinco(); return; } }
  // la respuesta es donde la persona se para. sel: el último sitio al que llegó por su cuenta (caminando o con el impulso que traía al soltar la palanca);
  // cand: el que está pisando; cai: donde fue a dar después de un golpe (-1 si no es ningún sitio). Pasar por donde cayó no cuenta como escogerlo
  escoge(dt) {
    const y = this.yo, c = y.c, m = hypot(y.ix, y.iz); this.mm += (m - this.mm) * min(1, dt * 4); if (CAIDO.has(y.est)) { this.abajo = true; return; } if (y.est !== 'pie' || !c.piso) return;
    const z = this.zona(y); if (this.abajo) { this.abajo = false; this.cai = z ?? -1; this.cand = z; this.tcan = 0; } if (z === null) { this.cand = null; return; }
    if (z !== this.cand) { if (this.sel !== null && m < 0.12 && hypot(c.vx, c.vz) < 0.5) return; this.cai = null; this.cand = z; this.tcan = 0; this.fue = m > 0.7 || this.mm > 0.4; } else this.tcan += dt;
    if (this.sel === null || (this.cai === null && this.tcan > (this.fue ? 0.2 : 0.5))) this.sel = z;
  }
  // qué respondió al acabarse el tiempo. buena(z) dice si un sitio es el correcto. Quien está en el correcto acertó, sin importar cómo llegó; quien ya había llegado y algo lo sacó, también
  // con ya = true devuelve null si todavía iba en camino: se le da un momento más
  quedo(ya) {
    const y = this.yo, z = this.zona(y), s = this.sel, m = hypot(y.ix, y.iz), corrida = this.cai !== null || CAIDO.has(y.est); if (z !== null && this.buena(z)) return z;
    if (s !== null && this.buena(s)) return corrida || z === null || !(m > 0.7 || (z === this.cand && this.fue)) ? s : z;
    return ya && (z === null || (corrida && m > 0.12)) ? null : corrida ? s ?? z : z;
  }
  // corre el reloj de la ronda (this.Tt). Mientras alguien está tumbado, en el agua o volando con Kuntur, el reloj espera (hasta 6 s por ronda); y quien iba en camino tiene unos segundos más, una vez
  plazo() { const { J } = this, y = this.yo; this.sel = this.cand = this.cai = null; this.tcan = this.mm = 0; this.abajo = this.fue = false; let n = y.nGol, ta = this.t, mas = 0, ult = false; this.Tt *= 1 + 0.2 * (J.holg || 0); return new Promise((fin) => { const ok = () => { J.holg = this.quedo() === null ? min(2, (J.holg || 0) + 1) : max(0, (J.holg || 0) - 0.34); fin(); }; J.cuando(() => { if (!this.vivo) return true; const d = this.t - ta; ta = this.t; if (mas < 6) { const e = (y.nGol !== n ? 0.6 : 0) + (y.ani || CAIDO.has(y.est) ? d : 0); mas += e; this.Tt += e; } n = y.nGol; if (this.t - this.t1 < this.Tt) return false; if (!ult && this.quedo(true) === null) { ult = true; this.Tt += 2.6; J.pan.grita('¡Corre, alcanzas!', 'oro', 0.9); return false; } ok(); return true; }); }); }
  // ---- preguntas
  abre(i) { this.i = i; const r = this.res[i]; this.ser = SERIA.has(r.id); const v = this.J.voces, s = this.items[i + 1]; r.t0 = this.J.t; v.alista('narra', this.items[i].por); if (s) v.alista('narra', s.q); if (i === this.items.length - 1 && i > 0 && !this.ser) this.J.son.emocion(1); return r; }
  // intento de responder. Devuelve cuántos puntos dio
  responde(i, bien, elegida = null) { const { J } = this, r = this.res[i]; if (r.ok) return 0; r.n++; if (elegida) (r.e ||= []).push(elegida); if (!bien) { this.racha = 0; J.pan.racha(0); J.vibra(70); if (r.n === 1) this.anota(r.q, false); return 0; } J.vibra([18, 45, 22]); r.ok = min(3, r.n + (r.ay || 0)); r.s = Math.round(J.t - (r.t0 ?? J.t)); let p = PTS[r.ok]; if (r.ok === 1) { this.racha++; if (this.racha % 3 === 0) p += 50; this.anota(r.q, true); } this.J.pan.racha(this.racha); this.gana(p); return p; }
  omite(i) { const r = this.res[i]; if (r.ok) return; r.ok = 9; r.s = Math.round(this.J.t - (r.t0 ?? this.J.t)); this.racha = 0; this.anota(r.q, false); }
  // lo respondido se apunta cuando el juego termina: quien se sale a la mitad no deja nada guardado
  anota(q, bien) { (this.notas ||= []).push([q, bien]); }
  gana(p) { this.puntos += p; if (this.J.show) this.J.show.puntos += p; this.J.pan.puntos(this.J.show ? this.J.show.puntos : this.puntos); }
  // ---- lo que se oye. En la última pregunta Kuntur anima antes de que el narrador la lea
  lanza(L) { const V = this.J.voces, u = this.i === this.items.length - 1 && this.items.length > 2 && !this.ser && Math.random() < 0.55 ? V.una(DICE.ultima) : null; if (!Array.isArray(L)) L = [['narra', L]]; if (u) L = [['kuntur', u], ...L]; if (L.length > 1) V.cadena(L, { pausa: 200 }); else V.di(...L[0]); }
  // después de responder: una reacción corta de Kuntur y enseguida la explicación. En las preguntas sobrias solo habla el narrador
  porque(t, ok) { const V = this.J.voces, f = this.ser ? null : ok ? this.rea : Math.random() < 0.6 ? V.una(DICE.casi) : null, h = f && V.activa ? V.hay('kuntur', f) : null; this.rea = null; this.rs = h ? h[3] + 0.2 : 0; if (h) { this.J.K.p.habla = h[3]; V.cadena([['kuntur', f], ['narra', t]], { pausa: 140 }); } else V.di('narra', t); }
  // celebra un acierto con una frase y los puntos que flotan
  elogio(p, x, y, z) { const { J } = this, r = this.racha; if (this.ser) { if (p) { J.pan.grita(['Correcto', `+${p}`], '', 1.2); J.son.fx('combo', 1); } return; } if (p) { this.rea = J.voces.una(r >= 3 ? DICE.racha : DICE.bien); J.pan.grita(r >= 3 ? [`¡${r} seguidas!`, r % 3 === 0 ? `+${p} con premio de racha` : `+${p}`] : [this.rea, `+${p}`], r >= 3 ? 'oro' : '', 1.1); J.son.fx('combo', max(1, r)); } this.M.par.chispas(x, y, z, 16, '#FFD75A', 3.6); }
  // alegría por un acierto y burla del Rumor por un error. En las preguntas sobrias no hay ni una ni otra
  get si() { return this.ser ? 'Correcto. ' : '¡Eso es! '; }
  alegra(s, gira = true) { if (this.ser) return; this.yo.haz('alegre', s); if (gira) this.J.K.pirueta(); }
  burla() { if (this.ser) return; this.rum.haz('rie'); this.J.son.fx('rie'); }
  // quien cae al agua vuelve con Kuntur al último punto
  async cayo(c) { if (this.fase === 'fin') return; await this.J.espera(0.5); if (!this.vivo) return; await this.rescate(c); }
  // lectura sin reloj a la vista: termina con «¡Ya leí!» o cuando ha pasado tiempo de sobra
  // cuánto se deja en pantalla una explicación: lo que toma leerla o, si suena, oírla completa
  oir(t, m) { const V = this.J.voces, v = V.activa ? V.hay('narra', t) : null; return max(m, 1.6 + t.split(' ').length * 0.36, v ? v[3] + 0.6 + (this.rs || 0) : 0); }
  lee(q, ops = []) { const { J } = this, b = J.pan.lis, tope = this.lectura(q, ops) * 2 + 5; b.hidden = false; return new Promise((ok) => { let ya = false; const f = () => { if (ya) return; ya = true; b.hidden = true; J.pan.alListo = null; ok(); }; J.pan.alListo = f; J.espera(tope).then(f); if (J.auto) J.espera(1.2).then(f); }); }
  // la explicación dura lo que toma oírla o leerla; quien ya la leyó sigue cuando quiera
  medita(t, m, bien) { const { J } = this, b = J.pan.lis; return new Promise((ok) => { let ya = false; const f = () => { if (ya) return; ya = true; b.hidden = true; J.pan.alListo = null; ok(); }; J.espera(this.oir(t, m)).then(f); J.espera((bien ? 1.7 : 2.7) + (this.rs || 0)).then(() => { if (ya || !this.vivo) return; b.hidden = false; J.pan.alListo = () => { J.voces.calla(); f(); }; }); }); }
  hist() { return this.res.map((r) => (r.ok >= 1 && r.ok <= 3 ? 1 : r.n || r.ok === 9 ? 0 : null)); }
  // segundos para leer sin afán
  lectura(q, ops = []) { const n = (q + ' ' + ops.join(' ')).split(/\s+/).length; return (1.6 + n * 0.36) * (this.J.est.a.lento ? 1.7 : 1); }
  // Kuntur lleva de vuelta al último punto
  async rescate(c, p = c.punto) {
    if (!p || c.ani) return; const { J, M } = this, K = J.K; if (!c.yo) return; const a = new T.Vector3(c.x, max(c.y, J.F.agua + 0.3), c.z), b = new T.Vector3(p.x, p.y + 0.05, p.z), L = max(0.85, min(1.5, a.distanceTo(b) * 0.07 + 0.7)); let t = 0; c.pasa('vuela'); c.c.libre = true; K.modo = 'fijo'; J.son.fx('ala'); if (!this.ser && this.fase === 'corre' && !J.voces.sonando && Math.random() < 0.5) J.voces.di('kuntur', J.voces.una(DICE.agua)); await new Promise((ok) => { c.ani = (dt) => { t += dt / L; const k = min(1, t), q = k * k * (3 - 2 * k); c.c.x = a.x + (b.x - a.x) * q; c.c.z = a.z + (b.z - a.z) * q; c.c.y = a.y + (b.y - a.y) * q + sin(q * PI) * 2.7; c.p.rumD = PI; K.pos.set(c.c.x, c.c.y + 1.95, c.c.z + 0.05); K.p.rum = PI; if (Math.random() < dt * 30) M.par.pon({ x: c.c.x, y: c.c.y, z: c.c.z, t: 0, s: 0.2, s1: 0.5, v: 0.5, c: '#DFF6FF', a: 0.5 }); if (k >= 1) { c.ani = null; ok(); } }; }); c.c.libre = false; c.c.pon(b.x, b.y, b.z); c.pasa('pie'); c.inm = 1.2; K.modo = 'sigue'; J.son.fx('caer', 0.6); M.par.polvo(b.x, b.y, b.z, 7, '#FFFFFF'); this.alVolver?.(c);
  }
  limpia() { this.vivo = false; this.fin?.(null); this.J.pan.limpiaE(); this.J.pan.tarjeta(null); this.J.pan.racha(0); this.J.pan.lis.hidden = true; this.J.pan.com.replaceChildren(); U.uOlv.value.x = 1e5; for (const l of this.P?.let || []) l.userData.tex?.dispose(); }
}
export { RESP, COL, T, CARA, hypot, abs, cos, PASO };
