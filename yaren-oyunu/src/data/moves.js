// Hareketler. an: görsel tür. st: [durum, olasılık]. self/foe: kademe değişimi (guc, sav, hiz)
// drain: verdiği hasarın ne kadarı can olur · prio: önce vurur · fir: rakipte durum etkisi varsa çarpan · kir: kalkanı deler
// temiz: rakibin güçlenmelerini siler
const M = {};
const mv = (id, n, el, pow, cost, an, d, o = {}) => {
  M[id] = { id, n, el, pow, cost, an, d, ...o };
};
// Köz
mv('koz_pati', 'Köz Pati', 'koz', 40, 0, 'vur', 'Kızgın patiyle bir dokunuş.');
mv('kivilcim', 'Kıvılcım', 'koz', 58, 1, 'at', 'Sıçrayan kıvılcımlar bazen yakar.', { st: ['yanik', 0.25] });
mv('alev', 'Alev Soluğu', 'koz', 88, 2, 'isin', 'Kızıl bir soluk; yakabilir.', { st: ['yanik', 0.3] });
mv('yanardag', 'Yanardağ', 'koz', 126, 4, 'yer', 'Yerin altından köz fışkırır.', { st: ['yanik', 0.4] });
mv('kor_yurek', 'Kor Yürek', 'koz', 0, 1, 'guc', 'Yüreğini harlar: Güç iki kademe artar.', { self: { guc: 2 } });
mv('dem', 'Dem Buharı', 'koz', 0, 2, 'sifa', "Mis gibi çay buharı: canın %40'ı dolar.", { heal: 0.4 });
// Su
mv('damla', 'Damla Vuruşu', 'su', 40, 0, 'vur', 'Şıp diye hızlı bir darbe.');
mv('kopuk', 'Köpük Topu', 'su', 58, 1, 'at', 'Kaygan köpükler rakibi yavaşlatır.', { foe: { hiz: -1 } });
mv('girdap', 'Girdap', 'su', 86, 2, 'halka', 'Dönen sular rakibi içine alır.');
mv('tufan', 'Tufan', 'su', 124, 4, 'dalga', 'Dev bir dalga her şeyi örter.');
mv('kaynak', 'Şifalı Kaynak', 'su', 0, 2, 'sifa', "Teras sularının şifası: canın %40'ı dolar.", { heal: 0.4 });
// Yaprak
mv('yaprak_tokat', 'Yaprak Tokadı', 'yaprak', 40, 0, 'vur', 'Taptaze bir şamar.');
mv('findik_yagmuru', 'Fındık Yağmuru', 'yaprak', 60, 1, 'at', 'Pıtır pıtır fındıklar yağar.', { crit: 0.1 });
mv('sarmasik', 'Sarmaşık', 'yaprak', 34, 1, 'yer', 'Sarmaşıklar rakibin canını emer.', { st: ['sarmasik', 1] });
mv('cicek_firtinasi', 'Çiçek Fırtınası', 'yaprak', 88, 2, 'halka', 'Dönen taç yaprakları keser geçer.');
mv('orman_ofkesi', 'Ormanın Öfkesi', 'yaprak', 124, 4, 'yer', 'Kökler toprağı yarıp fırlar.');
mv('polen', 'Uyku Poleni', 'yaprak', 0, 2, 'toz', 'Tatlı bir uyku çöker.', { st: ['uyku', 0.85] });
mv('bahar', 'Bahar Tazeliği', 'yaprak', 0, 2, 'sifa', "Canın %35'i dolar, durum etkisi geçer.", { heal: 0.35, cure: 1 });
// Taş
mv('tas_kafa', 'Taş Kafa', 'tas', 42, 0, 'vur', 'Düşünmeden kafa atar.');
mv('kaya_firlat', 'Kaya Fırlat', 'tas', 62, 1, 'at', 'İri bir kaya savurur.');
mv('sarsinti', 'Yer Sarsıntısı', 'tas', 90, 2, 'yer', 'Yer yerinden oynar.', { foe: { hiz: -1 } });
mv('peri_bacasi', 'Peri Bacası', 'tas', 128, 4, 'yer', 'Dev bir taş sütun yükselir.');
mv('tas_kabuk', 'Taş Kabuk', 'tas', 0, 1, 'kalkan', "Canın %30'u kadar kalkan.", { shield: 0.3 });
mv('kis_uykusu', 'Kilim Örtüsü', 'tas', 0, 2, 'sifa', 'Sıcacık örtü: %30 can ve Savunma artışı.', { heal: 0.3, self: { sav: 1 } });
// Yel
mv('kanat', 'Kanat Çırpışı', 'yel', 40, 0, 'vur', 'Keskin bir kanat darbesi.');
mv('hortum', 'Küçük Hortum', 'yel', 60, 1, 'halka', 'Ufak ama inatçı bir hortum.');
mv('yel_bicagi', 'Yel Bıçağı', 'yel', 80, 2, 'kes', 'Can alıcı vuruş ihtimali yüksek.', { crit: 0.3 });
mv('lodos', 'Lodos', 'yel', 122, 4, 'dalga', 'Kudurmuş lodos ortalığı süpürür.');
mv('yel_dansi', 'Yel Dansı', 'yel', 0, 1, 'guc', 'Güç ve Hız birer kademe artar.', { self: { guc: 1, hiz: 1 } });
// Şimşek
mv('citirti', 'Çıtırtı', 'simsek', 40, 0, 'vur', 'Tüyleri diken diken eden dokunuş.');
mv('simsek_oku', 'Şimşek Oku', 'simsek', 60, 1, 'at', 'Bazen rakibi uyuşturur.', { st: ['uyusuk', 0.25] });
mv('cakim', 'Çakım', 'simsek', 80, 2, 'kes', 'Göz açıp kapayana dek: hep önce vurur.', { prio: 1 });
mv('gok_gurultusu', 'Gök Gürültüsü', 'simsek', 124, 4, 'gok', 'Gökten yıldırım iner.', { st: ['uyusuk', 0.45] });
mv('sarj', 'Şarj', 'simsek', 0, 0, 'guc', 'Işık +2 dolar, Hız artar.', { en: 2, self: { hiz: 1 } });
// Buz
mv('kiragi', 'Kırağı Dokunuşu', 'buz', 40, 0, 'vur', 'Ayaz gibi bir dokunuş.');
mv('buz_sacagi', 'Buz Saçağı', 'buz', 60, 1, 'at', 'Sivri buzlar bazen dondurur.', { st: ['donuk', 0.25] });
mv('tipi', 'Tipi', 'buz', 86, 2, 'halka', 'Göz gözü görmez.', { st: ['donuk', 0.3] });
mv('cig', 'Çığ', 'buz', 126, 4, 'dalga', 'Dağın yamacı kopar gelir.');
mv('kar_ortusu', 'Kar Örtüsü', 'buz', 0, 1, 'kalkan', "Canın %25'i kadar kalkan, Savunma artar.", { shield: 0.25, self: { sav: 1 } });
// Gölge
mv('golge_pence', 'Gölge Pençesi', 'golge', 42, 0, 'vur', 'Karanlıktan uzanan pençe.');
mv('sis_oku', 'Sis Oku', 'golge', 60, 1, 'at', 'Bazen rakibi ürkütür.', { st: ['urkek', 0.3] });
mv('kabus', 'Kâbus', 'golge', 88, 2, 'isin', 'Kötü bir rüya gibi çöker.', { st: ['urkek', 0.4] });
mv('tutulma', 'Ay Tutulması', 'golge', 126, 4, 'gok', 'Ay bir an için kararır.');
mv('sinsi_bakis', 'Sinsi Bakış', 'golge', 0, 1, 'lanet', 'Rakibin Gücü ve Savunması düşer.', { foe: { guc: -1, sav: -1 } });
mv('can_emme', 'Can Emme', 'golge', 64, 2, 'isin', 'Verdiği hasarın yarısı can olur.', { drain: 0.5 });
// Işık
mv('pirilti', 'Pırıltı', 'isik', 40, 0, 'vur', 'Göz kamaştıran bir dokunuş.');
mv('isik_huzmesi', 'Işık Hüzmesi', 'isik', 62, 1, 'isin', 'İnce ve parlak bir hüzme.');
mv('safak', 'Şafak', 'isik', 90, 2, 'isin', 'Günün ilk ışığı.', { foe: { guc: -1 } });
mv('gunes_halkasi', 'Güneş Halkası', 'isik', 124, 4, 'gok', 'Gökten altın bir halka iner.');
mv('sifa_isigi', 'Şifa Işığı', 'isik', 0, 2, 'sifa', "Canın %45'i dolar.", { heal: 0.45 });
mv('nazar_degmesi', 'Nazar Değmesi', 'isik', 0, 1, 'lanet', 'Rakip ürker ve savunması düşer.', { st: ['urkek', 1], foe: { sav: -1 } });
// Yeni hareketler
mv('ocak_carpmasi', 'Ocak Çarpması', 'koz', 76, 2, 'vur', 'Korlaşmış bir omuz; vurdukça güçlenir.', { self: { guc: 1 } });
mv('kul_bulutu', 'Kül Bulutu', 'koz', 0, 1, 'toz', 'Sıcak kül çöker: rakip kesin yanar.', { st: ['yanik', 1] });
mv('dalga_kirbaci', 'Dalga Kırbacı', 'su', 72, 2, 'kes', 'Su kırbacı hep önce şaklar.', { prio: 1 });
mv('sis_perdesi', 'Sis Perdesi', 'su', 0, 1, 'lanet', 'Rakibin Gücü ve Hızı düşer.', { foe: { guc: -1, hiz: -1 } });
mv('diken_yagmuru', 'Diken Yağmuru', 'yaprak', 74, 2, 'at', 'İnce dikenler can alıcı yere denk gelir.', { crit: 0.25 });
mv('kok_kalkani', 'Kök Kalkanı', 'yaprak', 0, 1, 'kalkan', "Canın %22'si kadar kalkan, Işık +1.", { shield: 0.22, en: 1 });
mv('cakil_seli', 'Çakıl Seli', 'tas', 74, 2, 'at', 'Binlerce çakıl Savunmayı aşındırır.', { foe: { sav: -1 } });
mv('toz_duman', 'Toz Duman', 'tas', 0, 1, 'toz', 'Göz gözü görmez: rakibin Hızı iki kademe düşer.', { foe: { hiz: -2 } });
mv('tuy_firtinasi', 'Tüy Fırtınası', 'yel', 72, 2, 'halka', 'Dönen tüyler rakibi yavaşlatır.', { foe: { hiz: -1 } });
mv('meltem', 'Meltem', 'yel', 0, 2, 'sifa', 'Serin bir esinti: %35 can ve Hız artışı.', { heal: 0.35, self: { hiz: 1 } });
mv('akim_dalgasi', 'Akım Dalgası', 'simsek', 86, 2, 'isin', 'Bazen rakibi uyuşturur.', { st: ['uyusuk', 0.3] });
mv('simsek_zirhi', 'Şimşek Zırhı', 'simsek', 0, 1, 'kalkan', "Canın %22'si kadar kalkan, Güç artar.", { shield: 0.22, self: { guc: 1 } });
mv('ayaz_nefesi', 'Ayaz Nefesi', 'buz', 74, 2, 'isin', 'Dondurucu soluk Savunmayı düşürür.', { foe: { sav: -1 } });
mv('buz_uykusu', 'Buz Uykusu', 'buz', 0, 2, 'toz', 'Rakip donakalır.', { st: ['donuk', 1] });
mv('pusu', 'Pusu', 'golge', 76, 2, 'kes', 'Gölgeden fırlar: hep önce vurur.', { prio: 1 });
mv('ninni', 'Ninni', 'golge', 0, 2, 'toz', 'Usulca söylenen bir ninni uyutur.', { st: ['uyku', 0.8] });
mv('renk_cumbusu', 'Renk Cümbüşü', 'isik', 76, 2, 'halka', 'Göz alan renkler bazen ürkütür.', { st: ['urkek', 0.35] });
mv('dilek', 'Dilek', 'isik', 0, 1, 'guc', 'Güç ve Savunma birer kademe artar.', { self: { guc: 1, sav: 1 } });
// Usta hareketleri: seviye 50 ve sonrası (USTA tablosu türün elementine göre dağıtır)
mv('kor_firtinasi', 'Kor Fırtınası', 'koz', 104, 3, 'halka', 'Dönen korlar çoğu zaman yakar.', { st: ['yanik', 0.5] });
mv('kullerin_atesi', 'Küllerin Ateşi', 'koz', 138, 5, 'gok', 'Gökten inen köz; hasarın dörtte biri can olur.', { drain: 0.25 });
mv('dip_dalgasi', 'Dip Dalgası', 'su', 100, 3, 'dalga', 'Derinden gelir, rakibi yavaşlatır.', { foe: { hiz: -1 } });
mv('yedi_dalga', 'Yedi Dalga', 'su', 140, 5, 'dalga', 'Yedincisi hepsinden büyük: rakibin güçlenmelerini yıkar.', { temiz: 1 });
mv('bin_yaprak', 'Bin Yaprak', 'yaprak', 96, 3, 'halka', 'Yapraklar döner; hasarın üçte biri can olur.', { drain: 0.33 });
mv('ulu_kok', 'Ulu Kök', 'yaprak', 134, 5, 'yer', 'Asırlık kökler rakibi sarar, canını emer.', { st: ['sarmasik', 1] });
mv('kaya_yagmuru', 'Kaya Yağmuru', 'tas', 102, 3, 'yagmur', 'Üst üste düşen kayalar kalkanı deler.', { kir: 1 });
mv('dag_yumrugu', 'Dağ Yumruğu', 'tas', 142, 5, 'yer', 'Dağ gibi vurur; Savunma bir kademe artar.', { self: { sav: 1 } });
mv('goc_kanadi', 'Göç Kanadı', 'yel', 92, 3, 'kes', 'Bütün sürü bir olur: hep önce, çoğu zaman can alıcı.', { prio: 1, crit: 0.2 });
mv('kasirga', 'Kasırga', 'yel', 136, 5, 'dalga', 'Ne varsa savurur, rakibin Savunması düşer.', { foe: { sav: -1 } });
mv('cifte_cakim', 'Çifte Çakım', 'simsek', 98, 3, 'yagmur', 'Durum etkisindeki rakibe yarı yarıya daha güçlü.', { fir: 1.5 });
mv('firtina_yuregi', 'Fırtına Yüreği', 'simsek', 138, 5, 'gok', 'Yıldırım yağar, çoğu zaman uyuşturur.', { st: ['uyusuk', 0.6] });
mv('ayna_buzu', 'Ayna Buzu', 'buz', 94, 3, 'isin', "Vururken buzdan ayna kurar: canın %18'i kalkan.", { shield: 0.18 });
mv('kara_kis', 'Kara Kış', 'buz', 136, 5, 'dalga', 'Kışın en uzun gecesi. Çoğu zaman dondurur.', { st: ['donuk', 0.55] });
mv('gece_yarisi', 'Gece Yarısı', 'golge', 98, 3, 'isin', 'Durum etkisindeki rakibe yarı yarıya daha güçlü.', { fir: 1.5 });
mv('karanlik_kuyu', 'Karanlık Kuyu', 'golge', 134, 5, 'gok', 'Işığı bile yutar; hasarın üçte biri can olur.', { drain: 0.33 });
mv('gokkusagi', 'Gökkuşağı', 'isik', 96, 3, 'halka', 'Yağmurdan sonra gelir: derdini alır, rakibin Gücünü düşürür.', { cure: 1, foe: { guc: -1 } });
mv('fener_yagmuru', 'Fener Yağmuru', 'isik', 134, 5, 'yagmur', "Gökten küçük fenerler yağar, canın %15'i dolar.", { heal: 0.15 });
export const MOVES = M;
/** element → [birinci usta hareketi, ikincisi] */
export const USTA = {
  koz: ['kor_firtinasi', 'kullerin_atesi'],
  su: ['dip_dalgasi', 'yedi_dalga'],
  yaprak: ['bin_yaprak', 'ulu_kok'],
  tas: ['kaya_yagmuru', 'dag_yumrugu'],
  yel: ['goc_kanadi', 'kasirga'],
  simsek: ['cifte_cakim', 'firtina_yuregi'],
  buz: ['ayna_buzu', 'kara_kis'],
  golge: ['gece_yarisi', 'karanlik_kuyu'],
  isik: ['gokkusagi', 'fener_yagmuru'],
};
// Yaren Nefesi: Uyum dolunca elemente göre
export const ULT = {
  koz: 'Bin Yıllık Köz',
  su: 'Yedi Denizin Türküsü',
  yaprak: 'Ulu Çınarın Gölgesi',
  tas: 'Dağların Yemini',
  yel: 'Göçmen Kanatlar',
  simsek: 'Kırkikindi Fırtınası',
  buz: 'Zemheri',
  golge: 'Gecenin Koynu',
  isik: 'Sönmeyen Fener',
};
