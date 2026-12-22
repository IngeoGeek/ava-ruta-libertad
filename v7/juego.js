'use strict';
const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  pad = (n) => String(n).padStart(2, '0');
const paths = {
  boat: 'M3 16h18l-3 4H6z M12 3v13 M10 5l-6 8h6z M15 6l5 7h-5z',
  scroll:
    'M6 4h13a2 2 0 0 1 2 2v3h-4V6a2 2 0 0 1 2-2 M17 9v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2h10v2a2 2 0 0 0 2 2 M6 16V4 M9 8h5 M9 12h4',
  map: 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15',
  people:
    'M2 20v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2 M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0 M16 4a3.5 3.5 0 0 1 0 7 M18 14q4 1 4 6',
  balance: 'M12 3v17 M7 21h10 M3 6h18 M6 7l-4 8a5 5 0 0 0 8 0z M18 7l-4 8a5 5 0 0 0 8 0z M2 15h8 M14 15h8',
  court: 'M2 9h20L12 3z M3 21h18 M5 18h14 M6 10v8 M10 10v8 M14 10v8 M18 10v8',
  book: 'M5 3h15v18H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2 M3 19a2 2 0 0 1 2-2h15 M8 3v14 M11 8h6 M11 11h4',
  menu: 'M3 5h18 M3 12h18 M3 19h18',
  audio: 'M9 17V5l11-2v12 M9 9l11-2 M9 17a3 3 0 1 1-6 0 3 3 0 0 1 6 0 M20 15a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
  go: 'M4 12h16 M14 5l7 7-7 7',
  ok: 'M4 12l5 5L20 6',
  close: 'M5 5l14 14 M19 5L5 19',
  zoom: 'M4 9V4h5 M15 4h5v5 M4 15v5h5 M15 20h5v-5',
  pin: 'M12 22S4 14 4 10a8 8 0 1 1 16 0c0 4-8 12-8 12 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v3 M12 20v3 M1 12h3 M20 12h3 M4 4l2 2 M18 18l2 2 M4 20l2-2 M18 6l2-2',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
  flag: 'M5 21V3h14l-3 5 3 5H5',
  down: 'M12 3v12 M6 10l6 6 6-6 M4 17v4h16v-4',
};
const ico = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[k] +
  '"/></svg>';
const safe = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
const perm = (ar) => {
  ar = [...ar];
  for (let i = ar.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [ar[i], ar[j]] = [ar[j], ar[i]];
  }
  return ar;
};
const pic = (id) => '<img class="avatar" alt="" src="' + Bahia.portrait(id) + '">';
const KEY = 'ruta-de-la-libertad-7.0',
  dialog = $('#pop');
let localOK = true,
  timer,
  actions = [],
  audioCtx = null,
  tune,
  muted = true;
const fresh = () => ({
  v: 7,
  alias: '',
  hero: 0,
  group: '',
  mode: '',
  m: 0,
  phase: 'start',
  proof: [],
  inspected: [],
  repair: null,
  tries: [],
  court: 0,
  statement: '',
  pre: [],
  post: [],
  poll: [],
  picks: [],
  note: '',
  place: [244, 188],
  quiet: false,
});
let s = fresh();
try {
  const data = JSON.parse(localStorage.getItem(KEY));
  if (data?.v === 7) s = { ...s, ...data };
  localStorage.setItem(KEY, JSON.stringify(s));
} catch {
  localOK = false;
}
function save() {
  s.place = Bahia.where();
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    localOK = false;
  }
}
function log(kind, pick, ok) {
  s.tries.push({ case: s.m + 1, kind, pick, ok });
  save();
}
function sfx(freq = 580, duration = 0.23, vol = 0.054) {
  if (!audioCtx || muted) return;
  let t = audioCtx.currentTime,
    o = audioCtx.createOscillator(),
    gain = audioCtx.createGain();
  o.type = 'triangle';
  o.frequency.value = freq;
  o.connect(gain);
  gain.connect(audioCtx.destination);
  gain.gain.setValueAtTime(0.001, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.022);
  gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
  o.start(t);
  o.stop(t + duration);
}
function sound() {
  if (muted) {
    try {
      audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
      audioCtx.resume();
    } catch {
      return avisar('El sonido no está disponible en este navegador.');
    }
    muted = false;
    let i = 0;
    let melody = [
      62, 69, 74, 76, 77, 0, 76, 69, 65, 72, 77, 81, 79, 77, 76, 72, 60, 67, 72, 74, 76, 0, 74, 67, 57, 64,
      69, 72, 74, 69, 67, 64,
    ];
    sfx(440);
    tune = setInterval(() => {
      if (document.hidden) return;
      let m = melody[i++ % melody.length];
      if (m) sfx(440 * 2 ** ((m - 69) / 12), 0.9, 0.035);
      if (i % 8 === 1) sfx(220 * 2 ** ((m - 69) / 12), 1.7, 0.04);
    }, 310);
  } else {
    muted = true;
    clearInterval(tune);
    audioCtx.suspend();
  }
  drawSound();
}
function drawSound() {
  let b = $('#audio');
  b.innerHTML = ico('audio') + '<span>' + (muted ? 'Música' : 'Silenciar') + '</span>';
  b.setAttribute('aria-pressed', !muted);
  b.setAttribute('aria-label', muted ? 'Activar música' : 'Silenciar música');
}
function avisar(msg) {
  clearTimeout(timer);
  $('#toast').textContent = msg;
  timer = setTimeout(() => ($('#toast').textContent = ''), 3000);
}
window.avisar = avisar;
function view(tag, title, body, buttons = []) {
  Bahia.stop(true);
  actions = buttons;
  $('#dialogBody').innerHTML =
    '<div class="top"><span class="tag">' +
    tag +
    '</span><button id="exit" aria-label="Volver al mapa">' +
    ico('close') +
    '</button></div><div class="content"><h2 id="caption" tabindex="-1">' +
    title +
    '</h2>' +
    body +
    (buttons.length
      ? '<div class="actions">' +
        buttons
          .map(
            ([t, , cl], i) =>
              '<button class="' +
              (cl ?? (i === buttons.length - 1 ? 'primary' : '')) +
              '" data-action="' +
              i +
              '">' +
              t +
              '</button>',
          )
          .join('') +
        '</div>'
      : '') +
    '</div>';
  $('#exit').onclick = back;
  $$('[data-action]').forEach((b) => (b.onclick = () => actions[+b.dataset.action][1]()));
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  $('#caption').focus({ preventScroll: true });
}
function back() {
  if (dialog.open) dialog.close();
  Bahia.stop(false);
  render();
  save();
}
dialog.addEventListener('cancel', (e) => {
  e.preventDefault();
  back();
});
function options(items, ids = items.map((_, i) => i)) {
  return ids
    .map(
      (j, i) =>
        '<button class="choice" data-pick="' +
        j +
        '"><b>' +
        String.fromCharCode(65 + i) +
        '</b><span>' +
        items[j] +
        '</span></button>',
    )
    .join('');
}
function bind(fn) {
  $$('[data-pick]').forEach((b) => (b.onclick = () => fn(+b.dataset.pick)));
}
function source(key) {
  let [label, url] = FUENTES[key];
  return (
    '<a href="' +
    url +
    '" target="_blank" rel="noopener noreferrer">' +
    label +
    ' <span aria-hidden="true">↗︎</span></a>'
  );
}
const evidence = (k) => CASOS[Math.floor(k / 10)].clues[k % 10];
const card = (k) => {
  let [, , where, name, type, info, ref, actor] = evidence(k);
  return (
    '<div class="paper"><span class="tag">' +
    type +
    '</span><div class="row">' +
    (actor != null ? pic(actor) : ico('scroll')) +
    '<h4>' +
    name +
    '</h4></div><p>' +
    info +
    '</p>' +
    source(ref) +
    '</div>'
  );
};
function status() {
  const c = CASOS[Math.min(s.m, 5)];
  if (s.m >= 6)
    return [
      'Tu versión de la historia ya está en el cabildo. Revisa tus pruebas y descarga tu registro.',
      'Ver resultados',
    ];
  if (s.repair)
    return [
      'Tu hipótesis necesita otra prueba. Resuelve el minijuego para volver a intentarlo.',
      'Resolver reto',
    ];
  if (!s.alias)
    return [
      'Llegó un barco con una noticia dudosa. Investiga en el muelle y reúne pruebas para el cabildo.',
      'Iniciar investigación',
    ];
  if (s.phase === 'pre' || s.phase === 'post')
    return [
      'Deja constancia de lo que piensas sin ayuda. Tu primer intento quedará registrado.',
      'Continuar',
    ];
  if (s.phase === 'start')
    return [
      [
        'El capitán culpa a un florero. Descubre qué había pasado antes en España.',
        'Dos actas se mezclaron. Comprueba si las dos ciudades rompieron con el rey.',
        'Reconstruye la campaña a partir de tres mensajes que cruzaron la montaña.',
        '¿Pensaban igual todos los samarios? Escucha a dos habitantes y busca pruebas.',
        'Investiga qué cambió para una madre y su hija después de la Independencia.',
        'Es momento de defender tus hallazgos. Prepara la libreta para el cabildo.',
      ][s.m],
      ['Ir al muelle', 'Ir a la imprenta', 'Ir al puente', 'Ir a Mamatoco', 'Ir al archivo', 'Ir al cabildo'][
        s.m
      ],
    ];
  if (s.phase === 'hunt') {
    let k = c.clues.findIndex((v, j) => !s.proof.includes(s.m * 10 + j));
    return [
      'Elige una señal dorada o sigue mi pista. Busca «' + c.clues[k][2] + '».',
      'Buscar pista ' + (1 + (s.proof.length % 3)) + '/3',
    ];
  }
  if (s.phase === 'court')
    return [
      'Alguien ha puesto en duda tus hallazgos. Abre la libreta y presenta una prueba.',
      'Audiencia ' + (s.court + 1) + '/3',
    ];
  if (s.phase === 'write')
    return ['Defiende tu explicación con dos pruebas del archivo.', 'Preparar alegato'];
  if (s.phase === 'seal')
    return ['Ya tienes una conclusión para este caso. Léela antes de avanzar.', 'Cerrar caso'];
  return ['Ya reuniste las tres pistas. Vuelve a leerlas y comprueba la noticia.', 'Examinar pruebas'];
}
function routeList() {
  return (
    '<div class="caseList">' +
    CASOS.map(
      (c, k) =>
        '<button class="case ' +
        (k === s.m ? 'active' : k < s.m ? 'done' : 'locked') +
        '" data-case="' +
        k +
        '"><span class="tile">' +
        ico(c.icon) +
        '</span><span class="desc"><small>' +
        pad(k + 1) +
        ' · ' +
        c.site +
        '</small>' +
        c.title +
        '</span><span class="state">' +
        ico(k === s.m ? 'go' : k < s.m ? 'ok' : 'lock') +
        '</span></button>',
    ).join('') +
    '</div>'
  );
}
function casesClick() {
  $$('[data-case]').forEach(
    (b) =>
      (b.onclick = () => {
        if (dialog.open) back();
        visit(+b.dataset.case);
      }),
  );
}
function render() {
  let c = CASOS[Math.min(5, s.m)],
    [talk, call] = status();
  window.heroId = s.hero;
  window.puertoTono = ['', '#4fdad707', '#fff28809', '#f6862412', '#eb6e331f', '#32234522'][Math.min(5, s.m)];
  document.documentElement.classList.toggle('quiet', s.quiet);
  $('#journal').setAttribute('aria-label', 'Libreta, ' + s.proof.length + ' pistas');
  $('#journal').innerHTML = ico('book') + '<span>Libreta</span><i>' + s.proof.length + '</i>';
  $('#side').innerHTML =
    '<div class="apart"><span class="tag">Tu expedición</span><span class="tiny">V.07</span></div><h2>Expediente <br>Santa Marta</h2><p class="intro">¿Por qué en la Independencia no todos querían lo mismo?</p><div class="progress"><span>' +
    s.m +
    ' de 6 casos</span><b>' +
    s.proof.length +
    '/15 pistas</b></div><div class="track">' +
    CASOS.map((_, i) => '<span class="' + (i < s.m ? 'done' : '') + '"></span>').join('') +
    '</div>' +
    routeList() +
    '<div class="player">' +
    pic(s.hero) +
    '<div><div class="tag">' +
    (s.alias ? safe(s.alias) : 'Tu personaje') +
    '</div>' +
    Bahia.outfits[s.hero][0] +
    '</div><button id="change" aria-label="Elegir personaje">' +
    ico('people') +
    '</button></div>';
  $('#location').innerHTML =
    '<span>' +
    ico('pin') +
    'Santa Marta · ' +
    (s.m > 4 ? '1823' : c.year) +
    '</span><span>' +
    ico('sun') +
    '<span class="day">' +
    ['Amanecer', 'Brisa del mar', 'Mediodía', 'Tarde en el río', 'Atardecer', 'Cabildo'][Math.min(5, s.m)] +
    '</span></span>';
  $('#guide').innerHTML =
    pic(-1) +
    '<div><div class="tag">Kuntur · Tu guía</div><p>' +
    talk +
    '</p></div><button class="primary" id="continue">' +
    call +
    ico('go') +
    '</button>';
  $('#continue').onclick = next;
  $('#change').onclick = () => profile();
  casesClick();
  const hunt = s.phase === 'hunt' && !s.repair;
  let pins = hunt
    ? c.clues.map(([x, y, where], i) => {
        let read = s.proof.includes(s.m * 10 + i);
        return {
          x,
          y,
          name: (read ? 'Releer ' : 'Investigar ') + where,
          style: read ? 'seen' : 'live',
          html: ico(read ? 'ok' : 'flag') + (i + 1),
          run: () => find(i),
        };
      })
    : CASOS.map((a, i) => ({
        x: a.at[0],
        y: a.at[1],
        style: i === s.m ? 'live' : i < s.m ? 'seen' : '',
        name: a.site + ' · ' + a.title,
        html: (i === s.m ? ico('search') : i < s.m ? ico('ok') : '') + pad(i + 1),
        run: () => visit(i),
      }));
  Bahia.setPins(pins);
}
function visit(k) {
  if (s.phase === 'pre' || s.phase === 'post') return assess();
  if (k > s.m) return avisar('Primero completa el caso ' + pad(s.m + 1) + '.');
  if (k < s.m) return k === 5 ? summary() : review(k);
  next();
}
function travel(x, y, fn) {
  if (dialog.open) back();
  $('#frame').scrollIntoView({ block: 'nearest' });
  if (Bahia.walk(x, y, fn) >= 210) avisar('Acércate por el camino.');
}
function next() {
  if (s.m >= 6) return summary();
  if (s.repair) return repair();
  if (!s.alias) return profile();
  let c = CASOS[s.m];
  switch (s.phase) {
    case 'pre':
    case 'post':
      return assess();
    case 'start':
      return travel(...c.at, brief);
    case 'hunt':
      return find(c.clues.findIndex((_, i) => !s.proof.includes(s.m * 10 + i)));
    case 'link':
    case 'question':
      return decide();
    case 'seal':
      return seal();
    case 'court':
      return hearing();
    case 'write':
      return plead();
  }
}
function profile() {
  let hero = s.hero,
    ready = !!s.alias;
  view(
    'Tripulación · 1810–1823',
    ready ? 'Cambiar de personaje' : 'Elige tu personaje',
    '<div class="avatars">' +
      Bahia.outfits
        .map(
          ([name], i) =>
            '<button class="' +
            (i === hero ? 'sel' : '') +
            '" data-hero="' +
            i +
            '" aria-pressed="' +
            (i === hero) +
            '">' +
            pic(i) +
            name +
            '</button>',
        )
        .join('') +
      '</div>' +
      (ready
        ? ''
        : '<div class="grid"><div><label for="alias">Apodo</label><input id="alias" maxlength="20" value="Brisa' +
          (100 + Math.floor(Math.random() * 900)) +
          '" autocomplete="off"></div><div><label for="group">Grupo opcional</label><input id="group" maxlength="12" placeholder="7A"></div></div><small>Usa un apodo inventado. No escribas tu nombre. ' +
          (localOK
            ? 'Se guarda una partida en este navegador.'
            : 'El navegador bloquea el guardado. Descarga el registro antes de salir.') +
          '</small><p><b>Jugar en clase</b> incluye cinco preguntas al inicio y cinco al cierre. <b>Explorar</b> te lleva directo al muelle.</p>'),
    ready
      ? [
          [
            'Guardar',
            () => {
              s.hero = hero;
              back();
            },
          ],
        ]
      : [
          ['Explorar', () => go('libre')],
          ['Jugar en clase ' + ico('go'), () => go('clase')],
        ],
  );
  $$('[data-hero]').forEach(
    (b) =>
      (b.onclick = () => {
        hero = +b.dataset.hero;
        $$('[data-hero]').forEach((t) => {
          t.classList.toggle('sel', t === b);
          t.setAttribute('aria-pressed', t === b);
        });
      }),
  );
  function go(mode) {
    s.hero = hero;
    s.mode = mode;
    s.alias = $('#alias').value.trim() || 'Gaviota';
    s.group = $('#group').value.trim();
    s.phase = mode === 'clase' ? 'pre' : 'start';
    back();
    next();
  }
}
function brief() {
  let c = CASOS[s.m];
  let leads = [
    'Antes de creerle al capitán, compara la fecha de la pelea con la de la crisis de la monarquía.',
    'Lee con cuidado quién firma y a qué provincia pertenece cada texto.',
    'Busca el camino que siguió el correo. Los ríos y las montañas también cuentan la historia.',
    'Pregunta por las tierras antes de decidir qué podía significar apoyar al rey.',
    'Sigue las leyes en el tiempo. ¿A quiénes alcanzó cada una?',
  ];
  view(
    'Caso ' + pad(s.m + 1) + ' · ' + c.site,
    c.title,
    '<div class="row">' +
      pic(s.hero) +
      '<div><div class="tag">' +
      safe(s.alias) +
      ' · ' +
      Bahia.outfits[s.hero][0] +
      '</div>' +
      c.skill +
      '</div></div><div class="paper">' +
      c.rumor +
      '</div>' +
      perspective() +
      (s.m === 5
        ? '<p>Esta audiencia es una dramatización. Ante cada afirmación, presenta la prueba que la contradice directamente.</p>'
        : '<p>' +
          leads[s.m] +
          '</p><small>Busca tres banderines en el mapa. Puedes visitarlos en cualquier orden.</small>'),
    [
      [
        s.m === 5 ? 'Abrir la audiencia' : 'Buscar en el mapa ' + ico('flag'),
        () => {
          s.phase = s.m === 5 ? 'court' : 'hunt';
          back();
          if (s.m === 5) hearing();
        },
      ],
    ],
  );
}
function find(i) {
  let [x, y] = CASOS[s.m].clues[i];
  travel(x, y, () => clue(i));
}
function clue(i) {
  if (i === CAJAS[s.m][0] && !s.inspected.includes(s.m)) return examine(i);
  let k = s.m * 10 + i,
    a = evidence(k),
    got = s.proof.includes(k);
  view(
    'Pista ' + (i + 1) + ' · Caso ' + pad(s.m + 1),
    a[2],
    card(k) +
      '<small>' +
      (a[7] != null
        ? 'Personaje ficticio. La frase recrea una perspectiva y no es una cita histórica.'
        : 'Puedes consultar esta pista más tarde en la libreta.') +
      '</small>',
    [
      [
        got ? 'Regresar al mapa' : ico('book') + ' Guardar en la libreta',
        () => {
          if (!got) {
            s.proof.push(k);
            sfx();
            if (s.proof.length % 3 === 0) s.phase = 'link';
          }
          back();
          if (s.phase === 'link') decide();
          else if (!got) avisar('Pista guardada · ' + (s.proof.length % 3) + ' de 3');
        },
      ],
    ],
  );
}
function folder(ids) {
  return '<details><summary>Consultar las pruebas</summary>' + ids.map(card).join('') + '</details>';
}

function decide() {
  const c = CASOS[s.m],
    link = s.phase === 'link',
    ids = c.clues.map((_, i) => 10 * s.m + i),
    key = link ? c.link[1] : solution[s.m];
  view(
    'Caso ' + pad(s.m + 1) + ' · ' + (link ? 'Elige una prueba' : 'Decide qué publicar'),
    link ? c.link[0] : c.question,
    folder(ids) + options(link ? c.clues.map((a) => a[3]) : c.answers, perm([0, 1, 2])),
  );
  bind((j) => {
    let ok = j === key;
    log(s.phase, j, ok);
    if (!ok) return miss(s.m, link ? c.link[2] : c.why[j]);
    sfx(760);
    if (link) {
      s.phase = 'question';
      save();
      view('Prueba identificada', c.clues[key][3], card(ids[key]), [['Contrastar la noticia', decide]]);
    } else {
      s.phase = 'seal';
      save();
      seal();
    }
  });
}
function miss(id, why) {
  s.repair = { id, why };
  save();
  sfx(196);
  view(
    'Kuntur · Vuelve a mirar',
    'Hay una pista que no encaja',
    '<div class="row">' +
      pic(-1) +
      '<p>' +
      why +
      '</p></div><div class="note">Resuelve <b>' +
      GAMES[id] +
      '</b> para volver a intentarlo. Conservas las pistas que ya reuniste.</div>',
    [['Jugar el minijuego ' + ico('go'), repair]],
  );
}
function seal() {
  let c = CASOS[s.m];
  view(
    'Caso ' + pad(s.m + 1) + ' · Conclusión',
    c.title,
    '<div class="note good"><b>Pruebas contrastadas</b><p>' +
      c.why[solution[s.m]] +
      '</p></div><h3>Para conversar</h3><p>' +
      c.think +
      '</p><small>Compara tu explicación con la de un compañero. ¿Usaron las mismas pistas?</small>',
    [
      [
        'Cerrar caso y volver al puerto',
        () => {
          s.m++;
          s.phase = 'start';
          sfx(880);
          back();
        },
      ],
    ],
  );
}
function review(k) {
  let c = CASOS[k];
  view(
    'Archivo · Caso ' + pad(k + 1),
    c.title,
    '<p>' +
      c.why[solution[k]] +
      '</p>' +
      c.clues.map((_, i) => card(k * 10 + i)).join('') +
      '<p>' +
      c.think +
      '</p>',
    [
      ['Practicar minijuego', () => repair(k)],
      ['Volver al mapa', back],
    ],
  );
}
function journal() {
  if (s.phase === 'pre' || s.phase === 'post') return assess();
  const tabs = s.proof
    .slice()
    .sort((a, b) => a - b)
    .map(
      (k) =>
        '<details><summary>' +
        pad(Math.floor(k / 10) + 1) +
        ' · ' +
        evidence(k)[3] +
        '</summary>' +
        card(k) +
        '</details>',
    )
    .join('');
  view(
    'Libreta · ' + s.proof.length + '/15 pistas',
    'Mis pruebas',
    tabs || '<p>Ve al muelle y guarda la primera pista. Aquí podrás volver a consultar las fuentes.</p>',
    [
      ['Fuentes del museo', museum],
      ['Volver al mapa', back],
    ],
  );
}
function museum() {
  if (s.phase === 'pre' || s.phase === 'post') return assess();
  view(
    'Museo del puerto',
    'Fuentes y recreaciones',
    '<p>El mapa es imaginario. Las personas que hablan en el puerto son ficticias. Los fragmentos literales aparecen entre comillas en las fichas documentales.</p><p class="muted">Las fichas funcionan sin conexión. Para abrir los textos completos necesitas internet.</p>' +
      Object.keys(FUENTES)
        .map((k) => '<p>' + source(k) + '</p>')
        .join(''),
    [['Volver a la libreta', journal]],
  );
}
function hearing() {
  let [who, claim, ids, answer, why, game] = AUDIENCIA[s.court];
  let valid = ids.filter((k) => s.proof.includes(k));
  view(
    'Cabildo · Objeción ' + (s.court + 1) + ' de 3',
    who + ' declara',
    courtroom() +
      '<div class="paper">' +
      claim +
      '</div><p>¿Qué prueba contradice directamente esta afirmación?</p>' +
      folder(valid) +
      options(
        valid.map((k) => evidence(k)[3]),
        perm([0, 1, 2, 3]),
      ),
  );
  bind((j) => {
    let k = valid[j],
      ok = k === answer;
    log('cabildo-' + (s.court + 1), k, ok);
    if (!ok)
      return miss(
        game,
        'La pista «' +
          evidence(k)[3] +
          '» aporta contexto. Busca un documento o suceso que contradiga la frase de ' +
          who.toLowerCase() +
          ' de forma directa.',
      );
    s.court++;
    if (s.court === 3) s.phase = 'write';
    save();
    sfx(800);
    view('Cabildo · Prueba admitida', evidence(k)[3], '<div class="note good">' + why + '</div>', [
      [s.court === 3 ? 'Preparar mi alegato' : 'Siguiente declaración', next],
    ]);
  });
}
function plead() {
  view(
    'Cabildo · Tu alegato',
    '¿Por qué no todos querían lo mismo?',
    '<p>Selecciona una pista sobre Santa Marta y otra de un caso diferente. Explica con tus palabras qué defendían dos grupos y qué evidencia respalda tu idea.</p>' +
      [0, 1]
        .map(
          (n) =>
            '<label for="ev' +
            n +
            '">' +
            (n ? 'Otra evidencia' : 'Voces de Santa Marta') +
            '</label><select id="ev' +
            n +
            '">' +
            s.proof
              .filter((k) => (n ? k < 30 || k > 32 : k >= 30 && k <= 32))
              .map(
                (k) =>
                  '<option value="' +
                  k +
                  '" ' +
                  (s.picks[n] === k ? 'selected' : '') +
                  '>' +
                  evidence(k)[3] +
                  '</option>',
              )
              .join('') +
            '</select>',
        )
        .join('') +
      '<div id="evidence"></div><label for="text">Mi explicación</label><textarea maxlength="900" id="text" placeholder="Un grupo defendía… Lo sé porque… En cambio…">' +
      safe(s.statement) +
      '</textarea><small id="tip">No escribas datos personales. Tu docente leerá tu argumento.</small>',
    [
      [
        'Presentar al cabildo',
        () => {
          sync();
          if (s.statement.trim().split(/\s+/).length < 8) {
            $('#tip').textContent =
              'Desarrolla tu idea en ocho palabras o más. Explica qué prueba apoya cada parte.';
            $('#text').focus();
            return;
          }
          if (s.mode === 'clase') {
            s.phase = 'post';
            save();
            assess();
          } else finish();
        },
      ],
    ],
  );
  function sync() {
    s.picks = [+$('#ev0').value, +$('#ev1').value];
    s.statement = $('#text').value;
    save();
  }
  function update() {
    sync();
    $('#evidence').innerHTML = folder(s.picks);
  }
  $('#text').oninput = sync;
  $('#ev0').onchange = $('#ev1').onchange = update;
  update();
}
function finish() {
  s.m = 6;
  s.phase = 'done';
  save();
  sfx(990);
  summary();
}
function iniciar() {
  Bahia.place(s.place);
  $('#rose').innerHTML = ROSA;
  $('#audio').onclick = sound;
  drawSound();
  $('#journal').onclick = journal;
  $('#more').innerHTML = ico('menu');
  $('#more').onclick = menu;
  $('#zoom').innerHTML = ico('zoom');
  $('#zoom').onclick = () => {
    $('#zoom').innerHTML = ico(Bahia.toggle() ? 'map' : 'zoom');
  };
  $('#route').onclick = () => {
    view('Expediente Santa Marta', 'Tu ruta', routeList());
    casesClick();
  };
  render();
  Bahia.start();
  if (!localOK) avisar('Sin guardado local. Descarga el registro antes de salir.');
  if (
    'serviceWorker' in navigator &&
    /^https?:$/.test(location.protocol) &&
    document.querySelector('link[rel="manifest"]')
  )
    navigator.serviceWorker
      .register('sw.js')
      .catch(() => avisar('Sin caché. Usa el archivo portátil para jugar sin conexión.'));
}

const ROSA =
  '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="32" r="25" fill="#123334" stroke="#d4ab5f" stroke-width="1.5"/><circle cx="32" cy="32" r="21" fill="none" stroke="#e9c572" stroke-width="2" stroke-dasharray="1 4.5"/><path d="M12 12 33 24 52 12 40 32 52 52 32 40 12 52 24 32Z" fill="#bd7942"/><path d="M32 0 39 25 64 32 39 39 32 64 25 39 0 32 25 25Z" fill="#ffe5a5"/><path d="M32 0 39 25 32 32 64 32 39 39 32 32 32 64 25 39 32 32 0 32 25 25 32 32Z" fill="#df973e"/><circle cx="32" cy="32" r="5" fill="#163e3b" stroke="#ffdc8e"/></svg>\n';
