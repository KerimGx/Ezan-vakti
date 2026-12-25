// Gizli yerler: Batık Sarnıç, Dev Çınar Kovuğu, Ayna Mağarası. Her biri iki eş yarıdan oluşur; iki yolcu birlikte çözebilsin diye
import { noise, fbm, ss, lerp } from '../kit.js';
import { kur } from './esya.js';
import { sarnicKur, kovukKur, aynaKur } from './gizem.js';
const PI = Math.PI,
  hyp = Math.hypot;
export const GIZLI = {
  gz_sarnic: {
    name: 'Batık Sarnıç',
    sub: 'Suyun taşa masal anlattığı yer',
    size: 60,
    music: 'magara',
    amb: 'damla',
    arena: 'magara',
    gizli: 1,
    aydin: 1,
    dark: 1,
    lvA: [40, 60],
    spawn: { x: 0, z: 21, ry: PI },
    shrine: null,
    tower: null,
    pal: { g1: '#7f8f9a', g2: '#6f7f8c', g3: '#8f9fa6', path: '#c4b79c', sand: '#9aa89f', rock: '#6f6f7c', rock2: '#565668', cl0: 0.7, cl1: 0.92, gloss: 0.3 },
    flowers: ['#7ff0ff', '#c98cff', '#9dffcf'],
    grassH: 0,
    light: { sun: [0.2, 0.95, 0.2], c: '#bfe0ff', i: 1.2, sky: '#8fb8d0', gr: '#3f4a5a', hi: 1.3 },
    sky: { top: '#0c1420', mid: '#122030', low: '#1a2c3c', cloud: 0, stars: 0, sun: 0 },
    fog: { a: '#16303c', b: '#2f5a5f', near: 10, far: 52, y: 0, h: 0.2 },
    lamp: 10,
    water: { y: 0, a: '#5fe0cc', b: '#174f66', em: 0.1, foam: '#a8f4ea' },
    h: (x, z) => {
      const d = Math.max(Math.abs(x) - 22.5, Math.abs(z) - 24.4);
      return lerp(-0.3 + (noise(x * 0.4, z * 0.4) - 0.5) * 0.1, 11, ss(0, 1.6, d));
    },
    flats: [
      { x: 0, z: 21, w: 14, d: 5, h: 0.6, fall: 1 },
      { x: 0, z: -19, w: 16, d: 8, h: 0.7, fall: 1 },
      { x: 0, z: 1, r: 4.2, h: 0.5, fall: 1 },
      { x: -13, z: 10, r: 3, h: 0.45, fall: 1 },
      { x: 13, z: 10, r: 3, h: 0.45, fall: 1 },
      { x: -13, z: -8, r: 3, h: 0.45, fall: 1 },
      { x: 13, z: -8, r: 3, h: 0.45, fall: 1 },
    ],
    paths: [],
    exits: [{ x: 0, z: 24.4, r: 1.1, to: 'kale', at: 'gz', name: 'Sis Kalesi' }],
    entry: { a: { x: 0, z: 21.6, ry: PI } },
    build: kur('gz_sarnic', sarnicKur),
  },
  gz_kovuk: {
    name: 'Dev Çınar Kovuğu',
    sub: 'Ağacın içinde bir gökyüzü',
    size: 56,
    music: 'orman',
    amb: 'kus',
    arena: 'orman',
    gizli: 1,
    aydin: 1,
    dark: 1,
    lvA: [40, 60],
    spawn: { x: 0, z: 19, ry: PI },
    shrine: null,
    tower: null,
    pal: { g1: '#7f9f4f', g2: '#6a8a44', g3: '#a3b45a', path: '#c89a66', sand: '#b98a5a', rock: '#8f6242', rock2: '#6f4a34', cl0: 0.7, cl1: 0.9, band: 5 },
    flowers: ['#ffe9a0', '#7ff0ff', '#ffffff'],
    grassH: 0.7,
    light: { sun: [0.15, 0.96, 0.2], c: '#ffe2a4', i: 1.7, sky: '#d8c48c', gr: '#5a3f2f', hi: 1.3 },
    sky: { top: '#7fc4b0', mid: '#bfe6b0', low: '#f6f2c0', cloud: 0.2 },
    fog: { a: '#3f3422', b: '#8f7a3f', near: 12, far: 60, y: 0, h: 0.12 },
    lamp: 9,
    water: null,
    h: (x, z) => {
      const d = hyp(x, z) + (noise(x * 0.2 + 3, z * 0.2) - 0.5) * 2;
      return lerp(0.5 + fbm(x * 0.09, z * 0.09, 3) * 1.1, 12, ss(21.5, 23.4, d));
    },
    flats: [
      { x: 0, z: 0, r: 4.5, h: 1, fall: 3 },
      { x: 0, z: -15, r: 3.6, h: 2.4, fall: 3 },
      { x: 0, z: 20, r: 2.6, h: 0.9, fall: 2 },
    ],
    paths: [
      {
        pts: [
          [0, 25],
          [0, 14],
          [0, 2],
          [0, -14],
        ],
        w: 1.3,
        soft: 2,
      },
    ],
    exits: [{ x: 0, z: 22.6, r: 1.1, to: 'orman', at: 'gz', name: 'Fısıltı Ormanı' }],
    entry: { a: { x: 0, z: 19.2, ry: PI } },
    build: kur('gz_kovuk', kovukKur),
  },
  gz_ayna: {
    name: 'Ayna Mağarası',
    sub: 'Her taşın bir ikizi var',
    size: 60,
    music: 'magara',
    amb: 'damla',
    arena: 'magara',
    gizli: 1,
    aydin: 1,
    dark: 1,
    lvA: [40, 60],
    spawn: { x: 0, z: 21, ry: PI },
    shrine: null,
    tower: null,
    pal: { g1: '#8f9fc8', g2: '#7a8ab8', g3: '#a8b4d8', path: '#d0d8f0', sand: '#b0bce0', rock: '#5f6aa0', rock2: '#48508a', cl0: 0.68, cl1: 0.9, gloss: 0.6 },
    flowers: ['#7ff0ff', '#c98cff', '#ffffff'],
    grassH: 0,
    light: { sun: [0.05, 0.96, 0.2], c: '#e2ecff', i: 1.4, sky: '#a8b8f0', gr: '#4a4a86', hi: 1.35 },
    sky: { top: '#0b0e26', mid: '#141a3c', low: '#222a58', cloud: 0, stars: 0.6, sun: 0 },
    fog: { a: '#1f2858', b: '#5f6fc0', near: 12, far: 56, y: 0, h: 0.16 },
    lamp: 10,
    water: null,
    h: (x0, z) => {
      const x = Math.abs(x0),
        d = hyp(x / 1.02, z) + (noise(x * 0.16 + 2, z * 0.16) - 0.5) * 5;
      return lerp(0.6 + fbm(x * 0.08 + 4, z * 0.08, 3) * 1.2, 12, ss(22, 25, d));
    },
    flats: [
      { x: 0, z: 0, r: 5, h: 1, fall: 3 },
      { x: 0, z: -17, r: 4, h: 1.8, fall: 3 },
      { x: 0, z: 20, r: 3, h: 1, fall: 2 },
    ],
    paths: [
      {
        pts: [
          [0, 26],
          [0, 14],
          [0, 0],
          [0, -16],
        ],
        w: 1.3,
        soft: 2,
      },
    ],
    exits: [{ x: 0, z: 23.4, r: 1.1, to: 'magara', at: 'gz', name: 'Kristal Mağara' }],
    entry: { a: { x: 0, z: 19.8, ry: PI } },
    build: kur('gz_ayna', aynaKur),
  },
};
