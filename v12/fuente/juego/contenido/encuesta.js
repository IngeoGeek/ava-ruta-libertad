// «Ayúdanos a mejorar»: encuesta de opinión sobre el juego.
// Escala de acuerdo de cinco opciones, la misma de la «Evaluación del ambiente» de la versión 5 del proyecto.
// Cada frase tiene una sola idea, menos de 20 palabras y está en positivo. E5, P5 y A5 son nuevas en la versión 12: por eso tienen otra clave. na: true deja decir «Todavía no lo he probado».
export const ESCALA = ['Muy en desacuerdo', 'En desacuerdo', 'Ni de acuerdo ni en desacuerdo', 'De acuerdo', 'Muy de acuerdo'];
export const ROLES = [['est', 'Estudiante'], ['doc', 'Docente'], ['fam', 'Familia'], ['otro', 'Otra persona']];
export const DIM = [
  { k: 'E', n: 'Entorno', t: 'El mundo del juego', ic: 'mapa', c: '#2F7FA8', it: [
    ['E1', 'Los lugares de los juegos se ven bien hechos.'],
    ['E2', 'Me gustan los personajes.'],
    ['E3', 'La música y los sonidos animan los juegos.'],
    ['E5', 'La bahía del juego me hizo pensar en Santa Marta.'],
  ] },
  { k: 'P', n: 'Practicidad', t: 'Qué tan fácil es usarlo', ic: 'mano', c: '#D9512A', it: [
    ['P1', 'Aprendí a jugar rápido.'],
    ['P2', 'Fue fácil entender qué tenía que hacer en cada juego.'],
    ['P5', 'Cada juego dura lo justo.'],
    ['P4', 'Los textos se leen bien en la pantalla.'],
  ] },
  { k: 'F', n: 'Funcionalidad', t: 'Cómo funciona', ic: 'ajuste', c: '#1F7A80', it: [
    ['F1', 'El juego abrió sin problemas en mi celular o computador.'],
    ['F2', 'Los controles responden bien cuando los uso.'],
    ['F3', 'El juego se mueve sin trabarse.'],
    ['F4', 'Cuando volví a entrar, mi avance seguía guardado.', true],
    ['F5', 'El juego funcionó bien sin internet.', true],
  ] },
  { k: 'A', n: 'Aprendizaje', t: 'Lo que te llevas', ic: 'libreta', c: '#5B4A86', it: [
    ['A1', 'El juego ayuda a entender mejor la independencia.'],
    ['A2', 'Las preguntas hacen pensar.', true],
    ['A5', 'Volver a ver lo que fallé me ayudó a aprenderlo.', true],
    ['A4', 'Le recomendaría este juego a otra persona.'],
  ] },
];
export const ABIERTAS = [['gusto', '¿Qué fue lo que más te gustó?', 'Por ejemplo: un juego, un personaje, un momento…'], ['cambio', '¿Qué cambiarías o arreglarías?', 'Por ejemplo: algo que no entendiste o que falló…']];
export const FRASES = DIM.flatMap((d) => d.it);
