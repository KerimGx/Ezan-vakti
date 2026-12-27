// Akıncı'nın üç yetenek dalı. Sayılar seviye (l) işlevidir; savaş kodu yalnız bu alanları okur.
// tip: 'vurus' yakın, 'alan' çevre, 'atilim', 'firlat', 'ciglik' geçici etki, 'pasif'
export const TREES = { balta: 'Balta', ofke: 'Öfke', gazap: 'Kan ve Demir' };
export const SKILLS = {
  // --- Balta ---
  agirDarbe: { ad: 'Ağır Darbe', dal: 'balta', sev: 1, tip: 'vurus', mana: l => 3 + l * 0.4, bekleme: 0,
    hasar: l => 1.45 + l * 0.17, sersem: l => 0.25 + l * 0.03, menzil: 1.7,
    metin: l => `Silah hasarının %${Math.round((1.45 + l * 0.17) * 100)}'i. Hedefi kısa süre sersemletir.` },
  kasirga: { ad: 'Kasırga', dal: 'balta', sev: 6, on: 'agirDarbe', tip: 'alan', mana: l => 7 + l * 0.6, bekleme: 1.1,
    hasar: l => 0.85 + l * 0.12, yaricap: l => 2.1 + l * 0.05,
    metin: l => `Çevrendeki herkese silah hasarının %${Math.round((0.85 + l * 0.12) * 100)}'i.` },
  baltaFirlat: { ad: 'Balta Fırlat', dal: 'balta', sev: 6, tip: 'firlat', mana: l => 4 + l * 0.4, bekleme: 0.35,
    hasar: l => 0.95 + l * 0.13, delme: l => Math.floor(l / 4), hiz: 11,
    metin: l => `Uzaktan %${Math.round((0.95 + l * 0.13) * 100)} silah hasarı. ${Math.floor(l / 4)} düşmanı delip geçer.` },
  yerSarsan: { ad: 'Yer Sarsan', dal: 'balta', sev: 12, on: 'kasirga', tip: 'dalga', mana: l => 13 + l, bekleme: 4,
    hasar: l => 1.5 + l * 0.2, uzunluk: 7, yavas: l => 0.35 + l * 0.01,
    metin: l => `Önünde yarılan toprak %${Math.round((1.5 + l * 0.2) * 100)} hasar verir ve yavaşlatır.` },
  // --- Öfke ---
  atilim: { ad: 'Atılım', dal: 'ofke', sev: 1, tip: 'atilim', mana: l => Math.max(3, 7 - l * 0.2), bekleme: 3,
    hasar: l => 0.7 + l * 0.12, mesafe: 5.5,
    metin: l => `İleri fırlar, yolundakilere %${Math.round((0.7 + l * 0.12) * 100)} hasar verip iter. Atılırken hasar almazsın.` },
  savasNarasi: { ad: 'Savaş Narası', dal: 'ofke', sev: 4, tip: 'ciglik', mana: () => 9, bekleme: 14, sure: l => 12 + l,
    etki: l => ({ hasarYuzde: 12 + l * 4, hizYuzde: 6 + l }),
    metin: l => `${12 + l} sn boyunca +%${12 + l * 4} hasar, +%${6 + l} saldırı hızı.` },
  demirDeri: { ad: 'Demir Deri', dal: 'ofke', sev: 8, on: 'savasNarasi', tip: 'ciglik', mana: () => 11, bekleme: 18, sure: l => 9 + l * 0.6,
    etki: l => ({ zirhYuzde: 40 + l * 8, direnc: 8 + l * 2 }),
    metin: l => `+%${40 + l * 8} zırh ve +${8 + l * 2} tüm dirençler.` },
  korkutan: { ad: 'Korku Salan', dal: 'ofke', sev: 12, on: 'demirDeri', tip: 'korku', mana: () => 14, bekleme: 16,
    yaricap: () => 5, sure: l => 1.8 + l * 0.12,
    metin: l => `Yakındaki düşmanlar ${(1.8 + l * 0.12).toFixed(1)} sn kaçar. Boss'lar etkilenmez.` },
  // --- Kan ve Demir ---
  baltaUstaligi: { ad: 'Balta Ustalığı', dal: 'gazap', sev: 1, tip: 'pasif', etki: l => ({ hasarYuzde: 8 + l * 6, kritik: 1 + l }),
    metin: l => `+%${8 + l * 6} hasar, +%${1 + l} kritik şansı.` },
  kanEmici: { ad: 'Kan Emici', dal: 'gazap', sev: 6, on: 'baltaUstaligi', tip: 'pasif', etki: l => ({ canCalma: 1 + l * 0.4 }),
    metin: l => `Verdiğin hasarın %${(1 + l * 0.4).toFixed(1)}'i can olarak döner.` },
  kalinKemik: { ad: 'Kalın Kemik', dal: 'gazap', sev: 6, tip: 'pasif', etki: l => ({ canYuzde: 4 + l * 3 }),
    metin: l => `+%${4 + l * 3} azami can.` },
  sonNefes: { ad: 'Son Nefes', dal: 'gazap', sev: 12, on: 'kanEmici', tip: 'pasif', etki: l => ({ sonNefes: 10 + l * 5 }),
    metin: l => `Canın %30'un altındayken +%${10 + l * 5} hasar ve saldırı hızı.` },
};
export const MAX_SKILL = 20;
export function canLearn(hero, id) {
  const s = SKILLS[id], l = hero.skills[id] || 0;
  if (hero.skillPoints < 1) return 'Yetenek puanın yok';
  if (l >= MAX_SKILL) return 'En üst seviyede';
  if (hero.level < s.sev + l) return `${s.sev + l}. seviye gerekir`;
  if (s.on && !hero.skills[s.on]) return `Önce ${SKILLS[s.on].ad}`;
  return null;
}
