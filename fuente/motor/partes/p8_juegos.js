// ================== carrera por colores ==================
let RQ = [], RF = [];
function startRace(st) {
  RQ = (st.preguntas || []).filter((q) => q && q.q && q.ok).slice(0, 10); RF = (st.fuentes || []).filter((f) => f && f.q && f.ok); S.tlim = clamp(+st.tiempo || 15, 8, 40);
  if (player) player.parent && player.parent.remove(player); player = makeChar(pjById(USER.pj).o, sceneR);
  S.mode = 'race'; S.q = 0; S.score = 0; S.hits = 0; S.rounds = RQ.length; S.fails = 0; S.calabN = 0; setScore();
  S.order = shuffle(RQ.map((_, i) => i)); posP.set(START[0], 0, START[1]); target = null; faceCam = true;
  tiles.forEach((t) => { t.fall = -1; t.rise = -1; t.off = false; t.m.position.y = -0.4; t.m.rotation.set(0, 0, 0); t.m.visible = true; });
  const [p, l] = camFor([0, 0, 0.6], -7.5, 3.2, 2); camP.set(...p); camL.set(...l);
  showPanel(['hud']); $('timer').style.display = ''; $('rchip').innerHTML = `Ronda <span id="rnd">1</span>/${S.rounds}`; S.phase = 'intro'; S.pt = S.t; toast('¡Corre hasta la plataforma!', '#1D4ED8', 1400);
}
function askQuestion() {
  const Q = RQ[S.order[S.q]]; const opts = shuffle([Q.ok, ...(Q.bad || []).filter(Boolean)].slice(0, 4)); S.cur = { Q, opts, okIdx: opts.indexOf(Q.ok) };
  $('qtag').textContent = Q.tag || ''; $('qtag').hidden = !Q.tag; $('qtext').textContent = Q.q; $('rnd').textContent = S.q + 1;
  const box = $('opts'); box.innerHTML = '';
  opts.forEach((o, i) => { const c = COLORES[i]; const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.style.setProperty('--c', c.css); b.innerHTML = `<span class="sw" style="background:${c.css}">${SHAPE_SVG[c.shape]}</span><span class="ot"></span>`; b.querySelector('.ot').textContent = o; b.onclick = () => choose(i); box.appendChild(b); });
  tiles.forEach((t, k) => { t.off = k >= opts.length; });
  S.choice = -1; S.timer = S.tlim; S.lastTick = S.tlim; $('lock').hidden = true; showPanel(['hud', 'qcard']); S.phase = 'ask'; S.pt = S.t; S.askT = S.t;
}
function choose(i) { if (S.phase !== 'ask') return; S.choice = i; sfx.tap(); document.querySelectorAll('#opts .opt').forEach((b, k) => b.classList.toggle('picked', k === i)); target = spotFor(i); faceCam = false; $('lock').hidden = false; }
$('lock').onclick = () => { if (S.phase === 'ask' && S.choice >= 0) reveal(); };
function reveal() {
  S.phase = 'reveal'; S.pt = S.t; const okI = S.cur.okIdx; const right = S.choice === okI; const used = S.t - S.askT;
  document.querySelectorAll('#opts .opt').forEach((b, k) => { b.classList.toggle('dim', k !== okI); b.classList.toggle('good', k === okI); b.disabled = true; });
  $('lock').hidden = true; if (S.cur.Q.ex) $('opts').append(el('div', 'qex', S.cur.Q.ex));
  tiles.forEach((t, k) => { if (k !== okI && !t.off) t.fall = S.t + 0.6; });
  let g = 0;
  if (right) { const bonus = Math.round(clamp(S.timer, 0, S.tlim) * PTS.rapidez); g = PTS.acierto + bonus; S.score += g; S.hits++; setScore(); sfx.ok(); toast(`+${g}  (${PTS.acierto} acierto · ${bonus} rapidez)`, '#16803C', 2200); confT0 = S.t; }
  else { sfx.bad(); toast(S.choice < 0 ? '¡Se acabó el tiempo!' : 'Esa no era…', '#E11D48', 1400); }
  reg.add('carrera', { estacion: ACTIVE.id, item: 'r' + (S.q + 1), pregunta: S.cur.Q.q, respuesta: S.choice >= 0 ? S.cur.opts[S.choice] : '(sin respuesta)', correcta: S.cur.Q.ok, acierto: right ? 1 : 0, segundos: +used.toFixed(1), puntos: g, detalle: S.cur.Q.tag || '' });
  S.wasRight = right;
}
function openCalab() {
  S.calabN++; const box = $('copts'); box.innerHTML = ''; $('cmsg').textContent = '';
  if (!RF.length) { // sin fuentes: se muestra la respuesta correcta y se vuelve
    S.calab = null; $('csrcBox').hidden = true; $('cSub').textContent = 'Mira la respuesta correcta y vuelve a la carrera.'; $('cq').textContent = S.cur.Q.q;
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'copt good'; ok.textContent = S.cur.Q.ok; ok.disabled = true; box.appendChild(ok); if (S.cur.Q.ex) box.appendChild(el('div', 'qex', S.cur.Q.ex));
    const b = document.createElement('button'); b.type = 'button'; b.className = 'copt'; b.textContent = '¡Entendido!'; b.onclick = () => { if (S.phase !== 'calab') return; S.phase = 'calabDone'; volverCarrera(0); }; box.appendChild(b);
    showPanel(['hud', 'calab']); S.phase = 'calab'; return; }
  const F = RF[(S.calabN - 1) % RF.length]; const opts = shuffle([F.ok, ...(F.bad || []).filter(Boolean)]); S.calab = { F, opts };
  $('csrcBox').hidden = false; $('cSub').textContent = 'Lee la fuente, responde y vuelves a la carrera.'; $('csrc').textContent = F.src || 'Fuente';
  const fr = $('cfrag'); if (F.fragmento && String(F.fragmento).trim()) { fr.textContent = '«' + String(F.fragmento).trim() + '»'; fr.classList.add('real'); } else { fr.textContent = '[Fragmento transcrito del documento: lo agrega la docente]'; fr.classList.remove('real'); }
  $('cq').textContent = F.q;
  opts.forEach((o) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'copt'; b.textContent = o; b.onclick = () => answerCalab(o, b); box.appendChild(b); });
  showPanel(['hud', 'calab']); S.phase = 'calab';
}
function answerCalab(o, btn) {
  if (S.phase !== 'calab') return; const right = o === S.calab.F.ok; S.phase = 'calabDone';
  document.querySelectorAll('#copts .copt').forEach((b) => { b.disabled = true; if (b.textContent === S.calab.F.ok) b.classList.add('good'); });
  if (right) { S.score += PTS.calabozo; setScore(); sfx.ok(); $('cmsg').textContent = `¡Correcto! +${PTS.calabozo} y vuelves a la carrera.`; }
  else { sfx.bad(); btn.classList.add('bad'); $('cmsg').textContent = `La respuesta era: ${S.calab.F.ok}. Vuelves a la carrera.`; }
  if (S.cur && S.cur.Q.ex) $('cmsg').textContent += ` Sobre la ronda: ${S.cur.Q.ex}`;
  reg.add('calabozo', { estacion: ACTIVE.id, pregunta: S.calab.F.q, respuesta: o, correcta: S.calab.F.ok, acierto: right ? 1 : 0, puntos: right ? PTS.calabozo : 0, detalle: S.calab.F.src || '' });
  setTimeout(() => volverCarrera(), S.cur && S.cur.Q.ex ? 1800 + Math.min(4000, S.cur.Q.ex.length * 30) : 1800);
}
function volverCarrera() { if (S.mode !== 'race') return; showPanel(['hud']); S.phase = 'respawn'; S.pt = S.t; posP.set(STANDBY[0], 16, STANDBY[1]); target = null; tiles.forEach((t) => { if (t.fall > 0) t.rise = S.t; }); }
function nextAfterRound() {
  tiles.forEach((t) => { if (t.fall > 0 && t.rise < 0) t.rise = S.t; });
  S.q++; if (S.q >= S.rounds) { S.phase = 'done'; setTimeout(finCarrera, 900); return; }
  S.phase = 'return'; S.pt = S.t; target = STANDBY.slice(); faceCam = false;
}
function finCarrera() { if (S.mode !== 'race' || !ACTIVE) return; const r = S.hits / Math.max(1, S.rounds);
  terminarEstacion(ACTIVE, { puntos: S.score, estrellas: r >= 0.8 ? 3 : r >= 0.5 ? 2 : 1, msg: `${S.hits} de ${S.rounds} aciertos` }); }

function updateRace(dt) {
  const t = S.t;
  tiles.forEach((tl, k) => {
    if (tl.off) { tl.m.visible = false; return; }
    let y = -0.4, rx = 0, rz = 0;
    if (tl.fall > 0) { const d = t - tl.fall; if (d < 0) { const s = (d + 0.6) * 40; y += 0.05 * Math.sin(s); rx = 0.04 * Math.sin(s * 1.3); } else { y = -0.4 - 10 * d * d; rx = d * 0.6 * (k % 2 ? 1 : -1); rz = d * 0.4; if (!tl.splashed && y < -11.5) { tl.splashed = true; splR[k].userData.t0 = t; splR[k].position.set(tl.x, -11.9, tl.z); } } }
    if (tl.rise > 0) { const u = ss(tl.rise, tl.rise + 0.8, t); y = lerp(-14, -0.4, u); rx = rz = 0; if (u >= 1) { tl.fall = -1; tl.rise = -1; tl.splashed = false; } }
    tl.m.position.y = y; tl.m.rotation.set(rx, 0, rz); tl.m.visible = y > -14;
    const glow = (S.phase === 'reveal' && S.cur && k === S.cur.okIdx) ? 0.35 + 0.25 * Math.sin(t * 8) : 0; tl.top.emissive = new THREE.Color(0xFFF1B8); tl.top.emissiveIntensity = glow;
  });
  splR.forEach((s) => updSplash(s, t));
  const cd = t - confT0; conf.forEach((c) => { if (cd < 0 || cd > 3) { c.m.visible = false; return; } c.m.visible = true; c.m.position.set(c.x + Math.sin(cd * 2 + c.ph) * 0.8, c.y0 - cd * c.v, c.z); c.m.rotation.set(cd * c.sp, cd * c.sp * 0.7, c.ph); });
  if (S.phase === 'intro') { target = STANDBY.slice(); if (Math.hypot(posP.x - STANDBY[0], posP.z - STANDBY[1]) < 0.1) askQuestion(); }
  if (S.phase === 'ask') { S.timer = S.tlim - (t - S.askT); const tl = Math.ceil(S.timer); $('timer').textContent = clamp(tl, 0, S.tlim); $('timer').classList.toggle('hot', S.timer <= 5); if (tl < S.lastTick && tl >= 0) { S.lastTick = tl; if (tl <= 5) sfx.tick(); } if (S.timer <= 0) reveal(); }
  if (S.phase === 'reveal') {
    const d = t - S.pt;
    if (!S.wasRight && S.choice >= 0 && d > 0.6 && S.falling < 0) { S.falling = t; }
    if (S.wasRight && d > (S.cur.Q.ex ? 2.4 + Math.min(4, S.cur.Q.ex.length / 35) : 2.4)) nextAfterRound();
    if (!S.wasRight && S.choice < 0 && d > 1.8) openCalab();
    if (S.falling > 0) { const fd = t - S.falling; posP.y = -10 * fd * fd; if (posP.y < -11.5 && !S.pSplash) { S.pSplash = true; sfx.splash(); splR[4].userData.t0 = t; splR[4].position.set(posP.x, -11.9, posP.z); } if (fd > 1.9) { S.falling = -1; S.pSplash = false; openCalab(); } }
  }
  if (S.phase === 'respawn') { const d = t - S.pt; if (d < 1) posP.y = 16 - 16 * d * d; else { posP.y = 0; nextAfterRound(); } }
  if (S.phase === 'return' && Math.hypot(posP.x - STANDBY[0], posP.z - STANDBY[1]) < 0.1) askQuestion();
  let moving = false;
  if (target && S.falling < 0 && S.phase !== 'respawn') { const dx = target[0] - posP.x, dz = target[1] - posP.z, dist = Math.hypot(dx, dz); const sp = S.phase === 'intro' ? 9 : 8; if (dist > 0.05) { const st = Math.min(dist, sp * dt); posP.x += dx / dist * st; posP.z += dz / dist * st; player.rotation.y = Math.atan2(dx, dz); moving = true; } else { posP.x = target[0]; posP.z = target[1]; } }
  let by = 0;
  if (S.falling > 0) { poseFlail(player, t); player.rotation.x = 0.3; }
  else if (S.phase === 'respawn' && t - S.pt < 1) poseFlail(player, t);
  else if (moving) by = poseRun(player, t);
  else if (S.phase === 'reveal' && S.wasRight) by = poseCheer(player, t);
  else { by = poseIdle(player, t); player.rotation.y = lerp(player.rotation.y, 0, 1 - Math.exp(-6 * dt)); player.rotation.x = 0; }
  if (S.falling < 0 && S.phase !== 'respawn') posP.y = 0;
  player.position.set(posP.x, posP.y + by, posP.z);
  let cp, cl;
  if (S.phase === 'intro') { [cp, cl] = camFor([0, 0, posP.z - 8], 18, 7, 1); }
  else if (S.falling > 0 || (S.phase === 'reveal' && t - S.pt > 0.5)) { [cp, cl] = camFor([0, 0, -47], 22, 21, -4); }
  else { [cp, cl] = camFor([0, 0, -47], 20, 16, 0); }
  smoothCam(cp, cl, dt, 2.5);
}

// ================== puente del tiempo ==================
function startBridge(st) {
  buildBridge((st.hechos || []).filter((h) => h && h.n)); const n = HECHOS.length;
  S.mode = 'puente'; S.phase = 'build'; S.fails = 0; S.slots = new Array(n).fill(-1); S.sel = -1; S.tray = shuffle(HECHOS.map((_, i) => i)); S.finalShown = false; S.score = 0; setScore();
  if (S.tray.every((v, i) => v === i) && n > 1) S.tray.reverse();
  if (player) player.parent && player.parent.remove(player); player = makeChar(pjById(USER.pj).o, sceneP); S.walkX = -9.6; player.position.set(-9.6, 0.24, 0);
  const [pp, pl] = camFor([0, 0, -1.2], 11.5, 13.5, -0.6); camP.set(...pp); camL.set(...pl);
  $('slots').style.setProperty('--n', n); $('nSlots').textContent = n; $('bTitle').textContent = st.titulo || 'Puente del tiempo';
  showPanel(['hud', 'bridgeUI']); $('timer').style.display = 'none'; $('rchip').textContent = st.titulo ? 'Puente' : 'Nivel 2'; drawBridgeUI();
  toast(st.titulo || 'Puente del tiempo', '#16803C', 1800);
}
function drawBridgeUI() {
  const tray = $('tray'); tray.innerHTML = '';
  S.tray.forEach((pi) => { if (S.slots.includes(pi)) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'plank' + (S.sel === pi ? ' sel' : ''); b.textContent = HECHOS[pi].n; b.onclick = () => { if (S.phase !== 'build') return; S.sel = S.sel === pi ? -1 : pi; sfx.tap(); drawBridgeUI(); }; tray.appendChild(b); });
  if (!tray.children.length) { const s = document.createElement('div'); s.className = 'hint'; s.textContent = 'Todas las tablas están puestas.'; tray.appendChild(s); }
  const slots = $('slots'); slots.innerHTML = '';
  S.slots.forEach((pi, k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'slot' + (pi >= 0 ? ' full' : '') + (S.sel >= 0 && pi < 0 ? ' ready' : ''); b.innerHTML = `<span class="n">${k + 1}</span>`; const sp = document.createElement('span'); sp.className = 'sn'; sp.textContent = pi >= 0 ? HECHOS[pi].n : (S.sel >= 0 ? 'Poner aquí' : 'Vacío'); b.appendChild(sp);
    b.onclick = () => { if (S.phase !== 'build') return; if (S.sel >= 0) { const prev = S.slots[k]; S.slots[k] = S.sel; placePlank(S.sel, k); if (prev >= 0) removePlank(prev); S.sel = -1; sfx.pop(k); } else if (pi >= 0) { S.slots[k] = -1; removePlank(pi); sfx.tap(); } drawBridgeUI(); };
    slots.appendChild(b); });
  $('cross').disabled = S.slots.includes(-1) || S.phase !== 'build';
  $('fails').textContent = S.fails;
}
function placePlank(pi, k) { const p = planks[pi]; p.slot = k; p.m.visible = true; p.dropT = S.t; p.fallT = -1; p.m.rotation.set(0, 0, 0); }
function removePlank(pi) { const p = planks[pi]; p.slot = -1; p.m.visible = false; }
$('cross').onclick = () => { if (S.phase !== 'build' || S.slots.includes(-1)) return; S.phase = 'walk'; S.walkX = -9.6; S.nextSlot = 0; S.allOk = S.slots.every((pi, k) => pi === k); drawBridgeUI(); sfx.tap(); };
function updateBridge(dt) {
  const t = S.t; const n = HECHOS.length;
  planks.forEach((p) => { if (p.slot < 0 && p.fallT < 0) return; let y = 0, rx = 0, rz = 0, x = p.slot >= 0 ? SLOTX[p.slot] : p.lastX;
    const d = t - p.dropT; if (d < 0.35) y = 6 * (1 - (d / 0.35) ** 2); else { const k = d - 0.35; y = Math.abs(Math.sin(k * 12)) * Math.exp(-k * 9) * 0.4; }
    if (p.fallT > 0) { const f = t - p.fallT; y = -10 * f * f; rx = f * 1.0; rz = f * 0.7; if (y < -2.6 && !p.spl) { p.spl = true; splP.userData.t0 = t; splP.position.set(x, -2.68, 0); sfx.splash(); } if (f > 1.2) { p.fallT = -1; p.m.visible = false; p.spl = false; } }
    p.m.position.set(x, y, 0); p.m.rotation.set(rx, 0, rz);
    p.top.emissive = new THREE.Color(0x7CFFB0); p.top.emissiveIntensity = clamp(1 - (t - p.glowT) / 0.6, 0, 1) * 0.6; });
  updSplash(splP, t);
  const c = player; let by = 0;
  if (S.phase === 'build') { c.position.set(-9.6, 0.24 + poseIdle(c, t), 0); c.rotation.set(0, Math.PI / 2 - 0.5, 0); }
  if (S.phase === 'walk') {
    S.walkX += (S.allOk ? 5.0 : 4.2) * dt; by = poseRun(c, t) * 0.5; c.rotation.set(0, Math.PI / 2, 0);
    const k = S.nextSlot; if (k < n && S.walkX > SLOTX[k] - 1.2) {
      const pi = S.slots[k];
      if (pi !== k) { // tabla fuera de lugar: se rompe sin aviso previo
        const p = planks[pi]; p.lastX = SLOTX[k]; p.slot = -1; p.fallT = t; S.slots[k] = -1; S.phase = 'fall'; S.pt = t; S.fails++; sfx.bad();
        reg.add('puente', { estacion: ACTIVE.id, item: 'lugar ' + (k + 1), pregunta: `Lugar ${k + 1}`, respuesta: HECHOS[pi].n, correcta: HECHOS[k].n, acierto: 0 });
      } else { if (S.allOk) { const p = planks[pi]; if (p.texD) { p.top.map = p.texD; p.top.needsUpdate = true; } p.glowT = t; sfx.pop(k); } S.nextSlot++; }
    }
    if (S.walkX > 9.9) { S.phase = 'won'; S.pt = t; const g = Math.max(PTS.minimoPuente, PTS.puente - PTS.caida * S.fails); S.score = g; setScore(); sfx.ok(); toast(`¡Puente completo! +${g}`, '#16803C', 2400);
      reg.add('puente', { estacion: ACTIVE.id, pregunta: 'Cruce completo', acierto: 1, puntos: g, valor: S.fails, detalle: `${S.fails} caídas` }); }
    c.position.set(S.walkX, 0.24 + by, 0);
  }
  if (S.phase === 'fall') { const d = t - S.pt; c.position.set(S.walkX + d * 1.2, 0.24 - 10 * d * d, 0); poseFlail(c, t); c.visible = c.position.y > -3.5;
    if (d > 0.15 && !S.crackShown) { S.crackShown = true; toast('¡Crac! Esa tabla estaba fuera de lugar', '#E11D48', 2000); }
    if (d > 1.8) { S.crackShown = false; c.visible = true; S.phase = 'respawnB'; S.pt = t; S.walkX = -9.6; } }
  if (S.phase === 'respawnB') { const d = t - S.pt; c.position.set(-9.6, d < 0.6 ? 8 - 8 * (d / 0.6) ** 2 : 0.24, 0); if (d < 0.6) poseFlail(c, t); else poseIdle(c, t); if (d > 0.9) { S.phase = 'build'; drawBridgeUI(); toast('Reacomoda las tablas y vuelve a cruzar', '#1D4ED8', 1800); } }
  if (S.phase === 'won') { c.position.set(9.9, 0.24 + poseCheer(c, t), 0); c.rotation.set(0, -0.3, 0); if (t - S.pt > 2.6 && !S.finalShown) { S.finalShown = true; terminarEstacion(ACTIVE, { puntos: S.score, estrellas: S.fails === 0 ? 3 : S.fails === 1 ? 2 : 1, msg: S.fails ? `Cruzaste con ${S.fails} ${S.fails === 1 ? 'caída' : 'caídas'}` : '¡Cruce perfecto!' }); } }
  const [pp, pl] = camFor([0, 0, -1.2], 11.5, 13.5, -0.6); smoothCam(pp, pl, dt, 2);
}

// ================== ruta en 3D ==================
function updateRuta(dt) {
  const t = S.t; plats.forEach((p, i) => { p.g.position.y = Math.sin(t * 1.2 + i) * 0.12; if (p.flag.visible) p.flag.rotation.y = Math.sin(t * 2 + i) * 0.3; });
  if (player && player.parent === sceneM) {
    const [tx, tz] = RPOS[CUR] || [0, 0]; const base = plats[CUR] ? plats[CUR].g.position.y : 0;
    if (S.hop) { const u = clamp((t - S.hop.t0) / S.hop.dur, 0, 1); const e = ss(0, 1, u); player.position.set(lerp(S.hop.from[0], S.hop.to[0], e), base + 4 * 2.2 * u * (1 - u), lerp(S.hop.from[1], S.hop.to[1], e)); player.rotation.y = Math.atan2(S.hop.to[0] - S.hop.from[0], S.hop.to[1] - S.hop.from[1]); poseFlail(player, t * 0.4); if (u >= 1) S.hop = null; }
    else { player.position.set(tx, base + poseWave(player, t), tz); player.rotation.y = lerp(player.rotation.y, 0, 1 - Math.exp(-5 * dt)); }
  }
  const [p, l] = camRuta(); smoothCam(p, l, dt, 2.2);
}
