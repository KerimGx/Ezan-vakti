// Elementler: renkler, üstünlükler, durum etkileri, huylar
export const ELEM = {
  koz: { n: 'Köz', c: '#f2643d', d: '#a8321c', l: '#ffd0a8' },
  su: { n: 'Su', c: '#3a93e0', d: '#1d5aa0', l: '#bfe6ff' },
  yaprak: { n: 'Yaprak', c: '#56b04a', d: '#2f7434', l: '#d6f2b8' },
  tas: { n: 'Taş', c: '#b08a62', d: '#73543a', l: '#ecd9c0' },
  yel: { n: 'Yel', c: '#38b8b0', d: '#1c7a7a', l: '#c9f5ee' },
  simsek: { n: 'Şimşek', c: '#f0b41f', d: '#a06f08', l: '#fff0ae' },
  buz: { n: 'Buz', c: '#62b9ea', d: '#3379b0', l: '#e2f6ff' },
  golge: { n: 'Gölge', c: '#7a55c7', d: '#472c85', l: '#dccbff' },
  isik: { n: 'Işık', c: '#f59fbb', d: '#b75d80', l: '#ffe9f0' },
};
const STRONG = {
  koz: ['yaprak', 'buz'],
  su: ['koz', 'tas'],
  yaprak: ['su', 'tas'],
  tas: ['simsek', 'koz'],
  yel: ['yaprak', 'golge'],
  simsek: ['su', 'yel'],
  buz: ['yel', 'su'],
  golge: ['isik', 'simsek'],
  isik: ['golge', 'buz'],
};
const WEAK = {
  koz: ['su', 'tas'],
  su: ['yaprak', 'buz'],
  yaprak: ['koz', 'yel'],
  tas: ['yaprak', 'su'],
  yel: ['tas', 'simsek'],
  simsek: ['tas', 'yaprak'],
  buz: ['koz', 'isik'],
  golge: ['yel', 'golge'],
  isik: ['isik', 'koz'],
};
export const strongOf = e => STRONG[e],
  weakOf = e => WEAK[e];
/** saldıran elementin savunan element(ler)e çarpanı */
export const eff = (e, els) => els.reduce((k, x) => k * (STRONG[e].includes(x) ? 1.6 : WEAK[e].includes(x) ? 0.62 : 1), 1);
export const STATUS = {
  yanik: { n: 'Yanık', c: '#f2643d', d: 'Her tur canı azalır, gücü biraz düşer.', turns: 4 },
  donuk: { n: 'Donuk', c: '#62b9ea', d: 'Hızı yarıya iner, bazen hareket edemez.', turns: 3 },
  uyusuk: { n: 'Uyuşuk', c: '#e0a516', d: 'Bazen hareket edemez.', turns: 4 },
  uyku: { n: 'Uykuda', c: '#8f7fd0', d: 'Uyanana dek hareket edemez. Vurulunca uyanabilir.', turns: 2 },
  sarmasik: { n: 'Sarmaşık', c: '#56b04a', d: 'Her tur canını rakibine kaptırır.', turns: 4 },
  urkek: { n: 'Ürkek', c: '#7a55c7', d: 'Verdiği hasar azalır.', turns: 3 },
};
export const HUY = {
  cesur: { n: 'Cesur', d: '+%10 Güç' },
  sabirli: { n: 'Sabırlı', d: '+%10 Can' },
  inatci: { n: 'İnatçı', d: '+%10 Savunma' },
  kipir: { n: 'Kıpır kıpır', d: '+%10 Hız' },
  sicak: { n: 'Sıcakkanlı', d: 'Uyum %30 hızlı dolar' },
  kismetli: { n: 'Kısmetli', d: '+%8 can alıcı vuruş' },
  merakli: { n: 'Meraklı', d: '+%15 deneyim' },
  obur: { n: 'Obur', d: 'Yiyeceklerden %30 fazla can' },
};
