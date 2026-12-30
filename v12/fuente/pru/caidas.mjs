// lanza al agua a quien juega muchas veces, en cualquier momento, y mide cuánto tarda en volver. L: juegos  C: cada cuántos segundos  S: semilla
import { piloto } from './piloto.mjs';
export default async ({ p, J, paso, espera, err }) => {
  const S = +(process.env.S || 3), cada = +(process.env.C || 5), L = (process.env.L || 'torre,tiempo,colores,balancin,canoas,mapa,puertas,faro').split(','); await espera(200); await p.evaluate(() => { document.querySelector('#carga')?.remove(); document.querySelector('#avisos')?.remove(); });
  await J((S) => { J.est.entra('7A', 'Prueba'); J.est.d.docente.encuesta = false; J.est.marca('t-corre'); Math.random = ((s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646)(S + 1); }, S);
  for (const id of L) {
    await J((id) => { window.__juego = id; document.querySelector('.port .bt.oro').click(); }, id); for (let i = 0; i < 40; i++) { await espera(90); if (await J(() => !!J.pr && J.modo === 'juego')) break; } await paso(0.4); await piloto(J); let t = 0, fin = false, peor = 0, n = 0;
    await J(() => { window.__ag = 0; window.__pe = 0; window.__n = 0; window.__tt = 0; });
    while (t < 600 && !fin) { const e = await J((cada) => { const y = J.yoC, g = J.pr; for (let i = 0; i < 12; i++) { J.cuadro(1 / 30, false); if (y.est === 'agua') { __ag += 1 / 30; __pe = Math.max(__pe, __ag); } else __ag = 0; __tt += 1 / 30; if (__tt > cada && g?.fase === 'corre' && y.est !== 'agua' && !y.ani && !y.fijo) { __tt = Math.random() * 2; __n++; y.c.pon(y.x + (Math.random() < 0.5 ? -26 : 26), y.y + Math.random() * 3, y.z); } } return { ag: __ag, pe: __pe, n: __n, f: g?.fase, luz: g?.luz, i: g?.i, act: g?.act, niv: g?.niv, pt: y.punto && [y.punto.x, y.punto.y, y.punto.z].map((v) => +v.toFixed(1)), y: +y.y.toFixed(1), z: +y.z.toFixed(1), ani: !!y.ani, k: J.K.modo, h: !!document.querySelector('.hoja') }; }, cada); t += 0.4; peor = e.pe; n = e.n; if (e.h) fin = true; if (e.ag > 6) { console.log('  ATRAPADO', id, t.toFixed(0), JSON.stringify(e)); break; } await espera(2); }
    console.log(id.padEnd(9), fin ? 'terminó' : 'NO TERMINÓ', t.toFixed(0) + ' s', 'caídas', n, 'lo que más tardó en salir del agua', peor.toFixed(1) + ' s', 'errores', err.length); await espera(300);
    if (fin) await J(() => { [...document.querySelectorAll('.hoja .bt')].find((b) => /Otro juego/.test(b.textContent))?.click(); }); else await J(() => J.volver()); for (let i = 0; i < 30; i++) { await espera(100); await paso(0.1); if (await J(() => J.modo === 'portada' && !!document.querySelector('.port .bt.oro'))) break; }
  }
};
