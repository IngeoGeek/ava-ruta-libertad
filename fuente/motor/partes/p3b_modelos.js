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
