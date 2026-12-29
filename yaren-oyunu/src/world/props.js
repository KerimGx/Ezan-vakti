// Yapılar, ağaçlar, eşyalar (tümü özgün, kodla üretilir)
import { sandal } from './parca.js';
import { Geo, rng, col, mixc, noise, fbm, ss, lerp } from './kit.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  cache = new Map();
export const memo = (k, f) => {
  let g = cache.get(k);
  if (!g) cache.set(k, (g = f()));
  return g;
};
const G = () => new Geo();
/** ağaç gövdesi: köke doğru genişler, birkaç kök toprağa girer */
export const govde = (g, H, r0, r1, tx, tz, c, v = 0) => {
  g.rod([0, 0.24, 0], [tx * 0.5, H * 0.5, tz * 0.5], r0 * 0.98, lerp(r0, r1, 0.5), 8, c);
  g.rod([tx * 0.5, H * 0.5, tz * 0.5], [tx, H, tz], lerp(r0, r1, 0.5), r1, 8, c);
  g.rod([0, -0.3, 0], [0, 0.26, 0], r0 * 1.5, r0 * 0.98, 8, c);
  for (let i = 0; i < 4; i++) {
    const a = i * 1.57 + v * 0.7;
    g.rod([S(a) * r0 * 0.5, r0 * 1.5, C(a) * r0 * 0.5], [S(a) * r0 * 2.7, -0.14, C(a) * r0 * 2.7], r0 * 0.5, r0 * 0.2, 5, c);
  }
};
// ---------- ağaçlar ----------
export const trees = {
  yaprakli: (v = 0, c = '#7cc05a', c2 = '#3f8a4a') =>
    memo(['y', v, c, c2].join(), () => {
      const g = G(),
        r = rng(v + 11),
        H = 2.1 + r() * 0.8,
        [cr, cg, cb] = col(c),
        yap = cr > cg * 0.98 && cb > cg * 0.72 ? 4 : 1, // pembe ve ak ağaç çiçek açmış demektir
        tx = 0.12 - r() * 0.24,
        tz = 0.1 - r() * 0.2,
        gv = yap === 4 ? '#7a5650' : '#8a5f42';
      g.mal = 'kabuk';
      govde(g, H, 0.2, 0.11, tx, tz, gv, v);
      g.rod([tx * 0.6, H * 0.6, tz * 0.6], [0.6, H * 1.05, 0.1], 0.09, 0.05, 5, gv);
      g.rod([tx * 0.7, H * 0.72, tz * 0.7], [-0.5, H * 1.12, -0.3], 0.08, 0.04, 5, gv);
      g.mal = null;
      const n = 5;
      g.blob(0, H + 0.75, 0, [1.25, 1.05, 1.25], c, { c2, sway: 0.16, seed: v * 3 + 1, seg: 10, am: 0.16, yap });
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.28 + r(),
          q = 0.85 + r() * 0.2;
        g.blob(S(a) * q, H + 0.35 + r() * 0.6, C(a) * q, 0.72 + r() * 0.28, c, { c2, sway: 0.16, seed: i + v * 7, seg: 8, am: 0.16, yap });
      }
      return g;
    }),
  cinar: () =>
    memo('cinar', () => {
      const g = G(),
        r = rng(3);
      g.mal = 'kabuk';
      g.lathe(
        [
          [1.7, -0.4, '#7d6350'],
          [1.15, 0.35, '#94765c'],
          [0.85, 1.4, '#a08268'],
          [0.8, 2.6, '#a88b70'],
          [0.95, 3.6, '#a08268'],
        ],
        14,
        '#94765c',
        { wob: q => 1 + 0.14 * S(q * 5) + 0.07 * S(q * 9 + 1) },
      );
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9 + 0.3;
        g.rod([S(a) * 0.85, 0.75, C(a) * 0.85], [S(a) * 2.5, -0.25, C(a) * 2.5], 0.34, 0.1, 7, '#8a6d56');
      }
      const br = [
        [2.6, 5.4, 0.5],
        [-2.4, 5.6, 0.9],
        [0.6, 5.8, -2.6],
        [-0.7, 5.5, 2.7],
        [0, 6.4, 0],
      ];
      for (const b of br) {
        g.rod([b[0] * 0.12, 3.2, b[2] * 0.12], [b[0] * 0.6, 4.6, b[2] * 0.6], 0.42, 0.28, 7, '#a08268');
        g.rod([b[0] * 0.6, 4.6, b[2] * 0.6], b, 0.28, 0.14, 6, '#94765c');
      }
      g.mal = null;
      for (let i = 0; i < 24; i++) {
        const a = i * 2.4,
          q = 1.1 + 2.9 * Math.sqrt(i / 24),
          y = 7.4 - q * 0.55 + r() * 0.7;
        g.blob(S(a) * q, y, C(a) * q, 1.15 + r() * 0.55, i % 3 ? '#86c45c' : '#a3d468', { c2: '#3f8a4a', sway: 0.05, seg: 11, seed: i, am: 0.17 });
      }
      return g;
    }),
  cam: (v = 0, snow = 0) =>
    memo('cam' + v + snow, () => {
      const g = G(),
        r = rng(v + 31),
        H = 3.2 + r() * 1.3,
        T = 0.75 + H * 0.98,
        uc = snow ? '#e6f2f6' : '#79b86c',
        dip = snow ? '#4a8580' : '#2c6b50';
      g.rod([0, -0.2, 0], [0, H * 0.8, 0], 0.17, 0.06, 7, '#7a5440', { m: 'kabuk' });
      // içi: koyu külahlar; dallar üstüne biner
      for (let i = 0; i < 4; i++) {
        const y = 0.85 + i * H * 0.2,
          R = 0.8 * (1 - i * 0.19),
          h = H * 0.36;
        g.lathe(
          [
            [0.05, h * 0.12],
            [R, 0],
            [R * 0.55, h * 0.45],
            [0.02, h],
          ],
          9,
          mixc(dip, snow ? '#9fc4c4' : '#3f8058', 0.35),
          { y, m: 'yaprak', sway: 0.02, wob: q => 1 + 0.12 * S(q * 5 + i * 2), aof: q => 0.55 + (q / h) * 0.3 },
        );
      }
      const n = 8;
      for (let t = 0; t < n; t++) {
        const f = t / (n - 1),
          y = 0.72 + f * (T * 0.9 - 0.72),
          R = 1.36 * (1 - f * 0.84),
          m = 9 - Math.round(f * 4);
        for (let k = 0; k < m; k++) {
          const a = (k / m) * 6.283 + t * 1.1 + r() * 0.25,
            L = R * (0.88 + r() * 0.24),
            x = S(a),
            z = C(a);
          g.dal(
            [
              [x * 0.05, y + L * 0.32, z * 0.05],
              [x * L * 0.55, y + L * 0.17, z * L * 0.55],
              [x * L, y - L * 0.14, z * L],
            ],
            L * 1.02,
            0,
            mixc(uc, dip, r() * 0.3),
            dip,
            { yan: [z, 0, -x], cati: L * 0.15, sway: 0.16, sw0: 0.02 * y, ao: 0.6 + 0.2 * f },
          );
        }
      }
      for (const [x, z] of [
        [1, 0],
        [0, 1],
      ])
        g.dal(
          [
            [0, T * 0.82, 0],
            [0, T * 1.05, 0],
          ],
          0.42,
          0,
          uc,
          dip,
          { yan: [x, 0, z], n: [z * 0.5, 0.8, x * 0.5], sway: 0.05, sw0: 0.02 * T, ao: 0.9 },
        );
      return g;
    }),
  servi: (v = 0) =>
    memo('servi' + v, () => {
      const g = G(),
        r = rng(v + 51),
        H = 4 + v * 0.7,
        P = [
          [0.4, 0.1],
          [0.95, 0.46],
          [1.7, 0.55],
          [H * 0.62, 0.44],
          [H * 0.86, 0.22],
          [H, 0.01],
        ],
        R = y => {
          for (let k = 1; k < P.length; k++) if (y <= P[k][0]) return lerp(P[k - 1][1], P[k][1], Math.max(0, (y - P[k - 1][0]) / (P[k][0] - P[k - 1][0])));
          return 0.01;
        },
        ton = y => mixc('#2c6249', '#6fae68', ss(0.5, H, y));
      g.rod([0, -0.2, 0], [0, 0.7, 0], 0.13, 0.12, 6, '#7a5440', { m: 'kabuk' });
      g.lathe(
        P.map(([y, q]) => [q * 0.86, y, mixc(ton(y), '#1f4a3a', 0.35)]),
        9,
        '#3f7f56',
        { m: 'yaprak', wob: (q, y) => 1 + 0.1 * S(q * 4 + y * 3), sway: 0.025, aof: y => 0.5 + (y / H) * 0.35 },
      );
      const n = 8;
      for (let j = 0; j < n; j++) {
        const y = 0.45 + (j / n) * (H * 0.88 - 0.45),
          L = H * 0.27,
          m = j > 5 ? 5 : 7;
        for (let k = 0; k < m; k++) {
          const a = (k / m) * 6.283 + j * 0.45 + r() * 0.2,
            x = S(a),
            z = C(a),
            r0 = R(y) * 0.9 + 0.03,
            r1 = R(Math.min(H, y + L * 0.5)) + 0.07,
            r2 = R(Math.min(H, y + L)) * 0.95 + 0.05;
          g.dal(
            [
              [x * r0, y, z * r0],
              [x * r1, y + L * 0.5, z * r1],
              [x * r2, y + L, z * r2],
            ],
            0.52,
            1,
            mixc(ton(y + L), '#ffffff', r() * 0.08),
            ton(y),
            { yan: [z, 0, -x], n: [x, 0.35, z], cati: 0.07, sway: 0.05, sw0: 0.025 * y, ao: 0.72 },
          );
        }
      }
      return g;
    }),
  zeytin: (v = 0) =>
    memo('zeytin' + v, () => {
      const g = G(),
        r = rng(v + 5);
      g.mal = 'kabuk';
      govde(g, 0.8, 0.25, 0.17, 0.18, 0.05, '#8d7763', v + 2);
      g.rod([0.18, 0.8, 0.05], [-0.3, 1.6, 0.2], 0.15, 0.08, 6, '#8d7763');
      g.rod([0.18, 0.8, 0.05], [0.65, 1.55, -0.15], 0.14, 0.07, 6, '#8d7763');
      g.mal = null;
      for (const [x, y, z, q] of [
        [-0.4, 1.95, 0.25, 0.72],
        [0.75, 1.9, -0.15, 0.75],
        [0.15, 2.25, 0, 0.82],
        [0.2, 1.8, 0.6, 0.55],
      ])
        g.blob(x, y, z, q, '#b4c79a', { c2: '#6f8a68', sway: 0.1, am: 0.2, seed: v + x * 5, seg: 9, yap: 2 });
      return g;
    }),
  palmiye: () =>
    memo('palm', () => {
      const g = G(),
        r = rng(77),
        P = t => [0.6 * t * t * (1.4 - 0.4 * t), -0.2 + 3.7 * t, 0.1 * t],
        n = 11;
      // gövde: üst üste binen eski yaprak dipleri
      for (let i = 0; i < n; i++) {
        const q = 0.19 - (i / n) * 0.055;
        g.rod(P(i / n), P((i + 1.25) / n), q * (i ? 0.86 : 1.25), q * 1.08, 9, i % 2 ? '#a98a68' : '#9a7b5a', { m: 'kabuk' });
      }
      const T = P(1);
      for (let i = 0; i < 17; i++) {
        const ic = i > 10, // içteki genç yapraklar daha dik
          a = i * 2.39996 + r() * 0.2,
          dx = S(a),
          dz = C(a),
          L = (ic ? 1.5 : 2.15) * (0.9 + r() * 0.2),
          k = ic ? 1.15 : 0.62 + r() * 0.25,
          D = [];
        for (let j = 0; j <= 5; j++) {
          const t = j / 5;
          D.push([T[0] + dx * L * t * (1 - 0.12 * t), T[1] + L * (k * t - (ic ? 0.75 : 0.95) * t * t), T[2] + dz * L * t * (1 - 0.12 * t)]);
        }
        g.dal(D, 1.05, 3, ic ? '#a5d86a' : '#86c65c', '#4f8f45', { yan: [dz, 0, -dx], cati: 0.13, sway: 0.5, sw0: 0.1, ao: 0.7 });
      }
      for (let i = 0; i < 6; i++) g.blob(T[0] + S(i * 1.05) * 0.17, T[1] - 0.2 - (i % 2) * 0.08, T[2] + C(i * 1.05) * 0.17, 0.1, '#c98a3a', { seg: 6, am: 0 });
      return g;
    }),
  olu: (v = 0) =>
    memo('olu' + v, () => {
      const g = G(),
        r = rng(v + 9),
        c = '#5a4d66';
      g.mal = 'kabuk';
      const br = (p, d, L, w, n) => {
        const q = [p[0] + d[0] * L, p[1] + d[1] * L, p[2] + d[2] * L];
        g.rod(p, q, w, w * 0.6, 5, c);
        if (n > 0)
          for (let i = 0; i < 2 + (n > 2 ? 1 : 0); i++) {
            const a = r() * 6.28;
            br(q, [d[0] * 0.5 + S(a) * 0.7, d[1] * 0.7 + 0.25 * r(), d[2] * 0.5 + C(a) * 0.7], L * 0.68, w * 0.58, n - 1);
          }
      };
      br([0, -0.2, 0], [0.05, 1, 0.05], 1.3, 0.2, 3);
      return g;
    }),
  findik: (v = 0) =>
    memo('findik' + v, () => {
      const g = G(),
        r = rng(v + 77);
      for (let i = 0; i < 4; i++) {
        const a = i * 1.6;
        g.rod([S(a) * 0.1, -0.1, C(a) * 0.1], [S(a) * 0.45, 1.1, C(a) * 0.45], 0.06, 0.035, 5, '#8a6a4a');
      }
      for (let i = 0; i < 6; i++) {
        const a = i * 1.1;
        g.blob(S(a) * 0.5, 1.05 + r() * 0.5, C(a) * 0.5, 0.48 + r() * 0.15, '#9ccc5e', { c2: '#4f8f45', sway: 0.1, seed: i + v, seg: 8, am: 0.18, yap: 3 });
      }
      for (let i = 0; i < 6; i++) {
        const a = i * 2.1;
        g.blob(S(a) * 0.85, 1 + r() * 0.5, C(a) * 0.85, 0.08, '#d9a05a', { seg: 6 });
      }
      return g;
    }),
};
export const bush = (c = '#7fbb5a', c2 = '#478a4a', v = 0, fl) =>
  memo(['bush', c, c2, v, fl].join(), () => {
    const g = G(),
      r = rng(v + 3);
    for (let i = 0; i < 4; i++)
      g.blob((r() - 0.5) * 0.9, 0.22 + r() * 0.12, (r() - 0.5) * 0.8, 0.38 + r() * 0.16, c, { c2, seg: 9, sway: 0.12, am: 0.16, seed: i + v * 5 });
    if (fl)
      for (let i = 0; i < 13; i++) {
        const a = r() * 6.28,
          q = 0.35 + r() * 0.35;
        g.blob(S(a) * q, 0.42 + r() * 0.28, C(a) * q, 0.065, fl, { seg: 5, rows: 4, am: 0 });
      }
    return g;
  });
export const rock = (v = 0, c = '#a59a94', c2 = '#6f6672', moss) =>
  memo(['rock', v, c, moss].join(), () => {
    const g = G();
    g.blob(0, 0.3, 0, [0.8, 0.62, 0.7], c, {
      c2,
      am: 0.3,
      fr: 1.5,
      seg: 11,
      seed: v * 4.7 + 2,
      flat: 1,
      cf: (x, y, z, d) => (moss && y > 0.62 + d * 0.1 ? col(moss) : mixc(c2, c, ss(0.1, 0.9, 0.5 + y * 0.5 + (d - 1)))),
    });
    if (v % 3 === 0) g.blob(0.7, 0.14, 0.35, [0.36, 0.3, 0.34], c, { c2, am: 0.28, seg: 8, seed: v + 9, flat: 1 });
    return g;
  });
export const crystal = (c = '#b98cff', c2 = '#7a4fe0', v = 0, em = 0.55) =>
  memo(['cry', c, v, em].join(), () => {
    const g = G(),
      r = rng(v + 21);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.15 + r() * 0.4,
        t = i ? 0.28 + r() * 0.4 : 0.05,
        h = i ? 0.6 + r() * 0.7 : 1.6 + r() * 0.5,
        w = i ? 0.1 + r() * 0.08 : 0.2;
      const b = G().lathe(
        [
          [w * 0.75, -0.15, c2],
          [w, h * 0.72, c],
          [0.001, h, '#ffffff'],
        ],
        6,
        c,
        { flat: 1, em, gl: 1 },
      );
      g.add(b, { x: S(a) * (i ? 0.22 : 0), z: C(a) * (i ? 0.22 : 0), rx: C(a) * t, rz: -S(a) * t });
    }
    return g;
  });
// ---------- binalar ----------
/** kiremitli eğik yüz: alt kenar A→B, üst kenar A1→B1 (tek nokta da olur). kal: ortasının çökmesi (saçak kalkar) */
export function egik(g, A, B, A1, B1, c, o = {}) {
  const m = g.yuzey('face', c, { m: o.m || 'kiremit' }, 2),
    l = Math.hypot(B[0] - A[0], B[2] - A[2]) || 1,
    U = [(B[0] - A[0]) / l, 0, (B[2] - A[2]) / l],
    kal = o.kal ?? Math.hypot(A1[0] - A[0], A1[1] - A[1], A1[2] - A[2]) * 0.035,
    T = [0, 0.3, 0.65, 1],
    ko = mixc(c, '#3a1a28', 0.3),
    P = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t) - kal * 4 * t * (1 - t), lerp(p[2], q[2], t)],
    u = p => (p[0] * U[0] + p[2] * U[2]) / m + 0.25;
  let v = 0;
  for (let k = 0; k < 3; k++) {
    const a = P(A, A1, T[k]),
      b = P(B, B1, T[k]),
      d = P(B, B1, T[k + 1]),
      e = P(A, A1, T[k + 1]),
      oa = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
      od = [(e[0] + d[0]) / 2, (e[1] + d[1]) / 2, (e[2] + d[2]) / 2],
      v1 = v + Math.hypot(oa[0] - od[0], oa[1] - od[1], oa[2] - od[2]) / m,
      c0 = mixc(ko, c, 0.35 + 0.65 * T[k]),
      c1 = mixc(ko, c, 0.35 + 0.65 * T[k + 1]),
      ay = Math.hypot(d[0] - e[0], d[1] - e[1], d[2] - e[2]) < 0.02;
    if (ay) g.face([a, b, d], c, { uv: [[u(a), v], [u(b), v], [u(d), v1]], cs: [c0, c0, c1], ao: [0.9, 0.9, 1] });
    else g.face([a, b, d, e], c, { uv: [[u(a), v], [u(b), v], [u(d), v1], [u(e), v1]], cs: [c0, c0, c1, c1], ao: [0.9, 0.9, 1, 1] });
    v = v1;
  }
  return P;
}
/** mahya: sırt boyunca dizilen yuvarlak kiremitler */
export const mahya = (g, L, c, r = 0.075) => {
  for (let k = 0; k < L.length - 1; k++) g.rod(L[k], L[k + 1], r * 1.06, r * 0.94, 6, c, { m: 'kiremit' });
};
export function tiled(g, x, y, z, w, d, h, c, o = {}) {
  // kırma kiremit çatı
  const X = w / 2,
    Z = d / 2,
    k = Math.min(X, Z),
    rl = X - k,
    rz = Z - k,
    e = o.eave || '#7a4f38',
    Y = y + 0.05,
    a = (sx, sz) => [x + sx * X, Y, z + sz * Z],
    b = (sx, sz) => [x + sx * rl, y + h, z + sz * rz],
    ko = mixc(c, '#4a1f2a', 0.22),
    q = Math.min(0.085, 0.03 + h * 0.045);
  g.box(x, y - 0.12, z, w, 0.15, d, e, { bottom: 1, ao: 0.7, m: 'ahsap' });
  let P;
  P = egik(g, a(-1, 1), a(1, 1), b(-1, 1), b(1, 1), c);
  egik(g, a(1, -1), a(-1, -1), b(1, -1), b(-1, -1), c);
  egik(g, a(1, 1), a(1, -1), b(1, 1), b(1, -1), c);
  egik(g, a(-1, -1), a(-1, 1), b(-1, -1), b(-1, 1), c);
  for (const sx of [-1, 1])
    for (const sz of [-1, 1])
      mahya(
        g,
        [0, 0.3, 0.65, 1].map(t => {
          const n = P(a(sx, sz), b(sx, sz), t);
          n[1] += 0.015;
          return n;
        }),
        ko,
        q,
      );
  if (rl > 0.05 || rz > 0.05) mahya(g, [[x - rl, y + h + 0.02, z - rz], [x + rl, y + h + 0.02, z + rz]], ko, q * 1.15);
  else g.blob(x, y + h + 0.04, z, q * 1.5, ko, { seg: 7, rows: 5, am: 0, m: 'duz' });
}
/** köşe taşları: duvarın dört köşesinde bir uzun bir kısa */
export const koseTas = (g, x, y, z, w, d, h, L, o = {}) => {
  const n = Math.max(2, Math.round(h / (o.b || 0.34))),
    b = h / n,
    t = o.t || 0.05;
  for (let j = 0; j < n; j++)
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const u = (j + (sx * sz > 0 ? 1 : 0)) % 2,
          a = u ? 0.44 : 0.26,
          e = u ? 0.26 : 0.44;
        g.box(x + sx * (w / 2 - a / 2 + t), y + j * b + 0.01, z + sz * (d / 2 - e / 2 + t), a, b - 0.02, e, L[(j * 3 + sx + sz * 2 + 6) % L.length], { ao: 0.9, m: 'kaya' });
      }
};
export function win(g, x, y, z, w, h, ry, o = {}) {
  const q = G();
  const fr = o.fr || '#7a4f38',
    gl = o.glass || '#ffd98a';
  // kasa içeri gömük cam, dışa taşan denizlik
  for (const s of [-1, 1]) q.box(s * (w / 2 + 0.035), 0, 0.015, 0.07, h + 0.14, 0.1, fr, { m: 'ahsap' });
  for (const yy of [0, h + 0.07]) q.box(0, yy, 0.015, w, 0.07, 0.1, fr, { m: 'ahsap', keskin: 1 });
  q.box(0, 0.05, 0, w + 0.02, h + 0.04, 0.05, gl, { em: o.em ?? 0.75, ao: 1, m: o.cm || 'cam', keskin: 1 });
  q.box(0, 0.07, 0.025, 0.04, h, 0.04, fr, { m: 'ahsap', keskin: 1 });
  q.box(0, 0.07 + h * 0.55, 0.025, w, 0.04, 0.04, fr, { m: 'ahsap', keskin: 1 });
  if (!o.fl) q.box(0, -0.05, 0.05, w + 0.26, 0.06, 0.18, fr, { m: 'ahsap', keskin: 1 });
  if (o.shut) for (const s of [-1, 1]) q.box(s * (w * 0.75 + 0.1), 0.03, 0.02, w * 0.44, h + 0.06, 0.05, o.shut, { m: 'tahta' });
  if (o.fl) {
    q.box(0, -0.12, 0.1, w + 0.16, 0.14, 0.16, '#8a5a3a');
    const r = rng(Math.round(x * 9 + y * 5));
    for (let i = 0; i < 6; i++) q.blob((i / 5 - 0.5) * w, 0.07 + r() * 0.05, 0.12, 0.07, ['#e8443a', '#f6c945', '#f28fb0'][i % 3], { seg: 6, rows: 4, c2: '#4f8f45' });
  }
  g.add(q, { x, y, z, ry });
}
export const house = (o = {}) =>
  memo('house' + JSON.stringify(o), () => {
    // cumbalı ev
    const { w = 4.4, d = 3.8, c = '#fbf3e2', roof = '#d8694a', wood = '#7a4f38', shut = '#5f9a8f', seed = 1 } = o,
      g = G(),
      h1 = 1.75,
      h2 = 1.75,
      w2 = w + 0.8,
      d2 = d + 0.8;
    g.box(0, -0.8, 0, w + 0.25, 1.0, d + 0.25, '#a3968c', { ao: 0.7 });
    const r = rng(seed + 5);
    g.box(0, 0.2, 0, w, h1 - 0.2, d, '#d2c3ae', { top: '#b5a48f', m: 'tas' });
    koseTas(g, 0, 0.2, 0, w, d, h1 - 0.28, ['#d9ccb8', '#c4b49e', '#e0d5c4']);
    for (let i = 0; i < 8; i++) for (const s of [-1, 1]) g.box(-w / 2 + 0.25 + (i * (w - 0.5)) / 7, h1 - 0.13, s * (d / 2 + 0.17), 0.09, 0.12, 0.42, wood, { m: 'ahsap', keskin: 1 });
    g.box(0, h1, 0, w2, h2, d2, c, { bottom: 1, ao: 0.82, m: 'siva' });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.box(((sx * w2) / 2) * 0.985, h1, ((sz * d2) / 2) * 0.985, 0.16, h2, 0.16, wood);
    for (const s of [-1, 1]) {
      g.box(0, h1 - 0.02, (s * d2) / 2, w2 + 0.1, 0.14, 0.1, wood);
      g.box((s * w2) / 2, h1 - 0.02, 0, 0.1, 0.14, d2 + 0.1, wood);
      g.box(0, h1 + h2 * 0.5, (s * d2) / 2, w2, 0.07, 0.05, wood);
    }
    for (let i = -1; i < 2; i++)
      for (const s of [-1, 1]) {
        g.rod([i * w * 0.4, h1 - 0.55, (s * d) / 2], [i * w * 0.4, h1, s * (d2 / 2 - 0.05)], 0.055, 0.055, 5, wood);
      }
    // cumba
    g.box(0, h1 + 0.1, d2 / 2 + 0.28, w * 0.42, h2 - 0.2, 0.6, c, { bottom: 1, m: 'siva' });
    for (const s of [-1, 1]) g.box(s * w * 0.21, h1 + 0.08, d2 / 2 + 0.57, 0.09, h2 - 0.16, 0.09, wood);
    g.box(0, h1 + 0.04, d2 / 2 + 0.3, w * 0.46, 0.1, 0.68, wood, { bottom: 1 });
    tiled(g, 0, h1 + h2 - 0.12, d2 / 2 + 0.22, w * 0.56, 0.95, 0.34, roof, { eave: wood });
    for (const s of [-1, 1]) win(g, s * w * 0.09, h1 + 0.5, d2 / 2 + 0.58, 0.42, 0.72, 0, { em: 0.8 });
    for (const s of [-1, 1]) win(g, s * w * 0.37, h1 + 0.5, d2 / 2 + 0.02, 0.46, 0.74, 0, { shut, fl: 1 });
    for (const s of [-1, 1]) for (const z of [-0.25, 0.25]) win(g, s * (w2 / 2 + 0.02), h1 + 0.5, z * d2, 0.46, 0.74, (s * PI) / 2, { shut });
    for (const s of [-0.28, 0.28]) win(g, s * w2, h1 + 0.5, -d2 / 2 - 0.02, 0.46, 0.74, PI, { shut });
    g.box(-w * 0.22, 0.2, d / 2 + 0.02, 0.95, 1.4, 0.1, wood);
    g.box(-w * 0.22, 0.2, d / 2 + 0.06, 0.76, 1.28, 0.08, o.door || '#3f8f9a', { m: 'tahta' });
    for (const s of [-1, 1]) for (const [yy, hh] of [[0.3, 0.42], [0.82, 0.5]]) g.box(-w * 0.22 + s * 0.18, yy, d / 2 + 0.105, 0.26, hh, 0.02, mixc(o.door || '#3f8f9a', '#ffffff', 0.14), { m: 'ahsap', keskin: 1 });
    g.blob(-w * 0.22 + 0.26, 0.82, d / 2 + 0.12, 0.045, '#f6c945', { seg: 6 });
    g.box(-w * 0.22, 0, d / 2 + 0.3, 1.2, 0.2, 0.6, '#b8aa9c');
    win(g, w * 0.25, 0.72, d / 2 + 0.02, 0.5, 0.55, 0, { em: 0.6 });
    tiled(g, 0, h1 + h2, 0, w2 + 0.9, d2 + 0.9, 1.25, roof, { eave: wood });
    g.box(w * 0.28, h1 + h2 + 0.5, -d * 0.2, 0.42, 1.1, 0.42, '#c98a6c', { top: '#5a4a48', m: 'tugla', mt: 'duz' });
    g.box(w * 0.28, h1 + h2 + 1.6, -d * 0.2, 0.54, 0.12, 0.54, '#a05040', { m: 'kaya' });
    // saçak altı mertekleri
    for (let i = 0; i < 9; i++) for (const s of [-1, 1]) g.box(-w2 / 2 + 0.2 + (i * (w2 - 0.4)) / 8, h1 + h2 - 0.21, s * (d2 / 2 + 0.2), 0.07, 0.1, 0.42, wood, { m: 'ahsap', keskin: 1 });
    // kimi evin köşesine sarmaşık tırmanır
    if (r() < 0.45) {
      const s = r() < 0.5 ? -1 : 1;
      for (let i = 0; i < 7; i++)
        g.blob(s * (w / 2 - 0.1 + r() * 0.12), 0.25 + i * 0.36, d / 2 + 0.1 + (i > 4 ? 0.36 : 0) - r() * 0.1, [0.3 + r() * 0.12, 0.28, 0.16], '#7fb85a', { c2: '#3f7a44', seg: 7, rows: 4, seed: i + seed, sway: 0.01, yap: 1, am: 0.15 });
    }
    return g;
  });
export const tower = (o = {}) =>
  memo('tower' + JSON.stringify(o), () => {
    // fener kulesi
    const { h = 9, r = 1.7, c = '#f3e8d4', c2 = '#d9654a', st = '#a3968c' } = o,
      g = G();
    g.cyl(0, -0.8, 0, r * 1.55, r * 1.5, 1.3, 16, st);
    g.cyl(0, 0.5, 0, r * 1.36, r * 1.32, 0.35, 16, '#bdb0a2');
    const N = 7;
    for (let i = 0; i < N; i++) {
      const a = i / N,
        b = (i + 1) / N,
        R = t => r * (1.12 - 0.34 * t);
      g.cyl(0, 0.85 + h * a, 0, R(a), R(b), h / N + 0.01, 18, i % 2 ? c2 : c, { cap: false, aof: () => 0.85 + a * 0.15 });
    }
    const y = 0.85 + h;
    g.cyl(0, y - 0.1, 0, r * 0.8, r * 1.3, 0.4, 18, '#8a5a3a', { top: '#a8704a' });
    for (let i = 0; i < 14; i++) {
      const q = (i / 14) * 6.283;
      g.rod([S(q) * r * 1.2, y + 0.28, C(q) * r * 1.2], [S(q) * r * 1.2, y + 0.85, C(q) * r * 1.2], 0.035, 0.035, 4, '#7a4f38');
    }
    g.lathe(
      [
        [r * 1.24, y + 0.82],
        [r * 1.24, y + 0.9],
        [r * 1.14, y + 0.9],
        [r * 1.14, y + 0.82],
      ],
      18,
      '#7a4f38',
    );
    for (let i = 0; i < 6; i++) {
      const q = (i / 6) * 6.283;
      g.rod([S(q) * r * 0.72, y + 0.3, C(q) * r * 0.72], [S(q) * r * 0.72, y + 2, C(q) * r * 0.72], 0.07, 0.07, 5, '#d9973f', { gl: 0.8 });
    }
    g.cyl(0, y + 1.95, 0, r * 0.95, r * 0.95, 0.14, 16, '#d9973f', { gl: 0.8 });
    g.lathe(
      [
        [r * 1.12, y + 2.05, '#3f8f9a'],
        [r * 0.95, y + 2.5, '#4faab0'],
        [r * 0.5, y + 3.0, '#3f8f9a'],
        [0.12, y + 3.35, '#2f6f7a'],
        [0.06, y + 3.9, '#f6c945'],
        [0.001, y + 4.15, '#f6c945'],
      ],
      16,
      '#3f8f9a',
      { gl: 0.3 },
    );
    g.box(0, 0.85, r * 1.05, 1.0, 1.7, 0.3, '#8a5a3a');
    g.box(0, 0.85, r * 1.1, 0.76, 1.5, 0.28, '#3f8f9a');
    g.box(0, 0.4, r * 1.55, 1.5, 0.28, 0.8, '#bdb0a2');
    g.box(0, 0.1, r * 1.95, 1.9, 0.32, 0.9, '#a3968c');
    for (let i = 0; i < 3; i++) {
      const q = (i - 0.3) * 1.9;
      win(g, S(q) * r * (1.02 - i * 0.06), 3.2 + i * 1.7, C(q) * r * (1.02 - i * 0.06), 0.36, 0.7, q, { em: 0.7 });
    }
    g.lampY = y + 1.1;
    return g;
  });
export const cesme = () =>
  memo('cesme', () => {
    const g = G();
    g.box(0, -0.3, 0, 3.1, 0.5, 2.1, '#b8aa9c');
    g.box(0, 0.2, -0.35, 2.3, 2.3, 0.8, '#f3ead8');
    g.box(0, 2.5, -0.35, 2.7, 0.18, 1.1, '#d9cbb4');
    tiled(g, 0, 2.7, -0.3, 3.2, 1.7, 0.6, '#4f9f9a', { eave: '#8a5a3a' });
    g.lathe(
      [
        [0.62, 0],
        [0.62, 0.02],
      ],
      12,
      '#fff',
    );
    for (let i = 0; i <= 10; i++) {
      const a = -PI / 2 + (i / 10) * PI;
      g.box(S(a) * 0.72, 1.35 + C(a) * 0.72 - 0.08, 0.08, 0.2, 0.2, 0.12, i % 2 ? '#d9654a' : '#fbf3e2');
    }
    g.box(0, 0.3, 0.06, 1.24, 1.1, 0.06, '#4f9fc0');
    for (let i = -2; i < 3; i++) for (let j = 0; j < 4; j++) g.box(i * 0.24, 0.38 + j * 0.25, 0.1, 0.19, 0.19, 0.03, (i + j) % 2 ? '#ffffff' : '#2f6fa8', { gl: 0.8 });
    g.box(0, 0.2, 0.62, 1.9, 0.55, 0.14, '#d9cbb4');
    for (const s of [-1, 1]) g.box(s * 0.92, 0.2, 0.32, 0.14, 0.55, 0.7, '#d9cbb4');
    g.box(0, 0.55, 0.32, 1.72, 0.06, 0.54, '#7fe3f0', { em: 0.35, gl: 1 });
    g.rod([0, 1.05, 0.1], [0, 1.0, 0.34], 0.05, 0.04, 6, '#f6c945', { gl: 1 });
    g.rod([0, 0.98, 0.33], [0, 0.6, 0.36], 0.035, 0.045, 6, '#bff3ff', { em: 0.5 });
    for (const s of [-1, 1])
      g.lathe(
        [
          [0.09, 0],
          [0.07, 0.3],
          [0.09, 1.9],
          [0.13, 2.0],
          [0.13, 2.1],
        ],
        8,
        '#fbf3e2',
        { x: s * 1.02, y: 0.3, z: 0.12 },
      );
    return g;
  });
export const millBody = () =>
  memo('mill', () => {
    const g = G();
    g.cyl(0, -0.5, 0, 2.0, 1.95, 0.9, 16, '#a3968c');
    g.lathe(
      [
        [1.8, 0.4, '#fdf7ea'],
        [1.7, 2, '#fbf1de'],
        [1.5, 4.2, '#fbf1de'],
        [1.45, 4.5, '#d9cbb4'],
      ],
      18,
      '#fbf1de',
      { aof: y => 0.75 + y * 0.06 },
    );
    g.lathe(
      [
        [1.75, 4.4, '#8a5a3a'],
        [1.65, 4.7, '#b87a4a'],
        [0.9, 5.6, '#c98a55'],
        [0.001, 6.1, '#a06a42'],
      ],
      16,
      '#b87a4a',
      { flat: 1 },
    );
    g.box(0, 0.4, 1.68, 0.9, 1.5, 0.25, '#7a4f38');
    g.box(0, 0.4, 1.74, 0.7, 1.36, 0.22, '#4f8fc0');
    win(g, 0, 2.7, 1.62, 0.45, 0.6, 0, { shut: '#4f8fc0' });
    win(g, 1.6, 2.2, 0, 0.4, 0.6, PI / 2, { shut: '#4f8fc0' });
    g.rod([0, 4.7, 1.2], [0, 4.75, 2.25], 0.13, 0.13, 8, '#7a4f38');
    return g;
  });
export const millBlades = () =>
  memo('blades', () => {
    const g = G();
    g.blob(0, 0, 0, 0.24, '#7a4f38', { seg: 8, am: 0 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283,
        x = S(a),
        y = C(a),
        px = C(a),
        py = -S(a);
      g.rod([0, 0, 0], [x * 2.9, y * 2.9, 0], 0.06, 0.035, 5, '#7a4f38');
      const P = (t, u, z = 0) => [x * t + px * u, y * t + py * u, z];
      const A = [P(0.8, 0), P(2.8, 0), P(2.5, 0.85, 0.12), P(1.0, 0.3, 0.06)],
        c = i % 2 ? '#fffaf0' : '#e8654a';
      g.face(A, c);
      g.face([...A].reverse(), c);
    }
    return g;
  });
export const well = () =>
  memo('well', () => {
    const g = G();
    g.lathe(
      [
        [0.85, -0.3],
        [0.8, 0.7],
        [0.6, 0.72],
        [0.6, 0.3],
        [0.001, 0.3, '#3f8fb0'],
      ],
      14,
      '#b3a599',
    );
    for (const s of [-1, 1]) g.rod([s * 0.75, 0.5, 0], [s * 0.75, 2, 0], 0.07, 0.06, 6, '#7a4f38');
    g.rod([-0.8, 1.7, 0], [0.8, 1.7, 0], 0.07, 0.07, 6, '#8a5f42');
    tiled(g, 0, 2, 0, 2.1, 1.5, 0.55, '#d8694a');
    return g;
  });
export const stall = (c = '#e2574c', k = 0) =>
  memo('stall' + c + k, () => {
    const g = G();
    for (const x of [-1.2, 1.2]) for (const z of [-0.7, 0.7]) g.rod([x, -0.2, z], [x, z > 0 ? 2.0 : 2.4, z], 0.06, 0.05, 6, '#8a5f42');
    g.box(0, 0, 0.35, 2.5, 0.85, 0.9, '#a8764a', { top: '#c9965f' });
    const N = 9;
    for (let i = 0; i < N; i++) {
      const a = -1.4 + (i * 2.8) / N,
        b = a + 2.8 / N,
        q = i % 2 ? '#fff6e6' : c;
      const p = [
        [a, 2.5, -0.9],
        [a, 2.0, 1.05],
        [b, 2.0, 1.05],
        [b, 2.5, -0.9],
      ];
      g.face(p, q, { m: 'kumas' });
      g.face([...p].reverse(), q, { ao: [0.6, 0.6, 0.6, 0.6], m: 'kumas' });
      g.face(
        [
          [a, 2.0, 1.05],
          [a, 1.78, 1.08],
          [b, 1.78, 1.08],
          [b, 2.0, 1.05],
        ],
        q,
        { m: 'kumas' },
      );
    }
    const r = rng(4 + k);
    for (let i = 0; i < 3; i++) {
      const x = -0.8 + i * 0.8;
      g.box(x, 0.85, 0.35, 0.62, 0.14, 0.6, '#8a5a3a');
      for (let j = 0; j < 9; j++)
        g.blob(
          x + (r() - 0.5) * 0.42,
          1.03 + r() * 0.06,
          0.35 + (r() - 0.5) * 0.4,
          0.09,
          [
            ['#e8443a', '#f6a13a', '#8fc24f'],
            ['#7fd1ff', '#ffd76a', '#c98cff'],
          ][k][i],
          { seg: 7, rows: 5, am: 0.05, em: k ? 0.35 : 0 },
        );
    }
    return g;
  });
export const lampPost = (lit = 1) =>
  memo('lamp' + lit, () => {
    const g = G();
    g.cyl(0, -0.2, 0, 0.16, 0.12, 0.4, 8, '#5a4a52');
    g.rod([0, 0.1, 0], [0, 2.1, 0], 0.055, 0.045, 6, '#5a4a52');
    g.rod([0, 2.0, 0], [0.42, 2.2, 0], 0.035, 0.03, 5, '#5a4a52');
    g.rod([0.42, 2.2, 0], [0.42, 2.08, 0], 0.012, 0.012, 4, '#5a4a52');
    g.lathe(
      [
        [0.05, 2.08],
        [0.14, 2.0],
        [0.13, 1.96],
      ],
      6,
      '#d9973f',
      { x: 0.42, gl: 0.8 },
    );
    g.cyl(0.42, 1.66, 0, 0.09, 0.115, 0.3, 6, '#ffe08a', { em: lit });
    g.lathe(
      [
        [0.001, 1.58],
        [0.11, 1.64],
        [0.1, 1.68],
      ],
      6,
      '#d9973f',
      { x: 0.42, gl: 0.8 },
    );
    return g;
  });
export const fence = (n = 3, c = '#a8825f') =>
  memo('fence' + n + c, () => {
    const g = G(),
      r = rng(n);
    for (let i = 0; i <= n; i++) g.box(i * 1.1, -0.2, 0, 0.13, 0.95 + r() * 0.1, 0.13, c, { taper: 0.8 });
    for (const y of [0.3, 0.58]) for (let i = 0; i < n; i++) g.box((i + 0.5) * 1.1, y + (r() - 0.5) * 0.05, 0.06, 1.16, 0.1, 0.05, c);
    g.cit = n * 1.1; // binek üstünden atlar
    return g;
  });
export const wallStone = (L = 3, h = 0.8) =>
  memo('wall' + L + h, () => {
    const g = G(),
      r = rng(L * 3);
    g.box(0, -0.4, 0, L, h * 0.82 + 0.4, 0.44, '#b9ab9a', { m: 'tas', ao: 0.7 });
    // üstünde düzensiz kapak taşları
    for (let x = -L / 2; x < L / 2 - 0.05; ) {
      const b = Math.min(L / 2 - x, 0.42 + r() * 0.3);
      g.box(x + b / 2, h * 0.8 + r() * 0.03, (r() - 0.5) * 0.04, b - 0.025, 0.17 + r() * 0.05, 0.52 + r() * 0.05, ['#c9bba8', '#b3a493', '#d6c9b8', '#a89a8c'][Math.floor(r() * 4)], { m: 'kaya', ao: 0.85 });
      x += b;
    }
    return g;
  });
export const bridge = (L = 9, w = 2.6) =>
  memo('bridge' + L + w, () => {
    const g = G(),
      N = 18,
      H = 1.5,
      yy = t => H * S(PI * t) * 0.9 + 0.12,
      a = [],
      c = '#c9bba8';
    for (let i = 0; i < N; i++) {
      const t0 = i / N,
        t1 = (i + 1) / N,
        z0 = -L / 2 + L * t0,
        z1 = -L / 2 + L * t1,
        y0 = yy(t0),
        y1 = yy(t1),
        W = w / 2,
        k = i % 2 ? '#c9bba8' : '#b9aa98';
      g.face(
        [
          [-W, y0, z0],
          [-W, y1, z1],
          [W, y1, z1],
          [W, y0, z0],
        ],
        k,
      );
      const u = t => {
        const q = ((t - 0.5) * L) / (L * 0.3);
        return Math.abs(q) < 1 ? -1 + Math.sqrt(1 - q * q) * (H + 0.35) : -1.6;
      };
      for (const s of [-1, 1]) {
        const f = [
          [s * W, u(t0), z0],
          [s * W, u(t1), z1],
          [s * W, y1, z1],
          [s * W, y0, z0],
        ];
        g.face(s > 0 ? f.reverse() : f, i % 2 ? '#b3a493' : '#a8998a', { ao: [1, 1, 0.7, 0.7] });
      }
      g.face(
        [
          [W, u(t0), z0],
          [W, u(t1), z1],
          [-W, u(t1), z1],
          [-W, u(t0), z0],
        ],
        '#8a7c70',
      );
      for (const s of [-1, 1]) g.box(s * (W + 0.02), (y0 + y1) / 2 - 0.06, (z0 + z1) / 2, 0.26, 0.52, (L / N) * 1.05, k);
    }
    return g;
  });
export const chimneyRock = (v = 0, h = 6, door = 1) =>
  memo(['peri', v, h, door].join(), () => {
    const g = Object.assign(G(), { mal: 'kaya' }),
      r = rng(v * 7 + 3),
      R = h * 0.24 + 0.5,
      P = [],
      N = 11,
      base = ['#f1cfa4', '#eec39a', '#f3d6b3', '#e9b892'][v % 4],
      b2 = ['#d99a74', '#cf8f70', '#dca37c', '#c98468'][v % 4];
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      P.push([R * (1.28 - 1.0 * Math.pow(t, 0.72)) * (1 + 0.06 * S(t * 17 + v)) + 0.12, t * h, mixc(b2, base, 0.5 + 0.5 * S(t * 15 + v * 2))]);
    }
    const nk = P[N][0];
    g.lathe(
      P.map(p => [p[0], p[1] - 0.5, p[2]]),
      14,
      base,
      { wob: (q, y) => 1 + 0.1 * S(q * 3 + v) + 0.06 * S(q * 7 + y * 0.8), aof: y => 0.72 + Math.min(0.28, y * 0.1) },
    );
    g.lathe(
      [
        [nk * 0.6, h - 0.62, '#5f4a50'],
        [nk * 2.1, h - 0.45, '#7a6064'],
        [nk * 1.95, h + 0.1, '#8f7274'],
        [nk * 0.9, h + nk * 2.1, '#7a6064'],
        [0.01, h + nk * 2.7, '#5f4a50'],
      ],
      11,
      '#7a6064',
      { wob: q => 1 + 0.1 * S(q * 3 + v * 2) },
    );
    if (door) {
      const zr = y => {
        const t = Math.max(0, Math.min(1, (y + 0.5) / h));
        return R * (1.28 - 1.0 * Math.pow(t, 0.72)) + 0.12;
      };
      const at = (y, a, w, hh, dr) => {
        const q = zr(y + hh / 2) * 1.02,
          k = G();
        k.box(0, 0, 0, w + 0.22, hh + 0.16, 0.24, '#b87a5a');
        k.box(0, 0, 0.06, w, hh, 0.22, dr ? '#7a4f38' : '#ffcf6a', { em: dr ? 0 : 0.85 });
        if (dr) k.blob(w * 0.3, hh * 0.5, 0.19, 0.04, '#f6c945', { seg: 5 });
        g.add(k, { x: S(a) * q, y, z: C(a) * q, ry: a });
      };
      at(0, 0, 0.75, 1.35, 1);
      at(h * 0.38, 0.35, 0.36, 0.5);
      at(h * 0.52, -0.4, 0.32, 0.44);
      if (h > 5) {
        at(h * 0.33, 1.7, 0.36, 0.5);
        at(h * 0.46, -1.8, 0.34, 0.46);
      }
    }
    return g;
  });
export const column = (h = 3.4, br = 0) =>
  memo('col' + h + br, () => {
    const g = G();
    g.box(0, -0.4, 0, 1.0, 0.6, 1.0, '#e6dccb');
    g.lathe(
      [
        [0.46, 0.2],
        [0.46, 0.32],
        [0.38, 0.4],
        [0.36, 0.5],
      ],
      14,
      '#f3ebdc',
    );
    g.lathe(
      [
        [0.34, 0.5],
        [0.33, h * 0.5],
        [0.29, h],
      ],
      16,
      '#f7f0e2',
      { wob: q => 1 - 0.07 * Math.abs(S(q * 8)), aof: y => 0.8 + y * 0.06 },
    );
    if (!br) {
      g.lathe(
        [
          [0.3, h],
          [0.42, h + 0.25],
          [0.5, h + 0.32],
        ],
        14,
        '#f3ebdc',
      );
      g.box(0, h + 0.32, 0, 1.02, 0.2, 1.02, '#e6dccb');
    } else g.blob(0, h, 0, [0.3, 0.16, 0.3], '#e6dccb', { am: 0.4, seg: 9 });
    return g;
  });
/** kayık: parca.js'teki sandalın aynısı */
export const boat = (c = '#3f8fc0') => sandal(c);
export const sign = () =>
  memo('sign', () => {
    const g = G();
    g.box(0, -0.2, 0, 0.13, 1.5, 0.13, '#8a5f42');
    g.box(0.12, 0.78, 0.06, 1.05, 0.46, 0.09, '#c9965f');
    g.box(0.12, 0.84, 0.11, 0.9, 0.34, 0.02, '#f3dfb8');
    for (const y of [0.94, 1.06]) g.box(0.1, y, 0.125, 0.7, 0.035, 0.01, '#8a5f42');
    return g;
  });
export const shrine = () =>
  memo('shrine', () => {
    // fener taşı: kayıt + iyileşme
    const g = G();
    g.cyl(0, -0.3, 0, 1.15, 1.05, 0.45, 12, '#b3a599');
    g.cyl(0, 0.15, 0, 0.82, 0.76, 0.22, 12, '#c9bba8');
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283;
      g.box(S(a) * 0.93, 0.13, C(a) * 0.93, 0.16, 0.06, 0.16, i % 2 ? '#4f9fc0' : '#e2574c', { ry: a, gl: 0.6 });
    }
    g.lathe(
      [
        [0.36, 0.37],
        [0.24, 0.6],
        [0.2, 1.1],
        [0.3, 1.25],
        [0.46, 1.35],
        [0.46, 1.45],
      ],
      10,
      '#d9cbb4',
    );
    for (let i = 0; i < 4; i++) {
      const a = ((i + 0.5) / 4) * 6.283;
      g.rod([S(a) * 0.32, 1.42, C(a) * 0.32], [S(a) * 0.3, 2.0, C(a) * 0.3], 0.045, 0.04, 5, '#d9973f', { gl: 0.8 });
    }
    g.lathe(
      [
        [0.5, 1.98, '#3f8f9a'],
        [0.36, 2.2, '#4faab0'],
        [0.08, 2.42, '#3f8f9a'],
        [0.001, 2.62, '#f6c945'],
      ],
      10,
      '#3f8f9a',
      { gl: 0.3 },
    );
    return g;
  });
export const travPool = (r = 2.2, w = '#5fdbe8') =>
  memo('trav' + r, () => {
    const g = G();
    g.lathe(
      [
        [r * 1.12, -0.9, '#e6ddd2'],
        [r * 1.1, -0.3, '#f7f1ea'],
        [r * 1.04, 0.06, '#ffffff'],
        [r * 0.93, 0.08, '#ffffff'],
        [r * 0.88, -0.04, '#d9f3f3'],
      ],
      22,
      '#ffffff',
      { wob: q => 1 + 0.06 * S(q * 3 + r) + 0.035 * S(q * 7 + r * 5), gl: 0.25 },
    );
    const b = g.nv;
    g.kat = [0, 0, 0, 0];
    g.vert(0, 0, 0, 0, 1, 0, col('#3fc3dc'), 0.3, 1, 1);
    for (let k = 0; k <= 22; k++) {
      const q = (k / 22) * 6.283,
        R = r * 0.92 * (1 + 0.06 * S(q * 3 + r) + 0.035 * S(q * 7 + r * 5));
      g.vert(S(q) * R, 0, C(q) * R, 0, 1, 0, col(w), 0.3, 1, 1);
    }
    for (let k = 0; k < 22; k++) g.i.push(b, b + 1 + k, b + 2 + k);
    return g;
  });
export const igloo = () =>
  memo('igloo', () => {
    const g = Object.assign(G(), { mal: 'kar' });
    for (let j = 0; j < 5; j++) {
      const a0 = ((j / 5) * PI) / 2,
        a1 = (((j + 1) / 5) * PI) / 2,
        R = 1.8;
      g.lathe(
        [
          [C(a0) * R, S(a0) * R],
          [C(a1) * R + 0.001, S(a1) * R],
        ],
        14,
        '#eaf6ff',
        { flat: 1, cf: (q, k) => ((k + j) % 2 ? '#f7fcff' : '#dcecf8'), gl: 0.3 },
      );
    }
    g.box(0, -0.1, 1.75, 1.3, 1.25, 0.9, '#e3f1fb');
    g.box(0, -0.1, 2.16, 0.86, 1.02, 0.12, '#3a4a6b');
    return g;
  });
export const castle = () =>
  memo('castle', () => {
    // Sis Kalesi
    const g = Object.assign(G(), { mal: null }),
      a = '#5a4f78',
      b = '#463c62',
      t = '#7a4fc0';
    const tw = (x, z, r, h) => {
      g.lathe(
        [
          [r * 1.25, -1, b],
          [r * 1.05, 1.2, a],
          [r, h, a],
          [r * 1.25, h + 0.5, b],
          [r * 1.25, h + 1, b],
        ],
        12,
        a,
        { x, z, aof: y => 0.6 + Math.min(0.4, y * 0.05) },
      );
      g.lathe(
        [
          [r * 1.45, h + 1, '#3a2f5f'],
          [r * 0.7, h + 3, '#4a3a78'],
          [0.02, h + 5.4, t],
        ],
        12,
        t,
        { x, z, flat: 1 },
      );
      for (let i = 0; i < 4; i++) {
        const q = i * 1.57 + 0.4;
        win(g, x + S(q) * r * 1.0, h * 0.6, z + C(q) * r * 1.0, 0.4, 1.1, q, { glass: '#c48cff', fr: '#33285a', em: 0.9 });
      }
    };
    g.box(0, -1, -2, 14, 8, 7, a, { taper: 0.96 });
    for (let i = 0; i < 9; i++) g.box(-6.2 + i * 1.55, 7, 1.3, 0.9, 0.9, 0.6, b);
    tw(-7.2, 1, 1.7, 9);
    tw(7.2, 1, 1.7, 9);
    tw(-4, -5, 1.6, 13);
    tw(4, -5, 1.6, 12);
    tw(0, -4, 2.2, 16);
    g.box(0, -0.2, 1.7, 4.2, 5, 0.8, b);
    g.box(0, -0.2, 2.0, 2.8, 4, 0.5, '#1f1838');
    for (const s of [-1, 1]) {
      win(g, s * 3.6, 3.2, 1.62, 0.7, 1.7, 0, { glass: '#c48cff', fr: '#33285a', em: 0.9 });
      g.box(s * 5, 1.5, 1.75, 1.0, 3.6, 0.06, t, { m: 'kumas' });
      g.box(s * 5, 2.7, 1.79, 0.5, 0.5, 0.04, '#ff5d8f', { em: 0.7 });
    }
    return g;
  });
export const brazier = (on = 0) =>
  memo('braz' + on, () => {
    const g = G();
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * 6.283;
      g.rod([S(a) * 0.45, -0.1, C(a) * 0.45], [S(a) * 0.12, 0.75, C(a) * 0.12], 0.05, 0.05, 5, '#4a4048');
    }
    g.lathe(
      [
        [0.1, 0.62],
        [0.42, 0.85],
        [0.48, 1.0],
        [0.38, 0.95],
      ],
      12,
      '#6b5a58',
      { gl: 0.4 },
    );
    if (on) {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 6.28;
        g.lathe(
          [
            [0.16, 0.92, '#ff7a2a'],
            [0.13, 1.12, '#ffb13a'],
            [0.001, 1.45 + (i % 2) * 0.22, '#ffe88a'],
          ],
          6,
          '#ff9a3a',
          { x: S(a) * 0.14, z: C(a) * 0.14, em: 1, sway: 0.25 },
        );
      }
    } else g.blob(0, 0.92, 0, [0.36, 0.1, 0.36], '#5a4a4a', { seg: 9, am: 0.3 });
    return g;
  });
export const balloon = (c = ['#ff6b5e', '#fff4dc', '#58c4d6', '#ffd15c']) =>
  memo('balloon' + c, () => {
    const g = Object.assign(G(), { mal: 'kumas' }),
      N = 16;
    g.lathe(
      [
        [0.55, 0],
        [1.3, 1.1],
        [2.2, 2.6],
        [2.55, 4.0],
        [2.3, 5.3],
        [1.4, 6.3],
        [0.001, 6.6],
      ],
      N,
      '#fff',
      { flat: 1, cf: (j, k) => (j === 3 ? (k % 2 ? c[3] : c[1]) : c[Math.floor(k / 2) % c.length]) },
    );
    g.box(0, -1.7, 0, 0.9, 0.75, 0.9, '#a8764a', { bottom: 1, top: '#5a3a2a' });
    for (const x of [-0.4, 0.4]) for (const z of [-0.4, 0.4]) g.rod([x, -1, z], [x * 1.1, 0.05, z * 1.1], 0.025, 0.025, 4, '#6b4a3a');
    g.lathe(
      [
        [0.15, -0.55, '#ff7a2a'],
        [0.1, -0.2, '#ffc04a'],
        [0.001, 0.3, '#fff0a8'],
      ],
      7,
      '#ffb04a',
      { em: 1 },
    );
    return g;
  });
export const arch = (c = '#d9cbb4', c2 = '#e2574c') =>
  memo('arch' + c, () => {
    const g = G();
    for (const s of [-1, 1]) {
      g.box(s * 2, -0.4, 0, 0.9, 3.4, 0.9, c);
      g.box(s * 2, 3, 0, 1.1, 0.25, 1.1, '#b3a493');
    }
    for (let i = 0; i <= 14; i++) {
      const a = -PI / 2 + (i / 14) * PI;
      g.box(S(a) * 1.85, 3 + C(a) * 1.3 - 0.1, 0, 0.46, 0.42, 0.8, i % 2 ? c2 : c, { bottom: 1 });
    }
    g.box(0, 4.45, 0, 5.2, 0.3, 1.0, c);
    tiled(g, 0, 4.8, 0, 5.8, 1.7, 0.6, '#d8694a');
    return g;
  });
export const stump = () =>
  memo('stump', () => {
    const g = G();
    g.lathe(
      [
        [0.55, -0.2],
        [0.4, 0.1],
        [0.36, 0.45],
      ],
      10,
      '#8a5f42',
      { wob: q => 1 + 0.08 * S(q * 5) },
    );
    g.cyl(0, 0.44, 0, 0.36, 0.34, 0.02, 10, '#d9b48a');
    return g;
  });
export const mushroom = (c = '#e2574c') =>
  memo('mush' + c, () => {
    const g = G();
    for (const [x, z, s] of [
      [0, 0, 1],
      [0.3, 0.12, 0.65],
      [-0.2, 0.24, 0.5],
    ]) {
      g.lathe(
        [
          [0.09 * s, -0.05],
          [0.07 * s, 0.3 * s],
        ],
        7,
        '#fff4e0',
        { x, z },
      );
      g.blob(x, 0.32 * s, z, [0.24 * s, 0.17 * s, 0.24 * s], c, {
        seg: 10,
        am: 0,
        cut: -0.25,
        cf: (a, b, d) => (Math.abs(S(a * 9) * C(d * 9)) > 0.72 && b > 0 ? col('#fff4e0') : mixc(c, '#ffffff', Math.max(0, b) * 0.15)),
      });
    }
    return g;
  });
export const gravel = () =>
  memo('gravel', () => {
    const g = G(),
      r = rng(8);
    for (let i = 0; i < 5; i++)
      g.blob((r() - 0.5) * 1.2, 0.03, (r() - 0.5) * 1.2, [0.08 + r() * 0.1, 0.06, 0.08 + r() * 0.08], '#b5a99c', { seg: 6, rows: 4, am: 0.2, seed: i });
    return g;
  });
export const basket = () =>
  memo('basket', () => {
    const g = G();
    g.lathe(
      [
        [0.24, 0],
        [0.34, 0.32],
        [0.3, 0.32],
        [0.22, 0.08],
      ],
      10,
      '#c98f55',
      { flat: 1, cf: (j, k) => ((j + k) % 2 ? '#c98f55' : '#a87442') },
    );
    const r = rng(2);
    for (let i = 0; i < 8; i++) g.blob((r() - 0.5) * 0.36, 0.34 + r() * 0.05, (r() - 0.5) * 0.36, 0.09, i % 2 ? '#d9a05a' : '#e8443a', { seg: 6, rows: 4 });
    return g;
  });
export const rug = (c = '#c8392f') =>
  memo('rug' + c, () => {
    const g = Object.assign(G(), { mal: 'hali' }),
      q = [c, '#27406f', '#fbe9c6', '#eeb23f', '#2f8f86'].map(col),
      W = 21,
      H = 31,
      s = 1.35 / W,
      X = (W * s) / 2,
      Z = (H * s) / 2;
    g.box(0, 0, 0, W * s, 0.03, H * s, q[1], { ao: 1 });
    // iç içe basamaklı baklavalar, dişli kenar suyu
    for (let i = 0; i < W; i++) {
      let j0 = 0,
        k0 = -1;
      for (let j = 0; j <= H; j++) {
        const u = Math.abs(i - (W - 1) / 2),
          y = (j + 0.5) % 10.34,
          v = Math.abs(y - 5.17),
          ke = Math.min(i, W - 1 - i, j, H - 1 - j),
          d = u + Math.floor(v / 1.02),
          k = j === H ? -2 : ke === 0 ? 1 : ke === 1 ? 2 : ke === 2 ? ((i + j) % 2 ? 3 : 1) : ke === 3 ? 2 : d < 1.5 ? 1 : d < 2.6 ? 2 : d < 4.2 ? 3 : d < 5.2 ? 2 : d < 6.4 ? 4 : (i * 3 + j * 5) % 17 === 0 ? 3 : 0;
        if (k === k0) continue;
        if (k0 >= 0)
          g.face(
            [
              [-X + i * s, 0.033, -Z + j * s],
              [-X + (i + 1) * s, 0.033, -Z + j * s],
              [-X + (i + 1) * s, 0.033, -Z + j0 * s],
              [-X + i * s, 0.033, -Z + j0 * s],
            ],
            q[k0],
          );
        j0 = j;
        k0 = k;
      }
    }
    // saçaklar
    for (const e of [-1, 1]) for (let i = 0; i < 14; i++) g.box(-X + ((i + 0.5) * 2 * X) / 14, 0.005, e * (Z + 0.04), 0.022, 0.012, 0.09, q[2], { m: 'duz' });
    return g;
  });
export const iceSpike = (v = 0) => crystal('#c9f4ff', '#7fc8ee', v + 40, 0.3);
export const pier = (L = 6) =>
  memo('pier' + L, () => {
    const g = G(),
      r = rng(3);
    for (let i = 0; i < L / 0.36; i++) g.box((r() - 0.5) * 0.08, 0.32, i * 0.36, 1.9, 0.1, 0.33, ['#b38a62', '#a27a55', '#c29a70'][i % 3], { bottom: 1 });
    for (let i = 0; i <= L / 2; i++) for (const s of [-1, 1]) g.rod([s * 0.9, -2, i * 2], [s * 0.9, 0.75, i * 2], 0.09, 0.08, 6, '#7a5a42');
    return g;
  });

export const nazar = () =>
  memo('nazar', () => {
    const g = G();
    for (const [r, z, c, e] of [
      [0.34, 0, '#2458d0', 0.25],
      [0.25, 0.05, '#ffffff', 0.35],
      [0.17, 0.085, '#6fd0ff', 0.5],
      [0.085, 0.115, '#141c40', 0],
    ])
      for (const s of [1, -1]) g.blob(0, 0, z * s, [r, r, 0.07], c, { em: e, seg: 16, am: 0 });
    g.lathe(
      [
        [0.05, 0.3, '#f0c04a'],
        [0.09, 0.36, '#f0c04a'],
        [0.05, 0.42, '#f0c04a'],
      ],
      8,
      '#f0c04a',
      { em: 0.2 },
    );
    return g;
  });
