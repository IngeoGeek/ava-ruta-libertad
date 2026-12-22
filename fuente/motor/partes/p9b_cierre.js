// ================== cierre de módulo: cápsula de resumen, ideas clave, repaso de errores y pregunta para pensar ==================
// Los errores de cada estación se guardan en PROG.err[idEstacion] (ver anotarError en p7a). El cierre los reúne y da otra oportunidad.
function confeti(n = 70) {
  try { if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) { }
  let box = $('confeti'); if (!box) { box = el('div'); box.id = 'confeti'; box.setAttribute('aria-hidden', 'true'); document.body.append(box); }
  const C = ['#FFC83D', '#FF5FA2', '#22A35A', '#2F6BFF', '#9B5DE5', '#F97316', '#fff'];
  for (let i = 0; i < n; i++) { const p = el('i'); const x = Math.random() * 100, d = 1.6 + Math.random() * 1.6, r = Math.random() * 720 - 360, dx = Math.random() * 30 - 15;
    p.style.cssText = `left:${x}vw;background:${C[i % C.length]};animation-duration:${d}s;animation-delay:${Math.random() * 0.35}s;--dx:${dx}vw;--r:${r}deg;width:${6 + Math.random() * 7}px;height:${8 + Math.random() * 8}px`;
    box.append(p); setTimeout(() => p.remove(), (d + 0.5) * 1000); }
}
const estById = (id) => ESTACIONES.concat(LIBRES).find((e) => e.id === id);
// Arma una nueva oportunidad para un error: opciones, respuesta correcta y explicación, sacadas de la estación original.
function repasoDe(s, e) {
  const R = { q: e.q, ok: e.ok, opts: [], ex: '', tipo: e.tipo, est: s ? s.titulo || TIPO_TXT[s.tipo] : '' }; if (!s) return R;
  const conBad = (Q) => { if (Q) { R.opts = shuffle([Q.ok, ...(Q.bad || []).filter(Boolean)].slice(0, 4)); R.ex = Q.ex || ''; } };
  if (e.tipo === 'lectura' || e.tipo === 'carrera') conBad(preguntasDe(s).find((Q) => Q.q === e.q) || (s.preguntas || []).find((Q) => Q.q === e.q));
  else if (e.tipo === 'calabozo') conBad((s.fuentes || []).find((F) => F.q === e.q));
  else if (e.tipo === 'vf') { const A = (s.afirmaciones || []).find((a) => a.t === e.q); R.opts = ['Verdadero', 'Falso']; R.ex = A ? A.ex || '' : ''; R.q = '¿Verdadero o falso? ' + e.q; }
  else if (e.tipo === 'cestas') { const it = (s.items || []).find((x) => x.t === e.q); R.opts = (s.cestas || []).map((c) => c.nombre).filter(Boolean); R.ex = it ? it.ex || '' : ''; R.q = '¿En qué cesta va? ' + e.q; }
  else if (e.tipo === 'parejas') { const P = (s.pares || []).filter((p) => p && p.a && p.b); const par = P.find((p) => p.a === e.q || p.b === e.q);
    if (par) { const lado = par.a === e.q ? 'b' : 'a'; R.ok = par[lado]; R.opts = shuffle([par[lado], ...shuffle(P.filter((p) => p !== par).map((p) => p[lado])).slice(0, 3)]); R.ex = par.ex || ''; R.q = '¿Cuál es la pareja de «' + e.q + '»?'; } }
  else if (e.tipo === 'completar') { const H = partesTexto(String(s.texto || '')).filter((p) => p.h).map((p) => p.h); R.opts = shuffle([e.ok, ...shuffle([...H, ...(s.extras || [])].filter((w) => w && norm(w) !== norm(e.ok))).slice(0, 3)]); R.ex = s.ex || ''; R.q = 'Completa: ' + e.q; }
  else if (e.tipo === 'aventura') { const d = decisionesDe(s).find((x) => x.q === e.q) || (s.idea && s.idea.q === e.q ? s.idea : null); if (d) { R.opts = shuffle([d.ok, ...d.bad]); R.ex = d.ex || ''; if (s.nivel === 'rumores' && d !== s.idea) R.q = '¿Qué documento desmiente esto? ' + e.q; } }
  else if (e.tipo === 'cadena') conBad((s.eslabones || []).find((x) => x.q === e.q));
  else if (e.tipo === 'balsa') { const c = (s.cajas || []).find((x) => x.t === e.q); if (c) { R.opts = (s.orillas || []).concat('Las dos orillas'); R.ex = c.ex || ''; R.q = '¿Quién pudo decir «' + e.q + '»?'; } else conBad((s.pruebas || []).find((x) => x.q === e.q)); }
  else if (e.tipo === 'lente') { const x = (s.elementos || []).find((y) => y.t === e.q); if (x) { const ep = s.epocas || ['Antes', 'Después']; R.opts = ['Cambió', 'Siguió igual', 'Cambió solo para algunos']; R.ex = x.ex || ''; R.q = `${x.t}. ${ep[0]}: ${x.antes} ${ep[1]}: ${x.despues}`; } else conBad(((s.elementos || []).find((y) => y.para && y.para.q === e.q) || {}).para); }
  if (!R.opts.includes(R.ok)) R.opts = []; return R;
}
// Sin errores en el módulo: retos de interpretación de las lecturas y carreras del módulo.
function retosDe(ests) { const out = [];
  ests.forEach((s) => { if (s.tipo !== 'lectura' && s.tipo !== 'carrera') return; preguntasDe(s).forEach((Q) => { if (Q.bad && Q.bad.length && !/HECHOS|L[IÍ]NEA|PERSONAJES/i.test(Q.tag || '')) out.push({ q: Q.q, ok: Q.ok, opts: shuffle([Q.ok, ...Q.bad].slice(0, 4)), ex: Q.ex || '', tipo: s.tipo, est: s.titulo || TIPO_TXT[s.tipo], tag: Q.tag || '' }); }); });
  return shuffle(out).slice(0, 3); }

function startCierre(st) {
  const mi = st._mod; const mod = MODS[mi]; const ests = ESTACIONES.filter((e) => e._mod === mi && e.id !== st.id && e.tipo !== 'encuesta' && e.tipo !== 'cierre');
  const errs = []; ests.forEach((s) => ((PROG.err || {})[s.id] || []).forEach((e) => errs.push(repasoDe(s, e))));
  const reto = !errs.length; const items = (reto ? retosDe(ests) : errs).slice(0, 6);
  const slides = (st.diapositivas || []).filter((d) => d && (d.titulo || d.texto)); const video = String(st.video || '').trim();
  const ideas = (st.ideas || []).filter((x) => x && x.t); const pensar = String(st.pensar || '').trim();
  const pasos = []; if (video || slides.length) pasos.push('capsula'); if (ideas.length) pasos.push('ideas'); if (items.length) pasos.push('repaso'); if (pensar) pasos.push('pensar'); pasos.push('fiesta');
  miniAbrir(st, items.length); const body = $('miniBody'); let p = 0; let reflexion = '';
  const NOM = { capsula: 'Cápsula de resumen', ideas: 'Ideas clave', repaso: reto ? 'Reto para pensar' : 'Repasa tus errores', pensar: 'Pregunta para pensar', fiesta: '¡Módulo terminado!' };
  function cab() { body.innerHTML = ''; MINI.busy = false; voz.stop(); MINI.key = null; $('miniProg').textContent = `Paso ${p + 1} de ${pasos.length} · ${NOM[pasos[p]]}`; miniBar(p / (pasos.length - 1 || 1));
    const dots = el('div', 'cpasos'); pasos.forEach((x, k) => dots.append(el('span', k < p ? 'hecho' : k === p ? 'cur' : '', String(k + 1)))); body.append(dots); }
  function sig(txt = 'Seguir ›') { const b = btn(txt); b.onclick = () => { sfx.tap(); p++; draw(); }; return b; }
  function draw() { cab(); const k = pasos[p]; if (k === 'capsula') capsula(); else if (k === 'ideas') verIdeas(); else if (k === 'repaso') repaso(); else if (k === 'pensar') verPensar(); else fiesta(); }

  // ---- 1. cápsula: video del módulo; si no hay video o no carga, presentación narrada ----
  function capsula() {
    const t0 = Date.now(); body.append(el('div', 'encq', mod && mod.titulo ? `Resumen: ${mod.titulo}` : 'Resumen del módulo'));
    const zona = el('div', 'ccaps'); body.append(zona); let vio = 0;
    const irSlides = () => { zona.innerHTML = ''; presentacion(zona, (n) => { vio = Math.max(vio, n); }); };
    if (video) { const v = el('video', 'cvid'); v.controls = true; v.setAttribute('playsinline', ''); v.preload = 'metadata'; v.src = video;
      v.addEventListener('timeupdate', () => { if (v.duration) vio = Math.max(vio, v.currentTime / v.duration); });
      v.addEventListener('error', () => { if (slides.length) { irSlides(); toast('El video no cargó: te mostramos la presentación', '#1D4ED8', 2200); } else zona.append(el('div', 'hint', 'Este video necesita internet.')); });
      zona.append(v); if (slides.length) { const alt = btn('Ver como presentación', 'pbtn'); alt.onclick = () => { try { v.pause(); } catch (e) { } irSlides(); alt.remove(); }; body.append(alt); } }
    else irSlides();
    const go = sig('Ya la vi, seguir ›'); const sal = go.onclick; go.onclick = () => { reg.add('capsula', { estacion: st.id, valor: Math.round(vio * 100), detalle: video ? 'video' : 'presentación', segundos: Math.round((Date.now() - t0) / 1000) }); miniSum(Math.round(PTS.item * (0.5 + vio))); sal(); };
    body.append(go);
  }
  function presentacion(zona, avance) {
    let i = 0, auto = false, h = 0; const sl = el('div', 'cslide'); const nav = el('div', 'row2'); const bk = btn('‹', 'pbtn'), play = btn('▶ Reproducir', 'pbtn cplay'), nx = btn('›', 'pbtn'); nav.append(bk, play, nx);
    const pts = el('div', 'cdots'); zona.append(sl, pts, nav);
    function pinta() { sl.innerHTML = ''; const d = slides[i]; sl.className = 'cslide'; void sl.offsetWidth; sl.className = 'cslide in';
      sl.append(el('div', 'cnum', `${i + 1} / ${slides.length}`)); if (d.titulo) sl.append(el('div', 'baloo ctit', d.titulo)); if (d.texto) sl.append(el('div', 'ctxt', d.texto));
      pts.innerHTML = ''; slides.forEach((_, k) => pts.append(el('i', k === i ? 'on' : ''))); bk.disabled = i === 0; nx.disabled = i === slides.length - 1; avance((i + 1) / slides.length); }
    function decir() { clearTimeout(h); const d = slides[i]; const t = [d.titulo, d.texto].filter(Boolean).join('. ');
      const siguiente = () => { if (!auto) return; if (i < slides.length - 1) { i++; pinta(); decir(); } else parar(); };
      if (voz.ok()) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'es-CO'; const vv = speechSynthesis.getVoices().find((x) => /^es/i.test(x.lang)); if (vv) u.voice = vv; u.rate = 0.95; u.onend = () => { h = setTimeout(siguiente, 600); }; speechSynthesis.speak(u); return; } catch (e) { } }
      h = setTimeout(siguiente, Math.max(4000, t.length * 70)); }
    function parar() { auto = false; clearTimeout(h); voz.stop(); play.textContent = '▶ Reproducir'; }
    play.onclick = () => { if (auto) return parar(); auto = true; play.textContent = '❚❚ Pausa'; decir(); };
    bk.onclick = () => { if (i > 0) { i--; pinta(); if (auto) decir(); } }; nx.onclick = () => { if (i < slides.length - 1) { i++; pinta(); if (auto) decir(); } };
    let x0 = null; sl.addEventListener('pointerdown', (e) => { x0 = e.clientX; }); sl.addEventListener('pointerup', (e) => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (dx < -40) nx.onclick(); else if (dx > 40) bk.onclick(); });
    MINI.key = (e) => { if (e.key === 'ArrowRight') nx.onclick(); else if (e.key === 'ArrowLeft') bk.onclick(); };
    pinta();
  }

  // ---- 2. ideas clave: tarjetas que se voltean ----
  function verIdeas() {
    body.append(el('div', 'encq', 'Voltea las tarjetas: lo más importante del módulo'));
    const g = el('div', 'cideas'); let vistas = 0; const go = sig(); go.disabled = true;
    ideas.forEach((x, k) => { const c = el('button', 'cidea'); c.type = 'button'; c.style.animationDelay = (k * 0.12) + 's';
      const f = el('div', 'cfr'); f.append(el('span', 'cn', String(k + 1)), el('b', '', x.t)); const r = el('div', 'cbk', x.d || x.t); c.append(f, r);
      c.onclick = () => { const nueva = !c.classList.contains('vista'); c.classList.toggle('flip'); sfx.tap(); if (nueva) { c.classList.add('vista'); vistas++; miniSum(Math.round(PTS.item / 2)); voz.say(x.d || x.t); } go.disabled = vistas < ideas.length; };
      g.append(c); });
    body.append(g, el('div', 'hint', 'Toca cada tarjeta para leer la idea completa.'), go);
  }

  // ---- 3. repaso de errores, o reto de interpretación si no hubo errores ----
  function repaso() {
    let k = 0; const intro = reto ? '¡No tuviste errores en este módulo! Estas preguntas son para pensar un poco más.' : `Tuviste ${items.length === 1 ? 'un error' : items.length + ' errores'} en este módulo. Vamos a verlos con calma: ¿ahora sí?`;
    function uno() { cab(); body.append(el('div', 'hint cintro', intro)); const it = items[k]; $('miniProg').textContent += ` · ${k + 1} de ${items.length}`;
      const tg = el('div', 'row2'); tg.style.justifyContent = 'flex-start'; tg.style.gap = '6px'; tg.append(el('span', 'qtag', it.est)); if (it.tag) tg.append(el('span', 'qtag', it.tag)); body.append(tg);
      body.append(el('div', 'encq', it.q), speakBtn(() => it.q)); const res = el('div');
      const fin = () => { const nx = btn(k < items.length - 1 ? 'Siguiente ›' : 'Seguir ›'); nx.onclick = () => { k++; if (k < items.length) uno(); else { p++; draw(); } }; res.append(nx); setTimeout(() => nx.focus && nx.focus(), 30); };
      if (!it.opts.length) { body.append(fb(true, 'La respuesta correcta es: ' + it.ok, it.ex), res); fin(); return; }
      const box = el('div', 'lopts'); body.append(box, res);
      const bs = it.opts.map((o, i) => { const c = COLORES[i % COLORES.length]; const b = el('button', 'opt'); b.type = 'button'; b.innerHTML = `<span class="sw" style="background:${c.css}">${SHAPE_SVG[c.shape]}</span>`; b.append(el('span', 'ot', o));
        b.onclick = () => { if (MINI.busy) return; MINI.busy = true; const ok = o === it.ok; let g = 0; bs.forEach((x) => { x.disabled = true; const t = x.querySelector('.ot').textContent; x.classList.toggle('good', t === it.ok); x.classList.toggle('dim', t !== it.ok && x !== b); }); if (!ok) b.classList.add('badopt');
          if (ok) g = miniBien(PTS.item); else miniMal();
          reg.add('repaso', { estacion: st.id, item: 'r' + (k + 1), pregunta: it.q, respuesta: o, correcta: it.ok, acierto: ok ? 1 : 0, puntos: g, detalle: (reto ? 'reto · ' : 'error de ') + it.est });
          res.append(fb(ok, ok ? `¡Ahora sí! +${g}` : 'La respuesta correcta quedó en verde.', it.ex || (ok ? '' : 'Vuelve a leer el material de estudio de este módulo para reforzarlo.'))); fin(); };
        box.append(b); return b; });
      MINI.key = (e) => { const n = parseInt(e.key, 10); if (!MINI.busy && n >= 1 && n <= bs.length) bs[n - 1].click(); else if (e.key === 'Enter') { const b = res.querySelector('button'); if (b) b.click(); } };
    }
    uno();
  }

  // ---- 4. pregunta para pensar (respuesta libre, va al registro de la docente) ----
  function verPensar() {
    body.append(el('div', 'hint', 'NO HAY RESPUESTA ÚNICA'), el('div', 'encq', pensar), speakBtn(() => pensar));
    const ta = el('textarea', 'eta'); ta.maxLength = 500; ta.rows = 4; ta.placeholder = 'Escribe con tus palabras qué piensas y por qué'; ta.value = reflexion; body.append(ta);
    const go = btn('Guardar y seguir ›'); go.onclick = () => { const v = ta.value.trim().slice(0, 500); reflexion = v;
      if (v) { reg.add('reflexion', { estacion: st.id, pregunta: pensar, respuesta: v, valor: v.length }); if (v.length >= 15) miniSum(PTS.item * 2); }
      sfx.tap(); p++; draw(); };
    const sk = el('button', 'skip', 'Prefiero no responder'); sk.type = 'button'; sk.onclick = () => { p++; draw(); }; body.append(go, sk);
  }

  // ---- 5. celebración ----
  function fiesta() {
    miniBar(1); confeti(90); sfx.ok(); const pts = MINI.puntos + PTS.cierre;
    const c = el('div', 'cfin'); c.append(el('div', 'baloo cfint', `¡Terminaste el módulo ${mod ? mod.n : ''}!`));
    if (mod && mod.titulo) c.append(el('div', 'hint', mod.titulo));
    if (items.length) c.append(el('div', 'ltext', reto ? `Resolviste ${MINI.aciertos} de ${items.length} retos.` : `Corregiste ${MINI.aciertos} de ${items.length} errores.`));
    if (reflexion) c.append(el('div', 'qex', 'Tu idea quedó guardada para tu profe.'));
    body.append(c); const f = btn('Terminar módulo ›'); f.onclick = () => { miniStop(); voz.stop();
      const r = items.length ? MINI.aciertos / items.length : 1; reg.add('estacion_resumen', { estacion: st.id, valor: MINI.aciertos, detalle: `cierre: ${MINI.aciertos} de ${items.length} ${reto ? 'retos' : 'errores corregidos'}`, segundos: seg(), puntos: pts });
      terminarEstacion(st, { puntos: pts, estrellas: r >= 0.9 ? 3 : r >= 0.5 ? 2 : 1, segundos: seg(), msg: `Módulo ${mod ? mod.n : ''} terminado` }); };
    body.append(f); setTimeout(() => f.focus && f.focus(), 30);
  }
  draw();
}
