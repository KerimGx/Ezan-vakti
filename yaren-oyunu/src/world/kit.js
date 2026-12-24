// Renkli geometri takımı: her şey tek malzemede, parça parça birleştirilir
import * as THREE from 'three';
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
export class Geo {
  constructor() {
    this.p = [];
    this.n = [];
    this.c = [];
    this.a = [];
    this.i = [];
  }
  get nv() {
    return this.p.length / 3;
  }
  vert(x, y, z, nx, ny, nz, c, em = 0, ao = 1, gl = 0, sw = 0) {
    this.p.push(x, y, z);
    this.n.push(nx, ny, nz);
    this.c.push(c[0], c[1], c[2], em);
    this.a.push(ao, gl, sw, 0);
    return this.nv - 1;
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
    const base = this.nv;
    pts.forEach((p, k) => this.vert(p[0], p[1], p[2], n[0], n[1], n[2], o.cs ? col(o.cs[k]) : c, o.em || 0, o.ao ? o.ao[k] : 1, o.gl || 0, 0));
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
      q = { em: o.em, gl: o.gl, ao: [lo, lo, 1, 1] },
      top = o.top || c;
    this.face([a[3], a[2], b[2], b[3]], c, q);
    this.face([a[1], a[0], b[0], b[1]], c, q);
    this.face([a[2], a[1], b[1], b[2]], c, q);
    this.face([a[0], a[3], b[3], b[0]], c, q);
    this.face([b[3], b[2], b[1], b[0]], top, { em: o.em, gl: o.gl });
    if (o.bottom) this.face([a[0], a[1], a[2], a[3]], c, { ao: [0.6, 0.6, 0.6, 0.6] });
    return this;
  }
  // profil döndürme: [[r,y,renk?],..]
  lathe(prof, seg, c, o = {}) {
    const base = this.nv,
      N = prof.length,
      wob = o.wob;
    const flat = o.flat;
    const ring = j => prof[j];
    if (flat) {
      for (let j = 0; j < N - 1; j++)
        for (let k = 0; k < seg; k++) {
          const P = (jj, kk) => {
            const q = (kk / seg) * Math.PI * 2 + (o.a0 || 0),
              r = ring(jj)[0] * (wob ? wob(q, ring(jj)[1]) : 1);
            return [Math.sin(q) * r + (o.x || 0), ring(jj)[1] + (o.y || 0), Math.cos(q) * r + (o.z || 0)];
          };
          const cl = o.cf ? o.cf(j, k) : ring(j)[2] || c;
          if (ring(j + 1)[0] < 0.001) this.face([P(j, k), P(j, k + 1), P(j + 1, k)], cl, o);
          else if (ring(j)[0] < 0.001) this.face([P(j, k), P(j + 1, k + 1), P(j + 1, k)], cl, o);
          else this.face([P(j, k), P(j, k + 1), P(j + 1, k + 1), P(j + 1, k)], cl, o);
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
          r = ring(j)[0] * w;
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
        cl = col(o.top || c);
      this.vert(x, y + h, z, 0, 1, 0, cl, o.em || 0, 1, o.gl || 0);
      for (let k = 0; k <= seg; k++) {
        const q = (k / seg) * 6.28318;
        this.vert(x + Math.sin(q) * r1, y + h, z + Math.cos(q) * r1, 0, 1, 0, cl, o.em || 0, 1, o.gl || 0);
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
    const g = new Geo().lathe(
      [
        [r0, 0],
        [r1, L],
      ],
      seg,
      c,
      { ...o },
    );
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
      P = [];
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
        const d = 1 + am * (fbm(nx * fr + sd, nz * fr + ny * fr * 1.3 + sd * 1.7, 2) * 2 - 1) * 1.6;
        const u = 0.5 + ny * 0.5;
        const cl = o.cf ? o.cf(nx, ny, nz, d) : mixc(c2, c1, ss(0.15, 0.95, u + (d - 1) * 1.5));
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
    g.setIndex(this.nv > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1));
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return g;
  }
}
