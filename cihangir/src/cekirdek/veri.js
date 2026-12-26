// Oyunun durağan verileri. Saf veri + küçük formüller; DOM yok.
export const TUR = ['piyade', 'okcu', 'suvari', 'kusatma'];
export const TUR_AD = { piyade: 'Piyade', okcu: 'Okçu', suvari: 'Süvari', kusatma: 'Kuşatma' };
export const KAY = ['y', 'k', 't', 'a'];
export const KAY_AD = { y: 'Yiyecek', k: 'Kereste', t: 'Taş', a: 'Altın', e: 'Elmas' };
export const KAY_IK = { y: 'yiyecek', k: 'kereste', t: 'tas', a: 'altin', e: 'elmas' };
// üstünlük: piyade > süvari > okçu > piyade
export const USTUN = { piyade: 'suvari', suvari: 'okcu', okcu: 'piyade' };

export const MED = {
  osmanli: { ad: 'Osmanlı', slogan: 'Üç kıtanın hükümdarı', renk: '#c5232f', kum: 'malkoc', ozel: { tur: 'okcu', ad: 'Yeniçeri' }, bonus: { 'okcu.can': 5, hiz: 5, yetenekH: 5 }, acik: ['Okçu canı +%5', 'Ordu hızı +%5', 'Yetenek hasarı +%5'], unvan: ['Bey', 'Sancak Beyi', 'Paşa', 'Vezir', 'Padişah'] },
  gokturk: { ad: 'Göktürk', slogan: 'Bozkırın gök kurtları', renk: '#2a8fc9', kum: 'batu', ozel: { tur: 'suvari', ad: 'Börü Süvarisi' }, bonus: { 'suvari.saldiri': 5, hiz: 8, barbarH: 8 }, acik: ['Süvari saldırısı +%5', 'Ordu hızı +%8', 'Barbarlara hasar +%8'], unvan: ['Alp', 'Tarkan', 'Şad', 'Yabgu', 'Kağan'] },
  roma: { ad: 'Roma', slogan: 'Düzenin ve lejyonun gücü', renk: '#a3202e', kum: 'hannibal', ozel: { tur: 'piyade', ad: 'Lejyoner' }, bonus: { 'piyade.savunma': 6, yuruyus: 5, 'uret.y': 10 }, acik: ['Piyade savunması +%6', 'Yürüyüş kapasitesi +%5', 'Yiyecek üretimi +%10'], unvan: ['Tribün', 'Legat', 'Konsül', 'Prokonsül', 'İmparator'] },
  cin: { ad: 'Çin', slogan: 'Bilgelik ve sabırla yükseliş', renk: '#d9a02c', kum: 'lin', ozel: { tur: 'okcu', ad: 'Tatar Yaylı Muhafız' }, bonus: { savunma: 3, insaHiz: 6, ap: 8 }, acik: ['Tüm birlik savunması +%3', 'İnşaat hızı +%6', 'Hareket puanı yenilenmesi +%8'], unvan: ['Yüzbaşı', 'Vali', 'General', 'Prens', 'Göğün Oğlu'] },
  viking: { ad: 'Viking', slogan: 'Kuzeyin fırtınası', renk: '#b8452e', kum: 'boudica', ozel: { tur: 'piyade', ad: 'Berserker' }, bonus: { 'piyade.saldiri': 5, yuk: 10, 'uret.k': 10 }, acik: ['Piyade saldırısı +%5', 'Yük kapasitesi +%10', 'Kereste üretimi +%10'], unvan: ['Savaşçı', 'Kaptan', 'Jarl', 'Büyük Jarl', 'Kral'] },
  memluk: { ad: 'Memlük', slogan: 'Çölün yenilmez atlıları', renk: '#e2b13a', kum: 'koroglu', ozel: { tur: 'suvari', ad: 'Memlük Atlısı' }, bonus: { 'suvari.can': 5, barbarH: 10, 'uret.a': 10 }, acik: ['Süvari canı +%5', 'Barbarlara hasar +%10', 'Altın üretimi +%10'], unvan: ['Emir', 'Naib', 'Atabey', 'Melik', 'Sultan'] },
  frenk: { ad: 'Frenk', slogan: 'Şövalyelerin ve kalelerin ülkesi', renk: '#2c55a8', kum: 'demir', ozel: { tur: 'suvari', ad: 'Ağır Şövalye' }, bonus: { can: 3, sifaHiz: 12, 'uret.t': 10 }, acik: ['Tüm birlik canı +%3', 'İyileştirme hızı +%12', 'Taş üretimi +%10'], unvan: ['Şövalye', 'Baron', 'Kont', 'Dük', 'Kral'] },
};

// kademe 1..5
export const BIRLIK_AD = {
  piyade: ['Milis', 'Kılıçlı', 'Mızraklı Muhafız', 'Ağır Piyade', 'Seçkin Muhafız'], okcu: ['Avcı', 'Kısa Yaylı', 'Kompozit Yaylı', 'Arbaletçi', 'Usta Nişancı'],
  suvari: ['Öncü Atlı', 'Hafif Süvari', 'Mızraklı Süvari', 'Zırhlı Süvari', 'Sipahi'], kusatma: ['Koçbaşı', 'Mancınık', 'Balista', 'Trebuşe', 'Şahi Topu'],
};
export const STAT = { // [saldırı, savunma, can] kademe 1..5
  piyade: [[95, 104, 102], [112, 122, 120], [134, 148, 144], [166, 184, 178], [212, 236, 228]], okcu: [[106, 94, 98], [126, 112, 116], [152, 134, 140], [190, 166, 174], [242, 212, 222]],
  suvari: [[102, 98, 100], [121, 116, 118], [146, 140, 142], [182, 174, 176], [233, 222, 226]], kusatma: [[60, 70, 70], [74, 84, 84], [92, 104, 104], [116, 130, 130], [150, 166, 166]],
};
export const HIZ = { piyade: 3.0, okcu: 3.2, suvari: 4.4, kusatma: 2.2 };
export const YUK = { piyade: 10, okcu: 10, suvari: 8, kusatma: 26 };
export const GUC = [1, 2, 3.4, 6, 10];
export const EGIT_SN = [.55, .95, 1.7, 3, 5.2];
export const EGIT_BED = { piyade: [[10, 10, 0, 0], [17, 17, 0, 2], [28, 28, 0, 5], [48, 48, 0, 11], [84, 84, 0, 28]], okcu: [[8, 11, 0, 0], [14, 19, 0, 2], [24, 32, 0, 5], [42, 54, 0, 11], [74, 94, 0, 28]], suvari: [[12, 7, 0, 0], [21, 13, 0, 2], [35, 21, 0, 5], [60, 36, 0, 11], [104, 64, 0, 28]], kusatma: [[0, 12, 8, 0], [0, 22, 14, 2], [0, 36, 24, 5], [0, 60, 40, 11], [0, 106, 70, 28]] };
export const KADEME_SV = [1, 4, 9, 15, 21]; // kışla seviyesi
export const OZEL_KADEME = [4, 5]; // medeniyet birliği bu kademelerde
export const birlikAd = (med, tur, k) => (MED[med] && MED[med].ozel.tur === tur && k >= 4) ? (k === 5 ? 'Seçkin ' : '') + MED[med].ozel.ad : BIRLIK_AD[tur][k - 1];

// ---------- binalar
// a: açıldığı merkez seviyesi, ag: maliyet ağırlıkları [y,k,t,a], sr: süre ağırlığı, g: guc ağırlığı
export const BINA = {
  merkez: { ad: 'Şehir Merkezi', a: 1, ag: [2.6, 2.6, 1.2, 0], sr: 1, g: 4, acik: 'Krallığının kalbi. Yükseldikçe yeni binalar, daha büyük ordular ve yeni çağlar açılır.' },
  sur: { ad: 'Sur', a: 1, ag: [1.0, 1.2, 1.6, 0], sr: .55, g: 2, acik: 'Şehrini baskınlardan korur, garnizona savunma verir.' },
  ciftlik1: { ad: 'Çiftlik', tip: 'ciftlik', a: 1, ag: [.3, .8, 0, 0], sr: .28, g: 1, acik: 'Yiyecek üretir.' }, kereste1: { ad: 'Kereste Kampı', tip: 'kereste', a: 1, ag: [.8, .3, 0, 0], sr: .28, g: 1, acik: 'Kereste üretir.' },
  kisla: { ad: 'Piyade Kışlası', a: 1, ag: [.9, 1.1, .3, 0], sr: .42, g: 1.6, acik: 'Piyade eğitir. Piyade süvariye karşı üstündür.' },
  izci: { ad: 'İzci Karargâhı', a: 1, ag: [.6, .8, .2, 0], sr: .32, g: 1, acik: 'İzciler sisi dağıtır, köyleri ve mağaraları araştırır.' },
  han: { ad: 'Han', a: 2, ag: [.8, .8, .2, 0], sr: .3, g: 1, acik: 'Kumandanların uğrak yeri. Anahtarlarla sandık aç, yeni kumandanlar topla.' },
  hastane1: { ad: 'Şifahane', tip: 'hastane', a: 2, ag: [.7, .8, .4, 0], sr: .36, g: 1.2, acik: 'Ağır yaralı askerleri iyileştirir. Kapasite dolarsa askerler kaybedilir.' },
  okcu: { ad: 'Okçu Talimgâhı', a: 2, ag: [.9, 1.1, .3, 0], sr: .42, g: 1.6, acik: 'Okçu eğitir. Okçu piyadeye karşı üstündür.' },
  depo: { ad: 'Ambar', a: 2, ag: [.6, 1.0, .4, 0], sr: .32, g: 1, acik: 'Kaynaklarının bir kısmını yağmadan korur.' },
  ciftlik2: { ad: 'Çiftlik', tip: 'ciftlik', a: 3, ag: [.3, .8, 0, 0], sr: .28, g: 1, acik: 'Yiyecek üretir.' }, ahir: { ad: 'Süvari Ahırı', a: 3, ag: [1.1, .9, .3, 0], sr: .42, g: 1.6, acik: 'Süvari eğitir. Süvari okçuya karşı üstündür.' },
  tas1: { ad: 'Taş Ocağı', tip: 'tas', a: 3, ag: [.7, .7, 0, 0], sr: .28, g: 1, acik: 'Taş üretir.' }, ittifak: { ad: 'İttifak Konağı', a: 3, ag: [.9, .9, .5, 0], sr: .36, g: 1.2, acik: 'İttifak kur, yardım iste, toplu sefer düzenle.' },
  gozcu: { ad: 'Gözcü Kulesi', a: 3, ag: [.6, .8, .7, 0], sr: .34, g: 1.2, acik: 'Yaklaşan orduları haber verir, baskıncılara ok yağdırır.' },
  akademi: { ad: 'Akademi', a: 4, ag: [1.2, 1.3, .7, 0], sr: .5, g: 2, acik: 'Ekonomi ve askeri teknolojileri araştırır.' }, kereste2: { ad: 'Kereste Kampı', tip: 'kereste', a: 4, ag: [.8, .3, 0, 0], sr: .28, g: 1, acik: 'Kereste üretir.' },
  insaat: { ad: 'Mimar Ocağı', a: 4, ag: [.7, 1.1, .5, 0], sr: .36, g: 1, acik: 'İnşaat hızını artırır.' }, pazar: { ad: 'Çarşı', a: 5, ag: [.8, 1.0, .5, 0], sr: .34, g: 1, acik: 'Gezgin tüccar her gün yeni mallar getirir.' },
  kusatma: { ad: 'Kuşatma Atölyesi', a: 5, ag: [.8, 1.3, .7, 0], sr: .42, g: 1.6, acik: 'Kuşatma araçları üretir. Surlara ve geçitlere karşı etkili, yükü boldur.' }, demirci: { ad: 'Demirci', a: 6, ag: [.9, 1.0, .9, 0], sr: .4, g: 1.4, acik: 'Kumandanların için ekipman döver.' },
  altin1: { ad: 'Altın Madeni', tip: 'altin', a: 7, ag: [1.0, 1.0, .6, 0], sr: .32, g: 1.2, acik: 'Altın üretir.' }, tas2: { ad: 'Taş Ocağı', tip: 'tas', a: 7, ag: [.7, .7, 0, 0], sr: .28, g: 1, acik: 'Taş üretir.' },
  anit: { ad: 'Anıt', a: 8, ag: [.9, .9, 1.2, 0], sr: .4, g: 1.6, acik: 'Çağın Kroniği burada yazılır. Yükseldikçe tüm birliklere saldırı verir.' }, hastane2: { ad: 'Şifahane', tip: 'hastane', a: 8, ag: [.7, .8, .4, 0], sr: .36, g: 1.2, acik: 'Ağır yaralı askerleri iyileştirir.' },
  kale: { ad: 'Kale', a: 9, ag: [1.2, 1.2, 1.4, .3], sr: .5, g: 2.4, acik: 'Toplu sefer kapasiteni ve ordularının gücünü artırır.' }, altin2: { ad: 'Altın Madeni', tip: 'altin', a: 11, ag: [1.0, 1.0, .6, 0], sr: .32, g: 1.2, acik: 'Altın üretir.' },
};
for (const k in BINA) BINA[k].tip ??= k;
export const MAKS_SV = 25;
const SURE = [0, 3, 6, 14, 30, 60, 120, 210, 330, 480, 720, 1000, 1400, 1900, 2600, 3500, 4600, 6000, 7800, 10000, 13000, 16500, 20500, 25500, 31500, 38500];
export const insaSure = (id, sv) => Math.max(2, Math.round(SURE[sv] * BINA[id].sr));
const yuv = x => { const b = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, x))) - 1)); return Math.round(x / b) * b; };
export const insaBedel = (id, sv) => { const c = 260 * Math.pow(1.44, Math.min(sv, 10) - 1) * Math.pow(1.33, Math.max(0, sv - 10)) * (sv === 1 ? .4 : 1); return BINA[id].ag.map(w => yuv(w * c)); };
export const binaGuc = (id, sv) => Math.round(BINA[id].g * 12 * Math.pow(sv, 1.75));
export const uretim = sv => sv ? Math.round(1500 * Math.pow(1.235, sv - 1)) : 0; // saatte
export const uretimDepo = sv => uretim(sv) * 8;
export const korunan = sv => Math.round(5000 * Math.pow(1.36, sv));
export const hastaneKap = sv => sv ? Math.round(120 + 90 * Math.pow(sv, 1.45)) : 0;
export const egitimKap = sv => Math.round(40 + 32 * Math.pow(sv, 1.32));
export const yuruyusKap = sv => Math.round(260 + 190 * Math.pow(sv, 1.42));
export const orduSayisi = sv => sv >= 18 ? 5 : sv >= 13 ? 4 : sv >= 7 ? 3 : sv >= 3 ? 2 : 1;
export const seferKap = sv => sv ? Math.round(4000 + 2600 * Math.pow(sv, 1.35)) : 3000;
export const CAG = [['Taş Çağı', 1], ['Tunç Çağı', 4], ['Demir Çağı', 9], ['Orta Çağ', 15], ['İmparatorluk Çağı', 21]];
export const cag = sv => { let i = 0; while (i < 4 && sv >= CAG[i + 1][1]) i++; return i; };
export const merkezKademe = sv => sv >= 15 ? 3 : sv >= 6 ? 2 : 1;
/** merkez yükseltme önkoşulları */
export function insaKosul(id, sv) {
  const K = [];
  if (id === 'merkez') {
    if (sv >= 2) K.push(['sur', sv - 1]);
    const es = { 3: ['kisla', 2], 4: ['okcu', 3], 5: ['akademi', 1], 6: ['akademi', 4], 7: ['hastane1', 6], 8: ['akademi', 6], 9: ['depo', 8], 10: ['ahir', 9], 11: ['akademi', 10], 12: ['kale', 9], 13: ['ittifak', 12], 14: ['kisla', 13], 15: ['akademi', 14], 16: ['okcu', 15], 17: ['anit', 15], 18: ['akademi', 17], 19: ['kale', 18], 20: ['ahir', 19], 21: ['akademi', 20], 22: ['hastane1', 21], 23: ['kale', 22], 24: ['anit', 23], 25: ['akademi', 24] }[sv];
    if (es) K.push(es);
  } else K.push(['merkez', Math.max(BINA[id].a, sv)]);
  return K;
}

// ---------- araştırma
// d: dal, x,y: ağaç konumu, m: maks, b: seviye başı bonus, ak: akademi seviyesi, on: önkoşul
const T_ = (d, ad, ik, x, y, m, b, ak, on = [], bd = 1) => ({ d, ad, ik, x, y, m, b, ak, on, bd });
export const BILIM = {
  sulama: T_('e', 'Sulama', 'yiyecek', 0, 0, 10, { 'uret.y': 3 }, 1), bicki: T_('e', 'Bıçkı', 'kereste', 0, 1, 10, { 'uret.k': 3 }, 1), duvarci: T_('e', 'Duvarcılık', 'insa', 0, 2, 10, { insaHiz: 2 }, 1),
  yontma: T_('e', 'Taş Yontma', 'tas', 1, 0, 10, { 'uret.t': 3 }, 3, [['sulama', 2]]), tekerlek: T_('e', 'Tekerlek', 'kusatma', 1, 1, 10, { yuk: 3 }, 3, [['bicki', 2]], 1.2), yazi: T_('e', 'Yazı', 'bilim', 1, 2, 10, { bilimHiz: 2 }, 4, [['duvarci', 2]], 1.3),
  orak: T_('e', 'Orak ve Tırpan', 'yiyecek', 2, 0, 10, { 'topla.y': 4 }, 5, [['yontma', 2]], 1.5), balta: T_('e', 'Çelik Balta', 'kereste', 2, 1, 10, { 'topla.k': 4 }, 5, [['tekerlek', 3]], 1.5), sikke: T_('e', 'Sikke', 'altin', 2, 2, 10, { 'uret.a': 4 }, 7, [['yazi', 3]], 1.7),
  kazma: T_('e', 'Maden Kazması', 'tas', 3, 0, 10, { 'topla.t': 4, 'topla.a': 4 }, 9, [['orak', 4]], 2.2), lonca: T_('e', 'Lonca', 'insa', 3, 1, 10, { insaHiz: 3 }, 11, [['balta', 4]], 2.6), medrese: T_('e', 'Medrese', 'bilim', 3, 2, 10, { bilimHiz: 3 }, 12, [['sikke', 4]], 2.8),
  degirmen: T_('e', 'Su Değirmeni', 'yiyecek', 4, 0, 10, { 'uret.y': 4, 'uret.k': 4 }, 15, [['kazma', 5]], 3.6), muhendis: T_('e', 'Mühendislik', 'insa', 4, 1, 10, { insaHiz: 3, 'uret.t': 4 }, 17, [['lonca', 5]], 4), banka: T_('e', 'Bankerlik', 'altin', 4, 2, 10, { 'uret.a': 6, 'topla.a': 5 }, 19, [['medrese', 5]], 4.5),
  kilic: T_('a', 'Kılıç Ustalığı', 'piyade', 0, 0, 10, { 'piyade.saldiri': 1.5 }, 1), fletchet: T_('a', 'Yay Germe', 'okcu', 0, 1, 10, { 'okcu.saldiri': 1.5 }, 1), eyer: T_('a', 'Eyer ve Üzengi', 'suvari', 0, 2, 10, { 'suvari.saldiri': 1.5 }, 2),
  kalkan: T_('a', 'Kalkan Duvarı', 'savunma', 1, 0, 10, { 'piyade.savunma': 1.5 }, 4, [['kilic', 3]], 1.3), derizirh: T_('a', 'Deri Zırh', 'deri', 1, 1, 10, { 'okcu.savunma': 1.5 }, 4, [['fletchet', 3]], 1.3), nal: T_('a', 'Nal', 'demir', 1, 2, 10, { hiz: 1.5, 'suvari.savunma': 1 }, 5, [['eyer', 3]], 1.4),
  sifa: T_('a', 'Cerrahlık', 'sifa', 2, 0, 10, { sifaHiz: 5, 'piyade.can': 1 }, 6, [['kalkan', 3]], 1.8), lojistik: T_('a', 'Ordu Lojistiği', 'canta', 2, 1, 10, { yuruyus: 1.5 }, 8, [['derizirh', 4]], 2.2), takip: T_('a', 'İz Sürme', 'durbun', 2, 2, 10, { barbarH: 3, izciHiz: 4 }, 7, [['nal', 3]], 1.8),
  agirzirh: T_('a', 'Ağır Zırh', 'zirh', 3, 0, 10, { savunma: 1.5 }, 11, [['sifa', 4]], 2.8), talim: T_('a', 'Sürekli Talim', 'hiz_egitim', 3, 1, 10, { egitimHiz: 4 }, 10, [['lojistik', 4]], 2.6), taktik: T_('a', 'Savaş Taktikleri', 'harita', 3, 2, 10, { yetenekH: 2 }, 12, [['takip', 5]], 3),
  kademe4: T_('a', 'IV. Kademe Birlikler', 'guc', 4, 0, 1, { kademe4: 1 }, 14, [['agirzirh', 3], ['talim', 3]], 14), sancak: T_('a', 'Sancak Düzeni', 'ittifak', 4, 1, 10, { saldiri: 1.5 }, 15, [['talim', 5]], 3.8), kusatmasan: T_('a', 'Kuşatma Sanatı', 'kusatma', 4, 2, 10, { kusatmaH: 4, 'kusatma.saldiri': 3 }, 14, [['taktik', 4]], 3.4),
  kademe5: T_('a', 'V. Kademe Birlikler', 'tac', 5, 0, 1, { kademe5: 1 }, 20, [['kademe4', 1], ['sancak', 6]], 60), destan: T_('a', 'Destan', 'kupa', 5, 1, 10, { can: 2, yuruyus: 1 }, 19, [['sancak', 7]], 5.5),
};
export const bilimSure = (id, sv) => Math.round((25 + 40 * BILIM[id].ak) * BILIM[id].bd * Math.pow(1.38, sv - 1));
export const bilimBedel = (id, sv) => { const b = BILIM[id], c = 170 * Math.pow(1.27, b.ak) * b.bd * Math.pow(1.34, sv - 1); return [yuv(c), yuv(c * .9), b.d === 'e' ? yuv(c * .4) : 0, b.ak >= 7 ? yuv(c * .35) : 0]; };
export const bilimGuc = (id, sv) => Math.round(10 * BILIM[id].bd * Math.pow(sv, 1.4) * (1 + BILIM[id].ak * .18));
export const BONUS_AD = { 'uret.y': 'Yiyecek üretimi', 'uret.k': 'Kereste üretimi', 'uret.t': 'Taş üretimi', 'uret.a': 'Altın üretimi', 'topla.y': 'Yiyecek toplama hızı', 'topla.k': 'Kereste toplama hızı', 'topla.t': 'Taş toplama hızı', 'topla.a': 'Altın toplama hızı', topla: 'Toplama hızı', insaHiz: 'İnşaat hızı', bilimHiz: 'Araştırma hızı', egitimHiz: 'Eğitim hızı', sifaHiz: 'İyileştirme hızı', izciHiz: 'İzci hızı', yuk: 'Yük kapasitesi', yuruyus: 'Yürüyüş kapasitesi', hiz: 'Ordu hızı', saldiri: 'Birlik saldırısı', savunma: 'Birlik savunması', can: 'Birlik canı', yetenekH: 'Yetenek hasarı', normalH: 'Normal saldırı hasarı', karsiH: 'Karşı saldırı hasarı', azalt: 'Alınan hasar azalması', barbarH: 'Barbarlara hasar', kusatmaH: 'Şehir ve geçitlere hasar', garnizon: 'Garnizon gücü', ofke: 'Öfke kazanımı', iyilesme: 'İyileştirme etkisi', ap: 'Hareket puanı yenilenmesi', xp: 'Kumandan tecrübesi', kademe4: 'IV. kademeyi açar', kademe5: 'V. kademeyi açar' };
for (const t of TUR) for (const [s, a] of [['saldiri', 'saldırısı'], ['savunma', 'savunması'], ['can', 'canı']]) BONUS_AD[t + '.' + s] = TUR_AD[t] + ' ' + a;

// ---------- kumandanlar
export const NADIR = { 1: { ad: 'Gelişmiş', renk: '#4aa85a', heykel: 'heykel1' }, 2: { ad: 'Seçkin', renk: '#3f86d8', heykel: 'heykel2' }, 3: { ad: 'Destansı', renk: '#9a55d8', heykel: 'heykel3' }, 4: { ad: 'Efsanevi', renk: '#f0a52a', heykel: 'heykel4' } };
const L5 = (a, b) => Array.from({ length: 5 }, (_, i) => Math.round((a + (b - a) * i / 4) * 10) / 10);
// yetenek: A(ktif) h=hasar katsayısı, alan=hedef; P(asif) b=bonus; T(etik) p=olasılık
const A = (ad, h, o = {}) => ({ t: 'A', ad, h: h ? L5(...h) : null, ...o });
const P = (ad, b, o = {}) => ({ t: 'P', ad, b: Object.fromEntries(Object.entries(b).map(([k, v]) => [k, L5(...v)])), ...o });
const TT = (ad, p, o) => ({ t: 'T', ad, p, ...o });
const ef = (tip, k, s, ne) => ({ tip, k: Array.isArray(k) ? L5(...k) : L5(k, k), s, ne });
const KU = (ad, n, un, ag, med, y, uz, acik) => ({ ad, n, un, ag, med, y, uz, acik });
export const KUM = {
  fatih: KU('Fatih Sultan Mehmed', 4, 'Çağ Açan', ['liderlik', 'kusatma', 'yetenek'], 'osmanli', [A('Şahi Topları', [700, 1700], { alan: 3, et: [ef('zayiflat', [10, 25], 4, 'savunma')] }), P('Yedi Tepenin Fethi', { kusatmaH: [10, 40], saldiri: [2, 10] }), P('Cihan Devleti', { yuruyus: [4, 15], can: [2, 8] }), TT('Gemiler Karadan', .1, { olay: 'vurus', et: [ef('guclen', [10, 30], 3, 'saldiri'), ef('ofke', [30, 100])] })], { 'yetenekH': 12, alan: 5 }, 'Yirmi bir yaşında bir çağı kapatıp yenisini açan hükümdar. Kuşatmaların tartışmasız ustası.'),
  mete: KU('Mete Han', 4, 'Yirmi Altı Boyun Hanı', ['suvari', 'okcu', 'yetenek'], 'gokturk', [A('Islıklı Ok', [600, 1500], { et: [ef('isaret', [10, 30], 5)] }), P('Onlu Düzen', { 'suvari.saldiri': [5, 20], 'okcu.saldiri': [5, 20] }), P('Sahte Ricat', { hiz: [5, 15], azalt: [2, 8] }), TT('Bozkır Kuşatması', .1, { olay: 'vurus', h: L5(200, 600), et: [ef('yavas', 30, 3)] })], { saldiri: 12, ofke: 10 }, 'Bozkırın boylarını tek sancak altında topladı, onlu ordu düzenini kurdu.'),
  alparslan: KU('Sultan Alparslan', 4, 'Anadolu\'nun Kapısını Açan', ['suvari', 'saldiri', 'liderlik'], 'gokturk', [A('Hilal Taktiği', [800, 1600], { alan: 2, et: [ef('zayiflat', [10, 30], 5, 'savunma')] }), P('Beyaz Kefen', { 'suvari.saldiri': [6, 25], 'suvari.can': [4, 15] }), P('Malazgirt Ruhu', { normalH: [5, 20], hiz: [3, 12] }), TT('Aslan Yürek', .1, { olay: 'vurus', h: L5(300, 700), et: [ef('iyiles', [100, 400])] })], { 'suvari.saldiri': 20, azalt: 6 }, 'Malazgirt\'te beyazlar giyip ordusunun önünde yürüyen Selçuklu sultanı.'),
  selahaddin: KU('Selahaddin Eyyubi', 4, 'Doğunun Kartalı', ['suvari', 'savunma', 'destek'], 'memluk', [A('Hittin Fırtınası', [600, 1400], { et: [ef('zayiflat', [10, 30], 5, 'saldiri'), ef('yavas', 30, 5)] }), P('Cömert Sultan', { iyilesme: [10, 40], 'suvari.can': [5, 20] }), P('Çöl Seferi', { 'suvari.savunma': [6, 25], hiz: [3, 10] }), TT('Merhamet', .1, { olay: 'vurulma', et: [ef('kalkan', [300, 900], 4)] })], { can: 12, azalt: 8 }, 'Düşmanlarının bile saygı duyduğu, adaletiyle anılan sultan.'),
  sezar: KU('Jül Sezar', 4, 'Rubikon\'u Geçen', ['liderlik', 'piyade', 'saldiri'], 'roma', [A('Geldim, Gördüm, Yendim', null, { et: [ef('guclen', [15, 40], 6, 'saldiri'), ef('kalkan', [500, 1400], 6)] }), P('Lejyonların Efendisi', { yuruyus: [5, 20] }), P('Kuşatma Hattı', { 'piyade.saldiri': [5, 20], barbarH: [5, 25] }), TT('Zar Atıldı', .1, { olay: 'vurus', h: L5(300, 900) })], { saldiri: 14, yuruyus: 5 }, 'Galya\'yı fetheden, Roma\'nın kaderini değiştiren komutan.'),
  cengiz: KU('Cengiz Han', 4, 'Göğün Kırbacı', ['suvari', 'yetenek', 'hareket'], 'gokturk', [A('Ok Yağmuru', [900, 2000]), P('Yasa', { yetenekH: [6, 25] }), P('Bozkır Rüzgârı', { hiz: [6, 25], 'suvari.saldiri': [4, 15] }), TT('Dur Durak Yok', .5, { olay: 'yetenek', h: L5(300, 900), et: [ef('ofke', [50, 200])] })], { yetenekH: 15, 'suvari.can': 10 }, 'Tarihin en geniş kara imparatorluğunun kurucusu.'),
  tomris: KU('Tomris Hatun', 4, 'Bozkırın Ana Kraliçesi', ['okcu', 'yetenek', 'saldiri'], 'gokturk', [A('Kan Tası', null, { et: [ef('zehir', [300, 800], 5)], ek: 'Zehir üst üste biner.' }), P('Massaget Okçuları', { 'okcu.saldiri': [6, 25], 'okcu.savunma': [3, 12] }), P('Tuzak Kampı', { 'okcu.can': [4, 15], azalt: [2, 8] }), TT('Öfkeli Ana', .12, { olay: 'vurus', h: L5(250, 750), et: [ef('zayiflat', [10, 25], 3, 'saldiri')] })], { 'okcu.saldiri': 20, yetenekH: 8 }, 'Pers kralı Kiros\'u yenen Saka hükümdarı.'),
  timur: KU('Emir Timur', 4, 'Demir Bilek', ['okcu', 'kusatma', 'liderlik'], 'cin', [A('Fil Hücumu', [700, 1800], { alan: 3 }), P('Semerkant Ustaları', { 'okcu.saldiri': [5, 20], kusatmaH: [8, 30] }), P('Demir Disiplin', { savunma: [4, 15], yuruyus: [2, 10] }), TT('Satranç Ustası', .1, { olay: 'vurulma', h: L5(400, 1000) })], { saldiri: 10, karsiH: 15 }, 'Semerkant\'ı dünyanın incisi yapan, yenilgi bilmeyen emir.'),
  barbaros: KU('Barbaros Hayreddin', 3, 'Akdeniz\'in Kızıl Sakalı', ['liderlik', 'savunma', 'yetenek'], 'osmanli', [A('Preveze Bordası', [500, 1200], { alan: 3 }), P('Kaptan-ı Derya', { yuruyus: [3, 12], can: [2, 8] }), P('Rüzgârı Arkana Al', { hiz: [4, 15] }), TT('Rampa!', .1, { olay: 'vurus', h: L5(200, 600) })], { yuruyus: 5, yetenekH: 8 }, 'Akdeniz\'i bir Türk gölüne çeviren kaptan-ı derya.'),
  suntzu: KU('Sun Tzu', 3, 'Savaş Sanatının Yazarı', ['piyade', 'yetenek', 'destek'], 'cin', [A('Kendini Bil, Düşmanı Bil', [500, 1300], { alan: 4, et: [ef('ofke', [50, 100])] }), P('Savaş Sanatı', { yetenekH: [4, 16] }), P('Sudan Hafif', { 'piyade.can': [4, 16], 'piyade.savunma': [3, 12] }), TT('Hile Savaşın Özüdür', .5, { olay: 'yetenek', et: [ef('guclen', [5, 20], 5, 'yetenekH')] })], { ofke: 12, 'piyade.saldiri': 8 }, 'İki bin beş yüz yıldır okunan Savaş Sanatı kitabının yazarı.'),
  jan: KU('Jeanne d\'Arc', 3, 'Orléans\'ın Kızı', ['destek', 'liderlik', 'savunma'], 'frenk', [A('Kutsal Sancak', null, { et: [ef('guclen', [10, 30], 5, 'saldiri'), ef('guclen', [10, 30], 5, 'savunma'), ef('iyiles', [300, 800])] }), P('Umudun Sesi', { can: [3, 12] }), P('Köylü Kızı', { topla: [5, 25], yuk: [5, 20] }), TT('Yılmaz İnanç', .1, { olay: 'vurulma', et: [ef('iyiles', [200, 600])] })], { savunma: 10, iyilesme: 20 }, 'On yedi yaşında bir orduya umut veren köylü kızı.'),
  baybars: KU('Sultan Baybars', 3, 'Aynicalut Panteri', ['suvari', 'saldiri', 'yetenek'], 'memluk', [A('Panter Pençesi', [600, 1200], { alan: 3, et: [ef('yavas', 30, 3)] }), P('Memlük Terbiyesi', { 'suvari.saldiri': [4, 18] }), P('Kale Yıkan', { kusatmaH: [6, 25] }), TT('Pusu', .1, { olay: 'vurus', h: L5(250, 700) })], { yetenekH: 10, 'suvari.saldiri': 8 }, 'Moğol ilerleyişini durduran Memlük sultanı.'),
  kursad: KU('Kürşad', 3, 'Kırk Çerinin Başı', ['piyade', 'saldiri', 'hareket'], 'gokturk', [A('Saray Baskını', [700, 1500]), P('Kırk Yiğit', { 'piyade.saldiri': [5, 20] }), P('Hürriyet Ateşi', { normalH: [4, 15], hiz: [3, 12] }), TT('Son Nefese Dek', .12, { olay: 'vurulma', et: [ef('guclen', [10, 35], 4, 'saldiri')] })], { 'piyade.saldiri': 12, karsiH: 12 }, 'Kırk yiğidiyle bir imparatorluğa baş kaldıran bozkır kahramanı.'),
  ragnar: KU('Ragnar', 3, 'Kuzey Denizlerinin Kurdu', ['piyade', 'saldiri', 'toplama'], 'viking', [A('Balta Fırtınası', [500, 1300], { alan: 2, et: [ef('zehir', [100, 300], 3)] }), P('Yağma Günü', { yuk: [10, 40], kusatmaH: [5, 20] }), P('Berserker Kanı', { 'piyade.saldiri': [4, 16], normalH: [3, 12] }), TT('Odin\'in Kuzgunları', .1, { olay: 'vurus', h: L5(200, 700) })], { 'piyade.can': 12, saldiri: 6 }, 'Sagalara konu olan efsanevi kuzey savaşçısı.'),
  sinan: KU('Mimar Sinan', 3, 'Taşa Can Veren', ['toplama', 'savunma', 'destek'], 'osmanli', [A('Dört Ayak Üstünde', null, { et: [ef('kalkan', [600, 1600], 6)] }), P('Koca Usta', { insaHiz: [2, 8], topla: [5, 25] }, { sehir: true, ek: 'İnşaat hızı bonusu her zaman geçerlidir.' }), P('Su Kemerleri', { 'topla.t': [10, 40], yuk: [5, 25] }), P('Sağlam Temel', { savunma: [4, 15], garnizon: [5, 20] })], { insaHiz: 4, savunma: 8 }, 'Dört yüze yakın eserin mimarı. Taş onun elinde konuşurdu.'),
  kleopatra: KU('Kleopatra', 3, 'Nil\'in Son Kraliçesi', ['toplama', 'destek', 'savunma'], 'memluk', [A('Nil\'in Büyüsü', null, { et: [ef('zayiflat', [15, 40], 4, 'saldiri'), ef('iyiles', [200, 700])] }), P('İskenderiye Hazinesi', { 'topla.a': [10, 40], 'topla.t': [8, 30] }), P('Dokuz Dil', { topla: [5, 25] }), P('Kraliyet Kervanı', { yuk: [10, 40], hiz: [3, 12] })], { topla: 15, azalt: 6 }, 'Dokuz dil bilen, zekâsıyla imparatorlukları etkileyen kraliçe.'),
  richard: KU('Aslan Yürekli Richard', 3, 'Haçlı Aslanı', ['piyade', 'savunma', 'garnizon'], 'frenk', [A('Aslan Kükremesi', [300, 800], { alan: 3, et: [ef('iyiles', [300, 1000])] }), P('Demir Duvar', { 'piyade.savunma': [5, 20], azalt: [2, 8] }), P('Kale Beyi', { garnizon: [8, 30], 'piyade.can': [4, 15] }), TT('Boyun Eğmez', .1, { olay: 'vurulma', et: [ef('zayiflat', [10, 30], 4, 'saldiri')] })], { can: 10, iyilesme: 20 }, 'Hayatının çoğunu savaş meydanında geçiren İngiliz kralı.'),
  attila: KU('Attila', 3, 'Tanrının Kırbacı', ['suvari', 'saldiri', 'kusatma'], 'gokturk', [A('Hun Hücumu', [700, 1500], { et: [ef('zayiflat', [10, 25], 4, 'savunma')] }), P('Titreyen Avrupa', { normalH: [5, 20] }), P('Sefer Atları', { 'suvari.saldiri': [4, 16], kusatmaH: [6, 25] }), TT('Mars\'ın Kılıcı', .1, { olay: 'vurus', et: [ef('guclen', [15, 40], 3, 'saldiri')] })], { 'suvari.saldiri': 12, normalH: 8 }, 'Roma\'yı titreten Hun hükümdarı.'),
  pirireis: KU('Piri Reis', 2, 'Haritaların Efendisi', ['toplama', 'hareket', 'destek'], 'osmanli', [A('Pusula', null, { et: [ef('guclen', [15, 40], 6, 'hiz'), ef('iyiles', [100, 400])] }), P('Dünya Haritası', { izciHiz: [10, 50], xp: [3, 12] }, { sehir: true, ek: 'İzci hızı bonusu her zaman geçerlidir.' }), P('Kitab-ı Bahriye', { topla: [4, 18], 'topla.y': [4, 20] }), P('Dolu Ambarlar', { yuk: [8, 35] })], { topla: 10, hiz: 8 }, '1513\'te çizdiği dünya haritasıyla ünlü denizci ve haritacı.'),
  hannibal: KU('Hannibal Barca', 2, 'Alpleri Aşan', ['liderlik', 'saldiri', 'hareket'], 'roma', [A('Cannae Kıskacı', [400, 1000], { alan: 2, et: [ef('zayiflat', [5, 20], 3, 'savunma')] }), P('Alpleri Aşmak', { hiz: [4, 15] }), P('Karma Ordu', { saldiri: [2, 9], savunma: [2, 9] }), TT('Savaş Filleri', .1, { olay: 'vurus', h: L5(150, 500) })], { saldiri: 6, yuruyus: 4 }, 'Filleriyle Alpleri aşıp Roma\'nın kapısına dayanan Kartacalı.'),
  evliya: KU('Evliya Çelebi', 2, 'Seyyah-ı Âlem', ['toplama', 'hareket', 'destek'], 'osmanli', [A('Şu Garip Hikâye', null, { et: [ef('ofke', [50, 200]), ef('guclen', [10, 25], 5, 'savunma')] }), P('Seyahatname', { xp: [5, 20], hiz: [3, 12] }), P('Bereketli Yollar', { 'topla.y': [6, 25], 'topla.k': [6, 25] }), P('Heybesi Dolu', { yuk: [8, 35] })], { topla: 12, xp: 10 }, 'Kırk yıldan uzun süre gezen, gördüğünü on cilt yazan seyyah.'),
  malkoc: KU('Malkoçoğlu Bali Bey', 2, 'Akıncıların Serdarı', ['suvari', 'baris', 'saldiri'], 'osmanli', [A('Akıncı Hücumu', [500, 1100]), P('Serhat Kurdu', { barbarH: [6, 25], 'suvari.saldiri': [3, 12] }), P('Yel Gibi', { hiz: [4, 16] }), P('Gaza Ruhu', { ap: [4, 15], xp: [3, 12] })], { barbarH: 10, 'suvari.saldiri': 8 }, 'Serhat boylarının korkusuz akıncı beyi.'),
  boudica: KU('Boudica', 2, 'İsyan Ateşi', ['piyade', 'baris', 'yetenek'], 'viking', [A('Savaş Arabası', [450, 1050], { et: [ef('iyiles', [100, 400])] }), P('Kabilelerin Öfkesi', { ofke: [3, 12], barbarH: [5, 20] }), P('Ormanın Kızı', { 'piyade.saldiri': [3, 12] }), TT('İntikam', .1, { olay: 'vurulma', h: L5(150, 450) })], { yetenekH: 8, 'piyade.can': 8 }, 'Roma\'ya karşı kabileleri ayaklandıran savaşçı kraliçe.'),
  koroglu: KU('Köroğlu', 2, 'Çamlıbel\'in Beyi', ['okcu', 'baris', 'hareket'], 'memluk', [A('Tüfek İcat Oldu', [500, 1100]), P('Kırat', { hiz: [5, 18] }), P('Dağların Hâkimi', { 'okcu.saldiri': [4, 14], barbarH: [4, 18] }), TT('Koçaklama', .1, { olay: 'vurus', et: [ef('guclen', [8, 25], 4, 'saldiri')] })], { 'okcu.saldiri': 10, hiz: 6 }, 'Bolu Beyi\'ne başkaldıran, türkülerde yaşayan halk kahramanı.'),
  zeynep: KU('Avcı Zeynep', 1, 'Keskin Göz', ['okcu', 'baris', 'toplama'], 'osmanli', [A('Çift Ok', [350, 800]), P('Keskin Göz', { 'okcu.saldiri': [2, 10] }), P('Orman Bilgisi', { 'topla.k': [5, 20] }), P('İz Süren', { barbarH: [3, 14] })], { 'okcu.saldiri': 6 }, 'Dağ köylerinin en iyi okçusu.'),
  demir: KU('Demir', 1, 'Şehir Muhafızı', ['piyade', 'garnizon', 'savunma'], 'frenk', [A('Kalkan Darbesi', [300, 700], { et: [ef('kalkan', [100, 400], 4)] }), P('Nöbette', { 'piyade.savunma': [2, 10] }), P('Surların Bekçisi', { garnizon: [4, 16] }), P('Dayanıklı', { 'piyade.can': [2, 10] })], { 'piyade.savunma': 6 }, 'Yirmi yıldır aynı kapıyı bekleyen sadık muhafız.'),
  batu: KU('Batu', 1, 'Bozkır Atlısı', ['suvari', 'hareket', 'baris'], 'gokturk', [A('Dörtnal', [350, 800]), P('At Sırtında Doğan', { 'suvari.saldiri': [2, 10] }), P('Bozkır Çocuğu', { hiz: [3, 14] }), P('Kurt Avcısı', { barbarH: [3, 14] })], { 'suvari.saldiri': 6 }, 'Yürümeden önce ata binmeyi öğrenmiş genç atlı.'),
  lin: KU('Lin', 1, 'Mızrak Ustası', ['piyade', 'baris', 'yetenek'], 'cin', [A('Turna Dansı', [350, 800]), P('Uzun Mızrak', { 'piyade.saldiri': [2, 10] }), P('Dağ Manastırı', { yetenekH: [2, 9] }), P('Yol Koruyucu', { barbarH: [3, 14] })], { yetenekH: 6 }, 'Dağ manastırında yetişmiş mızrak ustası.'),
};
export const HEYKEL_AC = { 1: 5, 2: 10, 3: 10, 4: 10 }; // çağırma bedeli
export const KUM_MAKS = 60;
export const xpGerek = sv => Math.round(120 * Math.pow(sv, 1.72));
export const yildizGerek = y => [0, 2, 5, 10, 20, 40][y] ?? 99; // y -> y+1 yıldız taşı
export const yetenekBedel = (n, top) => Math.round((n === 4 ? 6 : n === 3 ? 5 : 4) + top * (n === 4 ? 1.6 : 1.2)); // heykel
export const kumGuc = (n, sv, yt) => Math.round(sv * sv * (1.2 + n * .55) + yt * 45 * n);

// ---------- yetenek ağaçları
const N_ = (ad, b, m = 5, g = 0) => ({ ad, b, m, g });
export const AGAC = {
  piyade: { ad: 'Piyade', ik: 'piyade', d: [N_('Keskin Kılıç', { 'piyade.saldiri': 1 }), N_('Sağlam Duruş', { 'piyade.savunma': 1 }), N_('Uzun Yürüyüş', { hiz: 1.5 }, 3, 5), N_('Demir Beden', { 'piyade.can': 1.2 }, 5, 5), N_('Kalkan Duvarı', { azalt: .8 }, 3, 12), N_('Piyadenin Şahı', { 'piyade.saldiri': 4, 'piyade.can': 4 }, 1, 18)] },
  okcu: { ad: 'Okçu', ik: 'okcu', d: [N_('Gergin Kiriş', { 'okcu.saldiri': 1 }), N_('Hafif Adım', { 'okcu.savunma': 1 }), N_('Uzun Menzil', { normalH: 1.5 }, 3, 5), N_('Usta Nişancı', { 'okcu.saldiri': 1.2 }, 5, 5), N_('Zehirli Uç', { yetenekH: 1.5 }, 3, 12), N_('Okların Efendisi', { 'okcu.saldiri': 5, 'okcu.can': 3 }, 1, 18)] },
  suvari: { ad: 'Süvari', ik: 'suvari', d: [N_('Mızrak Hücumu', { 'suvari.saldiri': 1 }), N_('Çelik Nal', { hiz: 1.5 }), N_('Zırhlı Atlar', { 'suvari.savunma': 1.2 }, 5, 5), N_('Yıldırım Baskın', { normalH: 1.5 }, 3, 5), N_('Kana Susamış', { 'suvari.saldiri': 1.5 }, 3, 12), N_('Süvari Serdarı', { 'suvari.saldiri': 4, 'suvari.can': 4 }, 1, 18)] },
  liderlik: { ad: 'Liderlik', ik: 'ittifak', d: [N_('İlham', { saldiri: .7 }), N_('Sancaktar', { yuruyus: 1 }), N_('Birlik Ruhu', { savunma: .8 }, 5, 5), N_('Uyum', { can: .8 }, 5, 5), N_('Moral', { ofke: 2 }, 3, 12), N_('Büyük Komutan', { yuruyus: 5, saldiri: 2 }, 1, 18)] },
  yetenek: { ad: 'Yetenek', ik: 'yildiz', d: [N_('Hiddet', { ofke: 1 }), N_('Yakıcı Güç', { yetenekH: 1.2 }), N_('Odaklanma', { yetenekH: 1.2 }, 5, 5), N_('Savaş Sarhoşluğu', { ofke: 1.5 }, 5, 5), N_('Kusursuz Vuruş', { yetenekH: 2 }, 3, 12), N_('Yetenek Üstadı', { yetenekH: 6, ofke: 3 }, 1, 18)] },
  saldiri: { ad: 'Saldırı', ik: 'saldiri', d: [N_('Taarruz', { saldiri: .8 }), N_('İlk Vuruş', { normalH: 1 }), N_('Baskı', { normalH: 1.2 }, 5, 5), N_('Kararlılık', { can: .8 }, 5, 5), N_('Acımasız', { saldiri: 1.2 }, 3, 12), N_('Yok Edici', { normalH: 6, saldiri: 2 }, 1, 18)] },
  savunma: { ad: 'Savunma', ik: 'savunma', d: [N_('Metanet', { savunma: .9 }), N_('Dayanıklılık', { can: .9 }), N_('Karşı Hamle', { karsiH: 2 }, 5, 5), N_('Ağır Zırh', { savunma: 1 }, 5, 5), N_('Sarsılmaz', { azalt: 1 }, 3, 12), N_('Yıkılmaz Kale', { azalt: 4, karsiH: 5 }, 1, 18)] },
  destek: { ad: 'Destek', ik: 'yardim', d: [N_('Şifacı Eller', { iyilesme: 3 }), N_('Koruma', { savunma: .8 }), N_('Yardımlaşma', { ofke: 1.2 }, 5, 5), N_('Yaşam Suyu', { can: 1 }, 5, 5), N_('Teselli', { iyilesme: 5 }, 3, 12), N_('Koruyucu Melek', { iyilesme: 10, azalt: 3 }, 1, 18)] },
  toplama: { ad: 'Toplama', ik: 'canta', d: [N_('Hızlı Hasat', { topla: 2 }), N_('Geniş Heybe', { yuk: 3 }), N_('Zengin Damar', { 'topla.t': 3, 'topla.a': 3 }, 5, 5), N_('Bereket', { 'topla.y': 3, 'topla.k': 3 }, 5, 5), N_('Kervan', { yuk: 5 }, 3, 12), N_('Hazine Avcısı', { topla: 10, yuk: 10 }, 1, 18)] },
  hareket: { ad: 'Hareket', ik: 'ap', d: [N_('Hafif Yük', { hiz: 1.2 }), N_('Keşif Kolu', { savunma: .7 }), N_('Rüzgâr Gibi', { hiz: 1.5 }, 5, 5), N_('Çevik Savaş', { azalt: .6 }, 5, 5), N_('Vur Kaç', { saldiri: 1 }, 3, 12), N_('Yıldırım', { hiz: 8, normalH: 3 }, 1, 18)] },
  baris: { ad: 'Barış', ik: 'kalkan', d: [N_('Barbar Avcısı', { barbarH: 2 }), N_('Tecrübe', { xp: 2 }), N_('Az Yorulan', { ap: 1.5 }, 5, 5), N_('Kamp Yıkan', { barbarH: 3 }, 5, 5), N_('Bilge Komutan', { xp: 4 }, 3, 12), N_('Düzenin Bekçisi', { barbarH: 10, xp: 6 }, 1, 18)] },
  kusatma: { ad: 'Fetih', ik: 'kusatma', d: [N_('Koçbaşı', { kusatmaH: 2 }), N_('Yağma', { yuk: 3 }), N_('Sur Delen', { kusatmaH: 3 }, 5, 5), N_('Fetih Arzusu', { saldiri: .9 }, 5, 5), N_('Kapı Kıran', { kusatmaH: 5 }, 3, 12), N_('Fatih', { kusatmaH: 10, yuruyus: 3 }, 1, 18)] },
  garnizon: { ad: 'Garnizon', ik: 'sehir', d: [N_('Tetikte', { garnizon: 2 }), N_('Kalın Surlar', { savunma: 1 }), N_('Ok Mazgalı', { karsiH: 2 }, 5, 5), N_('Erzak Deposu', { can: 1 }, 5, 5), N_('Teslim Olmaz', { garnizon: 4 }, 3, 12), N_('Son Kale', { garnizon: 10, azalt: 3 }, 1, 18)] },
};

// ---------- ekipman
export const YUVA = { silah: 'Silah', migfer: 'Miğfer', zirh: 'Zırh', bot: 'Çizme' };
export const TEMA = { piyade: { ad: ['Muhafız', 'Lejyon', 'Aslan', 'Yedi Tepe', 'Cihangir'] }, okcu: { ad: ['Avcı', 'Şahin', 'Turna', 'Zümrüdüanka', 'Gökok'] }, suvari: { ad: ['Akıncı', 'Bozkurt', 'Sipahi', 'Kartal', 'Yıldırım'] } };
export const EK_NADIR = ['Sıradan', 'Gelişmiş', 'Seçkin', 'Destansı', 'Efsanevi'];
export const EK_RENK = ['#9aa3ad', '#4aa85a', '#3f86d8', '#9a55d8', '#f0a52a'];
export const ekBonus = (y, t, n) => { const v = [2, 4, 7, 11, 17][n]; return { silah: { [t + '.saldiri']: v }, migfer: { [t + '.savunma']: v }, zirh: { [t + '.can']: v }, bot: { hiz: [1, 2, 4, 6, 9][n], [t + '.savunma']: Math.round(v / 2) } }[y]; };
export const MALZEME = { demir: 'Demir', deri: 'Deri', kemik: 'Kemik', abanoz: 'Abanoz' };
export const ekBedel = (y, n) => { const ana = { silah: 'demir', migfer: 'kemik', zirh: 'deri', bot: 'abanoz' }[y], q = [6, 14, 30, 64, 140][n]; const o = {}; for (const m in MALZEME) o[m] = Math.round(q * (m === ana ? 1 : .4)); return { mal: o, a: [400, 2500, 12000, 50000, 200000][n] }; };
export const ekAd = (y, t, n) => TEMA[t].ad[n] + ' ' + { silah: { piyade: 'Kılıcı', okcu: 'Yayı', suvari: 'Mızrağı' }[t], migfer: 'Miğferi', zirh: 'Zırhı', bot: 'Çizmesi' }[y];

// ---------- eşyalar
const dk = n => n >= 60 ? n / 60 + ' sa' : n + ' dk';
export const ESYA = {};
for (const [t, ad] of [['', 'Hızlandırma'], ['_insa', 'İnşaat Hızlandırma'], ['_bilim', 'Araştırma Hızlandırma'], ['_egitim', 'Eğitim Hızlandırma'], ['_sifa', 'Şifa Hızlandırma']]) for (const n of [1, 5, 15, 60, 480]) ESYA['hiz' + t + n] = { ad: `${dk(n)} ${ad}`, ik: 'hiz' + t, et: dk(n), tur: 'hiz', is: t.slice(1) || 'hepsi', dk: n, n: n >= 480 ? 4 : n >= 60 ? 3 : n >= 15 ? 2 : 1, acik: 'Süreyi kısaltır.' };
for (const [k, ad] of [['y', 'Yiyecek'], ['k', 'Kereste'], ['t', 'Taş'], ['a', 'Altın']]) for (const [i, n] of [[1, 1000], [2, 10000], [3, 50000], [4, 250000]]) ESYA['p' + k + i] = { ad: `${n >= 1000 ? n / 1000 + ' B' : n} ${ad}`, ik: KAY_IK[k], et: n / 1000 + 'B', tur: 'kaynak', kay: k, m: n, n: i, acik: `Açınca ${n.toLocaleString('tr')} ${ad.toLowerCase()} verir.` };
Object.assign(ESYA, {
  kitap1: { ad: 'Çırak Kitabı', ik: 'kitap1', tur: 'xp', xp: 250, n: 1, et: '250', acik: 'Bir kumandana 250 tecrübe.' }, kitap2: { ad: 'Kalfa Kitabı', ik: 'kitap2', tur: 'xp', xp: 1000, n: 2, et: '1B', acik: 'Bir kumandana 1.000 tecrübe.' }, kitap3: { ad: 'Usta Kitabı', ik: 'kitap3', tur: 'xp', xp: 5000, n: 3, et: '5B', acik: 'Bir kumandana 5.000 tecrübe.' }, kitap4: { ad: 'Bilge Kitabı', ik: 'kitap4', tur: 'xp', xp: 25000, n: 4, et: '25B', acik: 'Bir kumandana 25.000 tecrübe.' },
  yildiz: { ad: 'Yıldız Taşı', ik: 'yildiz', tur: 'pasif', n: 3, acik: 'Kumandanın yıldızını yükseltmek için gerekir.' },
  heykel3: { ad: 'Evrensel Destansı Heykel', ik: 'heykel3', tur: 'pasif', n: 3, acik: 'Sahip olduğun herhangi bir destansı ya da daha düşük kumandanın heykeli yerine geçer.' }, heykel4: { ad: 'Evrensel Efsanevi Heykel', ik: 'heykel4', tur: 'pasif', n: 4, acik: 'Sahip olduğun herhangi bir kumandanın heykeli yerine geçer.' },
  anahtar1: { ad: 'Gümüş Anahtar', ik: 'anahtar1', tur: 'pasif', n: 2, acik: 'Handa gümüş sandık açar.' }, anahtar2: { ad: 'Altın Anahtar', ik: 'anahtar2', tur: 'pasif', n: 4, acik: 'Handa altın sandık açar.' },
  kalkan8: { ad: '8 Saatlik Barış Sancağı', ik: 'kalkan', tur: 'kalkan', sa: 8, n: 3, et: '8 sa', acik: 'Şehrine kimse saldıramaz. Saldırırsan etkisi biter.' },
  isinlan: { ad: 'Göç Fermanı', ik: 'isinlanma', tur: 'isinlan', n: 4, acik: 'Şehrini haritada açık ve boş bir yere taşır. Haritada boş araziye dokun, "Şehri Taşı"yı seç.' },
  ap50: { ad: '50 Hareket Puanı', ik: 'ap', tur: 'ap', ap: 50, n: 2, et: '50', acik: 'Hareket puanı verir.' }, ap100: { ad: '100 Hareket Puanı', ik: 'ap', tur: 'ap', ap: 100, n: 3, et: '100', acik: 'Hareket puanı verir.' },
  gucS: { ad: 'Savaş Borusu', ik: 'saldiri', tur: 'guclen', ne: 'saldiri', o: 8, sa: 1, n: 3, et: '1 sa', acik: 'Bir saat boyunca tüm birlik saldırısı +%8.' }, gucD: { ad: 'Çelik İrade', ik: 'savunma', tur: 'guclen', ne: 'savunma', o: 8, sa: 1, n: 3, et: '1 sa', acik: 'Bir saat boyunca tüm birlik savunması +%8.' }, gucT: { ad: 'Bereket Duası', ik: 'canta', tur: 'guclen', ne: 'topla', o: 50, sa: 8, n: 3, et: '8 sa', acik: 'Sekiz saat boyunca toplama hızı +%50.' },
  demir: { ad: 'Demir', ik: 'demir', tur: 'pasif', n: 2, acik: 'Demircide kullanılır.' }, deri: { ad: 'Deri', ik: 'deri', tur: 'pasif', n: 2, acik: 'Demircide kullanılır.' }, kemik: { ad: 'Kemik', ik: 'kemik', tur: 'pasif', n: 2, acik: 'Demircide kullanılır.' }, abanoz: { ad: 'Abanoz', ik: 'abanoz', tur: 'pasif', n: 2, acik: 'Demircide kullanılır.' },
});
/** ödül biçimi: {y,k,t,a,e, <esyaId>:n, 'heykel:fatih':n, xp:..} */

// ---------- sandıklar
export const SANDIK = {
  gumus: { ad: 'Gümüş Sandık', ik: 'sandik1', anahtar: 'anahtar1', bedava: 3, bedavaSure: 1200, havuz: [[24, { hiz5: 1 }], [12, { hiz15: 1 }], [16, { py1: 3 }], [16, { pk1: 3 }], [10, { pt1: 2 }], [18, { kitap1: 2 }], [8, { kitap2: 1 }], [6, { yildiz: 1 }], [5, { demir: 2, deri: 2 }], [5, { kemik: 2, abanoz: 2 }], [24, 'h1'], [18, 'h2'], [4.5, 'h3'], [.8, 'h4']] },
  altin: { ad: 'Altın Sandık', ik: 'sandik2', anahtar: 'anahtar2', bedava: 1, bedavaSure: 79200, havuz: [[10, { hiz60: 1 }], [8, { py2: 2 }], [8, { pk2: 2 }], [10, { kitap2: 3 }], [8, { kitap3: 1 }], [10, { yildiz: 3 }], [5, { demir: 5, deri: 5, kemik: 5, abanoz: 5 }], [20, 'h2'], [24, 'h3'], [11, 'h4'], [4, 'k3'], [1.6, 'k4']] },
};
export const LORD_AD = ['Aybars', 'Umay', 'Kaya Bey', 'Börte', 'Sencer', 'Gülnar', 'Tuğrul', 'Marcus', 'Livia', 'Octavia', 'Brutus', 'Wei', 'Mei Ling', 'Zhao', 'Sigrid', 'Bjorn', 'Astrid', 'Erik', 'Zahir', 'Leyla', 'Kutuz', 'Şecer', 'Roland', 'Isolde', 'Gaston', 'Alaric', 'Temür', 'Bozan', 'Ece', 'Alpagut', 'Yağmur', 'Selin', 'Cassius', 'Freya', 'Hakon', 'Nadir', 'Ferah', 'Guinevere', 'Percival', 'İlteriş', 'Bengü', 'Saltuk', 'Nilüfer', 'Kılıç Arslan'];
export const ITTIFAK = [ // 0: oyuncunun bölgesi, oyuncu kurunca adı değişir
  { ad: 'Gök Sancak', kisa: 'GÖK', renk: '#2f7fd0' }, { ad: 'Kızıl Hançer', kisa: 'KZL', renk: '#c8402f' }, { ad: 'Altın Kum', kisa: 'KUM', renk: '#d9a02c' }, { ad: 'Buz Kartalı', kisa: 'BUZ', renk: '#7fb8d8' }, { ad: 'Bozkır Kurtları', kisa: 'KRT', renk: '#8a5fc0' }, { ad: 'Zümrüt Liman', kisa: 'ZMR', renk: '#2f9c6a' },
];
export const BOLGE_AD = ['Yeşil Yayla', 'Hazan Ormanları', 'Kızgın Kumlar', 'Buzul Eteği', 'Uçsuz Bozkır', 'Servili Kıyı', 'Bulutlu Yayla', 'Kadim Orman', 'Ejder Sırtı', 'Cihan Ovası'];
export const KUTSAL = { sunak: [{ ad: 'Bilgelik Sunağı', b: { bilimHiz: 5 } }, { ad: 'Usta Sunağı', b: { insaHiz: 5 } }, { ad: 'Bereket Sunağı', b: { topla: 10 } }, { ad: 'Şifa Sunağı', b: { sifaHiz: 15 } }, { ad: 'Rüzgâr Sunağı', b: { hiz: 5 } }, { ad: 'Talim Sunağı', b: { egitimHiz: 8 } }], tapinak: [{ ad: 'Savaş Tapınağı', b: { saldiri: 5 } }, { ad: 'Kalkan Tapınağı', b: { savunma: 5 } }, { ad: 'Yaşam Tapınağı', b: { can: 5 } }] };
export const ITT_BILIM = { yardim: { ad: 'Yardımlaşma', ik: 'yardim', m: 10, b: { insaHiz: 1, bilimHiz: 1 } }, hasat: { ad: 'Ortak Hasat', ik: 'canta', m: 10, b: { topla: 2 } }, sancak: { ad: 'Tek Sancak', ik: 'ittifak', m: 10, b: { saldiri: .8 } }, siper: { ad: 'Ortak Siper', ik: 'savunma', m: 10, b: { savunma: .8 } }, at: { ad: 'Posta Atları', ik: 'suvari', m: 10, b: { hiz: 1 } }, ambar: { ad: 'Büyük Ambar', ik: 'yiyecek', m: 10, b: { 'uret.y': 2, 'uret.k': 2, 'uret.t': 2, 'uret.a': 2 } } };
