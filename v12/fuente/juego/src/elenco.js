// Quién corre: el personaje que crea cada estudiante y los rivales del festival. Todos son niñas y niños de hoy, con camiseta, tenis y número.
export const CREA = {
  piel: [['clara', 'Piel clara'], ['trigo', 'Piel trigueña'], ['canela', 'Piel canela'], ['cobre', 'Piel cobriza'], ['oscura', 'Piel morena'], ['negra', 'Piel negra']],
  pelo: [['corto', 'Corto'], ['flequillo', 'Capul'], ['cresta', 'Copete'], ['rizos', 'Rizos'], ['afro', 'Afro'], ['rapado', 'Rapado'], ['pegadas', 'Trenzas pegadas'], ['largo', 'Largo'], ['coleta', 'Cola'], ['trenza', 'Una trenza'], ['trenzas', 'Dos trenzas'], ['monios', 'Dos moños']],
  peloC: [['16100E', 'Negro'], ['3A2114', 'Castaño oscuro'], ['6E3E1F', 'Castaño'], ['A5502A', 'Cobrizo'], ['D9A84A', 'Rubio']],
  prenda: { nina: [['corto', 'Pantaloneta'], ['falda', 'Falda'], ['largo', 'Sudadera']], nino: [['corto', 'Pantaloneta'], ['largo', 'Sudadera']] },
  // camiseta, franja, prenda de abajo, tenis
  color: [['FF5D5D', 'FFFFFF', '2A3263', 'FFC93C'], ['19B5C9', 'FFE27A', '1F4E79', 'FF5D5D'], ['FFC93C', '2E86D2', 'C8342B', 'FFFFFF'], ['57B86B', 'FFF6E6', '2F5D3A', 'FF8A3D'], ['EF5FA7', 'FFE27A', '5B3FB0', '6FDCC0'], ['7A5BE0', '8BD346', '2A2350', 'FFC93C'], ['FF8A3D', '2A3263', '1F7A80', 'FFFFFF'], ['FFFFFF', 'FF5D5D', '2E6FA0', '19B5C9']],
  colorN: ['Coral', 'Bahía', 'Sol', 'Monte', 'Flor', 'Uva', 'Mango', 'Nube'],
  diseno: [['liso', 'Lisa'], ['franja', 'Una franja'], ['rayas', 'Rayas'], ['mitad', 'Dos mitades'], ['banda', 'Banda'], ['olas', 'Olas']],
  extra: [['nada', 'Nada', 0], ['gorra', 'Gorra', 0], ['paja', 'Sombrero de paja', 0], ['panoleta', 'Pañoleta', 0], ['gafas', 'Gafas', 0], ['flor', 'Flor', 0], ['cinta', 'Cinta', 0], ['coco', 'Medio coco', 3], ['pina', 'Piña', 7], ['cangrejo', 'Cangrejo', 12], ['mango', 'Mango', 18], ['pez', 'Pez', 25], ['barco', 'Barco de papel', 33], ['sombrilla', 'Sombrilla', 42], ['faro', 'Faro del Morro', 54]],
  baile: [['salto', 'Brincos', 0], ['cumbia', 'Paso de cumbia', 5], ['ola', 'La ola', 15], ['helice', 'Hélice', 30]],
};
export const YO0 = { g: 'nina', piel: 'canela', pelo: 'trenzas', peloC: '16100E', prenda: 'corto', color: 0, diseno: 'franja', extra: 'nada', num: 7 };
const SOMB = ['gorra', 'paja', 'panoleta'];
// un dato guardado que ya no exista vuelve al de fábrica: así nunca aparece un muñeco sin color de piel o sin cabello
const sano = (y) => { const q = { ...YO0, ...y }, vale = (L, v) => L.some((o) => o[0] === v); if (!CREA.prenda[q.g]) q.g = YO0.g; for (const k of ['piel', 'pelo', 'peloC', 'diseno', 'extra']) if (!vale(CREA[k], q[k])) q[k] = YO0[k]; if (!vale(CREA.prenda[q.g], q.prenda)) q.prenda = 'corto'; return q; };
// arma la ficha a partir de lo escogido
export function aprendiz(y, det = 1) {
  const q = sano(y), [ca, fr, ab, te] = CREA.color[q.color] || CREA.color[0], nina = q.g === 'nina', go = ['nada', 'gafas', 'flor'].includes(q.extra) ? null : q.extra, falda = nina && q.prenda === 'falda', num = Math.max(1, Math.min(99, q.num | 0)) || 7;
  return { id: 'c-' + [q.g, q.piel, q.pelo, q.peloC, q.prenda, q.color, q.diseno, q.extra, num, det].join('-'), n: 'Tú', corre: true, det, piel: q.piel, pelo: q.pelo, peloC: q.peloC, cinta: fr === 'FFFFFF' ? te : fr, camisa: ca, franja: fr, diseno: q.diseno, short: ab, falda, largo: q.prenda === 'largo', tenis: te, media: 'FFFFFF', muneq: fr, num, gorro: go, sombC: go === 'paja' ? 'F0CE86' : go === 'gorra' ? ca : fr, sombC2: go === 'paja' ? ca : go === 'gorra' ? fr : go === 'cinta' ? te : ca, gafas: q.extra === 'gafas', flor: q.extra === 'flor' ? (ca === 'EF5FA7' ? 'FFC93C' : 'EF5FA7') : null, pestanas: nina, aretes: nina ? 'F2C14A' : null, alto: 1, animo: 0.85, zapato: null, morral: false };
}
const azar = (L) => L[(Math.random() * L.length) | 0];
const PELO = { nina: ['rizos', 'afro', 'pegadas', 'largo', 'coleta', 'trenza', 'trenzas', 'monios', 'flequillo'], nino: ['corto', 'flequillo', 'cresta', 'rizos', 'afro', 'rapado', 'pegadas'] };
export const azarYo = (es = 0) => { const g = azar(['nina', 'nino']); return { g, piel: azar(CREA.piel)[0], pelo: azar(PELO[g]), peloC: azar(CREA.peloC.slice(0, 4))[0], prenda: azar(CREA.prenda[g])[0], color: (Math.random() * CREA.color.length) | 0, diseno: azar(CREA.diseno)[0], extra: Math.random() < 0.5 ? 'nada' : azar(CREA.extra.filter((x) => x[2] <= es))[0], num: 1 + ((Math.random() * 99) | 0) }; };
export const APODOS = [['Colibrí', 'Manatí', 'Cóndor', 'Jaguar', 'Caimán', 'Tucán', 'Venado', 'Armadillo', 'Delfín', 'Iguana', 'Turpial', 'Puma', 'Nutria', 'Cangrejo', 'Guacamaya', 'Tortuga'], ['veloz', 'valiente', 'de papel', 'del puerto', 'azul', 'de la Sierra', 'con pluma', 'del río', 'audaz', 'del faro']];
// los once rivales del festival. Son siempre los mismos, para que cada uno termine siendo conocido
const R = (n, g, piel, pelo, peloC, prenda, color, diseno, extra, num) => ({ n, y: { g, piel, pelo, peloC, prenda, color, diseno, extra, num } });
export const RIVALES = [
  R('Yeimi', 'nina', 'negra', 'afro', '16100E', 'corto', 2, 'banda', 'flor', 10), R('Toño', 'nino', 'canela', 'cresta', '16100E', 'corto', 1, 'rayas', 'nada', 23), R('Luzma', 'nina', 'trigo', 'coleta', '6E3E1F', 'falda', 4, 'liso', 'cangrejo', 5),
  R('Néider', 'nino', 'oscura', 'rapado', '16100E', 'largo', 3, 'mitad', 'gorra', 99), R('Sami', 'nina', 'cobre', 'trenza', '16100E', 'corto', 6, 'olas', 'pina', 31), R('Beto', 'nino', 'clara', 'flequillo', 'A5502A', 'corto', 5, 'franja', 'pez', 8),
  R('Maye', 'nina', 'canela', 'monios', '3A2114', 'corto', 7, 'rayas', 'nada', 44), R('Kevin', 'nino', 'negra', 'pegadas', '16100E', 'corto', 0, 'mitad', 'cinta', 11), R('Dani', 'nina', 'clara', 'rizos', 'D9A84A', 'corto', 3, 'banda', 'barco', 17),
  R('Chepe', 'nino', 'cobre', 'corto', '16100E', 'corto', 4, 'olas', 'coco', 72), R('Zuly', 'nina', 'oscura', 'pegadas', '16100E', 'largo', 6, 'franja', 'sombrilla', 64),
];
export const GENTE = { kuntur: { id: 'kuntur', n: 'Kuntur', ave: true, alto: 0.86, peloC: '1C2650', animo: 0.85 } };
