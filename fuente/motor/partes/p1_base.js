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
