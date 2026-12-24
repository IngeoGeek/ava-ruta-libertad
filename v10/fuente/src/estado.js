// Guardado en el propio dispositivo. Solo código de grupo y apodo: sin nombres reales.
import { RUTA, DUELOS } from '../contenido/casos.js';
import { BANCO, PRE, POST } from '../contenido/banco.js';
import { YO0 } from './elenco.js';
const CLAVE = 'rutaLibertadV10_2';
export const TODOS = Object.fromEntries([...RUTA, ...BANCO, ...PRE, ...POST].map((q) => [q.id, q]));
const vacio = () => ({ v: 1, partidas: {}, actual: null, docente: { pin: '1821', revisar: {}, libre: false, entrada: true }, ajustes: { musica: 0.75, efectos: 0.9, texto: 1, calma: false, zurdo: false, calidad: 'auto', voz: true, mudo: false } });
export class Estado {
  constructor() { this.persistente = true; let d = null; try { const k = CLAVE + '_p'; localStorage.setItem(k, '1'); localStorage.removeItem(k); d = JSON.parse(localStorage.getItem(CLAVE) || 'null'); } catch { this.persistente = false; } const b = vacio(); this.d = d && d.v === 1 ? { ...b, ...d, docente: { ...b.docente, ...d.docente }, ajustes: { ...b.ajustes, ...d.ajustes } } : b; if (!d && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) this.d.ajustes.calma = true; }
  guarda() { try { localStorage.setItem(CLAVE, JSON.stringify(this.d)); this.persistente = true; } catch { this.persistente = false; } }
  get a() { return this.d.ajustes; }
  get p() { return this.d.partidas[this.d.actual] || null; }
  static id(g, a) { return (g + '|' + a).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); }
  entra(grupo, apodo, yo = null) { const id = Estado.id(grupo, apodo); let p = this.d.partidas[id]; if (!p) p = this.d.partidas[id] = { id, grupo, apodo, yo: yo || { ...YO0 }, creada: Date.now(), cap: 0, hechos: [], puntos: 0, pruebas: [], pre: null, post: null, plumas: [], trampas: {}, sorpresa: {}, sellos: [], juegos: {}, tesis: null, tiempo: 0, reg: [], fin: false }; if (yo) p.yo = yo; this.d.actual = id; this.guarda(); return p; }
  // estrellas de cada minijuego: se guarda la mejor
  estrellas(id, n) { const j = this.p.juegos || (this.p.juegos = {}); if (!(j[id] >= n)) j[id] = n; this.guarda(); }
  get totalE() { return Object.values(this.p?.juegos || {}).reduce((a, b) => a + b, 0); }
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
export const paquete = (partidas) => JSON.stringify({ tipo: 'ruta-libertad-v10', fecha: new Date().toISOString(), partidas });
export function une(est, txt) { const d = JSON.parse(txt); if (d.tipo !== 'ruta-libertad-v10' || !Array.isArray(d.partidas)) throw new Error('formato'); let n = 0; for (const p of d.partidas) { if (!p || typeof p.id !== 'string' || !Array.isArray(p.reg)) continue; const o = est.d.partidas[p.id]; if (!o || p.reg.length > o.reg.length) { est.d.partidas[p.id] = p; n++; } } est.guarda(); return n; }
export { DUELOS };
