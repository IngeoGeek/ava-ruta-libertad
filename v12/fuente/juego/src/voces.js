// Voces grabadas. Cada frase es un pedazo del archivo de su página. Si una frase no tiene grabación, el juego sigue igual, con el sonido de sílabas
import { VOCES, ANTES } from '../contenido/voces.js';
export const HAY_VOCES = Object.keys(VOCES).length > 0;
export const clave = (q, t) => { const s = q + '|' + t; let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0; return h.toString(36); };
export class Voces {
  constructor(son, est, lee) { this.son = son; this.est = est; this.lee = lee; this.arch = new Map(); this.buf = new Map(); this.n = 0; this.src = null; }
  get activa() { return HAY_VOCES && this.est.a.voces > 0 && !this.est.a.mudo && this.son.on; }
  // el personaje del estudiante habla como niña o como niño, según el que creó
  quien(q) { return q === 'yo' ? (this.est.p?.yo?.g === 'nino' ? 'yo-nino' : 'yo-nina') : q; }
  hay(q, t) { return VOCES[clave(this.quien(q), t)] || null; }
  // trae el archivo de una página; si falla, se intenta de nuevo la próxima vez
  prepara(n) { if (!HAY_VOCES || this.arch.has(n) || !Object.values(VOCES).some((v) => v[0] === n)) return this.arch.get(n) || null; const p = this.lee(`v${n}.mp3`).catch(() => { this.arch.delete(n); return null; }); this.arch.set(n, p); return p; }
  // solo la frase que se necesita; si el servidor manda el archivo completo, se guarda para las que siguen
  async _pedazo([n, ini, tam]) { if (!this.arch.has(n) && this.lee.trozo) { try { const r = await this.lee.trozo(`v${n}.mp3`, ini, tam); if (!r.todo) return r.b; this.arch.set(n, Promise.resolve(r.b)); } catch { if ((this.sinT = (this.sinT || 0) + 1) > 1) this.lee.trozo = null; } } const b = await this.prepara(n); return b ? b.slice(ini, ini + tam) : null; }
  async _sonido(k, v) {
    if (this.buf.has(k)) return this.buf.get(k); const p = (async () => { const x = await this._pedazo(v); if (!x) return null; const c = this.son.c; try { return await new Promise((ok, no) => { const r = c.decodeAudioData(x, ok, no); r?.then?.(ok, no); }); } catch { return null; } })(); this.buf.set(k, p); if (this.buf.size > 14) this.buf.delete(this.buf.keys().next().value); const r = await p; if (!r) this.buf.delete(k); return r;
  }
  _dice(q) { return this.activa && (q !== 'yo' || this.est.a.vozYo !== false); }
  // deja lista la frase que sigue
  alista(q, t) { const v = this.hay(q, t); if (v && this._dice(q)) this._sonido(clave(this.quien(q), t), v); }
  // dice la frase. Devuelve { seg, fin }: cuánto dura y una promesa que avisa si llegó al final. Sin grabación devuelve null
  di(q, t) {
    this.calla(); const v = this.hay(q, t); if (!v || !this._dice(q)) return null; const id = ++this.n, k = clave(this.quien(q), t), son = this.son; this.va = id;
    const fin = (async () => { const t0 = performance.now(), b = await this._sonido(k, v); if (!b || id !== this.n || performance.now() - t0 > 3200) { if (this.va === id) this.va = 0; return false; } const c = son.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.connect(g); g.connect(son.vz); this.src = { s, g }; son.baja(true); return new Promise((ok) => { s.onended = () => { if (this.va === id) this.va = 0; if (this.src?.s === s) { this.src = null; son.baja(false); } ok(id === this.n); }; s.start(c.currentTime + 0.05, ANTES); }); })();
    this.ult = v[3]; return { seg: v[3], fin };
  }
  // varias frases seguidas, de la misma voz o de otras. Se corta si algo más empieza a sonar
  async cadena(L, { pausa = 260, al = null } = {}) { let m = 0; for (const [q, t] of L) { if (m && this.n !== m) return false; const d = this.di(q, t); if (!d) continue; m = this.n; al?.(q, d); if (!(await d.fin)) return false; await new Promise((ok) => setTimeout(ok, pausa)); } return this.n === m; }
  get sonando() { return !!this.va; }
  calla() { this.n++; this.va = 0; const x = this.src; this.src = null; if (!x) return; const t = this.son.c.currentTime; try { x.g.gain.setTargetAtTime(0, t, 0.02); x.s.stop(t + 0.1); } catch { /* ya terminó */ } this.son.baja(false); }
}
