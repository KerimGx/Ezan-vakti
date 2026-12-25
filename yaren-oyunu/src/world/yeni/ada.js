// İmbat Adası: ak evler, mavi kepenkler, begonvil, yelkenli değirmenler ve burundaki taş fener
import * as P from '../props.js';
import * as X from '../props2.js';
import * as Y from '../yore.js';
import { rng } from '../kit.js';
import * as E from './esya.js';
import { hayvan } from './hayvan.js';
import { adaR } from './sekil.js';
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos,
  T = P.trees;
/** [x, z, ry, tohum] */
export const ADA_EV = [
  [-20.5, -25.2, PI, 0],
  [-13.2, -25.2, PI, 1],
  [-6.4, -25.4, PI, 2],
  [6.6, -25.4, PI, 3],
  [-6.4, -19.4, PI / 2, 4],
  [6.8, -19.6, -PI / 2, 5],
  [-10.4, -13.6, PI / 2, 6],
  [-6, -3, PI, 7],
  [7, -3.4, PI, 8],
  [-17.4, -11.6, 0, 9],
  [-25, -11, 0, 10],
  [-16, -0.4, PI, 11],
  [10.8, 2.4, 0, 12],
  [-7.4, 5.6, PI / 2, 13],
  [-24.4, 7.6, -PI / 2, 14],
];
const DEG = [
  [-15, 25.4, PI - 0.2],
  [-24.4, 24, PI - 0.35],
  [5.4, 24.6, PI + 0.15],
];
const KEPENK = ['#2f7fc0', '#3f9fb8', '#2f5fa8'],
  CIC = ['#d8428f', '#b85ac8', '#e8646a'];
/** dönen bez yelkenli değirmen */
const degirmen = (W, x, z, ry) => {
  W.put(E.adaDegirmen(), x, z, { ry, col: 2.5 });
  const m = W.mesh(E.yelkenCark(), x + S(ry) * 2.6, W.T.h(x, z) + 4.85, z + C(ry) * 2.6);
  m.rotation.order = 'YXZ';
  m.rotation.y = ry;
  W.anim.push((t, dt) => {
    m.rotation.z -= dt * (0.5 + 0.25 * S(t * 0.13 + x));
  });
};
export const adaKur = W => {
  const h = W.T.h.bind(W.T),
    r = rng(51);
  // iskele ve rıhtım
  W.put(P.pier(12), 0, -34.2, { y: 0.58, ry: PI });
  W.decks.push({ x: 0, z: -33.9, L: 12.6, w: 1.9, y: 1.02, ry: PI });
  for (const [x, L] of [
    [-14, 7],
    [14.5, 7],
  ]) {
    W.put(P.pier(L), x, -34.2, { y: 0.58, ry: PI });
    W.decks.push({ x, z: -33.9, L: L + 0.6, w: 1.9, y: 1.02, ry: PI });
  }
  for (let i = 0; i < 5; i++) W.put(X.rihtim(9), -18 + i * 9, -33.7, { y: 0, ry: PI });
  W.decks.push({ x: -22.6, z: -33.65, L: 45.2, w: 1.7, y: 1.02, ry: PI / 2 });
  for (const x of [-20, -9, -3.4, 4, 10.2, 20]) W.put(X.baba(), x, -33.6, { y: 1.02, col: 0.3 });
  // iskele ağzındaki babalar: çapraz gelen, iskelenin yanındaki kumluğa kaymaz
  for (const x of [-1.62, 1.62]) W.put(X.baba(), x, -34.35, { y: 1.02, col: 0.55 });
  // evler
  ADA_EV.forEach(([x, z, ry, s]) => W.put(Y.egeEv({ seed: (s % 5) + 1, b: KEPENK[s % 3], cc: CIC[s % 3] }), x, z, { ry, box: [4.7, 4.2] }));
  for (const [x, z, ry] of DEG) degirmen(W, x, z, ry);
  // tekneler
  for (const [x, z, a, c, s] of [
    [-16.6, -38.4, PI + 0.05, '#2f7fb8', 0.95],
    [-11.2, -39, PI - 0.06, '#e2574c', 0.85],
    [17.4, -38.6, PI - 0.04, '#f0b03f', 0.95],
    [4.4, -40.2, PI + 0.3, '#2f8f86', 0.8],
  ]) {
    const m = W.mesh(X.tekne(c), x, -0.12, z);
    m.rotation.y = a;
    m.scale.setScalar(s);
    W.anim.push(t => {
      m.position.y = -0.12 + S(t * 1.1 + x) * 0.05;
      m.rotation.z = S(t * 0.8 + x) * 0.03;
    });
    W.collide(x, z, 1.5 * s);
  }
  for (const [x, z, a, c] of [
    [-27.4, -33, 0.9, '#5fa8dc'],
    [-30.6, -31.4, 1.2, '#fffaf0'],
    [24.4, -31.4, -0.8, '#e2874c'],
    [-9.6, 46.6, 2.6, '#5fa8dc'],
  ])
    W.put(P.boat(c), x, z, { y: Math.max(0.05, h(x, z) + 0.12), ry: a, s: 1.15, col: 1 });
  // rıhtım kahvesi: çardak altı mavi masalar
  W.put(E.cardak(6, 2.4), -13.2, -29, {});
  for (const x of [-16.2, -10.2]) for (const z of [-27.8, -30.2]) W.collide(x, z, 0.16);
  for (const [x, z, a] of [
    [-15, -28.7, 0.3],
    [-11.4, -28.8, -0.2],
    [-18.8, -29.4, 0.6],
    [-8.2, -29.2, 0.1],
  ])
    W.put(E.kahveTakim('#2f7fc0'), x, z, { ry: a, col: 0.62 });
  W.put(X.flama(12), -8.8, -31.8, { dy: 0.2 });
  W.put(X.flama(12), 9, -31.8, { dy: 0.2 });
  W.put(X.aglar(), 19, -29.2, { ry: 0.1, box: [3.2, 0.5] });
  W.put(P.stall('#5fa8dc', 1), 10.6, -28.8, { ry: PI, box: [2.6, 1.6] });
  W.put(P.basket(), 12.6, -28.6, { col: 0.4 });
  W.put(X.capa(), 21.6, -32.4, { ry: 0.5, col: 0.5, s: 1.2 });
  W.put(E.postaKutu(), -23.3, -27.6, { ry: PI, col: 0.4 });
  for (const [x, z] of [
    [-23.6, -26],
    [-17, -27.8],
    [-9.7, -27.6],
    [9.3, -27.2],
  ])
    W.put(Y.kup((x * 3) & 3, '#c8754a'), x, z, { col: 0.35 });
  // sokak: kemerler, saksılar, fener dizileri, çamaşır
  for (const [x, z, c, w, a] of [
    [0, -27, '#d8428f', 3.4, 0],
    [0.2, -7.2, '#b85ac8', 3.6, 0],
    [-13.4, -7.4, '#e8646a', 3, 1.36],
  ]) {
    W.put(E.begonvilKemer(c, w), x, z, { ry: a });
    for (const s of [-1, 1]) W.collide(x + s * C(a) * (w / 2 + 0.3), z - s * S(a) * (w / 2 + 0.3), 0.42);
  }
  W.put(Y.fenerDizi(7, 0), 0, -22.6, { dy: 3.6 });
  W.put(Y.fenerDizi(7, 1), 0, -17.4, { dy: 3.6 });
  W.put(Y.ip(5, 1), -14.6, -17.6, { dy: 0 });
  for (const [x, z, c] of [
    [-3.8, -22, '#e8443a'],
    [3.9, -22.2, '#ffd54a'],
    [-3.7, -16.8, '#d8428f'],
    [4.2, -17, '#ffffff'],
    [-3.2, -5.4, '#e8443a'],
    [4.2, -5.6, '#d8428f'],
    [-8.9, -5.4, '#ffd54a'],
    [9.7, -5.8, '#e8443a'],
    [-19.8, -9.2, '#d8428f'],
    [-22.4, -8.6, '#e8443a'],
    [-13.4, -2.8, '#ffffff'],
    [-4.8, 7.8, '#e8443a'],
    [8.2, 4.8, '#d8428f'],
    [-26.7, 9.8, '#ffd54a'],
  ])
    W.put(Y.saksi(c, (x * 2) & 1), x, z, { col: 0.35 });
  // meydan: yaşlı zeytin, çeşme, oturaklar, balık tezgâhı
  W.put(T.zeytin(1), 4.4, -9.2, { s: 1.9, col: 0.8 });
  W.put(P.cesme(), -4.6, -15.6, { ry: 0.7, box: [2.4, 1.6] });
  for (const [x, z, a] of [
    [5.2, -11.6, -0.9],
    [2.4, -7.6, 2.8],
    [-5.4, 17.2, PI],
    [-10.8, 17, PI],
    [39.6, 10, 0],
  ])
    W.put(X.bank(), x, z, { ry: a, box: [1.8, 0.6] });
  // seyir taşı: sırtın alçak duvarı
  for (const [x, z, a] of [
    [-11.6, 15.8, 0.1],
    [-8, 15.6, 0],
    [-4.4, 15.9, -0.12],
  ])
    W.put(P.wallStone(3.4, 0.62), x, z, { ry: a, box: [3.4, 0.6] });
  // değirmen yolu ve fener yolu ışıkları
  for (const [x, z] of [
    [-22.8, -33],
    [4.4, -31.6],
    [-4.4, -31.6],
    [2.8, -1.6],
    [-1.4, 6],
    [-12.2, 21.4],
    [12, 10.4],
    [24, 14.4],
    [36, 15.4],
    [-28, -6.4],
    [-29.4, 16],
    [2.6, 34.4],
  ])
    W.put(P.lampPost(), x, z, { col: 0.2 });
  // fener burnu: Beste'nin rüzgâr çanları
  [
    [31.4, 10.4, 0.5],
    [35, 10.8, -0.3],
    [41.4, 9.6, 0.2],
    [40.4, 17.2, 2.8],
    [44.6, 17.8, 2.4],
    [52.6, 18, 1.2],
    [54.4, 11.4, 0],
  ].forEach(([x, z, a], i) => W.put(E.canDirek(i % 3), x, z, { ry: a, col: 0.3 }));
  W.collide(50.1, 10.1, 1.9);
  W.boxes.push({ x: 50.1, z: 10.1, w: 1.6, d: 1.6, c: 1, s: 0 });
  // zeytinlik: taş setler, taş değirmen, küpler
  for (const [x, z, a] of [
    [12, 17.4, 0.2],
    [15.6, 17.8, 0],
    [23, 18.4, -0.1],
    [11.4, 28.8, 0.3],
    [24.6, 30.6, 0.2],
    [28, 23.4, 1.4],
  ])
    W.put(P.wallStone(3.4, 0.7), x, z, { ry: a, box: [3.4, 0.6] });
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 4; j++) {
      const x = 10.6 + i * 3.7 + (j % 2) * 1.6 + (r() - 0.5),
        z = 20 + j * 3.6 + (r() - 0.5);
      if (Math.hypot(x - 18, z - 23) < 2.4 || adaR(x, z) > 0.84 || !W.free(x, z, 1)) continue;
      W.put(T.zeytin((i + j) % 3), x, z, { s: 0.95 + r() * 0.35, ry: r() * 6, col: 0.42 });
    }
  W.put(Y.zeytinTasi(), -28.4, 11.4, { ry: 0.5, col: 1.3 });
  for (const [x, z] of [
    [-27.4, 4.4],
    [-27.9, 5.4],
    [-26.8, 5.2],
  ])
    W.put(Y.kup(1, '#a8694a'), x, z, { col: 0.4, s: 1.15 });
  // bağ: rüzgâra eğilmiş alçak kütükler
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 5; j++) {
      const x = -46 + i * 1.9,
        z = -0.6 + j * 2;
      if (adaR(x, z) < 0.9 && W.free(x, z, 0.4)) W.put(E.bagKutuk((i + j) % 4), x, z, { ry: i + j, s: 1.05, col: 0.42 });
    }
  // kumsal
  [
    [-30, -27.4, '#2f7fc0'],
    [-33.6, -25.4, '#e8646a'],
    [-37, -22, '#f0b03f'],
    [-14.4, 41.6, '#2f7fc0'],
    [-3, 45.8, '#f0b03f'],
  ].forEach(([x, z, c], i) => W.put(E.hasirGolge(c), x, z, { ry: i * 0.7, col: 0.35 }));
  // lavanta, kaktüs, zakkum, servi
  for (const [x, z, a, L] of [
    [-20.6, -7.9, 0, 3],
    [13.6, 0.2, 0.2, 3],
    [-11.8, -9.8, 0.3, 2],
    [-2.6, 13, 0.7, 2],
    [30, 11.6, 0.3, 3],
    [-22, 17.8, 0, 3],
  ])
    W.put(E.lavanta(L), x, z, { ry: a });
  for (const [x, z, s] of [
    [-22.4, -14.6, 1.5],
    [13.4, -9, 1.7],
    [15, -20.6, 1.6],
    [-28.6, -8.4, 1.3],
    [13.4, 5.2, 1.4],
  ])
    W.put(T.servi(0), x, z, { s, col: 0.5 });
  W.scatter(16, (x, z, r) => W.put(E.kaktus((r() * 3) | 0), x, z, { s: 0.9 + r() * 0.6, ry: r() * 6, col: 0.5 }), { r1: 48, pd: 2.2, minY: 1.4 });
  W.scatter(
    18,
    (x, z, r) => W.put(P.bush('#7fb05a', '#4a7f4a', (r() * 4) | 0, ['#e8649a', '#ffffff', '#f0a0c0'][(r() * 3) | 0]), x, z, { s: 0.9 + r() * 0.8, ry: r() * 6 }),
    { r1: 48, pd: 1.6, minY: 1.2 },
  );
  W.scatter(12, (x, z, r) => W.put(T.zeytin((r() * 3) | 0), x, z, { s: 0.9 + r() * 0.5, ry: r() * 6, col: 0.4 }), { r1: 48, pd: 2.6, minY: 1.8 });
  W.scatter(26, (x, z, r) => W.put(P.rock((r() * 6) | 0, '#e6dac6', '#b3a394'), x, z, { s: 0.5 + r() * 0.8, ry: r() * 6, col: 0.55 }), { r1: 52, pd: 1.8, minY: 0.2 });
  // denizdeki kaya kemeri ve sivri kayalar
  for (const [x, z, a, s] of [
    [33, -45, 0.5, 1.15],
    [-49, -33, -0.7, 0.9],
  ]) {
    W.put(E.kayaKemer(), x, z, { y: -0.6, ry: a, s });
    E.kopuk(W, x - C(a) * 4.6 * s, z + S(a) * 4.6 * s, 2.9 * s);
    E.kopuk(W, x + C(a) * 4.4 * s, z - S(a) * 4.4 * s, 2.5 * s);
  }
  [
    [44, -36, 1.2],
    [57, 0, 1],
    [58.5, 20, 1.4],
    [36, 45, 1.3],
    [-34, 50, 1.2],
    [-56, 26, 1.3],
    [22, 53, 1],
    [-57, -8, 0.8],
  ].forEach(([x, z, s], i) => {
    W.put(E.denizKaya(i % 4), x, z, { y: -0.8, s, ry: i });
    E.kopuk(W, x, z, 2.2 * s);
  });
  for (const [x, z, c] of [
    [-22, -44, '#e8443a'],
    [22, -46, '#f0b03f'],
    [6, -52, '#2f8f86'],
  ]) {
    const m = W.mesh(X.samandira(c), x, 0, z);
    W.anim.push(t => {
      m.position.y = -0.05 + S(t * 1.2 + x) * 0.12;
      m.rotation.z = S(t * 0.9 + z) * 0.14;
    });
  }
  // canlılar
  hayvan(W, 'kedi', -17.2, -31, { c: '#e8a45a', ry: 2.4 });
  hayvan(W, 'kedi', 3.4, -13.8, { c: '#f4efe6', ry: 0.6 });
  hayvan(W, 'kedi', -3.4, 1.4, { c: '#6a6478', ry: 1.8 });
  hayvan(W, 'keci', 23, 25.6, { c: '#e8dcc8', gez: 2.2 });
  hayvan(W, 'keci', 13.6, 21.2, { c: '#8a5f42', gez: 1.6 });
  hayvan(W, 'marti', 0.7, -45.8, { y: 1.05, ry: 2.6, col: 0 });
  hayvan(W, 'marti', 14.9, -40.6, { y: 1.05, ry: 3.6, col: 0 });
  E.suru(W, 6, 13, -34, 13, 6, '#ffffff', 0.3, 2);
  E.suru(W, 44, 15, 14, 9, 4, '#ffffff', -0.34, 5);
  E.yunus(W, 4, -58, 1.5, 3, 11, 0);
  E.yunus(W, 9, -60, 1.5, 3, 11, 0.9);
};
