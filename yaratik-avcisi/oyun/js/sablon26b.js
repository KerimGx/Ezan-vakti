"use strict";
// =====================================================================
//  v26 — NAKIŞ ŞABLONLARI (2): dik/iki ayaklı, kuş, yılan, balık, böcek,
//  bitki, ruh, nesne, ahtapot, balçık, kurbağa, salyangoz
//  Birimler: ayak tabanı y=0, yukarı eksi; yüz sola bakar; z izleyiciye.
// =====================================================================
(function () {
  if (typeof SB26 === 'undefined' || typeof M26 === 'undefined') return;
  const { E, T, R, S } = M26, PI = Math.PI;
  const { yeni, ekle, kulak, yaprak, alev, kristal, boynuz, kuyruk, kanat, sirt, kolye, goz, bas, tac, son } = SB26;
  const ac = (x, y, a, l) => [x + Math.cos(a) * l, y + Math.sin(a) * l];
  const lerp = (a, b, t) => a + (b - a) * t;
  const AS = o => o.asama || 2;
  const olc = (o, b1, b2, b3) => [0, b1, b2, b3][AS(o)];

  // ---------------- el / pençe ----------------
  function el(b, tip, x, y, z, s, a, uz, o = {}) {
    const m = o.m || 'ana', u = uz ? 1 : 0, g = 'el' + u;
    switch (tip) {
      case 'yumruk': ekle(b, E(x, y, z, s * 1.25, s * 1.1, s * 1.05, m, { g, uzak: u })); for (let i = 0; i < 3; i++) b.cizgi.push({ p: b.parca[b.parca.length - 1], yollar: [[x - s * .9, y - s * .3 + i * s * .35, x - s * .3, y - s * .3 + i * s * .35]], lw: .25 }); break;
      case 'alev': ekle(b, E(x, y, z, s * .7, s * .7, s * .6, m, { g, uzak: u })); alev(b, x, y, z + 1, s * 2.6, s * .8, -PI / 2 - .3, 'alev', 3); break;
      case 'kiskac': { ekle(b, E(x, y, z, s, s * .8, s * .8, 'vurgu', { g, uzak: u })); const [px, py] = ac(x, y, a, s * .9); ekle(b, E(...ac(px, py, a - .45, s * .9), z, s * 1.05, s * .5, s * .5, 'vurgu', { a: a - .45, uzak: u, g: 'k1' + u })); ekle(b, E(...ac(px, py, a + .45, s * .75), z - .3, s * .85, s * .38, s * .4, 'vurgu', { a: a + .45, uzak: u, g: 'k2' + u })); break; }
      case 'dokunac': { const p = [[x, y - s, z, s * .55]]; for (let i = 1; i <= 5; i++) p.push([x - Math.sin(i * .7) * s * 1.1, y + i * s * .55, z, s * .55 * (1 - i * .15)]); ekle(b, T(p, m, { g, uzak: u, desen: 'halka', dn: 5 })); break; }
      case 'yaprak': yaprak(b, x, y, z, s * 3, s * .9, a, 'yaprak', u); break;
      case 'kilic': { ekle(b, E(x, y, z, s * .75, s * .75, s * .7, m, { g, uzak: u })); const [bx, by] = ac(x, y, -PI / 2 - .35, s * .5); ekle(b, T([[bx + s * .7, by + s * .25, z + 1, s * .25], [bx - s * .7, by - s * .25, z + 1, s * .25]], 'altin', { n: 2 })); const [tx, ty] = ac(bx, by, -PI / 2 - .35, s * 5); ekle(b, S([bx + s * .3, by, tx + s * .15, ty, tx - s * .5, ty + s * .4, bx - s * .3, by + s * .1], z + 1.2, .8, 'metal', { egri: false, yum: .25 })); break; }
      case 'kurek': ekle(b, E(x - s * .3, y + s * .5, z, s * 1.6, s * 1.05, s * .45, m, { a: .4, g, uzak: u })); for (let i = 0; i < 3; i++) b.cizgi.push({ p: b.parca[b.parca.length - 1], yollar: [[x - s * .3, y, x - s * 1.4 + i * s * .9, y + s * 1.2]], lw: .25 }); break;
      case 'perde': ekle(b, E(x, y, z, s * 1.05, s * .9, s * .6, m, { g, uzak: u })); ekle(b, S([x - s * .3, y, ...ac(x, y, PI * .55, s * 1.9), ...ac(x, y, PI * .75, s * 1.6), ...ac(x, y, PI * .95, s * 1.9)], z - .3, .5, 'zar', { yum: .35, uzak: u })); break;
      default: { // pençe
        ekle(b, E(x, y, z, s * .95, s * .85, s * .8, m, { g, uzak: u }));
        for (let i = 0; i < 3; i++) { const aa = PI * .55 + i * .32; ekle(b, T([ac(x, y, aa, s * .7).concat([z + s * .3, s * .26]), ac(x, y, aa, s * 1.45).concat([z + s * .3, .12])], 'dis', { n: 2, uzak: u })); }
      }
    }
  }
  SB26.el = el;

  // =====================================================================
  //  DİK / İKİ AYAKLI (önden 3/4)
  // =====================================================================
  const IKI = {
    insan: { bas: 9, Th: 15, Tw: 11, lg: 9, kol: 1, kulak: null, burun: .15 },
    dino: { bas: 9, Th: 16, Tw: 12, lg: 9, burun: .9, kuyruk: 'kalin', kulak: null, pul: 1, yay: 1 },
    tavsan: { bas: 10, Th: 13, Tw: 10, lg: 8, burun: .25, kulak: 'uzun', kuyruk: 'top', tuy: .3 },
    ayi: { bas: 10.5, Th: 18, Tw: 15, lg: 8, burun: .55, kulak: 'yuvarlak', tuy: .3, kuyruk: 'top' },
    kurt: { bas: 9.5, Th: 17, Tw: 12, lg: 11, burun: 1, kulak: 'sivri', tuy: .35, kuyruk: 'puf' },
    kostebek: { bas: 9.5, Th: 16, Tw: 14, lg: 6, burun: .8, kulak: null, tuy: .25 },
    agac: { bas: 10, Th: 20, Tw: 13, lg: 8, burun: 0, kulak: null, agac: 1 },
  };
  function dik(o) {
    const b = yeni(o), a = AS(o), beb = a === 1; b.o.asama = a;
    const P = Object.assign({}, IKI[o.tur] || IKI.insan, o);
    const kk = (P.boy || 1) * (P.dev ? 1.2 : 1);
    const r = P.bas * (beb ? 1.3 : 1 + (a - 2) * .03) * (P.basOran || 1) * kk;
    const Th = P.Th * (beb ? .78 : 1 + (a - 2) * .12) * kk * (P.sisman ? 1.05 : 1), Tw = P.Tw * (beb ? .9 : 1 + (a - 2) * .1) * kk * (P.sisman ? 1.25 : 1);
    const lg = P.ucar ? 0 : P.lg * (beb ? .6 : 1 + (a - 2) * .15) * kk, tuy = P.tuy ?? 0;
    const gv = P.govde || (P.tur === 'ayi' || P.tur === 'kostebek' ? 'fici' : 'armut');
    const by = -lg - (P.ucar ? Th * .3 : 0), ty = by - Th; // gövde alt/üst
    const zW = Tw * .5;
    // pelerin (en arkada)
    if (P.pelerin) { const pk = ekle(b, S([-Tw * .55, ty + Th * .1, Tw * .55, ty + Th * .1, Tw * .95, by + lg * .7, Tw * .3, by + lg * .85, -Tw * .3, by + lg * .8, -Tw * .95, by + lg * .7], -zW - 1, 1.5, 'kumas', { yum: 1 })); b.cizgi.push({ p: pk, yollar: [[-Tw * .3, ty + Th * .3, -Tw * .5, by + lg * .6], [Tw * .3, ty + Th * .3, Tw * .5, by + lg * .6]], lw: .35 }); }
    // uzak kanat
    if (P.kanat) kanat(b, P.kanat, Tw * .15, ty + Th * .2, -zW - .5, Th * 1.25 * (P.kanatBoy || 1), P.kanatAcik ?? 1, true, {});
    // kuyruk
    const kt = P.kuyruk;
    if (kt && kt !== 'yok') { if (kt === 'kalin') kuyruk(b, 'kalin', Tw * .3, by - Th * .1, -zW, Th * 1.2, Th * .3, .5, .4, { tuy }); else kuyruk(b, kt, Tw * .35, by - Th * .25, -zW, Th * .8, Th * .22, -.3, -.6, { tuy }); }
    // uzak kol
    const omz = [Tw * (gv === 'V' ? .62 : .5), ty + Th * .18];
    const kolCiz = (yakin) => {
      const sx = yakin ? -omz[0] : omz[0], u = yakin ? 0 : 1, z = yakin ? zW * .3 : -zW * .4, s = r * .32 * (P.el === 'yumruk' ? 1.4 : 1);
      const ex = sx * 1.25, ey = ty + Th * .55, hx = sx * (yakin ? 1.1 : 1.05) + (yakin ? -s * .2 : s * .2), hy = ty + Th * .9;
      ekle(b, T([[sx, omz[1], z, r * .3], [ex, ey, z + 1, r * .25], [hx, hy, z + 2, r * .22]], P.kolM || 'ana', { g: 'kol' + u, uzak: u, tuy: tuy * .3, tn: 5, desen: P.sargi ? 'halka' : undefined, dc: P.sargi ? '#e8e0c8' : undefined }));
      el(b, P.el || 'pence', hx, hy + s * .3, z + 2, s, PI / 2 + (yakin ? .3 : -.3), u, { m: P.elM });
    };
    kolCiz(false);
    // bacaklar
    const bacak = (yakin) => {
      if (P.ucar) return;
      const sx = (yakin ? -1 : 1) * Tw * .26, u = yakin ? 0 : 1, z = yakin ? zW * .2 : -zW * .3, bk = r * .36 * (P.tur === 'ayi' || P.sisman ? 1.3 : 1);
      if (P.kok) { for (let i = 0; i < 3; i++) ekle(b, T([[sx, by, z, bk], [sx + (i - 1) * bk * 1.4, -bk * .5, z + i - 1, bk * .5], [sx + (i - 1) * bk * 2.6, 0, z + i - 1, .2]], 'koyu', { uzak: u, n: 3 })); return; }
      ekle(b, T([[sx, by + bk * .3, z, bk * 1.25], [sx * 1.08, by * .45, z + .5, bk], [sx * 1.04, -bk * .6, z + 1, bk * .85]], P.bacakM || 'ana', { g: 'bc' + u, uzak: u, tuy: tuy * .25, tn: 5 }));
      ekle(b, E(sx - bk * .25, -bk * .5, z + bk * .6, bk * 1.25, bk * .55, bk * 1.1, P.ayakM || (P.yay ? 'koyu' : 'ana'), { g: 'bc' + u, uzak: u }));
      if (P.yay || P.tur === 'ayi' || P.tur === 'kurt') for (let i = 0; i < 3; i++) ekle(b, T([[sx - bk * (.7 - i * .45), -bk * .25, z + bk * 1.4, bk * .2], [sx - bk * (.85 - i * .5), 0, z + bk * 1.6, .12]], 'dis', { n: 2, uzak: u }));
    };
    bacak(false);
    // gövde
    const cy = by - Th / 2, G = 'gv';
    const gE = (x, y, rx, ry, rz, m = 'ana', ek = {}) => ekle(b, E(x, y, 0, rx, ry, rz, m, Object.assign({ g: G, tuy: tuy * .3, tn: 14, kose: P.kose, us: P.kare ? 3 : 0 }, ek)));
    let govdeP;
    if (gv === 'V') { govdeP = gE(0, ty + Th * .35, Tw * .62, Th * .4, zW); gE(0, by - Th * .22, Tw * .36, Th * .3, zW * .8); }
    else if (gv === 'fici') govdeP = gE(0, cy, Tw * .58, Th * .55, zW * 1.1);
    else if (gv === 'kum') { govdeP = gE(0, ty + Th * .3, Tw * .55, Th * .32, zW); gE(0, by - Th * .25, Tw * .55, Th * .3, zW); gE(0, cy, Tw * .32, Th * .2, zW * .7); }
    else if (gv === 'ince') govdeP = gE(0, cy, Tw * .36, Th * .56, zW * .75);
    else if (gv === 'kare') govdeP = ekle(b, E(0, cy, 0, Tw * .56, Th * .54, zW, 'ana', { g: G, us: 3.2, kose: P.kose }));
    else { govdeP = gE(0, by - Th * .38, Tw * .6, Th * .46, zW); gE(0, ty + Th * .25, Tw * .4, Th * .3, zW * .8); } // armut
    // karın plakası
    if (P.karin !== false && !P.agac) { const kp = ekle(b, E(-Tw * .08, cy + Th * .08, zW * .55, Tw * .34, Th * .36, zW * .5, 'karin', { g: G, tuy: tuy * .4, tn: 9 })); if (P.pul || P.tur === 'dino') for (let i = 1; i < 5; i++) b.cizgi.push({ p: kp, yollar: [[-Tw * .38, cy - Th * .3 + i * Th * .13, Tw * .2, cy - Th * .3 + i * Th * .13]], lw: .3 }); }
    if (P.agac) { for (let i = 0; i < 5; i++) b.cizgi.push({ p: govdeP, yollar: [[-Tw * .5 + i * Tw * .25, ty, -Tw * .45 + i * Tw * .24 + (i % 2 ? 1 : -1), by]], lw: .4 }); }
    if (P.zirh || P.metal) { const zp = ekle(b, E(-Tw * .05, ty + Th * .3, zW * .5, Tw * .5, Th * .3, zW * .6, 'metal', { kose: 1 })); b.cizgi.push({ p: zp, yollar: [[-Tw * .05, ty + Th * .05, -Tw * .05, ty + Th * .55]], lw: .35 }); }
    if (P.sargi) for (let i = 0; i < 5; i++) b.cizgi.push({ p: govdeP, yollar: [[-Tw * .7, ty + i * Th * .22, Tw * .7, ty + i * Th * .22 + Th * .1]], renk: '#efe6cc', lw: .9 });
    if (P.kese) ekle(b, E(-Tw * .1, cy + Th * .2, zW * 1.0, Tw * .3, Th * .2, zW * .3, 'koyu', { g: G }));
    if (P.ucar) { ekle(b, T([[0, by - Th * .1, 0, Tw * .45], [Tw * .15, by + Th * .35, -1, Tw * .3], [Tw * .45, by + Th * .7, -2, Tw * .14], [Tw * .75, by + Th * .8, -2, .3]], P.ruhKuyrukM || 'ana', { g: G })); }
    // sırt
    if (P.sirt) sirt(b, P.sirt, Array.from({ length: 5 }, (_, i) => [Tw * (.25 + i * .06), ty + Th * (.05 + i * .2), -PI * .15 + i * .12]), r * .9, -zW * .6);
    // yakın bacak
    bacak(true);
    // boyun ve baş
    const hx = -r * .05, hy = ty - r * .68;
    if (P.baslik) ekle(b, E(hx + r * .12, hy - r * .05, -r * .25, r * 1.18, r * 1.12, r * .9, 'kumas', { g: 'bsl' }));
    if (P.yele) ekle(b, E(hx + r * .1, hy + r * .25, -r * .4, r * 1.4, r * 1.3, r * .7, P.yeleM || 'koyu', { tuy: .35, tn: 13 }));
    ekle(b, T([[0, ty + Th * .1, 0, r * .55], [hx, hy + r * .5, r * .2, r * .5]], 'ana', { g: G }));
    const hs = (b.o.tohum || 7) * 2654435761 >>> 0, hsec = (L, k) => L[(hs >>> k) % L.length];
    const metal = P.metal || P.zirh || (b.mat.ana.parla || 0) > .8, tasM = b.mat.ana.doku === 'tas';
    const basSekil = P.basSekil || (metal ? 'kask' : tasM ? 'kaya' : hsec(['yuvarlak', 'genis', 'uzun', 'sivri', 'yuvarlak', 'genis'], 3));
    const burunV = P.burun ?? (metal || tasM ? 0 : hsec([.15, .4, .65, .25], 7));
    const kulakV = P.kulak !== undefined ? P.kulak : (metal || tasM || P.agac || P.baslik ? null : hsec([null, 'yuvarlak', 'sivri', 'yelpaze', 'kivrik', 'yaprak', null, 'sarkik'], 11));
    const kafa = bas(b, hx, hy, r * .25, r, { on: 1, basSekil, kas: a === 3 && (P.kizgin || hsec([0, 1, 0], 5)), burun: burunV, kulak: kulakV, kulakBoy: P.kulakBoy || (kulakV === 'yelpaze' || kulakV === 'yaprak' ? .8 : 1), kulakTuy: tuy * .4, boynuz: P.boynuz, boynuzBoy: P.boynuzBoy, tuy, tac: P.tac, agiz: P.agiz, gozK: P.gozK || .34, gozSayi: P.gozSayi, kizgin: P.kizgin, gozTip: P.gozTip, gaga: P.gaga, gagaBoy: .7, yanak: P.yanak });
    if (P.biyik) for (const s of [-1, 1]) ekle(b, T([[hx - r * .2 + s * r * .25, hy + r * .45, r * 1.2, r * .09], [hx - r * .2 + s * r * 1.0, hy + r * .75, r * 1.0, r * .06], [hx - r * .2 + s * r * 1.5, hy + r * .55, r * .8, .1]], 'koyu', { n: 3 }));
    if (P.agac) { for (let i = 0; i < 5; i++) yaprak(b, hx + (i - 2) * r * .45, hy - r * .7, r * .3 - Math.abs(i - 2) * .5, r * 1.3, r * .45, -PI / 2 + (i - 2) * .45, i % 2 ? 'yaprak2' : 'yaprak'); ekle(b, E(hx, hy - r * .4, -r * .2, r * 1.3, r * .9, r * .9, 'yaprak', { tuy: .35, tn: 11, g: 'tc' })); }
    // yakın kol, kanat
    kolCiz(true);
    if (P.kanat) kanat(b, P.kanat, -Tw * .15, ty + Th * .2, zW * .2 - 2, Th * 1.2 * (P.kanatBoy || 1), P.kanatAcik ?? 1, false, {}) ;
    if (P.kolye !== false && P.kolye) kolye(b, hx, ty + r * .05, zW * .8, r * .8, {});
    if (P.ek) P.ek(b, { r, Th, Tw, lg, hx, hy, ty, by });
    return son(b, o, { hedef: [0, .62, .8, .94][a], ucar: P.ucar });
  }
  SB26.dik = dik;

  // =====================================================================
  //  KUŞ (yandan 3/4)
  // =====================================================================
  const KUS = {
    serce: { L: 20, H: 16, bas: 8, gaga: 'konik', bacak: 6, kuyruk: 'yelpaze', kuyrukBoy: .7 },
    kartal: { L: 26, H: 18, bas: 7.5, gaga: 'kanca', bacak: 7, kuyruk: 'yelpaze', kuyrukBoy: 1, kizgin: 1 },
    tavus: { L: 24, H: 17, bas: 6.5, gaga: 'konik', bacak: 9, kuyruk: 'tavus', boyun: 7 },
    balikcil: { L: 22, H: 14, bas: 6, gaga: 'uzun', bacak: 18, kuyruk: 'yelpaze', kuyrukBoy: .5, boyun: 11 },
    baykus: { L: 20, H: 24, bas: 11, gaga: 'kanca', gagaBoy: .4, bacak: 4, kuyruk: 'yelpaze', kuyrukBoy: .4, on: 1, kulak: 'tuy' },
    penguen: { L: 18, H: 28, bas: 8.5, gaga: 'konik', bacak: 3, kuyruk: 'yok', dik: 1 },
    yarasa: { L: 16, H: 16, bas: 9, gaga: null, burun: .3, kulak: 'sivri', kulakBoy: 1.3, bacak: 3, kuyruk: 'yok', kanatTip: 'zar', on: 1, ucar: 1 },
  };
  function kus(o) {
    const b = yeni(Object.assign({ gagaRenk: '#f2b02a' }, o)), a = AS(o), beb = a === 1; b.o.asama = a;
    const P = Object.assign({}, KUS[o.tur] || KUS.serce, o), kk = P.boy || 1;
    const L = P.L * (beb ? .82 : 1 + (a - 2) * .12) * kk, H = P.H * (beb ? .9 : 1 + (a - 2) * .1) * kk, r = P.bas * (beb ? 1.3 : 1 + (a - 2) * .04) * kk;
    const bl = P.bacak * (beb ? .6 : 1) * kk, G = H * .45 + bl, dk = P.dik ? 1 : 0, tuy = P.tuy ?? .15;
    const kt = P.kanat || P.kanatTip || 'tuy', acik = P.kanatAcik ?? (P.ucar || a === 3 ? 1 : 0);
    // kuyruk
    if (P.kuyruk === 'tavus' || (P.kuyruk === 'yelpaze' && P.tur === 'tavus')) { const n = 9, R0 = H * 1.5 * (a === 1 ? .6 : 1); for (let i = 0; i < n; i++) { const aa = -PI * .95 + i * (PI * .9 / (n - 1)); const [tx, ty] = ac(L * .3, -H * .1, aa + PI * .05, R0); ekle(b, T([[L * .3, -H * .1, -6, H * .1], [tx, ty, -6, H * .12]], 'kanat', { n: 2 })); ekle(b, E(tx, ty, -5, H * .2, H * .2, H * .12, 'vurgu')); ekle(b, E(tx, ty, -4, H * .1, H * .1, H * .1, 'cevher')); } }
    else if (P.kuyruk === 'alev') alev(b, L * .4, -H * .05, -3, L * .7, H * .25, -.25, 'alev', 3);
    else if (P.kuyruk && P.kuyruk !== 'yok') { const kb = L * .55 * (P.kuyrukBoy || 1); for (let i = 0; i < 4; i++) { const aa = (dk ? 1.2 : .05) - .3 + i * .2; ekle(b, E(...ac(L * .4, dk ? H * .35 : -H * .05, aa, kb * .55), -2 - i * .3, kb * .55, H * .1, H * .07, i % 2 ? 'vurgu' : 'kanat', { a: aa, g: 'kyr' })); } }
    // uzak kanat
    kanat(b, kt === 'zar' ? 'zar' : kt, L * .05, -H * .3, -H * .45, H * 1.3 * (P.kanatBoy || 1) * (kt === 'zar' ? 1.3 : 1), acik, true, { m: 'kanat', m2: 'vurgu' });
    // bacaklar
    for (const yk of [0, 1]) { const x = L * (yk ? -.05 : .1), z = yk ? H * .25 : -H * .2, u = yk ? 0 : 1; if (bl > 1) { ekle(b, T([[x, H * .3, z, H * .1], [x - H * .05, G - 1, z, H * .06]], 'gaga', { uzak: u, n: 2 })); for (const d of [-.5, 0, .5]) ekle(b, T([[x - H * .05, G - 1, z, H * .05], ac(x - H * .05, G - .5, PI + d - (d === .5 ? PI : 0), H * .25).concat([z + d * 2, .1])], 'gaga', { uzak: u, n: 2 })); } }
    // gövde
    const gv = ekle(b, E(0, dk ? 0 : 0, 0, dk ? L * .5 : L * .5, H * .5, H * .48, 'ana', { g: 'g', a: dk ? 0 : -.18, tuy: tuy * .2, tn: 12 }));
    ekle(b, E(-L * .2, dk ? H * .05 : H * .05, H * .2, L * .3, H * .38, H * .35, 'karin', { g: 'g', tuy: tuy * .4, tn: 8, a: -.3 }));
    // baş
    const hx = dk ? -L * .1 : P.on ? -L * .05 : -L * .45 - (P.boyun || 0) * .3, hy = dk ? -H * .5 - r * .55 : P.on ? -H * .5 - r * .3 : -H * .45 - r * .5 - (P.boyun || 0) * .7;
    if (P.boyun) ekle(b, T([[-L * .3, -H * .15, 1, H * .3], [hx + r * .2, hy + r * .5, 2, r * .5]], 'ana', { g: 'g', n: 3 }));
    bas(b, hx, hy, 2, r, { on: P.on || dk, gaga: P.gaga, gagaBoy: P.gagaBoy, burun: P.burun ?? 0, kulak: P.kulak, kulakBoy: P.kulakBoy, tac: P.tac, kizgin: P.kizgin, gozK: P.gozK || (P.tur === 'baykus' ? .48 : .34), gozTip: P.gozTip, allik: P.allik, agiz: P.gaga ? 'yok' : P.agiz, boynuz: P.boynuz, tuy: tuy, yanak: P.yanak });
    if (P.tur === 'baykus') { ekle(b, E(hx - r * .3, hy - r * .1, r * .55, r * .5, r * .48, r * .2, 'karin', { g: 'g' })); ekle(b, E(hx + r * .45, hy - r * .1, r * .45, r * .45, r * .45, r * .2, 'karin', { g: 'g' })); }
    // yakın kanat
    kanat(b, kt === 'zar' ? 'zar' : kt, -L * .02, -H * .3, H * .45, H * 1.25 * (P.kanatBoy || 1) * (kt === 'zar' ? 1.3 : 1), acik, false, { m: 'kanat', m2: 'vurgu' });
    if (P.kolye) kolye(b, hx + r * .3, hy + r * 1.05, H * .3, r * .8);
    if (P.ek) P.ek(b, { L, H, r, hx, hy, G });
    return son(b, o, { hedef: [0, .55, .72, .88][a], ucar: P.ucar || (acik && P.ucar !== 0 && a === 3) });
  }
  SB26.kus = kus;

  // =====================================================================
  //  YILAN / EJDER (spiral gövde)
  // =====================================================================
  function yilan(o) {
    const b = yeni(o), a = AS(o), beb = a === 1; b.o.asama = a;
    const kk = o.boy || 1, tip = o.tur || 'yilan';
    if (tip === 'denizati') {
      const r = 8 * kk * (beb ? 1.2 : 1), p = [[0, -30, 2, 5], [2, -22, 2, 6.5], [1, -12, 1, 6], [-2, -5, 0, 4.5], [-4, 0, 0, 3], [-1, 3, 0, 2], [2, 1, 0, 1.5], [1, -1, 0, 1]].map(v => [v[0] * kk, v[1] * kk, v[2], v[3] * kk]);
      ekle(b, T(p, 'ana', { g: 'g', desen: 'halka', dn: 10, dc: TS.ton(b.mat.ana.c, 0, 0, -10) }));
      ekle(b, S([4 * kk, -28 * kk, 10 * kk, -24 * kk, 9 * kk, -14 * kk, 4 * kk, -10 * kk], -2, 1, 'vurgu', { yum: .6 }));
      const hx = -2 * kk, hy = -34 * kk; ekle(b, T([[hx, hy + 1, 3, r * .3], [hx - r * 1.4, hy + r * .3, 3, r * .22]], 'ana', { g: 'g', n: 2 }));
      bas(b, hx, hy, 2, r * .8, { burun: 0, agiz: 'yok', gozK: .44, tac: o.tac, boynuz: o.boynuz });
      if (o.sirt) sirt(b, o.sirt, [[3 * kk, -36 * kk, -PI / 2], [6 * kk, -30 * kk, -.3], [7 * kk, -22 * kk, 0]], r * .6, -1);
      return son(b, o, { hedef: [0, .66, .82, .95][a], ucar: 1 });
    }
    const n = 14, R0 = (tip === 'solucan' ? 5 : tip === 'tel' ? 3 : 4.2) * kk * (beb ? 1.1 : 1 + (a - 2) * .1), Lx = (beb ? 26 : 34 + (a - 2) * 8) * kk;
    const p = [];
    for (let i = 0; i <= n; i++) { const t = i / n; const x = Lx * .5 - t * Lx * .95, y = -R0 - Math.sin(t * PI * 1.6) * R0 * .9 - (t > .7 ? (t - .7) / .3 * Lx * .35 : 0); p.push([-x, y, Math.cos(t * PI * 1.6) * 2 + t * 4, R0 * (t < .12 ? .35 + t / .12 * .65 : t > .82 ? 1 - (t - .82) * .9 : 1)]); }
    p.reverse(); // baş sonda: kuyruk sağ arka
    const govde = ekle(b, T(p.reverse(), 'ana', { g: 'g', n: 4, desen: tip === 'solucan' ? 'halka' : o.desen, dn: 14, dc: b.mat.ana.dc, tuy: o.tuy || 0 }));
    if (tip !== 'solucan' && tip !== 'tel') b.mat.ana.doku = b.mat.ana.doku || 'pul';
    b.mat.ana.alt = b.mat.karin.c;
    const h = p[p.length - 1], r = R0 * (beb ? 1.9 : 1.65);
    if (o.yele) for (let i = 0; i < 6; i++) { const q = p[p.length - 2 - i * 2]; if (q) ekle(b, E(q[0] + 1, q[1] - q[3] * .9, q[2] - 1, q[3] * .7, q[3] * .9, q[3] * .5, 'vurgu', { tuy: .4, tn: 6, faz: i * .2 })); }
    if (o.sirt) sirt(b, o.sirt, p.slice(2, -2).filter((_, i) => i % 2 === 0).map(q => [q[0], q[1] - q[3] * .8, -PI / 2]), R0 * 1.1, -1);
    if (o.kanat) { kanat(b, o.kanat, h[0] + R0 * 2, h[1] + R0 * 2, -3, R0 * 5 * (o.kanatBoy || 1), 1, true); }
    bas(b, h[0] - r * .2, h[1] - r * .1, h[2] + 1, r, { burun: tip === 'tel' ? .4 : .9, agiz: o.agiz || 'gulum', boynuz: o.boynuz, tac: o.tac, gozK: .36, kizgin: o.kizgin, gozTip: o.gozTip, kulak: o.kulak, dis1: a > 1 });
    if (o.biyik) for (const s of [0, 1]) ekle(b, T([[h[0] - r * 1.3, h[1] + r * .2, h[2] + 3 - s * 4, r * .08], [h[0] - r * 2.2, h[1] + r * (.6 + s * .2), h[2] + 3 - s * 4, r * .06], [h[0] - r * 2.6, h[1] + r * (1.3 + s * .3), h[2] + 3 - s * 4, .1]], 'vurgu', { n: 3 }));
    if (o.kanat) kanat(b, o.kanat, h[0] + R0 * 2.5, h[1] + R0 * 2.4, 6, R0 * 5 * (o.kanatBoy || 1), 1, false);
    if (tip === 'tel') { b.mat.ana.parla = .9; for (let i = 0; i < 3; i++) { const q = p[3 + i * 3]; ekle(b, E(q[0], q[1], q[2] + q[3], q[3] * .9, q[3] * 1.1, q[3] * .5, 'altin')); } }
    if (o.ek) o.ek(b, { p, r, R0 });
    return son(b, o, { hedef: [0, .5, .66, .84][a] });
  }
  SB26.yilan = yilan;

  // =====================================================================
  //  BALIK ve DENİZ CANLILARI (yandan)
  // =====================================================================
  function balik(o) {
    const b = yeni(o), a = AS(o), beb = a === 1, tip = o.tur || 'balik'; b.o.asama = a;
    const kk = (o.boy || 1) * (beb ? .85 : 1 + (a - 2) * .12);
    const dims = { balik: [28, 16], fok: [32, 16], fener: [24, 20], kirpi: [22, 22], vatoz: [34, 9], yunus: [36, 13], balina: [44, 20], kopek: [40, 12], cekic: [40, 12] }[tip] || [28, 16];
    const L = dims[0] * kk, H = dims[1] * kk;
    b.mat.ana.alt = b.mat.karin.c; b.mat.ana.altEsik = .25;
    if (['balik', 'fener', 'kirpi'].includes(tip) && !b.mat.ana.doku) b.mat.ana.doku = 'pul';
    if (tip === 'vatoz') {
      const pts = [-L * .5, 0, -L * .1, -H * .6, L * .15, -H * 1.5, L * .3, -H * .3, L * .3, H * .3, L * .15, H * 1.2, -L * .1, H * .6];
      ekle(b, S(pts, 0, H * .8, 'ana', { yum: H * .4 }));
      ekle(b, T([[L * .3, 0, 0, H * .2], [L * .9, H * .2, 0, H * .1], [L * 1.3, -H * .1, 0, .2]], 'koyu', { n: 3 }));
      if (o.sirt) sirt(b, o.sirt, [[0, -H * .2, -PI / 2], [L * .12, -H * .3, -PI / 2]], H * .8, H);
      bas(b, -L * .3, -H * .05, H * .4, H * .6, { burun: 0, agiz: 'gulum', gozK: .5, tac: o.tac });
      return son(b, o, { hedef: [0, .45, .55, .7][a], ucar: 1 });
    }
    // kuyruk yüzgeci
    const kx = L * .45, kuyrukS = tip === 'fok' ? null : [kx, 0, kx + L * .32, -H * (tip === 'kopek' ? .9 : .7), kx + L * .22, 0, kx + L * .32, H * (tip === 'kopek' ? .5 : .7)];
    if (tip === 'fok') { ekle(b, E(kx + L * .05, H * .3, -1, L * .2, H * .15, H * .2, 'koyu', { a: .3 })); }
    else if (tip === 'yunus' || tip === 'balina') { const f = ekle(b, S([kx, -H * .05, kx + L * .25, -H * .55, kx + L * .18, H * .0, kx + L * .25, H * .4], -1, 1.2, 'ana', { yum: .8 })); }
    else { const f = ekle(b, S(kuyrukS, -1, 1.2, 'vurgu', { yum: .7 })); for (const d of [-.5, 0, .5]) b.cizgi.push({ p: f, yollar: [[kx, 0, kx + L * .26, d * H * 1.1]], lw: .3 }); }
    // sırt yüzgeci (arka)
    if (tip !== 'fok' && tip !== 'kirpi') { const sy = -H * .45; const f = ekle(b, S(tip === 'kopek' || tip === 'cekic' || tip === 'yunus' ? [-L * .1, sy, L * .08, sy - H * .75, L * .18, sy + H * .05] : [-L * .2, sy, -L * .05, sy - H * .6, L * .2, sy - H * .45, L * .3, sy + H * .15], -2, 1, tip === 'kopek' || tip === 'yunus' || tip === 'balina' || tip === 'cekic' ? 'ana' : 'vurgu', { yum: .6 })); }
    // gövde
    if (tip === 'fok') { ekle(b, E(0, 0, 0, L * .5, H * .5, H * .5, 'ana', { g: 'g', a: .12, tuy: .05 })); ekle(b, E(-L * .3, -H * .35, 1, H * .55, H * .55, H * .5, 'ana', { g: 'g' })); }
    else if (tip === 'kirpi') { ekle(b, E(0, 0, 0, L * .5, H * .5, H * .5, 'ana', { g: 'g' })); sirt(b, 'kirpi', Array.from({ length: 16 }, (_, i) => { const aa = i / 16 * PI * 2; return [Math.cos(aa) * L * .48, Math.sin(aa) * H * .48, aa]; }), H * .3, 0); }
    else if (tip === 'balina') { ekle(b, E(0, 0, 0, L * .5, H * .5, H * .5, 'ana', { g: 'g' })); ekle(b, E(-L * .2, -H * .05, 1, L * .32, H * .55, H * .5, 'ana', { g: 'g' })); for (let i = 0; i < 4; i++) b.cizgi.push({ p: b.parca[b.parca.length - 1], yollar: [[-L * .45, H * (.15 + i * .1), -L * .1, H * (.25 + i * .1)]], lw: .3 }); }
    else if (tip === 'cekic') { ekle(b, E(0, 0, 0, L * .5, H * .45, H * .45, 'ana', { g: 'g' })); ekle(b, E(-L * .46, -H * .1, 2, H * .4, H * .85, H * .3, 'ana', { g: 'g' })); }
    else ekle(b, E(0, 0, 0, L * .5, H * .5, H * .48, 'ana', { g: 'g', a: tip === 'fener' ? .1 : 0 }));
    const gv = b.parca[b.parca.length - 1];
    if (o.desen === 'serit' || tip === 'balik') for (let i = 0; i < (tip === 'balik' ? 2 : 0); i++) b.cizgi.push({ p: gv, yollar: [[-L * .15 + i * L * .2, -H * .45, -L * .1 + i * L * .2, H * .45]], renk: b.mat.vurgu.c, lw: 1.1 });
    // solungaç
    if (tip !== 'fok') b.cizgi.push({ p: gv, yollar: [[-L * .22, -H * .3, -L * .26, 0, -L * .22, H * .3]], lw: .35 });
    // göğüs yüzgeci (yakın)
    if (tip === 'fok') { ekle(b, E(-L * .18, H * .4, H * .4, L * .2, H * .12, H * .18, 'koyu', { a: .5 })); }
    else { const f = ekle(b, S([-L * .12, H * .05, L * .08, H * .25, L * .05, H * .55, -L * .08, H * .35], H * .45, .8, 'vurgu', { yum: .4 })); }
    // baş
    const hx = tip === 'fok' ? -L * .42 : -L * .32, hy = tip === 'fok' ? -H * .5 : -H * .05;
    const fr = H * (tip === 'fok' ? .5 : tip === 'kirpi' ? .55 : .45) * (beb ? 1.15 : 1);
    if (tip === 'fok') bas(b, hx, hy, 2, fr, { burun: .7, agiz: 'kedi', gozK: .4, tac: o.tac, boynuz: o.boynuz, kizgin: o.kizgin });
    else { b.yuz.goz.push({ x: hx + (tip === 'cekic' ? -L * .12 : 0), y: hy - fr * .25 + (tip === 'cekic' ? -H * .5 : 0), s: fr * .55, renk: b.o.goz || '#3a8af0', tip: o.gozTip || 'iri', kizgin: o.kizgin || tip === 'kopek' }); b.yuz.agiz = { x: hx - fr * .75, y: hy + fr * .45, w: fr * .55, tip: tip === 'kopek' || tip === 'fener' ? 'dis' : o.agiz || 'gulum' }; if (o.tac) tac(b, o.tac, hx, hy - fr * .8, 2, fr); if (o.boynuz) boynuz(b, o.boynuz, hx - fr * .3, hy - fr * .7, 3, fr, -PI / 2 - .3, false); }
    if (tip === 'fener') { ekle(b, T([[hx - fr * .2, hy - fr * .9, 2, .4], [hx - fr * .9, hy - fr * 2.2, 2, .35], [hx - fr * 1.8, hy - fr * 1.6, 2, .3]], 'koyu', { n: 4 })); ekle(b, E(hx - fr * 1.9, hy - fr * 1.4, 3, fr * .35, fr * .35, fr * .35, 'alev2')); b.mat.alev2.isik = o.isikRenk || 'yesil'; }
    if (tip === 'kopek' || tip === 'cekic') for (let i = 0; i < 3; i++) b.cizgi.push({ p: gv, yollar: [[-L * .18 + i * 1.2, -H * .2, -L * .2 + i * 1.2, H * .1]], lw: .3 });
    if (o.yele) ekle(b, E(hx + fr * .6, hy, -1, fr * 1.3, fr * 1.2, fr, 'vurgu', { tuy: .4, tn: 11 }));
    if (o.ek) o.ek(b, { L, H, hx, hy, fr });
    return son(b, o, { hedef: [0, .45, .58, .74][a], ucar: tip !== 'fok' });
  }
  SB26.balik = balik;

  // =====================================================================
  //  BÖCEK ve EKLEMBACAKLILAR
  // =====================================================================
  function bocek(o) {
    const b = yeni(Object.assign({ tirnakRenk: '#2a1e2a' }, o)), a = AS(o), beb = a === 1, tip = o.tur || 'bocek'; b.o.asama = a;
    const kk = (o.boy || 1) * (beb ? .9 : 1 + (a - 2) * .12);
    b.mat.ana.parla = b.mat.ana.parla ?? .7;
    const bacakC = (x, y, z, l, yon, u, n = 3) => { const [kx, ky] = [x + yon * l * .45, y - l * .35]; ekle(b, T([[x, y, z, l * .09], [kx, ky, z, l * .08], [x + yon * l * .75, 0, z, l * .05]], 'koyu', { uzak: u, n: 3 })); };
    const gozBuyuk = (hx, hy, r) => { b.yuz.goz.push({ x: hx - r * .35, y: hy - r * .1, s: r * .45, renk: b.o.goz || '#3a8af0', tip: o.gozTip || 'iri', kizgin: o.kizgin }); b.yuz.goz.push({ x: hx + r * .3, y: hy - r * .1, s: r * .4, renk: b.o.goz || '#3a8af0', tip: o.gozTip || 'iri', kizgin: o.kizgin }); b.yuz.agiz = { x: hx - r * .05, y: hy + r * .45, w: r * .4, tip: o.agiz || 'gulum' }; };
    if (tip === 'tirtil' || tip === 'kirkayak' || tip === 'koza') {
      const n = tip === 'koza' ? 1 : tip === 'kirkayak' ? 9 : 6, r0 = 5 * kk;
      if (tip === 'koza') { ekle(b, E(0, -14 * kk, 0, 9 * kk, 14 * kk, 9 * kk, 'ana', { desen: 'halka', dw: 3 })); for (let i = 0; i < 5; i++) b.cizgi.push({ p: b.parca[0], yollar: [[-9 * kk, -24 * kk + i * 4 * kk, 9 * kk, -22 * kk + i * 4 * kk]], lw: .4 }); ekle(b, T([[0, -27 * kk, 0, 1], [0, -34 * kk, 0, .6]], 'koyu', { n: 2 })); gozBuyuk(-1 * kk, -16 * kk, 7 * kk); return son(b, o, { hedef: [0, .6, .75, .9][a] }); }
      for (let i = n - 1; i >= 0; i--) { const x = i * r0 * 1.3, y = -r0 - Math.sin(i * .9) * r0 * .25; ekle(b, E(x, y, -i * .2, r0 * 1.05, r0, r0, i % 2 ? 'ana' : 'vurgu', { g: 'g' + (i % 2) })); if (tip === 'kirkayak' || i % 2 === 0) { bacakC(x, y + r0 * .5, r0, r0 * 1.4, -1, 0); } if (o.sirt && i % 2 === 0) sirt(b, o.sirt, [[x, y - r0 * .8, -PI / 2]], r0 * .9, 0); }
      const hx = -r0 * 1.3, hy = -r0 * 1.9, hr = r0 * (beb ? 1.6 : 1.4);
      ekle(b, E(hx, hy, 2, hr, hr * .95, hr * .9, 'ana', { g: 'bas' }));
      gozBuyuk(hx - hr * .2, hy, hr);
      tac(b, o.tac || 'anten', hx, hy - hr * .7, 2, hr);
      return son(b, o, { hedef: [0, .45, .55, .68][a] });
    }
    if (tip === 'orumcek') {
      for (let i = 0; i < 4; i++) for (const u of [1, 0]) { const x = -6 * kk + i * 4 * kk, z = u ? -4 : 4; ekle(b, T([[x, -8 * kk, z, 1.2 * kk], [x + (i - 1.5) * 4 * kk, -15 * kk, z, 1 * kk], [x + (i - 1.5) * 7 * kk, 0, z, .5]], 'koyu', { uzak: u, n: 3, desen: 'halka', dn: 3, dc: b.mat.vurgu.c })); }
      ekle(b, E(7 * kk, -11 * kk, -1, 9 * kk, 8 * kk, 8 * kk, 'ana', { desen: o.desen || 'benek', dc: b.mat.vurgu.c }));
      const hx = -5 * kk, hy = -9 * kk, hr = 6 * kk * (beb ? 1.2 : 1); ekle(b, E(hx, hy, 2, hr, hr * .9, hr, 'ana'));
      b.yuz.goz.push({ x: hx - hr * .4, y: hy - hr * .2, s: hr * .38, tip: 'iri', renk: b.o.goz || '#e83a5a' }, { x: hx + hr * .25, y: hy - hr * .2, s: hr * .34, tip: 'iri', renk: b.o.goz || '#e83a5a' }, { x: hx - hr * .55, y: hy - hr * .7, s: hr * .2, tip: 'boncuk' }, { x: hx + hr * .4, y: hy - hr * .7, s: hr * .18, tip: 'boncuk' });
      b.yuz.agiz = { x: hx - hr * .1, y: hy + hr * .5, w: hr * .4, tip: 'dis' }; if (o.tac) tac(b, o.tac, hx, hy - hr * .8, 2, hr);
      return son(b, o, { hedef: [0, .45, .58, .72][a] });
    }
    if (tip === 'yengec' || tip === 'istakoz' || tip === 'akrep') {
      const W = (tip === 'yengec' ? 13 : 9) * kk, H = (tip === 'yengec' ? 8 : 7) * kk, y0 = -H - 4 * kk;
      if (tip === 'akrep') { const p = []; for (let i = 0; i <= 6; i++) { const aa = -.2 - i * .5; p.push([W * .8 + Math.cos(aa) * W * (1 - i * .08), y0 - W * .4 + Math.sin(aa) * W * 1.1, -2, H * (.45 - i * .045)]); } ekle(b, T(p, 'ana', { desen: 'halka', dn: 7, dc: b.mat.koyu.c })); const e = p[6]; ekle(b, T([[e[0], e[1], -1, 1.2 * kk], [e[0] - 4 * kk, e[1] + 2 * kk, -1, .3]], 'vurgu', { n: 2 })); }
      if (tip === 'istakoz') { ekle(b, T([[W * .6, y0, 0, H * .7], [W * 1.3, y0 + H * .2, 0, H * .55], [W * 1.9, y0 + H * .6, 0, H * .4]], 'ana', { desen: 'halka', dn: 4, dc: b.mat.koyu.c })); ekle(b, S([W * 1.9, y0 + H * .4, W * 2.5, y0 - H * .2, W * 2.6, y0 + H * 1.1], -1, .8, 'vurgu', { yum: .4 })); }
      for (let i = 0; i < 3; i++) for (const u of [1, 0]) { const x = -W * .3 + i * W * .35 + (u ? W * .2 : 0); ekle(b, T([[x, y0 + H * .4, u ? -3 : 3, 1 * kk], [x + W * .3, y0 - H * .3, u ? -3 : 3, .9 * kk], [x + W * .55, 0, u ? -3 : 3, .4]], 'koyu', { uzak: u, n: 3 })); }
      const gv = ekle(b, E(0, y0, 0, W, H, H * .9, 'ana', { kose: tip === 'yengec' ? 0 : 0, desen: o.desen, dc: b.mat.vurgu.c }));
      for (const u of [1, 0]) { const cx = -W * 1.1 - (u ? -2 : 0), cy = y0 - H * .3 - (u ? 2 : 0); ekle(b, T([[-W * .6, y0, u ? -2 : 3, 1.3 * kk], [cx + W * .2, cy + H * .5, u ? -2 : 3, 1.2 * kk]], 'ana', { uzak: u, n: 2 })); el(b, 'kiskac', cx, cy, u ? -2 : 4, H * .75 * (a === 3 ? 1.25 : 1), -PI / 2 - .6, u); }
      const hx = -W * .45, hy = y0 - H * .75; for (const s of [0, 1]) { ekle(b, T([[hx + s * W * .45, y0 - H * .5, 2, .6 * kk], [hx + s * W * .45, hy - H * .3, 2, .55 * kk]], 'ana', { n: 2 })); }
      b.yuz.goz.push({ x: hx, y: hy - H * .4, s: H * .34, tip: 'iri', renk: b.o.goz }, { x: hx + W * .45, y: hy - H * .4, s: H * .3, tip: 'iri', renk: b.o.goz });
      b.yuz.agiz = { x: hx + W * .2, y: y0 + H * .2, w: H * .5, tip: o.agiz || 'gulum' };
      if (o.sirt) sirt(b, o.sirt, [[-W * .3, y0 - H * .8, -PI / 2 - .3], [0, y0 - H * .95, -PI / 2], [W * .3, y0 - H * .8, -PI / 2 + .3]], H * .8, 0);
      if (o.tac) tac(b, o.tac, hx + W * .2, y0 - H, 3, H);
      return son(b, o, { hedef: [0, .42, .55, .7][a] });
    }
    // kanatlı / genel böcekler: ari, guve, yusufcuk, cekirge, mantis, karinca, ugur, gergedan, bocek
    const ucan = ['ari', 'guve', 'yusufcuk', 'kelebek'].includes(tip) || o.ucar;
    const ar = { ari: [9, 8], guve: [7, 7], yusufcuk: [5, 4], cekirge: [10, 6], mantis: [7, 5], karinca: [7, 6], ugur: [10, 9], gergedan: [12, 9], bocek: [10, 8] }[tip] || [10, 8];
    const AW = ar[0] * kk, AH = ar[1] * kk, y0 = ucan ? -AH * 2 : -AH - 5 * kk;
    const kt = o.kanat || (tip === 'guve' || tip === 'kelebek' ? 'kelebek' : tip === 'ari' || tip === 'yusufcuk' ? 'bocek' : null);
    if (kt && ucan) kanat(b, kt, AW * .1, y0 - AH * .6, -4, AH * (kt === 'kelebek' ? 3 : 2.6), 1, true, { m: 'kanat', m2: 'vurgu' });
    if (!ucan || tip === 'ari') for (let i = 0; i < 3; i++) for (const u of [1, 0]) { const x = -AW * .35 + i * AW * .4 + (u ? 2 : 0), l = (tip === 'cekirge' && i === 2 ? 16 : tip === 'mantis' ? 11 : 9) * kk; ekle(b, T([[x, y0 + AH * .4, u ? -2 : 2, .9 * kk], [x + l * .35 + (tip === 'cekirge' && i === 2 ? l * .3 : 0), y0 - (tip === 'cekirge' && i === 2 ? l * .5 : 0), u ? -2 : 2, .8 * kk], [x + l * .45, ucan ? y0 + AH * 1.6 : 0, u ? -2 : 2, .4]], 'koyu', { uzak: u, n: 3 })); }
    // karın (abdomen)
    if (tip === 'yusufcuk') ekle(b, T([[AW * .4, y0, 0, AH * .5], [AW * 2.5, y0 + AH * .3, 0, AH * .35], [AW * 4, y0 + AH * .6, 0, AH * .25]], 'ana', { desen: 'halka', dn: 8, dc: b.mat.vurgu.c, n: 3 }));
    else if (tip === 'karinca') { ekle(b, E(AW * 1.4, y0 - AH * .1, -1, AW * .85, AH * .75, AH * .75, 'ana')); ekle(b, E(AW * .2, y0, 0, AW * .5, AH * .45, AH * .45, 'ana')); }
    else if (tip === 'mantis' || tip === 'cekirge') ekle(b, E(AW * .9, y0 + AH * .1, -1, AW * 1.05, AH * .6, AH * .6, 'ana', { a: .15, desen: 'halka', dw: 2.5, dc: b.mat.koyu.c }));
    else if (tip === 'ari') ekle(b, E(AW * .75, y0 + AH * .2, -1, AW * .8, AH * .75, AH * .75, 'ana', { desen: 'serit', dw: 2.6 * kk, dc: '#2a2030', a: .2 }));
    else if (tip === 'guve' || tip === 'kelebek') ekle(b, E(AW * .5, y0 + AH * .3, -1, AW * .55, AH * .4, AH * .4, 'ana', { tuy: .3, tn: 7, desen: 'halka', dw: 2, dc: b.mat.koyu.c }));
    // göğüs / kabuk
    if (tip === 'ugur' || tip === 'gergedan' || tip === 'bocek') {
      const kb = ekle(b, E(AW * .1, y0 - AH * .1, 0, AW, AH * .95, AH, 'ana', { desen: tip === 'ugur' ? 'benek' : o.desen, dc: tip === 'ugur' ? '#2a2030' : b.mat.vurgu.c, dw: 5 * kk, dy: .75 }));
      b.cizgi.push({ p: kb, yollar: [[-AW * .5, y0 - AH * .95, AW * 1.05, y0 - AH * .1]], lw: .4 });
      if (o.kanat) kanat(b, o.kanat, AW * .2, y0 - AH * .7, -3, AH * 2.6, 1, true);
    } else ekle(b, E(-AW * .2, y0 - AH * .2, 1, AW * .55, AH * .6, AH * .55, 'ana', { tuy: tip === 'guve' || tip === 'ari' ? .35 : 0, tn: 8 }));
    // baş
    const hr = AH * (tip === 'yusufcuk' ? 1.3 : .75) * (beb ? 1.3 : 1.1), hx = tip === 'ugur' || tip === 'gergedan' || tip === 'bocek' ? -AW * .95 : -AW * .8, hy = y0 - AH * (tip === 'mantis' ? 1.4 : .5);
    if (tip === 'mantis') ekle(b, T([[-AW * .2, y0 - AH * .3, 1, AH * .35], [hx + hr * .3, hy + hr * .5, 1, AH * .3]], 'ana', { n: 2 }));
    ekle(b, E(hx, hy, 2, hr, hr * .92, hr, tip === 'ugur' ? 'koyu' : 'ana', { g: 'bas', tuy: tip === 'guve' ? .3 : 0, tn: 9 }));
    gozBuyuk(hx - hr * .15, hy, hr);
    if (tip === 'gergedan') boynuz(b, 'yay', hx - hr * .4, hy - hr * .5, 4, hr * 1.6, -PI / 2 - .6, false, 'koyu');
    if (tip === 'mantis') for (const u of [1, 0]) { const sx = hx + hr * .5 + (u ? 2 : 0), sy = hy + hr * 1.5; ekle(b, T([[sx, sy, u ? -1 : 4, AH * .3], [sx - AW * .5, sy - AH * 1.3, u ? -1 : 4, AH * .28], [sx - AW * .8, sy + AH * .1, u ? -1 : 4, AH * .2], [sx - AW * .5, sy - AH * .3, u ? -1 : 4, .2]], 'vurgu', { uzak: u, n: 3 })); }
    if (tip === 'ari') ekle(b, T([[AW * 1.5, y0 + AH * .4, 0, AH * .18], [AW * 2, y0 + AH * .6, 0, .1]], 'koyu', { n: 2 }));
    tac(b, o.tac || (tip === 'ugur' || tip === 'gergedan' ? null : 'anten'), hx, hy - hr * .7, 2, hr);
    if (o.boynuz && tip !== 'gergedan') boynuz(b, o.boynuz, hx, hy - hr * .7, 3, hr, -PI / 2 - .2, false);
    if (kt && ucan) kanat(b, kt, AW * .05, y0 - AH * .6, 5, AH * (kt === 'kelebek' ? 3 : 2.6), 1, false, { m: 'kanat', m2: 'vurgu' });
    if (o.sirt) sirt(b, o.sirt, [[0, y0 - AH, -PI / 2 - .2], [AW * .5, y0 - AH * .9, -PI / 2 + .2]], AH, -1);
    return son(b, o, { hedef: [0, .45, .58, .72][a], ucar: ucan });
  }
  SB26.bocek = bocek;

  // =====================================================================
  //  BİTKİ
  // =====================================================================
  function bitki(o) {
    const b = yeni(Object.assign({ yaprakRenk: o.renk ? o.renk[0] : '#4ab84a' }, o)), a = AS(o), beb = a === 1, tip = o.tur || 'cicek'; b.o.asama = a;
    const kk = (o.boy || 1) * (beb ? .85 : 1 + (a - 2) * .15);
    const yuzKoy = (x, y, r, on = 1) => { b.yuz.goz.push({ x: x - r * .38, y, s: r * .3, renk: b.o.goz || '#3a2a1a', tip: o.gozTip || 'iri', kizgin: o.kizgin }, { x: x + r * .32, y, s: r * .28, renk: b.o.goz || '#3a2a1a', tip: o.gozTip || 'iri', kizgin: o.kizgin }); b.yuz.agiz = { x: x - r * .03, y: y + r * .42, w: r * .35, tip: o.agiz || 'gulum' }; if (a === 1) b.yuz.yanak.push({ x: x - r * .55, y: y + r * .3, r: r * .14 }, { x: x + r * .5, y: y + r * .3, r: r * .13 }); };
    const ayak = (x, s) => { for (const u of [1, 0]) ekle(b, E(x + (u ? s * .8 : -s * .8), -s * .35, u ? -1 : 2, s * .9, s * .4, s * .7, 'koyu', { uzak: u })); };
    const kol = (x, y, s) => { for (const u of [1, 0]) yaprak(b, x + (u ? s : -s), y, u ? -2 : 3, s * 2.2, s * .65, u ? -.5 : PI + .5, u ? 'yaprak2' : 'yaprak', u); };
    if (tip === 'mantar') {
      const H = 20 * kk, r = 13 * kk;
      ekle(b, R(0, -H * .55, 0, H * .55, [[0, r * .42], [.6, r * .48], [1, r * .55]], 'karin', { g: 'g' }));
      const sp = ekle(b, R(0, -H * 1.02, 0, H * .52, [[0, r * .15], [.25, r * .7], [.65, r * .98], [.92, r * .95], [1, r * .3]], 'ana', { g: 'sp' })); b.mat.ana.desen = b.mat.ana.desen || 'benek'; b.mat.ana.dc = b.mat.ana.dc || '#fff4f0';
      ayak(0, r * .35); kol(0, -H * .3, r * .3); yuzKoy(-r * .05, -H * .32, r * .5);
      if (o.tac) tac(b, o.tac, 0, -H * 1.05, 2, r * .5);
      return son(b, o, { hedef: [0, .56, .7, .86][a] });
    }
    if (tip === 'kaktus') {
      const H = 24 * kk, r = 6 * kk;
      ekle(b, R(0, -H * .2, 0, H * .2, [[0, r * 1.5], [1, r * 1.3]], 'kumas', { d: .9 })); b.mat.kumas.c = '#c86a3a'; b.mat.kumas.desen = 'cini'; b.mat.kumas.dc = '#3a8ae8';
      ekle(b, T([[0, -H * .2, 0, r], [0, -H * .75, 0, r * 1.05], [0, -H, 0, r * .8]], 'ana', { g: 'g', n: 4, desen: 'serit', dw: 1.6, dc: TS.ton(b.mat.ana.c, 0, 0, -8) }));
      for (const [s, y] of [[1, .55], [-1, .45]]) ekle(b, T([[0, -H * y, 0, r * .55], [s * r * 1.9, -H * y, s * 1, r * .5], [s * r * 2.1, -H * (y + .22), s, r * .45]], 'ana', { g: 'g', n: 4 }));
      for (let i = 0; i < 10; i++) { const yy = -H * (.3 + i * .065), xx = (i % 2 ? -1 : 1) * r * .7; ekle(b, T([[xx, yy, r * .8, .25], [xx * 1.7, yy - 1, r, .1]], 'beyaz', { n: 2 })); }
      ekle(b, E(r * .2, -H * 1.05, 2, r * .7, r * .5, r * .5, 'cicek')); yuzKoy(0, -H * .7, r * 1.6);
      return son(b, o, { hedef: [0, .6, .76, .9][a] });
    }
    if (tip === 'kapan') {
      const H = 22 * kk, r = 9 * kk;
      ekle(b, T([[0, 0, 0, r * .3], [r * .3, -H * .45, 0, r * .25], [0, -H * .7, 0, r * .3]], 'koyu', { n: 4 })); kol(0, -H * .2, r * .45);
      const hx = -r * .2, hy = -H * .85;
      ekle(b, E(hx, hy - r * .25, 0, r * 1.05, r * .55, r * .8, 'ana', { a: -.25 })); ekle(b, E(hx, hy + r * .3, 0, r * 1.0, r * .5, r * .8, 'ana', { a: .2 }));
      ekle(b, E(hx - r * .15, hy + r * .05, r * .3, r * .85, r * .25, r * .5, 'ic', {})); b.mat.ic.c = '#c0284a';
      for (let i = 0; i < 6; i++) { ekle(b, T([[hx - r * .9 + i * r * .35, hy - r * .02, r * .6, r * .1], [hx - r * .95 + i * r * .35, hy + r * .3, r * .6, .1]], 'dis', { n: 2 })); }
      b.yuz.goz.push({ x: hx - r * .1, y: hy - r * .5, s: r * .3, renk: b.o.goz || '#ffd040', tip: 'iri', kizgin: o.kizgin }, { x: hx + r * .5, y: hy - r * .5, s: r * .27, renk: b.o.goz || '#ffd040', tip: 'iri', kizgin: o.kizgin });
      if (o.tac) tac(b, o.tac, hx, hy - r * .8, 2, r * .6);
      return son(b, o, { hedef: [0, .56, .72, .88][a] });
    }
    if (tip === 'nar' || tip === 'uzum') {
      const r = 10 * kk;
      if (tip === 'nar') { ekle(b, E(0, -r * 1.1, 0, r * 1.05, r, r, 'ana', { g: 'g' })); tac(b, 'tac', 0, -r * 2.05, 1, r * .5); b.mat.altin.c = b.mat.ana.c; }
      else { const L = [[0, 0], [-1, 0], [1, 0], [-.5, .85], [.5, .85], [0, 1.7], [-1.5, -.85], [.5, -.85], [-.5, -.85], [1.5, -.85]]; for (const [x, y] of L) ekle(b, E(x * r * .55, -r * 1.3 - y * r * .5 + (y < 0 ? 0 : 0), y * 1.2, r * .4, r * .4, r * .4, 'ana', { parla: .6 })); yaprak(b, 0, -r * 2.2, -2, r * 1.6, r * .6, -PI / 2 - .5); ekle(b, T([[0, -r * 2.1, 0, .6], [r * .3, -r * 2.7, 0, .4]], 'koyu', { n: 2 })); }
      ayak(0, r * .35); kol(0, -r * 1.1, r * .35); yuzKoy(-r * .1, -r * 1.2, r * .75);
      return son(b, o, { hedef: [0, .52, .66, .82][a] });
    }
    if (tip === 'mercan') {
      const H = 20 * kk; const dal = (x, y, a0, l, d) => { const [tx, ty] = ac(x, y, a0, l); ekle(b, T([[x, y, 0, l * .16], [tx, ty, 0, l * .11]], 'ana', { g: 'g', n: 2 })); ekle(b, E(tx, ty, 0, l * .14, l * .14, l * .14, 'vurgu', { g: 'g' })); if (d) { dal(tx, ty, a0 - .5, l * .7, d - 1); dal(tx, ty, a0 + .5, l * .7, d - 1); } };
      dal(0, 0, -PI / 2, H * .45, 2); ekle(b, E(0, -H * .3, 1, H * .28, H * .24, H * .22, 'ana', { g: 'g' })); yuzKoy(0, -H * .3, H * .3);
      return son(b, o, { hedef: [0, .55, .7, .86][a] });
    }
    // çiçek, lale, karahindiba
    const H = 22 * kk, r = 7 * kk;
    ekle(b, T([[0, -r * .3, 0, r * .35], [r * .3, -H * .45, 0, r * .3], [0, -H * .72, 0, r * .3]], 'yaprak2', { n: 4 }));
    ekle(b, R(0, -r * .9, 0, r * .9, [[0, r * 1.1], [.3, r * 1.25], [1, r * .95]], 'ana', { g: 'sak', d: .9 }));
    kol(0, -H * .4, r * .55);
    const hx = 0, hy = -H * .86;
    if (tip === 'karahindiba') { ekle(b, E(hx, hy, 0, r * 1.7, r * 1.7, r * 1.6, 'beyaz', { tuy: .35, tn: 22 })); }
    else if (tip === 'lale') { for (const [x, z, m] of [[-r * .6, -1, 'cicek'], [r * .6, -1, 'cicek'], [0, 1, 'cicek']]) ekle(b, S([x - r * .8, hy + r * .4, x - r * .9, hy - r * .4, x - r * .5, hy - r * 1.4, x, hy - r * .7, x + r * .5, hy - r * 1.4, x + r * .9, hy - r * .4, x + r * .8, hy + r * .4, x, hy + r], z, r * .8, m, { yum: r * .3 })); }
    else { const n = o.yaprakSayi || 8; for (let i = 0; i < n; i++) { const aa = i / n * PI * 2; const [px, py] = ac(hx, hy, aa, r * 1.25); ekle(b, E(px, py, -1, r * .75, r * .45, r * .3, i % 2 ? 'cicek' : 'vurgu', { a: aa })); } }
    ekle(b, E(hx, hy, 1.5, r * .95, r * .92, r * .7, tip === 'karahindiba' ? 'beyaz' : 'karin', { g: 'yz' }));
    yuzKoy(hx, hy, r * 1.2);
    if (o.tac) tac(b, o.tac, hx, hy - r * 1.3, 2, r * .7);
    return son(b, o, { hedef: [0, .6, .75, .9][a] });
  }
  SB26.bitki = bitki;

  // =====================================================================
  //  RUH / HAYALET (süzülen)
  // =====================================================================
  function ruh(o) {
    const b = yeni(Object.assign({ alfa: 225 }, o)), a = AS(o), beb = a === 1, tip = o.tur || 'ruh'; b.o.asama = a;
    const kk = (o.boy || 1) * (beb ? .85 : 1 + (a - 2) * .15);
    const r = 10 * kk, m = o.saydam ? 'ruh' : 'ana';
    if (o.saydam) { b.mat.ruh.c = b.mat.ana.c; b.mat.ruh.alt = null; }
    const yz = (x, y, rr) => { b.yuz.goz.push({ x: x - rr * .38, y, s: rr * .32, renk: b.o.goz || '#3a8af0', tip: o.gozTip || 'iri', kizgin: o.kizgin }, { x: x + rr * .3, y, s: rr * .3, renk: b.o.goz || '#3a8af0', tip: o.gozTip || 'iri', kizgin: o.kizgin }); b.yuz.agiz = { x: x - rr * .05, y: y + rr * .42, w: rr * .35, tip: o.agiz || 'gulum' }; if (a === 1) b.yuz.yanak.push({ x: x - rr * .6, y: y + rr * .3, r: rr * .15 }); };
    if (tip === 'alev') { alev(b, 0, r * .6, 0, r * 3.2, r * 1.15, -PI / 2, 'alev', 4); ekle(b, E(0, -r * .1, 2, r * .95, r * .95, r * .8, 'alev2', {})); yz(-r * .05, -r * .2, r * 1.1); if (o.kulak) for (const s of [-1, 1]) alev(b, s * r * .7, -r * .6, -1, r * 1.2, r * .3, -PI / 2 + s * .5, 'alev', 2); return son(b, o, { hedef: [0, .6, .75, .9][a], ucar: 1 }); }
    if (tip === 'damla') { ekle(b, R(0, -r * 2.6, 0, r * 2.6, [[0, 0], [.35, r * .55], [.7, r * 1.05], [.9, r * .95], [1, r * .3]], 'su', { d: .9 })); b.mat.su.c = b.mat.ana.c; yz(0, -r * .9, r * 1.1); if (o.tac) tac(b, o.tac, 0, -r * 2.5, 1, r * .6); return son(b, o, { hedef: [0, .55, .7, .86][a], ucar: 1 }); }
    if (tip === 'bulut') { for (const [x, y, s] of [[-1, 0, .9], [0, -.5, 1.1], [1, 0, .85], [-.5, .45, .8], [.6, .45, .8]]) ekle(b, E(x * r * .9, y * r * .9, 0, r * s, r * s * .85, r * s * .8, 'ana', { g: 'g' })); yz(0, -r * .1, r * 1.1); if (o.el || a > 1) { el(b, 'yumruk', -r * 1.9, r * .4, 2, r * .3, 0, 0); } if (o.sirt === 'simsek' || o.desen === 'simsek') { const pts = [r * .2, r * .7, -r * .4, r * 1.6, r * .1, r * 1.6, -r * .3, r * 2.6, r * .6, r * 1.3, 0, r * 1.3, r * .5, r * .7]; ekle(b, S(pts, 1, .6, 'alev2', { egri: false, yum: .3 })); } return son(b, o, { hedef: [0, .45, .58, .72][a], ucar: 1 }); }
    if (tip === 'fener') { ekle(b, T([[0, -r * 2.6, 0, .5], [0, -r * 2.1, 0, .5]], 'metal', { n: 2 })); ekle(b, R(0, -r * 2.1, 0, r * .35, [[0, r * .2], [1, r * .75]], 'metal')); ekle(b, R(0, -r * 1.75, 0, r * 1.6, [[0, r * .7], [.5, r * .95], [1, r * .7]], 'alev2', {})); for (let i = 0; i < 3; i++) ekle(b, T([[-r * .7 + i * r * .7, -r * 1.75, r * .7, .35], [-r * .7 + i * r * .7, -r * .15, r * .7, .35]], 'metal', { n: 2 })); ekle(b, R(0, -r * .15, 0, r * .4, [[0, r * .75], [1, r * .35]], 'metal')); yz(0, -r, r); return son(b, o, { hedef: [0, .6, .74, .88][a], ucar: 1 }); }
    if (tip === 'cin' || tip === 'hayalet' || tip === 'ruh') {
      const hay = tip === 'hayalet';
      ekle(b, T([[0, -r * .4, 0, r * 1.05], [r * .25, r * .6, -1, r * .85], [r * .9, r * 1.4, -2, r * .45], [r * 1.6, r * 1.6, -2, .4]], m, { g: 'g', n: 5 }));
      if (hay) for (let i = 0; i < 3; i++) ekle(b, E(-r * .7 + i * r * .6, r * .75, -1, r * .35, r * .4, r * .3, m, { g: 'g' }));
      const gv = ekle(b, E(0, -r * .6, 0, r * 1.05, r * 1.15, r, m, { g: 'g' }));
      if (tip === 'cin') { for (const u of [1, 0]) { const sx = u ? r * .9 : -r * .9; ekle(b, T([[sx, -r * .9, u ? -1 : 2, r * .28], [sx * 1.4, -r * .2, u ? -1 : 2, r * .24], [sx * 1.2, r * .2, u ? -1 : 3, r * .22]], m, { uzak: u, g: 'k' + u })); el(b, o.el || 'pence', sx * 1.2, r * .4, u ? -1 : 3, r * .28, PI / 2, u, { m }); } ekle(b, E(0, -r * 2.15, 0, r * .85, r * .8, r * .8, m, { g: 'bs' })); kulak(b, 'sivri', -r * .7, -r * 2.3, 0, r * .4, PI + .3, false, {}); kulak(b, 'sivri', r * .7, -r * 2.3, -1, r * .4, -.3, true, {}); yz(0, -r * 2.15, r * .9); if (o.boynuz) { boynuz(b, o.boynuz, -r * .35, -r * 2.8, 1, r * .6, -PI / 2 - .3, false); boynuz(b, o.boynuz, r * .35, -r * 2.8, -1, r * .6, -PI / 2 + .3, true); } if (o.tac) tac(b, o.tac, 0, -r * 2.9, 1, r * .8); if (o.kolye !== false) kolye(b, 0, -r * 1.5, r * .6, r * .55); }
      else { yz(0, -r * .7, r * 1.1); if (o.tac) tac(b, o.tac, 0, -r * 1.7, 1, r * .8); if (o.kulak) { kulak(b, o.kulak, -r * .6, -r * 1.5, 0, r * .5, -PI / 2 - .4, false, {}); kulak(b, o.kulak, r * .6, -r * 1.5, -1, r * .5, -PI / 2 + .4, true, {}); } if (o.boynuz) { boynuz(b, o.boynuz, -r * .45, -r * 1.55, 1, r * .7, -PI / 2 - .3, false); boynuz(b, o.boynuz, r * .45, -r * 1.55, -1, r * .7, -PI / 2 + .3, true); } if (o.el) for (const u of [1, 0]) el(b, o.el, (u ? 1 : -1) * r * 1.25, -r * .3, u ? -1 : 2, r * .3, PI / 2, u, { m }); }
      if (o.kanat) { kanat(b, o.kanat, r * .3, -r * .9, -r, r * 2.2 * (o.kanatBoy || 1), 1, true); kanat(b, o.kanat, -r * .3, -r * .9, r * .5, r * 2.1 * (o.kanatBoy || 1), 1, false); }
      if (o.desen === 'yildiz') { b.mat.ana.desen = 'yildiz'; }
      if (o.sirt) sirt(b, o.sirt, [[r * .5, -r * 1.5, -PI / 2 + .4], [r * .9, -r * .8, -.3]], r * .7, -1);
      return son(b, o, { hedef: [0, .55, .7, .86][a], ucar: 1 });
    }
    return ruh(Object.assign({}, o, { tur: 'ruh' }));
  }
  SB26.ruh = ruh;

  // =====================================================================
  //  AHTAPOT / KALAMAR / DENİZANASI
  // =====================================================================
  function ahtapot(o) {
    const b = yeni(o), a = AS(o), beb = a === 1, tip = o.tur || 'ahtapot'; b.o.asama = a;
    const kk = (o.boy || 1) * (beb ? .85 : 1 + (a - 2) * .12), r = 10 * kk;
    const m = tip === 'medusa' ? 'ruh' : 'ana'; if (tip === 'medusa') { b.mat.ruh.c = b.mat.ana.c; b.mat.ruh.alfa = 200; b.mat.ruh.alt = null; }
    const n = tip === 'medusa' ? 5 : tip === 'kalamar' ? 6 : 6;
    for (let i = 0; i < n; i++) { const t = i / (n - 1), x0 = (t - .5) * r * 1.6, z = Math.sin(t * PI) * 3 - (i % 2) * 2, u = i % 2; const p = [[x0, r * .3, z, r * .3]]; for (let k = 1; k <= 5; k++) p.push([x0 + (t - .5) * k * r * .5 + Math.sin(k * 1.2 + i) * r * .3, r * .3 + k * r * (tip === 'medusa' ? .55 : .42), z, r * .3 * (1 - k * .16) * (tip === 'medusa' ? .6 : 1)]); if (tip !== 'medusa') p.push([p[5][0] - (t - .5) * r * .8, p[5][1] - r * .4, z, .3]); ekle(b, T(p, m, { uzak: u, g: tip === 'medusa' ? null : 'k' + u, desen: tip === 'medusa' ? undefined : 'tepe', dc: b.mat.karin.c })); }
    if (tip !== 'medusa') b.mat.ana.alt = b.mat.karin.c;
    if (tip === 'kalamar') { ekle(b, R(0, -r * 3.2, 0, r * 3.2, [[0, 0], [.3, r * .75], [1, r * .95]], 'ana', { g: 'g' })); ekle(b, S([-r * .6, -r * 2.5, -r * 1.8, -r * 3.3, -r * .3, -r * 3.4], -1, 1, 'vurgu', { yum: .4 })); ekle(b, S([r * .6, -r * 2.5, r * 1.8, -r * 3.3, r * .3, -r * 3.4], -1, 1, 'vurgu', { yum: .4 })); }
    else if (tip === 'medusa') { ekle(b, R(0, -r * 1.2, 0, r * 1.4, [[0, r * .3], [.25, r * 1.0], [.75, r * 1.35], [1, r * 1.3]], 'ruh', { d: .9 })); for (let i = 0; i < 5; i++) b.cizgi.push({ p: b.parca[b.parca.length - 1], yollar: [[(i - 2) * r * .45, r * .1, (i - 2) * r * .2, -r * 1.1]], lw: .35, acik: 1 }); }
    else ekle(b, E(0, -r * .7, 0, r * 1.2, r * 1.35, r * 1.1, 'ana', { g: 'g', desen: o.desen || 'benek', dc: b.mat.vurgu.c, dy: .5 }));
    const hy = tip === 'kalamar' ? -r * .3 : tip === 'medusa' ? -r * .3 : -r * .3;
    b.yuz.goz.push({ x: -r * .45, y: hy, s: r * .34, renk: b.o.goz || '#ffd040', tip: o.gozTip || 'iri', kizgin: o.kizgin }, { x: r * .4, y: hy, s: r * .32, renk: b.o.goz || '#ffd040', tip: o.gozTip || 'iri', kizgin: o.kizgin });
    b.yuz.agiz = { x: 0, y: hy + r * .45, w: r * .3, tip: o.agiz || 'gulum' };
    if (o.tac) tac(b, o.tac, 0, tip === 'kalamar' ? -r * 3.3 : -r * 1.9, 1, r * .7);
    if (o.kolye) kolye(b, 0, r * .25, r * .9, r * .7);
    return son(b, o, { hedef: [0, .56, .72, .88][a], ucar: 1 });
  }
  SB26.ahtapot = ahtapot;

  // =====================================================================
  //  BALÇIK, KURBAĞA, SALYANGOZ
  // =====================================================================
  function balcik(o) {
    const b = yeni(Object.assign({ alfa: 235 }, o)), a = AS(o), kk = (o.boy || 1) * (a === 1 ? .85 : 1 + (a - 2) * .15), r = 12 * kk; b.o.asama = a;
    b.mat.ana.parla = 1.1; b.mat.ana.parlaUs = 14; b.mat.ana.alt = null;
    ekle(b, R(0, -r * 1.7, 0, r * 1.7, [[0, r * .15], [.2, r * .6], [.6, r * 1.05], [.88, r * 1.2], [1, r * 1.15]], 'ana', { g: 'g', d: .85 }));
    ekle(b, E(r * .2, -r * 1.75, 2, r * .3, r * .35, r * .3, 'ana', { g: 'g' }));
    for (let i = 0; i < 3; i++) ekle(b, E(r * (1.4 + i * .3), -r * .15, -i, r * .2 - i, r * .18 - i * .6, r * .2, 'ana'));
    b.yuz.goz.push({ x: -r * .45, y: -r * .95, s: r * .3, renk: b.o.goz || '#3a2a1a', tip: o.gozTip || 'iri', kizgin: o.kizgin }, { x: r * .35, y: -r * .95, s: r * .28, renk: b.o.goz || '#3a2a1a', tip: o.gozTip || 'iri', kizgin: o.kizgin });
    b.yuz.agiz = { x: -r * .05, y: -r * .55, w: r * .4, tip: o.agiz || 'acik' };
    if (o.tac) tac(b, o.tac, 0, -r * 1.75, 2, r * .6);
    if (o.sirt) sirt(b, o.sirt, [[-r * .5, -r * 1.5, -PI / 2 - .4], [r * .3, -r * 1.65, -PI / 2], [r * .9, -r * 1.3, -PI / 2 + .5]], r * .6, -1);
    return son(b, o, { hedef: [0, .45, .58, .72][a] });
  }
  function kurbaga(o) {
    const b = yeni(o), a = AS(o), kk = (o.boy || 1) * (a === 1 ? .85 : 1 + (a - 2) * .15), r = 9 * kk; b.o.asama = a;
    b.mat.ana.parla = .6;
    for (const u of [1, 0]) { const z = u ? -4 : 5, x = r * 1.1 + (u ? 2 : 0); ekle(b, E(x, -r * .6, z, r * .8, r * .65, r * .6, 'ana', { g: 'b' + u, uzak: u })); ekle(b, E(x - r * .5, -r * .15, z + 1, r * .8, r * .25, r * .45, 'ana', { g: 'b' + u, uzak: u })); }
    ekle(b, E(0, -r * 1.05, 0, r * 1.55, r * 1.05, r * 1.1, 'ana', { g: 'g', desen: o.desen || 'benek', dc: b.mat.vurgu.c, dy: .5 }));
    for (const u of [1, 0]) ekle(b, T([[-r * .8 + (u ? 2 : 0), -r * .7, u ? -3 : 4, r * .3], [-r * 1.2 + (u ? 2 : 0), 0, u ? -3 : 4, r * .25]], 'ana', { uzak: u, n: 2 })), ekle(b, E(-r * 1.4 + (u ? 2 : 0), -r * .12, u ? -2 : 5, r * .45, r * .15, r * .35, 'ana', { uzak: u }));
    for (const s of [0, 1]) ekle(b, E(-r * .9 + s * r * .9, -r * 1.85, s ? -1 : 2, r * .55, r * .5, r * .5, 'ana', { g: 'g' }));
    b.yuz.goz.push({ x: -r * .9, y: -r * 1.9, s: r * .38, renk: b.o.goz || '#ffd040', tip: o.gozTip || 'iri', kizgin: o.kizgin }, { x: r * .0, y: -r * 1.9, s: r * .34, renk: b.o.goz || '#ffd040', tip: o.gozTip || 'iri', uzak: 1, kizgin: o.kizgin });
    b.yuz.agiz = { x: -r * .9, y: -r * .95, w: r * .9, tip: o.agiz || 'gulum' };
    if (o.tac) tac(b, o.tac, -r * .45, -r * 2.3, 2, r * .6);
    if (o.sirt) sirt(b, o.sirt, [[0, -r * 2, -PI / 2], [r * .7, -r * 1.85, -PI / 2 + .3]], r * .7, -1);
    if (o.kolye) kolye(b, -r * .9, -r * .7, r * .6, r * .7);
    return son(b, o, { hedef: [0, .45, .58, .72][a] });
  }
  function salyangoz(o) {
    const b = yeni(o), a = AS(o), kk = (o.boy || 1) * (a === 1 ? .85 : 1 + (a - 2) * .15), r = 9 * kk; b.o.asama = a;
    ekle(b, T([[r * 1.6, -r * .3, 0, r * .45], [0, -r * .45, 1, r * .6], [-r * 1.2, -r * .8, 2, r * .7], [-r * 1.5, -r * 1.8, 2, r * .75]], 'ana', { g: 'g', n: 4 }));
    const p = []; for (let i = 0; i <= 16; i++) { const aa = i * .55, rr = r * (1.3 - i * .065); p.push([r * .3 + Math.cos(aa) * rr * .9, -r * 1.8 - Math.sin(aa) * rr * .9, -1 + i * .2, r * (.95 - i * .045)]); }
    ekle(b, T(p.reverse(), 'vurgu', { desen: o.desen === 'cini' ? 'cini' : 'halka', dn: 10, dc: b.mat.koyu.c, parla: .4 }));
    if (o.kabuk === 'kale') for (let i = 0; i < 3; i++) ekle(b, E(r * (-.3 + i * .6), -r * 3.1, 0, r * .25, r * .35, r * .25, 'tas', { us: 3 }));
    for (const s of [0, 1]) { ekle(b, T([[-r * 1.5 + s * r * .5, -r * 2.4, s ? -1 : 3, r * .14], [-r * 1.9 + s * r * .7, -r * 3.3, s ? -1 : 3, r * .12]], 'ana', { n: 2, uzak: s })); ekle(b, E(-r * 1.9 + s * r * .7, -r * 3.4, s ? -1 : 3, r * .22, r * .22, r * .2, 'ana', { uzak: s })); }
    b.yuz.goz.push({ x: -r * 1.8, y: -r * 1.95, s: r * .3, renk: b.o.goz || '#3a2a1a', tip: 'iri' }, { x: -r * 1.2, y: -r * 1.95, s: r * .26, renk: b.o.goz || '#3a2a1a', tip: 'iri', uzak: 1 });
    b.yuz.agiz = { x: -r * 1.6, y: -r * 1.45, w: r * .35, tip: 'gulum' };
    if (o.tac) tac(b, o.tac, r * .3, -r * 3.1, 2, r * .7);
    return son(b, o, { hedef: [0, .45, .56, .7][a] });
  }
  Object.assign(SB26, { balcik, kurbaga, salyangoz });
})();
