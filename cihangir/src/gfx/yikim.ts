/** Yanan ve yıkılan binalar: alevin çıkacağı yerler ve binanın çökerken ayrılacağı parçalar modelin kendisinden çıkarılır */
import * as T from 'three';
import type { Model } from './assets';
/** alev noktası: yer, duvarda mı (yoksa çatıda) */ export type Nokta = { x: number; y: number; z: number; d: boolean };
const NK = new WeakMap<Model, Nokta[]>(), KR = new WeakMap<Model, Model>();
/** tekrarlanabilir rastgele sayı */
const rast = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
/** çatının üstünde ve kameraya bakan duvarlarda, birbirinden uzak en çok 14 nokta; ilk sıradakiler önce tutuşur */
export function noktalar(m: Model): Nokta[] {
  let L = NK.get(m); if (L) return L; const P = m.attrs.aP.array as Int16Array, I = m.index.array, s = m.scale, H = m.max[1], N = 14, x0 = m.min[0], z0 = m.min[2], sx = (m.max[0] - x0) / N, sz = (m.max[2] - z0) / N; const top = new Float32Array(N * N).fill(-1), ex = new Float32Array(N).fill(-9), ez = new Float32Array(N).fill(-9);
  for (let i = 0; i < I.length; i += 3) {
    const a = I[i] * 4, b = I[i + 1] * 4, c = I[i + 2] * 4, ax = P[a] * s, ay = P[a + 1] * s, az = P[a + 2] * s, bx = P[b] * s - ax, by = P[b + 1] * s - ay, bz = P[b + 2] * s - az, cx = P[c] * s - ax, cy = P[c + 1] * s - ay, cz = P[c + 2] * s - az; const n = Math.min(9, 1 + Math.ceil(Math.max(Math.abs(bx), Math.abs(bz), Math.abs(cx), Math.abs(cz), Math.abs(by), Math.abs(cy)) / Math.min(sx, sz) * .8));
    for (let j = 0; j <= n; j++) for (let k = 0; k <= n - j; k++) { const u = j / n, v = k / n, x = ax + bx * u + cx * v, y = ay + by * u + cy * v, z = az + bz * u + cz * v, X = Math.min(N - 1, (x - x0) / sx | 0), Z = Math.min(N - 1, (z - z0) / sz | 0); if (y > top[Z * N + X]) top[Z * N + X] = y; if (y > H * .22 && y < H * .5) { if (x > ex[Z]) ex[Z] = x; if (z > ez[X]) ez[X] = z; } }
  }
  const r = rast(977 + I.length), C: (Nokta & { o: number })[] = []; let mx = 0; for (const t of top) mx += Math.max(0, t); mx /= N * N;
  for (let Z = 1; Z < N - 1; Z++) for (let X = 1; X < N - 1; X++) { const y = top[Z * N + X]; let k = 0; /* direk, bayrak, sivri uç değil, geniş bir yüzey olsun */ for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (Math.abs(top[(Z + a) * N + X + b] - y) < (sx + sz) * .95) k++; if (k > 5 && y > Math.max(.5, mx * .75)) C.push({ x: x0 + (X + .5) * sx, y: y - .05, z: z0 + (Z + .5) * sz, d: false, o: r() + (y > H * .8 ? .35 : 0) }); }
  const duz = (e: Float32Array, i: number) => e[i] > 0 && Math.abs(e[i] - e[i - 1]) < .35 && Math.abs(e[i] - e[i + 1]) < .35; for (let i = 2; i < N - 2; i++) { if (duz(ex, i)) C.push({ x: ex[i] + .03, y: H * (.2 + r() * .12), z: z0 + (i + .5) * sz, d: true, o: .25 + r() }); if (duz(ez, i)) C.push({ x: x0 + (i + .5) * sx, y: H * (.2 + r() * .12), z: ez[i] + .03, d: true, o: .25 + r() }); }
  C.sort((a, b) => a.o - b.o); L = []; for (let g = Math.max(.75, (sx + sz) * N * .15); L.length < 14 && g > .2; g *= .8) for (const c of C) { if (L.length >= 14) break; if (L.every(q => Math.hypot(q.x - c.x, (q.y - c.y) * .7, q.z - c.z) > g)) L.push({ x: c.x, y: c.y, z: c.z, d: c.d }); }
  NK.set(m, L); return L;
}
const AT: [string, number][] = [['aP', 4], ['aN', 4], ['aU', 2], ['aC', 4], ['aX', 4]];
/** Modeli parçalarına ayırır. Kirişler, kapılar, tahtalar zaten ayrı parçadır; büyük duvar ve çatı levhaları kabaca .7 birimlik kırıklara bölünür.
 *  Her köşeye parçasının dönme merkezi ve tohumu (aK) yazılır; düşüşü köşe gölgelendiricisi hesaplar (OBJ_VS, KIR). */
export function kirik(m: Model): Model {
  let K = KR.get(m); if (K) return K; const I = m.index.array, P = m.attrs.aP.array as Int16Array, n = P.length / 4, s = m.scale, par = new Int32Array(n); for (let i = 0; i < n; i++) par[i] = i;
  const find = (a: number) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }; for (let i = 0; i < I.length; i += 3) { const a = find(I[i]); par[find(I[i + 1])] = a; par[find(I[i + 2])] = a; }
  // parça başına kutu ve alan
  const box = new Map<number, number[]>(); for (let i = 0; i < I.length; i += 3) { const r = find(I[i]); let b = box.get(r); if (!b) box.set(r, b = [9e9, 9e9, 9e9, -9e9, -9e9, -9e9, 0]); for (let k = 0; k < 3; k++) for (let c = 0; c < 3; c++) { const v = P[I[i + k] * 4 + c]; if (v < b[c]) b[c] = v; if (v > b[c + 3]) b[c + 3] = v; } const a = I[i] * 4, q = I[i + 1] * 4, w = I[i + 2] * 4, ux = P[q] - P[a], uy = P[q + 1] - P[a + 1], uz = P[q + 2] - P[a + 2], vx = P[w] - P[a], vy = P[w + 1] - P[a + 1], vz = P[w + 2] - P[a + 2]; b[6] += Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) * .5 * s * s; }
  const src = AT.map(([k]) => m.attrs[k].array as ArrayLike<number>), out: number[][] = AT.map(() => []), aK: number[] = [], idx: number[] = []; const rnd = rast(4241 + n);
  const seen = new Map<number, number>(); /* kırılmayan parçaların köşeleri aynen geçer */
  const put = (V: number[][], k: number[]) => { const i = aK.length / 4; for (let a = 0; a < AT.length; a++) for (let c = 0; c < AT[a][1]; c++) out[a].push(V[a][c]); aK.push(...k); return i; };
  const vert = (i: number) => AT.map(([, c], a) => Array.from({ length: c }, (_, k) => src[a][i * c + k]));
  const mid = (A: number[][], B: number[][]) => A.map((v, a) => v.map((x, c) => a === 4 || (a === 0 && c === 3) ? x : Math.round((x + B[a][c]) / 2)));
  const key = new Map<number, number[]>(); for (const [r, b] of box) { const e = Math.max(b[3] - b[0], b[4] - b[1], b[5] - b[2]) * s; if (e < .09) continue; key.set(r, [Math.round((b[0] + b[3]) / 2), Math.round((b[1] + b[4]) / 2), Math.round((b[2] + b[5]) / 2), Math.floor(rnd() * 255) + 256 * Math.min(120, Math.round(e * 30))]); }
  const cells = new Map<string, { k: number[]; n: number; v: number[] }>(), cut = .72 / s;
  const shard = (r: number, A: number[][], B: number[][], C: number[][], d: number) => {
    const L = (U: number[][], V: number[][]) => Math.hypot(U[0][0] - V[0][0], U[0][1] - V[0][1], U[0][2] - V[0][2]), ab = L(A, B), bc = L(B, C), ca = L(C, A), M = Math.max(ab, bc, ca);
    if (M > cut && d < 9) { if (M === ab) { const q = mid(A, B); shard(r, A, q, C, d + 1); shard(r, q, B, C, d + 1); } else if (M === bc) { const q = mid(B, C); shard(r, A, B, q, d + 1); shard(r, A, q, C, d + 1); } else { const q = mid(C, A); shard(r, A, B, q, d + 1); shard(r, q, B, C, d + 1); } return; }
    const x = (A[0][0] + B[0][0] + C[0][0]) / 3, y = (A[0][1] + B[0][1] + C[0][1]) / 3, z = (A[0][2] + B[0][2] + C[0][2]) / 3, g = cut * .95, w = Math.sin(y / g * 2.1 + r) * .4, h = `${r},${Math.floor(x / g + w)},${Math.floor(y / g)},${Math.floor(z / g - w)}`; let c = cells.get(h); if (!c) cells.set(h, c = { k: [0, 0, 0, Math.floor(rnd() * 255) + 256 * 22], n: 0, v: [] }); c.k[0] += x; c.k[1] += y; c.k[2] += z; c.n++; for (const V of [A, B, C]) { const i = put(V, [0, 0, 0, c.k[3]]); idx.push(i); c.v.push(i); }
  };
  for (let i = 0; i < I.length; i += 3) { const r = find(I[i]), k = key.get(r); if (!k) continue; if (box.get(r)![6] > .7) { shard(r, vert(I[i]), vert(I[i + 1]), vert(I[i + 2]), 0); continue; } for (let j = 0; j < 3; j++) { const o = I[i + j]; let t = seen.get(o); if (t === undefined) seen.set(o, t = put(vert(o), k)); idx.push(t); } }
  for (const c of cells.values()) for (const i of c.v) for (let a = 0; a < 3; a++) aK[i * 4 + a] = Math.round(c.k[a] / c.n);
  const attrs: Record<string, T.BufferAttribute> = {}; AT.forEach(([k, c], a) => { const o = m.attrs[k]; attrs[k] = new T.BufferAttribute(new (o.array.constructor as any)(out[a]), c, o.normalized); }); attrs.aK = new T.BufferAttribute(new Int16Array(aK), 4);
  const index = new T.BufferAttribute(aK.length / 4 > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), 1), geo = new T.InstancedBufferGeometry(); geo.setIndex(index); for (const a in attrs) geo.setAttribute(a, attrs[a]);
  K = { ...m, name: m.name + '!', geo, index, attrs }; KR.set(m, K); return K;
}
