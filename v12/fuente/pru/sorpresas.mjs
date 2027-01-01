import { piloto } from './piloto.mjs';
// las cuatro sorpresas, un vistazo a cada una
export default async ({ p, J, paso, foto, espera }) => {
  await p.evaluate(() => { document.querySelector('#carga')?.remove(); }); const L = (process.env.L || 'noche:colores,cabezones:mapa,copiones:balancin,tallas:puertas').split(',');
  await J(() => { J.est.entra('7B', 'Colibrí', { g: 'nina' }); J.est.d.docente.encuesta = false; J.est.marca('t-corre'); J.est.p.pre = { t: 1, r: [] }; });
  for (const x of L) { const [s, id] = x.split(':'); await J(([s, id]) => { window.__sor = s === 'nada' ? null : s; window.__juego = id; J.pant?.remove(); J.pant = null; J.portada(); document.querySelector('.port .bt.oro').click(); }, [s, id]); for (let i = 0; i < 10; i++) { await espera(70); await paso(0.2); } await paso(1.6); await foto(`s_${s}1`); await paso(2.6); await foto(`s_${s}2`); await piloto(J); await paso(7); await foto(`s_${s}3`); console.log(s, id, JSON.stringify(await J(() => ({ f: J.pr?.fase, n: J.corr.length, ll: J.M.ren.info.render.calls, t: J.son.tema, niv: J.son.ban?.nivel })))); await J(() => J.volver()); for (let i = 0; i < 6; i++) { await espera(80); await paso(0.2); } }
};
