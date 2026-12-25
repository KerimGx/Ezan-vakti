// Kemik yazıcısı: hareketler açı, yer ve boyları tek bir diziye biriktirir; kare sonunda her kemik iskelete bir kez yazılır.
// Kemik başına 9 sayı: dönüş (x, y, z), yer (x, y, z), boy (x, y, z)
let K = null,
  I = null;
export const bagla = (dizi, yer) => {
  K = dizi;
  I = yer;
};
export const r = (n, x = 0, y = 0, z = 0) => {
  const i = I[n];
  if (i === undefined) return;
  K[i] += x;
  K[i + 1] += y;
  K[i + 2] += z;
};
export const mv = (n, x, y, z) => {
  const i = I[n];
  if (i === undefined) return;
  K[i + 3] += x;
  K[i + 4] += y;
  K[i + 5] += z;
};
export const sc = (n, x, y, z) => {
  const i = I[n];
  if (i === undefined) return;
  K[i + 6] *= x;
  K[i + 7] *= y;
  K[i + 8] *= z;
};
/** kemiğin o ana dek birikmiş değeri (0-2 dönüş, 3-5 yer, 6-8 boy) */
export const oku = (n, k = 0) => {
  const i = I[n];
  return i === undefined ? 0 : K[i + k];
};
export const var_ = n => I[n] !== undefined;
export const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  P2 = Math.PI * 2,
  cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
  ease = t => t * t * (3 - 2 * t),
  lp = (a, b, t) => a + (b - a) * t,
  ss = (a, b, x) => ease(cl((x - a) / (b - a))),
  kes = x => x - Math.floor(x),
  pulse = (t, a, b, c, d) => (t < a ? 0 : t < b ? ease((t - a) / (b - a)) : t < c ? 1 : t < d ? 1 - ease((t - c) / (d - c)) : 0);
