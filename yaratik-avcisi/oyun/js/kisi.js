"use strict";
// =====================================================================
//  v10 — Dünya karakterleri: 2× çözünürlükte (32×40) ayrıntılı çizim
//  Yüz (kaş, göz parıltısı, burun, ağız), kıvrımlı şalvar, işlemeli yelek,
//  altın şeritli kaftan, kuşak düğümü, püsküllü fes, sarık, yemeni...
//  Dünya 2× tamponda çizildiği için bu ayrıntı ekranda görünür.
// =====================================================================
const KISI2_ON = {};
const kisiBoyut = [16, 20];
kisiResmi = function (st, yon, kare) {
  const anahtar = 'k2' + JSON.stringify(st) + yon + kare;
  let c = KISI2_ON[anahtar]; if (c) return c;
  c = tuval(32, 40); const g = c.getContext('2d');
  if (typeof kare === 'string') { durusCiz(g, st, kare); pikselle(c, [0x22, 0x1c, 0x2e], 110); return KISI2_ON[anahtar] = c; }
  if (yon === 'sol') { g.translate(32, 0); g.scale(-1, 1); }
  kisiCiz2(g, st, yon === 'sol' ? 'sag' : yon, kare);
  g.setTransform(1, 0, 0, 1, 0, 0);
  pikselle(c, [0x22, 0x1c, 0x2e], 110);
  return KISI2_ON[anahtar] = c;
};
function kisiCiz2(g, st, yon, kare) {
  const yan = yon === 'sag', arka = yon === 'yukari', on = yon === 'asagi';
  const ad = kare % 2 === 1 ? (kare === 1 ? 1 : -1) : 0;
  const ten = st.ten || '#f2c79b', tenK = koyu(ten, .84), tenA = acik(ten, .3);
  const sac = st.sac || '#4a2a1a', sacK = koyu(sac, .7), sacA = acik(sac, .28);
  const ust = st.ust || '#3b6fd8', ustK = koyu(ust, .74), ustA = acik(ust, .3);
  const alt = st.alt || '#34344a', altK = koyu(alt, .72), altA = acik(alt, .22);
  const kaf = st.kaftan, kafK = kaf && koyu(kaf, .7), kafA = kaf && acik(kaf, .28);
  const ayak = '#2a1e1a', ayakA = '#5a4434';
  const osm = !!st.osm;
  // ---------- pelerin (arkada) ----------
  if (st.pelerin && !arka) {
    const p = koyu(st.pelerin, .7);
    if (yan) { cokgen(g, [10, 18, 16, 18, 13 - ad, 34, 6 - ad, 34], p); R(g, 7 - ad, 33, 7, 1, koyu(p, .7)); }
    else { R(g, 6, 19, 20, 15, p); R(g, 6, 33, 20, 1, koyu(p, .7)); }
  }
  // ---------- bacaklar ----------
  const bacak = (x, y0, uz, renk, renkK, ayakX, yanAyak) => {
    if (osm) { // bol şalvar: dizde büzgü, bilekte daralır
      R(g, x - 1, y0, 6, uz - 3, renk); R(g, x + 3, y0, 2, uz - 3, renkK);
      R(g, x, y0 + uz - 3, 4, 3, renk); R(g, x + 3, y0 + uz - 3, 1, 3, renkK);
      R(g, x, y0 + 2, 1, uz - 6, acik(renk, .18)); R(g, x - 1, y0 + uz - 4, 6, 1, renkK);
    } else { R(g, x, y0, 4, uz, renk); R(g, x + 3, y0, 1, uz, renkK); R(g, x, y0, 1, uz, acik(renk, .15)); }
    const ax = ayakX !== undefined ? ayakX : x - (yanAyak ? 0 : 0);
    R(g, ax, y0 + uz, yanAyak ? 6 : 5, 2, ayak); R(g, ax + 1, y0 + uz, yanAyak ? 3 : 2, 1, ayakA);
    if (osm && yanAyak) R(g, ax + 5, y0 + uz - 1, 1, 1, ayak); // sivri çarık ucu
  };
  if (yan) {
    if (ad) { bacak(10, 27, 7, altK, koyu(altK, .8), 9, true); bacak(17, 27, 8, alt, altK, 17, true); } // arka bacak kalkık, ön bacak ileri
    else { bacak(12, 27, 8, altK, koyu(altK, .8), 12, true); bacak(15, 27, 8, alt, altK, 15, true); }
  } else {
    const kL = ad > 0 ? 3 : 0, kR = ad < 0 ? 3 : 0;
    bacak(10, 27, 8 - kL, alt, altK, 9); bacak(18, 27, 8 - kR, alt, altK, 18);
  }
  // ---------- gövde ----------
  const govde = () => {
    if (yan) { R(g, 11, 18, 11, 11, ust); R(g, 11, 18, 3, 11, ustK); R(g, 20, 19, 2, 9, ustA); R(g, 12, 18, 9, 1, ustA); }
    else {
      R(g, 9, 18, 14, 11, ust); R(g, 8, 19, 16, 9, ust);
      R(g, 20, 19, 4, 9, ustK); R(g, 8, 19, 2, 8, ustA);
      if (on) { R(g, 14, 18, 4, 2, tenK); R(g, 15, 20, 2, 1, ustK); R(g, 16, 21, 1, 7, ustK); } // yaka ve düğme hattı
      else R(g, 9, 18, 14, 1, ustK);
    }
  };
  govde();
  // kaftan: dizlere kadar uzun, önü açık, altın şeritli
  if (kaf) {
    if (yan) {
      cokgen(g, [10, 18, 22, 18, 23 + ad, 33, 9 - ad, 33], kaf); R(g, 10, 18, 3, 14, kafK); R(g, 20, 19, 2, 12, kafA);
      R(g, 9 - ad, 32, 15 + ad * 2, 1, kafK); R(g, 21, 20, 1, 12, ALTIN[2]);
    } else {
      cokgen(g, [8, 18, 24, 18, 25, 33, 7, 33], kaf); R(g, 20, 19, 5, 14, kafK); R(g, 8, 19, 2, 13, kafA);
      R(g, 7, 32, 18, 1, kafK); R(g, 7, 33 - (ad > 0 ? 1 : 0), 7, 1, kafK); R(g, 18, 33 - (ad < 0 ? 1 : 0), 7, 1, kafK);
      if (on) { // önü açık: içlik görünür, kenarlarda altın şerit ve düğmeler
        cokgen(g, [14, 18, 18, 18, 19, 33, 13, 33], st.ust || '#f4efe4'); R(g, 17, 20, 1, 12, koyu(st.ust || '#f4efe4', .85));
        R(g, 13, 18, 1, 15, ALTIN[2]); R(g, 18, 18, 1, 15, ALTIN[2]); R(g, 13, 18, 1, 15 - 12, ALTIN[3]);
        for (let y = 21; y < 30; y += 3) { R(g, 15, y, 2, 1, ALTIN[1]); R(g, 15, y, 1, 1, ALTIN[3]); }
        R(g, 8, 31, 17, 1, ALTIN[1]);
      } else { R(g, 15, 19, 1, 13, kafK); R(g, 8, 31, 17, 1, ALTIN[1]); }
    }
  }
  // yelek: işlemeli, altın kenarlı
  if (st.yelek) {
    const y = st.yelek, yK = koyu(y, .7), yA = acik(y, .3);
    if (arka) { R(g, 9, 18, 14, 8, y); R(g, 20, 18, 3, 8, yK); R(g, 9, 25, 14, 1, ALTIN[1]); for (let x = 11; x < 22; x += 3) R(g, x, 21, 1, 1, ALTIN[2]); }
    else if (yan) { R(g, 15, 18, 7, 8, y); R(g, 15, 18, 1, 8, ALTIN[2]); R(g, 20, 19, 2, 7, yK); R(g, 17, 20, 2, 1, yA); R(g, 18, 22, 1, 1, ALTIN[3]); }
    else {
      R(g, 8, 18, 6, 9, y); R(g, 18, 18, 6, 9, y); R(g, 21, 19, 3, 8, yK);
      R(g, 13, 18, 1, 9, ALTIN[2]); R(g, 18, 18, 1, 9, ALTIN[2]); R(g, 8, 26, 6, 1, ALTIN[1]); R(g, 18, 26, 6, 1, ALTIN[1]);
      // sırma işleme: küçük lale kıvrımları
      R(g, 10, 21, 2, 1, ALTIN[2]); R(g, 11, 20, 1, 1, ALTIN[3]); R(g, 10, 23, 1, 1, ALTIN[2]);
      R(g, 20, 21, 2, 1, ALTIN[2]); R(g, 20, 20, 1, 1, ALTIN[3]); R(g, 21, 23, 1, 1, ALTIN[2]);
    }
  }
  // kuşak: çizgili, önde düğümlü
  if (st.kusak) {
    const k = st.kusak, kK = koyu(k, .7);
    if (yan) { R(g, 11, 25, 11, 3, k); R(g, 11, 27, 11, 1, kK); R(g, 11, 26, 11, 1, acik(k, .3)); R(g, 10, 26, 2, 4, k); }
    else {
      R(g, 8, 25, 16, 3, k); R(g, 8, 27, 16, 1, kK); R(g, 8, 26, 16, 1, acik(k, .3));
      if (on) { R(g, 18, 25, 3, 3, kK); R(g, 18, 28, 2, 3, k); R(g, 20, 28, 1, 2, kK); }
    }
  }
  if (st.amblem && on) { elips(g, 16, 22.5, 3, 3, st.amblem); elips(g, 16, 22.5, 1.6, 1.6, ust); R(g, 15, 21, 1, 1, acik(st.amblem, .5)); }
  // çanta: kayışı göğüste çapraz
  if (st.canta) {
    const c2 = st.canta, cK = koyu(c2, .7), cA = acik(c2, .3);
    if (arka) { R(g, 10, 19, 12, 9, c2); R(g, 10, 27, 12, 1, cK); R(g, 11, 20, 10, 1, cA); R(g, 10, 22, 12, 1, cK); R(g, 15, 23, 2, 2, ALTIN[2]); }
    else if (yan) { R(g, 8, 21, 5, 7, c2); R(g, 8, 27, 5, 1, cK); R(g, 9, 22, 3, 1, cA); }
    else { for (let i = 0; i < 9; i++) R(g, 10 + i, 18 + i, 2, 1, cK); R(g, 20, 25, 5, 5, c2); R(g, 20, 29, 5, 1, cK); R(g, 21, 26, 3, 1, cA); R(g, 22, 27, 1, 1, ALTIN[2]); }
  }
  if (st.pelerin && arka) { const p = st.pelerin; R(g, 7, 18, 18, 16, p); R(g, 7, 18, 18, 2, acik(p, .3)); R(g, 21, 19, 4, 15, koyu(p, .75)); R(g, 7, 33, 18, 1, koyu(p, .6)); for (let x = 10; x < 22; x += 4) R(g, x, 22, 1, 10, koyu(p, .85)); }
  // ---------- kollar ----------
  const kolRenk = kaf || ust, kolK = kaf ? kafK : ustK, kolA = kaf ? kafA : ustA;
  if (yan) {
    const s = ad * 3;  // ileri-geri salınım
    cokgen(g, [15, 19, 19, 19, 19 + s, 27, 15 + s, 27], kolK); R(g, 16 + s, 19, 2, 7, kolRenk); R(g, 16, 19, 2, 2, kolA);
    if (kaf) R(g, 15 + s, 26, 4, 1, ALTIN[2]);
    R(g, 15 + s, 27, 4, 3, ten); R(g, 18 + s, 28, 1, 2, tenK);
  } else {
    const lY = ad > 0 ? -2 : ad < 0 ? 1 : 0, rY = ad < 0 ? -2 : ad > 0 ? 1 : 0;
    R(g, 5, 20 + lY, 3, 8, kolRenk); R(g, 5, 20 + lY, 1, 8, kolA); R(g, 6, 19 + lY, 3, 2, kolRenk);
    R(g, 24, 20 + rY, 3, 8, kolK); R(g, 23, 19 + rY, 3, 2, kolK);
    if (kaf) { R(g, 5, 27 + lY, 3, 1, ALTIN[2]); R(g, 24, 27 + rY, 3, 1, ALTIN[2]); }
    R(g, 5, 28 + lY, 3, 2, ten); R(g, 24, 28 + rY, 3, 2, tenK);
  }
  // ---------- baş ----------
  const tip = st.sacTip || 'kisa';
  // boyun
  R(g, 13, 16, 6, 3, tenK);
  if (yan) {
    R(g, 10, 5, 13, 12, ten); R(g, 11, 4, 11, 1, ten); R(g, 11, 17, 10, 1, ten);
    R(g, 10, 13, 3, 4, tenK); R(g, 22, 10, 2, 3, ten); R(g, 23, 11, 1, 2, tenK);           // burun
    R(g, 14, 10, 2, 3, tenK); R(g, 14, 11, 1, 1, '#d89a7a');                               // kulak
  } else {
    R(g, 9, 5, 14, 12, ten); R(g, 10, 4, 12, 1, ten); R(g, 10, 17, 12, 1, ten);
    R(g, 20, 6, 3, 11, tenK); R(g, 10, 6, 2, 3, tenA);
    if (on) { R(g, 7, 10, 2, 3, ten); R(g, 23, 10, 2, 3, tenK); R(g, 7, 11, 1, 1, '#d89a7a'); } // kulaklar
  }
  // saç
  if (tip !== 'kel') {
    if (arka) {
      R(g, 9, 3, 14, 13, sac); R(g, 10, 2, 12, 1, sac); R(g, 19, 4, 4, 12, sacK); R(g, 11, 4, 4, 2, sacA); R(g, 12, 7, 2, 4, sacA);
      for (let x = 10; x < 22; x += 3) R(g, x, 15, 2, 1, sacK);
    } else if (yan) {
      R(g, 10, 3, 13, 4, sac); R(g, 9, 4, 6, 9, sac); R(g, 9, 7, 2, 6, sacK); R(g, 12, 3, 6, 1, sacA); R(g, 19, 6, 3, 1, sacK);
      R(g, 16, 6, 3, 2, sac); R(g, 21, 6, 2, 2, sac);                                         // perçem
    } else {
      R(g, 9, 3, 14, 4, sac); R(g, 10, 2, 12, 1, sac); R(g, 8, 4, 2, 7, sac); R(g, 22, 4, 2, 7, sac);
      R(g, 10, 7, 3, 1, sac); R(g, 14, 7, 2, 2, sac); R(g, 19, 7, 3, 1, sac);                 // kakül
      R(g, 11, 3, 5, 1, sacA); R(g, 12, 4, 2, 1, sacA); R(g, 20, 4, 2, 3, sacK);
    }
    if (tip === 'uzun') {
      if (arka) { R(g, 8, 6, 16, 16, sac); R(g, 19, 6, 5, 16, sacK); R(g, 11, 8, 2, 12, sacA); R(g, 9, 21, 14, 1, sacK); }
      else if (yan) { R(g, 8, 6, 6, 15, sac); R(g, 8, 8, 2, 13, sacK); R(g, 11, 9, 1, 10, sacA); }
      else { R(g, 7, 6, 3, 15, sac); R(g, 22, 6, 3, 15, sacK); R(g, 8, 8, 1, 11, sacA); }
    }
    if (tip === 'atkuyrugu') {
      if (arka) { R(g, 14, 12, 4, 10, sac); R(g, 16, 12, 2, 10, sacK); R(g, 14, 12, 4, 1, '#d84a4a'); }
      else if (yan) { R(g, 5, 6, 5, 3, sac); R(g, 4, 8, 4, 9, sac); R(g, 4, 10, 2, 7, sacK); R(g, 8, 6, 2, 2, '#d84a4a'); }
    }
    if (tip === 'diken') { for (const x of [9, 13, 17, 21]) cokgen(g, [x, 4, x + 3, 4, x + 1.5, 0], sac); R(g, 13, 1, 1, 2, sacA); }
  } else {
    if (arka) { R(g, 9, 4, 14, 12, ten); R(g, 9, 10, 14, 5, sac); R(g, 19, 5, 4, 10, tenK); R(g, 12, 5, 4, 2, tenA); }
    else if (yan) { R(g, 9, 8, 5, 6, sac); R(g, 12, 4, 6, 1, tenA); }
    else { R(g, 8, 8, 2, 4, sac); R(g, 22, 8, 2, 4, sac); R(g, 12, 5, 4, 1, tenA); }
  }
  // yüz
  if (!arka) {
    const goz = '#1a1a2a';
    if (yan) {
      R(g, 18, 9, 3, 1, sacK);                                  // kaş
      R(g, 19, 10, 2, 3, goz); R(g, 19, 10, 1, 1, '#ffffff');   // göz ve parıltı
      R(g, 20, 15, 2, 1, '#a05a4a');                            // ağız
      R(g, 17, 13, 2, 1, '#f0a090');                            // yanak
    } else {
      R(g, 11, 9, 3, 1, sacK); R(g, 18, 9, 3, 1, sacK);
      R(g, 12, 10, 2, 3, goz); R(g, 18, 10, 2, 3, goz); R(g, 12, 10, 1, 1, '#ffffff'); R(g, 18, 10, 1, 1, '#ffffff');
      R(g, 15, 13, 2, 1, tenK);                                 // burun gölgesi
      R(g, 14, 15, 4, 1, '#a05a4a'); R(g, 15, 16, 2, 1, '#c87a6a');
      R(g, 10, 13, 2, 1, '#f0a090'); R(g, 20, 13, 2, 1, '#f0a090');
    }
    if (st.sakal) {
      const sk = st.sac && st.sac !== '#dddddd' ? koyu(st.sac, .95) : '#d8d8dc', skA = acik(sk, .3);
      if (yan) { R(g, 14, 13, 8, 4, sk); R(g, 15, 17, 6, 2, sk); R(g, 19, 14, 3, 1, sk); R(g, 20, 15, 2, 1, '#7a4a3a'); R(g, 16, 14, 2, 1, skA); }
      else { R(g, 11, 14, 10, 4, sk); R(g, 12, 18, 8, 2, sk); R(g, 13, 14, 6, 1, koyu(sk, .8)); R(g, 15, 15, 2, 1, '#7a4a3a'); R(g, 13, 16, 2, 1, skA); R(g, 14, 20, 4, 1, sk); }
    }
    if (st.maske) { const m = st.maske; if (yan) { R(g, 15, 12, 9, 5, m); R(g, 15, 12, 9, 1, acik(m, .3)); } else { R(g, 9, 12, 14, 5, m); R(g, 9, 12, 14, 1, acik(m, .3)); R(g, 20, 13, 3, 4, koyu(m, .8)); } }
  }
  // ---------- başlık ----------
  const sp = st.sapka, st2 = st.sapkaTip;
  if (st2 === 'fes' && sp) {
    const sK = koyu(sp, .7), sA = acik(sp, .3);
    cokgen(g, [10, 7, 22, 7, 21, 0, 11, 0], sp); R(g, 19, 1, 3, 6, sK); R(g, 12, 1, 2, 5, sA); R(g, 10, 6, 12, 1, sK);
    R(g, 11, 0, 10, 1, sA);
    // püskül: yürürken sallanır
    const pk = arka ? 15 : yan ? 11 : 20, sw = ad;
    R(g, 16, 0, 1, 1, '#1a1414');
    if (yan) { R(g, pk - 1, 0, 5, 1, '#1a1414'); R(g, pk - 1 - sw, 1, 2, 6, '#1a1414'); R(g, pk - 1 - sw, 7, 2, 1, '#3a2a2a'); }
    else { R(g, 16, 0, pk - 15, 1, '#1a1414'); R(g, pk + sw, 1, 2, 6, '#1a1414'); R(g, pk + sw, 7, 2, 1, '#3a2a2a'); }
  } else if (st2 === 'kavuk') {
    const sr = '#f4efe4', srK = '#d6ccb8';
    elips(g, 16, 4.5, 9.5, 4.8, sr); R(g, 7, 6, 18, 2, sr);
    for (let i = 0; i < 4; i++) { g.strokeStyle = srK; g.lineWidth = 1; g.beginPath(); g.moveTo(7, 4 + i * 1.3); g.quadraticCurveTo(16, 1 + i * 2.2, 25, 4 + i * 1.3); g.stroke(); }
    R(g, 7, 7, 18, 1, srK); R(g, 20, 2, 4, 5, '#e6ddcc');
    R(g, 13, 0, 6, 3, sp || '#c8402e'); R(g, 14, 0, 2, 1, acik(sp || '#c8402e', .4));
  } else if (st2 === 'yemeni') {
    const y = sp || '#e07a8a', yK = koyu(y, .74), yA = acik(y, .35);
    elips(g, 16, 6, 9.5, 5.5, y); R(g, 7, 6, 18, 3, y); R(g, 10, 1, 8, 2, yA);
    if (arka) { R(g, 7, 6, 18, 14, y); R(g, 19, 7, 6, 13, yK); cokgen(g, [10, 19, 22, 19, 16, 24], y); }
    else if (yan) { R(g, 8, 6, 7, 13, y); R(g, 8, 8, 2, 11, yK); cokgen(g, [8, 18, 15, 18, 10, 23], y); }
    else { R(g, 7, 7, 3, 12, y); R(g, 22, 7, 3, 12, yK); R(g, 7, 18, 4, 2, y); R(g, 21, 18, 4, 2, yK); }
    // oyalı kenar ve çiçek benekleri
    const ben = ['#f8e060', '#ffffff', '#6ac8a0'];
    for (let x = 9, i = 0; x < 24; x += 3, i++) R(g, x, on ? 8 : 4 + (i % 2), 1, 1, ben[i % 3]);
    if (on) for (let x = 8; x < 25; x += 2) R(g, x, 9, 1, 1, '#f8e060');
  } else if (st2 === 'bork') {
    const b0 = '#f4f0e6', bK = '#d4ccbc';
    R(g, 10, 0, 12, 8, b0); R(g, 19, 0, 3, 8, bK); R(g, 10, 6, 12, 2, ALTIN[1]); R(g, 10, 6, 12, 1, ALTIN[2]);
    R(g, 15, 0, 2, 6, ALTIN[2]); R(g, 15, 0, 1, 2, ALTIN[3]);  // kaşıklık
    if (yan) { cokgen(g, [10, 2, 12, 2, 8, 16, 4, 16], bK); cokgen(g, [10, 2, 11, 2, 7, 15, 5, 15], b0); }
    if (arka) { R(g, 11, 6, 10, 10, bK); R(g, 12, 6, 8, 9, b0); }
  } else if (st2 === 'kalpak') {
    const k = sp || '#4a3a2e', kK = koyu(k, .7), kA = acik(k, .25);
    R(g, 9, 0, 14, 8, k); R(g, 19, 0, 4, 8, kK); R(g, 9, 7, 14, 1, kK);
    for (let y = 1; y < 7; y += 2) for (let x = 10 + (y % 4 === 1 ? 0 : 1); x < 22; x += 3) R(g, x, y, 1, 1, kA);
  } else if (sp) {
    const sK = koyu(sp, .7), sA = acik(sp, .3);
    if (st2 === 'bere') { elips(g, 16, 4.5, 9, 4, sp); R(g, 7, 5, 18, 3, sp); R(g, 7, 7, 18, 1, sK); R(g, 11, 2, 5, 1, sA); R(g, 15, 0, 2, 1, sK); }
    else {
      elips(g, 16, 5, 8, 4.5, sp); R(g, 8, 5, 16, 3, sp); R(g, 10, 2, 5, 2, sA); R(g, 20, 3, 4, 4, sK);
      if (on) { R(g, 8, 7, 16, 2, sK); R(g, 9, 8, 14, 1, koyu(sK, .8)); }
      else if (yan) { R(g, 18, 7, 8, 2, sK); }
      else R(g, 8, 7, 16, 1, sK);
      if (st.sapkaLogo && on) { R(g, 14, 3, 4, 3, st.sapkaLogo); R(g, 15, 4, 2, 1, sp); }
    }
  }
}
// Namaz duruşları (kıbleye dönük, arkadan görünüş): ayakta çizilen arka görünüş
// dilimlenip yeniden dizilir: rükû (eğilme), secde (alın yere), oturuş (ka'de)
function durusCiz(g, st, durus) {
  const t = tuval(32, 40), tg = t.getContext('2d'); kisiCiz2(tg, st, 'yukari', 0);
  const bas = [0, 0, 32, 18], govde = [0, 18, 32, 10], bacak = [0, 28, 32, 12];
  const dil = (d, x, y, w, h) => g.drawImage(t, d[0], d[1], d[2], d[3], x, y, w, h);
  const alt = st.alt || '#34344a', altK = koyu(alt, .72), kaf = st.kaftan;
  if (durus === 'ruku') {
    dil(bacak, 0, 28, 32, 12);
    dil(govde, -1, 21, 34, 8); R(g, 8, 21, 16, 1, acik(kaf || st.ust || '#3b6fd8', .35));
    dil(bas, 3, 8, 26, 15);
  } else if (durus === 'secde') {
    // ayak tabanları
    R(g, 9, 35, 5, 2, '#3a2a22'); R(g, 18, 35, 5, 2, '#3a2a22'); R(g, 10, 35, 3, 1, '#c8a080'); R(g, 19, 35, 3, 1, '#c8a080');
    R(g, 7, 30, 18, 6, kaf || alt); R(g, 20, 30, 5, 6, koyu(kaf || alt, .72));
    dil(govde, -2, 22, 36, 10); elips(g, 16, 23, 9, 2.4, acik(kaf || st.ust || '#3b6fd8', .25));
    dil([0, 0, 32, 12], 6, 15, 20, 8);
  } else if (durus === 'oturus') {
    R(g, 6, 31, 20, 5, kaf || alt); R(g, 6, 35, 20, 1, koyu(kaf || alt, .65)); R(g, 20, 31, 6, 5, koyu(kaf || alt, .75));
    R(g, 9, 35, 5, 2, '#3a2a22'); R(g, 18, 35, 5, 2, '#3a2a22'); R(g, 10, 36, 3, 1, '#c8a080'); R(g, 19, 36, 3, 1, '#c8a080');
    dil(govde, 0, 23, 32, 9); dil(bas, 0, 6, 32, 18);
  } else { // kıyam
    dil([0, 0, 32, 40], 0, 0, 32, 40);
  }
}
// eski 16×20 çizimlerle aynı yerde (16×20 mantıksal boyutta) çizilsin
KISI_ON && Object.keys(KISI_ON).forEach(k => delete KISI_ON[k]);
