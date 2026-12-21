// ================== minijuegos en pantalla (sin 3D): cestas, parejas, verdadero o falso, completar; carrera y puente en 2D ==================
const MINI = { st: null, t0: 0, puntos: 0, aciertos: 0, total: 0, racha: 0, mejor: 0, iv: null, key: null, busy: false };
const ICO_CESTA = '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M5 13h22l-3 13H8z" fill="#fff" stroke="#111536" stroke-width="2" stroke-linejoin="round"/><path d="M10 13l5-8M22 13l-5-8" stroke="#111536" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M9 18h14M10 22h12" stroke="#111536" stroke-width="1.6"/></svg>';
function miniAbrir(st, total) {
  miniStop(); Object.assign(MINI, { st, t0: Date.now(), puntos: 0, aciertos: 0, total: total || 0, racha: 0, mejor: 0, key: null, busy: false });
  ESC3D = null; $('mini').classList.remove('bajo'); { const lu = $('lenteUI'); if (lu) lu.remove(); } S.mode = 'mini'; showPanel(['mini']); const k = KIND[st.tipo]; $('miniKind').textContent = k.n; $('miniKind').style.background = k.css; $('miniKind').style.color = tintaSobre(k.css);
  $('miniTitle').textContent = st.titulo || TIPO_TXT[st.tipo]; $('miniPts').textContent = '0'; $('miniRacha').hidden = true; $('miniBody').innerHTML = ''; $('miniProg').textContent = ''; $('miniTime').hidden = true; miniBar(0);
  $('miniInst').textContent = st.instruccion || INSTR[st.tipo] || ''; $('miniInst').hidden = !$('miniInst').textContent;
}
const INSTR = {
  cestas: 'Lleva cada tarjeta a la cesta correcta: arrástrala o toca la cesta.',
  parejas: 'Une cada elemento de la izquierda con su pareja de la derecha.',
  memoria: 'Voltea dos cartas. Si forman pareja, se quedan arriba.',
  vf: 'Lee la afirmación y decide si es verdadera o falsa.',
  completar: 'Toca una palabra del banco para ponerla en el espacio marcado.',
  carrera: 'Elige la respuesta correcta antes de que se acabe el tiempo.',
  puente: 'Ordena los hechos del más antiguo al más reciente y cruza el puente.',
  cierre: 'Cierra el módulo: resumen, ideas clave y una nueva oportunidad para lo que fallaste.',
};
function miniStop() { clearInterval(MINI.iv); MINI.iv = null; MINI.key = null; }
function miniBar(f) { $('miniBar').style.width = Math.round(clamp(f, 0, 1) * 100) + '%'; }
function miniSum(n) { MINI.puntos += n; $('miniPts').textContent = MINI.puntos; }
function miniBien(base, contar = true) { if (contar) MINI.aciertos++; MINI.racha++; MINI.mejor = Math.max(MINI.mejor, MINI.racha); const extra = MINI.racha >= 3 ? PTS.racha * Math.min(5, MINI.racha - 2) : 0; const g = Math.round(base + extra); miniSum(g); sfx.ok();
  const r = $('miniRacha'); r.hidden = MINI.racha < 2; r.textContent = `Racha ×${MINI.racha}`; return g; }
function miniMal() { MINI.racha = 0; $('miniRacha').hidden = true; sfx.bad(); }
function seg() { return Math.round((Date.now() - MINI.t0) / 1000); }
function btn(txt, cls = 'big') { const b = el('button', cls, txt); b.type = 'button'; return b; }
function fb(ok, txt, ex) { const d = el('div', 'mfb ' + (ok ? 'ok' : 'no')); d.append(el('b', '', txt)); if (ex) d.append(el('div', 'mex', ex)); return d; }
function miniTimer(segs, onFin) { const t = $('miniTime'); t.hidden = false; const fin = Date.now() + segs * 1000; const tick = () => { const r = Math.max(0, (fin - Date.now()) / 1000); t.textContent = Math.ceil(r); t.classList.toggle('low', r <= 5); if (r <= 0) { clearInterval(MINI.iv); MINI.iv = null; onFin(); } }; clearInterval(MINI.iv); MINI.iv = setInterval(tick, 200); tick(); return () => Math.max(0, (fin - Date.now()) / 1000); }
function miniFin(st, msg) {
  miniStop(); voz.stop(); const r = MINI.total ? MINI.aciertos / MINI.total : 1; const estrellas = r >= 0.9 ? 3 : r >= 0.6 ? 2 : 1; miniSum(PTS.minijuego);
  reg.add('estacion_resumen', { estacion: st.id, valor: MINI.aciertos, detalle: `${st.tipo}: ${MINI.aciertos} de ${MINI.total} · mejor racha ${MINI.mejor}`, segundos: seg(), puntos: MINI.puntos });
  terminarEstacion(st, { puntos: MINI.puntos, estrellas, segundos: seg(), msg: msg || `${MINI.aciertos} de ${MINI.total} aciertos` });
}
$('miniClose').onclick = () => { miniStop(); voz.stop(); if (MINI.st) salirEstacion(MINI.st); else irRuta(); };
document.addEventListener('keydown', (e) => { if (S.mode === 'mini' && MINI.key && !e.repeat && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) MINI.key(e); });

// ---------- cestas: clasificar conceptos ----------
function startCestas(st) {
  const cestas = (st.cestas || []).filter((c) => c && c.nombre).slice(0, 4);
  const items = shuffle((st.items || []).filter((it) => it && it.t && +it.c >= 0 && +it.c < cestas.length)).slice(0, 24);
  miniAbrir(st, items.length); const body = $('miniBody'); let k = 0, tq = 0; const cnt = cestas.map(() => 0);
  const zona = el('div', 'mzona'); const card = el('div', 'mcard'); card.setAttribute('role', 'note'); const spk = speakBtn(() => items[k] ? items[k].t : ''); spk.classList.add('mspk');
  const res = el('div'); const bask = el('div', 'mbaskets'); bask.style.setProperty('--n', cestas.length);
  const bs = cestas.map((c, i) => { const b = el('button', 'mbask'); b.type = 'button'; b.style.setProperty('--c', c.color || COLORES[i % 4].css); b.innerHTML = ICO_CESTA; b.append(el('span', 'mbn', c.nombre), el('span', 'mbc', '0')); b.dataset.i = i; b.onclick = () => pick(i); b.setAttribute('aria-label', 'Cesta ' + c.nombre + ', tecla ' + (i + 1)); bask.append(b); return b; });
  zona.append(card, spk); body.append(zona, res, bask);
  function draw() { res.innerHTML = ''; MINI.busy = false; if (k >= items.length) return miniFin(st); $('miniProg').textContent = `Tarjeta ${k + 1} de ${items.length}`; miniBar(k / items.length); card.textContent = items[k].t; card.className = 'mcard in'; card.style.transform = ''; tq = Date.now(); bs.forEach((b) => b.classList.remove('good', 'bad')); }
  function pick(i) {
    if (MINI.busy || k >= items.length) return; MINI.busy = true; const it = items[k]; const c = +it.c; const ok = i === c; let g = 0;
    if (ok) { g = miniBien(PTS.item); cnt[c]++; bs[c].querySelector('.mbc').textContent = cnt[c]; bs[c].classList.add('good'); card.className = 'mcard fly'; }
    else { miniMal(); bs[i].classList.add('bad'); bs[c].classList.add('good'); card.className = 'mcard shake'; cnt[c]++; bs[c].querySelector('.mbc').textContent = cnt[c]; }
    reg.add('cestas', { estacion: st.id, item: 'i' + (k + 1), pregunta: it.t, respuesta: cestas[i].nombre, correcta: cestas[c].nombre, acierto: ok ? 1 : 0, segundos: +((Date.now() - tq) / 1000).toFixed(1), puntos: g });
    if (ok && !it.ex) { setTimeout(() => { k++; draw(); }, 650); return; }
    const nx = btn(k < items.length - 1 ? 'Siguiente tarjeta ›' : 'Ver resultado ›'); nx.onclick = () => { k++; draw(); };
    res.append(fb(ok, ok ? `¡Bien! +${g}` : `Va en la cesta «${cestas[c].nombre}».`, it.ex || ''), nx); setTimeout(() => nx.focus && nx.focus(), 30);
  }
  // arrastrar la tarjeta hasta una cesta
  let drag = null;
  card.addEventListener('pointerdown', (e) => { if (MINI.busy) return; drag = { x: e.clientX, y: e.clientY, id: e.pointerId, mov: false }; try { card.setPointerCapture(e.pointerId); } catch (er) { } });
  card.addEventListener('pointermove', (e) => { if (!drag || e.pointerId !== drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 8) drag.mov = true; if (drag.mov) { card.style.transform = `translate(${dx}px,${dy}px) rotate(${clamp(dx / 20, -8, 8)}deg)`; card.classList.add('drag'); const t = bajo(e); bs.forEach((b) => b.classList.toggle('hov', b === t)); } });
  function bajo(e) { card.style.pointerEvents = 'none'; const t = document.elementFromPoint(e.clientX, e.clientY); card.style.pointerEvents = ''; return t && t.closest ? t.closest('.mbask') : null; }
  function soltar(e) { if (!drag) return; const d = drag; drag = null; card.classList.remove('drag'); bs.forEach((b) => b.classList.remove('hov')); if (!d.mov) return; const t = e && e.clientX != null ? bajo(e) : null; if (t) pick(+t.dataset.i); else card.style.transform = ''; }
  card.addEventListener('pointerup', soltar); card.addEventListener('pointercancel', () => soltar(null));
  MINI.key = (e) => { const n = parseInt(e.key, 10); if (n >= 1 && n <= cestas.length) pick(n - 1); else if (e.key === 'Enter') { const b = res.querySelector('button'); if (b) b.click(); } };
  draw();
}

// ---------- parejas: unir o memoria ----------
function startParejas(st) {
  const pares = shuffle((st.pares || []).filter((p) => p && p.a && p.b)).slice(0, 8); const n = pares.length;
  if (st.modo === 'memoria') return memoria(st, pares);
  miniAbrir(st, n); const body = $('miniBody'); let sel = null, hechos = 0; const falloCon = new Set(); const PAL = ['#FFC83D', '#7DD3FC', '#86EFAC', '#FDA4AF', '#C4B5FD', '#FDBA74', '#5EEAD4', '#F9A8D4'];
  const g = el('div', 'mpairs'); const L = el('div', 'mcol'), R = el('div', 'mcol'); g.append(L, R); const msg = el('div'); body.append(g, msg);
  $('miniProg').textContent = `0 de ${n} parejas`;
  const mk = (txt, lado, idx) => { const b = el('button', 'mpi'); b.type = 'button'; b.textContent = txt; b.dataset.lado = lado; b.dataset.i = idx; b.onclick = () => tocar(b); return b; };
  shuffle(pares.map((_, i) => i)).forEach((i) => L.append(mk(pares[i].a, 'a', i))); shuffle(pares.map((_, i) => i)).forEach((i) => R.append(mk(pares[i].b, 'b', i)));
  function tocar(b) {
    if (b.classList.contains('done') || MINI.busy) return; sfx.tap();
    if (!sel || sel.dataset.lado === b.dataset.lado) { if (sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel'); return; }
    const a = sel.dataset.lado === 'a' ? sel : b, bb = sel.dataset.lado === 'a' ? b : sel; sel.classList.remove('sel'); sel = null; const ia = +a.dataset.i, ib = +bb.dataset.i; const ok = ia === ib; let pts = 0;
    if (ok) { pts = miniBien(PTS.item, !falloCon.has(ia)); hechos++; const c = PAL[(hechos - 1) % PAL.length]; [a, bb].forEach((x) => { x.classList.add('done'); x.style.background = c; x.disabled = true; }); msg.innerHTML = ''; if (pares[ia].ex) msg.append(fb(true, '¡Pareja!', pares[ia].ex)); }
    else { miniMal(); falloCon.add(ia); [a, bb].forEach((x) => { x.classList.remove('shake'); void x.offsetWidth; x.classList.add('shake'); }); }
    reg.add('parejas', { estacion: st.id, item: 'p' + (ia + 1), pregunta: pares[ia].a, respuesta: pares[ib].b, correcta: pares[ia].b, acierto: ok ? 1 : 0, puntos: pts });
    $('miniProg').textContent = `${hechos} de ${n} parejas`; miniBar(hechos / n);
    if (hechos >= n) { MINI.busy = true; const f = btn('Ver resultado ›'); f.onclick = () => miniFin(st, falloCon.size ? `Uniste todo con ${falloCon.size} ${falloCon.size === 1 ? 'tropiezo' : 'tropiezos'}` : '¡Todas a la primera!'); msg.append(f); }
  }
}
function memoria(st, pares) {
  const n = pares.length; miniAbrir(st, n); const body = $('miniBody'); let abiertas = [], hechos = 0, intentos = 0;
  $('miniInst').textContent = st.instruccion || INSTR.memoria;
  const grid = el('div', 'mmem'); grid.style.setProperty('--cols', n * 2 > 12 ? 4 : n * 2 > 6 ? 4 : 3); const msg = el('div'); body.append(grid, msg);
  const cartas = shuffle(pares.flatMap((p, i) => [{ i, t: p.a, l: 'a' }, { i, t: p.b, l: 'b' }]));
  const bs = cartas.map((c) => { const b = el('button', 'mmc ' + c.l); b.type = 'button'; b.innerHTML = '<span class="q">?</span>'; b.append(el('span', 'tx', c.t)); b.onclick = () => voltear(b, c); grid.append(b); return b; });
  $('miniProg').textContent = `0 de ${n} parejas`;
  function voltear(b, c) {
    if (MINI.busy || b.classList.contains('up')) return; sfx.tap(); b.classList.add('up'); abiertas.push([b, c]); if (abiertas.length < 2) return;
    intentos++; const [[b1, c1], [b2, c2]] = abiertas; abiertas = []; const ok = c1.i === c2.i && c1.l !== c2.l;
    reg.add('parejas', { estacion: st.id, item: 'p' + (c1.i + 1), pregunta: c1.t, respuesta: c2.t, correcta: c1.l === 'a' ? pares[c1.i].b : pares[c1.i].a, acierto: ok ? 1 : 0, detalle: 'memoria' });
    if (ok) { hechos++; miniBien(PTS.item); [b1, b2].forEach((x) => x.classList.add('done')); msg.innerHTML = ''; if (pares[c1.i].ex) msg.append(fb(true, '¡Pareja!', pares[c1.i].ex)); $('miniProg').textContent = `${hechos} de ${n} parejas`; miniBar(hechos / n);
      if (hechos >= n) { MINI.aciertos = intentos - n <= Math.ceil(n / 2) ? n : intentos - n <= n ? Math.ceil(n * 0.7) : Math.ceil(n * 0.4); const f = btn('Ver resultado ›'); f.onclick = () => miniFin(st, `Encontraste las ${n} parejas en ${intentos} intentos`); msg.append(f); } }
    else { miniMal(); MINI.busy = true; setTimeout(() => { [b1, b2].forEach((x) => x.classList.remove('up')); MINI.busy = false; }, 1000); }
  }
}

// ---------- verdadero o falso ----------
const esV = (v) => v === true || /^(v|s|true|1)/i.test(String(v).trim());
function startVF(st) {
  const af = shuffle((st.afirmaciones || []).filter((a) => a && a.t)).slice(0, 15); miniAbrir(st, af.length); const body = $('miniBody'); let k = 0, quedan = null; const lim = clamp(+st.tiempo || 15, 5, 60);
  const q = el('div', 'encq'); const spk = speakBtn(() => af[k] ? af[k].t : ''); const row = el('div', 'mvf'); const bv = btn('Verdadero', 'big mv'), bf = btn('Falso', 'big mf'); row.append(bv, bf); const res = el('div'); body.append(q, spk, row, res);
  bv.onclick = () => resp(true); bf.onclick = () => resp(false);
  function draw() { res.innerHTML = ''; MINI.busy = false; if (k >= af.length) return miniFin(st); $('miniProg').textContent = `Afirmación ${k + 1} de ${af.length}`; miniBar(k / af.length); q.textContent = af[k].t; bv.disabled = bf.disabled = false; bv.className = 'big mv'; bf.className = 'big mf'; quedan = miniTimer(lim, () => resp(null)); }
  function resp(v) {
    if (MINI.busy) return; MINI.busy = true; const r = quedan ? quedan() : 0; miniStop(); MINI.key = teclas; const A = af[k]; const real = esV(A.v); const ok = v === real; let g = 0;
    if (ok) g = miniBien(PTS.item + Math.round(r * 2)); else miniMal();
    bv.disabled = bf.disabled = true; (real ? bv : bf).classList.add('good'); if (v !== null && !ok) (v ? bv : bf).classList.add('badopt');
    reg.add('vf', { estacion: st.id, item: 'a' + (k + 1), pregunta: A.t, respuesta: v === null ? '(sin respuesta)' : (v ? 'Verdadero' : 'Falso'), correcta: real ? 'Verdadero' : 'Falso', acierto: ok ? 1 : 0, segundos: +(lim - r).toFixed(1), puntos: g });
    const nx = btn(k < af.length - 1 ? 'Siguiente ›' : 'Ver resultado ›'); nx.onclick = () => { k++; draw(); };
    res.append(fb(ok, ok ? `¡Correcto! +${g}` : (v === null ? `Se acabó el tiempo. Era ${real ? 'verdadera' : 'falsa'}.` : `No. Es ${real ? 'verdadera' : 'falsa'}.`), A.ex || ''), nx); setTimeout(() => nx.focus && nx.focus(), 30);
  }
  function teclas(e) { const kk = e.key.toLowerCase(); if (!MINI.busy && (kk === 'v' || kk === 'arrowleft')) resp(true); else if (!MINI.busy && (kk === 'f' || kk === 'arrowright')) resp(false); else if (kk === 'enter') { const b = res.querySelector('button'); if (b) b.click(); } }
  MINI.key = teclas; draw();
}

// ---------- completar el texto ----------
function partesTexto(t) { const out = []; const re = /\[([^\]]+)\]/g; let m, i = 0; while ((m = re.exec(t))) { if (m.index > i) out.push({ t: t.slice(i, m.index) }); out.push({ h: m[1].trim() }); i = re.lastIndex; } if (i < t.length) out.push({ t: t.slice(i) }); return out; }
function startCompletar(st) {
  const P = partesTexto(String(st.texto || '')); const H = P.filter((p) => p.h); miniAbrir(st, H.length); const body = $('miniBody'); let intento = 1, cur = 0;
  const huecos = []; const txt = el('div', 'mtext'); const bank = el('div', 'mbank'); const res = el('div'); const rev = btn('Revisar'); rev.disabled = true;
  P.forEach((p) => { if (!p.h) { String(p.t).split('\n').forEach((s, j) => { if (j) txt.append(el('br')); txt.append(document.createTextNode(s)); }); return; }
    const b = el('button', 'mhole'); b.type = 'button'; const h = { b, ok: p.h, w: null, fijo: false }; b.onclick = () => { if (h.fijo) return; if (h.w) devolver(h); cur = huecos.indexOf(h); marca(); }; huecos.push(h); txt.append(b); });
  const fichas = shuffle([...H.map((p) => p.h), ...(st.extras || []).filter(Boolean)]).map((w) => { const b = el('button', 'mchip', w); b.type = 'button'; b.onclick = () => poner(b); bank.append(b); return b; });
  body.append(txt, speakBtn(() => P.map((p) => p.t || '…').join('')), el('div', 'hint', 'Banco de palabras'), bank, rev, res);
  function marca() { huecos.forEach((h, i) => { h.b.classList.toggle('cur', i === cur && !h.fijo); h.b.textContent = h.w ? h.w.textContent : ' '; }); rev.disabled = huecos.some((h) => !h.w); $('miniProg').textContent = `${huecos.filter((h) => h.w).length} de ${huecos.length} espacios`; miniBar(huecos.filter((h) => h.w).length / huecos.length); }
  function devolver(h) { h.w.hidden = false; h.w = null; }
  function poner(ch) { if (MINI.busy) return; sfx.tap(); let h = huecos[cur]; if (!h || h.fijo) h = huecos.find((x) => !x.w && !x.fijo); if (!h) return; if (h.w) devolver(h); h.w = ch; ch.hidden = true; const sig = huecos.findIndex((x) => !x.w && !x.fijo); cur = sig >= 0 ? sig : huecos.indexOf(h); marca(); }
  rev.onclick = () => {
    let bien = 0; const malos = [];
    huecos.forEach((h, i) => { if (h.fijo) return; const ok = norm(h.w.textContent) === norm(h.ok);
      reg.add('completar', { estacion: st.id, item: 'h' + (i + 1), pregunta: contexto(i), respuesta: h.w.textContent, correcta: h.ok, acierto: ok ? 1 : 0, detalle: 'intento ' + intento });
      if (ok) { h.fijo = true; h.b.classList.add('good'); bien++; if (intento === 1) MINI.aciertos++; miniSum(intento === 1 ? PTS.item : Math.round(PTS.item / 2)); } else { malos.push(h); h.b.classList.add('badopt'); } });
    res.innerHTML = ''; huecos.forEach((h) => h.b.classList.remove('cur'));
    if (!malos.length || intento >= 2) {
      malos.forEach((h) => { h.b.textContent = h.ok; h.b.classList.remove('badopt'); h.b.classList.add('fix'); h.fijo = true; });
      if (malos.length) miniMal(); else sfx.ok(); MINI.busy = true; rev.hidden = true; bank.hidden = true;
      const f = btn('Ver resultado ›'); f.onclick = () => miniFin(st, `${MINI.aciertos} de ${huecos.length} espacios a la primera`);
      res.append(fb(!malos.length, malos.length ? 'Las palabras correctas quedaron marcadas.' : '¡Texto completo!', st.ex || ''), f); return; }
    miniMal(); intento = 2; res.append(fb(false, `${bien} bien. Corrige ${malos.length === 1 ? 'el espacio rojo' : 'los ' + malos.length + ' espacios rojos'} y revisa otra vez.`, ''));
    setTimeout(() => { malos.forEach((h) => { h.b.classList.remove('badopt'); devolver(h); }); cur = huecos.indexOf(malos[0]); marca(); }, 900);
  };
  function contexto(i) { let n = 0, s = ''; for (const p of P) { if (p.h) { if (n === i) return (s.slice(-50) + ' ___').trim(); n++; s += p.h; } else s += p.t; } return ''; }
  MINI.key = (e) => { if (e.key === 'Enter' && !rev.disabled && !rev.hidden) rev.click(); };
  marca();
}
function norm(s) { return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').trim().toLowerCase(); }

// ---------- carrera en 2D (equipos sin 3D o docente que lo prefiere) ----------
function startCarrera2D(st) {
  const Q = shuffle((st.preguntas || []).filter((q) => q && q.q && q.ok)).slice(0, 10); const F = (st.fuentes || []).filter((f) => f && f.q && f.ok); const lim = clamp(+st.tiempo || 15, 8, 40);
  miniAbrir(st, Q.length); const body = $('miniBody'); let k = 0, cal = 0, quedan = null;
  function draw() {
    body.innerHTML = ''; MINI.busy = false; if (k >= Q.length) { const r = MINI.aciertos / Math.max(1, Q.length); miniStop(); voz.stop(); terminarEstacion(st, { puntos: MINI.puntos, estrellas: r >= 0.8 ? 3 : r >= 0.5 ? 2 : 1, segundos: seg(), msg: `${MINI.aciertos} de ${Q.length} aciertos` }); return; }
    const q = Q[k]; $('miniProg').textContent = `Ronda ${k + 1} de ${Q.length}`; miniBar(k / Q.length); const opts = shuffle([q.ok, ...(q.bad || []).filter(Boolean)].slice(0, 4));
    if (q.tag) body.append(el('span', 'qtag', q.tag)); body.append(el('div', 'encq', q.q), speakBtn(() => q.q)); const box = el('div', 'lopts'); const res = el('div'); body.append(box, res);
    const bs = opts.map((o, i) => { const c = COLORES[i]; const b = el('button', 'opt'); b.type = 'button'; b.innerHTML = `<span class="sw" style="background:${c.css}">${SHAPE_SVG[c.shape]}</span>`; b.append(el('span', 'ot', o)); b.onclick = () => resp(i); box.append(b); return b; });
    const t0 = Date.now(); quedan = miniTimer(lim, () => resp(-1));
    function resp(i) {
      if (MINI.busy) return; MINI.busy = true; const r = quedan(); miniStop(); const okI = opts.indexOf(q.ok); const ok = i === okI; let g = 0;
      bs.forEach((b, j) => { b.disabled = true; b.classList.toggle('good', j === okI); b.classList.toggle('dim', j !== okI && j !== i); }); if (i >= 0 && !ok) bs[i].classList.add('badopt');
      if (ok) { const bonus = Math.round(r * PTS.rapidez); MINI.racha++; g = PTS.acierto + bonus + (MINI.racha % 3 === 0 ? PTS.rachaCarrera : 0); MINI.aciertos++; miniSum(g); sfx.ok(); } else miniMal();
      reg.add('carrera', { estacion: st.id, item: 'r' + (k + 1), pregunta: q.q, respuesta: i >= 0 ? opts[i] : '(sin respuesta)', correcta: q.ok, acierto: ok ? 1 : 0, segundos: +((Date.now() - t0) / 1000).toFixed(1), puntos: g, detalle: (q.tag || '') + ' · 2D' });
      res.append(fb(ok, ok ? `¡Correcto! +${g}` : (i < 0 ? '¡Se acabó el tiempo!' : 'Esa no era.'), q.ex || ''));
      if (!ok && F.length) { const b = btn('Ir al Archivo ›'); b.onclick = () => calabozo(); res.append(b); setTimeout(() => b.focus && b.focus(), 30); }
      else { const b = btn(k < Q.length - 1 ? 'Siguiente ronda ›' : 'Ver resultado ›'); b.onclick = () => { k++; draw(); }; res.append(b); setTimeout(() => b.focus && b.focus(), 30); }
    }
    MINI.key = (e) => { const n = parseInt(e.key, 10); if (!MINI.busy && n >= 1 && n <= opts.length) bs[n - 1].click(); else if (e.key === 'Enter') { const b = res.querySelector('button'); if (b) b.click(); } };
  }
  function calabozo() {
    const f = F[cal++ % F.length]; body.innerHTML = ''; MINI.busy = false; $('miniProg').textContent = 'El Archivo';
    const box = el('div', 'mcal'); box.append(el('div', 'baloo', '¡Caíste al agua! Mira una fuente para volver.'), el('div', 'hint', 'FUENTE PRIMARIA'), el('div', 'baloo', f.src || 'Fuente')); if (f.autor) box.append(el('div', 'hint', f.autor));
    const fr = String(f.fragmento || '').trim(); box.append(el('div', 'ph' + (fr ? ' real' : ''), fr ? '«' + fr + '»' : '[Fragmento transcrito del documento: lo agrega la docente]'));
    body.append(box, el('div', 'encq', f.q)); const lo = el('div', 'lopts'); const res = el('div'); body.append(lo, res);
    shuffle([f.ok, ...(f.bad || []).filter(Boolean)]).forEach((o) => { const b = el('button', 'eopt', o); b.type = 'button'; b.onclick = () => { if (MINI.busy) return; MINI.busy = true; const ok = o === f.ok; lo.querySelectorAll('button').forEach((x) => { x.disabled = true; if (x.textContent === f.ok) x.classList.add('on'); }); if (ok) { miniSum(PTS.calabozo); sfx.ok(); } else sfx.bad();
      reg.add('calabozo', { estacion: st.id, pregunta: f.q, respuesta: o, correcta: f.ok, acierto: ok ? 1 : 0, puntos: ok ? PTS.calabozo : 0, detalle: f.src || '' });
      res.append(fb(ok, ok ? `¡Correcto! +${PTS.calabozo}` : `La respuesta era: ${f.ok}.`, f.limite ? 'Ojo con lo que NO dice: ' + f.limite : '')); const nx = btn(k < Q.length - 1 ? 'Volver a la carrera ›' : 'Ver resultado ›'); nx.onclick = () => { k++; draw(); }; res.append(nx); }; lo.append(b); });
    MINI.key = (e) => { if (e.key === 'Enter') { const b = res.querySelector('button'); if (b) b.click(); } };
  }
  draw();
}

// ---------- puente del tiempo en 2D ----------
function startPuente2D(st) {
  const H = (st.hechos || []).filter((h) => h && h.n).slice(0, 6); const n = H.length; miniAbrir(st, 1); const body = $('miniBody'); let fails = 0; const slots = new Array(n).fill(-1); const fijo = new Array(n).fill(false);
  let tray = shuffle(H.map((_, i) => i)); if (n > 1 && tray.every((v, i) => v === i)) tray.reverse();
  const sl = el('div', 'mslots'); const tr = el('div', 'mtray'); const res = el('div'); const go = btn('Cruzar el puente'); body.append(el('div', 'hint', 'Del más antiguo (1) al más reciente'), sl, el('div', 'hint', 'Tablas por ubicar'), tr, go, res);
  function draw() {
    sl.innerHTML = ''; tr.innerHTML = ''; slots.forEach((h, k) => { const b = el('button', 'mslot' + (h >= 0 ? ' full' : '') + (fijo[k] ? ' good' : '')); b.type = 'button'; b.append(el('span', 'mn', String(k + 1)), el('span', '', h >= 0 ? H[h].n : '')); if (fijo[k] && H[h].f) b.append(el('span', 'mfch', H[h].f));
      b.onclick = () => { if (h < 0 || fijo[k] || MINI.busy) return; sfx.tap(); slots[k] = -1; tray.push(h); draw(); }; sl.append(b); });
    tray.forEach((h, j) => { const b = el('button', 'mchip', H[h].n); b.type = 'button'; b.onclick = () => { if (MINI.busy) return; const k = slots.indexOf(-1); if (k < 0) return; sfx.tap(); slots[k] = h; tray.splice(j, 1); draw(); }; tr.append(b); });
    go.disabled = slots.includes(-1) || MINI.busy; $('miniProg').textContent = `${slots.filter((x) => x >= 0).length} de ${n} tablas`; miniBar(slots.filter((x) => x >= 0).length / n);
  }
  go.onclick = () => {
    res.innerHTML = ''; for (let k = 0; k < n; k++) { if (slots[k] === k) { fijo[k] = true; continue; }
      fails++; sfx.bad(); const pi = slots[k]; const pst = H[pi].pista; reg.add('puente', { estacion: st.id, item: 'lugar ' + (k + 1), pregunta: `Lugar ${k + 1}`, respuesta: H[pi].n, correcta: H[k].n, acierto: 0, detalle: '2D' });
      slots[k] = -1; tray.push(pi); draw(); res.append(fb(false, `¡La tabla ${k + 1} se rompió y caíste al río! Esa tabla volvió a la bandeja.`, pst ? 'Pista: ' + pst : '')); return; }
    MINI.busy = true; const g = Math.max(PTS.minimoPuente, PTS.puente - PTS.caida * fails); MINI.aciertos = 1; miniSum(g); sfx.ok(); draw();
    reg.add('puente', { estacion: st.id, pregunta: 'Cruce completo', acierto: 1, puntos: g, valor: fails, detalle: `${fails} caídas · 2D` });
    const f = btn('Ver resultado ›'); f.onclick = () => { miniStop(); terminarEstacion(st, { puntos: MINI.puntos, estrellas: fails === 0 ? 3 : fails === 1 ? 2 : 1, segundos: seg(), msg: fails ? `Cruzaste con ${fails} ${fails === 1 ? 'caída' : 'caídas'}` : '¡Cruce perfecto!' }); };
    res.append(fb(true, fails ? '¡Cruzaste! Mira las fechas de cada hecho.' : '¡Cruce perfecto! Mira las fechas de cada hecho.', ''), f);
  };
  draw();
}

// ---------- material de estudio del módulo ----------
function abrirEstudio(mi, desde) {
  if (bloqueoMedicion()) { const b = estacionBloqueo(); toast(`Los materiales se abren cuando termines «${b.titulo || 'la prueba inicial'}»`, '#1D4ED8', 2600); return; }
  const m = MODS[mi]; if (!m) return; voz.stop(); showPanel(['estudio']); $('eTitle').textContent = `Módulo ${m.n}${m.titulo ? ': ' + m.titulo : ''}`;
  const b = $('eBody'); b.innerHTML = ''; if (m.objetivo) { b.append(el('div', 'hint', 'LO QUE VAS A APRENDER'), el('div', 'ltext', m.objetivo)); }
  if (!m.material.length) b.append(el('div', 'hint', 'Tu docente todavía no ha agregado material para este módulo.'));
  m.material.forEach((x, j) => { const c = el('div', 'emat' + (x.tipo === 'fuente' ? ' efuente' : ''));
    if (x.tipo === 'fuente') c.append(el('span', 'qtag', 'FUENTE PRIMARIA'));
    c.append(el('div', 'baloo', x.titulo || (x.tipo === 'video' ? 'Video' : x.tipo === 'enlace' ? 'Enlace' : x.tipo === 'linea' ? 'Línea de tiempo' : x.tipo === 'fuente' ? 'Fuente primaria' : 'Lectura')));
    if (x.tipo === 'linea') { lineaTiempo(c, x, m); b.append(c); return; }
    if (x.tipo === 'fuente') { if (x.referencia) c.append(el('div', 'eref', x.referencia)); if (!String(x.texto || '').trim()) c.append(el('div', 'ltext efrag', '[Fragmento transcrito del documento: lo agrega la docente]')); }
    if (x.tipo === 'fuente' && x.texto) { String(x.texto).split(/\n{2,}/).forEach((p) => c.append(el('div', 'ltext efrag', p))); c.append(speakBtn(() => x.texto)); }
    if (x.tipo === 'fuente' && x.guia) c.append(el('div', 'qex', x.guia));
    else if (x.texto) String(x.texto).split(/\n{2,}/).forEach((p) => c.append(el('div', 'ltext', p)));
    if (x.texto && x.tipo !== 'fuente') c.append(speakBtn(() => (x.titulo ? x.titulo + '. ' : '') + x.texto));
    const url = String(x.url || '').trim(); if (/^https?:\/\//i.test(url)) { const a = el('a', 'big elink', x.tipo === 'video' ? 'Ver el video (necesita internet)' : 'Abrir el enlace (necesita internet)'); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.onclick = () => reg.add('material', { estacion: '', item: m.id, pregunta: x.titulo || '', detalle: 'abrió enlace' }); c.append(a); }
    b.append(c); });
  reg.add('material', { item: m.id, pregunta: m.titulo, detalle: desde || 'ruta', valor: m.material.length }); MINI.estudioDesde = desde;
}
// línea de tiempo interactiva: los hitos se abren al tocarlos y se pueden ordenar de más antiguo a más reciente
function lineaTiempo(c, x, m) { const hs = (x.hitos || []).filter((h) => h && (h.titulo || h.fecha)); if (x.texto) c.append(el('div', 'hint', x.texto));
  const ol = el('ol', 'tline'); const vistos = new Set();
  hs.forEach((h, k) => { const li = el('li'); const bt = el('button', 'thito'); bt.type = 'button'; bt.setAttribute('aria-expanded', 'false'); bt.append(el('b', '', h.fecha || ''), el('span', '', h.titulo || ''));
    const det = el('div', 'tdet'); det.hidden = true; if (h.texto) det.append(el('div', 'ltext', h.texto)); if (h.texto) det.append(speakBtn(() => `${h.fecha || ''}. ${h.titulo || ''}. ${h.texto}`));
    bt.onclick = () => { det.hidden = !det.hidden; bt.setAttribute('aria-expanded', String(!det.hidden)); li.classList.toggle('open', !det.hidden); if (!det.hidden && !vistos.has(k)) { vistos.add(k); if (vistos.size === hs.length) reg.add('material', { item: m.id, pregunta: x.titulo || 'Línea de tiempo', detalle: 'línea de tiempo completa', valor: hs.length }); } };
    li.append(bt, det); ol.append(li); });
  c.append(ol); }
$('eClose').onclick = () => { voz.stop(); irRuta(); };
$('eBack').onclick = () => $('eClose').onclick();

// ---------- museo en 2D (equipos sin 3D): las mismas salas como lectura ----------
function startMuseo2D(st) {
  miniAbrir(st, SITIOS.length); $('miniInst').textContent = 'Lee cada sala hasta el final. Este equipo no muestra 3D, así que el museo se recorre como lectura.'; $('miniInst').hidden = false;
  const body = $('miniBody'); const vistas = new Set(); let sala = 0, parte = 0;
  function draw() {
    body.innerHTML = ''; const s = SITIOS[sala]; const n = s.texto.length; if (parte >= n - 1) vistas.add(sala);
    $('miniProg').textContent = `Sala ${sala + 1} de ${SITIOS.length} · ${vistas.size} leídas`; miniBar(vistas.size / SITIOS.length);
    body.append(el('span', 'qtag', [s.lugar, s.fecha].filter(Boolean).join(' · ')), el('div', 'encq', s.nombre), el('div', 'hint', `Parte ${parte + 1} de ${n}`), el('div', 'ltext', s.texto[parte]), speakBtn(() => s.texto[parte]));
    if (parte >= n - 1 && s.piensa) body.append(el('div', 'qex', 'Para pensar: ' + s.piensa));
    const row = el('div', 'row2'); const bk = btn('‹ Atrás', 'pbtn'); bk.disabled = sala === 0 && parte === 0; bk.onclick = () => { if (parte > 0) parte--; else { sala--; parte = 0; } draw(); };
    const nx = btn(parte < n - 1 ? 'Seguir leyendo ›' : (sala < SITIOS.length - 1 ? 'Siguiente sala ›' : 'Terminar el museo'));
    nx.onclick = () => { sfx.tap(); if (parte < n - 1) parte++; else if (sala < SITIOS.length - 1) { sala++; parte = 0; } else return fin(); draw(); };
    row.append(bk, nx); body.append(row);
  }
  function fin() { const n = vistas.size, tot = SITIOS.length; reg.add('museo', { estacion: st.id, valor: n, detalle: `${n} de ${tot} salas leídas · 2D` }); miniStop(); voz.stop();
    terminarEstacion(st, { puntos: Math.round(PTS.museo * Math.max(1, n)), estrellas: n >= tot ? 3 : n >= 3 ? 2 : 1, segundos: seg(), msg: `${n} de ${tot} salas leídas` }); }
  draw();
}
