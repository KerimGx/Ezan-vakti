// Ev eşyaları: iç mekânları dolduran parçalar (z- arka duvar, +z ön)
import { Geo, rng, mixc, col, renkYuzey } from './kit.js';
import { memo, rug, win } from './props.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  G = () => Object.assign(new Geo(), { renk: RENK });
const W1 = '#a8703f',
  W2 = '#7a4f38',
  W3 = '#c9965f',
  KU = ['#c8392f', '#27608f', '#f0b03f', '#2f8f86', '#8f4f8f'],
  RENK = renkYuzey({ kumas: [...KU, '#fbe9c6', '#fff4e0', '#fff8ea', '#ffffff'] });
/** oda kabuğu: zemin, üç duvar, ön eşik. o: {w,d,h,wall,low,floor,trim,beam} */
export const shell = o =>
  memo('oda' + JSON.stringify(o), () => {
    const g = G(),
      { w, d, h = 3.2, wall = '#fbf0dc', low = '#b98a5f', trim = W2, floor = 'tahta', beam = 1, fc } = o,
      X = w / 2,
      Z = d / 2,
      r = rng(Math.round(w * 7 + d * 3));
    const F = {
      tahta: ['#c08d5c', '#b5814f', '#c99868'],
      koyu: ['#8a5f45', '#7d543c', '#94694c'],
      tas: ['#cfc3b2', '#c2b5a4', '#d9cfc0'],
      buz: ['#dff1fb', '#cfe7f6', '#eef9ff'],
      toprak: ['#d9b48a', '#cfa87d', '#e0be97'],
      mermer: ['#f4efe8', '#e3ebec', '#fbf8f2'],
      cini: ['#f7f3ea', '#3f8fb8', '#f7f3ea'],
      mor: ['#5f527f', '#55486f', '#6a5c8c'],
    }[fc || floor],
      zy = { tas: 'kaya', buz: 'kar', toprak: 'toprak', mermer: 'mermer', cini: 'duz', mor: 'kaya' }[floor],
      dy = wall === '#fbf0dc' || col(wall)[2] > 0.62 ? 'siva' : undefined;
    g.box(0, -0.5, 0, w + 0.5, 0.44, d + 0.5, mixc(F[0], '#2a1a2a', 0.5));
    if (floor === 'tahta' || floor === 'koyu') {
      const n = Math.round(w / 0.42);
      for (let i = 0; i < n; i++) {
        let z = -Z;
        while (z < Z - 0.01) {
          const L = Math.min(Z - z, 1.6 + r() * 1.8);
          g.box(-X + ((i + 0.5) * w) / n, -0.08, z + L / 2, w / n - 0.025, 0.08, L - 0.025, F[(r() * 3) | 0], { ao: 0.8 });
          z += L;
        }
      }
    } else {
      const q = floor === 'cini' ? 0.5 : 0.8,
        n = Math.round(w / q),
        m = Math.round(d / q);
      for (let i = 0; i < n; i++)
        for (let j = 0; j < m; j++)
          g.box(-X + ((i + 0.5) * w) / n, -0.08, -Z + ((j + 0.5) * d) / m, w / n - 0.03, 0.08, d / m - 0.03, floor === 'cini' ? F[(i + j) % 2] : F[(r() * 3) | 0], {
            ao: 0.8,
            m: zy,
            gl: floor === 'mermer' || floor === 'cini' || floor === 'buz' ? 0.5 : 0,
          });
    }
    const wl = (x, z, L, ry) => {
      const q = G();
      q.box(0, -0.1, -0.12, L, h + 0.1, 0.24, wall, { ao: 0.72, m: dy });
      q.box(0, -0.05, 0.02, L, 1.0, 0.06, low);
      q.box(0, 0.95, 0.04, L, 0.08, 0.1, trim);
      q.box(0, 0, 0.05, L, 0.16, 0.08, trim);
      q.box(0, h - 0.12, 0.03, L, 0.14, 0.12, trim);
      if (beam) for (let i = 0; i <= Math.round(L / 1.6); i++) q.box(-L / 2 + (i * L) / Math.round(L / 1.6), 1, 0.02, 0.12, h - 1.1, 0.06, trim);
      g.add(q, { x, z, ry });
    };
    wl(0, -Z, w, 0);
    wl(-X, 0, d, PI / 2);
    wl(X, 0, d, -PI / 2);
    for (const s of [-1, 1]) {
      g.box(s * (X / 2 + 0.45), -0.1, Z + 0.1, X - 0.9, 0.5, 0.24, wall, { m: dy });
      g.box(s * (X / 2 + 0.45), 0.4, Z + 0.1, X - 0.86, 0.08, 0.32, trim);
      g.box(s * 0.92, -0.1, Z + 0.1, 0.16, 0.95, 0.36, trim);
      g.blob(s * 0.92, 0.95, Z + 0.1, 0.13, '#f0c04a', { seg: 8, am: 0, gl: 1 });
    }
    g.box(0, -0.06, Z + 0.1, 1.7, 0.09, 0.5, trim);
    return g;
  });
/** yuvarlak oda (iglo, çadır, ağaç kovuğu, kule) */
export const round = o =>
  memo('yuv' + JSON.stringify(o), () => {
    const g = G(),
      { R, h = 3, wall = '#f3e4c8', wall2, floor = '#b98a5f', floor2, trim = W2, dome = 0, stripe = 0 } = o,
      N = 28,
      r = rng((R * 9) | 0),
      f2 = floor2 || mixc(floor, '#3a2430', 0.16);
    g.cyl(0, -0.55, 0, R + 0.3, R + 0.3, 0.47, N, mixc(floor, '#2a1a2a', 0.5));
    for (let j = 0; j < Math.ceil(R / 0.7); j++) {
      const r0 = j * 0.7,
        r1 = Math.min(R, r0 + 0.7),
        n = Math.max(6, Math.round(((r0 + r1) * PI) / 1.3));
      for (let k = 0; k < n; k++) {
        const a = ((k + (j % 2) * 0.5) / n) * 2 * PI,
          b = ((k + 1 + (j % 2) * 0.5) / n) * 2 * PI - 0.02 / (r1 + 0.1),
          m = 3;
        for (let e = 0; e < m; e++) {
          const p = a + ((b - a) * e) / m,
            q = a + ((b - a) * (e + 1)) / m;
          g.face(
            [
              [S(p) * r0, 0, C(p) * r0],
              [S(p) * (r1 - 0.02), 0, C(p) * (r1 - 0.02)],
              [S(q) * (r1 - 0.02), 0, C(q) * (r1 - 0.02)],
              [S(q) * r0, 0, C(q) * r0],
            ],
            mixc(floor, f2, ((k * 7 + j * 3) % 5) / 4),
          );
        }
      }
    }
    const op = 1.0;
    for (let i = 0; i < N; i++) {
      const a = op + ((2 * PI - 2 * op) * i) / N,
        b = op + ((2 * PI - 2 * op) * (i + 1)) / N,
        M = 5;
      for (let j = 0; j < M; j++) {
        const y0 = (h * j) / M,
          y1 = (h * (j + 1)) / M,
          k = y => (dome ? R * (1 - dome * Math.pow(y / h, 2.2)) : R),
          c = stripe ? (i % 2 ? wall : wall2 || wall) : j === 0 && wall2 ? wall2 : mixc(wall, '#ffffff', r() * 0.12);
        const A = k(y0),
          B = k(y1);
        g.face(
          [
            [S(b) * A, y0, C(b) * A],
            [S(a) * A, y0, C(a) * A],
            [S(a) * B, y1, C(a) * B],
            [S(b) * B, y1, C(b) * B],
          ],
          c,
          { ao: j ? 1 : [0.75, 0.75, 1, 1], m: stripe ? 'kumas' : undefined },
        );
      }
      g.face(
        [
          [S(a) * R, 0.16, C(a) * R],
          [S(b) * R, 0.16, C(b) * R],
          [S(b) * (R - 0.08), 0, C(b) * (R - 0.08)],
          [S(a) * (R - 0.08), 0, C(a) * (R - 0.08)],
        ].reverse(),
        trim,
      );
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const a = s * (0.2 + ((op - 0.2) * (i + 0.5)) / 6);
        g.box(S(a) * R, -0.1, C(a) * R, (R * (op - 0.2)) / 6 + 0.08, 0.42, 0.22, i % 2 ? wall : mixc(wall, trim, 0.15), { ry: a });
      }
    g.box(0, -0.06, R, 1.4, 0.09, 0.5, trim);
    return g;
  });
export const minder = (c = 0) =>
  memo('minder' + c, () => {
    const g = G();
    g.box(0, 0, 0, 0.62, 0.16, 0.62, KU[c % 5], { taper: 0.94 });
    g.box(0, 0.155, 0, 0.36, 0.015, 0.36, '#fbe9c6', { ry: 0.785 });
    g.box(0, 0.17, 0, 0.2, 0.012, 0.2, KU[(c + 2) % 5], { ry: 0.785 });
    return g;
  });
export const sedir = (L = 3, c = 0) =>
  memo('sedir' + L + c, () => {
    const g = G();
    g.box(0, 0, 0, L, 0.36, 0.85, W2, { top: W1 });
    for (let i = 0; i < Math.round(L / 0.5); i++) g.box(-L / 2 + 0.25 + (i * L) / Math.round(L / 0.5), 0.06, 0.43, 0.3, 0.22, 0.02, W3);
    g.box(0, 0.36, 0.02, L - 0.06, 0.16, 0.82, KU[c % 5]);
    for (let i = 0; i < Math.round(L / 0.4); i++)
      g.box(-L / 2 + 0.2 + (i * (L - 0.1)) / Math.round(L / 0.4), 0.4, 0.435, 0.16, 0.1, 0.012, i % 2 ? '#fbe9c6' : KU[(c + 2) % 5]);
    const n = Math.max(2, Math.round(L / 0.8));
    for (let i = 0; i < n; i++) {
      const q = G();
      q.box(0, 0, 0, 0.66, 0.5, 0.16, KU[(c + 1 + i) % 5], { taper: 0.9 });
      q.box(0, 0.15, 0.085, 0.22, 0.22, 0.02, '#fbe9c6', { ry: 0 });
      g.add(q, { x: -L / 2 + ((i + 0.5) * L) / n, y: 0.52, z: -0.28, rx: -0.16 });
    }
    return g;
  });
export const sofra = (k = 0) =>
  memo('sofra' + k, () => {
    const g = G();
    for (let i = 0; i < 6; i++) {
      const a = (i * PI) / 3;
      g.box(S(a) * 0.5, 0, C(a) * 0.5, 0.14, 0.34, 0.06, W2, { ry: a });
    }
    g.cyl(0, 0.32, 0, 0.92, 0.92, 0.06, 20, W1, { top: '#b9824f' });
    g.cyl(0, 0.38, 0, 0.7, 0.74, 0.025, 20, '#d9943f', { gl: 0.9, top: '#eab063' });
    if (k === 0) {
      g.lathe(
        [
          [0.09, 0.4],
          [0.15, 0.46],
          [0.16, 0.58],
          [0.08, 0.64],
          [0.05, 0.72],
          [0.001, 0.76],
        ],
        10,
        '#c0702a',
        { gl: 0.9 },
      );
      g.rod([0.14, 0.5, 0], [0.28, 0.62, 0], 0.035, 0.02, 6, '#c0702a', { gl: 0.9 });
      for (let i = 0; i < 4; i++) {
        const a = i * 1.57 + 0.5;
        g.cyl(S(a) * 0.45, 0.4, C(a) * 0.45, 0.09, 0.1, 0.015, 10, '#ffffff');
        g.lathe(
          [
            [0.03, 0.415],
            [0.045, 0.46],
            [0.032, 0.5],
            [0.05, 0.54],
          ],
          8,
          '#c8392f',
          { x: S(a) * 0.45, z: C(a) * 0.45, gl: 1 },
        );
      }
    } else if (k === 1) {
      g.lathe(
        [
          [0.001, 0.4],
          [0.2, 0.42],
          [0.26, 0.5],
          [0.24, 0.5],
          [0.001, 0.47],
        ],
        12,
        '#ffffff',
      );
      for (let i = 0; i < 9; i++)
        g.blob(S(i * 2.4) * 0.12, 0.52 + (i % 3) * 0.03, C(i * 2.4) * 0.12, 0.055, ['#e8443a', '#f6a13a', '#8fc24f'][i % 3], { seg: 7, rows: 5, am: 0 });
      for (const x of [-0.45, 0.45]) {
        g.lathe(
          [
            [0.09, 0.41],
            [0.17, 0.46],
            [0.13, 0.44],
            [0.001, 0.43],
          ],
          10,
          '#fbf3e2',
          { x },
        );
        g.lathe(
          [
            [0.13, 0.45],
            [0.001, 0.455],
          ],
          10,
          '#e8843a',
          { x },
        );
      }
    } else {
      g.box(-0.25, 0.4, 0.1, 0.4, 0.02, 0.3, '#fff6e0', { ry: 0.3 });
      g.box(0.2, 0.4, -0.1, 0.36, 0.02, 0.28, '#f3e2b8', { ry: -0.4 });
      g.box(0.1, 0.42, 0.25, 0.3, 0.08, 0.22, '#c8392f', { ry: 0.2, top: '#a82f28' });
      g.box(0.1, 0.43, 0.25, 0.27, 0.055, 0.225, '#fff6e0', { ry: 0.2 });
      g.lathe(
        [
          [0.06, 0.4],
          [0.07, 0.48],
          [0.04, 0.52],
        ],
        8,
        '#27406f',
        { x: -0.05, z: -0.35, gl: 0.8 },
      );
      g.rod([-0.05, 0.5, -0.35], [0.05, 0.85, -0.4], 0.012, 0.025, 4, '#ffffff');
    }
    return g;
  });
export const masa = (L = 1.6, k = 0) =>
  memo('masa' + L + k, () => {
    const g = G();
    for (const x of [-1, 1]) for (const z of [-1, 1]) g.box(x * (L / 2 - 0.1), 0, z * 0.32, 0.1, 0.74, 0.1, W2);
    g.box(0, 0.74, 0, L, 0.08, 0.85, W1, { top: '#bd8752', bottom: 1 });
    if (k === 1) {
      for (let i = 0; i < 3; i++) {
        const x = -L / 2 + 0.35 + (i * (L - 0.7)) / 2;
        g.cyl(x, 0.82, 0.1, 0.15, 0.17, 0.02, 12, '#ffffff');
        g.lathe(
          [
            [0.03, 0.84],
            [0.045, 0.9],
            [0.035, 0.95],
            [0.05, 0.98],
          ],
          8,
          '#c8392f',
          { x: x + 0.2, z: 0.2, gl: 1 },
        );
      }
      g.lathe(
        [
          [0.1, 0.82],
          [0.14, 0.95],
          [0.05, 1.1],
          [0.07, 1.14],
        ],
        10,
        '#3f8fb8',
        { z: -0.15, gl: 0.6 },
      );
      for (let i = 0; i < 5; i++)
        g.blob(S(i * 1.3) * 0.08, 1.22 + (i % 2) * 0.06, -0.15 + C(i * 1.3) * 0.08, 0.055, ['#e8443a', '#ffd54a', '#ffffff'][i % 3], { seg: 6, rows: 4, am: 0 });
    }
    if (k === 2) {
      g.box(-0.3, 0.82, 0, 0.62, 0.02, 0.46, '#f3e2b8', { ry: 0.1 });
      for (let i = 0; i < 4; i++) g.box(-0.45 + i * 0.1, 0.84, -0.05 + (i % 2) * 0.1, 0.06, 0.01, 0.04, ['#c8392f', '#27608f'][i % 2], { ry: i });
      g.box(0.42, 0.82, -0.12, 0.3, 0.16, 0.22, KU[1], { ry: 0.3 });
      g.box(0.44, 0.98, -0.1, 0.26, 0.07, 0.2, KU[0], { ry: -0.1 });
      g.cyl(0.4, 0.82, 0.24, 0.05, 0.05, 0.16, 8, '#fff6e0');
      g.lathe(
        [
          [0.02, 0.98, '#ff9a3a'],
          [0.03, 1.03, '#ffd15c'],
          [0.001, 1.12, '#fff2b0'],
        ],
        6,
        '#ffd15c',
        { x: 0.4, z: 0.24, em: 1 },
      );
    }
    if (k === 3) {
      for (let i = 0; i < 6; i++)
        g.blob(-L / 2 + 0.25 + (i * (L - 0.5)) / 5, 0.9, 0.05 + (i % 2) * 0.15 - 0.1, [0.16, 0.09, 0.1], '#d99a4f', { c2: '#a8642f', seg: 8, am: 0.06 });
      g.box(0, 0.82, -0.22, L - 0.3, 0.04, 0.2, '#f3e2c0');
    }
    return g;
  });
export const tabure = (c = W1) =>
  memo('tabure' + c, () => {
    const g = G();
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57 + 0.78;
      g.rod([S(a) * 0.24, 0, C(a) * 0.24], [S(a) * 0.16, 0.42, C(a) * 0.16], 0.035, 0.035, 5, W2);
    }
    g.cyl(0, 0.42, 0, 0.25, 0.25, 0.07, 12, c);
    return g;
  });
export const sandalye = (c = '#58a4c8') =>
  memo('sand' + c, () => {
    const g = G();
    for (const x of [-1, 1]) for (const z of [-1, 1]) g.rod([x * 0.2, 0, z * 0.2], [x * 0.19, z < 0 ? 1.0 : 0.44, z * 0.19], 0.03, 0.028, 5, c);
    g.box(0, 0.43, 0, 0.46, 0.05, 0.46, '#e6c98a');
    for (const y of [0.62, 0.84]) g.box(0, y, -0.19, 0.4, 0.1, 0.04, c);
    return g;
  });
export const yatak = (c = 0) =>
  memo('yatak' + c, () => {
    const g = G();
    g.box(0, 0, 0, 1.25, 0.34, 2.1, W2);
    g.box(0, 0.34, 0, 1.18, 0.16, 2.04, '#fff8ea');
    g.box(0, 0.44, 0.28, 1.26, 0.12, 1.5, KU[c % 5]);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 4; j++) g.box(-0.4 + i * 0.4, 0.555, -0.3 + j * 0.38, 0.2, 0.015, 0.2, (i + j) % 2 ? '#fbe9c6' : KU[(c + 2) % 5], { ry: 0.785 });
    g.box(0, 0.5, -0.78, 0.86, 0.16, 0.4, '#ffffff', { taper: 0.9 });
    g.box(0, 0, -1.08, 1.35, 1.15, 0.1, W1);
    g.box(0, 1.15, -1.08, 1.45, 0.1, 0.16, W2);
    g.box(0, 0.5, -1.02, 0.5, 0.35, 0.02, KU[(c + 1) % 5]);
    g.box(0, 0, 1.06, 1.35, 0.58, 0.08, W1);
    return g;
  });
export const ocak = (c = '#e9dcc6') =>
  memo('ocak' + c, () => {
    const g = G();
    g.box(0, 0, 0.3, 2.3, 0.16, 1.2, '#a3968c');
    for (const s of [-1, 1]) g.box(s * 0.85, 0.1, 0, 0.5, 1.35, 0.7, c);
    g.box(0, 0.1, -0.28, 1.3, 1.3, 0.14, '#4a3630');
    g.box(0, 1.45, 0.04, 2.4, 0.16, 0.86, W2, { bottom: 1 });
    g.box(0, 1.61, -0.06, 1.7, 1.5, 0.5, c, { taper: 0.72 });
    for (let i = 0; i <= 8; i++) {
      const a = -PI / 2 + (i / 8) * PI;
      g.box(S(a) * 0.62, 0.78 + C(a) * 0.55, 0.33, 0.17, 0.17, 0.06, i % 2 ? '#d9654a' : '#fbf3e2');
    }
    for (const [x, a] of [
      [-0.2, 0.3],
      [0.15, -0.4],
      [0, 1.4],
    ])
      g.rod([x - 0.3 * C(a), 0.24, 0.02 - 0.2 * S(a)], [x + 0.3 * C(a), 0.3, 0.02 + 0.2 * S(a)], 0.07, 0.06, 6, '#6b4630');
    g.blob(0, 0.22, 0.02, [0.42, 0.09, 0.24], '#ff7a2a', { em: 0.8, seg: 9, am: 0.3 });
    for (const [x, y, k] of [
      [-0.7, 1.61, 0],
      [0.05, 1.61, 1],
      [0.75, 1.61, 0],
    ])
      k
        ? g.box(x, y, 0.2, 0.34, 0.34, 0.05, '#fff6e0')
        : g.lathe(
            [
              [0.09, 0],
              [0.13, 0.1],
              [0.05, 0.24],
              [0.08, 0.28],
            ],
            9,
            x < 0 ? '#3f8fb8' : '#c0702a',
            { x, y, z: 0.2, gl: 0.8 },
          );
    return g;
  });
export const soba = () =>
  memo('soba', () => {
    const g = G();
    g.box(0, -0.01, 0, 1.0, 0.03, 0.9, '#8f8a86');
    for (let i = 0; i < 4; i++)
      g.rod([S(i * 1.57 + 0.8) * 0.3, 0, C(i * 1.57 + 0.8) * 0.3], [S(i * 1.57 + 0.8) * 0.24, 0.2, C(i * 1.57 + 0.8) * 0.24], 0.04, 0.05, 5, '#3a3436');
    g.lathe(
      [
        [0.3, 0.2],
        [0.36, 0.28],
        [0.34, 0.95],
        [0.38, 1.0],
        [0.36, 1.04],
        [0.001, 1.05],
      ],
      14,
      '#4a4246',
      { gl: 0.5 },
    );
    g.box(0, 0.4, 0.33, 0.3, 0.26, 0.05, '#2a2426');
    g.box(0, 0.43, 0.355, 0.22, 0.18, 0.02, '#ff9a3a', { em: 1 });
    g.rod([0, 1.0, -0.1], [0, 2.6, -0.1], 0.09, 0.09, 9, '#5a5256');
    g.rod([0, 2.6, -0.1], [0, 2.7, -0.75], 0.09, 0.09, 9, '#5a5256');
    g.lathe(
      [
        [0.1, 1.05],
        [0.15, 1.1],
        [0.15, 1.2],
        [0.08, 1.27],
        [0.02, 1.32],
      ],
      10,
      '#d9943f',
      { x: 0.12, z: 0.1, gl: 1 },
    );
    return g;
  });
export const raf = (L = 1.8, k = 0) =>
  memo('raf' + L + k, () => {
    const g = G(),
      r = rng(k * 7 + L * 3);
    for (const s of [-1, 1]) g.box((s * L) / 2, 0, 0, 0.08, 2.15, 0.36, W2);
    g.box(0, 0, -0.16, L, 2.15, 0.04, '#8a5f42');
    for (let j = 0; j < 4; j++) {
      const y = 0.08 + j * 0.54;
      g.box(0, y, 0, L, 0.06, 0.36, W1);
      let x = -L / 2 + 0.12;
      if (j === 3) continue;
      while (x < L / 2 - 0.16) {
        if (k === 0) {
          const w = 0.06 + r() * 0.06,
            h = 0.26 + r() * 0.16;
          g.box(x + w / 2, y + 0.06, 0.02, w, h, 0.22, [...KU, '#6b4a8f', '#d98a3f', '#4a7f4a'][(r() * 8) | 0]);
          x += w + 0.008;
          if (r() < 0.1) x += 0.16;
        } else if (k === 1) {
          const w = 0.24 + r() * 0.08;
          g.lathe(
            [
              [0.06, 0],
              [w * 0.42, 0.1],
              [w * 0.38, 0.22],
              [0.04, 0.3],
              [0.06, 0.34],
            ],
            9,
            ['#d9824a', '#3f8fb8', '#f3ead8', '#c0702a'][(r() * 4) | 0],
            { x: x + w / 2, y: y + 0.06, z: 0.02, gl: 0.6 },
          );
          x += w + 0.05;
        } else {
          const w = 0.22,
            c = ['#e8443a', '#8fc24f', '#f6a13a', '#c98cff', '#ffd76a'][(r() * 5) | 0];
          g.cyl(x + w / 2, y + 0.06, 0.02, 0.09, 0.09, 0.22, 9, mixc(c, '#ffffff', 0.25), { gl: 0.9, top: '#d9b45f' });
          g.cyl(x + w / 2, y + 0.28, 0.02, 0.095, 0.095, 0.04, 9, '#b8703f');
          x += w + 0.04;
        }
      }
    }
    return g;
  });
export const dolap = (c = '#5f9a8f') =>
  memo('dolap' + c, () => {
    const g = G();
    g.box(0, 0, 0, 1.3, 2.0, 0.5, W2);
    for (const s of [-1, 1]) {
      g.box(s * 0.31, 0.12, 0.26, 0.56, 1.72, 0.04, c);
      g.box(s * 0.31, 0.3, 0.285, 0.36, 0.6, 0.02, mixc(c, '#ffffff', 0.3));
      g.box(s * 0.31, 1.05, 0.285, 0.36, 0.6, 0.02, mixc(c, '#ffffff', 0.3));
      g.blob(s * 0.08, 0.98, 0.3, 0.035, '#f0c04a', { seg: 6 });
    }
    g.box(0, 2.0, 0, 1.44, 0.1, 0.6, W1);
    return g;
  });
export const tezgah = (L = 2.6, c = '#3f8f9a') =>
  memo('tezgah' + L + c, () => {
    const g = G();
    g.box(0, 0, 0, L, 0.92, 0.62, W2);
    for (let i = 0; i < Math.round(L / 0.5); i++)
      g.box(-L / 2 + 0.25 + (i * (L - 0.5)) / Math.max(1, Math.round(L / 0.5) - 1), 0.12, 0.32, 0.36, 0.66, 0.03, i % 2 ? c : mixc(c, '#ffffff', 0.35));
    g.box(0, 0.92, 0, L + 0.16, 0.08, 0.8, W1, { top: '#c9965f' });
    g.box(-L / 2 + 0.4, 1.0, 0, 0.34, 0.2, 0.26, '#d9a03f', { gl: 0.8 });
    for (let i = 0; i < 3; i++) g.cyl(L / 2 - 0.3 - i * 0.28, 1.0, 0.05, 0.1, 0.1, 0.22, 10, ['#e8443a', '#ffd76a', '#8fc24f'][i], { gl: 0.9, top: W1 });
    return g;
  });
export const kilimDuvar = (c = 0) =>
  memo('kduvar' + c, () => {
    const g = G();
    g.add(rug([KU[0], KU[1], KU[3], KU[4]][c % 4]), { rx: PI / 2, y: 1.05, z: 0.03, s: 0.9 });
    g.rod([-0.78, 1.98, 0.05], [0.78, 1.98, 0.05], 0.035, 0.035, 6, W2);
    return g;
  });
export const tablo = (k = 0) =>
  memo('tablo' + k, () => {
    const g = G();
    g.box(0, 0, 0, 1.0, 0.74, 0.06, '#d9a03f', { gl: 0.6 });
    const P = [
      ['#8fd0ea', '#7cc25a', '#e2574c'],
      ['#ffc99a', '#3f8fc0', '#fff4dc'],
      ['#3a3f7f', '#6a5fb0', '#ffe07a'],
      ['#cfeaf4', '#e9f2fa', '#5f9fd8'],
    ][k % 4];
    g.box(0, 0.07, 0.035, 0.86, 0.6, 0.02, P[0]);
    g.box(0, 0.07, 0.05, 0.86, 0.24, 0.02, P[1]);
    if (k % 4 === 1) {
      g.box(-0.1, 0.3, 0.062, 0.24, 0.06, 0.01, '#c8392f');
      g.face(
        [
          [-0.1, 0.36, 0.066],
          [0.08, 0.38, 0.066],
          [-0.1, 0.58, 0.066],
        ],
        P[2],
      );
    } else g.cyl(0.22, 0.46, 0.06, 0.09, 0.09, 0.01, 12, P[2]);
    if (k % 4 === 0) for (let i = 0; i < 4; i++) g.blob(-0.32 + i * 0.2, 0.2, 0.06, 0.04, P[2], { seg: 6, rows: 4 });
    return g;
  });
export const cini = (n = 5) =>
  memo('cini' + n, () => {
    const g = G();
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * 0.52,
        c = ['#2f6fa8', '#c8392f', '#2f8f86'][i % 3];
      for (const [r, z, q] of [
        [0.22, 0, '#ffffff'],
        [0.17, 0.015, c],
        [0.12, 0.03, '#ffffff'],
        [0.06, 0.045, c],
      ])
        g.lathe(
          [
            [r, z],
            [0.001, z + 0.02],
          ],
          14,
          q,
          { x, y: 0, gl: 0.8 },
        );
    }
    const q = G();
    q.add(g, { rx: PI / 2 });
    return q;
  });
export const saksi = (k = 0) =>
  memo('saksi' + k, () => {
    const g = G(),
      r = rng(k + 4);
    g.lathe(
      [
        [0.14, 0],
        [0.2, 0.28],
        [0.23, 0.3],
        [0.23, 0.36],
        [0.17, 0.34],
      ],
      12,
      k % 2 ? '#3f8fb8' : '#c9734a',
      { gl: k % 2 ? 0.7 : 0 },
    );
    g.cyl(0, 0.3, 0, 0.18, 0.18, 0.02, 10, '#5a3a2a');
    if (k < 2)
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          q = 0.1 + r() * 0.12;
        g.blob(S(a) * q, 0.5 + r() * 0.3, C(a) * q, 0.13, '#7cc25a', { c2: '#3f8a4a', seg: 7, am: 0.15, seed: i });
      }
    else if (k === 2)
      for (let i = 0; i < 8; i++) {
        const a = i * 0.8,
          L = 0.7 + r() * 0.3;
        g.rod([0, 0.32, 0], [S(a) * 0.32, 0.32 + L, C(a) * 0.32], 0.035, 0.01, 4, i % 2 ? '#5fa64f' : '#7fbf5a');
      }
    if (k < 2)
      for (let i = 0; i < 6; i++) {
        const a = i * 1.1;
        g.blob(S(a) * 0.22, 0.6 + r() * 0.25, C(a) * 0.22, 0.05, ['#ff5a6a', '#ffd54a'][k], { seg: 6, rows: 4, am: 0 });
      }
    return g;
  });
export const fici = (c = 0) =>
  memo('fici' + c, () => {
    const g = G();
    g.lathe(
      [
        [0.28, 0],
        [0.36, 0.4],
        [0.28, 0.8],
        [0.001, 0.8],
      ],
      12,
      '#b07a48',
      { flat: 1, cf: (j, k) => (j === 2 ? '#c9965f' : k % 2 ? '#b07a48' : '#a06c3e') },
    );
    for (const y of [0.12, 0.66])
      g.lathe(
        [
          [0.315 + (y > 0.3 ? 0 : 0), y],
          [0.325, y + 0.06],
        ],
        12,
        '#6b6266',
        { gl: 0.5 },
      );
    if (c)
      for (let i = 0; i < 8; i++)
        g.blob(S(i * 2.4) * 0.15, 0.84 + (i % 3) * 0.03, C(i * 2.4) * 0.15, [0.12, 0.05, 0.06], ['#8fb4d6', '#a9c4de', '#7f9fc4'][i % 3], {
          seg: 7,
          rows: 5,
          am: 0,
          gl: 0.8,
        });
    return g;
  });
export const kasa = (k = 0) =>
  memo('kasa' + k, () => {
    const g = G();
    g.box(0, 0, 0, 0.74, 0.06, 0.74, W2);
    for (const s of [-1, 1])
      for (let j = 0; j < 3; j++) {
        g.box(0, 0.06 + j * 0.19, s * 0.35, 0.74, 0.15, 0.04, j % 2 ? W1 : W3);
        g.box(s * 0.35, 0.06 + j * 0.19, 0, 0.04, 0.15, 0.66, j % 2 ? W3 : W1);
      }
    for (const x of [-1, 1]) for (const z of [-1, 1]) g.box(x * 0.35, 0, z * 0.35, 0.08, 0.64, 0.08, W2);
    if (k) {
      const r = rng(k);
      for (let i = 0; i < 12; i++)
        g.blob(
          (r() - 0.5) * 0.5,
          0.55 + r() * 0.08,
          (r() - 0.5) * 0.5,
          0.1,
          [
            ['#f6a13a', '#e8843a'],
            ['#e8443a', '#c8392f'],
            ['#8fc24f', '#d9e08a'],
            ['#e9c878', '#d9a05a'],
          ][k - 1][i % 2],
          { seg: 7, rows: 5, am: 0.05 },
        );
    } else g.box(0, 0.6, 0, 0.7, 0.05, 0.7, W3);
    return g;
  });
export const cuval = () =>
  memo('cuval', () => {
    const g = G();
    g.lathe(
      [
        [0.24, 0],
        [0.34, 0.15],
        [0.3, 0.5],
        [0.16, 0.66],
        [0.2, 0.78],
      ],
      11,
      '#e3cfa4',
      { wob: q => 1 + 0.06 * S(q * 5) },
    );
    g.cyl(0, 0.62, 0, 0.16, 0.15, 0.1, 10, '#f6efe0');
    g.lathe(
      [
        [0.17, 0.62],
        [0.17, 0.67],
      ],
      10,
      '#b8323a',
    );
    return g;
  });
export const lamba = (c = '#ffd98a') =>
  memo('tavanl' + c, () => {
    const g = G();
    g.rod([0, 0, 0], [0, 1.1, 0], 0.015, 0.015, 4, '#5a4a52');
    g.lathe(
      [
        [0.06, 0.02, '#d9973f'],
        [0.2, -0.14, '#d9973f'],
        [0.24, -0.3, '#d9973f'],
      ],
      12,
      '#d9973f',
      { gl: 0.9 },
    );
    g.lathe(
      [
        [0.001, -0.52],
        [0.13, -0.46],
        [0.19, -0.34],
        [0.18, -0.26],
      ],
      12,
      c,
      { em: 1 },
    );
    return g;
  });
export const avize = () =>
  memo('avize', () => {
    const g = G();
    g.rod([0, 0, 0], [0, 1, 0], 0.02, 0.02, 4, '#8a6a3a');
    g.lathe(
      [
        [0.7, 0],
        [0.74, 0.05],
        [0.66, 0.06],
        [0.66, 0],
      ],
      20,
      '#d9a03f',
      { gl: 1 },
    );
    g.lathe(
      [
        [0.36, -0.18],
        [0.4, -0.13],
        [0.34, -0.12],
      ],
      16,
      '#d9a03f',
      { gl: 1 },
    );
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      g.rod([0, 0.5, 0], [S(a) * 0.7, 0.03, C(a) * 0.7], 0.012, 0.012, 4, '#d9a03f');
      g.lathe(
        [
          [0.001, -0.2],
          [0.075, -0.14],
          [0.08, 0],
        ],
        8,
        ['#ffd98a', '#ffb0a0', '#a8e0ff', '#c8f0a8'][i % 4],
        { x: S(a) * 0.7, z: C(a) * 0.7, em: 0.95 },
      );
    }
    return g;
  });
export const dokuma = () =>
  memo('dokuma', () => {
    const g = G();
    for (const s of [-1, 1]) {
      g.box(s * 0.85, 0, 0, 0.12, 1.9, 0.12, W2);
      g.box(s * 0.85, 0, 0.15, 0.1, 0.08, 0.7, W2);
    }
    for (const y of [0.25, 1.8]) g.rod([-0.95, y, 0], [0.95, y, 0], 0.07, 0.07, 8, W1);
    for (let i = 0; i < 26; i++) g.box(-0.7 + i * 0.056, 0.25, 0, 0.012, 1.55, 0.012, '#fbf3e2');
    const q = [KU[0], KU[1], '#fbe9c6', KU[2], KU[3]];
    for (let j = 0; j < 7; j++)
      for (let i = 0; i < 12; i++) {
        const a = Math.abs(i - 5.5),
          b = Math.abs((j % 7) - 3);
        g.box(-0.7 + (i + 0.5) * 0.118, 0.32 + j * 0.1, 0.015, 0.115, 0.097, 0.03, q[a + b < 2.4 ? 3 : a + b < 3.6 ? 2 : a + b < 5 ? 1 : 0], { ao: 1 });
      }
    g.box(0, 0, 0.62, 1.3, 0.34, 0.3, W1);
    return g;
  });
export const cark = () =>
  memo('cark', () => {
    const g = G();
    g.cyl(0, 0, 0, 0.34, 0.34, 0.08, 14, '#8a7a6a');
    g.rod([0, 0.05, 0], [0, 0.62, 0], 0.05, 0.05, 6, '#6b5a4a');
    g.cyl(0, 0.62, 0, 0.3, 0.3, 0.05, 16, '#a89a8c');
    g.lathe(
      [
        [0.1, 0.67],
        [0.2, 0.8],
        [0.18, 0.98],
        [0.08, 1.08],
        [0.12, 1.16],
      ],
      14,
      '#c9734a',
      { gl: 0.3 },
    );
    g.box(0, 0, 0.75, 0.7, 0.4, 0.3, W1);
    return g;
  });
export const kup = (h = 0.9, c = '#c9734a') =>
  memo('kup' + h + c, () => {
    const g = G();
    g.lathe(
      [
        [0.1 * h, 0],
        [0.34 * h, 0.4 * h],
        [0.32 * h, 0.7 * h],
        [0.13 * h, 0.92 * h],
        [0.18 * h, h],
        [0.1 * h, 0.97 * h],
      ],
      14,
      c,
    );
    g.lathe(
      [
        [0.338 * h, 0.46 * h],
        [0.338 * h, 0.54 * h],
      ],
      14,
      '#fbe9c6',
    );
    for (const s of [-1, 1]) {
      g.rod([s * 0.15 * h, 0.92 * h, 0], [s * 0.34 * h, 0.82 * h, 0], 0.03 * h, 0.03 * h, 5, c);
      g.rod([s * 0.34 * h, 0.82 * h, 0], [s * 0.32 * h, 0.66 * h, 0], 0.03 * h, 0.03 * h, 5, c);
    }
    return g;
  });
export const firin = () =>
  memo('firin', () => {
    const g = G();
    g.box(0, 0, 0, 2.4, 0.9, 1.5, '#c98f6a', { top: '#b87f5c' });
    for (let i = 0; i < 18; i++) g.box(-1.0 + (i % 6) * 0.4, 0.08 + ((i / 6) | 0) * 0.27, 0.76, 0.36, 0.22, 0.04, ['#d9a07a', '#b87a58', '#c98f6a'][i % 3]);
    g.blob(0, 0.85, -0.05, [1.15, 1.0, 0.72], '#e9d4b4', { c2: '#c9a884', seg: 16, am: 0.02, cut: 0 });
    g.box(0, 0.95, 0.62, 0.9, 0.62, 0.16, '#a8644a');
    g.box(0, 0.98, 0.68, 0.68, 0.48, 0.12, '#ff9a3a', { em: 0.9 });
    g.cyl(0.5, 1.6, -0.2, 0.16, 0.15, 1.6, 9, '#a8644a');
    g.rod([1.35, 0.1, 0.5], [1.35, 1.9, 0.3], 0.03, 0.03, 5, W1);
    g.box(1.35, 1.9, 0.3, 0.3, 0.4, 0.04, W3);
    return g;
  });
export const simitler = () =>
  memo('simitt', () => {
    const g = G();
    g.box(0, 0, 0, 1.3, 0.8, 0.7, W2);
    g.box(0, 0.8, 0, 1.4, 0.06, 0.8, W3);
    for (let i = 0; i < 9; i++) {
      const x = -0.45 + (i % 3) * 0.45,
        z = -0.22 + ((i / 3) | 0) * 0.22;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * 6.283;
        g.blob(x + S(a) * 0.13, 0.91 + (i % 2) * 0.02, z + C(a) * 0.08, 0.05, '#c9803a', { c2: '#a8602a', seg: 6, rows: 4, am: 0 });
      }
    }
    return g;
  });
export const tank = (w = 3, h = 1.7, d = 1.4, c = '#6fd8ea') =>
  memo('tank' + w + h + d, () => {
    const g = G();
    g.box(0, 0, 0, w + 0.2, 0.45, d + 0.2, '#3f5f7f', { top: '#e6d5a6' });
    for (const x of [-1, 1]) for (const z of [-1, 1]) g.box((x * w) / 2, 0.4, (z * d) / 2, 0.1, h + 0.1, 0.1, '#d9a03f', { gl: 0.8 });
    for (const z of [-1, 1]) g.box(0, 0.4 + h, (z * d) / 2, w + 0.16, 0.1, 0.12, '#d9a03f', { gl: 0.8, bottom: 1 });
    for (const x of [-1, 1]) g.box((x * w) / 2, 0.4 + h, 0, 0.12, 0.1, d + 0.16, '#d9a03f', { gl: 0.8, bottom: 1 });
    const r = rng((w * 10) | 0);
    for (let i = 0; i < 7; i++)
      g.blob((r() - 0.5) * w * 0.8, 0.5, (r() - 0.5) * d * 0.7, 0.08 + r() * 0.1, ['#b3a8a0', '#d98a6a', '#8f9fb0'][i % 3], { seg: 7, am: 0.2 });
    for (let i = 0; i < 6; i++) {
      const x = (r() - 0.5) * w * 0.8,
        z = -(r() * 0.4) * d;
      g.rod([x, 0.45, z], [x + (r() - 0.5) * 0.3, 0.45 + h * (0.4 + r() * 0.4), z], 0.04, 0.012, 4, ['#4faf6a', '#e2708a', '#7fbf4f'][i % 3], { sway: 0.3 });
    }
    return g;
  });
export const oltalar = () =>
  memo('oltalar', () => {
    const g = G();
    g.box(0, 0.5, 0, 1.8, 0.08, 0.1, W2);
    g.box(0, 1.7, 0, 1.8, 0.08, 0.1, W2);
    for (let i = 0; i < 5; i++) {
      const x = -0.7 + i * 0.35,
        c = ['#c8392f', '#27608f', '#d9a03f', '#2f8f86', '#8f4f8f'][i];
      g.rod([x, 0.3, 0.08], [x + 0.05, 2.2, 0.08], 0.03, 0.01, 5, c);
      g.cyl(x, 0.55, 0.13, 0.05, 0.05, 0.06, 8, '#4a4246');
      g.blob(x + 0.06, 1.4, 0.12, 0.05, i % 2 ? '#ffffff' : '#e8443a', { seg: 7, rows: 5, am: 0 });
    }
    return g;
  });
export const cekic = () =>
  memo('istezgah', () => {
    const g = G();
    g.box(0, 0, 0, 2.2, 0.1, 0.7, W2);
    for (const x of [-0.95, 0.95]) g.box(x, 0, 0, 0.14, 0.8, 0.6, W2);
    g.box(0, 0.8, 0, 2.3, 0.12, 0.8, W1, { top: '#c9a06a' });
    g.box(-0.7, 0.92, 0.05, 0.26, 0.16, 0.2, '#6b6a72', { gl: 0.7 });
    g.rod([0.1, 0.95, 0.1], [0.55, 0.97, -0.05], 0.03, 0.03, 5, W3);
    g.box(0.6, 0.93, -0.07, 0.12, 0.1, 0.2, '#6b6a72', { gl: 0.7, ry: 0.3 });
    g.box(0.1, 0.92, -0.2, 0.7, 0.05, 0.2, W3);
    for (let i = 0; i < 8; i++) g.blob(-0.2 + S(i * 2) * 0.3, 0.93, C(i * 3) * 0.25, [0.05, 0.015, 0.03], '#e6c98a', { seg: 5, rows: 3 });
    return g;
  });
export const merdiven = (n = 7, w = 1) =>
  memo('merd' + n + w, () => {
    const g = G();
    for (let i = 0; i < n; i++) g.box(0, 0, -i * 0.3, w, 0.24 * (i + 1), 0.3, i % 2 ? '#c9b9a4' : '#b9a995', { ao: 0.8 });
    return g;
  });
export const mercek = () =>
  memo('mercek', () => {
    const g = G();
    g.cyl(0, 0, 0, 0.7, 0.62, 0.5, 16, '#a3764a');
    g.cyl(0, 0.5, 0, 0.5, 0.5, 0.1, 16, '#d9a03f', { gl: 1 });
    for (let i = 0; i < 7; i++) {
      const y = 0.65 + i * 0.16,
        k = S(((i + 1) / 8) * PI);
      g.lathe(
        [
          [0.3 + k * 0.18, y],
          [0.36 + k * 0.22, y + 0.08],
          [0.3 + k * 0.18, y + 0.15],
        ],
        16,
        '#cfeeff',
        { gl: 1, em: 0.35 },
      );
    }
    g.lathe(
      [
        [0.12, 0.7],
        [0.2, 1.0],
        [0.001, 1.5],
      ],
      10,
      '#fff0b0',
      { em: 1 },
    );
    g.lathe(
      [
        [0.46, 1.8],
        [0.3, 2.0],
        [0.001, 2.15],
      ],
      14,
      '#d9a03f',
      { gl: 1 },
    );
    return g;
  });
export const fenerRaf = (c, on) =>
  memo('frf' + c + on, () => {
    const g = G();
    g.box(0, 0, 0, 0.5, 0.8, 0.4, W2);
    g.box(0, 0.8, 0, 0.6, 0.06, 0.5, W1);
    g.cyl(0, 0.86, 0, 0.15, 0.15, 0.05, 10, '#d9973f', { gl: 1 });
    g.cyl(0, 0.91, 0, 0.12, 0.13, 0.32, 8, on ? c : '#5a5266', { em: on ? 1 : 0, gl: 0.5 });
    g.lathe(
      [
        [0.17, 1.22],
        [0.1, 1.34],
        [0.03, 1.4],
        [0.03, 1.46],
      ],
      10,
      '#d9973f',
      { gl: 1 },
    );
    return g;
  });
export const teleskop = () =>
  memo('telesk', () => {
    const g = G();
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1;
      g.rod([S(a) * 0.5, 0, C(a) * 0.5], [0, 1.1, 0], 0.035, 0.035, 5, W2);
    }
    g.rod([0, 1.05, 0.35], [0, 1.5, -0.25], 0.1, 0.12, 10, '#d9a03f', { gl: 1 });
    g.rod([0, 1.5, -0.25], [0, 1.95, -0.85], 0.14, 0.16, 10, '#27406f', { gl: 0.6 });
    g.rod([0, 1.95, -0.85], [0, 2.0, -0.92], 0.18, 0.18, 10, '#d9a03f', { gl: 1 });
    return g;
  });
export const kure = () =>
  memo('kure', () => {
    const g = G();
    g.cyl(0, 0, 0, 0.3, 0.2, 0.1, 10, W2);
    g.rod([0, 0.1, 0], [0, 0.5, 0], 0.05, 0.05, 6, W1);
    g.blob(0, 0.95, 0, 0.42, '#5dbcc4', {
      seg: 16,
      am: 0,
      gl: 0.4,
      cf: (x, y, z) => (S(x * 5 + 1) * C(z * 4) + S(y * 6) * 0.5 > 0.35 ? col('#8fc26a') : col('#5dbcc4')),
    });
    g.lathe(
      [
        [0.5, 0.93],
        [0.52, 0.97],
        [0.48, 0.97],
      ],
      18,
      '#d9a03f',
      { gl: 1 },
    );
    return g;
  });
export const havuz = (w = 4, d = 3) =>
  memo('havuz' + w + d, () => {
    const g = G();
    for (const s of [-1, 1]) {
      g.box(s * (w / 2 + 0.15), 0, 0, 0.34, 0.42, d + 0.64, '#fbf8f2', { gl: 0.4 });
      g.box(0, 0, s * (d / 2 + 0.15), w + 0.3, 0.42, 0.34, '#fbf8f2', { gl: 0.4 });
    }
    g.face(
      [
        [-w / 2, 0.3, d / 2],
        [w / 2, 0.3, d / 2],
        [w / 2, 0.3, -d / 2],
        [-w / 2, 0.3, -d / 2],
      ],
      '#5fdbe8',
      { em: 0.3, gl: 1 },
    );
    for (let i = 0; i < 9; i++) g.box(-w / 2 + ((i + 0.5) * w) / 9, 0.16, d / 2 + 0.33, w / 9 - 0.04, 0.14, 0.02, i % 2 ? '#3f8fb8' : '#ffffff');
    return g;
  });
export const sutun = (h = 3.2, c = '#f3ebdc') =>
  memo('sutun' + h + c, () => {
    const g = G();
    g.box(0, 0, 0, 0.6, 0.2, 0.6, mixc(c, '#7a6a5a', 0.2));
    g.cyl(0, 0.2, 0, 0.22, 0.19, h - 0.5, 12, c);
    g.lathe(
      [
        [0.2, h - 0.3],
        [0.34, h - 0.1],
        [0.36, h],
      ],
      12,
      mixc(c, '#c0702a', 0.25),
    );
    return g;
  });
export const tut = (c = '#7fb35e') =>
  memo('ot' + c, () => {
    const g = G();
    for (let k = 0; k < 4; k++) {
      const x = -0.6 + k * 0.4;
      g.rod([x, 0, 0], [x, 0.15, 0], 0.012, 0.012, 4, '#8a6a4a');
      for (let i = 0; i < 6; i++) g.rod([x, 0, 0], [x + (i - 2.5) * 0.045, -0.42, 0.02 * (i % 2)], 0.025, 0.035, 4, [c, '#c98cff', '#e8a84a', '#8fc24f'][k]);
    }
    g.rod([-0.8, 0.15, 0], [0.8, 0.15, 0], 0.025, 0.025, 5, W2);
    return g;
  });
export const pencere = (w = 0.9, h = 1.0, c = '#bfe9ff', shut) =>
  memo('penc' + w + h + c + shut, () => {
    const g = G();
    win(g, 0, 0, 0, w, h, 0, { glass: c, em: 0.85, shut, fl: 1, cm: 'duz' });
    for (const s of [-1, 1]) g.box(s * (w * 0.62), -0.05, 0.1, w * 0.26, h + 0.35, 0.04, '#fff4e0', { taper: 0.8 });
    g.rod([-w * 0.85, h + 0.28, 0.1], [w * 0.85, h + 0.28, 0.1], 0.025, 0.025, 5, W2);
    return g;
  });
export const post = (c = '#d9c4a0') =>
  memo('post' + c, () => {
    const g = G();
    g.blob(0, 0.02, 0, [0.85, 0.035, 0.6], c, { seg: 14, am: 0.22, fr: 1.4 });
    g.blob(0, 0.05, 0, [0.6, 0.035, 0.4], mixc(c, '#ffffff', 0.4), { seg: 12, am: 0.2 });
    return g;
  });
export const tahta = () =>
  memo('kitap', () => {
    const g = G();
    g.box(0, 0, 0, 0.5, 1.0, 0.4, W2, { taper: 0.7 });
    const q = G();
    q.box(0, 0, 0, 0.8, 0.04, 0.56, W1);
    q.box(-0.18, 0.04, 0, 0.34, 0.03, 0.46, '#fff6e0');
    q.box(0.18, 0.04, 0, 0.34, 0.03, 0.46, '#fbeecb');
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) q.box(s * 0.18, 0.071, -0.15 + i * 0.075, 0.24, 0.004, 0.015, '#6b5a6a');
    g.add(q, { y: 1.02, rx: 0.45 });
    return g;
  });
export const gemi = () =>
  memo('gemim', () => {
    const g = G();
    g.box(0, 0, 0, 0.9, 0.06, 0.3, W2);
    for (const s of [-0.25, 0.25]) g.box(s, 0.06, 0, 0.05, 0.12, 0.2, W1);
    g.blob(0, 0.3, 0, [0.45, 0.15, 0.13], '#a8603a', { seg: 12, am: 0, cut: -1 });
    g.box(0, 0.34, 0, 0.7, 0.05, 0.2, W3);
    for (const [x, h] of [
      [-0.2, 0.55],
      [0.12, 0.7],
    ]) {
      g.rod([x, 0.35, 0], [x, 0.35 + h, 0], 0.012, 0.01, 4, W2);
      for (let i = 0; i < 2; i++) {
        const y = 0.45 + i * h * 0.42,
          w = 0.17 - i * 0.04;
        g.face(
          [
            [x - w, y, 0.02],
            [x + w, y, 0.02],
            [x + w * 0.8, y + h * 0.36, 0.06],
            [x - w * 0.8, y + h * 0.36, 0.06],
          ],
          '#fff6e6',
        );
        g.face(
          [
            [x - w * 0.8, y + h * 0.36, 0.06],
            [x + w * 0.8, y + h * 0.36, 0.06],
            [x + w, y, 0.02],
            [x - w, y, 0.02],
          ],
          '#efe0c4',
        );
      }
    }
    return g;
  });
