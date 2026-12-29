// El mundo: dibujo, islas, objetos fijos, superficies para caminar, olas de color y calidad que se ajusta sola.
import * as T from 'three';
import { U, NO, NL, lin, ruido, matMalla, matSombra, Sombra } from './luz.js';
import { Malla, azar } from './malla.js';
import { Cielo, HORAS, pasa, ponHora } from './cielo.js';
import { Isla } from './isla.js';
import { P as PIEZAS } from './piezas.js';
import { Particulas } from './particulas.js';

const G = Math.PI / 180;
// cuánto estorba cada pieza al caminar: r = radio, h = alto (si se puede subir), caja = [medio ancho, medio fondo]
const CHOCA = { ceiba: { r: 0.72 }, arbol: { r: 0.34 }, guayacan: { r: 0.34 }, palma: { r: 0.26 }, platano: { r: 0.22 }, frailejon: { r: 0.26 }, cactus: { r: 0.3 }, mata: null, helecho: null, roca: { r: 0.6, h: 0.62 }, arco: null, columna: { r: 0.4 }, casa: { caja: [1.66, 1.28] }, torre: { caja: [0.9, 0.9] }, fuente: { r: 1.24, h: 0.6 }, tendal: { caja: [1.05, 0.6] }, barril: { r: 0.36, h: 0.76 }, cajon: { caja: [0.38, 0.38], h: 0.72 }, canasta: { r: 0.32, h: 0.34 }, bote: { caja: [1.5, 0.52], h: 0.55 }, farola: { r: 0.16 }, piedraLindero: { r: 0.36 }, bohio: { r: 1.42 }, maiz: null, canon: { caja: [0.4, 0.75], h: 0.6 }, prensa: { caja: [0.9, 0.6] }, tipoLetra: { caja: [0.42, 0.42], h: 1.05 }, mangle: { r: 0.5 }, poste: { r: 0.14 }, letrero: { r: 0.12 }, carreta: { caja: [0.56, 0.8], h: 0.6 }, tambor: { r: 0.72, h: 0.86, bota: 1 }, monticulo: { r: 1.2, h: 0.6 }, muro: { muro: 1 }, cerca: { cerca: 1 } };
const SOMBRA = { ceiba: 1.5, arbol: 0.9, guayacan: 0.9, palma: 0.6, casa: 2.1, torre: 1.4, fuente: 1.5, tendal: 1.3, bohio: 1.8, roca: 0.8, barril: 0.5, cajon: 0.55, tambor: 0.95, prensa: 1.1, columna: 0.6, mangle: 1.1, muro: 0.9, bote: 1.1, frailejon: 0.4, platano: 0.5, tipoLetra: 0.6, mata: 0.45, canon: 0.7 };

export class Mundo {
  constructor(lienzo, op = {}) {
    this.ren = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance' }); this.ren.autoClear = true; this.ren.setClearColor(0xcde9f2, 1); this.ren.info.autoReset = true;
    this.esc = new T.Scene(); this.cam = new T.PerspectiveCamera(42, 1, 0.4, 260); this.ruido = ruido(); this.cielo = new Cielo(this.esc); this.som = new Sombra(this.ren, 1024);
    this.mat = matMalla({ extra: { uTapa: { value: 1 } }, fin: '' }); this.matI = matMalla({ inst: true }); this.matS = matSombra(); this.matSI = matSombra({ inst: true });
    this.islas = []; this.sup = []; this.obj = new Set(); this.par = new Particulas(this.esc); this.foco = new T.Vector3(); this.olas = []; this.prot = new Map(); this.t = 0; this.cuadros = 0; this.lento = 0; this.rs = 15; this.temblor = 0; this.nivel = op.nivel ?? 2; this.auto = op.auto !== false; this.cals = [{ dpr: 1, pasto: 0.35, som: 512, cada: 2 }, { dpr: 1.35, pasto: 0.6, som: 1024, cada: 1 }, { dpr: 2, pasto: 1, som: 1024, cada: 1 }]; this.cal = this.cals[this.nivel]; this.hA = pasa(HORAS.dia); this.hB = this.hA; this.hT = 1; ponHora(this.hA); this.tam();
    lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.perdido = true; }); lienzo.addEventListener('webglcontextrestored', () => { this.perdido = false; });
  }
  tam() { const w = innerWidth, h = innerHeight; this.w = w; this.h = h; this.ren.setPixelRatio(Math.min(devicePixelRatio || 1, this.cal.dpr)); this.ren.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  calidad(n) { n = Math.max(0, Math.min(2, n)); this.nivel = n; this.cal = this.cals[n]; this.som.tam(this.cal.som); for (const i of this.islas) i.calidad(this.cal.pasto); this.tam(); }
  hora(n, seg = 0) { const h = pasa(HORAS[n]); this.nHora = n; if (!seg) { this.hA = this.hB = h; this.hT = 1; ponHora(h); } else { this.hA = this.hT < 1 ? { ...this.hB } : this.hB; this.hB = h; this.hT = 0; this.hS = seg; } }
  // ---- piezas repetidas: se arma una vez cada variante
  proto(n, v, op = {}) { const k = n + '|' + v + '|' + JSON.stringify(op); let m = this.prot.get(k); if (!m) { m = new Malla(); PIEZAS[n](m, azar(v * 131 + n.length * 17 + n.charCodeAt(0)), op); this.prot.set(k, m); } return m; }
  // d.cosas: [nombre, x, z, { rum, e, y, v, op, pasa }]
  isla(d) {
    const i = new Isla(this, d); this.islas.push(i); this.sup.push(i); const m = new Malla(), r = azar((d.s || 1) * 53 + 3), L = [...(d.cosas || [])]; let nv = 0;
    for (const [q, x, z, o = {}] of L) { const s = (SOMBRA[q] || 0) * (o.e || 1); if (s) i.ob.push([x, z, s, 0.85]); } i.levanta();
    for (const [q, x, z, o = {}] of L) { const e = o.e || 1, y = (i.alt(i.x + x, i.z + z, 0) ?? i.y) + (o.y || 0), v = o.v ?? (nv++ % 3); m.en(i.x + x, y, i.z + z, o.rx || 0, o.rum ?? (['arbol', 'mata', 'roca', 'helecho', 'palma', 'guayacan', 'frailejon', 'platano', 'cactus', 'maiz'].includes(q) ? r() * 360 : 0), o.rz || 0, e, () => m.pega(this.proto(q, v, o.op || {}))); if (!o.pasa) this._choque(q, i.x + x, y, i.z + z, o, i); }
    i.m = m.vertices ? this.fijo(m, i) : null; if (i.m) { i.m.visible = true; } return i;
  }
  _choque(q, x, y, z, o, isla) { let c = CHOCA[q]; if (!c) return; const e = o.e || 1, rum = (o.rum || 0) * G; if (c.muro || c.cerca) { const L = (o.op?.L || (c.muro ? 5 : 3)) * e; c = { caja: [L / 2, (c.muro ? 0.45 : 0.14)] }; } if (q === 'casa' && o.op) c = { caja: [(o.op.w || 3.2) / 2 + 0.06, (o.op.d || 2.4) / 2 + 0.08] }; const h = o.op?.h && q === 'monticulo' ? o.op.h : c.h, R = q === 'monticulo' && o.op?.R ? o.op.R : c.r; const s = c.caja ? { t: 'caja', x, z, hx: c.caja[0] * e, hz: c.caja[1] * e, rum, y0: y - 0.5, y1: y + (h ? h * e : 6), sube: !!h } : { t: 'disco', x, z, r: R * e, y0: y - 0.5, y1: y + (h ? h * e : 6), sube: !!h, bota: c.bota }; s.isla = isla; this.sup.push(s); return s; }
  // malla quieta: se dibuja de un solo golpe
  fijo(m, dueno = null) { const o = new T.Mesh(m.geometria(), this.mat); o.matrixAutoUpdate = false; this.esc.add(o); this.som.agrega(o, this.matS); o.userData.dueno = dueno; this.obj.add(o); return o; }
  // malla que se mueve
  movil(m, op = {}) { const g = m.isBufferGeometry ? m : m.geometria(), mt = op.mat || matMalla({ extra: {}, dos: op.dos }), o = new T.Mesh(g, mt); if (op.yo && mt.uniforms.uYo) mt.uniforms.uYo.value = 1; this.esc.add(o); if (op.sombra !== false) this.som.agrega(o, this.matS); this.obj.add(o); return o; }
  quitaObj(o) { if (!o) return; this.som.quita(o); o.parent?.remove(o); this.obj.delete(o); if (o.material !== this.mat && o.material !== this.matI) o.material.dispose(); if (!o.userData.comparte) o.geometry.dispose(); }
  // ---- superficies: suelo más alto que se puede pisar en un punto
  piso(x, z, y, paso = 0.42) { let h = -Infinity, s = null; for (const q of this.sup) { let a = null; if (q instanceof Isla) { if (Math.abs(x - q.x) > q.R || Math.abs(z - q.z) > q.R) continue; a = q.alt(x, z); } else if (q.sube === false || q.off) continue; else if (q.t === 'disco') { if ((x - q.x) ** 2 + (z - q.z) ** 2 <= q.r * q.r) a = q.y1; } else { const c = Math.cos(q.rum), n = Math.sin(q.rum), X = x - q.x, Z = z - q.z, lx = X * c - Z * n, lz = X * n + Z * c; if (Math.abs(lx) <= q.hx && Math.abs(lz) <= q.hz) a = q.y1 + (q.inc ? q.inc * lz : 0); } if (a !== null && a <= y + paso && a > h) { h = a; s = q; } } return s ? { h, s } : null; }
  altura(x, z) { const p = this.piso(x, z, 60, 100); return p ? p.h : -30; }
  // saca al jugador de lo que estorba. Devuelve la nueva posición
  choca(x, z, y, r = 0.3, alto = 1.3) { for (let k = 0; k < 2; k++) for (const q of this.sup) { if (q instanceof Isla || q.off || q.hueco) continue; if (q.y1 <= y + 0.4 && q.sube !== false) continue; if (q.y1 <= y + 0.05 || q.y0 >= y + alto) continue; if (q.t === 'disco') { const dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz), m = q.r + r; if (d < m) { const e = d > 1e-4 ? m / d : 0; if (e) { x = q.x + dx * e; z = q.z + dz * e; } else x += m; } } else { const c = Math.cos(q.rum), n = Math.sin(q.rum), X = x - q.x, Z = z - q.z; let lx = X * c - Z * n, lz = X * n + Z * c; const ax = Math.max(-q.hx, Math.min(q.hx, lx)), az = Math.max(-q.hz, Math.min(q.hz, lz)); let dx = lx - ax, dz = lz - az, d = Math.hypot(dx, dz); if (d >= r) continue; if (d < 1e-5) { const px = q.hx - Math.abs(lx), pz = q.hz - Math.abs(lz); if (px < pz) lx = Math.sign(lx || 1) * (q.hx + r); else lz = Math.sign(lz || 1) * (q.hz + r); } else { lx = ax + (dx / d) * r; lz = az + (dz / d) * r; } x = q.x + lx * c + lz * n; z = q.z - lx * n + lz * c; } } return [x, z]; }
  // ---- olas de color
  vida(x, z, r, { v = 9, ya = false } = {}) { let o = this.olas.find((q) => q.x === x && q.z === z); if (!o) { if (this.olas.length >= NO) { const i = this.olas.findIndex((q) => q.r >= q.f); this.olas.splice(i < 0 ? 0 : i, 1); } o = { x, z, r: 0.01, f: 0, b: 0 }; this.olas.push(o); } o.f = r; o.v = v; o.b = 1; if (ya) { o.r = r; o.b = 0; } this._olas(0); return o; }
  _olas(dt) { const L = U.uOla.value; for (let i = 0; i < NO; i++) { const o = this.olas[i]; if (!o) { L[i].set(0, 0, 0, 0); continue; } if (o.r < o.f) o.r = Math.min(o.f, o.r + dt * o.v * (0.35 + 0.65 * Math.min(1, (o.f - o.r) / 4))); else o.b = Math.max(0, o.b - dt * 1.3); L[i].set(o.x, o.z, o.r, o.b * 0.9); } }
  luces(L) { const A = U.uLuz.value; for (let i = 0; i < NL; i++) { const q = L[i]; if (q) A[i].set(q[0], q[1], q[2], q[3] ?? 1); else A[i].set(0, 0, 0, 0); } }
  limpia() { for (const o of [...this.obj]) this.quitaObj(o); for (const i of this.islas) i.quita(); this.islas = []; this.sup = []; this.olas = []; this.cielo.limpia(); this.par.limpia(); this._olas(0); this.luces([]); }
  cuadro(dt) { this.avanza(dt); this.pinta(); }
  avanza(dt) {
    this.t += dt; U.uT.value = this.t; if (this.hT < 1) { this.hT = Math.min(1, this.hT + dt / this.hS); const k = this.hT * this.hT * (3 - 2 * this.hT); ponHora(this.hA, this.hB, k); } this._olas(dt); this.par.actualiza(dt);
  }
  pinta() {
    this.cielo.actualiza(this.cam); if (this.perdido) return;
    this.esc.updateMatrixWorld(); if (this.cuadros++ % this.cal.cada === 0) this.som.pinta(this.foco, this.rs); this.ren.render(this.esc, this.cam);
  }
  // si el celular va lento, baja la calidad; nunca la sube sola
  mide(ms) { if (!this.auto || this.nivel === 0) return; this.lento = this.lento * 0.97 + (ms > 27 ? 1 : 0) * 0.03; this.nm = (this.nm || 0) + 1; if (this.nm > 150 && this.lento > 0.6) { this.nm = 0; this.lento = 0; this.calidad(this.nivel - 1); } }
  // de punto del mundo a pantalla
  pantalla(x, y, z, o = {}) { const v = this._v || (this._v = new T.Vector3()); v.set(x, y, z).project(this.cam); o.x = (v.x * 0.5 + 0.5) * this.w; o.y = (-v.y * 0.5 + 0.5) * this.h; o.v = v.z < 1 && v.z > -1; return o; }
}
export { T, U, lin, Malla, azar };
