// ================== museo de la independencia + realidad aumentada ==================
const SITIOS = [
  { id: 'florero', nombre: 'Casa del Florero', lugar: 'Santafé (hoy Bogotá)', fecha: '20 de julio de 1810',
    glb: 'florero', nota: 'El florero está más grande que en la realidad para que lo veas bien.', texto: ['En la esquina de la plaza mayor de Santafé quedaba la tienda del comerciante español José González Llorente. El 20 de julio de 1810 un grupo de criollos fue a pedirle prestado un florero para adornar una cena en honor del comisionado regio Antonio Villavicencio.',
      'La negativa de Llorente fue el pretexto para un tumulto en la plaza. Esa misma noche se formó una Junta de Gobierno y se firmó un acta que todavía reconocía al rey Fernando VII.',
      'Hoy la casa es el Museo de la Independencia – Casa del Florero, en la Plaza de Bolívar de Bogotá.'],
    piensa: '¿Fue el florero la causa de la independencia o solo la chispa? ¿Qué causas venían de antes?' },
  { id: 'sanfelipe', nombre: 'Castillo de San Felipe', lugar: 'Cartagena de Indias', fecha: '1815',
    glb: 'sanfelipe', texto: ['Los españoles levantaron el castillo de San Felipe de Barajas para defender a Cartagena de los ataques por tierra.',
      'Cartagena declaró su independencia absoluta el 11 de noviembre de 1811. En 1815 el ejército de Pablo Morillo sitió la ciudad durante más de tres meses; el hambre y las enfermedades causaron muchas muertes y la ciudad cayó en diciembre.',
      'Por esa resistencia, Cartagena es conocida como la Ciudad Heroica.'],
    piensa: '¿Por qué Morillo empezó la Reconquista por Cartagena y no por Santafé?' },
  { id: 'vargas', nombre: 'Pantano de Vargas', lugar: 'Cerca de Paipa (Boyacá)', fecha: '25 de julio de 1819',
    glb: 'vargas', texto: ['Después de cruzar los Llanos y el páramo de Pisba, el ejército patriota dirigido por Simón Bolívar se enfrentó al ejército realista de José María Barreiro.',
      'Cuando la batalla parecía perdida, una carga de lanceros llaneros dirigida por el coronel Juan José Rondón cambió el resultado.',
      'En el lugar hay hoy un gran monumento a los lanceros. Esta vitrina es un diorama de la batalla, no una copia de ese monumento.'],
    piensa: '¿Qué papel tuvieron los llaneros en la Campaña Libertadora?' },
  { id: 'boyaca', nombre: 'Puente de Boyacá', lugar: 'Boyacá', fecha: '7 de agosto de 1819',
    glb: 'boyaca', nota: 'El puente que se visita hoy es una reconstrucción de 1939. Este modelo se parece a ese.', texto: ['Junto a un pequeño puente sobre el río Teatinos, el ejército patriota de Bolívar y Santander derrotó al de Barreiro, que fue tomado prisionero.',
      'La victoria dejó abierto el camino a Santafé, a donde Bolívar entró el 10 de agosto de 1819.',
      'Cada 7 de agosto Colombia conmemora esta batalla.'],
    piensa: 'Si Boyacá abrió el camino a Santafé, ¿por qué la guerra no terminó ese día?' },
  { id: 'quinta', nombre: 'Quinta de San Pedro Alejandrino', lugar: 'Santa Marta', fecha: '17 de diciembre de 1830',
    glb: 'quinta', texto: ['Era una hacienda con trapiche de caña de azúcar en las afueras de Santa Marta.',
      'Allí murió Simón Bolívar el 17 de diciembre de 1830, enfermo y alejado del poder.',
      'Hoy es un museo y un lugar de memoria que los estudiantes samarios pueden visitar.'],
    piensa: 'Santa Marta fue fiel al rey durante casi toda la guerra. ¿Cómo llegó a guardar la memoria de Bolívar?' },
  { id: 'santamarta', glb: 'santamarta', nombre: 'Santa Marta', lugar: 'Puerto del Caribe', fecha: '1810 a 1823', nota: 'Maqueta imaginada a partir del paisaje real: la bahía, El Morro y la Sierra Nevada. Las casas no están en su sitio exacto.',
    texto: ['En 1810 Santa Marta era un puerto pequeño entre el mar y la Sierra Nevada. Formó una junta el 10 de agosto, pero en diciembre volvió a quedar del lado del rey.',
      'En enero de 1813 la tomaron tropas de Cartagena. El 5 de marzo, unos doscientos indígenas dirigidos por el cacique Antonio Núñez, de Mamatoco, la recuperaron para el rey.',
      'Pasó a los patriotas en noviembre de 1820, después de la batalla de Ciénaga. A comienzos de 1823 una rebelión la devolvió por unos días al bando del rey.'],
    piensa: '¿Por qué dos puertos vecinos, Santa Marta y Cartagena, tomaron caminos distintos?' },
];

function fitModel(g, size = 4.6) {
  const b = new THREE.Box3().setFromObject(g); const s = new THREE.Vector3(); b.getSize(s);
  const k = size / Math.max(s.x, s.z, s.y * 1.1); g.scale.setScalar(k);
  const b2 = new THREE.Box3().setFromObject(g); const c = new THREE.Vector3(); b2.getCenter(c);
  g.position.x -= c.x; g.position.z -= c.z; g.position.y -= b2.min.y; const w = new THREE.Group(); w.add(g); return w;
}
function gableRoof(w, d, h, color, parent, x, y, z) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return mesh(g, color, parent, x, y, z); }
function tree(parent, x, z, s = 1, palm = false) { const t = new THREE.Group(); if (palm) { mesh(new THREE.CylinderGeometry(0.08, 0.12, 2.2, 8), 0x8B6B42, t, 0, 1.1, 0); for (let i = 0; i < 6; i++) { const l = mesh(new THREE.ConeGeometry(0.18, 1.3, 4), 0x3E8E57, t, Math.cos(i) * 0.5, 2.2, Math.sin(i) * 0.5); l.rotation.set(Math.sin(i) * 1.2, 0, -Math.cos(i) * 1.2); } } else { mesh(new THREE.CylinderGeometry(0.15, 0.22, 1.3, 8), 0x6B4F2A, t, 0, 0.65, 0); const c = mesh(new THREE.SphereGeometry(1.1, 14, 10), 0x3E8E57, t, 0, 1.8, 0); c.scale.set(1.4, 0.7, 1.4); } t.position.set(x, 0, z); t.scale.setScalar(s); parent.add(t); return t; }
function horse(color, parent, x, z, ry) { const h = new THREE.Group(); const b = mesh(new THREE.CapsuleGeometry(0.42, 1.0, 6, 12), color, h, 0, 1.3, 0); b.rotation.z = Math.PI / 2;
  for (const [lx, lz] of [[0.55, 0.22], [0.55, -0.22], [-0.55, 0.22], [-0.55, -0.22]]) { const l = mesh(new THREE.CylinderGeometry(0.09, 0.08, 1.0, 8), color, h, lx, 0.55, lz); l.rotation.z = lx > 0 ? -0.35 : 0.35; }
  const n = mesh(new THREE.BoxGeometry(0.32, 0.85, 0.3), color, h, 0.85, 1.75, 0); n.rotation.z = -0.6; mesh(new THREE.BoxGeometry(0.62, 0.3, 0.28), color, h, 1.15, 2.08, 0); mesh(new THREE.BoxGeometry(0.5, 0.12, 0.31), 0x2B1B10, h, 0.75, 2.0, 0).rotation.z = -0.6;
  const tl = mesh(new THREE.CylinderGeometry(0.05, 0.12, 0.8, 6), 0x2B1B10, h, -0.95, 1.2, 0); tl.rotation.z = -0.5;
  h.position.set(x, 0, z); h.rotation.y = ry; parent.add(h); return h; }

const BUILD = {
  florero() { const g = new THREE.Group(); mesh(new THREE.BoxGeometry(9, 0.3, 7), 0xBFB6A3, g, 0, 0.15, 0);
    mesh(new THREE.BoxGeometry(5.5, 2.2, 4), 0xF5F1E6, g, -0.6, 1.4, -0.6); mesh(new THREE.BoxGeometry(5.5, 2.0, 4), 0xF5F1E6, g, -0.6, 3.5, -0.6);
    mesh(new THREE.BoxGeometry(5.7, 0.15, 4.2), 0x8B5E34, g, -0.6, 2.5, -0.6);
    const r = gableRoof(4.6, 5.9, 1.2, 0xB4532A, g, -0.6, 4.5, -0.6); r.rotation.y = Math.PI / 2;
    mesh(new THREE.BoxGeometry(5.6, 0.12, 0.9), 0x6B4F2A, g, -0.6, 2.62, 1.85); for (let i = 0; i < 12; i++) mesh(new THREE.BoxGeometry(0.06, 0.7, 0.06), 0x6B4F2A, g, -3.2 + i * 0.47, 3.0, 2.28); mesh(new THREE.BoxGeometry(5.6, 0.08, 0.08), 0x6B4F2A, g, -0.6, 3.35, 2.28);
    for (let i = 0; i < 3; i++) { mesh(new THREE.BoxGeometry(0.8, 1.2, 0.08), 0x1F5132, g, -2.6 + i * 2, 3.6, 1.42); }
    mesh(new THREE.BoxGeometry(1.1, 1.6, 0.08), 0x5B3A1E, g, -0.6, 1.1, 1.42); mesh(new THREE.BoxGeometry(0.9, 1.0, 0.08), 0x1F5132, g, -2.6, 1.4, 1.42); mesh(new THREE.BoxGeometry(0.9, 1.0, 0.08), 0x1F5132, g, 1.4, 1.4, 1.42);
    const pts = [[0, 0], [0.35, 0], [0.5, 0.35], [0.42, 0.9], [0.25, 1.2], [0.32, 1.45], [0, 1.45]].map(([a, b]) => new THREE.Vector2(a, b));
    const v = mesh(new THREE.LatheGeometry(pts, 24), 0x2F6BFF, g, 3.3, 0.3, 1.8); v.scale.setScalar(1.3); mesh(new THREE.TorusGeometry(0.62, 0.06, 6, 24), 0xffffff, g, 3.3, 1.05, 1.8).rotation.x = Math.PI / 2;
    for (const [c, dx, dz] of [[0xE11D48, 0, 0], [0xFFC83D, 0.25, 0.1], [0xF97316, -0.2, 0.15], [0xE11D48, 0.1, -0.25]]) { mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 5), 0x3E8E57, g, 3.3 + dx, 2.4, 1.8 + dz); mesh(new THREE.SphereGeometry(0.2, 10, 8), c, g, 3.3 + dx, 2.85, 1.8 + dz); }
    return fitModel(g); },
  sanfelipe() { const g = new THREE.Group(); const hill = mesh(new THREE.CylinderGeometry(4.6, 5.6, 1.2, 24), 0x6FB35A, g, 0, 0.6, 0);
    const stone = 0xC9B28A; [[7, 1.2, 5.6, 1.8], [5.2, 1.1, 4.2, 2.95], [3.4, 1.0, 2.8, 4.0]].forEach(([w, h, d, y]) => { mesh(new THREE.BoxGeometry(w, h, d), stone, g, 0, y, 0); const n = Math.round(w / 0.6); for (let i = 0; i < n; i++) { const x = -w / 2 + 0.3 + i * (w - 0.6) / (n - 1); mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), 0xB39B72, g, x, y + h / 2 + 0.15, d / 2 - 0.15); mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), 0xB39B72, g, x, y + h / 2 + 0.15, -d / 2 + 0.15); } });
    for (const [x, z] of [[-3.3, 2.6], [3.3, 2.6], [-3.3, -2.6], [3.3, -2.6]]) { mesh(new THREE.CylinderGeometry(0.45, 0.5, 1.6, 10), stone, g, x, 2.0, z); mesh(new THREE.ConeGeometry(0.55, 0.6, 10), 0xA8875A, g, x, 3.1, z); }
    for (let i = 0; i < 3; i++) { const c = mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.9, 10), 0x333333, g, -1.2 + i * 1.2, 2.6, 2.3); c.rotation.x = Math.PI / 2; }
    mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 6), 0x111536, g, 0, 5.2, 0); mesh(new THREE.BoxGeometry(0.7, 0.42, 0.03), 0xFFC83D, g, 0.36, 5.65, 0);
    mesh(new THREE.BoxGeometry(1.2, 0.08, 3), 0xD8C59E, g, 0, 1.25, 3.6).rotation.x = 0.35; return fitModel(g); },
  vargas() { const g = new THREE.Group(); mesh(new THREE.BoxGeometry(9, 0.4, 6.5), 0x7FB069, g, 0, 0.2, 0);
    for (const [x, z, r] of [[-2.5, 1.5, 1.4], [1.8, -1.6, 1.1], [3, 2, 0.9]]) { mesh(new THREE.CylinderGeometry(r, r, 0.05, 20), 0x5FA8E6, g, x, 0.42, z); for (let i = 0; i < 7; i++) mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 4), 0x4D7C3A, g, x + Math.cos(i * 0.9) * r * 0.9, 0.75, z + Math.sin(i * 0.9) * r * 0.9); }
    const hl = mesh(new THREE.SphereGeometry(2.6, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0x5E9A4B, g, -2.6, 0.4, -2.4); hl.scale.set(1.2, 0.45, 0.8);
    horse(0x7C4A21, g, -1.0, 0.3, 0.2); horse(0x3B2416, g, 0.4, 1.4, 0.2);
    for (const [hx, hz] of [[-1.0, 0.3], [0.4, 1.4]]) { const r = makeChar(PJ_MUSEO.lancera, g); r.scale.setScalar(0.55); r.position.set(hx + 0.05, 1.25, hz); r.rotation.y = Math.PI / 2 + 0.2; r.userData.legs[0].rotation.z = -0.7; r.userData.legs[1].rotation.z = 0.7; r.userData.arms[1].rotation.set(-1.3, 0, 0.3); }
    for (let i = 0; i < 3; i++) { const s = makeChar({ ...PJ_MUSEO.soldado, shirt: 0xB91C1C }, g); s.scale.setScalar(0.5); s.position.set(2.6 + i * 0.7, 0.4, -0.6 + i * 0.5); s.rotation.y = -Math.PI / 2; }
    mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 6), 0x111536, g, 2.4, 1.2, 1.6); mesh(new THREE.BoxGeometry(0.03, 0.42, 0.7), 0xB91C1C, g, 2.4, 1.75, 1.95);
    return fitModel(g); },
  boyaca() { const g = new THREE.Group(); mesh(new THREE.BoxGeometry(8, 0.5, 5), 0x6FB35A, g, 0, 0.25, 0); mesh(new THREE.BoxGeometry(1.8, 0.1, 5.02), 0x2F7FD1, g, 0, 0.52, 0);
    const arch = new THREE.Shape(); arch.moveTo(-2.4, 0); arch.lineTo(-1.1, 0); arch.absarc(0, 0, 1.1, Math.PI, 0, true); arch.lineTo(2.4, 0); arch.lineTo(2.4, 1.7); arch.lineTo(-2.4, 1.7); arch.lineTo(-2.4, 0);
    const ag = new THREE.ExtrudeGeometry(arch, { depth: 1.4, bevelEnabled: false }); ag.translate(0, 0, -0.7); const a = mesh(ag, 0xE3C89A, g, 0, 0.5, 0); a.rotation.y = Math.PI / 2;
    mesh(new THREE.BoxGeometry(1.6, 0.25, 5.0), 0xF3DDB4, g, 0, 2.32, 0); for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.15, 0.35, 5.0), 0xC9A874, g, sx * 0.72, 2.6, 0);
    const pat = makeChar(PJ_MUSEO.soldado, g); pat.scale.setScalar(0.42); pat.position.set(-0.2, 2.45, 1.6); pat.rotation.y = Math.PI;
    const lan = makeChar(PJ_MUSEO.lancera, g); lan.scale.setScalar(0.42); lan.position.set(0.3, 2.45, 1.0); lan.rotation.y = Math.PI;
    const re = makeChar({ ...PJ_MUSEO.soldado, shirt: 0xB91C1C }, g); re.scale.setScalar(0.42); re.position.set(0, 2.45, -1.6);
    mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 6), 0x111536, g, 0, 3.1, 0); mesh(new THREE.BoxGeometry(0.03, 0.42, 0.7), 0xFFC83D, g, 0, 3.55, 0.36);
    tree(g, -3, -1.6, 0.8); tree(g, 3.1, 1.5, 0.7); return fitModel(g); },
  quinta() { const g = new THREE.Group(); mesh(new THREE.BoxGeometry(10, 0.3, 7), 0x9BD67A, g, 0, 0.15, 0);
    mesh(new THREE.BoxGeometry(6, 1.8, 2.6), 0xFAF7EF, g, -0.8, 1.2, -0.8); const r = gableRoof(3.6, 6.4, 1.1, 0xB4532A, g, -0.8, 2.1, -0.4); r.rotation.y = Math.PI / 2;
    for (let i = 0; i < 7; i++) mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.8, 8), 0xFAF7EF, g, -3.6 + i * 0.95, 1.2, 0.85);
    mesh(new THREE.BoxGeometry(6.2, 0.12, 1.3), 0xC8B79A, g, -0.8, 0.36, 0.5);
    for (let i = 0; i < 4; i++) mesh(new THREE.BoxGeometry(0.6, 0.9, 0.06), 0x1F5132, g, -3.2 + i * 1.6, 1.3, 0.52);
    mesh(new THREE.CylinderGeometry(0.28, 0.42, 3.8, 12), 0x9A4A2E, g, 3.4, 2.2, -1.6); mesh(new THREE.BoxGeometry(1.4, 0.8, 1.2), 0x9A4A2E, g, 3.4, 0.7, -1.6);
    tree(g, 3.3, 1.8, 1.1); tree(g, -4.3, 2.2, 0.9, true); tree(g, -2.6, 2.6, 0.8, true); tree(g, 4.4, -0.2, 0.8, true);
    return fitModel(g); },
};

const museoScene = new THREE.Scene(); museoScene.background = new THREE.Color(0x1B1530); museoScene.fog = new THREE.Fog(0x1B1530, 30, 70);
museoScene.add(new THREE.HemisphereLight(0xffe9c7, 0x2a1a10, 0.9));
{ const d = new THREE.DirectionalLight(0xfff1d6, 0.8); d.position.set(5, 12, 10); museoScene.add(d); }
const GAP = 12;
{ const fl = mesh(new THREE.PlaneGeometry(SITIOS.length * GAP + 40, 40), 0x8B5E34, museoScene, (SITIOS.length - 1) * GAP / 2, 0, 0); fl.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 30; i++) { const s = mesh(new THREE.BoxGeometry(0.05, 0.01, 40), 0x6B4521, museoScene, -18 + i * 3.6, 0.01, 0); }
  mesh(new THREE.BoxGeometry(SITIOS.length * GAP + 40, 14, 0.5), 0x7A1F2B, museoScene, (SITIOS.length - 1) * GAP / 2, 7, -7);
  mesh(new THREE.BoxGeometry(SITIOS.length * GAP + 40, 0.3, 0.6), 0xC9A227, museoScene, (SITIOS.length - 1) * GAP / 2, 1.2, -6.8); }
const vitrinas = SITIOS.map((s, i) => { const x = i * GAP; const ped = new THREE.Group(); ped.position.set(x, 0, 0); museoScene.add(ped);
  mesh(new THREE.CylinderGeometry(2.7, 2.9, 1.3, 32), 0xF3EBDD, ped, 0, 0.65, 0); mesh(new THREE.CylinderGeometry(2.92, 2.92, 0.18, 32), 0xC9A227, ped, 0, 1.2, 0);
  const plaque = mesh(new THREE.BoxGeometry(2.2, 0.55, 0.08), 0x2B1B10, ped, 0, 0.7, 2.86); plaque.rotation.x = -0.15;
  const model = new THREE.Group(); model.position.set(0, 1.3, 0); ped.add(model); let base = null; if (BUILD[s.id]) { base = BUILD[s.id](); model.add(base); }
  const sp = new THREE.SpotLight(0xfff1d6, 120, 30, 0.42, 0.6, 1.3); sp.position.set(x, 11, 6); sp.target.position.set(x, 1.5, 0); museoScene.add(sp, sp.target);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.8), new THREE.MeshBasicMaterial({ color: 0xffffff })); banner.position.set(x, 7.0, -6.7); museoScene.add(banner);
  return { s, ped, model, base, plaque, banner, glb: null }; });
// el modelo de Blender reemplaza al de figuras simples apenas carga
function cargarSala(i) { const v = vitrinas[(i + SITIOS.length) % SITIOS.length]; if (!v || !v.s.glb || v.glb || v.pide || LIGERO) return Promise.resolve(); v.pide = true; return ponerModelo(v.s.glb, v.model, v.s.id === 'santamarta' ? 5.6 : 5.2).then((m) => { v.pide = false; if (!m) return; v.glb = m; if (v.base) v.base.visible = false; const k = vitrinas.indexOf(v); delete M.usdz[k]; if (M.quick && k === M.cur && S.mode === 'museo') prepUSDZ(k); }); }
function plaqueTex(s) { const [cv, g] = cv2d(512, 128); if (!g) return null; g.fillStyle = '#2B1B10'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#C9A227'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116); g.fillStyle = '#FFD66B'; g.font = "800 40px 'Baloo 2', sans-serif"; let n = s.nombre; while (g.measureText(n).width > 470) { g.font = g.font.replace(/\d+px/, (m) => (parseInt(m) - 2) + 'px'); } g.fillText(n, (512 - g.measureText(n).width) / 2, 78); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
function bannerTex(s, i) { const [cv, g] = cv2d(1024, 264); if (!g) return null; g.fillStyle = '#4A1220'; g.fillRect(0, 0, 1024, 264); g.strokeStyle = '#C9A227'; g.lineWidth = 10; g.strokeRect(14, 14, 996, 236);
  g.fillStyle = '#FFD66B'; g.font = "800 40px Nunito, sans-serif"; const t1 = `SALA ${i + 1} · ${s.fecha.toUpperCase()}`; g.fillText(t1, (1024 - g.measureText(t1).width) / 2, 90);
  g.fillStyle = '#ffffff'; g.font = "800 80px 'Baloo 2', sans-serif"; let n = s.nombre; while (g.measureText(n).width > 940) { g.font = g.font.replace(/\d+px/, (m) => (parseInt(m) - 4) + 'px'); } g.fillText(n, (1024 - g.measureText(n).width) / 2, 196);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }

const M = { seen: new Set(), cur: 0, camX: 0, drag: null, rotY: SITIOS.map(() => 0), usdz: {}, xr: false, quick: false };
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
M.quick = !inFrame && (() => { try { const a = document.createElement('a'); return !!(a.relList && a.relList.supports && a.relList.supports('ar')); } catch (e) { return false; } })();
try { if (!inFrame && navigator.xr && navigator.xr.isSessionSupported) navigator.xr.isSessionSupported('immersive-ar').then((v) => { M.xr = !!v; arHint(); }).catch(() => { }); } catch (e) { }
function arHint() { const h = $('arMode'); if (!h) return; if (inFrame) { h.textContent = 'Aquí verás el modelo en 3D. La realidad aumentada se activa al abrir el juego desde su página web en el celular.'; return; } h.textContent = M.xr ? 'Tu celular puede poner el modelo sobre el piso o la mesa.' : (M.quick ? 'Se abrirá la vista de realidad aumentada de tu iPhone o iPad.' : 'En este equipo no hay anclaje al piso: lo verás sobre la cámara o en 3D.'); }

function openMuseo() { M.seen = new Set(); S.mode = 'museo'; showPanel(['museo']); plegarMuseo(false); M.camX = M.cur * GAP; showSitio(M.cur, true); arHint(); }
function showSitio(i, instant) { M.cur = (i + SITIOS.length) % SITIOS.length; const s = SITIOS[M.cur];
  $('mCount').textContent = `${M.cur + 1}/${SITIOS.length}`; $('mDate').textContent = `${s.lugar} · ${s.fecha}`; $('mTitle').textContent = s.nombre;
  M.part = 0; drawPart(); $('mThink').textContent = s.piensa;
  document.querySelectorAll('#mDots button').forEach((b, k) => b.classList.toggle('on', k === M.cur));
  if (instant) M.camX = M.cur * GAP; if (M.quick && (vitrinas[M.cur].glb || !s.glb)) prepUSDZ(M.cur); cargarSala(M.cur).then(() => { cargarSala(M.cur + 1); cargarSala(M.cur - 1); }); }
function drawPart() { const s = SITIOS[M.cur], n = s.texto.length; if (M.part >= n - 1) M.seen.add(M.cur); $('mText').textContent = s.texto[M.part]; $('mPartN').textContent = `Parte ${M.part + 1} de ${n}`;
  $('mPrevP').disabled = M.part === 0; $('mNextP').hidden = M.part >= n - 1; $('mThinkBox').hidden = M.part < n - 1; $('mNota2').textContent = s.nota || ''; $('mNota2').hidden = !s.nota || M.part < n - 1; }
$('mPrevP').onclick = () => { if (M.part > 0) { M.part--; drawPart(); sfx.tap(); } };
$('mNextP').onclick = () => { if (M.part < SITIOS[M.cur].texto.length - 1) { M.part++; drawPart(); sfx.tap(); } };
function buildDots() { const d = $('mDots'); d.innerHTML = ''; SITIOS.forEach((s, k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = k + 1; b.setAttribute('aria-label', s.nombre); b.onclick = () => { showSitio(k); sfx.tap(); }; d.appendChild(b); }); }
buildDots();
$('mPrev').onclick = () => { showSitio(M.cur - 1); sfx.tap(); };
$('mNext').onclick = () => { showSitio(M.cur + 1); sfx.tap(); };
canvas.addEventListener('pointerdown', (e) => { if (S.mode === 'museo' || S.mode === 'camar') M.drag = { x: e.clientX, y: e.clientY, r: M.rotY[M.cur], moved: false }; });
window.addEventListener('pointermove', (e) => { if (!M.drag) return; const dx = e.clientX - M.drag.x; if (Math.abs(dx) > 6) M.drag.moved = true; M.rotY[M.cur] = M.drag.r + dx * 0.012; });
window.addEventListener('pointerup', (e) => { if (!M.drag) return; const dx = e.clientX - M.drag.x; if (S.mode === 'museo' && Math.abs(dx) > 90 && Math.abs(e.clientY - M.drag.y) < 60) { M.rotY[M.cur] = M.drag.r; showSitio(M.cur + (dx < 0 ? 1 : -1)); } M.drag = null; });

// copia del modelo para RA: materiales estándar (USDZ y WebXR)
function arModel(i, scale) { const v = vitrinas[i]; const c = (v.glb || v.base || v.model).clone(true); c.visible = true; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0);
  if (!v.glb) c.traverse((o) => { if (o.isMesh) { const conv = (m) => new THREE.MeshStandardMaterial({ color: m.color ? m.color.clone() : new THREE.Color(0xffffff), roughness: 0.85, metalness: 0 }); o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); o.castShadow = false; o.receiveShadow = false; } });
  const w = new THREE.Group(); w.add(c); w.scale.setScalar(scale); return w; }
// sombra suave debajo del modelo para que no parezca flotar
function sombraAR(size) { const [cv, g] = cv2d(128, 128); if (!g) return new THREE.Group(); const q = g.createRadialGradient(64, 64, 18, 64, 64, 64); q.addColorStop(0, 'rgba(0,0,0,.5)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: texOf(cv), transparent: true, depthWrite: false })); m.position.y = -0.01; return m; }
// iPhone: el formato USDZ pide materiales con luz y texturas en lienzo; el color por vértice de las hojas pasa a una paleta
function paraUSDZ(raiz) { raiz.updateMatrixWorld(true); const inv = raiz.matrixWorld.clone().invert(); const out = new THREE.Group(); raiz.traverse((o) => { if (!o.isMesh || !o.visible) return; const g0 = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); const n = g0.attributes.position.count; const P = new Float32Array(n * 3), U = new Float32Array(n * 2); const v = new THREE.Vector3(); const mm = inv.clone().multiply(o.matrixWorld); for (let i = 0; i < n; i++) { v.fromBufferAttribute(g0.attributes.position, i).applyMatrix4(mm); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; }
    let tex = null; const m0 = Array.isArray(o.material) ? o.material[0] : o.material; const col = g0.attributes.color; const uv = g0.attributes.uv;
    if (m0.map && uv) { const im = m0.map.image; const W = Math.min(1024, im.width || 1024); const [cv, g] = cv2d(W, W); g.drawImage(im, 0, 0, W, W); tex = texOf(cv); tex.flipY = m0.map.flipY; for (let i = 0; i < n; i++) { U[i * 2] = uv.getX(i); U[i * 2 + 1] = uv.getY(i); } }
    else if (col) { const N = 16; const [cv, g] = cv2d(N * 8, N * 8); const mapa = new Map(); for (let i = 0; i < n; i++) { const k = [0, 1, 2].map((q) => Math.round(clamp((q === 0 ? col.getX(i) : q === 1 ? col.getY(i) : col.getZ(i)), 0, 1) * 15)).join(','); if (!mapa.has(k) && mapa.size < N * N) { const j = mapa.size; mapa.set(k, j); const c = k.split(',').map((x) => +x / 15); const cc = new THREE.Color().setRGB(c[0], c[1], c[2]); g.fillStyle = '#' + cc.getHexString(); g.fillRect((j % N) * 8, Math.floor(j / N) * 8, 8, 8); } const j = mapa.get(k) || 0; U[i * 2] = ((j % N) + 0.5) / N; U[i * 2 + 1] = (Math.floor(j / N) + 0.5) / N; } tex = texOf(cv); tex.flipY = false; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.computeVertexNormals(); const mt = new THREE.MeshStandardMaterial({ color: tex ? 0xffffff : (m0.color ? m0.color.clone() : 0xffffff), map: tex, roughness: 1, metalness: 0 }); out.add(new THREE.Mesh(g, mt)); }); return out; }
async function prepUSDZ(i) { if (M.usdz[i]) return M.usdz[i]; try { const ex = new USDZExporter(); const scene = new THREE.Scene(); const w = new THREE.Group(); w.add(paraUSDZ(arModel(i, 1))); w.scale.setScalar(0.1); scene.add(w); const buf = await ex.parseAsync(scene, { quickLookCompatible: true, maxTextureSize: 1024 }); M.usdz[i] = URL.createObjectURL(new Blob([buf], { type: 'model/vnd.usdz+zip' })); } catch (e) { M.usdz[i] = null; } return M.usdz[i]; }
const AR_TAM = [['mesa', 0.1], ['grande', 0.42], ['gigante', 1.5]]; // el lado del modelo mide unos 50 cm, 2,2 m y 7,8 m

$('arBtn').onclick = async () => { sfx.tap(); const i = M.cur;
  if (M.xr) { try { await startXR(i); return; } catch (e) { toast('No se pudo abrir la RA; se muestra sobre la cámara', '#E11D48', 2200); } }
  if (M.quick) { const url = await prepUSDZ(i); if (url) { const a = $('arLink'); a.href = url + '#allowsContentScaling=1'; a.click(); return; } }
  startCamAR(i); };

// ---- WebXR (Android con ARCore): anclaje al piso o la mesa ----
let XR = null;
async function startXR(i) {
  const session = await navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test'], optionalFeatures: ['dom-overlay'], domOverlay: { root: $('arOverlay') } });
  const scene = new THREE.Scene(); scene.add(new THREE.HemisphereLight(0xffffff, 0x666666, 2.2)); const dl = new THREE.DirectionalLight(0xffffff, 1.4); dl.position.set(1, 3, 2); scene.add(dl);
  const ret = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.11, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xFFC83D })); ret.matrixAutoUpdate = false; ret.visible = false; scene.add(ret);
  const model = arModel(i, AR_TAM[0][1]); model.add(sombraAR(7.4)); model.visible = false; scene.add(model);
  XR = { session, scene, ret, model, hit: null, placed: false, tam: 0 };
  S.prevMode = S.mode; S.mode = 'xr'; arUI(i, true);
  renderer.setClearAlpha(0); renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local'); await renderer.xr.setSession(session);
  const viewer = await session.requestReferenceSpace('viewer'); XR.hit = await session.requestHitTestSource({ space: viewer });
  session.addEventListener('select', () => { if (XR && XR.ret.visible) { XR.model.position.setFromMatrixPosition(XR.ret.matrix); XR.model.visible = true; XR.placed = true; $('arTip').textContent = 'Camina alrededor. Toca otro punto para moverlo.'; } });
  session.addEventListener('end', () => { renderer.xr.enabled = false; renderer.setClearAlpha(1); XR = null; S.mode = 'museo'; showPanel(['museo']); renderer.setAnimationLoop(loop); });
  renderer.setAnimationLoop((t, frame) => { if (!XR) return; if (frame && XR.hit) { const hits = frame.getHitTestResults(XR.hit); if (hits.length) { const pose = hits[0].getPose(renderer.xr.getReferenceSpace()); XR.ret.visible = true; XR.ret.matrix.fromArray(pose.transform.matrix); } else XR.ret.visible = false; } renderer.render(XR.scene, cam); });
}
// ---- respaldo: modelo sobre la cámara (o solo 3D) ----
const camScene = new THREE.Scene(); camScene.add(new THREE.HemisphereLight(0xffffff, 0x555555, 2.0)); { const d = new THREE.DirectionalLight(0xffffff, 1.3); d.position.set(3, 6, 5); camScene.add(d); }
let camModel = null, camStream = null, camTex = null;
function coverFit(tex, vw, vh) { const sa = window.innerWidth / window.innerHeight, va = vw / vh; tex.repeat.set(1, 1); tex.offset.set(0, 0); if (va > sa) { tex.repeat.x = sa / va; tex.offset.x = (1 - tex.repeat.x) / 2; } else { tex.repeat.y = va / sa; tex.offset.y = (1 - tex.repeat.y) / 2; } }
async function startCamAR(i) { if (camModel) camScene.remove(camModel); camModel = arModel(i, 1); camModel.add(sombraAR(7.4)); camScene.add(camModel); S.mode = 'camar'; arUI(i, false); M.rotY[i] = 0;
  const v = $('arVideo'); v.hidden = true; $('arTip').textContent = 'Arrastra para girar el modelo.';
  if (inFrame || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $('arTip').textContent = 'Vista 3D: arrastra para girar el modelo.'; return; }
  try { camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); v.srcObject = camStream; v.hidden = false; await v.play(); camTex = new THREE.VideoTexture(v); camTex.colorSpace = THREE.SRGBColorSpace; $('arTip').textContent = 'Modelo sobre tu cámara. Arrastra para girarlo.'; }
  catch (e) { $('arTip').textContent = 'Sin acceso a la cámara: se muestra en 3D. Arrastra para girarlo.'; } }
function stopCamAR() { if (camStream) { camStream.getTracks().forEach((t) => t.stop()); camStream = null; } $('arVideo').hidden = true; if (camTex) { camTex.dispose(); camTex = null; } S.mode = 'museo'; showPanel(['museo']); }
function arUI(i, xr) { showPanel(['arOverlay']); $('arName').textContent = SITIOS[i].nombre; $('arTip').textContent = xr ? 'Apunta despacio al piso o a una mesa y toca cuando veas el aro amarillo.' : ''; $('arSize').hidden = !xr; $('arSize').textContent = 'Tamaño grande'; }
$('arClose').onclick = () => { if (S.mode === 'xr' && XR) XR.session.end(); else stopCamAR(); };
const txTam = () => { const n = ((XR ? XR.tam : 0) + 1) % AR_TAM.length; $('arSize').textContent = 'Tamaño ' + AR_TAM[n][0]; };
$('arSize').onclick = () => { if (!XR) return; XR.tam = (XR.tam + 1) % AR_TAM.length; XR.model.scale.setScalar(AR_TAM[XR.tam][1]); txTam(); $('arTip').textContent = XR.tam === 2 ? 'Tamaño gigante: úsalo en el patio o en la cancha.' : 'Camina alrededor. Toca otro punto para moverlo.'; };
$('arRot').onclick = () => { if (S.mode === 'xr' && XR) XR.model.rotation.y += Math.PI / 6; else M.rotY[M.cur] += Math.PI / 6; };

function updateMuseo(dt) { const tx = M.cur * GAP; M.camX = lerp(M.camX, tx, 1 - Math.exp(-4 * dt));
  vitrinas.forEach((v, k) => { if (!M.drag || k !== M.cur) M.rotY[k] += dt * 0.25; v.model.rotation.y = M.rotY[k]; });
  const a = cam.aspect; cam.fov = a < 1 ? 60 : 45; cam.updateProjectionMatrix(); const lib = a < 1 ? museoLibre(window.innerHeight) : null; const d = lib ? 15 * lib.k : 11.5;
  cam.position.set(M.camX, a < 1 ? 6 : 5.4, d); cam.lookAt(M.camX, a < 1 ? 2.6 : 3.1, 0); const w = window.innerWidth, h = window.innerHeight; cam.clearViewOffset();
  if (a < 1) cam.setViewOffset(w, h, 0, lib.off, w, h); else cam.setViewOffset(w, h, w * 0.2, 0, w, h); }
function updateCamAR(dt) { if (!camModel) return; if (!M.drag) M.rotY[M.cur] += dt * 0.3; camModel.rotation.y = M.rotY[M.cur]; cam.fov = 50; cam.updateProjectionMatrix(); cam.clearViewOffset(); const a = cam.aspect; cam.position.set(0, 5.2, a < 1 ? 13 : 9.5); cam.lookAt(0, 1.2, 0); }
