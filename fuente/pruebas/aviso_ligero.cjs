// Prueba del medidor de cuadros que decide el aviso de modo ligero (sin navegador).
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'motor', 'src', 'main.js'), 'utf8');
const i = src.indexOf('function crearMedidorFps'); const j = src.indexOf('\n(function vigilarFps', i);
const crearMedidorFps = eval('(' + src.slice(i, j) + ')');
let fallos = 0; const ok = (c, m) => { console.log((c ? 'OK  ' : 'FALLA ') + m); if (!c) fallos++; };
// sim: lista de [duración del tramo en ms, ms por cuadro, activo]
function sim(tramos) { const m = crearMedidorFps(); let t = 1000, avisoEn = null;
  for (const [dur, paso, act] of tramos) { const fin = t + dur; while (t < fin) { t += paso; if (m.cuadro(t, act) && avisoEn === null) avisoEn = t; } }
  return avisoEn; }
ok(sim([[60000, 16.7, true]]) === null, '60 cuadros por segundo durante 60 s: sin aviso');
ok(sim([[60000, 33, true]]) === null, '30 cuadros por segundo: sin aviso');
const lento = sim([[60000, 100, true]]); ok(lento !== null && lento - 1000 <= 16000, '10 cuadros por segundo: aviso en unos 15 s (' + (lento && Math.round((lento - 1000) / 1000)) + ' s)');
ok(sim([[30000, 1000, true]]) === null, 'pestaña frenada a 1 cuadro por segundo: sin aviso');
ok(sim(Array.from({ length: 12 }, () => [[3000, 16.7, true], [2000, 2000, true]]).flat()) === null, '60 cuadros por segundo con pausas de 2 s cada 3 s: sin aviso');
ok(sim([[30000, 100, false]]) === null, 'cuadros lentos sin foco o fuera de la ruta: sin aviso');
ok(sim([[60000, 300, true]]) !== null, '3 cuadros por segundo con foco: aviso');
ok(sim([[2500, 100, true], [1000, 16.7, false], [2500, 100, true], [1000, 16.7, false], [2500, 100, true]]) === null, 'lentitud cortada por pérdida de foco: no suma');
console.log(fallos ? 'FALLOS ' + fallos : 'TODO OK'); process.exit(fallos ? 1 : 0);
