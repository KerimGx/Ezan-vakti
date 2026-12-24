// Yeni diyarların yapı yerleşimi: ev listeleri hem sahne kurulumunda hem kapı ve yer hesabında kullanılır
import * as P from '../props.js';
import * as X from '../props2.js';
import * as Y from '../yore.js';
import { noise } from '../kit.js';
import { OYUK } from './sekil.js';
const PI = Math.PI,
  T = P.trees;
/** [x, z, ry, tür tohumu, renk no] */
export const EVLER = {
  ada: [
    [-20.5, -25.2, PI, 0],
    [-13.2, -25.2, PI, 1],
    [-6.4, -25.4, PI, 2],
    [6.6, -25.4, PI, 3],
    [-6.4, -19.4, PI / 2, 4],
    [6.8, -19.6, -PI / 2, 5],
    [-10.4, -13.6, PI / 2, 6],
    [-6, -3, PI, 7],
    [7, -3.4, PI, 8],
    [-17.4, -11.6, 0, 9],
    [-25, -11, 0, 10],
    [-16, -0.4, PI, 11],
    [10.8, 2.4, 0, 12],
    [-7.4, 5.6, PI / 2, 13],
    [-24.4, 7.6, -PI / 2, 14],
  ],
  yayla: [
    [-20.5, -8.6, 0.2, 0],
    [-30, -7.4, 0.1, 1],
    [-10.6, -16.4, 0.25, 2],
    [7.6, -20.6, -0.05, 3],
    [20, -20.4, 0.05, 4],
    [-14, 9, PI - 0.1, 5],
    [10.6, 27.4, PI + 0.35, 6],
  ],
};
const DEG = [
  [-15, 25.4],
  [-24.4, 24],
  [5.4, 24.6],
];
export const adaKur = W => {
  EVLER.ada.forEach(([x, z, ry, s]) =>
    W.put(Y.egeEv({ seed: s + 1, b: ['#2f7fc0', '#3f9fb8', '#2f5fa8'][s % 3], cc: ['#d8428f', '#b85ac8', '#e8646a'][s % 3] }), x, z, { ry, box: [4.7, 4.2] }),
  );
  for (const [x, z] of DEG) W.put(P.millBody(), x, z, { ry: PI, col: 2.3 });
  W.scatter(34, (x, z, r) => W.put(T.zeytin((r() * 3) | 0), x, z, { s: 0.9 + r() * 0.5, ry: r() * 6, col: 0.4 }), { r1: 46, pd: 2.4, minY: 1.6 });
  W.scatter(20, (x, z, r) => W.put(P.rock((r() * 6) | 0, '#d8c9b4', '#b3a394'), x, z, { s: 0.5 + r() * 0.8, ry: r() * 6, col: 0.55 }), { r1: 50, pd: 2, minY: 0.3 });
};
export const derinKur = () => {};
export const yaylaKur = W => {
  EVLER.yayla.forEach(([x, z, ry, s]) => W.put(Y.karadenizEv({ seed: s + 1 }), x, z, { ry, box: [6.2, 5] }));
  W.scatter(40, (x, z, r) => W.put(T.cam((r() * 3) | 0, z < -30 ? 1 : 0), x, z, { s: 1 + r() * 0.6, col: 0.4 }), { r1: 56, pd: 4, minY: 5 });
};
/** havada duran basamaklar: [x, z, y] noktaları arasında eğimli yürünür şerit */
export const basamakYol = (W, L, w = 2.1) => {
  for (let i = 0; i < L.length - 1; i++) {
    const [a, b, y] = L[i],
      [c, d, y1] = L[i + 1];
    for (let k = 0; k <= 3; k++) (W.rez = W.rez || []).push([a + ((c - a) * k) / 3, b + ((d - b) * k) / 3, 2]);
    const B = Math.hypot(c - a, d - b);
    W.decks.push({ x: a, z: b, L: B + 0.3, w, y, y1: y + ((y1 - y) * (B + 0.3)) / B, ry: Math.atan2(c - a, d - b) });
  }
};
export const ANKA = [
  [-32.4, -18, 7.9],
  [-38, -22.4, 11.6],
  [-39.4, -29, 15.4],
  [-33.4, -34.2, 20.05],
];
export const kafKur = W => {
  basamakYol(W, ANKA);
  W.scatter(30, (x, z, r) => W.put(P.crystal('#5fe0b0', '#1f8f78', (r() * 3) | 0, 0.3), x, z, { s: 0.8 + r() * 1.2, col: 0.5 }), { r1: 46, pd: 3 });
};
export { X, noise, OYUK };
