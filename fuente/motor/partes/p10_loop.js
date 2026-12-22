// ================== museo como estación ==================
function salirMuseo() {
  const n = M.seen.size; const st = ACTIVE;
  if (st && st.tipo === 'museo' && S.mode === 'museo') {
    if (n > 0) { const tot = SITIOS.length; reg.add('museo', { estacion: st.id, valor: n, detalle: `${n} de ${tot} salas leídas` });
      terminarEstacion(st, { puntos: Math.round(PTS.museo * Math.max(1, n)), estrellas: n >= tot ? 3 : n >= 3 ? 2 : 1, msg: `${n} de ${tot} salas leídas` }); return; }
    toast('Lee al menos una sala hasta el final para ganar la estación', '#1D4ED8', 2600); salirEstacion(st); return;
  }
  irRuta();
}
$('mBack').onclick = () => { sfx.tap(); salirMuseo(); };

// pasarela de la isla de salida a la primera plataforma
if (ESTACIONES.length && !DIORAMA) { const w = mesh(new THREE.BoxGeometry(1.8, 0.5, 3), PLAT, sceneM, RPOS[0][0] / 2, -0.35, 4.7); w.rotation.y = Math.atan2(RPOS[0][0], -7); }

// ================== bucle ==================
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, ((now || performance.now()) - last) / 1000); last = now || performance.now(); S.t += dt;
  if (NO3D) return;
  viewShift();
  if (S.mode === 'login') { updateMenu(dt); renderMenu(); }
  else if (S.mode === 'ruta') { updateRuta(dt); renderer.render(sceneM, cam); }
  else if (S.mode === 'race') { updateRace(dt); renderer.render(sceneR, cam); }
  else if (S.mode === 'puente') { updateBridge(dt); renderer.render(sceneP, cam); }
  else if (S.mode === 'aventura') { updateAventura(dt); if (AV.w) renderer.render(AV.w.s, cam); }
  else if (S.mode === 'mini' && ESC3D) { ESC3D.update(dt); if (ESC3D.render) ESC3D.render(); else renderer.render(ESC3D.scene, cam); }
  else if (S.mode === 'museo') { updateMuseo(dt); renderer.render(museoScene, cam); }
  else if (S.mode === 'camar') { updateCamAR(dt); if (camTex) { const v = $('arVideo'); if (v.videoWidth) coverFit(camTex, v.videoWidth, v.videoHeight); camScene.background = camTex; } else camScene.background = new THREE.Color(0x1B1530); renderer.render(camScene, cam); }
  else { renderer.render(sceneM, cam); }
}
(async () => {
  try { await document.fonts.load("800 64px Nunito"); await document.fonts.load("800 84px 'Baloo 2'"); } catch (e) { }
  try { buildBridge(HECHOS.length ? HECHOS : []); } catch (e) { }
  plats.forEach((p) => { p.estado = ''; });
  try { if (PROG) pintarRuta(); } catch (e) { }
  try { tiles.forEach((t, i) => { const tx = shapeTex(COLORES[i]); if (tx) { t.top.map = tx; t.top.color.set(0xffffff); t.top.needsUpdate = true; } }); } catch (e) { }
  try { vitrinas.forEach((v, i) => { const b = bannerTex(v.s, i); if (b) { v.banner.material.map = b; v.banner.material.needsUpdate = true; } const pq = plaqueTex(v.s); if (pq) v.plaque.material = new THREE.MeshBasicMaterial({ map: pq }); }); } catch (e) { }
  try { if (window.self !== window.top) $('dCsv').hidden = true; } catch (e) { $('dCsv').hidden = true; }
  if (!document.querySelector('.panel:not([hidden])')) showPanel(['menu']);
  renderer.setAnimationLoop(loop);
  window.__AVA_LISTO = true; setTimeout(precargarModelos, 9000);
})();
