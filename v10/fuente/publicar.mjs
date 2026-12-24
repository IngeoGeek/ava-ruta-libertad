// Arma el juego y actualiza la carpeta v10/ que publica GitHub Pages. Uso: npm run publicar
import fs from 'fs'; import path from 'path'; const R = import.meta.dirname, V = path.join(R, '..'); await import('./build.mjs');
fs.cpSync(path.join(R, 'dist/app'), V, { recursive: true }); fs.mkdirSync(path.join(V, 'descargas'), { recursive: true }); fs.cpSync(path.join(R, 'dist/descargas'), path.join(V, 'descargas'), { recursive: true }); console.log('v10/ actualizada');
