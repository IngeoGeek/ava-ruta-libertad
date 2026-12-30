// El botón «Atrás» del celular. Si hay una hoja abierta, la cierra; si se está jugando, abre la pausa; en la portada, sale de la aplicación.
// Para que el navegador avise, se pone una entrada en el historial mientras haya de dónde volver, y se quita al llegar a la portada.
export class Atras {
  constructor(J) { this.J = J; this.hay = false; this.salto = 0; this.libre = 0; let dentro = true; try { dentro = window.self !== window.top; } catch { /* dentro de un marco */ } this.va = !dentro && !!window.history?.pushState; if (this.va) addEventListener('popstate', () => { if (this.salto) { this.salto--; return; } if (!this.hay) return; this.hay = false; this.vuelve(); }); }
  get algo() { const J = this.J; return J.ui.ocupada || J.modo === 'juego' || J.modo === 'crea'; }
  // se llama en cada cuadro. Espera un poco antes de quitar la entrada, porque entre un menú y otro hay instantes sin nada abierto
  mira(t) { if (!this.va || this.salto) return; try { if (this.algo) { this.libre = t; if (!this.hay) { history.pushState({ dentro: 1 }, ''); this.hay = true; } } else if (this.hay && t - this.libre > 900) { this.hay = false; this.salto++; history.back(); } } catch { this.va = false; } }
  vuelve() { const J = this.J, o = J.ui.pila.at(-1); if (o) { if (o.cierra) o.cierra(); } else if (J.modo === 'juego') J.pausa(); else if (J.modo === 'crea') document.querySelector('.creador .cpie .bt.red')?.click(); }
}
