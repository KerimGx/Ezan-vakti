/** Arazi parçaları, su yüzeyi, zemin boyama ve savaş sisi dokusu */
import * as T from 'three';
import type { Stage } from './stage';
import type { MapData } from '../sim/map';
const CH = 16;
/** çim hücresinin kenarı, ekrandaki en çok hücre, m² başına en çok tutam, desen dokusunun eni; LUSH: yakındaki sıklığın kalite payı */
const GC = 4, GN = 240, LAWN = 20, PW = 32, LUSH = 1 / 1300;
/** çim: uç rengi çarpanı (r, g, b) ve seyreklik eşiği */
const MEADOW: Record<string, [number, number, number, number]> = { anadolu: [1.5, 1.5, 1.05, .34], bozkir: [1.5, 1.42, 1.1, .3], kuzey: [1.35, 1.4, 1.15, .42], uzakdogu: [1.42, 1.55, 1.05, .32], col: [1.3, 1.25, 1., .66], delta: [1.4, 1.6, 1., .28] };
export class Terrain {
  group = new T.Group(); water: T.Mesh; dyn: Uint8Array; dynTex: T.DataTexture; hgt: Float32Array; hTex: T.DataTexture; fow: Uint8Array; fowTex: T.DataTexture; dn: number; dirty = false; chunks: { g: T.BufferGeometry; cx: number; cz: number }[] = []; border: T.Mesh;
  constructor(public s: Stage, public m: MapData) {
    const n = m.n, U = s.U; const mat = s.mats.ter, B = m.biome; (mat.uniforms as any).uCtl = { value: this.tx(m.ctl, n * 2, n * 2) }; this.dn = n * 4; this.dyn = new Uint8Array(this.dn * this.dn * 4); this.dynTex = this.tx(this.dyn, this.dn, this.dn); (mat.uniforms as any).uDyn = { value: this.dynTex }; (mat.uniforms as any).uBase = { value: new T.Vector4(B.base[0], B.base[1], 0, 0) }; (mat.uniforms as any).uGrid = { value: 0 }; mat.uniformsNeedUpdate = true; mat.needsUpdate = true;
    U.uMap.value = n; U.uWater.value = m.water; U.uSunCol.value.set(...B.sun); U.uSky.value.set(...B.sky); U.uGround.value.set(...B.ground);
    const idx: number[] = [], W = CH * 2 + 1; for (let z = 0; z < CH * 2; z++) for (let x = 0; x < CH * 2; x++) { const a = z * W + x; if ((x + z) & 1) idx.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); else idx.push(a, a + W, a + W + 1, a, a + W + 1, a + 1); } const ia = new T.BufferAttribute(new Uint16Array(idx), 1);
    for (let cz = 0; cz < n; cz += CH) for (let cx = 0; cx < n; cx += CH) { const g = new T.BufferGeometry(); g.setIndex(ia); g.setAttribute('position', new T.BufferAttribute(new Float32Array(W * W * 3), 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(W * W * 4), 4, true)); this.chunks.push({ g, cx, cz }); this.fill(g, cx, cz); const me = new T.Mesh(g, mat); me.renderOrder = 0; me.matrixAutoUpdate = false; this.group.add(me); }
    // harita dışı etek
    const sk = new T.BufferGeometry(), P: number[] = [], Nn: number[] = [], I: number[] = []; const E = 60, y0 = -9; const ring = [[0, 0], [n, 0], [n, n], [0, n]]; for (let k = 0; k < 4; k++) { const a = ring[k], b = ring[(k + 1) % 4], st = n; for (let i = 0; i <= st; i++) { const x = a[0] + (b[0] - a[0]) * i / st, z = a[1] + (b[1] - a[1]) * i / st; P.push(x, m.heightAt(x, z), z, x + (x === 0 ? -1 : x === n ? 1 : 0) * 1.5, y0, z + (z === 0 ? -1 : z === n ? 1 : 0) * 1.5); Nn.push(0, 1, 0, 0, .4, 0); if (i < st) { const o = P.length / 3 - 2; I.push(o, o + 1, o + 2, o + 2, o + 1, o + 3); } } } sk.setAttribute('position', new T.Float32BufferAttribute(P, 3)); sk.setAttribute('normal', new T.Float32BufferAttribute(Nn, 3)); sk.setIndex(I); const bm = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: mat.vertexShader, fragmentShader: mat.fragmentShader, defines: mat.defines, side: T.DoubleSide }); bm.uniforms = mat.uniforms; this.border = new T.Mesh(sk, bm); this.border.frustumCulled = false; this.group.add(this.border); void E;
    this.hgt = m.h; this.hTex = new T.DataTexture(this.half(), m.hn, m.hn, T.RedFormat, T.HalfFloatType); this.hTex.minFilter = this.hTex.magFilter = T.LinearFilter; this.hTex.needsUpdate = true; const wm = s.mats.wat; (wm.uniforms as any).uHgt = { value: this.hTex }; (wm.uniforms as any).uDeep = { value: new T.Vector3(...B.deep) }; (wm.uniforms as any).uShal = { value: new T.Vector3(...B.shal) }; (wm.uniforms as any).uIce = { value: 0 }; wm.needsUpdate = true;
    const wg = new T.PlaneGeometry(n + 80, n + 80); wg.rotateX(-Math.PI / 2); this.water = new T.Mesh(wg, wm); this.water.position.set(n / 2, m.water, n / 2); this.water.renderOrder = 20; this.water.frustumCulled = false; this.water.visible = m.hasWater; this.water.layers.set(1); this.group.add(this.water);
    this.fow = new Uint8Array(n * n * 2); this.fowTex = new T.DataTexture(this.fow, n, n, T.RGFormat, T.UnsignedByteType); this.fowTex.minFilter = this.fowTex.magFilter = T.LinearFilter; this.fowTex.needsUpdate = true; U.uFow.value = this.fowTex; s.scene.add(this.group); if (s.q.blades) this.meadow(); s.post?.land(this.hTex, (mat.uniforms as any).uCtl.value, this.dynTex);
  }
  grass: T.Mesh | null = null; gu: Record<string, { value: any }> = {}; private gk = -1; private pat: T.DataTexture | null = null;
  /** ot tutamları haritaya bağlı 4×4 karelik hücrelerde durur: kamera ne yaparsa yapsın bir otun yeri ve boyu değişmez. Yer ve ışık köşe başına hesaplanır, işlemciye yük olmaz */
  private meadow() {
    const B = this.m.biome, s = this.s, g = new T.InstancedBufferGeometry(), P: number[] = [], I: number[] = []; for (let b = 0; b < 4; b++) { const o = P.length / 3; P.push(-.022, 0, b, .022, 0, b, -.017, .5, b, .017, .5, b, 0, 1, b); I.push(o, o + 1, o + 3, o, o + 3, o + 2, o + 2, o + 3, o + 4); }
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.instanceCount = 0;
    // hücre deseni: baştan kaç tutam alınırsa alınsın eşit yayılır, böylece uzaklaştıkça tek tek seyrelir
    const n = PW * Math.ceil(LAWN * GC * GC / PW), a = new Float32Array(n * 4); let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647, J = .55 / Math.sqrt(n); for (let i = 0; i < n; i++) { a[i * 4] = ((i + 1) * .7548776662 + rnd() * J) % 1; a[i * 4 + 1] = ((i + 1) * .5698402910 + rnd() * J) % 1; a[i * 4 + 2] = rnd(); a[i * 4 + 3] = rnd(); }
    const t = this.pat = new T.DataTexture(a, PW, n / PW, T.RGBAFormat, T.FloatType); t.minFilter = t.magFilter = T.NearestFilter; t.needsUpdate = true;
    const mat = s.mats.grass, tu = s.mats.ter.uniforms as any; Object.assign(this.gu, { uPat: { value: t }, uGK: { value: new T.Vector4(1, 1, GC, .33) }, uGO: { value: new T.Vector4(0, 0, 30, 0) }, uGC: { value: new Float32Array(GN * 2) }, uGT: { value: new T.Vector4(...(MEADOW[B.id] ?? MEADOW.anadolu)) } }); Object.assign(mat.uniforms, this.gu, { uHgt: { value: this.hTex }, uCtl: tu.uCtl, uDyn: tu.uDyn, uBase: tu.uBase }); mat.needsUpdate = true;
    const me = this.grass = new T.Mesh(g, mat); me.frustumCulled = false; me.renderOrder = 3; me.matrixAutoUpdate = false; this.group.add(me);
  }
  /** her kare: ekrandaki çim hücrelerini listeler; uzaklaştıkça otlar yerinden oynamadan seyrelir, en uzakta biter */
  sway(eco: number, dt: number) {
    const G = this.grass, s = this.s; if (!G) return; const d = s.dist, want = eco > 1 ? 0 : eco ? .5 : 1; this.gk = this.gk < 0 ? want : this.gk + (want - this.gk) * Math.min(1, dt * 1.6); const W = d * 1.75 + 5, f = Math.max(0, Math.min(1, (52 - d) / 13));
    const K = Math.min(s.q.blades * LUSH, s.q.blades * 1.3 / (W * W)) * GC * GC * this.gk * f * f * (3 - 2 * f); G.visible = K > .5 && this.group.visible; if (!G.visible) return;
    const R = d * 1.15 + 4, x0 = Math.max(0, Math.floor((s.target.x - R) / GC)), z0 = Math.max(0, Math.floor((s.target.z - R) / GC)), e = Math.ceil(this.m.n / GC) - 1, x1 = Math.min(e, Math.floor((s.target.x + R) / GC)), z1 = Math.min(e, Math.floor((s.target.z + R) / GC)), C = this.gu.uGC.value as Float32Array, S = this.ball, r2 = (R + GC * .71) ** 2; let c = 0; S.radius = GC * .71 + .7;
    for (let z = z0; z <= z1 && c < GN; z++) for (let x = x0; x <= x1 && c < GN; x++) { const X = (x + .5) * GC, Z = (z + .5) * GC; if ((X - s.target.x) ** 2 + (Z - s.target.z) ** 2 > r2) continue; S.center.set(X, this.m.heightAt(X, Z) + .1, Z); if (!s.frustum.intersectsSphere(S)) continue; C[c * 2] = x; C[c * 2 + 1] = z; c++; }
    const k = Math.min((this.pat!.image as any).height * PW, Math.ceil(K)); this.gu.uGK.value.x = k; this.gu.uGK.value.y = K; this.gu.uGO.value.set(s.target.x, s.target.z, R, 0); (G.geometry as T.InstancedBufferGeometry).instanceCount = c * k; G.visible = c > 0;
  }
  private ball = new T.Sphere();
  half() { const o = new Uint16Array(this.m.h.length); for (let i = 0; i < o.length; i++) o[i] = T.DataUtils.toHalfFloat(this.m.h[i]); return o; }
  tx(d: Uint8Array, w: number, h: number) { const t = new T.DataTexture(d, w, h); t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true; return t; }
  fill(g: T.BufferGeometry, cx: number, cz: number) {
    const m = this.m, W = CH * 2 + 1, P = g.attributes.position.array as Float32Array, N = g.attributes.normal.array as Int8Array, hn = m.hn, H = m.h; let lo = 1e9, hi = -1e9; const at = (x: number, z: number) => H[Math.min(hn - 1, Math.max(0, z)) * hn + Math.min(hn - 1, Math.max(0, x))];
    for (let z = 0; z < W; z++) for (let x = 0; x < W; x++) { const i = z * W + x, X = cx * 2 + x, Z = cz * 2 + z, y = at(X, Z); P[i * 3] = Math.min(m.n, X / 2); P[i * 3 + 1] = y; P[i * 3 + 2] = Math.min(m.n, Z / 2); lo = Math.min(lo, y); hi = Math.max(hi, y); const nx = at(X - 1, Z) - at(X + 1, Z), nz = at(X, Z - 1) - at(X, Z + 1), l = 127 / Math.hypot(nx, 2, nz); N[i * 4] = nx * l; N[i * 4 + 1] = 2 * l; N[i * 4 + 2] = nz * l; }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.boundingSphere = new T.Sphere(new T.Vector3(cx + CH / 2, (lo + hi) / 2, cz + CH / 2), Math.hypot(CH / 2, CH / 2, (hi - lo) / 2) + 1);
  }
  /** yükseklik değişti (bina düzleştirme) */
  touch(x0: number, z0: number, x1: number, z1: number) { for (const c of this.chunks) if (c.cx <= x1 + 1 && c.cx + CH >= x0 - 1 && c.cz <= z1 + 1 && c.cz + CH >= z0 - 1) this.fill(c.g, c.cx, c.cz); (this.hTex.image as any).data = this.half(); this.hTex.needsUpdate = true; }
  /** zemine yumuşak kenarlı dikdörtgen/daire boya; kanal 0 toprak,1 gölge,2 taş döşeme,3 tarla */
  paint(ch: number, x: number, z: number, hx: number, hz: number, v: number, soft = .6, round = false) {
    const k = this.dn / this.m.n, D = this.dyn; for (let j = Math.max(0, Math.floor((z - hz - soft) * k)); j <= Math.min(this.dn - 1, (z + hz + soft) * k); j++) for (let i = Math.max(0, Math.floor((x - hx - soft) * k)); i <= Math.min(this.dn - 1, (x + hx + soft) * k); i++) { const dx = Math.abs((i + .5) / k - x) - hx, dz = Math.abs((j + .5) / k - z) - hz; const d = round ? Math.hypot((i + .5) / k - x, (j + .5) / k - z) - hx : Math.hypot(Math.max(dx, 0), Math.max(dz, 0)) + Math.min(0, Math.max(dx, dz)) * 0; const a = Math.max(0, Math.min(1, 1 - Math.max(0, d) / soft)); const o = (j * this.dn + i) * 4 + ch; const nv = v * a * a * (3 - 2 * a) * 255; if (v < 0) D[o] = Math.max(0, D[o] + nv); else if (nv > D[o]) D[o] = nv; } this.dirty = true;
  }
  flush() { if (this.dirty) { this.dirty = false; this.dynTex.needsUpdate = true; } }
  setFow(ex: Uint8Array, vis: Float32Array) { const o = this.fow; for (let i = 0; i < ex.length; i++) { o[i * 2] = Math.min(255, o[i * 2] + Math.max(0, (ex[i] ? 255 : 0) - o[i * 2]) * .5 + (ex[i] ? 6 : 0)); o[i * 2 + 1] = vis[i] * 255; } this.fowTex.needsUpdate = true; }
  dispose() { this.s.post?.land(null); this.s.scene.remove(this.group); this.grass?.geometry.dispose(); this.pat?.dispose(); for (const c of this.chunks) c.g.dispose(); this.dynTex.dispose(); this.hTex.dispose(); this.fowTex.dispose(); this.s.U.uFow.value = this.s.ftex; this.border.geometry.dispose(); this.water.geometry.dispose(); }
}
