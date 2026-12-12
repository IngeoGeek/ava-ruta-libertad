// Pantallas HTML del AVA que no usan 3D: encuestas y lecturas.
export const $ = (id) => document.getElementById(id);
export function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
export function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// ---- lectura en voz alta (gratis y sin internet si el celular tiene la voz) ----
export const voz = {
  ok() { try { return 'speechSynthesis' in window; } catch (e) { return false; } },
  stop() { try { speechSynthesis.cancel(); } catch (e) { } },
  say(t) { try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'es-CO'; const v = speechSynthesis.getVoices().find((x) => /^es/i.test(x.lang)); if (v) u.voice = v; u.rate = 0.95; speechSynthesis.speak(u); } catch (e) { } },
};
const SPK = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>';
export function speakBtn(getText) { const b = el('button', 'spk'); b.type = 'button'; b.innerHTML = SPK + '<span>Escuchar</span>'; b.onclick = () => voz.say(getText()); if (!voz.ok()) b.hidden = true; return b; }

export const LIKERT = ['Muy en desacuerdo', 'En desacuerdo', 'Ni de acuerdo ni en desacuerdo', 'De acuerdo', 'Muy de acuerdo'];
const FACE = (k) => { const m = ['M8 17q4-4 8 0', 'M8 16.5q4-2 8 0', 'M8 16h8', 'M8 15.5q4 2 8 0', 'M7.5 14.5q4.5 5 9 0'][k]; const c = ['#E11D48', '#F97316', '#94A3B8', '#22A35A', '#16803C'][k];
  return `<svg viewBox="0 0 24 24" width="34" height="34" aria-hidden="true"><circle cx="12" cy="12" r="10.5" fill="${c}" stroke="#111536" stroke-width="1.5"/><circle cx="8.6" cy="9.5" r="1.3" fill="#111536"/><circle cx="15.4" cy="9.5" r="1.3" fill="#111536"/><path d="${m}" stroke="#111536" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>`; };

// Encuesta: un ítem por pantalla.
// onDone(lista, segundos, respuestas): la lista trae TODOS los ítems del instrumento, con omitida = true en los que
// quedaron sin responder (antes se descartaban y el puntaje se calculaba solo sobre lo respondido).
// onCambio(respuestas, índice) se llama en cada respuesta para guardar el borrador; inicial = { ans, i } lo retoma.
// modo 'investigacion' + medible: inducción neutral, aviso de omisiones antes de enviar y antes de salir.
export function runEncuesta(enc, { onDone, onClose, onCambio, sfx, inicial, modo, medible, induccion }) {
  const items = (enc.items || []).filter((it) => it && it.texto);
  const inv = modo === 'investigacion' && !!medible;
  const ans = Object.assign({}, (inicial && inicial.ans) || {}); let i = 0, vivo = true, espera = 0, confirmar = false; const t0 = Date.now();
  const retomar = Object.keys(ans).length > 0 || (inicial && inicial.i > 0);
  const P = $('enc'); P.hidden = false; $('encTitle').textContent = enc.titulo || 'Encuesta';
  const order = items.map((it) => (it.tipo === 'opcion' && it.correcta ? shuffle(it.opciones || []) : (it.opciones || [])));
  const guardar = () => { try { onCambio && onCambio(Object.assign({}, ans), i); } catch (e) { } };
  const faltan = () => items.map((it, k) => (ans[it.id] ? -1 : k)).filter((k) => k >= 0);
  const intro = inv ? (induccion || `Vas a responder ${items.length} preguntas sobre lo que sabes ahora. Responde por tu cuenta, sin buscar en libros, internet ni preguntar a otras personas. Si prefieres no responder una pregunta, puedes pasar a la siguiente. Si necesitas parar, tus respuestas quedan guardadas en este celular y puedes seguir después.`) : (enc.intro || 'Responde con calma. No es un examen.');
  function boton(txt, cls, fn) { const b = el('button', cls, txt); b.type = 'button'; b.onclick = fn; return b; }
  function draw() {
    if (!vivo) return; clearTimeout(espera); espera = 0; voz.stop();
    const body = $('encBody'); body.innerHTML = '';
    if (i === -1) { // portada
      $('encProg').textContent = `${items.length} preguntas`; $('encBar').style.width = '0%';
      const n = Object.keys(ans).length;
      body.append(el('div', 'encq', intro), speakBtn(() => intro));
      if (retomar) { body.append(el('div', 'hint', `Tienes ${n} ${n === 1 ? 'respuesta guardada' : 'respuestas guardadas'} de ${items.length}.`));
        body.append(boton('Seguir donde ibas', 'big encgo', () => { i = Math.max(0, Math.min(items.length, (inicial && inicial.i) || 0)); draw(); sfx && sfx.tap(); })); }
      else body.append(boton('Empezar', 'big encgo', () => { i = 0; guardar(); draw(); sfx && sfx.tap(); }));
      $('encBack').hidden = true; return;
    }
    if (i === -2) { // aviso al salir con preguntas pendientes (modo investigación)
      $('encProg').textContent = 'Pausa'; const n = Object.keys(ans).length, f = faltan().length;
      body.append(el('div', 'encq', '¿Quieres salir?'), el('div', 'hint', `Tus ${n} ${n === 1 ? 'respuesta queda guardada' : 'respuestas quedan guardadas'} en este celular. ${f ? `Te ${f === 1 ? 'falta 1 pregunta' : `faltan ${f} preguntas`}. ` : ''}Puedes seguir después desde esta misma estación.`));
      body.append(boton('Seguir respondiendo', 'big encgo', () => { i = salirDesde; draw(); }), boton('Salir y seguir después', 'pbtn', () => cerrar()));
      $('encBack').hidden = true; return;
    }
    if (i >= items.length) { // cierre
      $('encProg').textContent = 'Listo'; $('encBar').style.width = '100%';
      const n = Object.keys(ans).length, f = faltan();
      body.append(el('div', 'encq', `Respondiste ${n} de ${items.length} preguntas.`));
      if (f.length) body.append(el('div', 'hint', `Te ${f.length === 1 ? 'falta 1 pregunta' : `faltan ${f.length} preguntas`} sin responder.`));
      else body.append(el('div', 'hint', 'Puedes volver atrás para cambiar una respuesta antes de enviar.'));
      if (confirmar && f.length) {
        body.append(el('div', 'encaviso', `Si envías ahora, esta prueba se cierra con ${f.length === 1 ? '1 pregunta' : f.length + ' preguntas'} sin responder. Después no podrás cambiarlas.`));
        body.append(boton('Sí, enviar así', 'big encgo', enviar), boton('Revisar las que faltan', 'pbtn', () => { confirmar = false; i = f[0]; draw(); }));
      } else {
        body.append(boton('Enviar respuestas', 'big encgo', () => { if (inv && f.length) { confirmar = true; draw(); } else enviar(); }));
        if (f.length) body.append(boton('Revisar las que faltan', 'pbtn', () => { i = f[0]; draw(); }));
      }
      $('encBack').hidden = false; return;
    }
    confirmar = false;
    const it = items[i]; $('encProg').textContent = `Pregunta ${i + 1} de ${items.length}`; $('encBar').style.width = `${Math.round(i / items.length * 100)}%`;
    body.append(el('div', 'encq', it.texto), speakBtn(() => it.texto + '. ' + (order[i].length ? order[i].join('. ') : '')));
    const box = el('div', 'encopts'); body.append(box);
    const pick = (respuesta, valor) => { if (espera) return; ans[it.id] = { respuesta, valor }; sfx && sfx.tap(); espera = setTimeout(() => { espera = 0; i++; guardar(); draw(); }, 220); guardar(); };
    const cur = ans[it.id];
    if (it.tipo === 'likert') { box.classList.add('lik'); LIKERT.forEach((lab, k) => { const b = el('button', 'eopt lk'); b.type = 'button'; b.innerHTML = FACE(k); b.append(el('span', '', lab)); if (cur && cur.valor === k + 1) b.classList.add('on'); b.onclick = () => pick(lab, k + 1); box.append(b); }); }
    else if (it.tipo === 'escala') { box.classList.add('esc'); const mn = it.min ?? 1, mx = it.max ?? 5; for (let v = mn; v <= mx; v++) { const b = el('button', 'eopt num', String(v)); b.type = 'button'; if (cur && cur.valor === v) b.classList.add('on'); b.onclick = () => pick(String(v), v); box.append(b); } if (it.etiquetas) { const lg = el('div', 'esclab'); lg.append(el('span', '', it.etiquetas[0] || ''), el('span', '', it.etiquetas[1] || '')); body.append(lg); } }
    else if (it.tipo === 'si_no') { ['Sí', 'No'].forEach((o, k) => { const b = el('button', 'eopt', o); b.type = 'button'; if (cur && cur.respuesta === o) b.classList.add('on'); b.onclick = () => pick(o, k === 0 ? 1 : 0); box.append(b); }); }
    else if (it.tipo === 'abierta') { const ta = el('textarea', 'eta'); ta.maxLength = 500; ta.rows = 4; ta.placeholder = 'Escribe aquí tu respuesta'; ta.value = cur ? cur.respuesta : ''; box.append(ta);
      const nx = el('button', 'big encgo', 'Siguiente'); nx.type = 'button'; nx.onclick = () => { const v = ta.value.trim().slice(0, 500); if (v) ans[it.id] = { respuesta: v, valor: '' }; else delete ans[it.id]; i++; guardar(); draw(); }; box.append(nx); }
    else { order[i].forEach((o, k) => { const b = el('button', 'eopt', o); b.type = 'button'; if (cur && cur.respuesta === o) b.classList.add('on'); b.onclick = () => pick(o, (it.opciones || []).indexOf(o) + 1); box.append(b); }); }
    if (it.tipo !== 'abierta') { const sk = el('button', 'skip', 'Prefiero no responder'); sk.type = 'button'; sk.onclick = () => { delete ans[it.id]; i++; guardar(); draw(); }; body.append(sk); }
    $('encBack').hidden = false;
  }
  function enviar() {
    if (!vivo) return; vivo = false; clearTimeout(espera); voz.stop(); P.hidden = true; const seg = Math.round((Date.now() - t0) / 1000);
    onDone(items.map((it, k) => { const a = ans[it.id]; const out = { item: it.id, n: k + 1, texto: it.texto, tipo: it.tipo, omitida: !a, respuesta: a ? a.respuesta : '', valor: a ? a.valor : '' };
      if (it.correcta) { out.correcta = it.correcta; out.acierto = a ? a.respuesta === it.correcta : null; } return out; }), seg, Object.assign({}, ans));
  }
  let salirDesde = 0;
  function cerrar() { vivo = false; clearTimeout(espera); voz.stop(); P.hidden = true; guardar(); onClose && onClose({ respondidas: Object.keys(ans).length, total: items.length }); }
  $('encBack').onclick = () => { if (i > 0) { i--; draw(); } else { i = -1; draw(); } };
  $('encClose').onclick = () => { if (!vivo) return; if (inv && i !== -2 && Object.keys(ans).length && faltan().length) { salirDesde = Math.max(0, i); i = -2; draw(); return; } cerrar(); };
  i = retomar || enc.intro || inv ? -1 : 0; draw();
}

// Lectura por partes con pregunta de comprensión al final. onDone({acierto, segundos, elegida})
export const NIVEL_LECTURA = { literal: 'Nivel literal', inferencial: 'Nivel inferencial', critico: 'Nivel crítico' };
export function preguntasDe(st) { const l = (st.preguntas || []).filter((q) => q && q.q && q.ok); return l.length ? l : (st.pregunta && st.pregunta.q ? [st.pregunta] : []); }
// Un párrafo que empieza con «…» es un fragmento de documento de la época. Líneas: cita, «— referencia» y «En palabras de hoy: …».
export function parrafoEl(t, cls = 'ltext') {
  const s = String(t || ''); if (!/^\s*[«“]/.test(s)) return el('div', cls, s);
  const d = el('div', cls + ' ldoc'); d.append(el('div', 'ldtag', 'Fragmento de un documento de la época'));
  s.split('\n').map((x) => x.trim()).filter(Boolean).forEach((ln) => {
    if (/^[—–-]\s/.test(ln)) d.append(el('div', 'ldref', ln));
    else if (/^(En palabras de hoy|Hoy)\s*:/i.test(ln)) { const h = el('div', 'lhoy'); h.append(el('b', '', 'En palabras de hoy: '), document.createTextNode(ln.replace(/^(En palabras de hoy|Hoy)\s*:\s*/i, ''))); d.append(h); }
    else d.append(el('blockquote', 'ldq', ln)); });
  return d;
}
export const textoPlano = (t) => String(t || '').replace(/\n/g, ' ');
export function runLectura(st, { onDone, onClose, sfx, colores, shapeSvg }) {
  const P = $('lect'); P.hidden = false; $('lTitle').textContent = st.titulo || 'Lectura';
  const parts = (st.parrafos || []).filter(Boolean); const QS = preguntasDe(st); let k = 0, qi = 0; const t0 = Date.now(); let tq = Date.now(); const det = [];
  function draw() {
    voz.stop(); const body = $('lBody'); body.innerHTML = '';
    if (k < parts.length) {
      $('lProg').textContent = `Parte ${k + 1} de ${parts.length}`;
      body.append(parrafoEl(parts[k]), speakBtn(() => textoPlano(parts[k])));
      const row = el('div', 'row2'); const bk = el('button', 'pbtn', '‹ Atrás'); bk.type = 'button'; bk.disabled = k === 0; bk.onclick = () => { k--; draw(); };
      const nx = el('button', 'big', k < parts.length - 1 ? 'Seguir leyendo ›' : (QS.length ? (QS.length > 1 ? `Ir a las ${QS.length} preguntas ›` : 'Ir a la pregunta ›') : 'Terminar lectura')); nx.type = 'button';
      nx.onclick = () => { sfx && sfx.tap(); if (k < parts.length - 1 || QS.length) { k++; tq = Date.now(); draw(); } else finish(); };
      row.append(bk, nx); body.append(row); return;
    }
    const Q = QS[qi]; let answered = false; $('lProg').textContent = QS.length > 1 ? `Pregunta ${qi + 1} de ${QS.length}` : 'Pregunta';
    const tags = el('div', 'row2'); tags.style.justifyContent = 'flex-start'; tags.style.gap = '6px';
    if (Q.nivel && NIVEL_LECTURA[Q.nivel]) tags.append(el('span', 'qtag nv-' + Q.nivel, NIVEL_LECTURA[Q.nivel]));
    if (Q.tag) tags.append(el('span', 'qtag', Q.tag)); if (tags.children.length) body.append(tags);
    body.append(el('div', 'ltext baloo', Q.q), speakBtn(() => Q.q));
    const opts = shuffle([Q.ok, ...(Q.bad || [])].filter(Boolean)); const box = el('div', 'lopts'); body.append(box);
    opts.forEach((o, i) => { const c = colores[i % colores.length]; const b = el('button', 'opt'); b.type = 'button'; b.innerHTML = `<span class="sw" style="background:${c.css}">${shapeSvg[c.shape]}</span>`; b.append(el('span', 'ot', o));
      b.onclick = () => { if (answered) return; answered = true; const ok = o === Q.ok; box.querySelectorAll('.opt').forEach((x) => { x.disabled = true; const t = x.querySelector('.ot').textContent; x.classList.toggle('good', t === Q.ok); x.classList.toggle('dim', t !== Q.ok && x !== b); }); if (!ok) b.classList.add('badopt');
        det.push({ q: Q.q, ok: Q.ok, elegida: o, acierto: ok, nivel: Q.nivel || '', tag: Q.tag || '', segundos: Math.round((Date.now() - tq) / 1000) });
        sfx && (ok ? sfx.ok() : sfx.bad()); body.append(el('div', 'lmsg', ok ? '¡Muy bien!' : 'Casi. La respuesta correcta quedó marcada en verde.')); if (Q.ex) body.append(el('div', 'qex', Q.ex));
        const last = qi >= QS.length - 1; const fin = el('button', 'big', last ? 'Terminar lectura' : 'Siguiente pregunta ›'); fin.type = 'button';
        fin.onclick = () => { if (last) finish(); else { qi++; tq = Date.now(); draw(); } }; body.append(fin); };
      box.append(b); });
    if (parts.length) { const vt = el('button', 'pbtn vtxt', 'Ver el texto'); vt.type = 'button'; vt.setAttribute('aria-expanded', 'false'); const caja = el('div', 'lrev'); caja.hidden = true; parts.forEach((t) => caja.append(parrafoEl(t, 'ltext sm')));
      vt.onclick = () => { caja.hidden = !caja.hidden; vt.textContent = caja.hidden ? 'Ver el texto' : 'Ocultar el texto'; vt.setAttribute('aria-expanded', String(!caja.hidden)); sfx && sfx.tap(); }; body.insertBefore(caja, box); body.insertBefore(vt, caja); }
  }
  function finish() { voz.stop(); P.hidden = true; const ac = det.filter((d) => d.acierto).length;
    onDone({ acierto: !QS.length || ac === QS.length, aciertos: ac, total: QS.length, detalles: det, elegida: det.length ? det[det.length - 1].elegida : '', segundos: Math.round((Date.now() - t0) / 1000) }); }
  $('lClose').onclick = () => { voz.stop(); P.hidden = true; onClose && onClose(); };
  draw();
}
