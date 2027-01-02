// Todo lo que se dice en la V12. Sale de los mismos textos que se ven en pantalla: si un texto cambia, su voz queda pendiente y se graba otra vez.
// Uso: node guion.mjs → escribe guion.json con [archivo, quién, texto de pantalla, texto para la voz]
import { TEMAS } from '../juego/contenido/temas.js'; import { PREG, RUMORES } from '../juego/contenido/preguntas.js'; import { HECHOS } from '../juego/contenido/tiempo.js'; import { SITIOS, LUGARES } from '../juego/contenido/mapa.js'; import { JUEGOS } from '../juego/contenido/clasifica.js'; import { FRASES_K } from '../juego/contenido/kuntur.js'; import { CURIOSIDADES } from '../juego/contenido/base.js'; import { VIDEOS, limpia } from '../juego/contenido/videos.js'; import fs from 'fs';
const L = [], vistos = new Set(), pon = (n, q, t, voz = null) => { if (typeof t !== 'string' || !/\p{L}|\d/u.test(t)) return; const k = q + '|' + t; if (vistos.has(k)) return; vistos.add(k); L.push([n, q, t, voz || t]); };
// una opción suelta se oye mejor con mayúscula y punto
const op = (n, t) => pon(n, 'narra', t, t[0].toUpperCase() + t.slice(1) + (/[.!?…»]$/.test(t) ? '' : '.'));
FRASES_K.forEach((t) => pon(0, 'kuntur', t)); for (const t of ['Es verdad', 'Es un rumor']) op(0, t); pon(0, 'narra', '¿Qué pasó primero?'); Object.values(LUGARES).forEach((l) => op(0, l.n));
for (const t of TEMAS) { const n = t.k; pon(n, 'narra', t.antes); t.tar.forEach(([q, r]) => pon(n, 'narra', `${q} ${r}`)); }
for (const q of PREG) { pon(q.tema, 'narra', q.q); op(q.tema, q.ok); q.no.forEach((t) => op(q.tema, t)); pon(q.tema, 'narra', q.por); }
for (const q of RUMORES) { pon(q.tema, 'narra', q.q); pon(q.tema, 'narra', q.por); }
for (const q of HECHOS) { op(q.tema, q.q); pon(q.tema, 'narra', q.por); pon(q.tema, 'kuntur', q.pi); }
for (const q of SITIOS) { pon(q.tema, 'narra', q.q); pon(q.tema, 'narra', q.por); }
for (const s of JUEGOS) { pon(s.tema, 'kuntur', s.ay); s.c.forEach((t) => op(s.tema, t)); s.it.forEach(([, q, , por]) => { pon(s.tema, 'narra', q); pon(s.tema, 'narra', por); }); }
// en el repaso y la final, las preguntas se arman con dos frases: la entrada va aparte (src/convierte.js las junta)
for (const t of ['¿Verdad o rumor?', '¿Cuándo pasó?', ...JUEGOS.map((s) => s.q)]) pon(0, 'narra', t); for (const t of ['No hay cómo saberlo', 'Ninguna de las dos']) op(0, t); for (const q of HECHOS) op(q.tema, q.y);
// los datos de «¿Sabías que…?» van en su propio archivo: así los demás no cambian y no se vuelven a descargar
for (const d of CURIOSIDADES) pon(6, 'narra', d.x);
// los videos del álbum: un archivo por tema, del v11 al v15
for (const [id, v] of Object.entries(VIDEOS)) for (const [q, t] of v.l) pon(10 + +id[0], q, limpia(t));
fs.writeFileSync(new URL('guion.json', import.meta.url), JSON.stringify(L, null, 0).replace(/\],\[/g, '],\n['));
const c = {}, a = {}; for (const [n, q, t] of L) { (c[q] = c[q] || [0, 0])[0]++; c[q][1] += t.length; (a[n] = a[n] || [0, 0])[0]++; a[n][1] += t.length; }
console.log(`${L.length} frases, ${L.reduce((s, x) => s + x[2].length, 0)} letras`); console.log(Object.entries(c).sort((x, y) => y[1][1] - x[1][1]).map(([k, v]) => `${k} ${v[0]}/${v[1]}`).join(' · ')); console.log('por archivo', Object.entries(a).map(([k, v]) => `v${k} ${v[0]}/${v[1]}`).join(' · '));
