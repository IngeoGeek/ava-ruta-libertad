// El juego instalado se actualiza solo. Busca la versión nueva al abrir, al volver a la pantalla y cada media hora; la descarga sin interrumpir
// y la aplica en la portada, nunca en medio de una escena. El avance no se toca: vive en el almacenamiento del navegador.
const CL = 'rutaV12_version', YA = 'rutaV12_aplicada';
// dentro de un marco aislado, nombrar siquiera el almacenamiento da error: por eso se pide por su nombre
const lee = (s, k) => { try { return window[s].getItem(k); } catch { return null; } }, pone = (s, k, v) => { try { window[s].setItem(k, v); return window[s].getItem(k) === v; } catch { return false; } };
export const MIA = window.__VER || '', FICHA = window.__FICHA || {};
export class AlDia {
  constructor(J) { this.J = J; this.reg = null; this.nueva = null; this.fuera = 0; this.voces = null; this.espera = null; this.sw = null; }
  // cada vez que se muestra la portada: avisa una sola vez qué cambió y, si ya bajó otra versión, la aplica
  enPortada() { const a = lee('localStorage', CL); if (MIA && a !== MIA) { pone('localStorage', CL, MIA); if (a || Object.values(this.J.est.d.partidas).some((p) => p.shows?.length || p.reg?.length)) setTimeout(() => this.J.ui.aviso(`Juego actualizado. ${FICHA.nuevo || ''}`, { i: 'estrella', c: 'ok', seg: 5 }), 900); } this.aplica(); }
  inicia() {
    const SW = navigator.serviceWorker; SW.addEventListener('message', (e) => { const d = e.data || {}; if (d.v) { this.sw = d.v; if (d.v > MIA) { this.nueva = d.v; this.aplica(); } this.guardaVoces(); } if (d.voces) { this.voces = d.voces; this.espera?.(d.voces); } });
    SW.register('sw.js', { updateViaCache: 'none' }).then((r) => { this.reg = r; return SW.ready; }).then((r) => { (SW.controller || r.active)?.postMessage('version'); for (const ms of [1200, 15000, 60000]) setTimeout(() => { if (ms < 2000 || this.sw !== MIA) this.busca(); }, ms); if (!lee('localStorage', 'rutaV12_sin')) { pone('localStorage', 'rutaV12_sin', '1'); setTimeout(() => { if (this.J.tranquilo()) this.J.ui.aviso('Ya puedes jugar sin internet', { i: 'si', c: 'ok', seg: 4 }); }, 2500); } }).catch(() => {});
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.fuera = Date.now(); return; } if (this.nueva && Date.now() - this.fuera > 6e5) this.aplica(true); else this.busca(); }); addEventListener('online', () => this.busca()); setInterval(() => this.busca(), 18e5);
  }
  busca() { return this.reg && navigator.onLine ? this.reg.update().catch(() => null) : Promise.resolve(null); }
  // con datos móviles solo se guardan las voces de la página que se juega; con wifi, todas
  get ahorra() { const c = navigator.connection; return !!(c && (c.saveData || c.type === 'cellular')); }
  guardaVoces(todas = false) { const a = navigator.serviceWorker.controller || this.reg?.active; if (!a || (this.ahorra && !todas)) return Promise.resolve(null); return new Promise((ok) => { this.espera = ok; a.postMessage('voces'); setTimeout(() => ok(null), 12e4); }); }
  aplica(ya = false) {
    if (!this.nueva || this.yendo || (!ya && !this.J.tranquilo())) return; if (lee('sessionStorage', YA) === this.nueva || !pone('sessionStorage', YA, this.nueva)) return;
    this.yendo = true; this.J.est.guarda(); this.J.ui.aviso('Actualizando el juego…', { i: 'baja', c: 'oro', seg: 4 }); setTimeout(() => { if (ya || this.J.tranquilo()) location.reload(); else { this.yendo = false; try { sessionStorage.removeItem(YA); } catch { /* nada */ } } }, 900);
  }
}
