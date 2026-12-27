// WebGL2 çizici. Dünya düşük çözünürlüklü tampona çizilir, ışıkla çarpılır, parlama eklenip ekrana tam katla büyütülür.
const V = `#version 300 es
layout(location=0) in vec2 p; layout(location=1) in vec2 uv; layout(location=2) in vec4 c; layout(location=3) in vec2 w; layout(location=4) in vec2 e;
uniform vec2 R; uniform vec2 A; out vec2 U; out vec4 C; out vec2 G; out vec2 E;
void main(){ U=uv/A; C=c; G=w; E=e; vec2 q=p/R*2.-1.; gl_Position=vec4(q.x,-q.y,0,1); }`;
const F = `#version 300 es
precision mediump float; in vec2 U; in vec4 C; in highp vec2 G; in vec2 E; uniform sampler2D T; uniform sampler2D S; uniform highp vec2 M; uniform float K; out vec4 o;
void main(){ vec4 t=texture(T,U); if(t.a<.02) discard; vec3 r=t.rgb*C.rgb*2.; r=mix(r,vec3(1.),E.x); float a=t.a*C.a;
  if(K>.5){ vec2 s=G.x<0.?vec2(1.):texture(S,G/M).rg; float g=dot(r,vec3(.3,.55,.15)); vec3 hat=vec3(.55,.62,.85)*g*.2*s.g; r=mix(hat,r,s.r); a*=max(s.r,step(.01,s.g)*(E.y>.5?0.:1.)); }
  o=vec4(r*a,a); }`;
const VQ = `#version 300 es
out vec2 U; void main(){ vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2); U=q; gl_Position=vec4(q*2.-1.,0,1); }`;
const FB = `#version 300 es
precision mediump float; in vec2 U; uniform sampler2D T; uniform vec2 D; uniform float Q; out vec4 o;
void main(){ vec3 c=vec3(0); if(Q>.5){ c=max(texture(T,U).rgb-.12,0.); } else { c=texture(T,U).rgb*.227; c+=(texture(T,U+D*1.38).rgb+texture(T,U-D*1.38).rgb)*.316; c+=(texture(T,U+D*3.23).rgb+texture(T,U-D*3.23).rgb)*.07; } o=vec4(c,1); }`;
const FC = `#version 300 es
precision mediump float; in vec2 U; uniform sampler2D T; uniform sampler2D L; uniform sampler2D P; uniform sampler2D B; uniform vec2 O; uniform vec2 Z; uniform float yara; uniform float an; uniform vec3 ton; out vec4 o;
void main(){ vec2 u=U*Z+O; vec3 c=texture(T,u).rgb, l=texture(L,u).rgb*2.; c=c*l+texture(P,u).rgb+texture(B,u).rgb*.85;
  c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.08); c=c*ton; c=c/(1.+max(c-.75,0.)*.6);
  vec2 v=U-.5; float g=dot(v,v); c*=1.-g*1.05; c+=vec3(.5,.0,.0)*yara*smoothstep(.1,.5,g)*(.75+.25*sin(an*7.)); o=vec4(c,1); }`;

export class GL {
  constructor(cv) {
    this.cv = cv; const g = this.g = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!g) throw new Error('WebGL2 desteklenmiyor');
    this.ps = this._prog(V, F); this.pb = this._prog(VQ, FB); this.pc = this._prog(VQ, FC);
    this.max = 6000; this.stride = 28; this.buf = new ArrayBuffer(this.max * 4 * this.stride); this.f = new Float32Array(this.buf); this.u = new Uint32Array(this.buf); this.b = new Uint8Array(this.buf);
    this.vao = g.createVertexArray(); g.bindVertexArray(this.vao); this.vb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.vb); g.bufferData(g.ARRAY_BUFFER, this.buf.byteLength, g.DYNAMIC_DRAW);
    const at = (i, n, t, norm, o) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, n, t, norm, this.stride, o); };
    // konum f2 | uv u16x2 | renk u8x4 | dünya f2 | ek u8x4
    at(0, 2, g.FLOAT, false, 0); at(1, 2, g.UNSIGNED_SHORT, false, 8); at(2, 4, g.UNSIGNED_BYTE, true, 12); at(3, 2, g.FLOAT, false, 16); at(4, 2, g.UNSIGNED_BYTE, true, 24);
    const ix = new Uint16Array(this.max * 6); for (let i = 0; i < this.max; i++) ix.set([0, 1, 2, 2, 1, 3].map(k => k + i * 4), i * 6);
    g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, ix, g.STATIC_DRAW); g.bindVertexArray(null);
    this.bos = g.createVertexArray(); this.n = 0; this.sis = g.createTexture(); this.sisB = [1, 1];
  }
  _prog(v, f) {
    const g = this.g, p = g.createProgram();
    for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(h)); g.attachShader(p, h); }
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) { const n = g.getActiveUniform(p, i).name; u[n] = g.getUniformLocation(p, n); } return { p, u };
  }
  atlas(img, meta) { const g = this.g; this.tex = this._tex(img.width, img.height, g.NEAREST, img); this.meta = meta; this.kare = meta.kare; }
  _tex(w, h, f, img) {
    const g = this.g, t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (img) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, f], [g.TEXTURE_MAG_FILTER, f], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t;
  }
  _fbo(w, h, f) { const g = this.g, t = this._tex(w, h, f), b = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, b); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { t, b, w, h }; }
  // hedefSatir: ekranda görünecek dünya satırı sayısı; kat tam sayı seçilir ki pikseller eşit kalsın.
  boyut(hedefSatir = 350) {
    const W = this.cv.width, H = this.cv.height, k = Math.max(1, Math.round(H / hedefSatir)), w = Math.ceil(W / k) + 2, h = Math.ceil(H / k) + 2;
    if (this.w === w && this.h === h && this.k === k) return;
    const g = this.g; for (const f of [this.renk, this.isik, this.par, this.b1, this.b2]) if (f) { g.deleteTexture(f.t); g.deleteFramebuffer(f.b); }
    this.w = w; this.h = h; this.k = k; this.renk = this._fbo(w, h, g.NEAREST); this.isik = this._fbo(w >> 1, h >> 1, g.LINEAR); this.par = this._fbo(w, h, g.NEAREST); this.b1 = this._fbo(w >> 2, h >> 2, g.LINEAR); this.b2 = this._fbo(w >> 2, h >> 2, g.LINEAR);
  }
  sisYukle(w, h, d) {
    const g = this.g; g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.sis);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, d);
    for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v);
    g.activeTexture(g.TEXTURE0); this.sisB = [w, h];
  }
  // mod: 'renk' (sisli dünya) | 'isik' (toplamalı) | 'par' (kendi ışıyan)
  basla(mod, temizle = [0, 0, 0]) {
    const g = this.g, f = this[mod]; this.mod = mod; g.bindFramebuffer(g.FRAMEBUFFER, f.b); g.viewport(0, 0, f.w, f.h); g.clearColor(...temizle, 1); g.clear(g.COLOR_BUFFER_BIT);
    this._durum(this.w, this.h, mod === 'renk' ? 1 : 0); g.enable(g.BLEND); if (mod === 'renk') g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); else g.blendFunc(g.ONE, g.ONE);
  }
  _durum(w, h, k) { const g = this.g, { p, u } = this.ps; g.useProgram(p); g.uniform2f(u.R, w, h); g.uniform2f(u.A, this.meta.w, this.meta.h); g.uniform1i(u.T, 0); g.uniform1i(u.S, 1); g.uniform2f(u.M, ...this.sisB); g.uniform1f(u.K, k); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, this.sis); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, this.tex); }
  // Atlas karesi. renk: 0xAABBGGRR, 0x80 = değişmeden. gx,gy: sisin okunacağı dünya noktası (<0: sissiz)
  kareCiz(ad, x, y, { renk = 0xff808080, ters = false, gx = -1, gy = -1, flas = 0, gizle = 0, sx = 1, sy = 1 } = {}) {
    const k = typeof ad === 'string' ? this.kare[ad] : ad; if (!k) return false;
    const w = k[2] * sx, h = k[3] * sy, x0 = ters ? x - (k[4] + k[2]) * sx : x + k[4] * sx, y0 = y + k[5] * sy;
    this.dort(x0, y0, x0 + w, y0 + h, ters ? k[0] + k[2] : k[0], k[1], ters ? k[0] : k[0] + k[2], k[1] + k[3], renk, gx, gy, gx, gy, gx, gy, gx, gy, flas, gizle); return true;
  }
  dort(x0, y0, x1, y1, u0, v0, u1, v1, renk, ax, ay, bx, by, cx, cy, dx, dy, flas = 0, gizle = 0) {
    if (this.n === this.max) this.bosalt();
    const o = this.n++ * 28, f = this.f, u = this.u, b = this.b, ek = (flas * 255) | (gizle ? 0xff00 : 0);
    const v = (i, x, y, U, W, gx, gy) => { const p = o + i * 7; f[p] = x; f[p + 1] = y; u[p + 2] = U | (W << 16); u[p + 3] = renk; f[p + 4] = gx; f[p + 5] = gy; u[p + 6] = ek; };
    v(0, x0, y0, u0, v0, ax, ay); v(1, x1, y0, u1, v0, bx, by); v(2, x0, y1, u0, v1, cx, cy); v(3, x1, y1, u1, v1, dx, dy);
  }
  bosalt() { if (!this.n) return; const g = this.g; g.bindVertexArray(this.vao); g.bindBuffer(g.ARRAY_BUFFER, this.vb); g.bufferSubData(g.ARRAY_BUFFER, 0, this.b, 0, this.n * 4 * this.stride); g.drawElements(g.TRIANGLES, this.n * 6, g.UNSIGNED_SHORT, 0); this.n = 0; }
  _tam(prog, hedef, bag) { const g = this.g; g.bindFramebuffer(g.FRAMEBUFFER, hedef ? hedef.b : null); g.viewport(0, 0, hedef ? hedef.w : this.cv.width, hedef ? hedef.h : this.cv.height); g.useProgram(prog.p); g.disable(g.BLEND); bag(prog.u); g.bindVertexArray(this.bos); g.drawArrays(g.TRIANGLES, 0, 3); }
  _bagla(i, t) { const g = this.g; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); }
  bitir({ kx = 0, ky = 0, yara = 0, an = 0, ton = [1, 1, 1] }) {
    const g = this.g;
    this._tam(this.pb, this.b1, u => { this._bagla(0, this.par.t); g.uniform1i(u.T, 0); g.uniform1f(u.Q, 1); g.uniform2f(u.D, 0, 0); });
    for (let i = 0; i < 2; i++) { this._tam(this.pb, this.b2, u => { this._bagla(0, this.b1.t); g.uniform1f(u.Q, 0); g.uniform2f(u.D, 1 / this.b1.w, 0); }); this._tam(this.pb, this.b1, u => { this._bagla(0, this.b2.t); g.uniform1f(u.Q, 0); g.uniform2f(u.D, 0, 1 / this.b1.h); }); }
    // Kameranın kesirli kısmı büyütmede uygulanır: dünya titremeden kayar.
    const zx = this.cv.width / this.k / this.w, zy = this.cv.height / this.k / this.h;
    this._tam(this.pc, null, u => { this._bagla(0, this.renk.t); this._bagla(1, this.isik.t); this._bagla(2, this.par.t); this._bagla(3, this.b1.t); g.uniform1i(u.T, 0); g.uniform1i(u.L, 1); g.uniform1i(u.P, 2); g.uniform1i(u.B, 3); g.uniform2f(u.Z, zx, zy); g.uniform2f(u.O, (1 + kx) / this.w, 1 - zy - (1 + ky) / this.h); g.uniform1f(u.yara, yara); g.uniform1f(u.an, an); g.uniform3f(u.ton, ...ton); });
    g.activeTexture(g.TEXTURE0); g.enable(g.BLEND);
  }
}
export const rgba = (r, g, b, a = 1) => ((Math.max(0, Math.min(255, a * 255)) << 24) | (Math.max(0, Math.min(255, b * 128)) << 16) | (Math.max(0, Math.min(255, g * 128)) << 8) | Math.max(0, Math.min(255, r * 128))) >>> 0;
