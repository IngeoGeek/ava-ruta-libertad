// Registro de uso del AVA: se guarda en el celular y se sube a la hoja de Google cuando hay señal.
// No depende de three.js para poder probarse sin navegador.

export function makeStore(ns) {
  const k = (x) => `ava:${ns}:${x}`;
  return {
    get(x, d) { try { const v = localStorage.getItem(k(x)); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(x, v) { try { localStorage.setItem(k(x), JSON.stringify(v)); return true; } catch (e) { return false; } },
    del(x) { try { localStorage.removeItem(k(x)); } catch (e) { } },
  };
}

export function uid() {
  try { if (crypto && crypto.randomUUID) return crypto.randomUUID(); } catch (e) { }
  return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
}

const pad = (n) => String(n).padStart(2, '0');
export function localParts(d = new Date()) {
  return { fecha_local: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, hora_local: `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}` };
}

export function createRegistro(cfg, opts = {}) {
  const st = makeStore(cfg.id);
  const fetchFn = opts.fetch || ((...a) => fetch(...a));
  const onChange = opts.onChange || (() => { });
  let dev = st.get('dispositivo', null); if (!dev) { dev = uid().slice(0, 8); st.set('dispositivo', dev); }
  let who = { codigo: '', seudonimo: '' };
  let sending = false;

  function cola() { return st.get('cola', []); }
  function pendientes() { return cola().filter((e) => !e._ok).length; }

  function add(tipo, datos = {}) {
    const d = new Date();
    const ev = { id: uid(), ava: cfg.id, dispositivo: dev, codigo: who.codigo, seudonimo: who.seudonimo, tipo, fecha: d.toISOString(), ...localParts(d), ...datos };
    const q = cola(); q.push(ev);
    // se guardan como máximo 5000 eventos; los ya subidos se descartan primero
    if (q.length > 5000) { const keep = q.filter((e) => !e._ok); q.length = 0; q.push(...keep.slice(-5000)); }
    st.set('cola', q); onChange(pendientes()); return ev;
  }

  function login(codigo, seudonimo, extra) {
    who = { codigo, seudonimo };
    const key = (codigo || '') + '|' + seudonimo;
    const cnt = st.get('accesos', {}); cnt[key] = (cnt[key] || 0) + 1; st.set('accesos', cnt);
    return add('acceso', Object.assign({ n_acceso: cnt[key] }, extra || {}));
  }
  function accesos(codigo, seudonimo) { return st.get('accesos', {})[(codigo || '') + '|' + seudonimo] || 0; }

  // Envío a la hoja. Primero se intenta una petición que deja leer la respuesta (la hoja confirma
  // cuántos recibió y si la clave es correcta). Si el navegador no la permite, se envía sin poder
  // leer la respuesta: la hoja descarta los repetidos por su id, así que reenviar nunca duplica filas.
  let ultimoError = st.get('ultimo_error', '');
  async function sync() {
    const url = (cfg.registro && cfg.registro.url || '').trim();
    if (!url || sending) return { ok: false, motivo: url ? 'ocupado' : 'sin_url' };
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return { ok: false, motivo: 'sin_senal' };
    const q = cola(); const lote = q.filter((e) => !e._ok).slice(0, 150);
    if (!lote.length) return { ok: true, n: 0 };
    sending = true;
    const marcar = (v) => { const ids = new Set(lote.map((e) => e.id)); const now = cola(); now.forEach((e) => { if (ids.has(e.id)) e._ok = v; }); st.set('cola', now); st.set('ultima_sync', new Date().toISOString()); onChange(pendientes()); };
    const error = (m) => { ultimoError = m; st.set('ultimo_error', m); };
    try {
      const body = JSON.stringify({ ava: cfg.id, titulo: cfg.titulo, clave: (cfg.registro && cfg.registro.clave) || '', eventos: lote.map(({ _ok, ...e }) => e) });
      const opt = { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, redirect: 'follow' };
      let r = null;
      try { r = await fetchFn(url, opt); } catch (e) { r = null; }
      if (r && r.type !== 'opaque') {
        let j = null; try { j = await r.json(); } catch (e) { j = null; }
        if (j && j.ok) { marcar(1); error(''); return { ok: true, n: lote.length, confirmado: true }; }
        if (j && j.error === 'clave') { error('clave'); return { ok: false, motivo: 'clave' }; }
        if (j && j.error) { error(String(j.error).slice(0, 120)); return { ok: false, motivo: 'hoja', error: j.error }; }
        // respuesta legible pero no es de la hoja (p. ej. página de inicio de sesión): no se marca, se reintenta luego
        error('La dirección no responde como la hoja del AVA. Revisa que la implementación sea «Cualquier persona».'); return { ok: false, motivo: 'respuesta' };
      }
      // respuesta opaca: la petición llegó, pero no se puede leer. Si falló por el navegador, se envía sin respuesta legible.
      if (!r) await fetchFn(url, Object.assign({}, opt, { mode: 'no-cors' }));
      marcar(2); error('');
      return { ok: true, n: lote.length, confirmado: false };
    } catch (e) { error('red'); return { ok: false, motivo: 'error', error: String(e) }; }
    finally { sending = false; }
  }

  // Al cerrar la app: se manda lo pendiente con sendBeacon. No se marca como enviado; si llegó,
  // el siguiente envío normal lo repite y la hoja lo descarta por su id.
  function beacon() {
    try {
      const url = (cfg.registro && cfg.registro.url || '').trim(); if (!url || typeof navigator === 'undefined' || !navigator.sendBeacon) return false;
      const lote = cola().filter((e) => !e._ok).slice(-60); if (!lote.length) return false;
      const body = JSON.stringify({ ava: cfg.id, titulo: cfg.titulo, clave: (cfg.registro && cfg.registro.clave) || '', eventos: lote.map(({ _ok, ...e }) => e) });
      return navigator.sendBeacon(url, new Blob([body], { type: 'text/plain;charset=utf-8' }));
    } catch (e) { return false; }
  }

  // Prueba de conexión con la hoja (la usan el creador y el panel docente).
  async function probar() {
    const url = (cfg.registro && cfg.registro.url || '').trim(); if (!url) return { ok: false, motivo: 'sin_url' };
    try { const r = await fetchFn(url + (url.includes('?') ? '&' : '?') + 'clave=' + encodeURIComponent((cfg.registro && cfg.registro.clave) || ''), { method: 'GET', redirect: 'follow' }); const j = await r.json(); return j && j.ok ? { ok: true, hoja: j.hoja, clave: j.clave } : { ok: false, motivo: 'respuesta' }; }
    catch (e) { return { ok: false, motivo: 'red' }; }
  }

  // ---- tiempo activo ----
  // Cuenta solo el tiempo con la app a la vista y con actividad en los últimos 90 s.
  // Se registra en eventos «tiempo» (segundos activos desde el último registro).
  const tm = { acum: 0, ult: 0, toque: Date.now(), visible: true, on: false, h: 0, LIM: 90000 };
  function actividad() { tm.toque = Date.now(); }
  function tick() { const ahora = Date.now(); if (tm.on && tm.visible && ahora - tm.toque < tm.LIM && tm.ult) tm.acum += Math.min(ahora - tm.ult, 15000); tm.ult = ahora; }
  function iniciarTiempo() { tm.on = true; tm.ult = Date.now(); tm.toque = Date.now(); if (!tm.h && typeof setInterval !== 'undefined') tm.h = setInterval(tick, 5000); }
  function visible(v) { tick(); tm.visible = !!v; if (v) { tm.ult = Date.now(); tm.toque = Date.now(); } }
  function registrarTiempo(datos) { tick(); const seg = Math.round(tm.acum / 1000); if (seg < 1 || !who.seudonimo) return 0; tm.acum -= seg * 1000; add('tiempo', Object.assign({ segundos: seg }, datos || {})); return seg; }
  function detenerTiempo(datos) { const s = registrarTiempo(datos); tm.on = false; return s; }
  function tiempoPendiente() { tick(); return Math.round(tm.acum / 1000); }

  function csv() {
    const cols = ['fecha_local', 'hora_local', 'codigo', 'seudonimo', 'tipo', 'n_acceso', 'personaje', 'estacion', 'encuesta', 'item', 'pregunta', 'respuesta', 'valor', 'correcta', 'acierto', 'segundos', 'puntos', 'nivel', 'detalle', 'ava', 'dispositivo', 'id'];
    const esc = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    return '﻿' + [cols.join(';'), ...cola().map((r) => cols.map((c) => esc(r[c])).join(';'))].join('\n');
  }

  return { add, login, accesos, sync, beacon, probar, csv, cola, pendientes, actividad, iniciarTiempo, visible, registrarTiempo, detenerTiempo, tiempoPendiente, get ultimoError() { return ultimoError; }, get dispositivo() { return dev; }, get quien() { return who; }, salir() { who = { codigo: '', seudonimo: '' }; }, store: st };
}
