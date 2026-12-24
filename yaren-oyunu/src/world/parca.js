// Uğraşların dünya parçaları: eyer, kayık, küreğin kendisi, otlar, ocak, ilan tahtası, hüner engelleri
import { Geo, rng } from './kit.js';
import { memo } from './props.js';
const G = () => new Geo(),
  S = Math.sin,
  C = Math.cos,
  PI = Math.PI;
/** eyer renkleri: [kilim, kenar, deri] */
export const EYER = [
  { n: 'Kiremit Kilim', c: ['#c8452f', '#f3c25a', '#7a4a2e'] },
  { n: 'Çini Mavisi', c: ['#2f86b8', '#fff4dc', '#6a4130'] },
  { n: 'Zeytin Yeşili', c: ['#6f9a45', '#f6e3a8', '#5e3c2a'] },
  { n: 'Gül Kurusu', c: ['#c9648a', '#ffe6ef', '#7a4a3a'] },
  { n: 'Gece Laciverti', c: ['#2f3f86', '#ffd76f', '#3e2a3a'] },
  { n: 'Sırma İşlemeli', c: ['#7a2f6a', '#ffcf4a', '#5a3222'] },
];
/** kökü sırtın üstünde duran eyer ve altındaki kilim */
export const eyer = (k = 0) =>
  memo('eyer' + k, () => {
    const g = G(),
      [a, b, d] = (EYER[k] || EYER[0]).c,
      N = 9;
    for (const [w, L, y, c] of [
      [1.0, 0.36, 0, b],
      [0.93, 0.31, 0.014, a],
    ])
      for (let i = 0; i < N; i++) {
        const t0 = (i / N - 0.5) * w,
          t1 = ((i + 1) / N - 0.5) * w,
          f = t => [S(t * 2.9) * 0.32, y - 0.02 - (1 - C(t * 2.9)) * 0.34];
        const [x0, y0] = f(t0),
          [x1, y1] = f(t1);
        g.face(
          [
            [x0, y0, L],
            [x1, y1, L],
            [x1, y1, -L],
            [x0, y0, -L],
          ],
          c,
        );
        g.face(
          [
            [x0, y0, -L],
            [x1, y1, -L],
            [x1, y1, L],
            [x0, y0, L],
          ],
          b,
        );
      }
    for (let i = 0; i < 5; i++) {
      const z = -0.24 + i * 0.12;
      for (const s of [-1, 1]) g.box(s * 0.3, -0.19, z, 0.025, 0.05, 0.05, i % 2 ? b : '#fff6e0', {});
    }
    g.blob(0, 0.02, 0, [0.17, 0.055, 0.24], d, { seg: 10, am: 0.2, gl: 0.4 });
    g.blob(0, 0.08, 0.2, [0.07, 0.08, 0.05], d, { seg: 8, am: 0.2, gl: 0.4 });
    g.blob(0, 0.08, -0.21, [0.15, 0.08, 0.05], d, { seg: 8, am: 0.2, gl: 0.4 });
    for (const s of [-1, 1]) {
      g.rod([s * 0.27, -0.05, 0.05], [s * 0.37, -0.33, 0.07], 0.014, 0.014, 4, d);
      g.box(s * 0.37, -0.37, 0.07, 0.09, 0.022, 0.05, '#d9a03f', { gl: 0.9 });
    }
    return g;
  });
