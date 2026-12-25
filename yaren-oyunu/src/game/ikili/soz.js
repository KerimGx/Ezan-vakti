// Hazır sözler: yazışma yoktur, iki oyuncu yalnızca bu listeden söyler. Sıra değişmez (ağda numarası gider); yenisi sona eklenir.
import { duzey } from './dostluk.js';
export const SOZ = [
  'Selam!',
  'Gel benimle!',
  'Buraya bak!',
  'Bekle beni!',
  'Hadi savaşalım!',
  'Harikasın!',
  'Teşekkürler!',
  'Az sonra dönerim.',
  // 8: Komşu düzeyi
  'Ben hazırım!',
  'Ne güzel oldu!',
  'Yavaş yavaş...',
  'Kolay gelsin!',
  // 12: İkiz Sınavlar
  'Şimdi!',
  'Bekle!',
  'Buldum!',
  'Yanlış oldu.',
  'Bir daha dene.',
  'Işığı bana çevir.',
  'Üstüne bas, bekle.',
  'Kapı açıldı!',
  // 20: olta, define, kamp
  'Çek, çek!',
  'Burayı kazalım.',
  'Çay koyayım mı?',
  'Fotoğraf çekelim!',
  // 24: motif tarifi (data/sinav.js, MOTIF sırası)
  'Koç boynuzuna benziyor.',
  'İnsana benziyor.',
  'Göze benziyor.',
  'Dalgaya benziyor.',
  'Ağaca benziyor.',
  'Yıldıza benziyor.',
  'Kuşa benziyor.',
  'Tarağa benziyor.',
  'Kum saatine benziyor.',
  // 33: yol gösterme
  'Sağa!',
  'Sola!',
  'İleri!',
  'Dur!',
  'Sıra sende!',
];
/** panelde ve etkinlikte görünenler: [[no, yazı]]; ek: etkinliğe özel numaralar */
export const sozler = ek => (ek || (duzey().i >= 1 ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] : [0, 1, 2, 3, 4, 5, 6, 7])).map(i => [i, SOZ[i]]);
