// Paketlenmiş model yükleyici ve karakter malzemesi
import * as THREE from 'three';
import { LU, L_VERT, L_VEND, L_FRAG, wnorm } from './isik.js';
export const BASE = { url: 'm/' };
const texL = new THREE.TextureLoader();
export function parseBin(buf) {
  const dv = new DataView(buf), jl = dv.getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, jl))); let o = 4 + jl; const nv = h.nv, g = new THREE.BufferGeometry(); const pos = new THREE.BufferAttribute(new Uint16Array(buf, o, nv * 4), 4, true); o += nv * 8; const nr = new THREE.BufferAttribute(new Int8Array(buf, o, nv * 4), 4, true); o += nv * 4; const uv = new THREE.BufferAttribute(new Uint16Array(buf, o, nv * 2), 2, true); o += nv * 4;
  // konumları gerçek ölçüye aç (kabuk matrisi gerektirmesin)
  const P = new Float32Array(nv * 3), s = pos.array; for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = h.lo[k] + s[i * 4 + k] / 65535 * h.ext[k]; g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const N = new Float32Array(nv * 3); for (let i = 0; i < nv; i++) for (let k = 0; k < 3; k++) N[i * 3 + k] = nr.array[i * 4 + k] / 127; g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', uv);
  if (h.J) { g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(buf, o, nv * 4), 4)); o += nv * 4; g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(buf, o, nv * 4), 4, true)); o += nv * 4; } const nl = h.nl || 0; g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.slice(o, o + (h.ni + nl) * 2)), 1)); g.setDrawRange(0, h.ni); g.userData = { ni: h.ni, nl }; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, h.H * .5 || 1, 0), (h.H || 2) * 1.2); return { g, h };
}
const cache = new Map();
export function loadModel(n) { if (!cache.has(n)) cache.set(n, (async () => { const b = await (await fetch(BASE.url + n + '.bin')).arrayBuffer(), { g, h } = parseBin(b), [a, nn] = await Promise.all([texL.loadAsync(BASE.url + n + '_a.webp'), texL.loadAsync(BASE.url + n + '_n.webp')]); a.colorSpace = THREE.SRGBColorSpace; for (const t of [a, nn]) { t.flipY = false; t.anisotropy = 2; t.generateMipmaps = true; } return { n, g, h, map: a, nrm: nn }; })()); return cache.get(n); }

// ortak değişkenler (bütün karakterler paylaşır)
export const CU = { uTime: { value: 0 }, uRim: { value: new THREE.Color(.32, .42, .62) }, uRimK: { value: 1 }, uNoise: { value: null } };
export function charMaterial(m, o = {}) { // o.env: çevre nesnesi (örneklenmiş, perdelenebilir); o.sade: önizleme (dünya ışığı yok)
  const env = !!o.env, lit = !!LU.uLM.value && !o.sade; const mat = new THREE.MeshPhongMaterial({ map: m.map, normalMap: m.nrm, normalScale: new THREE.Vector2(o.b ?? 1, o.b ?? 1), shininess: 40, specular: 0xffffff });
  const u = mat.userData.u = env ? { uTint: { value: new THREE.Color(1, 1, 1) }, uGlow: { value: new THREE.Color(...(o.glow || [1, .8, .5])) }, uGlowK: { value: o.gk ?? 2.2 } } : { uFlash: { value: new THREE.Vector4(1, 1, 1, 0) }, uDis: { value: 0 }, uEdge: { value: new THREE.Color(1, .45, .12) }, uTint: { value: new THREE.Color(1, 1, 1) }, uGlow: { value: new THREE.Color(...(o.glow || [1, .8, .5])) }, uGlowK: { value: o.gk ?? 2.2 }, uIce: { value: 0 }, uGhost: { value: o.ghost || 0 }, uAura: { value: new THREE.Vector4(1, .6, .2, 0) } };
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, u, CU, lit ? LU : {});
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;' + (lit ? L_VERT : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP=position;').replace('#include <project_vertex>', '#include <project_vertex>\n' + (lit ? L_VEND : ''));
    let f = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vOP;uniform float uGlowK,uTime,uRimK;uniform vec3 uTint,uGlow,uRim;float gEm;float gGl;${lit ? L_FRAG : ''}` + (env ? '' : `
uniform vec4 uFlash,uAura;uniform float uDis,uIce,uGhost;uniform vec3 uEdge;
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`))
      .replace('#include <map_fragment>', (env && lit && !o.acik ? 'perde();' : '') + 'vec4 tx=texture2D(map,vMapUv);gEm=tx.a;diffuseColor.rgb=tx.rgb*uTint;' + (env ? '' : `float dn=0.;if(uDis>0.){dn=n3(vOP*9.)*.65+n3(vOP*23.)*.35;if(dn<uDis)discard;}
if(uGhost>0.){float dd=mod(gl_FragCoord.x+gl_FragCoord.y*2.,4.);if(dd<uGhost*4.-vOP.y*.6)discard;}`))
      .replace('#include <normal_fragment_maps>', `vec3 nt=texture2D(normalMap,vNormalMapUv).xyz;gGl=nt.z;vec3 mapN;mapN.xy=(nt.xy*2.-1.)*normalScale;mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));normal=normalize(tbn*mapN);
${env ? '' : 'if(uIce>0.){float v=n3(vOP*14.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.68,.86)*(.6+v*.7),uIce*.8);gGl=mix(gGl,.95,uIce);}'}`)
      .replace('#include <specularmap_fragment>', 'float specularStrength=1.;')
      .replace('#include <lights_phong_fragment>', 'BlinnPhongMaterial material;material.diffuseColor=diffuseColor.rgb;material.specularColor=mix(vec3(.05),diffuseColor.rgb*1.5+.08,smoothstep(.35,.8,gGl));material.specularShininess=mix(5.,70.,gGl*gGl);material.specularStrength=gGl*gGl*1.5;')
      .replace('#include <opaque_fragment>', `vec3 vd=normalize(vViewPosition);float fr=pow(1.-max(0.,dot(normal,vd)),3.);${lit ? `vec3 wn=${wnorm};vec4 lm=texture2D(uLM,vWP.xz*uLMs);outgoingLight+=isik(wn,normalize((vec4(vd,0.)*viewMatrix).xyz),diffuseColor.rgb,material.specularColor*material.specularStrength,gGl,vec2(0.),lm);${env ? 'outgoingLight*=.42+.58*smoothstep(0.,.7,vWP.y);' : ''}` : ''}
outgoingLight+=uRim*uRimK*fr*(.35+.65*smoothstep(-.3,.8,normal.y+normal.x*.4))*(.35+gGl*.9)${env ? '*.5' : ''};outgoingLight+=uGlow*tx.rgb*gEm*uGlowK*(.85+.15*sin(uTime*3.+vOP.y*4.${env && lit ? '+vWP.x*3.' : ''}));
${env ? '' : 'if(uAura.a>0.)outgoingLight+=uAura.rgb*uAura.a*(fr*1.7+.1+.22*max(0.,sin(vOP.y*6.-uTime*4.+vOP.x*5.))*fr);if(uDis>0.){float e=smoothstep(uDis+.13,uDis,dn);outgoingLight=mix(outgoingLight,uEdge*3.2,e*e);}outgoingLight=mix(outgoingLight,uFlash.rgb*(.7+fr),uFlash.a);'}
${lit ? 'outgoingLight=kasvet(outgoingLight);' : ''}
#include <opaque_fragment>`); s.fragmentShader = f; };
  mat.customProgramCacheKey = () => 'kar7' + (env ? 'e' : '') + (lit ? 'l' : '') + (o.acik ? 'a' : ''); return mat;
}

// Ayrıntı düzeyi: gölge geçişi hep sade ağ, ana geçiş m.userData.sade ise sade ağ
export function lod(m, sade = 0) { const g = m.geometry, { ni, nl } = g.userData || {}; if (!nl) return m; m.userData.sade = sade; m.onBeforeShadow = () => g.setDrawRange(ni, nl); m.onAfterShadow = () => g.setDrawRange(0, ni); m.onBeforeRender = () => { if (m.userData.sade) g.setDrawRange(ni, nl); else g.setDrawRange(0, ni); }; return m; }
