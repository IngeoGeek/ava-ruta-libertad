'use strict';
// Puerto imaginado. La cuadrícula de 8 px sirve para buscar caminos y resolver colisiones.
const Bahia = (() => {
  const W = 640,
    H = 400,
    canvas = document.querySelector('#bay'),
    ctx = canvas.getContext('2d');
  const buffer = document.createElement('canvas');
  buffer.width = W;
  buffer.height = H;
  let g = buffer.getContext('2d'),
    seed = 737,
    blocks = [],
    water = [],
    trees = [],
    clock = 0;
  const R = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
    n = (x) => Math.floor(R() * x),
    pick = (a) => a[n(a.length)],
    cl = (x, a, b) => Math.min(b, Math.max(a, x));
  function box(x, y, w, h, c) {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function line(x, y, u, v, c, t = 1) {
    const l = Math.max(1, Math.abs(u - x), Math.abs(v - y));
    for (let k = 0; k <= l; k++) box(x + ((u - x) * k) / l, y + ((v - y) * k) / l, t, t, c);
  }
  function oval(x, y, w, h, c) {
    for (let j = -h; j <= h; j++) {
      let q = Math.round(w * Math.sqrt(1 - (j * j) / h / h));
      box(x - q, y + j, 2 * q + 1, 1, c);
    }
  }
  function block(x, y, w, h) {
    blocks.push([x, y, w, h]);
  }
  const dark = '#382e2c',
    cream = '#ffedbc',
    wood = '#794229',
    ochre = '#db9851',
    deep = '#1b4341';
  const coast = (y) =>
    Math.round(
      (154 + Math.cos(y * 0.019 + 1.6) * 36 + Math.sin(y * 0.047) * 10 - (y > 112 && y < 238 ? 14 : 0)) / 3,
    ) * 3;
  const river = (y) => Math.round((473 + Math.cos(y * 0.034 + 1) * 16 + Math.sin(y * 0.047) * 11) / 3) * 3;
  const wet = (x, y) => Math.min(x - coast(y), Math.abs(x - river(y)) - 16);
  const bridge = (x, y) => Math.abs(x - river(y)) < 46 && (Math.abs(y - 164) < 13 || Math.abs(y - 300) < 12);
  const deck = (x, y) => x >= 63 && x < 188 && y >= 162 && y < 184;
  function way(x, y) {
    return Math.min(
      Math.abs(y - 166),
      Math.abs(y - 300),
      Math.abs(x - 232),
      Math.abs(x - 388),
      Math.abs(x - 556),
      Math.abs(y - 228) + Math.max(0, x - 400),
      Math.abs(y - 358) + Math.max(0, x - 412),
      Math.abs(x - 317) + Math.max(0, 165 - y, y - 360),
    );
  }
  function ground() {
    for (let y = 0; y < H; y += 2)
      for (let x = 0; x < W; x += 2) {
        let d = wet(x, y),
          v = way(x, y),
          r = R(),
          rock = x > 269 && x < 382 && y > 175 && y < 271;
        let c =
          d < -62
            ? '#146685'
            : d < -32
              ? '#187f96'
              : d < -13
                ? '#2298a6'
                : d < -7
                  ? '#37afb0'
                  : d < -3
                    ? '#64c9bc'
                    : d < 0
                      ? '#afebcf'
                      : d < 2
                        ? '#f9efd1'
                        : d < 6
                          ? '#e6c17a'
                          : d < 13
                            ? '#f4d391'
                            : d < 17
                              ? '#d3b469'
                              : v < 10 + r * 5 || rock
                                ? '#e7bf7c'
                                : v < 15 + r * 3
                                  ? '#bca65d'
                                  : r < 0.12
                                    ? '#86ac50'
                                    : '#94b958';
        box(x, y, 2, 2, c);
      }
    for (let i = 0; i < 11000; i++) {
      let x = n(W),
        y = n(H),
        d = wet(x, y),
        v = way(x, y);
      if (d < -3) {
        box(x, y, n(7) + 1, 1, pick(['#d1fff633', '#173d6120', '#9cead044']));
        if (n(7) === 0) water.push([x, y, n(15)]);
      } else if (d < 16 || v < 13) box(x, y, n(3) + 1, 1, pick(['#ffecaf88', '#b8784444']));
      else if (d > 19) {
        box(x, y, 1 + n(3), 1 + n(2), pick(['#c7db6788', '#537d4144', '#678c4944']));
        if (n(14) == 0) {
          line(x, y, x - 1, y - 2, '#568442');
          box(x + 1, y - 2, 1, 2, '#658a38');
          box(x, y - 3, 1, 1, pick([cream, '#ffd145', '#ff8265']));
        }
      }
    }
    for (let j = 180; j < 272; j += 5)
      for (let i = 266 + (j % 2) * 5; i < 382; i += 10) {
        box(i, j, 9, 4, pick(['#dfb67b', '#efcb8f', '#e8c286', '#d7ae75']));
        box(i, j, 9, 1, '#f4d294');
      }
    for (let i = 0; i < 70; i++) {
      let x = n(640),
        y = n(400);
      if (wet(x, y) < -10) box(x, y, n(12) + 3, 1, '#d7ffee88');
    }
  }
  function pier(x, y, w, h, rail) {
    box(x - 1, y + 2, w + 3, h + 3, '#30534ab0');
    for (let j = 0; j < w; j += 4) {
      box(x + j, y, 4, h, wood);
      box(x + j, y, 3, h - 1, pick(['#b87542', '#dc9553', '#c88746']));
      box(x + j, y, 1, h - 1, '#edb86a');
      box(x + j + 1, y + n(h - 3), 1, 3, wood);
    }
    for (let k of [y, y + h]) {
      if (rail) {
        box(x, k - 4, w, 3, wood);
        box(x, k - 5, w, 1, ochre);
      }
      for (let j = 0; j < w; j += 14) {
        box(x + j - 1, k - 7, 4, 9, '#5b3f2c');
        box(x + j, k - 6, 2, 7, wood);
        box(x + j - 1, k - 8, 4, 2, '#e8b069');
      }
    }
  }
  function bush(x, y, a = 8, s = 0) {
    const row = [
      ['#204d38', '#39703e', '#63933c', '#92b74b'],
      ['#15483a', '#286340', '#418843', '#80b64b'],
      ['#284734', '#567b37', '#83a438', '#c1c84c'],
    ][s];
    oval(x, y, a, Math.round(a * 0.7), row[0]);
    oval(x - 1, y - 2, a - 1, Math.round(a * 0.65), row[1]);
    for (let i = 0; i < a * 1.3; i++) {
      let dx = n(a * 1.4) - a * 0.7,
        dy = n(a * 0.7) - a * 0.7;
      box(x + dx, y + dy, 3, 2, row[2]);
      if (n(3) === 0) box(x + dx, y + dy - 1, 2, 1, row[3]);
    }
  }
  function palm(x, y, a = 1) {
    let t = n(10) - 5,
      h = Math.round(32 * a),
      u = x + t,
      v = y - h;
    oval(x + 4, y, 12, 3, '#253b3450');
    for (let j = 0; j < h; j++) {
      let xx = x + (t * j) / h + Math.sin((j / h) * 3) * 3;
      box(xx - 2, y - j, 5, 1, '#543b27');
      box(xx - 1, y - j, 3, 1, j % 4 === 0 ? '#855435' : '#ba7640');
      box(xx - 1, y - j, 1, 1, ochre);
    }
    for (let [dx, dy] of [
      [-15, 10],
      [18, 12],
      [-20, -3],
      [19, -5],
      [-10, -12],
      [10, -15],
      [1, 11],
    ]) {
      for (let j = 0; j < 19; j++) {
        let k = j / 18,
          w = Math.sin(k * 3.14),
          xx = u + dx * k * a,
          yy = v + (dy * k - w * 6) * a;
        let m = Math.round((2 + 5 * w) * a);
        box(xx - 1, yy, 3, m, '#144732');
        box(xx - 1, yy, 2, m - 1, j % 3 ? '#28713b' : '#185d3c');
        box(xx - 1, yy, 2, m * 0.5, j % 4 ? '#579733' : '#78b53b');
        box(xx - 1, yy, 2, 1, '#b1c949');
      }
    }
    box(u - 2, v, 4, 3, wood);
    box(u + 1, v + 2, 3, 3, ochre);
  }
  function tree(x, y, s = 1) {
    oval(x + 4, y, 15, 5, '#26493766');
    box(x - 3, y - 19, 7, 20, wood);
    box(x - 2, y - 13, 2, 13, '#ab6939');
    for (let [dx, dy, a] of [
      [0, -17, 16],
      [-8, -22, 10],
      [7, -24, 11],
      [0, -30, 10],
    ])
      bush(x + dx * s, y + dy * s, Math.ceil(a * s), n(2));
  }
  function crate(x, y, b = 9) {
    box(x, y, b, b, dark);
    box(x + 1, y + 1, b - 2, b - 2, '#9f5934');
    box(x, y, b, 2, ochre);
    line(x + 1, y + 1, x + b - 2, y + b - 2, '#f1b761');
    line(x + 1, y + b - 2, x + b - 2, y + 1, '#d7974e');
    box(x, y, 1, b, '#f3c97c');
  }
  function pot(x, y) {
    oval(x, y, 4, 2, wood);
    box(x - 3, y - 6, 7, 6, '#b4522e');
    box(x - 4, y - 6, 9, 2, '#e9984e');
    bush(x, y - 8, 6, 1);
    for (let i = 0; i < 10; i++)
      box(x - 5 + n(10), y - 9 - n(5), 2, 2, pick(['#ffc274', '#ff6670', '#f83d4d']));
  }
  function tiles(x, y, w, h, kind = 0) {
    const shade = [
      ['#873b2c', '#b94c2e', '#db6c3c', '#fe9a52'],
      ['#61512c', '#97733c', '#c2974d', '#fae591'],
      ['#36403f', '#486060', '#66847b', '#98af8d'],
    ][kind];
    box(x - 3, y + h, w + 6, 4, '#64382a');
    for (let i = 0; i < h; i++) {
      let dx = Math.round((h - i) * 0.44),
        l = w - 2 * dx;
      box(x + dx - 1, y + i, l + 2, 1, shade[0]);
      box(x + dx, y + i, l, 1, i % 5 === 4 ? shade[1] : shade[2]);
      for (let k = dx + 1; k < w - dx - 2; k++)
        if (k % 4 === 0) {
          box(x + k, y + i, 1, 1, i % 5 === 4 ? shade[0] : shade[1]);
          box(x + k + 1, y + i, 1, 1, i % 5 === 4 ? shade[2] : shade[3]);
        }
    }
    box(x + Math.round(h * 0.43) - 2, y - 1, w - 2 * Math.round(h * 0.43) + 4, 3, shade[1]);
    box(x + Math.round(h * 0.43) - 2, y - 1, w - 2 * Math.round(h * 0.43) + 4, 1, shade[3]);
  }
  function windowAt(x, y, c) {
    box(x - 1, y - 1, 12, 15, cream);
    box(x, y, 10, 13, wood);
    box(x + 1, y + 1, 8, 10, deep);
    box(x + 2, y + 1, 2, 10, c);
    box(x + 6, y + 1, 2, 10, c);
    box(x, y + 5, 10, 1, wood);
    box(x - 2, y + 12, 14, 2, ochre);
  }
  function house(x, y, w, h, col = '#f6d899', roof = 0) {
    block(x - 1, y - h - 8, w + 2, h + 10);
    box(x + 4, y - h + 4, w + 5, h + 2, '#354b4077');
    box(x, y - h, w, h, '#9b6239');
    box(x + 1, y - h, w - 5, h - 2, col);
    box(x + 2, y - 5, w - 6, 4, '#cb8550');
    let m = x + Math.floor(w / 2);
    box(m - 8, y - 22, 17, 22, ochre);
    box(m - 6, y - 21, 13, 21, '#542f25');
    box(m - 5, y - 19, 5, 19, '#915037');
    box(m + 1, y - 19, 5, 19, wood);
    box(m + 2, y - 10, 2, 2, '#f0be4c');
    for (let a of [x + 7, x + w - 20]) windowAt(a, y - 20, '#4a8c80');
    box(x, y - h, w, 6, '#78473466');
    tiles(x - 4, y - h - 14, w + 8, 15, roof);
    pot(x + 4, y);
    pot(x + w - 4, y);
  }
  function pennant(x, y) {
    box(x, y, 2, 19, wood);
    box(x, y, 15, 6, '#bf462c');
    box(x, y + 2, 14, 2, '#efa446');
    box(x, y - 2, 2, 2, '#ffe292');
  }
  function cabildo() {
    let x = 335,
      y = 115;
    block(332, 40, 91, 78);
    box(330, y, 95, 5, '#a88256');
    box(330, y, 95, 2, '#f6dfa8');
    box(335, 56, 84, 59, '#ffedbf');
    for (let i = 0; i < 5; i++) {
      let a = x + 5 + i * 16;
      oval(a + 5, 99, 5, 6, '#a5764f');
      box(a, 99, 11, 16, '#835239');
      box(a + 2, 98, 8, 17, i === 2 ? '#382d2a' : '#533c2c');
      windowAt(a, 71, '#448478');
      box(a - 3, 85, 2, 30, '#fcf8d6');
    }
    box(332, 86, 90, 5, wood);
    box(332, 86, 90, 1, ochre);
    for (let i = 333; i < 421; i += 3) box(i, 80, 1, 7, wood);
    box(332, 79, 90, 2, '#784328');
    tiles(331, 45, 92, 19);
    box(365, 37, 23, 31, cream);
    box(362, 35, 29, 4, '#cf8753');
    box(365, 32, 23, 4, cream);
    oval(376, 48, 7, 7, wood);
    oval(376, 48, 6, 6, '#fff0bc');
    box(376, 43, 1, 6, dark);
    box(376, 48, 5, 1, dark);
    pennant(376, 14);
    pot(336, 117);
    pot(417, 117);
  }
  function tower(x, y) {
    block(x - 16, y - 51, 32, 51);
    box(x - 15, y - 46, 30, 46, '#ffe6b4');
    box(x + 10, y - 46, 5, 46, '#c78e55');
    for (let j of [y - 41, y - 20]) {
      box(x - 17, j, 34, 3, '#955936');
      box(x - 17, j, 34, 1, ochre);
      windowAt(x - 5, j + 5, '#406760');
    }
    tiles(x - 18, y - 58, 36, 14, 0);
    pennant(x - 1, y - 77);
  }
  function hut(x, y) {
    block(x - 20, y - 31, 41, 32);
    oval(x + 2, y, 25, 5, '#203a3055');
    box(x - 19, y - 20, 38, 20, '#f6de9b');
    for (let i = -17; i < 20; i += 6) box(x + i, y - 19, 2, 19, '#b16e38');
    box(x - 5, y - 16, 10, 16, '#432f22');
    for (let j = 0; j < 22; j++) {
      let a = Math.round(j * 1.18);
      box(x - a, y - 42 + j, 2 * a + 1, 2, j > 18 ? '#875022' : '#da9e45');
      for (let i = -a; i <= a; i += 3) box(x + i, y - 42 + j, 1, 2, pick(['#fcce70', '#c5893a', '#a56532']));
    }
  }
  function market(x, y, col) {
    block(x, y - 17, 35, 18);
    box(x, y - 20, 3, 20, wood);
    box(x + 32, y - 20, 3, 20, wood);
    box(x, y - 6, 35, 7, wood);
    box(x, y - 6, 35, 2, ochre);
    for (let j = 0; j < 9; j++) {
      box(x + 4 * j - 1, y - 25, 4, 12, j % 2 ? cream : col);
      box(x + 4 * j - 1, y - 16, 4, 4, j % 2 ? '#e3b465' : '#693c31');
    }
    for (let j = 0; j < 24; j++) box(x + n(32), y - n(4) - 8, 3, 3, pick(['#c43727', '#ffba30', '#78a039']));
  }
  function fountain(x, y) {
    block(x - 15, y - 9, 31, 18);
    oval(x + 3, y + 4, 21, 11, '#45423788');
    oval(x, y, 20, 11, '#83684e');
    oval(x, y - 3, 20, 10, cream);
    oval(x, y - 3, 17, 8, '#3899a2');
    oval(x, y - 3, 14, 6, '#60c5b7');
    box(x - 3, y - 17, 7, 16, '#b6905f');
    box(x - 2, y - 17, 3, 16, cream);
    oval(x, y - 17, 10, 5, '#aa7c4b');
    oval(x, y - 19, 10, 4, cream);
    oval(x, y - 19, 7, 3, '#41b9bb');
    box(x - 1, y - 26, 3, 7, '#fff0bd');
  }
  function ship(x, y) {
    oval(x, y + 1, 44, 5, '#104866aa');
    box(x - 42, y + 1, 65, 1, '#9aeee1');
    for (let i = 0; i < 15; i++) {
      box(
        x - 42 + i,
        y - 14 + i,
        86 - i * 2,
        1,
        i === 4 || i === 10 ? '#dfa250' : i < 7 ? '#9b4929' : '#603424',
      );
    }
    for (let i = -30; i < 30; i += 8) box(x + i, y - 8, 3, 3, dark);
    box(x - 38, y - 21, 16, 9, wood);
    box(x - 40, y - 21, 21, 2, '#ffbf59');
    line(x + 32, y - 12, x + 56, y - 26, '#70442a', 2);
    for (let [dx, h] of [
      [-25, 57],
      [0, 77],
      [23, 55],
    ]) {
      let a = x + dx,
        b = y - h;
      box(a, b, 2, h - 12, wood);
      line(a, b + 5, x + 43, y - 14, '#70442a');
      line(a, b + 7, x - 42, y - 14, '#65422c');
      box(a, b, 13, 4, '#db4228');
      box(a, b, 8, 1, '#ffa340');
      for (let j of [0, 1]) {
        let top = b + 9 + (j * (h - 25)) / 2,
          k = Math.floor((h - 26) / 2),
          w = dx === 0 ? 27 : 19;
        box(a - w / 2 - 1, top - 1, w + 4, 2, wood);
        for (let i = 0; i < k; i++) {
          let q = Math.sin((i / k) * 3.14),
            xx = Math.round(a - w / 2 + q * 4);
          box(xx - 1, top + i + 1, w + 1, 1, '#81512f');
          box(xx, top + i, w, 1, '#e5bd7d');
          box(xx + 2, top + i, w - 3 - Math.round(q * 2), 1, i > k - 4 ? '#f4d993' : '#fff5cf');
          box(xx + 5, top + i, 1, 1, '#fffae5');
        }
        if (!dx && j === 1) {
          box(a + 1, top + 4, 3, 13, '#b8412c');
          box(a - 4, top + 8, 13, 3, '#c34b31');
        }
      }
    }
  }
  function boat(x, y) {
    oval(x, y + 2, 16, 3, '#165767');
    for (let i = 0; i < 6; i++) box(x - 15 + i, y - 5 + i, 30 - i * 2, 1, i === 1 ? ochre : wood);
    line(x, y - 21, x, y - 5, dark);
    for (let i = 0; i < 13; i++) box(x + 1, y - 20 + i, i * 0.78, 1, cream);
  }
  function make() {
    ground();
    pier(63, 162, 126, 21, false);
    pier(423, 153, 88, 23, true);
    pier(414, 289, 92, 23, true);
    ship(65, 143);
    boat(49, 254);
    boat(116, 55);
    boat(82, 329);
    for (let p of [
      [82, 157],
      [92, 157],
      [87, 149],
      [135, 185],
      [146, 185],
      [185, 144],
      [196, 144],
      [190, 135],
      [413, 181],
    ])
      crate(...p);
    for (let i = 0; i < 75; i++) {
      let x = n(W),
        y = n(H);
      if (wet(x, y) > 20 && way(x, y) > 20 && (x > 595 || y < 36 || y > 380 || (x > 500 && y < 195)))
        trees.push([x, y, 0.72 + n(5) / 10]);
    }
    for (let x = 173; x < 660; x += 13) if (wet(x, 24) > 18) trees.push([x, 20 + n(21), 1.2]);
    for (let x = 129; x < 665; x += 14) if (wet(x, 390) > 22) trees.push([x, 391 + n(19), 0.85 + n(5) / 10]);
    for (let y = 21; y < 396; y += 13) trees.push([625 + n(20), y, 1.15]);
    for (let p of [
      [196, 70],
      [198, 109],
      [316, 108],
      [317, 69],
      [292, 62],
      [520, 92],
      [598, 104],
      [595, 129],
      [510, 239],
      [531, 264],
      [594, 260],
      [596, 211],
      [191, 298],
      [284, 290],
      [405, 281],
      [406, 322],
      [178, 361],
      [164, 383],
      [363, 364],
      [505, 374],
      [543, 380],
      [572, 366],
      [608, 367],
      [590, 333],
    ])
      trees.push(p);
    trees.sort((a, b) => a[1] - b[1]);
    for (let [x, y, s] of trees) {
      tree(x, y, s);
      if (y < 400 && way(x, y) > 16) block(x - 4, y - 6, 8, 9);
    }
    house(221, 114, 71, 30);
    box(221, 85, 71, 5, '#ffcf70');
    box(227, 82, 57, 4, wood);
    cabildo();
    tower(556, 107);
    house(167, 309, 83, 30, '#ffd995');
    house(344, 320, 54, 25, '#e69262', 2);
    hut(552, 256);
    hut(595, 236);
    market(163, 227, '#c43e29');
    market(203, 227, '#227e7d');
    market(244, 260, '#bd462a');
    market(512, 351, '#23847b');
    for (let [x, y] of [
      [187, 121],
      [156, 143],
      [298, 134],
      [420, 137],
      [530, 130],
      [590, 182],
      [415, 231],
      [212, 254],
      [286, 350],
      [342, 366],
      [156, 318],
      [542, 367],
      [162, 391],
      [174, 46],
      [167, 71],
      [529, 205],
      [256, 51],
    ]) {
      palm(x, y, 1);
      block(x - 3, y - 4, 6, 5);
    }
    for (let [x, y, w] of [
      [259, 317, 23],
      [455, 90, 19],
      [521, 203, 41],
      [569, 267, 29],
      [297, 262, 39],
      [279, 184, 19],
      [349, 184, 20],
      [355, 264, 20],
      [327, 263, 8],
      [274, 195, 5],
      [516, 321, 20],
    ])
      if (wet(x, y) > 12) {
        for (let j = 0; j < w; j += 8) {
          bush(x + j, y, 6);
          box(x + j, y - 5, 2, 2, '#ffaf39');
          box(x + j + 2, y - 3, 2, 2, '#fd6852');
        }
      }
    fountain(325, 228);
    for (let [x, y] of [
      [160, 192],
      [292, 239],
      [407, 153],
      [273, 340],
      [378, 232],
      [511, 268],
      [553, 125],
    ])
      pot(x, y);
    for (let i = 0; i < 22; i++) {
      let x = 51 + n(70),
        y = 370 + n(33);
      if (wet(x, y) > 12) bush(x, y, 10, 1);
    }
    for (let x = 65; x <= 130; x += 16) if (wet(x, 390) > 8) palm(x, 403, 0.9);
  }
  make();

  const outfits = [
    ['Pescador', '#35a6b6', '#bd7341', 0],
    ['Lancera', '#ecba4d', '#9a5636', 1],
    ['Impresor', '#a0a99a', '#e1a568', 2],
    ['Vendedora', '#f16143', '#995331', 3],
    ['Comerciante', '#5686bc', '#e9b275', 0],
    ['Artesana', '#b881bb', '#ac6644', 2],
    ['Joven de Mamatoco', '#f0d895', '#bf784c', 1],
    ['Mensajero', '#bc4a32', '#d28a53', 0],
  ];
  function person(x, y, id, step = 0, flip = 1, hero = false) {
    const [, shirt, skin, hair] = outfits[id];
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.scale(flip, 1);
    oval(0, 0, 8, 2, '#332a3266');
    let l = step ? Math.round(Math.sin(step) * 2) : 0;
    for (let i of [-1, 1]) {
      box(-2 + i * 3, -6, 4, 7 - Math.max(0, l * i), dark);
      box(-2 + i * 3, -7, 4, 5, '#344465');
    }
    if (step) g.translate(0, -Math.abs(l) % 2);
    box(-6, -15, 12, 10, dark);
    box(-5, -14, 10, 8, shirt);
    box(-4, -14, 2, 7, '#fff1bc88');
    box(-7, -12, 3, 6, skin);
    box(5, -13, 3, 6, skin);
    box(5, -13, 3, 3, shirt);
    box(-6, -24, 13, 11, dark);
    box(-5, -23, 11, 9, skin);
    box(-5, -21, 2, 7, '#5e2d27aa');
    box(0, -20, 2, 3, dark);
    box(5, -20, 1, 3, dark);
    box(1, -15, 3, 1, wood);
    box(-6, -24, 13, 3, dark);
    box(-6, -21, 2, 4, dark);
    if (hair === 0) {
      box(-9, -23, 19, 2, wood);
      box(-10, -24, 21, 2, '#ffdf86');
      box(-6, -28, 13, 5, '#deb25d');
      box(-5, -29, 11, 2, cream);
      box(-6, -26, 13, 2, '#a4412e');
    }
    if (hair === 1) {
      box(-7, -25, 14, 5, dark);
      box(-7, -21, 3, 10, dark);
      box(-7, -25, 13, 2, '#d85539');
      box(-9, -25, 4, 4, '#e95e2f');
    }
    if (hair === 2) {
      box(-5, -26, 10, 4, '#482e26');
      box(-7, -23, 4, 6, dark);
    }
    if (hair === 3) {
      box(-7, -26, 13, 5, '#f4ac45');
      box(-7, -24, 13, 1, '#f98737');
      box(-7, -28, 6, 4, '#f38b40');
    }
    if (hero) {
      box(-6, -15, 11, 2, '#d7442e');
      line(-4, -13, 4, -6, wood, 2);
      box(1, -10, 6, 5, wood);
      box(1, -10, 6, 2, '#fbc062');
    }
    g.restore();
  }
  function portrait(id) {
    const cv = document.createElement('canvas');
    cv.width = 40;
    cv.height = 40;
    const old = g;
    g = cv.getContext('2d');
    if (id >= 0) person(20, 36, id, 0, 1, true);
    else {
      oval(19, 30, 14, 14, '#142737');
      box(11, 22, 13, 14, '#32465a');
      box(12, 23, 3, 11, '#576774');
      oval(20, 23, 13, 6, '#fcdf98');
      oval(19, 20, 11, 6, '#fff1cf');
      oval(20, 14, 11, 11, '#132739');
      box(11, 8, 9, 10, '#31526a');
      box(11, 11, 4, 6, '#557187');
      box(15, 4, 12, 3, '#385065');
      box(20, 9, 8, 8, cream);
      box(23, 9, 4, 6, deep);
      box(25, 9, 2, 2, '#fff');
      box(27, 14, 9, 5, '#f7b646');
      box(27, 14, 6, 2, '#ffe69a');
      box(33, 17, 4, 5, '#e57c23');
      box(15, 1, 5, 4, '#a83e32');
      box(17, 0, 5, 4, '#fb763c');
      box(18, 26, 8, 4, '#cf542e');
      box(26, 28, 5, 8, '#e4582e');
    }
    g = old;
    return cv.toDataURL();
  }
  const pass = (x, y) =>
    x >= 4 &&
    x < W - 4 &&
    y >= 10 &&
    y < H - 5 &&
    (wet(x, y) >= 2 || bridge(x, y) || deck(x, y)) &&
    !blocks.some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h);
  const cell = (x, y) => cl(Math.floor(y / 8), 0, 49) * 80 + cl(Math.floor(x / 8), 0, 79),
    XY = (i) => [(i % 80) * 8 + 4, Math.floor(i / 80) * 8 + 4];
  let player = [244, 188],
    path = [],
    goal = null,
    onArrive = null,
    face = 1,
    keys = {},
    last = 0,
    zoom = false,
    cam = [0, 0, W, H],
    paused = false;
  const reduced = () =>
    matchMedia('(prefers-reduced-motion:reduce)').matches ||
    document.documentElement.classList.contains('quiet');
  function route(x, y) {
    let start = cell(...player),
      q = [start],
      p = new Int16Array(4000).fill(-1),
      best = start,
      dist = Infinity;
    p[start] = start;
    for (let k = 0; k < q.length; k++) {
      let c = q[k],
        [u, v] = XY(c),
        d = (u - x) ** 2 + (v - y) ** 2;
      if (d < dist) {
        dist = d;
        best = c;
      }
      if (d <= 1) break;
      for (let b of [c + 1, c - 1, c + 80, c - 80])
        if (p[b] === -1 && Math.abs((c % 80) - (b % 80)) < 2 && pass(...XY(b))) {
          q.push(b);
          p[b] = c;
        }
    }
    let res = [];
    while (best !== start) {
      res.unshift(XY(best));
      best = p[best];
    }
    return { res, dist };
  }
  function cancel() {
    keys = {};
    path = [];
    goal = onArrive = null;
  }
  function walk(x, y, arrive = null) {
    cancel();
    let { res, dist } = route(x, y);
    path = res;
    goal = res.at(-1);
    onArrive = dist < 210 ? arrive : null;
    if (reduced() && goal) {
      player = goal;
      path = [];
    }
    if (path.length === 0) {
      let a = onArrive;
      cancel();
      if (a) a();
    }
    return dist;
  }
  function go(dt) {
    let dx = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0),
      dy = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0);
    if (dx || dy) {
      path = [];
      goal = onArrive = null;
      let v = (dt * 100) / Math.hypot(dx, dy);
      if (pass(player[0] + dx * v, player[1])) player[0] += dx * v;
      if (pass(player[0], player[1] + dy * v)) player[1] += dy * v;
      if (dx) face = dx;
      return true;
    }
    if (path.length) {
      let [x, y] = path[0];
      dx = x - player[0];
      dy = y - player[1];
      let d = Math.hypot(dx, dy),
        v = dt * 175;
      if (dx) face = Math.sign(dx);
      if (d <= v) {
        player = path.shift();
        if (!path.length) {
          let a = onArrive;
          cancel();
          if (a) a();
        }
      } else {
        player[0] += (dx * v) / d;
        player[1] += (dy * v) / d;
      }
      return true;
    }
    return false;
  }
  function paint(time) {
    let dt = Math.min(0.05, (time - last) / 1000);
    last = time;
    if (!paused && !document.hidden) {
      if (!reduced()) clock += dt;
      let moving = go(dt);
      if (zoom) {
        let h = 235,
          w = Math.round((h * canvas.clientWidth) / canvas.clientHeight);
        cam = [
          cl(Math.round(player[0] - w * 0.5), 0, W - w),
          cl(Math.round(player[1] - 134), 0, H - h),
          w,
          h,
        ];
      } else cam = [0, 0, W, H];
      if (canvas.width !== cam[2] || canvas.height !== cam[3]) {
        canvas.width = cam[2];
        canvas.height = cam[3];
      }
      g = ctx;
      g.save();
      g.translate(-cam[0], -cam[1]);
      g.drawImage(buffer, 0, 0);
      if (window.puertoTono) box(0, 0, W, H, window.puertoTono);
      for (let [x, y, j] of water)
        if (Math.cos(clock * 2 + j + x) > 0.6)
          box(x + Math.sin(j + clock * 2) * 2, y, 1 + (j % 6), 1, '#defffabb');
      for (let i = 0; i < 5; i++) {
        let x = ((40 + clock * (6 + i) + i * 125) % 670) - 10,
          y = 28 + Math.sin(i + clock * 0.5) * 9 + (i % 2) * 37,
          b = Math.round(Math.sin(i + clock * 4) * 2);
        line(x, y, x + 4, y - b - 1, '#fff8df');
        line(x, y, x - 4, y - b - 1, '#fff8df');
      }
      for (let j of [1, -1])
        for (let i = 0; i < 9; i++)
          box(325 + j * (7 + i * 0.42), 210 + i + Math.sin(i + clock * 4), 1, 2, '#fffcd1');
      if (goal) {
        path.forEach(([x, y], i) => {
          if (i % 2 === 0) {
            box(x - 2, y - 2, 4, 4, '#85482c');
            box(x - 1, y - 1, 3, 3, '#ffdf75');
          }
        });
      }
      let crowd = [
        [151, 186, 7],
        [216, 156, 2],
        [303, 160, 1],
        [383, 204, 5],
        [517, 181, 6],
        [583, 282, 4],
        [207, 245, 3],
        [279, 302, 0],
        [335, 371, 3],
        [238 + Math.sin(clock * 0.43) * 52, 353, 4, clock * 6, Math.sign(Math.cos(clock * 0.43)) || 1],
        [564, 149 + Math.sin(clock * 0.59) * 23, 2, clock * 6],
        [180 + Math.sin(clock * 0.5) * 17, 266, 5, clock * 6],
        [...player, window.heroId || 0, moving ? clock * 19 : 0, face, true],
      ];
      crowd.sort((a, b) => a[1] - b[1]).forEach((z) => person(...z));
      let x = player[0],
        y = player[1] - 37 + Math.sin(clock * 3) * 1.5;
      for (let i = 0; i < 7; i++) {
        box(x - 6 + i, y + i, 13 - i * 2, 1, '#242e2c');
        if (i < 5) box(x - 4 + i, y + i + 1, 9 - i * 2, 1, '#fff3c7');
      }
      g.restore();
      positionPins();
    }
    requestAnimationFrame(paint);
  }
  let pins = [],
    lastCam = '';
  function positionPins() {
    if (lastCam === cam.join()) return;
    lastCam = cam.join();
    for (let { el, x, y } of pins) {
      el.style.left = ((x - cam[0]) * 100) / cam[2] + '%';
      el.style.top = ((y - cam[1]) * 100) / cam[3] + '%';
    }
  }
  function setPins(locations) {
    lastCam = '';
    let holder = document.querySelector('#markers');
    holder.replaceChildren();
    pins = locations.map((l) => {
      let el = document.createElement('button');
      el.className = 'pin ' + l.style;
      el.title = l.name;
      el.setAttribute('aria-label', l.name);
      el.innerHTML = l.html;
      el.onclick = l.run;
      holder.append(el);
      return { ...l, el };
    });
    positionPins();
  }
  function start() {
    canvas.onclick = (e) => {
      let b = canvas.getBoundingClientRect();
      let x = ((e.clientX - b.x) / b.width) * cam[2] + cam[0],
        y = ((e.clientY - b.y) / b.height) * cam[3] + cam[1];
      let target = pins.find((p) => Math.hypot(p.x - x, p.y - y) < 18);
      if (target) target.run();
      else walk(x, y);
    };
    document.addEventListener('keydown', (e) => {
      if (paused || e.ctrlKey || e.altKey || e.metaKey) return;
      let k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd'].includes(k)) {
        e.preventDefault();
        keys[k] = true;
      }
      if (k === 'e' && !e.repeat) {
        let closest = [...pins].sort((a, b) => distance(a) - distance(b))[0];
        if (closest && distance(closest) < 41) closest.run();
        else window.avisar('Acércate a una señal o tócala en el mapa.');
      }
    });
    addEventListener('keyup', (e) => delete keys[e.key.toLowerCase()]);
    addEventListener('blur', cancel);
    requestAnimationFrame(paint);
  }
  const distance = (p) => Math.hypot(p.x - player[0], p.y - player[1]);
  return {
    start,
    cancel,
    setPins,
    walk,
    portrait,
    outfits,
    route,
    pass,
    stop(v) {
      paused = v;
      cancel();
    },
    toggle() {
      zoom = !zoom;
      return zoom;
    },
    where() {
      return [...player];
    },
    place(p) {
      if (p && pass(...p)) player = p;
    },
  };
})();
