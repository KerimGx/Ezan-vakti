// Yeni diyarların yolları: Açık Deniz, Güvercin Boğazı, Sisli Dere, Zümrüt Geçit
import * as P from '../props.js';
import * as X from '../props2.js';
import { noise, ss, lerp } from '../kit.js';
import { adaYol, derinYol, yaylaYol, kafYol, halatKopru } from './yolsus.js';
import { isikAgac } from './masal.js';
const T = P.trees,
  hyp = Math.hypot;
export const YOL2_IDS = ['yol_ada', 'yol_derin', 'yol_yayla', 'yol_kaf'];
const GUN = {
  isik: { sun: [0.5, 0.74, 0.42], c: '#ffeec8', i: 2.75, sky: '#cfe6ff', gr: '#b9ab84', hi: 1.45 },
  gok: { top: '#3d96e2', mid: '#a0daf4', low: '#fdf2d2', cloud: 0.58 },
  sis: { a: '#cde8f3', b: '#ffefc6', near: 34, far: 122, y: 0, h: 0.05 },
};
const sac = (W, yk, R, L) => {
  for (const [n, f, o = {}] of L) W.scatter(n, yk(o.R || 34, f), { r1: R, pd: 2, ...o });
};
/** adacıklar: u, v, yarıçap, yükseklik */
export const ADACIK = [
  [-46, 20, 8, 4.4],
  [-30, -27, 10, 6],
  [-6, 25, 6, 2.4],
  [16, -44, 9, 7],
  [30, 30, 11, 5.4],
  [46, -22, 7, 3.4],
  [-62, -34, 7, 5],
  [60, 40, 7, 4],
];
export const Q2 = {
  yol_ada: {
    ad: 'Açık Deniz',
    alt: 'Ufkun iki yakası arasında',
    a: 'liman',
    b: 'ada',
    yon: 's',
    N: 168,
    acik: 1,
    lvA: [46, 52],
    arena: 'deniz',
    amb: 'dalga_ses',
    lit: 'f_ada',
    music: 'acikdeniz',
    isik: { ...GUN.isik, i: 2.8 },
    gok: { top: '#1f82da', mid: '#84d0f4', low: '#fff2d8', cloud: 0.46 },
    sis: { a: '#c4e6f6', b: '#fff0d0', near: 40, far: 150, y: 0, h: 0.03 },
    dag: null,
    deniz: 520,
    pal: { g1: '#b4cf70', g2: '#93bd60', g3: '#d8d684', path: '#ece2cc', sand: '#f4e5bb', rock: '#cbbcab', rock2: '#a3948a', shore: 1.1 },
    cicek: ['#ffffff', '#ffd54a', '#ff8fae'],
    su: { y: 0, a: '#66e0e0', b: '#126cb4' },
    ana: [
      [-84, 0],
      [-70, 0],
      [-52, 2],
      [-34, -4],
      [-16, 6],
      [0, 10],
      [18, 2],
      [36, -2],
      [54, 4],
      [70, 0],
      [84, 0],
    ],
    yuk: () => -4.2,
    puruz: 0.8,
    dv: [900, 901, 0],
    kenar: 0,
    kiyi: (h, u, v) => {
      for (const [a, b, r, y] of ADACIK) {
        const d = hyp(u - a, v - b) + (noise(u * 0.25 + a, v * 0.25) - 0.5) * r * 0.5;
        h = Math.max(h, lerp(-4.2, y * (0.55 + 0.45 * ss(r * 0.8, 0, d)), ss(r * 1.12, r * 0.74, d)));
      }
      return h;
    },
    tas: [8, -10],
    duz: [{ u: 8, v: -10, r: 1, h: 0.6, fall: 2.2 }],
    kurul(W, K, Y) {
      adaYol(W, K, Y, ADACIK);
    },
    ek() {},
  },
  yol_derin: {
    ad: 'Güvercin Boğazı',
    alt: 'Bin pencereli kanyon',
    a: 'vadi',
    b: 'derin',
    yon: 'e',
    lvA: [50, 56],
    arena: 'kanyon',
    amb: 'ruzgar',
    lit: 'f_derin',
    isik: { sun: [-0.5, 0.6, 0.6], c: '#ffd8a0', i: 2.8, sky: '#ffe2cc', gr: '#c08f78', hi: 1.45 },
    gok: { top: '#5f92dc', mid: '#ffd2b0', low: '#ffeac0', cloud: 0.4, cc: '#fff4e6', cs: '#e8b0a0' },
    sis: { a: '#f8dcc0', b: '#ffe6b0', near: 30, far: 116, y: 0, h: 0.06 },
    pal: { g1: '#d3c07c', g2: '#bdb06c', g3: '#a9b46c', path: '#f3dcb2', sand: '#f0d8ac', rock: '#f3d6b4', rock2: '#dba58c', cl0: 0.62, cl1: 0.84, band: 2.2 },
    cicek: ['#ffd54a', '#ff8f7a', '#ffffff'],
    cim: 0.75,
    ana: [
      [-78, 0],
      [-64, 0],
      [-52, 9],
      [-38, 14],
      [-24, 5],
      [-13, -11],
      [0, -18],
      [14, -11],
      [24, 5],
      [36, 14],
      [50, 9],
      [64, 0],
      [78, 0],
    ],
    ara: [
      [
        [-38, 14],
        [-37, 28],
        [-28, 39],
      ],
      [
        [0, -18],
        [-6, -31],
        [-18, -40],
      ],
      [
        [14, -11],
        [27, -22],
        [40, -29],
      ],
      [
        [36, 14],
        [40, 28],
        [50, 38],
      ],
    ],
    cep: [
      { u: -27, v: 40, r: 7 },
      { u: -19, v: -41, r: 7.5 },
      { u: 42, v: -30, r: 8 },
      { u: 51, v: 39, r: 7 },
    ],
    yuk: () => 1,
    puruz: 1.4,
    dv: [5.6, 11.5, 17],
    kenar: 10,
    tas: [-19, 6.4],
    namaz: [44, -32],
    kurul: derinYol,
    ek(W, { yakin, R }) {
      sac(W, yakin, R, [
        [34, (x, z, r) => W.put(P.rock((r() * 6) | 0, '#f3d6b4', '#c98f76'), x, z, { s: 0.4 + r() * 0.8, ry: r() * 6, col: 0.55 }), { slope: 0.8 }],
        [
          40,
          (x, z, r) => W.put(P.bush('#a9b45c', '#6f7a3c', (r() * 4) | 0, ['#ffd54a', '#ff8f7a', '#ffffff'][(r() * 3) | 0]), x, z, { s: 0.6 + r() * 0.6 }),
          { slope: 0.8 },
        ],
        [16, (x, z, r) => W.put(T.zeytin((r() * 3) | 0), x, z, { s: 0.8 + r() * 0.4, ry: r() * 6, col: 0.4 }), { pd: 3, slope: 0.7 }],
        [7, (x, z, r) => W.put(P.chimneyRock((r() * 4) | 0, 4 + r() * 3, 1), x, z, { ry: r() * 6, col: 1.9 }), { pd: 5, slope: 0.7, avoid: 2.4 }],
      ]);
    },
  },
  yol_yayla: {
    ad: 'Sisli Dere',
    alt: 'Çay kokusuyla suyun sesi arasında',
    a: 'orman',
    b: 'yayla',
    yon: 'e',
    lvA: [54, 60],
    arena: 'orman',
    amb: 'kus',
    lit: 'f_yayla',
    isik: { sun: [0.42, 0.66, 0.56], c: '#fff0c8', i: 2.4, sky: '#cdeadc', gr: '#7f9a68', hi: 1.45 },
    gok: { top: '#5fb0b8', mid: '#b8e4d8', low: '#f4f8e0', cloud: 0.5 },
    sis: { a: '#bfe2d4', b: '#eef4d0', near: 16, far: 92, y: 1, h: 0.2 },
    dag: {
      layers: [
        [104, 34, '#5f9a80', 6.1],
        [140, 54, '#8fbcae', 2.2],
      ],
    },
    pal: { g1: '#6fbb52', g2: '#4fa04c', g3: '#a3cf5c', path: '#c4a878', sand: '#b9b08c', rock: '#7f8a84', rock2: '#5f6a68', cl0: 0.52, cl1: 0.74 },
    cicek: ['#ffffff', '#c98cff', '#ffd76a'],
    cim: 1.15,
    su: { y: 0, a: '#a4f2e4', b: '#2f8a92' },
    ana: [
      [-78, 0],
      [-64, 0],
      [-50, -10],
      [-36, -14],
      [-22, -6],
      [-10, 6],
      [-1, 8],
      [13, 8],
      [26, 1],
      [40, -12],
      [54, -10],
      [64, 0],
      [78, 0],
    ],
    ara: [
      [
        [-36, -14],
        [-41, -28],
        [-32, -42],
      ],
      [
        [26, 1],
        [35, 16],
        [31, 34],
      ],
      [
        [-10, 6],
        [-22, 20],
        [-20, 36],
      ],
    ],
    cep: [
      { u: -31, v: -43, r: 9 },
      { u: 30, v: 36, r: 8 },
      { u: -20, v: 38, r: 7 },
      { u: 47, v: -21, r: 6 },
    ],
    yuk: u => lerp(1.4, 8.4, ss(-46, 62, u)),
    puruz: 2.6,
    dv: [9, 24, 10],
    dere: {
      pts: [
        [22, -44],
        [14, -26],
        [8, -10],
        [6, 8],
        [3, 24],
        [-6, 42],
        [-6, 78],
      ],
      w: 4.2,
      bed: -1.7,
    },
    kopru: [6, 8, 13, 3, 4.2],
    tas: [-25.5, -12.4],
    namaz: [48, -23],
    kurul: yaylaYol,
    ek(W, { yakin, R }) {
      sac(W, yakin, R, [
        [70, (x, z, r) => W.put(T.cam((r() * 3) | 0), x, z, { s: 1.1 + r() * 0.8, ry: r() * 6, col: 0.4 }), { pd: 3.6, minY: 0.8, slope: 1.1 }],
        [30, (x, z, r) => W.put(T.yaprakli((r() * 4) | 0, '#7fc458', '#3f8a48'), x, z, { s: 1 + r() * 0.5, ry: r() * 6, col: 0.4 }), { pd: 3.4, minY: 0.8 }],
        [40, (x, z, r) => W.put(P.bush('#6fbb52', '#3f8a44', (r() * 4) | 0, r() < 0.4 ? '#c98cff' : undefined), x, z, { s: 0.6 + r() * 0.6 }), { minY: 0.6 }],
        [30, (x, z, r) => W.put(X.egrelti((r() * 3) | 0), x, z, { s: 0.9 + r() * 0.6, ry: r() * 6 }), { minY: 0.5 }],
        [12, (x, z, r) => W.put(X.yosunTas(1.4 + r() * 1.4, (r() * 3) | 0), x, z, { ry: r() * 6, col: 0.8 }), { minY: 0.5, pd: 3 }],
        [8, (x, z, r) => W.put(X.kutuk((r() * 2) | 0), x, z, { ry: r() * 6, col: 0.6 }), { minY: 0.6 }],
        [10, (x, z, r) => W.put(P.mushroom(['#e2574c', '#f0b03f'][(r() * 2) | 0]), x, z, { s: 0.6 + r() * 0.5 }), { minY: 0.6 }],
      ]);
    },
  },
  yol_kaf: {
    ad: 'Zümrüt Geçit',
    alt: 'Rüzgârın ipte yürüdüğü yer',
    a: 'yayla',
    b: 'kaf',
    yon: 'n',
    lvA: [60, 66],
    arena: 'kaf',
    amb: 'ruzgar',
    lit: 'f_kaf',
    ucurum: 1,
    isik: { sun: [-0.4, 0.64, 0.58], c: '#fff0d0', i: 2.4, sky: '#b4dcff', gr: '#5fa08c', hi: 1.45 },
    gok: { top: '#2a4aa0', mid: '#6fb4dc', low: '#ffeccc', cloud: 0.3, stars: 0.6, cc: '#f2fffa', cs: '#a0c8dc' },
    sis: { a: '#b4dce0', b: '#f6eccc', near: 34, far: 124, y: -4, h: 0.12 },
    dag: {
      layers: [
        [108, 36, '#3f9f90', 8.3],
        [146, 58, '#6faac4', 3.9],
      ],
      ridged: 1,
      snow: '#e4fff4',
    },
    pal: { g1: '#5fc494', g2: '#44ab84', g3: '#98dc9c', path: '#d8e4c8', sand: '#c4e2cc', rock: '#4faa90', rock2: '#2f827a', cl0: 0.6, cl1: 0.82, band: 1.5, gloss: 0.2 },
    cicek: ['#ffe9a0', '#ffffff', '#c98cff'],
    cim: 0.85,
    ana: [
      [-78, 0],
      [-64, 0],
      [-54, 7],
      [-45, 13],
      [-35, 14],
      [-13, 14],
      [-3, 10],
      [5, -2],
      [10, -13],
      [19, -16],
      [41, -16],
      [50, -10],
      [62, 0],
      [78, 0],
    ],
    ara: [
      [
        [-45, 13],
        [-54, 26],
        [-46, 38],
      ],
      [
        [5, -2],
        [15, 9],
        [26, 17],
      ],
      [
        [50, -10],
        [47, -25],
        [53, -38],
      ],
    ],
    cep: [
      { u: -45, v: 39, r: 6.5 },
      { u: 29, v: 19, r: 8.5 },
      { u: 53, v: -39, r: 6.5 },
      { u: 10, v: -14, r: 5 },
    ],
    yuk: u => 4 + 4 * ss(-50, 50, u),
    puruz: 1.6,
    dv: [900, 901, 0],
    kenar: 14,
    min: undefined,
    kiyi: (h, u, v, d) => {
      const uc = Math.abs(u) > 58 ? 0 : 1,
        kes =
          Math.max(ss(6.5, 4.5, Math.abs(u + 24) + (noise(v * 0.3, 2) - 0.5) * 2), ss(6.5, 4.5, Math.abs(u - 30) + (noise(v * 0.3, 7) - 0.5) * 2)) *
          ss(22, 16, Math.abs(v < 0 ? v + 16 : v - 14) * (u > 0 && v > 0 ? 0 : 1) + (u > 0 && v > 0 ? 99 : 0));
      return lerp(h, -18, Math.max(ss(5.4, 9.6, d) * uc, kes));
    },
    tas: [-6, 15.4],
    namaz: [30, 21],
    kurul(W, K, Y) {
      halatKopru(W, asma(W, Y, -35.6, 14, 23.4));
      halatKopru(W, asma(W, Y, 18.6, -16, 23));
      kafYol(W, K, Y);
    },
    ek(W, { yakin, R }) {
      const kara = f => (x, z, r) => W.T.h(x, z) > 1.5 && f(x, z, r);
      sac(W, yakin, R, [
        [22, kara((x, z, r) => W.put(isikAgac((r() * 3) | 0), x, z, { s: 0.9 + r() * 0.6, ry: r() * 6, col: 0.4 })), { pd: 3 }],
        [26, kara((x, z, r) => W.put(P.crystal('#5fe0b0', '#1f8f78', (r() * 4) | 0, 0.3), x, z, { s: 0.6 + r() * 1.2, ry: r() * 6, col: 0.5 })), { pd: 2.4 }],
        [26, kara((x, z, r) => W.put(P.bush('#4fbf9a', '#267a6a', (r() * 4) | 0, ['#ffe9a0', '#c98cff', '#ffffff'][(r() * 3) | 0]), x, z, { s: 0.7 + r() * 0.7 }))],
        [16, kara((x, z, r) => W.put(P.rock((r() * 6) | 0, '#8fc8b4', '#4a8f86'), x, z, { s: 0.5 + r() * 0.8, ry: r() * 6, col: 0.55 }))],
      ]);
    },
  },
};
/** halat köprü: yerel u başlangıcından L boyunca, ortası hafif sarkık */
function asma(W, Y, u, v, L) {
  const [x, z] = Y.p(u, v),
    [x1, z1] = Y.p(u + L, v),
    ry = Y.r(0),
    y0 = W.T.h(x, z) + 0.05,
    y1 = W.T.h(x1, z1) + 0.05,
    n = 8,
    s = 1.1,
    y = t => lerp(y0, y1, t) - Math.sin(Math.PI * t) * s;
  for (let i = 0; i < n; i++) {
    const [a, b] = Y.p(u + (L * i) / n, v);
    W.decks.push({ x: a, z: b, L: L / n + 0.02, w: 2, y: y(i / n), y1: y((i + 1) / n), ry });
  }
  return { x, z, ry, y0, y1, s, L };
}
