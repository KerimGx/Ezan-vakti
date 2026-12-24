// Yeni diyarların arazi biçimleri: hem yükseklik hem de duvar, tavan ve basamak yapıları aynı hesabı kullanır
import { noise, fbm, ss, lerp } from '../kit.js';
const hyp = Math.hypot,
  PI2 = Math.PI * 2;
// ---------- İmbat Adası ----------
/** kıyıya uzaklık ölçüsü: 1 kıyı çizgisi, küçük olan içeri */
export const adaR = (x, z) => {
  let r = hyp(x / 53, (z - 4) / 46) + (fbm(x * 0.045 + 4, z * 0.045 + 9, 3) - 0.5) * 0.34;
  r = Math.min(r, hyp((x - 46) / 13, (z - 13) / 9.5) * 0.95 + (noise(x * 0.2, z * 0.2) - 0.5) * 0.12);
  r = Math.max(r, 1.5 - 0.5 * hyp(x / 25, (z + 53) / 18.5));
  return Math.max(r, 1.42 - 0.42 * hyp((x + 10) / 9, (z - 53) / 9));
};
export const adaH = (x, z) => {
  const r = adaR(x, z),
    ic = ss(1, 0.74, r),
    hl =
      0.7 +
      (0.5 + 5.6 * ss(-30, 16, z) + fbm(x * 0.06 + 2, z * 0.06 + 5, 3) * 1.7) * ic +
      3.6 * Math.exp(-(((z - 25) / 8) ** 2)) * ss(34, 22, Math.abs(x + 6)) * ic -
      3.4 * ss(30, 46, z) * ic;
  return lerp(-4.2, hl, ss(1.05, 0.93, r));
};
// ---------- Derin Şehir ----------
/** sarmal çukur: merkez, taban yarıçapı, tur aralığı, tur yüksekliği, taban ve üst kot */
export const SAR = { x: 4, z: -10, r0: 9, ara: 6.5, tur: 5.5, alt: -9, ust: 2 };
/** noktanın sarmaldaki yeri: p evre (0 taban, 2 üst sokak), w kuşak içindeki oran */
export const sarmal = (x, z) => {
  const dx = x - SAR.x,
    dz = z - SAR.z,
    r = hyp(dx, dz);
  let a = Math.atan2(dz, dx) / PI2 - 0.5;
  a -= Math.floor(a);
  const n = Math.floor((r - SAR.r0) / SAR.ara - a),
    p = a + n;
  return { r, a, n, p, w: (r - SAR.r0) / SAR.ara - p };
};
export const sarmalH = p => (p < 0 ? SAR.alt : p >= 2 ? SAR.ust : SAR.alt + SAR.tur * p);
/** evre ve yana kaymadan dünya konumu: w 0 iç kenar, 1 dış duvar */
export const sarmalP = (p, w = 0.45) => {
  const a = (p + 0.5) * PI2,
    r = SAR.r0 + SAR.ara * (p + w);
  return [SAR.x + Math.cos(a) * r, SAR.z + Math.sin(a) * r, a];
};
/** oyuk salonlar: x, z, yarıçap, taban kotu, tavan kabarması */
export const OYUK = {
  salon: [45.5, -10, 8.6, 2, 5],
  kaynak: [39, -43, 8.4, 1.6, 3.4],
  mutfak: [5, -48, 6.6, 2.2, 2.4],
  ahir: [44, 24, 7.6, 1.8, 2.6],
  kiler: [-22, -43, 6.4, 2.2, 2.4],
  kitap: [-23, 24, 6.6, 2.2, 2.6],
};
const GECIT = [
  [-40, -10, -18, -10, 3.1],
  [34, -10, 45, -10, 3],
  [30, -30, 39, -43, 2.6],
  [45, -16, 41, -38, 2.4],
  [5, -30, 5, -48, 2.5],
  [30, 10, 44, 24, 2.6],
  [-10, -30, -22, -43, 2.5],
  [-14, 11, -23, 24, 2.6],
];
const kap = (x, z, [a, b, c, d, r]) => {
  const dx = c - a,
    dz = d - b,
    t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)));
  return hyp(x - a - dx * t, z - b - dz * t) - r;
};
/** kayanın oyulmuş yerine uzaklık: eksi içeride */
export const oyuk = (x, z) => {
  const s = sarmal(x, z);
  let d = s.r - (SAR.r0 + SAR.ara * (2 + s.a) + 6);
  for (const g of GECIT) d = Math.min(d, kap(x, z, g));
  for (const k in OYUK) d = Math.min(d, hyp(x - OYUK[k][0], z - OYUK[k][1]) - OYUK[k][2]);
  // caminin avlusu
  d = Math.min(d, hyp(x - 13, z - 38) - 14.4, hyp(x - 8, z - 26) - 11.5);
  return d;
};
/** giriş vadisi: üstü açık */
export const vadiD = (x, z) => Math.max(Math.abs(x + 49) - 9.5, Math.abs(z + 10) - 21) + (noise(x * 0.16, z * 0.16) - 0.5) * 5;
export const KAYA = 13;
export const derinH = (x, z) => {
  const s = sarmal(x, z);
  let h = SAR.ust;
  if (s.p < 2) {
    h = lerp(sarmalH(s.p), sarmalH(s.p + 1), ss(0.85, 0.99, s.w));
  } else {
    for (const k in OYUK) {
      const o = OYUK[k];
      h = lerp(h, o[3], ss(o[2] + 5, o[2] - 1, hyp(x - o[0], z - o[1])));
    }
  }
  const d = Math.min(oyuk(x, z) + (noise(x * 0.35, z * 0.35) - 0.5) * 0.9, vadiD(x, z));
  h = lerp(h, 3 + fbm(x * 0.09, z * 0.09, 2) * 1.6, ss(-37, -41, x));
  return lerp(h, KAYA + fbm(x * 0.1, z * 0.1, 2) * 2, ss(0, 1.7, d));
};
// ---------- Bulut Yaylası ----------
export const yaylaR = (x, z) =>
  Math.min(
    hyp((x + 1) / 51, (z - 3) / 47) + (fbm(x * 0.05 + 21, z * 0.05 + 3, 3) - 0.5) * 0.36,
    hyp((x - 41) / 15, (z - 31) / 11) * 0.95,
    0.9 + 0.014 * kap(x, z, [-66, 5, -36, 4, 0]),
    0.9 + 0.018 * Math.max(0, Math.abs(x) - 44, z + 32),
  );
export const yaylaH = (x, z) => {
  const r = yaylaR(x, z),
    dag = ss(-32, -54, z + noise(x * 0.09, 4) * 7) * (9 + fbm(x * 0.07, z * 0.07 + 8, 3) * 12) * ss(3, 13, Math.abs(x - 2)),
    bati = ss(-46, -58, x) * ss(5, 12, Math.abs(z - 5)) * 9;
  return lerp(-15, 6 + fbm(x * 0.045 + 1, z * 0.045 + 6, 4) * 3.6 + dag + bati, ss(1.06, 0.95, r));
};
// ---------- Kaf Dağı ----------
export const kafH = (x, z) => {
  const n = fbm(x * 0.05 + 31, z * 0.05 + 7, 4),
    // kuzeye doğru üç büyük basamak
    b = 5 * ss(-3, -9, z + (noise(x * 0.1, 3) - 0.5) * 5) + 5 * ss(-23, -29, z + (noise(x * 0.1, 8) - 0.5) * 5),
    gol = hyp(x / 21, (z - 14) / 13),
    y = 2.2 + n * 2 + b;
  const cev = Math.max(Math.abs(x) - 46, -z - 50, Math.abs(x) > 7 ? z - 47 : -9) + (noise(x * 0.12, z * 0.12) - 0.5) * 8;
  return lerp(lerp(-1.6, y, ss(0.86, 1.12, gol + (n - 0.5) * 0.3)), 24 + n * 8, ss(0, 13, cev));
};
