"use strict";
// =====================================================================
//  v26 — OTTOMON MODELLERİ
//  Her soyun her aşaması (anatomi_veri24 tasarımı + renk paleti) yeni
//  nakış şablonlarına çevrilir; OZEL tablosu bazı soyları elle modeller.
// =====================================================================
(function () {
  if (typeof SB26 === 'undefined') return;
  const GOZ = { ates: '#ffb020', su: '#2a8af0', bitki: '#3ab84a', normal: '#8a5a2a', ruzgar: '#2ac0e8', elektrik: '#ffd020', buz: '#5ad0ff', tas: '#c88a3a', hayalet: '#a070ff', karanlik: '#e8324a', zehir: '#b84ae8', metal: '#3ad8e8', ejder: '#6a5aff', peri: '#ff6ab8', ruh: '#ff5ad0' };
  const TUYLU = ['tilki', 'kurt', 'kedi', 'ayi', 'koyun', 'keci', 'rakun', 'kunduz', 'tavsan', 'kostebek', 'kirpi', 'deve', 'at', 'geyik', 'zurafa', 'boga', 'tapir'];
  const DESEN = { benek: 'benek', kaplan: 'kaplan', serit: 'serit', halka: 'halka', yildiz: 'yildiz', damar: 'damar', cini: 'cini', rumi: 'cini', simsek: 'kaplan', goz: 'benek' };
  const TAS = { ates: '#ff4a2a', su: '#2aa8ff', bitki: '#3ad86a', normal: '#e8a030', ruzgar: '#7ae8ff', elektrik: '#ffd820', buz: '#9ae8ff', tas: '#c87a3a', hayalet: '#a070ff', karanlik: '#c02a5a', zehir: '#b84ae8', metal: '#5ad8e8', ejder: '#6a5aff', peri: '#ff6ab8', ruh: '#ff5ad0' };
  const ALEVT = { ates: 'kor', su: 'mavi', buz: 'mavi', elektrik: 'altin', bitki: 'yesil', zehir: 'mor', hayalet: 'mor', karanlik: 'mor', ruh: 'mor', peri: 'mor', ejder: 'mor', ruzgar: 'beyaz', metal: 'mavi', normal: 'altin', tas: 'kor' };

  // elle modellenen soylar: aşama başına ek ayar (şablon parametrelerinin üstüne yazar)
  const OZEL = {
    0: [{ tur: 'tilki', kuyruk: 'alevpuf', kuyrukBoy: 1.25, kulak: 'tilki', kulakBoy: 1.05, tuy: .32, yanak: 1, desen: null, kolye: 1, goz: '#2a9af0' },
      { tur: 'kurt', kuyruk: 'alevpuf', kuyrukBoy: 1.15, kulak: 'sivri', puskul: 1, tuy: .34, sirt: 'alev', sirtSayi: 4, kanat: null, kolye: 1, desen: 'kaplan', ayak: 'pence', goz: '#2a9af0' },
      { tur: 'kurt', renk: ['#c0381e', '#ffd6a0', '#ffd040'], koyuRenk: '#5a1a14', kuyruk: 'alev', kuyrukSayi: 3, kulak: 'sivri', tuy: .36, boynuz: 'yay', yele: 1, kanat: 'alev', kanatBoy: 1.1, kolye: 1, gozTip: 'keskin', agiz: 'dis', ayak: 'pence', goz: '#ffd040' }],
  };

  function cevir(tur, D) {
    const P = D.P, p = D.p || {}, a = D.asama || 2, tip = tur.tip;
    const renk = [P.ra || p.a || '#8a8ab8', P.rb || p.b || '#e8e8f8', P.rc || p.c || '#ffd040'];
    const o = { asama: a, renk, goz: p.g || GOZ[tip] || '#3a8af0', tohum: 1013 + (tur.soy || 0) * 97 + a * 31, tasRenk: TAS[tip], alevTip: ALEVT[tip] || 'kor', kristalRenk: tip === 'buz' ? '#bff4ff' : tip === 'elektrik' ? '#fff27a' : tip === 'karanlik' || tip === 'hayalet' ? '#c08aff' : tip === 'bitki' ? '#9aff8a' : tip === 'ates' ? '#ffb05a' : '#9ae8ff', isikRenk: ALEVT[tip] };
    o.alevTip2 = tip === 'ates' ? 'altin' : ALEVT[tip] || 'altin';
    o.koyuRenk = p.d;
    const k = (n, v) => { if (P[n] != null) o[n] = v === undefined ? P[n] : v; };
    ['kuyruk', 'kanat', 'kanatBoy', 'kanatAcik', 'sirt', 'boynuz', 'tac', 'gozSayi', 'basSayi', 'kuyrukSayi', 'el', 'pelerin', 'ucar', 'govde', 'sisman', 'kese', 'baslik', 'sargi', 'biyik', 'kok', 'zirh', 'kemik', 'yun', 'boyun', 'basOran', 'ayakli', 'kol', 'gaga', 'yaprakSayi', 'yanak', 'eyer', 'kabuk', 'dev'].forEach(n => k(n));
    if (P.boy) o.boy = P.boy;
    if (D.efsane) o.boy = (o.boy || 1) * 1.12;
    if (P.kuyrukUz) o.kuyrukBoy = P.kuyrukUz;
    if (P.kuyrukAci != null) o.kuyrukAci = P.kuyrukAci;
    if (P.kuyrukKiv != null) o.kuyrukKiv = P.kuyrukKiv;
    if (P.kulak) { o.kulak = P.kulak === 'puskul' ? 'sivri' : P.kulak === 'kesik' ? 'sivri' : P.kulak; if (P.kulak === 'puskul') o.puskul = 1; if (P.kulak === 'kesik') o.kulakBoy = .7; }
    if (P.kulakUz) o.kulakBoy = P.kulakUz;
    if (P.burun != null) o.burun = P.burun;
    if (P.goz === 'keskin' || P.goz === 'yarik') o.gozTip = P.goz;
    if (P.kizgin) o.kizgin = 1;
    if (P.agiz === 'dis' || P.agiz === 'fildisi') o.agiz = 'dis';
    if (P.agiz === 'fildisi') o.fildisi = 1;
    if (P.agiz === 'genis' || P.agiz === 'acik') o.agiz = 'acik';
    if (P.yele) o.yele = P.yele === 'boyun' ? 'boyun' : 1;
    if (P.hortum) o.hortum = 1;
    if (P.tuylu || TUYLU.includes(P.tip)) o.tuy = .28;
    if (P.plan === 'kus') o.tuy = .18;
    if (P.desen === 'pul') { o.doku = 'pul'; }
    else if (P.desen === 'zirh') o.zirh = 1;
    else if (P.desen === 'eyer') o.eyer = 1;
    else if (P.desen && DESEN[P.desen]) { o.desen = DESEN[P.desen]; o.dc = renk[2]; }
    if (['kertenkele', 'timsah', 'dino'].includes(P.tip) || P.plan === 'yilan') o.doku = o.doku || 'pul';
    if (P.kose) o.kose = 1;
    const mat = {};
    if (P.tas || tip === 'tas' && ['dort', 'dik', 'iki'].includes(P.plan)) { mat.ana = { doku: 'tas' }; o.kose = o.kose || (P.tas ? 1 : 0); }
    if (P.metal || tip === 'metal') mat.ana = Object.assign(mat.ana || {}, { parla: .9, parlaUs: 18 });
    if (D.saydam) { o.saydam = 1; mat.ana = Object.assign(mat.ana || {}, { alfa: 205 }); }
    if (Object.keys(mat).length) o.mat = mat;
    // takı: kafası olan canlılarda
    const kafali = !['nesne', 'bitki', 'balcik', 'salyangoz', 'ahtapot', 'bocek'].includes(P.plan);
    if (kafali && (a > 1 || (tur.soy || 0) % 2 === 0)) o.kolye = 1;
    if (P.plan === 'ruh' && P.tip !== 'cin') o.kolye = 0;
    o.tur = P.tip;
    // elle modelleme
    const oz = OZEL[tur.soy]; if (oz && oz[a - 1]) Object.assign(o, oz[a - 1]);
    for (const n in o) if (o[n] === null) delete o[n];
    switch (P.plan) {
      case 'dort': return SB26.dort(o);
      case 'iki': return SB26.dik(Object.assign({}, o, { tur: P.tip || 'insan' }));
      case 'dik': return SB26.dik(Object.assign({}, o, { tur: P.tip || 'insan' }));
      case 'kus': return SB26.kus(o);
      case 'yilan': return SB26.yilan(o);
      case 'balik': return SB26.balik(o);
      case 'bocek': return SB26.bocek(o);
      case 'bitki': return SB26.bitki(o);
      case 'ruh': return SB26.ruh(o);
      case 'nesne': return SB26.nesne(o);
      case 'ahtapot': return SB26.ahtapot(o);
      case 'balcik': return SB26.balcik(o);
      case 'kurbaga': return SB26.kurbaga(o);
      case 'salyangoz': return SB26.salyangoz(o);
    }
    return null;
  }
  window.OTT26 = function (tur, D) { try { return cevir(tur, D); } catch (e) { console.warn('ott26', tur && tur.id, e && e.stack); return null; } };
  window.OTT26.OZEL = OZEL;
})();
