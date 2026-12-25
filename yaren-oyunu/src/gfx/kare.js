// Çizilen karenin ortak bilgisi: sayaç, bakan kamera ve görüş alanı. n 0 iken (araçlar, resim üreticileri) kısaltmalar devre dışıdır
import * as THREE from 'three';
export const KARE = { n: 0, p: new THREE.Vector3(), kesit: new THREE.Frustum() };
const m = new THREE.Matrix4();
/** her çizimden önce, kameranın matrisi güncelken */
export function kareBas(cam) {
  KARE.n++;
  KARE.p.setFromMatrixPosition(cam.matrixWorld);
  KARE.kesit.setFromProjectionMatrix(m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
}
/** iskeletin kemik matrisleri karede bir kez, o da kıpırdadıysa hesaplanıp ekran kartına yollanır */
export function tekKare(sk) {
  const f = sk.update;
  sk.update = function () {
    if (KARE.n && (this.kareN === KARE.n || this.durgun)) return;
    this.kareN = KARE.n;
    f.call(this);
  };
  return sk;
}
