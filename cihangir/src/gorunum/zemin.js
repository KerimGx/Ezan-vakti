// Arazi ortak dokusu: R çimen, G kaya, B kum dalgası, A iri leke (döşenebilir, çalışma anında üretilir)
import * as T from 'three';
let _d; export function detay() {
  if (_d) return _d; const N = 256, u = new Uint8Array(N * N * 4), r = (() => { let a = 77; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; })();
  const kat = p => { const g = new Float32Array(p * p); for (let i = 0; i < p * p; i++) g[i] = r(); return (x, y) => { x = x * p / N; y = y * p / N; const i = x | 0, j = y | 0, a = x - i, b = y - j, A = a * a * (3 - 2 * a), B = b * b * (3 - 2 * b), q = (i, j) => g[(j % p) * p + i % p]; return (q(i, j) * (1 - A) + q(i + 1, j) * A) * (1 - B) + (q(i, j + 1) * (1 - A) + q(i + 1, j + 1) * A) * B; }; }, f = L => { const K = L.map(kat); return (x, y) => { let s = 0, k = .5, t = 0; for (const q of K) { s += q(x, y) * k; t += k; k *= .62; } return s / t; }; };
  const c1 = f([16, 48, 128, 256]), k1 = f([6, 14, 34, 90]), k2 = f([10, 30, 80]), s1 = f([4, 9]), l1 = f([3, 7, 15, 40]);
  const cim = new Float32Array(N * N); for (let i = 0; i < N * N; i++) cim[i] = c1(i % N, i / N | 0) * .55; for (let n = 0; n < 5200; n++) { let x = r() * N, y = r() * N; const a = -1.57 + (r() - .5) * 1.3, v = .25 + r() * .55, L = 3 + r() * 5; for (let s = 0; s < L; s++) { const q = ((y | 0) & 255) * N + ((x | 0) & 255); cim[q] = Math.max(cim[q] * .5, v * (.5 + s / L * .5)); x += Math.cos(a); y += Math.sin(a); } }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x; u[i * 4] = Math.min(255, 60 + cim[i] * 260); const w = Math.abs(k1(x, y) * 2 - 1), z = k2(x, y); u[i * 4 + 1] = Math.min(255, 70 + (w * 1.1 + z * .5) * 150); u[i * 4 + 2] = 152 + 15 * Math.sin((y + s1(x, y) * 46) / N * 6.283 * 12) + c1(y, x) * 90 - 45; u[i * 4 + 3] = l1(x, y) * 255; }
  _d = new T.DataTexture(u, N, N, T.RGBAFormat); _d.wrapS = _d.wrapT = T.RepeatWrapping; _d.minFilter = T.LinearMipmapLinearFilter; _d.magFilter = T.LinearFilter; _d.generateMipmaps = true; _d.anisotropy = 4; _d.needsUpdate = true; return _d;
}

let _e; /** zemin eğimi: RG çimen/kum, BA kaya (detay dokusundan) */
export function egim() {
  if (_e) return _e; const N = 256, D = detay().image.data, u = new Uint8Array(N * N * 4), q = (k, x, y) => D[(((y + N) % N) * N + (x + N) % N) * 4 + k], c = v => Math.max(0, Math.min(255, 128 + v)); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; u[i] = c((q(0, x - 1, y) - q(0, x + 1, y)) * .9); u[i + 1] = c((q(0, x, y - 1) - q(0, x, y + 1)) * .9); u[i + 2] = c((q(1, x - 1, y) - q(1, x + 1, y)) * 1.6); u[i + 3] = c((q(1, x, y - 1) - q(1, x, y + 1)) * 1.6); }
  _e = new T.DataTexture(u, N, N, T.RGBAFormat); _e.wrapS = _e.wrapT = T.RepeatWrapping; _e.minFilter = T.LinearMipmapLinearFilter; _e.magFilter = T.LinearFilter; _e.generateMipmaps = true; _e.anisotropy = 4; _e.needsUpdate = true; return _e;
}
let _s; /** su dalgası: RG eğim, B yükseklik, A köpük lekesi (döşenebilir) */
export function dalgaDoku() {
  if (_s) return _s; const N = 256, h = new Float32Array(N * N), u = new Uint8Array(N * N * 4), D = detay().image.data; let t = 5; const r = () => { t = (t * 16807) % 2147483647; return t / 2147483647; }, W = []; for (let i = 0; i < 26; i++) { const a = r() * 6.283, f = 2 + Math.pow(r(), 1.6) * 15; W.push([Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), r() * 6.283, 1 / Math.pow(f, 1.05)]); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let q = 0; for (const [a, b, p, g] of W) { const s = Math.sin((x * a + y * b) / N * 6.28318 + p); q += (1 - Math.abs(s)) * g * .8 + s * g * .5; } h[y * N + x] = q; } let mn = 1e9, mk = -1e9; for (const q of h) { mn = Math.min(mn, q); mk = Math.max(mk, q); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, q = (a, b) => (h[((y + b) & 255) * N + ((x + a) & 255)] - mn) / (mk - mn); u[i * 4] = Math.max(0, Math.min(255, 128 + (q(1, 0) - q(-1, 0)) * 900)); u[i * 4 + 1] = Math.max(0, Math.min(255, 128 + (q(0, 1) - q(0, -1)) * 900)); u[i * 4 + 2] = q(0, 0) * 255; u[i * 4 + 3] = D[i * 4 + 1]; }
  _s = new T.DataTexture(u, N, N, T.RGBAFormat); _s.wrapS = _s.wrapT = T.RepeatWrapping; _s.minFilter = T.LinearMipmapLinearFilter; _s.magFilter = T.LinearFilter; _s.generateMipmaps = true; _s.anisotropy = 4; _s.needsUpdate = true; return _s;
}
