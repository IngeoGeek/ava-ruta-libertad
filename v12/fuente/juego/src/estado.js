// Guardado en el propio dispositivo. Solo código de grupo y apodo: nunca nombres reales. También decide qué pregunta conviene repasar.
import { PREG, RUMORES } from '../contenido/preguntas.js';
import { HECHOS } from '../contenido/tiempo.js';
import { JUEGOS } from '../contenido/clasifica.js';
import { SITIOS } from '../contenido/mapa.js';
import { PRE, POST } from '../contenido/banco.js';
import { FRASES } from '../contenido/encuesta.js';
import { YO0, CREA } from './elenco.js';
import { TEMAS } from '../contenido/temas.js';
import { azar as semilla } from './malla.js';
const CLAVE = 'rutaLibertadV12';
// los mensajes de las canoas también son preguntas: S1a, S1b…
export const MENSAJES = JUEGOS.flatMap((j) => j.it.map(([k, q, c, por]) => ({ id: j.id + k, tema: j.tema, h: j.h, d: 2, q, c, por, f: j.f, j: j.id, k: 's' })));
export const TODO = [...PREG, ...RUMORES, ...HECHOS, ...SITIOS, ...MENSAJES];
export const TODOS = Object.fromEntries([...TODO, ...PRE, ...POST].map((q) => [q.id, q]));
const letras = (n) => Array.from({ length: n }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[(Math.random() * 31) | 0]).join('');
const vacio = () => ({ v: 1, partidas: {}, actual: null, docente: { pin: '1821', oculta: {}, formal: true, encuesta: true }, enc: { resp: [], borr: {}, ref: {} }, retos: {}, ajustes: { musica: 0.7, efectos: 0.9, voces: 1, texto: 1, calma: false, lento: false, tranquilo: false, zurdo: false, estela: true, vibra: true, calidad: 'auto', voz: true, mudo: false } });
const junta = (b, d) => ({ ...b, ...d, docente: { ...b.docente, ...d.docente }, enc: { ...b.enc, ...d.enc }, retos: { ...d.retos }, ajustes: { ...b.ajustes, ...d.ajustes } });
const LOGRO = ['puntos', 'est', 'juegos', 'items', 'reg', 'shows', 'tiempo', 'ult', 'album', 'dias'];
// cuántas preguntas distintas de un tema hay que tener acertadas para cada lámina. La última pide además cinco recordadas dos veces seguidas
export const LAMINA = [2, 5, 10, 16, 22], DOBLES = 5;
// días de espera de cada caja de repaso
const CAJA = [0, 0.5, 2, 6, 15];
export const hoy = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export class Estado {
  constructor() { this.persistente = true; let d = null; try { const k = CLAVE + '_p'; localStorage.setItem(k, '1'); localStorage.removeItem(k); d = JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch { this.persistente = false; } this.d = d && d.v === 1 ? junta(vacio(), d) : vacio(); if (!d && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) this.d.ajustes.calma = true; if (d) this.limpia(); else this.d.limpio = 1; }
  recibe(d) { if (!d || d.v !== 1 || Object.keys(this.d.partidas).length) return; this.d = junta(vacio(), d); this.limpia(); }
  // un festival o un reto cuenta completo o no cuenta. desde(): se recuerda cómo estaba; deshace(): se salió; firme(): terminó.
  // mientras tanto, lo que se escribe en el dispositivo es lo de antes: cerrar la app a mitad tampoco deja nada
  desde() { const p = this.p; this.foto = p ? { id: this.d.actual, v: JSON.stringify(Object.fromEntries(LOGRO.map((k) => [k, p[k]]))) } : null; }
  deshace() { const f = this.foto; if (!f) return; this.foto = null; const p = this.d.partidas[f.id], v = JSON.parse(f.v); if (p) for (const k of LOGRO) if (k in v) p[k] = v[k]; else delete p[k]; this.guarda(); }
  firme() { this.foto = null; this.guarda(); }
  // las primeras copias de la versión 12 guardaban respuestas de juegos sin terminar: se quitan una sola vez
  limpia() { if (this.d.limpio) return; for (const p of Object.values(this.d.partidas)) { if (!Array.isArray(p.reg) || !p.items || p.reg.length >= 4000) continue; const S = new Set(p.reg.map((r) => r.id)); for (const k of Object.keys(p.items)) if (!S.has(k)) delete p.items[k]; } this.d.limpio = 1; this.guarda(); }
  // al abrir el álbum por primera vez, las láminas que ya se tenían ganadas
  estrena() { const p = this.p; if (p && !p.album) { this.pega(); this.guarda(); } }
  _escribe() { const f = this.foto, p = f && this.d.partidas[f.id]; return p ? { ...this.d, partidas: { ...this.d.partidas, [f.id]: { ...p, ult: undefined, ...JSON.parse(f.v) } } } : this.d; }
  guarda() { try { localStorage.setItem(CLAVE, JSON.stringify(this._escribe())); this.persistente = true; } catch { this.persistente = false; } }
  get a() { return this.d.ajustes; }
  get p() { return this.d.partidas[this.d.actual] || null; }
  static id(g, a) { return (g + '|' + a).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); }
  entra(grupo, apodo, yo = null) { const id = Estado.id(grupo, apodo); let p = this.d.partidas[id]; if (!p) p = this.d.partidas[id] = { id, grupo, apodo, yo: { ...YO0, ...yo }, creada: Date.now(), hechos: [], puntos: 0, est: 0, juegos: {}, items: {}, reg: [], shows: [], baile: 'salto', pre: null, post: null, tiempo: 0 }; if (yo) p.yo = { ...p.yo, ...yo }; this.d.actual = id; this.guarda(); return p; }
  hecho(k) { return !!this.p?.hechos.includes(k); }
  marca(k) { if (this.p && !this.hecho(k)) { this.p.hechos.push(k); this.guarda(); } }
  // ---- premios: solo cambian el aspecto
  premio(n) { return [...CREA.extra, ...CREA.baile].filter((x) => x[2] > 0 && x[2] <= n); }
  // ---- cajas de repaso: lo que se falla vuelve pronto; lo que se acierta, cada vez más tarde
  // Acertar lo mismo varias veces seguidas no es recordarlo: solo sube de caja si ya pasó al menos la mitad de la espera
  anota(q, bien) { const p = this.p; if (!p || !q?.id) return; const o = p.items[q.id] || (p.items[q.id] = { n: 0, ok: 0, c: 0, t: 0 }), ah = Date.now(); o.n++; if (bien) { o.ok++; if (!o.c || (ah - o.t) / 864e5 >= CAJA[o.c] / 2) { o.c = Math.min(4, o.c + 1); o.t = ah; } } else { o.c = 0; o.t = ah; } o.f = bien ? 0 : 1; }
  // lo que conviene repasar: primero lo fallado, después lo que ya toca por tiempo
  toca(filtro = () => true) { const p = this.p, H = this.d.docente.oculta, D = CAJA, ah = Date.now(); if (!p) return []; return TODO.filter((q) => { const o = p.items[q.id]; return o && !H[q.id] && filtro(q) && (o.f || (ah - o.t) / 864e5 > D[o.c]); }).sort((a, b) => { const x = p.items[a.id], y = p.items[b.id]; return y.f - x.f || x.c - y.c || x.t - y.t; }); }
  fallados() { const p = this.p; return p ? this.toca((q) => p.items[q.id].f) : []; }
  // escoge n preguntas de una lista. sem: con semilla, todos reciben lo mismo; sin semilla, manda lo que cada quien necesita
  // las que sacó la docente se quitan al final: así, en un reto, su dispositivo solo cambia esas y las demás siguen iguales a las del salón
  elige(L, n, { temas = null, sem = null, evita = [] } = {}) {
    const H = this.d.docente.oculta, ve = (q) => !H[q.id], V = L.filter((q) => !evita.includes(q.id)), T = temas ? V.filter((q) => temas.includes(q.tema)) : V, r = sem === null ? Math.random : semilla(sem), p = sem === null ? this.p : null, peso = (q) => { const o = p?.items[q.id]; return r() + (o ? (o.f ? -2.2 : -0.6 + o.c * 0.8) : 0) + (q.d === 1 ? 0.12 : 0); }; const O = [...(T.filter(ve).length >= n ? T : [...T, ...V.filter((q) => !T.includes(q))])].map((q) => [peso(q) + (temas && !temas.includes(q.tema) ? 5 : 0), q]).sort((a, b) => a[0] - b[0]).map(([, q]) => q).filter(ve), S = [], c = {}, te = {}, mh = Math.max(2, Math.ceil(n * 0.5)), mt = temas?.length === 1 ? 99 : Math.max(2, Math.ceil(n * 0.45));
    for (const q of O) { if (S.length >= n) break; if ((c[q.h] || 0) >= mh || (te[q.tema] || 0) >= mt) continue; S.push(q); c[q.h] = (c[q.h] || 0) + 1; te[q.tema] = (te[q.tema] || 0) + 1; } for (const q of O) { if (S.length >= n) break; if (!S.includes(q)) S.push(q); } return S;
  }
  // al terminar un juego. m: carrera, rapido, repaso o reto
  registra(b, m) { const p = this.p; if (!p) return null; const t = Date.now(), j = p.juegos[b.juego] || (p.juegos[b.juego] = { n: 0, e: 0, pts: 0 }), antes = p.est; for (const r of b.items) if (r.n || r.ok) p.reg.push({ t, m, j: b.juego, id: r.id, h: r.h, tm: r.tema, r: r.ok === 9 ? 0 : r.ok || -1, n: r.n, s: r.s, ...(r.e?.length ? { e: r.e.slice(0, 4) } : {}) }); if (p.reg.length > 4000) p.reg.splice(0, p.reg.length - 4000); j.n++; j.e = Math.max(j.e, b.est); j.pts = Math.max(j.pts, b.puntos); p.est += b.est; p.puntos += b.puntos; p.tiempo += b.seg; b.lam = this.pega(); if (m === 'hoy') { p.dias = [...new Set([...(p.dias || []), hoy()])].slice(-60); } this.guarda(); return this.premio(p.est).filter((x) => x[2] > antes); }
  // dominio de cada tema: qué parte de lo visto ya se acierta al primer intento
  dominio(k) { const p = this.p, L = TODO.filter((q) => q.tema === k), v = L.filter((q) => p?.items[q.id]), b = v.filter((q) => p.items[q.id].c >= 1); return { hay: L.length, vistos: v.length, bien: b.length, k: L.length ? b.reduce((s, q) => s + Math.min(1, p.items[q.id].c / 2), 0) / L.length : 0 }; }
  // ---- álbum de láminas. Lo ganado no se pierde aunque después se falle
  _gana(k) { const p = this.p; if (!p) return 0; let b = 0, d = 0; for (const q of TODO) { if (q.tema !== k) continue; const o = p.items[q.id]; if (o?.c >= 1) b++; if (o?.c >= 2) d++; } let n = 0; while (n < 5 && b >= LAMINA[n] && (n < 4 || d >= DOBLES)) n++; return n; }
  pega() { const p = this.p, N = []; if (!p) return N; const A = (p.album ||= {}); for (const { k } of TEMAS) { const a = A[k] || 0, n = this._gana(k); for (let i = a; i < n; i++) N.push([k, i]); if (n > a) A[k] = n; } return N; }
  laminas(k) { return this.p?.album?.[k] || 0; }
  get nLam() { return TEMAS.reduce((s, t) => s + this.laminas(t.k), 0); }
  // qué falta para la siguiente lámina de un tema
  falta(k) { const n = this.laminas(k); if (n > 4) return ''; const { bien } = this.dominio(k), f = LAMINA[n] - bien; if (f > 0) return f === 1 ? 'Te falta acertar 1 pregunta de este tema' : `Te falta acertar ${f} preguntas de este tema`; return 'Acierta otro día las que ya sabes, para no olvidarlas'; }
  // la estela: cada página completa deja su color al correr
  get estela() { return this.a.estela === false ? [] : TEMAS.filter((t) => this.laminas(t.k) > 4).map((t) => t.c); }
  // ---- «Ayúdanos a mejorar». La respuesta lleva una clave al azar en lugar del apodo
  _quien() { const r = this.d.enc.ref, k = this.d.actual || '-'; return r[k] || (r[k] = letras(8)); }
  get borrador() { const b = this.d.enc.borr, k = this._quien(); return b[k] || (b[k] = { rol: this.p ? 'est' : null, r: {}, paso: 0, gusto: '', cambio: '' }); }
  opina() { const b = this.borrador, k = this._quien(), p = this.p, chica = Math.min(screen.width, screen.height), x = { id: letras(12), ref: k, t: Date.now(), g: p?.grupo || 'libre', rol: b.rol || 'otro', jug: p ? Object.values(p.juegos).reduce((a, j) => a + j.n, 0) : 0, min: p ? Math.round(p.tiempo / 60) : 0, disp: matchMedia('(pointer:coarse)').matches ? (chica >= 600 ? 'tableta' : 'celular') : 'computador', r: b.r, gusto: b.gusto.trim().slice(0, 240), cambio: b.cambio.trim().slice(0, 240) }; this.d.enc.resp.push(x); delete this.d.enc.borr[k]; this.guarda(); return x; }
  get opiniones() { return this.d.enc.resp; }
  misOpiniones() { const k = this.d.enc.ref[this.d.actual || '-']; return k ? this.opiniones.filter((x) => x.ref === k) : []; }
}
const fecha = (t) => { const d = new Date(t); return new Date(t - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16).replace('T', ' '); }, q = (s) => '"' + String(s ?? '').replace(/^([=+\-@\t\r])/, "'$1").replace(/[\r\n]+/g, ' ').replace(/"/g, '""') + '"';
export function csv(partidas) { const L = [['grupo', 'apodo', 'modo', 'juego', 'item', 'tema', 'habilidad', 'acierto_primer_intento', 'intentos', 'respuestas_erradas', 'segundos', 'fecha', 'estrellas_totales', 'puntos_totales', 'videos_vistos'].join(';')]; for (const p of partidas) { const vv = Object.values(p.vistos || {}).reduce((s, V) => s + V.length, 0); for (const m of ['pre', 'post']) for (const r of p[m]?.r || []) L.push([q(p.grupo), q(p.apodo), m === 'pre' ? 'entrada' : 'salida', 'cinco preguntas', r.id, '', r.h, r.ok === null ? '' : r.ok ? 1 : 0, 1, q(r.e || ''), r.s, fecha(p[m].t), p.est, p.puntos, vv].join(';')); for (const r of p.reg) L.push([q(p.grupo), q(p.apodo), r.m, r.j, r.id, r.tm, r.h, r.r === 1 ? 1 : 0, r.n, q((r.e || []).join(' > ')), r.s, fecha(r.t), p.est, p.puntos, vv].join(';')); } return '\ufeff' + L.join('\r\n'); }
export const paquete = (partidas, encuestas = []) => JSON.stringify({ tipo: 'ruta-libertad-v12', fecha: new Date().toISOString(), partidas, encuestas });
// une archivos de otros celulares. Devuelve cuántas partidas y cuántas opiniones eran nuevas
export function une(est, txt) { const d = JSON.parse(txt); if (d.tipo !== 'ruta-libertad-v12' || !Array.isArray(d.partidas)) throw new Error('formato'); let n = 0, m = 0; for (const x of Array.isArray(d.encuestas) ? d.encuestas : []) { if (!x || typeof x.id !== 'string' || typeof x.ref !== 'string' || !x.r || typeof x.r !== 'object' || est.opiniones.some((y) => y.id === x.id)) continue; est.opiniones.push(x); m++; } for (const p of d.partidas) { if (!p || typeof p.id !== 'string' || !Array.isArray(p.reg) || !p.items) continue; const o = est.d.partidas[p.id]; if (!o || p.reg.length > o.reg.length) { est.d.partidas[p.id] = p; n++; } } est.guarda(); return { n, m }; }
export function ultimas(L) { const u = {}; for (const x of L) if (!u[x.ref] || x.t > u[x.ref].t) u[x.ref] = x; return Object.values(u).sort((a, b) => a.t - b.t); }
export function csvEncuesta(L) { const U = new Set(ultimas(L).map((x) => x.id)), rol = { est: 'estudiante', doc: 'docente', fam: 'familia', otro: 'otra' }; return '\ufeff' + [['persona', 'fecha', 'grupo', 'responde', 'dispositivo', 'juegos_jugados', 'minutos', ...FRASES.map(([k]) => k), 'lo_que_mas_gusto', 'que_cambiaria', 'ultima_respuesta'].join(';'), ...L.map((x) => [x.ref, fecha(x.t), q(x.g), rol[x.rol] || 'otra', x.disp || '', x.jug ?? '', x.min ?? '', ...FRASES.map(([k]) => (x.r[k] === 'na' ? 'NA' : x.r[k] || '')), q(x.gusto), q(x.cambio), U.has(x.id) ? 1 : 0].join(';'))].join('\r\n'); }
export { fecha };
