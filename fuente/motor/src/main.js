import * as THREE from 'three';
import { USDZExporter } from 'three/examples/jsm/exporters/USDZExporter.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { createRegistro, makeStore } from './registro.js';
import { runEncuesta, runLectura, voz, el, speakBtn, preguntasDe } from './ui.js';
import { REGLA, ESTADO_TXT, clase, esMedible, versionForma, puntuar, resumen, leerResumen, resumenTxt, pctTxt } from './medicion.mjs';

// ================== utilidades ==================
const $ = (id) => document.getElementById(id);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } },
};

// ================== sonido (sin archivos) ==================
let AC = null;
let MUDO = store.get('ava_mudo', false) === true;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } return AC; }
function tone(f, d = 0.1, type = 'square', g = 0.06, when = 0) {
  if (MUDO) return; const a = ac(); if (!a) return; const t = a.currentTime + when;
  const o = a.createOscillator(), v = a.createGain(); o.type = type; o.frequency.value = f;
  v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(v).connect(a.destination); o.start(t); o.stop(t + d + 0.02);
}
function noise(d = 0.5, g = 0.15) {
  if (MUDO) return; const a = ac(); if (!a) return; const n = a.createBuffer(1, a.sampleRate * d, a.sampleRate); const ch = n.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / ch.length, 2);
  const s = a.createBufferSource(); s.buffer = n; const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; const v = a.createGain(); v.gain.value = g; s.connect(f).connect(v).connect(a.destination); s.start();
}
const sfx = {
  tick: () => tone(990, 0.06, 'square', 0.04),
  ok: () => [72, 76, 79, 84].forEach((m, i) => tone(440 * 2 ** ((m - 69) / 12), i < 3 ? 0.15 : 0.4, 'triangle', 0.08, i * 0.1)),
  bad: () => { tone(110, 0.4, 'sawtooth', 0.05); tone(116, 0.4, 'sawtooth', 0.05); },
  splash: () => noise(0.7, 0.25),
  pop: (k = 0) => tone(700 + 90 * k, 0.1, 'triangle', 0.08),
  tap: () => tone(660, 0.05, 'triangle', 0.05),
};
// motivo corto por región, sintetizado: tambora y gaita en el Caribe, cuerdas en el altiplano, galope en los Llanos
function tambor(when, g = 0.16, f = 95) { if (MUDO) return; const a = ac(); if (!a) return; const t = a.currentTime + when, o = a.createOscillator(), v = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * 1.7, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.09); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + 0.24); o.connect(v).connect(a.destination); o.start(t); o.stop(t + 0.26); }
const nota = (m) => 440 * 2 ** ((m - 69) / 12);
const MOTIVOS = {
  caribe: () => { [0, 0.36, 0.54, 0.72, 1.08, 1.26, 1.44, 1.8, 1.98].forEach((t, i) => tambor(t, i % 3 ? 0.08 : 0.17, i % 3 ? 150 : 92)); [[74, 0], [77, 0.36], [79, 0.54], [81, 0.72], [79, 1.08], [77, 1.26], [74, 1.44]].forEach(([m, t]) => tone(nota(m), 0.3, 'triangle', 0.05, t)); },
  altiplano: () => { [[62, 0], [69, 0.2], [74, 0.4], [77, 0.6], [74, 0.8], [69, 1.0], [67, 1.2], [70, 1.4], [74, 1.6], [69, 1.9]].forEach(([m, t]) => { tone(nota(m), 0.42, 'triangle', 0.055, t); tone(nota(m + 12), 0.2, 'sine', 0.018, t); }); },
  llanos: () => { for (let i = 0; i < 6; i++) { tambor(i * 0.33, 0.12, 110); tambor(i * 0.33 + 0.11, 0.07, 140); tambor(i * 0.33 + 0.2, 0.07, 140); } [[69, 0], [72, 0.33], [76, 0.66], [74, 0.99], [72, 1.32], [69, 1.65]].forEach(([m, t]) => tone(nota(m), 0.26, 'sawtooth', 0.022, t)); },
};
function motivo(k) { try { (MOTIVOS[k] || MOTIVOS.altiplano)(); } catch (e) { } }
// ================== configuración del ambiente (la escribe el creador) ==================
const CFG = (() => { try { const t = $('ava-config').textContent; return JSON.parse(t); } catch (e) { return {}; } })() || {};
const hex = (s, d = 0x888888) => { if (typeof s === 'number') return s; const m = /^#?([0-9a-f]{6})$/i.exec(String(s || '').trim()); return m ? parseInt(m[1], 16) : d; };
const T = Object.assign({ cielo: '#8FD0FF', agua: '#2F7FD1', principal: '#1E2A78', acento: '#FFC83D', pista1: '#FF5FA2', pista2: '#9B5DE5', plataforma: '#FFC83D', interfaz: '#111536' }, CFG.tema || {});
const SKY = hex(T.cielo, 0x8FD0FF), WATER = hex(T.agua, 0x2F7FD1), PLAT = hex(T.plataforma, 0xFFC83D), PISTA1 = hex(T.pista1, 0xFF5FA2), PISTA2 = hex(T.pista2, 0x9B5DE5), ACENTO = hex(T.acento, 0xFFC83D);
const WATER2 = new THREE.Color(WATER).lerp(new THREE.Color(0xffffff), 0.25).getHex();
const PTS = Object.assign({ acierto: 100, rapidez: 4, calabozo: 30, puente: 150, caida: 30, minimoPuente: 50, lectura: 60, encuesta: 50, museo: 60, item: 20, racha: 5, minijuego: 40, cierre: 60, intento2: 60, intento3: 30, rachaCarrera: 50, prueba: 40, noticia: 30, bitacora: 60 }, (CFG.gamificacion || {}).puntos || {});
const NIVELES = (((CFG.gamificacion || {}).niveles) || []).filter((n) => n && n.n).map((n) => ({ n: String(n.n), xp: +n.xp || 0 })).sort((a, b) => a.xp - b.xp);
if (!NIVELES.length || NIVELES[0].xp > 0) NIVELES.unshift({ n: 'Inicio', xp: 0 });
const TIPOS_OK = ['encuesta', 'lectura', 'carrera', 'puente', 'museo', 'cestas', 'parejas', 'vf', 'completar', 'cierre', 'noticia', 'cadena', 'balsa', 'lente', 'cabildo', 'vitrina', 'aventura'];
// módulos: cada uno con objetivo, material de estudio y sus estaciones. Un ambiente sin módulos se trata como un solo módulo.
const MODS = []; const ESTACIONES = []; const LIBRES = []; // LIBRES: estaciones de práctica libre, fuera del camino obligatorio
(((CFG.modulos && CFG.modulos.length) ? CFG.modulos : [{ id: 'm1', titulo: '', estaciones: CFG.estaciones || [] }])).forEach((m, k) => {
  if (!m) return; const validas = (m.estaciones || []).filter((e) => e && e.id && TIPOS_OK.includes(e.tipo)); const libres = validas.filter((e) => e.libre), ests = validas.filter((e) => !e.libre); if (!ests.length && !(m.material || []).length) return;
  const mod = { id: String(m.id || 'm' + (k + 1)), n: MODS.length + 1, titulo: String(m.titulo || ''), objetivo: String(m.objetivo || ''), lugar: String(m.lugar || ''), habilidad: String(m.habilidad || ''), libres, material: (m.material || []).filter((x) => x && (x.texto || x.url || x.titulo || (x.hitos || []).length)), ini: ESTACIONES.length };
  ests.forEach((e) => { e._mod = mod.n - 1; ESTACIONES.push(e); }); libres.forEach((e) => { e._mod = mod.n - 1; LIBRES.push(e); }); mod.fin = ESTACIONES.length - 1; MODS.push(mod); });
const DIORAMA = CFG.mapa === 'diorama'; // mapa en relieve por lugares; si no, el mapa clásico de plataformas sobre el agua
const PRUEBAS = (CFG.pruebas || []).filter((p) => p && p.id && p.t);
const HATMAP = { llanero: 'llanero', chaco: 'shako', paja: 'straw', copa: 'top', panoleta: 'scarf', gorra: 'cap', vueltiao: 'vueltiao', aguadeno: 'aguadeno', fieltro: 'fieltro', casco_minero: 'minero', casco_obra: 'obra', gorro_lana: 'lana', boina: 'boina', birrete: 'birrete', ninguno: '' };
function charOpts(p) {
  p = p || {}; const acc = p.accesorio || 'ninguno';
  return { skin: hex(p.piel, 0xC68A5E), shirt: hex(p.camisa, 0x1D4ED8), pants: hex(p.pantalon, 0x374151), hair: hex(p.cabello, 0x2B1B10), hat: HATMAP[p.sombrero] ?? '',
    hatColor: p.colorSombrero ? hex(p.colorSombrero) : undefined, ruana: (p.ruana && p.estiloRuana !== 'boyacense') ? hex(p.ruana) : 0, ruanaB: (p.ruana && p.estiloRuana === 'boyacense') ? hex(p.ruana) : 0, prenda: String(p.prenda || ''), prendaColor: p.colorPrenda ? hex(p.colorPrenda) : undefined, acc2: acc, belts: !!p.correajes, bow: !!p.corbatin, apron: !!p.delantal, bun: !!p.mono,
    lance: acc === 'lanza', fish: acc === 'pez', basket: acc === 'canasta', flag: acc === 'bandera' ? ACENTO : 0, book: acc === 'libro' ? 0x7C2D12 : 0 };
}
const PJ = ((CFG.personajes && CFG.personajes.length) ? CFG.personajes : [{ id: 'p1', nombre: 'Personaje', sombrero: 'gorra' }])
  .slice(0, 12).map((p, i) => ({ id: String(p.id || 'p' + i), label: String(p.nombre || 'Personaje ' + (i + 1)), o: charOpts(p) }));
const pjById = (id) => PJ.find((p) => p.id === id) || PJ[0];
const COLORES = [
  { name: 'Amarillo', hex: 0xFFC83D, css: '#FFC83D', shape: 'tri', fg: 'rgba(17,21,54,0.55)' },
  { name: 'Azul', hex: 0x2F6BFF, css: '#2F6BFF', shape: 'cir', fg: 'rgba(255,255,255,0.65)' },
  { name: 'Verde', hex: 0x22A35A, css: '#22A35A', shape: 'sq', fg: 'rgba(255,255,255,0.65)' },
  { name: 'Rojo', hex: 0xE11D48, css: '#E11D48', shape: 'dia', fg: 'rgba(255,255,255,0.65)' },
];
const SHAPE_SVG = {
  tri: '<svg viewBox="0 0 16 16" width="22" height="22"><path d="M8 2 L14.5 14 H1.5 Z" fill="#111536"/></svg>',
  cir: '<svg viewBox="0 0 16 16" width="22" height="22"><circle cx="8" cy="8" r="6.5" fill="#fff"/></svg>',
  sq: '<svg viewBox="0 0 16 16" width="22" height="22"><rect x="2.5" y="2.5" width="11" height="11" rx="1.5" fill="#fff"/></svg>',
  dia: '<svg viewBox="0 0 16 16" width="22" height="22"><path d="M8 1.5 L14.5 8 L8 14.5 L1.5 8 Z" fill="#fff"/></svg>',
};
const PJ_MUSEO = {
  lancera: { label: 'Lancera llanera', skin: 0xB57A4F, shirt: 0xF8FAFC, pants: 0x1E3A8A, hair: 0x2B1B10, hat: 'llanero', ruana: 0xC81E3A, lance: true, bun: true },
  soldado: { label: 'Soldado patriota', skin: 0x8D5A3B, shirt: 0x1D4ED8, pants: 0xF1F5F9, hair: 0x1F140C, hat: 'shako', belts: true },
  pescador: { label: 'Pescador samario', skin: 0x6B4128, shirt: 0x0EA5E9, pants: 0xE5D3B3, hair: 0x111111, hat: 'straw', fish: true },
  comerciante: { label: 'Comerciante', skin: 0xE7B98F, shirt: 0x166534, pants: 0x3F3F46, hair: 0x5B3A1E, hat: 'top', bow: true },
  vendedora: { label: 'Vendedora', skin: 0x5A3420, shirt: 0xFACC15, pants: 0x7C3AED, hair: 0x111111, hat: 'scarf', basket: true, bun: true },
  impresor: { label: 'Impresor', skin: 0xC68A5E, shirt: 0x7C2D12, pants: 0x374151, hair: 0x2B1B10, hat: 'cap', apron: true },
};
// ================== 3D base ==================
const canvas = $('c');
let renderer = null, NO3D = false;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch (e) { NO3D = true; }
if (NO3D || !renderer) { NO3D = true; renderer = { setSize() { }, setPixelRatio() { }, render() { }, setAnimationLoop(f) { const step = (t) => { f(t); requestAnimationFrame(step); }; requestAnimationFrame(step); }, setClearAlpha() { }, shadowMap: {}, xr: {} }; }
else { renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace; }
const cam = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
const grad = new THREE.DataTexture(new Uint8Array([95, 95, 95, 255, 180, 180, 180, 255, 255, 255, 255, 255]), 3, 1); grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;
const toon = (c) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad });
// lienzo 2D para texturas; sin él (equipos muy viejos o pruebas) se omite la textura
function cv2d(w, h) { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; let g = null; try { g = cv.getContext('2d'); } catch (e) { } return g ? [cv, g] : [null, null]; }
function texOf(cv) { if (!cv) return null; const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
// ================== modelos de lugares hechos en Blender (luz y materiales horneados en la textura) ==================
// Orden de búsqueda: incrustado en el archivo, carpeta «modelos» de la página y, si es un archivo suelto con internet, la página publicada.
const MODELOS_WEB = 'https://ingeogeek.github.io/ava-ruta-libertad/ruta-libertad/modelos/';
const MODELOS_EMB = (() => { try { return JSON.parse($('ava-modelos').textContent) || {}; } catch (e) { return {}; } })();
const _mods = {};
function cargarModelo(id) {
  if (_mods[id]) return _mods[id];
  if (NO3D || typeof fetch === 'undefined') return (_mods[id] = Promise.reject(new Error('sin 3D')).catch(() => null));
  const parse = (buf) => new Promise((ok, no) => { const L = new GLTFLoader(); L.setMeshoptDecoder(MeshoptDecoder); L.parse(buf, '', (g) => ok(prepararGLB(g.scene, id)), no); });
  const baja = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); });
  let p;
  if (MODELOS_EMB[id]) p = Promise.resolve().then(() => { const b = atob(MODELOS_EMB[id]); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; });
  else { const local = /^https?:$/.test(location.protocol) ? baja('modelos/' + id + '.glb') : Promise.reject(new Error('archivo suelto')); p = local.catch(() => baja(MODELOS_WEB + id + '.glb')); }
  return (_mods[id] = p.then(parse).catch(() => { delete _mods[id]; return null; }));
}
// con internet y sin ahorro de datos, los modelos se descargan en segundo plano para que después sirvan sin conexión
function precargarModelos() { try { const c = navigator.connection || {}; if (NO3D || LIGERO || c.saveData || /2g/.test(c.effectiveType || '') || !/^https?:$/.test(location.protocol) || Object.keys(MODELOS_EMB).length || !DIORAMA) return; const l = ['florero', 'barco', 'sanfelipe', 'vargas', 'boyaca', 'plaza', 'quinta', 'santamarta']; (async () => { for (const m of l) { try { await fetch('modelos/' + m + '.glb'); } catch (e) { return; } } })(); } catch (e) { } }
function prepararGLB(g, id) {
  g.traverse((o) => { if (!o.isMesh) return; const m0 = o.material; const mapa = m0 && (m0.map || m0.emissiveMap); const vc = !!o.geometry.attributes.color && !mapa;
    if (mapa) { mapa.anisotropy = 4; mapa.colorSpace = THREE.SRGBColorSpace; }
    o.material = new THREE.MeshBasicMaterial({ map: mapa || null, vertexColors: vc, side: THREE.DoubleSide }); o.castShadow = o.receiveShadow = false; });
  g.userData.id = id; return g;
}
// Centra y escala un modelo: base en y = 0 y lado mayor = size
function ajustarGLB(src, size) { const c = src.clone(true); const w = new THREE.Group(); w.add(c); const b = new THREE.Box3().setFromObject(c), s = new THREE.Vector3(), k0 = new THREE.Vector3(); b.getSize(s); b.getCenter(k0); const k = size / Math.max(s.x, s.z); c.scale.multiplyScalar(k); c.position.set(-k0.x * k, -b.min.y * k, -k0.z * k); w.userData.k = k; return w; }
// Pone el modelo dentro de un grupo cuando llegue; mientras tanto (o sin red) queda lo que haya
function ponerModelo(id, padre, size, pos = [0, 0, 0], ry = 0) { if (LIGERO) return Promise.resolve(null); return cargarModelo(id).then((g) => { if (!g) return null; const m = ajustarGLB(g, size); m.position.set(...pos); if (id === 'santamarta' && pos.mar) m.position.y = pos[1] - 1.58 * size / 36; m.rotation.y = ry; padre.add(m); return m; }); }

// ================== lugares: paleta, música y modelo de cada región ==================
const LUGARES = {
  puerto: { n: 'Santa Marta', cielo: ['#5fb4dd', '#fbe3c0'], niebla: '#cfe4e6', suelo: ['#d9c48f', '#a9b062', '#6f8f45'], monte: '#5e8046', nieve: 1, camino: '#e6d6ae', mar: '#2c93ad', pista: ['#f3dfb4', '#2a9aa3'], borde: '#f8f1de', modelo: 'santamarta', son: 'caribe', palma: 1, lado: 'mar' },
  santafe: { n: 'Santafé', cielo: ['#7fbce6', '#ffe3c2'], niebla: '#dbe3e2', suelo: ['#8fa856', '#789548', '#5b7c3d'], monte: '#4f7148', nieve: 0, camino: '#cdb892', mar: '#4b8ea8', pista: ['#efe3cb', '#b8604a'], borde: '#fbf5e6', modelo: 'florero', son: 'altiplano', palma: 0 },
  cartagena: { n: 'Cartagena', cielo: ['#3fa9d8', '#ffe2b0'], niebla: '#d8ecec', suelo: ['#e2cd97', '#c3b06b', '#8c9a4d'], monte: '#8a8f52', nieve: 0, camino: '#ecdcb6', mar: '#22a0a8', pista: ['#f7c9a2', '#2aa198'], borde: '#fff4e0', modelo: 'sanfelipe', son: 'caribe', palma: 1, lado: 'mar' },
  andes: { n: 'Llanos y páramo', cielo: ['#86aecb', '#e7ecec'], niebla: '#cfdadf', suelo: ['#b5ad66', '#8d9550', '#64794a'], monte: '#6d7f63', nieve: 0, camino: '#bda478', mar: '#5d8a94', pista: ['#d9cf9a', '#6f8f52'], borde: '#efe9cf', modelo: 'boyaca', modelo2: 'vargas', son: 'llanos', palma: 0 },
  santamarta: { n: 'Santa Marta y Mamatoco', cielo: ['#e58f5e', '#ffe0a6'], niebla: '#f3d3aa', suelo: ['#dcc38b', '#b2a758', '#758c42'], monte: '#6c7f45', nieve: 1, camino: '#ead7aa', mar: '#2b8ba3', pista: ['#f6dcaa', '#c65f43'], borde: '#fff3d8', modelo: 'santamarta', son: 'caribe', palma: 1, lado: 'mar' },
  villa: { n: 'Una villa de la república', cielo: ['#8cc6e8', '#fff0cf'], niebla: '#e4e8df', suelo: ['#a9b05e', '#8a9a4c', '#66803f'], monte: '#5f7d49', nieve: 0, camino: '#d2bd94', mar: '#4f93a6', pista: ['#f0e4c8', '#5b8a6a'], borde: '#fbf6e6', modelo: 'plaza', son: 'altiplano', palma: 0 },
  cabildo: { n: 'De vuelta a Santa Marta', cielo: ['#f0a35f', '#ffe9b8'], niebla: '#f4dcb4', suelo: ['#d8c48c', '#a6a659', '#6f8a42'], monte: '#66803f', nieve: 1, camino: '#e8d6ab', mar: '#2b8ba3', pista: ['#f6dcaa', '#a6493a'], borde: '#fff3d8', modelo: 'quinta', son: 'caribe', palma: 1, lado: 'mar' },
};
const lugarDe = (st) => { const m = st ? MODS[st._mod] : null; return LUGARES[(m && m.lugar) || ''] || null; };
function cieloTex(c) { const [cv, g] = cv2d(4, 256); if (!g) return new THREE.Color(c[0]); const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, c[0]); q.addColorStop(0.62, c[1]); q.addColorStop(1, c[1]); g.fillStyle = q; g.fillRect(0, 0, 4, 256); return texOf(cv); }
for (const k in LUGARES) LUGARES[k]._cielo = null;
const cieloDe = (L) => (L._cielo = L._cielo || cieloTex(L.cielo));
const mezcla = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
// ruido suave y azar con semilla para que el paisaje sea siempre el mismo
function azar(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
const _h2 = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
function ruido(x, y) { const xi = Math.floor(x), yi = Math.floor(y), a = x - xi, b = y - yi, u = a * a * (3 - 2 * a), v = b * b * (3 - 2 * b); return lerp(lerp(_h2(xi, yi), _h2(xi + 1, yi), u), lerp(_h2(xi, yi + 1), _h2(xi + 1, yi + 1), u), v); }
const fbm = (x, y) => ruido(x, y) * 0.55 + ruido(x * 2.1 + 7, y * 2.1 + 3) * 0.3 + ruido(x * 4.3 + 1, y * 4.3 + 9) * 0.15;
// geometrías pequeñas que se repiten
function unir(partes) { // une geometrías {g, c} con color por vértice
  const P = [], N = [], C = []; partes.forEach(({ g, c }) => { const q = g.index ? g.toNonIndexed() : g; const p = q.attributes.position.array, n = q.attributes.normal.array, k = new THREE.Color(c); for (let i = 0; i < p.length; i += 3) { P.push(p[i], p[i + 1], p[i + 2]); N.push(n[i], n[i + 1], n[i + 2]); C.push(k.r, k.g, k.b); } });
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return o; }
const _T = (g, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s))); return g; };
function prismaTecho(w, h, d) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
const GEO = {
  arbol: () => unir([{ g: _T(new THREE.CylinderGeometry(0.16, 0.26, 1.6, 6), 0, 0.8, 0), c: '#6b4f2a' }, { g: _T(new THREE.IcosahedronGeometry(1.15, 1), 0, 2.4, 0, 0, 0, 0, [1.15, 0.9, 1.15]), c: '#4f7d3c' }, { g: _T(new THREE.IcosahedronGeometry(0.75, 1), 0.7, 2.05, 0.4), c: '#5f8f45' }, { g: _T(new THREE.IcosahedronGeometry(0.7, 1), -0.65, 2.2, -0.3), c: '#446f35' }]),
  palma: () => { const p = []; for (let i = 0; i < 5; i++) p.push({ g: _T(new THREE.CylinderGeometry(0.13 - i * 0.008, 0.16 - i * 0.008, 0.8, 6), i * i * 0.03, 0.4 + i * 0.78, 0), c: i % 2 ? '#a08a63' : '#8b754f' }); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283, h = new THREE.ConeGeometry(0.34, 2.0, 4); h.scale(1, 1, 0.16); h.translate(0, 1.0, 0); h.rotateX(0); h.applyMatrix4(new THREE.Matrix4().makeRotationZ(-1.95)); h.applyMatrix4(new THREE.Matrix4().makeRotationY(a)); h.translate(0.48, 4.05, 0); p.push({ g: h, c: k % 2 ? '#4f8a3a' : '#3f7532' }); } p.push({ g: _T(new THREE.SphereGeometry(0.3, 6, 5), 0.48, 3.95, 0), c: '#7a5a2e' }); return unir(p); },
  casa: () => unir([{ g: _T(new THREE.BoxGeometry(3, 1.7, 2.2), 0, 0.85, 0), c: '#f4ecd8' }, { g: _T(prismaTecho(2.8, 1.0, 3.4), 0, 1.65, 0, 0, Math.PI / 2, 0), c: '#b0583c' }, { g: _T(new THREE.BoxGeometry(0.6, 1.1, 0.08), -0.4, 0.55, 1.11), c: '#5a3d24' }, { g: _T(new THREE.BoxGeometry(0.5, 0.55, 0.08), 0.8, 0.95, 1.11), c: '#2f5a48' }]),
  bohio: () => unir([{ g: _T(new THREE.CylinderGeometry(1.15, 1.2, 1.2, 10), 0, 0.6, 0), c: '#d9bd86' }, { g: _T(new THREE.ConeGeometry(1.75, 1.6, 10), 0, 1.95, 0), c: '#a5823f' }, { g: _T(new THREE.BoxGeometry(0.55, 0.9, 0.12), 0, 0.45, 1.16), c: '#4c341d' }]),
  roca: () => unir([{ g: _T(new THREE.DodecahedronGeometry(0.6, 0), 0, 0.25, 0, 0.4, 0.2, 0, [1.2, 0.7, 1]), c: '#9b927f' }]),
  mata: () => unir([0, 1, 2, 3, 4].map((k) => ({ g: _T(new THREE.ConeGeometry(0.09, 0.8, 3), Math.cos(k * 1.26) * 0.16, 0.36, Math.sin(k * 1.26) * 0.16, Math.sin(k * 1.26) * 0.35, 0, -Math.cos(k * 1.26) * 0.35), c: k % 2 ? '#7f9a4a' : '#98a855' }))),
};
const matVC = () => new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
function sembrar(escena, tipo, lista) { // lista: [x, y, z, escala, giro, tinte]
  if (!lista.length) return null; const im = new THREE.InstancedMesh(GEO[tipo](), matVC(), lista.length); const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color();
  lista.forEach(([x, y, z, s, r, t], i) => { e.set(0, r, 0); q.setFromEuler(e); m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s)); im.setMatrixAt(i, m); c.setScalar(t); im.setColorAt(i, c); }); im.castShadow = true; im.frustumCulled = false; escena.add(im); return im; }
function mesh(geo, c, parent, x = 0, y = 0, z = 0) { const m = new THREE.Mesh(geo, typeof c === 'number' ? toon(c) : c); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; }
function lights(sc, sky = 0x8FD0FF, size = 35) {
  sc.background = new THREE.Color(sky); sc.add(new THREE.HemisphereLight(0xdff2ff, 0x8a6a4a, 1.6));
  const s = new THREE.DirectionalLight(0xffffff, 2.3); s.position.set(18, 30, 10); s.castShadow = true; s.shadow.mapSize.set(1024, 1024);
  Object.assign(s.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: 1, far: 120 }); s.target.position.set(0, 0, -25); sc.add(s, s.target);
}

function makeChar(o, parent) {
  const g = new THREE.Group(); const skin = toon(o.skin); const legs = [], arms = [];
  for (const sx of [-1, 1]) { const p = new THREE.Group(); p.position.set(sx * 0.22, 0.66, 0); mesh(new THREE.CapsuleGeometry(0.16, 0.28, 6, 10), o.pants, p, 0, -0.3, 0); mesh(new THREE.SphereGeometry(0.19, 12, 10), 0x2B1B10, p, 0, -0.58, 0.06).scale.set(1, 0.7, 1.35); g.add(p); legs.push(p); }
  mesh(new THREE.CapsuleGeometry(0.47, 0.38, 8, 18), o.shirt, g, 0, 1.12, 0);
  for (const sx of [-1, 1]) { const a = new THREE.Group(); a.position.set(sx * 0.55, 1.42, 0); mesh(new THREE.CapsuleGeometry(0.13, 0.36, 6, 10), o.shirt, a, 0, -0.3, 0); mesh(new THREE.SphereGeometry(0.15, 12, 10), skin, a, 0, -0.6, 0); a.rotation.z = sx * 0.2; g.add(a); arms.push(a); }
  const head = new THREE.Group(); head.position.set(0, 2.25, 0); g.add(head);
  mesh(new THREE.SphereGeometry(0.86, 32, 24), skin, head);
  for (const sx of [-1, 1]) { mesh(new THREE.SphereGeometry(0.12, 14, 12), 0x111536, head, sx * 0.3, 0.02, 0.79).scale.set(1, 1.35, 0.6); mesh(new THREE.SphereGeometry(0.04, 8, 6), 0xffffff, head, sx * 0.3 + 0.04, 0.09, 0.86); mesh(new THREE.SphereGeometry(0.13, 12, 10), 0xF29C9C, head, sx * 0.5, -0.2, 0.66).scale.set(1, 0.6, 0.4); }
  const mo = mesh(new THREE.TorusGeometry(0.11, 0.03, 6, 12, Math.PI), 0x111536, head, 0, -0.25, 0.83); mo.rotation.z = Math.PI;
  const hair = mesh(new THREE.SphereGeometry(0.9, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52), o.hair, head, 0, 0.02, -0.06); hair.rotation.x = -0.42;
  if (o.bun) mesh(new THREE.SphereGeometry(0.32, 14, 12), o.hair, head, 0, 0.42, -0.78);
  if (o.hat === 'llanero') { mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.07, 28), (o.hatColor ?? 0x8B5E34), head, 0, 0.62, 0); mesh(new THREE.CylinderGeometry(0.55, 0.66, 0.5, 24), (o.hatColor ?? 0x8B5E34), head, 0, 0.88, 0); mesh(new THREE.CylinderGeometry(0.665, 0.665, 0.12, 24), 0x111536, head, 0, 0.7, 0); }
  if (o.hat === 'shako') { mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.75, 24), (o.hatColor ?? 0x111536), head, 0, 1.0, 0); mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.06, 24, 1, false, -Math.PI / 2, Math.PI), 0x111536, head, 0, 0.64, 0.06); mesh(new THREE.SphereGeometry(0.18, 12, 10), 0xE11D48, head, 0, 1.48, 0.3); mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 16), 0xFFC83D, head, 0, 1.0, 0.55).rotation.x = Math.PI / 2; }
  if (o.hat === 'straw') { mesh(new THREE.CylinderGeometry(1.25, 1.3, 0.06, 28), (o.hatColor ?? 0xE8D29A), head, 0, 0.6, 0); mesh(new THREE.SphereGeometry(0.62, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2), (o.hatColor ?? 0xE8D29A), head, 0, 0.6, 0); mesh(new THREE.CylinderGeometry(0.625, 0.625, 0.1, 24), 0xC2410C, head, 0, 0.66, 0); }
  if (o.hat === 'top') { mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.06, 26), (o.hatColor ?? 0x3B2416), head, 0, 0.66, 0); mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.95, 24), (o.hatColor ?? 0x3B2416), head, 0, 1.15, 0); mesh(new THREE.CylinderGeometry(0.505, 0.505, 0.14, 24), 0xB91C1C, head, 0, 0.78, 0); }
  if (o.hat === 'scarf') { const s = mesh(new THREE.SphereGeometry(0.93, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.45), (o.hatColor ?? 0xF97316), head, 0, 0.08, -0.05); s.rotation.x = -0.3; mesh(new THREE.SphereGeometry(0.22, 12, 10), (o.hatColor ?? 0xF97316), head, 0, 0.95, -0.1); }
  if (o.hat === 'cap') { mesh(new THREE.SphereGeometry(0.88, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.32), (o.hatColor ?? 0x6B7280), head, 0, 0.12, 0); mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 20, 1, false, -Math.PI / 2, Math.PI), (o.hatColor ?? 0x4B5563), head, 0, 0.6, 0.55).scale.set(1.2, 1, 1); }
  if (o.ruana) { mesh(new THREE.CylinderGeometry(0.42, 0.82, 0.72, 20), o.ruana, g, 0, 1.27, 0); mesh(new THREE.TorusGeometry(0.64, 0.04, 6, 24), 0xFFC83D, g, 0, 1.05, 0).rotation.x = Math.PI / 2; }
  if (o.belts) { mesh(new THREE.BoxGeometry(0.12, 1.05, 0.06), 0xffffff, g, 0, 1.15, 0.47).rotation.z = 0.6; mesh(new THREE.BoxGeometry(0.12, 1.05, 0.06), 0xffffff, g, 0, 1.15, 0.475).rotation.z = -0.6; }
  if (o.bow) mesh(new THREE.BoxGeometry(0.34, 0.14, 0.08), 0xB91C1C, g, 0, 1.5, 0.42);
  if (o.apron) mesh(new THREE.BoxGeometry(0.66, 0.7, 0.06), 0xF5F5F4, g, 0, 0.95, 0.47);
  if (o.lance) { const L = new THREE.Group(); L.position.set(0, -0.6, 0.08); mesh(new THREE.CylinderGeometry(0.04, 0.04, 3.4, 8), 0x6B4F2A, L, 0, 0.9, 0); mesh(new THREE.ConeGeometry(0.1, 0.35, 10), 0xD1D5DB, L, 0, 2.75, 0); mesh(new THREE.BoxGeometry(0.03, 0.32, 0.5), 0xE11D48, L, 0, 2.35, -0.26); arms[1].add(L); }
  if (o.basket) { const B = new THREE.Group(); B.position.set(0, -0.72, 0.1); mesh(new THREE.CylinderGeometry(0.32, 0.24, 0.32, 16), 0xC08A4E, B); for (const [c, x] of [[0xE11D48, -0.1], [0xFFC83D, 0.08], [0x22A35A, 0]]) mesh(new THREE.SphereGeometry(0.11, 10, 8), c, B, x, 0.2, 0.05); arms[0].add(B); }
  if (o.fish) { const F = new THREE.Group(); F.position.set(0, -0.75, 0.1); mesh(new THREE.SphereGeometry(0.2, 12, 10), 0x60A5FA, F).scale.set(1.6, 0.8, 0.5); arms[0].add(F); }
  if (o.flag) { const Fl = new THREE.Group(); Fl.position.set(0, -0.62, 0.08); mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 8), 0x6B4F2A, Fl, 0, 0.6, 0); mesh(new THREE.BoxGeometry(0.03, 0.55, 0.85), o.flag, Fl, 0, 1.45, -0.43); arms[1].add(Fl); }
  if (o.book) { const Bk = new THREE.Group(); Bk.position.set(0, -0.7, 0.16); mesh(new THREE.BoxGeometry(0.34, 0.44, 0.1), o.book, Bk); mesh(new THREE.BoxGeometry(0.3, 0.4, 0.11), 0xF8FAFC, Bk, 0.03, 0, 0); arms[0].add(Bk); }
  extrasPJ(o, g, head, arms);
  g.userData = { legs, arms, head }; parent.add(g); return g;
}
function poseRun(c, t) { const ph = t * 11, s = Math.sin(ph); const { legs, arms, head } = c.userData; legs[0].rotation.x = s * 0.95; legs[1].rotation.x = -s * 0.95; arms[0].rotation.set(-s, 0, -0.3); arms[1].rotation.set(s, 0, 0.3); head.rotation.set(0.08, 0, s * 0.05); return Math.abs(Math.cos(ph)) * 0.25; }
function poseIdle(c, t) { const { legs, arms, head } = c.userData; const s = Math.sin(t * 3); legs[0].rotation.x = legs[1].rotation.x = 0; arms[0].rotation.set(0, 0, -0.2 - 0.06 * s); arms[1].rotation.set(0, 0, 0.2 + 0.06 * s); head.rotation.set(0, 0, 0.04 * s); return 0.04 * (1 + s); }
function poseCheer(c, t) { const { legs, arms, head } = c.userData; const ph = t * 7; legs[0].rotation.x = 0.35 * Math.sin(ph); legs[1].rotation.x = -0.35 * Math.sin(ph); arms[0].rotation.set(0, 0, -2.6 - 0.3 * Math.sin(ph)); arms[1].rotation.set(0, 0, 2.6 + 0.3 * Math.sin(ph)); head.rotation.set(0, 0, 0.08 * Math.sin(ph)); return Math.abs(Math.sin(ph * 0.5)) * 1.3; }
function poseFlail(c, t) { const { legs, arms } = c.userData; const ph = t * 16; legs[0].rotation.x = Math.sin(ph) * 1.1; legs[1].rotation.x = -Math.sin(ph) * 1.1; arms[0].rotation.set(0, 0, -2.3 + Math.sin(ph) * 0.6); arms[1].rotation.set(0, 0, 2.3 - Math.sin(ph) * 0.6); }
function poseWave(c, t) { const { legs, arms, head } = c.userData; const s = Math.sin(t * 9); legs[0].rotation.x = legs[1].rotation.x = 0; arms[0].rotation.set(0, 0, -0.2); arms[1].rotation.set(0, 0, 2.5 + 0.4 * s); head.rotation.set(0, 0, 0.06 * s); return 0.04; }

function makeSplash(sc) { const g = new THREE.Group(); const ring = new THREE.Mesh(new THREE.RingGeometry(0.6, 1.0, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, side: THREE.DoubleSide })); ring.rotation.x = -Math.PI / 2; g.add(ring); const drops = []; for (let k = 0; k < 14; k++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff })); g.add(d); drops.push({ d, a: Math.random() * 6.28, v: 3 + Math.random() * 4, u: 6 + Math.random() * 5 }); } g.userData = { ring, drops, t0: -99 }; g.visible = false; sc.add(g); return g; }
function updSplash(s, now) { const d = now - s.userData.t0; if (d < 0 || d > 1.6) { s.visible = false; return; } s.visible = true; const r = 1 + d * 5; s.userData.ring.scale.set(r, r, r); s.userData.ring.material.opacity = 1 - d / 1.6; s.userData.drops.forEach((o) => { o.d.position.set(Math.cos(o.a) * o.v * d, Math.max(0, o.u * d - 10 * d * d), Math.sin(o.a) * o.v * d); o.d.visible = o.u * d - 10 * d * d > -0.2; }); }
// ================== prendas, sombreros y objetos regionales de los personajes ==================
function extrasPJ(o, g, head, arms) {
  const hc = (d) => (o.hatColor ?? d);
  const ring = (r, y, c, par = head, tube = 0.035) => { const t = mesh(new THREE.TorusGeometry(r, tube, 6, 28), c, par, 0, y, 0); t.rotation.x = Math.PI / 2; return t; };
  // sombreros
  if (o.hat === 'vueltiao') { const c = hc(0xF1E9D2); mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.07, 30), c, head, 0, 0.6, 0); mesh(new THREE.CylinderGeometry(0.5, 0.62, 0.6, 24), c, head, 0, 0.92, 0);
    ring(0.82, 0.645, 0x111536); ring(1.06, 0.645, 0x111536); for (const y of [0.76, 0.9, 1.04]) { const r = 0.62 - (y - 0.62) * 0.2 + 0.015; mesh(new THREE.CylinderGeometry(r, r, 0.06, 24), 0x111536, head, 0, y, 0); } }
  if (o.hat === 'aguadeno') { const c = hc(0xF8FAFC); mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.06, 30), c, head, 0, 0.6, 0); mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.66, 24), c, head, 0, 0.94, 0); mesh(new THREE.CylinderGeometry(0.605, 0.605, 0.15, 24), 0x111536, head, 0, 0.7, 0); }
  if (o.hat === 'fieltro') { const c = hc(0x3F2A1D); mesh(new THREE.CylinderGeometry(0.98, 0.98, 0.06, 28), c, head, 0, 0.62, 0); mesh(new THREE.CylinderGeometry(0.5, 0.6, 0.48, 24), c, head, 0, 0.88, 0); mesh(new THREE.SphereGeometry(0.5, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), c, head, 0, 1.1, 0).scale.set(1, 0.3, 1); mesh(new THREE.CylinderGeometry(0.605, 0.605, 0.08, 24), 0x111536, head, 0, 0.7, 0); }
  if (o.hat === 'minero' || o.hat === 'obra') { const c = hc(o.hat === 'minero' ? 0xFACC15 : 0xF97316); mesh(new THREE.SphereGeometry(0.93, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), c, head, 0, 0.12, 0); ring(0.95, 0.13, c, head, 0.06);
    if (o.hat === 'minero') { const L = mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.16, 16), 0x374151, head, 0, 0.62, 0.84); L.rotation.x = Math.PI / 2; const f = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.02, 16), new THREE.MeshBasicMaterial({ color: 0xFEF08A }), head, 0, 0.62, 0.93); f.rotation.x = Math.PI / 2; }
    else { mesh(new THREE.BoxGeometry(0.16, 0.12, 1.5), c, head, 0, 1.03, 0); mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.05, 20, 1, false, -Math.PI / 2, Math.PI), c, head, 0, 0.18, 0.8).scale.set(1.3, 1, 0.8); } }
  if (o.hat === 'lana') { const c = hc(0xB91C1C); mesh(new THREE.SphereGeometry(0.92, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), c, head, 0, 0.3, 0); ring(0.9, 0.34, 0xF8FAFC, head, 0.08); ring(0.76, 0.78, 0xF8FAFC, head, 0.05); mesh(new THREE.SphereGeometry(0.22, 12, 10), 0xF8FAFC, head, 0, 1.26, 0); }
  if (o.hat === 'boina') { mesh(new THREE.SphereGeometry(0.9, 26, 14), hc(0x1F2937), head, 0.06, 0.68, -0.02).scale.set(1, 0.28, 1); mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.14, 8), hc(0x1F2937), head, 0.06, 0.98, -0.02); }
  if (o.hat === 'birrete') { const c = hc(0x111536); mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.4, 24), c, head, 0, 0.66, 0); mesh(new THREE.BoxGeometry(1.6, 0.06, 1.6), c, head, 0, 0.88, 0).rotation.y = Math.PI / 4; mesh(new THREE.BoxGeometry(0.04, 0.5, 0.04), 0xFACC15, head, 0.62, 0.65, 0.4); }
  // ruana boyacense: más larga, de lana, con franjas
  if (o.ruanaB) { mesh(new THREE.CylinderGeometry(0.42, 0.92, 0.86, 22), o.ruanaB, g, 0, 1.2, 0); const cl = new THREE.Color(o.ruanaB).lerp(new THREE.Color(0xffffff), 0.45).getHex();
    for (const [y, r] of [[0.92, 0.84], [1.02, 0.78], [1.42, 0.55]]) ring(r, y, cl, g, 0.03); mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.18, 16), o.ruanaB, g, 0, 1.68, 0); }
  // prendas
  const pc = (d) => (o.prendaColor ?? d);
  if (o.prenda === 'poncho') { const c = pc(0xF8FAFC); const s = mesh(new THREE.BoxGeometry(0.32, 0.07, 1.02), c, g, -0.44, 1.66, 0); s.rotation.z = 0.35;
    for (const z of [0.5, -0.5]) { mesh(new THREE.BoxGeometry(0.3, 0.8, 0.05), c, g, -0.48, 1.22, z); mesh(new THREE.BoxGeometry(0.3, 0.05, 0.06), 0xB91C1C, g, -0.48, 0.92, z); } }
  if (o.prenda === 'chaleco') { const c = pc(0x7C2D12); for (const x of [-0.24, 0.24]) mesh(new THREE.BoxGeometry(0.3, 0.68, 0.06), c, g, x, 1.16, 0.47); mesh(new THREE.BoxGeometry(0.8, 0.68, 0.06), c, g, 0, 1.16, -0.47); }
  if (o.prenda === 'bata') { mesh(new THREE.CylinderGeometry(0.52, 0.64, 1.05, 22), pc(0xF8FAFC), g, 0, 1.0, 0); mesh(new THREE.BoxGeometry(0.2, 0.98, 0.04), o.shirt, g, 0, 1.03, 0.585); for (const a of arms) mesh(new THREE.CapsuleGeometry(0.15, 0.34, 6, 10), pc(0xF8FAFC), a, 0, -0.3, 0); }
  if (o.prenda === 'pollera') { const c = pc(0xDC2626); mesh(new THREE.CylinderGeometry(0.46, 1.05, 0.62, 26), c, g, 0, 0.6, 0); ring(1.0, 0.33, new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.6).getHex(), g, 0.06); }
  if (o.prenda === 'panuelo') { ring(0.36, 1.64, pc(0xDC2626), g, 0.07); const t = mesh(new THREE.ConeGeometry(0.2, 0.34, 3), pc(0xDC2626), g, 0, 1.45, 0.44); t.rotation.x = Math.PI; }
  // objetos
  const strap = (c) => { mesh(new THREE.BoxGeometry(0.08, 1.25, 0.04), c, g, 0, 1.18, 0.48).rotation.z = -0.72; mesh(new THREE.BoxGeometry(0.08, 1.25, 0.04), c, g, 0, 1.18, -0.48).rotation.z = 0.72; };
  if (o.acc2 === 'mochila') { strap(0xE11D48); const B = new THREE.Group(); B.position.set(0.62, 0.82, 0.12); mesh(new THREE.CylinderGeometry(0.27, 0.23, 0.4, 18), 0xF59E0B, B); for (const [y, c] of [[-0.12, 0xE11D48], [0, 0x16A34A], [0.12, 0x2563EB]]) { const t = mesh(new THREE.TorusGeometry(0.255, 0.03, 6, 20), c, B, 0, y, 0); t.rotation.x = Math.PI / 2; } g.add(B); }
  if (o.acc2 === 'carriel') { strap(0x5B3A1E); const B = new THREE.Group(); B.position.set(0.6, 0.86, 0.14); mesh(new THREE.BoxGeometry(0.42, 0.34, 0.14), 0x7C4A21, B); mesh(new THREE.BoxGeometry(0.44, 0.16, 0.15), 0x5B3A1E, B, 0, 0.1, 0.01); g.add(B); }
  if (o.acc2 === 'tiple') { const T = new THREE.Group(); T.position.set(0.1, -0.72, 0.5); T.rotation.z = -0.95; mesh(new THREE.SphereGeometry(0.26, 14, 10), 0xC08A4E, T).scale.set(1, 1.25, 0.4); mesh(new THREE.BoxGeometry(0.09, 0.8, 0.06), 0x6B4F2A, T, 0, 0.62, 0); mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.04, 12), 0x3F2A1D, T, 0, 0.05, 0.1).rotation.x = Math.PI / 2; arms[0].add(T); }
  if (o.acc2 === 'maracas') for (const a of arms) { const M = new THREE.Group(); M.position.set(0, -0.72, 0.06); mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 8), 0x6B4F2A, M, 0, 0.12, 0); mesh(new THREE.SphereGeometry(0.17, 12, 10), 0xEA580C, M, 0, -0.1, 0); a.add(M); }
  if (o.acc2 === 'pica') { const K = new THREE.Group(); K.position.set(0, -0.62, 0.08); mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.5, 8), 0x6B4F2A, K, 0, 0.45, 0); const h = mesh(new THREE.BoxGeometry(0.09, 0.09, 0.95), 0x9CA3AF, K, 0, 1.15, 0); h.rotation.x = 0.25; arms[1].add(K); }
  if (o.acc2 === 'lupa') { const Lp = new THREE.Group(); Lp.position.set(0, -0.62, 0.08); mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.4, 8), 0x111536, Lp, 0, 0.2, 0); const r = mesh(new THREE.TorusGeometry(0.2, 0.04, 8, 20), 0x111536, Lp, 0, 0.58, 0); mesh(new THREE.CircleGeometry(0.18, 20), new THREE.MeshBasicMaterial({ color: 0xBFE3FF, transparent: true, opacity: 0.6, side: THREE.DoubleSide }), Lp, 0, 0.58, 0); arms[1].add(Lp); void r; }
  if (o.acc2 === 'balon') { const Bl = new THREE.Group(); Bl.position.set(0, -0.82, 0.14); mesh(new THREE.SphereGeometry(0.26, 16, 12), 0xF8FAFC, Bl); for (const [x, y, z] of [[0, 0.12, 0.22], [0.2, -0.05, 0.14], [-0.2, -0.05, 0.14]]) mesh(new THREE.SphereGeometry(0.07, 8, 6), 0x111536, Bl, x, y, z); arms[0].add(Bl); }
}
// ---------- mundo de la carrera ----------
const PISTA_M = [], AGUA_R = [], NUBES_R = [];
const sceneR = new THREE.Scene(); lights(sceneR, SKY); sceneR.fog = new THREE.Fog(SKY, 70, 170);
{ const w = mesh(new THREE.PlaneGeometry(600, 600), WATER, sceneR, 0, -12, 0); AGUA_R.push(w); w.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 50; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.6 + Math.random() * 1.6, 16), new THREE.MeshBasicMaterial({ color: WATER2 })); m.rotation.x = -Math.PI / 2; m.position.set((Math.random() - 0.5) * 160, -11.95, -Math.random() * 140 + 30); sceneR.add(m); NUBES_R.push(m); }
  for (let i = 0; i < 12; i++) { const g = new THREE.Group(); const n = 3 + Math.floor(Math.random() * 3); for (let k = 0; k < n; k++) mesh(new THREE.SphereGeometry(3 + Math.random() * 3, 14, 10), 0xffffff, g, k * 4 - n * 2, Math.random() * 2, 0); g.position.set((Math.random() - 0.5) * 180, 18 + Math.random() * 20, -60 - Math.random() * 90); sceneR.add(g); NUBES_R.push(g); }
  const box = (w, h, d, c, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), c, sceneR, x, y, z);
  box(22, 1.4, 10, PLAT, 0, -0.7, 2); box(22.4, 2.2, 10.4, 0x111536, 0, -1.6, 2);
  for (let i = 0; i < 11; i++) box(2, 0.05, 0.8, i % 2 ? 0xffffff : 0x111536, -10 + i * 2, 0.03, -2.4);
  for (let i = 0; i < 7; i++) PISTA_M.push(box(13, 1, 5.1, [PISTA1, PISTA2][i % 2], 0, -0.5, -5.55 - i * 5.1));
  box(13.4, 0.6, 35.8, 0x111536, 0, -1.25, -20.9);
  for (let i = 0; i < 8; i++) for (const sx of [-1, 1]) { box(0.6, 2.4, 0.6, 0xffffff, sx * 6.6, 0.9, -3 - i * 5); box(0.08, 0.9, 1.4, [0xE11D48, 0xFFC83D, 0x2F6BFF][i % 3], sx * 6.6, 1.8, -2.3 - i * 5); }
  box(15.6, 1, 0.4, 0x6B4F2A, 0, -0.6, -39.7); box(15.6, 1, 0.4, 0x6B4F2A, 0, -0.6, -54.5); box(0.4, 1, 15.2, 0x6B4F2A, -7.6, -0.6, -47.1); box(0.4, 1, 15.2, 0x6B4F2A, 7.6, -0.6, -47.1);
  for (const [x, z] of [[-7.6, -39.7], [7.6, -39.7], [-7.6, -54.5], [7.6, -54.5]]) { box(0.7, 6, 0.7, 0xffffff, x, 2.4, z); box(0.1, 1.3, 2, 0xFFC83D, x, 4.6, z + 1.05); }
}
function shapeTex(c) { const [cv, g] = cv2d(256, 256); if (!g) return null; g.fillStyle = c.css; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#111536'; g.lineWidth = 12; g.strokeRect(6, 6, 244, 244); g.fillStyle = c.fg; g.beginPath();
  if (c.shape === 'tri') { g.moveTo(128, 55); g.lineTo(205, 190); g.lineTo(51, 190); } if (c.shape === 'cir') g.arc(128, 128, 70, 0, 6.29); if (c.shape === 'sq') g.rect(63, 63, 130, 130); if (c.shape === 'dia') { g.moveTo(128, 48); g.lineTo(208, 128); g.lineTo(128, 208); g.lineTo(48, 128); }
  g.closePath(); g.fill(); return texOf(cv); }
const TILEPOS = [[-3.65, -43.4], [3.65, -43.4], [-3.65, -50.8], [3.65, -50.8]];
const tiles = COLORES.map((c, i) => { const side = toon(c.hex); const top = (() => { const tx = shapeTex(c); return new THREE.MeshToonMaterial({ map: tx, color: tx ? 0xffffff : c.hex, gradientMap: grad }); })(); const m = new THREE.Mesh(new THREE.BoxGeometry(7, 0.8, 7), [side, side, top, side, side, side]); m.castShadow = m.receiveShadow = true; m.position.set(TILEPOS[i][0], -0.4, TILEPOS[i][1]); sceneR.add(m); return { m, top, x: TILEPOS[i][0], z: TILEPOS[i][1], fall: -1, rise: -1 }; });
const splR = [0, 1, 2, 3, 4].map(() => makeSplash(sceneR));
const conf = []; { const cols = [0xE11D48, 0xFFC83D, 0x2F6BFF, 0x22A35A, 0xFF5FA2, 0xffffff]; for (let i = 0; i < 160; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.18), new THREE.MeshBasicMaterial({ color: cols[i % 6], side: THREE.DoubleSide })); m.visible = false; sceneR.add(m); conf.push({ m, x: (Math.random() - 0.5) * 20, z: -47 + (Math.random() - 0.5) * 18, y0: 14 + Math.random() * 10, v: 2.5 + Math.random() * 2.5, sp: Math.random() * 6, ph: Math.random() * 6 }); } }
let confT0 = -99;
// ---------- mundo del puente (de 2 a 6 tablas) ----------
const sceneP = new THREE.Scene(); lights(sceneP, SKY, 20);
const BASE_P = []; const AGUA_P = mesh(new THREE.BoxGeometry(80, 1, 40), WATER, sceneP, 0, -3.2, -5);
for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.3 + Math.random() * 0.9, 14), new THREE.MeshBasicMaterial({ color: WATER2 })); m.rotation.x = -Math.PI / 2; m.position.set((Math.random() - 0.5) * 14, -2.68, (Math.random() - 0.5) * 14 - 2); sceneP.add(m); BASE_P.push(m); }
for (const sx of [-1, 1]) { BASE_P.push(mesh(new THREE.BoxGeometry(30, 4, 40), 0x9BD67A, sceneP, sx * 23.2, -2, -5), mesh(new THREE.BoxGeometry(30, 0.4, 40), 0x6FB35A, sceneP, sx * 23.2, 0.05, -5)); }
for (let i = 0; i < 10; i++) { const sx = i % 2 ? 1 : -1; const tr = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.25, 0.3, 2, 8), 0x6B4F2A, tr, 0, 1, 0); mesh(new THREE.SphereGeometry(1.2, 12, 10), 0x3E8E57, tr, 0, 2.6, 0); tr.position.set(sx * (10 + Math.random() * 10), 0, -6 - Math.random() * 14); sceneP.add(tr); BASE_P.push(tr); }
const bridgeDeco = new THREE.Group(); sceneP.add(bridgeDeco);
let SLOTX = [], HECHOS = [], planks = [];
function plankTex(name, date) { const [cv, g] = cv2d(512, 560); if (!g) return null; g.fillStyle = date ? '#F3D9A8' : '#E3B577'; g.fillRect(0, 0, 512, 560); g.strokeStyle = 'rgba(60,35,10,0.35)'; g.lineWidth = 6; for (let k = 1; k < 5; k++) { g.beginPath(); g.moveTo(0, k * 112); g.bezierCurveTo(150, k * 112 + 12, 350, k * 112 - 12, 512, k * 112); g.stroke(); } g.strokeStyle = '#111536'; g.lineWidth = 18; g.strokeRect(9, 9, 494, 542);
  if (date) { g.fillStyle = '#111536'; g.beginPath(); if (g.roundRect) g.roundRect(60, 70, 392, 120, 28); else g.rect(60, 70, 392, 120); g.fill(); g.fillStyle = '#FFD66B'; g.font = "800 84px 'Baloo 2', sans-serif"; let fs = 84; while (g.measureText(date).width > 370 && fs > 40) { fs -= 4; g.font = `800 ${fs}px 'Baloo 2', sans-serif`; } const w = g.measureText(date).width; g.fillText(date, (512 - w) / 2, 160); }
  g.fillStyle = '#111536'; let fs = date ? 58 : 64; const lay = () => { g.font = `800 ${fs}px Nunito, sans-serif`; const words = String(name).split(' '); const lines = []; let cur = ''; for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (g.measureText(t).width > 440 && cur) { lines.push(cur); cur = wd; } else cur = t; } lines.push(cur); return lines; };
  let lines = lay(); while ((lines.length > (date ? 3 : 5) || lines.some((l) => g.measureText(l).width > 470)) && fs > 30) { fs -= 4; lines = lay(); }
  let y = date ? 300 : 300 - (lines.length - 1) * fs * 0.55; for (const l of lines) { g.fillText(l, (512 - g.measureText(l).width) / 2, y); y += fs * 1.08; }
  return texOf(cv); }
function buildBridge(hechos) {
  HECHOS = hechos.slice(0, 6); const n = HECHOS.length; const span = 12.8; const sp = n > 1 ? span / (n - 1) : 0;
  SLOTX = HECHOS.map((_, i) => (n > 1 ? -span / 2 + i * sp : 0));
  planks.forEach((p) => { sceneP.remove(p.m); p.m.geometry.dispose(); }); bridgeDeco.clear();
  const w = Math.min(6.2, Math.max(2.4, sp - 0.05));
  for (let i = 0; i <= n; i++) { const x = (SLOTX[0] - sp / 2) + i * sp; if (Math.abs(x) > 8.2) continue; mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.6, 10), 0x6B4F2A, bridgeDeco, x, -1.6, 1.85); mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.6, 10), 0x6B4F2A, bridgeDeco, x, -1.6, -1.85); }
  planks = HECHOS.map((h, i) => { const side = toon(0xC08A4E); const top = new THREE.MeshToonMaterial({ gradientMap: grad, color: 0xE3B577 }); const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.45, 3.45), [side, side, top, side, side, side]); m.castShadow = m.receiveShadow = true; m.visible = false; sceneP.add(m);
    const texN = plankTex(h.n, null), texD = plankTex(h.n, h.f || ''); if (texN) { top.map = texN; top.color.set(0xffffff); }
    return { i, m, top, texN, texD, slot: -1, dropT: -99, fallT: -1, glowT: -99 }; });
}
const splP = makeSplash(sceneP);
// ---------- mundo de la ruta: una plataforma por estación ----------
// Color de texto (blanco o tinta oscura) con mejor contraste WCAG sobre un fondo de color.
function tintaSobre(fondo) { const m = /^#?([0-9a-f]{6})$/i.exec(String(fondo || '').trim()); if (!m) return '#FFFFFF'; const n = parseInt(m[1], 16); const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; const lum = (x) => 0.2126 * lin((x >> 16) & 255) + 0.7152 * lin((x >> 8) & 255) + 0.0722 * lin(x & 255); const lf = lum(n), lb = 1, lo = lum(0x111536); const cb = (lb + 0.05) / (lf + 0.05), co = (lf + 0.05) / (lo + 0.05); if (Math.max(cb, co) < 4.5 && (lf + 0.05) / 0.05 > Math.max(cb, co)) return '#000000'; return cb >= co ? '#FFFFFF' : '#111536'; }
const KIND = { encuesta: { n: 'ENCUESTA', c: 0x2F6BFF, css: '#2F6BFF' }, lectura: { n: 'LECTURA', c: 0x22A35A, css: '#22A35A' }, carrera: { n: 'CARRERA', c: PISTA1, css: '#' + PISTA1.toString(16).padStart(6, '0') }, puente: { n: 'PUENTE DEL TIEMPO', c: 0xC08A4E, css: '#C08A4E' }, museo: { n: 'MUSEO', c: 0x7A1F2B, css: '#7A1F2B' }, cestas: { n: 'CESTAS', c: 0xF97316, css: '#F97316' }, parejas: { n: 'PAREJAS', c: 0x0EA5E9, css: '#0EA5E9' }, vf: { n: 'VERDADERO O FALSO', c: 0xDB2777, css: '#DB2777' }, completar: { n: 'COMPLETAR', c: 0x65A30D, css: '#65A30D' }, cierre: { n: 'BITÁCORA', c: 0x7C3AED, css: '#7C3AED' },
  noticia: { n: 'NOTICIA', c: 0x1D6F8F, css: '#1D6F8F' }, cadena: { n: 'PISTA DE LAS CAUSAS', c: 0xD9622B, css: '#D9622B' }, balsa: { n: 'LA BALSA', c: 0x0F8B8D, css: '#0F8B8D' }, lente: { n: 'ANTES Y DESPUÉS', c: 0x5B6EE1, css: '#5B6EE1' }, cabildo: { n: 'CABILDO', c: 0x8A3B2E, css: '#8A3B2E' }, vitrina: { n: 'MI VITRINA', c: 0xB8860B, css: '#B8860B' }, aventura: { n: 'AVENTURA', c: 0xE4572E, css: '#E4572E' } };
if (!(CFG.modulos || []).some((m) => m && m.lugar)) KIND.cierre.n = 'CIERRE DEL MÓDULO';
const sceneM = new THREE.Scene(); lights(sceneM, SKY, 45); sceneM.fog = new THREE.Fog(SKY, 70, 190);
if (!DIORAMA) { const w = mesh(new THREE.PlaneGeometry(600, 600), WATER, sceneM, 0, -3, 0); w.rotation.x = -Math.PI / 2; w.castShadow = false;
  for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.5 + Math.random() * 1.4, 16), new THREE.MeshBasicMaterial({ color: WATER2 })); m.rotation.x = -Math.PI / 2; m.position.set((Math.random() - 0.5) * 70, -2.95, 20 - Math.random() * (ESTACIONES.length * 10 + 50)); sceneM.add(m); }
  for (let i = 0; i < 14; i++) { const g = new THREE.Group(); const n = 3 + Math.floor(Math.random() * 3); for (let k = 0; k < n; k++) mesh(new THREE.SphereGeometry(2.5 + Math.random() * 2.5, 14, 10), 0xffffff, g, k * 3.4 - n * 1.7, Math.random() * 2, 0); g.position.set((Math.random() < 0.5 ? -1 : 1) * (16 + Math.random() * 30), 14 + Math.random() * 14, 10 - Math.random() * (ESTACIONES.length * 10 + 40)); sceneM.add(g); }
  const isl = mesh(new THREE.CylinderGeometry(5, 5.6, 1.4, 40), 0x9BD67A, sceneM, 0, -0.7, 11); mesh(new THREE.CylinderGeometry(5.7, 5.9, 2.2, 40), 0x6B4F2A, sceneM, 0, -2.2, 11); isl.receiveShadow = true;
}
const RPOS = ESTACIONES.map((s, i) => [Math.sin(i * 1.15) * 6.5, -i * 10]);
function platTex(i, estado) { const s = ESTACIONES[i]; const k = KIND[s.tipo]; const [cv, g] = cv2d(256, 256); if (!g) return null;
  g.fillStyle = estado === 'lock' ? '#D1D5DB' : (estado === 'done' ? '#BBF7D0' : '#FFFFFF'); g.beginPath(); g.arc(128, 128, 126, 0, 6.29); g.fill(); g.lineWidth = 14; g.strokeStyle = estado === 'lock' ? '#9CA3AF' : k.css; g.stroke();
  g.fillStyle = estado === 'lock' ? '#6B7280' : '#111536'; g.font = "800 120px 'Baloo 2', sans-serif"; const t = String(i + 1); g.fillText(t, 128 - g.measureText(t).width / 2, 150);
  g.font = '800 26px Nunito, sans-serif'; const lab = estado === 'lock' ? 'BLOQUEADA' : (estado === 'done' ? '¡LISTA!' : k.n.split(' ')[0]); g.fillText(lab, 128 - g.measureText(lab).width / 2, 200);
  return texOf(cv); }
const plats = DIORAMA ? [] : ESTACIONES.map((s, i) => { const g = new THREE.Group(); g.position.set(RPOS[i][0], 0, RPOS[i][1]); sceneM.add(g);
  const side = toon(KIND[s.tipo].c); const top = new THREE.MeshToonMaterial({ gradientMap: grad, color: 0xffffff }); const bot = toon(0x111536);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 1.2, 40), [side, top, bot]); m.position.y = -0.6; m.castShadow = m.receiveShadow = true; m.userData.st = i; g.add(m);
  mesh(new THREE.CylinderGeometry(3.45, 3.45, 0.5, 40), 0x111536, g, 0, -1.25, 0); mesh(new THREE.CylinderGeometry(1.1, 1.4, 2.4, 16), 0x6B4F2A, g, 0, -2.6, 0);
  const flag = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.2, 8), 0x111536, flag, 0, 1.6, 0); mesh(new THREE.BoxGeometry(0.05, 0.9, 1.3), ACENTO, flag, 0, 2.7, 0.65); flag.position.set(2.1, 0, -1.6); flag.visible = false; g.add(flag);
  if (i > 0) { const [px, pz] = RPOS[i - 1]; const dx = RPOS[i][0] - px, dz = RPOS[i][1] - pz; const len = Math.hypot(dx, dz) - 6.2; const w = mesh(new THREE.BoxGeometry(1.8, 0.5, len), PLAT, sceneM, px + dx / 2, -0.35, pz + dz / 2); w.rotation.y = Math.atan2(dx, dz); }
  return { g, m, side, top, flag, estado: '' }; });
let platMeshes = plats.map((p) => p.m);
// ================== mapa en relieve: el camino pasa por los lugares de cada módulo ==================
const DIO = { reg: -1, luz: null, lejos: null, mod: {}, sprites: [] };
const pathX = (z) => (z > 0 ? 0 : Math.sin(-z * 0.115) * 6.5);
// región (módulo) a la altura z, con mezcla en los límites
function regionEn(z) { const i = clamp(-z / 10, 0, ESTACIONES.length - 0.01); let a = 0; MODS.forEach((m, k) => { if (m.ini <= i + 0.5 && m.fin >= m.ini) a = k; }); const m = MODS[a]; const lim = m ? (m.ini - 0.5) : 0; const u = clamp((i - lim) / 1.2, 0, 1); const b = a > 0 ? a - 1 : a; return [b, a, u]; }
const LG = (k) => LUGARES[(MODS[k] || {}).lugar] || LUGARES.santafe;
const marL = (L) => (L.lado === 'mar' ? 1 : 0);
// sitios de los modelos: junto a la curva del camino, del lado contrario al desvío
const HITOS = []; if (DIORAMA) MODS.forEach((m, k) => { if (m.fin < m.ini) return; const L = LG(k); const usar = [L.modelo, L.modelo2].filter(Boolean); const cand = []; for (let i = m.ini; i <= m.fin; i++) cand.push([Math.abs(Math.sin((i + 0.3) * 1.15)), i]);
  usar.forEach((id, j) => { const mitad = cand.filter(([, i]) => (usar.length < 2 ? i >= m.ini + 1 && i <= m.ini + 3 : j === 0 ? i > (m.ini + m.fin) / 2 : i <= (m.ini + m.fin) / 2)); const el = (mitad.length ? mitad : cand).sort((a, b) => b[0] - a[0])[0]; if (!el) return; const z = -(el[1] + 0.3) * 10; let s = pathX(z) >= 0 ? -1 : 1; if (L.lado === 'mar' && s < 0) s = 1; const sz = id === 'santamarta' ? 17 : 13; HITOS.push({ id, k, z, x: pathX(z) + s * (sz * 0.5 + 3.8), size: sz, lado: s }); }); });
function alturaDio(x, z) {
  const [a, b, u] = regionEn(z); const d = Math.abs(x - pathX(z)); const cerca = ss(3.6, 11, d); const n = fbm(x * 0.055 + 20, z * 0.055);
  let h = cerca * (n * 5.2 - 1.1) + ss(17, 46, d) * (5 + 13 * fbm(x * 0.028 + 3, z * 0.028 + 8));
  const and = lerp(MODS[a] && MODS[a].lugar === 'andes' ? 1 : 0, MODS[b] && MODS[b].lugar === 'andes' ? 1 : 0, u); h *= 1 + 0.55 * and;
  const m = lerp(marL(LG(a)), marL(LG(b)), u); if (m > 0 && x < pathX(z)) { const c = ss(7.5, 13.5, d + (n - 0.5) * 3); h = lerp(h, -2.6, c * m); }
  for (const t of HITOS) { const q = Math.hypot((x - t.x), (z - t.z)); h = lerp(-0.15, h, ss(t.size * 0.55, t.size * 0.55 + 6, q)); }
  return h; }
function armarDiorama() {
  const n = ESTACIONES.length, z0 = 34, z1 = -(n * 10 + 62), W = 58, nx = 58, nz = Math.round((z0 - z1) / 2); const rnd = azar(1810);
  const cache = LUGARES; const cs = {}; for (const k in cache) { const L = cache[k]; cs[k] = L.suelo.concat([L.monte, L.camino]).map((c) => new THREE.Color(c)); }
  const P = new Float32Array((nx + 1) * (nz + 1) * 3), C = new Float32Array(P.length); const col = new THREE.Color(), col2 = new THREE.Color(), nieve = new THREE.Color('#f4f6f8'), roca = new THREE.Color('#9a8f7c'), arena = new THREE.Color('#ecd9a6');
  const pinta = (k, h, r, out) => { const c = cs[(MODS[k] || {}).lugar] || cs.santafe; if (r < 0.42) out.copy(c[0]).lerp(c[1], r / 0.42); else out.copy(c[1]).lerp(c[2], (r - 0.42) / 0.58); out.lerp(c[3], ss(3, 9, h) * 0.75); const L = LG(k); out.lerp(roca, ss(11, 15, h) * 0.7); if (L.nieve) out.lerp(nieve, ss(14, 17, h)); return out; };
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const z = z0 + (z1 - z0) * j / nz, x = pathX(z) * 0.4 - W + 2 * W * i / nx; const h = alturaDio(x, z); const q = (j * (nx + 1) + i) * 3; P[q] = x; P[q + 1] = h; P[q + 2] = z; const [a, b, u] = regionEn(z); const r = fbm(x * 0.13 + 5, z * 0.13 + 2); pinta(a, h, r, col); pinta(b, h, r, col2); col.lerp(col2, u); if (h < 0.1 && x < pathX(z)) col.lerp(arena, ss(0.1, -0.9, h) * lerp(marL(LG(a)), marL(LG(b)), u)); C[q] = col.r; C[q + 1] = col.g; C[q + 2] = col.b; }
  const idx = []; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if ((i + j) % 2) idx.push(a, b, c, b, d, c); else idx.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setIndex(idx); g.computeVertexNormals();
  const t = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true })); t.receiveShadow = true; sceneM.add(t);
  const mar = new THREE.Mesh(new THREE.PlaneGeometry(400, z0 - z1 + 200), new THREE.MeshLambertMaterial({ color: 0x2c93ad })); mar.rotation.x = -Math.PI / 2; mar.position.set(0, -1.05, (z0 + z1) / 2); mar.receiveShadow = true; sceneM.add(mar); DIO.mar = mar;
  // camino con bordes
  const cp = [], cc = [], ci = []; const pasos = Math.round((n * 10 + 10) / 1.25); for (let k = 0; k <= pasos; k++) { const z = 14 - (n * 10 + 14 - 6) * k / pasos, x = pathX(z), dx = pathX(z - 0.5) - pathX(z + 0.5), L = Math.hypot(dx, 1), nxn = 1 / L, nzn = dx / L; const [a, b, u] = regionEn(z); col.copy(cs[(MODS[a] || {}).lugar || 'santafe'][4]).lerp(cs[(MODS[b] || {}).lugar || 'santafe'][4], u);
    [-1.65, -1.35, 1.35, 1.65].forEach((w, q) => { cp.push(x + nxn * w, 0.07, z + nzn * w); const f = q === 0 || q === 3 ? 0.62 : 1; cc.push(col.r * f, col.g * f, col.b * f); }); if (k) for (let q = 0; q < 3; q++) { const A = (k - 1) * 4 + q, B = A + 1, D = k * 4 + q, E = D + 1; ci.push(A, B, D, B, E, D); } }
  const gc = new THREE.BufferGeometry(); gc.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); gc.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); gc.setIndex(ci); gc.computeVertexNormals(); const mc = new THREE.Mesh(gc, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); mc.receiveShadow = true; sceneM.add(mc);
  // vegetación y casas
  const S_ = { arbol: [], palma: [], casa: [], bohio: [], roca: [], mata: [] }; const libre = (x, z, r) => Math.abs(x - pathX(z)) > r && !HITOS.some((t2) => Math.hypot(x - t2.x, z - t2.z) < t2.size * 0.62 + 0.6);
  for (let k = 0; k < n * 26; k++) { const z = 20 - rnd() * (n * 10 + 60), x = pathX(z) + (rnd() - 0.5) * 2 * (rnd() < 0.62 ? 15 : 40); const h = alturaDio(x, z); if (h < -0.55 || h > 9 || !libre(x, z, 4.4)) continue; const lejos = Math.abs(x - pathX(z)) > 8 && Math.abs(x - pathX(z + 12)) > 5.5; const [a, b, u] = regionEn(z); const L = LG(rnd() < u ? b : a), lg = (MODS[rnd() < u ? b : a] || {}).lugar; const r = rnd(), s = 0.8 + rnd() * 0.65, g2 = rnd() * 6.28, ti = 0.82 + rnd() * 0.3;
    if (r < 0.10) S_.roca.push([x, h, z, s * 1.1, g2, ti]); else if (r < 0.34) S_.mata.push([x, h, z, s * 1.2, g2, ti]); else if (r < 0.43 && h < 2.6 && Math.abs(x - pathX(z)) > 7.5) S_[lg === 'andes' || (lg === 'santamarta' && rnd() < 0.55) ? 'bohio' : 'casa'].push([x, h - 0.08, z, 0.8 + rnd() * 0.2, Math.round(rnd() * 3) * 0.4 - 0.5, ti]); else if (!lejos) S_.mata.push([x, h, z, s * 1.2, g2, ti]); else if (L.palma && h < 2.4 && rnd() < 0.75) S_.palma.push([x, h - 0.05, z, s * 0.95, g2, ti]); else if (lg !== 'andes' || rnd() < 0.45) S_.arbol.push([x, h - 0.05, z, s, g2, ti]); }
  for (const k in S_) sembrar(sceneM, k, S_[k]);
  // luz que acompaña al personaje
  sceneM.traverse((o) => { if (o.isDirectionalLight) DIO.luz = o; }); if (DIO.luz) { Object.assign(DIO.luz.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 90 }); DIO.luz.shadow.camera.updateProjectionMatrix(); DIO.luz.color.set('#fff0d6'); DIO.luz.intensity = 2.5; }
  // sierra lejana que siempre se ve al fondo
  DIO.lejos = new THREE.Group(); [[0, '#7f95a3', 26, 0], [-14, '#a9bac2', 36, 1]].forEach(([dz, c, alto, q]) => { const pts = [], ix = []; const N = 46; for (let i = 0; i <= N; i++) { const x = -190 + 380 * i / N, h = 7 + alto * (0.25 + 0.75 * fbm(i * 0.21 + q * 9, q * 4)) * (0.6 + 0.4 * Math.sin(i / N * Math.PI)); pts.push(x, -8, 0, x, h, 0); if (i) { const a = (i - 1) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); gg.setIndex(ix); const m = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, fog: false })); m.position.z = dz; m.userData.c = new THREE.Color(c); DIO.lejos.add(m); }); sceneM.add(DIO.lejos);
  // estaciones
  ESTACIONES.forEach((s, i) => { const g = new THREE.Group(); g.position.set(RPOS[i][0], 0, RPOS[i][1]); sceneM.add(g); const k = KIND[s.tipo]; const piedra = 0xd8ccb2;
    const base = mesh(new THREE.CylinderGeometry(2.75, 3.0, 0.42, 28), piedra, g, 0, 0.12, 0); base.userData.st = i; const side = toon(k.c); const aro = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.1, 32), side); aro.position.y = 0.36; aro.receiveShadow = true; g.add(aro); const cen = mesh(new THREE.CylinderGeometry(1.95, 1.95, 0.12, 32), 0xf3ead4, g, 0, 0.37, 0); cen.castShadow = false;
    const pr = new THREE.Group(); pr.position.set(0, 0.42, -1.35); g.add(pr); utileria(s.tipo, pr, k.c); const flag = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.9, 8), 0x5a3d24, flag, 0, 1.45, 0); mesh(new THREE.BoxGeometry(0.05, 0.75, 1.15), ACENTO, flag, 0, 2.45, 0.58); flag.position.set(2.0, 0.3, -1.3); flag.visible = false; g.add(flag);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false })); sp.scale.set(1.75, 1.75, 1); sp.position.set(-2.35, 1.35, 1.15); g.add(sp); const poste = mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.0, 6), 0x5a3d24, g, -2.35, 0.5, 1.1); poste.castShadow = false;
    plats.push({ g, m: base, side, top: null, flag, sp, pr, estado: '' }); });
  platMeshes = plats.map((p) => p.m);
}
// objeto que identifica cada tipo de estación
function utileria(tipo, g, c) {
  const M_ = 0x7a5434, m = (geo, col, x, y, z, rx = 0, ry = 0, rz = 0) => { const o = mesh(geo, col, g, x, y, z); o.rotation.set(rx, ry, rz); return o; };
  const B = (w, h, d) => new THREE.BoxGeometry(w, h, d), Cy = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n);
  if (tipo === 'lectura' || tipo === 'completar') { m(B(1.5, 0.9, 0.7), M_, 0, 0.45, 0); m(B(0.75, 0.06, 0.95), 0xf8f1de, -0.38, 1.12, 0.05, 0.35, 0, 0.1); m(B(0.75, 0.06, 0.95), 0xf8f1de, 0.38, 1.12, 0.05, 0.35, 0, -0.1); m(B(1.6, 0.05, 1.0), 0x7a1f2b, 0, 1.05, 0.03, 0.35); }
  else if (tipo === 'encuesta') { m(B(1.6, 0.12, 0.9), M_, 0, 0.95, 0); [-0.65, 0.65].forEach((x) => m(B(0.12, 0.95, 0.7), M_, x, 0.47, 0)); m(B(0.7, 0.03, 0.55), 0xf8f1de, -0.2, 1.03, 0, 0, 0.2); m(Cy(0.02, 0.05, 0.75, 6), 0xf8fafc, 0.42, 1.35, 0, 0.2, 0, -0.35); m(Cy(0.12, 0.14, 0.2, 10), 0x111536, 0.42, 1.1, 0); }
  else if (tipo === 'noticia') { m(B(1.7, 1.15, 0.12), M_, 0, 1.45, 0); m(B(1.3, 0.85, 0.05), 0xf8f1de, 0, 1.45, 0.09); [0, 1, 2].forEach((i) => m(B(0.9, 0.06, 0.02), 0x6b5a43, 0, 1.68 - i * 0.2, 0.13)); [-0.7, 0.7].forEach((x) => m(B(0.12, 1.4, 0.12), M_, x, 0.7, -0.05)); m(new THREE.ConeGeometry(0.42, 0.5, 10), 0xc9a227, 0, 2.35, 0); }
  else if (tipo === 'carrera') { [-1.15, 1.15].forEach((x) => m(B(0.28, 2.5, 0.28), 0xffffff, x, 1.25, 0)); m(B(2.8, 0.7, 0.24), c, 0, 2.55, 0); for (let i = 0; i < 8; i++) m(B(0.33, 0.16, 0.05), i % 2 ? 0xffffff : 0x111536, -1.15 + i * 0.33, 2.28, 0.15); }
  else if (tipo === 'puente') { for (let i = 0; i < 5; i++) m(B(0.5, 0.12, 1.2), i % 2 ? 0xc08a4e : 0xa8733c, -1.2 + i * 0.6, 0.55 + 0.28 * Math.sin(i / 4 * Math.PI), 0); [-1.5, 1.5].forEach((x) => [-0.55, 0.55].forEach((z) => m(Cy(0.09, 0.11, 1.4, 8), M_, x, 0.7, z))); }
  else if (tipo === 'museo' || tipo === 'vitrina') { m(B(2.6, 0.22, 1.1), 0xf3ebdd, 0, 0.11, 0); [-0.95, -0.32, 0.32, 0.95].forEach((x) => m(Cy(0.15, 0.17, 1.4, 12), 0xfaf7ef, x, 0.92, 0.2)); m(B(2.5, 0.25, 1.0), 0xf3ebdd, 0, 1.74, 0); const t = m(prismaTecho(2.6, 0.65, 1.0), 0xc9a227, 0, 1.86, 0); t.rotation.y = 0; }
  else if (tipo === 'cadena') { ['#FFC83D', '#2F6BFF', '#22A35A'].forEach((k, i) => m(B(0.85, 0.85, 0.85), hex(k), -0.95 + i * 0.95, 0.43 + (i === 1 ? 0.0 : 0), 0, 0, 0.12 * (i - 1))); m(B(0.8, 0.8, 0.8), 0xE11D48, -0.45, 1.27, 0, 0, 0.3); }
  else if (tipo === 'balsa') { for (let i = 0; i < 5; i++) m(Cy(0.17, 0.17, 2.2, 8), i % 2 ? 0xb98a52 : 0x9c7040, 0, 0.2, -0.7 + i * 0.35, 0, 0, Math.PI / 2); m(Cy(0.06, 0.06, 2.0, 8), M_, 0, 1.2, 0); const v = m(B(1.3, 0.95, 0.04), 0xf5ead0, 0.05, 1.55, 0.05); v.rotation.y = 0.15; }
  else if (tipo === 'lente') { const r = m(new THREE.TorusGeometry(0.78, 0.13, 10, 28), 0xc9a227, 0, 1.55, 0); r.rotation.z = 0; m(new THREE.CircleGeometry(0.72, 28), new THREE.MeshBasicMaterial({ color: 0xbfe7f2, transparent: true, opacity: 0.75, side: THREE.DoubleSide }), 0, 1.55, 0); m(Cy(0.1, 0.13, 1.1, 8), M_, 0.62, 0.5, 0, 0, 0, 0.55); }
  else if (tipo === 'cabildo') { m(B(2.6, 1.5, 1.0), 0xf4ecd8, 0, 0.75, -0.1); [-0.8, 0, 0.8].forEach((x) => m(B(0.45, 0.95, 0.06), 0x5a3d24, x, 0.5, 0.43)); const t = m(prismaTecho(1.6, 0.7, 3.0), 0xb0583c, 0, 1.5, -0.1); t.rotation.y = Math.PI / 2; m(B(0.05, 1.2, 0.05), M_, 0, 2.6, 0); m(B(0.03, 0.4, 0.7), c, 0, 2.95, 0.35); }
  else if (tipo === 'aventura') { m(B(1.5, 0.35, 1), c, -0.85, 0.35, 0); m(B(1.5, 0.35, 1), 0xffc83d, 0.35, 1.05, 0); m(B(1.3, 0.35, 1), 0x2f6bff, 1.25, 1.8, 0); m(Cy(0.05, 0.05, 1.1, 6), M_, 1.5, 2.5, 0); m(B(0.7, 0.42, 0.04), 0xe11d48, 1.15, 2.8, 0); }
  else if (tipo === 'cierre') { m(B(1.3, 0.75, 0.85), 0x8b5e34, 0, 0.38, 0); const t = m(new THREE.CylinderGeometry(0.43, 0.43, 1.3, 14, 1, false, 0, Math.PI), 0xa8733c, 0, 0.75, 0); t.rotation.set(0, 0, Math.PI / 2); m(B(1.34, 0.1, 0.88), 0xc9a227, 0, 0.72, 0); m(B(0.2, 0.26, 0.08), 0xc9a227, 0, 0.72, 0.46); }
  else { m(B(1.4, 0.8, 0.8), c, 0, 0.4, 0); m(B(1.5, 0.12, 0.9), 0xffffff, 0, 0.85, 0); }
}
function letrero(i, estado) { const k = KIND[ESTACIONES[i].tipo]; const [cv, g] = cv2d(160, 160); if (!g) return null; g.beginPath(); g.arc(80, 80, 72, 0, 6.29); g.fillStyle = estado === 'lock' ? '#e5e7eb' : estado === 'done' ? '#bbf7d0' : '#ffffff'; g.fill(); g.lineWidth = 13; g.strokeStyle = estado === 'lock' ? '#8b93a1' : k.css; g.stroke(); g.lineWidth = 4; g.strokeStyle = '#111536'; g.beginPath(); g.arc(80, 80, 78, 0, 6.29); g.stroke(); g.fillStyle = estado === 'lock' ? '#6b7280' : '#111536'; g.font = "800 82px 'Baloo 2', sans-serif"; g.textAlign = 'center'; g.fillText(String(i + 1), 80, 110); return texOf(cv); }
function pintarPlatDio(p, i, e) { const tx = letrero(i, e); if (tx) { if (p.sp.material.map) p.sp.material.map.dispose(); p.sp.material.map = tx; p.sp.material.needsUpdate = true; } p.side.color.set(e === 'lock' ? 0xa9a597 : KIND[ESTACIONES[i].tipo].c); p.flag.visible = e === 'done'; }
function modelosCerca(k) { if (LIGERO) return; HITOS.forEach((t) => { if (t.g || Math.abs(t.k - k) > 1) return; t.g = new THREE.Group(); t.g.position.set(t.x, -0.62, t.z); sceneM.add(t.g); const ry = { santamarta: -0.5 * t.lado, florero: -0.35 * t.lado, sanfelipe: -0.3 * t.lado, boyaca: -0.55 * t.lado, vargas: -0.3 * t.lado, plaza: -0.45 * t.lado, quinta: -0.4 * t.lado }[t.id] || 0; ponerModelo(t.id, t.g, t.size, t.id === 'santamarta' ? Object.assign([0, -0.35, 0], { mar: 1 }) : [0, 0, 0], ry); }); }
function updateDiorama(dt) {
  const k = (ESTACIONES[CUR] || {})._mod || 0; const L = LG(k);
  if (DIO.reg !== k) { const ini = DIO.reg < 0; DIO.reg = k; sceneM.background = cieloDe(L); modelosCerca(k); if (!ini) motivo(L.son); }
  const f = 1 - Math.exp(-2 * dt); sceneM.fog.color.lerp(new THREE.Color(L.niebla), f); sceneM.fog.near = 40; sceneM.fog.far = 150; DIO.mar.material.color.lerp(new THREE.Color(L.mar), f);
  DIO.lejos.position.set(cam.position.x * 0.7, 0, cam.position.z - 118); DIO.lejos.children.forEach((m, i) => m.material.color.copy(m.userData.c).lerp(sceneM.fog.color, i ? 0.62 : 0.42));
  if (DIO.luz && player) { const z = player.position.z; DIO.luz.position.set(player.position.x + 16, 26, z + 14); DIO.luz.target.position.set(player.position.x, 0, z - 4); DIO.luz.target.updateMatrixWorld(); }
}
if (DIORAMA && !NO3D) { try { armarDiorama(); } catch (e) { console.warn('diorama', e); } }
// ================== estado, registro y cámara ==================
const reg = createRegistro(CFG.id ? CFG : Object.assign({ id: 'ava' }, CFG), { onChange: () => syncChip() });
const DB = reg.store;
// Cada respuesta equivocada queda en PROG.err[estación] para el repaso del cierre del módulo.
function anotarError(tipo, o) {
  if (!PROG || !o || !o.estacion || !o.pregunta || o.correcta == null || o.correcta === '' || o.acierto !== 0 || ['respuesta', 'puente', 'repaso', 'reflexion'].includes(tipo)) return;
  const E = PROG.err = PROG.err || {}; const l = E[o.estacion] = E[o.estacion] || []; const q = String(o.pregunta).slice(0, 400);
  if (l.some((x) => x.q === q)) return; l.push({ q, ok: String(o.correcta).slice(0, 300), el: String(o.respuesta || '').slice(0, 300), tipo }); if (l.length > 30) l.shift(); }
{ const add0 = reg.add.bind(reg); reg.add = (tipo, o) => { try { anotarError(tipo, o); } catch (e) { } return add0(tipo, o); }; }
// modo ligero: sin 3D en los juegos y menos carga gráfica (para celulares de gama baja)
const LIGERO = DB.get('ligero', false) === true;
const USE2D = NO3D || CFG.solo2D === true || LIGERO;
if (LIGERO && !NO3D) { try { renderer.setPixelRatio(1); renderer.shadowMap.enabled = false; } catch (e) { } }
let player = null, USER = null, PROG = null, CUR = 0, ACTIVE = null;
let pjSel = PJ[0].id;

const S = { mode: 'login', t: 0, phase: '', pt: 0, q: 0, order: [], choice: -1, score: 0, timer: 0, fails: 0, walkX: -9.6, calab: null, falling: -1, hits: 0, rounds: 5, tlim: 15 };
const START = [0, 0.6], STANDBY = [0, -37.4];
const posP = new THREE.Vector3(0, 0, 0.6); let target = null, faceCam = true;
function spotFor(i) { return [TILEPOS[i][0] + 0.4, TILEPOS[i][1] + 0.6]; }

function resize() { const w = window.innerWidth, h = window.innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
window.addEventListener('resize', resize); resize();
function camFor(target, back, height, lookOffY = 0) {
  const a = cam.aspect; const k = a < 1 ? clamp(0.85 / a, 1, 2.3) : 1; cam.fov = a < 1 ? 58 : 50; cam.updateProjectionMatrix();
  return [[target[0], height * k, target[2] + back * k], [target[0], lookOffY, target[2]]];
}
let camP = new THREE.Vector3(0, 6, 12), camL = new THREE.Vector3(0, 1, -8);
function smoothCam(pos, look, dt, rate = 3) { const k = 1 - Math.exp(-rate * dt); camP.lerp(new THREE.Vector3(...pos), k); camL.lerp(new THREE.Vector3(...look), k); cam.position.copy(camP); cam.lookAt(camL); }
// Centro del espacio que deja libre la tarjeta: abajo en vertical, a la derecha en horizontal
let HUECO = { t: -9, v: [0, 0], alto: 1 };
function huecoLibre(caja, panel) { if (S.t - HUECO.t < 0.15 && HUECO.p === panel) return HUECO.v; const w = window.innerWidth, h = window.innerHeight; const p = $(panel), b = $(caja); let v = [0, 0], alto = h; if (p && b && !p.hidden) { const r = b.getBoundingClientRect(); if (r.height) { if (w / h < 1) { const sup = 58, inf = Math.max(sup + 60, r.top); alto = inf - sup; v = [0, h / 2 - (sup + inf) / 2]; } else if (r.left > w * 0.3) v = [w / 2 - r.left / 2, 0]; else if (r.top > h * 0.4) { alto = r.top - 58; v = [0, h / 2 - (58 + r.top) / 2]; } } } HUECO = { t: S.t, v, alto, p: panel }; return v; }
function viewShift() { const w = window.innerWidth, h = window.innerHeight; cam.clearViewOffset();
  if (S.mode === 'race') { const libre = ['intro', 'run', 'respawn', 'fundido'].includes(S.phase); S.vk = lerp(S.vk || 0, libre ? 0 : 1, 0.12); if (w / h < 1) cam.setViewOffset(w, h, 0, -h * 0.2 * S.vk, w, h); else cam.setViewOffset(w, h, -w * 0.18 * S.vk, 0, w, h); }
  if (S.mode === 'puente' || S.mode === 'mini') { const [ox, oy] = huecoLibre(S.mode === 'puente' ? 'bridgeBox' : 'miniSheet', S.mode === 'puente' ? 'bridgeUI' : 'mini'); S.ox = lerp(S.ox || 0, ox, 0.15); S.oy = lerp(S.oy || 0, oy, 0.15); cam.setViewOffset(w, h, S.ox, S.oy, w, h); }
  if (S.mode === 'ruta') { if (w / h < 1) cam.setViewOffset(w, h, 0, h * 0.16, w, h); else cam.setViewOffset(w, h, w * 0.18, 0, w, h); } }

// ================== interfaz general ==================
const PANELES = ['menu', 'ruta', 'rMenu', 'stDone', 'enc', 'lect', 'hud', 'qcard', 'calab', 'bridgeUI', 'rankPanel', 'cert', 'pinBox', 'docente', 'museo', 'arOverlay', 'mini', 'estudio', 'progreso', 'morral', 'libre', 'runUI', 'avUI'];
function showPanel(id) { const ids = Array.isArray(id) ? id : [id]; for (const p of PANELES) { const e = $(p); if (e) e.hidden = !ids.includes(p); } $('menuBottom').hidden = !ids.includes('menu') || ids.includes('rankPanel') || ids.includes('pinBox') || ids.includes('docente'); const pt = $('pjTag'); if (pt) pt.hidden = NO3D || $('menuBottom').hidden; if (!$('menuBottom').hidden && typeof MENU !== 'undefined') MENU.frameT = -9; }
function toast(txt, color = '#111536', ms = 1600) { const t = $('toast'); t.textContent = txt; t.style.background = color; t.hidden = false; t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; clearTimeout(toast.h); toast.h = setTimeout(() => (t.hidden = true), ms); }
function setScore() { $('pts').textContent = S.score; }
const inFrameTop = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
function descargar(nombre, texto, tipo = 'text/csv') { try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([texto], { type: tipo })); a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); return true; } catch (e) { toast('No se pudo descargar aquí', '#E11D48'); return false; } }

// textos e identidad del ambiente
(function aplicarTema() {
  try { document.title = CFG.titulo || 'Ambiente gamificado'; } catch (e) { }
  const r = document.documentElement.style; r.setProperty('--principal', T.principal); r.setProperty('--acento', T.acento); r.setProperty('--interfaz', T.interfaz); r.setProperty('--cielo', T.cielo);
  const mt = document.querySelector('meta[name=theme-color]'); if (mt) mt.content = T.principal;
  $('mEtiq').textContent = CFG.etiqueta || ''; $('mEtiq').hidden = !CFG.etiqueta; $('mTit').textContent = CFG.titulo || 'Ambiente de aprendizaje'; $('mSub').textContent = CFG.subtitulo || '';
  $('mInst').textContent = [CFG.institucion, CFG.curso ? 'Curso ' + CFG.curso : ''].filter(Boolean).join(' · ');
  const ing = CFG.ingreso || {}; $('codeWrap').hidden = ing.pedirCodigo === false; $('codeLab').textContent = ing.etiquetaCodigo || 'Tu código'; $('nickLab').textContent = ing.etiquetaSeudonimo || 'Tu seudónimo';
})();

// ================== sincronización con la nube ==================
function hayUrl() { return !!((CFG.registro || {}).url || '').trim(); }
function syncChip() { const c = $('rSync'); if (!c) return; const n = reg.pendientes(); c.className = 'chip';
  if (!hayUrl()) { c.textContent = 'Guardado aquí'; c.classList.add('off'); return; }
  if (navigator.onLine === false) { c.textContent = n ? `Sin señal · ${n} guardados` : 'Sin señal'; c.classList.add('off'); return; }
  if (n) { c.textContent = `${n} por enviar`; c.classList.add('wait'); } else { c.textContent = 'Nube al día'; c.classList.add('ok'); } }
async function syncTodo() { if (!hayUrl()) return { ok: false, motivo: 'sin_url' }; let total = 0; for (let k = 0; k < 20; k++) { const r = await reg.sync(); if (!r.ok) return Object.assign(r, { total }); total += r.n || 0; if (!r.n || reg.pendientes() === 0) break; } syncChip(); return { ok: true, total }; }
window.addEventListener('online', () => { syncChip(); syncTodo(); });
window.addEventListener('offline', syncChip);
setInterval(() => { if (USER && reg.pendientes() && navigator.onLine !== false) syncTodo(); }, 45000);

// ================== tiempo de uso ==================
// Solo cuenta el tiempo con la app a la vista y con algún toque en el último minuto y medio.
let hiddenAt = 0, sesionT0 = Date.now();
['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach((t) => window.addEventListener(t, () => reg.actividad(), { passive: true, capture: true }));
function sumarSeg(seg) { if (PROG && seg > 0) { PROG.seg = (PROG.seg || 0) + seg; guardarProg(); } }
function tiempoReg(est) { const seg = reg.registrarTiempo({ estacion: est || (ACTIVE ? ACTIVE.id : '') }); sumarSeg(seg); return seg; }
function segTotal() { return (PROG ? PROG.seg || 0 : 0) + reg.tiempoPendiente(); }
function minTxt(seg) { const m = Math.round(seg / 60); return m < 1 ? (seg > 0 ? 'menos de 1 min' : '0 min') : m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; }
document.addEventListener('visibilitychange', () => { reg.visible(!document.hidden); if (!USER) return;
  if (document.hidden) { hiddenAt = Date.now(); tiempoReg(); reg.add('pausa', { estacion: ACTIVE ? ACTIVE.id : '' }); voz.stop(); reg.beacon(); }
  else if (hiddenAt) { reg.add('regreso', { estacion: ACTIVE ? ACTIVE.id : '', segundos: Math.round((Date.now() - hiddenAt) / 1000) }); hiddenAt = 0; syncTodo(); } });
window.addEventListener('pagehide', () => { if (!USER) return; tiempoReg(); reg.add('salida', { segundos: Math.round((Date.now() - sesionT0) / 1000) }); reg.beacon(); });
setInterval(() => { if (USER && !document.hidden) tiempoReg(); }, 180000);

// ================== aviso de modo ligero ==================
// Si el celular dibuja muy pocos cuadros por segundo en 3D, se ofrece el modo ligero una sola vez.
// Solo cuentan los cuadros de la ruta con la pestaña visible y enfocada. Las pausas largas (pestaña en
// segundo plano, ventana tapada, carga de una estación) no se cuentan como lentitud: se descarta el
// cuadro y se reinicia la ventana de medición. Se necesitan 3 ventanas lentas seguidas.
function crearMedidorFps(op = {}) {
  const VENT = op.ventana || 4000, MIN = op.minFps || 18, PAUSA = op.pausa || 400, CALENT = op.calentamiento || 3000, SEGUIDAS = op.seguidas || 3;
  let prev = 0, inicioActivo = 0, n = 0, acum = 0, malas = 0;
  const reiniciar = () => { prev = 0; n = 0; acum = 0; };
  return {
    reiniciar() { reiniciar(); inicioActivo = 0; malas = 0; },
    // t: hora del cuadro en ms; activo: la ruta está a la vista y la página tiene el foco
    cuadro(t, activo) {
      if (!activo) { reiniciar(); inicioActivo = 0; return false; }
      if (!inicioActivo) inicioActivo = t;
      if (t - inicioActivo < CALENT) { prev = t; return false; }
      if (!prev) { prev = t; return false; }
      const dt = t - prev; prev = t;
      if (dt > PAUSA) { n = 0; acum = 0; return false; }
      n++; acum += dt;
      if (acum >= VENT) { const fps = n * 1000 / acum; n = 0; acum = 0;
        if (fps < MIN) malas++; else malas = 0;
        if (malas >= SEGUIDAS) { malas = 0; return true; } }
      return false;
    },
  };
}
(function vigilarFps() {
  if (USE2D || DB.get('ligero_preguntado', false)) return; const med = crearMedidorFps();
  const foco = () => { try { return document.hasFocus(); } catch (e) { return true; } };
  window.addEventListener('blur', () => med.reiniciar()); document.addEventListener('visibilitychange', () => med.reiniciar());
  function f(t) {
    const activo = !document.hidden && foco() && !!USER && S.mode === 'ruta';
    if (med.cuadro(t, activo)) { const b = $('lowfps'); if (b && !DB.get('ligero_preguntado', false)) b.hidden = false; return; }
    requestAnimationFrame(f); }
  requestAnimationFrame(f);
})();
function ponerLigero(v) { DB.set('ligero', !!v); DB.set('ligero_preguntado', true); toast(v ? 'Modo ligero activado. Se reinicia la app…' : 'Modo completo activado. Se reinicia la app…', '#1D4ED8', 1400); setTimeout(() => location.reload(), 1200); }
$('lowYes').onclick = () => ponerLigero(true);
$('lowNo').onclick = () => { DB.set('ligero_preguntado', true); $('lowfps').hidden = true; };
// ================== entrada animada: carrusel de personajes, confeti y cámara que deja ver a todos ==================
const menuScene = new THREE.Scene(); lights(menuScene, SKY, 14);
const MENU = { chars: [], cur: 0, f: 0, t0: -1, cheer: -9, spin: -9, wave: 0, landed: false, frame: null, frameT: -9, tap: null };
const MENU_VIEJO = [];
{ // podio, aro y banderines
  mesh(new THREE.CylinderGeometry(3, 3.2, 0.6, 40), PLAT, menuScene, 0, -0.3, 0);
  const aro = mesh(new THREE.TorusGeometry(3.05, 0.09, 8, 48), 0x111536, menuScene, 0, 0.01, 0); aro.rotation.x = Math.PI / 2;
  MENU_VIEJO.push(mesh(new THREE.CylinderGeometry(9, 10, 0.5, 40), 0x7DD87D, menuScene, 0, -0.85, -3));
  const cols = [0xE11D48, 0xFFC83D, 0x2F6BFF, 0x22A35A, 0xFF5FA2, 0xF97316];
  for (let k = 0; k < 15; k++) { const u = k / 14, x = -8 + 16 * u, y = 5.6 - 1.1 * Math.sin(Math.PI * u); const b = mesh(new THREE.ConeGeometry(0.34, 0.75, 3), cols[k % cols.length], menuScene, x, y - 0.38, -4); b.rotation.z = Math.PI; b.rotation.y = Math.PI / 6; }
}
const nubes = []; for (let k = 0; k < 5; k++) { const g = new THREE.Group(); for (const [x, y, r] of [[0, 0, 1.1], [1.1, -0.2, 0.85], [-1.1, -0.25, 0.8], [0.45, 0.45, 0.8]]) mesh(new THREE.SphereGeometry(r, 14, 10), 0xffffff, g, x, y, 0); g.position.set(-16 + k * 8, 7 + (k % 2) * 1.6, -14 - (k % 3) * 3); g.userData.v = 0.35 + (k % 3) * 0.15; menuScene.add(g); nubes.push(g); }
if (DIORAMA && !NO3D) { const L = LUGARES.puerto; menuScene.background = cieloDe(L); menuScene.fog = new THREE.Fog(new THREE.Color(L.niebla), 50, 170); MENU_VIEJO.forEach((m) => { m.visible = false; }); const mar = new THREE.Mesh(new THREE.PlaneGeometry(400, 260).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: L.mar })); mar.position.set(0, -1.6, -100); menuScene.add(mar);
  const pl = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 11.5, 1.2, 26), new THREE.MeshLambertMaterial({ color: 0xe6d3a0, flatShading: true })); pl.position.set(0, -1.2, -1.5); pl.receiveShadow = true; menuScene.add(pl); const pm = []; const rp = azar(3); [[-6.4, -3.6], [6.6, -3.2], [-7.6, -1.2], [8, -0.6], [-5, -6]].forEach(([x, z]) => pm.push([x, -0.7, z, 1.1 + rp() * 0.4, rp() * 6, 1])); sembrar(menuScene, 'palma', pm); setTimeout(() => { if (!LIGERO) ponerModelo('santamarta', menuScene, 74, Object.assign([3, -1.58, -52], { mar: 1 }), 0); }, 300); }
const mConf = []; { const cols = [0xE11D48, 0xFFC83D, 0x2F6BFF, 0x22A35A, 0xFF5FA2, 0xffffff];
  for (let i = 0; i < 90; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.14), new THREE.MeshBasicMaterial({ color: cols[i % 6], side: THREE.DoubleSide })); m.visible = false; menuScene.add(m); mConf.push({ m, p: new THREE.Vector3(), v: new THREE.Vector3(), sp: 2 + Math.random() * 6, life: 0 }); } }
function burst(n = 60, y = 2.6) { let k = 0; for (const c of mConf) { if (c.life > 0) continue; c.life = 1.6 + Math.random() * 0.8; c.p.set((Math.random() - 0.5) * 0.8, y, (Math.random() - 0.5) * 0.8); const a = Math.random() * Math.PI * 2, s = 2 + Math.random() * 4; c.v.set(Math.cos(a) * s, 5 + Math.random() * 5, Math.sin(a) * s * 0.5); if (++k >= n) break; } }
const wrapN = (x) => { const n = MENU.chars.length || 1; return x - n * Math.round(x / n); };
function initMenuChars() { MENU.chars.forEach((c) => menuScene.remove(c)); MENU.chars = PJ.map((p) => makeChar(p.o, menuScene)); }
initMenuChars();
function setMenuChar(id, quiet) { const i = Math.max(0, PJ.findIndex((p) => p.id === id)); const cambio = i !== MENU.cur; MENU.cur = i; if (cambio && !quiet) { MENU.spin = S.t; MENU.cheer = S.t + 0.35; } pintarPjTag(); }
function pasoPj(d) { const n = PJ.length; if (n < 2) { MENU.cheer = S.t; burst(30); return; } const i = (MENU.cur + d + n) % n; elegirPj(PJ[i].id); }
function elegirPj(id) { pjSel = id; document.querySelectorAll('.charbtn').forEach((x) => { const on = x.dataset.k === id; x.classList.toggle('sel', on); if (on && x.scrollIntoView) try { x.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); } catch (e) { } }); setMenuChar(id); try { sfx.tap(); } catch (e) { } }
function pintarPjTag() { const t = $('pjName'); if (t) t.textContent = (PJ[MENU.cur] || PJ[0]).label; const bs = [$('pjPrev'), $('pjNext')]; bs.forEach((b) => b && (b.hidden = PJ.length < 2)); }
$('pjPrev').onclick = () => pasoPj(-1); $('pjNext').onclick = () => pasoPj(1);
// marco libre entre el título y la tarjeta (o a la izquierda de la tarjeta en horizontal)
function menuFrame() {
  const w = window.innerWidth, h = window.innerHeight, land = w / h >= 1; const card = $('menuBox').getBoundingClientRect(), tt = $('menu').getBoundingClientRect(), tag = $('pjTag');
  let L = 0, R = w, T = tt.bottom + 4, B = h - 8; const th = tag ? tag.offsetHeight + 10 : 50;
  if (land) { R = Math.max(w * 0.4, card.left - 12); B = h - th - 6; } else B = card.top - th - 4;
  if (B - T < 120) T = Math.max(0, B - 120);
  if (tag) { tag.style.left = Math.round((L + R) / 2) + 'px'; tag.style.top = Math.round(B + 4) + 'px'; }
  return { L, R, T, B, w, h };
}
window.addEventListener('resize', () => { MENU.frameT = -9; });
try { window.visualViewport && window.visualViewport.addEventListener('resize', () => { MENU.frameT = -9; }); } catch (e) { }
function easeBounce(x) { const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + 0.75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + 0.9375; return n * (x -= 2.625 / d) * x + 0.984375; }
function updateMenu(dt) {
  const t = S.t; if (MENU.t0 < 0) MENU.t0 = t; const n = MENU.chars.length;
  const d = wrapN(MENU.cur - MENU.f); MENU.f += d * (1 - Math.exp(-7 * dt)); if (Math.abs(d) < 0.002) MENU.f = MENU.cur; const moviendo = Math.abs(d) > 0.06;
  MENU.chars.forEach((c, i) => {
    const rel = n > 1 ? wrapN(i - MENU.f) : 0, ar = Math.abs(rel), ang = rel * 0.62, R = 7;
    let sc = ar < 1.2 ? 1 - 0.24 * Math.min(1, ar) : Math.max(0, 0.76 * (1.75 - ar) / 0.55);
    const delay = 0.25 + Math.min(1.2, ar) * 0.35; const u = (t - MENU.t0 - delay) / 0.9; let drop = 0;
    if (u < 0) { sc = 0; } else if (u < 1) drop = 9 * (1 - easeBounce(u));
    c.visible = sc > 0.02; if (!c.visible) return; c.scale.setScalar(sc);
    c.position.set(Math.sin(ang) * R, 0, (Math.cos(ang) - 1) * R);
    const front = i === MENU.cur && ar < 0.5; let y = 0, ry = -ang * 0.7;
    if (moviendo) y = poseRun(c, t + i);
    else if (front) {
      const sp = t - MENU.spin, ch = t - MENU.cheer;
      if (sp >= 0 && sp < 0.6) ry += sp / 0.6 * Math.PI * 2;
      if (ch >= 0 && ch < 1.5) { y = poseCheer(c, ch) + Math.sin(Math.min(1, ch / 0.7) * Math.PI) * 1.2; if (ch < dt * 1.5) burst(55); }
      else { const ph = (t - MENU.t0) % 6; y = ph < 2 ? poseWave(c, t) : poseIdle(c, t); ry += Math.sin(t * 0.6) * 0.35; }
    } else y = poseIdle(c, t + i * 0.7);
    c.position.y = y + drop; c.rotation.y = ry;
  });
  if (!MENU.landed && t - MENU.t0 > 1.15) { MENU.landed = true; burst(70, 3.2); }
  nubes.forEach((g) => { g.position.x += g.userData.v * dt; if (g.position.x > 22) g.position.x = -22; });
  for (const c of mConf) { if (c.life <= 0) { c.m.visible = false; continue; } c.life -= dt; c.v.y -= 9.8 * dt; c.v.multiplyScalar(1 - 0.9 * dt); c.p.addScaledVector(c.v, dt); c.m.position.copy(c.p); c.m.rotation.set(t * c.sp, t * c.sp * 0.7, 0); c.m.visible = c.p.y > -0.5; }
}
function renderMenu() {
  if (S.t - MENU.frameT > 0.5 || !MENU.frame) { MENU.frame = menuFrame(); MENU.frameT = S.t; }
  const F = MENU.frame, fw = Math.max(80, F.R - F.L), fh = Math.max(80, F.B - F.T), xc = (F.L + F.R) / 2, yc = (F.T + F.B) / 2;
  const n = MENU.chars.length, vert = F.w < F.h, Wt = n > 2 ? (vert ? 8.4 : 11.5) : n === 2 ? (vert ? 7.5 : 9) : 5.2, Ht = 4.7; const fov = 40, tn = Math.tan(fov * Math.PI / 360);
  const ppu = Math.min(0.94 * fh / Ht, 0.96 * fw / Wt); const dist = clamp(F.h / (ppu * 2 * tn), 6, 70);
  cam.fov = fov; cam.aspect = F.w / F.h; cam.updateProjectionMatrix(); cam.clearViewOffset();
  cam.position.set(Math.sin(S.t * 0.25) * dist * 0.06, 1.7 + dist * 0.12, dist); cam.lookAt(0, 1.7, 0);
  cam.setViewOffset(F.w, F.h, F.w / 2 - xc, F.h / 2 - yc, F.w, F.h); renderer.render(menuScene, cam);
}
// tocar el escenario: el personaje celebra; deslizar: cambia de personaje
canvas.addEventListener('pointerdown', (e) => { if (S.mode === 'login') MENU.tap = [e.clientX, e.clientY, S.t]; });
canvas.addEventListener('pointerup', (e) => { if (S.mode !== 'login' || !MENU.tap) return; const dx = e.clientX - MENU.tap[0], dy = e.clientY - MENU.tap[1]; MENU.tap = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { pasoPj(dx < 0 ? 1 : -1); return; }
  if (Math.hypot(dx, dy) < 12) { MENU.cheer = S.t; try { ac(); sfx.pop(2); } catch (er) { } } });
// ================== ingreso ==================
const charList = $('chars');
PJ.forEach((p) => { const b = document.createElement('button'); b.className = 'charbtn'; b.type = 'button'; b.dataset.k = p.id; const sw = document.createElement('i'); const hx = (v) => '#' + (Number(v) >>> 0).toString(16).padStart(6, '0').slice(-6); sw.style.background = hx(p.o.shirt); sw.style.borderColor = hx(p.o.skin); b.append(sw, document.createTextNode(p.label)); b.onclick = () => elegirPj(p.id); charList.appendChild(b); });
{ const u = DB.get('ultimo', {}); if (u.pj && PJ.some((p) => p.id === u.pj)) pjSel = u.pj; $('nick').value = u.seud || ''; $('code').value = u.codigo || ''; }
document.querySelectorAll('.charbtn').forEach((x) => x.classList.toggle('sel', x.dataset.k === pjSel)); setMenuChar(pjSel, true); MENU.f = MENU.cur;
const limpia = (s, n) => String(s || '').replace(/[<>"'`]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
$('play').onclick = () => {
  const ing = CFG.ingreso || {}; const err = $('loginErr'); err.textContent = '';
  const codigo = ing.pedirCodigo === false ? '' : limpia($('code').value, 20).toUpperCase(); const seud = limpia($('nick').value, 16);
  if (ing.pedirCodigo !== false && !codigo) { err.textContent = 'Escribe tu código.'; $('code').focus(); return; }
  const lista = (ing.codigos || []).map((c) => String(c).trim().toUpperCase()).filter(Boolean);
  if (lista.length && !lista.includes(codigo)) { err.textContent = 'Ese código no está en la lista del curso. Pídeselo a tu profe.'; $('code').focus(); return; }
  if (!seud) { err.textContent = 'Escribe tu seudónimo.'; $('nick').focus(); return; }
  ac(); entrar(codigo, seud, pjSel);
};
function progKey(u) { return 'prog:' + (u.codigo || '') + '|' + u.seud; }
function entrar(codigo, seud, pj) {
  USER = { codigo, seud, pj }; DB.set('ultimo', USER); sesionT0 = Date.now();
  PROG = Object.assign({ done: {}, xp: 0 }, DB.get(progKey(USER), {})); PROG.pj = pj;
  const ev = reg.login(codigo, seud, { personaje: pjById(pj).label }); reg.iniciarTiempo(); reg.visible(!document.hidden);
  guardarProg(); enviarProgreso('ingreso'); toast(ev.n_acceso > 1 ? `¡Hola otra vez, ${seud}! Ingreso n.° ${ev.n_acceso}` : `¡Bienvenido, ${seud}!`, '#1D4ED8', 1800);
  if (player) player.parent && player.parent.remove(player); player = makeChar(pjById(pj).o, sceneM); DIO.reg = -1;
  CUR = primeraDisponible(); const [x, z] = RPOS[CUR] || [0, 0]; player.position.set(x, 0, z); S.hop = null;
  irRuta(true); syncTodo();
}
function guardarProg() { if (!USER) return; DB.set(progKey(USER), PROG); const us = DB.get('usuarios', {}); us[(USER.codigo || '') + '|' + USER.seud] = { codigo: USER.codigo, seud: USER.seud, pj: USER.pj, xp: PROG.xp, est: hechas(), seg: PROG.seg || 0, cert: !!PROG.cert, ult: new Date().toISOString() }; DB.set('usuarios', us); }
function hechas() { return PROG ? ESTACIONES.filter((s) => PROG.done[s.id]).length : 0; }
function avance() { return ESTACIONES.length ? Math.round(hechas() / ESTACIONES.length * 100) : 0; }
// Foto del progreso del estudiante: la hoja guarda la última en la pestaña Progreso.
function enviarProgreso(motivo) { if (!USER || !PROG) return;
  reg.add('progreso', Object.assign({ puntos: PROG.xp, nivel: nivel(PROG.xp).n, valor: avance(), completadas: hechas(), total: ESTACIONES.length, segundos: PROG.seg || 0, certificado: PROG.cert ? 1 : 0 },
    camposMedicion(PROG), { modalidad: MODALIDAD, regla: REGLA, detalle: `${hechas()}/${ESTACIONES.length} estaciones · ${minTxt(PROG.seg || 0)} · ${motivo}` })); }

// ================== medición: modalidad, intentos y bloqueo ==================
// Práctica: el estudiante estudia y repite con libertad. Investigación: la prueba inicial (primer instrumento con
// preguntas calificables) se responde antes de ver materiales; mientras haya un instrumento medido a medio responder,
// la ruta solo deja abrir ese instrumento. Cada intento se guarda aparte en PROG.intentos[forma]; PROG.enc[forma]
// conserva siempre el resumen del primer intento cerrado (el comparable).
const MODALIDAD = CFG.modalidad === 'investigacion' ? 'investigacion' : 'practica';
const encDe = (s) => (CFG.encuestas || {})[s && s.encuesta];
const MEDIDAS = ESTACIONES.filter((s) => s.tipo === 'encuesta' && esMedible(encDe(s)));
const DIAG = MEDIDAS[0] || null;
function intentosDe(p, forma) { p.intentos = p.intentos || {}; return (p.intentos[forma] = p.intentos[forma] || []); }
function borradorDe(p, forma) { const l = (p && p.intentos && p.intentos[forma]) || []; const u = l[l.length - 1]; return u && u.estado === 'borrador' ? u : null; }
const conRespuestas = (it) => !!it && Object.keys(it.ans || {}).length > 0;
function estacionBloqueo() {
  if (MODALIDAD !== 'investigacion' || !PROG) return null;
  const abierto = MEDIDAS.find((s) => conRespuestas(borradorDe(PROG, s.encuesta))); if (abierto) return abierto;
  if (DIAG && !PROG.done[DIAG.id]) return DIAG; return null;
}
const bloqueoMedicion = () => !!estacionBloqueo();
function camposMedicion(p) { const enc = (p && p.enc) || {}; const o = {};
  ['previa', 'final'].forEach((f) => { const r = leerResumen(enc[f]); const b = borradorDe(p, f);
    o[f] = r ? resumenTxt(r) : (b ? ESTADO_TXT.borrador : ''); o[f + '_estado'] = r ? r.estado : (b ? 'borrador' : '');
    o[f + '_pct'] = r && r.pct != null ? r.pct : ''; o[f + '_respondidas'] = r && r.respondidos != null ? r.respondidos : ''; o[f + '_correctas'] = r && r.correctos != null ? r.correctos : '';
    o[f + '_previstas'] = r && r.previstos != null ? r.previstos : ''; o[f + '_version'] = r && r.version ? r.version : ''; });
  return o; }

// ================== progreso y niveles ==================
const hecha = (i) => !!(PROG && PROG.done[ESTACIONES[i].id]);
const abierta = (i) => { const b = estacionBloqueo(); if (b) return ESTACIONES[i] === b; return CFG.desbloqueo === 'libre' || ESTACIONES.slice(0, i).every((s) => PROG && PROG.done[s.id]); };
function primeraDisponible() { const b = estacionBloqueo(); if (b) return ESTACIONES.indexOf(b); for (let i = 0; i < ESTACIONES.length; i++) if (!hecha(i) && abierta(i)) return i; return Math.max(0, ESTACIONES.length - 1); }
function nivel(xp) { let k = 0; NIVELES.forEach((n, i) => { if (xp >= n.xp) k = i; }); return { i: k, n: NIVELES[k].n, sig: NIVELES[k + 1] || null, base: NIVELES[k].xp }; }
function pintarXP() { const L = nivel(PROG.xp); $('xpLvl').textContent = L.n; $('xpTxt').textContent = L.sig ? `${PROG.xp} / ${L.sig.xp} XP` : `${PROG.xp} XP`; $('xpFill').style.width = (L.sig ? Math.round((PROG.xp - L.base) / (L.sig.xp - L.base) * 100) : 100) + '%'; }
const TIPO_TXT = { encuesta: 'Encuesta', lectura: 'Lectura', carrera: 'Carrera por colores', puente: 'Puente del tiempo', museo: 'Museo', cestas: 'Cestas', parejas: 'Parejas', vf: 'Verdadero o falso', completar: 'Completar el texto', cierre: 'Cierre del módulo', noticia: 'Noticia', cadena: 'Pista de las causas', balsa: 'La balsa', lente: 'Antes y después', cabildo: 'Cabildo', vitrina: 'Mi vitrina', aventura: 'Aventura' };
function estrellasTxt(n) { return '★★★'.split('').map((s, k) => (k < n ? '★' : '☆')).join(''); }
const CORTO = { encuesta: 'PRUEBA', lectura: 'LEER', carrera: 'CORRER', puente: 'PUENTE', museo: 'MUSEO', cestas: 'CESTAS', parejas: 'UNIR', vf: 'V O F', completar: 'FRASES', cierre: 'BITÁC.', noticia: 'BARCO', cadena: 'CAUSAS', balsa: 'BALSA', lente: 'LENTE', cabildo: 'CABILDO', vitrina: 'VITRINA', aventura: 'JUGAR' };
function pintarRuta() {
  if (!USER) return; $('rWho').textContent = USER.seud; $('rWho').title = pjById(USER.pj).label; pintarXP(); syncChip(); pintarMorralBtn();
  const dots = $('rDots'); dots.innerHTML = '';
  ESTACIONES.forEach((s, i) => { if (MODS.length > 1 && MODS[s._mod].ini === i) { const sp = document.createElement('span'); sp.className = 'msep'; sp.textContent = 'M' + MODS[s._mod].n; sp.title = MODS[s._mod].titulo; dots.appendChild(sp); }
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'listitem'); const d = PROG.done[s.id];
    b.className = 'sdot' + (d ? ' done' : '') + (!abierta(i) ? ' lock' : '') + (i === CUR ? ' cur' : '');
    b.innerHTML = `<span>${i + 1}</span><small>${d ? estrellasTxt(d.estrellas) : (abierta(i) ? (CORTO[s.tipo] || KIND[s.tipo].n.slice(0, 7)) : 'BLOQ.')}</small>`; b.setAttribute('aria-label', `${i + 1}. ${s.titulo}`);
    b.onclick = () => elegir(i); dots.appendChild(b); });
  const cur = dots.querySelectorAll('.sdot')[CUR]; if (cur && cur.scrollIntoView) try { cur.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) { }
  const s = ESTACIONES[CUR]; if (!s) { $('sTitle').textContent = 'Este ambiente todavía no tiene estaciones'; $('sGo').hidden = true; return; }
  const md = MODS[s._mod]; const conMod = MODS.length > 1 || (md && (md.titulo || md.material.length)); $('sModRow').hidden = !conMod;
  if (conMod) { const lb = $('sLibre'); lb.hidden = !md.libres.length || !PROG.done[(ESTACIONES[md.ini] || {}).id] || bloqueoMedicion(); $('sMod').textContent = `Módulo ${md.n}${md.titulo ? ' · ' + md.titulo : ''}`; $('sStudy').hidden = !(md.material.length || md.objetivo) || bloqueoMedicion(); }
  $('sKind').textContent = `${CUR + 1} · ${KIND[s.tipo].n}`; $('sKind').style.background = KIND[s.tipo].css; $('sKind').style.color = tintaSobre(KIND[s.tipo].css); $('sTitle').textContent = s.titulo || TIPO_TXT[s.tipo];
  const d = PROG.done[s.id]; const go = $('sGo'); go.hidden = false; go.disabled = false; go.classList.toggle('done', !!d);
  const bq = estacionBloqueo(); const bor = s.tipo === 'encuesta' ? borradorDe(PROG, s.encuesta) : null; const reab = s.tipo === 'encuesta' && PROG.reabrir && PROG.reabrir[s.encuesta];
  if (!abierta(CUR)) { $('sInfo').textContent = bq ? `Primero termina «${bq.titulo || 'la prueba inicial'}». Después se abre el resto de la ruta.` : 'Completa las estaciones anteriores para abrir esta.'; go.textContent = 'Bloqueada'; go.disabled = true; }
  else if (bor && conRespuestas(bor)) { const n = Object.keys(bor.ans).length, t = ((encDe(s) || {}).items || []).length; $('sInfo').textContent = `Tienes ${n} de ${t} respuestas guardadas.`; go.textContent = 'Continuar'; }
  else if (d && reab) { $('sInfo').textContent = 'Tu docente autorizó un nuevo intento. El primero queda guardado tal como lo enviaste.'; go.textContent = 'Nuevo intento'; }
  else if (d) { $('sInfo').textContent = `Completada: ${estrellasTxt(d.estrellas)} · ${d.puntos} puntos${s.insignia ? ' · Insignia: ' + s.insignia : ''}`; go.textContent = s.tipo === 'encuesta' ? 'Ya respondida' : 'Repetir'; go.disabled = s.tipo === 'encuesta'; }
  else { $('sInfo').textContent = INFO[s.tipo](s) + (s.insignia ? ` · Gana la insignia «${s.insignia}».` : ''); go.textContent = 'Empezar'; }
  plats.forEach((p, i) => { const e = hecha(i) ? 'done' : (abierta(i) ? 'open' : 'lock'); if (p.estado !== e) { p.estado = e; if (DIORAMA) { pintarPlatDio(p, i, e); return; } const tx = platTex(i, e); if (tx) { if (p.top.map) p.top.map.dispose(); p.top.map = tx; p.top.needsUpdate = true; } p.side.color.set(e === 'lock' ? 0x9CA3AF : KIND[ESTACIONES[i].tipo].c); p.flag.visible = e === 'done'; } });
}
const INFO = {
  encuesta: (s) => { const e = (CFG.encuestas || {})[s.encuesta] || {}; return `${(e.items || []).length} preguntas, una por pantalla. Responde con sinceridad.`; },
  lectura: (s) => `${(s.parrafos || []).length} partes cortas para leer o escuchar${s.pregunta ? ', y una pregunta al final' : ''}.`,
  carrera: (s) => `${Math.min(10, (s.preguntas || []).length)} rondas. Corre, esquiva, lee con calma y salta a la baldosa correcta.`,
  puente: (s) => `Ordena ${Math.min(6, (s.hechos || []).length)} hechos del más antiguo al más reciente y cruza.`,
  museo: () => 'Recorre las salas y lee cada historia hasta el final. Puedes ver los modelos en realidad aumentada.',
  cestas: (s) => `Clasifica ${Math.min(24, (s.items || []).length)} tarjetas en ${(s.cestas || []).length} cestas. Cuantas más seguidas aciertes, más puntos.`,
  parejas: (s) => (s.modo === 'memoria' ? `Juego de memoria: encuentra ${Math.min(8, (s.pares || []).length)} parejas volteando cartas.` : `Une ${Math.min(8, (s.pares || []).length)} parejas de conceptos.`),
  vf: (s) => `${Math.min(15, (s.afirmaciones || []).length)} afirmaciones. Decide si son verdaderas o falsas antes de ${s.tiempo || 15} s.`,
  completar: (s) => `Completa ${partesTexto(String(s.texto || '')).filter((p) => p.h).length} espacios con el banco de palabras.`,
  noticia: () => 'Llega un barco al puerto con una noticia. Escúchala y descubre tu misión.',
  cadena: (s) => `Arma la pista con ${(s.eslabones || []).length} causas y consecuencias. Si un bloque no encaja, se desmorona.`,
  balsa: (s) => `Carga ${(s.cajas || []).length} razones y cruza el río. La balsa solo navega si llevas las dos miradas.`,
  lente: (s) => `Compara la misma plaza en dos épocas: ${(s.elementos || []).length} pistas para descubrir qué cambió y para quién.`,
  cabildo: (s) => `${(s.rondas || []).length} personas te hablan. Respóndeles con las pruebas de tu morral.`,
  aventura: (s) => s.regla || 'Corre, salta y resuelve el nivel.',
  vitrina: () => 'Escoge tres pruebas de tu morral y responde la gran pregunta con tus palabras.',
  cierre: (s) => [s.video || (s.diapositivas || []).length ? 'Mira la cápsula de resumen' : '', (s.ideas || []).length ? 'voltea las ideas clave' : '', 'repasa tus errores', s.pensar ? 'responde una pregunta para pensar' : ''].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase()) + '.',
};
$('sStudy').onclick = () => { const s = ESTACIONES[CUR]; if (s) { sfx.tap(); abrirEstudio(s._mod, 'ruta'); } };
function elegir(i) { if (i === CUR) return; sfx.tap(); const from = RPOS[CUR], to = RPOS[i]; CUR = i; if (player && from && to) S.hop = { from, to, t0: S.t, dur: Math.min(1.4, 0.45 + Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.02) }; pintarRuta(); }
function irRuta(instant) { S.mode = 'ruta'; ACTIVE = null; showPanel(['ruta']); pintarRuta(); if (instant) { const [p, l] = camRuta(); camP.set(...p); camL.set(...l); } }
function camRuta() { const [x, z] = RPOS[CUR] || [0, 0]; if (DIORAMA) { const v = cam.aspect < 1; cam.fov = v ? 56 : 46; cam.updateProjectionMatrix(); const xn = RPOS[CUR + 1] ? RPOS[CUR + 1][0] : x; return v ? [[x * 0.8, 7.4, z + 17], [lerp(x, xn, 0.45), 3.1, z - 8]] : [[x * 0.7, 6.2, z + 15], [lerp(x, xn, 0.4), 3.0, z - 8]]; } return camFor([x, 0, z], 15, 10, 0.5); }
$('sGo').onclick = () => { const s = ESTACIONES[CUR]; if (!s || !abierta(CUR)) return; abrirEstacion(s); };

// tocar una plataforma en 3D también la elige
const ray = new THREE.Raycaster(); let downXY = null;
canvas.addEventListener('pointerdown', (e) => { downXY = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => { if (S.mode !== 'ruta' || !downXY || NO3D) return; if (Math.hypot(e.clientX - downXY[0], e.clientY - downXY[1]) > 10) return;
  const v = new THREE.Vector2((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1); ray.setFromCamera(v, cam); const h = ray.intersectObjects(platMeshes, false)[0]; if (h) elegir(h.object.userData.st); });

// ================== abrir y cerrar estaciones ==================
function abrirEstacion(s) {
  tiempoReg('');
  ACTIVE = s; S.stT0 = Date.now(); if (PROG && s.tipo !== 'cierre' && s.tipo !== 'encuesta') { PROG.err = PROG.err || {}; PROG.err[s.id] = []; } reg.add('estacion_inicio', { estacion: s.id, detalle: `${s.tipo}: ${s.titulo || ''}` });
  if (s.tipo === 'encuesta') { abrirEncuesta(s); return; }
  if (s.tipo === 'lectura') {
    showPanel(['lect']);
    runLectura(s, { sfx, colores: COLORES, shapeSvg: SHAPE_SVG, onClose: () => salirEstacion(s), onDone: ({ aciertos, total, detalles, segundos }) => {
      if (!detalles.length) reg.add('lectura', { estacion: s.id, detalle: 'lectura sin preguntas', segundos });
      detalles.forEach((d, i) => reg.add('lectura', { estacion: s.id, item: i + 1, pregunta: d.q, respuesta: d.elegida, correcta: d.ok, acierto: d.acierto ? 1 : 0, nivel: d.nivel, detalle: d.tag, segundos: d.segundos }));
      const fr = total ? aciertos / total : 1;
      terminarEstacion(s, { puntos: Math.round(PTS.lectura * (0.4 + 0.6 * fr)), estrellas: fr === 1 ? 3 : fr >= 0.5 ? 2 : 1, segundos, msg: total > 1 ? `${aciertos} de ${total} respuestas correctas` : '' }); } });
    return;
  }
  const falta = (m) => { toast(m, '#E11D48', 2200); ACTIVE = null; };
  if (s.tipo === 'cestas') { if ((s.cestas || []).filter((c) => c && c.nombre).length < 2 || !(s.items || []).some((it) => it && it.t)) return falta('Estas cestas necesitan al menos 2 cestas y 1 tarjeta'); startCestas(s); return; }
  if (s.tipo === 'parejas') { if ((s.pares || []).filter((p) => p && p.a && p.b).length < 2) return falta('Este juego necesita al menos 2 parejas'); startParejas(s); return; }
  if (s.tipo === 'vf') { if (!(s.afirmaciones || []).some((a) => a && a.t)) return falta('Este juego todavía no tiene afirmaciones'); startVF(s); return; }
  if (s.tipo === 'completar') { if (!/\[[^\]]+\]/.test(String(s.texto || ''))) return falta('Este texto todavía no tiene espacios para completar'); startCompletar(s); return; }
  if (s.tipo === 'carrera') { if (!(s.preguntas || []).length) return falta('Esta carrera todavía no tiene preguntas'); if (USE2D) startCarrera2D(s); else startRace(s); return; }
  if (s.tipo === 'puente') { if ((s.hechos || []).length < 2) return falta('Este puente necesita al menos 2 hechos'); if (USE2D) startPuente2D(s); else startBridge(s); return; }
  if (s.tipo === 'cierre') { startCierre(s); return; }
  const reto = { noticia: startNoticia, cadena: startCadena, balsa: startBalsa, lente: startLente, cabildo: startCabildo, vitrina: startVitrina, aventura: startAventura }[s.tipo]; if (reto) { reto(s); return; }
  if (s.tipo === 'museo' && USE2D) { startMuseo2D(s); return; }
  if (s.tipo === 'museo') { openMuseo(); return; }
}
function abrirEncuesta(s) {
  const enc = encDe(s); const forma = s.encuesta;
  if (!enc || !(enc.items || []).length) { toast('Esta encuesta todavía no tiene preguntas', '#E11D48'); ACTIVE = null; return; }
  const L = intentosDe(PROG, forma); let it = borradorDe(PROG, forma); const reab = PROG.reabrir && PROG.reabrir[forma];
  if (PROG.done[s.id] && !it && !reab) { toast('Ya respondiste esta encuesta. ¡Gracias!', '#1D4ED8'); ACTIVE = null; return; }
  const med = esMedible(enc); const version = versionForma(enc);
  if (!it) { // un intento nuevo; si hubo un resultado de una versión anterior de la app, cuenta como el intento 1
    const legado = !L.length && PROG.enc && typeof PROG.enc[forma] === 'string' ? 1 : 0;
    it = { n: L.length + legado + 1, id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), forma, version, modalidad: MODALIDAD, estado: 'borrador', inicio: new Date().toISOString(), fin: '', idx: 0, ans: {}, reapertura: reab || null, resultado: null };
    L.push(it); if (reab) delete PROG.reabrir[forma]; guardarProg();
    reg.add('intento_inicio', { estacion: s.id, encuesta: forma, valor: it.n, detalle: `intento ${it.n}${it.reapertura ? ' · reapertura autorizada' : ''} · ${MODALIDAD}` });
  } else if (it.version !== version) reg.add('aviso', { estacion: s.id, encuesta: forma, detalle: `el instrumento cambió durante el intento (${it.version} → ${version})` });
  showPanel(['enc']);
  runEncuesta(enc, { sfx, modo: MODALIDAD, medible: med, induccion: (CFG.medicion || {}).induccion, inicial: { ans: it.ans, i: it.idx },
    onCambio: (ans, i) => { it.ans = ans; it.idx = Math.max(0, i); guardarProg(); },
    onClose: (info) => {
      if (!conRespuestas(it)) { L.splice(L.indexOf(it), 1); if (it.reapertura) { PROG.reabrir = PROG.reabrir || {}; PROG.reabrir[forma] = it.reapertura; } }
      else reg.add('intento_pausa', { estacion: s.id, encuesta: forma, valor: info ? info.respondidas : '', detalle: `intento ${it.n} guardado sin enviar: ${info ? info.respondidas + ' de ' + info.total : ''} respondidas` });
      guardarProg(); enviarProgreso('pausa ' + forma); salirEstacion(s); },
    onDone: (resps, seg, ans) => {
      const r = puntuar(enc, ans, forma); const cl = {}; (enc.items || []).forEach((x) => { cl[x.id] = clase(x); });
      Object.assign(it, { estado: 'cerrado', fin: new Date().toISOString(), ans, idx: resps.length, segundos: seg, cierre: r.total.respondidos === r.total.previstos ? 'completo' : 'parcial_voluntario', resultado: r });
      resps.forEach((x) => reg.add('respuesta', { estacion: s.id, encuesta: forma, item: x.item, pregunta: x.texto, respuesta: x.respuesta, valor: x.valor, correcta: x.correcta || '', acierto: x.correcta && !x.omitida ? (x.acierto ? 1 : 0) : '', omitida: x.omitida ? 1 : 0, clase: cl[x.item] || '', intento: it.n, forma_version: r.version }));
      if (med) { PROG.enc = PROG.enc || {}; if (PROG.enc[forma] == null) PROG.enc[forma] = resumen(r, { intento: it.n, fecha: it.fin, modalidad: MODALIDAD });
        const pe = PROG.enc[forma]; if (pe && typeof pe === 'object') pe.intentos = L.filter((x) => x.estado === 'cerrado').length; }
      reg.add('encuesta', { estacion: s.id, encuesta: forma, valor: r.total.respondidos, aciertos: med ? r.correctos : '', n_items: med ? r.previstos : '', respondidos: med ? r.respondidos : '', incorrectos: med ? r.incorrectos : '', omitidos: med ? r.omitidos : r.total.previstos - r.total.respondidos,
        cobertura: r.cobertura == null ? '' : r.cobertura, estado: r.estado, pct: r.pct == null ? '' : r.pct, forma, forma_version: r.version, intento: it.n, reapertura: it.reapertura ? 1 : 0, cierre: it.cierre, modalidad: MODALIDAD, regla: r.regla,
        detalle: `${r.total.respondidos} de ${r.total.previstos} respondidas` + (med ? ` · ${ESTADO_TXT[r.estado]} · ${r.correctos}/${r.previstos} correctas` + (r.pct != null ? ' · ' + pctTxt(r.pct) : '') : '') + (it.n > 1 ? ` · intento ${it.n}` : ''), segundos: seg });
      const abre = MODALIDAD === 'investigacion' && DIAG === s && !PROG.done[s.id];
      terminarEstacion(s, { puntos: PTS.encuesta, estrellas: 3, segundos: seg, msg: '¡Gracias por responder!' });
      if (abre && !bloqueoMedicion()) $('dLvl').textContent = 'Ya puedes estudiar los materiales y seguir la ruta.'; } });
}
function salirEstacion(s) { tiempoReg(s.id); if (AV.on) avSalir(); reg.add('estacion_salida', { estacion: s.id, segundos: Math.round((Date.now() - (S.stT0 || Date.now())) / 1000) }); voz.stop(); irRuta(); }
$('quit').onclick = () => { if (ACTIVE) salirEstacion(ACTIVE); else irRuta(); };
function terminarEstacion(s, r) {
  const prev = PROG.done[s.id]; const gan = prev ? Math.max(0, r.puntos - prev.puntos) : r.puntos; const lvlAntes = nivel(PROG.xp).i;
  PROG.xp += gan; PROG.done[s.id] = { puntos: Math.max(prev ? prev.puntos : 0, r.puntos), estrellas: Math.max(prev ? prev.estrellas : 0, r.estrellas), veces: (prev ? prev.veces : 0) + 1, fecha: new Date().toISOString() };
  const seg = r.segundos != null ? r.segundos : Math.round((Date.now() - (S.stT0 || Date.now())) / 1000);
  reg.add('estacion_fin', { estacion: s.id, detalle: `${s.tipo}: ${s.titulo || ''}`, puntos: r.puntos, valor: r.estrellas, segundos: seg });
  const gano = prev ? [] : PRUEBAS.filter((p) => p.est === s.id); if (gano.length) { PROG.xp += PTS.prueba * gano.length; gano.forEach((p) => reg.add('prueba', { estacion: s.id, item: p.id, detalle: p.t, puntos: PTS.prueba })); }
  if (!prev && s.insignia) reg.add('insignia', { estacion: s.id, detalle: s.insignia });
  tiempoReg(s.id); guardarProg(); ACTIVE = null;
  $('dTitle').textContent = r.msg || (r.estrellas === 3 ? '¡Excelente!' : r.estrellas === 2 ? '¡Muy bien!' : '¡Lo lograste!');
  $('dStars').innerHTML = [0, 1, 2].map((k) => (k < r.estrellas ? '<b>★</b>' : '★')).join('');
  $('dPts').textContent = r.puntos; $('dXp').textContent = PROG.xp;
  const bd = $('dBadge'); bd.hidden = !(!prev && s.insignia); if (!bd.hidden) { bd.innerHTML = MEDAL; bd.append(document.createTextNode('Nueva insignia: ' + s.insignia)); }
  const pb = $('dPrueba'); pb.hidden = !gano.length; if (gano.length) { pb.innerHTML = ''; pb.append(icoPrueba(gano[0]), el('div', '', '')); pb.lastChild.append(el('b', '', gano.length > 1 ? `¡${gano.length} pruebas para tu morral!` : '¡Prueba para tu morral!'), el('div', 'mex', gano.map((p) => p.t).join(' · '))); }
  const L = nivel(PROG.xp); $('dLvl').textContent = L.i > lvlAntes ? `¡Subiste de nivel! Ahora eres ${L.n}.` : (prev && !gan ? 'Tu mejor puntaje se conserva.' : (L.sig ? `Te faltan ${L.sig.xp - PROG.xp} XP para ser ${L.sig.n}.` : ''));
  const mdo = MODS[s._mod]; $('dRev').hidden = !(r.estrellas < 3 && mdo && (mdo.material.length || mdo.objetivo)); $('dRev').onclick = () => abrirEstudio(s._mod, 'repaso');
  CUR = primeraDisponible(); showPanel(['stDone']); S.mode = 'ruta'; S.pendHop = true;
  if (player && player.parent !== sceneM) { player.parent && player.parent.remove(player); sceneM.add(player); player.scale.setScalar(1); player.rotation.set(0, 0, 0); player.visible = true; }
  if (player) { const [x, z] = RPOS[CUR] || [0, 0]; player.position.set(x, 0, z); }
  const [p, l] = camRuta(); camP.set(...p); camL.set(...l); sfx.ok(); if (r.estrellas === 3) setTimeout(() => confeti(60), 150);
  if (ESTACIONES.every((e) => PROG.done[e.id]) && !PROG.cert) { PROG.cert = new Date().toISOString(); guardarProg(); reg.add('ruta_completa', { puntos: PROG.xp }); $('dLvl').textContent += ' ¡Completaste toda la ruta! Abre tu certificado en el menú.'; }
  enviarProgreso('estacion ' + s.id); syncTodo();
}
const MEDAL = `<svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true"><path d="M10 2h5l3 8-5 2zM22 2h-5l-3 8 5 2z" fill="#E11D48" stroke="#111536" stroke-width="1.5"/><circle cx="16" cy="20" r="9" fill="${T.acento}" stroke="#111536" stroke-width="2"/><path d="M16 14.5l1.7 3.5 3.8.5-2.8 2.6.7 3.8-3.4-1.8-3.4 1.8.7-3.8-2.8-2.6 3.8-.5z" fill="#fff" stroke="#111536" stroke-width="1"/></svg>`;
$('dOk').onclick = () => { irRuta(); };

// ================== menú, ranking, certificado ==================
$('rMenuBtn').onclick = () => { const box = $('rIns'); box.innerHTML = ''; ESTACIONES.filter((s) => s.insignia).forEach((s) => { const sp = document.createElement('span'); sp.className = 'ins' + (PROG.done[s.id] ? '' : ' no'); sp.textContent = s.insignia; box.appendChild(sp); }); $('mLigero').textContent = LIGERO ? 'Usar modo completo (3D)' : 'Modo ligero (para celulares lentos)'; $('mLigero').hidden = NO3D || CFG.solo2D === true;
  const bq = bloqueoMedicion(); ['mProg', 'mRank', 'mCert'].forEach((k) => { $(k).hidden = bq; }); $('rIns').hidden = bq; $('mNota').hidden = !bq;
  if (bq) $('mNota').textContent = `Primero termina «${estacionBloqueo().titulo || 'la prueba inicial'}». Después se abren los materiales y el resto del menú.`; showPanel(['ruta', 'rMenu']); };
$('mClose').onclick = () => showPanel(['ruta']);
$('mExit').onclick = () => { tiempoReg(); reg.detenerTiempo(); enviarProgreso('salida'); reg.add('salida', { segundos: Math.round((Date.now() - sesionT0) / 1000) }); reg.salir(); USER = null; PROG = null; syncTodo(); S.mode = 'login'; showPanel('menu'); $('nick').value = ''; $('code').value = ''; };
$('mRank').onclick = () => { renderRank($('rankList2')); showPanel(['rankPanel']); };
$('rankBtn').onclick = () => { renderRank($('rankList2')); showPanel(['menu', 'rankPanel']); };
$('closeRank').onclick = () => { if (USER) irRuta(); else showPanel('menu'); };
function renderRank(el) {
  const us = Object.values(DB.get('usuarios', {})).sort((a, b) => b.xp - a.xp); el.innerHTML = '';
  if (!us.length) { const d = document.createElement('div'); d.className = 'hint'; d.textContent = 'Todavía nadie ha entrado en este celular.'; el.appendChild(d); return; }
  const yo = (r) => USER && r.seud === USER.seud && r.codigo === USER.codigo; const lista = us.map((r, i) => [r, i]).filter(([r, i]) => i < 5 || yo(r));
  lista.forEach(([r, i]) => { const row = document.createElement('div'); row.className = 'rrow'; if (yo(r)) row.classList.add('me');
    const a = document.createElement('span'); a.className = 'rp'; a.textContent = i + 1; const b = document.createElement('span'); b.className = 'rn'; b.textContent = `${r.seud} · ${nivel(r.xp).n} · ${r.est}/${ESTACIONES.length}`; const c = document.createElement('span'); c.className = 'rs'; c.textContent = r.xp; row.append(a, b, c); el.appendChild(row); });
}
$('mCert').onclick = () => {
  const faltan = ESTACIONES.filter((s) => !PROG.done[s.id]).length;
  if (faltan) { toast(`Te ${faltan === 1 ? 'falta 1 estación' : `faltan ${faltan} estaciones`} para el certificado`, '#1D4ED8', 2200); return; }
  $('certAva').textContent = [CFG.titulo, CFG.subtitulo].filter(Boolean).join(' · '); $('certName').textContent = USER.seud;
  $('certTxt').textContent = `${USER.codigo ? 'Código ' + USER.codigo + ' · ' : ''}completó las ${ESTACIONES.length} estaciones con ${PROG.xp} XP y alcanzó el nivel ${nivel(PROG.xp).n}.`;
  const box = $('certIns'); box.innerHTML = ''; ESTACIONES.filter((s) => s.insignia).forEach((s) => { const sp = document.createElement('span'); sp.className = 'ins'; sp.textContent = s.insignia; box.appendChild(sp); });
  const f = new Date(PROG.cert || Date.now()); $('certFoot').textContent = [CFG.institucion, CFG.docente ? 'Docente: ' + CFG.docente : '', f.toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })].filter(Boolean).join(' · ');
  reg.add('certificado', {}); showPanel(['cert']); };
$('certClose').onclick = () => irRuta();

// ================== panel docente ==================
$('docBtn').onclick = () => { $('pinIn').value = ''; $('pinErr').textContent = ''; if (!String(CFG.pinDocente || '').trim()) { abrirDocente(); return; } showPanel(['menu', 'pinBox']); setTimeout(() => $('pinIn').focus(), 50); };
$('pinNo').onclick = () => showPanel('menu');
$('pinOk').onclick = () => { if ($('pinIn').value.trim() === String(CFG.pinDocente).trim()) abrirDocente(); else { $('pinErr').textContent = 'PIN incorrecto.'; } };
$('pinIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('pinOk').onclick(); });
function abrirDocente() {
  const q = reg.cola(); $('dEv').textContent = q.length; $('dPend').textContent = reg.pendientes(); const ls = DB.get('ultima_sync', null); $('dLast').textContent = ls ? new Date(ls).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' }) : '—'; $('dDev').textContent = reg.dispositivo;
  $('dNube').textContent = hayUrl() ? 'Los registros se envían a la hoja de cálculo cuando hay internet.' : 'Este ambiente no tiene hoja en la nube: descarga el CSV para guardar los registros.';
  const tb = $('dUsers'); tb.innerHTML = ''; const acc = DB.get('accesos', {});
  const lista = Object.values(DB.get('usuarios', {})).sort((a, b) => (a.codigo + a.seud).localeCompare(b.codigo + b.seud));
  lista.forEach((u) => { const tr = document.createElement('tr'); const pu = DB.get('prog:' + (u.codigo || '') + '|' + u.seud, {});
    const ini = DIAG ? (leerResumen((pu.enc || {})[DIAG.encuesta]) ? resumenTxt((pu.enc || {})[DIAG.encuesta]) : (borradorDe(pu, DIAG.encuesta) ? ESTADO_TXT.borrador : ESTADO_TXT.sin_intento)) : '—';
    [`${u.codigo ? u.codigo + ' · ' : ''}${u.seud}`, acc[(u.codigo || '') + '|' + u.seud] || 0, `${u.est}/${ESTACIONES.length}`, minTxt(u.seg || 0), u.xp, ini].forEach((v) => { const td = document.createElement('td'); td.textContent = v; tr.appendChild(td); }); tb.appendChild(tr); });
  if (!tb.children.length) { const tr = document.createElement('tr'); const td = document.createElement('td'); td.colSpan = 6; td.textContent = 'Nadie ha entrado todavía en este celular.'; tr.appendChild(td); tb.appendChild(tr); }
  const ue = reg.ultimoError; $('dErr').textContent = ue === 'clave' ? 'La hoja rechazó la clave: revisa que la clave del ambiente sea la misma del código de la hoja.' : ue && ue !== 'red' ? 'La hoja respondió: ' + ue : ''; $('dErr').hidden = !$('dErr').textContent;
  pintarReabrir(lista);
  $('dCsv').hidden = inFrameTop; $('dProgCsv').hidden = inFrameTop; $('dReset').textContent = 'Borrar los datos de este celular'; showPanel(['menu', 'docente']);
}
$('dClose').onclick = () => showPanel('menu');
// Reabrir un instrumento: el intento original no se toca; el siguiente queda como intento n+1 con la marca de reapertura.
function pintarReabrir(lista) { const box = $('dReab'); const encs = ESTACIONES.filter((s) => s.tipo === 'encuesta');
  box.hidden = !lista.length || !encs.length; if (box.hidden) return;
  const su = $('dReabEst'), si = $('dReabEnc'); su.innerHTML = ''; si.innerHTML = '';
  lista.forEach((u) => { const o = document.createElement('option'); o.value = (u.codigo || '') + '|' + u.seud; o.textContent = `${u.codigo ? u.codigo + ' · ' : ''}${u.seud}`; su.appendChild(o); });
  encs.forEach((s) => { const o = document.createElement('option'); o.value = s.encuesta; o.textContent = s.titulo || s.encuesta; si.appendChild(o); });
  $('dReabMsg').textContent = ''; }
$('dReabOk').onclick = () => { const key = $('dReabEst').value, forma = $('dReabEnc').value; if (!key || !forma) return;
  const pk = 'prog:' + key; const pu = DB.get(pk, null); const [codigo, ...rs] = key.split('|'); const seud = rs.join('|');
  const st = ESTACIONES.find((s) => s.encuesta === forma); const cerrado = pu && ((pu.done || {})[st ? st.id : ''] || ((pu.intentos || {})[forma] || []).some((x) => x.estado === 'cerrado'));
  if (!pu || !cerrado) { $('dReabMsg').textContent = 'Ese estudiante todavía no ha enviado este instrumento.'; return; }
  if (borradorDe(pu, forma)) { $('dReabMsg').textContent = 'Ese estudiante ya tiene un intento abierto.'; return; }
  pu.reabrir = pu.reabrir || {}; pu.reabrir[forma] = { fecha: new Date().toISOString(), por: 'docente' }; DB.set(pk, pu);
  reg.add('reapertura', { codigo, seudonimo: seud, encuesta: forma, estacion: st ? st.id : '', detalle: 'nuevo intento autorizado desde el panel docente; el primero se conserva' });
  $('dReabMsg').textContent = `Listo: ${seud} puede hacer un nuevo intento. El primero queda guardado.`; };
$('dSync').onclick = async () => { if (!hayUrl()) { toast('Este ambiente no tiene hoja en la nube', '#E11D48', 2200); return; } if (navigator.onLine === false) { toast('No hay internet en este momento', '#E11D48'); return; } $('dSync').disabled = true; const r = await syncTodo(); $('dSync').disabled = false; toast(r.ok ? `Enviados: ${r.total}` : 'No se pudo enviar. Intenta más tarde.', r.ok ? '#16803C' : '#E11D48', 2200); abrirDocente(); };
$('dCsv').onclick = () => { if (!reg.cola().length) { toast('Aún no hay registros', '#E11D48'); return; } descargar(`registro_${CFG.id || 'ava'}_${reg.dispositivo}.csv`, reg.csv()); };
$('dProbar').onclick = async () => { if (!hayUrl()) { toast('Este ambiente no tiene hoja en la nube', '#E11D48', 2200); return; } $('dProbar').disabled = true; const r = await reg.probar(); $('dProbar').disabled = false;
  if (r.ok && r.clave !== false) toast('Conexión correcta con la hoja' + (r.hoja ? ': ' + r.hoja : ''), '#16803C', 2600);
  else if (r.ok) toast('La hoja responde, pero la clave no coincide', '#E11D48', 3000);
  else toast(r.motivo === 'red' ? 'No se pudo llegar a la hoja (¿hay internet? ¿la URL termina en /exec?)' : 'La hoja no respondió como se esperaba', '#E11D48', 3200); };
$('dProgCsv').onclick = () => { const us = Object.values(DB.get('usuarios', {})); if (!us.length) { toast('Aún no hay estudiantes', '#E11D48'); return; } const acc = DB.get('accesos', {});
  const esc = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"'; const cols = ['codigo', 'seudonimo', 'ingresos', 'estaciones', 'total', 'avance_%', 'minutos', 'xp', 'nivel', 'saberes_previos', 'prueba_final', 'certificado', 'ultimo_registro', 'modalidad', 'previa_estado', 'previa_respondidas', 'previa_correctas', 'previa_previstas', 'previa_pct', 'final_estado', 'final_respondidas', 'final_correctas', 'final_previstas', 'final_pct', 'regla'];
  const filas = us.map((u) => { const p = DB.get('prog:' + (u.codigo || '') + '|' + u.seud, {}); const m = camposMedicion(p); return [u.codigo, u.seud, acc[(u.codigo || '') + '|' + u.seud] || 0, u.est, ESTACIONES.length, ESTACIONES.length ? Math.round(u.est / ESTACIONES.length * 100) : 0, Math.round((u.seg || 0) / 60), u.xp, nivel(u.xp || 0).n, m.previa, m.final, u.cert ? 'sí' : 'no', u.ult ? new Date(u.ult).toLocaleString('es-CO') : '', MODALIDAD,
    ...['previa', 'final'].flatMap((f) => [ESTADO_TXT[m[f + '_estado']] || '', m[f + '_respondidas'], m[f + '_correctas'], m[f + '_previstas'], m[f + '_pct'] === '' ? '' : String(m[f + '_pct']).replace('.', ',')]), REGLA].map(esc).join(';'); });
  descargar(`progreso_${CFG.id || 'ava'}_${reg.dispositivo}.csv`, '\ufeff' + [cols.join(';'), ...filas].join('\n')); };
// ================== mi progreso (estudiante) ==================
$('mProg').onclick = () => { if (!bloqueoMedicion()) abrirProgreso(); };
$('mLigero').onclick = () => ponerLigero(!LIGERO);
function abrirProgreso() { if (!USER || !PROG) return; const L = nivel(PROG.xp); $('pgMin').textContent = minTxt(segTotal()); $('pgEst').textContent = `${hechas()}/${ESTACIONES.length}`; $('pgXp').textContent = PROG.xp; $('pgLvl').textContent = L.n;
  $('pgFill').style.width = avance() + '%'; $('pgPct').textContent = `Llevas el ${avance()} % de la ruta`;
  const box = $('pgMods'); box.innerHTML = ''; MODS.forEach((m, mi) => { const est = ESTACIONES.filter((s) => s._mod === mi); if (!est.length) return; const ok = est.filter((s) => PROG.done[s.id]).length;
    const r = document.createElement('div'); r.className = 'pgrow'; const n = document.createElement('span'); n.textContent = m.titulo || `Módulo ${mi + 1}`; const v = document.createElement('b'); v.textContent = `${ok}/${est.length}`; if (ok === est.length) r.classList.add('ok'); r.append(n, v); box.appendChild(r); });
  const n = reg.pendientes(); $('pgSync').textContent = !hayUrl() ? 'Tu avance queda guardado en este celular.' : n ? `Hay ${n} registros guardados que se enviarán cuando haya internet.` : 'Todo tu avance ya llegó a la nube.';
  showPanel(['progreso']); }
$('pgClose').onclick = () => irRuta();
let resetArm = 0;
$('dReset').onclick = () => { if (Date.now() - resetArm > 4000) { resetArm = Date.now(); $('dReset').textContent = 'Toca otra vez para borrar (no se puede deshacer)'; return; }
  const pend = reg.pendientes(); if (pend && hayUrl()) toast(`Ojo: ${pend} registros no se habían enviado`, '#E11D48', 2000);
  try { const pre = `ava:${CFG.id || 'ava'}:`; Object.keys(localStorage).filter((k) => k.startsWith(pre) && k !== pre + 'dispositivo').forEach((k) => localStorage.removeItem(k)); } catch (e) { }
  setTimeout(() => location.reload(), 900); };
// ================== carrera por colores ==================
let RQ = [], RF = [];
const CARRIL = [-3.4, 0, 3.4];
const RUN = { lane: 1, objs: [], trop: -9, salto: -9, v: 7 };
const hojaTex = (() => { const [cv, g] = cv2d(96, 128); if (!g) return null; g.fillStyle = '#fbf4e0'; g.fillRect(0, 0, 96, 128); g.strokeStyle = '#111536'; g.lineWidth = 6; g.strokeRect(3, 3, 90, 122); g.strokeStyle = '#7a5a34'; g.lineWidth = 5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(18, 28 + i * 17); g.lineTo(i === 4 ? 50 : 78, 28 + i * 17); g.stroke(); } g.fillStyle = '#b91c1c'; g.beginPath(); g.arc(70, 104, 9, 0, 6.3); g.fill(); return texOf(cv); })();
// obstáculos y hojas sueltas: se reutilizan en cada ronda
const OBST = []; const HOJA = [];
for (let i = 0; i < 8; i++) { const g = new THREE.Group();
  if (i % 3 === 0) { const b = mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.5, 16), 0x9a6234, g, 0, 0.75, 0); for (const y of [0.3, 1.2]) mesh(new THREE.CylinderGeometry(0.79, 0.79, 0.13, 16), 0x3f3a36, g, 0, y, 0); void b; }
  else if (i % 3 === 1) { mesh(new THREE.BoxGeometry(1.7, 1.3, 1.3), 0xb07a43, g, 0, 0.65, 0); mesh(new THREE.BoxGeometry(1.76, 0.18, 1.36), 0x7a4e26, g, 0, 1.2, 0); mesh(new THREE.BoxGeometry(1.76, 0.18, 1.36), 0x7a4e26, g, 0, 0.12, 0); }
  else { for (const [x, y, z] of [[-0.5, 0.35, 0], [0.5, 0.35, 0.1], [0, 0.95, 0]]) { const s = mesh(new THREE.SphereGeometry(0.58, 14, 10), 0xe0cfa2, g, x, y, z); s.scale.set(1, 0.68, 0.8); } }
  g.visible = false; sceneR.add(g); OBST.push(g); }
for (let i = 0; i < 6; i++) { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.25), new THREE.MeshBasicMaterial({ map: hojaTex, color: hojaTex ? 0xffffff : 0xfbf4e0, side: THREE.DoubleSide })); m.position.y = 1.35; g.add(m); const a = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xFFC83D, transparent: true, opacity: 0.85 })); a.position.y = 0.05; g.add(a); g.visible = false; sceneR.add(g); HOJA.push(g); }
// la pista toma los colores, el paisaje y el lugar del módulo
let decoR = null, decoRk = '';
function vestirPista(L) {
  if (!L || decoRk === L.n) return; decoRk = L.n; if (decoR) { sceneR.remove(decoR); decoR.traverse((o) => { if (o.isInstancedMesh) o.dispose(); }); } decoR = new THREE.Group(); sceneR.add(decoR); NUBES_R.forEach((o) => { o.visible = false; });
  sceneR.background = cieloDe(L); sceneR.fog = new THREE.Fog(new THREE.Color(L.niebla), 55, 150); AGUA_R[0].material.color.set(L.mar);
  PISTA_M.forEach((m, i) => m.material.color.set(L.pista[i % 2]).lerp(new THREE.Color(i % 2 ? L.camino : L.pista[0]), i % 2 ? 0.55 : 0));
  const rnd = azar(L.n.length * 97), c = L.suelo.map((k) => new THREE.Color(k)), roc = new THREE.Color('#8d8068'), t = new THREE.Color();
  for (const sx of [-1, 1]) { const nx = 16, nz = 44, P = [], C = [], I = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, x = sx * (8.2 + u * u * 70 + u * 6), z = 14 - j * 3.4; const n = fbm(x * 0.07 + 11, z * 0.07 + sx * 5); const y = i === 0 ? -12.6 : i === 1 ? -1.6 + n * 1.4 : -1.2 + n * 3.4 + ss(0.45, 1, u) * 15 * fbm(x * 0.03, z * 0.03 + 4); P.push(x + (i === 0 ? sx * -0.2 : 0), y, z); const r = fbm(x * 0.15, z * 0.15 + 9); t.copy(r < 0.45 ? c[0] : c[1]).lerp(c[2], ss(0.4, 0.8, r)); if (i === 0) t.copy(roc); C.push(t.r, t.g, t.b); if (i && j) { const a = (j - 1) * (nx + 1) + i - 1, b = a + 1, d = a + nx + 1, e = d + 1; I.push(...(sx > 0 ? [a, d, b, b, d, e] : [a, b, d, b, e, d])); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })); m.receiveShadow = true; decoR.add(m); }
  const S_ = { arbol: [], palma: [], casa: [], roca: [], mata: [] }; for (let k = 0; k < 150; k++) { const sx = rnd() < 0.5 ? -1 : 1, u = 0.16 + rnd() * 0.5, x = sx * (8.2 + u * u * 70 + u * 6), z = 10 - rnd() * 120; const y = -1.3 + fbm(x * 0.07 + 11, z * 0.07 + sx * 5) * 3.4 + ss(0.45, 1, u) * 15 * fbm(x * 0.03, z * 0.03 + 4); const r = rnd(), s = 0.9 + rnd() * 0.7, ti = 0.82 + rnd() * 0.3; const k2 = r < 0.25 ? 'mata' : r < 0.33 ? 'roca' : r < 0.45 && u > 0.28 ? 'casa' : L.palma && rnd() < 0.7 ? 'palma' : 'arbol'; S_[k2].push([x, y, z, k2 === 'casa' ? s * 1.1 : s, k2 === 'casa' ? -sx * 1.2 : rnd() * 6.3, ti]); }
  for (const k in S_) sembrar(decoR, k, S_[k]);
  const yo = decoR; const suelo = new THREE.Mesh(new THREE.CircleGeometry(34, 28).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: c[1] })); suelo.position.set(0, -3.2, -92); decoR.add(suelo); ponerModelo(L.modelo, yo, 40, L.modelo === 'santamarta' ? Object.assign([0, -3.1, -88], { mar: 1 }) : [0, -3.3, -88], 0);
}
function sembrarPista() { RUN.objs = []; OBST.concat(HOJA).forEach((g) => { g.visible = false; }); const ob = shuffle(OBST.slice()), ho = HOJA.slice(); let prev = 1;
  for (let r = 0; r < 5; r++) { const z = -8.5 - r * 6.1; const lb = [0, 1, 2]; const dos = r > 0 && Math.random() < 0.55; const cam_ = clamp(prev + (Math.random() < 0.5 ? -1 : 1), 0, 2); const bloq = shuffle(lb.filter((l) => l !== cam_)).slice(0, dos ? 2 : 1);
    if (r > 0 || S.q > 0) bloq.forEach((l) => { const g = ob.pop(); if (!g) return; g.position.set(CARRIL[l], 0, z); g.rotation.set(0, Math.random() * 0.6, 0); g.visible = true; RUN.objs.push({ g, l, z, t: 'o' }); });
    const h = ho.pop(); if (h) { h.position.set(CARRIL[cam_], 0, z - (r % 2 ? 0 : 2.6)); h.visible = true; RUN.objs.push({ g: h, l: cam_, z: h.position.z, t: 'h' }); } prev = cam_; } }
function mover(d) { if (S.mode !== 'race' || S.phase !== 'run') return; const l = clamp(RUN.lane + d, 0, 2); if (l !== RUN.lane) { RUN.lane = l; noise(0.09, 0.05, 0, 900); } }
$('runIzq').onclick = () => mover(-1); $('runDer').onclick = () => mover(1);
document.addEventListener('keydown', (e) => { if (S.mode !== 'race') return; if (S.phase === 'run') { if (e.key === 'ArrowLeft' || e.key === 'a') mover(-1); else if (e.key === 'ArrowRight' || e.key === 'd') mover(1); } else if (S.phase === 'ask' || S.phase === 'leer') { const n = parseInt(e.key, 10); if (S.phase === 'ask' && n >= 1 && S.cur && n <= S.cur.opts.length) choose(n - 1); else if (e.key === 'Enter' && !$('lock').hidden && document.activeElement !== $('lock')) $('lock').click(); } });
let desl = null; canvas.addEventListener('pointerdown', (e) => { desl = [e.clientX, false]; }); window.addEventListener('pointermove', (e) => { if (!desl || S.mode !== 'race' || S.phase !== 'run') return; const dx = e.clientX - desl[0]; if (Math.abs(dx) > 34) { mover(dx > 0 ? 1 : -1); desl[0] = e.clientX; } }); window.addEventListener('pointerup', () => { desl = null; });
function pintarHojas() { $('hojas').innerHTML = ''; for (let i = 0; i < 3; i++) $('hojas').append(el('i', i < Math.min(3, S.hojas) ? 'on' : '')); $('hojasN').textContent = S.hojas > 3 ? '×' + S.hojas : ''; }
function velo(f) { const v = $('velo'); v.classList.add('on'); setTimeout(() => { try { f(); } finally { v.classList.remove('on'); } }, 260); }
function startRace(st) {
  RQ = (st.preguntas || []).filter((q) => q && q.q && q.ok).slice(0, 10); RF = (st.fuentes || []).filter((f) => f && f.q && f.ok); S.tlim = clamp(+st.tiempo || 15, 8, 40);
  if (player) player.parent && player.parent.remove(player); player = makeChar(pjById(USER.pj).o, sceneR); vestirPista(lugarDe(st));
  S.mode = 'race'; S.q = 0; S.score = 0; S.hits = 0; S.rounds = RQ.length; S.fails = 0; S.calabN = 0; S.falling = -1; S.pSplash = false; S.hojas = 0; S.racha = 0; setScore();
  S.order = st.ordenFijo ? RQ.map((_, i) => i) : shuffle(RQ.map((_, i) => i)); target = null;
  tiles.forEach((t) => { t.fall = -1; t.rise = -1; t.off = false; t.m.position.y = -0.4; t.m.rotation.set(0, 0, 0); t.m.visible = true; });
  $('timer').style.display = ''; $('rchip').innerHTML = `Ronda <span id="rnd">1</span>/${S.rounds}`; aCorrer(true); toast('Esquiva y recoge las hojas', '#1D4ED8', 1600);
}
function aCorrer(primera) { S.phase = 'run'; S.pt = S.t; RUN.lane = 1; RUN.trop = -9; posP.set(0, 0, 0.6); target = null; faceCam = false; sembrarPista(); pintarHojas(); $('timer').style.visibility = 'hidden'; if ($('rnd')) $('rnd').textContent = S.q + 1; showPanel(['hud', 'runUI']); $('runAyuda').hidden = !(primera && S.q === 0); if (player) player.rotation.set(0, Math.PI, 0); const [p, l] = camCorrer(); camP.set(...p); camL.set(...l); }
function camCorrer() { const v = cam.aspect < 1; cam.fov = v ? 62 : 52; cam.updateProjectionMatrix(); return [[posP.x * 0.55, v ? 7.2 : 5.6, posP.z + (v ? 11.5 : 9.5)], [posP.x * 0.35, 0.6, posP.z - 9]]; }
function askQuestion() {
  const Q = RQ[S.order[S.q]]; const opts = shuffle([Q.ok, ...(Q.bad || []).filter(Boolean)].slice(0, 4)); S.cur = { Q, opts, okIdx: opts.indexOf(Q.ok), fuera: -1 };
  $('qtag').textContent = Q.tag || ''; $('qtag').hidden = !Q.tag; $('qtext').textContent = Q.q; if ($('rnd')) $('rnd').textContent = S.q + 1;
  const box = $('opts'); box.innerHTML = '';
  opts.forEach((o, i) => { const c = COLORES[i]; const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.style.setProperty('--c', c.css); b.innerHTML = `<span class="sw" style="background:${c.css}">${SHAPE_SVG[c.shape]}</span><span class="ot"></span>`; b.querySelector('.ot').textContent = o; b.onclick = () => choose(i); box.appendChild(b); });
  tiles.forEach((t, k) => { t.off = k >= opts.length; });
  S.choice = -1; S.timer = S.tlim; S.lastTick = S.tlim; const l = $('lock'); l.hidden = false; l.textContent = `Estoy listo (${S.tlim} s para saltar)`; l.classList.add('listo'); $('qleer').hidden = false; $('qpista').hidden = true; $('timer').style.visibility = 'hidden'; showPanel(['hud', 'qcard']); S.phase = 'leer'; S.pt = S.t; S.leeT = S.t; box.classList.add('leyendo');
}
function empezarTiempo() { if (S.phase !== 'leer') return; S.phase = 'ask'; S.askT = S.t; S.lectura = S.t - S.leeT; const l = $('lock'); l.hidden = true; l.classList.remove('listo'); $('opts').classList.remove('leyendo'); $('qleer').hidden = true; $('timer').style.visibility = ''; sfx.tap(); pistaBtn(); }
function pistaBtn() { const b = $('qpista'); const vivas = S.cur.opts.length - (S.cur.fuera >= 0 ? 1 : 0); b.hidden = !(S.hojas >= 3 && S.cur.fuera < 0 && vivas > 2); }
$('qpista').onclick = () => { if (S.phase !== 'ask' || S.hojas < 3 || S.cur.fuera >= 0) return; const cand = S.cur.opts.map((_, i) => i).filter((i) => i !== S.cur.okIdx && i !== S.choice); if (!cand.length) return; const k = cand[Math.floor(Math.random() * cand.length)]; S.cur.fuera = k; S.hojas -= 3; const b = document.querySelectorAll('#opts .opt')[k]; b.disabled = true; b.classList.add('dim'); tiles[k].fall = S.t + 0.3; sfx.pop(2); $('qpista').hidden = true; };
function choose(i) { if (S.phase === 'leer') { empezarTiempo(); } if (S.phase !== 'ask' || S.cur.fuera === i) return; S.choice = i; sfx.tap(); document.querySelectorAll('#opts .opt').forEach((b, k) => b.classList.toggle('picked', k === i)); target = spotFor(i); faceCam = false; const l = $('lock'); l.hidden = false; l.textContent = '¡Listo!' + (PTS.rapidez ? ' (más puntos por rapidez)' : ''); }
$('lock').onclick = () => { if (S.phase === 'leer') { empezarTiempo(); return; } if (S.phase === 'ask' && S.choice >= 0) reveal(); };
function reveal() {
  S.phase = 'reveal'; S.pt = S.t; const okI = S.cur.okIdx; const right = S.choice === okI; const used = S.t - S.askT;
  document.querySelectorAll('#opts .opt').forEach((b, k) => { b.classList.toggle('dim', k !== okI); b.classList.toggle('good', k === okI); b.disabled = true; });
  $('lock').hidden = true; $('qpista').hidden = true; if (S.cur.Q.ex) $('opts').append(el('div', 'qex', S.cur.Q.ex));
  tiles.forEach((t, k) => { if (k !== okI && !t.off) t.fall = S.t + 0.6; });
  let g = 0;
  if (right) { const bonus = Math.round(clamp(S.timer, 0, S.tlim) * PTS.rapidez); S.racha++; const ra = S.racha % 3 === 0 ? PTS.rachaCarrera : 0; g = PTS.acierto + bonus + ra; S.score += g; S.hits++; setScore(); sfx.ok(); toast(ra ? `¡Racha de ${S.racha}! +${g}` : bonus ? `+${g}  (${PTS.acierto} acierto · ${bonus} rapidez)` : `¡Bien! +${g}`, '#16803C', 2000); confT0 = S.t; }
  else { S.racha = 0; sfx.bad(); toast(S.choice < 0 ? '¡Se acabó el tiempo!' : 'Esa no era…', '#E11D48', 1400); }
  reg.add('carrera', { estacion: ACTIVE.id, item: 'r' + (S.q + 1), pregunta: S.cur.Q.q, respuesta: S.choice >= 0 ? S.cur.opts[S.choice] : '(sin respuesta)', correcta: S.cur.Q.ok, acierto: right ? 1 : 0, segundos: +used.toFixed(1), puntos: g, detalle: S.cur.Q.tag || '' });
  S.wasRight = right;
}
function openCalab() {
  S.calabN++; const box = $('copts'); box.innerHTML = ''; $('cmsg').textContent = '';
  if (!RF.length) { // sin fuentes: se muestra la respuesta correcta y se vuelve
    S.calab = null; $('csrcBox').hidden = true; $('cSub').textContent = 'Mira la respuesta correcta y vuelve a la carrera.'; $('cq').textContent = S.cur.Q.q;
    const ok = document.createElement('button'); ok.type = 'button'; ok.className = 'copt good'; ok.textContent = S.cur.Q.ok; ok.disabled = true; box.appendChild(ok); if (S.cur.Q.ex) box.appendChild(el('div', 'qex', S.cur.Q.ex));
    const b = document.createElement('button'); b.type = 'button'; b.className = 'copt'; b.textContent = '¡Entendido!'; b.onclick = () => { if (S.phase !== 'calab') return; S.phase = 'calabDone'; volverCarrera(0); }; box.appendChild(b);
    showPanel(['hud', 'calab']); S.phase = 'calab'; return; }
  const F = RF[(S.calabN - 1) % RF.length]; const opts = shuffle([F.ok, ...(F.bad || []).filter(Boolean)]); S.calab = { F, opts, paso: 0 };
  $('csrcBox').hidden = false; $('csrc').textContent = F.src || 'Fuente'; const vistas = PROG.arch = PROG.arch || {}; const nueva = !!F.autor && !vistas[F.src]; S.calab.nueva = nueva;
  const fr = $('cfrag'); const texto = String(F.fragmento || '').trim();
  const leer = () => { S.calab.paso = 2; $('cSub').textContent = nueva ? 'Paso 2 de 3 · ¿Qué dice?' : 'Lee la fuente, responde y vuelves a la carrera.'; if (texto) { fr.textContent = '«' + texto + '»'; fr.classList.add('real'); } else { fr.textContent = F.autor || '[Fragmento transcrito del documento: lo agrega la docente]'; fr.classList.toggle('real', !!F.autor); }
    $('cq').textContent = F.q; $('cq').hidden = false; box.innerHTML = ''; opts.forEach((o) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'copt'; b.textContent = o; b.onclick = () => answerCalab(o, b); box.appendChild(b); }); S.phase = 'calab'; };
  $('timer').style.visibility = 'hidden'; showPanel(['hud', 'calab']); S.phase = 'calab';
  if (nueva) { S.calab.paso = 1; $('cSub').textContent = 'Paso 1 de 3 · ¿Quién lo escribió y cuándo?'; fr.textContent = F.autor; fr.classList.add('real'); $('cq').hidden = true; const b = document.createElement('button'); b.type = 'button'; b.className = 'copt ancho'; b.textContent = 'Leer lo que dice ›'; b.onclick = () => { sfx.tap(); leer(); }; box.appendChild(b); } else leer();
}
function answerCalab(o, btn) {
  if (S.phase !== 'calab') return; const right = o === S.calab.F.ok; S.phase = 'calabDone';
  document.querySelectorAll('#copts .copt').forEach((b) => { b.disabled = true; if (b.textContent === S.calab.F.ok) b.classList.add('good'); });
  if (right) { S.score += PTS.calabozo; setScore(); sfx.ok(); $('cmsg').textContent = `¡Correcto! +${PTS.calabozo}.`; }
  else { sfx.bad(); btn.classList.add('bad'); $('cmsg').textContent = `La respuesta era: ${S.calab.F.ok}.`; }
  if (S.cur && S.cur.Q.ex) $('cmsg').textContent += ` Sobre la ronda: ${S.cur.Q.ex}`;
  reg.add('calabozo', { estacion: ACTIVE.id, pregunta: S.calab.F.q, respuesta: o, correcta: S.calab.F.ok, acierto: right ? 1 : 0, puntos: right ? PTS.calabozo : 0, detalle: S.calab.F.src || '' });
  const c = S.calab; if (c.nueva) { (PROG.arch = PROG.arch || {})[c.F.src] = 1; guardarProg(); $('cSub').textContent = 'Paso 3 de 3 · ¿Qué no dice?'; }
  if (c.nueva && c.F.limite) { const d = el('div', 'climite'); d.append(el('b', '', 'Ojo con lo que NO dice: '), document.createTextNode(c.F.limite)); $('copts').append(d); }
  const v = document.createElement('button'); v.type = 'button'; v.className = 'copt ancho'; v.textContent = 'Volver a la carrera ›'; v.onclick = () => { sfx.tap(); volverCarrera(); }; $('copts').append(v);
}
function volverCarrera() { if (S.mode !== 'race' || S.phase === 'fundido') return; nextAfterRound(); }
function nextAfterRound() {
  S.phase = 'fundido'; velo(() => { if (S.mode !== 'race') return; tiles.forEach((t) => { t.fall = -1; t.rise = -1; t.splashed = false; }); S.falling = -1; S.pSplash = false; posP.y = 0; if (player) { player.visible = true; player.rotation.x = 0; }
    S.q++; if (S.q >= S.rounds) { S.phase = 'done'; showPanel(['hud']); finCarrera(); return; } aCorrer(false); });
}
function finCarrera() { if (S.mode !== 'race' || !ACTIVE) return; const r = S.hits / Math.max(1, S.rounds);
  terminarEstacion(ACTIVE, { puntos: S.score, estrellas: r >= 0.8 ? 3 : r >= 0.5 ? 2 : 1, msg: `${S.hits} de ${S.rounds} aciertos` }); }

function updateRace(dt) {
  const t = S.t;
  tiles.forEach((tl, k) => {
    if (tl.off) { tl.m.visible = false; return; }
    let y = -0.4, rx = 0, rz = 0;
    if (tl.fall > 0) { const d = t - tl.fall; if (d < 0) { const s = (d + 0.6) * 40; y += 0.05 * Math.sin(s); rx = 0.04 * Math.sin(s * 1.3); } else { y = -0.4 - 10 * d * d; rx = d * 0.6 * (k % 2 ? 1 : -1); rz = d * 0.4; if (!tl.splashed && y < -11.5) { tl.splashed = true; splR[k].userData.t0 = t; splR[k].position.set(tl.x, -11.9, tl.z); } } }
    if (tl.rise > 0) { const u = ss(tl.rise, tl.rise + 0.8, t); y = lerp(-14, -0.4, u); rx = rz = 0; if (u >= 1) { tl.fall = -1; tl.rise = -1; tl.splashed = false; } }
    tl.m.position.y = y; tl.m.rotation.set(rx, 0, rz); tl.m.visible = y > -14;
    const glow = (S.phase === 'reveal' && S.cur && k === S.cur.okIdx) ? 0.35 + 0.25 * Math.sin(t * 8) : 0; tl.top.emissive = new THREE.Color(0xFFF1B8); tl.top.emissiveIntensity = glow;
  });
  splR.forEach((s) => updSplash(s, t));
  const cd = t - confT0; conf.forEach((c) => { if (cd < 0 || cd > 3) { c.m.visible = false; return; } c.m.visible = true; c.m.position.set(c.x + Math.sin(cd * 2 + c.ph) * 0.8, c.y0 - cd * c.v, c.z); c.m.rotation.set(cd * c.sp, cd * c.sp * 0.7, c.ph); });
  if (S.phase === 'run') {
    const freno = t - RUN.trop < 0.7; posP.z -= RUN.v * (freno ? 0.3 : 1) * dt; posP.x = lerp(posP.x, CARRIL[RUN.lane], 1 - Math.exp(-11 * dt));
    RUN.objs.forEach((o) => { if (o.t === 'h') { o.g.children[0].rotation.y = t * 2.6 + o.z; o.g.children[0].position.y = 1.35 + Math.sin(t * 3 + o.z) * 0.12; } if (!o.g.visible || o.ok || Math.abs(o.z - posP.z) > 0.9 || Math.abs(o.g.position.x - posP.x) > 1.35) return; o.ok = true;
      if (o.t === 'h') { o.g.visible = false; S.hojas++; sfx.pop(S.hojas); pintarHojas(); if (S.hojas === 3) toast('¡3 hojas! Ya puedes pedir una pista', '#B45309', 1500); } else { RUN.trop = t; o.cae = t; sfx.bad(); } });
    RUN.objs.forEach((o) => { if (o.cae) { const d = t - o.cae; o.g.position.y = Math.max(-14, 3 * d - 9 * d * d); o.g.rotation.x -= dt * 6; } });
    if (posP.z <= STANDBY[1]) { posP.z = STANDBY[1]; target = STANDBY.slice(); askQuestion(); }
  }
  if (S.phase === 'ask') { S.timer = S.tlim - (t - S.askT); const tl = Math.ceil(S.timer); $('timer').textContent = clamp(tl, 0, S.tlim); $('timer').classList.toggle('hot', S.timer <= 5); if (tl < S.lastTick && tl >= 0) { S.lastTick = tl; if (tl <= 5) sfx.tick(); } if (S.timer <= 0) reveal(); }
  if (S.phase === 'reveal') {
    const d = t - S.pt;
    if (!S.wasRight && S.choice >= 0 && d > 0.6 && S.falling < 0) { S.falling = t; }
    if (S.wasRight && d > (S.cur.Q.ex ? 2.4 + Math.min(4, S.cur.Q.ex.length / 35) : 2.4)) nextAfterRound();
    if (!S.wasRight && S.choice < 0 && d > 1.8) openCalab();
    if (S.falling > 0) { const fd = t - S.falling; posP.y = -10 * fd * fd; if (posP.y < -11.5 && !S.pSplash) { S.pSplash = true; sfx.splash(); splR[4].userData.t0 = t; splR[4].position.set(posP.x, -11.9, posP.z); } if (fd > 1.9) { S.falling = -1; S.pSplash = false; openCalab(); } }
  }
  let moving = S.phase === 'run'; if (moving) player.rotation.y = lerp(player.rotation.y, Math.PI - (CARRIL[RUN.lane] - posP.x) * 0.22, 1 - Math.exp(-12 * dt));
  if (target && S.falling < 0 && S.phase !== 'run' && S.phase !== 'fundido') { const dx = target[0] - posP.x, dz = target[1] - posP.z, dist = Math.hypot(dx, dz); const sp = 8; if (dist > 0.05) { const st = Math.min(dist, sp * dt); posP.x += dx / dist * st; posP.z += dz / dist * st; player.rotation.y = Math.atan2(dx, dz); moving = true; } else { posP.x = target[0]; posP.z = target[1]; } }
  let by = 0;
  if (S.falling > 0) { poseFlail(player, t); player.rotation.x = 0.3; }
  else if (S.phase === 'run' && t - RUN.trop < 0.7) { poseFlail(player, t); by = 0.5 * Math.sin((t - RUN.trop) / 0.7 * Math.PI); }
  else if (moving) by = poseRun(player, t);
  else if (S.phase === 'reveal' && S.wasRight) by = poseCheer(player, t);
  else { by = poseIdle(player, t); player.rotation.y = lerp(player.rotation.y, 0, 1 - Math.exp(-6 * dt)); player.rotation.x = 0; }
  if (S.falling < 0 && S.phase !== 'fundido') posP.y = 0;
  player.position.set(posP.x, posP.y + by, posP.z);
  let cp, cl;
  if (S.phase === 'run') { [cp, cl] = camCorrer(); smoothCam(cp, cl, dt, 9); return; }
  if (S.phase === 'fundido') return;
  else if (S.falling > 0 || (S.phase === 'reveal' && t - S.pt > 0.5)) { [cp, cl] = camFor([0, 0, -47], 22, 21, -4); }
  else { [cp, cl] = camFor([0, 0, -47], 20, 16, 0); }
  smoothCam(cp, cl, dt, 2.5);
}

// ================== puente del tiempo ==================
function startBridge(st) {
  buildBridge((st.hechos || []).filter((h) => h && h.n)); const n = HECHOS.length;
  S.mode = 'puente'; S.phase = 'build'; S.fails = 0; S.slots = new Array(n).fill(-1); S.sel = -1; S.tray = shuffle(HECHOS.map((_, i) => i)); S.finalShown = false; S.score = 0; setScore();
  if (S.tray.every((v, i) => v === i) && n > 1) S.tray.reverse();
  if (player) player.parent && player.parent.remove(player); player = makeChar(pjById(USER.pj).o, sceneP); S.walkX = -9.6; player.position.set(-9.6, 0.24, 0);
  vestirPuente(lugarDe(st)); $('bPista').hidden = true; HUECO.t = -9;
  $('slots').style.setProperty('--n', n); $('nSlots').textContent = n; $('bTitle').textContent = st.titulo || 'Puente del tiempo';
  showPanel(['hud', 'bridgeUI']); $('timer').style.display = 'none'; $('rchip').textContent = 'Puente'; drawBridgeUI(); const [pp, pl] = camPuente(); camP.set(...pp); camL.set(...pl);
  toast(st.titulo || 'Puente del tiempo', '#16803C', 1800);
}
let decoPk = '', decoPg = null;
function vestirPuente(L) { if (!L || decoPk === L.n) return; decoPk = L.n; BASE_P.forEach((o) => { o.visible = false; }); if (decoPg) sceneP.remove(decoPg); decoPg = new THREE.Group(); sceneP.add(decoPg); sceneP.background = cieloDe(L); sceneP.fog = new THREE.Fog(new THREE.Color(L.niebla), 34, 110); AGUA_P.material.color.set(L.mar); AGUA_P.scale.set(3, 1, 4);
  const rnd = azar(77), c = L.suelo.map((k) => new THREE.Color(k)), t = new THREE.Color(), roc = new THREE.Color('#9a8c72'); const alt = (x, z) => { const u = Math.abs(x) - 8.2; return ss(0, 1, u / 1.2) * 0.12 + ss(3, 22, u) * (1 + 7 * fbm(x * 0.08 + 3, z * 0.08)) * ss(3, -9, z); };
  for (const sx of [-1, 1]) { const nx = 22, nz = 40, P = [], C = [], I = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const u = i / nx, x = sx * (8.1 + (i > 1 ? 1.2 + u * u * 60 : i * 0.35)), z = 16 - j * 2.2; const y = i === 0 ? -4 : alt(x, z); P.push(x, y, z); const r = fbm(x * 0.2, z * 0.2); t.copy(c[0]).lerp(c[1], ss(0.25, 0.6, r)).lerp(c[2], ss(0.5, 0.85, r)); if (i < 2) t.copy(roc); C.push(t.r, t.g, t.b); if (i && j) { const a = (j - 1) * (nx + 1) + i - 1, b = a + 1, d = a + nx + 1, e = d + 1; I.push(...(sx > 0 ? [a, d, b, b, d, e] : [a, b, d, b, e, d])); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })); m.receiveShadow = true; decoPg.add(m); }
  const S_ = { arbol: [], palma: [], bohio: [], roca: [], mata: [] }; for (let k = 0; k < 90; k++) { const sx = rnd() < 0.5 ? -1 : 1, x = sx * (11 + rnd() * 26), z = -4 - rnd() * 50; const r = rnd(), k2 = r < 0.35 ? 'mata' : r < 0.45 ? 'roca' : r < 0.5 ? 'bohio' : L.palma ? 'palma' : 'arbol'; S_[k2].push([x, alt(x, z) - 0.05, z, 0.8 + rnd() * 0.7, rnd() * 6, 0.85 + rnd() * 0.25]); } for (const k in S_) sembrar(decoPg, k, S_[k]);
  const pts = [], ix = []; for (let i = 0; i <= 40; i++) { pts.push(-120 + i * 6, -6, -74, -120 + i * 6, 8 + 20 * fbm(i * 0.24, 2), -74); if (i) { const a = i * 2 - 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const gm = new THREE.BufferGeometry(); gm.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); gm.setIndex(ix); decoPg.add(new THREE.Mesh(gm, new THREE.MeshBasicMaterial({ color: mezcla(L.niebla, L.monte, 0.45), side: THREE.DoubleSide, fog: false }))); }
// En vertical la cámara se aleja hasta que caben el puente y el personaje; al cruzar, lo sigue de cerca.
function camPuente() { const v = cam.aspect < 1; if (['walk', 'fall', 'won', 'respawnB'].includes(S.phase)) { cam.fov = v ? 56 : 46; cam.updateProjectionMatrix(); const x = clamp(player ? player.position.x : 0, -9, 9.6); return [[x * 0.92 - 1.2, 6.4, v ? 13.5 : 12], [x + 0.8, 0.2, -0.6]]; }
  cam.fov = v ? 50 : 46; cam.updateProjectionMatrix(); const tan = Math.tan(cam.fov * Math.PI / 360), W = window.innerWidth; const an = v ? 1 : clamp(1 - Math.abs(S.ox || 0) * 2 / W, 0.5, 1); const d = Math.max(22.6 / (2 * tan * cam.aspect * an), 9 / (2 * tan * clamp(HUECO.alto / window.innerHeight, 0.25, 1))); return [[-0.7, d * 0.56, d * 0.83], [-0.7, 0.2, -0.4]]; }
function drawBridgeUI() {
  const tray = $('tray'); tray.innerHTML = '';
  S.tray.forEach((pi) => { if (S.slots.includes(pi)) return; const b = document.createElement('button'); b.type = 'button'; b.className = 'plank' + (S.sel === pi ? ' sel' : ''); b.textContent = HECHOS[pi].n; b.onclick = () => { if (S.phase !== 'build') return; S.sel = S.sel === pi ? -1 : pi; sfx.tap(); drawBridgeUI(); }; tray.appendChild(b); });
  if (!tray.children.length) { const s = document.createElement('div'); s.className = 'hint'; s.textContent = 'Todas las tablas están puestas.'; tray.appendChild(s); }
  const slots = $('slots'); slots.innerHTML = '';
  S.slots.forEach((pi, k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'slot' + (pi >= 0 ? ' full' : '') + (S.sel >= 0 && pi < 0 ? ' ready' : ''); b.innerHTML = `<span class="n">${k + 1}</span>`; const sp = document.createElement('span'); sp.className = 'sn'; sp.textContent = pi >= 0 ? HECHOS[pi].n : (S.sel >= 0 ? 'Poner aquí' : 'Vacío'); b.appendChild(sp);
    b.onclick = () => { if (S.phase !== 'build') return; if (S.sel >= 0) { const prev = S.slots[k]; S.slots[k] = S.sel; placePlank(S.sel, k); if (prev >= 0) removePlank(prev); S.sel = -1; sfx.pop(k); } else if (pi >= 0) { S.slots[k] = -1; removePlank(pi); sfx.tap(); } drawBridgeUI(); };
    slots.appendChild(b); });
  $('cross').disabled = S.slots.includes(-1) || S.phase !== 'build';
  $('fails').textContent = S.fails;
}
function placePlank(pi, k) { const p = planks[pi]; p.slot = k; p.m.visible = true; p.dropT = S.t; p.fallT = -1; p.m.rotation.set(0, 0, 0); }
function removePlank(pi) { const p = planks[pi]; p.slot = -1; p.m.visible = false; }
$('cross').onclick = () => { if (S.phase !== 'build' || S.slots.includes(-1)) return; S.phase = 'walk'; S.walkX = -9.6; S.nextSlot = 0; S.allOk = S.slots.every((pi, k) => pi === k); drawBridgeUI(); showPanel(['hud']); sfx.tap(); };
function updateBridge(dt) {
  const t = S.t; const n = HECHOS.length;
  planks.forEach((p) => { if (p.slot < 0 && p.fallT < 0) return; let y = 0, rx = 0, rz = 0, x = p.slot >= 0 ? SLOTX[p.slot] : p.lastX;
    const d = t - p.dropT; if (d < 0.35) y = 6 * (1 - (d / 0.35) ** 2); else { const k = d - 0.35; y = Math.abs(Math.sin(k * 12)) * Math.exp(-k * 9) * 0.4; }
    if (p.fallT > 0) { const f = t - p.fallT; y = -10 * f * f; rx = f * 1.0; rz = f * 0.7; if (y < -2.6 && !p.spl) { p.spl = true; splP.userData.t0 = t; splP.position.set(x, -2.68, 0); sfx.splash(); } if (f > 1.2) { p.fallT = -1; p.m.visible = false; p.spl = false; } }
    p.m.position.set(x, y, 0); p.m.rotation.set(rx, 0, rz);
    p.top.emissive = new THREE.Color(0x7CFFB0); p.top.emissiveIntensity = clamp(1 - (t - p.glowT) / 0.6, 0, 1) * 0.6; });
  updSplash(splP, t);
  const c = player; let by = 0;
  if (S.phase === 'build') { c.position.set(-9.6, 0.24 + poseIdle(c, t), 0); c.rotation.set(0, Math.PI / 2 - 0.5, 0); }
  if (S.phase === 'walk') {
    S.walkX += (S.allOk ? 5.0 : 4.2) * dt; by = poseRun(c, t) * 0.5; c.rotation.set(0, Math.PI / 2, 0);
    const k = S.nextSlot; if (k < n && S.walkX > SLOTX[k] - 1.2) {
      const pi = S.slots[k];
      if (pi !== k) { // tabla fuera de lugar: se rompe sin aviso previo
        const p = planks[pi]; p.lastX = SLOTX[k]; p.slot = -1; p.fallT = t; S.slots[k] = -1; S.phase = 'fall'; S.pt = t; S.fails++; S.malo = pi; sfx.bad();
        reg.add('puente', { estacion: ACTIVE.id, item: 'lugar ' + (k + 1), pregunta: `Lugar ${k + 1}`, respuesta: HECHOS[pi].n, correcta: HECHOS[k].n, acierto: 0 });
      } else { if (S.allOk) { const p = planks[pi]; if (p.texD) { p.top.map = p.texD; p.top.needsUpdate = true; } p.glowT = t; sfx.pop(k); } S.nextSlot++; }
    }
    if (S.walkX > 9.9) { S.phase = 'won'; S.pt = t; const g = Math.max(PTS.minimoPuente, PTS.puente - PTS.caida * S.fails); S.score = g; setScore(); sfx.ok(); toast(`¡Puente completo! +${g}`, '#16803C', 2400);
      reg.add('puente', { estacion: ACTIVE.id, pregunta: 'Cruce completo', acierto: 1, puntos: g, valor: S.fails, detalle: `${S.fails} caídas` }); }
    c.position.set(S.walkX, 0.24 + by, 0);
  }
  if (S.phase === 'fall') { const d = t - S.pt; c.position.set(S.walkX + d * 1.2, 0.24 - 10 * d * d, 0); poseFlail(c, t); c.visible = c.position.y > -3.5;
    if (d > 0.15 && !S.crackShown) { S.crackShown = true; toast('¡Crac! Esa tabla estaba fuera de lugar', '#E11D48', 2000); }
    if (d > 1.8) { S.crackShown = false; c.visible = true; S.phase = 'respawnB'; S.pt = t; S.walkX = -9.6; } }
  if (S.phase === 'respawnB') { const d = t - S.pt; c.position.set(-9.6, d < 0.6 ? 8 - 8 * (d / 0.6) ** 2 : 0.24, 0); if (d < 0.6) poseFlail(c, t); else poseIdle(c, t); if (d > 0.9) { S.phase = 'build'; const bp = $('bPista'), h = HECHOS[S.malo]; bp.hidden = !(h && h.pista); if (h && h.pista) { bp.innerHTML = ''; bp.append(el('b', '', 'Pista: '), document.createTextNode(h.pista)); } showPanel(['hud', 'bridgeUI']); drawBridgeUI(); HUECO.t = -9; toast('Reacomoda las tablas y vuelve a cruzar', '#1D4ED8', 1800); } }
  if (S.phase === 'won') { c.position.set(9.9, 0.24 + poseCheer(c, t), 0); c.rotation.set(0, -0.3, 0); if (t - S.pt > 2.6 && !S.finalShown) { S.finalShown = true; terminarEstacion(ACTIVE, { puntos: S.score, estrellas: S.fails === 0 ? 3 : S.fails === 1 ? 2 : 1, msg: S.fails ? `Cruzaste con ${S.fails} ${S.fails === 1 ? 'caída' : 'caídas'}` : '¡Cruce perfecto!' }); } }
  const [pp, pl] = camPuente(); smoothCam(pp, pl, dt, S.phase === 'build' ? 3 : 4);
}

// ================== ruta en 3D ==================
function updateRuta(dt) {
  const t = S.t; plats.forEach((p, i) => { if (DIORAMA) { if (p.pr && i === CUR) p.pr.position.y = 0.42 + Math.abs(Math.sin(t * 2)) * 0.06; } else p.g.position.y = Math.sin(t * 1.2 + i) * 0.12; if (p.flag.visible) p.flag.rotation.y = Math.sin(t * 2 + i) * 0.3; });
  if (player && player.parent === sceneM) {
    const [tx, tz] = RPOS[CUR] || [0, 0]; const base = DIORAMA ? 0.42 : (plats[CUR] ? plats[CUR].g.position.y : 0);
    if (S.hop) { const u = clamp((t - S.hop.t0) / S.hop.dur, 0, 1); const e = ss(0, 1, u); player.position.set(lerp(S.hop.from[0], S.hop.to[0], e), base + 4 * 2.2 * u * (1 - u), lerp(S.hop.from[1], S.hop.to[1], e)); player.rotation.y = Math.atan2(S.hop.to[0] - S.hop.from[0], S.hop.to[1] - S.hop.from[1]); poseFlail(player, t * 0.4); if (u >= 1) S.hop = null; }
    else { player.position.set(tx, base + poseWave(player, t), tz); player.rotation.y = lerp(player.rotation.y, 0, 1 - Math.exp(-5 * dt)); }
  }
  const [p, l] = camRuta(); smoothCam(p, l, dt, 2.2); if (DIORAMA && plats.length) updateDiorama(dt);
}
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
// ================== retos de la versión 5: noticia, pista de las causas, balsa, lente, cabildo y vitrina ==================
// Cada reto usa la ventana de los minijuegos. Con 3D, la tarjeta queda abajo y la escena arriba; sin 3D, funciona igual solo con la tarjeta.
let ESC3D = null;
const ESC = {}; // escenas ya armadas
function retoAbrir(st, total, clave, hacer) {
  miniAbrir(st, total); ESC3D = null; const box = $('mini'); box.classList.toggle('bajo', !USE2D);
  if (!USE2D) { try { const nueva = !ESC[clave]; const e = ESC[clave] = ESC[clave] || hacer(st); if (!e.lejos) { e.lejos = e.camara; e.camara = () => alejar(e.lejos()); } if (e.inicio) e.inicio(st, nueva); ESC3D = e; HUECO.t = -9; huecoLibre('miniSheet', 'mini'); const [p, l] = e.camara(); camP.set(...p); camL.set(...l); } catch (er) { console.warn('escena', er); box.classList.remove('bajo'); ESC3D = null; } }
  return $('miniBody');
}
// si la tarjeta deja poco espacio, la cámara retrocede para que la escena completa quepa arriba
function alejar([p, l]) { const k = vert() ? clamp(0.6 * window.innerHeight / Math.max(120, HUECO.alto), 1, 2.1) : 1; ESCK = ESCK ? lerp(ESCK, k, 0.12) : k; return [[l[0] + (p[0] - l[0]) * ESCK, l[1] + (p[1] - l[1]) * ESCK, l[2] + (p[2] - l[2]) * ESCK], l]; }
let ESCK = 0;
function escBase(L, cerca = 30, lejos = 120) { const s = new THREE.Scene(); lights(s, new THREE.Color(L.niebla), 24); s.background = cieloDe(L); s.fog = new THREE.Fog(new THREE.Color(L.niebla), cerca, lejos); return s; }
function marEn(s, L, y = 0) { const m = new THREE.Mesh(new THREE.PlaneGeometry(320, 320, 40, 40).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: L.mar, flatShading: true })); m.position.y = y; s.add(m); return m; }
function olas(m, t) { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, 0.12 * Math.sin(p.getX(i) * 0.35 + t * 1.1) + 0.1 * Math.cos(p.getZ(i) * 0.4 + t * 0.9)); p.needsUpdate = true; m.geometry.computeVertexNormals(); }
function sierra(s, L, z, alto = 26, y = -4) { [[0, 0.42, 1], [-10, 0.66, 1.35]].forEach(([dz, mz, k], q) => { const pts = [], ix = []; for (let i = 0; i <= 48; i++) { const x = -170 + i * 340 / 48; pts.push(x, y, z + dz, x, y + 5 + alto * k * fbm(i * 0.2 + q * 7, q * 3 + 1), z + dz); if (i) { const a = i * 2 - 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setIndex(ix); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: mezcla(L.monte, L.niebla, mz), side: THREE.DoubleSide, fog: false }))); }); }
const vert = () => cam.aspect < 1;
function lente3D(fv, fh) { cam.fov = vert() ? fv : fh; cam.updateProjectionMatrix(); }
// personaje del estudiante dentro de una escena
function traerPj(e, x, y, z, ry = 0, k = 1) { if (e.yo) e.yo.parent && e.yo.parent.remove(e.yo); e.yo = makeChar(pjById(USER.pj).o, e.scene); e.yo.position.set(x, y, z); e.yo.rotation.y = ry; e.yo.scale.setScalar(k); return e.yo; }
// pregunta por intentos: 100, 60 y 30 puntos; al tercer error muestra la respuesta
const PORINT = () => [PTS.acierto, PTS.intento2, PTS.intento3];
function preguntaIntentos(body, o) { // o: {q, opts:[texto], ok, ex, pista, tipo, st, item, onOk(int), onMal(txt), sigue, etiqueta}
  let n = 0, fin = false; const t0 = Date.now(); if (o.q) body.append(el('div', 'encq', o.q)); const lo = el('div', 'encopts'); const res = el('div'); body.append(lo, res);
  const bs = o.opts.map((tx) => { const b = el('button', 'eopt', tx); b.type = 'button'; b.onclick = () => { if (fin || b.disabled) return; const ok = tx === o.ok; n++; const pts = ok ? PORINT()[Math.min(2, n - 1)] : 0; res.innerHTML = '';
    reg.add(o.tipo, { estacion: o.st.id, item: o.item, pregunta: o.q || o.etiqueta || '', respuesta: tx, correcta: o.ok, acierto: ok ? 1 : 0, puntos: pts, detalle: `intento ${n}${o.det ? ' · ' + o.det : ''}`, segundos: +((Date.now() - t0) / 1000).toFixed(1) });
    if (ok) { fin = true; if (n === 1) MINI.aciertos++; miniSum(pts); sfx.ok(); b.classList.add('on'); b.style.background = '#BBF7D0'; bs.forEach((x) => { x.disabled = true; if (x !== b) x.hidden = true; }); if (o.onOk) o.onOk(n); res.append(fb(true, `¡Eso es! +${pts}`, o.ex || '')); const nx = btn(o.boton || 'Seguir ›'); nx.onclick = () => { sfx.tap(); o.sigue(); }; res.append(nx); setTimeout(() => { nx.focus && nx.focus({ preventScroll: true }); }, 30); }
    else { sfx.bad(); b.disabled = true; b.classList.add('shake'); b.style.opacity = 0.45; if (o.onMal) o.onMal(tx); res.append(fb(false, n >= 2 ? 'Tampoco. Piensa en la pista.' : 'Ese no encaja.', o.pista || '')); } }; lo.append(b); return b; });
  MINI.key = (e) => { const k = parseInt(e.key, 10); if (!fin && k >= 1 && k <= bs.length) bs[k - 1].click(); else if (e.key === 'Enter' && fin && document.activeElement && document.activeElement.tagName !== 'BUTTON') { const b = res.querySelector('.big'); if (b) b.click(); } };
}
function escribir(body, o) { // cuadro de texto corto con inicio sugerido
  if (o.q) body.append(el('div', 'encq', o.q)); const t = el('textarea', 'eta'); t.rows = o.filas || 3; t.maxLength = 500; t.placeholder = o.ph || 'Escribe con tus palabras…'; t.value = o.inicio ? o.inicio + ' ' : ''; t.setAttribute('aria-label', o.q || 'Tu respuesta'); const min = (o.inicio ? o.inicio.length + 1 : 0) + 15; const go = btn(o.boton || 'Guardar ›'); const av = el('div', 'nota2', 'Escribe al menos una idea completa. La lee tu profe; no hay respuesta única.'); const chk = () => { go.disabled = t.value.trim().length < min; }; t.oninput = chk; chk(); body.append(t, av, go); MINI.key = null;
  go.onclick = () => { const v = t.value.trim(); reg.add('reflexion', { estacion: o.st.id, item: o.item || 'texto', pregunta: o.q || o.inicio, respuesta: v, detalle: o.st.tipo }); PROG.textos = PROG.textos || {}; PROG.textos[o.st.id + ':' + (o.item || 'texto')] = v; guardarProg(); miniSum(PTS.bitacora / 2); sfx.ok(); o.sigue(v); }; return t; }

// ---------- 1. noticia: llega el barco ----------
function escPuerto() { const L = LUGARES.puerto; const s = escBase(L, 60, 190); const mar = marEn(s, L, -0.3); sierra(s, L, -112, 30); ponerModelo('santamarta', s, 62, Object.assign([8, -0.28, -44], { mar: 1 }), 0); const barco = new THREE.Group(); s.add(barco); ponerModelo('barco', barco, 9, [0, -0.7, 0], 0);
  const mu = new THREE.Group(); for (let i = 0; i < 9; i++) mesh(new THREE.BoxGeometry(5.4, 0.22, 0.72), i % 2 ? 0xa4743f : 0x8f6233, mu, 0, 0.9, -i * 0.78); for (const [x, z] of [[-2.5, 0], [2.5, 0], [-2.5, -6], [2.5, -6]]) mesh(new THREE.CylinderGeometry(0.2, 0.22, 3.4, 10), 0x5f3f20, mu, x, 0.2, z); mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.1, 16), 0x8a5a2f, mu, 1.9, 1.55, -3.8); mesh(new THREE.BoxGeometry(1.1, 0.9, 1.0), 0xb07a43, mu, 1.7, 1.45, -5.2); mu.position.set(-1.2, 0, 4); s.add(mu);
  const e = { scene: s, t0: 0, inicio() { e.t0 = S.t; traerPj(e, -1.4, 1.02, 0.6, Math.PI + 0.35, 0.95); },
    camara() { lente3D(56, 44); return vert() ? [[-3.6, 6.0, 11.5], [2.2, 2.2, -12]] : [[-4.5, 4.6, 10.5], [2.5, 2.4, -12]]; },
    update(dt) { const t = S.t, u = ss(0, 9, t - e.t0); olas(mar, t); barco.position.set(lerp(26, 5.8, u), 0.12 * Math.sin(t * 1.2), lerp(-26, -7.5, u)); barco.rotation.set(0.02 * Math.sin(t), lerp(-2.5, -2.95, u), 0.03 * Math.sin(t * 0.9)); if (e.yo) { e.yo.position.y = 1.02 + (t - e.t0 < 5 ? poseWave(e.yo, t) : poseIdle(e.yo, t)); e.yo.rotation.y = lerp(e.yo.rotation.y, t - e.t0 > 9 ? 0.4 : Math.PI + 0.35, 1 - Math.exp(-2 * dt)); } const [p, l] = e.camara(); smoothCam(p, l, dt, 2); } };
  return e; }
function startNoticia(st) {
  const T_ = (st.textos || []).filter((x) => x && x.t); const body = retoAbrir(st, 0, 'puerto', escPuerto); $('miniInst').hidden = true; let k = 0; setTimeout(() => { tone(660, 0.18, 'triangle', 0.1); tone(880, 0.3, 'triangle', 0.09, 0.2); }, 500);
  function draw() { body.innerHTML = ''; voz.stop(); $('miniProg').textContent = `${Math.min(k + 1, T_.length + (st.mision ? 1 : 0))} de ${T_.length + (st.mision ? 1 : 0)}`; miniBar(k / (T_.length + 1));
    if (k < T_.length) { const x = T_[k]; body.append(el('div', 'nquien', x.quien || 'Noticia'), el('div', 'ntxt', x.t), speakBtn(() => x.t)); }
    else { const m = el('div', 'mision'); m.append(el('b', '', 'Tu misión'), document.createTextNode(st.mision)); body.append(m, speakBtn(() => st.mision)); }
    const ult = k >= T_.length || (k === T_.length - 1 && !st.mision); const b = btn(ult ? (st.boton || '¡Vamos!') : 'Seguir ›', 'big encgo'); b.onclick = () => { sfx.tap(); if (!ult) { k++; draw(); return; } miniStop(); voz.stop(); reg.add('noticia', { estacion: st.id, detalle: st.titulo || '', segundos: seg() }); terminarEstacion(st, { puntos: PTS.noticia, estrellas: 3, segundos: seg(), msg: 'Noticia recibida' }); }; body.append(b); MINI.key = (e) => { if (e.key === 'Enter' && document.activeElement !== b) b.click(); }; }
  draw();
}

// ---------- 2. pista de las causas: los bloques que no encajan se desmoronan ----------
function escCadena(st) { const L = lugarDe(st) || LUGARES.santafe; const s = escBase(L, 40, 140); const mar = marEn(s, L, -5); sierra(s, L, -70, 24, -8); const n = (st.eslabones || []).length; const pos = (i) => [i * 2.75, i * 0.5, -i * 2.35 + Math.sin(i * 1.1) * 0.5];
  const COL = [0xFFC83D, 0x2F6BFF, 0x22A35A, 0xE11D48, 0x9B5DE5, 0xF97316, 0x14B8A6]; const orilla = (x, y, a, z = 0) => { const g = new THREE.Group(); const m = mesh(new THREE.CylinderGeometry(a, a * 0.75, 6, 9), L.suelo[1], g, 0, -3, 0); m.material = new THREE.MeshLambertMaterial({ color: L.suelo[1], flatShading: true }); mesh(new THREE.CylinderGeometry(a * 0.98, a, 0.4, 9), L.suelo[0], g, 0, 0.02, 0); g.position.set(x, y, z); s.add(g); return g; };
  orilla(-2.9, 0, 3.2, 2.2); const fin = pos(n); const IX = fin[0] + 5.6, IZ = fin[2] - 4.6; const isla = orilla(IX, fin[1], 8.4, IZ); ponerModelo(L.modelo === 'santamarta' ? 'quinta' : L.modelo, isla, 12.5, [1.2, 0.05, -1.4], -0.45); for (let i = 0; i < n; i++) { const gh = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2.7, 1.5, 2.7)), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })); const q = pos(i); gh.position.set(q[0], q[1] - 0.75, q[2]); s.add(gh); } const rnd = azar(5); const veg = []; for (let i = 0; i < 26; i++) { const a = rnd() * 6.28, q = 6.6 + rnd() * 1.4; veg.push([IX + Math.cos(a) * q, fin[1] + 0.2, IZ + Math.sin(a) * q, 0.5 + rnd() * 0.4, a, 0.9]); } sembrar(s, L.palma ? 'palma' : 'arbol', veg.slice(0, 8)); sembrar(s, 'mata', veg.slice(8));
  const bl = Array.from({ length: n }, (_, i) => { const g = new THREE.Group(); const m = mesh(new THREE.BoxGeometry(2.7, 1.5, 2.7), COL[i % 7], g, 0, -0.75, 0); mesh(new THREE.BoxGeometry(2.2, 0.1, 2.2), 0xffffff, g, 0, 0.02, 0); g.visible = false; s.add(g); return { g, m, t: -9 }; });
  const malo = new THREE.Group(); const trozos = []; for (let i = 0; i < 8; i++) { const m = mesh(new THREE.BoxGeometry(1.3, 0.7, 1.3), 0x9ca3af, malo, (i & 1 ? 0.68 : -0.68), (i & 2 ? -0.4 : -1.1), (i & 4 ? 0.68 : -0.68)); trozos.push([m, m.position.clone()]); } malo.visible = false; s.add(malo); const spl = makeSplash(s);
  const e = { scene: s, st, k: 0, salto: null, luz: -1, inicio(x) { if (x !== e.st) { /* otra estación del mismo tipo: se rearma */ delete ESC[e.clave]; } e.k = 0; e.luz = -1; e.salto = null; bl.forEach((b) => { b.g.visible = false; }); malo.visible = false; traerPj(e, -2.2, 0.22, 1.5, Math.PI / 2, 0.95); },
    bien() { const i = e.k; const p = pos(i); bl[i].g.visible = true; bl[i].t = S.t; bl[i].g.userData.p = p; const de = e.yo.position.clone(); e.salto = { t0: S.t + 0.55, de, a: new THREE.Vector3(p[0], p[1] + 0.07, p[2]) }; e.k++; },
    mal() { const p = pos(e.k); malo.position.set(...p); malo.visible = true; e.tm = S.t; trozos.forEach(([m, q]) => { m.position.copy(q); m.rotation.set(0, 0, 0); }); }, final() { e.luz = S.t; const de = e.yo.position.clone(); e.salto = { t0: S.t + 0.3, de, a: new THREE.Vector3(fin[0] + 0.6, fin[1] + 0.22, fin[2] + 0.4) }; },
    camara() { lente3D(54, 42); const q = e.yo ? e.yo.position : { x: 0, y: 0, z: 0 }, y = e.salto ? e.salto.a.y : q.y; return [[q.x - 5.6, y + 5.0, q.z + 9.2], [q.x + 2.2, y + 0.9, q.z - 3]]; },
    update(dt) { const t = S.t; olas(mar, t); bl.forEach((b, i) => { if (!b.g.visible) return; const d = t - b.t, p = b.g.userData.p; b.g.position.set(p[0], p[1] + (d < 0.45 ? 5 * (1 - (d / 0.45) ** 2) : 0.18 * Math.exp(-(d - 0.45) * 6) * Math.sin((d - 0.45) * 18)), p[2]); b.m.material.emissive = b.m.material.emissive || new THREE.Color(); const on = e.luz > 0 ? clamp((t - e.luz) / 0.35 - i, 0, 1) : 0; b.m.material.emissive.setRGB(0.5 * on, 0.4 * on, 0.1 * on); });
      if (malo.visible) { const d = t - e.tm; trozos.forEach(([m, q], i) => { if (d < 0.5) m.position.set(q.x + 0.06 * Math.sin(d * 60 + i), q.y, q.z); else { const f = d - 0.5 - i * 0.03; if (f > 0) { m.position.set(q.x * (1 + f * 1.4), q.y - 9 * f * f, q.z * (1 + f * 1.4)); m.rotation.set(f * 4, f * 3, 0); } } }); if (d > 1.25 && !e.sp) { e.sp = 1; spl.userData.t0 = t; spl.position.set(malo.position.x, -4.8, malo.position.z); sfx.splash(); } if (d > 1.8) { malo.visible = false; e.sp = 0; } } updSplash(spl, t);
      const c = e.yo; if (c) { const J = e.salto; if (J && t >= J.t0) { const u = clamp((t - J.t0) / 0.6, 0, 1); c.position.lerpVectors(J.de, J.a, ss(0, 1, u)); c.position.y += 7 * u * (1 - u); poseFlail(c, t * 0.5); if (u >= 1) { e.salto = null; e.base = J.a.y; sfx.pop(e.k); } } else if (!J) { const b = e.base == null ? 0.22 : e.base; c.position.y = b + (e.luz > 0 ? poseCheer(c, t) : poseIdle(c, t)); } c.rotation.y = lerp(c.rotation.y, e.luz > 0 ? -0.5 : 1.0, 1 - Math.exp(-4 * dt)); }
      const [p, l] = e.camara(); smoothCam(p, l, dt, 2.6); } };
  return e; }
function startCadena(st) {
  const E = (st.eslabones || []).filter((x) => x && x.ok); const body = retoAbrir(st, E.length, 'cadena:' + st.id, escCadena); if (ESC3D) { ESC3D.base = 0.22; } let k = 0; const tira = [st.inicio || ''].filter(Boolean);
  function draw() { body.innerHTML = ''; const c = el('div', 'cad'); tira.slice(-3).forEach((x, i) => c.append(el('span', i === 0 && tira.length === 1 ? 'f' : '', x))); body.append(c); $('miniInst').hidden = k > 0; $('miniProg').textContent = `Bloque ${Math.min(k + 1, E.length)} de ${E.length}`; miniBar(k / E.length);
    if (k >= E.length) { if (ESC3D) ESC3D.final(); sfx.ok(); body.innerHTML = ''; body.append(el('div', 'encq', st.final || '¡Así se conecta todo!')); const l = el('div', 'cad'); tira.forEach((x) => l.append(el('span', 'f', x))); body.append(l); const b = btn('Ver resultado ›', 'big encgo'); b.onclick = () => miniFin(st, `${MINI.aciertos} de ${E.length} bloques a la primera`); body.append(b); MINI.key = null; return; }
    const x = E[k]; preguntaIntentos(body, { q: x.q || '¿Qué pasó por eso?', opts: shuffle([x.ok, ...(x.bad || [])]), ok: x.ok, ex: x.ex, pista: x.pista, tipo: 'cadena', st, item: 'b' + (k + 1), boton: k < E.length - 1 ? 'Siguiente bloque ›' : 'Terminar la pista ›', onOk: () => { if (ESC3D) ESC3D.bien(); tira.push(x.corto || x.ok); }, onMal: () => { if (ESC3D) ESC3D.mal(); }, sigue: () => { k++; draw(); } }); }
  draw();
}

// ---------- 3. la balsa: solo navega derecha si lleva las dos miradas ----------
function escBalsa() { const L = LUGARES.santamarta; const s = escBase(L, 38, 120); const mar = marEn(s, L, 0); sierra(s, L, -78, 34); const orilla = (sx, id, size, ry) => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(9.5, 10.6, 2.2, 18), new THREE.MeshLambertMaterial({ color: L.suelo[1], flatShading: true })); m.position.y = -0.75; g.add(m); const a = new THREE.Mesh(new THREE.CylinderGeometry(10.4, 11.4, 1.2, 18), new THREE.MeshLambertMaterial({ color: L.suelo[0], flatShading: true })); a.position.y = -0.55; g.add(a); g.position.set(sx * 13.5, 0, -19); s.add(g); ponerModelo(id, g, 14, [sx * 0.5, id === 'plaza' ? -0.12 : 0.3, -1.5], ry); const mt = sx > 0 ? [0x2e6fbf, 0xf2c230, 0xb3262e] : [0xb3262e, 0xf2c230, 0xb3262e]; const f = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.09, 0.11, 6, 8), 0x5a3d24, f, 0, 3, 0); void mt; f.position.set(-sx * 6.4, 0.3, 6.2); g.add(f); const bn = new THREE.Group(); if (sx < 0) { mesh(new THREE.BoxGeometry(2.4, 0.4, 0.05), 0xb3262e, bn, 0, 0.6, 0); mesh(new THREE.BoxGeometry(2.4, 0.8, 0.05), 0xf2c230, bn, 0, 0, 0); mesh(new THREE.BoxGeometry(2.4, 0.4, 0.05), 0xb3262e, bn, 0, -0.6, 0); } else { mesh(new THREE.BoxGeometry(2.4, 0.8, 0.05), 0xf2c230, bn, 0, 0.4, 0); mesh(new THREE.BoxGeometry(2.4, 0.4, 0.05), 0x2451a6, bn, 0, -0.2, 0); mesh(new THREE.BoxGeometry(2.4, 0.4, 0.05), 0xb3262e, bn, 0, -0.6, 0); } bn.position.set(1.28, 5.1, 0); f.add(bn); return { g, bn }; };
  const A = orilla(-1, 'quinta', 14, 0.45), B = orilla(1, 'plaza', 14, -0.4); const rnd = azar(12); const pa = []; for (let i = 0; i < 34; i++) { const sx = i % 2 ? 1 : -1, a = rnd() * 6.28, q = 7.6 + rnd() * 1.8; if (Math.sin(a) > 0.55) continue; pa.push([sx * 13.5 + Math.cos(a) * q, 0.3, -19 + Math.sin(a) * q, 0.7 + rnd() * 0.5, a, 0.95]); } sembrar(s, 'palma', pa);
  const R = new THREE.Group(); for (let i = 0; i < 9; i++) { const m = mesh(new THREE.CylinderGeometry(0.34, 0.34, 7.4, 10), i % 2 ? 0xb98a52 : 0xa1763f, R, 0, 0.1, -2.4 + i * 0.6); m.rotation.z = Math.PI / 2; } for (const x of [-2.6, 2.6]) mesh(new THREE.BoxGeometry(0.3, 0.2, 5.4), 0x6b4a26, R, x, 0.5, 0); mesh(new THREE.CylinderGeometry(0.12, 0.15, 6.2, 10), 0x5a3d24, R, 0, 3.4, -0.6); const vela = mesh(new THREE.PlaneGeometry(4.4, 3.6, 10, 8), 0xf5ead0, R, 0, 4.3, -0.4); vela.material = new THREE.MeshLambertMaterial({ color: 0xf5ead0, side: THREE.DoubleSide }); s.add(R);
  const cajas = []; const e = { scene: s, v: 0, vm: 0, ang: 0, cruza: -1, inicio() { cajas.splice(0).forEach((c) => R.remove(c.g)); e.v = e.vm = e.ang = 0; e.cruza = -1; e.peso = [0, 0]; R.position.set(0, 0.1, 0); if (e.yo) R.remove(e.yo); traerPj(e, 0, 0.6, 1.5, 0, 0.92); R.add(e.yo); },
    caja(l) { const g = new THREE.Group(); const c = l === 0 ? 0xb3262e : l === 1 ? 0x2451a6 : 0x8a5a2f; mesh(new THREE.BoxGeometry(0.95, 0.85, 0.95), c, g, 0, 0.42, 0); mesh(new THREE.BoxGeometry(1.0, 0.14, 1.0), 0xf5ead0, g, 0, 0.45, 0); const lado = l === 0 ? -1 : l === 1 ? 1 : 0; const n = cajas.filter((k) => k.l === l).length; g.position.set(lado * (2.5 - (n % 2) * 1.05), 0.45 + Math.floor(n / 4) * 0.86, -1.9 + (Math.floor(n / 2) % 2) * 1.1); if (!lado) g.position.set(-0.6 + n * 1.2, 0.45, -2.1); R.add(g); cajas.push({ g, l, t: S.t, y: g.position.y }); if (l < 2) e.peso[l]++; },
    vela(x) { e.vm = x; }, cruzar() { e.cruza = S.t; }, camara() { lente3D(56, 42); const x = R.position.x; return vert() ? [[x * 0.8, 8.4, 19], [x, 1.6, -3]] : [[x * 0.8, 6.6, 15.5], [x, 2.0, -3]]; },
    update(dt) { const t = S.t; olas(mar, t); const incl = clamp((e.peso[0] - e.peso[1]) * 0.075, -0.26, 0.26); e.ang = lerp(e.ang, incl, 1 - Math.exp(-3 * dt)); R.rotation.z = e.ang + 0.02 * Math.sin(t * 1.3); R.rotation.x = 0.02 * Math.cos(t); e.v = lerp(e.v, e.vm, 1 - Math.exp(-3 * dt)); vela.scale.y = Math.max(0.05, e.v); vela.position.y = 6.1 - 1.8 * e.v; { const p = vela.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, 0.7 * e.v * Math.cos(p.getX(i) / 2.2 * 1.4) * (1 + 0.15 * Math.sin(t * 3 + p.getY(i)))); p.needsUpdate = true; vela.geometry.computeVertexNormals(); }
      if (e.cruza > 0) { const u = ss(0, 4.2, t - e.cruza); R.position.x = lerp(0, 5.5, u); R.position.z = lerp(0, -4, u); } cajas.forEach((c) => { const d = t - c.t; c.g.position.y = c.y + (d < 0.4 ? 4 * (1 - (d / 0.4) ** 2) : 0); }); if (e.yo) e.yo.position.y = 0.55 + (e.cruza > 0 ? poseCheer(e.yo, t) : poseIdle(e.yo, t)); [A, B].forEach((o) => { o.bn.rotation.y = 0.25 * Math.sin(t * 1.7); }); const [p, l] = e.camara(); smoothCam(p, l, dt, 2.4); } };
  return e; }
function startBalsa(st) {
  const O = st.orillas || ['Del lado del rey', 'Del lado de la república']; const C = shuffle((st.cajas || []).filter((c) => c && c.t)); const P = (st.pruebas || []).filter((p) => p && p.q); const F = st.frases || []; const body = retoAbrir(st, C.length + P.length, 'balsa', escBalsa); let k = 0; const cuenta = [0, 0]; const NOM = [O[0], O[1], 'Las dos orillas'];
  function carga() { body.innerHTML = ''; if (k >= C.length) { k = 0; return prueba(); } $('miniInst').hidden = k > 0; $('miniProg').textContent = `Razón ${k + 1} de ${C.length}`; miniBar(k / (C.length + P.length + 2)); const x = C[k]; const t0 = Date.now(); body.append(el('div', 'hint', st.pregunta || '¿Quién pudo dar esta razón?'), el('div', 'encq', '«' + x.t + '»')); const r = el('div', 'tres'); const res = el('div'); body.append(r, res); let fin = false;
    const bs = NOM.map((n, i) => { const b = el('button', '', n); b.type = 'button'; b.style.setProperty('--c', ['#F3B0A8', '#A9C6F5', '#EBD5A8'][i]); b.onclick = () => { if (fin) return; fin = true; const ok = i === +x.l; const g = ok ? miniBien(PTS.item * 2) : 0; if (!ok) miniMal(); bs.forEach((y, j) => { y.disabled = true; if (j === +x.l) y.classList.add('good'); }); if (!ok) b.classList.add('badopt'); if (+x.l < 2) cuenta[+x.l]++; if (ESC3D) ESC3D.caja(+x.l);
      reg.add('balsa', { estacion: st.id, item: 'c' + (k + 1), pregunta: x.t, respuesta: n, correcta: NOM[+x.l], acierto: ok ? 1 : 0, puntos: g, segundos: +((Date.now() - t0) / 1000).toFixed(1) }); res.append(fb(ok, ok ? `¡Bien! +${g}` : `Esa razón va en «${NOM[+x.l]}».`, x.ex || '')); const nx = btn(k < C.length - 1 ? 'Siguiente razón ›' : 'Levantar la vela ›'); nx.onclick = () => { sfx.tap(); k++; carga(); }; res.append(nx); }; r.append(b); return b; }); MINI.key = (e) => { const n = parseInt(e.key, 10); if (n >= 1 && n <= 3 && !fin) bs[n - 1].click(); }; }
  function prueba() { body.innerHTML = ''; if (k >= P.length) { k = 0; return frase(); } $('miniInst').hidden = true; $('miniProg').textContent = `Vela ${k + 1} de ${P.length}`; miniBar((C.length + k) / (C.length + P.length + 2)); const x = P[k]; body.append(el('div', 'hint', x.lado != null ? `Prueba para la mirada: ${NOM[x.lado]}` : 'Busca la prueba')); preguntaIntentos(body, { q: x.q, opts: shuffle([x.ok, ...(x.bad || [])]), ok: x.ok, ex: x.ex, pista: x.pista, tipo: 'balsa', st, item: 'p' + (k + 1), det: 'prueba', onOk: () => { if (ESC3D) ESC3D.vela((k + 1) / P.length); }, sigue: () => { k++; prueba(); } }); }
  function frase() { body.innerHTML = ''; if (k === 0 && ESC3D) ESC3D.cruzar(); if (k >= F.length) return miniFin(st, '¡Cruzaste con las dos miradas!'); $('miniProg').textContent = `Tu frase ${k + 1} de ${F.length}`; miniBar((C.length + P.length + k) / (C.length + P.length + 2)); escribir(body, { q: F[k].q, inicio: F[k].inicio, st, item: 'frase' + (k + 1), filas: 2, sigue: () => { k++; frase(); } }); }
  carga();
}

// ---------- 4. antes y después: la misma plaza, dos épocas ----------
function escLente() { const L1 = LUGARES.cabildo, L2 = LUGARES.villa; const mk = (L, reyes) => { const s = escBase(L, 46, 130); const pl = new THREE.Mesh(new THREE.CircleGeometry(70, 30).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: L.suelo[1] })); pl.position.y = -0.04; pl.receiveShadow = true; s.add(pl); sierra(s, L, -60, 22); const g = new THREE.Group(); s.add(g); ponerModelo('plaza', g, 42, [0, -1.43, -11], 0).then((m) => { if (m && reyes) m.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.color.set('#ffdca8'); } }); });
      const f = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.08, 0.1, 5.6, 8), 0x5a3d24, f, 0, 2.8, 0); const b = new THREE.Group(); (reyes ? [[0xb3262e, 0.5, 0.65], [0xf2c230, 0.8, 0], [0xb3262e, 0.5, -0.65]] : [[0xf2c230, 0.85, 0.43], [0x2451a6, 0.45, -0.22], [0xb3262e, 0.45, -0.67]]).forEach(([c, h, y]) => mesh(new THREE.BoxGeometry(2.5, h, 0.05), c, b, 0, y, 0)); b.position.set(1.32, 4.7, 0); f.add(b); f.position.set(-1.5, 0, -1.5); s.add(f); return { s, b }; };
  const A = mk(L1, true), B = mk(L2, false); const caras = [['esclavizado', [-3.1, 3.4]], ['indigena', [0, 4.2]], ['artesana', [3.1, 3.4]], ['criollo', [5.8, 2.2]], ['miliciano', [-5.8, 2.2]]]; const PJS = {}; [A, B].forEach((X) => { X.p = caras.map(([k, [x, z]], i) => { const c = makeChar(PJ_LENTE[k], X.s); c.scale.setScalar(0.82); c.position.set(x, 0, z); c.rotation.y = -x * 0.05; PJS[k] = i; return c; }); });
  const barra = 0.5; const e = { scene: A.s, x: 0.5, xm: 0.5, foco: null, inicio() { e.xm = 0.5; e.foco = null; $('mini').insertAdjacentHTML('beforeend', ''); }, mirar(k) { e.foco = PJS[k] != null ? caras[PJS[k]][1] : null; }, fijar(v) { e.xm = v; },
    camara() { lente3D(56, 42); const f = e.foco; return vert() ? [[f ? f[0] * 0.75 : 0, 5.6, f ? 17.5 : 21], [f ? f[0] * 0.8 : 0, 2.3, -2]] : [[f ? f[0] * 0.75 : 0, 4.8, f ? 15.5 : 19], [f ? f[0] * 0.8 : 0, 2.3, -2]]; },
    update(dt) { const t = S.t; [A, B].forEach((X) => { X.b.rotation.y = 0.22 * Math.sin(t * 1.6); X.p.forEach((c, i) => { const f = e.foco && caras[i][1] === e.foco; c.position.y = f ? poseWave(c, t + i) : poseIdle(c, t + i * 1.7); }); }); e.x = lerp(e.x, e.xm, 1 - Math.exp(-8 * dt)); const [p, l] = e.camara(); smoothCam(p, l, dt, 2.4); },
    render() { if (!renderer.setScissorTest) { renderer.render(B.s, cam); return; } const w = window.innerWidth, h = window.innerHeight; let lim = w * e.x; if (!vert()) { const lb = $('miniSheet').getBoundingClientRect(); lim = lb.left * e.x; } renderer.setScissorTest(true); renderer.setScissor(0, 0, lim, h); renderer.render(A.s, cam); renderer.setScissor(lim, 0, w - lim, h); renderer.render(B.s, cam); renderer.setScissorTest(false); const bl = $('lenteBarra'); if (bl) bl.style.left = lim + 'px'; } };
  void barra; return e; }
const PJ_LENTE = { esclavizado: { skin: 0x5b3a22, hair: 0x15100d, shirt: 0xf1ead8, pants: 0x8a7a5c, hat: 'none' }, indigena: { skin: 0xa8703f, hair: 0x15100d, shirt: 0xf5efe0, pants: 0xf0e6cf, hat: 'none', acc2: 'mochila' }, artesana: { skin: 0xc68a56, hair: 0x2b1b10, shirt: 0xe8d9b0, pants: 0x7c2d12, hat: 'scarf', hatColor: 0xd9a441, prenda: 'pollera', prendaColor: 0x3f6f8f }, criollo: { skin: 0xe8b98a, hair: 0x3a2618, shirt: 0x3b4a6b, pants: 0x2b2b33, hat: 'top' }, miliciano: { skin: 0x7a4c2a, hair: 0x15100d, shirt: 0x2f5a8f, pants: 0xf1ead8, hat: 'fieltro' } };
let lenteDrag = false; canvas.addEventListener('pointerdown', () => { lenteDrag = S.mode === 'mini' && ESC3D && ESC3D.fijar; }); window.addEventListener('pointermove', (e) => { if (!lenteDrag || !ESC3D || !ESC3D.fijar) return; const w = vert() ? window.innerWidth : $('miniSheet').getBoundingClientRect().left; ESC3D.fijar(clamp(e.clientX / w, 0.04, 0.96)); }); window.addEventListener('pointerup', () => { lenteDrag = false; });
function startLente(st) {
  const X = (st.elementos || []).filter((x) => x && x.t); const OP = ['Cambió', 'Siguió igual', 'Cambió solo para algunos']; const body = retoAbrir(st, X.length, 'lente', escLente); let k = 0; const viejo = $('lenteUI'); if (viejo) viejo.remove(); if (ESC3D) { const u = el('div'); u.id = 'lenteUI'; u.innerHTML = '<div class="dosmarcas"><span></span><span></span></div><div id="lenteBarra"><i>⇆</i></div>'; const m = u.querySelectorAll('.dosmarcas span'); m[0].textContent = (st.epocas || ['Antes', 'Después'])[0]; m[1].textContent = (st.epocas || ['Antes', 'Después'])[1]; $('mini').append(u); }
  function draw() { body.innerHTML = ''; if (k >= X.length) return miniFin(st); $('miniInst').hidden = k > 0; $('miniProg').textContent = `Pista ${k + 1} de ${X.length}`; miniBar(k / X.length); const x = X[k]; if (ESC3D) ESC3D.mirar(x.quien_ve); const t0 = Date.now(); body.append(el('div', 'encq', x.t)); const ab = el('div', 'ayer'); const e0 = st.epocas || ['ANTES', 'DESPUÉS']; [x.antes, x.despues].forEach((t, i) => { const d = el('div'); d.append(el('b', '', e0[i]), document.createTextNode(t)); ab.append(d); }); body.append(ab); const r = el('div', 'tres'); const res = el('div'); body.append(r, res); let fin = false;
    const nx = () => { const b = btn(k < X.length - 1 ? 'Siguiente pista ›' : 'Ver resultado ›'); b.onclick = () => { sfx.tap(); k++; draw(); }; res.append(b); };
    const bs = OP.map((n, i) => { const b = el('button', '', n); b.type = 'button'; b.style.setProperty('--c', ['#BFE3C6', '#E4E0D5', '#F6D79A'][i]); b.onclick = () => { if (fin) return; fin = true; const ok = i === +x.r; const g = ok ? miniBien(PTS.item * 3) : 0; if (!ok) miniMal(); bs.forEach((y, j) => { y.disabled = true; if (j === +x.r) y.classList.add('good'); }); if (!ok) b.classList.add('badopt'); reg.add('lente', { estacion: st.id, item: 'e' + (k + 1), pregunta: x.t, respuesta: n, correcta: OP[+x.r], acierto: ok ? 1 : 0, puntos: g, segundos: +((Date.now() - t0) / 1000).toFixed(1) }); res.append(fb(ok, ok ? `¡Buen ojo! +${g}` : `Fíjate otra vez: ${OP[+x.r].toLowerCase()}.`, x.ex || ''));
      if (x.para) { r.hidden = true; const b2 = btn('¿Para quién? ›'); b2.onclick = () => { sfx.tap(); body.innerHTML = ''; preguntaIntentos(body, { q: x.para.q, opts: shuffle([x.para.ok, ...(x.para.bad || [])]), ok: x.para.ok, ex: x.para.ex, pista: x.para.pista, tipo: 'lente', st, item: 'e' + (k + 1) + 'q', det: 'para quién', sigue: () => { MINI.aciertos = Math.min(MINI.aciertos, k + 1); k++; draw(); } }); }; res.append(b2); } else nx(); }; r.append(b); return b; }); MINI.key = (e) => { const n = parseInt(e.key, 10); if (n >= 1 && n <= 3 && !fin) bs[n - 1].click(); }; }
  draw();
}

// ---------- 5. cabildo individual: cuatro personas, tus pruebas ----------
function escCabildo(st) { const L = LUGARES.cabildo; const s = escBase(L, 44, 130); const pl = new THREE.Mesh(new THREE.CircleGeometry(70, 30).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: L.suelo[1] })); pl.position.y = -0.04; pl.receiveShadow = true; s.add(pl); sierra(s, L, -64, 34); ponerModelo('plaza', s, 42, [0, -1.43, -14], 0); const N = (st.rondas || []).slice(0, 4); const pos = [[-4.2, 1.2], [-1.5, -0.2], [1.5, -0.2], [4.2, 1.2]]; const ps = N.map((r, i) => { const c = makeChar(PJ_CAB[r.pj] || PJ_CAB.cabildante, s); c.position.set(pos[i][0], 0, pos[i][1]); c.rotation.y = -pos[i][0] * 0.12; return c; }); const al = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.25, 28).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xFFC83D })); al.position.y = 0.06; s.add(al);
  const e = { scene: s, k: 0, si: {}, inicio() { e.k = 0; e.si = {}; traerPj(e, 0, 0, 5.0, Math.PI, 0.92); }, habla(k) { e.k = k; }, convence(k) { e.si[k] = S.t; }, camara() { lente3D(54, 40); const x = ps[e.k] ? ps[e.k].position.x : 0; return vert() ? [[x * 0.3, 5.4, 13.5], [x * 0.55, 1.5, 0]] : [[x * 0.3, 4.6, 14], [x * 0.4, 1.5, 0]]; },
    update(dt) { const t = S.t; ps.forEach((c, i) => { const b = e.si[i] && t - e.si[i] < 2.4 ? poseCheer(c, t) : i === e.k && !e.si[i] ? poseWave(c, t) : poseIdle(c, t + i); c.position.y = b; }); const a = ps[e.k]; if (e.yo) e.yo.position.x = lerp(e.yo.position.x, e.k < 2 ? 2.7 : -2.7, 1 - Math.exp(-3 * dt)); if (a) al.position.set(a.position.x, 0.06, a.position.z); al.scale.setScalar(1 + 0.06 * Math.sin(t * 4)); if (e.yo) { e.yo.position.y = poseIdle(e.yo, t); const d = a ? Math.atan2(a.position.x - e.yo.position.x, a.position.z - e.yo.position.z) : Math.PI; e.yo.rotation.y = lerp(e.yo.rotation.y, d < 0 ? d + 6.283 : d, 1 - Math.exp(-4 * dt)); } const [p, l] = e.camara(); smoothCam(p, l, dt, 2.2); } };
  return e; }
const PJ_CAB = { cabildante: { skin: 0xe8b98a, hair: 0x3a2618, shirt: 0x5a1f2b, pants: 0x2b2b33, hat: 'top' }, miliciano: { skin: 0x7a4c2a, hair: 0x15100d, shirt: 0x2f5a8f, pants: 0xf1ead8, hat: 'fieltro' }, indigena: { skin: 0xa8703f, hair: 0x15100d, shirt: 0xf5efe0, pants: 0xf0e6cf, hat: 'none', acc2: 'mochila' }, esclavizada: { skin: 0x5b3a22, hair: 0x15100d, shirt: 0xf1ead8, pants: 0x7c4a21, hat: 'scarf', hatColor: 0xd9a441, prenda: 'pollera', prendaColor: 0xc98a3a } };
const pruebaPorId = (id) => PRUEBAS.find((p) => p.id === id);
function filaPrueba(p, tag = 'button') { const b = el(tag, 'prow'); if (tag === 'button') b.type = 'button'; const d = el('div'); d.append(el('b', '', p.t), document.createTextNode(p.d || '')); b.append(icoPrueba(p), d); return b; }
function startCabildo(st) {
  const R = (st.rondas || []).filter((r) => r && r.ok && pruebaPorId(r.ok)); const body = retoAbrir(st, R.length, 'cabildo:' + st.id, escCabildo); let k = 0;
  function draw() { body.innerHTML = ''; if (k >= R.length) { return miniFin(st, MINI.aciertos === R.length ? '¡El cabildo te escuchó!' : 'El cabildo oyó todas las voces'); } $('miniInst').hidden = k > 0; $('miniProg').textContent = `Persona ${k + 1} de ${R.length}`; miniBar(k / R.length); const r = R[k]; if (ESC3D) ESC3D.habla(k); let n = 0; const t0 = Date.now(); body.append(el('div', 'nquien', r.nombre), el('div', 'ntxt', r.dice), speakBtn(() => r.dice), el('div', 'hint', r.pide || '¿Qué prueba de tu morral le respondes?')); const res = el('div'); const ops = shuffle([r.ok, ...(r.bad || [])].map(pruebaPorId).filter(Boolean)); const bs = ops.map((p) => { const b = filaPrueba(p); b.onclick = () => { if (b.disabled) return; const ok = p.id === r.ok; n++; const g = ok ? PORINT()[Math.min(2, n - 1)] : 0; res.innerHTML = ''; reg.add('cabildo', { estacion: st.id, item: 'r' + (k + 1), pregunta: `${r.nombre}: ${r.dice}`, respuesta: p.t, correcta: pruebaPorId(r.ok).t, acierto: ok ? 1 : 0, puntos: g, detalle: `intento ${n}`, segundos: +((Date.now() - t0) / 1000).toFixed(1) });
      if (ok) { if (n === 1) MINI.aciertos++; miniSum(g); sfx.ok(); if (ESC3D) ESC3D.convence(k); bs.forEach((x) => { x.disabled = true; if (x !== b) x.hidden = true; }); b.classList.add('good'); res.append(fb(true, `Esa prueba responde. +${g}`, r.ex || '')); const nx = btn(k < R.length - 1 ? 'Escuchar a la siguiente persona ›' : 'Cerrar el cabildo ›'); nx.onclick = () => { sfx.tap(); k++; draw(); }; res.append(nx); }
      else { sfx.bad(); b.disabled = true; b.classList.add('badopt', 'dim'); res.append(fb(false, 'Esa prueba no responde a lo que dijo.', r.pista || '')); } }; return b; }); body.append(...bs, res); $('miniSheet').scrollTop = 0; MINI.key = (e) => { const q = parseInt(e.key, 10); if (q >= 1 && q <= bs.length) bs[q - 1].click(); }; }
  draw();
}

// ---------- 6. vitrina: tres pruebas y la gran pregunta ----------
function escVitrina() { const L = LUGARES.cabildo; const s = new THREE.Scene(); s.background = new THREE.Color(0x2b1b22); s.fog = new THREE.Fog(0x2b1b22, 22, 50); s.add(new THREE.HemisphereLight(0xffe9c7, 0x2a1a10, 1.3)); const d = new THREE.DirectionalLight(0xfff1d6, 1.4); d.position.set(4, 9, 8); s.add(d); const fl = mesh(new THREE.PlaneGeometry(60, 40), 0x8b5e34, s, 0, 0, 0); fl.rotation.x = -Math.PI / 2; mesh(new THREE.BoxGeometry(60, 14, 0.4), 0x7a1f2b, s, 0, 7, -5); mesh(new THREE.BoxGeometry(60, 0.25, 0.5), 0xc9a227, s, 0, 1.4, -4.8); void L; const ped = [-3.3, 0, 3.3].map((x, i) => { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(1.15, 1.25, 1.5 + (i === 1 ? 0.5 : 0), 26), 0xf3ebdd, g, 0, 0.75 + (i === 1 ? 0.25 : 0), 0); mesh(new THREE.CylinderGeometry(1.26, 1.26, 0.14, 26), 0xc9a227, g, 0, 1.42 + (i === 1 ? 0.5 : 0), 0); g.position.set(x, 0, -0.6); s.add(g); const c = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.9), new THREE.MeshBasicMaterial({ transparent: true, side: THREE.DoubleSide })); c.position.set(x, 2.75 + (i === 1 ? 0.5 : 0), -0.6); c.visible = false; s.add(c); return c; });
  const e = { scene: s, inicio() { ped.forEach((c) => { c.visible = false; }); traerPj(e, -5.8, 0, 1.2, 0.5, 0.95); if (vert()) e.yo.position.x = -2.1, e.yo.position.z = 3; }, poner(l) { ped.forEach((c, i) => { c.visible = !!l[i]; if (l[i]) { const img = new Image(); img.onload = () => { const [cv, g] = cv2d(256, 256); if (!g) return; g.fillStyle = '#fbf4e4'; g.beginPath(); g.arc(128, 128, 122, 0, 6.3); g.fill(); g.lineWidth = 10; g.strokeStyle = '#c9a227'; g.stroke(); g.drawImage(img, 44, 44, 168, 168); c.material.map = texOf(cv); c.material.needsUpdate = true; }; img.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(svgPrueba(l[i]).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ')); } }); }, camara() { lente3D(56, 40); return vert() ? [[0, 4.4, 13.5], [0, 2.2, -1]] : [[0, 3.6, 11.5], [0, 2.2, -1]]; }, update(dt) { const t = S.t; ped.forEach((c, i) => { c.rotation.y = 0.35 * Math.sin(t * 0.9 + i); }); if (e.yo) e.yo.position.y = poseIdle(e.yo, t); const [p, l] = e.camara(); smoothCam(p, l, dt, 2.4); } }; return e; }
function startVitrina(st) {
  const mias = PRUEBAS.filter((p) => tienePrueba(p)); const max = Math.min(3, mias.length); const body = retoAbrir(st, 1, 'vitrina', escVitrina); const sel = [];
  function elige() { body.innerHTML = ''; $('miniProg').textContent = 'Paso 1 de 2 · Escoge las pruebas'; miniBar(0.1); body.append(el('div', 'encq', st.elige || `Escoge las ${max} pruebas que mejor responden la gran pregunta.`)); const go = btn(`Poner en la vitrina (0 de ${max})`, 'big encgo'); go.disabled = true; mias.forEach((p) => { const b = filaPrueba(p); b.onclick = () => { const i = sel.indexOf(p); if (i >= 0) sel.splice(i, 1); else if (sel.length < max) sel.push(p); else { toast('Quita una para cambiarla', '#1D4ED8', 1200); return; } b.classList.toggle('sel', sel.includes(p)); sfx.tap(); if (ESC3D) ESC3D.poner(sel); go.disabled = sel.length < max; go.textContent = `Poner en la vitrina (${sel.length} de ${max})`; }; body.append(b); }); const pie = el('div', 'pie'); pie.append(go); body.append(pie); go.onclick = () => { sfx.ok(); sel.forEach((p, i) => reg.add('vitrina', { estacion: st.id, item: 'v' + (i + 1), respuesta: p.t, detalle: p.id })); escribe(); }; }
  function escribe() { body.innerHTML = ''; $('miniProg').textContent = 'Paso 2 de 2 · Tu respuesta'; miniBar(0.6); const c = el('div', 'cad'); sel.forEach((p) => c.append(el('span', 'f', p.t))); const t = escribir(body, { q: CFG.granPregunta || st.pregunta, inicio: st.inicio, st, item: 'respuesta', filas: 4, boton: 'Guardar mi vitrina ›', sigue: (v) => { PROG.vitrina = { p: sel.map((x) => x.id), t: v }; guardarProg(); MINI.aciertos = 1; miniSum(PTS.acierto); miniFin(st, '¡Tu vitrina está lista!'); } }); body.insertBefore(c, t); }
  if (!max) { terminarEstacion(st, { puntos: PTS.minijuego, estrellas: 2, segundos: 0, msg: 'Todavía no tienes pruebas' }); return; } elige();
}

// ================== morral de pruebas y práctica libre ==================
const ICOS = { carta: '<path d="M5 6h22v20H5z" fill="#fff" stroke="#111536" stroke-width="2"/><path d="M9 12h14M9 16h14M9 20h8" stroke="#7a5a34" stroke-width="2"/><circle cx="22" cy="22" r="3.2" fill="#b91c1c" stroke="#111536" stroke-width="1.5"/>', ley: '<path d="M9 4h14c3 0 3 5 0 5v15c0 4-5 4-5 0H6c0 4 3 4 5 4h9" fill="#fff" stroke="#111536" stroke-width="2" stroke-linejoin="round"/><path d="M12 12h8M12 16h8M12 20h5" stroke="#7a5a34" stroke-width="2"/>', voz: '<path d="M4 6h24v15H15l-6 6v-6H4z" fill="#fff" stroke="#111536" stroke-width="2" stroke-linejoin="round"/><path d="M9 11h14M9 16h9" stroke="#2F6BFF" stroke-width="2.4"/>', mapa: '<path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3z" fill="#DCEFD8" stroke="#111536" stroke-width="2" stroke-linejoin="round"/><path d="M12 5v19M20 8v19" stroke="#111536" stroke-width="1.4"/><path d="M8 18l5-5 5 4 5-6" stroke="#b91c1c" stroke-width="2.2" fill="none"/>', batalla: '<path d="M7 26L24 6M25 26L8 6" stroke="#6B4F2A" stroke-width="3" stroke-linecap="round"/><path d="M24 6l3-3-1 5zM8 6L5 3l1 5z" fill="#cbd5e1" stroke="#111536" stroke-width="1.4"/><path d="M10 14h12v7l-6 5-6-5z" fill="#FFC83D" stroke="#111536" stroke-width="2"/>', gente: '<circle cx="11" cy="11" r="4.4" fill="#a8703f" stroke="#111536" stroke-width="2"/><circle cx="21" cy="11" r="4.4" fill="#5b3a22" stroke="#111536" stroke-width="2"/><path d="M3 27c0-7 4-10 8-10s7 3 7 10zM15 27c0-7 3-10 6-10s8 3 8 10z" fill="#fff" stroke="#111536" stroke-width="2"/>' };
const svgPrueba = (p) => `<svg viewBox="0 0 32 32" width="40" height="40" aria-hidden="true">${ICOS[p.ico] || ICOS.carta}</svg>`;
function icoPrueba(p) { const s = el('span'); s.style.flex = '0 0 auto'; s.style.lineHeight = 0; s.innerHTML = svgPrueba(p); return s; }
const tienePrueba = (p) => !!(PROG && PROG.done[p.est]);
function pintarMorralBtn() { const b = $('rMorral'); const n = PRUEBAS.filter(tienePrueba).length; b.hidden = !PRUEBAS.length || !n || bloqueoMedicion(); b.innerHTML = '<svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true"><path d="M7 12h18l2 15H5z" fill="#C08A4E" stroke="#111536" stroke-width="2.4" stroke-linejoin="round"/><path d="M11 12c0-9 10-9 10 0" fill="none" stroke="#111536" stroke-width="2.4"/><path d="M6 18h20" stroke="#E11D48" stroke-width="3"/></svg>'; b.append(el('b', '', `${n}/${PRUEBAS.length}`)); }
function abrirMorral() { sfx.tap(); $('moQ').textContent = CFG.granPregunta || ''; $('moQ').hidden = !CFG.granPregunta; const n = PRUEBAS.filter(tienePrueba).length; $('moN').textContent = `${n} de ${PRUEBAS.length} pruebas. Las usarás en el cabildo y en tu vitrina.`; const L = $('moList'); L.innerHTML = ''; PRUEBAS.forEach((p) => { const si = tienePrueba(p); const f = filaPrueba(si ? p : { ico: p.ico, t: 'Por descubrir', d: `Está en el módulo ${(estById(p.est) || { _mod: 0 })._mod + 1}.` }, 'div'); if (!si) f.classList.add('no'); L.append(f); }); showPanel(['ruta', 'morral']); }
$('rMorral').onclick = abrirMorral; $('moClose').onclick = () => showPanel(['ruta']); $('liClose').onclick = () => showPanel(['ruta']);
$('sLibre').onclick = () => { const s = ESTACIONES[CUR]; if (!s) return; sfx.tap(); const L = $('liList'); L.innerHTML = ''; MODS[s._mod].libres.forEach((x) => { const d = PROG.done[x.id]; const b = el('button', 'prow'); b.type = 'button'; const t = el('div'); t.style.flex = '1'; t.append(el('b', '', x.titulo || TIPO_TXT[x.tipo]), document.createTextNode(TIPO_TXT[x.tipo] + (d ? ` · ${estrellasTxt(d.estrellas)}` : ''))); b.append(t, el('b', '', '›')); b.onclick = () => abrirEstacion(x); L.append(b); }); showPanel(['ruta', 'libre']); };
const pintaSon = () => { $('mSon').textContent = MUDO ? 'Sonido: no' : 'Sonido: sí'; }; pintaSon(); $('mSon').onclick = () => { MUDO = !MUDO; store.set('ava_mudo', MUDO); pintaSon(); sfx.tap(); };
// ================== aventuras: plataformas y acción donde la regla del juego es la idea histórica ==================
// Un solo control para todos los niveles: izquierda, derecha, saltar (dos veces en el aire) y un botón de acción.
// Nadie pierde: al caer se vuelve al último punto seguro. Los textos salen de la estación (st); el recorrido se arma aquí.
const AV = { on: false }; const AVK = { izq: 0, der: 0, salto: 0 }; const ALTO = 1.85, MEDIO = 0.42, VEL = 6.8;
const NIVELES_AV = {};
// ---------- construcción del nivel ----------
function rotuloTex(t, o = {}) { const [cv, g] = cv2d(512, o.h || 256); if (!g) return null; const H = o.h || 256; g.fillStyle = o.f || '#fbf4e4'; g.strokeStyle = o.b || '#111536'; g.lineWidth = 14; g.beginPath(); if (g.roundRect) g.roundRect(10, 10, 492, H - 20, 34); else g.rect(10, 10, 492, H - 20); g.fill(); g.stroke(); g.fillStyle = o.c || '#111536'; let fs = o.fs || 66, L; const parte = () => { g.font = `800 ${fs}px 'Baloo 2', sans-serif`; const out = []; let c = ''; String(t).split(' ').forEach((w) => { const x = c ? c + ' ' + w : w; if (g.measureText(x).width > 446 && c) { out.push(c); c = w; } else c = x; }); out.push(c); return out; }; L = parte(); while ((L.length * fs * 1.02 > H - 44 || L.some((l) => g.measureText(l).width > 456)) && fs > 28) { fs -= 4; L = parte(); } g.textAlign = 'center'; const y0 = H / 2 - (L.length - 1) * fs * 0.5 + fs * 0.34; L.forEach((l, i) => g.fillText(l, 256, y0 + i * fs)); return texOf(cv); }
function rotulo(t, w = 3.6, o = {}) { const h = o.h || 256; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w * h / 512), new THREE.MeshBasicMaterial({ map: rotuloTex(t, o), transparent: true, side: THREE.DoubleSide })); m.renderOrder = 3; return m; }
function mundoAV(L, o = {}) {
  const s = new THREE.Scene(); lights(s, new THREE.Color(L.niebla), 24); s.background = o.cielo ? cieloTex(o.cielo) : cieloDe(L); s.fog = new THREE.Fog(new THREE.Color(o.niebla || L.niebla), 58, 175); let sol = null; s.traverse((x) => { if (x.isDirectionalLight) sol = x; if (o.luz && x.isLight) x.intensity *= o.luz; }); if (o.niebla) L = { ...L, niebla: o.niebla };
  if (sol) { Object.assign(sol.shadow.camera, { left: -20, right: 20, top: 20, bottom: -20, far: 90 }); sol.shadow.camera.updateProjectionMatrix(); }
  const w = { s, L, sol, plat: [], ents: [], monedas: [], minY: o.minY ?? -7, tick: [], lejos: new THREE.Group(), fondo: new THREE.Group() }; s.add(w.lejos, w.fondo); sierra(w.lejos, L, -95, o.sierra || 34, -22);
  if (o.mar !== false) { const m = new THREE.Mesh(new THREE.PlaneGeometry(600, 240).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: o.marC || L.mar })); m.position.set(0, o.mar ?? -6, -60); s.add(m); w.agua = m; }
  const piedra = new THREE.Color(o.cuerpo || L.suelo[2]).lerp(new THREE.Color('#6b5a45'), 0.55), tapa = o.tapa || L.suelo[0];
  // suelo macizo: y es la altura donde se pisa
  w.suelo = (x0, x1, y = 0, op = {}) => { const h = op.h || 9, an = x1 - x0; const g = new THREE.Group(); const c = mesh(new THREE.BoxGeometry(an, h, 6), new THREE.MeshLambertMaterial({ color: op.c || piedra, flatShading: true }), g, 0, -h / 2 - 0.12, 0); c.castShadow = false; mesh(new THREE.BoxGeometry(an + 0.16, 0.42, 6.3), new THREE.MeshLambertMaterial({ color: op.t || tapa }), g, 0, -0.21, 0); g.position.set((x0 + x1) / 2, y, 0); s.add(g); const p = { x0, x1, y0: y - h, y1: y, m: g }; w.plat.push(p); return p; };
  // tabla o techo: se atraviesa desde abajo
  w.tabla = (x, y, an = 3, op = {}) => { const g = new THREE.Group(); const col = op.c || 0xb98a52; mesh(new THREE.BoxGeometry(an, 0.34, 2.6), col, g, 0, -0.17, 0); if (!op.liso) { for (const k of [-1, 1]) mesh(new THREE.BoxGeometry(0.18, 0.44, 2.7), 0x6b4a26, g, k * (an / 2 - 0.25), -0.2, 0); } g.position.set(x, y, 0); s.add(g); const p = { x0: x - an / 2, x1: x + an / 2, y0: y - 0.34, y1: y, un: true, m: g, an, ...op }; if (op.mueve) { p.base = [x, y]; w.tick.push((dt, t) => { const [ax, ay, per] = op.mueve; const nx = x + ax * Math.sin(t * 6.283 / per), ny = y + ay * Math.sin(t * 6.283 / per); p.dx = nx - g.position.x; p.dy = ny - g.position.y; g.position.set(nx, ny, 0); p.x0 = nx - an / 2; p.x1 = nx + an / 2; p.y1 = ny; p.y0 = ny - 0.34; }); } w.plat.push(p); return p; };
  w.toldo = (x, y, an = 3.4, c = 0xb8705a) => { const p = w.tabla(x, y, an, { c, liso: true }); for (const k of [-1, 1]) mesh(new THREE.CylinderGeometry(0.07, 0.07, 7, 6), 0x6b4a26, p.m, k * (an / 2 - 0.2), -3.7, -1); for (let i = 0; i < Math.floor(an / 0.55); i++) mesh(new THREE.BoxGeometry(0.28, 0.32, 0.05), 0xf8f1de, p.m, -an / 2 + 0.3 + i * 0.55, -0.42, 1.32); return p; };
  w.muro = (x, y, an, h, c = 0xb9a27c) => { const g = new THREE.Group(); mesh(new THREE.BoxGeometry(an, h, 4), new THREE.MeshLambertMaterial({ color: c, flatShading: true }), g, 0, h / 2, 0); g.position.set(x, y, 0); s.add(g); const p = { x0: x - an / 2, x1: x + an / 2, y0: y, y1: y + h, m: g }; w.plat.push(p); return p; };
  w.reales = (pts) => pts.forEach(([x, y]) => { const m = new THREE.Mesh(w.gM || (w.gM = new THREE.CylinderGeometry(0.3, 0.3, 0.1, 16).rotateX(Math.PI / 2)), w.mM || (w.mM = toon(0xffc83d))); m.position.set(x, y + 0.9, 0); s.add(m); w.monedas.push({ m, x, y: y + 0.9 }); });
  w.arco = (x0, x1, y, alto = 1.8, n = 5) => w.reales(Array.from({ length: n }, (_, i) => { const u = i / (n - 1); return [lerp(x0, x1, u), y + alto * 4 * u * (1 - u)]; }));
  w.gente = (x, y, pj, nombre, frases, op = {}) => { const c = makeChar(PJ_AV[pj] || PJ_AV.vendedora, s); c.scale.setScalar(0.62); c.position.set(x, y, op.z ?? -0.9); c.rotation.y = op.ry ?? 0; const e = { tipo: 'gente', x, y, c, nombre, frases: [].concat(frases), k: 0, r: op.r || 3, ...op }; w.ents.push(e); return e; };
  w.meta = (x, y, tx) => { const g = new THREE.Group(); for (const k of [-1.3, 1.3]) mesh(new THREE.BoxGeometry(0.3, 3.6, 0.3), 0xffffff, g, k, 1.8, -0.6); const r = rotulo(tx || 'Meta', 3.2, { h: 150, f: '#FFC83D', fs: 84 }); r.position.set(0, 3.7, -0.4); g.add(r); g.position.set(x, y, 0); s.add(g); const e = { tipo: 'meta', x, y, g }; w.ents.push(e); return e; };
  w.guarda = (x, y) => { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), 0x5a3d24, g, 0, 1.3, -1.2); const b = mesh(new THREE.BoxGeometry(1.0, 0.6, 0.05), 0x9ca3af, g, 0.52, 2.25, -1.2); g.position.set(x, y, 0); s.add(g); w.ents.push({ tipo: 'guarda', x, y, b }); };
  w.matas = (lista, tipo = 'mata') => sembrar(s, tipo, lista.map(([x, y, z = -2, k = 1]) => [x, y, z, k, x * 1.7, 0.95]));
  w.telon = (id, size, pos, ry = 0, tono) => ponerModelo(id, w.fondo, size, pos, ry).then((m) => { if (m && tono) m.traverse((q) => { if (q.isMesh) { q.material = q.material.clone(); q.material.color.set(tono); } }); });
  return w; }
const PJ_AV = { mensajero: { skin: 0x8d5a3b, hair: 0x1f140c, shirt: 0xf1ead8, pants: 0x3f6f8f, hat: 'straw' }, vendedora: { skin: 0x5a3420, hair: 0x111111, shirt: 0xfacc15, pants: 0x7c3aed, hat: 'scarf', bun: true }, criollo: { skin: 0xe8b98a, hair: 0x3a2618, shirt: 0x5a1f2b, pants: 0x2b2b33, hat: 'top', bow: true }, artesano: { skin: 0x7a4c2a, hair: 0x15100d, shirt: 0xc2703d, pants: 0x374151, hat: 'cap', apron: true }, llanero: { skin: 0xa8703f, hair: 0x15100d, shirt: 0xf8fafc, pants: 0x1e3a8a, hat: 'llanero', ruana: 0x8a2f2f }, soldado: { skin: 0x8d5a3b, hair: 0x1f140c, shirt: 0x1d4ed8, pants: 0xf1f5f9, hat: 'shako', belts: true }, mamatoco: { skin: 0xa8703f, hair: 0x15100d, shirt: 0xf5efe0, pants: 0xefe3c6, hat: '', acc2: 'mochila' }, maria: { skin: 0x5b3a22, hair: 0x15100d, shirt: 0xf1ead8, pants: 0x7c4a21, hat: 'scarf', hatColor: 0xd9a441, prenda: 'pollera', prendaColor: 0xc98a3a }, jose: { skin: 0x5b3a22, hair: 0x15100d, shirt: 0xe8d9b0, pants: 0x5b6b7c, hat: '' }, manuela: { skin: 0xc68a56, hair: 0x2b1b10, shirt: 0xe8d9b0, pants: 0x7c2d12, hat: '', bun: true, prenda: 'pollera', prendaColor: 0x3f6f8f } };

// ---------- interfaz ----------
function avTexto(t) { const o = $('avObj'); if (o.textContent !== t) { o.textContent = t; o.classList.remove('nuevo'); void o.offsetWidth; o.classList.add('nuevo'); } }
function avAviso(t, ok, ms = 2600) { const a = $('avAviso'); a.textContent = t; a.className = 'card ' + (ok === true ? 'ok' : ok === false ? 'no' : ''); a.hidden = false; clearTimeout(avAviso.h); avAviso.h = setTimeout(() => { a.hidden = true; }, Math.max(ms, 1200 + t.length * 45)); }
function avBoton(id, tx, fn) { const b = $(id); b.hidden = !tx; if (tx && b.dataset.t !== tx) { b.dataset.t = tx; b.textContent = tx; } b._f = fn || null; }
function avPuntos(n) { AV.puntos += n; S.score = AV.puntos; setScore(); }
function avReg(item, pregunta, respuesta, correcta, ok, pts) { reg.add('aventura', { estacion: AV.st.id, item, pregunta, respuesta, correcta, acierto: ok ? 1 : 0, puntos: pts || 0, detalle: AV.st.nivel }); if (!ok) AV.errores++; }
function startAventura(st) {
  if (NO3D || CFG.solo2D === true) { aventura2D(st); return; }
  const def = NIVELES_AV[st.nivel]; if (!def) { toast('Este nivel no existe', '#E11D48'); ACTIVE = null; return; }
  Object.assign(AV, { on: true, st, t: 0, puntos: 0, errores: 0, caidas: 0, nReales: 0, x: 0, y: 0, vx: 0, vy: 0, dir: 1, piso: null, coy: 0, dob: true, buf: -9, viento: 0, quieto: false, mira: null, fin: false, golpe: -9, acc: 0, globo: null, cx: null });
  AV.w = def(st); AV.n = AV.w.n; const w = AV.w; AV.x = w.ini[0]; AV.y = w.ini[1]; AV.cp = w.ini.slice(); if (player) player.parent && player.parent.remove(player); player = makeChar(pjById(USER.pj).o, w.s); player.scale.setScalar(0.62); AVK.izq = AVK.der = 0;
  S.mode = 'aventura'; S.score = 0; setScore(); showPanel(['hud', 'avUI']); $('timer').style.display = 'none'; $('rchip').textContent = 'Aventura'; ['avAccion', 'avCambio'].forEach((i) => avBoton(i, '')); $('avAviso').hidden = true; $('avBarra').hidden = true; $('avAyuda').hidden = false; avTexto(w.objetivo); motivo((lugarDe(st) || LUGARES.santafe).son); avCamara(0, true);
}
function avSalir() { AV.on = false; AV.w = null; AV.n = null; ['avGlobo'].forEach((i) => { $(i).hidden = true; }); }
function avFinal(msg) { if (AV.fin) return; AV.fin = true; AV.quieto = true; sfx.ok(); confeti(50); avAviso(msg, true, 3200); ['avAccion', 'avCambio'].forEach((i) => avBoton(i, '')); const w = AV.w; setTimeout(() => { if (S.mode === 'aventura' && AV.on && AV.w === w) avIdea(); }, 3200); }
// después de jugar, una sola pregunta: qué mostró el juego
function avIdea() { const st = AV.st, d = AV, I = st.idea; const pts = AV.puntos, seg0 = Math.round((Date.now() - S.stT0) / 1000); avSalir(); const estrellas = d.errores === 0 ? 3 : d.errores <= 2 ? 2 : 1; const cerrar = () => terminarEstacion(st, { puntos: MINI.puntos, estrellas, segundos: seg0, msg: estrellas === 3 ? '¡Aventura perfecta!' : '¡Aventura superada!' }); miniAbrir(st, 1); miniSum(pts); const b = $('miniBody'); $('miniInst').hidden = true; if (st.cierre) { const m = el('div', 'mision'); m.append(el('b', '', 'Lo que pasó en el juego'), document.createTextNode(st.cierre)); b.append(m, speakBtn(() => st.cierre)); } if (I && I.q) preguntaIntentos(b, { q: I.q, opts: shuffle([I.ok, ...(I.bad || [])]), ok: I.ok, ex: I.ex, pista: I.pista, tipo: 'aventura', st, item: 'idea', boton: 'Terminar ›', sigue: () => { miniStop(); voz.stop(); cerrar(); } }); else { const g = btn('Terminar ›', 'big encgo'); g.onclick = cerrar; b.append(g); } }
{ const pon = (id, k) => { const b = $(id); const si = (e) => { e.preventDefault(); AVK[k] = 1; b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch (er) { } if (k === 'salto') avSaltar(); }; const no = () => { AVK[k] = 0; b.classList.remove('on'); }; b.addEventListener('pointerdown', si); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((n) => b.addEventListener(n, no)); b.addEventListener('contextmenu', (e) => e.preventDefault()); }; pon('avIzq', 'izq'); pon('avDer', 'der'); pon('avSalto', 'salto'); }
function avSaltar() { if (S.mode === 'aventura') AV.buf = AV.t; }
['avAccion', 'avCambio'].forEach((i) => { $(i).addEventListener('pointerdown', (e) => { e.preventDefault(); const f = $(i)._f; if (f && !AV.quieto) { sfx.tap(); f(); } }); $(i).addEventListener('contextmenu', (e) => e.preventDefault()); });
document.addEventListener('keydown', (e) => { if (S.mode !== 'aventura') return; const k = e.key.toLowerCase(); if (k === 'arrowleft' || k === 'a') AVK.izq = 1; else if (k === 'arrowright' || k === 'd') AVK.der = 1; else if (k === ' ' || k === 'arrowup' || k === 'w') { if (!e.repeat) { AVK.salto = 1; avSaltar(); } } else if (!e.repeat && (k === 'e' || k === 'enter')) { const b = $('avAccion'); if (!b.hidden && b._f && !AV.quieto) b._f(); } else if (!e.repeat && (k === 'q' || k === 'shift')) { const b = $('avCambio'); if (!b.hidden && b._f && !AV.quieto) b._f(); } else return; e.preventDefault(); });
document.addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); if (k === 'arrowleft' || k === 'a') AVK.izq = 0; else if (k === 'arrowright' || k === 'd') AVK.der = 0; else if (k === ' ' || k === 'arrowup' || k === 'w') AVK.salto = 0; });
window.addEventListener('blur', () => { AVK.izq = AVK.der = AVK.salto = 0; });

// ---------- física ----------
const avHay = (p) => !p.off && (!p.activa || p.activa());
function avPaso(h) {
  const w = AV.w; const d = AV.quieto || AV.t - AV.golpe < 0.3 ? 0 : AVK.der - AVK.izq; if (d) { AV.dir = d; $('avAyuda').hidden = true; }
  if (AV.piso) { AV.x += AV.piso.dx || 0; if (AV.piso.dy) AV.y = AV.piso.y1; }
  AV.vx = lerp(AV.vx, d * VEL + AV.viento, 1 - Math.exp(-(AV.piso ? 16 : 9) * h)); AV.vy -= (AV.vy > 0 && AVK.salto ? 30 : 44) * h; if (AV.vy < -20) AV.vy = -20;
  if (AV.piso) { AV.coy = AV.t; AV.dob = true; }
  if (AV.t - AV.buf < 0.13 && !AV.quieto) { if (AV.t - AV.coy < 0.12) { AV.vy = 13.6; AV.buf = -9; AV.coy = -9; AV.piso = null; tone(420, 0.09, 'triangle', 0.05); tone(620, 0.09, 'triangle', 0.04, 0.05); } else if (AV.dob) { AV.vy = 12.2; AV.dob = false; AV.buf = -9; tone(560, 0.08, 'triangle', 0.05); tone(800, 0.1, 'triangle', 0.04, 0.04); } }
  let nx = AV.x + AV.vx * h; for (const p of w.plat) { if (p.un || !avHay(p)) continue; if (AV.y + 0.06 < p.y1 && AV.y + ALTO > p.y0 && nx + MEDIO > p.x0 && nx - MEDIO < p.x1) { if (AV.x <= p.x0) { nx = p.x0 - MEDIO; AV.vx = Math.min(0, AV.vx); } else if (AV.x >= p.x1) { nx = p.x1 + MEDIO; AV.vx = Math.max(0, AV.vx); } if (p.toca) p.toca(); } } AV.x = nx;
  let ny = AV.y + AV.vy * h; AV.piso = null; for (const p of w.plat) { if (!avHay(p) || AV.x + MEDIO * 0.8 <= p.x0 || AV.x - MEDIO * 0.8 >= p.x1) continue; const top = p.y1; if (AV.vy <= 0 && AV.y >= top - 0.12 - Math.max(0, p.dy || 0) && ny <= top + 0.02) { ny = top; AV.vy = 0; AV.piso = p; if (p.pisa) p.pisa(); } else if (!p.un && AV.vy > 0 && AV.y + ALTO <= p.y0 + 0.05 && ny + ALTO > p.y0) { ny = p.y0 - ALTO; AV.vy = 0; } } AV.y = ny;
  if (AV.piso && !AV.piso.un && !AV.piso.riesgo && AV.x > AV.piso.x0 + 0.6 && AV.x < AV.piso.x1 - 0.6 && !w.cpFijo) AV.cp = [AV.x, AV.piso.y1];
  if (AV.y < w.minY) avCaer();
}
function avCaer(msg) { if (AV.cayendo) return; AV.cayendo = true; AV.caidas++; sfx.splash(); velo(() => { AV.x = AV.cp[0]; AV.y = AV.cp[1] + 0.1; AV.vx = AV.vy = 0; AV.cayendo = false; AV.piso = null; avCamara(0, true); if (AV.n && AV.n.vuelve) AV.n.vuelve(); if (msg) avAviso(msg, false); }); }
function avGolpe(x, msg) { if (AV.t - AV.golpe < 1.1) return; AV.golpe = AV.t; AV.vx = (AV.x < x ? -1 : 1) * 9; AV.vy = 7; AV.piso = null; sfx.bad(); if (msg) avAviso(msg, false, 1600); }
function avCamara(dt, ya) { const v = vert(); cam.fov = 40; cam.updateProjectionMatrix(); const W = AV.w.ancho ? AV.w.ancho[v ? 0 : 1] : (v ? 5.7 : 10.8); const D = W / (Math.tan(20 * Math.PI / 180) * cam.aspect); const m = AV.mira; const ade = AV.n && AV.n.adelante ? AV.n.adelante() : 0; const tx = m ? m[0] : AV.x + (ade || AV.dir * (v ? 1.9 : 2.2)), ty = m ? m[1] : AV.y + (v ? 2.3 : 1.9); const k = ya ? 1 : 1 - Math.exp(-(m ? 2.4 : 4.5) * dt); if (AV.cx == null) { AV.cx = tx; AV.cy = ty; } AV.cx = lerp(AV.cx, tx, k); AV.cy = lerp(AV.cy, ty, k); cam.clearViewOffset(); cam.position.set(AV.cx, AV.cy + D * 0.13, D); cam.lookAt(AV.cx, AV.cy, 0); camP.copy(cam.position); camL.set(AV.cx, AV.cy, 0); }
const _pv = new THREE.Vector3();
function avGlobo(x, y, quien, tx) { const g = $('avGlobo'); if (!tx) { g.hidden = true; AV.globo = null; return; } const id = quien + tx; if (AV.globo !== id) { AV.globo = id; g.innerHTML = ''; if (quien) g.append(el('b', '', quien)); g.append(document.createTextNode(tx)); } g.hidden = false; _pv.set(x, y, 0).project(cam); const W = window.innerWidth, H = window.innerHeight, r = g.getBoundingClientRect(); g.style.left = clamp((_pv.x + 1) / 2 * W - r.width / 2, 8, W - r.width - 8) + 'px'; g.style.top = clamp((1 - _pv.y) / 2 * H - r.height - 8, 104, H - r.height - 200) + 'px'; }
function updateAventura(dt) {
  if (!AV.on || !AV.w) return; const w = AV.w; AV.t += dt; const t = AV.t; w.tick.forEach((f) => f(dt, t)); AV.viento = 0; if (AV.n.antes) AV.n.antes(dt, t);
  if (!AV.cayendo) { AV.acc = Math.min(0.1, AV.acc + dt); while (AV.acc >= 1 / 60) { AV.acc -= 1 / 60; avPaso(1 / 60); w.plat.forEach((p) => { if (AV.piso === p) { p.dx = 0; p.dy = 0; } }); } }
  const c = player; let by = 0; if (AV.fin) by = poseCheer(c, t) * 0.6; else if (!AV.piso) poseFlail(c, t * 0.35); else if (Math.abs(AV.vx) > 0.8 && (AVK.izq || AVK.der)) by = poseRun(c, t) * 0.6; else by = poseIdle(c, t); c.position.set(AV.x, AV.y + by, 0); c.rotation.y = lerp(c.rotation.y, AV.fin ? 0 : AV.dir * 1.15, 1 - Math.exp(-14 * dt)); c.visible = t - AV.golpe > 0.9 || Math.floor(t * 14) % 2 === 0;
  for (const o of w.monedas) { if (o.off) continue; o.m.rotation.y = t * 3 + o.x; if (Math.abs(o.x - AV.x) < 0.85 && Math.abs(o.y - AV.y - 0.9) < 1.25) { o.off = true; o.m.visible = false; AV.nReales++; avPuntos(5); tone(1050 + (AV.nReales % 5) * 90, 0.08, 'triangle', 0.05); } }
  let cerca = null, cd = 99; for (const e of w.ents) { if (e.c) e.c.position.y = e.y + (e.fiesta ? poseCheer(e.c, t + e.x) * 0.5 : Math.abs(e.x - AV.x) < e.r && !e.mudo ? poseWave(e.c, t) : poseIdle(e.c, t + e.x)); if (e.tipo === 'guarda' && !e.on && Math.abs(e.x - AV.x) < 1.4 && Math.abs(e.y - AV.y) < 3) { e.on = true; AV.cp = [e.x, e.y]; e.b.material = toon(0x22a35a); sfx.pop(3); } if (e.tipo === 'meta' && !e.off && Math.abs(e.x - AV.x) < 1.1 && Math.abs(e.y - AV.y) < 2.5 && AV.n.meta) AV.n.meta(); if ((e.tipo === 'gente' && !e.mudo) || e.leer) { const q = Math.abs(e.x - AV.x) + Math.abs(e.y - AV.y) * 0.8; if (q < (e.r || 2.2) && q < cd) { cd = q; cerca = e; } } }
  if (AV.n.paso) AV.n.paso(dt, t); avCamara(dt); w.fondo.position.x = AV.cx * 0.72; w.fondo.position.y = AV.cy * 0.55; w.lejos.position.x = AV.cx * 0.92; w.lejos.position.y = AV.cy * 0.8; if (w.agua) w.agua.position.x = AV.cx; if (w.sol) { w.sol.position.set(AV.cx + 12, AV.cy + 24, 18); w.sol.target.position.set(AV.cx, AV.cy, 0); w.sol.target.updateMatrixWorld(); }
  if (AV.fin || AV.mira) avGlobo(); else if (AV.n.globo && AV.n.globo()) { const [x, y, q, tx] = AV.n.globo(); avGlobo(x, y, q, tx); } else if (cerca) avGlobo(cerca.x, cerca.y + (cerca.alto || 2.5), cerca.nombre || '', cerca.leer || cerca.frases[cerca.k % cerca.frases.length]); else avGlobo();
}

// ================== nivel 1: el farol de la plaza (una chispa sin leña no enciende) ==================
NIVELES_AV.farol = (st) => {
  const L = LUGARES.santafe; const w = mundoAV(L, { tapa: '#cbbd9d', cuerpo: '#8d8068', mar: -5, cielo: ['#2c3a66', '#f0a262'], niebla: '#c99a86', luz: 0.62 }); w.telon('florero', 46, [2, -8, -34], -0.12, '#c9b0b4'); const n = {}; w.n = n; w.ini = [-3.5, 0]; w.objetivo = 'Prueba encender el farol con la chispa';
  w.suelo(-8, 9); w.suelo(12, 22); w.suelo(22, 25, 1.4); w.suelo(31, 47, 0.8); w.muro(47.5, 0.8, 1, 9, 0xe9dfc8); w.suelo(-26, -11); w.muro(-39.5, 5, 1, 7, 0xe9dfc8); w.suelo(-40, -29, 5, { h: 14 });
  w.toldo(14.4, 2.3, 3.4, 0xb8705a); w.toldo(18.6, 4.3, 3.6, 0xd6c7a0); w.tabla(28, 1.2, 2.6, { mueve: [1.6, 0, 4.5] }); w.toldo(35.5, 3.2, 3.2, 0x8fa0a0); w.toldo(39.6, 5.4, 3.2, 0xb8705a); w.toldo(44, 7.2, 3.6, 0xd6c7a0); w.tabla(-15, 1.9, 2.8); w.tabla(-19, 3.8, 2.8); w.tabla(-24, 4.9, 3.4, { c: 0xb0583c }); w.arco(9, 12, 0, 1.6); w.arco(25.6, 30.6, 1.4, 1.4); w.arco(-11, -8, 0, 1.6); w.reales([[14.4, 2.3], [18.6, 4.3], [35.5, 3.2], [39.6, 5.4], [-15, 1.9], [-19, 3.8], [-24, 4.9]]);
  w.matas([[-7, 0], [6, 0], [13, 0], [21, 0], [33, 0.8], [-13, 0], [-25, 0]]); const S0 = []; w.matas([[-6.4, 0, -2.4, 0.9], [7.6, 0, -2.4, 0.9]], 'arbol'); void S0;
  // farol
  const f = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.9, 1.15, 0.7, 10), 0x9b8c70, f, 0, 0.35, 0); mesh(new THREE.CylinderGeometry(0.13, 0.17, 3.2, 8), 0x3f3a36, f, 0, 2.2, 0); const vid = mesh(new THREE.CylinderGeometry(0.85, 0.6, 1.5, 6), new THREE.MeshLambertMaterial({ color: 0xfff1b8, transparent: true, opacity: 0.35 }), f, 0, 4.5, 0); vid.castShadow = false; mesh(new THREE.ConeGeometry(1.05, 0.7, 6), 0x3f3a36, f, 0, 5.6, 0); const lla = mesh(new THREE.SphereGeometry(0.45, 12, 10), new THREE.MeshBasicMaterial({ color: 0xff9a2e }), f, 0, 4.4, 0); lla.scale.setScalar(0.01); const luz = new THREE.PointLight(0xffb347, 0, 22, 1.4); luz.position.set(0, 4.6, 1.5); f.add(luz); f.position.set(2, 0, -1.3); w.s.add(f); const humo = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), new THREE.MeshBasicMaterial({ color: 0x8b8b8b, transparent: true, opacity: 0 })); w.s.add(m); humo.push(m); } let th = -9;
  w.gente(-3, 0, 'mensajero', 'El mensajero', [st.inicio || 'Este farol reúne al pueblo. ¡Préndelo con la chispa!']);
  const sitios = [[18.6, 4.3], [44, 7.2], [-34, 5], [35.5, 3.2], [-22, 0]]; const LEN = (st.lenos || []).slice(0, 5); const buenos = LEN.filter((l) => l.ok), malos = LEN.filter((l) => !l.ok); const orden = [buenos[0], buenos[1], buenos[2], malos[0], malos[1]];
  const PJL = ['criollo', 'artesano', 'vendedora', 'soldado', 'criollo']; n.lenos = orden.map((l, i) => { if (!l) return null; const [x, y] = sitios[i]; const g = new THREE.Group(); const m = mesh(new THREE.CylinderGeometry(0.26, 0.26, 1.5, 10), 0x8a5a2f, g, 0, 0, 0); m.rotation.z = Math.PI / 2; for (const k of [-0.76, 0.76]) { const q = mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 10), 0xe3c08a, g, k, 0, 0); q.rotation.z = Math.PI / 2; } g.position.set(x, y + 0.8, 0.3); w.s.add(g); if (l.quien) w.gente(x + (i === 1 ? -1.3 : i === 2 ? 1.5 : 1.2), y, PJL[i], l.quien, l.dice, { r: 3.2 }); return { l, g, x, y, est: 'suelto' }; }).filter(Boolean);
  // barriles que ruedan por la calle
  const bar = [0, 1].map((i) => { const g = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.7, 14), 0x9a6234, g, 0, 0, 0); b.rotation.x = Math.PI / 2; for (const z of [-0.55, 0.55]) { const a = mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.12, 14), 0x3f3a36, g, 0, 0, z); a.rotation.x = Math.PI / 2; } w.s.add(g); return { g, x: 46 - i * 8 }; });
  n.lleva = []; n.quema = 0; n.intentos = 0; const cuenta = () => `Llevas ${n.lleva.length} · Farol ${n.quema}/${buenos.length}`;
  n.antes = (dt, t) => { bar.forEach((b) => { b.x -= 4.2 * dt; if (b.x < 31.2) b.x = 46.4; b.g.position.set(b.x, 1.42, 0); b.g.rotation.z += dt * 6; if (Math.abs(b.x - AV.x) < 0.95 && AV.y < 2.4 && AV.y > 0) avGolpe(b.x, '¡Cuidado con los barriles! Salta por encima.'); }); n.lenos.forEach((q) => { if (q.est === 'suelto') { q.g.rotation.y = t * 1.2; q.g.position.y = q.y + 0.9 + Math.sin(t * 2 + q.x) * 0.12; } }); const u = n.quema / Math.max(1, buenos.length); const k = n.listo ? 1.5 : u * 0.35; lla.scale.setScalar(lerp(lla.scale.x, Math.max(0.01, k * (1 + 0.12 * Math.sin(t * 11))), 0.1)); luz.intensity = lerp(luz.intensity, n.listo ? 160 : u * 12, 0.05); vid.material.opacity = n.listo ? 0.7 : 0.35; humo.forEach((m, i) => { const d = t - th - i * 0.12; if (d < 0 || d > 1.6) { m.material.opacity = 0; return; } m.position.set(2 + Math.sin(i * 2 + d) * 0.5, 5.2 + d * 2.4, -1); m.scale.setScalar(0.6 + d); m.material.opacity = 0.6 * (1 - d / 1.6); }); };
  n.paso = () => { const q = n.lenos.find((x) => x.est === 'suelto' && Math.abs(x.x - AV.x) < 1.6 && Math.abs(x.y - AV.y) < 1.6); if (q) { avBoton('avAccion', 'Tomar leña', () => { q.est = 'mano'; q.g.visible = false; n.lleva.push(q); sfx.pop(2); avAviso('Leña: «' + q.l.t + '»', null, 2600); avTexto('Llévala al farol. ' + cuenta()); }); return; }
    if (Math.abs(AV.x - 2) < 2.4 && AV.y < 1 && !n.listo) { if (n.lleva.length) { avBoton('avAccion', 'Echar leña', () => { const z = n.lleva.shift(); const ok = !!z.l.ok; const pts = ok ? PTS.acierto : 0; avReg('leño', st.pregunta || '¿Sirve de leña para 1810? «' + z.l.t + '»', ok ? 'Sí, venía de antes' : 'La echó al farol', ok ? 'Sí, venía de antes' : 'No, pasó después', ok, pts); if (ok) { avPuntos(pts); n.quema++; sfx.ok(); avAviso('¡Prende! ' + (z.l.ex || ''), true, 3000); } else { th = AV.t; sfx.bad(); avAviso('Leña mojada: ' + (z.l.ex || 'eso pasó después.'), false, 3600); } avTexto(n.quema >= buenos.length ? '¡Ya hay leña! Acerca la chispa' : 'Busca más leña. ' + cuenta()); }); return; }
      avBoton('avAccion', 'Usar la chispa', () => { n.intentos++; if (n.quema >= buenos.length) { n.listo = true; AV.quieto = true; w.ents.forEach((e) => { if (e.c) e.fiesta = true; }); for (let i = 0; i < 7; i++) { const e = w.gente(-3.6 + i * 1.9, 0, PJL[i % 5], '', [''], { z: -2.2 + (i % 2) * 0.5, mudo: true }); e.fiesta = true; } AV.mira = [2, 2.4]; tone(520, 0.5, 'triangle', 0.1); tone(660, 0.6, 'triangle', 0.1, 0.4); tone(780, 0.9, 'triangle', 0.1, 0.8); avReg('chispa', 'Encender el farol', 'Con leña', 'Con leña', true, 0); avFinal(st.exito || '¡El pueblo se reúne y se forma la Junta!'); } else { th = AV.t; tone(200, 0.3, 'sawtooth', 0.04); avAviso(st.falla || 'La chispa se apaga. Sola no basta: necesita leña, y la leña son las causas.', false, 3800); avTexto('Busca leña: causas de antes. ' + cuenta()); } }); return; }
    avBoton('avAccion', ''); };
  return w; };

// ================== nivel 2: cazador de rumores (un documento desarma lo que contradice) ==================
NIVELES_AV.rumores = (st) => {
  const L = LUGARES.cartagena; const w = mundoAV(L, { tapa: '#d9c79c', cuerpo: '#a58f69', mar: -5 }); w.telon('sanfelipe', 52, [18, -9, -40], -0.2); const n = {}; w.n = n; w.ini = [-3, 0]; w.objetivo = 'Encuentra los tres documentos'; const DOC = (st.docs || []).slice(0, 3), RU = (st.rumores || []).slice(0, 6); const COLD = ['#F3C45B', '#7FB7E8', '#E89A8A'];
  w.muro(-7, 0, 1.2, 9, 0xc9b28a); w.suelo(-7, 8); w.suelo(11, 20, 1.2); w.suelo(24, 40, 0); w.tabla(28.5, 2.2, 3); w.tabla(33, 4, 3); w.suelo(40, 54, 0.8); w.suelo(57, 70, 1.6); w.tabla(55.5, 1.2, 2, { mueve: [0, 1, 3.5] }); w.suelo(73.5, 86, 0.6); w.tabla(71.7, 1.4, 2.2, { mueve: [0, 1.2, 4] }); w.suelo(86, 128, 0); for (const [x, y] of [[92, 2.3], [97, 4.1], [102, 2.3]]) w.tabla(x, y, 3.2, { c: 0xc9b28a });
  w.arco(8, 11, 0.6, 1.6); w.arco(20, 24, 0.8, 1.8); w.arco(54, 57, 1.4, 1.4); w.arco(70, 73.5, 1.4, 1.6); w.reales([[28.5, 2.2], [33, 4], [92, 2.3], [97, 4.1], [102, 2.3], [44, 0.8], [62, 1.6], [78, 0.6]]); w.matas([[-4, 0], [13, 1.2], [26, 0], [42, 0.8], [60, 1.6], [76, 0.6], [90, 0], [108, 0]]); w.matas([[2, 0, -2.4, 0.8], [18, 1.2, -2.4, 0.9], [38, 0, -2.4, 0.9], [66, 1.6, -2.4, 0.8], [106, 0, -2.4, 1]], 'palma');
  w.gente(-1, 0, 'mensajero', 'El mensajero', [st.inicio || 'Los rumores bloquean la ciudad. Solo un documento puede desarmarlos.']);
  n.docs = DOC.map((d, i) => { const [x, y] = [[5, 0], [16, 1.2], [33, 4]][i]; const r = rotulo(d.corto, 1.9, { h: 300, f: COLD[i], fs: 74 }); r.position.set(x, y + 1.3, 0); w.s.add(r); return { d, x, y, r, tengo: false }; }); n.sel = 0; n.tiros = []; n.tinta = []; n.vivos = 0;
  const cuerpo = (k) => { const g = new THREE.Group(); const m = mesh(new THREE.SphereGeometry(0.95, 18, 14), 0x4b3b6b, g, 0, 0, 0); m.scale.set(1.15, 0.9, 0.9); for (const x of [-0.6, 0.55, 0]) { const q = mesh(new THREE.SphereGeometry(0.55, 12, 10), 0x4b3b6b, g, x, x ? 0.5 : 0.75, -0.1); void q; } for (const x of [-0.32, 0.32]) { mesh(new THREE.SphereGeometry(0.19, 10, 8), 0xffffff, g, x, 0.12, 0.8); mesh(new THREE.SphereGeometry(0.09, 8, 6), 0x111536, g, x - 0.04, 0.1, 0.96); } const bo = mesh(new THREE.TorusGeometry(0.24, 0.07, 6, 12), 0x111536, g, 0, -0.35, 0.82); void bo; g.scale.setScalar(k); w.s.add(g); return g; };
  const puesto = [[49, 0.8], [66, 1.6], [82, 0.6]]; n.rum = puesto.slice(0, Math.min(3, RU.length)).map(([x, y], i) => ({ g: cuerpo(1), x, y0: y, vida: [RU[i]], puerta: w.muro(x + 3, y, 0.9, 11, 0x6b5a8a), i })); if (RU.length > 3) n.rum.push({ g: cuerpo(1.9), x: 108, y0: 0, vida: RU.slice(3), puerta: w.muro(112, 0, 1, 12, 0x6b5a8a), i: 3, jefe: true });
  // la última puerta no la abre ningún papel
  n.puerta = w.muro(121, 0, 1.2, 9, 0x7a5434); const rp = rotulo(st.puerta || '¿Quién presionó a la Junta?', 3.4, { h: 210, fs: 60 }); rp.position.set(119.6, 4.2, 1.4); w.s.add(rp); const AR = ['artesano', 'vendedora', 'manuela']; n.pueblo = [115, 116.6, 118.1].map((x, i) => w.gente(x, 0, AR[i], ['Un artesano', 'Una vendedora', 'Una costurera'][i], (st.pueblo || [])[i] || '¡Nosotros también estábamos!', { r: 1.6 })); w.meta(125.5, 0, 'Getsemaní');
  const tengo = () => n.docs.filter((d) => d.tengo); const elegir = () => { const T = tengo(); if (T.length > 1) avBoton('avCambio', 'Papel: ' + n.docs[n.sel].d.corto, () => { do { n.sel = (n.sel + 1) % n.docs.length; } while (!n.docs[n.sel].tengo); elegir(); }); $('avCambio').style.background = COLD[n.sel]; };
  n.antes = (dt, t) => { n.docs.forEach((d) => { if (!d.tengo) { d.r.rotation.y = 0.5 * Math.sin(t * 1.5 + d.x); if (Math.abs(d.x - AV.x) < 1.2 && Math.abs(d.y - AV.y) < 1.8) { d.tengo = true; d.r.visible = false; n.sel = n.docs.indexOf(d); sfx.pop(4); avAviso(d.d.t + '. ' + d.d.dice, true, 4200); avPuntos(20); elegir(); avTexto(tengo().length < n.docs.length ? `Encuentra los documentos: ${tengo().length} de ${n.docs.length}` : 'Lanza el papel que desmiente cada rumor'); } } });
    n.rum.forEach((r) => { if (r.off) { if (r.puerta.m.position.y > r.y0 - 13) r.puerta.m.position.y -= dt * 9; return; } const cer = Math.abs(r.x - AV.x) < 13; const y = r.y0 + (r.jefe ? 3 : 2) + Math.sin(t * 1.5 + r.i) * (r.jefe ? 1.7 : 1.1); r.g.position.set(r.x + (r.jefe ? Math.sin(t * 0.8) * 2 : 0), y, 0); const e = 1 + Math.max(0, 0.35 - (t - (r.hit || -9))); r.g.scale.setScalar((r.jefe ? 1.9 : 1) * (r.crece || 1) * e); r.g.rotation.y = Math.sin(t) * 0.2 - 0.35; if (cer && t > (r.prox || 0) && !AV.quieto) { r.prox = t + (r.jefe ? 1.9 : 2.8); if (r.visto) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.34, 10, 8), toon(0x2b2140)); m.position.copy(r.g.position); w.s.add(m); const dx = AV.x - m.position.x, dy = AV.y + 0.9 - m.position.y, q = Math.hypot(dx, dy) || 1; n.tinta.push({ m, vx: dx / q * 5.2, vy: dy / q * 5.2, t }); } r.visto = true; } });
    n.tinta = n.tinta.filter((b) => { b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; if (Math.abs(b.m.position.x - AV.x) < 0.7 && Math.abs(b.m.position.y - AV.y - 0.9) < 1.1) { avGolpe(b.m.position.x, '¡Tinta! Salta para esquivarla.'); b.t = -99; } if (t - b.t > 4) { w.s.remove(b.m); return false; } return true; });
    n.tiros = n.tiros.filter((b) => { const r = b.r; const dx = r.g.position.x - b.m.position.x, dy = r.g.position.y - b.m.position.y, q = Math.hypot(dx, dy); if (r.off || t - b.t > 3) { w.s.remove(b.m); return false; } if (q < 1.1) { w.s.remove(b.m); choque(r, b.d); return false; } b.m.position.x += dx / q * 15 * dt; b.m.position.y += dy / q * 15 * dt; b.m.rotation.y += dt * 12; return true; }); };
  function choque(r, d) { const R_ = r.vida[0], ok = R_.doc === d.d.id; const cor = (n.docs.find((x) => x.d.id === R_.doc) || { d: {} }).d; avReg('rumor ' + (r.i + 1), '«' + R_.t + '»', d.d.t, cor.t, ok, ok ? PTS.acierto : 0); r.hit = AV.t; if (ok) { avPuntos(PTS.acierto); r.crece = 1; r.vida.shift(); sfx.ok(); avAviso('¡Desmentido! ' + (R_.ex || ''), true, 3600); r.prox = AV.t + 3.4; if (!r.vida.length) { r.off = true; r.puerta.off = true; w.s.remove(r.g); for (let i = 0; i < 6; i++) w.reales([[r.x - 2 + i * 0.8, r.y0 + 0.3 + (i % 2) * 0.6]]); if (r === n.rum[n.rum.length - 1]) avTexto('Habla con la gente para abrir la última puerta'); } } else { r.crece = Math.min(1.5, (r.crece || 1) + 0.18); sfx.bad(); avAviso('Ese papel no responde a ese rumor. ' + (R_.pista || ''), false, 3600); } }
  n.paso = () => { const r = n.rum.find((x) => !x.off && Math.abs(x.x - AV.x) < 12); const T = tengo(); if (r && T.length) { avBoton('avAccion', 'Lanzar papel', () => { if (n.tiros.length > 1) return; const d = n.docs[n.sel]; const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.05), new THREE.MeshBasicMaterial({ color: COLD[n.sel], side: THREE.DoubleSide })); m.position.set(AV.x + 0.5, AV.y + 1.1, 0.2); w.s.add(m); n.tiros.push({ m, d, r, t: AV.t }); AV.dir = Math.sign(r.x - AV.x) || 1; noise(0.12, 0.06); }); } else avBoton('avAccion', '');
    n.pueblo.forEach((e) => { if (Math.abs(e.x - AV.x) < 1 && n.rum.every((x) => x.off)) e.oido = true; }); if (!n.abre && n.pueblo.every((e) => e.oido)) { n.abre = true; n.pueblo.forEach((e) => { e.fiesta = true; }); n.puerta.off = true; sfx.ok(); avReg('puerta', st.puerta || '¿Quién presionó a la Junta?', 'La gente de Getsemaní', 'La gente de Getsemaní', true, PTS.acierto); avPuntos(PTS.acierto); avAviso(st.abre || 'Ningún papel lo contaba. La gente empuja la puerta y se abre.', true, 4200); avTexto('¡Entra a Getsemaní!'); } if (n.abre && n.puerta.m.position.y > -10) n.puerta.m.position.y -= 0.12; };
  n.globo = () => { const r = n.rum.find((x) => !x.off && Math.abs(x.x - AV.x) < 11); return r ? [r.g.position.x, r.g.position.y + (r.jefe ? 2.2 : 1.4), r.jefe ? 'El Gran Rumor' : 'Rumor', '«' + r.vida[0].t + '»'] : null; };
  n.meta = () => { if (n.abre) avFinal(st.exito || '¡La ciudad quedó libre de rumores!'); };
  return w; };

// ================== nivel 3: el paso de Pisba (cada piedra es lo que pasó después; juntos hace menos frío) ==================
NIVELES_AV.paramo = (st) => {
  const L = LUGARES.andes; const w = mundoAV(L, { mar: -13, marC: '#8f9d78', minY: -9, tapa: '#c9c78f', cuerpo: '#6d7460', sierra: 44 }); w.telon('vargas', 40, [8, -20, -46], 0.1); const n = {}; w.n = n; w.ini = [-2, 0]; w.objetivo = 'Cruza el páramo. Pisa lo que pasó después'; w.cpFijo = true; const P_ = (st.pasos || []).slice(0, 5); const LL = st.companeros || [];
  w.muro(-7, 0, 1.2, 9, 0x7d7f6a); let x = -7, y = 0; n.fuegos = []; n.barr = []; n.rocas = []; n.zonas = []; n.gente = [];
  const fuego = (fx, fy) => { const g = new THREE.Group(); for (let i = 0; i < 3; i++) { const m = mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.4, 7), 0x5f3f20, g, 0, 0.18, 0); m.rotation.set(Math.PI / 2, 0, i * 1.05); } const ll = mesh(new THREE.ConeGeometry(0.42, 1.3, 8), new THREE.MeshBasicMaterial({ color: 0xff9a2e }), g, 0, 0.85, 0); const l2 = mesh(new THREE.ConeGeometry(0.22, 0.8, 8), new THREE.MeshBasicMaterial({ color: 0xffe08a }), g, 0, 0.75, 0.2); g.position.set(fx, fy, -0.4); w.s.add(g); n.fuegos.push({ x: fx, y: fy, ll, l2 }); };
  const PJC = ['llanero', 'soldado', 'manuela'];
  for (let i = 0; i <= P_.length; i++) { const an = i === 0 ? 17 : 19; w.suelo(x, x + an, y, { h: 16, t: i > 1 && i < 5 ? 0xe5e9e4 : undefined }); fuego(x + (i === 0 ? 7 : 3.4), y); w.guarda(x + (i === 0 ? 8.6 : 5), y); if (i < 3) n.gente.push(w.gente(x + (i === 0 ? 10 : 7), y, PJC[i], (LL[i] || {}).n || 'Un soldado', (LL[i] || {}).t || 'Vamos juntos.', { r: 2.4 })); if (i > 0) { const rx = x + 11.5; const r = mesh(new THREE.DodecahedronGeometry(1.25, 0), 0x8b8f80, w.s, rx, y + 0.6, -0.3); r.scale.set(1.0, 1.0, 1.4); w.plat.push({ x0: rx - 0.9, x1: rx + 0.9, y0: y, y1: y + 1.5, m: r }); n.rocas.push(rx); n.zonas.push([x + 6.5, x + an - 5]); w.reales([[rx, y + 1.6], [rx - 3, y], [rx + 2.4, y]]); } w.matas([[x + 2, y], [x + 9, y], [x + 14, y]]); x += an;
    if (i < P_.length) { const p = P_[i]; const arriba = Math.random() < 0.5; const ops = [{ t: p.ok, ok: true }, { t: p.no, ok: false }]; const gap = 9; ops.forEach((o) => { const alta = o.ok === arriba; const py = y + (alta ? 3.9 : 0.1); /* la alta pide doble salto: no se pisa por accidente */ const b = w.tabla(x + gap / 2, py, 4.4, { liso: true, c: 0x9aa08c, riesgo: true }); const r = rotulo(o.t, 4.1, { h: 170, fs: 60 }); r.position.set(0, alta ? 1.0 : -1.0, 1.36); r.position.y = -0.95; b.m.add(r); b.o = o; b.p = p; b.i = i; b.r0 = b.m.position.y; b.pisa = () => pisar(b); n.barr.push(b); }); x += gap; y += 1.3; } }
  w.meta(x - 5, y, 'Santafé'); n.calor = 100; n.sigue = []; n.hist = []; const bar = $('avBarra'); bar.hidden = true;
  function pisar(b) { if (b.hecho) return; b.hecho = true; const { p, o } = b; avReg('paso ' + (b.i + 1), `¿Qué pasó después de «${p.antes}»?`, o.t, p.ok, o.ok, o.ok ? PTS.acierto : 0); if (o.ok) { avPuntos(PTS.acierto); sfx.ok(); avAviso(`Sí: ${p.ex || 'eso pasó después.'}`, true, 3000); b.m.children[0].material.color.set(0x86c08a); } else { sfx.bad(); b.cae = AV.t + 0.45; avAviso('Esa piedra no aguanta. ' + (p.pista || ''), false, 3800); } }
  n.vuelve = () => { n.calor = 100; n.barr.forEach((b) => { if (b.cae) { b.cae = 0; b.off = false; b.hecho = false; b.m.position.y = b.r0; } }); };
  const nieve = []; { const g = new THREE.BoxGeometry(1.1, 0.05, 0.05), m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75 }); for (let i = 0; i < 46; i++) { const q = new THREE.Mesh(g, m); q.visible = false; w.s.add(q); nieve.push([q, Math.random() * 26, Math.random() * 12, 14 + Math.random() * 10]); } }
  n.antes = (dt, t) => { n.barr.forEach((b) => { if (b.cae && t > b.cae - 0.45) { if (t < b.cae) b.m.position.x = (b.x0 + b.x1) / 2 + 0.08 * Math.sin(t * 60); else { b.off = true; const d = t - b.cae; b.m.position.y = b.r0 - 12 * d * d; } } }); const z = n.zonas.find(([a, b]) => AV.x > a && AV.x < b); const sopla = !!z && (t % 4.6) < 2.5; const tapa = n.rocas.some((r) => AV.x < r - 0.4 && AV.x > r - 2.6); if (sopla && !tapa && !AV.quieto) AV.viento = -4.4; nieve.forEach((q) => { const [m, ox, oy, v] = q; m.visible = sopla; if (!sopla) return; m.position.set(AV.x + 13 - ((t * v + ox) % 26), AV.y - 2 + oy, -1 + (ox % 3)); }); if (sopla && !n.sop) noise(1.2, 0.05); n.sop = sopla;
    const cf = n.fuegos.some((f) => Math.abs(f.x - AV.x) < 3.2 && Math.abs(f.y - AV.y) < 3); n.fuegos.forEach((f) => { const k = 1 + 0.18 * Math.sin(t * 13 + f.x); f.ll.scale.set(1, k, 1); f.l2.scale.set(1, 1 / k, 1); }); const quien = n.sigue.length; if (cf) n.calor = Math.min(100, n.calor + 60 * dt); else if (z && !AV.cayendo && !AV.quieto) n.calor -= (sopla ? 7.5 : 3.6) / (1 + 0.55 * quien) * dt; if (n.calor <= 0) { n.calor = 100; avCaer('El frío los hizo volver a la fogata. Buscar compañía ayuda.'); } bar.hidden = !z && !cf; $('avBarraF').style.width = n.calor + '%'; $('avBarraT').textContent = quien ? `Calor · van ${quien + 1} juntos` : 'Calor · vas solo'; };
  n.paso = (dt, t) => { n.gente.forEach((g) => { if (!g.va && Math.abs(g.x - AV.x) < 1.6 && Math.abs(g.y - AV.y) < 2) { if (!n.oye) n.oye = g; avBoton('avAccion', '¡Ven conmigo!', () => { g.va = true; g.mudo = true; n.sigue.push(g); n.oye = null; avPuntos(30); sfx.pop(5); avAviso('Ahora van juntos: el frío avanza más despacio.', true, 2600); avBoton('avAccion', ''); }); n.bt = t; } }); if (t - (n.bt || -9) > 0.1) avBoton('avAccion', ''); n.hist.unshift([AV.x, AV.y, AV.piso ? 1 : 0]); if (n.hist.length > 90) n.hist.length = 90; n.sigue.forEach((g, i) => { const h = n.hist[Math.min(n.hist.length - 1, 14 * (i + 1))]; g.x = lerp(g.x, h[0] - AV.dir * 0.2, 0.3); g.y = lerp(g.y, h[1], 0.35); g.c.position.set(g.x, g.y + (Math.abs(AV.vx) > 1 ? poseRun(g.c, t + i) * 0.5 : poseIdle(g.c, t + i)), -0.7 - i * 0.35); g.c.rotation.y = AV.dir * 1.1; }); };
  // la pregunta va en la barra de arriba para no tapar las piedras
  { const paso0 = n.paso; n.paso = (dt, t) => { paso0(dt, t); const q = n.barr.find((z) => AV.x > z.x0 - 5.5 && AV.x < z.x1); const listo = q && n.barr.some((z) => z.i === q.i && z.hecho && z.o.ok); avTexto(q && !listo ? `Ya pasó: ${q.p.antes}. ¿Qué pasó después?` : w.objetivo); }; }
  // junto al barranco la cámara muestra las dos piedras completas
  n.adelante = () => { const b = n.barr.find((q) => AV.x > q.x0 - 5 && AV.x < q.x1); return b ? clamp(b.x1 - AV.x - 4.4, 0.5, 5.2) : 0; };
  n.meta = () => avFinal(st.exito || '¡Cruzaron el páramo! El camino a Santafé quedó abierto.');
  return w; };

// ================== nivel 4: dos miradas (hay caminos que solo se ven desde los ojos del otro) ==================
NIVELES_AV.miradas = (st) => {
  const L = LUGARES.santamarta; const w = mundoAV(L, { tapa: '#e3cd95', cuerpo: '#a0855a', mar: -4.5 }); w.telon('santamarta', 74, Object.assign([14, -9, -46], { mar: 1 }), 0); const n = {}; w.n = n; w.ini = [0, 0]; n.ojo = 0; const V = st.miradas || [{ n: 'Rosa', r: [] }, { n: 'Tomás', r: [] }]; const COL = [0xe08a3c, 0x3f7fd0], CSS = ['#F3B27A', '#9CC4F5']; w.objetivo = 'Cambia de mirada para ver el camino'; const quien = V.map((v) => v.n);
  w.muro(-6, 0, 1.2, 9, 0xb9a27c); w.suelo(-6, 9); w.suelo(24, 31, 2); w.suelo(46, 52, 3.4); w.suelo(70, 76, 4.6); w.suelo(100, 116, 5.4); w.guarda(1, 0); w.guarda(27, 2); w.guarda(49, 3.4); w.guarda(73, 4.6); w.guarda(102.5, 5.4);
  w.gente(4, 0, 'mamatoco', V[0].n, V[0].dice, { r: 1.9 }); w.gente(6.6, 0, 'artesano', V[1].n, V[1].dice, { r: 1.7 });
  const usos = [0, 0]; const R_ = (o) => { const r = V[o].r || []; return r.length ? r[usos[o]++ % r.length] : ''; }; n.pl = []; const pl = (o, px, py, an = 3.2, op = {}) => { const p = w.tabla(px, py, an, { c: COL[o], liso: true, activa: () => n.ojo === o, ...op }); const tx = R_(o); const r = rotulo(tx, 3.4, { h: 190, fs: 58, f: CSS[o] }); r.position.set(0, -1.05, 1.36); p.m.add(r); const ln = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(an, 0.34, 2.6)), new THREE.LineBasicMaterial({ color: COL[o] })); ln.position.y = -0.17; const fan = new THREE.Mesh(new THREE.BoxGeometry(an, 0.34, 2.6), new THREE.MeshBasicMaterial({ color: COL[o], transparent: true, opacity: 0.2, depthWrite: false })); fan.position.y = -0.17; ln.add(fan); fan.position.y = 0; p.m.add(ln); p.o = o; p.r = r; p.ln = ln; p.tx = tx; n.pl.push(p); return p; };
  pl(0, 12, 0.9); pl(0, 16.5, 1.8); pl(0, 21, 2.2); pl(1, 34.2, 2.9); pl(1, 38.6, 3.9); pl(1, 43, 3.9); pl(0, 55, 4.3); pl(1, 59.2, 5.0); pl(0, 63.4, 5.4); pl(1, 67.4, 5.2, 2.8); const mu = w.muro(74.6, 4.6, 0.8, 7, COL[0]); mu.activa = () => n.ojo === 0; n.mu = mu; const lm = rotulo(V[0].muro || 'Cartagena nos quiere mandar', 3, { h: 230, fs: 58, f: CSS[0] }); lm.position.set(-0.4, 5.4, 2.1); mu.m.add(lm); pl(1, 79.6, 5.4); pl(0, 84, 6.2, 3.2, { mueve: [0, 0.8, 4.2] }); pl(1, 88.4, 6.8); pl(0, 92.8, 7.0); pl(1, 97, 6.4);
  n.pl.forEach((p) => w.reales([[p.x0 + (p.x1 - p.x0) / 2, p.y1 + 0.2]])); w.arco(24.6, 30, 2, 1, 4); w.matas([[-3, 0], [8, 0], [25, 2], [51, 3.4], [71, 4.6], [105, 5.4], [112, 5.4]]); w.matas([[-4.4, 0, -2.4, 0.9], [30, 2, -2.4, 0.8], [47, 3.4, -2.4, 0.8], [107, 5.4, -2.4, 1]], 'palma');
  // cofre: solo desde una mirada se lee la prueba
  const cof = new THREE.Group(); mesh(new THREE.BoxGeometry(1.4, 0.8, 0.9), 0x8b5e34, cof, 0, 0.4, 0); mesh(new THREE.BoxGeometry(1.45, 0.14, 0.95), 0xc9a227, cof, 0, 0.78, 0); cof.position.set(106, 5.4, -0.4); w.s.add(cof); w.gente(110, 5.4, 'mamatoco', V[0].n, V[0].fin || 'Yo quería que mi pueblo siguiera decidiendo.', { r: 1.8 }); w.gente(112, 5.4, 'artesano', V[1].n, V[1].fin || 'Yo quería que nos escucharan.', { r: 1.8 }); w.meta(114, 5.4, 'La bahía');
  const tinte = [new THREE.Color('#ffd9a8'), new THREE.Color('#bcd9ff')]; let hemi = null; w.s.traverse((q) => { if (q.isHemisphereLight) hemi = q; }); let cambios = 0;
  const pintar = () => { n.pl.forEach((p) => { const si = p.o === n.ojo; p.m.children.forEach((c) => { c.visible = c === p.ln ? !si : si; }); }); mu.m.visible = n.ojo === 0; const o = 1 - n.ojo; avBoton('avCambio', 'Mirar como ' + quien[o], () => { n.ojo = o; cambios++; tone(o ? 740 : 520, 0.14, 'triangle', 0.07); $('avTinte').style.background = CSS[o]; $('avTinte').classList.remove('on'); void $('avTinte').offsetWidth; $('avTinte').classList.add('on'); pintar(); }); $('avCambio').style.background = CSS[o]; $('rchip').textContent = 'Miras como ' + quien[n.ojo]; };
  n.antes = () => { if (!n.ini) { n.ini = true; pintar(); } if (hemi) hemi.color.lerp(tinte[n.ojo], 0.08); };
  n.paso = () => { const p = AV.piso; if (p && p.tx) n.ult = [p, AV.t]; if (Math.abs(AV.x - 106) < 1.6 && AV.piso && !n.cofre) { if (n.ojo === 0) avBoton('avAccion', 'Abrir cofre', () => { n.cofre = true; avPuntos(PTS.acierto); sfx.ok(); avReg('cofre', '¿Qué ganó Mamatoco?', st.cofre || 'El tributo bajó de 4 a 2 pesos', st.cofre || 'El tributo bajó de 4 a 2 pesos', true, PTS.acierto); avAviso(st.cofreTxt || 'Después de 1813 el tributo bajó de 4 a 2 pesos. Por eso les convenía.', true, 4200); avTexto('Habla con los dos y llega a la bahía'); }); else { avBoton('avAccion', 'Abrir cofre', () => avAviso(`Con la mirada de ${quien[1]} no se entiende este papel. Cambia de mirada.`, false, 2800)); } } else avBoton('avAccion', ''); if (n.ojo === 0 && Math.abs(AV.x - 73) < 1.6 && AV.y < 7) n.traba = true; };
  n.globo = () => { const p = AV.piso; if (p && p.tx) return [AV.x, AV.y + 2.4, quien[p.o] + ' piensa', p.tx]; if (n.ojo === 0 && AV.x > 71.6 && AV.x < 74.2) return [AV.x, AV.y + 2.4, V[0].n, V[0].muroTxt || 'Para mí, esa ciudad es una pared. ¿Y para el otro?']; return null; };
  n.vuelve = () => avAviso('Mira el borde punteado: ese camino es de la otra mirada.', null, 2600);
  n.meta = () => { if (!n.cofre) { if (!n.av || AV.t - n.av > 4) { n.av = AV.t; avAviso('Falta abrir el cofre.', null, 1800); } return; } reg.add('aventura', { estacion: st.id, item: 'cambios', valor: cambios, detalle: 'cambios de mirada' }); avFinal(st.exito || 'El mismo puerto, dos miradas. Hacían falta las dos para llegar.'); };
  return w; };

// ================== nivel 5: la torre de los años (la libertad no llegó a todos al mismo tiempo) ==================
NIVELES_AV.torre = (st) => {
  const L = LUGARES.villa; const w = mundoAV(L, { tapa: '#cdbb93', cuerpo: '#8a7a5c', mar: -6 }); w.telon('plaza', 60, [-6, -10, -40], 0.1); const n = {}; w.n = n; w.ini = [-3, 0]; w.objetivo = 'Toca la puerta de la república'; w.cpFijo = false; const LE = (st.leyes || []).slice(0, 3); const A0 = st.desde || 1821, U = 0.29; const alt = (a) => (a - A0) * U; const YM = alt(LE.length ? LE[LE.length - 1].a : 1957); w.muro(-20, 0, 1.2, 12, 0xe9dfc8); w.suelo(-20, 22);
  const pu = new THREE.Group(); for (const k of [-1.7, 1.7]) mesh(new THREE.BoxGeometry(0.7, 5, 1.2), 0xf4ecd8, pu, k, 2.5, 0); mesh(new THREE.BoxGeometry(4.6, 0.8, 1.3), 0xf4ecd8, pu, 0, 5.3, 0); const hoja = mesh(new THREE.BoxGeometry(2.7, 4.8, 0.25), 0x6b3f22, pu, 0, 2.4, 0); const rr = rotulo(st.puerta || 'La república', 4.4, { h: 130, fs: 72, f: '#FFC83D' }); rr.position.set(0, 6.2, 0.7); pu.add(rr); pu.position.set(-12, 0, -1.6); w.s.add(pu); let abre = 0;
  const G = (st.personas || []).slice(0, 4); const PJ_ = ['criollo', 'jose', 'maria', 'manuela']; n.g = G.map((p, i) => w.gente(-7.6 + i * 2.1, 0, PJ_[i], p.n, p.t, { r: 1.5, z: -1.3 })); w.matas([[-18, 0], [4, 0], [16, 0]]); w.matas([[-16.6, 0, -2.4, 0.8], [20, 0, -2.4, 1]], 'arbol');
  // torre: la altura es el tiempo
  const X = [8, 12.2, 16.2, 12.2]; let k = 0, y = 1.9; const fin = YM; const mast = mesh(new THREE.BoxGeometry(1.1, YM + 5, 0.8), 0xd8ccb2, w.s, 12.2, (YM + 5) / 2, -2.6); mast.receiveShadow = true; for (let a = A0; a <= A0 + YM / U; a += 10) { const r = rotulo(String(a), 1.7, { h: 220, fs: 130, f: '#fffdf6' }); r.position.set(12.2, alt(a) + 1, -2.1); w.s.add(r); }
  const legY = LE.map((l) => alt(l.a)); while (y < fin - 1.4) { const cerca = legY.find((v) => Math.abs(v - y) < 1.15); if (cerca != null) y = cerca; const an = cerca != null ? 4.2 : (k % 5 === 3 ? 2.6 : 3); w.tabla(X[k % 4], y, an, { c: cerca != null ? 0xc9a227 : 0xb98a52, mueve: cerca == null && k % 6 === 4 ? [1.3, 0, 4.4] : undefined }); if (k % 2) w.reales([[X[k % 4], y]]); if (cerca != null) { const i = legY.indexOf(cerca); ley(i, X[k % 4], y); } k++; y += 2.05; } if (!n['ley' + (LE.length - 1)]) { w.tabla(X[k % 4], fin, 4.6, { c: 0xc9a227 }); ley(LE.length - 1, X[k % 4], fin); }
  function ley(i, x, yy) { if (n['ley' + i]) return; const l = LE[i]; const r = rotulo(l.corto || String(l.a), 2, { h: 300, fs: 80, f: '#fbf4e4', b: '#7A1F2B' }); r.position.set(x, yy + 1.5, 0); w.s.add(r); n['ley' + i] = { l, x, y: yy, r, i }; }
  n.leyes = LE.map((_, i) => n['ley' + i]).filter(Boolean); n.sig = 0; w.minY = -8;
  const pasa = (g, despues) => { AV.quieto = true; AV.mira = [-9.5, 2.6]; g.mudo = true; n.anda = { g, t: AV.t, x: g.x, f: despues }; };
  n.antes = (dt, t) => { const a = n.anda; if (a) { const d = t - a.t; abre = lerp(abre, d > 1.0 && d < 4 ? 1 : 0, 1 - Math.exp(-5 * dt)); if (d > 1.3) { const u = clamp((d - 1.3) / 2.1, 0, 1); a.g.x = lerp(a.x, -12, u); a.g.c.position.x = a.g.x; a.g.c.rotation.y = -1.2; a.g.c.position.z = lerp(-1.3, -2.8, clamp((u - 0.75) / 0.25, 0, 1)); if (u >= 1 && !a.ok) { a.ok = true; a.g.c.visible = false; sfx.ok(); } } if (d > 4.2) { n.anda = null; AV.quieto = false; AV.mira = null; if (a.f) a.f(); } } else abre = lerp(abre, 0, 0.1); hoja.position.x = -abre * 2.3; n.leyes.forEach((q) => { if (!q.off) q.r.rotation.y = 0.45 * Math.sin(t * 1.6); }); };
  // al caer de la torre se vuelve a la tabla más alta, no al piso
  n.paso = () => { if (AV.quieto) { avBoton('avAccion', ''); return; } const pz = AV.piso; if (pz && pz.un && !pz.mueve && pz.y1 > (n.alta || 0)) { n.alta = pz.y1; n.altaX = (pz.x0 + pz.x1) / 2; } if (n.alta > 3 && AV.y < n.alta - 4.5 && !AV.cayendo) { AV.cp = [n.altaX, n.alta]; avCaer(); return; } const anio = Math.min(LE[LE.length - 1].a, Math.round(A0 + Math.max(0, AV.y) / U)); $('rchip').textContent = 'Año ' + anio; if (Math.abs(AV.x + 12) < 2.6 && AV.y < 1 && !n.toco) { avBoton('avAccion', 'Tocar la puerta', () => { n.toco = true; avAviso(st.entra || `Entra ${G[0].n}: tiene propiedad. Los demás esperan.`, null, 3600); pasa(n.g[0], () => { avTexto(st.sube || 'Sube por las leyes que faltan. La altura son los años'); avAviso(st.porque || 'La puerta no se abre para todos. Falta tiempo… y faltan leyes.', false, 3600); }); }); return; }
    const q = n.leyes[n.sig]; if (q && n.toco && Math.abs(q.x - AV.x) < 2 && Math.abs(q.y - AV.y) < 1.2 && AV.piso) { const g = n.g[q.i + 1]; q.off = true; q.r.visible = false; n.sig++; avPuntos(PTS.acierto); AV.cp = [q.x, q.y]; w.cpFijo = true; avReg('ley ' + q.l.a, `¿En qué año pudo pasar ${g ? g.nombre : ''}?`, String(q.l.a), String(q.l.a), true, PTS.acierto); avAviso(`${q.l.a}. ${q.l.t}`, true, 4600); if (g) pasa(g, () => { if (n.sig >= n.leyes.length) avFinal(st.exito || 'La libertad llegó, pero no para todos al mismo tiempo.'); else avTexto(`Esperan ${n.g.slice(n.sig + 1).map((z) => z.nombre).join(' y ')}. ¡Sigue subiendo!`); }); return; } if (q && !n.toco && AV.y > 3) { if (!n.av || AV.t - n.av > 5) { n.av = AV.t; avAviso('Primero toca la puerta, a la izquierda.', null, 2000); } } avBoton('avAccion', ''); };
  return w; };

// ================== versión sin 3D: las mismas decisiones, leídas ==================
function decisionesDe(st) { const D = []; const P = (q, ok, bad, ex, pista) => D.push({ q, ok, bad, ex, pista }); if (st.nivel === 'farol') (st.lenos || []).forEach((l) => P('¿Sirve de leña para 1810? «' + l.t + '»', l.ok ? 'Sí, venía de antes' : 'No, pasó después', [l.ok ? 'No, pasó después' : 'Sí, venía de antes'], l.ex, l.dice)); if (st.nivel === 'rumores') (st.rumores || []).forEach((r) => { const c = (st.docs || []).find((d) => d.id === r.doc); if (c) P('«' + r.t + '»', c.t, st.docs.filter((d) => d !== c).map((d) => d.t), r.ex, r.pista); }); if (st.nivel === 'paramo') (st.pasos || []).forEach((p) => P(`¿Qué pasó después de «${p.antes}»?`, p.ok, [p.no], p.ex, p.pista)); if (st.nivel === 'miradas') { const V = st.miradas || []; V.forEach((v, i) => (v.r || []).slice(0, 3).forEach((t) => { if (!V[1 - i] || !(V[1 - i].r || []).includes(t)) P(`¿Quién pudo pensar esto? «${t}»`, v.n, [V[1 - i].n], v.dice, v.dice); })); } if (st.nivel === 'torre') (st.leyes || []).forEach((l, i) => { const g = (st.personas || [])[i + 1]; if (g) P(`¿En qué año pudo pasar ${g.n}?`, String(l.a), st.leyes.filter((z) => z !== l).map((z) => String(z.a)), l.t, g.t); }); return D; }
function aventura2D(st) { const D = decisionesDe(st); miniAbrir(st, D.length); $('miniInst').textContent = st.regla || ''; $('miniInst').hidden = !st.regla; const b = $('miniBody'); let k = 0; const uno = () => { b.innerHTML = ''; $('miniProg').textContent = `${Math.min(k + 1, D.length)} de ${D.length}`; miniBar(k / Math.max(1, D.length)); if (k >= D.length) { const c = el('div', 'mision'); c.append(el('b', '', 'Lo que mostró el juego'), document.createTextNode(st.cierre || st.exito || '')); const g = btn('Terminar ›', 'big encgo'); g.onclick = () => miniFin(st); b.append(c, g); return; } const d = D[k]; preguntaIntentos(b, { q: d.q, opts: shuffle([d.ok, ...d.bad]), ok: d.ok, ex: d.ex, pista: d.pista, tipo: 'aventura', st, item: 'd' + (k + 1), sigue: () => { k++; uno(); } }); }; uno(); }
// ================== museo: espacio libre para el modelo en pantallas verticales ==================
// La tarjeta del museo ocupa la parte baja de la pantalla. El modelo se centra en el espacio que queda
// entre la barra superior y la tarjeta, y se aleja la cámara si ese espacio es pequeño. La tarjeta se
// puede plegar para ver el modelo más grande.
const MV = { top: 0, bot: 0, h: 0, plegada: false };
function medirMuseoLibre() {
  const h = window.innerHeight; MV.h = h; const tb = $('mTop'), ci = $('mInfo');
  const rt = tb ? tb.getBoundingClientRect() : null; MV.top = rt && rt.height ? rt.bottom + 6 : 56;
  const ri = ci ? ci.getBoundingClientRect() : null; MV.bot = ri && ri.height ? ri.top - 6 : h * 0.6;
  if (MV.bot - MV.top < h * 0.18) MV.bot = MV.top + h * 0.18;
}
function museoLibre(h) {
  if (!MV.h || MV.h !== h) medirMuseoLibre();
  const libre = MV.bot - MV.top, centro = (MV.top + MV.bot) / 2;
  return { off: h / 2 - centro, k: clamp((h * 0.46) / libre, 0.9, 2.0) };
}
function plegarMuseo(v) {
  MV.plegada = !!v; const ci = $('mInfo'), b = $('mFold'); if (!ci || !b) return;
  ci.classList.toggle('plegada', MV.plegada); b.textContent = MV.plegada ? 'Mostrar ▴' : 'Ocultar ▾'; b.setAttribute('aria-label', MV.plegada ? 'Mostrar el texto de la sala' : 'Ocultar el texto para ver el modelo');
  b.setAttribute('aria-expanded', MV.plegada ? 'false' : 'true'); medirMuseoLibre();
}
if ($('mFold')) $('mFold').onclick = () => plegarMuseo(!MV.plegada);
if (typeof ResizeObserver !== 'undefined' && $('mInfo')) { try { new ResizeObserver(() => medirMuseoLibre()).observe($('mInfo')); } catch (e) { /* sin observador */ } }
window.addEventListener('resize', () => { MV.h = 0; });
// ================== museo de la independencia + realidad aumentada ==================
const SITIOS = [
  { id: 'florero', nombre: 'Casa del Florero', lugar: 'Santafé (hoy Bogotá)', fecha: '20 de julio de 1810',
    glb: 'florero', nota: 'El florero está más grande que en la realidad para que lo veas bien.', texto: ['En la esquina de la plaza mayor de Santafé quedaba la tienda del comerciante español José González Llorente. El 20 de julio de 1810 un grupo de criollos fue a pedirle prestado un florero para adornar una cena en honor del comisionado regio Antonio Villavicencio.',
      'La negativa de Llorente fue el pretexto para un tumulto en la plaza. Esa misma noche se formó una Junta de Gobierno y se firmó un acta que todavía reconocía al rey Fernando VII.',
      'Hoy la casa es el Museo de la Independencia – Casa del Florero, en la Plaza de Bolívar de Bogotá.'],
    piensa: '¿Fue el florero la causa de la independencia o solo la chispa? ¿Qué causas venían de antes?' },
  { id: 'sanfelipe', nombre: 'Castillo de San Felipe', lugar: 'Cartagena de Indias', fecha: '1815',
    glb: 'sanfelipe', texto: ['Los españoles levantaron el castillo de San Felipe de Barajas para defender a Cartagena de los ataques por tierra.',
      'Cartagena declaró su independencia absoluta el 11 de noviembre de 1811. En 1815 el ejército de Pablo Morillo sitió la ciudad durante más de tres meses; el hambre y las enfermedades causaron muchas muertes y la ciudad cayó en diciembre.',
      'Por esa resistencia, Cartagena es conocida como la Ciudad Heroica.'],
    piensa: '¿Por qué Morillo empezó la Reconquista por Cartagena y no por Santafé?' },
  { id: 'vargas', nombre: 'Pantano de Vargas', lugar: 'Cerca de Paipa (Boyacá)', fecha: '25 de julio de 1819',
    glb: 'vargas', texto: ['Después de cruzar los Llanos y el páramo de Pisba, el ejército patriota dirigido por Simón Bolívar se enfrentó al ejército realista de José María Barreiro.',
      'Cuando la batalla parecía perdida, una carga de lanceros llaneros dirigida por el coronel Juan José Rondón cambió el resultado.',
      'En el lugar hay hoy un gran monumento a los lanceros. Esta vitrina es un diorama de la batalla, no una copia de ese monumento.'],
    piensa: '¿Qué papel tuvieron los llaneros en la Campaña Libertadora?' },
  { id: 'boyaca', nombre: 'Puente de Boyacá', lugar: 'Boyacá', fecha: '7 de agosto de 1819',
    glb: 'boyaca', nota: 'El puente que se visita hoy es una reconstrucción de 1939. Este modelo se parece a ese.', texto: ['Junto a un pequeño puente sobre el río Teatinos, el ejército patriota de Bolívar y Santander derrotó al de Barreiro, que fue tomado prisionero.',
      'La victoria dejó abierto el camino a Santafé, a donde Bolívar entró el 10 de agosto de 1819.',
      'Cada 7 de agosto Colombia conmemora esta batalla.'],
    piensa: 'Si Boyacá abrió el camino a Santafé, ¿por qué la guerra no terminó ese día?' },
  { id: 'quinta', nombre: 'Quinta de San Pedro Alejandrino', lugar: 'Santa Marta', fecha: '17 de diciembre de 1830',
    glb: 'quinta', texto: ['Era una hacienda con trapiche de caña de azúcar en las afueras de Santa Marta.',
      'Allí murió Simón Bolívar el 17 de diciembre de 1830, enfermo y alejado del poder.',
      'Hoy es un museo y un lugar de memoria que los estudiantes samarios pueden visitar.'],
    piensa: 'Santa Marta fue fiel al rey durante casi toda la guerra. ¿Cómo llegó a guardar la memoria de Bolívar?' },
  { id: 'santamarta', glb: 'santamarta', nombre: 'Santa Marta', lugar: 'Puerto del Caribe', fecha: '1810 a 1823', nota: 'Maqueta imaginada a partir del paisaje real: la bahía, El Morro y la Sierra Nevada. Las casas no están en su sitio exacto.',
    texto: ['En 1810 Santa Marta era un puerto pequeño entre el mar y la Sierra Nevada. Formó una junta el 10 de agosto, pero en diciembre volvió a quedar del lado del rey.',
      'En enero de 1813 la tomaron tropas de Cartagena. El 5 de marzo, unos doscientos indígenas dirigidos por el cacique Antonio Núñez, de Mamatoco, la recuperaron para el rey.',
      'Pasó a los patriotas en noviembre de 1820, después de la batalla de Ciénaga. A comienzos de 1823 una rebelión la devolvió por unos días al bando del rey.'],
    piensa: '¿Por qué dos puertos vecinos, Santa Marta y Cartagena, tomaron caminos distintos?' },
];

function fitModel(g, size = 4.6) {
  const b = new THREE.Box3().setFromObject(g); const s = new THREE.Vector3(); b.getSize(s);
  const k = size / Math.max(s.x, s.z, s.y * 1.1); g.scale.setScalar(k);
  const b2 = new THREE.Box3().setFromObject(g); const c = new THREE.Vector3(); b2.getCenter(c);
  g.position.x -= c.x; g.position.z -= c.z; g.position.y -= b2.min.y; const w = new THREE.Group(); w.add(g); return w;
}
function gableRoof(w, d, h, color, parent, x, y, z) { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.lineTo(-w / 2, 0); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return mesh(g, color, parent, x, y, z); }
function tree(parent, x, z, s = 1, palm = false) { const t = new THREE.Group(); if (palm) { mesh(new THREE.CylinderGeometry(0.08, 0.12, 2.2, 8), 0x8B6B42, t, 0, 1.1, 0); for (let i = 0; i < 6; i++) { const l = mesh(new THREE.ConeGeometry(0.18, 1.3, 4), 0x3E8E57, t, Math.cos(i) * 0.5, 2.2, Math.sin(i) * 0.5); l.rotation.set(Math.sin(i) * 1.2, 0, -Math.cos(i) * 1.2); } } else { mesh(new THREE.CylinderGeometry(0.15, 0.22, 1.3, 8), 0x6B4F2A, t, 0, 0.65, 0); const c = mesh(new THREE.SphereGeometry(1.1, 14, 10), 0x3E8E57, t, 0, 1.8, 0); c.scale.set(1.4, 0.7, 1.4); } t.position.set(x, 0, z); t.scale.setScalar(s); parent.add(t); return t; }
function horse(color, parent, x, z, ry) { const h = new THREE.Group(); const b = mesh(new THREE.CapsuleGeometry(0.42, 1.0, 6, 12), color, h, 0, 1.3, 0); b.rotation.z = Math.PI / 2;
  for (const [lx, lz] of [[0.55, 0.22], [0.55, -0.22], [-0.55, 0.22], [-0.55, -0.22]]) { const l = mesh(new THREE.CylinderGeometry(0.09, 0.08, 1.0, 8), color, h, lx, 0.55, lz); l.rotation.z = lx > 0 ? -0.35 : 0.35; }
  const n = mesh(new THREE.BoxGeometry(0.32, 0.85, 0.3), color, h, 0.85, 1.75, 0); n.rotation.z = -0.6; mesh(new THREE.BoxGeometry(0.62, 0.3, 0.28), color, h, 1.15, 2.08, 0); mesh(new THREE.BoxGeometry(0.5, 0.12, 0.31), 0x2B1B10, h, 0.75, 2.0, 0).rotation.z = -0.6;
  const tl = mesh(new THREE.CylinderGeometry(0.05, 0.12, 0.8, 6), 0x2B1B10, h, -0.95, 1.2, 0); tl.rotation.z = -0.5;
  h.position.set(x, 0, z); h.rotation.y = ry; parent.add(h); return h; }

const BUILD = {
  florero() { const g = new THREE.Group(); mesh(new THREE.BoxGeometry(9, 0.3, 7), 0xBFB6A3, g, 0, 0.15, 0);
    mesh(new THREE.BoxGeometry(5.5, 2.2, 4), 0xF5F1E6, g, -0.6, 1.4, -0.6); mesh(new THREE.BoxGeometry(5.5, 2.0, 4), 0xF5F1E6, g, -0.6, 3.5, -0.6);
    mesh(new THREE.BoxGeometry(5.7, 0.15, 4.2), 0x8B5E34, g, -0.6, 2.5, -0.6);
    const r = gableRoof(4.6, 5.9, 1.2, 0xB4532A, g, -0.6, 4.5, -0.6); r.rotation.y = Math.PI / 2;
    mesh(new THREE.BoxGeometry(5.6, 0.12, 0.9), 0x6B4F2A, g, -0.6, 2.62, 1.85); for (let i = 0; i < 12; i++) mesh(new THREE.BoxGeometry(0.06, 0.7, 0.06), 0x6B4F2A, g, -3.2 + i * 0.47, 3.0, 2.28); mesh(new THREE.BoxGeometry(5.6, 0.08, 0.08), 0x6B4F2A, g, -0.6, 3.35, 2.28);
    for (let i = 0; i < 3; i++) { mesh(new THREE.BoxGeometry(0.8, 1.2, 0.08), 0x1F5132, g, -2.6 + i * 2, 3.6, 1.42); }
    mesh(new THREE.BoxGeometry(1.1, 1.6, 0.08), 0x5B3A1E, g, -0.6, 1.1, 1.42); mesh(new THREE.BoxGeometry(0.9, 1.0, 0.08), 0x1F5132, g, -2.6, 1.4, 1.42); mesh(new THREE.BoxGeometry(0.9, 1.0, 0.08), 0x1F5132, g, 1.4, 1.4, 1.42);
    const pts = [[0, 0], [0.35, 0], [0.5, 0.35], [0.42, 0.9], [0.25, 1.2], [0.32, 1.45], [0, 1.45]].map(([a, b]) => new THREE.Vector2(a, b));
    const v = mesh(new THREE.LatheGeometry(pts, 24), 0x2F6BFF, g, 3.3, 0.3, 1.8); v.scale.setScalar(1.3); mesh(new THREE.TorusGeometry(0.62, 0.06, 6, 24), 0xffffff, g, 3.3, 1.05, 1.8).rotation.x = Math.PI / 2;
    for (const [c, dx, dz] of [[0xE11D48, 0, 0], [0xFFC83D, 0.25, 0.1], [0xF97316, -0.2, 0.15], [0xE11D48, 0.1, -0.25]]) { mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 5), 0x3E8E57, g, 3.3 + dx, 2.4, 1.8 + dz); mesh(new THREE.SphereGeometry(0.2, 10, 8), c, g, 3.3 + dx, 2.85, 1.8 + dz); }
    return fitModel(g); },
  sanfelipe() { const g = new THREE.Group(); const hill = mesh(new THREE.CylinderGeometry(4.6, 5.6, 1.2, 24), 0x6FB35A, g, 0, 0.6, 0);
    const stone = 0xC9B28A; [[7, 1.2, 5.6, 1.8], [5.2, 1.1, 4.2, 2.95], [3.4, 1.0, 2.8, 4.0]].forEach(([w, h, d, y]) => { mesh(new THREE.BoxGeometry(w, h, d), stone, g, 0, y, 0); const n = Math.round(w / 0.6); for (let i = 0; i < n; i++) { const x = -w / 2 + 0.3 + i * (w - 0.6) / (n - 1); mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), 0xB39B72, g, x, y + h / 2 + 0.15, d / 2 - 0.15); mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), 0xB39B72, g, x, y + h / 2 + 0.15, -d / 2 + 0.15); } });
    for (const [x, z] of [[-3.3, 2.6], [3.3, 2.6], [-3.3, -2.6], [3.3, -2.6]]) { mesh(new THREE.CylinderGeometry(0.45, 0.5, 1.6, 10), stone, g, x, 2.0, z); mesh(new THREE.ConeGeometry(0.55, 0.6, 10), 0xA8875A, g, x, 3.1, z); }
    for (let i = 0; i < 3; i++) { const c = mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.9, 10), 0x333333, g, -1.2 + i * 1.2, 2.6, 2.3); c.rotation.x = Math.PI / 2; }
    mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 6), 0x111536, g, 0, 5.2, 0); mesh(new THREE.BoxGeometry(0.7, 0.42, 0.03), 0xFFC83D, g, 0.36, 5.65, 0);
    mesh(new THREE.BoxGeometry(1.2, 0.08, 3), 0xD8C59E, g, 0, 1.25, 3.6).rotation.x = 0.35; return fitModel(g); },
  vargas() { const g = new THREE.Group(); mesh(new THREE.BoxGeometry(9, 0.4, 6.5), 0x7FB069, g, 0, 0.2, 0);
    for (const [x, z, r] of [[-2.5, 1.5, 1.4], [1.8, -1.6, 1.1], [3, 2, 0.9]]) { mesh(new THREE.CylinderGeometry(r, r, 0.05, 20), 0x5FA8E6, g, x, 0.42, z); for (let i = 0; i < 7; i++) mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 4), 0x4D7C3A, g, x + Math.cos(i * 0.9) * r * 0.9, 0.75, z + Math.sin(i * 0.9) * r * 0.9); }
    const hl = mesh(new THREE.SphereGeometry(2.6, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), 0x5E9A4B, g, -2.6, 0.4, -2.4); hl.scale.set(1.2, 0.45, 0.8);
    horse(0x7C4A21, g, -1.0, 0.3, 0.2); horse(0x3B2416, g, 0.4, 1.4, 0.2);
    for (const [hx, hz] of [[-1.0, 0.3], [0.4, 1.4]]) { const r = makeChar(PJ_MUSEO.lancera, g); r.scale.setScalar(0.55); r.position.set(hx + 0.05, 1.25, hz); r.rotation.y = Math.PI / 2 + 0.2; r.userData.legs[0].rotation.z = -0.7; r.userData.legs[1].rotation.z = 0.7; r.userData.arms[1].rotation.set(-1.3, 0, 0.3); }
    for (let i = 0; i < 3; i++) { const s = makeChar({ ...PJ_MUSEO.soldado, shirt: 0xB91C1C }, g); s.scale.setScalar(0.5); s.position.set(2.6 + i * 0.7, 0.4, -0.6 + i * 0.5); s.rotation.y = -Math.PI / 2; }
    mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 6), 0x111536, g, 2.4, 1.2, 1.6); mesh(new THREE.BoxGeometry(0.03, 0.42, 0.7), 0xB91C1C, g, 2.4, 1.75, 1.95);
    return fitModel(g); },
  boyaca() { const g = new THREE.Group(); mesh(new THREE.BoxGeometry(8, 0.5, 5), 0x6FB35A, g, 0, 0.25, 0); mesh(new THREE.BoxGeometry(1.8, 0.1, 5.02), 0x2F7FD1, g, 0, 0.52, 0);
    const arch = new THREE.Shape(); arch.moveTo(-2.4, 0); arch.lineTo(-1.1, 0); arch.absarc(0, 0, 1.1, Math.PI, 0, true); arch.lineTo(2.4, 0); arch.lineTo(2.4, 1.7); arch.lineTo(-2.4, 1.7); arch.lineTo(-2.4, 0);
    const ag = new THREE.ExtrudeGeometry(arch, { depth: 1.4, bevelEnabled: false }); ag.translate(0, 0, -0.7); const a = mesh(ag, 0xE3C89A, g, 0, 0.5, 0); a.rotation.y = Math.PI / 2;
    mesh(new THREE.BoxGeometry(1.6, 0.25, 5.0), 0xF3DDB4, g, 0, 2.32, 0); for (const sx of [-1, 1]) mesh(new THREE.BoxGeometry(0.15, 0.35, 5.0), 0xC9A874, g, sx * 0.72, 2.6, 0);
    const pat = makeChar(PJ_MUSEO.soldado, g); pat.scale.setScalar(0.42); pat.position.set(-0.2, 2.45, 1.6); pat.rotation.y = Math.PI;
    const lan = makeChar(PJ_MUSEO.lancera, g); lan.scale.setScalar(0.42); lan.position.set(0.3, 2.45, 1.0); lan.rotation.y = Math.PI;
    const re = makeChar({ ...PJ_MUSEO.soldado, shirt: 0xB91C1C }, g); re.scale.setScalar(0.42); re.position.set(0, 2.45, -1.6);
    mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.4, 6), 0x111536, g, 0, 3.1, 0); mesh(new THREE.BoxGeometry(0.03, 0.42, 0.7), 0xFFC83D, g, 0, 3.55, 0.36);
    tree(g, -3, -1.6, 0.8); tree(g, 3.1, 1.5, 0.7); return fitModel(g); },
  quinta() { const g = new THREE.Group(); mesh(new THREE.BoxGeometry(10, 0.3, 7), 0x9BD67A, g, 0, 0.15, 0);
    mesh(new THREE.BoxGeometry(6, 1.8, 2.6), 0xFAF7EF, g, -0.8, 1.2, -0.8); const r = gableRoof(3.6, 6.4, 1.1, 0xB4532A, g, -0.8, 2.1, -0.4); r.rotation.y = Math.PI / 2;
    for (let i = 0; i < 7; i++) mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.8, 8), 0xFAF7EF, g, -3.6 + i * 0.95, 1.2, 0.85);
    mesh(new THREE.BoxGeometry(6.2, 0.12, 1.3), 0xC8B79A, g, -0.8, 0.36, 0.5);
    for (let i = 0; i < 4; i++) mesh(new THREE.BoxGeometry(0.6, 0.9, 0.06), 0x1F5132, g, -3.2 + i * 1.6, 1.3, 0.52);
    mesh(new THREE.CylinderGeometry(0.28, 0.42, 3.8, 12), 0x9A4A2E, g, 3.4, 2.2, -1.6); mesh(new THREE.BoxGeometry(1.4, 0.8, 1.2), 0x9A4A2E, g, 3.4, 0.7, -1.6);
    tree(g, 3.3, 1.8, 1.1); tree(g, -4.3, 2.2, 0.9, true); tree(g, -2.6, 2.6, 0.8, true); tree(g, 4.4, -0.2, 0.8, true);
    return fitModel(g); },
};

const museoScene = new THREE.Scene(); museoScene.background = new THREE.Color(0x1B1530); museoScene.fog = new THREE.Fog(0x1B1530, 30, 70);
museoScene.add(new THREE.HemisphereLight(0xffe9c7, 0x2a1a10, 0.9));
{ const d = new THREE.DirectionalLight(0xfff1d6, 0.8); d.position.set(5, 12, 10); museoScene.add(d); }
const GAP = 12;
{ const fl = mesh(new THREE.PlaneGeometry(SITIOS.length * GAP + 40, 40), 0x8B5E34, museoScene, (SITIOS.length - 1) * GAP / 2, 0, 0); fl.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 30; i++) { const s = mesh(new THREE.BoxGeometry(0.05, 0.01, 40), 0x6B4521, museoScene, -18 + i * 3.6, 0.01, 0); }
  mesh(new THREE.BoxGeometry(SITIOS.length * GAP + 40, 14, 0.5), 0x7A1F2B, museoScene, (SITIOS.length - 1) * GAP / 2, 7, -7);
  mesh(new THREE.BoxGeometry(SITIOS.length * GAP + 40, 0.3, 0.6), 0xC9A227, museoScene, (SITIOS.length - 1) * GAP / 2, 1.2, -6.8); }
const vitrinas = SITIOS.map((s, i) => { const x = i * GAP; const ped = new THREE.Group(); ped.position.set(x, 0, 0); museoScene.add(ped);
  mesh(new THREE.CylinderGeometry(2.7, 2.9, 1.3, 32), 0xF3EBDD, ped, 0, 0.65, 0); mesh(new THREE.CylinderGeometry(2.92, 2.92, 0.18, 32), 0xC9A227, ped, 0, 1.2, 0);
  const plaque = mesh(new THREE.BoxGeometry(2.2, 0.55, 0.08), 0x2B1B10, ped, 0, 0.7, 2.86); plaque.rotation.x = -0.15;
  const model = new THREE.Group(); model.position.set(0, 1.3, 0); ped.add(model); let base = null; if (BUILD[s.id]) { base = BUILD[s.id](); model.add(base); }
  const sp = new THREE.SpotLight(0xfff1d6, 120, 30, 0.42, 0.6, 1.3); sp.position.set(x, 11, 6); sp.target.position.set(x, 1.5, 0); museoScene.add(sp, sp.target);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.8), new THREE.MeshBasicMaterial({ color: 0xffffff })); banner.position.set(x, 7.0, -6.7); museoScene.add(banner);
  return { s, ped, model, base, plaque, banner, glb: null }; });
// el modelo de Blender reemplaza al de figuras simples apenas carga
function cargarSala(i) { const v = vitrinas[(i + SITIOS.length) % SITIOS.length]; if (!v || !v.s.glb || v.glb || v.pide || LIGERO) return Promise.resolve(); v.pide = true; return ponerModelo(v.s.glb, v.model, v.s.id === 'santamarta' ? 5.6 : 5.2).then((m) => { v.pide = false; if (!m) return; v.glb = m; if (v.base) v.base.visible = false; const k = vitrinas.indexOf(v); delete M.usdz[k]; if (M.quick && k === M.cur && S.mode === 'museo') prepUSDZ(k); }); }
function plaqueTex(s) { const [cv, g] = cv2d(512, 128); if (!g) return null; g.fillStyle = '#2B1B10'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#C9A227'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116); g.fillStyle = '#FFD66B'; g.font = "800 40px 'Baloo 2', sans-serif"; let n = s.nombre; while (g.measureText(n).width > 470) { g.font = g.font.replace(/\d+px/, (m) => (parseInt(m) - 2) + 'px'); } g.fillText(n, (512 - g.measureText(n).width) / 2, 78); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
function bannerTex(s, i) { const [cv, g] = cv2d(1024, 264); if (!g) return null; g.fillStyle = '#4A1220'; g.fillRect(0, 0, 1024, 264); g.strokeStyle = '#C9A227'; g.lineWidth = 10; g.strokeRect(14, 14, 996, 236);
  g.fillStyle = '#FFD66B'; g.font = "800 40px Nunito, sans-serif"; const t1 = `SALA ${i + 1} · ${s.fecha.toUpperCase()}`; g.fillText(t1, (1024 - g.measureText(t1).width) / 2, 90);
  g.fillStyle = '#ffffff'; g.font = "800 80px 'Baloo 2', sans-serif"; let n = s.nombre; while (g.measureText(n).width > 940) { g.font = g.font.replace(/\d+px/, (m) => (parseInt(m) - 4) + 'px'); } g.fillText(n, (1024 - g.measureText(n).width) / 2, 196);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }

const M = { seen: new Set(), cur: 0, camX: 0, drag: null, rotY: SITIOS.map(() => 0), usdz: {}, xr: false, quick: false };
const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
M.quick = !inFrame && (() => { try { const a = document.createElement('a'); return !!(a.relList && a.relList.supports && a.relList.supports('ar')); } catch (e) { return false; } })();
try { if (!inFrame && navigator.xr && navigator.xr.isSessionSupported) navigator.xr.isSessionSupported('immersive-ar').then((v) => { M.xr = !!v; arHint(); }).catch(() => { }); } catch (e) { }
function arHint() { const h = $('arMode'); if (!h) return; if (inFrame) { h.textContent = 'Aquí verás el modelo en 3D. La realidad aumentada se activa al abrir el juego desde su página web en el celular.'; return; } h.textContent = M.xr ? 'Tu celular puede poner el modelo sobre el piso o la mesa.' : (M.quick ? 'Se abrirá la vista de realidad aumentada de tu iPhone o iPad.' : 'En este equipo no hay anclaje al piso: lo verás sobre la cámara o en 3D.'); }

function openMuseo() { M.seen = new Set(); S.mode = 'museo'; showPanel(['museo']); plegarMuseo(false); M.camX = M.cur * GAP; showSitio(M.cur, true); arHint(); }
function showSitio(i, instant) { M.cur = (i + SITIOS.length) % SITIOS.length; const s = SITIOS[M.cur];
  $('mCount').textContent = `${M.cur + 1}/${SITIOS.length}`; $('mDate').textContent = `${s.lugar} · ${s.fecha}`; $('mTitle').textContent = s.nombre;
  M.part = 0; drawPart(); $('mThink').textContent = s.piensa;
  document.querySelectorAll('#mDots button').forEach((b, k) => b.classList.toggle('on', k === M.cur));
  if (instant) M.camX = M.cur * GAP; if (M.quick && (vitrinas[M.cur].glb || !s.glb)) prepUSDZ(M.cur); cargarSala(M.cur).then(() => { cargarSala(M.cur + 1); cargarSala(M.cur - 1); }); }
function drawPart() { const s = SITIOS[M.cur], n = s.texto.length; if (M.part >= n - 1) M.seen.add(M.cur); $('mText').textContent = s.texto[M.part]; $('mPartN').textContent = `Parte ${M.part + 1} de ${n}`;
  $('mPrevP').disabled = M.part === 0; $('mNextP').hidden = M.part >= n - 1; $('mThinkBox').hidden = M.part < n - 1; $('mNota2').textContent = s.nota || ''; $('mNota2').hidden = !s.nota || M.part < n - 1; }
$('mPrevP').onclick = () => { if (M.part > 0) { M.part--; drawPart(); sfx.tap(); } };
$('mNextP').onclick = () => { if (M.part < SITIOS[M.cur].texto.length - 1) { M.part++; drawPart(); sfx.tap(); } };
function buildDots() { const d = $('mDots'); d.innerHTML = ''; SITIOS.forEach((s, k) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = k + 1; b.setAttribute('aria-label', s.nombre); b.onclick = () => { showSitio(k); sfx.tap(); }; d.appendChild(b); }); }
buildDots();
$('mPrev').onclick = () => { showSitio(M.cur - 1); sfx.tap(); };
$('mNext').onclick = () => { showSitio(M.cur + 1); sfx.tap(); };
canvas.addEventListener('pointerdown', (e) => { if (S.mode === 'museo' || S.mode === 'camar') M.drag = { x: e.clientX, y: e.clientY, r: M.rotY[M.cur], moved: false }; });
window.addEventListener('pointermove', (e) => { if (!M.drag) return; const dx = e.clientX - M.drag.x; if (Math.abs(dx) > 6) M.drag.moved = true; M.rotY[M.cur] = M.drag.r + dx * 0.012; });
window.addEventListener('pointerup', (e) => { if (!M.drag) return; const dx = e.clientX - M.drag.x; if (S.mode === 'museo' && Math.abs(dx) > 90 && Math.abs(e.clientY - M.drag.y) < 60) { M.rotY[M.cur] = M.drag.r; showSitio(M.cur + (dx < 0 ? 1 : -1)); } M.drag = null; });

// copia del modelo para RA: materiales estándar (USDZ y WebXR)
function arModel(i, scale) { const v = vitrinas[i]; const c = (v.glb || v.base || v.model).clone(true); c.visible = true; c.position.set(0, 0, 0); c.rotation.set(0, 0, 0);
  if (!v.glb) c.traverse((o) => { if (o.isMesh) { const conv = (m) => new THREE.MeshStandardMaterial({ color: m.color ? m.color.clone() : new THREE.Color(0xffffff), roughness: 0.85, metalness: 0 }); o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); o.castShadow = false; o.receiveShadow = false; } });
  const w = new THREE.Group(); w.add(c); w.scale.setScalar(scale); return w; }
// sombra suave debajo del modelo para que no parezca flotar
function sombraAR(size) { const [cv, g] = cv2d(128, 128); if (!g) return new THREE.Group(); const q = g.createRadialGradient(64, 64, 18, 64, 64, 64); q.addColorStop(0, 'rgba(0,0,0,.5)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: texOf(cv), transparent: true, depthWrite: false })); m.position.y = -0.01; return m; }
// iPhone: el formato USDZ pide materiales con luz y texturas en lienzo; el color por vértice de las hojas pasa a una paleta
function paraUSDZ(raiz) { raiz.updateMatrixWorld(true); const inv = raiz.matrixWorld.clone().invert(); const out = new THREE.Group(); raiz.traverse((o) => { if (!o.isMesh || !o.visible) return; const g0 = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); const n = g0.attributes.position.count; const P = new Float32Array(n * 3), U = new Float32Array(n * 2); const v = new THREE.Vector3(); const mm = inv.clone().multiply(o.matrixWorld); for (let i = 0; i < n; i++) { v.fromBufferAttribute(g0.attributes.position, i).applyMatrix4(mm); P[i * 3] = v.x; P[i * 3 + 1] = v.y; P[i * 3 + 2] = v.z; }
    let tex = null; const m0 = Array.isArray(o.material) ? o.material[0] : o.material; const col = g0.attributes.color; const uv = g0.attributes.uv;
    if (m0.map && uv) { const im = m0.map.image; const W = Math.min(1024, im.width || 1024); const [cv, g] = cv2d(W, W); g.drawImage(im, 0, 0, W, W); tex = texOf(cv); tex.flipY = m0.map.flipY; for (let i = 0; i < n; i++) { U[i * 2] = uv.getX(i); U[i * 2 + 1] = uv.getY(i); } }
    else if (col) { const N = 16; const [cv, g] = cv2d(N * 8, N * 8); const mapa = new Map(); for (let i = 0; i < n; i++) { const k = [0, 1, 2].map((q) => Math.round(clamp((q === 0 ? col.getX(i) : q === 1 ? col.getY(i) : col.getZ(i)), 0, 1) * 15)).join(','); if (!mapa.has(k) && mapa.size < N * N) { const j = mapa.size; mapa.set(k, j); const c = k.split(',').map((x) => +x / 15); const cc = new THREE.Color().setRGB(c[0], c[1], c[2]); g.fillStyle = '#' + cc.getHexString(); g.fillRect((j % N) * 8, Math.floor(j / N) * 8, 8, 8); } const j = mapa.get(k) || 0; U[i * 2] = ((j % N) + 0.5) / N; U[i * 2 + 1] = (Math.floor(j / N) + 0.5) / N; } tex = texOf(cv); tex.flipY = false; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.computeVertexNormals(); const mt = new THREE.MeshStandardMaterial({ color: tex ? 0xffffff : (m0.color ? m0.color.clone() : 0xffffff), map: tex, roughness: 1, metalness: 0 }); out.add(new THREE.Mesh(g, mt)); }); return out; }
async function prepUSDZ(i) { if (M.usdz[i]) return M.usdz[i]; try { const ex = new USDZExporter(); const scene = new THREE.Scene(); const w = new THREE.Group(); w.add(paraUSDZ(arModel(i, 1))); w.scale.setScalar(0.1); scene.add(w); const buf = await ex.parseAsync(scene, { quickLookCompatible: true, maxTextureSize: 1024 }); M.usdz[i] = URL.createObjectURL(new Blob([buf], { type: 'model/vnd.usdz+zip' })); } catch (e) { M.usdz[i] = null; } return M.usdz[i]; }
const AR_TAM = [['mesa', 0.1], ['grande', 0.42], ['gigante', 1.5]]; // el lado del modelo mide unos 50 cm, 2,2 m y 7,8 m

$('arBtn').onclick = async () => { sfx.tap(); const i = M.cur;
  if (M.xr) { try { await startXR(i); return; } catch (e) { toast('No se pudo abrir la RA; se muestra sobre la cámara', '#E11D48', 2200); } }
  if (M.quick) { const url = await prepUSDZ(i); if (url) { const a = $('arLink'); a.href = url + '#allowsContentScaling=1'; a.click(); return; } }
  startCamAR(i); };

// ---- WebXR (Android con ARCore): anclaje al piso o la mesa ----
let XR = null;
async function startXR(i) {
  const session = await navigator.xr.requestSession('immersive-ar', { requiredFeatures: ['hit-test'], optionalFeatures: ['dom-overlay'], domOverlay: { root: $('arOverlay') } });
  const scene = new THREE.Scene(); scene.add(new THREE.HemisphereLight(0xffffff, 0x666666, 2.2)); const dl = new THREE.DirectionalLight(0xffffff, 1.4); dl.position.set(1, 3, 2); scene.add(dl);
  const ret = new THREE.Mesh(new THREE.RingGeometry(0.08, 0.11, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xFFC83D })); ret.matrixAutoUpdate = false; ret.visible = false; scene.add(ret);
  const model = arModel(i, AR_TAM[0][1]); model.add(sombraAR(7.4)); model.visible = false; scene.add(model);
  XR = { session, scene, ret, model, hit: null, placed: false, tam: 0 };
  S.prevMode = S.mode; S.mode = 'xr'; arUI(i, true);
  renderer.setClearAlpha(0); renderer.xr.enabled = true; renderer.xr.setReferenceSpaceType('local'); await renderer.xr.setSession(session);
  const viewer = await session.requestReferenceSpace('viewer'); XR.hit = await session.requestHitTestSource({ space: viewer });
  session.addEventListener('select', () => { if (XR && XR.ret.visible) { XR.model.position.setFromMatrixPosition(XR.ret.matrix); XR.model.visible = true; XR.placed = true; $('arTip').textContent = 'Camina alrededor. Toca otro punto para moverlo.'; } });
  session.addEventListener('end', () => { renderer.xr.enabled = false; renderer.setClearAlpha(1); XR = null; S.mode = 'museo'; showPanel(['museo']); renderer.setAnimationLoop(loop); });
  renderer.setAnimationLoop((t, frame) => { if (!XR) return; if (frame && XR.hit) { const hits = frame.getHitTestResults(XR.hit); if (hits.length) { const pose = hits[0].getPose(renderer.xr.getReferenceSpace()); XR.ret.visible = true; XR.ret.matrix.fromArray(pose.transform.matrix); } else XR.ret.visible = false; } renderer.render(XR.scene, cam); });
}
// ---- respaldo: modelo sobre la cámara (o solo 3D) ----
const camScene = new THREE.Scene(); camScene.add(new THREE.HemisphereLight(0xffffff, 0x555555, 2.0)); { const d = new THREE.DirectionalLight(0xffffff, 1.3); d.position.set(3, 6, 5); camScene.add(d); }
let camModel = null, camStream = null, camTex = null;
function coverFit(tex, vw, vh) { const sa = window.innerWidth / window.innerHeight, va = vw / vh; tex.repeat.set(1, 1); tex.offset.set(0, 0); if (va > sa) { tex.repeat.x = sa / va; tex.offset.x = (1 - tex.repeat.x) / 2; } else { tex.repeat.y = va / sa; tex.offset.y = (1 - tex.repeat.y) / 2; } }
async function startCamAR(i) { if (camModel) camScene.remove(camModel); camModel = arModel(i, 1); camModel.add(sombraAR(7.4)); camScene.add(camModel); S.mode = 'camar'; arUI(i, false); M.rotY[i] = 0;
  const v = $('arVideo'); v.hidden = true; $('arTip').textContent = 'Arrastra para girar el modelo.';
  if (inFrame || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $('arTip').textContent = 'Vista 3D: arrastra para girar el modelo.'; return; }
  try { camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); v.srcObject = camStream; v.hidden = false; await v.play(); camTex = new THREE.VideoTexture(v); camTex.colorSpace = THREE.SRGBColorSpace; $('arTip').textContent = 'Modelo sobre tu cámara. Arrastra para girarlo.'; }
  catch (e) { $('arTip').textContent = 'Sin acceso a la cámara: se muestra en 3D. Arrastra para girarlo.'; } }
function stopCamAR() { if (camStream) { camStream.getTracks().forEach((t) => t.stop()); camStream = null; } $('arVideo').hidden = true; if (camTex) { camTex.dispose(); camTex = null; } S.mode = 'museo'; showPanel(['museo']); }
function arUI(i, xr) { showPanel(['arOverlay']); $('arName').textContent = SITIOS[i].nombre; $('arTip').textContent = xr ? 'Apunta despacio al piso o a una mesa y toca cuando veas el aro amarillo.' : ''; $('arSize').hidden = !xr; $('arSize').textContent = 'Tamaño grande'; }
$('arClose').onclick = () => { if (S.mode === 'xr' && XR) XR.session.end(); else stopCamAR(); };
const txTam = () => { const n = ((XR ? XR.tam : 0) + 1) % AR_TAM.length; $('arSize').textContent = 'Tamaño ' + AR_TAM[n][0]; };
$('arSize').onclick = () => { if (!XR) return; XR.tam = (XR.tam + 1) % AR_TAM.length; XR.model.scale.setScalar(AR_TAM[XR.tam][1]); txTam(); $('arTip').textContent = XR.tam === 2 ? 'Tamaño gigante: úsalo en el patio o en la cancha.' : 'Camina alrededor. Toca otro punto para moverlo.'; };
$('arRot').onclick = () => { if (S.mode === 'xr' && XR) XR.model.rotation.y += Math.PI / 6; else M.rotY[M.cur] += Math.PI / 6; };

function updateMuseo(dt) { const tx = M.cur * GAP; M.camX = lerp(M.camX, tx, 1 - Math.exp(-4 * dt));
  vitrinas.forEach((v, k) => { if (!M.drag || k !== M.cur) M.rotY[k] += dt * 0.25; v.model.rotation.y = M.rotY[k]; });
  const a = cam.aspect; cam.fov = a < 1 ? 60 : 45; cam.updateProjectionMatrix(); const lib = a < 1 ? museoLibre(window.innerHeight) : null; const d = lib ? 15 * lib.k : 11.5;
  cam.position.set(M.camX, a < 1 ? 6 : 5.4, d); cam.lookAt(M.camX, a < 1 ? 2.6 : 3.1, 0); const w = window.innerWidth, h = window.innerHeight; cam.clearViewOffset();
  if (a < 1) cam.setViewOffset(w, h, 0, lib.off, w, h); else cam.setViewOffset(w, h, w * 0.2, 0, w, h); }
function updateCamAR(dt) { if (!camModel) return; if (!M.drag) M.rotY[M.cur] += dt * 0.3; camModel.rotation.y = M.rotY[M.cur]; cam.fov = 50; cam.updateProjectionMatrix(); cam.clearViewOffset(); const a = cam.aspect; cam.position.set(0, 5.2, a < 1 ? 13 : 9.5); cam.lookAt(0, 1.2, 0); }
// ================== museo como estación ==================
function salirMuseo() {
  const n = M.seen.size; const st = ACTIVE;
  if (st && st.tipo === 'museo' && S.mode === 'museo') {
    if (n > 0) { const tot = SITIOS.length; reg.add('museo', { estacion: st.id, valor: n, detalle: `${n} de ${tot} salas leídas` });
      terminarEstacion(st, { puntos: Math.round(PTS.museo * Math.max(1, n)), estrellas: n >= tot ? 3 : n >= 3 ? 2 : 1, msg: `${n} de ${tot} salas leídas` }); return; }
    toast('Lee al menos una sala hasta el final para ganar la estación', '#1D4ED8', 2600); salirEstacion(st); return;
  }
  irRuta();
}
$('mBack').onclick = () => { sfx.tap(); salirMuseo(); };

// pasarela de la isla de salida a la primera plataforma
if (ESTACIONES.length && !DIORAMA) { const w = mesh(new THREE.BoxGeometry(1.8, 0.5, 3), PLAT, sceneM, RPOS[0][0] / 2, -0.35, 4.7); w.rotation.y = Math.atan2(RPOS[0][0], -7); }

// ================== bucle ==================
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, ((now || performance.now()) - last) / 1000); last = now || performance.now(); S.t += dt;
  if (NO3D) return;
  viewShift();
  if (S.mode === 'login') { updateMenu(dt); renderMenu(); }
  else if (S.mode === 'ruta') { updateRuta(dt); renderer.render(sceneM, cam); }
  else if (S.mode === 'race') { updateRace(dt); renderer.render(sceneR, cam); }
  else if (S.mode === 'puente') { updateBridge(dt); renderer.render(sceneP, cam); }
  else if (S.mode === 'aventura') { updateAventura(dt); if (AV.w) renderer.render(AV.w.s, cam); }
  else if (S.mode === 'mini' && ESC3D) { ESC3D.update(dt); if (ESC3D.render) ESC3D.render(); else renderer.render(ESC3D.scene, cam); }
  else if (S.mode === 'museo') { updateMuseo(dt); renderer.render(museoScene, cam); }
  else if (S.mode === 'camar') { updateCamAR(dt); if (camTex) { const v = $('arVideo'); if (v.videoWidth) coverFit(camTex, v.videoWidth, v.videoHeight); camScene.background = camTex; } else camScene.background = new THREE.Color(0x1B1530); renderer.render(camScene, cam); }
  else { renderer.render(sceneM, cam); }
}
(async () => {
  try { await document.fonts.load("800 64px Nunito"); await document.fonts.load("800 84px 'Baloo 2'"); } catch (e) { }
  try { buildBridge(HECHOS.length ? HECHOS : []); } catch (e) { }
  plats.forEach((p) => { p.estado = ''; });
  try { if (PROG) pintarRuta(); } catch (e) { }
  try { tiles.forEach((t, i) => { const tx = shapeTex(COLORES[i]); if (tx) { t.top.map = tx; t.top.color.set(0xffffff); t.top.needsUpdate = true; } }); } catch (e) { }
  try { vitrinas.forEach((v, i) => { const b = bannerTex(v.s, i); if (b) { v.banner.material.map = b; v.banner.material.needsUpdate = true; } const pq = plaqueTex(v.s); if (pq) v.plaque.material = new THREE.MeshBasicMaterial({ map: pq }); }); } catch (e) { }
  try { if (window.self !== window.top) $('dCsv').hidden = true; } catch (e) { $('dCsv').hidden = true; }
  if (!document.querySelector('.panel:not([hidden])')) showPanel(['menu']);
  renderer.setAnimationLoop(loop);
  window.__AVA_LISTO = true; setTimeout(precargarModelos, 9000);
})();
