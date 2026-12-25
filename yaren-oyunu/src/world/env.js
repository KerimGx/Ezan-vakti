// Arazi, çimen, su, gökyüzü
import * as THREE from 'three';
import { toon, U, glCommon } from '../gfx/materials.js';
import { col, mixc, noise, fbm, ss, lerp, rng } from './kit.js';
const segD = (x, z, a, b) => {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    ex = x - a[0],
    ez = z - a[1];
  let t = (ex * dx + ez * dz) / (dx * dx + dz * dz || 1);
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const px = ex - dx * t,
    pz = ez - dz * t;
  sT = t;
  return Math.sqrt(px * px + pz * pz);
};
let sT = 0;
/** Bölge arazisi: Z = bölge tanımı. Yükseklik ızgarası + renk + çimen maskesi */
export class Terrain {
  constructor(Z) {
    this.Z = Z;
    const N = (this.N = Z.size),
      H = (this.H = new Float32Array((N + 1) * (N + 1))),
      off = (this.off = N / 2);
    this.PD = new Float32Array(H.length).fill(99);
    const base = (x, z) => {
      let h = Z.h(x, z);
      for (const f of Z.flats || []) {
        const d = f.w ? Math.max(Math.abs(x - f.x) - f.w / 2, Math.abs(z - f.z) - f.d / 2) + (f.r = 0) : Math.hypot(x - f.x, z - f.z);
        h = lerp(h, f.h, 1 - ss(f.r, f.r + (f.fall ?? 6), d));
      }
      return h;
    };
    const paths = (Z.paths || []).map(p => {
      const pts = [];
      const q = p.pts;
      for (let i = 0; i < q.length - 1; i++) {
        const n = Math.max(1, Math.round(Math.hypot(q[i + 1][0] - q[i][0], q[i + 1][1] - q[i][1]) / 2));
        for (let k = 0; k < n; k++) {
          const t = k / n,
            P = q[Math.max(0, i - 1)],
            A = q[i],
            B = q[i + 1],
            C = q[Math.min(q.length - 1, i + 2)],
            cr = e => 0.5 * (2 * A[e] + (B[e] - P[e]) * t + (2 * P[e] - 5 * A[e] + 4 * B[e] - C[e]) * t * t + (3 * A[e] - P[e] - 3 * B[e] + C[e]) * t * t * t);
          pts.push([cr(0), cr(1)]);
        }
      }
      pts.push(q[q.length - 1]);
      let hs = pts.map(a => base(a[0], a[1]));
      for (let it = 0; it < 6; it++) hs = hs.map((h, i) => (hs[Math.max(0, i - 1)] + h * 2 + hs[Math.min(hs.length - 1, i + 1)]) / 4);
      return { w: p.w || 1.7, pts, hs, soft: p.soft ?? 3.5, vis: p.vis !== false, min: p.min, max: p.max };
    });
    this.paths = paths;
    for (let j = 0; j <= N; j++)
      for (let i = 0; i <= N; i++) {
        const x = i - off,
          z = j - off,
          k = j * (N + 1) + i;
        let h = base(x, z);
        for (const r of Z.rivers || []) {
          let m = 99,
            w = r.w;
          for (let q = 0; q < r.pts.length - 1; q++) m = Math.min(m, segD(x, z, r.pts[q], r.pts[q + 1]));
          m += (noise(x * 0.3, z * 0.3) - 0.5) * 1.2;
          h = lerp(h, Math.min(h, r.bed), 1 - ss(w * 0.55, w * 1.35, m));
        }
        for (const p of paths) {
          let bd = 99,
            bh = 0;
          for (let q = 0; q < p.pts.length - 1; q++) {
            const d = segD(x, z, p.pts[q], p.pts[q + 1]);
            if (d < bd) {
              bd = d;
              bh = lerp(p.hs[q], p.hs[q + 1], sT);
            }
          }
          if (p.min !== undefined) bh = Math.max(bh, p.min);
          if (p.max !== undefined) bh = Math.min(bh, p.max);
          h = lerp(h, bh, 1 - ss(p.w, p.w + p.soft, bd));
          if (p.vis) this.PD[k] = Math.min(this.PD[k], bd - p.w);
        }
        H[k] = h;
      }
  }
  h(x, z) {
    const N = this.N;
    x = Math.max(0, Math.min(N - 0.001, x + this.off));
    z = Math.max(0, Math.min(N - 0.001, z + this.off));
    const i = x | 0,
      j = z | 0,
      f = x - i,
      g = z - j,
      W = N + 1,
      H = this.H,
      a = H[j * W + i],
      b = H[j * W + i + 1],
      c = H[(j + 1) * W + i],
      d = H[(j + 1) * W + i + 1];
    return f + g < 1 ? a + (b - a) * f + (c - a) * g : d + (c - d) * (1 - f) + (b - d) * (1 - g);
  }
  pd(x, z) {
    const N = this.N,
      i = Math.round(x + this.off),
      j = Math.round(z + this.off);
    return i < 0 || j < 0 || i > N || j > N ? 99 : this.PD[j * (N + 1) + i];
  }
  slope(x, z) {
    return Math.hypot(this.h(x + 0.5, z) - this.h(x - 0.5, z), this.h(x, z + 0.5) - this.h(x, z - 0.5));
  }
  mesh() {
    const { N, off, H, Z } = this,
      W = N + 1,
      pos = new Float32Array(W * W * 3),
      nor = new Float32Array(W * W * 3),
      c = new Uint8Array(W * W * 4),
      aux = new Uint8Array(W * W * 4),
      tex = new Uint8Array(W * W * 4),
      ht = new Uint16Array(W * W * 4),
      P = Z.pal,
      g1 = col(P.g1),
      g2 = col(P.g2),
      g3 = col(P.g3 || P.g1),
      pa = col(P.path),
      pb = mixc(P.path, '#6b4a3a', 0.22),
      sd = col(P.sand || P.path),
      rk = col(P.rock),
      rk2 = col(P.rock2 || P.rock),
      wl0 = Z.water?.y ?? -99,
      wa = Z.water?.at;
    const hf = THREE.DataUtils.toHalfFloat;
    for (let j = 0; j < W; j++)
      for (let i = 0; i < W; i++) {
        const k = j * W + i,
          x = i - off,
          z = j - off,
          h = H[k],
          l = H[j * W + Math.max(0, i - 1)],
          r = H[j * W + Math.min(N, i + 1)],
          u = H[Math.max(0, j - 1) * W + i],
          d = H[Math.min(N, j + 1) * W + i],
          nx = l - r,
          nz = u - d,
          ln = Math.hypot(nx, 2, nz),
          ny = 2 / ln;
        pos.set([x, h, z], k * 3);
        nor.set([nx / ln, ny, nz / ln], k * 3);
        const wl = wa && Math.hypot(x - wa[0], z - wa[1]) > wa[2] ? -99 : wl0;
        const n = fbm(x * 0.07 + 3, z * 0.07 + 8, 3),
          n2 = noise(x * 0.4, z * 0.4);
        let q = mixc(mixc(g1, g2, ss(0.35, 0.65, n)), g3, ss(0.55, 0.85, noise(x * 0.11 + 40, z * 0.11)) * 0.7),
          gr = ss(0.72, 0.86, ny),
          fl = ss(0.5, 0.62, noise(x * 0.09 + 71, z * 0.09 + 13)) * 0.5 + 0.04;
        const e = this.PD[k] + (n2 - 0.5) * 1.3,
          pw = 1 - ss(-0.3, 0.55, e);
        q = mixc(q, mixc(pa, pb, n2), pw);
        gr *= ss(0.2, 1.3, e);
        const sh = 1 - ss(wl + 0.15, wl + (P.shore ?? 0.9) + n2 * 0.5, h);
        q = mixc(q, sd, sh);
        gr *= 1 - ss(0.2, 0.7, sh);
        const st = 1 - ss(P.cl0 ?? 0.58, P.cl1 ?? 0.8, ny + (n2 - 0.5) * 0.12);
        const bd = Math.sin(h * (P.band ?? 1.9) + n * 5) * 0.5 + 0.5;
        q = mixc(q, mixc(rk, rk2, bd), st);
        let em = 0;
        if (Z.paint) {
          const o = Z.paint(x, z, h, ny, q, { n, n2, pd: e });
          if (o) {
            if (o.c) q = o.c;
            if (o.g !== undefined) gr = o.g;
            if (o.f !== undefined) fl = o.f;
            if (o.em) em = o.em;
          }
        }
        if (Z.alan && Z.alan(x, z, -0.7)) gr = 0;
        const cav = Math.max(0, Math.min(1, ((l + r + u + d) / 4 - h) * 0.9));
        c.set([q[0] * 255, q[1] * 255, q[2] * 255, em * 255], k * 4);
        aux.set([(1 - cav * 0.6) * 255, h < wl + 0.1 ? 90 : (P.gloss || 0) * 255, 0, 0], k * 4);
        tex.set([q[0] * 255, q[1] * 255, q[2] * 255, gr * 255], k * 4);
        ht.set([hf(h), hf(fl), hf(nx / ln), hf(nz / ln)], k * 4);
      }
    const idx = new Uint32Array(N * N * 6);
    let q = 0;
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const a = j * W + i;
        idx.set([a, a + W, a + 1, a + 1, a + W, a + W + 1], q);
        q += 6;
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('acol', new THREE.BufferAttribute(c, 4, true));
    g.setAttribute('aux', new THREE.BufferAttribute(aux, 4, true));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingSphere();
    this.gtex = new THREE.DataTexture(tex, W, W);
    this.gtex.magFilter = this.gtex.minFilter = THREE.LinearFilter;
    this.gtex.needsUpdate = true;
    this.htex = new THREE.DataTexture(ht, W, W, THREE.RGBAFormat, THREE.HalfFloatType);
    this.htex.magFilter = this.htex.minFilter = THREE.LinearFilter;
    this.htex.needsUpdate = true;
    const m = toon({
      attr: 'acol',
      noRim: 1,
      key: 'ter',
      extraF: `{ float n=vnoise(vWP.xz*1.7)*.5+vnoise(vWP.xz*5.3+9.)*.3+vnoise(vWP.zy*3.1)*.2; diffuseColor.rgb*=.86+n*.28; float sp=smoothstep(.72,.78,vnoise(vWP.xz*3.7+31.)); diffuseColor.rgb*=1.+sp*.07; }`,
    });
    const M = new THREE.Mesh(g, m);
    M.receiveShadow = true;
    return M;
  }
}
// ---- çimen + çiçek: oyuncunun çevresinde sarmalayan örnekler ----
export function makeGrass(T, Z, count, R = 22) {
  const p = [],
    ty = [],
    ix = [];
  const r = rng(5);
  const blade = (a, o, h, w, lean) => {
    const b = p.length / 3,
      ca = Math.cos(a),
      sa = Math.sin(a),
      ox = Math.cos(o) * (0.06 + 0.17 * r()),
      oz = Math.sin(o) * (0.06 + 0.17 * r());
    const P = (s, y, l) => {
      p.push(ox + ca * s * w + sa * l, y * h, oz - sa * s * w + ca * l);
      ty.push(0, y);
    };
    P(-1, 0, 0);
    P(1, 0, 0);
    P(-0.75, 0.5, lean * 0.3);
    P(0.75, 0.5, lean * 0.3);
    P(0, 1, lean);
    ix.push(b, b + 1, b + 2, b + 2, b + 1, b + 3, b + 2, b + 3, b + 4);
  };
  for (let i = 0; i < 7; i++) blade(i * 0.9 + r(), i * 0.9, 0.15 + r() * 0.17, 0.034, 0.05 + r() * 0.09);
  {
    const b = p.length / 3;
    const V = (x, y, z, t, e) => {
      p.push(x, y, z);
      ty.push(t, e);
    };
    V(-0.008, 0, 0, 1, 0);
    V(0.008, 0, 0, 1, 0);
    V(0, 0.4, 0, 1, 1);
    ix.push(b, b + 1, b + 2);
    const c = p.length / 3;
    V(0, 0.385, 0, 3, 1);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * 6.283,
        q = k % 2 ? 0.045 : 0.085;
      V(Math.sin(a) * q, 0.4 + (k % 2 ? 0 : 0.028), Math.cos(a) * q, 2, 1);
    }
    for (let k = 0; k < 10; k++) ix.push(c, c + 1 + k, c + 1 + ((k + 1) % 10));
  }
  const g = new THREE.InstancedBufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute(
    'normal',
    new THREE.Float32BufferAttribute(
      p.map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  g.setAttribute('gt', new THREE.Float32BufferAttribute(ty, 2));
  g.setIndex(ix);
  const ip = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) ip.set([r() * R * 2, r() * R * 2, r(), r()], i * 4);
  g.setAttribute('ip', new THREE.InstancedBufferAttribute(ip, 4));
  g.instanceCount = count;
  const f = (Z.flowers || ['#ffffff', '#ffd54a', '#f28fb0']).map(c => new THREE.Color(c));
  const m = toon({
    side: THREE.DoubleSide,
    noRim: 1,
    upN: 1,
    key: 'grass',
    uniforms: {
      uAr: { value: R < 18 ? 1 : 0 },
      uG: { value: T.gtex },
      uH: { value: T.htex },
      uGP: { value: new THREE.Vector4(T.N + 1, T.off, R, Z.grassH || 1) },
      uF1: { value: f[0] },
      uF2: { value: f[1] },
      uF3: { value: f[2] },
    },
    declV:
      'attribute vec2 gt; attribute vec4 ip; uniform sampler2D uG,uH; uniform vec4 uGP; uniform vec4 uSer; uniform float uAr; varying vec3 vGC; varying float vGT; varying float vR;',
    declF: 'varying vec3 vGC; varying float vGT; varying float vR; uniform vec3 uF1,uF2,uF3;',
    extraV: `{ vec2 c=uPlayer.xz; vec2 w=mod(ip.xy-c,uGP.z*2.)-uGP.z+c; vec2 uv=(w+uGP.y+.5)/uGP.x; vec4 gc=texture2D(uG,uv), hh=texture2D(uH,uv); float d=length(w-c), k=gc.a*smoothstep(uGP.z,uGP.z*.72,d); k*=step(ip.z*.75+.12,gc.a); float isF=step(.5,gt.x); float on=mix(1.,step(ip.w,hh.y),isF); float s=(.65+ip.z*.75)*k*on*uGP.w*mix(1.,mix(.42,1.,smoothstep(2.5,8.,d)),uAr); if(uSer.w>.5){ vec2 sd=w-uSer.xy; float cs=cos(uSer.z),sn=sin(uSer.z); s*=max(step(.56,abs(cs*sd.x-sn*sd.y)),step(.86,abs(sn*sd.x+cs*sd.y))); } float a=ip.w*6.28; vec3 q=transformed; q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz; if(isF>.5) q.y*=1.1; q*=s; float hgt=gt.y; float wv=sin(uTime*1.8+w.x*.35+w.y*.22)*.09+sin(uTime*3.7+w.x*.9)*.035; q.x+=wv*hgt*uWind; vec2 dp=w-c; float pd=length(dp); q.xz+=normalize(dp+.001)*smoothstep(.75,.1,pd)*.3*hgt; q.y*=1.-smoothstep(.6,.05,pd)*.55*hgt; transformed=vec3(w.x,hh.x,w.y)+q; vGC=pow(gc.rgb,vec3(2.2))*(gt.x<.5?mix(.8,1.42,gt.y*gt.y):1.); vGT=gt.x; vR=ip.z; }`,
    extraF: 'diffuseColor.rgb = vGT<1.5? vGC*vec3(1.04,1.03,.9) : (vGT>2.6 ? vec3(.12,.07,.05) : (vR<.45?uF1:(vR<.75?uF2:uF3)));',
  });
  const M = new THREE.Mesh(g, m);
  M.frustumCulled = false;
  M.receiveShadow = true;
  return M;
}
// ---- su ----
export function makeWater(T, w, size) {
  const g = new THREE.PlaneGeometry(size, size, 1, 1).rotateX(-Math.PI / 2);
  const m = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      ...U,
      uH: { value: T.htex },
      uGP: { value: new THREE.Vector2(T.N + 1, T.off) },
      uA: { value: new THREE.Color(w.a || '#7fe3e0') },
      uB: { value: new THREE.Color(w.b || '#1f7fb0') },
      uFoam: { value: new THREE.Color(w.foam || '#ffffff') },
      uEm: { value: w.em || 0 },
    },
    vertexShader: 'varying vec3 vWP; void main(){ vec4 p=modelMatrix*vec4(position,1.); vWP=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `${glCommon} varying vec3 vWP; uniform sampler2D uH; uniform vec2 uGP; uniform vec3 uA,uB,uFoam; uniform float uEm;
    void main(){ vec2 uv=(vWP.xz+uGP.y+.5)/uGP.x; float inb=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.); float dep=mix(6.,vWP.y-texture2D(uH,clamp(uv,0.,1.)).x,inb); float n=vnoise(vWP.xz*.9+vec2(uTime*.35,uTime*.2)), n2=vnoise(vWP.xz*2.1-vec2(uTime*.3,-uTime*.42)); vec3 V=normalize(cameraPosition-vWP); vec3 N=normalize(vec3((n-.5)*.34+(n2-.5)*.2,1.,(n2-.5)*.34-(n-.5)*.15)); float fr=pow(1.-max(dot(N,V),0.),3.);
      vec3 c=mix(uA,uB,smoothstep(.1,2.8,dep)); c*=.72+.3*uSunCol; c=mix(c,mix(uFogA,uFogB,.25)*1.05,fr*.62); vec3 H=normalize(V+uSun); float sp=pow(max(dot(N,H),0.),160.); c+=uSunCol*sp*1.6; float ca=smoothstep(.62,.7,vnoise(vWP.xz*1.6+n*1.8+uTime*.12))*smoothstep(.72,.64,vnoise(vWP.xz*1.6+n*1.8+uTime*.12)); c+=ca*.16*smoothstep(2.6,.2,dep);
      float wv=sin(uTime*1.1-dep*7.+n*3.); float fo=smoothstep(.34,.12,dep+(n2-.5)*.2)+smoothstep(.55,.95,wv)*smoothstep(.75,.25,dep)*.6; c=mix(c,uFoam,clamp(fo,0.,1.)*.88); c+=lampLight(c,vWP,N); c+=uA*uEm; c=waveSat(c,vWP); c=atmos(c,vWP,cameraPosition); float al=clamp(smoothstep(.0,.9,dep)*.42+.5+fo*.4+fr*.3,0.,.97); gl_FragColor=vec4(c,al);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const M = new THREE.Mesh(g, m);
  M.position.y = w.y;
  M.renderOrder = 2;
  return M;
}
// ---- gökyüzü ----
export function makeSky() {
  const u = {
    ...U,
    uTop: { value: new THREE.Color('#4aa6e0') },
    uMid: { value: new THREE.Color('#a9dcf0') },
    uLow: { value: new THREE.Color('#fff0d0') },
    uCloud: { value: new THREE.Color('#ffffff') },
    uCloudS: { value: new THREE.Color('#c9d6ee') },
    uSP: { value: new THREE.Vector4(0.5, 0, 0, 1) },
  }; // bulut, yıldız, aurora, güneş
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    uniforms: u,
    vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `${glCommon} varying vec3 vD; uniform vec3 uTop,uMid,uLow,uCloud,uCloudS; uniform vec4 uSP;
    float fb(vec2 p){ return vnoise(p)*.5+vnoise(p*2.1+3.)*.27+vnoise(p*4.3+7.)*.15+vnoise(p*8.7)*.08; }
    void main(){ vec3 d=normalize(vD); float y=d.y; vec3 c=mix(uLow,uMid,smoothstep(-.02,.2,y)); c=mix(c,uTop,smoothstep(.12,.75,y)); float s=max(dot(d,uSun),0.); c+=uSunCol*(pow(s,900.)*4.+pow(s,60.)*.28+pow(s,8.)*.13)*uSP.w;
      if(uSP.y>0.&&y>0.){ vec2 q=d.xz/(y+.35)*34.; vec2 i=floor(q); float h=hash12(i); vec2 f=fract(q)-.5; float st=smoothstep(.16,0.,length(f+(vec2(hash12(i+3.),hash12(i+7.))-.5)*.6))*step(.86,h); c+=vec3(1.,.95,.85)*st*(.55+.45*sin(uTime*2.+h*90.))*uSP.y*smoothstep(0.,.25,y); }
      if(uSP.z>0.&&y>.02){ vec2 q=d.xz/(y+.25); float w=vnoise(vec2(q.x*.8+uTime*.03,q.y*.5))*2.; float b=0.; for(int k=0;k<3;k++){ float fk=float(k); float l=q.y*1.1+sin(q.x*1.3+w*1.7+uTime*.16+fk*2.)*.45-fk*.75+.6; b+=smoothstep(.34,0.,abs(l))*(.6+.4*vnoise(vec2(q.x*7.+fk*9.,uTime*.4))); } c+=mix(vec3(.12,.95,.62),vec3(.62,.3,1.),smoothstep(.15,.7,y))*b*uSP.z*smoothstep(.02,.22,y)*.55; }
      if(uSP.x>0.&&y>.01){ vec2 p=d.xz/(y+.16)*.85+vec2(uTime*.006,0.); float n=fb(p*1.5), k=smoothstep(1.-uSP.x*.62,1.-uSP.x*.62+.13,n+.18); float sh=smoothstep(.0,.22,fb(p*1.5+uSun.xz*.14)-n+.1); vec3 cc=mix(uCloud,uCloudS,sh*.85); c=mix(c,cc,k*smoothstep(.01,.17,y)*.94); }
      float des=uWave.z<900.?uWave.w*.75:0.; float l=dot(c,vec3(.3,.59,.11)); c=mix(c,vec3(l)*vec3(.85,.86,1.),des); gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const M = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), m);
  M.frustumCulled = false;
  M.renderOrder = -10;
  M.u = u;
  return M;
}
// uzak dağ silüetleri
export function makeMountains(Z) {
  const M = Z.mount;
  if (!M) return null;
  const g = new THREE.Group();
  (
    M.layers || [
      [95, 16, '#8fb0c9', 0.9],
      [130, 30, '#a9c4dc', 2.3],
    ]
  ).forEach(([R, H, c, sd]) => {
    const n = 110,
      p = [],
      cs = [],
      ix = [],
      C = new THREE.Color(c),
      F = new THREE.Color(Z.fog?.a || '#cfe6f2');
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2,
        q = i === n ? 0 : a,
        rd = M.ridged
          ? 1 - Math.abs(fbm(Math.cos(q) * 3.4 + sd * 9, Math.sin(q) * 3.4 + sd, 4) * 2 - 1) * 1.6
          : fbm(Math.cos(q) * 3 + sd * 9, Math.sin(q) * 3 + sd, 4) * 1.3,
        h = H * Math.max(0.15, rd);
      p.push(Math.cos(a) * R, -12, Math.sin(a) * R, Math.cos(a) * R, h * 0.55, Math.sin(a) * R, Math.cos(a) * R, h, Math.sin(a) * R);
      const t = C.clone().lerp(F, 0.55),
        tt = M.snow && h > H * 0.55 ? new THREE.Color(M.snow) : C;
      cs.push(F.r, F.g, F.b, t.r, t.g, t.b, tt.r, tt.g, tt.b);
      if (i < n)
        for (const k of [0, 1]) {
          const b = i * 3 + k;
          ix.push(b, b + 1, b + 3, b + 1, b + 4, b + 3);
        }
    }
    const G = new THREE.BufferGeometry();
    G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    G.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
    G.setIndex(ix);
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
    m.onBeforeCompile = s => {
      s.uniforms.uWave = U.uWave;
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec4 uWave;')
        .replace(
          '#include <opaque_fragment>',
          'float ll=dot(outgoingLight,vec3(.3,.59,.11)); outgoingLight=mix(outgoingLight,vec3(ll)*vec3(.88,.9,1.),uWave.z<900.?uWave.w*.75:0.);\n#include <opaque_fragment>',
        );
    };
    const e = new THREE.Mesh(G, m);
    e.renderOrder = -5;
    e.frustumCulled = false;
    g.add(e);
  });
  return g;
}
