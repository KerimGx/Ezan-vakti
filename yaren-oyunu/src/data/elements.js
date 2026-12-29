// Elementler: renkler, üstünlükler, durum etkileri
export const ELEM = {
  koz: { n: 'Köz', c: '#f2643d', d: '#a8321c', l: '#ffd0a8', t: 'Ocak, mangal, yanardağ. Sıcakkanlı, sabırsız, sofraya ilk oturan.' },
  su: { n: 'Su', c: '#3a93e0', d: '#1d5aa0', l: '#bfe6ff', t: 'Deniz, göl, çeşme. Yüzenler, dalanlar ve yağmuru sevenler.' },
  yaprak: { n: 'Yaprak', c: '#56b04a', d: '#2f7434', l: '#d6f2b8', t: 'Bağ, bahçe, orman. Çiçekler, meyveler ve ağaç dostları.' },
  tas: { n: 'Toprak', c: '#b08a62', d: '#73543a', l: '#ecd9c0', t: 'Kaya, çömlek, bozkır. Ayağı yere basan, dayanıklı dostlar.' },
  yel: { n: 'Yel', c: '#38b8b0', d: '#1c7a7a', l: '#c9f5ee', t: 'Kanat, bulut, ezgi. Uçanlar, esenler ve sesiyle rüzgâr çıkaranlar.' },
  simsek: { n: 'Şimşek', c: '#f0b41f', d: '#a06f08', l: '#fff0ae', t: 'Yıldırım ve kıvılcım. Az bulunur, çok hızlıdır.' },
  buz: { n: 'Buz', c: '#62b9ea', d: '#3379b0', l: '#e2f6ff', t: 'Kar, buzul, dondurma. Soğuk elli, sıcak yürekli.' },
  golge: { n: 'Gölge', c: '#7a55c7', d: '#472c85', l: '#dccbff', t: 'Geceyi seven, sessiz yürüyen canlılar. Hayalet değildirler, yalnızca utangaçtırlar.' },
  isik: { n: 'Işık', c: '#f59fbb', d: '#b75d80', l: '#ffe9f0', t: 'Kandil, yıldız, nazar. Sisi dağıtan, yol gösteren dostlar.' },
  hayalet: { n: 'Hayalet', c: '#7f8fd8', d: '#3f4a8f', l: '#e2e8ff', t: 'Unutulmuş eşyaların, yarım kalmış masalların ottomonları. Çoğu hava kararınca çıkar.' },
};
const STRONG = {
  koz: ['yaprak', 'buz', 'hayalet'],
  su: ['koz', 'tas'],
  yaprak: ['su', 'tas'],
  tas: ['simsek', 'koz'],
  yel: ['yaprak', 'golge'],
  simsek: ['su', 'yel'],
  buz: ['yel', 'su'],
  golge: ['isik', 'simsek'],
  isik: ['golge', 'buz', 'hayalet'],
  hayalet: ['golge', 'tas'],
};
const WEAK = {
  koz: ['su', 'tas'],
  su: ['yaprak', 'buz'],
  yaprak: ['koz', 'yel'],
  tas: ['yaprak', 'su', 'hayalet'],
  yel: ['tas', 'simsek'],
  simsek: ['tas', 'yaprak'],
  buz: ['koz', 'isik', 'hayalet'],
  golge: ['yel', 'golge'],
  isik: ['isik', 'koz'],
  hayalet: ['isik', 'hayalet'],
};
export const strongOf = e => STRONG[e],
  weakOf = e => WEAK[e];
/** saldıran elementin savunan element(ler)e çarpanı */
export const eff = (e, els) => els.reduce((k, x) => k * (STRONG[e].includes(x) ? 1.6 : WEAK[e].includes(x) ? 0.62 : 1), 1);
export const STATUS = {
  yanik: { n: 'Yanık', c: '#f2643d', d: 'Her tur canı azalır, fiziksel vuruşları zayıflar.', turns: 4 },
  donuk: { n: 'Donuk', c: '#62b9ea', d: 'Hızı yarıya iner, bazen hareket edemez.', turns: 3 },
  uyusuk: { n: 'Uyuşuk', c: '#e0a516', d: 'Bazen hareket edemez.', turns: 4 },
  uyku: { n: 'Uykuda', c: '#8f7fd0', d: 'Uyanana dek hareket edemez. Vurulunca uyanabilir.', turns: 2 },
  sarmasik: { n: 'Sarmaşık', c: '#56b04a', d: 'Her tur canını rakibine kaptırır.', turns: 4 },
  urkek: { n: 'Ürkek', c: '#7a55c7', d: 'Yetenek vuruşları çok, fiziksel vuruşları biraz zayıflar.', turns: 3 },
};
