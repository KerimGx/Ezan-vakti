// Çanta eşyaları. use: 'yaren' (tek hedef), 'takim', 'bag' (bağ kurma), 'savas' (yalnız savaşta)
export const ITEMS = {
  yag: { n: 'Işık Yağı', ic: 'yag', c: '#ffc53d', use: 'bag', k: 1, p: 60, d: 'Feneri harlar. Yabani bir canla bağ kurmak için gerekir.' },
  altin_yag: { n: 'Altın Yağ', ic: 'yag', c: '#ff8f2e', use: 'bag', k: 1.6, p: 180, d: 'Daha sıcak bir ışık verir. Bağ kurmak kolaylaşır.' },
  gok_yag: { n: 'Gök Yağı', ic: 'yag', c: '#6fd0ff', use: 'bag', k: 2.6, p: 480, d: 'Yıldız ışığından süzülmüş. Nadir dostlar için.' },
  simit: { n: 'Simit', ic: 'simit', c: '#d98a3f', use: 'yaren', heal: 60, p: 40, d: 'Çıtır çıtır. 60 can verir.' },
  borek: { n: 'Peynirli Börek', ic: 'borek', c: '#e8b45f', use: 'yaren', heal: 160, p: 130, d: 'Fırından yeni çıkmış. 160 can verir.' },
  baklava: { n: 'Baklava', ic: 'baklava', c: '#c9a02e', use: 'yaren', heal: 9999, p: 320, d: 'Kırk kat yufka. Canı tamamen doldurur.' },
  lokum: { n: 'Gül Lokumu', ic: 'lokum', c: '#f28fb0', use: 'yaren', cure: 1, p: 50, d: 'Ağza tat, derde deva. Durum etkilerini giderir.' },
  cay: { n: 'Tavşan Kanı Çay', ic: 'cay', c: '#c0392b', use: 'yaren', revive: .5, p: 200, d: 'Yorgun düşen bir yareni yarı canla ayağa kaldırır.' },
  ayran: { n: 'Köpüklü Ayran', ic: 'ayran', c: '#dfeaf5', use: 'savas', en: 3, p: 70, d: 'Savaşta 3 Işık doldurur.' },
  mesir: { n: 'Mesir Macunu', ic: 'mesir', c: '#8f3f7a', use: 'takim', heal: 9999, revive: 1, cure: 1, p: 900, d: 'Kırk bir baharat. Bütün takımı tamamen iyileştirir.' },
  hurma: { n: 'Medine Hurması', ic: 'hurma', c: '#7a3f26', use: 'yaren', heal: 260, p: 190, d: 'Bir çekirdek sabır, bir lokma bal. 260 can verir.' },
  zemzem: { n: 'Zemzem', ic: 'su', c: '#6fc8e8', use: 'yaren', heal: 9999, cure: 1, p: 0, d: 'Mekke\'den gelen su. Bir yarenin canını doldurur, derdini alır.' },
  kabuk: { n: 'Sedef Kabuk', ic: 'kabuk', c: '#e88fb4', use: 'takas', p: 0, d: 'Balık tutunca denizin verdiği armağan. Limandaki oltacıda değerli şeylerle takas edilir.' },
  ceviz: { n: 'Bilge Cevizi', ic: 'ceviz', c: '#9a6b3f', use: 'yaren', lvl: 1, p: 0, d: 'Yiyen yaren bir seviye atlar.' },
};
export const SHOPS = { koy: ['yag', 'simit', 'lokum'], ova: ['yag', 'simit', 'lokum', 'ayran'], teras: ['yag', 'altin_yag', 'simit', 'borek', 'lokum', 'ayran', 'cay'], vadi: ['yag', 'altin_yag', 'simit', 'borek', 'lokum', 'ayran', 'cay'], magara: ['altin_yag', 'borek', 'lokum', 'ayran', 'cay', 'baklava'], doruk: ['altin_yag', 'gok_yag', 'borek', 'baklava', 'lokum', 'ayran', 'cay', 'mesir'], kale: ['gok_yag', 'baklava', 'lokum', 'ayran', 'cay', 'mesir'], liman: ['yag', 'altin_yag', 'simit', 'borek', 'lokum', 'ayran', 'cay'], orman: ['yag', 'altin_yag', 'borek', 'lokum', 'ayran', 'cay', 'baklava'], bozkir: ['altin_yag', 'gok_yag', 'borek', 'baklava', 'lokum', 'ayran', 'cay', 'mesir'], firin: ['simit', 'borek', 'baklava'], kahve: ['cay', 'lokum', 'simit'], sifa: ['lokum', 'cay', 'mesir'], han: ['borek', 'ayran', 'cay', 'baklava'], hali: ['altin_yag', 'gok_yag'], mekke: ['hurma', 'altin_yag', 'gok_yag', 'lokum', 'ayran', 'cay', 'baklava', 'mesir'], yol_mekke: ['hurma', 'altin_yag', 'ayran', 'cay', 'lokum'] };
/** Sedef Kabuk ile takas: [eşya, kabuk] */
export const TAKAS = [['yag', 2], ['altin_yag', 5], ['gok_yag', 12], ['cay', 5], ['ceviz', 18], ['mesir', 22]];
