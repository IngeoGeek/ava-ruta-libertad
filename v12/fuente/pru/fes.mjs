// juega un festival completo con el robot: tres juegos y la final. MODO: fes (tema 2), reto (código), rep (repaso). F: fallas por juego
import { piloto } from './piloto.mjs';
export default async ({ p, J, paso, foto, espera, err, W }) => {
  const F = +(process.env.F || 0), MO = process.env.MODO || 'fes', S = +(process.env.S || 5), f = async (k) => { await espera(260); await paso(0.15); await foto(`${MO}_${k}_${W}`); };
  const toca = async (t, sel = 'button') => { const ok = await J(([t, sel]) => { const L = [...document.querySelectorAll(sel)].filter((b) => b.offsetParent !== null && new RegExp(t).test(b.textContent + (b.getAttribute('aria-label') || ''))), b = L.at(-1); if (!b) return false; b.click(); return true; }, [t, sel]); if (!ok) console.log('NO ESTÁ:', t); await espera(420); await paso(0.2); return ok; };
  await espera(300); await J((S) => { document.querySelector('#carga')?.remove(); document.querySelector('#avisos')?.replaceChildren(); J.est.entra('7A', 'Colibrí veloz'); J.est.marca('t-corre'); J.est.d.docente.formal = false; Math.random = ((s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646)(S + 1); J.portada(); }, S);
  if (MO === 'fes') { await toca('A jugar', '.port .bt.oro'); await toca('Festival', '.fes'); await toca('Juntas y actas', '.te'); await toca('A jugar'); }
  if (MO === 'reto') { await toca('Reto del sal'); await toca('La chispa', '.gt button'); await f('listo'); await toca('A jugar'); }
  if (MO === 'rep') { await J(() => { const E = J.est; window.__PREG.slice(0, 7).forEach((q) => E.anota(q, false)); E.guarda(); J.portada(); }); await toca('¡A jugar!', '.port .bt.oro'); await espera(400); await toca('Repaso', '.hoja .rpa'); }
  let ju = 0, hoja = '';
  for (let k = 0; k < 6; k++) {
    let ok = false; for (let i = 0; i < 40; i++) { await espera(90); await paso(0.05); if (await J(() => !!J.pr && J.modo === 'juego' && !document.querySelector('.hoja'))) { ok = true; break; } } if (!ok) { console.log('no arrancó otro juego'); break; }
    const id = await J(() => J.pr.constructor.id); await paso(0.4); await piloto(J); await J((f) => { J.pr.falle = f; }, F); let t = 0, fin = false; while (t < 420 && !fin) { fin = await J(() => { for (let i = 0; i < 12; i++) J.cuadro(1 / 30, i === 11); return !!document.querySelector('.hoja'); }); t += 0.4; await espera(2); }
    await espera(700); ju++; hoja = await J(() => document.querySelector('.hoja h2')?.textContent + ' | ' + document.querySelector('.hoja .cab p')?.textContent + ' | ' + [...document.querySelectorAll('.hoja .dat b')].map((x) => x.textContent).join(' ') + ' | ' + [...document.querySelectorAll('.hoja .pie .bt')].map((x) => x.textContent).join(' / ')); console.log(ju, id, t.toFixed(0) + ' s', hoja); await f('res' + ju); if (/completo/.test(hoja) || !(await J(() => [...document.querySelectorAll('.hoja .bt')].some((b) => /^Sigue/.test(b.textContent))))) break; await toca('^Sigue');
  }
  await J(() => { const c = document.querySelector('.cu'); c.scrollTop = 9999; }); await f('fin2');
  if (MO === 'reto') { await toca('Ver la tabla'); for (let i = 0; i < 20; i++) { await espera(120); await paso(0.1); if (await J(() => !!document.querySelector('.hoja'))) break; } await f('tras'); if (await J(() => /Ayúdanos/.test(document.querySelector('.hoja h2')?.textContent || ''))) { await toca('Ahora no'); await espera(500); } await f('tabla'); await J(() => { document.querySelector('.cu').scrollTop = 9999; }); await f('tabla2'); }
  if (MO === 'fes') { await toca('Salir'); for (let i = 0; i < 20; i++) { await espera(120); await paso(0.1); if (await J(() => J.modo === 'portada')) break; } await espera(500); await f('tras'); await toca('Ahora no'); await f('port'); }
  if (MO === 'rep') { await toca('Repasar más|Salir'); await espera(900); await paso(0.5); await f('tras'); }
  console.log('avance', JSON.stringify(await J(() => { const p = J.est.p; return { est: p.est, pts: p.puntos, shows: p.shows, reg: p.reg.length, modos: [...new Set(p.reg.map((r) => r.m))], toca: J.est.toca().length, retos: J.est.d.retos }; })).slice(0, 700), 'errores', err.length);
};
