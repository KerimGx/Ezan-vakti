// Hafif kalitede gölge haritası yokken canlıların ayağı yere bassın: altlarına yumuşak koyu lekeler, hepsi tek çizim.
import * as THREE from 'three';
import { KARE } from './kare.js';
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
      fragmentShader: 'varying vec2 q; void main(){ float k=max(0.,1.-dot(q,q)); gl_FragColor=vec4(.05,.03,.12,k*k*.55); }',
    });
  M = new THREE.InstancedMesh(g, m, N);
  M.frustumCulled = false;
  M.matrixAutoUpdate = false;
  M.renderOrder = 1;
  M.userData.hava = 1; // bölge sökülürken yok edilmez
};
/** W: çizilen bölge; ac: gölge haritası kapalı mı */
export function lekeKare(W, ac) {
  if (!ac) {
    if (M?.parent) M.removeFromParent();
    return;
  }
  if (!M) kur();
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
    const r = Math.min(1.6, o.radius * o.scale.x * 1.15) * (1 - Math.max(0, yuk) * 0.2),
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
