// ================== museo: espacio libre para el modelo en pantallas verticales ==================
// La tarjeta del museo ocupa la parte baja de la pantalla. El modelo se centra en el espacio que queda
// entre la barra superior y la tarjeta, y se aleja la cámara si ese espacio es pequeño. La tarjeta se
// puede plegar para ver el modelo más grande.
const MV = { top: 0, bot: 0, h: 0, plegada: false };
function medirMuseoLibre() {
  const h = window.innerHeight; MV.h = h; const tb = $('mTop'), ci = $('mInfo');
  const rt = tb ? tb.getBoundingClientRect() : null; MV.top = rt && rt.height ? rt.bottom + 6 : 56;
  const ri = ci ? ci.getBoundingClientRect() : null; MV.bot = ri && ri.height ? ri.top - 6 : h * 0.6;
  if (MV.bot - MV.top < h * 0.18) MV.bot = MV.top + h * 0.18;
}
function museoLibre(h) {
  if (!MV.h || MV.h !== h) medirMuseoLibre();
  const libre = MV.bot - MV.top, centro = (MV.top + MV.bot) / 2;
  return { off: h / 2 - centro, k: clamp((h * 0.46) / libre, 0.9, 2.0) };
}
function plegarMuseo(v) {
  MV.plegada = !!v; const ci = $('mInfo'), b = $('mFold'); if (!ci || !b) return;
  ci.classList.toggle('plegada', MV.plegada); b.textContent = MV.plegada ? 'Mostrar ▴' : 'Ocultar ▾'; b.setAttribute('aria-label', MV.plegada ? 'Mostrar el texto de la sala' : 'Ocultar el texto para ver el modelo');
  b.setAttribute('aria-expanded', MV.plegada ? 'false' : 'true'); medirMuseoLibre();
}
if ($('mFold')) $('mFold').onclick = () => plegarMuseo(!MV.plegada);
if (typeof ResizeObserver !== 'undefined' && $('mInfo')) { try { new ResizeObserver(() => medirMuseoLibre()).observe($('mInfo')); } catch (e) { /* sin observador */ } }
window.addEventListener('resize', () => { MV.h = 0; });
