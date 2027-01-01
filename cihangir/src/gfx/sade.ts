/** Uzak görünüm ve gölge için sade modeller: köşe tamponu ortaktır, yalnızca daha kısa bir üçgen dizini üretilir */
import * as T from 'three';
import type { Model } from './assets';
/** yaprak dokuları (OBJ_FS): saydam kartlar parça parça olsa da birlikte bir çalı eder, atılmaz */
const yaprak = (k: number) => k >= 44 && k < 52;
function yap(m: Model, out: number[], n: number): Model {
  const index = new T.BufferAttribute(n > 65535 ? new Uint32Array(out) : new Uint16Array(out), 1), geo = new T.InstancedBufferGeometry(); geo.setIndex(index); for (const a in m.attrs) geo.setAttribute(a, m.attrs[a]); return { ...m, name: m.name + '~', geo, index };
}
/** modelin ayrı parçalarını bulur: köşe -> parça. kat: aynı noktadaki köşeler birleşir (kutu tek parça sayılır), yoksa her yüz ayrı parçadır */
function parcalar(m: Model, kat = true): Int32Array {
  const P = m.attrs.aP.array as Int16Array, I = m.index.array, n = P.length / 4, par = new Int32Array(n), at = new Map<number, number>(); const find = (a: number) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; };
  if (!kat) for (let i = 0; i < n; i++) par[i] = i; else for (let i = 0; i < n; i++) { const o = i * 4, k = ((P[o] + 32768) * 65536 + P[o + 1] + 32768) * 65536 + P[o + 2] + 32768; const r = at.get(k); if (r === undefined) { at.set(k, i); par[i] = i; } else par[i] = r; }
  for (let i = 0; i < I.length; i += 3) { const a = find(I[i]); par[find(I[i + 1])] = a; par[find(I[i + 2])] = a; } for (let i = 0; i < n; i++) par[i] = find(i); return par;
}
/** bina: boyu e'den küçük parçalar (çivi, mandal, taş kırığı) atılır. kat = false: uzun parçaların küçük uçları da atılır, yalnız gölge için */
export function ufaksiz(m: Model, e: number, kat: boolean): Model {
  const P = m.attrs.aP.array as Int16Array, X = m.attrs.aX.array as Uint8Array, I = m.index.array, n = P.length / 4, C = parcalar(m, kat), B = new Float32Array(n * 6), q = e / m.scale; for (let i = 0; i < n; i++) { B[i * 6] = B[i * 6 + 1] = B[i * 6 + 2] = 9e9; B[i * 6 + 3] = B[i * 6 + 4] = B[i * 6 + 5] = -9e9; }
  for (let i = 0; i < n; i++) { const c = C[i] * 6; for (let k = 0; k < 3; k++) { const v = P[i * 4 + k]; if (v < B[c + k]) B[c + k] = v; if (v > B[c + 3 + k]) B[c + 3 + k] = v; } }
  const out: number[] = []; for (let i = 0; i < I.length; i += 3) { const c = C[I[i]] * 6; if (yaprak(X[I[i] * 4]) || Math.max(B[c + 3] - B[c], B[c + 4] - B[c + 1], B[c + 5] - B[c + 2]) >= q) out.push(I[i], I[i + 1], I[i + 2]); } return yap(m, out, n);
}
/** birlik: köşeler ızgarada birleşir (kemiği, kumaşı ve rengi aynı olanlar). Birleşince kaybolacak ince parçalar (mızrak, kılıç, yay) aynen kalır; e'den küçükler atılır */
export function kaba(m: Model, cell: number, e: number): Model {
  m = { ...ufaksiz(m, e, true), name: m.name };
  const P = m.attrs.aP.array as Int16Array, N = m.attrs.aN.array as Int8Array, K = m.attrs.aC.array as Uint8Array, L = (o: number) => (K[o] + K[o + 1] * 2 + K[o + 2]) >> 2, X = m.attrs.aX.array as Uint8Array, I = m.index.array, n = P.length / 4, C = parcalar(m), c = cell / m.scale, rep = new Map<number, number>(), to = new Uint32Array(n), a0 = new Float32Array(n), a1 = new Float32Array(n);
  for (let i = 0; i < n; i++) { const o = i * 4; if (X[o] > 63) { /* armalı bayrak: ön ve arka yüzü birleşmez */ to[i] = i; continue; } const w = P[o + 3], k = ((((Math.round(P[o] / c) + 128) * 256 + Math.round(P[o + 1] / c) + 128) * 256 + Math.round(P[o + 2] / c) + 128) * 128 + X[o]) * 256 + (w < 128 ? X[o + 3] : X[o + 2]) + (N[o + 3] > 40 ? .5 : 0) + (L(o) >> 6) * .125; let r = rep.get(k); if (r === undefined) rep.set(k, r = i); to[i] = r; }
  const al = (a: number, b: number, d: number) => { a *= 4; b *= 4; d *= 4; const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[d] - P[a], vy = P[d + 1] - P[a + 1], vz = P[d + 2] - P[a + 2]; return Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx); };
  for (let i = 0; i < I.length; i += 3) { const k = C[I[i]]; a0[k] += al(I[i], I[i + 1], I[i + 2]); a1[k] += al(to[I[i]], to[I[i + 1]], to[I[i + 2]]); }
  const out: number[] = [], seen = new Set<number>(); for (let i = 0; i < I.length; i += 3) { const k = C[I[i]]; if (a1[k] < a0[k] * .4) { out.push(I[i], I[i + 1], I[i + 2]); continue; } const a = to[I[i]], b = to[I[i + 1]], d = to[I[i + 2]]; if (a === b || b === d || a === d) continue; const lo = Math.min(a, b, d), hi = Math.max(a, b, d), h = (lo * n + (a + b + d - lo - hi)) * n + hi; if (seen.has(h)) continue; seen.add(h); out.push(a, b, d); }
  return yap(m, out, n);
}
/** yalnız gölge ve silüet için: ekranda birkaç noktadır, gövde daha iri ızgarada birleşir, ince uzun parçalar (mızrak, kılıç, yay) yine kaybolmaz */
export function golgelik(m: Model): Model {
  const c = kaba(m, .17, .12); return c.index.count < m.index.count ? c : m;
}
