// Toplanan otların, meyvelerin ve kamp ocağının görünüşü
import { Geo, rng } from './kit.js';
import { memo } from './props.js';
const G = () => new Geo(),
  S = Math.sin,
  C = Math.cos;
/** yaprak öbeği: n sap, h boy, c yaprak rengi, f çiçek rengi */
const obek = (k, n, h, c, c2, f, o = {}) =>
  memo('ot' + k, () => {
    const g = G(),
      r = rng(k.length * 11 + 3);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + r() * 0.5,
        d = 0.06 + r() * 0.2,
        q = h * (0.7 + r() * 0.45),
        x = S(a) * d,
        z = C(a) * d,
        X = S(a) * (d + (o.yay ?? 0.14)),
        Z = C(a) * (d + (o.yay ?? 0.14));
      g.rod([x, -0.03, z], [X, q, Z], 0.022, 0.014, 5, c2);
      for (let j = 1; j <= (o.y || 3); j++) {
        const t = j / (o.y || 3),
          s = i * 2 + j;
        g.blob(
          x + (X - x) * t + S(s) * 0.05,
          q * t,
          z + (Z - z) * t + C(s) * 0.05,
          [(o.w || 0.09) * (1.15 - t * 0.4), o.kal || 0.035, (o.w || 0.09) * 0.8],
          j % 2 ? c : c2,
          { seg: 7, am: 0.12, seed: s },
        );
      }
      if (f && i % (o.fs || 2) === 0) g.blob(X, q + 0.05, Z, o.fr || 0.055, f, { seg: 7, am: 0.12, em: o.fe || 0.12, seed: i });
    }
    return g;
  });
/** bodur meyve fidanı: gövde, yapraklar, meyveler */
const fidan = (k, m, r0, c = '#5fa04a', c2 = '#3f7a3f', o = {}) =>
  memo('fidan' + k, () => {
    const g = G(),
      h = o.h || 0.62;
    g.rod([0, -0.05, 0], [0.03, h, 0], 0.06, 0.045, 6, '#7a5a42');
    g.rod([0.02, h * 0.6, 0], [0.24, h + 0.1, 0.06], 0.035, 0.025, 5, '#7a5a42');
    for (const [x, y, z, r] of [
      [0, h + 0.18, 0, 0.36],
      [0.24, h + 0.08, 0.1, 0.24],
      [-0.23, h + 0.06, -0.06, 0.25],
    ])
      g.blob(x, y, z, [r, r * 0.8, r], c, { seg: 9, am: 0.18, c2, seed: r * 40 });
    for (let i = 0; i < (o.n || 6) + 3; i++) {
      const a = i * 0.74 + 0.3,
        y = h + 0.02 + (i % 3) * 0.13;
      g.blob(S(a) * 0.39, y, C(a) * 0.39, o.el ? [r0 * 0.8, r0 * 1.15, r0 * 0.8] : r0, m, { seg: 8, am: 0.04, gl: 0.7, seed: i });
      if (o.tac) g.rod([S(a) * 0.39, y - r0, C(a) * 0.39], [S(a) * 0.4, y - r0 * 1.5, C(a) * 0.4], r0 * 0.25, r0 * 0.45, 5, m);
    }
    return g;
  });
const mantarG = (k, c, em) =>
  memo('mantarg' + k, () => {
    const g = G();
    for (const [x, z, h, r] of [
      [0, 0, 0.26, 0.17],
      [0.2, 0.08, 0.17, 0.11],
      [-0.14, 0.15, 0.14, 0.1],
      [0.03, -0.19, 0.12, 0.08],
    ]) {
      g.cyl(x, -0.03, z, r * 0.36, r * 0.3, h, 7, '#fff4e2', { em: em * 0.4 });
      g.blob(x, h - 0.02, z, [r, r * 0.62, r], c, { seg: 10, am: 0.05, cut: -0.15, em, gl: 0.3 });
      for (let i = 0; i < 4; i++) g.blob(x + S(i * 1.6 + x) * r * 0.6, h + r * 0.4, z + C(i * 1.6 + x) * r * 0.6, r * 0.13, '#ffffff', { seg: 5, am: 0, em });
    }
    return g;
  });
export const OTG = {
  nane: () => obek('nane', 8, 0.34, '#7fd08a', '#4f9f62', '#e8d8ff', { w: 0.1, fs: 3 }),
  isirgan: () => obek('isirgan', 7, 0.55, '#5fa84f', '#3f7a3c', null, { w: 0.13, y: 4, yay: 0.08 }),
  ispanak: () => obek('ispanak', 9, 0.24, '#4f9f55', '#357a40', null, { w: 0.17, y: 2, yay: 0.2 }),
  kekik: () => obek('kekik', 11, 0.24, '#8fae7a', '#6f8f5f', '#c9a8f0', { w: 0.06, fs: 1, fr: 0.05 }),
  bugday: () =>
    memo('otbugday', () => {
      const g = G(),
        r = rng(5);
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4,
          d = 0.05 + r() * 0.16,
          h = 0.62 + r() * 0.2,
          x = S(a) * d,
          z = C(a) * d,
          X = S(a) * (d + 0.12),
          Z = C(a) * (d + 0.12);
        g.rod([x, -0.03, z], [X, h, Z], 0.014, 0.011, 4, '#d9b35a');
        for (let j = 0; j < 4; j++)
          g.blob(X + S(j * 3) * 0.022, h + j * 0.055, Z + C(j * 3) * 0.022, [0.034, 0.05, 0.034], j % 2 ? '#f0c65f' : '#e0a83f', { seg: 6, am: 0 });
      }
      return g;
    }),
  mantar: () => mantarG('c', '#d8784f', 0),
  aymantar: () => mantarG('a', '#8fb0ff', 0.55),
  elma: () => fidan('elma', '#e2453f', 0.085),
  findik: () => fidan('findik', '#c08a52', 0.06, '#7fb05a', '#4f8a45', { n: 8 }),
  incir: () => fidan('incir', '#6f4585', 0.075, '#6fa85a', '#447a44', { el: 1 }),
  zeytin: () => fidan('zeytin', '#5f6b34', 0.05, '#a3b58a', '#6f8a64', { el: 1, n: 9 }),
  nar: () => fidan('nar', '#cf3348', 0.095, '#5f9f55', '#3f7a44', { tac: 1, n: 5 }),
  kayisi: () => fidan('kayisi', '#f5a03a', 0.07, '#8fbf5f', '#5a944a', { n: 7 }),
  bogurtlen: () =>
    memo('otbogurt', () => {
      const g = G(),
        r = rng(7);
      g.blob(0, 0.18, 0, [0.46, 0.34, 0.4], '#4f8a4a', { seg: 10, am: 0.22, c2: '#356a3c' });
      for (let i = 0; i < 10; i++) {
        const a = i * 0.63,
          y = 0.16 + r() * 0.24,
          q = 0.42 - y * 0.18;
        for (let j = 0; j < 3; j++)
          g.blob(S(a) * q + S(j * 2) * 0.025, y + (j % 2) * 0.03, C(a) * q + C(j * 2) * 0.025, 0.036, i % 4 ? '#3f2a66' : '#a83a5a', { seg: 6, am: 0, gl: 0.8 });
      }
      return g;
    }),
  bal: () =>
    memo('otbal', () => {
      const g = G();
      g.cyl(0, -0.08, 0, 0.32, 0.27, 0.42, 9, '#8a6244', { top: '#c99a62' });
      for (const [y, q] of [
        [0.4, 0.22],
        [0.52, 0.25],
        [0.64, 0.2],
        [0.74, 0.12],
      ])
        g.blob(0, y, 0, [q, 0.085, q], '#f5b93f', { seg: 11, am: 0.03, c2: '#d9922a', gl: 0.6 });
      g.blob(0, 0.5, 0.235, [0.05, 0.05, 0.02], '#5f3f2a', { seg: 7, am: 0 });
      g.blob(0.2, 0.38, 0.16, [0.05, 0.12, 0.04], '#ffcf4a', { seg: 7, am: 0, gl: 1, em: 0.2 });
      return g;
    }),
  tuz: () =>
    memo('ottuz', () => {
      const g = G();
      for (const [x, z, h, r, e] of [
        [0, 0, 0.42, 0.13, 0.05],
        [0.17, 0.06, 0.28, 0.1, 0.12],
        [-0.16, 0.08, 0.24, 0.1, -0.1],
        [0.03, -0.17, 0.22, 0.09, 0.02],
      ]) {
        g.rod([x, -0.05, z], [x + e, h * 0.75, z], r, r * 0.85, 5, '#eef4fa', { gl: 1, em: 0.08, flat: 1 });
        g.rod([x + e, h * 0.75, z], [x + e * 1.4, h, z], r * 0.85, 0.02, 5, '#ffffff', { gl: 1, em: 0.15, flat: 1 });
      }
      return g;
    }),
  kabak: () =>
    memo('otkabak', () => {
      const g = G();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 6.283;
        g.blob(S(a) * 0.13, 0.2, C(a) * 0.13, [0.17, 0.21, 0.17], i % 2 ? '#f29a35' : '#e8842a', { seg: 8, am: 0, gl: 0.4 });
      }
      g.rod([0, 0.36, 0], [0.07, 0.52, 0.02], 0.045, 0.028, 6, '#6f8a3f');
      g.rod([0.05, 0.42, 0], [0.45, 0.03, 0.2], 0.022, 0.016, 5, '#6f9a4a');
      for (const [x, z] of [
        [0.4, 0.22],
        [-0.36, 0.18],
        [0.3, -0.3],
      ])
        g.blob(x, 0.08, z, [0.18, 0.035, 0.15], '#5f9a4a', { seg: 8, am: 0.2 });
      return g;
    }),
  nohut: () => obek('nohut', 8, 0.36, '#9fc06a', '#7a9f52', '#e8d29a', { w: 0.07, fs: 1, fr: 0.06, fe: 0.05 }),
  gul: () =>
    memo('otgul', () => {
      const g = G();
      g.blob(0, 0.22, 0, [0.38, 0.32, 0.36], '#4f8f52', { seg: 10, am: 0.2, c2: '#356f40' });
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9,
          y = 0.26 + (i % 3) * 0.12,
          q = 0.36 - (y - 0.26) * 0.5;
        g.blob(S(a) * q, y, C(a) * q, [0.085, 0.07, 0.085], i % 2 ? '#f0688f' : '#ff9ab5', { seg: 8, am: 0.14 });
        g.blob(S(a) * q * 1.12, y + 0.03, C(a) * q * 1.12, 0.036, '#c83f68', { seg: 6, am: 0.1 });
      }
      return g;
    }),
  safran: () => obek('safran', 6, 0.2, '#b07fe8', '#8f5fd0', '#ff7a3a', { w: 0.075, y: 2, fs: 1, fr: 0.03, kal: 0.06, fe: 0.4, yay: 0.05 }),
  salep: () => obek('salep', 5, 0.42, '#f0b8dc', '#d98fc4', '#ffe0f2', { w: 0.065, y: 4, fs: 1, kal: 0.05, yay: 0.05 }),
  kar: () =>
    memo('otkar', () => {
      const g = G();
      g.blob(0, 0.05, 0, [0.42, 0.27, 0.36], '#ffffff', { seg: 11, am: 0.12, c2: '#d4e6f8' });
      g.blob(0.26, 0.03, 0.14, [0.2, 0.15, 0.18], '#ffffff', { seg: 8, am: 0.12, c2: '#d4e6f8' });
      for (let i = 0; i < 3; i++) {
        const a = i * 1.047;
        g.rod([S(a) * 0.12, 0.34 + C(a) * 0.12, 0.02], [-S(a) * 0.12, 0.34 - C(a) * 0.12, 0.02], 0.016, 0.016, 5, '#8fd0ff', { em: 0.6 });
      }
      return g;
    }),
  borulce: () => obek('borulce', 10, 0.3, '#6fc07a', '#4f9a62', null, { w: 0.045, y: 4, kal: 0.05, yay: 0.1 }),
  cakil: () =>
    memo('otcakil', () => {
      const g = G();
      for (const [x, z, r, c] of [
        [0, 0, 0.17, '#8fc4d8'],
        [0.22, 0.08, 0.12, '#e8b8a0'],
        [-0.19, 0.1, 0.13, '#b8a8e0'],
        [0.06, -0.2, 0.1, '#a8d8a8'],
        [-0.08, 0.24, 0.08, '#ffe0a0'],
      ])
        g.blob(x, r * 0.35, z, [r, r * 0.62, r * 0.85], c, { seg: 9, am: 0.05, gl: 1, em: 0.06 });
      return g;
    }),
};
/** uçuşan tarif sayfası */
export const tarifKagit = () =>
  memo('tarifk', () => {
    const g = G();
    g.box(0, 0, 0, 0.42, 0.54, 0.02, '#fff3d6');
    g.box(0, 0.4, 0.012, 0.3, 0.05, 0.012, '#e2574c');
    for (let i = 0; i < 4; i++) g.box(-0.02 * (i % 2), 0.1 + i * 0.07, 0.012, 0.28 - (i % 2) * 0.05, 0.022, 0.012, '#b59a78');
    g.blob(0.13, 0.08, 0.02, [0.05, 0.05, 0.015], '#2f9a8f', { seg: 7, am: 0 });
    return g;
  });
/** kamp ocağı: taş halka, odunlar, üç ayaklı askıda bakır kazan */
export const kampOcak = () =>
  memo('kampocak', () => {
    const g = G();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283;
      g.blob(S(a) * 0.52, 0.07, C(a) * 0.52, [0.17, 0.14, 0.15], i % 2 ? '#a59a94' : '#8a7f86', { seg: 7, am: 0.18, seed: i });
    }
    g.blob(0, 0.0, 0, [0.42, 0.07, 0.42], '#5a4a4a', { seg: 10, am: 0.1 });
    for (let i = 0; i < 4; i++) {
      const a = i * 0.8;
      g.rod([S(a) * 0.36, 0.06, C(a) * 0.36], [-S(a) * 0.3, 0.14, -C(a) * 0.3], 0.055, 0.05, 6, '#7a4f38');
    }
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094 + 0.5;
      g.rod([S(a) * 0.78, -0.05, C(a) * 0.78], [S(a) * -0.04, 1.62, C(a) * -0.04], 0.04, 0.032, 6, '#8a5f42');
    }
    g.rod([0, 1.52, 0], [0, 0.9, 0], 0.014, 0.014, 5, '#5f6b7a');
    return g;
  });
export const kazan = () =>
  memo('kazan', () => {
    const g = G();
    g.lathe(
      [
        [0.001, 0],
        [0.24, 0.03],
        [0.34, 0.16],
        [0.33, 0.32],
        [0.37, 0.38],
        [0.34, 0.39],
        [0.3, 0.33],
        [0.001, 0.3],
      ],
      16,
      '#c9743f',
      { gl: 1 },
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI,
        b = ((i + 1) / 8) * Math.PI;
      g.rod([C(a) * 0.35, 0.36 + S(a) * 0.3, 0], [C(b) * 0.35, 0.36 + S(b) * 0.3, 0], 0.016, 0.016, 5, '#5f6b7a');
    }
    return g;
  });
export const sacayak = () =>
  memo('sacayak', () => {
    const g = G();
    for (let i = 0; i < 3; i++) {
      const a = i * 2.094;
      g.rod([S(a) * 0.42, 0, C(a) * 0.42], [S(a) * 0.27, 0.55, C(a) * 0.27], 0.026, 0.026, 6, '#4f5666');
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283,
        b = ((i + 1) / 12) * 6.283;
      g.rod([S(a) * 0.29, 0.52, C(a) * 0.29], [S(b) * 0.29, 0.52, C(b) * 0.29], 0.024, 0.024, 5, '#4f5666');
    }
    for (let i = 0; i < 4; i++) g.rod([S(i * 0.8) * 0.26, 0.04, C(i * 0.8) * 0.26], [-S(i * 0.8) * 0.24, 0.1, -C(i * 0.8) * 0.24], 0.045, 0.04, 6, '#7a4f38');
    return g;
  });
