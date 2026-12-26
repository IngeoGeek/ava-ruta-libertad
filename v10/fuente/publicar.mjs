// Arma el juego y actualiza la carpeta v10/ que publica GitHub Pages. Uso: npm run publicar
import fs from 'fs'; import path from 'path'; const R = import.meta.dirname, V = path.join(R, '..'); await import('./build.mjs');
// las voces llevan su huella en el nombre: las que ya no se usan se quitan
const A = path.join(R, 'dist/app'), van = fs.existsSync(path.join(A, 'voces')) ? fs.readdirSync(path.join(A, 'voces')) : []; if (van.length) for (const f of fs.existsSync(path.join(V, 'voces')) ? fs.readdirSync(path.join(V, 'voces')) : []) if (!van.includes(f)) fs.rmSync(path.join(V, 'voces', f));
fs.cpSync(A, V, { recursive: true }); fs.mkdirSync(path.join(V, 'descargas'), { recursive: true }); fs.cpSync(path.join(R, 'dist/descargas'), path.join(V, 'descargas'), { recursive: true }); fs.rmSync(path.join(R, 'voces'), { recursive: true, force: true }); console.log('v10/ actualizada');
