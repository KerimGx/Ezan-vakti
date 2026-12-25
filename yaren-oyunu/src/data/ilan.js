// İlan tahtaları: yerleri, rütbeler ve ilan metinleri
/** şehir → [x, z, yön] (tools/dev/mek.cjs pano) */
export const PANO = {
  koy: [-2.31, 9.01, 1.31],
  ova: [-34.54, 1.24, 0.79],
  teras: [1.06, 39.21, 1.31],
  liman: [3.07, -2.34, 4.71],
  orman: [-4.97, -42.68, 1.31],
  bozkir: [-2.55, -44.8, 0.79],
  vadi: [-32.2, 3.49, 0.52],
  magara: [1.6, 27.65, 5.5],
  doruk: [3.48, 35.2, 0],
  kale: [-2.72, 33.55, 1.05],
  ada: [-4.69, -12.15, 1.05],
  derin: [-29.3, -13.9, 0.1],
  yayla: [-18.08, -3.95, 0],
  kaf: [4.46, 33.24, 0.26],
};
/** şehre bağlı yol: bazı ilanlar yolda geçer */
export const YANYOL = {
  koy: ['yol_ova', 'yol_liman'],
  ova: ['yol_ova', 'yol_teras', 'yol_orman'],
  teras: ['yol_teras', 'yol_vadi'],
  liman: ['yol_liman'],
  orman: ['yol_orman'],
  bozkir: ['yol_bozkir'],
  vadi: ['yol_vadi', 'yol_bozkir', 'yol_magara'],
  magara: ['yol_magara', 'yol_doruk'],
  doruk: ['yol_doruk', 'yol_kale'],
  kale: ['yol_kale'],
  ada: [],
  derin: [],
  yayla: [],
  kaf: [],
};
/** teslimat için iki yol uzaklığındaki şehirler */
export const KOMSU = {
  koy: ['ova', 'liman'],
  ova: ['koy', 'teras', 'orman'],
  teras: ['ova', 'vadi'],
  liman: ['koy'],
  orman: ['ova'],
  bozkir: ['vadi'],
  vadi: ['teras', 'bozkir', 'magara'],
  magara: ['vadi', 'doruk'],
  doruk: ['magara', 'kale'],
  kale: ['doruk'],
  ada: ['liman'],
  derin: ['magara'],
  yayla: ['orman'],
  kaf: ['yayla'],
};
/** fener ışığının renkleri */
export const FENER_RENK = [
  { n: 'Bal Sarısı', c: '#ffc873' },
  { n: 'Turkuaz', c: '#7fe6e0' },
  { n: 'Gül Pembesi', c: '#ffa3c0' },
  { n: 'Zümrüt', c: '#9ff0a0' },
  { n: 'Ay Beyazı', c: '#d8e4ff' },
];
/** rütbeler: u gereken ün, o ödül */
export const RUTBE = [
  { n: 'Çırak', u: 0 },
  { n: 'Kandilci', u: 7, o: { kilim: 1, es: ['altin_yag', 3], renk: 1 }, d: 'Çini mavisi eyer kilimi, turkuaz fener ışığı, 3 Altın Yağ' },
  { n: 'Kalfa', u: 18, o: { tarif: 'revani', para: 400 }, d: 'Revani tarifi, 400 akçe' },
  { n: 'Ulak Başı', u: 34, o: { kilim: 3, es: ['gok_yag', 2], renk: 2 }, d: 'Gül kurusu eyer kilimi, gül pembesi fener ışığı, 2 Gök Yağı' },
  { n: 'Usta Fenerci', u: 56, o: { tarif: 'hosmerim', para: 900 }, d: 'Höşmerim tarifi, 900 akçe' },
  { n: 'Işık Muhafızı', u: 84, o: { kilim: 4, es: ['gok_yag', 3], renk: 3 }, d: 'Gece laciverti eyer kilimi, zümrüt fener ışığı, 3 Gök Yağı' },
  { n: 'Baş Fenerci', u: 120, o: { kilim: 5, es: ['gok_yag', 6], renk: 4, para: 2500 }, d: 'Sırma işlemeli eyer kilimi, ay beyazı fener ışığı, 6 Gök Yağı, 2500 akçe' },
];
/** ilanı asanlar */
export const ASAN = [
  'Fırıncı Nuri',
  'Dokumacı Zehra',
  'Çoban İsmet',
  'Bakırcı Vasfi',
  'Terzi Müberra',
  'Bekçi Dursun',
  'Kunduracı Salih',
  'Sütçü Hatun',
  'Kütüphaneci Vildan',
  'Değirmenci Bekir',
  'Aktar Safinaz',
  'Arabacı Yakup',
  'Öğretmen Nihal',
  'Çinici Rıfat',
  'Bahçıvan Kamer',
];
/** kayıp yarenlerin takma adları */
export const LAKAP = ['Pamuk', 'Boncuk', 'Zeytin', 'Fındık', 'Karabiber', 'Lokum', 'Minnoş', 'Çakıl', 'Tarçın', 'Bulut', 'Şeker', 'Paşa', 'Maviş', 'Susam'];
/** kaybolabilen uysal yarenler: tür → iz biçimi */
export const KAYIP = ['sipik', 'tiftik', 'civcan', 'pofuduk', 'kangalcik', 'sincir', 'leylim', 'tilkuyruk', 'cikcik', 'kemircik'];
export const DUELLOCU = [
  { n: 'Gezgin Sarp', m: 'ormanci' },
  { n: 'Güreşçi Koca Yusuf Ali', m: 'pehlivan' },
  { n: 'Denizci Melek', m: 'adali_k' },
  { n: 'Dağcı Poyraz', m: 'dagci' },
  { n: 'Usta Çırağı Nehir', m: 'yaylaci_k' },
  { n: 'Âşık Seyfi', m: 'asik' },
  { n: 'Kervancı Tuna', m: 'yoruk' },
  { n: 'Madenci Rıza', m: 'madenci' },
];
/** dağılan eşyalar: [çoğul ad, geometri, tekil] */
export const DAGILAN = [
  ['yün yumakları', 'yumak', 'Yün yumağı'],
  ['mektuplar', 'zarf', 'Mektup'],
  ['nar boncukları', 'boncukG', 'Boncuk'],
  ['kâğıt fenerler', 'kagitF', 'Kâğıt fener'],
];
/** metinler: {a} ilanı asan, {n} sayı, {x} aranan, {y} yer, {k} kişi */
export const METIN = {
  teslim: [
    ['Emanet Paket', 'Bu paket {k} adına. Gecikirse tadı kaçar, içinde sıcak börek var. Koşan bulunur mu?'],
    ['Acele Haber', '{k} bu mektubu bekliyor. Mürekkebi kurumadan varsın istedim.'],
    ['Kırılacak Eşya', 'İçinde el yapımı bir fincan var, {k} için. Hem hızlı hem dikkatli bir el arıyorum.'],
  ],
  yaban: [
    ['Bahçeye Dadananlar', '{x} sürüsü bostanıma dadandı. {n} tanesini yatıştırıver, canlarını yakma, usulca.'],
    ['Huysuz Komşular', '{y} tarafında {n} huysuz {x} yolu kesiyor. Biraz oynaşsalar sakinleşecekler.'],
    ['Uyku Uyutmayanlar', 'Üç gecedir {x} gürültüsünden uyuyamadık. {n} tanesiyle güreş tut, yorulsunlar.'],
  ],
  balik: [
    ['Göl Defteri', 'Buranın sularını deftere yazıyorum. Bir {x} tutup göster, sonra istersen sal gitsin.'],
    ['Torunuma Sözüm Var', 'Torunuma {x} göstereceğim dedim, dizim tutmuyor. Oltana güvenen var mı?'],
  ],
  yemek: [
    ['Misafir Var!', 'Kalabalık geldiler, tencerem küçük. Bir tabak {x} yetişse yüzüm ak çıkar.'],
    ['Canım Çekti', 'Çocukluğumda ninem {x} yapardı. Bir tabak pişirene duam da akçem de hazır.'],
    ['İmece Sofrası', 'Yarın imece var, herkes bir şey getiriyor. {x} eksik kaldı.'],
  ],
  ot: [
    ['Dağarcık Boşaldı', 'Merhem kaynatacağım, {n} {x} lazım. Toplayan elini öpeyim.'],
    ['Kış Hazırlığı', 'Raflar boş, kış kapıda. {n} {x} getirene kesem açık.'],
    ['Boya Kazanı', 'Kilim ipliği boyuyorum. {n} {x} olsa rengi tutacak.'],
  ],
  kayip: [
    ['Kayıp: {x}', '{x} sabahtan beri yok! {y} tarafında minik ayak izleri görmüşler. Çok korkaktır, usulca yaklaşın.'],
    ['{x} Nerede?', 'Kapı aralık kalmış, {x} kaçmış. {y} çevresinde izini süren olursa ömrüm onun olsun.'],
  ],
  goster: [
    ['Ressam Aranıyor Değil', 'Ben ressamım, model arıyorum! {x} bir ottomon getir, iki dakika kıpırdamasın yeter.'],
    ['Okulda Tanışma Günü', 'Çocuklar {x} bir ottomon görmek istiyor. Uslu duranından olsun.'],
    ['Bir Bahse Girdik', 'Komşum {x} ottomon kalmadı diyor. Getir göster de sussun.'],
  ],
  devriye: [
    ['Gece Devriyesi', '{y} sokak kandilleri sönmüş. Gece çökünce {n} kandili yakacak gözü pek biri lazım.'],
    ['Karanlıkta Kalmayalım', 'Akşamdan sonra göz gözü görmüyor. {n} kandil yakılsın, gerisi bizden.'],
  ],
  duello: [
    ['Dostça Bir Düello', 'Ottomonlarım paslandı, karşılarına dişli biri lazım. Yenilen çay ısmarlar. İmza: {k}'],
    ['Meydan Okuyorum!', 'Bu şehirde beni yenecek usta varsa çıksın karşıma! İmza: {k}'],
  ],
  sis: [
    ['Sis Kırıntıları', '{y} tarafında {n} sis yumağı kalmış, içinde bir ottomon ağlıyor. Fenerini al da gel.'],
    ['Kapımdaki Bulut', 'Kapının önüne gri bir bulut çöktü, kedi dışarı çıkamıyor. {n} tane saydım.'],
  ],
  ulak: [
    ['Dört Nala Ulak', 'Eski ulak yolunu ışık halkalarıyla işaretledim. Bineğine güvenen gelsin, süre tutuyorum.'],
    ['Nal Sesi Duymayalı', 'Bu yollar dört nala koşan birini özledi. Halkaları vaktinde geçene ulak kesesi var.'],
  ],
  kayik: [
    ['Suya Düşen Yük', 'Kayığım yan yattı, yüküm suya saçıldı. Yüzen {n} parçayı toplayan yarısını alsın.'],
    ['Şişedeki Not', 'Denize bir sır yazdım, dalga aldı götürdü. Yüzen {n} şeyi topla, belki içindedir.'],
  ],
  huner: [
    ['Kapanmış Yol', '{y} tarafında yıllardır açılmayan yerler var. Ottomonunun hüneriyle birini açıver.'],
    ['Eskilerden Kalma', 'Dedem {y} çevresinde saklı bir şey olduğunu söylerdi. Hünerli bir ottomon bulur.'],
  ],
  dagilan: [
    ['Rüzgâr Dağıttı', 'Sepetim devrildi, {x} dört bir yana saçıldı. {n} tanesini bulsan yeter.'],
    ['Eyvah, Bohçam!', 'Bohçamın ağzı açık kalmış. {y} çevresinde {n} parça düşürdüm, hepsi {x}.'],
  ],
};
