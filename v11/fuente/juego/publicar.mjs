// Arma el juego y actualiza la carpeta v11/ que publica GitHub Pages. Uso: npm run publicar
import fs from 'fs'; import path from 'path'; const R = import.meta.dirname, V = path.join(R, '../..'); if (!fs.existsSync(path.join(V, 'version.json'))) throw new Error('Se corre dentro del repositorio, en v11/fuente/juego'); await import('./build.mjs');
// las voces llevan su huella en el nombre: las que ya no se usan se quitan
const A = path.join(R, 'dist/app'), lee = (d) => (fs.existsSync(d) ? fs.readdirSync(d) : []), van = lee(path.join(A, 'voces')); if (van.length) for (const f of lee(path.join(V, 'voces'))) if (!van.includes(f)) fs.rmSync(path.join(V, 'voces', f));
fs.cpSync(A, V, { recursive: true }); fs.cpSync(path.join(R, 'dist/descargas'), path.join(V, 'descargas'), { recursive: true }); fs.rmSync(path.join(R, 'voces'), { recursive: true, force: true }); console.log('v11/ actualizada');
