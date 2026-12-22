'use strict';
// Los identificadores de los ocho perfiles anteriores se conservan para partidas en curso.
const AVATARES = [2, 0, 5, 4, 3, 7, 6, 8, 1];
const nombreHeroe = (i) => Diorama.nombres[AVATARES[i]];
const imagenHeroe = (i) => ARTE[i < 0 ? 'kuntur' : 'pj' + AVATARES[i]];
const ETAPAS = ['CASO', 'PISTA', 'PISTA', 'PISTA', 'DECIDE'];
const LUGARES = [
  'Santafé',
  'Cartagena',
  'Llanos y Boyacá',
  'Santa Marta y Mamatoco',
  'La República',
  'Santa Marta',
];
let focoRuta = 0,
  viajando = 0;
const pausa = () => s.quiet || matchMedia('(prefers-reduced-motion: reduce)').matches;
function colocarFigura() {
  let intro = !s.alias;
  const el = $('#ligero');
  el.hidden = Diorama.disponible;
  if (el.hidden) return;
  const fondo = intro ? 'portada' : 'paisaje' + Math.min(s.m, 5);
  el.style.backgroundImage = 'url("' + ARTE[fondo] + '")';
  $('#figura').src = intro ? ARTE['pj' + Diorama.elegido] : imagenHeroe(s.hero);
  const ancho = innerWidth,
    alto = innerHeight,
    vertical = ancho < alto;
  const panel = $(intro ? '#menuBox' : '#rBox').getBoundingClientRect();
  const arriba = intro
    ? $('#menu').getBoundingClientRect().bottom
    : $('#rTop').getBoundingClientRect().bottom;
  const bajo = (vertical ? panel.top : alto) - (intro ? 62 : 14);
  const centro = vertical ? ancho / 2 : panel.left / 2;
  if (intro) Object.assign($('#pjTag').style, { left: centro + 'px', top: bajo + 5 + 'px' });
  const size = Math.min(centro * 1.3, Math.max(78, (bajo - arriba) * 0.82), 310);
  el.style.setProperty('--pie', arriba + (bajo - arriba) * 0.51 + size * 0.42 + 'px');
  el.style.setProperty('--ix', centro + 'px');
  el.style.setProperty('--ancho', size * 1.25 + 'px');
  el.style.setProperty('--alto', size * 0.23 + 'px');
  Object.assign($('#figura').style, {
    width: size + 'px',
    left: centro + 'px',
    top: arriba + (bajo - arriba) * 0.51 + 'px',
  });
}
window.sinGL = colocarFigura;
window.alElegir = (i) => {
  $$('.charbtn').forEach((button, k) => button.setAttribute('aria-pressed', i === k));
  colocarFigura();
};
window.toqueRuta = () => sfx(490, 0.1);
window.addEventListener('resize', colocarFigura);
function mostrarInicio() {
  $('#ruta').hidden = true;
  for (const id of ['menu', 'pjTag', 'menuBottom']) $('#' + id).hidden = false;
  Diorama.portada();
  colocarFigura();
}
function ingresar(tipo) {
  const campo = $('#nick');
  if (!campo.value.trim()) {
    $('#loginErr').textContent = 'Elige un apodo para comenzar.';
    campo.focus();
    return;
  }
  s.alias = campo.value.trim();
  s.group = $('#code').value.trim();
  s.hero = AVATARES.indexOf(Diorama.elegido);
  s.mode = tipo;
  s.phase = tipo === 'clase' ? 'pre' : 'start';
  save();
  render();
  if (tipo === 'clase') assess();
}
function estadoEstacion(i) {
  const caso = Math.floor(i / 5),
    pos = i % 5;
  if (caso < s.m) return 'done';
  if (caso > s.m || (s.phase === 'pre' && i > 0)) return 'lock';
  if (caso === 5)
    return pos === 0 ? (s.phase === 'start' ? 'open' : 'done') : s.phase === 'start' ? 'lock' : 'open';
  if (pos === 0) return s.phase === 'start' || s.phase === 'pre' ? 'open' : 'done';
  if (pos < 4) return s.proof.includes(caso * 10 + pos - 1) ? 'done' : s.phase === 'start' ? 'lock' : 'open';
  return ['hunt', 'start'].includes(s.phase) ? 'lock' : 'open';
}
function objetivo() {
  if (s.m >= 6) return 26;
  if (s.m === 5) return s.phase === 'start' ? 25 : 26;
  let base = s.m * 5;
  if (s.phase === 'hunt')
    return base + 1 + CASOS[s.m].clues.findIndex((_, i) => !s.proof.includes(s.m * 10 + i));
  return base + (['pre', 'start'].includes(s.phase) ? 0 : 4);
}
function progreso() {
  let xp = s.proof.length * 100 + Math.min(s.m, 5) * 500 + s.court * 200 + (s.m === 6 ? 400 : 0);
  let niveles = [
    [0, 'Recluta'],
    [500, 'Explorador'],
    [1500, 'Cronista'],
    [3000, 'Historiador'],
    [4800, 'Guardián'],
  ];
  let j = niveles.filter(([v]) => v <= xp).length - 1;
  let [inicio, nombre] = niveles[j],
    fin = niveles[j + 1]?.[0] || 5000;
  $('#xpTxt').textContent = xp + ' / ' + fin + ' XP';
  $('#xpLvl').textContent = nombre;
  $('#xpFill').style.width = (100 * (xp - inicio)) / (fin - inicio) + '%';
}
function render() {
  clearTimeout(viajando);
  viajando = 0;
  document.documentElement.classList.toggle('quiet', pausa());
  Diorama.quiet(pausa());
  if (!s.alias) return mostrarInicio();
  for (let id of ['menu', 'pjTag', 'menuBottom']) $('#' + id).hidden = true;
  $('#ruta').hidden = false;
  let k = Math.min(5, s.m);
  $('#rWho').textContent = s.alias;
  $('#rSync').textContent = localOK ? 'Guardado aquí' : 'Sin guardar';
  $('#journal').innerHTML = ico('book') + ' ' + s.proof.length + '/15';
  $('#journal').setAttribute('aria-label', 'Libreta de pruebas, ' + s.proof.length + ' de 15 pistas');
  progreso();
  focoRuta = objetivo();
  let estados = Array.from({ length: 27 }, (_, i) => estadoEstacion(i));
  $('#rDots').innerHTML = estados
    .map((state, i) => {
      let a = Math.floor(i / 5),
        pos = i % 5,
        tag = i === 25 ? 'CABILDO' : i === 26 ? 'ALEGATO' : ETAPAS[pos];
      const nombre = pos > 0 && pos < 4 && i < 25 ? CASOS[a].clues[pos - 1][2] : CASOS[a].title;
      return (
        (pos === 0 ? '<span class="msep">M' + (a + 1) + '</span>' : '') +
        '<button class="sdot ' +
        state +
        '" data-step="' +
        i +
        '" aria-label="Estación ' +
        (i + 1) +
        '. ' +
        tag +
        ' · ' +
        nombre +
        (state === 'lock' ? ', bloqueada' : state === 'done' ? ', completada' : '') +
        '" ' +
        (state === 'lock' ? 'aria-disabled="true"' : '') +
        '><span>' +
        (i + 1) +
        '</span><small>' +
        (state === 'done' ? '✓' : state === 'lock' ? 'BLOQ.' : tag) +
        '</small></button>'
      );
    })
    .join('');
  $$('.sdot').forEach((b, i) => (b.onclick = () => irAEstacion(i)));
  $('#sMod').textContent = 'Módulo ' + (k + 1) + ' · ' + LUGARES[k];
  $('#continue').onclick = next;
  situar(focoRuta, estados);
  colocarFigura();
}
function situar(i, estados = Array.from({ length: 27 }, (_, i) => estadoEstacion(i))) {
  focoRuta = i;
  const caso = CASOS[Math.min(5, s.m)],
    pista = s.phase === 'hunt' && !s.repair;
  $$('.sdot').forEach((el, j) => {
    el.classList.toggle('cur', j === i);
    if (i === j) el.setAttribute('aria-current', 'step');
    else el.removeAttribute('aria-current');
  });
  const b = $('.sdot.cur'),
    dots = $('#rDots');
  if (b) dots.scrollLeft = b.offsetLeft - dots.offsetLeft - dots.clientWidth / 2 + 27;
  const [mensaje, accion] = status();
  const pistaIndice = (i % 5) - 1;
  const info = pista && pistaIndice >= 0 && pistaIndice < 3 ? caso.clues[pistaIndice] : null;
  $('#sKind').textContent =
    i +
    1 +
    ' · ' +
    (s.repair
      ? 'RETO'
      : s.m >= 6
        ? 'RESULTADOS'
        : s.phase === 'pre'
          ? 'SABERES PREVIOS'
          : s.phase === 'post'
            ? 'CIERRE'
            : s.m === 5
              ? 'CABILDO'
              : info
                ? 'PISTA ' + (pistaIndice + 1)
                : s.phase === 'start'
                  ? 'INVESTIGACIÓN'
                  : 'CONCLUSIÓN');
  $('#sTitle').textContent = info ? info[2] : s.m === 6 ? '¡Ruta completada!' : caso.title;
  $('#sInfo').textContent = info
    ? 'Busca las tres pistas en el orden que prefieras. Toca su número para investigar.'
    : mensaje;
  $('#continue').textContent = info ? 'Examinar pista ' + (pistaIndice + 1) : accion;
  $('#continue').onclick = info ? () => find(pistaIndice) : next;
  Diorama.entrar(AVATARES[s.hero], i, estados, false);
}
function irAEstacion(i) {
  if (!s.alias || dialog.open || viajando || i < 0 || i > 26) return;
  if (s.repair) return repair();
  if (['pre', 'post'].includes(s.phase)) return assess();
  let k = Math.floor(i / 5),
    pos = i % 5;
  if (estadoEstacion(i) === 'lock')
    return avisar(
      k > s.m
        ? 'Completa primero el caso ' + (s.m + 1) + '.'
        : s.phase === 'start'
          ? 'Abre el caso para iniciar la búsqueda.'
          : 'Necesitas las tres pistas para decidir.',
    );
  if (k < s.m) return visit(k);
  if (k === 5 || pos === 4) return next();
  if (!pos)
    return s.phase === 'start'
      ? brief()
      : view('Caso ' + (k + 1), CASOS[k].title, '<div class="paper">' + CASOS[k].rumor + '</div>', [
          ['Seguir la ruta', back],
        ]);
  if (s.phase === 'hunt') return find(pos - 1);
  return clue(pos - 1);
}
window.irAEstacion = irAEstacion;
function find(i) {
  if (viajando || s.repair || s.phase !== 'hunt' || !CASOS[s.m]?.clues[i]) return;
  let saltar = focoRuta !== s.m * 5 + 1 + i;
  situar(s.m * 5 + 1 + i);
  if (!saltar || pausa() || !Diorama.disponible) return clue(i);
  viajando = setTimeout(() => {
    viajando = 0;
    clue(i);
  }, 610);
}
function iniciar() {
  $('#play').onclick = () => ingresar('clase');
  $('#free').onclick = () => ingresar('libre');
  $('#docBtn').onclick = teacher;
  $('#nick').onkeydown = (e) => {
    if (e.key === 'Enter') ingresar('clase');
  };
  $('#journal').onclick = journal;
  $('#more').onclick = menu;
  $('#sStudy').onclick = () => {
    view('Expediente Santa Marta', 'Tu ruta', routeList());
    casesClick();
  };
  window.addEventListener('keydown', (e) => {
    if (
      dialog.open ||
      viajando ||
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      !s.alias ||
      e.target.matches('input,select,textarea')
    )
      return;
    const key = e.key.toLowerCase();
    if (key === 'e') {
      e.preventDefault();
      return $('#continue').click();
    }
    let dir = ['arrowright', 'arrowup', 'w', 'd'].includes(key)
      ? 1
      : ['arrowleft', 'arrowdown', 's', 'a'].includes(key)
        ? -1
        : 0;
    if (dir && s.phase === 'hunt' && !s.repair) {
      e.preventDefault();
      situar(s.m * 5 + 1 + ((focoRuta - s.m * 5 - 1 + dir + 3) % 3));
    }
  });
  alElegir(Diorama.elegido);
  render();
  Diorama.iniciar();
  document.fonts.ready.then(colocarFigura);
  if (!Diorama.disponible) $('#c').hidden = true;
  if (!localOK) avisar('No hay guardado local. Descarga el registro antes de salir.');
  if (
    'serviceWorker' in navigator &&
    /^https?:$/.test(location.protocol) &&
    document.querySelector('link[rel="manifest"]')
  )
    navigator.serviceWorker
      .register('sw.js')
      .catch(() => avisar('Sin caché. Usa el archivo portátil para jugar sin conexión.'));
}
