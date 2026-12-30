// Three.js ile yontu: yuvarlak parçaları yumuşakça kaynaştırıp pürüzsüz, kemikli bir BufferGeometry üretir (tarayıcıda, çalışma anında)
import * as THREE from 'three';
export const D = Math.PI / 180,
  cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
  lp = (a, b, t) => a + (b - a) * t,
  ss = (a, b, x) => {
    const t = cl((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  },
  /** iki yana aynı işi yapar: f(yön, 'L' | 'R') */
  iki = f => (f(1, 'L'), f(-1, 'R')),
  /** sabit tohumlu rastgele */
  zar = t => () => {
    t = (t + 0x6d2b79f5) | 0;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
export const v = {
  a: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  c: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  k: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  n: a => v.k(a, 1 / (Math.hypot(...a) || 1)),
  x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  d: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  l: (a, b, t) => [lp(a[0], b[0], t), lp(a[1], b[1], t), lp(a[2], b[2], t)],
};
/** iskelet: kemik(ad, üst, yer) */
export class Iskelet {
  constructor() {
    this.L = [];
    this.ix = {};
    this.kemik('root', null, [0, 0, 0]);
  }
  kemik(ad, ust, p) {
    this.ix[ad] = this.L.length;
    this.L.push([ad, ust ? this.ix[ust] : -1, ...p]);
    return this;
  }
  yer(ad) {
    return this.L[this.ix[ad]].slice(2);
  }
}
const karis = (a, b, k) => {
    const h = Math.max(k - Math.abs(a - b), 0) / k;
    return Math.min(a, b) - h * h * k * 0.25;
  },
  ters = e => new THREE.Matrix3().setFromMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...e))).transpose().elements;
/** Parça: uzaklık alanları. Aynı parçadakiler kaynaşır, ayrı parçalar keskin durur */
export class Parca {
  constructor(isk, k = 0.04) {
    this.isk = isk;
    this.k = k;
    this.P = [];
  }
  _ekle(kemik, f, kutu, o) {
    this.P.push({ b: this.isk.ix[kemik], f, kutu, k: o.k ?? this.k, oy: !!o.oy });
    return this;
  }
  /** yumurta: c merkez, r yarıçap (sayı ya da üçlü), o.d dönüş, o.k kaynaşma, o.oy: oyar */
  top(kemik, c, r, o = {}) {
    const [a, b, d] = typeof r === 'number' ? [r, r, r] : r,
      M = o.d && ters(o.d),
      R = Math.max(a, b, d),
      f = (x, y, z) => {
        x -= c[0];
        y -= c[1];
        z -= c[2];
        if (M) {
          const X = M[0] * x + M[3] * y + M[6] * z,
            Y = M[1] * x + M[4] * y + M[7] * z;
          z = M[2] * x + M[5] * y + M[8] * z;
          x = X;
          y = Y;
        }
        const p = x / a,
          q = y / b,
          w = z / d,
          k0 = Math.sqrt(p * p + q * q + w * w),
          k1 = Math.sqrt((p * p) / (a * a) + (q * q) / (b * b) + (w * w) / (d * d));
        return k1 < 1e-6 ? -Math.min(a, b, d) : (k0 * (k0 - 1)) / k1;
      };
    return this._ekle(kemik, f, [c[0] - R, c[1] - R, c[2] - R, c[0] + R, c[1] + R, c[2] + R], o);
  }
  /** iki ucu farklı kalınlıkta kapsül. o.yas: [eksen, oran] o eksende yassıltır */
  kap(kemik, a, b, ra, rb = ra, o = {}) {
    const ba = v.c(b, a),
      l2 = v.d(ba, ba),
      rr = ra - rb,
      a2 = l2 - rr * rr,
      il = 1 / l2,
      E = o.yas && v.n(o.yas[0]),
      kt = o.yas ? 1 / o.yas[1] - 1 : 0,
      ks = o.yas ? Math.max(o.yas[1], 0.45) : 1,
      f = (x, y, z) => {
        let px = x - a[0],
          py = y - a[1],
          pz = z - a[2];
        if (E) {
          const q = (px * E[0] + py * E[1] + pz * E[2]) * kt;
          px += E[0] * q;
          py += E[1] * q;
          pz += E[2] * q;
        }
        const Y = px * ba[0] + py * ba[1] + pz * ba[2],
          Z = Y - l2,
          ux = px * l2 - ba[0] * Y,
          uy = py * l2 - ba[1] * Y,
          uz = pz * l2 - ba[2] * Y,
          x2 = ux * ux + uy * uy + uz * uz,
          y2 = Y * Y * l2,
          z2 = Z * Z * l2,
          k = Math.sign(rr) * rr * rr * x2;
        if (Math.sign(Z) * a2 * z2 > k) return (Math.sqrt(x2 + z2) * il - rb) * ks;
        if (Math.sign(Y) * a2 * y2 < k) return (Math.sqrt(x2 + y2) * il - ra) * ks;
        return ((Math.sqrt(x2 * a2 * il) + Y * rr) * il - ra) * ks;
      },
      R = Math.max(ra, rb);
    return this._ekle(kemik, f, [0, 1, 2].map(i => Math.min(a[i], b[i]) - R).concat([0, 1, 2].map(i => Math.max(a[i], b[i]) + R)), o);
  }
  /** kemikler boyunca kalınlaşıp incelen boru (kuyruk, boyun) */
  boru(kemikler, N, R, o = {}) {
    for (let i = 0; i < N.length - 1; i++) this.kap(kemikler[Math.min(i, kemikler.length - 1)], N[i], N[i + 1], R[i], R[i + 1], o);
    return this;
  }
  d(x, y, z) {
    let d = 1e3;
    for (const p of this.P) {
      const q = p.f(x, y, z);
      d = p.oy ? -karis(-d, q, p.k) : d > 100 ? q : karis(d, q, p.k);
    }
    return d;
  }
  /** (o) noktasından (y) yönünde ilk yüzey */
  vur(o, y) {
    y = v.n(y);
    let t = 0;
    for (let i = 0; i < 160; i++) {
      const p = v.a(o, v.k(y, t)),
        d = this.d(...p);
      if (d < 4e-4) return { p, n: this.n(...p) };
      t += d * 0.7;
      if (t > 4) break;
    }
    return null;
  }
  n(x, y, z, e = 0.002) {
    const d = this.d.bind(this);
    return v.n([d(x + e, y, z) - d(x - e, y, z), d(x, y + e, z) - d(x, y - e, z), d(x, y, z + e) - d(x, y, z - e)]);
  }
}
/** yüzey ağı. o: hucre, kem (kemik geçiş yumuşaklığı), tuy(p, n, kemikAdı) → boy, tarak(p, n) → yön, komsu: gölgesi düşen öteki parçalar */
export function ag(P, o = {}) {
  const h = o.hucre || 0.014,
    f = P.d.bind(P),
    K = [9, 9, 9, -9, -9, -9];
  for (const p of P.P)
    if (!p.oy)
      for (let i = 0; i < 3; i++) {
        K[i] = Math.min(K[i], p.kutu[i]);
        K[i + 3] = Math.max(K[i + 3], p.kutu[i + 3]);
      }
  const o0 = [0, 1, 2].map(i => K[i] - 2.5 * h),
    [nx, ny, nz] = [0, 1, 2].map(i => Math.ceil((K[i + 3] - K[i]) / h) + 6),
    F = new Float32Array(nx * ny * nz),
    id = (i, j, k) => i + nx * (j + ny * k),
    B = 4;
  for (let k = 0; k < nz; k += B)
    for (let j = 0; j < ny; j += B)
      for (let i = 0; i < nx; i += B) {
        const m = f(o0[0] + (i + 1.5) * h, o0[1] + (j + 1.5) * h, o0[2] + (k + 1.5) * h),
          uzak = Math.abs(m) > h * B * 1.3 + 0.02;
        for (let c = k; c < Math.min(k + B, nz); c++)
          for (let b = j; b < Math.min(j + B, ny); b++)
            for (let a = i; a < Math.min(i + B, nx); a++) F[id(a, b, c)] = uzak ? m : f(o0[0] + a * h, o0[1] + b * h, o0[2] + c * h);
      }
  const V = new Int32Array(nx * ny * nz).fill(-1),
    poz = [],
    ix = [];
  for (let k = 0; k < nz - 1; k++)
    for (let j = 0; j < ny - 1; j++)
      for (let i = 0; i < nx - 1; i++) {
        let sx = 0,
          sy = 0,
          sz = 0,
          n = 0;
        const g = (a, b, c) => F[id(i + a, j + b, k + c)],
          kenar = (a, b, c, d, e, q) => {
            const A = g(a, b, c),
              C = g(d, e, q);
            if (A < 0 === C < 0) return;
            const t = A / (A - C);
            sx += a + (d - a) * t;
            sy += b + (e - b) * t;
            sz += c + (q - c) * t;
            n++;
          };
        for (let a = 0; a < 2; a++)
          for (let b = 0; b < 2; b++) {
            kenar(0, a, b, 1, a, b);
            kenar(a, 0, b, a, 1, b);
            kenar(a, b, 0, a, b, 1);
          }
        if (!n) continue;
        V[id(i, j, k)] = poz.length / 3;
        poz.push(o0[0] + (i + sx / n) * h, o0[1] + (j + sy / n) * h, o0[2] + (k + sz / n) * h);
      }
  const dort = (a, b, c, d, t) => (t ? ix.push(a, b, c, a, c, d) : ix.push(a, c, b, a, d, c));
  for (let k = 1; k < nz - 1; k++)
    for (let j = 1; j < ny - 1; j++)
      for (let i = 1; i < nx - 1; i++) {
        const a = F[id(i, j, k)] < 0;
        if (a !== F[id(i + 1, j, k)] < 0) dort(V[id(i, j - 1, k - 1)], V[id(i, j, k - 1)], V[id(i, j, k)], V[id(i, j - 1, k)], a);
        if (a !== F[id(i, j + 1, k)] < 0) dort(V[id(i - 1, j, k - 1)], V[id(i - 1, j, k)], V[id(i, j, k)], V[id(i, j, k - 1)], a);
        if (a !== F[id(i, j, k + 1)] < 0) dort(V[id(i - 1, j - 1, k)], V[id(i, j - 1, k)], V[id(i, j, k)], V[id(i - 1, j, k)], a);
      }
  const n = poz.length / 3,
    nor = new Float32Array(n * 3),
    si = new Uint8Array(n * 4),
    sw = new Float32Array(n * 4),
    tuy = new Float32Array(n * 4),
    ao = new Float32Array(n),
    hep = [P, ...(o.komsu || [])],
    yum = o.kem || 0.03,
    en = new Map();
  for (let i = 0; i < n; i++) {
    let x = poz[i * 3],
      y = poz[i * 3 + 1],
      z = poz[i * 3 + 2],
      N;
    // köşeyi gerçek yüzeye oturt: ızgara izi kalmaz
    for (let t = 0; t < 3; t++) {
      const d = f(x, y, z);
      N = P.n(x, y, z, h * 0.35);
      const q = cl(d, -h, h) * 0.9;
      x -= N[0] * q;
      y -= N[1] * q;
      z -= N[2] * q;
    }
    poz[i * 3] = x;
    poz[i * 3 + 1] = y;
    poz[i * 3 + 2] = z;
    nor.set(N, i * 3);
    // kemikler: yakın parçaların payı uzaklıkla erir
    en.clear();
    for (const p of P.P) {
      if (p.oy) continue;
      const d = p.f(x, y, z);
      if (d < (en.get(p.b) ?? 9)) en.set(p.b, d);
    }
    const E = [...en].sort((a, b) => a[1] - b[1]).slice(0, 4),
      W = E.map(e => Math.exp(-(e[1] - E[0][1]) / yum)),
      T = W.reduce((a, b) => a + b, 0);
    E.forEach((e, j) => {
      si[i * 4 + j] = e[0];
      sw[i * 4 + j] = W[j] / T;
    });
    const p = [x, y, z],
      ad = P.isk.L[E[0][0]][0];
    if (o.tuy) {
      const b = o.tuy(p, N, ad);
      if (b > 0.001) {
        let c = o.tarak ? o.tarak(p, N, ad) : [0, -1, 0];
        c = v.c(c, v.k(N, v.d(c, N)));
        tuy.set([b, ...v.n(c)], i * 4);
      }
    }
    // yontunun kendi kendine düşürdüğü yumuşak gölge
    let g = 0;
    for (const [s, w] of [
      [0.025, 0.9],
      [0.06, 0.8],
      [0.12, 0.7],
      [0.22, 0.5],
    ]) {
      const q = [x + N[0] * s, y + N[1] * s, z + N[2] * s];
      let d = 9;
      for (const e of hep) d = Math.min(d, e.d(...q));
      g += Math.max(0, 1 - d / s) * w;
    }
    ao[i] = cl(1 - g * 0.46, 0.12, 1);
  }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3));
  G.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  G.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4));
  G.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
  G.setAttribute('aTuy', new THREE.BufferAttribute(tuy, 4));
  G.setAttribute('aAo', new THREE.BufferAttribute(ao, 1));
  G.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(ix, 1) : new THREE.Uint16BufferAttribute(ix, 1));
  return G;
}
