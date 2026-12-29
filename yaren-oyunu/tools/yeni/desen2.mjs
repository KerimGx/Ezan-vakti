// Bütün türlerin yüzey desenleri (desen.mjs'nin üstüne). Girdi: { p (ölçeğe bölünmüş yer), n, c renk, em, y tüy yönü, uv, m } → [renk, yükseklik (m), ışıma, tüy çarpanı]
import { v, hex } from '../sdf.mjs';
import { DESEN as D1, gur, fbm, hucre, tel } from './desen.mjs';
const cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
  ss = (a, b, x) => {
    const t = cl((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  },
  fr = x => x - Math.floor(x),
  kat = (c, k) => [c[0] * k, c[1] * k, c[2] * k],
  kar = v.lerp,
  S = Math.sin,
  BEYAZ = [1, 1, 1];
const H = (x, y, z) => {
  let h = (x * 374761393 + y * 668265263 + z * 1440662683) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
/** renkte iri ölçekli canlı dalgalanma: açık-koyu ve sıcak-soğuk */
export function canli(c, p, k = 1) {
  const a = fbm(p[0] * 5.5 + 3, p[1] * 5.5, p[2] * 5.5, 2) - 0.5,
    b = gur(p[0] * 9, p[1] * 9 + 7, p[2] * 9) - 0.5,
    t = 1 + a * 0.2 * k;
  return [c[0] * t * (1 + b * 0.05 * k), c[1] * t, c[2] * t * (1 - b * 0.07 * k)];
}
/** üst üste binen pullar/tüyler: y yönünde dizilir. → [dipten uca, yandan yana, no, kenara uzaklık] */
export function dizi(p, n, y, f, uz = 1.1, en = 0.62) {
  const q = v.mul(p, f),
    I = Math.floor(q[0]),
    J = Math.floor(q[1]),
    K = Math.floor(q[2]),
    X = v.cross(n, y);
  let en1 = -9,
    r = null;
  for (let k = -1; k < 2; k++)
    for (let j = -1; j < 2; j++)
      for (let i = -1; i < 2; i++) {
        const a = I + i,
          b = J + j,
          c = K + k,
          d = [q[0] - a - 0.22 - 0.56 * H(a, b, c), q[1] - b - 0.22 - 0.56 * H(b, c, a + 9), q[2] - c - 0.22 - 0.56 * H(c, a + 5, b)],
          h = v.dot(d, n);
        if (h > 0.75 || h < -0.75) continue;
        const u = v.dot(d, y),
          w = v.dot(d, X),
          e = ((u - 0.12) / uz) ** 2 + (w / en) ** 2;
        if (e < 1 && u > en1) {
          en1 = u;
          r = [(u + uz - 0.12) / (2 * uz), w / en, H(a + 3, b, c), 1 - e];
        }
      }
  return r || [0.2, 0, 0.5, 0.5];
}
const cizgi = (x, w) => ss(w, 0, Math.abs(fr(x) - 0.5) * 2); // ortada 1
export const DESEN = {
  ...D1,
  duz: o => [canli(o.c, o.p, 0.6), 0, o.em],
  tuy: o => {
    if (o.uv) {
      const [u, t] = o.uv,
        k = (u - 0.5) / (1.05 - t * 0.7),
        a = gur(k * 17, t * 1.6, 3) * 0.6 + gur(k * 44, t * 2.6, 9) * 0.4,
        g = fbm(o.p[0] * 14, o.p[1] * 14, o.p[2] * 14);
      return [kat(canli(o.c, o.p), 0.62 + a * 0.52 + t * 0.14 + (g - 0.5) * 0.12), a * 0.005, o.em];
    }
    const { p, y } = o,
      a = tel(p, y, 120, 0.06),
      b = tel(p, y, 300, 0.03),
      t = fbm(p[0] * 11, p[1] * 11, p[2] * 11),
      q = a * 0.6 + b * 0.4;
    return [kat(canli(o.c, p), 0.82 + q * 0.28 + (t - 0.5) * 0.16), q * 0.0042, o.em];
  },
  kisa: o => {
    const { p, y } = o,
      a = tel(p, y, 230, 0.026),
      t = fbm(p[0] * 9, p[1] * 9, p[2] * 9);
    return [kat(canli(o.c, p), 0.9 + a * 0.16 + (t - 0.5) * 0.14), a * 0.0018, o.em];
  },
  // yün: topak merkezleri modelden; yoksa hücrelerden bukle
  yun: o => {
    const { p, y } = o,
      [d, e, id] = hucre(p[0] * 15, p[1] * 15, p[2] * 15),
      sp = fr(d * 3.1 + (fbm(p[0] * 24, p[1] * 24, p[2] * 24, 2) - 0.5) * 0.5 + id),
      s = Math.pow(S(sp * Math.PI), 0.7),
      tl = tel(p, y, 260, 0.02),
      oy = ss(0.02, 0.2, e);
    return [kat(canli(o.c, p), 0.66 + s * 0.24 + tl * 0.14 + oy * 0.08), s * 0.0065 * oy + tl * 0.0014, o.em, 0.35 + 0.65 * s];
  },
  // kuş tüyü: sıra sıra, ortası saplı, kenarı açık
  kus: o => {
    const { p, n, y } = o,
      [u, w, id, e] = dizi(p, n, y, 15, 1.0, 0.56),
      sap = ss(0.1, 0.0, Math.abs(w)) * ss(1, 0.6, u),
      kil = cizgi(u * 7 - Math.abs(w) * 2.2 + id, 1),
      uc = ss(0.3, 0.02, e);
    let c = kat(canli(o.c, p), 0.74 + u * 0.32 + (id - 0.5) * 0.14 + (kil - 0.5) * 0.1);
    c = kar(c, BEYAZ, uc * 0.2 + sap * 0.14);
    return [c, (u * 0.0036 + ss(0, 0.22, e) * 0.0016 + kil * 0.0006) * 0.9, o.em];
  },
  // balık pulu: parlak yarım aylar
  balikpul: o => {
    const { p, n } = o,
      y = v.norm(v.sub([0, -0.12, -1], v.mul(n, v.dot(n, [0, -0.12, -1])))),
      [u, w, id, e] = dizi(p, n, y, 24, 0.78, 0.66),
      yan = ss(0.97, 0.5, Math.abs(n[1])) * ss(0.93, 0.6, Math.abs(n[2])),
      uc = ss(0.4, 0.02, e),
      g = fbm(p[0] * 40, p[1] * 40, p[2] * 40);
    let c = kat(canli(o.c, p), 0.96 + ((u - 0.6) * 0.3 + (id - 0.5) * 0.16) * yan + (g - 0.5) * 0.06);
    c = kar(c, BEYAZ, uc * 0.34 * yan);
    void w;
    return [c, ss(0, 0.3, e) * 0.003 * yan + g * 0.0004, o.em];
  },
  deri: o => {
    const { p, n } = o,
      [d, , id] = hucre(p[0] * 17, p[1] * 17, p[2] * 17),
      a = fbm(p[0] * 34, p[1] * 34, p[2] * 34),
      b = fbm(p[0] * 120, p[1] * 120, p[2] * 120, 2),
      ust = ss(-0.2, 0.7, n[1]),
      l = ss(0.42, 0.16, d) * (id > 0.45 ? 1 : 0.3) * ust;
    return [kat(kar(canli(o.c, p, 1.3), kat(o.c, 0.68), l * 0.38), 0.95 + (a - 0.5) * 0.16), b * 0.0011 + l * 0.0009, o.em];
  },
  surungen: o => {
    const { p, n } = o,
      f = 26,
      [d, e, id] = hucre(p[0] * f, p[1] * f, p[2] * f),
      ust = 0.45 + 0.55 * ss(-0.5, 0.4, n[1]),
      i = ss(0.03, 0.2, e),
      b = hucre(p[0] * 74, p[1] * 74, p[2] * 74)[1];
    return [kat(kar(kat(o.c, 0.62), canli(o.c, p), 0.4 + 0.6 * i), 0.93 + (id - 0.5) * 0.24 * ust + (1 - d) * 0.08), i * 0.0038 * ust + ss(0, 0.3, b) * 0.0006, o.em];
  },
  kitin: o => {
    const { p, n } = o,
      [d] = hucre(p[0] * 62, p[1] * 62, p[2] * 62),
      a = fbm(p[0] * 14, p[1] * 14, p[2] * 14),
      k = ss(0.36, 0.1, d);
    return [kar(kat(canli(o.c, p, 1.2), 0.9 + a * 0.2 - k * 0.16), BEYAZ, ss(0.5, 1, n[1]) * 0.05), -k * 0.0014, o.em];
  },
  kabuklu: o => {
    const { p, n } = o,
      [d, , id] = hucre(p[0] * 34, p[1] * 34, p[2] * 34),
      a = fbm(p[0] * 20, p[1] * 20, p[2] * 20),
      ust = ss(-0.3, 0.6, n[1]),
      k = ss(0.4, 0.12, d) * ust * (0.3 + id * 0.7);
    return [kar(kat(canli(o.c, p, 1.4), 0.88 + a * 0.24), [1, 0.93, 0.8], k * 0.42), k * 0.0042 + a * 0.0012, o.em];
  },
  jole: o => {
    const { p, n } = o,
      a = fbm(p[0] * 8, p[1] * 8, p[2] * 8),
      [d, , id] = hucre(p[0] * 21, p[1] * 21, p[2] * 21),
      b = id > 0.55 ? ss(0.34, 0.26, d) * ss(0.12, 0.2, d) : 0;
    return [kar(kar(kat(o.c, 0.86), BEYAZ, a * 0.24), BEYAZ, b * 0.4 + ss(0.2, 1, n[1]) * 0.12), a * 0.001, o.em + 0.1 + a * 0.08];
  },
  bitki: o => {
    const { p } = o,
      a = fbm(p[0] * 52, p[1] * 9, p[2] * 52),
      b = fbm(p[0] * 16, p[1] * 16, p[2] * 16),
      l = ss(0.55, 0.8, a);
    return [kar(kat(canli(o.c, p, 1.3), 0.84 + b * 0.3), [0.92, 0.98, 0.7], l * 0.2), a * 0.0024, o.em];
  },
  meyve: o => {
    const { p, n } = o,
      a = Math.hypot(p[0], p[2]) + 1e-4,
      s = fbm((p[0] / a) * 5, p[1] * 3, (p[2] / a) * 5),
      [d, , id] = hucre(p[0] * 44, p[1] * 44, p[2] * 44),
      g = id > 0.35 ? ss(0.26, 0.1, d) : 0,
      f = fbm(p[0] * 12, p[1] * 12, p[2] * 12);
    void n;
    return [kar(kat(canli(o.c, p, 1.3), 0.82 + s * 0.2 + f * 0.2), [1, 0.95, 0.8], g * 0.3), -g * 0.0008 + s * 0.0014, o.em];
  },
  mantar: o => {
    const { p, n } = o,
      a = (Math.atan2(p[0], p[2]) / Math.PI) * 60,
      alt = o.part === 'sapka' ? ss(-0.25, -0.7, n[1]) : 0,
      l = Math.abs(fr(a) - 0.5) * 2,
      g = fbm(p[0] * 26, p[1] * 26, p[2] * 26);
    return [kat(canli(o.c, p), (0.86 + g * 0.26) * (1 - alt * l * 0.28)), g * 0.0018 + alt * l * 0.004, o.em];
  },
  hamur: o => {
    const { p, n } = o,
      a = fbm(p[0] * 22, p[1] * 22, p[2] * 22, 4),
      [d, , id] = hucre(p[0] * 36, p[1] * 36, p[2] * 36),
      k = id > 0.6 ? ss(0.32, 0.12, d) : 0,
      pis = ss(0.42, 0.78, a) * (0.4 + 0.6 * ss(-0.4, 0.6, n[1]));
    return [kar(canli(o.c, p, 1.4), [0.52, 0.26, 0.1], pis * 0.36 + k * 0.16), a * 0.0034 - k * 0.0026, o.em];
  },
  seker: o => {
    const { p } = o,
      [d, , id] = hucre(p[0] * 150, p[1] * 150, p[2] * 150),
      a = fbm(p[0] * 13, p[1] * 13, p[2] * 13),
      k = ss(0.5, 0.2, d) * (0.4 + 0.6 * id) * ss(0.25, 0.6, a);
    return [kar(canli(o.c, p), BEYAZ, k * 0.75 + 0.05), k * 0.0024, o.em];
  },
  odun: o => {
    const { p } = o,
      e = fbm(p[0] * 7, p[1] * 1.6, p[2] * 7, 2),
      h = fr(e * 9 + p[1] * 0.4),
      l = ss(0.0, 0.18, h) * ss(1, 0.5, h),
      t = fbm(p[0] * 110, p[1] * 9, p[2] * 110, 2),
      [d] = hucre(p[0] * 5.2, p[1] * 3.4, p[2] * 5.2),
      b = ss(0.16, 0.05, d);
    return [kar(kat(canli(o.c, p, 1.2), 0.66 + l * 0.24 + t * 0.26), kat(o.c, 0.4), b * 0.7), l * 0.0014 + t * 0.0026 - b * 0.002, o.em];
  },
  maden: o => {
    const { p } = o,
      [d, , id] = hucre(p[0] * 19, p[1] * 19, p[2] * 19),
      a = fbm(p[0] * 10, p[1] * 60, p[2] * 10),
      k = fbm(p[0] * 8, p[1] * 8, p[2] * 8);
    return [kat(canli(o.c, p, 1.1), 0.84 + (1 - d) * 0.16 + (id - 0.5) * 0.1 + (a - 0.5) * 0.12 - ss(0.55, 0.8, k) * 0.12), d * 0.0032 + a * 0.0006, o.em];
  },
  porselen: o => {
    const { p } = o,
      [, e] = hucre(p[0] * 20 + fbm(p[0] * 20, p[1] * 20, p[2] * 20, 2), p[1] * 20, p[2] * 20),
      k = ss(0.05, 0.0, e),
      a = fbm(p[0] * 7, p[1] * 7, p[2] * 7);
    return [kar(kat(canli(o.c, p, 0.8), 0.95 + (a - 0.5) * 0.14), kat(o.c, 0.55), k * 0.32), -k * 0.0008, o.em];
  },
  comlek: o => {
    const { p } = o,
      l = S(p[1] * 260 + fbm(p[0] * 6, p[1] * 20, p[2] * 6) * 8) * 0.5 + 0.5,
      a = fbm(p[0] * 60, p[1] * 60, p[2] * 60),
      b = fbm(p[0] * 9, p[1] * 9, p[2] * 9);
    return [kat(canli(o.c, p, 1.5), 0.8 + l * 0.1 + a * 0.14 + b * 0.14), l * 0.0022 + a * 0.0014, o.em];
  },
  kumas: o => {
    const { p, n } = o,
      A = [Math.abs(n[0]), Math.abs(n[1]), Math.abs(n[2])],
      [x, z] = A[1] > A[0] && A[1] > A[2] ? [p[0], p[2]] : A[0] > A[2] ? [p[2], p[1]] : [p[0], p[1]],
      f = 88,
      i = Math.floor(x * f) + Math.floor(z * f),
      a = S(fr(x * f) * Math.PI),
      b = S(fr(z * f) * Math.PI),
      h = i & 1 ? a * 0.6 + b * 0.4 : b * 0.6 + a * 0.2,
      g = fbm(p[0] * 15, p[1] * 15, p[2] * 15);
    return [kat(canli(o.c, p), 0.84 + h * 0.14 + (g - 0.5) * 0.18), h * 0.0016 + g * 0.0018, o.em];
  },
  mum: o => {
    const { p } = o,
      a = fbm(p[0] * 16, p[1] * 5, p[2] * 16);
    return [kar(kat(canli(o.c, p), 0.92 + a * 0.14), [1, 0.86, 0.58], ss(0.4, 0.75, a) * 0.2), a * 0.003, o.em + 0.05];
  },
  kaya: o => {
    const { p, n } = o,
      a = fbm(p[0] * 17, p[1] * 17, p[2] * 17, 4),
      [, e, id] = hucre(p[0] * 6.5 + a * 0.9, p[1] * 6.5 + a * 0.6, p[2] * 6.5),
      c0 = ss(0.05, 0.0, e) * ss(0.35, 0.6, fbm(p[0] * 4 + 9, p[1] * 4, p[2] * 4)),
      b = fbm(p[0] * 90, p[1] * 90, p[2] * 90, 2),
      ben = ss(0.66, 0.74, b);
    return [kar(kat(canli(o.c, p, 1.6), (0.72 + a * 0.5) * (1 + (id - 0.5) * 0.16) * (1 + n[1] * 0.05)), kat(o.c, 0.42), c0 * 0.62 + ben * 0.2), a * 0.0052 + b * 0.0016 - c0 * 0.0055, o.em * (1 - c0 * 0.3)];
  },
  // traverten ve tortul taş: yatay katmanlar, küçük gözenekler
  traverten: o => {
    const { p, n } = o,
      e = fbm(p[0] * 6, p[1] * 9, p[2] * 6),
      l = fbm(p[0] * 3, p[1] * 58 + e * 6, p[2] * 3, 3),
      [d, , id] = hucre(p[0] * 26, p[1] * 60, p[2] * 26),
      g = id > 0.62 ? ss(0.3, 0.12, d) * ss(0.9, 0.5, Math.abs(n[1])) : 0;
    return [kar(kat(canli(o.c, p, 0.9), 0.84 + l * 0.26), [0.8, 0.62, 0.42], ss(0.55, 0.85, l) * 0.26 + g * 0.45), l * 0.0042 - g * 0.004, o.em];
  },
  siva: o => {
    const { p } = o,
      a = fbm(p[0] * 26, p[1] * 26, p[2] * 26, 4),
      b = fbm(p[0] * 6, p[1] * 3, p[2] * 6);
    return [kat(canli(o.c, p, 0.8), 0.88 + a * 0.12 + b * 0.1), a * 0.0026, o.em];
  },
  kiremit: o => {
    const { p, n } = o,
      [u, , id, e] = dizi(p, n, v.norm(v.sub([0, -1, 0], v.mul(n, -n[1]))), 13, 0.9, 0.6);
    return [kat(canli(o.c, p, 1.3), 0.78 + u * 0.22 + (id - 0.5) * 0.24), ss(0, 0.3, e) * 0.005, o.em];
  },
  kristal: o => {
    const { p, n } = o,
      N = [Math.round(n[0] * 2.4), Math.round(n[1] * 1.6), Math.round(n[2] * 2.4)],
      yuz = H(N[0] + 7, N[1], N[2] + 3),
      a = fbm(p[0] * 9 + yuz * 5, p[1] * 5, p[2] * 9),
      d = ss(0.05, 0, Math.abs(fbm(p[0] * 13, p[1] * 5, p[2] * 13 + 4) - 0.5));
    return [kar(kat(o.c, 0.68 + yuz * 0.5 + a * 0.16), BEYAZ, d * 0.55 + ss(0.72, 1, yuz) * 0.3), yuz * 0.002, o.em + d * 0.14];
  },
  kar: o => {
    const { p } = o,
      a = fbm(p[0] * 18, p[1] * 18, p[2] * 18),
      [d, , id] = hucre(p[0] * 120, p[1] * 120, p[2] * 120),
      k = id > 0.82 ? ss(0.35, 0.1, d) : 0;
    return [kar(kat(canli(o.c, p, 0.7), 0.88 + a * 0.18), BEYAZ, k * 0.9), a * 0.0036 + (1 - d) * 0.0008, o.em + k * 0.25];
  },
  kum: o => {
    const { p } = o,
      a = fbm(p[0] * 10, p[1] * 10, p[2] * 10),
      l = S(p[1] * 105 + a * 9) * 0.5 + 0.5,
      b = fbm(p[0] * 190, p[1] * 190, p[2] * 190, 2);
    return [kat(canli(o.c, p, 1.2), 0.78 + l * 0.12 + b * 0.28), l * 0.0034 + b * 0.0016, o.em];
  },
  bulut: o => {
    const { p } = o,
      a = fbm(p[0] * 9, p[1] * 9, p[2] * 9, 4);
    return [kar(kat(o.c, 0.84 + a * 0.24), BEYAZ, ss(0.45, 0.75, a) * 0.3), a * 0.006, o.em, 0.35 + ss(0.3, 0.62, a) * 0.65];
  },
  isik: o => {
    const { p } = o,
      a = fbm(p[0] * 14, p[1] * 14, p[2] * 14);
    return [kar(o.c, BEYAZ, ss(0.45, 0.85, a) * 0.55), a * 0.0016, Math.max(o.em, 0.35)];
  },
  kabukt: o => D1.kabuk(o),
  // boynuz/gaga/diş: boydan ince çizgi, halka halka büyüme izi
  boynuz: o => {
    const { p } = o,
      a = fbm(p[0] * 70, p[1] * 18, p[2] * 70),
      l = S(v.len(p) * 170 + a * 3) * 0.5 + 0.5;
    return [kat(canli(o.c, p, 0.9), 0.8 + a * 0.26 + l * 0.1), a * 0.0014 + l * 0.0012, o.em];
  },
  diken: o => {
    const { p } = o,
      a = tel(p, [0, 0.7, -0.7], 90, 0.05);
    return [kat(o.c, 0.7 + a * 0.5), a * 0.002, o.em];
  },
  // kuş ayağı: enine levhalar
  ayakderi: o => {
    const { p } = o,
      l = ss(0.0, 0.22, fr(p[1] * 52 + fbm(p[0] * 30, 0, p[2] * 30) * 0.4 + (p[1] < 0.03 ? p[2] * 50 : 0))),
      a = fbm(p[0] * 60, p[1] * 60, p[2] * 60);
    return [kat(canli(o.c, p), (0.74 + l * 0.2 + a * 0.12)), l * 0.002, o.em];
  },
  kagit: o => {
    const { p } = o,
      a = fbm(p[0] * 80, p[1] * 80, p[2] * 80),
      b = fbm(p[0] * 7, p[1] * 7, p[2] * 7);
    return [kar(kat(o.c, 0.92 + a * 0.1), [0.86, 0.7, 0.46], ss(0.5, 0.8, b) * 0.22), a * 0.0008, o.em];
  },
  halat: o => {
    const { p } = o,
      l = Math.abs(fr((p[0] + p[2]) * 50 + p[1] * 46) - 0.5) * 2;
    return [kat(o.c, 0.72 + l * 0.34), l * 0.002, o.em];
  },
  // ---- yapraklar (uv: en, boy)
  kanat: o => {
    if (!o.uv) return DESEN.kus(o);
    const [u, t] = o.uv,
      x = Math.abs(u - 0.5) * 2,
      sap = ss(0.09, 0.02, x) * ss(1.02, 0.7, t),
      k = cizgi(t * 24 - x * 5, 1),
      g = fbm(o.p[0] * 30, o.p[1] * 30, o.p[2] * 30),
      yar = ss(0.93, 1, gur(t * 13, x * 2, u < 0.5 ? 1 : 9) + x * 0.25);
    let c = kat(canli(o.c, o.p), 0.86 + k * 0.1 + (g - 0.5) * 0.16 - x * 0.05);
    c = kar(kar(c, [1, 0.98, 0.9], sap * 0.5), kat(o.c, 0.55), yar * 0.6);
    return [c, sap * 0.004 + k * 0.0012 - yar * 0.002, o.em];
  },
  kelebek: o => {
    const g = fbm(o.p[0] * 60, o.p[1] * 60, o.p[2] * 60),
      [d, , id] = hucre(o.p[0] * 90, o.p[1] * 90, o.p[2] * 90),
      a = o.uv ? cizgi(o.uv[0] * 26, 0.16) * ss(0.1, 0.4, o.uv[1]) : 0;
    return [kar(kat(canli(o.c, o.p), 0.86 + g * 0.18 + (id - 0.5) * 0.12 - d * 0.04), kat(o.c, 0.4), a * 0.45), g * 0.001 + a * 0.002, o.em];
  },
  zar: o => {
    if (!o.uv) return DESEN.deri(o);
    const [u, t] = o.uv,
      [, e] = hucre(u * 5, t * 8, 0.5),
      k = ss(0.09, 0.0, e),
      or = ss(0.06, 0, Math.abs(u - 0.5)) * 0.8,
      g = fbm(o.p[0] * 20, o.p[1] * 20, o.p[2] * 20);
    return [kar(kat(canli(o.c, o.p), 0.92 + g * 0.16), kat(o.c, 0.5), Math.max(k * 0.55, or * 0.6)), Math.max(k, or) * 0.003, o.em];
  },
  cicek: o => {
    if (!o.uv) return DESEN.bitki(o);
    const [u, t] = o.uv,
      k = (u - 0.5) / (0.3 + t * 0.9),
      a = cizgi(k * 9, 1),
      g = fbm(o.p[0] * 22, o.p[1] * 22, o.p[2] * 22);
    return [kar(kat(canli(o.c, o.p, 1.2), 0.84 + t * 0.14 + (g - 0.5) * 0.18 + (a - 0.5) * 0.1), kat(o.c, 0.55), ss(0.3, 0, t) * 0.4), a * 0.0016, o.em];
  },
};
{
  const K = DESEN.kisa;
  DESEN.kisa = o => (o.uv ? DESEN.tuy(o) : K(o));
}
DESEN.yaprak = o => (o.uv ? D1.yaprak(o) : DESEN.bitki(o));
DESEN.yuzgec = o => (o.uv ? D1.yuzgec(o) : DESEN.deri(o));
Object.assign(DESEN, {
  // davul, tef: önü arkası gerilmiş deri, yanı ahşap kasnak
  davulderi: o => {
    const { p, n } = o;
    if (Math.abs(n[2]) < 0.62) return DESEN.odun(o);
    const r = Math.hypot(p[0], p[1]),
      a = fbm(p[0] * 9, p[1] * 9, p[2] * 9),
      b = fbm(p[0] * 70, p[1] * 70, p[2] * 70, 2);
    return [kat(canli(o.c, p), 0.9 + a * 0.12 + b * 0.05 - ss(0.1, 0.4, r) * 0.03), b * 0.0006, o.em];
  },
  // ---- insanlar
  ten: o => {
    const { p } = o,
      a = fbm(p[0] * 16, p[1] * 16, p[2] * 16),
      b = fbm(p[0] * 150, p[1] * 150, p[2] * 150, 2);
    return [[o.c[0] * (0.985 + a * 0.05), o.c[1] * (0.95 + a * 0.07 + b * 0.02), o.c[2] * (0.94 + a * 0.08 + b * 0.02)], b * 0.0003, o.em];
  },
  // saç: tepeden aşağı dökülen teller, ışık halkası
  sac: o => {
    const { p, n, y } = o,
      a = tel(p, y, 46, 0.1),
      b = tel(p, y, 92, 0.07),
      t = fbm(p[0] * 9, p[1] * 5, p[2] * 9),
      h = o.part === 'beard' ? 0 : ss(0.2, 0, Math.abs(n[1] - 0.58 + (a - 0.5) * 0.35)),
      q = a * 0.66 + b * 0.34,
      ac = 0.12 * (1 - (o.c[0] + o.c[1] + o.c[2]) / 3); // koyu saçta teller açık tonla okunur
    return [kar(kat(canli(o.c, p), 0.66 + q * 0.58 + (t - 0.5) * 0.18), BEYAZ, (h * 0.13 + ac * ss(0.45, 0.85, q)) * q), a * 0.0072 + b * 0.0022, 0];
  },
  kosele: o => {
    const { p } = o,
      [d, e] = hucre(p[0] * 68, p[1] * 68, p[2] * 68),
      a = fbm(p[0] * 13, p[1] * 13, p[2] * 13);
    return [kat(canli(o.c, p, 1.2), 0.82 + a * 0.24 + (1 - d) * 0.08), ss(0, 0.24, e) * 0.0012 + a * 0.0008, o.em];
  },
  kece: o => {
    const { p } = o,
      a = fbm(p[0] * 90, p[1] * 90, p[2] * 90, 3),
      b = fbm(p[0] * 12, p[1] * 12, p[2] * 12);
    return [kat(canli(o.c, p), 0.82 + a * 0.2 + b * 0.14), a * 0.0022, o.em];
  },
  orgu: o => {
    const { p } = o,
      x = Math.atan2(p[0], p[2]) * 9.55,
      w = Math.abs(fr(x) - 0.5) * 2,
      h = S(fr(p[1] * 44 + w * 0.55) * Math.PI) * (0.45 + 0.55 * S(w * Math.PI)),
      g = fbm(p[0] * 60, p[1] * 60, p[2] * 60, 2);
    return [kat(canli(o.c, p), 0.68 + h * 0.3 + g * 0.12), h * 0.0055 + g * 0.0012, o.em];
  },
  hasir: o => {
    const { p, n } = o,
      A = [Math.abs(n[0]), Math.abs(n[1]), Math.abs(n[2])],
      [x, z] = A[1] > 0.8 ? [p[0], p[2]] : [Math.atan2(p[0], p[2]) * 0.24, p[1]],
      f = 42,
      i = Math.floor(x * f) + Math.floor(z * f),
      a = S(fr(x * f) * Math.PI),
      b = S(fr(z * f) * Math.PI),
      h = i & 1 ? a : b,
      g = fbm(p[0] * 20, p[1] * 20, p[2] * 20);
    return [kat(canli(o.c, p, 1.3), 0.66 + h * 0.36 + (g - 0.5) * 0.16), h * 0.004, o.em];
  },
  // dökümlü kumaş: eteğe doğru derinleşen kıvrımlar
  etekkumas: o => {
    const { p, n } = o,
      r = DESEN.kumas(o),
      g = fbm(p[0] * 5, p[1] * 3, p[2] * 5, 2),
      etek = /^(robe|etek|onluk|pestamal)$/.test(o.part),
      f = etek ? S(Math.atan2(p[0], p[2]) * 11 + g * 5) : S((p[0] * 0.75 + p[1]) * 46 + g * 9),
      k = (etek ? 0.25 + 0.75 * ss(0.5, 0.2, p[1]) : 0.5) * ss(0.98, 0.7, Math.abs(n[1]));
    return [kat(r[0], 1 + f * 0.1 * k), r[1] + f * 0.0052 * k, r[2]];
  },
});
DESEN.su = o => { const r = D1.su(o); return r; };
DESEN.findik = D1.findik;
