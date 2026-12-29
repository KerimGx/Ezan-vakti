// Vakitler: oyun saati, beş vaktin çizelgesi, günlük namaz kaydı ve ödülleri
import { S, give } from './state.js';
import { GUN } from '../world/gun.js';
import { olay } from './eklenti.js';
/** 1 oyun saati kaç saniye sürer (bir gün ~30 dakika) */
export const SAAT = 75;
export const IMSAK = 5;
/** b–s: vaktin başı ve sonu (saat; yatsı ertesi sabaha dek). on/farz/son/vitir: rekâtlar */
export const VAKIT = [
  { id: 'sabah', n: 'Sabah', ic: 'safak', b: 5, s: 7.5, on: 2, farz: 2, son: 0, vitir: 0, sesli: 1, c: '#ff9a7a' },
  { id: 'ogle', n: 'Öğle', ic: 'isik', b: 12, s: 15.5, on: 4, farz: 4, son: 2, vitir: 0, c: '#ffc23f' },
  { id: 'ikindi', n: 'İkindi', ic: 'ikindi', b: 15.5, s: 18.5, on: 4, farz: 4, son: 0, vitir: 0, gayr: 1, c: '#ff9f43' },
  { id: 'aksam', n: 'Akşam', ic: 'aksam', b: 18.5, s: 20.5, on: 0, farz: 3, son: 2, vitir: 0, sesli: 1, c: '#e8667a' },
  { id: 'yatsi', n: 'Yatsı', ic: 'golge', b: 20.5, s: 29, on: 4, farz: 4, son: 2, vitir: 3, gayr: 1, sesli: 1, c: '#6f7fe0' },
];
export const VK = Object.fromEntries(VAKIT.map(v => [v.id, v]));
export const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
export const NAM0 = () => ({ gun: 1, k: {}, abd: 0, seri: 0, enseri: 0, tam: 0, top: 0, huz: 0, secc: 0, abdN: 0, n: 0, sad: 0 });
/** eski kayıtlara vakit alanlarını ekler */
export function vakitKur() {
  if (S.saat == null || !(S.saat >= 0)) S.saat = 10;
  if (!(S.gun >= 1)) S.gun = 1;
  S.nam = Object.assign(NAM0(), S.nam || {});
  if (!S.nam.k) S.nam.k = {};
  GUN.h = S.saat;
}
/** imsakta başlayan gün içindeki saat (5–29) */
const h29 = h => (h < IMSAK ? h + 24 : h);
export const simdiki = (h = S.saat) => {
  const k = h29(h);
  return VAKIT.find(v => k >= v.b && k < v.s) || null;
};
export const sonraki = (h = S.saat) => {
  const k = h29(h);
  return VAKIT.find(v => v.b > k + 1e-6) || VAKIT[0];
};
/** akşamdan imsağa: kandiller yanar, hayalet ottomonlar gezmeye çıkar */
export const geceVakti = (h = S.saat ?? GUN.h) => h >= 18.5 || h < IMSAK;
/** v vaktinin başına kaç saat var */
export const kalan = (v, h = S.saat) => {
  let d = v.b - h;
  while (d <= 0) d += 24;
  return d;
};
export const kildi = v => !!S.nam.k[v.id];
export const gecti = (v, h = S.saat) => h29(h) >= v.s;
export const kazalar = () => VAKIT.filter(v => gecti(v) && !kildi(v));
export const gunN = () => VAKIT.filter(kildi).length;
export const cumaMi = () => S.gun % 7 === 5;
export const gunAdi = () => GUNLER[S.gun % 7];
export const saatYaz = (h = S.saat) => {
  const d = Math.floor((h % 24) * 12 + 0.001) * 5;
  return `${String((d / 60) | 0).padStart(2, '0')}.${String(d % 60).padStart(2, '0')}`;
};
/** saati ilerletir; geçilen olayları döndürür: {gir: vakit}, {gun: 1}, {az: vakit} */
export function ilerlet(d) {
  const ev = [];
  while (d > 1e-9) {
    const a = S.saat,
      son = [IMSAK, 24, ...VAKIT.map(v => v.b), ...VAKIT.map(v => v.s - 0.5)].filter(x => x > a + 1e-9 && x <= 24),
      n = Math.min(d, Math.min(...son) - a);
    S.saat = Math.abs(n - (Math.min(...son) - a)) < 1e-9 ? Math.min(...son) : a + n;
    d -= n;
    const h = S.saat;
    if (Math.abs(h - IMSAK) < 1e-6) {
      yeniGun();
      ev.push({ gun: 1 });
    }
    const v = VAKIT.find(q => Math.abs(q.b - h) < 1e-6);
    if (v) ev.push({ gir: v });
    const z = VAKIT.find(q => Math.abs(q.s - 0.5 - h) < 1e-6);
    if (z && !kildi(z)) ev.push({ az: z });
    if (h >= 24 - 1e-9) S.saat = 0;
  }
  GUN.h = S.saat;
  return ev;
}
function yeniGun() {
  const N = S.nam;
  if (gunN() < 5) N.seri = 0;
  S.gun++;
  setTimeout(() => olay('gun', { gun: S.gun }), 0);
  N.gun = S.gun;
  N.k = {};
  N.abd = 0;
  N.sad = 0;
}
/** seçilen vakte dek bekle */
export const bekleSaat = v => ilerlet(kalan(v) + 0.02);
export const abdestli = () => !!S.nam.abd;
export const abdestBoz = () => {
  S.nam.abd = 0;
};
/** tam gün ödülleri: her seferinde sıradaki */
export const TAMODUL = [
  [
    ['altin_yag', 3],
    ['lokum', 3],
  ],
  [
    ['gok_yag', 1],
    ['ceviz', 1],
  ],
  [
    ['baklava', 2],
    ['cay', 3],
  ],
  [
    ['ceviz', 2],
    ['altin_yag', 3],
  ],
  [
    ['gok_yag', 2],
    ['mesir', 1],
  ],
];
export const SERI = {
  3: {
    n: 'Üç gün üst üste',
    o: [
      ['gok_yag', 2],
      ['ceviz', 2],
    ],
    p: 600,
  },
  7: {
    n: 'Yedi gün üst üste',
    o: [
      ['gok_yag', 4],
      ['ceviz', 4],
      ['mesir', 2],
    ],
    p: 2000,
  },
};
/** bir vakti kaydeder, ödülünü hesaplar */
export function yaz(v, { yildiz = 2, sunnet = 0, cemaat = 0, kaza = 0, lv = 5 }) {
  const N = S.nam;
  N.k[v.id] = kaza ? 2 : 1;
  N.top++;
  N.n++;
  const p = Math.round(((40 + lv * 6) * (0.7 + yildiz * 0.15) * (sunnet ? 1.4 : 1) * (cemaat ? 1.27 : 1) * (kaza ? 0.5 : 1)) / 5) * 5,
    hz = kaza ? 0 : yildiz + (cemaat ? 1 : 0);
  N.huz = Math.min(9, N.huz + hz);
  S.money += p;
  const o = { para: p, huz: hz, tam: null };
  if (gunN() === 5) {
    N.tam++;
    N.seri++;
    N.enseri = Math.max(N.enseri, N.seri);
    const L = TAMODUL[(N.tam - 1) % TAMODUL.length],
      q = SERI[N.seri % 7 === 0 ? 7 : N.seri === 3 || N.seri % 7 === 3 ? 3 : 0],
      tp = 150 + lv * 20 + (q ? q.p : 0);
    S.money += tp;
    for (const [k, n] of [...L, ...(q ? q.o : [])]) give(k, n);
    const M = {};
    for (const [k, n] of [...L, ...(q ? q.o : [])]) M[k] = (M[k] || 0) + n;
    o.tam = { para: tp, esya: Object.entries(M), seri: N.seri, seriOdul: q ? q.n : null, ilk: N.tam === 1 };
  }
  return o;
}
/** Huzur: savaş sonunda tecrübe bereketi */
export const huzurK = () => (S.nam?.huz > 0 ? 1.25 : 1);
export const huzurDus = () => {
  if (S.nam?.huz > 0) S.nam.huz--;
};
