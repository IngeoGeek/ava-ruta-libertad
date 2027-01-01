// Lo que dice Kuntur. Cada frase tiene su voz grabada: si una cambia, hay que volver a grabarla (voces/guion.mjs).
export const DICE = {
  hola: '¡Hola! Soy Kuntur. Primero, crea tu corredor.',
  // presentación de cada juego
  voz: {
    torre: '¡La torre de vidrio! Párate en el vidrio correcto, o caes un piso.', tiempo: '¡El puente de vidrio! Pisa lo que pasó primero: lo demás se rompe.', colores: '¡Al color! Párate en el color de la respuesta.', balancin: '¡El gran balancín! Verdad a un lado, rumor al otro.',
    canoas: '¡Cada cosa a su canoa! Lleva cada mensaje a la canoa que le toca.', mapa: '¡El mapa gigante! Corre hasta el lugar donde pasó. En los círculos no caen cocos.', puertas: '¡Las puertas del Rumor! Solo la respuesta correcta se abre.', faro: '¡La final! Sube al faro antes que la marea, y enciende la luz.',
  },
  // cuando ya conoce el juego, lo presenta de otra manera
  otra: { torre: '¡Otra vez la torre! Lee bien y pisa firme.', tiempo: '¡El puente! Acuérdate: primero, lo más antiguo.', colores: '¡Al color! Que no te gane el afán.', balancin: '¡El balancín! Antes de creer, piensa.', canoas: '¡A repartir mensajes! Cada uno a su canoa.', mapa: '¡Al mapa! A ver si te ubicas.', puertas: '¡Las puertas! No empujes la primera que veas.', faro: '¡La final! La marea sube, y tú también.' },
  // reacciones durante el juego. En las preguntas sobrias no dice ninguna
  bien: ['¡Eso es!', '¡Muy bien!', '¡Buena esa!', '¡Y con pruebas!', '¡Qué buen ojo!', '¡Así se hace!', '¡Esa la tenías clara!', '¡Ahí es!'],
  racha: ['¡Vas volando!', '¡Qué racha llevas!', '¡De ahí no te baja nadie!', '¡Así vuelan los cóndores!'],
  casi: ['¡Uy, casi!', 'Esa nos engañó. Ya vuelve.', 'No pasa nada. Mira por qué.', 'Por poco. A la próxima sale.', 'Equivocarse también enseña.'],
  agua: ['¡Al agua, patos!', '¡Te tengo!', '¡Arriba, que yo te llevo!', '¡Qué clavado!', '¡Agárrate de mis patas!'],
  ultima: ['¡Última! ¡Con toda!', '¡Queda una sola!', '¡Ya casi, ya casi!'],
  // al abrir el juego, si ya tiene corredor
  volvio: ['¡Volviste! ¿A qué jugamos?', '¡Qué bueno verte! Escoge un juego.', 'Te estaba esperando desde arriba.', '¡Hola otra vez! Hoy vamos a correr.'],
  hoy: 'Este es el juego de hoy: un poco de repaso y algo nuevo.',
  lamina: ['¡Lámina nueva para tu álbum!', '¡Esa lámina te la ganaste!'], pagina: '¡Llenaste una página del álbum!', album: '¡Álbum lleno! Ahora esta historia la cuentas tú.',
  sorpresa: { noche: '¡Sorpresa! Hoy se corre de noche.', tarde: '¡Sorpresa! Se nos hizo tarde: a correr con el atardecer.', cabezones: '¡Sorpresa! Amanecimos cabezones.', copiones: '¡Sorpresa! Todos se copiaron de ti.', tallas: '¡Sorpresa! Unos grandotes y otros chiquiticos.' },
  // pista para cada manera de pensar
  pista: { C: 'Piensa qué pasó antes. Una causa siempre va antes de lo que produce.', F: 'Mira quién lo dice, cuándo y qué le convenía.', T: 'Ubica primero los años.', P: 'Ponte en su lugar. ¿Qué quería cuidar?', K: 'Pregúntate para quién cambió y para quién no.', A: 'Busca la respuesta que tenga una prueba.' },
  rio: 'El río Magdalena corre hacia el norte. ¡Aprovéchalo!',
  solo: 'Casi todos se fueron al otro lado. Tú miraste la prueba.', fila: 'Que muchos lo digan no lo vuelve verdad.',
  revancha: '¡Revancha! Vuelve lo que se te escapó.',
  primero: ['¡Primer lugar!', '¡Llegaste antes que todos!'], podio: ['¡Subiste al podio!', '¡Entre los tres primeros!'], llego: ['¡Lo lograste!', '¡Llegaste! Eso era lo importante.'],
  faro: '¡El faro se encendió! La memoria le ganó al Olvido.',
  res: [['Vamos por más.', 'Cada partida enseña algo.', 'La próxima sale mejor.'], ['¡Bien jugado!', '¡Vas muy bien!', '¡Se nota que piensas!'], ['¡Qué partida! Memoria de cóndor.', '¡Tres estrellas! Eso fue volar alto.', '¡Perfecto! El Rumor no pudo contigo.']],
  festival: '¡Festival completo!', reto: '¡Reto completo!',
};
const aplana = (x) => (typeof x === 'string' ? [x] : Object.values(x).flatMap(aplana));
export const FRASES_K = [...new Set(aplana(DICE))];
