// Yeni yolların süsleri: güvercin yamaçları, çay sıraları, su değirmeni, halat köprü, batık gemi, deniz fenerciği
import { Geo, rng } from '../kit.js';
import * as P from '../props.js';
import * as X from '../props2.js';
import * as Y2 from '../yore.js';
import * as E from './esya.js';
import * as D from './dag.js';
import * as M from './masal.js';
import { hayvan } from './hayvan.js';
const { memo, win, trees: T } = P,
  S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  G = () => new Geo();
const W1 = '#a8703f',
  W2 = '#7a4f38',
  W3 = '#c9965f';
const kem = (x, y, w, h, z) => {
  const L = [
    [x - w / 2, y, z],
    [x + w / 2, y, z],
  ];
  for (let i = 0; i <= 6; i++) L.push([x + (w / 2) * C((PI * i) / 6), y + h - w / 2 + (w / 2) * S((PI * i) / 6), z]);
  return L;
};
/** kanyon duvarına oyulu güvercin evleri: aşı boyalı süsler, sıra sıra pencereler */
export const guvercinYuz = (v = 0) =>
  memo('guvY' + v, () => {
    const g = G(),
      r = rng(v * 5 + 9),
      H = 6.4,
      c = ['#f3d6b4', '#ecc8a2', '#f0cfa8'][v % 3],
      A = ['#b8502f', '#2f7f7a', '#8f3f34'][v % 3];
    g.box(0, -1, 0, 5.6, H + 1, 2, c, { ao: 0.86, taper: 0.93, top: '#f8e4c8' });
    const Z = y => 1 - (y / H) * 0.07 + 0.03;
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 6 - (j === 2 ? 2 : 0); i++) {
        const n = 6 - (j === 2 ? 2 : 0),
          x = (i - (n - 1) / 2) * 0.72,
          y = 2.5 + j * 1.15;
        g.face(kem(x, y - 0.05, 0.5, 0.76, Z(y) + 0.01), (i + j) % 3 ? '#fffaf0' : A);
        g.face(kem(x, y, 0.32, 0.56, Z(y) + 0.025), '#3f2a28');
        if ((i * 3 + j * 5 + v) % 7 === 0)
          g.blob(x, y + 0.1, Z(y) + 0.12, [0.09, 0.09, 0.13], '#ffffff', { seg: 6, rows: 4, am: 0 }).blob(x, y + 0.22, Z(y) + 0.2, 0.05, '#e6e2ee', {
            seg: 5,
            rows: 4,
            am: 0,
          });
      }
    for (const y of [2.18, 5.85]) for (let i = 0; i < 11; i++) g.box((i - 5) * 0.44, y, Z(y), 0.24, 0.12, 0.05, i % 2 ? A : '#fffaf0');
    if (v % 2) {
      g.face(kem(-1.2, 0, 1.1, 1.8, 1.02), '#fff2dc').face(kem(-1.2, 0, 0.86, 1.62, 1.04), '#4a2f28');
      g.face(kem(1.1, 0.5, 0.7, 1, 1.02), '#fff2dc').face(kem(1.1, 0.5, 0.5, 0.84, 1.04), '#ffb65a', { em: 0.7 });
    } else for (let i = 0; i < 4; i++) g.blob((i - 1.5) * 1.2 + r() * 0.3, 0.1, 1.1, [0.5, 0.4, 0.4], c, { c2: '#d8ac88', seg: 7, rows: 5, am: 0.2, flat: 1 });
    return g;
  });
/** yolun iki yanındaki yamacı bulup yüzü yola dönük yapı yerleştirir */
const duvara = (W, Y, t, s, f) => {
  const [u0, v0, a] = Y.at(t, 0),
    h0 = W.T.h(...Y.p(u0, v0));
  for (let q = 4.4; q < 15; q += 0.4) {
    const [u, v] = Y.at(t, s * q),
      [x, z] = Y.p(u, v);
    if (W.T.h(x, z) > h0 + 3) {
      const [x1, z1] = Y.p(...Y.at(t, s * (q - 1)).slice(0, 2));
      f(x, z, Math.atan2(x1 - x, z1 - z), h0, a);
      return;
    }
  }
};
export const derinYol = (W, K, Y) => {
  let i = 0;
  for (let t = 0.09; t < 0.93; t += 0.037, i++)
    for (const s of [-1, 1]) {
      if ((i * 2 + (s > 0 ? 1 : 0)) % 3 === 0) continue;
      duvara(W, Y, t + s * 0.008, s, (x, z, ry, h) => {
        if (W.free(x, z, 0.4) && !W.alan?.(x, z, 2)) W.put(guvercinYuz(i % 6), x, z, { y: h - 0.2, ry, s: 0.9 + (i % 3) * 0.12, box: [5.6, 2] });
      });
    }
  // kaya kemeri, cepler
  const [kx, kz] = Y.p(0, -18);
  W.put(E.kayaKemer('#f3d6b4', '#c98f76', 1.5), kx, kz, { ry: Y.r(0), dy: -0.6 });
  for (const s of [-1, 1]) W.collide(...Y.p(0.2 * s, -18 + s * 6.9), 2.9);
  for (const [u, v, H, n] of [
    [-34.6, 38, 6, 0],
    [-31, 46.4, 7.4, 1],
    [-21, 46, 5.4, 2],
    [-26, -46.6, 6.6, 3],
    [-12, -47, 5.6, 0],
    [36, -37, 6.4, 1],
    [57.4, 42, 6.6, 2],
    [46, 45, 5, 3],
  ])
    K(P.chimneyRock(n, H, 1), u, v, u + v, 1.9);
  K(Y2.guvercinlik(), -30, 36.4, 1.4, 1.2);
  K(Y2.guvercinlik(), 55.6, 35, -1, 1.2);
  K(Y2.kagni(), -22, -36.6, 0.6, 1.2);
  K(X.cadir('#c8763a', 1), 39, -35.6, 0.6, 1.8);
  K(Y2.testiAgac(), 50.6, -27, 0, 0.6);
  K(P.stall('#d8794a', 0), -24.6, 36, -0.6, [2.6, 1.6]);
  K(X.bank(), 48.6, 45, 2.8, [1.8, 0.6]);
  for (const [u, v, y, k] of [
    [-30, 8, 26, 1],
    [18, -14, 31, 0],
    [48, 20, 28, 2],
  ]) {
    const [x, z] = Y.p(u, v);
    W.floatBalloon(x, y, z, k);
  }
  for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) K(E.bagKutuk(a + b), 44.6 + a * 1.8, 30.4 + b * 1.7, a + b, 0.42);
  for (const [u, v, R, n] of [
    [-46, 10, 8, 7],
    [0, -14, 10, 9],
    [44, 14, 9, 7],
  ]) {
    const [x, z] = Y.p(u, v);
    E.suru(W, x, W.T.h(x, z) + 11, z, R, n, '#f6f2ea', 0.36 * (u > 0 ? -1 : 1), Math.abs(u));
  }
};
/** yuvarlak budanmış çay sırası */
export const caySira = (L = 4, v = 0) =>
  memo('cayS' + L + v, () => {
    const g = G(),
      n = Math.round(L / 0.8);
    for (let i = 0; i < n; i++)
      g.blob(-L / 2 + (i + 0.5) * (L / n), 0.28, 0, [0.52, 0.42, 0.46], i % 2 ? '#6fc04a' : '#7fce56', {
        c2: '#2f7a3a',
        seg: 7,
        rows: 5,
        am: 0.1,
        seed: i + v * 7,
        sway: 0.03,
      });
    return g;
  });
/** dere kıyısında su değirmeni: taş ev, dönen çark */
export const suDegirmeni = () =>
  memo('suDeg', () => {
    const g = G(),
      r = rng(8),
      w = 4.6,
      d = 4;
    g.box(0, -1.6, 0, w, 3.4, d, '#9aa09c', { top: '#b6b9b0' });
    for (let i = 0; i < 46; i++) {
      const s = i % 4,
        U = s < 2 ? w : d,
        u = (r() - 0.5) * (U - 0.5),
        q = (s < 2 ? d : w) / 2 + 0.03,
        [x, z, a] = s === 0 ? [u, q, 0] : s === 1 ? [u, -q, 0] : s === 2 ? [q, u, PI / 2] : [-q, u, PI / 2];
      g.box(x, -0.2 + r() * 1.7, z, 0.45 + r() * 0.3, 0.28, 0.08, ['#a4a8a2', '#8f9692', '#b6b9b0'][i % 3], { ry: a });
    }
    for (let j = 0; j < 4; j++) g.box(0, 1.8 + j * 0.36, 0, w - (j % 2) * 0.05, 0.33, d - (j % 2) * 0.05, j % 2 ? W1 : '#8a5c3a');
    Y2.kemer(g, -0.9, 0.05, d / 2 + 0.05, 0.95, 1.7, 0, { kapi: '#3f7f8a', fr: W3 });
    win(g, 1, 0.9, d / 2 + 0.05, 0.7, 0.75, 0, { fr: W3, shut: '#3f7f8a' });
    for (const s of [-1, 1]) {
      const K = [
        [s * (w / 2 + 0.5), 3.1, -d / 2 - 0.5],
        [s * (w / 2 + 0.5), 3.1, d / 2 + 0.5],
        [0, 4.7, d / 2 + 0.5],
        [0, 4.7, -d / 2 - 0.5],
      ];
      g.face(s > 0 ? [...K].reverse() : K, '#6f8f58').face(s > 0 ? K : [...K].reverse(), '#4f4038');
      const F = [
        [-w / 2, 3.2, (s * d) / 2],
        [w / 2, 3.2, (s * d) / 2],
        [0, 4.66, (s * d) / 2],
      ];
      g.face(s > 0 ? F : [...F].reverse(), W1);
    }
    g.rod([-w / 2, 0.6, 0], [-w / 2 - 1, 0.6, 0], 0.12, 0.12, 6, W2);
    return g;
  });
const suCark = () => {
  const g = G(),
    R = 1.7;
  for (const s of [-1, 1])
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283,
        b = ((i + 1) / 12) * 6.283;
      g.rod([s * 0.4, S(a) * R, C(a) * R], [s * 0.4, S(b) * R, C(b) * R], 0.08, 0.08, 4, W2);
      if (i % 2) g.rod([s * 0.4, 0, 0], [s * 0.4, S(a) * R, C(a) * R], 0.06, 0.05, 4, W1);
    }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.283,
      q = G().box(0, -0.18, 0, 0.8, 0.36, 0.07, W3);
    g.add(q, { y: S(a) * R, z: C(a) * R, rx: -a });
  }
  return g;
};
export const yaylaYol = (W, K, Y) => {
  const h = (u, v) => W.T.h(...Y.p(u, v));
  // dere kaynağında şelale ve kayalar
  {
    const [u, v] = [22.6, -47],
      [x, z] = Y.p(u, v);
    for (const [a, b, s, d] of [
      [-3.4, 0, 1.9, 0],
      [3.4, 0.2, 2, 1],
      [0, -2, 2.6, 4],
      [-2.6, -1.6, 2.4, 2],
      [2.8, -1.6, 2.4, 3],
    ])
      W.put(P.rock(d, '#8f9a94', '#5f6a68', '#6fbb52'), x + a, z + b, { y: h(u, v + 2.4) - 0.6 + (d === 4 ? 2.2 : 0), s: s * 1.6, ry: d, col: 0.8 });
    D.selale(W, x, Math.max(0.02, h(u, v + 1.8) - 0.4), z + 0.3, 0, 3.4, 7, { c: '#b4f0e6' });
  }
  // su değirmeni
  {
    const [u, v] = [12.6, -7.4],
      [x, z] = Y.p(u, v),
      ry = Y.r(0) - 0.35 - PI / 2,
      y = h(u, v);
    W.put(suDegirmeni(), x, z, { y, ry, box: [4.8, 4.2] });
    const m = W.mesh(suCark(), x - C(ry) * 2.9, y + 0.6, z + S(ry) * 2.9);
    m.rotation.order = 'YXZ';
    m.rotation.y = ry;
    W.anim.push((t, dt) => {
      m.rotation.x -= dt * 0.6;
    });
    W.collide(x - C(ry) * 2.9, z + S(ry) * 2.9, 1);
  }
  // çay sıraları
  const cay = (u0, v0, n, m, a, L = 4) => {
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const u = u0 + i * (L + 0.9) * C(a) - j * 1.5 * S(a),
          v = v0 + i * (L + 0.9) * S(a) + j * 1.5 * C(a),
          [x, z] = Y.p(u, v);
        if (W.T.pd(x, z) < 1.6 || !W.free(x, z, 1.1) || W.alan?.(x, z, 1.5) || W.T.slope(x, z) > 0.75) continue;
        W.put(caySira(L, (i + j) % 3), x, z, { ry: Y.r(a), box: [L, 0.8], dy: -0.05 });
      }
  };
  cay(32, 6, 3, 5, 0.1);
  cay(43, 12, 2, 6, -0.2);
  cay(36.6, 29, 1, 6, 0.5);
  cay(-56, 8, 3, 5, 0.15);
  cay(-30, 34, 2, 4, 0.2);
  cay(50, -18, 1, 4, -0.3);
  // cep: çay ocağı, serender, sepetler
  K(Y2.cayOcagi(4, 0), -37, -46.6, 0.3, [4.2, 1.4]);
  K(Y2.serender(), -25.6, -48.6, 0.4, 1.7);
  K(Y2.serender(), 25, 40.4, 2.6, 1.7);
  K(Y2.sofra(0), -34.6, -39, 0.4, 0.8);
  for (const [u, v] of [
    [33.4, 31.6],
    [-24.6, 33.4],
    [31.4, 4.4],
  ])
    K(P.basket(), u, v, 0, 0.4);
  K(D.sirikCit(3), 36.8, -7, 0.4, [5, 0.4]);
  K(D.sirikCit(3), -45, -4.6, -0.3, [5, 0.4]);
  K(Y2.odun(0), -33, -49.6, 0, [2, 1]);
  for (const [u, v, a] of [
    [-13.6, 9.4, 0],
    [18.6, 11.4, PI],
  ])
    K(X.bank(), u, v, a, [1.8, 0.6]);
  // canlılar ve sis
  const [kx, kz] = Y.p(27, 36);
  hayvan(W, 'keci', kx, kz, { c: '#8a5f42', gez: 1.6 });
  const [ix, iz] = Y.p(-47, -14);
  hayvan(W, 'inek', ix, iz, { c: '#a8623a', ry: 1 });
  for (const [u, v] of [
    [6, 6],
    [-31, -42],
    [30, 34],
  ]) {
    const [x, z] = Y.p(u, v);
    M.isilti(W, x, W.T.h(x, z) + 0.5, z, 9, 3.4, 26, '#d8ff9a');
  }
  for (let i = 0; i < 7; i++) {
    const [x, z] = Y.p(-60 + i * 20, S(i * 2.3) * 12),
      q = W.glow(x, W.T.h(x, z) + 2.2, z, '#eafaf2', 15, 0.4);
    q.material.blending = 1;
    W.anim.push(t => {
      q.position.x = x + S(t * 0.06 + i) * 7;
      q.position.z = z + C(t * 0.05 + i * 2) * 5;
      q.material.opacity = 0.2 + 0.08 * S(t * 0.3 + i);
    });
  }
};
/** halat köprü görünüşü: tahtalar, halatlar, uçlarda oyma direkler. k: asma() çıktısı */
export const halatKopru = (W, { x, z, ry, y0, y1, s, L }) => {
  const g = G(),
    n = Math.round(L / 0.52),
    y = t => (y1 - y0) * t - S(PI * t) * s,
    r = rng(Math.round(L * 7 + Math.abs(x)));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    g.box(0, y(t) - 0.09, t * L, 1.95 + r() * 0.2, 0.09, 0.42, [W1, W3, '#b07a4a'][i % 3], { ry: (r() - 0.5) * 0.06 });
  }
  for (const q of [-1, 1]) {
    const A = k => {
        const t = k / 14;
        return [q * 1.02, y(t) - 0.06, t * L];
      },
      B = k => {
        const t = k / 14;
        return [q * 1.1, y(t) + 1.0 + 0.42 * (1 - S(PI * t)), t * L];
      };
    for (let i = 0; i < 14; i++) {
      g.rod(A(i), A(i + 1), 0.045, 0.045, 4, '#8a6a42').rod(B(i), B(i + 1), 0.05, 0.05, 4, '#b99a6a');
      g.rod(A(i), B(i), 0.018, 0.018, 3, '#b99a6a').rod(A(i), B(i + 1), 0.014, 0.014, 3, '#b99a6a');
    }
    for (const e of [0, 1]) {
      const Z = e ? L + 0.15 : -0.15,
        h = e ? y1 - y0 : 0;
      g.cyl(q * 1.14, h - 0.9, Z, 0.22, 0.17, 2.9, 7, W2).cyl(q * 1.14, h + 1.96, Z, 0.24, 0.24, 0.12, 7, '#f2c65a', { gl: 0.7 });
      g.blob(q * 1.14, h + 2.24, Z, [0.13, 0.19, 0.13], '#7ff0c8', { seg: 6, rows: 5, am: 0, em: 0.75 });
      g.rod([q * 1.14, h + 1.5, Z], [q * 1.9, h - 0.4, Z + (e ? 1.7 : -1.7)], 0.03, 0.03, 4, '#b99a6a');
    }
  }
  const m = W.mesh(g, x, y0, z);
  m.rotation.y = ry;
  for (const e of [0, L])
    for (const q of [-1, 1]) {
      const Z = e ? L + 0.15 : -0.15;
      W.collide(x + C(ry) * q * 1.14 + S(ry) * Z, z - S(ry) * q * 1.14 + C(ry) * Z, 0.2);
    }
};
/** rüzgâr kurdeleleri: yan yana direklere bağlı dilek ipleri */
export const dilekIp = (v = 0) =>
  memo('dilekIp' + v, () => {
    const g = G(),
      R = ['#c8392f', '#f2c65a', '#2f8f8a', '#7a4fc0', '#ffffff'];
    for (const x of [-1.7, 1.7]) g.rod([x, -0.3, 0], [x, 2.5, 0], 0.08, 0.06, 6, W2).blob(x, 2.55, 0, 0.1, '#f2c65a', { seg: 6, rows: 4, am: 0 });
    const L = E.sark([-1.7, 2.35, 0], [1.7, 2.35, 0], 12, 0.3);
    E.halat(g, L, 0.02);
    L.slice(1, -1).forEach(([x, y], i) => {
      const l = 0.6 + ((i * 5 + v) % 4) * 0.16,
        K = [
          [x - 0.05, y, 0],
          [x - 0.02, y - l, 0.16],
          [x + 0.1, y - l + 0.04, 0.16],
          [x + 0.05, y, 0],
        ];
      g.face(K, R[(i + v) % 5]).face([...K].reverse(), R[(i + v) % 5]);
    });
    return g;
  });
export const kafYol = (W, K, Y) => {
  // boşluğu dolduran bulutlar
  const L = [];
  const r = rng(27);
  for (let i = 0; i < 90; i++) {
    const [x, z] = Y.p((r() - 0.5) * 150, (r() - 0.5) * 150);
    if (W.T.h(x, z) < -7) L.push([x, z, 4 + r() * 5, r() * 0.8]);
  }
  E.bulutDeniz(W, -8.4, L, { c: '#ffffff', c2: '#a8d4e0', em: 0.18, sd: 9 });
  W.sheet(0, -9.6, 0, 300, 300, '#d8eef4', 0.94).renderOrder = 0;
  for (const [u, v, a, i] of [
    [-39.6, 18.4, 0.3, 0],
    [-9.6, 18, -0.2, 1],
    [14.4, -20.4, 0.2, 2],
    [45, -20.2, -0.3, 3],
  ])
    K(dilekIp(i), u, v, a + PI / 2, [3.6, 0.3]);
  for (const [u, v, i, a] of [
    [32.4, 13.4, 3, 2.4],
    [-50.4, 34, 1, 0.8],
    [58, -36, 0, -1],
  ])
    K(M.heykel(i), u, v, a, 1.2);
  for (const [u, v, y, R, i] of [
    [-24, 2, 9, 2.6, 0],
    [-26, 27, 13, 3, 1],
    [30, -3, 14, 2.4, 2],
    [31, -30, 10, 3.2, 1],
    [4, 30, 17, 2.4, 0],
    [-6, -28, 15, 3, 2],
  ]) {
    const [x, z] = Y.p(u, v),
      m = W.mesh(M.ucanAda(i, R), x, y, z);
    m.castShadow = false;
    W.anim.push(t => {
      m.position.y = y + S(t * 0.33 + u) * 0.6;
      m.rotation.y = t * 0.03 + v;
    });
  }
  const [sx, sz] = Y.p(-24, 14),
    [tx, tz] = Y.p(30, -16);
  E.suru(W, sx, 12, sz, 9, 6, '#eafff6', 0.3, 5);
  E.suru(W, tx, 13, tz, 8, 5, '#ffe9b0', -0.34, 7);
  M.isilti(W, sx, -3, sz, 12, 9, 40, '#d8fff0', { yuk: 0.5 });
  M.isilti(W, tx, -3, tz, 12, 9, 40, '#fff0c0', { yuk: 0.5 });
};
/** yan yatmış ahşap tekne: kırık direk, yırtık yelken */
export const batikGemi = () =>
  memo('batikG', () => {
    const g = G(),
      N = 11,
      sec = i => {
        const t = i / N,
          w = 1.9 * Math.pow(S(PI * Math.min(0.96, t * 0.9 + 0.1)), 0.6),
          z = (t - 0.5) * 9,
          y = 0.9 * Math.pow(Math.abs(t - 0.45) * 2, 2.2);
        return [
          [-w, 1.7 + y, z],
          [-w * 0.86, 0.7 + y * 0.8, z],
          [-w * 0.4, 0.05 + y * 0.7, z],
          [0, -0.12 + y * 0.7, z],
          [w * 0.4, 0.05 + y * 0.7, z],
          [w * 0.86, 0.7 + y * 0.8, z],
          [w, 1.7 + y, z],
        ];
      };
    for (let i = 0; i < N; i++) {
      const a = sec(i),
        b = sec(i + 1);
      for (let k = 0; k < 6; k++) {
        if ((i * 7 + k * 5) % 17 === 0 || (k === 5 && i > 3 && i < 7)) continue;
        const K = [a[k], b[k], b[k + 1], a[k + 1]],
          c = k === 0 || k === 5 ? '#8a5f42' : (i + k) % 2 ? '#7a5038' : '#6a4632';
        g.face(K, '#4a342a').face([...K].reverse(), c);
      }
      if (i % 2) for (const s of [0, 6]) g.rod(a[s], [a[s][0], a[s][1] + 0.35, a[s][2]], 0.07, 0.06, 4, W2);
    }
    for (let i = 1; i < 6; i++) g.box(0, 1.25, -3.4 + i * 0.6, 3.2, 0.09, 0.5, i % 2 ? W1 : '#8a5f42');
    g.rod([0, 0.4, -0.6], [0.6, 5.2, -1.1], 0.2, 0.15, 7, W2);
    g.rod([-1.7, 4.1, -0.9], [2.4, 4.7, -1.1], 0.08, 0.07, 5, W1);
    const Q = [
      [
        [-1.5, 4.1, -0.88],
        [-0.9, 2.2, -0.2],
        [0.2, 2.6, -0.4],
        [0.5, 4.38, -0.95],
      ],
      [
        [0.8, 4.42, -0.98],
        [1.2, 3.2, -0.6],
        [2.2, 4.62, -1.08],
      ],
    ];
    for (const K of Q) g.face(K, '#f0e4cc').face([...K].reverse(), '#d8c8ac');
    for (let i = 0; i < 6; i++) g.blob((i % 2 ? 1 : -1) * 1.5, 0.5, -3 + i * 1.1, [0.24, 0.16, 0.3], '#5f9a7a', { seg: 6, rows: 4, am: 0.2 });
    return g;
  });
/** adacık feneri: kırmızı ak kısa kule */
export const minikFener = () =>
  memo('minikF', () => {
    const g = G();
    g.cyl(0, -0.8, 0, 1.3, 1.15, 1.1, 10, '#cbbcab', { top: '#e6dac8' });
    for (let i = 0; i < 4; i++) g.cyl(0, 0.3 + i * 0.75, 0, 0.8 - i * 0.07, 0.73 - i * 0.07, 0.76, 12, i % 2 ? '#e2574c' : '#fffdf6', { cap: false });
    g.cyl(0, 3.3, 0, 0.72, 0.72, 0.12, 12, W2);
    g.cyl(0, 3.42, 0, 0.36, 0.36, 0.6, 8, '#ffe9a0', { em: 0.9 });
    g.lathe(
      [
        [0.6, 4.02, '#e2574c'],
        [0.3, 4.4, '#c8443a'],
        [0.001, 4.7, '#f6c945'],
      ],
      10,
      '#e2574c',
    );
    Y2.kemer(g, 0, 0.32, 0.8, 0.5, 1.05, 0, { kapi: '#2f7fc0', fr: '#fffdf6' });
    return g;
  });
/** arada su yüzüne çıkıp püsküren balina */
const balina = (W, x, z, ry, fz = 0) => {
  const g = G(),
    m0 = '#5f7f9f';
  g.blob(0, 0, 0, [1.7, 1.2, 4.2], m0, { c2: '#dfe8f0', seg: 12, rows: 8, am: 0 });
  for (const s of [-1, 1]) {
    const K = [
        [0, 0.2, -3.8],
        [s * 1.7, 0.7, -5.4],
        [s * 0.4, 0.5, -5.0],
      ],
      F = [
        [s * 1.4, -0.2, 1.4],
        [s * 3, -0.5, 0],
        [s * 1.4, -0.3, 0.2],
      ];
    for (const q of [K, F]) g.face(q, m0).face([...q].reverse(), m0);
    g.blob(s * 1.45, 0.2, 2.6, 0.12, '#20202c', { seg: 6, rows: 4, am: 0 });
  }
  const m = W.mesh(g, x, -4, z),
    p = W.glow(x, 2, z, '#ffffff', 3, 0);
  p.material.blending = 1;
  m.rotation.order = 'YXZ';
  m.rotation.y = ry;
  W.anim.push(t => {
    const k = ((t + fz) % 17) / 7;
    m.visible = k < 1;
    const u = (k - 0.5) * 11;
    m.position.set(x + S(ry) * u, -1.7 + S(Math.min(1, k) * PI) * 1.75, z + C(ry) * u);
    m.rotation.x = (k - 0.5) * 0.5;
    const f = k > 0.4 && k < 0.7 ? (k - 0.4) / 0.3 : 0;
    p.position.set(m.position.x + S(ry) * 1.6, m.position.y + 1.4 + f * 2.2, m.position.z + C(ry) * 1.6);
    p.scale.setScalar(1 + f * 2.6);
    p.material.opacity = f ? 0.6 * S(f * PI) : 0;
  });
};
export const adaYol = (W, K, Y, ADACIK) => {
  const r = rng(71);
  // adacıklar: ağaç, kaya, çalı; çevrelerine sivri kayalar
  ADACIK.forEach(([u, v, R, H], i) => {
    const n = Math.round(R * 0.55);
    for (let k = 0; k < n; k++) {
      const a = k * 2.4 + i,
        q = Math.sqrt((k + 0.4) / n) * R * 0.52,
        [x, z] = Y.p(u + S(a) * q, v + C(a) * q);
      if (W.T.h(x, z) < 0.9) continue;
      const g = k % 4 === 3 ? P.rock(k % 6, '#e0d2be', '#a3948a') : i % 3 === 1 ? T.palmiye(k % 2) : T.zeytin(k % 3);
      W.put(g, x, z, { s: 0.9 + r() * 0.5, ry: r() * 6 });
    }
    for (let k = 0; k < 4; k++) {
      const a = r() * 6.28,
        [x, z] = Y.p(u + S(a) * R * 0.66, v + C(a) * R * 0.66);
      W.put(P.bush('#7fb05a', '#4a7f4a', k, ['#e8649a', '#ffffff'][k % 2]), x, z, { s: 0.8 + r() * 0.6 });
    }
    for (let k = 0; k < 2; k++) {
      const a = i * 1.9 + k * 2.6,
        [x, z] = Y.p(u + S(a) * (R + 2.6), v + C(a) * (R + 2.6));
      if (Math.abs(v + C(a) * (R + 2.6)) < 9) continue;
      W.put(E.denizKaya((i + k) % 4), x, z, { y: -0.7, s: 0.7 + r() * 0.4, ry: i + k, col: 2.1 });
      E.kopuk(W, x, z, 1.9);
    }
  });
  // teknenin altından geçtiği kaya kemer
  {
    const [x, z] = Y.p(-16, 6);
    W.put(E.kayaKemer('#e6d8c4', '#a8988a', 1.6), x, z, { y: -0.8, ry: Y.r(0) });
    for (const s of [-1, 1]) {
      const [a, b] = Y.p(-16, 6 + s * 7.2);
      W.collide(a, b, 3.5);
      E.kopuk(W, a, b, 4);
    }
  }
  // batık gemi
  {
    const [x, z] = Y.p(26.4, -36.6);
    W.put(batikGemi(), x, z, { y: -0.7, ry: Y.r(2.2), rz: 0.3, rx: -0.12 });
    W.collide(x, z, 2.7);
    E.kopuk(W, x, z, 3.2);
  }
  // fenerli adacık ve iskeleler
  {
    const [u, v] = [30, 30],
      [x, z] = Y.p(u, v),
      y = W.T.h(x, z);
    W.put(minikFener(), x, z, { ry: Y.r(PI), col: 1.2 });
    const q = W.glow(x, y + 3.7, z, '#ffd98a', 6, 1);
    W.anim.push(t => {
      q.material.opacity = 0.35 + 0.6 * Math.max(0, S(t * 1.6));
    });
    for (const [a, b, d] of [
      [24.6, 24.2, -2.36],
      [-24.6, -22.6, 0.9],
    ]) {
      const [px, pz] = Y.p(a, b);
      W.put(P.pier(4), px, pz, { y: 0.58, ry: Y.r(d) });
    }
  }
  // demirli balıkçı tekneleri, şamandıralar
  for (const [u, v, a, c] of [
    [-40, 13.6, 0.6, '#2f7fb8'],
    [40, -14.4, 2.4, '#e2574c'],
    [2, 27, 1.2, '#f0b03f'],
  ]) {
    const [x, z] = Y.p(u, v),
      m = W.mesh(X.tekne(c), x, -0.1, z);
    m.rotation.y = a;
    W.collide(x, z, 1.7);
    W.anim.push(t => {
      m.position.y = -0.1 + S(t * 1.1 + u) * 0.07;
      m.rotation.z = S(t * 0.8 + v) * 0.04;
    });
  }
  for (const [u, v, c] of [
    [-66, 5, '#e8443a'],
    [-66, -5, '#2f8f86'],
    [66, 5, '#e8443a'],
    [66, -5, '#2f8f86'],
    [-30, 14, '#f0b03f'],
    [8, -24, '#f0b03f'],
    [48, 20, '#f0b03f'],
  ]) {
    const [x, z] = Y.p(u, v),
      m = W.mesh(X.samandira(c), x, 0, z);
    W.anim.push(t => {
      m.position.y = -0.05 + S(t * 1.2 + u) * 0.14;
      m.rotation.z = S(t * 0.9 + v) * 0.16;
    });
  }
  // canlılar
  const n = (u, v) => Y.p(u, v);
  E.yunus(W, ...n(-50, -10), Y.r(0), 3.4, 9, 0);
  E.yunus(W, ...n(-52, -13), Y.r(0), 3.4, 9, 0.7);
  E.yunus(W, ...n(24, 12), Y.r(0.4), 3.4, 12, 4);
  E.yunus(W, ...n(52, 14), Y.r(PI), 3.4, 10, 7);
  balina(W, ...n(48, -44), Y.r(0.8), 3);
  for (const [u, v, R, k] of [
    [-46, 20, 9, 5],
    [16, -42, 11, 7],
    [30, 30, 9, 5],
  ]) {
    const [x, z] = n(u, v);
    E.suru(W, x, 12, z, R, k, '#ffffff', u > 0 ? 0.3 : -0.3, Math.abs(u));
  }
};
