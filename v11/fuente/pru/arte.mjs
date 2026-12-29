// Imágenes del propio juego: icono con Kuntur, portada ancha y capturas de instalación.
// Uso: node pru/j.mjs pru/arte.mjs W H D toque   ·   QUE=icono|portada|insta
import { hace } from './lib.mjs';
export default async (X) => {
  const R = hace(X), { paso, foto, J, espera, entra, sigue, piloto, resuelve, vuela, p } = R, que = process.env.QUE || 'icono', limpia = () => J(() => { document.querySelector('#com').style.visibility = 'hidden'; });
  if (que === 'icono') {
    // Kuntur solo, sobre el cielo de la mañana
    await J((z) => { window.__z = z; }, +(process.env.ZOOM || 1)); await J(() => { J.pant?.remove(); J.pan.hud.style.display = 'none'; J.extra = null; const M = J.M; J.H.p.ver(false); J.H.pos.y = -90; J.H.actualiza = () => {}; const K = J.K; K.modo = 'fijo'; K.pon(0, 1.2, 2.1); K.p.vuelo = true; K.p.rum = 0.14; window.__k = () => { K.p.rum = 0.14; }; for (const i of M.islas) i.g.visible = false; for (const o of M.obj) o.visible = false; });
    await J(() => { const K = J.K; K.p.haz('alegre', 9); const q = +(new URLSearchParams(location.search).get('z') || window.__z || 1); J.cam.plano([0.2 * q, K.pos.y + 0.92, K.pos.z + 1.92 * q], [0, K.pos.y + 0.86, K.pos.z], 38); J.cam.kt = 1; }); await paso(0.8); await foto('ic1'); await J(() => { J.K.p.gesto = null; J.K.p.vuelo = false; J.K.p.haz('saluda', 9); }); await paso(0.7); await foto('ic2'); await J(() => { J.K.p.gesto = null; }); await paso(0.9); await foto('ic3');
  }
  if (que === 'insta') {
    await J(() => { J.K.p.haz('saluda', 9); }); await paso(0.6); await espera(500); await foto('n1'); if (process.env.SOLO) return;
    await entra({ cap: +(process.env.PAG || 0), eta: 2, hab: 1 }); await piloto('s.reto&&s.vivo&&!s.q'); await resuelve({ max: 60 }); await piloto("s.m==='vuelo'", { max: 200 });
    for (let k = 0; k < 14; k++) { await J(() => { const q = J._vq?.(); if (q) J.con.x = Math.max(-1, Math.min(1, (q.x * 0.55 - q.ox) * 1.2)); for (let i = 0; i < 14; i++) J.cuadro(1 / 30, false); }); await espera(260); await foto('vu' + k); }
  }
  if (que === 'portada') { await J(() => { J.pant.style.display = 'none'; J.pan.hud.style.display = 'none'; J.K.p.haz('saluda', 9); }); await paso(0.7); await foto('po1'); }
};
