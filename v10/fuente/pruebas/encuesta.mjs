// Encuesta: portada, menú, respuestas, guardado parcial, panel y archivos
export default async (p, { foto }) => {
  const ok = (n, v, x = '') => console.log(v ? 'PASS' : 'FALLA', n, x), T = (s) => p.locator(s).first(), W = p.viewportSize().width + 'x' + p.viewportSize().height;
  await p.waitForFunction('window.__J&&window.__J.pant', null, { timeout: 180000 }); await p.waitForTimeout(900);
  const pn = () => p.evaluate(() => { const J = window.__J; J.cuadro(0.03); }); await pn(); await foto('p0_' + W);
  // sin partidas: invita a jugar primero
  await T('.mej').click(); await p.waitForTimeout(350); ok('sin jugar avisa', await T('text=Primero juega un rato').isVisible()); await T('.pie >> text=Volver').click(); await p.waitForTimeout(300);
  await p.evaluate(() => { const J = window.__J, E = J.est; const s = E.entra('7A', 'Colibrí veloz'); s.hechos = ['pro', '1.0', '1.1']; s.sellos = [1, 2]; s.cap = 2; s.tiempo = 1260; E.guarda(); J.pant.remove(); J.pant = null; J.portada(); }); await pn(); await foto('p1_' + W);
  await T('.mej').click(); await p.waitForTimeout(450); await foto('e1_' + W);
  const cara = (k, v) => p.locator(`.c5[aria-labelledby=fr${k}] .cb`).nth(v - 1).click();
  await cara('E1', 5); await cara('E2', 4); await cara('E3', 4); await T('.pie >> text=Seguir').click(); await p.waitForTimeout(400); ok('avisa lo que falta', await T('text=Te falta una frase').isVisible()); await foto('e1b_' + W); await cara('E4', 3); await foto('e1c_' + W); await T('.pie >> text=Seguir').click(); await p.waitForTimeout(400);
  await foto('e2_' + W); for (const [k, v] of [['P1', 5], ['P2', 4], ['P4', 2]]) await cara(k, v); await p.locator('.nop2').first().click(); await foto('e2b_' + W);
  // cierra a medias y vuelve
  await T('.cab .bt').click(); await p.waitForTimeout(350); await p.reload(); await p.waitForFunction('window.__J&&window.__J.pant', null, { timeout: 180000 }); await p.waitForTimeout(700); await T('.mej').click(); await p.waitForTimeout(400);
  ok('guarda lo que iba', await p.evaluate(() => { const b = window.__J.est.borrador; return b.paso === 1 && b.r.P1 === 5 && b.r.P3 === 'na' && b.r.E4 === 3; }), await T('.cab p').textContent()); await T('.pie >> text=Seguir').click(); await p.waitForTimeout(400); await foto('e3_' + W);
  for (const [k, v] of [['F1', 5], ['F2', 4], ['F3', 3], ['F4', 5]]) await cara(k, v); await T('.pie >> text=Seguir').click(); await p.waitForTimeout(300); await T('.pie >> text=Seguir').click(); await p.waitForTimeout(400); await foto('e4_' + W);
  for (const [k, v] of [['A1', 5], ['A2', 5], ['A3', 4], ['A4', 5]]) await cara(k, v); await T('.pie >> text=Seguir').click(); await p.waitForTimeout(400); await foto('e5_' + W); await p.locator('textarea').first().fill('El cóndor y remar en la balsa'); await p.locator('textarea').nth(1).fill('=Que haya más; "puentes"'); await foto('e5b_' + W); await T('.pie >> text=Terminar').click(); await p.waitForTimeout(400); await foto('e6_' + W);
  const R = await p.evaluate(() => window.__J.est.opiniones); ok('guardó una respuesta', R.length === 1 && R[0].g === '7A' && R[0].pag === 2 && R[0].min === 21 && !JSON.stringify(R).includes('Colibr'), JSON.stringify(R[0]).slice(0, 420)); await T('.pie >> text=Listo').click(); await p.waitForTimeout(300);
  ok('el juego no queda en pausa', await p.evaluate(() => !window.__J.pausado && !window.__J.ui.ocupada));
};
