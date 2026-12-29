import * as P from './props.js';
import { buzDelik } from './props2.js';
import { noise, fbm, ss, lerp, rng, mixc, col } from './kit.js';
import { YENI, YENI_AR, suArena } from './zones2.js';
import { VAHSI, BALIK, geceGrup } from '../data/yasam.js';
import { odalar } from './rooms.js';
import './odalar2.js';
import { yollar, YOL_IDS } from './yollar.js';
import { camiler } from './camiler.js';
import { MEKKE } from './mekke.js';
import { kultur } from './kultur.js';
import { YENI3, YENI3_AR } from './zones3.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  T = P.trees,
  hyp = Math.hypot;
const gapRim = (x, z, R0, R1, H) => ss(R0, R1, hyp(x, z)) * H;
const box = (x, z, R0, R1) => ss(R0, R1, Math.max(Math.abs(x), Math.abs(z)) + noise(x * 0.12, z * 0.12) * 5);
export const ZONES = {
  koy: {
    name: 'Çınaraltı Köyü',
    sub: 'Masalların başladığı yer',
    size: 96,
    music: 'koy',
    arena: 'cayir',
    lit: 'f_koy',
    spawn: { x: -9, z: 13, ry: 2.6 },
    shrine: { x: 5.5, z: 6.5 },
    tower: { x: 0, z: -33, h: 7.5 },
    pal: { g1: '#8fcb62', g2: '#6db858', g3: '#b6d66e', path: '#e3c795', sand: '#ead7a6', rock: '#a89a90', rock2: '#8f8490' },
    flowers: ['#ff6b6b', '#ffd54a', '#ffffff'],
    light: { sun: [0.55, 0.72, 0.42], c: '#ffe9c4', i: 2.7, sky: '#cfe4ff', gr: '#b9a58a', hi: 1.45 },
    sky: { top: '#3f9be0', mid: '#a4dcf2', low: '#fff0cf', cloud: 0.55 },
    fog: { a: '#cfe8f2', b: '#ffe6bd', near: 30, far: 110, y: 0, h: 0.05 },
    mount: {
      layers: [
        [92, 17, '#7fa9b8', 0.9],
        [128, 30, '#9fc0dc', 2.3],
      ],
      snow: '#eef6ff',
    },
    water: { y: -0.45, a: '#8fe8df', b: '#2f8fb8' },
    h: (x, z) => fbm(x * 0.05, z * 0.05, 3) * 1.6 + box(x, z, 33, 46) * (8 + 5 * noise(x * 0.1, z * 0.1)) - 2.4 * (1 - ss(6, 11, hyp((x + 23) * 0.85, z + 17))),
    flats: [
      { x: 0, z: 0, r: 10, h: 0.7, fall: 8 },
      { x: -13, z: 10, r: 4, h: 0.9 },
      { x: 14, z: 12, r: 4, h: 0.9 },
      { x: 16, z: -10, r: 4, h: 0.9 },
      { x: -13, z: -7, r: 3.5, h: 0.9 },
      { x: 0, z: -33, r: 5, h: 3.6, fall: 7 },
      { x: 25, z: 24, r: 4, h: 1.2 },
    ],
    paths: [
      {
        pts: [
          [0, 3],
          [0, -12],
          [2, -20],
          [0, -30],
        ],
        w: 1.6,
      },
      {
        pts: [
          [4, 1],
          [16, 0],
          [28, 2],
          [40, 1],
          [50, 0],
        ],
        w: 1.8,
      },
      {
        pts: [
          [-3, 3],
          [-9, 11.5],
        ],
        w: 1.2,
      },
      {
        pts: [
          [4, 5],
          [13, 14],
        ],
        w: 1.2,
      },
      {
        pts: [
          [5, -3],
          [15, -7],
        ],
        w: 1.2,
      },
      {
        pts: [
          [-4, -2],
          [-12, -4],
        ],
        w: 1.2,
      },
      {
        pts: [
          [-12, -5],
          [-17, -14],
        ],
        w: 1,
      },
      {
        pts: [
          [14, 16],
          [24, 26],
        ],
        w: 1.1,
      },
      {
        pts: [
          [0, 6],
          [1.5, 16],
          [0, 28],
          [0, 40],
          [0, 52],
        ],
        w: 1.6,
      },
    ],
    exits: [
      { x: 45, z: 0, r: 3, to: 'ova', at: 'w', name: 'Gelincik Ovası' },
      { x: 0, z: 44.6, r: 2.8, to: 'liman', at: 'n', name: 'Yakamoz Limanı' },
    ],
    entry: { e: { x: 40, z: 0, ry: -PI / 2 }, s: { x: 0, z: 39.4, ry: PI } },
    build(W) {
      const o = W.rnd;
      W.put(T.cinar(), 0, -4.2, { s: 1, col: 1.5 });
      W.put(P.house({ seed: 1 }), -13, 11.5, { ry: 1.9, box: [5, 4.6] });
      W.put(P.house({ seed: 2, roof: '#c9574a', shut: '#d98a3f', door: '#d9654a', c: '#f6e3c4' }), 15, 13.5, { ry: -2.3, box: [5, 4.6] });
      W.put(P.house({ seed: 3, roof: '#b8654f', shut: '#4f7fb8', c: '#e9f0ea', door: '#4f7fb8' }), 17, -10, { ry: -0.9, box: [5, 4.6] });
      W.put(P.house({ seed: 4, roof: '#d8794a', shut: '#8f5f9f', c: '#fbe4d4', door: '#8f5f9f' }), -14.5, -7.5, { ry: 1.1, box: [5, 4.6] });
      W.put(P.house({ seed: 5, w: 3.8, d: 3.4, roof: '#c9574a', c: '#fff6e0' }), 25.5, 26, { ry: -2.5, box: [4.5, 4.2] });
      W.put(P.cesme(), -6.5, 3.8, { ry: 1.0, box: [3, 2] });
      W.put(P.stall('#e2574c'), 8.8, 1.2, { ry: -1.35, box: [2.6, 1.6] });
      W.put(P.well(), 9, -5.8, { col: 0.95 });
      for (const [x, z, r] of [
        [-2.6, -0.4, 0.3],
        [2.4, -0.2, -0.3],
      ])
        W.put(P.rug(), x, z, { ry: r });
      for (const [x, z, a] of [
        [4, 3.6, 0],
        [-5, -3.6, 2],
        [18, 2.2, 1.6],
        [28, -0.2, -1.5],
        [-1.9, -13, 0],
        [2, -21.5, 3],
        [33, 3.4, 1.5],
        [-9.5, 6.5, 1],
        [-1.6, 18, 0],
        [2.2, 30, 0],
      ])
        W.put(P.lampPost(), x, z, { ry: a, col: 0.2 });
      W.put(P.boat('#e2574c'), -19, -14, { y: -0.42, ry: 0.7 });
      W.put(P.pier(5), -15.6, -13, { y: 0.1, ry: -2.2 });
      W.decks.push({ x: -15.4, z: -12.8, L: 5.6, w: 1.9, y: 0.54, ry: -2.2 });
      W.put(P.arch(), 42.5, 0, { ry: PI / 2 });
      W.collide(42.5, 2, 0.6);
      W.collide(42.5, -2, 0.6);
      W.put(P.sign(), 37, 3.4, { ry: -1.2, col: 0.2 });
      W.put(P.arch('#e6dcc8', '#3f8fc0'), 0, 42, {});
      W.collide(-2, 42, 0.6);
      W.collide(2, 42, 0.6);
      W.put(P.sign(), 3, 36, { ry: PI, col: 0.2 });
      W.put(P.basket(), 7, 3.4, {});
      W.put(P.basket(), 10.6, 3.6, { s: 1.2 });
      for (const [x, z, r, n] of [
        [-20, 6, 1.4, 3],
        [-18.5, 14.5, 0.2, 3],
        [20.5, 8.5, 1.2, 3],
        [21, -5, 1.6, 3],
      ])
        W.put(P.fence(n), x, z, { ry: r });
      W.put(P.stump(), -5, -9, { col: 0.4 });
      for (const [x, z] of [
        [-24, 18],
        [-21, 21],
        [-26, 22],
        [27, -16],
        [30, -20],
        [24, -22],
      ])
        W.put(T.findik(x & 3), x, z, { col: 0.5, s: 1.2 });
      W.ring(46, 38, 47, (x, z, r) =>
        W.put(r() < 0.5 ? T.yaprakli((r() * 4) | 0) : r() < 0.6 ? T.cam((r() * 3) | 0) : T.servi((r() * 3) | 0), x, z, { s: 0.9 + r() * 0.5, col: 0.4 }),
      );
      W.scatter(
        22,
        (x, z, r) => {
          const pk = r() < 0.3;
          W.put(T.yaprakli((r() * 4) | 0, pk ? '#ffc3d4' : '#8fcf62', pk ? '#e58aa8' : '#4a9a4f'), x, z, { s: 0.75 + r() * 0.35, col: 0.35 });
        },
        { r0: 20, r1: 36, pd: 3.4 },
      );
      W.scatter(
        34,
        (x, z, r) => W.put(P.bush('#8fcb62', '#4a9a50', (r() * 4) | 0, r() < 0.5 ? ['#ff8fae', '#ffd54a', '#ffffff'][(r() * 3) | 0] : 0), x, z, { s: 0.7 + r() * 0.6 }),
        { r0: 11, r1: 36, pd: 1.6 },
      );
      W.scatter(16, (x, z, r) => W.put(P.rock((r() * 6) | 0, '#b3a8a0', '#7d7480', '#8fb456'), x, z, { s: 0.5 + r() * 0.6, ry: r() * 6, col: 0.5 }), {
        r0: 18,
        r1: 40,
        pd: 2.4,
      });
    },
  },

  ova: {
    name: 'Gelincik Ovası',
    sub: 'Rüzgârın türkü söylediği yer',
    size: 128,
    music: 'ova',
    arena: 'cayir',
    lit: 'f_ova',
    spawn: { x: -52, z: 12, ry: PI / 2 },
    shrine: { x: -33, z: 6 },
    tower: { x: 2, z: -43, h: 8.5 },
    pal: { g1: '#9ed15f', g2: '#7cc257', g3: '#d3dc72', path: '#e6c68f', sand: '#e9d6a2', rock: '#b0a196', rock2: '#93868c' },
    flowers: ['#ff3b30', '#ff4a3a', '#ff7a5a'],
    grassH: 1.12,
    light: { sun: [-0.45, 0.8, 0.38], c: '#fff0cc', i: 2.8, sky: '#cfe6ff', gr: '#b8b07a', hi: 1.45 },
    sky: { top: '#3a93e2', mid: '#9ad8f6', low: '#fdf3d2', cloud: 0.62 },
    fog: { a: '#cbe7f4', b: '#fff0c4', near: 36, far: 130, y: 0, h: 0.04 },
    mount: {
      layers: [
        [112, 13, '#86b58f', 5.1],
        [142, 28, '#9cc4dc', 1.3],
      ],
      snow: '#eef6ff',
    },
    water: { y: -0.7, a: '#86e4e2', b: '#2a88bd' },
    h: (x, z) => fbm(x * 0.035 + 4, z * 0.035, 3) * 4.5 - 0.8 + box(x, z, 48, 62) * 9,
    rivers: [
      {
        pts: [
          [-19, -45],
          [-14, -30],
          [-6, -14],
          [6, 4],
          [4, 24],
          [11, 40],
          [6, 50],
        ],
        w: 3.6,
        bed: -2.2,
      },
    ],
    flats: [
      { x: -30, z: -20, r: 4.5, h: 3.4, fall: 7 },
      { x: 34, z: 20, r: 4.5, h: 4, fall: 7 },
      { x: 38, z: -26, r: 4.5, h: 4.4, fall: 7 },
      { x: 2, z: -42, r: 9, h: 2.6, fall: 7 },
      { x: -33, z: 6, r: 3, h: 1.6 },
      { x: -24, z: 32, r: 6, h: 1.8 },
      { x: 20, z: 40, r: 4, h: 1.5 },
    ],
    paths: [
      {
        pts: [
          [-64, 12],
          [-48, 11],
          [-34, 9],
          [-20, 6],
          [-4, 5],
          [14, 4],
          [30, 0],
          [46, -6],
          [64, -8],
        ],
        w: 2,
        min: 0.1,
      },
      {
        pts: [
          [-33, 5],
          [-32, -6],
          [-30, -15],
        ],
        w: 1.3,
      },
      {
        pts: [
          [24, 2],
          [30, 10],
          [34, 16],
        ],
        w: 1.3,
      },
      {
        pts: [
          [34, -2],
          [38, -12],
          [38, -21],
        ],
        w: 1.3,
      },
      {
        pts: [
          [14, 3],
          [12, -10],
          [8, -24],
          [3, -35],
        ],
        w: 1.8,
      },
      {
        pts: [
          [-22, 8],
          [-24, 18],
          [-24, 27],
        ],
        w: 1.2,
      },
      {
        pts: [
          [9, -24],
          [22, -36],
          [30, -50],
          [32, -64],
        ],
        w: 1.7,
      },
      {
        pts: [
          [14, 4],
          [16.5, 17],
          [15.5, 30],
          [23, 45],
          [29, 57],
          [31, 66],
        ],
        w: 1.4,
      },
    ],
    exits: [
      { x: -58, z: 12, r: 3, to: 'koy', at: 'e', name: 'Çınaraltı Köyü' },
      { x: 32, z: -58, r: 3, to: 'teras', at: 's', name: 'Ak Teraslar', need: 'f_ova' },
      { x: 58, z: -8, r: 3, to: 'vadi', at: 'w', name: 'Peri Vadisi', need: 'f_teras' },
      { x: 29.5, z: 58, r: 3, to: 'orman', at: 'n', name: 'Fısıltı Ormanı', need: 'f_ova' },
    ],
    entry: { s: { x: 26.6, z: 52.4, ry: PI + 0.45 }, w: { x: -53, z: 11.5, ry: PI / 2 }, n: { x: 30, z: -52, ry: 0 }, e: { x: 53, z: -7.5, ry: -PI / 2 } },
    wild: [
      {
        x: -40,
        z: 24,
        r: 11,
        n: 4,
        t: [
          ['gelincik', 5, 4, 6],
          ['leylim', 3, 4, 6],
          ['kangalcik', 2, 4, 6],
        ],
      },
      {
        x: -44,
        z: -14,
        r: 10,
        n: 4,
        t: [
          ['gelincik', 4, 4, 7],
          ['piril', 4, 4, 7],
          ['kangalcik', 3, 5, 7],
        ],
      },
      {
        x: 22,
        z: 22,
        r: 10,
        n: 4,
        t: [
          ['leylim', 4, 6, 8],
          ['gelincik', 3, 6, 8],
          ['virnil', 3, 6, 8],
        ],
      },
      {
        x: 24,
        z: -16,
        r: 10,
        n: 4,
        t: [
          ['kangalcik', 4, 6, 9],
          ['piril', 4, 6, 9],
          ['leylim', 3, 7, 9],
          ['nazarcik', 1, 7, 9],
        ],
      },
      {
        x: -10,
        z: 44,
        r: 9,
        n: 3,
        t: [
          ['virnil', 5, 6, 8],
          ['hamsik', 3, 6, 8],
          ['nazarcik', 1, 7, 9],
        ],
      },
    ],
    build(W) {
      W.mill(-30, -20, 0.5);
      W.mill(34, 20, -2.4);
      W.mill(38, -26, -0.6);
      W.put(P.bridge(11, 3), 4.6, 4.7, { ry: PI / 2, y: W.T.h(-3.5, 5) - 0.15 });
      W.bridge = { x: 4.6, z: 4.7, L: 11, w: 3, y: W.T.h(-3.5, 5) - 0.15 };
      W.put(P.house({ seed: 7, w: 4, d: 3.6, roof: '#c9574a', c: '#fff2d8', shut: '#6f9f4f' }), -24, 33, { ry: 0, box: [4.6, 4.2] });
      W.put(P.fence(5), -31, 26.5, {});
      W.put(P.fence(4), -21, 26.5, {});
      W.put(P.arch('#e6dcc8', '#ff5a4a'), 3.5, -33.5, { ry: 0.1 });
      W.collide(1.5, -33.4, 0.7);
      W.collide(5.5, -33.6, 0.7);
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * 6.283,
          x = 2 + S(a) * 11,
          z = -42 + C(a) * 9.4;
        if (z > -34.5 && Math.abs(x - 3) < 3.4) continue;
        W.put(P.bush('#7cc25a', '#3f8f4a', i % 4, ['#ff4a3a', '#ff8fae', '#ffd54a'][i % 3]), x, z, { s: 1.35, col: 0.9 });
      }
      for (const [x, z, a] of [
        [-46, 13.8, 0],
        [-26, 5, 2],
        [-5.5, 8.2, 0],
        [16, 1.6, 3],
        [28, 3, 0],
        [42, -7, 3],
        [6, -20, 1],
        [24, -40, 2],
      ])
        W.put(P.lampPost(), x, z, { ry: a, col: 0.2 });
      W.put(P.sign(), 13, -1, { ry: 0.6, col: 0.2 });
      W.put(P.stall('#58a4c8', 0), 20, 41, { ry: 2.4, box: [2.6, 1.6] });
      W.ring(54, 52, 62, (x, z, r) => W.put(r() < 0.5 ? T.yaprakli((r() * 4) | 0) : T.servi((r() * 3) | 0), x, z, { s: 1 + r() * 0.5, col: 0.4 }));
      W.scatter(
        48,
        (x, z, r) => W.put(r() < 0.3 ? T.servi((r() * 3) | 0) : T.yaprakli((r() * 4) | 0, r() < 0.3 ? '#b6d66e' : '#86c75c'), x, z, { s: 0.8 + r() * 0.5, col: 0.4 }),
        { r0: 10, r1: 54, pd: 4 },
      );
      W.scatter(26, (x, z, r) => W.put(P.rock((r() * 6) | 0, '#c2b4a6', '#8a7f86', '#9fc060'), x, z, { s: 0.5 + r() * 0.8, ry: r() * 6, col: 0.55 }), {
        r1: 54,
        pd: 2.6,
      });
      W.scatter(50, (x, z, r) => W.put(P.bush('#9ed15f', '#58a04c', (r() * 4) | 0, r() < 0.4 ? '#fff0f0' : 0), x, z, { s: 0.6 + r() * 0.6 }), {
        r1: 54,
        pd: 2,
      });
      for (let i = 0; i < 10; i++) {
        const a = i * 0.63;
        W.put(T.findik(i % 4), -46 + S(a) * 6, 40 + C(a) * 5, { s: 1.3, col: 0.5 });
      }
    },
  },

  teras: {
    name: 'Ak Teraslar',
    sub: 'Pamuktan basamaklar, turkuaz sular',
    size: 128,
    music: 'teras',
    arena: 'kiyi',
    lit: 'f_teras',
    spawn: { x: 0, z: 54, ry: PI },
    shrine: { x: 6, z: 40 },
    tower: { x: 40, z: -34, h: 10.5, c2: '#3f9fc0' },
    pal: {
      g1: '#a8d67a',
      g2: '#85c76f',
      g3: '#d8e08a',
      path: '#f3e4c8',
      sand: '#f7e6bf',
      rock: '#fbf6f0',
      rock2: '#dfe6e8',
      cl0: 0.62,
      cl1: 0.86,
      band: 3.4,
      shore: 1.3,
    },
    flowers: ['#ffffff', '#7fd1ff', '#ff9ec4'],
    grassH: 0.85,
    light: { sun: [0.6, 0.7, -0.25], c: '#fff3da', i: 2.7, sky: '#d4efff', gr: '#d9cfae', hi: 1.55 },
    sky: { top: '#2f8fdc', mid: '#92def4', low: '#fff4e0', cloud: 0.5 },
    fog: { a: '#cdeef6', b: '#fff2d8', near: 40, far: 140, y: 0, h: 0.05 },
    mount: null,
    seaSize: 420,
    water: { y: 0, a: '#7df0e4', b: '#1a86c0' },
    h: (x, z) => {
      const w = ss(-2, -34, x + noise(z * 0.06, 3) * 8 - z * 0.12) * 17,
        st = 2.6,
        q = Math.floor(w / st),
        f = w / st - q;
      let h = (q + ss(0.72, 1, f)) * st;
      const land = 1.3 + fbm(x * 0.05, z * 0.05, 3) * 1.6;
      const coast = ss(26, 38, x * 0.75 - z * 0.45 + noise(x * 0.08, z * 0.08) * 9);
      h = Math.max(h, 0) + land;
      h = lerp(h, -3.2, coast * (1 - ss(12, 5, hyp(x - 40, z + 34))));
      return h + ss(50, 61, z) * 8 * (x < 40 ? 1 : 0) + ss(54, 62, -x) * 6 + ss(52, 62, -z) * (x < 0 ? 9 : 0);
    },
    flats: [
      { x: 40, z: -34, r: 7, h: 2.8, fall: 5 },
      { x: 6, z: 40, r: 5, h: 2 },
      { x: 14, z: -22, r: 8, h: 2.2, fall: 6 },
      { x: -8, z: 14, r: 5, h: 2 },
    ],
    paths: [
      {
        pts: [
          [0, 64],
          [1, 50],
          [4, 38],
          [2, 26],
          [-4, 14],
          [2, 0],
          [8, -12],
          [16, -22],
          [28, -30],
          [38, -34],
        ],
        w: 1.9,
        min: 1,
      },
      {
        pts: [
          [-6, 14],
          [-18, 10],
          [-28, 4],
          [-38, 2],
        ],
        w: 1.5,
      },
      {
        pts: [
          [8, -12],
          [-6, -22],
          [-18, -30],
          [-30, -34],
        ],
        w: 1.4,
      },
      {
        pts: [
          [5, 34],
          [16, 30],
          [26, 24],
          [32, 22],
        ],
        w: 1.4,
        min: 0.7,
      },
    ],
    exits: [{ x: 0, z: 59, r: 3, to: 'ova', at: 'n', name: 'Gelincik Ovası' }],
    entry: { s: { x: 0, z: 53, ry: PI } },
    wild: [
      {
        x: 22,
        z: 14,
        r: 10,
        n: 5,
        t: [
          ['hamsik', 5, 10, 13],
          ['karetta', 3, 10, 13],
          ['virnil', 3, 10, 12],
        ],
      },
      {
        x: -20,
        z: 24,
        r: 10,
        n: 4,
        t: [
          ['virnil', 4, 10, 13],
          ['leylim', 3, 10, 13],
          ['nazarcik', 2, 10, 13],
          ['suvan', 0.5, 10, 12],
        ],
      },
      {
        x: -8,
        z: -36,
        r: 10,
        n: 4,
        t: [
          ['nazarcik', 3, 12, 15],
          ['karetta', 3, 12, 15],
          ['hamsik', 3, 12, 15],
        ],
      },
      {
        x: 26,
        z: -18,
        r: 9,
        n: 3,
        t: [
          ['karetta', 4, 12, 15],
          ['hamsikral', 1, 16, 17],
          ['findicik', 0.5, 12, 14],
          ['leylim', 3, 12, 15],
        ],
      },
    ],
    build(W) {
      for (const [x, z, s] of [
        [-14, 2, 1.1],
        [-19, -3, 1.3],
        [-24, 8, 1.2],
        [-29, -4, 1.4],
        [-24, -14, 1.2],
        [-33, 9, 1.1],
        [-37, -6, 1.3],
        [-31, 18, 1.2],
        [-16, -12, 1],
        [-40, 12, 1.4],
        [-43, -2, 1.2],
        [-38, -18, 1.3],
        [-22, 20, 0.9],
      ])
        W.pool(x, z, s);
      for (const [x, z, b] of [
        [8, -18, 0],
        [12, -15, 1],
        [18, -16, 0],
        [22, -20, 0],
        [20, -27, 1],
        [13, -29, 0],
        [7, -25, 0],
      ])
        W.put(P.column(3.4 - b * 1.6, b), x, z, { col: 0.55 });
      W.put(P.column(2.4, 1), 10.4, -20, { rz: 1.5, y: W.T.h(10, -20) + 0.3 });
      for (const [x, z, r, c] of [
        [34, 12, 0.4, '#e2574c'],
        [38, 4, 1.2, '#3f8fc0'],
        [31, 30, 2, '#f0b03f'],
      ])
        W.put(P.boat(c), x, z, { y: 0.02, ry: r, s: 1.3 });
      W.put(P.pier(9), 31, 22, { y: 0.1, ry: PI / 2 - 0.1 });
      W.pier = { x: 31, z: 22, L: 9.6, w: 1.9, y: 0.55, ry: PI / 2 - 0.1 };
      W.put(P.stall('#3fa9c9', 0), 24, 21, { ry: 0.4, box: [2.6, 1.6] });
      W.put(P.house({ seed: 9, c: '#ffffff', roof: '#4f9fc0', shut: '#4f9fc0', door: '#4f9fc0', w: 4 }), -13, 17.5, { ry: 2.3, box: [4.6, 4.4] });
      for (const [x, z] of [
        [24, 28],
        [28, 16],
        [20, 6],
        [30, -10],
        [34, -24],
        [46, -36],
        [14, 34],
        [18, 24],
      ])
        W.put(T.palmiye(), x, z, { ry: x, s: 1.1, col: 0.3 });
      for (const [x, z, a] of [
        [2, 46, 0],
        [6, 32, 0],
        [-5, 9, 2],
        [6, -7, 0],
        [24, -26, 0],
        [20, 27, 1.5],
        [36, -31, 0],
      ])
        W.put(P.lampPost(), x, z, { ry: a, col: 0.2 });
      W.scatter(34, (x, z, r) => W.put(r() < 0.6 ? T.zeytin((r() * 3) | 0) : T.servi((r() * 2) | 0), x, z, { s: 0.9 + r() * 0.4, col: 0.4 }), {
        r1: 56,
        pd: 3.6,
        minY: 1.2,
        slope: 0.45,
      });
      W.scatter(30, (x, z, r) => W.put(P.rock((r() * 6) | 0, '#fbf6f0', '#c9d3da'), x, z, { s: 0.5 + r() * 0.8, ry: r() * 6, col: 0.55 }), {
        r1: 56,
        pd: 2.4,
        minY: -0.4,
      });
      W.scatter(
        34,
        (x, z, r) => W.put(P.bush('#a8d67a', '#5fa060', (r() * 4) | 0, r() < 0.7 ? ['#ff9ec4', '#ffffff', '#c98cff'][(r() * 3) | 0] : 0), x, z, { s: 0.6 + r() * 0.6 }),
        { r1: 56, pd: 1.8, minY: 1.1 },
      );
    },
  },

  vadi: {
    name: 'Peri Vadisi',
    sub: 'Göğe uzanan taş bacalar',
    size: 128,
    music: 'vadi',
    arena: 'kanyon',
    lit: 'f_vadi',
    spawn: { x: -53, z: 6, ry: PI / 2 },
    shrine: { x: -34, z: 9 },
    tower: { x: 36, z: -30, h: 9, c: '#f1cfa4', c2: '#c9654a' },
    pal: { g1: '#d9c07a', g2: '#c9ae6b', g3: '#b8b36a', path: '#f0cfa0', sand: '#efd2a4', rock: '#e9b98f', rock2: '#c98868', cl0: 0.62, cl1: 0.84, band: 2.6 },
    flowers: ['#ffd54a', '#ff8f5a', '#fff0d8'],
    grassH: 0.7,
    light: { sun: [-0.72, 0.42, 0.5], c: '#ffc489', i: 3.0, sky: '#ffd8c4', gr: '#b87f78', hi: 1.45 },
    sky: { top: '#5f7fd0', mid: '#ffc0a0', low: '#ffe6b0', cloud: 0.5, cc: '#fff0e0', cs: '#e89a9a' },
    fog: { a: '#f6cdb4', b: '#ffe0a0', near: 30, far: 120, y: 0, h: 0.08 },
    mount: {
      layers: [
        [108, 18, '#d08f7c', 7.1],
        [140, 30, '#c98fa0', 3.3],
      ],
      ridged: 1,
    },
    h: (x, z) => {
      const m = ss(0.52, 0.6, fbm(x * 0.045 + 11, z * 0.045 + 3, 3)) * 5.5 + ss(0.62, 0.68, fbm(x * 0.045 + 11, z * 0.045 + 3, 3)) * 4;
      return 0.6 + fbm(x * 0.08, z * 0.08, 2) * 1.1 + m * ss(6, 14, hyp(x, z) > 0 ? 20 : 0) + box(x, z, 46, 56) * 16;
    },
    flats: [
      { x: 36, z: -30, r: 7, h: 5.2, fall: 5 },
      { x: 0, z: 4, r: 11, h: 1, fall: 9 },
      { x: -34, z: 9, r: 5, h: 1 },
      { x: -20, z: -28, r: 8, h: 1.2, fall: 7 },
      { x: 24, z: 26, r: 8, h: 1.2, fall: 7 },
      { x: 0, z: -47, r: 5, h: 1.4 },
    ],
    paths: [
      {
        pts: [
          [-64, 6],
          [-48, 7],
          [-34, 6],
          [-18, 4],
          [0, 4],
          [12, -4],
          [22, -14],
          [30, -24],
          [35, -29],
        ],
        w: 2.2,
        soft: 5,
      },
      {
        pts: [
          [12, -4],
          [24, -4],
          [36, -5.4],
          [48, -5.4],
          [66, -6],
        ],
        w: 1.7,
        soft: 5,
        max: 4.4,
      },
      {
        pts: [
          [-4, 2],
          [-10, -12],
          [-18, -24],
        ],
        w: 1.6,
        soft: 5,
      },
      {
        pts: [
          [6, 6],
          [14, 16],
          [22, 24],
        ],
        w: 1.6,
        soft: 5,
      },
      {
        pts: [
          [4, -2],
          [4, -20],
          [1, -36],
          [0, -52],
        ],
        w: 1.8,
        soft: 5,
      },
      {
        pts: [
          [2.6, 7],
          [3.6, 18],
          [2, 34],
          [0, 48],
          [0, 66],
        ],
        w: 1.6,
        soft: 5,
      },
    ],
    exits: [
      { x: 0, z: 58, r: 3, to: 'bozkir', at: 'n', name: 'Tuz Gölü Bozkırı', need: 'f_vadi' },
      { x: -58, z: 6, r: 3, to: 'ova', at: 'e', name: 'Gelincik Ovası' },
      { x: 0, z: -51, r: 2.6, to: 'magara', at: 's', name: 'Kristal Mağara', need: 'f_vadi' },
      {
        x: 58,
        z: -6,
        r: 3,
        to: 'derin',
        at: 'w',
        name: 'Derin Şehir',
        need: 'f_ada',
        msg: "Ak Sis kanyonun ağzını doldurmuş, güvercinler bile yolunu bulamıyor. Önce İmbat Adası'nın feneri yanmalı.",
      },
    ],
    entry: { e: { x: 52, z: -6, ry: -PI / 2 }, w: { x: -53, z: 6.5, ry: PI / 2 }, n: { x: 0, z: -45, ry: 0 }, s: { x: 0, z: 52, ry: PI } },
    wild: [
      {
        x: -28,
        z: 28,
        r: 11,
        n: 4,
        t: [
          ['akrebik', 4, 17, 20],
          ['salyabaca', 4, 17, 20],
          ['kozkuzu', 0.5, 16, 18],
          ['balonik', 3, 17, 20],
        ],
      },
      {
        x: -24,
        z: -20,
        r: 10,
        n: 4,
        t: [
          ['salyabaca', 4, 18, 21],
          ['semavur', 2, 19, 22],
          ['cakcakal', 3, 18, 21],
        ],
      },
      {
        x: 24,
        z: 12,
        r: 10,
        n: 4,
        t: [
          ['balonik', 4, 18, 22],
          ['akrebik', 3, 18, 22],
          ['cakcakal', 3, 19, 22],
          ['kilimbaga', 2, 19, 22],
        ],
      },
      {
        x: 14,
        z: -30,
        r: 9,
        n: 4,
        t: [
          ['cakcakal', 3, 20, 23],
          ['semavur', 2, 20, 23],
          ['kilimbaga', 3, 20, 23],
        ],
      },
    ],
    build(W) {
      const r = rng(77);
      for (const [x, z, h, s] of [
        [-9, 13, 7, 1.1],
        [9, 12, 8.5, 1.1],
        [-12, -3, 6.5, 1],
        [12, 3, 6, 1],
        [-3, 18, 9.5, 1.2],
        [-27, -34, 8, 1.1],
        [-13, -36, 7, 1],
        [-28, -24, 6.5, 1],
        [31, 31, 8.5, 1.15],
        [17, 33, 7, 1],
        [31, 20, 6.4, 1],
        [-42, 14, 7.5, 1.1],
        [-40, -2, 8.5, 1.1],
        [-26, 12, 6, 1],
        [10, -14, 7, 1],
        [-4, -24, 8, 1.1],
        [26, -36, 7, 1],
        [46, -26, 8, 1],
      ])
        W.put(P.chimneyRock((Math.abs(x + z) % 4) | 0, h, 1), x, z, { s, ry: Math.atan2(-x * 0.7, -z * 0.7 + 4), col: h * 0.27 + 0.5 });
      W.scatter(46, (x, z, q) => W.put(P.chimneyRock((q() * 4) | 0, 4 + ((q() * 5) | 0), 0), x, z, { s: 0.7 + q() * 0.6, ry: q() * 6, col: 1.7 }), {
        r1: 57,
        pd: 4.4,
        avoid: 3,
      });
      W.put(P.stall('#8f5fb0', 1), 7.6, 5.8, { ry: 3.6, box: [2.6, 1.6] });
      W.put(P.stall('#e2874c', 0), -8, 6, { ry: 2.7, box: [2.6, 1.6] });
      W.put(P.rug(), 0, 5, { ry: 0.3 });
      W.put(P.rug('#27608f'), 2.4, 6.2, { ry: -0.5 });
      W.put(P.well(), -5.6, 1.2, { col: 0.95 });
      W.put(P.arch('#e9b98f', '#8f5fb0'), 0, -45.5, {});
      W.collide(-2, -45.5, 0.7);
      W.collide(2, -45.5, 0.7);
      W.cave(0, -53);
      for (const [x, z, a] of [
        [-46, 9.4, 0],
        [-28, 2.6, 0],
        [-8, 6.8, 0],
        [7, -0.5, 0],
        [17, -13, 0],
        [6.6, -28, 0],
        [2.6, -41, 0],
        [-13, -15, 0],
        [16, 21, 0],
      ])
        W.put(P.lampPost(), x, z, { ry: a, col: 0.2 });
      W.floatBalloon(-18, 24, -6, 0);
      W.floatBalloon(16, 30, -34, 1);
      W.floatBalloon(34, 21, 10, 2);
      W.floatBalloon(-40, 33, -36, 3);
      W.floatBalloon(2, 38, -70, 1);
      W.floatBalloon(60, 34, -50, 2);
      W.scatter(30, (x, z, q) => W.put(P.rock((q() * 6) | 0, '#eec39a', '#b87f68'), x, z, { s: 0.5 + q() * 0.8, ry: q() * 6, col: 0.55 }), { r1: 54, pd: 2.4 });
      W.scatter(30, (x, z, q) => W.put(P.bush('#c9c07a', '#8f8a58', (q() * 4) | 0, q() < 0.4 ? '#ffd54a' : 0), x, z, { s: 0.5 + q() * 0.5 }), {
        r1: 52,
        pd: 1.8,
      });
      W.scatter(12, (x, z, q) => W.put(T.zeytin((q() * 3) | 0), x, z, { s: 0.9, col: 0.4 }), { r1: 48, pd: 4 });
    },
  },

  magara: {
    name: 'Kristal Mağara',
    sub: 'Karanlıkta parlayan şarkılar',
    size: 96,
    music: 'magara',
    arena: 'magara',
    lit: 'f_magara',
    dark: 1,
    spawn: { x: 0, z: 40, ry: PI },
    shrine: { x: -5, z: 31 },
    tower: { x: 0, z: -4, h: 5.5, c: '#6f63a8', c2: '#4a4080', r: 1.4 },
    pal: { g1: '#4a4f7f', g2: '#3f4470', g3: '#5a5a92', path: '#7a719f', sand: '#5f6aa0', rock: '#3d3866', rock2: '#524a86', cl0: 0.66, cl1: 0.9, gloss: 0.12 },
    flowers: ['#7ff0ff', '#c98cff', '#9dffcf'],
    grassH: 0.6,
    light: { sun: [0.2, 0.95, 0.15], c: '#8f9cff', i: 1.25, sky: '#7a7fd8', gr: '#4a2f6a', hi: 1.35 },
    sky: { top: '#0b0a1e', mid: '#120f2c', low: '#1d1740', cloud: 0, stars: 0, sun: 0 },
    fog: { a: '#241d4c', b: '#3a2a70', near: 10, far: 56, y: -1, h: 0.35 },
    lamp: 11,
    water: { y: -0.5, a: '#4ff0e8', b: '#2a4fc0', em: 0.16, foam: '#9ff8ff' },
    h: (x, z) => {
      const n = fbm(x * 0.07 + 5, z * 0.07, 3),
        d = hyp(x, z);
      return 0.4 + n * 1.2 + ss(33, 41, d + n * 9) * 17 - 3 * (ss(6.5, 9.5, d) - ss(14, 18, d + n * 3)) * 0.9;
    },
    flats: [
      { x: 0, z: -4, r: 6, h: 1.1, fall: 3 },
      { x: -5, z: 31, r: 3, h: 0.9 },
      { x: 24, z: 8, r: 4, h: 0.9 },
      { x: -24, z: 8, r: 4, h: 0.9 },
      { x: -25.6, z: 14, r: 2, h: 1, fall: 2.4 },
      { x: 18, z: -22, r: 4, h: 0.9 },
      { x: -18, z: -22, r: 4, h: 0.9 },
    ],
    paths: [
      {
        pts: [
          [0, 48],
          [0, 36],
          [-2, 26],
          [0, 14],
          [0, 2],
        ],
        w: 1.8,
        min: 0.5,
      },
      {
        pts: [
          [-2, 26],
          [-14, 20],
          [-24, 8],
          [-24, -8],
          [-18, -22],
          [0, -30],
          [18, -22],
          [24, -8],
          [24, 8],
          [14, 20],
          [-2, 26],
        ],
        w: 1.6,
        min: 0.5,
      },
      {
        pts: [
          [0, -30],
          [0, -40],
          [0, -48],
        ],
        w: 1.8,
        min: 0.6,
      },
    ],
    exits: [
      { x: 0, z: 44, r: 2.6, to: 'vadi', at: 'n', name: 'Peri Vadisi' },
      { x: 0, z: -43, r: 2.6, to: 'doruk', at: 's', name: 'Ak Doruk', need: 'f_magara' },
      { x: -26.6, z: 14.8, r: 1.1, to: 'gz_ayna', at: 'a', name: 'Ayna Mağarası', gizli: 1 },
    ],
    entry: { gz: { x: -22.4, z: 11.8, ry: 2.07 }, s: { x: 0, z: 38, ry: PI }, n: { x: 0, z: -37, ry: 0 } },
    wild: [
      {
        x: -20,
        z: 20,
        r: 8,
        n: 4,
        t: [
          ['yarasis', 5, 24, 27],
          ['akrebik', 3, 24, 27],
          ['golpar', 2, 25, 28],
        ],
      },
      {
        x: 20,
        z: 18,
        r: 8,
        n: 4,
        t: [
          ['yarasis', 4, 24, 27],
          ['piril', 3, 24, 27],
          ['cakcakal', 3, 25, 28],
        ],
      },
      {
        x: -22,
        z: -14,
        r: 8,
        n: 4,
        t: [
          ['golpar', 4, 26, 29],
          ['karayaras', 2, 28, 30],
          ['nazarcik', 3, 26, 29],
        ],
      },
      {
        x: 22,
        z: -14,
        r: 8,
        n: 4,
        t: [
          ['yarasis', 3, 26, 29],
          ['golpar', 3, 26, 29],
          ['salyabaca', 3, 26, 29],
        ],
      },
    ],
    build(W) {
      const cs = [
        ['#b98cff', '#6a3fd0'],
        ['#6fe8ff', '#2a7fd0'],
        ['#ff8fd0', '#b03f9a'],
        ['#9dffcf', '#2f9f8f'],
      ];
      W.scatter(
        64,
        (x, z, r) => {
          const c = cs[(r() * 4) | 0];
          W.put(P.crystal(c[0], c[1], (r() * 3) | 0, 0.6), x, z, { s: 0.5 + r() * 1.1, ry: r() * 6, col: 0.5 });
        },
        { r1: 38, pd: 1.6, minY: 0.1 },
      );
      W.ring(34, 32, 40, (x, z, r) => {
        const c = cs[(r() * 4) | 0];
        W.put(P.crystal(c[0], c[1], (r() * 3) | 0, 0.6), x, z, { s: 1.6 + r() * 1.8, ry: r() * 6, col: 1.1 });
      });
      W.scatter(44, (x, z, r) => W.put(P.mushroom(['#7ff0ff', '#c98cff', '#ff9ec4'][(r() * 3) | 0]), x, z, { s: 1 + r() * 2.2, ry: r() * 6 }), {
        r1: 36,
        pd: 1.4,
        minY: 0.1,
      });
      W.scatter(26, (x, z, r) => W.put(P.rock((r() * 6) | 0, '#5f5a96', '#3a3466'), x, z, { s: 0.6 + r(), ry: r() * 6, col: 0.6 }), { r1: 38, pd: 2.2 });
      for (const [x, z] of [
        [-1.9, 36],
        [2, 24],
        [-13, 22.6],
        [13, 22.6],
        [1.9, 10],
        [-26, 0],
        [26, 0],
        [-9, -29],
        [9, -29],
        [2, -37],
      ])
        W.put(P.lampPost(), x, z, { col: 0.2 });
      W.put(P.stall('#5f4fb0', 1), 5, 32, { ry: -2.2, box: [2.6, 1.6] });
      W.cave(0, 47, PI);
      W.cave(0, -46);
    },
  },

  doruk: {
    name: 'Ak Doruk',
    sub: 'Karın ve kuzey ışığının evi',
    size: 128,
    music: 'doruk',
    arena: 'kar',
    lit: 'f_doruk',
    spawn: { x: 0, z: 54, ry: PI },
    shrine: { x: 6, z: 43 },
    tower: { x: 0, z: -34, h: 9.5, c: '#eaf4ff', c2: '#5f9fd8' },
    pal: { g1: '#f4f9ff', g2: '#e3eefb', g3: '#ffffff', path: '#c9d6ea', sand: '#d6e6f4', rock: '#8f9cc0', rock2: '#6f7ba6', cl0: 0.56, cl1: 0.78, gloss: 0.1 },
    flowers: ['#ffffff', '#cfe8ff', '#ffffff'],
    grassH: 0,
    light: { sun: [0.5, 0.5, 0.55], c: '#ffd9d0', i: 2.0, sky: '#a9b8ff', gr: '#8f8fc8', hi: 1.6 },
    sky: { top: '#141c4f', mid: '#4a5fae', low: '#f0a9b0', cloud: 0.28, cc: '#c9b8e6', cs: '#7a7fc0', stars: 0.9, aurora: 0.9, sun: 0.6 },
    fog: { a: '#8f9fd8', b: '#f3b8b8', near: 26, far: 110, y: 0, h: 0.08 },
    mount: {
      layers: [
        [104, 26, '#7f8fc8', 7.7],
        [140, 44, '#8f94cc', 2.9],
      ],
      ridged: 1,
      snow: '#dfe8ff',
    },
    snow: 1,
    delik: [{ x: -24, z: 21 }],
    water: { y: 1.2, a: '#d4f3ff', b: '#8fc8ee', foam: '#ffffff' },
    h: (x, z) => 2 + fbm(x * 0.05 + 2, z * 0.05, 3) * 3 + ss(30, -40, z) * 13 + box(x, z, 47, 58) * 15 - ss(9, 5, hyp(x + 24, z - 22)) * 4.5,
    flats: [
      { x: 0, z: -34, r: 9, h: 19, fall: 9 },
      { x: 6, z: 43, r: 4, h: 3 },
      { x: -26, z: 0, r: 5, h: 8, fall: 7 },
      { x: 28, z: 12, r: 6, h: 6, fall: 7 },
      { x: 24, z: -20, r: 5, h: 13, fall: 7 },
      { x: -24, z: 22, r: 7, h: 1.0, fall: 3 },
    ],
    paths: [
      {
        pts: [
          [0, 64],
          [0, 50],
          [4, 40],
          [14, 30],
          [26, 16],
          [20, 2],
          [4, -2],
          [-14, 2],
          [-26, 0],
          [-30, -12],
          [-18, -22],
          [0, -14],
          [14, -14],
          [24, -20],
          [20, -32],
          [10, -34],
          [2, -34],
        ],
        w: 2,
        soft: 5,
      },
      {
        pts: [
          [4, 38],
          [-8, 32],
          [-17, 27],
        ],
        w: 1.4,
      },
      {
        pts: [
          [0, -36],
          [0, -48],
          [0, -64],
        ],
        w: 2,
        soft: 5,
      },
    ],
    exits: [
      { x: 0, z: 59, r: 3, to: 'magara', at: 'n', name: 'Kristal Mağara' },
      { x: 0, z: -58, r: 3, to: 'kale', at: 's', name: 'Sis Kalesi', need: 'f_doruk' },
    ],
    entry: { s: { x: 0, z: 53, ry: PI }, n: { x: 0, z: -52, ry: 0 } },
    wild: [
      {
        x: -8,
        z: 20,
        r: 10,
        n: 4,
        t: [
          ['kardelik', 5, 31, 34],
          ['buzag', 4, 31, 34],
        ],
      },
      {
        x: 36,
        z: 26,
        r: 9,
        n: 4,
        t: [
          ['buzag', 4, 32, 35],
          ['kardelik', 3, 32, 35],
          ['kangalcik', 1, 30, 31],
          ['golpar', 2, 32, 35],
        ],
      },
      {
        x: -34,
        z: 6,
        r: 9,
        n: 3,
        t: [
          ['kardelik', 3, 33, 36],
          ['karayaras', 3, 33, 36],
          ['leyleka', 2, 34, 36],
        ],
      },
      {
        x: 6,
        z: -10,
        r: 9,
        n: 4,
        t: [
          ['buzag', 4, 34, 37],
          ['kardelen', 1.5, 35, 38],
          ['leyleka', 2, 35, 37],
        ],
      },
    ],
    paint: (x, z, h, ny, q, e) => {
      const ic = 1 - ss(5.4, 6.4, hyp(x + 24, z - 22));
      return ic > 0 ? { c: mixc(q, '#a9dcf6', ic), g: 0 } : { g: 0 };
    },
    build(W) {
      W.put(P.igloo(), 28, 13, { ry: -2, col: 2 });
      W.put(P.igloo(), 34, 7, { ry: -1.2, s: 0.8, col: 1.6 });
      W.ring(56, 48, 60, (x, z, r) => W.put(T.cam((r() * 3) | 0, 1), x, z, { s: 1 + r() * 0.7, col: 0.4 }));
      W.scatter(80, (x, z, r) => W.put(T.cam((r() * 3) | 0, 1), x, z, { s: 0.7 + r() * 0.7, col: 0.4 }), { r1: 54, pd: 3.6, slope: 0.8 });
      W.scatter(36, (x, z, r) => W.put(P.rock((r() * 6) | 0, '#a9b4d6', '#6f7ba6', '#ffffff'), x, z, { s: 0.6 + r(), ry: r() * 6, col: 0.6 }), {
        r1: 54,
        pd: 2.4,
      });
      W.scatter(30, (x, z, r) => W.put(P.iceSpike((r() * 3) | 0), x, z, { s: 0.5 + r() * 0.9, ry: r() * 6, col: 0.5 }), { r1: 54, pd: 2.2 });
      for (const [x, z] of [
        [2, 47],
        [8, 37],
        [23, 22],
        [22, 4],
        [-6, 1.8],
        [-24, -3],
        [-24, -19],
        [8, -12],
        [22, -24],
        [9, -31],
        [2.4, -42],
      ])
        W.put(P.lampPost(), x, z, { col: 0.2 });
      W.put(P.stall('#4f8fc0', 1), 24, 9, { ry: 1.8, box: [2.6, 1.6] });
      W.put(buzDelik(), -24, 21, { y: 1.18, col: 1.05 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.283;
        if (i !== 2 && i !== 4) W.put(P.iceSpike(i % 3), S(a) * 8.4, -34 + C(a) * 8.4, { s: 1.5, col: 0.8 });
      }
    },
  },

  kale: {
    name: 'Sis Kalesi',
    sub: 'Bütün ışıkların söndüğü yer',
    size: 112,
    music: 'kale',
    arena: 'sis',
    lit: 'f_kale',
    spawn: { x: 0, z: 47, ry: PI },
    shrine: { x: -5, z: 38 },
    tower: null,
    pal: { g1: '#5a4f7f', g2: '#4a4270', g3: '#6a5a92', path: '#8a7fae', sand: '#6a5f92', rock: '#463c62', rock2: '#5a4f78' },
    flowers: ['#ff5d8f', '#c98cff', '#ff8fc0'],
    grassH: 0.9,
    light: { sun: [-0.4, 0.6, 0.5], c: '#d0a8ff', i: 1.7, sky: '#a48fe8', gr: '#5a3a6a', hi: 1.35 },
    sky: { top: '#1a1238', mid: '#4a2f78', low: '#c06fa8', cloud: 0.75, cc: '#6a4f98', cs: '#33265a', stars: 0.4, sun: 0.5 },
    fog: { a: '#5f4a90', b: '#b06fa8', near: 16, far: 84, y: 0, h: 0.4 },
    mount: {
      layers: [
        [92, 22, '#4a3a78', 1.7],
        [124, 36, '#5f4a90', 4.1],
      ],
      ridged: 1,
    },
    lamp: 9,
    h: (x, z) => 0.8 + fbm(x * 0.06, z * 0.06, 3) * 2 + box(x, z, 38, 50) * 12 - ss(5, 9, Math.abs(z - 8 + noise(x * 0.1, 2) * 3) < 5 ? 10 : 0) * 5.5,
    flats: [
      { x: 0, z: -22, r: 13, h: 3, fall: 7 },
      { x: 0, z: -40, r: 9, h: 4, fall: 6 },
      { x: -5, z: 38, r: 4, h: 1.2 },
    ],
    paths: [
      {
        pts: [
          [0, 56],
          [0, 44],
          [0, 30],
          [0, 8],
          [0, -6],
          [0, -20],
          [0, -34],
        ],
        w: 2.2,
        soft: 2,
        min: 1.4,
      },
      {
        pts: [
          [0, 28],
          [-12, 26],
          [-22, 22],
        ],
        w: 1.4,
      },
      {
        pts: [
          [0, 28],
          [12, 26],
          [22, 24],
        ],
        w: 1.4,
      },
    ],
    exits: [
      { x: 0, z: 52, r: 3, to: 'doruk', at: 'n', name: 'Ak Doruk' },
      { x: -30.5, z: 22.4, r: 1.1, to: 'gz_sarnic', at: 'a', name: 'Batık Sarnıç', gizli: 1 },
    ],
    entry: { gz: { x: -26.4, z: 22.2, ry: PI / 2 }, s: { x: 0, z: 46, ry: PI } },
    wild: [
      {
        x: -22,
        z: 26,
        r: 8,
        n: 4,
        t: [
          ['karayaras', 4, 39, 42],
          ['golpar', 2, 38, 40],
          ['karapars', 2, 40, 43],
        ],
      },
      {
        x: 22,
        z: 28,
        r: 8,
        n: 4,
        t: [
          ['nazarhan', 2, 40, 43],
          ['karayaras', 3, 39, 42],
          ['simcakal', 2, 40, 43],
        ],
      },
    ],
    build(W) {
      W.put(P.castle(), 0, -42, {});
      W.boxes.push({ x: 0, z: -44.4, w: 8.5, d: 5, c: 1, s: 0 });
      W.put(P.bridge(14, 4.4), 0, 8, { y: 1.2 });
      W.bridge = { x: 0, z: 8, L: 14, w: 4.4, y: 1.2, ns: 1 };
      W.scatter(54, (x, z, r) => W.put(T.olu((r() * 4) | 0), x, z, { s: 0.8 + r() * 0.7, ry: r() * 6, col: 0.4 }), { r1: 47, pd: 3, slope: 0.7 });
      W.ring(36, 40, 50, (x, z, r) => W.put(T.olu((r() * 4) | 0), x, z, { s: 1.2 + r() * 0.7, col: 0.4 }));
      W.scatter(26, (x, z, r) => W.put(P.crystal('#ff6fa8', '#7a2f8f', (r() * 3) | 0, 0.55), x, z, { s: 0.5 + r() * 0.9, ry: r() * 6, col: 0.5 }), {
        r1: 46,
        pd: 2,
      });
      W.scatter(30, (x, z, r) => W.put(P.rock((r() * 6) | 0, '#6a5f92', '#3f3660'), x, z, { s: 0.6 + r(), ry: r() * 6, col: 0.6 }), { r1: 46, pd: 2.4 });
      for (const z of [40, 26, 18, -4, -12]) for (const s of [-1, 1]) W.put(P.brazier(1), s * 3.4, z, { col: 0.5 });
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.283 + 0.39;
        W.put(P.column(3.4 - (i % 3) * 0.9, i % 3 ? 1 : 0), S(a) * 12.5, -21 + C(a) * 12, { col: 0.6 });
      }
    },
  },
};
// ---- savaş meydanları ----
const ring = (n, r0, r1, f) => W => {
  const r = rng(91);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + r() * 0.3;
    if (C(a) > 0.62) continue;
    const q = r0 + r() * (r1 - r0);
    f(W, S(a) * q, C(a) * q, r);
  }
};
export const ARENAS = {
  cayir: {
    from: 'koy',
    build: W => {
      ring(30, 12, 22, (W, x, z, r) => W.put(r() < 0.6 ? T.yaprakli((r() * 4) | 0) : T.cam((r() * 3) | 0), x, z, { s: 1 + r() * 0.5 }))(W);
      ring(20, 8, 12, (W, x, z, r) => W.put(P.bush('#8fcb62', '#4a9a50', (r() * 4) | 0, ['#ff6b6b', '#ffd54a'][(r() * 2) | 0]), x, z, { s: 0.6 + r() * 0.6 }))(W);
      W.put(P.rock(3, '#b3a8a0', '#7d7480', '#8fb456'), -7.5, -5, { s: 1.4 });
      W.put(P.rock(1, '#b3a8a0', '#7d7480', '#8fb456'), 8.4, -4, { s: 1 });
    },
  },
  kiyi: {
    from: 'teras',
    sea: 1,
    build: W => {
      for (const [x, z] of [
        [-9, -6],
        [-12, 0],
        [10, -3],
        [-10, -11],
      ])
        W.put(T.palmiye(), x, z, { ry: x });
      for (const [x, z, b] of [
        [6, -11, 0],
        [10, -9, 1],
        [2, -13, 0],
      ])
        W.put(P.column(3.4 - b * 1.4, b), x, z);
      ring(14, 7.5, 12, (W, x, z, r) => W.put(P.rock((r() * 6) | 0, '#fbf6f0', '#c9d3da'), x, z, { s: 0.4 + r() * 0.7, ry: r() * 6 }))(W);
    },
  },
  kanyon: {
    from: 'vadi',
    build: W => {
      ring(20, 11, 21, (W, x, z, r) => W.put(P.chimneyRock((r() * 4) | 0, 5 + ((r() * 5) | 0), r() < 0.5 ? 1 : 0), x, z, { ry: Math.atan2(-x, -z) }))(W);
      ring(14, 7.5, 11, (W, x, z, r) => W.put(P.rock((r() * 6) | 0, '#eec39a', '#b87f68'), x, z, { s: 0.5 + r() * 0.7, ry: r() * 6 }))(W);
      W.floatBalloon(-14, 14, -34, 0);
      W.floatBalloon(10, 18, -44, 1);
      W.floatBalloon(26, 12, -30, 2);
    },
  },
  magara: {
    from: 'magara',
    build: W => {
      const cs = [
        ['#b98cff', '#6a3fd0'],
        ['#6fe8ff', '#2a7fd0'],
        ['#ff8fd0', '#b03f9a'],
      ];
      ring(34, 8.5, 18, (W, x, z, r) => {
        const c = cs[(r() * 3) | 0];
        W.put(P.crystal(c[0], c[1], (r() * 3) | 0, 0.65), x, z, { s: 0.8 + r() * 2, ry: r() * 6 });
      })(W);
      ring(16, 7, 10, (W, x, z, r) => W.put(P.mushroom(['#7ff0ff', '#c98cff'][(r() * 2) | 0]), x, z, { s: 1 + r() * 2 }))(W);
    },
  },
  kar: {
    from: 'doruk',
    build: W => {
      ring(30, 11, 21, (W, x, z, r) => W.put(T.cam((r() * 3) | 0, 1), x, z, { s: 1 + r() * 0.7 }))(W);
      ring(14, 7.5, 11, (W, x, z, r) =>
        W.put(r() < 0.5 ? P.iceSpike((r() * 3) | 0) : P.rock((r() * 6) | 0, '#a9b4d6', '#6f7ba6', '#ffffff'), x, z, { s: 0.5 + r() * 0.7, ry: r() * 6 }),
      )(W);
    },
  },
  sis: {
    from: 'kale',
    build: W => {
      W.put(P.castle(), 0, -26, {});
      ring(24, 11, 20, (W, x, z, r) => z > -14 && W.put(T.olu((r() * 4) | 0), x, z, { s: 1 + r() * 0.7 }))(W);
      for (const [x, z] of [
        [-8, -6],
        [8, -6],
        [-9.5, 1],
        [9.5, 1],
      ])
        W.put(P.brazier(1), x, z, { s: 1.2 });
      ring(12, 8, 11, (W, x, z, r) => W.put(P.crystal('#ff6fa8', '#7a2f8f', (r() * 3) | 0, 0.55), x, z, { s: 0.6 + r() * 0.8 }))(W);
    },
  },
};
// ---- yeni diyarlar, canlılar ve iç mekânlar ----
Object.assign(ZONES, YENI, MEKKE, YENI3);
Object.assign(ARENAS, YENI_AR, YENI3_AR);
yollar(ZONES);
kultur(ZONES);
camiler(ZONES);
for (const z in ZONES) {
  ZONES[z].wild = [...(VAHSI[z] || []), ...geceGrup(z)];
  ZONES[z].fish = BALIK[z]?.g || null;
}
odalar(ZONES);
/** açık hava bölgesi (iç mekândaysa dışındaki diyar) */
export const outer = z => ZONES[z]?.par || z;
export const DIYAR = Object.keys(ZONES).filter(z => !ZONES[z].indoor);
export const SEHIR = DIYAR.filter(z => !ZONES[z].yol);
export { suArena, YOL_IDS };
