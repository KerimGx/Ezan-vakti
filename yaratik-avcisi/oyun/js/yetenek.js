"use strict";
// =====================================================================
//  v7 YETENEKLER: yeni hamleler, yeni efektler ve her soya özgü
//  öğrenme listeleri. Artık hiçbir soy başka bir soyla aynı hamle
//  dizisini paylaşmaz: tipine, ikinci tipine ve bedenine (kanat, pençe,
//  boynuz, diken, kabuk...) göre kendi hamlelerini öğrenir.
// =====================================================================

// sifa: canın yüzde kaçını iyileştirir · geri: verilen hasarın yüzde kaçı kadar geri teper · cok: [min, max] kez vurur
Object.assign(HAMLE, {
  // ---- Normal
  tokat: { ad: 'Tokat', tip: 'normal', guc: 35, cok: [2, 3], fx: 'vurus' },
  tekme: { ad: 'Tekme', tip: 'normal', guc: 55, fx: 'tekme' },
  kafaatma: { ad: 'Kafa Atma', tip: 'normal', guc: 70, fx: 'vurus2' },
  ezme: { ad: 'Ezme', tip: 'normal', guc: 80, st: ['d', 'def', -1, .2], fx: 'ezme' },
  ofke: { ad: 'Öfke Nöbeti', tip: 'normal', guc: 120, geri: .25, fx: 'patlama' },
  gozdikme: { ad: 'Göz Dikme', tip: 'normal', st: ['d', 'def', -1], fx: 'tehdit' },
  dinlen: { ad: 'Dinlenme', tip: 'normal', sifa: .5, fx: 'sifa' },
  kuyruksavur: { ad: 'Kuyruk Savurma', tip: 'normal', guc: 60, fx: 'kuyruk' },
  boynuzdarbe: { ad: 'Boynuz Darbesi', tip: 'normal', guc: 65, fx: 'boynuz' },
  boynuzmatkap: { ad: 'Boynuz Matkabı', tip: 'normal', guc: 95, is: 90, fx: 'boynuz' },
  sarmala: { ad: 'Sarmalama', tip: 'normal', guc: 45, st: ['d', 'spd', -1, 1], fx: 'sarmasik' },
  hamle: { ad: 'Hücum', tip: 'normal', guc: 90, geri: .25, fx: 'hiz' },
  // ---- Ateş
  atescember: { ad: 'Ateş Çemberi', tip: 'ates', guc: 35, d: ['yanik', .2], fx: 'cember' },
  ocak: { ad: 'Ocak Nefesi', tip: 'ates', guc: 60, fx: 'alevtopu' },
  koryumruk: { ad: 'Kor Yumruk', tip: 'ates', guc: 75, d: ['yanik', .1], fx: 'alevdisi' },
  lavseli: { ad: 'Lav Seli', tip: 'ates', guc: 90, st: ['d', 'def', -1, .2], fx: 'lav' },
  mavialev: { ad: 'Mavi Alev', tip: 'ates', guc: 110, is: 85, d: ['yanik', .2], fx: 'mavialev' },
  atesle: { ad: 'Ateşlenme', tip: 'ates', st: ['o', 'atk', 2], fx: 'guc' },
  // ---- Su
  sutabanca: { ad: 'Su Tabancası', tip: 'su', guc: 40, fx: 'kabarcik' },
  girdap: { ad: 'Girdap', tip: 'su', guc: 70, st: ['d', 'spd', -1, .3], fx: 'girdap' },
  dalgakiran: { ad: 'Dalgakıran', tip: 'su', guc: 85, fx: 'dalga' },
  basinc: { ad: 'Basınç Topu', tip: 'su', guc: 105, is: 90, fx: 'sutopu' },
  suhalkasi: { ad: 'Su Halkası', tip: 'su', sifa: .45, fx: 'sifa' },
  yagmurdansi: { ad: 'Yağmur Dansı', tip: 'su', st: ['o', 'spd', 2], fx: 'dans' },
  // ---- Bitki
  tohum: { ad: 'Tohum Yağmuru', tip: 'bitki', guc: 25, cok: [2, 5], fx: 'yaprak' },
  dikenyagmur: { ad: 'Diken Yağmuru', tip: 'bitki', guc: 75, fx: 'diken' },
  odun: { ad: 'Odun Darbesi', tip: 'bitki', guc: 95, geri: .2, fx: 'vurus2' },
  cicekfirtina: { ad: 'Çiçek Fırtınası', tip: 'bitki', guc: 110, is: 90, fx: 'cicek' },
  koksal: { ad: 'Kök Salma', tip: 'bitki', sifa: .5, fx: 'sifa' },
  polen: { ad: 'Polen Bulutu', tip: 'bitki', st: ['d', 'atk', -1], fx: 'spor' },
  // ---- Rüzgâr
  havayumruk: { ad: 'Hava Yumruğu', tip: 'ruzgar', guc: 55, once: 1, fx: 'esinti' },
  gokdalis: { ad: 'Gök Dalışı', tip: 'ruzgar', guc: 90, geri: .15, fx: 'dalis' },
  bora: { ad: 'Bora', tip: 'ruzgar', guc: 110, is: 85, fx: 'kasirga' },
  tuykalkan: { ad: 'Tüy Kalkanı', tip: 'ruzgar', st: ['o', 'def', 2], fx: 'kalkan' },
  tozkasirga: { ad: 'Toz Kasırgası', tip: 'ruzgar', guc: 45, st: ['d', 'spd', -1, .5], fx: 'toz' },
  // ---- Taş
  kumfirtina: { ad: 'Kum Fırtınası', tip: 'tas', guc: 60, fx: 'toz' },
  kayayumruk: { ad: 'Kaya Yumruğu', tip: 'tas', guc: 75, fx: 'vurus2' },
  taskenar: { ad: 'Taş Kenar', tip: 'tas', guc: 100, is: 80, fx: 'kaya' },
  goktasi: { ad: 'Göktaşı', tip: 'tas', guc: 120, is: 85, fx: 'goktasi' },
  topraksifa: { ad: 'Toprak Ana', tip: 'tas', sifa: .4, fx: 'sifa' },
  // ---- Elektrik
  statik: { ad: 'Statik', tip: 'elektrik', guc: 30, d: ['felc', .3], fx: 'sok' },
  hizlikivilcim: { ad: 'Hızlı Kıvılcım', tip: 'elektrik', guc: 40, once: 1, fx: 'kivilcimhiz' },
  elektropence: { ad: 'Elektro Pençe', tip: 'elektrik', guc: 65, d: ['felc', .1], fx: 'elektropence' },
  simsekdisi: { ad: 'Şimşek Dişi', tip: 'elektrik', guc: 65, d: ['felc', .1], fx: 'simsekdisi' },
  elektroag: { ad: 'Elektro Ağ', tip: 'elektrik', guc: 55, st: ['d', 'spd', -1, 1], fx: 'elektroag' },
  plazma: { ad: 'Plazma Topu', tip: 'elektrik', guc: 90, fx: 'plazma' },
  gokgurultu: { ad: 'Gökgürültüsü', tip: 'elektrik', guc: 85, st: ['d', 'atk', -1, .2], fx: 'gokgurultu' },
  volthucum: { ad: 'Volt Hücumu', tip: 'elektrik', guc: 110, geri: .25, fx: 'volthucum' },
  manyetik: { ad: 'Manyetik Fırtına', tip: 'elektrik', guc: 120, is: 85, st: ['d', 'spd', -1, .3], fx: 'manyetik' },
  sarj: { ad: 'Şarj', tip: 'elektrik', st: ['o', 'atk', 2], fx: 'sarj' },
  voltkalkan: { ad: 'Volt Kalkanı', tip: 'elektrik', st: ['o', 'def', 2], fx: 'voltkalkan' },
  teslakafes: { ad: 'Tesla Kafesi', tip: 'elektrik', d: ['felc', 1], is: 85, fx: 'teslakafes' },
  // ---- Buz
  buzparca: { ad: 'Buz Parçası', tip: 'buz', guc: 40, once: 1, fx: 'sarkit' },
  kartopu: { ad: 'Kartopu', tip: 'buz', guc: 55, fx: 'kartopu' },
  buzdisi: { ad: 'Buz Dişi', tip: 'buz', guc: 65, d: ['donma', .1], fx: 'buzdisi' },
  kutupisigi: { ad: 'Kutup Işığı', tip: 'buz', guc: 90, fx: 'kutupisigi' },
  cig: { ad: 'Çığ', tip: 'buz', guc: 105, is: 90, fx: 'cig' },
  aynabuz: { ad: 'Ayna Buz', tip: 'buz', st: ['o', 'def', 2], fx: 'kalkan' },
  // ---- Ruh
  psiko: { ad: 'Psiko Darbe', tip: 'ruh', guc: 65, fx: 'zihin' },
  ucuncugoz: { ad: 'Üçüncü Göz', tip: 'ruh', guc: 85, st: ['d', 'def', -1, .2], fx: 'kehanet' },
  ruyayiyen: { ad: 'Rüya Yiyen', tip: 'ruh', guc: 100, emme: 1, is: 90, fx: 'ruhemme' },
  meditasyon: { ad: 'Meditasyon', tip: 'ruh', sifa: .5, fx: 'sifa' },
  akiloyunu: { ad: 'Akıl Oyunu', tip: 'ruh', st: ['d', 'atk', -2], is: 90, fx: 'zihin' },
  // ---- Ejder
  ejderkuyruk: { ad: 'Ejder Kuyruğu', tip: 'ejder', guc: 70, fx: 'kuyruk' },
  ejderkukreme: { ad: 'Ejder Kükremesi', tip: 'ejder', st: ['d', 'atk', -1], fx: 'sesdalga' },
  ejderhucum: { ad: 'Ejder Hücumu', tip: 'ejder', guc: 100, is: 85, geri: .15, fx: 'ejderofke' },
  gokyagmur: { ad: 'Göktaşı Yağmuru', tip: 'ejder', guc: 120, is: 90, fx: 'goktasi' },
  // ---- Hayalet
  golgesizma: { ad: 'Gölge Sızma', tip: 'hayalet', guc: 30, once: 1, fx: 'sinsi' },
  hortlakeli: { ad: 'Hortlak Eli', tip: 'hayalet', guc: 75, fx: 'karapence' },
  ruhzincir: { ad: 'Ruh Zinciri', tip: 'hayalet', st: ['d', 'spd', -2], fx: 'zincir' },
  mezarsogugu: { ad: 'Mezar Soğuğu', tip: 'hayalet', guc: 90, d: ['donma', .1], fx: 'otealem' },
  // ---- Karanlık
  korvurus: { ad: 'Kör Vuruş', tip: 'karanlik', guc: 60, fx: 'sinsi' },
  hile: { ad: 'Hile', tip: 'karanlik', st: ['d', 'def', -1], fx: 'tehdit' },
  geceulu: { ad: 'Gece Uluması', tip: 'karanlik', st: ['o', 'atk', 1], fx: 'ciglik' },
  karaisirik: { ad: 'Kara Isırık', tip: 'karanlik', guc: 80, fx: 'isirik' },
  kiyamet: { ad: 'Kıyamet', tip: 'karanlik', guc: 120, is: 85, fx: 'karadelik' },
  // ---- Zehir
  zehirisirik: { ad: 'Zehirli Isırık', tip: 'zehir', guc: 60, d: ['zehir', .3], fx: 'isirik' },
  zehirkuyruk: { ad: 'Zehir Kuyruğu', tip: 'zehir', guc: 75, d: ['zehir', .2], fx: 'zehirigne' },
  asityagmur: { ad: 'Asit Yağmuru', tip: 'zehir', guc: 95, st: ['d', 'def', -1, .2], fx: 'asit' },
  zehirkalkan: { ad: 'Zehir Zırhı', tip: 'zehir', st: ['o', 'def', 2], fx: 'kalkan' },
  // ---- Metal
  celikkafa: { ad: 'Çelik Kafa', tip: 'metal', guc: 80, fx: 'vurus2' },
  bicakkanat: { ad: 'Bıçak Kanat', tip: 'metal', guc: 60, fx: 'celikkanat' },
  miknatis: { ad: 'Mıknatıs Çekimi', tip: 'metal', st: ['d', 'spd', -2], fx: 'miknatis' },
  pasbulut: { ad: 'Pas Bulutu', tip: 'metal', st: ['d', 'def', -2], is: 90, fx: 'zehirtozu' },
  gulle: { ad: 'Gülle', tip: 'metal', guc: 105, is: 90, fx: 'gulle' },
  // ---- Peri
  periruzgar: { ad: 'Peri Rüzgârı', tip: 'peri', guc: 50, fx: 'perituzu' },
  gokkusagi: { ad: 'Gökkuşağı', tip: 'peri', guc: 75, fx: 'gokkusagi' },
  dilekyildiz: { ad: 'Dilek Yıldızı', tip: 'peri', guc: 100, fx: 'yildizyagmuru' },
  sifacicek: { ad: 'Şifa Çiçeği', tip: 'peri', sifa: .5, fx: 'sifa' },
  buyuhalka: { ad: 'Büyü Halkası', tip: 'peri', st: ['o', 'atk', 1], fx: 'buyulu' }
});

// ---------- Tip havuzları: 0 zayıf · 1 orta · 2 güçlü · 3 en güçlü · d durum
const HAVUZ2 = {
  normal: { 0: ['carpma', 'tirmalama', 'tokat', 'hizli'], 1: ['isirik', 'tekme', 'kafaatma'], 2: ['govde', 'ezme', 'hamle'], 3: ['superdarbe', 'ofke'], d: ['hirlama', 'kukreme', 'sertles', 'kum', 'gozdikme', 'dinlen', 'ninni'] },
  ates: { 0: ['kivilcim', 'atescember'], 1: ['alevdisi', 'ocak', 'koryumruk', 'alevtopu'], 2: ['alevdalga', 'lavseli'], 3: ['cehennem', 'mavialev'], d: ['atesle', 'kukreme'] },
  su: { 0: ['kabarcik', 'sutabanca'], 1: ['sutopu', 'girdap'], 2: ['hortum', 'dalga', 'dalgakiran'], 3: ['tufan', 'basinc'], d: ['suhalkasi', 'yagmurdansi', 'sertles'] },
  bitki: { 0: ['yaprak', 'tohum'], 1: ['sarmasik', 'emme', 'zehirdiken'], 2: ['orman', 'dikenyagmur', 'odun'], 3: ['gunes', 'cicekfirtina'], d: ['uykusporu', 'koksal', 'polen', 'zehirtozu'] },
  ruzgar: { 0: ['esinti', 'tozkasirga'], 1: ['kanat', 'havayumruk', 'sesdalgasi'], 2: ['havakesici', 'gokdalis'], 3: ['kasirga', 'bora'], d: ['dans', 'tuykalkan'] },
  tas: { 0: ['cakil', 'camurtopu'], 1: ['kaya', 'kumfirtina', 'kayayumruk'], 2: ['heyelan', 'taskenar'], 3: ['deprem', 'goktasi'], d: ['taszirh', 'topraksifa'] },
  elektrik: { 0: ['sok', 'statik', 'hizlikivilcim'], 1: ['voltopu', 'elektropence', 'simsekdisi', 'elektroag'], 2: ['simsek', 'plazma', 'gokgurultu'], 3: ['yildirim', 'volthucum', 'manyetik'], d: ['sokdalga', 'sarj', 'voltkalkan', 'teslakafes'] },
  buz: { 0: ['buzruzgar', 'buzparca', 'kartopu'], 1: ['sarkit', 'buzdisi'], 2: ['buzisini', 'kutupisigi'], 3: ['tipi', 'cig'], d: ['aynabuz'] },
  ruh: { 0: ['zihin'], 1: ['telekinez', 'psiko'], 2: ['kehanet', 'ucuncugoz'], 3: ['ruhfirtina', 'ruyayiyen'], d: ['odak', 'meditasyon', 'akiloyunu'] },
  ejder: { 0: ['ejdernefes'], 1: ['ejderpence', 'ejderkuyruk'], 2: ['kristal', 'ejderhucum'], 3: ['ejderofke', 'gokyagmur'], d: ['ejderdans', 'ejderkukreme'] },
  hayalet: { 0: ['dokunus', 'golgesizma'], 1: ['ruhemme', 'golgepence', 'hortlakeli'], 2: ['golgetopu', 'ciglik', 'mezarsogugu'], 3: ['otealem'], d: ['lanet', 'kabus', 'ruhzincir'] },
  karanlik: { 0: ['sinsi', 'korvurus'], 1: ['karapence', 'karaisirik'], 2: ['gecebicagi'], 3: ['karadelik', 'kiyamet'], d: ['tehdit', 'hile', 'geceulu'] },
  zehir: { 0: ['zehirigne', 'igne'], 1: ['asit', 'zehirisirik', 'zehirkuyruk'], 2: ['zehirseli', 'asityagmur'], 3: ['olumcul'], d: ['zehirbulut', 'zehirkalkan', 'zehirtozu'] },
  metal: { 0: ['metalpence', 'bicakkanat'], 1: ['celikkanat', 'demiryumruk', 'celikkafa'], 2: ['demirkuyruk', 'gulle'], 3: ['metalpatlama'], d: ['celikzirh', 'miknatis', 'pasbulut'] },
  peri: { 0: ['perituzu', 'periruzgar'], 1: ['parilti', 'gokkusagi'], 2: ['ayisigi', 'dilekyildiz'], 3: ['yildizyagmuru'], d: ['buyulu', 'sifacicek', 'buyuhalka'] }
};
// bedenden gelen hamleler (son aşamanın görünümüne göre)
const BEDEN_HAMLE = [
  [s => /kanat/i.test((s.x || []).join(' ')) || s.g === 'kus', ['kanat', 'gokdalis', 'tuykalkan']],
  [s => (s.x || []).includes('pence') || (s.x || []).includes('kiskac') || (s.x || []).includes('kiskacBuyuk'), ['tirmalama', 'golgepence', 'metalpence']],
  [s => (s.x || []).includes('dis') || s.agiz === 'dis', ['isirik', 'karaisirik', 'buzdisi', 'simsekdisi']],
  [s => /boynuz/i.test((s.x || []).join(' ') + ' ' + (s.k || '')), ['boynuzdarbe', 'boynuzmatkap']],
  [s => ['uzun', 'alev', 'cok', 'akrep', 'simsek'].includes(s.ku) || s.g === 'yilan', ['kuyruksavur', 'ejderkuyruk', 'demirkuyruk']],
  [s => /diken|igne/i.test((s.x || []).join(' ') + ' ' + (s.k || '')), ['zehirdiken', 'dikenyagmur']],
  [s => /kabuk|zirh/i.test((s.x || []).join(' ')), ['sertles', 'celikzirh', 'taszirh']],
  [s => (s.x || []).includes('dokunac') || ['ahtapot', 'yilan', 'denizanasi'].includes(s.g), ['sarmala']],
  [s => ['golem', 'insan', 'dik'].includes(s.g) || (s.x || []).includes('kollar'), ['tekme', 'kayayumruk', 'demiryumruk', 'koryumruk']]
];
const ADSAYI = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return Math.abs(h); };
function soyOgrenmeUret(soy) {
  const r = tohum(ADSAYI(soy.ids[0] + '#' + soy.ids.length)), sec = a => a[Math.floor(r() * a.length)];
  for (let i = 0; i < 5; i++) r();
  const tp = Array.isArray(soy.tip) ? soy.tip : [soy.tip, soy.tip, soy.tip];
  const t1 = tp[0], t3 = tp[tp.length - 1], t2 = tp[1] || t1;
  const A = HAVUZ2[t1] || HAVUZ2.normal, B = HAVUZ2[t3 !== t1 ? t3 : t2 !== t1 ? t2 : YAN_TIP[t1]] || HAVUZ2.normal, N = HAVUZ2.normal;
  const son = soy.s[soy.s.length - 1] || {};
  const beden = BEDEN_HAMLE.filter(([f]) => { try { return f(son) || f(soy.s[1] || {}); } catch (e) { return false; } }).map(([, l]) => l.filter(h => HAMLE[h]));
  const L = [], var_ = new Set();
  const ek = (lv, h) => { if (!h || !HAMLE[h] || var_.has(h)) return false; var_.add(h); L.push([lv, h]); return true; };
  const ekSec = (lv, havuz) => { const k = havuz.filter(h => !var_.has(h)); return k.length ? ek(lv, sec(k)) : false; };
  const k = soy.nadir ? 3 : 0, j = () => Math.floor(r() * 3) - 1;
  ekSec(1, N[0]); ekSec(1, N.d);
  ekSec(4 + j() + 1, A[0]);
  if (beden.length) ekSec(8 + j(), sec(beden)); else ekSec(8 + j(), N[1]);
  ekSec(12 + j(), A.d);
  ekSec(16 + k + j(), A[1]);
  ekSec(20 + k + j(), B[0]);
  if (beden.length > 1) ekSec(24 + k + j(), sec(beden)); else ekSec(24 + k + j(), N[1]);
  ekSec(28 + k + j(), A[1].concat(A[2]));
  ekSec(32 + k + j(), B[1]);
  ekSec(36 + k + j(), A[2]);
  ekSec(40 + k + j(), B.d.concat(A.d));
  ekSec(44 + k + j(), B[2]);
  ekSec(48 + k + j(), N[2].concat(N[3]));
  ekSec(52 + k + j(), A[3]);
  ekSec(58 + k + j(), B[3]);
  L.sort((a, b) => a[0] - b[0]);
  return L;
}
// Bütün soylar (efsaneviler hariç) kendi listesini alır
SOYLAR.forEach(soy => {
  if (soy.tek) return;
  const og = 'soy_' + soy.ids[0];
  OGRENME[og] = soyOgrenmeUret(soy);
  soy.og = og; soy.ids.forEach(id => { if (TUR[id]) TUR[id].og = og; });
});

// ---------- Yeni efektler ----------
(function () {
  const SARI = ['#fff470', '#ffffff', '#ffe040'];
  Object.assign(EFEKT, {
    tekme: (k, h) => { yolla(k, h, 220, { sekil: 'yildiz', boy: 5, renk: '#ffe0a0' }); sonra(230, () => { vurusIzi(h, '#ffd0a0', 1.2); sars(3, 180); }); return 520; },
    ezme: (k, h) => { parcacik({ x: h.x, y: h.y - 40, vy: 220, sekil: 'kare', boy: 14, omur: .18, renk: '#8a8098' }); sonra(180, () => { vurusIzi(h, '#ffffff', 1.6); patla({ x: h.x, y: h.y + 12 }, 14, ['#c8b898', '#8a7a68'], 70); sars(6, 300); }); return 620; },
    kuyruk: (k, h) => { ak(2, 140, i => parcacik({ x: h.x + (i ? 16 : -16), y: h.y, vx: i ? -160 : 160, sekil: 'cizgi', uzun: 22, aci: i ? 2.8 : .3, boy: 3, omur: .22, renk: '#ffffff' })); sonra(300, () => { vurusIzi(h); sars(3, 160); }); return 560; },
    boynuz: (k, h) => { yolla(k, h, 260, { sekil: 'ok', boy: 7, renk: '#fff2c8' }); sonra(270, () => { vurusIzi(h, '#ffe8b0', 1.4); patla(h, 10, ['#ffffff', '#ffd860'], 90, { sekil: 'yildiz' }); sars(4, 220); }); return 600; },
    cember: (k, h) => { ak(3, 80, i => parcacik({ x: h.x, y: h.y, sekil: 'halka', boy: 26 - i * 5, buyu: -30, omur: .45, renk: ALEV[i + 1] })); sonra(260, () => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28; alevP(h.x + Math.cos(a) * 16, h.y + Math.sin(a) * 12, 0, -40, .45, 3); } }); return 700; },
    lav: (k, h) => { ak(14, 30, () => parcacik({ x: h.x + rnd(-20, 20), y: h.y - 30, vy: 160, boy: rnd(3, 5), renk: ['#ff6a1a', '#ffb43a', '#c8301a'][Math.floor(rnd(0, 3))], omur: .3 })); sonra(420, () => { flas('#ff6a1a', 200, .45); sars(5, 360); }); return 860; },
    mavialev: (k, h) => { for (let i = 0; i < 24; i++) sonra(i * 22, () => alevP(k.x + (h.x - k.x) * i / 24 + rnd(-4, 4), k.y + (h.y - k.y) * i / 24 + rnd(-4, 4), rnd(-10, 10), -30, .5, 4, ['#ffffff', '#a8e8ff', '#4a9aff', '#2a4ad8'])); sonra(560, () => { flas('#7ac8ff', 220, .6); sars(6, 400); }); return 950; },
    girdap: (k, h) => { for (let i = 0; i < 26; i++) sonra(i * 18, () => { const a = i * .7, r2 = 22 - i * .7; parcacik({ x: h.x + Math.cos(a) * r2, y: h.y + Math.sin(a) * r2 * .6, sekil: 'daire', boy: 3, omur: .4, renk: i % 2 ? '#8ad0ff' : '#e8f8ff' }); }); sonra(480, () => sars(3, 200)); return 800; },
    cicek: (k, h) => { ak(26, 22, () => parcacik({ x: rnd(0, 192), y: rnd(-10, 40), vx: rnd(40, 90), vy: rnd(60, 120), sekil: 'yaprak', boy: 3.5, vr: 8, omur: .9, renk: ['#ff8ac8', '#ffd0e8', '#fff08a', '#c8f0a0'][Math.floor(rnd(0, 4))] })); sonra(500, () => { patla(h, 16, ['#ff8ac8', '#ffffff'], 90); sars(4, 300); }); return 1000; },
    dalis: (k, h) => { yolla({ x: h.x - 40, y: -20 }, h, 260, { sekil: 'ok', boy: 8, renk: '#e8f8ff' }); sonra(270, () => { vurusIzi(h, '#c8f0ff', 1.6); patla(h, 14, ['#ffffff', '#a8e0ff'], 110); sars(5, 260); }); return 650; },
    goktasi: (k, h) => { ak(4, 110, i => yolla({ x: h.x + 60 - i * 10, y: -20 }, { x: h.x + rnd(-14, 14), y: h.y + rnd(-6, 8) }, 300, { boy: 6, renk: '#ff9a4a', sekil: 'daire', parlak: 1 })); ak(4, 110, i => sonra(300, () => { patla(h, 10, ['#ffd860', '#ff6a1a', '#8a7a6a'], 100); sars(4, 160); })); sonra(780, () => flas('#ffb060', 200, .5)); return 1100; },
    kivilcimhiz: (k, h) => { ak(6, 25, i => { const t = i / 6; simsek(k.x + (h.x - k.x) * t, k.y + (h.y - k.y) * t, k.x + (h.x - k.x) * (t + .16), k.y + (h.y - k.y) * (t + .16), '#fff8a0', 160); }); sonra(180, () => { vurusIzi(h, '#fff470'); sars(2, 120); }); return 420; },
    elektropence: (k, h) => { EFEKT.pence(k, h); sonra(200, () => ak(5, 40, () => { const x = h.x + rnd(-14, 14); simsek(x, h.y - 14, x + rnd(-6, 6), h.y + 10, '#fff470', 150); })); return 620; },
    simsekdisi: (k, h) => { EFEKT.isirik(k, h); sonra(260, () => { patla(h, 12, SARI, 80, { sekil: 'yildiz' }); flas('#fff470', 120, .35); }); return 680; },
    elektroag: (k, h) => { yolla(k, h, 340, { sekil: 'halka', boy: 4, buyu: 30, renk: '#fff470' }); sonra(360, () => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; simsek(h.x, h.y, h.x + Math.cos(a) * 20, h.y + Math.sin(a) * 16, '#fff8b0', 300); } }); return 760; },
    plazma: (k, h) => { parcacik({ x: k.x, y: k.y - 4, sekil: 'halka', boy: 4, buyu: 26, omur: .3, renk: '#c8f0ff' }); sonra(250, () => { yolla(k, h, 360, { boy: 9, renk: '#b8f0ff', sekil: 'daire', parlak: 1 }); ak(9, 40, i => { const t = i * 40 / 360; simsek(k.x + (h.x - k.x) * t - 6, k.y + (h.y - k.y) * t, k.x + (h.x - k.x) * t + 6, k.y + (h.y - k.y) * t, '#e0c8ff', 120); }); }); sonra(630, () => { patla(h, 22, ['#ffffff', '#b8f0ff', '#c8a8ff'], 110, { sekil: 'yildiz' }); flas('#c8f0ff', 220, .6); sars(5, 320); }); return 1000; },
    gokgurultu: (k, h) => { sonra(60, () => { flas('#3a3a6a', 260, .5); }); ak(3, 90, () => parcacik({ x: h.x, y: h.y, sekil: 'halka', boy: 6, buyu: 80, omur: .4, renk: '#fff8b0' })); sonra(320, () => { simsek(h.x - 8, -5, h.x, h.y, '#ffffff', 350); sars(7, 420); }); return 900; },
    volthucum: (k, h) => { ak(10, 28, i => { const t = i / 10; simsek(k.x + (h.x - k.x) * t, k.y + (h.y - k.y) * t - 8, k.x + (h.x - k.x) * t, k.y + (h.y - k.y) * t + 8, '#fff470', 200); }); sonra(300, () => { vurusIzi(h, '#fff470', 2); patla(h, 24, SARI, 120, { sekil: 'yildiz' }); flas('#ffffff', 220, .7); sars(7, 400); }); return 900; },
    manyetik: (k, h) => { for (let i = 0; i < 4; i++) sonra(i * 120, () => parcacik({ x: h.x, y: h.y, sekil: 'halka', boy: 40 - i * 4, buyu: -60, omur: .5, renk: i % 2 ? '#ff5a5a' : '#5a8aff' })); ak(5, 110, i => simsek(h.x + rnd(-30, 30), -5, h.x + rnd(-8, 8), h.y, i % 2 ? '#c8d8ff' : '#fff470', 260)); sonra(650, () => { flas('#ffffff', 240, .7); sars(8, 500); }); return 1150; },
    sarj: (k) => { ak(8, 60, () => { const a = rnd(0, 6.28); simsek(k.x + Math.cos(a) * 26, k.y + Math.sin(a) * 22, k.x, k.y, '#fff470', 160); }); sonra(480, () => { parcacik({ x: k.x, y: k.y, sekil: 'halka', boy: 6, buyu: 50, omur: .35, renk: '#fff470' }); flas('#fff470', 120, .3); }); return 850; },
    voltkalkan: (k) => { EFEKT.kalkan(k); ak(6, 80, i => { const a = i / 6 * 6.28; simsek(k.x + Math.cos(a) * 22, k.y + Math.sin(a) * 20, k.x + Math.cos(a + 1) * 22, k.y + Math.sin(a + 1) * 20, '#fff470', 200); }); return 750; },
    teslakafes: (k, h) => { for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) sonra(i * 70, () => simsek(h.x + sx * 22, h.y - 22 + i * 12, h.x - sx * 22, h.y - 16 + i * 12, '#fff8a0', 260)); sonra(320, () => EFEKT.sok(k, h)); return 900; },
    kartopu: (k, h) => { yolla(k, h, 320, { boy: 6, renk: '#ffffff', sekil: 'daire' }); sonra(330, () => { patla(h, 16, ['#ffffff', '#d8f0ff'], 80); sars(2, 150); }); return 640; },
    buzdisi: (k, h) => { EFEKT.isirik(k, h); sonra(260, () => patla(h, 12, ['#bfefff', '#ffffff'], 70, { sekil: 'kare' })); return 680; },
    kutupisigi: (k, h) => { ak(5, 70, i => isin(k, h, ['#8affc8', '#8ad8ff', '#c8a8ff', '#ffffff', '#8affe0'][i], '#ffffff', 5 - i * .6, 520)); sonra(400, () => { flas('#a8fff0', 200, .4); sars(3, 220); }); return 900; },
    cig: (k, h) => { ak(28, 18, () => parcacik({ x: h.x + rnd(-40, 40), y: -10, vy: rnd(200, 280), boy: rnd(3, 7), renk: rnd(0, 1) > .5 ? '#ffffff' : '#d8eef8', sekil: 'kare', omur: .5 })); sonra(520, () => { flas('#ffffff', 260, .7); sars(8, 500); }); return 1050; },
    zincir: (k, h) => { ak(10, 30, i => parcacik({ x: k.x + (h.x - k.x) * i / 10, y: k.y + (h.y - k.y) * i / 10, sekil: 'halka', boy: 3, omur: .6, renk: '#c8c0d8' })); sonra(330, () => parcacik({ x: h.x, y: h.y, sekil: 'halka', boy: 22, buyu: -20, omur: .5, renk: '#8a7ab8' })); return 760; },
    miknatis: (k, h) => { ak(5, 80, i => parcacik({ x: h.x, y: h.y, sekil: 'halka', boy: 30, buyu: -55, omur: .45, renk: i % 2 ? '#ff5a5a' : '#8a9ab0' })); ak(8, 40, () => yolla(h, k, 300, { sekil: 'kare', boy: 2, renk: '#c8d0e0' })); return 760; },
    gulle: (k, h) => { flas('#ffd890', 90, .3); parcacik({ x: k.x + 10, y: k.y - 10, sekil: 'halka', boy: 4, buyu: 40, omur: .25, renk: '#f0e0c0' }); yolla(k, h, 300, { boy: 8, renk: '#3a3a48', sekil: 'daire' }); sonra(310, () => { patla(h, 26, ['#ffd860', '#ff8c3a', '#5a5a6a', '#ffffff'], 130); vurusIzi(h, '#ffb050', 2); sars(8, 420); flas('#fff', 160, .5); }); return 900; },
    gokkusagi: (k, h) => { ['#ff5a5a', '#ffa83a', '#fff05a', '#5ae87a', '#5aa8ff', '#a87aff'].forEach((c, i) => sonra(i * 40, () => isin(k, h, c, '#ffffff', 3, 480))); sonra(420, () => patla(h, 16, ['#ffffff', '#ffd0f0'], 80, { sekil: 'yildiz' })); return 850; },
    sifa: (k) => { ak(14, 40, () => parcacik({ x: k.x + rnd(-16, 16), y: k.y + rnd(0, 16), vy: -50, sekil: 'yildiz', boy: 3, omur: .7, renk: rnd(0, 1) > .5 ? '#8aff9a' : '#ffffff' })); parcacik({ x: k.x, y: k.y, sekil: 'halka', boy: 8, buyu: 40, omur: .5, renk: '#8aff9a' }); sonra(200, () => flas('#a8ffb8', 200, .25)); return 900; }
  });
})();
