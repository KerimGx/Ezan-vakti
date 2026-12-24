// Yeni diyarlar: Yakamoz Limanı, Fısıltı Ormanı, Tuz Gölü Bozkırı
import * as P from './props.js';
import * as X from './props2.js';
import { noise, fbm, ss, lerp, rng, mixc } from './kit.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  T = P.trees,
  hyp = Math.hypot;
const box = (x, z, R0, R1) => ss(R0, R1, Math.max(Math.abs(x), Math.abs(z)) + noise(x * 0.12, z * 0.12) * 5);
/** ev + tabela: kapı +z yönünde */
const ev = (W, o, x, z, ry, k, bx) => {
  const w = o.w || 4.4,
    d = o.d || 3.8;
  W.put(P.house(o), x, z, { ry, box: bx || [w + 0.6, d + 0.8] });
  if (k) {
    const lx = w / 2 + 0.3,
      lz = d / 2 + 0.1;
    W.put(X.tabela(k), x + lx * C(ry) + lz * S(ry), z - lx * S(ry) + lz * C(ry), { ry: ry + PI / 2, y: W.T.h(x, z) });
  }
};
export const YENI = {
  liman: {
    name: 'Yakamoz Limanı',
    sub: 'Denizin kokusu, martıların türküsü',
    size: 112,
    music: 'liman',
    arena: 'kiyi',
    lit: 'f_liman',
    ek: 1,
    lvA: [3, 50],
    spawn: { x: 0, z: -44, ry: 0 },
    shrine: { x: 7.5, z: 6.4 },
    tower: { x: 37, z: 36, h: 9, c: '#ffffff', c2: '#3f7fc0' },
    pal: { g1: '#a4d46c', g2: '#83c45f', g3: '#d6df80', path: '#e6d6b6', sand: '#f3e2b4', rock: '#c2b5a8', rock2: '#9d8f92', shore: 1.1 },
    flowers: ['#ff8fae', '#ffffff', '#7fb8ff'],
    grassH: 0.9,
    light: { sun: [0.42, 0.7, 0.5], c: '#fff0cf', i: 2.75, sky: '#cfeaff', gr: '#c9b999', hi: 1.5 },
    sky: { top: '#2f8fe0', mid: '#8fd8f6', low: '#fff2d6', cloud: 0.55 },
    fog: { a: '#cfeaf6', b: '#fff0cf', near: 40, far: 150, y: 0, h: 0.04 },
    mount: null,
    seaSize: 460,
    water: { y: 0, a: '#7ae6e4', b: '#1c7fc0' },
    h: (x, z) => {
      const k = ss(-31, -20, x),
        land = 1.05 + fbm(x * 0.05, z * 0.05, 3) * 2.2 * ss(-6, -16, z),
        a = lerp(-5, 9.6, k),
        b = lerp(19, 11.4, k);
      return (
        lerp(land, -3.8, ss(a, b, z + (noise(x * 0.15, z * 0.15) - 0.5) * 6 * (1 - k))) +
        ss(41, 53, -z + noise(x * 0.1, 4) * 4) * 9 +
        ss(45, 54, Math.abs(x) + noise(z * 0.1, 9) * 4) * 8 * ss(10, 0, z)
      );
    },
    flats: [
      { x: 0, z: 2.6, w: 50, d: 8.8, h: 1, fall: 4 },
      { x: 37, z: 36, r: 5, h: 1.5, fall: 3 },
      { x: -9, z: -19, r: 4, h: 1.5 },
      { x: 9, z: -19, r: 4, h: 1.5 },
    ],
    paths: [
      {
        pts: [
          [0, -62],
          [0, -44],
          [1.5, -30],
          [0, -18],
          [0, -6],
          [0, 4],
        ],
        w: 2,
        min: 1,
      },
      {
        pts: [
          [-30, 2],
          [-14, 2.4],
          [0, 2.6],
          [14, 2.4],
          [26, 3],
        ],
        w: 3.4,
        min: 1,
      },
      {
        pts: [
          [-22, 2.5],
          [-32, 0],
          [-42, -2],
        ],
        w: 1.4,
      },
      {
        pts: [
          [1, -27],
          [-14, -26],
          [-32, -28],
        ],
        w: 1.4,
      },
      {
        pts: [
          [1, -29],
          [16, -27],
          [32, -26],
        ],
        w: 1.4,
      },
      {
        pts: [
          [24, 4],
          [31, 12],
          [35, 22],
          [37, 33],
        ],
        w: 2.1,
        soft: 2.4,
        min: 1.15,
      },
    ],
    exits: [
      { x: 0, z: -50, r: 3, to: 'koy', at: 's', name: 'Çınaraltı Köyü' },
      {
        x: 19,
        z: 19,
        r: 1.3,
        to: 'ada',
        at: 'n',
        name: 'İmbat Adası',
        need: 'k2',
        msg: 'İskelenin ucunda bir kayık bağlı. Rüzgâr sormuş gibi esiyor: Nereye? Henüz gidecek bir adresin yok.',
      },
    ],
    entry: { s: { x: 19, z: 14.8, ry: PI }, n: { x: 0, z: -44, ry: 0 } },
    build(W) {
      const y = W.T.h(0, 0);
      ev(W, { seed: 11, c: '#fff4dc', roof: '#c9574a', shut: '#3f7fb8', door: '#3f7fb8' }, -20, -4.6, 0, 'kahve');
      ev(W, { seed: 12, c: '#e6f2f6', roof: '#3f8fb0', shut: '#e2874c', door: '#e2874c', w: 5 }, -12.2, -4.6, 0, 'balik');
      ev(W, { seed: 13, c: '#fbe3c2', roof: '#b8654f', shut: '#2f8f86', door: '#2f8f86', w: 4 }, -5, -4.8, 0, 'olta');
      ev(W, { seed: 14, c: '#f3f7fb', roof: '#2f7fa8', shut: '#5fc4d6', door: '#2f6f9a', w: 6, d: 4.6 }, 8, -5, 0, 0);
      ev(W, { seed: 15, c: '#f9ead0', roof: '#a8503a', shut: '#8f5f9f', door: '#8f5f9f', w: 5.4, d: 4.2 }, 17, -4.8, 0, 'han');
      ev(W, { seed: 16, c: '#fff0d8', roof: '#d8794a', shut: '#c9574a', door: '#c9574a', w: 4 }, 9.4, -19, -PI / 2, 'simit');
      ev(W, { seed: 17, c: '#eaf4ea', roof: '#5f8f9a', shut: '#d9943f', door: '#4f7fb8', w: 4 }, -9.4, -19, PI / 2, 0);
      for (let i = 0; i < 6; i++) W.put(X.rihtim(9), -22 + i * 9, 10, { y: 0 });
      W.decks.push({ x: -26.4, z: 9.95, L: 53.4, w: 1.7, y: 1.02, ry: PI / 2 });
      for (const [x, L] of [
        [-15, 9],
        [2.5, 11],
        [19, 9],
      ]) {
        W.put(P.pier(L), x, 10.5, { y: 0.58 });
        W.decks.push({ x, z: 10.3, L: L + 0.5, w: 1.9, y: 1.02, ry: 0 });
      }
      for (const [x, z, r, c, s] of [
        [-11.6, 16, 0.08, '#2f7fb8', 1],
        [6.2, 17.4, PI + 0.1, '#c9574a', 1.05],
        [15.4, 15.4, -0.1, '#2f8f86', 0.9],
        [-24, 15, 1.3, '#d9943f', 0.85],
      ]) {
        W.put(X.tekne(c), x, z, { y: -0.12, ry: r, s });
        W.collide(x, z, 1.6 * s);
      }
      for (const [x, z, r, c] of [
        [-18.2, 14.6, 0.3, '#e2574c'],
        [-33, 9.5, 2.2, '#f0b03f'],
      ])
        W.put(P.boat(c), x, z, { y: z < 10 ? W.T.h(x, z) + 0.1 : 0.02, ry: r, s: 1.2 });
      for (const x of [-21, -11, -2.6, 7.6, 13.5, 24]) W.put(X.baba(), x, 9.7, { y: 1.02, col: 0.3 });
      W.put(X.aglar(), -8.5, 7.6, { ry: 0.1, box: [3.2, 0.5] });
      W.put(X.aglar(), 24, 1, { ry: -1.2, box: [0.5, 3] });
      W.put(X.capa(), 12.4, 7.2, { ry: 0.5, col: 0.5, s: 1.2 });
      W.put(X.flama(11), -6, 1.2, { y, ry: 0.05 });
      W.put(X.flama(9), 7.6, 1.4, { y, ry: -0.04 });
      for (const [x, z, r] of [
        [-17, 7.6, PI],
        [-3, 7.8, PI],
        [21, 7.6, PI],
        [33.4, 38, 2],
      ])
        W.put(X.bank(), x, z, { ry: r, box: [1.8, 0.6] });
      W.put(P.cesme(), -14.6, 5.4, { ry: PI, box: [3, 2] });
      W.put(P.stall('#3f8fc0', 0), 13.4, 1.9, { ry: 0, box: [2.6, 1.6] });
      W.put(P.basket(), 15.2, 2.6, { col: 0.4 });
      for (const [x, z, a] of [
        [-24, 5.6, 0],
        [-9, 1.2, 0],
        [4.5, 1, 0],
        [21.6, 1, 0],
        [2.4, -13, 0],
        [-2, -26, 0],
        [2.2, -38, 0],
        [29, 8, 0],
        [34.4, 24, 0],
        [-33, -26, 0],
      ])
        W.put(P.lampPost(), x, z, { ry: a, col: 0.2 });
      W.put(P.arch('#e6dcc8', '#3f8fc0'), 0, -46, {});
      W.collide(-2, -46, 0.7);
      W.collide(2, -46, 0.7);
      for (const [x, z, c] of [
        [-24, 26, '#e8443a'],
        [14, 30, '#f0b03f'],
        [30, 40, '#2f8f86'],
        [-40, 24, '#e8443a'],
      ]) {
        const m = W.mesh(X.samandira(c), x, 0, z);
        W.anim.push(t => {
          m.position.y = -0.05 + S(t * 1.2 + x) * 0.12;
          m.rotation.z = S(t * 0.9 + z) * 0.14;
          m.rotation.x = C(t * 1.1 + x) * 0.1;
        });
      }
      const r = rng(31);
      for (let i = 0; i < 46; i++) {
        const t = i / 46,
          z = 8 + t * 25,
          cx = z < 12 ? lerp(24, 31, (z - 4) / 8) : z < 22 ? lerp(31, 35, (z - 12) / 10) : lerp(35, 37, (z - 22) / 11),
          x = cx + (i % 2 ? 3.7 : -3.7) + r() * 0.6 - 0.3;
        if (hyp(x - 37, z - 36) < 5.4 || (i % 2 < 1 && z > 28)) continue;
        W.put(P.rock((r() * 6) | 0, '#cfc3b6', '#8f8488'), x, z, { s: 0.8 + r() * 0.8, ry: r() * 6, col: 0.9 });
      }
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.283;
        if (a > 2.75 && a < 4.5) continue;
        W.put(P.rock(i % 6, '#cfc3b6', '#8f8488'), 37 + S(a) * 6.8, 36 + C(a) * 6.8, { s: 1 + r() * 0.5, ry: a, col: 1 });
      }
      for (const [x, z] of [
        [-27, 6],
        [-30, -8],
        [-44, 0],
        [27, -8],
        [31, 1],
        [-26, -10],
        [5, 0],
        [-36, 5],
      ])
        W.put(T.palmiye(), x, z, { ry: x, s: 1.1, col: 0.3 });
      W.ring(34, 40, 53, (x, z, r) => z < -6 && W.put(r() < 0.5 ? T.servi((r() * 3) | 0) : T.cam((r() * 3) | 0), x, z, { s: 1 + r() * 0.5, col: 0.4 }));
      W.scatter(
        36,
        (x, z, r) =>
          z < -9 && W.put(r() < 0.5 ? T.zeytin((r() * 3) | 0) : r() < 0.5 ? T.servi((r() * 3) | 0) : T.yaprakli((r() * 4) | 0), x, z, { s: 0.85 + r() * 0.4, col: 0.4 }),
        { r1: 46, pd: 3.4 },
      );
      W.scatter(24, (x, z, r) => W.put(P.rock((r() * 6) | 0, '#cfc3b6', '#8f8488', '#9fc060'), x, z, { s: 0.5 + r() * 0.7, ry: r() * 6, col: 0.55 }), {
        r1: 48,
        pd: 2.4,
        minY: 0.4,
      });
      W.scatter(
        40,
        (x, z, r) =>
          W.put(P.bush('#a4d46c', '#5fa054', (r() * 4) | 0, r() < 0.7 ? ['#ff8fae', '#ffffff', '#ffd54a', '#c98cff'][(r() * 4) | 0] : 0), x, z, { s: 0.6 + r() * 0.6 }),
        { r1: 48, pd: 1.8, minY: 1.3 },
      );
    },
  },

  orman: {
    name: 'Fısıltı Ormanı',
    sub: 'Ağaçların birbirine masal anlattığı yer',
    size: 120,
    music: 'orman',
    arena: 'orman',
    lit: 'f_orman',
    ek: 1,
    lvA: [8, 52],
    spawn: { x: 0, z: -50, ry: 0 },
    shrine: { x: 5.5, z: -41 },
    tower: { x: 0, z: 44, h: 7.5, c: '#e9dcc0', c2: '#6f9f5a' },
    pal: { g1: '#6fb25a', g2: '#549a52', g3: '#9cc25e', path: '#c9a878', sand: '#cdb88a', rock: '#8f958a', rock2: '#70756e' },
    flowers: ['#ffffff', '#c98cff', '#ffd76a'],
    grassH: 1.15,
    light: { sun: [-0.5, 0.68, 0.42], c: '#ffeec0', i: 2.45, sky: '#c4f0d8', gr: '#7a8f5f', hi: 1.4 },
    sky: { top: '#5fb4a8', mid: '#b4e6cc', low: '#f6f5cc', cloud: 0.3 },
    fog: { a: '#a9d9bd', b: '#f2f0b8', near: 15, far: 84, y: 0, h: 0.22 },
    mount: {
      layers: [
        [84, 24, '#5f9a7a', 3.1],
        [112, 34, '#86b89a', 1.7],
      ],
    },
    water: { y: -0.6, a: '#8ff0d8', b: '#2f8f8a' },
    h: (x, z) => 0.9 + fbm(x * 0.045 + 7, z * 0.045 + 2, 4) * 4.4 * ss(7, 20, hyp(x, z - 3)) + box(x, z, 45, 57) * 12,
    rivers: [
      {
        pts: [
          [27, -13],
          [21, -3],
          [17, 8],
          [6, 18],
          [-14, 22],
          [-30, 30],
          [-44, 44],
          [-54, 54],
        ],
        w: 2.7,
        bed: -2.0,
      },
    ],
    flats: [
      { x: 0, z: 2, r: 7, h: 1.1, fall: 7 },
      { x: 15, z: 11, r: 4.4, h: -2.1, fall: 4.4 },
      { x: -28, z: 14, r: 4, h: 1.5 },
      { x: 14, z: -28, r: 4, h: 1.7 },
      { x: 0, z: 43, r: 8, h: 2, fall: 6 },
      { x: 5.5, z: -41, r: 3, h: 1.4 },
    ],
    paths: [
      {
        pts: [
          [0, -64],
          [0, -48],
          [-6, -34],
          [-4, -20],
          [-9, -6],
          [-6, 8],
          [0, 9.5],
        ],
        w: 1.7,
      },
      {
        pts: [
          [0, 9.5],
          [-0.6, 14],
          [-0.6, 25],
          [0, 36],
        ],
        w: 1.6,
      },
      {
        pts: [
          [-9, -4],
          [-18, 4],
          [-25, 14],
        ],
        w: 1.3,
      },
      {
        pts: [
          [-5, -24],
          [4, -25],
          [12, -24.5],
        ],
        w: 1.3,
      },
      {
        pts: [
          [12, -24],
          [24, -28],
          [36, -20],
          [38, -4],
          [32, 10],
          [27, 20],
          [22, 28],
        ],
        w: 1.3,
      },
      {
        pts: [
          [35, -20.6],
          [46, -23],
          [66, -23],
        ],
        w: 1.6,
        max: 5.4,
      },
      {
        pts: [
          [0, 9.5],
          [6, 8],
          [9.5, 6],
        ],
        w: 1.2,
      },
      {
        pts: [
          [-2, 34],
          [-16, 36],
          [-30, 38],
        ],
        w: 1.2,
      },
    ],
    exits: [
      { x: 0, z: -55, r: 3, to: 'ova', at: 's', name: 'Gelincik Ovası' },
      {
        x: 55,
        z: -23,
        r: 3,
        to: 'yayla',
        at: 'w',
        name: 'Bulut Yaylası',
        need: 'f_derin',
        msg: "Derenin yukarısı bembeyaz. Ak Sis geçit vermiyor. Önce Derin Şehir'in feneri yanmalı.",
      },
      { x: -43.5, z: -7, r: 1.1, to: 'gz_kovuk', at: 'a', name: 'Dev Çınar Kovuğu', gizli: 1 },
    ],
    entry: { e: { x: 49, z: -23, ry: -PI / 2 }, gz: { x: -39.4, z: -6.6, ry: PI / 2 }, n: { x: 0, z: -49, ry: 0 } },
    build(W) {
      W.put(X.kocaAgac(), 0, 2, { col: 3.2 });
      W.put(X.mantarEv(), -28, 14, { ry: 2.2, col: 1.7 });
      W.put(X.kulube(), 14, -29, { ry: 0, box: [5.4, 4.6] });
      const by = W.T.h(-0.6, 14) - 0.05;
      W.put(P.bridge(10, 3), -0.6, 19.5, { y: by });
      W.bridge = { x: -0.6, z: 19.5, L: 10, w: 3, y: by, ns: 1 };
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 6.283 + 0.35;
        if (C(a) < -0.86) continue;
        W.put(X.yosunTas(2.2 + (i % 3) * 0.5, i % 4), S(a) * 7.4, 43 + C(a) * 7, { ry: a + PI, col: 0.6 });
      }
      W.put(P.stall('#6f9f5a', 1), 5.4, -31, { ry: -1.3, box: [2.6, 1.6] });
      W.put(P.stump(), 10.6, -23, { col: 0.4 });
      W.put(X.kutuk(0), 18.6, -22.5, { ry: 0.5, box: [3, 0.8] });
      for (const [x, z, a] of [
        [-2.4, -45, 0],
        [-8, -27, 0],
        [-6.6, -12, 0],
        [-8.4, 3, 0],
        [1.6, 13, 0],
        [-2.6, 27, 0],
        [-16, 0, 0],
        [8, -23, 0],
        [30, -26, 0],
        [34.6, 6, 0],
      ])
        W.put(P.lampPost(), x, z, { ry: a, col: 0.2 });
      for (const [x, z] of [
        [11, 7.5],
        [19, 14.5],
        [10, 15],
        [-10, 19.4],
        [-17, 25],
      ])
        W.put(X.saz((Math.abs(x) % 3) | 0), x, z, { s: 1.1 });
      for (const [x, z, v] of [
        [14, 12.5, 0],
        [17, 9, 1],
        [-13, 22, 0],
        [12.6, 9.4, 1],
      ])
        W.put(X.nilufer(v), x, z, { y: -0.58 });
      for (const [x, z, s] of [
        [28, -15, 2.4],
        [30, -12, 1.9],
        [26, -16.4, 1.6],
      ])
        W.put(P.rock(2, '#9aa096', '#6f746c', '#7fae4f'), x, z, { s, col: 1 });
      const big = (x, z, r, k = 1) =>
        W.put(r() < 0.55 ? T.yaprakli((r() * 4) | 0, ['#6fb45a', '#7fbf58', '#5fa860'][(r() * 3) | 0], '#2f7a4a') : T.cam((r() * 3) | 0), x, z, {
          s: (1.35 + r() * 0.85) * k,
          ry: r() * 6,
          col: 0.5,
        });
      W.ring(64, 41, 57, (x, z, r) => big(x, z, r, 1.15));
      W.scatter(86, (x, z, r) => big(x, z, r), { r0: 10, r1: 50, pd: 3, minY: 0.3, slope: 0.8 });
      W.scatter(70, (x, z, r) => W.put(X.egrelti((r() * 3) | 0), x, z, { s: 0.8 + r() * 0.7, ry: r() * 6 }), { r1: 50, pd: 1.6, minY: 0 });
      W.scatter(34, (x, z, r) => W.put(P.mushroom(['#e2574c', '#f0c070', '#c98cff', '#7ff0d8'][(r() * 4) | 0]), x, z, { s: 1.4 + r() * 2.4, ry: r() * 6 }), {
        r1: 50,
        pd: 1.4,
        minY: 0,
      });
      W.scatter(9, (x, z, r) => W.put(X.kutuk((r() * 2) | 0), x, z, { s: 0.9 + r() * 0.4, ry: r() * 6, col: 1 }), { r1: 48, pd: 3.4, avoid: 2 });
      W.scatter(26, (x, z, r) => W.put(P.rock((r() * 6) | 0, '#9aa096', '#6f746c', '#7fae4f'), x, z, { s: 0.6 + r() * 0.9, ry: r() * 6, col: 0.6 }), { r1: 50, pd: 2.4 });
      W.scatter(
        36,
        (x, z, r) => W.put(P.bush('#6fb25a', '#3f7f46', (r() * 4) | 0, r() < 0.4 ? ['#ff6f8f', '#ffffff', '#8fa0ff'][(r() * 3) | 0] : 0), x, z, { s: 0.7 + r() * 0.7 }),
        { r1: 50, pd: 1.8 },
      );
    },
  },

  bozkir: {
    name: 'Tuz Gölü Bozkırı',
    sub: 'Gökyüzünün yere indiği yer',
    size: 128,
    music: 'bozkir',
    arena: 'bozkir',
    lit: 'f_bozkir',
    ek: 1,
    lvA: [18, 54],
    spawn: { x: 0, z: -53, ry: 0 },
    shrine: { x: 6, z: -42 },
    tower: { x: 2, z: 45, h: 9, c: '#f6e4c0', c2: '#c0603f' },
    pal: { g1: '#dcc66a', g2: '#cdb35a', g3: '#b9c06a', path: '#efd9ac', sand: '#fbf1ee', rock: '#d6b896', rock2: '#b08e78', shore: 1.5 },
    flowers: ['#ff5a4a', '#ffffff', '#c98cff'],
    grassH: 0.85,
    light: { sun: [-0.66, 0.5, 0.36], c: '#ffdba0', i: 2.9, sky: '#ffe9d0', gr: '#c2a070', hi: 1.45 },
    sky: { top: '#4f8fd6', mid: '#ffdcae', low: '#fff4d2', cloud: 0.42, cc: '#fff6ea', cs: '#f0bfa8' },
    fog: { a: '#f6e2c4', b: '#ffe9b4', near: 38, far: 140, y: 0, h: 0.05 },
    mount: {
      layers: [
        [108, 12, '#d9b08a', 2.1],
        [142, 27, '#c9a0a0', 6.3],
      ],
      snow: '#fff2ec',
    },
    water: { y: -0.3, a: '#ffd9dc', b: '#5fb4c8' },
    h: (x, z) =>
      1 + fbm(x * 0.04 + 20, z * 0.04, 3) * 2.4 + box(x, z, 50, 61) * 8 - ss(21, 12, hyp((x - 31) * 0.9, z - 13) + (noise(x * 0.13, z * 0.13) - 0.5) * 5) * 4.4,
    flats: [
      { x: -28, z: -25, r: 11, h: 2, fall: 8 },
      { x: 36, z: -38, r: 9, h: 6.4, fall: 10 },
      { x: -31, z: 27, r: 9, h: 1.8, fall: 7 },
      { x: 2, z: 44, r: 7, h: 2.8, fall: 7 },
      { x: 6, z: -42, r: 3, h: 1.8 },
      { x: 57, z: -17, r: 6, h: 3.2, fall: 8 },
    ],
    paths: [
      {
        pts: [
          [0, -64],
          [0, -46],
          [-3, -30],
          [-2, -14],
          [0, 2],
          [3, 20],
          [2, 37],
        ],
        w: 1.9,
      },
      {
        pts: [
          [-3, -28],
          [-10, -21],
          [-18.5, -15.5],
        ],
        w: 1.6,
      },
      {
        pts: [
          [0, 4],
          [-12, 14],
          [-24, 24],
        ],
        w: 1.4,
      },
      {
        pts: [
          [-2, -16],
          [12, -22],
          [24, -31],
          [34, -34],
        ],
        w: 1.4,
      },
      {
        pts: [
          [0, 3],
          [8, 7],
          [13.5, 10],
        ],
        w: 1.4,
      },
      {
        pts: [
          [12, -22],
          [26, -19.5],
          [38, -16],
          [50, -17],
          [63, -17],
        ],
        w: 1.8,
      },
    ],
    exits: [
      { x: 0, z: -58, r: 3, to: 'vadi', at: 's', name: 'Peri Vadisi' },
      { x: 58, z: -17, r: 3, to: 'mekke', at: 'w', name: 'Mekke' },
    ],
    entry: { n: { x: 0, z: -52, ry: 0 }, e: { x: 51.5, z: -17, ry: -PI / 2 } },
    paint: (x, z, h, ny, q, e) => {
      const k = ss(27, 19.5, hyp((x - 31) * 0.9, z - 13) + (noise(x * 0.13, z * 0.13) - 0.5) * 5);
      return k > 0.02 ? { c: mixc(q, e.n2 > 0.62 ? '#ffe4e8' : '#fffaf6', k), ...(k > 0.35 ? { g: 0 } : {}) } : null;
    },
    build(W) {
      W.put(X.kervansaray(), -28, -25, { ry: 0.7, box: [16.4, 12.6] });
      W.put(X.cadir('#b8323a', 0), -32, 25, { ry: 1.3, col: 2.6 });
      W.put(X.cadir('#27608f', 0), -26, 33.5, { ry: 2.4, col: 2.6 });
      W.put(X.cadir('#3a3040', 1), -39, 32, { ry: 1.6, box: [5.4, 3.6] });
      W.put(X.oba(), -26, 26.4, { col: 0.8 });
      W.put(X.cadir('#c9973f', 0), 28.5, -40, { ry: -0.55, col: 2.6 });
      [
        [33, -42, 0.35, 0],
        [37.5, -43, 0, 1],
        [42, -41, -0.4, 2],
        [43.6, -36.4, -1.2, 0],
        [31, -36, 0.9, 1],
      ].forEach(([x, z, r, v]) => W.put(X.tasBas(v), x, z, { ry: r, s: 1.25, col: 1.5 }));
      W.put(P.stall('#c0603f', 1), 5.6, -33, { ry: -1.2, box: [2.6, 1.6] });
      for (let i = 0; i < 9; i++) {
        if (i !== 6 && i !== 5) W.put(X.kavak(i % 3), -4.6 - i * 0.5, -44 + i * 6.4, { s: 1 + (i % 3) * 0.12, col: 0.4 });
        if (i > 1 && i !== 5) W.put(X.kavak((i + 1) % 3), 5.4 + S(i) * 0.8, -44 + i * 6.4, { s: 1, col: 0.4 });
      }
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) W.put(X.asma((i + j) % 2), -17 + i * 2.9, 37 + j * 3, { ry: 0.06, box: [2.4, 0.5] });
      for (const [x, z, r] of [
        [-14, 1.5, 0.4],
        [-17, -1.5, 1.6],
        [-10.5, 24, 2],
        [12, 26, 0.7],
        [16, 30, 1.9],
        [-48, 4, 1],
      ])
        W.put(X.balya(), x, z, { ry: r, col: 0.9 });
      for (const [x, z] of [
        [-13, 27.5],
        [18.5, 33.5],
        [-44, 9],
      ])
        W.put(X.yigin(), x, z, { col: 1.1 });
      for (const [x, z, a] of [
        [2.4, -48, 0],
        [-5, -24, 0],
        [2.4, -6, 0],
        [-1.6, 12, 0],
        [5, 30, 0],
        [-16, -13, 0],
        [-20, 20.5, 0],
        [22, -33, 0],
        [11, 6.4, 0],
      ])
        W.put(P.lampPost(), x, z, { ry: a, col: 0.2 });
      W.put(P.well(), -20, 30.5, { col: 0.95 });
      W.put(P.fence(4), -42, 22, { ry: 1.2 });
      W.put(P.arch('#e3cda2', '#c0603f'), 0, -54.4, {});
      W.collide(-2, -54.4, 0.7);
      W.collide(2, -54.4, 0.7);
      const r = rng(17);
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * 6.283 + r() * 0.1,
          q = 17.6 + r() * 5,
          x = 31 + (S(a) * q) / 0.9,
          z = 13 + C(a) * q;
        if (Math.abs(x) > 60 || W.T.pd(x, z) < 2 || !W.free(x, z, 0.4)) continue;
        W.put(X.tuz(i % 5), x, z, { s: 0.5 + r() * 0.8, ry: r() * 6, col: 0.6 });
      }
      W.floatBalloon(-40, 34, -30, 1);
      W.floatBalloon(20, 38, -60, 3);
      W.ring(30, 48, 60, (x, z, r) => W.put(r() < 0.5 ? X.kavak((r() * 3) | 0) : T.zeytin((r() * 3) | 0), x, z, { s: 1 + r() * 0.4, col: 0.4 }));
      W.scatter(22, (x, z, r) => W.put(r() < 0.6 ? T.zeytin((r() * 3) | 0) : X.kavak((r() * 3) | 0), x, z, { s: 0.9 + r() * 0.4, col: 0.4 }), {
        r1: 54,
        pd: 4.4,
        minY: 1,
      });
      W.scatter(34, (x, z, r) => W.put(P.rock((r() * 6) | 0, '#dcc0a0', '#a88a76'), x, z, { s: 0.5 + r() * 0.9, ry: r() * 6, col: 0.55 }), { r1: 54, pd: 2.6 });
      W.scatter(
        44,
        (x, z, r) => W.put(P.bush('#cfc06a', '#93904e', (r() * 4) | 0, r() < 0.4 ? ['#ff5a4a', '#ffffff', '#c98cff'][(r() * 3) | 0] : 0), x, z, { s: 0.5 + r() * 0.5 }),
        { r1: 54, pd: 1.9, minY: 0.9 },
      );
    },
  },
};
const ring = (n, r0, r1, f) => W => {
  const r = rng(91);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + r() * 0.3;
    if (C(a) > 0.62) continue;
    const q = r0 + r() * (r1 - r0);
    f(W, S(a) * q, C(a) * q, r);
  }
};
export const YENI_AR = {
  orman: {
    from: 'orman',
    build: W => {
      ring(34, 10, 21, (W, x, z, r) => W.put(r() < 0.6 ? T.yaprakli((r() * 4) | 0, '#6fb45a', '#2f7a4a') : T.cam((r() * 3) | 0), x, z, { s: 1.5 + r() * 0.9 }))(W);
      ring(26, 6.8, 11, (W, x, z, r) =>
        W.put(r() < 0.6 ? X.egrelti((r() * 3) | 0) : P.mushroom(['#e2574c', '#f0c070', '#c98cff'][(r() * 3) | 0]), x, z, { s: 1 + r() * 1.4, ry: r() * 6 }),
      )(W);
      W.put(X.kutuk(0), -7, -5.4, { ry: 0.5, s: 1.2 });
    },
  },
  bozkir: {
    from: 'bozkir',
    build: W => {
      ring(18, 13, 22, (W, x, z, r) => W.put(X.kavak((r() * 3) | 0), x, z, { s: 1 + r() * 0.4 }))(W);
      ring(9, 8, 12, (W, x, z, r) => W.put(r() < 0.5 ? X.balya() : X.yigin(), x, z, { ry: r() * 6 }))(W);
      ring(14, 7, 11, (W, x, z, r) => W.put(P.rock((r() * 6) | 0, '#dcc0a0', '#a88a76'), x, z, { s: 0.5 + r() * 0.7, ry: r() * 6 }))(W);
      W.floatBalloon(-14, 15, -36, 1);
      W.floatBalloon(16, 18, -44, 3);
    },
  },
};
/** kıyı savaş alanı: oyuncu karada, yabani balık suda. Kıyı çizgisi çaprazdır */
const kiyi = (x, z) => ((x - 0.3) * 2.6 - (z - 0.1) * 2.4) / 3.54;
const SU = {};
export const suArena = id => {
  const from = id.slice(3);
  return (SU[id] = SU[id] || {
    from,
    su: 1,
    h: (x, z) => {
      const s = kiyi(x, z) + (noise(x * 0.25 + 3, z * 0.25) - 0.5) * 1.3 * ss(3, 7, hyp(x, z));
      return 0.16 - ss(-0.5, 1.4, s) * 1.75 - ss(3, 12, s) * 2.2 + ss(9, 20, -s) * 3.6 * (z > 5 ? 0.3 : 1);
    },
    build: W => {
      const r = rng(47),
        F =
          {
            magara: (x, z) =>
              W.put(
                P.crystal(
                  ...[
                    ['#b98cff', '#6a3fd0'],
                    ['#6fe8ff', '#2a7fd0'],
                  ][(r() * 2) | 0],
                  (r() * 3) | 0,
                  0.65,
                ),
                x,
                z,
                { s: 0.8 + r() * 1.6, ry: r() * 6 },
              ),
            doruk: (x, z) => W.put(r() < 0.6 ? T.cam((r() * 3) | 0, 1) : P.iceSpike((r() * 3) | 0), x, z, { s: 1 + r() * 0.6 }),
            orman: (x, z) => W.put(r() < 0.6 ? T.yaprakli((r() * 4) | 0, '#6fb45a', '#2f7a4a') : T.cam((r() * 3) | 0), x, z, { s: 1.5 + r() * 0.7 }),
            bozkir: (x, z) => W.put(r() < 0.6 ? X.tuz((r() * 5) | 0) : X.kavak((r() * 3) | 0), x, z, { s: 1 + r() * 0.5 }),
            koy: (x, z) => W.put(T.yaprakli((r() * 4) | 0), x, z, { s: 1 + r() * 0.4 }),
            ova: (x, z) => W.put(r() < 0.5 ? T.yaprakli((r() * 4) | 0) : T.servi((r() * 3) | 0), x, z, { s: 1 + r() * 0.4 }),
          }[from] || ((x, z) => W.put(T.palmiye(), x, z, { ry: x, s: 1 + r() * 0.3 }));
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * 6.283,
          q = 9 + r() * 12,
          x = S(a) * q,
          z = C(a) * q;
        if (C(a) > 0.5) continue;
        if (kiyi(x, z) < -3) F(x, z);
      }
      for (let i = 0; i < 16; i++) {
        const q = -11 + i * 1.5 + r(),
          k = -1.0 + r() * 1.2,
          x = 0.3 + q * 0.678 + k * 0.73,
          z = 0.1 + q * 0.734 - k * 0.68;
        if (hyp(x, z) < 4 || z > 4.5) continue;
        W.put(from === 'magara' ? P.rock(i % 6, '#5f5a96', '#3a3466') : P.rock(i % 6, '#cfc3b6', '#8f8488'), x, z, { s: 0.5 + r() * 0.6, ry: r() * 6 });
      }
      if (['koy', 'ova', 'orman'].includes(from)) {
        for (const [x, z] of [
          [4.6, -5.5],
          [6.5, -3],
          [-3, -7.6],
        ])
          W.put(X.saz(0), x, z, { s: 1.1 });
        W.put(X.nilufer(0), 5.6, -6, { y: -0.1 });
      }
      if (from === 'liman' || from === 'teras') {
        const m = W.mesh(X.samandira(), 9, -0.1, -11);
        W.anim.push(t => {
          m.position.y = -0.1 + S(t * 1.2) * 0.1;
          m.rotation.z = S(t) * 0.13;
        });
        W.put(P.boat('#e2574c'), 4, -15, { y: -0.1, ry: 1.2, s: 1.3 });
      }
      if (from === 'doruk')
        for (const [x, z, s] of [
          [7, -8, 1.4],
          [11, -4, 1],
          [2, -13, 1.8],
        ])
          W.put(P.rock(2, '#ffffff', '#bcdcf0'), x, z, { y: -0.3, s });
    },
  });
};
