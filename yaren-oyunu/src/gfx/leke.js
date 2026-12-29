// Canlıların yere izi: hafif kalitede (gölge haritası yokken) altlarına yumuşak koyu lekeler, hepsi tek çizim; her kalitede ezdikleri çimin yeri.
import * as THREE from 'three';
import { KARE } from './kare.js';
import { U } from './materials.js';
const N = 40;
let M = null;
const kur = () => {
  const g = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2),
    m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -6,
      vertexShader: 'varying vec2 q; void main(){ q=position.xz; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }',
      uniforms: { uK: { value: 0.55 } },
      fragmentShader: 'varying vec2 q; uniform float uK; void main(){ float k=max(0.,1.-dot(q,q)); gl_FragColor=vec4(.05,.03,.12,k*k*uK); }',
    });
  M = new THREE.InstancedMesh(g, m, N);
  M.frustumCulled = false;
  M.matrixAutoUpdate = false;
  M.renderOrder = 1;
  M.userData.hava = 1; // bölge sökülürken yok edilmez
};
/** W: çizilen bölge; ac: gölge haritası kapalı mı (o zaman leke gölgenin yerini tutar) */
export function lekeKare(W, ac) {
  if (!M) kur();
  M.material.uniforms.uK.value = ac ? 0.55 : 0.34; // gölge haritası varken yalnız ayak dibinin koyuluğu
  if (M.parent !== W.scene) W.scene.add(M);
  const a = M.instanceMatrix.array,
    k = KARE.p;
  let n = 0;
  for (const o of W.scene.children) {
    if (n >= N) break;
    if (!o.body || !o.visible || o.disarda || o.userData.lekesiz) continue;
    const p = o.position,
      dx = p.x - k.x,
      dz = p.z - k.z;
    if (dx * dx + dz * dz > 1000) continue;
    const y = W.height(p.x, p.z),
      yuk = p.y - y;
    if (yuk > 3 || yuk < -0.6) continue;
    const r = Math.min(1.6, o.radius * o.scale.x * (ac ? 1.15 : 0.85)) * (1 - Math.max(0, yuk) * 0.2),
      i = n++ * 16;
    a[i] = a[i + 5] = a[i + 10] = r;
    a[i + 12] = p.x;
    a[i + 13] = y + 0.03;
    a[i + 14] = p.z;
    a[i + 15] = 1;
  }
  M.count = n;
  M.instanceMatrix.needsUpdate = true;
}
/** çimi ezenler: kahramana en yakın üç canlının yeri çim gölgelendiricisine gider (kahramanınki ayrıca bilinir) */
export function izKare(W) {
  const P = U.uPlayer.value,
    Z = U.uIz.value;
  let a = 81,
    b = 81,
    c = 81;
  Z[0].z = Z[1].z = Z[2].z = 0;
  if (W.Z.indoor) return;
  for (const o of W.scene.children) {
    if (!o.body || !o.visible) continue;
    const p = o.position,
      dx = p.x - P.x,
      dz = p.z - P.z,
      d = dx * dx + dz * dz;
    if (d >= c || d < 0.01) continue;
    const r = Math.min(1.7, o.radius * o.scale.x * 1.3 + 0.3);
    if (d < a) {
      c = b;
      b = a;
      a = d;
      Z[2].copy(Z[1]);
      Z[1].copy(Z[0]);
      Z[0].set(p.x, p.z, r, 0);
    } else if (d < b) {
      c = b;
      b = d;
      Z[2].copy(Z[1]);
      Z[1].set(p.x, p.z, r, 0);
    } else {
      c = d;
      Z[2].set(p.x, p.z, r, 0);
    }
  }
}
