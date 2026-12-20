"use strict";
// =====================================================================
//  v19 — OTTOMON ANATOMİ MOTORU
//  Daire/üçgen yığını yerine "deri geçirilmiş omurga": her gövde, kuyruk,
//  bacak, kulak ve boynuz; kıvrılan bir omurga ile o omurga boyunca değişen
//  kalınlıklardan tek parça organik bir siluet olarak üretilir.
//  Yaratıklar 3/4 yandan (yüz sola) çizilir; 12 ayrı iskelet planı vardır.
//  Kulak/boynuz/kuyruk/el-ayak biçimleri sürekli parametrelerle (tohumdan)
//  üretildiği için iki Ottomon'un parçası aynı çıkmaz.
// =====================================================================
const AN = {};
(function () {
  if (typeof TS === 'undefined') return;
  const { yumurta, elips, cokgen, egri, sivri } = TS.yol;
  const parca = TS.parca, goz = TS.goz, rampa = TS.rampa, karis = TS.karis, ton = TS.ton;
  const dolu = (p, c) => TS.dolu(p, c), cizgi = (p, c, lw) => TS.cizgi(p, c, lw), yay = (...a) => TS.yayYol(...a);
  const SUS = TS.sus, PI = Math.PI, KONTUR = '#1c1428', BEYAZ = '#fbf8ff';
  const G = () => TS.ctx(), arka = () => TS.arkaMi();

  // ---------------- tohumlu rastgele ----------------
  let _t = 1;
  const rnd = () => { _t = (_t * 16807) % 2147483647; return (_t - 1) / 2147483646; };
  const ara = (a, b) => a + rnd() * (b - a);
  const sec = l => l[Math.floor(rnd() * l.length)];

  // ---------------- omurga örnekleme ----------------
  function ornek(sp, n) {
    if (sp.length < 2) return sp.slice();
    const P = i => sp[Math.max(0, Math.min(sp.length - 1, i))], out = [];
    for (let i = 0; i < sp.length - 1; i++) {
      const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t, f = j => .5 * (2 * b[j] + (-a[j] + c[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (-a[j] + 3 * b[j] - 3 * c[j] + d[j]) * t3);
        out.push([f(0), f(1)]);
      }
    }
    out.push(sp[sp.length - 1]); return out;
  }
  // deri: omurga noktaları + her noktada yarıçap (sayı ya da [A yanı, B yanı]).
  // A yanı, ilerleme yönünün solu: sağa giden omurgada üst, aşağı giden omurgada sağ.
  function deri(sp, rr, o = {}) {
    const n = o.n || 5, pts = ornek(sp, n), N = pts.length;
    const AR = x => Array.isArray(x) ? x : [x, x];
    const R = i => { const f = i / n, a = Math.min(rr.length - 1, Math.floor(f)), b = Math.min(rr.length - 1, a + 1), t = f - Math.floor(f), qa = AR(rr[a]), qb = AR(rr[b]); return [qa[0] + (qb[0] - qa[0]) * t, qa[1] + (qb[1] - qa[1]) * t]; };
    const sA = [], sB = [];
    for (let i = 0; i < N; i++) {
      const p = pts[i], a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)];
      let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      let [ra, rb] = R(i);
      if (o.puf) { const [amp, fr, yan] = o.puf, k = Math.pow(Math.abs(Math.sin(i * fr + (o.faz || 0))), .7), m = Math.min(1, i / 2, (N - 1 - i) / 2); if (yan !== 'B') ra += amp * k * m; if (yan !== 'A') rb += amp * k * m; }
      if (o.dalga) { const [amp, fr] = o.dalga, k = Math.sin(i * fr); ra += amp * k; rb -= amp * k * .5; }
      sA.push([p[0] + ty * ra, p[1] - tx * ra]); sB.push([p[0] - ty * rb, p[1] + tx * rb]);
    }
    const cap = (i, j, s) => { const p = pts[i], q = pts[j]; let tx = p[0] - q[0], ty = p[1] - q[1]; const l = Math.hypot(tx, ty) || 1; const [ra, rb] = R(i), r = (ra + rb) / 2; return r < .05 ? null : [p[0] + tx / l * r * s + ty / l * (ra - rb) * .5, p[1] + ty / l * r * s - tx / l * (ra - rb) * .5]; };
    const c0 = cap(0, 1, o.bas ?? .85), c1 = cap(N - 1, N - 2, o.son ?? .85), flat = [];
    if (c0) flat.push(...c0);
    for (const p of sA) flat.push(...p);
    if (c1) flat.push(...c1);
    for (let i = sB.length - 1; i >= 0; i--) flat.push(...sB[i]);
    return o.kose ? cokgen(flat) : egri(flat);
  }
  // simetrik döndürme profili (vazo, çan, kazan...): [[y, yarıçap], ...] üstten alta
  function torna(prof, cx = 0, o = {}) {
    const pts = [];
    for (const [y, r] of prof) pts.push(cx + r, y);
    for (let i = prof.length - 1; i >= 0; i--) if (prof[i][1] > .01) pts.push(cx - prof[i][1], prof[i][0]);
    return o.kose ? cokgen(pts) : egri(pts);
  }
  // açı/uzunluk zinciri: başlangıç + [açı, uzunluk] adımları -> nokta listesi
  function zincir(x, y, adim) { const p = [[x, y]]; let a = 0; for (const [aa, l] of adim) { a = aa; x += Math.cos(a) * l; y += Math.sin(a) * l; p.push([x, y]); } return p; }
  // eğrilen omurga: kök, başlangıç açısı, uzunluk, kıvrım (toplam dönüş), parça sayısı
  function kivrim(x, y, a, L, kiv, n = 5, spiral = 0) {
    const p = [[x, y]]; let s = L / n;
    for (let i = 0; i < n; i++) { a += kiv / n * (1 + spiral * i); x += Math.cos(a) * s; y += Math.sin(a) * s; s *= (1 - spiral * .5); p.push([x, y]); }
    return p;
  }
  const mx = rr => Math.max(...rr.map(r => Array.isArray(r) ? Math.max(...r) : r));
  // çiz: omurga+yarıçap -> gölgeli parça
  function uzuv(sp, rr, rp, o = {}) { const p = deri(sp, rr, o); parca(p, rp, o.r || mx(rr) * 1.2, o); return p; }

  // ---------------- el / ayak uçları ----------------
  // (x,y): bileğin altı, yon: -1 sol
  function ayakUcu(tip, x, y, k, rp, R, yon = -1) {
    switch (tip) {
      case 'toynak': { const p = cokgen([x - k * 1.15, 0, x + k * 1.05, 0, x + k * .85, -k * 1.2, x - k * .9, -k * 1.25]); parca(p, rampa(R.toynak || '#4a3a3a'), k, { gs: .3 }); return; }
      case 'pence': uzuv([[x - yon * k * .5, -k * .6], [x + yon * k * .9, -k * .4]], [k * 1.05, k * .8], rp, { son: 1.1 }); for (let i = 0; i < 3; i++) dolu(sivri(x + yon * k * (1.2 + i * .05), -k * (.2 + i * .32), PI / 2 + yon * -.9 + i * .25, k * .75, k * .2, -yon * .3), BEYAZ); return;
      case 'tirnak': { // kuş ayağı: öne üç, arkaya bir parmak + tırnak
        for (const d of [-.35, 0, .3, PI - .2]) { const b = PI + d, L = d > 3 ? k * .9 : k * 1.6, ex = x + Math.cos(b) * L, ey = -k * .25 + Math.sin(b) * L * .25; uzuv([[x, -k * .3], [ex, Math.min(-k * .12, ey)]], [k * .34, k * .18], rp, { son: .4, r: k * .4 }); dolu(sivri(ex, Math.min(-k * .12, ey), b + .7, k * .5, k * .13, .3), R.tirnak || '#2a2030'); }
        return;
      }
      case 'perde': { const p = egri([x + k * .5, -k * .9, x - k * .4, -k * .7, x - k * 1.9, -k * .2, x - k * 1.6, 0, x - k * 1.0, -k * .15, x - k * .6, 0, x + k * .7, 0]); parca(p, rp, k, { gs: .25 }); return; }
      case 'sivri': uzuv([[x, -k * .1], [x + yon * k * .6, 0]], [k * .5, .1], rp, { son: .2 }); return;
      case 'kok': for (const a of [-.4, .3]) uzuv(kivrim(x, -k * .3, PI / 2 + a * 2.2, k * 2.2, a * 1.2, 3), [k * .55, k * .3, .05], rp, { son: .3 }); return;
      default: { // pati: yumuşak pati, parmak çizgili
        const p = deri([[x - yon * k * .7, -k * .75], [x + yon * k * .3, -k * .7], [x + yon * k * 1.0, -k * .55]], [[k * .85, k * .75], [k * .9, k * .7], [k * .75, k * .55]], { son: 1, bas: .7 });
        parca(p, rp, k, { gs: .25 });
        if (!arka()) for (const d of [.45, .85]) cizgi(yay(x + yon * k * d, -k * .02, x + yon * k * (d - .05), -k * .55, 0), rp[0], .5);
      }
    }
  }
  function elUcu(tip, x, y, a, k, rp, R) {
    const ca = Math.cos(a), sa = Math.sin(a);
    switch (tip) {
      case 'yumruk': uzuv([[x - ca * k * .3, y - sa * k * .3], [x + ca * k * .9, y + sa * k * .9]], [[k * 1.2, k * 1.1], [k * 1.15, k]], R.aksan2 || rp, { son: 1 }); if (!arka()) for (let i = 0; i < 3; i++) cizgi(yay(x + ca * k * .9 - sa * k * (i - 1) * .55, y + sa * k * .9 + ca * k * (i - 1) * .55, x + ca * k * .2 - sa * k * (i - 1) * .6, y + sa * k * .2 + ca * k * (i - 1) * .6, 0), rp[0], .5); return;
      case 'kiskac': { for (const s of [-1, 1]) uzuv(kivrim(x, y, a + s * .45, k * 2.4, -s * .9, 3), [[k * .95, k * .8], [k * .8, k * .6], .1], R.aksan, { son: .2, r: k }); return; }
      case 'kilic': uzuv([[x, y], [x + ca * k * 4.5, y + sa * k * 4.5]], [[k * .55, k * .25], 0], rampa('#d8e0f0'), { r: k * .6, gs: .4, is: .35 }); return;
      case 'kurek': { const p = egri([x - sa * k, y + ca * k, x + ca * k * 1.6 - sa * k * 1.4, y + sa * k * 1.6 + ca * k * 1.4, x + ca * k * 2.2, y + sa * k * 2.2, x + ca * k * 1.6 + sa * k * 1.4, y + sa * k * 1.6 - ca * k * 1.4, x + sa * k, y - ca * k]); parca(p, rp, k * 1.3); for (let i = -1; i <= 1; i++) dolu(sivri(x + ca * k * 2 + sa * i * k * .7, y + sa * k * 2 - ca * i * k * .7, a + i * .2, k * .9, k * .22), BEYAZ); return; }
      case 'yaprak': SUS.yaprak(x, y, k * 1.4, a, R.bitki); return;
      case 'alev': SUS.alev(x, y, k * 1.2, a, R.ates); return;
      case 'perde': { const p = egri([x, y, x + ca * k * 1.2 - sa * k * 1.4, y + sa * k * 1.2 + ca * k * 1.4, x + ca * k * 2.1 - sa * k * .4, y + sa * k * 2.1 + ca * k * .4, x + ca * k * 2.0 + sa * k * .8, y + sa * k * 2.0 - ca * k * .8, x + ca * k * .9 + sa * k * 1.2, y + sa * k * .9 - ca * k * 1.2]); parca(p, rp, k); return; }
      case 'dokunac': uzuv(kivrim(x, y, a, k * 3.2, 2.4, 5), [k * .7, k * .55, k * .4, k * .25, .05], rp, { son: .3 }); return;
      default: { // pence/el: avuç + 3 parmak (her biri kendi açısıyla)
        uzuv([[x - ca * k * .2, y - sa * k * .2], [x + ca * k * .7, y + sa * k * .7]], [[k * .95, k * .85], [k * .85, k * .7]], rp, { son: .9 });
        for (const d of [-.55, 0, .5]) { const b = a + d, px = x + ca * k * .8, py = y + sa * k * .8; uzuv([[px, py], [px + Math.cos(b) * k * 1.1, py + Math.sin(b) * k * 1.1]], [k * .36, k * .22], rp, { son: .7, r: k * .4 }); if (tip === 'pence') dolu(sivri(px + Math.cos(b) * k * 1.1, py + Math.sin(b) * k * 1.1, b + .3, k * .7, k * .16, .25), BEYAZ); }
      }
    }
  }

  // ---------------- kulak ----------------
  // Q: { tip, uz, gen, aci, kiv } — her biri tohumla hafifçe kaydırılır
  function kulak(x, y, Q, rp, ic, uzak) {
    const { tip } = Q, L = Q.uz, w = Q.gen, a = Q.aci, kv = Q.kiv;
    const r2 = uzak ? R2(rp) : rp;
    const icCiz = (sp, rr) => { if (!arka() && !uzak && ic) { const p = deri(sp, rr.map(r => (Array.isArray(r) ? r[0] : r) * .5), { bas: .3, son: .6 }); dolu(p, ic[2]); } };
    switch (tip) {
      case 'yok': return;
      case 'yelpaze': { // kaburgalı yüzgeç kulak
        const n = 4, pts = [x, y + w * .5];
        for (let i = 0; i <= n; i++) { const b = a - .7 + i * 1.4 / n, l = L * (.75 + .25 * Math.sin(i / n * PI)); pts.push(x + Math.cos(b) * l, y + Math.sin(b) * l); if (i < n) { const b2 = b + .7 / n; pts.push(x + Math.cos(b2) * l * .72, y + Math.sin(b2) * l * .72); } }
        pts.push(x + w * .4, y); const p = cokgen(pts); parca(p, r2, L * .4, { gs: .25 });
        if (!arka()) for (let i = 1; i < n; i++) { const b = a - .7 + i * 1.4 / n; cizgi(yay(x, y, x + Math.cos(b) * L * .8, y + Math.sin(b) * L * .8, 0), r2[0], .5); } return;
      }
      case 'tuy': { for (let i = 0; i < 3; i++) uzuv(kivrim(x + i * w * .3, y, a + i * .25, L * (1 - i * .18), kv + .4, 3), [w * .4, w * .35, 0], i === 1 && !uzak ? (Q.ak || r2) : r2, { son: .2 }); return; }
      case 'yaprak': { const sp = kivrim(x, y, a, L, kv, 4); uzuv(sp, [w * .3, w, w * .8, 0], r2, { bas: .4, son: .2 }); if (!arka()) cizgi(deri(sp, [.1, .2, .1, 0]), r2[0], .4); return; }
      case 'kesik': { const sp = kivrim(x, y, a, L, kv, 4); uzuv(sp, [w, w * .95, w * .7, w * .5], r2, { son: .5 }); icCiz(sp, [w, w * .9, w * .6, 0]); return; }
      default: {
        // sivri / yuvarlak / uzun / sarkik / kivrik / puskul / genis
        const prof = { sivri: [1, .95, .55, 0], yuvarlak: [.75, 1, .95, .5], uzun: [.6, .9, .95, .75, .35], sarkik: [.8, 1, .95, .7], kivrik: [1, .85, .5, .25, .05], puskul: [1, .9, .5, 0], genis: [1.1, 1.25, 1, .4] }[tip] || [1, .9, .5, 0];
        const n = prof.length - 1, sp = kivrim(x, y, a, L, kv, n, tip === 'kivrik' ? .25 : 0);
        const rr = prof.map(k => w * k);
        uzuv(sp, rr, r2, { son: tip === 'yuvarlak' || tip === 'uzun' || tip === 'sarkik' ? 1 : .4, bas: .3 });
        icCiz(sp, rr);
        if (tip === 'puskul') { const e = sp[n]; for (const d of [-.35, 0, .35]) uzuv([[e[0], e[1]], [e[0] + Math.cos(a + kv + d) * L * .35, e[1] + Math.sin(a + kv + d) * L * .35]], [w * .18, 0], R2(r2, -10), { son: .1 }); }
      }
    }
  }
  const R2 = (rp, d = -12) => rampa(ton(rp[2], 6, -4, d));

  // ---------------- boynuz ----------------
  function boynuz(x, y, Q, rp) {
    const { tip, uz: L, gen: w, aci: a, kiv } = Q;
    const halka = (sp, rr) => { if (arka()) return; for (let i = 1; i < sp.length - 1; i++) { const p = sp[i], q = sp[i + 1], d = Math.atan2(q[1] - p[1], q[0] - p[0]) + PI / 2, r = rr[i] * .9; cizgi(yay(p[0] + Math.cos(d) * r, p[1] + Math.sin(d) * r, p[0] - Math.cos(d) * r, p[1] - Math.sin(d) * r, 0), rp[0], .45); } };
    switch (tip) {
      case 'koc': { const sp = kivrim(x, y, a, L * 1.6, kiv * 3.2, 9, .02), rr = sp.map((_, i) => w * (1.15 - i * .09)); uzuv(sp, rr, rp, { son: .6 }); halka(sp, rr); return; }
      case 'geyik': {
        const sp = kivrim(x, y, a, L * 1.4, kiv, 4); uzuv(sp, [w * .7, w * .6, w * .45, w * .3, 0], rp, { son: .2 });
        for (let i = 1; i <= 3; i++) { const p = sp[i], b = a + kiv * i / 4 + (i % 2 ? -.9 : .8); uzuv(kivrim(p[0], p[1], b, L * (.75 - i * .1), (i % 2 ? .3 : -.3), 2), [w * .4, w * .25, 0], rp, { son: .2 }); }
        return;
      }
      case 'tac': for (let i = 0; i < 3; i++) uzuv(kivrim(x + i * w * .9, y + i * w * .2, a + i * .35, L * (.8 - i * .2), kiv, 3), [w * .6, w * .35, 0], rp, { son: .2 }); return;
      case 'matkap': { const sp = [[x, y], [x + Math.cos(a) * L * 1.2, y + Math.sin(a) * L * 1.2]], rr = [w * 1.1, 0]; uzuv(sp, rr, rp, { gs: .35 }); if (!arka()) for (let i = 1; i < 5; i++) { const t = i / 5, px = x + Math.cos(a) * L * 1.2 * t, py = y + Math.sin(a) * L * 1.2 * t, r = w * 1.1 * (1 - t); cizgi(yay(px - Math.sin(a) * r, py + Math.cos(a) * r, px + Math.sin(a) * r + Math.cos(a) * r * .6, py - Math.cos(a) * r + Math.sin(a) * r * .6, 0), rp[0], .5); } return; }
      case 'kristal': SUS.kristal(x, y, L * .45, a, rp); SUS.kristal(x + w, y + w * .3, L * .28, a + .5, rp); return;
      default: { // duz / yay / kanca
        const n = 4, sp = kivrim(x, y, a, L, tip === 'kanca' ? kiv * 2 : kiv, n, tip === 'kanca' ? .15 : 0), rr = sp.map((_, i) => w * (1 - i / n) ** .8);
        uzuv(sp, rr, rp, { son: .2, gs: .3 }); halka(sp, rr);
      }
    }
  }

  // ---------------- kuyruk ----------------
  function kuyruk(x, y, Q, rp, R) {
    const { tip, uz: L, gen: w, aci: a, kiv } = Q;
    switch (tip) {
      case 'yok': return;
      case 'puf': { const sp = kivrim(x, y, a, L, kiv, 5); uzuv(sp, [w * .7, w * 1.4, w * 1.8, w * 1.6, w * 1.1, .2], Q.rp2 || rp, { puf: [w * .45, 1.3, 'iki'], son: .5, r: w * 1.6 }); if (Q.uc) { const e = sp[5]; uzuv(kivrim(e[0] - Math.cos(a + kiv) * w * 1.5, e[1] - Math.sin(a + kiv) * w * 1.5, a + kiv, w * 2, .4, 2), [w * 1.1, w * .9, .1], rampa(Q.uc), { puf: [w * .3, 1.4, 'iki'], son: .5 }); } return; }
      case 'alevpuf': { // kabarık alev kuyruk: kızıl gövde, uçlara doğru sarı alev dilleri
        const sp = kivrim(x, y, a, L, kiv, 5);
        uzuv(sp, [w * .7, w * 1.4, w * 1.9, w * 1.8, w * 1.3, .2], R.ates, { puf: [w * .5, 1.5, 'iki'], son: .4, r: w * 1.7 });
        for (let i = 2; i <= 5; i++) { const p = sp[i], q = sp[Math.max(0, i - 1)], d = Math.atan2(p[1] - q[1], p[0] - q[0]); SUS.alev(p[0], p[1], w * (.7 + i * .14), d - .5 - (i % 2) * .5, rampa('#ffc23a')); }
        const e = sp[5]; SUS.alev(e[0], e[1], w * 1.5, a + kiv - .3, rampa('#ffe070'));
        return;
      }
      case 'yelpaze': { const n = 5; for (let i = 0; i < n; i++) { const b = a + kiv - .55 + i * 1.1 / (n - 1); uzuv(kivrim(x, y, b, L * (1 - Math.abs(i - 2) * .08), .15, 3), [w * .4, w * .65, w * .5, .05], i % 2 ? (Q.rp2 || rp) : rp, { son: .3 }); } return; }
      case 'yuzgec': case 'catal': {
        const sp = kivrim(x, y, a, L, kiv, 4); uzuv(sp, [w, w * .8, w * .55, w * .35, w * .3], rp, { son: .5 });
        const e = sp[4], b = a + kiv;
        for (const s of [-1, 1]) uzuv(kivrim(e[0], e[1], b + s * (tip === 'catal' ? .65 : 1.05), L * (tip === 'catal' ? .7 : .45), -s * .5, 3), [w * .45, w * .5, w * .25, 0], Q.rp2 || rp, { son: .2 });
        return;
      }
      default: {
        // ince / kalin / alev / yaprak / top / diken / kivrik / puskul / zincir / kristal / simsek
        const kal = tip === 'kalin' ? 1.4 : tip === 'ince' || tip === 'puskul' ? .55 : 1;
        const n = 6, sp = kivrim(x, y, a, L, tip === 'kivrik' ? kiv * 2.2 : kiv, n, tip === 'kivrik' ? .18 : 0);
        const rr = sp.map((_, i) => w * kal * (1 - i / n * (tip === 'top' ? .55 : .92)));
        if (tip === 'zincir') { for (let i = 0; i < n; i++) uzuv([sp[i], sp[i + 1]], [rr[i] * .9, rr[i + 1] * .9], i % 2 ? rp : R.uzak, { son: .9, bas: .9 }); }
        else uzuv(sp, rr, rp, { son: tip === 'top' ? 1 : .3, desen: tip === 'kalin' ? null : Q.halka ? () => { for (let i = 1; i < n; i += 2) dolu(deri([sp[i], sp[i + 1]], [rr[i] * 1.2, rr[i + 1] * 1.2], { bas: 0, son: 0 }), Q.halka); } : null });
        const e = sp[n], b = Math.atan2(sp[n][1] - sp[n - 1][1], sp[n][0] - sp[n - 1][0]);
        if (tip === 'alev') SUS.alev(e[0], e[1], w * 1.3, b - .4, R.ates);
        if (tip === 'yaprak') SUS.yaprak(e[0], e[1], w * 1.3, b, R.bitki);
        if (tip === 'kristal') SUS.kristal(e[0], e[1], w * .9, b, R.aksan);
        if (tip === 'simsek') SUS.simsek(e[0], e[1], w * 1.4, b - .5, R.aksan);
        if (tip === 'top') { uzuv([[e[0] - Math.cos(b) * w, e[1] - Math.sin(b) * w], [e[0] + Math.cos(b) * w, e[1] + Math.sin(b) * w]], [w * 1.25, w * 1.1], R.aksan, { son: 1, bas: 1 }); for (let i = 0; i < 4; i++) { const d = b + (i - 1.5) * .9; dolu(sivri(e[0] + Math.cos(d) * w * 1.1, e[1] + Math.sin(d) * w * 1.1, d, w * .8, w * .3), R.aksan[3]); } }
        if (tip === 'puskul') uzuv([[e[0] - Math.cos(b) * w * .4, e[1] - Math.sin(b) * w * .4], [e[0] + Math.cos(b) * w * 1.6, e[1] + Math.sin(b) * w * 1.6]], [w * .7, w * 1.0, .1], Q.rp2 || R.yele, { puf: [w * .35, 1.5, 'iki'], son: .4 });
        if (tip === 'diken') for (let i = 1; i < n; i++) { const p = sp[i], d = Math.atan2(sp[i + 1][1] - p[1], sp[i + 1][0] - p[0]) - PI / 2; dolu(sivri(p[0] + Math.cos(d) * rr[i] * .8, p[1] + Math.sin(d) * rr[i] * .8, d + .3, rr[i] * 1.4, rr[i] * .45), R.aksan[2]); }
      }
    }
  }

  // ---------------- profilden baş ----------------
  // Baş, burun ucundan kafatası arkasına giden bir omurgadan çizilir.
  // Q: { r, burun (0..1.6 baş yarıçapı cinsinden), burunKal, alin, cene, gaga, hortum, kulak:{...}, boynuz:{...}, goz, gozK, agiz, kizgin, sayi }
  function basCiz(hx, hy, Q, R) {
    if (TS.basKayit) TS.basKayit(hx, hy, Q.r, Q);
    const r = Q.r, sn = Q.burun ?? .5, bk = Q.burunKal ?? .62, alin = Q.alin ?? 1, cene = Q.cene ?? .9;
    const tipX = hx - r * .5 - sn * r, tipY = hy + r * (.18 + sn * .08) + (Q.burunEgim || 0) * r;
    const rp = Q.rp || R.ana;
    // uzaktaki kulak/boynuz
    if (Q.kulak) kulak(hx - r * .15 + (Q.kulakX || 0) * r, hy - r * .78, Object.assign({}, Q.kulak, { aci: Q.kulak.aci - .25 }), rp, R.ic, true);
    if (Q.boynuz) boynuz(hx - r * .25, hy - r * .7, Object.assign({}, Q.boynuz, { aci: Q.boynuz.aci - .2, uz: Q.boynuz.uz * .88 }), R2(Q.boynuzRp || R.aksan, -14));
    if (Q.yele) { // başın arkasını saran kabarık yele (dıştan püsküllü)
      const yp = []; for (let i = 0; i <= 5; i++) { const a = -PI * .62 + i * PI * .26; yp.push([hx + r * .25 + Math.cos(a) * r * .95, hy + r * .1 + Math.sin(a) * r * 1.0]); }
      uzuv(yp, [r * .45, r * .75, r * .9, r * .9, r * .75, r * .4], Q.yele, { puf: [r * .32, 1.05, 'A'], son: .8, bas: .8, r: r, n: 6 });
    }
    // kafa
    let sp, rr;
    if (sn < .12) { sp = [[hx - r * .75, hy + r * .05], [hx, hy], [hx + r * .55, hy - r * .02]]; rr = [[r * .55 * alin, r * .6 * cene], [r * alin, r * .92 * cene], [r * .7, r * .62]]; }
    else { sp = [[tipX, tipY], [hx - r * .55, hy + r * .12], [hx, hy], [hx + r * .55, hy - r * .02]]; rr = [[r * .32 * bk, r * .3 * bk * cene], [r * .7 * bk * alin + r * .12, r * .62 * bk * cene + r * .1], [r * alin, r * .9 * cene], [r * .72, r * .64]]; }
    const kafa = deri(sp, rr, { son: .9, bas: sn < .12 ? .9 : .7, puf: Q.puf ? [r * .18, 1.3, 'B'] : null, kose: Q.kose });
    parca(kafa, rp, r, { parla: [hx - r * .1, hy - r * .6, r * .14], desen: Q.desen ? g => Q.desen(g, kafa) : null });
    // yanak/çene tüyü
    if (Q.favori) uzuv([[hx + r * .1, hy + r * .3], [hx + r * .5, hy + r * .85]], [r * .55, r * .3], Q.favori, { puf: [r * .2, 1.6, 'B'], son: .6 });
    // hortum
    if (Q.hortum) uzuv(kivrim(tipX + r * .15, tipY - r * .05, PI * .62, r * 2.6 * Q.hortum, -.9, 5), [r * .42, r * .38, r * .32, r * .27, r * .22, r * .22], rp, { son: .8, desen: g => { if (!arka()) for (let i = 0; i < 4; i++) cizgi(yay(tipX - r * .3, tipY + r * (.4 + i * .4), tipX + r * .4, tipY + r * (.3 + i * .4), r * .1), rp[1], .4); } });
    // gaga
    if (Q.gaga) gagaCiz(Q.gaga, hx - r * .72, hy + r * .16, r * (Q.gagaK || .8), R);
    // yakın kulak/boynuz
    if (Q.kulak) kulak(hx + r * .2 + (Q.kulakX || 0) * r, hy - r * .66, Q.kulak, rp, R.ic, false);
    if (Q.boynuz) boynuz(hx + r * .05, hy - r * .62, Q.boynuz, Q.boynuzRp || R.aksan);
    if (Q.tepe) Q.tepe(hx, hy - r, r);
    if (arka()) return;
    // yüz
    const gs = r * (Q.gozK || .34) * (TS.gozCarpan || 1), gx = hx - r * (Q.gaga ? .2 : sn < .12 ? .32 : .18), gy = hy - r * (Q.gaga ? .22 : .16);
    if (Q.sayi === 1) goz(gx - r * .12, gy, gs * 1.25, Q.goz || 'iri', R.iris, false, Q.kizgin || 0);
    else {
      if (sn < .45) { const g = G(); g.save(); g.clip(kafa); goz(gx - r * .58, gy + r * .02, gs * .78, Q.goz || 'iri', R.iris, true, Q.kizgin || 0); g.restore(); }
      goz(gx, gy, gs, Q.goz || 'iri', R.iris, false, Q.kizgin || 0);
      if (Q.sayi >= 3) goz(gx + r * .3, gy - r * .42, gs * .6, Q.goz || 'iri', R.iris, false, 0);
      if (Q.sayi >= 4) goz(gx - r * .3, gy - r * .5, gs * .5, Q.goz || 'iri', R.iris, true, 0);
    }
    if (Q.yanak) dolu(elips(gx + r * .15, gy + r * .48, r * .2, r * .11), karis(R.ana[2], '#ff6a8a', .45));
    if (Q.gaga || Q.hortum) return;
    // burun + ağız
    const ax = sn < .12 ? hx - r * .7 : tipX, ay = sn < .12 ? hy + r * .3 : tipY;
    if (sn >= .12 && Q.burunUc !== false) dolu(elips(ax + r * .08, ay - r * .12 * bk, r * .13 * bk + r * .03, r * .09 * bk + r * .02), Q.burunRenk || '#2a1a2a');
    const ag = Q.agiz || 'gulum', ux = ax + r * .12, uy = ay + r * .14 * bk;
    if (ag === 'genis') { const p = egri([ux - r * .05, uy - r * .05, hx - r * .05, hy + r * .38, hx - r * .2, hy + r * .62, ux + r * .2, uy + r * .25]); dolu(p, '#5a1a2a'); dolu(elips(hx - r * .3, hy + r * .5, r * .2, r * .08), '#e86a7a'); for (let i = 0; i < 3; i++) dolu(sivri(ux + r * (.15 + i * .25), uy + r * (.0 + i * .05), PI / 2, r * .18, r * .06), BEYAZ); }
    else if (ag === 'dis') { cizgi(yay(ux, uy, hx - r * .1, hy + r * .42, r * .08), KONTUR, .75); dolu(sivri(ux + r * .2, uy + r * .02, PI / 2 + .15, r * .32, r * .09), BEYAZ); dolu(sivri(ux + r * .5, uy + r * .07, PI / 2 + .1, r * .22, r * .07), BEYAZ); }
    else if (ag === 'fildisi') { cizgi(yay(ux, uy, hx - r * .1, hy + r * .42, r * .08), KONTUR, .7); uzuv(kivrim(ux + r * .35, uy + r * .05, PI * .55, r * 1.6, -1.3, 4), [r * .2, r * .17, r * .12, r * .07, 0], rampa('#f4ecd8'), { son: .2 }); }
    else if (ag !== 'yok') cizgi(yay(ux, uy, hx - r * (ag === 'ciddi' ? .05 : .15), hy + r * (ag === 'ciddi' ? .44 : .36), ag === 'ciddi' ? -r * .03 : r * .12), KONTUR, .7);
  }
  function gagaCiz(tip, x, y, r, R) {
    const g = R.gaga;
    switch (tip) {
      case 'kanca': uzuv([[x + r * .25, y - r * .18], [x - r * .45, y - r * .1], [x - r * .85, y + r * .2], [x - r * .7, y + r * .55]], [[r * .35, r * .4], [r * .3, r * .3], [r * .18, r * .15], 0], g, { bas: .3, son: .2, gs: .3 }); break;
      case 'uzun': uzuv([[x + r * .2, y], [x - r * 1.2, y + r * .12], [x - r * 2.2, y + r * .3]], [[r * .3, r * .28], [r * .14, r * .12], 0], g, { bas: .3, gs: .3 }); break;
      case 'kasik': uzuv([[x + r * .25, y + r * .05], [x - r * .5, y + r * .12], [x - r * 1.05, y + r * .18]], [[r * .32, r * .3], [r * .2, r * .22], [r * .26, r * .2]], g, { son: 1, gs: .3 }); break;
      case 'kalin': uzuv([[x + r * .3, y], [x - r * .7, y + r * .1], [x - r * 1.35, y + r * .38]], [[r * .55, r * .55], [r * .42, r * .38], 0], g, { bas: .3, gs: .3, desen: () => dolu(deri([[x - r * .1, y - r * .6], [x - r * .2, y + r * .6]], [r * .14, r * .14]), R.aksan[2]) }); break;
      default: uzuv([[x + r * .25, y], [x - r * .45, y + r * .1], [x - r * .8, y + r * .22]], [[r * .3, r * .28], [r * .15, r * .13], 0], g, { bas: .3, gs: .3 });
    }
    if (!arka()) cizgi(yay(x + r * .2, y + r * .08, x - r * .45, y + r * .18, r * .02), g[0], .5);
  }

  // ---------------- desenler (gövde içine kırpılır) ----------------
  function desenCiz(tip, kutu, R) {
    if (!tip || arka()) return;
    const [x0, y0, x1, y1] = kutu, w = x1 - x0, h = y1 - y0;
    const _s = _t; _t = 7919;
    switch (tip) {
      case 'serit': for (let i = 1; i < 6; i++) { const x = x0 + w * i / 6; dolu(deri([[x + w * .02, y0 - 1], [x - w * .03, y0 + h * .35]], [w * .035, w * .012]), R.desen[2]); } break;
      case 'kaplan': for (let i = 1; i < 7; i++) { const x = x0 + w * i / 7; dolu(deri([[x + w * .03, y0 - 1], [x - w * .04, y0 + h * .3], [x, y0 + h * .55]], [w * .04, w * .025, .1]), R.desen[1]); } break;
      case 'benek': for (let i = 0; i < 9; i++) { const x = x0 + w * ara(.12, .88), y = y0 + h * ara(.1, .6), s = w * ara(.04, .07); dolu(deri([[x - s * .5, y], [x + s * .5, y + s * .2]], [s, s * .8], { puf: [s * .2, 2.1] }), R.desen[2]); } break;
      case 'halka': for (let i = 0; i < 9; i++) { const x = x0 + w * ara(.12, .88), y = y0 + h * ara(.1, .55), s = w * ara(.05, .07); cizgi(elips(x, y, s, s * .8), R.desen[1], s * .55); } break;
      case 'eyer': dolu(deri([[x0 + w * .25, y0], [x0 + w * .55, y0 + h * .05], [x0 + w * .85, y0]], [[h * .1, h * .3], [h * .1, h * .4], [h * .1, h * .25]]), R.desen[1]); break;
      case 'pul': for (let j = 0; j < 4; j++) for (let i = 0; i < 9; i++) cizgi(yay(x0 + w * (i + (j % 2) * .5) / 8.5, y0 + h * (.12 + j * .16), x0 + w * (i + 1 + (j % 2) * .5) / 8.5, y0 + h * (.12 + j * .16), h * .07), R.ana[1], .55); break;
      case 'zirh': for (let i = 1; i < 5; i++) { const x = x0 + w * i / 5; cizgi(yay(x, y0, x - w * .05, y0 + h * .7, -w * .06), R.ana[0], .9); } break;
      case 'simsek': for (let i = 0; i < 3; i++) SUS.simsek(x0 + w * (.2 + i * .25), y0 + h * .05, h * .22, PI / 2 + .3, R.aksan); break;
      case 'yildiz': for (let i = 0; i < 6; i++) { const x = x0 + w * ara(.15, .85), y = y0 + h * ara(.1, .6), q = w * .035; dolu(cokgen([x, y - q * 2, x + q * .5, y - q * .5, x + q * 2, y, x + q * .5, y + q * .5, x, y + q * 2, x - q * .5, y + q * .5, x - q * 2, y, x - q * .5, y - q * .5]), R.aksan[3]); } break;
      case 'damar': for (let i = 0; i < 3; i++) { const x = x0 + w * (.2 + i * .3); cizgi(egri([x, y0, x + w * .06, y0 + h * .25, x - w * .04, y0 + h * .45, x + w * .05, y0 + h * .7], false), R.aksan[3], 1); } break;
      case 'rumi': { const cx = x0 + w * .5, cy = y0 + h * .4, s = Math.min(w, h) * .28; dolu(egri([cx, cy + s, cx - s * .6, cy + s * .1, cx - s * .5, cy - s * .6, cx - s * .15, cy - s * .2, cx, cy - s * .8, cx + s * .15, cy - s * .2, cx + s * .5, cy - s * .6, cx + s * .6, cy + s * .1]), R.aksan[2]); break; }
      case 'cini': for (let i = 0; i < 3; i++) { const cx = x0 + w * (.25 + i * .25), cy = y0 + h * .35, s = h * .12; for (let k = 0; k < 5; k++) { const a = k * PI * .4; dolu(elips(cx + Math.cos(a) * s, cy + Math.sin(a) * s, s * .55, s * .3, a), R.aksan[2]); } dolu(elips(cx, cy, s * .4, s * .4), R.desen[2]); } break;
      case 'goz': for (let i = 0; i < 3; i++) { const cx = x0 + w * (.25 + i * .25), cy = y0 + h * (.25 + (i % 2) * .15), s = h * .1; dolu(elips(cx, cy, s * 1.3, s * .9), R.aksan[2]); dolu(elips(cx, cy, s * .55, s * .55), KONTUR); } break;
    }
    _t = _s;
  }
  function karin(sp, rr, R, oran = .55) { // omurganın B (alt) yanında açık karın şeridi
    if (arka()) return;
    const k = sp.map((p, i) => { const r = Array.isArray(rr[i]) ? rr[i][1] : rr[i]; return [p[0], p[1] + r * (1 - oran) * .9]; });
    dolu(deri(k, rr.map(r => (Array.isArray(r) ? r[1] : r) * oran)), R.karin[2]);
  }

  AN.cek = { rnd, ara, sec, ornek, deri, torna, zincir, kivrim, uzuv, ayakUcu, elUcu, kulak, boynuz, kuyruk, basCiz, gagaCiz, desenCiz, karin, R2, dolu, cizgi, yay, G, arka, tohum: s => { _t = Math.abs(Math.floor(s)) % 2147483646 + 1; } };
})();
