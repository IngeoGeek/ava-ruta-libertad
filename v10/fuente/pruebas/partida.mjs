// Juega la aventura completa. ERR es la proporción de respuestas equivocadas: ERR=0.3 node pruebas/arnes.mjs pruebas/partida.mjs 390 844 1
import { prepara, juega } from './robot.mjs';
export default async function (p) { await prepara(p, { errores: +(process.env.ERR || 0), vel: +(process.env.VEL || 6) }); await juega(p, { max: +(process.env.MAX || 500) }); }
