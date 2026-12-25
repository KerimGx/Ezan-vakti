// Bulut Yaylası: bulut denizinin üstünde ahşap evler, gölcük, şelale, varagele ve seyir terası
import * as P from '../props.js';
import * as X from '../props2.js';
import * as Y from '../yore.js';
import { rng } from '../kit.js';
import * as E from './esya.js';
import * as D from './dag.js';
import { hayvan } from './hayvan.js';
import { yaylaR } from './sekil.js';
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos,
  T = P.trees;
/** [x, z, ry, tür] */
export const YAYLA_EV = [
  [-20.5, -8.6, 0.2, 'ev'],
  [-30, -7.4, 0.1, 'kara'],
  [-10.6, -16.4, 0.25, 'ev'],
  [7.6, -20.6, -0.05, 'canti'],
  [20, -20.4, 0.05, 'ev'],
  [-14, 9, PI - 0.1, 'kara'],
  [10.6, 27.4, PI + 0.35, 'mandira'],
];
/** şelaleden gölcüğe inen dere */
export const YAYLA_DERE = [
  [17.6, -41.4],
  [17, -36],
  [20.4, -30],
  [25.6, -25],
  [26.6, -18],
  [25, -12.4],
  [20.6, -7],
  [18.4, -3.4],
];
export const TERAS = [48.8, 37.9, 0.86];
export const yaylaKur = W => {
  const h = W.T.h.bind(W.T),
    r = rng(63);
  // dere boyu ve şelalenin önü açık kalsın
  for (let i = 0; i < YAYLA_DERE.length - 1; i++)
    for (let k = 0; k < 4; k++)
      W.rez.push([YAYLA_DERE[i][0] + ((YAYLA_DERE[i + 1][0] - YAYLA_DERE[i][0]) * k) / 4, YAYLA_DERE[i][1] + ((YAYLA_DERE[i + 1][1] - YAYLA_DERE[i][1]) * k) / 4, 2]);
  for (const q of [
    [14, -33, 4],
    [12, -28, 4],
    [21, -38, 3],
    [50, 39, 5],
    [44, 33, 4],
    [40, 23, 5],
  ])
    W.rez.push(q);
  // bulut denizi ve altındaki ak zemin
  E.bulutDeniz(
    W,
    0.4,
    E.bulutHalka(96, 44, 104, (x, z) => yaylaR(x, z) > 1.2, 7, 6, 17),
    { c: '#ffffff', c2: '#b9d0ea', em: 0.16 },
  );
  const ak = W.sheet(0, -0.9, 0, 420, 420, '#eef5fc', 0.93);
  ak.renderOrder = 0;
  // evler
  const AD = { kapi: ['#b8443a', '#3f7f8a', '#4f7f4a'] };
  YAYLA_EV.forEach(([x, z, ry, t], i) => {
    if (t === 'ev') W.put(D.yaylaEv({ seed: i + 1, kapi: AD.kapi[i % 3] }), x, z, { ry, box: [6.2, 5.4] });
    else if (t === 'kara') W.put(Y.karadenizEv({ seed: i + 1 }), x, z, { ry, box: [6.2, 5] });
    else if (t === 'canti') W.put(Y.cantiEv({ seed: 3 }), x, z, { ry, box: [5.6, 4.8] });
    else W.put(D.mandira(), x, z, { ry, box: [6.2, 5] });
    E.duman(W, x + C(ry) * 1.5 - S(ry), h(x, z) + (t === 'mandira' ? 4.4 : 5.8), z - S(ry) * 1.5 - C(ry), '#ffffff', 1);
  });
  W.put(Y.serender(), -26, -14.6, { ry: 0.3, col: 1.7 });
  W.put(Y.serender(), 17.4, 30.6, { ry: 2.6, col: 1.7 });
  // giriş kapısı
  W.put(D.yaylaKapi(5.6), -42.6, 4, { ry: PI / 2 - 0.1 });
  for (const s of [-1, 1]) W.collide(-42.6 + s * 0.28, 4 + s * 2.8, 0.6);
  // şelale ve dere
  {
    const [x, z] = [17.8, -43],
      y = h(17.4, -40.6);
    for (const [a, b, s, d] of [
      [-3.4, 0, 1.9, 0],
      [3.6, 0.2, 2.1, 1],
      [-2.8, -1.4, 2.6, 2],
      [3, -1.6, 2.7, 3],
      [0, -2, 2.8, 4],
      [-4.6, 1.6, 1.1, 5],
      [4.8, 1.8, 1.2, 2],
    ])
      W.put(P.rock(d, '#a9b0ac', '#747c80', '#8fc060'), x + a, z + b, { s: s * 1.5, y: y - 0.4 + (d === 4 ? 2.2 : 0), ry: d, col: 0.7 });
    D.selale(W, x, y, z + 0.2, 0, 3, 6.6);
    W.collide(x, z - 0.4, 1.8);
    D.dere(W, YAYLA_DERE, 1.7, { n: 22 });
    for (let i = 0; i < 26; i++) {
      const k = r() * (YAYLA_DERE.length - 1.01),
        j = Math.floor(k),
        u = k - j,
        s = r() < 0.5 ? -1 : 1,
        X0 = YAYLA_DERE[j][0] + (YAYLA_DERE[j + 1][0] - YAYLA_DERE[j][0]) * u + s * (1.1 + r() * 0.5),
        Z0 = YAYLA_DERE[j][1] + (YAYLA_DERE[j + 1][1] - YAYLA_DERE[j][1]) * u;
      if (Math.abs(Z0 + 13.2) < 1.8) continue;
      W.put(P.rock(i % 6, '#b4bab4', '#7c8488', '#8fc060'), X0, Z0, { s: 0.22 + r() * 0.3, ry: r() * 6 });
    }
    const kx = 25.1,
      kz = -12.9,
      ky = h(kx, kz) + 0.1;
    W.put(D.kutukKopru(4.2, 2.8), kx, kz, { y: ky, ry: 0.12 });
    W.decks.push({ x: kx - 2.1 * C(0.12), z: kz + 2.1 * S(0.12), L: 4.2, w: 2.6, y: ky + 0.24, ry: PI / 2 + 0.12 });
    for (const s of [-1, 1]) for (const u of [-1.7, 0, 1.7]) W.collide(kx + u * C(0.12) + s * S(0.12) * 1.45, kz - u * S(0.12) + s * C(0.12) * 1.45, 0.16);
  }
  // gölcük: sazlar, nilüferler, küçük iskele ve kayık
  W.put(P.pier(6), 5.4, 6.4, { y: 6.36, ry: PI / 2 });
  W.decks.push({ x: 5.2, z: 6.4, L: 6.6, w: 1.9, y: 6.8, ry: PI / 2 });
  W.put(P.boat('#b8443a'), 14.4, 8.4, { y: 6.35, ry: 0.5, s: 1.1, col: 1 });
  for (let i = 0; i < 14; i++) {
    const a = 0.6 + i * 0.37;
    W.put(X.saz(i % 3), 17 + S(a) * (9.4 + r()), 3 + C(a) * (9.4 + r()), { s: 0.9 + r() * 0.4 });
  }
  for (const [x, z, v] of [
    [19.4, 5.6, 0],
    [14.4, 0.4, 1],
    [20.4, 1, 1],
  ])
    W.put(X.nilufer(v), x, z, { y: 6.32 });
  // ateş başı, sofra, semaver, çay ocağı
  W.put(D.atesYeri(2.3), 3.4, -5.4, { col: 0.8 });
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 6.283 + 0.5;
    W.collide(3.4 + S(a) * 2.3, -5.4 + C(a) * 2.3, 0.45);
  }
  W.glow(3.4, h(3.4, -5.4) + 0.6, -5.4, '#ff9a4a', 3.4);
  E.duman(W, 3.4, h(3.4, -5.4) + 1, -5.4, '#f4f4f8', 0.7);
  W.put(Y.cayOcagi(4, 0), -1.8, -19.4, { ry: 0.3, box: [4.2, 1.4] });
  for (const [x, z, a] of [
    [-24.4, -4.4, 0.3],
    [2.8, 0.6, 1],
    [14.6, 23.6, 0.2],
  ])
    W.put(Y.sofra((x > 0) | 0), x, z, { ry: a, col: 0.8 });
  // varagele: istasyon ve karşı yamaca uzanan halat
  {
    const [x, z, a] = [36, 21.6, 1.9],
      y = h(x, z);
    W.put(D.varagele(), x, z, { ry: a, box: [3.4, 3] });
    D.varageleHat(W, [x + S(a) * 0.6, y + 3.7, z + C(a) * 0.6], [92, 13, 2], { sark: 4 });
    W.put(D.varagele(), 92, 2, { y: 9.6, ry: a + PI });
    W.put(P.rock(2, '#a9b0ac', '#747c80', '#8fc060'), 93, 2, { y: 2, s: 9 });
  }
  // seyir terası: bulutların üstünde sofra
  {
    const [x, z, a] = TERAS,
      y = h(x, z) + 0.16;
    W.put(D.teras(6.4, 6), x, z, { y, ry: a });
    W.decks.push({ x, z, L: 6.2, w: 6.3, y: y + 0.01, ry: a });
    const at = (u, w) => [x + C(a) * u + S(a) * w, z - S(a) * u + C(a) * w];
    const [sx, sz] = at(0, 3.6);
    W.put(P.rug('#b8392f'), sx, sz, { y: y + 0.02, ry: a });
    W.put(Y.sofra(0), sx, sz, { y: y + 0.02, ry: a, col: 0.8 });
    for (const [u, w, c] of [
      [-1.3, 3.6, '#c8392f'],
      [1.3, 3.4, '#2f7f8a'],
      [0.2, 5, '#f0b03f'],
    ])
      W.put(Y.minder(c), ...at(u, w), { y: y + 0.02, ry: a });
    W.put(Y.semaver(), ...at(-2.3, 1.6), { y: y + 0.02, ry: a + 0.4, col: 0.5 });
  }
  // çayır: çitler, ot yığınları, kovanlar
  for (const [x, z, a, n] of [
    [18, -27, 0.5, 2],
    [35.4, -23.8, 0.1, 4],
    [39.6, -29, -1.3, 3],
    [24.6, -38.4, 0.2, 3],
    [-37.4, 11.6, 0.3, 3],
    [-26.4, 14, -0.3, 3],
    [0.4, 33, 0.4, 3],
  ])
    W.put(D.sirikCit(n), x, z, { ry: a, box: [n * 1.5 + 0.6, 0.4] });
  for (const [x, z, s] of [
    [33.6, -36.4, 1],
    [23.4, -33.6, 0.85],
    [-34.6, 17.6, 0.9],
    [-1, 37.6, 0.9],
  ])
    W.put(X.yigin(), x, z, { s, col: 1.2 * s });
  for (const [x, z, c] of [
    [-37, -10.6, '#f0c04a'],
    [-38.4, -9.8, '#8fb8d8'],
    [-38, -11.8, '#e8a0a0'],
  ])
    W.put(Y.kovan(c), x, z, { ry: 1.2, col: 0.45 });
  // ışıklar, banklar, odun, çamaşır
  for (const [x, z] of [
    [-36, 5.6],
    [-19.6, 1.6],
    [-9.4, -7],
    [-1, -10.4],
    [13.6, -11.6],
    [33.4, -14],
    [1, 13.2],
    [12.6, 19.2],
    [27.4, 24.6],
    [37.4, 27.6],
    [4.2, -32],
    [-0.4, -44],
  ])
    W.put(P.lampPost(), x, z, { col: 0.2 });
  for (const [x, z, a] of [
    [-13, 1.8, PI],
    [6.6, 11.4, 2.2],
    [36.4, 33.6, -0.8],
    [36, -6.6, 1],
  ])
    W.put(X.bank(), x, z, { ry: a, box: [1.8, 0.6] });
  W.put(Y.odun(0), -17, -12.4, { ry: 0.2, box: [2, 1] });
  W.put(Y.ip(5, 1), -24.6, -5.2 - 6.2, { ry: 1.2 });
  W.put(Y.dokumaTezgah('#c8392f'), 11.9, -17.2, { ry: 0.3, box: [2, 1.6] });
  for (const [x, z] of [
    [6, 24.2],
    [7, 23.8],
  ])
    W.put(Y.kup(1, '#a8694a'), x, z, { col: 0.35 });
  W.put(Y.fenerDizi(7, 1), -6.6, -8.8, { ry: 0.4, dy: 0 });
  // çam ormanı kuzeyde, kumar çalıları, kayalar
  W.scatter(54, (x, z, r) => (z < -22 || r() < 0.3) && yaylaR(x, z) < 0.94 && W.put(T.cam((r() * 3) | 0, h(x, z) > 15 ? 1 : 0), x, z, { s: 1 + r() * 0.7, col: 0.4 }), {
    r1: 60,
    pd: 4,
    minY: 5.6,
    slope: 1,
  });
  W.scatter(
    40,
    (x, z, r) =>
      yaylaR(x, z) < 0.95 && W.put(P.bush('#4f9a55', '#2f6f44', (r() * 4) | 0, ['#b48cff', '#d87ac8', '#ffffff'][(r() * 3) | 0]), x, z, { s: 0.9 + r() * 0.9 }),
    { r1: 56, pd: 2.4, minY: 5.6 },
  );
  W.scatter(26, (x, z, r) => W.put(P.rock((r() * 6) | 0, '#b4bab4', '#7c8488', '#8fc060'), x, z, { s: 0.5 + r() * 1, ry: r() * 6, col: 0.6 }), {
    r1: 58,
    pd: 2.4,
    minY: 5,
  });
  // canlılar
  hayvan(W, 'inek', 27, -30, { c: '#a8623a', gez: 2.6 });
  hayvan(W, 'inek', 22, -36.4, { c: '#4a4048', ry: 1.4 });
  hayvan(W, 'inek', -30, 20, { c: '#c98a4a', gez: 2 });
  hayvan(W, 'koyun', 5, 38.6, { c: '#fbf6ea', gez: 1.8 });
  hayvan(W, 'koyun', 9, 36, { c: '#efe4d0', ry: 2 });
  hayvan(W, 'koyun', 2.6, 35, { c: '#fbf6ea', ry: 0.4 });
  hayvan(W, 'tavuk', -17, -3.8, { c: '#e8d0a8', gez: 1.1 });
  hayvan(W, 'tavuk', -25.6, -3, { c: '#a8583a', gez: 1 });
  hayvan(W, 'kedi', -7.6, -13, { c: '#8a8494', ry: 0.8 });
  E.suru(W, 40, 22, 44, 14, 5, '#5a5a66', 0.22, 4);
  // yaylanın üstünden süzülen bulut parçaları
  for (let i = 0; i < 5; i++) {
    const q = W.glow(0, 0, 0, '#ffffff', 17, 0.4);
    q.material.blending = 1;
    W.anim.push(t => {
      const u = ((t * 0.011 + i * 0.2) % 1) * 130 - 65,
        z = -34 + i * 17 + S(t * 0.05 + i) * 5;
      q.position.set(u, 10.5 + S(i * 2.4) * 2.5, z);
      q.material.opacity = 0.2 * Math.max(0, C((u / 65) * 1.5));
    });
  }
};
