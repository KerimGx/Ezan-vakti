// Mekke: Kâbe, Harem avlusu, revaklar, Safa ile Merve arası, çarşı ve Hicaz evleri (tümü özgün, kodla üretilir). Bu şehre sis uğramaz.
import { Geo, rng, mixc, lerp, ss, noise, fbm } from './kit.js';
import * as P from './props.js';
import * as X from './props2.js';
import { kubbe, alem, revak, sutun, minare, sivri, gece, doseme, sadirvan } from './cami.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  G = () => new Geo(),
  memo = P.memo,
  hyp = Math.hypot,
  T = P.trees;
/** Kâbe'nin yeri: köşeleri ana yönlere bakar. Yerel +z kapı (kuzeydoğu), +x Hicr (kuzeybatı) */
export const KB = { x: 12, z: 0, ry: (3 * PI) / 4, w: 9.4, d: 8, h: 10.4 };
/** Kâbe çevresinde açı (a) ve uzaklık (r): a artınca tavaf yönünde ilerlenir */
export const kp = (a, r) => [KB.x + S(a) * r, KB.z + C(a) * r];
export const ka = (x, z) => Math.atan2(x - KB.x, z - KB.z);
const yer = (x, z) => [KB.x + x * C(KB.ry) + z * S(KB.ry), KB.z - x * S(KB.ry) + z * C(KB.ry)];
/** köşe açıları: Hacerülesved (doğu), Yemânî (güney) */
export const HACER = (() => {
    const [x, z] = yer(-KB.w / 2, KB.d / 2);
    return ka(x, z);
  })(),
  YEMANI = (() => {
    const [x, z] = yer(-KB.w / 2, -KB.d / 2);
    return ka(x, z);
  })();
const HR = 4.3,
  HX = KB.w / 2 + 1.35;
/** a yönünde Kâbe'ye (ve Hicr duvarına) en çok ne kadar yaklaşılır */
export const enYakin = a => {
  const dx = S(a),
    dz = C(a),
    c = C(KB.ry),
    s = S(KB.ry),
    u = dx * c - dz * s,
    w = dx * s + dz * c,
    k = Math.min((KB.w / 2 + 0.72) / Math.max(1e-6, Math.abs(u)), (KB.d / 2 + 0.72) / Math.max(1e-6, Math.abs(w)));
  let r = k;
  const R = HR + 0.62,
    b = u * HX,
    q = b * b - HX * HX + R * R;
  if (u > 0 && q > 0) r = Math.max(r, b + Math.sqrt(q));
  return r;
};
export const MAKAM = kp((3 * PI) / 4, 11.8);
export const IMAMYER = kp((3 * PI) / 4 - 0.02, 14.2);
export const R1 = 24,
  R2 = 29.4;
/** sa'y yolu: Safa güneyde, Merve kuzeyde; yeşil ışıklar arası */
export const SAY = { x: 46.4, w: 7.6, safa: 25.4, merve: -25.4, y0: 3.5, y1: 14.5 };
export const ZEMZEM = [31.6, 14.6];
/** Harem sınırı: yarenler kapıda bekler */
export const haremde = (x, z, m = 0) => x > KB.x - R2 - 1.2 - m && x < 51.5 + m && Math.abs(z) < R2 + 4.2 + m;
const AK = '#f7f3ea',
  AK2 = '#e9e2d4',
  GRI = '#cfc8bb',
  ALT = '#e9b949',
  ALT2 = '#c8922e',
  KIS = '#211d28',
  KIS2 = '#332e3d';
// ---------- Kâbe ----------
const kuse = (en, tur) => {
  const g = G(),
    h = KB.h,
    X = en / 2,
    q0 = h * 0.655,
    q1 = q0 + 1.02,
    f = (p, c, z, o) =>
      g.face(
        p.map(([x, y]) => [x, y, z]),
        c,
        o,
      ),
    A = { gl: 0.75, em: 0.1 },
    cz = (x0, y0, x1, y1, z, c, o) =>
      f(
        [
          [x0, y0],
          [x1, y0],
          [x1, y1],
          [x0, y1],
        ],
        c,
        z,
        o,
      ),
    eskn = (x, y, a, b, z, c, o) =>
      f(
        [
          [x, y - b],
          [x + a, y],
          [x, y + b],
          [x - a, y],
        ],
        c,
        z,
        o,
      );
  // dokuma: siyah üstüne siyah zikzak
  const n = Math.round(en / 0.78),
    b = en / n;
  for (let y = 1.0; y < h - 0.5; y += 0.5) {
    if (y > q0 - 0.42 && y < q1) continue;
    for (let i = 0; i < n; i++) {
      const x = -X + i * b,
        m = x + b / 2,
        e = x + b;
      f(
        [
          [x, y],
          [m, y + 0.26],
          [m, y + 0.33],
          [x, y + 0.07],
        ],
        KIS2,
        0.012,
      );
      f(
        [
          [m, y + 0.26],
          [e, y],
          [e, y + 0.07],
          [m, y + 0.33],
        ],
        KIS2,
        0.012,
      );
    }
  }
  for (let i = 1; i < 5; i++) cz(-X + (en * i) / 5 - 0.02, 0.85, -X + (en * i) / 5 + 0.02, h - 0.06, 0.016, '#15121b');
  // kuşak (hizam): iki altın şerit arasında rumi bezeme
  cz(-X, q0, X, q1, 0.02, '#2a2119');
  cz(-X, q0, X, q0 + 0.07, 0.03, ALT, A);
  cz(-X, q1 - 0.07, X, q1, 0.03, ALT, A);
  cz(-X, q0 + 0.11, X, q0 + 0.14, 0.03, ALT2, A);
  cz(-X, q1 - 0.14, X, q1 - 0.11, 0.03, ALT2, A);
  const m = Math.round(en / 2.3),
    w = en / m,
    ym = (q0 + q1) / 2;
  for (let i = 0; i < m; i++) {
    const x = -X + (i + 0.5) * w,
      a = w * 0.4;
    const dis = [
      [-a, 0],
      [-a * 0.8, -0.27],
      [a * 0.8, -0.27],
      [a, 0],
      [a * 0.8, 0.27],
      [-a * 0.8, 0.27],
    ];
    for (let k = 0; k < 6; k++) {
      const p = dis[k],
        q = dis[(k + 1) % 6],
        j = 0.84;
      f(
        [
          [x + p[0], ym + p[1]],
          [x + q[0], ym + q[1]],
          [x + q[0] * (1 - (1 - j) * 0.5), ym + q[1] * j],
          [x + p[0] * (1 - (1 - j) * 0.5), ym + p[1] * j],
        ],
        ALT,
        0.034,
        A,
      );
    }
    eskn(x, ym, 0.16, 0.17, 0.036, ALT, A);
    eskn(x, ym, 0.08, 0.085, 0.04, '#2a2119');
    for (const s of [-1, 1])
      for (const [u, r] of [
        [0.3, 0.1],
        [0.52, 0.13],
        [0.74, 0.09],
      ]) {
        f(
          [
            [x + s * a * u - 0.1, ym],
            [x + s * a * u, ym - r],
            [x + s * a * u + 0.1, ym],
            [x + s * a * u, ym + r],
          ],
          ALT,
          0.036,
          A,
        );
        f(
          [
            [x + s * a * (u + 0.1) - 0.02, ym - 0.17],
            [x + s * a * (u + 0.1) + 0.02, ym - 0.17],
            [x + s * a * (u + 0.1) + 0.02, ym + 0.17],
            [x + s * a * (u + 0.1) - 0.02, ym + 0.17],
          ],
          ALT2,
          0.035,
          A,
        );
      }
    eskn(x + w / 2, ym, 0.12, 0.2, 0.035, ALT, A);
  }
  // kuşak altı kandiller
  if (!tur)
    for (let i = 0; i < 4; i++) {
      const x = -X + (en * (i + 0.5)) / 4,
        y = q0 - 0.72;
      eskn(x, y, 0.3, 0.36, 0.024, ALT, A);
      eskn(x, y, 0.22, 0.27, 0.028, '#2a2119');
      eskn(x, y, 0.1, 0.13, 0.032, ALT, A);
    }
  cz(-X, 0.86, X, 0.95, 0.02, ALT2, A);
  for (let i = 0; i < n; i++) g.blob(-X + (i + 0.5) * b, 0.8, 0.05, 0.045, '#e0c070', { seg: 6, rows: 4, am: 0, gl: 0.8 });
  if (tur === 'kapi') {
    const x = -X + 2.6,
      yk = 1.75,
      W = 1.62,
      H = 2.6; // altın kapı ve perdesi
    cz(x - 1.42, yk - 0.1, x + 1.42, q0 - 0.06, 0.03, '#1a1610');
    for (const s of [-1, 1]) {
      cz(x + s * 1.32 - 0.1, yk - 0.1, x + s * 1.32 + 0.1, q0 - 0.06, 0.045, ALT, A);
      cz(x + s * 1.1 - 0.03, yk + H + 0.1, x + s * 1.1 + 0.03, q0 - 0.1, 0.045, ALT2, A);
    }
    for (let k = 0; k < 4; k++) {
      const y = yk + H + 0.42 + k * 0.5;
      eskn(x, y, 0.72, 0.2, 0.046, ALT, A);
      eskn(x, y, 0.56, 0.13, 0.05, '#1a1610');
      eskn(x, y, 0.26, 0.1, 0.054, ALT, A);
      for (const s of [-1, 1]) eskn(x + s * 0.9, y, 0.12, 0.15, 0.048, ALT2, A);
    }
    g.box(x, yk - 0.16, 0.04, W + 0.5, 0.16, 0.3, AK2);
    g.box(x, yk, 0.02, W + 0.28, H + 0.16, 0.12, ALT2, { gl: 0.8, em: 0.08 });
    for (const s of [-1, 1]) {
      g.box(x + (s * W) / 4, yk + 0.04, 0.09, W / 2 - 0.04, H, 0.06, ALT, { gl: 0.9, em: 0.1 });
      for (let k = 0; k < 4; k++) {
        g.box(x + (s * W) / 4, yk + 0.18 + k * 0.62, 0.13, W / 2 - 0.2, 0.48, 0.035, '#f3cd6a', { gl: 0.9, em: 0.1 });
        g.face(
          [
            [x + (s * W) / 4, yk + 0.24 + k * 0.62, 0.172],
            [x + (s * W) / 4 + 0.17, yk + 0.42 + k * 0.62, 0.172],
            [x + (s * W) / 4, yk + 0.6 + k * 0.62, 0.172],
            [x + (s * W) / 4 - 0.17, yk + 0.42 + k * 0.62, 0.172],
          ],
          ALT2,
          A,
        );
      }
      g.blob(x + s * 0.13, yk + 1.18, 0.2, 0.06, '#fff0b8', { seg: 7, rows: 5, am: 0, gl: 0.9 });
    }
  }
  return g;
};
export const kabe = () =>
  memo('kabe', () => {
    const g = G(),
      { w, d, h } = KB;
    g.box(0, -0.35, 0, w + 1.2, 0.56, d + 1.2, '#ded6c8');
    g.box(0, 0.2, 0, w + 0.86, 0.62, d + 0.86, AK, { taper: 0.925, gl: 0.3 });
    g.box(0, 0.6, 0, w, h - 0.6, d, KIS, { ao: 0.9 });
    g.box(0, h - 0.04, 0, w + 0.12, 0.3, d + 0.12, '#ddd6ca');
    g.box(0, h + 0.2, 0, w - 0.5, 0.1, d - 0.5, '#efeae0');
    for (const [en, tur, a, u] of [
      [w, 'kapi', 0, d / 2],
      [d, 'hicr', PI / 2, w / 2],
      [w, 0, PI, d / 2],
      [d, 0, -PI / 2, w / 2],
    ])
      g.add(kuse(en, tur), { ry: a, x: S(a) * u, z: C(a) * u });
    // altınoluk
    g.box(w / 2 + 0.5, h - 0.5, 0, 1.25, 0.1, 0.42, ALT, { gl: 0.9, em: 0.1 });
    for (const s of [-1, 1]) g.box(w / 2 + 0.5, h - 0.45, s * 0.2, 1.25, 0.26, 0.06, ALT, { gl: 0.9, em: 0.1 });
    g.box(w / 2 + 1.12, h - 1.0, 0, 0.07, 0.6, 0.34, ALT2, { gl: 0.9, em: 0.1 });
    // Hacerülesved: gümüş mahfaza içinde
    {
      const q = G();
      q.box(0, 0.6, -0.12, 0.8, 1.5, 0.3, '#8f8a88');
      q.blob(0, 1.28, 0.05, [0.36, 0.44, 0.13], '#a9b0bd', { seg: 16, rows: 10, am: 0, gl: 0.95 });
      const E = (a, b, z, c, o) => q.face(Array.from({ length: 14 }, (_, i) => [S((-i / 14) * 2 * PI) * a, 1.28 + C((i / 14) * 2 * PI) * b, z]).reverse(), c, o);
      E(0.25, 0.32, 0.175, '#7f8794', { gl: 0.9 });
      E(0.215, 0.28, 0.185, '#1c1014', { gl: 0.6 });
      g.add(q, { x: -w / 2 - 0.02, z: d / 2 + 0.02, ry: -PI / 4 });
    }
    // Rükn-i Yemânî: taşı açık köşe
    {
      const q = G();
      for (let i = 0; i < 4; i++) q.box(0, 0.62 + i * 0.42, -0.1, 0.5, 0.4, 0.28, i % 2 ? '#a39d98' : '#8f8984');
      g.add(q, { x: -w / 2, z: -d / 2, ry: (-3 * PI) / 4 });
    }
    return g;
  });
/** Hicr'i çeviren yarım daire duvar (Hatîm) */
const hatim = () =>
  memo('hatim', () => {
    const g = G(),
      n = 22;
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * PI,
        x = HX + S(a) * HR,
        z = -C(a) * HR;
      g.box(x, 0, z, (HR * PI) / n + 0.05, 1.0, 0.82, AK, { ry: PI - a, gl: 0.3 });
      g.box(x, 1.0, z, (HR * PI) / n + 0.07, 0.12, 0.94, i % 2 ? '#d8d0c2' : '#e8e1d4', { ry: PI - a, gl: 0.4 });
      g.box(x + S(a) * 0.42, 0.3, z - C(a) * 0.42, ((HR * PI) / n) * 0.62, 0.42, 0.04, '#9fb8a8', { ry: PI - a });
    }
    for (const a of [0, PI / 2, PI]) {
      const x = HX + S(a) * HR,
        z = -C(a) * HR,
        n0 = g.nv;
      g.cyl(x, 1.12, z, 0.16, 0.12, 0.2, 8, ALT, { gl: 0.8 });
      g.blob(x, 1.5, z, [0.15, 0.2, 0.15], '#fff0b8', { em: 0.5, seg: 8, rows: 6, am: 0 });
      gece(g, n0);
      g.cyl(x, 1.68, z, 0.12, 0.02, 0.16, 8, ALT, { gl: 0.8 });
    }
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 12; i++) {
        const a0 = (i / 12) * PI,
          a1 = ((i + 1) / 12) * PI,
          r0 = j,
          r1 = Math.min(3.9, j + 1),
          p = (a, r) => [HX + S(a) * r, 0.035, -C(a) * r];
        g.face([p(a0, r0), p(a1, r0), p(a1, r1), p(a0, r1)], (i + j) % 2 ? '#dfe9e0' : '#f4f1e8', { gl: 0.4 });
      }
    g.face(
      [
        [KB.w / 2, 0.035, 3.9],
        [HX, 0.035, 3.9],
        [HX, 0.035, -3.9],
        [KB.w / 2, 0.035, -3.9],
      ],
      '#eef0e6',
      { gl: 0.4 },
    );
    return g;
  });
/** Makam-ı İbrahim: altın kafesli, cam kubbeli muhafaza */
const makam = () =>
  memo('makam', () => {
    const g = G();
    g.lathe(
      [
        [0.95, -0.2],
        [0.95, 0.16],
        [0.8, 0.2],
        [0.8, 0.5],
        [0.7, 0.56],
      ],
      8,
      AK,
      { flat: 1, gl: 0.4 },
    );
    g.lathe(
      [
        [0.5, 0.5],
        [0.5, 1.75],
      ],
      12,
      '#bfe4ea',
      { em: 0.18, gl: 0.9 },
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * PI;
      g.rod([S(a) * 0.58, 0.5, C(a) * 0.58], [S(a) * 0.58, 1.9, C(a) * 0.58], 0.035, 0.035, 6, ALT, { gl: 0.9 });
      for (const y of [0.8, 1.2, 1.6]) {
        const b = a + PI / 4;
        g.rod([S(a) * 0.58, y, C(a) * 0.58], [S(b) * 0.58, y, C(b) * 0.58], 0.018, 0.018, 4, ALT, { gl: 0.9 });
      }
    }
    g.box(0, 0.56, 0, 0.46, 0.34, 0.42, '#b9a88f');
    g.lathe(
      [
        [0.7, 1.86],
        [0.72, 1.98],
        [0.6, 2.02],
        [0.58, 2.3],
        [0.4, 2.62],
        [0.14, 2.82],
        [0.02, 2.9],
      ],
      16,
      ALT,
      { gl: 0.9, em: 0.08 },
    );
    alem(g, 0, 2.86, 0, 0.5);
    return g;
  });
/** tavaf alanı: halka halka mermer, Hacerülesved hizasında yeşil çizgi */
const mataf = () =>
  memo('mataf', () => {
    const g = G(),
      N = 56,
      y = 0.025,
      p = (a, r) => [S(a) * r, y, C(a) * r],
      R = [5, 7.2, 9.4, 11.6, 13.8, 16, 18.2, 20.4, 22.4];
    for (let j = 0; j < R.length - 1; j++)
      for (let i = 0; i < N; i++) {
        const a0 = (i / N) * 2 * PI,
          a1 = ((i + 1) / N) * 2 * PI,
          e = 0.06;
        g.face([p(a1, R[j + 1] - e), p(a1, R[j]), p(a0, R[j]), p(a0, R[j + 1] - e)], (i + j) % 2 ? '#ddd3c2' : '#d3c8b4', { gl: 0.45 });
        g.face([p(a1, R[j + 1]), p(a1, R[j + 1] - e), p(a0, R[j + 1] - e), p(a0, R[j + 1])], '#a89d8c', { gl: 0.3 });
      }
    for (let i = 0; i < 26; i++)
      for (let j = 0; j < 26; j++) {
        const x = -R1 + 1 + i * 1.846,
          z = -R1 + 1 + j * 1.846,
          q = 0.9;
        if (Math.min(hyp(x - q, z - q), hyp(x + q, z - q), hyp(x - q, z + q), hyp(x + q, z + q)) < 22) continue;
        g.face(
          [
            [x - q, 0.02, z + q],
            [x + q, 0.02, z + q],
            [x + q, 0.02, z - q],
            [x - q, 0.02, z - q],
          ],
          (i + j) % 2 ? '#cfc4b0' : '#d9cfbd',
          { gl: 0.4 },
        );
      }
    const d = [S(HACER), C(HACER)],
      k = [C(HACER), -S(HACER)],
      L = (r0, r1, w, c, h) =>
        g.face(
          [
            [d[0] * r0 - k[0] * w, h, d[1] * r0 - k[1] * w],
            [d[0] * r0 + k[0] * w, h, d[1] * r0 + k[1] * w],
            [d[0] * r1 + k[0] * w, h, d[1] * r1 + k[1] * w],
            [d[0] * r1 - k[0] * w, h, d[1] * r1 - k[1] * w],
          ].reverse(),
          c,
          { gl: 0.5 },
        );
    L(7, 23.4, 0.2, '#2f7f66', 0.034);
    L(7, 23.4, 0.07, '#e9d79a', 0.04);
    return g;
  });
// ---------- Harem ----------
const TAS = '#f3e9d6',
  TAS2 = '#dccfb6',
  KEM = '#c98a6a',
  KUR = '#93a4ae';
/** revak gözü dizisi, damı ve kubbeleri: n göz, iç hat z=0, derinlik d */
const revakSira = (n, b, d) =>
  memo(['revsira', n, b, d].join(), () => {
    const g = G(),
      hu = 3.0,
      hT = 5.3,
      L = n * b;
    revak(g, n, b, hu, hT, 0.5, TAS, KEM, '#fbf4e6', { kal: 0.55 });
    for (let i = 0; i <= n; i++) sutun(g, -L / 2 + i * b, 0, hu + 0.02, 0.24, '#efe8dc', TAS2);
    g.box(0, hT, d / 2, L, 0.36, d + 0.5, TAS2, { bottom: 1 });
    g.box(0, hT + 0.36, -0.05, L, 0.34, 0.4, TAS);
    for (let i = 0; i < n; i++) {
      const x = -L / 2 + (i + 0.5) * b;
      g.lathe(
        [
          [1.62, hT + 0.34],
          [1.62, hT + 0.8],
        ],
        10,
        TAS,
        { x, z: d / 2 + 0.15, flat: 1 },
      );
      kubbe(g, x, hT + 0.76, d / 2 + 0.15, 1.6, 1.3, KUR, { seg: 14, rows: 5 });
      if (i % 3 === 1) alem(g, x, hT + 2.12, d / 2 + 0.15, 0.5);
      const n0 = g.nv;
      g.rod([x, 4.1, 0], [x, 5.1, 0], 0.015, 0.015, 4, '#6a5a50');
      g.blob(x, 3.95, 0, [0.13, 0.17, 0.13], '#ffe9b0', { em: 0.3, seg: 8, rows: 6, am: 0 });
      gece(g, n0);
    }
    return g;
  });
/** dış duvar parçası: pencere nişleri ve taş tacı */
const duvar = L =>
  memo('hduvar' + L.toFixed(2), () => {
    const g = G(),
      H = 7.4;
    g.box(0, -0.6, 0, L, 0.9, 1.3, TAS2);
    g.box(0, 0.3, 0, L, H - 0.3, 1, TAS);
    g.box(0, 3.55, 0, L, 0.16, 1.12, TAS2);
    g.box(0, H - 0.1, 0, L, 0.22, 1.24, TAS2, { bottom: 1 });
    const n = Math.max(1, Math.round(L / 3)),
      b = L / n;
    for (const s of [0, PI]) {
      const e = G();
      for (let i = 0; i < n; i++) {
        const x = -L / 2 + (i + 0.5) * b,
          f = (w, h, y, z, c, o) =>
            e.face(
              sivri(w, h).map(([a, q]) => [x + a, y + q, z]),
              c,
              o,
            );
        f(1.55, 2.5, 0.8, 0.515, TAS2);
        f(1.25, 2.2, 0.9, 0.53, mixc(TAS, '#b9a58c', 0.4));
        f(1.3, 2.2, 4.3, 0.515, TAS2);
        const n0 = e.nv;
        f(1.0, 1.9, 4.42, 0.53, '#7f9fb8', { em: 0.14, gl: 0.4 });
        gece(e, n0, 0.9);
        for (let k = 1; k < 4; k++) e.box(x, 4.42 + k * 0.4, 0.54, 0.96, 0.04, 0.03, '#efe6d4');
        e.box(x, 4.42, 0.54, 0.05, 1.8, 0.03, '#efe6d4');
      }
      g.add(e, { ry: s });
    }
    const m = Math.round(L / 1.1);
    for (let i = 0; i < m; i++) {
      const x = -L / 2 + ((i + 0.5) * L) / m;
      g.box(x, H + 0.1, 0, 0.62, 0.42, 0.34, TAS);
      g.box(x, H + 0.52, 0, 0.36, 0.26, 0.3, TAS, { taper: 0.4 });
    }
    return g;
  });
/** taç kapı: yüksek sivri kemer, iki yanında kuleler */
const kapiG = (W = 7, H = 9.6) =>
  memo('hkapi' + W, () => {
    const g = G(),
      n = 9;
    for (const s of [-1, 1]) {
      g.box(s * (W / 2 + 1.1), -0.5, 0, 2.2, H + 0.5, 2.2, TAS);
      g.box(s * (W / 2 + 1.1), H, 0, 2.5, 0.3, 2.5, TAS2);
      g.lathe(
        [
          [1.0, H + 0.3],
          [1.0, H + 1.1],
          [1.15, H + 1.2],
        ],
        8,
        TAS,
        { x: s * (W / 2 + 1.1), flat: 1, a0: PI / 8 },
      );
      kubbe(g, s * (W / 2 + 1.1), H + 1.15, 0, 1.05, 1.2, KUR, { seg: 12, rows: 5 });
      alem(g, s * (W / 2 + 1.1), H + 2.4, 0, 0.7);
      for (const z of [-1.115, 1.115])
        for (let k = 0; k < 3; k++) {
          const q = sivri(1.1, 2.0).map(([a, b]) => [z > 0 ? a : -a, b]);
          g.face(
            q.map(([a, b]) => [s * (W / 2 + 1.1) + a, 1 + k * 2.7 + b, z]),
            TAS2,
          );
          g.face(
            q.map(([a, b]) => [s * (W / 2 + 1.1) + a * 0.75, 1.1 + k * 2.7 + b * 0.85, z * 1.01]),
            k % 2 ? '#7fae98' : '#8fb4c4',
          );
        }
    }
    const E = sivri(W, H - 1.2, 9).slice(2);
    for (const s of [-1, 1]) {
      const z = s * 0.8,
        F = (p, c) => g.face(s > 0 ? p : [...p].reverse(), c);
      for (let i = 0; i < E.length - 1; i++) {
        const p = E[i],
          q = E[i + 1];
        F(
          [
            [p[0], H, z],
            [q[0], H, z],
            [q[0], q[1], z],
            [p[0], p[1], z],
          ].reverse(),
          TAS,
        );
        const m = 1.07;
        F(
          [
            [p[0], p[1], z + s * 0.05],
            [p[0] * m, p[1] + 0.45, z + s * 0.05],
            [q[0] * m, q[1] + 0.45, z + s * 0.05],
            [q[0], q[1], z + s * 0.05],
          ].reverse(),
          i % 2 ? KEM : '#fbf4e6',
        );
      }
    }
    for (let i = 0; i < E.length - 1; i++) {
      const p = E[i],
        q = E[i + 1];
      g.face(
        [
          [p[0], p[1], -0.8],
          [p[0], p[1], 0.8],
          [q[0], q[1], 0.8],
          [q[0], q[1], -0.8],
        ],
        i % 2 ? KEM : '#fbf4e6',
      );
    }
    g.box(0, H, 0, W + 0.2, 0.3, 1.9, TAS2, { bottom: 1 });
    for (let i = 0; i < 6; i++) g.box(-W / 2 + ((i + 0.5) * W) / 6, H + 0.3, 0, 0.7, 0.6, 0.5, TAS, { taper: 0.7 });
    return g;
  });
/** sebil: zemzem muslukları */
const sebil = () =>
  memo('sebil', () => {
    const g = G();
    g.box(0, -0.3, 0, 5, 0.5, 1.8, TAS2);
    g.box(0, 0.2, -0.35, 4.6, 2.6, 0.8, AK, { gl: 0.3 });
    g.box(0, 2.8, -0.3, 4.9, 0.2, 1.1, TAS2);
    for (const x of [-1.5, 0, 1.5]) {
      g.face(
        sivri(1.15, 1.8).map(([a, b]) => [x + a, 0.62 + b, 0.06]),
        '#cfe4dc',
        { gl: 0.4 },
      );
      g.rod([x, 1.4, 0.05], [x, 1.4, 0.28], 0.045, 0.04, 6, ALT, { gl: 0.9 });
      g.rod([x, 1.4, 0.27], [x, 1.27, 0.27], 0.035, 0.03, 6, ALT, { gl: 0.9 });
      g.box(x, 0.2, 0.4, 1.1, 0.5, 0.62, AK2);
      g.box(x, 0.7, 0.4, 0.9, 0.02, 0.44, '#7fd9ea', { gl: 0.9 });
    }
    for (let i = 0; i < 6; i++) g.cyl(-2.0 + i * 0.8, 3.0, -0.3, 0.09, 0.11, 0.18, 8, '#dfe6ec', { gl: 0.8 });
    kubbe(g, 0, 3.0, -0.3, 0.8, 0.8, KUR, { seg: 12, rows: 5 });
    alem(g, 0, 3.8, -0.3, 0.5);
    return g;
  });
/** zemzem bidonları: bej, sıra sıra */
const bidon = () =>
  memo('bidon', () => {
    const g = G();
    g.box(0, 0, 0, 3.4, 0.3, 0.7, '#d9cfbd');
    for (let i = 0; i < 5; i++) {
      const x = -1.36 + i * 0.68;
      g.cyl(x, 0.3, 0, 0.26, 0.24, 0.62, 12, '#e9d9b4');
      g.cyl(x, 0.92, 0, 0.25, 0.2, 0.1, 12, '#b98a4a');
      g.box(x, 0.42, 0.26, 0.08, 0.1, 0.1, '#c0392b');
    }
    return g;
  });
/** Safa ve Merve kayalıkları */
const tepe = v =>
  memo('tepe' + v, () => {
    const g = G(),
      r = rng(v + 60),
      c = ['#b89878', '#a98868', '#c4a686'];
    for (let i = 0; i < 17; i++) {
      const a = r() * 6.28,
        q = r() * 2.6,
        h = 1.7 - q * 0.42;
      g.blob(S(a) * q * 1.25, h * 0.35, C(a) * q * 0.8, [1.1 + r() * 0.7, 0.7 + h * 0.5, 0.9 + r() * 0.5], c[i % 3], {
        c2: '#84684f',
        am: 0.26,
        flat: 1,
        seed: i * 5 + v,
        seg: 9,
      });
    }
    return g;
  });
/** sa'y yolunun taş kemeri; ye: yeşil ışıklı bölüm */
const sayKemer = ye =>
  memo('saykemer' + ye, () => {
    const g = G(),
      W = SAY.w + 1.1,
      hu = 3.5;
    revak(g, 1, W, hu, 7.0, 0.55, TAS, ye ? '#5fae86' : KEM, '#fbf4e6', { kal: 0.62 });
    for (const s of [-1, 1]) {
      sutun(g, (s * W) / 2, 0, hu + 0.02, 0.28, '#efe8dc', TAS2);
      if (ye) {
        const n0 = g.nv;
        for (const z of [-0.32, 0.32]) g.box((s * W) / 2, 0.5, z, 0.1, 2.5, 0.05, '#5fe0a0', { em: 0.75 });
        gece(g, n0, 0.7);
      }
    }
    g.box(0, 7.0, 0, W + 0.5, 0.24, 0.8, TAS2, { bottom: 1 });
    return g;
  });
const sayZemin = () =>
  memo('sayzemin', () => {
    const g = G(),
      W = SAY.w + 0.8,
      L = 62;
    for (let j = 0; j < 31; j++)
      for (let i = 0; i < 4; i++) {
        const x = -W / 2 + (i * W) / 4,
          z = -L / 2 + j * 2,
          e = 0.035;
        g.face(
          [
            [x + e, 0.025, z + 2 - e],
            [x + W / 4 - e, 0.025, z + 2 - e],
            [x + W / 4 - e, 0.025, z + e],
            [x + e, 0.025, z + e],
          ],
          (i + j) % 2 ? '#ddd3c2' : '#cfc4b0',
          { gl: 0.45 },
        );
      }
    for (const z of [SAY.y0, SAY.y1]) g.box(0, 0.02, z, W, 0.025, 0.3, '#3f9f74', { gl: 0.4 });
    g.box(0, 0.02, 0, 0.1, 0.02, L - 12, '#d8c9a0');
    return g;
  });
// ---------- şehir ----------
/** Hicaz evi: ahşap kafesli cumbalar (revşen), düz dam, kabartmalı kapı */
export const hicaz = (o = {}) =>
  memo('hicaz' + JSON.stringify(o), () => {
    const { w = 5.4, d = 4.8, k = 2, c = '#f1e3c8', a = '#5f9a92', seed = 1, dk = 0 } = o,
      g = G(),
      r = rng(seed * 7 + 3),
      H = 2.9,
      h = H * k + 0.3,
      c2 = mixc(c, '#a5835f', 0.32),
      a2 = mixc(a, '#2b2142', 0.28),
      a3 = mixc(a, '#ffffff', 0.25);
    g.box(0, -1.2, 0, w + 0.3, 1.5, d + 0.3, mixc(c2, '#7a6250', 0.35));
    g.box(0, 0.3, 0, w, h - 0.3, d, c);
    for (let i = 1; i <= k; i++) g.box(0, H * i + 0.2, 0, w + 0.14, 0.14, d + 0.14, c2);
    const kafes = (q, x, y, z, W, Y, n = 5) => {
      q.box(x, y, z, W, Y, 0.06, a2);
      for (let i = 0; i <= n; i++) q.box(x - W / 2 + (i * W) / n, y, z + 0.035, 0.05, Y, 0.04, a);
      for (let j = 0; j <= 4; j++) q.box(x, y + (j * Y) / 4 - 0.02, z + 0.035, W, 0.05, 0.04, a);
    };
    const cumba = (q, x, y, W, Y) => {
      const D = 0.72;
      q.box(x, y - 0.18, d / 2 + D / 2 - 0.02, W + 0.1, 0.2, D + 0.08, a2, { bottom: 1 });
      for (const s of [-1, 1]) {
        q.box(x + s * W * 0.32, y - 0.55, d / 2 + 0.16, 0.14, 0.4, 0.34, a2);
      }
      q.box(x, y, d / 2 + D / 2 - 0.02, W, 0.62, D, a);
      for (let i = 0; i < 4; i++) q.box(x - W / 2 + ((i + 0.5) * W) / 4, y + 0.1, d / 2 + D - 0.01, W / 4 - 0.14, 0.42, 0.04, a3);
      const n0 = q.nv;
      q.box(x, y + 0.62, d / 2 + D / 2 - 0.06, W - 0.1, Y - 0.9, D - 0.1, '#ffe3a8', { em: 0.1 });
      gece(q, n0, 0.8);
      for (let i = 0; i <= 6; i++) q.box(x - W / 2 + (i * W) / 6, y + 0.62, d / 2 + D - 0.04, 0.055, Y - 0.9, 0.05, a);
      for (let j = 1; j < 5; j++) q.box(x, y + 0.62 + (j * (Y - 0.9)) / 5, d / 2 + D - 0.035, W, 0.045, 0.04, a);
      for (const s of [-1, 1]) {
        q.box(x + (s * W) / 2, y + 0.62, d / 2 + D / 2 - 0.02, 0.06, Y - 0.9, D, a);
      }
      q.box(x, y + Y - 0.3, d / 2 + D / 2, W + 0.26, 0.16, D + 0.24, a2, { bottom: 1 });
      for (let i = 0; i < 6; i++) q.box(x - W / 2 + ((i + 0.5) * W) / 6, y + Y - 0.14, d / 2 + D - 0.02, W / 6 - 0.06, 0.3, 0.07, a, { taper: 0.45 });
      q.box(x, y + Y - 0.14, d / 2 + D / 2 - 0.05, W * 0.8, 0.2, D * 0.7, a2, { taper: 0.7 });
    };
    const kx = -w * 0.22,
      W1 = 1.25;
    g.face(
      sivri(W1 + 0.5, 2.5).map(([p, q]) => [kx + p, 0.3 + q, d / 2 + 0.02]),
      c2,
    );
    g.face(
      sivri(W1 + 0.16, 2.28).map(([p, q]) => [kx + p, 0.3 + q, d / 2 + 0.035]),
      a3,
    );
    for (const s of [-1, 1]) {
      g.box(kx + (s * W1) / 4, 0.3, d / 2 + 0.05, W1 / 2 - 0.03, 1.72, 0.07, dk ? '#8a5a3a' : a2);
      for (let j = 0; j < 3; j++) g.box(kx + (s * W1) / 4, 0.42 + j * 0.53, d / 2 + 0.1, W1 / 2 - 0.18, 0.4, 0.03, a);
      g.blob(kx + s * 0.08, 1.15, d / 2 + 0.14, 0.04, ALT, { seg: 6, rows: 4, am: 0, gl: 0.8 });
    }
    g.box(kx, 0.12, d / 2 + 0.3, W1 + 0.7, 0.2, 0.7, c2);
    kafes(g, w * 0.26, 1.15, d / 2 + 0.02, 1.0, 1.15);
    for (let f = 1; f < k; f++) {
      const y = H * f + 0.62;
      if (f % 2 === seed % 2 || w < 4.6) cumba(g, 0, y, Math.min(3, w * 0.5), 2.2);
      else {
        cumba(g, -w * 0.25, y, 1.55, 2.2);
        cumba(g, w * 0.25, y, 1.55, 2.2);
      }
    }
    for (const s of [PI / 2, -PI / 2]) {
      const e = G(),
        u = s > 0 ? w / 2 : w / 2;
      for (let f = 0; f < k; f++) for (const x of [-d * 0.24, d * 0.24]) kafes(e, x, H * f + 1.15, 0, 0.85, 1.2, 4);
      g.add(e, { ry: s, x: S(s) * (u + 0.02) });
    }
    for (const [L, ax, zz] of [
      [w, 0, d / 2 - 0.1],
      [w, 0, -d / 2 + 0.1],
      [d, 1, w / 2 - 0.1],
      [d, 1, -w / 2 + 0.1],
    ]) {
      const n = Math.round(L / 0.62);
      for (let i = 0; i < n; i++) {
        const u = -L / 2 + ((i + 0.5) * L) / n;
        g.box(ax ? zz : u, h, ax ? u : zz, ax ? 0.16 : L / n - 0.1, i % 2 ? 0.3 : 0.52, ax ? L / n - 0.1 : 0.16, c, { taper: i % 2 ? 1 : 0.8 });
      }
    }
    if (seed % 3 === 0) {
      g.box(w * 0.18, h, -d * 0.16, w * 0.46, 1.7, d * 0.46, c);
      g.box(w * 0.18, h + 1.7, -d * 0.16, w * 0.5, 0.12, d * 0.5, c2);
      kafes(g, w * 0.18, h + 0.55, -d * 0.16 + d * 0.23, w * 0.3, 0.8, 5);
    } else if (seed % 3 === 1) {
      g.rod([-w * 0.3, h, 0], [-w * 0.3, h + 1.1, 0], 0.04, 0.04, 5, '#8a6a4a');
      g.rod([w * 0.3, h, 0], [w * 0.3, h + 1.1, 0], 0.04, 0.04, 5, '#8a6a4a');
      g.rod([-w * 0.3, h + 1.05, 0], [w * 0.3, h + 1.0, 0], 0.015, 0.015, 4, '#8a6a4a');
      for (let i = 0; i < 4; i++) g.box(-w * 0.2 + i * w * 0.13, h + 0.45, 0, w * 0.11, 0.58, 0.03, ['#ffffff', '#e2574c', '#f6c945', '#58a4c8'][(i + seed) % 4]);
    }
    return g;
  });
/** çarşı tezgâhı: k 0 hurma, 1 attar, 2 tesbih, 3 kumaş ve takke */
const tezgah = (k, c) =>
  memo('mtezgah' + k + c, () => {
    const g = G(),
      r = rng(k + 31);
    for (const x of [-1.5, 1.5]) for (const z of [-0.8, 0.8]) g.rod([x, -0.2, z], [x, z > 0 ? 2.15 : 2.55, z], 0.06, 0.05, 6, '#7a5236');
    const N = 10;
    for (let i = 0; i < N; i++) {
      const a = -1.7 + i * 0.34,
        b = a + 0.34,
        q = i % 2 ? '#fff6e6' : c,
        p = [
          [a, 2.66, -1],
          [a, 2.12, 1.15],
          [b, 2.12, 1.15],
          [b, 2.66, -1],
        ];
      g.face(p, q);
      g.face([...p].reverse(), q, { ao: [0.6, 0.6, 0.6, 0.6] });
      g.face(
        [
          [a, 2.12, 1.15],
          [a + 0.17, 1.84, 1.18],
          [b, 2.12, 1.15],
        ],
        q,
      );
    }
    g.box(0, 0, 0.3, 3.1, 0.82, 1.0, '#a8764a', { top: '#c9965f' });
    for (let i = 0; i < 6; i++) g.box(-1.3 + i * 0.52, 0.12, 0.81, 0.4, 0.56, 0.03, i % 2 ? '#8a5a3a' : '#96643f');
    if (k === 0)
      for (let i = 0; i < 4; i++) {
        const x = -1.14 + i * 0.76,
          cc = ['#5a2c1c', '#7a3f22', '#a8642e', '#3f1f1a'][i];
        g.lathe(
          [
            [0.3, 0.82],
            [0.36, 1.0],
            [0.32, 1.0],
            [0.28, 0.9],
          ],
          10,
          '#c98f55',
          { x, z: 0.3 },
        );
        for (let j = 0; j < 16; j++) {
          const a = r() * 6.28,
            q = r() * 0.24;
          g.blob(x + S(a) * q, 1.0 + (0.24 - q) * 0.7, 0.3 + C(a) * q, [0.05, 0.045, 0.085], cc, { seg: 6, rows: 4, am: 0.05, gl: 0.5 });
        }
      }
    else if (k === 1)
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 9; i++) {
          const x = -1.28 + i * 0.32,
            z = 0.1 + j * 0.36,
            cc = ['#e8b04a', '#c9654a', '#8f5fb0', '#5fae86', '#58a4c8'][(i + j * 2) % 5];
          g.lathe(
            [
              [0.07, 0.82 + (1 - j) * 0.16],
              [0.09, 0.92 + (1 - j) * 0.16],
              [0.05, 1.06 + (1 - j) * 0.16],
              [0.03, 1.12 + (1 - j) * 0.16],
            ],
            7,
            cc,
            { x, z, gl: 0.9 },
          );
          g.blob(x, 1.15 + (1 - j) * 0.16, z, 0.035, ALT, { seg: 6, rows: 4, am: 0, gl: 0.8 });
        }
    else if (k === 2) {
      g.rod([-1.3, 1.55, 0.35], [1.3, 1.55, 0.35], 0.03, 0.03, 6, '#7a5236');
      for (const x of [-1.3, 1.3]) g.rod([x, 0.8, 0.35], [x, 1.58, 0.35], 0.03, 0.03, 6, '#7a5236');
      for (let i = 0; i < 9; i++) {
        const x = -1.15 + i * 0.29,
          cc = ['#8f3f2f', '#2f6f5f', '#e8b04a', '#3f5f9f', '#f4ecd8'][i % 5];
        for (let j = 0; j < 12; j++) {
          const a = (j / 12) * 2 * PI;
          g.blob(x + S(a) * 0.085, 1.3 + C(a) * 0.22, 0.37, 0.024, cc, { seg: 5, rows: 4, am: 0, gl: 0.6 });
        }
        g.rod([x, 1.08, 0.37], [x, 0.96, 0.37], 0.022, 0.008, 5, cc);
      }
      for (let i = 0; i < 5; i++) g.box(-1.1 + i * 0.55, 0.82, 0.35, 0.42, 0.1 + (i % 2) * 0.07, 0.55, ['#8a2f3f', '#27506f', '#2f7f66', '#7a4a8f', '#b8803a'][i]);
    } else {
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 3; j++)
          g.box(-1.15 + i * 0.57, 0.82 + j * 0.13, 0.3, 0.48, 0.12, 0.6, ['#c8392f', '#27608f', '#f0b03f', '#5fae86', '#8f5fb0', '#f4ecd8'][(i + j * 2) % 6]);
      for (let i = 0; i < 4; i++) {
        const x = -1.0 + i * 0.66;
        g.lathe(
          [
            [0.15, 1.22],
            [0.16, 1.34],
            [0.1, 1.42],
            [0.001, 1.44],
          ],
          10,
          ['#ffffff', '#2f7f66', '#ffffff', '#8a2f3f'][i],
          { x, z: 0.3 },
        );
      }
    }
    return g;
  });
/** hurma ağacı: uzun gövde, salkımlar */
export const hurma = (v = 0) =>
  memo('hurma' + v, () => {
    const g = G(),
      r = rng(v + 90),
      H = 4.4 + v * 0.7,
      e = (r() - 0.5) * 0.8;
    const pt = t => [e * t * t, H * t, 0.3 * S(t * 2) * (v % 2 ? 1 : -1)];
    for (let i = 0; i < 7; i++) {
      const a = pt(i / 7),
        b = pt((i + 1) / 7);
      if (!i) a[1] = -0.3;
      g.rod(a, b, 0.24 - i * 0.014, 0.19 - i * 0.012, 8, i % 2 ? '#9a7a58' : '#a98a68');
    }
    const [tx, ty, tz] = pt(1);
    g.blob(tx, ty, tz, [0.3, 0.34, 0.3], '#8a6a4a', { seg: 8, am: 0.1 });
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * 6.28 + r() * 0.2,
        dx = S(a),
        dz = C(a),
        up = i % 2 ? 0.9 : 0.35,
        L = 2.0 + r() * 0.35;
      let p = [tx, ty + 0.15, tz],
        w0 = 0.05;
      for (let k = 1; k <= 5; k++) {
        const t = k / 5,
          q = [tx + dx * L * t, ty + 0.15 + up * S(t * 2.3) - t * t * 1.3, tz + dz * L * t],
          w = 0.26 * S(PI * (0.12 + t * 0.82)),
          s0 = [dz * w0, 0, -dx * w0],
          s = [dz * w, 0, -dx * w],
          A = [p[0] - s0[0], p[1] - 0.09, p[2] - s0[2]],
          B = [p[0] + s0[0], p[1] - 0.09, p[2] + s0[2]],
          D = [q[0] - s[0], q[1] - 0.09, q[2] - s[2]],
          E = [q[0] + s[0], q[1] - 0.09, q[2] + s[2]],
          c = i % 2 ? '#7fb35a' : '#6fa24f';
        g.face([p, A, D, q], c);
        g.face([B, p, q, E], '#5f9448');
        g.face([A, p, q, D], '#4f8440');
        g.face([p, B, E, q], '#578a44');
        p = q;
        w0 = w;
      }
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * 6.28 + 0.3;
      for (let k = 0; k < 7; k++)
        g.blob(tx + S(a) * (0.42 + r() * 0.16), ty - 0.2 - k * 0.09, tz + C(a) * (0.42 + r() * 0.16), 0.075, i % 2 ? '#b8702f' : '#8f4a22', {
          seg: 6,
          rows: 4,
          am: 0.05,
          gl: 0.3,
        });
    }
    return g;
  });
/** Hira: dayanmış kayalar arasında küçük oyuk */
const hira = () =>
  memo('hira', () => {
    const g = G();
    for (const [x, y, z, a, b, c] of [
      [-1.5, 0.8, 0, 1.1, 1.7, 1.5],
      [1.5, 0.8, -0.1, 1.1, 1.8, 1.5],
      [0, 2.5, -0.2, 2.1, 0.85, 1.6],
      [0, 1.1, -1.6, 1.8, 1.7, 0.8],
      [-2.6, 0.3, 0.6, 0.9, 0.8, 0.9],
      [2.6, 0.3, 0.5, 0.8, 0.9, 0.9],
    ])
      g.blob(x, y, z, [a, b, c], '#a98a70', { c2: '#7a5f4c', am: 0.24, flat: 1, seed: x * 7 + 3, seg: 10 });
    g.box(0, -0.2, -0.7, 1.5, 1.9, 0.2, '#1b141c');
    return g;
  });
/** çift hörgüçlü değil, tek hörgüçlü yük devesi (dekor): çökmüş */
const deve = v =>
  memo('deve' + v, () => {
    const g = G(),
      c = ['#d9b07a', '#c99a66', '#e6c896'][v % 3],
      c2 = '#a87c52';
    g.blob(0, 0.62, 0, [0.52, 0.5, 0.95], c, { c2, seg: 12, am: 0.06 });
    g.blob(0, 1.18, -0.05, [0.34, 0.42, 0.44], c, { c2, seg: 10, am: 0.06 });
    g.rod([0, 0.7, 0.8], [0, 0.62, 1.35], 0.24, 0.2, 8, c);
    g.rod([0, 0.62, 1.32], [0, 1.55, 1.62], 0.19, 0.14, 8, c);
    g.blob(0, 1.68, 1.78, [0.17, 0.17, 0.3], c, { c2, seg: 9, am: 0.04 });
    g.blob(0, 1.6, 2.02, [0.12, 0.1, 0.12], '#e9cfa4', { seg: 8, am: 0 });
    for (const s of [-1, 1]) {
      g.blob(s * 0.13, 1.76, 1.88, 0.035, '#2b2142', { seg: 6, rows: 4, am: 0 });
      g.blob(s * 0.13, 1.86, 1.66, [0.05, 0.08, 0.04], c, { seg: 6, am: 0 });
      g.rod([s * 0.38, 0.2, 0.55], [s * 0.4, 0.12, 1.15], 0.13, 0.1, 7, c2);
      g.rod([s * 0.42, 0.2, -0.5], [s * 0.44, 0.12, 0.1], 0.16, 0.1, 7, c2);
    }
    g.rod([0, 0.8, -0.9], [0, 0.3, -1.1], 0.05, 0.03, 5, c2);
    g.box(0, 1.02, -0.05, 1.12, 0.1, 0.95, '#b8323a');
    for (const s of [-1, 1]) {
      g.box(s * 0.56, 0.5, -0.05, 0.1, 0.55, 0.85, ['#27608f', '#c8392f', '#2f7f66'][v % 3]);
      for (let i = 0; i < 4; i++) g.rod([s * 0.6, 0.5, -0.35 + i * 0.2], [s * 0.6, 0.38, -0.35 + i * 0.2], 0.025, 0.01, 4, '#f6c945');
    }
    return g;
  });
const ISIK = { sun: [0.46, 0.78, 0.42], c: '#fff1d2', i: 2.85, sky: '#dcecff', gr: '#cdb48e', hi: 1.5 };
export const MEKKE = {
  mekke: {
    name: 'Mekke',
    sub: 'Mescid-i Haram, Kâbe-i Muazzama',
    size: 132,
    music: 'mekke',
    amb: 'cami',
    arena: 'bozkir',
    aydin: 1,
    lit: null,
    ek: 1,
    lvA: [5, 60],
    spawn: { x: -53, z: 0, ry: PI / 2 },
    shrine: { x: -25, z: 9.4 },
    tower: null,
    kusYer: {
      x: -26,
      z: 0,
      h: 1,
      n: 16,
      yer: () => [-29.5 + Math.random() * 8, -4.4 + Math.random() * 8.8],
      dam: () => [-17.4, 9, (Math.random() < 0.5 ? -1 : 1) * (6 + Math.random() * 7)],
      ic: (x, z) => x > -30.2 && x < -20.8 && Math.abs(z) < 5,
    },
    sad: { x: -25, z: -9.2, ry: PI / 2, h: 1 },
    yuzey: { ot: 'toprak', bos: 'kum' },
    pal: { g1: '#e2cb9c', g2: '#d8bd8c', g3: '#cfb27e', path: '#ecdcb8', sand: '#ecdcb8', rock: '#b08f70', rock2: '#866a55', cl0: 0.62, cl1: 0.84 },
    flowers: ['#ffffff', '#ffd54a', '#ff8fae'],
    grassH: 0,
    light: ISIK,
    sky: { top: '#2f86de', mid: '#a4daf6', low: '#fdf1d8', cloud: 0.2 },
    fog: { a: '#ecdcc2', b: '#fdeecb', near: 90, far: 270, y: -40, h: 0 },
    mount: {
      layers: [
        [112, 24, '#c0a184', 3.3],
        [148, 36, '#c9b3a2', 1.2],
      ],
      ridged: 1,
      snow: '#d9c2a8',
    },
    h: (x, z) => {
      const kn = Math.max(ss(50, 63, Math.abs(z)), ss(54, 64, x), ss(-55, -64, x) * ss(5, 11, Math.abs(z))),
        n = fbm(x * 0.05 + 7, z * 0.05, 3);
      return 0.7 + n * 2.2 + ss(38, 60, Math.abs(z)) * (2 + n * 5) + kn * (5 + noise(x * 0.13, z * 0.13) * 8) + ss(17, 3, hyp(x + 45, z + 46)) * 9.5;
    },
    flats: [
      { x: 17, z: 0, w: 73, d: 72, h: 1, fall: 5 },
      { x: -25, z: 0, w: 18, d: 34, h: 1, fall: 5 },
      { x: -46, z: 0, w: 36, d: 25, h: 1, fall: 6 },
      { x: -44, z: -47, r: 3, h: 12.2, fall: 5 },
      { x: -36, z: 34, r: 9, h: 1.6, fall: 7 },
    ],
    alan: (x, z, m = 0) => haremde(x, z, m) || (Math.abs(z) < 13 + m && x > -33 && x < -15),
    paths: [
      {
        pts: [
          [-66, 0],
          [-54, 0],
          [-40, 0],
          [-20, 0],
        ],
        w: 3.2,
        soft: 2,
      },
      {
        pts: [
          [-39, -2],
          [-39, -14],
          [-50, -22],
          [-57, -33],
          [-51, -42],
          [-39, -38],
          [-34, -46],
          [-42, -47],
        ],
        w: 1.3,
        soft: 2.5,
      },
      {
        pts: [
          [-38, 2],
          [-37, 14],
          [-36, 24],
          [-36, 32],
        ],
        w: 1.5,
      },
      {
        pts: [
          [-24, 12],
          [-22, 26],
          [-14, 37],
          [4, 40],
          [22, 40],
        ],
        w: 1.4,
      },
      {
        pts: [
          [-24, -12],
          [-20, -28],
          [-10, -38],
          [8, -41],
          [26, -41],
        ],
        w: 1.4,
      },
    ],
    exits: [{ x: -61, z: 0, r: 3, to: 'bozkir', at: 'e', name: 'Tuz Gölü Bozkırı' }],
    entry: { w: { x: -54, z: 0, ry: PI / 2 }, harem: { x: -21, z: 0, ry: PI / 2 } },
    geceIsik: 0.55,
    paint: (x, z, h, ny, q, e) => {
      const k = haremde(x, z, 0.5) ? 1 : 0;
      if (k) return { c: mixc('#e9e1d2', '#ddd3c0', e.n2), g: 0 };
      const y = ss(6, 13, h);
      return y > 0 ? { c: mixc(q, e.n2 > 0.5 ? '#a98a6e' : '#96785e', y * 0.8), g: 0 } : null;
    },
    build(W) {
      const y = 1,
        at = (g, x, z, o = {}) => W.put(g, x, z, { y, ...o }),
        alan = this.alan,
        kut = (x, z, w, d, ry = 0) => W.boxes.push({ x, z, w: w / 2, d: d / 2, c: C(ry), s: S(ry) });
      // Kâbe ve çevresi
      at(kabe(), KB.x, KB.z, { ry: KB.ry, box: [KB.w + 1, KB.d + 1] });
      at(hatim(), KB.x, KB.z, { ry: KB.ry });
      for (let i = 0; i <= 14; i++) {
        const a = (i / 14) * PI;
        W.collide(...yer(HX + S(a) * HR, -C(a) * HR), 0.56);
      }
      at(makam(), ...MAKAM, { col: 0.92, ry: 0.3 });
      at(mataf(), KB.x, KB.z);
      // revaklar: dört yan, köşeler
      const D = R2 - R1 - 0.5,
        ic = [
          [0, R1, 0],
          [-R1, 0, -PI / 2],
          [0, -R1, PI],
          [R1, 0, PI / 2],
        ];
      for (const [dx, dz, ry] of ic) {
        at(revakSira(12, 4, D), KB.x + dx, KB.z + dz, { ry });
        for (let i = 0; i <= 12; i++) {
          const u = -24 + i * 4;
          W.collide(KB.x + dx + (dx ? 0 : u), KB.z + dz + (dz ? 0 : u), 0.42);
        }
      }
      for (const sx of [-1, 1])
        for (const sz of [-1, 1]) {
          const g = memo('hkose', () => {
            const g = G();
            g.box(0, 5.3, 0, D + 0.7, 0.36, D + 0.7, TAS2, { bottom: 1 });
            g.lathe(
              [
                [2.1, 5.62],
                [2.1, 6.3],
              ],
              12,
              TAS,
              { flat: 1 },
            );
            kubbe(g, 0, 6.2, 0, 2.05, 1.8, KUR, { seg: 18, rows: 6 });
            alem(g, 0, 8.1, 0, 0.8);
            return g;
          });
          at(g, KB.x + sx * (R1 + D / 2 + 0.1), KB.z + sz * (R1 + D / 2 + 0.1));
        }
      const zem = memo('revzemin', () => {
        const g = G();
        for (let i = 0; i < 30; i++)
          for (let j = 0; j < 3; j++)
            for (const s of [-1, 1]) {
              const x = -R2 + ((i + 0.5) * R2) / 15,
                z = s * (R1 + ((j + 0.5) * D) / 3);
              for (const [a, b, w, d2] of [[x, z, R2 / 30 - 0.03, D / 6 - 0.03], ...(Math.abs(x) < R1 ? [[z, x, D / 6 - 0.03, R2 / 30 - 0.03]] : [])])
                g.face(
                  [
                    [a - w, 0.02, b + d2],
                    [a + w, 0.02, b + d2],
                    [a + w, 0.02, b - d2],
                    [a - w, 0.02, b - d2],
                  ],
                  (i + j) % 2 ? '#cdb995' : '#d9cbb0',
                  { gl: 0.3 },
                );
            }
        return g;
      });
      at(zem, KB.x, KB.z);
      // dış duvarlar ve kapılar (batı büyük kapı, kuzey ve güney kapıları); doğu yanı sa'y yoluna açık
      const wx = KB.x - R2,
        yan = (R2 * 2 - 11.6) / 2;
      for (const s of [-1, 1]) {
        at(duvar(yan), wx, s * (5.8 + yan / 2), { ry: -PI / 2 });
        kut(wx, s * (5.8 + yan / 2), 1.1, yan);
      }
      at(kapiG(7.2, 9.8), wx, 0, { ry: -PI / 2 });
      for (const s of [-1, 1]) kut(wx, s * 4.7, 2.3, 2.3);
      for (const s of [-1, 1]) {
        const L = R2 - 3.9 - 0.0;
        for (const k of [-1, 1]) {
          at(duvar(L), KB.x + k * (3.9 + L / 2), s * R2, { ry: s > 0 ? 0 : PI });
          kut(KB.x + k * (3.9 + L / 2), s * R2, L, 1.1);
        }
        at(kapiG(4.6, 7.6), KB.x, s * R2, { ry: s > 0 ? 0 : PI });
        for (const k of [-1, 1]) kut(KB.x + k * 3.4, s * R2, 2.3, 2.3);
      }
      // yedi minare
      for (const [x, z, H] of [
        [wx - 1.6, 8.2, 25],
        [wx - 1.6, -8.2, 25],
        [wx, 30.4, 23],
        [wx, -30.4, 23],
        [KB.x + R2 - 0.6, 31.6, 23],
        [KB.x + R2 - 0.6, -31.6, 23],
        [KB.x + 6.8, -R2 - 1.6, 24],
      ]) {
        const g = memo('hminare' + H, () => {
          const g = G();
          minare(g, 0, 0, { H, r: 0.84, ser: 2, sg: 12, c: '#f6eddb', c2: '#dccfb4', kul: '#7f9a92' });
          return g;
        });
        at(g, x, z, { ry: x < 0 ? PI / 2 : 0 });
        W.collide(x, z, 1.5);
      }
      // sa'y yolu: Safa (güney) ile Merve (kuzey)
      at(sayZemin(), SAY.x, 0);
      for (let i = 0; i < 10; i++) {
        const z = -27 + i * 6;
        at(sayKemer(z > SAY.y0 - 1 && z < SAY.y1 + 2 ? 1 : 0), SAY.x, z);
        for (const s of [-1, 1]) W.collide(SAY.x + (s * (SAY.w + 1.1)) / 2, z, 0.42);
      }
      {
        const L = 64,
          x = SAY.x + SAY.w / 2 + 1.2;
        for (let i = 0; i < 4; i++) at(duvar(16), x, -24 + i * 16, { ry: PI / 2 });
        kut(x, 0, 1.1, L);
        for (const s of [-1, 1]) {
          at(duvar(9.4), SAY.x, s * 32.4, { ry: s > 0 ? 0 : PI });
          kut(SAY.x, s * 32.4, 9.4, 1.1);
          at(tepe(s > 0 ? 0 : 1), SAY.x, s * 29.6, { box: [8.6, 3.4] });
          const k = memo('safakub', () => {
            const g = G();
            for (const a of [-1, 1]) for (const b of [-1, 1]) sutun(g, a * 3.9, b * 2.0, 5.4, 0.28, '#efe8dc', TAS2);
            g.box(0, 5.4, 0, 8.9, 0.4, 5.0, TAS2, { bottom: 1 });
            g.lathe(
              [
                [2.4, 5.8],
                [2.4, 6.6],
              ],
              16,
              TAS,
              {},
            );
            kubbe(g, 0, 6.5, 0, 2.35, 2.1, '#c9b27a', { seg: 20, rows: 7 });
            alem(g, 0, 8.7, 0, 0.9);
            return g;
          });
          at(k, SAY.x, s * 29.6);
          for (const a of [-1, 1]) W.collide(SAY.x + a * 3.9, s * 27.6, 0.4);
        }
      }
      for (const s of [-1, 1]) {
        kut(KB.x + R2 - 0.4, s * 32, 2.2, 2.4);
      }
      at(sebil(), ...ZEMZEM, { ry: -PI * 0.75, box: [5, 1.8] });
      at(bidon(), 33.4, 6.2, { ry: -PI / 2, box: [3.5, 0.8] });
      at(bidon(), 33.4, -6.2, { ry: -PI / 2, box: [3.5, 0.8] });
      at(bidon(), -9.6, 12, { ry: PI / 2, box: [3.5, 0.8] });
      // berber köşesi (Merve çıkışında)
      at(X.bank(), 43.4, -21.4, { ry: PI / 2, box: [1.8, 0.6] });
      W.alan = null;
      // meydan
      at(doseme(15, 26, '#dccfb4', '#c4b28f'), -25, 0, { y: y - 0.03 });
      at(sadirvan({ c: '#f7f1e3', c2: '#dccfb6', k: '#5f9a92', a1: '#5fae86', a2: '#fbf4e6' }), -25, -9.2, { ry: PI / 2 });
      W.collide(-25, -9.2, 1.62);
      for (let i = 0; i < 8; i++) {
        const a = PI / 2 + (i * PI) / 4 + PI / 8;
        W.collide(-25 + S(a) * 2.6, -9.2 + C(a) * 2.6, 0.2);
      }
      for (const [x, z] of [
        [-20, 4.6],
        [-20, -4.6],
        [-30.5, 4.6],
        [-30.5, -4.6],
        [-40, 4],
        [-50, -4],
        [-50, 4.2],
        [-40, -4.2],
      ])
        at(P.lampPost(), x, z, { col: 0.2 });
      for (const [x, z, r] of [
        [-29.6, 9, PI / 2],
        [-29.6, -9, PI / 2],
        [-20, 10.4, -PI / 2],
      ])
        at(X.bank(), x, z, { ry: r, box: [1.8, 0.6] });
      for (const [x, z, v] of [
        [-31, 13, 0],
        [-31, -13.4, 1],
        [-19.6, 14, 2],
        [-19.8, -14.2, 0],
      ])
        at(hurma(v), x, z, { col: 0.35 });
      // çarşı
      const Rk = ['#5f9a92', '#8a6242', '#6f8f5a', '#4f7f9a', '#9a5f4a'],
        Dv = ['#f3e6cc', '#ecd6b4', '#f8efdd', '#e3c9a4', '#f0dcc4'];
      const ev = (x, z, ry, o) => {
        const w = o.w || 5.4,
          d = o.d || 4.8;
        W.put(hicaz(o), x, z, {
          ry,
          y:
            Math.min(
              ...[
                [-w / 2, -d / 2],
                [w / 2, -d / 2],
                [w / 2, d / 2],
                [-w / 2, d / 2],
              ].map(([a, b]) => W.T.h(x + a * C(ry) + b * S(ry), z - a * S(ry) + b * C(ry))),
            ) + 0.02,
          box: [w + 0.4, d + 0.5],
        });
      };
      [
        [-35.5, 9.6, PI, 2, 0, 0, 5.4],
        [-42.6, 9.8, PI, 3, 1, 1, 6],
        [-49.4, 9.8, PI, 2, 2, 2, 5.4],
        [-55.6, 9.4, PI, 2, 3, 3, 5],
        [-34.6, -9.8, 0, 3, 2, 4, 5],
        [-44.8, -9.8, 0, 2, 4, 0, 5.8],
        [-51.2, -9.6, 0, 3, 0, 3, 5],
        [-57, -9.4, 0, 2, 1, 2, 4.8],
      ].forEach(([x, z, r, k, a, c, w], i) => ev(x, z, r, { w, d: 4.8, k, a: Rk[a], c: Dv[c], seed: i + 1 }));
      [
        [-36.8, 5.4, PI, 0, '#c0602f'],
        [-46.2, 5.4, PI, 2, '#2f7f66'],
        [-41.4, -5.6, 0, 1, '#8f4f8f'],
        [-47.8, -5.6, 0, 3, '#27608f'],
      ].forEach(([x, z, r, k, c]) => at(tezgah(k, c), x, z, { ry: r, box: [3.3, 1.9] }));
      for (const [x, z] of [
        [-34.4, 5.6],
        [-39.2, 5.8],
        [-43.8, 5.9],
        [-49, -5.9],
        [-39, -5.9],
      ])
        at(P.basket(), x, z, { col: 0.4 });
      // yamaç mahalleleri
      [
        [-13, 43, PI, 3, 1, 2],
        [-5.5, 45, PI + 0.1, 2, 0, 0],
        [3, 46, PI, 3, 3, 4],
        [11, 45.5, PI - 0.1, 2, 2, 1],
        [19, 46.5, PI, 3, 4, 3],
        [28, 45, PI - 0.2, 2, 0, 2],
        [-8, -45, 0.1, 3, 2, 0],
        [1, -47, 0, 2, 4, 3],
        [9, -46.5, 0, 3, 0, 1],
        [17, -47.5, -0.1, 2, 1, 4],
        [26, -46, -0.15, 3, 3, 0],
        [-29, 21, PI / 2 + 0.3, 2, 4, 1],
        [-28.5, -22, PI / 2 - 0.3, 2, 3, 2],
        [35, 44, PI - 0.4, 3, 1, 3],
        [35, -45, -0.35, 2, 2, 4],
      ].forEach(([x, z, r, k, a, c], i) => ev(x, z, r, { w: 5 + (i % 3) * 0.5, d: 4.8, k, a: Rk[a], c: Dv[c], seed: i + 11 }));
      // hurmalık, kervan yeri
      at(P.well(), -37.5, 38, { y: undefined, col: 0.95 });
      for (const [x, z, v] of [
        [-44, 30, 0],
        [-46, 36, 1],
        [-43, 41, 2],
        [-30, 41, 0],
        [-29, 35, 1],
        [-31, 29, 2],
        [-49, 31, 2],
        [-37, 43.5, 1],
        [-24, 40, 0],
        [-52, 38, 0],
      ])
        W.put(hurma(v), x, z, { col: 0.35, ry: x });
      W.put(X.cadir('#b8323a', 0), -44.5, 24, { ry: 1.2, col: 2.6 });
      W.put(X.cadir('#3a3040', 1), -30.5, 24.5, { ry: -1.8, box: [5.4, 3.6] });
      [
        [-40.5, 35, 0.7, 0],
        [-41, 31.3, 1.2, 1],
        [-33, 37, -1.5, 2],
      ].forEach(([x, z, r, v]) => W.put(deve(v), x, z, { ry: r, col: 1.1 }));
      for (const [x, z] of [
        [-34.5, 31],
        [-32.6, 32.4],
        [-39, 27.5],
      ])
        W.put(X.balya(), x, z, { ry: x, col: 0.9 });
      // Nur Dağı
      W.put(hira(), -45, -49, { ry: 0.35, box: [4.4, 3.2] });
      const r = rng(77);
      for (let i = 0; i < 46; i++) {
        const a = r() * 6.28,
          q = 5 + r() * 14,
          x = -45 + S(a) * q,
          z = -46 + C(a) * q;
        if (W.T.pd(x, z) < 1.1 || Math.abs(x) > 63 || z < -63 || z > -16) continue;
        W.put(P.rock((r() * 6) | 0, '#b3927a', '#7f6250'), x, z, { s: 0.6 + r() * 1.1, ry: r() * 6, col: 0.7 });
      }
      W.alan = alan;
      const uzak = (x, z) => !alan(x, z, 2);
      W.scatter(40, (x, z, r) => uzak(x, z) && W.put(P.rock((r() * 6) | 0, '#b99b80', '#86705c'), x, z, { s: 0.4 + r() * 0.9, ry: r() * 6, col: 0.6 }), {
        r1: 62,
        pd: 2,
        slope: 1.2,
      });
      W.scatter(30, (x, z, r) => uzak(x, z) && W.put(P.bush('#b8b070', '#8a8450', (r() * 4) | 0), x, z, { s: 0.4 + r() * 0.4 }), { r1: 62, pd: 1.6 });
      W.scatter(16, (x, z, r) => uzak(x, z) && W.put(hurma((r() * 3) | 0), x, z, { ry: r() * 6, s: 0.85 + r() * 0.3, col: 0.35 }), { r1: 60, pd: 3 });
      W.alan = null;
      W.haremY = y;
    },
  },
};
/** mîkat mescidi: beyaz, tek kubbeli, üç gözlü revaklı küçük yapı */
export const mikat = () =>
  memo('mikat', () => {
    const g = G(),
      c = '#fbf6ea',
      c2 = '#e2d6be',
      W = 8,
      D = 6.4,
      H = 3.7;
    g.box(0, -1, 0.8, W + 1.4, 1.06, D + 5, c2, { top: '#efe6d4' });
    g.box(0, 0, 0, W, H, D, c);
    g.box(0, 0, 0, W + 0.2, 0.4, D + 0.2, c2);
    g.box(0, H, 0, W + 0.4, 0.24, D + 0.4, c2, { bottom: 1 });
    for (const s of [0, PI / 2, PI, -PI / 2]) {
      const e = G(),
        L = s === 0 || s === PI ? W : D,
        u = s === 0 || s === PI ? D / 2 : W / 2;
      for (const x of [-L * 0.32, 0, L * 0.32]) {
        if (s === 0 && !x) continue;
        const n0 = e.nv;
        e.face(
          sivri(1.25, 2.1).map(([a, b]) => [x + a, 0.9 + b, 0.02]),
          c2,
        );
        e.face(
          sivri(0.95, 1.8).map(([a, b]) => [x + a, 1.0 + b, 0.035]),
          '#8fc4b8',
          { em: 0.14, gl: 0.4 },
        );
        gece(e, n0, 0.8);
      }
      g.add(e, { ry: s, x: S(s) * u, z: C(s) * u });
    }
    g.face(
      sivri(1.7, 2.9).map(([a, b]) => [a, b, D / 2 + 0.02]),
      c2,
    );
    g.face(
      sivri(1.35, 2.6).map(([a, b]) => [a, b, D / 2 + 0.04]),
      '#2f7f66',
    );
    g.face(
      sivri(1.15, 2.4).map(([a, b]) => [a, b, D / 2 + 0.06]),
      '#7a4f34',
    );
    g.lathe(
      [
        [2.7, H + 0.2],
        [2.7, H + 1.0],
        [2.8, H + 1.06],
      ],
      20,
      c,
    );
    kubbe(g, 0, H + 1.0, 0, 2.6, 2.3, '#f4efe2', { seg: 26, rows: 9, c2: '#dfd6c2' });
    alem(g, 0, H + 3.45, 0, 1);
    const e = G();
    revak(e, 3, 2.66, 1.9, 3.3, 0.36, c, '#5fae86', '#fffaf0', { kal: 0.4 });
    for (let i = 0; i <= 3; i++) sutun(e, -4 + i * 2.66, 0, 1.92, 0.16, '#f4efe6', c2);
    e.box(0, 3.3, -1.1, W + 0.4, 0.24, 2.7, c2, { bottom: 1 });
    g.add(e, { z: D / 2 + 2.2 });
    minare(g, W / 2 + 0.9, -1.6, { H: 13, r: 0.55, ser: 1, sg: 10, c, c2, kul: '#5f9a86' });
    return g;
  });
export { deve };
