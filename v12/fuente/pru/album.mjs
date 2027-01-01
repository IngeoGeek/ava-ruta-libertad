import { piloto } from './piloto.mjs';
export default async ({ p, J, paso, foto, espera }) => {
  // un estudiante con avance, para ver el álbum a medias
  await J(() => { J.est.entra('7B', 'Colibrí veloz', { g: 'nina' }); const P = J.est.p; J.pant?.remove(); J.portada(); });
  await J(async () => { const e = J.est, T = (await 0, window.__PREG); let n = 0; for (const q of T) { if (q.tema === 1 && n < 12) { e.anota(q, true); n++; } if (q.tema === 2 && n < 18) { e.anota(q, true); n++; } } e.anota(T.find((q) => q.tema === 3), false); e.p.reg.push({ t: Date.now(), m: 'suelto', j: 'torre', id: 'x', h: 'C', tm: 1, r: 1, n: 1, s: 3 }); e.p.juegos.torre = { n: 2, e: 2, pts: 100 }; e.guarda(); });
  await paso(1); await foto('a0');
  await p.click('.port .oro.grande'); await espera(500); await foto('a1');
  console.log('sonido', await J(() => JSON.stringify({ on: J.son.on, est: J.son.c?.state, bu: Object.keys(J.son.bu), tema: J.son.tema, ban: J.son.ban?.n, nat: J.son.nat }))); 
  await p.keyboard.press('Escape'); await espera(300); await J(() => { document.querySelectorAll('.av,.hoja,.velo').forEach((x) => x.remove()); }); await J(() => { J.pant?.remove(); J.pant = null; J.portada(); }); await espera(200);
  await p.click('text=Mi álbum'); await espera(500); await foto('a2'); await p.evaluate(() => { const c = document.querySelector('.alb .cu, .alb .cuerpo, .alb'); [...document.querySelectorAll('.alb *')].forEach((x) => { if (x.scrollHeight > x.clientHeight + 200) x.scrollTop = 560; }); }); await espera(200); await foto('a3');
  await p.click('.lam.g >> nth=0'); await espera(400); await foto('a4');
};
