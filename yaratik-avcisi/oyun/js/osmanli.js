"use strict";
// =====================================================================
//  Osmanlı ve Türk mitolojisi esintili grafikler:
//  binalar (konak, şifahane, bedesten, kale-arena), iç mekân karoları,
//  lale tarhları, servi ağaçları, kaldırım, çeşme, fener
// =====================================================================
const BOYA = { r: '#d48a6a', b: '#86aed2', l: '#bda8d2', h: '#e9c47e', a: '#d2cab8', y: '#e8d590', o: '#dca476' };
const KIREMIT = ['#5e2216', '#93392a', '#bb5236', '#dc7650', '#f0a07a'];
const KURSUN = ['#3e4558', '#5f6a82', '#8893ab', '#b5bfd2', '#dfe5ef'];
const TAS = ['#6e6250', '#a8987a', '#d6c8a8', '#efe4c8', '#fff8e6'];
const KALE = ['#4e4a48', '#79736c', '#a39c92', '#c9c2b6', '#e7e1d6'];
const AHSAP = ['#24160c', '#432a18', '#654024', '#8a5a34', '#b07c4c'];
const CINI = { tur: '#26a6b4', turA: '#7fd8e0', kob: '#2a46a0', kobK: '#1a2c6a', bey: '#f6f8ff', kir: '#d2402c', yes: '#3a9a5a' };
const ALTIN = ['#7a4a12', '#b8862a', '#e6b844', '#fff0a8'];
const KONTUR = [0x22, 0x16, 0x1a];

// ----------------------------- ortak parçalar -----------------------
function kiremitCati(g, x0, x1, yUst, yAlt, iceri = 9) {
  // kırma çatı: alt kenar geniş, üst kenar dar
  const H = yAlt - yUst;
  for (let y = yUst; y < yAlt; y++) {
    const t = (y - yUst) / H, ic = Math.round(iceri * (1 - t));
    const a = x0 + ic, b2 = x1 - ic, sira = Math.floor((y - yUst) / 3), sat = (y - yUst) % 3;
    R(g, a, y, b2 - a, 1, sat === 0 ? KIREMIT[3] : sat === 1 ? KIREMIT[2] : KIREMIT[1]);
    for (let x = a + ((sira % 2) ? 2 : 0); x < b2; x += 4) { if (sat === 2) R(g, x, y, 1, 1, KIREMIT[0]); if (sat === 0) R(g, x + 1, y, 2, 1, KIREMIT[4]); }
    R(g, a, y, 1, 1, KIREMIT[1]); R(g, b2 - 1, y, 1, 1, KIREMIT[0]);
  }
  R(g, x0 + iceri, yUst, x1 - x0 - iceri * 2, 1, KIREMIT[4]);           // mahya
  R(g, x0 - 1, yAlt, x1 - x0 + 2, 1, AHSAP[1]); R(g, x0, yAlt + 1, x1 - x0, 1, 'rgba(0,0,0,.35)'); // saçak
}
function kubbe(g, cx, taban, rx, ry, renk = KURSUN, alem = true) {
  g.save(); g.beginPath(); g.ellipse(cx, taban, rx, ry, 0, Math.PI, 0); g.closePath(); g.clip();
  R(g, cx - rx, taban - ry, rx * 2, ry, renk[2]);
  elips(g, cx + rx * .45, taban - ry * .2, rx * .75, ry * 1.05, renk[1]);
  elips(g, cx - rx * .35, taban - ry * .55, rx * .45, ry * .45, renk[3]);
  elips(g, cx - rx * .45, taban - ry * .65, rx * .16, ry * .2, renk[4]);
  for (let i = -2; i <= 2; i++) { g.strokeStyle = renk[1]; g.lineWidth = .7; g.beginPath(); g.moveTo(cx + i * rx * .38, taban); g.quadraticCurveTo(cx + i * rx * .3, taban - ry * .7, cx, taban - ry); g.stroke(); }
  g.restore();
  R(g, Math.round(cx - rx), taban, Math.round(rx * 2), 1, renk[0]);
  if (alem) { // altın alem (lale biçimli tepelik)
    R(g, Math.round(cx), taban - ry - 6, 1, 6, ALTIN[1]); elips(g, cx + .5, taban - ry - 3, 1.4, 1.4, ALTIN[2]);
    cokgen(g, [cx - 1.5, taban - ry - 6, cx + 2.5, taban - ry - 6, cx + .5, taban - ry - 10], ALTIN[2]); R(g, Math.round(cx), taban - ry - 9, 1, 2, ALTIN[3]);
  }
}
function pencere(g, x, y, w, h, kafes = true, kemer = false) {
  R(g, x - 1, y - 1, w + 2, h + 2, '#f6efe0');
  R(g, x, y, w, h, '#2e4a66'); R(g, x, y, w, 2, '#4e7aa0'); R(g, x + 1, y + 1, 1, Math.max(1, h - 4), '#8ab8dc');
  if (kemer) { R(g, x, y - 2, w, 2, '#f6efe0'); R(g, x + 1, y - 2, w - 2, 1, '#2e4a66'); R(g, x + 1, y - 3, w - 2, 1, '#f6efe0'); }
  if (kafes) for (let yy = y + Math.floor(h / 2); yy < y + h; yy += 2) for (let xx = x + ((yy - y) % 4 ? 1 : 0); xx < x + w; xx += 2) R(g, xx, yy, 1, 1, AHSAP[3]);
  R(g, x + Math.floor(w / 2), y, 1, h, '#f6efe0');
  R(g, x - 1, y + h + 1, w + 2, 1, AHSAP[2]);
}
function kemerKapi(g, x, y, w, h, renk = AHSAP, ablak = false) {
  const r = Math.floor(w / 2);
  if (ablak) for (let i = 0; i < 7; i++) { const a = Math.PI + i / 6 * Math.PI; elips(g, x + r + Math.cos(a) * (r + 1.5), y + r + Math.sin(a) * (r + 1.5), 1.6, 1.6, i % 2 ? CINI.kir : TAS[4]); }
  g.fillStyle = renk[1]; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + r); g.arc(x + r, y + r, r, Math.PI, 0); g.lineTo(x + w, y + h); g.fill();
  g.fillStyle = renk[2]; g.beginPath(); g.moveTo(x + 1, y + h); g.lineTo(x + 1, y + r); g.arc(x + r, y + r, r - 1, Math.PI, 0); g.lineTo(x + w - 1, y + h); g.fill();
  R(g, x + r, y + 1, 1, h - 1, renk[0]);
  for (let yy = y + r + 1; yy < y + h - 1; yy += 3) { R(g, x + 2, yy, 1, 1, ALTIN[2]); R(g, x + w - 3, yy, 1, 1, ALTIN[2]); }
  R(g, x + r - 2, y + Math.floor(h * .6), 1, 1, ALTIN[3]); R(g, x + r + 2, y + Math.floor(h * .6), 1, 1, ALTIN[3]);
  R(g, x - 1, y + h - 1, w + 2, 1, TAS[1]);
}
function laleMadalyon(g, cx, cy, r = 4) {
  elips(g, cx, cy, r + 1, r + 1, CINI.kob); elips(g, cx, cy, r, r, CINI.tur); elips(g, cx, cy, r - 1.2, r - 1.2, CINI.bey);
  R(g, Math.round(cx), Math.round(cy), 1, Math.round(r - 1), CINI.yes);
  cokgen(g, [cx - 1.8, cy - .5, cx + 2.8, cy - .5, cx + 2.2, cy - 3, cx + .5, cy - 1.5, cx - 1.2, cy - 3], CINI.kir);
}
function taslar(g, x, y, w, h, P, tugla) {
  R(g, x, y, w, h, P[2]);
  for (let yy = y + 3, s = 0; yy < y + h; yy += 4, s++) {
    R(g, x, yy, w, 1, tugla && s % 2 ? '#a05236' : P[1]);
    if (tugla && s % 2) R(g, x, yy - 1, w, 1, '#c06a48');
    for (let xx = x + (s % 2 ? 2 : 6); xx < x + w; xx += 8) R(g, xx, yy - 3, 1, 3, P[1]);
    R(g, x, yy - 3, w, 1, P[3]);
  }
}
function kapiX(b, i) { return 4 + b.kapilar[i] * 16; }

// ----------------------------- binalar ------------------------------
const BINA_ON = {};
function binaResmi(b) {
  const anahtar = b.tip + b.w + b.ch + b.kapilar.join() + (b.renk || '');
  if (BINA_ON[anahtar]) return BINA_ON[anahtar];
  if ((b.tip === 'cami' || b.tip === 'mescit') && typeof camiResmi === 'function') return BINA_ON[anahtar] = camiResmi(b);
  // v10: 2× çözünürlük (dünya 2× tamponda çizilir); koordinatlar mantıksal piksel
  const W = b.w * 16, c = tuval((W + 8) * 2, (48 + 26) * 2), g = c.getContext('2d'), ox = 4, oy = 26, alt = oy + 48;
  g.scale(2, 2); c.ust = 26;
  const bos = new Set(b.kapilar);
  if (b.tip === 'ev' || b.tip === 'konak' || b.tip === 'yuva') {
    const boya = b.tip === 'konak' ? BOYA.l : (BOYA[b.ch] || BOYA.h), bK = koyu(boya, .78), bA = acik(boya, .3);
    // taş zemin kat
    taslar(g, ox + 1, oy + 33, W - 2, 15, TAS);
    R(g, ox + 1, alt - 2, W - 2, 2, TAS[0]);
    // ahşap üst kat (cumbalı, taşkın)
    R(g, ox - 1, oy + 15, W + 2, 18, boya);
    for (let xx = ox + 2; xx < ox + W; xx += 4) R(g, xx, oy + 17, 1, 14, karisim(boya, bK, .45));
    R(g, ox - 1, oy + 15, W + 2, 2, AHSAP[2]); R(g, ox - 1, oy + 31, W + 2, 2, AHSAP[2]); R(g, ox - 1, oy + 31, W + 2, 1, AHSAP[3]);
    R(g, ox - 1, oy + 17, 2, 14, AHSAP[2]); R(g, ox + W - 1, oy + 17, 2, 14, AHSAP[2]);
    for (let i = 0; i <= b.w; i++) { const xx = ox + i * 16 - (i === b.w ? 2 : 0); cokgen(g, [xx, oy + 33, xx + 3, oy + 33, xx, oy + 37], AHSAP[1]); }
    // cumba
    const cumba = b.w >= 4, cx0 = ox + W / 2 - 13, cw = 26;
    for (let i = 0; i < b.w; i++) { const px = ox + i * 16 + 4; if (cumba && px + 8 > cx0 && px < cx0 + cw) continue; pencere(g, px, oy + 19, 8, 10); }
    if (cumba) {
      R(g, cx0 - 1, oy + 13, cw + 2, 22, bK); R(g, cx0, oy + 14, cw, 20, boya); R(g, cx0, oy + 14, cw, 1, bA);
      for (let i = 0; i < 3; i++) pencere(g, cx0 + 2 + i * 8, oy + 18, 6, 11, true, true);
      R(g, cx0 - 2, oy + 33, cw + 4, 2, AHSAP[2]);
      for (let i = 0; i < 4; i++) cokgen(g, [cx0 + i * 8.5, oy + 35, cx0 + i * 8.5 + 3, oy + 35, cx0 + i * 8.5 + 1, oy + 39], AHSAP[1]);
      R(g, cx0 - 2, oy + 12, cw + 4, 2, KIREMIT[2]); R(g, cx0 - 2, oy + 12, cw + 4, 1, KIREMIT[3]);
    }
    // zemin kat pencereleri ve kapılar
    for (let i = 0; i < b.w; i++) if (!bos.has(i)) { const px = ox + i * 16 + 5; R(g, px - 1, oy + 37, 8, 7, TAS[1]); R(g, px, oy + 38, 6, 5, '#2a3a4a'); for (let k = 1; k < 6; k += 2) R(g, px + k, oy + 38, 1, 5, '#1a1a1e'); R(g, px, oy + 38, 6, 1, '#5a7a9a'); }
    b.kapilar.forEach((d, i) => kemerKapi(g, kapiX(b, i) + 3, oy + 36, 10, 12, AHSAP));
    if (b.tip === 'yuva') for (let i = 0; i < b.w; i++) if (!bos.has(i)) { const px = ox + i * 16 + 3; R(g, px, oy + 30, 10, 2, AHSAP[2]); for (let k = 0; k < 3; k++) { R(g, px + 2 + k * 3, oy + 27, 1, 3, CINI.yes); R(g, px + 1 + k * 3, oy + 26, 3, 2, [CINI.kir, '#f0c040', '#c04aa0'][k]); } }
    // çatı
    kiremitCati(g, ox - 4, ox + W + 4, oy - 1, oy + 15, Math.min(14, W / 4));
    // baca
    R(g, ox + W - 13, oy - 4, 5, 9, TAS[2]); R(g, ox + W - 14, oy - 5, 7, 2, TAS[1]); R(g, ox + W - 13, oy - 4, 1, 9, TAS[3]);
    if (b.tip === 'konak') { // gözlem kubbesi (rasathane)
      const kx = ox + 14; R(g, kx - 7, oy - 2, 14, 5, TAS[2]); R(g, kx - 7, oy - 2, 14, 1, TAS[3]);
      kubbe(g, kx, oy - 2, 7, 7, KURSUN, false);
      g.strokeStyle = ALTIN[1]; g.lineWidth = 2; g.beginPath(); g.moveTo(kx + 2, oy - 6); g.lineTo(kx + 9, oy - 13); g.stroke(); R(g, kx + 8, oy - 15, 3, 3, ALTIN[2]);
    }
  } else if (b.tip === 'sifahane') {
    taslar(g, ox, oy + 14, W, 34, TAS, true);
    R(g, ox - 1, oy + 12, W + 2, 3, TAS[4]); for (let xx = ox; xx < ox + W; xx += 3) R(g, xx, oy + 14, 2, 1, TAS[1]);
    const cx = ox + W / 2;
    R(g, cx - 13, oy + 3, 26, 10, TAS[3]); R(g, cx - 13, oy + 3, 26, 1, TAS[4]);
    for (let i = -2; i <= 2; i++) { R(g, cx + i * 5 - 1, oy + 6, 2, 4, '#2e4a66'); R(g, cx + i * 5 - 1, oy + 5, 2, 1, TAS[1]); }
    kubbe(g, cx, oy + 3, 13, 12);
    for (const sx of [ox + 6, ox + W - 6]) { R(g, sx - 5, oy + 7, 10, 6, TAS[3]); kubbe(g, sx, oy + 7, 5, 5, KURSUN, false); }
    for (let i = 0; i < b.w; i++) if (!bos.has(i)) pencere(g, ox + i * 16 + 5, oy + 27, 6, 10, false, true);
    b.kapilar.forEach((d, i) => {
      const px = kapiX(b, i);
      R(g, px - 1, oy + 17, 18, 31, TAS[4]); R(g, px - 1, oy + 17, 18, 1, TAS[3]); R(g, px - 1, oy + 17, 1, 31, TAS[2]); R(g, px + 16, oy + 17, 1, 31, TAS[1]);
      R(g, px + 1, oy + 19, 14, 6, CINI.kob); for (let k = 0; k < 7; k++) R(g, px + 2 + k * 2, oy + 20 + (k % 2), 1, 1, CINI.turA);
      laleMadalyon(g, px + 8, oy + 22, 3.4);
      kemerKapi(g, px + 3, oy + 32, 10, 16, AHSAP, true);
    });
  } else if (b.tip === 'carsi') {
    taslar(g, ox, oy + 16, W, 32, TAS);
    R(g, ox - 1, oy + 14, W + 2, 3, TAS[4]);
    for (let i = 0; i < b.w; i++) { const kx = ox + i * 16 + 8; R(g, kx - 6, oy + 10, 12, 5, TAS[3]); kubbe(g, kx, oy + 10, 6.5, 7, KURSUN, i === Math.floor(b.w / 2)); }
    for (let i = 0; i < b.w; i++) if (!bos.has(i)) {
      const px = ox + i * 16 + 2;
      g.fillStyle = '#2a1e18'; g.beginPath(); g.moveTo(px, alt - 3); g.lineTo(px, oy + 27); g.arc(px + 6, oy + 27, 6, Math.PI, 0); g.lineTo(px + 12, alt - 3); g.fill();
      const r = tohum(i * 7 + b.w); for (let k = 0; k < 5; k++) { const kx = px + 1 + Math.floor(r() * 9), ky = alt - 6 - Math.floor(r() * 6); elips(g, kx + 1, ky, 1.8, 2.2, ['#c8602e', '#2a6ab0', '#e8b84a', '#8a3a8a', CINI.tur][k]); }
      R(g, px - 1, alt - 3, 14, 2, AHSAP[2]);
    }
    // çizgili tente
    for (let xx = ox - 2; xx < ox + W + 2; xx++) { const kirmizi = Math.floor((xx - ox + 20) / 3) % 2; R(g, xx, oy + 22, 1, 4, kirmizi ? '#c8382a' : '#f4ead2'); R(g, xx, oy + 26, 1, (xx % 3 === 0) ? 1 : 2, kirmizi ? '#a02a20' : '#d8cdb0'); }
    R(g, ox - 2, oy + 21, W + 4, 1, AHSAP[1]);
    b.kapilar.forEach((d, i) => kemerKapi(g, kapiX(b, i) + 3, oy + 31, 10, 17, AHSAP, true));
    // çuval ve küpler
    for (const [sx, renk] of [[ox + 1, '#c8a070'], [ox + W - 7, '#b85a30']]) { elips(g, sx + 3, alt - 3, 3, 3.4, renk); R(g, sx + 2, alt - 7, 2, 1, koyu(renk, .6)); }
  } else if (b.tip === 'arena') {
    const P = KALE, renk = b.renk || '#c8382a';
    taslar(g, ox + 8, oy + 8, W - 16, 40, P);
    for (let xx = ox + 8; xx < ox + W - 8; xx += 5) { R(g, xx, oy + 3, 3, 5, P[2]); R(g, xx, oy + 3, 3, 1, P[4]); }
    for (const tx of [ox - 2, ox + W - 14]) {
      taslar(g, tx, oy + 2, 16, 46, P); R(g, tx, oy + 2, 16, 1, P[4]); R(g, tx + 15, oy + 2, 1, 46, P[1]);
      cokgen(g, [tx - 1, oy + 2, tx + 17, oy + 2, tx + 8, oy - 16], KURSUN[2]); cokgen(g, [tx + 8, oy + 2, tx + 17, oy + 2, tx + 8, oy - 16], KURSUN[1]); R(g, tx - 1, oy + 2, 18, 1, KURSUN[0]);
      R(g, tx + 6, oy + 14, 3, 7, '#1e1a1a'); R(g, tx + 7, oy + 12, 1, 2, '#1e1a1a'); R(g, tx + 6, oy + 30, 3, 7, '#1e1a1a');
      // tuğ ve sancak
      R(g, tx + 8, oy - 25, 1, 10, AHSAP[3]); elips(g, tx + 8.5, oy - 25, 1.5, 1.5, ALTIN[2]);
      cokgen(g, [tx + 9, oy - 24, tx + 18, oy - 21, tx + 9, oy - 18], renk); R(g, tx + 9, oy - 24, 3, 1, acik(renk, .35));
      for (let k = 0; k < 3; k++) R(g, tx + 7 + k, oy - 21, 1, 4 + (k % 2), '#e8e0d0');
    }
    const d0 = b.kapilar[0], d1 = b.kapilar[b.kapilar.length - 1], gx = ox + d0 * 16 + 1, gw = (d1 - d0 + 1) * 16 - 2;
    R(g, gx - 3, oy + 12, gw + 6, 36, P[3]); R(g, gx - 3, oy + 12, gw + 6, 1, P[4]);
    elips(g, gx + gw / 2, oy + 17, 5.5, 5.5, ALTIN[1]); elips(g, gx + gw / 2, oy + 17, 4.5, 4.5, renk);
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; R(g, Math.round(gx + gw / 2 + Math.cos(a) * 3), Math.round(oy + 17 + Math.sin(a) * 3), 1, 1, ALTIN[3]); }
    kemerKapi(g, gx + 1, oy + 25, gw - 2, 23, AHSAP, true);
    for (let yy = oy + 36; yy < alt - 1; yy += 4) for (let xx = gx + 3; xx < gx + gw - 3; xx += 4) R(g, xx, yy, 1, 1, '#2a2a30');
  }
  if (typeof binaIncele === 'function') binaIncele(g, b, ox, oy, W);
  pikselle(c, KONTUR, 60);
  return BINA_ON[anahtar] = c;
}
function binaGolge(g, b, cx, cy) {
  g.fillStyle = 'rgba(20,14,40,.22)';
  g.fillRect(b.x * 16 - cx + 2, (b.y + 3) * 16 - cy, b.w * 16 + 2, 4);
  g.fillRect(b.x * 16 - cx + b.w * 16, b.y * 16 - cy + 6, 4, 46);
}

// ----------------------------- iç mekân karoları ------------------------
const IC_DUVAR = '#!^%&/$2çü';
const IC_YER = '_:~=@ı';
function icZemin(g, z, v, kare) {
  if (z === ':') { // mermer ve çini döşeme
    R(g, 0, 0, 16, 16, '#ddd5c4'); R(g, 0, 0, 16, 1, '#ece6d8'); R(g, 0, 15, 16, 1, '#bfb39e'); R(g, 15, 0, 1, 16, '#bfb39e'); R(g, 0, 0, 1, 16, '#ece6d8');
    if (v === 1) { R(g, 4, 6, 3, 1, '#cfc5b0'); R(g, 9, 11, 4, 1, '#cfc5b0'); }
    cokgen(g, [0, 0, 3, 0, 0, 3], '#4a8aa8'); cokgen(g, [16, 16, 13, 16, 16, 13], '#4a8aa8'); cokgen(g, [16, 0, 13, 0, 16, 3], '#2a4a8a'); cokgen(g, [0, 16, 3, 16, 0, 13], '#2a4a8a');
    return;
  }
  if (z === '@') { // altın işlemeli yıldız
    R(g, 0, 0, 16, 16, '#7a2a2a'); R(g, 0, 0, 16, 1, '#9a3a34'); R(g, 0, 15, 16, 1, '#5a1a1a');
    cokgen(g, [8, 1, 10, 6, 15, 8, 10, 10, 8, 15, 6, 10, 1, 8, 6, 6], ALTIN[1]); cokgen(g, [8, 3, 9.4, 6.6, 13, 8, 9.4, 9.4, 8, 13, 6.6, 9.4, 3, 8, 6.6, 6.6], ALTIN[2]);
    R(g, 7, 7, 2, 2, '#7a2a2a'); return;
  }
  // ahşap tahta döşeme
  R(g, 0, 0, 16, 16, '#9a6a42');
  for (let y = 0; y < 16; y += 4) { R(g, 0, y + 3, 16, 1, '#6e4628'); R(g, 0, y, 16, 1, '#b08058'); const k = (y / 4 + v) % 2 ? 5 : 11; R(g, k, y, 1, 3, '#6e4628'); }
  if (v === 2) { R(g, 3, 5, 2, 1, '#7a5030'); R(g, 10, 13, 2, 1, '#7a5030'); }
}
function icDuvar(g, ch, m, v, kare) {
  const yuz = m & 4;
  if (m & 16) { // üst duvar: kalem işi sıva, korniş
    R(g, 0, 0, 16, 16, '#efe2c6'); R(g, 0, 0, 16, 3, AHSAP[1]); R(g, 0, 3, 16, 1, ALTIN[1]); for (let x = 1; x < 16; x += 3) R(g, x, 1, 1, 1, AHSAP[4]);
    R(g, 0, 4, 16, 1, '#d8c8a4'); R(g, 0, 15, 16, 1, '#e4d4b2');
    if (ch === '!') { // revzen: renkli camlı kemer
      R(g, 3, 5, 10, 11, '#f6efe0'); elips(g, 8, 8, 5, 4, '#f6efe0'); R(g, 4, 9, 8, 7, '#a8d8f0'); elips(g, 8, 9, 4, 3, '#a8d8f0');
      for (const [x, y, c] of [[6, 8, CINI.kir], [9, 8, '#f0c040'], [8, 10, CINI.tur], [5, 12, CINI.yes], [10, 12, CINI.kob], [7, 13, '#f0c040']]) R(g, x, y, 2, 2, c);
      R(g, 7, 8, 2, 8, '#f6efe0');
    } else if (ch === '2') { R(g, 1, 5, 14, 11, AHSAP[1]); R(g, 0, 4, 16, 2, AHSAP[3]); for (let i = 0; i < 6; i++) R(g, 2 + i * 2, 8 + (i % 3 === 0 ? 1 : 0), 2, 8 - (i % 3 === 0 ? 1 : 0), ['#a83a2a', '#2a5a9a', '#3a8a4a', '#c8902a', '#6a3a8a', '#e8d8b0'][(i + v) % 6]); R(g, 1, 7, 14, 1, AHSAP[0]); }
    else if (ch === '/') { cokgen(g, [5, 16, 11, 16, 9.5, 4, 6.5, 4], '#e6dcc6'); R(g, 6, 4, 1, 12, '#f6eee0'); R(g, 10, 4, 1, 12, '#c8bca4'); }
    else if (ch === '^') { R(g, 1, 6, 14, 10, CINI.bey); R(g, 1, 6, 14, 1, CINI.kob); R(g, 1, 6, 1, 10, CINI.kob); R(g, 14, 6, 1, 10, CINI.kob); for (let i = 0; i < 3; i++) { elips(g, 4 + i * 4, 11, 1.4, 1.4, [CINI.kir, CINI.tur, CINI.kob][i]); } R(g, 3, 14, 10, 1, CINI.tur); }
    else { // kalem işi rumi motif
      for (let x = (v % 2) * 8; x < 16; x += 16) { cokgen(g, [x + 4, 7, x + 7, 10, x + 4, 13, x + 1, 10], '#c8604a'); R(g, x + 3, 9, 3, 2, '#2a4a8a'); R(g, x + 12, 9, 1, 3, '#3a8a5a'); elips(g, x + 12.5, 8.4, 1.6, 1.2, '#c8604a'); }
    }
    return;
  }
  if (!yuz) { // tavan / üst duvar: koyu ahşap kirişler ve geçme desen
    R(g, 0, 0, 16, 16, '#3a2416'); for (let y = 1; y < 16; y += 5) R(g, 0, y, 16, 1, '#4e3220');
    for (let x = (v % 2) * 4; x < 16; x += 8) { R(g, x, 3, 2, 2, '#5e3e26'); R(g, x + 4, 8, 2, 2, '#5e3e26'); }
    if (m & 2) R(g, 15, 0, 1, 16, '#24160c'); if (m & 8) R(g, 0, 0, 1, 16, '#24160c');
    return;
  }
  // duvar yüzü: üstte oyma korniş, ortada sıva ve çini kuşak, altta ahşap lambri
  R(g, 0, 0, 16, 12, '#efe2c6');
  R(g, 0, 7, 16, 2, CINI.kob); for (let x = (v % 2); x < 16; x += 3) R(g, x, 7 + (x % 2), 1, 1, CINI.turA);
  R(g, 0, 12, 16, 4, AHSAP[2]); R(g, 0, 12, 16, 1, AHSAP[4]); R(g, 0, 15, 16, 1, AHSAP[1]); for (let x = 3; x < 16; x += 8) R(g, x, 13, 1, 2, AHSAP[1]);
  switch (ch) {
    case '!': // kafesli pencere, renkli camlı revzen
      R(g, 3, 1, 10, 12, '#f6efe0'); R(g, 4, 2, 8, 10, '#a8d8f0'); R(g, 4, 2, 8, 2, '#e0f4ff');
      elips(g, 8, 3, 3, 2, '#f6efe0'); elips(g, 8, 3.4, 2, 1.2, (kare % 4 === 0) ? '#ffe090' : '#f0c040');
      for (let y = 7; y < 12; y += 2) for (let x = 4 + (y % 4 === 3 ? 1 : 0); x < 12; x += 2) R(g, x, y, 1, 1, AHSAP[2]);
      R(g, 7, 5, 2, 7, '#f6efe0'); R(g, 2, 13, 12, 1, AHSAP[3]); break;
    case '^': // İznik çini pano
      R(g, 1, 1, 14, 11, CINI.bey); R(g, 1, 1, 14, 1, CINI.kob); R(g, 1, 11, 14, 1, CINI.kob); R(g, 1, 1, 1, 11, CINI.kob); R(g, 14, 1, 1, 11, CINI.kob);
      R(g, 7.5, 5, 1, 5, CINI.yes); cokgen(g, [5, 4, 11, 4, 10, 1.5, 8, 3, 6, 1.5], CINI.kir); R(g, 5, 7, 2, 1, CINI.yes); R(g, 9, 6, 2, 1, CINI.yes);
      R(g, 3, 9, 2, 1, CINI.tur); R(g, 11, 9, 2, 1, CINI.tur); R(g, 2, 3, 1, 1, CINI.tur); R(g, 13, 3, 1, 1, CINI.tur); break;
    case '%': // duvar kilimi
      R(g, 2, 1, 12, 13, '#b8302a'); R(g, 3, 2, 10, 11, '#d8483a'); R(g, 2, 1, 12, 1, '#2a2a5a'); R(g, 2, 13, 12, 1, '#2a2a5a');
      cokgen(g, [8, 3, 12, 7.5, 8, 12, 4, 7.5], '#2a3a7a'); cokgen(g, [8, 5, 10, 7.5, 8, 10, 6, 7.5], '#f0c050'); R(g, 7, 7, 2, 1, '#b8302a');
      for (let x = 3; x < 13; x += 2) R(g, x, 14, 1, 2, '#e8d8b0'); break;
    case '&': // kandilli niş
      R(g, 4, 2, 8, 11, '#c8b898'); elips(g, 8, 3, 4, 2.6, '#c8b898'); R(g, 5, 3, 6, 10, '#5a4030'); elips(g, 8, 3.5, 3, 2, '#5a4030');
      R(g, 7, 3, 1, 4, '#8a7a5a'); elips(g, 7.5, 8, 2.4, 1.6, ALTIN[1]); R(g, 7, 6 - (kare % 2), 1, 2, '#ffe070'); R(g, 7, 5 - (kare % 2), 1, 1, '#fff8d0'); break;
    case '/': // ocak (Osmanlı şömine), külahlı
      cokgen(g, [3, 13, 13, 13, 11, 2, 5, 2], '#e6dcc6'); cokgen(g, [6, 2, 10, 2, 9, 0, 7, 0], '#d6ccb6');
      R(g, 4, 9, 8, 6, '#2a1a14'); elips(g, 8, 9, 4, 2.5, '#2a1a14');
      { const f = kare % 3; cokgen(g, [5, 15, 11, 15, 9 + f * .5, 10 - f, 8, 11, 7 - f * .5, 9 + f], '#f08a2a'); cokgen(g, [6.5, 15, 9.5, 15, 8, 11.5 + f * .3], '#ffe07a'); }
      R(g, 3, 14, 10, 2, TAS[1]); break;
    case '$': // raf ve mallar
      R(g, 1, 4, 14, 1, AHSAP[3]); R(g, 1, 9, 14, 1, AHSAP[3]);
      for (let i = 0; i < 4; i++) { elips(g, 3 + i * 3.4, 2.5, 1.4, 1.6, ['#c8602e', '#2a6ab0', '#e8b84a', '#3a9a5a'][(i + v) % 4]); R(g, 2 + i * 3.4, 6, 3, 3, ['#d8a040', '#8a3a8a', CINI.tur, '#c8382a'][(i + v) % 4]); }
      R(g, 2, 10, 12, 2, '#e8dcc0'); R(g, 2, 10, 12, 1, '#fff4dc'); break;
    case '2': // kitaplık
      R(g, 1, 0, 14, 15, AHSAP[1]);
      for (let s = 0; s < 3; s++) { R(g, 2, 1 + s * 5, 12, 4, AHSAP[0]); for (let i = 0; i < 6; i++) R(g, 2 + i * 2, 2 + s * 5 + ((i + s + v) % 3 === 0 ? 1 : 0), 2, 3 - ((i + s + v) % 3 === 0 ? 1 : 0), ['#a83a2a', '#2a5a9a', '#3a8a4a', '#c8902a', '#6a3a8a', '#e8d8b0'][(i * 2 + s + v) % 6]); R(g, 1, 5 + s * 5, 14, 1, AHSAP[3]); }
      break;
  }
}
// Kilim (zemin) — kenarlı, ortada motifli
function kilimCiz(g, m) {
  R(g, 0, 0, 16, 16, '#b02e28');
  if (m & 1) { R(g, 0, 0, 16, 3, '#2a2a5e'); for (let x = 0; x < 16; x += 4) R(g, x + 1, 1, 2, 1, '#f0c050'); }
  if (m & 4) { R(g, 0, 13, 16, 3, '#2a2a5e'); for (let x = 0; x < 16; x += 4) R(g, x + 1, 14, 2, 1, '#f0c050'); }
  if (m & 8) { R(g, 0, 0, 3, 16, '#2a2a5e'); for (let y = 0; y < 16; y += 4) R(g, 1, y + 1, 1, 2, '#f0c050'); }
  if (m & 2) { R(g, 13, 0, 3, 16, '#2a2a5e'); for (let y = 0; y < 16; y += 4) R(g, 14, y + 1, 1, 2, '#f0c050'); }
  cokgen(g, [8, 4, 12, 8, 8, 12, 4, 8], '#e8b040'); cokgen(g, [8, 6, 10, 8, 8, 10, 6, 8], '#2a3a7a'); R(g, 7, 7, 2, 2, '#f6efe0');
  for (const [x, y] of [[3, 3], [12, 3], [3, 12], [12, 12]]) if (!((x < 8 && m & 8) || (x > 8 && m & 2) || (y < 8 && m & 1) || (y > 8 && m & 4))) R(g, x, y, 1, 1, '#f6efe0');
}
function icEsya(g, ch, m, v, kare, h) {
  const golge = (x, y, rx, ry) => elips(g, x, y, rx, ry, 'rgba(30,16,10,.28)');
  switch (ch) {
    case '=': // eşik / çıkış
      R(g, 0, 0, 16, 16, '#2a1a12'); R(g, 1, 0, 14, 16, '#f4d890'); R(g, 1, 0, 14, 6, '#fff0b8');
      R(g, 2, 9, 12, 7, '#a8402e'); R(g, 3, 10, 10, 5, '#c85a3a'); R(g, 6, 12, 4, 1, '#f0c050'); return;
    case '1': { // tezgâh
      golge(8, 15, 8, 1.5);
      R(g, 0, 3, 16, 12, AHSAP[2]); R(g, 0, 3, 16, 3, AHSAP[4]); R(g, 0, 5, 16, 1, ALTIN[1]); R(g, 0, 14, 16, 1, AHSAP[0]);
      for (let x = 2; x < 16; x += 8) { R(g, x, 8, 4, 5, AHSAP[1]); R(g, x + 1, 9, 2, 3, AHSAP[3]); }
      if (m & 8) R(g, 0, 3, 1, 12, AHSAP[0]); if (m & 2) R(g, 15, 3, 1, 12, AHSAP[0]);
      if (v === 1) { elips(g, 5, 2.5, 2, 1.4, '#f6f8ff'); R(g, 4, 1, 2, 2, '#c8402e'); } // çay bardağı
      if (v === 3) { R(g, 10, 0, 4, 3, '#2a6ab0'); R(g, 10, 0, 4, 1, '#7aa8e0'); }
      return;
    }
    case '3': { // sedir (minderli divan)
      R(g, 0, 4, 16, 12, '#7a2a3a'); R(g, 0, 4, 16, 3, '#a83a4a'); R(g, 0, 10, 16, 1, '#5a1a2a');
      R(g, 0, 11, 16, 5, '#5a1a2a'); for (let x = 1; x < 16; x += 3) R(g, x, 13, 1, 2, '#e8b040');
      R(g, 2, 1, 6, 5, '#e8b040'); R(g, 3, 2, 4, 3, '#f8d878'); R(g, 4, 3, 2, 1, '#a83a4a');
      if (m & 8) R(g, 0, 4, 1, 12, '#3a0a14'); if (m & 2) R(g, 15, 4, 1, 12, '#3a0a14'); return;
    }
    case '4': // sini sehpa, çaydanlık ve ince belli bardaklar
      golge(8, 14, 7, 2); R(g, 7, 9, 2, 5, AHSAP[2]); elips(g, 8, 8, 7, 3, ALTIN[1]); elips(g, 8, 7.5, 6, 2.4, ALTIN[2]);
      R(g, 6, 2, 5, 5, '#c84030'); R(g, 7, 1, 3, 1, '#c84030'); R(g, 11, 3, 2, 1, '#c84030'); R(g, 6, 2, 1, 4, '#e86a50');
      for (const x of [2, 13]) { R(g, x, 5, 2, 3, '#f6f8ff'); R(g, x, 6, 2, 2, '#b84020'); } return;
    case '5': // lale saksısı
      golge(8, 15, 5, 1.4); R(g, 4, 10, 8, 5, CINI.bey); R(g, 5, 15, 6, 1, CINI.kob); R(g, 3, 9, 10, 2, CINI.kob); R(g, 5, 12, 6, 1, CINI.tur);
      for (let i = 0; i < 3; i++) { const x = 5 + i * 3, y = 2 + (i % 2) * 2; R(g, x, y + 3, 1, 9 - y - (i % 2), CINI.yes); cokgen(g, [x - 1.5, y + 3, x + 2.5, y + 3, x + 2, y, x + .5, y + 1.5, x - 1, y], [CINI.kir, '#f0c040', '#b04aa0'][(i + v) % 3]); }
      return;
    case '6': { // pirinç mangal
      golge(8, 15, 6, 1.6); R(g, 4, 12, 2, 4, ALTIN[1]); R(g, 10, 12, 2, 4, ALTIN[1]);
      elips(g, 8, 10, 6, 3, ALTIN[1]); elips(g, 8, 9, 5.5, 2.4, '#3a1a10'); const f = kare % 3;
      for (let i = 0; i < 4; i++) R(g, 4 + i * 2 + (f % 2), 8 + (i % 2), 2, 1, ['#ff8a2a', '#ffd04a', '#e8501a'][(i + f) % 3]);
      R(g, 7 + (f - 1), 6 - f, 1, 2, '#ffb04a'); R(g, 3, 9, 10, 1, ALTIN[2]); return;
    }
    case '7': // sedefli sandık
      golge(8, 15, 7, 1.6); R(g, 1, 6, 14, 9, AHSAP[2]); R(g, 1, 5, 14, 3, AHSAP[3]); R(g, 1, 5, 14, 1, AHSAP[4]);
      R(g, 1, 8, 14, 1, ALTIN[1]); R(g, 4, 6, 1, 9, ALTIN[1]); R(g, 11, 6, 1, 9, ALTIN[1]); R(g, 7, 9, 2, 3, ALTIN[2]); R(g, 7, 10, 2, 1, AHSAP[0]);
      for (const [x, y] of [[2, 10], [13, 10], [2, 13], [13, 13]]) R(g, x, y, 1, 1, '#f0f4ff'); return;
    case '8': // mermer sütun
      golge(8, 15, 5, 1.4); R(g, 5, 2, 6, 13, '#e8e2d8'); R(g, 5, 2, 2, 13, '#fffaf2'); R(g, 10, 2, 1, 13, '#c4bcae');
      R(g, 3, 0, 10, 3, '#d8d0c0'); R(g, 3, 0, 10, 1, '#fff8ee'); R(g, 3, 13, 10, 3, '#c8c0b0'); R(g, 4, 1, 8, 1, ALTIN[2]); return;
    case '9': { // şifa havuzu
      golge(8, 14, 8, 2); cokgen(g, [4, 3, 12, 3, 15, 6, 15, 12, 12, 15, 4, 15, 1, 12, 1, 6], '#d8d0c0');
      cokgen(g, [5, 5, 11, 5, 13, 7, 13, 11, 11, 13, 5, 13, 3, 11, 3, 7], '#3a9ad8');
      const p = kare % 4; R(g, 5 + p, 8, 3, 1, '#a8e4ff'); R(g, 10 - p, 11, 2, 1, '#a8e4ff');
      R(g, 7, 1, 2, 7, '#e8e2d8'); R(g, 7, 0, 2, 1, ALTIN[2]); R(g, 6 + (p % 2), 2, 1, 1, '#bfe8ff'); R(g, 9 - (p % 2), 3, 1, 1, '#bfe8ff'); return;
    }
    case '*': // çuval ve küp
      golge(8, 15, 7, 1.6); elips(g, 5, 10, 4, 5, '#c8a070'); elips(g, 4, 8, 2, 2, '#dcb888'); R(g, 4, 5, 3, 2, '#8a6a40');
      elips(g, 11.5, 10.5, 3.6, 4.6, '#b85a30'); R(g, 10, 5, 3, 2, '#8a3a20'); R(g, 9, 10, 5, 1, '#e8c070'); return;
    case '|': { // tuğ ve sancak
      const renk = h.renk || '#c8382a';
      golge(8, 15, 3, 1); R(g, 7, 2, 2, 13, AHSAP[3]); R(g, 7, 2, 1, 13, AHSAP[4]); R(g, 6, 14, 4, 2, ALTIN[1]);
      elips(g, 8, 1.5, 1.6, 1.6, ALTIN[2]); const s = kare % 2;
      cokgen(g, [9, 2, 15, 3 + s, 15, 8 + s, 9, 9], renk); R(g, 9, 2, 6, 1, acik(renk, .35)); R(g, 11, 5, 2, 2, ALTIN[2]);
      for (let k = 0; k < 3; k++) R(g, 5 + k, 3, 1, 5 + (k % 2), '#efe6d4'); return;
    }
    case 'i': // ayaklı kitaplık
      golge(8, 15, 8, 1.5); R(g, 0, 0, 16, 15, AHSAP[1]);
      for (let s = 0; s < 3; s++) { R(g, 1, 1 + s * 5, 14, 4, AHSAP[0]); for (let i = 0; i < 7; i++) R(g, 1 + i * 2, 2 + s * 5, 2, 3, ['#a83a2a', '#2a5a9a', '#3a8a4a', '#c8902a', '#6a3a8a', '#e8d8b0'][(i + s * 2 + v) % 6]); R(g, 0, 5 + s * 5, 16, 1, AHSAP[3]); }
      return;
    case '<': // yorganlı döşek
      golge(8, 15, 8, 1.5); R(g, 1, 1, 14, 14, AHSAP[2]); R(g, 2, 2, 12, 12, '#f4ecdc'); R(g, 3, 2, 10, 4, '#fff8ec');
      R(g, 2, 6, 12, 8, '#3a6ab0'); for (let y = 7; y < 14; y += 3) for (let x = 3 + (y % 2); x < 14; x += 3) R(g, x, y, 1, 1, '#f0c050'); R(g, 2, 6, 12, 1, '#5a8ad0'); return;
    case '>': // rahle ve açık kitap
      golge(8, 15, 7, 1.5); R(g, 2, 10, 2, 5, AHSAP[2]); R(g, 12, 10, 2, 5, AHSAP[2]); R(g, 1, 7, 14, 4, AHSAP[3]); R(g, 1, 7, 14, 1, AHSAP[4]);
      R(g, 3, 3, 5, 5, '#f6efe0'); R(g, 8, 3, 5, 5, '#ece2cc'); R(g, 7, 3, 2, 5, '#b8a888'); for (let y = 4; y < 7; y++) { R(g, 4, y, 3, 1, '#8a7a6a'); R(g, 9, y, 3, 1, '#8a7a6a'); } return;
    case '+': // usturlap
      golge(8, 15, 5, 1.4); R(g, 7, 9, 2, 6, AHSAP[2]); R(g, 5, 14, 6, 2, AHSAP[1]);
      elips(g, 8, 6, 5, 5, ALTIN[1]); elips(g, 8, 6, 4, 4, ALTIN[2]); elips(g, 8, 6, 2.6, 2.6, '#1a2a5a');
      R(g, 8, 2, 1, 8, ALTIN[0]); g.save(); g.translate(8, 6); g.rotate(kare * .3); R(g, -3, 0, 6, 1, ALTIN[3]); g.restore(); return;
  }
}
const IC_ESYA = '=13456789*|i<>+şğâö';

// ----------------------------- dış karo iyileştirmeleri ------------------
const _eskiKaroYap = karoYap;
function servi(g) {
  elips(g, 8, 15, 4, 1.3, 'rgba(0,0,0,.25)'); R(g, 7, 12, 2, 3, '#5a3a1e');
  cokgen(g, [8, -1, 12, 6, 12.5, 11, 10, 14, 6, 14, 3.5, 11, 4, 6], '#1e4a2e');
  cokgen(g, [8, 0, 10.5, 6, 11, 10, 8, 13, 5, 10, 5.5, 6], '#2c6a3e'); cokgen(g, [7.5, 1, 6, 6, 6, 10, 7.5, 12], '#3e844e');
  R(g, 6, 4, 1, 2, '#5aa468'); R(g, 6, 8, 1, 2, '#5aa468');
}
karoYap = function (ch, z, m, v, kare) {
  if (IC_DUVAR.includes(ch)) { const c = tuval(16, 16); icDuvar(c.getContext('2d'), ch, m, v, kare); return c; }
  if (ch === ',') { const c = tuval(16, 16); R(c.getContext('2d'), 0, 0, 16, 16, '#140c0a'); return c; }
  if (IC_YER.includes(ch) && ch !== '=' && ch !== '~') { const c = tuval(16, 16); icZemin(c.getContext('2d'), ch, v, kare); return c; }
  if (ch === '~') { const c = tuval(16, 16); kilimCiz(c.getContext('2d'), m); return c; }
  if (IC_ESYA.includes(ch)) {
    const c = tuval(16, 16), g = c.getContext('2d');
    if (ch !== '=') icZemin(g, z, v, kare);
    icEsya(g, ch, m, v, kare, KARO_BAGLAM);
    return c;
  }
  // binalar sprite olarak çiziliyor: altlarına yalnız zemin
  if (CATI[ch] || ch === 'w' || KAPI.includes(ch)) { const c = tuval(16, 16); zeminCiz(c.getContext('2d'), z, v); return c; }
  if (ch === '0') { // Osmanlı kaldırımı
    const c = tuval(16, 16), g = c.getContext('2d'); zeminCiz(g, z, v);
    const x0 = m & 8 ? 1 : 0, x1 = m & 2 ? 15 : 16, y0 = m & 1 ? 1 : 0, y1 = m & 4 ? 15 : 16;
    R(g, x0, y0, x1 - x0, y1 - y0, '#9a8c74');
    const r = tohum(v * 19 + 3);
    for (let y = y0; y < y1; y += 5) for (let x = x0 + ((y / 5) % 2 ? 3 : 0) - 3; x < x1; x += 6) {
      const xx = Math.max(x0, x), w = Math.min(x1, x + 6) - xx - 1, hh = Math.min(4, y1 - y - 1); if (w <= 0 || hh <= 0) continue;
      const ton = ['#d6c8aa', '#cbbc9c', '#ddd1b6', '#c4b494'][Math.floor(r() * 4)];
      R(g, xx, y, w, hh, ton); R(g, xx, y, w, 1, acik(ton, .3)); R(g, xx, y + hh - 1, w, 1, koyu(ton, .9));
    }
    if (m & 1) R(g, x0, 0, x1 - x0, 1, '#8a7e6a'); if (m & 4) R(g, x0, 15, x1 - x0, 1, '#5a5046');
    if (m & 8) R(g, 0, y0, 1, y1 - y0, '#8a7e6a'); if (m & 2) R(g, 15, y0, 1, y1 - y0, '#5a5046');
    return c;
  }
  if (ch === 'T' && z === '.' && (v === 3)) { const c = tuval(16, 16), g = c.getContext('2d'); zeminCiz(g, z, v); servi(g); return c; }
  if (ch === 'F') { // lale tarhı
    const c = tuval(16, 16), g = c.getContext('2d'); zeminCiz(g, z, v);
    elips(g, 8, 11, 7, 3.5, '#6a4a2e'); elips(g, 8, 10.5, 6.4, 2.9, '#84603c');
    const renk = [[CINI.kir, '#f05a48'], ['#f0c040', '#ffe070'], ['#b04aa0', '#d06ac0'], ['#f6f0f8', '#ffffff']];
    [[3, 4], [7, 2], [11, 4], [5, 7], [10, 7]].forEach(([x, y], i) => {
      const [a, b2] = renk[(i + v) % 4], s = (kare + i) % 4 === 0 ? 1 : 0;
      R(g, x + 1, y + 3, 1, 5 - (y > 5 ? 2 : 0), '#3a8a32'); R(g, x + 2, y + 5, 1, 1, '#4aa040');
      cokgen(g, [x - .5 + s * .3, y + 3, x + 3.5, y + 3, x + 3, y, x + 1.5, y + 1.4, x, y], a); R(g, x + 1, y + 1, 1, 1, b2);
    });
    return c;
  }
  if (ch === 'Q') { // mermer çeşme
    const c = tuval(16, 16), g = c.getContext('2d'); zeminCiz(g, z, v);
    elips(g, 8, 15, 7, 1.5, 'rgba(0,0,0,.25)');
    R(g, 2, 2, 12, 12, '#ece6da'); R(g, 2, 2, 12, 1, '#fffaf0'); R(g, 13, 2, 1, 12, '#c4bcae');
    elips(g, 8, 3, 6, 3, '#ece6da'); elips(g, 8, 2.6, 6, 2.6, '#fffaf0'); R(g, 7, -1, 2, 2, ALTIN[2]);
    R(g, 4, 4, 8, 6, CINI.kob); elips(g, 8, 4.5, 4, 2.4, CINI.kob); R(g, 5, 5, 6, 4, CINI.tur); laleMadalyon(g, 8, 6.4, 2.2);
    R(g, 7, 9, 2, 2, ALTIN[1]); const p = kare % 4; R(g, 7.5, 11, 1, 2, p % 2 ? '#bfe8ff' : '#e8f8ff');
    R(g, 1, 12, 14, 3, '#d8d0c0'); R(g, 2, 12, 12, 1, '#5aaee0'); R(g, 3 + p * 2, 12, 2, 1, '#bfe8ff');
    return c;
  }
  if (ch === 'e') { // Osmanlı sokak feneri
    const c = tuval(16, 16), g = c.getContext('2d'); zeminCiz(g, z, v);
    elips(g, 8, 15, 4, 1.2, 'rgba(0,0,0,.25)'); R(g, 7, 6, 2, 9, '#2e2a2e'); R(g, 7, 6, 1, 9, '#4e4a52'); R(g, 5, 14, 6, 2, '#2e2a2e');
    cokgen(g, [4, 2, 12, 2, 11, 7, 5, 7], ALTIN[1]); cokgen(g, [5, 3, 11, 3, 10.4, 6.4, 5.6, 6.4], (kare % 4 === 3) ? '#ffe090' : '#fff2b8');
    R(g, 7, 3, 2, 4, ALTIN[1]); cokgen(g, [4, 2, 12, 2, 8, -1], '#2e2a2e'); R(g, 7, -1, 2, 1, ALTIN[2]);
    return c;
  }
  if (ch === 'S') { // oyma tabela
    const c = tuval(16, 16), g = c.getContext('2d'); zeminCiz(g, z, v);
    elips(g, 8, 15, 5, 1.2, 'rgba(0,0,0,.25)'); R(g, 7, 9, 2, 6, AHSAP[2]);
    R(g, 1, 3, 14, 7, AHSAP[1]); R(g, 2, 4, 12, 5, '#d8b07a'); elips(g, 8, 3, 4, 2, AHSAP[1]); elips(g, 8, 3.3, 3, 1.3, '#d8b07a');
    R(g, 4, 5, 8, 1, AHSAP[2]); R(g, 4, 7, 6, 1, AHSAP[2]); R(g, 7, 2, 2, 1, ALTIN[2]);
    return c;
  }
  return _eskiKaroYap(ch, z, m, v, kare);
};
let KARO_BAGLAM = null;
karoAileleri = (function (eski) {
  return ch => {
    if (IC_DUVAR.includes(ch)) return 'duvarIc';
    if (ch === '0') return 'P';
    if (ch === '~' || ch === '1' || ch === '3') return ch;
    return eski(ch);
  };
})(karoAileleri);
karoGetir = function (h, x, y, kare) {
  const ch = karoAl(h, x, y) || h.kenar;
  const ai = karoAileleri(ch);
  let m = 0;
  const kon = (dx, dy) => { const n = karoAl(h, x + dx, y + dy); return n === null ? ai : karoAileleri(n); };
  if (ch === 'g' || ch === 'P' || ch === '0' || ch === 'W' || ch === 's' || ch === 'L' || ch === '~' || ch === '1' || ch === '3' || CATI[ch] || ch === 'w' || KAPI.includes(ch) || IC_DUVAR.includes(ch)) {
    if (kon(0, -1) !== ai) m |= 1; if (kon(1, 0) !== ai) m |= 2; if (kon(0, 1) !== ai) m |= 4; if (kon(-1, 0) !== ai) m |= 8;
    if (IC_DUVAR.includes(ch) && karoAl(h, x, y + 1) === null) m &= ~4;
    if (IC_DUVAR.includes(ch) && !(m & 4) && karoAl(h, x, y + 1) !== null && kon(0, 1) === 'duvarIc' && karoAl(h, x, y + 2) !== null && kon(0, 2) !== 'duvarIc') m |= 16;
  } else if (ch === 'c' || ch === 'V' || ch === 'U' || ch === 'x') {
    if (kon(0, 1) !== 'duvar') m |= 4; if (kon(0, -1) !== 'duvar') m |= 1;
  }
  const v = ((x * 73856093) ^ (y * 19349663)) >>> 0 & 3;
  const animli = 'WBLgGuFkQOszeE!&/69+|'.includes(ch);
  const k = animli ? kare % 4 : 0;
  const anahtar = ch + h.zemin + m + '_' + v + '_' + k + (ch === '|' ? h.renk : '');
  let c = KARO_ON.get(anahtar);
  if (!c) { KARO_BAGLAM = h; c = karoYap(ch, h.zemin, m, v, k); KARO_ON.set(anahtar, c); }
  return c;
};

// ----------------------------- Osmanlı kıyafetleri ----------------------
const _eskiKisi = kisiResmi;
kisiResmi = function (st, yon, kare) {
  if (!st.osm) return _eskiKisi(st, yon, kare);
  const anahtar = 'o' + JSON.stringify(st) + yon + kare;
  if (KISI_ON[anahtar]) return KISI_ON[anahtar];
  // temel çizimi şapkasız al, sonra kıyafet ekle
  const temel = Object.assign({}, st, { sapka: null, osm: null, pelerin: st.pelerin });
  const c0 = _eskiKisi(temel, yon, kare), c = tuval(16, 20), g = c.getContext('2d'); g.drawImage(c0, 0, 0);
  const yan = yon === 'sol' || yon === 'sag', arka = yon === 'yukari', sol = yon === 'sol';
  const ad = kare % 2 === 1 ? (kare === 1 ? 1 : -1) : 0;
  if (st.kaftan) { // uzun kaftan ve kuşak
    const k = st.kaftan, kK = koyu(k, .72);
    if (yan) { R(g, 4, 9, 7, 8, k); R(g, sol ? 9 : 4, 9, 2, 8, kK); R(g, 4, 16, 7, 1, kK); }
    else { R(g, 3, 9, 10, 8, k); R(g, 11, 9, 2, 8, kK); R(g, 3, 16, 10, 1, kK); if (!arka) { R(g, 7, 9, 2, 8, st.ust || '#f4efe4'); R(g, 6, 9, 1, 8, ALTIN[2]); R(g, 9, 9, 1, 8, ALTIN[2]); } }
    R(g, yan ? 4 : 3, 17 - (ad ? 1 : 0), yan ? 3 : 3, 1, '#2a1e1a'); R(g, yan ? 8 : 10, 17 - (ad < 0 ? 1 : 0), 3, 1, '#2a1e1a');
  }
  if (st.yelek && !arka) { const y = st.yelek; if (yan) R(g, sol ? 8 : 5, 9, 3, 5, y); else { R(g, 4, 9, 2, 5, y); R(g, 10, 9, 2, 5, y); R(g, 6, 9, 1, 5, ALTIN[2]); R(g, 9, 9, 1, 5, ALTIN[2]); } }
  if (st.yelek && arka) R(g, 4, 9, 8, 5, st.yelek);
  if (st.kusak) R(g, yan ? 5 : 4, 13, yan ? 6 : 8, 1, st.kusak);
  const sp = st.sapka, tip = st.sapkaTip;
  if (tip === 'fes') {
    R(g, 5, 0, 6, 3, sp); R(g, 5, 0, 6, 1, acik(sp, .3)); R(g, 10, 1, 1, 2, koyu(sp, .7));
    const px = arka ? 7 : yan ? (sol ? 10 : 5) : 10; R(g, px, 1, 1, 3, '#1a1414'); R(g, px, 4, 1, 1, '#3a2a2a');
  } else if (tip === 'kavuk') {
    R(g, 3, 0, 10, 3, '#f4efe4'); R(g, 3, 1, 10, 1, '#d8cfbe'); R(g, 4, 2, 8, 1, '#e6ddcc'); R(g, 6, 0, 4, 1, sp || '#c8402e');
  } else if (tip === 'yemeni') {
    R(g, 3, 0, 10, 3, sp); R(g, 4, 0, 6, 1, acik(sp, .3));
    if (arka) R(g, 3, 2, 10, 8, sp);
    else if (yan) R(g, sol ? 8 : 3, 2, 5, 7, sp);
    else { R(g, 3, 2, 1, 7, sp); R(g, 12, 2, 1, 7, sp); for (let x = 4; x < 12; x += 2) R(g, x, 3, 1, 1, '#f0d050'); }
  } else if (tip === 'bork') {
    R(g, 4, 0, 8, 3, '#f2ede2'); R(g, 4, 2, 8, 1, ALTIN[1]); R(g, 7, 0, 2, 2, ALTIN[2]);
    if (yan) R(g, sol ? 11 : 1, 1, 4, 6, '#e6e0d2'); if (arka) R(g, 5, 2, 6, 6, '#e6e0d2');
  } else if (tip === 'kalpak') {
    R(g, 3, 0, 10, 3, sp || '#4a3a2e'); for (let x = 3; x < 13; x += 2) R(g, x, 0, 1, 1, acik(sp || '#4a3a2e', .25)); R(g, 3, 2, 10, 1, koyu(sp || '#4a3a2e', .75));
  }
  pikselle(c, [0x22, 0x1c, 0x2e], 100);
  return KISI_ON[anahtar] = c;
};

// Oyuncu: fesli, cepkenli genç gezgin
OYUNCU_STIL = { osm: 1, sac: '#4a2a14', sacTip: 'kisa', ust: '#f4efe4', alt: '#2e3a5a', sapka: '#c8302a', sapkaTip: 'fes', yelek: '#2a4a9a', kusak: '#e8b030', canta: '#a8743a' };

// Yuvarlak ağaç: katmanlı tepe, kenar çizgisi, yaprak dokusu
const AGAC_ON = {};
function agacSprite(tur, v) {
  const k = tur + v; if (AGAC_ON[k]) return AGAC_ON[k];
  const c = tuval(16, 16), g = c.getContext('2d'), r = tohum(v * 13 + 5);
  if (tur === 'servi') {
    R(g, 7, 12, 2, 3, '#5a3a1e');
    cokgen(g, [8, 0, 12, 6, 12.5, 11, 10, 13.5, 6, 13.5, 3.5, 11, 4, 6], '#1e4a2e');
    cokgen(g, [8, 1, 10.8, 6, 11.2, 10, 8.4, 12.8, 5.4, 10.4, 5.4, 6], '#2c6a3e'); cokgen(g, [7.6, 2, 6.2, 6, 6.2, 10, 7.6, 11.6], '#3e844e');
    for (let i = 0; i < 6; i++) R(g, 5 + Math.floor(r() * 6), 3 + Math.floor(r() * 9), 1, 1, i % 2 ? '#5aa468' : '#1a3e26');
  } else {
    R(g, 7, 10, 3, 5, '#6a4224'); R(g, 7, 10, 1, 5, '#8a5a32'); R(g, 6, 14, 5, 1, '#4e3018');
    elips(g, 8, 7, 7.2, 6.4, '#1f5a30'); elips(g, 8, 6.4, 6.6, 5.8, '#2f8442');
    elips(g, 6.4, 5, 4.4, 3.6, '#43a252'); elips(g, 10.5, 9, 4, 2.2, '#25703a');
    for (let i = 0; i < 9; i++) { const x = 3 + Math.floor(r() * 10), y = 2 + Math.floor(r() * 9); R(g, x, y, 1, 1, y < 6 ? '#7cc86a' : '#1e5a30'); }
    R(g, 4, 3, 2, 1, '#9ee08a'); R(g, 6, 2, 1, 1, '#9ee08a'); if (v % 2) { R(g, 11, 5, 1, 1, '#e04a3a'); R(g, 5, 8, 1, 1, '#e04a3a'); }
  }
  pikselle(c, [0x14, 0x30, 0x1c], 90);
  return AGAC_ON[k] = c;
}
karoYap = (function (onceki) {
  return function (ch, z, m, v, kare) {
    if (ch === 'T' && (z === '.' || z === 'K' || z === 'j')) {
      const c = tuval(16, 16), g = c.getContext('2d'); zeminCiz(g, z, v);
      elips(g, 8.5, 14.5, 6.5, 1.8, 'rgba(10,30,10,.3)');
      g.drawImage(agacSprite(v === 3 && z !== 'j' ? 'servi' : 'yuvarlak', v), 0, 0); return c;
    }
    return onceki(ch, z, m, v, kare);
  };
})(karoYap);
// Çimen: tutamlı, hafif ton farkları
const _eskiZemin = zeminCiz;
zeminCiz = function (g, z, v) {
  if (z !== '.') return _eskiZemin(g, z, v);
  const r = tohum(v * 131 + 7);
  R(g, 0, 0, 16, 16, '#74c058');
  for (let i = 0; i < 5; i++) { const x = Math.floor(r() * 14), y = Math.floor(r() * 14); R(g, x, y, 3, 2, '#6cb652'); }
  for (let i = 0; i < 6; i++) { const x = Math.floor(r() * 14), y = 2 + Math.floor(r() * 13); R(g, x, y, 1, 1, '#5aa446'); R(g, x + 2, y, 1, 1, '#5aa446'); R(g, x + 1, y - 1, 1, 1, '#4e9a3e'); }
  for (let i = 0; i < 4; i++) R(g, Math.floor(r() * 16), Math.floor(r() * 16), 1, 1, '#9ad87a');
  if (v === 1) { R(g, 4, 5, 1, 1, '#ffffff'); R(g, 3, 5, 1, 1, '#f0f0ff'); R(g, 4, 4, 1, 1, '#f0f0ff'); R(g, 11, 11, 1, 1, '#ffe46a'); }
  if (v === 2) { R(g, 6, 9, 1, 2, '#4e9e3e'); R(g, 7, 8, 1, 3, '#4e9e3e'); R(g, 8, 9, 1, 2, '#4e9e3e'); }
};
// Gün ışığı tonlaması (dünya)
function isikTonu(x, h) {
  if (h.ic) return;
  const o = h.ortam;
  x.save();
  x.globalCompositeOperation = 'soft-light';
  x.fillStyle = o === 'gece' || o === 'karanlik' ? 'rgba(80,90,200,.35)' : o === 'kar' ? 'rgba(200,220,255,.3)' : o === 'kul' ? 'rgba(255,120,60,.35)' : 'rgba(255,214,150,.38)';
  x.fillRect(-OX, -OY, LW, LH);
  x.restore();
}
// Belirgin uzun otlar (çalılık): koyu taban, sık ve uzun yapraklar, açık uçlar, rüzgârda salınım
karoYap = (function (onceki) {
  return function (ch, z, m, v, kare) {
    if (ch !== 'g') return onceki(ch, z, m, v, kare);
    const c = tuval(16, 16), g = c.getContext('2d');
    R(g, 0, 0, 16, 16, '#2f7a30'); R(g, 0, 12, 16, 4, '#235e26');
    const s = (kare % 4 === 1) ? 1 : (kare % 4 === 3) ? -1 : 0;
    const tutam = (x, y, h, renk) => {
      const [ko, or, ac] = renk;
      cokgen(g, [x, y + h, x + 2, y + h, x + 1 + s, y], ko);
      cokgen(g, [x + 2, y + h, x + 4, y + h, x + 4 + s, y + 1], or);
      cokgen(g, [x + 3, y + h, x + 5, y + h, x + 6 + s, y + 3], ko);
      cokgen(g, [x - 1, y + h, x + 1, y + h, x - 2 + s, y + 3], or);
      R(g, x + 1 + s, y, 1, 1, ac); R(g, x + 4 + s, y + 1, 1, 1, ac); R(g, x + 6 + s, y + 3, 1, 1, ac); R(g, x - 2 + s, y + 3, 1, 1, ac);
    };
    const A = ['#1e5a22', '#3f9a3a', '#b8ec84'], B = ['#245f26', '#4fae44', '#d4f4a0'];
    if (m & 1) { R(g, 0, 0, 16, 3, '#74c058'); }
    tutam(1, 0, 9, A); tutam(9, -1, 9, B); tutam(5, 5, 10, B); tutam(12, 6, 9, A); tutam(-2, 7, 8, B);
    if (m & 8) R(g, 0, 2, 1, 14, '#18441c'); if (m & 2) R(g, 15, 2, 1, 14, '#18441c');
    if (m & 4) { R(g, 0, 14, 16, 2, '#18441c'); R(g, 0, 15, 16, 1, 'rgba(0,0,0,.35)'); }
    if (v === 2) { R(g, 7, 11, 1, 1, '#f0f0ff'); R(g, 8, 10, 1, 1, '#ffe46a'); }
    return c;
  };
})(karoYap);
