/** Gökyüzü: gece–gündüz döngüsü, yağmur, kar, kum fırtınası, şimşek, kuş sürüleri. Yalnız görüntüdür, oyunun hesabına karışmaz. */
import * as T from 'three';
import type { View } from './view'; import type { Stage } from './stage'; import { RAIN_FS, RAIN_VS } from './shaders';  import { snd } from '../audio/audio';
/** bir tam günün süresi (sn) */ export const DAY = 460;
type K = [number, number[], number[], number];
/** an, güneş çarpanı, gök çarpanı, gece payı. Işığın yönü .715 ve .955'te güneşten aya (aydan güneşe) geçer: o anda doğrudan ışık sıfırdır, gölgeler sıçramaz */
const KEY: K[] = [
  [0, [.86, .56, .34], [.8, .74, .84], .25], [.09, [1, .86, .7], [.94, .94, 1], 0], [.22, [1, 1, 1], [1, 1, 1], 0], [.47, [1, 1, 1], [1, 1, 1], 0], [.6, [1.06, .8, .52], [.97, .9, .88], 0], [.68, [.92, .42, .18], [.82, .67, .74], .3],
  [.715, [0, 0, 0], [.38, .46, .74], .75], [.77, [.12, .26, .5], [.14, .27, .5], 1], [.91, [.12, .26, .5], [.14, .27, .5], 1], [.955, [0, 0, 0], [.38, .48, .76], .8], [1, [.86, .56, .34], [.8, .74, .84], .25]];
const mix = (a: number, b: number, k: number) => a + (b - a) * k, ss = (a: number, b: number, x: number) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
const FALL: Record<string, string[]> = { anadolu: ['yagmur'], uzakdogu: ['yagmur', 'yagmur', 'kar'], bozkir: ['yagmur', 'kar'], kuzey: ['kar'], col: ['kum'], hint: ['yagmur', 'yagmur', 'kum'] };
/** iklimin renk düzeni: sıcaklık, karşıtlık, canlılık */
const GRADE: Record<string, [number, number, number]> = { anadolu: [.35, .02, .07], uzakdogu: [.1, .02, .1], bozkir: [.55, .05, .04], kuzey: [-.45, .05, -.02], col: [.75, .05, .02], hint: [.65, .04, .11] };
/** gökyüzü döngüsü kapalıyken gündüz renk düzeni */
export const grade = (s: Stage, id: string) => { if (!s.post) return; const c = s.post.M.comp.uniforms; c.uGr.value.set(...(GRADE[id] ?? GRADE.anadolu), 0); c.uVig.value = 1; c.uBl.value = .42; c.uSh.value = s.q.hq ? .16 : 0; };
const SLOT = 85; const hash = (a: number, b: number) => { let h = Math.imul(a ^ 0x9e37, 0x85ebca6b) ^ Math.imul(b + 7, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 13; return h >>> 0; };
export class Sky {
  mesh: T.Mesh; mat: T.RawShaderMaterial; geo: T.InstancedBufferGeometry; wet = 0; snow = 0; flash = 0; nextF = 0; fl = 0; amb = ''; bird = 20; base = 0; night = 0; kind = ''; cov = 0; sun0: T.Vector3; n: number;
  constructor(public v: View) {
    const s = v.s, N = this.n = s.q.hq ? 3000 : s.q.aa ? 1800 : 850; const g = this.geo = new T.InstancedBufferGeometry(); g.setAttribute('position', s.quadAttr); g.setIndex(s.quadIdx); const a = new Float32Array(N * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute('aR', new T.InstancedBufferAttribute(a, 4)); g.instanceCount = 0;
    this.mat = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: RAIN_VS, fragmentShader: RAIN_FS, transparent: true, depthTest: !s.post, depthWrite: false, defines: (s.post ? { POST: 1 } : {}) as Record<string, any>, side: T.DoubleSide, uniforms: { uTime: s.U.uTime, uOrg: { value: new T.Vector3() }, uLg: { value: 5 }, uVel: { value: new T.Vector3() }, uDim: { value: new T.Vector4() }, uCol: { value: new T.Vector4() }, uDepth: s.U.uDepth, uInv: s.U.uInv, uNF: s.U.uNF } });
    this.mesh = new T.Mesh(g, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = 50; this.mesh.layers.set(1); this.mesh.visible = false; s.scene.add(this.mesh); this.sun0 = s.sun.clone(); this.base = v.g.set.map.seed;
  }
  /** t anındaki hava: tür ve şiddet; bütün oyuncularda aynıdır */
  weather(t: number): [string, number] { const L = FALL[this.v.g.map.biome.id] ?? FALL.anadolu; const at = (i: number): number => { if (i < 2) return 0; const h = hash(i, this.base) % 1000; return h < 330 ? .55 + (h % 45) / 100 : 0; }; const i = Math.floor(t / SLOT), f = t / SLOT - i, a = at(i), b = at(i + 1), kind = (j: number) => L[hash(j >> 1, this.base + 5) % L.length]; const v = mix(a, b, ss(.8, 1, f)); return [kind(i), kind(i) === kind(i + 1) ? v : a * (1 - ss(.75, .95, f))]; }
  frame(dt: number, t: number) {
    const v = this.v, s = v.s, U = s.U, B = v.g.map.biome, p = (t / DAY + .1) % 1; let i = 0; while (i < KEY.length - 2 && KEY[i + 1][0] <= p) i++; const a = KEY[i], b = KEY[i + 1], k = (p - a[0]) / (b[0] - a[0]);
    const [kind, W] = this.weather(t); this.kind = kind; this.cov = W; const rain = kind === 'yagmur' ? W : 0, kar = kind === 'kar' ? W : 0, kum = kind === 'kum' ? W : 0; const nt = this.night = v.night = mix(a[3], b[3], k);
    // şimşek
    if (rain > .75) { this.nextF -= dt; if (this.nextF < 0) { this.nextF = 9 + Math.random() * 16; this.fl = 1; setTimeout(() => snd.ui('thunder'), 500 + Math.random() * 1400); } } this.fl = Math.max(0, this.fl - dt * 2.6); const fl = this.fl > 0 ? this.fl * (.6 + .4 * Math.sin(this.fl * 26)) : 0;
    const dim = 1 - .62 * rain - .32 * kar - .3 * kum, sk = 1 - .26 * rain, sun = U.uSunCol.value, sky = U.uSky.value, gr = U.uGround.value; const l = B.sun, q = B.sky; const sm = (j: number) => mix(a[1][j], b[1][j], k), km = (j: number) => mix(a[2][j], b[2][j], k); sun.set(l[0] * sm(0) * dim, l[1] * sm(1) * dim, l[2] * sm(2) * dim); sky.set(q[0] * km(0) * sk, q[1] * km(1) * sk, q[2] * km(2) * mix(sk, 1, .3)); const gl = .3 + .7 * (km(0) + km(1)) / 2 * (1 - nt * .45); gr.set(B.ground[0] * gl, B.ground[1] * gl, B.ground[2] * mix(gl, 1, nt * .4)); if (rain || kar) { const m = (sky.x + sky.y + sky.z) / 3, c = .4 * Math.max(rain, kar); sky.set(mix(sky.x, m, c), mix(sky.y, m, c), mix(sky.z, m, c)); } if (kum) { sky.x *= 1 + .25 * kum; sky.z *= 1 - .35 * kum; } if (fl) { sky.x += fl * 1.1; sky.y += fl * 1.2; sky.z += fl * 1.5; }
    // güneş doğudan batıya, sonra ay
    const day = p < .715 || p >= .955, u = p >= .955 ? 0 : p / .715, az = day ? mix(3.75, 1.4, u) : 2.3, el = day ? .56 + Math.sin(u * Math.PI) * .46 : .92; s.sun.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
    if (s.post) { // renk düzeni: iklim, altın saat, hava ve gece
      const c = s.post.M.comp.uniforms, G = GRADE[B.id] ?? GRADE.anadolu, gold = Math.max(ss(.52, .66, p) * (1 - ss(.68, .72, p)), ss(.955, 1, p), 1 - ss(.0, .1, p)), wet = Math.max(rain, kar * .7), H = c.uGr.value as T.Vector4; H.set((G[0] * (1 - wet) - wet * .5) * (1 - nt) + gold * .9 - nt * .5, G[1] + gold * .05 + nt * .06 - wet * .04, G[2] + gold * .07 - wet * .12 - nt * .03 + kum * -.05, nt * .7); c.uVig.value = 1 + nt * .45 + wet * .2 + gold * .15; c.uBl.value = .42 + nt * .16 + gold * .08 + wet * .05; c.uSh.value = s.q.hq && s.eco < 2 ? .16 - .11 * nt : 0;
    }
    // ıslaklık ve kar birikimi
    this.wet += ((rain > .1 ? 1 : 0) - this.wet) * (1 - Math.exp(-dt / (rain > .1 ? 9 : 26))); this.snow += ((kar > .1 ? .35 + kar * .65 : 0) - this.snow) * (1 - Math.exp(-dt / (kar > .1 ? 22 : 34))); U.uWx.value.set(this.wet, this.snow < .01 ? 0 : this.snow, nt, 0); const H = U.uHaze.value; H.w = .0085 * rain + .0075 * kar + .017 * kum; if (H.w) { const m = .45; H.set(sky.x * m + sun.x * .06 + kum * .34 * (1 - nt * .8), sky.y * m + sun.y * .06 + kum * .22 * (1 - nt * .8), sky.z * m + sun.z * .06, H.w); }
    // yağış
    const M = this.mesh, X = this.mat.uniforms, n = Math.round(this.n * W * (v.eco ? .5 : 1)); M.visible = n > 0; this.geo.instanceCount = n; if (n) { const d = s.dist; X.uLg.value = Math.log2(d * 1.15 + 4); X.uOrg.value.set(s.target.x + Math.sin(s.yaw) * d * .12, s.target.y - .5, s.target.z + Math.cos(s.yaw) * d * .12); const lum = .35 + (sky.y + sun.y * .2) * .6; if (kind === 'yagmur') { X.uVel.value.set(2.6, -17, 1); X.uDim.value.set(.0009 * d, .02 * d, 0, 0); X.uCol.value.set(.66 * lum, .75 * lum, .88 * lum, .62); } else if (kind === 'kar') { X.uVel.value.set(.9, -1.7, .35); X.uDim.value.set(.0026 * d, .0026 * d, .35, 1); X.uCol.value.set(.92 * lum, .96 * lum, lum, .85); } else { X.uVel.value.set(13, -.7, 5); X.uDim.value.set(.0012 * d, .045 * d, .4, 0); X.uCol.value.set(.86 * lum, .66 * lum, .42 * lum, .3); } }
    if (!dt) return; const F = v.fx, sp = () => { const R = s.dist * .75; return [s.target.x + (Math.random() - .5) * R * 2, s.target.z + (Math.random() - .5) * R * 2]; }; const N = v.g.n;
    if (rain) for (let c = Math.random() + dt * 60 * rain; c >= 1; c--) { const [x, z] = sp(); if (x > 0 && z > 0 && x < N && z < N && v.inView(x, z)) F.add({ x, y: Math.max(v.h(x, z), v.g.map.hasWater ? v.g.map.water : -99) + .04, z, T: .2, s0: .03, s1: .13, r: .75, g: .82, b: .9, a: .5, as: .45, rot: 0 }); }
    if (kum && Math.random() < dt * 9 * kum) { const [x, z] = sp(); if (x > 0 && z > 0 && x < N && z < N) F.add({ x, y: v.h(x, z) + .4, z, vx: 5, vy: .1, vz: 2, T: 2, s0: .8, s1: 2.6, r: .72, g: .55, b: .35, a: .2, dr: 0 }); }
    if (nt > .6 && !W && B.id !== 'kuzey' && Math.random() < dt * 5 * nt) { const [x, z] = sp(); if (x > 0 && z > 0 && x < N && z < N && v.lit(x, z)) F.add({ x, y: v.h(x, z) + .3 + Math.random() * .9, z, vx: (Math.random() - .5) * .5, vy: (Math.random() - .3) * .2, vz: (Math.random() - .5) * .5, T: 2 + Math.random() * 2, s0: .075, s1: .05, r: .75, g: 1, b: .35, a: .9, k: 1, dr: 0 }); }
    this.bird -= dt; if (this.bird < 0) { this.bird = 28 + Math.random() * 40; if (nt < .3 && W < .3) F.birds(s.target.x, s.target.y + 7.5, s.target.z, s.dist * 1.25); }
    const am = rain > .25 ? 'rain' : kum > .25 || kar > .25 || B.id === 'kuzey' || B.id === 'col' ? 'cold' : nt > .6 ? 'night' : B.id === 'bozkir' ? 'cold' : v.g.set.map.type === 'orman' ? 'forest' : 'birds'; if (am !== this.amb) { this.amb = am; snd.amb(am); }
  }
  dispose() { const s = this.v.s; s.scene.remove(this.mesh); this.geo.dispose(); this.mat.dispose(); s.sun.copy(this.sun0); s.U.uWx.value.set(0, 0, 0, 0); s.U.uHaze.value.w = 0; grade(s, this.v.g.map.biome.id); }
}
