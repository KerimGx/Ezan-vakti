// Eşya tabanları, ekler ve eşsizler. Üretim src/game/loot.js içindedir.
// w,h: envanterde kapladığı kare.
export const SLOTS = ['silah', 'baslik', 'govde', 'eldiven', 'kemer', 'cizme', 'kolye', 'yuzuk1', 'yuzuk2'];
export const BASES = {
  baltacik: { ad: 'Balta', yer: 'silah', w: 2, h: 3, sev: 1, hasar: [4, 9], hiz: 1.25, guc: 0 },
  savasBaltasi: { ad: 'Savaş Baltası', yer: 'silah', w: 2, h: 3, sev: 5, hasar: [8, 17], hiz: 1.15, guc: 28 },
  ciftAgizli: { ad: 'Çift Ağızlı Balta', yer: 'silah', w: 2, h: 3, sev: 10, hasar: [14, 27], hiz: 1.1, guc: 42 },
  cellat: { ad: 'Cellat Baltası', yer: 'silah', w: 2, h: 4, sev: 16, hasar: [23, 46], hiz: 0.95, guc: 62 },
  gurz: { ad: 'Gürz', yer: 'silah', w: 2, h: 3, sev: 7, hasar: [11, 20], hiz: 1.05, guc: 36, olum: 1.5 },
  deriBaslik: { ad: 'Deri Başlık', yer: 'baslik', w: 2, h: 2, sev: 1, zirh: [3, 6], guc: 0 },
  migfer: { ad: 'Miğfer', yer: 'baslik', w: 2, h: 2, sev: 7, zirh: [12, 19], guc: 30 },
  kemikTac: { ad: 'Kemik Miğfer', yer: 'baslik', w: 2, h: 2, sev: 14, zirh: [24, 36], guc: 48 },
  deriZirh: { ad: 'Deri Zırh', yer: 'govde', w: 2, h: 3, sev: 1, zirh: [10, 16], guc: 0 },
  orguZirh: { ad: 'Örgü Zırh', yer: 'govde', w: 2, h: 3, sev: 6, zirh: [28, 40], guc: 34 },
  levhaZirh: { ad: 'Levha Zırh', yer: 'govde', w: 2, h: 3, sev: 13, zirh: [58, 82], guc: 58 },
  deriEldiven: { ad: 'Deri Eldiven', yer: 'eldiven', w: 2, h: 2, sev: 1, zirh: [2, 4], guc: 0 },
  demirEldiven: { ad: 'Demir Eldiven', yer: 'eldiven', w: 2, h: 2, sev: 9, zirh: [10, 16], guc: 36 },
  kusak: { ad: 'Kuşak', yer: 'kemer', w: 2, h: 1, sev: 1, zirh: [2, 3], guc: 0 },
  agirKemer: { ad: 'Ağır Kemer', yer: 'kemer', w: 2, h: 1, sev: 9, zirh: [8, 13], guc: 36 },
  cizme: { ad: 'Çizme', yer: 'cizme', w: 2, h: 2, sev: 1, zirh: [2, 5], guc: 0 },
  demirCizme: { ad: 'Demir Çizme', yer: 'cizme', w: 2, h: 2, sev: 9, zirh: [11, 17], guc: 36 },
  kolye: { ad: 'Kolye', yer: 'kolye', w: 1, h: 1, sev: 4, guc: 0 },
  yuzuk: { ad: 'Yüzük', yer: 'yuzuk', w: 1, h: 1, sev: 3, guc: 0 },
};
const SILAH = ['silah'], ZIRH = ['baslik', 'govde', 'eldiven', 'kemer', 'cizme'], TAKI = ['kolye', 'yuzuk'], HEP = [...SILAH, ...ZIRH, ...TAKI];
// kademe: [en az eşya seviyesi, alt, üst, ad]
export const AFFIXES = [
  { id: 'hasarYuzde', tur: 'on', yer: SILAH, w: 10, metin: v => `+%${v} silah hasarı`, k: [[1, 10, 25, 'Keskin'], [6, 26, 45, 'Zalim'], [12, 46, 75, 'Acımasız'], [18, 76, 110, 'Kıyıcı']] },
  { id: 'hasar', tur: 'on', yer: [...SILAH, 'yuzuk'], w: 8, metin: v => `+${v} hasar`, k: [[1, 1, 2, 'Sağlam'], [7, 3, 6, 'Çelik'], [14, 7, 12, 'Kızıl']] },
  { id: 'ates', tur: 'on', yer: SILAH, w: 6, metin: v => `+${v} ateş hasarı`, k: [[3, 2, 6, 'Közlü'], [10, 7, 16, 'Alevli']] },
  { id: 'soguk', tur: 'on', yer: SILAH, w: 5, metin: v => `+${v} soğuk hasarı, yavaşlatır`, k: [[5, 2, 5, 'Kırağılı'], [12, 6, 13, 'Ayazlı']] },
  { id: 'zirhYuzde', tur: 'on', yer: ZIRH, w: 10, metin: v => `+%${v} zırh`, k: [[1, 10, 25, 'Dayanıklı'], [7, 26, 50, 'Kale'], [14, 51, 85, 'Kutsanmış']] },
  { id: 'mana', tur: 'on', yer: [...TAKI, 'baslik', 'kemer'], w: 6, metin: v => `+${v} mana`, k: [[1, 4, 10, 'Durgun'], [8, 11, 22, 'Derin']] },
  { id: 'can', tur: 'son', yer: [...ZIRH, ...TAKI], w: 10, metin: v => `+${v} can`, k: [[1, 5, 12, 'Kurdun'], [7, 13, 26, 'Ayının'], [14, 27, 48, 'Devin']] },
  { id: 'guc', tur: 'son', yer: HEP, w: 8, metin: v => `+${v} Güç`, k: [[1, 1, 4, 'Kuvvetin'], [8, 5, 9, 'Kudretin'], [15, 10, 16, 'Yiğidin']] },
  { id: 'ceviklik', tur: 'son', yer: HEP, w: 7, metin: v => `+${v} Çeviklik`, k: [[1, 1, 4, 'Tilkinin'], [8, 5, 9, 'Parsın']] },
  { id: 'hizYuzde', tur: 'son', yer: ['silah', 'eldiven'], w: 6, metin: v => `+%${v} saldırı hızı`, k: [[4, 5, 10, 'Çabukluğun'], [11, 11, 20, 'Telaşın']] },
  { id: 'yuru', tur: 'son', yer: ['cizme'], w: 9, metin: v => `+%${v} yürüme hızı`, k: [[2, 6, 10, 'Yolcunun'], [9, 11, 18, 'Rüzgârın']] },
  { id: 'canCalma', tur: 'son', yer: ['silah', 'yuzuk'], w: 4, metin: v => `%${v} can çalma`, k: [[6, 1, 2, 'Sülüğün'], [13, 3, 4, 'Vampirin']] },
  { id: 'direnc', tur: 'son', yer: [...ZIRH, ...TAKI], w: 6, metin: v => `+${v} tüm dirençler`, k: [[4, 3, 7, 'Muskanın'], [11, 8, 15, 'Koruyucunun']] },
  { id: 'sans', tur: 'son', yer: [...TAKI, 'baslik', 'cizme'], w: 5, metin: v => `+%${v} büyülü eşya bulma`, k: [[3, 5, 12, 'Talihin'], [10, 13, 25, 'Hazinenin']] },
  { id: 'kritik', tur: 'son', yer: ['silah', 'eldiven', 'yuzuk'], w: 5, metin: v => `+%${v} kritik şansı`, k: [[5, 2, 4, 'Avcının'], [12, 5, 8, 'Celladın']] },
];
export const RARITY = {
  siradan: { ad: 'Sıradan', renk: '#d8d2c4', ek: [0, 0], fiyat: 1 },
  buyulu: { ad: 'Büyülü', renk: '#6f8cff', ek: [1, 2], fiyat: 2.5 },
  nadir: { ad: 'Nadir', renk: '#ffe05a', ek: [3, 5], fiyat: 6 },
  essiz: { ad: 'Eşsiz', renk: '#c79a4b', ek: [0, 0], fiyat: 14 },
};
export const UNIQUES = [
  { ad: 'Kül Yutan', taban: 'savasBaltasi', sev: 6, oz: { hasarYuzde: 60, ates: 11, canCalma: 2 }, soz: 'Ocağı sönen her evin külü bu ağızda.' },
  { ad: 'Yedi Kurdun Dişi', taban: 'ciftAgizli', sev: 11, oz: { hasarYuzde: 85, hizYuzde: 20, kritik: 7 }, soz: 'Yedisi de aynı gece sustu.' },
  { ad: 'Mezarcının Hakkı', taban: 'gurz', sev: 8, oz: { hasarYuzde: 70, can: 30, olum: 50 }, soz: 'Gömdüğünü bir daha gömer.' },
  { ad: 'Kör Kral Tacı', taban: 'migfer', sev: 9, oz: { zirhYuzde: 60, direnc: 14, sans: 20 }, soz: 'Görmeyen hükmeder.' },
  { ad: 'Son Nöbet', taban: 'orguZirh', sev: 8, oz: { zirhYuzde: 80, can: 40, guc: 8 }, soz: 'Kapı düştü, nöbetçi düşmedi.' },
  { ad: 'Yelyutan', taban: 'cizme', sev: 5, oz: { yuru: 25, ceviklik: 10, zirhYuzde: 50 }, soz: 'İzi bile geride kalır.' },
  { ad: 'Kanlı Alyans', taban: 'yuzuk', sev: 7, oz: { canCalma: 4, hasar: 5, can: -10 }, soz: 'Evet dedi. Hâlâ diyor.' },
];
