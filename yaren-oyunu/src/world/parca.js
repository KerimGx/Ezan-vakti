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
/** sandal küreği: kökü ıskarmozda, palası dışarıda (x artı yönde uzanır) */
export const kurek = () =>
  memo('kurekm', () => {
    const g = G();
    g.rod([-0.42, 0.1, 0], [1.15, -0.3, 0], 0.026, 0.022, 6, '#c9965f');
    g.rod([-0.42, 0.1, 0], [-0.24, 0.054, 0], 0.036, 0.034, 6, '#7a4f38');
    g.blob(1.32, -0.345, 0, [0.26, 0.022, 0.085], '#e8c48f', { seg: 8, am: 0.2 });
    g.blob(1.45, -0.375, 0, [0.12, 0.024, 0.088], '#e8443a', { seg: 8, am: 0 });
    return g;
  });
/** ağzı mantarlı, içinde rulo mektup olan yüzen şişe */
export const sise = () =>
  memo('sisem', () => {
    const g = G();
    g.lathe(
      [
        [0.001, 0],
        [0.12, 0.01],
        [0.13, 0.05],
        [0.13, 0.3],
        [0.05, 0.42],
        [0.045, 0.54],
        [0.001, 0.55],
      ],
      10,
      '#8fe0c8',
      { gl: 1 },
    );
    g.cyl(0, 0.53, 0, 0.048, 0.04, 0.1, 7, '#b8814f');
    g.cyl(0, 0.06, 0, 0.06, 0.06, 0.27, 7, '#fff3d0', { em: 0.25 });
    g.cyl(0, 0.17, 0, 0.066, 0.066, 0.05, 7, '#e8443a');
    return g;
  });
/** sallanan yüzen sandık */
export const yuzenSandik = () =>
  memo('yuzsan', () => {
    const g = G();
    g.box(0, 0, 0, 0.72, 0.4, 0.5, '#a8703f');
    g.box(0, 0.4, 0, 0.76, 0.1, 0.54, '#c98f52', { taper: 0.9 });
    for (const x of [-0.24, 0.24]) g.box(x, -0.01, 0, 0.08, 0.53, 0.56, '#5f6b7a', { gl: 0.7 });
    g.box(0, 0.3, 0.26, 0.13, 0.15, 0.04, '#ffd15c', { gl: 1 });
    return g;
  });
/** gezinti kayığı: içi kuru, küpeşteli, burnu kıvrık (z artı yönde gider, su yüzü y = 0) */
export const sandal = (c = '#3f8fc0') =>
  memo('sandal' + c, () => {
    const g = G(),
      N = 12,
      sec = i => {
        const t = i / N,
          b = t > 0.42 ? (t - 0.42) / 0.58 : 0,
          k = 0.5 + 0.22 * S(Math.min(1, t / 0.42) * PI * 0.5);
        return [-1.55 + 3.3 * t, Math.max(0.03, k * (1 - b ** 2.6)), 0.47 + 0.34 * b ** 2.2 + 0.07 * (1 - Math.min(1, t / 0.3)), -0.24 + 0.3 * b ** 3];
      },
      yuz = (s, p, k, o) => g.face(s > 0 ? p : [...p].reverse(), k, o);
    for (let i = 0; i < N; i++) {
      const [z0, w0, y0, d0] = sec(i),
        [z1, w1, y1, d1] = sec(i + 1),
        kat = (s, a0, h0, a1, h1, k, o) =>
          yuz(
            s,
            [
              [s * w0 * a0[0], h0[0], z0],
              [s * w0 * a1[0], h1[0], z0],
              [s * w1 * a1[1], h1[1], z1],
              [s * w1 * a0[1], h0[1], z1],
            ],
            k,
            o,
          );
      for (const s of [-1, 1]) {
        kat(s, [0, 0], [d0, d1], [0.78, 0.78], [d0 * 0.3 + 0.05, d1 * 0.3 + 0.05], '#fff6e6');
        kat(s, [0.78, 0.78], [d0 * 0.3 + 0.05, d1 * 0.3 + 0.05], [0.95, 0.95], [y0 - 0.17, y1 - 0.17], c, { gl: 0.3 });
        kat(s, [0.95, 0.95], [y0 - 0.17, y1 - 0.17], [0.97, 0.97], [y0 - 0.12, y1 - 0.12], '#fff6e6');
        kat(s, [0.97, 0.97], [y0 - 0.12, y1 - 0.12], [1, 1], [y0, y1], c, { gl: 0.3 });
        // küpeşte
        const i0 = 1 - Math.min(0.9, 0.09 / w0),
          i1 = 1 - Math.min(0.9, 0.09 / w1);
        kat(s, [1.04, 1.04], [y0 - 0.02, y1 - 0.02], [1.04, 1.04], [y0 + 0.04, y1 + 0.04], '#a8703f');
        kat(s, [1.04, 1.04], [y0 + 0.04, y1 + 0.04], [i0, i1], [y0 + 0.04, y1 + 0.04], '#c98f52');
        // iç yüz
        kat(s, [i0, i1], [y0 + 0.04, y1 + 0.04], [i0 * 0.86, i1 * 0.86], [0.1, 0.12], '#b9824e', { ao: [1, 0.72, 0.72, 1] });
        kat(s, [i0 * 0.86, i1 * 0.86], [0.1, 0.12], [0, 0], [0.1, 0.12], i % 2 ? '#a8764a' : '#b38152', { ao: [0.72, 0.85, 0.85, 0.72] });
      }
    }
    // kıç aynası
    const [z, w, y, d] = sec(0);
    g.face(
      [
        [w, y + 0.04, z],
        [w * 0.78, d * 0.3 + 0.05, z],
        [0, d, z],
        [-w * 0.78, d * 0.3 + 0.05, z],
        [-w, y + 0.04, z],
      ],
      '#c98f52',
    );
    g.box(0, 0.1, z + 0.05, w * 1.75, y - 0.06, 0.09, '#a8703f');
    // burun
    g.rod([0, 0.02, 1.7], [0, 0.92, 1.84], 0.05, 0.045, 7, '#a8703f');
    g.blob(0, 0.96, 1.85, 0.075, '#f3c25a', { seg: 8, am: 0, gl: 0.8 });
    // oturaklar, ıskarmozlar, nazar gözü
    for (const [q, h] of [
      [0.02, 0.27],
      [-0.86, 0.27],
      [0.96, 0.33],
    ]) {
      const a = sec(((q + 1.55) / 3.3) * N);
      g.box(0, h, q, a[1] * (q > 0.5 ? 1.5 : 1.84), 0.055, 0.27, '#d9a066');
      g.box(0, 0.12, q, 0.09, h - 0.12, 0.09, '#a8703f');
    }
    for (const s of [-1, 1]) {
      g.rod([s * 0.7, 0.46, 0.12], [s * 0.7, 0.6, 0.12], 0.025, 0.02, 6, '#7a4a2e');
      const e = sec(9.75)[1] * 0.96;
      g.blob(s * e, 0.42, 1.13, [0.03, 0.08, 0.08], '#fff6e6', { seg: 8, am: 0 });
      g.blob(s * (e + 0.018), 0.42, 1.14, [0.025, 0.048, 0.048], '#2458d0', { seg: 8, am: 0 });
    }
    // kıçta halat halkası
    for (const [r, h] of [
      [0.17, 0.33],
      [0.13, 0.375],
    ])
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * 6.283,
          b = ((i + 1) / 10) * 6.283;
        g.rod([C(a) * r, h, -0.86 + S(a) * r * 0.8], [C(b) * r, h, -0.86 + S(b) * r * 0.8], 0.028, 0.028, 5, '#e8d2a0');
      }
    return g;
  });
