// Kahramanlık izleri: üç basamaklı başarımlar. say(S, y) değeri kayıttan okur, y yardımcı sayaçlar
const dolu = o => Object.keys(o || {}).length;
export const BASAMAK = [
  { n: 'Bronz', c: '#c9804a', para: 60 },
  { n: 'Gümüş', c: '#aab8c8', para: 200, es: ['altin_yag', 1] },
  { n: 'Altın', c: '#f5b52f', para: 600, es: ['gok_yag', 1] },
];
/** [kimlik, ad, açıklama ({n} hedef), simge, [bronz, gümüş, altın], değer] */
export const IZ = [
  // dostluk
  ['dost', 'Gönül Eri', '{n} ayrı ottomonla bağ kur.', 'can', [8, 40, 110], S => dolu(S.got)],
  ['tanis', 'Meraklı Gözler', '{n} ayrı ottomonu gör.', 'goz', [25, 90, 220], S => dolu(S.seen)],
  ['usta', 'Omuz Omuza', 'Bir ottomonu {n}. seviyeye çıkar.', 'guc', [15, 40, 65], (S, y) => y.enLv()],
  ['parlak', 'Bir Başka Işık', '{n} parlak ottomonla bağ kur.', 'yildiz', [1, 3, 8], (S, y) => y.parlak()],
  ['ruh', 'Dokuz Ruhun Dili', '{n} ayrı ruhtan üçer ottomon tanı.', 'isik', [3, 6, 9], (S, y) => y.ruh()],
  ['bahce', 'Şenlikli Bahçe', 'Bahçende {n} ottomon olsun.', 'pati', [4, 25, 70], S => S.box.length],
  // savaş
  ['sav', 'Meydan Yolcusu', '{n} savaş yap.', 'duel', [15, 100, 350], S => S.n.sav || 0],
  ['rakip', 'Dişli Rakip', '{n} ustayı ya da yolcuyu yen.', 'duel', [5, 20, 50], (S, y) => y.bayrak('t_')],
  ['sis', 'Sis Süpüren', '{n} sisli ottomonu ışığa kavuştur.', 'sis', [3, 20, 60], S => S.n.sisli || 0],
  ['reis', 'Devlerin Dostu', '{n} reis ottomonu yatıştır.', 'kalkan', [1, 5, 14], S => S.n.reis || 0],
  ['ikili', 'Yan Yana', 'Arkadaşınla {n} ikili savaş kazan.', 'dost', [1, 10, 30], S => S.n.ikili || 0],
  // yol
  ['fener', 'Işık Taşıyan', '{n} büyük feneri yak.', 'fener', [2, 6, 10], (S, y) => y.fener()],
  ['gezgin', 'Tozlu Çarıklar', '{n} ayrı bölgeye ayak bas.', 'pusula', [6, 16, 28], (S, y) => y.bolge(0)],
  ['kapi', 'Kapı Çalan', '{n} ayrı evin ya da kovuğun içine gir.', 'kapi', [3, 9, 16], (S, y) => y.bolge(1)],
  ['boncuk', 'Nazar Avcısı', '{n} nazar boncuğu bul.', 'goz', [10, 40, 90], S => dolu(S.beads)],
  ['sandik', 'Kapak Kaldıran', '{n} hüner hazinesi aç.', 'paket', [5, 25, 70], (S, y) => y.bayrak('h_')],
  ['gun', 'Doğan Günler', 'Yolculuğunda {n}. güne ulaş.', 'safak', [4, 20, 60], S => S.gun || 1],
  ['gorev', 'Söz Tutan', '{n} yan görevi tamamla.', 'gorev', [3, 12, 30], (S, y) => y.gorev()],
  ['kultur', 'Yöre Bilgini', '{n} yöre kültürü öğren.', 'halay', [4, 12, 20], (S, y) => y.kultur()],
  ['kitap', 'Defter Kurdu', 'Fener defterinin {n} sayfasını bul.', 'kitap', [2, 6, 10], (S, y) => y.bayrak('ktp_')],
  ['akce', 'Dolu Kese', 'Kesende {n} akçe birikmiş olsun.', 'akce', [2000, 12000, 50000], S => S.money],
  // su
  ['balik', 'Sabırlı Olta', '{n} balık ottomon tut.', 'olta', [5, 30, 120], S => S.n.balik || 0],
  ['baliktur', 'Sular Defteri', '{n} ayrı balık ottomon tut.', 'balik', [5, 15, 40], S => dolu(S.balik)],
  ['iri', 'Kolum Kadar!', '{n} santimlik bir balık ottomon tut.', 'balik', [40, 100, 200], S => S.n.enBalik || 0],
  ['kurek', 'Kürek Yarası', 'Kayıkla {n} metre yol al.', 'kurek', [300, 4000, 20000], S => Math.floor(S.n.kurek || 0)],
  ['yuzer', 'Dalganın Getirdiği', 'Sudan {n} parça topla.', 'kayik', [4, 25, 90], S => S.n.yuzer || 0],
  ['tur', 'Şamandıra Kurdu', '{n} kayık turunu bitir.', 'halka', [1, 5, 15], S => S.n.tur || 0],
  // binek
  ['binek', 'Rüzgârla Yarışan', 'Binekle {n} metre yol al.', 'binek', [800, 8000, 42000], S => Math.floor(S.n.binek || 0)],
  ['atla', 'Hoppala!', 'Binekle {n} kez atla.', 'binek', [5, 50, 200], S => S.n.atla || 0],
  ['kilim', 'Eyer Koleksiyonu', '{n} ayrı eyer kilimi edin.', 'eyer', [2, 4, 6], S => (S.binek?.renkler || (S.fl?.eyer ? [0] : [])).length],
  // hüner
  ['huner', 'Kapalı Yolları Açan', '{n} hüner engelini aş.', 'huner', [3, 30, 95], S => S.n.hunerAc || 0],
  ['hunertam', 'Köşe Bucak', '{n} bölgede bütün hüner yerlerini bitir.', 'huner', [1, 8, 20], S => S.n.hunerTam || 0],
  ['hunerel', 'Her Ruhun İşi', '{n} ayrı ruhun hünerini kullan.', 'el', [3, 6, 9], S => dolu(S.n.hunerEl)],
  ['golge', 'Gölge Yolcusu', 'Gölge kapılarından {n} kez geç.', 'golge', [2, 15, 50], S => S.n.golge || 0],
  ['hortum', 'Göğe Selam', 'Hortumla {n} kez uç.', 'yel', [2, 12, 40], S => S.n.hortum || 0],
  // toplama ve ocak
  ['topla', 'Dolu Dağarcık', '{n} ot, meyve ya da taş topla.', 'ot', [15, 150, 600], S => S.n.topla || 0],
  ['ottur', 'Otacı Çırağı', '{n} ayrı malzeme topla.', 'meyve', [6, 14, 24], S => dolu(S.n.ot)],
  ['pisir', 'Tüten Kazan', '{n} kez yemek pişir.', 'tencere', [3, 25, 90], S => S.n.pisir || 0],
  ['uc', 'Usta Eli', '{n} üç yıldızlı yemek pişir.', 'kepce', [1, 12, 50], S => S.n.pis3 || 0],
  ['tarif', 'Yazılı Lezzetler', '{n} tarif öğren.', 'kitap', [4, 15, 30], S => dolu(S.tarif)],
  ['kesif', 'Bir Tutam Cesaret', 'Deneyerek {n} tarif bul.', 'kepce', [1, 3, 6], S => S.n.kesif || 0],
  ['sofra', 'Bereketli Sofra', '{n} kez sofra kur.', 'sofra', [2, 20, 70], S => S.n.sofra || 0],
  ['sayfa', 'Uçan Sayfalar', '{n} tarif sayfası yakala.', 'kitap', [1, 7, 15], S => S.n.sayfa || 0],
  // ilan
  ['ilan', 'İşin Ehli', '{n} ilan tamamla.', 'ilan', [3, 25, 90], S => S.ilan?.n || 0],
  ['un', 'Adı Duyulan', '{n} ün kazan.', 'yildiz', [7, 56, 120], S => S.un || 0],
  ['ilantur', 'Her İşe Koşan', '{n} ayrı türde ilan tamamla.', 'nisan', [4, 9, 14], S => dolu(S.ilan?.t)],
  ['ulak', 'Dört Nala', '{n} ulak koşusu ya da teslimat bitir.', 'saat', [2, 12, 40], S => (S.ilan?.t?.ulak || 0) + (S.ilan?.t?.teslim || 0)],
  ['nobet', 'Gece Nöbeti', '{n} devriye ya da sis ilanı bitir.', 'aksam', [2, 10, 30], S => (S.ilan?.t?.devriye || 0) + (S.ilan?.t?.sis || 0)],
  ['kayip', 'İz Süren', '{n} kayıp ottomonu evine kavuştur.', 'ayakizi', [1, 5, 15], S => S.ilan?.t?.kayip || 0],
];
