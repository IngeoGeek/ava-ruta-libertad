// El mundo: dibujo, mallas fijas y móviles, sombra que sigue al corredor y calidad que se ajusta sola.
import * as T from 'three';
import { U, NL, lin, ruido, matMalla, matSombra, Sombra } from './luz.js';
import { Malla, azar } from './malla.js';
import { Cielo, HORAS, pasa, ponHora } from './cielo.js';
import { P as PIEZAS } from './piezas.js';
import { Particulas } from './particulas.js';

export class Mundo {
  constructor(lienzo, op = {}) {
    this.ren = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: false, stencil: false, powerPreference: 'high-performance' }); this.ren.setClearColor(0xcfeff7, 1);
    this.esc = new T.Scene(); this.cam = new T.PerspectiveCamera(50, 1, 0.3, 420); ruido(); this.cielo = new Cielo(this.esc); this.som = new Sombra(this.ren, 1024);
    this.mat = matMalla(); this.matAl = matMalla({ corte: true }); this.matS = matSombra(); this.matI = matMalla({ inst: true, tinta: true }); this.matSI = matSombra({ inst: true }); this.obj = new Set(); this.par = new Particulas(this.esc); this.foco = new T.Vector3(); this.prot = new Map(); this.t = 0; this.cuadros = 0; this.lento = 0; this.rs = 17;
    this.nivel = op.nivel ?? 2; this.auto = op.auto !== false; this.cals = [{ dpr: 1, som: 512, cada: 2, riv: 7 }, { dpr: 1.35, som: 1024, cada: 1, riv: 9 }, { dpr: 2, som: 1024, cada: 1, riv: 11 }]; this.cal = this.cals[this.nivel]; this.hA = this.hB = pasa(HORAS.dia); this.hT = 1; ponHora(this.hA); this.tam();
    lienzo.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.perdido = true; }); lienzo.addEventListener('webglcontextrestored', () => { this.perdido = false; });
  }
  tam() { const w = innerWidth, h = innerHeight; this.w = w; this.h = h; this.ren.setPixelRatio(Math.min(devicePixelRatio || 1, this.cal.dpr)); this.ren.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  calidad(n) { n = Math.max(0, Math.min(2, n)); this.nivel = n; this.cal = this.cals[n]; this.som.tam(this.cal.som); this.tam(); }
  hora(n, seg = 0) { const h = pasa(HORAS[n]); this.nHora = n; if (!seg) { this.hA = this.hB = h; this.hT = 1; ponHora(h); } else { this.hA = this.hB; this.hB = h; this.hT = 0; this.hS = seg; } }
  altura() { return 0; }
  proto(n, v = 0, op = {}) { const k = n + '|' + v + '|' + JSON.stringify(op); let m = this.prot.get(k); if (!m) { m = new Malla(); PIEZAS[n](m, azar(v * 131 + n.length * 17 + n.charCodeAt(0)), op); this.prot.set(k, m); } return m; }
  // malla quieta: se dibuja de un solo golpe
  fijo(m, { sombra = true, alto = false } = {}) { if (!m.vertices) return null; const o = new T.Mesh(m.geometria(), alto ? this.matAl : this.mat); o.matrixAutoUpdate = false; this.esc.add(o); if (sombra) this.som.agrega(o, this.matS); this.obj.add(o); return o; }
  // malla que se mueve. propio: con tinte y brillo suyos
  movil(m, { propio = false, sombra = true, extra = {}, fin = '', dos = false, alto = false } = {}) { const g = m.isBufferGeometry ? m : m.geometria(), mt = propio ? matMalla({ extra, fin, dos, corte: alto }) : alto ? this.matAl : this.mat, o = new T.Mesh(g, mt); if (m.isBufferGeometry) o.userData.comparte = true; this.esc.add(o); if (sombra) this.som.agrega(o, this.matS); this.obj.add(o); return o; }
  // muchas copias de la misma malla, cada una con su color
  copias(m, n, { sombra = true } = {}) { const g = m.isBufferGeometry ? m.clone() : m.geometria(), o = new T.InstancedMesh(g, this.matI, n); g.setAttribute('iT', new T.InstancedBufferAttribute(new Float32Array(n * 4).fill(1), 4)); o.frustumCulled = false; this.esc.add(o); if (sombra) { const s = this.som.agrega(o, this.matSI); s.frustumCulled = false; } this.obj.add(o); return o; }
  quitaObj(o) { if (!o) return; this.som.quita(o); o.parent?.remove(o); this.obj.delete(o); if (o.material !== this.mat && o.material !== this.matAl && o.material !== this.matI) o.material.dispose(); if (!o.userData.comparte) o.geometry.dispose(); o.dispose?.(); }
  luces(L) { const A = U.uLuz.value; for (let i = 0; i < NL; i++) { const q = L[i]; if (q) A[i].set(q[0], q[1], q[2], q[3] ?? 1); else A[i].set(0, 0, 0, 0); } }
  limpia() { for (const o of [...this.obj]) this.quitaObj(o); this.cielo.limpia(); this.par.limpia(); this.luces([]); U.uOlv.value.x = 1e5; U.uCor.value.z = 1e5; }
  avanza(dt) { this.t += dt; U.uT.value = this.t; if (this.hT < 1) { this.hT = Math.min(1, this.hT + dt / this.hS); const k = this.hT * this.hT * (3 - 2 * this.hT); ponHora(this.hA, this.hB, k); } this.par.actualiza(dt); }
  pinta() { this.cielo.actualiza(this.cam); if (this.perdido) return; this.esc.updateMatrixWorld(); if (this.cuadros++ % this.cal.cada === 0) this.som.pinta(this.foco, this.rs); this.ren.render(this.esc, this.cam); }
  // si el celular va lento, baja la calidad; nunca la sube sola
  mide(ms) { if (!this.auto || this.nivel === 0 || ms > 400) return; this.lento = this.lento * 0.97 + (ms > 26 ? 1 : 0) * 0.03; this.nm = (this.nm || 0) + 1; if (this.nm > 130 && this.lento > 0.55) { this.nm = 0; this.lento = 0; this.calidad(this.nivel - 1); } }
  pantalla(x, y, z, o = {}) { const v = this._v || (this._v = new T.Vector3()); v.set(x, y, z).project(this.cam); o.x = (v.x * 0.5 + 0.5) * this.w; o.y = (-v.y * 0.5 + 0.5) * this.h; o.v = v.z < 1 && v.z > -1; return o; }
}
export { T, U, lin, Malla, azar };
