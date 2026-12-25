// Bulut Yaylası'nın eşyaları: ahşap yayla evi, varagele, seyir terası, şelale, dere. Ön yüz +z yönüdür
import * as THREE from 'three';
import { Geo, rng, mixc } from '../kit.js';
import { memo, win } from '../props.js';
import { kemer } from '../yore.js';
import { kuleBasi, sark, halat } from './esya.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  T2 = PI * 2,
  G = () => new Geo();
const A1 = '#9a6a44',
  A2 = '#7a5036',
  A3 = '#b98a5c',
  TS = ['#a4a8a2', '#8f9692', '#b6b9b0'],
  AC = '#c9965f';
/** iki eğimli pedavra çatı: taş ağırlıklı, saçaklı */
const cati = (g, w, d, y, H, c = '#7f6a58', c2 = '#5f4f46', n = 5) => {
  const X = w / 2 + 0.55,
    Z = d / 2 + 0.6;
  for (const s of [-1, 1])
    for (let j = 0; j < n; j++) {
      const t = j / n,
        u = (j + 1.12) / n,
        P = (q, dy) => [s * X * (1 - q), y + H * q + dy];
      const [xa, ya] = P(t, 0.1),
        [xb, yb] = P(Math.min(1, u), 0.04),
        cc = j % 2 ? c : mixc(c, c2, 0.4),
        K = [
          [xa, ya, -Z],
          [xa, ya, Z],
          [xb, yb, Z],
          [xb, yb, -Z],
        ];
      g.face(s > 0 ? [...K].reverse() : K, cc, { ao: [0.8, 0.8, 1, 1] });
      const e = [
        [xa, ya - 0.1, Z],
        [xa, ya, Z],
        [xa, ya, -Z],
        [xa, ya - 0.1, -Z],
      ];
      g.face(s > 0 ? [...e].reverse() : e, c2);
    }
  for (const s of [-1, 1]) {
    const K = [
      [-X + 0.55, y, s * (d / 2)],
      [X - 0.55, y, s * (d / 2)],
      [0, y + H - 0.12, s * (d / 2)],
    ];
    g.face(s > 0 ? K : [...K].reverse(), A1);
    for (const q of [-1, 1]) g.rod([q * X, y + 0.04, s * Z], [0, y + H + 0.04, s * Z], 0.07, 0.07, 4, c2);
  }
  for (const s of [-1, 1]) {
    const K = [
      [0, y + H + 0.02, s * Z],
      [s * X, y + 0.02, s * Z],
      [s * X, y + 0.02, -s * Z],
      [0, y + H + 0.02, -s * Z],
    ];
    g.face(K, c2, { ao: [0.55, 0.55, 0.55, 0.55] });
  }
  g.box(0, y + H + 0.02, 0, 0.3, 0.14, d + 1.3, c2);
};
/** yayla evi: taş altlık, kalın tahta gövde, balkonlu ön yüz */
export const yaylaEv = (o = {}) =>
  memo('yaylaEv' + JSON.stringify(o), () => {
    const { seed = 1, w = 5.4, d = 4.4, kapi = '#b8443a', kat = 1 } = o,
      g = G(),
      r = rng(seed + 17),
      h0 = 0.95,
      h = 2.5,
      Z = d / 2;
    g.box(0, -0.9, 0, w + 0.2, h0 + 0.9, d + 0.2, TS[1], { top: TS[2] });
    for (let i = 0; i < 34; i++) {
      const s = i % 4,
        U = s < 2 ? w : d,
        u = (r() - 0.5) * (U - 0.4),
        v = 0.05 + r() * (h0 - 0.35),
        q = (s < 2 ? Z : w / 2) + 0.12,
        [x, z, a] = s === 0 ? [u, q, 0] : s === 1 ? [u, -q, 0] : s === 2 ? [q, u, PI / 2] : [-q, u, PI / 2];
      g.box(x, v, z, 0.45 + r() * 0.3, 0.26, 0.1, TS[(r() * 3) | 0], { ry: a });
    }
    const N = 7;
    for (let j = 0; j < N; j++) g.box(0, h0 + (j * h) / N, 0, w - (j % 2) * 0.05, h / N - 0.03, d - (j % 2) * 0.05, j % 2 ? A1 : mixc(A1, A2, 0.35), { ao: 0.86 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) for (let j = 0; j < 4; j++) g.box((x * w) / 2, h0 + 0.1 + j * 0.64, z * Z, 0.34, 0.26, 0.34, A3);
    // ön balkon ve merdiven
    g.box(0, h0 - 0.16, Z + 0.62, w, 0.16, 1.25, A3);
    for (const x of [-w / 2 + 0.12, -w / 6, w / 6, w / 2 - 0.12]) {
      g.box(x, -0.6, Z + 1.14, 0.14, h0 + 0.5, 0.14, A2);
      g.box(x, h0, Z + 1.14, 0.12, h - 0.1, 0.12, A2);
    }
    for (const [a, b] of [
      [-w / 2 + 0.12, -w / 6],
      [w / 6, w / 2 - 0.12],
    ]) {
      g.box((a + b) / 2, h0 + 0.72, Z + 1.14, b - a, 0.08, 0.1, A3);
      for (let i = 1; i < 5; i++) g.box(a + ((b - a) * i) / 5, h0, Z + 1.14, 0.05, 0.74, 0.05, AC);
    }
    for (let i = 0; i < 4; i++) g.box(0, -0.3, Z + 1.35 + (3 - i) * 0.28, 1.3, 0.3 + (i + 1) * (h0 / 4) - 0.04, 0.3, TS[i % 3]);
    kemer(g, 0, h0 + 0.02, Z + 0.02, 0.95, 1.85, 0, { kapi, fr: A3 });
    win(g, -w / 3, h0 + 0.8, Z + 0.03, 0.72, 0.85, 0, { shut: kapi, fr: A3, fl: 1 });
    win(g, w / 3, h0 + 0.8, Z + 0.03, 0.72, 0.85, 0, { shut: kapi, fr: A3, fl: 1 });
    win(g, w / 2 + 0.03, h0 + 0.8, 0, 0.7, 0.8, PI / 2, { fr: A3, shut: kapi });
    win(g, -w / 2 - 0.03, h0 + 0.8, 0, 0.7, 0.8, -PI / 2, { fr: A3, shut: kapi });
    win(g, 0, h0 + 0.9, -Z - 0.03, 0.7, 0.8, PI, { fr: A3 });
    let y = h0 + h;
    if (kat) {
      g.box(0, y, 0.1, w * 0.62, 0.1, d + 0.3, A3);
    }
    cati(g, w + 0.2, d + 1.2, y, 1.7, ['#8a7462', '#7f6a58', '#6f6a60'][seed % 3]);
    win(g, 0, y + 0.45, d / 2 + 0.64, 0.6, 0.6, 0, { fr: A3 });
    g.box(w * 0.27, y + 0.5, -d * 0.2, 0.6, 1.7, 0.6, TS[0]).box(w * 0.27, y + 2.2, -d * 0.2, 0.76, 0.14, 0.76, TS[2]);
    // çatı ağırlık taşları
    for (let i = 0; i < 8; i++) {
      const s = i % 2 ? 1 : -1,
        t = 0.2 + r() * 0.5;
      g.blob(s * (w / 2 + 0.6) * (1 - t), y + 1.7 * t + 0.16, (r() - 0.5) * d, [0.16, 0.1, 0.14], TS[i % 3], { seg: 6, rows: 4, am: 0.1 });
    }
    // duvara asılı bakraç ve mısır dizisi
    for (let i = 0; i < 5; i++) g.blob(-w / 2 + 0.55, h0 + 1.9 - i * 0.13, Z + 0.1, [0.07, 0.1, 0.07], '#f0b83a', { seg: 5, rows: 4, am: 0 });
    return g;
  });
/** taş mandıra: yarı toprağa gömülü, çim çatılı */
export const mandira = () =>
  memo('mandira', () => {
    const g = G(),
      r = rng(9),
      w = 6,
      d = 4.8,
      h = 2.6;
    g.box(0, -0.9, 0, w, h + 0.9, d, TS[1], { top: TS[2] });
    for (let i = 0; i < 80; i++) {
      const s = i % 4,
        U = s < 2 ? w : d,
        u = (r() - 0.5) * (U - 0.5),
        q = (s < 2 ? d : w) / 2 + 0.03,
        [x, z, a] = s === 0 ? [u, q, 0] : s === 1 ? [u, -q, 0] : s === 2 ? [q, u, PI / 2] : [-q, u, PI / 2];
      g.box(x, 0.02 + r() * (h - 0.36), z, 0.4 + r() * 0.4, 0.28, 0.09, TS[(r() * 3) | 0], { ry: a });
    }
    kemer(g, -1, 0.02, d / 2 + 0.06, 1.2, 1.95, 0, { kapi: '#4f7f5a', fr: '#d8d4c4' });
    win(g, 1.4, 0.9, d / 2 + 0.08, 0.8, 0.8, 0, { fr: A3, shut: '#4f7f5a' });
    for (const s of [-1, 1]) win(g, s * (w / 2 + 0.06), 1, 0, 0.6, 0.6, (s * PI) / 2, { fr: A3 });
    g.lathe(
      [
        [4.2, h - 0.12, '#6f5a44'],
        [4.25, h + 0.1, '#7fb850'],
        [3.2, h + 0.62, '#8fc85a'],
        [1.6, h + 0.98, '#9cd465'],
        [0.001, h + 1.08, '#9cd465'],
      ],
      16,
      '#8fc85a',
      {
        wob: a => {
          const k = Math.max(Math.abs(S(a)) * 0.84, Math.abs(C(a)));
          return 0.82 / k;
        },
      },
    );
    for (let i = 0; i < 14; i++) {
      const a = r() * T2,
        q = r() * 2.6;
      g.blob(S(a) * q, h + 0.98 - q * 0.14, C(a) * q, 0.09, ['#ffffff', '#ffd54a', '#b48cff'][i % 3], { seg: 5, rows: 4, am: 0 });
    }
    g.box(1.9, h + 0.4, -1.2, 0.55, 1.4, 0.55, TS[0]);
    // kapı önünde tekerlek peynirler
    g.box(2.2, 0, d / 2 + 0.7, 1.5, 0.5, 0.7, A3);
    for (let i = 0; i < 3; i++) g.cyl(1.75 + i * 0.44, 0.5, d / 2 + 0.7, 0.2, 0.2, 0.17, 10, '#f6dd8a', { top: '#fbe9ae' });
    return g;
  });
/** ahşap yayla feneri: taş kaide, pedavra kaplı gövde, tepede çan */
export const yaylaKule = () =>
  memo('yaylaKule', () => {
    const g = G(),
      R = t => 2.1 - 0.75 * t,
      H = 7.6;
    g.cyl(0, -1.2, 0, 2.9, 2.6, 2.4, 10, TS[1], { top: TS[2] });
    for (let i = 0; i < 26; i++) {
      const a = (i / 13) * T2 + (i > 12 ? 0.24 : 0);
      g.box(S(a) * 2.68, i > 12 ? 0.6 : 0.1, C(a) * 2.68, 0.8, 0.42, 0.2, TS[i % 3], { ry: a });
    }
    for (let i = 0; i < 9; i++) {
      const a = i / 9;
      g.cyl(0, 1.2 + H * a, 0, R(a) + 0.12, R(a + 0.111), H / 9 + 0.04, 8, i % 2 ? A1 : mixc(A1, A2, 0.5), { cap: false, flat: 1 });
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * T2;
      g.rod([S(a) * 2.16, 1.2, C(a) * 2.16], [S(a) * 1.4, 1.2 + H, C(a) * 1.4], 0.09, 0.07, 5, A3);
    }
    g.cyl(0, 5.1, 0, 2.35, 2.35, 0.12, 8, A3);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * T2;
      g.rod([S(a) * 2.25, 5.2, C(a) * 2.25], [S(a) * 2.25, 5.8, C(a) * 2.25], 0.035, 0.035, 4, A2);
    }
    g.lathe(
      [
        [2.31, 5.76],
        [2.31, 5.86],
        [2.18, 5.86],
      ],
      16,
      A3,
    );
    kuleBasi(g, 1.2 + H, 1.36, { ah: A2, tas: A3, cat: '#6f5a4c', cat2: '#8a7462', dir: '#c98a3a' });
    g.box(0, 1.2, 1.98, 1.5, 2.1, 0.4, A3);
    kemer(g, 0, 1.22, 2.2, 0.95, 1.8, 0, { kapi: '#b8443a', fr: AC });
    for (let i = 0; i < 4; i++) g.box(0, -0.2, 2.5 + (3 - i) * 0.32, 1.5, 0.3 + (i + 1) * 0.28, 0.34, TS[i % 3]);
    for (const [a, y] of [
      [1.6, 3],
      [-1.6, 3.4],
      [0, 5.9],
      [PI, 3.6],
      [2.4, 6.2],
      [-2.2, 6.4],
    ]) {
      const q = R((y - 1.2) / H) + 0.08;
      win(g, S(a) * q, y, C(a) * q, 0.44, 0.66, a, { em: 0.7, fr: AC });
    }
    // yana sarkan çan
    g.rod([1.2, 8.3, 0], [2.9, 8.3, 0], 0.07, 0.06, 5, A2).rod([1.4, 7.4, 0], [2.4, 8.25, 0], 0.05, 0.05, 5, A2);
    g.lathe(
      [
        [0.34, 7.45],
        [0.27, 7.6],
        [0.2, 7.95],
        [0.001, 8.08],
      ],
      10,
      '#e0a83a',
      { x: 2.6, gl: 0.9 },
    );
    g.blob(2.6, 7.4, 0, 0.08, '#8a5a2a', { seg: 6, rows: 4, am: 0 });
    return g;
  });
/** diyar girişi: iki kalın direk, oyma üst kiriş, renkli kurdeleler */
export const yaylaKapi = (w = 5.4) =>
  memo('yaylaKapi' + w, () => {
    const g = G(),
      R = ['#c8392f', '#f0c03f', '#2f7f8a', '#8f5fb0', '#fffaf0'];
    for (const s of [-1, 1]) {
      g.box((s * w) / 2, -0.6, 0, 1.0, 1.4, 1.0, TS[0], { top: TS[2] });
      g.cyl((s * w) / 2, 0.8, 0, 0.24, 0.2, 3.3, 8, A1);
      g.rod([(s * w) / 2, 2.9, 0], [(s * w) / 2 - s * 0.95, 4.05, 0], 0.1, 0.1, 5, A2);
    }
    g.box(0, 4.05, 0, w + 1.6, 0.34, 0.42, A3);
    g.box(0, 4.42, 0, w + 0.7, 0.2, 0.32, A1);
    for (let i = 0; i < 9; i++) g.box((i - 4) * 0.58, 4.12, 0.22, 0.26, 0.2, 0.03, i % 2 ? '#c8392f' : '#f0c03f');
    for (let i = 0; i < 14; i++) {
      const x = -w / 2 + 0.5 + (i * (w - 1)) / 13,
        L = 0.7 + ((i * 7) % 5) * 0.12,
        K = [
          [x - 0.06, 4.05, 0.02],
          [x - 0.1, 4.05 - L, 0.1],
          [x + 0.1, 4.05 - L, 0.12],
          [x + 0.06, 4.05, 0.02],
        ];
      g.face(K, R[i % 5]).face([...K].reverse(), R[i % 5]);
    }
    g.lathe(
      [
        [0.26, 3.2],
        [0.2, 3.34],
        [0.14, 3.62],
        [0.001, 3.7],
      ],
      9,
      '#e0a83a',
      { gl: 0.9 },
    ).rod([0, 3.7, 0], [0, 4.05, 0], 0.02, 0.02, 4, A2);
    return g;
  });
/** bulutlara uzanan ahşap seyir terası: w en, d boy; z=0 kıyı, +z boşluk */
export const teras = (w = 6, d = 5) =>
  memo('teras' + w + d, () => {
    const g = G(),
      n = Math.round(d / 0.42);
    for (let i = 0; i < n; i++) g.box(0, -0.14, 0.2 + (i + 0.5) * (d / n), w, 0.13, d / n - 0.03, i % 3 ? A3 : AC);
    for (const x of [-1, 1]) for (const z of [0.6, d - 0.2]) g.rod([x * (w / 2 - 0.3), -0.1, z], [x * (w / 2 - 0.7), -5, z - 1.4], 0.16, 0.2, 6, A2);
    const P = [
      [-w / 2, 0.6],
      [-w / 2, d / 2 + 0.3],
      [-w / 2, d + 0.1],
      [-w / 6, d + 0.1],
      [w / 6, d + 0.1],
      [w / 2, d + 0.1],
      [w / 2, d / 2 + 0.3],
      [w / 2, 0.6],
    ];
    P.forEach(([x, z], i) => {
      g.box(x, -0.14, z, 0.14, 1.16, 0.14, A2);
      if (i) for (const y of [0.45, 0.92]) g.rod([P[i - 1][0], y, P[i - 1][1]], [x, y, z], 0.05, 0.05, 5, A1);
    });
    return g;
  });
/** varagele istasyonu: ahşap çatkı, çark, sahanlık. Halat +z yönüne çıkar */
export const varagele = () =>
  memo('varagele', () => {
    const g = G();
    g.box(0, -0.6, 0, 3.4, 0.8, 3, TS[1], { top: A3 });
    for (const x of [-1.4, 1.4]) for (const z of [-1.2, 1.2]) g.box(x, 0.2, z, 0.2, 3.4, 0.2, A2);
    for (const x of [-1.4, 1.4]) g.rod([x, 0.3, -1.2], [x, 3.4, 1.2], 0.07, 0.07, 5, A1);
    cati(g, 3, 2.6, 3.6, 1.1, '#8a7462', '#5f4f46', 4);
    const c = G()
      .cyl(0, -0.08, 0, 0.72, 0.72, 0.16, 16, A3, { top: AC })
      .lathe(
        [
          [0.72, -0.16],
          [0.84, -0.12],
          [0.84, 0.12],
          [0.72, 0.16],
        ],
        16,
        '#8a8f94',
        { gl: 0.6 },
      );
    g.add(c, { y: 2.9, z: 0.4, rz: PI / 2 });
    g.rod([-1.4, 2.9, 0.4], [1.4, 2.9, 0.4], 0.07, 0.07, 6, '#6a6f74');
    g.box(1.1, 0.2, -0.8, 0.5, 0.9, 0.5, A1).rod([1.1, 1.1, -0.8], [1.4, 1.6, -0.8], 0.04, 0.04, 5, '#6a6f74');
    return g;
  });
/** varagele hattı: halat ve gidip gelen sepet */
export const varageleHat = (W, a, b, o = {}) => {
  const g = G(),
    P = sark(a, b, 18, o.sark ?? 2.4),
    Q = P.map(p => [p[0], p[1] - 0.25, p[2]]);
  halat(g, P, 0.035, '#5a5a60');
  halat(g, Q, 0.02, '#7a7a80');
  W.mesh(g, 0, 0, 0).castShadow = false;
  const s = G();
  s.rod([0, 0, 0], [0, -0.9, 0], 0.03, 0.03, 4, '#6a6f74').box(0, -0.06, 0, 0.1, 0.16, 0.5, '#8a8f94');
  s.box(0, -1.85, 0, 1.15, 0.12, 0.95, A2);
  for (const x of [-1, 1]) {
    s.box(x * 0.55, -1.75, 0, 0.06, 0.5, 0.95, A3);
    s.box(0, -1.75, x * 0.45, 1.15, 0.5, 0.06, A3);
    for (const z of [-1, 1]) s.rod([x * 0.52, -1.3, z * 0.42], [0, -0.9, 0], 0.02, 0.02, 4, '#8a6a4a');
  }
  s.blob(-0.2, -1.42, 0, [0.3, 0.24, 0.3], '#e8d8b0', { seg: 7, rows: 5, am: 0.05 }).blob(0.26, -1.46, 0.1, [0.22, 0.2, 0.22], '#7fb04a', { seg: 7, rows: 5, am: 0.2 });
  const m = W.mesh(s, ...a),
    v = i => P[Math.max(0, Math.min(P.length - 1, i))];
  W.anim.push(t => {
    const k = (0.5 - 0.5 * C(t * 0.11)) * 0.9 + 0.06,
      f = k * (P.length - 1),
      i = Math.floor(f),
      u = f - i,
      [p, q] = [v(i), v(i + 1)];
    m.position.set(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u);
    m.rotation.z = S(t * 1.3) * 0.05;
    m.rotation.x = S(t * 0.9) * 0.04;
  });
};
/** şelale: kaya duvarından dökülen su perdesi, akan köpük çizgileri, dipte serpinti */
export const selale = (W, x, y, z, ry, w, h, o = {}) => {
  const { c = '#a8e4f2', c2 = '#ffffff', n = 16 } = o,
    g = G(),
    p = G(),
    r = rng(w * 10 + h);
  // perde: ortası şişkin, aşağı doğru açılır
  const m = 6;
  for (let i = 0; i < m; i++)
    for (let j = 0; j < 8; j++) {
      const X = (u, v) => (u / m - 0.5) * w * (1 + v * 0.02) + S(u * 2 + v) * 0.04,
        Y = v => h * (1 - v / 8),
        Zz = (u, v) => 0.25 * S((u / m) * PI) + 0.55 * (v / 8) * (v / 8) + 0.06 * S(u * 3 + v * 2),
        K = [
          [X(i, j + 1), Y(j + 1), Zz(i, j + 1)],
          [X(i + 1, j + 1), Y(j + 1), Zz(i + 1, j + 1)],
          [X(i + 1, j), Y(j), Zz(i + 1, j)],
          [X(i, j), Y(j), Zz(i, j)],
        ];
      p.face(K, (i + j) % 3 ? c : mixc(c, '#ffffff', 0.35), { gl: 0.4, em: 0.18 });
    }
  const M = W.mesh(p, x, y, z);
  M.rotation.y = ry;
  M.castShadow = false;
  // akan çizgiler
  g.box(0, -0.5, 0, 0.12, 1, 0.05, c2, { em: 0.5, taper: 0.5 });
  const geo = g.build(),
    L = [];
  for (let i = 0; i < n; i++) {
    const k = new THREE.Mesh(geo, M.material),
      u = (r() - 0.5) * w * 0.9;
    k.scale.set(0.7 + r() * 1.4, 0.8 + r() * 1.6, 1);
    M.add(k);
    L.push({ k, u, f: r(), v: 0.5 + r() * 0.25 });
  }
  const K = G();
  for (let i = 0; i < 9; i++)
    K.blob((r() - 0.5) * w * 1.3, 0, 0.6 + r() * 1.1, [0.5 + r() * 0.4, 0.22, 0.4 + r() * 0.3], '#ffffff', { seg: 7, rows: 4, am: 0.2, em: 0.5, seed: i });
  const kp = W.mesh(K, x, y + 0.05, z);
  kp.rotation.y = ry;
  kp.castShadow = false;
  const bg = [0, 1, 2].map(i => {
    const q = W.glow(x + S(ry) * 1.2 + C(ry) * (i - 1) * w * 0.35, y + 0.8, z + C(ry) * 1.2 - S(ry) * (i - 1) * w * 0.35, '#ffffff', 2.6 + w * 0.4, 0.5);
    q.material.blending = 1;
    return q;
  });
  W.anim.push(t => {
    for (const q of L) {
      const s = (t * q.v + q.f) % 1,
        v = s * s * 0.6 + s * 0.4;
      q.k.position.set(q.u, h * (1 - v), 0.3 * C((q.u / w) * PI) + 0.55 * v * v + 0.04);
    }
    kp.scale.setScalar(1 + S(t * 5) * 0.03);
    bg.forEach((q, i) => {
      q.position.y = y + 0.9 + S(t * 0.8 + i * 2) * 0.25;
    });
  });
};
/** araziye serilen dere: noktalar arası su şeridi; akan ışıltılar taşır */
export const dere = (W, P, w = 1.4, o = {}) => {
  const { c = '#6fcfe0', c2 = '#e8fbff', n = 14, dy = 0.07 } = o,
    L = [];
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b] = P[i],
      [e, f] = P[i + 1],
      k = Math.max(1, Math.round(Math.hypot(e - a, f - b) / 0.8));
    for (let j = 0; j < k; j++) L.push([a + ((e - a) * j) / k, b + ((f - b) * j) / k]);
  }
  L.push(P[P.length - 1]);
  // köşeleri yumuşat
  for (let q = 0; q < 4; q++)
    for (let i = 1; i < L.length - 1; i++) L[i] = [(L[i - 1][0] + L[i][0] * 2 + L[i + 1][0]) / 4, (L[i - 1][1] + L[i][1] * 2 + L[i + 1][1]) / 4];
  const g = G(),
    Y = [],
    N = L.map(([x, z], i) => {
      const [a, b] = L[Math.max(0, i - 1)],
        [e, f] = L[Math.min(L.length - 1, i + 1)],
        l = Math.hypot(e - a, f - b) || 1,
        nx = -(f - b) / l,
        nz = (e - a) / l,
        k = w * (0.85 + 0.2 * S(i * 0.9));
      Y.push(Math.max(W.T.h(x, z), W.T.h(x + nx * k * 0.4, z + nz * k * 0.4), W.T.h(x - nx * k * 0.4, z - nz * k * 0.4)) + dy);
      return [nx * k * 0.5, nz * k * 0.5];
    });
  const nk = (i, s) => [L[i][0] + N[i][0] * s, Y[i] - Math.max(0, Math.abs(s) - 0.9) * 0.6, L[i][1] + N[i][1] * s];
  for (let i = 0; i < L.length - 1; i++)
    for (const [s, t, cc] of [
      [-1.18, -0.86, c2],
      [-0.86, 0, c],
      [0, 0.86, mixc(c, '#2f8fb0', 0.12 + 0.1 * (i % 3))],
      [0.86, 1.18, c2],
    ])
      g.face([nk(i, s), nk(i, t), nk(i + 1, t), nk(i + 1, s)], cc, { gl: 0.75, em: 0.14 });
  const m = W.mesh(g, 0, 0, 0);
  m.castShadow = false;
  const p = G().blob(0, 0, 0, [0.1, 0.03, 0.34], c2, { seg: 6, rows: 4, am: 0, em: 0.4 }).build(),
    R = [];
  for (let i = 0; i < n; i++) {
    const k = new THREE.Mesh(p, m.material);
    W.scene.add(k);
    R.push({ k, f: i / n, s: ((i * 37) % 10) / 10 - 0.45 });
  }
  W.anim.push(t => {
    for (const q of R) {
      const u = ((t * (1.1 / L.length) * 2 + q.f) % 1) * (L.length - 1.01),
        i = Math.floor(u),
        v = u - i,
        a = nk0(i, q.s),
        b = nk0(i + 1, q.s);
      q.k.position.set(a[0] + (b[0] - a[0]) * v, a[1] + (b[1] - a[1]) * v + 0.02, a[2] + (b[2] - a[2]) * v);
      q.k.rotation.y = Math.atan2(b[0] - a[0], b[2] - a[2]);
    }
  });
  const E = L.map((_, i) => [nk(i, -0.6), nk(i, 0.6)]),
    T = [
      [0, 0, 0],
      [0, 0, 0],
    ];
  let w0 = 0;
  // iki geçici dizi: kare başına yer ayrılmaz
  const nk0 = (i, s) => {
    const [a, b] = E[i],
      o = T[(w0 ^= 1)],
      k = s + 0.5;
    for (let j = 0; j < 3; j++) o[j] = a[j] + (b[j] - a[j]) * k;
    return o;
  };
  return L;
};
/** kütük köprü: x boyunca L uzunlukta, hafif bombeli */
export const kutukKopru = (L = 3.6, w = 2.4) =>
  memo('kutukK' + L + w, () => {
    const g = G(),
      n = Math.round(L / 0.34);
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + (i + 0.5) * (L / n);
      g.rod([x, 0.1, -w / 2], [x, 0.1, w / 2], 0.15, 0.15, 6, i % 2 ? A3 : A1);
    }
    for (const s of [-1, 1]) {
      g.rod([-L / 2, 0, s * w * 0.42], [L / 2, 0, s * w * 0.42], 0.16, 0.16, 6, A2);
      for (const x of [-L / 2, 0, L / 2]) g.rod([x, 0, (s * w) / 2], [x, 1, (s * w) / 2], 0.07, 0.06, 5, A2);
      g.rod([-L / 2, 0.95, (s * w) / 2], [L / 2, 0.95, (s * w) / 2], 0.05, 0.05, 5, A3);
    }
    return g;
  });
/** ateş başı: taş halka, çapraz kütükler, oturak kütükler */
export const atesYeri = (R = 2.3) =>
  memo('atesY' + R, () => {
    const g = G();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * T2;
      g.blob(S(a) * 0.62, 0.1, C(a) * 0.62, [0.2, 0.16, 0.18], TS[i % 3], { seg: 6, rows: 4, am: 0.12 });
    }
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * PI;
      g.rod([S(a) * 0.5, 0.05, C(a) * 0.5], [-S(a) * 0.3, 0.42, -C(a) * 0.3], 0.07, 0.06, 5, A2);
    }
    for (let i = 0; i < 3; i++)
      g.lathe(
        [
          [0.2, 0.12, '#ff8a3a'],
          [0.22, 0.3, '#ffb04a'],
          [0.1, 0.66, '#ffe07a'],
          [0.001, 0.92, '#fff6c8'],
        ],
        7,
        '#ffb04a',
        { x: S(i * 2.1) * 0.14, z: C(i * 2.1) * 0.14, em: 1 },
      );
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * T2 + 0.5,
        x = S(a) * R,
        z = C(a) * R;
      g.rod([x - C(a) * 0.62, 0.22, z + S(a) * 0.62], [x + C(a) * 0.62, 0.22, z - S(a) * 0.62], 0.24, 0.24, 8, i % 2 ? A1 : A2);
    }
    return g;
  });
/** çoban çiti: çapraz sırıklı */
export const sirikCit = (n = 3) =>
  memo('sirikC' + n, () => {
    const g = G();
    for (let i = 0; i <= n; i++) {
      const x = (i - n / 2) * 1.5;
      g.rod([x, -0.2, -0.2], [x + 0.06, 1.05, 0.12], 0.06, 0.05, 5, A2).rod([x, -0.2, 0.2], [x + 0.06, 1.05, -0.12], 0.06, 0.05, 5, A2);
    }
    for (const y of [0.45, 0.88]) g.rod([(-n / 2) * 1.5 - 0.3, y, 0], [(n / 2) * 1.5 + 0.3, y + 0.05, 0], 0.055, 0.05, 5, A1);
    return g;
  });
