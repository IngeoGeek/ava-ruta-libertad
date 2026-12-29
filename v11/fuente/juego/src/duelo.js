// Duelo con el Rumor: se le lanza la prueba que tumba cada frase mientras sopla olas de niebla.
import { Reto, Rumor, Bloque, baraja, T } from './retos.js';
const { sin, cos, min, max, PI, hypot } = Math;
export class Duelo extends Reto {
  antes() { const d = this.d; this.ru = new Rumor(this.J, this.X(0), this.Z(-this.r + (d.R || 1.9) * 1.25), { R: d.R || 1.9 }); this.J.K.lado = -1; }
  encuadre(v) { return v ? { z: -1.2, pz: 0.86, px: 0.3, zoom: 1.34 } : { z: 0.2, pz: 0.72, px: 0.5, zoom: 1.24 }; }
  sale() { const p = this.ru.pos; return [p.x, p.y + 1.6, p.z]; }
  async corre() {
    const { J, d } = this, n = J.nivelH(this.h), L = d.dichos; this.L = L; const usa = new Set(L.flatMap((q) => [].concat(q.ok)[0])), ex = d.piezas.filter((p) => !usa.has(p.id)); L.forEach((q) => { q.ok = [].concat(q.ok); }); const P = baraja([...d.piezas.filter((p) => usa.has(p.id)), ...baraja(ex).slice(0, n <= 0 ? 1 : 2)]), K = P.length, pos = K <= 3 ? [[-3.4, 2.2], [0, 3.6], [3.4, 2.2]] : K === 4 ? [[-4.4, 0.8], [-1.8, 3.8], [1.8, 3.8], [4.4, 0.8]] : K === 5 ? [[-4.6, 0.4], [-3.2, 3.2], [0, 4.6], [3.2, 3.2], [4.6, 0.4]] : [[-4.8, -0.2], [-4.2, 2.6], [-1.6, 4.4], [1.6, 4.4], [4.2, 2.6], [4.8, -0.2]];
    P.forEach((p, i) => { const b = this.bloque({ ...p, ci: i }, pos[i][0] * this.an, pos[i][1]); b.k = 0; b.sale = -0.1 * i; }); this.at = 4.5; for (let i = 0; i < L.length; i++) await this.ronda(L[i], i); await this.muere(); this.acaba(); return this.fin;
  }
  ronda(q, i) { const { J } = this; this.act = q; this.i = i; this.ru.pon('dice'); this.abreP(q.id, q.d || 2); this.tarj(); J.voces.di('rumor', q.dice); if (J.tiene('lupa')) J.espera(0.8).then(() => this.act === q && this.apaga(1)); return new Promise((ok) => { q.listo = ok; }); }
  tarj() { const q = this.act; if (!q) return; this.J.pan.tarjeta({ tit: 'El Rumor grita', t: `«${q.dice}»`, vz: [['rumor', q.dice]], rumor: true, pista: q.pista, n: this.L.length, i: this.i }); if (this.J.H.carga) this.J.pan.lleva(this.J.H.carga.d); }
  apaga(n) { const q = this.act; if (!q) return 0; const X = baraja(this.bl.filter((b) => !b.no && !q.ok.includes(b.d.id) && b !== this.J.H.carga)).slice(0, n); for (const b of X) { b.no = true; b.u.uGr.value = 0.85; b.et.clase('no', true); } return X.length; }
  boton() { return this.J.H.carga && this.act && !this.ocup ? { t: 'Lanzar', i: this.J.H.carga.d.ic, pri: 1 } : null; }
  presiona(ab) { if (!this.J.H.carga || !this.act || this.ocup) return false; if (ab) this.lanza(); return true; }
  lanza() {
    const { J } = this, q = this.act, b = J.H.suelta(), p = this.ru.punto(new T.Vector3()); J.pan.lleva(null); this.ocup = true; J.H.mirando = this.ru.pos; J.H.p.haz('senala', 0.5); J.son.fx('lanza'); J.espera(0.3).then(() => { J.H.mirando = null; }); this.ru.pon('inhala'); const d = hypot(p.x - b.pos.x, p.z - b.pos.z); b.lanza(p.x, p.y - 0.5, p.z, 0.28 + d * 0.04, 1.5, () => { b.vis = false; this.juzga(q, b, p); }, 0.6);
  }
  juzga(q, b, p) {
    if (!this.vivo) return; const { J, M, ru } = this, ok = q.ok.includes(b.d.id); this.ocup = false; this.anota(ok, q.no?.[b.d.id]?.[1] || 'cierto'); if (ok) { const pr = this.cierraP(); ru.pon('golpe'); ru.rD = max(0.8, ru.rD - ru.R * 0.2); J.son.fx('mecha'); J.cam.mueve(0.6); M.par.confeti(p.x, p.y, p.z, 22); M.par.mariposas(p.x, p.y, p.z, 8); for (const o of this.ol) o.quita(); this.ol = []; this.act = null; const f = (this.i + 1) / this.L.length; M.vida(this.I.x, this.I.z, 1.5 + this.I.R * 0.7 * f); J.bien(p.x, p.y + 0.6, p.z + 1.6, pr); J.pan.dice(q.b, 'ok'); J.voces.di('kuntur', q.b); for (const x of this.bl) if (x.no) { x.no = false; x.u.uGr.value = 0; x.et.clase('no', false); } this.quitaB(b); this.at = 5; J.leer(q.b).then(() => { if (this.vivo) q.listo(); }); }
    else { ru.pon('rie'); ru.rD = min(ru.R * 1.12, ru.rD + 0.14); J.son.fx('rie'); b.vis = true; b.pos.copy(p); b.et.vis = false; b.vuelve(); J.espera(0.75).then(() => { if (b.et) b.et.vis = true; }); const x = q.no?.[b.d.id]?.[0] || `${b.d.v} Es cierto, pero no tumba esta frase.`; J.mal(); J.pan.dice(x, 'mal'); J.voces.di('kuntur', x); this.at = min(this.at, 3.4); J.leer(x).then(() => { if (this.vivo && this.act === q) { this.tarj(); ru.pon('dice'); } }); }
  }
  paso(dt) { const { J, ru } = this, n = J.nivelH(this.h); ru.actualiza(dt); if (!this.act || this.ocup || J.calma) return; if ((this.at -= dt) < 0 && !this.pre) { this.pre = 1; ru.pon('inhala'); J.son.fx('viento'); J.espera(1.0).then(() => { this.pre = 0; if (!this.vivo || !this.act || this.ocup) return; ru.pon('sopla'); this.ola(ru.pos.x, ru.pos.z, { r1: this.r * 1.95, vel: 3.7 + n * 0.45 }); if (n >= 3) J.espera(1.1).then(() => this.vivo && this.act && this.ola(ru.pos.x, ru.pos.z, { r1: this.r * 1.95, vel: 4.6 })); if (n >= 1 && this.bo.length < n) this.bocanada(ru.pos.x + (Math.random() < 0.5 ? -2 : 2), ru.pos.z + 1.6); this.at = 6.6 - n * 0.6; J.espera(0.6).then(() => { if (this.act && !this.ocup && ru.estado === 'sopla') ru.pon('dice'); }); }); } if (ru.estado === 'dice' && ru.te > 3.2) ru.pon('quieto'); }
  async muere() { const { J, M, ru } = this, p = ru.pos; this.act = null; J.pan.tarjeta(null); ru.pon('muere'); J.son.fx('puf'); J.son.fx('viento'); this.fu = J.cada(0.09, () => { M.par.mariposas(p.x + (Math.random() - 0.5) * 2, p.y + 1 + Math.random() * 1.5, p.z, 2); }); await J.espera(1.9); this.fu(); J.son.fx('fanfarria'); M.par.confeti(p.x, p.y + 1.5, p.z, 40); ru.vis = false; for (const m of [ru.cu, ...ru.ma, ...ru.co]) m.visible = false; this.sombrero = ru.som; }
  paso2() {}
  pista() { return this.act?.pista; }
  ayudaC() { return this.apaga(2); }
  alLimpiar() { this.ru?.quita(); }
  // lo que queda en la isla cuando termina
  queda() { const ru = this.ru; for (const m of [ru.cu, ...ru.ma, ...ru.co]) this.M.esc.remove(m); for (const m of ru.mats) m.dispose(); this.ru = null; }
}
export { Bloque, sin, cos, PI };
