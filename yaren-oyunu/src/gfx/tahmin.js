// Model paketinin ortak bilgisi: üçgen dizisi çözülürken her yeni köşe, komşularından tahmin edilir; dosyada yalnız küçük fark durur.
// Hem paketleyen araç (tools/sdf.mjs) hem oyun (models.js) aynı tahmini kullanır.
/** ix: köşeleri ilk kullanım sırasına dizilmiş üçgenler → her köşe için A, B (kenar) ve C (kenarın öbür yanındaki köşe); yoksa -1 */
export function komsular(ix, nv) {
  const A = new Int32Array(nv).fill(-1),
    B = new Int32Array(nv).fill(-1),
    C = new Int32Array(nv).fill(-1);
  let en = 0; // şimdiye dek görülen köşe sayısı
  for (let t = 0; t < ix.length; t += 3)
    for (let k = 0; k < 3; k++) {
      const v = ix[t + k];
      if (v < en || v >= nv) continue;
      en = v + 1;
      let x = ix[t + ((k + 1) % 3)],
        y = ix[t + ((k + 2) % 3)];
      if (x >= v) {
        x = y;
        y = v;
      }
      if (x >= v) continue;
      A[v] = x;
      if (y >= v) continue;
      B[v] = y;
      for (let q = t - 3, son = Math.max(0, t - 96); q >= son; q -= 3) {
        const a = ix[q],
          b = ix[q + 1],
          c = ix[q + 2];
        if ((a === x || b === x || c === x) && (a === y || b === y || c === y)) {
          C[v] = a === x || a === y ? (b === x || b === y ? c : b) : a;
          break;
        }
      }
    }
  return { A, B, C };
}
/** tahmin türleri: 0 komşunun aynısı, 1 iki komşunun ortası, 2 paralelkenar */
export const AYNI = 0,
  ORTA = 1,
  KENAR = 2;
/** o: iç içe dizilmiş değerler (adım p, bileşen c), v: köşe */
export function tahmin(K, tur, o, p, c, v) {
  const a = K.A[v];
  if (a < 0) return v ? o[(v - 1) * p + c] : 0;
  const b = K.B[v];
  if (tur === AYNI || b < 0) return o[a * p + c];
  const d = K.C[v];
  if (tur === KENAR && d >= 0) return o[a * p + c] + o[b * p + c] - o[d * p + c];
  return (o[a * p + c] + o[b * p + c]) >> 1;
}
