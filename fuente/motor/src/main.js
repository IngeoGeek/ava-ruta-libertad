import * as THREE from 'three';
import { USDZExporter } from 'three/examples/jsm/exporters/USDZExporter.js';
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
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } return AC; }
function tone(f, d = 0.1, type = 'square', g = 0.06, when = 0) {
  const a = ac(); if (!a) return; const t = a.currentTime + when;
  const o = a.createOscillator(), v = a.createGain(); o.type = type; o.frequency.value = f;
  v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(v).connect(a.destination); o.start(t); o.stop(t + d + 0.02);
}
function noise(d = 0.5, g = 0.15) {
  const a = ac(); if (!a) return; const n = a.createBuffer(1, a.sampleRate * d, a.sampleRate); const ch = n.getChannelData(0);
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

// ================== configuración del ambiente (la escribe el creador) ==================
const CFG = (() => { try { const t = $('ava-config').textContent; return JSON.parse(t); } catch (e) { return {}; } })() || {};
const hex = (s, d = 0x888888) => { if (typeof s === 'number') return s; const m = /^#?([0-9a-f]{6})$/i.exec(String(s || '').trim()); return m ? parseInt(m[1], 16) : d; };
const T = Object.assign({ cielo: '#8FD0FF', agua: '#2F7FD1', principal: '#1E2A78', acento: '#FFC83D', pista1: '#FF5FA2', pista2: '#9B5DE5', plataforma: '#FFC83D', interfaz: '#111536' }, CFG.tema || {});
const SKY = hex(T.cielo, 0x8FD0FF), WATER = hex(T.agua, 0x2F7FD1), PLAT = hex(T.plataforma, 0xFFC83D), PISTA1 = hex(T.pista1, 0xFF5FA2), PISTA2 = hex(T.pista2, 0x9B5DE5), ACENTO = hex(T.acento, 0xFFC83D);
const WATER2 = new THREE.Color(WATER).lerp(new THREE.Color(0xffffff), 0.25).getHex();
const PTS = Object.assign({ acierto: 100, rapidez: 4, calabozo: 30, puente: 150, caida: 30, minimoPuente: 50, lectura: 60, encuesta: 50, museo: 60, item: 20, racha: 5, minijuego: 40, cierre: 60 }, (CFG.gamificacion || {}).puntos || {});
const NIVELES = (((CFG.gamificacion || {}).niveles) || []).filter((n) => n && n.n).map((n) => ({ n: String(n.n), xp: +n.xp || 0 })).sort((a, b) => a.xp - b.xp);
if (!NIVELES.length || NIVELES[0].xp > 0) NIVELES.unshift({ n: 'Inicio', xp: 0 });
const TIPOS_OK = ['encuesta', 'lectura', 'carrera', 'puente', 'museo', 'cestas', 'parejas', 'vf', 'completar', 'cierre'];
// módulos: cada uno con objetivo, material de estudio y sus estaciones. Un ambiente sin módulos se trata como un solo módulo.
const MODS = []; const ESTACIONES = [];
(((CFG.modulos && CFG.modulos.length) ? CFG.modulos : [{ id: 'm1', titulo: '', estaciones: CFG.estaciones || [] }])).forEach((m, k) => {
  if (!m) return; const ests = (m.estaciones || []).filter((e) => e && e.id && TIPOS_OK.includes(e.tipo)); if (!ests.length && !(m.material || []).length) return;
  const mod = { id: String(m.id || 'm' + (k + 1)), n: MODS.length + 1, titulo: String(m.titulo || ''), objetivo: String(m.objetivo || ''), material: (m.material || []).filter((x) => x && (x.texto || x.url || x.titulo || (x.hitos || []).length)), ini: ESTACIONES.length };
  ests.forEach((e) => { e._mod = mod.n - 1; ESTACIONES.push(e); }); mod.fin = ESTACIONES.length - 1; MODS.push(mod); });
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
const sceneR = new THREE.Scene(); lights(sceneR, SKY); sceneR.fog = new THREE.Fog(SKY, 70, 170);
{ const w = mesh(new THREE.PlaneGeometry(600, 600), WATER, sceneR, 0, -12, 0); w.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 50; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.6 + Math.random() * 1.6, 16), new THREE.MeshBasicMaterial({ color: WATER2 })); m.rotation.x = -Math.PI / 2; m.position.set((Math.random() - 0.5) * 160, -11.95, -Math.random() * 140 + 30); sceneR.add(m); }
  for (let i = 0; i < 12; i++) { const g = new THREE.Group(); const n = 3 + Math.floor(Math.random() * 3); for (let k = 0; k < n; k++) mesh(new THREE.SphereGeometry(3 + Math.random() * 3, 14, 10), 0xffffff, g, k * 4 - n * 2, Math.random() * 2, 0); g.position.set((Math.random() - 0.5) * 180, 18 + Math.random() * 20, -60 - Math.random() * 90); sceneR.add(g); }
  const box = (w, h, d, c, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), c, sceneR, x, y, z);
  box(22, 1.4, 10, PLAT, 0, -0.7, 2); box(22.4, 2.2, 10.4, 0x111536, 0, -1.6, 2);
  for (let i = 0; i < 11; i++) box(2, 0.05, 0.8, i % 2 ? 0xffffff : 0x111536, -10 + i * 2, 0.03, -2.4);
  for (let i = 0; i < 7; i++) box(13, 1, 5.1, [PISTA1, PISTA2][i % 2], 0, -0.5, -5.55 - i * 5.1);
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
mesh(new THREE.BoxGeometry(80, 1, 40), WATER, sceneP, 0, -3.2, -5);
for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.3 + Math.random() * 0.9, 14), new THREE.MeshBasicMaterial({ color: WATER2 })); m.rotation.x = -Math.PI / 2; m.position.set((Math.random() - 0.5) * 14, -2.68, (Math.random() - 0.5) * 14 - 2); sceneP.add(m); }
for (const sx of [-1, 1]) { mesh(new THREE.BoxGeometry(30, 4, 40), 0x9BD67A, sceneP, sx * 23.2, -2, -5); mesh(new THREE.BoxGeometry(30, 0.4, 40), 0x6FB35A, sceneP, sx * 23.2, 0.05, -5); }
for (let i = 0; i < 10; i++) { const sx = i % 2 ? 1 : -1; const tr = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.25, 0.3, 2, 8), 0x6B4F2A, tr, 0, 1, 0); mesh(new THREE.SphereGeometry(1.2, 12, 10), 0x3E8E57, tr, 0, 2.6, 0); tr.position.set(sx * (10 + Math.random() * 10), 0, -6 - Math.random() * 14); sceneP.add(tr); }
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
const KIND = { encuesta: { n: 'ENCUESTA', c: 0x2F6BFF, css: '#2F6BFF' }, lectura: { n: 'LECTURA', c: 0x22A35A, css: '#22A35A' }, carrera: { n: 'CARRERA', c: PISTA1, css: '#' + PISTA1.toString(16).padStart(6, '0') }, puente: { n: 'PUENTE DEL TIEMPO', c: 0xC08A4E, css: '#C08A4E' }, museo: { n: 'MUSEO', c: 0x7A1F2B, css: '#7A1F2B' }, cestas: { n: 'CESTAS', c: 0xF97316, css: '#F97316' }, parejas: { n: 'PAREJAS', c: 0x0EA5E9, css: '#0EA5E9' }, vf: { n: 'VERDADERO O FALSO', c: 0xDB2777, css: '#DB2777' }, completar: { n: 'COMPLETAR', c: 0x65A30D, css: '#65A30D' }, cierre: { n: 'CIERRE DEL MÓDULO', c: 0x7C3AED, css: '#7C3AED' } };
const sceneM = new THREE.Scene(); lights(sceneM, SKY, 45); sceneM.fog = new THREE.Fog(SKY, 70, 190);
{ const w = mesh(new THREE.PlaneGeometry(600, 600), WATER, sceneM, 0, -3, 0); w.rotation.x = -Math.PI / 2; w.castShadow = false;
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
const plats = ESTACIONES.map((s, i) => { const g = new THREE.Group(); g.position.set(RPOS[i][0], 0, RPOS[i][1]); sceneM.add(g);
  const side = toon(KIND[s.tipo].c); const top = new THREE.MeshToonMaterial({ gradientMap: grad, color: 0xffffff }); const bot = toon(0x111536);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 1.2, 40), [side, top, bot]); m.position.y = -0.6; m.castShadow = m.receiveShadow = true; m.userData.st = i; g.add(m);
  mesh(new THREE.CylinderGeometry(3.45, 3.45, 0.5, 40), 0x111536, g, 0, -1.25, 0); mesh(new THREE.CylinderGeometry(1.1, 1.4, 2.4, 16), 0x6B4F2A, g, 0, -2.6, 0);
  const flag = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.2, 8), 0x111536, flag, 0, 1.6, 0); mesh(new THREE.BoxGeometry(0.05, 0.9, 1.3), ACENTO, flag, 0, 2.7, 0.65); flag.position.set(2.1, 0, -1.6); flag.visible = false; g.add(flag);
  if (i > 0) { const [px, pz] = RPOS[i - 1]; const dx = RPOS[i][0] - px, dz = RPOS[i][1] - pz; const len = Math.hypot(dx, dz) - 6.2; const w = mesh(new THREE.BoxGeometry(1.8, 0.5, len), PLAT, sceneM, px + dx / 2, -0.35, pz + dz / 2); w.rotation.y = Math.atan2(dx, dz); }
  return { g, m, side, top, flag, estado: '' }; });
const platMeshes = plats.map((p) => p.m);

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
function viewShift() { const w = window.innerWidth, h = window.innerHeight; cam.clearViewOffset();
  if (S.mode === 'race') { if (w / h < 1) cam.setViewOffset(w, h, 0, -h * 0.17, w, h); else cam.setViewOffset(w, h, -w * 0.18, 0, w, h); }
  if (S.mode === 'puente') { if (w / h < 1) cam.setViewOffset(w, h, 0, h * 0.12, w, h); }
  if (S.mode === 'ruta') { if (w / h < 1) cam.setViewOffset(w, h, 0, h * 0.16, w, h); else cam.setViewOffset(w, h, w * 0.18, 0, w, h); } }

// ================== interfaz general ==================
const PANELES = ['menu', 'ruta', 'rMenu', 'stDone', 'enc', 'lect', 'hud', 'qcard', 'calab', 'bridgeUI', 'rankPanel', 'cert', 'pinBox', 'docente', 'museo', 'arOverlay', 'mini', 'estudio', 'progreso'];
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
  if (!hayUrl()) { c.textContent = 'Guardado en este celular'; c.classList.add('off'); return; }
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
{ // podio, aro y banderines
  mesh(new THREE.CylinderGeometry(3, 3.2, 0.6, 40), PLAT, menuScene, 0, -0.3, 0);
  const aro = mesh(new THREE.TorusGeometry(3.05, 0.09, 8, 48), 0x111536, menuScene, 0, 0.01, 0); aro.rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(9, 10, 0.5, 40), 0x7DD87D, menuScene, 0, -0.85, -3);
  const cols = [0xE11D48, 0xFFC83D, 0x2F6BFF, 0x22A35A, 0xFF5FA2, 0xF97316];
  for (let k = 0; k < 15; k++) { const u = k / 14, x = -8 + 16 * u, y = 5.6 - 1.1 * Math.sin(Math.PI * u); const b = mesh(new THREE.ConeGeometry(0.34, 0.75, 3), cols[k % cols.length], menuScene, x, y - 0.38, -4); b.rotation.z = Math.PI; b.rotation.y = Math.PI / 6; }
}
const nubes = []; for (let k = 0; k < 5; k++) { const g = new THREE.Group(); for (const [x, y, r] of [[0, 0, 1.1], [1.1, -0.2, 0.85], [-1.1, -0.25, 0.8], [0.45, 0.45, 0.8]]) mesh(new THREE.SphereGeometry(r, 14, 10), 0xffffff, g, x, y, 0); g.position.set(-16 + k * 8, 7 + (k % 2) * 1.6, -14 - (k % 3) * 3); g.userData.v = 0.35 + (k % 3) * 0.15; menuScene.add(g); nubes.push(g); }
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
  if (player) player.parent && player.parent.remove(player); player = makeChar(pjById(pj).o, sceneM);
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
const TIPO_TXT = { encuesta: 'Encuesta', lectura: 'Lectura', carrera: 'Carrera por colores', puente: 'Puente del tiempo', museo: 'Museo', cestas: 'Cestas', parejas: 'Parejas', vf: 'Verdadero o falso', completar: 'Completar el texto', cierre: 'Cierre del módulo' };
function estrellasTxt(n) { return '★★★'.split('').map((s, k) => (k < n ? '★' : '☆')).join(''); }
function pintarRuta() {
  if (!USER) return; $('rWho').textContent = `${pjById(USER.pj).label} · ${USER.seud}`; pintarXP(); syncChip();
  const dots = $('rDots'); dots.innerHTML = '';
  ESTACIONES.forEach((s, i) => { if (MODS.length > 1 && MODS[s._mod].ini === i) { const sp = document.createElement('span'); sp.className = 'msep'; sp.textContent = 'M' + MODS[s._mod].n; sp.title = MODS[s._mod].titulo; dots.appendChild(sp); }
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'listitem'); const d = PROG.done[s.id];
    b.className = 'sdot' + (d ? ' done' : '') + (!abierta(i) ? ' lock' : '') + (i === CUR ? ' cur' : '');
    b.innerHTML = `<span>${i + 1}</span><small>${d ? estrellasTxt(d.estrellas) : (abierta(i) ? KIND[s.tipo].n.slice(0, 7) : 'BLOQ.')}</small>`; b.setAttribute('aria-label', `${i + 1}. ${s.titulo}`);
    b.onclick = () => elegir(i); dots.appendChild(b); });
  const cur = dots.querySelectorAll('.sdot')[CUR]; if (cur && cur.scrollIntoView) try { cur.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (e) { }
  const s = ESTACIONES[CUR]; if (!s) { $('sTitle').textContent = 'Este ambiente todavía no tiene estaciones'; $('sGo').hidden = true; return; }
  const md = MODS[s._mod]; const conMod = MODS.length > 1 || (md && (md.titulo || md.material.length)); $('sModRow').hidden = !conMod;
  if (conMod) { $('sMod').textContent = `Módulo ${md.n}${md.titulo ? ' · ' + md.titulo : ''}`; $('sStudy').hidden = !(md.material.length || md.objetivo) || bloqueoMedicion(); }
  $('sKind').textContent = `${CUR + 1} · ${KIND[s.tipo].n}`; $('sKind').style.background = KIND[s.tipo].css; $('sKind').style.color = tintaSobre(KIND[s.tipo].css); $('sTitle').textContent = s.titulo || TIPO_TXT[s.tipo];
  const d = PROG.done[s.id]; const go = $('sGo'); go.hidden = false; go.disabled = false; go.classList.toggle('done', !!d);
  const bq = estacionBloqueo(); const bor = s.tipo === 'encuesta' ? borradorDe(PROG, s.encuesta) : null; const reab = s.tipo === 'encuesta' && PROG.reabrir && PROG.reabrir[s.encuesta];
  if (!abierta(CUR)) { $('sInfo').textContent = bq ? `Primero termina «${bq.titulo || 'la prueba inicial'}». Después se abre el resto de la ruta.` : 'Completa las estaciones anteriores para abrir esta.'; go.textContent = 'Bloqueada'; go.disabled = true; }
  else if (bor && conRespuestas(bor)) { const n = Object.keys(bor.ans).length, t = ((encDe(s) || {}).items || []).length; $('sInfo').textContent = `Tienes ${n} de ${t} respuestas guardadas.`; go.textContent = 'Continuar'; }
  else if (d && reab) { $('sInfo').textContent = 'Tu docente autorizó un nuevo intento. El primero queda guardado tal como lo enviaste.'; go.textContent = 'Nuevo intento'; }
  else if (d) { $('sInfo').textContent = `Completada: ${estrellasTxt(d.estrellas)} · ${d.puntos} puntos${s.insignia ? ' · Insignia: ' + s.insignia : ''}`; go.textContent = s.tipo === 'encuesta' ? 'Ya respondida' : 'Repetir'; go.disabled = s.tipo === 'encuesta'; }
  else { $('sInfo').textContent = INFO[s.tipo](s) + (s.insignia ? ` · Gana la insignia «${s.insignia}».` : ''); go.textContent = 'Empezar'; }
  plats.forEach((p, i) => { const e = hecha(i) ? 'done' : (abierta(i) ? 'open' : 'lock'); if (p.estado !== e) { p.estado = e; const tx = platTex(i, e); if (tx) { if (p.top.map) p.top.map.dispose(); p.top.map = tx; p.top.needsUpdate = true; } p.side.color.set(e === 'lock' ? 0x9CA3AF : KIND[ESTACIONES[i].tipo].c); p.flag.visible = e === 'done'; } });
}
const INFO = {
  encuesta: (s) => { const e = (CFG.encuestas || {})[s.encuesta] || {}; return `${(e.items || []).length} preguntas, una por pantalla. Responde con sinceridad.`; },
  lectura: (s) => `${(s.parrafos || []).length} partes cortas para leer o escuchar${s.pregunta ? ', y una pregunta al final' : ''}.`,
  carrera: (s) => `${Math.min(10, (s.preguntas || []).length)} rondas. Corre a la baldosa del color correcto antes de ${s.tiempo || 15} s.`,
  puente: (s) => `Ordena ${Math.min(6, (s.hechos || []).length)} hechos del más antiguo al más reciente y cruza.`,
  museo: () => 'Recorre las salas y lee cada historia hasta el final. Puedes ver los modelos en realidad aumentada.',
  cestas: (s) => `Clasifica ${Math.min(24, (s.items || []).length)} tarjetas en ${(s.cestas || []).length} cestas. Cuantas más seguidas aciertes, más puntos.`,
  parejas: (s) => (s.modo === 'memoria' ? `Juego de memoria: encuentra ${Math.min(8, (s.pares || []).length)} parejas volteando cartas.` : `Une ${Math.min(8, (s.pares || []).length)} parejas de conceptos.`),
  vf: (s) => `${Math.min(15, (s.afirmaciones || []).length)} afirmaciones. Decide si son verdaderas o falsas antes de ${s.tiempo || 15} s.`,
  completar: (s) => `Completa ${partesTexto(String(s.texto || '')).filter((p) => p.h).length} espacios con el banco de palabras.`,
  cierre: (s) => [s.video || (s.diapositivas || []).length ? 'Mira la cápsula de resumen' : '', (s.ideas || []).length ? 'voltea las ideas clave' : '', 'repasa tus errores', s.pensar ? 'responde una pregunta para pensar' : ''].filter(Boolean).join(', ').replace(/^./, (c) => c.toUpperCase()) + '.',
};
$('sStudy').onclick = () => { const s = ESTACIONES[CUR]; if (s) { sfx.tap(); abrirEstudio(s._mod, 'ruta'); } };
function elegir(i) { if (i === CUR) return; sfx.tap(); const from = RPOS[CUR], to = RPOS[i]; CUR = i; if (player && from && to) S.hop = { from, to, t0: S.t, dur: Math.min(1.4, 0.45 + Math.hypot(to[0] - from[0], to[1] - from[1]) * 0.02) }; pintarRuta(); }
function irRuta(instant) { S.mode = 'ruta'; ACTIVE = null; showPanel(['ruta']); pintarRuta(); if (instant) { const [p, l] = camRuta(); camP.set(...p); camL.set(...l); } }
function camRuta() { const [x, z] = RPOS[CUR] || [0, 0]; return camFor([x, 0, z], 15, 10, 0.5); }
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
function salirEstacion(s) { tiempoReg(s.id); reg.add('estacion_salida', { estacion: s.id, segundos: Math.round((Date.now() - (S.stT0 || Date.now())) / 1000) }); voz.stop(); irRuta(); }
$('quit').onclick = () => { if (ACTIVE) salirEstacion(ACTIVE); else irRuta(); };
function terminarEstacion(s, r) {
  const prev = PROG.done[s.id]; const gan = prev ? Math.max(0, r.puntos - prev.puntos) : r.puntos; const lvlAntes = nivel(PROG.xp).i;
  PROG.xp += gan; PROG.done[s.id] = { puntos: Math.max(prev ? prev.puntos : 0, r.puntos), estrellas: Math.max(prev ? prev.estrellas : 0, r.estrellas), veces: (prev ? prev.veces : 0) + 1, fecha: new Date().toISOString() };
  const seg = r.segundos != null ? r.segundos : Math.round((Date.now() - (S.stT0 || Date.now())) / 1000);
  reg.add('estacion_fin', { estacion: s.id, detalle: `${s.tipo}: ${s.titulo || ''}`, puntos: r.puntos, valor: r.estrellas, segundos: seg });
  if (!prev && s.insignia) reg.add('insignia', { estacion: s.id, detalle: s.insignia });
  tiempoReg(s.id); guardarProg(); ACTIVE = null;
  $('dTitle').textContent = r.msg || (r.estrellas === 3 ? '¡Excelente!' : r.estrellas === 2 ? '¡Muy bien!' : '¡Lo lograste!');
  $('dStars').innerHTML = [0, 1, 2].map((k) => (k < r.estrellas ? '<b>★</b>' : '★')).join('');
  $('dPts').textContent = r.puntos; $('dXp').textContent = PROG.xp;
  const bd = $('dBadge'); bd.hidden = !(!prev && s.insignia); if (!bd.hidden) { bd.innerHTML = MEDAL; bd.append(document.createTextNode('Nueva insignia: ' + s.insignia)); }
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
  us.slice(0, 15).forEach((r, i) => { const row = document.createElement('div'); row.className = 'rrow'; if (USER && r.seud === USER.seud && r.codigo === USER.codigo) row.classList.add('me');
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
function startRace(st) {
  RQ = (st.preguntas || []).filter((q) => q && q.q && q.ok).slice(0, 10); RF = (st.fuentes || []).filter((f) => f && f.q && f.ok); S.tlim = clamp(+st.tiempo || 15, 8, 40);
  if (player) player.parent && player.parent.remove(player); player = makeChar(pjById(USER.pj).o, sceneR);
  S.mode = 'race'; S.q = 0; S.score = 0; S.hits = 0; S.rounds = RQ.length; S.fails = 0; S.calabN = 0; setScore();
  S.order = shuffle(RQ.map((_, i) => i)); posP.set(START[0], 0, START[1]); target = null; faceCam = true;
  tiles.forEach((t) => { t.fall = -1; t.rise = -1; t.off = false; t.m.position.y = -0.4; t.m.rotation.set(0, 0, 0); t.m.visible = true; });
  const [p, l] = camFor([0, 0, 0.6], -7.5, 3.2, 2); camP.set(...p); camL.set(...l);
  showPanel(['hud']); $('timer').style.display = ''; $('rchip').innerHTML = `Ronda <span id="rnd">1</span>/${S.rounds}`; S.phase = 'intro'; S.pt = S.t; toast('¡Corre hasta la plataforma!', '#1D4ED8', 1400);
}
function askQuestion() {
  const Q = RQ[S.order[S.q]]; const opts = shuffle([Q.ok, ...(Q.bad || []).filter(Boolean)].slice(0, 4)); S.cur = { Q, opts, okIdx: opts.indexOf(Q.ok) };
  $('qtag').textContent = Q.tag || ''; $('qtag').hidden = !Q.tag; $('qtext').textContent = Q.q; $('rnd').textContent = S.q + 1;
  const box = $('opts'); box.innerHTML = '';
  opts.forEach((o, i) => { const c = COLORES[i]; const b = document.createElement('button'); b.type = 'button'; b.className = 'opt'; b.style.setProperty('--c', c.css); b.innerHTML = `<span class="sw" style="background:${c.css}">${SHAPE_SVG[c.shape]}</span><span class="ot"></span>`; b.querySelector('.ot').textContent = o; b.onclick = () => choose(i); box.appendChild(b); });
  tiles.forEach((t, k) => { t.off = k >= opts.length; });
  S.choice = -1; S.timer = S.tlim; S.lastTick = S.tlim; $('lock').hidden = true; showPanel(['hud', 'qcard']); S.phase = 'ask'; S.pt = S.t; S.askT = S.t;
}
function choose(i) { if (S.phase !== 'ask') return; S.choice = i; sfx.tap(); document.querySelectorAll('#opts .opt').forEach((b, k) => b.classList.toggle('picked', k === i)); target = spotFor(i); faceCam = false; $('lock').hidden = false; }
$('lock').onclick = () => { if (S.phase === 'ask' && S.choice >= 0) reveal(); };
function reveal() {
  S.phase = 'reveal'; S.pt = S.t; const okI = S.cur.okIdx; const right = S.choice === okI; const used = S.t - S.askT;
  document.querySelectorAll('#opts .opt').forEach((b, k) => { b.classList.toggle('dim', k !== okI); b.classList.toggle('good', k === okI); b.disabled = true; });
  $('lock').hidden = true; if (S.cur.Q.ex) $('opts').append(el('div', 'qex', S.cur.Q.ex));
  tiles.forEach((t, k) => { if (k !== okI && !t.off) t.fall = S.t + 0.6; });
  let g = 0;
  if (right) { const bonus = Math.round(clamp(S.timer, 0, S.tlim) * PTS.rapidez); g = PTS.acierto + bonus; S.score += g; S.hits++; setScore(); sfx.ok(); toast(`+${g}  (${PTS.acierto} acierto · ${bonus} rapidez)`, '#16803C', 2200); confT0 = S.t; }
  else { sfx.bad(); toast(S.choice < 0 ? '¡Se acabó el tiempo!' : 'Esa no era…', '#E11D48', 1400); }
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
  const F = RF[(S.calabN - 1) % RF.length]; const opts = shuffle([F.ok, ...(F.bad || []).filter(Boolean)]); S.calab = { F, opts };
  $('csrcBox').hidden = false; $('cSub').textContent = 'Lee la fuente, responde y vuelves a la carrera.'; $('csrc').textContent = F.src || 'Fuente';
  const fr = $('cfrag'); if (F.fragmento && String(F.fragmento).trim()) { fr.textContent = '«' + String(F.fragmento).trim() + '»'; fr.classList.add('real'); } else { fr.textContent = '[Fragmento transcrito del documento: lo agrega la docente]'; fr.classList.remove('real'); }
  $('cq').textContent = F.q;
  opts.forEach((o) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'copt'; b.textContent = o; b.onclick = () => answerCalab(o, b); box.appendChild(b); });
  showPanel(['hud', 'calab']); S.phase = 'calab';
}
function answerCalab(o, btn) {
  if (S.phase !== 'calab') return; const right = o === S.calab.F.ok; S.phase = 'calabDone';
  document.querySelectorAll('#copts .copt').forEach((b) => { b.disabled = true; if (b.textContent === S.calab.F.ok) b.classList.add('good'); });
  if (right) { S.score += PTS.calabozo; setScore(); sfx.ok(); $('cmsg').textContent = `¡Correcto! +${PTS.calabozo} y vuelves a la carrera.`; }
  else { sfx.bad(); btn.classList.add('bad'); $('cmsg').textContent = `La respuesta era: ${S.calab.F.ok}. Vuelves a la carrera.`; }
  if (S.cur && S.cur.Q.ex) $('cmsg').textContent += ` Sobre la ronda: ${S.cur.Q.ex}`;
  reg.add('calabozo', { estacion: ACTIVE.id, pregunta: S.calab.F.q, respuesta: o, correcta: S.calab.F.ok, acierto: right ? 1 : 0, puntos: right ? PTS.calabozo : 0, detalle: S.calab.F.src || '' });
  setTimeout(() => volverCarrera(), S.cur && S.cur.Q.ex ? 1800 + Math.min(4000, S.cur.Q.ex.length * 30) : 1800);
}
function volverCarrera() { if (S.mode !== 'race') return; showPanel(['hud']); S.phase = 'respawn'; S.pt = S.t; posP.set(STANDBY[0], 16, STANDBY[1]); target = null; tiles.forEach((t) => { if (t.fall > 0) t.rise = S.t; }); }
function nextAfterRound() {
  tiles.forEach((t) => { if (t.fall > 0 && t.rise < 0) t.rise = S.t; });
  S.q++; if (S.q >= S.rounds) { S.phase = 'done'; setTimeout(finCarrera, 900); return; }
  S.phase = 'return'; S.pt = S.t; target = STANDBY.slice(); faceCam = false;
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
  if (S.phase === 'intro') { target = STANDBY.slice(); if (Math.hypot(posP.x - STANDBY[0], posP.z - STANDBY[1]) < 0.1) askQuestion(); }
  if (S.phase === 'ask') { S.timer = S.tlim - (t - S.askT); const tl = Math.ceil(S.timer); $('timer').textContent = clamp(tl, 0, S.tlim); $('timer').classList.toggle('hot', S.timer <= 5); if (tl < S.lastTick && tl >= 0) { S.lastTick = tl; if (tl <= 5) sfx.tick(); } if (S.timer <= 0) reveal(); }
  if (S.phase === 'reveal') {
    const d = t - S.pt;
    if (!S.wasRight && S.choice >= 0 && d > 0.6 && S.falling < 0) { S.falling = t; }
    if (S.wasRight && d > (S.cur.Q.ex ? 2.4 + Math.min(4, S.cur.Q.ex.length / 35) : 2.4)) nextAfterRound();
    if (!S.wasRight && S.choice < 0 && d > 1.8) openCalab();
    if (S.falling > 0) { const fd = t - S.falling; posP.y = -10 * fd * fd; if (posP.y < -11.5 && !S.pSplash) { S.pSplash = true; sfx.splash(); splR[4].userData.t0 = t; splR[4].position.set(posP.x, -11.9, posP.z); } if (fd > 1.9) { S.falling = -1; S.pSplash = false; openCalab(); } }
  }
  if (S.phase === 'respawn') { const d = t - S.pt; if (d < 1) posP.y = 16 - 16 * d * d; else { posP.y = 0; nextAfterRound(); } }
  if (S.phase === 'return' && Math.hypot(posP.x - STANDBY[0], posP.z - STANDBY[1]) < 0.1) askQuestion();
  let moving = false;
  if (target && S.falling < 0 && S.phase !== 'respawn') { const dx = target[0] - posP.x, dz = target[1] - posP.z, dist = Math.hypot(dx, dz); const sp = S.phase === 'intro' ? 9 : 8; if (dist > 0.05) { const st = Math.min(dist, sp * dt); posP.x += dx / dist * st; posP.z += dz / dist * st; player.rotation.y = Math.atan2(dx, dz); moving = true; } else { posP.x = target[0]; posP.z = target[1]; } }
  let by = 0;
  if (S.falling > 0) { poseFlail(player, t); player.rotation.x = 0.3; }
  else if (S.phase === 'respawn' && t - S.pt < 1) poseFlail(player, t);
  else if (moving) by = poseRun(player, t);
  else if (S.phase === 'reveal' && S.wasRight) by = poseCheer(player, t);
  else { by = poseIdle(player, t); player.rotation.y = lerp(player.rotation.y, 0, 1 - Math.exp(-6 * dt)); player.rotation.x = 0; }
  if (S.falling < 0 && S.phase !== 'respawn') posP.y = 0;
  player.position.set(posP.x, posP.y + by, posP.z);
  let cp, cl;
  if (S.phase === 'intro') { [cp, cl] = camFor([0, 0, posP.z - 8], 18, 7, 1); }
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
  const [pp, pl] = camFor([0, 0, -1.2], 11.5, 13.5, -0.6); camP.set(...pp); camL.set(...pl);
  $('slots').style.setProperty('--n', n); $('nSlots').textContent = n; $('bTitle').textContent = st.titulo || 'Puente del tiempo';
  showPanel(['hud', 'bridgeUI']); $('timer').style.display = 'none'; $('rchip').textContent = st.titulo ? 'Puente' : 'Nivel 2'; drawBridgeUI();
  toast(st.titulo || 'Puente del tiempo', '#16803C', 1800);
}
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
$('cross').onclick = () => { if (S.phase !== 'build' || S.slots.includes(-1)) return; S.phase = 'walk'; S.walkX = -9.6; S.nextSlot = 0; S.allOk = S.slots.every((pi, k) => pi === k); drawBridgeUI(); sfx.tap(); };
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
        const p = planks[pi]; p.lastX = SLOTX[k]; p.slot = -1; p.fallT = t; S.slots[k] = -1; S.phase = 'fall'; S.pt = t; S.fails++; sfx.bad();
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
  if (S.phase === 'respawnB') { const d = t - S.pt; c.position.set(-9.6, d < 0.6 ? 8 - 8 * (d / 0.6) ** 2 : 0.24, 0); if (d < 0.6) poseFlail(c, t); else poseIdle(c, t); if (d > 0.9) { S.phase = 'build'; drawBridgeUI(); toast('Reacomoda las tablas y vuelve a cruzar', '#1D4ED8', 1800); } }
  if (S.phase === 'won') { c.position.set(9.9, 0.24 + poseCheer(c, t), 0); c.rotation.set(0, -0.3, 0); if (t - S.pt > 2.6 && !S.finalShown) { S.finalShown = true; terminarEstacion(ACTIVE, { puntos: S.score, estrellas: S.fails === 0 ? 3 : S.fails === 1 ? 2 : 1, msg: S.fails ? `Cruzaste con ${S.fails} ${S.fails === 1 ? 'caída' : 'caídas'}` : '¡Cruce perfecto!' }); } }
  const [pp, pl] = camFor([0, 0, -1.2], 11.5, 13.5, -0.6); smoothCam(pp, pl, dt, 2);
}

// ================== ruta en 3D ==================
function updateRuta(dt) {
  const t = S.t; plats.forEach((p, i) => { p.g.position.y = Math.sin(t * 1.2 + i) * 0.12; if (p.flag.visible) p.flag.rotation.y = Math.sin(t * 2 + i) * 0.3; });
  if (player && player.parent === sceneM) {
    const [tx, tz] = RPOS[CUR] || [0, 0]; const base = plats[CUR] ? plats[CUR].g.position.y : 0;
    if (S.hop) { const u = clamp((t - S.hop.t0) / S.hop.dur, 0, 1); const e = ss(0, 1, u); player.position.set(lerp(S.hop.from[0], S.hop.to[0], e), base + 4 * 2.2 * u * (1 - u), lerp(S.hop.from[1], S.hop.to[1], e)); player.rotation.y = Math.atan2(S.hop.to[0] - S.hop.from[0], S.hop.to[1] - S.hop.from[1]); poseFlail(player, t * 0.4); if (u >= 1) S.hop = null; }
    else { player.position.set(tx, base + poseWave(player, t), tz); player.rotation.y = lerp(player.rotation.y, 0, 1 - Math.exp(-5 * dt)); }
  }
  const [p, l] = camRuta(); smoothCam(p, l, dt, 2.2);
}

// ================== minijuegos en pantalla (sin 3D): cestas, parejas, verdadero o falso, completar; carrera y puente en 2D ==================
const MINI = { st: null, t0: 0, puntos: 0, aciertos: 0, total: 0, racha: 0, mejor: 0, iv: null, key: null, busy: false };
const ICO_CESTA = '<svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true"><path d="M5 13h22l-3 13H8z" fill="#fff" stroke="#111536" stroke-width="2" stroke-linejoin="round"/><path d="M10 13l5-8M22 13l-5-8" stroke="#111536" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M9 18h14M10 22h12" stroke="#111536" stroke-width="1.6"/></svg>';
function miniAbrir(st, total) {
  miniStop(); Object.assign(MINI, { st, t0: Date.now(), puntos: 0, aciertos: 0, total: total || 0, racha: 0, mejor: 0, key: null, busy: false });
  S.mode = 'mini'; showPanel(['mini']); const k = KIND[st.tipo]; $('miniKind').textContent = k.n; $('miniKind').style.background = k.css; $('miniKind').style.color = tintaSobre(k.css);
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
      if (ok) { const bonus = Math.round(r * PTS.rapidez); g = PTS.acierto + bonus; MINI.aciertos++; miniSum(g); sfx.ok(); } else miniMal();
      reg.add('carrera', { estacion: st.id, item: 'r' + (k + 1), pregunta: q.q, respuesta: i >= 0 ? opts[i] : '(sin respuesta)', correcta: q.ok, acierto: ok ? 1 : 0, segundos: +((Date.now() - t0) / 1000).toFixed(1), puntos: g, detalle: (q.tag || '') + ' · 2D' });
      res.append(fb(ok, ok ? `¡Correcto! +${g}` : (i < 0 ? '¡Se acabó el tiempo!' : 'Esa no era.'), q.ex || ''));
      if (!ok && F.length) { const b = btn('Ir al Calabozo ›'); b.onclick = () => calabozo(); res.append(b); setTimeout(() => b.focus && b.focus(), 30); }
      else { const b = btn(k < Q.length - 1 ? 'Siguiente ronda ›' : 'Ver resultado ›'); b.onclick = () => { k++; draw(); }; res.append(b); setTimeout(() => b.focus && b.focus(), 30); }
    }
    MINI.key = (e) => { const n = parseInt(e.key, 10); if (!MINI.busy && n >= 1 && n <= opts.length) bs[n - 1].click(); else if (e.key === 'Enter') { const b = res.querySelector('button'); if (b) b.click(); } };
  }
  function calabozo() {
    const f = F[cal++ % F.length]; body.innerHTML = ''; MINI.busy = false; $('miniProg').textContent = 'El Calabozo';
    const box = el('div', 'mcal'); box.append(el('div', 'baloo', '¡Caíste al agua! Responde para volver.'), el('div', 'hint', 'FUENTE PRIMARIA'), el('div', 'baloo', f.src || 'Fuente'));
    const fr = String(f.fragmento || '').trim(); box.append(el('div', 'ph' + (fr ? ' real' : ''), fr ? '«' + fr + '»' : '[Fragmento transcrito del documento: lo agrega la docente]'));
    body.append(box, el('div', 'encq', f.q)); const lo = el('div', 'lopts'); const res = el('div'); body.append(lo, res);
    shuffle([f.ok, ...(f.bad || []).filter(Boolean)]).forEach((o) => { const b = el('button', 'eopt', o); b.type = 'button'; b.onclick = () => { if (MINI.busy) return; MINI.busy = true; const ok = o === f.ok; lo.querySelectorAll('button').forEach((x) => { x.disabled = true; if (x.textContent === f.ok) x.classList.add('on'); }); if (ok) { miniSum(PTS.calabozo); sfx.ok(); } else sfx.bad();
      reg.add('calabozo', { estacion: st.id, pregunta: f.q, respuesta: o, correcta: f.ok, acierto: ok ? 1 : 0, puntos: ok ? PTS.calabozo : 0, detalle: f.src || '' });
      res.append(fb(ok, ok ? `¡Correcto! +${PTS.calabozo}` : `La respuesta era: ${f.ok}.`, '')); const nx = btn(k < Q.length - 1 ? 'Volver a la carrera ›' : 'Ver resultado ›'); nx.onclick = () => { k++; draw(); }; res.append(nx); }; lo.append(b); });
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
      fails++; sfx.bad(); const pi = slots[k]; reg.add('puente', { estacion: st.id, item: 'lugar ' + (k + 1), pregunta: `Lugar ${k + 1}`, respuesta: H[pi].n, correcta: H[k].n, acierto: 0, detalle: '2D' });
      slots[k] = -1; tray.push(pi); draw(); res.append(fb(false, `¡La tabla ${k + 1} se rompió y caíste al río! Esa tabla volvió a la bandeja.`, '')); return; }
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
const estById = (id) => ESTACIONES.find((e) => e.id === id);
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
    texto: ['En la esquina de la plaza mayor de Santafé quedaba la tienda del comerciante español José González Llorente. El 20 de julio de 1810 un grupo de criollos fue a pedirle prestado un florero para adornar una cena en honor del comisionado regio Antonio Villavicencio.',
      'La negativa de Llorente fue el pretexto para un tumulto en la plaza. Esa misma noche se formó una Junta de Gobierno y se firmó un acta que todavía reconocía al rey Fernando VII.',
      'Hoy la casa es el Museo de la Independencia – Casa del Florero, en la Plaza de Bolívar de Bogotá.'],
    piensa: '¿Fue el florero la causa de la independencia o solo la chispa? ¿Qué causas venían de antes?' },
  { id: 'sanfelipe', nombre: 'Castillo de San Felipe', lugar: 'Cartagena de Indias', fecha: '1815',
    texto: ['Los españoles levantaron el castillo de San Felipe de Barajas para defender a Cartagena de los ataques por tierra.',
      'Cartagena declaró su independencia absoluta el 11 de noviembre de 1811. En 1815 el ejército de Pablo Morillo sitió la ciudad durante más de tres meses; el hambre y las enfermedades causaron muchas muertes y la ciudad cayó en diciembre.',
      'Por esa resistencia, Cartagena es conocida como la Ciudad Heroica.'],
    piensa: '¿Por qué Morillo empezó la Reconquista por Cartagena y no por Santafé?' },
  { id: 'vargas', nombre: 'Pantano de Vargas', lugar: 'Cerca de Paipa (Boyacá)', fecha: '25 de julio de 1819',
    texto: ['Después de cruzar los Llanos y el páramo de Pisba, el ejército patriota dirigido por Simón Bolívar se enfrentó al ejército realista de José María Barreiro.',
      'Cuando la batalla parecía perdida, una carga de lanceros llaneros dirigida por el coronel Juan José Rondón cambió el resultado.',
      'En el lugar hay hoy un gran monumento a los lanceros. Esta vitrina es un diorama de la batalla, no una copia de ese monumento.'],
    piensa: '¿Qué papel tuvieron los llaneros en la Campaña Libertadora?' },
  { id: 'boyaca', nombre: 'Puente de Boyacá', lugar: 'Boyacá', fecha: '7 de agosto de 1819',
    texto: ['Junto a un pequeño puente sobre el río Teatinos, el ejército patriota de Bolívar y Santander derrotó al de Barreiro, que fue tomado prisionero.',
      'La victoria dejó abierto el camino a Santafé, a donde Bolívar entró el 10 de agosto de 1819.',
      'Cada 7 de agosto Colombia conmemora esta batalla.'],
    piensa: 'Si Boyacá abrió el camino a Santafé, ¿por qué la guerra no terminó ese día?' },
  { id: 'quinta', nombre: 'Quinta de San Pedro Alejandrino', lugar: 'Santa Marta', fecha: '17 de diciembre de 1830',
    texto: ['Era una hacienda con trapiche de caña de azúcar en las afueras de Santa Marta.',
      'Allí murió Simón Bolívar el 17 de diciembre de 1830, enfermo y alejado del poder.',
      'Hoy es un museo y un lugar de memoria que los estudiantes samarios pueden visitar.'],
    piensa: 'Santa Marta fue fiel al rey durante casi toda la guerra. ¿Cómo llegó a guardar la memoria de Bolívar?' },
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
  const model = BUILD[s.id](); model.position.set(0, 1.3, 0); ped.add(model);
  const sp = new THREE.SpotLight(0xfff1d6, 120, 30, 0.42, 0.6, 1.3); sp.position.set(x, 11, 6); sp.target.position.set(x, 1.5, 0); museoScene.add(sp, sp.target);
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.8), new THREE.MeshBasicMaterial({ color: 0xffffff })); banner.position.set(x, 7.0, -6.7); museoScene.add(banner);
  return { s, ped, model, plaque, banner }; });
function plaqueTex(s) { const [cv, g] = cv2d(512, 128); if (!g) return null; g.fillStyle = '#2B1B10'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#C9A227'; g.lineWidth = 6; g.strokeRect(6, 6, 500, 116); g.fillStyle = '#FFD66B'; g.font = "800 40px 'Baloo 2', sans-serif"; let n = s.nombre; while (g.measureText(n).width > 470) { g.font = g.font.replace(/\d+px/, (m) => (parseInt(m) - 2) + 'px'); } g.fillText(n, (512 - g.measureText(n).width) / 2, 78); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }
function bannerTex(s, i) { const [cv, g] = cv2d(1024, 264); if (!g) return null; g.fillStyle = '#4A1220'; g.fillRect(0, 0, 1024, 264); g.strokeStyle = '#C9A227'; g.lineWidth = 10; g.strokeRect(14, 14, 996, 236);
  g.fillStyle = '#FFD66B'; g.font = "800 40px Nunito, sans-serif"; const t1 = `SALA ${i + 1} · ${s.fecha.toUpperCase()}`; g.fillText(t1, (1024 - g.measureText(t1).width) / 2, 90);
  g.fillStyle = '#ffffff'; g.font = "800 80px 'Baloo 2', sans-serif"; let n = s.nombre; while (g.measureText(n).width > 940) { g.font = g.font.replace(/\d+px/, (m) => (parseInt(m) - 4) + 'px'); } g.fillText(n, (1024 - g.measureText(n).width) / 2, 196);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }

const M = { seen: new Set(), cur: 0, camX: 0, drag: null, rotY: [0, 0, 0, 0, 0], usdz: {}, xr: false, quick: false };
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
  if (instant) M.camX = M.cur * GAP; if (M.quick) prepUSDZ(M.cur); }
function drawPart() { const s = SITIOS[M.cur], n = s.texto.length; if (M.part >= n - 1) M.seen.add(M.cur); $('mText').textContent = s.texto[M.part]; $('mPartN').textContent = `Parte ${M.part + 1} de ${n}`;
  $('mPrevP').disabled = M.part === 0; $('mNextP').hidden = M.part >= n - 1; $('mThinkBox').hidden = M.part < n - 1; }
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
function arModel(i, scale) { const src = vitrinas[i].model; const c = src.clone(true); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0);
  c.traverse((o) => { if (o.isMesh) { const conv = (m) => new THREE.MeshStandardMaterial({ color: m.color ? m.color.clone() : new THREE.Color(0xffffff), roughness: 0.85, metalness: 0 }); o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material); o.castShadow = false; o.receiveShadow = false; } });
  const w = new THREE.Group(); w.add(c); w.scale.setScalar(scale); return w; }
async function prepUSDZ(i) { if (M.usdz[i]) return M.usdz[i]; try { const ex = new USDZExporter(); const scene = new THREE.Scene(); scene.add(arModel(i, 0.12)); const buf = await ex.parseAsync(scene, { quickLookCompatible: true }); M.usdz[i] = URL.createObjectURL(new Blob([buf], { type: 'model/vnd.usdz+zip' })); } catch (e) { M.usdz[i] = null; } return M.usdz[i]; }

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
  const model = arModel(i, 0.12); model.visible = false; scene.add(model);
  XR = { session, scene, ret, model, hit: null, placed: false, big: false };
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
async function startCamAR(i) { if (camModel) camScene.remove(camModel); camModel = arModel(i, 1); camScene.add(camModel); S.mode = 'camar'; arUI(i, false); M.rotY[i] = 0;
  const v = $('arVideo'); v.hidden = true; $('arTip').textContent = 'Arrastra para girar el modelo.';
  if (inFrame || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $('arTip').textContent = 'Vista 3D: arrastra para girar el modelo.'; return; }
  try { camStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false }); v.srcObject = camStream; v.hidden = false; await v.play(); camTex = new THREE.VideoTexture(v); camTex.colorSpace = THREE.SRGBColorSpace; $('arTip').textContent = 'Modelo sobre tu cámara. Arrastra para girarlo.'; }
  catch (e) { $('arTip').textContent = 'Sin acceso a la cámara: se muestra en 3D. Arrastra para girarlo.'; } }
function stopCamAR() { if (camStream) { camStream.getTracks().forEach((t) => t.stop()); camStream = null; } $('arVideo').hidden = true; if (camTex) { camTex.dispose(); camTex = null; } S.mode = 'museo'; showPanel(['museo']); }
function arUI(i, xr) { showPanel(['arOverlay']); $('arName').textContent = SITIOS[i].nombre; $('arTip').textContent = xr ? 'Apunta despacio al piso o a una mesa y toca cuando veas el aro amarillo.' : ''; $('arSize').hidden = !xr; }
$('arClose').onclick = () => { if (S.mode === 'xr' && XR) XR.session.end(); else stopCamAR(); };
$('arSize').onclick = () => { if (!XR) return; XR.big = !XR.big; XR.model.scale.setScalar(XR.big ? 0.45 : 0.12); $('arSize').textContent = XR.big ? 'Tamaño mesa' : 'Tamaño grande'; };
$('arRot').onclick = () => { if (S.mode === 'xr' && XR) XR.model.rotation.y += Math.PI / 6; else M.rotY[M.cur] += Math.PI / 6; };

function updateMuseo(dt) { const tx = M.cur * GAP; M.camX = lerp(M.camX, tx, 1 - Math.exp(-4 * dt));
  vitrinas.forEach((v, k) => { if (!M.drag || k !== M.cur) M.rotY[k] += dt * 0.25; v.model.rotation.y = M.rotY[k]; });
  const a = cam.aspect; cam.fov = a < 1 ? 60 : 45; cam.updateProjectionMatrix(); const lib = a < 1 ? museoLibre(window.innerHeight) : null; const d = lib ? 15 * lib.k : 11.5;
  cam.position.set(M.camX, a < 1 ? 6 : 5.4, d); cam.lookAt(M.camX, a < 1 ? 2.6 : 3.1, 0); const w = window.innerWidth, h = window.innerHeight; cam.clearViewOffset();
  if (a < 1) cam.setViewOffset(w, h, 0, lib.off, w, h); else cam.setViewOffset(w, h, w * 0.2, 0, w, h); }
function updateCamAR(dt) { if (!camModel) return; if (!M.drag) M.rotY[M.cur] += dt * 0.3; camModel.rotation.y = M.rotY[M.cur]; cam.fov = 50; cam.updateProjectionMatrix(); cam.clearViewOffset(); const a = cam.aspect; cam.position.set(0, 4.2, a < 1 ? 12 : 9); cam.lookAt(0, 1.4, 0); }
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
if (ESTACIONES.length) { const w = mesh(new THREE.BoxGeometry(1.8, 0.5, 3), PLAT, sceneM, RPOS[0][0] / 2, -0.35, 4.7); w.rotation.y = Math.atan2(RPOS[0][0], -7); }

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
  window.__AVA_LISTO = true;
})();
