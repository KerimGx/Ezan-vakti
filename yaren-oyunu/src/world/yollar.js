// Şehirler arası uzun yollar. Her yol kendi yerel ekseninde yazılır: u ilerleme yönü, v sağa kayma. Dünya konumuna Y.p çevirir
import * as P from './props.js';
import * as X from './props2.js';
import { noise, fbm, ss, lerp, rng, mixc } from './kit.js';
import { doseme, namazTasi, abdestTasi, KIBLE } from './cami.js';
import { mikat, hurma, deve } from './mekke.js';
import { Q2, YOL2_IDS } from './yeni/yollar2.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  T = P.trees,
  sq = Math.sqrt;
export const YOL_IDS = ['yol_ova', 'yol_teras', 'yol_vadi', 'yol_magara', 'yol_doruk', 'yol_kale', 'yol_liman', 'yol_orman', 'yol_bozkir', 'yol_mekke', ...YOL2_IDS];
const YON = {
  e: { b: PI / 2, p: (u, v) => [u, v], t: (x, z) => [x, z] },
  n: { b: PI, p: (u, v) => [v, -u], t: (x, z) => [-z, x] },
  s: { b: 0, p: (u, v) => [-v, u], t: (x, z) => [z, -x] },
};
const egri = q => {
  const L = [];
  for (let i = 0; i < q.length - 1; i++) {
    const n = Math.max(1, Math.round(sq((q[i + 1][0] - q[i][0]) ** 2 + (q[i + 1][1] - q[i][1]) ** 2) / 2)),
      P0 = q[Math.max(0, i - 1)],
      A = q[i],
      B = q[i + 1],
      D = q[Math.min(q.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const t = k / n,
        cr = e => 0.5 * (2 * A[e] + (B[e] - P0[e]) * t + (2 * P0[e] - 5 * A[e] + 4 * B[e] - D[e]) * t * t + (3 * A[e] - P0[e] - 3 * B[e] + D[e]) * t * t * t);
      L.push([cr(0), cr(1)]);
    }
  }
  L.push(q[q.length - 1]);
  return L;
};
const uzak = (L, u, v) => {
  let m = 1e9;
  for (let i = 0; i < L.length - 1; i++) {
    const a = L[i],
      b = L[i + 1],
      dx = b[0] - a[0],
      dz = b[1] - a[1],
      ex = u - a[0],
      ez = v - a[1];
    let t = (ex * dx + ez * dz) / (dx * dx + dz * dz || 1);
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = ex - dx * t,
      pz = ez - dz * t,
      d = px * px + pz * pz;
    if (d < m) m = d;
  }
  return sq(m);
};
/** q: { ad, alt, a, b, yon, N, ana[[u,v]], ara[[[u,v]..]], cep[{u,v,r}], yuk(u,v), dv: [iç, dış, yükseklik], tas... } */
function kur(id, q) {
  const N = q.N || 156,
    o = N / 2,
    D = YON[q.yon];
  q.ana.splice(1, 0, [-o + 8, 0]);
  q.ana.splice(-1, 0, [o - 8, 0]);
  if (q.kopru) (q.duz = q.duz || []).push({ u: q.kopru[0], v: q.kopru[1], r: q.kopru[2] / 2 + 3, h: q.kopru[4] ?? 1, fall: 6 });
  const ana = egri(q.ana),
    ara = (q.ara || []).map(egri),
    dv = q.dv || [9, 26, 9];
  let boy = [0];
  for (let i = 1; i < ana.length; i++) boy.push(boy[i - 1] + sq((ana[i][0] - ana[i - 1][0]) ** 2 + (ana[i][1] - ana[i - 1][1]) ** 2));
  const TB = boy[boy.length - 1];
  const Y = {
    N,
    L: TB,
    p: D.p,
    t: D.t,
    r: (a = 0) => D.b - a,
    /** yolun başından t (0-1) kadar ötede, sağa `yan` kadar: [u, v, yön açısı] */
    at(t, yan = 0) {
      const s = t * TB;
      let i = 1;
      while (i < boy.length - 1 && boy[i] < s) i++;
      const a = ana[i - 1],
        b = ana[i],
        k = (s - boy[i - 1]) / (boy[i] - boy[i - 1] || 1),
        g = Math.atan2(b[1] - a[1], b[0] - a[0]);
      return [a[0] + (b[0] - a[0]) * k - S(g) * yan, a[1] + (b[1] - a[1]) * k + C(g) * yan, g];
    },
    d: (u, v) => {
      let m = uzak(ana, u, v);
      for (const l of ara) m = Math.min(m, uzak(l, u, v) + 1.5);
      for (const c of q.cep || []) m = Math.min(m, Math.max(0, sq((u - c.u) ** 2 + (v - c.v) ** 2) - c.r));
      return m;
    },
  };
  const pt = ([u, v]) => {
      const [x, z] = D.p(u, v);
      return [x, z];
    },
    yer = c => {
      const [x, z] = D.p(c.u, c.v),
        f = { ...c, x, z };
      delete f.u;
      delete f.v;
      if (f.w && q.yon !== 'e') {
        const w = f.w;
        f.w = f.d;
        f.d = w;
      }
      return f;
    };
  const e = 6,
    g = 12,
    Z = {
      name: q.ad,
      sub: q.alt,
      size: N,
      yol: [q.a, q.b],
      Y,
      music: q.music || (['yol_magara', 'yol_doruk', 'yol_kale'].includes(id) ? 'yol2' : 'yol'),
      amb: q.amb || 'ruzgar',
      arena: q.arena,
      lit: q.lit,
      spawn: {},
      shrine: null,
      tower: null,
      pal: q.pal,
      flowers: q.cicek,
      grassH: q.cim ?? 1,
      light: q.isik,
      sky: q.gok,
      fog: q.sis,
      mount: q.dag || null,
      water: q.su,
      seaSize: q.deniz,
      deniz: q.acik,
      ucurum: q.ucurum,
      lvA: q.lvA,
      aydin: q.aydin,
      kible: q.kible,
      snow: q.kar,
      ada: q.ada,
      h: (x, z) => {
        const [u, v] = D.t(x, z),
          d = Y.d(u, v) + (noise(x * 0.11, z * 0.11) - 0.5) * 5;
        let h =
          q.yuk(u, v) +
          fbm(x * 0.05 + id.length, z * 0.05, 3) * (q.puruz ?? 1.8) +
          ss(dv[0], dv[1], d) * dv[2] * (0.75 + noise(x * 0.06 + 9, z * 0.06) * 0.5) +
          ss(o - 11, o - 1, Math.max(Math.abs(v), Math.abs(u) - (d < 9 ? 99 : 0)) + noise(x * 0.12, z * 0.12) * 4) * (q.kenar ?? 17);
        return q.kiyi ? q.kiyi(h, u, v, d) : h;
      },
      rivers: q.dere && [{ pts: q.dere.pts.map(pt), w: q.dere.w, bed: q.dere.bed }],
      flats: (q.duz || []).map(yer),
      paths: [{ pts: q.ana.map(pt), w: q.gen || 2.1, soft: q.yum ?? 4, min: q.min, vis: !q.acik }, ...(q.ara || []).map(l => ({ pts: l.map(pt), w: 1.25, min: q.min }))],
      paint:
        q.boya &&
        ((x, z, h, ny, c, e2) => {
          const [u, v] = D.t(x, z);
          return q.boya(u, v, h, ny, c, e2, x, z);
        }),
    };
  const [ax, az] = D.p(-o + e, 0),
    [bx, bz] = D.p(o - e, 0),
    A = D.p(-o + g + 1, 0),
    B = D.p(o - g - 1, 0);
  Z.exits = [
    { x: ax, z: az, r: 3, to: q.a, at: '', name: '' },
    { x: bx, z: bz, r: 3, to: q.b, at: '', name: '' },
  ];
  Z.entry = { a: { x: A[0], z: A[1], ry: D.b }, b: { x: B[0], z: B[1], ry: D.b + PI } };
  Z.spawn = { ...Z.entry.a };
  const [sx, sz] = D.p(...q.tas);
  Z.shrine = { x: sx, z: sz };
  if (q.namaz) {
    const [nx, nz] = D.p(...q.namaz);
    Z.namaz = { x: nx, z: nz };
    const nh = Z.h(nx, nz);
    Z.flats.push({ x: nx, z: nz, r: 4.2, h: nh, fall: 6 });
    {
      const kb = q.kible ?? KIBLE;
      Z.cesme = [nx - C(kb) * 3.1, nz + S(kb) * 3.1];
    }
    Z.alan = (x, z, m = 0) => sq((x - nx) ** 2 + (z - nz) ** 2) < 3.9 + m;
  }
  Z.build = W => {
    const K = (g0, u, v, a = 0, c, o2 = {}) => {
      const [x, z] = D.p(u, v);
      if (o2.bos && W.T.pd(x, z) < o2.bos) return;
      W.put(g0, x, z, { ry: Y.r(a), ...(Array.isArray(c) ? { box: c } : c ? { col: c } : {}), ...o2 });
      return [x, z];
    };
    Y.K = K;
    for (const s of q.acik ? [] : [-1, 1]) {
      const u = s * (o - 9.5);
      K(P.arch(q.kemer?.[0] || '#e6dcc8', q.kemer?.[1] || '#e2574c'), u, 0, 0);
      for (const k of [-2, 2]) W.collide(...D.p(u, k), 0.7);
      K(P.sign(), u - s * 5.5, 3.6, s > 0 ? PI : 0, 0.2);
    }
    if (q.kopru) {
      const [u, v, L, w = 3] = q.kopru,
        [x, z] = D.p(u, v),
        y = W.T.h(...D.p(u - L / 2 - 1, v)) - 0.1;
      W.put(P.bridge(L, w), x, z, { y, ry: q.yon === 'e' ? PI / 2 : 0 });
      W.bridge = { x, z, L, w, y, ns: q.yon !== 'e' };
    }
    if (Z.namaz) {
      namazgah(W, Z.namaz);
      W.alan = Z.alan;
    }
    q.kurul(W, K, Y);
    const n = q.acik ? 0 : q.fener || 13;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.6) / n,
        [u, v, a] = Y.at(t, i % 2 ? 3 : -3),
        [x, z] = D.p(u, v);
      if (
        Math.abs(u) > o - 11 ||
        !W.free(x, z, 0.5) ||
        W.T.pd(x, z) < 0.5 ||
        (q.su && W.T.h(x, z) < q.su.y + 0.3) ||
        (q.kopru && Math.abs(u - q.kopru[0]) < q.kopru[2] / 2 + 2)
      )
        continue;
      W.put(P.lampPost(), x, z, { ry: Y.r(a), col: 0.2 });
    }
    const yakin = (R, f) => (x, z, r) => {
      const [u, v] = D.t(x, z);
      if (Y.d(u, v) < R) f(x, z, r, u, v);
    };
    q.ek(W, { K, Y, yakin, R: o - 3 });
  };
  return Z;
}
/** yol namazgâhı: taş döşeme, kıble taşı ve abdest musluğu */
export function namazgah(W, { x, z }) {
  const KIB = W.Z.kible ?? KIBLE,
    y = W.height(x, z),
    s = S(KIB),
    c = C(KIB),
    p = (u, v) => [x + u * c + v * s, z - u * s + v * c];
  W.put(doseme(4.6, 4.2), x, z, { y: y + 0.02, ry: KIB });
  const [a, b] = p(0, 2.05);
  W.put(namazTasi(), a, b, { y, ry: KIB + PI, box: [1.5, 0.4] });
  const [d, e] = p(-3.1, 0);
  W.put(abdestTasi(), d, e, { y: W.height(d, e), ry: KIB + PI / 2, col: 0.5 });
  for (const u of [-1.8, 1.8]) {
    const [f, g] = p(u, 2.0);
    W.put(P.lampPost(), f, g, { ry: KIB, col: 0.2 });
  }
}
// ---- ortak renk ve ışıklar ----
const GUN = {
  isik: { sun: [0.5, 0.74, 0.42], c: '#ffeec8', i: 2.75, sky: '#cfe6ff', gr: '#b9ab84', hi: 1.45 },
  gok: { top: '#3d96e2', mid: '#a0daf4', low: '#fdf2d2', cloud: 0.58 },
  sis: { a: '#cde8f3', b: '#ffefc6', near: 34, far: 122, y: 0, h: 0.05 },
  dag: {
    layers: [
      [118, 15, '#86b09c', 4.1],
      [150, 29, '#9fc2da', 1.7],
    ],
    snow: '#eef6ff',
  },
};
const agac = (W, x, z, r, o = {}) => W.put(o.g || T.yaprakli((r() * 4) | 0, o.c, o.c2), x, z, { s: (o.s || 0.85) + r() * 0.45, ry: r() * 6, col: 0.4 }),
  kaya = (c1, c2, m) => (x, z, r, W) => W.put(P.rock((r() * 6) | 0, c1, c2, m), x, z, { s: 0.5 + r() * 0.8, ry: r() * 6, col: 0.55 });
const sac = (W, yk, R, L) => {
  for (const [n, f, o = {}] of L) W.scatter(n, yk(o.R || 34, f), { r1: R, pd: 2, ...o });
};
const Q = {
  // Çınaraltı → Gelincik Ovası: dere, söğütler, kavaklar
  yol_ova: {
    ad: 'Söğütlü Yol',
    alt: 'Dere boyunca, kavakların gölgesinde',
    a: 'koy',
    b: 'ova',
    yon: 'e',
    arena: 'cayir',
    amb: 'kus',
    lit: 'f_ova',
    ...GUN,
    pal: { g1: '#97cf60', g2: '#74bd57', g3: '#c3da70', path: '#e5c792', sand: '#ead7a4', rock: '#ac9e94', rock2: '#91868e' },
    cicek: ['#ff6b5a', '#ffd54a', '#ffffff'],
    su: { y: -0.55, a: '#8be6e0', b: '#2d8cba' },
    ana: [
      [-78, 0],
      [-64, 1],
      [-50, -8],
      [-36, -21],
      [-20, -24],
      [-6, -24],
      [8, -24],
      [24, -14],
      [34, 6],
      [46, 20],
      [58, 12],
      [66, 1],
      [78, 0],
    ],
    ara: [
      [
        [-37, -20],
        [-46, 2],
        [-40, 22],
        [-44, 38],
      ],
      [
        [25, -13],
        [36, -32],
        [47, -43],
      ],
      [
        [33, 4],
        [18, 14],
        [6, 28],
        [2, 42],
      ],
    ],
    cep: [
      { u: -44, v: 40, r: 8 },
      { u: 48, v: -44, r: 8 },
      { u: 2, v: 42, r: 8 },
    ],
    yuk: () => 0.6,
    puruz: 2,
    dv: [10, 30, 6],
    dere: {
      pts: [
        [-12, -78],
        [-6, -44],
        [-6, -6],
        [-14, 14],
        [-22, 30],
        [-18, 52],
        [-26, 78],
      ],
      w: 3.3,
      bed: -2.2,
    },
    kopru: [-6, -24, 11],
    tas: [17, -22.5],
    kurul(W, K, Y) {
      K(P.cesme(), 22.5, -8, PI, [3, 2]);
      K(X.bank(), 31.5, -9, PI / 2 + 0.5, [1.8, 0.6]);
      K(X.kulube(), -49, 41, 0.4, [5.4, 4.6]);
      for (const [u, v, a] of [
        [-38, 36, 0.4],
        [-36, 40, 1.4],
        [44, -48, 2],
        [53, -40, 0.3],
      ])
        K(X.balya(), u, v, a, 0.9);
      for (const [u, v] of [
        [-40, 45],
        [50, -48],
      ])
        K(X.yigin(), u, v, 0, 1.1);
      for (const [u, v, k] of [
        [-3, -12, 0],
        [-9, -34, 1],
        [-11, 4, 2],
        [-15, 22, 0],
        [-24, 38, 1],
        [-4, -40, 2],
      ])
        K(X.saz(k), u, v, k, 0, { s: 1.15 });
      for (const [u, v, k] of [
        [-7, -14, 0],
        [-9, 0, 1],
        [-19, 24, 0],
        [-20, 40, 1],
      ])
        K(X.nilufer(k), u, v, 0, 0, { y: -0.53 });
      for (let i = 0; i < 10; i++)
        for (const s of [-1, 1]) {
          const [u, v, a] = Y.at(0.075 + i * 0.0165, s * 4.6);
          K(X.kavak((i + (s > 0)) % 3), u, v, a, 0.4, { s: 1 + (i % 3) * 0.1, bos: 0.9 });
        }
      K(P.boat('#3f8fc0'), 4, 36, 1, 0, { y: -0.45, s: 1.1 });
      K(P.fence(5), 38, 25, -0.9);
      K(P.fence(4), 50, 26.5, 0.3);
    },
    ek(W, { yakin, R }) {
      sac(W, yakin, R, [
        [62, (x, z, r) => agac(W, x, z, r, r() < 0.22 ? { c: '#ffc9d6', c2: '#e58aa8' } : { c: r() < 0.4 ? '#b6d66e' : '#86c75c', c2: '#4a9a4f' }), { pd: 4 }],
        [16, (x, z, r) => W.put(T.findik((r() * 4) | 0), x, z, { s: 1.2, col: 0.5 }), { pd: 3 }],
        [24, (x, z, r) => kaya('#b9ada2', '#857a84', '#92b858')(x, z, r, W), { pd: 2.6 }],
        [
          64,
          (x, z, r) => W.put(P.bush('#97cf60', '#4f9c4c', (r() * 4) | 0, r() < 0.5 ? ['#ff8fae', '#ffd54a', '#ffffff'][(r() * 3) | 0] : 0), x, z, { s: 0.6 + r() * 0.6 }),
        ],
      ]);
      W.floatBalloon(20, 34, -50, 0);
    },
  },
  // Ova → Ak Teraslar: zeytinli yokuş, eski sütunlar
  yol_teras: {
    ad: 'Zeytinli Yokuş',
    alt: 'Bin yıllık zeytinlerin arasından',
    a: 'ova',
    b: 'teras',
    yon: 'n',
    arena: 'cayir',
    lit: 'f_ova',
    ...GUN,
    dag: null,
    dag2: 1,
    pal: { g1: '#b4d272', g2: '#97c065', g3: '#dbdc84', path: '#efdcb6', sand: '#f3e2ba', rock: '#efe6da', rock2: '#cfc4bc', cl0: 0.6, cl1: 0.84, band: 2.8 },
    cicek: ['#c98cff', '#ffffff', '#ff9ec4'],
    cim: 0.9,
    ana: [
      [-78, 0],
      [-64, 0],
      [-51, 13],
      [-40, 27],
      [-24, 29],
      [-13, 13],
      [-6, -8],
      [6, -25],
      [22, -29],
      [34, -14],
      [44, 7],
      [55, 11],
      [66, 1],
      [78, 0],
    ],
    ara: [
      [
        [-24, 29],
        [-10, 38],
        [4, 43],
      ],
      [
        [5, -24],
        [-8, -36],
        [-22, -41],
      ],
      [
        [34, -13],
        [46, -26],
        [55, -38],
      ],
    ],
    cep: [
      { u: 6, v: 44, r: 8 },
      { u: -24, v: -42, r: 8 },
      { u: 56, v: -40, r: 8 },
    ],
    yuk: u => lerp(0.4, 8.5, ss(-62, 62, u)),
    dv: [9, 24, 8],
    tas: [-17, 26.5],
    namaz: [30, -34],
    kurul(W, K) {
      for (const [u, v, b] of [
        [2, 40, 0],
        [7, 39, 1],
        [11, 42, 0],
        [11, 47, 1],
        [6, 50, 0],
        [1, 48, 0],
      ])
        K(P.column(3.4 - b * 1.6, b), u, v, 0, 0.55);
      K(P.column(2.4, 1), 6, 44.5, 0.7, 0.5, { rz: 1.5, dy: 0.3 });
      for (const [u, v, s] of [
        [55, 5, 0.9],
        [59, 7.5, 0.75],
        [49, 15.6, 1],
        [53.5, 17.4, 0.8],
      ]) {
        const [x, z] = W.Z.Y.p(u, v);
        if (W.T.pd(x, z) > 0.6) W.pool(x, z, s);
      }
      K(P.well(), -27, -40, 0, 0.95);
      K(P.basket(), -48, 21.5, 0, 0.4);
      K(P.basket(), -36, 32, 0, 0.4);
      K(X.bank(), -2, -20, -PI / 2, [0.6, 1.8]);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) K(T.zeytin((i + j) % 3), -56 + i * 5.2, -21 + j * 5, i, 0.4, { s: 1.15 });
      for (const [u, v, a] of [
        [-58, -24, 0],
        [-40, -25, 0],
      ])
        K(P.fence(5), u, v, a);
      K(P.wallStone(5, 1), 12, -20, 0.2, [5, 0.8]);
      K(P.wallStone(4, 0.8), -20, 34, -0.5, [4, 0.8]);
    },
    ek(W, { yakin, R }) {
      sac(W, yakin, R, [
        [74, (x, z, r) => W.put(r() < 0.72 ? T.zeytin((r() * 3) | 0) : T.servi((r() * 3) | 0), x, z, { s: 0.95 + r() * 0.45, ry: r() * 6, col: 0.4 }), { pd: 3.6 }],
        [40, (x, z, r) => kaya('#f4ece2', '#c9c0ba')(x, z, r, W), { pd: 2.4 }],
        [
          60,
          (x, z, r) => W.put(P.bush('#b4d272', '#74a25a', (r() * 4) | 0, r() < 0.6 ? ['#c98cff', '#ffffff', '#ff9ec4'][(r() * 3) | 0] : 0), x, z, { s: 0.5 + r() * 0.6 }),
        ],
      ]);
    },
  },
  // Ova → Peri Vadisi: bağlar, ilk peri bacaları
  yol_vadi: {
    ad: 'Bağlar Yolu',
    alt: 'Üzüm kokusu ve ilk taş bacalar',
    a: 'ova',
    b: 'vadi',
    yon: 'e',
    arena: 'cayir',
    lit: 'f_ova',
    isik: { sun: [-0.6, 0.56, 0.44], c: '#ffdca6', i: 2.9, sky: '#ffe8d4', gr: '#b89a78', hi: 1.45 },
    gok: { top: '#4b8bdc', mid: '#ffd8b0', low: '#fff0c4', cloud: 0.5, cc: '#fff6ea', cs: '#ecb8a4' },
    sis: { a: '#f0e0c8', b: '#ffe8b4', near: 34, far: 124, y: 0, h: 0.05 },
    dag: {
      layers: [
        [118, 15, '#c9a080', 7.1],
        [150, 28, '#c79fa4', 3.3],
      ],
    },
    pal: { g1: '#c3cb6a', g2: '#a9b95c', g3: '#ddc874', path: '#edcd9c', sand: '#efd4a4', rock: '#e3b793', rock2: '#bd866c', cl0: 0.6, cl1: 0.84, band: 2.4 },
    cicek: ['#ffd54a', '#ff8f5a', '#ffffff'],
    cim: 0.9,
    ana: [
      [-78, 0],
      [-62, 0],
      [-48, 17],
      [-30, 25],
      [-12, 16],
      [0, -4],
      [12, -21],
      [30, -27],
      [46, -16],
      [58, -2],
      [66, 0],
      [78, 0],
    ],
    ara: [
      [
        [-30, 25],
        [-25, 40],
        [-13, 48],
      ],
      [
        [-1, -3],
        [-16, -13],
        [-31, -23],
        [-40, -35],
      ],
      [
        [30, -27],
        [38, -40],
        [51, -46],
      ],
    ],
    cep: [
      { u: -11, v: 48, r: 8 },
      { u: -42, v: -37, r: 8 },
      { u: 53, v: -46, r: 8 },
    ],
    yuk: u => lerp(0.6, 3.2, ss(-40, 60, u)),
    puruz: 2.4,
    dv: [10, 26, 9],
    tas: [-14, 11.6],
    duz: [{ u: -44, v: -3, r: 9, h: 1.4, fall: 7 }],
    kurul(W, K) {
      for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) K(X.asma((i + j) % 2), -51 + i * 3.1, -9 + j * 3, PI / 2, [2.4, 0.5]);
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) K(X.asma((i + j) % 2), 13 + i * 3.1, -14 + j * 3, PI / 2, [2.4, 0.5]);
      K(X.kulube(), -46, -40, 0.7, [5.4, 4.6]);
      K(P.stall('#8f5fb0', 0), -36, 28.5, -PI / 2 - 0.3, [2.6, 1.6]);
      for (const [u, v, h, s] of [
        [44, -23, 6.5, 1],
        [54, -16, 7.5, 1.05],
        [60, 8.5, 7, 1],
        [38, -33.5, 5.5, 0.9],
        [57, -51, 8, 1.1],
        [64, -9, 6, 0.9],
        [47, -53, 6, 1],
      ])
        K(P.chimneyRock((Math.abs(u + v) % 4) | 0, h, u < 55), u, v, 2, h * 0.27 + 0.5, { s });
      K(P.basket(), -34, 31, 0, 0.4);
      K(P.basket(), 20, -17.4, 0, 0.4);
      K(X.bank(), 4, -4, PI, [0.6, 1.8]);
      K(X.yigin(), -8, 52, 0, 1.1);
      K(X.balya(), -16, 52, 1, 0.9);
    },
    ek(W, { yakin, R }) {
      sac(W, yakin, R, [
        [
          44,
          (x, z, r, u) =>
            u < 20
              ? agac(W, x, z, r, { c: r() < 0.4 ? '#c9d272' : '#a8c25c', c2: '#6f9a48' })
              : W.put(P.chimneyRock((r() * 4) | 0, 4 + ((r() * 4) | 0), 0), x, z, { s: 0.7 + r() * 0.5, ry: r() * 6, col: 1.6 }),
          { pd: 4.4, avoid: 2 },
        ],
        [22, (x, z, r) => W.put(T.zeytin((r() * 3) | 0), x, z, { s: 1 + r() * 0.3, col: 0.4 }), { pd: 3.6 }],
        [30, (x, z, r) => kaya('#e6c0a0', '#b08a78')(x, z, r, W), { pd: 2.6 }],
        [
          52,
          (x, z, r) => W.put(P.bush('#c3cb6a', '#8a9a4c', (r() * 4) | 0, r() < 0.5 ? ['#ffd54a', '#ff8f5a', '#ffffff'][(r() * 3) | 0] : 0), x, z, { s: 0.5 + r() * 0.6 }),
        ],
      ]);
      W.floatBalloon(30, 30, 20, 1);
      W.floatBalloon(-20, 36, -56, 2);
    },
  },
  // Peri Vadisi → Kristal Mağara: dar, kızıl geçit
  yol_magara: {
    ad: 'Kızıl Geçit',
    alt: 'Yankının sana cevap verdiği kanyon',
    a: 'vadi',
    b: 'magara',
    yon: 'n',
    arena: 'kanyon',
    lit: 'f_vadi',
    isik: { sun: [-0.5, 0.7, 0.4], c: '#ffbd86', i: 2.8, sky: '#ffcfbc', gr: '#a86f6c', hi: 1.5 },
    gok: { top: '#6a6fc4', mid: '#ffb49a', low: '#ffdca4', cloud: 0.42, cc: '#ffeadb', cs: '#d98a92' },
    sis: { a: '#ecb8a4', b: '#ffd49a', near: 22, far: 96, y: 0, h: 0.08 },
    dag: {
      layers: [
        [118, 26, '#c07c70', 2.1],
        [150, 38, '#b48298', 6.3],
      ],
      ridged: 1,
    },
    pal: { g1: '#cdaf6c', g2: '#bd9a60', g3: '#a9a562', path: '#efc598', sand: '#eec594', rock: '#dd9a72', rock2: '#b3684f', cl0: 0.62, cl1: 0.84, band: 2.2 },
    cicek: ['#ff8f5a', '#ffd54a', '#c98cff'],
    cim: 0.55,
    su: { y: -1.3, a: '#9ff0dc', b: '#3a9aa0' },
    kemer: ['#e2a47c', '#8f5fb0'],
    ana: [
      [-78, 0],
      [-65, 0],
      [-52, -12],
      [-38, -21],
      [-23, -14],
      [-13, 5],
      [-2, 20],
      [10, 22],
      [22, 20],
      [30, 2],
      [37, -15],
      [50, -18],
      [60, -5],
      [68, 0],
      [78, 0],
    ],
    ara: [
      [
        [-38, -21],
        [-45, -35],
        [-36, -47],
      ],
      [
        [-14, 4],
        [-27, 17],
        [-40, 25],
      ],
      [
        [30, 3],
        [43, 10],
        [53, 23],
      ],
    ],
    cep: [
      { u: -34, v: -48, r: 7 },
      { u: -42, v: 26, r: 7 },
      { u: 54, v: 25, r: 7 },
    ],
    yuk: () => 0.8,
    puruz: 1.4,
    dv: [6.5, 14, 17],
    dere: {
      pts: [
        [10, -78],
        [10, -30],
        [10, 10],
        [10, 40],
        [14, 78],
      ],
      w: 3,
      bed: -3.4,
    },
    kopru: [10, 21.6, 11],
    tas: [-34, -17],
    lvA: [20, 24],
    kurul(W, K) {
      for (const [u, v, h, s] of [
        [-58, 7, 7, 1],
        [-45, -5, 6, 0.9],
        [-30, -5, 7.5, 1],
        [-20, 15, 6, 0.9],
        [22, 7, 7, 1],
        [44, -7, 6.5, 1],
        [57, -18, 7, 0.95],
        [-38, -53, 6, 1],
        [-47, 30, 7, 1],
        [58, 30, 6, 1],
      ])
        K(P.chimneyRock((Math.abs(u) % 4) | 0, h, 1), u, v, 1.4, h * 0.27 + 0.4, { s });
      K(X.cadir('#b8323a', 0), 56, 27, 2.6, 2.6);
      K(X.oba(), 50.5, 27, 0, 0.8);
      for (const [u, v] of [
        [-1.5, 13.5],
        [0, 25.5],
        [20, 25],
        [31, 12],
        [40, -20.5],
        [62, 3.6],
      ])
        K(P.brazier(1), u, v, 0, 0.5);
      for (const [u, v, k] of [
        [58, 2.6, 0],
        [64, -7, 1],
        [55, -3.4, 2],
        [66, 4.4, 0],
      ])
        K(
          P.crystal(
            ...[
              ['#b98cff', '#6a3fd0'],
              ['#6fe8ff', '#2a7fd0'],
              ['#ff8fd0', '#b03f9a'],
            ][k],
            k,
            0.6,
          ),
          u,
          v,
          k,
          0.5,
          { s: 1 + k * 0.3 },
        );
      K(X.kutuk(0), -40, 21, 0.4, [3, 0.8]);
    },
    ek(W, { yakin, R }) {
      sac(W, yakin, R, [
        [
          40,
          (x, z, r) => W.put(P.chimneyRock((r() * 4) | 0, 4 + ((r() * 5) | 0), 0), x, z, { s: 0.6 + r() * 0.6, ry: r() * 6, col: 1.6 }),
          { pd: 3.6, avoid: 2, R: 20, slope: 1.2 },
        ],
        [16, (x, z, r) => W.put(T.olu((r() * 4) | 0), x, z, { s: 0.9 + r() * 0.4, col: 0.35 }), { pd: 2.6, R: 11 }],
        [50, (x, z, r) => kaya('#e0a884', '#a86a56')(x, z, r, W), { pd: 2, R: 16 }],
        [
          34,
          (x, z, r) => W.put(P.bush('#cdaf6c', '#93804c', (r() * 4) | 0, r() < 0.4 ? ['#ff8f5a', '#ffd54a'][(r() * 2) | 0] : 0), x, z, { s: 0.5 + r() * 0.5 }),
          { R: 14 },
        ],
      ]);
    },
  },
  // Kristal Mağara → Ak Doruk: çamların arasından kara
  yol_doruk: {
    ad: 'Çam Yokuşu',
    alt: 'Her dönemeçte biraz daha kar',
    a: 'magara',
    b: 'doruk',
    yon: 'n',
    arena: 'kar',
    amb: 'tipi',
    lit: 'f_magara',
    kar: 1,
    isik: { sun: [0.5, 0.6, 0.5], c: '#ffe2d2', i: 2.35, sky: '#bcd0ff', gr: '#8f98b8', hi: 1.55 },
    gok: { top: '#3458a8', mid: '#8fb4e6', low: '#ffdcd0', cloud: 0.55, cc: '#eef2ff', cs: '#9aa8d6' },
    sis: { a: '#b8cbea', b: '#f4d6d2', near: 26, far: 108, y: 0, h: 0.07 },
    dag: {
      layers: [
        [118, 28, '#7f93c4', 7.7],
        [150, 44, '#94a2d2', 2.9],
      ],
      ridged: 1,
      snow: '#eef3ff',
    },
    pal: { g1: '#8db47a', g2: '#769f70', g3: '#a9c08a', path: '#cdb99a', sand: '#c9c4b4', rock: '#8f97b4', rock2: '#6f78a0', cl0: 0.56, cl1: 0.8 },
    cicek: ['#ffffff', '#cfe8ff', '#c98cff'],
    cim: 0.8,
    kemer: ['#b9c4dc', '#5f9fd8'],
    ana: [
      [-78, 0],
      [-65, 0],
      [-52, 18],
      [-40, 30],
      [-28, 21],
      [-22, 0],
      [-14, -21],
      [0, -30],
      [13, -20],
      [18, 2],
      [27, 23],
      [40, 27],
      [52, 12],
      [65, 1],
      [78, 0],
    ],
    ara: [
      [
        [-40, 30],
        [-23, 40],
        [-6, 42],
      ],
      [
        [0, -30],
        [16, -41],
        [31, -42],
      ],
      [
        [40, 27],
        [52, 36],
        [58, 46],
      ],
    ],
    cep: [
      { u: -4, v: 42, r: 8 },
      { u: 33, v: -42, r: 8 },
      { u: 59, v: 47, r: 7 },
    ],
    yuk: u => lerp(0.8, 17, ss(-64, 64, u)),
    puruz: 2.4,
    dv: [8, 22, 8],
    tas: [-18, 3],
    lvA: [27, 31],
    boya: (u, v, h, ny, c, e, x, z) => {
      const k = ss(-34, 2, u + (noise(x * 0.09, z * 0.09) - 0.5) * 26);
      return k > 0.02 ? { c: mixc(c, e.pd < 0.2 ? '#cfdaea' : '#f4f9ff', k * (e.pd < 0.2 ? 0.8 : 0.96)), g: k > 0.3 ? 0 : 1 } : null;
    },
    kurul(W, K) {
      K(X.kulube(), 36, -45, -2.4, [5.4, 4.6]);
      K(P.stump(), 29, -38, 0, 0.4);
      K(X.kutuk(0), 27, -46, 0.8, [3, 0.8]);
      K(P.brazier(1), 30.6, -41.4, 0, 0.5);
      K(X.bank(), -24, -8, 0, [1.8, 0.6]);
      K(P.igloo(), 60, 50, -2.6, 2);
      K(P.iceSpike(0), 54, 48, 0, 0.5, { s: 1.4 });
      K(P.iceSpike(2), 63, 42, 0, 0.5, { s: 1.6 });
      K(X.kutuk(1), -8, 46, 0.3, [3, 0.8]);
      for (const [u, v] of [
        [-2, 46.5],
        [2, 38],
        [-9, 38.5],
      ])
        K(P.mushroom('#e2574c'), u, v, 0, 0, { s: 2 });
    },
    ek(W, { yakin, R }) {
      sac(W, yakin, R, [
        [104, (x, z, r, u) => W.put(T.cam((r() * 3) | 0, u + r() * 22 > -8 ? 1 : 0), x, z, { s: 0.85 + r() * 0.8, ry: r() * 6, col: 0.4 }), { pd: 3.4, slope: 0.85 }],
        [
          30,
          (x, z, r, u) => W.put(P.rock((r() * 6) | 0, '#a9b1cc', '#6f789e', u > -10 ? '#ffffff' : '#8db47a'), x, z, { s: 0.6 + r() * 0.9, ry: r() * 6, col: 0.6 }),
          { pd: 2.4 },
        ],
        [20, (x, z, r, u) => u > 6 && W.put(P.iceSpike((r() * 3) | 0), x, z, { s: 0.5 + r() * 0.8, ry: r() * 6, col: 0.5 }), { pd: 2.2 }],
        [30, (x, z, r, u) => u < -12 && W.put(X.egrelti((r() * 3) | 0), x, z, { s: 0.8 + r() * 0.6, ry: r() * 6 }), { pd: 1.6 }],
      ]);
    },
  },
  // Ak Doruk → Sis Kalesi: kırağı ve mor alacakaranlık
  yol_kale: {
    ad: 'Kırağı Sırtı',
    alt: 'Karın bittiği, sisin başladığı yer',
    a: 'doruk',
    b: 'kale',
    yon: 'n',
    arena: 'kar',
    amb: 'tipi',
    lit: 'f_doruk',
    isik: { sun: [-0.4, 0.58, 0.5], c: '#e4c4ff', i: 1.95, sky: '#aab0f4', gr: '#7a6aa4', hi: 1.5 },
    gok: { top: '#1a1a48', mid: '#54489a', low: '#d890b8', cloud: 0.45, cc: '#8f7fc4', cs: '#4a3f80', stars: 0.7, aurora: 0.5, sun: 0.6 },
    sis: { a: '#8f86c8', b: '#d29ac0', near: 22, far: 98, y: 0, h: 0.14 },
    dag: {
      layers: [
        [118, 28, '#6a5fa4', 1.7],
        [150, 42, '#7a6cb4', 4.1],
      ],
      ridged: 1,
      snow: '#cfcff4',
    },
    pal: { g1: '#6f6498', g2: '#5f5688', g3: '#7f70a8', path: '#a79cc4', sand: '#8f84b4', rock: '#5f5684', rock2: '#746a9c', cl0: 0.58, cl1: 0.8 },
    cicek: ['#c98cff', '#ff8fc0', '#ffffff'],
    cim: 0.6,
    kemer: ['#8f84b4', '#8f5fb0'],
    ana: [
      [-78, 0],
      [-65, 0],
      [-50, -13],
      [-36, -26],
      [-19, -27],
      [-7, -10],
      [0, 11],
      [12, 26],
      [29, 28],
      [41, 14],
      [47, -5],
      [58, -8],
      [68, 0],
      [78, 0],
    ],
    ara: [
      [
        [-19, -27],
        [-7, -40],
        [7, -46],
      ],
      [
        [-1, 10],
        [-18, 17],
        [-34, 17],
        [-42, 27],
      ],
      [
        [41, 15],
        [53, 27],
        [58, 40],
      ],
    ],
    cep: [
      { u: 9, v: -46, r: 8 },
      { u: -43, v: 29, r: 8 },
      { u: 59, v: 42, r: 7 },
    ],
    yuk: u => lerp(7, 1.2, ss(-60, 60, u)),
    dv: [8, 20, 11],
    tas: [-3.4, -5],
    lvA: [35, 39],
    boya: (u, v, h, ny, c, e, x, z) => {
      const k = 1 - ss(-20, 24, u + (noise(x * 0.09, z * 0.09) - 0.5) * 30);
      return k > 0.02 ? { c: mixc(c, e.pd < 0.2 ? '#c4cce4' : '#eef2ff', k * 0.94), g: k > 0.3 ? 0 : 1 } : null;
    },
    kurul(W, K, Y) {
      for (let i = 0; i < 9; i++) {
        const [u, v, a] = Y.at(0.12 + i * 0.095, i % 2 ? 4.6 : -4.6);
        K(P.column(3.6 - (i % 3), i % 3 ? 1 : 0), u, v, a, 0.6);
      }
      for (const [u, v] of [
        [-5.5, -18],
        [14, 21.5],
        [49.5, 4],
        [55, -12.5],
        [60, -2.5],
      ])
        K(P.brazier(1), u, v, 0, 0.5);
      K(P.wallStone(6, 1.8), 6, 31, 0.5, [6, 0.9]);
      K(P.wallStone(5, 1.4), 34, 32.5, -0.4, [5, 0.9]);
      for (const [u, v, a] of [
        [4, -50, 0.4],
        [13, -49, 1.6],
        [14, -42, 2.6],
      ])
        K(P.wallStone(4, 2.2), u, v, a, [4, 0.9]);
      K(P.well(), -47, 32, 0, 0.95);
      K(X.cadir('#4f3a78', 0), 62, 45, -2.4, 2.6);
    },
    ek(W, { yakin, R }) {
      sac(W, yakin, R, [
        [
          70,
          (x, z, r, u) => W.put(u + r() * 24 < 6 ? T.cam((r() * 3) | 0, 1) : T.olu((r() * 4) | 0), x, z, { s: 0.85 + r() * 0.7, ry: r() * 6, col: 0.4 }),
          { pd: 3.2, slope: 0.85 },
        ],
        [
          26,
          (x, z, r, u) =>
            W.put(u < 0 ? P.iceSpike((r() * 3) | 0) : P.crystal('#ff6fa8', '#7a2f8f', (r() * 3) | 0, 0.55), x, z, { s: 0.5 + r() * 0.9, ry: r() * 6, col: 0.5 }),
          { pd: 2 },
        ],
        [34, (x, z, r, u) => W.put(P.rock((r() * 6) | 0, '#7f76a4', '#4c4470', u < 0 ? '#ffffff' : 0), x, z, { s: 0.6 + r(), ry: r() * 6, col: 0.6 }), { pd: 2.4 }],
      ]);
    },
  },
  // Çınaraltı → Yakamoz Limanı: çamlı sahil
  yol_liman: {
    ad: 'Martı Yolu',
    alt: 'Lavantalar bir yanda, deniz bir yanda',
    a: 'koy',
    b: 'liman',
    yon: 's',
    lvA: [3, 50],
    arena: 'kiyi',
    amb: 'dalga_ses',
    lit: 'f_ova',
    ...GUN,
    dag: null,
    deniz: 480,
    pal: { g1: '#a0d268', g2: '#80c25c', g3: '#d4de7c', path: '#ead4ac', sand: '#f3e2b6', rock: '#c0b2a4', rock2: '#998c8e', shore: 1.3 },
    cicek: ['#b98cff', '#ffffff', '#ff8fae'],
    su: { y: 0, a: '#7ae8e4', b: '#1d80c0' },
    kemer: ['#e6dcc8', '#3f8fc0'],
    ana: [
      [-78, 0],
      [-64, 0],
      [-50, -15],
      [-34, -23],
      [-16, -14],
      [-4, 5],
      [8, 17],
      [25, 18],
      [41, 10],
      [54, -4],
      [66, 0],
      [78, 0],
    ],
    ara: [
      [
        [-34, -23],
        [-29, -38],
        [-14, -46],
      ],
      [
        [8, 17],
        [4, 27],
        [-6, 33],
      ],
      [
        [41, 10],
        [46, -8],
        [38, -26],
        [26, -36],
      ],
    ],
    cep: [
      { u: -12, v: -47, r: 8 },
      { u: -8, v: 32, r: 5 },
      { u: 24, v: -38, r: 8 },
    ],
    yuk: () => 1.5,
    puruz: 1.6,
    min: 1.05,
    dv: [10, 30, 6],
    tas: [11, 12.4],
    namaz: [-24, -26],
    duz: [{ u: 26, v: 24, r: 4, h: 1.15, fall: 4 }],
    kiyi: (h, u, v) => {
      const w = v + (noise(u * 0.07, 3) - 0.5) * 9 + ss(40, 66, Math.abs(u)) * -20;
      return lerp(Math.min(h, lerp(30, 6, ss(6, 18, w))), -4, ss(25, 38, w)) + ss(66, 77, Math.abs(u)) * ss(8, 14, Math.abs(v)) * 7;
    },
    kurul(W, K, Y) {
      const [x, z] = Y.p(26, 28),
        ry = Y.r(PI / 2);
      W.put(P.pier(11), x, z, { y: 0.3, ry });
      const [x1, z1] = Y.p(26, 25.6);
      W.decks.push({ x: x1, z: z1, L: 13.4, w: 1.9, y: 0.75, ry });
      K(P.boat('#e2574c'), 21, 37, 0.4, 1.2, { y: 0.02, s: 1.3 });
      K(P.boat('#3f8fc0'), 31.5, 35, 2.6, 1.2, { y: 0.02, s: 1.2 });
      K(X.aglar(), 17, 23, 0.3, [3.2, 0.5]);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) K(P.bush('#a98ad0', '#7a68b0', (i + j) % 4, '#c9a4ff'), -54 + i * 2.3, -36 + j * 2.6, i, 0, { s: 0.72 });
      for (let i = 0; i < 5; i++) K(P.bush('#a98ad0', '#7a68b0', i % 4, '#c9a4ff'), 14 + i * 2.6, -45 + (i % 2) * 2, i, 0, { s: 0.72 });
      K(X.bank(), 3, 20.5, PI / 2, [0.6, 1.8]);
      K(X.bank(), 45, 13.5, PI / 2 + 0.5, [1, 1.4]);
      K(P.stall('#58a4c8', 0), -8, -8, 0.8, [2.6, 1.6]);
      K(X.kulube(), 20, -43, 0, [5.4, 4.6]);
      for (const [u, v, c] of [
        [10, 52, '#e8443a'],
        [44, 48, '#f0b03f'],
      ]) {
        const [a, b] = Y.p(u, v),
          m = W.mesh(X.samandira(c), a, 0, b);
        W.anim.push(t => {
          m.position.y = -0.05 + S(t * 1.2 + a) * 0.12;
          m.rotation.z = S(t * 0.9 + b) * 0.14;
        });
      }
      K(X.saz(1), -14, 32, 0, 0, { s: 1.1 });
    },
    ek(W, { yakin, R, Y }) {
      sac(W, yakin, R, [
        [
          60,
          (x, z, r) =>
            W.put(r() < 0.5 ? T.cam((r() * 3) | 0) : r() < 0.5 ? T.zeytin((r() * 3) | 0) : T.yaprakli((r() * 4) | 0), x, z, {
              s: 0.95 + r() * 0.5,
              ry: r() * 6,
              col: 0.4,
            }),
          { pd: 3.8, minY: 1.1 },
        ],
        [
          10,
          (x, z, r) => {
            if (Y.t(x, z)[1] > 12) W.put(T.palmiye(), x, z, { ry: x, s: 1.1, col: 0.3 });
          },
          { pd: 2.6, minY: 0.6, R: 24 },
        ],
        [26, (x, z, r) => kaya('#cfc3b6', '#8f8488', '#9fc060')(x, z, r, W), { pd: 2.4, minY: 0.2 }],
        [
          48,
          (x, z, r) => W.put(P.bush('#a0d268', '#5fa054', (r() * 4) | 0, r() < 0.7 ? ['#b98cff', '#ffffff', '#ff8fae'][(r() * 3) | 0] : 0), x, z, { s: 0.5 + r() * 0.6 }),
          { minY: 1 },
        ],
      ]);
    },
  },
  // Ova → Fısıltı Ormanı: fındık bahçeleri
  yol_orman: {
    ad: 'Fındıklı Patika',
    alt: 'Bahçelerin ormana karıştığı yer',
    a: 'ova',
    b: 'orman',
    yon: 's',
    lvA: [8, 52],
    arena: 'orman',
    amb: 'kus',
    lit: 'f_ova',
    isik: { sun: [-0.5, 0.7, 0.42], c: '#fff0c4', i: 2.6, sky: '#cdeede', gr: '#8f9c68', hi: 1.42 },
    gok: { top: '#4aa2c4', mid: '#aee2dc', low: '#f8f4cc', cloud: 0.42 },
    sis: { a: '#bfe0cc', b: '#f6f0c0', near: 26, far: 104, y: 0, h: 0.1 },
    dag: {
      layers: [
        [118, 20, '#6fa582', 3.1],
        [150, 32, '#93bfae', 1.7],
      ],
    },
    pal: { g1: '#86c25c', g2: '#66aa54', g3: '#b0cc66', path: '#d6b585', sand: '#d8c493', rock: '#a09a90', rock2: '#7f7c7c' },
    cicek: ['#ffffff', '#ffd76a', '#c98cff'],
    cim: 1.1,
    su: { y: -0.6, a: '#8cecd8', b: '#2f8c94' },
    kemer: ['#d8c9a8', '#6f9f5a'],
    ana: [
      [-78, 0],
      [-63, 0],
      [-50, 15],
      [-36, 25],
      [-20, 20],
      [-10, 1],
      [0, -17],
      [14, -24],
      [26, -23],
      [36, -22.5],
      [46, -22],
      [56, -9],
      [66, 0],
      [78, 0],
    ],
    ara: [
      [
        [-36, 25],
        [-31, 40],
        [-17, 47],
      ],
      [
        [-10, 2],
        [-27, -7],
        [-42, -16],
        [-50, -29],
      ],
      [
        [13, -24],
        [8, -39],
        [-5, -48],
      ],
    ],
    cep: [
      { u: -15, v: 47, r: 8 },
      { u: -51, v: -31, r: 8 },
      { u: -7, v: -49, r: 7 },
    ],
    yuk: () => 0.8,
    puruz: 2.6,
    dv: [9, 26, 7],
    dere: {
      pts: [
        [34, -78],
        [36, -46],
        [36, -4],
        [28, 18],
        [33, 42],
        [28, 78],
      ],
      w: 3,
      bed: -2.2,
    },
    kopru: [36, -22.5, 10.5],
    tas: [-4, -5],
    duz: [{ u: 22, v: 14, r: 5, h: 0.9 }],
    kurul(W, K, Y) {
      for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) K(T.findik((i + j) % 4), -56 + i * 4, -13 + j * 3.6, i, 0.5, { s: 1.3, bos: 1.4 });
      for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) K(T.findik((i + j) % 4), -30 + i * 4, 28.5 + j * 3.6, i, 0.5, { s: 1.25, bos: 1.4 });
      K(P.basket(), -40, 1, 0, 0.4);
      K(P.basket(), -41.5, -4, 0, 0.4, { s: 1.2 });
      K(X.mantarEv('#c98c4c'), -8, -52, 0.8, 1.7);
      K(X.kutuk(0), 9, -15.5, 0.4, [3, 0.8]);
      K(X.kutuk(1), 20, -28, 1.3, 1);
      K(P.stump(), 50, -14, 0, 0.4);
      const [mx, mz] = Y.p(22, 14);
      W.mill(mx, mz, Y.r(PI));
      for (const [u, v, k] of [
        [33, -10, 0],
        [39.5, -34, 1],
        [33, 2, 2],
        [26, 22, 0],
        [31, 32, 1],
      ])
        K(X.saz(k), u, v, k, 0, { s: 1.1 });
      for (const [u, v, k] of [
        [36, -12, 0],
        [35, -38, 1],
        [30, 20, 1],
      ])
        K(X.nilufer(k), u, v, 0, 0, { y: -0.58 });
      for (const [u, v] of [
        [-48, -35],
        [-55, -28],
        [-46, -26],
      ])
        K(X.yosunTas(2.4, (Math.abs(u) % 4) | 0), u, v, 0, 0.6);
    },
    ek(W, { yakin, R }) {
      sac(W, yakin, R, [
        [
          96,
          (x, z, r, u) =>
            W.put(r() < 0.62 ? T.yaprakli((r() * 4) | 0, ['#7fbf58', '#8fca5e', '#6fb45a'][(r() * 3) | 0], '#3a8148') : T.cam((r() * 3) | 0), x, z, {
              s: 0.9 + r() * 0.5 + ss(-10, 50, u) * 0.6,
              ry: r() * 6,
              col: 0.45,
            }),
          { pd: 3.6 },
        ],
        [44, (x, z, r, u) => u > -20 && W.put(X.egrelti((r() * 3) | 0), x, z, { s: 0.8 + r() * 0.7, ry: r() * 6 }), { pd: 1.5 }],
        [
          30,
          (x, z, r, u) => u > -10 && W.put(P.mushroom(['#e2574c', '#f0c070', '#c98cff'][(r() * 3) | 0]), x, z, { s: 1.2 + r() * 1.8, ry: r() * 6 }),
          { pd: 1.3, R: 14 },
        ],
        [24, (x, z, r) => kaya('#a29f94', '#74726c', '#84b054')(x, z, r, W), { pd: 2.5 }],
        [
          46,
          (x, z, r) =>
            W.put(P.bush('#86c25c', '#4a8c48', (r() * 4) | 0, r() < 0.45 ? ['#ffffff', '#ffd76a', '#ff8fae'][(r() * 3) | 0] : 0), x, z, { s: 0.6 + r() * 0.6 }),
        ],
      ]);
    },
  },
  // Peri Vadisi → Tuz Gölü Bozkırı: kervan yolu
  yol_bozkir: {
    ad: 'Kervan Yolu',
    alt: 'Çan seslerinin izinde',
    a: 'vadi',
    b: 'bozkir',
    yon: 's',
    lvA: [18, 54],
    N: 164,
    arena: 'bozkir',
    lit: 'f_vadi',
    isik: { sun: [-0.6, 0.56, 0.4], c: '#ffdfa8', i: 2.95, sky: '#ffeacc', gr: '#c09c6c', hi: 1.45 },
    gok: { top: '#4c90da', mid: '#ffe0b4', low: '#fff2cc', cloud: 0.36, cc: '#fff8ee', cs: '#eec0a4' },
    sis: { a: '#f4e0c0', b: '#ffe8b0', near: 38, far: 138, y: 0, h: 0.04 },
    dag: {
      layers: [
        [122, 12, '#d6aa84', 2.1],
        [156, 25, '#c9a0a0', 6.3],
      ],
      snow: '#fff2ec',
    },
    pal: { g1: '#dcc468', g2: '#ccb058', g3: '#c0bc64', path: '#efd6a6', sand: '#f0dcb0', rock: '#d8b08c', rock2: '#b08670' },
    cicek: ['#ff5a4a', '#ffffff', '#ffb03f'],
    cim: 0.85,
    kemer: ['#e3cda2', '#c0603f'],
    ana: [
      [-82, 0],
      [-66, 0],
      [-49, -13],
      [-30, -19],
      [-9, -11],
      [6, 7],
      [21, 20],
      [39, 21],
      [55, 9],
      [70, 1],
      [82, 0],
    ],
    ara: [
      [
        [-30, -19],
        [-36, -34],
        [-28, -47],
      ],
      [
        [-9, -11],
        [-20, 6],
        [-36, 16],
        [-44, 28],
      ],
      [
        [39, 21],
        [46, 36],
        [41, 49],
      ],
      [
        [6, 7],
        [18, -6],
        [32, -16],
      ],
    ],
    cep: [
      { u: -26, v: -48, r: 8 },
      { u: -46, v: 29, r: 8 },
      { u: 40, v: 50, r: 8 },
      { u: 37, v: -21, r: 13 },
    ],
    yuk: () => 1.4,
    puruz: 2.6,
    dv: [13, 32, 6],
    tas: [12, 6.5],
    namaz: [22, -14.5],
    duz: [{ u: 40, v: -23, r: 12, h: 2, fall: 8 }],
    kurul(W, K, Y) {
      K(X.kervansaray(), 41, -24, PI - 0.5, [16.4, 12.6]);
      K(X.cadir('#b8323a', 0), -48, 33, 2.2, 2.6);
      K(X.cadir('#27608f', 0), -41, 35, -2.4, 2.6);
      K(X.oba(), -45, 28, 0, 0.8);
      K(P.well(), 26.5, -9, 0, 0.95);
      K(P.stall('#c0603f', 1), 17, 26, -PI / 2, [2.6, 1.6]);
      for (const [u, v, a] of [
        [-22, -52, 0.4],
        [-31, -51, 1.7],
        [36, 53, 0],
        [44, 54, 1],
      ])
        K(X.balya(), u, v, a, 0.9);
      for (const [u, v] of [
        [-26, -53],
        [47, 47],
      ])
        K(X.yigin(), u, v, 0, 1.1);
      for (let i = 0; i < 11; i++)
        for (const s of [-1, 1]) {
          const [u, v, a] = Y.at(0.76 + i * 0.0165, s * 4.6);
          K(X.kavak((i + (s > 0)) % 3), u, v, a, 0.4, { s: 1.05 });
        }
      for (const [u, v, k] of [
        [-54, 6, 0],
        [-40, -8, 1],
        [-18, -22, 2],
      ])
        K(X.tasBas(k), u, v, 1.4, 1.4, { s: 1.1 });
      K(X.bank(), 9, 13, -0.8, [1.4, 1.4]);
    },
    ek(W, { yakin, R }) {
      sac(W, yakin, R, [
        [34, (x, z, r) => W.put(r() < 0.5 ? T.zeytin((r() * 3) | 0) : X.kavak((r() * 3) | 0), x, z, { s: 0.95 + r() * 0.4, col: 0.4 }), { pd: 4.4 }],
        [46, (x, z, r) => kaya('#dcc0a0', '#a88a76')(x, z, r, W), { pd: 2.6 }],
        [
          70,
          (x, z, r) => W.put(P.bush('#cfc06a', '#93904e', (r() * 4) | 0, r() < 0.4 ? ['#ff5a4a', '#ffffff', '#ffb03f'][(r() * 3) | 0] : 0), x, z, { s: 0.5 + r() * 0.5 }),
        ],
      ]);
      W.floatBalloon(-40, 32, -20, 3);
      W.floatBalloon(36, 38, 30, 0);
    },
  },
  // Bozkır → Mekke: kumullar, vaha, kervanlar ve mîkat mescidi. Hep aydınlık
  yol_mekke: {
    ad: 'Hicaz Yolu',
    alt: 'Mîkat bu yolun üstünde',
    a: 'bozkir',
    b: 'mekke',
    yon: 'e',
    lvA: [18, 56],
    arena: 'bozkir',
    aydin: 1,
    lit: null,
    kible: PI / 2,
    isik: { sun: [0.42, 0.76, 0.46], c: '#fff0d0', i: 2.9, sky: '#dcecff', gr: '#d2b88c', hi: 1.45 },
    gok: { top: '#2f86de', mid: '#a9dbf4', low: '#fdf0d4', cloud: 0.16 },
    sis: { a: '#e6eaea', b: '#fdeac6', near: 48, far: 170, y: 0, h: 0.02 },
    dag: {
      layers: [
        [120, 15, '#cfae8a', 5.2],
        [154, 27, '#d0b7a2', 2.2],
      ],
      ridged: 1,
      snow: '#e0c8aa',
    },
    pal: { g1: '#eed3a0', g2: '#e6c78f', g3: '#f3dcae', path: '#f6e6c4', sand: '#f3dfb4', rock: '#c49f7a', rock2: '#96765c', cl0: 0.5, cl1: 0.76, band: 1.2 },
    cicek: ['#ffffff', '#ffd54a', '#ff8fae'],
    cim: 0,
    su: { y: -0.35, a: '#8fe6dc', b: '#2d9ab0' },
    kemer: ['#efe2c6', '#2f8f6a'],
    ana: [
      [-78, 0],
      [-62, 2],
      [-46, 13],
      [-30, 12],
      [-14, 5],
      [2, -2],
      [16, -3],
      [32, 1],
      [48, 8],
      [62, 2],
      [78, 0],
    ],
    ara: [
      [
        [-46, 13],
        [-51, 28],
        [-42, 41],
      ],
      [
        [2, -2],
        [10, -9],
        [17, -14],
        [20, -20],
        [21, -24],
      ],
      [
        [32, 1],
        [37, 18],
        [30, 35],
      ],
      [
        [-14, 5],
        [-20, -2],
        [-26, -3],
      ],
    ],
    cep: [
      { u: -41, v: 43, r: 9 },
      { u: 26, v: -17, r: 13 },
      { u: 29, v: 38, r: 9 },
      { u: -28, v: -13, r: 12 },
    ],
    yuk: (u, v) =>
      1.5 - ss(11, 5.5, sq((u + 28) ** 2 + (v + 14) ** 2) + (noise(u * 0.3, v * 0.3) - 0.5) * 2) * 3.6 + S(u * 0.16 + v * 0.1 + noise(u * 0.04, v * 0.04) * 6) * 0.7,
    puruz: 2.4,
    dv: [12, 34, 7],
    tas: [28, 4.8],
    namaz: [21, -27],
    duz: [
      { u: 28, v: -14, r: 11, h: 1.6, fall: 7 },
      { u: 21, v: -27, r: 5, h: 1.6, fall: 7 },
    ],
    kurul(W, K, Y) {
      K(mikat(), 28, -14, -PI / 2, [8.2, 6.6]);
      for (let i = 0; i <= 3; i++) W.collide(...Y.p(28 - 5.4, -14 - 4 + i * 2.66), 0.3);
      W.collide(...Y.p(28 + 1.6, -14 - 4.9), 0.9);
      for (const [u, v] of [
        [18.5, -8.5],
        [18.5, -19],
      ])
        K(P.lampPost(), u, v, 0, 0.2);
      K(X.bank(), 17, -11.5, PI / 2, [1.8, 0.6]);
      K(X.bank(), 24, -7.2, 0, [1.8, 0.6]);
      for (const [u, v, k] of [
        [33.5, -7, 0],
        [35, -20, 1],
        [28, -22.5, 2],
        [21, -8, 0],
      ])
        K(hurma(k), u, v, u, 0.35);
      for (const [u, v, k] of [
        [-20, -8, 0],
        [-36.5, -7, 1],
        [-38.5, -14, 2],
        [-36, -22, 0],
        [-28, -25.5, 1],
        [-19, -21, 2],
        [-17.5, -14.5, 0],
        [-24, -4.5, 1],
        [-32, -3.8, 2],
        [-15, -9, 2],
      ])
        K(hurma(k), u, v, u * 3, 0.35);
      for (const [u, v, k] of [
        [-22.5, -10, 0],
        [-34, -11, 1],
        [-32, -20.5, 2],
        [-23, -19, 0],
        [-35, -16, 2],
      ])
        K(X.saz(k), u, v, k, 0, { s: 1.1 });
      for (const [u, v, k] of [
        [-27, -15, 0],
        [-30, -12, 1],
        [-25, -12, 2],
      ])
        K(X.nilufer(k), u, v, 0, 0, { y: -0.33 });
      K(X.cadir('#b8323a', 0), -45, 47, 2.4, 2.6);
      K(X.cadir('#2f7f66', 0), -37, 49, -2.6, 2.6);
      K(X.cadir('#3a3040', 1), -35, 41, -1.7, [5.4, 3.6]);
      K(X.oba(), -41, 43.5, 0, 0.8);
      [
        [-47, 41, 0.6, 0],
        [-46, 38, 1.4, 1],
        [-18, 0, 2.2, 2],
        [27, 40, 0.4, 0],
        [32, 41, -1, 1],
      ].forEach(([u, v, a, k]) => K(deve(k), u, v, a, 1.1));
      for (const [u, v, a] of [
        [-39, 38, 0.4],
        [-37.5, 39, 1.3],
        [34, 37, 0],
        [25, 43, 1],
      ])
        K(X.balya(), u, v, a, 0.9);
      for (const [u, v, k] of [
        [25, 36, 0],
        [34, 33, 1],
        [31, 44, 2],
      ])
        K(hurma(k), u, v, u, 0.35);
      K(P.well(), 28.5, 41.5, 0, 0.95);
      for (const [u, v, k] of [
        [-60, 7, 0],
        [-2, -7, 1],
        [44, 13, 2],
      ])
        K(X.tasBas(k), u, v, 1.4, 1.4, { s: 1.1 });
    },
    ek(W, { yakin, R }) {
      sac(W, yakin, R, [
        [44, (x, z, r) => kaya('#cda985', '#9a7a62')(x, z, r, W), { pd: 2.6 }],
        [26, (x, z, r) => W.put(hurma((r() * 3) | 0), x, z, { ry: r() * 6, s: 0.8 + r() * 0.3, col: 0.35 }), { pd: 4 }],
        [60, (x, z, r) => W.put(P.bush('#c3b878', '#8f8850', (r() * 4) | 0, r() < 0.25 ? '#ffd54a' : 0), x, z, { s: 0.4 + r() * 0.4 })],
      ]);
    },
  },
};
/** yolları bölgelere ekler, şehirlerin çıkışlarını yollara bağlar */
export function yollar(Z) {
  for (const id of YOL_IDS) {
    const q = Q[id] || Q2[id],
      y = (Z[id] = kur(id, q)),
      ea = Z[q.a].exits.find(e => e.to === q.b),
      eb = Z[q.b].exits.find(e => e.to === q.a);
    Object.assign(y.exits[0], { at: eb.at, name: Z[q.a].name });
    Object.assign(y.exits[1], { at: ea.at, name: Z[q.b].name });
    Object.assign(ea, { to: id, at: 'a', name: q.ad, hedef: Z[q.b].name });
    Object.assign(eb, { to: id, at: 'b', name: q.ad, hedef: Z[q.a].name });
  }
}
