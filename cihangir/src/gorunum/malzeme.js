// Tüm modellerin ortak malzemesi: köşe rengi × gri detay dokusu dizisi × AO, gece penceresi, rüzgâr, parça animasyonu
import * as T from 'three'; import { ortak, isikla } from './isik.js'; export { ortak };

export async function dokuYukle(url) {
  const r = await fetch(url), bm = await createImageBitmap(await r.blob());
  const N = 256, K = 16, c = document.createElement('canvas'); c.width = N; c.height = N * K;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(bm, 0, 0);
  const d = x.getImageData(0, 0, N, N * K).data, u = new Uint8Array(N * N * K);
  // dikey çevir: v yukarı
  for (let k = 0; k < K; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) u[(k * N + (N - 1 - j)) * N + i] = d[((k * N + j) * N + i) * 4];
  const t = new T.DataArrayTexture(u, N, N, K);
  t.format = T.RedFormat; t.type = T.UnsignedByteType; t.wrapS = t.wrapT = T.RepeatWrapping;
  t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  ortak.uDoku.value = t; return t;
}

const V_ON = `
attribute vec4 aRenk; attribute vec4 aMeta; attribute vec2 aUv; attribute float aSalla;
#ifdef TAKIMLI
attribute vec3 iTakim;
#endif
#ifdef CANLI
attribute vec4 iAnim; uniform vec3 uPivot[10];
#endif
uniform vec3 uTakim; uniform float uZaman, uRuzgar;
varying vec3 vRenk; varying float vAo; varying vec2 vDUv; varying float vKat; varying float vIsi; varying vec3 vMal;
// doku katmanına göre [kabartma, parlama, parlama keskinliği]
const vec3 MAL[16]=vec3[16](vec3(0.,.05,20.),vec3(.05,.07,30.),vec3(.085,.03,12.),vec3(.10,.11,24.),vec3(.05,.04,16.),vec3(.07,.02,10.),vec3(.022,.02,10.),vec3(.06,.08,24.),vec3(.04,.50,34.),vec3(.08,.05,14.),vec3(.02,.03,8.),vec3(.06,.03,14.),vec3(.07,0.,10.),vec3(.02,.55,60.),vec3(.09,.03,10.),vec3(.02,.6,70.));
`;
const V_NORMAL = `
#ifdef CANLI
{ int prc = int(aMeta.y+.5); vec4 an = iAnim; mat3 R = parcaDon(prc, an); objectNormal = R*objectNormal; }
#endif
`;
const V_FN = `
#ifdef CANLI
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0., 0.,c,s, 0.,-s,c);}
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0., -s,c,0., 0.,0.,1.);}
// iAnim: x=faz, y=yürüme(0..1), z=saldırı(0..1), w=ölüm/çömelme
mat3 parcaDon(int p, vec4 a){
  float t=uZaman*a.x*0.+uZaman; float f=t*8.5+a.x*6.283; float s=sin(f)*a.y, v=sin(t*7.+a.x*6.283);
  #ifdef ATLI
  float g=t*11.+a.x*6.283;
  if(p==1) return rx(sin(g)*.75*a.y); if(p==2) return rx(sin(g+.6)*.75*a.y); if(p==3) return rx(sin(g+3.4)*.7*a.y); if(p==4) return rx(sin(g+2.8)*.7*a.y);
  if(p==5) return rx(sin(g)*.09*a.y); if(p==6) return rx(-.35*a.y+sin(g)*.12*a.y);
  if(p==8) return rx(-max(0.,v)*1.5*a.z-.12*s); if(p==9) return rx(.1*s);
  #else
  if(p==1) return rx(s*.8); if(p==2) return rx(-s*.8);
  if(p==3) return rx(-s*.55-max(0.,v)*1.9*a.z); if(p==4) return rx(s*.45-a.z*(ATIS)*.9);
  if(p==5) return rx(.06*sin(f*2.)*a.y);
  if(p==9) return rx(-max(0.,sin(t*1.6+a.x*6.283))*1.5*a.z);
  if(p==8||p==7) return rx(t*3.*a.y);
  #endif
  return mat3(1.);
}
#endif
`;
const V_POS = `
vRenk = aRenk.rgb; vAo = aRenk.a; vDUv = aUv; vKat = aMeta.x; vIsi = 0.; vMal = MAL[int(aMeta.x+.5)];
if(aMeta.x<.5 && aRenk.r>.72 && aRenk.g>.50 && aRenk.b<.40 && aRenk.r-aRenk.b>.42) vMal=vec3(0.,.95,30.);
#ifdef USE_INSTANCING
#ifndef TAKIMLI
if(aMeta.x>13.5 && aMeta.x<14.5){ float hs=fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453); vRenk*=mix(vec3(.84,.90,.86),vec3(1.16,1.07,.96),hs); }
#endif
#endif
{ vec3 tk = uTakim;
#ifdef TAKIMLI
 tk = iTakim;
#endif
 if(aMeta.z>.5 && aMeta.z<1.5) { float lum=dot(vRenk,vec3(.3,.55,.15)); vRenk = tk.x<0. ? vRenk : tk*(.62+lum*.75); }
 if(aMeta.z>1.5) vIsi = aMeta.z>2.5 ? 2. : 1.; }
#ifdef CANLI
{ int prc = int(aMeta.y+.5); vec4 an = iAnim; mat3 R = parcaDon(prc, an); vec3 pv = uPivot[prc]; transformed = R*(transformed-pv)+pv;
  #ifdef ATLI
  transformed.y += abs(sin(uZaman*11.+an.x*6.283))*.10*an.y; if(prc>=7||prc==0) transformed.z += 0.;
  #else
  transformed.y += abs(sin(uZaman*8.5+an.x*6.283))*.06*an.y;
  #endif
  if(an.w>0.){ float k=an.w; transformed = rz(k*1.5)*transformed; transformed.y -= k*.12; }
}
#else
#ifdef DEGIRMEN
if(aMeta.y>6.5 && aMeta.y<7.5){ float a=uZaman*.7; vec2 p=transformed.xy-uMil.xy; transformed.xy = uMil.xy+vec2(p.x*cos(a)-p.y*sin(a), p.x*sin(a)+p.y*cos(a)); }
#endif
#endif
if(aSalla>0.){ vec4 wp = vec4(transformed,1.);
#ifdef USE_INSTANCING
 wp = instanceMatrix*wp;
#endif
 wp = modelMatrix*wp; float w=uZaman*2.2+wp.x*.35+wp.z*.27; transformed.x += aSalla*(sin(w)*.16+sin(w*2.7)*.05)*uRuzgar; transformed.z += aSalla*cos(w*.9+transformed.x*3.)*.14*uRuzgar; }
`;
const F_ON = `
precision highp sampler2DArray;
uniform sampler2DArray uDoku; uniform float uGece; uniform vec3 uTon; uniform float uSolma;
varying vec3 vRenk; varying float vAo; varying vec2 vDUv; varying float vKat; varying float vIsi; varying vec3 vMal;
`;
const F_RENK = `
{ float k = floor(vKat+.5); float d = texture(uDoku, vec3(vDUv, k)).r*1.35;
  vec3 c = vRenk*vRenk*(vRenk*.35+.65);
  diffuseColor.rgb = c*d*uTon;
  iAo = smoothstep(0.,1.,vAo*1.06); diffuseColor.rgb *= mix(vec3(.50,.50,.60), vec3(1.), iAo);
  iH = d*vMal.x; iPar = vMal.y*(.55+d*.45); iUs = vMal.z; iYap = k==14.?1.:0.;
}
`;
const F_ISI = `
{ float k = floor(vKat+.5); vec3 pr = vec3(0.);
  if(k==13.){ float d = texture(uDoku, vec3(vDUv, k)).r*1.35; pr = vec3(1.,.62,.22)*smoothstep(.7,1.,d)*uGece*4.2; }
  if(vIsi>.5) pr = vRenk*vRenk*(vIsi>1.5 ? .25+uGece*7. : 2.4+.5*sin(uZaman*9.+vDUv.x*7.));
  totalEmissiveRadiance += pr; }
`;

/** sec: {takimli, canli, atli, atis, degirmen, pivot:[Vector3], ton, takim, cift} */
export function malzeme(sec = {}) {
  const m = new T.MeshLambertMaterial({ side: sec.cift ? T.DoubleSide : T.FrontSide, transparent: !!sec.saydam, opacity: 1, fog: sec.sis !== false });
  const u = { uTon: { value: new T.Color(sec.ton ?? 0xffffff) }, uSolma: { value: 1 }, uTakim: { value: new T.Vector3(-1, 0, 0) } };
  if (sec.takim) { const c = new T.Color(sec.takim).convertLinearToSRGB(); u.uTakim.value.set(c.r, c.g, c.b); }
  if (sec.canli) { const p = sec.pivot || []; u.uPivot = { value: Array.from({ length: 10 }, (_, i) => p[i] ? new T.Vector3(...p[i]) : new T.Vector3()) }; }
  if (sec.degirmen) u.uMil = { value: new T.Vector3(...sec.degirmen) };
  m.userData.u = u; m.defines = {};
  if (sec.takimli) m.defines.TAKIMLI = ''; if (sec.canli) { m.defines.CANLI = ''; m.defines.ATIS = (sec.atis ? 1 : 0).toFixed(1); } if (sec.atli) m.defines.ATLI = ''; if (sec.degirmen) m.defines.DEGIRMEN = '';
  m.onBeforeCompile = s => {
    isikla(s); Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + V_ON + (sec.degirmen ? 'uniform vec3 uMil;' : '') + V_FN)
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + V_NORMAL)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + V_POS);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + F_ON)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + F_RENK)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + F_ISI);
  };
  m.customProgramCacheKey = () => Object.keys(m.defines).join() + (sec.atis ? 'A' : '');
  return m;
}
