// Ortak ışık sistemi: güneş/ay yolu, bulut gölgesi, kabartma, parlama, gökyüzü kenar ışığı, fener haritası, renk eğrisi
import * as T from 'three';
const tekPx = (...r) => { const t = new T.DataTexture(new Uint8Array(r), 1, 1, T.RGBAFormat); t.needsUpdate = true; return t; };
export const ortak = {
  uDoku: { value: null }, uZaman: { value: 0 }, uGece: { value: 0 }, uRuzgar: { value: 1 },
  uBulutD: { value: tekPx(255, 255, 255, 0) }, uBulutK: { value: .5 }, uBulutO: { value: .006 }, uKabart: { value: 1 },
  uLamba: { value: tekPx(0, 0, 0, 255) }, uLambaO: { value: new T.Vector4(0, 0, 0, 0) }, uLambaR: { value: new T.Color(0, 0, 0) },
  uGokR: { value: new T.Color(.6, .75, 1) }, uGunR: { value: new T.Color(4, 3.7, 3.2) }, uGunY: { value: new T.Vector3(.5, .7, .5) },
};

// ---------- gün döngüsü: [saat, güneş rengi, güç, gök, yer, gök gücü, sis, gece, pozlama]
const GUN = [
  [0, [1, .972, .905], 4.7, [.64, .79, 1], [.54, .49, .40], 1.34, [.74, .85, .94], 0, 1.30],
  [.50, [1, .955, .87], 4.7, [.64, .78, 1], [.54, .48, .38], 1.34, [.76, .85, .92], 0, 1.30],
  [.575, [1, .79, .50], 5.0, [.72, .74, .96], [.60, .46, .34], 1.36, [.95, .84, .70], .10, 1.30],
  [.625, [1, .58, .30], 4.7, [.70, .62, .90], [.52, .38, .34], 1.45, [.92, .69, .58], .48, 1.30],
  [.658, [1, .42, .26], .5, [.48, .45, .78], [.30, .25, .33], 1.5, [.52, .44, .58], .86, 1.2],
  [.665, [.5, .5, .8], .0, [.38, .40, .74], [.24, .22, .32], 1.4, [.40, .38, .56], .92, 1.18],
  [.70, [.50, .66, 1], 1.55, [.24, .36, .76], [.12, .14, .24], 1.18, [.13, .19, .33], 1, 1.1],
  [.865, [.50, .66, 1], 1.55, [.24, .36, .76], [.12, .14, .24], 1.18, [.13, .19, .33], 1, 1.1],
  [.895, [.6, .5, .7], .0, [.42, .44, .74], [.24, .22, .30], 1.2, [.46, .44, .60], .85, 1.06],
  [.905, [1, .48, .32], .6, [.54, .51, .80], [.32, .28, .33], 1.4, [.60, .52, .62], .75, 1.16],
  [.935, [1, .68, .45], 4.0, [.74, .69, .92], [.52, .41, .35], 1.5, [.93, .78, .71], .35, 1.22],
  [.97, [1, .88, .70], 4.6, [.68, .77, .99], [.54, .46, .36], 1.58, [.83, .85, .87], .05, 1.24],
  [1, [1, .972, .905], 4.7, [.64, .79, 1], [.54, .49, .40], 1.34, [.74, .85, .94], 0, 1.30]];
const kr = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k), DOG = -.1025, BAT = .665;
/** t (0..1) için ışık değerleri */
export function isikAn(t) { let i = 0; while (i < GUN.length - 2 && GUN[i + 1][0] < t) i++; const A = GUN[i], B = GUN[i + 1], k = Math.max(0, Math.min(1, (t - A[0]) / (B[0] - A[0] || 1))), s = j => A[j] + (B[j] - A[j]) * k; return { gun: kr(A[1], B[1], k), guc: s(2), gok: kr(A[3], B[3], k), yer: kr(A[4], B[4], k), gokGuc: s(5), sis: kr(A[6], B[6], k), gece: s(7), poz: s(8) }; }
/** güneşin (gece ayın) yönü; yüzeyler düz görünmesin diye gün boyu yandan gelir */
export function gunYon(t, out) {
  const q = Math.floor(t * 440) / 440, g = q > .78 ? q - 1 : q; let az, el; if (g > DOG && g < BAT) { const u = (g - DOG) / (BAT - DOG) * 2 - 1; az = -65 + 29 * u; el = 17 + 35 * Math.pow(Math.max(0, Math.cos(u * 1.5708)), .85); } else { const v = (q - BAT) / (1 + DOG - BAT); az = 48 + 22 * v; el = 48; }
  az *= Math.PI / 180; el *= Math.PI / 180; return out.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
}

// ---------- gölgelendirici parçaları
const V_BAS = 'varying vec3 vDP;\n';
const V_SON = '{ vec4 dp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\ndp=instanceMatrix*dp;\n#endif\nvDP=(modelMatrix*dp).xyz; }\n';
/** su gibi özel gölgelendiriciler de kullanır */
export const G_BULUT = `
uniform sampler2D uBulutD; uniform float uBulutK,uBulutO;
float bulut(vec2 p){ vec2 q=p*uBulutO; float a=texture2D(uBulutD,q+vec2(uZaman*.0030,uZaman*.0012)).a*.62+texture2D(uBulutD,q*2.3-vec2(uZaman*.0011,-uZaman*.0036)).a*.38; return 1.-uBulutK*smoothstep(.50,.66,a); }
`;
const F_BAS = `
varying vec3 vDP; uniform sampler2D uLamba; uniform vec4 uLambaO; uniform vec3 uLambaR,uGokR; uniform float uKabart;
uniform float uZaman;
${G_BULUT}
float iAo=1., iH=0., iPar=0., iUs=24., iYap=0.; vec2 iEg=vec2(0.);
vec3 kabart(vec3 n, vec3 p, float h){ vec3 sx=dFdx(p), sy=dFdy(p); vec3 r1=cross(sy,n), r2=cross(n,sx); float d=dot(sx,r1); vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(d)*n-clamp(g,-abs(d)*1.6,abs(d)*1.6)); }
`;
const F_NORMAL = 'if(uKabart>0.) normal=normalize(kabart(normal,-vViewPosition,iH*uKabart)+(viewMatrix*vec4(iEg.x,0.,iEg.y,0.)).xyz*uKabart);\n';
const F_SON = `
{ vec3 V=normalize(vViewPosition), nw=(vec4(normal,0.)*viewMatrix).xyz; float nv=saturate(dot(normal,V));
  #if NUM_DIR_LIGHTS > 0
  vec3 L=directionalLights[0].direction; reflectedLight.directDiffuse*=bulut(vDP.xz);
  vec3 isk=reflectedLight.directDiffuse/max(diffuseColor.rgb,vec3(.004)); float nh=saturate(dot(normal,normalize(L+V)));
  totalEmissiveRadiance+=isk*(iPar*pow(nh,iUs)*(.25+.75*pow(1.-nv,3.)+.35));
  // yapraktan süzülen ışık
  if(iYap>0.){ float ar=saturate(-dot(normal,L)*.6+.4)*(.35+.65*saturate(dot(-V,L)*.5+.5)); totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,1.08,.45)*directionalLights[0].color*ar*iYap*.16; }
  #endif
  reflectedLight.indirectDiffuse*=mix(.42,1.,iAo);
  totalEmissiveRadiance+=uGokR*pow(1.-nv,3.5)*(.35+.65*saturate(nw.y*.5+.5))*iAo*(.055+iPar*.25);
  float lm=texture2D(uLamba,vDP.xz*uLambaO.xy+uLambaO.zw).r; totalEmissiveRadiance+=(diffuseColor.rgb*.92+.012)*uLambaR*lm*exp(-max(0.,vDP.y-1.2)*.26)*mix(.55,1.,iAo)*(.72+.28*abs(nw.y)); }
`;
/** MeshLambert gölgelendiricisine ortak ışığı ekler. renk: color_fragment sonrası kod (iAo, iH, iPar, iUs, iYap doldurabilir) */
export function isikla(s) {
  Object.assign(s.uniforms, ortak);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + V_BAS).replace('#include <project_vertex>', V_SON + '#include <project_vertex>');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + F_BAS).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + F_NORMAL).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + F_SON);
}
/** düz renkli yardımcı malzeme (iskele, arsa) */
export function duz(renk) { const m = new T.MeshLambertMaterial({ color: renk }); m.onBeforeCompile = s => isikla(s); m.customProgramCacheKey = () => 'duz'; return m; }

// ---------- renk eğrisi: yumuşak film tepkisi + doygunluk + soğuk gölge/sıcak ışık ayrımı
T.ShaderChunk.tonemapping_pars_fragment = T.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `
vec3 filmE(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
vec3 CustomToneMapping( vec3 color ) {
  color=max(color,vec3(0.))*toneMappingExposure*.62; color=mat3(.875,.055,.03, .09,.915,.09, .035,.03,.88)*color; float l=dot(color,vec3(.2126,.7152,.0722)); vec3 a=filmE(color), b=color*(filmE(vec3(l)).x/max(l,1e-4)); vec3 c=mix(a,min(b,vec3(1.)),.35*(1.-smoothstep(.5,2.,l)));
  float y=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(y),c,1.27); c+=vec3(-.006,.0,.012)*(1.-smoothstep(0.,.35,y))*smoothstep(0.,.04,y)+vec3(.014,.004,-.012)*smoothstep(.4,.9,y); return clamp(c,0.,1.);
}`);
