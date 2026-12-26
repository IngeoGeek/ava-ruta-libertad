import './viejos.js';
import { Juego } from './juego.js';
import { CREA, aprendiz } from './elenco.js';
import { T } from './escena.js';
import { AlDia } from './aldia.js';
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__inst = e; }); addEventListener('appinstalled', () => { window.__inst = null; });
const D = window.__DATOS__, tipo = { webp: 'image/webp', bin: 'application/octet-stream' }; void tipo;
const leer = D ? async (n) => { const s = atob(D[n]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); D[n] = null; return b.buffer; } : async (n) => { const r = await fetch('datos/' + n + (window.__VD ? '?v=' + window.__VD : '')); if (!r.ok) throw new Error('No se pudo leer ' + n); return r.arrayBuffer(); };
const falla = (x) => { console.error(x); const c = document.querySelector('#carga'); if (!c) return; c.querySelector('p').textContent = /WebGL/i.test(x.message) ? 'Este navegador no puede mostrar el puerto en 3D. Prueba con Chrome, Edge o Safari actualizados.' : 'No se pudo abrir el juego. Revisa la conexión y vuelve a intentarlo.'; if (!c.querySelector('button')) { const b = document.createElement('button'); b.className = 'bt oro'; b.textContent = 'Volver a intentar'; b.onclick = () => location.reload(); c.append(b); } };
const leeVoz = D ? async (n) => { const t = D['voces/' + n]; if (!t) throw new Error('sin voz'); const s = atob(t), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); D['voces/' + n] = null; return b.buffer; } : async (n) => { const r = await fetch('voces/' + ((window.__VV || {})[n] || n)); if (!r.ok) throw new Error('No se pudo leer ' + n); return r.arrayBuffer(); };
const j = new Juego(leer, leeVoz), dia = (j.dia = new AlDia(j)); if (location.hash.includes('prueba')) { window.__J = j; window.__CREA = { CREA, aprendiz }; window.__T = T; } j.inicia().catch(falla);
if ('serviceWorker' in navigator && window.isSecureContext && !D && window.self === window.top) { dia.vivo = true; addEventListener('load', () => dia.inicia()); }
