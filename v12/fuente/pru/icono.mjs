// Kuntur recortado sobre blanco y sobre negro, para armar el icono
export default async ({ p, J, paso, espera }) => {
  await espera(300); await J(() => { document.querySelector('#carga')?.remove(); document.querySelector('#avisos')?.remove(); J.pant?.remove(); J.extra = null; J.pan.hud.style.display = 'none'; const M = J.M, K = J.K; for (const o of [...M.esc.children]) if (o !== K.p.mesh && !o.isLight) o.visible = false; K.modo = 'fijo'; K.p.vuelo = window.__vu !== false; K.pon(0, 1.2, 2.1); K.p.rum = 0.1; K.p.haz('alegre', 60); for (const c of J.corr) { c.p.ver(false); } J.fle.visible = false; });
  for (const [n, vu, g, rum, t, d, h] of [['e', true, null, 0.12, 30, 2.15, 0.93], ['f', true, null, 0.12, 36, 2.15, 0.93], ['g', true, null, 0.12, 42, 2.15, 0.93]]) {
    await J(([vu, g, rum, d, h]) => { const K = J.K; K.p.vuelo = vu; K.p.gesto = null; if (g) K.p.haz(g, 60); K.p.rum = rum; J.cam.plano([0.2, K.pos.y + h + 0.16, K.pos.z + d], [0, K.pos.y + h - 0.1, K.pos.z], 44, true); }, [vu, g, rum, d, h]); for (let i = 0; i < t; i++) await J((rum) => { J.K.p.rum = rum; J.K.p.parp = 9; J.cuadro(1 / 30, false); }, rum);
    for (const [k, c] of [['w', 0xffffff], ['k', 0x000000]]) { await J((c) => { const M = J.M; for (const o of [...M.esc.children]) if (o !== J.K.p.mesh && !o.isLight) o.visible = false; J.K.p.mesh.visible = true; M.ren.setRenderTarget(null); M.ren.setClearColor(c, 1); M.ren.clear(); M.ren.render(M.esc, M.cam); }, c); await p.screenshot({ path: `/tmp/ic_${n}_${k}.png` }); }
  }
};
