// Efekt görüntüleri: parçacık kareleri (efekt.webp) ve element mühürleri ile yer izleri (muhur.webp). Her renk kanalı ayrı bir gri görüntüdür.
import * as THREE from 'three';
import { KARE } from './kare.js';
const bos = () => {
  const t = new THREE.DataTexture(new Uint8Array(4), 1, 1);
  t.needsUpdate = true;
  return t;
};
export const EFD = { efekt: { value: bos() }, muhur: { value: bos() } };
const is = {};
/** ad: 'efekt' | 'muhur'. Gelene dek o görüntüyü kullananlar görünmez */
export function efektYukle(ad, kok = 'doku/') {
  return (is[ad] =
    is[ad] ||
    (async () => {
      const r = await fetch(kok + ad + '.webp'),
        o = { colorSpaceConversion: 'none', premultiplyAlpha: 'none' };
      if (KARE.kap) Object.assign(o, { resizeWidth: 1024, resizeHeight: 1024, resizeQuality: 'medium' });
      const b = await createImageBitmap(await r.blob(), o),
        t = new THREE.Texture(b);
      t.flipY = false;
      t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter;
      t.anisotropy = 2;
      t.needsUpdate = true;
      t.onUpdate = () => b.close?.();
      EFD[ad].value.dispose();
      EFD[ad].value = t;
    })().catch(e => {
      delete is[ad];
      console.warn('efekt', ad, e);
    }));
}
/** kalite düzeyine göre parçacık bolluğu */
export const bolluk = () => 0.5 + 0.55 * KARE.tuy;
