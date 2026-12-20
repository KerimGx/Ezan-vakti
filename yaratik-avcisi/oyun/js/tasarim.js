"use strict";
// =====================================================================
//  v12 — OTTOMON ÇİZİM MOTORU (sıfırdan)
//  • Her parça kendi renk rampasıyla hücre gölgeli çizilir
//    (ışık sol üstten; gölge mora, ışık sarıya kayar — "hue shifting")
//  • Renkler küçük bir palete oturtulur, dış kontur seçicidir
//    (her bölgenin konturu kendi koyu tonundandır — "selective outline")
//  • Her evrim aşaması ayrı bir beden planı ve ayrı göz/ağız dili kullanır
// =====================================================================
const TS = {};
(function () {
  // ---------------- renk yardımcıları ----------------
  const h2r = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const r2h = (r, g, b) => '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  function r2hsl([r, g, b]) {
    r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
    return [h, s * 100, l * 100];
  }
  function hsl2h(h, s, l) {
    h = ((h % 360) + 360) % 360; s = Math.max(0, Math.min(100, s)) / 100; l = Math.max(0, Math.min(100, l)) / 100;
    const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
    return r2h(f(0) * 255, f(8) * 255, f(4) * 255);
  }
  const hueDon = (h, hedef, mx) => { let d = ((hedef - h + 540) % 360) - 180; return h + Math.max(-mx, Math.min(mx, d)); };
  // 5 tonlu rampa: [en koyu, gölge, ana, ışık, parlak]
  const RAMPA = {};
  function rampa(hex, gece = 0) {
    const k = hex + gece; if (RAMPA[k]) return RAMPA[k];
    const [h, s, l] = r2hsl(h2r(hex)), gri = s < 12;
    const t = (dh, ds, dl, hedef) => hsl2h(gri ? h : hueDon(h, hedef, dh), s + ds, l + dl);
    return RAMPA[k] = [t(34, gri ? 4 : 10, -Math.min(42, l * .62) - 6, 255), t(20, gri ? 3 : 6, -Math.min(24, l * .36) - 3, 255), hex, t(14, -4, Math.min(16, (100 - l) * .45), 55), t(22, -10, Math.min(26, (100 - l) * .72), 58)];
  }
  const karis = (a, b, t) => { const x = h2r(a), y = h2r(b); return r2h(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); };
  const ton = (hex, dh, ds, dl) => { const [h, s, l] = r2hsl(h2r(hex)); return hsl2h(h + dh, s + ds, l + dl); };
  TS.rampa = rampa; TS.karis = karis; TS.ton = ton; TS.h2r = h2r; TS.r2hsl = r2hsl; TS.hsl2h = hsl2h;

  // ---------------- çizim durumu ----------------
  let G = null, PAL = null, ARKA = false, TOHUM = 1;
  const boya = c => { if (Array.isArray(c)) c = c[2]; PAL.add(c); return c; };
  const rnd = () => { TOHUM = (TOHUM * 16807) % 2147483647; return (TOHUM - 1) / 2147483646; };
  TS.boya = boya;

  // ---------------- yol (Path2D) yardımcıları ----------------
  const K = .5523;
  function yumurta(cx, cy, rx, ry, o = {}) { // asimetrik elips: sol/sag/ust/alt çarpanları
    const sl = rx * (o.sol || 1), sg = rx * (o.sag || 1), us = ry * (o.ust || 1), al = ry * (o.alt || 1), p = new Path2D();
    const ux = o.ux || 0, ax = o.ax || 0; // üst/alt noktayı yatay kaydır (eğim)
    p.moveTo(cx - sl, cy);
    p.bezierCurveTo(cx - sl, cy - us * K, cx + ux - sl * K, cy - us, cx + ux, cy - us);
    p.bezierCurveTo(cx + ux + sg * K, cy - us, cx + sg, cy - us * K, cx + sg, cy);
    p.bezierCurveTo(cx + sg, cy + al * K, cx + ax + sg * K, cy + al, cx + ax, cy + al);
    p.bezierCurveTo(cx + ax - sl * K, cy + al, cx - sl, cy + al * K, cx - sl, cy);
    p.closePath(); return p;
  }
  function elips(cx, cy, rx, ry, rot = 0) { const p = new Path2D(); p.ellipse(cx, cy, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2); return p; }
  function kapsul(x1, y1, x2, y2, r1, r2) {
    const a = Math.atan2(y2 - y1, x2 - x1), p = new Path2D();
    p.arc(x1, y1, r1, a + Math.PI / 2, a + Math.PI * 1.5); p.arc(x2, y2, r2, a - Math.PI / 2, a + Math.PI / 2); p.closePath(); return p;
  }
  function cokgen(pts) { const p = new Path2D(); p.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) p.lineTo(pts[i], pts[i + 1]); p.closePath(); return p; }
  // yumuşak çokgen: köşeleri yuvarlatılmış kapalı eğri (Catmull-Rom)
  function egri(pts, kapali = true) {
    const n = pts.length / 2, P = i => { i = kapali ? ((i % n) + n) % n : Math.max(0, Math.min(n - 1, i)); return [pts[i * 2], pts[i * 2 + 1]]; }, p = new Path2D();
    const [x0, y0] = P(0); p.moveTo(x0, y0);
    for (let i = 0; i < (kapali ? n : n - 1); i++) {
      const [ax, ay] = P(i - 1), [bx, by] = P(i), [cx, cy] = P(i + 1), [dx, dy] = P(i + 2);
      p.bezierCurveTo(bx + (cx - ax) / 6, by + (cy - ay) / 6, cx - (dx - bx) / 6, cy - (dy - by) / 6, cx, cy);
    }
    if (kapali) p.closePath(); return p;
  }
  // sivri uç: tabanı (x,y), yön açısı, uzunluk, genişlik, kıvrım
  function sivri(x, y, a, uz, gen, kiv = 0) {
    const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
    const tx = x + ca * uz + nx * kiv * uz, ty = y + sa * uz + ny * kiv * uz;
    const mx = x + ca * uz * .55 + nx * kiv * uz * .6, my = y + sa * uz * .55 + ny * kiv * uz * .6;
    const p = new Path2D(); p.moveTo(x + nx * gen, y + ny * gen);
    p.quadraticCurveTo(mx + nx * gen * .55, my + ny * gen * .55, tx, ty);
    p.quadraticCurveTo(mx - nx * gen * .55, my - ny * gen * .55, x - nx * gen, y - ny * gen); p.closePath(); return p;
  }
  function birles(...ps) { const p = new Path2D(); for (const q of ps) if (q) p.addPath(q); return p; }
  TS.yol = { yumurta, elips, kapsul, cokgen, egri, sivri, birles };

  // ---------------- parça boyama (hücre gölgesi) ----------------
  // rp: rampa, r: parçanın yaklaşık yarıçapı (gölge payı buna göre)
  function parca(p, rp, r = 6, o = {}) {
    const g = G, sh = Math.max(.6, r * (o.gs ?? .22)), hl = Math.max(.5, r * (o.is ?? .2));
    const lx = ARKA ? -1 : 1; // sırt görünümünde ışık yine sol üstten (resim aynalanacağı için ters çevrilir)
    const kes = (dx, dy) => { g.translate(dx, dy); g.clip(p); g.translate(-dx, -dy); };
    g.save(); g.clip(p);
    g.save();
    if (!o.duz && r > 4.5) { g.fillStyle = boya(rp[0]); g.fill(p); kes(-sh * .9 * lx, -sh * 1.25); }
    g.fillStyle = boya(rp[1]); g.fill(p);
    kes(-sh * .55 * lx, -sh * .75);
    if (!o.duz) { g.fillStyle = boya(rp[3]); g.fill(p); kes(hl * .75 * lx, hl); }
    g.fillStyle = boya(rp[2]); g.fill(p);
    g.restore();
    if (o.desen) o.desen(g);
    if (o.parla) { const [px, py, pr] = o.parla; g.fillStyle = boya(rp[4]); g.fill(elips(px, py, pr, pr * .7, -.5)); }
    g.restore();
    if (o.cizgi !== false) { g.lineWidth = (o.lw || .8) * .8; g.lineJoin = 'round'; g.strokeStyle = boya(o.cr || karis(rp[0], rp[1], .4)); g.stroke(p); }
  }
  function dolu(p, c) { G.fillStyle = boya(c); G.fill(p); }
  function cizgi(p, c, lw = .8) { G.lineWidth = lw; G.lineCap = 'round'; G.lineJoin = 'round'; G.strokeStyle = boya(c); G.stroke(p); }
  TS.parca = parca;

  // ---------------- gözler ----------------
  // stil: iri (bebek), badem, keskin, yarik (sürüngen), boncuk, parlak (ışık saçan), tek (tek göz), kapali
  function goz(x, y, s, stil, iris, uzak = false, kizgin = 0) {
    if (ARKA) return;
    const g = G, beyaz = '#fbf8ff', kontur = '#1c1428';
    if (uzak) s *= .78;
    if (stil === 'boncuk') { dolu(elips(x, y, s * .55, s * .7), kontur); dolu(elips(x - s * .15, y - s * .25, s * .2, s * .2), beyaz); return; }
    if (stil === 'kapali') { cizgi(yayYol(x - s * .7, y, x + s * .7, y, -s * .5), kontur, s * .35); return; }
    if (stil === 'parlak') { // tamamı ışık: hayalet / ruh / makine
      dolu(elips(x, y, s * .75, s * .9), karis(iris, '#ffffff', .1)); dolu(elips(x, y - s * .15, s * .45, s * .5), karis(iris, '#ffffff', .75));
      return;
    }
    if (stil === 'tek') { s *= 1.5; }
    const rx = stil === 'keskin' ? s * .9 : stil === 'badem' ? s * .72 : s * .62, ry = stil === 'keskin' ? s * .5 : stil === 'badem' ? s * .78 : s * .9;
    const tilt = stil === 'keskin' ? .35 : stil === 'badem' ? .15 : 0;
    const dis = elips(x, y, rx + .55, ry + .55, tilt);
    dolu(dis, kontur);
    dolu(elips(x, y, rx, ry, tilt), beyaz);
    g.save(); g.clip(elips(x, y, rx, ry, tilt));
    const ix = x - rx * .22, ir = stil === 'iri' ? Math.min(rx, ry) * 1.02 : Math.min(rx, ry) * .92;
    dolu(elips(ix, y + ry * .05, ir, ir * (stil === 'keskin' ? 1.3 : 1.05)), iris);
    dolu(elips(ix, y + ry * .35, ir, ir * .55), ton(iris, 10, 0, -14));
    if (stil === 'yarik') dolu(elips(ix, y, ir * .22, ir * .95), kontur);
    else dolu(elips(ix, y + ry * .02, ir * (stil === 'iri' ? .58 : .5), ir * (stil === 'iri' ? .62 : .58)), kontur);
    dolu(elips(ix + ir * .32, y - ry * .38, ir * .34, ir * .3), beyaz);
    if (stil === 'iri') dolu(elips(ix - ir * .35, y + ry * .35, ir * .16, ir * .16), beyaz);
    // üst göz kapağı gölgesi
    dolu(yumurta(x, y - ry * 1.25, rx * 1.4, ry * .55), '#1c1428');
    g.restore();
    if (kizgin || stil === 'keskin') { const k = cokgen([x - rx * 1.25, y - ry * (1.05 + kizgin * .3), x + rx * 1.3, y - ry * (.75 - kizgin * .55), x + rx * 1.3, y - ry * (1.25 - kizgin * .2), x - rx * 1.1, y - ry * 1.45]); dolu(k, kontur); }
  }
  function yayYol(x1, y1, x2, y2, bk) { const p = new Path2D(); p.moveTo(x1, y1); p.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + bk, x2, y2); return p; }
  TS.goz = goz;

  // ---------------- ağız ----------------
  function agiz(x, y, s, stil, rp) {
    if (ARKA || stil === 'yok') return;
    const kontur = '#1c1428';
    if (stil === 'gulum') { cizgi(yayYol(x - s * .55, y - s * .1, x + s * .45, y - s * .1, s * .45), kontur, Math.max(.6, s * .18)); return; }
    if (stil === 'kedi') { cizgi(yayYol(x - s * .6, y, x, y, s * .35), kontur, .7); cizgi(yayYol(x, y, x + s * .5, y, s * .35), kontur, .7); return; }
    if (stil === 'acik') { dolu(yumurta(x, y + s * .25, s * .55, s * .5, { ust: .4 }), '#5a1a2a'); dolu(elips(x + s * .05, y + s * .5, s * .3, s * .18), '#e86a7a'); cizgi(yumurta(x, y + s * .25, s * .55, s * .5, { ust: .4 }), kontur, .6); return; }
    if (stil === 'dis') {
      cizgi(yayYol(x - s * .8, y, x + s * .7, y - s * .15, s * .25), kontur, .8);
      dolu(cokgen([x - s * .45, y + s * .02, x - s * .15, y + s * .05, x - s * .32, y + s * .55]), '#fbf8ff');
      dolu(cokgen([x + s * .1, y + s * .0, x + s * .38, y - s * .04, x + s * .25, y + s * .45]), '#fbf8ff'); return;
    }
    if (stil === 'ciddi') { cizgi(yayYol(x - s * .55, y, x + s * .5, y + s * .05, -s * .12), kontur, .75); return; }
  }

  // ---------------- süs / element parçaları ----------------
  function alev(x, y, s, a = -Math.PI / 2, rp = rampa('#ff8a2a')) {
    const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
    const P = (u, v) => [x + ca * u * s + nx * v * s, y + sa * u * s + ny * v * s];
    const pts = [P(0, -.5), P(.45, -.62), P(.75, -.28), P(1.25, -.45), P(1.05, -.05), P(1.6, .05), P(1.0, .25), P(1.2, .55), P(.55, .5), P(0, .5)].flat();
    parca(egri(pts), rp, s * .6, { gs: .2 });
    const ic = [P(.15, -.25), P(.55, -.3), P(.7, -.05), P(.95, .1), P(.6, .3), P(.15, .25)].flat();
    parca(egri(ic), rampa(karis(rp[2], '#fff2a0', .65)), s * .3, { cizgi: false, duz: true });
  }
  function yaprak(x, y, s, a, rp) {
    const p = sivri(x, y, a, s * 1.6, s * .55, .12); parca(p, rp, s * .5, { gs: .25 });
    const ca = Math.cos(a), sa = Math.sin(a); cizgi(yayYol(x, y, x + ca * s * 1.3, y + sa * s * 1.3, s * .12), rp[0], .5);
  }
  function kristal(x, y, s, a, rp) {
    const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca;
    const p = cokgen([x + nx * s * .35, y + ny * s * .35, x + ca * s * 1.4 + nx * s * .3, y + sa * s * 1.4 + ny * s * .3, x + ca * s * 2, y + sa * s * 2, x + ca * s * 1.4 - nx * s * .3, y + sa * s * 1.4 - ny * s * .3, x - nx * s * .35, y - ny * s * .35]);
    parca(p, rp, s * .5, { gs: .5, is: .35, parla: [x + ca * s * 1.2 + nx * s * .12, y + sa * s * 1.2 + ny * s * .12, s * .15] });
  }
  function simsek(x, y, s, a, rp) {
    const ca = Math.cos(a), sa = Math.sin(a), nx = -sa, ny = ca, P = (u, v) => [x + ca * u * s + nx * v * s, y + sa * u * s + ny * v * s];
    parca(cokgen([P(0, -.3), P(.9, -.45), P(.8, -.05), P(1.7, -.25), P(1.05, .3), P(1.15, .0), P(.2, .35)].flat()), rp, s * .4, { gs: .25 });
  }
  function boynuz(x, y, s, a, kiv, rp) { parca(sivri(x, y, a, s * 1.8, s * .42, kiv), rp, s * .4, { gs: .3 }); }
  function buzSarkit(x, y, s, rp) { parca(cokgen([x - s * .4, y, x + s * .4, y, x + s * .05, y + s * 1.6]), rp, s * .3, { gs: .4 }); }
  TS.sus = { alev, yaprak, kristal, simsek, boynuz };

  // ---------------- kulak / baş süsleri ----------------
  // (x,y): kafatası üst noktası, r: kafatası yarıçapı
  function kulaklar(tip, x, y, r, rp, ic, uzakRp, ak) {
    ak = ak || ic;
    if (!tip || tip === 'yok') return;
    const ciz = (dx, uzak) => {
      const R = uzak ? uzakRp : rp, X = x + dx, sk = uzak ? .85 : 1;
      switch (tip) {
        case 'sivri': parca(sivri(X, y + r * .25, -Math.PI / 2 + (uzak ? -.25 : .3), r * 1.15 * sk, r * .38, uzak ? -.05 : .08), R, r * .35); if (!ARKA && !uzak) dolu(sivri(X, y + r * .2, -Math.PI / 2 + .3, r * .8, r * .2, .08), ic); break;
        case 'kedi': parca(sivri(X, y + r * .3, -Math.PI / 2 + (uzak ? -.35 : .35), r * .85 * sk, r * .45), R, r * .35); if (!ARKA && !uzak) dolu(sivri(X, y + r * .28, -Math.PI / 2 + .35, r * .55, r * .25), ic); break;
        case 'uzun': parca(kapsul(X, y + r * .2, X + (uzak ? -r * .25 : r * .35), y - r * 1.5 * sk, r * .3, r * .28), R, r * .3); if (!ARKA && !uzak) dolu(kapsul(X, y, X + r * .33, y - r * 1.3, r * .13, r * .12), ic); break;
        case 'sarkik': parca(yumurta(X + (uzak ? -r * .7 : r * .55), y + r * .55, r * .3, r * .7, { alt: 1.2 }), R, r * .3); break;
        case 'yuvarlak': parca(elips(X, y + r * .15, r * .38 * sk, r * .36 * sk), R, r * .3); if (!ARKA && !uzak) dolu(elips(X, y + r * .2, r * .2, r * .18), ic); break;
        case 'yuzgec': parca(egri([X, y + r * .5, X + (uzak ? -r * .2 : r * .3), y - r * .7 * sk, X + r * .8, y - r * .2, X + r * .55, y + r * .5]), R, r * .35); break;
        case 'tuy': for (let i = 0; i < 3; i++) parca(sivri(X + i * r * .2, y + r * .2, -Math.PI / 2 + .5 + i * .3, r * (1.2 - i * .2), r * .18, -.25), R, r * .2); break;
        case 'boynuz': boynuz(X, y + r * .25, r * .55 * sk, -Math.PI / 2 + (uzak ? -.5 : .5), uzak ? .3 : -.3, ak); break;
        case 'kocboynuz': { const p = new Path2D(); const sx = uzak ? -1 : 1; p.moveTo(X, y + r * .2); p.bezierCurveTo(X + sx * r * .9, y - r * .5, X + sx * r * 1.4, y + r * .3, X + sx * r * .7, y + r * .8); p.lineTo(X + sx * r * .55, y + r * .55); p.bezierCurveTo(X + sx * r * 1.05, y + r * .25, X + sx * r * .7, y - r * .15, X - sx * r * .15, y + r * .45); p.closePath(); parca(p, ak, r * .3); break; }
        case 'geyik': { const sx = uzak ? -1 : 1; boynuz(X, y + r * .2, r * .4, -Math.PI / 2 + sx * .35, -sx * .2, ak); boynuz(X + sx * r * .35, y - r * .4, r * .28, -Math.PI / 2 + sx * 1.1, 0, ak); boynuz(X + sx * r * .15, y - r * .1, r * .25, -Math.PI / 2 - sx * .3, 0, ak); break; }
        case 'anten': { const sx = uzak ? -1 : 1; cizgi(yayYol(X, y + r * .2, X + sx * r * .5, y - r * 1.1, -r * .3), R[0], .9); parca(elips(X + sx * r * .5, y - r * 1.15, r * .2, r * .2), ak, r * .2); break; }
        case 'kristal': kristal(X, y + r * .3, r * .38 * sk, -Math.PI / 2 + (uzak ? -.35 : .3), ak); break;
        case 'yaprak': yaprak(X, y + r * .3, r * .55 * sk, -Math.PI / 2 + (uzak ? -.6 : .45), ic); break;
        case 'alev': alev(X, y + r * .4, r * .45 * sk, -Math.PI / 2 + (uzak ? -.3 : .3)); break;
        case 'simsek': simsek(X, y + r * .3, r * .5 * sk, -Math.PI / 2 + (uzak ? -.4 : .4), ak); break;
        case 'buz': kristal(X, y + r * .3, r * .3 * sk, -Math.PI / 2 + (uzak ? -.25 : .25), ak); break;
      }
    };
    const ay = { sivri: .5, kedi: .55, uzun: .4, sarkik: .7, yuvarlak: .7, yuzgec: .7, tuy: .1, boynuz: .45, kocboynuz: .55, geyik: .45, anten: .35, kristal: .45, yaprak: .45, alev: .4, simsek: .45, buz: .5 }[tip] ?? .5;
    if (tip === 'tuy') { ciz(r * .1, false); return; }
    ciz(-r * ay * .9, true); ciz(r * ay * .85, false);
  }

  // ---------------- BAŞ ----------------
  // B: { tip: yuvarlak|kedi|kopek|kurt|kus|surungen|ayi|at|boga|balik|kemirgen, r, kulak, goz, agiz, iris, burun, sakal, tac }
  function bas(x, y, B, rp, R) {
    const r = B.r, tip = B.tip || 'yuvarlak';
    const ic = R.ic, uzakRp = R.uzak;
    // kulaklar arkada
    if (!B.kulakOnde) kulaklar(B.kulak, x, y - r * .95, r, rp, ic, uzakRp, R.aksan);
    // yele / arka saç
    if (B.yele) yele(x, y, r, B.yele, R);
    // kafatası
    const kaf = tip === 'surungen' ? yumurta(x, y, r * 1.05, r * .85, { sol: 1.0, ust: .95 }) : tip === 'kus' ? yumurta(x, y, r, r * 1.02) : tip === 'balik' ? yumurta(x, y, r * 1.15, r * .9, { sol: 1.1 }) : yumurta(x, y, r * 1.02, r, { alt: tip === 'yuvarlak' ? 1.02 : .95 });
    parca(kaf, rp, r, { parla: [x - r * .35, y - r * .55, r * .14] });
    // yanak tüyü / yüz deseni
    if (B.yanak && !ARKA) parca(egri([x - r * .1, y + r * .3, x + r * .9, y + r * .1, x + r * .75, y + r * .75, x + r * .2, y + r * .95]), R.karin, r * .4, { gs: .2 });
    // burun / ağız çıkıntısı (sola doğru)
    const sn = { yuvarlak: 0, kedi: .35, kopek: .7, kurt: .95, ayi: .55, at: 1.2, boga: .7, kemirgen: .5, surungen: 1.0, kus: 0, balik: 0 }[tip] || 0;
    let bx = x - r * .8, by = y + r * .3;
    if (sn > 0 && !ARKA) {
      const sw = r * (tip === 'at' ? .55 : tip === 'surungen' ? .55 : .48) , sh = r * (tip === 'ayi' ? .45 : tip === 'surungen' ? .4 : .38);
      bx = x - r * (.55 + sn * .55); by = y + r * (tip === 'surungen' ? .25 : .32);
      const p = yumurta(bx + sw * .3, by, sw * (1 + sn * .35), sh, { sol: .8, ust: .9 });
      parca(p, ['kedi', 'ayi', 'kemirgen'].includes(tip) || B.burunAcik ? R.karin : rp, sh, { gs: .3, cizgi: false });
      bx = bx - sw * .55;
      if (tip !== 'surungen') dolu(yumurta(bx + sw * .05, by - sh * .55, sh * .38, sh * .28), '#2a1a2a'); // burun
    }
    if (tip === 'kus' && !ARKA) { // gaga
      const gk = R.gaga, gl = r * (B.gagaUz || .85);
      parca(egri([x - r * .55, y - r * .05, x - r * .55 - gl, y + r * .2 + (B.kanca ? r * .1 : 0), x - r * .55 - gl * (B.kanca ? .9 : .7), y + r * (B.kanca ? .45 : .35), x - r * .45, y + r * .45]), gk, r * .3, { gs: .35 });
      cizgi(yayYol(x - r * .5, y + r * .25, x - r * .5 - gl * .7, y + r * .27, r * .05), gk[0], .6);
    }
    // gözler
    if (!ARKA) {
      const gs = B.gozBoy || r * .36, gy = y - r * .08 + (B.gozY || 0) * r;
      if (B.goz === 'tek') goz(x - r * .3, gy, gs, 'tek', B.iris);
      else { goz(x - r * .62, gy + r * .02, gs, B.goz, B.iris, true, B.kizgin); goz(x - r * .05, gy, gs, B.goz, B.iris, false, B.kizgin); }
      // ağız
      const ax = sn > 0 ? bx + r * .3 : x - r * .55, ay = sn > 0 ? by + r * .25 : y + r * .45;
      agiz(ax, ay, r * .32, B.agiz || 'gulum', rp);
    }
    if (B.kulakOnde) kulaklar(B.kulak, x, y - r * .95, r, rp, ic, uzakRp, R.aksan);
    if (B.tac) tac(x, y - r, r, B.tac, R);
  }
  function yele(x, y, r, tip, R) {
    const n = 7, pts = [];
    for (let i = 0; i <= n; i++) { const a = -Math.PI * .15 + i / n * Math.PI * 1.3, rr = r * (i % 2 ? 1.25 : 1.65); pts.push(x + r * .35 + Math.cos(a) * rr, y + Math.sin(a) * rr * .95); }
    if (tip === 'alev') { for (let i = 0; i < 5; i++) alev(x + r * (.45 + i * .18), y - r * .55 + i * r * .42, r * (.85 - i * .08), -Math.PI / 2 + .55 + i * .38, R.ates); return; }
    parca(egri(pts), tip === 'aksan' ? R.aksan : R.yele, r, { gs: .25 });
  }
  function tac(x, y, r, tip, R) {
    if (tip === 'altin') { const p = cokgen([x - r * .55, y + r * .1, x - r * .6, y - r * .45, x - r * .3, y - r * .15, x - r * .05, y - r * .6, x + r * .2, y - r * .15, x + r * .5, y - r * .45, x + r * .45, y + r * .1]); parca(p, rampa('#f2c040'), r * .3, { gs: .3 }); if (!ARKA) dolu(elips(x - r * .05, y - r * .05, r * .1, r * .1), '#e8304a'); }
    if (tip === 'hale') { cizgi(elips(x + r * .1, y - r * .35, r * .7, r * .2), R.aksan[3], 1.3); }
    if (tip === 'kristal') { kristal(x - r * .2, y + r * .1, r * .35, -Math.PI / 2 - .2, R.aksan); kristal(x + r * .2, y + r * .1, r * .28, -Math.PI / 2 + .4, R.aksan); }
    if (tip === 'sorguc') { parca(sivri(x, y + r * .1, -Math.PI / 2 + .5, r * 1.2, r * .2, -.4), R.aksan, r * .3); dolu(elips(x - r * .05, y + r * .05, r * .15, r * .15), '#e8304a'); }
  }
  TS.bas = bas;

  // ---------------- KUYRUK ----------------
  // (x,y): kök, s: boy, a: yön açısı
  function kuyruk(tip, x, y, s, R, a = -.5) {
    if (!tip || tip === 'yok') return;
    const rp = R.ana;
    switch (tip) {
      case 'tilki': { const p = egri([x, y - s * .15, x + s * .55, y - s * .6, x + s * 1.05, y - s * 1.25, x + s * 1.2, y - s * .7, x + s * .95, y - s * .15, x + s * .3, y + s * .2]); parca(p, rp, s * .5); G.save(); G.clip(p); parca(elips(x + s * 1.15, y - s * 1.15, s * .35, s * .4), R.karin, s * .3, { cizgi: false }); G.restore(); break; }
      case 'ince': { cizgi(yayYol(x, y, x + s * 1.1, y - s * .9, s * .5), rp[1], Math.max(1.2, s * .16)); parca(elips(x + s * 1.12, y - s * .95, s * .22, s * .25), R.aksan, s * .2); break; }
      case 'kedi': { const p = new Path2D(); p.moveTo(x, y); p.bezierCurveTo(x + s * .8, y + s * .1, x + s * .9, y - s * .9, x + s * .55, y - s * 1.2); G.lineCap = 'round'; G.lineWidth = s * .26 + 1.4; G.strokeStyle = boya(rp[0]); G.stroke(p); G.lineWidth = s * .26; G.strokeStyle = boya(rp[2]); G.stroke(p); break; }
      case 'alev': { cizgi(yayYol(x, y, x + s * .7, y - s * .45, s * .1), rp[1], Math.max(1.2, s * .2)); alev(x + s * .6, y - s * .4, s * .55, -Math.PI / 2 + .55, R.ates); break; }
      case 'yaprak': { yaprak(x, y, s * .6, a - .4, R.bitki); yaprak(x, y, s * .45, a + .3, R.bitki2 || R.bitki); break; }
      case 'simsek': simsek(x, y, s * .75, a - .2, R.aksan); break;
      case 'surungen': { parca(sivri(x - s * .1, y - s * .05, .15, s * 1.5, s * .28, -.25), rp, s * .3); break; }
      case 'kabarik': parca(elips(x + s * .2, y - s * .2, s * .38, s * .35), R.karin, s * .35); break;
      case 'yuzgec': parca(egri([x, y, x + s * .7, y - s * .65, x + s * 1.0, y - s * .1, x + s * .8, y + s * .45]), R.aksan, s * .4); break;
      case 'balik': parca(egri([x, y - s * .15, x + s * .75, y - s * .7, x + s * .55, y, x + s * .75, y + s * .55, x, y + s * .15]), R.aksan, s * .4, { gs: .2 }); break;
      case 'tuy': { for (let i = 0; i < 3; i++) parca(sivri(x, y, a - .35 + i * .35, s * (1.3 - Math.abs(i - 1) * .3), s * .2, 0), i === 1 ? R.aksan : rp, s * .25); break; }
      case 'kristal': kristal(x, y, s * .5, a, R.aksan); kristal(x, y, s * .35, a + .5, R.aksan); break;
      case 'diken': { parca(sivri(x - s * .1, y, -.25, s * 1.3, s * .25, -.2), rp, s * .3); for (let i = 1; i < 4; i++) parca(sivri(x + s * i * .28, y - s * .1 - i * s * .08, -Math.PI / 2 + .3, s * .32, s * .1), R.aksan, s * .1, { cizgi: false }); break; }
      case 'top': { cizgi(yayYol(x, y, x + s * .8, y - s * .6, s * .2), rp[1], Math.max(1, s * .14)); parca(elips(x + s * .85, y - s * .65, s * .3, s * .3), R.aksan, s * .3, { parla: [x + s * .78, y - s * .75, s * .08] }); break; }
      case 'dokuz': for (let i = 0; i < 5; i++) { const aa = -1.3 + i * .32; parca(egri([x, y, x + Math.cos(aa) * s * .8, y + Math.sin(aa) * s * .8 - s * .1, x + Math.cos(aa) * s * 1.35, y + Math.sin(aa) * s * 1.35, x + Math.cos(aa + .15) * s * .8, y + Math.sin(aa + .15) * s * .8 + s * .1]), i % 2 ? R.karin : rp, s * .3); } break;
    }
  }

  // ---------------- KANAT ----------------
  function kanat(x, y, s, tip, R, uzak) {
    const rp = uzak ? R.uzak : R.ana, ak = uzak ? R.uzakAksan : R.aksan;
    if (tip === 'tuy') { // kuş kanadı (açık)
      const pts = [x, y, x + s * .4, y - s * .9, x + s * 1.3, y - s * 1.3, x + s * 1.5, y - s * 1.0, x + s * 1.2, y - s * .55, x + s * 1.3, y - s * .4, x + s * .9, y - s * .15, x + s * .95, y + s * .05, x + s * .4, y + s * .2];
      parca(egri(pts), rp, s * .55, { gs: .22 });
      for (let i = 0; i < 3; i++) cizgi(yayYol(x + s * (.5 + i * .25), y - s * (.3 + i * .1), x + s * (1.0 + i * .15), y - s * (.85 + i * .15), s * .05), rp[0], .55);
      parca(egri([x + s * 1.25, y - s * 1.2, x + s * 1.55, y - s * .95, x + s * 1.25, y - s * .6, x + s * 1.1, y - s * .85]), ak, s * .2, { gs: .2 });
    } else if (tip === 'katli') { // katlanmış
      parca(egri([x - s * .1, y - s * .2, x + s * .5, y - s * .5, x + s * 1.1, y - s * .25, x + s * 1.35, y + s * .35, x + s * .5, y + s * .3]), rp, s * .45, { gs: .25 });
      parca(egri([x + s * .9, y - s * .1, x + s * 1.35, y + s * .35, x + s * .95, y + s * .25]), ak, s * .2, { cizgi: false });
    } else if (tip === 'zar') { // ejder / yarasa
      s *= .82; const zr = rampa(karis(ak[2], rp[2], .45));
      const p = new Path2D(); p.moveTo(x, y); p.lineTo(x + s * .3, y - s * 1.3); p.lineTo(x + s * 1.6, y - s * 1.1);
      p.quadraticCurveTo(x + s * 1.35, y - s * .7, x + s * 1.5, y - s * .3); p.quadraticCurveTo(x + s * 1.1, y - s * .35, x + s * 1.05, y); p.quadraticCurveTo(x + s * .7, y - s * .1, x + s * .5, y + s * .25); p.closePath();
      parca(p, zr, s * .5, { gs: .2 });
      cizgi(yayYol(x, y, x + s * .3, y - s * 1.3, 0), rp[1], 1.6); cizgi(yayYol(x + s * .3, y - s * 1.3, x + s * 1.6, y - s * 1.1, -s * .05), rp[1], 1.4);
      cizgi(yayYol(x + s * .3, y - s * 1.3, x + s * 1.5, y - s * .3, 0), rp[0], .7); cizgi(yayYol(x + s * .3, y - s * 1.3, x + s * 1.05, y, 0), rp[0], .7);
    } else if (tip === 'bocek') {
      parca(yumurta(x + s * .7, y - s * .7, s * .75, s * .4, { sag: 1.2 }), rampa(karis(ak[2], '#ffffff', .45)), s * .3, { gs: .15 });
      parca(yumurta(x + s * .55, y - s * .2, s * .5, s * .3), rampa(karis(ak[2], '#ffffff', .35)), s * .25, { gs: .15 });
    } else if (tip === 'kelebek') {
      parca(egri([x, y, x + s * .3, y - s * 1.2, x + s * 1.3, y - s * 1.4, x + s * 1.2, y - s * .5]), ak, s * .6, { gs: .2, desen: g => { dolu(elips(x + s * .8, y - s * .9, s * .25, s * .2), R.karin[3]); dolu(elips(x + s * .8, y - s * .9, s * .12, s * .1), rp[1]); } });
      parca(egri([x, y, x + s * 1.0, y - s * .1, x + s * .7, y + s * .6]), rp, s * .4, { gs: .2 });
    }
  }

  // ---------------- BACAK / KOL ----------------
  function bacak(x, y, uz, kal, rp, o = {}) {
    // uyluk (gövdeye kaynaşan kalın üst kısım) + incelen alt bacak + pati
    const dx = o.egim || 0, ax = x + dx, ay = y + uz;
    if (o.but !== false) parca(yumurta(x + dx * .15, y + uz * .12, kal * (o.kalin ? .95 : .8), kal * (o.kalin ? 1.05 : .95), { alt: 1.1 }), rp, kal * .7, { gs: .25, cizgi: !!o.uzak });
    parca(kapsul(x + dx * .2, y + uz * .3, ax, ay - kal * .3, kal * (o.kalin ? .6 : .48), kal * (o.kalin ? .5 : .36)), rp, kal * .45, { gs: .3 });
    const pati = yumurta(ax - kal * .15, ay - kal * .28, kal * (o.kalin ? .7 : .58), kal * .36, { sol: 1.25, ust: .8 });
    parca(pati, o.pati || rp, kal * .4, { gs: .25 });
    if (o.pence && !ARKA) for (let i = 0; i < 3; i++) dolu(sivri(ax - kal * .62 + i * kal * .3, ay - kal * .08, Math.PI / 2 - .5, kal * .32, kal * .09), '#f4ead8');
  }
  function kol(x, y, uz, kal, rp, a = .6, o = {}) {
    const ex = x + Math.cos(a + Math.PI / 2) * uz, ey = y + Math.sin(a + Math.PI / 2) * uz;
    parca(kapsul(x, y, ex, ey, kal * .55, kal * .45), rp, kal * .45, { gs: .35 });
    parca(elips(ex, ey, kal * .55, kal * .5), o.el || rp, kal * .45, { gs: .3 });
    if (o.pence && !ARKA) for (let i = 0; i < 3; i++) dolu(sivri(ex - kal * .4 + i * kal * .35, ey + kal * .3, Math.PI / 2 + .3, kal * .4, kal * .1), '#f4ead8');
    return [ex, ey];
  }
  TS.ctx = () => G; TS.arkaMi = () => ARKA; TS.dolu = dolu; TS.cizgi = cizgi; TS.yayYol = yayYol;
  TS.parcalar = { kuyruk, kanat, bacak, kol, yele, tac, kulaklar, alev, yaprak, kristal, simsek, buzSarkit, boynuz, goz, agiz };

  // =====================================================================
  //  BEDEN PLANLARI — yerel koordinat: ayak tabanı y=0, x=0 orta, yüz sola
  // =====================================================================
  const PLAN = {};
  // --- 1. aşama: tombul bebek (baş+gövde tek parça, minik ayaklar)
  PLAN.bebek = (P, R) => {
    const r = 10 * (P.boy || 1);
    kuyruk(P.kuyruk, r * .7, -r * .55, r * .75, R);
    if (P.kanat) kanat(r * .2, -r * 1.05, r * .55, P.kanat, R, true);
    // ayaklar
    parca(yumurta(-r * .45, -r * .2, r * .32, r * .22), R.uzak, r * .25); parca(yumurta(r * .35, -r * .2, r * .32, r * .22), R.ana, r * .25);
    const cx = 0, cy = -r * 1.05;
    const B = Object.assign({ tip: 'yuvarlak', r, goz: 'iri', agiz: 'gulum', iris: R.iris }, P.bas);
    B.r = r;
    // gövde = baş; karın lekesi
    if (B.kulak) kulaklar(B.kulak, cx, cy - r * .95, r, R.ana, R.ic, R.uzak, R.aksan);
    const [gx, gy] = { armut: [.86, 1.12], yassi: [1.22, .84], uzun: [.78, 1.22] }[P.govde] || [1, 1];
    const p = P.govde === 'armut' ? yumurta(cx, cy, r * 1.05 * gx, r * gy, { alt: 1.25, ust: .85 }) : yumurta(cx, cy, r * 1.05 * gx, r * gy, { alt: 1.05 });
    parca(p, R.ana, r, { parla: [cx - r * .4, cy - r * .55, r * .15], desen: g => { if (P.desen) desen(P.desen, cx, cy, r, R); dolu(yumurta(cx - r * .15, cy + r * .6, r * .62, r * .45), R.karin[2]); } });
    if (P.kanat) kanat(r * .35, -r * 1.0, r * .55, P.kanat, R, false);
    const B2 = Object.assign({}, B, { kulak: null, tip: B.yuz || 'yuvarlak' }); // yüz
    yuz(cx - r * .1, cy - r * .05, r, B2, R);
    if (P.sus) susla(P.sus, { x: cx, y: cy, r, ust: cy - r, R });
  };
  function yuz(x, y, r, B, R) { // bebek planı için yalnızca yüz detayları (kafatası çizilmez)
    if (ARKA) return;
    const gs = r * .3;
    goz(x - r * .5, y - r * .05, gs, B.goz, B.iris, true, B.kizgin); goz(x + r * .12, y - r * .08, gs, B.goz, B.iris, false, B.kizgin);
    if (B.tip === 'kus') { const gk = R.gaga; parca(egri([x - r * .3, y + r * .15, x - r * .95, y + r * .3, x - r * .3, y + r * .5]), gk, r * .2); }
    else agiz(x - r * .2, y + r * .35, r * .28, B.agiz, R.ana);
    if (B.burun) dolu(elips(x - r * .25, y + r * .18, r * .1, r * .07), '#2a1a2a');
  }
  // --- dört ayaklı
  PLAN.dortayak = (P, R) => {
    const L = 22 * (P.uz || 1), H = 12 * (P.kal || 1), bk = 5.5 * (P.bacak || 1), ky = -bk - H * .5;
    const hr = (P.basR || 8), kb = P.kalinBacak ? 1.2 : 1;
    const ust = ky + H * .25, alt = 0;
    // uzak bacaklar (gövdenin arkasında, koyu)
    bacak(-L * .27 + 2.5, ust, -ust - H * .25 * 0 + alt, H * .34 * kb, R.uzak, { uzak: 1, egim: -1, pence: P.pence, kalin: P.kalinBacak, but: false });
    bacak(L * .33 + 2.5, ust, -ust, H * .38 * kb, R.uzak, { uzak: 1, egim: 1, pence: P.pence, kalin: P.kalinBacak, but: false });
    kuyruk(P.kuyruk, L * .45, ky - H * .2, (P.kuyrukBoy || 1) * 13, R);
    if (P.kanat) kanat(-L * .05, ky - H * .35, 13 * (P.kanatBoy || 1), P.kanat, R, true);
    // gövde siluet: gövde + omuz + kalça + boyun tek parça (iç çizgi yok)
    const hx = -L * .55 - hr * .35, hy = ky - H * .6 - hr * (P.boyun || .75);
    const govde = birles(
      yumurta(0, ky, L * .52, H * .55, { sol: 1.05, ust: P.kambur ? 1.25 : 1, ux: P.kambur ? 3 : -2 }),
      yumurta(-L * .3, ky + H * .2, H * .45 * kb, H * .58, { alt: 1.15 }),
      yumurta(L * .3, ky + H * .12, H * .55 * kb, H * .62, { alt: 1.1 }),
      kapsul(-L * .25, ky - H * .05, hx + hr * .4, hy + hr * .45, H * .42, hr * .42));
    parca(govde, R.ana, H * .6, { cizgi: false, desen: g => { if (P.desen) desen(P.desen, 0, ky, H * .6, R, L * .5); parca(yumurta(-L * .12, ky + H * .45, L * .36, H * .26), R.karin, H * .25, { cizgi: false, gs: .2 }); } });
    if (P.sirt) sirtSus(P.sirt, 0, ky - H * .5, L, R);
    // yakın alt bacaklar
    bacak(-L * .32, ust, -ust, H * .4 * kb, R.ana, { egim: -1.2, pence: P.pence, kalin: P.kalinBacak, but: false });
    bacak(L * .28, ust - H * .05, -ust + H * .05, H * .44 * kb, R.ana, { egim: .6, pence: P.pence, kalin: P.kalinBacak, but: false });
    if (P.kanat) kanat(-L * .02, ky - H * .3, 13 * (P.kanatBoy || 1), P.kanat, R, false);
    if (P.yele) yele(hx + hr * .2, hy + hr * .2, hr * 1.05, P.yele, R);
    bas(hx, hy, Object.assign({ r: hr, iris: R.iris }, P.bas, { r: hr }), R.ana, R);
    if (P.sus) susla(P.sus, { x: 0, y: ky, r: H * .6, ust: ky - H * .55, L, R, hx, hy, hr });
  };
  // --- iki ayak üstünde dik duran
  PLAN.dik = (P, R) => {
    const H = 20 * (P.kal || 1), W = 11 * (P.gen || 1), bk = 6 * (P.bacak || 1), cy = -bk - H * .45, hr = P.basR || 8;
    kuyruk(P.kuyruk, W * .55, cy + H * .25, (P.kuyrukBoy || 1) * 13, R);
    if (P.kanat) kanat(W * .2, cy - H * .25, 15 * (P.kanatBoy || 1), P.kanat, R, true);
    // uzak kol
    if (P.kol !== false) kol(W * .55, cy - H * .2, H * .42, W * .38, R.uzak, -.2, { pence: P.pence });
    bacak(W * .3, cy + H * .3, bk + H * .15, W * .45, R.uzak, { uzak: 1, kalin: true, pence: P.pence });
    const p = yumurta(0, cy, W * .6, H * .52, { alt: 1.05, ust: .9, sol: .95 });
    parca(p, R.ana, W * .6, { desen: g => { if (P.desen) desen(P.desen, 0, cy, W * .7, R); parca(yumurta(-W * .12, cy + H * .1, W * .36, H * .36), R.karin, W * .3, { cizgi: false, gs: .2 }); } });
    if (P.sirt) sirtSus(P.sirt, W * .4, cy - H * .3, H * .8, R, true);
    bacak(-W * .3, cy + H * .32, bk + H * .15, W * .48, R.ana, { kalin: true, egim: -.5, pence: P.pence });
    if (P.kanat) kanat(W * .25, cy - H * .25, 15 * (P.kanatBoy || 1), P.kanat, R, false);
    const hx = -W * .1, hy = cy - H * .5 - hr * .65;
    if (P.yele) yele(hx + hr * .15, hy + hr * .25, hr * 1.1, P.yele, R);
    bas(hx, hy, Object.assign({ iris: R.iris }, P.bas, { r: hr }), R.ana, R);
    if (P.kol !== false) kol(-W * .45, cy - H * .2, H * .42, W * .4, R.ana, .45, { pence: P.pence });
    if (P.sus) susla(P.sus, { x: 0, y: cy, r: W * .6, ust: hy - hr, R, hx, hy, hr, H });
  };
  // --- kuş
  PLAN.kus = (P, R) => {
    const r = 9 * (P.boy || 1), cy = -r * 1.25 - (P.bacak ?? 1) * 4;
    kuyruk(P.kuyruk || 'tuy', r * .8, cy + r * .2, r * 1.1, R, -.15);
    if (P.acik) kanat(r * .1, cy - r * .3, r * 1.2, 'tuy', R, true);
    if ((P.bacak ?? 1) > 0) { const bl = (P.bacak ?? 1) * 4 + r * .35; cizgi(yayYol(-r * .2, cy + r * .6, -r * .3, cy + r * .6 + bl, 0), R.gaga[1], 1.4); cizgi(yayYol(r * .25, cy + r * .6, r * .2, cy + r * .6 + bl, 0), R.gaga[1], 1.4); dolu(yumurta(-r * .45, -1, r * .35, 1.2), R.gaga[1]); dolu(yumurta(r * .05, -1, r * .35, 1.2), R.gaga[1]); }
    const p = yumurta(r * .1, cy, r * 1.05, r * .9, { sag: 1.15, ust: .95, ux: 2 });
    parca(p, R.ana, r, { desen: g => { if (P.desen) desen(P.desen, 0, cy, r, R); parca(yumurta(-r * .3, cy + r * .3, r * .6, r * .55), R.karin, r * .4, { cizgi: false, gs: .2 }); } });
    kanat(r * .05, cy - r * .1, r * (P.acik ? 1.2 : .85), P.acik ? 'tuy' : 'katli', R, false);
    const hr = r * (P.basOran || .72), hx = -r * .7, hy = cy - r * .75;
    bas(hx, hy, Object.assign({ tip: 'kus', iris: R.iris, gagaUz: .8 }, P.bas, { r: hr }), R.ana, R);
    if (P.sus) susla(P.sus, { x: 0, y: cy, r, ust: hy - hr, R, hx, hy, hr });
  };
  // --- balık (yüzer)
  PLAN.balik = (P, R) => {
    const L = 22 * (P.uz || 1), H = 12 * (P.kal || 1), cy = -H * .8 - 4;
    kuyruk('balik', L * .45, cy, H * 1.0 * (P.kuyrukBoy || 1), R);
    parca(egri([-L * .05, cy - H * .45, L * .15, cy - H * 1.05, L * .35, cy - H * .4]), R.aksanR || R.aksan, H * .3); // sırt yüzgeci
    const p = yumurta(0, cy, L * .55, H * .55, { sol: 1.0, sag: 1.05, ust: 1.05, alt: .95 });
    parca(p, R.ana, H * .55, { desen: g => { if (P.desen) desen(P.desen, 0, cy, H * .6, R, L * .55); parca(yumurta(-L * .1, cy + H * .38, L * .45, H * .28), R.karin, H * .25, { cizgi: false, gs: .2 }); } });
    parca(egri([-L * .05, cy + H * .1, L * .2, cy + H * .35, L * .05, cy + H * .55]), R.aksan, H * .2); // yan yüzgeç
    if (!ARKA) {
      cizgi(yayYol(-L * .25, cy - H * .4, -L * .2, cy + H * .4, H * .15), R.ana[0], .7); // solungaç
      const gs = H * .22; goz(-L * .38, cy - H * .12, gs, P.goz || 'iri', R.iris, false, P.kizgin);
      agiz(-L * .5, cy + H * .18, H * .25, P.agiz || 'gulum', R.ana);
    }
    if (P.sus) susla(P.sus, { x: 0, y: cy, r: H * .6, ust: cy - H * .6, L, R, hx: -L * .4, hy: cy - H * .2, hr: H * .4 });
  };
  // --- yılan / ejder gövde (S kıvrım)
  PLAN.yilan = (P, R) => {
    const t = 5 * (P.kal || 1), hr = P.basR || 7;
    // halkalar: alttan yukarı
    const pts = [[14, -t], [2, -t * .9], [-8, -t * 1.1], [-2, -t * 2.4], [8, -t * 3.6], [3, -t * 5.2], [-7, -t * 6.2]];
    const n = pts.length;
    if (P.kuyrukUc) kuyruk(P.kuyrukUc, 16, -t * .9, 9, R);
    for (let i = 0; i < n - 1; i++) {
      const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], k = t * (1.05 - i * .06) * (P.kalinlik || 1);
      parca(kapsul(x1, y1, x2, y2, k, k * .95), i % 2 ? R.uzak : R.ana, k, { desen: g => { if (P.desen) desen(P.desen, (x1 + x2) / 2, (y1 + y2) / 2, k * 1.2, R); dolu(kapsul(x1, y1 + k * .45, x2, y2 + k * .45, k * .45, k * .45), R.karin[2]); } });
    }
    const [hx0, hy0] = pts[n - 1];
    if (P.kapuson) parca(egri([hx0 + 5, hy0 + 6, hx0 - 2, hy0 - 6, hx0 + 9, hy0 - 12, hx0 + 14, hy0 - 2, hx0 + 9, hy0 + 8]), R.aksan, 8, { gs: .25 });
    if (P.sirt) sirtSus(P.sirt, 4, -t * 3, 26, R, true);
    bas(hx0 - 2, hy0 - hr * .55, Object.assign({ tip: 'surungen', iris: R.iris, goz: 'yarik' }, P.bas, { r: hr }), R.ana, R);
    if (P.sus) susla(P.sus, { x: 0, y: -t * 3, r: t * 2, ust: hy0 - hr * 1.5, R, hx: hx0 - 2, hy: hy0 - hr * .55, hr });
  };
  // --- süzülen ruh / hayalet (ayaksız)
  PLAN.ruh = (P, R) => {
    const r = 10 * (P.boy || 1), cy = -r * 1.6 - 4;
    const p = new Path2D(); p.moveTo(-r, cy); p.bezierCurveTo(-r, cy - r * 1.35, r, cy - r * 1.35, r, cy);
    p.bezierCurveTo(r * 1.1, cy + r * .8, r * 1.4, cy + r * 1.3, r * 1.9, cy + r * 1.45); // kuyruk sağa savrulur
    p.bezierCurveTo(r * .9, cy + r * 1.5, r * .3, cy + r * 1.1, 0, cy + r * 1.25);
    p.bezierCurveTo(-r * .4, cy + r * 1.4, -r * .8, cy + r * 1.0, -r, cy); p.closePath();
    if (P.kol !== false) parca(kapsul(r * .5, cy + r * .1, r * 1.25, cy + r * .45, r * .22, r * .18), R.uzak, r * .2);
    parca(p, R.ana, r, { gs: .25, desen: g => { if (P.desen) desen(P.desen, 0, cy, r, R); } });
    if (P.kol !== false) parca(kapsul(-r * .5, cy + r * .1, -r * 1.25, cy + r * .5, r * .24, r * .2), R.ana, r * .22);
    const B = Object.assign({ goz: 'parlak', agiz: 'yok', iris: R.iris }, P.bas);
    if (B.kulak) kulaklar(B.kulak, 0, cy - r * 1.0, r * .9, R.ana, R.ic, R.uzak, R.aksan);
    yuz(-r * .15, cy - r * .25, r * .95, Object.assign({ tip: 'yuvarlak' }, B), R);
    if (P.sus) susla(P.sus, { x: 0, y: cy, r, ust: cy - r, R, hx: -r * .15, hy: cy - r * .3, hr: r });
  };
  // --- kaya / zırh devi
  PLAN.dev = (P, R) => {
    const H = 24 * (P.kal || 1), W = 20 * (P.gen || 1), bk = 7, cy = -bk - H * .42, hr = P.basR || 6.5;
    // uzak kol ve bacak
    bacak(W * .28, cy + H * .25, bk + H * .2, W * .36, R.uzak, { uzak: 1, kalin: true, but: false });
    parca(kapsul(W * .5, cy - H * .28, W * .62, cy + H * .12, W * .2, W * .17), R.uzak, W * .2);
    parca(yumurta(W * .64, cy + H * .22, W * .24, W * .22, { alt: 1.2 }), R.uzak, W * .2);
    // gövde: geniş omuz, daralan bel
    const p = egri([-W * .5, cy - H * .25, -W * .3, cy - H * .52, W * .35, cy - H * .5, W * .55, cy - H * .2, W * .35, cy + H * .32, -W * .05, cy + H * .45, -W * .4, cy + H * .3]);
    parca(p, R.ana, W * .55, { desen: g => { if (P.desen) desen(P.desen, 0, cy, W * .6, R); parca(yumurta(-W * .12, cy + H * .05, W * .28, H * .3), R.karin, W * .22, { cizgi: false, gs: .2 }); } });
    if (P.sirt) sirtSus(P.sirt, W * .1, cy - H * .5, W * 1.0, R);
    bacak(-W * .22, cy + H * .28, bk + H * .2, W * .4, R.ana, { kalin: true, egim: -.5, but: false });
    const hx = -W * .2, hy = cy - H * .48 - hr * .35;
    bas(hx, hy, Object.assign({ iris: R.iris, goz: 'keskin', agiz: 'ciddi' }, P.bas, { r: hr }), R.ana, R);
    // yakın kol: omuz topu + kalın ön kol + yumruk
    parca(elips(-W * .48, cy - H * .25, W * .26, W * .24), P.omuz ? R.aksan : R.ana, W * .24);
    parca(kapsul(-W * .55, cy - H * .15, -W * .68, cy + H * .18, W * .2, W * .2), R.ana, W * .2);
    parca(yumurta(-W * .7, cy + H * .28, W * .27, W * .24, { alt: 1.15 }), P.yumruk ? R.aksan : R.karin, W * .24, { parla: [-W * .78, cy + H * .2, W * .06] });
    if (P.sus) susla(P.sus, { x: 0, y: cy, r: W * .55, ust: hy - hr, R, hx, hy, hr, H });
  };
  // --- böcek (segmentli)
  PLAN.bocek = (P, R) => {
    const r = 8 * (P.boy || 1), cy = -r * .9 - 4;
    for (let i = 0; i < 3; i++) cizgi(yayYol(-r * .6 + i * r * .55, cy + r * .2, -r * .9 + i * r * .6, 0, -r * .2), R.uzak[0], 1.1);
    if (P.kanat) kanat(r * .2, cy - r * .5, r * 1.0, P.kanat, R, true);
    parca(yumurta(r * .9, cy - r * .05, r * .95, r * .72, { sag: 1.15 }), R.ana, r * .7, { desen: g => { if (P.desen) desen(P.desen, r * .9, cy, r * .8, R); } });
    parca(yumurta(-r * .2, cy - r * .1, r * .6, r * .55), R.uzak, r * .5);
    for (let i = 0; i < 3; i++) cizgi(yayYol(-r * .4 + i * r * .55, cy + r * .3, -r * .75 + i * r * .65, 0, -r * .25), R.ana[0], 1.3);
    if (P.kanat) kanat(r * .25, cy - r * .45, r * 1.0, P.kanat, R, false);
    bas(-r * .95, cy - r * .35, Object.assign({ iris: R.iris, goz: 'boncuk', kulak: 'anten' }, P.bas, { r: r * .62 }), R.ana, R);
    if (P.sus) susla(P.sus, { x: 0, y: cy, r, ust: cy - r, R, hx: -r * .95, hy: cy - r * .35, hr: r * .6 });
  };
  // --- nesne (eşya ruhu): nesne çizici + yüz + uzuv
  PLAN.nesne = (P, R) => {
    const fn = NESNE[P.nesne] || NESNE.kure, sk = P.boy || 1;
    const G0 = G;
    // taban: ayak | yuzer (ruh kuyruğu) | dev (kalın bacaklar)
    let oy = 0;
    if (P.taban === 'ayak') { parca(yumurta(-4 * sk, -1.2, 3 * sk, 1.8 * sk), R.uzak, 2); parca(yumurta(4 * sk, -1.2, 3 * sk, 1.8 * sk), R.ana, 2); oy = -1.5 * sk; }
    if (P.taban === 'bacak') { bacak(4 * sk, -9 * sk, 9 * sk, 4 * sk, R.uzak, { uzak: 1, kalin: true, but: false }); bacak(-4 * sk, -9 * sk, 9 * sk, 4.4 * sk, R.ana, { kalin: true, but: false }); oy = -7 * sk; }
    if (P.taban === 'ruh') { const p = new Path2D(); p.moveTo(-6 * sk, -11 * sk); p.bezierCurveTo(-6 * sk, -4 * sk, 0, -3 * sk, 7 * sk, 0); p.bezierCurveTo(5 * sk, -5 * sk, 7 * sk, -8 * sk, 6 * sk, -11 * sk); p.closePath(); parca(p, rampa(karis(R.ana[2], '#ffffff', .3)), 5 * sk, { gs: .25 }); oy = -8 * sk; }
    G.save(); G.translate(0, oy);
    const k = fn(R, sk, P) || { x: 0, y: -12 * sk, r: 8 * sk };
    if (P.kollar) { G.save(); G.globalCompositeOperation = 'destination-over'; const sx = k.x + k.r * (k.kolX || 1.05), sy = k.y + k.r * .15; parca(kapsul(sx, sy, sx + 3.5 * sk, sy + 5 * sk, 1.6 * sk, 1.4 * sk), R.uzak, 1.5 * sk); G.restore(); }
    if (P.kollar) { const sx = k.x - k.r * (k.kolX || 1.05), sy = k.y + k.r * .15, ex = sx - 3.5 * sk, ey = sy + 5 * sk; parca(kapsul(sx, sy, ex, ey, 1.7 * sk, 1.5 * sk), R.ana, 1.6 * sk); parca(elips(ex, ey, 2 * sk, 1.9 * sk), R.karin, 2 * sk); }
    if (!ARKA && P.yuz !== false && !k.yuzYok) yuz(k.x + (k.fx || 0), k.y + (k.fy || 0), k.r * (k.fr || .8), Object.assign({ tip: 'yuvarlak', goz: 'iri', agiz: 'gulum', iris: R.iris }, P.bas), R);
    if (P.bas && P.bas.tac) tac(k.x, k.y - k.r * 1.1, k.r * .8, P.bas.tac, R);
    if (P.sus) susla(P.sus, { x: k.x, y: k.y, r: k.r, ust: k.y - k.r, R, hx: k.x, hy: k.y, hr: k.r });
    G.restore();
  };
  // --- ahtapot / denizanası
  PLAN.ahtapot = (P, R) => {
    const r = 9 * (P.boy || 1), cy = -r * 1.5 - 2, n = P.kol || 5;
    for (let i = 0; i < n; i++) {
      const x0 = -r * .7 + i * r * 1.4 / (n - 1), p = new Path2D(), dx = (i - (n - 1) / 2) * r * .25;
      p.moveTo(x0 - r * .2, cy + r * .5); p.bezierCurveTo(x0 + dx - r * .3, cy + r * 1.1, x0 + dx * 2 + r * .3, cy + r * 1.2, x0 + dx * 2.2, cy + r * 1.55);
      p.bezierCurveTo(x0 + dx * 1.8 + r * .1, cy + r * 1.1, x0 + dx + r * .2, cy + r * .9, x0 + r * .25, cy + r * .5); p.closePath();
      parca(p, i % 2 ? R.uzak : R.ana, r * .2, { gs: .3 });
    }
    const p = yumurta(0, cy, r * 1.05, r * (P.uzunKafa ? 1.3 : 1), { alt: .6, ust: 1.05 });
    parca(p, R.ana, r, { parla: [-r * .4, cy - r * .55, r * .15], desen: g => { if (P.desen) desen(P.desen, 0, cy, r, R); } });
    yuz(-r * .15, cy + r * .05, r * .9, Object.assign({ tip: 'yuvarlak', goz: 'iri', agiz: 'gulum', iris: R.iris }, P.bas), R);
    if (P.sus) susla(P.sus, { x: 0, y: cy, r, ust: cy - r, R, hx: 0, hy: cy, hr: r });
  };
  // --- kabuklu (yengeç / ıstakoz / akrep)
  PLAN.kiskac = (P, R) => {
    const r = 10 * (P.boy || 1), cy = -r * .75 - 3;
    for (let i = 0; i < 3; i++) { cizgi(yayYol(r * .2 + i * r * .3, cy + r * .2, r * .9 + i * r * .35, 0, -r * .3), R.uzak[0], 1.4); }
    if (P.kuyruk) kuyruk(P.kuyruk, r * .7, cy - r * .2, r * 1.2, R);
    parca(kapsul(r * .5, cy - r * .3, r * 1.1, cy - r * 1.0, r * .2, r * .18), R.uzak, r * .2);
    kiskac(r * 1.15, cy - r * 1.15, r * .5, R.uzak, true);
    const p = yumurta(0, cy, r * 1.1, r * .7, { ust: 1.1 });
    parca(p, R.ana, r * .7, { desen: g => { if (P.desen) desen(P.desen, 0, cy, r, R); } });
    for (let i = 0; i < 3; i++) { cizgi(yayYol(-r * .6 + i * r * .3, cy + r * .4, -r * .9 + i * r * .3, 0, -r * .3), R.ana[0], 1.5); }
    goz(-r * .55, cy - r * .7, r * .22, P.goz || 'boncuk', R.iris, true); goz(-r * .15, cy - r * .75, r * .22, P.goz || 'boncuk', R.iris);
    if (!ARKA) { cizgi(yayYol(-r * .55, cy - r * .5, -r * .55, cy - r * .2, 0), R.ana[0], .8); cizgi(yayYol(-r * .15, cy - r * .55, -r * .15, cy - r * .2, 0), R.ana[0], .8); agiz(-r * .5, cy + r * .05, r * .3, P.agiz || 'gulum', R.ana); }
    parca(kapsul(-r * .7, cy - r * .2, -r * 1.2, cy - r * .7, r * .22, r * .2), R.ana, r * .2);
    kiskac(-r * 1.25, cy - r * .9, r * .62, R.aksan, false);
    if (P.sus) susla(P.sus, { x: 0, y: cy, r, ust: cy - r, R, hx: -r * .3, hy: cy - r * .5, hr: r * .6 });
  };
  function kiskac(x, y, s, rp) {
    parca(egri([x + s * .3, y + s * .5, x - s * .6, y + s * .3, x - s * 1.0, y - s * .4, x - s * .3, y - s * .25, x + s * .2, y - s * .5, x + s * .6, y]), rp, s * .5, { gs: .3 });
    if (!ARKA) cizgi(yayYol(x - s * .9, y - s * .3, x - s * .1, y + s * .05, s * .1), rp[0], .7);
  }
  // ---- ek beden planları ----
  PLAN.salyangoz = (P, R) => {
    const r = 9 * (P.boy || 1);
    parca(egri([-r * 1.6, -r * .2, -r * 1.3, -r * 1.1, -r * .6, -r * .9, r * 1.3, -r * .5, r * 1.6, 0, -r * 1.4, 0]), R.karin, r * .5, { gs: .25 });
    const kx = r * .3, ky = -r * 1.35, kr = r * (P.kabuk || 1);
    const p = new Path2D(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 3.4, rr = kr * (1 - i / 46); const x = kx + Math.cos(a) * rr, yy = ky + Math.sin(a) * rr; if (!i) p.moveTo(x, yy); else p.lineTo(x, yy); }
    parca(elips(kx, ky, kr, kr), R.ana, kr, { desen: g => { cizgi(p, R.ana[0], 1); if (P.desen) desen(P.desen, kx, ky, kr, R); } });
    if (P.sirt) sirtSus(P.sirt, kx, ky - kr * .8, kr * 1.6, R);
    if (!ARKA) for (const [x, k] of [[-r * 1.15, 1], [-r * .75, .8]]) { cizgi(yayYol(x, -r * .9, x - r * .2, -r * 1.9 * k, 0), R.karin[0], 1); goz(x - r * .2, -r * 1.95 * k, r * .22, P.goz || 'boncuk', R.iris); }
    agiz(-r * 1.3, -r * .45, r * .3, P.agiz || 'gulum', R.karin);
    if (P.sus) susla(P.sus, { x: kx, y: ky, r: kr, ust: ky - kr, R, hx: -r, hy: -r, hr: r * .5 });
  };
  PLAN.orumcek = (P, R) => {
    const r = 9 * (P.boy || 1), cy = -r * .9 - 3;
    for (let i = 0; i < 4; i++) { const x = -r * .6 + i * r * .45; const p = new Path2D(); p.moveTo(x, cy); p.quadraticCurveTo(x - r * .5 + i * r * .2, cy - r * 1.1, x - r * .9 + i * r * .55, 0); cizgi(p, R.uzak[1], 1.6); }
    parca(yumurta(r * .9, cy - r * .3, r * 1.05, r * .9, { sag: 1.1 }), R.ana, r, { desen: g => { if (P.desen) desen(P.desen, r * .9, cy - r * .3, r, R); dolu(cokgen([r * .9, cy - r * .9, r * 1.2, cy - r * .3, r * .9, cy + r * .2, r * .6, cy - r * .3]), R.aksan[2]); } });
    parca(elips(-r * .3, cy, r * .62, r * .55), R.ana, r * .5);
    for (let i = 0; i < 4; i++) { const x = -r * .5 + i * r * .4; const p = new Path2D(); p.moveTo(x, cy + r * .1); p.quadraticCurveTo(x - r * .6 + i * r * .3, cy - r * .8, x - r * 1.1 + i * r * .6, 0); cizgi(p, R.ana[0], 2.2); cizgi(p, R.ana[2], 1.2); }
    if (!ARKA) { const gs = r * .14; for (const [x, y] of [[-r * .6, cy - r * .2], [-r * .3, cy - r * .3], [-r * .75, cy + r * .05], [-r * .45, cy]]) goz(x, y, gs, 'boncuk', R.iris); dolu(sivri(-r * .75, cy + r * .35, Math.PI / 2 - .2, r * .35, r * .08), '#fbf8ff'); dolu(sivri(-r * .5, cy + r * .4, Math.PI / 2 + .2, r * .35, r * .08), '#fbf8ff'); }
    if (P.sus) susla(P.sus, { x: 0, y: cy, r, ust: cy - r, R, hx: -r * .3, hy: cy, hr: r * .6 });
  };
  PLAN.denizati = (P, R) => {
    const r = 7 * (P.boy || 1), p = new Path2D();
    p.moveTo(r * .2, -r * 3.2); p.bezierCurveTo(r * 1.6, -r * 2.8, r * 1.4, -r * 1.2, r * .5, -r * .8); p.bezierCurveTo(-r * .3, -r * .4, r * .2, r * .2, r * 1.0, -r * .1);
    p.bezierCurveTo(r * .1, r * .4, -r * 1.0, -r * .4, -r * .2, -r * 1.1); p.bezierCurveTo(r * .5, -r * 1.6, r * .2, -r * 2.5, -r * .6, -r * 2.8); p.closePath();
    parca(egri([r * .9, -r * 2.6, r * 1.8, -r * 2.2, r * 1.0, -r * 1.6]), R.aksan, r * .5);
    parca(p, R.ana, r, { desen: g => { for (let i = 0; i < 7; i++) cizgi(yayYol(-r * .6 + i * r * .05, -r * 2.6 + i * r * .32, r * .2 + i * r * .1, -r * 2.5 + i * r * .32, r * .15), R.ana[1], .6); } });
    if (P.yele) for (let i = 0; i < 5; i++) parca(sivri(r * (.5 + i * .18), -r * (3.1 - i * .4), -.3 + i * .25, r * .8, r * .2, -.2), R.aksan, r * .2);
    const hx = -r * .1, hy = -r * 3.35;
    parca(kapsul(hx, hy, hx - r * 1.5, hy + r * .5, r * .55, r * .3), R.ana, r * .4);
    parca(elips(hx, hy, r * .75, r * .7), R.ana, r * .6, { cizgi: false });
    goz(hx - r * .1, hy - r * .1, r * .3, P.goz || 'iri', R.iris);
    if (P.tac) tac(hx, hy - r * .6, r * .6, P.tac, R);
    if (P.sus) susla(P.sus, { x: 0, y: -r * 2, r, ust: hy - r, R, hx, hy, hr: r * .7 });
  };
  PLAN.vatoz = (P, R) => {
    const w = 18 * (P.boy || 1), y = -w * .45 - 3;
    cizgi(yayYol(w * .4, y + w * .05, w * 1.3, y + w * .1, -w * .1), R.ana[1], 1.4);
    const p = egri([-w * .65, y, -w * .2, y - w * .3, w * .35, y - w * .05, w * .5, y + w * .1, w * .1, y + w * .2, -w * .35, y + w * .12]);
    parca(p, R.ana, w * .35, { desen: g => { if (P.desen) desen(P.desen, 0, y, w * .3, R, w * .5); } });
    if (P.pelerin) parca(egri([w * .1, y - w * .2, w * .7, y - w * .6, w * .55, y - w * .1]), R.aksan, w * .2);
    goz(-w * .38, y - w * .03, w * .07, P.goz || 'iri', R.iris); goz(-w * .5, y + w * .0, w * .06, P.goz || 'iri', R.iris, true);
    agiz(-w * .48, y + w * .08, w * .08, P.agiz || 'gulum', R.ana);
    if (P.sus) susla(P.sus, { x: 0, y, r: w * .3, ust: y - w * .3, R, hx: -w * .4, hy: y, hr: w * .15 });
  };
  PLAN.kirkayak = (P, R) => {
    const n = P.halka || 6, r = 4.2 * (P.boy || 1);
    for (let i = n - 1; i >= 0; i--) {
      const x = i * r * 1.5, y = -r - 2 - Math.sin(i * .9) * r * .4 - (i === 0 ? r * 1.2 : 0);
      cizgi(yayYol(x, y, x - r * .4, 0, -r * .3), R.uzak[0], 1.2); cizgi(yayYol(x, y, x + r * .5, 0, r * .3), R.uzak[0], 1.2);
      parca(elips(x, y, r * (i === 0 ? 1.15 : 1), r * .9), i % 2 ? R.uzak : R.ana, r, { desen: g => { if (P.desen === 'simsek') simsek(x - r * .5, y - r * .2, r * .5, -.3, R.aksan); } });
    }
    bas(-r * .4, -r * 2.6 - 2, Object.assign({ iris: R.iris, goz: 'badem', kulak: 'anten' }, P.bas, { r: r * 1.05 }), R.ana, R);
    if (P.sus) susla(P.sus, { x: n * r * .7, y: -r * 1.5, r: r * 2, ust: -r * 3, R, hx: -r * .4, hy: -r * 2.6, hr: r });
  };
  // =====================================================================
  //  ÖN GÖRÜNÜM PLANI (v13): simetrik, önden duran fantastik yaratık
  // =====================================================================
  function sim(y) { // sağ yarı (üst ortadan alt ortaya) -> simetrik kapalı eğri
    const n = y.length / 2, pts = y.slice();
    for (let i = n - 1; i >= 0; i--) { if ((i === 0 || i === n - 1) && Math.abs(y[i * 2]) < .01) continue; pts.push(-y[i * 2], y[i * 2 + 1]); }
    return egri(pts);
  }
  const IKI = [-1, 1];
  function aynala(f) { f(1); G.save(); G.scale(-1, 1); f(-1); G.restore(); }
  function govdeYol(sk, cy, w, h) {
    switch (sk) {
      case 'armut': return sim([0, cy - h, w * .55, cy - h * .9, w * .92, cy - h * .1, w, cy + h * .55, w * .7, cy + h, 0, cy + h]);
      case 'kalkan': return sim([0, cy - h, w * .8, cy - h * .92, w, cy - h * .55, w * .85, cy + h * .1, w * .5, cy + h * .8, 0, cy + h]);
      case 'damla': return sim([0, cy - h * 1.05, w * .45, cy - h * .55, w * .95, cy + h * .3, w * .75, cy + h * .9, 0, cy + h]);
      case 'genis': return yumurta(0, cy, w * 1.15, h * .85, { alt: 1.12, ust: .95 });
      case 'kum': return sim([0, cy - h, w * .85, cy - h * .7, w * .5, cy - h * .05, w * .95, cy + h * .5, w * .6, cy + h, 0, cy + h]);
      case 'ruh': return sim([0, cy - h, w * .8, cy - h * .75, w, cy - h * .05, w * .9, cy + h * .55, w * .75, cy + h * 1.05, w * .5, cy + h * .7, w * .22, cy + h * 1.1, 0, cy + h * .8]);
      case 'kare': return sim([0, cy - h, w * .9, cy - h * .95, w, cy - h * .6, w, cy + h * .7, w * .85, cy + h, 0, cy + h]);
      default: return yumurta(0, cy, w, h, { alt: 1.04 });
    }
  }
  function basYol(sk, y, r) {
    switch (sk) {
      case 'genis': return yumurta(0, y, r * 1.3, r * .86, { alt: 1.1 });
      case 'sivri': return sim([0, y - r, r * .8, y - r * .85, r * 1.15, y - r * .1, r * .8, y + r * .55, r * .3, y + r * .95, 0, y + r]);
      case 'uzun': return yumurta(0, y, r * .86, r * 1.15, { alt: 1.05 });
      case 'koseli': return sim([0, y - r * 1.02, r * .95, y - r * .85, r * 1.15, y + r * .15, r * .8, y + r * .8, 0, y + r * .95]);
      case 'yassi': return yumurta(0, y, r * 1.38, r * .78, { alt: 1.15 });
      case 'ejder': return sim([0, y - r, r * .9, y - r * .8, r * 1.15, y + r * .05, r * .95, y + r * .5, r * .5, y + r * .9, 0, y + r * 1.05]);
      default: return yumurta(0, y, r * 1.06, r, { alt: 1.04 });
    }
  }
  // baş üstü çift parçalar (kulak/boynuz)
  function tepeCift(tip, y, r, R, gen = 1) {
    if (!tip) return;
    for (const s of IKI) {
      const X = s * r * .55 * gen, Y = y - r * .72, a = -Math.PI / 2 + s * .38;
      switch (tip) {
        case 'sivri': parca(sivri(X, Y + r * .2, a, r * 1.05, r * .36, -s * .06), R.ana, r * .35); if (!ARKA) dolu(sivri(X, Y + r * .18, a, r * .68, r * .17, -s * .06), R.ic[2]); break;
        case 'kedi': parca(sivri(X * 1.15, Y + r * .25, -Math.PI / 2 + s * .5, r * .8, r * .45), R.ana, r * .35); if (!ARKA) dolu(sivri(X * 1.15, Y + r * .22, -Math.PI / 2 + s * .5, r * .5, r * .24), R.ic[2]); break;
        case 'uzun': parca(kapsul(X * .8, Y + r * .2, X * .8 + s * r * .5, Y - r * 1.35, r * .28, r * .24), R.ana, r * .3); if (!ARKA) dolu(kapsul(X * .8, Y + r * .1, X * .8 + s * r * .47, Y - r * 1.2, r * .12, r * .11), R.ic[2]); break;
        case 'sarkik': parca(yumurta(s * r * 1.05, y + r * .05, r * .32, r * .7, { alt: 1.25 }), R.uzak, r * .3); break;
        case 'yuvarlak': parca(elips(s * r * .82, y - r * .7, r * .38, r * .36), R.ana, r * .3); if (!ARKA) dolu(elips(s * r * .82, y - r * .66, r * .2, r * .18), R.ic[2]); break;
        case 'boynuz': boynuz(X, Y + r * .2, r * .5, -Math.PI / 2 + s * .42, -s * .32, R.aksan); break;
        case 'uzunboynuz': boynuz(X, Y + r * .25, r * .75, -Math.PI / 2 + s * .55, -s * .4, R.aksan); break;
        case 'koc': { const p = new Path2D(), x0 = s * r * .6, y0 = y - r * .55; p.moveTo(x0, y0); p.bezierCurveTo(x0 + s * r * .9, y0 - r * .7, x0 + s * r * 1.35, y0 + r * .3, x0 + s * r * .65, y0 + r * .75); p.lineTo(x0 + s * r * .5, y0 + r * .48); p.bezierCurveTo(x0 + s * r * 1.0, y0 + r * .2, x0 + s * r * .7, y0 - r * .3, x0 - s * r * .1, y0 + r * .3); p.closePath(); parca(p, R.aksan, r * .3, { desen: g => { for (let i = 0; i < 3; i++) cizgi(yayYol(x0 + s * r * (.4 + i * .25), y0 - r * .3, x0 + s * r * (.3 + i * .25), y0 + r * .1, 0), R.aksan[1], .5); } }); break; }
        case 'geyik': { const bx = X * 1.1, by = Y + r * .1; boynuz(bx, by, r * .45, -Math.PI / 2 + s * .3, -s * .2, R.aksan); boynuz(bx + s * r * .3, by - r * .55, r * .3, -Math.PI / 2 + s * 1.1, 0, R.aksan); boynuz(bx + s * r * .1, by - r * .25, r * .28, -Math.PI / 2 - s * .25, 0, R.aksan); boynuz(bx + s * r * .45, by - r * .2, r * .25, -Math.PI / 2 + s * 1.4, 0, R.aksan); break; }
        case 'kristal': kristal(X, Y + r * .25, r * .36, a, R.aksan); kristal(X + s * r * .3, Y + r * .4, r * .22, a + s * .5, R.aksan); break;
        case 'alev': alev(X, Y + r * .35, r * .45, a - s * .05, R.ates); break;
        case 'yaprak': yaprak(X, Y + r * .3, r * .5, -Math.PI / 2 + s * .6, R.bitki); break;
        case 'anten': { const p = yayYol(s * r * .3, Y + r * .1, s * r * .75, Y - r * 1.05, -r * .25); cizgi(p, R.ana[0], 1.4); cizgi(p, R.ana[1], .7); parca(elips(s * r * .75, Y - r * 1.1, r * .2, r * .2), R.aksan, r * .2); break; }
        case 'yuzgec': parca(egri([s * r * .85, y - r * .2, s * r * 1.55, y - r * .95, s * r * 1.45, y - r * .1, s * r * 1.05, y + r * .35]), R.aksan, r * .35, { desen: g => { for (let i = 0; i < 3; i++) cizgi(yayYol(s * r * 1.0, y - r * .0, s * r * (1.25 + i * .08), y - r * (.75 - i * .25), 0), R.aksan[1], .5); } }); break;
        case 'kanatcik': for (let i = 0; i < 3; i++) parca(sivri(s * r * .9, y - r * (.1 + i * .25), s > 0 ? -.35 - i * .35 : Math.PI + .35 + i * .35, r * (.9 - i * .15), r * .18, s * .15), i === 1 ? R.aksan : R.ana, r * .2); break;
        case 'simsek': simsek(X, Y + r * .25, r * .5, a, R.aksan); break;
        case 'buz': kristal(X, Y + r * .25, r * .3, a, R.buz); kristal(X + s * r * .25, Y + r * .35, r * .2, a + s * .45, R.buz); break;
        case 'yarasa': parca(sivri(X * 1.2, Y + r * .3, -Math.PI / 2 + s * .55, r * 1.25, r * .5, -s * .12), R.ana, r * .4); if (!ARKA) dolu(sivri(X * 1.2, Y + r * .25, -Math.PI / 2 + s * .55, r * .85, r * .28, -s * .12), R.ic[2]); break;
        case 'tuy': parca(sivri(X * .7, Y + r * .15, -Math.PI / 2 + s * .22, r * 1.05, r * .2, s * .25), R.aksan, r * .2); break;
      }
    }
  }
  // baş üstü tek parça (orta)
  function tepeTek(tip, y, r, R) {
    if (!tip) return;
    const Y = y - r * .92;
    switch (tip) {
      case 'tekboynuz': parca(sivri(0, Y + r * .15, -Math.PI / 2, r * 1.2, r * .22), R.aksan, r * .25, { desen: g => { for (let i = 1; i < 4; i++) cizgi(yayYol(-r * .18 + i * .04 * r, Y - i * r * .25, r * .18 - i * .04 * r, Y - i * r * .25 - r * .08, 0), R.aksan[1], .45); } }); break;
      case 'alev': alev(-r * .05, Y + r * .3, r * .6, -Math.PI / 2, R.ates); break;
      case 'filiz': cizgi(yayYol(0, Y + r * .2, r * .05, Y - r * .35, r * .1), R.bitki[1], 1.2); yaprak(0, Y - r * .3, r * .4, -Math.PI / 2 - .9, R.bitki); yaprak(0, Y - r * .3, r * .4, -Math.PI / 2 + .9, R.bitki2); break;
      case 'cicek': cicek(0, Y - r * .05, r * .5, R); break;
      case 'kristal': kristal(0, Y + r * .25, r * .45, -Math.PI / 2, R.aksan); break;
      case 'tepelik': for (let i = -2; i <= 2; i++) parca(sivri(i * r * .12, Y + r * .25, -Math.PI / 2 + i * .32, r * (1.05 - Math.abs(i) * .15), r * .17, i * .05), i % 2 ? R.aksan : R.ana, r * .2); break;
      case 'damla': parca(egri([0, Y - r * .85, r * .38, Y - r * .05, 0, Y + r * .25, -r * .38, Y - r * .05]), R.aksan, r * .35, { parla: [-r * .1, Y - r * .2, r * .08] }); break;
      case 'yildiz': { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .2 : r * .45; pts.push(Math.cos(a) * rr, Y - r * .2 + Math.sin(a) * rr); } parca(cokgen(pts), R.aksan, r * .3, { gs: .3 }); break; }
      case 'hilal': { const p = new Path2D(); p.arc(0, Y - r * .1, r * .5, Math.PI * .15, Math.PI * .85, true); p.arc(0, Y - r * .3, r * .4, Math.PI * .8, Math.PI * .2, false); p.closePath(); parca(p, R.aksan, r * .3); break; }
      case 'mantar': parca(egri([-r * 1.45, y - r * .3, -r * 1.1, y - r * 1.25, 0, y - r * 1.65, r * 1.1, y - r * 1.25, r * 1.45, y - r * .3, 0, y - r * .55]), R.aksan, r * .9, { desen: g => { for (const [x, yy, k] of [[-r * .7, y - r * 1.05, .22], [r * .45, y - r * 1.3, .18], [r * .95, y - r * .7, .15], [-r * .1, y - r * .9, .13]]) dolu(elips(x, yy, r * k, r * k * .8), '#fbf8ff'); } }); break;
      case 'sapka': parca(egri([-r * 1.15, y - r * .45, -r * .55, y - r * 1.05, 0, y - r * 2.0, r * .55, y - r * 1.05, r * 1.15, y - r * .45, 0, y - r * .6]), R.aksan, r * .7, { desen: g => cizgi(yayYol(-r * .9, y - r * .7, r * .9, y - r * .7, r * .15), R.aksan[3], 1) }); break;
      case 'kavuk': parca(yumurta(0, y - r * .95, r * .95, r * .62, { alt: .7 }), rampa('#f4f0e8'), r * .6, { desen: g => { for (let i = -2; i <= 2; i++) cizgi(yayYol(i * r * .35 - r * .2, y - r * 1.4, i * r * .35 + r * .25, y - r * .5, 0), '#c8c0b0', .6); } }); parca(elips(0, y - r * 1.25, r * .22, r * .22), R.aksan, r * .2); break;
      case 'buhar': for (let i = 0; i < 3; i++) cizgi(yayYol(-r * .3 + i * r * .3, Y + r * .1, -r * .2 + i * r * .3, Y - r * .9, (i % 2 ? 1 : -1) * r * .25), '#f4f4ff', 1.3); break;
      case 'goz': { parca(elips(0, Y + r * .05, r * .32, r * .32), R.ana, r * .3); goz(0, Y + r * .05, r * .2, 'iri', R.iris); break; }
      default: tac(0, y - r * .95, r * .8, tip, R);
    }
  }
  function yuzCiz(P, hy, r, R) {
    if (ARKA) return;
    const Y = P.yuz || {}, stil = Y.goz || 'iri', gs = r * .33 * (Y.boy || 1), ex = r * .44 * (Y.ara || 1), ey = hy + r * (Y.gy ?? .02);
    // burun/ağızlık
    if (Y.burun === 'agizlik') { parca(yumurta(0, hy + r * .5, r * .5, r * .34), R.karin, r * .3, { cizgi: false, gs: .3 }); dolu(egri([-r * .13, hy + r * .3, r * .13, hy + r * .3, 0, hy + r * .43]), '#2a1a2a'); }
    if (Y.burun === 'nokta') dolu(elips(0, hy + r * .32, r * .08, r * .06), '#2a1a2a');
    if (Y.burun === 'gaga') { const gl = r * (Y.gaga || .6); parca(egri([-r * .28, hy + r * .2, r * .28, hy + r * .2, r * .05, hy + r * .25 + gl, -r * .05, hy + r * .25 + gl]), R.gaga, r * .25, { gs: .35 }); cizgi(yayYol(-r * .25, hy + r * .32, r * .25, hy + r * .32, r * .05), R.gaga[0], .6); }
    if (Y.burun === 'hortum') { parca(kapsul(0, hy + r * .3, r * .15, hy + r * 1.35, r * .3, r * .18), R.ana, r * .25, { desen: g => { for (let i = 1; i < 4; i++) cizgi(yayYol(-r * .25, hy + r * (.4 + i * .25), r * .3, hy + r * (.4 + i * .25), r * .05), R.ana[1], .5); } }); }
    if (Y.yanak) for (const s of IKI) dolu(elips(s * r * .72, hy + r * .38, r * .17, r * .1), karis(R.ana[2], '#ff6a8a', .45));
    if (Y.desen === 'maske') { dolu(egri([-r * 1.0, ey - r * .25, 0, ey - r * .05, r * 1.0, ey - r * .25, r * .8, ey + r * .3, 0, ey + r * .15, -r * .8, ey + r * .3]), R.desen[1]); }
    if (Y.desen === 'gozalti') for (const s of IKI) dolu(sivri(s * ex, ey + gs * .7, Math.PI / 2 + s * .3, r * .45, r * .08), R.aksan[2]);
    // gözler
    const sayi = Y.sayi || (stil === 'tek' ? 1 : 2);
    if (sayi === 1) goz(0, ey, gs * 1.35, stil === 'iri' ? 'iri' : stil, R.iris, false, Y.kizgin);
    else for (const s of IKI) goz(s * ex, ey, gs, stil, R.iris, false, Y.kizgin);
    if (sayi === 3) goz(0, ey - r * .45, gs * .75, stil, R.iris, false, Y.kizgin);
    if (sayi === 4) for (const s of IKI) goz(s * ex * .55, ey - r * .42, gs * .6, stil, R.iris, false, 0);
    // ağız
    const ay = hy + r * (Y.burun === 'agizlik' ? .58 : Y.burun === 'gaga' ? .9 : .48);
    if (Y.burun !== 'gaga') {
      const a = Y.agiz || 'gulum';
      if (a === 'dis') { cizgi(yayYol(-r * .35, ay, r * .35, ay, r * .12), '#1c1428', .8); for (const s of IKI) dolu(cokgen([s * r * .22, ay + r * .05, s * r * .1, ay + r * .05, s * r * .17, ay + r * .32]), '#fbf8ff'); }
      else if (a === 'genis') { dolu(yumurta(0, ay + r * .05, r * .42, r * .25, { ust: .3 }), '#5a1a2a'); dolu(elips(0, ay + r * .18, r * .2, r * .08), '#e86a7a'); for (const s of IKI) dolu(cokgen([s * r * .32, ay, s * r * .18, ay, s * r * .25, ay + r * .18]), '#fbf8ff'); }
      else if (a === 'kiskac') { for (const s of IKI) parca(sivri(s * r * .25, ay - r * .05, Math.PI / 2 - s * .5, r * .5, r * .12, s * .3), R.aksan, r * .15); }
      else agiz(r * .05, ay, r * .3, a, R.ana);
    }
    // alın
    const A = Y.alin, aY = hy - r * .52;
    if (A === 'tas') parca(cokgen([0, aY - r * .2, r * .14, aY, 0, aY + r * .18, -r * .14, aY]), R.aksan, r * .15, { gs: .4, is: .4 });
    if (A === 'goz') { dolu(elips(0, aY, r * .2, r * .13), '#1c1428'); dolu(elips(0, aY, r * .15, r * .09), R.aksan[3]); dolu(elips(0, aY, r * .05, r * .08), '#1c1428'); }
    if (A === 'hilal') { const p = new Path2D(); p.arc(0, aY, r * .17, Math.PI * .6, Math.PI * 1.9); p.arc(r * .06, aY - r * .03, r * .13, Math.PI * 1.8, Math.PI * .7, true); p.closePath(); dolu(p, R.aksan[3]); }
    if (A === 'yildiz') { const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .07 : r * .17; pts.push(Math.cos(a) * rr, aY + Math.sin(a) * rr); } dolu(cokgen(pts), R.aksan[3]); }
    if (A === 'damla') dolu(egri([0, aY - r * .2, r * .1, aY + r * .05, 0, aY + r * .12, -r * .1, aY + r * .05]), R.aksan[3]);
    if (A === 'cizgi') for (const s of IKI) dolu(sivri(s * r * .12, aY + r * .1, -Math.PI / 2 + s * .25, r * .35, r * .05), R.desen[1]);
  }
  // gövde deseni
  function govdeDesen(tip, cy, w, h, R) {
    if (!tip) return;
    switch (tip) {
      case 'serit': for (let i = -1; i <= 1; i++) for (const s of IKI) dolu(sivri(s * w * 1.05, cy + i * h * .42, s > 0 ? Math.PI : 0, w * .55, h * .12), R.desen[1]); break;
      case 'benek': for (const [x, y, k] of [[-.55, -.3, .16], [.5, -.45, .13], [.6, .2, .17], [-.6, .35, .12], [0, -.65, .11]]) dolu(elips(x * w, cy + y * h, w * k, w * k * .85), R.desen[2]); break;
      case 'halka': for (let i = -1; i <= 1; i++) dolu(yumurta(0, cy + i * h * .45, w * 1.1, h * .08), R.desen[1]); break;
      case 'rumi': { const y0 = cy + h * .05, s = Math.min(w, h) * .55; dolu(egri([0, y0 + s, -s * .55, y0 + s * .1, -s * .45, y0 - s * .55, -s * .15, y0 - s * .2, 0, y0 - s * .75, s * .15, y0 - s * .2, s * .45, y0 - s * .55, s * .55, y0 + s * .1]), R.aksan[2]); dolu(egri([0, y0 + s * .55, -s * .2, y0, 0, y0 - s * .35, s * .2, y0]), R.aksan[4]); break; }
      case 'yildiz': for (const [x, y] of [[-.5, -.3], [.45, -.5], [.2, .25], [-.35, .45], [.65, .1]]) { const X = x * w, Y = cy + y * h, q = w * .09; dolu(cokgen([X, Y - q * 2, X + q * .5, Y - q * .5, X + q * 2, Y, X + q * .5, Y + q * .5, X, Y + q * 2, X - q * .5, Y + q * .5, X - q * 2, Y, X - q * .5, Y - q * .5]), R.aksan[4]); } break;
      case 'zirh': for (let i = 0; i < 3; i++) parca(egri([-w * .7, cy - h * .55 + i * h * .45, w * .7, cy - h * .55 + i * h * .45, w * .55, cy - h * .2 + i * h * .45, -w * .55, cy - h * .2 + i * h * .45]), R.aksan, h * .2, { gs: .35 }); break;
      case 'damar': for (const s of IKI) cizgi(egri([s * w * .1, cy - h * .7, s * w * .45, cy - h * .2, s * w * .2, cy + h * .25, s * w * .55, cy + h * .7], false), R.aksan[3], 1.1); break;
      case 'goz': for (const [x, y, k] of [[-.5, -.2, .2], [.5, -.2, .2], [0, .4, .24]]) { dolu(elips(x * w, cy + y * h, w * k, w * k * .7), R.aksan[2]); dolu(elips(x * w, cy + y * h, w * k * .45, w * k * .45), '#1c1428'); } break;
      case 'elmas': parca(cokgen([0, cy - h * .35, w * .28, cy, 0, cy + h * .35, -w * .28, cy]), R.aksan, w * .25, { gs: .45, is: .35, parla: [-w * .06, cy - h * .12, w * .05] }); break;
      case 'cini': { const s = Math.min(w, h) * .5; cizgi(elips(0, cy, s, s), R.aksan[1], 1); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; dolu(elips(Math.cos(a) * s * .55, cy + Math.sin(a) * s * .55, s * .22, s * .14, a), R.aksan[2]); } dolu(elips(0, cy, s * .25, s * .25), R.desen[2]); break; }
      case 'kalp': dolu(egri([0, cy + h * .45, -w * .45, cy - h * .05, -w * .25, cy - h * .45, 0, cy - h * .2, w * .25, cy - h * .45, w * .45, cy - h * .05]), R.aksan[2]); break;
      case 'simsek': for (const s of IKI) simsek(s * w * .55, cy - h * .3, w * .35, Math.PI / 2 - s * .4, R.aksan); break;
      case 'pul': for (let j = 0; j < 4; j++) for (let i = -2; i <= 2; i++) cizgi(yayYol(i * w * .32 - w * .15 + (j % 2) * w * .16, cy - h * .5 + j * h * .32, i * w * .32 + w * .15 + (j % 2) * w * .16, cy - h * .5 + j * h * .32, w * .14), R.ana[1], .55); break;
    }
  }
  // arka plan (gövde ardı)
  function arkaCiz(tip, P, C, R) {
    if (!tip) return;
    const { hy, r, cy, w, h } = C;
    switch (tip) {
      case 'hale': { const p = elips(0, hy - r * .1, r * 1.75, r * 1.75); cizgi(p, R.aksan[1], 2.6); cizgi(p, R.aksan[3], 1.3); break; }
      case 'isin': for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .36; parca(sivri(Math.cos(a) * r * .9, hy + Math.sin(a) * r * .9, a, r * (i % 2 ? .75 : 1.1), r * .22), i % 2 ? R.ana : R.aksan, r * .2); } break;
      case 'yaka': { const pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, rr = r * (i % 2 ? 1.35 : 1.85); pts.push(Math.cos(a) * rr, hy + r * .25 + Math.sin(a) * rr * .92); } parca(egri(pts), R.yele, r * 1.2, { gs: .18 }); break; }
      case 'alevyaka': for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .5; alev(Math.cos(a) * r * .8, hy + r * .2 + Math.sin(a) * r * .8, r * .6, a, R.ates); } break;
      case 'yaprakyaka': for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * .45; yaprak(Math.cos(a) * r * .75, hy + r * .2 + Math.sin(a) * r * .75, r * .55, a, i % 2 ? R.bitki : R.bitki2); } break;
      case 'kristal': for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * .5; kristal(Math.cos(a) * r * .8, hy + Math.sin(a) * r * .8, r * (i % 2 ? .3 : .42), a, R.aksan); } break;
      case 'kabuk': parca(yumurta(0, cy - h * .1, w * 1.35, h * 1.15, { ust: 1.1 }), R.aksan, w, { desen: g => { for (let i = -2; i <= 2; i++) cizgi(yayYol(i * w * .45, cy - h * 1.2, i * w * .6, cy + h * .9, 0), R.aksan[1], .7); } }); break;
      case 'pelerin': parca(sim([0, cy - h * .9, w * 1.05, cy - h * .8, w * 1.45, cy + h * .7, w * 1.25, -0.5, 0, -1]), R.aksan, w, { gs: .25 }); break;
      case 'disli': { const pts = [], n = 24, rr = r * 1.7; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = (i % 2 ? .82 : 1) * rr; pts.push(Math.cos(a) * k, hy + Math.sin(a) * k); } parca(cokgen(pts), R.aksan, rr, { gs: .2 }); dolu(elips(0, hy, rr * .62, rr * .62), R.aksan[0]); break; }
      case 'yildiz': { const pts = []; for (let i = 0; i < 16; i++) { const a = -Math.PI / 2 + i * Math.PI / 8, k = i % 2 ? r * .9 : r * 2.0; pts.push(Math.cos(a) * k, hy + Math.sin(a) * k); } parca(cokgen(pts), R.aksan, r, { gs: .15 }); break; }
      case 'diken': for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .42; parca(sivri(Math.cos(a) * w * .7, cy - h * .2 + Math.sin(a) * h * .8, a, w * (i % 2 ? .7 : 1.0), w * .2), R.aksan, w * .2, { gs: .3 }); } break;
      case 'hilal': { const p = new Path2D(); p.arc(0, hy, r * 1.9, Math.PI * .1, Math.PI * .9, true); p.arc(0, hy - r * .35, r * 1.6, Math.PI * .85, Math.PI * .15, false); p.closePath(); parca(p, R.aksan, r * .5); break; }
      case 'bulut': for (const [x, y, k] of [[-1.1, .3, .6], [1.1, .3, .6], [-.6, -.3, .7], [.6, -.3, .7], [0, -.55, .8]]) parca(elips(x * w * 1.1, cy + y * h, w * k, w * k * .8), R.karin, w * k, { gs: .12 }); break;
      case 'su': for (const s of IKI) parca(egri([s * w * .5, cy + h * .9, s * w * 1.9, cy - h * .2, s * w * 1.3, cy - h * 1.1, s * w * 1.55, cy - h * .3, s * w * .9, cy + h * .5]), R.aksan, w * .4, { gs: .25 }); break;
    }
  }
  function kolCiz(tip, P, C, R, on) {
    if (!tip || tip === 'yok') return;
    const { cy, w, h } = C, sx = w * .82, sy = cy - h * .35, L = (P.kolUz || 1) * h * .9, k = (P.kolKal || 1) * w * .22;
    const poz = P.poz || 'yan';
    for (const s of IKI) {
      const ex = s * (sx + (poz === 'acik' ? L * .75 : poz === 'on' ? -L * .3 : L * .35)), ey = sy + (poz === 'acik' ? -L * .45 : L * .75);
      if ((poz === 'on') !== !!on) continue;
      if (tip === 'dokunac') { let px = s * sx, py = sy; for (let i = 0; i < 6; i++) { const t = (i + 1) / 6, nx = s * (sx + L * .5 * t) + Math.sin(t * 5) * w * .12 * s, ny = sy + L * t * 1.05; parca(kapsul(px, py, nx, ny, k * (1 - i * .12), k * (1 - (i + 1) * .12)), R.ana, k, { gs: .25, cizgi: i === 0 ? undefined : undefined }); px = nx; py = ny; } continue; }
      if (tip === 'yaprak') { yaprak(s * sx, sy, L * .5, Math.atan2(ey - sy, ex - s * sx), R.bitki); continue; }
      if (tip === 'kanat') { G.save(); if (s < 0) G.scale(-1, 1); kanat(sx * .8, sy + h * .1, L * .75, 'katli', R, false); G.restore(); continue; }
      if (tip === 'alev') { alev(s * sx, sy, L * .4, Math.atan2(ey - sy, ex - s * sx), R.ates); continue; }
      const kk = tip === 'kalin' ? k * 1.5 : tip === 'ince' ? k * .6 : k;
      parca(kapsul(s * sx, sy, ex, ey, kk, kk * .85), R.ana, kk, { gs: .25 });
      if (tip === 'kiskac') { G.save(); G.translate(ex, ey + kk * .5); if (s > 0) G.scale(-1, 1); kiskac(0, 0, w * .38, R.aksan); G.restore(); continue; }
      const el = tip === 'kalin' ? kk * 1.35 : kk * 1.15;
      parca(elips(ex, ey + kk * .3, el, el * .9), P.yumruk ? R.aksan : R.ana, el, { gs: .25 });
      if (tip === 'pence' || tip === 'kalin') for (let i = -1; i <= 1; i++) dolu(sivri(ex + i * el * .5, ey + kk * .3 + el * .7, Math.PI / 2 + i * .25, el * .7, el * .17), '#fbf8ff');
    }
  }
  function bacakCiz(tip, P, C, R) {
    if (!tip || tip === 'yok') return;
    const { cy, w, h, L } = C, hx = w * (P.bacakAra || .5), hipY = cy + h * .55;
    if (tip === 'cok') { for (let i = 0; i < 3; i++) for (const s of IKI) { const x0 = s * w * (.3 + i * .25), p = new Path2D(); p.moveTo(x0, hipY - h * .2); p.quadraticCurveTo(s * w * (1.0 + i * .35), hipY - h * .6, s * w * (1.05 + i * .4), 0); cizgi(p, R.ana[0], 2.6); cizgi(p, R.ana[2], 1.3); } return; }
    for (const s of IKI) {
      const fx = s * hx * (tip === 'ince' ? 1.15 : 1.05), k = w * (tip === 'kalin' ? .36 : tip === 'ince' ? .14 : .26);
      if (tip === 'ince') { const kx = s * hx * 1.35, ky = hipY + (0 - hipY) * .5; parca(kapsul(s * hx, hipY, kx, ky, k * 1.4, k), R.ana, k); parca(kapsul(kx, ky, fx, -k, k, k * .8), R.ana, k); }
      else parca(kapsul(s * hx, hipY, fx, -k * .9, k, k * .95), R.ana, k, { gs: .25 });
      const ay = tip === 'toynak' ? rampa('#4a3a3a') : R.ana;
      parca(yumurta(fx + s * k * .15, -k * .55, k * 1.25, k * .62, { ust: 1.15 }), ay, k, { gs: .3 });
      if (tip === 'pence' || P.pence) for (let i = -1; i <= 1; i++) dolu(sivri(fx + s * k * .15 + i * k * .55, -k * .2, Math.PI / 2, k * .5, k * .15), '#fbf8ff');
    }
  }
  function kanatlar(tip, P, C, R) {
    if (!tip) return;
    const { cy, w, h } = C, s = (P.kanatBoy || 1) * h * 1.05, x0 = w * .35, y0 = cy - h * .45;
    if (tip === 'alev') { for (const k of IKI) for (let i = 0; i < 3; i++) alev(k * (x0 + w * .3), y0 + i * h * .25, s * (.6 - i * .12), -Math.PI / 2 + k * (.7 + i * .35), R.ates); return; }
    if (tip === 'kristal') { for (const k of IKI) for (let i = 0; i < 3; i++) kristal(k * x0, y0 + i * h * .2, s * (.4 - i * .08), -Math.PI / 2 + k * (.6 + i * .4), R.aksan); return; }
    if (tip === 'yaprak') { for (const k of IKI) for (let i = 0; i < 3; i++) yaprak(k * x0, y0 + i * h * .2, s * (.55 - i * .1), -Math.PI / 2 + k * (.55 + i * .4), i % 2 ? R.bitki2 : R.bitki); return; }
    if (tip === 'ruh') { for (const k of IKI) parca(egri([k * x0, y0, k * (x0 + s * 1.2), y0 - s * .7, k * (x0 + s * 1.05), y0 - s * .1, k * (x0 + s * 1.3), y0 + s * .25, k * (x0 + s * .6), y0 + s * .45]), R.aksan, s * .4, { gs: .2 }); return; }
    if (tip === 'yelken') { for (const k of IKI) parca(egri([k * x0, y0 + h * .3, k * (x0 + s * .4), y0 - s * .9, k * (x0 + s * 1.1), y0 - s * .5, k * (x0 + s * .8), y0 + h * .4]), R.aksan, s * .4, { gs: .2, desen: g => { for (let i = 0; i < 3; i++) cizgi(yayYol(k * x0, y0 + h * .3, k * (x0 + s * (.4 + i * .25)), y0 - s * (.85 - i * .15), 0), R.aksan[1], .6); } }); return; }
    aynala(() => kanat(x0, y0, s, tip, R, false));
  }
  function sonsus(liste, C, R) {
    if (!liste) return;
    const { hy, r, cy, w, h } = C;
    susla(liste.filter(x => x !== 'aura'), { x: 0, y: cy, r: Math.max(w, h), ust: hy - r, R, hx: 0, hy, hr: r });
    if (liste.includes('aura')) { G.save(); G.globalCompositeOperation = 'destination-over'; for (const [a0, a1, k] of [[2.3, 4.0, 1], [5.4, 7.1, 1], [3.7, 5.7, 1.12]]) { const p = new Path2D(); p.ellipse(0, (hy + cy) / 2, (w + r) * 1.15 * k, (cy - hy + h + r) * .72 * k, 0, a0, a1); cizgi(p, k > 1 ? R.aksan[2] : R.aksan[3], k > 1 ? .8 : 1.3); } G.restore(); }
  }
  PLAN.on = (P, R) => {
    const g = P.govde || {}, sk = g.sekil || 'kure', w = (g.w || 9) * (P.boy || 1), h = (g.h || 9) * (P.boy || 1);
    const bt = P.bacak || 'kisa', L = bt === 'yok' ? 0 : (P.bacakUz ?? 4) * (P.boy || 1);
    const yilan = sk === 'yilan';
    const cy = yilan ? -h * .55 - 1 : -(L + h * .82);
    const b = P.bas || {}, r = (b.r || 8) * (P.boy || 1), birlesik = b.birlesik;
    const hy = birlesik ? cy - h * .2 : yilan ? cy - h * 2.2 - r * .2 : cy - h * .78 - r * (P.boyun ?? .55);
    const C = { hy, r, cy, w, h, L };
    // 1) arka
    arkaCiz(P.arka, P, C, R);
    kanatlar(P.kanat, P, C, R);
    if (P.kuyruk) { const ks = (P.kuyrukBoy || 1) * h * 1.15; kuyruk(P.kuyruk, w * .55, cy + h * .45, ks, R, -.6); if (P.ciftKuyruk) aynala(() => kuyruk(P.kuyruk, w * .55, cy + h * .45, ks, R, -.6)); }
    if (P.basSayi > 1) for (const s of IKI) { const bx = s * w * 1.0, by = hy + r * .35, rr = r * .78; parca(kapsul(s * w * .5, cy - h * .3, bx, by, w * .28, rr * .45), R.ana, w * .28); G.save(); G.translate(bx, 0); tepeCift(b.kulak, by, rr, R, .9); parca(basYol(b.sekil, by, rr), R.ana, rr); G.restore(); if (!ARKA) { for (const q of IKI) goz(bx + q * rr * .38, by, rr * .3, (P.yuz || {}).goz === 'tek' ? 'keskin' : ((P.yuz || {}).goz || 'keskin'), R.iris); agiz(bx + rr * .05, by + rr * .5, rr * .28, (P.yuz || {}).agiz || 'dis', R.ana); } }
    if (P.basSayi > 3) for (const s of IKI) { const bx = s * w * 1.55, by = hy + r * 1.2, rr = r * .62; parca(kapsul(s * w * .8, cy - h * .1, bx, by, w * .22, rr * .45), R.uzak, w * .22); G.save(); G.translate(bx, 0); parca(basYol(b.sekil, by, rr), R.uzak, rr); G.restore(); if (!ARKA) for (const q of IKI) goz(bx + q * rr * .38, by, rr * .3, 'keskin', R.iris); }
    if (b.kulakArka !== false) tepeCift(b.kulak, hy, r, R, b.kulakAra);
    // 2) bacaklar + gövde
    if (yilan) {
      for (let i = 0; i < 3; i++) { const yy = -h * (.55 + i * .95), ww = w * (1.25 - i * .22); parca(yumurta(0, yy, ww, h * .6), i % 2 ? R.uzak : R.ana, h * .6, { desen: g => { dolu(yumurta(0, yy + h * .3, ww * .7, h * .22), R.karin[2]); if (P.desen === 'pul' || P.desen === 'halka') govdeDesen(P.desen, yy, ww, h * .5, R); } }); }
      parca(kapsul(0, -h * 2.4, 0, hy + r * .5, w * .45, w * .38), R.ana, w * .4, { desen: g => dolu(kapsul(0, -h * 2.4, 0, hy + r * .6, w * .22, w * .18), R.karin[2]) });
    } else {
      bacakCiz(bt, P, C, R);
      const gp = govdeYol(sk, cy, w, h);
      parca(gp, R.ana, Math.max(w, h), { desen: gg => { if (P.karin !== false && !ARKA) parca(yumurta(0, cy + h * .2, w * .58, h * .62), R.karin, w * .5, { cizgi: false, gs: .2 }); govdeDesen(P.desen, cy, w, h, R); if (P.sirt && P.sirt.length) {} } });
      if (P.yumurtaKabuk) parca(egri([-w * 1.05, cy + h * .1, -w * .5, cy - h * .1, -w * .1, cy + h * .2, w * .4, cy - h * .15, w * 1.05, cy + h * .1, w * .95, cy + h * 1.0, -w * .95, cy + h * 1.0]), rampa('#f4ecd8'), w, { gs: .2 });
    }
    kolCiz(P.kol, P, C, R, false);
    // 3) baş
    if (!birlesik) {
      if (P.yele) arkaCiz(P.yele === true ? 'yaka' : P.yele, P, C, R);
      parca(basYol(b.sekil, hy, r), R.ana, r, { parla: [-r * .4, hy - r * .55, r * .13], desen: gg => { if (P.yuzDesen === 'karin') parca(yumurta(0, hy + r * .35, r * .75, r * .55), R.karin, r * .4, { cizgi: false, gs: .2 }); } });
    }
    if (b.kulakArka === false) tepeCift(b.kulak, hy, r, R, b.kulakAra);
    tepeTek(b.tepe, hy, r, R);
    yuzCiz(P, hy, r, R);
    kolCiz(P.kol, P, C, R, true);
    sonsus(P.sus, C, R);
  };
  TS.PLAN = PLAN;

  // ---------------- desen (gövde içine, klip içinde) ----------------
  function desen(tip, x, y, r, R, L) {
    const c = R.desen[1], c2 = R.desen[2]; L = L || r;
    if (tip === 'serit') for (let i = -2; i <= 2; i++) dolu(sivri(x + i * L * .32, y - r * 1.1, Math.PI / 2 + .15, r * 1.0, r * .14), c);
    if (tip === 'benek') { for (let i = 0; i < 6; i++) dolu(elips(x - L * .6 + ((i * 37) % 11) / 11 * L * 1.2, y - r * .6 + ((i * 23) % 7) / 7 * r * .9, r * .16, r * .13), c2); }
    if (tip === 'halka') for (let i = -2; i <= 2; i++) dolu(yumurta(x + i * L * .32, y, r * .1, r * 1.2), c);
    if (tip === 'sirtbant') dolu(yumurta(x + L * .1, y - r * .8, L * 1.1, r * .45), c);
    if (tip === 'yildiz') for (let i = 0; i < 5; i++) dolu(cokgen([x - L * .5 + i * L * .25, y - r * .5 + (i % 2) * r * .4 - r * .2, x - L * .5 + i * L * .25 + r * .1, y - r * .5 + (i % 2) * r * .4, x - L * .5 + i * L * .25, y - r * .5 + (i % 2) * r * .4 + r * .2, x - L * .5 + i * L * .25 - r * .1, y - r * .5 + (i % 2) * r * .4]), R.aksan[4]);
    if (tip === 'pul') for (let j = 0; j < 3; j++) for (let i = -3; i <= 3; i++) cizgi(yayYol(x + i * r * .35 - r * .17, y - r * .5 + j * r * .4, x + i * r * .35 + r * .17, y - r * .5 + j * r * .4, r * .18), c, .6);
    if (tip === 'damar') for (let i = 0; i < 3; i++) cizgi(yayYol(x - L * .6, y - r * .3 + i * r * .35, x + L * .6, y - r * .2 + i * r * .3, r * .25 * (i % 2 ? 1 : -1)), R.aksan[3], .8);
    if (tip === 'maske') dolu(yumurta(x - L * .35, y - r * .3, L * .35, r * .35), c);
    if (tip === 'cizgi') cizgi(yayYol(x - L * .7, y, x + L * .7, y - r * .1, -r * .4), R.aksan[3], 1.2);
  }
  // ---------------- sırt süsleri ----------------
  function sirtSus(tip, x, y, L, R, dik) {
    const n = 4;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), px = dik ? x + Math.sin(t * 2) * 2 : x - L * .35 + t * L * .7, py = dik ? y - L * .1 + t * L * .4 : y + Math.abs(t - .45) * 3, a = dik ? -.2 : -Math.PI / 2 + .35;
      const s = 3.2 * (1.2 - Math.abs(t - .4));
      if (tip === 'diken') parca(sivri(px, py, dik ? .05 - Math.PI / 2 + 1.2 : a, s * 1.4, s * .5, -.1), R.aksan, s * .4, { gs: .3 });
      if (tip === 'kristal') kristal(px, py, s * .55, dik ? -Math.PI / 4 : a, R.aksan);
      if (tip === 'yaprak') yaprak(px, py, s * .6, a - .2, R.bitki);
      if (tip === 'alev') alev(px, py, s * .55, a, R.ates);
      if (tip === 'buz') kristal(px, py, s * .45, a, R.buz);
      if (tip === 'tas') parca(egri([px - s * .6, py + s * .3, px - s * .4, py - s * .6, px + s * .5, py - s * .55, px + s * .7, py + s * .3]), R.tas, s * .5, { gs: .35 });
      if (tip === 'levha') parca(cokgen([px - s * .6, py + s * .2, px - s * .2, py - s * .9, px + s * .5, py - s * .6, px + s * .6, py + s * .2]), R.aksan, s * .5, { gs: .35, parla: [px - s * .1, py - s * .4, s * .12] });
      if (tip === 'simsek') simsek(px, py, s * .55, a, R.aksan);
      if (tip === 'cicek' && i % 2 === 0) cicek(px, py - s * .2, s * .55, R);
      if (tip === 'mantar' && i % 2 === 0) parca(yumurta(px, py - s * .4, s * .9, s * .55, { alt: .3 }), R.aksan, s * .5, { desen: g => dolu(elips(px - s * .3, py - s * .6, s * .2, s * .15), '#ffffff') });
    }
  }
  function cicek(x, y, s, R) {
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; parca(elips(x + Math.cos(a) * s * .55, y + Math.sin(a) * s * .55, s * .45, s * .35, a), R.cicek, s * .35, { gs: .2 }); }
    parca(elips(x, y, s * .35, s * .35), rampa('#ffd24a'), s * .3, { gs: .2 });
  }
  // ---------------- serbest süsler ----------------
  // C: { x, y, r, ust, R, hx, hy, hr }
  function susla(liste, C) {
    const R = C.R;
    for (const s of liste) {
      switch (s) {
        case 'yele_alev': for (let i = 0; i < 3; i++) alev(C.hx + C.hr * (.5 + i * .3), C.hy - C.hr * (.4 - i * .5), C.hr * (.55 - i * .08), -Math.PI / 2 + .9 + i * .3, R.ates); break;
        case 'tepe_alev': alev(C.hx + C.hr * .1, C.hy - C.hr * .85, C.hr * .55, -Math.PI / 2 + .25, R.ates); break;
        case 'tepe_yaprak': yaprak(C.hx + C.hr * .1, C.hy - C.hr * .9, C.hr * .5, -Math.PI / 2 + .5, R.bitki); yaprak(C.hx, C.hy - C.hr * .9, C.hr * .4, -Math.PI / 2 - .6, R.bitki2); break;
        case 'tepe_cicek': cicek(C.hx + C.hr * .3, C.hy - C.hr * .95, C.hr * .4, R); break;
        case 'tepe_kristal': kristal(C.hx + C.hr * .1, C.hy - C.hr * .8, C.hr * .35, -Math.PI / 2 + .2, R.aksan); break;
        case 'tepe_damla': parca(egri([C.hx + C.hr * .2, C.hy - C.hr * 1.8, C.hx + C.hr * .55, C.hy - C.hr * .9, C.hx - C.hr * .1, C.hy - C.hr * .9]), R.aksan, C.hr * .3); break;
        case 'aura': { G.save(); G.globalCompositeOperation = 'destination-over'; const rx = C.r * 1.28, ry = C.r * 1.12, cy = C.y - C.r * .15;
          for (const [a0, a1, k] of [[2.4, 4.3, 1], [5.2, 7.0, 1], [3.6, 5.6, 1.16]]) { const p = new Path2D(); p.ellipse(C.x, cy, rx * k, ry * k, 0, a0, a1); cizgi(p, k > 1 ? R.aksan[2] : R.aksan[3], k > 1 ? .7 : 1.1); }
          G.restore(); break; }
        case 'yorunge': for (let i = 0; i < 3; i++) { const a = i * 2.1 + .4; parca(elips(C.x + Math.cos(a) * C.r * 1.35, C.y + Math.sin(a) * C.r * .9 - C.r * .2, C.r * .16, C.r * .16), R.aksan, C.r * .15, { parla: [C.x + Math.cos(a) * C.r * 1.35 - 1, C.y + Math.sin(a) * C.r * .9 - C.r * .2 - 1, C.r * .05] }); } break;
        case 'kivilcim': for (let i = 0; i < 3; i++) simsek(C.x + C.r * (1.1 - i * .9), C.y - C.r * (1.0 + (i % 2) * .4), C.r * .3, -Math.PI / 2 + .4 * (i - 1), R.aksan); break;
        case 'buz_omuz': for (let i = 0; i < 3; i++) kristal(C.x + C.r * (.1 + i * .35), C.ust + C.r * .35, C.r * (.35 - i * .06), -Math.PI / 2 + .3 + i * .35, R.buz); break;
        case 'boyun_atki': parca(egri([C.hx - C.hr * .7, C.hy + C.hr * .7, C.hx + C.hr * .9, C.hy + C.hr * .6, C.hx + C.hr * 1.5, C.hy + C.hr * 1.4, C.hx + C.hr * .9, C.hy + C.hr * 1.1, C.hx - C.hr * .5, C.hy + C.hr * 1.15]), R.aksan, C.hr * .3); break;
        case 'goz_cevre': break;
        case 'zincir': for (let i = 0; i < 5; i++) cizgi(elips(C.x - C.r + i * C.r * .5, C.y + C.r * .2 + Math.sin(i) * 2, C.r * .2, C.r * .14), '#8a8aa8', .8); break;
        case 'nazar': { const x = C.x - C.r * .1, y = C.y; parca(elips(x, y, C.r * .38, C.r * .38), rampa('#2a5ad8'), C.r * .3, { gs: .2 }); dolu(elips(x, y, C.r * .26, C.r * .26), '#fbf8ff'); dolu(elips(x, y, C.r * .16, C.r * .16), '#5ab0f0'); dolu(elips(x, y, C.r * .08, C.r * .08), '#1c1428'); break; }
        case 'kalkan_gogus': parca(egri([C.x - C.r * .6, C.y - C.r * .3, C.x + C.r * .3, C.y - C.r * .35, C.x + C.r * .25, C.y + C.r * .4, C.x - C.r * .2, C.y + C.r * .7, C.x - C.r * .6, C.y + C.r * .35]), R.aksan, C.r * .4, { parla: [C.x - C.r * .35, C.y - C.r * .1, C.r * .08] }); break;
        case 'pelerin': break;
        case 'damlalar': for (let i = 0; i < 3; i++) parca(egri([C.x - C.r * .8 + i * C.r * .8, C.y + C.r * .9, C.x - C.r * .65 + i * C.r * .8, C.y + C.r * 1.35, C.x - C.r * .95 + i * C.r * .8, C.y + C.r * 1.35]), R.aksan, C.r * .15, { cizgi: false }); break;
        case 'yildizlar': for (let i = 0; i < 4; i++) { const x = C.x + C.r * (-1.3 + i * .85), y = C.ust - C.r * (.2 + (i % 2) * .4); dolu(cokgen([x, y - 2.2, x + .6, y - .6, x + 2.2, y, x + .6, y + .6, x, y + 2.2, x - .6, y + .6, x - 2.2, y, x - .6, y - .6]), R.aksan[4]); } break;
      }
    }
  }
  TS.susla = susla; TS.desen = desen;

  // ---------------- NESNE ÇİZİCİLERİ (eşya ruhları) ----------------
  // her biri { x, y, r, fx?, fy?, fr? } döndürür: yüz merkezi ve boyu
  const NESNE = {};
  NESNE.kure = (R, s) => { const r = 9 * s, y = -r - 2; parca(elips(0, y, r, r), R.ana, r, { parla: [-r * .4, y - r * .45, r * .15] }); return { x: 0, y, r }; };
  // yardımcı: yüz anahtarı
  const F = (x, y, r, fr = .8, fx = 0, fy = 0) => ({ x, y, r, fr, fx, fy });
  NESNE.mum = (R, s) => { const w = 5 * s, h = 12 * s; parca(cokgen([-w * 1.6, 0, w * 1.6, 0, w * 1.1, -2 * s, -w * 1.1, -2 * s]), R.aksan, 3 * s); parca(yumurta(0, -h * .55 - 2 * s, w, h * .55, { ust: .9 }), R.karin, w, { desen: g => dolu(egri([-w, -h * 1.05, -w * .4, -h * .7, 0, -h * .95, w * .6, -h * .75, w, -h * 1.0, w, -h * 1.3, -w, -h * 1.3]), R.karin[3]) }); alev(0, -h - 2 * s, 4.5 * s, -Math.PI / 2, R.ates2 || rampa('#b89aff')); return F(0, -h * .5 - 2 * s, w * 1.2, .7); };
  NESNE.sandik = (R, s) => { const w = 12 * s, h = 9 * s; parca(cokgen([-w, 0, w, 0, w, -h, -w, -h]), R.ana, h * .5, { desen: g => { dolu(cokgen([-w, -h * .55, w, -h * .55, w, -h * .4, -w, -h * .4]), R.aksan[1]); for (const x of [-w * .7, w * .7]) dolu(cokgen([x - 1.2 * s, 0, x + 1.2 * s, 0, x + 1.2 * s, -h, x - 1.2 * s, -h]), R.aksan[2]); } }); const k = egri([-w * 1.05, -h, -w * .9, -h - 6 * s, w * .9, -h - 6 * s, w * 1.05, -h]); parca(k, R.ana, 4 * s); parca(cokgen([-2 * s, -h - 1 * s, 2 * s, -h - 1 * s, 2 * s, -h + 3 * s, -2 * s, -h + 3 * s]), R.aksan, 2 * s); if (!ARKA) { dolu(cokgen([-w * .9, -h + .2, w * .9, -h + .2, w * .8, -h + 2.5 * s, -w * .8, -h + 2.5 * s]), '#200818'); for (let i = 0; i < 5; i++) dolu(sivri(-w * .7 + i * w * .35, -h + .2, Math.PI / 2, 2.2 * s, .9 * s), '#fbf8ff'); } return F(0, -h * .45, h * .55, .8); };
  NESNE.fincan = (R, s) => { const w = 9 * s, h = 9 * s; parca(elips(0, -1 * s, w * 1.35, 2 * s), R.karin, 2 * s); parca(egri([-w, -h, w, -h, w * .75, -2 * s, 0, 0, -w * .75, -2 * s]), R.ana, w * .7, { desen: g => { for (let i = 0; i < 4; i++) dolu(elips(-w * .6 + i * w * .4, -h * .55, 1.2 * s, 1.2 * s), R.aksan[3]); } }); cizgi(elips(w * 1.05, -h * .55, 3 * s, 3.5 * s), R.ana[1], 1.6 * s); parca(elips(0, -h, w, 2 * s), rampa('#6a3a1a'), 2 * s); return F(0, -h * .5, h * .55, .8); };
  NESNE.goz = (R, s) => { const r = 9 * s, y = -r - 3 * s; parca(elips(0, y, r, r), rampa('#f4f0ff'), r, { parla: [-r * .5, y - r * .5, r * .15] }); if (!ARKA) { dolu(elips(-r * .2, y, r * .62, r * .62), R.aksan[2]); dolu(elips(-r * .2, y, r * .62, r * .62 * .5), R.aksan[1]); dolu(elips(-r * .2, y, r * .3, r * .3), '#1c1428'); dolu(elips(-r * .05, y - r * .25, r * .14, r * .12), '#ffffff'); } return { x: 0, y, r, yuzYok: 1 }; };
  NESNE.totem = (R, s) => { const w = 7 * s, h = 7 * s; for (let i = 0; i < 2; i++) { const y = -h * (i + .5) * 1.05; parca(yumurta(0, y, w, h * .55, { ust: .9 }), i ? R.ana : R.uzak, w * .6, { desen: g => dolu(cokgen([-w, y - h * .1, w, y - h * .1, w, y + h * .05, -w, y + h * .05]), R.aksan[1]) }); } return F(0, -h * 1.6, h * .6, .8); };
  NESNE.gem = (R, s) => { const r = 8 * s, y = -r - 3 * s; parca(cokgen([0, y - r * 1.25, r, y - r * .2, r * .6, y + r, -r * .6, y + r, -r, y - r * .2]), R.ana, r, { gs: .45, is: .35, desen: g => { cizgi(cokgen([0, y - r * 1.25, r * .4, y - r * .1, 0, y + r, -r * .4, y - r * .1]), R.ana[3], .6); } }); return F(0, y + r * .1, r * .7, .75); };
  NESNE.yildiz = (R, s) => { const r = 10 * s, y = -r - 2 * s, pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .48 : r; pts.push(Math.cos(a) * rr, y + Math.sin(a) * rr); } parca(egri(pts), R.ana, r * .6, { gs: .3 }); return F(0, y + r * .1, r * .55, .7); };
  NESNE.kardan = (R, s) => { const r = 7 * s; parca(elips(0, -r, r * 1.15, r), R.ana, r); parca(elips(0, -r * 2.5, r * .8, r * .75), R.ana, r * .7, { parla: [-r * .3, -r * 2.8, r * .1] }); if (!ARKA) dolu(sivri(-r * .5, -r * 2.4, Math.PI, r * .8, r * .17), '#ff8a2a'); parca(egri([-r * .8, -r * 1.75, r * .9, -r * 1.85, r * 1.3, -r * 1.2, r * .9, -r * 1.45, -r * .7, -r * 1.4]), R.aksan, r * .3); return F(0, -r * 2.55, r * .75, .85); };
  NESNE.tesla = (R, s) => { const w = 6 * s, h = 14 * s; parca(cokgen([-w * 1.3, 0, w * 1.3, 0, w * .9, -3 * s, -w * .9, -3 * s]), R.uzak, 3 * s); parca(cokgen([-w * .6, -3 * s, w * .6, -3 * s, w * .6, -h, -w * .6, -h]), rampa('#c87a3a'), w * .5, { desen: g => { for (let i = 0; i < 6; i++) dolu(cokgen([-w * .6, -4 * s - i * 1.7 * s, w * .6, -4 * s - i * 1.7 * s - .6 * s, w * .6, -4 * s - i * 1.7 * s - 1.2 * s, -w * .6, -4 * s - i * 1.7 * s - .6 * s]), '#8a4a1a'); } }); parca(elips(0, -h - 4 * s, w * 1.2, w), R.ana, w, { parla: [-w * .4, -h - 5 * s, w * .2] }); return F(0, -h - 4 * s, w, .9); };
  NESNE.miknatis = (R, s) => { const w = 10 * s, h = 13 * s, t = 3.6 * s, p = new Path2D(); p.moveTo(-w, 0); p.lineTo(-w, -h + w); p.arc(0, -h + w, w, Math.PI, 0); p.lineTo(w, 0); p.lineTo(w - t, 0); p.lineTo(w - t, -h + w); p.arc(0, -h + w, w - t, 0, Math.PI, true); p.lineTo(-w + t, 0); p.closePath(); parca(p, rampa('#d83a3a'), t, { desen: g => { dolu(cokgen([-w - 1, 0, -w + t + 1, 0, -w + t + 1, -3.5 * s, -w - 1, -3.5 * s]), '#e8e8f0'); dolu(cokgen([w - t - 1, 0, w + 1, 0, w + 1, -3.5 * s, w - t - 1, -3.5 * s]), '#e8e8f0'); } }); return F(0, -h + w * .45, w * .55, .8); };
  NESNE.balon = (R, s) => { const r = 9 * s, y = -r * 1.6 - 4 * s; cizgi(yayYol(0, y + r, 1.5 * s, -1 * s, 2 * s), '#e8e0d0', .8); parca(cokgen([-3 * s, -3 * s, 3 * s, -3 * s, 2.5 * s, 0, -2.5 * s, 0]), rampa('#a86a3a'), 2 * s); parca(yumurta(0, y, r, r * 1.1, { alt: 1.15 }), R.ana, r, { parla: [-r * .4, y - r * .5, r * .18], desen: g => { for (let i = -1; i <= 1; i++) dolu(yumurta(i * r * .65, y, r * .14, r * 1.2), R.aksan[2]); } }); return F(0, y, r * .8, .75); };
  NESNE.lamba = (R, s) => { const w = 12 * s; parca(egri([-w, -3 * s, -w * .3, -7 * s, w * .6, -6 * s, w * 1.1, -3 * s, w * .3, -1 * s, -w * .5, -1 * s]), rampa('#e0a830'), 4 * s, { parla: [-w * .3, -6 * s, s] }); parca(sivri(-w * .9, -4 * s, Math.PI + .25, w * .7, 1.6 * s), rampa('#e0a830'), 1.6 * s); alev(-w * 1.55, -5.5 * s, 2.6 * s, -Math.PI / 2 - .2); cizgi(yayYol(w, -3.5 * s, w * 1.25, -6 * s, -3 * s), '#b88020', 1.4 * s); parca(egri([w * .2, -6.5 * s, -w * .1, -12 * s, w * .1, -18 * s, w * .6, -13 * s]), R.ana, 4 * s, { gs: .2 }); return F(w * .2, -12 * s, 4 * s, .9); };
  NESNE.lale = (R, s) => { const h = 12 * s; cizgi(yayYol(0, 0, 1 * s, -h, 2 * s), '#3a8a3a', 1.6 * s); yaprak(0, -2 * s, 4 * s, -2.4, R.bitki); yaprak(0, -3 * s, 3.5 * s, -.6, R.bitki); const y = -h - 5 * s; parca(egri([-5 * s, y - 4 * s, -2.5 * s, y + 1 * s, 0, y - 5 * s, 2.5 * s, y + 1 * s, 5 * s, y - 4 * s, 4.5 * s, y + 4 * s, 0, y + 6 * s, -4.5 * s, y + 4 * s]), R.ana, 5 * s, { gs: .25 }); return F(0, y + 2 * s, 4 * s, .8); };
  NESNE.kumsaati = (R, s) => { const w = 8 * s, h = 16 * s, cam = rampa('#d8f0ff'); for (const y of [0, -h]) parca(cokgen([-w * 1.1, y, w * 1.1, y, w * 1.1, y - 2 * s, -w * 1.1, y - 2 * s]), rampa('#a8783a'), 2 * s); parca(egri([-w * .9, -2 * s, w * .9, -2 * s, w * .2, -h * .5, w * .9, -h + 2 * s, -w * .9, -h + 2 * s, -w * .2, -h * .5]), cam, w * .5, { desen: g => { dolu(cokgen([-w * .7, -2 * s, w * .7, -2 * s, 0, -h * .4]), R.ana[2]); dolu(cokgen([-w * .45, -h + 5 * s, w * .45, -h + 5 * s, 0, -h * .55]), R.ana[2]); } }); return F(0, -h * .72, w * .5, .9); };
  NESNE.semaver = (R, s) => { const w = 7 * s; parca(cokgen([-w * 1.2, 0, w * 1.2, 0, w * .7, -3 * s, -w * .7, -3 * s]), R.aksan, 2 * s); parca(yumurta(0, -10 * s, w, 8 * s, { alt: .9 }), R.ana, w, { parla: [-w * .4, -14 * s, 1.2 * s], desen: g => cizgi(yayYol(-w, -9 * s, w, -9 * s, 2 * s), R.aksan[3], 1) }); parca(sivri(-w * .9, -9 * s, Math.PI + .5, 5 * s, 1.2 * s, .3), R.aksan, 1.2 * s); parca(cokgen([-w * .5, -17 * s, w * .5, -17 * s, w * .35, -21 * s, -w * .35, -21 * s]), R.ana, 2 * s); parca(egri([-3 * s, -21 * s, 3 * s, -21 * s, 2.5 * s, -25 * s, -2.5 * s, -25 * s]), rampa('#e8f0ff'), 2.5 * s, { desen: g => dolu(cokgen([-3 * s, -22 * s, 3 * s, -22 * s, 3 * s, -22.6 * s, -3 * s, -22.6 * s]), '#c83a3a') }); return F(0, -10 * s, w * .8, .85); };
  NESNE.gulle = (R, s) => { const r = 8 * s, y = -r - 1 * s; parca(elips(0, y, r, r), R.ana, r, { parla: [-r * .4, y - r * .45, r * .15] }); cizgi(yayYol(r * .5, y - r * .8, r * 1.1, y - r * 1.5, -r * .3), '#a89070', 1.4 * s); alev(r * 1.1, y - r * 1.55, 2 * s, -Math.PI / 2 + .3); return F(0, y, r * .8, .8); };
  NESNE.kovan = (R, s) => { const w = 9 * s; for (let i = 0; i < 4; i++) parca(yumurta(0, -3 * s - i * 4.2 * s, w * (1 - i * .16), 3 * s), R.ana, 3 * s, { gs: .3 }); if (!ARKA) dolu(elips(-w * .2, -4 * s, 2 * s, 1.6 * s), '#3a2010'); return F(0, -9 * s, w * .6, .8); };
  NESNE.vazo = (R, s) => { const w = 8 * s; parca(egri([-w * .5, 0, w * .5, 0, w * 1.05, -8 * s, w * .6, -15 * s, w * .4, -19 * s, w * .6, -21 * s, -w * .6, -21 * s, -w * .4, -19 * s, -w * .6, -15 * s, -w * 1.05, -8 * s]), rampa('#f4f4fa'), w, { desen: g => { dolu(egri([-w, -9 * s, -w * .3, -12 * s, w * .4, -7 * s, w, -10 * s, w, -6 * s, -w, -5 * s]), R.ana[2]); dolu(elips(-w * .1, -9 * s, 2 * s, 2 * s), R.aksan[2]); for (let i = 0; i < 4; i++) dolu(elips(-w * .45 + i * w * .3, -17 * s, 1 * s, 1 * s), R.ana[1]); } }); return F(0, -10 * s, w * .7, .75); };
  NESNE.hilal = (R, s) => { const r = 10 * s, y = -r - 2 * s, p = new Path2D(); p.arc(0, y, r, -Math.PI * .6, Math.PI * .6, true); p.arc(r * .55, y, r * .82, Math.PI * .55, -Math.PI * .55, false); p.closePath(); parca(p, R.ana, r * .4, { gs: .3 }); return F(-r * .55, y, r * .4, .9); };
  NESNE.kalkan = (R, s) => { const w = 10 * s, h = 14 * s; const p = egri([-w, -h, w, -h, w * .95, -h * .45, 0, 0, -w * .95, -h * .45]); parca(p, R.ana, w * .7, { parla: [-w * .5, -h * .85, 1.2 * s], desen: g => { cizgi(egri([-w * .75, -h * .9, w * .75, -h * .9, w * .7, -h * .5, 0, -h * .12, -w * .7, -h * .5]), R.aksan[2], 1.3 * s); } }); for (const [x, y] of [[-w * .7, -h * .85], [w * .7, -h * .85], [0, -h * .18]]) parca(elips(x, y, 1 * s, 1 * s), R.aksan, s); return F(0, -h * .58, w * .55, .8); };
  NESNE.degirmen = (R, s) => { const w = 6 * s, h = 13 * s; parca(cokgen([-w, 0, w, 0, w * .7, -h, -w * .7, -h]), rampa('#e8d8b8'), w * .6); parca(cokgen([-w * .9, -h, w * .9, -h, 0, -h - 5 * s]), R.aksan, 3 * s); const cx = -w * .2, cy = -h + 1 * s; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .4; parca(sivri(cx, cy, a, 10 * s, 2.2 * s), R.ana, 2 * s, { gs: .2 }); } parca(elips(cx, cy, 1.6 * s, 1.6 * s), R.aksan, s); return F(0, -h * .45, w * .7, .8); };
  NESNE.gemi = (R, s) => { const w = 13 * s; parca(egri([-w, -6 * s, w, -6 * s, w * .7, 0, -w * .7, 0]), rampa('#8a5a3a'), 3 * s); cizgi(yayYol(0, -6 * s, 0, -22 * s, 0), '#5a3a2a', 1.2 * s); parca(egri([.5 * s, -21 * s, 9 * s, -14 * s, .5 * s, -8 * s]), R.ana, 4 * s, { gs: .2 }); parca(egri([-.5 * s, -19 * s, -7 * s, -13 * s, -.5 * s, -9 * s]), R.karin, 3 * s, { gs: .2 }); return F(0, -3.5 * s, 3 * s, .9); };
  NESNE.buzdagi = (R, s) => { const w = 11 * s; parca(cokgen([-w, 0, w, 0, w * .8, -7 * s, w * .35, -11 * s, w * .1, -18 * s, -w * .4, -10 * s, -w * .8, -7 * s]), R.ana, w * .6, { gs: .4, is: .3 }); return F(0, -6 * s, w * .5, .8); };
  NESNE.kuyrukluyildiz = (R, s) => { const r = 6 * s, y = -12 * s; parca(egri([r * .5, y - r, r * 4, y - r * .7, r * 5, y + r * .2, r * 3.5, y + r * .3, r * .5, y + r]), R.aksan, r * .6, { gs: .2 }); parca(egri([-r, y - r * .2, -r * .5, y - r, r * .4, y - r, r, y - r * .2, r * .6, y + r * .9, -r * .6, y + r * .9]), R.ana, r, { gs: .35 }); return F(0, y, r * .9, .8); };
  NESNE.gezegen = (R, s) => { const r = 8 * s, y = -r - 4 * s; cizgi(elips(0, y, r * 1.8, r * .45, -.2), R.aksan[1], 1.6 * s); parca(elips(0, y, r, r), R.ana, r, { parla: [-r * .4, y - r * .45, r * .15], desen: g => { dolu(yumurta(0, y - r * .3, r * 1.2, r * .18), R.ana[1]); dolu(yumurta(0, y + r * .35, r * 1.2, r * .14), R.ana[3]); } }); G.save(); G.beginPath(); G.rect(-30, y - 1, 60, 30); G.clip(); cizgi(elips(0, y, r * 1.8, r * .45, -.2), R.aksan[3], 1.6 * s); G.restore(); return F(0, y, r * .8, .8); };
  NESNE.nar = (R, s) => { const r = 8.5 * s, y = -r - 1 * s; parca(elips(0, y, r * 1.05, r), rampa('#c8283a'), r, { parla: [-r * .4, y - r * .45, r * .15] }); parca(cokgen([-2.5 * s, y - r + 1, 2.5 * s, y - r + 1, 3 * s, y - r - 3 * s, 1 * s, y - r - 1.5 * s, 0, y - r - 3.5 * s, -1 * s, y - r - 1.5 * s, -3 * s, y - r - 3 * s]), rampa('#a8283a'), 2 * s); return F(0, y + r * .1, r * .8, .8); };
  NESNE.kabak = (R, s) => { const r = 9 * s, y = -r - .5 * s; for (const dx of [r * .55, -r * .55]) parca(elips(dx, y, r * .6, r * .9), rampa('#e8782a'), r * .6); parca(elips(0, y, r * .6, r * .95), rampa('#f08a30'), r * .6); cizgi(yayYol(0, y - r * .9, 2 * s, y - r * 1.3, -1 * s), '#4a7a2a', 1.6 * s); return F(0, y, r * .85, .8); };
  NESNE.kazan = (R, s) => { const w = 11 * s; for (const x of [-w * .6, 0, w * .6]) parca(kapsul(x, -4 * s, x, 0, 1 * s, 1 * s), rampa('#3a3a4a'), s); parca(yumurta(0, -9 * s, w, 7 * s, { ust: .6 }), rampa('#3a3a4a'), w); parca(elips(0, -13 * s, w * .9, 2.2 * s), R.ana, 2 * s, { desen: g => { for (let i = 0; i < 3; i++) dolu(elips(-w * .5 + i * w * .5, -13.5 * s, 1.5 * s, 1.2 * s), R.ana[3]); } }); for (let i = 0; i < 3; i++) parca(elips(-w * .4 + i * w * .45, -17 * s - i * 2 * s, 1.4 * s, 1.4 * s), R.ana, s, { cizgi: false }); return F(0, -8.5 * s, w * .5, .8); };
  NESNE.kale = (R, s) => { const w = 9 * s, h = 15 * s, tas = rampa('#b8a888'); parca(cokgen([-w, 0, w, 0, w, -h, -w, -h]), tas, w * .6, { desen: g => { for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) cizgi(cokgen([-w + i * w * .67 + (j % 2) * 2 * s, -j * 3.8 * s, -w + (i + 1) * w * .67 + (j % 2) * 2 * s, -j * 3.8 * s, -w + (i + 1) * w * .67 + (j % 2) * 2 * s, -(j + 1) * 3.8 * s, -w + i * w * .67 + (j % 2) * 2 * s, -(j + 1) * 3.8 * s]), tas[1], .5); } }); for (let i = 0; i < 3; i++) parca(cokgen([-w + i * w * .8, -h, -w + i * w * .8 + w * .4, -h, -w + i * w * .8 + w * .4, -h - 3 * s, -w + i * w * .8, -h - 3 * s]), tas, 1.5 * s); if (!ARKA) parca(egri([-2.5 * s, 0, -2.5 * s, -5 * s, 0, -7 * s, 2.5 * s, -5 * s, 2.5 * s, 0]), rampa('#5a3a2a'), 2 * s); parca(sivri(0, -h - 3 * s, -Math.PI / 2, 6 * s, .4 * s), rampa('#7a5a3a'), .5); parca(cokgen([0, -h - 9 * s, 4.5 * s, -h - 7.5 * s, 0, -h - 6 * s]), R.aksan, 1.5 * s); return F(0, -h * .68, w * .55, .85); };
  NESNE.cark = (R, s) => { const r = 9 * s, y = -r - 1 * s, pts = []; for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, rr = (i % 3 === 0 || i % 3 === 1) ? r * 1.2 : r * .95; pts.push(Math.cos(a) * rr, y + Math.sin(a) * rr); } parca(cokgen(pts), R.ana, r, { gs: .3, desen: g => dolu(elips(0, y, r * .3, r * .3), R.ana[0]) }); return F(0, y, r * .7, .75); };
  NESNE.volkan = (R, s) => { const w = 13 * s, h = 13 * s; parca(cokgen([-w, 0, w, 0, w * .35, -h, -w * .35, -h]), rampa('#6a4a3a'), w * .6, { desen: g => { dolu(egri([-w * .3, -h, w * .3, -h, w * .15, -h * .5, w * .3, -h * .2, 0, -h * .55, -w * .2, -h * .3]), R.ates[2]); } }); alev(0, -h, 5 * s, -Math.PI / 2, R.ates); return F(0, -h * .45, w * .4, .8); };
  NESNE.gokkusagi = (R, s) => { const r = 12 * s, y = -3 * s, renk = ['#e8443a', '#f2a03a', '#f2e04a', '#5ac84a', '#4a8af0', '#9a5ae0']; for (let i = 0; i < 6; i++) { const p = new Path2D(); p.arc(0, y, r - i * 1.6 * s, Math.PI, 0); p.arc(0, y, r - (i + 1) * 1.6 * s, 0, Math.PI, true); p.closePath(); parca(p, rampa(renk[i]), 1.5 * s, { duz: true, cizgi: false }); } for (const x of [-r * .8, r * .8]) parca(elips(x, y, 4 * s, 3 * s), rampa('#ffffff'), 3 * s); return F(0, y - r * .25, 3.5 * s, 1.2); };
  NESNE.yatagan = (R, s) => { const p = new Path2D(); p.moveTo(-1 * s, -6 * s); p.quadraticCurveTo(-3 * s, -18 * s, 4 * s, -26 * s); p.quadraticCurveTo(2 * s, -16 * s, 3 * s, -6 * s); p.closePath(); parca(p, rampa('#d8e0f0'), 2.5 * s, { gs: .3, parla: [0, -18 * s, .8 * s] }); parca(cokgen([-4 * s, -5 * s, 6 * s, -5 * s, 6 * s, -7 * s, -4 * s, -7 * s]), R.aksan, s); parca(kapsul(1 * s, -5 * s, 1 * s, 0, 1.3 * s, 1.3 * s), R.ana, s); return F(1 * s, -14 * s, 3 * s, .9); };
  NESNE.saz = (R, s) => { parca(yumurta(0, -6 * s, 7 * s, 6 * s, { ust: .8 }), rampa('#a8682a'), 6 * s, { desen: g => dolu(elips(1 * s, -6 * s, 1.6 * s, 1.6 * s), '#3a2010') }); parca(kapsul(-1 * s, -11 * s, 3 * s, -26 * s, 1.2 * s, 1 * s), rampa('#7a4a1a'), s); for (let i = 0; i < 3; i++) cizgi(yayYol(0 + i * .5 * s, -3 * s, 3 * s + i * .3 * s, -25 * s, 0), '#e8e0c0', .4); return F(0, -6 * s, 5 * s, .8); };
  NESNE.uzum = (R, s) => { const r = 2.6 * s; const sira = [[0, -3], [-1, -6], [1, -6], [-2, -9], [0, -9], [2, -9], [-1.5, -12], [.5, -12], [2, -12]]; for (const [x, y] of sira) parca(elips(x * r * 1.05, y * r * .8, r, r), R.ana, r, { parla: [x * r * 1.05 - r * .35, y * r * .8 - r * .35, r * .2] }); yaprak(0, -12 * r * .8 - r, 3 * s, -2.3, R.bitki); return F(0, -7.5 * r * .8, 4 * s, .9); };
  NESNE.usturlap = (R, s) => { const r = 9 * s, y = -r - 2 * s; parca(elips(0, y, r, r), rampa('#d8a83a'), r, { desen: g => { cizgi(elips(0, y, r * .75, r * .75), '#8a5a1a', .6); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; cizgi(yayYol(Math.cos(a) * r * .75, y + Math.sin(a) * r * .75, Math.cos(a) * r * .95, y + Math.sin(a) * r * .95, 0), '#8a5a1a', .6); } } }); parca(elips(0, y - r - 1.5 * s, 1.8 * s, 1.8 * s), rampa('#d8a83a'), s); return F(0, y, r * .6, .8); };
  NESNE.ayna = (R, s) => { const w = 8 * s, h = 11 * s, y = -h - 3 * s; parca(kapsul(0, -4 * s, 0, 0, 1.3 * s, 1.3 * s), rampa('#d8a83a'), s); parca(yumurta(0, y, w + 2 * s, h + 2 * s), rampa('#d8a83a'), w); parca(yumurta(0, y, w, h), R.ana, w, { gs: .1, desen: g => { dolu(cokgen([-w, y - h * .2, -w * .3, y - h, w * .1, y - h, -w * .6, y + h * .2]), R.ana[4]); } }); return F(0, y, w * .7, .8); };
  NESNE.hali = (R, s) => { const w = 14 * s, h = 9 * s, p = egri([-w, -h * .4, -w * .3, -h * .9, w * .4, -h * .5, w, -h, w * .95, -h * .1, w * .3, h * .1 - 2 * s, -w * .4, -h * .1, -w * .95, h * .2 - 2 * s]); parca(p, rampa('#b8303a'), h * .5, { gs: .15, desen: g => { cizgi(egri([-w * .7, -h * .45, w * .7, -h * .7, w * .7, -h * .2, -w * .7, -h * .05]), '#f2c040', 1); dolu(cokgen([0, -h * .75, w * .2, -h * .45, 0, -h * .15, -w * .2, -h * .45]), '#2a4a8a'); } }); for (let i = 0; i < 5; i++) cizgi(yayYol(-w * .95 - .2 * s, -h * .3 + i * 1.2 * s, -w * 1.15, -h * .3 + i * 1.2 * s + 1 * s, 0), '#f2e0b0', .6); return F(0, -h * .45, h * .4, .9); };
  NESNE.karkuresi = (R, s) => { const r = 9 * s, y = -r - 4 * s; parca(cokgen([-r * .9, 0, r * .9, 0, r * .6, -4.5 * s, -r * .6, -4.5 * s]), rampa('#8a5a3a'), 2 * s); parca(elips(0, y, r, r), rampa('#d8f0ff'), r, { gs: .15, parla: [-r * .45, y - r * .45, r * .18], desen: g => { dolu(yumurta(0, y + r * .6, r, r * .45, { ust: .3 }), '#ffffff'); for (let i = 0; i < 5; i++) dolu(elips(-r * .6 + i * r * .3, y - r * .3 + (i % 2) * r * .3, .6 * s, .6 * s), '#ffffff'); } }); return F(0, y, r * .65, .8); };
  NESNE.can = (R, s) => { const w = 9 * s, h = 13 * s; parca(egri([-w, -2 * s, -w * .7, -h * .5, -w * .45, -h, w * .45, -h, w * .7, -h * .5, w, -2 * s]), R.ana, w, { parla: [-w * .4, -h * .8, s], desen: g => cizgi(yayYol(-w * .85, -h * .3, w * .85, -h * .3, 1 * s), R.ana[1], .8) }); parca(elips(0, -2 * s, w, 2 * s), R.ana, 2 * s); parca(elips(0, 0, 1.8 * s, 1.8 * s), R.aksan, s); cizgi(elips(0, -h - 1.5 * s, 2 * s, 1.6 * s), R.ana[1], 1.2 * s); return F(0, -h * .55, w * .55, .8); };
  NESNE.davul = (R, s) => { const w = 10 * s, h = 10 * s; parca(cokgen([-w, -h, w, -h, w, -1 * s, -w, -1 * s]), R.ana, w * .7, { desen: g => { for (let i = 0; i < 5; i++) cizgi(yayYol(-w + i * w * .5, -h, -w + (i + 1) * w * .5, -1 * s, 0), '#f2e0b0', .7); } }); parca(elips(0, -h, w, 2.5 * s), rampa('#f4ead0'), 2 * s); parca(elips(0, -1 * s, w, 2 * s), R.ana, 2 * s, { cizgi: false }); return F(0, -h * .5, w * .5, .9); };
  NESNE.kitap = (R, s) => { const w = 11 * s, h = 14 * s; parca(cokgen([-w, -1 * s, w, -1 * s, w, -h, -w, -h]), R.ana, h * .5, { desen: g => { dolu(cokgen([-w, -1 * s, -w + 2.5 * s, -1 * s, -w + 2.5 * s, -h, -w, -h]), R.ana[1]); cizgi(cokgen([-w + 4 * s, -3 * s, w - 2 * s, -3 * s, w - 2 * s, -h + 2 * s, -w + 4 * s, -h + 2 * s]), R.aksan[2], .8); } }); parca(cokgen([-w + 1 * s, 0, w, 0, w, -1.6 * s, -w + 1 * s, -1.6 * s]), rampa('#f4ead0'), s, { duz: true }); return F(1 * s, -h * .55, w * .55, .85); };
  NESNE.ucurtma = (R, s) => { const w = 9 * s, y = -14 * s; cizgi(yayYol(0, y + 11 * s, 4 * s, 0, 3 * s), '#e8e0d0', .7); parca(cokgen([0, y - 11 * s, w, y - 1 * s, 0, y + 11 * s, -w, y - 1 * s]), R.ana, w * .6, { gs: .2, desen: g => { dolu(cokgen([0, y - 11 * s, w, y - 1 * s, 0, y - 1 * s]), R.aksan[2]); dolu(cokgen([0, y + 11 * s, -w, y - 1 * s, 0, y - 1 * s]), R.aksan[2]); } }); return F(0, y - 1 * s, w * .45, .9); };
  NESNE.ampul = (R, s) => { const r = 8 * s, y = -r - 7 * s; parca(cokgen([-3.5 * s, -1 * s, 3.5 * s, -1 * s, 3.5 * s, -6.5 * s, -3.5 * s, -6.5 * s]), rampa('#a8a8b8'), 2 * s, { desen: g => { for (let i = 0; i < 3; i++) cizgi(yayYol(-3.5 * s, -2.5 * s - i * 1.6 * s, 3.5 * s, -2.5 * s - i * 1.6 * s, 0), '#6a6a7a', .6); } }); parca(yumurta(0, y, r, r, { alt: 1.2 }), R.ana, r, { gs: .15, parla: [-r * .4, y - r * .45, r * .2] }); return F(0, y, r * .7, .8); };
  NESNE.maske = (R, s) => { const r = 9 * s, y = -r - 4 * s; parca(yumurta(0, y, r * .95, r * 1.15, { alt: 1.2 }), rampa('#f4f0f8'), r, { desen: g => { dolu(yumurta(-r * .35, y - r * .1, r * .28, r * .2), R.aksan[1]); dolu(yumurta(r * .35, y - r * .1, r * .28, r * .2), R.aksan[1]); cizgi(yayYol(-r * .35, y + r * .55, r * .35, y + r * .55, -r * .25), R.aksan[1], 1.2); } }); return { x: 0, y, r, yuzYok: 1 }; };
  NESNE.sargi = (R, s) => { const w = 7 * s, h = 18 * s; parca(egri([-w, -2 * s, -w * .9, -h * .7, -w * .5, -h, w * .5, -h, w * .9, -h * .7, w, -2 * s]), rampa('#e8dcc0'), w, { desen: g => { for (let i = 0; i < 7; i++) cizgi(yayYol(-w, -2 * s - i * 2.5 * s, w, -3.5 * s - i * 2.5 * s, 1 * s), '#a89878', .7); } }); return F(0, -h * .78, w * .6, .85); };
  // ---- ek nesneler ----
  NESNE.koza = (R, s) => { const w = 7 * s, h = 12 * s; parca(yumurta(0, -h, w, h, { ust: 1.1 }), R.ana, w, { desen: g => { for (let i = 0; i < 6; i++) cizgi(yayYol(-w, -h * 1.8 + i * h * .35, w, -h * 1.6 + i * h * .35, -h * .15), R.ana[3], .6); } }); cizgi(yayYol(0, -h * 2.05, 1 * s, -h * 2.5, 1 * s), R.ana[1], 1); return F(0, -h * .9, w * .7, .8); };
  NESNE.kaya = (R, s) => { const w = 10 * s, h = 9 * s; parca(egri([-w, -1 * s, -w * .8, -h * .8, -w * .1, -h * 1.15, w * .7, -h * .85, w, -h * .2, w * .6, 0, -w * .5, 0]), R.ana, w * .7, { gs: .32, desen: g => { cizgi(yayYol(w * .2, -h * .9, w * .45, -h * .35, 1 * s), R.ana[1], .7); dolu(elips(-w * .55, -h * .3, 1.4 * s, 1 * s), R.ana[1]); } }); return F(-w * .1, -h * .5, w * .55, .85); };
  NESNE.mantar = (R, s) => { const w = 10 * s; parca(egri([-w * .35, 0, w * .35, 0, w * .4, -7 * s, -w * .4, -7 * s]), R.karin, 3 * s); const p = egri([-w * 1.05, -6 * s, -w * .8, -13 * s, 0, -16 * s, w * .8, -13 * s, w * 1.05, -6 * s]); parca(p, R.ana, w * .7, { desen: g => { for (const [x, y, r] of [[-w * .5, -10 * s, 2 * s], [w * .3, -13 * s, 1.6 * s], [w * .6, -8 * s, 1.4 * s], [-w * .05, -8 * s, 1.2 * s]]) dolu(elips(x, y, r, r * .8), '#fbf8ff'); } }); return F(0, -4 * s, 3 * s, 1); };
  NESNE.pil = (R, s) => { const w = 6 * s, h = 15 * s; parca(cokgen([-w, 0, w, 0, w, -h, -w, -h]), R.ana, w * .7, { desen: g => { dolu(cokgen([-w, -h * .55, w, -h * .55, w, -h, -w, -h]), '#2a2a3a'); dolu(cokgen([-w * .4, -h * .8, w * .4, -h * .8, w * .4, -h * .72, -w * .4, -h * .72]), '#ffe04a'); } }); parca(cokgen([-w * .4, -h, w * .4, -h, w * .4, -h - 2 * s, -w * .4, -h - 2 * s]), rampa('#c8c8d8'), s); return F(0, -h * .3, w * .8, .75); };
  NESNE.fener = (R, s) => { const w = 7 * s, h = 12 * s; parca(cokgen([-w * 1.1, -1 * s, w * 1.1, -1 * s, w * .8, -3 * s, -w * .8, -3 * s]), rampa('#3a3a4a'), s); parca(egri([-w, -3 * s, w, -3 * s, w * 1.05, -h * .6, w * .7, -h, -w * .7, -h, -w * 1.05, -h * .6]), rampa(karis(R.aksan[2], '#fff8c0', .5)), w, { gs: .15, desen: g => { for (const x of [-w * .5, w * .5]) dolu(cokgen([x - .6 * s, -3 * s, x + .6 * s, -3 * s, x + .6 * s, -h, x - .6 * s, -h]), '#3a3a4a'); } }); parca(cokgen([-w * .8, -h, w * .8, -h, 0, -h - 4 * s]), rampa('#3a3a4a'), 2 * s); cizgi(elips(0, -h - 5 * s, 1.5 * s, 1.5 * s), '#3a3a4a', .8); return F(0, -h * .5, w * .6, .85); };
  NESNE.samdan = (R, s) => { const pir = rampa('#d8a83a'); parca(cokgen([-6 * s, 0, 6 * s, 0, 2 * s, -3 * s, -2 * s, -3 * s]), pir, 2 * s); cizgi(yayYol(0, -3 * s, 0, -9 * s, 0), pir[1], 1.6 * s); cizgi(yayYol(-9 * s, -14 * s, 9 * s, -14 * s, 8 * s), pir[1], 1.4 * s); for (const x of [-9 * s, 0, 9 * s]) { const y = x === 0 ? -14 * s : -14 * s; parca(cokgen([x - 2 * s, y, x + 2 * s, y, x + 1.5 * s, y - 6 * s, x - 1.5 * s, y - 6 * s]), R.karin, 1.5 * s); alev(x, y - 6 * s, 2.6 * s, -Math.PI / 2, R.ates2 || rampa('#b89aff')); } return F(0, -9.5 * s, 3 * s, 1); };
  NESNE.avize = (R, s) => { const pir = rampa('#d8a83a'), y = -16 * s; cizgi(yayYol(0, y - 10 * s, 0, y - 2 * s, 0), pir[1], 1); parca(yumurta(0, y, 6 * s, 4 * s), pir, 4 * s); for (let i = -2; i <= 2; i++) { const x = i * 5.5 * s, yy = y + 3 * s + Math.abs(i) * -1.5 * s; cizgi(yayYol(0, y + 2 * s, x, yy, 2 * s), pir[1], 1); parca(cokgen([x - 1.2 * s, yy, x + 1.2 * s, yy, x + 1 * s, yy - 3.5 * s, x - 1 * s, yy - 3.5 * s]), R.karin, s); alev(x, yy - 3.5 * s, 1.9 * s, -Math.PI / 2, R.ates2 || rampa('#b89aff')); } for (let i = 0; i < 4; i++) parca(sivri(-4.5 * s + i * 3 * s, y + 3 * s, Math.PI / 2, 5 * s, .9 * s), rampa('#d8f0ff'), s, { cizgi: false }); return F(0, y, 4.5 * s, .9); };
  NESNE.robot = (R, s) => { const w = 9 * s, h = 9 * s, y = -h - 2 * s; parca(egri([-w, y - h * .9, w, y - h * .9, w, y + h * .8, -w, y + h * .8]), R.ana, w * .7, { parla: [-w * .6, y - h * .6, s] }); parca(cokgen([-w * .75, y - h * .55, w * .55, y - h * .55, w * .55, y + h * .35, -w * .75, y + h * .35]), rampa('#2a3a4a'), w * .4, { gs: .1 }); cizgi(yayYol(w * .3, y - h * .9, w * .6, y - h * 1.6, 0), R.ana[1], 1); parca(elips(w * .6, y - h * 1.65, 1.4 * s, 1.4 * s), R.aksan, s); for (const x of [-w * .9, w * .9]) parca(kapsul(x, -1 * s, x, -3 * s, 1.5 * s, 1.5 * s), R.uzak, s); return { x: -w * .1, y: y - h * .1, r: w * .55, fr: .75, goz: 'parlak' }; };
  NESNE.nazar = (R, s) => { const r = 9 * s, y = -r - 2 * s; parca(elips(0, y, r, r), rampa('#2a5ad8'), r, { gs: .2, parla: [-r * .45, y - r * .45, r * .14] }); dolu(elips(-r * .1, y, r * .66, r * .66), '#fbf8ff'); dolu(elips(-r * .15, y, r * .42, r * .42), '#5ab0f0'); dolu(elips(-r * .18, y, r * .2, r * .2), '#1c1428'); dolu(elips(-r * .05, y - r * .15, r * .07, r * .07), '#ffffff'); return { x: 0, y, r, yuzYok: 1 }; };
  NESNE.muska = (R, s) => { const w = 9 * s; parca(cokgen([-w, -14 * s, w, -14 * s, 0, 0]), R.ana, w * .6, { gs: .2, desen: g => { cizgi(cokgen([-w * .65, -12.3 * s, w * .65, -12.3 * s, 0, -3 * s]), R.aksan[2], .7); } }); cizgi(yayYol(-w, -14 * s, w, -14 * s, -6 * s), R.aksan[1], .8); return F(0, -10 * s, w * .45, .85); };
  NESNE.alevruh = (R, s) => { const r = 8 * s, y = -r - 1 * s; parca(egri([-r, y + r * .2, -r * .7, y - r * .7, -r * .2, y - r * 1.1, 0, y - r * 2, r * .4, y - r * 1.1, r * .9, y - r * 1.4, r * 1.05, y - r * .3, r * .9, y + r * .7, 0, y + r * 1.05, -r * .8, y + r * .8]), R.ates, r, { gs: .2, desen: g => dolu(yumurta(0, y + r * .2, r * .65, r * .7), rampa('#fff2a0')[2]) }); return F(0, y, r * .7, .8); };
  NESNE.mercan = (R, s) => { const dal = (x, y, a, u, k) => { if (k <= 0) return; const ex = x + Math.cos(a) * u, ey = y + Math.sin(a) * u; parca(kapsul(x, y, ex, ey, 1.6 * s * k / 3 + .5, 1.3 * s * k / 3 + .4), R.ana, s, { gs: .3 }); dal(ex, ey, a - .45, u * .75, k - 1); dal(ex, ey, a + .5, u * .7, k - 1); }; dal(0, 0, -Math.PI / 2, 7 * s, 3); parca(elips(0, -5 * s, 4 * s, 3.5 * s), R.ana, 3 * s); return F(0, -5 * s, 3.5 * s, .9); };
  NESNE.tohum = (R, s) => { const r = 7 * s, y = -r - 1 * s; parca(yumurta(0, y, r, r * 1.1, { ust: 1.2 }), rampa('#a8783a'), r); parca(yumurta(0, y - r * .85, r * 1.05, r * .4, { alt: .6 }), rampa('#7a5a2a'), r * .4, { desen: g => { for (let i = -2; i <= 2; i++) dolu(elips(i * r * .4, y - r, r * .12, r * .12), '#5a3a1a'); } }); yaprak(0, y - r * 1.2, 3 * s, -1.2, R.bitki); return F(0, y + r * .1, r * .7, .8); };
  NESNE.fidan = (R, s) => { const w = 6 * s; parca(egri([-w, 0, w, 0, w * .6, -12 * s, -w * .6, -12 * s]), rampa('#8a5a2a'), w * .6, { desen: g => cizgi(yayYol(-w * .4, -2 * s, -w * .2, -10 * s, 1 * s), '#5a3a1a', .6) }); for (const [x, y, k] of [[-5 * s, -15 * s, 6], [5 * s, -16 * s, 6], [0, -20 * s, 7]]) parca(elips(x, y, k * s, k * s * .8), R.bitki, k * s); return F(0, -6 * s, w * .65, .85); };
  NESNE.agac = (R, s) => { const w = 7 * s; parca(egri([-w * 1.3, 0, -w * .6, -3 * s, w * .6, -3 * s, w * 1.3, 0, w * .7, -15 * s, -w * .7, -15 * s]), rampa('#7a4a2a'), w * .7, { desen: g => { cizgi(yayYol(-w * .4, -3 * s, -w * .1, -14 * s, 1.5 * s), '#4a2a1a', .7); cizgi(yayYol(w * .4, -4 * s, w * .2, -13 * s, -1 * s), '#4a2a1a', .7); } }); for (const [x, y, k] of [[-9 * s, -18 * s, 8], [9 * s, -19 * s, 8], [0, -25 * s, 9], [-3 * s, -16 * s, 6], [5 * s, -15 * s, 6]]) parca(elips(x, y, k * s, k * s * .8), R.bitki, k * s, { gs: .25 }); return F(0, -8 * s, w * .65, .85); };
  NESNE.kaktus = (R, s) => { const w = 5.5 * s, h = 16 * s; for (const sx of [-1, 1]) { const x = sx * w * 1.6; parca(kapsul(sx * w * .5, -h * .45, x, -h * .45, 1.8 * s, 1.8 * s), R.ana, 2 * s); parca(kapsul(x, -h * .45, x, -h * (sx > 0 ? .85 : .7), 1.8 * s, 1.6 * s), R.ana, 2 * s); } parca(kapsul(0, -w, 0, -h, w, w * .9), R.ana, w, { desen: g => { for (let i = 0; i < 3; i++) cizgi(yayYol(-w * .5 + i * w * .5, -w * .3, -w * .5 + i * w * .5, -h - w * .5, 0), R.ana[1], .5); } }); for (let i = 0; i < 6; i++) dolu(sivri(-w + (i % 2) * w * 2, -h * .3 - i * 2 * s, (i % 2 ? 0 : Math.PI), 1.6 * s, .3 * s), '#f4ead8'); return F(0, -h * .62, w * .8, .85); };
  NESNE.kapan = (R, s) => { cizgi(yayYol(0, 0, 3 * s, -12 * s, -3 * s), '#3a8a3a', 1.8 * s); yaprak(0, -1 * s, 4 * s, -2.6, R.bitki); yaprak(1 * s, -2 * s, 4 * s, -.4, R.bitki); const y = -16 * s, w = 8 * s; parca(egri([-w, y, -w * .5, y - 6 * s, w * .5, y - 6 * s, w, y]), R.ana, 4 * s, { gs: .25 }); parca(egri([-w, y, -w * .5, y + 5 * s, w * .5, y + 5 * s, w, y]), R.ana, 4 * s, { gs: .25 }); if (!ARKA) { dolu(egri([-w * .9, y, -w * .4, y - 3.5 * s, w * .4, y - 3.5 * s, w * .9, y, w * .4, y + 3 * s, -w * .4, y + 3 * s]), '#c83a5a'); for (let i = 0; i < 5; i++) { dolu(sivri(-w * .8 + i * w * .4, y - 2.8 * s, Math.PI / 2, 2 * s, .5 * s), '#fbf8ff'); dolu(sivri(-w * .6 + i * w * .4, y + 2.5 * s, -Math.PI / 2, 2 * s, .5 * s), '#fbf8ff'); } } return { x: 0, y: y - 4 * s, r: 4 * s, fy: -1 * s, fr: .8 }; };
  NESNE.hindiba = (R, s) => { cizgi(yayYol(0, 0, 1 * s, -12 * s, 2 * s), '#5a9a3a', 1.4 * s); const y = -17 * s, r = 7 * s; parca(elips(0, y, r, r), rampa('#f8f8ff'), r, { gs: .15, desen: g => { for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; cizgi(yayYol(Math.cos(a) * r * .3, y + Math.sin(a) * r * .3, Math.cos(a) * r, y + Math.sin(a) * r, 0), '#d8d8e8', .4); } } }); return F(0, y, r * .6, .8); };
  NESNE.girdap = (R, s) => { for (let i = 0; i < 5; i++) { const w = (3 + i * 2.4) * s, y = -2 * s - i * 4 * s; parca(yumurta(i % 2 ? 1 * s : -1 * s, y, w, 2.3 * s), i % 2 ? R.ana : R.karin, 2 * s, { gs: .3 }); } return F(0, -12 * s, 5 * s, .9); };
  NESNE.kartanesi = (R, s) => { const r = 10 * s, y = -r - 2 * s; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; parca(kapsul(0, y, Math.cos(a) * r, y + Math.sin(a) * r, 1.6 * s, 1 * s), R.ana, s, { gs: .3 }); for (const d of [-.6, .6]) parca(kapsul(Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, Math.cos(a) * r * .6 + Math.cos(a + d) * r * .3, y + Math.sin(a) * r * .6 + Math.sin(a + d) * r * .3, .9 * s, .6 * s), R.ana, s, { cizgi: false }); } parca(elips(0, y, r * .45, r * .45), R.ana, r * .4); return F(0, y, r * .4, .9); };
  NESNE.cicek = (R, s) => { cizgi(yayYol(0, 0, 0, -12 * s, 1.5 * s), '#4a9a3a', 1.6 * s); yaprak(0, -3 * s, 4 * s, -2.5, R.bitki); const y = -16 * s; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; parca(elips(Math.cos(a) * 4.5 * s, y + Math.sin(a) * 4.5 * s, 3.5 * s, 2.5 * s, a), R.cicek, 3 * s, { gs: .2 }); } parca(elips(0, y, 4 * s, 4 * s), R.ana, 4 * s); return F(0, y, 3.5 * s, .9); };
  NESNE.bulut = (R, s) => { const y = -10 * s, p = birles(elips(-7 * s, y + 2 * s, 6 * s, 5 * s), elips(0, y - 2 * s, 8 * s, 7 * s), elips(8 * s, y + 2 * s, 6 * s, 5 * s), yumurta(0, y + 4 * s, 13 * s, 3.5 * s)); parca(p, R.ana, 8 * s, { cizgi: false, gs: .15 }); return F(0, y, 6 * s, .8); };
  NESNE.dolunay = (R, s) => { const r = 11 * s, y = -r - 2 * s; parca(elips(0, y, r, r), R.ana, r, { gs: .15, parla: [-r * .4, y - r * .45, r * .12], desen: g => { for (const [x, yy, k] of [[r * .4, y - r * .3, .2], [-r * .3, y + r * .45, .15], [r * .5, y + r * .4, .12]]) { dolu(elips(x, yy, r * k, r * k), R.ana[1]); } } }); return F(-r * .1, y, r * .7, .8); };
  NESNE.firildak = (R, s) => { cizgi(yayYol(0, 0, 0, -12 * s, 0), '#8a6a4a', 1.3 * s); const y = -15 * s, renk = [R.ana, R.aksan, R.karin, R.aksan]; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; parca(egri([0, y, Math.cos(a) * 8 * s, y + Math.sin(a) * 8 * s, Math.cos(a + .9) * 6 * s, y + Math.sin(a + .9) * 6 * s]), renk[i], 3 * s, { gs: .2 }); } parca(elips(0, y, 2.4 * s, 2.4 * s), R.uzak, 2 * s); return F(0, y, 2.4 * s, 1.3); };
  NESNE.istiridye = (R, s) => { const w = 11 * s; parca(egri([-w, -3 * s, 0, -1 * s, w, -3 * s, w * .7, 0, -w * .7, 0]), R.ana, 3 * s); parca(elips(0, -4.5 * s, 3.5 * s, 3.5 * s), rampa('#f4f0ff'), 3 * s, { parla: [-1.2 * s, -6 * s, .8 * s] }); const p = egri([-w, -3 * s, -w * .8, -10 * s, 0, -14 * s, w * .8, -10 * s, w, -3 * s]); parca(p, R.ana, w * .6, { desen: g => { for (let i = -2; i <= 2; i++) cizgi(yayYol(i * 2 * s, -3 * s, i * 4 * s, -13 * s, 0), R.ana[1], .6); } }); return F(0, -8 * s, 5 * s, .9); };
  NESNE.zeplin = (R, s) => { const y = -14 * s; parca(egri([16 * s, y - 2 * s, 20 * s, y - 7 * s, 21 * s, y + 3 * s]), R.aksan, 3 * s); parca(yumurta(0, y, 17 * s, 7 * s, { sol: .9 }), R.ana, 7 * s, { desen: g => { for (let i = -2; i <= 2; i++) dolu(yumurta(i * 6 * s, y, .7 * s, 7.5 * s), R.ana[1]); } }); parca(cokgen([-5 * s, y + 6 * s, 5 * s, y + 6 * s, 4 * s, y + 10 * s, -4 * s, y + 10 * s]), rampa('#8a5a3a'), 2 * s); return F(-8 * s, y, 5 * s, .9); };
  NESNE.top = (R, s) => { const tk = rampa('#7a5030'); parca(kapsul(-8 * s, -11 * s, 9 * s, -8 * s, 4.2 * s, 3.2 * s), R.ana, 4 * s, { parla: [-5 * s, -13 * s, s] }); if (!ARKA) dolu(elips(-11.5 * s, -11.4 * s, 1.3 * s, 3 * s), '#1c1428'); for (const x of [-4 * s, 5 * s]) { parca(elips(x, -4.5 * s, 4.5 * s, 4.5 * s), tk, 4 * s, { desen: g => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4; cizgi(yayYol(x - Math.cos(a) * 4 * s, -4.5 * s - Math.sin(a) * 4 * s, x + Math.cos(a) * 4 * s, -4.5 * s + Math.sin(a) * 4 * s, 0), tk[0], .6); } } }); } return F(2 * s, -9.5 * s, 3 * s, .9); };
  NESNE.petek = (R, s) => { const r = 4.2 * s, h = r * Math.sqrt(3) / 2, alti = (x, y) => { const pts = []; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; pts.push(x + Math.cos(a) * r, y + Math.sin(a) * r); } return cokgen(pts); }; for (const [x, y] of [[-r * 1.5, -h * 2], [r * 1.5, -h * 2], [0, -h * 3], [-r * 1.5, -h * 4], [r * 1.5, -h * 4], [0, -h]]) parca(alti(x, y), R.ana, r, { gs: .3, desen: g => dolu(elips(x, y + h * .3, r * .45, r * .3), R.aksan[2]) }); parca(alti(0, -h * 3), R.ana, r); return F(0, -h * 3, r * .8, .85); };
  NESNE.cini = (R, s) => { const w = 9 * s, y = -w - 2 * s; parca(cokgen([-w, y - w, w, y - w, w, y + w, -w, y + w]), rampa('#f4f4fa'), w, { gs: .15, desen: g => { cizgi(cokgen([-w * .8, y - w * .8, w * .8, y - w * .8, w * .8, y + w * .8, -w * .8, y + w * .8]), R.ana[2], 1); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; dolu(elips(Math.cos(a) * w * .55, y + Math.sin(a) * w * .55, w * .18, w * .12, a), R.aksan[2]); } dolu(elips(0, y, w * .28, w * .28), R.ana[2]); } }); return F(0, y, w * .55, .8); };
  NESNE.bardak = (R, s) => { parca(elips(0, -1 * s, 8 * s, 1.8 * s), rampa('#f4f4fa'), 2 * s); parca(egri([-4.5 * s, -2 * s, 4.5 * s, -2 * s, 3 * s, -8 * s, 5 * s, -15 * s, -5 * s, -15 * s, -3 * s, -8 * s]), rampa('#f0e0d8'), 4 * s, { gs: .15, desen: g => dolu(egri([-4 * s, -2.5 * s, 4 * s, -2.5 * s, 2.8 * s, -8 * s, 4.4 * s, -13 * s, -4.4 * s, -13 * s, -2.8 * s, -8 * s]), '#c84a2a') }); return F(0, -9 * s, 3.5 * s, .9); };
  NESNE.caydanlik = (R, s) => { const w = 10 * s; parca(sivri(-w * .8, -6 * s, Math.PI + .6, 7 * s, 1.5 * s, .25), R.ana, 1.5 * s); cizgi(yayYol(w * .8, -10 * s, w * .9, -4 * s, 4 * s), R.ana[1], 1.4 * s); parca(yumurta(0, -7 * s, w, 7 * s, { alt: .9 }), R.ana, w, { parla: [-w * .4, -11 * s, s], desen: g => cizgi(yayYol(-w, -6 * s, w, -6 * s, 2 * s), R.aksan[2], 1) }); parca(yumurta(0, -14 * s, w * .45, 2 * s), R.ana, 2 * s); parca(elips(0, -16.5 * s, 1.4 * s, 1.4 * s), R.aksan, s); return F(0, -7 * s, w * .6, .85); };
  NESNE.kup = (R, s) => { const w = 8 * s, y = -w - 1 * s; parca(cokgen([-w, y - w, w * .5, y - w, w * .5, y + w, -w, y + w]), R.ana, w, { gs: .2, is: .3, parla: [-w * .6, y - w * .6, s] }); parca(cokgen([w * .5, y - w, w, y - w * 1.4, w, y + w * .6, w * .5, y + w]), R.uzak, w * .3, { gs: .1 }); parca(cokgen([-w, y - w, -w * .5, y - w * 1.4, w, y - w * 1.4, w * .5, y - w]), rampa(karis(R.ana[2], '#ffffff', .35)), w * .3, { gs: .1 }); return F(-w * .25, y, w * .6, .8); };
  NESNE.sarmal = (R, s) => { const r = 9 * s, y = -r - 1 * s, p = new Path2D(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 3.6, rr = r * (1 - i / 48); const x = Math.cos(a) * rr, yy = y + Math.sin(a) * rr; if (!i) p.moveTo(x, yy); else p.lineTo(x, yy); } parca(elips(0, y, r, r), R.ana, r, { desen: g => cizgi(p, R.ana[1], .9) }); for (let i = 0; i < 4; i++) parca(kapsul(-r * .9, y + r * .3 + i * 1.4 * s, -r * 1.5 - i * .5 * s, y + r * .9 + i * 1.6 * s, 1 * s, .7 * s), R.karin, s, { cizgi: false }); return F(-r * .2, y, r * .5, .9); };
  NESNE.tugla = (R, s) => { const w = 11 * s, h = 7 * s; parca(cokgen([-w, 0, w, 0, w, -h, -w, -h]), rampa('#c8583a'), h * .6, { desen: g => { cizgi(yayYol(-w, -h * .5, w, -h * .5, 0), '#e8c8a8', .6); for (const x of [-w * .4, w * .4]) cizgi(yayYol(x, 0, x, -h * .5, 0), '#e8c8a8', .6); cizgi(yayYol(0, -h * .5, 0, -h, 0), '#e8c8a8', .6); } }); return F(0, -h * .45, h * .5, .9); };
  NESNE.burc = (R, s) => { const w = 6 * s, h = 18 * s, tas = rampa('#b8a888'); parca(cokgen([-w, 0, w, 0, w * .85, -h, -w * .85, -h]), tas, w * .6, { desen: g => { for (let j = 0; j < 5; j++) cizgi(yayYol(-w, -j * 3.6 * s, w, -j * 3.6 * s, 0), tas[1], .5); } }); for (let i = 0; i < 3; i++) parca(cokgen([-w + i * w * .8, -h, -w + i * w * .8 + w * .4, -h, -w + i * w * .8 + w * .4, -h - 3 * s, -w + i * w * .8, -h - 3 * s]), tas, 1.5 * s); if (!ARKA) dolu(egri([-1.5 * s, -h * .6, 0, -h * .7, 1.5 * s, -h * .6, 1.5 * s, -h * .5, -1.5 * s, -h * .5]), '#2a1a2a'); return F(0, -h * .35, w * .6, .85); };
  NESNE.saat = (R, s) => { const r = 9 * s, y = -r - 9 * s; parca(cokgen([-6 * s, 0, 6 * s, 0, 4 * s, -9 * s, -4 * s, -9 * s]), rampa('#7a4a2a'), 3 * s); parca(elips(0, y, r + 1.5 * s, r + 1.5 * s), rampa('#d8a83a'), r); parca(elips(0, y, r, r), rampa('#f4ead8'), r, { gs: .1, desen: g => { for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; dolu(elips(Math.cos(a) * r * .82, y + Math.sin(a) * r * .82, .6 * s, .6 * s), '#5a4a3a'); } cizgi(yayYol(0, y, r * .35, y - r * .5, 0), '#2a1a2a', 1); cizgi(yayYol(0, y, -r * .6, y + r * .1, 0), '#2a1a2a', .8); } }); return { x: 0, y, r, yuzYok: 1 }; };
  NESNE.damla = (R, s) => { const r = 8 * s, y = -r - 1 * s; parca(egri([0, y - r * 1.7, r * .9, y - r * .2, r * .7, y + r * .7, 0, y + r, -r * .7, y + r * .7, -r * .9, y - r * .2]), R.ana, r, { gs: .2, parla: [-r * .35, y - r * .3, r * .15] }); return F(0, y + r * .1, r * .7, .8); };
  NESNE.pusula = (R, s) => { const r = 9 * s, y = -r - 1 * s; parca(elips(0, y, r, r), rampa('#d8a83a'), r); parca(elips(0, y, r * .8, r * .8), rampa('#f4ead8'), r * .7, { gs: .1, desen: g => { dolu(cokgen([0, y - r * .7, r * .15, y, 0, y + r * .7, -r * .15, y]), '#c83a3a'); dolu(cokgen([0, y + r * .1, r * .15, y, 0, y + r * .7, -r * .15, y]), '#3a3a5a'); } }); return { x: 0, y, r, yuzYok: 1 }; };
  NESNE.darbuka = (R, s) => { const w = 7 * s; parca(egri([-w * .5, 0, w * .5, 0, w * .35, -5 * s, w, -11 * s, w, -15 * s, -w, -15 * s, -w, -11 * s, -w * .35, -5 * s]), R.ana, w, { desen: g => { for (let i = 0; i < 3; i++) dolu(elips(-w * .5 + i * w * .5, -11 * s, 1 * s, 1 * s), R.aksan[2]); } }); parca(elips(0, -15 * s, w, 2 * s), rampa('#f4ead0'), 2 * s); return F(0, -10.5 * s, w * .6, .85); };
  NESNE.kule = (R, s) => { const w = 7 * s, h = 18 * s, tas = rampa('#c8b898'); parca(cokgen([-w, 0, w, 0, w * .8, -h, -w * .8, -h]), tas, w * .6); parca(cokgen([-w, -h, w, -h, 0, -h - 9 * s]), R.aksan, 4 * s); parca(egri([-w * .5, -h + 1 * s, -w * .45, -h + 7 * s, w * .45, -h + 7 * s, w * .5, -h + 1 * s]), rampa('#2a1a2a'), 2 * s, { duz: true }); parca(egri([-3 * s, -h + 2 * s, -3.5 * s, -h + 6.5 * s, 3.5 * s, -h + 6.5 * s, 3 * s, -h + 2 * s]), R.ana, 3 * s); return F(0, -h * .4, w * .6, .85); };
  NESNE.vida = (R, s) => { const w = 5 * s, h = 14 * s; parca(cokgen([-w * .6, -3 * s, w * .6, -3 * s, w * .6, -h, -w * .6, -h]), R.ana, w * .5, { desen: g => { for (let i = 0; i < 5; i++) cizgi(yayYol(-w * .6, -4 * s - i * 2.2 * s, w * .6, -5.5 * s - i * 2.2 * s, 0), R.ana[1], .8); } }); parca(sivri(0, -3 * s, Math.PI / 2, 3 * s, w * .6), R.ana, s); parca(yumurta(0, -h - 1.5 * s, w * 1.5, 2.5 * s), R.ana, 2.5 * s); return F(0, -h - 1 * s, w * 1.1, .6); };
  NESNE.koltuk = NESNE.kure;
  TS.NESNE = NESNE;

  // =====================================================================
  //  SONRAKİ İŞLEM: palete oturt + seçici kontur
  // =====================================================================
  function isle(c, golge, o = {}) {
    const W = c.width, H = c.height, g = c.getContext('2d'), im = g.getImageData(0, 0, W, H), d = im.data;
    const pal = [...PAL].map(h2r);
    const N = W * H;
    for (let i = 0; i < N; i++) {
      const q = i * 4; if (d[q + 3] < (o.esik || 120)) { d[q + 3] = 0; continue; }
      if (golge) { d[q + 3] = 255; continue; }
      let en = 1e9, b = pal[0];
      const r = d[q] * 255 / d[q + 3], gg = d[q + 1] * 255 / d[q + 3], bb = d[q + 2] * 255 / d[q + 3];
      for (const p of pal) { const dr = p[0] - r, dg = p[1] - gg, db = p[2] - bb, e = dr * dr * 3 + dg * dg * 4 + db * db * 2; if (e < en) { en = e; b = p; } }
      d[q] = b[0]; d[q + 1] = b[1]; d[q + 2] = b[2]; d[q + 3] = 255;
    }
    // tek piksellik çıkıntıları temizle
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      const q = (y * W + x) * 4; if (!d[q + 3]) continue;
      let n = 0; for (const j of [q - 4, q + 4, q - W * 4, q + W * 4]) if (d[j + 3]) n++;
      if (n <= 1) d[q + 3] = 0;
    }
    // v20 yumuşatma: iç bölgede tek piksellik "kırıntıları" (gölge bandı tırtıkları) komşu çoğunluğa kat
    if (!golge) {
      const s0 = new Uint8ClampedArray(d);
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const q = (y * W + x) * 4; if (!s0[q + 3]) continue;
        const kom = [q - 4, q + 4, q - W * 4, q + W * 4]; let ayni = 0;
        for (const j of kom) if (s0[j + 3] && s0[j] === s0[q] && s0[j + 1] === s0[q + 1] && s0[j + 2] === s0[q + 2]) ayni++;
        if (ayni) continue;
        // en sık komşu rengi bul (saydam komşu varsa dokunma: kenar pikseli)
        let bos = false; const say = {};
        for (const j of kom) { if (!s0[j + 3]) { bos = true; break; } const key = s0[j] << 16 | s0[j + 1] << 8 | s0[j + 2]; say[key] = (say[key] || 0) + 1; }
        if (bos) continue;
        let en = 0, ek = 0; for (const key in say) if (say[key] > en) { en = say[key]; ek = +key; }
        if (en >= 2) { d[q] = ek >> 16 & 255; d[q + 1] = ek >> 8 & 255; d[q + 2] = ek & 255; }
      }
    }
    // seçici kontur: dış kenar komşu rengin koyusu (v20: daha yumuşak ton); alt/sağ kenar biraz daha koyu
    const k = new Uint8ClampedArray(d), kontur = h2r(o.kontur || '#1a1024');
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const q = (y * W + x) * 4; if (k[q + 3]) continue;
      let n = 0, r = 0, gg = 0, bb = 0, alt = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const j = (yy * W + xx) * 4;
        if (k[j + 3]) { n++; r += k[j]; gg += k[j + 1]; bb += k[j + 2]; if (dy < 0 || dx < 0) alt++; }
      }
      if (!n) continue;
      const t = alt ? .66 : .5;
      d[q] = r / n * (1 - t) + kontur[0] * t; d[q + 1] = gg / n * (1 - t) + kontur[1] * t; d[q + 2] = bb / n * (1 - t) + kontur[2] * t; d[q + 3] = 255;
    }
    // kenar yumuşatma: konturun basamak köşelerine yarı saydam ara piksel koy (merdiven görüntüsünü kırar)
    {
      const k2 = new Uint8ClampedArray(d);
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const q = (y * W + x) * 4; if (k2[q + 3]) continue;
        const L = k2[q - 4 + 3], Rr = k2[q + 4 + 3], U = k2[q - W * 4 + 3], D2 = k2[q + W * 4 + 3];
        if (!((L || Rr) && (U || D2))) continue; // yalnız iç köşe (iki dik komşu)
        let n = 0, r = 0, gg = 0, bb = 0;
        for (const j of [q - 4, q + 4, q - W * 4, q + W * 4]) if (k2[j + 3]) { n++; r += k2[j]; gg += k2[j + 1]; bb += k2[j + 2]; }
        d[q] = r / n; d[q + 1] = gg / n; d[q + 2] = bb / n; d[q + 3] = golge ? 255 : (n >= 3 ? 200 : 120);
      }
    }
    if (golge) for (let i = 0; i < N; i++) { const q = i * 4; if (!d[q + 3]) continue; const v = golge === 'beyaz' ? 255 : 46; d[q] = d[q + 1] = v; d[q + 2] = golge === 'beyaz' ? 255 : 70; }
    if (o.saydam) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = (y * W + x) * 4; if (d[q + 3] && y > H * o.saydam) d[q + 3] = Math.max(60, 255 - (y - H * o.saydam) / (H * (1 - o.saydam)) * 200); }
    g.putImageData(im, 0, 0);
  }

  // v24: YUMUŞAK (HD) SON İŞLEM — palete oturtma ve piksel kontur yok; kenarlar pürüzsüz.
  //  • Dış kontur: çizimin kendi renklerinin koyulaştırılmış hâli, çevresine yumuşakça taşar
  //  • Hafif hacim: sol üstten ışık, sağ alttan gölge (yalnız çizimin üstüne)
  function isleHD(c, golge, o = {}) {
    const W = c.width, H = c.height, g = c.getContext('2d');
    const kop = tuval(W, H), kg = kop.getContext('2d'); kg.drawImage(c, 0, 0);
    // yarı saydam kenarları sertleştirme: alfa eşiği yerine hafif kontrast (AA korunur)
    const sil = tuval(W, H), sg = sil.getContext('2d');
    sg.filter = 'brightness(0.32) saturate(1.35)'; sg.drawImage(kop, 0, 0); sg.filter = 'none';
    sg.globalCompositeOperation = 'source-atop'; sg.fillStyle = o.kontur || '#1a1024'; sg.globalAlpha = .35; sg.fillRect(0, 0, W, H); sg.globalAlpha = 1;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    const r = Math.max(1.2, W / 128 * 1.35);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; g.drawImage(sil, Math.cos(a) * r, Math.sin(a) * r); }
    g.drawImage(kop, 0, 0);
    // hacim: ışık / gölge geçişi
    g.globalCompositeOperation = 'source-atop';
    const lx = o.arka ? W : 0;
    const gr = g.createLinearGradient(lx, 0, W - lx, H); gr.addColorStop(0, 'rgba(255,250,235,.16)'); gr.addColorStop(.45, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(20,10,40,.22)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'source-over';
    if (golge) { g.globalCompositeOperation = 'source-in'; g.fillStyle = golge === 'beyaz' ? '#ffffff' : '#2e2e46'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
    if (o.saydam) {
      g.globalCompositeOperation = 'destination-in';
      const sg2 = g.createLinearGradient(0, H * o.saydam, 0, H); sg2.addColorStop(0, 'rgba(0,0,0,1)'); sg2.addColorStop(1, 'rgba(0,0,0,.25)');
      const ms = tuval(W, H), mg = ms.getContext('2d'); mg.fillStyle = '#000'; mg.fillRect(0, 0, W, H * o.saydam); mg.fillStyle = sg2; mg.fillRect(0, H * o.saydam, W, H * (1 - o.saydam));
      g.drawImage(ms, 0, 0);
      g.globalCompositeOperation = 'source-over';
    }
  }
  TS.isleHD = isleHD;

  // =====================================================================
  //  v25: AYRINTILI PİKSEL İLLÜSTRASYON
  //  Büyük tuvalde çizilen resme hacim gölgesi, kenar ışığı, doku (tüy / pul /
  //  benek) ve takı eklenir; sonra yarı boyuta indirilip keskin piksel
  //  ızgarasına oturtulur ve koyu, rengine uygun bir dış hat çekilir.
  // =====================================================================
  const kaydir = (src, dx, dy) => { const c = tuval(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, dx, dy); return c; };
  function maskeFark(src, dx, dy, blur) { // src'nin (dx,dy) kaydırılmış hâlinin dışında kalan iç kenar şeridi
    const W = src.width, H = src.height, c = tuval(W, H), g = c.getContext('2d');
    g.drawImage(src, 0, 0); g.globalCompositeOperation = 'destination-out'; g.drawImage(src, dx, dy);
    if (!blur) return c;
    const c2 = tuval(W, H), g2 = c2.getContext('2d'); g2.filter = `blur(${blur}px)`; g2.drawImage(c, 0, 0); g2.globalCompositeOperation = 'destination-in'; g2.filter = 'none'; g2.drawImage(src, 0, 0); return c2;
  }
  function renkle(src, renk) { const c = tuval(src.width, src.height), g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = renk; g.fillRect(0, 0, c.width, c.height); return c; }
  function doku(g, W, H, tur, seed, arka) {
    let t = Math.abs(seed | 0) % 2147483646 + 1; const r = () => (t = t * 16807 % 2147483647) / 2147483647;
    g.save(); g.globalCompositeOperation = 'source-atop'; g.lineCap = 'round';
    const u = W / 256, yon = arka ? -1 : 1;
    if (tur === 'tuy') { // kısa kavisli tüy çizgileri (aşağı-geriye akar)
      for (let i = 0; i < 520; i++) {
        const x = r() * W, y = r() * H, L = (5 + r() * 7) * u, a = Math.PI * (.62 + r() * .16), koyu = r() < .62;
        g.strokeStyle = koyu ? 'rgba(30,10,30,.17)' : 'rgba(255,248,225,.2)'; g.lineWidth = (1 + r() * .8) * u;
        g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + yon * Math.cos(a) * L * .5 + 2 * u, y + Math.sin(a) * L * .5, x + yon * Math.cos(a) * L, y + Math.sin(a) * L); g.stroke();
      }
    } else if (tur === 'pul') { // pullar: üst üste yaylar
      const s = 7 * u;
      for (let y = 0, j = 0; y < H; y += s * .62, j++) for (let x = (j % 2) * s / 2; x < W; x += s) {
        g.strokeStyle = 'rgba(25,10,35,.2)'; g.lineWidth = 1.1 * u; g.beginPath(); g.arc(x, y, s * .5, .15 * Math.PI, .85 * Math.PI); g.stroke();
        g.strokeStyle = 'rgba(255,255,240,.14)'; g.beginPath(); g.arc(x, y - u, s * .42, 1.15 * Math.PI, 1.6 * Math.PI); g.stroke();
      }
    } else if (tur === 'tas') { // çatlak ve benek
      for (let i = 0; i < 140; i++) { const x = r() * W, y = r() * H; g.fillStyle = r() < .6 ? 'rgba(20,10,30,.2)' : 'rgba(255,250,235,.22)'; g.beginPath(); g.arc(x, y, (1 + r() * 2.2) * u, 0, 7); g.fill(); }
      for (let i = 0; i < 24; i++) { let x = r() * W, y = r() * H; g.strokeStyle = 'rgba(20,10,30,.25)'; g.lineWidth = 1.2 * u; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) { x += (r() - .5) * 14 * u; y += r() * 9 * u; g.lineTo(x, y); } g.stroke(); }
    } else if (tur === 'metal') { // fırçalanmış parlaklık + perçin
      for (let i = 0; i < 60; i++) { const y = r() * H, x = r() * W, L = (10 + r() * 30) * u; g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1.2 * u; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y - L * .35); g.stroke(); }
      for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H; g.fillStyle = 'rgba(20,15,35,.28)'; g.beginPath(); g.arc(x, y, 1.8 * u, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(x - .5 * u, y - .6 * u, .8 * u, 0, 7); g.fill(); }
    } else if (tur === 'yaprak') { // damarlar
      for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * H, L = (6 + r() * 8) * u, a = -Math.PI / 2 + (r() - .5) * 1.4; g.strokeStyle = r() < .5 ? 'rgba(20,40,10,.2)' : 'rgba(240,255,200,.2)'; g.lineWidth = 1 * u; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); g.stroke(); }
    } else { // benek / ışıltı
      for (let i = 0; i < 160; i++) { const x = r() * W, y = r() * H; g.fillStyle = r() < .5 ? 'rgba(30,10,40,.13)' : 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(x, y, (.8 + r() * 1.6) * u, 0, 7); g.fill(); }
    }
    g.restore();
  }
  function taki(g, B, renk, u, seed) { // altın kolye + sarkan taş
    if (!B) return;
    const { x, y, r } = B, yn = B.yon || 1, cx = x + r * .42 * yn, cy = y + r * 1.02, w = r * .72;
    g.save(); g.lineCap = 'round';
    const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8, a = Math.PI * (.1 + t * .8); pts.push([cx + Math.cos(a) * w, cy - r * .25 + Math.sin(a) * r * .42]); }
    g.strokeStyle = '#5a3208'; g.lineWidth = Math.max(2.4 * u, r * .16); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke();
    g.strokeStyle = '#f2c040'; g.lineWidth = Math.max(1.4 * u, r * .09); g.stroke();
    for (const [px, py] of pts.filter((_, i) => i % 2)) { g.fillStyle = '#ffe88a'; g.beginPath(); g.arc(px, py, Math.max(1.2 * u, r * .06), 0, 7); g.fill(); }
    // sarkaç: altın çerçeveli damla taş
    const [mx, my] = pts[4], s = Math.max(5 * u, r * .26);
    const damla = new Path2D(); damla.moveTo(mx, my + s * .1); damla.bezierCurveTo(mx + s * .75, my + s * .5, mx + s * .55, my + s * 1.35, mx, my + s * 1.45); damla.bezierCurveTo(mx - s * .55, my + s * 1.35, mx - s * .75, my + s * .5, mx, my + s * .1);
    g.fillStyle = '#5a3208'; g.lineWidth = Math.max(2.2 * u, s * .3); g.strokeStyle = '#5a3208'; g.stroke(damla);
    g.lineWidth = Math.max(1.2 * u, s * .16); g.strokeStyle = '#f2c040'; g.stroke(damla);
    const gr = g.createLinearGradient(mx - s * .5, my, mx + s * .5, my + s * 1.4); gr.addColorStop(0, karis(renk, '#ffffff', .55)); gr.addColorStop(.5, renk); gr.addColorStop(1, karis(renk, '#000000', .45));
    g.fillStyle = gr; g.fill(damla);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.ellipse(mx - s * .18, my + s * .6, s * .12, s * .2, -.4, 0, 7); g.fill();
    g.restore();
  }
  function isleResim(c, golge, o = {}) {
    const W = c.width, H = c.height, g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    const u = W / 256, lx = o.arka ? -1 : 1;
    // 1) renk canlılığı
    { const k = kaydir(c, 0, 0); g.clearRect(0, 0, W, H); g.filter = 'saturate(1.22) contrast(1.06)'; g.drawImage(k, 0, 0); g.filter = 'none'; }
    // 2) doku
    if (o.doku) doku(g, W, H, o.doku, o.tohum || 1, o.arka);
    // 3) hacim: alt-arka kenarda iç gölge, üst-ön kenarda ışık
    const golgeS = renkle(maskeFark(c, -7 * u * lx, -9 * u, 5 * u), 'rgba(30,8,48,.42)');
    const isikS = renkle(maskeFark(c, 3 * u * lx, 4 * u, 1.5 * u), 'rgba(255,246,214,.5)');
    g.save(); g.globalCompositeOperation = 'source-atop'; g.drawImage(golgeS, 0, 0); g.drawImage(isikS, 0, 0); g.restore();
    // 4) takı
    if (o.taki && !o.arka) taki(g, o.bas, o.takiRenk || '#e83a5a', u, o.tohum);
    // 5) piksel ızgarasına indir (yarı boy)
    const w2 = Math.round(W / 2), h2 = Math.round(H / 2), k2 = tuval(w2, h2), kg = k2.getContext('2d', { willReadFrequently: true });
    kg.imageSmoothingEnabled = true; kg.imageSmoothingQuality = 'high'; kg.drawImage(c, 0, 0, w2, h2);
    const im = kg.getImageData(0, 0, w2, h2), d = im.data;
    for (let i = 3; i < d.length; i += 4) { if (d[i] < 110) d[i] = 0; else { const a = d[i] / 255; if (a < 1) { d[i - 3] = Math.min(255, d[i - 3] / a); d[i - 2] = Math.min(255, d[i - 2] / a); d[i - 1] = Math.min(255, d[i - 1] / a); } d[i] = 255; } }
    // 6) dış hat: komşu rengin çok koyusu (siyah değil, rengine uygun)
    const kk = new Uint8ClampedArray(d), kon = h2r(o.kontur || '#1c1428');
    for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) {
      const q = (y * w2 + x) * 4; if (kk[q + 3]) continue;
      let n = 0, r = 0, gg = 0, bb = 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w2 || yy >= h2) continue; const j = (yy * w2 + xx) * 4; if (kk[j + 3]) { n++; r += kk[j]; gg += kk[j + 1]; bb += kk[j + 2]; } }
      if (!n) continue;
      d[q] = r / n * .28 + kon[0] * .72; d[q + 1] = gg / n * .28 + kon[1] * .72; d[q + 2] = bb / n * .28 + kon[2] * .72; d[q + 3] = 255;
    }
    if (golge) for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { const v = golge === 'beyaz' ? 255 : 46; d[i] = d[i + 1] = v; d[i + 2] = golge === 'beyaz' ? 255 : 70; }
    if (o.saydam) for (let y = 0; y < h2; y++) for (let x = 0; x < w2; x++) { const q = (y * w2 + x) * 4; if (d[q + 3] && y > h2 * o.saydam) d[q + 3] = Math.max(70, 255 - (y - h2 * o.saydam) / (h2 * (1 - o.saydam)) * 190); }
    kg.putImageData(im, 0, 0);
    return k2;
  }
  TS.isleResim = isleResim;
  // kafa kaydı (takı için): ilk çizilen kafanın tuval koordinatı
  let BAS = null;
  TS.basKayit = (x, y, r) => { if (BAS || !G) return; const m = G.getTransform(), p = m.transformPoint(new DOMPoint(x, y)); BAS = { x: p.x, y: p.y, r: r * Math.hypot(m.a, m.b), yon: m.a < 0 ? -1 : 1 }; };

  // =====================================================================
  //  RENK SETİ (bir aşamanın paleti)
  // =====================================================================
  function renkSeti(p, asama) {
    // p: { a: ana, b: karın, c: vurgu, d?: desen, i?: iris, g?: gaga }
    const koyulas = asama === 3 ? -8 : asama === 1 ? 6 : 0, doy = asama === 3 ? 6 : asama === 1 ? -6 : 0;
    let ana = ton(p.a, 0, doy, koyulas);
    { const l = r2hsl(h2r(ana))[2]; if (l < 22) ana = ton(ana, 0, 4, 22 - l); }
    const R = {
      ana: rampa(ana), uzak: rampa(ton(ana, 6, -4, -12)), karin: rampa(p.b), aksan: rampa(p.c), uzakAksan: rampa(ton(p.c, 6, -4, -12)),
      ic: rampa(p.ic || karis(p.b, '#ff9ab0', .35)), iris: p.i || ton(p.c, 0, 10, -5), gaga: rampa(p.g || '#f2b03a'),
      yele: rampa(p.y || ton(ana, -4, 0, -14)), desen: rampa(p.d || ton(ana, 10, 5, -22)),
      ates: rampa(p.ates || '#ff8a2a'), bitki: rampa(p.bitki || '#5fbf4a'), bitki2: rampa(p.bitki2 || '#8ad860'), buz: rampa('#a8e8ff'), tas: rampa('#9a8a78'), cicek: rampa(p.cicek || '#ff7aa8')
    };
    return R;
  }
  TS.renkSeti = renkSeti;

  // =====================================================================
  //  ANA GİRİŞ: tasarım -> resim
  // =====================================================================
  function tasarimCiz(g, D, arka) {
    G = g; ARKA = arka; TOHUM = D.tohum || 7;
    const R = renkSeti(D.p, D.asama);
    if (arka) { g.scale(-1, 1); }
    (PLAN[D.plan] || PLAN.bebek)(D, R);
  }
  // sınır kutusunu ölç
  const OLCU = {};
  function olc(D, anahtar) {
    if (OLCU[anahtar]) return OLCU[anahtar];
    const c = tuval(240, 240), g = c.getContext('2d'); PAL = new Set();
    g.translate(120, 180); tasarimCiz(g, D, false);
    const d = g.getImageData(0, 0, 240, 240).data; let x0 = 240, x1 = 0, y0 = 240, y1 = 0;
    for (let y = 0; y < 240; y++) for (let x = 0; x < 240; x++) if (d[(y * 240 + x) * 4 + 3] > 100) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return OLCU[anahtar] = { x0: x0 - 120, x1: x1 - 120, y0: y0 - 180, y1: y1 - 180 };
  }
  // S: çıktı boyu (piksel), hedefBoy: 64'lük alanda hedef yükseklik
  function resimUret(D, S, arka, golge, anahtar) {
    const b = olc(D, anahtar), w = b.x1 - b.x0 + 1, h = b.y1 - b.y0 + 1;
    const hedef = D.hedef || [0, 33, 45, 56][D.asama] || 50;
    let k = Math.min(hedef / Math.max(h, w * .8), 60 / w, 60 / h);
    const birim = S / 64, c = tuval(S, S), g = c.getContext('2d');
    const taban = D.ucar ? 58 : 61.5;
    PAL = new Set(['#fbf8ff', '#1c1428']);
    g.translate(S / 2, 0); g.scale(birim, birim);
    g.translate(arka ? (b.x0 + b.x1) / 2 * k : -(b.x0 + b.x1) / 2 * k, taban - b.y1 * k);
    g.scale(k, k);
    BAS = null; TS.gozCarpan = D.resim ? 1.16 : 1;
    tasarimCiz(g, D, arka);
    TS.gozCarpan = 1;
    const bas = BAS; BAS = null;
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (D.resim) return isleResim(c, golge, { saydam: D.saydam, kontur: D.kontur, arka, doku: D.doku, taki: D.taki, takiRenk: D.takiRenk, bas, tohum: D.tohum });
    if (D.hd) isleHD(c, golge, { saydam: D.saydam, kontur: D.kontur, arka }); else isle(c, golge, { saydam: D.saydam, kontur: D.kontur });
    return c;
  }
  TS.resimUret = resimUret; TS.tasarimCiz = tasarimCiz;
})();
