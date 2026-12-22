'use strict';
// Mesa interactiva de fuentes. Las imágenes de objetos son dibujos didácticos, no facsímiles.
const CAJAS = [
  [
    0,
    'El equipaje del capitán',
    '¿Qué objeto podría guardar noticias de la crisis de autoridad? Examina el equipaje del capitán.',
    [
      ['florero', 'Florero', 'La forma del objeto no revela por qué se discutía quién debía gobernar.'],
      ['moneda', 'Monedas', 'Indican que circulaba dinero, pero no identifican a quién ejercía el poder.'],
      [
        'libro',
        'Libro de a bordo',
        'Una entrada anterior a 1810 registra la pérdida del trono. Lee la anotación.',
      ],
    ],
  ],
  [
    1,
    'El correo de la imprenta',
    'Abre el envío de Cartagena. Busca la declaración que habla en nombre de una provincia.',
    [
      [
        'libro',
        'Libro de cuentas',
        'Las cuentas del impresor indican cuánto papel compró. No contienen la decisión de la provincia.',
      ],
      [
        'acta',
        'Acta sellada',
        'En el encabezado aparece Cartagena de Indias. La fecha es el 11 de noviembre de 1811.',
      ],
      [
        'mapa',
        'Plano del puerto',
        'El plano muestra el lugar de desembarco, pero no quién declaró la independencia.',
      ],
    ],
  ],
  [
    1,
    'La alforja del correo',
    'Busca un registro que ubique el combate de julio. Un objeto militar, por sí solo, no basta para fecharlo.',
    [
      ['acta', 'Parte fechado', 'El parte del 25 de julio permite situar la batalla de Vargas.'],
      [
        'mapa',
        'Mapa sin fecha',
        'El mapa indica por dónde se puede cruzar la cordillera. No indica cuándo hubo combate.',
      ],
      ['moneda', 'Paga de la tropa', 'La fecha de fabricación de una moneda no es la del día en que se usó.'],
    ],
  ],
  [
    0,
    'El pleito de Mamatoco',
    'Rosa quiere mostrarte qué estaba en disputa. Busca el objeto que permite hablar de los límites de la comunidad.',
    [
      [
        'moneda',
        'Tres monedas',
        'No conocemos al dueño. No hay base para suponer que alguien recibió un pago.',
      ],
      ['florero', 'Vasija', 'El recipiente muestra cómo se almacenaba agua, pero no delimita un terreno.'],
      [
        'mapa',
        'Croquis de linderos',
        'Las líneas marcan tierras en disputa. Pregunta quién intervino y a favor de quién.',
      ],
    ],
  ],
  [
    1,
    'El archivo de las leyes',
    'Busca la norma que podía aplicarse a un nacimiento en 1822.',
    [
      ['acta', 'Ley de 1851', 'Ese documento es posterior. No lo puedes usar como si ya rigiera en 1822.'],
      [
        'libro',
        'Leyes de 1821',
        'El registro incluye una norma para los nacimientos posteriores a su publicación. Averigua a quiénes alcanzaba.',
      ],
      [
        'mapa',
        'Plano de Ciénaga',
        'El mapa ayuda a ubicar la batalla de 1820. Para esta pregunta necesitas una norma.',
      ],
    ],
  ],
];
const TARGET = [2, 1, 0, 2, 1];
function objeto(tipo) {
  return '<img alt="" src="' + ARTE[tipo] + '">';
}
function examine(i) {
  const [, title, desc, objects] = CAJAS[s.m];
  view(
    'Mesa de investigación · Caso ' + pad(s.m + 1),
    title,
    '<p>' +
      desc +
      '</p><div class="tabletop">' +
      objects
        .map(([type, label], j) => '<button data-object="' + j + '">' + objeto(type) + label + '</button>')
        .join('') +
      '</div><div class="note" id="objectInfo" aria-live="polite">Toca los objetos para inspeccionarlos.</div><small>Recreación didáctica. Puedes inspeccionar cuanto quieras.</small>',
    [
      [
        'Leer la pista ' + ico('search'),
        () => {
          s.inspected.push(s.m);
          save();
          clue(i);
        },
      ],
    ],
  );
  let go = $('[data-action]');
  go.disabled = true;
  $$('[data-object]').forEach(
    (b) =>
      (b.onclick = () => {
        const j = +b.dataset.object;
        $$('[data-object]').forEach((z) => z.classList.toggle('sel', z === b));
        $('#objectInfo').textContent = objects[j][2];
        go.disabled = j !== TARGET[s.m];
        sfx(go.disabled ? 360 : 620);
      }),
  );
}
function courtroom() {
  return (
    '<div class="courtroom" aria-hidden="true">' +
    [4, 7, 5]
      .map((id, j) => '<div class="' + (s.court === j ? 'speaks' : '') + '">' + pic(id) + '</div>')
      .join('') +
    '</div>'
  );
}
function perspective() {
  const views = [
    'Desde el muelle oyes noticias que llegan con retraso. Compara la fecha del mensaje con la del hecho.',
    'Desde la campaña, pregúntate quién puede confirmar el recorrido y quién lo cuenta de oídas.',
    'En tu taller decides qué publicar. Lee quién firma antes de convertir sus palabras en un titular.',
    'En la plaza circulan versiones distintas. Averigua de quién viene cada historia.',
    'En dos puertos rivales un mismo cambio puede tener efectos distintos. Compara los intereses en juego.',
    'Un objeto te deja pistas sobre su uso. Para conocer las intenciones de una persona busca también su voz.',
    'Escucha a la comunidad antes de atribuirle una sola postura. ¿Qué estaba en juego para cada familia?',
    'Una noticia viaja de mano en mano. Comprueba el lugar y la fecha antes de entregarla.',
    'En la tropa llegan órdenes de distintas autoridades. Averigua quién da la orden y a quién le conviene.',
  ];
  return '<details><summary>Mirada de tu personaje</summary><p>' + views[s.hero] + '</p></details>';
}
