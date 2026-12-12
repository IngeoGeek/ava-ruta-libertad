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
