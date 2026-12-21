// ================== carrera por colores ==================
let RQ = [], RF = [];
const CARRIL = [-3.4, 0, 3.4];
const RUN = { lane: 1, objs: [], trop: -9, salto: -9, v: 7 };
const hojaTex = (() => { const [cv, g] = cv2d(96, 128); if (!g) return null; g.fillStyle = '#fbf4e0'; g.fillRect(0, 0, 96, 128); g.strokeStyle = '#111536'; g.lineWidth = 6; g.strokeRect(3, 3, 90, 122); g.strokeStyle = '#7a5a34'; g.lineWidth = 5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(18, 28 + i * 17); g.lineTo(i === 4 ? 50 : 78, 28 + i * 17); g.stroke(); } g.fillStyle = '#b91c1c'; g.beginPath(); g.arc(70, 104, 9, 0, 6.3); g.fill(); return texOf(cv); })();
// obstáculos y hojas sueltas: se reutilizan en cada ronda
const OBST = []; const HOJA = [];
for (let i = 0; i < 8; i++) { const g = new THREE.Group();
  if (i % 3 === 0) { const b = mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.5, 16), 0x9a6234, g, 0, 0.75, 0); for (const y of [0.3, 1.2]) mesh(new THREE.CylinderGeometry(0.79, 0.79, 0.13, 16), 0x3f3a36, g, 0, y, 0); void b; }
  else if (i % 3 === 1) { mesh(new THREE.BoxGeometry(1.7, 1.3, 1.3), 0xb07a43, g, 0, 0.65, 0); mesh(new THREE.BoxGeometry(1.76, 0.18, 1.36), 0x7a4e26, g, 0, 1.2, 0); mesh(new THREE.BoxGeometry(1.76, 0.18, 1.36), 0x7a4e26, g, 0, 0.12, 0); }
  else { for (const [x, y, z] of [[-0.5, 0.35, 0], [0.5, 0.35, 0.1], [0, 0.95, 0]]) { const s = mesh(new THREE.SphereGeometry(0.58, 14, 10), 0xe0cfa2, g, x, y, z); s.scale.set(1, 0.68, 0.8); } }
  g.visible = false; sceneR.add(g); OBST.push(g); }
for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.25), new THREE.MeshBasicMaterial({ map: hojaTex, color: hojaTex ? 0xffffff : 0xfbf4e0, side: THREE.DoubleSide })); m.position.y = 1.35; g.add(m); const a = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xFFC83D, transparent: true, opacity: 0.85 })); a.position.y = 0.05; g.add(a); g.visible = false; sceneR.add(g); HOJA.push(g); }
// la pista toma los colores, el paisaje y el lugar del módulo
let decoR = null, decoRk = '';
function vestirPista(L) {
  if (!L || decoRk === L.n) return; decoRk = L.n; if (decoR) { sceneR.remove(decoR); decoR.traverse((o) => { if (o.isInstancedMesh) o.dispose(); }); } decoR = new THREE.Group(); sceneR.add(decoR); NUBES_R.forEach((o) => { o.visible = false; });
  sceneR.background = cieloDe(L); sceneR.fog = new THREE.Fog(new THREE.Color(L.niebla), 55, 150); AGUA_R[0].material.color.set(L.mar);
  PISTA_M.forEach((m, i) => m.material.color.set(L.pista[i % 2]).lerp(new THREE.Color(i % 2 ? L.camino : L.pista[0]), i % 2 ? 0.55 : 0));
  const rnd = azar(L.n.length * 97), c = L.suelo.map((k) => new THREE.Color(k)), roc = new THREE.Color('#8d8068'), t = new THREE.Color();
  for (const sx of [-1, 1]) { const nx = 16, nz = 44, P = [], C = [], I = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, x = sx * (8.2 + u * u * 70 + u * 6), z = 14 - j * 3.4; const n = fbm(x * 0.07 + 11, z * 0.07 + sx * 5); const y = i === 0 ? -12.6 : i === 1 ? -1.6 + n * 1.4 : -1.2 + n * 3.4 + ss(0.45, 1, u) * 15 * fbm(x * 0.03, z * 0.03 + 4); P.push(x + (i === 0 ? sx * -0.2 : 0), y, z); const r = fbm(x * 0.15, z * 0.15 + 9); t.copy(r < 0.45 ? c[0] : c[1]).lerp(c[2], ss(0.4, 0.8, r)); if (i === 0) t.copy(roc); C.push(t.r, t.g, t.b); if (i && j) { const a = (j - 1) * (nx + 1) + i - 1, b = a + 1, d = a + nx + 1, e = d + 1; I.push(...(sx > 0 ? [a, d, b, b, d, e] : [a, b, d, b, e, d])); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })); m.receiveShadow = true; decoR.add(m); }
  const S_ = { arbol: [], palma: [], casa: [], roca: [], mata: [] }; for (let k = 0; k < 150; k++) { const sx = rnd() < 0.5 ? -1 : 1, u = 0.16 + rnd() * 0.5, x = sx * (8.2 + u * u * 70 + u * 6), z = 10 - rnd() * 120; const y = -1.3 + fbm(x * 0.07 + 11, z * 0.07 + sx * 5) * 3.4 + ss(0.45, 1, u) * 15 * fbm(x * 0.03, z * 0.03 + 4); const r = rnd(), s = 0.9 + rnd() * 0.7, ti = 0.82 + rnd() * 0.3; const k2 = r < 0.25 ? 'mata' : r < 0.33 ? 'roca' : r < 0.45 && u > 0.28 ? 'casa' : L.palma && rnd() < 0.7 ? 'palma' : 'arbol'; S_[k2].push([x, y, z, k2 === 'casa' ? s * 1.1 : s, k2 === 'casa' ? -sx * 1.2 : rnd() * 6.3, ti]); }
  for (const k in S_) sembrar(decoR, k, S_[k]);
  const yo = decoR; const suelo = new THREE.Mesh(new THREE.CircleGeometry(34, 28).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: c[1] })); suelo.position.set(0, -3.2, -92); decoR.add(suelo); ponerModelo(L.modelo, yo, 40, L.modelo === 'santamarta' ? Object.assign([0, -3.1, -88], { mar: 1 }) : [0, -3.3, -88], 0);
}
function sembrarPista() { RUN.objs = []; OBST.concat(HOJA).forEach((g) => { g.visible = false; }); const ob = shuffle(OBST.slice()), ho = HOJA.slice(); let prev = 1;
  for (let r = 0; r < 5; r++) { const z = -8.5 - r * 6.1; const lb = [0, 1, 2]; const dos = r > 0 && Math.random() < 0.55; const cam_ = clamp(prev + (Math.random() < 0.5 ? -1 : 1), 0, 2); const bloq = shuffle(lb.filter((l) => l !== cam_)).slice(0, dos ? 2 : 1);
    if (r > 0 || S.q > 0) bloq.forEach((l) => { const g = ob.pop(); if (!g) return; g.position.set(CARRIL[l], 0, z); g.rotation.set(0, Math.random() * 0.6, 0); g.visible = true; RUN.objs.push({ g, l, z, t: 'o' }); });
    const h = ho.pop(); if (h) { h.position.set(CARRIL[cam_], 0, z - (r % 2 ? 0 : 2.6)); h.visible = true; RUN.objs.push({ g: h, l: cam_, z: h.position.z, t: 'h' }); } prev = cam_; } }
function mover(d) { if (S.mode !== 'race' || S.phase !== 'run') return; const l = clamp(RUN.lane + d, 0, 2); if (l !== RUN.lane) { RUN.lane = l; noise(0.09, 0.05, 0, 900); } }
$('runIzq').onclick = () => mover(-1); $('runDer').onclick = () => mover(1);
document.addEventListener('keydown', (e) => { if (S.mode !== 'race') return; if (S.phase === 'run') { if (e.key === 'ArrowLeft' || e.key === 'a') mover(-1); else if (e.key === 'ArrowRight' || e.key === 'd') mover(1); } else if (S.phase === 'ask' || S.phase === 'leer') { const n = parseInt(e.key, 10); if (S.phase === 'ask' && n >= 1 && S.cur && n <= S.cur.opts.length) choose(n - 1); else if (e.key === 'Enter' && !$('lock').hidden && document.activeElement !== $('lock')) $('lock').click(); } });
let desl = null; canvas.addEventListener('pointerdown', (e) => { desl = [e.clientX, false]; }); window.addEventListener('pointermove', (e) => { if (!desl || S.mode !== 'race' || S.phase !== 'run') return; const dx = e.clientX - desl[0]; if (Math.abs(dx) > 34) { mover(dx > 0 ? 1 : -1); desl[0] = e.clientX; } }); window.addEventListener('pointerup', () => { desl = null; });
function pintarHojas() { $('hojas').innerHTML = ''; for (let i = 0; i < 3; i++) $('hojas').append(el('i', i < Math.min(3, S.hojas) ? 'on' : '')); $('hojasN').textContent = S.hojas > 3 ? '×' + S.hojas : ''; }
function velo(f) { const v = $('velo'); v.classList.add('on'); setTimeout(() => { try { f(); } finally { v.classList.remove('on'); } }, 260); }
function startRace(st) {
  RQ = (st.preguntas || []).filter((q) => q && q.q && q.ok).slice(0, 10); RF = (st.fuentes || []).filter((f) => f && f.q && f.ok); S.tlim = clamp(+st.tiempo || 15, 8, 40);
  if (player) player.parent && player.parent.remove(player); player = makeChar(pjById(USER.pj).o, sceneR); vestirPista(lugarDe(st));
  S.mode = 'race'; S.q = 0; S.score = 0; S.hits = 0; S.rounds = RQ.length; S.fails = 0; S.calabN = 0; S.falling = -1; S.pSplash = false; S.hojas = 0; S.racha = 0; setScore();
  S.order = st.ordenFijo ? RQ.map((_, i) => i) : shuffle(RQ.map((_, i) => i)); target = null;
  tiles.forEach((t) => { t.fall = -1; t.rise = -1; t.off = false; t.m.position.y = -0.4; t.m.rotation.set(0, 0, 0); t.m.visible = true; });
  $('timer').style.display = ''; $('rchip').innerHTML = `Ronda <span id="rnd">1</span>/${S.rounds}`; aCorrer(true); toast('Esquiva y recoge las hojas', '#1D4ED8', 1600);
}
function aCorrer(primera) { S.phase = 'run'; S.pt = S.t; RUN.lane = 1; RUN.trop = -9; posP.set(0, 0, 0.6); target = null; faceCam = false; sembrarPista(); pintarHojas(); $('timer').style.visibility = 'hidden'; if ($('rnd')) $('rnd').textContent = S.q + 1; showPanel(['hud', 'runUI']); $('runAyuda').hidden = !(primera && S.q === 0); if (player) player.rotation.set(0, Math.PI, 0); const [p, l] = camCorrer(); camP.set(...p); camL.set(...l); }
function camCorrer() { const v = cam.aspect < 1; cam.fov = v ? 62 : 52; cam.updateProjectionMatrix(); return [[posP.x * 0.55, v ? 7.2 : 5.6, posP.z + (v ? 11.5 : 9.5)], [posP.x * 0.35, 0.6, posP.z - 9]]; }
function askQuestion() {
  const Q = RQ[S.order[S.q]]; const opts = shuffle([Q.ok, ...(Q.bad || []).filter(Boolean)].slice(0, 4)); S.cur = { Q, opts, okIdx: opts.indexOf(Q.ok), fuera: -1 };
  $('qtag').textContent = Q.tag || ''; $('qtag').hidden = !Q.tag; $('qtext').textContent = Q.q; if ($('rnd')) $('rnd').textContent = S.q + 1;
  const box = $('opts'); box.innerHTML = '';
  opts.forEach((o, i) => { const c = COLORES[i]; const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.style.setProperty('--c', c.css); b.innerHTML = `<span class="sw" style="background:${c.css}">${SHAPE_SVG[c.shape]}</span><span class="ot"></span>`; b.querySelector('.ot').textContent = o; b.onclick = () => choose(i); box.appendChild(b); });
  tiles.forEach((t, k) => { t.off = k >= opts.length; });
  S.choice = -1; S.timer = S.tlim; S.lastTick = S.tlim; const l = $('lock'); l.hidden = false; l.textContent = `Estoy listo (${S.tlim} s para saltar)`; l.classList.add('listo'); $('qleer').hidden = false; $('qpista').hidden = true; $('timer').style.visibility = 'hidden'; showPanel(['hud', 'qcard']); S.phase = 'leer'; S.pt = S.t; S.leeT = S.t; box.classList.add('leyendo');
}
function empezarTiempo() { if (S.phase !== 'leer') return; S.phase = 'ask'; S.askT = S.t; S.lectura = S.t - S.leeT; const l = $('lock'); l.hidden = true; l.classList.remove('listo'); $('opts').classList.remove('leyendo'); $('qleer').hidden = true; $('timer').style.visibility = ''; sfx.tap(); pistaBtn(); }
function pistaBtn() { const b = $('qpista'); const vivas = S.cur.opts.length - (S.cur.fuera >= 0 ? 1 : 0); b.hidden = !(S.hojas >= 3 && S.cur.fuera < 0 && vivas > 2); }
$('qpista').onclick = () => { if (S.phase !== 'ask' || S.hojas < 3 || S.cur.fuera >= 0) return; const cand = S.cur.opts.map((_, i) => i).filter((i) => i !== S.cur.okIdx && i !== S.choice); if (!cand.length) return; const k = cand[Math.floor(Math.random() * cand.length)]; S.cur.fuera = k; S.hojas -= 3; const b = document.querySelectorAll('#opts .opt')[k]; b.disabled = true; b.classList.add('dim'); tiles[k].fall = S.t + 0.3; sfx.pop(2); $('qpista').hidden = true; };
function choose(i) { if (S.phase === 'leer') { empezarTiempo(); } if (S.phase !== 'ask' || S.cur.fuera === i) return; S.choice = i; sfx.tap(); document.querySelectorAll('#opts .opt').forEach((b, k) => b.classList.toggle('picked', k === i)); target = spotFor(i); faceCam = false; const l = $('lock'); l.hidden = false; l.textContent = '¡Listo!' + (PTS.rapidez ? ' (más puntos por rapidez)' : ''); }
$('lock').onclick = () => { if (S.phase === 'leer') { empezarTiempo(); return; } if (S.phase === 'ask' && S.choice >= 0) reveal(); };
function reveal() {
  S.phase = 'reveal'; S.pt = S.t; const okI = S.cur.okIdx; const right = S.choice === okI; const used = S.t - S.askT;
  document.querySelectorAll('#opts .opt').forEach((b, k) => { b.classList.toggle('dim', k !== okI); b.classList.toggle('good', k === okI); b.disabled = true; });
  $('lock').hidden = true; $('qpista').hidden = true; if (S.cur.Q.ex) $('opts').append(el('div', 'qex', S.cur.Q.ex));
  tiles.forEach((t, k) => { if (k !== okI && !t.off) t.fall = S.t + 0.6; });
  let g = 0;
  if (right) { const bonus = Math.round(clamp(S.timer, 0, S.tlim) * PTS.rapidez); S.racha++; const ra = S.racha % 3 === 0 ? PTS.rachaCarrera : 0; g = PTS.acierto + bonus + ra; S.score += g; S.hits++; setScore(); sfx.ok(); toast(ra ? `¡Racha de ${S.racha}! +${g}` : bonus ? `+${g}  (${PTS.acierto} acierto · ${bonus} rapidez)` : `¡Bien! +${g}`, '#16803C', 2000); confT0 = S.t; }
  else { S.racha = 0; sfx.bad(); toast(S.choice < 0 ? '¡Se acabó el tiempo!' : 'Esa no era…', '#E11D48', 1400); }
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
  const F = RF[(S.calabN - 1) % RF.length]; const opts = shuffle([F.ok, ...(F.bad || []).filter(Boolean)]); S.calab = { F, opts, paso: 0 };
  $('csrcBox').hidden = false; $('csrc').textContent = F.src || 'Fuente'; const vistas = PROG.arch = PROG.arch || {}; const nueva = !!F.autor && !vistas[F.src]; S.calab.nueva = nueva;
  const fr = $('cfrag'); const texto = String(F.fragmento || '').trim();
  const leer = () => { S.calab.paso = 2; $('cSub').textContent = nueva ? 'Paso 2 de 3 · ¿Qué dice?' : 'Lee la fuente, responde y vuelves a la carrera.'; if (texto) { fr.textContent = '«' + texto + '»'; fr.classList.add('real'); } else { fr.textContent = F.autor || '[Fragmento transcrito del documento: lo agrega la docente]'; fr.classList.toggle('real', !!F.autor); }
    $('cq').textContent = F.q; $('cq').hidden = false; box.innerHTML = ''; opts.forEach((o) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'copt'; b.textContent = o; b.onclick = () => answerCalab(o, b); box.appendChild(b); }); S.phase = 'calab'; };
  $('timer').style.visibility = 'hidden'; showPanel(['hud', 'calab']); S.phase = 'calab';
  if (nueva) { S.calab.paso = 1; $('cSub').textContent = 'Paso 1 de 3 · ¿Quién lo escribió y cuándo?'; fr.textContent = F.autor; fr.classList.add('real'); $('cq').hidden = true; const b = document.createElement('button'); b.type = 'button'; b.className = 'copt ancho'; b.textContent = 'Leer lo que dice ›'; b.onclick = () => { sfx.tap(); leer(); }; box.appendChild(b); } else leer();
}
function answerCalab(o, btn) {
  if (S.phase !== 'calab') return; const right = o === S.calab.F.ok; S.phase = 'calabDone';
  document.querySelectorAll('#copts .copt').forEach((b) => { b.disabled = true; if (b.textContent === S.calab.F.ok) b.classList.add('good'); });
  if (right) { S.score += PTS.calabozo; setScore(); sfx.ok(); $('cmsg').textContent = `¡Correcto! +${PTS.calabozo}.`; }
  else { sfx.bad(); btn.classList.add('bad'); $('cmsg').textContent = `La respuesta era: ${S.calab.F.ok}.`; }
  if (S.cur && S.cur.Q.ex) $('cmsg').textContent += ` Sobre la ronda: ${S.cur.Q.ex}`;
  reg.add('calabozo', { estacion: ACTIVE.id, pregunta: S.calab.F.q, respuesta: o, correcta: S.calab.F.ok, acierto: right ? 1 : 0, puntos: right ? PTS.calabozo : 0, detalle: S.calab.F.src || '' });
  const c = S.calab; if (c.nueva) { (PROG.arch = PROG.arch || {})[c.F.src] = 1; guardarProg(); $('cSub').textContent = 'Paso 3 de 3 · ¿Qué no dice?'; }
  if (c.nueva && c.F.limite) { const d = el('div', 'climite'); d.append(el('b', '', 'Ojo con lo que NO dice: '), document.createTextNode(c.F.limite)); $('copts').append(d); }
  const v = document.createElement('button'); v.type = 'button'; v.className = 'copt ancho'; v.textContent = 'Volver a la carrera ›'; v.onclick = () => { sfx.tap(); volverCarrera(); }; $('copts').append(v);
}
function volverCarrera() { if (S.mode !== 'race' || S.phase === 'fundido') return; nextAfterRound(); }
function nextAfterRound() {
  S.phase = 'fundido'; velo(() => { if (S.mode !== 'race') return; tiles.forEach((t) => { t.fall = -1; t.rise = -1; t.splashed = false; }); S.falling = -1; S.pSplash = false; posP.y = 0; if (player) { player.visible = true; player.rotation.x = 0; }
    S.q++; if (S.q >= S.rounds) { S.phase = 'done'; showPanel(['hud']); finCarrera(); return; } aCorrer(false); });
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
  if (S.phase === 'run') {
    const freno = t - RUN.trop < 0.7; posP.z -= RUN.v * (freno ? 0.3 : 1) * dt; posP.x = lerp(posP.x, CARRIL[RUN.lane], 1 - Math.exp(-11 * dt));
    RUN.objs.forEach((o) => { if (o.t === 'h') { o.g.children[0].rotation.y = t * 2.6 + o.z; o.g.children[0].position.y = 1.35 + Math.sin(t * 3 + o.z) * 0.12; } if (!o.g.visible || o.ok || Math.abs(o.z - posP.z) > 0.9 || Math.abs(o.g.position.x - posP.x) > 1.35) return; o.ok = true;
      if (o.t === 'h') { o.g.visible = false; S.hojas++; sfx.pop(S.hojas); pintarHojas(); if (S.hojas === 3) toast('¡3 hojas! Ya puedes pedir una pista', '#B45309', 1500); } else { RUN.trop = t; o.cae = t; sfx.bad(); } });
    RUN.objs.forEach((o) => { if (o.cae) { const d = t - o.cae; o.g.position.y = Math.max(-14, 3 * d - 9 * d * d); o.g.rotation.x -= dt * 6; } });
    if (posP.z <= STANDBY[1]) { posP.z = STANDBY[1]; target = STANDBY.slice(); askQuestion(); }
  }
  if (S.phase === 'ask') { S.timer = S.tlim - (t - S.askT); const tl = Math.ceil(S.timer); $('timer').textContent = clamp(tl, 0, S.tlim); $('timer').classList.toggle('hot', S.timer <= 5); if (tl < S.lastTick && tl >= 0) { S.lastTick = tl; if (tl <= 5) sfx.tick(); } if (S.timer <= 0) reveal(); }
  if (S.phase === 'reveal') {
    const d = t - S.pt;
    if (!S.wasRight && S.choice >= 0 && d > 0.6 && S.falling < 0) { S.falling = t; }
    if (S.wasRight && d > (S.cur.Q.ex ? 2.4 + Math.min(4, S.cur.Q.ex.length / 35) : 2.4)) nextAfterRound();
    if (!S.wasRight && S.choice < 0 && d > 1.8) openCalab();
    if (S.falling > 0) { const fd = t - S.falling; posP.y = -10 * fd * fd; if (posP.y < -11.5 && !S.pSplash) { S.pSplash = true; sfx.splash(); splR[4].userData.t0 = t; splR[4].position.set(posP.x, -11.9, posP.z); } if (fd > 1.9) { S.falling = -1; S.pSplash = false; openCalab(); } }
  }
  let moving = S.phase === 'run'; if (moving) player.rotation.y = lerp(player.rotation.y, Math.PI - (CARRIL[RUN.lane] - posP.x) * 0.22, 1 - Math.exp(-12 * dt));
  if (target && S.falling < 0 && S.phase !== 'run' && S.phase !== 'fundido') { const dx = target[0] - posP.x, dz = target[1] - posP.z, dist = Math.hypot(dx, dz); const sp = 8; if (dist > 0.05) { const st = Math.min(dist, sp * dt); posP.x += dx / dist * st; posP.z += dz / dist * st; player.rotation.y = Math.atan2(dx, dz); moving = true; } else { posP.x = target[0]; posP.z = target[1]; } }
  let by = 0;
  if (S.falling > 0) { poseFlail(player, t); player.rotation.x = 0.3; }
  else if (S.phase === 'run' && t - RUN.trop < 0.7) { poseFlail(player, t); by = 0.5 * Math.sin((t - RUN.trop) / 0.7 * Math.PI); }
  else if (moving) by = poseRun(player, t);
  else if (S.phase === 'reveal' && S.wasRight) by = poseCheer(player, t);
  else { by = poseIdle(player, t); player.rotation.y = lerp(player.rotation.y, 0, 1 - Math.exp(-6 * dt)); player.rotation.x = 0; }
  if (S.falling < 0 && S.phase !== 'fundido') posP.y = 0;
  player.position.set(posP.x, posP.y + by, posP.z);
  let cp, cl;
  if (S.phase === 'run') { [cp, cl] = camCorrer(); smoothCam(cp, cl, dt, 9); return; }
  if (S.phase === 'fundido') return;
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
  vestirPuente(lugarDe(st)); $('bPista').hidden = true; HUECO.t = -9;
  $('slots').style.setProperty('--n', n); $('nSlots').textContent = n; $('bTitle').textContent = st.titulo || 'Puente del tiempo';
  showPanel(['hud', 'bridgeUI']); $('timer').style.display = 'none'; $('rchip').textContent = 'Puente'; drawBridgeUI(); const [pp, pl] = camPuente(); camP.set(...pp); camL.set(...pl);
  toast(st.titulo || 'Puente del tiempo', '#16803C', 1800);
}
let decoPk = '', decoPg = null;
function vestirPuente(L) { if (!L || decoPk === L.n) return; decoPk = L.n; BASE_P.forEach((o) => { o.visible = false; }); if (decoPg) sceneP.remove(decoPg); decoPg = new THREE.Group(); sceneP.add(decoPg); sceneP.background = cieloDe(L); sceneP.fog = new THREE.Fog(new THREE.Color(L.niebla), 34, 110); AGUA_P.material.color.set(L.mar); AGUA_P.scale.set(3, 1, 4);
  const rnd = azar(77), c = L.suelo.map((k) => new THREE.Color(k)), t = new THREE.Color(), roc = new THREE.Color('#9a8c72'); const alt = (x, z) => { const u = Math.abs(x) - 8.2; return ss(0, 1, u / 1.2) * 0.12 + ss(3, 22, u) * (1 + 7 * fbm(x * 0.08 + 3, z * 0.08)) * ss(3, -9, z); };
  for (const sx of [-1, 1]) { const nx = 22, nz = 40, P = [], C = [], I = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, x = sx * (8.1 + (i > 1 ? 1.2 + u * u * 60 : i * 0.35)), z = 16 - j * 2.2; const y = i === 0 ? -4 : alt(x, z); P.push(x, y, z); const r = fbm(x * 0.2, z * 0.2); t.copy(c[0]).lerp(c[1], ss(0.25, 0.6, r)).lerp(c[2], ss(0.5, 0.85, r)); if (i < 2) t.copy(roc); C.push(t.r, t.g, t.b); if (i && j) { const a = (j - 1) * (nx + 1) + i - 1, b = a + 1, d = a + nx + 1, e = d + 1; I.push(...(sx > 0 ? [a, d, b, b, d, e] : [a, b, d, b, e, d])); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })); m.receiveShadow = true; decoPg.add(m); }
  const S_ = { arbol: [], palma: [], bohio: [], roca: [], mata: [] }; for (let k = 0; k < 90; k++) { const sx = rnd() < 0.5 ? -1 : 1, x = sx * (11 + rnd() * 26), z = -4 - rnd() * 50; const r = rnd(), k2 = r < 0.35 ? 'mata' : r < 0.45 ? 'roca' : r < 0.5 ? 'bohio' : L.palma ? 'palma' : 'arbol'; S_[k2].push([x, alt(x, z) - 0.05, z, 0.8 + rnd() * 0.7, rnd() * 6, 0.85 + rnd() * 0.25]); } for (const k in S_) sembrar(decoPg, k, S_[k]);
  const pts = [], ix = []; for (let i = 0; i <= 40; i++) { pts.push(-120 + i * 6, -6, -74, -120 + i * 6, 8 + 20 * fbm(i * 0.24, 2), -74); if (i) { const a = i * 2 - 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); gm.setIndex(ix); decoPg.add(new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ color: mezcla(L.niebla, L.monte, 0.45), side: THREE.DoubleSide, fog: false }))); }
// En vertical la cámara se aleja hasta que caben el puente y el personaje; al cruzar, lo sigue de cerca.
function camPuente() { const v = cam.aspect < 1; if (['walk', 'fall', 'won', 'respawnB'].includes(S.phase)) { cam.fov = v ? 56 : 46; cam.updateProjectionMatrix(); const x = clamp(player ? player.position.x : 0, -9, 9.6); return [[x * 0.92 - 1.2, 6.4, v ? 13.5 : 12], [x + 0.8, 0.2, -0.6]]; }
  cam.fov = v ? 50 : 46; cam.updateProjectionMatrix(); const tan = Math.tan(cam.fov * Math.PI / 360), W = window.innerWidth; const an = v ? 1 : clamp(1 - Math.abs(S.ox || 0) * 2 / W, 0.5, 1); const d = Math.max(22.6 / (2 * tan * cam.aspect * an), 9 / (2 * tan * clamp(HUECO.alto / window.innerHeight, 0.25, 1))); return [[-0.7, d * 0.56, d * 0.83], [-0.7, 0.2, -0.4]]; }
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
$('cross').onclick = () => { if (S.phase !== 'build' || S.slots.includes(-1)) return; S.phase = 'walk'; S.walkX = -9.6; S.nextSlot = 0; S.allOk = S.slots.every((pi, k) => pi === k); drawBridgeUI(); showPanel(['hud']); sfx.tap(); };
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
        const p = planks[pi]; p.lastX = SLOTX[k]; p.slot = -1; p.fallT = t; S.slots[k] = -1; S.phase = 'fall'; S.pt = t; S.fails++; S.malo = pi; sfx.bad();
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
  if (S.phase === 'respawnB') { const d = t - S.pt; c.position.set(-9.6, d < 0.6 ? 8 - 8 * (d / 0.6) ** 2 : 0.24, 0); if (d < 0.6) poseFlail(c, t); else poseIdle(c, t); if (d > 0.9) { S.phase = 'build'; const bp = $('bPista'), h = HECHOS[S.malo]; bp.hidden = !(h && h.pista); if (h && h.pista) { bp.innerHTML = ''; bp.append(el('b', '', 'Pista: '), document.createTextNode(h.pista)); } showPanel(['hud', 'bridgeUI']); drawBridgeUI(); HUECO.t = -9; toast('Reacomoda las tablas y vuelve a cruzar', '#1D4ED8', 1800); } }
  if (S.phase === 'won') { c.position.set(9.9, 0.24 + poseCheer(c, t), 0); c.rotation.set(0, -0.3, 0); if (t - S.pt > 2.6 && !S.finalShown) { S.finalShown = true; terminarEstacion(ACTIVE, { puntos: S.score, estrellas: S.fails === 0 ? 3 : S.fails === 1 ? 2 : 1, msg: S.fails ? `Cruzaste con ${S.fails} ${S.fails === 1 ? 'caída' : 'caídas'}` : '¡Cruce perfecto!' }); } }
  const [pp, pl] = camPuente(); smoothCam(pp, pl, dt, S.phase === 'build' ? 3 : 4);
}

// ================== ruta en 3D ==================
function updateRuta(dt) {
  const t = S.t; plats.forEach((p, i) => { if (DIORAMA) { if (p.pr && i === CUR) p.pr.position.y = 0.42 + Math.abs(Math.sin(t * 2)) * 0.06; } else p.g.position.y = Math.sin(t * 1.2 + i) * 0.12; if (p.flag.visible) p.flag.rotation.y = Math.sin(t * 2 + i) * 0.3; });
  if (player && player.parent === sceneM) {
    const [tx, tz] = RPOS[CUR] || [0, 0]; const base = DIORAMA ? 0.42 : (plats[CUR] ? plats[CUR].g.position.y : 0);
    if (S.hop) { const u = clamp((t - S.hop.t0) / S.hop.dur, 0, 1); const e = ss(0, 1, u); player.position.set(lerp(S.hop.from[0], S.hop.to[0], e), base + 4 * 2.2 * u * (1 - u), lerp(S.hop.from[1], S.hop.to[1], e)); player.rotation.y = Math.atan2(S.hop.to[0] - S.hop.from[0], S.hop.to[1] - S.hop.from[1]); poseFlail(player, t * 0.4); if (u >= 1) S.hop = null; }
    else { player.position.set(tx, base + poseWave(player, t), tz); player.rotation.y = lerp(player.rotation.y, 0, 1 - Math.exp(-5 * dt)); }
  }
  const [p, l] = camRuta(); smoothCam(p, l, dt, 2.2); if (DIORAMA && plats.length) updateDiorama(dt);
}
