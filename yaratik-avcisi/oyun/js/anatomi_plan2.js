"use strict";
// =====================================================================
//  v19 — İSKELET PLANLARI (2): iki ayak, ruh, bitki, böcek, kurbağa,
//  nesne ruhu, balık, yılan, salyangoz, balçık, ahtapot
// =====================================================================
(function () {
  if (typeof AN === 'undefined' || !AN.PLAN) return;
  const C_ = AN.cek, { rnd, ara, sec, deri, torna, kivrim, uzuv, ayakUcu, elUcu, kulak, boynuz, kuyruk, basCiz, gagaCiz, desenCiz, karin, R2, dolu, cizgi, yay, arka, G } = C_;
  const { basQ, kolCiz, kanat, sirtSus, tacCiz } = AN.PLAN_YARDIM;
  const { elips, egri, cokgen, sivri } = TS.yol, parca = TS.parca, goz = TS.goz, rampa = TS.rampa, ton = TS.ton, karis = TS.karis, SUS = TS.sus, PI = Math.PI;
  const KONTUR = '#1c1428', BEYAZ = '#fbf8ff', PL = AN.PLAN;

  // önden yüz (nesne, balçık, ruh gövdesi): iki göz + ağız
  function yuzOn(x, y, s, P, R, o = {}) {
    if (arka()) return;
    const st = P.goz || 'iri', ara_ = s * (o.ara || .5);
    if (P.gozSayi === 1) goz(x, y, s * .55, st, R.iris, false, P.kizgin || 0);
    else { goz(x - ara_, y, s * .4, st, R.iris, false, P.kizgin || 0); goz(x + ara_ * .9, y, s * .37, st, R.iris, true, P.kizgin || 0); if (P.gozSayi >= 3) goz(x, y - s * .55, s * .3, st, R.iris, false, 0); }
    if (P.asama === 1 && P.yanak !== 0) for (const d of [-1, 1]) dolu(elips(x + d * ara_ * 1.45, y + s * .4, s * .17, s * .09), karis(R.ana[2], '#ff6a8a', .45));
    const ag = P.agiz || 'gulum', ay = y + s * .55;
    if (ag === 'genis' || ag === 'acik') { const p = egri([x - s * .4, ay - s * .05, x + s * .35, ay - s * .05, x + s * .2, ay + s * .35, x - s * .25, ay + s * .35]); dolu(p, '#5a1a2a'); dolu(elips(x, ay + s * .22, s * .18, s * .08), '#e86a7a'); }
    else if (ag === 'dis') { cizgi(yay(x - s * .4, ay, x + s * .4, ay, s * .1), KONTUR, .8); for (const d of [-.2, .15]) dolu(sivri(x + d * s, ay + s * .03, PI / 2, s * .3, s * .08), BEYAZ); }
    else if (ag !== 'yok') cizgi(yay(x - s * .28, ay, x + s * .26, ay, ag === 'ciddi' ? -s * .04 : s * .18), KONTUR, .75);
  }
  AN.yuzOn = yuzOn;

  // =====================================================================
  //  4) İKİ AYAK (öne eğik) — dinozor, kanguru-tavşan, kurt adam
  // =====================================================================
  PL.iki = (P, R) => {
    const s = P.asama, k = P.boy || 1, bebek = s === 1, tip = P.tip || 'dino';
    const T = (P.govdeR ?? ara(4.6, 5.6) * (bebek ? .9 : 1 + (s - 2) * .12)) * k;
    const bl = (P.bacak ?? ara(8, 10.5) * (bebek ? .6 : 1 + (s - 2) * .08)) * k;
    const eg = P.egim ?? (tip === 'tavsan' ? .35 : tip === 'kurt' ? .25 : ara(.55, .8));
    const hipX = T * .4, hipY = -(bl * .82 + T * .2);
    const ch = [hipX - Math.sin(eg) * T * 2.4, hipY - Math.cos(eg) * T * 2.4];
    const gsp = [[ch[0] - T * .2, ch[1] - T * .3], ch, [(ch[0] + hipX) / 2, (ch[1] + hipY) / 2], [hipX, hipY], [hipX + T * .9, hipY + T * .15]];
    const grr = [[T * .55, T * .6], [T * .85, T * .95], [T * .9, T * 1.0], [T * 1.0, T * .9], [T * .5, T * .45]];
    const rp = R.ana;
    const bacak = (dx, yk) => {
      const rpp = yk ? rp : R.uzak, x = hipX + dx, kal = T * (P.bacakKal ?? .42);
      const sp = [[x, hipY], [x - bl * .32, hipY + bl * .45], [x + bl * .12, -bl * .22], [x - bl * .02, -kal * .6]];
      uzuv(sp, [T * .85, kal * 1.1, kal * .8, kal * .7], rpp, { son: .8, r: T });
      if (tip === 'tavsan') uzuv([[x - bl * .05, -kal * .6], [x - bl * .5, -kal * .55]], [kal * .75, kal * .6], rpp, { son: 1 });
      else ayakUcu(P.ayak || 'pence', x - bl * .02, 0, kal * .95, rpp, R);
    };
    if (P.kuyruk !== 'yok') kuyruk(hipX + T * .7, hipY - T * .1, { tip: P.kuyruk || 'kalin', uz: T * (P.kuyrukUz ?? (tip === 'tavsan' ? .7 : 3.0)), gen: T * (tip === 'tavsan' ? .55 : .6), aci: tip === 'tavsan' ? -.4 : .25, kiv: tip === 'tavsan' ? .3 : .45, rp2: R.yele }, rp, R);
    if (P.kanat) kanat(ch[0] + T * .5, ch[1] - T * .5, { tip: P.kanat, boy: T * 4.2 * (P.kanatBoy || 1), aci: -1.3 }, R, true);
    bacak(1.4, false);
    const kL = T * (P.kolUz ?? (tip === 'kurt' ? 2.6 : 1.6)), kk = T * (tip === 'kurt' ? .34 : .24);
    kolCiz(ch[0] + T * .4, ch[1] + T * .1, 1.9, 2.9, kL, kk, P.el || 'pence', R.uzak, R);
    const govde = deri(gsp, grr, { son: .8, bas: .7, puf: P.tuylu ? [T * .18, 1.5, 'A'] : null });
    parca(govde, rp, T * 1.2, { parla: [ch[0] - T * .2, ch[1] - T * .6, T * .15], desen: () => { if (P.karin !== false && !arka()) dolu(deri(gsp.slice(1, 4).map(p => [p[0] - T * .45, p[1] + T * .1]), [T * .55, T * .65, T * .5]), R.karin[2]); desenCiz(P.desen, [ch[0] - T, ch[1] - T, hipX + T, hipY + T], R); } });
    sirtSus(P.sirt, t => { const i = Math.min(3, Math.floor(t * 3)), f = t * 3 - i, a = gsp[i], b = gsp[i + 1]; return [a[0] + (b[0] - a[0]) * f + T * .5, a[1] + (b[1] - a[1]) * f - T * .75, -PI / 2 + eg + .2]; }, R, T * .62, 6);
    bacak(0, true);
    const hr = T * (P.basOran ?? ara(.8, .95) * (bebek ? 1.35 : 1)), nl = T * (P.boyun ?? (tip === 'dino' ? .9 : .4));
    const hx = ch[0] - nl * .6 - hr * .3, hy = ch[1] - nl - hr * .6;
    if (nl > T * .5) uzuv([[ch[0] + T * .1, ch[1]], [hx + hr * .4, hy + hr * .5]], [T * .7, hr * .55], rp, { son: .7 });
    if (P.kanat) kanat(ch[0] + T * .3, ch[1] - T * .5, { tip: P.kanat, boy: T * 4.4 * (P.kanatBoy || 1), aci: -1.1 }, R, false);
    const D = { dino: { burun: .9, kulak: null }, tavsan: { burun: .35, kulak: 'uzun' }, kurt: { burun: .9, kulak: 'sivri' }, ayi: { burun: .55, kulak: 'yuvarlak' } }[tip] || { burun: .7 };
    const Q = basQ(Object.assign({ kulak: D.kulak }, P), R, hr, { burun: P.burun ?? D.burun * (bebek ? .6 : 1) });
    basCiz(hx, hy, Q, R);
    kolCiz(ch[0] - T * .1, ch[1] + T * .25, 2.0, 3.1, kL, kk, P.el || 'pence', rp, R);
  };

  // =====================================================================
  //  5) RUH — hayalet, damla, bulut, fener, cin, alev ruhu
  // =====================================================================
  PL.ruh = (P, R) => {
    const s = P.asama, k = P.boy || 1, bebek = s === 1, tip = P.tip || 'hayalet';
    const W = (P.en ?? ara(5.5, 6.5) * (bebek ? .95 : 1 + (s - 2) * .15)) * k, rp = R.ana;
    const top = -(W * (bebek ? 2.6 : 3.4) + (s - 1) * W * .5);
    if (tip === 'damla') {
      const sp = [[0, top - W * .6], [-W * .1, top + W * .5], [0, top + W * 2.0], [W * .1, top + W * 2.9]];
      kulak(W * .6, top + W * 1.6, { tip: 'yelpaze', uz: W * 1.1, gen: W * .3, aci: -.3, kiv: 0 }, R2(R.aksan), null, true);
      const p = deri(sp, [0, W * .55, W * 1.05, W * .7], { son: 1 }); parca(p, rp, W * 1.1, { parla: [-W * .45, top + W * .7, W * .2], gs: .18 });
      kulak(-W * .7, top + W * 1.6, { tip: P.kulak || 'yelpaze', uz: W * 1.05, gen: W * .3, aci: PI + .3, kiv: 0 }, R.aksan, null, false);
      yuzOn(-W * .1, top + W * 1.7, W * .95, P, R); return;
    }
    if (tip === 'bulut') {
      const by = top + W * 2.2, sp = [[-W * 1.6, by + W * .3], [-W * .6, by - W * .2], [W * .6, by - W * .15], [W * 1.7, by + W * .35]];
      if (P.kulak) for (const d of [1, -1]) kulak(d * W * .55 + W * .2, by - W * .8, { tip: P.kulak, uz: W * 1.3, gen: W * .35, aci: PI / 2 - d * .9, kiv: -d * .3 }, d > 0 ? R2(rp) : rp, R.ic, d > 0);
      for (const [x, y, r] of [[-W * 1.3, by + W * .9, W * .45], [W * 1.2, by + W * 1.0, W * .4]]) uzuv(kivrim(x, y, PI / 2, W * .9, .8, 3), [r, r * .7, r * .4, .1], R.uzak, { son: .3 });
      const p = deri(sp, [W * .65, W * 1.1, W * 1.15, W * .7], { puf: [W * .28, 1.05, 'iki'], son: .9, bas: .9 }); parca(p, rp, W * 1.2, { gs: .15, parla: [-W * .6, by - W * .7, W * .2] });
      if (P.el) { kolCiz(-W * 1.0, by + W * .3, 2.3, 2.9, W * 1.8, W * .3, P.el, rp, R); }
      if (P.tac) tacCiz(P.tac, -W * .1, by - W * 1.1, W * .9, R);
      yuzOn(-W * .2, by + W * .1, W * .95, P, R); return;
    }
    // hayalet / fener / cin / alev: başlı, kuyruğu kıvrılan süzülen gövde
    const kv = P.kivrim ?? ara(.6, 1.1);
    const sp = [[0, top + W * .9], [-W * .15, top + W * 2.0], [W * .2, top + W * 3.0], [W * 1.0, top + W * 3.7], [W * 1.9, top + W * 3.6 - kv * W]];
    const rr = [W * .85, W * 1.0, W * .85, W * .45, 0];
    if (P.pelerin) uzuv([[W * .3, top + W * 1.0], [W * 1.4, top + W * 2.4], [W * 1.9, top + W * 3.6]], [W * .7, W * 1.2, W * .9], R.aksan, { dalga: [W * .15, 1.2], son: .3 });
    if (P.kanat) kanat(W * .4, top + W * 1.2, { tip: P.kanat, boy: W * 3.4, aci: -1.2 }, R, true);
    const el = P.el || (tip === 'alev' ? 'alev' : null), kk = W * .3;
    if (el) kolCiz(W * .55, top + W * 1.3, .8, 1.5 - (s - 1) * .3, W * 2.3, kk, el, R.uzak, R, .6);
    const govde = deri(sp, rr, { son: .3, dalga: tip === 'alev' ? null : [W * .08, 1.3], puf: tip === 'alev' ? [W * .3, .9, 'A'] : null });
    parca(govde, rp, W * 1.1, { gs: .18, parla: [-W * .5, top + W * 1.2, W * .18], desen: () => desenCiz(P.desen, [-W, top + W, W * 1.5, top + W * 3.5], R) });
    if (tip === 'alev') for (let i = 0; i < 3; i++) SUS.alev(W * (.3 + i * .5), top + W * (1.0 + i * .7), W * (.75 - i * .15), -PI / 2 + .5, R.ates);
    if (tip === 'fener') { // gövdeden sarkan ruh feneri
      const fx = W * 1.9, fy = top + W * 3.6 - kv * W; cizgi(yay(fx, fy, fx + W * .2, fy + W * 1.2, W * .2), R.ana[0], .8);
      const ly = fy + W * 1.3; parca(torna([[ly - W * .5, 0], [ly - W * .4, W * .35], [ly, W * .55], [ly + W * .45, W * .35], [ly + W * .55, 0]], fx + W * .2), rampa('#c8902a'), W * .5, { gs: .25 });
      parca(elips(fx + W * .2, ly, W * .3, W * .35), R.aksan, W * .3, { duz: true, parla: [fx + W * .1, ly - W * .1, W * .1] });
    }
    // baş: gövdenin tepesi; başlık/boynuz
    const hr = W * (P.basOran ?? (bebek ? 1.15 : .95));
    const Q = basQ(P, R, hr, { burun: P.burun ?? 0, agiz: P.agiz || (s === 3 ? 'genis' : 'gulum') });
    if (P.baslik) Q.tepe = (x, y, r) => uzuv([[x + r * .8, y + r * 1.2], [x + r * .3, y - r * .2], [x - r * .3, y - r * .05], [x - r * .95, y + r * .9]], [r * .3, r * .45, r * .4, r * .2], R.aksan, { son: .5 });
    basCiz(-W * .1, top + W * .45, Q, R);
    if (el) kolCiz(-W * .3, top + W * 1.5, 2.2, 2.9 - (s - 1) * .5, W * 2.3, kk, el, rp, R, 3.2);
    if (P.tac) tacCiz(P.tac, -W * .1, top - hr * .5, hr, R);
  };

  // =====================================================================
  //  6) BİTKİ — filiz, mantar, çiçek, kaktüs, kapan, lale, nar, mercan...
  // =====================================================================
  PL.bitki = (P, R) => {
    const s = P.asama, k = P.boy || 1, bebek = s === 1, tip = P.tip || 'cicek';
    const W = (P.en ?? ara(4.5, 5.5) * (bebek ? 1 : 1 + (s - 2) * .15)) * k, H = (P.govdeBoy ?? W * (bebek ? 1.6 : 2.2 + (s - 2) * .4)) * k, rp = R.ana;
    const kokAyak = (dx, yk) => { const x = dx * W * .5, rpp = yk ? R.bitki : R2(R.bitki); for (const a of [-.5, .35]) uzuv(kivrim(x, -W * .4, PI / 2 + a * 1.9 + (yk ? 0 : .3), W * (P.kok ? 1.6 : .9), -a * 1.4, 3), [W * .32, W * .22, W * .1, .05], rampa(P.kokRenk || '#8a5a3a'), { son: .3 }); };
    if (tip === 'mantar') {
      const cY = -(H + W * .5);
      if (P.kok) { kokAyak(.6, false); kokAyak(-.6, true); }
      const sapR = W * (bebek ? .75 : .6), sap = [[0, -W * .2], [-W * .1, -H * .5], [W * .05, cY + W * .3]];
      if (P.kol) kolCiz(W * .45, -H * .7, .6, 1.3, W * 2.2, W * .25, 'dokunac', R2(rampa('#f0e4d0')), R);
      parca(deri(sap, [sapR * 1.2, sapR, sapR * .9], { son: .9 }), rampa('#f0e4d0'), W, { gs: .2 });
      if (!bebek) uzuv([[-W * .9, cY + W * .6], [0, cY + W * .95], [W * .9, cY + W * .6]], [W * .2, W * .28, W * .2], rampa('#e8dcc0'), { dalga: [W * .06, 2.2] });
      const kapG = W * (bebek ? 1.45 : 2.1 + (s - 2) * .3), kapH = kapG * ara(.55, .8);
      const ek = s === 3 ? W * .25 : 0, kap = egri([-kapG, cY + kapH * .3, -kapG * .92, cY - kapH * .25, -kapG * .55 - ek, cY - kapH * .8, 0, cY - kapH, kapG * .6, cY - kapH * .75 - ek, kapG * .95, cY - kapH * .2, kapG, cY + kapH * .3, kapG * .4, cY + kapH * .12, -kapG * .4, cY + kapH * .12]);
      parca(kap, R.aksan, kapG, { parla: [-kapG * .4, cY - kapH * .6, W * .2], desen: () => { if (!arka()) for (const [x, y, r] of [[-.55, -.3, .16], [0, -.65, .2], [.5, -.25, .14], [-.15, -.05, .1], [.25, -.5, .09]]) dolu(deri([[kapG * x - r * W * .6, cY + kapH * y], [kapG * x + r * W * .6, cY + kapH * y]], [r * W * .9, r * W * .8], { puf: [r * W * .15, 2] }), BEYAZ); } });
      if (P.kol) kolCiz(-W * .3, -H * .65, 2.3, 2.9, W * 2.2, W * .25, 'dokunac', rampa('#f0e4d0'), R);
      yuzOn(-W * .1, -H * .62, W * 1.05, P, R); return;
    }
    if (tip === 'kaktus') {
      kokAyak(.4, false); kokAyak(-.4, true);
      const kol = (d, h, L, yk) => { const x = d * W * .7, y = -H * h; uzuv([[x, y], [x + d * W * .9, y - W * .1], [x + d * W * 1.1, y - L]], [W * .42, W * .42, W * .38], yk ? rp : R.uzak, { son: 1, desen: () => cizgi(deri([[x + d * W * .9, y], [x + d * W * 1.1, y - L]], [.2, .2]), R.ana[1], .5) }); };
      kol(1, .45, W * 1.6, false);
      const sp = [[0, -W * .1], [-W * .05, -H * .5], [0, -H - W * .3]]; parca(deri(sp, [W * .95, W * 1.05, W * .9], { son: 1 }), rp, W, { desen: () => { if (!arka()) for (const d of [-.5, 0, .5]) cizgi(deri([[d * W, -W * .3], [d * W, -H - W * .3]], [.2, .2]), R.ana[1], .55); for (let i = 0; i < 12; i++) dolu(sivri(ara(-W, W), -ara(W * .3, H + W * .2), ara(0, PI * 2), W * .3, W * .05), BEYAZ); } });
      if (s > 1) kol(-1, .6, W * 1.3 * (s - 1), true);
      if (P.cicek || s === 3) { for (let i = 0; i < 5; i++) { const a = i * PI * .4; SUS.yaprak(0, -H - W * 1.15, W * .4, a, rampa(R.aksan[2])); } dolu(elips(0, -H - W * 1.15, W * .25, W * .25), rampa('#ffd040')[2]); }
      yuzOn(-W * .15, -H * .55, W * 1.05, P, R); return;
    }
    // ortak: gövde sapı + baş (çiçek / filiz / kapan / lale / nar / üzüm / karahindiba / mercan)
    kokAyak(.55, false); kokAyak(-.55, true);
    const sap = [[0, -W * .4], [W * .15, -H * .45], [-W * .1, -H]];
    if (s > 1 || P.kol) SUS.yaprak(W * .2, -H * .5, W * (1.1 + s * .2), -.5, R2(R.bitki));
    const govdeR = tip === 'filiz' || tip === 'nar' ? W * 1.15 : W * .55;
    if (tip === 'filiz' || tip === 'nar') {
      const p = deri([[0, -W * .5], [0, -H * .55], [0, -H - W * .3]], [W * .85, W * 1.15, W * .7], { son: .9 }); parca(p, rp, W * 1.1, { parla: [-W * .5, -H * .8, W * .2], desen: () => desenCiz(P.desen, [-W, -H, W, -W], R) });
      if (tip === 'filiz') { cizgi(yay(0, -H - W * .3, W * .1, -H - W * 1.2, W * .2), R.bitki[1], 1.2); SUS.yaprak(W * .1, -H - W * 1.1, W * .9, -PI / 2 - .9, R.bitki); SUS.yaprak(W * .1, -H - W * 1.1, W * .8, -PI / 2 + .8, R.bitki2); }
      else { for (let i = -2; i <= 2; i++) dolu(sivri(i * W * .2, -H - W * .5, -PI / 2 + i * .3, W * .7, W * .17), R.aksan[2]); }
      yuzOn(-W * .15, -H * .62, W * 1.05, P, R); return;
    }
    parca(deri(sap, [W * .45, W * .38, W * .32]), R.bitki, W * .5, { gs: .2 });
    if (P.kol || s > 1) for (const [x, y, a, yk] of [[W * .1, -H * .62, .3, false], [-W * .1, -H * .7, PI - .3, true]]) { const sp = kivrim(x, y, a, W * 1.7, (a > 1 ? -1 : 1) * .5, 3); uzuv(sp, [W * .2, W * .7, W * .5, .05], yk ? R.bitki : R2(R.bitki), { son: .2 }); }
    const hx = -W * .1, hy = -H - W * (tip === 'kapan' ? .5 : 1.0);
    const tacR = W * (bebek ? 1.25 : 1.4 + (s - 2) * .25);
    if (tip === 'kapan') { // açık çene, kenarında dişler
      for (const d of [-1, 1]) { const p = deri([[hx, hy + W * .3], [hx - W * 1.2, hy + d * W * .9 - W * .2], [hx - W * 2.4, hy + d * W * .5]], [[W * .7, W * .6], [W * .95, W * .9], [W * .45, W * .35]], { son: .8 }); parca(p, d < 0 ? R.aksan : R2(R.aksan), W, { desen: () => dolu(deri([[hx - W * .3, hy + d * W * .3], [hx - W * 2, hy + d * W * .3]], [W * .35, W * .2]), '#e8506a') }); for (let i = 0; i < 4; i++) dolu(sivri(hx - W * (.6 + i * .5), hy + d * (W * .3 + W * .45 * Math.sin((i + 1) / 5 * PI)), d > 0 ? -PI / 2 : PI / 2, W * .5, W * .1), BEYAZ); }
      if (!arka()) { goz(hx + W * .2, hy - W * .9, W * .38, P.goz || 'keskin', R.iris, false, 1); }
      return;
    }
    if (tip === 'karahindiba') { for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2; cizgi(yay(hx, hy, hx + Math.cos(a) * tacR * 1.3, hy + Math.sin(a) * tacR * 1.3, 0), '#f4f4ff', .55); dolu(elips(hx + Math.cos(a) * tacR * 1.35, hy + Math.sin(a) * tacR * 1.35, W * .2, W * .2), '#ffffff'); } parca(elips(hx, hy, tacR * .55, tacR * .55), R.aksan, tacR * .5); yuzOn(hx, hy, tacR * .55, P, R); return; }
    if (tip === 'uzum') { const pts = [[0, 0], [-.6, .1], [.6, .1], [-.3, .65], [.3, .65], [0, 1.2], [-.9, -.5], [.9, -.5], [0, -.6]]; for (const [dx, dy] of pts) parca(elips(hx + dx * tacR * .75, hy + dy * tacR * .75, tacR * .42, tacR * .42), R.aksan, tacR * .4, { parla: [hx + dx * tacR * .75 - tacR * .12, hy + dy * tacR * .75 - tacR * .15, tacR * .08] }); SUS.yaprak(hx, hy - tacR * .9, W, -PI / 2 - .4, R.bitki); yuzOn(hx, hy, tacR * .8, P, R); return; }
    if (tip === 'mercan') { for (let i = 0; i < 5; i++) { const a = -PI / 2 + (i - 2) * .45; const sp = kivrim(hx, hy + W, a, tacR * 1.8, (i - 2) * .2, 3); uzuv(sp, [W * .45, W * .35, W * .28, W * .3], i % 2 ? R.aksan : rp, { son: 1 }); } yuzOn(hx, hy + W * .6, W * 1.1, P, R); return; }
    // çiçek / lale: taç yaprakları
    const n = P.yaprakSayi ?? (tip === 'lale' ? 3 : sec([5, 6, 7, 8])), pr = rampa(R.aksan[2]);
    if (tip === 'lale') { for (const [d, rr] of [[1, R2(pr)], [-1, pr], [0, pr]]) uzuv([[hx + d * W * .3, hy + tacR * .6], [hx + d * tacR * .75, hy - tacR * .2], [hx + d * tacR * .45, hy - tacR * 1.1]], [W * .4, tacR * .55, .1], rr, { son: .3 }); }
    else for (let kat = 0; kat < (s === 3 ? 2 : 1); kat++) for (let i = 0; i < n; i++) { const a = i / n * PI * 2 + kat * PI / n, L = tacR * (1.25 - kat * .35); uzuv([[hx, hy], [hx + Math.cos(a) * L * .55, hy + Math.sin(a) * L * .55], [hx + Math.cos(a) * L, hy + Math.sin(a) * L]], [W * .2, tacR * (.42 - kat * .08), tacR * (P.sivriYaprak ? 0 : .22)], kat ? R2(pr, 10) : pr, { son: .8, gs: .15 }); }
    parca(elips(hx, hy, tacR * .62, tacR * .6), rampa(P.orta || '#ffd84a'), tacR * .5, { gs: .2 });
    yuzOn(hx, hy, tacR * .62, P, R);
  };

  // =====================================================================
  //  7) BÖCEK — tırtıl, koza, güve, arı, örümcek, akrep, uğur, gergedan
  //     böceği, karınca, kırkayak, yengeç, ıstakoz, yusufçuk, çekirge, mantis
  // =====================================================================
  PL.bocek = (P, R) => {
    const s = P.asama, k = P.boy || 1, bebek = s === 1, tip = P.tip || 'ugur', rp = R.ana;
    const B = (P.en ?? ara(3.4, 4.2) * (bebek ? 1 : 1 + (s - 2) * .18)) * k;
    const bacakCift = (pts, yk, uz = 1, kal = .22, diz = .7) => { for (const [x, y, a] of pts) { const L = B * 2.2 * uz; uzuv([[x, y], [x + Math.cos(a) * L * .5, y + Math.sin(a) * L * .5 - B * diz], [x + Math.cos(a) * L * .75, 0]], [B * kal * 1.1, B * kal, B * kal * .6], yk ? rp : R.uzak, { son: .3, r: B * .3 }); } };
    const anten = (x, y, tipA) => { for (const d of [0, 1]) { const sp = kivrim(x + d * B * .2, y, -PI / 2 - .6 + d * .25, B * (tipA === 'tuy' ? 2.2 : 2.6), d ? .7 : .9, 4); if (tipA === 'tuy') uzuv(sp, [B * .12, B * .45, B * .55, B * .4, .05], d ? rp : R.uzak, { puf: [B * .15, 2.3, 'iki'] }); else { uzuv(sp, [B * .1, B * .08, B * .07, B * .06, B * .05], d ? rp : R.uzak, { r: B * .1 }); parca(elips(sp[4][0], sp[4][1], B * .22, B * .2), R.aksan, B * .2); } } };
    const kafa = (x, y, r, o = {}) => { const Q = basQ(P, R, r, Object.assign({ burun: 0, agiz: P.agiz || (o.ceneli ? 'yok' : 'gulum') }, o)); Q.kulak = null; basCiz(x, y, Q, R); if (o.ceneli && !arka()) for (const d of [1, -1]) uzuv(kivrim(x - r * .8, y + r * .45 + d * r * .1, PI - d * .5, r * 1.2, d * 1.3, 3), [r * .22, r * .2, r * .1, 0], R.aksan, { son: .2 }); };
    if (tip === 'tirtil' || tip === 'kirkayak') {
      const n = tip === 'kirkayak' ? 7 + s : 5, by = -B * 1.05;
      for (let i = n - 1; i >= 0; i--) { const x = i * B * 1.25, y = by - Math.sin(i * .9) * B * .25 - (i === 0 ? B * .5 : 0); if (i > 0 || tip === 'kirkayak') bacakCift([[x + B * .1, y + B * .5, PI / 2 + .3]], false, .45); const p = deri([[x - B * .3, y], [x + B * .3, y]], [[B * .95, B * .85], [B * .95, B * .85]], { bas: 1, son: 1, puf: P.tuylu ? [B * .15, 2] : null }); parca(p, i % 2 ? R.uzak : rp, B, { desen: () => { if (!arka() && i > 0) { if (tip === 'tirtil') dolu(elips(x, y - B * .5, B * .25, B * .2), R.aksan[2]); else dolu(deri([[x - B * .6, y - B * .3], [x + B * .6, y - B * .3]], [B * .2, B * .2]), R.desen[1]); } } }); if (i > 0) bacakCift([[x - B * .1, y + B * .55, PI / 2 - .2]], true, .45); if (tip === 'kirkayak' && i > 0 && s > 1) SUS.simsek(x, y - B * .8, B * .6, -PI / 2 - .3, R.aksan); }
      kafa(-B * .6, by - B * 1.3, B * 1.2); anten(-B * .3, by - B * 2.2); return;
    }
    if (tip === 'koza') {
      const sp = [[0, -B * 6.5], [-B * .3, -B * 4.5], [0, -B * 2], [B * .2, -B * .3]];
      const p = deri(sp, [B * .4, B * 1.7, B * 1.55, B * .5], { son: .5, bas: .4 }); parca(p, rp, B * 1.6, { desen: () => { if (!arka()) for (let i = 0; i < 7; i++) cizgi(yay(-B * 1.8, -B * (1.2 + i * .75), B * 1.8, -B * (.8 + i * .75), B * .3), R.ana[1], .55); } });
      dolu(egri([-B * 1.3, -B * 5.2, -B * .1, -B * 5.8, B * 1.1, -B * 5.0, B * .6, -B * 3.6, -B * .9, -B * 3.7]), R.karin[2]);
      yuzOn(-B * .2, -B * 4.5, B * 1.3, P, R); anten(-B * .1, -B * 6.3); return;
    }
    if (tip === 'orumcek' || tip === 'akrep' || tip === 'yengec' || tip === 'istakoz') {
      const by = -B * (tip === 'orumcek' ? 2.6 : 1.7), kar = tip === 'orumcek' ? B * 1.9 : B * 1.35;
      const bac = n => { const o = []; for (let i = 0; i < n; i++) o.push([B * (.2 + i * .45), by + B * .3, PI / 2 + (i - n / 2 + .5) * .4]); return o; };
      bacakCift(bac(4).map(([x, y, a]) => [x + B * .3, y, a + .2 + (tip === 'orumcek' ? (a > PI / 2 ? .5 : -.5) : 0)]), false, tip === 'orumcek' ? 1.9 : .8, .2, tip === 'orumcek' ? 2.6 : .7);
      if (tip === 'akrep' || tip === 'istakoz') { // kuyruk: akrepte başın üstüne kıvrılır
        const sp = tip === 'akrep' ? kivrim(B * 2.2, by - B * .2, -.6, B * (5 + s), -2.9, 6, .05) : kivrim(B * 2.2, by, .1, B * 3.5, .4, 4);
        for (let i = 0; i < sp.length - 1; i++) uzuv([sp[i], sp[i + 1]], [B * (.75 - i * .07), B * (.7 - i * .07)], i % 2 ? rp : R2(rp), { bas: .9, son: .9 });
        const e = sp[sp.length - 1]; if (tip === 'akrep') { parca(deri([[e[0], e[1]], [e[0] - B * .8, e[1] + B * .6]], [B * .45, 0]), R.aksan, B * .4); } else { for (const d of [-.6, 0, .6]) uzuv([[e[0], e[1]], [e[0] + Math.cos(.3 + d) * B * 1.3, e[1] + Math.sin(.3 + d) * B * 1.3]], [B * .35, B * .5], R.aksan, { son: 1 }); }
      }
      if (tip === 'orumcek') { const p = deri([[B * .8, by - B * .2], [B * 2.4, by - B * .9], [B * 3.8, by - B * .3]], [B * 1.0, B * 2.0, B * .8], { son: 1 }); parca(p, rp, B * 2, { desen: () => desenCiz(P.desen || 'goz', [B, by - B * 2.5, B * 3.6, by], R) }); }
      const p = deri([[-B * 1.3, by], [0, by - B * .2], [B * 1.3, by]], [[kar * .7, kar * .6], [kar, kar * .7], [kar * .65, kar * .55]], { son: .8, bas: .8, kose: tip !== 'orumcek' && P.kose }); parca(p, tip === 'yengec' || tip === 'istakoz' ? R.aksan : rp, kar, { desen: () => desenCiz(P.desen, [-B * 1.3, by - kar, B * 1.3, by + kar * .5], R) });
      if (tip !== 'orumcek') { kolCiz(-B * .8, by + B * .2, PI - .5, PI + .6 + (tip === 'yengec' ? .4 : 0), B * (3 + s * .5), B * .42, 'kiskac', R2(R.aksan), R); }
      bacakCift(bac(4).map(([x, y, a]) => [x - B * .2, y + B * .1, a - .15 + (tip === 'orumcek' ? (a > PI / 2 ? .6 : -.6) : 0)]), true, tip === 'orumcek' ? 2.0 : .85, .2, tip === 'orumcek' ? 2.4 : .7);
      if (tip === 'orumcek') { kafa(-B * 1.4, by - B * .6, B * 1.1, { gozK: .26 }); if (!arka()) for (let i = 0; i < 3; i++) goz(-B * (1.0 + i * .35), by - B * (1.4 - i * .05), B * .18, 'boncuk', R.iris, false); }
      else { kafa(-B * 1.3, by - B * .4, B * 1.0, { gozK: .3 }); if (tip === 'akrep' || tip === 'istakoz') anten(-B * 1.5, by - B * 1.2); }
      if (tip !== 'orumcek') kolCiz(-B * 1.2, by + B * .5, PI - .2, PI + .3 + (tip === 'yengec' ? .5 : 0), B * (3.2 + s * .5), B * .45, 'kiskac', R.aksan, R);
      return;
    }
    // dik/eğik gövdeli: güve, arı, uğur, gergedan böceği, karınca, yusufçuk, çekirge, mantis
    const ucar = P.ucar, by = ucar ? -B * 3.5 : -B * 2.4;
    const gsp = tip === 'yusufcuk' ? [[-B * 1.2, by], [B * .5, by + B * .1], [B * 4.5, by + B * .5], [B * 7, by + B * .4]]
      : tip === 'ugur' ? [[-B * 1.6, by + B * .3], [0, by - B * .5], [B * 1.8, by + B * .3]]
      : tip === 'guve' ? [[-B * .2, by - B * 1.6], [B * .1, by], [B * .5, by + B * 2.2]]
      : [[-B * .9, by - B * .3], [B * .4, by - B * .1], [B * 1.9, by + B * .6], [B * 2.9, by + B * 1.2]];
    const grr = tip === 'yusufcuk' ? [B * .9, B * .8, B * .45, B * .3] : tip === 'ugur' ? [[B * 1.2, B * .5], [B * 2.2, B * .6], [B * 1.2, B * .5]] : tip === 'guve' ? [B * .9, B * 1.0, B * .5] : [B * .8, B * .85, B * 1.25, B * .5];
    if (!ucar) bacakCift([[0, by + B * .3, PI / 2 + .45], [B * .6, by + B * .4, PI / 2], [B * 1.2, by + B * .4, PI / 2 - .5]], false, tip === 'cekirge' || tip === 'mantis' ? 1.3 : 1, .2);
    if (P.kanat || tip === 'ari' || tip === 'yusufcuk' || tip === 'guve' || tip === 'cekirge') kanat(B * .3, by - B * .6, { tip: P.kanat || (tip === 'guve' ? 'kelebek' : 'bocek'), boy: B * (tip === 'guve' ? 4.5 : 4) * (P.kanatBoy || 1), aci: tip === 'yusufcuk' ? -.4 : -1.3 }, R, true);
    if (P.kanat || tip === 'ari' || tip === 'yusufcuk' || tip === 'guve' || tip === 'cekirge') kanat(B * .9, by - B * .4, { tip: P.kanat || (tip === 'guve' ? 'kelebek' : 'bocek'), boy: B * (tip === 'guve' ? 4.8 : 4.2) * (P.kanatBoy || 1), aci: tip === 'yusufcuk' ? -.15 : -.85 }, R, false);
    if (tip === 'cekirge' && !ucar) uzuv([[B * 1.5, by + B * .3], [B * 3.4, by - B * 2.2], [B * 3.1, -B * .3]], [B * .55, B * .35, B * .2], R.uzak, { son: .3 });
    const p = deri(gsp, grr, { son: .8, bas: .8 });
    parca(p, tip === 'ugur' ? R.aksan : rp, B * 1.3, { parla: [gsp[1][0] - B * .3, gsp[1][1] - B * .6, B * .2], desen: () => {
      if (arka()) return;
      if (tip === 'ari') for (let i = 0; i < 3; i++) dolu(deri([[B * (1.4 + i * .55), by - B * .9], [B * (1.2 + i * .55), by + B * 1.9]], [B * .18, B * .18]), KONTUR);
      if (tip === 'ugur') { cizgi(yay(-B * .2, by - B * 2.6, B * .2, by + B * .8, 0), KONTUR, .8); for (const [x, y] of [[-.9, -.4], [.6, -.9], [1.1, .1], [-.4, .3], [.2, -.2]]) dolu(elips(x * B, by + y * B, B * .32, B * .28), KONTUR); }
      desenCiz(P.desen, [-B, by - B * 1.5, B * 3, by + B * 1.5], R);
    } });
    if (tip === 'ari' && !arka()) uzuv([[gsp[3][0], gsp[3][1]], [gsp[3][0] + B * .9, gsp[3][1] + B * .4]], [B * .3, 0], rampa('#2a2030'));
    if (tip === 'cekirge' && !ucar) uzuv([[B * 1.2, by + B * .4], [B * 3.1, by - B * 2.0], [B * 2.7, -B * .3]], [B * .6, B * .38, B * .22], rp, { son: .3 });
    if (!ucar) bacakCift([[-B * .3, by + B * .5, PI / 2 + .5], [B * .3, by + B * .6, PI / 2], [B * .9, by + B * .6, PI / 2 - .45]], true, tip === 'karinca' ? 1.2 : 1, .2);
    const hx = gsp[0][0] - B * (tip === 'ugur' ? .4 : .6), hy = gsp[0][1] - B * (tip === 'guve' ? 1.2 : .6);
    if (tip === 'mantis') { kolCiz(hx + B * 1.2, hy + B * 1.4, -2.2, 1.9, B * 4, B * .35, 'kilic', R.aksan, R, 2.2); }
    if (tip === 'gergedan') boynuz(hx - B * .4, hy - B * .6, { tip: 'yay', uz: B * 2.8, gen: B * .5, aci: -PI / 2 - .4, kiv: .8 }, R.aksan);
    kafa(hx, hy, B * (bebek ? 1.25 : 1.05), { ceneli: tip === 'karinca' || tip === 'mantis' || tip === 'gergedan' });
    if (tip !== 'yusufcuk') anten(hx + B * .2, hy - B * .9, tip === 'guve' ? 'tuy' : 'top');
    if (P.tac) tacCiz(P.tac, hx, hy - B * 1.1, B, R);
    if (tip === 'mantis') { kolCiz(hx + B * .8, hy + B * 1.6, -2.0, 1.6, B * 4.2, B * .38, 'kilic', R.aksan, R, 2.0); }
    if (ucar && (tip === 'ari' || tip === 'guve')) for (const d of [0, 1]) uzuv([[B * (.2 + d * .6), by + B * .9], [B * (.1 + d * .6), by + B * 2.2]], [B * .2, B * .12], d ? rp : R.uzak, { son: .5 });
  };

  // =====================================================================
  //  8) KURBAĞA — çömelmiş, kalın arka bacaklı
  // =====================================================================
  PL.kurbaga = (P, R) => {
    const s = P.asama, k = P.boy || 1, bebek = s === 1, rp = R.ana;
    const B = (P.en ?? ara(5, 6) * (bebek ? .95 : 1 + (s - 2) * .18)) * k, by = -B * (bebek ? 1.15 : 1.4);
    const gsp = [[-B * 1.35, by - B * .55], [-B * .4, by - B * .5], [B * .6, by - B * .05], [B * 1.25, by + B * .35]];
    const grr = [[B * .55, B * .5], [B * .9, B * .95], [B * .95, B * .9], [B * .45, B * .45]];
    const arkaB = yk => { const x = B * .8 + (yk ? 0 : B * .3), rpp = yk ? rp : R.uzak; uzuv([[x, by], [x - B * .4, by + B * .3], [x + B * .7, -B * .35]], [B * .8, B * .6, B * .32], rpp, { son: .8 }); uzuv([[x + B * .7, -B * .35], [x - B * .5, -B * .25]], [B * .3, B * .22], rpp, { son: .5 }); ayakUcu('perde', x - B * .6, 0, B * .4, rpp, R); };
    const onB = (x, yk) => { const rpp = yk ? rp : R.uzak; uzuv([[x, by + B * .1], [x - B * .25, -B * .5]], [B * .32, B * .24], rpp); ayakUcu('perde', x - B * .25, 0, B * .35, rpp, R); };
    arkaB(false); onB(-B * .5, false);
    const govde = deri(gsp, grr, { son: .9, bas: .8, puf: P.sigil ? [B * .06, 2.2] : null });
    parca(govde, rp, B * 1.1, { parla: [-B * .7, by - B * 1.1, B * .18], desen: () => { if (!arka()) dolu(deri([[-B * 1.5, by - B * .3], [-B * .3, by + B * .1], [B * .6, by + B * .4]], [B * .35, B * .55, B * .4]), R.karin[2]); desenCiz(P.desen, [-B, by - B, B * 1.3, by + B * .5], R); } });
    sirtSus(P.sirt, t => [-B * .8 + t * B * 2, by - B * 1.0 + t * B * .4, -PI / 2 + .3], R, B * .6, 5);
    arkaB(true); onB(-B * .9, true);
    // çıkık gözler
    if (!arka()) for (const [x, uz] of [[-B * .35, true], [-B * .75, false]]) { parca(elips(x, by - B * 1.25, B * .45, B * .4), uz ? R2(rp) : rp, B * .4, { gs: .25 }); goz(x - B * .05, by - B * 1.28, B * .32 * (bebek ? 1.2 : 1), P.goz || 'iri', R.iris, uz, P.kizgin || 0); }
    if (!arka()) { cizgi(yay(-B * 1.85, by - B * .4, -B * .2, by - B * .1, B * .35), KONTUR, .8); dolu(elips(-B * 1.7, by - B * .7, B * .08, B * .05), KONTUR); }
    if (P.tac) tacCiz(P.tac, -B * .6, by - B * 1.6, B * .8, R);
    if (P.kese) parca(elips(-B * 1.1, by + B * .1, B * .5, B * .4), R.karin, B * .4);
  };

  // =====================================================================
  //  9) NESNE RUHU — torna profilli eşyalar (kandil, çan, davul, kazan...)
  // =====================================================================
  const PROF = {
    pil: [[0, .55], [.08, .7], [.9, .7], [1, .55]], kandil: [[0, .2], [.15, .35], [.45, .95], [.75, .7], [.9, .35], [1, .25]], can: [[0, .15], [.1, .35], [.45, .55], [.8, .85], [.95, 1.0], [1, .9]],
    davul: [[0, .9], [.12, 1.0], [.5, .85], [.88, 1.0], [1, .9]], kazan: [[0, .7], [.1, .8], [.5, 1.05], [.85, .8], [1, .45]], fincan: [[0, .85], [.15, .82], [.7, .6], [.92, .4], [1, .35]],
    vazo: [[0, .35], [.15, .3], [.4, .8], [.7, .95], [.9, .55], [1, .4]], demlik: [[0, .2], [.12, .4], [.5, .95], [.85, .8], [1, .55]], semaver: [[0, .25], [.12, .5], [.3, .5], [.45, .85], [.75, .85], [.85, .45], [1, .6]],
    kule: [[0, .8], [.08, .65], [.9, .75], [1, .95]], kabak: [[0, .45], [.2, 1.0], [.55, 1.08], [.85, .85], [1, .4]], mum: [[0, .4], [.9, .45], [1, .7]], samdan: [[0, .5], [.15, .3], [.65, .25], [.85, .6], [1, .5]],
    kumsaati: [[0, .85], [.08, .85], [.45, .2], [.55, .2], [.92, .85], [1, .85]], ampul: [[0, .6], [.1, .9], [.5, .85], [.7, .4], [.9, .45], [1, .45]], totem: [[0, .75], [.33, .85], [.36, .7], [.66, .8], [.7, .65], [1, .75]],
    kardan: [[0, .4], [.12, .55], [.3, .45], [.5, .75], [.8, .9], [1, .7]], balon: [[0, .55], [.25, 1.0], [.6, .85], [.9, .25], [1, .15]], zeplin: [[0, .3], [.3, 1.0], [.75, .9], [1, .3]], petek: [[0, .9], [.5, 1.05], [1, .9]],
    vida: [[0, .85], [.1, .85], [.14, .4], [.9, .35], [1, .1]], bobin: [[0, .95], [.1, .95], [.13, .62], [.87, .62], [.9, .95], [1, .95]], yanardag: [[0, .38], [.08, .5], [.5, .8], [1, 1.1]],
    tohum: [[0, .1], [.25, .7], [.65, .9], [.9, .6], [1, .2]], buzkup: [[0, .95], [1, .95]], top: [[0, .45], [.15, .85], [.5, 1.0], [.85, .85], [1, .45]], kaya: [[0, .5], [.2, .9], [.45, 1.05], [.75, .95], [1, .55]],
    muska: [[0, .75], [.08, .95], [.92, .95], [1, .75]], pusula: [[0, .55], [.15, .95], [.5, 1.05], [.85, .95], [1, .55]], saat: [[0, .5], [.15, .95], [.5, 1.05], [.85, .95], [1, .5]], kalkan: [[0, .95], [.35, 1.0], [.7, .7], [.92, .25], [1, .05]],
    kristal: [[0, .05], [.3, .85], [.65, .75], [1, .15]],
    istiridye: [[0, .3], [.3, 1.0], [.65, 1.1], [1, .35]], kure: [[0, .55], [.2, .95], [.6, 1.0], [.85, .6], [.95, .65], [1, .75]], kitap: [[0, .9], [1, .9]], sandik: [[0, .95], [.35, 1.0], [1, .9]], robot: [[0, .7], [.15, .95], [.85, .95], [1, .75]]
  };
  PL.nesne = (P, R) => {
    const s = P.asama, k = P.boy || 1, bebek = s === 1, tip = P.tip || 'vazo', rp = R.ana;
    const H = (P.govdeBoy ?? ara(10, 12) * (bebek ? .75 : 1 + (s - 2) * .2)) * k, W = (P.en ?? ara(5, 6) * (bebek ? .85 : 1 + (s - 2) * .15)) * k;
    const ucar = P.ucar, y0 = ucar ? -H * .3 : -(P.ayakli || !ucar ? W * .55 : 0), ust = y0 - H;
    const prof = PROF[tip] || (() => { const n = 5, o = []; for (let i = 0; i < n; i++) o.push([i / (n - 1), ara(.5, 1.05)]); return o; })();
    const kose = P.kose || tip === 'kitap' || tip === 'sandik' || tip === 'robot' || tip === 'pil' || tip === 'kule' || tip === 'petek';
    // bacaklar / ruh kuyruğu
    if (!ucar) for (const [d, yk] of [[.45, false], [-.4, true]]) { const x = d * W, rpp = yk ? (R.aksan2 || R.aksan) : R2(R.aksan); uzuv([[x, y0 - W * .2], [x - W * .1, -W * .3]], [W * .2, W * .17], rpp); ayakUcu(P.ayak || 'pati', x - W * .1, 0, W * .22, rpp, R); }
    else uzuv(kivrim(W * .2, y0 + H * .05, PI / 2 - .3, H * .55, -1.6, 4), [W * .5, W * .4, W * .25, W * .1, 0], R2(R.aksan, 10), { dalga: [W * .05, 1.5], son: .2 });
    // kollar (arka)
    const kolTip = P.el || (s > 1 ? 'pence' : null);
    if (kolTip) kolCiz(W * .8, ust + H * .45, .7, 1.5, W * (.95 + s * .3), W * .26, kolTip, R2(R.aksan), R);
    // kulp / emzik
    if (tip === 'demlik' || tip === 'fincan' || tip === 'kandil') uzuv([[W * .85, ust + H * .35], [W * 1.5, ust + H * .5], [W * .8, ust + H * .8]], [W * .14, W * .16, W * .14], R.aksan, { son: .6 });
    if (tip === 'demlik' || tip === 'kandil') uzuv([[-W * .8, ust + H * .65], [-W * 1.5, ust + H * .45], [-W * 1.9, ust + H * .2]], [W * .25, W * .16, W * .12], rp, { son: .5 });
    if (tip === 'semaver') for (const d of [-1, 1]) uzuv([[d * W * .85, ust + H * .45], [d * W * 1.15, ust + H * .55], [d * W * .85, ust + H * .7]], [W * .1, W * .12, W * .1], R.aksan);
    // gövde
    const pr = prof.map(([t, r]) => [ust + t * H, r * W]), cy = ust + H / 2;
    let p = torna(pr, 0, { kose: kose || tip === 'kristal' || tip === 'buzkup' || tip === 'muska' || tip === 'kaya' });
    if (tip === 'kilic') { // dikey kılıç: bıçak + balçak + kabza
      uzuv([[0, y0 - W * .2], [0, y0 + H * .05]], [W * .28, W * .3], rampa('#6a3a2a'), { son: 1 }); parca(elips(0, y0 + H * .08, W * .35, W * .3), R.aksan, W * .3);
      parca(deri([[-W * 1.3, y0 - W * .5], [W * 1.3, y0 - W * .5]], [[W * .3, W * .2], [W * .3, W * .2]], { son: 1, bas: 1 }), R.aksan, W * .3);
      p = egri([-W * .55, y0 - W * .7, -W * .62, ust + H * .4, -W * .2, ust + H * .08, 0, ust - H * .05, W * .25, ust + H * .1, W * .55, ust + H * .4, W * .5, y0 - W * .7]);
    }
    if (tip === 'disli' || tip === 'saat' && P.asama > 1) { const pts = [], n = 10, rr = W * 1.2; for (let i = 0; i < n * 4; i++) { const a = i / (n * 4) * PI * 2, kk = (i % 4 < 2) ? rr : rr * .8; pts.push(Math.cos(a) * kk, cy + Math.sin(a) * kk); } p = cokgen(pts); }
    if (tip === 'kartanesi') { for (let i = 0; i < 6; i++) { const a = i * PI / 3 - PI / 2, ex = Math.cos(a) * W * 1.6, ey = cy + Math.sin(a) * W * 1.6; uzuv([[0, cy], [ex, ey]], [W * .3, W * .2], rp, { son: .6 }); for (const d of [-.7, .7]) uzuv([[ex * .6, cy + (ey - cy) * .6], [ex * .6 + Math.cos(a + d) * W * .6, cy + (ey - cy) * .6 + Math.sin(a + d) * W * .6]], [W * .15, W * .1], rp, { son: .5 }); } p = elips(0, cy, W * .75, W * .75); }
    if (tip === 'ucurtma') { uzuv(kivrim(0, y0, PI / 2 - .4, H * .8, 1.6, 5), [W * .08, W * .08, W * .08, W * .08, W * .08, W * .08], R.aksan); for (let i = 1; i < 4; i++) dolu(sivri(Math.sin(i) * W * .4, y0 + i * H * .18, 0, W * .4, W * .15), R.aksan[2]); p = egri([0, ust, W * .95, ust + H * .38, 0, y0, -W * .95, ust + H * .38], true); }
    if (tip === 'firildak') { uzuv([[0, cy], [W * .1, -W * .2]], [W * .15, W * .15], rampa('#8a5a3a')); for (let i = 0; i < 4; i++) { const a = i * PI / 2; parca(egri([0, cy, Math.cos(a) * W * 1.6, cy + Math.sin(a) * W * 1.6, Math.cos(a + .9) * W * 1.1, cy + Math.sin(a + .9) * W * 1.1]), i % 2 ? R.aksan : R2(R.aksan, 10), W * .5); } p = elips(0, cy, W * .55, W * .55); }
    if (tip === 'miknatis') { const sp = [[-W * .7, y0 - W * .2], [-W * .75, ust + H * .25], [0, ust - H * .05], [W * .75, ust + H * .25], [W * .7, y0 - W * .2]]; uzuv(sp, [W * .42, W * .45, W * .45, W * .45, W * .42], rp, { son: .1, bas: .1 }); for (const d of [-1, 1]) parca(deri([[d * W * .7, y0 - W * .3], [d * W * .7, y0 + W * .1]], [W * .42, W * .42], { bas: .1, son: .1 }), d < 0 ? R.aksan : rampa('#e8e8f0'), W * .4); p = elips(0, ust + H * .1, W * .45, W * .35); }
    if (tip === 'gemi') { uzuv([[0, ust + H * .55], [0, ust - H * .3]], [W * .1, W * .08], rampa('#8a5a3a')); parca(egri([W * .1, ust - H * .25, W * 1.1, ust + H * .05, W * .9, ust + H * .45, W * .1, ust + H * .45]), rampa('#f4ecd8'), W * .6, { gs: .2 }); p = deri([[-W * 1.5, ust + H * .45], [0, ust + H * .62], [W * 1.4, ust + H * .42]], [[W * .2, W * .5], [W * .1, W * .55], [W * .2, W * .45]], { bas: .9, son: .9 }); }
    if (tip === 'ayna') { uzuv([[0, y0 - W * .2], [0, y0 + H * .2]], [W * .25, W * .2], R.aksan); p = elips(0, cy, W * .95, H * .55); }
    if (tip === 'kalkan' && !arka()) { }
    parca(p, rp, W * 1.1, { parla: [-W * .5, ust + H * .25, W * .18], desen: () => {
      if (arka()) return;
      desenCiz(P.desen, [-W, ust, W, y0], R);
      if (tip === 'davul') { for (let i = 0; i < 6; i++) cizgi(yay(-W + i * W * .4, ust + H * .1, -W * .8 + i * W * .4, ust + H * .9, 0), R.aksan[2], .7); }
      if (tip === 'kitap') { dolu(cokgen([W * .7, ust, W * .9, ust, W * .9, y0, W * .7, y0]), BEYAZ); }
      if (tip === 'sandik') { cizgi(yay(-W, ust + H * .38, W, ust + H * .38, 0), R.aksan[1], 1.4); dolu(cokgen([-W * .2, ust + H * .32, W * .2, ust + H * .32, W * .2, ust + H * .55, -W * .2, ust + H * .55]), R.aksan[3]); }
      if (tip === 'kabak') for (const d of [-.5, 0, .5]) cizgi(yay(d * W, ust + H * .05, d * W * 1.1, y0 - H * .03, d * W * .3), R.ana[1], .7);
      if (tip === 'petek') for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const cx = -W * .6 + i * W * .6, cy = ust + H * (.2 + j * .3); cizgi(cokgen([cx - W * .25, cy, cx - W * .12, cy - W * .22, cx + W * .12, cy - W * .22, cx + W * .25, cy, cx + W * .12, cy + W * .22, cx - W * .12, cy + W * .22]), R.ana[0], .6); }
      if (tip === 'kure' || tip === 'ampul') dolu(elips(W * .1, ust + H * .4, W * .45, W * .5), karis(R.aksan[2], '#ffffff', .3));
      if (tip === 'ayna') dolu(elips(W * .05, cy, W * .7, H * .42), karis(R.aksan[2], '#ffffff', .55));
      if (tip === 'vida') for (let i = 0; i < 6; i++) cizgi(yay(-W * .4, ust + H * (.25 + i * .11), W * .4, ust + H * (.2 + i * .11), 0), R.ana[0], .7);
      if (tip === 'bobin') for (let i = 0; i < 7; i++) cizgi(yay(-W * .65, ust + H * (.18 + i * .1), W * .65, ust + H * (.15 + i * .1), W * .05), R.aksan[2], .9);
      if (tip === 'pusula' || tip === 'saat') { dolu(elips(0, cy, W * .75, W * .75), BEYAZ); cizgi(elips(0, cy, W * .75, W * .75), R.ana[0], .7); dolu(sivri(0, cy, -PI / 2 + .4, W * .7, W * .12), '#d83a3a'); dolu(sivri(0, cy, PI / 2 + .4, W * .6, W * .12), KONTUR); }
      if (tip === 'yanardag') { dolu(egri([-W * .5, ust + H * .02, W * .5, ust + H * .02, W * .2, ust + H * .4, -W * .1, ust + H * .25]), R.ates[2]); }
      if (tip === 'buzkup' || tip === 'kristal') cizgi(yay(-W * .5, ust + H * .2, W * .3, ust + H * .8, 0), '#ffffff', .8);
      if (tip === 'kalkan') { dolu(elips(0, ust + H * .38, W * .35, W * .35), R.aksan[2]); cizgi(yay(-W * .8, ust + H * .1, W * .8, ust + H * .1, 0), R.aksan[2], 1.2); }
    } });
    // kapak / tepe
    if (tip === 'kandil' || tip === 'mum' || tip === 'samdan') SUS.alev(-W * .05, ust + W * .1, W * .55, -PI / 2, R.ates);
    if (tip === 'demlik' || tip === 'semaver' || tip === 'kazan') parca(torna([[ust - W * .55, 0], [ust - W * .45, W * .12], [ust - W * .3, W * .15], [ust - W * .1, W * .55], [ust + W * .02, W * .6]]), R.aksan, W * .4);
    if (tip === 'kazan') for (let i = 0; i < 3; i++) parca(elips(-W * .4 + i * W * .4, ust - W * .1 - (i % 2) * W * .3, W * .25, W * .22), R.aksan, W * .2);
    if (tip === 'pil' || tip === 'robot') { uzuv([[0, ust], [0, ust - W * .8]], [W * .1, W * .1], R.aksan); parca(elips(0, ust - W * .95, W * .25, W * .25), R.aksan, W * .2); }
    if (tip === 'kule') for (let i = 0; i < 4; i++) parca(cokgen([-W * .75 + i * W * .42, ust + W * .05, -W * .75 + i * W * .42, ust - W * .35, -W * .5 + i * W * .42, ust - W * .35, -W * .5 + i * W * .42, ust + W * .05]), rp, W * .2);
    if (tip === 'yanardag') { SUS.alev(-W * .1, ust + W * .2, W * .6, -PI / 2 - .2, R.ates); SUS.alev(W * .3, ust + W * .2, W * .45, -PI / 2 + .3, R.ates); }
    if (tip === 'muska') { cizgi(yay(-W * .7, ust + H * .05, W * .7, ust + H * .05, -H * .5), R.aksan[1], .8); }
    if (tip === 'kabak') uzuv(kivrim(0, ust + W * .1, -PI / 2 - .3, W * .9, .8, 2), [W * .16, W * .13, W * .1], rampa('#5a8a3a'));
    if (tip === 'can' || tip === 'balon') { uzuv([[0, ust + W * .1], [0, ust - W * .5]], [W * .2, W * .15], R.aksan, { son: 1 }); }
    if (tip === 'balon') for (const d of [-1, 1]) cizgi(yay(d * W * .3, y0, d * W * .2, y0 + H * .35, 0), R.ana[0], .6);
    if (tip === 'kardan') { uzuv([[-W * .55, ust + H * .25], [-W * 1.2, ust + H * .32]], [W * .14, 0], rampa('#ff8a2a')); dolu(elips(0, ust + H * .52, W * .1, W * .1), KONTUR); dolu(elips(0, ust + H * .65, W * .1, W * .1), KONTUR); }
    if (P.tac) tacCiz(P.tac, 0, ust - W * .1, W * .9, R);
    if (P.boynuz) for (const d of [1, -1]) boynuz(d * W * .45, ust + W * .3, { tip: P.boynuz, uz: W * 1.1, gen: W * .2, aci: -PI / 2 - d * .45, kiv: -d * .4 }, d > 0 ? R2(R.aksan) : R.aksan);
    // yüz
    const fy = tip === 'kardan' ? ust + H * .2 : tip === 'kumsaati' ? ust + H * .22 : tip === 'gemi' ? ust + H * .55 : ['disli', 'kartanesi', 'firildak', 'ayna', 'saat', 'pusula'].includes(tip) ? cy : tip === 'kilic' ? ust + H * .45 : tip === 'miknatis' ? ust + H * .12 : ust + H * (P.yuzY ?? .42);
    yuzOn(-W * .05, fy, Math.min(W, H * .55) * (bebek ? .95 : .85), P, R);
    if (kolTip) kolCiz(-W * .8, ust + H * .5, 2.4, 3.0 - (s - 1) * .5, W * (.95 + s * .3), W * .26, kolTip, R.aksan, R);
  };

  // =====================================================================
  //  10) BALIK — balık, fok, yunus, balina, köpekbalığı, vatoz, kirpi balığı
  // =====================================================================
  PL.balik = (P, R) => {
    const s = P.asama, k = P.boy || 1, bebek = s === 1, tip = P.tip || 'balik', rp = R.ana;
    const B = (P.en ?? ara(4.2, 5.2) * (bebek ? .9 : 1 + (s - 2) * .18)) * k;
    const L = B * (P.uzunluk ?? { fok: 3.6, yunus: 4.4, balina: 4.6, kopek: 4.6, cekic: 4.6, vatoz: 2.4, kirpi: 2.2, fener: 2.8 }[tip] ?? ara(3, 3.8));
    const by = tip === 'fok' ? -B * 1.05 : -B * 1.2;
    if (tip === 'vatoz') { // yukarıdan görülen kanat-yüzgeç
      const p = egri([-L * .8, by, -L * .2, by - B * 1.1, L * .5, by - B * 2.2, L * .6, by - B * .3, L * .5, by + B * 1.6, -L * .2, by + B * .8]); parca(p, rp, B * 1.4, { desen: () => desenCiz(P.desen || 'benek', [-L * .5, by - B, L * .5, by + B], R) });
      uzuv(kivrim(L * .55, by + B * .1, .2, L * 1.1, .4, 4), [B * .3, B * .2, B * .12, B * .06, 0], R2(rp), { son: .2 });
      yuzOn(-L * .45, by - B * .1, B * .8, P, R); return;
    }
    const gsp = tip === 'fok' ? [[-L * .5, by - B * .5], [-L * .15, by], [L * .25, by + B * .2], [L * .55, by + B * .5]] : [[-L * .55, by + B * .05], [-L * .2, by - B * .05], [L * .2, by], [L * .5, by + B * .05]];
    const prof = { fok: [B * .7, B * 1.0, B * .8, B * .35], yunus: [[B * .35, B * .3], B * .95, B * .7, B * .2], balina: [[B * .95, B * .7], B * 1.1, B * .75, B * .25], kopek: [[B * .45, B * .35], B, B * .65, B * .2], cekic: [[B * .45, B * .35], B, B * .65, B * .2], kirpi: [B * .8, B * 1.15, B * .95, B * .3], fener: [[B * .9, B * 1.1], B * 1.1, B * .7, B * .2] }[tip] || [[B * .55, B * .5], B * (P.sisman ?? ara(.8, 1.05)), B * .7, B * .22];
    const kuyrukTip = P.kuyruk || { fok: 'yok', yunus: 'yuzgec', balina: 'yuzgec', kopek: 'catal', cekic: 'catal' }[tip] || sec(['catal', 'yuzgec', 'yelpaze']);
    // arka yüzgeçler
    const yz = (x, y, a, L2, w, rr) => uzuv(kivrim(x, y, a, L2, .25, 3), [w, w * .9, w * .4, 0], rr, { son: .3, desen: () => { if (!arka()) cizgi(deri(kivrim(x, y, a, L2 * .8, .25, 2), [.15, .15, .05]), rr[0], .4); } });
    if (tip === 'fok') { yz(-L * .2, by + B * .4, PI / 2 + .6, B * 1.4, B * .45, R.uzak); uzuv([[L * .5, by + B * .5], [L * .9, by + B * .3]], [B * .35, B * .25], R.uzak); }
    else yz(-L * .1, by + B * .4, PI / 2 + .9, B * 1.2, B * .4, R.uzak);
    if (kuyrukTip !== 'yok' && tip !== 'fok') kuyruk(L * .48, by + B * .05, { tip: kuyrukTip === 'catal' && (tip === 'yunus' || tip === 'balina') ? 'yuzgec' : kuyrukTip, uz: B * 1.0, gen: B * .3, aci: 0, kiv: tip === 'yunus' || tip === 'balina' ? -.3 : 0, rp2: R.aksan }, rp, R);
    const sirtYz = P.yuzgec !== 'yok' && tip !== 'fok' && tip !== 'balina';
    if (sirtYz) { const yzUz = P.yuzgec === 'uzun' ? 2.2 : 1; uzuv(tip === 'kopek' || tip === 'cekic' ? [[-L * .05, by - B * .8], [L * .15, by - B * 2.3], [L * .25, by - B * 2.1]] : [[-L * .25, by - B * .8], [L * .05, by - B * (1.4 + yzUz * .5)], [L * .35, by - B * .9]], [B * .4, B * .25, .1], R.aksan, { son: .2, desen: () => { if (!arka()) for (let i = 0; i < 3; i++) cizgi(yay(-L * .2 + i * L * .15, by - B * .8, -L * .1 + i * L * .17, by - B * (1.2 + yzUz * .4), 0), R.aksan[0], .45); } }); }
    const govde = deri(gsp, prof, { son: .8, bas: tip === 'kopek' || tip === 'yunus' ? .5 : .9, puf: tip === 'kirpi' && P.puf ? [B * .2, 1.6] : null });
    parca(govde, rp, B * 1.1, { parla: [-L * .25, by - B * .55, B * .18], desen: () => { if (!arka()) { karin(gsp, prof, R, .45); if (!['fok', 'yunus', 'balina'].includes(tip)) desenCiz(P.desen || 'pul', [-L * .4, by - B, L * .4, by + B * .4], R); else desenCiz(P.desen, [-L * .4, by - B, L * .4, by + B * .4], R); if (tip !== 'fok' && tip !== 'yunus' && tip !== 'balina') cizgi(yay(-L * .3, by - B * .5, -L * .32, by + B * .5, B * .2), R.ana[0], .7); } } });
    if (tip === 'kirpi') for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, cx = -L * .05; dolu(sivri(cx + Math.cos(a) * B * 1.05, by + Math.sin(a) * B * 1.05, a, B * (P.puf ? .8 : .45), B * .13), R.aksan[3]); }
    sirtSus(P.sirt, t => [-L * .35 + t * L * .7, by - B * .95, -PI / 2 + .3], R, B * .5, 4);
    // yakın göğüs yüzgeci
    if (tip === 'fok') { yz(-L * .3, by + B * .5, PI / 2 + .45, B * 1.5, B * .5, rp); uzuv([[L * .45, by + B * .55], [L * .85, by + B * .45], [L * 1.0, by + B * .15]], [B * .4, B * .35, B * .45], rp, { son: 1 }); }
    else yz(-L * .2, by + B * .35, PI / 2 + .55, B * 1.3, B * .42, R.aksan);
    // baş
    const hx = gsp[0][0] + B * .45, hy = gsp[0][1] - B * .05;
    if (tip === 'cekic') { uzuv([[hx - B * .4, hy - B * 1.2], [hx - B * .4, hy + B * .9]], [B * .45, B * .45], rp, { son: 1, bas: 1 }); if (!arka()) goz(hx - B * .5, hy - B * 1.25, B * .28, P.goz || 'keskin', R.iris, false, 1); }
    else if (!arka()) goz(hx, hy - B * .25, B * (bebek ? .42 : .34), P.goz || 'iri', R.iris, false, P.kizgin || 0);
    if (tip === 'fok') { // fokun başı ayrıdır
      const Q = basQ(P, R, B * .85, { burun: P.burun ?? .45, agiz: P.agiz || 'gulum' }); Q.kulak = null; basCiz(gsp[0][0] - B * .2, gsp[0][1] - B * .75, Q, R);
      if (!arka()) for (let i = 0; i < 3; i++) cizgi(yay(gsp[0][0] - B * 1.1, gsp[0][1] - B * .45, gsp[0][0] - B * 2.0, gsp[0][1] - B * (.65 - i * .25), 0), '#2a1a2a', .4);
      return;
    }
    if (!arka()) { const ag = P.agiz || (tip === 'kopek' || tip === 'fener' ? 'dis' : 'gulum'); if (ag === 'dis') { cizgi(yay(hx - B * 1.0, hy + B * .3, hx - B * .2, hy + B * .45, B * .1), KONTUR, .8); for (let i = 0; i < 4; i++) dolu(sivri(hx - B * (.9 - i * .2), hy + B * .33, PI / 2 + (i % 2 ? -.2 : .2), B * .3, B * .07), BEYAZ); } else cizgi(yay(hx - B * .95, hy + B * .25, hx - B * .55, hy + B * .35, B * .1), KONTUR, .7); }
    if (tip === 'fener') { const sp = kivrim(hx - B * .2, hy - B * 1.0, -PI / 2 - .3, B * 2.3, -1.6, 4); uzuv(sp, [B * .12, B * .1, B * .09, B * .08, B * .08], R.ana); parca(elips(sp[4][0], sp[4][1], B * .45, B * .45), R.aksan, B * .4, { duz: true, parla: [sp[4][0] - B * .1, sp[4][1] - B * .12, B * .12] }); }
    if (P.biyik) for (const d of [0, 1]) uzuv(kivrim(hx - B * .9, hy + B * .3, PI * .65 + d * .3, B * 2, -.8, 3), [B * .1, B * .08, B * .06, 0], R2(rp, d * 8), { son: .2 });
    if (P.tac) tacCiz(P.tac, hx, hy - B * .9, B * .9, R);
  };

  // =====================================================================
  //  11) YILAN — yılan, solucan, kablo, denizatı, deniz ejderi, kobra
  // =====================================================================
  PL.yilan = (P, R) => {
    const s = P.asama, k = P.boy || 1, bebek = s === 1, tip = P.tip || 'yilan', rp = R.ana;
    const B = (P.en ?? ara(2.8, 3.4) * (bebek ? 1.1 : 1 + (s - 2) * .2)) * k;
    if (tip === 'denizati') {
      const sp = [[-B * .2, -B * 9], [B * .5, -B * 6.5], [0, -B * 4], [B * .8, -B * 2], [B * 1.8, -B * 1.6], [B * 1.6, -B * .5], [B * .9, -B * .6]];
      const rr = [B * 1.0, B * 1.25, B * 1.2, B * .8, B * .45, B * .3, B * .15];
      uzuv([[B * 1.2, -B * 6.8], [B * 2.4, -B * 6.0], [B * 1.4, -B * 4.5]], [B * .4, B * .7, B * .3], R.aksan, { son: .3 });
      parca(deri(sp, rr, { son: .3, puf: [B * .12, 1.6, 'A'] }), rp, B * 1.2, { desen: () => { if (!arka()) for (let i = 0; i < 7; i++) cizgi(yay(-B * 1.2, -B * (2.6 + i * .85), B * .2, -B * (2.8 + i * .85), B * .15), R.ana[0], .5); } });
      sirtSus('tuy', t => [B * .6 + t * B * .3, -B * (8.5 - t * 4.5), -.2], R, B * .5, 5);
      const Q = basQ(P, R, B * 1.15, { burun: 1.3, burunKal: .42, agiz: 'yok', burunUc: false }); Q.kulak = null;
      basCiz(-B * .3, -B * 10, Q, R); if (P.tac) tacCiz(P.tac, -B * .3, -B * 11.1, B, R); return;
    }
    // S kıvrımlı gövde: kuyruk ucu (sağ, yerde) -> halka -> yükselen boyun -> baş
    const h = B * (P.dik ?? (bebek ? 3.5 : 5 + s));
    const sp = tip === 'solucan' ? [[B * 5, -B * .7], [B * 3, -B], [B * 1.2, -B * 1.2], [0, -h * .4], [-B * .6, -h * .8], [-B * .4, -h]]
      : [[B * 6.5, -B * .4], [B * 4.5, -B * .7], [B * 2.2, -B * 1.0], [B * .3, -B * 1.4], [-B * .6, -h * .45], [B * .2, -h * .8], [-B * .3, -h]];
    const rr = sp.map((_, i) => B * (tip === 'solucan' ? [.7, .95, 1.05, 1.1, 1.1, 1.05][i] : [.25, .7, .95, 1.0, .95, .85, .8][i]));
    if (P.kanat) kanat(B * .5, -h * .7, { tip: P.kanat, boy: h * 1.1, aci: -1.2 }, R, true);
    const seg = tip === 'tel' || tip === 'solucan';
    const govde = deri(sp, rr, { son: .9, bas: .3, n: 6 });
    parca(govde, rp, B * 1.2, { gs: .2, desen: () => {
      if (arka()) return;
      karin(sp, rr, R, .45);
      if (seg) { const pts = AN.cek.ornek(sp, 6); for (let i = 3; i < pts.length - 2; i += 3) { const p = pts[i], q = pts[i + 1], a = Math.atan2(q[1] - p[1], q[0] - p[0]) + PI / 2; cizgi(yay(p[0] + Math.cos(a) * B * 1.2, p[1] + Math.sin(a) * B * 1.2, p[0] - Math.cos(a) * B * 1.2, p[1] - Math.sin(a) * B * 1.2, 0), tip === 'tel' ? R.aksan[2] : R.ana[0], tip === 'tel' ? 1.1 : .6); } }
      else desenCiz(P.desen || 'pul', [-B * 2, -h, B * 6, 0], R);
    } });
    if (P.baslik) { const hx = -B * .3, hy = -h; parca(deri([[hx + B * .5, hy + B * 3.2], [hx + B * .6, hy + B * .8], [hx + B * .3, hy - B * .2]], [[B * 1.3, B * .8], [B * 1.9, B * 1.4], [B * .8, B * .8]], { son: .8 }), R2(rp, -4), B * 1.5, { desen: () => desenCiz('goz', [hx - B, hy, hx + B * 2, hy + B * 2], R) }); }
    sirtSus(P.sirt || (P.kulak === 'yelpaze' ? 'tuy' : null), t => { const p = AN.cek.ornek(sp, 1)[Math.min(sp.length - 1, Math.round(1 + t * (sp.length - 3)))]; return [p[0] + B * .6, p[1] - B * .8, -PI / 2 + .3]; }, R, B * .6, 5);
    const hr = B * (P.basOran ?? (bebek ? 1.4 : 1.2));
    if (tip === 'solucan') { // ağız açıklığı dişlerle çevrili
      const hx = sp[5][0], hy = sp[5][1] - B * .6;
      parca(elips(hx - B * .2, hy, B * 1.25, B * .8, -.5), R.aksan, B, { duz: true });
      if (!arka()) { dolu(elips(hx - B * .25, hy + B * .05, B * .8, B * .45, -.5), '#3a1020'); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2, x = hx - B * .25 + Math.cos(a) * B * .75, y = hy + B * .05 + Math.sin(a) * B * .42; dolu(sivri(x, y, a + PI, B * .35, B * .08), BEYAZ); } goz(hx + B * .6, hy + B * .9, B * .32, P.goz || 'iri', R.iris); }
      return;
    }
    const Q = basQ(P, R, hr, { burun: P.burun ?? (tip === 'tel' ? .5 : bebek ? .45 : .85), burunKal: .6, agiz: P.agiz || (s === 3 ? 'dis' : 'gulum') });
    if (tip === 'tel') Q.tepe = (x, y, r) => { for (const d of [-.25, .25]) uzuv([[x - r * .2 + d * r, y + r * .3], [x - r * .3 + d * r, y - r * .5]], [r * .12, r * .12], rampa('#d8c070')); };
    if (P.biyik) for (const d of [0, 1]) uzuv(kivrim(-B * 1.5, -h + hr * .5, PI * .7 + d * .35, hr * 3, -1.2, 4), [hr * .1, hr * .08, hr * .06, hr * .04, 0], R2(R.aksan, d * 8), { son: .2 });
    basCiz(-B * .45, -h - hr * .2, Q, R);
    if (P.tac) tacCiz(P.tac, -B * .45, -h - hr * 1.1, hr, R);
  };

  // =====================================================================
  //  12) SALYANGOZ / AMONİT
  // =====================================================================
  PL.salyangoz = (P, R) => {
    const s = P.asama, k = P.boy || 1, bebek = s === 1, rp = R.ana, B = (P.en ?? ara(3.2, 3.8) * (bebek ? 1 : 1 + (s - 2) * .2)) * k;
    const sp = [[-B * 3.2, -B * 1.4], [-B * 1.5, -B * .75], [B * 1, -B * .6], [B * 3.6, -B * .35]];
    parca(deri(sp, [[B * 1.1, B * .9], [B * .8, B * .7], [B * .7, B * .6], [.1, .1]], { son: .3, bas: .9 }), rp, B, { desen: () => karin(sp, [B, B * .7, B * .6, .1], R, .4) });
    // sarmal kabuk
    const cx = B * .7, cy = -B * 3.2, Rk = B * (2.4 + (s - 1) * .3);
    const spir = []; for (let i = 0; i <= 14; i++) { const a = -PI * .5 + i * .52, r = Rk * (1 - i * .058); spir.push([cx + Math.cos(a) * r * .55, cy + Math.sin(a) * r * .55]); }
    parca(elips(cx, cy, Rk, Rk * .95), R.aksan, Rk, { parla: [cx - Rk * .4, cy - Rk * .5, Rk * .14], desen: () => { if (!arka()) cizgi(deri(spir, spir.map((_, i) => .4 + (14 - i) * .02)), R.aksan[0], .9); desenCiz(P.desen, [cx - Rk, cy - Rk, cx + Rk, cy + Rk], R); } });
    if (P.tac) tacCiz(P.tac, cx, cy - Rk, Rk * .7, R);
    if (s === 2) for (let i = 0; i < 3; i++) SUS.yaprak(cx - Rk * .4 + i * Rk * .4, cy - Rk * .9, B * .6, -PI / 2 + (i - 1) * .7, R.bitki);
    for (const [d, yk] of [[.35, false], [0, true]]) { const e = kivrim(-B * 3.3 + d * B, -B * 2.0, -PI / 2 - .45 - d * .5, B * 2.1, .2, 2); uzuv(e, [B * .25, B * .2, B * .18], yk ? rp : R2(rp), { r: B * .2 }); if (!arka()) { parca(elips(e[2][0], e[2][1], B * .38, B * .38), yk ? rp : R2(rp), B * .3); goz(e[2][0] - B * .05, e[2][1], B * .3, P.goz || 'iri', R.iris, !yk); } }
    if (!arka()) cizgi(yay(-B * 4.1, -B * 1.15, -B * 3.4, -B * .95, B * .2), KONTUR, .7);
  };

  // =====================================================================
  //  13) BALÇIK — biçimsiz, damlayan sümüksü gövde
  // =====================================================================
  PL.balcik = (P, R) => {
    const s = P.asama, k = P.boy || 1, bebek = s === 1, rp = R.ana, B = (P.en ?? ara(4.5, 5.2) * (bebek ? .95 : 1 + (s - 2) * .25)) * k;
    const H = B * (bebek ? 1.6 : 2 + (s - 2) * .5);
    if (P.kol) for (const [x, a, yk] of [[B * .9, .3, false], [-B * .8, PI - .4, true]]) uzuv(kivrim(x, -H * .55, a - .8, B * (1.6 + s * .3), (a > 1 ? 1 : -1) * 1.0, 3), [B * .6, B * .45, B * .35, B * .42], yk ? rp : R.uzak, { son: 1 });
    const sp = [[-B * 1.5, -B * .45], [-B * .6, -H * .55], [B * .3, -H * .95], [B * .9, -H * .6], [B * 1.6, -B * .4]];
    const p = deri(sp, [B * .45, B * .95, B * .75, B * .9, B * .4], { dalga: [B * .12, 1.7], son: .8, bas: .8, n: 6 });
    parca(p, rp, B * 1.2, { gs: .18, parla: [-B * .3, -H * .9, B * .25], desen: () => { if (!arka()) { for (const [x, y, r] of [[B * .5, -H * .35, .25], [-B * .7, -H * .25, .18], [B * 1.0, -H * .7, .15]]) dolu(elips(x, y, B * r, B * r), R.ana[3]); desenCiz(P.desen, [-B, -H, B, 0], R); } } });
    // damlalar
    for (const [x, L] of [[-B * .9, .7], [B * .6, 1.0], [B * 1.3, .5]]) uzuv([[x, -B * .3], [x + B * .05, L * B * .4]], [B * .25, B * .3], rp, { son: 1 });
    dolu(egri([-B * 2.2, -B * .05, B * 2.3, -B * .05, B * 1.8, B * .25, -B * 1.9, B * .25]), R.ana[1]);
    if (s === 3 || P.dev) for (let i = 0; i < 3; i++) SUS.kristal(-B * .8 + i * B * .7, -H * (.9 + (i === 1 ? .2 : 0)), B * .35, -PI / 2 + (i - 1) * .4, R.aksan);
    yuzOn(-B * .4, -H * .55, B * (bebek ? 1.15 : 1.0), P, R);
  };

  // =====================================================================
  //  14) AHTAPOT — ahtapot, kalamar, denizanası, çok gözlü
  // =====================================================================
  PL.ahtapot = (P, R) => {
    const s = P.asama, k = P.boy || 1, bebek = s === 1, tip = P.tip || 'ahtapot', rp = R.ana;
    const B = (P.en ?? ara(4.5, 5.3) * (bebek ? .9 : 1 + (s - 2) * .2)) * k, top = -B * (bebek ? 4.5 : 5.5 + s);
    const kol = (i, n, yk) => { const t = (i + .5) / n, x = -B * .9 + t * B * 1.8, a = PI / 2 + (t - .5) * 1.8, L = B * (tip === 'medusa' ? 4 : 3) * (1 + (s - 1) * .2); const sp = kivrim(x, top + B * 2.4, a, L, (t - .5) * 3.4 + (yk ? .5 : -.5), 6); uzuv(sp, tip === 'medusa' ? sp.map((_, j) => B * .22 * (1 - j / 7)) : sp.map((_, j) => B * .5 * (1 - j / 7)), yk ? rp : R2(rp), { son: .3, dalga: tip === 'medusa' ? [B * .08, 1.6] : null, desen: () => { if (!arka() && yk && tip !== 'medusa') for (let j = 1; j < 6; j += 2) dolu(elips(sp[j][0] - B * .15, sp[j][1], B * .14, B * .14), R.karin[2]); } }); };
    const n = tip === 'kalamar' ? 6 : 6;
    for (let i = 0; i < n; i += 2) kol(i, n, false);
    if (tip === 'medusa') {
      parca(torna([[top, 0], [top + B * .2, B * 1.2], [top + B * 1.1, B * 2.0], [top + B * 2.4, B * 2.15], [top + B * 2.6, B * 1.6]]), rp, B * 2, { gs: .15, parla: [-B * .8, top + B * .7, B * .25] });
      uzuv([[-B * 1.9, top + B * 2.5], [0, top + B * 2.9], [B * 1.9, top + B * 2.5]], [B * .3, B * .4, B * .3], R.aksan, { dalga: [B * .1, 2.4] });
      for (let i = 0; i < 3; i++) uzuv(kivrim(-B * .6 + i * B * .6, top + B * 2.8, PI / 2, B * 3.5, (i - 1) * .8, 5), [B * .45, B * .5, B * .4, B * .3, B * .2, .05], R2(R.aksan, 8), { puf: [B * .15, 1.8, 'iki'], son: .3 });
      if (P.tac) tacCiz(P.tac, 0, top + B * .1, B * 1.1, R);
      yuzOn(0, top + B * 1.5, B * 1.3, P, R); return;
    }
    // manto (başlık)
    const mUz = tip === 'kalamar' ? B * 4.5 : B * 2.6;
    const msp = [[-B * .1, top + B * 2.6], [-B * .2, top + B * 1.6], [B * .2, top + B * 2.6 - mUz * .9], [B * .6, top + B * 2.6 - mUz * 1.15]];
    if (tip === 'kalamar') for (const d of [-1, 1]) uzuv([[B * .3, top + B * 2.6 - mUz * .9], [B * .3 + d * B * 1.6, top + B * 2.6 - mUz * .7]], [B * .7, .1], d > 0 ? R2(R.aksan) : R.aksan, { son: .2 });
    parca(deri(msp, [B * 1.25, B * 1.5, B * 1.25, B * .5], { son: .8 }), rp, B * 1.5, { parla: [-B * .6, top + B * 2.4 - mUz * .7, B * .22], desen: () => desenCiz(P.desen || 'benek', [-B, top + B * 2.6 - mUz, B, top + B * 2.4], R) });
    for (let i = 1; i < n; i += 2) kol(i, n, true);
    if (P.gozSayi >= 3) { if (!arka()) for (let i = 0; i < P.gozSayi; i++) { const a = -PI * .8 + i / (P.gozSayi - 1) * PI * .6; goz(Math.cos(a) * B * .9, top + B * 1.8 + Math.sin(a) * B * .9, B * .32, P.goz || 'iri', R.iris); } }
    else yuzOn(-B * .3, top + B * 1.8, B * 1.25, P, R);
    if (P.tac) tacCiz(P.tac, B * .4, top + B * 2.6 - mUz * 1.25, B, R);
  };
})();
