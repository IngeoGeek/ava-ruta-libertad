'use strict';
const GAMES = [
  'Los banderines del muelle',
  'La prensa de los sellos',
  'El puente del tiempo',
  'La balsa de las dos orillas',
  'El reloj de la libertad',
];
// El cerrojo de reparación pertenece a la partida. Cerrar, recargar o practicar no lo borra.
function repair(practice) {
  const free = Number.isInteger(practice),
    id = free ? practice : s.repair.id;
  let progress = 0,
    goal = [3, 4, 4, 4, 3][id],
    errors = 0;
  const start = (desc, html) => {
    view(
      (free ? 'Práctica libre' : 'Reparación') + ' · ' + CASOS[id].skill,
      GAMES[id],
      '<p>' +
        desc +
        '</p><div class="gstage stage' +
        id +
        '"><div class="spark"></div><div class="deck"></div><div class="shipper">' +
        pic(s.hero) +
        '</div><div id="meter"></div></div><div id="game">' +
        html +
        '</div><div id="hint" role="status" class="note" hidden></div>',
    );
    $('.gstage').style.backgroundImage = 'url("' + ARTE['paisaje' + id] + '")';
    draw();
  };
  function draw() {
    let pct = progress / goal;
    $('#meter').textContent = progress + ' / ' + goal;
    $('.shipper').style.left = 5 + pct * 79 + '%';
    $('.deck').style.width = 7 + pct * 85 + '%';
  }
  function hint(t, ok) {
    let b = $('#hint');
    b.hidden = false;
    b.innerHTML = (ok ? '<b>Bien.</b> ' : '<b>Otra pista.</b> ') + t;
    b.classList.toggle('good', ok);
  }
  function fail(t) {
    errors++;
    sfx(184);
    hint(t, false);
  }
  function success(msg) {
    progress++;
    draw();
    sfx(420 + progress * 95);
    hint(msg, true);
    if (progress !== goal) return false;
    if (!free) {
      log('minijuego-' + (id + 1), errors, true);
      s.repair = null;
      save();
    }
    $('#game').innerHTML =
      '<h3>¡Reto superado!</h3><p>' +
      msg +
      '</p><button class="primary wide" id="retry">' +
      (free ? 'Regresar a la ruta' : 'Volver a la decisión') +
      ico('go') +
      '</button>';
    $('#hint').hidden = true;
    $('#retry').onclick = free ? back : next;
    return true;
  }
  if (id === 0) {
    const parts = [
      'El rey pierde el trono',
      'La disputa por el florero',
      'Se organiza una junta',
      'Batalla de Boyacá',
      'Abolición general',
      'Sitio de Cartagena',
    ];
    const instructions = [
      'Levanta el banderín de la causa anterior al mercado.',
      'Ahora señala lo que reunió gente ese día.',
      'Marca el resultado político de la jornada.',
    ];
    const why = [
      'En 1808 se abrió la crisis de autoridad.',
      'La pelea fue la chispa del 20 de julio.',
      'Reconstruiste la secuencia. La crisis venía de antes, el incidente reunió gente y se formó una junta.',
    ];
    start(
      'Recupera tres banderines sobre la jornada de 1810 y sus antecedentes. Deja pasar los hechos posteriores.',
      '<h3 id="order">' +
        instructions[0] +
        '</h3><div class="flags">' +
        perm([0, 1, 2, 3, 4, 5])
          .map((i) => '<button data-flag="' + i + '">' + ico('flag') + parts[i] + '</button>')
          .join('') +
        '</div>',
    );
    $$('[data-flag]').forEach(
      (b) =>
        (b.onclick = () => {
          let k = +b.dataset.flag;
          if (k !== progress) {
            b.classList.add('missed');
            return fail(
              k > 2
                ? 'Este hecho fue posterior a julio de 1810.'
                : [
                    'Esto ocurrió en 1808.',
                    'El incidente ocurrió el día de mercado.',
                    'La junta fue un resultado.',
                  ][k],
            );
          }
          b.className = 'caught';
          b.disabled = true;
          b.innerHTML = ico('ok') + parts[k];
          if (!success(why[k])) $('#order').textContent = instructions[progress];
        }),
    );
  }
  if (id === 1) {
    let strips = [
      ['Se considera el regreso de Fernando VII.', 0],
      ['La provincia se declara independiente.', 1],
      ['Se deposita el gobierno provisional en la junta.', 0],
      ['El texto habla de un Estado libre y soberano.', 1],
    ];
    let order = perm([0, 1, 2, 3]);
    start(
      'Una ráfaga mezcló las tiras de dos actas. Sella cada una con su lugar y fecha.',
      '<div class="paper strip"></div><div class="grid"><button data-seal="0" class="stamp">Santafé<br>1810</button><button data-seal="1" class="stamp">Cartagena<br>1811</button></div><div id="stamped"></div>',
    );
    const freshStrip = () => ($('.strip').textContent = strips[order[progress]][0]);
    freshStrip();
    $$('[data-seal]').forEach(
      (b) =>
        (b.onclick = () => {
          let [txt, k] = strips[order[progress]];
          if (k !== +b.dataset.seal)
            return fail(
              k
                ? 'Una declaración de soberanía rompe el vínculo con España. Busca la fecha posterior.'
                : 'La junta que aún contempla al rey se formó primero.',
            );
          $('#stamped').insertAdjacentHTML(
            'beforeend',
            '<small>' + ico('ok') + ' ' + (k ? '1811' : '1810') + ' · ' + txt + '</small>',
          );
          if (
            !success(
              progress === 3
                ? 'Santafé contemplaba al rey. Cartagena declaró su independencia un año después.'
                : 'Tira sellada. Revisa la siguiente.',
            )
          )
            freshStrip();
        }),
    );
  }
  if (id === 2) {
    let labels = ['Salida desde los Llanos', 'Cruce de Pisba', 'Pantano de Vargas', 'Puente de Boyacá'];
    let sentences = [
      'La marcha arrancó en tierras bajas.',
      'Las tropas cruzaron la cordillera antes de combatir en el altiplano.',
      'El 25 de julio fue el combate en Vargas.',
      'El 7 de agosto, Boyacá abrió el camino a Santafé. ¡Cruzaste el puente!',
    ];
    let order = perm([0, 1, 2, 3]);
    if (order.join('') === '0123') order.reverse();
    start(
      'Construye el puente del tiempo. Toca las tablas en el orden de la marcha desde los Llanos hasta el combate de agosto.',
      '<div class="grid planks">' +
        order.map((j) => '<button data-board="' + j + '">' + labels[j] + '</button>').join('') +
        '</div><div id="built"></div>',
    );
    $$('[data-board]').forEach(
      (b) =>
        (b.onclick = () => {
          let k = +b.dataset.board;
          if (k !== progress)
            return fail(
              [
                'Sal de la región baja antes de subir.',
                'Antes de Vargas había que pasar una montaña.',
                'Entre el páramo y Boyacá hay un combate de julio.',
              ][progress],
            );
          b.disabled = true;
          b.textContent = k + 1 + ' · ' + labels[k];
          $('#built').textContent = labels.slice(0, k + 1).join(' → ');
          success(sentences[k]);
        }),
    );
  }
  if (id === 3) {
    const msgs = [
      ['Confío en el rey porque un funcionario de la Corona nos ayudó a defender la tierra.', 0],
      ['Prefiero elegir autoridades propias sin depender del rey.', 1],
      ['Pido que vuelva el gobierno del monarca, incluso después de la batalla de Ciénaga.', 0],
      ['Apoyo la república y quiero que se escuche al puerto en el nuevo gobierno.', 1],
    ];
    const order = perm([0, 1, 2, 3]);
    start(
      'Lleva cada mensaje ficticio al embarcadero que corresponde a su postura. Elige por lo que dice, no por el oficio de quien habla.',
      '<div class="paper strip"></div><div class="grid"><button data-bank="0">' +
        ico('boat') +
        'Orilla realista</button><button data-bank="1">' +
        ico('boat') +
        'Orilla republicana</button></div>',
    );
    let drawMail = () =>
      ($('.strip').innerHTML =
        '<div class="row">' +
        pic([6, 4, 0, 3][order[progress]]) +
        '<span>' +
        msgs[order[progress]][0] +
        '</span></div>');
    drawMail();
    $$('[data-bank]').forEach(
      (b) =>
        (b.onclick = () => {
          let k = msgs[order[progress]][1];
          if (k !== +b.dataset.bank)
            return fail(
              k
                ? 'Busca quién propone un gobierno sin rey.'
                : '¿A quién defiende alguien que quiere conservar la monarquía?',
            );
          if (
            !success(
              progress === 3
                ? 'En un mismo territorio convivieron distintas lealtades. Una victoria militar no borró las diferencias.'
                : 'Entregaste el mensaje en la orilla correcta.',
            )
          )
            drawMail();
        }),
    );
  }
  if (id === 4) {
    let list = ['1820', '1821', '1823', '1851', '1852'],
      dials = [2, 0, 3],
      key = [1, 3, 4],
      titles = ['Libertad de vientres', 'Se aprueba la abolición', 'Entra en vigor la libertad general'];
    start(
      'Repara el reloj del archivo. Ajusta cada año con las flechas y asegura los tres engranajes en orden.',
      '<div class="note">La primera ley llegó en 1821. Treinta años después se aprobó la abolición y el cambio entró en vigor al comenzar el año siguiente.</div><div id="dials"></div>',
    );
    function gears() {
      $('#dials').innerHTML =
        titles
          .map(
            (t, j) =>
              '<div class="gear"><span>' +
              t +
              '</span>' +
              (j === progress
                ? '<div class="row"><button data-turn="-1" aria-label="Año anterior">−</button><b>' +
                  list[dials[j]] +
                  '</b><button data-turn="1" aria-label="Año siguiente">+</button></div>'
                : j < progress
                  ? '<b>' + list[key[j]] + ' ' + ico('ok') + '</b>'
                  : ico('lock')) +
              '</div>',
          )
          .join('') +
        '<button class="wide primary" id="checkYear">Fijar año ' +
        ico('ok') +
        '</button>';
      $$('[data-turn]').forEach(
        (b) =>
          (b.onclick = () => {
            dials[progress] = (dials[progress] + Number(b.dataset.turn) + 5) % 5;
            gears();
            $('[data-turn="' + b.dataset.turn + '"]').focus();
          }),
      );
      $('#checkYear').onclick = () => {
        if (dials[progress] !== key[progress])
          return fail(
            [
              'Busca el año siguiente a la batalla de Ciénaga.',
              'Suma 30 al primer año.',
              'Suma un año a la fecha de aprobación.',
            ][progress],
          );
        if (
          !success(
            [
              'La primera ley distinguía la situación de las madres y sus hijos.',
              'La ley se aprobó en 1851.',
              'La libertad general entró en vigor en enero de 1852. Distinguiste el cambio político de la abolición.',
            ][progress],
          )
        )
          gears();
      };
    }
    gears();
  }
}
