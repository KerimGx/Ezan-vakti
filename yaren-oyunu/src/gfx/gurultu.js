// Ortak gürültü dokusu: gölgelendiriciler her piksel için gürültü hesaplamak yerine bunu okur.
// R: iri bulutsu, G: orta, B: fırça izi (yatay uzun), A: ince tane. Kenarları birbirine bağlanır, küçültülmüş katları vardır.
import * as THREE from 'three';
const N = 256;
export function gurultu() {
  let s = 90210;
  const r = () => {
    s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
  const F = [0, 1, 2, 3].map(() => new Float32Array(N * N)),
    ix = new Uint16Array(N),
    wx = new Float32Array(N);
  const kat = (o, nx, ny, g) => {
    const L = new Float32Array(nx * ny).map(r);
    for (let x = 0; x < N; x++) {
      const f = (x * nx) / N,
        t = f - (f | 0);
      ix[x] = f | 0;
      wx[x] = t * t * (3 - 2 * t);
    }
    for (let y = 0, k = 0; y < N; y++) {
      const f = (y * ny) / N,
        j = f | 0,
        t = f - j,
        w = t * t * (3 - 2 * t),
        a = j * nx,
        b = ((j + 1) % ny) * nx;
      for (let x = 0; x < N; x++, k++) {
        const i = ix[x],
          i1 = i + 1 === nx ? 0 : i + 1,
          u = wx[x],
          p = L[a + i] + (L[a + i1] - L[a + i]) * u,
          q = L[b + i] + (L[b + i1] - L[b + i]) * u;
        o[k] += (p + (q - p) * w) * g;
      }
    }
  };
  kat(F[0], 6, 6, 0.5);
  kat(F[0], 13, 13, 0.27);
  kat(F[0], 29, 29, 0.15);
  kat(F[0], 61, 61, 0.08);
  kat(F[1], 24, 24, 0.55);
  kat(F[1], 51, 51, 0.3);
  kat(F[1], 107, 107, 0.15);
  kat(F[2], 10, 44, 0.6);
  kat(F[2], 23, 90, 0.4);
  kat(F[3], 90, 90, 0.5);
  kat(F[3], 128, 128, 0.5);
  const d = new Uint8Array(N * N * 4);
  F.forEach((f, c) => {
    // her kanal 0–1 aralığını doldursun
    let a = 9,
      b = -9;
    for (const x of f) {
      if (x < a) a = x;
      if (x > b) b = x;
    }
    for (let i = 0; i < f.length; i++) d[i * 4 + c] = ((f[i] - a) / (b - a)) * 255;
  });
  const t = new THREE.DataTexture(d, N, N);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}
