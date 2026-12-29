// Las preguntas viven dentro de la historia: decisiones, páginas por escribir, entrada, salida y repaso. También la lectura de pruebas.
import { HAB, TRAMPAS, FUENTES, PRUEBAS, TIPO, QUIEN_CUENTA, DICHOS } from '../contenido/base.js';
import { BANCO, PRE, POST } from '../contenido/banco.js';
import { el, ico, figura, baraja, FIG } from './ui.js';
export const PTS = [100, 60, 30];
export const cargaCaso = (q) => baraja(q.o.map((o, i) => ({ t: o[0], tr: o[1], por: o[2], i })));

export class Preguntas {
  constructor(ui, est, son, jue) { this.ui = ui; this.est = est; this.son = son; this.j = jue; }
  baja(n) { requestAnimationFrame(() => n.scrollIntoView({ block: 'nearest', behavior: this.est.a.calma ? 'auto' : 'smooth' })); }
  fuentes(L) { return L.map((k) => FUENTES[k]).filter(Boolean).map(([t]) => el('p.nota', {}, 'Fuente: ' + t)); }
  // ---- ficha de una prueba
  doc(k, x = null) { const P = PRUEBAS[k]; return el('article.doc', {}, el('div.tipo', {}, el('span.et2' + (P.tipo === 'v' ? '.c' : P.tipo === 'd' ? '' : '.b'), {}, TIPO[P.tipo]), el('span.et2', { style: 'background:#8A6A2E' }, P.anio), P.local ? el('span.et2.b', {}, 'Santa Marta') : null), el('h3', {}, P.t), x || el('p', {}, this.ui.glosa(P.x))); }
  verPrueba(k, nueva = false) { return new Promise((ok) => { const P = PRUEBAS[k], u = this.ui, fin = () => { u.calla(); o.cerrar(); ok(); }, o = u.hoja({ tit: nueva ? 'Prueba para tu libro' : P.t, sub: nueva ? 'La necesitarás en la Gran Lectura' : P.lugar, icono: 'libreta', cuerpo: [this.doc(k), el('div.dos', {}, el('div', {}, el('b', {}, 'Qué dice'), P.si), el('div', {}, el('b', {}, 'Qué no dice'), P.no)), P.tipo === 'v' ? el('p.nota', { style: 'margin-top:11px' }, 'Voz recreada: el personaje es inventado, pero lo que cuenta sale de estudios históricos.') : null, el('div', { style: 'margin-top:9px' }, this.fuentes(P.f))], pie: [u.escucha(() => `${P.t}. ${P.x} Qué dice: ${P.si} Qué no dice: ${P.no}`, () => [[QUIEN_CUENTA[k] || 'narra', P.x], ['narra', DICHOS(P)]]), u.boton(nueva ? 'Guardar en el libro' : 'Listo', fin, { c: 'oro' })], cierra: nueva ? null : fin }); this.son.fx('hoja'); }); }
  libro(L = null, tit = 'Mis pruebas') { return new Promise((ok) => { const u = this.ui, tengo = this.est.p?.pruebas || [], K = (L || tengo).filter((k) => tengo.includes(k)), fin = () => { o.cerrar(); ok(); }; const o = u.hoja({ tit, sub: 'Míralas cuando quieras: aquí no hay que memorizar', icono: 'libreta', cierra: fin, cuerpo: [K.length ? el('div.lst', {}, K.map((k) => el('details', {}, el('summary.li', { style: 'cursor:pointer' }, ico('pluma'), el('span.fx', {}, el('b', {}, PRUEBAS[k].t), el('small', {}, `${TIPO[PRUEBAS[k].tipo]} · ${PRUEBAS[k].anio}`))), el('div', { style: 'padding:9px 0 4px' }, this.doc(k), el('div.dos', {}, el('div', {}, el('b', {}, 'Qué dice'), PRUEBAS[k].si), el('div', {}, el('b', {}, 'Qué no dice'), PRUEBAS[k].no)))))) : el('p.lee', {}, 'Todavía no hay pruebas en esta parte del libro.')], pie: [u.boton('Volver', fin, { c: 'oro' })] }); }); }

  // ---- una pregunta en una sola hoja: situación, frase por completar y cuatro opciones.
  // op: { ops, mal: [índices ya usados], ultima, modo: 'historia' | 'formal' | 'repaso', tit, sub, icono, n, total, pista }
  una(q, op = {}) {
    const { ui: u, son } = this, ops = op.ops || cargaCaso(q), mal = op.mal || [], t0 = performance.now(), formal = op.modo === 'formal'; let sel = null, cerrado = false;
    return new Promise((ok) => {
      const lista = el('div.ops', { role: 'radiogroup', 'aria-label': 'Opciones' }), zona = el('div'), pie = el('div', { style: 'display:contents' }), sale = (r) => { u.calla(); o.cerrar(); ok({ ...r, seg: Math.round((performance.now() - t0) / 1000) }); };
      const pinta = () => lista.replaceChildren(...ops.map((x, i) => { const f = mal.includes(i); return el('button.op' + (sel === i ? '.sel' : '') + (f ? '.no.fue' : ''), { type: 'button', role: 'radio', 'aria-checked': sel === i ? 'true' : 'false', 'aria-label': `${FIG[i][3]}. ${x.t}`, disabled: f || cerrado, onclick: () => { sel = i; son.fx('toque'); pinta(); ponPie(); } }, figura(i), el('span', {}, x.t)); }));
      const ponPie = () => pie.replaceChildren(...[u.escucha(() => `${q.c} ${q.p} ${ops.map((x, i) => `${FIG[i][3]}: ${x.t}`).join('. ')}`), formal ? u.boton('No sé', () => sale({ sel: null, omite: true }), { c: 'plano' }) : null, u.boton(formal ? 'Seguir' : 'Decidir', decide, { c: 'oro', dis: sel === null })].filter(Boolean));
      const decide = () => {
        const x = ops[sel], bien = x.tr === null; if (formal) { son.fx('hoja'); sale({ sel, bien, tr: x.tr }); return; } cerrado = true; const bi = ops.findIndex((y) => y.tr === null), ver = bien || op.ultima; [...lista.children].forEach((b, i) => { b.className = 'op' + (ver && i === bi ? ' ok' : i === sel ? ' no' : ' fue'); b.disabled = true; }); son.fx(bien ? 'bien' : 'casi'); const T = bien ? null : TRAMPAS[x.tr];
        zona.replaceChildren(...[bien ? null : el('div.fb.no', {}, el('h3', {}, `Truco del Olvido: «${T.n}»`), x.por), ver ? el('div.fb.ok', {}, el('h3', {}, bien ? (mal.length ? '¡Ahora sí!' : '¡Bien pensado!') : 'La mejor respuesta'), bien ? x.por : [ops[bi].t + '. ', ops[bi].por], el('div.rec', {}, 'Para recordarlo: ', q.rec)) : null, ver ? el('details', { style: 'margin-top:10px' }, el('summary.mas', {}, '¿Por qué no las otras?'), el('div.ops', {}, ops.map((y, i) => (y.tr === null || i === sel ? null : el('div.op', {}, figura(i), el('span', {}, y.t, el('span.por', {}, el('b', {}, TRAMPAS[y.tr].n + '. '), y.por))))), this.fuentes(q.f || []))) : null].filter(Boolean)); pie.replaceChildren(u.boton(ver ? 'Seguir' : op.sigue || 'Pensarlo otra vez', () => sale({ sel, bien, tr: x.tr }), { c: 'oro', i2: 'sig' })); this.baja(zona);
      };
      const o = u.hoja({ tit: op.tit || q.t, sub: op.sub || null, icono: op.icono || 'habla', clase: 'ancha', cierra: op.salir ? () => sale({ sel: null, sale: true }) : null, cuerpo: [op.total ? el('div.prog', { style: 'margin:0 0 12px' }, Array.from({ length: op.total }, (_, i) => el('i' + (i < op.n ? '.on' : '')))) : null, op.pista ? el('div.fb.ku', { style: 'margin:0 0 12px' }, el('h3', {}, 'Pista de Kuntur'), op.pista) : null, el('div.caso', {}, el('div', {}, el('div.hist', {}, u.glosa(q.c)), q.pr?.length && !formal && q.pr.some((k) => this.est.p?.pruebas.includes(k)) ? el('div', { style: 'margin-top:10px' }, u.boton('Mirar mis pruebas', () => this.libro(q.pr, 'Pruebas que te sirven'), { c: 'chico plano', i: 'libreta' })) : null), el('div', {}, el('p.enu', { style: 'margin-bottom:11px' }, q.p), lista, zona))], pie: [pie] }); pinta(); ponPie(); son.fx('hoja'); if (op.pista) this.j.voces.di('kuntur', op.pista);
    });
  }
  // guarda el resultado de una pregunta con todos sus intentos
  anota(q, m, e, seg) { this.est.registra({ m, id: q.id, h: q.h, d: q.d, e, s: seg }); }

  barras(h) { return el('div.hab', {}, Object.entries(HAB).filter(([k]) => h[k]).map(([k, x]) => el('div.hb', {}, el('span', { style: `color:${x.c}` }, ico(x.i)), el('div', {}, x.n, el('div.t', {}, el('i', { style: `background:${x.c};transform:scaleX(${h[k].ok / h[k].n})` }))), el('b.num', {}, `${h[k].ok}/${h[k].n}`)))); }
  // ---- repaso para estudiar: seis preguntas de la misma habilidad de la página
  async repasa(h, tit) {
    const vio = {}; this.est.p.reg.forEach((r) => { if (r.m === 'banco') vio[r.id] = (vio[r.id] || 0) + (r.e[0] === 'ok' ? 1 : -0.5); }); const L = baraja(BANCO.filter((q) => q.h === h)).sort((a, b) => (vio[a.id] || 0) - (vio[b.id] || 0)); let ok = 0, n = 0;
    for (const q of L) { const ops = cargaCaso(q), r = await this.una(q, { ops, modo: 'repaso', ultima: true, n: n + 1, total: L.length, icono: HAB[h].i, sub: 'Para estudiar: ' + tit, salir: true }); if (r.sale) break; n++; this.anota(q, 'banco', [r.bien ? 'ok' : r.tr], r.seg); if (r.bien) { ok++; this.est.suma(10); } } if (!n) return;
    await this.ui.pregunta(ok === n ? '¡Todas!' : 'Buen repaso', `Acertaste ${ok} de ${n}. ${ok === n ? 'Ya puedes explicárselo a otra persona.' : 'Vuelve cuando quieras: las que fallaste salen primero.'}`, [['Listo', 1, 'oro']]);
  }
  // ---- cinco preguntas de entrada o de salida, sin nota
  async formal(cual) {
    const L = cual === 'pre' ? PRE : POST, p = this.est.p; let ok1 = 0; for (let i = 0; i < L.length; i++) { const r = await this.una(L[i], { modo: 'formal', n: i + 1, total: L.length, tit: cual === 'pre' ? 'Antes de salir' : 'Para terminar', sub: `Pregunta ${i + 1} de ${L.length} · sin nota`, icono: 'pluma' }); this.anota(L[i], cual, [r.omite ? 'omite' : r.bien ? 'ok' : r.tr], r.seg); if (r.bien) ok1++; } p[cual] = { ok: ok1, n: L.length, t: Date.now() }; this.est.guarda(); this.son.fx('sello');
  }
  compara() {
    const p = this.est.p, u = this.ui, cu = (m) => { const h = {}; p.reg.filter((r) => r.m === m).slice(-5).forEach((r) => { const o = (h[r.h] = h[r.h] || { n: 0, ok: 0 }); o.n++; if (r.e[0] === 'ok') o.ok++; }); return h; }, a = p.pre ? cu('pre') : null, b = cu('post'); return new Promise((ok) => { const fin = () => { o.cerrar(); ok(); }, o = u.hoja({ tit: 'Así pensabas, así piensas', sub: 'No es una nota: es tu camino', icono: 'espiral', cierra: fin, cuerpo: [a ? el('div', {}, el('h3', { style: 'margin-bottom:8px' }, `Al comienzo: ${p.pre.ok} de 5`), this.barras(a), el('h3', { style: 'margin:16px 0 8px' }, `Ahora: ${p.post.ok} de 5`)) : el('h3', { style: 'margin-bottom:8px' }, `Ahora: ${p.post.ok} de 5`), this.barras(b)], pie: [u.boton('Seguir', fin, { c: 'oro' })] }); });
  }
}
