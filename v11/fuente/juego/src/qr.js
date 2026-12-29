// Código QR en SVG para compartir el juego con el curso.
import qrcode from 'qrcode-generator';
export function qrSVG(t, margen = 3) { const q = qrcode(0, 'M'); q.addData(t); q.make(); const n = q.getModuleCount(), N = n + margen * 2; let d = ''; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x + margen} ${y + margen}h1v1h-1z`; return `<svg viewBox="0 0 ${N} ${N}" role="img" aria-label="Código QR del juego" shape-rendering="crispEdges"><rect width="${N}" height="${N}" fill="#fff"/><path d="${d}" fill="#12183A"/></svg>`; }
