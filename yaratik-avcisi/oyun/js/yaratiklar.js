"use strict";
// =====================================================================
//  OTTOMONLAR: evrim arketipleri, yeni soylar, efsaneviler, TUR tablosu
//  Her evrim belirgin biçimde farklı bir beden planı kullanır:
//  1. aşama küçük/sevimli, 2. aşama yeni gövde, 3. aşama iri ve gizemli.
// =====================================================================

// Arketip: 3 aşamalı görünüm iskeleti (renkler sonradan eklenir)
const ARK = {
  tilki: o => [
    { g: 'yuvarlak', k: o.k || 'sivri', ku: o.ku || 'kabarik', goz: 'parlak' },
    { g: 'dortayak', bas: 1, k: o.k || 'sivri', ku: o.ku || 'kabarik' },
    { g: 'dortayak', bas: 1, k: o.k || 'sivri', ku: o.ku3 || 'cok', x: ['yele', 'isaret', 'pence'], goz: o.goz3 || 'yarik', agiz: 'dis', boy: 1.05 }],
  kedi: () => [
    { g: 'yuvarlak', k: 'kedi', ku: 'uzun', goz: 'parlak' },
    { g: 'dortayak', bas: 1, k: 'kedi', ku: 'uzun', x: ['benek'] },
    { g: 'dortayak', bas: 1, k: 'kedi', ku: 'uzun', x: ['yele', 'pence', 'isaret'], goz: 'yarik', boy: 1.05 }],
  ayi: () => [
    { g: 'yuvarlak', k: 'yuvarlak', goz: 'parlak' },
    { g: 'oval', bas: 1, k: 'yuvarlak', x: ['kollar'] },
    { g: 'dik', bas: 1, k: 'yuvarlak', x: ['kollar', 'pence', 'isaret'], goz: 'kizgin', agiz: 'dis', boy: 1.1 }],
  kus: () => [
    { g: 'kus', goz: 'parlak', boy: .9 },
    { g: 'kus', k: 'tepe', x: ['kanat'] },
    { g: 'dik', bas: 1, k: 'tepe', x: ['kanatBuyuk', 'tuyKuyruk', 'gaga', 'isaret'], goz: 'yarik', boy: 1.05 }],
  kertenkele: o => [
    { g: 'yuvarlak', k: 'diken', ku: o.ku || 'uzun', goz: 'parlak' },
    { g: 'dortayak', bas: 1, k: 'diken', ku: o.ku || 'uzun', x: ['dikenSirt'] },
    { g: 'dik', bas: 1, k: 'boynuz', ku: o.ku || 'uzun', x: ['kanatBuyuk', 'pence', 'isaret'], goz: 'yarik', agiz: 'dis', boy: 1.1 }],
  yilan: () => [
    { g: 'yilan', bas: 1, goz: 'parlak', boy: .85 },
    { g: 'yilan', bas: 1, k: 'yuzgec', x: ['benek'] },
    { g: 'yilan', bas: 1, k: 'boynuz', x: ['kapuson', 'isaret'], goz: 'yarik', agiz: 'dis', boy: 1.15 }],
  balik: () => [
    { g: 'balik', goz: 'parlak', boy: .85 },
    { g: 'balik', x: ['yuzgecYan', 'dis'], goz: 'kizgin' },
    { g: 'yilan', bas: 1, k: 'yuzgec', x: ['yele', 'isaret'], goz: 'yarik', agiz: 'dis', boy: 1.15 }],
  fenerbalik: () => [
    { g: 'balik', goz: 'parlak', x: ['olta'], boy: .85 },
    { g: 'balik', x: ['olta', 'dis'], goz: 'kizgin' },
    { g: 'balik', x: ['olta', 'yuzgecYan', 'isaret', 'dis'], goz: 'tek', boy: 1.25 }],
  kurbaga: () => [
    { g: 'damla', ku: 'yuzgec', goz: 'parlak', boy: .85 },
    { g: 'oval', x: ['kurbaga', 'benek'] },
    { g: 'dik', bas: 1, x: ['kurbaga', 'benek', 'kollar', 'isaret'], boy: 1.1 }],
  bocek: () => [
    { g: 'tirtil' },
    { g: 'kure', k: 'anten', x: ['benek'] },
    { g: 'kure', bas: 1, k: 'anten', x: ['boynuzTek', 'zirh', 'sinekBuyuk'], goz: 'yarik', boy: 1.15 }],
  guve: () => [
    { g: 'tirtil' },
    { g: 'koza', goz: 'kucuk' },
    { g: 'yuvarlak', k: 'anten', x: ['guveKanat'], goz: 'parlayan' }],
  orumcek: () => [
    { g: 'orumcek', goz: 'parlak', boy: .85 },
    { g: 'orumcek', x: ['gozler'] },
    { g: 'orumcek', x: ['gozler', 'ag', 'isaret', 'dis'], goz: 'yarik', boy: 1.1 }],
  yengec: () => [
    { g: 'kure', x: ['kiskac'], goz: 'parlak', boy: .9 },
    { g: 'yengec', x: ['kiskac'] },
    { g: 'insan', bas: 1, k: 'diken', x: ['kiskacBuyuk', 'zirh'], goz: 'yarik' }],
  akrep: () => [
    { g: 'kure', x: ['kiskac'], ku: 'akrep', goz: 'parlak', boy: .85 },
    { g: 'yengec', x: ['kiskac'], ku: 'akrep' },
    { g: 'yengec', x: ['kiskacBuyuk', 'isaret'], ku: 'akrep', goz: 'yarik', boy: 1.15 }],
  denizanasi: () => [
    { g: 'damla', goz: 'parlak', x: ['dokunac'], ucan: 1, boy: .85 },
    { g: 'denizanasi' },
    { g: 'denizanasi', x: ['tac', 'yildizlar'], goz: 'parlayan', boy: 1.2 }],
  hayalet: () => [
    { g: 'hayalet', goz: 'parlak' },
    { g: 'maske', yuz: 'maske', x: ['zincir'] },
    { g: 'kukuleta', yuz: 'kukuleta', x: ['zincir', 'yildizlar', 'isaret'], boy: 1.1 }],
  goz: () => [
    { g: 'goz', boy: .8, acik: 2 },
    { g: 'goz', x: ['dokunac'] },
    { g: 'goz', x: ['dokunac', 'halkalar', 'isinlar'], goz: 'yarik', boy: 1.15 }],
  nazar: () => [
    { g: 'goz', nazar: 1, boy: .8, acik: 2 },
    { g: 'goz', nazar: 1, x: ['halkalar'] },
    { g: 'goz', nazar: 1, x: ['halkalar', 'isinlar', 'yildizlar'], boy: 1.15 }],
  kaya: () => [
    { g: 'kaya', goz: 'parlak' },
    { g: 'kaya', bas: 1, k: 'boynuz', x: ['diken'] },
    { g: 'golem', bas: 1, basKaya: 1, k: 'boynuz', x: ['kristalSirt', 'isaret'], goz: 'kizgin' }],
  kristal: () => [
    { g: 'gem', goz: 'parlak', boy: .85 },
    { g: 'yildiz', x: ['yildizlar'] },
    { g: 'golem', bas: 1, basKaya: 1, x: ['kristalSirt', 'isaret'], goz: 'parlayan' }],
  agac: () => [
    { g: 'yuvarlak', x: ['filiz'], goz: 'parlak' },
    { g: 'agac' },
    { g: 'agac', x: ['kollar', 'isaret'], tepe: 1.2, goz: 'kizgin', boy: 1.15 }],
  mantar: () => [
    { g: 'yuvarlak', x: ['sapka'], goz: 'parlak' },
    { g: 'yuvarlak', x: ['sapka', 'kollar'] },
    { g: 'insan', bas: 1, x: ['sapka', 'sakal', 'isaret'], goz: 'kizgin' }],
  kaktus: () => [
    { g: 'yuvarlak', x: ['igneler'], goz: 'parlak' },
    { g: 'insan', bas: 1, x: ['igneler', 'cicekBas'] },
    { g: 'golem', bas: 1, x: ['igneler', 'cicekBas', 'isaret'], goz: 'kizgin' }],
  alevruh: () => [
    { g: 'alev', goz: 'parlak', boy: .85 },
    { g: 'alev', x: ['kollar'], goz: 'kizgin' },
    { g: 'insan', bas: 1, x: ['alevTac', 'isaret'], goz: 'parlayan' }],
  mum: () => [
    { g: 'alev', x: ['mum'], goz: 'parlak', boy: .8 },
    { g: 'alev', x: ['mum', 'kollar'], goz: 'bos', agiz: 'sirit' },
    { g: 'alev', x: ['avize'], goz: 'parlayan', agiz: 'sirit', boy: 1.1 }],
  bulut: () => [
    { g: 'yun', goz: 'parlak', boy: .85 },
    { g: 'yun', bas: 1, x: ['bulut'] },
    { g: 'dik', bas: 1, x: ['bulut', 'kollar', 'halkalar'], goz: 'parlayan' }],
  robot: () => [
    { g: 'kure', k: 'anten', goz: 'parlak' },
    { g: 'kutu', bas: 1, k: 'anten', x: ['ekran', 'kollar', 'vida'] },
    { g: 'golem', bas: 1, k: 'anten', x: ['ekran', 'zirh', 'vida', 'isaret'] }],
  ahtapot: () => [
    { g: 'ahtapot', goz: 'parlak', boy: .8 },
    { g: 'ahtapot', x: ['benek'] },
    { g: 'ahtapot', x: ['tac', 'isaret', 'yildizlar'], goz: 'yarik', boy: 1.2 }],
  insansi: o => [
    { g: o.g1 || 'yuvarlak', x: ['goz3'], goz: 'parlak' },
    { g: 'insan', bas: 1, x: ['pelerin', 'goz3'] },
    { g: 'insan', bas: 1, x: ['pelerin', 'hale', 'isinlar', 'goz3'], goz: 'parlayan' }],
  peri: () => [
    { g: 'damla', x: ['periKanat'], goz: 'parlak', ucan: 1, boy: .85 },
    { g: 'insan', bas: 1, x: ['periKanat'] },
    { g: 'insan', bas: 1, x: ['periKanat', 'hale', 'yildizlar'], goz: 'parlayan' }],
  at: () => [
    { g: 'yuvarlak', k: 'sivri', ku: 'kabarik', goz: 'parlak' },
    { g: 'dortayak', bas: 1, k: 'sivri', ku: 'kabarik', x: ['yele'] },
    { g: 'dortayak', bas: 1, k: 'sivri', ku: 'kabarik', x: ['yele', 'kanatBuyuk', 'boynuzTek', 'isaret'], goz: 'yarik', boy: 1.1 }],
  keci: () => [
    { g: 'yuvarlak', k: 'sarkik', x: ['kivrikBoynuz'], goz: 'parlak' },
    { g: 'dortayak', bas: 1, k: 'sarkik', x: ['kivrikBoynuz', 'sakal'] },
    { g: 'dortayak', bas: 1, k: 'sarkik', x: ['kivrikBoynuz', 'sakal', 'isaret', 'zirh'], goz: 'kizgin', boy: 1.1 }],
  tavsan: () => [
    { g: 'yuvarlak', k: 'uzun', ku: 'kabarik', goz: 'parlak' },
    { g: 'insan', bas: 1, k: 'uzun', ku: 'kabarik' },
    { g: 'insan', bas: 1, k: 'uzun', ku: 'kabarik', x: ['pelerin', 'isaret'], goz: 'parlayan' }],
  yarasa: () => [
    { g: 'yuvarlak', k: 'sivri', x: ['yarasaKanat', 'dis'], goz: 'parlak' },
    { g: 'dik', bas: 1, k: 'sivri', x: ['yarasaKanat', 'dis'], goz: 'kizgin' },
    { g: 'insan', bas: 1, k: 'sivri', x: ['pelerin', 'yarasaKanatBuyuk', 'dis'], goz: 'parlayan' }],
  kaplumbaga: o => [
    { g: o.g1 || 'oval', x: ['kabuk'], goz: 'parlak' },
    { g: 'dortayak', bas: 1, x: ['kabukSirt'] },
    { g: 'dortayak', bas: 1, x: ['kabukSirt', o.sirt || 'agacSirt'], goz: 'kizgin', boy: 1.15 }],
  iskelet: () => [
    { g: 'yuvarlak', x: ['kafatasi'], goz: 'bos' },
    { g: 'insan', bas: 1, x: ['kafatasi'], goz: 'bos' },
    { g: 'dik', bas: 1, x: ['kafatasi', 'zincir', 'pelerin', 'alevTac'], goz: 'bos', agiz: 'sirit', boy: 1.1 }],
  sandik: () => [
    { g: 'sandik', yuz: 'sandik', acik: .6, boy: .85 },
    { g: 'sandik', yuz: 'sandik', acik: 1.4 },
    { g: 'sandik', yuz: 'sandik', acik: 2, x: ['zincir', 'isaret'], boy: 1.15 }],
  totem: () => [
    { g: 'totem', kat: 1 },
    { g: 'totem', kat: 2 },
    { g: 'totem', kat: 3, x: ['isinlar'] }],
  kardan: () => [
    { g: 'kardan', kat: 2, goz: 'parlak' },
    { g: 'kardan', kat: 3, x: ['buzKristal'] },
    { g: 'dik', bas: 1, k: 'yuvarlak', x: ['kollar', 'buzKristal', 'isaret', 'pence'], goz: 'parlayan', agiz: 'dis', boy: 1.1 }],
  mamut: () => [
    { g: 'yuvarlak', k: 'sarkik', x: ['hortumBurun'], goz: 'parlak' },
    { g: 'dortayak', bas: 1, k: 'sarkik', x: ['hortumBurun', 'fildisi'] },
    { g: 'dortayak', bas: 1, k: 'sarkik', x: ['hortumBurun', 'fildisi', 'kristalSirt', 'isaret'], goz: 'kizgin', boy: 1.15 }],
  gergedan: () => [
    { g: 'yuvarlak', x: ['boynuzTek'], bu: .5, goz: 'parlak' },
    { g: 'dortayak', bas: 1, x: ['boynuzTek'], bu: .8 },
    { g: 'dortayak', bas: 1, x: ['boynuzTek', 'zirh', 'diken'], bu: 1, goz: 'kizgin', boy: 1.15 }],
  geyik: () => [
    { g: 'yuvarlak', k: 'sivri', x: ['benek'], goz: 'parlak' },
    { g: 'dortayak', bas: 1, k: 'sivri', x: ['boynuzGeyik', 'benek'] },
    { g: 'dortayak', bas: 1, k: 'sivri', x: ['boynuzGeyik', 'yildizlar', 'isaret'], goz: 'parlayan', boy: 1.1 }],
  cokbas: () => [
    { g: 'yilan', bas: 1, goz: 'parlak', boy: .85 },
    { g: 'yilan', bas: 1, x: ['cokBas'], basSay: 2, goz: 'kizgin' },
    { g: 'dik', bas: 1, k: 'boynuz', x: ['cokBas', 'kanatBuyuk', 'isaret'], basSay: 4, goz: 'yarik', agiz: 'dis', boy: 1.1 }],
  bitkicanavar: () => [
    { g: 'yuvarlak', k: 'yaprak', goz: 'parlak' },
    { g: 'yilan', bas: 1, basTip: 'kapan' },
    { g: 'yilan', bas: 1, basTip: 'kapan', x: ['dokunac', 'cicek'], boy: 1.15 }],
  yildiz: () => [
    { g: 'yildiz', goz: 'parlak', boy: .8 },
    { g: 'yildiz', x: ['yildizlar'] },
    { g: 'yildiz', x: ['halkalar', 'isinlar', 'tac'], goz: 'parlayan', boy: 1.15 }],
  ucurtma: () => [
    { g: 'gem', ku: 'ip', goz: 'parlak', boy: .8 },
    { g: 'gem', ku: 'ip', x: ['kanat'] },
    { g: 'gem', ku: 'ip', x: ['kanatBuyuk', 'yildizlar', 'isaret'], goz: 'parlayan', boy: 1.1 }],
  sovalye: () => [
    { g: 'yuvarlak', x: ['kask'] },
    { g: 'insan', bas: 1, x: ['kask'] },
    { g: 'insan', bas: 1, x: ['kask', 'zirh', 'pelerin'], boy: 1.1 }],
  balcik: () => [
    { g: 'damla', x: ['damlama'], goz: 'parlak' },
    { g: 'yuvarlak', x: ['damlama', 'kollar'] },
    { g: 'golem', bas: 1, x: ['damlama', 'isaret'], goz: 'bos', agiz: 'sirit' }],
  // --- v6 su soyları (yeni gövdeler) ---
  kirpi: () => [{ g: 'kirpibalik', form: 1, goz: 'parlak' }, { g: 'kirpibalik', form: 2, goz: 'kizgin' }, { g: 'kirpibalik', form: 3, goz: 'yarik', agiz: 'dis', boy: 1.1 }],
  denizati: () => [{ g: 'denizati', form: 1, goz: 'parlak', boy: .9 }, { g: 'denizati', form: 2 }, { g: 'denizati', form: 3, goz: 'yarik', boy: 1.15 }],
  vatoz: () => [{ g: 'vatoz', form: 1, goz: 'parlak' }, { g: 'vatoz', form: 2 }, { g: 'vatoz', form: 3, goz: 'parlayan', boy: 1.1 }],
  istiridye: () => [{ g: 'istiridye', form: 1, goz: 'kucuk' }, { g: 'istiridye', form: 2, goz: 'parlak' }, { g: 'istiridye', form: 3, goz: 'parlayan', x: ['tac'], boy: 1.15 }],
  yunus: () => [{ g: 'yunus', form: 1, goz: 'parlak' }, { g: 'yunus', form: 2 }, { g: 'yunus', form: 3, goz: 'parlayan', x: ['tac'], boy: 1.1 }],
  balina: () => [{ g: 'balina', form: 1, goz: 'parlak' }, { g: 'balina', form: 2 }, { g: 'balina', form: 3, goz: 'kizgin', boy: 1.2 }]
};
if (typeof EK_ARK !== 'undefined') Object.assign(ARK, EK_ARK);
// Arketip + renk -> 3 aşamalı görünüm. Renk evrimle koyulaşır ve gizemli bir parıltı (v) kazanır.
function arkUret(ark, r, kr, v, o = {}) {
  return ARK[ark](o).map((s, i) => {
    const t = Object.assign({}, s);
    t.r = i === 0 ? acik(r, .14) : i === 1 ? r : karisim(koyu(r, .84), v, .1);
    t.kr = i === 2 ? karisim(kr, v, .08) : kr;
    t.v = v;
    t.x = [...(s.x || []), ...((o.x && o.x[i]) || [])];
    if (o.ek) Object.assign(t, o.ek[i] || {}, o.ek.hepsi || {});
    if (o.g && o.g[i]) t.g = o.g[i];
    return t;
  });
}

// ---------- Eski soyların yeni, belirgin evrim görünümleri ----------
const YENI_GORUNUM = {
  kivilcik: [{ g: 'yuvarlak', k: 'sivri', ku: 'alev', r: '#f2803a', kr: '#ffd98a', goz: 'parlak' },
    { g: 'dortayak', bas: 1, k: 'sivri', ku: 'alev', x: ['yele'], r: '#e0522a', kr: '#ffc060' },
    { g: 'dortayak', bas: 1, k: 'sivri', ku: 'cok', x: ['yele', 'lav', 'pence', 'isaret'], goz: 'yarik', agiz: 'dis', r: '#a8301a', kr: '#ffb040', v: '#ffd040', boy: 1.05 }],
  damlacik: arkUret('kaplumbaga', '#3f86d8', '#d4efff', '#8af0ff', { g1: 'damla', sirt: 'top', ek: [{ ku: 'yuzgec', x: ['yuzgecYan'] }, { k: 'yuzgec', ku: 'yuzgec', kab: '#2a5a9a' }, { k: 'boynuz', kab: '#1f3f7a' }] }),
  filizcik: [{ g: 'yuvarlak', k: 'yaprak', x: ['filiz'], r: '#8cd85f', kr: '#e2f5b8', goz: 'parlak' },
    { g: 'dortayak', bas: 1, k: 'yaprak', x: ['cicek'], r: '#3f9a3a', kr: '#c8eaa0' },
    { g: 'dortayak', bas: 1, k: 'boynuz', x: ['agacSirt', 'sakal', 'isaret'], r: '#2a6a30', kr: '#b8e090', v: '#ffe08a', cc: '#ff7fa8', goz: 'kizgin', boy: 1.15 }],
  pofuduk: [{ g: 'yuvarlak', k: 'yuvarlak', ku: 'kabarik', r: '#e8c9a0', kr: '#fff3e0', goz: 'parlak' },
    { g: 'insan', bas: 1, k: 'uzun', ku: 'kabarik', r: '#e0b888', kr: '#fff3e0' },
    { g: 'insan', bas: 1, k: 'uzun', ku: 'kabarik', x: ['bulut', 'pelerin'], goz: 'parlak', r: '#c8a888', kr: '#ffffff', v: '#a8d8ff', pc: '#7a9ac8' }],
  esintik: arkUret('kus', '#7fb8e0', '#ffffff', '#ffe08a', { ek: [{}, { tc: '#3f78b8' }, { tc: '#2a4f8a' }] }),
  fokurtu: arkUret('kurbaga', '#4aaf90', '#e0f7ec', '#ffd84a', { x: [[], [], ['tac']] }),
  cakilcan: arkUret('kaya', '#8a8070', '#c8bfb0', '#7ae8f8'),
  kozcuk: arkUret('kertenkele', '#e0803a', '#fff0c0', '#ffd040', { ku: 'alev', x: [[], [], ['lav']] }),
  mantarcik: arkUret('mantar', '#f0dcc0', '#fff8ea', '#8af0a8', { ek: [{ sc: '#e8483a' }, { sc: '#d83a3a' }, { sc: '#a82a4a', skc: '#6aa858' }] }),
  citircik: [{ g: 'yuvarlak', x: ['dikenSirt'], ku: 'simsek', r: '#5a88d8', kr: '#f0e8c0', goz: 'parlak' },
    { g: 'dortayak', bas: 1, x: ['dikenSirt'], ku: 'simsek', r: '#3a5ab0', kr: '#f8e8a0' },
    { g: 'dik', bas: 1, k: 'diken', x: ['dikenSirt', 'pence', 'simsekCizgi', 'kollar'], ku: 'simsek', goz: 'yarik', agiz: 'dis', r: '#24307a', kr: '#ffe070', v: '#ffe040', boy: 1.1 }],
  pilcik: [{ g: 'kure', k: 'anten', r: '#e8c840', kr: '#fff4b0', goz: 'parlak' },
    { g: 'kutu', bas: 1, k: 'anten', x: ['kollar', 'vida', 'simsekCizgi'], r: '#d8a830', kr: '#fff0a0' },
    { g: 'golem', bas: 1, k: 'anten', x: ['zirh', 'vida', 'simsekCizgi', 'isinlar'], goz: 'parlayan', r: '#a87018', kr: '#ffe880', v: '#fff070', ac2: '#5af0ff' }],
  kartopu: arkUret('ayi', '#e8f2fc', '#c8e4f4', '#7ae0ff', { x: [[], ['buzKristal'], ['buzKristal']] }),
  foki: [{ g: 'oval', x: ['biyik'], ku: 'yuzgec', r: '#a8c8e0', kr: '#f0f8ff', goz: 'parlak' },
    { g: 'oval', bas: 1, x: ['biyik'], ku: 'yuzgec', k: 'yuzgec', r: '#88b0d8', kr: '#e8f4ff' },
    { g: 'dik', bas: 1, x: ['biyik', 'fildisi', 'buzKristal', 'yuzgecKol'], goz: 'kizgin', r: '#5a6a8a', kr: '#d8e4f0', v: '#bfefff', boy: 1.15 }],
  hayaletcik: arkUret('hayalet', '#9a88d8', '#e8e0ff', '#c8f0ff'),
  fenercik: [{ g: 'kure', x: ['fener'], r: '#5a5a7a', kr: '#8ad8ff', goz: 'parlak' },
    { g: 'maske', yuz: 'maske', x: ['fener', 'zincir'], r: '#4a4a6a', kr: '#e8e0f8', v: '#7ad0ff' },
    { g: 'kukuleta', yuz: 'kukuleta', x: ['fener', 'zincir', 'isaret'], r: '#22223e', kr: '#5ab0ff', v: '#7ad0ff', boy: 1.1 }],
  kazicik: [{ g: 'yuvarlak', x: ['burun', 'pence'], r: '#8a6a50', kr: '#d8b898', goz: 'parlak' },
    { g: 'dortayak', bas: 1, x: ['burun', 'pence'], k: 'diken', r: '#7a5a40', kr: '#c8a888' },
    { g: 'dik', bas: 1, x: ['burun', 'pence', 'tac', 'zirh', 'kollar'], goz: 'kizgin', r: '#4a3426', kr: '#b89878', v: '#ffd040', boy: 1.1 }],
  kedicik: arkUret('kedi', '#f0b860', '#fff0d8', '#ffe060'),
  yilancik: [{ g: 'balik', goz: 'parlak', r: '#5a9ad8', kr: '#e0f0ff', boy: .85 },
    { g: 'yilan', bas: 1, k: 'yuzgec', x: ['benek'], r: '#3a6ac0', kr: '#d0e8ff' },
    { g: 'yilan', bas: 1, k: 'boynuz', x: ['yele', 'kanat', 'isaret'], goz: 'yarik', agiz: 'dis', r: '#22307e', kr: '#c0d8ff', v: '#8affff', yc: '#5ad8ff', boy: 1.15 }],
  kuzucuk: [{ g: 'yun', bas: 1, k: 'yuvarlak', x: ['kivrikBoynuz'], r: '#8a6e62', kr: '#fbf7ef', goz: 'parlak' },
    { g: 'dortayak', bas: 1, k: 'yuvarlak', x: ['kivrikBoynuz', 'bulut'], r: '#d8d4e8', kr: '#eef3ff', basR: '#6e5a6e' },
    { g: 'dik', bas: 1, k: 'yuvarlak', x: ['kivrikBoynuz', 'simsekCizgi', 'bulut', 'halkalar'], goz: 'kizgin', r: '#a8b0d0', kr: '#d8e4f8', basR: '#4a4a6e', v: '#ffe040', bc: '#c8d0e8' }],
  aricik: [{ g: 'yuvarlak', k: 'anten', ku: 'igne', x: ['cizgi', 'sinek'], r: '#f6c234', kr: '#fff2b8', goz: 'parlak' },
    { g: 'dik', bas: 1, k: 'anten', ku: 'igne', x: ['cizgi', 'sinek', 'kollar'], r: '#efb020', kr: '#fff0a8' },
    { g: 'insan', bas: 1, k: 'anten', x: ['cizgi', 'sinekBuyuk', 'tac'], goz: 'parlak', r: '#d89010', kr: '#ffe890', v: '#ffe060' }],
  robocuk: arkUret('robot', '#a0b0c8', '#dfe6f2', '#5af0ff'),
  balikcik: [{ g: 'balik', r: '#5ab8e8', kr: '#e8f8ff', goz: 'parlak', boy: .85 },
    { g: 'balik', x: ['yuzgecYan', 'simsekCizgi'], r: '#3a8ac8', kr: '#fff4b0', goz: 'kizgin' },
    { g: 'yilan', bas: 1, k: 'boynuz', x: ['simsekCizgi', 'isaret', 'yele'], goz: 'yarik', agiz: 'dis', r: '#23488a', kr: '#ffe880', v: '#ffe040', yc: '#ffe040', boy: 1.15 }],
  salyancik: [{ g: 'oval', k: 'anten', x: ['salyangoz'], r: '#d8b0d8', kr: '#f6e8f6', goz: 'parlak', boy: .9 },
    { g: 'oval', k: 'anten', x: ['salyangoz', 'yosun', 'benek'], r: '#b890c8', kr: '#f0e0f4' },
    { g: 'oval', k: 'anten', x: ['salyangoz', 'yosun', 'cicekKabuk', 'isaret'], goz: 'kizgin', r: '#7a5a98', kr: '#e8d8f0', v: '#a8ff8a', boy: 1.3 }],
  camurcuk: arkUret('balcik', '#9a7a54', '#c8ae88', '#a8e05a', { x: [[], [], ['yosun']] }),
  bezbebek: [{ g: 'yuvarlak', k: 'yuvarlak', x: ['dikis'], goz: 'dugme', r: '#e0aabb', kr: '#faeaf0' },
    { g: 'insan', bas: 1, k: 'kedi', x: ['dikis'], goz: 'dugme', r: '#a07ab0', kr: '#eedcf4' },
    { g: 'insan', bas: 1, k: 'kedi', x: ['dikis', 'tac', 'ipler', 'pelerin'], goz: 'dugme', agiz: 'sirit', r: '#5a3a7a', kr: '#dccaf0', v: '#ff8ad8' }],
  yarasacik: arkUret('yarasa', '#7a68a0', '#d4c8ea', '#ff5a7a'),
  ejdercik: [{ g: 'yuvarlak', k: 'boynuz', ku: 'uzun', x: ['kanat'], r: '#5abaa8', kr: '#f4f0c4', goz: 'parlak' },
    { g: 'dortayak', bas: 1, k: 'boynuz', ku: 'uzun', x: ['kanat', 'pul'], r: '#3a98a0', kr: '#f0e8b0' },
    { g: 'dik', bas: 1, k: 'boynuz', ku: 'uzun', x: ['kanatBuyuk', 'pul', 'pence', 'bulut'], goz: 'yarik', agiz: 'dis', r: '#1f6a7a', kr: '#f8e8a8', v: '#ffe08a', boy: 1.15 }],
  pengucuk: [{ g: 'uzun', x: ['penguenYuz', 'yuzgecKol', 'gaga'], r: '#2e3e60', kr: '#ffffff', goz: 'parlak', boy: .9 },
    { g: 'uzun', k: 'tepe', x: ['penguenYuz', 'yuzgecKol', 'gaga', 'buzKristal'], r: '#2a4a7a', kr: '#f4fbff', tc: '#ffc040' },
    { g: 'dik', bas: 1, x: ['penguenYuz', 'yuzgecKol', 'gaga', 'tac', 'pelerin'], goz: 'kizgin', r: '#1e2e52', kr: '#eef6ff', v: '#bfefff', pc: '#3a5a9a', boy: 1.1 }],
  baykuscuk: [{ g: 'kus', k: 'baykus', goz: 'iri', r: '#b08a60', kr: '#f4e6cc', boy: .9 },
    { g: 'kus', k: 'baykus', x: ['kanat', 'benek'], goz: 'iri', r: '#7a5a42', kr: '#ecdcc0' },
    { g: 'dik', bas: 1, k: 'baykus', x: ['kanatBuyuk', 'goz3', 'isaret', 'gaga'], goz: 'iri', r: '#3e3256', kr: '#dcd0ec', v: '#ff8ad8', boy: 1.1 }],
  ugurcuk: [{ g: 'kure', k: 'anten', x: ['ugur'], r: '#e8463c', kr: '#3a3448', goz: 'parlak', boy: .85 },
    { g: 'kure', k: 'anten', x: ['ugur', 'sinek'], r: '#d83a34', kr: '#3a3448' },
    { g: 'kure', bas: 1, k: 'anten', x: ['ugur', 'zirh', 'boynuzTek', 'sinekBuyuk'], goz: 'yarik', r: '#8a3a48', kr: '#3a3448', v: '#c8d8f0', zc: '#a8b4c8', boy: 1.2 }],
  kristalcik: [{ g: 'yuvarlak', x: ['kristal'], goz: 'parlak', r: '#9a8ae8', kr: '#e8f0ff' },
    { g: 'dortayak', bas: 1, k: 'boynuz', x: ['kristal', 'kanat'], goz: 'parlak', r: '#7a6ad8', kr: '#d8f0ff' },
    { g: 'dik', bas: 1, k: 'boynuz', x: ['kristalSirt', 'kanatBuyuk', 'tac', 'isinlar'], goz: 'parlayan', r: '#4a3ab8', kr: '#c8f0ff', v: '#9af0ff', boy: 1.1 }]
};
// Eski soylarda tip güncellemeleri (yeni tipler)
const YENI_TIP = {
  hayaletcik: 'hayalet', fenercik: ['hayalet', 'hayalet', 'hayalet'], bezbebek: 'hayalet',
  yarasacik: ['ruzgar', 'karanlik', 'karanlik'], robocuk: ['elektrik', 'elektrik', 'metal'], ugurcuk: ['bitki', 'bitki', 'metal']
};
SOYLAR.forEach(s => { if (YENI_GORUNUM[s.ids[0]]) s.s = YENI_GORUNUM[s.ids[0]]; if (YENI_TIP[s.ids[0]]) s.tip = YENI_TIP[s.ids[0]]; });

// ---------- Hamle havuzları (otomatik öğrenme listeleri için) ----------
// [zayıf, orta, orta2, güçlü, en güçlü, durum]
const HAVUZ = {
  normal: ['carpma', 'isirik', 'hizli', 'govde', 'superdarbe', 'kukreme'],
  ates: ['kivilcim', 'alevdisi', 'alevtopu', 'alevdalga', 'cehennem', 'kukreme'],
  su: ['kabarcik', 'sutopu', 'hortum', 'dalga', 'tufan', 'sertles'],
  bitki: ['yaprak', 'sarmasik', 'emme', 'orman', 'gunes', 'uykusporu'],
  ruzgar: ['esinti', 'kanat', 'havakesici', 'sesdalgasi', 'kasirga', 'dans'],
  tas: ['cakil', 'camurtopu', 'kaya', 'heyelan', 'deprem', 'taszirh'],
  elektrik: ['sok', 'voltopu', 'voltopu', 'simsek', 'yildirim', 'sokdalga'],
  buz: ['buzruzgar', 'sarkit', 'sarkit', 'buzisini', 'tipi', 'sertles'],
  ruh: ['zihin', 'telekinez', 'telekinez', 'kehanet', 'ruhfirtina', 'odak'],
  ejder: ['ejdernefes', 'ejderpence', 'ejderpence', 'kristal', 'ejderofke', 'ejderdans'],
  hayalet: ['dokunus', 'ruhemme', 'golgetopu', 'ciglik', 'otealem', 'lanet'],
  karanlik: ['sinsi', 'karapence', 'gecebicagi', 'gecebicagi', 'karadelik', 'tehdit'],
  zehir: ['zehirigne', 'asit', 'asit', 'zehirseli', 'olumcul', 'zehirbulut'],
  metal: ['metalpence', 'celikkanat', 'celikkanat', 'demirkuyruk', 'metalpatlama', 'celikzirh'],
  peri: ['perituzu', 'parilti', 'parilti', 'ayisigi', 'yildizyagmuru', 'buyulu']
};
const YAN_TIP = { normal: 'karanlik', ates: 'tas', su: 'buz', bitki: 'zehir', ruzgar: 'normal', tas: 'metal', elektrik: 'metal', buz: 'su', ruh: 'peri', ejder: 'ates', hayalet: 'karanlik', karanlik: 'hayalet', zehir: 'karanlik', metal: 'tas', peri: 'ruh' };
function ogrenmeUret(t1, t3, nadir) {
  const A = HAVUZ[t1], B = HAVUZ[t3 !== t1 ? t3 : YAN_TIP[t1]], N = HAVUZ.normal;
  const k = nadir ? 3 : 0;
  return [[1, N[0]], [1, 'hirlama'], [5, A[0]], [9, N[2]], [13, A[5]], [16 + k, A[1]], [20 + k, B[0]], [24 + k, N[1]], [28 + k, A[2]], [33 + k, B[1]], [38 + k, A[3]], [43 + k, N[3]], [48 + k, B[3]], [54 + k, A[4]]];
}

// ---------- YENİ SOYLAR ----------
// [adlar, tip(ler), arketip, renk, karın, parıltı, profil, yaşam alanları, açıklamalar, seçenekler]
const PROFIL = { denge: [50, 52, 50, 52], hizli: [42, 55, 40, 68], guclu: [52, 66, 46, 44], tank: [60, 46, 68, 32], ozel: [46, 58, 44, 60] };
const YENI_SOY = [
  // ---- HAYALET
  [['Mumcuk', 'Şamdancan', 'Avizehan'], 'hayalet', 'mum', '#7a6ae8', '#d0e8ff', '#9ae8ff', 'ozel', ['perili', 'magara'], ['Eriyen mumların üstünde titrek, mor bir alev olarak belirir.', 'Alevine uzun süre bakanın gölgesini çalıp kendine ekler.', 'Terk edilmiş saraylarda yanar; ışığı yolunu kaybetmiş ruhları çeker.']],
  [['Fısıltık', 'Uğultu', 'Feryatbaz'], 'hayalet', 'hayalet', '#8a7ac8', '#e8e0ff', '#b8f0ff', 'hizli', ['perili', 'tapinak'], ['Kulağına bir şey fısıldar; dönüp baktığında kimse yoktur.', 'Maskesinin ardında bir yüz olmadığı söylenir.', 'Kukuletasının içinden yükselen feryat dağları titretir.']],
  [['Kemikçik', 'Kafatasan', 'Kemikşah'], 'hayalet', 'iskelet', '#5a4a6a', '#c8c0d8', '#7af0c8', 'guclu', ['perili', 'magara'], ['Eski bir kafatasını şapka gibi takar; altında ne olduğunu kimse bilmez.', 'Gece yarısı mezarlıkta kemiklerini takırdatarak dans eder.', 'Yeşil alevden tacıyla yeraltının kemik ordusuna hükmeder.'], { ek: { hepsi: { atc: '#5af0b0', atc2: '#d8fff0' } } }],
  [['Bakışçık', 'Gözgezer', 'Binbakış'], 'hayalet', 'goz', '#6a4a9a', '#e8e0ff', '#c8a8ff', 'ozel', ['perili', 'magara'], ['Karanlıkta yalnızca tek gözü parlar.', 'Dokunaçlarıyla süzülür; baktığı yerde sırlar açığa çıkar.', 'Etrafında dönen halkalar, gördüğü bin rüyanın izidir.']],
  [['Sandıkçık', 'Sandıkağız', 'Hazinehortlak'], 'hayalet', 'sandik', '#8a5a3a', '#c8a040', '#ff5a7a', 'tank', ['magara', 'tapinak'], ['Hazine sanıp açanları ısırır.', 'Kapağının ardında sonsuz bir karanlık ve sivri dişler vardır.', 'Zincirlerle bağlı dev sandık; içinde yutulmuş hazineler şıngırdar.']],
  [['Pusbalığı', 'Sisyüzgeç', 'Batıkejder'], 'hayalet', 'balik', '#5a7a9a', '#d8e8f0', '#8affe0', 'hizli', ['sahil', 'bataklik'], ['Sisli gecelerde kıyıya vuran hayalet bir balık.', 'Yüzgeçleri sisten örülmüştür; suya değmeden yüzer.', 'Batık gemilerin enkazında uyuyan hayalet ejder.']],
  // ---- KARANLIK
  [['Kömürcük', 'Karapati', 'Zifirpençe'], 'karanlik', 'kedi', '#3a3448', '#6a6080', '#ffd84a', 'hizli', ['orman', 'perili'], ['Gece olunca gözlerinden başka hiçbir şeyi görünmez.', 'Pati sesleri duyulmaz; gölgeden gölgeye atlar.', 'Ay tutulduğunda ortaya çıkan zifiri karanlık bir pars.']],
  [['Kuzguncuk', 'Karakuzgun', 'Kuzgunşah'], 'karanlik', 'kus', '#3a3a5a', '#8a8aa8', '#ff4a6a', 'hizli', ['perili', 'zirve'], ['Parlak şeyleri toplayıp yuvasında saklar.', 'Uğursuz haberleri herkesten önce getirdiğine inanılır.', 'Kanatları açıldığında gökyüzünde gece başlar.'], { ek: { hepsi: { tc: '#5a3a6a', gc: '#3a3a4a' } } }],
  [['Gölgeyavru', 'Ayçakal', 'Gecekurt'], 'karanlik', 'tilki', '#4a4a6a', '#a8a8c8', '#8ae8ff', 'guclu', ['perili', 'zirve'], ['Ay ışığında gölgesi kendisinden büyük görünür.', 'Dolunayda uluması kilometrelerce öteden duyulur.', 'Kuyruklarındaki ışıklar, avının yolunu şaşırtır.']],
  [['Örümcük', 'Ağdokur', 'Zifirağ'], 'karanlik', 'orumcek', '#4a3a5a', '#8a7a9a', '#e83a5a', 'ozel', ['magara', 'perili'], ['Tavan köşelerinde ince ağlar örer.', 'Ağına dokunan her titreşimi hisseder.', 'Ördüğü dev ağın her ipliği bir sır saklar.']],
  [['Cincik', 'Cinbaz', 'Cinbey'], 'karanlik', 'insansi', '#5a3a6a', '#c89ad8', '#5af0c8', 'ozel', ['perili', 'yayla'], ['Eski lambaların içinde uyuyan haylaz bir varlık.', 'Dilek tutanları kandırmayı çok sever.', 'Bin yıldır yaşayan bilge ama kurnaz bir cin.'], { ek: { hepsi: { basR: '#7a5a9a' } } }],
  [['Güvecik', 'Karagüve', 'Tutulmagüve'], 'karanlik', 'guve', '#4a4060', '#a898c0', '#ffe08a', 'denge', ['orman', 'perili'], ['Gece lambalarının etrafında döner durur.', 'Kozasının içinde karanlığı biriktirir.', 'Kanatlarındaki göz desenleri bakanı büyüler.']],
  // ---- ZEHİR
  [['Fıssık', 'Zehirdiş', 'Kobrahan'], 'zehir', 'yilan', '#7a4aa8', '#e8d8a0', '#b8ff5a', 'hizli', ['bataklik', 'magara'], ['Dili hiç durmadan fıs fıs eder.', 'Dişlerindeki zehir mor renkte parlar.', 'Başlığını açtığında üstündeki desenler bakanı uyutur.']],
  [['Benekcik', 'Zehirbenek', 'Ağusultan'], 'zehir', 'kurbaga', '#8a4ac8', '#f0d8ff', '#ffe04a', 'tank', ['bataklik'], ['Parlak benekleri "bana dokunma" der.', 'Derisinden sızan zehir otları kurutur.', 'Bataklığın gizli sultanı; nefesi bile zehirlidir.'], { x: [[], [], ['tac']], ek: { hepsi: { bnk: '#ffe04a' } } }],
  [['Akrepçik', 'Kuyrukiğne', 'Akrepşah'], 'zehir', 'akrep', '#9a6a3a', '#e8c890', '#c84ae8', 'guclu', ['volkan', 'magara'], ['Sıcak kayaların altında saklanır.', 'Kuyruğundaki iğne bir kayayı bile deler.', 'Çöllerin zırhlı hükümdarı; kuyruğundan mor zehir damlar.']],
  [['Asitçik', 'Asitbalçık', 'Erimehan'], 'zehir', 'balcik', '#8ac83a', '#d8f8a0', '#c84ae8', 'tank', ['bataklik', 'magara'], ['Değdiği her yeri hafifçe eritir.', 'Gövdesi asitten oluşur; içine düşen her şey çözülür.', 'Koca bir kaleyi eritip yuttuğu anlatılan dev balçık.']],
  [['Ağucuk', 'Ağudalga', 'Ağutaç'], 'zehir', 'denizanasi', '#c85ad8', '#f8d0ff', '#80f0ff', 'ozel', ['sahil', 'bataklik'], ['"Ağu" eski dilde zehir demektir; dokunaçları biraz yakar.', 'Gece denizi mor ışıklarla aydınlatır.', 'Taçlı denizanası; dokunaçları denizin dibine kadar uzanır.']],
  [['Küfçük', 'Küfbaş', 'Küfkral'], 'zehir', 'mantar', '#c8b8a0', '#f8f0e0', '#b8ff5a', 'tank', ['bataklik', 'magara'], ['Nemli köşelerde sessizce büyür.', 'Şapkasından saçtığı sporlar baş döndürür.', 'Mağaraları kaplayan küf ağının kralı.'], { ek: { hepsi: { sc: '#7a3aa8', sn: '#c8ff6a', skc: '#8a6aa8' } } }],
  // ---- METAL
  [['Vidacık', 'Dişlican', 'Çarkdev'], 'metal', 'robot', '#9aa4b8', '#dfe6f2', '#ffb84a', 'tank', ['simsek', 'magara'], ['Kayıp vidaların arasında doğduğu söylenir.', 'Göğsündeki dişliler hiç durmadan döner.', 'Dev çarklarıyla koca bir fabrikayı tek başına çalıştırır.'], { ek: { hepsi: { ec: '#ffb84a' } } }],
  [['Saccık', 'Çelikkuş', 'Kılıçkanat'], 'metal', 'kus', '#8a9ab8', '#e8f0f8', '#5ab8ff', 'hizli', ['zirve', 'simsek'], ['Tüyleri ince metal levhalardan oluşur.', 'Kanatlarını çırptığında zil gibi ses çıkar.', 'Kanat tüyleri kılıç kadar keskindir.'], { ek: { hepsi: { tc: '#c8d4e8', gc: '#c8d4e8' } } }],
  [['Zırhcık', 'Zırhbey', 'Kalkanşah'], 'metal', 'sovalye', '#6a7a9a', '#c8d0e0', '#e84a4a', 'tank', ['zirve', 'tapinak'], ['Kocaman miğferinin altında utangaç bir yüz saklar.', 'Zırhını her gün parlatır; kirlenmesine dayanamaz.', 'Kayıp bir krallığın son şövalyesi olduğuna inanılır.'], { ek: { hepsi: { zc: '#a8b4c8' } } }],
  [['Teneböcek', 'Pirinçböcek', 'Tunçboynuz'], 'metal', 'bocek', '#c89a4a', '#f0d890', '#ff8a3a', 'guclu', ['simsek', 'yayla'], ['Kabuğu teneke gibi tıngırdar.', 'Pirinç kabuğu güneşte göz kamaştırır.', 'Tunç boynuzuyla demir kapıları deler.'], { ek: { hepsi: { zc: '#a87a3a', bc2: '#e8c070' } } }],
  [['Cevhercik', 'Cevhertaş', 'Cevherdev'], 'metal', 'kristal', '#7a8aa0', '#d0d8e8', '#ffb84a', 'tank', ['magara', 'zirve'], ['Dağların derinliklerinde parıldayan bir cevher parçası.', 'Yıldız biçimli gövdesi her yöne metal kıymıklar saçar.', 'Cevher yataklarının yürüyen koruyucusu.']],
  // ---- PERİ
  [['Çiğcik', 'Çiğperisi', 'Şafakperisi'], 'peri', 'peri', '#a8e8f0', '#ffffff', '#ffb8e8', 'ozel', ['orman', 'cayir'], ['Sabah çiğinden doğar; güneş yükselince saklanır.', 'Çiçeklerin üstünde dans ederek onları uyandırır.', 'Şafak vaktinin perisi; dokunduğu yere ilk ışık düşer.'], { ek: { hepsi: { basR: '#c8f0f8' } } }],
  [['Ponponcuk', 'Tüylüce', 'Rüyabulut'], 'peri', 'bulut', '#f8c8e8', '#fff0fa', '#c8a8ff', 'denge', ['yayla', 'cayir'], ['Pamuk şekeri gibi pofuduk ve tatlı.', 'Üstünde uyuyanlara güzel rüyalar gösterir.', 'Rüyalardan örülmüş bir bulut olarak gökyüzünde süzülür.'], { ek: { hepsi: { bc: '#fff0fa' } } }],
  [['Yıldızcık', 'Işıltan', 'Gökyıldız'], 'peri', 'yildiz', '#ffe070', '#fff8d0', '#f07ac0', 'ozel', ['tapinak', 'yayla'], ['Kayan yıldızlarla birlikte gökten düştüğü söylenir.', 'Etrafında küçük yıldızlar fırıl fırıl döner.', 'Bir dilek tuttuğunda gökyüzünde yeni bir yıldız belirir.']],
  [['Pıtırcık', 'Ayzıplar', 'Aytavşanı'], 'peri', 'tavsan', '#e8e0f8', '#ffffff', '#ffd870', 'hizli', ['cayir', 'yayla'], ['Ayın lekelerini görünce mutluluktan zıplar.', 'Dolunayda o kadar yükseğe zıplar ki aya dokunur.', 'Ayda yaşadığı söylenen efsanevi tavşanın torunu.']],
  [['Ceylancık', 'Işıkceylan', 'Nurgeyik'], 'peri', 'geyik', '#e8c898', '#fff4e0', '#ffe88a', 'hizli', ['orman', 'yayla'], ['Ormanın kıyısında ürkekçe gezinir.', 'Boynuzlarında küçük ışık topları yanar.', 'Kaybolanlara yolu gösteren ormanın nurlu geyiği.']],
  [['Nergiscik', 'Lalecan', 'Gülsultan'], ['bitki', 'peri', 'peri'], 'peri', '#6ac860', '#e8f8d0', '#ff7aa8', 'denge', ['cayir', 'orman'], ['Bahar gelince topraktan ilk o çıkar.', 'Başındaki lale keyfine göre renk değiştirir.', 'Bahçelerin sultanı; geçtiği yerde güller açar.'], { x: [[], ['cicekBas'], ['cicekBas']], ek: { hepsi: { cc: '#ff7aa8' } } }],
  // ---- RUH
  [['Nazarcık', 'Gözbekçi', 'Nazarbey'], 'ruh', 'nazar', '#1a3a9a', '#e8f0ff', '#5ab8f0', 'ozel', ['yayla', 'tapinak'], ['Kem bakışları üstüne çekip sahibine siper olur.', 'Çevresindeki halka her kem gözü geri yansıtır.', 'Bütün nazarları toplayan kadim bir bekçi.']],
  [['Fincancık', 'Telvecan', 'Falbaba'], 'ruh', 'insansi', '#c86a4a', '#f8e8d0', '#ffd84a', 'ozel', ['yayla', 'perili'], ['Fincanının dibindeki telveye bakıp geleceği okur.', 'Söylediği falların yarısı çıkar... diğer yarısı da çıkar.', 'Yıldızlarla sohbet eden ünlü falcı; kehanetleri hiç şaşmaz.'], { g1: 'fincan', ek: [{ r: '#f4f0f8' }, { basR: '#e8c8a8' }, { basR: '#e8c8a8', x: ['pelerin', 'hale', 'isinlar', 'goz3', 'sakal'], skc: '#f0f0f0' }] }],
  [['Uykucuk', 'Rüyayiyen', 'Düşhan'], 'ruh', 'mamut', '#b8a0d8', '#f0e8ff', '#ff9ad8', 'tank', ['perili', 'yayla'], ['Uyuyanların kötü rüyalarını burnuyla çeker.', 'Yediği rüyalar sırtında renkli desenler olarak belirir.', 'Rüyalar âleminin efendisi; kâbusları tatlı düşlere çevirir.'], { x: [[], ['benek'], ['yildizlar', 'hale']], ek: { hepsi: { bnk: '#ff9ad8' } } }],
  [['Düşüncük', 'Zihinpus', 'Akılhan'], 'ruh', 'ahtapot', '#8a6ae0', '#ece0ff', '#ff8ae8', 'ozel', ['tapinak', 'yayla'], ['Düşünürken başı hafifçe parlar.', 'Dokunaçlarıyla dokunmadan nesneleri havada tutar.', 'Taçlı zihin ustası; düşünceleri okuyabildiği söylenir.'], { x: [['goz3'], ['goz3'], ['goz3']] }],
  [['Tılsımcık', 'Muskacan', 'Tılsımhan'], 'ruh', 'hayalet', '#d85a9a', '#f8e0f0', '#ffe08a', 'ozel', ['perili', 'tapinak'], ['Eski bir muskanın içinden çıkıp süzülür.', 'Maskesinin ardından geleceği gördüğü söylenir.', 'Kukuletasının içinde sayısız tılsım saklar.']],
  // ---- ATEŞ
  [['Alazcık', 'Yalımcan', 'Yalımhan'], 'ates', 'alevruh', '#ff7a2a', '#ffe27a', '#ffd040', 'ozel', ['volkan'], ['Ocakta sönen ateşin son kıvılcımından doğar.', 'Kollarıyla alev toplarını hokkabaz gibi çevirir.', 'Alevden bir taç takan ateş hükümdarı.']],
  [['Lavcık', 'Magmatoş', 'Volkanbaba'], 'ates', 'kaplumbaga', '#a85a3a', '#ffc870', '#ff6a1a', 'tank', ['volkan'], ['Sırtındaki küçük taşlar hep sıcaktır.', 'Kabuğunun çatlaklarından lav ışığı sızar.', 'Sırtında gerçek bir volkan taşır; patladığında dağ titrer.'], { sirt: 'volkanSirt', x: [[], ['lav'], ['lav']], ek: { hepsi: { kab: '#5a4a44' } } }],
  [['Kortay', 'Alazat', 'Ateşaygır'], 'ates', 'at', '#c8502a', '#ffd890', '#ffe060', 'hizli', ['volkan', 'yayla'], ['Toynaklarının değdiği otlar kavrulur.', 'Yelesi rüzgârda alev gibi dalgalanır.', 'Alevden kanatlarıyla gökyüzünde kızıl bir iz bırakır.'], { ek: [{}, {}, { kc: '#ff8a2a' }] }],
  [['Kıvılkuş', 'Alevkuş', 'Kızılatmaca'], 'ates', 'kus', '#e8502a', '#ffd8a0', '#ffe060', 'hizli', ['volkan', 'zirve'], ['Kıvılcımları gagalayarak beslenir.', 'Uçarken arkasında kızıl bir iz bırakır.', 'Gökten alev gibi dalan yırtıcı bir kuş.'], { ek: { hepsi: { tc: '#ffc030' } } }],
  // ---- SU
  [['Ahtapotçuk', 'Mürekkepçi', 'Derinmürekkep'], 'su', 'ahtapot', '#e8783a', '#ffe0c8', '#5ad8ff', 'ozel', ['sahil'], ['Korkunca etrafa mürekkep püskürtür.', 'Mürekkebiyle kumların üstüne gizemli resimler çizer.', 'Okyanusun dibindeki taçlı ahtapot; sekiz kolu sekiz sır saklar.']],
  [['Kabukçuk', 'Yengecan', 'Mercankıskaç'], 'su', 'yengec', '#e85a3a', '#ffd8b0', '#ff8ab8', 'tank', ['sahil'], ['Yan yan yürüyerek kumsalda gezinir.', 'Kıskaçlarıyla istiridyeleri kolayca açar.', 'Mercan zırhlı kıskaç şövalyesi.'], { ek: { hepsi: { zc: '#ff8ab8' } } }],
  [['Kaplumbik', 'Kabukçu', 'Adakabuk'], 'su', 'kaplumbaga', '#4aa890', '#e0f4d0', '#5ad8ff', 'tank', ['sahil', 'bataklik'], ['Kumsalda yavaş yavaş denize yürür.', 'Sırtındaki kabuk her yıl biraz daha büyür.', 'Sırtında küçük bir ada taşır; kuşlar üstünde yuva yapar.'], { ek: { hepsi: { kab: '#5a8a5a', cc: '#ffe060' } } }],
  [['Derinışık', 'Kandilbalık', 'Dipfeneri'], ['su', 'su', 'karanlik'], 'fenerbalik', '#3a4a7a', '#8a9ac8', '#a8ffe8', 'guclu', ['sahil', 'bataklik'], ['Derin sularda küçük bir ışıkla yolunu bulur.', 'Başındaki fener avlarını büyüler.', 'Okyanusun en karanlık dibinde yaşar; ışığına yaklaşan geri dönmez.']],
  [['Mercancık', 'Mercanruh', 'Resifkral'], 'su', 'agac', '#f07a9a', '#ffe0e8', '#7af0ff', 'tank', ['sahil'], ['Sıcak sulardaki mercanların arasında saklanır.', 'Dallarında küçük balıklar yuva yapar.', 'Bütün mercan resifinin yürüyen kralı.'], { ek: { hepsi: { kab: '#e8a0b0' } } }],
  // ---- BİTKİ
  [['Tohumcuk', 'Fidanbey', 'Çınarata'], 'bitki', 'agac', '#4aa04a', '#ffd860', '#ffe08a', 'tank', ['orman', 'cayir'], ['Toprağa gömülü uyur, yağmur yağınca filizlenir.', 'Yapraklarıyla rüzgârda hışırdayarak konuşur.', 'Bin yaşında bir çınar; gölgesinde bütün orman dinlenir.'], { ek: [{ r: '#b88a5a' }, {}, { x: ['kollar', 'isaret', 'sakal'], skc: '#8ac870' }] }],
  [['Dikencik', 'Kaktüscan', 'Çölbekçisi'], 'bitki', 'kaktus', '#5a9a4a', '#c8e8a0', '#ff6a9a', 'guclu', ['volkan', 'yayla'], ['Kızgın topraklarda bile yemyeşil kalır.', 'Sarılmayı sever ama kimse ona sarılmak istemez.', 'Çölün bekçisi; başındaki çiçek yüz yılda bir açar.'], { ek: { hepsi: { cc: '#ff6a9a' } } }],
  [['Kapancık', 'Ağızçiçek', 'Yutançiçek'], 'bitki', 'bitkicanavar', '#5aa83a', '#ffe0e8', '#ff4a6a', 'guclu', ['bataklik', 'orman'], ['Masum bir yaprak gibi görünür, ama dikkat!', 'Kapanı her şeyi yakalar; özellikle sinekleri.', 'Bataklığın derinlerinden uzanan yutucu çiçek.'], { ek: { hepsi: { cc: '#ff6a8a' } } }],
  [['Yosuncuk', 'Yosunpati', 'Yosundev'], 'bitki', 'ayi', '#5a8a4a', '#c8e0a0', '#a8ff6a', 'tank', ['bataklik', 'orman'], ['Hiç kıpırdamadan durduğu için üstünü yosun kaplar.', 'Kürkünde küçük mantarlar ve çiçekler yetişir.', 'Bataklıkların uyuyan devi; uyandığında toprak sarsılır.'], { x: [['yosun'], ['yosun'], ['yosun']] }],
  // ---- RÜZGÂR
  [['Uçurtmacık', 'Kağıtkanat', 'Rüzgârgülü'], 'ruzgar', 'ucurtma', '#e84a5a', '#ffe8a0', '#5ac8ff', 'hizli', ['yayla', 'cayir'], ['Bir çocuğun kaybettiği uçurtmaya ruh girdiği söylenir.', 'İpini sallayarak rüzgârı çağırır.', 'Rüzgârın her yönünü bilen gökyüzü gezgini.'], { ek: { hepsi: { kc: '#f8d870' } } }],
  [['Tüycük', 'Karahindi', 'Tüyfırtına'], 'ruzgar', 'bulut', '#e8f0e0', '#ffffff', '#8ad8ff', 'hizli', ['cayir', 'yayla'], ['Bir üflemeyle havaya savrulan tüy topu.', 'Rüzgârla dünyayı dolaşır; nereye konarsa çiçek açar.', 'Tek başına bir fırtına başlatabilen dev tüy bulutu.']],
  [['Doğancık', 'Kayadoğan', 'Gökdoğan'], 'ruzgar', 'kus', '#a87a4a', '#f4e8d0', '#ffd040', 'hizli', ['zirve', 'yayla'], ['Uçmayı yeni öğrenen yavru bir doğan.', 'Kayalıklarda yuva yapar; gözünden hiçbir şey kaçmaz.', 'Göğün en yükseğinde süzülür; dalışı yıldırım kadar hızlıdır.'], { ek: { hepsi: { tc: '#f4e8d0' } } }],
  [['Girdapçık', 'Girdapcan', 'Girdaphan'], 'ruzgar', 'alevruh', '#8ac8e8', '#e8f8ff', '#ffffff', 'hizli', ['yayla', 'zirve'], ['Yaprakları toplayıp minik girdaplar yapar.', 'Kollarıyla hortumları yönlendirir.', 'Dağ zirvelerinde dönen dev girdabın ruhu.'], { ek: { hepsi: { atc: '#e8f8ff', atc2: '#8ac8e8' } } }],
  // ---- TAŞ
  [['Kumsolucan', 'Çölsolucan', 'Kumejderi'], ['tas', 'tas', 'ejder'], 'yilan', '#d8b070', '#fff0c8', '#ff8a3a', 'tank', ['magara', 'volkan'], ['Kumun altında yüzer gibi ilerler.', 'Yerin altından aniden çıkıp avını yakalar.', 'Çöllerin efsanevi kum ejderi; kum fırtınalarını o çıkarır.']],
  [['Totemcik', 'Totemcan', 'Totembaba'], 'tas', 'totem', '#a8784a', '#e8c890', '#5ae8c8', 'tank', ['yayla', 'tapinak'], ['Yüzündeki oyma ifade bazen değişir... kimse bakmazken.', 'Her katında ayrı bir ruh yaşar.', 'Üç ruhun birleştiği kadim bir koruyucu.']],
  [['Fosilcik', 'Fosilkemik', 'Fosilejder'], ['tas', 'tas', 'ejder'], 'iskelet', '#8a7a6a', '#d8c8a8', '#ffb84a', 'guclu', ['magara'], ['Kayaların içinden çıkan, canlanmış bir fosil.', 'Kemikleri taş kadar serttir; yürürken tıkırdar.', 'Milyonlarca yıl önce yaşamış bir ejderin taşlaşmış ruhu.'], { x: [[], [], ['kanatBuyuk']], ek: { hepsi: { kc: '#b8a888' } } }],
  [['Kuvarscık', 'Ametistcan', 'Elmasdev'], 'tas', 'kristal', '#b88ae8', '#f0e0ff', '#e8f8ff', 'tank', ['magara', 'zirve'], ['Mağaraların derinlerinde parıldayan küçük bir kristal.', 'Yıldız biçimli gövdesi ışığı yedi renge böler.', 'Elmas gövdeli dev; hiçbir şey onu çizemez.']],
  [['Toscik', 'Boynuztoş', 'Kayagergedan'], 'tas', 'gergedan', '#8a8a7a', '#c8c8b0', '#ff8a3a', 'guclu', ['magara', 'yayla'], ['Boynuzu küçük ama inadı büyük.', 'Önüne çıkan kayaları boynuzuyla iter.', 'Zırhlı bir dev; koşmaya başladığında durduramazsın.']],
  // ---- ELEKTRİK
  [['Telcik', 'Kablocan', 'Gerilimhan'], 'elektrik', 'yilan', '#3a6ac8', '#ffe880', '#ffe040', 'hizli', ['simsek'], ['Elektrik kablolarına sarılarak uyur.', 'Vücudundan geçen akım geceleri mavi parlar.', 'Yüksek gerilim hatlarının efendisi; ona dokunulmaz.'], { x: [[], ['simsekCizgi'], ['simsekCizgi']] }],
  [['Ampulcük', 'Lambacan', 'Kandilvolt'], 'elektrik', 'alevruh', '#f8e060', '#fffad8', '#ffffff', 'ozel', ['simsek'], ['Patlak bir ampulün içinden çıktığı söylenir.', 'Elleriyle ışık topları fırlatır.', 'Bütün bir şehri tek başına aydınlatabilecek kadar parlar.'], { ek: { hepsi: { atc: '#fff070', atc2: '#ffffff' } } }],
  [['Çakmakçık', 'Çakmakpati', 'Yıldırımpars'], 'elektrik', 'kedi', '#e8c030', '#fff4c0', '#5ac8ff', 'hizli', ['simsek', 'yayla'], ['Tüylerini kabartınca kıvılcımlar çıkar.', 'Patileri her adımda çıtırdar.', 'Fırtınalarla birlikte koşan yıldırım hızında bir pars.'], { x: [[], ['simsekCizgi'], ['simsekCizgi']] }],
  [['Gürlek', 'Gürkuş', 'Gökgürler'], 'elektrik', 'kus', '#4a5a8a', '#f0e8c0', '#ffe040', 'hizli', ['simsek', 'zirve'], ['Ötüşü uzaktan gök gürültüsüne benzer.', 'Kanatlarını çırptığında kıvılcımlar saçar.', 'Kanat çırpışıyla gök gürler, gözleri şimşek gibi çakar.'], { x: [[], ['simsekCizgi'], ['simsekCizgi']], ek: { hepsi: { tc: '#ffe040' } } }],
  // ---- BUZ
  [['Kartanecik', 'Kırağıcan', 'Ayazkristal'], 'buz', 'kristal', '#a8e0f8', '#ffffff', '#e8f8ff', 'ozel', ['karli'], ['İki kar tanesi asla aynı değildir; o da öyle.', 'Dokunduğu her yüzeye kırağı desenleri çizer.', 'Ayazın kalbi; etrafındaki hava donar.']],
  [['Akçacık', 'Kartilki', 'Ayaztilki'], 'buz', 'tilki', '#e8f4fc', '#ffffff', '#7ae8ff', 'hizli', ['karli'], ['Karın içinde neredeyse görünmez.', 'Kuyruğunu sallayarak kar fırtınası başlatır.', 'Çok kuyruklu buz tilkisi; kuzey ışıklarını o yakar.']],
  [['Kardancık', 'Kardanbey', 'Ayazdev'], 'buz', 'kardan', '#f0f6fc', '#ffffff', '#7ae8ff', 'tank', ['karli'], ['Çocukların yaptığı kardan adama ruh girmiştir.', 'Kömür gözleriyle çok gurur duyar.', 'Kardan adamdan dev bir buz devine dönüşmüştür.']],
  [['Mamutçuk', 'Buzmamut', 'Kutupmamut'], 'buz', 'mamut', '#8a6a5a', '#d8c8b8', '#bfefff', 'tank', ['karli', 'zirve'], ['Kalın tüyleri en sert soğukta bile onu sıcak tutar.', 'Dişleriyle buzu kırıp altındaki otları yer.', 'Buzul çağından kalma bir dev; sırtı buz kristalleriyle kaplıdır.']],
  [['Soğukçuk', 'Kırağıruh', 'Ayazkraliçe'], 'buz', 'peri', '#a8d8f0', '#ffffff', '#e8f8ff', 'ozel', ['karli', 'zirve'], ['Kış gecelerinde camlara buz çiçekleri çizer.', 'Geçtiği yerde zaman bile donar.', 'Buzulların gizemli kraliçesi; nefesi fırtınaya dönüşür.'], { x: [[], [], ['tac', 'buzKristal']] }],
  // ---- EJDER
  [['Evrecik', 'Evrenyılan', 'Evrenhan'], 'ejder', 'yilan', '#3a8a6a', '#f0e8a0', '#ffd84a', 'guclu', ['zirve', 'tapinak'], ['Eski masallardaki "evren"in, yani ejderin yavrusudur.', 'Pulları zümrüt gibi parlar; bulutlara tırmanır.', 'Kanatları açıldığında gökyüzünü kaplayan kadim ejder.'], { x: [[], ['pul'], ['kanatBuyuk', 'pul']], nadir: 1 }],
  [['Pençecik', 'Kayaejderi', 'Dağejderi'], 'ejder', 'kertenkele', '#7a6a9a', '#e8d8c0', '#ff8a3a', 'guclu', ['zirve'], ['Taşları kemirerek dişlerini sivriltir.', 'Kayalıklara tırmanırken pençeleri taşa gömülür.', 'Dağların tepesinde yaşayan kanatlı ejder.'], { nadir: 1 }],
  [['Başçık', 'İkibaş', 'Beşbaş'], 'ejder', 'cokbas', '#4a3a8a', '#d8c8f0', '#ff5a7a', 'guclu', ['zirve', 'tapinak'], ['Tek başı var ama iki kişilik iştahı.', 'İki başı sürekli birbiriyle tartışır.', 'Beş başlı ejder; her başı ayrı bir dilde konuşur.'], { nadir: 1 }],
  // ---- SU (yalnızca suda yaşar; olta ile yakalanır)
  [['Şişkocuk', 'Dikenbalon', 'Kirpireis'], ['su', 'su', 'zehir'], 'kirpi', '#e8c050', '#fff4d0', '#b8ff5a', 'tank', [], ['Korkunca hemen şişip yuvarlak bir topa dönüşür.', 'Şiştiğinde dikenleri her yöne fırlar; balıkçıların ağlarını deler.', 'Mercanların arasında hükmeden dikenli reis; dikenlerinin ucundan ağu damlar.'], { su: 1 }],
  [['Atçık', 'Denizatı', 'Deryaatı'], ['su', 'su', 'ejder'], 'denizati', '#f0a040', '#ffe8b0', '#5af0ff', 'hizli', [], ['Kuyruğunu yosunlara dolayıp akıntıda sallanır.', 'Yelesini andıran yüzgeciyle dalgaların üstünde koşar.', 'Derya ejderlerinin soyundan gelir; yüzgeç-kanatlarıyla fırtınada uçar.'], { su: 1 }],
  [['Vatozcuk', 'Pelerinvatoz', 'Gecemanta'], ['su', 'su', 'karanlik'], 'vatoz', '#3a5a8a', '#d8e8f0', '#8affff', 'hizli', [], ['Kumun altına gömülüp yalnızca gözlerini çıkarır.', 'Kanatlarını pelerin gibi açıp suyun içinde süzülür.', 'Gece denizinde yıldız benekli kanatlarıyla uçan dev manta.'], { su: 1 }],
  [['İncicik', 'İstiridyan', 'İncihatun'], ['su', 'su', 'peri'], 'istiridye', '#c8a8d8', '#fff0f8', '#ffffff', 'ozel', [], ['Kabuğunu hiç açmaz; içinden yalnızca minik gözleri görünür.', 'Kabuğunu açınca içinde pırıl pırıl bir inci parlar.', 'Yelpaze kabuklu inci hatun; incileri dilek tutanlara şans getirir.'], { su: 1 }],
  [['Yunuscuk', 'Yunusbey', 'Dalgaşah'], ['su', 'su', 'ruh'], 'yunus', '#5aa0e0', '#e8f4ff', '#ffe08a', 'hizli', [], ['Gemilerin önünde zıplayarak oyun oynar.', 'Kaybolan denizcilere limanın yolunu gösterir.', 'Dalgaların hükümdarı; zihniyle bütün denizdeki yunusları çağırır.'], { su: 1 }],
  [['Balinacık', 'Balina', 'Ummanbaba'], 'su', 'balina', '#3a5a9a', '#e0e8f4', '#8af0ff', 'tank', [], ['Annesinin peşinden ayrılmayan tombul bir yavru.', 'Fıskiyesinden fışkırttığı su gökkuşakları yaratır.', 'Sırtında koca bir ada taşır; denizciler onu kara sanıp üstünde konaklar.'], { su: 1 }],
  // ---- NORMAL
  [['Rakuncuk', 'Maskeli', 'Gecehırsızı'], ['normal', 'normal', 'karanlik'], 'tilki', '#8a8a9a', '#e8e8f0', '#ffd84a', 'hizli', ['orman', 'perili'], ['Gözlerinin etrafındaki kara leke maske gibidir.', 'Geceleri kampçıların yiyeceklerini aşırır.', 'Hiç yakalanmamış efsanevi bir gece hırsızı.'], { k: 'yuvarlak', ku3: 'kabarik' }],
  [['Keçicik', 'Dağkeçisi', 'Sarpboynuz'], 'normal', 'keci', '#d8c8b0', '#fff8f0', '#ffd040', 'denge', ['yayla', 'zirve'], ['Sarp kayalıklara bile kolayca tırmanır.', 'Sakalını okşayarak bilgece düşünür.', 'Dağların en yüksek tepesinde nöbet tutan ihtiyar keçi.'], { ek: { hepsi: { skc: '#f4f0e8' } } }],
  [['Enikcik', 'Çobanit', 'Kangalbey'], 'normal', 'tilki', '#d8c098', '#fff4e0', '#ffd040', 'guclu', ['cayir', 'yayla'], ['Tombul patileriyle her şeyin peşinden koşar.', 'Sürüleri kurtlara karşı korur.', 'Sadık ve güçlü bir bekçi; bir kurt sürüsünü tek başına durdurur.'], { k: 'sarkik', ku: 'uzun', ku3: 'uzun', goz3: 'kizgin' }],
  [['Tilkicik', 'Kurnaz', 'Dokuzkuyruk'], ['normal', 'normal', 'peri'], 'tilki', '#e8803a', '#fff0d8', '#ffe08a', 'hizli', ['orman', 'cayir'], ['Kızıl kuyruğunu sallayarak herkesi kandırır.', 'Kurnazlığıyla ünlüdür; tuzaklara asla düşmez.', 'Her kuyruğu ayrı bir büyü saklar.']],
  [['Ayıcık', 'Bozayı', 'Dağayısı'], 'normal', 'ayi', '#8a6a4a', '#e8d0b0', '#ffd040', 'guclu', ['orman', 'zirve'], ['Bal bulduğunda dünyayı unutur.', 'Ormanda yürüdüğünde ağaçlar bile yol verir.', 'Dağların sahibi; kükremesi vadileri titretir.']]
];
const slug = s => s.toLocaleLowerCase('tr').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/â/g, 'a').replace(/[^a-z0-9]/g, '');
if (typeof EK_SOY !== 'undefined') YENI_SOY.push(...EK_SOY);
const EK_AMFIBI = new Set();
const YASAM = {}; // id0 -> yaşam alanları
const SU_SOY = new Set(); // yalnızca suda yaşayan soylar (olta ile)
YENI_SOY.forEach(([adlar, tip, ark, r, kr, v, profil, yer, ac, o = {}], i) => {
  const ids = adlar.map(slug), t3 = Array.isArray(tip) ? tip[2] : tip, t1 = Array.isArray(tip) ? tip[0] : tip;
  const h = (i * 7919) % 5, og = 'oto_' + ids[0];
  OGRENME[og] = ogrenmeUret(t1, t3, o.nadir);
  YASAM[ids[0]] = yer; if (o.su) SU_SOY.add(ids[0]); if (o.amfibi) EK_AMFIBI.add(ids[0]);
  SOYLAR.push({ ids, ad: adlar, tip, b: PROFIL[profil].map((x, j) => x + ((h + j) % 3) * 2 - 2), ev: o.nadir ? [30, 48] : [16 + h, 33 + h], og, yak: o.nadir ? 45 : 190 - h * 10, exp: o.nadir ? 72 : 58 + h, ac, s: arkUret(ark, r, kr, v, o), nadir: o.nadir });
});

// ---------- EFSANEVİLER (tek aşamalı) ----------
const EFSANEVI = [
  { id: 'zumruduanka', ad: 'Zümrüdüanka', tip: 'ates', b: [100, 115, 95, 110], imza: 'anka', yer: ['volkan', 13, 4], ac: 'Kaf Dağı\'nın ardında yaşayan, küllerinden yeniden doğan zümrüt kanatlı kuş.',
    s: { g: 'dik', bas: 1, k: 'tepe', tc: '#3ae8a0', x: ['kanatBuyuk', 'tuyKuyruk', 'alevTac', 'gaga', 'isinlar', 'isaret'], r: '#16a070', kr: '#f8e8a0', v: '#ffd84a', kc: '#0e7a5e', goz: 'yarik', atc: '#3ae8a0', atc2: '#e8fff0', gc: '#ffd84a' } },
  { id: 'sahmeran', ad: 'Şahmeran', tip: 'zehir', b: [105, 100, 100, 105], imza: 'sahmeran', yer: ['bataklik', 12, 12], ac: 'Yılanların bilge kraliçesi; bütün şifaların sırrını bildiği anlatılır.',
    s: { g: 'yilan', bas: 1, x: ['kapuson', 'tac', 'isaret', 'yildizlar'], r: '#2e8a6e', kr: '#f8e0b0', v: '#ffd84a', basR: '#f0c8a0', goz: 'parlayan', boy: 1.15 } },
  { id: 'tulpar', ad: 'Tulpar', tip: 'ruzgar', b: [95, 105, 90, 130], imza: 'gokkosu', yer: ['yayla', 11, 13], ac: 'Kanatlı efsanevi at; bir günde dünyanın çevresini dolaşabilir.',
    s: { g: 'dortayak', bas: 1, k: 'sivri', ku: 'kabarik', x: ['yele', 'kanatBuyuk', 'isinlar', 'isaret'], r: '#eeeef8', kr: '#ffffff', v: '#7ac8ff', yc: '#a8c0ff', kc: '#c8d8ff', goz: 'parlayan' } },
  { id: 'bozkurt', ad: 'Bozkurt', tip: 'ruh', b: [100, 115, 95, 115], imza: 'ayulumasi', yer: ['orman', 13, 6], ac: 'Yolunu kaybedenleri dağlardan geçirip kurtaran gümüş tüylü kadim kurt.',
    s: { g: 'dortayak', bas: 1, k: 'sivri', ku: 'cok', x: ['yele', 'isinlar', 'isaret', 'pence'], r: '#8a8aa0', kr: '#e8e8f0', v: '#a8f0ff', goz: 'parlayan', agiz: 'dis' } },
  { id: 'karakoncolos', ad: 'Karakoncolos', tip: 'karanlik', b: [110, 115, 100, 90], imza: 'zemheri', yer: ['perili', 3, 18], ac: 'Zemheri gecelerinde dolaşır; bilmecesini bilemeyenleri dondurduğu söylenir.',
    s: { g: 'golem', bas: 1, k: 'boynuz', x: ['zincir', 'buzKristal', 'isaret'], r: '#3a3448', kr: '#6a6a8a', v: '#ff4a6a', goz: 'parlayan', agiz: 'sirit', elC: '#2a2438' } },
  { id: 'tepegoz', ad: 'Tepegöz', tip: 'tas', b: [120, 120, 110, 60], imza: 'tepegoz', yer: ['zirve', 4, 14], ac: 'Alnındaki tek gözüyle her şeyi gören, dağ boyunda bir dev.',
    s: { g: 'golem', bas: 1, k: 'boynuz', x: ['zirh', 'isaret', 'dis'], r: '#a8886a', kr: '#e8d0b0', v: '#ff8a3a', goz: 'tek', basR: '#c8a07a' } },
  { id: 'yelbegen', ad: 'Yelbegen', tip: 'ejder', b: [110, 125, 100, 95], imza: 'yelbegen', yer: ['tapinak', 16, 12], ac: 'Çok başlı kadim ejder; nefesiyle dağları yerinden oynatır.',
    s: { g: 'dik', bas: 1, k: 'boynuz', x: ['cokBas', 'kanatBuyuk', 'isinlar', 'pence'], basSay: 4, r: '#5a2a6a', kr: '#e8c8a0', v: '#ff5a3a', goz: 'yarik', agiz: 'dis' } },
  { id: 'umay', ad: 'Umay', tip: 'peri', b: [110, 95, 105, 110], imza: 'umay', yer: ['cayir', 3, 3], ac: 'Yeni doğanları ve yuvaları koruyan, ak kanatlı kutlu kuş.',
    s: { g: 'dik', bas: 1, k: 'tepe', x: ['kanatBuyuk', 'tuyKuyruk', 'hale', 'gaga', 'isinlar', 'yildizlar'], r: '#f4ecdc', kr: '#ffffff', v: '#ffc8a0', tc: '#ffd060', kc: '#f8f0e0', goz: 'parlayan' } },
  { id: 'erlik', ad: 'Erlik', tip: 'hayalet', b: [105, 120, 95, 100], imza: 'erlik', yer: ['magara', 4, 4], ac: 'Yeraltı dünyasının hükümdarı; zincirleri kaybolmuş ruhları bağlar.',
    s: { g: 'kukuleta', yuz: 'kukuleta', x: ['zincir', 'isinlar', 'alevTac', 'isaret', 'yildizlar'], r: '#2a1a3a', kr: '#5a3a6a', v: '#7af0c8', atc: '#5af0b0', atc2: '#d8fff0', elC: '#c8c0d0', boy: 1.15 } },
  { id: 'ayazata', ad: 'Ayaz Ata', tip: 'buz', b: [110, 105, 110, 90], imza: 'ayaz', yer: ['karli', 18, 3], ac: 'Kışın ilk ayazını getiren ak sakallı ihtiyar; nefesi her yeri karla örter.',
    s: { g: 'insan', bas: 1, x: ['sakal', 'pelerin', 'tac', 'buzKristal', 'isinlar'], skc: '#ffffff', r: '#4a7ad0', kr: '#e8f4ff', v: '#bfefff', goz: 'parlayan', basR: '#f0d8c8', pc: '#2a4a9a' } },
  { id: 'suiyesi', ad: 'Su İyesi', tip: 'su', b: [115, 100, 105, 100], imza: 'suiyesi', yer: ['sahil', 4, 4], ac: 'Göllerin ve denizlerin koruyucu ruhu; suları kirletenlere öfkelenir.',
    s: { g: 'dik', bas: 1, k: 'yuzgec', x: ['yele', 'tac', 'yildizlar', 'halkalar', 'yuzgecKol', 'isaret'], r: '#2a78c8', kr: '#c8f0ff', v: '#8affff', yc: '#5ad8ff', goz: 'parlayan', boy: 1.1 } }
];
EFSANEVI.forEach(e => {
  const H = HAVUZ[e.tip];
  OGRENME['ef_' + e.id] = [[1, H[0]], [1, H[5]], [20, H[1]], [30, H[3]], [40, H[4]], [50, e.imza]];
  SOYLAR.push({ ids: [e.id], ad: [e.ad], tip: e.tip, b: e.b, ev: [], og: 'ef_' + e.id, yak: 8, exp: 110, ac: [e.ac], s: [Object.assign({}, e.s)], efsane: 1, tek: 1 });
});

// ---------- TUR tablosu ----------
const TUR = {};
const TUR_SIRA = [];
SOYLAR.forEach((soy, si) => {
  soy.ids.forEach((id, i) => {
    if (TUR[id]) console.warn('Çift kimlik:', id);
    const k = soy.tek ? 1 : [1, 1.38, 1.75][i];
    TUR[id] = {
      id, ad: soy.ad[i], tip: Array.isArray(soy.tip) ? soy.tip[i] : soy.tip,
      b: soy.b.map(v => Math.round(v * k)), exp: Math.round(soy.exp * (soy.tek ? 3.4 : [1, 2.2, 3.4][i])),
      yak: soy.tek ? soy.yak : Math.max(3, Math.round(soy.yak * [1, .5, .25][i])), og: soy.og, ac: soy.ac[i],
      ev: i < soy.ids.length - 1 ? [soy.ids[i + 1], soy.ev[i]] : null, s: soy.s[i], asama: soy.tek ? 3 : i + 1, soy: si, efsane: soy.efsane, tek: soy.tek
    };
    TUR_SIRA.push(id);
  });
});

// ---------- Vahşi ottomon tablolarına yeni türleri ekle ----------
function vahsiGenislet(haritalar) {
  for (const id0 in YASAM) {
    const soy = SOYLAR[TUR[id0].soy];
    for (const hk of YASAM[id0]) {
      const h = haritalar[hk]; if (!h || !h.vahsi) continue;
      const lo = Math.min(...h.vahsi.map(v => v[1])), hi = Math.max(...h.vahsi.map(v => v[2]));
      const orta = (lo + hi) / 2, a = orta >= soy.ev[1] ? 2 : orta >= soy.ev[0] ? 1 : 0;
      h.vahsi.push([soy.ids[a], lo, hi, soy.nadir ? 3 : 7]);
    }
  }
}
