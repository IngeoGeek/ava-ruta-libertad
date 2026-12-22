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
  const cv = document.createElement('canvas');
  cv.width = 52;
  cv.height = 48;
  const c = cv.getContext('2d');
  const r = (x, y, w, h, col) => {
      c.fillStyle = col;
      c.fillRect(x, y, w, h);
    },
    d = '#422d25',
    b = '#a34a31',
    t = '#ffc76c',
    p = '#ffe2a2',
    l = '#fff2c8',
    az = '#2d7883';
  r(7, 39, 39, 3, '#29170566');
  if (tipo === 'libro') {
    r(10, 5, 32, 36, d);
    r(12, 7, 28, 32, b);
    r(14, 36, 26, 3, l);
    r(14, 37, 26, 1, t);
    r(10, 5, 4, 34, '#732f24');
    r(16, 8, 1, 26, t);
    r(19, 10, 18, 12, d);
    r(20, 11, 16, 10, t);
    r(22, 13, 12, 6, b);
    r(25, 15, 6, 2, l);
    r(29, 35, 4, 9, '#cb3826');
    for (let i = 0; i < 4; i++) r(10, 9 + i * 7, 4, 2, t);
  } else if (tipo === 'acta' || tipo === 'mapa') {
    r(10, 6, 32, 35, d);
    r(11, 7, 29, 33, p);
    r(12, 7, 3, 32, t);
    for (const y of [5, 36]) {
      r(7, y, 36, 6, d);
      r(8, y + 1, 34, 4, t);
      r(10, y + 1, 29, 2, l);
    }
    if (tipo === 'acta') {
      for (let i = 0; i < 5; i++) r(16, 14 + i * 4, [18, 20, 14, 19, 8][i], 1, '#935431');
      r(31, 31, 5, 13, b);
      r(38, 31, 4, 12, '#de4831');
      r(30, 26, 12, 10, d);
      r(28, 28, 16, 6, d);
      r(31, 27, 10, 8, b);
      r(29, 29, 14, 4, '#d94a30');
      r(34, 29, 4, 3, t);
    } else {
      for (let i = 0; i < 24; i++) {
        r(Math.floor(22 + Math.sin(i * 0.3) * 4), 11 + i, 4, 1, az);
        if (i % 4 === 0) r(14 + i, 30 - Math.floor(i * 0.5), 2, 2, b);
      }
      for (let a = 0; a < 9; a++) {
        r(29 + a, 13 + a, 2, 2, b);
        r(37 - a, 13 + a, 2, 2, b);
      }
    }
  } else if (tipo === 'moneda') {
    for (let [x, y] of [
      [6, 34],
      [6, 28],
      [6, 22],
      [6, 16],
      [21, 36],
      [21, 30],
      [21, 24],
      [30, 36],
    ]) {
      r(x, y, 16, 6, d);
      r(x + 1, y + 1, 14, 4, '#d97d20');
      r(x + 1, y, 14, 2, t);
      r(x + 3, y - 1, 10, 2, l);
      r(x + 3, y + 2, 2, 2, '#fcd755');
    }
  } else {
    for (let i = 0; i < 34; i++) {
      let w =
        i < 3
          ? 10
          : i < 10
            ? 6
            : i < 16
              ? 6 + (i - 10) * 1.5
              : i > 29
                ? 8
                : Math.round(15 - (i - 18) ** 2 * 0.05);
      r(26 - w, 6 + i, w * 2, 1, d);
      r(27 - w, 6 + i, w * 2 - 2, 1, i < 2 || [12, 13, 16, 27, 28, 32].includes(i) ? az : p);
      r(28 - w, 6 + i, 3, 1, i % 9 === 0 ? t : l);
    }
    for (let i = 0; i < 5; i++) r(14 + i * 5, 25 + (i % 2) * 2, 3, 3, az);
    r(16, 5, 20, 2, az);
    r(17, 40, 18, 2, d);
  }
  return '<img alt="" src="' + cv.toDataURL() + '">';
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
  ];
  return '<details><summary>Mirada de tu personaje</summary><p>' + views[s.hero] + '</p></details>';
}
