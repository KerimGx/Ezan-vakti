// Son işlem zinciri: HDR çizim (MSAA) -> köşe gölgesi (SSAO) -> ışık saçılması -> renk eğrisi, kenar karartma
import * as T from 'three';
const VS = 'varying vec2 vU; void main(){ vU=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
/** cihaz HDR hedefe çizebiliyor mu? */
export function hdrVarMi() { try { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; const v = !!g.getExtension('EXT_color_buffer_float'); g.getExtension('WEBGL_lose_context')?.loseContext(); return v; } catch { return false; } }
export class Son {
  constructor(r) {
    this.r = r; this.w = this.h = 0; this.ao = true; this.par = true; this.ms = 4; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); this.uc = new T.Mesh(g, null); this.uc.frustumCulled = false; this.sah = new T.Scene(); this.sah.add(this.uc); this.kam = new T.Camera();
    const m = (fragmentShader, uniforms, o = {}) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...o });
    this.mAo = m(`
      uniform highp sampler2D tD; uniform sampler2D uSis; uniform mat4 uPi,uCm; uniform vec4 uP; uniform vec2 uB; uniform float uR,uSisK,uSu; varying vec2 vU;
      vec3 yer(vec2 u){ float d=texture2D(tD,u).r; vec4 p=uPi*vec4(vec3(u,d)*2.-1.,1.); return p.xyz/p.w; }
      void main(){ vec3 P=yer(vU); if(-P.z>uP.w){ gl_FragColor=vec4(1.); return; }
        vec3 a=yer(vU+vec2(uB.x,0.))-P, b=P-yer(vU-vec2(uB.x,0.)), c=yer(vU+vec2(0.,uB.y))-P, d=P-yer(vU-vec2(0.,uB.y)); vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b, abs(c.z)<abs(d.z)?c:d));
        float rs=uR*uP.y/-P.z*.5, f=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832, t=0.; vec2 or=vec2(uP.y>0.?uP.x/uP.y:1.,1.);
        for(int i=0;i<ORN;i++){ float k=(float(i)+.5)/float(ORN), an=f+float(i)*2.39996; vec2 q=vU+vec2(cos(an),sin(an))*or*rs*sqrt(k); vec3 v=yer(q)-P; float vv=dot(v,v), vn=dot(v,N)-.02-.0009*-P.z; float g=max(uR*uR-vv,0.)/(uR*uR); t+=g*g*max(vn,0.)/sqrt(vv+.01); }
        float A=clamp(1.-t*uP.z/float(ORN),0.,1.); A=mix(A,1.,smoothstep(uP.w*.6,uP.w,-P.z));
        if(uSisK>0.){ vec3 W=(uCm*vec4(P,1.)).xyz; float s=texture2D(uSis,W.xz*uSisK).r; A=mix(1.,A,smoothstep(.30,.75,s)); A=mix(1.,A,smoothstep(uSu-.05,uSu+.12,W.y)); }
        float z=clamp(-P.z/400.,0.,1.); gl_FragColor=vec4(A,floor(z*255.)/255.,fract(z*255.),1.); }`, { tD: { value: null }, uSis: { value: null }, uPi: { value: new T.Matrix4() }, uCm: { value: new T.Matrix4() }, uP: { value: new T.Vector4() }, uB: { value: new T.Vector2() }, uR: { value: 1.4 }, uSisK: { value: 0 }, uSu: { value: 0 } }, { defines: { ORN: 10 } });
    this.mBl = m(`uniform sampler2D tA; uniform vec2 uB; varying vec2 vU; float zz(vec4 c){ return c.g+c.b/255.; }
      void main(){ vec4 c=texture2D(tA,vU); float z=zz(c), t=c.r, w=1.; for(int i=-3;i<=3;i++){ if(i==0) continue; vec4 q=texture2D(tA,vU+uB*float(i)); float k=exp(-abs(zz(q)-z)*900.)*(1.-abs(float(i))*.18); t+=q.r*k; w+=k; } gl_FragColor=vec4(t/w,c.g,c.b,1.); }`, { tA: { value: null }, uB: { value: new T.Vector2() } });
    this.mIn = m(`uniform sampler2D tA; uniform vec2 uB; uniform float uE; varying vec2 vU; vec3 al(vec2 o){ vec3 c=min(texture2D(tA,vU+o*uB).rgb,vec3(24.)); if(uE>0.){ float l=max(c.r,max(c.g,c.b)); c*=smoothstep(uE*.55,uE*1.5,l); c/=1.+l*.12; } return c; }
      void main(){ vec3 c=al(vec2(0.))*4.+al(vec2(-1.,-1.))+al(vec2(1.,-1.))+al(vec2(-1.,1.))+al(vec2(1.,1.)); gl_FragColor=vec4(c/8.,1.); }`, { tA: { value: null }, uB: { value: new T.Vector2() }, uE: { value: 0 } });
    this.mCk = m(`uniform sampler2D tA; uniform vec2 uB; uniform float uK; varying vec2 vU; void main(){ vec3 c=texture2D(tA,vU+vec2(-2.,0.)*uB).rgb+texture2D(tA,vU+vec2(2.,0.)*uB).rgb+texture2D(tA,vU+vec2(0.,-2.)*uB).rgb+texture2D(tA,vU+vec2(0.,2.)*uB).rgb+2.*(texture2D(tA,vU+vec2(-1.,1.)*uB).rgb+texture2D(tA,vU+vec2(1.,1.)*uB).rgb+texture2D(tA,vU+vec2(-1.,-1.)*uB).rgb+texture2D(tA,vU+vec2(1.,-1.)*uB).rgb); gl_FragColor=vec4(c/12.*uK,1.); }`, { tA: { value: null }, uB: { value: new T.Vector2() }, uK: { value: 1 } }, { blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, transparent: true });
    this.mSon = m(`uniform sampler2D tR,tA,tP; uniform float uAo,uPa,uKen; uniform vec2 uB; varying vec2 vU;
      void main(){ vec3 c=texture2D(tR,vU).rgb; if(uAo>0.){ float a=texture2D(tA,vU).r; a=mix(1.,a,uAo); c*=mix(vec3(a*a*.75+.25*a)*vec3(.96,.98,1.06),vec3(1.),a); } if(uPa>0.) c+=texture2D(tP,vU).rgb*uPa;
        vec2 q=(vU-.5)*vec2(1.05,1.); c*=1.-uKen*smoothstep(.18,.62,dot(q,q)*1.55); gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.; }`, { tR: { value: null }, tA: { value: null }, tP: { value: null }, uAo: { value: 1 }, uPa: { value: .1 }, uKen: { value: .30 }, uB: { value: new T.Vector2() } }, { toneMapped: true });
  }
  hedef(w, h, o = {}) { const t = new T.WebGLRenderTarget(Math.max(1, w), Math.max(1, h), { depthBuffer: false, stencilBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, ...o }); return t; }
  /** çizim boyutu ya da ayar değişince hedefleri yeniler */
  kur(w, h) {
    const im = [w, h, this.ao, this.par, this.ms].join(); if (im === this.im) return; this.im = im; this.sil(); this.w = w; this.h = h; const F = { type: T.UnsignedInt101111Type, format: T.RGBFormat };
    this.R = this.hedef(w, h, { ...F, depthBuffer: true, samples: this.ms }); if (this.ao) { this.R.depthTexture = new T.DepthTexture(w, h, T.UnsignedIntType); const a = w >> 1, b = h >> 1; this.A = [this.hedef(a, b), this.hedef(a, b)]; } else this.R.resolveDepthBuffer = false;
    if (this.par) { this.B = []; let a = w >> 1, b = h >> 1; for (let i = 0; i < 5 && Math.min(a, b) > 6; i++) { this.B.push(this.hedef(a, b, F)); a >>= 1; b >>= 1; } }
  }
  sil() { this.R?.depthTexture?.dispose(); this.R?.dispose(); for (const t of [...(this.A || []), ...(this.B || [])]) t.dispose(); this.R = this.A = this.B = null; }
  gecir(m, t) { this.uc.material = m; this.r.setRenderTarget(t); this.r.render(this.sah, this.kam); }
  /** o: {R: köşe gölgesi yarıçapı, G: gücü, uzak, sis, sisK, su, parla} */
  ciz(sahne, kamera, o) {
    const r = this.r, sg = r.shadowMap.autoUpdate; r.setRenderTarget(this.R); r.render(sahne, kamera); r.shadowMap.autoUpdate = false; const ot = r.autoClear; r.autoClear = false; const w = this.w, h = this.h;
    if (this.ao) { const u = this.mAo.uniforms, p = kamera.projectionMatrix.elements; u.tD.value = this.R.depthTexture; u.uPi.value.copy(kamera.projectionMatrixInverse); u.uCm.value.copy(kamera.matrixWorld); u.uP.value.set(p[0], p[5], o.G, o.uzak); u.uB.value.set(1 / w, 1 / h); u.uR.value = o.R; u.uSis.value = o.sis || null; u.uSisK.value = o.sis ? o.sisK : 0; u.uSu.value = o.su || 0; this.gecir(this.mAo, this.A[0]); const b = this.mBl.uniforms; b.tA.value = this.A[0].texture; b.uB.value.set(2 / w, 0); this.gecir(this.mBl, this.A[1]); b.tA.value = this.A[1].texture; b.uB.value.set(0, 2 / h); this.gecir(this.mBl, this.A[0]); }
    if (this.par) { const u = this.mIn.uniforms, c = this.mCk.uniforms; let k = this.R; for (const [i, t] of this.B.entries()) { u.tA.value = k.texture; u.uB.value.set(1 / k.width, 1 / k.height); u.uE.value = i ? 0 : o.esik; this.gecir(this.mIn, t); k = t; } for (let i = this.B.length - 1; i > 0; i--) { c.tA.value = this.B[i].texture; c.uB.value.set(.5 / this.B[i].width, .5 / this.B[i].height); c.uK.value = 1; this.gecir(this.mCk, this.B[i - 1]); } }
    const s = this.mSon.uniforms; s.tR.value = this.R.texture; s.tA.value = this.A?.[0].texture || null; s.tP.value = this.B?.[0].texture || null; s.uAo.value = this.ao ? 1 : 0; s.uPa.value = this.par ? o.parla : 0; this.gecir(this.mSon, null); r.autoClear = ot; r.shadowMap.autoUpdate = sg;
  }
}
