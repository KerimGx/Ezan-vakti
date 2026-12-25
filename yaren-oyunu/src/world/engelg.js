// Hüner engellerinin parçaları: diken, buz, çatlak kaya, toz, kule, yazıt, gölge kapısı, semaver... (tümü kodla üretilir)
import { Geo, rng } from './kit.js';
import { memo } from './props.js';
const G = () => new Geo(),
  S = Math.sin,
  C = Math.cos,
  PI = Math.PI;
/** bölgeye göre taş rengi: [açık, koyu, tepe örtüsü] */
export const TASR = {
  _: ['#b3a698', '#7d7278', '#7faa58'],
  ova: ['#d0b793', '#94806f', '#a3b45a'],
  teras: ['#e9e3d8', '#b3aaa8', '#8fb860'],
  bozkir: ['#d9b184', '#a5795a', '#c9b45e'],
  magara: ['#8a7f96', '#544c66', '#6a8f86'],
  doruk: ['#a9b4c4', '#6d7890', '#f7fbff'],
  kale: ['#8b8296', '#554e68', '#6f8a72'],
  derin: ['#7f93a8', '#4a5a78', '#4fa596'],
  kaf: ['#7fb39c', '#4a7a72', '#8fd6a0'],
};
export const tasR = z => TASR[z] || TASR[z.replace('yol_', '')] || TASR._;
/** oyuğun kayaları: ağzı +z yönünde açık. [x, z, yarıçap, boy] */
export const OYUK = Array.from({ length: 9 }, (_, i) => {
  const a = PI * (0.29 + (1.42 * i) / 8) + PI * 0.0,
    r = 2.35 + (i % 2) * 0.16;
  return [S(a) * r, C(a) * r, 0.74 + (i % 3) * 0.07, i === 0 || i === 8 ? 1.75 : 1.1 + ((i * 7) % 5) * 0.17];
});
export const oyuk = z =>
  memo('oyuk' + z, () => {
    const g = G(),
      [a, b, y] = tasR(z),
      r = rng(z.length * 7 + 1);
    OYUK.forEach(([x, w, q, h], i) => {
      g.blob(x, h * 0.36, w, [q, h * 0.72, q * 0.94], a, { seg: 9, am: 0.2, c2: b, seed: i * 3 + 1 });
      g.blob(x * 0.99, h * 0.99, w * 0.99, [q * 0.62, 0.16, q * 0.58], y, { seg: 9, am: 0.24, seed: i + 5 });
      if (i % 2) g.blob(x * 1.24, 0.12, w * 1.24, [0.34, 0.3, 0.32], b, { seg: 7, am: 0.22, seed: i });
    });
    for (let i = 0; i < 5; i++) {
      const t = PI * (0.45 + 1.1 * r()),
        d = 1.55;
      g.blob(S(t) * d, 0.04, C(t) * d, [0.16, 0.1, 0.16], a, { seg: 6, am: 0.2, seed: i });
    }
    return g;
  });
export const diken = () =>
  memo('diken', () => {
    const g = G(),
      r = rng(9);
    for (let k = 0; k < 9; k++) {
      const x0 = -1.15 + r() * 0.5,
        x1 = 1.15 - r() * 0.5,
        h = 0.55 + r() * 1.1,
        z0 = (r() - 0.5) * 0.5,
        N = 9;
      let p = null;
      for (let i = 0; i <= N; i++) {
        const t = i / N,
          q = [x0 + (x1 - x0) * t, Math.max(-0.05, S(t * PI) ** 0.7 * h) + S(t * 9 + k) * 0.05, z0 + S(t * 7 + k * 2) * 0.16];
        if (p) {
          g.rod(p, q, 0.055, 0.05, 5, k % 3 ? '#6d4a5e' : '#7f5a48');
          const a = r() * 6.28;
          g.rod(q, [q[0] + C(a) * 0.05, q[1] + 0.13 * S(a) + 0.05, q[2] + (r() > 0.5 ? 0.15 : -0.15)], 0.026, 0.002, 4, '#e8d9c0');
          if (r() < 0.45) g.blob(q[0], q[1] + 0.02, q[2] + 0.07, [0.13, 0.09, 0.1], r() < 0.5 ? '#4f7a4a' : '#6b8f4e', { seg: 6, am: 0.3, seed: k * 10 + i });
          if (r() < 0.16) g.blob(q[0], q[1] - 0.07, q[2] + 0.12, 0.055, '#d8364a', { seg: 7, am: 0, gl: 0.8 });
        }
        p = q;
      }
    }
    return g;
  });
export const buzKapi = () =>
  memo('buzkapi', () => {
    const g = G(),
      r = rng(4);
    for (let i = 0; i < 9; i++) {
      const x = -1.1 + (i / 8) * 2.2,
        h = 0.9 + (i % 2 ? 0.7 : 0.25) + r() * 0.35,
        e = (r() - 0.5) * 0.34,
        q = 0.2 + r() * 0.08,
        z = (r() - 0.5) * 0.3;
      g.rod([x, -0.1, z], [x + e, h * 0.72, z], q * 1.25, q, 6, '#9fd8f6', { gl: 1, em: 0.1, flat: 1 });
      g.rod([x + e, h * 0.72, z], [x + e * 1.5, h, z], q, 0.01, 6, '#e6f8ff', { gl: 1, em: 0.2, flat: 1 });
    }
    g.blob(0, 0.02, 0, [1.35, 0.2, 0.5], '#f4fbff', { seg: 12, am: 0.16 });
    return g;
  });
export const catlak = z =>
  memo('catlak' + z, () => {
    const g = G(),
      [a, b] = tasR(z);
    g.blob(0, 0.72, 0, [1.22, 1.05, 0.62], a, { seg: 12, am: 0.1, c2: b, seed: 3 });
    const yol = (L, r0) => {
      for (let i = 1; i < L.length; i++) {
        const f = ([x, y]) => [x, y, 0.63 * Math.sqrt(Math.max(0.04, 1 - (x / 1.24) ** 2 - ((y - 0.72) / 1.07) ** 2)) + 0.02];
        g.rod(f(L[i - 1]), f(L[i]), r0, r0 * 0.7, 5, '#3f3540');
      }
    };
    yol(
      [
        [0.1, 1.62],
        [-0.06, 1.32],
        [0.12, 1.05],
        [-0.08, 0.76],
        [0.1, 0.42],
        [-0.05, 0.05],
      ],
      0.045,
    );
    yol(
      [
        [0.12, 1.05],
        [0.42, 0.98],
        [0.62, 0.72],
        [0.86, 0.66],
      ],
      0.034,
    );
    yol(
      [
        [-0.08, 0.76],
        [-0.4, 0.84],
        [-0.6, 0.6],
        [-0.86, 0.62],
      ],
      0.034,
    );
    g.blob(0.02, 0.74, 0.62, 0.05, '#ffd76f', { seg: 6, am: 0, em: 0.8 });
    return g;
  });
export const moloz = z =>
  memo('moloz' + z, () => {
    const g = G(),
      [a, b] = tasR(z),
      r = rng(12);
    for (let i = 0; i < 12; i++) {
      const x = (r() - 0.5) * 2.7,
        s = 0.1 + r() * 0.15;
      g.blob(x, s * 0.4, 0.25 + (r() - 0.5) * 1.1, [s * 1.2, s, s], r() < 0.5 ? a : b, { seg: 6, am: 0.25, seed: i });
    }
    return g;
  });
export const toz = k =>
  memo('toz' + k, () => {
    const g = G(),
      [a, b] = k ? ['#fbfdff', '#cfe0f2'] : ['#ecd7a8', '#c9a874'];
    g.blob(0, 0.1, 0, [1.35, 0.98, 0.85], a, { seg: 13, am: 0.08, c2: b, seed: 2 });
    g.blob(-0.85, 0.02, 0.2, [0.6, 0.5, 0.55], a, { seg: 9, am: 0.1, c2: b, seed: 5 });
    g.blob(0.9, 0.02, 0.1, [0.55, 0.42, 0.55], a, { seg: 9, am: 0.1, c2: b, seed: 8 });
    return g;
  });
export const KULE_H = 2.55;
export const kule = z =>
  memo('kule' + z, () => {
    const g = G(),
      [a, b, y] = tasR(z);
    g.lathe(
      [
        [1.75, -0.3],
        [1.55, 0.25],
        [1.34, 0.6],
        [1.42, 0.95],
        [1.22, 1.35],
        [1.3, 1.8],
        [1.42, 2.2],
        [1.5, 2.42],
        [1.42, KULE_H],
        [0.001, KULE_H + 0.02],
      ],
      14,
      a,
      { wob: (h, a) => 1 + S(a * 3 + h * 2.1) * 0.05 + S(a * 7 + h) * 0.03 },
    );
    for (const [h, q] of [
      [0.78, 1.42],
      [1.55, 1.3],
    ])
      g.cyl(0, h, 0, q, q, 0.09, 14, b);
    g.cyl(0, KULE_H - 0.1, 0, 1.52, 1.46, 0.14, 16, y);
    for (let i = 0; i < 7; i++) {
      const t = i * 0.9 + 0.3;
      g.blob(S(t) * 1.38, KULE_H - 0.06, C(t) * 1.38, [0.24, 0.17, 0.24], y, { seg: 7, am: 0.2, seed: i });
    }
    return g;
  });
export const filiz = () =>
  memo('filizk', () => {
    const g = G();
    g.blob(0, 0, 0, [0.42, 0.13, 0.36], '#7a5a42', { seg: 9, am: 0.2 });
    g.rod([0, 0.05, 0], [0.05, 0.3, 0.02], 0.035, 0.028, 6, '#9a7f4e');
    g.rod([0.05, 0.3, 0.02], [0.18, 0.42, 0.06], 0.028, 0.02, 6, '#9a7f4e');
    g.blob(0.24, 0.36, 0.08, [0.13, 0.03, 0.07], '#b59a56', { seg: 7, am: 0.1 });
    g.blob(-0.05, 0.26, 0.05, [0.1, 0.03, 0.06], '#a58a4e', { seg: 7, am: 0.1 });
    return g;
  });
/** kuleyi saran, tırmanılır sarmaşık (kökü yerde, z = 0 yüzünde yukarı) */
export const sarmasik = () =>
  memo('sarmasik', () => {
    const g = G(),
      r = rng(21);
    for (const [o, f] of [
      [-0.26, 0],
      [0.26, 2],
      [0, 4],
    ]) {
      let p = null;
      for (let i = 0; i <= 14; i++) {
        const h = (i / 14) * (KULE_H + 0.12),
          q = [o + S(h * 2.6 + f) * 0.17, h, 0.05 - Math.min(0.42, h * 0.16) + C(h * 3 + f) * 0.05 + (i > 12 ? -0.16 * (i - 12) : 0)];
        if (p) g.rod(p, q, 0.06 - i * 0.002, 0.058 - i * 0.002, 6, i % 2 ? '#5d8f42' : '#6fa04a');
        p = q;
        for (let k = 0; k < 2; k++) {
          const a = r() * 6.28;
          g.blob(q[0] + C(a) * 0.17, h + r() * 0.1, q[2] + 0.1 + r() * 0.05, [0.13, 0.05, 0.1], r() < 0.5 ? '#7fc25a' : '#5fa84a', { seg: 7, am: 0.15, seed: i * 3 + k });
        }
        if (r() < 0.24) g.blob(q[0] + 0.14, h, q[2] + 0.17, 0.075, ['#ff9ac0', '#fff0a0', '#c9a0ff'][(r() * 3) | 0], { seg: 7, am: 0.12, em: 0.12 });
      }
    }
    for (let i = 1; i < 8; i++) g.rod([-0.36, i * 0.33, 0.1 - i * 0.045], [0.36, i * 0.33 + 0.03, 0.1 - i * 0.045], 0.038, 0.038, 6, '#8a9f4e');
    return g;
  });
const yildiz = (g, x, y, z, r, c, o) => {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.283,
      b = a + 0.628,
      d = a - 0.628,
      q = r * 0.45;
    g.face(
      [
        [x, y, z],
        [x + S(d) * q, y + C(d) * q, z],
        [x + S(a) * r, y + C(a) * r, z],
        [x + S(b) * q, y + C(b) * q, z],
      ].reverse(),
      c,
      o,
    );
  }
};
/** küçük semboller: ay, yıldız, balık, yaprak, güneş (yüzü +z) */
export const sembol = (g, k, x, y, z, r, c, o = {}) => {
  if (k === 'yildiz') yildiz(g, x, y, z, r, c, o);
  else if (k === 'ay')
    for (let i = 0; i < 12; i++) {
      const f = t => {
          const a = 0.6 + (t / 12) * 5.1;
          return [x + S(a) * r, y + C(a) * r, z];
        },
        h = t => {
          const a = 0.6 + (t / 12) * 5.1;
          return [x + r * 0.36 + S(a) * r * 0.74, y + r * 0.24 + C(a) * r * 0.74, z];
        };
      g.face([h(i), h(i + 1), f(i + 1), f(i)], c, o);
    }
  else if (k === 'balik') {
    g.blob(x - r * 0.12, y, z, [r * 0.78, r * 0.46, 0.02], c, { seg: 10, am: 0, ...o });
    g.face(
      [
        [x + r * 0.5, y, z + 0.005],
        [x + r, y - r * 0.5, z + 0.005],
        [x + r, y + r * 0.5, z + 0.005],
      ],
      c,
      o,
    );
  } else if (k === 'yaprak') {
    g.blob(x, y, z, [r * 0.5, r, 0.02], c, { seg: 10, am: 0, ...o });
    g.rod([x, y - r * 1.25, z + 0.015], [x, y + r * 0.7, z + 0.025], 0.018, 0.01, 4, '#7a5a42');
  } else {
    g.blob(x, y, z, [r * 0.55, r * 0.55, 0.03], c, { seg: 12, am: 0, ...o });
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785;
      g.rod([x + S(a) * r * 0.66, y + C(a) * r * 0.66, z], [x + S(a) * r, y + C(a) * r, z], r * 0.09, r * 0.05, 5, c, o);
    }
  }
};
export const yazit = z =>
  memo('yazit' + z, () => {
    const g = G(),
      [a, b, y] = tasR(z);
    g.box(0, -0.1, 0, 1.3, 0.28, 0.7, b, { taper: 0.9 });
    g.box(0, 0.16, 0, 1.0, 1.15, 0.3, a, { taper: 0.94 });
    g.rod([0, 1.3, -0.14], [0, 1.3, 0.14], 0.47, 0.47, 14, a);
    g.face(
      Array.from({ length: 13 }, (_, i) => [C((i / 12) * PI) * 0.47, 1.3 + S((i / 12) * PI) * 0.47, 0.142]),
      a,
    );
    for (const s of [-1, 1]) g.box(s * 0.42, 0.24, 0.15, 0.06, 1.02, 0.03, b);
    g.blob(0.42, 0.05, 0.3, [0.3, 0.13, 0.2], y, { seg: 8, am: 0.25 });
    g.blob(-0.3, 1.72, 0, [0.22, 0.08, 0.16], y, { seg: 8, am: 0.25 });
    return g;
  });
/** yazıtın ışıkla beliren deseni */
export const yazitIsik = () =>
  memo('yazitisik', () => {
    const g = G(),
      o = { em: 1 },
      r = rng(33);
    yildiz(g, 0, 1.34, 0.165, 0.21, '#fff2b0', o);
    for (let j = 0; j < 5; j++) {
      let x = -0.32;
      while (x < 0.28) {
        const w = 0.05 + r() * 0.12;
        g.box(x + w / 2, 0.92 - j * 0.15, 0.162, w, 0.045, 0.012, j % 2 ? '#ffd98a' : '#fff2b0', o);
        if (r() < 0.4) g.box(x + w / 2, 0.98 - j * 0.15, 0.162, 0.03, 0.03, 0.012, '#fff2b0', o);
        x += w + 0.045;
      }
    }
    return g;
  });
export const golgeKapi = () =>
  memo('golgekapi', () => {
    const g = G(),
      c = '#5d5474',
      d = '#3d3654';
    for (const s of [-1, 1]) {
      g.box(s * 1.02, -0.2, 0, 0.62, 0.4, 0.7, d);
      g.box(s * 1.02, 0.18, 0, 0.42, 1.75, 0.46, c, { taper: 0.88 });
      g.blob(s * 1.02, 2.1, 0, [0.2, 0.24, 0.2], '#b79cff', { seg: 8, am: 0, em: 0.5, gl: 1 });
      sembol(g, 'ay', s * 1.02, 1.2, 0.225, 0.13, '#cdb8ff', { em: 0.7 });
    }
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * PI,
        b = ((i + 1) / 9) * PI;
      g.rod([C(a) * 1.02, 1.85 + S(a) * 0.72, 0], [C(b) * 1.02, 1.85 + S(b) * 0.72, 0], 0.17, 0.17, 7, i % 2 ? c : '#6d6386');
    }
    return g;
  });
/** taş halka: rüzgâr burada döner */
export const hortumTas = z =>
  memo('hortumt' + z, () => {
    const g = G(),
      [a, b] = tasR(z);
    g.cyl(0, -0.2, 0, 1.55, 1.45, 0.3, 16, a, { top: '#dceee8' });
    for (let i = 0; i < 26; i++) {
      const t = (i / 26) * 11,
        u = ((i + 1) / 26) * 11,
        r = 0.12 + i * 0.045,
        q = r + 0.045;
      g.rod([S(t) * r, 0.11, C(t) * r], [S(u) * q, 0.11, C(u) * q], 0.035, 0.035, 5, '#38b8b0', { em: 0.2 });
    }
    for (let i = 0; i < 7; i++) {
      const t = (i / 7) * 6.283;
      g.blob(S(t) * 1.75, 0.25, C(t) * 1.75, [0.2, 0.42 + (i % 3) * 0.1, 0.2], b, { seg: 7, am: 0.15, seed: i });
      g.blob(S(t) * 1.68, 0.46, C(t) * 1.68, 0.07, '#7ff0e0', { seg: 6, am: 0, em: 0.5 });
    }
    return g;
  });
export const HORTUM_K = Array.from({ length: 7 }, (_, i) => [S((i / 7) * 6.283) * 1.75, C((i / 7) * 6.283) * 1.75, 0.16]);
export const gulDirek = () =>
  memo('guldirek', () => {
    const g = G();
    g.cyl(0, -0.2, 0, 0.42, 0.36, 0.34, 9, '#a59a94');
    g.rod([0, 0.1, 0], [0, 2.3, 0], 0.09, 0.07, 8, '#8a5f42');
    g.rod([0, 2.2, -0.1], [0, 2.2, 0.26], 0.06, 0.05, 8, '#6a4530');
    g.blob(0, 2.42, 0, 0.11, '#f3c25a', { seg: 8, am: 0, gl: 0.8 });
    g.rod([0, 0.75, 0.05], [0.42, 0.42, 0.05], 0.03, 0.03, 5, '#d9c08a');
    return g;
  });
export const gulCark = () =>
  memo('gulcark', () => {
    const g = G(),
      K = ['#e8443a', '#ffd15c', '#2f9a8f', '#ff8f5a', '#5aa0e0', '#f59fbb'];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.283,
        f = (r, t, z) => [S(a + t) * r, C(a + t) * r, z],
        p = [f(0.08, 0, 0.03), f(0.5, 0.5, 0.16), f(0.88, 0.32, 0.12), f(0.86, 0, 0)];
      g.face(p, K[i], { gl: 0.3 });
      g.face([...p].reverse(), K[i], { gl: 0.3 });
    }
    g.blob(0, 0, 0.1, 0.1, '#f3c25a', { seg: 8, am: 0, gl: 1 });
    return g;
  });
export const tasKapi = z =>
  memo('taskapi' + z, () => {
    const g = G(),
      [a, b] = tasR(z);
    g.box(0, -0.1, 0, 2.15, 1.95, 0.34, a, { taper: 0.95 });
    for (const s of [-1, 1]) g.box(s * 0.92, 0, 0.17, 0.12, 1.75, 0.07, b);
    g.box(0, 1.6, 0.17, 1.9, 0.12, 0.07, b);
    for (let i = 0; i < 14; i++) {
      const t = (i / 14) * 7.5,
        u = ((i + 1) / 14) * 7.5;
      g.rod(
        [S(t) * (0.06 + i * 0.03), 0.9 + C(t) * (0.06 + i * 0.03), 0.19],
        [S(u) * (0.09 + i * 0.03), 0.9 + C(u) * (0.09 + i * 0.03), 0.19],
        0.03,
        0.03,
        5,
        '#38b8b0',
        { em: 0.25 },
      );
    }
    return g;
  });
export const DUZ_RENK = ['#ff6b5e', '#ffd15c', '#5fd08a', '#6fb4ff'];
/** ışıklı ezgi kutusu: dört renkli küre, bakır sarmal */
export const duzenek = () =>
  memo('duzenek', () => {
    const g = G();
    g.box(0, -0.1, 0, 2.0, 0.25, 0.95, '#6a5a6a', { taper: 0.94 });
    g.box(0, 0.14, 0, 1.8, 0.78, 0.72, '#8a5f42', { taper: 0.96 });
    g.box(0, 0.9, 0, 1.92, 0.1, 0.84, '#c98f3f', { gl: 0.8 });
    g.box(0, 0.24, 0.36, 1.6, 0.52, 0.03, '#5e4438');
    for (let i = 0; i < 4; i++) {
      const x = -0.63 + i * 0.42;
      g.cyl(x, 0.99, 0, 0.13, 0.1, 0.1, 9, '#c98f3f', { gl: 0.8 });
      g.rod([x, 0.5, 0.36], [x, 0.5, 0.4], 0.11, 0.11, 10, '#c98f3f', { gl: 0.8 });
      g.blob(x, 0.5, 0.41, [0.075, 0.075, 0.03], DUZ_RENK[i], { seg: 9, am: 0, em: 0.15 });
    }
    for (const s of [-1, 1])
      for (let i = 0; i < 9; i++) {
        const t = i * 1.2,
          u = t + 1.2;
        g.rod([s * 0.82 + S(t) * 0.09, 1.0 + i * 0.06, C(t) * 0.09], [s * 0.82 + S(u) * 0.09, 1.06 + i * 0.06, C(u) * 0.09], 0.02, 0.02, 5, '#e08a4a', { gl: 1 });
      }
    for (const s of [-1, 1]) g.blob(s * 0.82, 1.6, 0, 0.09, '#fff0c0', { seg: 8, am: 0, em: 0.3 });
    return g;
  });
export const ampul = i =>
  memo('ampul' + i, () => {
    const g = G();
    g.blob(0, 0.15, 0, [0.15, 0.17, 0.15], DUZ_RENK[i], { seg: 12, am: 0, gl: 1, em: 0.12 });
    return g;
  });
export const ampulY = i =>
  memo('ampuly' + i, () => {
    const g = G();
    g.blob(0, 0.15, 0, [0.17, 0.19, 0.17], DUZ_RENK[i], { seg: 12, am: 0, gl: 1, em: 0.95 });
    return g;
  });
export const KANDIL_S = ['ay', 'yildiz', 'balik', 'yaprak', 'gunes'];
const KR = { ay: '#a9b8ff', yildiz: '#ffe07a', balik: '#7fd0f0', yaprak: '#8fd06a', gunes: '#ffb04a' };
export const kandilTas = k =>
  memo('kandilt' + k, () => {
    const g = G();
    g.cyl(0, -0.2, 0, 0.46, 0.4, 0.34, 9, '#8a7f86');
    g.box(0, 0.12, 0, 0.5, 0.95, 0.5, '#b3a698', { taper: 0.86 });
    g.box(0, 1.05, 0, 0.62, 0.12, 0.62, '#8a7f86');
    g.lathe(
      [
        [0.1, 1.16],
        [0.3, 1.28],
        [0.34, 1.42],
        [0.28, 1.4],
        [0.001, 1.3],
      ],
      12,
      '#c98f3f',
      { gl: 0.8 },
    );
    for (const s of [1, -1]) {
      const q = G();
      sembol(q, k, 0, 0.62, 0.243, 0.17, KR[k], { em: 0.25 });
      g.add(q, { ry: s > 0 ? 0 : PI });
    }
    return g;
  });
/** büyük ana kandil: ateş buradan alınır */
export const anaKandil = () =>
  memo('anakandil', () => {
    const g = G();
    g.cyl(0, -0.2, 0, 0.8, 0.7, 0.32, 12, '#8a7f86');
    g.cyl(0, 0.12, 0, 0.3, 0.24, 0.6, 10, '#b3a698');
    g.lathe(
      [
        [0.2, 0.7],
        [0.62, 0.86],
        [0.78, 1.12],
        [0.68, 1.1],
        [0.001, 0.92],
      ],
      14,
      '#b8772f',
      { gl: 0.8 },
    );
    for (let i = 0; i < 5; i++) {
      const a = i * 1.256;
      g.rod([S(a) * 0.4, 0.98, C(a) * 0.4], [-S(a) * 0.2, 1.2, -C(a) * 0.2], 0.05, 0.045, 5, '#6a4a3a');
    }
    return g;
  });
export const aynaAyak = () =>
  memo('aynaayak', () => {
    const g = G();
    g.cyl(0, -0.2, 0, 0.5, 0.42, 0.34, 10, '#8a7f86');
    g.cyl(0, 0.12, 0, 0.16, 0.12, 0.66, 9, '#b8772f', { gl: 0.7 });
    return g;
  });
/** dönen ayna başı: yüzü +z */
export const aynaBas = () =>
  memo('aynabas', () => {
    const g = G();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.283,
        b = ((i + 1) / 16) * 6.283;
      g.rod([S(a) * 0.42, C(a) * 0.42, 0], [S(b) * 0.42, C(b) * 0.42, 0], 0.06, 0.06, 6, '#e0a84a', { gl: 1 });
    }
    g.blob(0, 0, 0, [0.4, 0.4, 0.045], '#dff4ff', { seg: 16, am: 0, gl: 1, em: 0.3 });
    g.blob(0, 0, -0.05, [0.38, 0.38, 0.04], '#8a5f42', { seg: 14, am: 0 });
    g.blob(0, 0.5, 0, 0.08, '#e8443a', { seg: 7, am: 0, gl: 1 });
    return g;
  });
export const billur = k =>
  memo('billur' + k, () => {
    const g = G(),
      c = k ? ['#ffe9a0', '#fff8e0'] : ['#f6b7d0', '#fff0f6'],
      e = k ? 0.75 : 0.3;
    g.cyl(0, -0.2, 0, 0.6, 0.5, 0.4, 9, '#8a7f86');
    for (const [x, z, h, r] of [
      [0, 0, 1.25, 0.24],
      [0.25, 0.1, 0.75, 0.15],
      [-0.22, 0.14, 0.85, 0.16],
      [0.05, -0.24, 0.65, 0.14],
    ]) {
      g.rod([x * 0.7, 0.15, z * 0.7], [x * 1.2, h * 0.78, z * 1.2], r * 0.8, r, 6, c[0], { em: e, gl: 1, flat: 1 });
      g.rod([x * 1.2, h * 0.78, z * 1.2], [x * 1.4, h + 0.12, z * 1.4], r, 0.01, 6, c[1], { em: e, gl: 1, flat: 1 });
    }
    return g;
  });
/** yol kenarının dev semaveri */
export const semaver = () =>
  memo('semaverb', () => {
    const g = G(),
      p = { gl: 1 };
    g.cyl(0, -0.2, 0, 1.0, 0.92, 0.32, 14, '#a59a94');
    for (let i = 0; i < 4; i++) {
      const a = i * 1.571 + 0.785;
      g.blob(S(a) * 0.5, 0.2, C(a) * 0.5, [0.13, 0.13, 0.13], '#b8772f', { seg: 8, am: 0, ...p });
    }
    g.lathe(
      [
        [0.42, 0.24],
        [0.5, 0.34],
        [0.3, 0.52],
        [0.36, 0.66],
        [0.74, 0.95],
        [0.82, 1.35],
        [0.7, 1.75],
        [0.5, 1.92],
        [0.56, 2.0],
        [0.4, 2.06],
        [0.3, 2.2],
      ],
      18,
      '#e2a03f',
      p,
    );
    for (const h of [0.95, 1.7]) g.cyl(0, h, 0, h < 1 ? 0.77 : 0.75, h < 1 ? 0.78 : 0.73, 0.06, 18, '#b8772f', p);
    for (const s of [-1, 1]) {
      let q = null;
      for (let i = 0; i <= 7; i++) {
        const a = (i / 7) * PI,
          v = [s * (0.72 + S(a) * 0.3), 1.62 - (i / 7) * 0.5, 0];
        if (q) g.rod(q, v, 0.05, 0.05, 6, '#8a4a2e');
        q = v;
      }
    }
    g.rod([0, 0.98, 0.66], [0, 0.94, 1.05], 0.07, 0.055, 8, '#b8772f', p);
    g.rod([0, 0.94, 1.0], [0, 0.76, 1.05], 0.05, 0.045, 8, '#b8772f', p);
    g.rod([-0.1, 1.08, 0.9], [0.1, 1.08, 0.9], 0.03, 0.03, 6, '#8a4a2e');
    g.rod([0, 0.98, 0.9], [0, 1.08, 0.9], 0.025, 0.025, 6, '#b8772f', p);
    // tepesinde demlik
    g.lathe(
      [
        [0.2, 2.18],
        [0.36, 2.3],
        [0.36, 2.5],
        [0.2, 2.64],
        [0.001, 2.68],
      ],
      14,
      '#fff4dc',
      { gl: 0.7 },
    );
    g.blob(0, 2.73, 0, 0.06, '#e8443a', { seg: 7, am: 0 });
    g.rod([0.3, 2.36, 0], [0.6, 2.56, 0], 0.06, 0.035, 7, '#fff4dc', { gl: 0.7 });
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047;
      g.blob(S(a) * 0.345, 2.4, C(a) * 0.345, [0.05, 0.05, 0.05], i % 2 ? '#e8443a' : '#3a93e0', { seg: 6, am: 0 });
    }
    return g;
  });
export const adacik = z =>
  memo('adacik' + z, () => {
    const g = G(),
      [a, b, y] = tasR(z);
    g.lathe(
      [
        [2.5, -2.4],
        [2.2, -0.6],
        [1.95, 0.05],
        [1.8, 0.34],
        [0.001, 0.36],
      ],
      13,
      a,
      { wob: (h, a) => 1 + S(a * 3 + h * 2.1) * 0.05 + S(a * 7 + h) * 0.03 },
    );
    g.cyl(0, 0.3, 0, 1.75, 1.55, 0.09, 14, y === '#f7fbff' ? y : '#8fc46a');
    for (let i = 0; i < 6; i++) {
      const t = i * 1.05 + 0.4;
      g.blob(S(t) * 1.75, 0.18, C(t) * 1.75, [0.34, 0.3, 0.3], i % 2 ? b : a, { seg: 7, am: 0.2, seed: i });
    }
    return g;
  });
export const buzDisk = (v = 0) =>
  memo('buzdisk' + v, () => {
    const g = G();
    g.cyl(0, -0.16, 0, 0.86, 0.94, 0.24, 7 + v, '#bfe8fb', { gl: 1, em: 0.08, flat: 1, top: '#eefaff' });
    g.blob(0.3, 0.09, 0.2, [0.25, 0.04, 0.2], '#ffffff', { seg: 8, am: 0.2, seed: v });
    return g;
  });
/** suyun kıyısındaki kırağı taşı: buz hünerinin yeri */
export const kiragi = () =>
  memo('kiragi', () => {
    const g = G();
    g.blob(0, 0.3, 0, [0.42, 0.72, 0.3], '#a9b4c4', { seg: 9, am: 0.14, c2: '#6d7890' });
    for (let i = 0; i < 3; i++) {
      const a = i * 1.047;
      g.rod([S(a) * 0.22, 0.55 + C(a) * 0.22, 0.31], [-S(a) * 0.22, 0.55 - C(a) * 0.22, 0.31], 0.024, 0.024, 5, '#e6f8ff', { em: 0.6 });
    }
    g.blob(0, 0.95, 0, [0.26, 0.09, 0.2], '#f4fbff', { seg: 8, am: 0.2 });
    return g;
  });
export const kova = () =>
  memo('kovak', () => {
    const g = G();
    g.cyl(0, 0, 0, 0.24, 0.3, 0.36, 12, '#a8703f', { top: '#7a4a2e' });
    for (const y of [0.07, 0.27]) g.cyl(0, y, 0, 0.27 + y * 0.12, 0.28 + y * 0.12, 0.04, 12, '#5f6b7a', { gl: 0.7 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * PI,
        b = ((i + 1) / 6) * PI;
      g.rod([C(a) * 0.3, 0.34 + S(a) * 0.3, 0], [C(b) * 0.3, 0.34 + S(b) * 0.3, 0], 0.018, 0.018, 5, '#5f6b7a', { gl: 0.7 });
    }
    g.blob(0, 0.42, 0, [0.2, 0.13, 0.2], '#ffd15c', { seg: 9, am: 0.18, em: 0.3, gl: 1 });
    return g;
  });
/** kazı yeri: çatlamış toprak, çapraz iki dal */
export const kazi = () =>
  memo('kazi', () => {
    const g = G();
    g.blob(0, 0, 0, [0.7, 0.16, 0.6], '#8f6a4a', { seg: 10, am: 0.2 });
    for (const s of [-1, 1]) g.rod([-0.36 * s, 0.13, -0.28], [0.36 * s, 0.17, 0.28], 0.045, 0.04, 6, '#d9c08a');
    return g;
  });
