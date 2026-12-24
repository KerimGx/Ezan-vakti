// Hikâyede yanında savaşan yol arkadaşları (A.cift): takımları oyuncuya uyar, savaşta iki üç söz söylerler
import { avgLv, S } from '../game/state.js';
import { evAt } from './yasam.js';
import { arasSp, kisi } from './trainers.js';
/** q: zamanlama becerisi · T: [tür, seviye farkı] · soz: durum → sözlerden biri */
export const ORTAK = {
  aras: {
    n: 'Aras',
    m: 'rakip',
    q: 0.65,
    T: () => [
      ['leylim', -1],
      ['cakcakal', -1],
      [arasSp(S.st || 'kozkuzu', 0), 0],
    ],
    soz: {
      basla: ['Omuz omuza, eskisi gibi!', 'Sen önden, ben yanından!', 'İki fenerci bir fenerciden iyidir!'],
      kolla: ['Arkandayım, korkma!', 'Bu vuruş bende!'],
      buyuk: ['Dikkat, büyük geliyor!', 'Siper al!'],
      zor: ['Dayan! Daha bitmedi!', 'Yanındayım, bırakmam!'],
      iyi: ['İşte bu! Gördün mü?', 'Aynen böyle devam!'],
      dost: ['Hadi, birlikte!'],
      son: ['Başardık! Yani biz başardık!'],
    },
  },
  gece: {
    n: 'Gece Hanım',
    m: 'gece',
    q: 0.75,
    T: () => [
      ['nazarcik', -1],
      ['yarasis', 0],
      ['golpar', 1],
    ],
    soz: {
      basla: ['Bu kez karanlık bizden yana.', 'Yanında duruyorum. Söz vermiştim.'],
      kolla: ['Gölgem seni saklar.', 'Bana bırak.'],
      buyuk: ['Nefesini duyuyorum. Hazırlan.', 'Geliyor. Kolla kendini.'],
      zor: ['Fenerin sönmedi, bak hâlâ yanıyor.', 'Korkma. Ben de korkmuyorum.'],
      iyi: ['Ne güzel parladı.', 'Yıldız gibiydi.'],
      dost: ['Işık ve gölge, birlikte.'],
      son: ['Yalnız olmayınca gece kısa sürüyor.'],
    },
  },
  beste: {
    n: 'Beste',
    m: 'beste',
    q: 0.6,
    T: () => [
      ['uckilim', -1],
      ['atnil', -1],
      ['leylim', 0],
    ],
    soz: {
      basla: ['Çanları duyuyor musun? Rüzgâr bizden yana!'],
      kolla: ['Rüzgârım seni sarar!'],
      buyuk: ['Çanlar sustu, büyük geliyor!'],
      zor: ['Bir nefes al, birlikte!'],
      iyi: ['Tam ezgisinde!'],
      dost: ['Aynı ezgide, şimdi!'],
      son: ['Bu ezgiyi unutmayacağım.'],
    },
  },
  halit: {
    n: 'Usta Halit',
    m: 'halit',
    q: 0.6,
    T: () => [
      ['testicik', -1],
      ['gergedik', -1],
      ['kilimbaga', 0],
    ],
    soz: {
      basla: ['Taş taşın üstüne, omuz omzun yanına!'],
      kolla: ['Kapıyı ben tutarım!'],
      buyuk: ['Yer titriyor, siper al!'],
      zor: ['Kemer iki taş yaslanınca durur!'],
      iyi: ['Usta işi vuruş!'],
      dost: ['Birlikte kaldırırız!'],
      son: ['Sağlam iş çıkardık.'],
    },
  },
  gokce: {
    n: 'Tulumcu Gökçe',
    m: 'gokce',
    q: 0.7,
    T: () => [
      ['davulcan', -1],
      ['kartopik', -1],
      ['cakmakik', 0],
    ],
    soz: {
      basla: ['Ha uşak ha! Halkaya gir!'],
      kolla: ['Sen oyna, ben tutarım!'],
      buyuk: ['Tempo değişti, sıkı dur!'],
      zor: ['Horon düşenle bitmez, kalkanla sürer!'],
      iyi: ['Oy oy! Ne vurdu ama!'],
      dost: ['El ele, hadi!'],
      son: ['Yayla bizi konuşur artık!'],
    },
  },
};
/** ortak adı → sahne için {ad, hr, q, soz, T: [[tür, seviye]]} */
export const ortakKur = (id, o = {}) => {
  const K = ORTAK[id] || ORTAK.aras,
    l = Math.max(5, Math.round(avgLv()) + (o.lv || 0));
  return {
    ad: K.n,
    hr: kisi(K.m),
    q: K.q,
    soz: { ...K.soz, ...o.soz },
    T: K.T().map(([s, d]) => [evAt(s, l + d, 1, () => 0), Math.max(2, Math.min(78, l + d))]),
  };
};
