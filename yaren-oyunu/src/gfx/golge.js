// Gölgeler: duran eşya seyrek pişirilen kendi haritasında bekler, hareket edenler her karede onun kopyasına çizilir.
// Donanım karşılaştırmalı derinlik dokusu kullanılır: az örnekle yumuşak kenar, renk hedefi yok denecek kadar küçük.
import * as THREE from 'three';
import { U } from './materials.js';
const V3 = THREE.Vector3,
  UZAK = 62, // ışık kamerası odaktan bu kadar geride
  DILIM = 5; // duran eşya haritası en çok bu kadar kareye bölünerek yenilenir
/** gölge malzemeleri: iskeletli, düz ve örnekli ağlar ayrı ki program değişip durmasın */
const mal = kart =>
  new THREE.ShaderMaterial({
    side: kart ? THREE.DoubleSide : THREE.BackSide,
    uniforms: kart ? { uDok: U.uDok } : {},
    colorWrite: false,
    blending: THREE.NoBlending,
    polygonOffset: true,
    polygonOffsetFactor: 1.5,
    polygonOffsetUnits: 3,
    vertexShader: `#include <common>
#include <skinning_pars_vertex>
${kart ? 'attribute vec2 kuv; attribute vec4 kd; varying vec3 vK;' : ''}
void main(){
#include <skinbase_vertex>
#include <begin_vertex>
#include <skinning_vertex>
${
  kart
    ? /* yaprak öbeği ışığa döner: gölgesi de yapraklı düşer (yeri ve boyu malzemedekiyle aynı) */ `vK=vec3(kuv/512.,kd.x);
if(kd.y>9.){ float kk=kd.y-10., ka=kd.z*.0246, kb=kd.w*.005; vec2 kq=vec2(mod(kk,2.),floor(kk*.5+.01))*2.-1.; kq=mat2(cos(ka),sin(ka),-sin(ka),cos(ka))*kq;
  vec3 kv=normalize(cameraPosition-(modelMatrix*vec4(position,1.)).xyz), kn=normalize(mix(normal,kv,.7)), kt=normalize(cross(vec3(0.,1.,.001),kn)), kc=cross(kn,kt); transformed+=(kt*kq.x+kc*kq.y)*kb; }`
    : ''
}
#include <project_vertex>
}`,
    fragmentShader: kart ? 'uniform highp sampler2DArray uDok; varying vec3 vK; void main(){ if(texture(uDok,vK).a<.5) discard; gl_FragColor=vec4(1.); }' : 'void main(){ gl_FragColor=vec4(1.); }',
  });
let M = null,
  hedefler = null, // [duran ön, duran arka, bileşik]
  uzak2 = null, // bütün bölgenin seyrek yenilenen haritaları: [ön, arka]
  boy2 = 0,
  boy = 0,
  kopyaYok = false;
const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 140),
  sahne = new THREE.Scene(),
  vekiller = new WeakMap(),
  ex = new V3(),
  ey = new V3(),
  ez = new V3(),
  odak = new V3(),
  ileri = new V3(),
  v = new V3(),
  mt = new THREE.Matrix4(),
  yarim = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
sahne.matrixWorldAutoUpdate = false;
/** ölçüm: son karedeki gölge çizim çağrısı ve üçgeni */
export const GOLGE = { c: 0, u: 0, pisen: 0 };
const D = { W: null, on: null, yap: null, hucre: null, uOn: null, uYap: null }; // on: ekrandaki duran harita {x,y,z merkez, yön, R, M}; yap: kurulan
const yapHedef = (n, adet) =>
  Array.from({ length: adet }, () => {
    const d = new THREE.DepthTexture(n, n, THREE.UnsignedShortType);
    d.compareFunction = THREE.LessEqualCompare;
    d.minFilter = d.magFilter = THREE.LinearFilter;
    return new THREE.WebGLRenderTarget(n, n, {
      format: THREE.RedFormat,
      depthTexture: d,
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      generateMipmaps: false,
    });
  });
function kurHedef(n) {
  hedefler?.forEach(t => t.dispose());
  hedefler = yapHedef(n, 3);
  boy = n;
  D.on = D.yap = null;
}
/** ağın gölge ikizi: aynı geometri ve matris, yalın malzeme */
function vekil(o) {
  let p = vekiller.get(o);
  if (!p) {
    if (o.isSkinnedMesh) {
      p = new THREE.SkinnedMesh(o.geometry, M.iskelet);
      p.skeleton = o.skeleton;
      p.bindMatrix = o.bindMatrix;
      p.bindMatrixInverse = o.bindMatrixInverse;
    } else if (o.isInstancedMesh) {
      p = new THREE.InstancedMesh(o.geometry, M.cok, 0);
      p.instanceMatrix = o.instanceMatrix;
    } else p = new THREE.Mesh(o.geometry, M.duz);
    p.matrixWorld = o.matrixWorld;
    p.matrixAutoUpdate = false;
    p.frustumCulled = false;
    vekiller.set(o, p);
  }
  p.geometry = o.geometry;
  if (o.isInstancedMesh) p.count = o.userData.golgeN ?? o.count;
  return p;
}
const kure = new THREE.Sphere();
/** ışık uzayında alanın içinde mi */
function icinde(m, o, geo, c, R) {
  if (m.isInstancedMesh) return true;
  const s = m.boundingSphere || geo.boundingSphere;
  if (!s) return true;
  kure.copy(s).applyMatrix4(o.matrixWorld);
  v.copy(kure.center).sub(c);
  return Math.abs(v.dot(ex)) < R + kure.radius && Math.abs(v.dot(ey)) < R + kure.radius;
}
function eksen(yon) {
  ez.copy(yon).normalize();
  ex.set(0, 1, 0).cross(ez).normalize();
  ey.copy(ez).cross(ex);
}
function kamera(h) {
  eksen(h.yon);
  cam.left = cam.bottom = -h.R;
  cam.right = cam.top = h.R;
  cam.near = 1;
  cam.far = UZAK * 2 + 10;
  cam.updateProjectionMatrix();
  mt.makeBasis(ex, ey, ez);
  cam.matrix.copy(mt).setPosition(h.c.x + ez.x * UZAK, h.c.y + ez.y * UZAK, h.c.z + ez.z * UZAK);
  cam.matrixAutoUpdate = false;
  cam.matrixWorld.copy(cam.matrix);
  cam.matrixWorldInverse.copy(cam.matrix).invert();
  cam.matrixWorldAutoUpdate = false;
  h.M = h.M || new THREE.Matrix4();
  h.M.multiplyMatrices(yarim, cam.projectionMatrix).multiply(cam.matrixWorldInverse);
}
/** duran eşyanın hücreleri: çok küçük parçalar (çiçek, çakıl) gölgeye girmez */
function hucreler(W) {
  const L = [];
  for (const m of W.static?.children || []) {
    if (!m.isMesh || !m.castShadow) continue;
    let g = m.geometry;
    if (g.userData.golgeN != null && g.userData.golgeN < g.index.count) {
      g = new THREE.BufferGeometry();
      g.setAttribute('position', m.geometry.attributes.position);
      g.setIndex(m.geometry.index);
      g.boundingSphere = m.geometry.boundingSphere;
      g.setDrawRange(0, m.geometry.userData.golgeN);
    }
    const p = new THREE.Mesh(g, m.kart ? M.kart : M.duz);
    p.matrixAutoUpdate = false;
    p.frustumCulled = false;
    m.updateWorldMatrix(true, false);
    p.matrixWorld = m.matrixWorld;
    p.kopya = g !== m.geometry;
    L.push(p);
  }
  return L;
}
const bosalt = () => {
  D.hucre?.forEach(p => p.kopya && p.geometry.dispose());
  D.hucre = null;
};
/** bölge değişti ya da duran eşya değişti: haritayı baştan kur */
export function golgeSil(W) {
  if (W && D.W !== W) return;
  bosalt();
  D.W = D.on = D.yap = D.uOn = D.uYap = null;
}
const kesit = new THREE.Frustum(),
  gz = new V3();
/** gölgesi ekrana düşüyor mu: gövde ışık yönünde yere doğru kaydırılıp bakılan alanla karşılaştırılır; uzaktaki ufak eşya sayılmaz */
function gorunur(o) {
  if (o.isInstancedMesh) return (o.userData.golgeN ?? o.count) > 0;
  const s = o.boundingSphere || o.geometry.boundingSphere;
  if (!s) return true;
  kure.copy(s).applyMatrix4(o.matrixWorld);
  const d = v.copy(kure.center).sub(gz).length();
  if (kure.radius < d * 0.045) return false;
  const k = Math.min(4, kure.radius / Math.max(0.3, ez.y));
  kure.center.addScaledVector(ez, -k * 0.5);
  kure.radius += k * 0.5;
  return kesit.intersectsSphere(kure);
}
const topla = (o, L, c, R) => {
  if (!o.visible) return;
  if (o.isMesh && o.castShadow && icinde(o, o, o.geometry, c, R) && gorunur(o)) L.push(vekil(o));
  for (const k of o.children) if (!k.isSprite && !k.isBone) topla(k, L, c, R);
};
function ciz(r, L, hedef, sil) {
  sahne.children = L;
  r.setRenderTarget(hedef);
  if (sil) {
    r.state.buffers.depth.setMask(true);
    r.clear(false, true, false);
  }
  if (L.length) r.render(sahne, cam);
}
/** bölgenin tamamı: yakın haritanın dışında kalan ağaç ve yapıların gölgesi. Güneş kıpırdayınca kareler arasına bölünerek yenilenir */
function uzakKare(r, W, n) {
  if (!n || W.arena || W.Z.indoor) {
    U.uGolP2.value.x = 0;
    return;
  }
  if (boy2 !== n) {
    uzak2?.forEach(t => t.dispose());
    uzak2 = yapHedef(n, 2);
    boy2 = n;
    D.uOn = D.uYap = null;
  }
  const son = D.uYap || D.uOn;
  if (!D.uYap && (!son || son.yon.dot(W.sunDir) < 0.99995)) D.uYap = { c: new V3(), yon: W.sunDir.clone(), R: Math.min(74, W.T.off * 1.12), i: 0, hemen: !D.uOn };
  const y = D.uYap;
  if (y) {
    kamera(y);
    const L = D.hucre,
      adet = y.hemen ? L.length : 3;
    LS.length = 0;
    for (let i = 0; i < adet && y.i + i < L.length; i++) LS.push(L[y.i + i]);
    ciz(r, LS, uzak2[1], y.i === 0);
    y.i += adet;
    if (y.i >= L.length) {
      uzak2.reverse();
      D.uOn = y;
      D.uYap = null;
    }
  }
  const o = D.uOn;
  U.uGolH2.value = uzak2[0].depthTexture;
  U.uGolM2.value.copy(o.M);
  U.uGolP2.value.set(1, 1 / n, 0.05 + (o.R / n) * 1.3, 0);
}
const LS = [],
  LD = [];
/** her karede asıl çizimden önce. cm: bakan kamera */
export function golgeKare(r, W, cm, Q) {
  const n = Q.shadow;
  if (!W || !n || !W.sunDir) {
    U.uGolP.value.x = U.uGolP2.value.x = 0;
    return;
  }
  M = M || { duz: mal(), iskelet: mal(), cok: mal(), kart: mal(1) };
  if (boy !== n) kurHedef(n);
  if (D.W !== W) {
    bosalt();
    D.W = W;
    D.on = D.yap = D.uOn = D.uYap = null;
    D.hucre = hucreler(W);
  }
  const f = W.golgeAlan ? W.golgeAlan() : null, // iç mekân ve savaş alanı: sabit yer
    R = f ? f.R : Q.golgeR || 26;
  if (f) odak.copy(f.c);
  else {
    // arkamızdaki gölgeyi kimse görmez: alanı bakılan yöne kaydır
    cm.getWorldDirection(ileri);
    const L = Math.hypot(ileri.x, ileri.z) || 1;
    odak.copy(W.odak).add(v.set((ileri.x / L) * R * 0.32, 0, (ileri.z / L) * R * 0.32));
  }
  const info = r.info,
    c0 = info.render.calls,
    u0 = info.render.triangles,
    ar = info.autoReset,
    ac = r.autoClear;
  r.autoClear = false;
  info.autoReset = false;
  uzakKare(r, W, Q.golge2 || 0);
  // --- duran harita eskidi mi? ---
  const son = D.yap || D.on;
  eksen(W.sunDir);
  let uzak = 1e9;
  if (son) {
    v.copy(odak).sub(son.c);
    uzak = f ? 0 : Math.max(Math.abs(v.dot(ex)), Math.abs(v.dot(ey)));
  }
  const donuk = !son || son.yon.dot(W.sunDir) < 0.99999 || son.R !== R;
  if ((donuk && !D.yap) || uzak > R * 0.16) {
    // merkez doku adımına oturur: kayınca kenarlar titremez
    const k = (2 * R) / n,
      c = new V3().copy(odak),
      a = odak.dot(ex),
      b = odak.dot(ey);
    c.addScaledVector(ex, Math.round(a / k) * k - a).addScaledVector(ey, Math.round(b / k) * k - b);
    if (!D.yap || uzak > R * 0.16) D.yap = { c, yon: W.sunDir.clone(), R, i: 0, L: null, hemen: !D.on || uzak > R * 0.6 };
  }
  if (D.yap) {
    const y = D.yap;
    kamera(y);
    if (!y.L) y.L = D.hucre.filter(p => icinde(p, p, p.geometry, y.c, y.R));
    const adet = y.hemen ? y.L.length : Math.ceil(y.L.length / DILIM);
    LS.length = 0;
    for (let i = 0; i < adet && y.i + i < y.L.length; i++) LS.push(y.L[y.i + i]);
    ciz(r, LS, hedefler[1], y.i === 0);
    y.i += adet;
    GOLGE.pisen += LS.length;
    if (y.i >= y.L.length) {
      [hedefler[0], hedefler[1]] = [hedefler[1], hedefler[0]];
      D.on = y;
      D.yap = null;
    }
  }
  // --- hareket edenler ---
  const h = D.on;
  kamera(h);
  LD.length = 0;
  gz.setFromMatrixPosition(cm.matrixWorld);
  kesit.setFromProjectionMatrix(mt.multiplyMatrices(cm.projectionMatrix, cm.matrixWorldInverse));
  for (const o of W.scene.children) if (o !== W.static && !o.isSprite) topla(o, LD, h.c, R);
  let ek = hedefler[0];
  if (LD.length) {
    ek = hedefler[2];
    r.setRenderTarget(ek);
    if (!kopyaYok) {
      const gl = r.getContext(),
        a = r.properties.get(hedefler[0]).__webglFramebuffer;
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, a);
      gl.blitFramebuffer(0, 0, n, n, 0, 0, n, n, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null);
      if (!GOLGE.bakildi) {
        GOLGE.bakildi = 1;
        if (gl.getError()) kopyaYok = true;
      }
      ciz(r, LD, ek, false);
    } else {
      // derinlik kopyalayamayan sürücü: hepsi birlikte çizilir
      LS.length = 0;
      for (const p of D.hucre) if (icinde(p, p, p.geometry, h.c, R)) LS.push(p);
      ciz(r, LS.concat(LD), ek, true);
    }
  }
  r.setRenderTarget(null);
  r.autoClear = ac;
  info.autoReset = ar;
  GOLGE.c = info.render.calls - c0;
  GOLGE.u = info.render.triangles - u0;
  U.uGolH.value = ek.depthTexture;
  U.uGolM.value.copy(h.M);
  U.uGolP.value.set(1, 1 / n, 0.03 + (R / n) * 0.9, Q.golgeK || 0);
}
