"use strict";
// =====================================================================
//  Grafik: piksel karolar (otomatik kenar), yaratıklar, karakterler
// =====================================================================
function tuval(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function elips(g, x, y, rx, ry, c) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, Math.PI * 2); g.fill(); }
function cokgen(g, p, c) { g.fillStyle = c; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); }
function R(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x, y, w, h); }
function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function hexle(r, g, b) { return '#' + ((1 << 24) | (Math.round(Math.max(0, Math.min(255, r))) << 16) | (Math.round(Math.max(0, Math.min(255, g))) << 8) | Math.round(Math.max(0, Math.min(255, b)))).toString(16).slice(1); }
function koyu(hex, f) { const [r, g, b] = rgb(hex); return hexle(r * f, g * f, b * f); }
function acik(hex, f) { const [r, g, b] = rgb(hex); return hexle(r + (255 - r) * f, g + (255 - g) * f, b + (255 - b) * f); }
function tohum(s) { s = (s % 2147483646) + 1; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
function kutuCiz(g, x, y, w, h, r, dolgu, kenar, kalin = 1.5) {
  g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r);
  g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath();
  g.fillStyle = dolgu; g.fill(); if (kenar) { g.strokeStyle = kenar; g.lineWidth = kalin; g.stroke(); }
}
// Kenar çizgisi ekler, alfa eşikler (piksel görünüm)
function pikselle(c, kenar = [0x2a, 0x22, 0x38], esik = 100, ozel) {
  const W = c.width, H = c.height, g = c.getContext('2d'), id = g.getImageData(0, 0, W, H), d = id.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > esik ? 255 : 0;
  if (kenar) {
    const k = new Uint8ClampedArray(d);
    const dolu = (x, y) => x >= 0 && y >= 0 && x < W && y < H && k[(y * W + x) * 4 + 3] > 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      if (!k[i + 3] && (dolu(x + 1, y) || dolu(x - 1, y) || dolu(x, y + 1) || dolu(x, y - 1))) { d[i] = kenar[0]; d[i + 1] = kenar[1]; d[i + 2] = kenar[2]; d[i + 3] = 255; }
      else if (ozel && k[i + 3]) ozel(d, i);
    }
  }
  g.putImageData(id, 0, 0); return c;
}

// ------------------------------ ZEMİNLER -----------------------------
const ZEMIN_RENK = { d: '#a39a8e', j: '#5e6e44', '.': '#7ccc5c', K: '#efd9a0', C: '#6e5c50', v: '#5e3e36', N: '#f2f7fc', m: '#e6e0ee' };
function zeminCiz(g, z, v) {
  const r = tohum(z.charCodeAt(0) * 131 + v * 17 + 7);
  const nokta = (n, c, w = 1, h = 1) => { for (let i = 0; i < n; i++) R(g, Math.floor(r() * (16 - w)), Math.floor(r() * (16 - h)), w, h, c); };
  switch (z) {
    case '.':
      R(g, 0, 0, 16, 16, '#7ccc5c'); nokta(9, '#62b24a', 1, 2); nokta(6, '#9ce07c');
      if (v === 1) { R(g, 4, 5, 1, 1, '#fff'); R(g, 11, 11, 1, 1, '#ffe46a'); }
      if (v === 2) { R(g, 6, 9, 1, 2, '#4e9e3e'); R(g, 7, 8, 1, 3, '#4e9e3e'); R(g, 8, 9, 1, 2, '#4e9e3e'); }
      break;
    case 'K': R(g, 0, 0, 16, 16, '#efd9a0'); nokta(10, '#e0c486'); nokta(6, '#faeecb'); if (v === 3) { R(g, 9, 9, 2, 1, '#f4a8b8'); R(g, 9, 10, 1, 1, '#e88898'); } break;
    case 'C': R(g, 0, 0, 16, 16, '#6e5c50'); nokta(8, '#5c4c42', 2, 1); nokta(6, '#83705f'); if (v === 2) { R(g, 5, 9, 3, 2, '#5a4a40'); R(g, 5, 9, 2, 1, '#8a7666'); } break;
    case 'v': R(g, 0, 0, 16, 16, '#5e3e36'); nokta(8, '#4c302a', 2, 1); nokta(5, '#764c40');
      if (v === 1) { R(g, 3, 7, 4, 1, '#3a2420'); R(g, 6, 8, 3, 1, '#3a2420'); R(g, 4, 7, 2, 1, '#9a4a2a'); } break;
    case 'N': R(g, 0, 0, 16, 16, '#f2f7fc'); nokta(8, '#dce8f4', 2, 1); nokta(3, '#ffffff'); if (v === 2) R(g, 7, 6, 1, 1, '#c8dcee'); break;
    case 'm':
      R(g, 0, 0, 16, 16, '#e6e0ee'); R(g, 0, 15, 16, 1, '#c8bed8'); R(g, 15, 0, 1, 16, '#c8bed8'); R(g, 0, 7, 16, 1, '#d6cee4'); R(g, 7, 0, 1, 7, '#d6cee4'); R(g, 11, 8, 1, 7, '#d6cee4');
      R(g, 1, 1, 3, 1, '#f6f2fa'); R(g, 9, 9, 2, 1, '#f6f2fa'); break;
    case 'd': R(g, 0, 0, 16, 16, '#a39a8e'); nokta(9, '#8e857a', 2, 1); nokta(6, '#b8b0a4'); if (v === 1) { R(g, 4, 9, 3, 2, '#7c7468'); R(g, 4, 9, 2, 1, '#c8c0b4'); } if (v === 3) { R(g, 10, 4, 1, 2, '#6a9a5a'); R(g, 11, 3, 1, 3, '#7aaa6a'); } break;
    case 'j': R(g, 0, 0, 16, 16, '#5e6e44'); nokta(10, '#4e5c38', 2, 1); nokta(6, '#728456'); if (v === 2) { elips(g, 8, 10, 3, 1.5, '#3e4c2e'); elips(g, 7.5, 9.6, 1.5, .6, '#8a9a6e'); } if (v === 1) { R(g, 3, 4, 1, 1, '#c8d890'); } break;
    default: R(g, 0, 0, 16, 16, ZEMIN_RENK[z] || '#7ccc5c');
  }
}

// ------------------------------ KAROLAR -------------------------------
const CATI = { r: '#d0463c', b: '#3c6fd0', l: '#8a6ad0', h: '#e08a3c', a: '#6e7088', y: '#d8a838', o: '#a85a3a' };
const KAPI = 'HMJDAE';
function cimenTutam(g, x, y, renk, kare, uc) {
  const [ko, or, ac] = renk;
  const s = (kare % 2) ? 1 : 0;
  R(g, x, y + 2, 1, 4, ko); R(g, x + 1, y + 1, 1, 5, or); R(g, x + 2, y, 1, 6, or); R(g, x + 3, y + 1, 1, 5, ko); R(g, x + 4, y + 2, 1, 4, or);
  R(g, x + 1 + s, y, 1, 1, uc || ac); R(g, x + 3 - s, y, 1, 1, uc || ac); R(g, x + 2, y - 1 + s, 1, 1, ac);
}
function karoYap(ch, z, m, v, kare) {
  const c = tuval(16, 16), g = c.getContext('2d');
  const [ust, sag, alt, sol] = [m & 1, m & 2, m & 4, m & 8]; // 1 = komşu farklı
  const zem = () => zeminCiz(g, z, v);
  if (CATI[ch]) {
    const b = CATI[ch];
    R(g, 0, 0, 16, 16, b);
    for (let y = 0; y < 16; y += 4) { const of = (y / 4) % 2 ? 2 : 0; for (let x = -of; x < 16; x += 4) { R(g, x, y + 3, 4, 1, koyu(b, .72)); R(g, x + 3, y, 1, 3, koyu(b, .85)); R(g, x, y, 2, 1, acik(b, .18)); } }
    if (ust) { R(g, 0, 0, 16, 2, acik(b, .3)); R(g, 0, 2, 16, 1, koyu(b, .8)); }
    if (sol) R(g, 0, 0, 1, 16, koyu(b, .6)); if (sag) R(g, 15, 0, 1, 16, koyu(b, .6));
    if (alt) { R(g, 0, 13, 16, 2, koyu(b, .55)); R(g, 0, 15, 16, 1, '#3a2a2a'); }
    return c;
  }
  if (ch === 'w' || KAPI.includes(ch)) {
    R(g, 0, 0, 16, 16, '#f2e8d4'); R(g, 0, 0, 16, 2, '#9a7a5a'); R(g, 0, 2, 16, 1, '#c8b090'); R(g, 0, 14, 16, 2, '#c9bea4'); R(g, 0, 15, 16, 1, '#a89878');
    for (let y = 5; y < 14; y += 3) R(g, 0, y, 16, 1, '#e8dcc4');
    if (sol) R(g, 0, 0, 2, 16, '#c9bea4'); if (sag) R(g, 14, 0, 2, 16, '#c9bea4');
    if (ch === 'w') {
      if (v % 2 === 0) { R(g, 4, 4, 8, 8, '#5a4a3a'); R(g, 5, 5, 6, 6, '#7cc0ec'); R(g, 5, 5, 3, 2, '#d8f0fc'); R(g, 7, 5, 1, 6, '#5a4a3a'); R(g, 5, 8, 6, 1, '#5a4a3a'); R(g, 3, 12, 10, 1, '#9a7a5a'); }
      return c;
    }
    if (ch === 'A') {
      R(g, 1, 3, 14, 13, '#4a3a5a'); R(g, 2, 4, 12, 12, '#7a5a9a'); R(g, 7, 4, 2, 12, '#4a3a5a');
      R(g, 4, 7, 2, 2, '#ffd84a'); R(g, 10, 7, 2, 2, '#ffd84a'); return c;
    }
    R(g, 3, 3, 10, 13, '#4a301a');
    if (ch === 'M' || ch === 'J') { R(g, 4, 4, 8, 12, '#8ac8ec'); R(g, 4, 4, 3, 5, '#d8f0fc'); R(g, 7, 4, 2, 12, '#4a6a8a'); }
    else { R(g, 4, 4, 8, 12, '#8a5a2a'); R(g, 4, 4, 8, 1, '#a8703a'); R(g, 5, 6, 6, 3, '#7a4a22'); R(g, 5, 11, 6, 3, '#7a4a22'); R(g, 10, 10, 1, 2, '#ffd84a'); }
    if (ch === 'H') { R(g, 5, 0, 6, 4, '#ffffff'); R(g, 7, 0, 2, 4, '#e03a3a'); R(g, 6, 1, 4, 2, '#e03a3a'); }
    if (ch === 'M') { R(g, 5, 0, 6, 3, '#3c6fd0'); R(g, 6, 1, 4, 1, '#fff'); }
    if (ch === 'D') { R(g, 2, 15, 12, 1, '#c84a4a'); }
    return c;
  }
  switch (ch) {
    case '.': case 'K': case 'C': case 'v': case 'N': case 'm': case 'd': case 'j': zeminCiz(g, ch, v); break;
    case 'P': {
      zem();
      const renk = z === 'v' ? ['#8a6a58', '#745646', '#9e7e6a'] : z === 'N' ? ['#d6dee8', '#c0cad8', '#e8eef4'] : z === 'd' ? ['#c8beb0', '#b0a696', '#ddd4c8'] : z === 'j' ? ['#8a7650', '#74623e', '#a08c64'] : z === 'm' || z === 'k' ? ['#b8b8c8', '#9a9aac', '#d8d8e4'] : ['#e0c08a', '#c9a46a', '#f0dcb0'];
      const x0 = sol ? 2 : 0, x1 = sag ? 14 : 16, y0 = ust ? 2 : 0, y1 = alt ? 14 : 16;
      R(g, x0, y0, x1 - x0, y1 - y0, renk[0]);
      const r = tohum(v * 31 + 5); for (let i = 0; i < 6; i++) R(g, x0 + Math.floor(r() * (x1 - x0 - 1)), y0 + Math.floor(r() * (y1 - y0 - 1)), 2, 1, renk[1]);
      for (let i = 0; i < 3; i++) R(g, x0 + Math.floor(r() * (x1 - x0 - 1)), y0 + Math.floor(r() * (y1 - y0 - 1)), 1, 1, renk[2]);
      if (sol) R(g, 2, y0, 1, y1 - y0, renk[1]); if (sag) R(g, 13, y0, 1, y1 - y0, renk[1]);
      if (ust) R(g, x0, 2, x1 - x0, 1, renk[1]); if (alt) R(g, x0, 13, x1 - x0, 1, renk[1]);
      break;
    }
    case 'W': case 'B': {
      R(g, 0, 0, 16, 16, '#3c8ad4'); R(g, 0, 4, 16, 3, '#3580cb'); R(g, 0, 11, 16, 2, '#3580cb');
      for (const [x, y] of [[1, 3], [9, 7], [4, 12], [12, 1]]) { const xx = (x + kare * 2) % 16; R(g, xx, y, 3, 1, '#7cc4f4'); R(g, (xx + 1) % 16, y - 1, 1, 1, '#b8e4fc'); }
      if (ch === 'W') {
        if (ust) { R(g, 0, 0, 16, 2, '#e4f6ff'); R(g, 0, 2, 16, 1, '#9ad6f8'); }
        if (alt) { R(g, 0, 14, 16, 2, '#e4f6ff'); R(g, 0, 13, 16, 1, '#9ad6f8'); }
        if (sol) { R(g, 0, 0, 2, 16, '#e4f6ff'); R(g, 2, 0, 1, 16, '#9ad6f8'); }
        if (sag) { R(g, 14, 0, 2, 16, '#e4f6ff'); R(g, 13, 0, 1, 16, '#9ad6f8'); }
      } else {
        R(g, 0, 2, 16, 12, '#b88250'); for (let x = 0; x < 16; x += 4) R(g, x + 3, 2, 1, 12, '#7a5230');
        R(g, 0, 2, 16, 1, '#d8a470'); R(g, 0, 13, 16, 1, '#5a3a1a'); R(g, 0, 14, 16, 1, '#2a5a8a');
      }
      break;
    }
    case 'L': {
      R(g, 0, 0, 16, 16, '#e8501a'); R(g, 2, 3, 6, 3, '#c83810'); R(g, 9, 9, 5, 3, '#c83810');
      for (const [x, y] of [[3, 10], [11, 4], [7, 7]]) { const p = (kare + x) % 4; R(g, x, y, 2 + (p > 1 ? 1 : 0), 2, '#ffb02a'); if (p === 2) R(g, x, y - 1, 1, 1, '#fff0a0'); }
      if (ust) R(g, 0, 0, 16, 2, '#3a1a12'); if (alt) R(g, 0, 14, 16, 2, '#3a1a12'); if (sol) R(g, 0, 0, 2, 16, '#3a1a12'); if (sag) R(g, 14, 0, 2, 16, '#3a1a12');
      break;
    }
    case 'I': R(g, 0, 0, 16, 16, '#c4e6f6'); for (let i = 0; i < 3; i++) { R(g, 2 + i * 5, 12 - i * 4, 4, 1, '#eefaff'); R(g, 3 + i * 5, 11 - i * 4, 2, 1, '#eefaff'); } R(g, 9, 3, 1, 4, '#9ccbe6'); R(g, 10, 6, 3, 1, '#9ccbe6'); break;
    case 'g': case 'u': case 'G': {
      const renk = ch === 'u' ? ['#4a3e36', '#6e5c4e', '#8a7868'] : ch === 'G' ? ['#4a8898', '#6aaab8', '#c8ecf4'] : ['#2c7a2a', '#4fae40', '#9be07a'];
      if (ch === 'g') { R(g, 0, 0, 16, 16, '#5aae46'); } else zeminCiz(g, ch === 'u' ? 'v' : 'N', v);
      if (ch === 'u') R(g, 0, 0, 16, 16, '#5a4a40');
      const uc = ch === 'u' ? '#f08a3a' : null;
      for (const [x, y] of [[0, 2], [8, 0], [4, 8], [11, 9], [-2, 10]]) cimenTutam(g, x, y, renk, kare + (x > 6 ? 1 : 0), uc);
      break;
    }
    case 'T': case 'n': {
      zem();
      elips(g, 8, 14, 6, 2, 'rgba(0,0,0,.22)');
      if (ch === 'T') {
        R(g, 7, 10, 3, 5, '#6a4224'); R(g, 7, 10, 1, 5, '#8a5a32'); R(g, 6, 14, 5, 1, '#5a3a1e');
        elips(g, 8, 7, 7.4, 6.6, '#1f5a30'); elips(g, 8, 6.6, 6.5, 5.8, '#2e8a44'); elips(g, 6.5, 5, 4, 3.2, '#44a656');
        elips(g, 10, 9, 3.5, 2, '#26733a'); R(g, 5, 3, 2, 1, '#7acc6a'); R(g, 4, 5, 1, 1, '#7acc6a'); R(g, 9, 4, 1, 1, '#6abc5c');
      } else {
        R(g, 7, 12, 2, 3, '#5a3a1e');
        cokgen(g, [8, 0, 3, 7, 13, 7], '#2a5a48'); cokgen(g, [8, 3, 2, 11, 14, 11], '#2a5a48'); cokgen(g, [8, 6, 1, 14, 15, 14], '#24503f');
        cokgen(g, [8, 0, 5, 4, 11, 4], '#ffffff'); cokgen(g, [8, 4, 4, 8, 12, 8], '#f4f8ff'); R(g, 3, 13, 4, 1, '#ffffff'); R(g, 10, 10, 3, 1, '#ffffff');
      }
      break;
    }
    case 'Y': zem(); elips(g, 9, 15, 5, 1.5, 'rgba(0,0,0,.2)');
      for (let i = 0; i < 6; i++) R(g, 7 + Math.round(Math.sin(i / 3) * 2), 14 - i * 2, 3, 2, i % 2 ? '#a8784a' : '#8a5e38');
      for (const [a, b] of [[-1, 0], [1, 0], [-.7, .8], [.7, .8], [0, -1]]) { g.strokeStyle = '#2e8a44'; g.lineWidth = 2; g.beginPath(); g.moveTo(9, 3); g.quadraticCurveTo(9 + a * 5, 1 + b * 2, 9 + a * 7, 5 + b * 4); g.stroke(); }
      R(g, 8, 3, 2, 2, '#7a4a22'); break;
    case 'R': zem(); elips(g, 8, 13, 7, 2.2, 'rgba(0,0,0,.2)'); elips(g, 8, 9.5, 7.2, 5.8, '#4a4a54'); elips(g, 8, 9, 6.4, 5, '#8a8a98'); elips(g, 6.5, 7.5, 3.5, 2.4, '#acacba'); elips(g, 10, 12, 4, 1.6, '#6c6c7a'); R(g, 5, 6, 2, 1, '#d0d0dc');
      if (z === '.') { R(g, 3, 9, 2, 1, '#5fae48'); R(g, 11, 6, 2, 1, '#5fae48'); } break;
    case 'F': {
      zem(); const renkler = ['#ff5a6e', '#ffd84a', '#ffffff', '#b87aff'];
      const yer = [[3, 4], [11, 3], [6, 11], [13, 11]];
      yer.forEach(([x, y], i) => {
        const cr = renkler[(i + v) % 4], s = (kare + i) % 4 === 0 ? 1 : 0;
        R(g, x, y + 2, 1, 3, '#3a8a32'); R(g, x - 1 + s, y, 3, 1, cr); R(g, x + s, y - 1, 1, 3, cr); R(g, x + s, y, 1, 1, '#ffe46a');
      });
      break;
    }
    case 'S': zem(); elips(g, 8, 15, 4, 1, 'rgba(0,0,0,.2)'); R(g, 7, 9, 2, 6, '#6a4224'); R(g, 1, 2, 14, 8, '#5a3a1a'); R(g, 2, 3, 12, 6, '#c8955a'); R(g, 2, 3, 12, 1, '#e0b07a'); R(g, 4, 5, 8, 1, '#8a6038'); R(g, 4, 7, 6, 1, '#8a6038'); break;
    case 'f': zem(); for (const x of [1, 13]) { R(g, x, 3, 3, 12, '#5a5048'); R(g, x + 1, 4, 1, 10, '#f4efe4'); } R(g, 0, 6, 16, 2, '#5a5048'); R(g, 0, 6, 16, 1, '#f4efe4'); R(g, 0, 10, 16, 2, '#5a5048'); R(g, 0, 10, 16, 1, '#f4efe4'); break;
    case 'c': case 'V': case 'U': case 'x': {
      const p = ch === 'x' ? ['#8e887c', '#726c62', '#aca69a', '#5a544c'] : ch === 'c' ? ['#4e4038', '#3a2e28', '#6a5a50', '#2e2420'] : ch === 'V' ? ['#3a2a28', '#2a1c1a', '#54403a', '#1a100e'] : ['#8c82a4', '#6e6488', '#a8a0c0', '#5a5070'];
      R(g, 0, 0, 16, 16, p[0]);
      for (let y = 0; y < 16; y += 5) { const of = (y / 5) % 2 ? 4 : 0; R(g, 0, y, 16, 1, p[3]); for (let x = of; x < 16; x += 8) R(g, x, y, 1, 5, p[3]); R(g, of + 1, y + 1, 5, 1, p[2]); }
      if (ch === 'V' && v === 1) { R(g, 5, 7, 4, 1, '#c0401a'); R(g, 8, 8, 2, 1, '#e86a2a'); }
      if (alt) { R(g, 0, 10, 16, 6, p[1]); for (let x = 1; x < 16; x += 3) R(g, x, 11, 1, 5, p[3]); R(g, 0, 15, 16, 1, p[3]); }
      if (ust) R(g, 0, 0, 16, 1, p[2]);
      break;
    }
    case 'X': {
      const duvar = z === 'v' ? 'V' : z === 'd' ? 'x' : 'c';
      g.drawImage(karoYap(duvar, z, 0, v, 0), 0, 0);
      elips(g, 8, 12, 7, 10, '#2e2420'); elips(g, 8, 12, 5.5, 8.5, '#0c0808'); R(g, 1, 14, 14, 2, '#0c0808'); break;
    }
    case 'k': {
      zem();
      cokgen(g, [3, 15, 2, 8, 5, 4, 7, 15], '#3aa8c8'); cokgen(g, [3.5, 14, 3, 8, 5, 5.5], '#7ae8f8');
      cokgen(g, [7, 15, 8, 2, 11, 6, 12, 15], '#4a78d8'); cokgen(g, [8, 14, 8.5, 4, 10, 6.5], '#9ac8ff');
      cokgen(g, [11, 15, 13, 8, 15, 11, 14, 15], '#8a5ad8'); cokgen(g, [12, 14, 13, 9, 14, 11], '#c8a8ff');
      const p = kare % 4; R(g, [5, 9, 13, 8][p], [6, 4, 10, 9][p], 1, 1, '#ffffff'); break;
    }
    case 'q': zem(); R(g, 4, 6, 8, 9, '#6a6478'); R(g, 5, 7, 6, 7, '#a8a2b8'); R(g, 3, 5, 10, 2, '#8a8498'); R(g, 3, 14, 10, 2, '#5a546a'); R(g, 6, 3, 4, 2, '#4a4458'); break;
    case 'p': zem(); elips(g, 8, 15, 6, 1.4, 'rgba(0,0,0,.2)'); R(g, 3, 13, 10, 3, '#a8a0b8'); R(g, 5, 2, 6, 11, '#f4f0fa'); R(g, 5, 2, 2, 11, '#ffffff'); R(g, 10, 2, 1, 11, '#c8c0d8'); R(g, 3, 0, 10, 3, '#c8c0d8'); R(g, 3, 0, 10, 1, '#ffffff'); break;
    case 'O': R(g, 0, 0, 16, 16, '#5a2a80'); R(g, 1, 1, 14, 14, '#7a4aa8'); R(g, 0, 0, 16, 1, '#e8c050'); R(g, 0, 15, 16, 1, '#e8c050'); R(g, 7, 7, 2, 2, '#e8c050'); { const p = kare % 4; R(g, 3 + p * 3, 4, 1, 1, '#f8e8ff'); } break;
    case 'Q': {
      zem(); elips(g, 8, 10, 7.5, 5.5, '#6a6a7a'); elips(g, 8, 9.5, 7, 5, '#b0b0c0'); elips(g, 8, 9.5, 5.2, 3.4, '#4aa0e8');
      R(g, 7, 2, 2, 7, '#c8c8d8'); R(g, 7, 2, 1, 7, '#e8e8f4');
      const p = kare % 4; R(g, 5 + p, 1 + (p % 2), 1, 2, '#bfe8ff'); R(g, 10 - p, 1 + ((p + 1) % 2), 1, 2, '#bfe8ff'); R(g, 6 + p, 9, 2, 1, '#d8f4ff'); break;
    }
    case 's': {
      R(g, 0, 0, 16, 16, '#3e5a46'); R(g, 0, 5, 16, 2, '#365240'); R(g, 0, 11, 16, 2, '#365240');
      for (const [x, y] of [[2, 3], [10, 8], [5, 13]]) { const xx = (x + kare) % 16; R(g, xx, y, 3, 1, '#6a8a6a'); }
      if ((kare + v) % 4 === 0) { elips(g, 11, 4, 1.5, 1.5, '#7a9a7a'); R(g, 10.5, 3, 1, 1, '#b8d0b0'); }
      if (v === 2) { elips(g, 5, 9, 3, 2, '#4a8a3a'); elips(g, 5, 8.6, 2.4, 1.4, '#6aaa4a'); R(g, 5, 8, 1, 1, '#f8b8d0'); }
      const kk = '#6a5a3a', ka = '#8a7a50';
      if (ust) { R(g, 0, 0, 16, 2, kk); R(g, 0, 2, 16, 1, ka); } if (alt) { R(g, 0, 14, 16, 2, kk); R(g, 0, 13, 16, 1, ka); }
      if (sol) { R(g, 0, 0, 2, 16, kk); R(g, 2, 0, 1, 16, ka); } if (sag) { R(g, 14, 0, 2, 16, kk); R(g, 13, 0, 1, 16, ka); }
      break;
    }
    case 'z': {
      zeminCiz(g, 'j', v); const renk = ['#3a4a2a', '#5e7a3a', '#9ab060'];
      for (const [x, y] of [[0, 2], [8, 0], [4, 8], [11, 9], [-2, 10]]) cimenTutam(g, x, y, renk, kare + (x > 6 ? 1 : 0), '#c8b070');
      if (v === 1) { R(g, 12, 2, 1, 5, '#5a4a2a'); elips(g, 12.5, 2, 1.2, 2.2, '#6a4a2a'); }
      break;
    }
    case 'Z': {
      zem(); elips(g, 8, 14.5, 6, 1.6, 'rgba(0,0,0,.25)');
      R(g, 4, 4, 8, 11, '#6e6a7e'); elips(g, 8, 4.5, 4, 3, '#6e6a7e'); R(g, 5, 4, 6, 10, '#9a96aa'); elips(g, 8, 4.5, 3, 2.3, '#9a96aa');
      R(g, 5, 4, 1, 10, '#b4b0c4'); R(g, 7, 5, 2, 5, '#6e6a7e'); R(g, 6, 6.5, 4, 1.5, '#6e6a7e'); R(g, 3, 14, 10, 2, '#5a566a');
      if (v === 1) { R(g, 10, 9, 2, 1, '#6a9a5a'); R(g, 4, 12, 2, 2, '#6a9a5a'); }
      break;
    }
    case 'e': {
      zem(); elips(g, 8, 15, 4, 1.2, 'rgba(0,0,0,.25)');
      R(g, 7, 4, 2, 11, '#3a3a4a'); R(g, 7, 4, 1, 11, '#5a5a6e'); R(g, 6, 14, 4, 2, '#2a2a3a');
      R(g, 4, 1, 8, 4, '#3a3a4a'); R(g, 5, 2, 6, 2, (kare % 4 === 3) ? '#ffe89a' : '#fff4c0'); R(g, 5, 2, 2, 1, '#ffffff'); R(g, 3, 0, 10, 1, '#2a2a3a');
      break;
    }
    case 't': {
      zem(); elips(g, 8, 14.5, 6, 2, 'rgba(0,0,0,.28)');
      R(g, 7, 6, 3, 9, '#4a3a3a'); R(g, 7, 6, 1, 9, '#6a5654'); R(g, 5, 14, 7, 1, '#3a2a2a');
      g.strokeStyle = '#4a3a3a'; g.lineWidth = 1.4; g.beginPath();
      g.moveTo(8.5, 8); g.lineTo(3, 3); g.lineTo(2, 0); g.moveTo(5, 5); g.lineTo(6, 1); g.moveTo(8.5, 7); g.lineTo(13, 2); g.lineTo(15, 2); g.moveTo(11, 4.5); g.lineTo(11, 0); g.stroke();
      if (v % 2) { elips(g, 3, 3, 1.4, 1, '#6a5a8a'); }
      break;
    }
    default: zem();
  }
  return c;
}
const KARO_ON = new Map();
function karoAileleri(ch) {
  if (ch === 'W' || ch === 'B') return 'W';
  if (ch === 's') return 's';
  if (ch === 'P') return 'P';
  if (CATI[ch]) return ch;
  if (ch === 'w' || KAPI.includes(ch)) return 'w';
  if (ch === 'c' || ch === 'V' || ch === 'U' || ch === 'x' || ch === 'X' || ch === 'k') return 'duvar';
  return ch;
}
function karoGetir(h, x, y, kare) {
  const ch = karoAl(h, x, y) || h.kenar;
  const ai = karoAileleri(ch);
  let m = 0;
  const kon = (dx, dy) => { const n = karoAl(h, x + dx, y + dy); return n === null ? ai : karoAileleri(n); };
  if (ch === 'P' || ch === 'W' || ch === 's' || ch === 'L' || CATI[ch] || ch === 'w' || KAPI.includes(ch)) {
    if (kon(0, -1) !== ai) m |= 1; if (kon(1, 0) !== ai) m |= 2; if (kon(0, 1) !== ai) m |= 4; if (kon(-1, 0) !== ai) m |= 8;
  } else if (ch === 'c' || ch === 'V' || ch === 'U' || ch === 'x') {
    if (kon(0, 1) !== 'duvar') m |= 4; if (kon(0, -1) !== 'duvar') m |= 1;
  }
  const v = ((x * 73856093) ^ (y * 19349663)) >>> 0 & 3;
  const animli = 'WBLgGuFkQOszeE'.includes(ch);
  const k = animli ? kare % 4 : 0;
  const anahtar = ch + h.zemin + m + '_' + v + '_' + k;
  let c = KARO_ON.get(anahtar);
  if (!c) { c = karoYap(ch, h.zemin, m, v, k); KARO_ON.set(anahtar, c); }
  return c;
}

// ------------------------------ YARATIKLAR ----------------------------
function karisim(a, b, t) { const x = rgb(a), y = rgb(b); return hexle(x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t); }
// Renk tonlu gölge (morumsu) ve sıcak ışık
const golgeR = (c, f = .72) => karisim(koyu(c, f), '#3a2a6a', .18);
const isikR = (c, f = .3) => karisim(acik(c, f), '#fff6d0', .25);
// 4 tonlu hacimli elips
function gElips(g, x, y, rx, ry, c) {
  elips(g, x, y, rx, ry, golgeR(c));
  elips(g, x - rx * .08, y - ry * .1, rx * .92, ry * .88, c);
  elips(g, x - rx * .28, y - ry * .34, rx * .5, ry * .4, isikR(c, .16));
  elips(g, x - rx * .4, y - ry * .48, rx * .2, ry * .15, isikR(c, .5));
}
// yuvarlatılmış kutu (robot vb.)
function gKutu(g, x, y, w, h, c) {
  kutuCiz(g, x, y, w, h, 3, golgeR(c));
  kutuCiz(g, x, y, w - 1.5, h - 1.8, 3, c);
  kutuCiz(g, x + 2, y + 1.5, w * .45, 2.4, 1.2, isikR(c, .4));
}
const YUZ = { yuvarlak: [0, 1, 1], oval: [0, 2, 1.05], uzun: [0, -1, .95], damla: [0, 3, .9], kus: [0, 1, 1], kaya: [0, 1, 1.05], tirtil: [7, -1, .85], koza: [0, -2, .9], hayalet: [0, -2, 1.05], kure: [0, 2, 1.05], kutu: [0, 0, 1], yun: [0, 1, 1] };
function yaratikCiz(g, s, arka, tip) {
  const Rr = s.r, K = s.kr, D = golgeR(Rr, .68), x = s.x || [];
  const var_ = n => x.includes(n);
  const atesli = tip === 'ates' || (tip === 'ejder' && s.ku === 'alev');
  const iris = (TIP[tip] || TIP.normal).renk;
  const [hx, hy, hs] = s.bas ? [0, -8, .9] : (YUZ[s.g] || [0, 1, 1]);
  const basUzayi = fn => { g.save(); g.translate(hx, hy); g.scale(hs, hs); fn(); g.restore(); };
  const by = s.bas ? 4 : 0; // gövde süsleri için kayma
  // ================= ARKADAKİLER =================
  if (var_('ipler')) { g.strokeStyle = '#e8e0f0'; g.lineWidth = .8; g.beginPath(); for (const sx of [-1, 1]) { g.moveTo(12 * sx, 6); g.lineTo(15 * sx, -30); } g.moveTo(0, -12); g.lineTo(0, -30); g.stroke(); }
  if (var_('salyangoz')) {
    const kc = '#e8a860';
    gElips(g, 7, -5, 13, 12, kc);
    g.strokeStyle = koyu(kc, .62); g.lineWidth = 1.6; g.beginPath();
    for (let a = 0; a < Math.PI * 4.2; a += .2) { const r2 = 10 - a * 1.9; g.lineTo(7 + Math.cos(a) * Math.max(.5, r2), -5 + Math.sin(a) * Math.max(.5, r2) * .92); }
    g.stroke();
    if (var_('yosun')) { for (const [a, b2, r2] of [[-2, -14, 4], [4, -17, 5], [11, -16, 4.5], [17, -10, 4]]) gElips(g, a, b2, r2, r2 * .8, '#5aa84a'); }
    if (var_('cicekKabuk')) { for (const [a, b2] of [[1, -18], [9, -20], [16, -14]]) { for (let i = 0; i < 5; i++) { const t = i / 5 * Math.PI * 2; elips(g, a + Math.cos(t) * 2.2, b2 + Math.sin(t) * 2.2, 1.8, 1.8, '#ff8ab8'); } elips(g, a, b2, 1.4, 1.4, '#ffe14a'); } }
  }
  if (s.ku === 'alev') { cokgen(g, [5, 7, 14, 2, 15, 6, 9, 10], Rr); elips(g, 15, -3, 5.5, 7.5, '#ff6a1a'); elips(g, 15, -2, 3.8, 5.2, '#ffa52a'); elips(g, 15, -1, 2.2, 3, '#ffe27a'); elips(g, 14.6, 0, 1, 1.4, '#fffbe0'); }
  if (s.ku === 'yuzgec') { cokgen(g, [7, 6, 18, -1, 17, 12], D); cokgen(g, [8, 6, 16, 1, 15, 9], acik(D, .25)); R(g, 11, 4, 4, .8, acik(D, .45)); }
  if (s.ku === 'kabarik') { gElips(g, 12, 4, 6, 6, K); gElips(g, 15, 0, 3.5, 3.5, K); }
  if (s.ku === 'simsek') { cokgen(g, [6, 6, 13, 4, 11, 0, 18, -6, 15, 1, 17, 2, 9, 9], '#e8b010'); cokgen(g, [8, 5, 12, 3.5, 11, 1, 15, -3, 14, 2, 15, 2.6, 10, 7], '#ffe85a'); }
  if (s.ku === 'uzun') { g.strokeStyle = D; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(7, 8); g.quadraticCurveTo(20, 8, 16, -6); g.stroke(); g.strokeStyle = Rr; g.lineWidth = 2; g.stroke(); if (tip === 'ejder') cokgen(g, [16, -6, 13, -10, 19, -11, 19, -5], K); }
  if (s.ku === 'igne') { cokgen(g, [-3.5, 9 + by, 3.5, 9 + by, 0, 18 + by], '#3a2a30'); cokgen(g, [-1.5, 10 + by, 1, 10 + by, 0, 15 + by], '#8a7a80'); }
  if (var_('sinek') || var_('sinekBuyuk')) {
    const b = var_('sinekBuyuk') ? 1.4 : 1;
    for (const sx of [-1, 1]) {
      g.save(); g.translate(7 * sx, -5 + by * .5); g.rotate(-.5 * sx);
      elips(g, 0, -6 * b, 4.5 * b, 8 * b, '#9ec8e8'); elips(g, -.5 * sx, -6.5 * b, 3.6 * b, 7 * b, '#e4f4ff'); elips(g, -1 * sx, -8 * b, 1.4 * b, 3 * b, '#ffffff');
      R(g, -.3, -12 * b, .7, 10 * b, '#b8d4ea'); g.restore();
    }
  }
  if (var_('kanat') || var_('kanatBuyuk')) {
    const b = var_('kanatBuyuk') ? 1.35 : 1, kc = s.g === 'kus' ? D : koyu(Rr, .8);
    for (const sx of [-1, 1]) {
      cokgen(g, [7 * sx, -1, 19 * b * sx, -10 * b, 18 * b * sx, 1, 16 * b * sx, 7 * b, 7 * sx, 7], golgeR(kc, .85));
      cokgen(g, [8 * sx, 0, 16 * b * sx, -7 * b, 15 * b * sx, 2, 8 * sx, 5], kc);
      cokgen(g, [9 * sx, 0, 15 * b * sx, -6 * b, 12 * b * sx, -1], isikR(kc, .2));
      for (let i = 0; i < 3; i++) R(g, (11 + i * 2.5) * b * sx - .5, (-3 + i * 2.5) * b, 1, 4, golgeR(kc, .75));
    }
  }
  if (var_('yarasaKanat') || var_('yarasaKanatBuyuk')) {
    const b = var_('yarasaKanatBuyuk') ? 1.35 : 1, kc = koyu(Rr, .78);
    for (const sx of [-1, 1]) {
      const p = [7, -2, 21 * b, -12 * b, 22 * b, 2 * b, 18 * b, 0, 16 * b, 6 * b, 12 * b, 3 * b, 9, 7];
      cokgen(g, p.map((v, i) => i % 2 ? v : v * sx), golgeR(kc, .8));
      cokgen(g, [8, -1, 19 * b, -9 * b, 19.5 * b, 0, 16 * b, -1, 14.5 * b, 3.5 * b, 11 * b, 1.5 * b, 9, 5].map((v, i) => i % 2 ? v : v * sx), karisim(kc, '#c87ab8', .25));
      g.strokeStyle = golgeR(kc, .6); g.lineWidth = .9; g.beginPath();
      for (const [ux, uy] of [[22, 2], [16, 6], [9, 7]]) { g.moveTo(8 * sx, -1); g.lineTo(ux * b * sx, uy * b); }
      g.stroke();
    }
  }
  if (var_('yuzgecYan')) for (const sx of [-1, 1]) { cokgen(g, [10 * sx, 0 + by, 19 * sx, -4 + by, 17 * sx, 7 + by], D); cokgen(g, [11 * sx, 1 + by, 17 * sx, -2 + by, 15 * sx, 5 + by], acik(D, .3)); }
  if (var_('kelebek')) { for (const sx of [-1, 1]) { gElips(g, 12 * sx, -6, 9, 8, '#f6a5d8'); gElips(g, 10 * sx, 7, 6.5, 5.5, '#9b6bd6'); elips(g, 13 * sx, -7, 3, 3, '#fff6a0'); elips(g, 13 * sx, -7, 1.5, 1.5, '#ff7ab8'); elips(g, 10 * sx, 7, 1.8, 1.8, '#ffffff'); } }
  if (var_('cicek') || var_('cicekBuyuk')) {
    const b = var_('cicekBuyuk') ? 1.4 : 1, cy = s.bas ? -1 : -11;
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; gElips(g, Math.cos(a) * 7 * b, cy + Math.sin(a) * 4 * b, 4.5 * b, 3.5 * b, '#ff7fa8'); }
    gElips(g, 0, cy, 3.5 * b, 2.6 * b, '#ffe14a');
  }
  if (var_('kabuk')) { gElips(g, 0, 3, 15.5, 11.5, '#7a5a3a'); elips(g, 0, 2, 13, 9, '#a8824e'); for (const [a, b] of [[-6, -2], [5, -3], [0, 5], [-7, 6], [7, 5]]) { elips(g, a, b, 3, 2.4, '#c8a068'); elips(g, a - .6, b - .6, 1.4, 1, '#e0c090'); } }
  if (var_('top')) { for (const sx of [-1, 1]) { R(g, 9 * sx - 2, -12, 4, 9, '#5a5a6a'); R(g, 9 * sx - 2, -12, 4, 2, '#8a8a9a'); R(g, 9 * sx - 2, -12, 1, 9, '#7a7a8a'); elips(g, 9 * sx, -12, 2, 1, '#222'); } }
  if (var_('dikenSirt')) { for (let i = 0; i < 9; i++) { const a = Math.PI + .15 + i / 8 * (Math.PI - .3); cokgen(g, [Math.cos(a) * 7, Math.sin(a) * 6 + 2, Math.cos(a) * 18, Math.sin(a) * 16 + 1, Math.cos(a + .18) * 8, Math.sin(a + .18) * 7 + 2], i % 2 ? '#ffd820' : koyu(Rr, .6)); } }
  if (var_('diken')) { for (let i = -2; i <= 2; i++) { cokgen(g, [i * 5 - 3, -6, i * 5, -16 + Math.abs(i) * 2, i * 5 + 3, -6], '#5a5a62'); cokgen(g, [i * 5 - 1.5, -7, i * 5, -14 + Math.abs(i) * 2, i * 5 + .5, -7], '#8a8a96'); } }
  if (var_('buzKristal') || var_('kristal')) {
    const cr = var_('kristal') ? ['#7ae8f8', '#c8a8ff', '#9ac8ff'] : ['#bfefff', '#e8faff', '#8ad8f0'];
    [[-9, -6, -14, -18], [0, -9, 1, -22], [9, -6, 14, -18], [-5, -8, -6, -16], [5, -8, 6, -16]].forEach(([a, b, c2, d2], i) => {
      cokgen(g, [a - 3, b, c2, d2, a + 3, b], koyu(cr[i % 3], .8)); cokgen(g, [a - 1.5, b, c2, d2 + 1, a + 1, b], cr[i % 3]); cokgen(g, [a - 1, b - 1, c2 - .3, d2 + 3, a, b - 1], '#ffffff');
    });
  }
  if (var_('bulut')) { for (const [a, b, r2] of [[-14, 6, 6], [14, 6, 6], [-10, 12, 5], [10, 12, 5], [0, 14, 6]]) gElips(g, a, b + (s.g === 'yun' ? 4 : 0), r2, r2 * .8, '#ffffff'); }
  if (var_('yele')) basUzayi(() => {
    for (let i = 0; i < 11; i++) { const a = Math.PI * .85 + i / 10 * Math.PI * 1.3; const c1 = atesli ? (i % 2 ? '#ff8c1a' : '#ffc23a') : (i % 2 ? koyu(Rr, .55) : koyu(Rr, .7)); gElips(g, Math.cos(a) * 12, Math.sin(a) * 11 + 1, 5.5, 5.5, c1); }
  });
  // ================= GÖVDE =================
  const ayakli = !var_('ayaksiz') && ['yuvarlak', 'oval', 'uzun', 'kaya', 'kure', 'kutu', 'yun'].includes(s.g);
  const ayak = (x0, y0, rx, ry) => { gElips(g, x0, y0, rx, ry, D); for (let i = -1; i <= 1; i++) R(g, x0 + i * rx * .45 - .3, y0 + ry * .3, .7, ry * .6, golgeR(D, .7)); };
  if (s.bas) {
    if (ayakli) { ayak(-6, 15, 4, 2.6); ayak(6, 15, 4, 2.6); }
    const rx = s.g === 'oval' || s.g === 'kaya' ? 13 : s.g === 'uzun' ? 9.5 : 11;
    if (s.g === 'hayalet') { gElips(g, 0, 5, rx, 9, Rr); cokgen(g, [-rx, 5, -rx, 14, -6, 11, -2, 15, 2, 11, 6, 15, rx, 11, rx, 5], Rr); cokgen(g, [rx * .4, 6, rx, 6, rx, 11, 6, 15, 4, 11], golgeR(Rr, .85)); }
    else if (s.g === 'kaya') { cokgen(g, [-13, 14, -14, 3, -8, -2, 8, -2, 14, 3, 13, 14], Rr); cokgen(g, [4, 0, 13, 4, 12, 13, 5, 13], golgeR(Rr, .82)); cokgen(g, [-11, 4, -7, 0, -3, 0, -8, 5], isikR(Rr, .25)); }
    else if (s.g === 'kutu') gKutu(g, -10, -1, 20, 16, Rr);
    else if (s.g === 'yun') { for (const [a, b2, r2] of [[-9, 4, 6], [9, 4, 6], [-6, 10, 6.5], [6, 10, 6.5], [0, 3, 7], [0, 11, 7], [-11, 9, 5], [11, 9, 5]]) gElips(g, a, b2, r2, r2 * .9, K); }
    else gElips(g, 0, 6, rx, 9, Rr);
    if (!arka && s.g !== 'yun' && s.g !== 'kutu') gElips(g, 0, 8, rx * .55, 5.5, K);
    if (!arka && s.g === 'kutu') { kutuCiz(g, -6, 4, 12, 8, 2, golgeR(K, .85)); kutuCiz(g, -5.5, 4.5, 10.5, 6.8, 2, K); R(g, -3, 6, 2, 2, '#ff5a5a'); R(g, 1, 6, 2, 2, '#5aff8a'); }
    if (var_('ayaksiz')) { cokgen(g, [-8, 10, 0, 17, 10, 14, 18, 16, 10, 8], Rr); }
  } else {
    if (ayakli) { ayak(-5.5, 11.5, 3.8, 2.4); ayak(5.5, 11.5, 3.8, 2.4); }
    switch (s.g) {
      case 'yuvarlak': gElips(g, 0, 2, 11, 10, Rr); if (!arka) gElips(g, 0, 6.5, 6.5, 4.6, K); break;
      case 'oval': gElips(g, 0, 3, 13.5, 9.5, Rr); if (!arka && !var_('salyangoz')) gElips(g, 0, 6.5, 8.5, 4.5, K); if (!arka && var_('salyangoz')) gElips(g, -2, 7, 8, 3.5, K); break;
      case 'uzun': gElips(g, 0, 2, 9.5, 12, Rr); if (!arka) gElips(g, 0, 6, 5.5, 6, K); if (var_('ayaksiz')) cokgen(g, [-6, 10, 2, 15, 12, 12, 19, 15, 11, 6], Rr); break;
      case 'damla': cokgen(g, [0, -15, -8.5, 0, 8.5, 0], Rr); gElips(g, 0, 4, 10, 8.5, Rr); cokgen(g, [-1, -13, -4, -4, -1, -6], isikR(Rr, .4)); if (!arka) gElips(g, 0, 7, 6, 3.8, K); break;
      case 'kus': gElips(g, 0, 2, 10, 9, Rr); if (!arka) gElips(g, 0, 5, 6, 5, K); R(g, -4, 10, 2, 3, '#f0a020'); R(g, 2, 10, 2, 3, '#f0a020'); R(g, -5, 12.5, 4, 1, '#c87a10'); R(g, 1, 12.5, 4, 1, '#c87a10'); break;
      case 'kaya': cokgen(g, [-12, 11, -13, -1, -7, -9, 4, -10, 12, -3, 13, 11], Rr); cokgen(g, [4, -10, 12, -3, 13, 11, 5, 11], golgeR(Rr, .82)); cokgen(g, [-8, -6, -3, -8, -5, -3], isikR(Rr, .35)); if (!arka) gElips(g, -1, 6, 6, 3, K); break;
      case 'tirtil': gElips(g, -9, 8, 6, 5, Rr); gElips(g, -1, 6, 7, 6, Rr); gElips(g, 7, 0, 8.5, 7.5, Rr); if (!arka) { elips(g, -9, 10, 3, 2, K); elips(g, -1, 9, 3.5, 2.5, K); } R(g, 4, -8, 1, 3, D); R(g, 9, -8, 1, 3, D); elips(g, 4.5, -8.5, 1.2, 1.2, '#ffd84a'); elips(g, 9.5, -8.5, 1.2, 1.2, '#ffd84a'); break;
      case 'koza': g.save(); g.strokeStyle = '#8a7a5a'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -18); g.lineTo(0, -11); g.stroke(); g.restore(); gElips(g, 0, 2, 9, 13, Rr); for (let i = -8; i <= 10; i += 4) R(g, -8 + Math.abs(i) * .2, i, 16 - Math.abs(i) * .4, 1, koyu(Rr, .78)); break;
      case 'hayalet': gElips(g, 0, -1, 11, 10, Rr); cokgen(g, [-11, -1, -11, 12, -6, 8, -2, 13, 2, 8, 6, 13, 11, 8, 11, -1], Rr); cokgen(g, [5, 0, 11, -1, 11, 8, 6, 13, 4, 8], golgeR(Rr, .85)); elips(g, -4, -5, 3.5, 2.5, isikR(Rr, .4)); break;
      case 'kure': gElips(g, 0, 2, 11.5, 11.5, Rr); if (!var_('ugur')) R(g, -11, 2, 22, 2, koyu(Rr, .75)); if (!arka) { elips(g, 0, 7, 5, 3, K); } break;
      case 'kutu': gKutu(g, -11, -9, 22, 21, Rr); if (!arka) { kutuCiz(g, -5, 6, 10, 4, 1.5, K); } break;
      case 'yun': for (const [a, b2, r2] of [[-8, -2, 6], [8, -2, 6], [-6, 6, 6.5], [6, 6, 6.5], [0, -4, 7], [0, 6, 7], [0, 1, 8]]) gElips(g, a, b2, r2, r2 * .9, K); break;
    }
  }
  // ---- desenler (yalnızca gövdenin üstüne)
  const desen = fn => { g.save(); g.globalCompositeOperation = 'source-atop'; fn(); g.restore(); };
  if (var_('cizgi')) desen(() => { for (const yy of (s.bas ? [4, 9.5] : [1, 6.5])) { R(g, -16, yy, 32, 2.6, '#3a2a2e'); R(g, -16, yy + 2.6, 32, .6, '#5a4a40'); } });
  if (var_('ugur')) desen(() => {
    R(g, -.6, -12 + by, 1.4, 26, '#2a2230');
    for (const [a, b2, r2] of [[-6, -4, 2.6], [6, -4, 2.6], [-8, 4, 2.2], [8, 4, 2.2], [-4, 9, 1.8], [4, 9, 1.8]]) elips(g, a, b2 + by, r2, r2, '#2a2230');
    elips(g, 0, -8 + by, 10, 5, '#2a2230');
  });
  // ================= ÖN EKLER (gövde) =================
  if (var_('benek')) for (const [a, b] of [[-6, 0], [5, -2], [7, 6], [-4, 8], [0, -5]]) elips(g, a, b + by, 1.8, 1.4, acik(Rr, .45));
  if (var_('pul')) { g.strokeStyle = isikR(Rr, .3); g.lineWidth = .8; g.beginPath(); for (const [a, b2] of [[-6, -1], [0, -3], [6, -1], [-3, 3], [3, 3]]) { g.moveTo(a - 2, b2 + by); g.quadraticCurveTo(a, b2 + 2 + by, a + 2, b2 + by); } g.stroke(); }
  if (var_('zirh')) for (const sx of [-1, 1]) { cokgen(g, [8 * sx, -1 + by, 14 * sx, 2 + by, 13 * sx, 10 + by, 8 * sx, 9 + by], '#6a6a7e'); cokgen(g, [9 * sx, 0 + by, 12 * sx, 2 + by, 11 * sx, 6 + by], '#b8b8cc'); R(g, 10.5 * sx - .5, 7 + by, 1, 1, '#e8e8f8'); }
  if (var_('lav')) { g.strokeStyle = '#ffb030'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-6, 2); g.lineTo(-3, 6); g.lineTo(-5, 10); g.moveTo(5, 0); g.lineTo(7, 5); g.lineTo(4, 9); g.stroke(); }
  if (var_('simsekCizgi')) { cokgen(g, [-4, -2 + by, 1, -2 + by, -1, 2 + by, 3, 2 + by, -3, 10 + by, -1, 4 + by, -5, 4 + by], '#ffd820'); }
  if (var_('dikis')) { g.strokeStyle = '#5a3a4a'; g.lineWidth = .8; g.beginPath(); g.moveTo(4, -2 + by); g.lineTo(5, 10 + by); for (let i = 0; i < 4; i++) { g.moveTo(3, i * 3 + by); g.lineTo(6.5, i * 3 + .5 + by); } g.stroke(); R(g, -9, 3 + by, 5, 4, karisim(Rr, '#a0c8e0', .5)); R(g, -9, 3 + by, 5, .6, '#5a3a4a'); }
  if (var_('damlama')) for (const [a, b2, r2] of [[-7, 12, 2], [1, 13.5, 2.4], [8, 11.5, 1.8], [-11, 6, 1.6]]) { elips(g, a, b2 - 2, r2 * .7, 2.5, Rr); gElips(g, a, b2, r2, r2 * 1.1, Rr); }
  if (var_('penguenYuz')) { gElips(g, 0, 3, 7.5, 10.5, K); }
  if (var_('yuzgecKol')) for (const sx of [-1, 1]) { g.save(); g.translate(9.5 * sx, 1); g.rotate(.45 * sx); gElips(g, 0, 4, 2.6, 7, D); g.restore(); }
  if (var_('kollar')) { const yk = s.bas ? 6 : 3; gElips(g, -11, yk, 3.5, 2.6, Rr); gElips(g, 11, yk, 3.5, 2.6, Rr); }
  if (var_('pence')) { const yk = s.bas ? 16 : 12.5; for (const sx of [-1, 1]) for (let i = -1; i <= 1; i++) { R(g, 6 * sx + i * 1.6 - .4, yk, .9, 1.8, '#f4f0e0'); } }
  if (var_('vida')) { for (const vx of [-13, 10]) { R(g, vx, 1, 3, 3, '#8a8a9a'); R(g, vx + 1, 2, 1, 1, '#ddd'); } }
  if (var_('fener')) { const fy = s.bas ? 8 : 4; R(g, -5, fy - 6, 10, 2, '#3a3a4a'); gElips(g, 0, fy, 5.5, 6.5, '#7ad0ff'); elips(g, 0, fy + 1, 3, 4, '#d8f4ff'); elips(g, 0, fy + 2, 1.5, 2, '#ffffff'); R(g, -5, fy + 6, 10, 2, '#3a3a4a'); }
  // ================= KAFA =================
  if (s.bas) basUzayi(() => {
    if (s.g === 'kaya') { cokgen(g, [-10, 6, -11, -4, -5, -10, 5, -10, 11, -4, 10, 6], Rr); cokgen(g, [5, -10, 11, -4, 10, 6, 4, 6], golgeR(Rr, .82)); cokgen(g, [-8, -4, -4, -8, -1, -8, -6, -2], isikR(Rr, .25)); }
    else if (s.g === 'kure') { gElips(g, 0, 0, 10, 9.5, Rr); if (!var_('ugur')) R(g, -10, -2, 20, 1.5, koyu(Rr, .75)); else elips(g, 0, -4, 8, 5, '#2a2230'); }
    else if (s.g === 'kutu') gKutu(g, -10, -9, 20, 16, Rr);
    else gElips(g, 0, 0, s.g === 'kus' ? 9 : 10, 9.5, Rr);
    if (s.g === 'yun') for (const [a, b2, r2] of [[-5, -9, 4], [0, -11, 4.5], [5, -9, 4]]) gElips(g, a, b2, r2, r2 * .85, K);
  });
  // ================= BAŞ SÜSLERİ VE YÜZ =================
  basUzayi(() => {
    const K2 = K;
    switch (s.k) {
      case 'sivri': for (const sx of [-1, 1]) { cokgen(g, [9 * sx, -2, 8 * sx, -16, 2 * sx, -7], Rr); cokgen(g, [7.5 * sx, -4, 7.5 * sx, -12, 4 * sx, -7], K2); cokgen(g, [8.2 * sx, -6, 8 * sx, -14, 7 * sx, -9], isikR(Rr, .3)); } break;
      case 'kedi': for (const sx of [-1, 1]) { cokgen(g, [10 * sx, -3, 8 * sx, -15, 2 * sx, -8], Rr); cokgen(g, [8.5 * sx, -5, 7.5 * sx, -12, 4 * sx, -8], '#f8a8b8'); } break;
      case 'uzun': for (const sx of [-1, 1]) { g.save(); g.translate(5 * sx, -8); g.rotate(.18 * sx); gElips(g, 0, -8, 3.4, 9, Rr); elips(g, 0, -8, 1.6, 6.5, '#f8b8c8'); g.restore(); } break;
      case 'yuvarlak': for (const sx of [-1, 1]) { gElips(g, 8.5 * sx, -6.5, 4.2, 4.2, s.g === 'yun' ? Rr : Rr); elips(g, 8.5 * sx, -6.5, 2.2, 2.2, '#f8b8c8'); } break;
      case 'yaprak': for (const sx of [-1, 1]) { cokgen(g, [5 * sx, -6, 15 * sx, -15, 11 * sx, -4], '#2e8a34'); cokgen(g, [6 * sx, -6, 13 * sx, -13, 10 * sx, -5], '#5ac04a'); R(g, 9 * sx - .4, -10, .8, 4, '#9be07a'); } break;
      case 'boynuz': for (const sx of [-1, 1]) { cokgen(g, [7 * sx, -6, 12 * sx, -19, 3 * sx, -8], '#b8a888'); cokgen(g, [6 * sx, -7, 10 * sx, -16, 4.5 * sx, -8], '#efe8d8'); } break;
      case 'tepe': cokgen(g, [-2, -7, -1, -18, 3, -13, 6, -17, 5, -7], '#e04a3a'); cokgen(g, [-1, -8, -.5, -15, 2, -11], '#ff8a6a'); break;
      case 'anten': g.strokeStyle = '#3a2a4a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-3, -8); g.quadraticCurveTo(-6, -13, -7, -17); g.moveTo(3, -8); g.quadraticCurveTo(6, -13, 7, -17); g.stroke(); gElips(g, -7, -17, 2.2, 2.2, '#ffd840'); gElips(g, 7, -17, 2.2, 2.2, '#ffd840'); break;
      case 'diken': for (const a of [-6, 0, 6]) { cokgen(g, [a - 3, -8, a, -16, a + 3, -8], D); cokgen(g, [a - 1, -9, a, -14, a + .5, -9], acik(D, .3)); } break;
      case 'yuzgec': cokgen(g, [-3, -7, 1, -18, 6, -7], D); cokgen(g, [-1, -8, 1, -15, 4, -8], acik(D, .3)); break;
      case 'baykus': for (const sx of [-1, 1]) { cokgen(g, [3 * sx, -7, 11 * sx, -16, 9 * sx, -4], D); cokgen(g, [5 * sx, -7, 10 * sx, -13, 8.5 * sx, -6], acik(D, .25)); } break;
    }
    if (var_('kivrikBoynuz')) for (const sx of [-1, 1]) { gElips(g, 10.5 * sx, -3, 4.8, 4.8, '#d8c49a'); elips(g, 10.5 * sx, -3, 2.8, 2.8, '#a88e62'); elips(g, 10.8 * sx, -2.8, 1.4, 1.4, '#e8d8b0'); }
    if (var_('filiz')) { R(g, -.7, -16, 1.4, 8, '#3d8a2a'); cokgen(g, [0, -15, -9, -20, -6, -12], '#4caf50'); cokgen(g, [0, -15, 9, -20, 6, -12], '#6ac860'); cokgen(g, [-1, -15, -6, -18, -5, -14], '#8ad878'); }
    if (var_('sapka')) { gElips(g, 0, -6, 16, 9, '#d8403a'); elips(g, -7, -9, 2.8, 2.2, '#fff'); elips(g, 6, -11, 3.2, 2.4, '#fff'); elips(g, 1, -4, 2.2, 1.7, '#fff'); elips(g, 11, -5, 1.8, 1.4, '#fff'); }
    if (var_('kurbaga')) { for (const sx of [-1, 1]) gElips(g, 6 * sx, -8, 4.8, 4.8, Rr); }
    if (var_('yosun') && !var_('salyangoz')) { for (const [a, b2, r2] of [[-7, -8, 3.6], [-2, -10, 4], [4, -10, 4], [8, -7, 3.4]]) gElips(g, a, b2, r2, r2 * .8, '#5aa84a'); R(g, -9, -6, 1.2, 4, '#4a9a3a'); R(g, 9, -5, 1.2, 3, '#4a9a3a'); }
    if (var_('tac')) { const ty = var_('sapka') ? -14 : -9; cokgen(g, [-7, ty, -7, ty - 6, -4, ty - 3, 0, ty - 8, 4, ty - 3, 7, ty - 6, 7, ty], '#e8b830'); cokgen(g, [-6, ty, -6, ty - 4, -4, ty - 2, 0, ty - 6, 0, ty], '#ffd860'); R(g, -7, ty - 1, 14, 1.5, '#b8881a'); elips(g, 0, ty - 3, 1.3, 1.3, '#e83a5a'); }
    // ---- yüz
    if (arka) return;
    const fy = var_('sapka') ? 3 : -1;
    const yanak = (cx, cy) => elips(g, cx, cy, 1.9, 1.1, karisim(Rr, '#ff6a8a', .55));
    if (var_('ekran')) {
      kutuCiz(g, -7.5, fy - 5, 15, 9.5, 2, '#14202e', '#3a4a5e', .8);
      R(g, -4.5, fy - 2.5, 2, 3, '#5af0ff'); R(g, 2.5, fy - 2.5, 2, 3, '#5af0ff'); R(g, -4.5, fy - 2.5, 1, 1, '#d8ffff'); R(g, 2.5, fy - 2.5, 1, 1, '#d8ffff');
      R(g, -2, fy + 1.8, 4, .8, '#5af0ff'); R(g, -3, fy + 1, 1, .8, '#5af0ff'); R(g, 2, fy + 1, 1, .8, '#5af0ff');
      return;
    }
    if (var_('kurbaga')) {
      for (const sx of [-1, 1]) { elips(g, 6 * sx, -8, 3.2, 3.2, '#fff'); elips(g, 6 * sx, -7.8, 1.9, 2.3, '#1a1a2a'); elips(g, 6 * sx, -7, 1.2, 1.1, iris); R(g, 6 * sx - 1.2, -9.6, 1.1, 1.1, '#fff'); }
      g.strokeStyle = '#1a3a2a'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 5.5, .2 * Math.PI, .8 * Math.PI); g.stroke();
      yanak(-7, 1); yanak(7, 1);
    } else {
      const gz = s.goz || 'normal';
      if (gz === 'iri') {
        for (const sx of [-1, 1]) {
          elips(g, 4.5 * sx, fy, 4.6, 4.4, acik(Rr, .55));
          elips(g, 4.5 * sx, fy, 3.4, 3.4, '#2a1a1a'); elips(g, 4.5 * sx, fy, 2.7, 2.7, '#f8b830'); elips(g, 4.5 * sx, fy + .6, 1.8, 1.6, '#e88a10');
          elips(g, 4.5 * sx, fy, 1.3, 1.5, '#1a1a2a'); R(g, 4.5 * sx - 2, fy - 2, 1.2, 1.2, '#fff'); R(g, 4.5 * sx + 1, fy + 1, .8, .8, '#fff');
        }
      } else if (gz === 'dugme') {
        for (const sx of [-1, 1]) {
          const c1 = sx < 0 ? '#2a2a3a' : '#3a3a6a';
          elips(g, 4 * sx, fy, 2.8, 2.8, c1); elips(g, 4 * sx, fy, 2, 2, acik(c1, .25));
          for (const [a, b2] of [[-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) R(g, 4 * sx + a - .35, fy + b2 - .35, .7, .7, '#d8d0e8');
        }
      } else {
        const er = gz === 'kucuk' ? [1.3, 1.5] : gz === 'parlak' ? [2.7, 3.3] : [2.3, 2.9];
        for (const sx of [-1, 1]) {
          const ex = 4 * sx;
          elips(g, ex, fy, er[0], er[1], '#1a1a2a');
          if (gz !== 'kucuk') {
            elips(g, ex, fy + er[1] * .38, er[0] * .78, er[1] * .5, iris);
            elips(g, ex, fy + er[1] * .5, er[0] * .45, er[1] * .26, acik(iris, .45));
            R(g, ex - er[0] * .7, fy - er[1] * .75, 1.4, 1.4, '#fff');
            R(g, ex + er[0] * .25, fy + er[1] * .15, .8, .8, '#fff');
            if (gz === 'parlak') R(g, ex - er[0] * .1, fy - er[1] * .9, .7, .7, '#e8f4ff');
          } else R(g, ex - .6, fy - .8, .8, .8, '#fff');
          yanak(7.2 * sx, fy + 3.2);
        }
        if (gz === 'kizgin') {
          for (const sx of [-1, 1]) cokgen(g, [7 * sx, fy - 4.6, 1.2 * sx, fy - 3, 1.2 * sx, fy - 1.6, 7 * sx, fy - 2.6], Rr);
          g.strokeStyle = '#1a1a2a'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-7, fy - 4.4); g.lineTo(-1.5, fy - 2.6); g.moveTo(7, fy - 4.4); g.lineTo(1.5, fy - 2.6); g.stroke();
        }
      }
      if (s.g === 'kus' || var_('gaga')) { cokgen(g, [-2.6, fy + 2, 2.6, fy + 2, 0, fy + 6], '#f5b830'); cokgen(g, [-2.6, fy + 2, 2.6, fy + 2, 0, fy + 3.5], '#ffd870'); }
      else if (s.k === 'kedi') { g.strokeStyle = '#4a1a1a'; g.lineWidth = .8; g.beginPath(); g.arc(-1, fy + 2.6, 1, .1 * Math.PI, .9 * Math.PI); g.arc(1, fy + 2.6, 1, .1 * Math.PI, .9 * Math.PI); g.stroke(); R(g, -.6, fy + 1.4, 1.2, .8, '#e87890'); }
      else {
        const gz2 = s.goz || 'normal';
        if (gz2 === 'kizgin') { cokgen(g, [-2.4, fy + 2.6, 2.4, fy + 2.6, 1.6, fy + 4.4, -1.6, fy + 4.4], '#5a1a2a'); cokgen(g, [-2, fy + 2.6, -1.2, fy + 4.6, -.4, fy + 2.6], '#fff'); cokgen(g, [.4, fy + 2.6, 1.2, fy + 4.6, 2, fy + 2.6], '#fff'); }
        else { cokgen(g, [-2, fy + 2.2, 2, fy + 2.2, 1.2, fy + 3.8, -1.2, fy + 3.8], '#6a1a2a'); elips(g, 0, fy + 3.4, .9, .5, '#ff7a8a'); }
      }
    }
    if (var_('burun')) { gElips(g, 0, fy + 3, 3.2, 2.4, '#f08aa0'); }
    if (var_('biyik')) { g.strokeStyle = '#3a3a4a'; g.lineWidth = .7; g.beginPath(); for (const sx of [-1, 1]) { g.moveTo(3 * sx, fy + 3); g.lineTo(11 * sx, fy + 1); g.moveTo(3 * sx, fy + 4); g.lineTo(11 * sx, fy + 5); } g.stroke(); }
    if (var_('dis')) for (const sx of [-1, 1]) cokgen(g, [2 * sx, fy + 3, 3.5 * sx, fy + 3, 3 * sx, fy + 7.5], '#fffaf0');
    if (var_('sakal')) { cokgen(g, [-5, fy + 4, 5, fy + 4, 3, fy + 11, 0, fy + 14, -3, fy + 11], '#6aa858'); cokgen(g, [-3, fy + 5, 0, fy + 5, -1, fy + 11], '#8ac878'); }
    if (var_('dikis')) { g.strokeStyle = '#5a3a4a'; g.lineWidth = .7; g.beginPath(); g.moveTo(-9, fy - 5); g.lineTo(-6, fy - 7); g.moveTo(-8.5, fy - 7); g.lineTo(-6.5, fy - 4.5); g.stroke(); }
  });
}
// Yaratık için piksel son işlem: renk tonlu kontur, kenar ışığı ve gölgesi
function yaratikPikselle(c, golge) {
  const W = c.width, H = c.height, g = c.getContext('2d'), id = g.getImageData(0, 0, W, H), d = id.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
  const k = new Uint8ClampedArray(d);
  const op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && k[(y * W + x) * 4 + 3] > 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (k[i + 3]) {
      if (golge) { const v = golge === 'beyaz' ? 255 : 46; d[i] = d[i + 1] = d[i + 2] = v; if (golge !== 'beyaz') d[i + 2] = 70; continue; }
      let f = 1;
      if (!op(x + 1, y + 1)) f = .8; else if (!op(x + 2, y + 2) && !op(x + 1, y + 2)) f = .9;
      if (f < 1) { d[i] = k[i] * f + 18 * (1 - f); d[i + 1] = k[i + 1] * f + 8 * (1 - f); d[i + 2] = k[i + 2] * f + 46 * (1 - f); }
      else if (!op(x - 1, y - 1) && !op(x - 1, y)) { d[i] = k[i] + (255 - k[i]) * .22; d[i + 1] = k[i + 1] + (255 - k[i + 1]) * .22; d[i + 2] = k[i + 2] + (240 - k[i + 2]) * .2; }
      continue;
    }
    // dış kontur: komşu rengin koyusu
    let n = 0, r = 0, gg = 0, bb = 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (op(x + dx, y + dy)) { const j = ((y + dy) * W + x + dx) * 4; r += k[j]; gg += k[j + 1]; bb += k[j + 2]; n++; }
    if (!n) continue;
    if (golge) { d[i] = 20; d[i + 1] = 16; d[i + 2] = 34; d[i + 3] = 255; continue; }
    const alt = op(x, y - 1) ? .7 : 1;
    d[i] = (r / n * .3 + 24 * .7) * alt; d[i + 1] = (gg / n * .26 + 18 * .7) * alt; d[i + 2] = (bb / n * .3 + 44 * .7) * alt; d[i + 3] = 255;
  }
  g.putImageData(id, 0, 0); return c;
}
const RESIM = {};
function yaratikResmi(tur, arka = false, golge = false) {
  const anahtar = tur + (arka ? 'A' : '') + (golge || '');
  if (RESIM[anahtar]) return RESIM[anahtar];
  const T = TUR[tur], c = tuval(64, 64), g = c.getContext('2d');
  g.translate(32, 36); const k = [.82, .95, 1.05][T.asama - 1] * (T.s.boy || 1) * 1.2; g.scale(k, k);
  yaratikCiz(g, T.s, arka, T.tip);
  g.setTransform(1, 0, 0, 1, 0, 0);
  yaratikPikselle(c, golge);
  return RESIM[anahtar] = c;
}
const URL_ON = {};
function resimURL(tur, golge) {
  const k = tur + (golge ? 'G' : '');
  if (URL_ON[k]) return URL_ON[k];
  const c = tuval(128, 128), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  g.drawImage(yaratikResmi(tur, false, golge ? 'koyu' : false), 0, 0, 128, 128);
  return URL_ON[k] = c.toDataURL();
}

// ------------------------------ KARAKTERLER ----------------------------
// stil: ten, sac, sacTip (kisa|uzun|kel|atkuyrugu|diken), ust, alt, sapka, canta, maske, pelerin, sakal
const KISI_ON = {};
function kisiResmi(st, yon, kare) {
  const anahtar = JSON.stringify(st) + yon + kare;
  if (KISI_ON[anahtar]) return KISI_ON[anahtar];
  const c = tuval(16, 20), g = c.getContext('2d');
  const ten = st.ten || '#f2c79b', tenK = koyu(ten, .82), sac = st.sac || '#4a2a1a', sacA = acik(sac, .2), ust = st.ust || '#3b6fd8', ustK = koyu(ust, .75), alt = st.alt || '#34344a';
  const yan = yon === 'sol' || yon === 'sag', arka = yon === 'yukari';
  const ad = kare % 2 === 1 ? (kare === 1 ? 1 : -1) : 0;
  // pelerin arkada
  if (st.pelerin && !arka) { R(g, 3, 9, 10, 9, koyu(st.pelerin, .7)); }
  // bacaklar
  if (yan) { R(g, 6, 14, 2, 4 - (ad > 0 ? 1 : 0), alt); R(g, 8, 14, 2, 4 - (ad < 0 ? 1 : 0), koyu(alt, .8)); R(g, 6 + (ad > 0 ? -1 : 0), 17, 3, 1, '#2a2a2a'); R(g, 8 + (ad < 0 ? 1 : 0), 17 - (ad < 0 ? 1 : 0), 3, 1, '#2a2a2a'); }
  else { R(g, 5, 14, 2, ad > 0 ? 3 : 4, alt); R(g, 9, 14, 2, ad < 0 ? 3 : 4, alt); R(g, 5, ad > 0 ? 16 : 17, 3, 1, '#2a2a2a'); R(g, 8, ad < 0 ? 16 : 17, 3, 1, '#2a2a2a'); }
  // gövde
  if (yan) { R(g, 5, 9, 6, 6, ust); R(g, yon === 'sol' ? 9 : 5, 9, 2, 6, ustK); }
  else { R(g, 4, 9, 8, 6, ust); R(g, 10, 9, 2, 6, ustK); R(g, 4, 13, 8, 1, koyu(alt, 1)); if (!arka) R(g, 7, 9, 2, 1, acik(ust, .35)); }
  if (st.canta && (arka || yan)) { if (arka) { R(g, 4, 9, 8, 5, st.canta); R(g, 5, 10, 6, 1, acik(st.canta, .3)); } else R(g, yon === 'sol' ? 10 : 3, 9, 3, 5, st.canta); }
  if (st.amblem && !arka && !yan) { R(g, 6, 10, 4, 3, st.amblem); R(g, 7, 11, 2, 1, ust); }
  if (st.pelerin && arka) { R(g, 3, 9, 10, 9, st.pelerin); R(g, 3, 9, 10, 1, acik(st.pelerin, .3)); }
  // kollar
  if (yan) { const kx = yon === 'sol' ? 7 : 7; R(g, kx, 10 + (ad ? 0 : 0), 2, 4, ustK); R(g, kx, 14, 2, 1, ten); }
  else { R(g, 3, 9 + (ad > 0 ? 1 : 0), 1, 4, ust); R(g, 12, 9 + (ad < 0 ? 1 : 0), 1, 4, ustK); R(g, 3, 13 + (ad > 0 ? 1 : 0), 1, 1, ten); R(g, 12, 13 + (ad < 0 ? 1 : 0), 1, 1, ten); }
  // baş
  R(g, 4, 2, 8, 7, ten); R(g, 4, 8, 8, 1, tenK);
  const st2 = st.sacTip || 'kisa';
  if (st2 !== 'kel') {
    R(g, 4, 1, 8, 3, sac); R(g, 5, 1, 4, 1, sacA);
    if (arka) { R(g, 4, 1, 8, 7, sac); R(g, 5, 2, 3, 1, sacA); }
    else if (yan) { if (yon === 'sol') { R(g, 8, 1, 4, 6, sac); } else { R(g, 4, 1, 4, 6, sac); } }
    else { R(g, 4, 3, 1, 3, sac); R(g, 11, 3, 1, 3, sac); R(g, 5, 3, 2, 1, sac); R(g, 9, 3, 1, 1, sac); }
    if (st2 === 'uzun') { if (arka) R(g, 3, 4, 10, 7, sac); else if (yan) R(g, yon === 'sol' ? 9 : 4, 4, 3, 7, sac); else { R(g, 3, 3, 1, 8, sac); R(g, 12, 3, 1, 8, sac); } }
    if (st2 === 'atkuyrugu') { if (arka) R(g, 7, 7, 2, 5, sac); else if (yan) R(g, yon === 'sol' ? 12 : 2, 3, 2, 5, sac); }
    if (st2 === 'diken') { R(g, 4, 0, 1, 1, sac); R(g, 7, 0, 1, 1, sac); R(g, 10, 0, 1, 1, sac); }
  } else if (!arka) { R(g, 4, 2, 8, 1, tenK); }
  else R(g, 4, 2, 8, 6, tenK);
  if (!arka) {
    if (yan) { const ex = yon === 'sol' ? 5 : 10; R(g, ex, 5, 1, 2, '#1a1a2a'); R(g, yon === 'sol' ? 4 : 11, 6, 1, 1, tenK); }
    else { R(g, 6, 5, 1, 2, '#1a1a2a'); R(g, 9, 5, 1, 2, '#1a1a2a'); R(g, 7, 7, 2, 1, tenK); }
    if (st.sakal) { if (yan) R(g, yon === 'sol' ? 4 : 8, 7, 4, 2, st.sac || '#aaa'); else R(g, 5, 7, 6, 2, st.sac || '#aaa'); }
    if (st.maske) { if (yan) R(g, yon === 'sol' ? 4 : 7, 6, 5, 3, st.maske); else R(g, 4, 6, 8, 3, st.maske); }
  }
  if (st.sapka) {
    const sp = st.sapka;
    R(g, 3, 0, 10, 3, sp); R(g, 4, 0, 5, 1, acik(sp, .3));
    if (st.sapkaTip !== 'bere') {
      if (yon === 'asagi') R(g, 4, 3, 8, 1, koyu(sp, .7));
      if (yon === 'sol') R(g, 1, 2, 4, 1, koyu(sp, .7));
      if (yon === 'sag') R(g, 11, 2, 4, 1, koyu(sp, .7));
      if (st.sapkaLogo && !arka && !yan) R(g, 7, 1, 2, 1, st.sapkaLogo);
    }
  }
  pikselle(c, [0x22, 0x1c, 0x2e], 100);
  return KISI_ON[anahtar] = c;
}
const OYUNCU_STIL = { sac: '#5a3a1a', sacTip: 'kisa', ust: '#3b6fd8', alt: '#2e3a5a', sapka: '#d0383a', sapkaLogo: '#ffffff', canta: '#e8b030' };
