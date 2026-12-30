// Oyunun ortak görünümü: iki tonlu yumuşak ışık, kenar ışığı, boyalı gölge, renk dalgası, yönlü sis, ıslaklık ve kar
import * as THREE from 'three';
import { gurultu } from './gurultu.js';
import { YUZEY } from './yuzeyler.js';
const bosDoku = () => {
  const t = new THREE.DataTexture(new Uint8Array(4), 1, 1);
  t.needsUpdate = true;
  return t;
};
const bosGolge = () => {
  const t = new THREE.DepthTexture(1, 1);
  t.compareFunction = THREE.LessEqualCompare;
  t.needsUpdate = true;
  return t;
};
const bosDizi = () => {
  const n = YUZEY.length,
    t = new THREE.DataArrayTexture(
      new Uint8Array(4 * n).fill(128).map((x, i) => (i % 4 === 3 ? 255 : x)),
      1,
      1,
      n,
    );
  t.needsUpdate = true;
  return t;
};
export const U = {
  uDok: { value: bosDizi() }, // yüzey dokuları (gfx/doku.js doldurur)
  uDokP: { value: YUZEY.map(y => new THREE.Vector3(1 / y.m, 0, y.r)) }, // 1/boy, kabartma, renk payı
  uTime: { value: 0 },
  uSun: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() },
  uSunCol: { value: new THREE.Color(1, 0.95, 0.85) },
  uFogA: { value: new THREE.Color('#cfe6f2') },
  uFogB: { value: new THREE.Color('#ffe2b8') },
  uFogP: { value: new THREE.Vector4(18, 90, 2, 0.12) }, // yakın, uzak, taban yükseklik, yükseklik yoğunluğu
  uRim: { value: new THREE.Color('#fff2d8') },
  uRimP: { value: 0.38 },
  uWave: { value: new THREE.Vector4(0, 0, 9999, 1) }, // merkez xz, yarıçap (renkli bölge), dışarıdaki doygunluk kaybı
  uPlayer: { value: new THREE.Vector3() },
  uSer: { value: new THREE.Vector4(0, 0, 0, 0) },
  uWind: { value: 1 },
  uGece: { value: 0 },
  uLamp: { value: new THREE.Vector4(0, 0, 0, 0) },
  uLampCol: { value: new THREE.Color('#ffc873') },
  uGur: { value: gurultu() }, // ortak gürültü dokusu
  // gölge: harita, dünyadan haritaya matris, (açık, doku adımı, normal payı), gölgenin renk tonu
  uGolH: { value: bosGolge() }, // gölge kapalıyken de karşılaştırmalı bir doku bağlı kalmalı; yoksa kart çizimi reddeder
  uGolM: { value: new THREE.Matrix4() },
  uGolP: { value: new THREE.Vector4(0, 0, 0, 0) },
  // uzak gölge: bölgenin tamamı, seyrek
  uGolH2: { value: bosGolge() },
  uGolM2: { value: new THREE.Matrix4() },
  uGolP2: { value: new THREE.Vector4(0, 0, 0, 0) },
  uDisk: { value: new THREE.Vector4(0, 1, 0, 1) }, // gökte görünen güneş ya da ay: yön ve parlaklık (suya düşen yol)
  uGolT: { value: new THREE.Color(0.9, 0.95, 1.08) },
  // yere değen eşyanın gölgesi (A) ve gece ışık havuzları (RGB): kuş bakışı harita; (ölçek, ışık gücü, açık)
  uTemas: { value: bosDoku() },
  uTemP: { value: new THREE.Vector4(0, 0, 0, 0) },
  uHava: { value: new THREE.Vector4(0, 0, 0, 0) }, // ıslaklık, kar örtüsü, yağış, şimşek
  uBulG: { value: 0 }, // yerde gezen bulut gölgesinin koyuluğu
  uGokT: { value: new THREE.Color('#4aa6e0') },
  uGokM: { value: new THREE.Color('#a9dcf0') },
  uCim: { value: new THREE.Vector4(0, 0, 0, 0) }, // çim yamasının merkezi (xz) ve kamera (xz)
  // savaş efektleri: çevreye vuran ışık (yer ve yarıçap, renk × güç) ve çevrenin loşluğu
  uVur: { value: new THREE.Vector4(0, 0, 0, 0) },
  uVurC: { value: new THREE.Color(0, 0, 0) },
  uLos: { value: 0 },
  uIz: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] }, // çimi ezen canlılar: xz, yarıçap
};
export const glCommon = /* glsl */ `
uniform float uTime; uniform vec3 uSun, uSunCol, uFogA, uFogB, uRim, uLampCol, uGokT, uGokM; uniform vec3 uVurC; uniform float uRimP, uGece, uBulG, uLos; uniform vec4 uFogP, uWave, uLamp, uHava, uVur; uniform sampler2D uGur;
float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float vnoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y); }
/* 8 bitlik ekranda gökyüzü ve sis şerit şerit görünmesin */
float serpinti(){ return (fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))-.5)*.0078; }
vec3 waveSat(vec3 c, vec3 wp){
  if(uWave.w<=0.||uWave.z>900.) return c;
  float d=length(wp.xz-uWave.xy), n=texture2D(uGur,wp.xz*.03).r*4.-.5;
  float ic=uWave.z-d-n, k=smoothstep(3.,-1.,ic)*uWave.w, bu=step(.5,uWave.z)*smoothstep(9.,16.,uWave.z);
  float l=dot(c,vec3(.3,.59,.11)); vec3 g=mix(vec3(l),vec3(.42,.43,.55)*(l*1.55+.05),.6);
  c=mix(c,g,k*.86);
  float hat=smoothstep(1.9,0.,abs(ic)), kuyruk=smoothstep(9.,0.,ic)*step(0.,ic); /* parlak cephe ve ardında sönen sıcak iz */
  return c+uLampCol*(hat*mix(.1,1.15,bu)+kuyruk*kuyruk*.3*bu*(.4+.6*texture2D(uGur,wp.xz*.11+uTime*.05).g));
}
vec3 atmos(vec3 c, vec3 wp, vec3 cam){
  vec3 v=wp-cam; float d=length(v); v/=d; float f=smoothstep(uFogP.x,uFogP.y,d); f*=f*.6+.4;
  float h=exp(-max(wp.y-uFogP.z,0.)*.35)*uFogP.w*smoothstep(4.,40.,d);
  float s=pow(max(dot(v,uSun),0.),5.); vec3 fc=mix(uFogA,uFogB,s*.85); fc*=1.-uLos; return mix(c,fc,clamp(max(f,h),0.,1.))+serpinti();
}
vec3 lampLight(vec3 base, vec3 wp, vec3 n){ vec3 r=vec3(0.); if(uVur.w>0.){ vec3 l=uVur.xyz-wp; float d=length(l), a=max(0.,1.-d/uVur.w); r=(base*.85+.05)*uVurC*a*a*(.45+.55*max(0.,dot(n,l/d)))*1.9; } if(uLamp.w<=0.) return r; vec3 l=uLamp.xyz-wp; float d=length(l); float a=max(0.,1.-d/uLamp.w); return r+base*uLampCol*a*a*(.35+.65*max(0.,dot(n,l/d)))*2.6*mix(1.,.5,smoothstep(.3,.85,dot(base,vec3(.3,.59,.11)))); }
/* gökyüzünün yansıması: yön yukarı baktıkça tepe rengine döner */
vec3 gokYansi(vec3 r){ return mix(mix(uFogA,uGokM,smoothstep(0.,.25,r.y)),uGokT,smoothstep(.2,.9,r.y)); }
/* yağmur halkaları: her hücrede bir damla */
float halka(vec2 p){ vec2 i=floor(p); float h=hash12(i), t=fract(uTime*(.9+h*.5)+h*7.), r=length(fract(p)-.5-(vec2(hash12(i+7.3),hash12(i+3.1))-.5)*.4); return smoothstep(.07,0.,abs(r-t*.42))*(1.-t)*step(.25,h); }
`;
/** gölge haritası ve bulut gölgesi okuma */
export const glGolge = /* glsl */ `
uniform highp sampler2DShadow uGolH,uGolH2; uniform mat4 uGolM,uGolM2; uniform vec4 uGolP,uGolP2; uniform vec3 uGolT;
float golgeUzak(vec3 wp){ if(uGolP2.x<=0.) return 1.; vec3 s=(uGolM2*vec4(wp,1.)).xyz; vec2 e=abs(s.xy-.5); float kn=max(e.x,e.y); if(kn>=.5||s.z>=1.) return 1.;
  float t=uGolP2.y, z=s.z-.0006; vec4 g=vec4(texture(uGolH2,vec3(s.xy+vec2(.5,-1.2)*t,z)),texture(uGolH2,vec3(s.xy+vec2(1.2,.5)*t,z)),texture(uGolH2,vec3(s.xy+vec2(-.5,1.2)*t,z)),texture(uGolH2,vec3(s.xy+vec2(-1.2,-.5)*t,z)));
  return mix(dot(g,vec4(.25)),1.,smoothstep(.46,.5,kn)); }
float golgeAl(vec3 wp, float yay){
  if(uGolP.x<=0.) return 1.;
  vec3 s=(uGolM*vec4(wp,1.)).xyz; vec2 e=abs(s.xy-.5); float kn=max(e.x,e.y); if(kn>=.5) return golgeUzak(wp); if(s.z>=1.) return 1.;
  float t=uGolP.y*yay; float r;
  if(uGolP.w>1.5&&yay<2.){ /* dokuz örnekli yumuşak çadır */ float u=t*1.7; r=texture(uGolH,s)*4.; r+=(texture(uGolH,vec3(s.xy+vec2(u,0.),s.z))+texture(uGolH,vec3(s.xy-vec2(u,0.),s.z))+texture(uGolH,vec3(s.xy+vec2(0.,u),s.z))+texture(uGolH,vec3(s.xy-vec2(0.,u),s.z)))*2.; r+=texture(uGolH,vec3(s.xy+u,s.z))+texture(uGolH,vec3(s.xy-u,s.z))+texture(uGolH,vec3(s.xy+vec2(u,-u),s.z))+texture(uGolH,vec3(s.xy+vec2(-u,u),s.z)); r*=.0625; }
  else { vec4 g=vec4(texture(uGolH,vec3(s.xy+vec2(.4,-1.1)*t,s.z)),texture(uGolH,vec3(s.xy+vec2(1.1,.4)*t,s.z)),texture(uGolH,vec3(s.xy+vec2(-.4,1.1)*t,s.z)),texture(uGolH,vec3(s.xy+vec2(-1.1,-.4)*t,s.z)));
  r=dot(g,vec4(.25)); }
  float w=smoothstep(.42,.5,kn); return w>0.?mix(r,golgeUzak(wp),w):r;
}
float bulutG(vec2 p){ return uBulG<=0.?1.:1.-uBulG*smoothstep(.5,.68,texture2D(uGur,p*.0045+vec2(uTime*.0016,uTime*.0007)).r); }
`;
/** kuş bakışı temas haritası: rgb gece ışığı, a yere değme koyuluğu */
export const glTemas = /* glsl */ `
uniform sampler2D uTemas; uniform vec4 uTemP;
vec4 temas(vec2 p){ return uTemP.z>0.?texture2D(uTemas,p*uTemP.x+.5):vec4(0.); }
`;
/** yüzey dokusu: kabartma ekran türeviyle normale işlenir, teğet bilgisi gerekmez */
export const glDok = /* glsl */ `
uniform highp sampler2DArray uDok; vec3 gN2=vec3(0.,1.,0.); vec2 gDh=vec2(0.);
vec3 egik(vec3 N,vec2 dh){ vec3 sx=dFdx(vWP),sy=dFdy(vWP),r1=cross(sy,N),r2=cross(N,sx); float d=dot(sx,r1); vec3 g=dh.x*r1+dh.y*r2; float e=abs(d)+1e-9; return normalize(e*N-sign(d)*g*min(1.,1.1*e/(length(g)+1e-12))); }
/* bazı çiziciler yönlü süzmede tek tük boş nokta döndürür: o noktada düz yüzey */
vec4 dokG(vec3 p,vec2 dx,vec2 dy){ vec4 a=textureGrad(uDok,p,dx,dy); return a.r<.03||a.r>1.?vec4(.502,.502,.502,1.):a; }
/* üç yönden kaplama: P doku karesinde konum, l katman; dh'ye eğim eklenir */
vec4 ucYon(vec3 P,vec3 N,float l,float guc){ vec3 dx=dFdx(P),dy=dFdy(P),w=max(abs(N)-.28,0.); w*=w; w/=w.x+w.y+w.z+1e-5; vec4 t=vec4(0.);
  if(w.y>.03){ vec4 a=dokG(vec3(P.xz,l),dx.xz,dy.xz); vec2 g=(a.gb-.502)*w.y*guc; t+=a*w.y; gDh+=vec2(dot(g,dx.xz),dot(g,dy.xz)); }
  if(w.x>.03){ vec4 a=dokG(vec3(P.zy,l),dx.zy,dy.zy); vec2 g=(a.gb-.502)*w.x*guc; t+=a*w.x; gDh+=vec2(dot(g,dx.zy),dot(g,dy.zy)); }
  if(w.z>.03){ vec4 a=dokG(vec3(P.xy,l),dx.xy,dy.xy); vec2 g=(a.gb-.502)*w.z*guc; t+=a*w.z; gDh+=vec2(dot(g,dx.xy),dot(g,dy.xy)); }
  return t; }
vec4 yatay(vec2 p,float l,float guc,vec2 dx,vec2 dy){ vec4 a=dokG(vec3(p,l),dx,dy); vec2 g=(a.gb-.502)*guc; gDh+=vec2(dot(g,dx),dot(g,dy)); return a; }
`;
/**
 * Ortak malzeme. o: { attr:'acol' | null, map, sway, extraV, extraF, side, transparent, creature, decal, upN, noRim, noWave, noFog,
 *   zemin: arazi (ıslaklık, kar, temas), dik: gölge ve ışık köşede hesaplanır (çim), kart: yaprak kartları (1 keskin kenar, 2 yumuşak örtü) }
 */
export function toon(o = {}) {
  const m = new THREE.MeshLambertMaterial({
    color: o.color || '#ffffff',
    map: o.map || null,
    side: o.side ?? THREE.FrontSide,
    transparent: !!o.transparent,
    alphaTest: o.alphaTest || 0,
    vertexColors: false,
    depthWrite: o.depthWrite ?? true,
  });
  const L = (m.userData.u = {
    uFlash: { value: new THREE.Vector4(1, 1, 1, 0) },
    uHue: { value: 0 },
    uMist: { value: 0 },
    uDiss: { value: 0 },
    uGlow: { value: 1 },
    uBoy: { value: 1 },
    uHay: { value: new THREE.Vector4(0, 0, 0, 0) }, // hayalet: ışıltı rengi, gücü
    uHayY: { value: new THREE.Vector2(0, 0.4) }, // eteğin dağıldığı yükseklik
    ...(o.uniforms || {}),
  });
  const key =
    'toon' +
    JSON.stringify([o.attr, !!o.map, o.sway, o.creature, o.key || 0, o.decal, o.flatN, o.zemin, o.dik, o.upN, o.noRim, o.doku, o.kart]) +
    (o.extraV || '').length +
    (o.extraF || '').length;
  const canli = !!o.creature,
    esya = !!o.attr && !canli && !o.zemin, // binalar, ağaçlar, eşya
    dok = esya || o.zemin,
    kosede = canli || o.dik; // gölge köşede: canlının bütünü için tek örnek, çimde yaprak başına
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, L);
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
      varying vec3 vWP; varying vec3 vWN; ${o.attr ? 'attribute vec4 acol; attribute vec4 aux; varying vec4 vCol; varying vec4 vAux;' : ''}
      ${esya ? 'attribute float yer; varying float vYer; attribute vec2 kuv; attribute vec4 kd; varying vec2 vKuv; varying vec3 vYP; flat varying vec4 vKd; flat varying float vKr; uniform vec3 uDokP[' + YUZEY.length + '];' : ''}
      ${kosede ? 'varying vec4 vIsik;' : ''} ${canli ? 'varying float vYk; uniform vec4 uHay; uniform vec2 uHayY;' : ''}
      uniform float uTime, uWind; uniform vec3 uPlayer; ${kosede ? 'uniform vec3 uSun; uniform float uBulG, uBoy; uniform sampler2D uGur;' + glGolge + glTemas : ''} ${o.declV || ''}
      ${o.decal ? 'attribute vec2 dcell; attribute vec2 duv; uniform vec4 uCells; varying vec2 vDuv;' : ''}`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
      ${canli ? 'vYk=position.y; if(uHay.a>0.){ float hk=1.-smoothstep(uHayY.x,uHayY.y*1.6,position.y); transformed.x+=(sin(uTime*1.9+position.y*9.+position.z*4.)*.03+sin(uTime*3.3+position.y*17.)*.012)*hk; transformed.z+=cos(uTime*1.6+position.y*8.+position.x*5.)*.028*hk; }' : ''}
      ${o.attr ? 'vCol=vec4(pow(acol.rgb,vec3(2.2)),acol.a); vAux=aux;' : ''} ${esya ? 'vYer=(1.-yer)*12.7; { int dk=int(kd.x+.5); vec3 dp=uDokP[dk]; vKd=vec4(kd.x,kd.y,dp.x,dp.y); vKr=dp.z*(.94+kd.z*.0005); vKuv=kuv/512.; vYP=position; }' : ''}
      ${o.decal ? 'float dc=dcell.y<.5?uCells.x:(dcell.y<1.5?uCells.y:0.); vDuv=vec2((dc+.02+duv.x*.96)/5.,1.-(dcell.x+1.-(.02+duv.y*.96))/uCells.z);' : ''}
      ${
        o.sway
          ? `{ vec3 ip=vec3(0.);
        #ifdef USE_INSTANCING
          ip=instanceMatrix[3].xyz;
        #endif
        float w=${o.sway === 'aux' ? 'aux.z' : 'max(0.,position.y)'}; float ph=ip.x*.5+ip.z*.37+position.x*.6+position.z*.21; transformed.x+=(sin(uTime*1.7+ph)*.06+sin(uTime*3.1+ph*2.)*.025)*w*uWind; transformed.z+=cos(uTime*1.4+ph)*.045*w*uWind; transformed.y+=sin(uTime*2.3+ph*1.7)*.018*w*uWind; }`
          : ''
      }
      ${o.extraV || ''}
      ${
        o.kart
          ? /* yaprak öbeği bakana doğru döner, ama öbeğin yüzüne de yaslanır */ `if(kd.y>9.){ float kk=kd.y-10., ka=kd.z*.0246, kb=kd.w*.005; vec2 kq=vec2(mod(kk,2.),floor(kk*.5+.01))*2.-1.; kq=mat2(cos(ka),sin(ka),-sin(ka),cos(ka))*kq;
        vec3 kv=normalize(cameraPosition-(modelMatrix*vec4(position,1.)).xyz), kn=normalize(mix(normal,kv,.7)), kt=normalize(cross(vec3(0.,1.,.001),kn)), kc=cross(kn,kt);
        float kr=sin(uTime*2.3+position.x*3.1+position.z*2.3+kd.z)*.05*uWind; transformed+=(kt*(kq.x+kr*kq.y)+kc*kq.y)*kb+kn*kb*.12; }`
          : ''
      }`,
      )
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
      { vec4 wpp=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          wpp=instanceMatrix*wpp;
        #endif
        vWP=(modelMatrix*wpp).xyz; vWN=inverseTransformDirection(transformedNormal,viewMatrix);
        ${canli ? 'vec3 gm=(modelMatrix*vec4(0.,uBoy*.55,0.,1.)).xyz; vIsik=vec4(temas(gm.xz).rgb*uTemP.y,mix(.3,1.,golgeAl(gm+uSun*(uBoy*.75+.4),5.))*bulutG(gm.xz));' : ''}
        ${o.dik ? 'vIsik=vec4(0.,0.,0.,golgeAl(vWP+vec3(0.,.12,0.),1.4)*bulutG(vWP.xz)); { vec4 te=temas(vWP.xz); vIsik.rgb=te.rgb*uTemP.y; vGC*=1.-te.a*.45*(1.-.6*gt.y); }' : ''} }`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
      ${glCommon} ${glGolge} ${kosede ? 'varying vec4 vIsik;' : glTemas}
      varying vec3 vWP; varying vec3 vWN; ${canli ? 'varying float vYk; uniform vec4 uHay; uniform vec2 uHayY;' : ''} uniform vec4 uFlash; uniform float uHue,uMist,uDiss,uGlow; ${o.attr ? 'varying vec4 vCol; varying vec4 vAux;' : ''} ${esya ? 'varying float vYer;' : ''} ${o.declF || ''}
      float gGol=1., gNL=0.;
      ${o.decal ? 'uniform sampler2D uAtlas; varying vec2 vDuv;' : ''}
      ${dok ? glDok : ''} ${esya ? 'varying vec2 vKuv; varying vec3 vYP; flat varying vec4 vKd; flat varying float vKr;' : ''}
      vec3 hueRot(vec3 c,float a){ const vec3 k=vec3(.57735); float ca=cos(a); return c*ca+cross(k,c)*sin(a)+k*dot(k,c)*(1.-ca); }`,
      )
      .replace(
        '#include <lights_lambert_pars_fragment>',
        THREE.ShaderChunk.lights_lambert_pars_fragment
          .replace(
            'float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',
            // iki ton: belirgin ama yumuşak bir ışık sınırı, üstünde geniş bir geçiş. Sınırda gölge sıcak bir hatla erir
            `float nl=dot(geometryNormal,directLight.direction);
	float dotNL=(.56*smoothstep(-.12,.2,nl)+.44*smoothstep(-.45,.95,nl))*gGol; gNL=dotNL;
	float gec=4.*gGol*(1.-gGol);`,
          )
          .replace('vec3 irradiance = dotNL * directLight.color;', 'vec3 irradiance = dotNL * directLight.color * mix(vec3(1.),vec3(1.16,.95,.8),gec*.55);'),
      )
      .replace(
        '#include <color_fragment>',
        `
      ${o.attr ? 'diffuseColor.rgb*=vCol.rgb;' : ''}
      ${o.decal ? 'vec4 dt=texture2D(uAtlas,vDuv); if(dt.a<.02) discard; diffuseColor=vec4(dt.rgb/max(dt.a,.001),dt.a);' : ''}
      ${
        esya
          ? `gN2=normalize(vWN); ${o.kart ? '' : 'if(!gl_FrontFacing) gN2=-gN2;'}
      { vec4 dk; if(vKd.y>2.5&&vKd.y<3.5) dk=ucYon(vYP*vKd.z,gN2,vKd.x,vKd.w); else { dk=texture(uDok,vec3(vKuv,vKd.x)); vec2 g=(dk.gb-.502)*vKd.w; gDh=vec2(dot(g,dFdx(vKuv)),dot(g,dFdy(vKuv))); }
        float kl=dk.r*1.992; diffuseColor.rgb*=mix(1.,kl*kl,vKr);
        ${o.kart ? `vec2 kx=dFdx(vKuv)*512.,ky=dFdy(vKuv)*512.; float al=dk.a*(1.+max(0.,.5*log2(max(dot(kx,kx),dot(ky,ky))))*.32); ${o.kart === 2 ? 'al=clamp((al-.5)/max(fwidth(al),.02)+.5,0.,1.); if(al<.04) discard; diffuseColor.a=al;' : 'if(al<.5) discard;'}` : ''} }`
          : ''
      }
      ${o.extraF || ''}
      ${
        canli
          ? `if(uHay.a>0.&&vYk<uHayY.y){ /* etek dibe doğru sis gibi seyrelir */ float hs=smoothstep(uHayY.x,uHayY.y,vYk+(vnoise(vWP.xz*7.+vec2(uTime*.4,-uTime*.3))-.5)*.16), hn=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))); if(hn>.12+.95*hs) discard; }
      if(uHue!=0.) diffuseColor.rgb=max(hueRot(diffuseColor.rgb,uHue),0.);
      if(uDiss>0.){ float n=vnoise(vWP.xz*9.+vWP.y*7.)*.6+vnoise(vWP.xy*17.)*.4; if(n<uDiss) discard; }`
          : ''
      }
      ${
        esya || o.zemin
          ? `float yuk=normalize(vWN).y; vec4 tm=temas(vWP.xz);
      if(uHava.y>0.){ float kn=smoothstep(.42,.72,yuk+(texture2D(uGur,vWP.xz*.21).r-.5)*.5-(1.-uHava.y)*.55)*uHava.y; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.86,.96),kn*.94); }
      diffuseColor.rgb*=1.-uHava.x*.3*smoothstep(-.2,.6,yuk);`
          : ''
      }`,
      )
      .replace(
        '#include <normal_fragment_begin>',
        dok
          ? 'if(!gl_FrontFacing&&' +
              (o.zemin ? 'true' : 'false') +
              ') gN2=-gN2; gN2=egik(gN2,gDh); vec3 normal=normalize((viewMatrix*vec4(gN2,0.)).xyz); vec3 nonPerturbedNormal=normal;'
          : o.upN
            ? 'vec3 normal=normalize(vNormal); vec3 nonPerturbedNormal=normal;'
            : '#include <normal_fragment_begin>' +
              (o.doku
                ? '\ngN2=normalize(vWN); if(!gl_FrontFacing) gN2=-gN2; ' +
                  (o.doku === 1 ? 'if(uDoku>.5&&vKuv.x>0.) gN2=kabart(gN2);' : '') +
                  ' normal=normalize((viewMatrix*vec4(gN2,0.)).xyz);'
                : ''),
      )
      .replace(
        '#include <lights_lambert_fragment>',
        `#include <lights_lambert_fragment>
      ${kosede ? 'gGol=' + (canli ? 'uGolP.w>.5?golgeAl(vWP+normalize(vWN)*(uGolP.z*1.5)+uSun*.03,1.)*bulutG(vWP.xz):' : '') + 'vIsik.a;' : 'gGol=golgeAl(vWP+normalize(vWN)*uGolP.z,1.)*bulutG(vWP.xz);'}`,
      )
      .replace(
        '#include <opaque_fragment>',
        `
      { vec3 N=normalize(vWN), V=normalize(cameraPosition-vWP); ${o.doku || dok ? 'N=gN2;' : o.upN ? '' : 'if(!gl_FrontFacing) N=-N;'} vec3 base=diffuseColor.rgb;
        /* gölgede kalan yer ortamın rengine çalar */
        outgoingLight*=mix(uGolT,vec3(1.),smoothstep(0.,.75,gNL));
        ${
          o.attr
            ? `float ao=vAux.x; ${esya ? 'ao*=mix(.66,1.,smoothstep(0.,.5,vYer)); ao*=1.-tm.a*.5*smoothstep(.16,.02,vYer);' : ''} ${o.zemin ? 'ao*=1.-tm.a*.62;' : ''}
        outgoingLight*=mix(vec3(.40,.34,.50),vec3(1.),ao);
        float gl=vAux.y; ${esya ? 'gl=max(gl,uHava.x*.34*smoothstep(.1,.9,N.y));' : ''}
        if(gl>.01){ vec3 H=normalize(V+uSun); float sp=pow(max(dot(N,H),0.),mix(18.,90.,gl)); outgoingLight+=uSunCol*sp*gl*.75*mix(.25,1.,gGol); float fr=pow(clamp(1.-dot(N,V),0.,1.),4.); vec3 yn=gokYansi(reflect(-V,N)); ${canli ? '/* maden: parlaklık .9 yazılı yüzeyler çevreyi kendi rengiyle yansıtır */ float mt=smoothstep(.035,.012,abs(gl-.9)); if(mt>0.) outgoingLight=mix(outgoingLight,outgoingLight*.55+mix(vec3(dot(yn,vec3(.34))),yn,.2)*(.35+1.1*smoothstep(-.15,.45,reflect(-V,N).y))*diffuseColor.rgb*(1.15+fr)+uSunCol*diffuseColor.rgb*pow(max(dot(N,H),0.),14.)*.55*mix(.3,1.,gGol),mt);' : ''} outgoingLight+=yn*gl*(.07+fr*.4); }`
            : 'float ao=1.;'
        }
        ${esya && o.sway ? '{ float yap=smoothstep(.03,.22,vAux.z)*(1.-vCol.a); if(yap>0.){ float ar=pow(max(dot(-V,uSun),0.),3.)*.75+max(dot(-N,uSun),0.)*.3; outgoingLight+=base*vec3(1.05,1.12,.45)*uSunCol*ar*yap*mix(.3,1.,gGol)*.85; } }' : ''}
        ${esya || o.zemin ? 'if(uTemP.y>0.) outgoingLight+=base*tm.rgb*uTemP.y*' + (esya ? 'exp(-vYer*.33)*(.55+.45*max(0.,1.-abs(N.y)))' : '1.') + ';' : ''}
        ${kosede ? 'outgoingLight+=base*vIsik.rgb;' : ''}
        outgoingLight*=1.-uLos*${canli ? '.25' : '1.'};
        /* el feneri, pencere ışığının üstüne binince yer yanmasın */
        outgoingLight+=lampLight(base,vWP,N)${o.zemin ? '*(1.-.55*min(1.,dot(tm.rgb,vec3(.45))*uTemP.y))' : o.dik ? '*(1.-.55*min(1.,dot(vIsik.rgb,vec3(.45))))' : ''};
        ${o.noRim ? '' : 'float rim=pow(clamp(1.-dot(N,V),0.,1.),2.8), yon=smoothstep(-.4,.7,dot(N,uSun)); outgoingLight+=(mix(uGokM*.55,uRim,yon)*rim*uRimP*smoothstep(-.5,.5,N.y+yon*.6))*(base*.75+.25)*ao*mix(.55,1.,gGol);'}
        ${
          esya
            ? `if(vKd.x>${YUZEY.length - 1.5}){ /* pencere camı: gündüz göğü yansıtır, akşam içerinin ışığı görünür */
        vec3 R=reflect(-V,N); R.y=abs(R.y)*.75+.1; float nv=clamp(dot(N,V),0.,1.), fr=.34+.55*pow(1.-nv,3.), bl=texture2D(uGur,R.xz*.3+R.y*.17).r;
        vec3 gun=mix(base*vec3(.24,.19,.2)*(.55+.45*gGol),gokYansi(R)*(.62+.6*bl),fr)*mix(vec3(.55,.5,.62),vec3(1.),ao)+uSunCol*pow(max(dot(N,normalize(V+uSun)),0.),140.)*.8*gGol;
        outgoingLight=mix(gun,base*1.35+base*base*.5,smoothstep(.06,.5,uGece)*min(1.,vCol.a*1.35)*uGlow); } else`
            : ''
        }
        ${o.attr ? 'outgoingLight=mix(outgoingLight,base*1.35+base*base*.5,' + (o.doku ? 'gEm' : 'vCol.a') + '*uGlow);' + (canli || o.zemin ? '' : ' if(vAux.w>.01) outgoingLight=mix(outgoingLight,mix(base*1.15,vec3(1.,.56,.16),.66)*1.25,vAux.w*uGece);') : ''}
        ${
          canli
            ? `if(uMist>0.){ float n=vnoise(vWP.xy*4.+vec2(uTime*.35,uTime*.5))*.6+vnoise(vWP.zy*7.-uTime*.4)*.4; float l=dot(outgoingLight,vec3(.33)); vec3 mc=mix(vec3(.05,.02,.12),vec3(.42,.2,.72),l*1.3); outgoingLight=mix(outgoingLight,mc,uMist*(.52+.4*n)); outgoingLight+=vec3(.55,.2,1.)*pow(clamp(1.-dot(N,V),0.,1.),3.)*uMist*.9; }
        if(uHay.a>0.){ float hf=1.-clamp(dot(N,V),0.,1.), hd=1.-smoothstep(uHayY.x,uHayY.y*1.5,vYk); outgoingLight+=uHay.rgb*uHay.a*(pow(hf,2.2)*.75+.1+hd*.35)*(.9+.1*sin(uTime*2.+vYk*6.)); }
        if(uDiss>0.) outgoingLight+=uLampCol*2.*uDiss;`
            : ''
        }
        /* parlak yerler yanmadan yumuşar */ { vec3 yk=max(outgoingLight-.7,0.); outgoingLight=min(outgoingLight,.7)+.3*(1.-exp(-yk/.3)); }
        ${o.noWave ? '' : 'outgoingLight=waveSat(outgoingLight,vWP);'}
        outgoingLight=mix(outgoingLight,uFlash.rgb,uFlash.a);
        ${o.noFog ? '' : 'outgoingLight=atmos(outgoingLight,vWP,cameraPosition);'}
        ${o.finalF || ''}
      }
      #include <opaque_fragment>`,
      );
  };
  if (o.kart === 2) {
    // örtü çok örnekli kenar yumuşatmaya verilir; saydamlık tuvale sızmasın diye ayrı toplanır
    m.alphaToCoverage = true;
    m.blending = THREE.CustomBlending;
    m.blendSrc = THREE.OneFactor;
    m.blendDst = THREE.ZeroFactor;
    m.blendSrcAlpha = m.blendDstAlpha = THREE.OneFactor;
  }
  return m;
}
