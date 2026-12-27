// Canavarlar ve mezar bölgesinin katları. can/hasar 1. seviye tabanıdır; combat.js seviyeye göre büyütür.
export const MONSTERS = {
  iskelet: { ad: 'Kemik Nöbetçi', gorsel: 'iskelet', can: 17, hasar: [3, 6], hiz: 1.9, menzil: 1.25, vurus: 0.55, bekle: 1.25, gorus: 8, xp: 9, zirh: 6, boy: 1, yz: 'yakin' },
  kizilIskelet: { ad: 'Kor Kemik', gorsel: 'iskelet', renk: [1.35, 0.55, 0.4], can: 24, hasar: [4, 8], element: 'ates', hiz: 2.2, menzil: 1.25, vurus: 0.5, bekle: 1.1, gorus: 8, xp: 15, zirh: 9, boy: 1, yz: 'yakin', olunce: 'patla' },
  gulyabani: { ad: 'Gulyabani', gorsel: 'gulyabani', can: 30, hasar: [5, 9], hiz: 2.75, menzil: 1.2, vurus: 0.42, bekle: 0.95, gorus: 9, xp: 17, zirh: 4, boy: 1, yz: 'atilgan' },
  lesYiyen: { ad: 'Leş Yiyen', gorsel: 'gulyabani', renk: [0.65, 1.15, 0.6], can: 46, hasar: [6, 11], element: 'zehir', hiz: 2.3, menzil: 1.25, vurus: 0.5, bekle: 1.2, gorus: 8, xp: 26, zirh: 10, boy: 1.12, yz: 'atilgan' },
  hayalet: { ad: 'Ağlayan', gorsel: 'hayalet', can: 20, hasar: [5, 9], element: 'soguk', hiz: 1.7, menzil: 6.5, vurus: 0.6, bekle: 2.1, gorus: 10, xp: 22, zirh: 0, boy: 1, yz: 'uzak', ucar: true, mermi: { hiz: 6.5, tur: 'soguk' } },
  karaHayalet: { ad: 'Yas Tutan', gorsel: 'hayalet', renk: [0.85, 0.5, 1.2], can: 32, hasar: [6, 10], element: 'soguk', hiz: 1.8, menzil: 7, vurus: 0.55, bekle: 1.9, gorus: 10, xp: 36, zirh: 0, boy: 1.1, yz: 'cagiran', ucar: true, cagir: 'iskelet', mermi: { hiz: 7.5, tur: 'soguk', adet: 3 } },
};
export const BOSS = { id: 'kulBeyi', ad: 'Kül Beyi Arhan', unvan: 'Tahtını Yakan', gorsel: 'boss', can: 620, hasar: [13, 24], hiz: 2.0, menzil: 2.1, vurus: 0.7, bekle: 1.4, gorus: 14, xp: 900, zirh: 30, boy: 1,
  evreler: [ { can: 1, hamle: ['savur', 'atil'] }, { can: 0.65, hamle: ['savur', 'atil', 'halka', 'cagir'] }, { can: 0.3, hamle: ['savur', 'atil', 'halka', 'yagmur'], hizla: 1.3 } ] };
export const RANKS = {
  'sıradan': { can: 1, hasar: 1, xp: 1, ganimet: 1 },
  sampiyon: { can: 2.1, hasar: 1.35, xp: 2.5, ganimet: 2.2, renk: [0.7, 0.85, 1.5] },
  essiz: { can: 3.6, hasar: 1.55, xp: 5, ganimet: 5, renk: [1.45, 1.15, 0.45] },
};
// Eşsiz canavarların rastgele aldığı huylar.
export const TRAITS = {
  hizli: { ad: 'Çok Hızlı' }, guclu: { ad: 'Çok Güçlü' }, kalin: { ad: 'Taş Derili' }, atesli: { ad: 'Ateş Büyülü' },
  buzlu: { ad: 'Ayaz Büyülü' }, vampir: { ad: 'Kan Emen' }, dikenli: { ad: 'Dikenli' }, isinlanan: { ad: 'Işınlanan' },
};
export const NAMES = [['Kemik', 'Kan', 'Çürük', 'Kara', 'Kül', 'Yas', 'Paslı', 'Kör'], ['diş', 'pençe', 'göz', 'yürek', 'kıran', 'yutan', 'boğan', 'süren'], ['Azgın', 'Unutulmuş', 'Doymaz', 'Lanetli', 'Sessiz', 'Kefensiz']];
export const FLOORS = [
  { ad: 'Mezarlık Yolu', kind: 'kir', w: 60, h: 60, sev: 1, density: 0.85, tur: [['iskelet', 5], ['gulyabani', 2]] },
  { ad: 'Unutulanlar Mahzeni', kind: 'mezar', w: 64, h: 64, sev: 4, density: 1, tur: [['iskelet', 5], ['gulyabani', 3], ['hayalet', 2]] },
  { ad: 'Kemik Çukuru', kind: 'magara', w: 66, h: 66, sev: 7, density: 1, waypoint: true, tur: [['kizilIskelet', 4], ['gulyabani', 4], ['hayalet', 3]] },
  { ad: 'Ağıt Koridorları', kind: 'mezar', w: 72, h: 72, sev: 10, density: 1.1, tur: [['kizilIskelet', 4], ['lesYiyen', 3], ['karaHayalet', 1.5], ['hayalet', 2.5]] },
  { ad: 'Kül Tahtı', kind: 'mezar', w: 60, h: 60, sev: 13, density: 0.9, arena: 9, tur: [['kizilIskelet', 4], ['lesYiyen', 4], ['karaHayalet', 3]] },
];
export const DIFFICULTY = [
  { ad: 'Normal', sev: 0, can: 1, hasar: 1, direnc: 0, sans: 1 },
  { ad: 'Kâbus', sev: 14, can: 1.7, hasar: 1.5, direnc: -25, sans: 1.5 },
  { ad: 'Cehennem', sev: 28, can: 2.6, hasar: 2.1, direnc: -60, sans: 2.2 },
];
