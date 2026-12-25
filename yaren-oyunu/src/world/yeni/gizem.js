// Gizli yerlerin eşyaları ve yerleşimi: Batık Sarnıç, Dev Çınar Kovuğu, Ayna Mağarası
import * as P from '../props.js';
import * as X from '../props2.js';
import { Geo, rng, mixc } from '../kit.js';
import * as E from './esya.js';
import * as D from './dag.js';
import { isilti } from './masal.js';
const { memo } = P,
  S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  T2 = PI * 2,
  G = () => new Geo();
const iki = (g, K, c, o) => g.face(K, c, o).face([...K].reverse(), c, o);
// ---------------------------------------------------------------- Batık Sarnıç
const M1 = '#b9c4c0',
  M2 = '#8f9f9f',
  TG = '#a8705a',
  TG2 = '#8a5a4c';
/** sarnıç sütunu: 0 düz, 1 gözyaşı bezeli, 2 burmalı, 3 yarım taban taşlı */
const sutun = (v = 0) =>
  memo('sarnS' + v, () => {
    const g = G(),
      H = 6.2,
      r = rng(v + 3);
    g.box(0, -0.9, 0, 1.6, 1.3, 1.6, M2, { top: M1 });
    if (v === 3) g.blob(0, 0.75, 0, [0.95, 0.55, 0.95], '#9fb0a8', { c2: '#6f8480', seg: 9, rows: 6, am: 0.1, flat: 1 });
    else g.cyl(0, 0.4, 0, 0.68, 0.6, 0.3, 12, M1);
    g.lathe(
      [
        [0.54, 0.6, '#7f9a94'],
        [0.52, 1.6, M2],
        [0.5, H * 0.6, M1],
        [0.45, H - 0.7, M1],
      ],
      12,
      M1,
    );
    if (v === 1)
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * T2 + (j % 2) * 0.63,
            q = 0.52 - j * 0.006,
            y = 1.3 + j * 0.68;
          g.blob(S(a) * q, y, C(a) * q, [0.11, 0.2, 0.11], '#d4e0da', { c2: M2, seg: 6, rows: 4, am: 0 });
        }
    if (v === 2)
      for (let k = 0; k < 2; k++)
        for (let i = 0; i < 16; i++) {
          const f = q => [S(q * 0.62 + k * PI) * 0.52, 0.8 + (q / 16) * (H - 1.7), C(q * 0.62 + k * PI) * 0.52];
          g.rod(f(i), f(i + 1), 0.07, 0.07, 4, '#d4e0da');
        }
    g.lathe(
      [
        [0.46, H - 0.7],
        [0.6, H - 0.55],
        [0.52, H - 0.45],
        [0.82, H - 0.1],
      ],
      10,
      '#cdd8d2',
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * T2;
      g.blob(S(a) * 0.68, H - 0.28, C(a) * 0.68, [0.13, 0.2, 0.13], '#dfe8e2', { seg: 5, rows: 4, am: 0 });
    }
    g.box(0, H - 0.1, 0, 1.5, 0.35, 1.5, M1);
    for (let i = 0; i < 4; i++) {
      const a = r() * T2;
      g.blob(S(a) * 0.62, 0.05, C(a) * 0.62, [0.3, 0.12, 0.3], '#5f9a7a', { seg: 6, rows: 4, am: 0.2 });
    }
    return g;
  });
/** tuğla kemer: iki sütun başlığı arasında */
const kemerT = (L = 9) =>
  memo('sarnK' + L, () => {
    const g = G(),
      n = 13,
      r = L / 2 - 0.55,
      p = (q, d, z) => [-C(q) * (r + d), 6.4 + S(q) * (r * 0.62 + d), z];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI,
        b = ((i + 1) / n) * PI,
        c = i % 2 ? TG : '#c9b8a4';
      for (const s of [1, -1]) {
        const K = [p(b, 0, s * 0.42), p(a, 0, s * 0.42), p(a, 0.62, s * 0.42), p(b, 0.62, s * 0.42)];
        g.face(s > 0 ? K : [...K].reverse(), c);
      }
      g.face([p(a, 0, 0.42), p(b, 0, 0.42), p(b, 0, -0.42), p(a, 0, -0.42)], TG2);
      g.face([p(a, 0.62, -0.42), p(b, 0.62, -0.42), p(b, 0.62, 0.42), p(a, 0.62, 0.42)], TG2);
    }
    return g;
  });
/** duvardaki kör kemer; k=1 olan kandilli */
const nis = (k = 0) =>
  memo('sarnN' + k, () => {
    const g = G(),
      w = 3.4,
      K = (r, z, y0 = 0) => {
        const L = [
          [-r, y0, z],
          [r, y0, z],
        ];
        for (let i = 0; i <= 8; i++) L.push([r * C((PI * i) / 8), 3.4 + r * 0.8 * S((PI * i) / 8), z]);
        return L;
      };
    g.box(0, -0.9, -0.5, 4.8, 7.6, 1, TG2, { top: M2, ao: 0.7 });
    for (let j = 0; j < 7; j++) g.box(0, -0.2 + j * 0.92, 0.01, 4.8, 0.12, 0.06, j % 2 ? TG : '#c9b8a4');
    g.face(K(w / 2 + 0.3, 0.06), '#c9b8a4').face(K(w / 2, 0.08), k ? '#5a4a4a' : '#3f4a54');
    if (k) {
      g.box(0, 0, 0.3, 1.5, 1, 0.5, M2, { top: M1 });
      for (const x of [-0.45, 0, 0.45])
        g.cyl(x, 1, 0.3, 0.08, 0.07, 0.2 + (x ? 0 : 0.14), 6, '#fff2d8').blob(x, 1.3 + (x ? 0 : 0.14), 0.3, [0.05, 0.11, 0.05], '#ffc46a', {
          seg: 5,
          rows: 4,
          am: 0,
          em: 1,
        });
    }
    return g;
  });
/** suda yüzen kandil: nilüfer içinde mum */
const yuzenKandil = () =>
  memo('yuzK', () => {
    const g = G();
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * T2;
      iki(
        g,
        [
          [S(a - 0.3) * 0.12, 0.03, C(a - 0.3) * 0.12],
          [S(a) * 0.42, 0.2, C(a) * 0.42],
          [S(a + 0.3) * 0.12, 0.03, C(a + 0.3) * 0.12],
        ],
        i % 2 ? '#ffd9e4' : '#fff4ea',
        { em: 0.2 },
      );
    }
    return g.cyl(0, 0, 0, 0.09, 0.08, 0.18, 6, '#fff6e0').blob(0, 0.3, 0, [0.05, 0.12, 0.05], '#ffd07a', { seg: 5, rows: 4, am: 0, em: 1 });
  });
export const sarnicKur = W => {
  const Z = [16, 7, -2.6, -11.6, -20.4],
    U = [-16.6, -7, 7, 16.6];
  U.forEach((x, i) =>
    Z.forEach((z, j) => {
      W.put(sutun((i * 2 + j * 3) % 4), x, z, { y: 0, col: 0.95 });
      if (j < 4) W.put(kemerT(9.1), x, (z + Z[j + 1]) / 2, { y: 0, ry: PI / 2 });
      if (i === 0 || i === 2) W.put(kemerT(9.6), x + 4.8, z, { y: 0 });
      if (i === 1 && j !== 2) W.put(kemerT(14), 0, z, { y: 0 });
    }),
  );
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) W.put(nis((i + (s > 0 ? 1 : 0)) % 3 === 0 ? 1 : 0), s * 23, -20.6 + i * 5.1, { y: 0.1, ry: -s * (PI / 2) });
  for (const x of [-17, -11.8, 11.8, 17]) W.put(nis(Math.abs(x) > 14 ? 1 : 0), x, -25, { y: 0.1 });
  for (const x of [-18, -12.6, 12.6, 18]) W.put(nis(0), x, 25, { y: 0.1, ry: PI });
  D.selale(W, 0, 0.75, -24.5, 0, 3, 7.2, { c: '#a8fff0', n: 10 });
  W.put(P.rock(2, '#8f9f9f', '#5f7078', '#5f9a7a'), -2.6, -24.2, { s: 1.3, y: 0.5 });
  W.put(P.rock(3, '#8f9f9f', '#5f7078', '#5f9a7a'), 2.7, -24.2, { s: 1.4, y: 0.5 });
  // ışık kuyuları
  for (const [x, z, a] of [
    [0, 1, 0.17],
    [-12, 1.6, 0.13],
    [12, 1.6, 0.13],
    [0, -19, 0.16],
  ])
    E.huzme(W, x, 0, z, 15, a > 0.15 ? 1.6 : 1, a > 0.15 ? 3.8 : 2.2, '#d8fff4', a);
  // yüzen kandiller
  const r = rng(21),
    q = [];
  for (let i = 0; i < 16; i++) {
    const a = i * 2.4,
      d = 6 + Math.sqrt(i / 16) * 13,
      x = S(a) * d,
      z = 1 + C(a) * d * 1.05;
    if (Math.abs(x) > 20 || Math.abs(z) > 21) continue;
    q.push([x, z, r() * 6]);
  }
  const g = G();
  for (const [x, z, a] of q) g.add(yuzenKandil(), { x, z, ry: a });
  const m = W.mesh(g, 0, 0.02, 0);
  m.castShadow = false;
  W.anim.push(t => {
    m.position.set(S(t * 0.2) * 0.5, 0.02 + S(t * 1.1) * 0.02, C(t * 0.17) * 0.5);
  });
  for (const [x, z] of q.slice(0, 9)) W.glow(x, 0.4, z, '#ffc87a', 1.8, 0.5);
  // ışıklı balıklar halka çizer
  const f = G();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * T2,
      d = 5.6 + (i % 3) * 0.7,
      b = G()
        .blob(0, 0, 0, [0.09, 0.05, 0.26], i % 2 ? '#7ff0ff' : '#ffd98a', { seg: 6, rows: 4, am: 0, em: 0.6 })
        .face(
          [
            [0, 0, -0.2],
            [0.13, 0.01, -0.42],
            [-0.13, 0.01, -0.42],
          ].reverse(),
          '#c8fff4',
          { em: 0.5 },
        );
    f.add(b, { x: S(a) * d, z: C(a) * d, ry: a + PI / 2 });
  }
  const b = W.mesh(f, 0, -0.03, 1);
  b.castShadow = false;
  W.anim.push(t => {
    b.rotation.y = t * 0.16;
  });
  isilti(W, 0, 0.4, 0, 18, 6, 60, '#a8fff0');
};
// ---------------------------------------------------------------- Dev Çınar Kovuğu
const AH = '#a8764c',
  AH2 = '#6f4a34',
  AH3 = '#c99a66';
/** kovuk duvarının kabuk dilimi: yukarı doğru içe eğilen damarlı gövde */
const kabuk = (v = 0) =>
  memo('kabuk' + v, () => {
    const g = G(),
      r = rng(v * 7 + 2),
      n = 9;
    for (let k = 0; k < 4; k++) {
      const x0 = -2.4 + k * 1.6 + (r() - 0.5) * 0.5,
        e = (r() - 0.5) * 1.6,
        p = t => [x0 + S(t * 3 + v + k) * 0.35 + e * t, -1 + t * 15, 0.3 + S(t * 2.2 + k) * 0.35 + t * t * 3.4];
      for (let i = 0; i < n; i++)
        g.rod(p(i / n), p((i + 1) / n), 1.15 - (i / n) * 0.5 + (k % 2) * 0.16, 1.15 - ((i + 1) / n) * 0.5 + (k % 2) * 0.16, 6, [AH, '#97683f', AH2][(k + v) % 3]);
    }
    return g;
  });
/** yerden kalkıp yere inen kök kemeri */
const kokKemer = (L = 7, H = 3.4) =>
  memo('kokK' + L + '_' + H, () => {
    const g = G(),
      n = 10,
      p = t => [(t - 0.5) * L + S(t * 9) * 0.2, S(t * PI) * H - 0.7, S(t * 5) * 0.5];
    for (let i = 0; i < n; i++) g.rod(p(i / n), p((i + 1) / n), 0.62 - S((i / n) * PI) * 0.2, 0.62 - S(((i + 1) / n) * PI) * 0.2, 7, i % 3 ? AH : '#97683f');
    for (let i = 2; i < 8; i++) {
      const [x, y, z] = p(i / 9);
      g.blob(x, y + 0.42, z, [0.5, 0.16, 0.42], '#8fb04a', { c2: '#5f8a3a', seg: 7, rows: 4, am: 0.2 });
      if (i % 2)
        for (let k = 0; k < 4; k++)
          g.blob(x + (k % 2) * 0.05, y - 0.55 - k * 0.32, z, [0.1, 0.17, 0.08], k % 2 ? '#8fb04a' : '#6f9a3f', { seg: 5, rows: 3, am: 0, sway: 0.05 * k });
    }
    return g;
  });
/** duvardaki küçük canlı evleri: yuvarlak kapı, ışıklı pencere, minik balkon */
const minikEv = (v = 0) =>
  memo('minikEv' + v, () => {
    const g = G(),
      c = ['#c8543a', '#3f8f8a', '#d9a03f'][v % 3],
      daire = (x, y, r, z, k = 12) => Array.from({ length: k }, (_, i) => [x + C((i / k) * T2) * r, y + S((i / k) * T2) * r, z]);
    g.blob(0, 0.9, -0.5, [1.25, 1.35, 0.9], AH3, { c2: AH, seg: 9, rows: 7, am: 0.12 });
    g.face(daire(0, 0.75, 0.52, 0.42), '#f6e2ba').face(daire(0, 0.75, 0.42, 0.45), c);
    g.blob(0.22, 0.75, 0.48, 0.05, '#ffd76a', { seg: 5, rows: 4, am: 0 });
    g.face(daire(0.72, 1.35, 0.22, 0.24), '#f6e2ba').face(daire(0.72, 1.35, 0.16, 0.27), '#ffd07a', { em: 0.9 });
    g.box(0, 0.12, 0.62, 1.7, 0.1, 0.8, AH2);
    for (let i = 0; i < 6; i++) g.rod([-0.8 + i * 0.32, 0.2, 0.98], [-0.8 + i * 0.32, 0.55, 0.98], 0.025, 0.025, 4, AH3);
    g.rod([-0.85, 0.55, 0.98], [0.85, 0.55, 0.98], 0.03, 0.03, 4, AH3);
    g.lathe(
      [
        [1.5, 1.75, c],
        [0.8, 2.4, mixc(c, '#ffffff', 0.15)],
        [0.001, 2.75, c],
      ],
      10,
      c,
      { z: -0.4 },
    );
    return g;
  });
/** dev mantar: ışıklı benekler */
const devMantar = (c = '#e2574c', c2 = '#8f2f3a', h = 2.2) =>
  memo('devM' + c + h, () => {
    const g = G(),
      r = rng(Math.round(h * 9));
    g.cyl(0, -0.3, 0, 0.34, 0.22, h + 0.3, 9, '#fff0d8');
    g.lathe(
      [
        [0.001, h + 0.02, '#ffe2c0'],
        [1.3, h - 0.12, '#ffd9b0'],
        [1.38, h + 0.05, c2],
        [1.1, h + 0.55, c],
        [0.55, h + 0.92, c],
        [0.001, h + 1.02, c],
      ],
      14,
      c,
      { em: 0.12 },
    );
    for (let i = 0; i < 8; i++) {
      const a = r() * T2,
        q = 0.25 + r() * 0.8;
      g.blob(S(a) * q, h + 0.98 - q * q * 0.52, C(a) * q, [0.14, 0.07, 0.14], '#fff6d0', { seg: 6, rows: 4, am: 0, em: 0.6 });
    }
    return g;
  });
/** ağacın tepesindeki yaprak halkası ve sarkan fenerler */
const yaprakTavan = () =>
  memo('yapT', () => {
    const g = G(),
      r = rng(61);
    for (let i = 0; i < 34; i++) {
      const a = (i / 34) * T2 * 2,
        q = 13.5 + r() * 6;
      g.blob(S(a) * q, 14 + r() * 3 - (q - 13) * 0.2, C(a) * q, [2.6 + r(), 1.3, 2.6 + r()], i % 3 ? '#8fc04a' : '#c8d85a', {
        c2: '#4f7f34',
        seg: 8,
        rows: 5,
        am: 0.25,
        seed: i,
        sway: 0.05,
      });
    }
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * T2 + 0.2,
        q = 9 + (i % 3) * 2.6,
        y = 5.4 + (i % 4) * 0.9;
      g.rod([S(a) * q, y + 0.3, C(a) * q], [S(a) * (q + 1), 13.6, C(a) * (q + 1)], 0.025, 0.025, 3, '#7f9a4a');
      g.blob(S(a) * q, y, C(a) * q, [0.24, 0.32, 0.24], ['#ffe08a', '#9dffcf', '#ffb0a0'][i % 3], { seg: 8, rows: 6, am: 0, em: 0.85 });
    }
    return g;
  });
export const kovukKur = W => {
  const n = 22;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * T2 + 0.14;
    if (C(a) > 0.985) continue;
    W.put(kabuk(i % 6), S(a) * 23.2, C(a) * 23.2, { y: 0.3, ry: a + PI });
  }
  const t = W.put(yaprakTavan(), 0, 0, { y: 0 });
  if (t?.isMesh) t.castShadow = false;
  for (const [x, z, a, L, H] of [
    [0, 13.2, 0, 8.4, 4],
    [-15.4, 7.4, 1.0, 7, 3.2],
    [15.4, 7.4, -1.0, 7, 3.2],
    [-8, -14.4, 0.7, 7, 3.4],
    [8, -14.4, -0.7, 7, 3.4],
    [-17.6, -8.6, 1.9, 6, 2.6],
    [17.6, -8.6, -1.9, 6, 2.6],
  ]) {
    W.put(kokKemer(L, H), x, z, { ry: a });
    for (const s of [-1, 1]) W.collide(x + s * C(a) * (L / 2 - 0.1), z - s * S(a) * (L / 2 - 0.1), 0.75);
  }
  for (const [x, z, c, d, h] of [
    [-18.6, 2.6, '#e2574c', '#8f2f3a', 2.6],
    [-17.2, 4.4, '#f0b03f', '#a8602f', 1.4],
    [18.6, 2.6, '#7a6fd0', '#3f3a8a', 2.6],
    [17.2, 4.4, '#5fc8c0', '#2f7f8a', 1.4],
    [-12.6, -15.6, '#5fc8c0', '#2f7f8a', 2],
    [12.6, -15.6, '#e2574c', '#8f2f3a', 2],
    [-13.4, 15, '#7a6fd0', '#3f3a8a', 1.8],
    [13.4, 15, '#f0b03f', '#a8602f', 1.8],
  ]) {
    W.put(devMantar(c, d, h), x, z, { col: 0.45 });
    W.glow(x, W.T.h(x, z) + h, z, c, 4, 0.5);
  }
  [
    [-2.3, 3.2, 0],
    [-1.55, 5.4, 1],
    [-0.86, 2.8, 2],
    [0.86, 2.8, 1],
    [1.55, 5.4, 2],
    [2.3, 3.2, 0],
    [-2.7, 6, 1],
    [2.7, 6, 0],
  ].forEach(([a, y, v]) => W.put(minikEv(v), S(a) * 20.9, C(a) * 20.9, { y, ry: a + PI }));
  E.huzme(W, 0, 0.6, 0, 18, 2, 5, '#fff0a8', 0.13);
  E.huzme(W, 0, 2, -15, 16, 1.2, 2.8, '#fff0a8', 0.12);
  W.scatter(26, (x, z, r) => W.put(X.egrelti((r() * 3) | 0), x, z, { s: 0.8 + r() * 0.7, ry: r() * 6 }), { r1: 20, pd: 1.8 });
  W.scatter(18, (x, z, r) => W.put(P.mushroom(['#7ff0d0', '#ffb05a', '#c98cff'][(r() * 3) | 0]), x, z, { s: 0.5 + r() * 0.5 }), { r1: 20, pd: 1.8 });
  W.scatter(8, (x, z, r) => W.put(X.yosunTas(1 + r() * 0.8, (r() * 3) | 0), x, z, { ry: r() * 6, col: 0.6 }), { r1: 19, pd: 2.4 });
  isilti(W, 0, 1, 0, 17, 9, 90, '#f0ff9a', { s: 0.24 });
};
// ---------------------------------------------------------------- Ayna Mağarası
/** ayna taşı: uzun sekizgen yüz, içinde gök renkleri */
const aynaTas = (v = 0, h = 4) =>
  memo('aynaT' + v + '_' + h, () => {
    const g = G(),
      w = h * 0.24,
      K = (q, z) => [
        [-w * q, 0.1, z],
        [w * q, 0.1, z],
        [w * q * 1.1, h * 0.72 * q, z],
        [w * q * 0.5, h * q, z],
        [-w * q * 0.6, h * 0.94 * q, z],
        [-w * q * 1.1, h * 0.62 * q, z],
      ],
      A = K(1, 0.2),
      B = K(1, -0.2),
      R = [
        ['#d8ecff', '#7f9ff0', '#5f6fd0'],
        ['#f0e0ff', '#a88cf0', '#6f5fc8'],
        ['#d8fff4', '#7fd8e0', '#4f8fc0'],
      ][v % 3];
    for (let i = 0; i < 6; i++) g.face([A[i], B[i], B[(i + 1) % 6], A[(i + 1) % 6]], R[1], { gl: 1, em: 0.15 });
    for (const s of [1, -1]) {
      const F = K(0.92, s * 0.215);
      g.face(s > 0 ? A : [...B].reverse(), '#ffffff', { gl: 1 });
      const f = q => (s > 0 ? q : [...q].reverse());
      g.face(f([F[0], F[1], F[2], F[5]]), R[0], { gl: 1, em: 0.3, cs: [R[2], R[2], R[0], R[1]] });
      g.face(f([F[5], F[2], F[3], F[4]]), R[0], { gl: 1, em: 0.35 });
      for (const u of [-0.3, 0.15])
        g.face(
          f([
            [w * u, h * 0.2, s * 0.225],
            [w * (u + 0.14), h * 0.2, s * 0.225],
            [w * (u + 0.62), h * 0.72, s * 0.225],
            [w * (u + 0.48), h * 0.72, s * 0.225],
          ]),
          '#ffffff',
          { em: 0.55, gl: 1 },
        );
    }
    return g;
  });
/** dipteki büyük yuvarlak ayna: gümüş çerçeve, içinde dönen gök */
const buyukAyna = () =>
  memo('buyukA', () => {
    const g = G(),
      n = 28,
      R = 3.7,
      y = 4.1,
      p = (a, r, z) => [C(a) * r, y + S(a) * r, z];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * T2,
        b = ((i + 1) / n) * T2,
        c = i % 2 ? '#e8eeff' : '#a8b4e8';
      g.face([p(a, R, 0.3), p(a, R + 0.55, 0.12), p(b, R + 0.55, 0.12), p(b, R, 0.3)], c, { gl: 1 });
      g.face([p(a, R + 0.55, 0.12), p(a, R + 0.55, -0.5), p(b, R + 0.55, -0.5), p(b, R + 0.55, 0.12)], '#8f9ad8');
      for (let k = 0; k < 4; k++) {
        const q = ['#fff8ff', '#c8d8ff', '#8fa8f8', '#6f7fe0', '#5a5fc8'],
          r0 = (k / 4) * R,
          r1 = ((k + 1) / 4) * R,
          w = 0.35 * (4 - k) * 0.4;
        g.face(
          k ? [p(a + w, r0, 0.2), p(a + w * 0.6, r1, 0.2), p(b + w * 0.6, r1, 0.2), p(b + w, r0, 0.2)] : [p(0, 0, 0.2), p(a + w * 0.6, r1, 0.2), p(b + w * 0.6, r1, 0.2)],
          (i + k) % 4 ? q[k + 1] : q[k],
          { em: 0.4, gl: 1 },
        );
      }
      if (i % 4 === 0) g.blob(C(a) * (R + 0.6), y + S(a) * (R + 0.6), 0.1, 0.26, i % 8 ? '#9df4ff' : '#e0b0ff', { seg: 6, rows: 5, am: 0, em: 0.6, gl: 1 });
    }
    return g;
  });
export const aynaKur = W => {
  const h = W.T.h.bind(W.T);
  /** iki yakaya birbirinin yansıması olarak koyar */
  const cift = (g, x, z, o = {}) => {
    W.put(g, x, z, o);
    W.put(g, -x, z, { ...o, ry: -(o.ry || 0), rz: -(o.rz || 0) });
  };
  W.put(buyukAyna(), 0, -22.4, { y: h(0, -19) - 0.2, box: [8, 1] });
  W.glow(0, h(0, -19) + 4, -21.6, '#b8c8ff', 10, 0.7);
  for (const [x, z, v, H, a, rz] of [
    [20.2, 8.2, 0, 5, -1.9, 0.06],
    [19.4, 1.4, 1, 6, -1.6, -0.05],
    [16.4, -9.6, 2, 5.4, -1.0, 0.05],
    [9.6, -16, 0, 6, -0.5, -0.05],
    [13.6, 13.6, 1, 4.6, -2.5, 0.07],
    [6.2, -19.4, 2, 4.4, -0.3, 0.04],
    [8.6, 3.4, 2, 2.6, -1.7, 0.08],
    [8.4, -11.4, 1, 3, -0.8, -0.08],
    [5.6, 9.4, 0, 2.4, -2.2, 0.1],
  ])
    cift(aynaTas(v, H), x, z, { ry: a, rz, col: H * 0.22 });
  for (const [x, z, s, v, c] of [
    [17.8, 11.8, 2.2, 0, 0],
    [22, -0.8, 3, 1, 1],
    [18.8, -7, 2.2, 2, 2],
    [16, -14.6, 2.6, 3, 0],
    [4.4, -21, 2, 1, 1],
    [16, 16.4, 2.4, 2, 2],
    [10.4, 18.4, 2, 0, 1],
    [6.8, 20.4, 1.8, 3, 0],
    [22.8, 4.4, 3, 1, 2],
    [12.4, 8.4, 1, 0, 1],
    [11.8, -3.4, 0.9, 1, 0],
    [6.8, -3.4, 0.8, 2, 2],
    [15.6, -3.6, 1.1, 3, 1],
  ])
    cift(
      P.crystal(
        ...[
          ['#9dd8ff', '#4f6fd0'],
          ['#d8b8ff', '#7a5fd0'],
          ['#b0fff0', '#3f9fb8'],
        ][c],
        v,
        0.35,
      ),
      x,
      z,
      { s, ry: z, col: 0.35 * s },
    );
  // havada ağır ağır dönen ayna kırıkları
  const g = G(),
    r = rng(44);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * T2,
      q = 7 + r() * 9,
      y = 6 + r() * 4.5,
      s = 0.3 + r() * 0.5,
      b = G();
    iki(
      b,
      [
        [-0.5, -0.2, 0],
        [0.1, -0.8, 0],
        [0.5, 0.1, 0],
        [-0.05, 0.9, 0],
      ],
      ['#e8f4ff', '#c8b8ff', '#a8f0ff'][i % 3],
      { em: 0.4, gl: 1 },
    );
    g.add(b, { x: S(a) * q, y, z: C(a) * q, ry: r() * 6, rx: r(), s });
  }
  const m = W.mesh(g, 0, 0, 0);
  m.castShadow = false;
  W.anim.push(t => {
    m.rotation.y = t * 0.05;
    m.position.y = S(t * 0.4) * 0.4;
  });
  E.huzme(W, 0, 0.8, 0, 16, 1.4, 4, '#d8e4ff', 0.13);
  for (const s of [-1, 1]) {
    E.huzme(W, s * 13, 0.8, 2, 15, 0.8, 2, '#c8b8ff', 0.16);
    E.huzme(W, s * 10, 0.8, -9, 15, 0.8, 2, '#a8f0ff', 0.14);
    isilti(W, s * 11, 0.8, 0, 8, 7, 40, s > 0 ? '#c8b8ff' : '#a8f0ff');
  }
  W.scatter(16, (x, z, r) => x > 0.5 && cift(P.crystal('#b8d8ff', '#5f6fd0', (r() * 4) | 0, 0.3), x, z, { s: 0.4 + r() * 0.4, ry: r() * 6 }), { r1: 20, pd: 1.8 });
};
