// un reto es igual en todos los celulares, aunque la docente haya sacado preguntas en el suyo: solo cambian esas
export default async ({ J, espera }) => {
  await espera(300); console.log(await J(() => {
    const E = J.est, arma = () => { const out = []; for (const sem of [11, 5021, 77777, 40404, 9001, 123456]) for (const tema of [null, 1, 2, 3, 4, 5]) { const P = window.__SHOW.programa(J, sem, true); const usa = []; out.push(P.map((id, i) => { const L = window.__SHOW.piezas(J, id, { tema, sem: sem + i * 7919, evita: usa }); usa.push(...L.map((q) => q.id)); return [id, L.map((q) => q.id)]; })); } return out; };
    E.entra('7B', 'Uno'); const a = arma(), H = E.d.docente.oculta, saca = ['M101', 'M301', 'R205', 'E04', 'G03', 'S1a', 'S6h', 'M412']; saca.forEach((k) => { H[k] = 1; }); E.entra('7B', 'Profe'); const b = arma(); let ig = 0, dist = 0, sale = 0, raro = [], corta = 0;
    a.forEach((P, i) => P.forEach(([id, L], j) => { const M = b[i][j][1]; if (M.length !== L.length) corta++; if (M.some((k) => H[k])) sale++; const tenia = L.some((k) => H[k]); if (L.join() === M.join()) ig++; else { dist++; if (!tenia && L.filter((k) => !M.includes(k)).length > 1) raro.push(id + ': ' + L + ' / ' + M); } }));
    // caso extremo: la docente saca todo lo que el panel deja sacar
    const K = {}; window.__PREG.forEach((q, i) => { if (i >= 24) H[q.id] = 1; }); const c = arma(); const min = Math.min(...c.flat().map(([, L]) => L.length)); E.d.docente.oculta = {}; E.d.partidas = {}; E.d.actual = null; void K;
    return JSON.stringify({ iguales: ig, distintos: dist, sacadasQueSalen: sale, masCortos: corta, raros: raro.slice(0, 4), minimoConPocas: min });
  }));
};
