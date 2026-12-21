// ================== entrada animada: carrusel de personajes, confeti y cámara que deja ver a todos ==================
const menuScene = new THREE.Scene(); lights(menuScene, SKY, 14);
const MENU = { chars: [], cur: 0, f: 0, t0: -1, cheer: -9, spin: -9, wave: 0, landed: false, frame: null, frameT: -9, tap: null };
const MENU_VIEJO = [];
{ // podio, aro y banderines
  mesh(new THREE.CylinderGeometry(3, 3.2, 0.6, 40), PLAT, menuScene, 0, -0.3, 0);
  const aro = mesh(new THREE.TorusGeometry(3.05, 0.09, 8, 48), 0x111536, menuScene, 0, 0.01, 0); aro.rotation.x = Math.PI / 2;
  MENU_VIEJO.push(mesh(new THREE.CylinderGeometry(9, 10, 0.5, 40), 0x7DD87D, menuScene, 0, -0.85, -3));
  const cols = [0xE11D48, 0xFFC83D, 0x2F6BFF, 0x22A35A, 0xFF5FA2, 0xF97316];
  for (let k = 0; k < 15; k++) { const u = k / 14, x = -8 + 16 * u, y = 5.6 - 1.1 * Math.sin(Math.PI * u); const b = mesh(new THREE.ConeGeometry(0.34, 0.75, 3), cols[k % cols.length], menuScene, x, y - 0.38, -4); b.rotation.z = Math.PI; b.rotation.y = Math.PI / 6; }
}
const nubes = []; for (let k = 0; k < 5; k++) { const g = new THREE.Group(); for (const [x, y, r] of [[0, 0, 1.1], [1.1, -0.2, 0.85], [-1.1, -0.25, 0.8], [0.45, 0.45, 0.8]]) mesh(new THREE.SphereGeometry(r, 14, 10), 0xffffff, g, x, y, 0); g.position.set(-16 + k * 8, 7 + (k % 2) * 1.6, -14 - (k % 3) * 3); g.userData.v = 0.35 + (k % 3) * 0.15; menuScene.add(g); nubes.push(g); }
if (DIORAMA && !NO3D) { const L = LUGARES.puerto; menuScene.background = cieloDe(L); menuScene.fog = new THREE.Fog(new THREE.Color(L.niebla), 50, 170); MENU_VIEJO.forEach((m) => { m.visible = false; }); const mar = new THREE.Mesh(new THREE.PlaneGeometry(400, 260).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: L.mar })); mar.position.set(0, -1.6, -100); menuScene.add(mar);
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 11.5, 1.2, 26), new THREE.MeshLambertMaterial({ color: 0xe6d3a0, flatShading: true })); pl.position.set(0, -1.2, -1.5); pl.receiveShadow = true; menuScene.add(pl); const pm = []; const rp = azar(3); [[-6.4, -3.6], [6.6, -3.2], [-7.6, -1.2], [8, -0.6], [-5, -6]].forEach(([x, z]) => pm.push([x, -0.7, z, 1.1 + rp() * 0.4, rp() * 6, 1])); sembrar(menuScene, 'palma', pm); setTimeout(() => { if (!LIGERO) ponerModelo('santamarta', menuScene, 74, Object.assign([3, -1.58, -52], { mar: 1 }), 0); }, 300); }
const mConf = []; { const cols = [0xE11D48, 0xFFC83D, 0x2F6BFF, 0x22A35A, 0xFF5FA2, 0xffffff];
  for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.14), new THREE.MeshBasicMaterial({ color: cols[i % 6], side: THREE.DoubleSide })); m.visible = false; menuScene.add(m); mConf.push({ m, p: new THREE.Vector3(), v: new THREE.Vector3(), sp: 2 + Math.random() * 6, life: 0 }); } }
function burst(n = 60, y = 2.6) { let k = 0; for (const c of mConf) { if (c.life > 0) continue; c.life = 1.6 + Math.random() * 0.8; c.p.set((Math.random() - 0.5) * 0.8, y, (Math.random() - 0.5) * 0.8); const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 4; c.v.set(Math.cos(a) * s, 5 + Math.random() * 5, Math.sin(a) * s * 0.5); if (++k >= n) break; } }
const wrapN = (x) => { const n = MENU.chars.length || 1; return x - n * Math.round(x / n); };
function initMenuChars() { MENU.chars.forEach((c) => menuScene.remove(c)); MENU.chars = PJ.map((p) => makeChar(p.o, menuScene)); }
initMenuChars();
function setMenuChar(id, quiet) { const i = Math.max(0, PJ.findIndex((p) => p.id === id)); const cambio = i !== MENU.cur; MENU.cur = i; if (cambio && !quiet) { MENU.spin = S.t; MENU.cheer = S.t + 0.35; } pintarPjTag(); }
function pasoPj(d) { const n = PJ.length; if (n < 2) { MENU.cheer = S.t; burst(30); return; } const i = (MENU.cur + d + n) % n; elegirPj(PJ[i].id); }
function elegirPj(id) { pjSel = id; document.querySelectorAll('.charbtn').forEach((x) => { const on = x.dataset.k === id; x.classList.toggle('sel', on); if (on && x.scrollIntoView) try { x.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch (e) { } }); setMenuChar(id); try { sfx.tap(); } catch (e) { } }
function pintarPjTag() { const t = $('pjName'); if (t) t.textContent = (PJ[MENU.cur] || PJ[0]).label; const bs = [$('pjPrev'), $('pjNext')]; bs.forEach((b) => b && (b.hidden = PJ.length < 2)); }
$('pjPrev').onclick = () => pasoPj(-1); $('pjNext').onclick = () => pasoPj(1);
// marco libre entre el título y la tarjeta (o a la izquierda de la tarjeta en horizontal)
function menuFrame() {
  const w = window.innerWidth, h = window.innerHeight, land = w / h >= 1; const card = $('menuBox').getBoundingClientRect(), tt = $('menu').getBoundingClientRect(), tag = $('pjTag');
  let L = 0, R = w, T = tt.bottom + 4, B = h - 8; const th = tag ? tag.offsetHeight + 10 : 50;
  if (land) { R = Math.max(w * 0.4, card.left - 12); B = h - th - 6; } else B = card.top - th - 4;
  if (B - T < 120) T = Math.max(0, B - 120);
  if (tag) { tag.style.left = Math.round((L + R) / 2) + 'px'; tag.style.top = Math.round(B + 4) + 'px'; }
  return { L, R, T, B, w, h };
}
window.addEventListener('resize', () => { MENU.frameT = -9; });
try { window.visualViewport && window.visualViewport.addEventListener('resize', () => { MENU.frameT = -9; }); } catch (e) { }
function easeBounce(x) { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375; }
function updateMenu(dt) {
  const t = S.t; if (MENU.t0 < 0) MENU.t0 = t; const n = MENU.chars.length;
  const d = wrapN(MENU.cur - MENU.f); MENU.f += d * (1 - Math.exp(-7 * dt)); if (Math.abs(d) < 0.002) MENU.f = MENU.cur; const moviendo = Math.abs(d) > 0.06;
  MENU.chars.forEach((c, i) => {
    const rel = n > 1 ? wrapN(i - MENU.f) : 0, ar = Math.abs(rel), ang = rel * 0.62, R = 7;
    let sc = ar < 1.2 ? 1 - 0.24 * Math.min(1, ar) : Math.max(0, 0.76 * (1.75 - ar) / 0.55);
    const delay = 0.25 + Math.min(1.2, ar) * 0.35; const u = (t - MENU.t0 - delay) / 0.9; let drop = 0;
    if (u < 0) { sc = 0; } else if (u < 1) drop = 9 * (1 - easeBounce(u));
    c.visible = sc > 0.02; if (!c.visible) return; c.scale.setScalar(sc);
    c.position.set(Math.sin(ang) * R, 0, (Math.cos(ang) - 1) * R);
    const front = i === MENU.cur && ar < 0.5; let y = 0, ry = -ang * 0.7;
    if (moviendo) y = poseRun(c, t + i);
    else if (front) {
      const sp = t - MENU.spin, ch = t - MENU.cheer;
      if (sp >= 0 && sp < 0.6) ry += sp / 0.6 * Math.PI * 2;
      if (ch >= 0 && ch < 1.5) { y = poseCheer(c, ch) + Math.sin(Math.min(1, ch / 0.7) * Math.PI) * 1.2; if (ch < dt * 1.5) burst(55); }
      else { const ph = (t - MENU.t0) % 6; y = ph < 2 ? poseWave(c, t) : poseIdle(c, t); ry += Math.sin(t * 0.6) * 0.35; }
    } else y = poseIdle(c, t + i * 0.7);
    c.position.y = y + drop; c.rotation.y = ry;
  });
  if (!MENU.landed && t - MENU.t0 > 1.15) { MENU.landed = true; burst(70, 3.2); }
  nubes.forEach((g) => { g.position.x += g.userData.v * dt; if (g.position.x > 22) g.position.x = -22; });
  for (const c of mConf) { if (c.life <= 0) { c.m.visible = false; continue; } c.life -= dt; c.v.y -= 9.8 * dt; c.v.multiplyScalar(1 - 0.9 * dt); c.p.addScaledVector(c.v, dt); c.m.position.copy(c.p); c.m.rotation.set(t * c.sp, t * c.sp * 0.7, 0); c.m.visible = c.p.y > -0.5; }
}
function renderMenu() {
  if (S.t - MENU.frameT > 0.5 || !MENU.frame) { MENU.frame = menuFrame(); MENU.frameT = S.t; }
  const F = MENU.frame, fw = Math.max(80, F.R - F.L), fh = Math.max(80, F.B - F.T), xc = (F.L + F.R) / 2, yc = (F.T + F.B) / 2;
  const n = MENU.chars.length, vert = F.w < F.h, Wt = n > 2 ? (vert ? 8.4 : 11.5) : n === 2 ? (vert ? 7.5 : 9) : 5.2, Ht = 4.7; const fov = 40, tn = Math.tan(fov * Math.PI / 360);
  const ppu = Math.min(0.94 * fh / Ht, 0.96 * fw / Wt); const dist = clamp(F.h / (ppu * 2 * tn), 6, 70);
  cam.fov = fov; cam.aspect = F.w / F.h; cam.updateProjectionMatrix(); cam.clearViewOffset();
  cam.position.set(Math.sin(S.t * 0.25) * dist * 0.06, 1.7 + dist * 0.12, dist); cam.lookAt(0, 1.7, 0);
  cam.setViewOffset(F.w, F.h, F.w / 2 - xc, F.h / 2 - yc, F.w, F.h); renderer.render(menuScene, cam);
}
// tocar el escenario: el personaje celebra; deslizar: cambia de personaje
canvas.addEventListener('pointerdown', (e) => { if (S.mode === 'login') MENU.tap = [e.clientX, e.clientY, S.t]; });
canvas.addEventListener('pointerup', (e) => { if (S.mode !== 'login' || !MENU.tap) return; const dx = e.clientX - MENU.tap[0], dy = e.clientY - MENU.tap[1]; MENU.tap = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { pasoPj(dx < 0 ? 1 : -1); return; }
  if (Math.hypot(dx, dy) < 12) { MENU.cheer = S.t; try { ac(); sfx.pop(2); } catch (er) { } } });
