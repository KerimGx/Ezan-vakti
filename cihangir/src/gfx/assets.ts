/** Doku dizileri, model paketleri ve animasyon tablosunun yüklenmesi */
import { gunzipSync } from 'three/examples/jsm/libs/fflate.module.js';
import * as T from 'three';
export interface Model { name: string; geo: T.InstancedBufferGeometry; scale: number; min: number[]; max: number[]; rig: boolean; thin: boolean; card: boolean; size: number; anchors: Record<string, number[]>; clips?: string[]; index: T.BufferAttribute; attrs: Record<string, T.BufferAttribute> }
export type Clip = { row: number; n: number; loop: boolean };
export const packs: Record<string, Record<string, Model>> = {};
export const anim = { tex: null as T.DataTexture | null, clips: {} as Record<string, Clip> };
export const tex = { matA: null as any, matN: null as any, terA: null as any, terN: null as any, arma: null as any, noise: null as any };
const base = 'gfx/';
/** sitede dosya adına sürüm eklenir: tarayıcının sakladığı eski model yeni iskeletle karışmasın */ declare const SURUM: string | undefined;
const V = typeof SURUM === 'undefined' ? '' : SURUM;
const get = async (u: string) => { const r = await fetch(base + u + V); if (!r.ok) throw new Error(u + ' ' + r.status); return r; };
/** yayın paketinde model dosyaları gzip'lidir (.binz, üçte bir boy); geliştirmede ham .bin okunur */ declare const PAKET: boolean | undefined;
const bin = async (n: string): Promise<ArrayBuffer> => {
  if (typeof PAKET === 'undefined' || !PAKET) return (await get(n + '.bin')).arrayBuffer(); const r = await get(n + '.binz');
  if (typeof DecompressionStream !== 'undefined' && r.body) return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const o = gunzipSync(new Uint8Array(await r.arrayBuffer())); return o.buffer.slice(o.byteOffset, o.byteOffset + o.byteLength) as ArrayBuffer;
};
async function arrayTex(file: string, count: number, cols: number, srgb: boolean, half: boolean, aniso: number, N = 512, ham = true) {
  const bmp = await createImageBitmap(await (await get(file)).blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
  const S = half ? N / 2 : N, data = new Uint8Array(S * S * 4 * count); const cv = document.createElement('canvas'); cv.width = cv.height = S; const cx = cv.getContext('2d', { willReadFrequently: true })!;
  for (let i = 0; i < count; i++) { cx.clearRect(0, 0, S, S); cx.drawImage(bmp, (i % cols) * N, Math.floor(i / cols) * N, N, N, 0, 0, S, S); const d = cx.getImageData(0, 0, S, S).data; if (!ham) for (let q = 0; q < d.length; q += 4) { const a = d[q + 3]; if (a < 255) { /* renk saydamlıkla çarpılı durur: küçülünce kenarı kararmaz */ const k = (a / 255) ** (1 / 2.2); d[q] *= k; d[q + 1] *= k; d[q + 2] *= k; } } data.set(d, i * S * S * 4); if (i % 6 === 5) await new Promise(r => setTimeout(r)); }
  bmp.close(); const t = new T.DataArrayTexture(data, S, S, count); t.format = T.RGBAFormat; t.type = T.UnsignedByteType; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.wrapS = t.wrapT = ham ? T.RepeatWrapping : T.ClampToEdgeWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.needsUpdate = true; t.onUpdate = () => { (t.image as any).data = null; (t.source as any).dataReady = false; }; return t;
}
/** 256² döşenebilir gürültü (bulut, köpük, çözünme) */
function noiseTex() {
  const N = 256, out = new Uint8Array(N * N * 4); let s = 1234; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let ch = 0; ch < 4; ch++) { const f = new Float32Array(N * N); for (let o = 4, a = 1; o <= 128; o *= 2, a *= .55) { const g = Float32Array.from({ length: o * o }, rnd); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const u = x / N * o, v = y / N * o, i = u | 0, j = v | 0; let p = u - i, q = v - j; p = p * p * (3 - 2 * p); q = q * q * (3 - 2 * q); const i1 = (i + 1) % o, j1 = (j + 1) % o; f[y * N + x] += a * ((g[j * o + i] * (1 - p) + g[j * o + i1] * p) * (1 - q) + (g[j1 * o + i] * (1 - p) + g[j1 * o + i1] * p) * q); } }
    let lo = 1e9, hi = -1e9; for (const v of f) { if (v < lo) lo = v; if (v > hi) hi = v; } for (let i = 0; i < f.length; i++) out[i * 4 + ch] = (f[i] - lo) / (hi - lo) * 255; }
  const t = new T.DataTexture(out, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
export async function loadCore(half: boolean, halfN: boolean, aniso: number, tick: (f: number) => void) {
  let d = 0; const w = <X>(p: Promise<X>) => p.then(x => { tick(++d / 7); return x; }); tex.noise = noiseTex();
  await Promise.all([w(arrayTex('mat_a.webp', 64, 8, true, half, aniso)).then(t => tex.matA = t), w(arrayTex('mat_n.webp', 64, 8, false, halfN, half ? 1 : 2)).then(t => tex.matN = t), w(arrayTex('ter_a.webp', 10, 5, true, half, aniso)).then(t => tex.terA = t), w(arrayTex('ter_n.webp', 10, 5, false, halfN, 1)).then(t => tex.terN = t), w(loadAnim()), w(loadPack('common')), w(arrayTex('arma.webp', 20, 10, true, half, Math.max(2, aniso), 256, false)).then(t => tex.arma = t)]);
}
/** animasyon dokusunun sayfa boyu: bazı telefonlar 2048'den uzun dokuyu açmaz, fazlası yana dizilir (gölgelendiricideki `kare` ile aynı) */
export const NB = 38, SAYFA = 2048;
async function loadAnim() {
  const [m, b] = await Promise.all([get('anim.json').then(r => r.json()), bin('anim')]); if (m.nb !== NB) throw new Error('anim'); const S = new Uint16Array(b), P = Math.ceil(m.rows / SAYFA), W = NB * 3 * P, H = P > 1 ? SAYFA : m.rows, D = new Uint16Array(W * H * 4); let o = 0;
  for (const k in m.clips) {
    const [r0, n, loop, U] = m.clips[k] as [number, number, number, number[]], E = r0 + n + loop, on = new Set(U);
    for (let r = r0; r < E; r++) { const q = ((r % SAYFA) * W + Math.floor(r / SAYFA) * NB * 3) * 4; for (let e = 0; e < NB; e++) { const d = q + e * 12; if (on.has(e)) { for (let i = 0; i < 12; i++) D[d + i] = S[o + i]; o += 12; } else D[d] = D[d + 5] = D[d + 10] = 0x3c00; } }
    anim.clips[k] = { row: r0, n, loop: !!loop };
  }
  const t = new T.DataTexture(D, W, H, T.RGBAFormat, T.HalfFloatType); t.minFilter = t.magFilter = T.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; anim.tex = t;
}
export const TREE = /^(oak|autumn|pine|birch|olive|palm|sakura|bamboo|snow)\d?$/;
/** uzak görünüm ve gölge için: köşeleri ızgarada birleştirip aynı tampon üzerinde seyrek bir dizin üretir */
function coarse(m: Model, cell: number): Model {
  const P = m.attrs.aP.array as Int16Array, N = m.attrs.aN.array as Int8Array, X = m.attrs.aX.array as Uint8Array, I = m.index.array, n = P.length / 4, c = cell / m.scale, rep = new Map<string, number>(), to = new Uint32Array(n);
  for (let i = 0; i < n; i++) { const o = i * 4, k = `${Math.round(P[o] / c)},${Math.round(P[o + 1] / c)},${Math.round(P[o + 2] / c)},${P[o + 3]},${X[o]},${N[o + 1] < -40 ? 1 : 0}`; let r = rep.get(k); if (r === undefined) rep.set(k, r = i); to[i] = r; }
  const out: number[] = [], seen = new Set<string>(); for (let i = 0; i < I.length; i += 3) { const a = to[I[i]], b = to[I[i + 1]], d = to[I[i + 2]]; if (a === b || b === d || a === d) continue; const k = [a, b, d].sort((x, y) => x - y).join(); if (seen.has(k)) continue; seen.add(k); out.push(a, b, d); }
  const index = new T.BufferAttribute(n > 65535 ? new Uint32Array(out) : new Uint16Array(out), 1), geo = new T.InstancedBufferGeometry(); geo.setIndex(index); for (const a in m.attrs) geo.setAttribute(a, m.attrs[a]); return { ...m, name: m.name + '~', geo, index };
}
/** eldeki silahın köşelerine tutma noktasının türü yazılır (ikinci kemik alanı boştadır): gölgelendirici hareket geçişinde silahın boyunu korur */
function tutus(P: Int16Array, X: Uint8Array, clip: string) { const k = clip.startsWith('ri_') ? 41 : clip.startsWith('fi_') ? 42 : 40; for (let i = 0; i < X.length; i += 4) if ((X[i + 2] === 11 || X[i + 2] === 12) && P[i + 3] >= 253) X[i + 3] = k; }
const loading: Record<string, Promise<void> | undefined> = {};
export function loadPack(g: string): Promise<void> {
  return loading[g] ??= (async () => {
    const [m, b] = await Promise.all([get(g + '.json').then(r => r.json()), bin(g)]); const out: Record<string, Model> = {};
    for (const k in m) {
      const e = m[k], n = e.n; let o = e.o; const attrs: any = { aP: new T.BufferAttribute(new Int16Array(b, o, n * 4), 4), aN: new T.BufferAttribute(new Int8Array(b, o + n * 8, n * 4), 4, true), aU: new T.BufferAttribute(new Int16Array(b, o + n * 12, n * 2), 2), aC: new T.BufferAttribute(new Uint8Array(b, o + n * 16, n * 4), 4, true), aX: new T.BufferAttribute(new Uint8Array(b, o + n * 20, n * 4), 4) }; o += n * 24;
      if (e.rig) tutus(attrs.aP.array, attrs.aX.array, e.clips?.[0] ?? ''); const index = new T.BufferAttribute(e.w === 2 ? new Uint16Array(b, o, e.i) : new Uint32Array(b, o, e.i), 1); const geo = new T.InstancedBufferGeometry(); geo.setIndex(index); for (const a in attrs) geo.setAttribute(a, attrs[a]);
      out[k] = { name: g + ':' + k, geo, scale: e.s, min: e.b[0], max: e.b[1], rig: !!e.rig, thin: !!e.thin, card: !!e.card, size: e.size || 1, anchors: e.a || {}, clips: e.clips, index, attrs };
    }
    for (const k in out) if (TREE.test(k) && !out[k + '~']) { out[k + '~'] = coarse(out[k], .3); out[k + '~~'] = coarse(out[k], .46); }
    packs[g] = out;
  })().catch(e => { /* inmeyen paket sonra yeniden denenebilsin */ delete loading[g]; throw e; });
}
export function unloadPack(g: string) { const p = packs[g]; if (!p) return; for (const k in p) p[k].geo.dispose(); delete packs[g]; delete loading[g]; }
