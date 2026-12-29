import { deflateRawSync } from 'node:zlib';
// Yumuşak birleşimli SDF modelleyici: primitif -> yüzey ağı (surface nets) -> kemikli, boyalı, AO'lu mesh
export const hex = h => { h = h.replace('#', ''); if (h.length === 3) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); };
const len = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const v = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], len: a => len(...a), norm: a => { const l = len(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
};
// Euler (derece) XYZ -> matris
function rotM(r) {
  const [a, b, c] = r.map(d => d * Math.PI / 180), ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
  // R = Rz*Ry*Rx
  return [cc * cb, cc * sb * sa - sc * ca, cc * sb * ca + sc * sa, sc * cb, sc * sb * sa + cc * ca, sc * sb * ca - cc * sa, -sb, cb * sa, cb * ca];
}
export const rotv = (r, p) => { const m = rotM(r); return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; };

export class Model {
  constructor(name) {
    this.name = name; this.bones = [{ name: 'root', parent: -1, pos: [0, 0, 0] }]; this.parts = []; this.decals = []; this.paints = []; this.sheets = []; this.meta = {};
    this.part('body', {});
  }
  bone(name, parent, pos) {
    const pi = this.bones.findIndex(b => b.name === parent); if (pi < 0) throw new Error(this.name + ': kemik yok ' + parent);
    this.bones.push({ name, parent: pi, pos: [...pos] }); return this;
  }
  bi(name) { const i = this.bones.findIndex(b => b.name === name); if (i < 0) throw new Error(this.name + ': kemik yok ' + name); return i; }
  bp(name) { return this.bones[this.bi(name)].pos; }
  part(name, o = {}) { let p = this.parts.find(p => p.name === name); if (!p) { p = { name, cell: o.cell || 0.029, prims: [], o }; this.parts.push(p); } this.cur = p; return this; }
  _add(bone, d, c, br, color, o = {}) {
    this.cur.prims.push({ b: this.bi(bone), d, c, br, col: typeof color === 'string' ? hex(color) : color, col2: o.c2 ? hex(o.c2) : null, grad: o.grad, k: o.k ?? 0.06, cs: o.cs ?? 0.02, em: o.em || 0, gl: o.gl || 0, neg: !!o.neg, paint: !!o.paint, soft: o.soft ?? 0.01, fn: o.fn, n: o.noise || 0, s: o.s });
    return this;
  }
  // elipsoid
  ball(bone, c, r, color, o = {}) {
    let [rx, ry, rz] = typeof r === 'number' ? [r, r, r] : r; const m = o.rot ? rotM(o.rot) : null, br = Math.max(rx, ry, rz), rho = !o.soft && Math.min(rx, ry, rz) < this.cur.cell * 1.4 && br > this.cur.cell * 3 ? this.cur.cell * .6 : 0; if (rho) { rx = Math.max(rx - rho, .004); ry = Math.max(ry - rho, .004); rz = Math.max(rz - rho, .004); }
    const irx = 1 / rx, iry = 1 / ry, irz = 1 / rz, mn = Math.min(rx, ry, rz);
    return this._add(bone, (x, y, z) => {
      x -= c[0]; y -= c[1]; z -= c[2];
      if (m) { const a = m[0] * x + m[3] * y + m[6] * z, b = m[1] * x + m[4] * y + m[7] * z, d = m[2] * x + m[5] * y + m[8] * z; x = a; y = b; z = d; }
      const ax = x * irx, ay = y * iry, az = z * irz, k0 = Math.sqrt(ax * ax + ay * ay + az * az); if (k0 < 1e-4) return -mn;
      const bx = ax * irx, by = ay * iry, bz = az * irz, d = k0 * (k0 - 1) / Math.sqrt(bx * bx + by * by + bz * bz); if (!rho || d <= 0) return d - rho; /* yassı elipsoitte tahmin uzakta küçük kalır: kutu uzaklığı alt sınır */ const qx = Math.max(0, Math.abs(x) - rx), qy = Math.max(0, Math.abs(y) - ry), qz = Math.max(0, Math.abs(z) - rz); return Math.max(d, Math.sqrt(qx * qx + qy * qy + qz * qz)) - rho;
    }, c, br, color, o);
  }
  // yuvarlak koni (iki uçlu kapsül)
  cap(bone, a, b, r1, r2, color, o = {}) {
    const rho = o.flat ? this.cur.cell * .62 : 0; if (rho) { r1 = Math.max(r1 - rho, .004); r2 = Math.max(r2 - rho, .003); }
    const ba = v.sub(b, a), l2 = v.dot(ba, ba), rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2, fl = o.flat;
    // flat: [eksen, oran] - bir eksende bastır
    let ax = null, fs = 1; if (fl) { ax = v.norm(fl[0]); fs = fl[1]; }
    const c = v.mul(v.add(a, b), .5);
    const f = (x, y, z) => {
      if (ax) { const q = (x - c[0]) * ax[0] + (y - c[1]) * ax[1] + (z - c[2]) * ax[2]; const s = q / fs - q; x += ax[0] * s; y += ax[1] * s; z += ax[2] * s; }
      const pax = x - a[0], pay = y - a[1], paz = z - a[2], yy = pax * ba[0] + pay * ba[1] + paz * ba[2], zz = yy - l2;
      const qx = pax * l2 - ba[0] * yy, qy = pay * l2 - ba[1] * yy, qz = paz * l2 - ba[2] * yy, x2 = qx * qx + qy * qy + qz * qz, y2 = yy * yy * l2, z2 = zz * zz * l2, kk = Math.sign(rr) * rr * rr * x2;
      let d;
      if (Math.sign(zz) * a2 * z2 > kk) d = Math.sqrt(x2 + z2) * il2 - r2; else if (Math.sign(yy) * a2 * y2 < kk) d = Math.sqrt(x2 + y2) * il2 - r1; else d = (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
      return d;
    };
    if (ax) { // yassı: gradyanla düzeltilmiş mesafe, kenarda yuvarlatma
      const E = 1e-3, g = (x, y, z) => { const d = f(x, y, z), t = (f(x + ax[0] * E, y + ax[1] * E, z + ax[2] * E) - f(x - ax[0] * E, y - ax[1] * E, z - ax[2] * E)) / (2 * E), u = Math.min(1, Math.abs(t) * fs); return d / Math.sqrt(1 - u * u + t * t) - rho; };
      return this._add(bone, g, c, Math.sqrt(l2) / 2 + Math.max(r1, r2) + rho, color, o);
    }
    return this._add(bone, f, c, Math.sqrt(l2) / 2 + Math.max(r1, r2), color, o);
  }
  // nokta dizisinden zincir; bones: tek isim ya da dizi
  chain(bones, pts, rs, color, o = {}) { for (let i = 0; i < pts.length - 1; i++) this.cap(Array.isArray(bones) ? bones[Math.min(i, bones.length - 1)] : bones, pts[i], pts[i + 1], rs[i], rs[i + 1], Array.isArray(color) ? color[Math.min(i, color.length - 1)] : color, o); return this; }
  torus(bone, c, R, r, color, o = {}) {
    const m = o.rot ? rotM(o.rot) : null, sy = o.sy || 1;
    return this._add(bone, (x, y, z) => {
      x -= c[0]; y -= c[1]; z -= c[2]; if (m) { const a = m[0] * x + m[3] * y + m[6] * z, b = m[1] * x + m[4] * y + m[7] * z, d = m[2] * x + m[5] * y + m[8] * z; x = a; y = b; z = d; }
      const q = Math.sqrt(x * x + z * z) - R; y /= sy; return Math.sqrt(q * q + y * y) - r;
    }, c, R + r * Math.max(1, sy), color, o);
  }
  box(bone, c, h, rad, color, o = {}) {
    const m = o.rot ? rotM(o.rot) : null;
    return this._add(bone, (x, y, z) => {
      x -= c[0]; y -= c[1]; z -= c[2]; if (m) { const a = m[0] * x + m[3] * y + m[6] * z, b = m[1] * x + m[4] * y + m[7] * z, d = m[2] * x + m[5] * y + m[8] * z; x = a; y = b; z = d; }
      if (o.taper) { const t = 1 + o.taper * (y / h[1]); x /= t; z /= t; }
      const qx = Math.abs(x) - h[0] + rad, qy = Math.abs(y) - h[1] + rad, qz = Math.abs(z) - h[2] + rad;
      return len(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - rad;
    }, c, len(...h) * (1 + Math.abs(o.taper || 0)), color, o);
  }
  // Boya: geometriyi etkilemez. shape = son eklenecek primitif gibi
  paint(kind, args, color, o = {}) { const n = this.cur.prims.length; this[kind](this.bones[0].name, ...args, color, o); const p = this.cur.prims.splice(n); for (const q of p) { q.part = o.part === undefined ? this.cur.name : o.part; this.paints.push(q); } return this; }
  // serbest boya fonksiyonu: (x,y,z,col,em)->undefined | [r,g,b,mix,em?]
  tint(fn, part) { this.paints.push({ fn, part: part === undefined ? this.cur.name : part }); return this; }
  // İnce yüzey: P(u,v)->nokta, col(u,v)->hex|rgb, th(u,v) yarı kalınlık, bone: ad ya da (u,v)->[[ad,ağırlık],..]
  sheet(bone, nu, nv, P, col, o = {}) { this.sheets.push({ bone, nu, nv, P, col, o, part: this.cur.name }); return this; }
  leaf(bone, base, dir, L, w, th, c, o = {}) {
    const d = v.norm(dir), up = o.up || [0, 1, 0]; let x = v.cross(up, d); if (v.len(x) < .02) x = v.cross([0, 0, 1], d); x = v.norm(x); const n = v.cross(d, x), cu = o.curve || 0, w0 = o.w0 ?? .38, cup = o.cup ?? .1;
    const hw = o.tip ? t => { const a = t < .5 ? w0 + (1 - w0) * Math.sin(t * Math.PI) : 1 - ((t - .5) / .5) ** (o.tip > 1 ? 1.35 : 1.7); return Math.max(a, .02); } : t => { const a = Math.min(1, w0 + (1 - w0) * Math.sin(Math.min(1, t / .62) * Math.PI / 2)), b = t > .62 ? Math.sqrt(Math.max(0, 1 - ((t - .62) / .385) ** 2)) : 1; return Math.max(a * b, .02); };
    return this.sheet(bone, 5, 9, (u, t) => { const k = u * 2 - 1, q = hw(t) * w * .5; let p = v.add(base, v.add(v.mul(d, L * (t + (o.tip ? 0 : -.05 * k * k * t))), v.mul(n, cu * t * t * L + cup * w * k * k * (o.cupS || 1)))); return v.add(p, v.mul(x, k * q)); }, (u, t) => o.cf ? o.cf(t, u) : c, { th: (u, t) => { const k = u * 2 - 1; return Math.max(w * th * .3, .007) * Math.sqrt(Math.max(0, 1 - k * k)) * Math.sqrt(Math.max(0, Math.min(1, (1 - t) * 5))); }, em: o.em, gl: o.gl, vein: o.vein });
  }
  mirror(f) { f(1, 'L'); f(-1, 'R'); return this; }
  decal(kind, bone, c, n, w, h, o = {}) { this.decals.push({ kind, bone: this.bi(bone), c, n: v.norm(n), w, h, o }); return this; }
}

export function evalPart(part, x, y, z) {
  let d = 1e9; const P = part.prims;
  for (let i = 0; i < P.length; i++) {
    const p = P[i]; const dx = x - p.c[0], dy = y - p.c[1], dz = z - p.c[2]; const lb = Math.sqrt(dx * dx + dy * dy + dz * dz) - p.br;
    if (p.neg) { if (lb > p.k) continue; const e = -p.d(x, y, z), k = p.k; if (k > 0) { const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.max(d, e) + h * h * k * .25; } else d = Math.max(d, e); continue; }
    if (lb > d + p.k) continue;
    const e = p.d(x, y, z), k = p.k; if (k > 0) { const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k * .25; } else d = Math.min(d, e);
  }
  return d;
}
function evalAll(m, x, y, z) { let d = 1e9; for (const p of m.parts) if (p.prims.length && !p.o.noAO) d = Math.min(d, evalPart(p, x, y, z)); return d; }
export const grad = (f, x, y, z, e = 0.004) => { const gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e), l = len(gx, gy, gz) || 1; return [gx / l, gy / l, gz / l]; };

export function meshPart(m, part, cellMul) {
  const cell = part.cell * cellMul, P = part.prims; if (!P.length) return null;
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (const p of P) if (!p.neg) for (let a = 0; a < 3; a++) { mn[a] = Math.min(mn[a], p.c[a] - p.br - p.k * .3); mx[a] = Math.max(mx[a], p.c[a] + p.br + p.k * .3); }
  if (part.o.floor !== undefined) mn[1] = Math.max(mn[1], part.o.floor - cell * 2);
  const o = mn.map(a => a - cell * 1.6), n = mx.map((a, i) => Math.ceil((a - o[i]) / cell) + 3), f = (x, y, z) => evalPart(part, x, y, z);
  const [nx, ny, nz] = n, F = new Float32Array(nx * ny * nz);
  // kaba atlama: 4'lük bloklarda uzaksa doldur
  const B = 4; for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const cx = o[0] + (i + B / 2) * cell, cy = o[1] + (j + B / 2) * cell, cz = o[2] + (k + B / 2) * cell, d = f(cx, cy, cz), far = Math.abs(d) > cell * B * 1.9 + .02;
    for (let kk = k; kk < Math.min(k + B, nz); kk++) for (let jj = j; jj < Math.min(j + B, ny); jj++) for (let ii = i; ii < Math.min(i + B, nx); ii++) F[ii + nx * (jj + ny * kk)] = far ? d : f(o[0] + ii * cell, o[1] + jj * cell, o[2] + kk * cell);
  }
  const idx = new Int32Array(nx * ny * nz).fill(-1), V = [], T = [];
  const at = (i, j, k) => F[i + nx * (j + ny * k)];
  const E = [[0, 0, 0, 1, 0, 0], [0, 1, 0, 1, 1, 0], [0, 0, 1, 1, 0, 1], [0, 1, 1, 1, 1, 1], [0, 0, 0, 0, 1, 0], [1, 0, 0, 1, 1, 0], [0, 0, 1, 0, 1, 1], [1, 0, 1, 1, 1, 1], [0, 0, 0, 0, 0, 1], [1, 0, 0, 1, 0, 1], [0, 1, 0, 0, 1, 1], [1, 1, 0, 1, 1, 1]];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let s = 0; for (let c = 0; c < 8; c++) if (at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2)) < 0) s++;
    if (s === 0 || s === 8) continue;
    let x = 0, y = 0, z = 0, c = 0;
    for (const e of E) { const a = at(i + e[0], j + e[1], k + e[2]), b = at(i + e[3], j + e[4], k + e[5]); if ((a < 0) !== (b < 0)) { const t = a / (a - b); x += e[0] + (e[3] - e[0]) * t; y += e[1] + (e[4] - e[1]) * t; z += e[2] + (e[5] - e[2]) * t; c++; } }
    idx[i + nx * (j + ny * k)] = V.length; V.push([o[0] + (i + x / c) * cell, o[1] + (j + y / c) * cell, o[2] + (k + z / c) * cell]);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; const ab = (p, q) => { const A = V[p], B = V[q]; return (A[0] - B[0]) ** 2 + (A[1] - B[1]) ** 2 + (A[2] - B[2]) ** 2; }; const t = ab(a, c) <= ab(b, d) ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]; for (const q of t) T.push(flip ? [q[0], q[2], q[1]] : q); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const a = at(i, j, k) < 0, I = (x, y, z) => idx[x + nx * (y + ny * z)];
    if (a !== at(i + 1, j, k) < 0) quad(I(i, j - 1, k - 1), I(i, j, k - 1), I(i, j, k), I(i, j - 1, k), !a);
    if (a !== at(i, j + 1, k) < 0) quad(I(i - 1, j, k - 1), I(i - 1, j, k), I(i, j, k), I(i, j, k - 1), !a);
    if (a !== at(i, j, k + 1) < 0) quad(I(i - 1, j - 1, k), I(i, j - 1, k), I(i, j, k), I(i - 1, j, k), !a);
  }
  const N = V.map(p => { for (let it = 0; it < 2; it++) { const d = f(...p); if (Math.abs(d) > cell) break; const g = grad(f, ...p); p[0] -= g[0] * d * .9; p[1] -= g[1] * d * .9; p[2] -= g[2] * d * .9; } return grad(f, ...p); });
  return { V, N, T };
}

/** azAO: yalnız renk istenince (doku pişirirken) gölge hesabını atla */
export function shade(m, part, p, n, azAO) {
  const P = part.prims, ds = P.map(q => q.neg ? 1e9 : q.d(...p)), dm = Math.min(...ds);
  // renk
  let r = 0, g = 0, b = 0, em = 0, gl = 0, W = 0;
  P.forEach((q, i) => { if (q.neg) return; const w = Math.exp(-(ds[i] - dm) / q.cs); if (w < .004) return; let c = q.col; if (q.col2) { const G = q.grad, t = clamp((v.dot(v.sub(p, G[0]), v.sub(G[1], G[0]))) / v.dot(v.sub(G[1], G[0]), v.sub(G[1], G[0])), 0, 1); c = v.lerp(q.col, q.col2, t * t * (3 - 2 * t)); } r += c[0] * w; g += c[1] * w; b += c[2] * w; em += q.em * w; gl += q.gl * w; W += w; });
  let col = [r / W, g / W, b / W]; em /= W; gl /= W;
  for (const q of m.paints) {
    if (q.part !== null && q.part !== part.name) continue;
    if (q.fn) { const c = q.fn(p[0], p[1], p[2], col, n); if (c) { col = v.lerp(col, c, clamp(c[3] ?? 1, 0, 1)); if (c[4] !== undefined) em = em + (c[4] - em) * clamp(c[3] ?? 1, 0, 1); } continue; }
    const d = q.d(...p), t = clamp(.5 - d / (2 * q.soft), 0, 1), s = t * t * (3 - 2 * t); if (s > 0) { col = v.lerp(col, q.col, s); em += (q.em - em) * s; gl += (q.gl - gl) * s; }
  }
  // kemik ağırlıkları
  const bw = new Map(), ks = part.o.ks || .045; P.forEach((q, i) => { if (q.neg) return; const w = Math.exp(-(ds[i] - dm) / ks); if (w > .02) bw.set(q.b, Math.max(bw.get(q.b) || 0, w)); });
  let bs = [...bw].sort((a, b) => b[1] - a[1]).slice(0, 2); const bt = bs.reduce((s, b) => s + b[1], 0); bs = bs.map(b => [b[0], b[1] / bt]);
  if (azAO) return { col, em, gl, bs, ao: 1, ds };
  // AO
  let ao = 1; let occ = 0; for (const [h, w] of [[.04, .3], [.1, .3], [.2, .25], [.36, .2]]) { const d = evalAll(m, p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h); occ += w * clamp((h - d) / h, 0, 1); }
  ao = clamp(1 - occ * .95, .15, 1);
  return { col, em, gl, bs, ao, ds };
}

export function bake(m, cellMul = 1) {
  const pos = [], nor = [], col = [], aux = [], si = [], sw = [], idx = [];
  for (const part of m.parts) {
    const g = meshPart(m, part, cellMul); if (!g) continue; const base = pos.length / 3;
    g.V.forEach((p, i) => {
      const n = g.N[i], s = shade(m, part, p, n); pos.push(...p); nor.push(...n); col.push(...s.col.map(c => clamp(c, 0, 1)), clamp(s.em, 0, 1)); aux.push(s.ao, clamp(s.gl, 0, 1), 0, 0);
      const b = [...s.bs]; while (b.length < 4) b.push([0, 0]); si.push(...b.map(x => x[0])); let q = b.map(x => Math.round(x[1] * 255)); q[0] += 255 - q.reduce((a, c) => a + c, 0); sw.push(...q);
    });
    for (const t of g.T) idx.push(base + t[0], base + t[1], base + t[2]);
  }
  for (const sh of m.sheets) {
    const nu = cellMul > 1.5 ? Math.max(3, Math.ceil(sh.nu * .6)) : sh.nu, nv = cellMul > 1.5 ? Math.max(4, Math.ceil(sh.nv * .55)) : sh.nv, { P, o } = sh, th = o.th || (() => .008), E = .012, cu = o.closed;
    const nrm = (u, w) => { const a = v.sub(P(Math.min(1, u + E), w), P(Math.max(0, u - E), w)), b = v.sub(P(u, Math.min(1, w + E)), P(u, Math.max(0, w - E))); let n = v.cross(a, b); const l = v.len(n); if (l < 1e-9) return null; return v.mul(n, 1 / l); };
    for (const sd of [1, -1]) {
      const base = pos.length / 3, Q = (u, w) => { const n = nrm(u, w) || nrm(Math.min(.97, Math.max(.03, u)), Math.min(.97, Math.max(.03, w))) || [0, 1, 0]; return v.add(P(u, w), v.mul(n, sd * th(u, w))); };
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const u = i / (nu - 1), w = j / (nv - 1), p = Q(u, w); const u2 = Math.min(.985, Math.max(.015, u)), w2 = Math.min(.985, Math.max(.015, w)), a = v.sub(Q(Math.min(1, u2 + E), w2), Q(Math.max(0, u2 - E), w2)), b = v.sub(Q(u2, Math.min(1, w2 + E)), Q(u2, Math.max(0, w2 - E))); let n = v.norm(v.mul(v.cross(a, b), sd)); if (!isFinite(n[0])) n = [0, 1, 0];
        let c = sh.col(u, w), em = o.em || 0; if (typeof c === 'string') c = hex(c); if (c[3] !== undefined) em = c[3]; pos.push(...p); nor.push(...n); col.push(c[0], c[1], c[2], em);
        let occ = 0; for (const [h, k] of [[.05, .4], [.13, .35], [.28, .25]]) { const e = evalAll(m, p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h); occ += k * clamp((h - e) / h, 0, 1); } aux.push(clamp(1 - occ * .9, .2, 1), o.gl || 0, 0, 0);
        const bs = (typeof sh.bone === 'string' ? [[sh.bone, 1]] : sh.bone(u, w)).slice(0, 2); const tot = bs.reduce((q, x) => q + x[1], 0), q0 = Math.round(bs[0][1] / tot * 255); si.push(m.bi(bs[0][0]), bs[1] ? m.bi(bs[1][0]) : 0, 0, 0); sw.push(q0, 255 - q0, 0, 0);
      }
      for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) { const a = base + j * nu + i, b = a + 1, c = a + nu, d = c + 1; if (sd > 0) idx.push(a, b, d, a, d, c); else idx.push(a, d, b, a, c, d); }
    }
  }
  return { name: m.name, bones: m.bones, meta: m.meta, pos, nor, col, aux, si, sw, idx, decal: yuzler(m, cellMul) };
}
/** göz, ağız, burun çıkartmaları: yüzeye oturan küçük ağlar */
export function yuzler(m, cellMul = 1) {
  const dp = [], dn = [], du = [], dk = [], db = [], di = []; const f = (x, y, z) => { let d = 1e9; for (const p of m.parts) if (p.prims.length && !p.o.noDecal) d = Math.min(d, evalPart(p, x, y, z)); return d; };
  const kinds = [];
  for (const d of m.decals) {
    const G = cellMul > 1.5 ? 5 : 11; let up = d.o.up || [0, 1, 0], R = v.norm(v.cross(up, d.n)); up = v.cross(d.n, R); if (d.o.roll) { const a = d.o.roll * Math.PI / 180, R2 = v.add(v.mul(R, Math.cos(a)), v.mul(up, Math.sin(a))); up = v.cross(d.n, R2); R = R2; }
    let ki = kinds.indexOf(d.kind); if (ki < 0) ki = kinds.push(d.kind) - 1; const base = dp.length / 3;
    for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) {
      const u = i / (G - 1), w = j / (G - 1), q = v.add(d.c, v.add(v.mul(R, (u - .5) * d.w), v.mul(up, (w - .5) * d.h))); let t = .4, hit = false, pt;
      for (let s = 0; s < 80; s++) { pt = v.add(q, v.mul(d.n, t)); const e = f(...pt); if (e < .0008) { hit = true; break; } t -= e * .8; if (t < -.5) break; }
      if (!hit) pt = v.add(q, v.mul(d.n, -.03)); const gn = hit ? grad(f, ...pt) : d.n; pt = v.add(pt, v.mul(gn, d.o.lift ?? .006));
      dp.push(...pt); dn.push(...gn); du.push(d.o.flip ? 1 - u : u, w); dk.push(ki); db.push(d.bone);
    }
    for (let j = 0; j < G - 1; j++) for (let i = 0; i < G - 1; i++) { const a = base + j * G + i; di.push(a, a + 1, a + G + 1, a, a + G + 1, a + G); }
  }
  return { pos: dp, nor: dn, uv: du, kind: dk, bone: db, idx: di, kinds };
}

// ---- paketleme ----
/** Her model kendi başına sıkıştırılır: bellekte küçük durur, gerektiğinde tek tek açılır */
export function pack(baked) {
  const head = [], out = []; let bufs = [], off = 0, at = 0;
  const put = (ta) => { const pad = (4 - off % 4) % 4; if (pad) { bufs.push(Buffer.alloc(pad)); off += pad; } const b = Buffer.from(ta.buffer, ta.byteOffset, ta.byteLength), o = off; bufs.push(b); off += b.length; return [o, ta.length]; };
  for (const b of baked) {
    let S = 0; for (const p of [...b.pos, ...b.decal.pos]) S = Math.max(S, Math.abs(p)); S *= 1.0001; const q16 = a => Int16Array.from(a, x => Math.round(x / S * 32767)), q8 = a => Int8Array.from(a, x => Math.round(clamp(x, -1, 1) * 127)), u8 = a => Uint8Array.from(a, x => Math.round(clamp(x, 0, 1) * 255));
    bufs = []; off = 0; const nv = b.pos.length / 3; let y0 = 1e9, y1 = -1e9, r = 0; for (let i = 0; i < nv; i++) { y0 = Math.min(y0, b.pos[i * 3 + 1]); y1 = Math.max(y1, b.pos[i * 3 + 1]); r = Math.max(r, Math.hypot(b.pos[i * 3], b.pos[i * 3 + 2])); }
    const two = a => Uint8Array.from({ length: nv * 2 }, (_, i) => a[(i >> 1) * 4 + (i & 1)]);
    const pl = (a, st, bytes) => { const n = a.length / st, o = new Uint8Array(a.length * bytes); for (let c = 0; c < st; c++) { let pr = 0; for (let i = 0; i < n; i++) { const d = a[i * st + c] - pr; pr = a[i * st + c]; if (bytes === 1) o[c * n + i] = d & 255; else { const z = ((d << 1) ^ (d >> 31)) & 0x1ffff; if (z > 65535) throw new Error('delta'); o[c * 2 * n + i] = z & 255; o[(c * 2 + 1) * n + i] = z >> 8; } } } return o; };
    const ix = a => { const o = []; let pr = 0; for (const x of a) { let d = x - pr; pr = x; d = d < 0 ? -d * 2 - 1 : d * 2; while (d > 127) { o.push(d & 127 | 128); d >>>= 7; } o.push(d); } return Uint8Array.from(o); };
    /* adım: konum 4/16383 (1,5 m'lik modelde 0,3 mm), normal 2/127; gözle ayırt edilmez, dosyayı küçültür */ const ad = b.name.endsWith('@lo') ? 8 : 4, q15 = a => Int16Array.from(a, x => Math.round(x / S * 16383 / ad) * ad), n8 = a => Int8Array.from(a, x => Math.max(-126, Math.min(126, Math.round(x * 63.5) * 2))); void q16;
    head.push({ n: b.name, S: +S.toFixed(5), bones: b.bones.map(x => [x.name, x.parent, ...x.pos.map(c => +c.toFixed(4))]), meta: b.meta, bb: [y0, y1, r].map(x => +x.toFixed(3)), nv, ni: b.idx.length,
      p: put(pl(q15(b.pos), 3, 2)), nn: put(pl(n8(b.nor), 3, 1)), c: put(pl(u8(b.col), 4, 1)), a: put(pl(u8(b.aux.filter((_, i) => i % 4 < 2)), 2, 1)), si: put(pl(two(b.si), 2, 1)), sw: put(pl(two(b.sw), 2, 1)), i: put(ix(b.idx)),
      d: b.decal.pos.length ? { nv: b.decal.kind.length, ni: b.decal.idx.length, p: put(pl(q15(b.decal.pos), 3, 2)), nn: put(pl(n8(b.decal.nor), 3, 1)), uv: put(pl(Uint8Array.from(b.decal.uv, x => Math.round(x * 255)), 2, 1)), k: put(Uint8Array.from(b.decal.kind)), b: put(Uint8Array.from(b.decal.bone)), i: put(ix(b.decal.idx)), kinds: b.decal.kinds } : null,
      /* yenilenen modeller: kaplama yeri, tüy (boy, yön), renk ve kabartma görseli */ ...(b.t ? { t: { uv: put(pl(Int16Array.from(b.t.uv, x => Math.round(clamp(x, 0, 1) * 32767)), 2, 2)), f: put(pl(Uint8Array.from(b.t.kurk), 4, 1)), r: put(new Uint8Array(Buffer.from(b.t.renk, 'base64'))), k: put(new Uint8Array(Buffer.from(b.t.kab, 'base64'))), tb: b.t.tb } } : {}) });
    const rw = Buffer.concat(bufs), z = deflateRawSync(rw, { level: 9 }); head[head.length - 1].z = [at, z.length, rw.length]; out.push(z); at += z.length;
  }
  const j = Buffer.from(JSON.stringify(head)), jl = Buffer.alloc(8); jl.write('YRN2', 0); const jp = Buffer.concat([j, Buffer.alloc((4 - j.length % 4) % 4, 32)]); jl.writeUInt32LE(jp.length, 4);
  return Buffer.concat([jl, jp, ...out]);
}
