// Renkli geometri takımı: her şey tek malzemede, parça parça birleştirilir
import * as THREE from 'three';
import { YUZEY, YN } from '../gfx/yuzeyler.js';
export const lin = h => {
  const c = new THREE.Color(h).convertLinearToSRGB();
  return [c.r, c.g, c.b];
};
const cc = new Map();
export const col = h => {
  if (Array.isArray(h)) return h;
  let c = cc.get(h);
  if (!c) cc.set(h, (c = lin(h)));
  return c;
};
export const mixc = (a, b, t) => {
  a = col(a);
  b = col(b);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
};
// 32 bitlik toplama 16'şar bitlik iki parçayla yapılır: sonuç her cihazda bit bit aynı kalır
const add = (a, b) => {
  const l = (a & 65535) + (b & 65535);
  return (((a >>> 16) + (b >>> 16) + (l >>> 16)) << 16) | (l & 65535);
};
export const rng = s => {
  let a = (Number.isInteger(s) && Math.abs(s) < 1e6 ? Math.imul(s, -1640531535) : (s * 2654435761) | 0) || 1;
  return () => {
    a = add(a, 0x6d2b79f5);
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = add(t, Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const h2 = (x, y) => {
  let n = add(Math.imul(x, 374761393), Math.imul(y, 668265263));
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
};
export const noise = (x, y) => {
  const i = Math.floor(x),
    j = Math.floor(y);
  let f = x - i,
    g = y - j;
  f = f * f * (3 - 2 * f);
  g = g * g * (3 - 2 * g);
  const a = h2(i, j),
    b = h2(i + 1, j),
    c = h2(i, j + 1),
    d = h2(i + 1, j + 1);
  return a + (b - a) * f + (c - a + (a - b - c + d) * f) * g;
};
export const fbm = (x, y, o = 4) => {
  let s = 0,
    a = 0.5,
    t = 0;
  for (let i = 0; i < o; i++) {
    s += a * noise(x, y);
    t += a;
    a *= 0.5;
    x = x * 2.03 + 17.1;
    y = y * 2.03 + 9.7;
  }
  return s / t;
};
export const ss = (a, b, x) => {
  let t = (x - a) / (b - a);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return t * t * (3 - 2 * t);
};
export const lerp = (a, b, t) => a + (b - a) * t;
/** rengin tonu (0–360), doygunluğu, parlaklığı */
const hsv = c => {
  const M = Math.max(c[0], c[1], c[2]),
    m = Math.min(c[0], c[1], c[2]),
    d = M - m;
  let h = 0;
  if (d > 1e-5) h = M === c[0] ? ((c[1] - c[2]) / d + 6) % 6 : M === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4;
  return [h * 60, M ? d / M : 0, M];
};
const yesil = (h, s, v) => h > 62 && h < 175 && s > 0.17 && v > 0.16;
/** yüzeyi söylenmemiş parça: rengi, biçimi ve boyu neye benziyorsa. b: en uzun kenar, e: en kısa kenar (m) */
const tani = (tur, c, gl, b, e, em) => {
  const [h, s, v] = hsv(c);
  if (em > 0.2) return em > 0.5 && b > 0.28 && (tur === 'box' || tur === 'face') && h > 30 && h < 54 && s > 0.24 && s < 0.72 && v > 0.9 ? 'cam' : 'duz';
  if (gl > 0.55) return s > 0.3 && h > 18 && h < 56 ? 'metal' : 'duz';
  if (tur === 'blob') {
    if (yesil(h, s, v)) return 'yaprak';
    if (h > 34 && h < 54 && s > 0.45 && v > 0.6 && b > 0.7) return 'saman';
    return v > 0.3 && v < 0.88 && b > 0.16 && (s < 0.3 ? !(h > 235 && h < 335 && s > 0.13) : s < 0.48 && b > 0.6 && h > 8 && h < 48) ? 'kaya' : 'duz';
  }
  if (yesil(h, s, v)) return tur === 'box' && b > 0.3 && s < 0.62 ? 'ahsap' : 'duz';
  if (s < 0.15) return v > 0.84 ? (b > 1.3 && tur !== 'rod' ? 'siva' : 'duz') : v > 0.42 ? (b > 0.9 && tur !== 'rod' ? 'tas' : b > 0.25 ? 'kaya' : 'duz') : 'duz';
  if (h > 36 && h < 54 && s > 0.45 && v > 0.62 && tur === 'lathe' && b > 0.45) return 'saman';
  if (tur === 'lathe' && h < 26 && s > 0.48 && v > 0.58 && b < 1.7) return 'duz'; // toprak kap
  if (h > 200 && h < 300 && v < 0.62 && b > 1.6 && tur !== 'rod' && tur !== 'face') return 'tas'; // karanlık diyarın taşı
  if (h > 8 && h < 48) {
    if (s < 0.38 && v > 0.78) return b > 1.3 && tur !== 'rod' ? 'siva' : 'duz';
    if (s < 0.33 && v > 0.45) return b > 0.7 && tur !== 'rod' ? 'tas' : b > 0.25 ? 'kaya' : 'duz';
    if (v < 0.9 && s > 0.3) return tur === 'box' && e > 0.5 && b > 0.9 ? 'tahta' : 'ahsap';
  }
  return tur === 'box' ? (b > 0.35 ? 'ahsap' : 'duz') : tur === 'face' && b > 0.6 ? 'kumas' : 'duz';
};
let sayac = 0;
/** rengi belli parçaların yüzeyi: {yüzey: [renkler]} */
export const renkYuzey = o => new Map(Object.entries(o).flatMap(([y, L]) => L.filter(Boolean).map(c => [col(c), y])));
/** kaplama yeri 1/512 karelik adımlarla (±64 kare) */
export const kuvYaz = (u, o, k) => {
  for (let i = 0; i < u.length; i++) {
    const q = Math.round(u[i] * 512);
    o[k + i] = q > 32767 ? 32767 : q < -32768 ? -32768 : q;
  }
  return o;
};
/** parçadan parçaya değişen 0–255 sayı (küçük renk farkı) */
const zarla = () => (sayac = (sayac * 137 + 61) & 255);
export class Geo {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.a = [];
    this.i = [];
    this.u = []; // kaplama yeri (doku karesi)
    this.k = []; // doku katmanı, kart köşesi, küçük renk farkı / dönüş, kart boyu
    this.j = []; // yaprak kartlarının üçgenleri
    this.mal = null; // bundan sonraki parçaların yüzeyi
    this.bl = []; // yapraklanacak öbekler
    this.kat = [0, 0, 0, 0]; // eklenmekte olan parçanın kimliği
  }
  get nv() {
    return this.p.length / 3;
  }
  vert(x, y, z, nx, ny, nz, c, em = 0, ao = 1, gl = 0, sw = 0, u = 0, v = 0) {
    this.p.push(x, y, z);
    this.n.push(nx, ny, nz);
    this.c.push(c[0], c[1], c[2], em);
    this.a.push(ao, gl, sw, 0);
    this.u.push(u, v);
    const k = this.kat;
    this.k.push(k[0], k[1], k[2], k[3]);
    return this.nv - 1;
  }
  /** huy: taştan oyulmuş yerde açık kahverengi parça ahşap değil taştır */
  huyla(m, c, b) {
    if (!this.huy || (m !== 'ahsap' && m !== 'tahta' && m !== 'duz' && m !== 'siva')) return m;
    const [h, s, v] = hsv(col(c));
    return h > 14 && h < 48 && s > 0.12 && s < 0.5 && v > 0.55 && b > 0.3 ? this.huy : m;
  }
  /** parçanın yüzeyini seçer; dokusu olan karenin boyunu (m) döndürür */
  yuzey(tur, c, o, b, e = b) {
    const m = o.m ?? this.mal ?? ((o.em || 0) > 0.2 ? null : this.renk?.get(col(c))) ?? this.huyla(tani(tur, col(c), o.gl || 0, b, e, o.em || 0), c, b),
      q = YN[m] || 0;
    this.kat = [q, 0, zarla(), 0];
    return YUZEY[q].m;
  }
  add(g, o = {}) {
    // g'yi dönüştürüp ekle
    const { x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1, sx = s, sy = s, sz = s, tint } = o;
    const e = new THREE.Euler(rx, ry, rz, 'YXZ'),
      M = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(e), new THREE.Vector3(sx, sy, sz)).elements,
      base = this.nv,
      T = tint ? col(tint) : null;
    const R = new THREE.Matrix3().getNormalMatrix(new THREE.Matrix4().fromArray(M)).elements;
    for (let k = 0; k < g.p.length; k += 3) {
      const a = g.p[k],
        b = g.p[k + 1],
        c = g.p[k + 2];
      this.p.push(M[0] * a + M[4] * b + M[8] * c + M[12], M[1] * a + M[5] * b + M[9] * c + M[13], M[2] * a + M[6] * b + M[10] * c + M[14]);
      const p = g.n[k],
        q = g.n[k + 1],
        r = g.n[k + 2];
      let u = R[0] * p + R[3] * q + R[6] * r,
        v = R[1] * p + R[4] * q + R[7] * r,
        w = R[2] * p + R[5] * q + R[8] * r;
      const l = Math.hypot(u, v, w) || 1;
      this.n.push(u / l, v / l, w / l);
    }
    for (let k = 0; k < g.c.length; k += 4) {
      if (T) this.c.push(g.c[k] * T[0], g.c[k + 1] * T[1], g.c[k + 2] * T[2], g.c[k + 3]);
      else this.c.push(g.c[k], g.c[k + 1], g.c[k + 2], g.c[k + 3]);
    }
    for (const q of g.a) this.a.push(q);
    for (const q of g.i) this.i.push(base + q);
    for (const q of g.u) this.u.push(q);
    const by = Math.cbrt(Math.abs(sx * sy * sz));
    for (let k = 0; k < g.k.length; k += 4) this.k.push(g.k[k], g.k[k + 1], g.k[k + 2], Math.min(255, g.k[k + 3] * by));
    for (const q of g.j) this.j.push(base + q);
    for (const b of g.bl) {
      const [a, d, f] = b.o;
      this.bl.push({
        ...b,
        o: [M[0] * a + M[4] * d + M[8] * f + M[12], M[1] * a + M[5] * d + M[9] * f + M[13], M[2] * a + M[6] * d + M[10] * f + M[14]],
        r: [b.r[0] * sx, b.r[1] * sy, b.r[2] * sz],
        c: T ? b.c.map((q, k) => q * T[k]) : b.c,
        c2: T ? b.c2.map((q, k) => q * T[k]) : b.c2,
      });
    }
    return this;
  }
  // düz yüzlü çokgen
  face(pts, c, o = {}) {
    const [a, b, d] = pts,
      u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
      v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const l = Math.hypot(...n) || 1;
    n = n.map(q => q / l);
    c = col(c);
    const base = this.nv,
      // yüzün kendi eksenleri: U yatay, V yukarı (yatay yüzde x ve z)
      yt = Math.hypot(n[0], n[2]),
      U = yt > 0.05 ? [n[2] / yt, 0, -n[0] / yt] : [1, 0, 0],
      V = yt > 0.05 ? [n[1] * U[2], n[2] * U[0] - n[0] * U[2], -n[1] * U[0]] : [0, 0, n[1] > 0 ? -1 : 1];
    let W = null;
    if (o.uv) W = o.uv;
    else {
      const K = pts.map(p => [p[0] * U[0] + p[2] * U[2], p[0] * V[0] + p[1] * V[1] + p[2] * V[2]]),
        en = k => Math.max(...K.map(q => q[k])) - Math.min(...K.map(q => q[k])),
        e0 = en(0),
        e1 = en(1),
        m = this.yuzey(o.tur || 'face', c, o, Math.max(e0, e1), Math.min(e0, e1)),
        ag = this.kat[0] === YN.ahsap || this.kat[0] === YN.tahta,
        dik = (ag && e1 > e0 * 1.05) !== !!o.dik, // ahşabın damarı uzun kenar boyunca
        t = ag ? this.kat[2] : 0,
        k0 = Math.floor(Math.min(...K.map(q => q[0])) / m),
        k1 = Math.floor(Math.min(...K.map(q => q[1])) / m);
      W = K.map(q => (dik ? [q[1] / m - k1 + t * 0.37, q[0] / m - k0 + t * 0.61] : [q[0] / m - k0 + t * 0.37, q[1] / m - k1 + t * 0.61]));
    }
    pts.forEach((p, k) => this.vert(p[0], p[1], p[2], n[0], n[1], n[2], o.cs ? col(o.cs[k]) : c, o.em || 0, o.ao ? o.ao[k] : 1, o.gl || 0, 0, W[k][0], W[k][1]));
    for (let k = 1; k < pts.length - 1; k++) this.i.push(base, base + k, base + k + 1);
    return this;
  }
  box(x, y, z, w, h, d, c, o = {}) {
    // merkez x,z ; taban y
    const X = w / 2,
      Z = d / 2,
      t = o.taper ?? 1,
      A = [
        [-X, 0, -Z],
        [X, 0, -Z],
        [X, 0, Z],
        [-X, 0, Z],
      ],
      B = A.map(p => [p[0] * t, h, p[2] * t]),
      ry = o.ry || 0,
      C = Math.cos(ry),
      S = Math.sin(ry),
      f = p => [x + p[0] * C + p[2] * S, y + p[1], z - p[0] * S + p[2] * C],
      a = A.map(f),
      b = B.map(f),
      lo = o.ao ?? 0.78,
      kd = Math.min(w, d, h),
      by = Math.max(w, d, h),
      R = o.keskin || this.keskin || t < 0.05 ? 0 : kd < 0.045 || by < 0.2 ? 0 : Math.min(0.035, kd * 0.14, by * 0.05),
      q = { em: o.em, gl: o.gl, ao: [lo, lo, 1, 1], m: o.m, tur: 'box' },
      top = o.top || c;
    if (R) {
      // kenarları yuvarlatılmış kutu: yüzler içeri çekilir, aralarındaki pahlar aynı köşeleri paylaşır; ışık kenarda döner
      const n0 = this.nv,
        yk = (a, b, r) => {
          const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1;
          return [((b[0] - a[0]) / l) * r, ((b[1] - a[1]) / l) * r, ((b[2] - a[2]) / l) * r];
        },
        ic = (k, u, v, ru, rv) => {
          const x = yk(k, u, ru),
            y = yk(k, v, rv);
          return [k[0] + x[0] + y[0], k[1] + x[1] + y[1], k[2] + x[2] + y[2]];
        },
        alt = o.bottom ? R : 0;
      // yan yüzler: 3-2, 2-1, 1-0, 0-3 (köşe sırası: alt sol, alt sağ, üst sağ, üst sol)
      for (const [l, r] of [
        [3, 2],
        [2, 1],
        [1, 0],
        [0, 3],
      ])
        this.face([ic(a[l], a[r], b[l], R, alt), ic(a[r], a[l], b[r], R, alt), ic(b[r], b[l], a[r], R, R), ic(b[l], b[r], a[l], R, R)], c, q);
      const ust = this.nv;
      this.face([ic(b[3], b[2], b[0], R, R), ic(b[2], b[3], b[1], R, R), ic(b[1], b[0], b[2], R, R), ic(b[0], b[1], b[3], R, R)], top, { em: o.em, gl: o.gl, m: o.mt ?? o.m, tur: 'box' });
      for (let f = 0; f < 4; f++) {
        const s = n0 + f * 4,
          e = n0 + ((f + 1) % 4) * 4,
          T0 = ust + f,
          T1 = ust + ((f + 1) % 4);
        this.i.push(s + 1, e, e + 3, s + 1, e + 3, s + 2, s + 3, s + 2, T1, s + 3, T1, T0, s + 2, e + 3, T1);
      }
      if (o.bottom) {
        const g0 = this.nv;
        this.face([ic(a[0], a[1], a[3], R, R), ic(a[1], a[0], a[2], R, R), ic(a[2], a[3], a[1], R, R), ic(a[3], a[2], a[0], R, R)], c, { ao: [0.6, 0.6, 0.6, 0.6], m: o.m, tur: 'box' });
        for (let f = 0; f < 4; f++) {
          const s = n0 + f * 4,
            e = n0 + ((f + 1) % 4) * 4,
            B0 = g0 + 3 - f,
            B1 = g0 + ((6 - f) % 4);
          this.i.push(s, B0, B1, s, B1, s + 1, s + 1, B1, e);
        }
      }
      return this;
    }
    this.face([a[3], a[2], b[2], b[3]], c, q);
    this.face([a[1], a[0], b[0], b[1]], c, q);
    this.face([a[2], a[1], b[1], b[2]], c, q);
    this.face([a[0], a[3], b[3], b[0]], c, q);
    this.face([b[3], b[2], b[1], b[0]], top, { em: o.em, gl: o.gl, m: o.mt ?? o.m, tur: 'box' });
    if (o.bottom) this.face([a[0], a[1], a[2], a[3]], c, { ao: [0.6, 0.6, 0.6, 0.6], m: o.m, tur: 'box' });
    return this;
  }
  // profil döndürme: [[r,y,renk?],..]
  lathe(prof, seg, c, o = {}) {
    const base = this.nv,
      N = prof.length,
      wob = o.wob;
    const flat = o.flat;
    const ring = j => prof[j];
    let rm = 0,
      bo = 0;
    const yb = [0];
    for (let j = 0; j < N; j++) {
      rm = Math.max(rm, prof[j][0]);
      if (j) yb.push((bo += Math.hypot(prof[j][0] - prof[j - 1][0], prof[j][1] - prof[j - 1][1])));
    }
    const m = this.yuzey(o.cubuk ? 'rod' : 'lathe', prof[N >> 1][2] || c, o, Math.max(rm * 2, bo), Math.min(rm * 2, bo)),
      kimlik = this.kat,
      tur = Math.max(1, Math.round((rm * 6.283) / m)), // çevrede tam sayıda kare: ek yeri görünmez
      ag = kimlik[0] === YN.ahsap || kimlik[0] === YN.tahta,
      kay = kimlik[2] * 0.37,
      UV = (j, k) => (ag ? [yb[j] / m + kay, (k / seg) * Math.max(0.12, (rm * 6.283) / m)] : [(k / seg) * tur, yb[j] / m + (o.v0 || 0)]);
    if (flat) {
      for (let j = 0; j < N - 1; j++)
        for (let k = 0; k < seg; k++) {
          const P = (jj, kk) => {
            const q = (kk / seg) * Math.PI * 2 + (o.a0 || 0),
              r = ring(jj)[0] * (wob ? wob(q, ring(jj)[1]) : 1);
            return [Math.sin(q) * r + (o.x || 0), ring(jj)[1] + (o.y || 0), Math.cos(q) * r + (o.z || 0)];
          };
          const cl = o.cf ? o.cf(j, k) : ring(j)[2] || c;
          this.kat = kimlik;
          const w = (...L) => ({ ...o, uv: L.map(q => UV(...q)) });
          if (ring(j + 1)[0] < 0.001) this.face([P(j, k), P(j, k + 1), P(j + 1, k)], cl, w([j, k], [j, k + 1], [j + 1, k + 0.5]));
          else if (ring(j)[0] < 0.001) this.face([P(j, k), P(j + 1, k + 1), P(j + 1, k)], cl, w([j, k + 0.5], [j + 1, k + 1], [j + 1, k]));
          else this.face([P(j, k), P(j, k + 1), P(j + 1, k + 1), P(j + 1, k)], cl, w([j, k], [j, k + 1], [j + 1, k + 1], [j + 1, k]));
        }
      return this;
    }
    for (let j = 0; j < N; j++) {
      const a = ring(Math.max(0, j - 1)),
        b = ring(Math.min(N - 1, j + 1)),
        dy = b[1] - a[1],
        dr = b[0] - a[0],
        l = Math.hypot(dy, dr) || 1;
      for (let k = 0; k <= seg; k++) {
        const q = (k / seg) * Math.PI * 2,
          s = Math.sin(q),
          t = Math.cos(q),
          w = wob ? wob(q, ring(j)[1]) : 1,
          r = ring(j)[0] * w,
          [ku, kv] = UV(j, k);
        this.vert(
          s * r + (o.x || 0),
          ring(j)[1] + (o.y || 0),
          t * r + (o.z || 0),
          (s * dy) / l,
          -dr / l,
          (t * dy) / l,
          col(ring(j)[2] || c),
          o.em || 0,
          o.aof ? o.aof(ring(j)[1]) : 1,
          o.gl || 0,
          o.sway ? o.sway * ring(j)[1] : 0,
          ku,
          kv,
        );
      }
    }
    const L = seg + 1;
    for (let j = 0; j < N - 1; j++)
      for (let k = 0; k < seg; k++) {
        const a = base + j * L + k;
        this.i.push(a, a + 1, a + L + 1, a, a + L + 1, a + L);
      }
    return this;
  }
  cyl(x, y, z, r0, r1, h, seg, c, o = {}) {
    const cap = o.cap !== false;
    this.lathe(
      [
        [r0, 0],
        [r1, h],
      ],
      seg,
      c,
      { ...o, x, y, z, aof: o.aof || (q => (q < 0.01 ? 0.75 : 1)) },
    );
    if (cap) {
      const b = this.nv,
        cl = col(o.top || c),
        m = this.yuzey('lathe', cl, { ...o, m: o.mt ?? o.m }, r1 * 2);
      this.vert(x, y + h, z, 0, 1, 0, cl, o.em || 0, 1, o.gl || 0, 0, 0.5, 0.5);
      for (let k = 0; k <= seg; k++) {
        const q = (k / seg) * 6.28318;
        this.vert(x + Math.sin(q) * r1, y + h, z + Math.cos(q) * r1, 0, 1, 0, cl, o.em || 0, 1, o.gl || 0, 0, 0.5 + (Math.sin(q) * r1) / m, 0.5 - (Math.cos(q) * r1) / m);
      }
      for (let k = 0; k < seg; k++) this.i.push(b, b + 1 + k, b + 2 + k);
    }
    return this;
  }
  // iki nokta arası silindir
  rod(a, b, r0, r1, seg, c, o = {}) {
    const A = new THREE.Vector3(...a),
      B = new THREE.Vector3(...b),
      d = B.clone().sub(A),
      L = d.length(),
      q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    const g = new Geo();
    g.mal = this.mal;
    g.renk = this.renk;
    g.huy = this.huy;
    g.lathe(
      [
        [r0, 0],
        [r1, L],
      ],
      seg,
      c,
      { ...o, cubuk: 1 },
    );
    for (const q of g.u) this.u.push(q);
    for (const q of g.k) this.k.push(q);
    const base = this.nv,
      v = new THREE.Vector3();
    for (let k = 0; k < g.p.length; k += 3) {
      v.set(g.p[k], g.p[k + 1], g.p[k + 2])
        .applyQuaternion(q)
        .add(A);
      this.p.push(v.x, v.y, v.z);
      v.set(g.n[k], g.n[k + 1], g.n[k + 2]).applyQuaternion(q);
      this.n.push(v.x, v.y, v.z);
    }
    this.c.push(...g.c);
    if (o.sway)
      for (let k = 0; k < g.a.length; k += 4) {
        g.a[k + 2] = Math.max(0, this.p[(base + k / 4) * 3 + 1] - 1) * o.sway;
      }
    this.a.push(...g.a);
    for (const i of g.i) this.i.push(base + i);
    return this;
  }
  // gürültülü küre (yaprak öbeği, kaya, bulut)
  blob(x, y, z, r, c, o = {}) {
    const [rx, ry, rz] = Array.isArray(r) ? r : [r, r, r],
      N = o.seg || 10,
      M = o.rows || Math.max(5, Math.round(N * 0.6)),
      am = o.am ?? 0.12,
      fr = o.fr ?? 2.1,
      sd = o.seed || x * 3.1 + z * 7.7,
      c1 = col(c),
      c2 = col(o.c2 || c),
      base = this.nv,
      P = [],
      bk = Math.max(rx, ry, rz) * 2;
    this.yuzey('blob', c, o, bk);
    // iri yeşil öbek yapraklanır: içi küçülüp koyulur, üstüne yaprak kartları serpilir (bkz. bitir)
    const yp = o.yap ?? (this.kat[0] === YN.yaprak && Math.min(rx, rz) > 0.2 ? this.yap || 1 : 0),
      kc = yp ? 0.87 : 1;
    if (yp) {
      this.kat[0] = YN.yaprak;
      this.bl.push({ o: [x, y, z], r: [rx, ry, rz], c: c1, c2, tur: yp, sway: o.sway || 0, sb: o.sb, ao: o.ao ?? 0.55, cut: o.cut ?? -1, em: o.em || 0 });
    }
    if (this.kat[0]) this.kat[1] = 3; // kaplaması yeryüzü konumundan
    const q0 = o.cut ?? -1;
    for (let j = 0; j <= M; j++)
      for (let k = 0; k <= N; k++) {
        const t = j / M,
          ph = t * Math.PI,
          th = ((k % N) / N) * Math.PI * 2;
        let ny = Math.cos(ph),
          sr = Math.sin(ph),
          nx = Math.sin(th) * sr,
          nz = Math.cos(th) * sr;
        if (ny < q0) {
          ny = q0;
        }
        const d = kc * (1 + am * (fbm(nx * fr + sd, nz * fr + ny * fr * 1.3 + sd * 1.7, 2) * 2 - 1) * 1.6);
        const u = 0.5 + ny * 0.5;
        let cl = o.cf ? o.cf(nx, ny, nz, d) : mixc(c2, c1, ss(0.15, 0.95, u + (d / kc - 1) * 1.5));
        if (yp) cl = mixc(cl, c2, 0.45);
        P.push([nx, ny, nz]);
        this.vert(
          x + nx * rx * d,
          y + ny * ry * d,
          z + nz * rz * d,
          nx,
          ny * 0.9 + 0.1,
          nz,
          cl,
          o.em || 0,
          lerp(o.ao ?? 0.55, 1, ss(-0.8, 0.5, ny)),
          o.gl || 0,
          o.sway ? o.sway * (o.sb ? 1 : Math.max(0, y + ny * ry)) : 0,
        );
      }
    const L = N + 1;
    if (o.flat || am > 0.2) this._renorm(base, L, M, N, o.flat ? 1 : 0.6);
    for (let j = 0; j < M; j++)
      for (let k = 0; k < N; k++) {
        const a = base + j * L + k;
        if (j > 0) this.i.push(a, a + L, a + 1);
        if (j < M - 1) this.i.push(a + 1, a + L, a + L + 1);
      }
    return this;
  }
  _renorm(base, L, M, N, w) {
    const p = this.p,
      g = (j, k) => {
        j = Math.max(0, Math.min(M, j));
        k = (k + N) % N;
        const b = (base + j * L + k) * 3;
        return [p[b], p[b + 1], p[b + 2]];
      };
    for (let j = 1; j < M; j++)
      for (let k = 0; k <= N; k++) {
        const a = g(j, k + 1),
          b = g(j, k - 1 + N),
          c = g(j + 1, k),
          d = g(j - 1, k),
          u = [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
          v = [d[0] - c[0], d[1] - c[1], d[2] - c[2]];
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        const l = Math.hypot(...n) || 1;
        const q = (base + j * L + k) * 3;
        for (let e = 0; e < 3; e++) this.n[q + e] = lerp(this.n[q + e], n[e] / l, w);
      }
  }
  /** yaprak kartları: her öbeğin yüzüne serpilir, başka öbeğin içinde kalan atlanır. Kart çizilirken bakana döner */
  bitir() {
    if (this.bitti) return this;
    this.bitti = 1;
    const B = this.bl;
    if (!B.length) return this;
    const r = rng(B.length * 31 + Math.round(B[0].o[0] * 90) + 7);
    let y0 = 1e9,
      y1 = -1e9;
    for (const b of B) {
      y0 = Math.min(y0, b.o[1] - b.r[1]);
      y1 = Math.max(y1, b.o[1] + b.r[1]);
    }
    const L = [];
    for (const b of B) {
      const R = Math.cbrt(b.r[0] * b.r[1] * b.r[2]),
        boy = Math.min(1.5, 0.3 + R * 0.62) * (b.tur === 2 ? 0.94 : 1),
        n = Math.min(70, Math.max(7, Math.round((4 * Math.PI * R * R * 1.75) / (boy * boy))));
      const f = r() * 6.283;
      for (let i = 0; i < n; i++) {
        const ny = 1 - (2 * (i + 0.5)) / n;
        if (ny < Math.max(b.cut, -0.86)) continue;
        const sr = Math.sqrt(1 - ny * ny),
          a = f + i * 2.39996,
          nx = Math.sin(a) * sr,
          nz = Math.cos(a) * sr,
          k = 0.86 + r() * 0.13,
          p = [b.o[0] + nx * b.r[0] * k, b.o[1] + ny * b.r[1] * k, b.o[2] + nz * b.r[2] * k];
        if (B.some(q => q !== b && ((p[0] - q.o[0]) / q.r[0]) ** 2 + ((p[1] - q.o[1]) / q.r[1]) ** 2 + ((p[2] - q.o[2]) / q.r[2]) ** 2 < 0.62)) continue;
        L.push([b, p, nx, ny, nz, boy * (0.82 + r() * 0.36), r(), r()]);
      }
    }
    // çizim payı azalınca kalanlar yine her yana dağılmış olsun
    for (let i = L.length - 1; i > 0; i--) {
      const q = Math.floor(r() * (i + 1));
      [L[i], L[q]] = [L[q], L[i]];
    }
    for (const [b, p, nx, ny, nz, boy, z, w] of L) {
      const u = 0.5 + ny * 0.5,
        yk = ss(0, 1, (p[1] - y0) / (y1 - y0 || 1)),
        k = 0.9 + w * 0.2,
        cl = mixc(b.c2, b.c, Math.min(1, 0.12 + 0.55 * u + 0.4 * yk)).map(q => Math.min(1, q * k)),
        ao = lerp(b.ao, 1, ss(-0.7, 0.6, ny)) * (0.8 + 0.2 * yk),
        X = ((b.tur - 1) % 2) * 0.5,
        Y = ((b.tur - 1) >> 1) * 0.5,
        s = this.nv,
        nn = Math.hypot(nx, ny + 0.25, nz);
      for (let q = 0; q < 4; q++) {
        this.kat = [YN.kart, 10 + q, Math.floor(z * 255), Math.min(255, boy * 100)];
        this.vert(p[0], p[1], p[2], nx / nn, (ny + 0.25) / nn, nz / nn, cl, b.em, ao, 0, b.sway ? b.sway * (b.sb ? 1 : Math.max(0, p[1])) : 0, X + 0.02 + (q & 1) * 0.46, Y + 0.02 + (q >> 1) * 0.46);
      }
      this.j.push(s, s + 1, s + 3, s, s + 3, s + 2);
    }
    return this;
  }
  /** dal kartı: p kökten uca noktalar, en: genişlik, tur: 0 çam · 1 servi · 2 eğrelti · 3 palmiye; yan: yana bakan birim vektör, cati: ortadan kırılma (m) */
  dal(p, en, tur, c, c2, o = {}) {
    const X = (tur % 2) * 0.5,
      Y = (tur >> 1) * 0.5,
      N = p.length - 1,
      a = col(c),
      b = col(c2 || c),
      y = o.yan,
      s = this.nv,
      kt = o.cati || 0;
    this.kat = [YN.dal, 2, zarla(), 0];
    for (let k = 0; k <= N; k++) {
      const q = p[k],
        t = k / N,
        e = p[Math.min(N, k + 1)],
        g = p[Math.max(0, k - 1)],
        d = [e[0] - g[0], e[1] - g[1], e[2] - g[2]];
      let n = o.n || [y[1] * d[2] - y[2] * d[1], y[2] * d[0] - y[0] * d[2], y[0] * d[1] - y[1] * d[0]];
      const l = Math.hypot(...n) || 1;
      n = n.map(z => z / l);
      if (!o.n && n[1] < 0) n = n.map(z => -z);
      const cl = mixc(b, a, t),
        w = en / 2,
        sw = o.sway ? o.sway * t + (o.sw0 || 0) : 0,
        ao = lerp(o.ao ?? 0.6, 1, t);
      for (const z of kt ? [-1, 0, 1] : [-1, 1])
        this.vert(q[0] + y[0] * w * z + n[0] * (z ? -kt : 0), q[1] + y[1] * w * z + n[1] * (z ? -kt : 0), q[2] + y[2] * w * z + n[2] * (z ? -kt : 0), n[0], n[1], n[2], cl, 0, ao, 0, sw, X + 0.25 + z * 0.235, Y + 0.015 + t * 0.47);
    }
    const m = kt ? 3 : 2;
    for (let k = 0; k < N; k++) for (let z = 0; z < m - 1; z++) this.j.push(s + k * m + z, s + k * m + z + 1, s + k * m + m + z + 1, s + k * m + z, s + k * m + m + z + 1, s + k * m + m + z);
    return this;
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    const n = new Int8Array(this.nv * 4);
    for (let i = 0; i < this.nv; i++) for (let k = 0; k < 3; k++) n[i * 4 + k] = this.n[i * 3 + k] * 127;
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(n, 4), 3, 0, true));
    const u = a => {
      const o = new Uint8Array(a.length);
      for (let i = 0; i < a.length; i++) o[i] = Math.max(0, Math.min(255, a[i] * 255));
      return new THREE.BufferAttribute(o, 4, true);
    };
    g.setAttribute('acol', u(this.c));
    g.setAttribute('aux', u(this.a));
    g.setAttribute('kuv', new THREE.Int16BufferAttribute(kuvYaz(this.u, new Int16Array(this.nv * 2), 0), 2));
    g.setAttribute('kd', new THREE.Uint8BufferAttribute(new Uint8ClampedArray(this.k), 4));
    g.setIndex(this.nv > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}
