'use strict';
// Las formas A y B son propuestas para pilotaje. No se dan pistas entre ítems.
const TEST = {
  pre: [
    [
      'Un desacuerdo en la plaza reunió a mucha gente. Desde dos años antes faltaba el rey. ¿Cuál fue la chispa de la reunión?',
      [
        'La falta del rey desde dos años antes.',
        'La discusión ocurrida en la plaza.',
        'El gobierno que se formó después.',
      ],
      1,
    ],
    [
      'Una carta firmada por un comerciante defiende al rey. ¿Qué permite saber por sí sola?',
      [
        'Qué postura expresó el autor de esa carta.',
        'Qué opinaban todos los habitantes del puerto.',
        'Cuántas personas apoyaron al rey en las urnas.',
      ],
      0,
    ],
    [
      'En un baúl hay un acta de 1810, un parte de 1819 y una carta de 1811. ¿Qué pieza va en la mitad de la línea de tiempo?',
      ['El parte de batalla.', 'El acta de la junta.', 'La carta.'],
      2,
    ],
    [
      'Una comunidad recibe ayuda de un funcionario real en un pleito de tierras. ¿Qué hipótesis sería razonable investigar?',
      [
        'Toda la región tuvo una sola postura.',
        'El apoyo a la Corona pudo relacionarse con la defensa de la tierra.',
        'La comunidad rechazó al rey porque recibió ayuda.',
      ],
      1,
    ],
    [
      'Una ciudad cambia de autoridades y mantiene el mismo impuesto. ¿Qué muestra el ejemplo?',
      [
        'Cambió el gobierno y continuó una obligación económica.',
        'El impuesto cambió junto con las autoridades.',
        'Si se mantuvo el impuesto, tampoco cambió el gobierno.',
      ],
      0,
    ],
  ],
  post: [
    [
      'En 1808 faltó el rey. En 1810 hubo una disputa y se formó una junta. ¿Qué papel tuvo la disputa?',
      [
        'Fue el resultado de la formación de la junta.',
        'Hizo que el rey perdiera el trono en España.',
        'Ayudó a movilizar a la gente en medio de una crisis previa.',
      ],
      2,
    ],
    [
      'El acta de Cartagena habla en nombre de su provincia. ¿Qué afirmación puedes sostener con esa fuente?',
      [
        'Que el mismo día Santa Marta también se declaró independiente.',
        'Que sus representantes declararon la independencia de Cartagena.',
        'Que todos los habitantes del Caribe firmaron el acta.',
      ],
      1,
    ],
    [
      'Un parte de agosto de 1819 menciona Boyacá. Otro narra la victoria republicana en Ciénaga en 1820. ¿Qué secuencia corresponde?',
      [
        'Primero Boyacá y después Ciénaga, en otra región.',
        'Ciénaga fue el paso anterior a Boyacá.',
        'Los dos partes describen la misma jornada militar.',
      ],
      0,
    ],
    [
      'Un vecino defendía al rey y otra vecina samaria apoyaba la república. ¿Cómo investigarías esa diferencia?',
      [
        'Usaría el resultado de una batalla para decidir cuál vecino existió.',
        'Descartaría una voz porque vivieron en el mismo puerto.',
        'Compararía sus intereses y sus relaciones con las autoridades.',
      ],
      2,
    ],
    [
      'En 1821 una ley declaró libres a ciertos recién nacidos, pero sus madres siguieron esclavizadas. ¿Qué interpretación es más precisa?',
      [
        'La república terminó de inmediato con la esclavitud.',
        'Hubo un cambio para los nacidos bajo la ley y una continuidad para las madres.',
        'La ley no modificó la situación jurídica de nadie.',
      ],
      1,
    ],
  ],
};
const POLL = [
  'Pude distinguir las voces inventadas de los documentos históricos.',
  'Las pistas me ayudaron a explicar por qué hubo posturas diferentes.',
  'Me resultó fácil recorrer el puerto en este dispositivo.',
  'Los minijuegos me ayudaron a entender mis errores.',
];
const grade = (form, j) => (s[form][j] == null ? null : Number(s[form][j] === TEST[form][j][2]));
const score = (form) => s[form].reduce((sum, _, j) => sum + grade(form, j), 0);
function assess() {
  let form = s.phase,
    j = s[form].length,
    items = TEST[form];
  if (j >= items.length) {
    if (form === 'post') return finish();
    s.phase = 'start';
    back();
    next();
    return;
  }
  let [prompt, choices] = items[j],
    sel = -1;
  view(
    (form === 'pre' ? 'Punto de partida' : 'Balance final') + ' · ' + (j + 1) + ' de 5',
    prompt,
    '<small>Trabaja sin ayuda. Estas respuestas se comparan al terminar y no bloquean tu recorrido.</small>' +
      options(choices),
    [
      [
        'Registrar y seguir',
        () => {
          if (sel < 0) return;
          s[form].push(sel);
          save();
          assess();
        },
      ],
    ],
  );
  let b = $('[data-action]');
  b.disabled = true;
  bind((k) => {
    sel = k;
    b.disabled = false;
    $$('[data-pick]').forEach((t) => {
      t.classList.toggle('sel', +t.dataset.pick === k);
      t.setAttribute('aria-pressed', +t.dataset.pick === k);
    });
  });
}
function results() {
  if (s.mode !== 'clase') return '<p class="muted">Exploración libre, sin medición inicial ni final.</p>';
  let body = TEST.pre
    .map(
      (_, j) =>
        '<tr><td>' +
        CASOS[j].skill +
        '</td><td>' +
        (grade('pre', j) ?? '—') +
        '</td><td>' +
        (grade('post', j) ?? '—') +
        '</td></tr>',
    )
    .join('');
  return (
    '<h3>Antes y después</h3><table><thead><tr><th>Habilidad</th><th>Inicio</th><th>Cierre</th></tr></thead><tbody>' +
    body +
    '<tr><th>Aciertos</th><th>' +
    score('pre') +
    '/' +
    s.pre.length +
    '</th><th>' +
    score('post') +
    '/' +
    s.post.length +
    '</th></tr></tbody></table><small>1 indica acierto, 0 indica respuesta por revisar y — indica pendiente. Una pregunta por habilidad da una pista, no una calificación definitiva.</small>'
  );
}
function summary() {
  let done = s.m === 6,
    count = s.tries.filter((t) => t.kind.startsWith('minijuego')).length;
  let missed =
    done && s.mode === 'clase'
      ? TEST.post
          .map(([q, a, k], j) =>
            grade('post', j) === 0
              ? '<details><summary>Repasar · ' +
                CASOS[j].skill +
                '</summary><p>' +
                q +
                '</p><p>Elegiste «' +
                a[s.post[j]] +
                '».</p><div class="note good">' +
                a[k] +
                '</div><p>' +
                CASOS[j].why[solution[j]] +
                '</p></details>'
              : '',
          )
          .join('')
      : '';
  view(
    'Registro · ' + safe(s.alias || 'Visitante') + ' · ' + safe(s.group),
    done ? '¡El cabildo escuchó tu voz!' : 'Mi recorrido',
    '<div class="row">' +
      pic(s.hero) +
      '<div>' +
      s.m +
      ' de 6 casos · ' +
      s.proof.length +
      ' pistas<br><small>' +
      s.court +
      ' objeciones resueltas · ' +
      count +
      ' minijuegos de recuperación</small></div></div>' +
      (s.statement
        ? '<div class="paper"><span class="tag">Mi alegato · Revisión docente</span>' +
          safe(s.statement) +
          '<p><small>' +
          s.picks.map((k) => evidence(k)[3]).join(' · ') +
          '</small></p></div>'
        : '') +
      (done
        ? results() + missed
        : '<p>Al terminar verás el balance completo. Puedes regresar a la ruta sin perder tus pistas.</p>') +
      '<div class="note">El registro se queda en este navegador. El CSV incluye tu apodo, respuestas, intentos y alegato. Entrégalo solo a tu docente.</div>',
    [
      ['Volver', back],
      ...(done ? [['Opinión opcional', poll]] : []),
      [ico('down') + ' Descargar CSV', download],
    ],
  );
}
function poll() {
  view(
    'Encuesta opcional · Percepción',
    '¿Cómo te fue en el puerto?',
    '<p>Elige de 1 (muy en desacuerdo) a 5 (muy de acuerdo). Puedes dejar preguntas sin responder.</p>' +
      POLL.map(
        (q, i) =>
          '<label for="op' +
          i +
          '">' +
          q +
          '</label><select id="op' +
          i +
          '">' +
          [
            'Sin respuesta',
            '1 · Muy en desacuerdo',
            '2 · En desacuerdo',
            '3 · Ni de acuerdo ni en desacuerdo',
            '4 · De acuerdo',
            '5 · Muy de acuerdo',
            'No aplica',
          ]
            .map(
              (a, j) =>
                '<option value="' + j + '" ' + (s.poll[i] === j ? 'selected' : '') + '>' + a + '</option>',
            )
            .join('') +
          '</select>',
      ).join(''),
    [
      [
        'Guardar y volver al balance',
        () => {
          s.poll = POLL.map((_, i) => +$('#op' + i).value);
          save();
          summary();
        },
      ],
    ],
  );
}
function csv() {
  let r = [
    [
      'version',
      'grupo',
      'apodo',
      'modo',
      'personaje',
      'fase',
      'caso',
      'habilidad',
      'item',
      'intento',
      'respuesta',
      'acierto',
      'errores_reto',
      'pistas',
      'alegato',
    ],
  ];
  function add(f, c, skill, it, n, a, ok = '', err = '', pruebas = '', txt = '') {
    r.push([7, s.group, s.alias, s.mode, nombreHeroe(s.hero), f, c, skill, it, n, a, ok, err, pruebas, txt]);
  }
  for (let f of ['pre', 'post'])
    s[f].forEach((v, j) => add(f, j + 1, CASOS[j].skill, TEST[f][j][0], 1, TEST[f][j][1][v], grade(f, j)));
  let counts = {};
  for (let t of s.tries) {
    let c = CASOS[t.case - 1],
      k = t.case + '-' + t.kind;
    counts[k] = (counts[k] || 0) + 1;
    let mini = t.kind.startsWith('minijuego'),
      q =
        t.kind === 'link'
          ? c.link[0]
          : t.kind === 'question'
            ? c.question
            : mini
              ? GAMES[+t.kind.split('-')[1] - 1]
              : AUDIENCIA[+t.kind.split('-')[1] - 1][1];
    let a =
      t.kind === 'link'
        ? c.clues[t.pick][3]
        : t.kind === 'question'
          ? c.answers[t.pick]
          : mini
            ? 'Completado'
            : evidence(t.pick)[3];
    add(t.kind, t.case, c.skill, q, counts[k], a, mini ? '' : Number(t.ok), mini ? t.pick : '');
  }
  if (s.statement)
    add(
      s.m === 6 || s.phase === 'post' ? 'alegato' : 'borrador',
      6,
      'Argumentación',
      '¿Por qué no todos querían lo mismo?',
      '',
      '',
      '',
      '',
      s.picks.map((k) => evidence(k)[3]).join(' | '),
      s.statement,
    );
  s.poll.forEach((v, i) => add('percepción', 6, '', POLL[i], 1, v === 6 ? 'NA' : v || ''));
  add('avance', s.m, '', 'Casos cerrados', 1, s.m, '', '', s.proof.map((k) => evidence(k)[3]).join(' | '));
  let cell = (v) => {
    let a = String(v).replace(/[\r\n\t]+/g, ' ');
    if (/^\s*[=+@-]/.test(a)) a = "'" + a;
    return '"' + a.replaceAll('"', '""') + '"';
  };
  return '\uFEFF' + r.map((a) => a.map(cell).join(';')).join('\r\n');
}
function download() {
  let a = document.createElement('a'),
    url = URL.createObjectURL(new Blob([csv()], { type: 'text/csv;charset=utf-8' }));
  a.href = url;
  a.download = 'Ruta7_' + (s.alias || 'partida').replace(/[^a-z0-9_-]/gi, '_') + '.csv';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
function teacher() {
  view(
    'Ciencias Sociales · 7.º',
    'Guía docente',
    '<p>Pregunta orientadora para el grupo de Santa Marta. ¿Por qué en la Independencia no todos querían lo mismo?</p><details open><summary>Aplicación sugerida</summary><p>Primera sesión. Cada estudiante elige su apodo y pulsa «¡Entrar!». Responde cinco ítems sin ayuda y examina los dos primeros casos.</p><p>Segunda sesión. Retomen la partida en el mismo navegador. Reconstruyan la campaña y contrasten las voces locales. En parejas, intercambien los roles de lector de fuentes y crítico de la explicación.</p><p>Tercera sesión. Analicen la libertad de vientres y defiendan sus pruebas ante el cabildo. Respondan individualmente el cierre. La opinión sobre el juego es opcional.</p></details><details><summary>Cómo leer el CSV</summary><p>Cada archivo corresponde a una partida. Pidan apodos y grupos distintos. Las filas pre y post registran la primera respuesta individual. Calcule los aciertos sobre cinco por momento y revise las diferencias por habilidad. Evite comparar registros incompletos.</p><p>Las filas link, question y cabildo contienen decisiones de juego. La columna errores_reto cuenta los fallos en la sesión que completó cada minijuego. Las opiniones no se suman a los aciertos.</p></details><details><summary>Rúbrica del alegato · 0 a 6</summary><p>Asigne de 0 a 2 por criterio. Cero si falta, uno si se menciona y dos si se explica con precisión.</p><ol><li>Contrasta los intereses de dos actores sin generalizar.</li><li>Relaciona dos evidencias con su argumento y distingue ficción de documento.</li><li>Ubica el caso samario en el tiempo y explica un cambio o una continuidad.</li></ol><p>La extensión de la respuesta solo habilita el envío al cabildo. El juego no califica la argumentación.</p></details><details><summary>Alcance y cuidado de datos</summary><p>Prototipo para pilotaje. Las dos formas breves, la rúbrica y la encuesta requieren revisión docente y validación. La diferencia de aciertos no prueba por sí sola el efecto del juego.</p><p>No solicita nombres, cuentas ni conexión a Google. Se guarda una partida en este navegador si admite almacenamiento local. Exporte los datos antes de reiniciar en equipos compartidos.</p></details>',
    [
      ['Fuentes', museum],
      [s.alias ? 'Volver al menú' : 'Volver al inicio', s.alias ? menu : back],
    ],
  );
}
function menu() {
  view(
    'Ruta de la Libertad · V.07',
    'Menú de la expedición',
    '<p>Toca los números del camino o de la tarjeta para investigar. Con las flechas o WASD eliges una pista y con E la examinas. Tu libreta guarda las pruebas.</p><p>Si fallas en el juego, completa el reto y vuelve a decidir. En la ruta puedes practicar otra vez los minijuegos de casos cerrados.</p><label><input type="checkbox" id="quiet" ' +
      (s.quiet ? 'checked' : '') +
      '> Reducir movimiento y viajar al instante</label><small>' +
      (localOK
        ? 'Guardado local activado. Una partida por navegador.'
        : 'Guardado bloqueado. Descarga el CSV antes de salir.') +
      '</small><div class="grid"><button id="choose">Personaje</button><button id="audio"></button><button id="todos">Ver ruta</button><button id="museum">Museo</button><button id="teacher">Guía docente</button><button id="report">Mi registro</button></div><button class="wide danger" id="new">Nueva partida</button><small>Escenarios recreados con fines educativos. Contenidos y mediciones en validación.</small>',
    [['Seguir jugando', back]],
  );
  $('#quiet').onchange = (e) => {
    s.quiet = e.target.checked;
    save();
    render();
  };
  drawSound();
  $('#audio').onclick = sound;
  $('#todos').onclick = () => $('#sStudy').click();
  $('#choose').onclick = () => profile();
  $('#museum').onclick = museum;
  $('#teacher').onclick = teacher;
  $('#report').onclick = () => (s.phase === 'pre' || s.phase === 'post' ? assess() : summary());
  $('#new').onclick = () =>
    view(
      'Nueva partida',
      '¿Reemplazar este recorrido?',
      '<p>Se borrará la partida local de ' +
        safe(s.alias || 'este equipo') +
        '. Descarga primero el registro si quieres conservarlo.</p>',
      [
        ['Cancelar', menu],
        ['Descargar CSV', download],
        [
          'Borrar y empezar',
          () => {
            s = fresh();
            $('#nick').value = '';
            $('#code').value = '';
            $('#loginErr').textContent = '';
            Diorama.elegir(0);
            back();
          },
          'danger',
        ],
      ],
    );
}
