import './viejos.js';
import { Juego } from './juego.js';
import { CREA, aprendiz } from './elenco.js';
import { AlDia } from './aldia.js';
import { MUSICA as TEMAS } from '../contenido/musica.js';
import { PREG } from '../contenido/preguntas.js';
import { programa, piezas } from './show.js';
import { comoM } from './convierte.js';
import { TODO } from './estado.js';
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__inst = e; }); addEventListener('appinstalled', () => { window.__inst = null; });
const D = window.__DATOS__, ab = (t) => { const s = atob(t), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b.buffer; };
const leer = D ? async (n) => { const b = ab(D[n]); D[n] = null; return b; } : async (n) => { const r = await fetch('datos/' + n + (window.__VD ? '?v=' + window.__VD : '')); if (!r.ok) throw new Error('No se pudo leer ' + n); return r.arrayBuffer(); };
const VA = window.__VAP || (D ? null : window.__VV || {}), leeVoz = !VA ? async (n) => { const t = D['voces/' + n]; if (!t) throw new Error('sin voz'); D['voces/' + n] = null; return ab(t); } : async (n) => { const r = await fetch('voces/' + (VA[n] || n)); if (!r.ok) throw new Error('No se pudo leer ' + n); return r.arrayBuffer(); };
if (VA) leeVoz.trozo = async (n, a, t) => { const r = await fetch('voces/' + (VA[n] || n), { headers: { Range: `bytes=${a}-${a + t - 1}` } }); if (!r.ok) throw new Error('No se pudo leer ' + n); return { b: await r.arrayBuffer(), todo: r.status !== 206 }; };
const falla = (x) => { console.error(x); const c = document.querySelector('#carga'); if (!c) return; const d = c.querySelector('#dato'), b = d.querySelector('button'); d.classList.add('mal'); d.querySelector('p').textContent = /WebGL|context/i.test(x.message) ? 'Este navegador no puede mostrar los juegos en 3D. Prueba con Chrome, Edge o Safari actualizados.' : 'No se pudo abrir el juego. Vuelve a intentarlo.'; b.className = 'bt oro'; b.textContent = 'Volver a intentar'; b.onclick = () => location.reload(); };
const j = new Juego(leer, leeVoz), dia = (j.dia = new AlDia(j)); j.tranquilo = () => j.modo === 'portada' && !j.ui.ocupada && !j.pausado && !document.querySelector('#carga'); if (location.hash.includes('prueba')) { window.__J = j; window.__TEMAS = TEMAS; window.__CREA = { CREA, aprendiz }; window.__PREG = PREG; window.__SHOW = { programa, piezas, comoM, todo: TODO }; } const hot = window.claude?.hot; hot?.snapshot?.(() => ({ e: j.est.d })); (hot?.ready ? new Promise((ok) => { hot.ready(ok); setTimeout(ok, 700); }) : Promise.resolve(hot?.data)).then((x) => { j.est.recibe(x?.e); return j.inicia(); }).catch(falla);
if ('serviceWorker' in navigator && window.isSecureContext && !D && window.self === window.top && window.__VER) { dia.vivo = true; addEventListener('load', () => dia.inicia()); }
// en el navegador del celular, de lado, la barra de direcciones quita mucho espacio: una sola vez se pide pantalla completa
const amplia = () => { const q = (s) => matchMedia(s).matches; if (!document.fullscreenEnabled || document.fullscreenElement || !q('(pointer:coarse)') || q('(display-mode:fullscreen)') || q('(display-mode:standalone)') || innerWidth < innerHeight || innerHeight > 345) return; removeEventListener('pointerup', amplia); document.documentElement.requestFullscreen({ navigationUI: 'hide' }).catch(() => {}); }; addEventListener('pointerup', amplia);
