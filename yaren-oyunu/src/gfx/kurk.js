// Yenilenen ottomonların kaplaması ve tüyü. Tüy: aynı ağın iç içe ince katmanları; her katmanda tel kesitleri çizilir, uca doğru incelir
import * as THREE from 'three';
import { toon } from './materials.js';
import { KARE } from './kare.js';
export const KURK = { kat: 14 }; // en çok katman; kalite çarpanı KARE.tuy (0 kapatır)
/** uzaklığa göre katman sayısı: yakında sık, uzakta seyrek */
export const katSay = d => KARE.tuy && Math.max(4, Math.round(KURK.kat * KARE.tuy * (d < 5 ? 1 : d < 8 ? 0.72 : 0.5)));
const yukle = (bayt, renkli, bicim = THREE.RGBAFormat, kap = KARE.kap) => {
  const t = new THREE.Texture();
  t.format = bicim;
  t.flipY = false;
  t.colorSpace = renkli ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = KARE.kap ? 1 : renkli ? 4 : 2;
  const o = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
  if (kap) Object.assign(o, { resizeWidth: kap, resizeHeight: kap, resizeQuality: 'medium' }); // zayıf cihaz: dörtte bir bellek
  t.bitti = createImageBitmap(new Blob([bayt], { type: 'image/webp' }), o).then(b => {
    t.image = b;
    t.needsUpdate = true;
  });
  return t;
};
/** paketten çıkan baytlardan kaplama takımı: renk, kabartma (tek kanal), tüy boyu + ışıma (iki kanal); hazır olana dek model köşe renkleriyle çizilir */
export function dokuTakimi(renk, kab, mas) {
  const T = { r: yukle(renk, true), k: yukle(kab, false, THREE.RedFormat), m: yukle(mas, false, THREE.RGFormat, KARE.kap >> 1), hazir: { value: 0 } };
  T.bitti = Promise.all([T.r.bitti, T.k.bitti, T.m.bitti]).then(
    () => (T.hazir.value = 1),
    () => (T.hazir.value = 0),
  );
  T.dispose = () => {
    T.r.dispose();
    T.k.dispose();
    T.m.dispose();
  };
  return T;
}
// tel haritası: serpiştirilmiş kıl uçları (R: tel boyu, G: telin kendi tonu, B: tutam). Döşenebilir, bir kez hesaplanır
const TEL_N = 256,
  TEL_H = 44;
let TEL = null;
function telDokusu() {
  if (TEL) return TEL;
  const d = new Uint8Array(TEL_N * TEL_N * 4),
    r = (i, j, k) => {
      let h = Math.imul((((i % TEL_H) + TEL_H) % TEL_H) + 1, 374761393) ^ Math.imul((((j % TEL_H) + TEL_H) % TEL_H) + 7 * k + 1, 668265263);
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
    },
    gurultu = (x, y, n) => {
      const q = (i, j) => r((i % n) + 3, (j % n) + 5, 9 + n),
        i = Math.floor(x * n),
        j = Math.floor(y * n);
      let a = x * n - i,
        b = y * n - j;
      a = a * a * (3 - 2 * a);
      b = b * b * (3 - 2 * b);
      return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b;
    };
  for (let y = 0; y < TEL_N; y++)
    for (let x = 0; x < TEL_N; x++) {
      const u = ((x + 0.5) / TEL_N) * TEL_H,
        w = ((y + 0.5) / TEL_N) * TEL_H,
        I = Math.floor(u),
        J = Math.floor(w);
      let en = 0,
        ton = 0;
      for (let j = -1; j < 2; j++)
        for (let i = -1; i < 2; i++) {
          const a = I + i,
            b = J + j,
            q = Math.hypot(a + r(a, b, 1) - u, b + r(a, b, 2) - w) / 1.05,
            h = q < 1 ? (0.55 + 0.45 * r(a, b, 3)) * (1 - Math.pow(q, 1.5)) : 0;
          if (h > en) {
            en = h;
            ton = r(a, b, 4);
          }
        }
      const o = (y * TEL_N + x) * 4,
        tut = gurultu(x / TEL_N, y / TEL_N, 11) * 0.65 + gurultu(x / TEL_N, y / TEL_N, 5) * 0.35;
      d[o] = en * 255;
      d[o + 1] = ton * 255;
      d[o + 2] = tut * 255;
      d[o + 3] = 255;
    }
  TEL = new THREE.DataTexture(d, TEL_N, TEL_N);
  TEL.wrapS = TEL.wrapT = THREE.RepeatWrapping;
  TEL.magFilter = THREE.LinearFilter;
  TEL.minFilter = THREE.LinearMipmapLinearFilter;
  TEL.generateMipmaps = true;
  TEL.anisotropy = 2;
  TEL.needsUpdate = true;
  return TEL;
}
const OKU = /* glsl */ `
  varying vec2 vKuv; uniform sampler2D uRenk,uKab,uMas; uniform float uDoku; float gEm=0.; vec3 gN2=vec3(0.);
  /* yükseklik görselinden kabartma: ekran türeviyle, teğet bilgisi gerekmez */
  vec3 kabart(vec3 N){ vec2 dx=dFdx(vKuv),dy=dFdy(vKuv); float h=texture2D(uKab,vKuv).r, a=texture2D(uKab,vKuv+dx).r-h, b=texture2D(uKab,vKuv+dy).r-h; vec3 sx=dFdx(vWP),sy=dFdy(vWP),r1=cross(sy,N),r2=cross(N,sx); float d=dot(sx,r1); return normalize(abs(d)*N-sign(d)*(a*r1+b*r2)*.026); }`;
export const dokuMalzeme = T =>
  toon({
    attr: 'acol',
    creature: 1,
    doku: 1,
    key: 'doku',
    uniforms: { uRenk: { value: T.r }, uKab: { value: T.k }, uMas: { value: T.m }, uDoku: { value: 0 } },
    declV: 'attribute vec2 kuv; attribute vec4 kurk; varying vec2 vKuv;',
    // tüy boyu 1/255 yazılı köşeler alevdir: dalgalanır
    extraV: 'vKuv=kuv; if(kurk.x>.002&&kurk.x<.006){ float az=uTime*7.+position.y*34.; transformed.x+=sin(az+position.z*20.)*.0075; transformed.z+=cos(az*.83+position.x*20.)*.0075; transformed.y+=sin(uTime*11.+position.x*60.+position.z*50.)*.006; }',
    declF: OKU,
    // sade örgüde kaplama yeri yoktur (0,0): köşe renkleriyle çizilir
    extraF: 'gEm=vCol.a; if(uDoku>.5&&vKuv.x>0.){ diffuseColor.rgb=texture2D(uRenk,vKuv).rgb; gEm=texture2D(uMas,vKuv).g; }',
  });
export function kurkMalzeme(T, u) {
  const m = toon({
    attr: 'acol',
    creature: 1,
    doku: 2,
    key: 'kurk',
    uniforms: { uRenk: { value: T.r }, uKab: { value: T.k }, uMas: { value: T.m }, uDoku: u.uDoku, uTel: { value: telDokusu() }, uTuy: { value: 1 }, uTb: { value: 0.05 }, uKatN: { value: KURK.kat } },
    declV: 'attribute vec2 kuv; attribute vec4 kurk; attribute float kat; varying vec2 vKuv; varying vec3 vKb,vKn; varying vec2 vKt; uniform float uTuy,uTb,uKatN;',
    // uç yerçekimiyle ve tarak yönüne yatar, hafifçe rüzgârla oynar
    extraV: `vKuv=kuv; { float kl=kurk.x*uTb*uTuy, t=kat/uKatN; vec3 kd=normalize(kurk.yzw*2.-1.0001); vKb=position; vKn=normal; vKt=vec2(t,kl);
      float ru=sin(uTime*2.1+position.x*9.+position.y*7.)*.5+sin(uTime*3.7+position.z*13.)*.3;
      transformed+=normalize(normal)*kl*t*(1.-.38*t)+kd*kl*t*t*(.95+ru*.12); }`,
    declF:
      OKU +
      /* glsl */ `
      varying vec3 vKb,vKn; varying vec2 vKt; uniform sampler2D uTel;`,
    extraF: /* glsl */ `
      if(vKt.y<.0012) discard;
      { vec3 b=abs(vKn); vec2 q=b.y>b.x&&b.y>b.z?vKb.xz:(b.x>b.z?vKb.zy:vKb.xy); vec4 tl=texture2D(uTel,q*5.2), tu=texture2D(uTel,q.yx*1.45+.37), ky=texture2D(uMas,vKuv);
        float kisa=uDoku>.5?clamp(ky.r*1.04-.02,0.,1.):1., H=(tu.r*.86+tl.r*.42)*mix(.86,1.12,tu.b)*kisa, w=max(fwidth(H)*.45,.02), a=smoothstep(vKt.x*.92-w,vKt.x*.92+w,H); if(a<.14) discard;
        if(uDoku>.5) diffuseColor.rgb=texture2D(uRenk,vKuv).rgb; gEm=uDoku>.5?ky.g*(1.-vKt.x):0.;
        float lu=dot(diffuseColor.rgb,vec3(.3,.6,.1)), kok=mix(.54,.84,lu); diffuseColor.rgb*=mix(kok,mix(1.18,1.3,lu),smoothstep(0.,.75,vKt.x))*(1.+(tl.g-.5)*mix(.3,.13,lu)+(tu.g-.5)*mix(.24,.11,lu)); diffuseColor.a=a; }`,
  });
  m.alphaToCoverage = true;
  // kapsama için yazılan saydamlık tuvale sızmasın: renk olduğu gibi, saydamlık toplanarak 1'de kalır
  m.blending = THREE.CustomBlending;
  m.blendSrc = THREE.OneFactor;
  m.blendDst = THREE.ZeroFactor;
  m.blendSrcAlpha = m.blendDstAlpha = THREE.OneFactor;
  for (const k of ['uFlash', 'uHue', 'uMist', 'uDiss', 'uGlow', 'uBoy', 'uHay', 'uHayY']) m.userData.u[k] = u[k];
  return m;
}
/** tüy ağı: yalnız tüylü üçgenler, katman sayısı kadar örnek */
export function kurkAgi(g, ix, tuy) {
  const G = new THREE.InstancedBufferGeometry(),
    L = [];
  for (const k in g.attributes) G.setAttribute(k, g.attributes[k]);
  for (let i = 0; i < ix.length; i += 3) if (tuy[ix[i] * 4] + tuy[ix[i + 1] * 4] + tuy[ix[i + 2] * 4] > 6) L.push(ix[i], ix[i + 1], ix[i + 2]);
  if (!L.length) return null;
  G.setIndex(new THREE.BufferAttribute(new ix.constructor(L), 1));
  const N = KURK.kat,
    a = new Float32Array(N);
  for (let i = 0; i < N; i++) a[i] = i + 1;
  G.setAttribute('kat', new THREE.InstancedBufferAttribute(a, 1));
  G.instanceCount = N;
  G.boundingSphere = g.boundingSphere;
  G.boundingBox = g.boundingBox;
  return G;
}
