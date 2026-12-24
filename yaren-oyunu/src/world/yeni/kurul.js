// Yeni diyarların yapı yerleşimi: ev listeleri hem sahne kurulumunda hem kapı ve yer hesabında kullanılır
import * as P from '../props.js';
import { noise } from '../kit.js';
const PI = Math.PI,
  T = P.trees;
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
