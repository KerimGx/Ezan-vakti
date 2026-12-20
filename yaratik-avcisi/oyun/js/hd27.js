"use strict";
// =====================================================================
//  v27 — HD GÖRÜNÜM: piksel yerine pürüzsüz çizim
//  • Dünya ve savaş 4× tamponda, yumuşak örneklemeyle çizilir.
//  • Önbellekteki piksel sanatı (karakterler, binalar, ağaçlar, karolar)
//    kenar yönlü Scale2x/Scale4x ile büyütülüp yumuşatılır: basamaklı
//    kenarlar kavisli çizgilere dönüşür.
//  • Her tuvalin bir "sürüm" sayacı vardır; içeriği değişen tuvalin
//    büyütülmüş kopyası kendiliğinden yenilenir.
// =====================================================================
(function () {
  if (typeof CanvasRenderingContext2D === 'undefined') return;
  const HD = window.HD27 = { acik: true, n: 0 };
  // ---------------- tuval sürüm sayacı ----------------
  const CP = CanvasRenderingContext2D.prototype;
  for (const ad of ['fillRect', 'clearRect', 'strokeRect', 'fill', 'stroke', 'drawImage', 'putImageData', 'fillText', 'strokeText']) {
    const f = CP[ad]; if (typeof f !== 'function') continue;
    CP[ad] = function () { const c = this.canvas; if (c) c._v = (c._v || 0) + 1; return f.apply(this, arguments); };
  }
  // ---------------- Scale2x (EPX) ----------------
  function olcek2(src, w, h) {
    const out = new Uint32Array(w * 2 * h * 2), W2 = w * 2;
    for (let y = 0; y < h; y++) {
      const ym = y > 0 ? y - 1 : 0, yp = y < h - 1 ? y + 1 : y;
      for (let x = 0; x < w; x++) {
        const xm = x > 0 ? x - 1 : 0, xp = x < w - 1 ? x + 1 : x;
        const P = src[y * w + x], A = src[ym * w + x], B = src[y * w + xp], C = src[y * w + xm], D = src[yp * w + x];
        let e0 = P, e1 = P, e2 = P, e3 = P;
        if (A !== D && C !== B) {
          if (C === A) e0 = A;
          if (A === B) e1 = B;
          if (D === C) e2 = C;
          if (B === D) e3 = D;
        }
        const o = y * 2 * W2 + x * 2; out[o] = e0; out[o + 1] = e1; out[o + W2] = e2; out[o + W2 + 1] = e3;
      }
    }
    return out;
  }
  const ON = new WeakMap();
  function buyut(img, f, guclu) {
    const w = img.width, h = img.height; if (!w || !h) return null;
    const v = img._v || 0; let K = ON.get(img); if (!K) { K = { v, w, h, d: 0, t: 0 }; ON.set(img, K); }
    if (K.v !== v || K.w !== w || K.h !== h) { // içerik değişti: sık değişen (canlı) tuvaller büyütülmez
      const now = performance.now(); K.d = now - K.t < 2000 ? K.d + 1 : 0; K.t = now; K.v = v; K.w = w; K.h = h; for (const kk of ['2', '4', '4s', '2s']) K[kk] = null;
      if (K.d > 3) { img._hdYok = true; return null; }
    }
    const ka = f + (guclu ? 's' : ''); if (K[ka]) return K[ka];
    let g0; try { g0 = img.getContext('2d', { willReadFrequently: true }); } catch (e) { return null; }
    if (!g0) return null;
    let d = new Uint32Array(g0.getImageData(0, 0, w, h).data.buffer), ww = w, hh = h;
    for (let s = 1; s < f; s *= 2) { d = olcek2(d, ww, hh); ww *= 2; hh *= 2; }
    let c = document.createElement('canvas'); c.width = ww; c.height = hh; c._hdKopya = true;
    const g = c.getContext('2d'); const im = g.createImageData(ww, hh); new Uint32Array(im.data.buffer).set(d); g.putImageData(im, 0, 0);
    if ('filter' in g) { // kalan basamakları hafifçe eritir
      const c2 = document.createElement('canvas'); c2.width = ww; c2.height = hh; c2._hdKopya = true;
      const g2 = c2.getContext('2d'); g2.filter = `blur(${(f * (guclu ? .55 : .3)).toFixed(2)}px)`; g2.drawImage(c, 0, 0); if (guclu) g2.drawImage(c, 0, 0); g2.filter = "none";
      g2.globalAlpha = guclu ? .22 : .45; g2.drawImage(c, 0, 0); g2.globalAlpha = 1; c = c2;
    }
    c._v = 0; K[ka] = c; HD.n++;
    return c;
  }
  HD.buyut = buyut;
  // ---------------- çizim kancası: küçük piksel tuvalleri büyütülerek çizilirse yumuşat ----------------
  const odI = CP.drawImage, HB = new Set();
  function olcekBul(ctx, sw, dw) {
    const m = ctx.getTransform(); return Math.abs(dw / sw) * Math.hypot(m.a, m.b);
  }
  CP.drawImage = function (img, a1, a2, a3, a4, a5, a6, a7, a8) {
    const n = arguments.length;
    if (HD.acik && img && (img._hd || img.tagName === 'IMG') && HB.has(this)) this.imageSmoothingEnabled = true;
    else if (HD.acik && img && img.tagName === 'CANVAS' && !img._hd && !img._hdKopya && !img._hdYok && img !== this.canvas) {
      const w = img.width, h = img.height, hb = HB.has(this);
      if (hb) this.imageSmoothingEnabled = w * h <= 400 * 400 || img === HD.bufA || img === HD.bufB;
      if (w > 0 && h > 0 && w * h <= 1200 * 1000) {
        const sw = n === 9 ? a3 : w, dw = n === 3 ? w : n === 5 ? a3 : a7, e = olcekBul(this, sw, dw);
        if (e >= 1.4 && w * h <= 400 * 400) {
          const f = e >= 1.8 && w * h <= 128 * 128 ? 4 : 2, u = buyut(img, f, e >= 5 && w * h <= 64 * 64);
          if (u) {
            this.imageSmoothingEnabled = true;
            if (n === 3) return odI.call(this, u, a1, a2, w, h);
            if (n === 5) return odI.call(this, u, a1, a2, a3, a4);
            if (n === 9) return odI.call(this, u, a1 * f, a2 * f, a3 * f, a4 * f, a5, a6, a7, a8);
          }
        }
      }
    }
    return odI.apply(this, arguments);
  };
  function kanca(ctx) { if (ctx) HB.add(ctx); }
  HD.kanca = kanca;
  // ---------------- dünya da 4× tamponda ----------------
  if (typeof tamponSec === 'function' && window.B4) {
    kanca(window.B4);
    const t0 = tamponSec;
    const t1 = function () { t0(); if (HD.acik && !(HD.yavas && durum === 'dunya')) { buf = window.BUF4; b = window.B4; } };
    try { tamponSec = t1; } catch (e) { } window.tamponSec = t1;
  }
  if (typeof g !== 'undefined' && g && g.drawImage) { HD.g = g; kanca(g); }
  if (typeof b2 !== 'undefined') { kanca(b2); kanca(b1); HD.bufA = buf1; HD.bufB = buf2; }
  // ---------------- yavaş cihaz koruması: dünya karesi uzun süre ağırsa eski 2× tampona dön ----------------
  { let son = 0, top = 0, n = 0;
    const olc = t => { requestAnimationFrame(olc); if (typeof durum === 'undefined' || durum !== 'dunya' || document.hidden) { son = 0; return; }
      if (son) { const dt = t - son; if (dt < 200) { top += dt; n++; } }
      son = t; if (n >= 180) { if (top / n > 40 && !HD.zorla) HD.yavas = true; top = 0; n = 0; } };
    requestAnimationFrame(olc); }
  // ---------------- zemin: 2× büyütülmüş karolar + 4× tarama ----------------
  if (typeof zeminTuvali === 'function' && typeof ZT !== 'undefined') {
    const ZF = 2; ZT.c._hdYok = true;
    const zt1 = function (h, kare) {
      const Ztop = Math.min(ZMAX, P25.K / (Math.max(4, -OY - P25.hY))), Zb = P25.K / (192 + (LH - 192 - OY) - P25.hY), sTop = P25.Z0 / Ztop;
      const wyTop = P25.Fy + P25.Z0 - Ztop, wyBot = P25.Fy + P25.Z0 - Zb, yar = (96 + OX) / sTop + 16;
      const tx0 = Math.floor((P25.Fx - yar) / 16), tx1 = Math.ceil((P25.Fx + yar) / 16), ty0 = Math.floor(wyTop / 16) - 1, ty1 = Math.ceil(wyBot / 16) + 1;
      const key = O.harita + '|' + tx0 + ',' + ty0 + ',' + tx1 + ',' + ty1 + '|' + kare + '|hd';
      if (key !== ZT.key) {
        ZT.key = key; const T = 16 * ZF;
        const W = (tx1 - tx0 + 1) * T, H = (ty1 - ty0 + 1) * T;
        if (ZT.c.width !== W || ZT.c.height !== H) { ZT.c.width = W; ZT.c.height = H; }
        const g = ZT.c.getContext('2d'); g.imageSmoothingEnabled = false;
        for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) {
          const ch = karoAl(h, x, y) || h.kenar, t = !h.ic && DIK.has(ch) ? zeminKaro(h, x, y) : karoGetir(h, x, y, kare);
          const u = buyut(t, ZF) || t; g.drawImage(u, (x - tx0) * T, (y - ty0) * T, T, T);
        }
        ZT.ox = tx0 * 16; ZT.oy = ty0 * 16;
      }
      return { tx0, tx1, ty0, ty1 };
    };
    const zc1 = function (x) {
      const c = ZT.c, R = HD.tarama || 2; x.imageSmoothingEnabled = true;
      const i0 = Math.max(-R * OY, Math.ceil(R * ufukY())), i1 = R * (LH - OY), gw = 192 + 2 * OX;
      for (let i = i0; i < i1; i++) {
        const sy = (i + .5) / R, Z = P25.K / (sy - P25.hY), s = P25.Z0 / Z;
        const wy = P25.Fy + P25.Z0 - Z, srcY = Math.floor((wy - ZT.oy) * ZF);
        if (srcY < 0 || srcY >= c.height) continue;
        x.drawImage(c, (P25.Fx - (96 + OX) / s - ZT.ox) * ZF, srcY, gw / s * ZF, 1, -OX, i / R, gw, 1 / R + .02);
      }
    };
    try { zeminTuvali = zt1; zeminCiz25 = zc1; } catch (e) { }
    window.zeminTuvali = zt1; window.zeminCiz25 = zc1;
  }
  // ---------------- boşta önceden çizim: takımdaki ottomonların HD resimleri hazır beklesin ----------------
  { const bos = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 8 }), 200));
    const sira = [];
    const isle = d => { try {
        if (!sira.length && typeof O !== 'undefined' && O && O.takim) for (const m of O.takim) { if (m && m.tur) { sira.push([m.tur, false], [m.tur, true]); } }
        while (sira.length && d.timeRemaining() > 4) { const [t, a] = sira.shift(); if (typeof yaratikResmi === 'function') yaratikResmi(t, a); }
      } catch (e) { }
      setTimeout(() => bos(isle), sira.length ? 50 : 4000); };
    setTimeout(() => bos(isle), 3000); }
})();
