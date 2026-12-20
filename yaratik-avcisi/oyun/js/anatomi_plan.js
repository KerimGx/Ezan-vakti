"use strict";
// =====================================================================
//  v19 — İSKELET PLANLARI (yerel koordinat: ayak tabanı y=0, yüz sola)
// =====================================================================
(function () {
  if (typeof AN === 'undefined' || !AN.cek) return;
  const C_ = AN.cek, { rnd, ara, sec, deri, torna, kivrim, uzuv, ayakUcu, elUcu, kulak, boynuz, kuyruk, basCiz, desenCiz, karin, R2, dolu, cizgi, yay, arka } = C_;
  const { elips, egri, cokgen, sivri } = TS.yol, parca = TS.parca, goz = TS.goz, rampa = TS.rampa, ton = TS.ton, karis = TS.karis, SUS = TS.sus, PI = Math.PI;
  const KONTUR = '#1c1428', BEYAZ = '#fbf8ff';
  const PL = AN.PLAN = {};

  // ---------------- ortak: kanat ----------------
  // (x,y) omuz; yukarı-arkaya (sağa) açılır. Q: { tip, boy, aci, kat (katlı) }
  function kanat(x, y, Q, R, uzak) {
    const tip = Q.tip, S = Q.boy, a0 = Q.aci ?? -1.15, rp = uzak ? R2(R.ana) : R.ana, ak = uzak ? R2(R.aksan) : R.aksan;
    if (tip === 'alev') { for (let i = 0; i < 4; i++) SUS.alev(x + i * S * .12, y + i * S * .1, S * (.42 - i * .06), a0 + i * .38, uzak ? R2(R.ates) : R.ates); return; }
    if (tip === 'kristal') { for (let i = 0; i < 4; i++) SUS.kristal(x + i * S * .1, y + i * S * .08, S * (.3 - i * .04), a0 + i * .35, ak); return; }
    if (tip === 'yaprak') { for (let i = 0; i < 4; i++) SUS.yaprak(x + i * S * .08, y + i * S * .08, S * (.42 - i * .06), a0 + i * .36, i % 2 ? R.bitki2 : R.bitki); return; }
    if (tip === 'bocek' || tip === 'kelebek') { // ince damarlı zar kanat çiftleri
      const zr = rampa(karis(R.aksan[2], '#ffffff', tip === 'bocek' ? .55 : 0));
      const ciftler = tip === 'kelebek' ? [[a0 - .05, S * 1.05, S * .55], [a0 + .9, S * .75, S * .45]] : [[a0 - .15, S * 1.1, S * .28], [a0 + .35, S * .95, S * .24]];
      for (const [a, L, w] of ciftler) {
        const sp = [[x, y], [x + Math.cos(a) * L * .5, y + Math.sin(a) * L * .5], [x + Math.cos(a) * L, y + Math.sin(a) * L]];
        const p = deri(sp, [w * .2, w, w * .45], { son: 1 }); parca(p, uzak ? R2(zr) : zr, w, { gs: .15, desen: () => { if (!arka()) { cizgi(deri(sp, [.2, .25, .1]), zr[0], .5); if (tip === 'kelebek') { dolu(elips(sp[1][0] + Math.cos(a) * L * .15, sp[1][1] + Math.sin(a) * L * .15, w * .38, w * .3, a), R.desen[2]); dolu(elips(sp[1][0] + Math.cos(a) * L * .15, sp[1][1] + Math.sin(a) * L * .15, w * .16, w * .14, a), KONTUR); } } } });
      }
      return;
    }
    if (tip === 'tuy') { // kuş kanadı: kol + kademeli uçuş tüyleri
      const kol = kivrim(x, y, a0, S * .55, .5, 2), el = kol[2];
      const tuylar = 6;
      for (let i = tuylar - 1; i >= 0; i--) {
        const t = i / (tuylar - 1), bx = x + (el[0] - x) * (1 - t * .7), by = y + (el[1] - y) * (1 - t * .7), b = a0 + .25 + t * 1.25, L = S * (.75 - t * .32);
        uzuv(kivrim(bx, by, b, L, .18, 2), [S * .09, S * .11, 0], i % 2 ? rp : (uzak ? R2(R.karin) : R.karin), { son: .3, r: S * .12, gs: .25 });
      }
      uzuv(kol, [S * .13, S * .16, S * .1], rp, { son: .8, r: S * .15, puf: [S * .03, 1.6, 'B'] });
      return;
    }
    // zar (yarasa/ejder): kemikler + yay yay zar
    const kol = kivrim(x, y, a0 - .15, S * .45, .25, 2), bilek = kol[2], uclar = [];
    for (let i = 0; i < 4; i++) { const b = a0 + .05 + i * .52, L = S * (.95 - i * .16); uclar.push([bilek[0] + Math.cos(b) * L, bilek[1] + Math.sin(b) * L]); }
    const p = new Path2D(); p.moveTo(x, y); p.lineTo(bilek[0], bilek[1]); p.lineTo(uclar[0][0], uclar[0][1]);
    for (let i = 1; i < 4; i++) { const a = uclar[i - 1], b = uclar[i], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; p.quadraticCurveTo(mx + (bilek[0] - mx) * .3, my + (bilek[1] - my) * .3, b[0], b[1]); }
    p.quadraticCurveTo((uclar[3][0] + x) / 2 + S * .05, (uclar[3][1] + y) / 2 + S * .12, x + S * .05, y + S * .2); p.closePath();
    parca(p, uzak ? R2(R.zar || R.aksan) : (R.zar || R.aksan), S * .5, { gs: .15 });
    uzuv(kol, [S * .07, S * .06, S * .05], rp, { son: .8, r: S * .1 });
    for (const u of uclar) uzuv([bilek, u], [S * .045, .2], rp, { son: .2, r: S * .06 });
    dolu(sivri(bilek[0], bilek[1], a0 - .9, S * .14, S * .04, .3), BEYAZ);
  }
  AN.kanat = kanat;

  // ---------------- ortak: sırt süsleri ----------------
  // ust(t): gövdenin üst kenarı (t: 0 ön .. 1 arka) -> [x, y, normal açısı]
  function sirtSus(tip, ust, R, olcu, n = 6) {
    if (!tip) return;
    for (let i = 0; i < n; i++) {
      const t = .12 + i * .76 / (n - 1), [x, y, a] = ust(t), m = Math.sin(t * PI) * .5 + .55, s = olcu * m;
      switch (tip) {
        case 'diken': dolu(sivri(x, y + s * .2, a + .35, s * 1.35, s * .32, .1), R.aksan[2]); parca(sivri(x, y + s * .2, a + .35, s * 1.35, s * .32, .1), R.aksan, s * .3, { gs: .3 }); break;
        case 'plaka': uzuv([[x, y + s * .3], [x + Math.cos(a) * s * 1.2, y + Math.sin(a) * s * 1.2]], [s * .55, .1], R.aksan, { bas: 1, son: .4, r: s * .5, gs: .3 }); break;
        case 'alev': SUS.alev(x, y + s * .3, s * .75, a + .15, R.ates); break;
        case 'kristal': if (i % 2 === 0 || n < 5) SUS.kristal(x, y + s * .25, s * .55, a + .1, R.aksan); break;
        case 'yaprak': SUS.yaprak(x, y + s * .2, s * .65, a + .45, i % 2 ? R.bitki2 : R.bitki); break;
        case 'simsek': if (i % 2 === 0) SUS.simsek(x, y + s * .2, s * .8, a + .2, R.aksan); break;
        case 'kirpi': for (let j = 0; j < 3; j++) uzuv([[x + j * s * .25, y + s * .4], [x + j * s * .25 + Math.cos(a + .9 + j * .1) * s * 1.7, y + s * .4 + Math.sin(a + .9 + j * .1) * s * 1.7]], [s * .22, 0], j === 1 ? R.aksan : R.yele, { son: .2, r: s * .2, gs: .3 }); break;
        case 'tuy': uzuv(kivrim(x, y + s * .3, a + .6, s * 1.1, .4, 2), [s * .35, s * .3, 0], i % 2 ? R.yele : R.aksan, { son: .3 }); break;
        case 'kaya': if (i % 2 === 0) parca(cokgen([x - s * .7, y + s * .5, x - s * .8, y - s * .2, x - s * .2, y - s * .75, x + s * .55, y - s * .5, x + s * .8, y + s * .3, x + s * .1, y + s * .6]), rampa(R.tas2 || '#9a8a78'), s * .6, { gs: .35 }); break;
        case 'mantar': if (i % 2 === 0) { uzuv([[x, y + s * .4], [x + Math.cos(a) * s * .7, y + Math.sin(a) * s * .7]], [s * .18, s * .16], rampa('#f0e8d8')); const cx = x + Math.cos(a) * s * .8, cy = y + Math.sin(a) * s * .8; parca(deri([[cx - s * .55, cy + s * .1], [cx, cy - s * .2], [cx + s * .55, cy + s * .1]], [[s * .3, .2], [s * .45, .25], [s * .3, .2]], { son: .5, bas: .5 }), R.aksan, s * .4); } break;
      }
    }
  }
  AN.sirtSus = sirtSus;

  // ---------------- ortak: P'den baş tanımı ----------------
  function basQ(P, R, r, ek = {}) {
    const Q = Object.assign({ r, burun: P.burun, burunKal: P.burunKal, goz: P.goz, gozK: P.gozK, agiz: P.agiz, kizgin: P.kizgin, sayi: P.gozSayi, yanak: P.asama === 1 && P.yanak !== 0, alin: P.alin, cene: P.cene, gaga: P.gaga, hortum: P.hortum, puf: P.basPuf, kose: P.kose }, ek);
    if (P.kulak && P.kulak !== 'yok') Q.kulak = { tip: P.kulak, uz: r * (P.kulakUz ?? ara(.8, 1.25)) * ({ uzun: 1.9, sarkik: 1.2, yelpaze: 1.1, tuy: 1.1, genis: 1.2 }[P.kulak] || 1), gen: r * (P.kulakGen ?? ara(.26, .4)) * ({ genis: 1.4, uzun: .9, tuy: .7 }[P.kulak] || 1), aci: P.kulak === 'sarkik' ? PI * .45 : -PI / 2 + (P.kulakAci ?? ara(.05, .55)), kiv: P.kulak === 'sarkik' ? .6 : (P.kulakKiv ?? ara(-.15, .45)), ak: R.aksan };
    if (P.boynuz) Q.boynuz = { tip: P.boynuz, uz: r * (P.boynuzUz ?? ara(.8, 1.2)) * (P.asama === 3 ? 1.25 : 1), gen: r * (P.boynuzGen ?? ara(.16, .24)), aci: -PI / 2 + (P.boynuzAci ?? ({ koc: .4, yay: .75, geyik: .35 }[P.boynuz] ?? ara(-.1, .5))), kiv: P.boynuzKiv ?? ({ koc: 1.6, yay: .9, kanca: .5 }[P.boynuz] ?? ara(-.2, .5)) };
    if (P.yele === 'bas' || P.yele === 'yele') Q.yele = R.yele;
    if (P.favori) Q.favori = R.yele;
    if (P.tac) Q.tepe = (x, y, rr) => tacCiz(P.tac, x, y, rr, R);
    return Q;
  }
  function tacCiz(tip, x, y, r, R) {
    switch (tip) {
      case 'tac': { const pts = []; for (let i = 0; i <= 8; i++) pts.push(x - r * .55 + i * r * .14, y + r * .15 - (i % 2 ? r * .05 : r * .5)); pts.push(x + r * .6, y + r * .3, x - r * .6, y + r * .3); parca(cokgen(pts), rampa('#f2c23a'), r * .4, { gs: .3, desen: () => dolu(elips(x, y + r * .1, r * .1, r * .1), R.aksan[3]) }); break; }
      case 'kavuk': parca(deri([[x - r * .6, y + r * .15], [x, y - r * .25], [x + r * .6, y + r * .15]], [[r * .25, r * .2], [r * .55, r * .25], [r * .25, r * .2]], { bas: .9, son: .9 }), rampa('#f4f0e8'), r * .5, { desen: () => { for (let i = -2; i <= 2; i++) cizgi(yay(x + i * r * .25 - r * .1, y - r * .55, x + i * r * .25 + r * .12, y + r * .2, 0), '#c8c0b0', .5); } }); dolu(sivri(x + r * .05, y - r * .45, -PI / 2 + .3, r * .7, r * .12, .3), R.aksan[2]); break;
      case 'sorguc': uzuv(kivrim(x, y, -PI / 2 + .35, r * 1.4, .9, 4), [r * .14, r * .2, r * .18, r * .1, 0], R.aksan, { son: .2 }); dolu(elips(x, y + r * .05, r * .14, r * .12), rampa('#f2c23a')[2]); break;
      case 'hale': cizgi(elips(x + r * .2, y - r * .35, r * .75, r * .22, -.15), rampa('#ffe070')[2], 1.4); break;
      case 'hilal': { const p = new Path2D(); p.arc(x, y - r * .3, r * .5, PI * .15, PI * .85, true); p.arc(x, y - r * .5, r * .4, PI * .8, PI * .2, false); p.closePath(); parca(p, R.aksan, r * .3); break; }
      case 'alev': SUS.alev(x, y + r * .1, r * .6, -PI / 2 - .2, R.ates); break;
      case 'kristal': SUS.kristal(x, y + r * .2, r * .45, -PI / 2 - .1, R.aksan); break;
      case 'yaprak': SUS.yaprak(x, y + r * .1, r * .55, -PI / 2 - .5, R.bitki); SUS.yaprak(x, y + r * .1, r * .45, -PI / 2 + .5, R.bitki2); break;
      case 'buz': for (let i = -1; i <= 1; i++) SUS.kristal(x + i * r * .3, y + r * .2, r * (i ? .3 : .42), -PI / 2 + i * .4, rampa('#a8e8ff')); break;
      case 'tuy': for (let i = 0; i < 3; i++) uzuv(kivrim(x + i * r * .15, y + r * .1, -PI / 2 + .4 + i * .3, r * (1.1 - i * .2), .5, 3), [r * .12, r * .14, 0], i === 1 ? R.aksan : R.ana, { son: .3 }); break;
      case 'anten': for (const s of [0, 1]) { const sp = kivrim(x - r * .2 + s * r * .35, y + r * .1, -PI / 2 - .5 + s * .6, r * 1.5, .6, 3); uzuv(sp, [r * .08, r * .07, r * .06, r * .05], s ? R.ana : R2(R.ana), { r: r * .08 }); parca(elips(sp[3][0], sp[3][1], r * .18, r * .16), R.aksan, r * .2); } break;
      case 'mantar': parca(deri([[x - r * 1.2, y + r * .35], [x - r * .2, y - r * .45], [x + r * .9, y + r * .3]], [[r * .25, .1], [r * .65, r * .2], [r * .2, .1]], { son: .6, bas: .6 }), R.aksan, r * .7, { desen: () => { for (const [dx, dy, k] of [[-.5, -.1, .15], [.1, -.35, .12], [.45, 0, .1]]) dolu(elips(x + dx * r, y + dy * r, r * k, r * k * .8), BEYAZ); } }); break;
    }
  }
  AN.tacCiz = tacCiz;

  // ---------------- ortak: kol (3 eklemli) ----------------
  // omuz (x,y); poz açıları [üst kol, ön kol]; uzunluklar
  function kolCiz(x, y, a1, a2, L, k, el, rp, R, elA) {
    const d = [x + Math.cos(a1) * L * .5, y + Math.sin(a1) * L * .5], b = [d[0] + Math.cos(a2) * L * .5, d[1] + Math.sin(a2) * L * .5];
    if (el === 'dokunac') { uzuv(kivrim(x, y, a1, L * 1.3, (a2 - a1) * 2, 6), [k * 1.1, k, k * .85, k * .7, k * .5, k * .3, .05], rp, { son: .3 }); return; }
    if (el === 'kanat') return;
    uzuv([[x, y], d, b], [k * 1.15, k * .9, k * .78], rp, { son: .8, bas: .9, r: k * 1.3 });
    elUcu(el, b[0], b[1], elA ?? a2, k * .95, rp, R);
  }
  AN.kolCiz = kolCiz;

  // =====================================================================
  //  1) DÖRT AYAKLI — kurt, kedi, at, ayı, kertenkele, fil, kaplumbağa...
  // =====================================================================
  const DORT = {
    // uzunluk, göğüs, kalça/göğüs, bacak, bacak kalınlığı, boyun, boyun açısı, baş/göğüs, burun, bacak stili, kuyruk
    kurt: { L: 16, C: 4.8, H: .8, bl: 7.5, bk: .36, nl: 2.5, na: -.8, hr: .95, sn: .85, stil: 'parmak', kuyruk: 'puf', kAci: .55, kKiv: -.25, kulak: 'sivri', ayak: 'pati' },
    kedi: { L: 15, C: 4.4, H: .85, bl: 7, bk: .34, nl: 1.5, na: -.9, hr: 1.0, sn: .35, stil: 'parmak', kuyruk: 'ince', kAci: -.5, kKiv: -1.4, kulak: 'sivri', ayak: 'pati' },
    tilki: { L: 15, C: 4.2, H: .8, bl: 6, bk: .3, nl: 1.8, na: -.75, hr: .95, sn: 1.0, stil: 'parmak', kuyruk: 'puf', kAci: .1, kKiv: -.9, kulak: 'genis', ayak: 'pati' },
    at: { L: 17, C: 5, H: .9, bl: 12, bk: .3, nl: 6.5, na: -1.1, hr: .82, sn: 1.25, stil: 'toynak', kuyruk: 'puf', kAci: .9, kKiv: .4, kulak: 'sivri', ayak: 'toynak', yele: 'boyun' },
    geyik: { L: 15, C: 4.3, H: .9, bl: 12, bk: .24, nl: 5.5, na: -1.15, hr: .8, sn: .95, stil: 'toynak', kuyruk: 'ince', kAci: -.8, kKiv: .3, kulak: 'yuvarlak', ayak: 'toynak' },
    keci: { L: 14, C: 4.6, H: .9, bl: 8.5, bk: .3, nl: 3.5, na: -1.0, hr: .85, sn: .95, stil: 'toynak', kuyruk: 'ince', kAci: -1.1, kKiv: .3, kulak: 'sarkik', ayak: 'toynak' },
    ayi: { L: 17, C: 6.4, H: .95, bl: 6.5, bk: .52, nl: 1.5, na: -.55, hr: .78, sn: .6, stil: 'taban', kuyruk: 'top', kAci: -.2, kKiv: .2, kulak: 'yuvarlak', ayak: 'pence' },
    fil: { L: 18, C: 7.5, H: .95, bl: 8, bk: .58, nl: .5, na: -.4, hr: .78, sn: .2, stil: 'sutun', kuyruk: 'puskul', kAci: .9, kKiv: .1, kulak: 'genis', ayak: 'toynak', hortum: 1 },
    kertenkele: { L: 16, C: 4, H: .9, bl: 4.5, bk: .34, nl: 1.5, na: -.5, hr: .95, sn: .95, stil: 'yayvan', kuyruk: 'kalin', kAci: .25, kKiv: .4, kulak: 'yok', ayak: 'pence' },
    timsah: { L: 22, C: 4.6, H: .95, bl: 4, bk: .4, nl: .8, na: -.2, hr: .9, sn: 1.7, stil: 'yayvan', kuyruk: 'kalin', kAci: .15, kKiv: .15, kulak: 'yok', ayak: 'pence', agiz: 'dis', burunKal: .55 },
    kabuk: { L: 14, C: 5.8, H: .95, bl: 4, bk: .5, nl: 3, na: -.45, hr: .7, sn: .5, stil: 'yayvan', kuyruk: 'kalin', kAci: .6, kKiv: .1, kulak: 'yok', ayak: 'pati' },
    kostebek: { L: 14, C: 5.4, H: 1, bl: 3.5, bk: .5, nl: .2, na: -.3, hr: .9, sn: 1.1, stil: 'taban', kuyruk: 'ince', kAci: .2, kKiv: -.3, kulak: 'yok', ayak: 'pence', burunKal: .45, burunRenk: '#ff8aa8' },
    tavsan: { L: 13, C: 4.6, H: 1.1, bl: 5, bk: .36, nl: .8, na: -.9, hr: 1.05, sn: .3, stil: 'parmak', kuyruk: 'puf', kAci: -.7, kKiv: .3, kulak: 'uzun', ayak: 'pati', kUz: .3 },
    kirpi: { L: 13, C: 5, H: 1, bl: 3.5, bk: .38, nl: .4, na: -.4, hr: .85, sn: .8, stil: 'taban', kuyruk: 'yok', kulak: 'yuvarlak', ayak: 'pati', sirt: 'kirpi', burunKal: .5 },
    koyun: { L: 15, C: 5.6, H: .95, bl: 7, bk: .3, nl: 2, na: -.7, hr: .8, sn: .75, stil: 'toynak', kuyruk: 'top', kAci: -.4, kKiv: .3, kulak: 'sarkik', ayak: 'toynak', yun: 1 },
    deve: { L: 18, C: 5, H: .9, bl: 12, bk: .28, nl: 7, na: -1.2, hr: .7, sn: 1.0, stil: 'parmak', kuyruk: 'puskul', kAci: .9, kKiv: .1, kulak: 'yuvarlak', ayak: 'pati', horguc: 1 },
    zurafa: { L: 15, C: 4.6, H: .85, bl: 13, bk: .24, nl: 13, na: -1.3, hr: .7, sn: 1.0, stil: 'toynak', kuyruk: 'puskul', kAci: 1.1, kKiv: .1, kulak: 'yuvarlak', ayak: 'toynak' },
    boga: { L: 18, C: 6.6, H: .8, bl: 8.5, bk: .42, nl: 1.2, na: -.3, hr: .8, sn: .75, stil: 'toynak', kuyruk: 'puskul', kAci: .9, kKiv: .2, kulak: 'sivri', ayak: 'toynak', horguc: .6 },
    rakun: { L: 14, C: 4.8, H: 1, bl: 5, bk: .36, nl: 1, na: -.6, hr: 1.0, sn: .75, stil: 'taban', kuyruk: 'puf', kAci: .2, kKiv: -.5, kulak: 'yuvarlak', ayak: 'pati' },
    kunduz: { L: 15, C: 5.6, H: 1.05, bl: 4, bk: .44, nl: .5, na: -.4, hr: .85, sn: .65, stil: 'taban', kuyruk: 'kurek', kAci: .35, kKiv: .1, kulak: 'yuvarlak', ayak: 'perde' },
    tapir: { L: 17, C: 6, H: 1, bl: 6.5, bk: .42, nl: 1, na: -.4, hr: .8, sn: .7, stil: 'taban', kuyruk: 'top', kAci: .3, kKiv: 0, kulak: 'yuvarlak', ayak: 'toynak', hortum: .45 },
    iskelet: { L: 15, C: 4.3, H: .8, bl: 7, bk: .22, nl: 2.5, na: -.8, hr: .9, sn: .9, stil: 'parmak', kuyruk: 'zincir', kAci: .3, kKiv: -.3, kulak: 'yok', ayak: 'pence' }
  };
  PL.dort = (P, R) => {
    const D = Object.assign({}, DORT[P.tip] || DORT.kurt), s = P.asama, k = P.boy || 1, bebek = s === 1;
    const L = (P.uzunluk ?? D.L * ara(.9, 1.1) * (bebek ? .8 : 1 + (s - 2) * .08)) * k;
    const C = (P.gogus ?? D.C * ara(.92, 1.08) * (bebek ? .95 : 1 + (s - 2) * .1)) * k;
    const H = C * (P.kalcaOran ?? D.H * ara(.92, 1.06));
    const bl = (P.bacak ?? D.bl * ara(.88, 1.12) * (bebek ? .55 : 1 + (s - 2) * .06)) * k;
    const bt = C * (P.bacakKal ?? D.bk * ara(.9, 1.1)) * (bebek ? 1.1 : 1);
    const stil = P.bacakStil || D.stil, yayvan = stil === 'yayvan';
    const by = -(bl * (yayvan ? .55 : 1) + C * .72), sx = -L / 2, kx = L / 2;
    const hr = C * (P.basOran ?? D.hr * ara(.92, 1.08) * (bebek ? 1.35 : 1));
    const nl = (P.boyun ?? D.nl * (bebek ? .35 : 1 + (s - 2) * .12)) * k, na = P.boyunAci ?? D.na;
    const rp = R.ana, ru = R.uzak;
    const hump = (P.horguc ?? D.horguc ?? 0) * C;
    // --- omurga ve gövde
    const gsp = [[sx - C * .55, by - C * .12], [sx + C * .25, by], [0, by + C * (P.bel ?? .08) - hump * .2], [kx - H * .25, by - H * .05], [kx + H * .5, by + H * .05]];
    const grr = [[C * .6, C * .5], [C, C * .95], [C * .78 + hump, C * .72], [H, H * .95], [H * .45, H * .45]];
    const ust = t => { const i = Math.min(3, Math.floor(t * 4)), f = t * 4 - i, a = gsp[i], b = gsp[i + 1], ra = (Array.isArray(grr[i]) ? grr[i][0] : grr[i]), rb = (Array.isArray(grr[i + 1]) ? grr[i + 1][0] : grr[i + 1]); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f - (ra + (rb - ra) * f) * .92, -PI / 2 + .25]; };
    // --- bacaklar
    const ayak = P.ayak || D.ayak;
    function bacak(x, on, yakin) {
      const rpp = yakin ? rp : ru, adim = (yakin ? -1 : 1) * (on ? 1.1 : -.9) * (P.adim ?? 1) * bl * .12;
      const ty = by + (on ? C : H) * .25, ust_r = (on ? C * .55 : H * .68), f = x + adim;
      let sp;
      if (yayvan) sp = [[x, ty], [x + (on ? -1 : 1) * bl * .45, by + bl * .15], [f + (on ? -1 : 1) * bl * .5, -bt * .6]];
      else if (stil === 'sutun' || stil === 'taban') sp = [[x, ty], [f * .5 + x * .5 + bt * .1, ty * .45], [f, -bt * .7]];
      else if (on) sp = [[x, ty], [x + bl * .1, ty * .5], [f - bl * .03, ty * .16], [f - bt * .2, -bt * .6]];
      else sp = [[x, ty], [x - bl * .16, ty * .55], [f + bl * .15, ty * .22], [f + bl * .04, -bt * .6]];
      const rr = sp.map((_, i) => i === 0 ? ust_r : bt * (stil === 'sutun' ? 1.05 : 1 - i * .08));
      uzuv(sp, rr, rpp, { son: .8, r: bt * 1.2 });
      const e = sp[sp.length - 1];
      ayakUcu(ayak, e[0], 0, bt * (stil === 'sutun' ? 1.05 : .95), rpp, R, -1);
    }
    const ox = sx + C * .35, akx = kx - H * .25;
    bacak(ox + 1, true, false); bacak(akx - 1, false, false);
    // --- kuyruk
    const kt = P.kuyruk || D.kuyruk;
    if (kt && kt !== 'yok') {
      const kq = { tip: kt === 'kurek' ? 'kalin' : kt, uz: (P.kuyrukUz ?? (D.kUz || 1) * ara(.85, 1.15)) * L * (kt === 'kalin' ? .85 : kt === 'alevpuf' ? .8 : kt === 'puf' ? .55 : .6) * (bebek ? .8 : 1), gen: (kt === 'kalin' ? H * .55 : kt === 'alevpuf' ? H * .55 : kt === 'puf' ? H * .35 : H * .22), aci: P.kuyrukAci ?? D.kAci, kiv: P.kuyrukKiv ?? D.kKiv, uc: P.kuyrukUc, rp2: R.yele, halka: P.kuyrukHalka ? R.desen[1] : null };
      if (P.kuyrukSayi > 1) for (let i = P.kuyrukSayi - 1; i >= 1; i--) kuyruk(kx + H * .3, by - H * .3, Object.assign({}, kq, { aci: kq.aci - i * .32, kiv: kq.kiv - i * .1 }), i % 2 ? R2(rp) : rp, R);
      if (kt === 'kurek') { const sp = kivrim(kx + H * .3, by + H * .1, .35, L * .55, .1, 3); uzuv(sp, [H * .3, H * .55, H * .6, H * .4], R.aksan, { son: 1, desen: () => desenCiz('pul', [sp[0][0], sp[0][1] - H, sp[3][0], sp[3][1] + H], R) }); }
      else kuyruk(kx + H * .3, by - H * .3, kq, rp, R);
    }
    // --- kanat (uzak)
    if (P.kanat) kanat(sx + C * .5, by - C * .8, { tip: P.kanat, boy: (P.kanatBoy || 1) * L * 1.05, aci: -1.35 }, R, true);
    // --- yün / kabuk altı
    const govde = deri(gsp, grr, { son: .9, bas: .8, puf: (P.yun ?? D.yun) ? [C * .22, 1.25, 'iki'] : P.tuylu ? [C * .1, 1.6, 'A'] : null, kose: P.kose });
    parca(govde, (P.yun ?? D.yun) ? R.yele : rp, C, { parla: [sx + C * .2, by - C * .6, C * .16], desen: () => { if (P.karin !== false) karin(gsp, grr, R, .5); desenCiz(P.desen, [sx - C * .5, by - C, kx + H * .5, by + C], R); } });
    if (P.kabuk && P.kabuk !== 'yok') kabukCiz(P.kabuk === 1 ? 'kubbe' : P.kabuk, gsp, C, H, L, by, R);
    if (P.zirh) for (let i = 0; i < 4; i++) { const t = .15 + i * .22, [x, y] = ust(t); parca(deri([[x - L * .09, y + C * .1], [x, y - C * .1], [x + L * .09, y + C * .1]], [[C * .2, .1], [C * .3, .1], [C * .2, .1]], { bas: .5, son: .5 }), R.aksan, C * .3, { gs: .35 }); }
    sirtSus(P.sirt || D.sirt, ust, R, C * (P.sirtOlcu || .55), P.sirtSayi || 6);
    if (P.kemik) for (let i = 0; i < 4; i++) { const x = sx + C * .3 + i * L * .2; cizgi(yay(x, by - C * .6, x + C * .15, by + C * .55, -C * .3), KONTUR, .9); }
    // --- yakın bacaklar
    bacak(ox, true, true); bacak(akx, false, true);
    // --- boyun + baş
    const nx = sx - C * .1 + Math.cos(na) * nl, ny = by - C * .45 + Math.sin(na) * nl;
    const hx = nx - hr * .15, hy = ny - hr * .35;
    const yeleTip = P.yele ?? D.yele;
    if (nl > 1.2) {
      const nsp = [[sx + C * .35, by - C * .2], [sx - C * .05 + Math.cos(na) * nl * .5, by - C * .5 + Math.sin(na) * nl * .5], [hx + hr * .25, hy + hr * .25]];
      if (yeleTip === 'boyun' || yeleTip === 'yele') uzuv(nsp.map(p => [p[0] + C * .25, p[1] - C * .15]), [C * .6, C * .55, hr * .6], R.yele, { puf: [C * .3, 1.3, 'A'], son: .7 });
      uzuv(nsp, [C * .78, C * .62 * (P.boyunKal || 1), hr * .58], rp, { son: .7, desen: () => { if (P.desen === 'benek' || P.desen === 'kaplan') desenCiz(P.desen, [nsp[2][0] - C, nsp[2][1], nsp[0][0] + C, nsp[0][1]], R); } });
    }
    if (P.kanat) kanat(sx + C * .2, by - C * .85, { tip: P.kanat, boy: (P.kanatBoy || 1) * L * 1.1, aci: -1.1 }, R, false);
    const Q = basQ(P, R, hr, { burun: P.burun ?? D.sn * (bebek ? .55 : 1) * ara(.9, 1.1), burunKal: P.burunKal ?? D.burunKal, hortum: P.hortum ?? D.hortum, agiz: P.agiz || D.agiz, burunRenk: D.burunRenk });
    if (!P.kulak) Q.kulak = D.kulak === 'yok' ? null : basQ(Object.assign({}, P, { kulak: D.kulak }), R, hr).kulak;
    if (P.basSayi > 1) for (let i = P.basSayi - 1; i >= 1; i--) { // çok başlı: ek boyunlar arkada
      const a = na - .35 * i * (i % 2 ? 1 : -1) - .1 * i, l = nl * (1 + i * .08), ex = sx + C * .2 + Math.cos(a) * l, ey = by - C * .4 + Math.sin(a) * l;
      uzuv([[sx + C * .5, by - C * .2], [sx + Math.cos(a) * l * .5, by - C * .5 + Math.sin(a) * l * .5], [ex, ey]], [C * .6, C * .45, hr * .45], R2(rp), { son: .7 });
      basCiz(ex - hr * .1, ey - hr * .3, Object.assign({}, Q, { r: hr * .85, rp: R2(rp), yanak: false }), R);
    }
    basCiz(hx, hy, Q, R);
  };
  function kabukCiz(tip, gsp, C, H, L, by, R) {
    const sx = -L / 2, kx = L / 2, h = C * (tip === 'ada' ? 1.9 : 1.45);
    const sp = [[sx - C * .1, by + C * .1], [sx + L * .2, by - h * .55], [kx - L * .2, by - h * .6], [kx + H * .3, by + H * .15]];
    const p = deri(sp, [[C * .3, .1], [h * .5, .1], [h * .45, .1], [H * .3, .1]], { bas: .6, son: .6, kose: tip === 'diken' });
    parca(p, R.aksan, h, { parla: [sx + L * .2, by - h * .9, C * .2], desen: () => {
      if (arka()) return;
      for (let i = 0; i < 3; i++) { const cx = sx + L * (.18 + i * .3), cy = by - h * (.45 + (i === 1 ? .15 : 0)); cizgi(cokgen([cx - C * .45, cy, cx - C * .22, cy - C * .4, cx + C * .22, cy - C * .4, cx + C * .45, cy, cx + C * .22, cy + C * .4, cx - C * .22, cy + C * .4]), R.aksan[0], .7); }
      cizgi(yay(sx - C * .1, by + C * .1, kx + H * .3, by + H * .15, C * .1), R.aksan[0], .9);
    } });
    if (tip === 'diken') for (let i = 0; i < 4; i++) { const x = sx + L * (.12 + i * .25), y = by - h * (.85 + Math.sin(i / 3 * PI) * .2); dolu(sivri(x, y + C * .3, -PI / 2 + .3, C * .9, C * .25), R.aksan[3]); }
    if (tip === 'ada') { for (let i = 0; i < 3; i++) SUS.yaprak(sx + L * (.3 + i * .2), by - h * .95, C * .6, -PI / 2 + (i - 1) * .7, i % 2 ? R.bitki2 : R.bitki); uzuv([[sx + L * .45, by - h * .9], [sx + L * .48, by - h * 1.5]], [C * .15, C * .12], rampa('#8a5a3a')); }
    if (tip === 'kale') { for (let i = 0; i < 2; i++) { const x = sx + L * (.3 + i * .35), y = by - h * .95; parca(cokgen([x - C * .35, y + C * .3, x - C * .35, y - C * .6, x - C * .2, y - C * .6, x - C * .2, y - C * .45, x, y - C * .45, x, y - C * .6, x + C * .15, y - C * .6, x + C * .15, y + C * .3]), rampa('#b8a890'), C * .3, { gs: .3 }); } }
  }

  // =====================================================================
  //  2) KUŞ — serçe, kartal, baykuş, penguen, tavus, yarasa
  // =====================================================================
  const KUS = {
    serce: { B: 5.5, egim: .35, nl: 1.5, hr: .78, gaga: 'konik', bl: 4.5, kanatAcik: 0, kuyruk: 'catal', kUz: .9 },
    kartal: { B: 6.5, egim: .5, nl: 2.2, hr: .7, gaga: 'kanca', bl: 5.5, kanatAcik: 1, kuyruk: 'yelpaze', kUz: .85 },
    baykus: { B: 7, egim: 1.35, nl: 0, hr: .95, gaga: 'kanca', bl: 2.5, kanatAcik: 0, kuyruk: 'yelpaze', kUz: .45, kulak: 'tuy' },
    penguen: { B: 6.5, egim: 1.45, nl: 0, hr: .7, gaga: 'konik', bl: 1.8, kanatAcik: 0, kuyruk: 'yok', yuzgec: 1 },
    tavus: { B: 5.5, egim: .6, nl: 4.5, hr: .6, gaga: 'konik', bl: 6, kanatAcik: 0, kuyruk: 'tavus', tac: 'tuy' },
    balikcil: { B: 5, egim: .35, nl: 7, hr: .55, gaga: 'uzun', bl: 10, kanatAcik: 0, kuyruk: 'catal', kUz: .6 },
    yarasa: { B: 5.5, egim: 1.4, nl: 0, hr: 1.05, gaga: null, bl: 0, kanatAcik: 1, kanat: 'zar', kuyruk: 'yok', kulak: 'sivri', ucar: 1 }
  };
  PL.kus = (P, R) => {
    const D = Object.assign({}, KUS[P.tip] || KUS.serce), s = P.asama, k = P.boy || 1, bebek = s === 1;
    const B = (P.govdeR ?? D.B * ara(.9, 1.1) * (bebek ? .85 : 1 + (s - 2) * .12)) * k;
    const ucar = P.ucar ?? D.ucar, bl = ucar ? 0 : (P.bacak ?? D.bl * ara(.85, 1.15) * (bebek ? .6 : 1)) * k;
    const eg = P.egim ?? D.egim, by = -(bl + B * (eg > 1 ? 1.15 : .85));
    const ca = Math.cos(eg), sa = Math.sin(eg);
    // gövde: göğüs (sol üst) -> kuyruk kökü
    const gsp = [[-ca * B * .95, by - sa * B * .95], [-ca * B * .1, by - sa * B * .1], [ca * B * .8, by + sa * B * .8], [ca * B * 1.45, by + sa * B * 1.45]];
    const grr = [[B * .72, B * .78], [B * 1.02, B * 1.0], [B * .82, B * .75], [B * .3, B * .25]];
    const hr = B * (P.basOran ?? D.hr * (bebek ? 1.25 : 1) * ara(.92, 1.08));
    const nl = (P.boyun ?? D.nl * (bebek ? .4 : 1)) * k;
    const kanatTip = P.kanat || D.kanat || 'tuy', acik = P.kanatAcik ?? D.kanatAcik;
    // bacaklar
    if (bl > 0) for (const [dx, yk] of [[1.2, false], [-.6, true]]) {
      const x = ca * B * .2 + dx, rpp = yk ? R.gaga : R2(R.gaga), kal = B * .14;
      uzuv([[x, by + B * .5], [x + bl * .15, -bl * .5], [x - bl * .05, -kal]], [B * .3, kal, kal * .85], rpp, { r: kal * 2 });
      ayakUcu('tirnak', x - bl * .05, 0, kal * 1.3, rpp, R);
    }
    // kuyruk
    const kt = P.kuyruk || D.kuyruk, kx = ca * B * 1.3, ky = by + sa * B * 1.3;
    if (kt === 'tavus') { // açık yelpaze kuyruk, göz desenli
      for (let i = 0; i < 9; i++) { const a = -PI * .95 + i * PI * .12, L = B * 3.2, ex = kx + Math.cos(a) * L, ey = ky + Math.sin(a) * L; uzuv([[kx, ky], [ex, ey]], [B * .2, B * .7], i % 2 ? R.yele : R.ana, { son: 1, r: B * .5 }); if (!arka()) { dolu(elips(ex, ey, B * .4, B * .32, a), R.aksan[2]); dolu(elips(ex, ey, B * .2, B * .17, a), R.desen[1]); dolu(elips(ex, ey, B * .08, B * .08, a), KONTUR); } }
    } else if (kt && kt !== 'yok') kuyruk(kx, ky, { tip: kt, uz: B * (P.kuyrukUz ?? D.kUz ?? .8) * 1.6, gen: B * .35, aci: eg * .55 + .1, kiv: -.2, rp2: R.yele }, R.ana, R);
    // uzak kanat
    if (acik) kanat(-B * .2, by - B * .55, { tip: kanatTip, boy: B * 2.9 * (P.kanatBoy || 1), aci: -1.45 }, R, true);
    // gövde
    const govde = deri(gsp, grr, { son: .5, bas: .9, puf: P.tuylu ? [B * .1, 1.5, 'A'] : null });
    parca(govde, R.ana, B, { parla: [-B * .6, by - B * .75, B * .14], desen: () => { if (P.karin !== false) dolu(deri([[gsp[0][0] - B * .15, gsp[0][1] + B * .2], [gsp[1][0] - B * .25, gsp[1][1] + B * .5], [gsp[2][0], gsp[2][1] + B * .45]], [[B * .5, B * .3], [B * .6, B * .45], [B * .3, B * .2]]), R.karin[2]); desenCiz(P.desen, [-B, by - B, B * 1.2, by + B], R); } });
    // yakın kanat
    if (D.yuzgec) uzuv(kivrim(-B * .1, by - B * .3, 1.2, B * 1.5, .25, 3), [B * .3, B * .34, B * .25, .1], R.ana, { son: .4 });
    else if (acik) kanat(B * .1, by - B * .5, { tip: kanatTip, boy: B * 3.1 * (P.kanatBoy || 1), aci: -1.15 }, R, false);
    else if (kanatTip === 'tuy' || kanatTip === 'alev' || kanatTip === 'kristal') { // katlı kanat: gövde yanında
      const sp = [[-B * .55, by - B * .45], [B * .3, by - B * .25], [B * 1.1 + B * .3 * (P.kanatBoy || 1), by + B * .35]];
      uzuv(sp, [[B * .55, B * .5], [B * .62, B * .55], [B * .15, .1]], R2(R.ana, -6), { son: .3, bas: .7, desen: () => { if (!arka()) for (let i = 0; i < 4; i++) cizgi(yay(-B * .1 + i * B * .35, by - B * .05 + i * B * .12, B * .5 + i * B * .3, by + B * .3 + i * B * .1, B * .1), R.ana[0], .5); } });
      if (kanatTip !== 'tuy') kanat(B * .2, by - B * .3, { tip: kanatTip, boy: B * 1.5, aci: -.6 }, R, false);
    }
    // boyun + baş
    const hx = gsp[0][0] - nl * .5 - hr * .2, hy = gsp[0][1] - nl - hr * .55;
    if (nl > .8) uzuv([[gsp[0][0] + B * .2, gsp[0][1] + B * .1], [hx + hr * .25, (hy + gsp[0][1]) / 2], [hx + hr * .3, hy + hr * .3]], [B * .55, hr * .5, hr * .55], R.ana, { son: .6 });
    const Q = basQ(P, R, hr, { burun: 0, gaga: P.gaga ?? D.gaga, alin: 1.02, cene: .92 });
    if (!P.kulak && D.kulak) Q.kulak = basQ(Object.assign({}, P, { kulak: D.kulak }), R, hr).kulak;
    if (!P.tac && D.tac) Q.tepe = (x, y, rr) => tacCiz(D.tac, x, y, rr, R);
    if (P.tip === 'baykus') { Q.gozK = .4; Q.gagaK = .5; } if (P.tip === 'penguen') Q.gagaK = .7;
    basCiz(hx, hy, Q, R);
  };

  // =====================================================================
  //  3) DİK DURAN — golem, şövalye, ayı-ayakta, kukla, ağaç bekçisi
  // =====================================================================
  const GOVDE = { V: [.8, 1.2, .85, .62, .55], fici: [.75, 1.0, 1.15, 1.0, .7], armut: [.6, .75, .95, 1.15, .85], kum: [.75, 1.1, .7, 1.0, .75], ince: [.55, .75, .6, .62, .5], kare: [.95, 1.1, 1.05, 1.0, .95] };
  PL.dik = (P, R) => {
    const s = P.asama, k = P.boy || 1, bebek = s === 1;
    const W = (P.en ?? ara(5, 6.2) * (bebek ? .9 : 1 + (s - 2) * .15)) * k, Hh = (P.govdeBoy ?? ara(10, 13) * (bebek ? .75 : 1 + (s - 2) * .12)) * k;
    const prof = GOVDE[P.govde] || GOVDE[sec(['V', 'fici', 'armut', 'kum'])];
    const ucar = P.ucar, bl = ucar ? 0 : (P.bacak ?? ara(5, 7.5) * (bebek ? .6 : 1 + (s - 2) * .12)) * k;
    const kal = W * (P.bacakKal ?? ara(.32, .42)), egim = P.egim ?? ara(.05, .18);
    const y0 = -(bl + kal * .4), top = y0 - Hh, rp = R.ana;
    const ax = i => -Math.sin(egim) * Hh * (i / 4) * 1.0; // gövde hafif öne eğik
    const gsp = [0, 1, 2, 3, 4].map(i => [ax(4 - i) + W * .05, top + Hh * i / 4]);
    const grr = prof.map((m, i) => [W * m * .9, W * m * 1.08]); // A=sağ (sırt), B=sol (göğüs)
    const kose = P.kose;
    // bacaklar
    const ayak = P.ayak || 'pati';
    const bacak = (dx, yk) => {
      if (ucar) return;
      const rpp = yk ? rp : R.uzak, hx = dx * W * .45, f = hx + (yk ? -1 : 1) * bl * .18;
      const sp = [[hx, y0 - kal], [hx + (yk ? -1 : .4) * bl * .12, y0 + bl * .5], [f, -kal * .6]];
      uzuv(sp, [kal * 1.3, kal, kal * .85], rpp, { son: .8, kose });
      ayakUcu(ayak, f, 0, kal * .95, rpp, R, -1);
    };
    // kol pozu
    const poz = P.poz || sec(['yan', 'on', 'acik', 'savas']);
    const kL = (P.kolUz ?? ara(10, 13) * (bebek ? .7 : 1 + (s - 2) * .1)) * k, kk = W * (P.kolKal ?? ara(.3, .4)), el = P.el || 'pence';
    const omuz = [gsp[1][0] - W * .1, gsp[1][1] - W * .15];
    const pozlar = { yan: [[1.75, 1.55], [1.4, 1.65]], on: [[1.9, 3.3], [1.2, 2.2]], acik: [[-2.5, -1.9], [-.7, -1.3]], savas: [[2.2, 3.6], [.2, -.9]] }[poz];
    // arka: kanat, kuyruk, uzak bacak, uzak kol
    if (P.kanat) kanat(omuz[0] + W * .6, omuz[1] - W * .1, { tip: P.kanat, boy: Hh * 1.4 * (P.kanatBoy || 1), aci: -1.25 }, R, true);
    if (P.kuyruk) kuyruk(W * .6, y0 - Hh * .15, { tip: P.kuyruk, uz: Hh * (P.kuyrukUz || .9), gen: W * .32, aci: .3, kiv: -.6, rp2: R.yele }, rp, R);
    if (P.pelerin) uzuv([[omuz[0] + W * .7, omuz[1]], [W * 1.3, y0 - Hh * .2], [W * 1.5, -1]], [W * .5, W * .9, W * 1.1], R.aksan, { son: .2, dalga: [W * .12, 1.3] });
    bacak(1, false);
    kolCiz(omuz[0] + W * .7, omuz[1] + W * .05, pozlar[1][0], pozlar[1][1], kL, kk, el, R.uzak, R);
    // gövde
    const govde = deri(gsp, grr, { son: ucar ? .2 : .8, bas: .7, kose, puf: P.tuylu ? [W * .2, 1.4, 'iki'] : null, dalga: ucar ? [W * .1, 1.1] : null });
    parca(govde, rp, W * 1.2, { parla: [gsp[0][0] - W * .4, top + W * .4, W * .18], desen: () => {
      if (P.karin !== false && !arka()) dolu(deri(gsp.slice(1, 4).map(p => [p[0] - W * .35, p[1]]), [W * .55, W * .62, W * .5]), R.karin[2]);
      desenCiz(P.desen, [-W * 1.2, top, W * 1.2, y0], R);
      if (P.tas && !arka()) for (let i = 0; i < 3; i++) cizgi(egri([-W * .5 + i * W * .4, top + Hh * (.2 + i * .25), -W * .3 + i * W * .4, top + Hh * (.3 + i * .25), -W * .45 + i * W * .4, top + Hh * (.45 + i * .25)], false), R.ana[0], .6);
      if (P.metal && !arka()) { for (const [x, y] of [[-W * .6, top + W * .4], [W * .5, top + W * .4], [-W * .6, y0 - W * .4], [W * .5, y0 - W * .4]]) dolu(elips(x, y, W * .08, W * .08), R.ana[3]); cizgi(yay(-W * .9, top + Hh * .5, W * .9, top + Hh * .5, 0), R.ana[0], .7); }
      if (P.sargi && !arka()) for (let i = 0; i < 6; i++) cizgi(yay(-W * 1.2, top + Hh * (.1 + i * .16), W * 1.2, top + Hh * (.18 + i * .16), W * .1), R.ana[0], .55);
    } });
    if (P.cekirdek) { const cy = top + Hh * .42; parca(elips(-W * .35, cy, W * .35, W * .38), R.aksan, W * .3, { parla: [-W * .45, cy - W * .12, W * .08] }); }
    if (P.zirh) for (let i = 0; i < 2; i++) parca(deri([[omuz[0] - W * .2 + i * W * .9, omuz[1] - W * .1], [omuz[0] + i * W * .9, omuz[1] + W * .5]], [[W * .55, W * .45], [W * .35, W * .3]], { bas: .9, son: .6 }), i ? R2(R.aksan) : R.aksan, W * .4);
    sirtSus(P.sirt, t => { const p = gsp[Math.min(4, Math.round(t * 3) + 0)]; return [p[0] + W * .8, p[1], -.1]; }, R, W * .55, 4);
    bacak(-1, true);
    // baş
    const hr = W * (P.basOran ?? ara(.85, 1.02) * (bebek ? 1.35 : 1));
    const hx = gsp[0][0] - W * .2, hy = top - hr * (P.boyunSiz ? .45 : .85);
    if (P.yele) uzuv([[hx + hr * .3, hy - hr * .9], [hx + hr * 1.3, hy], [hx + hr * .8, hy + hr * 1.4]], [hr * .7, hr * 1.1, hr * .8], R.yele, { puf: [hr * .35, 1.2, 'A'], son: .8 });
    const Q = basQ(P, R, hr, { burun: P.burun ?? ara(.2, .7), yele: null });
    basCiz(hx, hy, Q, R);
    // yakın kol
    kolCiz(omuz[0] - W * .15, omuz[1] + W * .1, pozlar[0][0], pozlar[0][1], kL, kk, el, rp, R);
    if (P.tasidigi) P.tasidigi(omuz, kL, R);
  };

  AN.PLAN_YARDIM = { basQ, kolCiz, kanat, sirtSus, tacCiz, kabukCiz };
})();
