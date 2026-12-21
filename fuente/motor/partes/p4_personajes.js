function mesh(geo, c, parent, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, typeof c === 'number' ? toon(c) : c); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
function lights(sc, sky = 0x8FD0FF, size = 35) {
  sc.background = new THREE.Color(sky); sc.add(new THREE.HemisphereLight(0xdff2ff, 0x8a6a4a, 1.6));
  const s = new THREE.DirectionalLight(0xffffff, 2.3); s.position.set(18, 30, 10); s.castShadow = true; s.shadow.mapSize.set(1024, 1024);
  Object.assign(s.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 120 }); s.target.position.set(0, 0, -25); sc.add(s, s.target);
}

function makeChar(o, parent) {
  const g = new THREE.Group(); const skin = toon(o.skin); const legs = [], arms = [];
  for (const sx of [-1, 1]) { const p = new THREE.Group(); p.position.set(sx * 0.22, 0.66, 0); mesh(new THREE.CapsuleGeometry(0.16, 0.28, 6, 10), o.pants, p, 0, -0.3, 0); mesh(new THREE.SphereGeometry(0.19, 12, 10), 0x2B1B10, p, 0, -0.58, 0.06).scale.set(1, 0.7, 1.35); g.add(p); legs.push(p); }
  mesh(new THREE.CapsuleGeometry(0.47, 0.38, 8, 18), o.shirt, g, 0, 1.12, 0);
  for (const sx of [-1, 1]) { const a = new THREE.Group(); a.position.set(sx * 0.55, 1.42, 0); mesh(new THREE.CapsuleGeometry(0.13, 0.36, 6, 10), o.shirt, a, 0, -0.3, 0); mesh(new THREE.SphereGeometry(0.15, 12, 10), skin, a, 0, -0.6, 0); a.rotation.z = sx * 0.2; g.add(a); arms.push(a); }
  const head = new THREE.Group(); head.position.set(0, 2.25, 0); g.add(head);
  mesh(new THREE.SphereGeometry(0.86, 32, 24), skin, head);
  for (const sx of [-1, 1]) { mesh(new THREE.SphereGeometry(0.12, 14, 12), 0x111536, head, sx * 0.3, 0.02, 0.79).scale.set(1, 1.35, 0.6); mesh(new THREE.SphereGeometry(0.04, 8, 6), 0xffffff, head, sx * 0.3 + 0.04, 0.09, 0.86); mesh(new THREE.SphereGeometry(0.13, 12, 10), 0xF29C9C, head, sx * 0.5, -0.2, 0.66).scale.set(1, 0.6, 0.4); }
  const mo = mesh(new THREE.TorusGeometry(0.11, 0.03, 6, 12, Math.PI), 0x111536, head, 0, -0.25, 0.83); mo.rotation.z = Math.PI;
  const hair = mesh(new THREE.SphereGeometry(0.9, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), o.hair, head, 0, 0.02, -0.06); hair.rotation.x = -0.42;
  if (o.bun) mesh(new THREE.SphereGeometry(0.32, 14, 12), o.hair, head, 0, 0.42, -0.78);
  if (o.hat === 'llanero') { mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.07, 28), (o.hatColor ?? 0x8B5E34), head, 0, 0.62, 0); mesh(new THREE.CylinderGeometry(0.55, 0.66, 0.5, 24), (o.hatColor ?? 0x8B5E34), head, 0, 0.88, 0); mesh(new THREE.CylinderGeometry(0.665, 0.665, 0.12, 24), 0x111536, head, 0, 0.7, 0); }
  if (o.hat === 'shako') { mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.75, 24), (o.hatColor ?? 0x111536), head, 0, 1.0, 0); mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.06, 24, 1, false, -Math.PI / 2, Math.PI), 0x111536, head, 0, 0.64, 0.06); mesh(new THREE.SphereGeometry(0.18, 12, 10), 0xE11D48, head, 0, 1.48, 0.3); mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16), 0xFFC83D, head, 0, 1.0, 0.55).rotation.x = Math.PI / 2; }
  if (o.hat === 'straw') { mesh(new THREE.CylinderGeometry(1.25, 1.3, 0.06, 28), (o.hatColor ?? 0xE8D29A), head, 0, 0.6, 0); mesh(new THREE.SphereGeometry(0.62, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), (o.hatColor ?? 0xE8D29A), head, 0, 0.6, 0); mesh(new THREE.CylinderGeometry(0.625, 0.625, 0.1, 24), 0xC2410C, head, 0, 0.66, 0); }
  if (o.hat === 'top') { mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.06, 26), (o.hatColor ?? 0x3B2416), head, 0, 0.66, 0); mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.95, 24), (o.hatColor ?? 0x3B2416), head, 0, 1.15, 0); mesh(new THREE.CylinderGeometry(0.505, 0.505, 0.14, 24), 0xB91C1C, head, 0, 0.78, 0); }
  if (o.hat === 'scarf') { const s = mesh(new THREE.SphereGeometry(0.93, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.45), (o.hatColor ?? 0xF97316), head, 0, 0.08, -0.05); s.rotation.x = -0.3; mesh(new THREE.SphereGeometry(0.22, 12, 10), (o.hatColor ?? 0xF97316), head, 0, 0.95, -0.1); }
  if (o.hat === 'cap') { mesh(new THREE.SphereGeometry(0.88, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.32), (o.hatColor ?? 0x6B7280), head, 0, 0.12, 0); mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 20, 1, false, -Math.PI / 2, Math.PI), (o.hatColor ?? 0x4B5563), head, 0, 0.6, 0.55).scale.set(1.2, 1, 1); }
  if (o.ruana) { mesh(new THREE.CylinderGeometry(0.42, 0.82, 0.72, 20), o.ruana, g, 0, 1.27, 0); mesh(new THREE.TorusGeometry(0.64, 0.04, 6, 24), 0xFFC83D, g, 0, 1.05, 0).rotation.x = Math.PI / 2; }
  if (o.belts) { mesh(new THREE.BoxGeometry(0.12, 1.05, 0.06), 0xffffff, g, 0, 1.15, 0.47).rotation.z = 0.6; mesh(new THREE.BoxGeometry(0.12, 1.05, 0.06), 0xffffff, g, 0, 1.15, 0.475).rotation.z = -0.6; }
  if (o.bow) mesh(new THREE.BoxGeometry(0.34, 0.14, 0.08), 0xB91C1C, g, 0, 1.5, 0.42);
  if (o.apron) mesh(new THREE.BoxGeometry(0.66, 0.7, 0.06), 0xF5F5F4, g, 0, 0.95, 0.47);
  if (o.lance) { const L = new THREE.Group(); L.position.set(0, -0.6, 0.08); mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.4, 8), 0x6B4F2A, L, 0, 0.9, 0); mesh(new THREE.ConeGeometry(0.1, 0.35, 10), 0xD1D5DB, L, 0, 2.75, 0); mesh(new THREE.BoxGeometry(0.03, 0.32, 0.5), 0xE11D48, L, 0, 2.35, -0.26); arms[1].add(L); }
  if (o.basket) { const B = new THREE.Group(); B.position.set(0, -0.72, 0.1); mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.32, 16), 0xC08A4E, B); for (const [c, x] of [[0xE11D48, -0.1], [0xFFC83D, 0.08], [0x22A35A, 0]]) mesh(new THREE.SphereGeometry(0.11, 10, 8), c, B, x, 0.2, 0.05); arms[0].add(B); }
  if (o.fish) { const F = new THREE.Group(); F.position.set(0, -0.75, 0.1); mesh(new THREE.SphereGeometry(0.2, 12, 10), 0x60A5FA, F).scale.set(1.6, 0.8, 0.5); arms[0].add(F); }
  if (o.flag) { const Fl = new THREE.Group(); Fl.position.set(0, -0.62, 0.08); mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 8), 0x6B4F2A, Fl, 0, 0.6, 0); mesh(new THREE.BoxGeometry(0.03, 0.55, 0.85), o.flag, Fl, 0, 1.45, -0.43); arms[1].add(Fl); }
  if (o.book) { const Bk = new THREE.Group(); Bk.position.set(0, -0.7, 0.16); mesh(new THREE.BoxGeometry(0.34, 0.44, 0.1), o.book, Bk); mesh(new THREE.BoxGeometry(0.3, 0.4, 0.11), 0xF8FAFC, Bk, 0.03, 0, 0); arms[0].add(Bk); }
  extrasPJ(o, g, head, arms);
  g.userData = { legs, arms, head }; parent.add(g); return g;
}
function poseRun(c, t) { const ph = t * 11, s = Math.sin(ph); const { legs, arms, head } = c.userData; legs[0].rotation.x = s * 0.95; legs[1].rotation.x = -s * 0.95; arms[0].rotation.set(-s, 0, -0.3); arms[1].rotation.set(s, 0, 0.3); head.rotation.set(0.08, 0, s * 0.05); return Math.abs(Math.cos(ph)) * 0.25; }
function poseIdle(c, t) { const { legs, arms, head } = c.userData; const s = Math.sin(t * 3); legs[0].rotation.x = legs[1].rotation.x = 0; arms[0].rotation.set(0, 0, -0.2 - 0.06 * s); arms[1].rotation.set(0, 0, 0.2 + 0.06 * s); head.rotation.set(0, 0, 0.04 * s); return 0.04 * (1 + s); }
function poseCheer(c, t) { const { legs, arms, head } = c.userData; const ph = t * 7; legs[0].rotation.x = 0.35 * Math.sin(ph); legs[1].rotation.x = -0.35 * Math.sin(ph); arms[0].rotation.set(0, 0, -2.6 - 0.3 * Math.sin(ph)); arms[1].rotation.set(0, 0, 2.6 + 0.3 * Math.sin(ph)); head.rotation.set(0, 0, 0.08 * Math.sin(ph)); return Math.abs(Math.sin(ph * 0.5)) * 1.3; }
function poseFlail(c, t) { const { legs, arms } = c.userData; const ph = t * 16; legs[0].rotation.x = Math.sin(ph) * 1.1; legs[1].rotation.x = -Math.sin(ph) * 1.1; arms[0].rotation.set(0, 0, -2.3 + Math.sin(ph) * 0.6); arms[1].rotation.set(0, 0, 2.3 - Math.sin(ph) * 0.6); }
function poseWave(c, t) { const { legs, arms, head } = c.userData; const s = Math.sin(t * 9); legs[0].rotation.x = legs[1].rotation.x = 0; arms[0].rotation.set(0, 0, -0.2); arms[1].rotation.set(0, 0, 2.5 + 0.4 * s); head.rotation.set(0, 0, 0.06 * s); return 0.04; }

function makeSplash(sc) { const g = new THREE.Group(); const ring = new THREE.Mesh(new THREE.RingGeometry(0.6, 1.0, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; g.add(ring); const drops = []; for (let k = 0; k < 14; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); g.add(d); drops.push({ d, a: Math.random() * 6.28, v: 3 + Math.random() * 4, u: 6 + Math.random() * 5 }); } g.userData = { ring, drops, t0: -99 }; g.visible = false; sc.add(g); return g; }
function updSplash(s, now) { const d = now - s.userData.t0; if (d < 0 || d > 1.6) { s.visible = false; return; } s.visible = true; const r = 1 + d * 5; s.userData.ring.scale.set(r, r, r); s.userData.ring.material.opacity = 1 - d / 1.6; s.userData.drops.forEach((o) => { o.d.position.set(Math.cos(o.a) * o.v * d, Math.max(0, o.u * d - 10 * d * d), Math.sin(o.a) * o.v * d); o.d.visible = o.u * d - 10 * d * d > -0.2; }); }
