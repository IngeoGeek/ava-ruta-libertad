// Lo que dice Kuntur. Cada frase tiene su voz grabada: si una cambia, hay que volver a grabarla (voces/guion.mjs).
export const DICE = {
  hola: '¡Hola! Soy Kuntur. Primero, crea tu corredor.',
  // presentación de cada juego
  voz: {
    torre: '¡La torre de vidrio! Párate en el vidrio correcto, o caes un piso.', tiempo: '¡El puente de vidrio! Pisa lo que pasó primero: lo demás se rompe.', colores: '¡Al color! Párate en el color de la respuesta.', balancin: '¡El gran balancín! Verdad a un lado, rumor al otro.',
    canoas: '¡Cada cosa a su canoa! Lleva cada mensaje a la canoa que le toca.', mapa: '¡El mapa gigante! Corre hasta el lugar donde pasó. En los círculos no caen cocos.', puertas: '¡Las puertas del Rumor! Solo la respuesta correcta se abre.', faro: '¡La final! Sube al faro antes que la marea, y enciende la luz.',
  },
  // pista para cada manera de pensar
  pista: { C: 'Piensa qué pasó antes. Una causa siempre va antes de lo que produce.', F: 'Mira quién lo dice, cuándo y qué le convenía.', T: 'Ubica primero los años.', P: 'Ponte en su lugar. ¿Qué quería cuidar?', K: 'Pregúntate para quién cambió y para quién no.', A: 'Busca la respuesta que tenga una prueba.' },
  rio: 'El río Magdalena corre hacia el norte. ¡Aprovéchalo!',
  solo: 'Casi todos se fueron al otro lado. Tú miraste la prueba.', fila: 'Que muchos lo digan no lo vuelve verdad.',
  revancha: '¡Revancha! Vuelve lo que se te escapó.',
  primero: '¡Primer lugar!', podio: '¡Subiste al podio!', llego: '¡Lo lograste!',
  faro: '¡El faro se encendió! La memoria le ganó al Olvido.',
  res: ['Vamos por más.', '¡Bien jugado!', '¡Qué partida! Memoria de cóndor.'],
  festival: '¡Festival completo!', reto: '¡Reto completo!',
};
export const FRASES_K = [...new Set(Object.values(DICE).flatMap((x) => (typeof x === 'string' ? [x] : Object.values(x))))];
