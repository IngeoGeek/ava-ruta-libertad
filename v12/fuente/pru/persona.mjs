// Juega como una persona, no como un robot perfecto: piensa un momento, corre a la respuesta y SUELTA la palanca.
// Los demás robots corrigen el rumbo a cada instante, y por eso no notan que a alguien lo sacan de donde ya estaba.
//   normal  llega y suelta            lenta  llega sobre el tiempo y mueve el dedo sin querer
//   borde   suelta en la orilla y entra con el impulso      golpe  un golpe la tumba en plena carrera y a veces cae justo en la correcta
//   mal     se para en la equivocada: esa sí tiene que salir mal
//   lee     en los recorridos, se detiene cuatro segundos ante cada pregunta, donde la coja
//   cruza   en canoas, falla la primera y corre de lado hasta la correcta, pasando frente a las otras. empuja  la golpean con el mensaje en las manos
// L: juegos  M: maneras de jugar  R: partidas por juego y por manera  VER=1: detalle de cada falla
import { piloto } from './piloto.mjs';
export default async ({ p, J, paso, espera }) => {
  await espera(400); await J(() => { document.querySelector('#carga')?.remove(); document.querySelector('#avisos')?.replaceChildren(); J.est.entra('7A', 'Prueba'); J.est.d.docente.formal = false; J.est.d.docente.encuesta = false; J.est.marca('t-corre'); J.rapido = 0.15; J.portada(); });
  const hay = await J(() => window.__T?.juegos || ['torre', 'tiempo', 'colores', 'balancin', 'canoas', 'mapa', 'puertas', 'faro']), ids = (process.env.L || hay.join(',')).split(',').filter((k) => hay.includes(k)), R = +(process.env.R || 2), solo = process.env.M?.split(','); let malas = 0;
  const abre = async (id) => { await J((id) => { window.__juego = id; document.querySelector('.port .bt.oro').click(); }, id); for (let i = 0; i < 60; i++) { await espera(40); if (await J(() => J.modo === 'juego' && !!J.pr)) break; } }, cierra = async () => { await J(() => { J.auto = null; J.volver(); }); for (let i = 0; i < 80; i++) { await espera(40); if (await J(() => J.modo === 'portada' && !!document.querySelector('.port'))) break; } };
  const corre = async () => { let t = 0; for (; t < 420; t += 0.25) { await paso(0.25); if (await J(() => !J.pr || J.pr.fase === 'fin' || J.pr.modo === 'fin')) break; if (await J(() => { const b = J.pan.lis; if (!b.hidden) { b.click(); return true; } return false; })) await espera(1); await espera(1); } return t; };
  // ---- pararse en la respuesta
  const quieto = (m) => J((m) => {
    window.__R = []; J.auto = (c, dt) => {
      const g = J.pr, H = Math.hypot, az = Math.random; c.ix = c.iz = 0; if (!g || g.modo !== 'va') { c._o = null; c._ll = 0; return; } if (!c._o) { c._t = g.t + (m === 'lenta' ? 2.6 + az() * 1.9 : 0.7 + az() * 1.5); c._ll = 0; c._fu = 0; c._o = {}; c._gol = m === 'golpe' ? (az() < 0.4 ? 2 : 1) : 0; } if (g.t < c._t || c.est === 'agua' || c.ani) return;
      const mal = m === 'mal' ? 1 : 0; if (!c._o.r || m === 'golpe' || m === 'borde') {
        if (g.mar) { const B = g.mar.find((q) => q.l && q.eD && !!q.ok === !mal); c._o = { k: B.k, x: B.l.x, z: B.l.z, r: 0.45, f: 1.2 }; } else if (g.lo) { const b = (g.ops.findIndex((o) => o[1]) + mal) % 3, l = g.lo.L.filter((x) => !x.libre && x.op === b).sort((p, q) => H(p.X - c.x, p.Z - c.z) - H(q.X - c.x, q.Z - c.z))[0]; c._o = { k: b, x: l.X, z: l.Z, r: 0.5, f: 1.45 }; }
        else if (g.pisos) { const b = (g.ops.findIndex((o) => o[1]) + mal) % 3, P = g.pisos[c.pi], [x, , z] = g.aTorre(c), t = P.ti.filter((q) => q.s && q.op === b).sort((p, q) => H(p.x - x, p.z - z) - H(q.x - x, q.z - z))[0]; c._o = { k: b, get x() { return g.aMundo(t.x, P.y, t.z).x; }, get z() { return g.aMundo(t.x, P.y, t.z).z; }, r: 0.4, f: 0.95 }; } else { const k = (g.q.v ? 0 : 1) ^ mal, u = (k ? 1 : -1) * 3.2; c._o = { k, x: g.ez ? 0 : u, z: g.ez ? u : 0, r: 0.6, f: 3.2 }; }
      }
      const o = c._o, d = H(o.x - c.x, o.z - c.z); if (!c._ll) {
        if (c.est === 'pie' && (m === 'borde' ? g.zona({ est: 'pie', y: c.y, pi: c.pi, c: c.c, x: c.x + c.c.vx * 0.058, z: c.z + c.c.vz * 0.058 }) === o.k : m === 'golpe' ? g.zona(c) === o.k && d < 1.1 : d < o.r)) { c._ll = 1; return; }
        if (c._gol && c.est === 'pie' && c.c.piso && az() < dt * 4) { c._gol--; const a = az() * 6.28; c.golpe({ golpe: 1, vx: 0, vz: 0 }, Math.cos(a), 0, Math.sin(a), 4 + az() * 3); }
        const f = m === 'borde' || m === 'golpe' ? 1 : Math.min(1, d / 0.9); c.ix = ((o.x - c.x) / (d || 1)) * f; c.iz = ((o.z - c.z) / (d || 1)) * f; return;
      }
      if (d > o.f && !c._fu) c._fu = g.t; if (m !== 'lenta') return; if (c._fu && g.t - c._fu > 0.6) { c._ll = 0; c._fu = 0; } if (c.est === 'pie') { c._j = (c._j || 0) - dt; if (c._j < 0) { c._j = 0.15 + az() * 0.3; const q = az() < 0.5 ? 0 : 0.3, a = az() * 6.28; c._jx = q ? Math.cos(a) * q + (o.x - c.x) * 0.5 : 0; c._jz = q ? Math.sin(a) * q + (o.z - c.z) * 0.5 : 0; } c.ix = c._jx || 0; c.iz = c._jz || 0; }
    }; const g = J.pr, r0 = g.responde.bind(g); g.responde = (i, ok, e) => { const c = J.yoC, z = g.zona?.(c); window.__R.push({ i, ok: !!ok, e, llego: m === 'borde' || m === 'golpe' ? (z === c._o?.k ? 1 : 0) : c._ll || c._fu ? 1 : 0, est: c.est, sel: g.sel, zona: z, quiso: c._o?.k }); return r0(i, ok, e); };
  }, m);
  // ---- recorridos: el piloto siempre va a la correcta. Si aparece una respuesta que no buscaba, el juego la escogió por ella
  const recorre = async (m) => { await piloto(J); await J((m) => { const a0 = J.auto; let ult = null, para = 0, x0 = 0, z0 = 0, tg = 0; window.__R = []; window.__M = 0; J.pr.falle = m === 'cruza' ? 1 : 0; J.auto = (c, dt) => { const g = J.pr, k = `${g.i}|${g.k ?? ''}`; if (m === 'lee' && g.fase === 'corre' && k !== ult && c.c.piso && c.est === 'pie' && J.tarj?.ops) { ult = k; para = 4; x0 = c.x; z0 = c.z; } if (para > 0) { para -= dt; c.ix = c.iz = 0; if (c.est === 'pie') window.__M = Math.max(window.__M, Math.hypot(c.x - x0, c.z - z0)); return; } if (m === 'empuja' && c.lleva && c.est === 'pie' && c.c.piso && (tg -= dt) < 0) { tg = 0.8 + Math.random() * 2.5; const a = Math.random() * 6.28; c.golpe({ golpe: 1, vx: 0, vz: 0 }, Math.cos(a), 0, Math.sin(a) * 0.6 - 0.4, 4 + Math.random() * 3); return; } a0(c, dt); }; const g = J.pr, r0 = g.responde.bind(g), V = {}; g.responde = (i, ok, e) => { V[i] = (V[i] || 0) + 1; window.__R.push({ i, ok: !!ok || (m === 'cruza' && V[i] === 1), e, vez: V[i] }); return r0(i, ok, e); }; }, m); };
  // con dos canoas no hay cómo pasar frente a otra: se busca un grupo de tres
  const DE = { lee: 'se detiene a leer', cruza: 'cruza de lado', empuja: 'la golpean al llevar' };
  for (const id of ids) {
    const T = {}; let nota = ''; for (const m of (['colores', 'torre', 'balancin', 'mapa'].includes(id) ? ['normal', 'lenta', 'borde', 'golpe', 'mal'] : id === 'canoas' ? ['lee', 'cruza', 'empuja'] : ['lee']).filter((x) => !solo || solo.includes(x))) { const t = (T[m] = { n: 0, no: 0, lejos: 0 }), rec = !!DE[m]; for (let k = 0; k < R; k++) {
      await abre(id); for (let q = 0; q < 9 && id === 'canoas' && (await J(() => J.pr.can.length)) < 3; q++) { await cierra(); await abre(id); } if (rec) await recorre(m); else await quieto(m); if ((await corre()) >= 420) { malas++; nota += ' ATASCADO'; } const L = await J(() => [window.__R, window.__M || 0]); t.lejos = Math.max(t.lejos, L[1]);
      for (const x of L[0]) { if (!rec && !x.llego) { t.sin = (t.sin || 0) + 1; continue; } t.n++; if (x.ok === (m === 'mal')) { t.no++; if (process.env.VER) console.log('   ', id, m, JSON.stringify(x)); } } await cierra(); } malas += t.no; }
    console.log(id.padEnd(9), Object.entries(T).map(([m, t]) => (DE[m] ? `${DE[m]}: ${t.n} respuestas, ${t.no} que no escogió${m === 'lee' ? `, la corrieron ${t.lejos.toFixed(1)} m` : ''}` : `${m === 'mal' ? 'en la equivocada' : m} ${t.n - t.no} de ${t.n}${t.sin ? ` (${t.sin} no llegó)` : ''}`)).join(' · ') + nota);
  }
  console.log(malas ? `FALLA: ${malas} respuestas mal juzgadas o atascos` : 'A nadie se le cambió la respuesta');
};
