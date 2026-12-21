// ---------- mundo del puente (de 2 a 6 tablas) ----------
const sceneP = new THREE.Scene(); lights(sceneP, SKY, 20);
const BASE_P = []; const AGUA_P = mesh(new THREE.BoxGeometry(80, 1, 40), WATER, sceneP, 0, -3.2, -5);
for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.3 + Math.random() * 0.9, 14), new THREE.MeshBasicMaterial({ color: WATER2 })); m.rotation.x = -Math.PI / 2; m.position.set((Math.random() - 0.5) * 14, -2.68, (Math.random() - 0.5) * 14 - 2); sceneP.add(m); BASE_P.push(m); }
for (const sx of [-1, 1]) { BASE_P.push(mesh(new THREE.BoxGeometry(30, 4, 40), 0x9BD67A, sceneP, sx * 23.2, -2, -5), mesh(new THREE.BoxGeometry(30, 0.4, 40), 0x6FB35A, sceneP, sx * 23.2, 0.05, -5)); }
for (let i = 0; i < 10; i++) { const sx = i % 2 ? 1 : -1; const tr = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.25, 0.3, 2, 8), 0x6B4F2A, tr, 0, 1, 0); mesh(new THREE.SphereGeometry(1.2, 12, 10), 0x3E8E57, tr, 0, 2.6, 0); tr.position.set(sx * (10 + Math.random() * 10), 0, -6 - Math.random() * 14); sceneP.add(tr); BASE_P.push(tr); }
const bridgeDeco = new THREE.Group(); sceneP.add(bridgeDeco);
let SLOTX = [], HECHOS = [], planks = [];
function plankTex(name, date) { const [cv, g] = cv2d(512, 560); if (!g) return null; g.fillStyle = date ? '#F3D9A8' : '#E3B577'; g.fillRect(0, 0, 512, 560); g.strokeStyle = 'rgba(60,35,10,0.35)'; g.lineWidth = 6; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(0, k * 112); g.bezierCurveTo(150, k * 112 + 12, 350, k * 112 - 12, 512, k * 112); g.stroke(); } g.strokeStyle = '#111536'; g.lineWidth = 18; g.strokeRect(9, 9, 494, 542);
  if (date) { g.fillStyle = '#111536'; g.beginPath(); if (g.roundRect) g.roundRect(60, 70, 392, 120, 28); else g.rect(60, 70, 392, 120); g.fill(); g.fillStyle = '#FFD66B'; g.font = "800 84px 'Baloo 2', sans-serif"; let fs = 84; while (g.measureText(date).width > 370 && fs > 40) { fs -= 4; g.font = `800 ${fs}px 'Baloo 2', sans-serif`; } const w = g.measureText(date).width; g.fillText(date, (512 - w) / 2, 160); }
  g.fillStyle = '#111536'; let fs = date ? 58 : 64; const lay = () => { g.font = `800 ${fs}px Nunito, sans-serif`; const words = String(name).split(' '); const lines = []; let cur = ''; for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (g.measureText(t).width > 440 && cur) { lines.push(cur); cur = wd; } else cur = t; } lines.push(cur); return lines; };
  let lines = lay(); while ((lines.length > (date ? 3 : 5) || lines.some((l) => g.measureText(l).width > 470)) && fs > 30) { fs -= 4; lines = lay(); }
  let y = date ? 300 : 300 - (lines.length - 1) * fs * 0.55; for (const l of lines) { g.fillText(l, (512 - g.measureText(l).width) / 2, y); y += fs * 1.08; }
  return texOf(cv); }
function buildBridge(hechos) {
  HECHOS = hechos.slice(0, 6); const n = HECHOS.length; const span = 12.8; const sp = n > 1 ? span / (n - 1) : 0;
  SLOTX = HECHOS.map((_, i) => (n > 1 ? -span / 2 + i * sp : 0));
  planks.forEach((p) => { sceneP.remove(p.m); p.m.geometry.dispose(); }); bridgeDeco.clear();
  const w = Math.min(6.2, Math.max(2.4, sp - 0.05));
  for (let i = 0; i <= n; i++) { const x = (SLOTX[0] - sp / 2) + i * sp; if (Math.abs(x) > 8.2) continue; mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.6, 10), 0x6B4F2A, bridgeDeco, x, -1.6, 1.85); mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.6, 10), 0x6B4F2A, bridgeDeco, x, -1.6, -1.85); }
  planks = HECHOS.map((h, i) => { const side = toon(0xC08A4E); const top = new THREE.MeshToonMaterial({ gradientMap: grad, color: 0xE3B577 }); const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.45, 3.45), [side, side, top, side, side, side]); m.castShadow = m.receiveShadow = true; m.visible = false; sceneP.add(m);
    const texN = plankTex(h.n, null), texD = plankTex(h.n, h.f || ''); if (texN) { top.map = texN; top.color.set(0xffffff); }
    return { i, m, top, texN, texD, slot: -1, dropT: -99, fallT: -1, glowT: -99 }; });
}
const splP = makeSplash(sceneP);
