import { SET, avgLv } from '../game/state.js';
import { evAt } from './yasam.js';
import { REIS, reisAdi } from './reisler.js';
// Düellocular. team: [tür, seviye, seçenek]. ai: 1 acemi, 2 usta, 3 bekçi
export const starters = ['kozkuzu', 'suvan', 'findicik'];
const LINE = { kozkuzu: ['kozkuzu', 'korkoc', 'volkoc'], suvan: ['suvan', 'dalvan', 'sahvan'], findicik: ['findicik', 'findayi', 'ulufindik'] };
const prey = { kozkuzu: 'findicik', findicik: 'suvan', suvan: 'kozkuzu' },
  foeOf = { kozkuzu: 'suvan', suvan: 'findicik', findicik: 'kozkuzu' };
/** Aras'ın yareni: ilk düelloda kolay, sonra denk */
export const arasSp = (st, k) => LINE[k === 0 ? prey[st] : prey[st]][k];
export const lineOf = st => LINE[st];
export const rivalOf = st => foeOf[st];
export const TR = {
  aras0: { n: 'Aras', m: 'rakip', ai: 1, team: st => [[arasSp(st, 0), 4]], pay: 80, win: 'Vay canına! Sen bu işe doğuştan yatkınsın.' },
  // Gelincik Ovası
  efe: {
    n: 'Minik Efe',
    m: 'cocuk1',
    ai: 1,
    team: [['gelincik', 4]],
    pay: 60,
    pre: "Benim Gelincik'im en hızlı! İnanmıyorsan gel dene!",
    win: 'Yaa... Ama en hızlı yine de o, tamam mı?',
    post: "Gelincik'im sana bakıp kuyruk salladı. Sevdi seni!",
  },
  cem: {
    n: 'Rüzgâr Cem',
    m: 'koylu2',
    ai: 1,
    team: [
      ['leylim', 6],
      ['gelincik', 6],
    ],
    pay: 90,
    pre: 'Rüzgâr durunca canım sıkıldı. Hadi biraz eser savuralım!',
    win: 'Oh, sanki biraz esti gibi!',
    post: 'Işığın çabuk biterse temel vuruşunu kullan; hem vurur hem ışık doldurur.',
  },
  elif: {
    n: 'Değirmenci Elif',
    m: 'koylu1',
    ai: 1,
    team: [
      ['kangalcik', 7],
      ['piril', 7],
    ],
    pay: 110,
    pre: 'Değirmenler dursa da ben durmam. Kollarını sıva bakalım!',
    win: 'Un ufak ettin bizi!',
    post: 'Üç değirmen de dönmeye başlasın, bütün köye ekmek benden.',
  },
  lale: {
    n: 'Lale',
    t: 'Ova Bekçisi',
    m: 'bekci1',
    ai: 2,
    boss: 1,
    team: [
      ['gelincik', 6],
      ['virnil', 7],
      ['gelinsah', 8, { boss: 0.9 }],
    ],
    pay: 400,
    win: 'Ne güzel... Yarenlerin sana güveniyor, ben de öyle.',
  },
  // Ak Teraslar
  temel: {
    n: 'Temel Reis',
    m: 'balikci',
    ai: 1,
    team: [
      ['hamsik', 11],
      ['hamsik', 11],
      ['hamsik', 12],
    ],
    pay: 160,
    pre: 'Üç hamsi bir tava eder mi, eder! Ama bunlar başka hamsi.',
    win: 'Uy! Horonu bozdun gitti!',
    post: "Hamsik'i olan aç kalmaz, canı da sıkılmaz.",
  },
  naz: {
    n: 'Dalgıç Naz',
    m: 'cocuk2',
    ai: 1,
    team: [
      ['karetta', 12],
      ['virnil', 12],
    ],
    pay: 170,
    pre: 'Nefesimi tam iki dakika tutabiliyorum! Sen ne kadar dayanırsın?',
    win: 'Hıh... Nefesim kesildi!',
    post: 'Havuzların en tepesinde bir şey parlıyordu, gördün mü?',
  },
  sis1: {
    n: 'Sis Çırağı',
    m: 'golge',
    ai: 1,
    team: [
      ['yarasis', 12],
      ['nazarcik', 13],
    ],
    pay: 190,
    pre: 'Loncanın işine burnunu sokma, ufaklık!',
    win: 'Tüh... Gece Hanım buna çok kızacak.',
    post: 'Aslında ben de karanlığı pek sevmem. Kimseye söyleme.',
  },
  aras1: {
    n: 'Aras',
    m: 'rakip',
    ai: 2,
    team: st => [
      ['leylim', 13],
      ['piril', 13],
      [arasSp(st, 1), 15],
    ],
    pay: 300,
    win: 'Yine mi! Ama az kalmıştı, itiraf et.',
  },
  poyraz: {
    n: 'Poyraz',
    t: 'Teras Bekçisi',
    m: 'bekci2',
    ai: 2,
    boss: 1,
    team: [
      ['karetta', 13],
      ['leylim', 14],
      ['hamsikral', 15, { boss: 1.1 }],
    ],
    pay: 700,
    win: 'Hah! İşte böyle dalga istiyordum! Süpersin!',
  },
  // Peri Vadisi
  baloncu: {
    n: 'Baloncu Rıfat',
    m: 'tuccar',
    ai: 1,
    team: [
      ['balonik', 18],
      ['balonik', 19],
    ],
    pay: 260,
    pre: 'Balonlarım kadar hafif misin, yoksa taş gibi mi düşersin?',
    win: 'Pşşşşt... Havamız söndü.',
    post: 'Yukarıdan bakınca bütün dertler küçücük.',
  },
  ustabay: {
    n: 'Taşçı Bilal',
    m: 'madenci',
    ai: 1,
    team: [
      ['salyabaca', 19],
      ['kangalcik', 19],
    ],
    pay: 270,
    pre: 'Taşın dilinden anlar mısın? Bizimkiler çok konuşur.',
    win: 'Çatladık ortadan!',
    post: 'Taş kabuk takan yarene acele etme, kabuk bitince vur.',
  },
  sureyya: {
    n: 'Dokumacı Süreyya',
    m: 'nine',
    ai: 2,
    team: [
      ['kilimbaga', 18],
      ['gelinsah', 18],
    ],
    pay: 300,
    pre: 'Her düğüm bir sabır ister yavrum. Seninkini görelim.',
    win: 'Aferin, ipin ucunu hiç kaçırmadın.',
    post: 'Hayat kilim gibidir, tersinden bakınca hep karışık.',
  },
  uclu1: {
    n: 'Lonca Üyesi Kurum',
    m: 'golge',
    ai: 1,
    team: [
      ['yarasis', 18],
      ['cakcakal', 18],
    ],
    pay: 300,
    pre: 'Biz üç kişiyiz: Kurum, İs ve Duman! Ben Kurum. En yakışıklısı.',
    win: 'İs! Duman! Yetişin!',
    post: 'Yakışıklılık yetmedi...',
  },
  uclu2: {
    n: 'Lonca Üyesi İs',
    m: 'golge',
    ai: 2,
    team: [
      ['akrebik', 19],
      ['golpar', 19],
    ],
    pay: 320,
    pre: "Kurum'u yendiysen ne olmuş? Ben ondan iki kat daha ciddiyim.",
    win: 'Ciddiyetim sarsıldı.',
    post: 'Duman bizi çok fena azarlayacak.',
  },
  uclu3: {
    n: 'Lonca Üyesi Duman',
    m: 'golge',
    ai: 2,
    team: [
      ['yarasis', 20],
      ['akrebik', 20],
      ['semavur', 20],
    ],
    pay: 380,
    pre: 'Demek ikisini de yendin. Peki dumanı tutabilir misin?',
    win: 'Dağıldım... Duman gibi.',
    post: 'Ustanın kapısındaki zinciri çözdük, git hadi.',
  },
  kaya: {
    canta: ['borek'],
    n: 'Usta Kaya',
    t: 'Vadi Bekçisi',
    m: 'bekci3',
    ai: 2,
    boss: 1,
    team: [
      ['semavur', 23],
      ['kilimbaga', 23],
      ['balonik', 24],
      ['kayakangal', 25, { boss: 1.5 }],
    ],
    pay: 1100,
    win: 'Ha ha! Kırk yıllık taşı yerinden oynattın evlat!',
  },
  // Kristal Mağara
  hasan: {
    n: 'Kristalci Hasan',
    m: 'madenci',
    ai: 2,
    team: [
      ['akrebik', 26],
      ['bacakule', 28],
    ],
    pay: 420,
    pre: 'Şşş, kristaller uyuyor. Sessizce düello edelim.',
    win: 'Uyandırdın hepsini!',
    post: 'Kristaller doğru sırayla çalınırsa şarkı söyler derler.',
  },
  derya: {
    n: 'Gezgin Derya',
    m: 'koylu1',
    ai: 2,
    team: [
      ['pervane', 27],
      ['karetta', 27],
    ],
    pay: 430,
    pre: 'Mağarada üç gündür kimseyi görmedim. Düello edelim, sonra muhabbet!',
    win: 'Bu muhabbet iyi geldi.',
    post: 'Kuzeyden soğuk bir hava geliyor. Kalın giyin.',
  },
  sis2: {
    n: 'Lonca Kalfası',
    m: 'golge',
    ai: 2,
    team: [
      ['karayaras', 29],
      ['golpar', 29],
    ],
    pay: 460,
    pre: 'Kristallerin ışığını biz kestik. Karanlık daha huzurlu, anlamıyor musun?',
    win: 'Işık... gözlerimi acıtıyor. Ama güzelmiş.',
    post: 'Rüyamda hep annemin feneri vardı.',
  },
  aras2: {
    n: 'Aras',
    m: 'rakip',
    ai: 2,
    team: st => [
      ['leyleka', 28],
      ['simcakal', 28],
      [arasSp(st, 1), 30],
    ],
    pay: 600,
    win: 'Artık yenilmek canımı sıkmıyor. Seninle yürümek güzel.',
  },
  yildiz: {
    canta: ['baklava'],
    n: 'Yıldız',
    t: 'Mağara Bekçisi',
    m: 'bekci4',
    ai: 3,
    boss: 1,
    team: [
      ['pervane', 30],
      ['simcakal', 30],
      ['nazarcik', 30],
      ['nazarhan', 32, { boss: 1.45 }],
    ],
    pay: 1500,
    win: 'Gökyüzünde hesapladığım her olasılıkta sen vardın.',
  },
  // Ak Doruk
  kerem: {
    n: 'Dağcı Aslı',
    m: 'dagci',
    ai: 2,
    team: [
      ['kardelik', 33],
      ['buzag', 33],
      ['kayakangal', 33],
    ],
    pay: 560,
    pre: 'Zirveye varmadan önce ısınmak ister misin?',
    win: 'Terledim, üşütmesem bari!',
    post: 'Buzlu yerlerde acele eden düşer.',
  },
  ozan: {
    n: 'Ozan Dadal',
    m: 'koylu2',
    ai: 2,
    team: [
      ['leyleka', 34],
      ['karayaras', 34],
    ],
    pay: 580,
    pre: 'Dağ başını duman almış... Bir türkü de senden olsun!',
    win: 'Nakaratı sen söyledin!',
    post: 'Bu düelloya bir türkü yakacağım.',
  },
  sis3: {
    n: 'Lonca Ustası Zifir',
    m: 'golge',
    ai: 3,
    team: [
      ['karapars', 35],
      ['simcakal', 35],
    ],
    pay: 640,
    pre: 'Meşaleler yanarsa Ayaz uyanır. Buna izin veremem.',
    win: 'Belki de... uyanmasının vakti gelmiştir.',
    post: 'Gece Hanım eskiden böyle değildi.',
  },
  ayaz: {
    canta: ['baklava'],
    n: 'Ayaz',
    t: 'Doruk Bekçisi',
    m: 'bekci5',
    ai: 3,
    boss: 1,
    team: [
      ['leyleka', 35],
      ['kardelen', 36],
      ['karapars', 36],
      ['buzboga', 39, { boss: 1.4 }],
    ],
    pay: 2000,
    win: 'Buz bile bir gün suya karışır. Yolun açık olsun.',
  },
  // Sis Kalesi
  muhafiz1: {
    n: 'Muhafız Kuyu',
    m: 'golge',
    ai: 3,
    team: [
      ['karapars', 41],
      ['karayaras', 41],
    ],
    pay: 800,
    pre: 'Buraya kadar. Kalenin ilk kilidi benim.',
    win: 'Kilit... açıldı.',
    post: 'İçeride biri ağlıyor. Hep geceleri.',
  },
  muhafiz2: {
    n: 'Muhafız Zindan',
    m: 'golge',
    ai: 3,
    team: [
      ['nazarhan', 41],
      ['akrebik', 41],
      ['simcakal', 42],
    ],
    pay: 850,
    pre: 'Işık getirdin demek. Söndürmesi kolay olur.',
    win: 'Sönmüyor... Bu nasıl bir ışık?',
    post: 'Yarenlerin sana neden bu kadar bağlı, anladım.',
  },
  muhafiz3: {
    n: 'Muhafız Gölge',
    m: 'golge',
    ai: 3,
    team: [
      ['bacakule', 43],
      ['gelinsah', 43],
      ['karapars', 43],
    ],
    pay: 900,
    pre: 'Son kapı. Arkasında yalnızca gece var.',
    win: 'O zaman... sabahı da sen getir.',
    post: 'Hanımıma nazik davran, olur mu?',
  },
  gece: {
    canta: ['baklava', 'baklava'],
    n: 'Gece Hanım',
    t: "Sis Loncası'nın Başı",
    m: 'gece',
    ai: 3,
    boss: 1,
    team: [
      ['karayaras', 44],
      ['nazarhan', 44],
      ['simcakal', 44],
      ['karapars', 46, { boss: 1.45 }],
    ],
    pay: 3000,
    win: 'Neden... neden hâlâ gülümsüyorsun?',
  },
  // Sonrası
  lale2: {
    n: 'Lale',
    t: 'Ova Bekçisi',
    m: 'bekci1',
    ai: 3,
    boss: 1,
    team: [
      ['pervane', 48],
      ['virnil', 48],
      ['ulufindik', 49],
      ['gelinsah', 51, { boss: 1.35 }],
    ],
    pay: 2500,
    win: 'Çiçeklerim bile alkışlıyor!',
  },
  poyraz2: {
    n: 'Poyraz',
    t: 'Teras Bekçisi',
    m: 'bekci2',
    ai: 3,
    boss: 1,
    team: [
      ['karetta', 49],
      ['leyleka', 49],
      ['sahvan', 50],
      ['hamsikral', 52, { boss: 1.35 }],
    ],
    pay: 2600,
    win: 'Dalga dalga üstüne! Harika!',
  },
  kaya2: {
    n: 'Usta Kaya',
    t: 'Vadi Bekçisi',
    m: 'bekci3',
    ai: 3,
    boss: 1,
    team: [
      ['semavur', 50],
      ['bacakule', 50],
      ['volkoc', 51],
      ['kayakangal', 53, { boss: 1.35 }],
    ],
    pay: 2700,
    win: 'Dağ dağa kavuşmaz, ama biz kavuştuk evlat!',
  },
  yildiz2: {
    n: 'Yıldız',
    t: 'Mağara Bekçisi',
    m: 'bekci4',
    ai: 3,
    boss: 1,
    team: [
      ['pervane', 51],
      ['simcakal', 52],
      ['karayaras', 52],
      ['nazarhan', 54, { boss: 1.4 }],
    ],
    pay: 2800,
    win: 'Yeni bir takımyıldız keşfettim: adı senin adın.',
  },
  ayaz2: {
    n: 'Ayaz',
    t: 'Doruk Bekçisi',
    m: 'bekci5',
    ai: 3,
    boss: 1,
    team: [
      ['kardelen', 52],
      ['leyleka', 52],
      ['karapars', 53],
      ['buzboga', 55, { boss: 1.4 }],
    ],
    pay: 2900,
    win: 'İçimde bir şey eridi. Teşekkür ederim.',
  },
  aras3: {
    n: 'Aras',
    m: 'rakip',
    ai: 3,
    boss: 1,
    team: st => [
      ['leyleka', 52],
      ['simcakal', 52],
      ['kayakangal', 53],
      [arasSp(st, 2), 55, { boss: 1.3 }],
    ],
    pay: 3000,
    win: 'Dünyanın en iyi ikinci fenercisi olmak da fena değil!',
  },
};
// ---- 1.1: kayıp fenerlerin diyarları. Takımlar oyuncunun seviyesine uyar ----
const uy = (a, b, k, L) => st => {
    const l = Math.max(a, Math.min(b, Math.round(avgLv() + k)));
    return (typeof L === 'function' ? L(st) : L).map(([s, d = 0, o]) => {
      const v = Math.max(2, l + d);
      return [evAt(s, v, 1, () => 0), v, o];
    });
  },
  odul = k => ({ enumerable: true, get: () => Math.round((40 + avgLv() * 26) * k) });
const yeni = (id, n, m, ai, team, k, o) => {
    TR[id] = { n, m, ai, team, ...o };
    Object.defineProperty(TR[id], 'pay', odul(k));
  },
  kirmizi = { boss: 1.4 };
yeni('mico', 'Miço Barış', 'mico', 1, uy(5, 66, -2, [['martinaz'], ['yengiz', 1]]), 1, {
  pre: 'Kaptan "gelene bir hoş geldin düellosu yap" dedi. Emir emirdir!',
  win: 'Alabora oldum!',
  post: 'Kaptana seni anlatacağım. Biraz da abartacağım.',
});
yeni('suna', 'Martıcı Suna', 'cocuk2', 1, uy(5, 66, -2, [['martinaz'], ['kumrak'], ['gakgak', 1]]), 1, {
  pre: 'Martılarım simit atana kanat çırpar! Sende simit var mı? Yoksa düello!',
  win: 'Uçup gittiler... Yok yok, dönüyorlar!',
  post: 'Martıya simit atarken gözünün içine bak. O da sana bakar.',
});
yeni('dalgic', 'Süngerci Kemal', 'balikci', 2, uy(6, 66, -1, [['fofik'], ['pelte'], ['karetta', 1]]), 1.2, {
  pre: 'Otuz kulaç daldım, bir nefes çıktım. Sen kaç kulaçlıksın?',
  win: 'Nefesim tükendi, sen hâlâ gülüyorsun!',
  post: 'Suyun altı sessizdir. İnsan orada kendini duyar.',
});
yeni('tavlaci', 'Tavlacı Nuri', 'koylu2', 2, uy(6, 66, -1, [['tefik'], ['tiktik'], ['cezvecik', 1]]), 1.1, {
  pre: 'Şeş beş! Zar sende, sıra bende. Bir el düello, çaylar yenilenden!',
  win: 'Mars oldum! Çaylar benden!',
  post: 'Tavlada da hayatta da zar gelir gider. Sen oyununa bak.',
});
yeni('gezgin', 'Gezgin Umut', 'dagci', 2, uy(6, 66, -1, [['taycik'], ['badik'], ['kangalcik', 1]]), 1.1, {
  pre: 'On diyar gezdim, on birincisi senin yarenlerinin kalbi olsun. Düello?',
  win: 'Güzel yolmuş, taşı bile gül gibi.',
  post: 'Haritada olmayan yerler en güzel yerlerdir.',
});
yeni('piri', 'Piraye Kaptan', 'reis', 2, uy(8, 66, 0, [['palamik', -1], ['kalkancik', -1], ['yunucan'], ['kemirik', 1, { boss: 1.35 }]]), 3, {
  t: 'Yakamoz Bekçisi',
  boss: 1,
  win: 'Yelkenimi indirdim, helal olsun!',
});
yeni('piri2', 'Piraye Kaptan', 'reis', 3, uy(44, 74, 1, [['yunucan', -1], ['vatozcuk', -1], ['kilcik'], ['balinay', 1, kirmizi]]), 3, {
  t: 'Yakamoz Bekçisi',
  boss: 1,
  win: 'Denizin sesi sende artık!',
});
yeni('tuna', 'Sapancı Tuna', 'cocuk1', 1, uy(8, 66, -2, [['sincir'], ['cekirgen'], ['domdom', 1]]), 1, {
  pre: 'Sapanımla palamut fırlatırım! Kuşlara değil, kovaya. Şimdi sana!',
  win: 'Iskaladım, hem de üç kere!',
  post: 'Sincirler palamutlarımı topluyor, ben de onlara bırakıyorum.',
});
yeni('reyhan', 'Otçu Reyhan', 'sifaci', 2, uy(9, 66, -1, [['lalecik'], ['kokarcicek'], ['bukalim', 1]]), 1.2, {
  pre: 'Bu ot uyku getirir, şu ot neşe. Yarenlerim ise ikisini birden!',
  win: 'Çayımı içip düşüneyim ben bunu.',
  post: 'Ormanda bir şey kopardıysan yerine bir teşekkür bırak.',
});
yeni('avare', 'Sis Kaçağı', 'golge', 2, uy(10, 66, -1, [['puhucuk'], ['yarasis'], ['sirtik', 1]]), 1.2, {
  pre: "Beni Lonca'ya geri mi götüreceksin? Gitmem! Ağaçlar bana kızmıyor!",
  win: 'Demek yalnızca geçiyordun... Özür dilerim.',
  post: 'Burada geceleri mantarlar parlıyor. Karanlık da güzel olabiliyormuş.',
});
yeni('mantarci', 'Mantarcı Nine', 'nine', 2, uy(10, 66, 0, [['mantarik'], ['kabakandil'], ['oruk', 1]]), 1.3, {
  pre: 'Mantar evime kapıyı çalmadan mı girdin? Eh, o zaman bir düello borçlusun!',
  win: 'Hi hi hi! Dizlerim gıcırdadı ama değdi!',
  post: 'Her mantar yenmez, her söz söylenmez yavrum. Ama otur, çorba var.',
});
yeni(
  'arasO',
  'Aras',
  'rakip',
  2,
  uy(10, 66, 0, st => [
    ['kurtay', -1],
    ['cikcik', -1],
    [arasSp(st, 0), 1],
  ]),
  1.6,
  { win: 'Ormanın bütün ağaçları gördü. Rezil oldum. Ama iyi düelloydu!' },
);
yeni('yaprak', 'Yaprak Ana', 'yaprakana', 2, uy(12, 66, 0, [['alacan', -1], ['porsun', -1], ['lalecik'], ['tilkuyruk', 1, { boss: 1.4 }]]), 3.2, {
  t: 'Fısıltı Bekçisi',
  boss: 1,
  win: 'Rüzgâr gibi geldin, bahar gibi geçtin.',
});
yeni('yaprak2', 'Yaprak Ana', 'yaprakana', 3, uy(45, 74, 1, [['puhucuk', -1], ['gergedik', -1], ['oruk'], ['kaplanur', 1, kirmizi]]), 3, {
  t: 'Fısıltı Bekçisi',
  boss: 1,
  win: 'Ağaçlar alkışlıyor, duyuyor musun?',
});
yeni('pehlivan', 'Koca Pehlivan', 'pehlivan', 2, uy(18, 66, 0, [['mandacik'], ['gergedik'], ['devecan', 1]]), 1.8, {
  pre: 'Çan bende, evet. Ama bozkırda emanet er meydanında el değiştirir. Hayda bre!',
  win: 'Maşallah!',
  post: 'Er meydanında yenen de yenilen de kazanır.',
});
yeni('coban', 'Kaval Çalan Yusuf', 'cocuk1', 2, uy(18, 66, -2, [['tiftik'], ['kangalcik'], ['kartalik', 1]]), 1.1, {
  pre: 'Kavalımı duyunca koyunlar durur, kurtlar oynar. Seninkiler ne yapar?',
  win: 'Nefesim kesildi, kaval sustu!',
  post: 'Bu ezgiyi rüzgârdan öğrendim. O da tuzdan öğrenmiş.',
});
yeni('ciritci', 'Ciritçi Kemal', 'koylu2', 2, uy(18, 66, -1, [['taycik'], ['cakmakik'], ['taycik', 1]]), 1.3, {
  pre: 'At rüzgâr, cirit yıldırım! Kaçabilirsen kaç!',
  win: 'Attan düşmedim ama dilim tutuldu!',
  post: 'İyi binici atına bağırmaz, kulağına fısıldar.',
});
yeni('kervanci', 'Deveci Halil', 'ciftci', 2, uy(18, 66, -1, [['devecan'], ['sandukkan'], ['carikcik', 1]]), 1.4, {
  pre: 'Kırk gün kırk gece yol geldim, bir düello yapmadan yatmam!',
  win: 'Hah, şimdi rahat uyurum.',
  post: 'Devenin ağır yürümesi bilgeliktendir. Yolun kaçmadığını bilir.',
});
yeni('elvan', 'Yörük Elvan', 'yoruk', 3, uy(20, 66, 0, [['cinicik', -1], ['kartalik', -1], ['taycik'], ['aslancik', 1, { boss: 1.45 }]]), 3.6, {
  t: 'Gökayna Bekçisi',
  boss: 1,
  win: 'Bozkır seni unutmaz artık.',
});
yeni('elvan2', 'Yörük Elvan', 'yoruk', 3, uy(46, 74, 1, [['kelaynik', -1], ['devecan', -1], ['karakulik'], ['aslancik', 1, kirmizi]]), 3.2, {
  t: 'Gökayna Bekçisi',
  boss: 1,
  win: 'Atım bile sana selam durdu!',
});
/** Birinci Kitap bekçilerinin sonraki düelloları: yazılı seviyeler alt sınırdır, takım oyuncuyla birlikte büyür */
for (const id of ['lale2', 'poyraz2', 'kaya2', 'yildiz2', 'ayaz2', 'aras3']) {
  const T0 = TR[id].team;
  TR[id].team = st => {
    const L = typeof T0 === 'function' ? T0(st) : T0,
      ek = Math.max(0, Math.min(74, Math.round(avgLv() + 1)) - Math.max(...L.map(x => x[1])));
    return L.map(([s, l, o]) => [s, l + ek, o]);
  };
}
// ---- 2.0: İkinci Kitap. Bütün takımlar tek tabloda; yeni türler gelince yalnız burası değişir ----
/** yeni kişi modelleri gelene kadar benzerleri kullanılır; model eklenince satırı sil */
export const YEDEK_KISI = {
  beste: 'koylu1',
  halit: 'usta',
  gokce: 'yaprakana',
  adali_k: 'koylu1',
  adali_e: 'balikci',
  derinli_k: 'sifaci',
  derinli_e: 'madenci',
  yaylaci_k: 'ciftci',
  yaylaci_e: 'coban',
};
let varMi = () => false;
/** oyun açılınca model listesi buradan bağlanır: gerçek model geldiyse yedeğe gerek kalmaz */
export const modelSor = f => {
  varMi = f;
};
export const kisi = m => (varMi(m) ? m : YEDEK_KISI[m] || m);
/** hoca kimliği → [yarenler]. Son sütun: reis payı (can katı) */
export const IKINCI = {
  // Açık Deniz
  yelkenci: [
    ['vatozhan', 49],
    ['martireis', 49],
    ['palamir', 50],
  ],
  dalyanci: [
    ['kilicbey', 49],
    ['kalkanaga', 49],
    ['palamir', 50],
  ],
  kayikci: [
    ['kopuksah', 50],
    ['sekizbey', 51],
  ],
  // İmbat Adası
  zeytinci: [
    ['zeytinene', 51],
    ['ugurhan', 51],
    ['lulebey', 52],
  ],
  degirmenci: [
    ['degirdev', 52],
    ['balsultan', 52],
    ['karayel', 52],
  ],
  bagci: [
    ['bagbozan', 52],
    ['tilkandil', 53],
  ],
  ucurtmaci: [
    ['uckilim', 53],
    ['posthan', 53],
    ['cikan', 53],
  ],
  beste: [
    ['cikan', 53],
    ['uckilim', 53],
    ['nilsuvar', 53],
    ['firtinabey', 54],
    ['leyleka', 55, 1.5],
  ],
  // Güvercin Boğazı
  guvercinci: [
    ['kumfirt', 54],
    ['nurkanat', 54],
    ['cikan', 54],
  ],
  comlekci: [
    ['kupdede', 55],
    ['bacakule', 55],
  ],
  yolcu: [
    ['hayalbaz', 55],
    ['puhubilge', 55],
    ['billurdev', 55],
  ],
  // Derin Şehir
  kandilci: [
    ['avizar', 56],
    ['lambacin', 56],
    ['mehtabi', 56],
  ],
  kuyucu: [
    ['kostebey', 56],
    ['tuzkale', 57],
    ['semavur', 57],
  ],
  mahzenci: [
    ['karincabey', 57],
    ['ambarbey', 57],
    ['merkebey', 57],
  ],
  kilitci: [
    ['gulyabani', 58],
    ['akrebik', 58],
  ],
  halit: [
    ['tuzkale', 57],
    ['gergehan', 57],
    ['kupdede', 57],
    ['demirdoven', 58],
    ['kilimbaga', 59, 1.45],
  ],
  // Sisli Dere
  cayci: [
    ['semavur', 58],
    ['cezvehan', 58],
    ['lokumsah', 58],
  ],
  koprucu: [
    ['mamudev', 59],
    ['kunduzan', 59],
  ],
  siscoban: [
    ['tiftikhan', 59],
    ['kayakangal', 59],
    ['boynuzbey', 59],
  ],
  // Bulut Yaylası
  kemenceci: [
    ['hamsikral', 60],
    ['sazende', 60],
    ['davulbaz', 60],
  ],
  varagelci: [
    ['kartalhan', 60],
    ['firtinabey', 61],
    ['karskaz', 61],
  ],
  kovanci: [
    ['ipekhan', 61],
    ['balsultan', 61],
    ['lalezar', 61],
  ],
  horoncu: [
    ['horozan', 61],
    ['yildiray', 62],
  ],
  aras4: 'aras',
  gokce: [
    ['kartalhan', 61],
    ['davulbaz', 61],
    ['kardede', 61],
    ['yilkihan', 62],
    ['yildiray', 63, 1.55],
  ],
  aksis1: [
    ['ayulu', 60],
    ['karayaras', 60],
    ['mehtabi', 61],
    ['simcakal', 61],
    ['karapars', 61],
  ],
  // Zümrüt Geçit
  ipci: [
    ['posthan', 62],
    ['kestirpi', 62],
    ['demirdoven', 63],
  ],
  dinleyen: [
    ['karayel', 63],
    ['mehtabi', 63],
  ],
  adsiz: [
    ['hattatmur', 63],
    ['dantelor', 63],
    ['kelayhan', 64],
  ],
  // Kaf Dağı
  masalci: [
    ['hattatmur', 65],
    ['uluevren', 65],
    ['takimyildiz', 65],
  ],
  aynaci: [
    ['nazarhan', 65],
    ['peltenur', 65],
    ['incisultan', 66],
  ],
  tekerlemeci: [
    ['kirkpabuc', 66],
    ['engerhan', 66],
    ['tavusnaz', 66],
  ],
  tasadam: [
    ['tasaslan', 66],
    ['erciyan', 67],
    ['boynuzbey', 67],
  ],
  gece2: [
    ['mehtabi', 65],
    ['nazarhan', 66],
    ['simcakal', 66],
    ['karapars', 67, 1.5],
  ],
  aksis2: [
    ['hayalbaz', 66],
    ['billurdev', 66],
    ['karayaras', 67],
    ['buzboga', 67],
    ['kelayhan', 67],
    ['gulyabani', 68],
  ],
  aras5: 'aras',
};
const ARAS = {
  aras4: st => [
    ['leyleka', 60],
    ['simcakal', 60],
    ['kayakangal', 60],
    [arasSp(st, 2), 62, { boss: 1.45 }],
  ],
  aras5: st => [
    ['pervane', 67],
    ['simcakal', 67],
    ['kayakangal', 67],
    ['leyleka', 68],
    [arasSp(st, 2), 69, { boss: 1.5 }],
  ],
};
const kitap = (id, n, m, ai, k, o = {}) => {
  const L = IKINCI[id];
  TR[id] = {
    n,
    get m() {
      return kisi(m);
    },
    ai,
    team: L === 'aras' ? ARAS[id] : L.map(([s, l, b]) => (b ? [s, l, { boss: b }] : [s, l])),
    pay: Math.round((L === 'aras' ? 62 : L[0][1]) * 26 * k),
    ...o,
  };
};
const reis = (t, win, o) => ({ t, boss: 1, win, canta: ['baklava'], ...o });
// Açık Deniz: hepsi kendi teknesinde, rüzgârın dönmesini bekler
kitap('yelkenci', 'Yelkenci Nehir', 'adali_k', 2, 1, {
  pre: 'Rüzgâr yok, yelken yok, sıkıntı çok! Bir düello yap da deniz kıpırdasın.',
  win: 'Kıpırdadı vallahi! Tekne bile sallandı.',
  post: 'Adanın rüzgârı bir sabah uyudu, bir daha uyanmadı. Çanları dinle, anlarsın.',
});
kitap('dalyanci', 'Dalyancı İdris', 'adali_e', 2, 1, {
  pre: 'Ağım boş, sepetim boş. Bari seninle gönlüm dolsun!',
  win: 'Bereketli düelloydu. Balıktan daha doyurucu!',
  post: 'Küçük balığı geri ver, deniz büyüğünü yollar.',
});
kitap('kayikci', 'Sisten Çıkan Kayıkçı', 'golge', 3, 1.2, {
  pre: 'Kürek çekiyorum... Nereye gidiyordum ben? Yolumu kesme, belki hatırlarım!',
  win: 'Dur... Eve gidiyordum. Evim vardı benim!',
  post: 'Beyaz sis geceninkinden başka. Korkutmuyor, unutturuyor.',
});
// İmbat Adası
kitap('zeytinci', 'Zeytinci Hatçe Teyze', 'adali_k', 2, 1.1, {
  pre: 'Dört yüz yıllık zeytinim bile beni tanır. Bakalım sen neymişsin!',
  win: 'Özün sağlammış, zeytin gibi!',
  post: 'Zeytin acele etmez evladım. Sen de etme.',
});
kitap('degirmenci', 'Değirmenci Rüstem', 'adali_e', 3, 1.1, {
  pre: 'Taş dönmeyince kol durmaz. Gel, bari biz dönelim!',
  win: 'Un gibi dağıldım!',
  post: 'Kanatları yine dönüyor mu diye her sabah bakarım. Bugün umutluyum.',
});
kitap('bagci', 'Bağcı Melek', 'adali_k', 2, 1, {
  pre: 'Üzümler tatlandı, yarenler hareketlendi. Bir el düello, bir salkım üzüm!',
  win: 'Salkım senin, afiyet olsun!',
  post: 'Asma, tutunacak bir dal ister. İnsan da öyle.',
});
kitap('ucurtmaci', 'Uçurtmacı Ege', 'cocuk1', 3, 1, {
  pre: 'Uçurtmam havalanmıyor! Yarenlerin biraz koştursa belki rüzgâr çıkar!',
  win: 'Uçtu! Bir karış da olsa uçtu!',
  post: 'İpini sıkı tut ama çok çekme. Beste Abla böyle öğretti, sonra kendi unuttu.',
});
kitap('beste', 'Beste', 'beste', 3, 3, reis('Ada Bekçisi', 'Çanlar... Ben bu çanların bekçisiydim. Hatırladım!'));
// Güvercin Boğazı
kitap('guvercinci', 'Güvercinci Sabri', 'derinli_e', 2, 1, {
  pre: 'Güvercinlerim mektup taşırdı. Adresi unuttular, gelen geçene konuyorlar!',
  win: 'Kanat çırpışları bile seni alkışlıyor.',
  post: 'Güvercin evini unutmaz derler. Bu sis ona bile unutturdu.',
});
kitap('comlekci', 'Çömlekçi Zehra', 'derinli_k', 3, 1.1, {
  pre: 'Çamur sabır ister, düello yürek. İkisi de var mı sende?',
  win: 'Çatladım ama kırılmadım!',
  post: 'Çatlağı saklama, içinden ışık geçer.',
});
kitap('yolcu', 'Yolunu Unutan Yolcu', 'golge', 3, 1.2, {
  pre: 'Aynı kayanın önünden kaçıncı geçişim bu? Sen de mi sissin yoksa?',
  win: 'Sis olsan böyle sıcak olmazdın.',
  post: 'Boğazın sonu Derin Şehir. Yazdım avucuma, bir daha unutmam.',
});
// Derin Şehir
kitap('kandilci', 'Kandilci Sabiha', 'derinli_k', 3, 1.1, {
  pre: 'Yedi kat aşağıda en değerli şey ışıktır. Seninkini bir göreyim!',
  win: 'Kandillerim kıskandı!',
  post: 'Bir kandil sönünce yanındakinden yakarız. Biz böyle bekledik.',
});
kitap('kuyucu', 'Kuyucu Dursun', 'derinli_e', 3, 1.1, {
  pre: 'Kuyuya taş attım, sesi üç gün sonra geldi. Senin yarenlerin bu kadar derin mi?',
  win: 'Derinmiş, dibini göremedim!',
  post: 'Kuyunun suyu yukarıyı hatırlar. İçince gökyüzü aklına gelir.',
});
kitap('mahzenci', 'Mahzenci Ayşe Kadın', 'derinli_k', 2, 1, {
  pre: 'Peynirler olgunlaşıyor, ses istemez. Ama küçük bir düelloya ses etmezler!',
  win: 'Peynirin üstüne bal gibi geldi!',
  post: 'Yukarıda güneş hâlâ sarı mı? Ona da bir selam söyle.',
});
kitap('kilitci', 'Kilitçi Tahir', 'derinli_e', 3, 1.2, {
  pre: 'Şu taş kapıyı içeriden kapattık, açmayı unuttuk. Sen açabilir misin, önce onu görelim!',
  win: 'Anahtar senmişsin meğer.',
  post: 'Usta Halit çıkışı biliyor bence. Söylemiyor. Belki korkuyor.',
});
kitap('halit', 'Usta Halit', 'halit', 3, 3.2, reis('Derin Şehir Bekçisi', 'Kırk yıldır bir kapı bu kadar güzel açılmamıştı!'));
// Sisli Dere
kitap('cayci', 'Çaycı Fadime', 'yaylaci_k', 2, 1, {
  pre: 'Sabahtan beri çay topladım, sepet dolmadı. Biraz da yaren toplayalım bakalım!',
  win: 'Uy, terledim! Dur bir çay koyayım.',
  post: 'Çay deyince aklıma hep iki bardak geliyor. Neden iki, onu bilmiyorum.',
});
kitap('koprucu', 'Köprücü Yakup', 'yaylaci_e', 3, 1.1, {
  pre: 'Bu köprü tek taşla durur, sen kaç yarenle duruyorsun?',
  win: 'Kilit taşı sensin, tamam geç!',
  post: 'Köprü iki yakayı barıştırır. Dere aksın dursun altından.',
});
kitap('siscoban', 'Sürüsünü Unutan Çoban', 'golge', 3, 1.2, {
  pre: 'Sayıyorum, sayıyorum... Kaç koyunum vardı benim? Sayımı bozma!',
  win: 'Yetmiş iki! Yetmiş iki koyunum vardı, hepsinin adı da var!',
  post: 'Karabaş, Benekli, Pamuk... Bak, bir bir geliyor aklıma.',
});
// Bulut Yaylası
kitap('kemenceci', 'Kemençeci Ali Osman', 'yaylaci_e', 3, 1.1, {
  pre: 'Kemençenin üç teli var, benim üç yarenim. Oyna bakalım!',
  win: 'Telleri kopardın, sağ olasın!',
  post: 'Bir türkü vardı, sonu gelmiyor. Hatırlarsan bana da söyle.',
});
kitap('varagelci', 'Varageleci Niyazi', 'yaylaci_e', 3, 1.1, {
  pre: 'Sepet bir gider bir gelir. Yenen biner, yenilen iter!',
  win: 'İtiyorum, sıkı tutun!',
  post: 'Aşağısı buluttan görünmez. Görünmeyen yer yok olmaz, merak etme.',
});
kitap('kovanci', 'Kovancı Şerife', 'yaylaci_k', 2, 1, {
  pre: 'Arılarım yabancıyı sevmez, düelloyu sever. Hangisisin?',
  win: 'Seni de sevdiler, üstüne kondular!',
  post: 'Bal bozulmaz, sen de bozma kendini.',
});
kitap('horoncu', 'Horoncu Zeliş', 'yaylaci_k', 3, 1.2, {
  pre: 'Ayak uyduramayan halkadan çıkar. Hazır mısın? Ha uşaklar ha!',
  win: 'Uydurdun! Hem de benden iyi!',
  post: "Gökçe Abla'nın tulumu başlayınca yayla bile yerinde duramaz.",
});
kitap('aras4', 'Aras', 'rakip', 3, 2, reis('Seni Unutan Arkadaş', 'Köy yolu... İlk düellomuz... {ad}! Sen benim arkadaşımsın!', { rs: 'aras4', canta: null }));
kitap('gokce', 'Tulumcu Gökçe', 'gokce', 3, 3.4, reis('Yayla Bekçisi', 'Oy oy! Yayla bugün düğün yeri!'));
kitap('aksis1', "Ak Sis'in Gölgeleri", 'golge', 3, 2.4, { t: 'İki kişilik düello', win: 'Gölgeler birbirine karıştı, dağıldı gitti.', cift: 1 });
// Zümrüt Geçit
kitap('ipci', 'İp Ustası Selvi', 'yaylaci_k', 3, 1.1, {
  pre: 'Bu köprüyü ben ördüm, her düğümünde bir dilek var. Seninki ne?',
  win: 'Dileğin tuttu bile!',
  post: 'Aşağıya bakma, karşıya bak. Orada seni bekleyen var.',
});
kitap('dinleyen', 'Rüzgâr Dinleyen', 'coban', 3, 1.1, {
  pre: 'Rüzgâr bir ad fısıldıyor, son harfi hep kayboluyor. Sus da dinleyelim, ya da düello edelim!',
  win: 'Duydum! Son harf... Yok, yine kaçtı.',
  post: 'Dağın tepesinde biri her gece birini çağırıyor.',
});
kitap('adsiz', 'Adını Unutan Adam', 'golge', 3, 1.3, {
  pre: 'Bana bir ad ver, sana yol vereyim. Yoksa düello!',
  win: 'Yendin... Bir adım vardı, sıcak bir ses söylerdi onu.',
  post: 'Kendi adımı bulamadım ama seninkini ezberledim, {ad}.',
});
// Kaf Dağı: yarım kalmış masalların sakinleri
kitap('masalci', 'Yarım Masalcı', 'asik', 3, 1.2, {
  pre: 'Bir varmış, bir yokmuş... Sonrası yok! Kimse sonunu hatırlamıyor. Gel, sonunu düelloyla yazalım!',
  win: 'Ve genç fenerci kazanmış! Güzel son oldu bu.',
  post: 'Bir masal, son dinleyeni unutunca biter.',
});
kitap('aynaci', 'Aynalı Göl Kızı', 'sifaci', 3, 1.2, {
  pre: 'Göle bakan kendini unutur. Sen kimsin, söyle bakalım!',
  win: 'Su seni gösterdi, dipdiri.',
  post: 'Aynada gördüğün değil, sana bakan gözde gördüğün sensin.',
});
kitap('tekerlemeci', 'Tekerlemeci Zeberdest', 'cocuk2', 3, 1.1, {
  pre: 'Az gittik uz gittik, dere tepe düz gittik... Sonra? Sonra düello ettik!',
  win: 'Bir de dönüp baktık ki, bir arpa boyu yol gitmişiz!',
  post: 'Evvel zaman içinde, kalbur saman içinde... Oh, hepsi yerinde!',
});
kitap('tasadam', 'Taş Pehlivan', 'pehlivan', 3, 1.3, {
  pre: 'Beni anlatan kalmayınca taş oldum. Bir pehlivan ancak er meydanında çözülür!',
  win: 'Dizlerim çözüldü! Yıllar sonra yürüyorum!',
  post: 'Bizim masalı da bir ara birine anlatıver, olur mu?',
});
kitap('gece2', 'Gece Hanım', 'gece', 3, 3.4, reis('Gecenin Bekçisi', 'Uyumamıştım... Ben o gece hiç uyumamıştım. Bunu bana sen gösterdin.'));
kitap('aksis2', "Ak Sis'in Muhafızları", 'golge', 3, 2.6, { t: 'İki kişilik düello', win: 'Sis yarıldı. Yolun sonunda bir fener görünüyor.', cift: 1 });
kitap('aras5', 'Aras', 'rakip', 3, 3, reis('En Eski Rakibin', 'Yüz kere daha yenilsem yine gelirim. Çünkü sen çağırırsın!', { canta: ['baklava', 'borek'] }));
// Bekçilerin sonraki düelloları: oyuncuyla birlikte büyür
const SONRA = (id, a, L, k) => {
  const T = TR[id];
  yeni(id + '2', T.n, T.m, 3, uy(a, 76, 1, L), k, { t: T.t, boss: 1, win: T.win, canta: ['baklava'] });
};
SONRA('beste', 56, [['nilsuvar', -1], ['esinti', -1], ['firtinabey'], ['leyleka', 1, { boss: 1.6 }]], 3.2);
SONRA('halit', 60, [['kupdede', -1], ['gergehan', -1], ['demirdoven'], ['kilimbaga', 1, { boss: 1.55 }]], 3.3);
SONRA('gokce', 64, [['kardede', -1], ['davulbaz', -1], ['yilkihan'], ['yildiray', 1, { boss: 1.65 }]], 3.4);
/** Ak Sis'in reisi: arkasında hoca yoktur, savaşı A.reis('unutus') (ya da A.duel('unutus')) kurar */
TR.unutus = {
  n: 'Unutuş',
  m: 'golge',
  ai: 4,
  boss: 1,
  rs: 'unutus',
  reis: 1,
  pay: 0,
  team: [['karabasan', 70, { boss: 3.4 }]],
};
/** hocasız büyük reisler: sp yoksa yedek model kullanılır */
export const REISLER = {
  unutus: { sp: 'unutus', yedek: 'karabasan', lv: 70, boss: 3.4, ai: 4, ad: 'Unutuş', mus: ['unutus', 'final'] },
};
/** ustaların son yareni "gözde"dir: biraz daha dayanıklı (reis sayılmaz). Masal'da yoktur */
const GOZDE = [0, 1.3, 1.45],
  /** bekçilerin reisi: Masal'da yazıldığı kadar, öbürlerinde reis kitabındaki can kadar daha dayanıklı */
  REISCAN = [0, 1, 1.35];
/** reisin zorluğa göre can payı */
export const reisPay = id => 1 + REISCAN[SET.zor ?? 1] * ((REIS[reisAdi(id)].can || 1.3) - 1);
export const teamOf = (t, st, make) => {
  const L = (typeof t.team === 'function' ? t.team(st) : t.team).map(([s, l, o]) => make(s, l, o)),
    g =
      !t.boss &&
      !t.reis &&
      !t.cift &&
      t.ai > 1 &&
      L.length > 1 &&
      SET.zor !== 0 &&
      GOZDE[SET.zor ?? 1] + (L.length < 3 ? 0.75 : 0) + 0.45 * Math.max(0, Math.min(1, (L[L.length - 1].lv - 20) / 30)),
    c = L[L.length - 1];
  if (g && !c.boss) {
    c.boss = g;
    c.basi = 2;
    c.hp = Math.round(c.hp * g);
  }
  if (t.boss)
    for (const c of L)
      if (c.boss) {
        const k = reisPay(t.rs || t.id);
        c.boss *= k;
        c.hp = Math.round(c.hp * k);
      }
  return L;
};
for (const k in TR) TR[k].id = k;
