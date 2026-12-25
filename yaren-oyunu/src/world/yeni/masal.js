// Kaf Dağı'nın eşyaları: zümrüt kule, masal heykelleri, uçan adalar, ışık ağaçları. Ön yüz +z yönüdür
import * as THREE from 'three';
import { Geo, rng, mixc } from '../kit.js';
import { memo, win } from '../props.js';
import { kemer } from '../yore.js';
import { kuleBasi } from './esya.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  T2 = PI * 2,
  G = () => new Geo();
const Z1 = '#5fe0b0',
  Z2 = '#2fae8c',
  Z3 = '#1f8078',
  AK = '#eafaf0',
  AL = '#f2c65a',
  TA = '#cfe6da',
  TB = '#9fc8bc';
const iki = (g, K, c, o) => g.face(K, c, o).face([...K].reverse(), c, o);
/** tek zümrüt sivri: altıgen gövde, eğik uç */
export const sivri = (g, x, y, z, r, h, o = {}) => {
  const { c = Z1, c2 = Z3, rx = 0, rz = 0, ry = 0, em = 0.22 } = o,
    q = G();
  q.lathe(
    [
      [r * 0.8, 0, c2],
      [r, h * 0.3, mixc(c, c2, 0.5)],
      [r * 0.86, h * 0.74, c],
      [0.001, h, mixc(c, '#ffffff', 0.45)],
    ],
    6,
    c,
    { flat: 1, em, gl: 0.9 },
  );
  g.add(q, { x, y, z, rx, ry, rz });
};
/** zümrüt kule: kırık yüzlü gövde, altın bilezikler, tepede fener */
export const kafKule = () =>
  memo('kafKule', () => {
    const g = G(),
      H = 11.4,
      R = t => 2.35 - 1.1 * t + 0.18 * S(t * 9);
    g.cyl(0, -1.2, 0, 4, 3.6, 1.6, 8, TB, { top: AK });
    g.cyl(0, 0.4, 0, 3.1, 2.9, 0.4, 8, TA, { top: AK });
    for (let i = 0; i < 7; i++) {
      const a = i / 7,
        b = (i + 1) / 7;
      g.lathe(
        [
          [R(a), 0.8 + H * a],
          [R(b) * 1.03, 0.8 + H * b],
        ],
        8,
        i % 2 ? Z1 : Z2,
        { flat: 1, gl: 0.9, em: 0.1 + a * 0.12, a0: i * 0.39 },
      );
      if (i) g.cyl(0, 0.74 + H * a, 0, R(a) + 0.14, R(a) + 0.14, 0.16, 16, AL, { gl: 0.9 });
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * T2 + 0.35;
      if (Math.abs(Math.sin(a / 2)) < 0.26) continue;
      sivri(g, S(a) * 2.9, 0.2, C(a) * 2.9, 0.42 + (i % 3) * 0.12, 2.2 + (i % 4) * 0.8, { rx: C(a) * 0.22, rz: -S(a) * 0.22, c: i % 2 ? Z1 : '#8ff0d0' });
    }
    kuleBasi(g, 0.8 + H, 1.24, { ah: AL, tas: AK, cat: Z2, cat2: Z1, dir: AL });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * T2;
      sivri(g, S(a) * 1.75, 0.9 + H, C(a) * 1.75, 0.2, 1.5, { rx: C(a) * 0.4, rz: -S(a) * 0.4, em: 0.4 });
    }
    g.box(0, 0.8, 2.12, 1.6, 2.3, 0.6, AK);
    kemer(g, 0, 0.84, 2.44, 0.98, 1.85, 0, { kapi: '#7a4fc0', fr: AL });
    for (let i = 0; i < 3; i++) g.box(0, -0.2, 2.9 + (2 - i) * 0.34, 1.7, 0.3 + (i + 1) * 0.26, 0.36, i % 2 ? TA : AK);
    for (let i = 0; i < 5; i++) {
      const a = 1 + i * 1.5,
        t = 0.34 + i * 0.12,
        q = R(t) + 0.02;
      win(g, S(a) * q, 0.8 + H * t, C(a) * q, 0.4, 0.7, a, { em: 0.8, fr: AL });
    }
    return g;
  });
/** dev zümrüt kapı: iki kristal küme arasında yıldızlı kemer */
export const zumrutKapi = (w = 5.6) =>
  memo('zumrutK' + w, () => {
    const g = G(),
      n = 10,
      R = w / 2;
    for (const s of [-1, 1]) {
      g.box(s * (R + 0.5), -0.8, 0, 1.3, 1.5, 1.3, TB, { top: AK });
      g.box(s * (R + 0.5), 0.7, 0, 0.95, 2.9, 0.95, TA);
      for (let i = 0; i < 4; i++) g.box(s * (R + 0.5), 1 + i * 0.66, 0, 1.04, 0.12, 1.04, i % 2 ? AL : Z2, { gl: 0.6 });
      sivri(g, s * (R + 1.7), -0.3, 0.2, 0.62, 4.6, { rz: -s * 0.14 });
      sivri(g, s * (R + 2.5), -0.3, -0.3, 0.46, 3.0, { rz: -s * 0.3, c: '#8ff0d0' });
      sivri(g, s * (R + 1.3), -0.2, 0.9, 0.34, 1.9, { rz: -s * 0.2, rx: 0.2 });
      g.blob(s * (R + 0.5), 4.0, 0, 0.34, '#ffe9a0', { seg: 8, rows: 6, am: 0, em: 0.9 });
    }
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI,
        b = ((i + 1) / n) * PI,
        P = (q, d, z) => [C(q) * (R + d), 3.5 + S(q) * (R * 0.72 + d), z],
        c = i % 2 ? Z2 : AK;
      const K = [P(a, 0, 0.42), P(a, 0.72, 0.42), P(b, 0.72, 0.42), P(b, 0, 0.42)];
      g.face(K, c, { gl: 0.7 });
      g.face(K.map(p => [p[0], p[1], -0.42]).reverse(), c, { gl: 0.7 });
      g.face([P(a, 0.72, 0.42), P(a, 0.72, -0.42), P(b, 0.72, -0.42), P(b, 0.72, 0.42)], AK);
      g.face([P(a, 0, -0.42), P(a, 0, 0.42), P(b, 0, 0.42), P(b, 0, -0.42)], Z3);
    }
    const y = 3.5 + R * 0.72 + 0.95;
    for (const q of [0, PI / 4])
      for (const s of [-1, 1]) {
        const K = [0, 1, 2, 3].map(i => [C(q + (i * PI) / 2) * 0.62, y + S(q + (i * PI) / 2) * 0.62, s * (0.1 + q * 0.03)]);
        g.face(s > 0 ? K : [...K].reverse(), q ? '#fff2b0' : AL, { em: 0.55, gl: 0.8 });
      }
    return g;
  });
/** ışık ağacı: ak gövde, turkuaz ve altın yaprak öbekleri */
export const isikAgac = (v = 0) =>
  memo('isikA' + v, () => {
    const g = G(),
      r = rng(v + 101),
      Q = [
        ['#7ff0d8', '#2f9f98'],
        ['#ffe08a', '#e0a04a'],
        ['#c9a0ff', '#7a4fc0'],
      ][v % 3];
    g.rod([0, -0.3, 0], [0.12, 1.3, 0], 0.2, 0.14, 6, '#f4f0e6').rod([0.12, 1.3, 0], [-0.1, 2.4, 0.1], 0.14, 0.08, 6, '#fffaf0');
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + v;
      g.rod([0.06, 1.4 + i * 0.2, 0], [S(a) * 0.9, 2.3 + i * 0.2, C(a) * 0.9], 0.07, 0.04, 5, '#f4f0e6');
      g.blob(S(a) * 0.95, 2.6 + i * 0.22, C(a) * 0.95, [0.8, 0.6, 0.8], Q[0], { c2: Q[1], seg: 8, rows: 5, am: 0.2, em: 0.18, sway: 0.06, seed: i + v });
    }
    g.blob(0, 3.2, 0, [1.0, 0.8, 1.0], Q[0], { c2: Q[1], seg: 9, rows: 6, am: 0.2, em: 0.22, sway: 0.07, seed: v + 9 });
    for (let i = 0; i < 7; i++) {
      const a = r() * T2,
        q = 0.6 + r() * 0.7;
      g.blob(S(a) * q, 1.9 + r() * 0.8, C(a) * q, [0.07, 0.11, 0.07], '#fff6c8', { seg: 5, rows: 4, am: 0, em: 0.95 });
    }
    return g;
  });
/** kristal fenerli yol lambası */
export const kafLamba = () =>
  memo('kafLamba', () => {
    const g = G();
    g.cyl(0, -0.3, 0, 0.26, 0.2, 0.5, 6, TB);
    g.rod([0, 0.1, 0], [0, 2.1, 0], 0.06, 0.05, 6, AL, { gl: 0.7 });
    g.rod([0, 2.05, 0], [0.36, 2.4, 0], 0.045, 0.03, 5, AL, { gl: 0.7 }).rod([0.36, 2.4, 0], [0.5, 2.3, 0], 0.03, 0.02, 5, AL, { gl: 0.7 });
    g.lathe(
      [
        [0.001, 1.6],
        [0.15, 1.86],
        [0.1, 2.14],
        [0.001, 2.26],
      ],
      6,
      '#b8ffe6',
      { x: 0.5, flat: 1, em: 0.85 },
    );
    return g;
  });
/** heykel kaidesi */
const kaide = (g, r = 1, h = 0.9) => {
  g.cyl(0, -0.5, 0, r * 1.25, r * 1.2, 0.7, 8, TB, { top: AK });
  g.cyl(0, 0.2, 0, r, r * 0.92, h - 0.2, 8, TA, { top: AK });
  g.cyl(0, h * 0.55, 0, r * 0.99, r * 0.99, 0.1, 8, AL, { gl: 0.7 });
};
const TS = '#dcebe2',
  TS2 = '#a9c9be';
/** masal heykelleri: 0 üç elma, 1 kanatlı at, 2 uçan halı, 3 nar, 4 Anka */
export const heykel = (v = 0) =>
  memo('heykel' + v, () => {
    const g = G(),
      o = { c2: TS2, seg: 9, rows: 6, am: 0 };
    kaide(g, v === 4 ? 1.7 : 1.05, v === 4 ? 1.3 : 0.9);
    if (v === 0) {
      for (let i = 0; i < 3; i++) {
        const a = i * 2.09,
          x = S(a) * 0.42,
          z = C(a) * 0.42,
          y = 1.35;
        g.lathe(
          [
            [0.001, y - 0.34],
            [0.24, y - 0.4],
            [0.42, y - 0.12],
            [0.38, y + 0.2],
            [0.16, y + 0.32],
            [0.001, y + 0.22],
          ],
          12,
          '#f0c04a',
          { x, z, gl: 1, em: 0.1 },
        );
        g.rod([x, y + 0.22, z], [x + 0.05, y + 0.5, z], 0.025, 0.02, 4, '#8a6a3a');
        iki(
          g,
          [
            [x + 0.04, y + 0.42, z],
            [x + 0.2, y + 0.56, z + 0.06],
            [x + 0.34, y + 0.46, z],
            [x + 0.18, y + 0.4, z - 0.06],
          ],
          Z1,
        );
      }
    } else if (v === 1) {
      g.blob(0, 1.95, 0, [0.42, 0.44, 0.85], TS, o);
      for (const [x, z, k] of [
        [-0.24, 0.6, 0.35],
        [0.24, 0.6, -0.1],
        [-0.24, -0.6, 0],
        [0.24, -0.6, 0],
      ])
        g.rod([x, 1.75, z], [x, 1.35, z + k], 0.13, 0.09, 6, TS).rod([x, 1.35, z + k], [x, 0.9, z + (k > 0 ? 0.15 : 0)], 0.085, 0.07, 6, TS);
      g.rod([0, 2.1, 0.66], [0, 2.85, 1.05], 0.27, 0.17, 7, TS).blob(0, 2.95, 1.25, [0.17, 0.19, 0.36], TS, o);
      for (const s of [-1, 1]) g.rod([s * 0.09, 3.08, 1.1], [s * 0.11, 3.3, 1.04], 0.05, 0.01, 4, TS);
      for (let i = 0; i < 6; i++) g.blob(0, 3.02 - i * 0.16, 0.94 - i * 0.09, [0.07, 0.15, 0.15], AL, { seg: 6, rows: 4, am: 0, gl: 0.8 });
      for (const s of [-1, 1])
        for (let i = 0; i < 5; i++) {
          const a = 0.5 + i * 0.26,
            L = 1.7 - i * 0.2;
          iki(
            g,
            [
              [s * 0.3, 2.25, 0.3 - i * 0.14],
              [s * (0.3 + C(a) * L), 2.3 + S(a) * L, 0.1 - i * 0.3],
              [s * (0.3 + C(a - 0.2) * L * 0.92), 2.25 + S(a - 0.2) * L * 0.9, -0.1 - i * 0.3],
              [s * 0.3, 2.1, 0.1 - i * 0.14],
            ],
            i % 2 ? AK : TS,
          );
        }
      g.rod([0, 2.05, -0.8], [0, 1.4, -1.25], 0.12, 0.04, 5, AL, { gl: 0.7 });
    } else if (v === 2) {
      // halı kaidenin üstünde dalgalı durur
      const n = 8;
      for (let i = 0; i < n; i++) {
        const X = k => (k / n - 0.5) * 2.7,
          Y = k => 1.75 + S((k / n) * T2) * 0.16,
          c = i === 0 || i === n - 1 ? AL : ['#b8392f', '#7a4fc0'][i & 1];
        iki(
          g,
          [
            [X(i), Y(i), 0.8],
            [X(i + 1), Y(i + 1), 0.8],
            [X(i + 1), Y(i + 1), -0.8],
            [X(i), Y(i), -0.8],
          ],
          c,
        );
        g.box((X(i) + X(i + 1)) / 2, (Y(i) + Y(i + 1)) / 2 + 0.01, 0, 0.2, 0.03, 0.9, i & 1 ? AL : Z1);
      }
      for (const s of [-1, 1]) for (let i = 0; i < 7; i++) g.rod([s * 1.35, 1.75, -0.75 + i * 0.25], [s * 1.55, 1.62, -0.75 + i * 0.25], 0.02, 0.01, 3, AL);
      g.rod([0, 0.9, 0], [0, 1.62, 0], 0.09, 0.05, 6, Z1, { em: 0.5 });
      g.lathe(
        [
          [0.14, 1.78],
          [0.24, 1.9],
          [0.2, 2.1],
          [0.08, 2.24],
          [0.1, 2.34],
          [0.001, 2.44],
        ],
        10,
        AL,
        { gl: 1 },
      );
    } else if (v === 3) {
      g.blob(0, 1.75, 0, [0.85, 0.82, 0.85], '#d8574a', { c2: '#a83a44', seg: 12, rows: 8, am: 0.03 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * T2;
        iki(
          g,
          [
            [S(a - 0.3) * 0.16, 2.5, C(a - 0.3) * 0.16],
            [S(a) * 0.36, 2.98, C(a) * 0.36],
            [S(a + 0.3) * 0.16, 2.5, C(a + 0.3) * 0.16],
          ],
          '#e8a04a',
        );
      }
      g.blob(0.16, 1.7, 0.62, [0.5, 0.52, 0.3], '#ffe9d0', { seg: 9, rows: 6, am: 0 });
      const r = rng(5);
      for (let i = 0; i < 22; i++) {
        const a = r() * T2,
          q = Math.sqrt(r()) * 0.4;
        g.blob(0.16 + S(a) * q, 1.7 + C(a) * q, 0.86 - q * 0.3, 0.075, '#ff5a6a', { seg: 5, rows: 4, am: 0, em: 0.35, gl: 1 });
      }
    } else {
      // Anka: açık kanatlar, uzun kuyruk telleri
      const A = '#f0c04a',
        B = '#e8743a';
      g.blob(0, 2.5, 0, [0.5, 0.72, 0.52], A, { c2: B, seg: 10, rows: 7, am: 0, gl: 0.7 });
      g.rod([0, 2.95, 0.15], [0, 3.6, 0.42], 0.24, 0.15, 7, A).blob(0, 3.72, 0.5, [0.2, 0.2, 0.24], A, { c2: B, seg: 8, rows: 6, am: 0, gl: 0.7 });
      g.rod([0, 3.7, 0.7], [0, 3.6, 0.98], 0.08, 0.01, 5, AK);
      for (let i = 0; i < 3; i++)
        g.rod([0, 3.88, 0.44], [(i - 1) * 0.16, 4.3, 0.2], 0.03, 0.02, 4, B).blob((i - 1) * 0.16, 4.34, 0.18, 0.07, Z1, { seg: 5, rows: 4, am: 0, em: 0.6 });
      for (const s of [-1, 1]) {
        g.blob(s * 0.12, 3.78, 0.68, 0.035, '#20202c', { seg: 5, rows: 4, am: 0 });
        for (let i = 0; i < 8; i++) {
          const a = 1.15 - i * 0.2,
            L = 2.9 - Math.abs(i - 2) * 0.22;
          iki(
            g,
            [
              [s * 0.35, 2.9 - i * 0.07, 0],
              [s * (0.35 + C(a) * L), 2.8 + S(a) * L, -0.15 - i * 0.05],
              [s * (0.35 + C(a - 0.15) * L * 0.95), 2.75 + S(a - 0.15) * L * 0.95, -0.15 - i * 0.05],
              [s * 0.35, 2.72 - i * 0.07, 0],
            ],
            [A, B, '#ffdf8a', Z1][i % 4],
            { gl: 0.6 },
          );
        }
        g.rod([s * 0.2, 1.9, 0.1], [s * 0.22, 1.3, 0.25], 0.08, 0.06, 5, AK);
      }
      for (let i = 0; i < 5; i++) {
        const k = i - 2;
        g.rod([k * 0.1, 2.1, -0.4], [k * 0.5, 1.5, -1.5], 0.09, 0.05, 5, i % 2 ? B : A).blob(k * 0.52, 1.46, -1.6, [0.16, 0.05, 0.24], i % 2 ? Z1 : '#ffdf8a', {
          seg: 6,
          rows: 4,
          am: 0,
          em: 0.3,
        });
      }
    }
    return g;
  });
/** Anka'nın yuvası: örgü dallar, ışıklı tüyler, sıcak küller */
export const ankaYuva = (R = 2.2) =>
  memo('ankaYuva' + R, () => {
    const g = G(),
      r = rng(33);
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * T2 * 3,
        k = R + (r() - 0.5) * 0.5,
        y = 0.1 + (i % 3) * 0.24 + r() * 0.1,
        b = a + 0.5 + r() * 0.25;
      g.rod([S(a) * k, y, C(a) * k], [S(b) * (k + 0.1), y + 0.14, C(b) * (k + 0.1)], 0.08, 0.05, 4, ['#8a5a3a', '#b07a4a', '#6a4632'][i % 3]);
    }
    g.cyl(0, -0.2, 0, R - 0.1, R - 0.2, 0.34, 16, '#5a4038', { top: '#e8a04a' });
    for (let i = 0; i < 9; i++) {
      const a = r() * T2,
        q = R + 0.1,
        h = 0.9 + r() * 0.6;
      iki(
        g,
        [
          [S(a) * q, 0.4, C(a) * q],
          [S(a + 0.06) * (q + 0.3), 0.6 + h, C(a + 0.06) * (q + 0.3)],
          [S(a + 0.13) * q, 0.4, C(a + 0.13) * q],
        ],
        ['#ff9a4a', '#ffd15c', '#7ff0d8'][i % 3],
        { em: 0.4 },
      );
    }
    for (const [x, z, c] of [
      [-0.7, -0.4, '#ffcf6a'],
      [0.6, -0.6, '#ff9a5a'],
    ])
      g.blob(x, 0.5, z, [0.34, 0.46, 0.34], c, { c2: '#fff2c0', seg: 9, rows: 7, am: 0, em: 0.35, gl: 0.8 });
    return g;
  });
/** havada duran basamak taşı */
export const ucanTas = (v = 0) =>
  memo('ucanT' + v, () => {
    const g = G();
    g.lathe(
      [
        [0.001, -1.3, Z3],
        [0.34, -0.9, Z2],
        [0.92, -0.34, TB],
        [1.16, -0.16, TA],
        [1.12, 0, AK],
        [0.001, 0.001, AK],
      ],
      7,
      TA,
      { flat: 1, a0: v },
    );
    sivri(g, 0.5, -0.2, 0.3, 0.2, 1.1, { rx: PI, em: 0.5 });
    g.lathe(
      [
        [0.9, 0.012],
        [0.8, 0.014],
      ],
      7,
      AL,
      { a0: v, gl: 0.8 },
    );
    return g;
  });
/** gökte asılı küçük ada: altı kaya, üstü çimen, bir ağaç */
export const ucanAda = (v = 0, R = 3) =>
  memo('ucanAda' + v + R, () => {
    const g = G(),
      r = rng(v + 7);
    g.lathe(
      [
        [0.001, -R * 1.5, Z3],
        [R * 0.28, -R * 1.0, '#3f9f86'],
        [R * 0.62, -R * 0.5, '#4f8f8a'],
        [R * 0.98, -0.3, '#5fa898'],
        [R * 1.02, 0, '#5fcf98'],
        [R * 0.7, 0.18, '#8fdc9c'],
        [0.001, 0.26, '#8fdc9c'],
      ],
      9,
      Z2,
      { flat: 1, wob: a => 1 + 0.12 * S(a * 3 + v) },
    );
    g.add(isikAgac(v), { x: -R * 0.3, z: -R * 0.2, y: 0.15, s: 0.85 + r() * 0.3 });
    for (let i = 0; i < 4; i++) {
      const a = r() * T2;
      sivri(g, S(a) * R * 0.6, 0, C(a) * R * 0.6, 0.18 + r() * 0.12, 0.7 + r() * 0.6, { rx: C(a) * 0.3, rz: -S(a) * 0.3 });
    }
    return g;
  });
/** Vefa'nın kulübesi: yuvarlak taş duvar, sivri külah, kitaplı pencere */
export const vefaEv = () =>
  memo('vefaEv', () => {
    const g = G(),
      r = rng(19);
    g.cyl(0, -0.8, 0, 2.7, 2.55, 1, 14, TB, { top: AK });
    g.cyl(0, 0.2, 0, 2.35, 2.2, 2.3, 16, '#f4efe0', { cap: false });
    for (let i = 0; i < 30; i++) {
      const a = r() * T2;
      if (Math.abs(S(a / 2)) < 0.3) continue;
      const y = 0.3 + r() * 1.9;
      g.blob(S(a) * 2.28, y, C(a) * 2.28, [0.28, 0.17, 0.12], [TA, TB, '#e6f2e8'][i % 3], { seg: 6, rows: 4, am: 0.1 });
    }
    g.lathe(
      [
        [2.95, 2.3, '#2f7f8a'],
        [2.5, 2.75, '#3f9f98'],
        [1.5, 3.9, '#2f8f8a'],
        [0.7, 5.1, '#3f9f98'],
        [0.25, 6.0, '#2f7f8a'],
        [0.001, 6.6, AL],
      ],
      14,
      '#2f8f8a',
    );
    g.lathe(
      [
        [2.97, 2.24],
        [3.02, 2.34],
        [2.9, 2.36],
      ],
      14,
      AL,
    );
    kemer(g, 0, 0.2, 2.34, 1.05, 1.9, 0, { kapi: '#7a4fc0', fr: AL, cift: AK });
    g.box(0, -0.1, 2.7, 1.7, 0.32, 0.8, AK);
    for (const a of [1.15, -1.15, 2.4, -2.4]) win(g, S(a) * 2.26, 1, C(a) * 2.26, 0.7, 0.85, a, { fr: AL, shut: '#7a4fc0', fl: Math.abs(a) < 2 });
    g.box(-1.3, 3.2, -0.9, 0.55, 1.7, 0.55, TB);
    for (const s of [-1, 1])
      g.rod([s * 0.85, 2.1, 2.35], [s * 0.85, 2.15, 2.75], 0.03, 0.03, 4, AL).blob(s * 0.85, 1.95, 2.75, [0.12, 0.17, 0.12], '#ffe9a0', {
        seg: 6,
        rows: 5,
        am: 0,
        em: 0.95,
      });
    return g;
  });
/** kitap yığını ve üstünde kandil */
export const kitapYigin = (v = 0) =>
  memo('kitapY' + v, () => {
    const g = G(),
      r = rng(v + 3),
      R = ['#b8443a', '#7a4fc0', '#2f8f8a', '#e0a83f', '#4f7fb8'];
    let y = 0;
    for (let i = 0; i < 6 + v; i++) {
      const h = 0.1 + r() * 0.06,
        a = (r() - 0.5) * 0.9;
      g.box(0, y, 0, 0.62 - i * 0.02, h, 0.44, R[(i + v) % 5], { ry: a });
      g.box(0, y + 0.02, 0.012, 0.58 - i * 0.02, h - 0.04, 0.45, '#fff6e0', { ry: a });
      y += h;
    }
    g.cyl(0, y, 0, 0.09, 0.06, 0.12, 7, AL).blob(0, y + 0.2, 0, [0.05, 0.1, 0.05], '#ffc46a', { seg: 5, rows: 4, am: 0, em: 1 });
    return g;
  });
/** yamaca oyulu hatıra salonu kapısı: beş sivri kemer, altın çerçeve */
export const salonKapi = () =>
  memo('salonK', () => {
    const g = G(),
      H = 5.4;
    g.box(0, -0.8, -0.9, 7.6, H + 0.8, 1.9, TA, { top: AK });
    // arka salon: kubbe yerine zümrüt tepelik
    g.box(0, -1.4, -3.1, 7.2, H + 1.1, 2.7, TB, { top: AK });
    for (const [x, z, h] of [
      [0, -2.8, 3.4],
      [-1.9, -3.2, 2.3],
      [1.9, -3.2, 2.3],
      [-3, -2.6, 1.4],
      [3, -2.6, 1.4],
    ])
      sivri(g, x, H - 0.4, z, 0.4 + h * 0.14, h, { em: 0.3 });
    for (const s of [-1, 1]) win(g, s * 3.62, 1.8, -3, 0.9, 1.8, (s * PI) / 2, { em: 0.7, fr: AL });
    g.box(0, H - 0.15, -0.8, 8.1, 0.4, 2.2, AK);
    for (const x of [-3.4, -1.55, 1.55, 3.4]) {
      g.cyl(x, 0, 0.16, 0.27, 0.22, H - 0.5, 8, Z2, { gl: 0.8 })
        .box(x, H - 0.6, 0.16, 0.72, 0.36, 0.6, AL, { gl: 0.7 })
        .box(x, -0.1, 0.16, 0.72, 0.3, 0.6, AL, { gl: 0.7 });
    }
    kemer(g, 0, 0.02, 0.08, 1.7, 3.2, 0, { kapi: '#1f5f6a', fr: AL, cift: AK });
    for (const s of [-1, 1]) {
      kemer(g, s * 2.48, 0.7, 0.08, 1.0, 2.4, 0, { fr: AL, cift: AK, cam: '#b8ffe6', mil: Z3 });
      sivri(g, s * 4.4, -0.3, 0.1, 0.5, 3.4, { rz: -s * 0.16 });
      sivri(g, s * 4.9, -0.3, 0.7, 0.34, 1.9, { rz: -s * 0.3, c: '#8ff0d0' });
    }
    for (const q of [0, PI / 4])
      g.face(
        [0, 1, 2, 3].map(i => [C(q + (i * PI) / 2) * 0.62, 4.35 + S(q + (i * PI) / 2) * 0.62, 0.1 + q * 0.03]),
        q ? '#fff2b0' : AL,
        { em: 0.5 },
      );
    for (let i = 0; i < 3; i++) g.box(0, -0.6, 0.6 + (2 - i) * 0.36, 3.4 - i * 0.2, 0.3 + (i + 1) * 0.12, 0.38, i % 2 ? TA : AK);
    return g;
  });
let ZR = null;
/** yumuşak kenarlı nokta dokusu */
const zerre = () => {
  if (ZR) return ZR;
  const k = document.createElement('canvas');
  k.width = k.height = 32;
  const c = k.getContext('2d'),
    q = c.createRadialGradient(16, 16, 0, 16, 16, 16);
  q.addColorStop(0, 'rgba(255,255,255,1)');
  q.addColorStop(0.35, 'rgba(255,255,255,.6)');
  q.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = q;
  c.fillRect(0, 0, 32, 32);
  return (ZR = new THREE.CanvasTexture(k));
};
/** ışık zerreleri: tek çizimde onlarca kıvılcım, ağır ağır döner */
export const isilti = (W, x, y, z, R, h, n = 60, c = '#fff2b0', o = {}) => {
  const r = rng(n + Math.round(Math.abs(x * 3 + z))),
    p = new Float32Array(n * 3),
    f = [];
  for (let i = 0; i < n; i++) f.push([r() * T2, Math.sqrt(r()) * R, r() * h, 0.3 + r() * 0.7, r() * 6]);
  const g = new THREE.BufferGeometry(),
    A = new THREE.BufferAttribute(p, 3);
  g.setAttribute('position', A);
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, h / 2, 0), R + h);
  const m = new THREE.Points(
    g,
    new THREE.PointsMaterial({ map: zerre(), color: c, size: o.s || 0.2, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.9 }),
  );
  m.position.set(x, y, z);
  W.scene.add(m);
  W.anim.push(s => {
    for (let i = 0; i < n; i++) {
      const q = f[i],
        a = q[0] + s * 0.06 * q[3];
      p[i * 3] = S(a) * q[1] + S(s * 0.5 * q[3] + q[4]) * 0.5;
      p[i * 3 + 1] = (q[2] + s * (o.yuk ?? 0.12) * q[3]) % h;
      p[i * 3 + 2] = C(a) * q[1] + C(s * 0.4 * q[3] + q[4]) * 0.5;
    }
    A.needsUpdate = true;
    m.material.opacity = 0.75 + S(s * 1.3 + x) * 0.2;
  });
  return m;
};
/** kulenin çevresinde dönen hatıra sayfaları */
export const sayfalar = (W, x, y, z, R = 3.4, n = 14) => {
  const g = G(),
    r = rng(12);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * T2,
      h = r() * 7,
      k = R + r() * 1.4,
      q = G();
    iki(
      q,
      [
        [-0.2, -0.27, 0],
        [0.2, -0.27, 0.04],
        [0.2, 0.27, 0],
        [-0.2, 0.27, 0.04],
      ],
      '#fff6dc',
      { em: 0.35 },
    );
    for (let j = 0; j < 4; j++) for (const s of [-1, 1]) q.box(0, 0.12 - j * 0.1, s * 0.035, 0.27 - (j === 3 ? 0.1 : 0), 0.025, 0.004, '#9a8fae');
    g.add(q, { x: S(a) * k, y: h, z: C(a) * k, ry: a + r(), rx: (r() - 0.5) * 0.9, rz: (r() - 0.5) * 0.9 });
  }
  const m = W.mesh(g, x, y, z);
  m.castShadow = false;
  W.anim.push(t => {
    m.rotation.y = t * 0.12;
    m.position.y = y + S(t * 0.4) * 0.5;
  });
};
