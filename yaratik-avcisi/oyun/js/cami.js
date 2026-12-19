"use strict";
// =====================================================================
//  v10 — Camiler ve mescitler: dış görünüş (kubbe, minare, şerefe, alem,
//  son cemaat yeri revakı, taç kapı) ve iç mekân (mihrap, minber, kürsü,
//  hat levhaları, saf saf halı, rahle, abdest muslukları, avize)
// =====================================================================
// --------------------- bina ayrıntıları (2× çizimde yarım piksel) ---------------------
// Bütün binalar 2× tuvale çizildiği için ortak parçalara ince ayrıntı eklenir.
const _pencere0 = pencere;
pencere = function (g, x, y, w, h, kafes = true, kemer = false) {
  _pencere0(g, x, y, w, h, kafes, kemer);
  R(g, x - 1, y - 1, w + 2, .5, '#ffffff');                     // pervaz ışığı
  R(g, x + w + .5, y - .5, .5, h + 1.5, '#c8b898');              // pervaz gölgesi
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(x + .5, y + h * .55); g.lineTo(x + w * .45, y + .5); g.lineTo(x + w * .45 + 1, y + .5); g.lineTo(x + .5, y + h * .55 + 1.2); g.fill(); // camda yansıma
  R(g, x - 1.5, y + h + 1.5, w + 3, .5, 'rgba(0,0,0,.35)');      // denizlik gölgesi
  if (!kemer && w >= 6) { R(g, x + 1, y + h - .5, w - 2, .5, '#1e3448'); }
};
const _kemerKapi0 = kemerKapi;
kemerKapi = function (g, x, y, w, h, renk = AHSAP, ablak = false) {
  _kemerKapi0(g, x, y, w, h, renk, ablak);
  const r = Math.floor(w / 2);
  for (let xx = x + 1.5; xx < x + w - 1; xx += 2) R(g, xx, y + r + 1, .5, h - r - 2, renk[1]);   // tahta aralıkları
  R(g, x + 1, y + r + 1, .5, h - r - 2, renk[3]);
  elips(g, x + r - 2.2, y + h * .62, .9, .9, ALTIN[1]); elips(g, x + r + 2.2, y + h * .62, .9, .9, ALTIN[1]); // tokmaklar
  R(g, x + r - 2.6, y + h * .62 - .4, .6, .4, ALTIN[3]); R(g, x + r + 1.8, y + h * .62 - .4, .6, .4, ALTIN[3]);
  R(g, x, y + h - .5, w, .5, 'rgba(0,0,0,.4)');
};
const _kiremit0 = kiremitCati;
kiremitCati = function (g, x0, x1, yUst, yAlt, iceri = 9) {
  _kiremit0(g, x0, x1, yUst, yAlt, iceri);
  const H = yAlt - yUst;
  for (let y = yUst + 1; y < yAlt; y += 3) {          // her kiremit sırasında yarım piksellik oluk ışığı ve gölgesi
    const t = (y - yUst) / H, ic = Math.round(iceri * (1 - t)), a = x0 + ic, b2 = x1 - ic, sira = Math.floor((y - yUst) / 3);
    for (let x = a + ((sira % 2) ? 2 : 0) + .5; x < b2 - 1; x += 4) { R(g, x, y - .5, 1.5, .5, KIREMIT[4]); R(g, x + 2.5, y + .5, .5, 1.5, KIREMIT[0]); }
  }
  R(g, x0 + iceri, yUst - .5, x1 - x0 - iceri * 2, .5, '#ffd0b0');
};
const _taslar0 = taslar;
taslar = function (g, x, y, w, h, P, tugla) {
  _taslar0(g, x, y, w, h, P, tugla);
  const r = tohum(Math.round(x * 7 + y * 13 + w));
  for (let i = 0; i < w * h / 40; i++) { const px = x + Math.floor(r() * w * 2) / 2, py = y + Math.floor(r() * h * 2) / 2; R(g, px, py, .5, .5, r() < .5 ? P[3] : P[1]); }
  for (let yy = y + 3, s = 0; yy < y + h; yy += 4, s++) R(g, x, yy + .5, w, .5, 'rgba(0,0,0,.12)');
};
const _kubbe0 = kubbe;
kubbe = function (g, cx, taban, rx, ry, renk = KURSUN, alem = true) {
  _kubbe0(g, cx, taban, rx, ry, renk, alem);
  if (rx < 4) return;
  g.save(); g.beginPath(); g.ellipse(cx, taban, rx, ry, 0, Math.PI, 0); g.closePath(); g.clip();
  g.strokeStyle = renk[4]; g.globalAlpha = .55; g.lineWidth = .5;
  for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(cx + i * rx * .38 - .5, taban); g.quadraticCurveTo(cx + i * rx * .3 - .5, taban - ry * .7, cx - .5, taban - ry); g.stroke(); }
  g.globalAlpha = .35; g.strokeStyle = renk[0]; g.beginPath(); g.ellipse(cx, taban, rx - .5, ry - .5, 0, Math.PI * 1.02, Math.PI * 1.98); g.stroke();
  g.restore();
  R(g, cx - rx, taban + .5, rx * 2, .5, 'rgba(0,0,0,.3)');
};
// ev ve konaklara: saksılı çiçekler, cumba altı süslemesi, kapı önü taşı
function binaIncele(g, b, ox, oy, W) {
  const r = tohum(b.x * 31 + b.y * 7 + b.w);
  if (b.tip === 'ev' || b.tip === 'yuva' || b.tip === 'konak') {
    // ahşap kaplamada ince damarlar
    for (let xx = ox + 1; xx < ox + W; xx += 2) if (r() < .5) R(g, xx + .5, oy + 18 + Math.floor(r() * 8), .5, 3, 'rgba(60,30,10,.18)');
    // kapı önü basamak taşı
    b.kapilar.forEach((d, i) => { const px = 4 + d * 16; R(g, px + 1, oy + 47, 14, 1, TAS[1]); R(g, px + 1, oy + 47, 14, .5, TAS[4]); });
    // pencere altı saksılar
    if (b.tip !== 'yuva') for (let i = 0; i < b.w; i++) {
      if (b.kapilar.includes(i) || r() < .45) continue;
      const px = ox + i * 16 + 4;
      R(g, px - .5, oy + 44, 9, 2.5, '#a8502e'); R(g, px - .5, oy + 44, 9, .5, '#d07a50');
      for (let k = 0; k < 4; k++) { const fx = px + .5 + k * 2.2; R(g, fx + .5, oy + 42.5, .5, 1.5, '#3a8a3a'); elips(g, fx + .7, oy + 42.2, .9, .9, ['#e8443a', '#f0c040', '#e86ab0', '#ffffff'][(k + i) % 4]); }
    }
  }
  if (b.tip === 'sifahane' || b.tip === 'carsi') {
    // saçak altı kirpi saçak (dişli korniş)
    for (let xx = ox; xx < ox + W; xx += 2) R(g, xx, oy + (b.tip === 'carsi' ? 17 : 15), 1, .8, TAS[1]);
  }
}

function camiResmi(b) {
  const buyuk = b.tip === 'cami', W = b.w * 16, ust = buyuk ? 78 : 58;
  const c = tuval((W + 8) * 2, (48 + ust) * 2), g = c.getContext('2d'), ox = 4, oy = ust, alt = oy + 48;
  g.scale(2, 2); c.ust = ust;
  const cx = ox + W / 2;
  const TASK = ['#7a6c58', '#b4a486', '#ddd0b2', '#f0e6cc', '#fffaea'];
  const minare = (mx, tepe, serefe) => { // mx: gövde sol kenarı (6 piksel genişlik)
    // kaide
    taslar(g, mx - 1, alt - 18, 8, 18, TASK); R(g, mx - 1, alt - 18, 8, 1, TASK[4]); R(g, mx + 6, alt - 18, 1, 18, TASK[1]);
    // gövde: on iki köşeli, ince yivli
    R(g, mx, tepe + 14, 6, alt - 18 - tepe - 14, TASK[3]); R(g, mx + 4, tepe + 14, 2, alt - 18 - tepe - 14, TASK[1]); R(g, mx, tepe + 14, 1, alt - 18 - tepe - 14, TASK[4]);
    for (let y = tepe + 18; y < alt - 18; y += 6) R(g, mx, y, 6, .5, TASK[1]);
    R(g, mx + 2, tepe + 14, .5, alt - 32 - tepe, TASK[2]);
    // şerefeler: mukarnaslı çıkma ve korkuluk
    for (const sy of serefe) {
      cokgen(g, [mx - 2, sy, mx + 8, sy, mx + 6, sy + 4, mx, sy + 4], TASK[2]);
      for (let k = 0; k < 5; k++) R(g, mx - 1 + k * 2, sy + 1, 1, 2.5, TASK[1]);
      R(g, mx - 3, sy - 3, 12, 3, TASK[3]); R(g, mx - 3, sy - 3, 12, .6, TASK[4]); R(g, mx - 3, sy - .6, 12, .6, TASK[1]);
      for (let k = 0; k < 6; k++) R(g, mx - 2 + k * 2, sy - 2.4, .8, 1.8, TASK[1]);
    }
    // petek ve külah
    R(g, mx + .5, tepe + 8, 5, 6, TASK[3]); R(g, mx + 4, tepe + 8, 1.5, 6, TASK[1]); R(g, mx + 1.5, tepe + 10, 1, 2, '#3a4a5a'); R(g, mx + 3.5, tepe + 10, 1, 2, '#3a4a5a');
    cokgen(g, [mx - .5, tepe + 8.5, mx + 6.5, tepe + 8.5, mx + 3, tepe - 6], KURSUN[2]);
    cokgen(g, [mx + 3, tepe + 8.5, mx + 6.5, tepe + 8.5, mx + 3, tepe - 6], KURSUN[1]);
    R(g, mx + 1.5, tepe, .7, 6, KURSUN[3]); R(g, mx - .5, tepe + 8, 7, .8, KURSUN[0]);
    // alem: hilal
    R(g, mx + 2.6, tepe - 11, .8, 5, ALTIN[1]); elips(g, mx + 3, tepe - 7.5, 1.1, 1.1, ALTIN[2]);
    g.fillStyle = ALTIN[2]; g.beginPath(); g.arc(mx + 3, tepe - 12.5, 2.3, 0, Math.PI * 2); g.fill();
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(mx + 3.9, tepe - 13.1, 1.9, 0, Math.PI * 2); g.fill(); g.globalCompositeOperation = 'source-over';
  };
  if (buyuk) {
    const rx = Math.min(30, W * .27), dTaban = oy + 6;
    // ana gövde (harim) duvarı
    taslar(g, ox + 8, oy + 10, W - 16, 38, TASK); R(g, ox + 8, oy + 10, W - 16, 1, TASK[4]);
    // yarım kubbeler ve köşe ağırlık kuleleri
    for (const sx of [cx - rx - 4, cx + rx + 4]) { R(g, sx - 11, oy + 8, 22, 4, TASK[3]); kubbe(g, sx, oy + 9, 11, 9, KURSUN, false); }
    for (const sx of [ox + 13, ox + W - 13]) { R(g, sx - 3, oy - 2, 6, 10, TASK[3]); R(g, sx + 1, oy - 2, 2, 10, TASK[1]); kubbe(g, sx, oy - 2, 3.4, 4, KURSUN, true); }
    // kasnak (pencereli kubbe kaidesi)
    R(g, cx - rx + 1, dTaban - 1, rx * 2 - 2, 8, TASK[3]); R(g, cx - rx + 1, dTaban - 1, rx * 2 - 2, .7, TASK[4]); R(g, cx + rx - 6, dTaban - 1, 5, 8, TASK[1]);
    for (let k = -4; k <= 4; k++) { const wx = cx + k * rx * .2; R(g, wx - .8, dTaban + 1, 1.6, 4, '#2e4a66'); elips(g, wx, dTaban + 1, .8, .8, '#2e4a66'); R(g, wx - 1.4, dTaban + 5, 2.8, .6, TASK[1]); }
    // ana kubbe
    kubbe(g, cx, dTaban - 1, rx, rx * .78, KURSUN, true);
    // üst sıra pencereler
    for (let i = 0; i < 6; i++) { const px = ox + 14 + i * (W - 28) / 5 - 2; if (Math.abs(px + 2 - cx) < 9) continue; pencere(g, px, oy + 15, 4, 6, false, true); }
    // son cemaat yeri: sütunlu revak ve küçük kubbeler
    const rY = oy + 27, n = Math.max(3, Math.round((W - 8) / 16));
    R(g, ox + 1, rY - 1, W - 2, 22, TASK[3]); R(g, ox + 1, rY - 1, W - 2, 1, TASK[4]);
    const bw = (W - 2) / n;
    for (let i = 0; i < n; i++) {
      const bx = ox + 1 + i * bw, kcx = bx + bw / 2;
      kubbe(g, kcx, rY - 1, bw / 2 - 1, 5, KURSUN, false);
      if (Math.abs(kcx - cx) < bw / 2) continue;
      // sivri kemerli açıklık: içi gölgeli, sütun başlıklı
      g.fillStyle = '#5a4a3e'; g.beginPath(); g.moveTo(bx + 2.5, alt - 1); g.lineTo(bx + 2.5, rY + 9); g.quadraticCurveTo(bx + 2.5, rY + 3, kcx, rY + 2); g.quadraticCurveTo(bx + bw - 2.5, rY + 3, bx + bw - 2.5, rY + 9); g.lineTo(bx + bw - 2.5, alt - 1); g.fill();
      g.fillStyle = '#7a6a5a'; g.fillRect(bx + 3.5, rY + 9, bw - 7, alt - rY - 10);
      for (let k = 0; k < 3; k++) pencere(g, bx + 4 + k * (bw - 8) / 3 + .5, rY + 11, Math.max(2, (bw - 8) / 3 - 1.5), 5, false, false);
      R(g, bx + 1.5, rY + 2, 1.4, alt - rY - 2, TASK[4]); R(g, bx + bw - 2.9, rY + 2, 1.4, alt - rY - 2, TASK[2]);
      R(g, bx + 1, rY + 2, 2.4, 1, TASK[1]); R(g, bx + bw - 3.4, rY + 2, 2.4, 1, TASK[1]);
      // kemer taşları: renkli (beyaz-kırmızı) almaşık
      for (let k = 0; k < 7; k++) { const a = Math.PI + k / 6 * Math.PI, ex = kcx + Math.cos(a) * (bw / 2 - 2.2), ey = rY + 8 + Math.sin(a) * 6; elips(g, ex, ey, .9, .9, k % 2 ? '#b8503a' : TASK[4]); }
    }
    // taç kapı: çini kuşaklı, mukarnaslı niş
    const kw = 22, kx = cx - kw / 2;
    R(g, kx - 1, rY - 8, kw + 2, alt - rY + 8, TASK[4]); R(g, kx - 1, rY - 8, kw + 2, 1, '#ffffff'); R(g, kx + kw, rY - 8, 1, alt - rY + 8, TASK[1]);
    R(g, kx + 1, rY - 6, kw - 2, 4, CINI.kob); for (let k = 0; k < 9; k++) R(g, kx + 2 + k * 2.2, rY - 5 + (k % 2), 1, 1.4, CINI.turA);
    // kitabe (yazı kuşağı): soyut altın hat
    g.strokeStyle = ALTIN[2]; g.lineWidth = .6; g.beginPath(); for (let k = 0; k < 8; k++) { const sx = kx + 3 + k * 2.1; g.moveTo(sx, rY - 3.6); g.quadraticCurveTo(sx + 1, rY - 5.6, sx + 1.6, rY - 3.4); } g.stroke();
    g.fillStyle = '#c8b898'; g.beginPath(); g.moveTo(kx + 3, alt); g.lineTo(kx + 3, rY + 6); g.quadraticCurveTo(kx + 3, rY, cx, rY - 1); g.quadraticCurveTo(kx + kw - 3, rY, kx + kw - 3, rY + 6); g.lineTo(kx + kw - 3, alt); g.fill();
    for (let r2 = 0; r2 < 3; r2++) for (let k = 0; k < 5 - r2; k++) { const mx = kx + 5 + r2 * 1.6 + k * 3, my = rY + 2 + r2 * 2.2; cokgen(g, [mx, my, mx + 3, my, mx + 1.5, my + 2], r2 % 2 ? TASK[3] : TASK[1]); }
    laleMadalyon(g, cx, rY + 10, 2.6);
    kemerKapi(g, cx - 5.5, rY + 16, 11, alt - rY - 16, AHSAP, false);
    R(g, cx - .3, rY + 18, .6, alt - rY - 19, ALTIN[1]);
    // basamak
    R(g, kx - 2, alt - 1.5, kw + 4, 1.5, TASK[1]); R(g, kx - 2, alt - 1.5, kw + 4, .5, TASK[4]);
    // minareler
    minare(ox - 2, 6, [oy - 26, oy - 8]);
    if (b.w >= 6) minare(ox + W - 4, 6, [oy - 26, oy - 8]);
  } else {
    // mescit: tek kubbeli, revaklı küçük yapı ve tek şerefeli minare
    const rx = Math.min(18, W * .3);
    taslar(g, ox + 4, oy + 12, W - 14, 36, TASK); R(g, ox + 4, oy + 12, W - 14, 1, TASK[4]);
    const kcx = ox + 4 + (W - 14) / 2;
    R(g, kcx - rx + 1, oy + 6, rx * 2 - 2, 7, TASK[3]); R(g, kcx - rx + 1, oy + 6, rx * 2 - 2, .7, TASK[4]);
    for (let k = -3; k <= 3; k++) { const wx = kcx + k * rx * .26; R(g, wx - .7, oy + 8, 1.4, 3, '#2e4a66'); }
    kubbe(g, kcx, oy + 6, rx, rx * .8, KURSUN, true);
    pencere(g, ox + 9, oy + 17, 5, 8, true, true); pencere(g, ox + W - 20, oy + 17, 5, 8, true, true);
    // revak: iki sivri kemer, ortada kapı
    const rY = oy + 29;
    R(g, ox + 2, rY, W - 10, 19, TASK[3]); R(g, ox + 2, rY, W - 10, 1, TASK[4]);
    cokgen(g, [ox + 1, rY, ox + W - 7, rY, ox + W - 9, rY - 4, ox + 3, rY - 4], KIREMIT[2]); R(g, ox + 3, rY - 4, W - 12, 1, KIREMIT[3]);
    for (const ax of [ox + 5, ox + W - 20]) {
      g.fillStyle = '#5a4a3e'; g.beginPath(); g.moveTo(ax, alt - 1); g.lineTo(ax, rY + 9); g.quadraticCurveTo(ax, rY + 3, ax + 5.5, rY + 2.5); g.quadraticCurveTo(ax + 11, rY + 3, ax + 11, rY + 9); g.lineTo(ax + 11, alt - 1); g.fill();
      pencere(g, ax + 2.5, rY + 10, 6, 6, true, false);
    }
    const kpx = kcx - 5;
    R(g, kpx - 2, rY - 2, 14, alt - rY + 2, TASK[4]); R(g, kpx - 1, rY - 1, 12, 2.5, CINI.tur); for (let k = 0; k < 5; k++) R(g, kpx + k * 2.3, rY - .3, 1, 1, CINI.bey);
    kemerKapi(g, kpx, rY + 4, 10, alt - rY - 4, AHSAP, true);
    minare(ox + W - 7, 10, [oy - 14]);
  }
  pikselle(c, KONTUR, 60);
  return c;
}

// --------------------------- iç mekân karoları ---------------------------
const _icDuvarCami = icDuvar;
icDuvar = function (g, ch, m, v, kare) {
  if (ch !== 'ç' && ch !== 'ü') return _icDuvarCami(g, ch, m, v, kare);
  _icDuvarCami(g, '#', m, v, kare);
  if (!(m & 4) || (m & 16)) return;
  if (ch === 'ç') { // mihrap: sivri kemerli, çini çerçeveli, mukarnaslı niş
    R(g, 1, 0, 14, 16, CINI.kob); R(g, 2, 0, 12, 16, CINI.tur);
    for (let y = 1; y < 15; y += 2) { R(g, 1, y, 1, 1, CINI.turA); R(g, 14, y, 1, 1, CINI.turA); }
    g.fillStyle = '#efe2c6'; g.beginPath(); g.moveTo(3.5, 16); g.lineTo(3.5, 7); g.quadraticCurveTo(3.5, 2.5, 8, 1); g.quadraticCurveTo(12.5, 2.5, 12.5, 7); g.lineTo(12.5, 16); g.fill();
    g.fillStyle = '#6a5642'; g.beginPath(); g.moveTo(5, 16); g.lineTo(5, 8); g.quadraticCurveTo(5, 4.2, 8, 3); g.quadraticCurveTo(11, 4.2, 11, 8); g.lineTo(11, 16); g.fill();
    for (let r = 0; r < 3; r++) for (let k = 0; k < 3 - r; k++) { const x = 5.6 + r * .9 + k * 1.9, y = 5 + r * 1.6; cokgen(g, [x, y, x + 1.8, y, x + .9, y + 1.3], r % 2 ? '#a89070' : '#8a7458'); }
    R(g, 7.5, 9, 1, 6, '#5a4634'); elips(g, 8, 12.5, 1.6, 1, ALTIN[1]); R(g, 7.6, 11 - (kare % 2) * .5, .8, 1.2, '#ffe070');
    R(g, 3, 15, 10, 1, TAS[1]);
  } else { // hat levhası: yeşil zeminli, altın çerçeveli yuvarlak pano (soyut hat)
    elips(g, 8, 6.5, 5.8, 5.8, ALTIN[1]); elips(g, 8, 6.5, 5, 5, '#1e5a3a'); elips(g, 8, 6.5, 4.2, 4.2, '#24704a');
    g.strokeStyle = ALTIN[2]; g.lineWidth = .7; g.beginPath();
    g.moveTo(5, 8); g.quadraticCurveTo(6.5, 3.5, 8, 7); g.quadraticCurveTo(9.5, 10, 11, 5); g.moveTo(6.5, 9.5); g.lineTo(10, 9.5); g.moveTo(8, 3.5); g.lineTo(8, 5.5);
    g.stroke(); R(g, 7.6, 2.6, .8, .8, ALTIN[3]);
  }
};
const _icZeminCami = icZemin;
icZemin = function (g, z, v, kare) {
  if (z !== 'ı') return _icZeminCami(g, z, v, kare);
  // saf saf seccade desenli cami halısı: her karoda kıbleye bakan bir mihrap kemeri
  R(g, 0, 0, 16, 16, '#8e2a2a'); R(g, 0, 0, 16, 1, '#6a1c1e'); R(g, 0, 15, 16, 1, '#b04238');
  R(g, 1, 2, 14, 13, '#a83430'); R(g, 1, 2, 14, .6, ALTIN[1]); R(g, 1, 14.4, 14, .6, ALTIN[1]);
  g.fillStyle = '#7a2224'; g.beginPath(); g.moveTo(3, 14); g.lineTo(3, 7); g.quadraticCurveTo(3, 3.5, 8, 3); g.quadraticCurveTo(13, 3.5, 13, 7); g.lineTo(13, 14); g.fill();
  g.strokeStyle = '#e0b050'; g.lineWidth = .5; g.beginPath(); g.moveTo(3.5, 14); g.lineTo(3.5, 7); g.quadraticCurveTo(3.5, 4, 8, 3.5); g.quadraticCurveTo(12.5, 4, 12.5, 7); g.lineTo(12.5, 14); g.stroke();
  cokgen(g, [8, 6, 9.5, 8, 8, 10, 6.5, 8], v % 2 ? '#2a4a7a' : '#2a6a5a'); R(g, 7.6, 7.6, .8, .8, '#e0b050');
  for (let x = 4.5; x < 12; x += 2) R(g, x, 12.4, 1, .6, '#c86a4a');
  R(g, 0, 0, .5, 16, '#6a1c1e');
};
const _icEsyaCami = icEsya;
icEsya = function (g, ch, m, v, kare, h) {
  switch (ch) {
    case 'ş': { // minber: mermer, korkuluklu merdiven ve külahlı köşk
      cokgen(g, [2, 15, 13, 15, 13, 4, 10, 4], '#e8e0d0'); cokgen(g, [2, 15, 5, 15, 13, 6.5, 13, 4, 10, 4], '#d4cab6');
      for (let k = 0; k < 5; k++) R(g, 3 + k * 2, 13 - k * 2, 2, .7, '#b8ac94');
      g.strokeStyle = '#a89878'; g.lineWidth = .6; g.beginPath(); g.moveTo(1.5, 11); g.lineTo(10, 1.5); g.stroke();
      for (let k = 0; k < 4; k++) R(g, 2.5 + k * 2.2, 10 - k * 2.4, .5, 3, '#a89878');
      R(g, 10, 1.5, 4, 3.5, '#f4eee2'); R(g, 13, 1.5, 1, 3.5, '#c8bca4');
      cokgen(g, [9.6, 1.6, 14.4, 1.6, 12, -2], '#5f6a82'); R(g, 11.8, -3, .5, 1.5, ALTIN[2]);
      R(g, 5, 15, 2, 1, '#8a7a5a'); R(g, 11, 6, 2, 9, '#d8cfbc'); R(g, 11.5, 8, 1, 1, ALTIN[2]);
      return;
    }
    case 'ğ': { // vaaz kürsüsü: oymalı ceviz
      elips(g, 8, 14.5, 6, 1.4, 'rgba(0,0,0,.25)');
      R(g, 3, 5, 10, 10, AHSAP[2]); R(g, 3, 5, 10, 1.4, AHSAP[4]); R(g, 11.5, 6, 1.5, 9, AHSAP[1]);
      for (let k = 0; k < 2; k++) { R(g, 4.5 + k * 3.5, 7.5, 2.6, 5.5, AHSAP[1]); R(g, 5 + k * 3.5, 8, 1.6, 4.5, AHSAP[3]); }
      cokgen(g, [2, 5, 14, 5, 12.5, 2.5, 3.5, 2.5], AHSAP[3]); R(g, 3.5, 2.5, 9, .6, AHSAP[4]);
      R(g, 7.4, 3.2, 1.2, 1.2, ALTIN[2]);
      return;
    }
    case 'â': { // rahle: üzerinde örtülü Mushaf
      elips(g, 8, 13.5, 5, 1.3, 'rgba(0,0,0,.25)');
      g.strokeStyle = AHSAP[2]; g.lineWidth = 1.2; g.beginPath(); g.moveTo(4, 13); g.lineTo(12, 6); g.moveTo(12, 13); g.lineTo(4, 6); g.stroke();
      cokgen(g, [3, 7, 13, 7, 12, 4, 4, 4], '#1e5a3a'); cokgen(g, [3, 7, 8, 7, 8, 4, 4, 4], '#24704a'); R(g, 7.6, 4, .8, 3, ALTIN[2]);
      R(g, 5, 5, 1.6, .5, ALTIN[1]); R(g, 9.6, 5, 1.6, .5, ALTIN[1]);
      return;
    }
    case 'ö': { // abdest musluğu: mermer tekne, pirinç musluk, damlayan su
      R(g, 1, 2, 14, 7, '#e6e0d4'); R(g, 1, 2, 14, 1, '#f6f2ea'); R(g, 13, 3, 2, 6, '#c8c0b0');
      R(g, 7, 4, 2, 2, ALTIN[1]); R(g, 7.5, 5.5, 1, 1.5, ALTIN[2]);
      cokgen(g, [1, 10, 15, 10, 14, 13, 2, 13], '#d6cfc0'); R(g, 2, 10, 12, 1.4, '#7cc0e0'); R(g, 3, 10.2, 4, .5, '#d8f0fc');
      const d = kare % 4; R(g, 7.7, 7 + d * .8, .6, .9, '#a8e0fc');
      R(g, 2, 13, 12, 2, '#b8b0a0'); for (let x = 3; x < 13; x += 3) R(g, x, 13.5, 1.6, 1, '#8a8274');
      return;
    }
  }
  return _icEsyaCami(g, ch, m, v, kare, h);
};
// avize: cami ortasında kandilli halka; ışık katmanına ışık kaynakları ekler
const _isikKaynaklariCami = isikKaynaklari;
isikKaynaklari = function (h, cx, cy, kare) {
  const l = _isikKaynaklariCami(h, cx, cy, kare);
  if (h.tip === 'cami' || h.tip === 'mescit') {
    const [ax, ay] = avizeMerkez(h);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; l.push([ax - cx + Math.cos(a) * 26, ay - cy + Math.sin(a) * 12, 16, 1]); }
    l.push([ax - cx, ay - cy, 48, 1]);
  }
  return l;
};
function avizeMerkez(h) { return [h.W * 8, (h.H * 16) * .5]; }
function avizeCiz(x, h, cx, cy, now) {
  const [ax, ay] = avizeMerkez(h), rx = h.tip === 'cami' ? 26 : 18, ry = rx * .46;
  x.save(); x.globalAlpha = .75;
  x.strokeStyle = 'rgba(60,40,20,.5)'; x.lineWidth = .4;
  for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .4; x.beginPath(); x.moveTo(ax - cx, ay - cy - 60); x.lineTo(ax - cx + Math.cos(a) * rx, ay - cy + Math.sin(a) * ry); x.stroke(); }
  x.strokeStyle = ALTIN[0]; x.lineWidth = .9; x.beginPath(); x.ellipse(ax - cx, ay - cy, rx, ry, 0, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = ALTIN[2]; x.lineWidth = .5; x.beginPath(); x.ellipse(ax - cx, ay - cy - .5, rx, ry, 0, 0, Math.PI * 2); x.stroke();
  const n = h.tip === 'cami' ? 12 : 8;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, lx = ax - cx + Math.cos(a) * rx, ly = ay - cy + Math.sin(a) * ry, t = Math.sin(now / 300 + i * 1.7) * .15;
    x.globalAlpha = .16 + t * .5; elips(x, lx, ly - 1, 2.4, 2.4, '#ffd870'); x.globalAlpha = .75;
    elips(x, lx, ly, 1.3, 1.1, '#e8f4ff'); R(x, lx - .3, ly - 1.6, .6, .8, '#fff4c0');
  }
  x.restore();
}
