// Convierte los retos de las islas en preguntas legibles: las usa el panel docente y el registro de resultados.
import { PAGINAS } from './paginas.js';
const corta = (s) => (s.length > 46 ? s.slice(0, 44).trimEnd() + '…' : s);
export const ITEMS = [];
export const ETAPAS = {};
for (const d of PAGINAS) for (const e of d.etapas) {
  const r = e.reto, h = r.h || d.hab, P = Object.fromEntries((r.piezas || []).map((p) => [p.id, p])), S = d.fu || []; ETAPAS[e.id] = { n: NOM(r), ic: 'estrella', cap: d.n };
  for (const q of r.jarras || r.dichos || []) { const ok = [].concat(q.ok); ITEMS.push({ id: q.id, h: q.h || h, d: q.d || 2, t: corta(q.dice), c: `Un ${r.dichos ? 'rumor' : 'Tinajón'} repite: «${q.dice}»`, p: '¿Qué prueba lo desmiente?', o: r.piezas.map((p) => [p.t, ok.includes(p.id) ? null : q.no?.[p.id]?.[1] || 'cierto', ok.includes(p.id) ? q.b : q.no?.[p.id]?.[0] || `${p.v} Es cierto, pero no responde a este rumor.`]), rec: q.b, pista: q.pista || '', f: S }); }
  for (const q of r.items || []) ITEMS.push({ id: q.id, h, d: q.d || 2, t: corta(q.t), c: q.l || q.t, p: r.pide, o: r.cajas.map((c, i) => [c.s ? `${c.n}: ${c.s}` : c.n, i === q.s || (q.vale || []).includes(i) ? null : 'fallo', i === q.s ? q.b : q.no?.[i] || c.mal || '']), rec: q.b, pista: r.pista || '', f: S });
  for (const q of [...(r.preg || []), ...(e.sigue?.q || [])]) ITEMS.push({ id: q.id, h: q.h || h, d: q.d || 1, t: corta(q.q), c: q.c || '', p: q.q, o: q.o.map((t, i) => [t, i === q.ok ? null : 'fallo', i === q.ok ? q.b : q.no?.[i] || '']), rec: q.b, pista: q.pista || '', f: S });
  for (const q of r.casos || []) ITEMS.push({ id: q.id, h, d: q.d || 2, t: corta(q.t), c: q.t, p: r.pide, o: [[r.si, q.v ? null : 'fallo', q.v ? q.b : ''], [r.nop, q.v ? 'fallo' : null, q.v ? '' : q.b]], rec: q.b, pista: r.pista || '', f: S });
  if (r.tipo === 'puente') ITEMS.push({ id: r.id, h, d: 2, t: 'El puente del tiempo', c: r.hechos.map((x) => x.t).join(' · '), p: 'Ordena los hechos del más antiguo al más reciente.', o: [[r.hechos.map((x) => `${x.t} (${x.f})`).join(' → '), null, '']], rec: '', pista: r.pista || '', f: S });
  for (const q of r.razones || []) ITEMS.push({ id: q.id, h, d: q.d || 2, t: corta(q.t), c: q.t, p: r.pide, o: r.platos.map((c, i) => [c, q.s === i ? null : 'fallo', q.s === i ? q.b : q.mal || '']).concat([['No va en esta balanza', q.s < 0 ? null : 'fallo', q.s < 0 ? q.b : '']]), rec: q.b, pista: r.pista || '', f: S });
}
function NOM(r) { return { alimenta: 'Tinajones', clasifica: 'Reparto', duelo: 'Duelo con el Rumor', tejo: 'Tejo', puente: 'Puente del tiempo', balanza: 'Balanza de razones', canoas: 'Canoas del voto', arcos: 'Camino de arcos' }[r.tipo] || r.tipo; }
