// ---------- mundo de la ruta: una plataforma por estación ----------
// Color de texto (blanco o tinta oscura) con mejor contraste WCAG sobre un fondo de color.
function tintaSobre(fondo) { const m = /^#?([0-9a-f]{6})$/i.exec(String(fondo || '').trim()); if (!m) return '#FFFFFF'; const n = parseInt(m[1], 16); const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const lum = (x) => 0.2126 * lin((x >> 16) & 255) + 0.7152 * lin((x >> 8) & 255) + 0.0722 * lin(x & 255); const lf = lum(n), lb = 1, lo = lum(0x111536); const cb = (lb + 0.05) / (lf + 0.05), co = (lf + 0.05) / (lo + 0.05); if (Math.max(cb, co) < 4.5 && (lf + 0.05) / 0.05 > Math.max(cb, co)) return '#000000'; return cb >= co ? '#FFFFFF' : '#111536'; }
const KIND = { encuesta: { n: 'ENCUESTA', c: 0x2F6BFF, css: '#2F6BFF' }, lectura: { n: 'LECTURA', c: 0x22A35A, css: '#22A35A' }, carrera: { n: 'CARRERA', c: PISTA1, css: '#' + PISTA1.toString(16).padStart(6, '0') }, puente: { n: 'PUENTE DEL TIEMPO', c: 0xC08A4E, css: '#C08A4E' }, museo: { n: 'MUSEO', c: 0x7A1F2B, css: '#7A1F2B' }, cestas: { n: 'CESTAS', c: 0xF97316, css: '#F97316' }, parejas: { n: 'PAREJAS', c: 0x0EA5E9, css: '#0EA5E9' }, vf: { n: 'VERDADERO O FALSO', c: 0xDB2777, css: '#DB2777' }, completar: { n: 'COMPLETAR', c: 0x65A30D, css: '#65A30D' }, cierre: { n: 'BITÁCORA', c: 0x7C3AED, css: '#7C3AED' },
  noticia: { n: 'NOTICIA', c: 0x1D6F8F, css: '#1D6F8F' }, cadena: { n: 'PISTA DE LAS CAUSAS', c: 0xD9622B, css: '#D9622B' }, balsa: { n: 'LA BALSA', c: 0x0F8B8D, css: '#0F8B8D' }, lente: { n: 'ANTES Y DESPUÉS', c: 0x5B6EE1, css: '#5B6EE1' }, cabildo: { n: 'CABILDO', c: 0x8A3B2E, css: '#8A3B2E' }, vitrina: { n: 'MI VITRINA', c: 0xB8860B, css: '#B8860B' }, aventura: { n: 'AVENTURA', c: 0xE4572E, css: '#E4572E' } };
if (!(CFG.modulos || []).some((m) => m && m.lugar)) KIND.cierre.n = 'CIERRE DEL MÓDULO';
const sceneM = new THREE.Scene(); lights(sceneM, SKY, 45); sceneM.fog = new THREE.Fog(SKY, 70, 190);
if (!DIORAMA) { const w = mesh(new THREE.PlaneGeometry(600, 600), WATER, sceneM, 0, -3, 0); w.rotation.x = -Math.PI / 2; w.castShadow = false;
  for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.5 + Math.random() * 1.4, 16), new THREE.MeshBasicMaterial({ color: WATER2 })); m.rotation.x = -Math.PI / 2; m.position.set((Math.random() - 0.5) * 70, -2.95, 20 - Math.random() * (ESTACIONES.length * 10 + 50)); sceneM.add(m); }
  for (let i = 0; i < 14; i++) { const g = new THREE.Group(); const n = 3 + Math.floor(Math.random() * 3); for (let k = 0; k < n; k++) mesh(new THREE.SphereGeometry(2.5 + Math.random() * 2.5, 14, 10), 0xffffff, g, k * 3.4 - n * 1.7, Math.random() * 2, 0); g.position.set((Math.random() < 0.5 ? -1 : 1) * (16 + Math.random() * 30), 14 + Math.random() * 14, 10 - Math.random() * (ESTACIONES.length * 10 + 40)); sceneM.add(g); }
  const isl = mesh(new THREE.CylinderGeometry(5, 5.6, 1.4, 40), 0x9BD67A, sceneM, 0, -0.7, 11); mesh(new THREE.CylinderGeometry(5.7, 5.9, 2.2, 40), 0x6B4F2A, sceneM, 0, -2.2, 11); isl.receiveShadow = true;
}
const RPOS = ESTACIONES.map((s, i) => [Math.sin(i * 1.15) * 6.5, -i * 10]);
function platTex(i, estado) { const s = ESTACIONES[i]; const k = KIND[s.tipo]; const [cv, g] = cv2d(256, 256); if (!g) return null;
  g.fillStyle = estado === 'lock' ? '#D1D5DB' : (estado === 'done' ? '#BBF7D0' : '#FFFFFF'); g.beginPath(); g.arc(128, 128, 126, 0, 6.29); g.fill(); g.lineWidth = 14; g.strokeStyle = estado === 'lock' ? '#9CA3AF' : k.css; g.stroke();
  g.fillStyle = estado === 'lock' ? '#6B7280' : '#111536'; g.font = "800 120px 'Baloo 2', sans-serif"; const t = String(i + 1); g.fillText(t, 128 - g.measureText(t).width / 2, 150);
  g.font = '800 26px Nunito, sans-serif'; const lab = estado === 'lock' ? 'BLOQUEADA' : (estado === 'done' ? '¡LISTA!' : k.n.split(' ')[0]); g.fillText(lab, 128 - g.measureText(lab).width / 2, 200);
  return texOf(cv); }
const plats = DIORAMA ? [] : ESTACIONES.map((s, i) => { const g = new THREE.Group(); g.position.set(RPOS[i][0], 0, RPOS[i][1]); sceneM.add(g);
  const side = toon(KIND[s.tipo].c); const top = new THREE.MeshToonMaterial({ gradientMap: grad, color: 0xffffff }); const bot = toon(0x111536);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 1.2, 40), [side, top, bot]); m.position.y = -0.6; m.castShadow = m.receiveShadow = true; m.userData.st = i; g.add(m);
  mesh(new THREE.CylinderGeometry(3.45, 3.45, 0.5, 40), 0x111536, g, 0, -1.25, 0); mesh(new THREE.CylinderGeometry(1.1, 1.4, 2.4, 16), 0x6B4F2A, g, 0, -2.6, 0);
  const flag = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.2, 8), 0x111536, flag, 0, 1.6, 0); mesh(new THREE.BoxGeometry(0.05, 0.9, 1.3), ACENTO, flag, 0, 2.7, 0.65); flag.position.set(2.1, 0, -1.6); flag.visible = false; g.add(flag);
  if (i > 0) { const [px, pz] = RPOS[i - 1]; const dx = RPOS[i][0] - px, dz = RPOS[i][1] - pz; const len = Math.hypot(dx, dz) - 6.2; const w = mesh(new THREE.BoxGeometry(1.8, 0.5, len), PLAT, sceneM, px + dx / 2, -0.35, pz + dz / 2); w.rotation.y = Math.atan2(dx, dz); }
  return { g, m, side, top, flag, estado: '' }; });
let platMeshes = plats.map((p) => p.m);
