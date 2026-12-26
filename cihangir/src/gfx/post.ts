/** Görüntü hattı: sahne geniş ışık aralığında (HDR) çizilir; ortam gölgelemesi, saydam katman (su, duman), ışıma ve renk düzeni sonra eklenir */
import * as T from 'three';
import type { Quality } from './stage';
import { AO_FS, BLUR_FS, COMP_FS, COPY_FS, DOWN_FS, FULL_VS, UP_FS } from './shaders';
const N = 5;
export class Post {
  a!: T.WebGLRenderTarget; b!: T.WebGLRenderTarget; ao: T.WebGLRenderTarget | null = null; ao2: T.WebGLRenderTarget | null = null; mip: T.WebGLRenderTarget[] = []; scene = new T.Scene(); cam = new T.Camera(); mesh: T.Mesh; M: Record<string, T.RawShaderMaterial> = {}; w = 0; h = 0; type: T.TextureDataType; fmt: T.PixelFormat; lite = 0;
  /** aygıt HDR hedefe çizebiliyor mu? */
  static ok(r: T.WebGLRenderer) { const g = r.getContext() as WebGL2RenderingContext; return !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float')); }
  constructor(public r: T.WebGLRenderer, public q: Quality, public U: Record<string, { value: any }>) {
    const g = r.getContext() as WebGL2RenderingContext, full = !!g.getExtension('EXT_color_buffer_float'); this.type = full ? T.UnsignedInt101111Type : T.HalfFloatType; this.fmt = full ? T.RGBFormat : T.RGBAFormat;
    const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); this.mesh = new T.Mesh(geo); this.mesh.frustumCulled = false; this.scene.add(this.mesh);
    const mk = (n: string, fs: string, u: Record<string, any>, d: Record<string, any> = {}, o: any = {}) => this.M[n] = new T.RawShaderMaterial({ glslVersion: T.GLSL3, vertexShader: FULL_VS, fragmentShader: fs, defines: d, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])), depthTest: false, depthWrite: false, ...o }); const V2 = () => new T.Vector2();
    mk('copy', COPY_FS, { tA: null, tAO: null, tD: null, uK: 1 }, q.ssao ? { AO: 1 } : {}); mk('ao', AO_FS, { tD: null, uP: new T.Matrix4(), uPI: new T.Matrix4(), uPx: V2(), uR: .85 }, { NS: q.ssao }); mk('blur', BLUR_FS, { tA: null, tD: null, uPx: V2() }); mk('down', DOWN_FS, { tA: null, uPx: V2(), uTh: 0 }); mk('up', UP_FS, { tA: null, uPx: V2(), uK: 1 }, {}, { blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true }); mk('comp', COMP_FS, { tA: null, tB: null, uPx: V2(), uBl: .42, uVig: 1, uTime: 0, uGr: new T.Vector4(0, 0, 0, 0), uFocus: new T.Vector4(0, 0, 0, 0), uSh: 0 }, q.hq ? { HQ: 1 } : {});
    this.M.comp.uniforms.uTime = U.uTime;
  }
  /** tasarruf düzeyi: 2 gölgelemeyi, 3 çok örneklemeyi kapatır */
  eco(k: number) { const a = this.lite > 2, b = k > 2; this.lite = k; if (a !== b) { const w = this.w, h = this.h; this.w = 0; this.size(w, h); return true; } return false; }
  private rt(w: number, h: number, o: any = {}) { return new T.WebGLRenderTarget(w, h, { type: this.type, format: this.fmt, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: false, stencilBuffer: false, generateMipmaps: false, ...o }); }
  size(w: number, h: number) {
    if (w === this.w && h === this.h) return; this.w = w; this.h = h; for (const t of [this.a, this.b, this.ao, this.ao2, ...this.mip]) if (t) { t.depthTexture?.dispose(); t.dispose(); }
    const d = new T.DepthTexture(w, h, T.UnsignedIntType); d.minFilter = d.magFilter = T.NearestFilter; this.a = this.rt(w, h, { depthBuffer: true, depthTexture: d, samples: this.lite > 2 ? 0 : this.q.msaa }); this.b = this.rt(w, h); if (this.q.ssao) { const o = { type: T.UnsignedByteType, format: T.RGBAFormat }; this.ao = this.rt(w >> 1, h >> 1, o); this.ao2 = this.rt(w >> 1, h >> 1, o); }
    this.mip = []; let x = w >> 1, y = h >> 1; for (let i = 0; i < (this.q.hq ? N : N - 1) && y > 5; i++) { this.mip.push(this.rt(x, y)); x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); }
  }
  pass(n: string, to: T.WebGLRenderTarget | null) { this.mesh.material = this.M[n]; this.r.setRenderTarget(to); this.r.render(this.scene, this.cam); }
  /** opak sahne bitti: gölgelemeyi uygula, saydam katman için ikinci hedefi hazırla */
  mid(cam: T.PerspectiveCamera) {
    const M = this.M; M.copy.uniforms.uK.value = this.lite < 2 ? 1 : 0; if (this.ao && this.ao2 && this.lite < 2) { const u = M.ao.uniforms; u.tD.value = this.a.depthTexture; u.uP.value.copy(cam.projectionMatrix); u.uPI.value.copy(cam.projectionMatrixInverse); u.uPx.value.set(1 / this.ao.width, 1 / this.ao.height); this.pass('ao', this.ao); const b = M.blur.uniforms; b.tA.value = this.ao.texture; b.uPx.value.set(1 / this.ao.width, 1 / this.ao.height); this.pass('blur', this.ao2); M.copy.uniforms.tAO.value = this.ao2.texture; }
    M.copy.uniforms.tA.value = this.a.texture; this.pass('copy', this.b); this.r.setRenderTarget(this.b);
  }
  end() {
    const M = this.M, L = this.mip, d = M.down.uniforms, u = M.up.uniforms; let src = this.b; for (let i = 0; i < L.length; i++) { d.tA.value = src.texture; d.uPx.value.set(1 / src.width, 1 / src.height); d.uTh.value = i ? 0 : 1; this.pass('down', L[i]); src = L[i]; }
    for (let i = L.length - 1; i > 0; i--) { u.tA.value = L[i].texture; u.uPx.value.set(1 / L[i].width, 1 / L[i].height); u.uK.value = .85; this.pass('up', L[i - 1]); }
    const c = M.comp.uniforms; c.tA.value = this.b.texture; c.tB.value = L[0].texture; c.uPx.value.set(1 / this.w, 1 / this.h); this.pass('comp', null);
  }
  dispose() { for (const t of [this.a, this.b, this.ao, this.ao2, ...this.mip]) if (t) { t.depthTexture?.dispose(); t.dispose(); } for (const k in this.M) this.M[k].dispose(); this.mesh.geometry.dispose(); }
}
