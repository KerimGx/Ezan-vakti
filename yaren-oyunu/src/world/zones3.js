// Unutulan Fener'in diyarları: İmbat Adası, Derin Şehir, Bulut Yaylası, Kaf Dağı
import * as P from './props.js';
import * as X from './props2.js';
import { rng } from './kit.js';
import { adaH, derinH, yaylaH, kafH, sarmalP, SAR, OYUK } from './yeni/sekil.js';
import { GIZLI } from './yeni/gizli.js';
import { adaKur } from './yeni/ada.js';
import { adaKule, kur } from './yeni/esya.js';
import { derinKur } from './yeni/derin.js';
import { derinKule } from './yeni/oyma.js';
import { yaylaKur } from './yeni/yayla.js';
import { yaylaKule } from './yeni/dag.js';
import { kafKur } from './yeni/kaf.js';
import { kafKule } from './yeni/masal.js';
const PI = Math.PI,
  T = P.trees;
/** sarmal yol: üst sokaktan tabana iki tur */
const SARYOL = (() => {
  const L = [];
  for (let p = 2; p >= 0.02; p -= 1 / 14) L.push(sarmalP(p, 0.44).slice(0, 2));
  return L;
})();
const USTYOL = (() => {
  const L = [];
  for (let p = 2; p <= 2.97; p += 1 / 16) L.push(sarmalP(p, 0.5).slice(0, 2));
  return L;
})();
export const YENI3 = {
  ada: {
    name: 'İmbat Adası',
    sub: 'Rüzgârın uyuyakaldığı ada',
    size: 120,
    music: 'ada',
    amb: 'dalga_ses',
    arena: 'ada',
    lit: 'f_ada',
    ek: 2,
    lvA: [50, 54],
    spawn: { x: 0, z: -40.5, ry: 0 },
    shrine: { x: 5.4, z: -15.4 },
    tower: { x: 49.5, z: 13, g: adaKule, ry: -PI / 2, r: 2 },
    pal: { g1: '#c6cf74', g2: '#a3bf62', g3: '#e0d488', path: '#ece2cc', sand: '#f6e7bd', rock: '#d8c9b4', rock2: '#b3a394', shore: 1.25 },
    flowers: ['#d8428f', '#ffffff', '#ffd54a'],
    grassH: 0.75,
    light: { sun: [-0.5, 0.66, -0.52], c: '#fff1d2', i: 2.85, sky: '#cfeaff', gr: '#d3c39c', hi: 1.5 },
    sky: { top: '#1f7fd8', mid: '#7fcff4', low: '#fff3dc', cloud: 0.34 },
    fog: { a: '#c8e8f6', b: '#fff2d4', near: 46, far: 170, y: 0, h: 0.03 },
    mount: null,
    seaSize: 480,
    water: { y: 0, a: '#6fe8e2', b: '#1470b8' },
    h: adaH,
    flats: [
      { x: 0, z: -30.4, w: 46, d: 6.4, h: 1, fall: 4 },
      { x: 0, z: -13, r: 7.6, h: 2.9, fall: 4 },
      { x: 49.5, z: 13, r: 5.4, h: 4.2, fall: 5 },
      { x: -8, z: 20, r: 4, h: 9.4, fall: 5 },
    ],
    paths: [
      {
        pts: [
          [0, -31],
          [0, -24],
          [0, -15],
          [0, -6],
          [0.6, -1],
        ],
        w: 2.9,
        soft: 3,
      },
      {
        pts: [
          [0, -6],
          [1.5, 3],
          [-3, 11],
          [-8, 19],
        ],
        w: 1.7,
        soft: 3,
      },
      {
        pts: [
          [-22, -30],
          [-10, -30],
          [0, -30.4],
          [10, -30],
          [21, -30.4],
        ],
        w: 2.6,
        min: 1,
      },
      {
        pts: [
          [1.5, 3],
          [12, 8],
          [24, 12],
          [36, 13],
          [47, 13],
        ],
        w: 1.5,
        min: 1.4,
      },
      {
        pts: [
          [0, -12],
          [-9, -8],
          [-19, -6],
          [-30, -4],
          [-42, -8],
        ],
        w: 1.4,
        min: 0.8,
      },
      {
        pts: [
          [-8, 19],
          [-20, 20],
          [-30, 14],
          [-33, 4],
          [-30, -4],
        ],
        w: 1.3,
        min: 1.2,
      },
      {
        pts: [
          [-6, 20],
          [-2, 29],
          [6, 36],
          [4, 42],
          [-9, 43],
        ],
        w: 1.2,
        min: 0.8,
      },
    ],
    exits: [{ x: 0, z: -45.6, r: 1.3, to: 'liman', at: 's', name: 'Yakamoz Limanı' }],
    entry: { n: { x: 0, z: -40.5, ry: 0 } },
    build: kur('ada', adaKur),
  },

  derin: {
    name: 'Derin Şehir',
    sub: 'Yerin altında sekiz kat sessizlik',
    size: 116,
    music: 'derin',
    amb: 'damla',
    arena: 'derin',
    lit: 'f_derin',
    ek: 2,
    dark: 1,
    ucurum: 1,
    lvA: [54, 58],
    spawn: { x: -52, z: -11, ry: PI / 2 },
    shrine: { x: -23, z: -14.6 },
    tower: { x: SAR.x, z: SAR.z, g: derinKule, ry: 0, r: 2 },
    pal: {
      g1: '#c9a87c',
      g2: '#b9966c',
      g3: '#d6b88c',
      path: '#dcbf94',
      sand: '#d6b88c',
      rock: '#b98c66',
      rock2: '#8f684c',
      cl0: 0.62,
      cl1: 0.84,
      band: 2.4,
      gloss: 0.04,
    },
    flowers: ['#ffd54a', '#ff9a4a', '#fff0d8'],
    grassH: 0,
    light: { sun: [0.3, 0.9, 0.25], c: '#ffdca8', i: 1.5, sky: '#f0c9a0', gr: '#7a4f3c', hi: 1.3 },
    sky: { top: '#6f9fd8', mid: '#ffd0a4', low: '#ffe8bc', cloud: 0.4, cc: '#fff4e2', cs: '#e8b49a' },
    fog: { a: '#6b4634', b: '#a8744c', near: 16, far: 84, y: -6, h: 0.12 },
    lamp: 11,
    water: { y: 0.9, a: '#7ff0e0', b: '#1f6f8a', em: 0.14, foam: '#c8fff4', at: [39, -43, 8] },
    h: derinH,
    flats: [
      { x: OYUK.kaynak[0], z: OYUK.kaynak[1] - 1.5, r: 3, h: -0.9, fall: 2.6 },
      { x: -49, z: -10, r: 5, h: 3.2, fall: 5 },
    ],
    paths: [
      {
        pts: [
          [-64, -11],
          [-52, -11],
          [-40, -10],
          [-30, -10],
          [-21, -10.4],
        ],
        w: 2,
        soft: 2,
      },
      { pts: SARYOL, w: 1.7, soft: 0.8 },
      { pts: USTYOL, w: 1.5, soft: 1 },
    ],
    exits: [{ x: -54.6, z: -11, r: 2.6, to: 'vadi', at: 'e', name: 'Peri Vadisi' }],
    entry: { w: { x: -49.4, z: -11, ry: PI / 2 } },
    build: kur('derin', derinKur),
  },

  yayla: {
    name: 'Bulut Yaylası',
    sub: 'Bulutların üstünde bir sofra',
    size: 124,
    music: 'yayla',
    amb: 'ruzgar',
    arena: 'yayla',
    lit: 'f_yayla',
    ek: 2,
    ucurum: 1,
    lvA: [58, 62],
    spawn: { x: -53, z: 5, ry: PI / 2 },
    shrine: { x: -13.4, z: -8.6 },
    tower: { x: 45, z: -10, g: yaylaKule, ry: -PI / 2, r: 2 },
    pal: { g1: '#7fc45e', g2: '#5fae54', g3: '#b0d46c', path: '#cdb48c', sand: '#c4bd9c', rock: '#9aa09c', rock2: '#747c80', cl0: 0.56, cl1: 0.78, shore: 0.5 },
    flowers: ['#b48cff', '#ffd54a', '#ffffff'],
    grassH: 1.05,
    light: { sun: [0.46, 0.66, 0.5], c: '#fff2d8', i: 2.7, sky: '#d8ecff', gr: '#a3b48c', hi: 1.5 },
    sky: { top: '#2f86d8', mid: '#a4dcf6', low: '#fff6e6', cloud: 0.36 },
    fog: { a: '#e4f0f6', b: '#fff6e2', near: 34, far: 130, y: -1, h: 0.16 },
    mount: {
      layers: [
        [112, 26, '#8fb4a8', 5.2],
        [150, 42, '#a9c4d6', 2.6],
      ],
      snow: '#ffffff',
    },
    water: { y: 6.3, a: '#a4f0e8', b: '#2f86a8', at: [17, 3, 14] },
    h: yaylaH,
    flats: [
      { x: 17, z: 3, r: 5, h: 4.2, fall: 10 },
      { x: -8, z: -3, r: 7.5, h: 6.2, fall: 6 },
      { x: 45, z: -10, r: 5, h: 8.6, fall: 6 },
      { x: 42, z: 32, r: 10, h: 6.6, fall: 5 },
    ],
    paths: [
      {
        pts: [
          [-68, 5],
          [-52, 5],
          [-38, 3],
          [-24, 0],
          [-8, -3],
        ],
        w: 1.8,
        soft: 4,
      },
      {
        pts: [
          [-8, -3],
          [-2, -14],
          [4, -26],
          [2, -40],
          [2, -52],
          [2, -68],
        ],
        w: 1.7,
        soft: 5,
      },
      {
        pts: [
          [-2, -13],
          [12, -14],
          [27, -13],
          [42, -10],
        ],
        w: 1.5,
        soft: 4,
      },
      {
        pts: [
          [-8, -3],
          [-3, 9],
          [6, 18],
          [19, 23],
          [31, 27],
          [40, 31],
        ],
        w: 1.5,
        soft: 4,
      },
      {
        pts: [
          [27, -13],
          [32, 0],
          [33, 13],
          [31, 27],
        ],
        w: 1.2,
        soft: 4,
      },
    ],
    exits: [
      { x: -58, z: 5, r: 3, to: 'orman', at: 'e', name: 'Fısıltı Ormanı' },
      {
        x: 2,
        z: -57.5,
        r: 3,
        to: 'kaf',
        at: 's',
        name: 'Kaf Dağı',
        need: ['f_yayla', 'f_liman', 'f_orman', 'f_bozkir'],
        msg: "Ak Sis geçidi bir duvar gibi kapatmış. Vefa'nın notunda şöyle yazıyor: Önce Bulut Feneri, sonra üç kayıp fener yanmalı. Yakamoz, Fısıltı ve Gökayna.",
      },
    ],
    entry: { w: { x: -52.5, z: 5, ry: PI / 2 }, n: { x: 2, z: -51.5, ry: 0 } },
    build: kur('yayla', yaylaKur),
  },

  kaf: {
    name: 'Kaf Dağı',
    sub: 'Masalların bittiği yer',
    size: 128,
    music: 'kaf',
    amb: 'ruzgar',
    arena: 'kaf',
    lit: 'f_kaf',
    ek: 2,
    ucurum: 1,
    lvA: [62, 68],
    spawn: { x: 0, z: 52, ry: PI },
    shrine: { x: 6, z: 38 },
    tower: { x: 0, z: -46, g: kafKule, ry: 0, r: 2.3 },
    namaz: { x: -21.4, z: 35.6 },
    cesme: [-21.4 - Math.cos(0.42) * 3.1, 35.6 + Math.sin(0.42) * 3.1],
    alan: (x, z, m = 0) => Math.hypot(x + 21.4, z - 35.6) < 3.9 + m,
    pal: {
      g1: '#4fbf8f',
      g2: '#35a583',
      g3: '#8fdc9c',
      path: '#d8e8cc',
      sand: '#bfe6cf',
      rock: '#3f9f86',
      rock2: '#267a72',
      cl0: 0.6,
      cl1: 0.82,
      band: 1.5,
      gloss: 0.3,
      shore: 0.5,
    },
    flowers: ['#ffe9a0', '#c98cff', '#ffffff'],
    grassH: 0.8,
    light: { sun: [-0.42, 0.62, 0.6], c: '#fff0d0', i: 2.3, sky: '#a8d8ff', gr: '#3f8f86', hi: 1.45 },
    sky: { top: '#1b2f7a', mid: '#4f8fc8', low: '#ffe6c4', cloud: 0.26, stars: 0.95, aurora: 0.35, cc: '#eafff6', cs: '#8fc0d8' },
    fog: { a: '#8fd0d0', b: '#f0e6c0', near: 34, far: 128, y: 0, h: 0.05 },
    mount: {
      layers: [
        [104, 40, '#2f8f86', 8.3],
        [142, 62, '#5f9fc0', 3.9],
      ],
      ridged: 1,
      snow: '#d8fff0',
    },
    water: { y: 0.9, a: '#a8f4ec', b: '#2f5fae', em: 0.06, at: [0, 14, 24] },
    h: kafH,
    flats: [
      { x: 0, z: -46, r: 6, h: 13.4, fall: 5 },
      { x: 0, z: -33, r: 9, h: 12.6, fall: 4 },
      { x: 0, z: 37, r: 8, h: 2.6, fall: 6 },
      { x: -21.4, z: 35.6, r: 4.2, h: 3.5, fall: 6 },
      { x: 20.4, z: 37.4, r: 3.4, h: 3.4, fall: 5 },
      { x: 29, z: -11, r: 8, h: 7.6, fall: 5 },
      { x: -30, z: -15, r: 6, h: 7.8, fall: 5 },
      { x: -30, z: -38, r: 5.2, h: 20, fall: 2.4 },
    ],
    paths: [
      {
        pts: [
          [0, 70],
          [0, 52],
          [0, 38],
        ],
        w: 1.8,
        soft: 4,
      },
      {
        pts: [
          [0, 37],
          [-14, 32],
          [-25, 22],
          [-27, 8],
          [-22, -6],
          [-12, -14],
          [0, -17],
        ],
        w: 1.6,
        soft: 3.5,
      },
      {
        pts: [
          [0, 37],
          [14, 32],
          [26, 22],
          [28, 8],
          [27, -9],
          [15, -16],
          [0, -17],
        ],
        w: 1.6,
        soft: 3.5,
      },
      {
        pts: [
          [0, -17],
          [0, -25],
          [0, -33],
          [0, -43],
        ],
        w: 2,
        soft: 3,
      },
      {
        pts: [
          [-20, -9],
          [-30, -15],
        ],
        w: 1.3,
        soft: 3,
      },
    ],
    exits: [{ x: 0, z: 58, r: 3, to: 'yayla', at: 'n', name: 'Bulut Yaylası' }],
    entry: { s: { x: 0, z: 52, ry: PI } },
    build: kur('kaf', kafKur),
  },
  ...GIZLI,
};
const halka = (n, a, b, f) => W => {
  const r = rng(n * 3 + 7);
  for (let i = 0; i < n; i++) {
    const t = ((i + r() * 0.6) / n) * 6.283;
    if (Math.cos(t) > 0.55) continue;
    const q = a + r() * (b - a);
    f(W, Math.sin(t) * q, Math.cos(t) * q, r);
  }
};
export const YENI3_AR = {
  ada: {
    from: 'ada',
    sea: 1,
    build: W => {
      halka(14, 8, 12, (W, x, z, r) => W.put(P.rock((r() * 6) | 0, '#d8c9b4', '#b3a394'), x, z, { s: 0.5 + r() * 0.7, ry: r() * 6 }))(W);
      for (const [x, z] of [
        [-10, -5],
        [-12, 1],
        [11, -3],
      ])
        W.put(T.zeytin(1), x, z, { s: 1.3 });
    },
  },
  deniz: {
    from: 'yol_ada',
    sea: 1,
    build: W => {
      halka(18, 8, 16, (W, x, z, r) => W.put(P.rock((r() * 6) | 0, '#cbbcab', '#a3948a'), x, z, { s: 0.6 + r() * 1.2, ry: r() * 6 }))(W);
      W.put(P.boat('#e2574c'), 5, -13, { y: -0.05, ry: 1.1, s: 1.4 });
    },
  },
  derin: {
    from: 'derin',
    build: W => {
      halka(22, 11, 19, (W, x, z, r) => W.put(P.chimneyRock((r() * 4) | 0, 5 + ((r() * 5) | 0), r() < 0.7 ? 1 : 0), x, z, { ry: Math.atan2(-x, -z) }))(W);
      halka(12, 7.5, 10, (W, x, z, r) => W.put(P.rock((r() * 6) | 0, '#c99f74', '#8f684c'), x, z, { s: 0.5 + r() * 0.6, ry: r() * 6 }))(W);
    },
  },
  yayla: {
    from: 'yayla',
    build: W => {
      halka(26, 11, 21, (W, x, z, r) => W.put(T.cam((r() * 3) | 0, r() < 0.3 ? 1 : 0), x, z, { s: 1.1 + r() * 0.8 }))(W);
      halka(14, 7.5, 11, (W, x, z, r) => W.put(P.rock((r() * 6) | 0, '#a4aaa6', '#747c80', '#8fc060'), x, z, { s: 0.5 + r() * 0.7, ry: r() * 6 }))(W);
    },
  },
  kaf: {
    from: 'kaf',
    build: W => {
      halka(24, 10, 20, (W, x, z, r) =>
        W.put(P.crystal(r() < 0.7 ? '#5fe0b0' : '#c9a4ff', r() < 0.7 ? '#1f8f78' : '#6a4fd0', (r() * 3) | 0, 0.4), x, z, { s: 1 + r() * 2.2, ry: r() * 6 }),
      )(W);
      halka(12, 7.5, 10, (W, x, z, r) => W.put(P.rock((r() * 6) | 0, '#5fb89c', '#2f827a'), x, z, { s: 0.5 + r() * 0.6, ry: r() * 6 }))(W);
    },
  },
};
