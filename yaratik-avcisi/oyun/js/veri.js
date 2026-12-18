"use strict";
// =====================================================================
//  YARATIK DİYARI — veri: tipler, hamleler, yaratıklar, eşyalar
// =====================================================================
const TIP = {
  normal: { ad: 'Normal', renk: '#9a9a78' }, ates: { ad: 'Ateş', renk: '#ee7a30' },
  su: { ad: 'Su', renk: '#4f86e8' }, bitki: { ad: 'Bitki', renk: '#5fb043' },
  ruzgar: { ad: 'Rüzgâr', renk: '#43aac4' }, tas: { ad: 'Taş', renk: '#a88f3a' },
  elektrik: { ad: 'Elektrik', renk: '#e8c020' }, buz: { ad: 'Buz', renk: '#7cc8e0' },
  ruh: { ad: 'Ruh', renk: '#7a5aa8' }, ejder: { ad: 'Ejder', renk: '#5a4ad8' }
};
// saldıran -> savunan çarpanı
const ETKI = {
  normal: { tas: .5, ruh: 0 },
  ates: { bitki: 2, buz: 2, su: .5, tas: .5, ates: .5, ejder: .5 },
  su: { ates: 2, tas: 2, su: .5, bitki: .5, ejder: .5 },
  bitki: { su: 2, tas: 2, ates: .5, ruzgar: .5, bitki: .5, ejder: .5 },
  ruzgar: { bitki: 2, tas: .5, elektrik: .5 },
  tas: { ates: 2, ruzgar: 2, buz: 2, bitki: .5 },
  elektrik: { su: 2, ruzgar: 2, bitki: .5, elektrik: .5, ejder: .5, tas: 0 },
  buz: { bitki: 2, ruzgar: 2, ejder: 2, ates: .5, su: .5, buz: .5 },
  ruh: { ruh: 2, normal: 0 },
  ejder: { ejder: 2 }
};
const STAT_AD = { atk: 'saldırısı', def: 'savunması', spd: 'hızı' };
const DURUM = {
  yanik: { ad: 'Yanık', kisa: 'YAN', renk: '#e8603a', bagisik: 'ates' },
  felc: { ad: 'Felç', kisa: 'FEL', renk: '#d8b020', bagisik: 'elektrik' },
  donma: { ad: 'Donma', kisa: 'DON', renk: '#58b8d8', bagisik: 'buz' },
  uyku: { ad: 'Uyku', kisa: 'UYU', renk: '#8a8aa0' },
  zehir: { ad: 'Zehir', kisa: 'ZEH', renk: '#a04ac0' }
};

// guc: hasar gücü, is: isabet (%), fx: efekt, d: [durum, şans], st: [hedef, stat, değişim, şans]
const HAMLE = {
  carpma: { ad: 'Çarpma', tip: 'normal', guc: 40, fx: 'vurus' },
  tirmalama: { ad: 'Tırmalama', tip: 'normal', guc: 40, fx: 'pence' },
  hizli: { ad: 'Hızlı Atak', tip: 'normal', guc: 40, once: 1, fx: 'hiz' },
  isirik: { ad: 'Isırık', tip: 'normal', guc: 60, fx: 'isirik' },
  govde: { ad: 'Gövde Darbesi', tip: 'normal', guc: 85, fx: 'vurus2' },
  superdarbe: { ad: 'Süper Darbe', tip: 'normal', guc: 110, is: 85, fx: 'patlama' },
  hirlama: { ad: 'Hırlama', tip: 'normal', st: ['d', 'atk', -1], fx: 'sesdalga' },
  kukreme: { ad: 'Kükreme', tip: 'normal', st: ['o', 'atk', 1], fx: 'guc' },
  sertles: { ad: 'Sertleşme', tip: 'normal', st: ['o', 'def', 1], fx: 'kalkan' },
  kum: { ad: 'Toz Bulutu', tip: 'normal', st: ['d', 'spd', -1], fx: 'toz' },
  ninni: { ad: 'Ninni', tip: 'normal', d: ['uyku', 1], is: 60, fx: 'nota' },
  kivilcim: { ad: 'Kıvılcım', tip: 'ates', guc: 40, d: ['yanik', .1], fx: 'kivilcim' },
  alevdisi: { ad: 'Alev Dişi', tip: 'ates', guc: 65, d: ['yanik', .1], fx: 'alevdisi' },
  alevtopu: { ad: 'Alev Topu', tip: 'ates', guc: 80, fx: 'alevtopu' },
  alevdalga: { ad: 'Alev Dalgası', tip: 'ates', guc: 95, d: ['yanik', .1], fx: 'alevdalga' },
  cehennem: { ad: 'Cehennem', tip: 'ates', guc: 120, is: 85, d: ['yanik', .3], fx: 'cehennem' },
  kabarcik: { ad: 'Kabarcık', tip: 'su', guc: 40, st: ['d', 'spd', -1, .1], fx: 'kabarcik' },
  sutopu: { ad: 'Su Topu', tip: 'su', guc: 65, fx: 'sutopu' },
  hortum: { ad: 'Su Hortumu', tip: 'su', guc: 85, fx: 'hortum' },
  dalga: { ad: 'Dev Dalga', tip: 'su', guc: 95, fx: 'dalga' },
  tufan: { ad: 'Tufan', tip: 'su', guc: 120, is: 85, fx: 'tufan' },
  yaprak: { ad: 'Yaprak Atma', tip: 'bitki', guc: 40, fx: 'yaprak' },
  sarmasik: { ad: 'Sarmaşık Kırbacı', tip: 'bitki', guc: 65, fx: 'sarmasik' },
  zehirdiken: { ad: 'Zehirli Diken', tip: 'bitki', guc: 50, d: ['zehir', .3], fx: 'diken' },
  emme: { ad: 'Can Emici', tip: 'bitki', guc: 60, emme: 1, fx: 'emme' },
  uykusporu: { ad: 'Uyku Sporu', tip: 'bitki', d: ['uyku', 1], is: 75, fx: 'spor' },
  zehirtozu: { ad: 'Zehir Tozu', tip: 'bitki', d: ['zehir', 1], is: 75, fx: 'zehirtozu' },
  orman: { ad: 'Orman Öfkesi', tip: 'bitki', guc: 95, fx: 'orman' },
  gunes: { ad: 'Güneş Işını', tip: 'bitki', guc: 120, is: 90, fx: 'gunes' },
  esinti: { ad: 'Esinti', tip: 'ruzgar', guc: 40, fx: 'esinti' },
  kanat: { ad: 'Kanat Darbesi', tip: 'ruzgar', guc: 60, fx: 'kanat' },
  havakesici: { ad: 'Hava Kesici', tip: 'ruzgar', guc: 75, fx: 'havakesici' },
  kasirga: { ad: 'Kasırga', tip: 'ruzgar', guc: 100, is: 90, fx: 'kasirga' },
  dans: { ad: 'Rüzgâr Dansı', tip: 'ruzgar', st: ['o', 'spd', 2], fx: 'dans' },
  cakil: { ad: 'Çakıl Atma', tip: 'tas', guc: 45, fx: 'cakil' },
  kaya: { ad: 'Kaya Düşmesi', tip: 'tas', guc: 70, fx: 'kaya' },
  heyelan: { ad: 'Heyelan', tip: 'tas', guc: 95, is: 90, fx: 'heyelan' },
  deprem: { ad: 'Deprem', tip: 'tas', guc: 110, fx: 'deprem' },
  taszirh: { ad: 'Taş Zırh', tip: 'tas', st: ['o', 'def', 2], fx: 'kalkan' },
  sok: { ad: 'Elektrik Şoku', tip: 'elektrik', guc: 40, d: ['felc', .1], fx: 'sok' },
  voltopu: { ad: 'Volt Topu', tip: 'elektrik', guc: 65, d: ['felc', .1], fx: 'voltopu' },
  sokdalga: { ad: 'Şok Dalgası', tip: 'elektrik', d: ['felc', 1], is: 90, fx: 'sokdalga' },
  simsek: { ad: 'Şimşek', tip: 'elektrik', guc: 95, d: ['felc', .1], fx: 'simsek' },
  yildirim: { ad: 'Yıldırım', tip: 'elektrik', guc: 120, is: 75, d: ['felc', .3], fx: 'yildirim' },
  buzruzgar: { ad: 'Buz Rüzgârı', tip: 'buz', guc: 50, st: ['d', 'spd', -1, 1], fx: 'buzruzgar' },
  sarkit: { ad: 'Buz Sarkıtı', tip: 'buz', guc: 70, d: ['donma', .1], fx: 'sarkit' },
  buzisini: { ad: 'Buz Işını', tip: 'buz', guc: 95, d: ['donma', .1], fx: 'buzisini' },
  tipi: { ad: 'Tipi', tip: 'buz', guc: 115, is: 75, d: ['donma', .2], fx: 'tipi' },
  dokunus: { ad: 'Hayalet Dokunuşu', tip: 'ruh', guc: 40, d: ['felc', .3], fx: 'dokunus' },
  golgetopu: { ad: 'Gölge Topu', tip: 'ruh', guc: 80, fx: 'golgetopu' },
  kabus: { ad: 'Kâbus', tip: 'ruh', d: ['uyku', 1], is: 70, fx: 'kabus' },
  ruhfirtina: { ad: 'Ruh Fırtınası', tip: 'ruh', guc: 110, is: 90, fx: 'ruhfirtina' },
  ejdernefes: { ad: 'Ejder Nefesi', tip: 'ejder', guc: 60, d: ['felc', .3], fx: 'ejdernefes' },
  ejderpence: { ad: 'Ejder Pençesi', tip: 'ejder', guc: 80, fx: 'ejderpence' },
  ejderofke: { ad: 'Ejder Öfkesi', tip: 'ejder', guc: 120, is: 90, fx: 'ejderofke' },
  kristal: { ad: 'Kristal Işıltısı', tip: 'ejder', guc: 100, st: ['d', 'def', -1, .3], fx: 'kristal' }
};

const OGRENME = {
  ates: [[1, 'tirmalama'], [1, 'hirlama'], [5, 'kivilcim'], [9, 'kum'], [12, 'hizli'], [16, 'alevdisi'], [21, 'isirik'], [26, 'alevtopu'], [32, 'kukreme'], [37, 'alevdalga'], [45, 'cehennem']],
  su: [[1, 'carpma'], [1, 'sertles'], [5, 'kabarcik'], [9, 'hizli'], [13, 'isirik'], [17, 'sutopu'], [23, 'hortum'], [30, 'buzruzgar'], [37, 'dalga'], [45, 'tufan']],
  bitki: [[1, 'carpma'], [1, 'hirlama'], [5, 'yaprak'], [9, 'zehirtozu'], [13, 'sarmasik'], [17, 'emme'], [22, 'uykusporu'], [28, 'sertles'], [34, 'orman'], [44, 'gunes']],
  kus: [[1, 'carpma'], [1, 'kum'], [4, 'esinti'], [8, 'hizli'], [13, 'kanat'], [20, 'dans'], [26, 'havakesici'], [33, 'govde'], [40, 'kasirga']],
  kaya: [[1, 'carpma'], [1, 'sertles'], [5, 'cakil'], [10, 'isirik'], [15, 'kaya'], [22, 'taszirh'], [28, 'heyelan'], [36, 'deprem'], [45, 'superdarbe']],
  pof: [[1, 'carpma'], [1, 'kukreme'], [5, 'hizli'], [9, 'ninni'], [14, 'isirik'], [20, 'govde'], [26, 'esinti'], [32, 'sertles'], [40, 'superdarbe']],
  koza: [[1, 'carpma'], [3, 'yaprak'], [6, 'sertles'], [12, 'esinti'], [15, 'uykusporu'], [18, 'zehirtozu'], [22, 'kanat'], [28, 'havakesici'], [36, 'kasirga']],
  kurb: [[1, 'carpma'], [1, 'kum'], [5, 'kabarcik'], [9, 'hizli'], [14, 'sutopu'], [19, 'ninni'], [25, 'hortum'], [30, 'buzisini'], [35, 'dalga'], [44, 'tufan']],
  kert: [[1, 'tirmalama'], [1, 'kukreme'], [5, 'kivilcim'], [10, 'isirik'], [16, 'alevdisi'], [22, 'ejdernefes'], [28, 'alevtopu'], [34, 'ejderpence'], [40, 'alevdalga'], [48, 'cehennem']],
  mantar: [[1, 'carpma'], [1, 'kum'], [5, 'yaprak'], [9, 'uykusporu'], [14, 'zehirdiken'], [19, 'emme'], [25, 'zehirtozu'], [31, 'orman'], [40, 'gunes']],
  kirpi: [[1, 'carpma'], [1, 'kum'], [5, 'sok'], [9, 'hizli'], [13, 'sokdalga'], [18, 'voltopu'], [24, 'isirik'], [30, 'simsek'], [38, 'kukreme'], [44, 'yildirim']],
  volt: [[1, 'carpma'], [1, 'sertles'], [5, 'sok'], [10, 'sokdalga'], [15, 'voltopu'], [21, 'taszirh'], [27, 'simsek'], [35, 'superdarbe'], [42, 'yildirim']],
  ayi: [[1, 'tirmalama'], [1, 'hirlama'], [5, 'buzruzgar'], [10, 'isirik'], [15, 'sarkit'], [21, 'kukreme'], [27, 'govde'], [33, 'buzisini'], [42, 'tipi']],
  fok: [[1, 'carpma'], [1, 'sertles'], [5, 'kabarcik'], [9, 'buzruzgar'], [14, 'sutopu'], [20, 'sarkit'], [27, 'hortum'], [34, 'buzisini'], [42, 'tipi']],
  hayalet: [[1, 'dokunus'], [1, 'hirlama'], [8, 'kabus'], [14, 'hizli'], [18, 'golgetopu'], [26, 'kukreme'], [33, 'ruhfirtina'], [42, 'superdarbe']],
  fener: [[1, 'dokunus'], [1, 'kivilcim'], [8, 'kabus'], [14, 'alevdisi'], [20, 'golgetopu'], [27, 'alevtopu'], [34, 'ruhfirtina'], [43, 'cehennem']],
  kostebek: [[1, 'tirmalama'], [1, 'kum'], [5, 'cakil'], [10, 'isirik'], [15, 'kaya'], [21, 'sertles'], [27, 'heyelan'], [34, 'deprem'], [42, 'superdarbe']],
  kedi: [[1, 'tirmalama'], [1, 'hirlama'], [5, 'hizli'], [9, 'isirik'], [13, 'kum'], [18, 'kukreme'], [22, 'dokunus'], [27, 'govde'], [34, 'golgetopu'], [42, 'superdarbe']],
  yilan: [[1, 'carpma'], [1, 'kabarcik'], [6, 'ejdernefes'], [12, 'sutopu'], [18, 'isirik'], [25, 'ejderpence'], [32, 'hortum'], [40, 'ejderofke'], [48, 'tufan']],
  kristal: [[1, 'ejdernefes'], [1, 'sertles'], [25, 'golgetopu'], [30, 'ejderpence'], [35, 'kristal'], [42, 'ruhfirtina'], [50, 'ejderofke']]
};

// s: görünüm (g: gövde, bas: ayrı kafa, k: baş süsü, ku: kuyruk, x: ekler, goz, r: renk, kr: karın, boy)
const SOYLAR = [
  { ids: ['kivilcik', 'alazkurt', 'volkankurt'], ad: ['Kıvılcık', 'Alazkurt', 'Volkankurt'], tip: 'ates', b: [40, 56, 42, 66], ev: [16, 36], og: 'ates', yak: 45, exp: 62,
    ac: ['Kuyruğundaki alev, mutluyken daha parlak yanar.', 'Yelesi alevden örülmüş cesur bir kurt.', 'Adımlarıyla kayaları eritir; volkanların koruyucusudur.'],
    s: [{ g: 'yuvarlak', k: 'sivri', ku: 'alev', r: '#f2703a', kr: '#ffd98a' },
      { g: 'uzun', bas: 1, k: 'sivri', ku: 'alev', x: ['yele'], r: '#e0522a', kr: '#ffc060' },
      { g: 'uzun', bas: 1, k: 'sivri', ku: 'alev', x: ['yele', 'lav', 'pence'], goz: 'kizgin', r: '#b8321a', kr: '#ffb040', boy: 1.12 }] },
  { ids: ['damlacik', 'dalgacar', 'okyanusdev'], ad: ['Damlacık', 'Dalgaçar', 'Okyanusdev'], tip: 'su', b: [46, 48, 64, 45], ev: [16, 36], og: 'su', yak: 45, exp: 63,
    ac: ['Yağmur damlasından doğduğuna inanılır.', 'Sırtındaki kabukla dalgaları yarar.', 'Kabuğundaki toplardan dev su hortumları fışkırtır.'],
    s: [{ g: 'damla', ku: 'yuzgec', r: '#4fa3e8', kr: '#d4efff' },
      { g: 'oval', k: 'yuzgec', ku: 'yuzgec', x: ['kabuk'], r: '#2f6fc9', kr: '#bfe4ff' },
      { g: 'oval', bas: 1, k: 'yuzgec', ku: 'yuzgec', x: ['kabuk', 'top'], goz: 'kizgin', r: '#1f4fa0', kr: '#a8d8ff', boy: 1.12 }] },
  { ids: ['filizcik', 'yaprakdev', 'ormanbey'], ad: ['Filizcik', 'Yaprakdev', 'Ormanbey'], tip: 'bitki', b: [48, 49, 56, 45], ev: [16, 36], og: 'bitki', yak: 45, exp: 64,
    ac: ['Başındaki filiz güneşte büyür.', 'Sırtındaki çiçek açınca orman şarkı söyler.', 'Ormanın bilge koruyucusu; ağaçlar onu dinler.'],
    s: [{ g: 'yuvarlak', k: 'yaprak', x: ['filiz'], r: '#7cc84f', kr: '#e2f5b8' },
      { g: 'oval', k: 'yaprak', x: ['cicek'], r: '#3f9a3a', kr: '#c8eaa0' },
      { g: 'oval', bas: 1, k: 'boynuz', x: ['cicekBuyuk', 'sakal'], goz: 'kizgin', r: '#2e7a30', kr: '#b8e090', boy: 1.12 }] },
  { ids: ['pofuduk', 'pamukkulak', 'bulutbey'], ad: ['Pofuduk', 'Pamukkulak', 'Bulutbey'], tip: 'normal', b: [56, 46, 46, 50], ev: [12, 30], og: 'pof', yak: 255, exp: 50,
    ac: ['Yumuşacık tüyleri bulut gibidir.', 'Uzun kulaklarıyla uzaktaki sesleri duyar.', 'Bulutların üstünde uyuduğu söylenir.'],
    s: [{ g: 'yuvarlak', k: 'yuvarlak', ku: 'kabarik', r: '#e8c9a0', kr: '#fff3e0' },
      { g: 'yuvarlak', bas: 1, k: 'uzun', ku: 'kabarik', r: '#e0b888', kr: '#fff3e0' },
      { g: 'oval', bas: 1, k: 'uzun', ku: 'kabarik', x: ['bulut'], goz: 'parlak', r: '#d8c0a8', kr: '#ffffff', boy: 1.1 }] },
  { ids: ['esintik', 'firtinakus', 'kasirgakartal'], ad: ['Esintik', 'Fırtınakuş', 'Kasırgakartal'], tip: 'ruzgar', b: [40, 46, 38, 64], ev: [14, 32], og: 'kus', yak: 200, exp: 55,
    ac: ['Rüzgârla birlikte süzülmeyi sever.', 'Kanat çırptığında fırtına kopar.', 'Göklerin hükümdarı; tek kanat darbesi kasırga yaratır.'],
    s: [{ g: 'kus', x: ['kanat'], r: '#9fd4ef', kr: '#ffffff' },
      { g: 'kus', x: ['kanat'], k: 'tepe', r: '#3f78b8', kr: '#e8f4ff' },
      { g: 'kus', x: ['kanatBuyuk'], k: 'tepe', goz: 'kizgin', r: '#2a4f8a', kr: '#f0e8d0', boy: 1.12 }] },
  { ids: ['kozacik', 'kozalak', 'pervane'], ad: ['Kozacık', 'Kozalak', 'Pervane'], tip: ['bitki', 'bitki', 'ruzgar'], b: [42, 35, 50, 32], ev: [7, 12], og: 'koza', yak: 255, exp: 42,
    ac: ['Yaprak yiyerek büyür.', 'Kozasının içinde sessizce değişimi bekler.', 'Kanatlarından parlak tozlar saçar.'],
    s: [{ g: 'tirtil', r: '#a3d65c', kr: '#e9f7c8' },
      { g: 'koza', r: '#c8b060', kr: '#e8d890', goz: 'kucuk' },
      { g: 'yuvarlak', x: ['kelebek'], k: 'anten', r: '#c77dd6', kr: '#f3d9f7' }] },
  { ids: ['fokurtu', 'golkurbaga', 'bataklikral'], ad: ['Fokurtu', 'Gölkurbağa', 'Bataklıkral'], tip: 'su', b: [52, 52, 48, 56], ev: [18, 34], og: 'kurb', yak: 190, exp: 60,
    ac: ['Gölde fokur fokur baloncuk çıkarır.', 'Sırtındaki benekler suyun altında parlar.', 'Bataklıkların tacını taşıyan kral kurbağa.'],
    s: [{ g: 'oval', x: ['kurbaga'], r: '#5fbfa0', kr: '#e0f7ec' },
      { g: 'oval', x: ['kurbaga', 'benek'], r: '#3a9a80', kr: '#d0f0e0', boy: 1.05 },
      { g: 'oval', x: ['kurbaga', 'benek', 'tac'], goz: 'kizgin', r: '#2a7a64', kr: '#c0e8d0', boy: 1.15 }] },
  { ids: ['cakilcan', 'kayadev', 'dagzirh'], ad: ['Çakılcan', 'Kayadev', 'Dağzırh'], tip: 'tas', b: [46, 60, 80, 25], ev: [20, 38], og: 'kaya', yak: 190, exp: 60,
    ac: ['Dağ yamaçlarında yuvarlanarak gezer.', 'Boynuzlarıyla koca kayaları ikiye böler.', 'Sırtındaki kristaller dağın kalbinden gelir.'],
    s: [{ g: 'kaya', r: '#9a8f80', kr: '#c8bfb0' },
      { g: 'kaya', k: 'boynuz', x: ['diken'], r: '#7a7064', kr: '#a89c8a', boy: 1.05 },
      { g: 'kaya', bas: 1, k: 'boynuz', x: ['kristal', 'zirh'], goz: 'kizgin', r: '#5e564c', kr: '#9a8c78', boy: 1.15 }] },
  { ids: ['kozcuk', 'alevkertenkele', 'ejderkor'], ad: ['Közcük', 'Alevkertenkele', 'Ejderkor'], tip: ['ates', 'ates', 'ejder'], b: [44, 60, 42, 62], ev: [18, 36], og: 'kert', yak: 190, exp: 62,
    ac: ['Sıcak taşların üstünde güneşlenir.', 'Sırtındaki dikenler kor gibi kızarır.', 'Volkanın derinlerinde uyanan ejder.'],
    s: [{ g: 'uzun', ku: 'alev', k: 'diken', r: '#e8a03a', kr: '#fff0c0' },
      { g: 'uzun', bas: 1, ku: 'alev', k: 'diken', x: ['dikenSirt'], r: '#d8702a', kr: '#ffe0a0' },
      { g: 'uzun', bas: 1, ku: 'alev', k: 'boynuz', x: ['kanatBuyuk', 'lav'], goz: 'kizgin', r: '#a8402a', kr: '#ffd080', boy: 1.15 }] },
  { ids: ['mantarcik', 'sporcuk', 'mantarbaba'], ad: ['Mantarcık', 'Sporcuk', 'Mantarbaba'], tip: 'bitki', b: [56, 52, 56, 35], ev: [18, 34], og: 'mantar', yak: 190, exp: 62,
    ac: ['Şapkasından uyutucu sporlar saçar.', 'Kollarıyla sporları uzaklara savurur.', 'Ormanın en yaşlı mantarı; sakalı yosundandır.'],
    s: [{ g: 'yuvarlak', x: ['sapka'], r: '#f2e0c0', kr: '#fff8ea' },
      { g: 'yuvarlak', x: ['sapka', 'kollar'], r: '#e8d0a8', kr: '#fff8ea', boy: 1.05 },
      { g: 'oval', x: ['sapka', 'kollar', 'sakal'], goz: 'kizgin', r: '#d8c098', kr: '#fff0d8', boy: 1.15 }] },
  { ids: ['citircik', 'simsekkirpi', 'yildirimkirpi'], ad: ['Çıtırcık', 'Şimşekkirpi', 'Yıldırımkirpi'], tip: 'elektrik', b: [42, 55, 45, 70], ev: [17, 35], og: 'kirpi', yak: 190, exp: 60,
    ac: ['Dikenlerine dokunan çıtır çıtır çarpılır.', 'Dikenleri şimşek gibi parlar.', 'Fırtınalı gecelerde yıldırımları dikenlerinde toplar.'],
    s: [{ g: 'yuvarlak', x: ['dikenSirt'], ku: 'simsek', r: '#4a78c8', kr: '#f0e8c0' },
      { g: 'uzun', bas: 1, x: ['dikenSirt'], ku: 'simsek', r: '#3a5ab0', kr: '#f8e8a0' },
      { g: 'uzun', bas: 1, x: ['dikenSirt', 'pence'], ku: 'simsek', k: 'diken', goz: 'kizgin', r: '#2a3a8a', kr: '#ffe070', boy: 1.12 }] },
  { ids: ['pilcik', 'sarjor', 'megavolt'], ad: ['Pilcik', 'Şarjör', 'Megavolt'], tip: 'elektrik', b: [45, 50, 60, 55], ev: [20, 38], og: 'volt', yak: 190, exp: 60,
    ac: ['Eski makinelerin içinde yaşar.', 'Kollarındaki bobinlerle enerji depolar.', 'Bir şehrin tüm elektriğini tek başına üretebilir.'],
    s: [{ g: 'kure', k: 'anten', r: '#e8c840', kr: '#fff4b0' },
      { g: 'kure', k: 'anten', x: ['kollar', 'vida'], r: '#d8a830', kr: '#fff0a0', boy: 1.05 },
      { g: 'kure', bas: 1, k: 'anten', x: ['kollar', 'zirh', 'vida'], goz: 'parlak', r: '#c08820', kr: '#ffe880', boy: 1.15 }] },
  { ids: ['kartopu', 'buzayi', 'kutupdev'], ad: ['Kartopu', 'Buzayı', 'Kutupdev'], tip: 'buz', b: [55, 55, 50, 40], ev: [18, 36], og: 'ayi', yak: 190, exp: 62,
    ac: ['Karda yuvarlanmayı çok sever.', 'Sırtındaki buz kristalleri hiç erimez.', 'Kutupların dev koruyucusu; nefesi her şeyi dondurur.'],
    s: [{ g: 'yuvarlak', k: 'yuvarlak', r: '#f0f6fc', kr: '#d8ecf8' },
      { g: 'yuvarlak', bas: 1, k: 'yuvarlak', x: ['buzKristal'], r: '#e0eef8', kr: '#c8e4f4', boy: 1.05 },
      { g: 'oval', bas: 1, k: 'yuvarlak', x: ['buzKristal', 'dis', 'pence'], goz: 'kizgin', r: '#d0e4f4', kr: '#b0d4ec', boy: 1.15 }] },
  { ids: ['foki', 'buzfok', 'morsdev'], ad: ['Foki', 'Buzfok', 'Morsdev'], tip: ['su', 'buz', 'buz'], b: [60, 45, 55, 45], ev: [20, 36], og: 'fok', yak: 190, exp: 60,
    ac: ['Buzlu sularda neşeyle yüzer.', 'Bıyıklarıyla buzun altındaki balıkları bulur.', 'Dev dişleriyle buzulları parçalar.'],
    s: [{ g: 'oval', x: ['biyik'], ku: 'yuzgec', r: '#a8c8e0', kr: '#f0f8ff' },
      { g: 'oval', x: ['biyik'], ku: 'yuzgec', k: 'yuzgec', r: '#88b0d8', kr: '#e8f4ff', boy: 1.05 },
      { g: 'oval', bas: 1, x: ['biyik', 'dis'], ku: 'yuzgec', goz: 'kizgin', r: '#7a8aa8', kr: '#d8e4f0', boy: 1.15 }] },
  { ids: ['hayaletcik', 'golgecan', 'kabusdev'], ad: ['Hayaletçik', 'Gölgecan', 'Kâbusdev'], tip: 'ruh', b: [40, 52, 40, 66], ev: [20, 38], og: 'hayalet', yak: 190, exp: 62,
    ac: ['Karanlık köşelerde kıkırdayarak saklanır.', 'Gölgelerin içinde iz bırakmadan kaybolur.', 'Rüyalara girip kâbuslar gösterir.'],
    s: [{ g: 'hayalet', r: '#b8a8e0', kr: '#e8e0ff', goz: 'parlak' },
      { g: 'hayalet', x: ['kollar'], k: 'diken', r: '#7a60b8', kr: '#c8b8f0' },
      { g: 'hayalet', x: ['kollar', 'tac'], k: 'boynuz', goz: 'kizgin', r: '#4a3088', kr: '#a088d8', boy: 1.15 }] },
  { ids: ['fenercik', 'ruhfener', 'gecefener'], ad: ['Fenercik', 'Ruhfener', 'Gecefener'], tip: 'ruh', b: [45, 56, 50, 45], ev: [22, 40], og: 'fener', yak: 190, exp: 62,
    ac: ['İçindeki mavi alev hiç sönmez.', 'Kaybolan yolculara yolu gösterir... ya da göstermez.', 'Gecenin karanlığında ruhları toplar.'],
    s: [{ g: 'kure', x: ['fener'], r: '#5a5a7a', kr: '#8ad8ff' },
      { g: 'kure', x: ['fener', 'kollar'], k: 'anten', r: '#4a4a6a', kr: '#7ac8ff', boy: 1.05 },
      { g: 'hayalet', bas: 1, x: ['fener', 'kollar', 'tac'], goz: 'kizgin', r: '#2a2a4a', kr: '#5ab0ff', boy: 1.15 }] },
  { ids: ['kazicik', 'tunelci', 'yeraltikral'], ad: ['Kazıcık', 'Tünelci', 'Yeraltıkral'], tip: 'tas', b: [50, 58, 52, 40], ev: [16, 34], og: 'kostebek', yak: 190, exp: 58,
    ac: ['Burnuyla toprağın kokusunu alır.', 'Bir gecede dağın altında tünel açar.', 'Yeraltı şehirlerinin kralıdır.'],
    s: [{ g: 'yuvarlak', x: ['burun', 'pence'], r: '#8a6a50', kr: '#d8b898' },
      { g: 'oval', x: ['burun', 'pence'], k: 'diken', r: '#7a5a40', kr: '#c8a888', boy: 1.05 },
      { g: 'oval', bas: 1, x: ['burun', 'pence', 'tac', 'zirh'], goz: 'kizgin', r: '#5a4030', kr: '#b89878', boy: 1.15 }] },
  { ids: ['kedicik', 'pars', 'aslanbey'], ad: ['Kedicik', 'Pars', 'Aslanbey'], tip: 'normal', b: [48, 55, 44, 62], ev: [16, 34], og: 'kedi', yak: 190, exp: 56,
    ac: ['Meraklı ve oyuncu bir yavru kedi.', 'Gölgeler gibi sessizce avlanır.', 'Gururlu yelesiyle ovaların hükümdarı.'],
    s: [{ g: 'yuvarlak', k: 'kedi', ku: 'uzun', r: '#f0b860', kr: '#fff0d8' },
      { g: 'uzun', bas: 1, k: 'kedi', ku: 'uzun', x: ['benek'], r: '#e8c070', kr: '#fff4e0' },
      { g: 'uzun', bas: 1, k: 'kedi', ku: 'uzun', x: ['yele', 'pence'], goz: 'kizgin', r: '#d8a040', kr: '#fff0c8', boy: 1.15 }] },
  { ids: ['yilancik', 'derinyilan', 'denizejderi'], ad: ['Yılancık', 'Derinyılan', 'Denizejderi'], tip: ['su', 'ejder', 'ejder'], b: [41, 64, 45, 50], ev: [26, 42], og: 'yilan', yak: 75, exp: 70,
    ac: ['Sığ sularda nadiren görülür.', 'Derin denizlerin efsanevi yılanı.', 'Fırtınaları çağıran denizlerin ejderi.'],
    s: [{ g: 'uzun', k: 'yuzgec', ku: 'yuzgec', x: ['ayaksiz'], r: '#5a9ad8', kr: '#e0f0ff' },
      { g: 'uzun', bas: 1, k: 'yuzgec', ku: 'yuzgec', x: ['ayaksiz', 'benek'], r: '#3a6ac0', kr: '#d0e8ff', boy: 1.05 },
      { g: 'uzun', bas: 1, k: 'boynuz', ku: 'yuzgec', x: ['ayaksiz', 'kanat', 'yele'], goz: 'kizgin', r: '#2a3a9a', kr: '#c0d8ff', boy: 1.15 }] },
  { ids: ['kristalcik', 'kristalkanat', 'kristalejder'], ad: ['Kristalcik', 'Kristalkanat', 'Kristalejder'], tip: 'ejder', b: [70, 70, 70, 70], ev: [40, 55], og: 'kristal', yak: 3, exp: 90, efsane: 1,
    ac: ['Kristal Ejderi\'nin yavrusu. Seni annesi sanıyor.', 'Kanatları gökkuşağı gibi ışık saçar.', 'Dört kristalin gücünü taşıyan efsanevi ejder.'],
    s: [{ g: 'yuvarlak', x: ['kristal'], goz: 'parlak', r: '#9a8ae8', kr: '#e8f0ff' },
      { g: 'uzun', bas: 1, k: 'boynuz', x: ['kristal', 'kanat'], goz: 'parlak', r: '#7a6ad8', kr: '#d8f0ff', boy: 1.05 },
      { g: 'uzun', bas: 1, k: 'boynuz', x: ['kristal', 'kanatBuyuk', 'tac'], goz: 'parlak', r: '#5a4ac8', kr: '#c8f0ff', boy: 1.18 }] }
];

const TUR = {};
const TUR_SIRA = [];
SOYLAR.forEach((soy, si) => {
  soy.ids.forEach((id, i) => {
    const k = [1, 1.38, 1.75][i];
    TUR[id] = {
      id, ad: soy.ad[i], tip: Array.isArray(soy.tip) ? soy.tip[i] : soy.tip,
      b: soy.b.map(v => Math.round(v * k)), exp: Math.round(soy.exp * [1, 2.2, 3.4][i]),
      yak: Math.max(3, Math.round(soy.yak * [1, .5, .25][i])), og: soy.og, ac: soy.ac[i],
      ev: i < 2 ? [soy.ids[i + 1], soy.ev[i]] : null, s: soy.s[i], asama: i + 1, soy: si, efsane: soy.efsane
    };
    TUR_SIRA.push(id);
  });
});

const ESYA = {
  kure: { ad: 'Yakalama Küresi', fiyat: 200, ac: 'Vahşi yaratıkları yakalar.', kure: 1 },
  superKure: { ad: 'Süper Küre', fiyat: 600, ac: 'Yakalama şansı daha yüksek.', kure: 1.6 },
  ultraKure: { ad: 'Ultra Küre', fiyat: 1200, ac: 'En güçlü yakalama küresi.', kure: 2.3 },
  iksir: { ad: 'İksir', fiyat: 150, ac: '20 can verir.', can: 20 },
  super: { ad: 'Süper İksir', fiyat: 400, ac: '60 can verir.', can: 60 },
  hiper: { ad: 'Hiper İksir', fiyat: 900, ac: '200 can verir.', can: 200 },
  sifaOtu: { ad: 'Şifa Otu', fiyat: 250, ac: 'Yanık, felç, donma, uyku ve zehri iyileştirir.', sifa: 1 },
  canlandir: { ad: 'Canlandırıcı', fiyat: 900, ac: 'Bayılan yaratığı yarı canla kaldırır.', canlandir: 1 }
};
const MAGAZA = {
  kasaba: ['kure', 'iksir', 'sifaOtu'],
  liman: ['kure', 'superKure', 'iksir', 'super', 'sifaOtu', 'canlandir'],
  volkan: ['superKure', 'ultraKure', 'super', 'hiper', 'sifaOtu', 'canlandir'],
  karli: ['superKure', 'ultraKure', 'super', 'hiper', 'sifaOtu', 'canlandir']
};
const ROZETLER = [
  { id: 'dalga', ad: 'Dalga Rozeti', renk: '#4f86e8' }, { id: 'kaya', ad: 'Kaya Rozeti', renk: '#a88f3a' },
  { id: 'alev', ad: 'Alev Rozeti', renk: '#ee7a30' }, { id: 'kirag', ad: 'Kırağı Rozeti', renk: '#7cc8e0' }
];
