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
