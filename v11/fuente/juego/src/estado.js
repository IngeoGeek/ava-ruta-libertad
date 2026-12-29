// Guardado en el propio dispositivo. Solo código de grupo y apodo: sin nombres reales.
import { RUTA, DUELOS } from '../contenido/casos.js';
import { BANCO, PRE, POST } from '../contenido/banco.js';
import { YO0 } from './elenco.js';
import { FRASES } from '../contenido/encuesta.js';
import { ITEMS } from '../contenido/indice.js';
const CLAVE = 'rutaLibertadV11';
export const TODOS = Object.fromEntries([...RUTA, ...BANCO, ...PRE, ...POST, ...ITEMS].map((q) => [q.id, q]));
const azar = (n) => Array.from({ length: n }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[(Math.random() * 31) | 0]).join('');
const vacio = () => ({ v: 1, partidas: {}, actual: null, docente: { pin: '1821', revisar: {}, libre: false, entrada: true, encuesta: true }, enc: { resp: [], borr: {}, ref: {} }, ajustes: { musica: 0.75, efectos: 0.9, voces: 1, vozYo: true, solo: false, texto: 1, calma: false, paz: false, zurdo: false, calidad: 'auto', voz: true, mudo: false } });
export class Estado {
  constructor() { this.persistente = true; let d = null; try { const k = CLAVE + '_p'; localStorage.setItem(k, '1'); localStorage.removeItem(k); d = JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch { this.persistente = false; } const b = vacio(); this.d = d && d.v === 1 ? { ...b, ...d, docente: { ...b.docente, ...d.docente }, enc: { ...b.enc, ...d.enc }, ajustes: { ...b.ajustes, ...d.ajustes } } : b; if (!d && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) this.d.ajustes.calma = true; }
  // cuando la página se republica mientras alguien juega, la partida pasa a la versión nueva
  recibe(d) { if (!d || d.v !== 1 || Object.keys(this.d.partidas).length) return; const b = vacio(); this.d = { ...b, ...d, docente: { ...b.docente, ...d.docente }, enc: { ...b.enc, ...d.enc }, ajustes: { ...b.ajustes, ...d.ajustes } }; }
  guarda() { try { localStorage.setItem(CLAVE, JSON.stringify(this.d)); this.persistente = true; } catch { this.persistente = false; } }
  get a() { return this.d.ajustes; }
  get p() { return this.d.partidas[this.d.actual] || null; }
  static id(g, a) { return (g + '|' + a).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); }
  entra(grupo, apodo, yo = null) { const id = Estado.id(grupo, apodo); let p = this.d.partidas[id]; if (!p) p = this.d.partidas[id] = { id, grupo, apodo, yo: yo || { ...YO0 }, creada: Date.now(), cap: 0, hechos: [], puntos: 0, pruebas: [], pre: null, post: null, plumas: 0, eta: 0, hab: {}, poderes: [], ropa: [], puesta: null, voces: [], trampas: {}, sorpresa: {}, sellos: [], juegos: {}, tesis: null, tiempo: 0, reg: [], fin: false }; if (yo) p.yo = yo; this.d.actual = id; this.guarda(); return p; }
  // estrellas de cada minijuego: se guarda la mejor
  estrellas(id, n) { const j = this.p.juegos || (this.p.juegos = {}); if (!(j[id] >= n)) j[id] = n; this.guarda(); }
  get totalE() { return Object.values(this.p?.juegos || {}).reduce((a, b) => a + b, 0); }
  // ---- «Ayúdanos a mejorar». La respuesta lleva una clave al azar en lugar del apodo: sirve para contar una sola vez a cada persona
  _quien() { const r = this.d.enc.ref, k = this.d.actual || '-'; return r[k] || (r[k] = azar(8)); }
  get borrador() { const b = this.d.enc.borr, k = this._quien(); return b[k] || (b[k] = { rol: this.p ? 'est' : null, r: {}, paso: 0, gusto: '', cambio: '' }); }
  opina() { const b = this.borrador, k = this._quien(), p = this.p, chica = Math.min(screen.width, screen.height), x = { id: azar(12), ref: k, t: Date.now(), g: p?.grupo || 'libre', rol: b.rol || 'otro', pag: p ? Math.min(5, p.sellos.length) : 0, min: p ? Math.round(p.tiempo / 60) : 0, disp: matchMedia('(pointer:coarse)').matches ? (chica >= 600 ? 'tableta' : 'celular') : 'computador', r: b.r, gusto: b.gusto.trim().slice(0, 240), cambio: b.cambio.trim().slice(0, 240) }; this.d.enc.resp.push(x); delete this.d.enc.borr[k]; this.guarda(); return x; }
  get opiniones() { return this.d.enc.resp; }
  misOpiniones() { const k = this.d.enc.ref[this.d.actual || '-']; return k ? this.opiniones.filter((x) => x.ref === k) : []; }
  hecho(k) { return this.p.hechos.includes(k); }
  marca(k) { if (!this.hecho(k)) this.p.hechos.push(k); this.guarda(); }
  suma(n) { this.p.puntos += n; this.guarda(); return n; }
  prueba(k) { if (!this.p.pruebas.includes(k)) { this.p.pruebas.push(k); this.guarda(); return true; } return false; }
  // m: momento (ruta: pregunta de la historia, banco: repaso, pre: entrada, post: salida, duelo: Gran Lectura, prueba, reto: minijuego) · e: truco de cada intento («ok» si acertó, «omite» si no respondió)
  registra(r) { this.p.reg.push({ ...r, t: Date.now() }); for (const x of r.e || []) if (x && !['ok', 'omite', 'fallo'].includes(x)) this.p.trampas[x] = (this.p.trampas[x] || 0) + 1; this.guarda(); }
}
// ---------------------------------------------------------------- resumen para la docente y para el estudiante
export function resumen(p, filtro = () => true) {
  const R = p.reg.filter((r) => ['ruta', 'banco', 'pre', 'post'].includes(r.m) && filtro(r)), h = {}; for (const r of R) { const o = (h[r.h] = h[r.h] || { n: 0, ok: 0 }); o.n++; if (r.e[0] === 'ok') o.ok++; } return { n: R.length, ok: R.filter((r) => r.e[0] === 'ok').length, h };
}
const fecha = (t) => { const d = new Date(t); return new Date(t - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16).replace('T', ' '); };
export function csv(partidas) {
  const q = (s) => '"' + String(s ?? '').replace(/^([=+\-@\t\r])/, "'$1").replace(/"/g, '""') + '"', L = [['grupo', 'apodo', 'momento', 'item', 'habilidad', 'dificultad', 'acierto_primer_intento', 'intentos', 'respuestas', 'estrellas', 'segundos', 'fecha', 'puntos_totales', 'paginas_recuperadas'].join(';')];
  for (const p of partidas) for (const r of p.reg) L.push([q(p.grupo), q(p.apodo), r.m, r.id, r.h || '', r.d || '', r.e ? (r.e[0] === 'ok' ? 1 : r.e[0] === 'omite' ? '' : 0) : '', r.e ? r.e.length : '', q((r.e || []).join(' > ')), r.k || '', r.s ?? '', fecha(r.t), p.puntos, p.sellos.length].join(';')); return '\ufeff' + L.join('\r\n');
}
export const paquete = (partidas, encuestas = []) => JSON.stringify({ tipo: 'ruta-libertad-v11', fecha: new Date().toISOString(), partidas, encuestas });
// une archivos de otros celulares. Devuelve cuántas partidas y cuántas respuestas de la encuesta eran nuevas
export function une(est, txt) { const d = JSON.parse(txt); if (!/^ruta-libertad-v1[01]$/.test(d.tipo) || !Array.isArray(d.partidas)) throw new Error('formato'); let n = 0, m = 0; for (const x of Array.isArray(d.encuestas) ? d.encuestas : []) { if (!x || typeof x.id !== 'string' || typeof x.ref !== 'string' || !x.r || typeof x.r !== 'object' || est.opiniones.some((y) => y.id === x.id)) continue; est.opiniones.push(x); m++; } for (const p of d.partidas) { if (!p || typeof p.id !== 'string' || !Array.isArray(p.reg)) continue; const o = est.d.partidas[p.id]; if (!o || p.reg.length > o.reg.length) { est.d.partidas[p.id] = p; n++; } } est.guarda(); return { n, m }; }
// una sola respuesta por persona: la más reciente
export function ultimas(L) { const u = {}; for (const x of L) if (!u[x.ref] || x.t > u[x.ref].t) u[x.ref] = x; return Object.values(u).sort((a, b) => a.t - b.t); }
export function csvEncuesta(L) { const q = (s) => '"' + String(s ?? '').replace(/^([=+\-@\t\r])/, "'$1").replace(/[\r\n]+/g, ' ').replace(/"/g, '""') + '"', U = new Set(ultimas(L).map((x) => x.id)), rol = { est: 'estudiante', doc: 'docente', fam: 'familia', otro: 'otra' }; return '\ufeff' + [['persona', 'fecha', 'grupo', 'responde', 'dispositivo', 'paginas', 'minutos', ...FRASES.map(([k]) => k), 'lo_que_mas_gusto', 'que_cambiaria', 'ultima_respuesta'].join(';'), ...L.map((x) => [x.ref, fecha(x.t), q(x.g), rol[x.rol] || 'otra', x.disp || '', x.pag ?? '', x.min ?? '', ...FRASES.map(([k]) => (x.r[k] === 'na' ? 'NA' : x.r[k] || '')), q(x.gusto), q(x.cambio), U.has(x.id) ? 1 : 0].join(';'))].join('\r\n'); }
export { DUELOS };
