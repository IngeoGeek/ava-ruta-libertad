"""Arma motor/src/main.js a partir del piloto (ruta-libertad-piloto) y de las partes nuevas."""
import os, re, sys
PIL = os.environ.get('AVA_PILOTO', '/home/claude/ruta-libertad-piloto/piloto/src/main.js')
AVA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'motor')
L = open(PIL, encoding='utf-8').read().split('\n')
def rng(a, b): return '\n'.join(L[a-1:b])
def part(n): return open(os.path.join(AVA, 'partes', n), encoding='utf-8').read()
def rep(txt, old, new, count=1):
    if old not in txt: sys.exit(f'No encontrado: {old[:70]!r}')
    return txt.replace(old, new) if count == 0 else txt.replace(old, new, count)

p1 = rng(1, 36)
p1 = rep(p1, "import { USDZExporter } from 'three/examples/jsm/exporters/USDZExporter.js';",
  "import { USDZExporter } from 'three/examples/jsm/exporters/USDZExporter.js';\nimport { createRegistro, makeStore } from './registro.js';\nimport { runEncuesta, runLectura, voz, el, speakBtn, preguntasDe } from './ui.js';\nimport { REGLA, ESTADO_TXT, clase, esMedible, versionForma, puntuar, resumen, leerResumen, resumenTxt, pctTxt } from './medicion.mjs';")
p1 = rep(p1, "function shuffle(arr)", "export function _noop() {}\nfunction shuffle(arr)")
p1 = p1.replace("export function _noop() {}\n", "")

ic = next(i for i, l in enumerate(L) if l.startswith('const COLORES')) + 1
ip = next(i for i, l in enumerate(L) if l.startswith('const PERSONAJES')) + 1
colores = rng(ic, ip - 1)   # COLORES y SHAPE_SVG
assert 'const COLORES' in colores, colores[:80]
pjm = rng(ip, ip + 7).replace('const PERSONAJES', 'const PJ_MUSEO')

p4 = rng(85, 125)
for old, new in [("0x8B5E34, head, 0, 0.62", "(o.hatColor ?? 0x8B5E34), head, 0, 0.62"), ("0x8B5E34, head, 0, 0.88", "(o.hatColor ?? 0x8B5E34), head, 0, 0.88"),
                 ("0x111536, head, 0, 1.0, 0)", "(o.hatColor ?? 0x111536), head, 0, 1.0, 0)"),
                 ("0xE8D29A, head, 0, 0.6, 0); mesh(new THREE.SphereGeometry(0.62", "(o.hatColor ?? 0xE8D29A), head, 0, 0.6, 0); mesh(new THREE.SphereGeometry(0.62"),
                 ("Math.PI / 2), 0xE8D29A", "Math.PI / 2), (o.hatColor ?? 0xE8D29A)"),
                 ("0x3B2416, head, 0, 0.66", "(o.hatColor ?? 0x3B2416), head, 0, 0.66"), ("0x3B2416, head, 0, 1.15", "(o.hatColor ?? 0x3B2416), head, 0, 1.15"),
                 ("0xF97316, head, 0, 0.08", "(o.hatColor ?? 0xF97316), head, 0, 0.08"), ("0xF97316, head, 0, 0.95", "(o.hatColor ?? 0xF97316), head, 0, 0.95"),
                 ("0x6B7280, head", "(o.hatColor ?? 0x6B7280), head"), ("0x4B5563, head", "(o.hatColor ?? 0x4B5563), head")]:
    p4 = rep(p4, old, new)
p4 = rep(p4, "  g.userData = { legs, arms, head }; parent.add(g); return g;",
  "  if (o.flag) { const Fl = new THREE.Group(); Fl.position.set(0, -0.62, 0.08); mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.2, 8), 0x6B4F2A, Fl, 0, 0.6, 0); mesh(new THREE.BoxGeometry(0.03, 0.55, 0.85), o.flag, Fl, 0, 1.45, -0.43); arms[1].add(Fl); }\n"
  "  if (o.book) { const Bk = new THREE.Group(); Bk.position.set(0, -0.7, 0.16); mesh(new THREE.BoxGeometry(0.34, 0.44, 0.1), o.book, Bk); mesh(new THREE.BoxGeometry(0.3, 0.4, 0.11), 0xF8FAFC, Bk, 0.03, 0, 0); arms[0].add(Bk); }\n"
  "  extrasPJ(o, g, head, arms);\n"
  "  g.userData = { legs, arms, head }; parent.add(g); return g;")

race = rng(127, 148)
race = rep(race, "lights(sceneR); sceneR.fog = new THREE.Fog(0x8FD0FF, 70, 170);", "lights(sceneR, SKY); sceneR.fog = new THREE.Fog(SKY, 70, 170);")
race = rep(race, "0x2F7FD1, sceneR", "WATER, sceneR")
race = rep(race, "color: 0x5FA8E6", "color: WATER2")
race = rep(race, "0xFFC83D, 0, -0.7, 2)", "PLAT, 0, -0.7, 2)")
race = rep(race, "[0xFF5FA2, 0x9B5DE5][i % 2]", "[PISTA1, PISTA2][i % 2]")
race = re.sub(r"function shapeTex\(c\) \{.*?return t; \}",
  "function shapeTex(c) { const [cv, g] = cv2d(256, 256); if (!g) return null; g.fillStyle = c.css; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#111536'; g.lineWidth = 12; g.strokeRect(6, 6, 244, 244); g.fillStyle = c.fg; g.beginPath();\n"
  "  if (c.shape === 'tri') { g.moveTo(128, 55); g.lineTo(205, 190); g.lineTo(51, 190); } if (c.shape === 'cir') g.arc(128, 128, 70, 0, 6.29); if (c.shape === 'sq') g.rect(63, 63, 130, 130); if (c.shape === 'dia') { g.moveTo(128, 48); g.lineTo(208, 128); g.lineTo(128, 208); g.lineTo(48, 128); }\n"
  "  g.closePath(); g.fill(); return texOf(cv); }", race, flags=re.S)
assert 'cv2d(256, 256)' in race
race = rep(race, "new THREE.MeshToonMaterial({ map: shapeTex(c), gradientMap: grad })", "(() => { const tx = shapeTex(c); return new THREE.MeshToonMaterial({ map: tx, color: tx ? 0xffffff : c.hex, gradientMap: grad }); })()")

mus = rng(375, 557)
mus = mus.replace('PERSONAJES.', 'PJ_MUSEO.')
mus = rep(mus, "const M = { cur: 0,", "const M = { seen: new Set(), cur: 0,")
lines = mus.split('\n')
iq = next(i for i, l in enumerate(lines) if l.startswith('M.quick = !inFrame'))
ifr = next(i for i, l in enumerate(lines) if l.startswith('const inFrame'))
if ifr > iq: lines[iq], lines[ifr] = lines[ifr], lines[iq]
lines = [l for l in lines if not l.startswith("$('museoBtn').onclick") and not l.startswith("$('mBack').onclick")]
mus = '\n'.join(lines)
mus = rep(mus, "function drawPart() { const s = SITIOS[M.cur], n = s.texto.length;", "function drawPart() { const s = SITIOS[M.cur], n = s.texto.length; if (M.part >= n - 1) M.seen.add(M.cur);")
mus = rep(mus, "function openMuseo() { S.mode = 'museo';", "function openMuseo() { M.seen = new Set(); S.mode = 'museo';")
# texturas del museo con lienzo protegido
mus = re.sub(r"function plaqueTex\(s\) \{ const cv = document.createElement\('canvas'\); cv.width = 512; cv.height = 128; const g = cv.getContext\('2d'\);",
             "function plaqueTex(s) { const [cv, g] = cv2d(512, 128); if (!g) return null;", mus)
mus = re.sub(r"function bannerTex\(s, i\) \{ const cv = document.createElement\('canvas'\); cv.width = 1024; cv.height = 264; const g = cv.getContext\('2d'\);",
             "function bannerTex(s, i) { const [cv, g] = cv2d(1024, 264); if (!g) return null;", mus)
mus = rep(mus, "const d = a < 1 ? 15 : 11.5;", "const lib = a < 1 ? museoLibre(window.innerHeight) : null; const d = lib ? 15 * lib.k : 11.5;")
mus = rep(mus, "if (a < 1) cam.setViewOffset(w, h, 0, h * 0.24, w, h);", "if (a < 1) cam.setViewOffset(w, h, 0, lib.off, w, h);")
mus = rep(mus, "function openMuseo() { M.seen = new Set(); S.mode = 'museo'; showPanel(['museo']);", "function openMuseo() { M.seen = new Set(); S.mode = 'museo'; showPanel(['museo']); plegarMuseo(false);")
assert mus.count('cv2d(') == 2, 'texturas del museo sin proteger'
if 'getContext' in mus: print('AVISO: queda getContext en el museo:', [l[:90] for l in mus.split('\n') if 'getContext' in l])

out = '\n'.join([p1, part('p2_config.js'), colores, pjm, part('p3_base.js'), p4, part('p4b_pjextra.js'), race, part('p5_puente.js'), part('p6_ruta.js'),
                 part('p7a_estado.js'), part('p7c_menu.js'), part('p7b_ruta.js'), part('p8_juegos.js'), part('p9_minijuegos.js'), part('p9b_cierre.js'), part('p9c_museo_vista.js'), mus, part('p10_loop.js')])
os.makedirs(os.path.join(AVA, 'src'), exist_ok=True)
open(os.path.join(AVA, 'src', 'main.js'), 'w', encoding='utf-8').write(out)
print('main.js', len(out), 'bytes')
