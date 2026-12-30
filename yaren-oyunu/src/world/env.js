// Arazi, çimen, su, gökyüzü
import * as THREE from 'three';
import { toon, U, glCommon, glGolge, glTemas } from '../gfx/materials.js';
import { col, mixc, noise, fbm, ss, lerp, rng } from './kit.js';
import { YUZEY, YN } from '../gfx/yuzeyler.js';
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
/** kırık çizginin noktaya uzaklığı (en çok L); yalnız aday parçalara bakılır. sQ en yakın parça, sT onun üstündeki yer */
let sQ = 0;
const yakinParca = (o, x, z, L) => {
  const P = o.pts,
    A = o.aday,
    n = o.an;
  let b = L,
    t = 0;
  sQ = -1;
  for (let i = 0; i < n; i++) {
    const q = A[i],
      d = segD(x, z, P[q], P[q + 1]);
    if (d < b) {
      b = d;
      sQ = q;
      t = sT;
    }
  }
  sT = t;
  return b;
};
/** merkezi (x, z), yarıçapı R olan karenin hiçbir noktasına en yakın olamayacak parçalar elenir */
const adaylar = (o, x, z, R) => {
  const P = o.pts,
    n = P.length - 1,
    D = o.uz || (o.uz = new Float64Array(n)),
    A = o.aday || (o.aday = new Uint16Array(n));
  let m = 1e9,
    k = 0;
  for (let q = 0; q < n; q++) {
    const d = (D[q] = segD(x, z, P[q], P[q + 1]));
    if (d < m) m = d;
  }
  m += 2 * R + 1e-6;
  for (let q = 0; q < n; q++) if (D[q] <= m) A[k++] = q;
  o.an = k;
};
const ara = [0, 0, 0],
  /** renk karışımı, yeni dizi açmadan: o ← a ile b */
  kat = (o, a, b, t) => {
    o[0] = a[0] + (b[0] - a[0]) * t;
    o[1] = a[1] + (b[1] - a[1]) * t;
    o[2] = a[2] + (b[2] - a[2]) * t;
    return o;
  };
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
    const nehir = (Z.rivers || []).map(r => ({ pts: r.pts, w: r.w, bed: r.bed }));
    this.paths = paths;
    const PD = this.PD,
      nokta = (i, j) => {
        const x = i - off,
          z = j - off,
          k = j * (N + 1) + i;
        let h = base(x, z);
        for (const r of nehir) {
          const w = r.w;
          let m = yakinParca(r, x, z, 99);
          if (m > w * 1.35 + 0.61) continue;
          m += (noise(x * 0.3, z * 0.3) - 0.5) * 1.2;
          h = lerp(h, Math.min(h, r.bed), 1 - ss(w * 0.55, w * 1.35, m));
        }
        for (const p of paths) {
          const bd = yakinParca(p, x, z, 99);
          if (bd < p.w + p.soft) {
            let bh = sQ < 0 ? 0 : lerp(p.hs[sQ], p.hs[sQ + 1], sT);
            if (p.min !== undefined) bh = Math.max(bh, p.min);
            if (p.max !== undefined) bh = Math.min(bh, p.max);
            h = lerp(h, bh, 1 - ss(p.w, p.w + p.soft, bd));
          }
          if (p.vis) PD[k] = Math.min(PD[k], bd - p.w);
        }
        H[k] = h;
      };
    // 8'e 8 kareler: yol ve ırmak parçaları her kare için bir kez elenir
    for (let J = 0; J <= N; J += 8)
      for (let I = 0; I <= N; I += 8) {
        for (const r of nehir) adaylar(r, I + 3.5 - off, J + 3.5 - off, 4.95);
        for (const p of paths) adaylar(p, I + 3.5 - off, J + 3.5 - off, 4.95);
        for (let j = J; j < J + 8 && j <= N; j++) for (let i = I; i < I + 8 && i <= N; i++) nokta(i, j);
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
        const k3 = k * 3,
          k4 = k * 4;
        pos[k3] = x;
        pos[k3 + 1] = h;
        pos[k3 + 2] = z;
        nor[k3] = nx / ln;
        nor[k3 + 1] = ny;
        nor[k3 + 2] = nz / ln;
        const wl = wa && Math.hypot(x - wa[0], z - wa[1]) > wa[2] ? -99 : wl0;
        const n = fbm(x * 0.07 + 3, z * 0.07 + 8, 3),
          n2 = noise(x * 0.4, z * 0.4);
        let q = [0, 0, 0];
        kat(q, g1, g2, ss(0.35, 0.65, n));
        kat(q, q, g3, ss(0.55, 0.85, noise(x * 0.11 + 40, z * 0.11)) * 0.7);
        let gr = ss(0.72, 0.86, ny),
          fl = ss(0.5, 0.62, noise(x * 0.09 + 71, z * 0.09 + 13)) * 0.5 + 0.04;
        const e = this.PD[k] + (n2 - 0.5) * 1.3,
          pw = 1 - ss(-0.3, 0.55, e);
        if (pw > 0) kat(q, q, kat(ara, pa, pb, n2), pw);
        gr *= ss(0.2, 1.3, e);
        const sh = 1 - ss(wl + 0.15, wl + (P.shore ?? 0.9) + n2 * 0.5, h);
        if (sh > 0) kat(q, q, sd, sh);
        gr *= 1 - ss(0.2, 0.7, sh);
        const st = 1 - ss(P.cl0 ?? 0.58, P.cl1 ?? 0.8, ny + (n2 - 0.5) * 0.12);
        if (st > 0) kat(q, q, kat(ara, rk, rk2, Math.sin(h * (P.band ?? 1.9) + n * 5) * 0.5 + 0.5), st);
        let em = 0,
          oz = sh > 0.5 || st > 0.5;
        if (Z.paint) {
          const o = Z.paint(x, z, h, ny, q, { n, n2, pd: e });
          if (o) {
            if (o.c) {
              q = o.c;
              oz = true;
            }
            if (o.g !== undefined) gr = o.g;
            if (o.f !== undefined) fl = o.f;
            if (o.em) em = o.em;
          }
        }
        if (Z.alan && Z.alan(x, z, -0.7)) gr = 0;
        const cav = Math.max(0, Math.min(1, ((l + r + u + d) / 4 - h) * 0.9));
        c[k4] = tex[k4] = q[0] * 255;
        c[k4 + 1] = tex[k4 + 1] = q[1] * 255;
        c[k4 + 2] = tex[k4 + 2] = q[2] * 255;
        c[k4 + 3] = em * 255;
        tex[k4 + 3] = gr * 255;
        aux[k4] = (1 - cav * 0.6) * 255;
        aux[k4 + 1] = h < wl + 0.1 ? 90 : (P.gloss || 0) * 255;
        // yolun kenarına uzaklık (−1…1 m); boyası bölgeye özel yerde gölgelendirici yola karışmaz
        aux[k4 + 2] = oz ? 255 : Math.max(0, Math.min(255, (this.PD[k] * 0.5 + 0.5) * 255));
        aux[k4 + 3] = gr * 255;
        ht[k4] = hf(h);
        ht[k4 + 1] = hf(fl);
      }
    const idx = new (W * W > 65535 ? Uint32Array : Uint16Array)(N * N * 6);
    let q = 0;
    for (let j = 0; j < N; j++)
      for (let i = 0; i < N; i++) {
        const a = j * W + i;
        idx[q++] = a;
        idx[q++] = a + W;
        idx[q++] = a + 1;
        idx[q++] = a + 1;
        idx[q++] = a + W;
        idx[q++] = a + W + 1;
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
    const lin = q => new THREE.Color().setRGB(q[0] ** 2.2, q[1] ** 2.2, q[2] ** 2.2);
    const m = toon({
      attr: 'acol',
      noRim: 1,
      zemin: 1,
      key: 'ter',
      uniforms: {
        uYol: { value: lin(pa) },
        uYolK: { value: lin(pb) },
        uKiyi: { value: Z.water && !wa ? wl0 : -99 },
        uKat: { value: yerKat(Z) },
        uKum: { value: Z.snow ? YN.kar : YN.kum },
      },
      declF: 'uniform vec3 uYol,uYolK; uniform float uKiyi,uKum; uniform vec4 uKat; uniform vec3 uDokP[' + YUZEY.length + '];',
      extraF: ZEMIN,
    });
    const M = new THREE.Mesh(g, m);
    M.receiveShadow = true;
    return M;
  }
}
/** yer boyası: iri renk dalgası, ot / yol / kaya / boş toprak dokuları, keskin ve pürüzlü yol kenarı, ıslak kıyı. uKat: katman sıraları */
const ZEMIN = /* glsl */ `{
  vec2 p=vWP.xz; vec4 g1=texture2D(uGur,p*.021), g2=texture2D(uGur,p*.11+.37), g3=texture2D(uGur,p*.43);
  gN2=normalize(vWN); float egim=gN2.y, ot=vAux.w; vec2 dx=dFdx(p), dy=dFdy(p);
  vec3 c=diffuseColor.rgb;
  c*=.86+g1.r*.2+g2.g*.09;
  c=mix(c,c*vec3(1.18,1.05,.7),ot*smoothstep(.55,.85,g1.g)*.6);
  c=mix(c,c*vec3(.76,.95,1.02),ot*smoothstep(.45,.15,g1.g)*.55);
  float kaya=smoothstep(.83,.68,egim+(g2.r-.5)*.2);
  if(kaya>.01){ float k=texture2D(uGur,vec2((p.x+p.y)*.03,vWP.y*.1)).b; c*=mix(1.,.8+k*.42,kaya); }
  float ic=step(vAux.z,.99), e=(vAux.z-.5)*2.+(g2.r-.5)*.75+(g3.a-.5)*.2+(g3.r-.5)*.24, yol=(1.-smoothstep(-.05,.05,e))*ic*(1.-kaya);
  vec3 yr=mix(uYol,uYolK,smoothstep(.3,.75,g2.r)); yr*=.93+g3.b*.14; yr*=1.-.24*smoothstep(-.5,-.02,e);
  c=mix(c,yr,yol);
  c*=1.-.22*smoothstep(.4,.0,e)*(1.-yol)*ic;
  float ky=vWP.y-uKiyi-(g2.g-.5)*.16, wk=smoothstep(1.1,.5,ky)*(1.-smoothstep(.3,.7,ot));
  float wo=smoothstep(.22,.55,ot+(g3.g-.5)*.3)*(1.-yol)*(1.-kaya), wb=max(0.,1.-kaya-yol-wo), L=0.;
  if(wo>.02){ vec3 q=uDokP[int(uKat.x)]; vec2 pr=mat2(.79,.61,-.61,.79)*p*.41; float uz=smoothstep(10.,46.,distance(vWP,cameraPosition)), a=yatay(p*q.x,uKat.x,q.y*wo*(1.-uz*.6),dx*q.x,dy*q.x).r, a2=texture(uDok,vec3(pr*q.x,uKat.x)).r, b=texture2D(uGur,p*.19).g; a=mix(a*.6+a2*.4,a2*.55+.226,uz); L+=wo*mix(1.,a*1.992*(.84+b*.32),q.z); }
  if(yol>.02){ vec3 q=uDokP[int(uKat.y)]; L+=yol*mix(1.,mix(yatay(p*q.x,uKat.y,q.y*yol,dx*q.x,dy*q.x).r*1.992,texture2D(uGur,p*.16+.6).g*.5+.75,.3),q.z); }
  if(kaya>.02){ vec3 q=uDokP[int(uKat.z)]; /* katmanlar yatay kalsın: yamaca yandan yansıt. Uzakta aynı doku iri ölçekle: küçük kareler kumaş gibi tekrar etmesin */ vec3 kn=normalize(gN2*vec3(1.,.4,1.)); float uk=smoothstep(9.,42.,distance(vWP,cameraPosition)), kr=0.; if(uk<.98) kr+=(1.-uk)*ucYon(vWP*q.x,kn,uKat.z,q.y*kaya*(1.-uk)).r; if(uk>.02) kr+=uk*(ucYon(vWP*q.x*.19+.37,kn,uKat.z,q.y*kaya*.8).r*.75+ucYon(vWP*q.x*.053+.11,kn,uKat.z,0.).r*.25); L+=kaya*mix(1.,kr*1.992,q.z); }
  if(wb>.02){ float l=wk>.5?uKum:uKat.w; vec3 q=uDokP[int(l)]; L+=wb*mix(1.,yatay(p*q.x,l,q.y*wb,dx*q.x,dy*q.x).r*1.992,q.z); }
  c*=L*L;
  if(ky<.5){ c*=mix(.62,1.,smoothstep(.04,.34+.08*sin(uTime*.9+p.x*.3+p.y*.2),ky)); }
  c*=1.-.13*smoothstep(.45,.95,dot(c,vec3(.3,.59,.11))); /* kar ve ak kum yanmasın */
  diffuseColor.rgb=c;
}`;
/** bölgenin yer dokuları: [ot, yol, kaya, boş]. Bölge tanımında Z.yuzey ile değiştirilebilir */
const yerKat = Z => {
  const P = Z.pal,
    kar = !!Z.snow,
    y = { ot: kar ? 'kar' : 'cim', yol: kar ? 'kar' : 'toprak', kaya: P.band ? 'tabaka' : 'kaya', bos: kar ? 'kar' : 'toprak', ...(Z.yuzey || {}) };
  return new THREE.Vector4(YN[y.ot], YN[y.yol], YN[y.kaya], YN[y.bos]);
};
// ---- çimen + çiçek: oyuncunun çevresinde sarmalayan örnekler ----
/** çim basamakları: [yakın yarıçap, m² başına yakın öbek, uzak yarıçap, m² başına uzak öbek, çiçek] */
const CIM = [
  [0, 0, 14, 2.2, 0.25],
  [0, 0, 17, 3.2, 0.35],
  [6.5, 6, 21, 3.8, 0.45],
  [8.5, 7.5, 26, 4.4, 0.55],
];
/** çim yaprağı ve çiçek gövdesinin köşe kodu: hepsi aynı malzeme, üç ayrı ağ */
const CIM_V = /* glsl */ `{
  vec2 c=mix(uPlayer.xz,uCim.xy,uGP.w); vec2 w=mod(ip.xy-c,uGP.z*2.)-uGP.z+c; vec2 uv=(w+uAlan.y+.5)/uAlan.x;
  vec4 gc=texture2D(uG,uv), hh=texture2D(uH,uv); float d=length(w-c);
  float k=gc.a*smoothstep(uGP.z,uGP.z*.72,d)*smoothstep(uGP.x*.62,uGP.x*.98+.001,length(w-mix(uPlayer.xz,uCim.xy,uGP.y))); k*=step(ip.z*.75+.12,gc.a);
  float isF=step(.5,gt.x), on=mix(1.,step(ip.w,hh.y),isF);
  float s=(.62+ip.z*.8)*k*on*uAlan.z*mix(1.,mix(.42,1.,smoothstep(2.5,8.,length(w-uPlayer.xz))),uAlan.w);
  s*=smoothstep(.7,2.2,length(w-uCim.zw)); /* kameranın dibini kapatmasın */
  if(uSer.w>.5){ vec2 sd=w-uSer.xy; float cs=cos(uSer.z),sn=sin(uSer.z); s*=max(step(.56,abs(cs*sd.x-sn*sd.y)),step(.86,abs(sn*sd.x+cs*sd.y))); }
  float hgt=gt.y, a=ip.w*6.28; vec3 q=transformed; q.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*q.xz; q*=s;
  /* esinti dalga dalga gezer: eğilen yerde uçlar parlar */
  float es=texture2D(uGur,w*.016-vec2(uTime*.045,uTime*.026)*(.6+.4*uWind)).r, dal=smoothstep(.45,.8,es)*min(uWind,2.4);
  q.x+=(sin(uTime*1.9+w.x*.5+w.y*.3)*.05+sin(uTime*4.1+w.x*1.3)*.02*uWind+dal*.16)*hgt*hgt; q.z+=dal*.09*hgt*hgt; q.y*=1.-dal*.14*hgt;
  vec2 dp=w-uPlayer.xz; float pd=length(dp), ez=smoothstep(.95,.12,pd); q.xz+=dp/(pd+.01)*ez*.34*hgt; q.y*=1.-ez*.6*hgt;
  for(int i=0;i<3;i++){ vec4 z=uIz[i]; if(z.z>0.){ vec2 e=w-z.xy; float r=length(e), m=smoothstep(z.z,z.z*.15,r); q.xz+=e/(r+.01)*m*.3*hgt; q.y*=1.-m*.6*hgt; } }
  transformed=vec3(w.x,hh.x,w.y)+q; float kar=uHava.y*.85;
  vec3 yaz=pow(gc.rgb,vec3(2.2)); vGC=yaz*(gt.x<.5?mix(.74,1.3,hgt)+vec3(.16,.14,-.02)*hgt*hgt*(.4+dal+ip.z*.5):vec3(1.));
  vGC=mix(vGC,vec3(.78,.84,.95),kar*smoothstep(.1,.8,hgt)); vGC*=1.-uHava.x*.16; vGT=gt.x; vR=ip.z;
}`;
export function makeGrass(T, Z, sv, savas) {
  const L = CIM[Math.max(0, Math.min(3, sv))],
    r = rng(5),
    G = new THREE.Group(),
    renk = (Z.flowers || ['#ffffff', '#ffd54a', '#f28fb0']).map(c => new THREE.Color(c)),
    ort = {
      uG: { value: T.gtex },
      uH: { value: T.htex },
      uAlan: { value: new THREE.Vector4(T.N + 1, T.off, Z.grassH || 1, savas ? 1 : 0) },
      uF1: { value: renk[0] },
      uF2: { value: renk[1] },
      uF3: { value: renk[2] },
    };
  const kat = (yap, R, ic, adet, dis) => {
    const p = [],
      ty = [],
      ix = [];
    yap(p, ty, ix);
    const g = new THREE.InstancedBufferGeometry(),
      n = Math.round(4 * R * R * adet),
      ip = new Float32Array(n * 4);
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    g.setAttribute(
      'normal',
      new THREE.Int8BufferAttribute(
        new Int8Array(p.length).map((_, i) => (i % 3 === 1 ? 127 : 0)),
        3,
        true,
      ),
    );
    g.setAttribute('gt', new THREE.Float32BufferAttribute(ty, 2));
    g.setIndex(ix);
    for (let i = 0; i < n; i++) ip.set([r() * R * 2, r() * R * 2, r(), r()], i * 4);
    g.setAttribute('ip', new THREE.InstancedBufferAttribute(ip, 4));
    g.instanceCount = n;
    const m = toon({
      side: THREE.DoubleSide,
      noRim: 1,
      upN: 1,
      dik: 1,
      key: 'grass',
      // x: içeriden boş bırakılan yarıçap, y: onun merkez payı, z: yarıçap, w: yamanın bakılan yöne kayması
      uniforms: { ...ort, uGP: { value: new THREE.Vector4(ic, ic / dis, R, R / dis) } },
      declV:
        'attribute vec2 gt; attribute vec4 ip; uniform sampler2D uG,uH; uniform vec4 uGP,uAlan,uSer,uCim,uHava,uIz[3]; varying vec3 vGC; varying float vGT; varying float vR;',
      declF: 'varying vec3 vGC; varying float vGT; varying float vR; uniform vec3 uF1,uF2,uF3;',
      extraV: CIM_V,
      extraF: 'diffuseColor.rgb = vGT<1.5? vGC*vec3(1.04,1.03,.9) : (vGT>2.6 ? vec3(.12,.07,.05) : (vR<.45?uF1:(vR<.75?uF2:uF3)));',
    });
    const M = new THREE.Mesh(g, m);
    M.frustumCulled = false;
    M.receiveShadow = true;
    G.add(M);
  };
  const yaprak = (p, ty, ix, a, o, h, w, lean, boy) => {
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
    if (boy) {
      P(-0.75, 0.5, lean * 0.3);
      P(0.75, 0.5, lean * 0.3);
      P(0, 1, lean);
      ix.push(b, b + 1, b + 2, b + 2, b + 1, b + 3, b + 2, b + 3, b + 4);
    } else {
      P(0, 1, lean);
      ix.push(b, b + 1, b + 2);
    }
  };
  const [Ry, ny, Ru, nu, nc] = L,
    kk = savas ? 0.62 : 1; // savaş alanı küçük: yama da küçülür
  if (Ry)
    kat(
      (p, ty, ix) => {
        for (let i = 0; i < 6; i++) yaprak(p, ty, ix, i * 1.05 + r(), i * 1.05, 0.16 + r() * 0.18, 0.036, 0.05 + r() * 0.1, 1);
      },
      Ry * (savas ? 1.15 : 1),
      0,
      ny,
      Ru,
    );
  kat(
    (p, ty, ix) => {
      for (let i = 0; i < 5; i++) yaprak(p, ty, ix, i * 1.26 + r(), i * 1.26, 0.17 + r() * 0.18, 0.05, 0.05 + r() * 0.1, 0);
    },
    Ru * kk,
    Ry * (savas ? 1.15 : 1),
    nu,
    Ru * kk,
  );
  kat(
    (p, ty, ix) => {
      const V = (x, y, z, t, e) => {
        p.push(x, y, z);
        ty.push(t, e);
      };
      V(-0.008, 0, 0, 1, 0);
      V(0.008, 0, 0, 1, 0);
      V(0, 0.42, 0, 1, 1);
      ix.push(0, 1, 2);
      V(0, 0.405, 0, 3, 1);
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * 6.283,
          q = k % 2 ? 0.045 : 0.088;
        V(Math.sin(a) * q, 0.42 + (k % 2 ? 0 : 0.028), Math.cos(a) * q, 2, 1);
      }
      for (let k = 0; k < 10; k++) ix.push(3, 4 + k, 4 + ((k + 1) % 10));
    },
    Ru * kk * 0.85,
    0,
    nc,
    Ru * kk,
  );
  return G;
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
    fragmentShader: `${glCommon} ${glGolge} ${glTemas} varying vec3 vWP; uniform sampler2D uH; uniform vec2 uGP; uniform vec3 uA,uB,uFoam; uniform vec4 uDisk; uniform float uEm,uWind;
    void main(){ vec2 p=vWP.xz, uv=(p+uGP.y+.5)/uGP.x; float inb=step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.); float dep=mix(6.,vWP.y-texture2D(uH,clamp(uv,0.,1.)).x,inb);
      vec3 V=cameraPosition-vWP; float uz=length(V); V/=uz;
      vec4 a=texture2D(uGur,p*.045+vec2(uTime*.011,uTime*.006)), b=texture2D(uGur,p*.1-vec2(uTime*.013,-uTime*.017)), ince=texture2D(uGur,p*.33+vec2(uTime*.03,-uTime*.022));
      float yak = smoothstep(60.,8.,uz); vec2 eg=(vec2(a.r-b.g,a.g-b.r)*.42+(ince.rg-.5)*.3*yak)*(.55+.45*min(uWind,2.));
      if(uHava.z>.02&&uz<26.) { vec2 h=vec2(halka(p*1.7),halka(p*2.6+4.7)); eg+=(h-.5*h.yx)*uHava.z*.5*smoothstep(26.,12.,uz); }
      vec3 N=normalize(vec3(eg.x,1.,eg.y)); float nv=clamp(dot(N,V),0.,1.), fr=.04+.96*pow(1.-nv,4.);
      float gun=max(max(uSunCol.r,uSunCol.g),uSunCol.b), gl=golgeAl(vWP,1.6);
      /* derinlik rengi: kıyıda dip görünür, açıkta koyulaşır */
      vec3 c=mix(uA,uB,1.-exp(-max(dep,0.)*.85)); c=mix(c,uB*.72,smoothstep(3.,7.,dep)*.45); c*=(.5+.5*uSunCol)*mix(.72,1.,gl); c*=mix(1.,.62,uGece);
      /* dipte oynaşan ışık ağı */
      float ag=abs(a.g+b.g-1.); c+=uA*uSunCol*smoothstep(.09,.0,ag)*.34*smoothstep(2.4,.15,dep)*gl;
      vec3 R=reflect(-V,N); R.y=abs(R.y); vec3 yns=mix(gokYansi(R),uFogB,smoothstep(.45,.0,R.y)*.65); yns=mix(yns,yns*1.12+.03,smoothstep(.55,.8,texture2D(uGur,R.xz/(R.y+.3)*.09).r));
      c=mix(c,yns,clamp(fr*.8,0.,.78));
      /* güneşin ya da ayın su üstündeki yolu ve tek tek parıltılar */
      vec3 H=normalize(V+uDisk.xyz); float nh=max(dot(N,H),0.); c+=uSunCol*(pow(nh,240.)*2.2+pow(nh,40.)*.2)*gl*uDisk.w;
      float pr=step(.9,texture2D(uGur,p*.61+vec2(uTime*.021,uTime*.013)).a*texture2D(uGur,p*.47-vec2(uTime*.017,uTime*.024)).a*1.55)*pow(nh,9.)*yak; c+=uSunCol*pr*1.5*gl*min(uDisk.w,1.);
      /* kıyı köpüğü: ince kenar, kıyıya yürüyen iki dalga, kopuk benekler */
      float kp=ince.r*.6+b.r*.4, w1=fract(uTime*.11+a.r*.35-dep*.9), dl=smoothstep(.0,.06,w1)*smoothstep(.34,.08,w1)*smoothstep(1.05,.12,dep);
      float fo=smoothstep(.2,.05,dep+(kp-.5)*.24)+dl*smoothstep(.36,.6,kp)*.85;
      fo=clamp(fo,0.,1.); vec3 fk=uFoam*(.42+.58*uSunCol)*mix(1.,.55,uGece); c=mix(c,fk,fo*.86);
      c*=1.-uLos; c+=lampLight(c,vWP,N)+(c*.6+.05)*temas(p+eg*1.5).rgb*uTemP.y*.9; c+=uA*uEm; c=waveSat(c,vWP); c=atmos(c,vWP,cameraPosition);
      float al=clamp(smoothstep(-.02,.6,dep)*.46+.4+fo*.45+fr*.3,0.,.96)*smoothstep(-.1,.04,dep+.02); gl_FragColor=vec4(c,al);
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
    uSP: { value: new THREE.Vector4(0.5, 0, 0, 1) }, // bulut, yıldız, aurora, güneş
    uAy: { value: new THREE.Vector4(0, 1, 0, 0) }, // ayın yönü, görünürlüğü
    uEvre: { value: 0.5 }, // ayın evresi (0 yeni ay, 0.5 dolunay)
    uGunes: { value: new THREE.Vector4(0, 1, 0, 1) }, // güneş diskinin yönü, görünürlüğü
    uKusak: { value: 0 }, // gökkuşağı
  };
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: u,
    vertexShader: 'varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
    fragmentShader: `${glCommon} varying vec3 vD; uniform vec3 uTop,uMid,uLow,uCloud,uCloudS; uniform vec4 uSP,uAy,uGunes; uniform float uEvre,uKusak;
    void main(){ vec3 d=normalize(vD); float y=d.y;
      vec3 c=mix(uLow,uMid,smoothstep(-.02,.2,y)); c=mix(c,uTop,smoothstep(.12,.75,y));
      float s=max(dot(d,uGunes.xyz),0.), gv=uGunes.w*uSP.w;
      /* güneşe bakan ufuk ısınır, karşısı serinler */
      float yan=dot(normalize(d.xz+1e-4),normalize(uGunes.xz+1e-4))*.5+.5; c=mix(c,uFogB,(yan*yan*.42)*exp(-max(y,0.)*7.)*gv);
      c+=uSunCol*(pow(s,60.)*.3+pow(s,8.)*.17)*gv*clamp(1.12-c,0.,1.);
      float kap=0.; vec3 bul=vec3(0.);
      if(y>.0){
        /* ince yüksek bulut: uzun fırça izleri */
        vec2 q=d.xz/(y+.22); float i1=texture2D(uGur,q*vec2(.05,.11)+vec2(uTime*.0009,0.)).b*texture2D(uGur,q*.041+vec2(uTime*.0006,.3)).r; float ink=smoothstep(.26,.62,i1)*min(1.,uSP.x*1.1)*.6*smoothstep(.04,.3,y);
        c=mix(c,mix(uCloud,uMid,.25),ink);
        /* kabarık alçak bulut: iki ölçek, güneşe bakan kenarı aydınlık */
        vec2 p=d.xz/(y+.17)*.095+vec2(uTime*.0011,uTime*.0004); float n=texture2D(uGur,p).r*.72+texture2D(uGur,p*3.1+.4).g*.28, e0=1.-uSP.x*.62;
        kap=smoothstep(e0-.02,e0+.12,n+.12)*smoothstep(.0,.14,y);
        if(kap>.002){ vec2 gy=normalize(uSun.xz+1e-4)*.02; float n2=texture2D(uGur,p+gy).r*.72+texture2D(uGur,(p+gy)*3.1+.4).g*.28; float isik=clamp(.5+(n-n2)*4.2,0.,1.); float ic=smoothstep(e0,e0+.36,n+.12);
          bul=mix(uCloudS,uCloud,clamp(isik*.85+.28-ic*.35,0.,1.)); bul+=uSunCol*pow(s,14.)*(1.-ic)*.5*gv; bul=mix(bul,mix(uLow,uMid,.35),smoothstep(.24,.02,y)*.6); }
      }
      float acik=1.-kap*.94;
      if(uSP.y>0.&&y>0.){ vec2 q=d.xz/(y+.35)*34.; vec2 i=floor(q); float h=hash12(i); vec2 f=fract(q)-.5; float st=smoothstep(.15+.1*fract(h*37.),0.,length(f+(vec2(hash12(i+3.),hash12(i+7.))-.5)*.6))*step(.84,h);
        vec3 yr=mix(vec3(.72,.82,1.),vec3(1.,.88,.7),fract(h*91.)); c+=yr*st*(.55+.45*sin(uTime*(1.2+h)+h*90.))*uSP.y*smoothstep(0.,.25,y)*1.15*acik;
        float sm=dot(d,normalize(vec3(.62,.28,-.73))); float kol=texture2D(uGur,d.xz/(y+.7)*.35).r; c+=vec3(.34,.36,.62)*smoothstep(.34,0.,abs(sm+(kol-.5)*.16))*(.25+kol*.75)*uSP.y*.34*smoothstep(.02,.4,y)*acik; }
      if(uSP.z>0.&&y>.02){ vec2 q=d.xz/(y+.25); float w=texture2D(uGur,vec2(q.x*.13+uTime*.005,q.y*.08)).r*2.; float b=0.; for(int k=0;k<3;k++){ float fk=float(k); float l=q.y*1.1+sin(q.x*1.3+w*1.7+uTime*.16+fk*2.)*.45-fk*.75+.6; b+=smoothstep(.34,0.,abs(l))*(.6+.4*texture2D(uGur,vec2(q.x*.6+fk*.4,uTime*.015)).g); } c+=mix(vec3(.12,.95,.62),vec3(.62,.3,1.),smoothstep(.15,.7,y))*b*uSP.z*smoothstep(.02,.22,y)*.55*acik; }
      c+=mix(uSunCol,vec3(1.),.35)*(smoothstep(.9991,.99945,s)*1.6+pow(s,700.)*1.1)*gv*(1.-kap*.75);
      if(uAy.w>0.){ float m=dot(d,uAy.xyz); if(m>.9){ vec3 sg=normalize(cross(vec3(0.,1.,0.),uAy.xyz)), yk=cross(uAy.xyz,sg); vec2 q=vec2(dot(d,sg),dot(d,yk))/.036; float r=length(q);
          float dsk=smoothstep(1.,.94,r), f=cos(uEvre*6.2832), sn=sign(.5-uEvre), kn=q.x*sn-f*sqrt(max(0.,1.-q.y*q.y)); float ay=dsk*smoothstep(-.06,.06,kn);
          float le=texture2D(uGur,q*.13+.31).r; c=mix(c,vec3(1.,.97,.86)*(1.02-.2*smoothstep(.45,.75,le)),ay*uAy.w*(1.-kap*.6)); c+=vec3(.14,.16,.26)*dsk*(1.-ay)*uAy.w*.35; c+=vec3(.55,.62,.95)*(pow(max(m,0.),260.)*.34+pow(max(m,0.),1400.)*.25)*uAy.w*(.35+.65*(.5-.5*f)); } }
      c=mix(c,bul,kap*.95);
      if(uKusak>0.){ float m=dot(d,-normalize(vec3(uGunes.x,.32,uGunes.z))), a=acos(clamp(m,-1.,1.)), k=(a-.70)/.075; if(k>0.&&k<1.){ vec3 g=clamp(abs(mod((1.-k)*4.6+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.); c+=g*uKusak*.26*smoothstep(0.,.2,k)*smoothstep(1.,.8,k)*smoothstep(-.02,.12,y); } }
      c=mix(c,vec3(.93,.95,1.),uHava.w*(.35+.4*kap)); /* şimşek */
      float des=uWave.z<900.?uWave.w*.75:0.; float l=dot(c,vec3(.3,.59,.11)); c=mix(c,vec3(l)*vec3(.85,.86,1.),des)*(1.-uLos); gl_FragColor=vec4(c+serpinti(),1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  });
  const M = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), m);
  M.frustumCulled = false;
  M.renderOrder = 1; // dolu cisimlerden sonra: arkada kalan gök boyanmaz
  M.u = u;
  return M;
}
// uzak dağ silüetleri: her sıra uzaklaştıkça havanın rengine karışır, dibi pus içinde
/** ufuktaki dağlar: iki halka hâlinde gerçek kabartma; yamaçlar güneşe göre ışır, etek ot, yukarısı kaya, tepe kar */
export function makeMountains(Z) {
  const M = Z.mount;
  if (!M) return null;
  const g = new THREE.Group(),
    u = (g.u = { uTon: { value: new THREE.Color('#ffffff') }, uPus: { value: 0 } }),
    L = M.layers || [
      [95, 16, '#8fb0c9', 0.9],
      [130, 30, '#a9c4dc', 2.3],
    ],
    kar = new THREE.Color(M.snow || '#ffffff'),
    P = Z.pal || {},
    ot = new THREE.Color(P.g2 || '#6db858'),
    kaya = new THREE.Color(P.rock || '#a89a90'),
    p = [],
    nr = [],
    hs = [],
    rk = [],
    ix = [],
    n = 220,
    m = 11;
  L.forEach(([R, H, c, sd], sira) => {
    const C = new THREE.Color(c),
      b = p.length / 3,
      W = n + 1,
      Y = new Float32Array(W * (m + 1)),
      yer = (i, k) => {
        const a = (i / n) * Math.PI * 2,
          r = R * (0.88 + 0.22 * (k / m));
        return [Math.cos(a) * r, Math.sin(a) * r];
      };
    for (let i = 0; i <= n; i++) {
      const q = i === n ? 0 : (i / n) * Math.PI * 2,
        rd = M.ridged
          ? 1 - Math.abs(fbm(Math.cos(q) * 3.4 + sd * 9, Math.sin(q) * 3.4 + sd, 4) * 2 - 1) * 1.6
          : fbm(Math.cos(q) * 3 + sd * 9, Math.sin(q) * 3 + sd, 4) * 1.3,
        h = H * Math.max(0.15, rd) * (1 + (noise(q * 26, sd * 7) - 0.5) * 0.1);
      for (let k = 0; k <= m; k++) {
        const t = k / m,
          [x, z] = yer(i === n ? 0 : i, k),
          s = 1 - Math.abs(fbm(x * 0.075 + sd * 5, z * 0.075, 4) * 2 - 1), // sırt ve dereler
          e = ss(0, 1, t) * 0.55 + t * 0.45;
        Y[k * W + i] = -12 + (h + 12) * e * (0.72 + 0.42 * s * (0.35 + 0.65 * t)) + (noise(x * 0.35, z * 0.35) - 0.5) * H * 0.05 * t;
      }
    }
    for (let k = 0; k <= m; k++)
      for (let i = 0; i <= n; i++) {
        const [x, z] = yer(i, k),
          y = Y[k * W + i],
          i0 = i ? i - 1 : n - 1,
          i1 = i < n ? i + 1 : 1,
          k0 = Math.max(0, k - 1),
          k1 = Math.min(m, k + 1),
          A = yer(i0, k),
          B = yer(i1, k),
          D = yer(i, k0),
          E = yer(i, k1),
          u = [B[0] - A[0], Y[k * W + i1] - Y[k * W + i0], B[1] - A[1]],
          v = [E[0] - D[0], Y[k1 * W + i] - Y[k0 * W + i], E[1] - D[1]],
          q = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]],
          l = (q[1] < 0 ? -1 : 1) * (Math.hypot(...q) || 1);
        p.push(x, y, z);
        nr.push(q[0] / l, q[1] / l, q[2] / l);
        hs.push((i / n) * Math.PI * 2, sira / L.length, H, R);
        rk.push(C.r, C.g, C.b);
        if (i < n && k < m) {
          const o = b + k * W + i;
          ix.push(o, o + W, o + 1, o + 1, o + W, o + W + 1);
        }
      }
  });
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  G.setAttribute('normal', new THREE.Float32BufferAttribute(nr, 3));
  G.setAttribute('hd', new THREE.Float32BufferAttribute(hs, 4));
  G.setAttribute('hr', new THREE.Float32BufferAttribute(rk, 3));
  G.setIndex(ix);
  const mt = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      ...U,
      ...u,
      uKar: { value: new THREE.Vector4(kar.r, kar.g, kar.b, M.snow ? 0.52 : 1e4) },
      uOt: { value: ot },
      uKaya: { value: kaya },
    },
    vertexShader:
      'attribute vec4 hd; attribute vec3 hr; varying vec3 vWP,vC,vN; varying vec4 vD; void main(){ vec4 p=modelMatrix*vec4(position,1.); vWP=p.xyz; vD=hd; vC=hr; vN=normal; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `${glCommon} uniform highp sampler2DArray uDok; varying vec3 vWP,vC,vN; varying vec4 vD; uniform vec3 uTon,uOt,uKaya; uniform vec4 uKar; uniform float uPus;
      void main(){ vec2 q=vec2(vD.x*vD.w,vWP.y); vec4 g=texture2D(uGur,q*vec2(.012,.02)+vD.y), g2=texture2D(uGur,q*vec2(.05,.07)+g.r*.12);
        vec4 t=texture(uDok,vec3(q/15.,${YN.tabaka}.)), t2=texture(uDok,vec3(q.yx/9.+.3,${YN.kaya}.));
        vec3 N=normalize(vN), T=vec3(-sin(vD.x),0.,cos(vD.x)); vec2 dh=(t.gb-.502)*.9+(t2.bg-.502)*.6; N=normalize(N-(T*dh.x+vec3(0.,1.,0.)*dh.y)*1.1);
        float yk=clamp((vWP.y+4.)/(vD.z+4.),0.,1.), dik=1.-N.y, isik=max(dot(N,uSun),0.);
        /* etek ot, sarp ve yüksek yer kaya */
        vec3 yer=mix(uOt*(.55+.3*g2.g),uKaya*(.5+.55*t.r)*(.7+.6*t2.r),smoothstep(.28,.62,dik*.55+yk*.62+(g2.r-.5)*.35));
        vec3 c=mix(yer,vC,mix(.34,.66,vD.y*2.));
        c=mix(c,uKar.rgb*.84,smoothstep(uKar.w*vD.z-1.5,uKar.w*vD.z+2.5,vWP.y+(g2.r-.5)*vD.z*.34-dik*vD.z*.14)*(.86+.14*g2.g)); c=mix(c,vec3(.86,.9,.97),uHava.y*.6*smoothstep(.75,.35,dik));
        c*=mix(vec3(.46,.54,.74),vec3(1.12,1.06,.96),smoothstep(-.05,.9,isik))*(.86+.28*t.a); c*=uTon;
        float s=pow(max(dot(normalize(vWP-cameraPosition),uSun),0.),5.); vec3 fc=mix(uFogA,uFogB,s*.8);
        float pus=mix(.13,.36,vD.y)+exp(-max(vWP.y+1.,0.)/(vD.z*.26))*.62; c=mix(c,fc,clamp(pus+uPus,0.,.985));
        float des=uWave.z<900.?uWave.w*.75:0.; float l=dot(c,vec3(.3,.59,.11)); c=mix(c,vec3(l)*vec3(.88,.9,1.),des)*(1.-uLos);
        gl_FragColor=vec4(c+serpinti(),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const e = new THREE.Mesh(G, mt);
  e.renderOrder = 0.4;
  e.frustumCulled = false;
  g.add(e);
  return g;
}
