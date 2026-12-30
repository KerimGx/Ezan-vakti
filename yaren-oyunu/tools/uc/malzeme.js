// Three.js malzemeleri: ışıkla gerçekçi davranan gövde, tel tel tüy, camsı göz, alev, ışıltı. Desenler görsel dosyası değil, gölgelendiricide hesaplanır
import * as THREE from 'three';
export const SAAT = { value: 0 },
  GUNES = { value: new THREE.Vector3(-0.45, 0.75, 0.5).normalize() },
  KAT = { value: 22 };
/** '#rrggbb' → GLSL vec3 (doğrusal) */
export const R = h => {
  const c = new THREE.Color(h);
  return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;
};
export const GL = /* glsl */ `
  float h13(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
  float gur(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float fbm(vec3 p){ return gur(p)*.55+gur(p*2.1+7.)*.3+gur(p*4.3+3.)*.15; }
  float yum(vec3 p,vec3 c,vec3 r){ return length((p-c)/r); }
  float mas(float d,float y){ return 1.-smoothstep(1.-y,1.+y,d); }`;
const doku3 = (n, kap) => {
  const t = new THREE.Data3DTexture(new Uint8Array(n * n * n * 4), n, n, n);
  t.format = THREE.RGBAFormat;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  kap(t.image.data);
  return t;
};
/** üç boyutlu hücre dokusu: R,G,B en yakın köke yön, A kökün rastgele tonu; ya da R tel yüksekliği, G ton */
function hucreDoku(n, h, tel) {
  return doku3(n, d => {
    const r = new Float32Array(h * h * h * 4);
    let s = 1234567 + h * 77 + (tel ? 5 : 0);
    for (let i = 0; i < r.length; i++) {
      s = (Math.imul(s, 1664525) + 1013904223) | 0;
      r[i] = ((s ^ (s >>> 15)) >>> 0) / 4294967296;
    }
    let o = 0;
    for (let z = 0; z < n; z++)
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++, o += 4) {
          const u = ((x + 0.5) / n) * h,
            w = ((y + 0.5) / n) * h,
            q = ((z + 0.5) / n) * h,
            I = Math.floor(u),
            J = Math.floor(w),
            K = Math.floor(q);
          let en = 9,
            bx = 0,
            by = 0,
            bz = 0,
            ton = 0,
            yuk = 0;
          for (let c = -1; c < 2; c++)
            for (let b = -1; b < 2; b++)
              for (let a = -1; a < 2; a++) {
                const e = ((((I + a + h) % h) + h * (((J + b + h) % h) + h * ((K + c + h) % h))) | 0) * 4,
                  dx = I + a + 0.15 + r[e] * 0.7 - u,
                  dy = J + b + 0.15 + r[e + 1] * 0.7 - w,
                  dz = K + c + 0.15 + r[e + 2] * 0.7 - q,
                  m = dx * dx + dy * dy + dz * dz;
                if (tel) {
                  const l = Math.sqrt(m) / 0.82,
                    H = l < 1 ? (0.6 + 0.4 * r[e + 3]) * (1 - l * Math.sqrt(l)) : 0;
                  if (H > yuk) {
                    yuk = H;
                    ton = r[e + 1];
                  }
                } else if (m < en) {
                  en = m;
                  bx = dx;
                  by = dy;
                  bz = dz;
                  ton = r[e + 3];
                }
              }
          if (tel) {
            d[o] = yuk * 255;
            d[o + 1] = ton * 255;
            d[o + 3] = 255;
          } else {
            d[o] = (bx * 0.5 + 0.5) * 255;
            d[o + 1] = (by * 0.5 + 0.5) * 255;
            d[o + 2] = (bz * 0.5 + 0.5) * 255;
            d[o + 3] = ton * 255;
          }
        }
  });
}
let TEL, TUTAM;
const VARY = /* glsl */ `varying vec3 vR,vRN,vGr; varying float vAo,vT,vL; varying vec3 vTr;`;
/** gövde ve tüy ortak malzemesi. o: renk (GLSL: vec3 renk(vec3 p,vec3 n)), isi, kaba, yuk (kabartma), rim, tuy: kat kat tüy */
export function govdeMat(o, tuy = false) {
  const m = new THREE.MeshStandardMaterial({ roughness: o.puruz ?? 0.85, metalness: 0, envMapIntensity: o.cevre ?? 1 });
  TEL ??= hucreDoku(64, 16, true);
  TUTAM ??= hucreDoku(40, 8, false);
  const u = {
    uSaat: SAAT,
    uGun: GUNES,
    uKatN: KAT,
    uTel: { value: TEL },
    uTutam: { value: TUTAM },
    uYat: { value: o.yat ?? 0.9 },
    uTopla: { value: o.topla ?? 0.55 },
    uSik: { value: o.sik ?? 9.5 },
    uTk: { value: o.tutam ?? 3.4 },
    uRim: { value: new THREE.Color(o.rim || '#ffffff').multiplyScalar(o.rimK ?? 0.35) },
    uKok: { value: o.kok ?? 0.5 },
    ...o.uniforms,
  };
  m.userData.u = u;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace(
        '#include <common>',
        `#include <common>\n#define TUY ${tuy ? 1 : 0}\nattribute vec4 aTuy; attribute float aAo; ${tuy ? 'attribute float kat;' : ''} uniform float uSaat,uKatN,uYat; uniform vec3 uGun; ${VARY}\n${o.vbas || ''}`,
      )
      .replace(
        '#include <begin_vertex>',
        `vec3 transformed=position; vR=position; vRN=normal; vAo=aAo; vL=aTuy.x; vT=0.; vTr=aTuy.yzw;
        #if TUY
          vT=(kat+1.)/uKatN; float gl=aTuy.x, ru=sin(uSaat*1.7+position.x*8.+position.y*6.)*.5+sin(uSaat*3.1+position.z*11.)*.3;
          transformed+=normal*gl*vT*(1.-.42*vT*uYat)+(aTuy.yzw*(1.+ru*.14)+vec3(ru*.05,0.,0.))*gl*vT*vT*uYat;
        #endif
        ${o.vert || ''}
        vGr=uGun*mat3(modelMatrix);
        #ifdef USE_SKINNING
          vGr=vGr*mat3(skinWeight.x*boneMatX+skinWeight.y*boneMatY+skinWeight.z*boneMatZ+skinWeight.w*boneMatW);
        #endif`,
      )
      .replace(
        '#include <shadowmap_vertex>',
        `#if defined(USE_SHADOWMAP)\n worldPosition.xyz+=inverseTransformDirection(normalize(transformedNormal),viewMatrix)*(aTuy.x>.0015&&aTuy.x<.2?aTuy.x*(1.-vT)+.004:0.);\n#endif\n#include <shadowmap_vertex>`,
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>\nprecision highp sampler3D;\n#define TUY ${tuy ? 1 : 0}\n${VARY} uniform float uSaat,uTopla,uSik,uTk,uKok; uniform vec3 uRim; uniform sampler3D uTel,uTutam;`,
      )
      .replace('void main() {', `${GL}\n${o.bas || ''}\n${o.renk}\n${o.isi || ''}\n${o.kaba || ''}\n${o.yuk || ''}\nvoid main() {`)
      .replace(
        '#include <color_fragment>',
        `vec3 pR=vR, nR=normalize(vRN); vec3 tR=pR; float gl=1.;
        #if TUY
          if(vL<.0015) discard;
          vec4 tu=texture(uTutam,pR*uTk); vec3 of=tu.xyz*2.-1.; float kt=uTopla*vT*(.75+.5*tu.a), ic=1./(1.-min(kt,.8)), uz=length(of)*ic;
          vec3 kk=pR-of/(uTk*8.)*(kt*ic); vec4 tl=texture(uTel,kk*uSik);
          float H=tl.r*(.82+.4*tu.a)*(1.-smoothstep(.72,1.02,uz)*vT*.8), wz=max(fwidth(H)*.6,.03), al=smoothstep(vT-wz,vT+wz,H+.02);
          if(al<.2) discard; tR=kk; diffuseColor.a=al;
          float uzn=smoothstep(.004,.02,vL); gl=mix(uKok,1.06,smoothstep(0.,mix(.35,.85,uzn),vT))*(1.+(tl.g-.5)*mix(.08,.22,uzn))*(1.+dot(-of,normalize(vGr))*mix(.16,.42,uzn)*vT)*(.95+.1*tu.a);
        #else
          if(vL>.0015) gl=mix(1.,uKok,smoothstep(.0015,.012,vL));
        #endif
        diffuseColor.rgb=renk(tR,nR)*gl;`,
      )
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor=roughness; ${o.kaba ? 'roughnessFactor=kaba(pR,nR);' : ''}`)
      .replace(
        '#include <normal_fragment_maps>',
        o.yuk
          ? `{ float hh=yuk(pR,nR); vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx); float dd=dot(sx,r1); vec3 gg=sign(dd)*(dFdx(hh)*r1+dFdy(hh)*r2); normal=normalize(abs(dd)*normal-gg); }`
          : '',
      )
      .replace('#include <emissivemap_fragment>', o.isi ? 'totalEmissiveRadiance+=isi(pR,nR)*(1.-.6*vT);' : '')
      .replace(
        '#include <aomap_fragment>',
        `float ga=mix(vAo,1.,vT*.25); reflectedLight.indirectDiffuse*=ga; reflectedLight.indirectSpecular*=ga*ga; reflectedLight.directDiffuse*=mix(.55,1.,ga); reflectedLight.directSpecular*=ga;`,
      )
      .replace(
        '#include <opaque_fragment>',
        `{ float kv=1.-saturate(dot(normalize(normal),normalize(vViewPosition))); outgoingLight+=uRim*pow(kv,3.)*mix(vec3(.6),diffuseColor.rgb,.65)*ga; }\n${o.son || ''}\n#include <opaque_fragment>`,
      );
  };
  m.customProgramCacheKey = () => (tuy ? 't' : 'g') + o.renk + (o.isi || '') + (o.kaba || '') + (o.yuk || '') + (o.vert || '') + (o.son || '') + (o.bas || '');
  if (tuy) {
    // kapsama için yazılan saydamlık tuvale sızmasın: renk olduğu gibi yazılır, tuvalin saydamlığı 1 kalır
    m.alphaToCoverage = true;
    m.blending = THREE.CustomBlending;
    m.blendSrc = m.blendSrcAlpha = m.blendDstAlpha = THREE.OneFactor;
    m.blendDst = THREE.ZeroFactor;
  }
  return m;
}
/** kat kat tüy ağı: yalnız tüylü üçgenler, katman sayısı kadar örnek */
export function tuyAgi(g) {
  const G = new THREE.InstancedBufferGeometry(),
    b = g.attributes.aTuy,
    x = g.index.array,
    L = [];
  for (const k in g.attributes) G.setAttribute(k, g.attributes[k]);
  for (let i = 0; i < x.length; i += 3) if (b.getX(x[i]) + b.getX(x[i + 1]) + b.getX(x[i + 2]) > 0.003) L.push(x[i], x[i + 1], x[i + 2]);
  G.setIndex(new THREE.BufferAttribute(new x.constructor(L), 1));
  G.setAttribute(
    'kat',
    new THREE.InstancedBufferAttribute(
      Float32Array.from({ length: 40 }, (_, i) => i),
      1,
    ),
  );
  G.instanceCount = KAT.value;
  return G;
}
/** sade ışıklı malzeme (boynuz, burun, fındık, yaprak…): parlaklık ve cila */
export const parlak = (renk, o = {}) => new THREE.MeshPhysicalMaterial({ color: renk, roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.25, ...o });
/** camsı göz. o: c (dış renk), c2 (iç renk), ak (göz akı), bebek: GLSL uzaklık (q düzleminde <0 içerisi), R iris yarıçapı, isik: ışıma */
export function gozMat(o = {}) {
  const m = new THREE.MeshPhysicalMaterial({ roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: o.cevre ?? 0.75 }),
    u = { uSaat: SAAT, uBak: { value: new THREE.Vector2(o.bak?.[0] || 0, o.bak?.[1] || 0) }, uBuyu: { value: 1 } };
  m.userData.u = u;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vG,vGv,vN2;')
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvG=position; vGv=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position; vN2=normalize(normalMatrix*normal);',
      );
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
        varying vec3 vG,vGv,vN2; uniform float uSaat,uBuyu; uniform vec2 uBak; float gIs=0.; vec3 gIr=vec3(0.);
        ${GL}
        float bebek(vec2 q,float r,float a){ ${o.bebek || 'return r-.46;'} }`,
      )
      .replace(
        '#include <color_fragment>',
        `{ vec3 d=normalize(vG), w=normalize(vGv); vec2 q=(d.xy-uBak)/${(o.R ?? 0.8).toFixed(3)}; if(d.z<0.) q=vec2(3.);
          float rr=length(q); vec2 qd=q-w.xy/max(w.z,.35)*.16*(1.-min(rr*rr,1.)); /* iris camın arkasında: bakış açısıyla kayar */
          float r=length(qd), a=atan(qd.y,qd.x), an=max(fwidth(r)*1.2,.012);
          float lif=gur(vec3(cos(a)*7.,sin(a)*7.,r*1.6))*.6+gur(vec3(cos(a)*19.,sin(a)*19.,r*2.5+4.))*.4;
          vec3 c1=${R(o.c || '#7a4a20')}, c2=${R(o.c2 || '#e0a050')}, ak=${R(o.ak || '#f6f1ea')}, si=${R(o.siyah || '#150c12')};
          vec3 ir=mix(c2,c1,smoothstep(.25,.95,r)); ir*=.72+.62*lif; ir=mix(ir,ir*.32,smoothstep(.1,.75,qd.y+.12)*.75); /* üst kapağın gölgesi */
          ir+=c2*pow(saturate(-qd.y*1.05),1.6)*smoothstep(1.,.55,r)*${(o.alt ?? 0.95).toFixed(2)}; /* alttan süzülen ışık */
          ir=mix(ir,si,smoothstep(.8,1.,r)*.92); /* koyu halka */
          float pb=bebek(qd,r,a); ir=mix(si,ir,smoothstep(-an-.02,an+.03,pb)); ${o.ic || ''}
          float icte=1.-smoothstep(1.-an,1.+an,rr); vec3 bk=ak*mix(.62,1.,smoothstep(.75,-.2,d.y))*mix(.75,1.,smoothstep(1.55,1.05,length(d.xy)*1.5));
          diffuseColor.rgb=mix(bk,ir,icte); gIs=icte; gIr=ir; }`,
      )
      .replace(
        '#include <emissivemap_fragment>',
        `{ vec2 h=normalize(vN2).xy; float bi=1.-smoothstep(.17,.22,length((h-vec2(-.3,.4))*vec2(1.,.84))), ik=1.-smoothstep(.05,.085,length(h-vec2(.3,-.28)));
          totalEmissiveRadiance+=vec3(1.,.99,.96)*(bi*.95+ik*.8)+gIr*gIs*${(o.isik ?? 0.22).toFixed(2)}; }`,
      );
  };
  m.customProgramCacheKey = () => 'goz' + JSON.stringify([o.c, o.c2, o.ak, o.siyah, o.bebek, o.ic, o.R, o.isik, o.alt]);
  return m;
}
/** ağız yaması: yüzeye oturan küçük ağ; gülümseme çizgisi ve açılan ağız gölgelendiricide çizilir, ifadeler yumuşak geçer */
export function agizMat(o = {}) {
  const u = { uAc: { value: 0 }, uGul: { value: o.gul ?? 0.6 } },
    m = new THREE.MeshStandardMaterial({ roughness: 0.5, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, depthWrite: false });
  m.userData.u = u;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 vQ; attribute vec2 yer;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=yer;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vQ; uniform float uAc,uGul;').replace(
      '#include <color_fragment>',
      `{ vec2 q=vQ; float an=length(fwidth(q))*.6+.004, k=${o.kedi ? 'abs(abs(q.x)-.36)' : 'abs(q.x)'}, en=${(o.en ?? 0.72).toFixed(2)};
          float cz=${o.kedi ? '(k*k*2.6-.16)*uGul-.02+smoothstep(.12,0.,abs(q.x))*.1*uGul' : '(q.x*q.x-.3)*uGul*.62'};
          float uc=smoothstep(en+.03,en-.12,abs(q.x)), kal=.055*uc*(1.-.35*abs(q.x)/en)*step(abs(q.x),en);
          float a1=(1.-smoothstep(kal-an,kal+an,abs(q.y-cz)))*uc; ${o.kedi ? 'a1=max(a1,(1.-smoothstep(.035-an,.035+an,abs(q.x)))*step(cz,q.y)*step(q.y,.5));' : ''}
          float g=sqrt(max(0.,1.-q.x*q.x/(en*en*.72))), ust=cz+.01, alt=cz-uAc*(.95+.25*uGul)*g; float a2=smoothstep(-an,an,ust-q.y)*smoothstep(-an,an,q.y-alt)*step(.02,uAc)*step(abs(q.x),en*.85);
          vec3 cc=${R(o.cizgi || '#3a2028')}, ic=mix(${R('#5a1420')},${R('#2a0810')},smoothstep(alt,ust,q.y)); float dl=length((q-vec2(0.,alt+uAc*.16))/vec2(en*.5,uAc*.42+.001)); ic=mix(ic,${R('#ff7f86')},(1.-smoothstep(.9,1.05,dl))*step(.05,uAc));
          diffuseColor.rgb=mix(ic,cc,max(a1*(1.-a2*.6),step(a2,.01))); diffuseColor.a=max(a1,a2); if(diffuseColor.a<.01) discard; }`,
    );
  };
  m.customProgramCacheKey = () => 'agiz' + JSON.stringify(o);
  return m;
}
/** alev: iç içe damlalar; uçları dalgalanır, kenarı turuncuya, ucu kızıla döner */
export function alevMat(o = {}) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      uSaat: SAAT,
      uFaz: { value: o.faz || 0 },
      uA: { value: new THREE.Color(o.a || '#ffe884') },
      uB: { value: new THREE.Color(o.b || '#ff9a14') },
      uC: { value: new THREE.Color(o.c || '#f0360a') },
    },
    vertexShader: /* glsl */ `uniform float uSaat,uFaz; varying float vH; varying vec3 vN,vV; varying vec3 vP;
      void main(){ vec3 p=position; float h=p.y; vH=h; float t=uSaat*5.2+uFaz; float g=h*h*.5; p.x+=sin(t+h*5.5)*.16*g+sin(t*1.7+h*9.)*.05*g; p.z+=cos(t*.8+h*4.7)*.14*g; p.xz*=1.+sin(t*2.3+h*7.)*.07*h; p.y*=1.+sin(t*1.4)*.08+sin(t*3.1)*.05;
        vP=p; vec4 w=modelViewMatrix*vec4(p,1.); vN=normalize(normalMatrix*normal); vV=normalize(-w.xyz); gl_Position=projectionMatrix*w; }`,
    fragmentShader: /* glsl */ `
#ifndef saturate
#define saturate(a) clamp(a,0.,1.)
#endif
uniform vec3 uA,uB,uC; uniform float uSaat,uFaz; varying float vH; varying vec3 vN,vV,vP; ${GL}
      void main(){ float f=saturate(dot(normalize(vN),normalize(vV))); float n=fbm(vec3(vP.x*4.,vP.y*3.-uSaat*2.2,vP.z*4.+uFaz));
        float k=f*1.2-vH*.62+(n-.5)*.75-.12; vec3 c=mix(uC,uB,smoothstep(-.1,.36,k)); c=mix(c,uA,smoothstep(.34,.72,k));
        float a=smoothstep(.02,.34,f+(1.-vH)*.12)*smoothstep(1.02,.7,vH); gl_FragColor=vec4(c*1.12,a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}
/** ışıltı: kameraya dönük, toplanarak parlayan yumuşak hale */
export function hale(renk, boy, guc = 1) {
  const m = new THREE.SpriteMaterial({ color: renk, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: guc }),
    s = new THREE.Sprite(m);
  hale.t ??= (() => {
    const d = new Uint8Array(64 * 64 * 4);
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 64; x++) {
        const r = Math.min(1, Math.hypot(x - 31.5, y - 31.5) / 31.5),
          a = Math.pow(1 - r, 2.6) * 255;
        d.set([a, a, a, 255], (y * 64 + x) * 4);
      }
    const t = new THREE.DataTexture(d, 64, 64);
    t.magFilter = t.minFilter = THREE.LinearFilter;
    t.needsUpdate = true;
    return t;
  })();
  m.map = hale.t;
  s.scale.setScalar(boy);
  return s;
}
