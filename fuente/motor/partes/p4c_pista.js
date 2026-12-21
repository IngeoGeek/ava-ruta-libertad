// ---------- mundo de la carrera ----------
const PISTA_M = [], AGUA_R = [], NUBES_R = [];
const sceneR = new THREE.Scene(); lights(sceneR, SKY); sceneR.fog = new THREE.Fog(SKY, 70, 170);
{ const w = mesh(new THREE.PlaneGeometry(600, 600), WATER, sceneR, 0, -12, 0); AGUA_R.push(w); w.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 50; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.6 + Math.random() * 1.6, 16), new THREE.MeshBasicMaterial({ color: WATER2 })); m.rotation.x = -Math.PI / 2; m.position.set((Math.random() - 0.5) * 160, -11.95, -Math.random() * 140 + 30); sceneR.add(m); NUBES_R.push(m); }
  for (let i = 0; i < 12; i++) { const g = new THREE.Group(); const n = 3 + Math.floor(Math.random() * 3); for (let k = 0; k < n; k++) mesh(new THREE.SphereGeometry(3 + Math.random() * 3, 14, 10), 0xffffff, g, k * 4 - n * 2, Math.random() * 2, 0); g.position.set((Math.random() - 0.5) * 180, 18 + Math.random() * 20, -60 - Math.random() * 90); sceneR.add(g); NUBES_R.push(g); }
  const box = (w, h, d, c, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), c, sceneR, x, y, z);
  box(22, 1.4, 10, PLAT, 0, -0.7, 2); box(22.4, 2.2, 10.4, 0x111536, 0, -1.6, 2);
  for (let i = 0; i < 11; i++) box(2, 0.05, 0.8, i % 2 ? 0xffffff : 0x111536, -10 + i * 2, 0.03, -2.4);
  for (let i = 0; i < 7; i++) PISTA_M.push(box(13, 1, 5.1, [PISTA1, PISTA2][i % 2], 0, -0.5, -5.55 - i * 5.1));
  box(13.4, 0.6, 35.8, 0x111536, 0, -1.25, -20.9);
  for (let i = 0; i < 8; i++) for (const sx of [-1, 1]) { box(0.6, 2.4, 0.6, 0xffffff, sx * 6.6, 0.9, -3 - i * 5); box(0.08, 0.9, 1.4, [0xE11D48, 0xFFC83D, 0x2F6BFF][i % 3], sx * 6.6, 1.8, -2.3 - i * 5); }
  box(15.6, 1, 0.4, 0x6B4F2A, 0, -0.6, -39.7); box(15.6, 1, 0.4, 0x6B4F2A, 0, -0.6, -54.5); box(0.4, 1, 15.2, 0x6B4F2A, -7.6, -0.6, -47.1); box(0.4, 1, 15.2, 0x6B4F2A, 7.6, -0.6, -47.1);
  for (const [x, z] of [[-7.6, -39.7], [7.6, -39.7], [-7.6, -54.5], [7.6, -54.5]]) { box(0.7, 6, 0.7, 0xffffff, x, 2.4, z); box(0.1, 1.3, 2, 0xFFC83D, x, 4.6, z + 1.05); }
}
function shapeTex(c) { const [cv, g] = cv2d(256, 256); if (!g) return null; g.fillStyle = c.css; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#111536'; g.lineWidth = 12; g.strokeRect(6, 6, 244, 244); g.fillStyle = c.fg; g.beginPath();
  if (c.shape === 'tri') { g.moveTo(128, 55); g.lineTo(205, 190); g.lineTo(51, 190); } if (c.shape === 'cir') g.arc(128, 128, 70, 0, 6.29); if (c.shape === 'sq') g.rect(63, 63, 130, 130); if (c.shape === 'dia') { g.moveTo(128, 48); g.lineTo(208, 128); g.lineTo(128, 208); g.lineTo(48, 128); }
  g.closePath(); g.fill(); return texOf(cv); }
const TILEPOS = [[-3.65, -43.4], [3.65, -43.4], [-3.65, -50.8], [3.65, -50.8]];
const tiles = COLORES.map((c, i) => { const side = toon(c.hex); const top = (() => { const tx = shapeTex(c); return new THREE.MeshToonMaterial({ map: tx, color: tx ? 0xffffff : c.hex, gradientMap: grad }); })(); const m = new THREE.Mesh(new THREE.BoxGeometry(7, 0.8, 7), [side, side, top, side, side, side]); m.castShadow = m.receiveShadow = true; m.position.set(TILEPOS[i][0], -0.4, TILEPOS[i][1]); sceneR.add(m); return { m, top, x: TILEPOS[i][0], z: TILEPOS[i][1], fall: -1, rise: -1 }; });
const splR = [0, 1, 2, 3, 4].map(() => makeSplash(sceneR));
const conf = []; { const cols = [0xE11D48, 0xFFC83D, 0x2F6BFF, 0x22A35A, 0xFF5FA2, 0xffffff]; for (let i = 0; i < 160; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.18), new THREE.MeshBasicMaterial({ color: cols[i % 6], side: THREE.DoubleSide })); m.visible = false; sceneR.add(m); conf.push({ m, x: (Math.random() - 0.5) * 20, z: -47 + (Math.random() - 0.5) * 18, y0: 14 + Math.random() * 10, v: 2.5 + Math.random() * 2.5, sp: Math.random() * 6, ph: Math.random() * 6 }); } }
let confT0 = -99;
