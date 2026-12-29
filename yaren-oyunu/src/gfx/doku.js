// Ortak yüzey dokuları: assets/doku içindeki gri görseller (parlaklık + yükseklik) tek bir doku dizisine açılır.
// R parlaklık, G ve B yüksekliğin iki yöndeki eğimi, A yükseklik (yaprak kartlarında örtü)
import * as THREE from 'three';
import { YUZEY } from './yuzeyler.js';
import { U } from './materials.js';
/** kabartmanın gerçek yüksekliği (m) */
const YUK = {
  tas: 0.075,
  kaya: 0.17,
  tabaka: 0.34,
  ahsap: 0.012,
  tahta: 0.022,
  kabuk: 0.06,
  kiremit: 0.085,
  siva: 0.04,
  yaprak: 0.09,
  kart: 0.05,
  dal: 0.035,
  kumas: 0.006,
  orme: 0.012,
  saman: 0.035,
  tugla: 0.03,
  mermer: 0.02,
  metal: 0.006,
  toprak: 0.06,
  arnavut: 0.06,
  cim: 0.05,
  kar: 0.16,
  kum: 0.09,
  hali: 0.008,
  sac: 0.015,
};
const EG = 2; // eğimin 8 bite sığma çarpanı
let boyu = 0,
  is = null;
function yaz(N) {
  YUZEY.forEach((y, i) => U.uDokP.value[i].set(1 / y.m, ((YUK[y.ad] || 0) * N) / EG, y.r));
}
/** N: karenin boyu (512, zayıf cihazda 256). Bitene dek yüzeyler düz renktir */
export function dokuYukle(N = 512, kok = 'doku/') {
  if (is && boyu === N) return is;
  boyu = N;
  return (is = (async () => {
    const D = new Uint8Array(N * N * 4 * YUZEY.length).fill(128),
      cv = document.createElement('canvas');
    cv.width = N;
    const cx = cv.getContext('2d', { willReadFrequently: true });
    await Promise.all(
      YUZEY.map(async (y, i) => {
        if (!i || y.yok) return;
        const r = await fetch(kok + y.ad + '.webp'),
          b = await createImageBitmap(await r.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' }),
          kat = Math.round(b.height / b.width); // 2, kartlarda 3
        cv.height = N * kat;
        cx.drawImage(b, 0, 0, N, N * kat);
        b.close?.();
        const s = cx.getImageData(0, 0, N, N * kat).data,
          nn = N * N * 4,
          M = N - 1;
        let o = i * nn;
        for (let v = 0; v < N; v++) {
          const s0 = nn + v * N * 4,
            su = nn + ((v + 1) & M) * N * 4,
            sd = nn + ((v - 1) & M) * N * 4;
          for (let u = 0; u < N; u++, o += 4) {
            const x = u * 4;
            D[o] = s[v * N * 4 + x];
            const a = 128 + (s[s0 + ((u + 1) & M) * 4] - s[s0 + ((u - 1) & M) * 4]) * 0.5 * EG,
              c = 128 + (s[su + x] - s[sd + x]) * 0.5 * EG;
            D[o + 1] = a < 0 ? 0 : a > 255 ? 255 : a;
            D[o + 2] = c < 0 ? 0 : c > 255 ? 255 : c;
            D[o + 3] = kat > 2 ? s[2 * nn + v * N * 4 + x] : s[s0 + x];
          }
        }
      }),
    );
    const t = new THREE.DataArrayTexture(D, N, N, YUZEY.length);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = N > 256 ? 4 : 2;
    t.needsUpdate = true;
    t.onUpdate = () => (t.image.data = null); // ekran kartına geçti; bellekte ikinci kopya durmasın
    const eski = U.uDok.value;
    yaz(N);
    U.uDok.value = t;
    eski.dispose();
  })());
}
