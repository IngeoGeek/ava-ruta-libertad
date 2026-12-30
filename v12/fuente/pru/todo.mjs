// corre todos los juegos hasta el final, uno tras otro, y cuenta errores. F: fallas  L: lista de juegos  S: semilla
import { piloto } from './piloto.mjs';
export default async ({ p, J, paso, foto, espera, err }) => {
  const falla = +(process.env.F || 0), S = +(process.env.S || 3), L = (process.env.L || 'torre,tiempo,colores,balancin,canoas,mapa,puertas,faro').split(','); await espera(200); await p.evaluate(() => { document.querySelector('#carga')?.remove(); document.querySelector('#avisos')?.remove(); });
  await J((S) => { J.est.entra('7A', 'Prueba'); J.est.d.docente.encuesta = false; J.est.marca('t-corre'); Math.random = ((s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646)(S + 1); }, S);
  for (const id of L) {
    await J((id) => { window.__juego = id; document.querySelector('.port .bt.oro').click(); }, id); for (let i = 0; i < 14; i++) { await espera(90); if (await J(() => !!J.pr && J.modo === 'juego')) break; } await paso(0.4); await piloto(J); await J((f) => { J.pr.falle = f; }, falla); let t = 0, fin = false, ll = 0, nan = 0;
    while (t < 420 && !fin) { const e = await J(() => { for (let i = 0; i < 12; i++) J.cuadro(1 / 30, i === 11); const y = J.yoC; return { f: J.pr?.fase, i: J.pr?.i, x: y.x, y: y.y, z: y.z, e: y.est, pt: J.pr?.puntos, h: !!document.querySelector('.hoja'), c: J.M.ren.info.render.calls, nan: J.corr.some((c) => !isFinite(c.x + c.y + c.z)) }; }); t += 0.4; ll = Math.max(ll, e.c); if (e.nan) nan++; await espera(2); if (e.h) { fin = true; await espera(500); } if (t > 418) console.log('  ATASCADO', id, JSON.stringify(e)); }
    const r = await J(() => { const j = J.est.p.juegos[window.__juego] || {}; return { est: j.e, pts: j.pts, hoja: document.querySelector('.hoja h2')?.textContent }; }); console.log(id.padEnd(9), t.toFixed(0).padStart(4) + ' s', 'llamadas máx', ll, 'NaN', nan, JSON.stringify(r), 'errores', err.length);
    await J(() => { [...document.querySelectorAll('.hoja .bt')].find((b) => /Otro juego/.test(b.textContent))?.click(); }); for (let i = 0; i < 20; i++) { await espera(100); await paso(0.1); if (await J(() => J.modo === 'portada' && !!document.querySelector('.port .bt.oro'))) break; }
  }
};
