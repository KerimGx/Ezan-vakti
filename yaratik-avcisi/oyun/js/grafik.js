"use strict";
// =====================================================================
//  Grafik: piksel karolar (otomatik kenar), ottomonlar, karakterler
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
const KAPI = 'HMJDAE)';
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

// ------------------------------ OTTOMONLAR ----------------------------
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
function cizgiC(g, renk, kalin, nokta) { g.strokeStyle = renk; g.lineWidth = kalin; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(nokta[0], nokta[1]); for (let i = 2; i < nokta.length; i += 4) g.quadraticCurveTo(nokta[i], nokta[i + 1], nokta[i + 2], nokta[i + 3]); g.stroke(); }
// bacak: (x, üst y, alt y, genişlik)
function bacak(g, x, y0, y1, w, c) {
  kutuCiz(g, x - w / 2, y0, w, y1 - y0, w * .45, golgeR(c, .8));
  kutuCiz(g, x - w / 2, y0, w - 1, y1 - y0 - 1, w * .45, c);
  R(g, x - w / 2 + .8, y0 + 1, 1, (y1 - y0) * .6, isikR(c, .2));
  elips(g, x, y1 - 1, w * .62, 1.8, golgeR(c, .75));
  for (let i = -1; i <= 1; i++) R(g, x + i * w * .25 - .3, y1 - 1.6, .6, 1.4, golgeR(c, .55));
}
// Yüz konumu (ayrı kafası olmayanlarda): [x, y, ölçek]
const YUZ = {
  yuvarlak: [0, 1, 1], oval: [0, 2, 1.05], uzun: [0, -1, .95], damla: [0, 3, .9], kus: [0, 1, 1], kaya: [0, 1, 1.05], tirtil: [7, -1, .85], koza: [0, -2, .9],
  hayalet: [0, -2, 1.05], kure: [0, 2, 1.05], kutu: [0, 0, 1], yun: [0, 1, 1], dortayak: [-9, -2, .85], insan: [0, -4, .9], golem: [0, -4, .85], dik: [0, -3, 1],
  yilan: [-2, -5, .9], orumcek: [0, 5, .78], yengec: [0, 1, .88], denizanasi: [0, -4, 1], goz: [0, 0, 1], gem: [0, 1, .85], agac: [0, 5, .78], alev: [0, 3, .95],
  ahtapot: [0, -3, 1], maske: [0, -6, 1], kukuleta: [0, -9, .9], balik: [-5, 0, .88], yildiz: [0, 1, .82], totem: [0, -13, .72], sandik: [0, 2, 1], fincan: [0, 2, .9], kardan: [0, -3, .8],
  kirpibalik: [0, -1, 1], denizati: [-2, -12, .72], vatoz: [0, -1, .82], istiridye: [0, 0, .8], yunus: [-11, -2, .78], balina: [-11, 0, .86]
};
// Ayrı kafa konumu
const BAS_YER = { dortayak: [-10, -7, .8], insan: [0, -15, .76], golem: [0, -13, .64], dik: [0, -13, .86], yilan: [-3, -12, .9], ahtapot: [0, -6, .9], kardan: [0, -15, .72] };
// Sırt (kanat vb.) ve kuyruk kaymaları
const SIRT = { denizati: [5, -4], yunus: [2, -6], balina: [4, -10], dortayak: [4, -7], insan: [0, -5], golem: [0, -6], dik: [0, -3], yilan: [2, 2], orumcek: [0, -5], balik: [-2, -2], totem: [0, -9], agac: [0, -6], alev: [0, 0], gem: [0, -1] };
const KUYRUK = { dortayak: [10, -5], insan: [-2, 3], golem: [0, 3], dik: [0, 4], yilan: [4, 8], balik: [6, 0], tilkiDik: [0, 4] };
const UCAN = ['hayalet', 'goz', 'denizanasi', 'maske', 'kukuleta', 'alev', 'yildiz', 'gem', 'kirpibalik', 'vatoz', 'denizati', 'yunus'];

function yaratikCiz(g, s, arka, tip) {
  const Rr = s.r, K = s.kr, D = golgeR(Rr, .68), x = s.x || [];
  const var_ = n => x.includes(n);
  const atesli = tip === 'ates' || (tip === 'ejder' && s.ku === 'alev');
  const iris = (TIP[tip] || TIP.normal).renk;
  const V = s.v || acik(iris, .35);
  const bp = s.yz ? s.yz : s.bas ? (BAS_YER[s.g] || [0, -8, .9]) : s.g === 'totem' ? [0, 10 - ((s.kat || 3) - 1) * 11, .72] : (YUZ[s.g] || [0, 1, 1]);
  const [hx, hy, hs] = bp;
  const basUzayi = fn => { g.save(); g.translate(hx, hy); g.scale(hs, hs); fn(); g.restore(); };
  const kay = (t, fn) => { const o = t[s.g] || [0, 0]; g.save(); g.translate(o[0], o[1]); fn(); g.restore(); };
  const sirtta = fn => kay(SIRT, fn), kuyrukta = fn => kay(KUYRUK, fn);
  const by = s.bas && !BAS_YER[s.g] ? 4 : 0; // gövde süsleri için kayma
  const yeniG = ['dortayak', 'insan', 'golem', 'dik', 'yilan', 'orumcek', 'yengec', 'denizanasi', 'goz', 'gem', 'agac', 'alev', 'ahtapot', 'maske', 'kukuleta', 'balik', 'yildiz', 'totem', 'sandik', 'fincan', 'kardan', 'kirpibalik', 'denizati', 'vatoz', 'istiridye', 'yunus', 'balina'].includes(s.g) || (typeof EK_GOVDE !== 'undefined' && !!EK_GOVDE[s.g]);
  // ================= EN ARKA: AURA, AĞ, PELERİN =================
  if (var_('isinlar')) {
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + .1, u = i % 2 ? 22 : 28; cokgen(g, [Math.cos(a - .13) * 9, Math.sin(a - .13) * 9 - 3, Math.cos(a) * u, Math.sin(a) * u - 3, Math.cos(a + .13) * 9, Math.sin(a + .13) * 9 - 3], i % 2 ? acik(V, .45) : V); }
  }
  if (var_('ag')) {
    g.strokeStyle = '#dcdcee'; g.lineWidth = 1.1;
    g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.moveTo(0, -6); g.lineTo(Math.cos(a) * 28, Math.sin(a) * 26 - 6); } g.stroke();
    for (const r2 of [9, 16, 23]) { g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; g.lineTo(Math.cos(a) * r2, Math.sin(a) * r2 * .93 - 6); } g.stroke(); }
  }
  if (var_('halkalar')) { g.strokeStyle = V; g.lineWidth = 2.2; g.beginPath(); g.ellipse(0, 1, 21, 6, -.25, Math.PI, Math.PI * 2); g.stroke(); }
  if (var_('pelerin')) sirtta(() => {
    const pc = s.pc || karisim(D, '#2a1a3a', .45);
    cokgen(g, [-10, -5, 10, -5, 17, 17, 11, 14, 5, 18, -1, 14, -7, 18, -12, 14, -17, 17], karisim(V, '#3a1a3a', .3));
    cokgen(g, [-9, -6, 9, -6, 15, 15, 10, 12, 5, 16, -1, 12, -6, 16, -11, 12, -15, 15], pc);
    cokgen(g, [3, -5, 9, -6, 15, 15, 10, 12, 6, 14], golgeR(pc, .8));
    cokgen(g, [-10, -7, 10, -7, 8, -3, -8, -3], acik(pc, .2));
  });
  if (var_('kuyrukCok') || s.ku === 'cok') kuyrukta(() => {
    for (let i = 0; i < 5; i++) {
      g.save(); g.translate(7, 6); g.rotate(-1.35 + i * .38);
      gElips(g, 0, -11, 4.4, 11, Rr);
      if (atesli) { elips(g, 0, -20, 3.4, 4.5, '#ff8c1a'); elips(g, 0, -20, 2, 3, '#ffe27a'); } else gElips(g, 0, -19, 3, 4, K);
      g.restore();
    }
  });
  if (var_('tuyKuyruk')) kuyrukta(() => { for (let i = 0; i < 5; i++) { const c1 = i % 2 ? V : Rr; g.save(); g.translate(0, 3); g.rotate(Math.PI + (i - 2) * .42); gElips(g, 0, 12, 3.4, 12, c1); elips(g, 0, 20, 2.4, 2.8, acik(V, .35)); elips(g, 0, 20, 1.1, 1.4, golgeR(Rr, .5)); g.restore(); } });
  if (var_('guveKanat')) sirtta(() => {
    for (const sx of [-1, 1]) {
      gElips(g, 14 * sx, -7, 12, 10, Rr); gElips(g, 11 * sx, 8, 8, 6.5, golgeR(Rr, .85));
      elips(g, 15 * sx, -7, 5.5, 5, K); elips(g, 15 * sx, -7, 3.8, 3.6, '#1a1428'); elips(g, 15 * sx, -7, 2, 2.2, V); R(g, 14 * sx - .5, -9, 1.2, 1.2, '#fff');
      elips(g, 11 * sx, 9, 2.6, 2.2, V);
      g.strokeStyle = golgeR(Rr, .6); g.lineWidth = .7; g.beginPath(); g.moveTo(4 * sx, -2); g.lineTo(24 * sx, -12); g.moveTo(4 * sx, -1); g.lineTo(20 * sx, 1); g.stroke();
    }
  });
  if (var_('periKanat')) sirtta(() => {
    for (const sx of [-1, 1]) {
      g.save(); g.translate(5 * sx, -2); g.rotate(-1 * sx); elips(g, 0, -12, 6.4, 13.5, acik(V, .25)); elips(g, -.4 * sx, -12, 4.6, 11.5, acik(V, .62)); R(g, -.35, -23, .7, 20, acik(V, .1)); elips(g, .5 * sx, -17, 1.4, 2, '#ffffff'); g.restore();
      g.save(); g.translate(5 * sx, 2); g.rotate(-2.15 * sx); elips(g, 0, -8, 4.6, 9, acik(V, .25)); elips(g, 0, -8, 3.2, 7.4, acik(V, .62)); g.restore();
    }
  });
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
  // ================= KUYRUKLAR =================
  kuyrukta(() => {
    if (s.ku === 'alev') { cokgen(g, [5, 7, 14, 2, 15, 6, 9, 10], Rr); elips(g, 15, -3, 5.5, 7.5, '#ff6a1a'); elips(g, 15, -2, 3.8, 5.2, '#ffa52a'); elips(g, 15, -1, 2.2, 3, '#ffe27a'); elips(g, 14.6, 0, 1, 1.4, '#fffbe0'); }
    if (s.ku === 'yuzgec') { cokgen(g, [7, 6, 18, -1, 17, 12], D); cokgen(g, [8, 6, 16, 1, 15, 9], acik(D, .25)); R(g, 11, 4, 4, .8, acik(D, .45)); }
    if (s.ku === 'kabarik') { gElips(g, 12, 4, 6, 6, K); gElips(g, 15, 0, 3.5, 3.5, K); }
    if (s.ku === 'simsek') { cokgen(g, [6, 6, 13, 4, 11, 0, 18, -6, 15, 1, 17, 2, 9, 9], '#e8b010'); cokgen(g, [8, 5, 12, 3.5, 11, 1, 15, -3, 14, 2, 15, 2.6, 10, 7], '#ffe85a'); }
    if (s.ku === 'uzun') { g.strokeStyle = D; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(7, 8); g.quadraticCurveTo(20, 8, 16, -6); g.stroke(); g.strokeStyle = Rr; g.lineWidth = 2; g.stroke(); if (tip === 'ejder' || var_('isaret')) cokgen(g, [16, -6, 13, -10, 19, -11, 19, -5], tip === 'ejder' ? K : V); }
    if (s.ku === 'ip') { g.strokeStyle = '#e8e0d0'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, 12); g.quadraticCurveTo(8, 16, 4, 20); g.quadraticCurveTo(0, 24, 8, 26); g.stroke(); for (const [a, b2] of [[5, 16], [4, 21]]) { cokgen(g, [a - 3, b2 - 2, a, b2, a - 3, b2 + 2], V); cokgen(g, [a + 3, b2 - 2, a, b2, a + 3, b2 + 2], acik(V, .3)); } }
    if (s.ku === 'akrep') { g.strokeStyle = D; g.lineWidth = 4.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(6, 8); g.quadraticCurveTo(22, 6, 18, -10); g.quadraticCurveTo(15, -18, 7, -16); g.stroke(); g.strokeStyle = Rr; g.lineWidth = 2.8; g.stroke(); for (const [a, b2] of [[14, 7], [19, -2], [17, -12]]) elips(g, a, b2, 1.2, 1, golgeR(Rr, .7)); cokgen(g, [8, -17, 2, -13, 7, -13.5], V); cokgen(g, [7, -16.5, 3.5, -14, 6.5, -14.2], acik(V, .5)); }
  });
  if (s.ku === 'igne') { cokgen(g, [-3.5, 9 + by, 3.5, 9 + by, 0, 18 + by], '#3a2a30'); cokgen(g, [-1.5, 10 + by, 1, 10 + by, 0, 15 + by], '#8a7a80'); }
  // ================= SIRT EKLERİ =================
  sirtta(() => {
    if (var_('sinek') || var_('sinekBuyuk')) {
      const b = var_('sinekBuyuk') ? 1.4 : 1;
      for (const sx of [-1, 1]) {
        g.save(); g.translate(7 * sx, -5 + by * .5); g.rotate(-.5 * sx);
        elips(g, 0, -6 * b, 4.5 * b, 8 * b, '#9ec8e8'); elips(g, -.5 * sx, -6.5 * b, 3.6 * b, 7 * b, '#e4f4ff'); elips(g, -1 * sx, -8 * b, 1.4 * b, 3 * b, '#ffffff');
        R(g, -.3, -12 * b, .7, 10 * b, '#b8d4ea'); g.restore();
      }
    }
    if (var_('kanat') || var_('kanatBuyuk')) {
      const b = var_('kanatBuyuk') ? 1.4 : 1, kc = s.g === 'kus' ? D : (s.kc || koyu(Rr, .8));
      for (const sx of [-1, 1]) {
        cokgen(g, [7 * sx, -1, 19 * b * sx, -10 * b, 18 * b * sx, 1, 16 * b * sx, 7 * b, 7 * sx, 7], golgeR(kc, .85));
        cokgen(g, [8 * sx, 0, 16 * b * sx, -7 * b, 15 * b * sx, 2, 8 * sx, 5], kc);
        cokgen(g, [9 * sx, 0, 15 * b * sx, -6 * b, 12 * b * sx, -1], isikR(kc, .2));
        for (let i = 0; i < 3; i++) R(g, (11 + i * 2.5) * b * sx - .5, (-3 + i * 2.5) * b, 1, 4, golgeR(kc, .75));
        if (b > 1 && var_('isaret')) elips(g, 15 * b * sx, -3 * b, 1.6, 1.6, V);
      }
    }
    if (var_('yarasaKanat') || var_('yarasaKanatBuyuk')) {
      const b = var_('yarasaKanatBuyuk') ? 1.4 : 1, kc = koyu(Rr, .78);
      for (const sx of [-1, 1]) {
        const p = [7, -2, 21 * b, -12 * b, 22 * b, 2 * b, 18 * b, 0, 16 * b, 6 * b, 12 * b, 3 * b, 9, 7];
        cokgen(g, p.map((v, i) => i % 2 ? v : v * sx), golgeR(kc, .8));
        cokgen(g, [8, -1, 19 * b, -9 * b, 19.5 * b, 0, 16 * b, -1, 14.5 * b, 3.5 * b, 11 * b, 1.5 * b, 9, 5].map((v, i) => i % 2 ? v : v * sx), karisim(kc, s.kc || '#c87ab8', .25));
        g.strokeStyle = golgeR(kc, .6); g.lineWidth = .9; g.beginPath();
        for (const [ux, uy] of [[22, 2], [16, 6], [9, 7]]) { g.moveTo(8 * sx, -1); g.lineTo(ux * b * sx, uy * b); }
        g.stroke();
      }
    }
    if (var_('kelebek')) { for (const sx of [-1, 1]) { gElips(g, 12 * sx, -6, 9, 8, '#f6a5d8'); gElips(g, 10 * sx, 7, 6.5, 5.5, '#9b6bd6'); elips(g, 13 * sx, -7, 3, 3, '#fff6a0'); elips(g, 13 * sx, -7, 1.5, 1.5, '#ff7ab8'); elips(g, 10 * sx, 7, 1.8, 1.8, '#ffffff'); } }
    if (var_('dikenSirt')) { for (let i = 0; i < 9; i++) { const a = Math.PI + .15 + i / 8 * (Math.PI - .3); cokgen(g, [Math.cos(a) * 7, Math.sin(a) * 6 + 2, Math.cos(a) * 18, Math.sin(a) * 16 + 1, Math.cos(a + .18) * 8, Math.sin(a + .18) * 7 + 2], i % 2 ? (s.dc || '#ffd820') : koyu(Rr, .6)); } }
    if (var_('kristalSirt')) {
      const cr = [V, acik(V, .45), karisim(V, '#ffffff', .2)];
      [[-11, -2, -17, -16], [-5, -5, -6, -22], [0, -6, 1, -26], [5, -5, 8, -21], [11, -2, 17, -14]].forEach(([a, b2, c2, d2], i) => {
        cokgen(g, [a - 3.4, b2, c2, d2, a + 3.4, b2], koyu(cr[i % 3], .7)); cokgen(g, [a - 1.6, b2, c2, d2 + 1, a + 1.4, b2], cr[i % 3]); cokgen(g, [a - 1, b2 - 1, c2 - .3, d2 + 4, a, b2 - 1], '#ffffff');
      });
    }
  });
  if (var_('yuzgecYan')) for (const sx of [-1, 1]) { cokgen(g, [10 * sx, 0 + by, 19 * sx, -4 + by, 17 * sx, 7 + by], D); cokgen(g, [11 * sx, 1 + by, 17 * sx, -2 + by, 15 * sx, 5 + by], acik(D, .3)); }
  if (var_('cicek') || var_('cicekBuyuk')) {
    const b = var_('cicekBuyuk') ? 1.4 : 1, cy = s.g === 'dortayak' ? -8 : s.bas ? -1 : -11, cx = s.g === 'dortayak' ? 4 : 0;
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; gElips(g, cx + Math.cos(a) * 7 * b, cy + Math.sin(a) * 4 * b, 4.5 * b, 3.5 * b, s.cc || '#ff7fa8'); }
    gElips(g, cx, cy, 3.5 * b, 2.6 * b, '#ffe14a');
  }
  if (var_('kabuk')) { gElips(g, 0, 3, 15.5, 11.5, '#7a5a3a'); elips(g, 0, 2, 13, 9, '#a8824e'); for (const [a, b] of [[-6, -2], [5, -3], [0, 5], [-7, 6], [7, 5]]) { elips(g, a, b, 3, 2.4, '#c8a068'); elips(g, a - .6, b - .6, 1.4, 1, '#e0c090'); } }
  if (var_('top')) sirtta(() => { for (const sx of [-1, 1]) { R(g, 9 * sx - 2, -12, 4, 9, '#5a5a6a'); R(g, 9 * sx - 2, -12, 4, 2, '#8a8a9a'); R(g, 9 * sx - 2, -12, 1, 9, '#7a7a8a'); elips(g, 9 * sx, -12, 2, 1, '#222'); } });
  if (var_('diken')) sirtta(() => { for (let i = -2; i <= 2; i++) { cokgen(g, [i * 5 - 3, -6, i * 5, -16 + Math.abs(i) * 2, i * 5 + 3, -6], '#5a5a62'); cokgen(g, [i * 5 - 1.5, -7, i * 5, -14 + Math.abs(i) * 2, i * 5 + .5, -7], '#8a8a96'); } });
  if (var_('buzKristal') || var_('kristal')) sirtta(() => {
    const cr = var_('kristal') ? ['#7ae8f8', '#c8a8ff', '#9ac8ff'] : ['#bfefff', '#e8faff', '#8ad8f0'];
    [[-9, -6, -14, -18], [0, -9, 1, -22], [9, -6, 14, -18], [-5, -8, -6, -16], [5, -8, 6, -16]].forEach(([a, b, c2, d2], i) => {
      cokgen(g, [a - 3, b, c2, d2, a + 3, b], koyu(cr[i % 3], .8)); cokgen(g, [a - 1.5, b, c2, d2 + 1, a + 1, b], cr[i % 3]); cokgen(g, [a - 1, b - 1, c2 - .3, d2 + 3, a, b - 1], '#ffffff');
    });
  });
  if (var_('bulut')) { for (const [a, b, r2] of [[-14, 6, 6], [14, 6, 6], [-10, 12, 5], [10, 12, 5], [0, 14, 6]]) gElips(g, a, b + (s.g === 'yun' ? 4 : ['insan', 'dik'].includes(s.g) ? 3 : 0), r2, r2 * .8, s.bc || '#ffffff'); }
  if (var_('kapuson')) basUzayi(() => { gElips(g, 0, 3, 15, 13, D); elips(g, 0, 4, 11, 10, karisim(D, K, .35)); for (const sx of [-1, 1]) { elips(g, 8 * sx, 2, 2.6, 2.2, V); elips(g, 8 * sx, 2, 1.2, 1.2, '#1a1428'); } });
  if (var_('yele')) basUzayi(() => {
    for (let i = 0; i < 11; i++) { const a = Math.PI * .85 + i / 10 * Math.PI * 1.3; const c1 = atesli ? (i % 2 ? '#ff8c1a' : '#ffc23a') : (i % 2 ? koyu(s.yc || Rr, .55) : koyu(s.yc || Rr, .7)); gElips(g, Math.cos(a) * 12, Math.sin(a) * 11 + 1, 5.5, 5.5, c1); }
  });
  if (var_('dokunac')) {
    const dy = s.g === 'goz' ? 7 : s.g === 'maske' ? 10 : 8;
    for (let i = 0; i < 5; i++) { const x0 = -8 + i * 4, d = i % 2 ? 1 : -1; cizgiC(g, golgeR(Rr, .8), 3.2, [x0, dy, x0 + d * 5, dy + 6, x0, dy + 11, x0 - d * 4, dy + 15, x0 + d * 2, dy + 18]); cizgiC(g, Rr, 1.9, [x0, dy, x0 + d * 5, dy + 6, x0, dy + 11, x0 - d * 4, dy + 15, x0 + d * 2, dy + 18]); }
  }
  if (var_('cokBas')) {
    const n = s.basSay || 2, yerler = n <= 2 ? [[-14, -10], [14, -10]] : [[-16, -4], [16, -4], [-11, -18], [11, -18]];
    yerler.slice(0, n).forEach(([a, b2]) => {
      cizgiC(g, golgeR(Rr, .8), 6, [0, 2, a * .5, b2 * .3 + 2, a, b2]); cizgiC(g, Rr, 4.2, [0, 2, a * .5, b2 * .3 + 2, a, b2]);
      g.save(); g.translate(a, b2); g.scale(.6, .6); gElips(g, 0, 0, 9, 8.5, Rr); for (const sx of [-1, 1]) { cokgen(g, [6 * sx, -5, 9 * sx, -14, 2 * sx, -7], '#d8c8a0'); elips(g, 3.5 * sx, -1, 2, 1.6, V); R(g, 3.5 * sx - .5, -2, 1, 2, '#1a1428'); }
      cokgen(g, [-4, 3, 4, 3, 0, 5.5], '#5a1a2a'); g.restore();
    });
  }
  // ================= GÖVDE =================
  const ayakli = !var_('ayaksiz') && ['yuvarlak', 'oval', 'uzun', 'kaya', 'kure', 'kutu', 'yun'].includes(s.g);
  const ayak = (x0, y0, rx, ry) => { gElips(g, x0, y0, rx, ry, D); for (let i = -1; i <= 1; i++) R(g, x0 + i * rx * .45 - .3, y0 + ry * .3, .7, ry * .6, golgeR(D, .7)); };
  const kolCiz = (sx, renk, kalin = 3.2, uz = 7.5) => { g.save(); g.translate(10.5 * sx, -4); g.rotate(.28 * sx); gElips(g, 0, uz * .7, kalin, uz, renk); gElips(g, 0, uz * 1.55, kalin * .95, kalin * .85, s.elC || golgeR(renk, .9)); g.restore(); };
  if (yeniG) {
    if (typeof EK_GOVDE !== 'undefined' && EK_GOVDE[s.g]) EK_GOVDE[s.g](g, s, { Rr, K, D, V, arka, var_ });
    else switch (s.g) {
      case 'dortayak': {
        const D2 = golgeR(Rr, .78);
        bacak(g, 12.5, 4, 15, 4.4, D2); bacak(g, -5, 4, 15, 4.4, D2);
        gElips(g, 3, 3, 14.5, 8.5, Rr);
        if (!arka) gElips(g, 1, 8, 9.5, 3, K);
        bacak(g, 8.5, 6, 16, 4.8, Rr); bacak(g, -9, 6, 16, 4.8, Rr);
        break;
      }
      case 'insan': {
        bacak(g, -4.5, 5, 16, 5.2, s.pc2 || D); bacak(g, 4.5, 5, 16, 5.2, s.pc2 || D);
        if (!var_('kiskac') && !var_('kiskacBuyuk')) { kolCiz(-1, Rr); }
        gElips(g, 0, -1, 9.5, 10, Rr); gElips(g, -6.5, -6.5, 4.5, 3.6, Rr); gElips(g, 6.5, -6.5, 4.5, 3.6, Rr);
        if (!arka && !var_('penguenYuz')) gElips(g, 0, 2, 5, 6.5, K);
        if (!var_('kiskac') && !var_('kiskacBuyuk')) { kolCiz(1, Rr); }
        break;
      }
      case 'golem': {
        bacak(g, -7, 6, 16, 7, D); bacak(g, 7, 6, 16, 7, D);
        gElips(g, 0, -1, 14, 11.5, Rr);
        for (const sx of [-1, 1]) { gElips(g, 13 * sx, -7, 6.5, 5.5, golgeR(Rr, .9)); g.save(); g.translate(16 * sx, 2); g.rotate(.12 * sx); gElips(g, 0, 0, 4.8, 9, Rr); g.restore(); gElips(g, 17 * sx, 11, 6, 5, s.elC || golgeR(Rr, .85)); }
        if (!arka) gElips(g, 0, 3, 7.5, 5.5, K);
        break;
      }
      case 'dik': {
        for (const sx of [-1, 1]) { gElips(g, 6 * sx, 10, 4.6, 5.5, D); ayak(6 * sx, 15.2, 4.4, 2.6); }
        gElips(g, 0, 1, 11, 13, Rr);
        if (!arka && !var_('penguenYuz')) gElips(g, 0, 4, 7, 9, K);
        if (var_('kollar')) for (const sx of [-1, 1]) { g.save(); g.translate(11 * sx, -3); g.rotate(-.5 * sx); gElips(g, 0, 5, 3.4, 7, Rr); g.restore(); }
        break;
      }
      case 'yilan': {
        gElips(g, 1, 12, 15.5, 4.8, golgeR(Rr, .85));
        gElips(g, 1, 11, 14.5, 4.4, Rr);
        gElips(g, -1, 5.5, 12, 4.4, Rr);
        if (!arka) { cizgiC(g, K, 3.2, [-12, 12.5, 0, 16, 13, 12.5]); }
        cizgiC(g, golgeR(Rr, .8), 9.5, [3, 5, 7, -2, -2, -9]);
        cizgiC(g, Rr, 7.5, [3, 5, 7, -2, -2, -9]);
        if (!arka) cizgiC(g, K, 3, [0, 5, 4, -1, -4, -7]);
        break;
      }
      case 'orumcek': {
        for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
          const kx = sx * (11 + i * 2.2), ky = -7 + i * 3, ax = sx * (13 + i * 3.4);
          g.strokeStyle = golgeR(Rr, .6); g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(sx * 4, 3); g.lineTo(kx, ky); g.lineTo(ax, 16); g.stroke();
          g.strokeStyle = Rr; g.lineWidth = 1.5; g.beginPath(); g.moveTo(sx * 4, 3); g.lineTo(kx, ky); g.lineTo(ax, 16); g.stroke();
          elips(g, kx, ky, 1.4, 1.4, V);
        }
        gElips(g, 0, -4, 11, 9.5, Rr);
        if (!arka) { cokgen(g, [0, -11, -3, -6, 0, -1, 3, -6], V); cokgen(g, [0, -9, -1.5, -6, 0, -3, 1.5, -6], acik(V, .5)); }
        gElips(g, 0, 6, 8.5, 7, golgeR(Rr, .9));
        break;
      }
      case 'yengec': {
        for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { g.strokeStyle = D; g.lineWidth = 2.2; g.lineCap = 'round'; g.beginPath(); g.moveTo(9 * sx, 6 + i * 2); g.lineTo((16 + i * 1.5) * sx, 6 + i * 2); g.lineTo((18 + i * 1.5) * sx, 15); g.stroke(); }
        gElips(g, 0, 4, 15.5, 9, Rr);
        for (let i = -3; i <= 3; i++) cokgen(g, [i * 4 - 2, -3 + Math.abs(i) * .8, i * 4.4, -7 + Math.abs(i) * 1.2, i * 4 + 2, -3 + Math.abs(i) * .8], golgeR(Rr, .85));
        if (!arka) gElips(g, 0, 9, 9, 3.4, K);
        for (const sx of [-1, 1]) { R(g, 4 * sx - .8, -9, 1.6, 7, D); }
        break;
      }
      case 'denizanasi': {
        for (let i = -3; i <= 3; i++) { const x0 = i * 3.4; g.strokeStyle = acik(Rr, .25); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x0, 3); g.quadraticCurveTo(x0 + 4, 9, x0, 13); g.quadraticCurveTo(x0 - 3, 17, x0 + 1, 21); g.stroke(); }
        cizgiC(g, K, 3.4, [-3, 3, -6, 10, -2, 17]); cizgiC(g, K, 3.4, [3, 3, 6, 10, 2, 17]);
        g.save(); g.beginPath(); g.rect(-20, -20, 40, 23); g.clip(); gElips(g, 0, 1, 14, 14, Rr); g.restore();
        for (let i = -3; i <= 3; i++) gElips(g, i * 4, 3, 2.6, 2, golgeR(Rr, .9));
        elips(g, -5, -7, 3, 4, acik(Rr, .55));
        if (!arka) for (const [a, b2] of [[-6, -2], [0, -5], [6, -2]]) elips(g, a, b2 - 3, 1.4, 1.4, acik(V, .4));
        break;
      }
      case 'goz': {
        gElips(g, 0, 0, 12.5, 12.5, s.sk || '#f2eef8');
        if (!arka) {
          if (s.nazar) { elips(g, 0, 0, 12, 12, '#1a3a9a'); elips(g, 0, 0, 9, 9, '#ffffff'); elips(g, 0, 0, 6.5, 6.5, '#5ab8f0'); elips(g, 0, 0, 3.2, 3.2, '#101828'); R(g, -5, -6, 2.4, 2.4, '#ffffff'); }
          else {
            g.strokeStyle = '#d86a7a'; g.lineWidth = .6; g.beginPath(); for (const [a, b2, c2, d2] of [[-11, -2, -7, -1], [10, 4, 6, 2], [-8, 7, -5, 4], [9, -6, 6, -4]]) { g.moveTo(a, b2); g.lineTo(c2, d2); } g.stroke();
            elips(g, 0, 1, 7.5, 7.5, golgeR(Rr, .75)); elips(g, 0, 1, 6.6, 6.6, Rr); elips(g, 0, 2.2, 4.6, 4, acik(Rr, .35));
            elips(g, 0, 1, s.goz === 'yarik' ? 1.4 : 3, 5, '#0c0814'); R(g, -4, -3, 2.2, 2.2, '#ffffff'); R(g, 2, 3, 1, 1, '#ffffff');
          }
          g.save(); g.beginPath(); g.arc(0, 0, 12.6, 0, Math.PI * 2); g.clip(); elips(g, 0, -15, 17, 9 - (s.acik || 0), D); elips(g, 0, -15, 17, 7.6 - (s.acik || 0), Rr); g.restore();
          for (let i = -2; i <= 2; i++) cokgen(g, [i * 4 - 1, -6.5 + Math.abs(i) * .9 + (s.acik || 0) * .4, i * 4.8, -11 + Math.abs(i), i * 4 + 1, -6.5 + Math.abs(i) * .9 + (s.acik || 0) * .4], '#2a1a2a');
        }
        break;
      }
      case 'gem': {
        const p = [0, -17, 10, -7, 8, 9, 0, 15, -8, 9, -10, -7];
        cokgen(g, p, golgeR(Rr, .7));
        cokgen(g, [0, -17, -10, -7, -8, 9, 0, 15, 0, -3], isikR(Rr, .15));
        cokgen(g, [0, -17, 10, -7, 8, 9, 0, 15, 0, -3], Rr);
        cokgen(g, [0, -17, -10, -7, 0, -3, 10, -7], acik(Rr, .45));
        cokgen(g, [-1, -14, -6, -7, -2, -6], '#ffffff');
        cokgen(g, [0, -3, 8, 9, 0, 15], golgeR(Rr, .85));
        break;
      }
      case 'yildiz': {
        const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i / 10 * Math.PI * 2, u = i % 2 ? 7 : 16; p.push(Math.cos(a) * u, Math.sin(a) * u + 2); }
        cokgen(g, p, golgeR(Rr, .8)); cokgen(g, p.map((v, i) => v * .9 - (i % 2 ? .4 : .6)), Rr);
        cokgen(g, [0, -12, -3, -2, 0, 0], acik(Rr, .5));
        break;
      }
      case 'agac': {
        const kc = s.kab || '#7a5a3a';
        cokgen(g, [-11, 16, -7, 10, -5, -4, 5, -4, 7, 10, 11, 16, 4, 14, 0, 16, -4, 14], golgeR(kc, .85));
        cokgen(g, [-10, 15, -6.5, 9.5, -4.5, -4, 4, -4, 6, 9.5, 9, 15, 3, 13, 0, 15, -4, 13], kc);
        g.strokeStyle = golgeR(kc, .7); g.lineWidth = .7; g.beginPath(); for (const a of [-3, 1, 4]) { g.moveTo(a, -2); g.lineTo(a + 1, 12); } g.stroke();
        if (var_('kollar')) for (const sx of [-1, 1]) { cizgiC(g, golgeR(kc, .8), 3.6, [4 * sx, 0, 12 * sx, -1, 15 * sx, -8]); cizgiC(g, kc, 2.4, [4 * sx, 0, 12 * sx, -1, 15 * sx, -8]); gElips(g, 15 * sx, -9, 4.5, 4, Rr); }
        const tb = s.tepe || 1;
        for (const [a, b2, r2] of [[-8, -9, 7.5], [8, -9, 7.5], [0, -15, 9], [-5, -5, 6.5], [5, -5, 6.5], [-11, -14, 5], [11, -14, 5]]) gElips(g, a * tb, b2 * tb - (tb - 1) * 4, r2 * tb, r2 * tb * .85, Rr);
        if (!arka) for (const [a, b2] of [[-7, -12], [6, -15], [10, -6], [-2, -18], [-10, -6]]) elips(g, a * tb, b2 * tb, 1.6, 1.6, K);
        break;
      }
      case 'alev': {
        cokgen(g, [-10, 5, -13, -8, -7, -4, -5, -17, 0, -8, 4, -20, 6, -6, 11, -11, 10, 5], Rr);
        gElips(g, 0, 5, 10.5, 9, Rr);
        cokgen(g, [-6, 4, -7, -5, -3, -2, 0, -12, 2, -3, 6, -6, 6, 4], K);
        gElips(g, 0, 6, 7, 6, K);
        elips(g, 0, 8, 4, 3.4, acik(K, .55));
        break;
      }
      case 'ahtapot': {
        for (let i = 0; i < 6; i++) { const x0 = -10 + i * 4, d = i < 3 ? -1 : 1; cizgiC(g, golgeR(Rr, .8), 4.4, [x0, 4, x0 + d * 3, 11, x0 + d * 6, 15, x0 + d * 10, 15, x0 + d * 9, 11]); cizgiC(g, Rr, 3, [x0, 4, x0 + d * 3, 11, x0 + d * 6, 15, x0 + d * 10, 15, x0 + d * 9, 11]); if (!arka) elips(g, x0 + d * 3.5, 12, .9, .9, K); }
        gElips(g, 0, -4, 12.5, 12, Rr);
        break;
      }
      case 'maske': {
        const pc = s.pc || karisim(D, '#1a1028', .5);
        cokgen(g, [-12, -2, 12, -2, 15, 15, 9, 11, 5, 17, 0, 12, -5, 17, -9, 11, -15, 15], pc);
        cokgen(g, [4, -2, 12, -2, 15, 15, 9, 11, 5, 17], golgeR(pc, .8));
        gElips(g, 0, -6, 11, 12.5, K);
        if (!arka) { for (const sx of [-1, 1]) cokgen(g, [3 * sx, 4, 9 * sx, -1, 10 * sx, 3, 5 * sx, 7], Rr); cokgen(g, [-2, -17, 0, -12, 2, -17, 0, -19], Rr); }
        break;
      }
      case 'kukuleta': {
        const pc = Rr;
        cokgen(g, [-7, -13, 7, -13, 14, 16, 8, 12, 3, 17, -2, 12, -7, 17, -14, 16], golgeR(pc, .85));
        cokgen(g, [-6.5, -13, 6.5, -13, 12.5, 15, 8, 11, 3, 15.5, -2, 11, -7, 15.5, -12.5, 15], pc);
        cokgen(g, [2, -12, 6.5, -13, 12.5, 15, 8, 11], golgeR(pc, .78));
        for (const sx of [-1, 1]) { g.save(); g.translate(9 * sx, -2); g.rotate(.35 * sx); gElips(g, 0, 4, 3.8, 7.5, pc); g.restore(); cokgen(g, [11 * sx, 9, 13 * sx, 13, 10 * sx, 12, 9 * sx, 14, 8 * sx, 10], s.elC || '#d8d0e8'); }
        gElips(g, 0, -11, 9.5, 10, pc);
        cokgen(g, [0, -23, -4, -18, 4, -18], pc);
        if (!arka) { elips(g, 0, -9, 6.4, 7, '#0a0612'); elips(g, 0, -8, 5, 5.6, '#140c22'); }
        if (!arka && var_('isaret')) for (const yy of [-1, 5, 11]) { cokgen(g, [0, yy - 2, -2, yy, 0, yy + 2, 2, yy], V); }
        break;
      }
      case 'kirpibalik': { // şişen balon balığı: aşamayla şişer, dikenleri uzar
        const f = s.form || 2, Rb = [10, 13.5, 16][f - 1], n = [10, 16, 22][f - 1], uz = [2.6, 4, 5.6][f - 1];
        cokgen(g, [Rb - 2, 0, Rb + 8, -7, Rb + 6, 0, Rb + 8, 7], D); cokgen(g, [Rb - 1, 0, Rb + 6, -4.5, Rb + 4.6, 0, Rb + 6, 4.5], acik(D, .3));
        for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .2, c1 = f === 3 && i % 2 ? V : golgeR(K, .75); cokgen(g, [Math.cos(a - .12) * Rb * .9, Math.sin(a - .12) * Rb * .86, Math.cos(a) * (Rb + uz), Math.sin(a) * (Rb * .92 + uz), Math.cos(a + .12) * Rb * .9, Math.sin(a + .12) * Rb * .86], c1); }
        gElips(g, 0, 0, Rb, Rb * .92, Rr);
        if (!arka) gElips(g, -1, Rb * .42, Rb * .72, Rb * .42, K);
        for (let i = 0; i < (f + 1) * 2; i++) { const a = i * 2.4, rr = Rb * .55; elips(g, Math.cos(a) * rr + 2, Math.sin(a) * rr * .6 - Rb * .25, f === 3 ? 1.6 : 1.2, f === 3 ? 1.6 : 1.2, f === 3 ? V : golgeR(Rr, .7)); }
        for (const sx of [-1, 1]) cokgen(g, [sx * Rb * .55, Rb * .1, sx * (Rb * .55 + 6), Rb * .1 - 3, sx * (Rb * .55 + 5), Rb * .1 + 3], acik(D, .2));
        if (f === 3) for (let i = -2; i <= 2; i++) cokgen(g, [i * 4 - 2, -Rb * .85, i * 4, -Rb - 7 + Math.abs(i) * 2, i * 4 + 2, -Rb * .85], V);
        break;
      }
      case 'denizati': { // kıvrık kuyruklu denizatı; son aşamada yüzgeç-kanatlı ejder
        const f = s.form || 2;
        g.lineCap = 'round'; g.strokeStyle = D; g.lineWidth = 6; g.beginPath(); g.moveTo(2, 4); g.quadraticCurveTo(6, 14, 1, 17); g.quadraticCurveTo(-5, 18, -4, 13); g.quadraticCurveTo(-3, 10, 0, 11); g.stroke();
        g.strokeStyle = Rr; g.lineWidth = 4; g.stroke();
        for (let i = 0; i < 4; i++) R(g, 2 + i * .8, 6 + i * 2.6, 3, .8, golgeR(Rr, .75));
        // sırt yüzgeci
        const yc = f === 3 ? V : acik(V, .35);
        cokgen(g, [6, -6, 13 + f * 2, -9 - f, 14 + f * 2, -1, 12 + f, 5, 6, 3], koyu(yc, .8)); cokgen(g, [7, -5, 12 + f * 2, -7 - f, 12 + f * 2, -1, 7, 2], yc);
        g.strokeStyle = koyu(yc, .7); g.lineWidth = .6; g.beginPath(); for (let i = 0; i < 4; i++) { g.moveTo(7, -4 + i * 2); g.lineTo(13 + f * 2, -8 - f + i * 3); } g.stroke();
        gElips(g, 1, -1, 7.5, 10, Rr);
        if (!arka) { gElips(g, -1.5, 0, 4.5, 8, K); for (let i = 0; i < 4; i++) R(g, -5, -5 + i * 3, 6, .7, golgeR(K, .8)); }
        gElips(g, -2, -12, 7, 6.4, Rr);
        // burun borusu
        cokgen(g, [-7, -13, -17, -12.5, -17.5, -9.5, -7, -9], Rr); elips(g, -17.5, -11, 1.6, 2, golgeR(Rr, .6)); R(g, -14, -12.6, 5, .8, isikR(Rr, .35));
        // taç dikenleri
        for (let i = 0; i < f + 1; i++) cokgen(g, [-4 + i * 3, -17, -3 + i * 3 + (f === 3 ? 1 : 0), -22 - (f === 3 ? 3 : 0), -1 + i * 3, -17], f === 3 ? V : D);
        if (f === 3) for (const sx of [-1, 1]) { cokgen(g, [-1, -4, 16 * sx - 1, -12, 14 * sx - 1, -2, 10 * sx - 1, 3], koyu(V, .75)); cokgen(g, [0, -3, 13 * sx - 1, -10, 12 * sx - 1, -2], acik(V, .25)); }
        break;
      }
      case 'vatoz': { // geniş kanatlı vatoz/manta: aşamayla kanatları genişler
        const f = s.form || 2, w = [17, 23, 28][f - 1];
        g.strokeStyle = D; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 8); g.quadraticCurveTo(4, 16, 1, 23); g.stroke();
        cokgen(g, [0, 22, -2, 25, 2, 25], V);
        cokgen(g, [-w, 3, -w * .55, -7, 0, -9, w * .55, -7, w, 3, w * .6, 4, w * .4, 9, 0, 11, -w * .4, 9, -w * .6, 4], golgeR(Rr, .8));
        cokgen(g, [-w + 2, 2, -w * .55, -6, 0, -8, w * .55, -6, w - 2, 2, w * .55, 3, w * .35, 7, 0, 9, -w * .35, 7, -w * .55, 3], Rr);
        cokgen(g, [-w * .55, -6, 0, -8, -w * .1, -3, -w * .5, -2], isikR(Rr, .2));
        if (!arka) gElips(g, 0, 3, w * .28, 6, K);
        for (const sx of [-1, 1]) { cokgen(g, [sx * 3, -7, sx * 7, -13, sx * 6, -6], D); }
        if (f >= 2) for (const [a, b2] of [[-.6, -1], [-.75, 1.5], [.6, -1], [.75, 1.5], [-.45, 3], [.45, 3]]) elips(g, a * w, b2, f === 3 ? 1.8 : 1.3, f === 3 ? 1.8 : 1.1, f === 3 ? V : acik(Rr, .45));
        if (f === 3) { g.strokeStyle = V; g.lineWidth = .8; g.beginPath(); g.moveTo(-w + 3, 2); g.lineTo(-w * .3, -3); g.moveTo(w - 3, 2); g.lineTo(w * .3, -3); g.stroke(); }
        break;
      }
      case 'istiridye': { // istiridye: önce kapalı ve utangaç, sonra açılıp incisini gösterir, en son yelpaze kabuklu inci hatun
        const f = s.form || 2, kc = Rr, ac2 = [.35, .9, 1.3][f - 1], bw = [12, 15, 18][f - 1];
        // üst kabuk (yelpaze)
        g.save(); g.translate(0, 4); g.rotate(0);
        const fan = (yy, rx, ry, c1, c2) => { g.fillStyle = c1; g.beginPath(); g.ellipse(0, yy, rx, ry, 0, Math.PI, 0); g.fill(); g.strokeStyle = c2; g.lineWidth = .9; g.beginPath(); for (let i = 1; i < 7; i++) { const a = Math.PI + i / 7 * Math.PI; g.moveTo(0, yy); g.lineTo(Math.cos(a) * rx, yy + Math.sin(a) * ry); } g.stroke(); };
        fan(-1, bw + 1, bw * ac2 + 2, golgeR(kc, .8), golgeR(kc, .6)); fan(-1.5, bw, bw * ac2, kc, golgeR(kc, .7));
        g.restore();
        if (f >= 2) { gElips(g, 0, 3, bw * .7, 4.5, '#f0a8b8'); }
        gElips(g, 0, f === 1 ? 3 : 1, f === 1 ? 7 : 6.5, f === 1 ? 4 : 6, K);
        // alt kabuk
        g.fillStyle = golgeR(kc, .75); g.beginPath(); g.ellipse(0, 5, bw + 1, 9, 0, 0, Math.PI); g.fill();
        g.fillStyle = kc; g.beginPath(); g.ellipse(0, 5, bw, 7.5, 0, 0, Math.PI); g.fill();
        g.strokeStyle = golgeR(kc, .65); g.lineWidth = .8; g.beginPath(); for (let i = 1; i < 6; i++) { const a = i / 6 * Math.PI; g.moveTo(0, 5); g.lineTo(Math.cos(a) * bw, 5 + Math.sin(a) * 7.5); } g.stroke();
        if (f >= 2) { gElips(g, bw * .55, 1, 3.2, 3.2, '#fff4fa'); elips(g, bw * .55 - 1, 0, 1, 1, '#ffffff'); }
        if (f === 3) { for (let i = 0; i < 5; i++) { const a = Math.PI + (i + .5) / 5 * Math.PI; gElips(g, Math.cos(a) * (bw + 3), 3 + Math.sin(a) * (bw * ac2 + 4), 2, 2, '#fff4fa'); } }
        break;
      }
      case 'yunus': { // yunus: tombul yavru → zarif yüzücü → taçlı dalga hükümdarı
        const f = s.form || 2, rx = [12, 16, 18][f - 1], ry = [9, 8, 8.5][f - 1];
        cokgen(g, [rx - 2, -2, rx + 8, -10, rx + 12, -12, rx + 9, -6, rx + 14, -2, rx + 8, -2], D);
        cokgen(g, [rx - 2, -2, rx + 9, -7, rx + 12, -2], Rr);
        gElips(g, 0, 0, rx, ry, Rr);
        if (!arka) gElips(g, -2, ry * .45, rx * .78, ry * .45, K);
        gElips(g, -rx - 2, 2, 6, 3.2, Rr); elips(g, -rx - 6, 2.6, 2, 1.2, golgeR(Rr, .7));
        cokgen(g, [-2, -ry + 1, 4, -ry - 7 - f, 7, -ry + 1], D); cokgen(g, [-1, -ry + 1, 4, -ry - 5 - f, 5, -ry + 1], acik(D, .25));
        cokgen(g, [-3, ry * .5, 2, ry + 5, 5, ry * .5], golgeR(Rr, .8));
        if (f === 3) { g.strokeStyle = V; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-rx + 4, -3); g.quadraticCurveTo(0, -7, rx - 3, -3); g.stroke(); for (const xx of [-6, 0, 6]) elips(g, xx, -2.5 + Math.abs(xx) * .15, 1.2, 1.2, V); }
        break;
      }
      case 'balina': { // balina: yavru → fıskiyeli dev → sırtında ada taşıyan okyanus babası
        const f = s.form || 2, rx = [14, 19, 22][f - 1], ry = [10, 12, 13][f - 1];
        cokgen(g, [rx - 3, -2, rx + 6, -14, rx + 13, -16, rx + 9, -9, rx + 14, -4, rx + 6, 0], D);
        gElips(g, 0, 2, rx, ry, Rr);
        if (!arka) { gElips(g, -3, ry * .55 + 2, rx * .8, ry * .45, K); for (let i = 0; i < 4; i++) R(g, -rx * .6, ry * .3 + 3 + i * 2, rx * 1.1, .7, golgeR(K, .8)); }
        cokgen(g, [-2, ry * .4, 4, ry + 6, 8, ry * .4 + 1], golgeR(Rr, .8));
        if (f >= 2) { for (const [a, b2, r2] of [[0, -ry - 4, 2], [-3, -ry - 8, 2.4], [3, -ry - 9, 2.2], [0, -ry - 12, 2.6]]) { elips(g, a, b2, r2, r2 * 1.2, acik(V, .4)); elips(g, a - .5, b2 - .5, r2 * .5, r2 * .5, '#ffffff'); } }
        if (f === 3) { // sırtında ada
          elips(g, 6, -ry + 1, 9, 3, '#e8d090'); elips(g, 6, -ry, 7, 2.2, '#f4e0a8');
          R(g, 7, -ry - 10, 1.6, 9, '#8a5a32'); for (const [a, b2] of [[-4, -1], [4, -1], [0, -3], [-3, 2], [3, 2]]) cokgen(g, [8, -ry - 10, 8 + a * 1.4, -ry - 10 + b2 - 1, 8 + a * 1.2, -ry - 10 + b2 + 1], '#3aa04a');
        }
        break;
      }
      case 'balik': {
        cokgen(g, [8, 2, 20, -9, 17, 2, 20, 13], golgeR(Rr, .8)); cokgen(g, [9, 2, 18, -6, 16, 2, 18, 10], D);
        cokgen(g, [-7, -6, 1, -15, 6, -6], D); cokgen(g, [-5, -6, 1, -12, 4, -6], acik(D, .3));
        gElips(g, -2, 2, 13.5, 9.5, Rr);
        if (!arka) gElips(g, -3, 6.5, 9, 3.6, K);
        cokgen(g, [0, 4, 6, 9, 1, 9], D);
        break;
      }
      case 'totem': {
        const kat = s.kat || 3, renkler = [Rr, karisim(Rr, V, .25), golgeR(Rr, .9)];
        for (let i = 0; i < kat; i++) {
          const y0 = 4 - i * 11, c1 = renkler[i % 3];
          gKutu(g, -9, y0, 18, 12, c1);
          if (i > 0 && !arka) { R(g, -5, y0 + 3, 3, 3, '#1a1428'); R(g, 2, y0 + 3, 3, 3, '#1a1428'); R(g, -4, y0 + 4, 1, 1, V); R(g, 3, y0 + 4, 1, 1, V); R(g, -3, y0 + 8, 6, 1.5, '#1a1428'); }
          if (i === 1) for (const sx of [-1, 1]) cokgen(g, [9 * sx, y0 + 3, 15 * sx, y0 - 1, 13 * sx, y0 + 6, 9 * sx, y0 + 8], V);
        }
        R(g, -10, 15, 20, 1.5, golgeR(Rr, .6));
        break;
      }
      case 'sandik': {
        const ac = s.acik || 0, kc = Rr;
        gKutu(g, -12, 1, 24, 14, kc);
        R(g, -12, 6, 24, 2, '#c8a040'); R(g, -3, 1, 2, 14, '#c8a040'); R(g, 3, 1, 2, 14, '#c8a040');
        if (ac) { cokgen(g, [-11, 2, 11, 2, 10, 2 - ac * 4, -10, 2 - ac * 4], '#1a0e14'); for (let i = -4; i <= 4; i++) { cokgen(g, [i * 2.4 - 1.1, 2, i * 2.4, 2 - ac * 1.6, i * 2.4 + 1.1, 2], '#fff8e8'); } if (ac > 1) cokgen(g, [-3, 2, 3, 2, 5, 7, 0, 9, -4, 6], '#e05a7a'); }
        gKutu(g, -12, -8 - ac * 4, 24, 10, kc);
        R(g, -12, -4 - ac * 4, 24, 1.6, '#c8a040');
        if (ac) for (let i = -4; i <= 4; i++) cokgen(g, [i * 2.4 - 1.1, 2 - ac * 4, i * 2.4, 2 - ac * 4 + ac * 1.6, i * 2.4 + 1.1, 2 - ac * 4], '#fff8e8');
        gKutu(g, -2.5, -4 - ac * 4, 5, 5, '#e8c050');
        R(g, -.6, -2.6 - ac * 4, 1.2, 2, '#3a2a1a');
        break;
      }
      case 'fincan': {
        elips(g, 0, 13, 15, 3.6, golgeR('#f4f0f8', .8)); elips(g, 0, 12.4, 14, 3, '#f4f0f8');
        g.strokeStyle = golgeR(Rr, .8); g.lineWidth = 3; g.beginPath(); g.ellipse(12, 3, 4, 4.5, 0, -Math.PI / 2, Math.PI / 2); g.stroke();
        cokgen(g, [-12, -6, 12, -6, 9, 11, -9, 11], golgeR(Rr, .85)); cokgen(g, [-11.5, -6, 11, -6, 8, 10, -8.5, 10], Rr);
        elips(g, 0, -6, 12, 3, golgeR(Rr, .7)); elips(g, 0, -6, 10.5, 2.2, '#4a2a1a');
        cokgen(g, [-8, -5, -6, 8, -4, 8, -6, -5], isikR(Rr, .3));
        if (!arka) { g.strokeStyle = '#e8e0f0'; g.lineWidth = 1; g.beginPath(); for (const a of [-4, 2]) { g.moveTo(a, -9); g.quadraticCurveTo(a + 3, -12, a, -15); g.quadraticCurveTo(a - 3, -18, a, -21); } g.stroke(); }
        break;
      }
      case 'kardan': {
        gElips(g, 0, 9, 12, 8, Rr); gElips(g, 0, -3, 9, 7.5, Rr);
        if (s.kat > 2) for (const sx of [-1, 1]) { cizgiC(g, '#6a4a2a', 1.6, [7 * sx, -3, 12 * sx, -7, 16 * sx, -12]); }
        if (!arka) for (const yy of [6, 10, -1]) elips(g, 0, yy, 1.1, 1.1, '#2a2a3a');
        break;
      }
    }
    if (s.bas) { /* kafa aşağıda */ }
  } else if (s.bas) {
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
  // ---- sırttaki büyük ekler (gövdenin üstünde)
  if (var_('kabukSirt')) sirtta(() => {
    const kc = s.kab || '#6a8a4a';
    gElips(g, -1, 1, 13, 9.5, kc);
    g.strokeStyle = golgeR(kc, .6); g.lineWidth = .9; g.beginPath();
    for (const [a, b2] of [[-6, -2], [3, -3], [-2, 4], [7, 3]]) { for (let i = 0; i <= 6; i++) { const t = i / 6 * Math.PI * 2; g.lineTo(a + Math.cos(t) * 3.4, b2 + Math.sin(t) * 2.8); } g.moveTo(a + 6, b2); }
    g.stroke();
    R(g, -14, 8, 26, 1.4, golgeR(kc, .7));
  });
  if (var_('volkanSirt')) sirtta(() => {
    cokgen(g, [-8, -4, -3, -18, 3, -18, 8, -4], '#6a5a52'); cokgen(g, [-6, -5, -2.5, -17, 0, -17, -2, -5], '#8a7a6e');
    elips(g, 0, -18, 3.6, 1.6, '#ff6a1a'); elips(g, 0, -18.3, 2.4, 1, '#ffe27a');
    cokgen(g, [-2, -18, -3.5, -12, -1, -14], '#ff8a2a'); cokgen(g, [2, -18, 3.5, -10, 1.2, -13], '#ff8a2a');
    for (const [a, b2, r2] of [[-1, -23, 2.6], [2, -27, 3.2], [-1, -31, 2.4]]) elips(g, a, b2, r2, r2, '#8a8090');
  });
  if (var_('agacSirt')) sirtta(() => {
    R(g, -1, -16, 2.4, 12, '#7a5a3a');
    for (const [a, b2, r2] of [[-6, -17, 5], [6, -17, 5], [0, -21, 6], [-3, -13, 4], [4, -13, 4]]) gElips(g, a, b2, r2, r2 * .85, s.yap || '#4aa04a');
    if (s.cc) for (const [a, b2] of [[-5, -19], [4, -21], [6, -14]]) elips(g, a, b2, 1.4, 1.4, s.cc);
  });
  // ---- desenler (yalnızca gövdenin üstüne)
  const desen = fn => { g.save(); g.globalCompositeOperation = 'source-atop'; fn(); g.restore(); };
  if (var_('cizgi')) desen(() => { for (const yy of (s.bas && !BAS_YER[s.g] ? [4, 9.5] : [1, 6.5])) { R(g, -16, yy, 32, 2.6, '#3a2a2e'); R(g, -16, yy + 2.6, 32, .6, '#5a4a40'); } });
  if (var_('ugur')) desen(() => {
    R(g, -.6, -12 + by, 1.4, 26, '#2a2230');
    for (const [a, b2, r2] of [[-6, -4, 2.6], [6, -4, 2.6], [-8, 4, 2.2], [8, 4, 2.2], [-4, 9, 1.8], [4, 9, 1.8]]) elips(g, a, b2 + by, r2, r2, '#2a2230');
    elips(g, 0, -8 + by, 10, 5, '#2a2230');
  });
  if (var_('isaret') && !['kukuleta', 'orumcek'].includes(s.g)) desen(() => {
    g.strokeStyle = V; g.lineWidth = 1.3; g.lineCap = 'round'; g.beginPath();
    const ox = s.g === 'dortayak' ? 4 : 0, oy = s.g === 'dortayak' ? 2 : by;
    for (const [a, b2] of [[-6, -2], [6, -2], [0, 6]]) { g.moveTo(ox + a - 2, oy + b2 - 2); g.lineTo(ox + a, oy + b2 + 1); g.lineTo(ox + a + 2, oy + b2 - 2); }
    g.moveTo(ox - 9, oy + 4); g.lineTo(ox - 11, oy + 8); g.moveTo(ox + 9, oy + 4); g.lineTo(ox + 11, oy + 8);
    g.stroke();
    for (const [a, b2] of [[0, -6], [-4, 10], [4, 10]]) elips(g, ox + a, oy + b2, 1, 1, acik(V, .5));
  });
  if (var_('igneler')) desen(() => { g.strokeStyle = '#f8f0d8'; g.lineWidth = .7; g.beginPath(); for (let yy = -12; yy <= 12; yy += 4) for (let xx = -12 + (yy % 8 ? 2 : 0); xx <= 12; xx += 5) { g.moveTo(xx, yy); g.lineTo(xx + 1.2, yy - 1.2); g.moveTo(xx, yy); g.lineTo(xx - 1.2, yy - 1.2); } g.stroke(); });
  // ================= ÖN EKLER (gövde) =================
  if (var_('benek')) { const ox = s.g === 'dortayak' ? 4 : 0, oy = s.g === 'dortayak' ? 0 : by; for (const [a, b] of [[-6, 0], [5, -2], [7, 6], [-4, 8], [0, -5]]) elips(g, ox + a, b + oy, 1.8, 1.4, s.bnk || acik(Rr, .45)); }
  if (var_('pul')) { const ox = s.g === 'dortayak' ? 4 : 0; g.strokeStyle = isikR(Rr, .3); g.lineWidth = .8; g.beginPath(); for (const [a, b2] of [[-6, -1], [0, -3], [6, -1], [-3, 3], [3, 3]]) { g.moveTo(ox + a - 2, b2 + by); g.quadraticCurveTo(ox + a, b2 + 2 + by, ox + a + 2, b2 + by); } g.stroke(); }
  if (var_('zirh')) { const w = s.g === 'golem' ? 1.25 : 1; for (const sx of [-1, 1]) { cokgen(g, [8 * sx * w, -1 + by, 14 * sx * w, 2 + by, 13 * sx * w, 10 + by, 8 * sx * w, 9 + by], s.zc || '#6a6a7e'); cokgen(g, [9 * sx * w, 0 + by, 12 * sx * w, 2 + by, 11 * sx * w, 6 + by], acik(s.zc || '#6a6a7e', .5)); R(g, 10.5 * sx * w - .5, 7 + by, 1, 1, '#e8e8f8'); } }
  if (var_('lav')) { g.strokeStyle = '#ffb030'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-6, 2); g.lineTo(-3, 6); g.lineTo(-5, 10); g.moveTo(5, 0); g.lineTo(7, 5); g.lineTo(4, 9); g.stroke(); }
  if (var_('simsekCizgi')) { cokgen(g, [-4, -2 + by, 1, -2 + by, -1, 2 + by, 3, 2 + by, -3, 10 + by, -1, 4 + by, -5, 4 + by], '#ffd820'); }
  if (var_('dikis')) { g.strokeStyle = '#5a3a4a'; g.lineWidth = .8; g.beginPath(); g.moveTo(4, -2 + by); g.lineTo(5, 10 + by); for (let i = 0; i < 4; i++) { g.moveTo(3, i * 3 + by); g.lineTo(6.5, i * 3 + .5 + by); } g.stroke(); R(g, -9, 3 + by, 5, 4, karisim(Rr, '#a0c8e0', .5)); R(g, -9, 3 + by, 5, .6, '#5a3a4a'); }
  if (var_('damlama')) for (const [a, b2, r2] of [[-7, 12, 2], [1, 13.5, 2.4], [8, 11.5, 1.8], [-11, 6, 1.6]]) { elips(g, a, b2 - 2, r2 * .7, 2.5, Rr); gElips(g, a, b2, r2, r2 * 1.1, Rr); }
  if (var_('penguenYuz')) { gElips(g, 0, 3, 7.5, 10.5, K); }
  if (var_('yuzgecKol')) for (const sx of [-1, 1]) { g.save(); g.translate(9.5 * sx, 1); g.rotate(.45 * sx); gElips(g, 0, 4, 2.6, 7, D); g.restore(); }
  if (var_('kollar') && !['insan', 'golem', 'dik', 'agac'].includes(s.g)) { const yk = s.bas ? 6 : 3; gElips(g, -11, yk, 3.5, 2.6, Rr); gElips(g, 11, yk, 3.5, 2.6, Rr); }
  if (var_('kiskac') || var_('kiskacBuyuk')) {
    const b = var_('kiskacBuyuk') ? 1.45 : 1, oy = s.g === 'insan' ? -4 : s.g === 'kure' ? 0 : 2;
    for (const sx of [-1, 1]) {
      cizgiC(g, golgeR(Rr, .8), 4 * b, [8 * sx, oy + 4, 12 * sx * b, oy + 6, 14 * sx * b, oy - 1]);
      cizgiC(g, Rr, 2.6 * b, [8 * sx, oy + 4, 12 * sx * b, oy + 6, 14 * sx * b, oy - 1]);
      g.save(); g.translate(15 * sx * b, oy - 4 * b); g.scale(b * sx, b);
      gElips(g, 0, 0, 5, 4.4, Rr); cokgen(g, [-2, -2, 2, -10, 5, -9, 3, -3], Rr); cokgen(g, [-4, -1, -5, -8, -2, -8, -1, -2], golgeR(Rr, .85));
      R(g, -1, -7, 1, 4, golgeR(Rr, .6)); g.restore();
    }
  }
  if (var_('pence')) { const yk = s.g === 'dortayak' ? 14.5 : s.g === 'dik' ? 16.5 : s.g === 'golem' ? 14 : s.bas ? 16 : 12.5; const xs = s.g === 'dortayak' ? [-9, 8.5] : s.g === 'golem' ? [-17, 17] : [-6, 6]; for (const px of xs) for (let i = -1; i <= 1; i++) { cokgen(g, [px + i * 1.6 - .5, yk, px + i * 1.6 + .5, yk, px + i * 1.6, yk + 2.4], '#f4f0e0'); } }
  if (var_('vida')) { for (const vx of [-13, 10]) { R(g, vx, 1, 3, 3, '#8a8a9a'); R(g, vx + 1, 2, 1, 1, '#ddd'); } }
  if (var_('fener')) { const fy = s.g === 'kukuleta' ? 6 : s.g === 'maske' ? 8 : s.bas ? 8 : 4, fx = s.g === 'kukuleta' ? 11 : 0; R(g, fx - 5, fy - 6, 10, 2, '#3a3a4a'); gElips(g, fx, fy, 5.5, 6.5, '#7ad0ff'); elips(g, fx, fy + 1, 3, 4, '#d8f4ff'); elips(g, fx, fy + 2, 1.5, 2, '#ffffff'); R(g, fx - 5, fy + 6, 10, 2, '#3a3a4a'); }
  if (var_('mum')) { R(g, -6, 10, 12, 9, '#efe6d0'); R(g, 2, 10, 4, 9, '#d8ccb0'); for (const [a, h] of [[-5, 4], [-1, 6], [3, 3]]) gElips(g, a, 10 + h / 2, 1.6, h / 2 + 1, '#f8f2e0'); elips(g, 0, 19, 9, 2, '#a89470'); }
  if (var_('avize')) {
    g.strokeStyle = '#c8a040'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -26); g.lineTo(0, -16); g.moveTo(-16, 12); g.quadraticCurveTo(0, 22, 16, 12); g.stroke();
    for (const sx of [-1, 1]) { cizgiC(g, '#c8a040', 1.6, [0, 14, 10 * sx, 18, 16 * sx, 8]); R(g, 16 * sx - 2, 5, 4, 4, '#efe6d0'); elips(g, 16 * sx, 1, 2.4, 4, Rr); elips(g, 16 * sx, 2, 1.4, 2.4, K); }
    gElips(g, 0, 16, 3, 3, '#e8c050');
  }
  if (var_('zincir')) {
    for (const sx of [-1, 1]) {
      g.strokeStyle = '#8a8aa0'; g.lineWidth = 1.2;
      for (let i = 0; i < 5; i++) { g.beginPath(); g.ellipse(sx * (11 + i * 1.6), 2 + i * 3.2, i % 2 ? 1 : 1.8, i % 2 ? 1.8 : 1.1, 0, 0, Math.PI * 2); g.stroke(); }
      gKutu(g, sx * 18 - 2.5, 17, 5, 5, '#5a5a6a'); R(g, sx * 18 - .5, 18, 1, 2, '#2a2a3a');
    }
  }
  if (var_('halkalar')) { g.strokeStyle = acik(V, .25); g.lineWidth = 2.2; g.beginPath(); g.ellipse(0, 1, 21, 6, -.25, 0, Math.PI); g.stroke(); }
  if (var_('yildizlar')) for (const [a, b2, r2] of [[-18, -12, 2.8], [18, -8, 2.4], [-16, 10, 2.2], [17, 12, 2.8], [0, -24, 2]]) { gElips(g, a, b2, r2, r2, V); elips(g, a - r2 * .3, b2 - r2 * .3, r2 * .4, r2 * .4, '#ffffff'); }
  // ================= KAFA =================
  if (s.bas) basUzayi(() => {
    if (s.basTip === 'kapan') {
      gElips(g, 0, 2, 11, 6, golgeR(Rr, .9)); elips(g, 0, 2, 8.5, 3.6, '#c83a5a');
      for (let i = -3; i <= 3; i++) { cokgen(g, [i * 2.5 - 1, -1.5, i * 2.5, 2, i * 2.5 + 1, -1.5], '#fff8e8'); cokgen(g, [i * 2.5 - 1, 5.6, i * 2.5, 2.4, i * 2.5 + 1, 5.6], '#fff8e8'); }
      g.save(); g.translate(0, -3); gElips(g, 0, -2, 11, 6.5, Rr); g.restore();
      for (let i = -4; i <= 4; i++) cokgen(g, [i * 2.6 - .8, -9, i * 3, -13 + Math.abs(i) * .4, i * 2.6 + .8, -9], K);
      return;
    }
    if (s.g === 'kaya' || (s.g === 'golem' && s.basKaya)) { cokgen(g, [-10, 6, -11, -4, -5, -10, 5, -10, 11, -4, 10, 6], Rr); cokgen(g, [5, -10, 11, -4, 10, 6, 4, 6], golgeR(Rr, .82)); cokgen(g, [-8, -4, -4, -8, -1, -8, -6, -2], isikR(Rr, .25)); }
    else if (s.g === 'kure') { gElips(g, 0, 0, 10, 9.5, Rr); if (!var_('ugur')) R(g, -10, -2, 20, 1.5, koyu(Rr, .75)); else elips(g, 0, -4, 8, 5, '#2a2230'); }
    else if (s.g === 'kutu' || (s.g === 'golem' && var_('ekran'))) gKutu(g, -10, -9, 20, 16, Rr);
    else if (s.g === 'kardan') gElips(g, 0, 0, 9, 8.5, Rr);
    else gElips(g, 0, 0, s.g === 'kus' ? 9 : 10, 9.5, s.basR || Rr);
    if (s.g === 'yun') for (const [a, b2, r2] of [[-5, -9, 4], [0, -11, 4.5], [5, -9, 4]]) gElips(g, a, b2, r2, r2 * .85, K);
    if (var_('burunUzun')) { gElips(g, -7, 3, 5, 3.6, s.basR || Rr); elips(g, -10.5, 2.6, 1.4, 1.2, '#1a1428'); }
  });
  // ================= BAŞ SÜSLERİ VE YÜZ =================
  basUzayi(() => {
    if (s.basTip === 'kapan') { if (!arka) for (const sx of [-1, 1]) { elips(g, 4 * sx, -7, 2.4, 2.4, '#ffffff'); elips(g, 4 * sx, -6.6, 1.3, 1.6, '#1a1428'); R(g, 4 * sx - 1, -8.4, .9, .9, '#fff'); } return; }
    const K2 = K;
    if (var_('cicekBas')) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.save(); g.translate(Math.cos(a) * 10, Math.sin(a) * 9.5); g.rotate(a + Math.PI / 2); gElips(g, 0, 0, 3.6, 5.5, s.cc || V); g.restore(); }
    switch (s.k) {
      case 'sivri': for (const sx of [-1, 1]) { cokgen(g, [9 * sx, -2, 8 * sx, -16, 2 * sx, -7], Rr); cokgen(g, [7.5 * sx, -4, 7.5 * sx, -12, 4 * sx, -7], K2); cokgen(g, [8.2 * sx, -6, 8 * sx, -14, 7 * sx, -9], isikR(Rr, .3)); } break;
      case 'kedi': for (const sx of [-1, 1]) { cokgen(g, [10 * sx, -3, 8 * sx, -15, 2 * sx, -8], Rr); cokgen(g, [8.5 * sx, -5, 7.5 * sx, -12, 4 * sx, -8], '#f8a8b8'); } break;
      case 'uzun': for (const sx of [-1, 1]) { g.save(); g.translate(5 * sx, -8); g.rotate(.18 * sx); gElips(g, 0, -8, 3.4, 9, Rr); elips(g, 0, -8, 1.6, 6.5, '#f8b8c8'); g.restore(); } break;
      case 'yuvarlak': for (const sx of [-1, 1]) { gElips(g, 8.5 * sx, -6.5, 4.2, 4.2, Rr); elips(g, 8.5 * sx, -6.5, 2.2, 2.2, '#f8b8c8'); } break;
      case 'sarkik': for (const sx of [-1, 1]) { g.save(); g.translate(9 * sx, -4); g.rotate(-.4 * sx); gElips(g, 0, 4, 3.6, 7, golgeR(Rr, .85)); g.restore(); } break;
      case 'yaprak': for (const sx of [-1, 1]) { cokgen(g, [5 * sx, -6, 15 * sx, -15, 11 * sx, -4], '#2e8a34'); cokgen(g, [6 * sx, -6, 13 * sx, -13, 10 * sx, -5], '#5ac04a'); R(g, 9 * sx - .4, -10, .8, 4, '#9be07a'); } break;
      case 'boynuz': for (const sx of [-1, 1]) { cokgen(g, [7 * sx, -6, 12 * sx, -19, 3 * sx, -8], s.bc2 || '#b8a888'); cokgen(g, [6 * sx, -7, 10 * sx, -16, 4.5 * sx, -8], acik(s.bc2 || '#b8a888', .6)); } break;
      case 'tepe': cokgen(g, [-2, -7, -1, -18, 3, -13, 6, -17, 5, -7], s.tc || '#e04a3a'); cokgen(g, [-1, -8, -.5, -15, 2, -11], acik(s.tc || '#e04a3a', .35)); break;
      case 'anten': g.strokeStyle = '#3a2a4a'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-3, -8); g.quadraticCurveTo(-6, -13, -7, -17); g.moveTo(3, -8); g.quadraticCurveTo(6, -13, 7, -17); g.stroke(); gElips(g, -7, -17, 2.2, 2.2, s.ac2 || '#ffd840'); gElips(g, 7, -17, 2.2, 2.2, s.ac2 || '#ffd840'); break;
      case 'diken': for (const a of [-6, 0, 6]) { cokgen(g, [a - 3, -8, a, -16, a + 3, -8], D); cokgen(g, [a - 1, -9, a, -14, a + .5, -9], acik(D, .3)); } break;
      case 'yuzgec': cokgen(g, [-3, -7, 1, -18, 6, -7], D); cokgen(g, [-1, -8, 1, -15, 4, -8], acik(D, .3)); break;
      case 'baykus': for (const sx of [-1, 1]) { cokgen(g, [3 * sx, -7, 11 * sx, -16, 9 * sx, -4], D); cokgen(g, [5 * sx, -7, 10 * sx, -13, 8.5 * sx, -6], acik(D, .25)); } break;
    }
    if (var_('boynuzGeyik')) for (const sx of [-1, 1]) { cizgiC(g, '#d8c49a', 2, [4 * sx, -7, 7 * sx, -14, 6 * sx, -22]); cizgiC(g, '#d8c49a', 1.6, [6.5 * sx, -13, 11 * sx, -15, 13 * sx, -19]); cizgiC(g, '#d8c49a', 1.4, [6.4 * sx, -18, 3 * sx, -20, 2 * sx, -24]); if (var_('isaret')) for (const [a, b2] of [[6, -22], [13, -19], [2, -24]]) elips(g, a * sx, b2, 1.2, 1.2, V); }
    if (var_('boynuzTek')) { const u = s.bu || 1; cokgen(g, [-2.6, -7, 0, -7 - 16 * u, 2.6, -7], s.bc2 || '#f0e4c0'); g.strokeStyle = golgeR(s.bc2 || '#f0e4c0', .7); g.lineWidth = .7; g.beginPath(); for (let i = 1; i < 4; i++) { const yy = -7 - i * 4 * u; g.moveTo(-2.4 + i * .6, yy + 1); g.lineTo(2.4 - i * .6, yy - 1); } g.stroke(); }
    if (var_('kivrikBoynuz')) for (const sx of [-1, 1]) { gElips(g, 10.5 * sx, -3, 4.8, 4.8, '#d8c49a'); elips(g, 10.5 * sx, -3, 2.8, 2.8, '#a88e62'); elips(g, 10.8 * sx, -2.8, 1.4, 1.4, '#e8d8b0'); }
    if (var_('filiz')) { R(g, -.7, -16, 1.4, 8, '#3d8a2a'); cokgen(g, [0, -15, -9, -20, -6, -12], '#4caf50'); cokgen(g, [0, -15, 9, -20, 6, -12], '#6ac860'); cokgen(g, [-1, -15, -6, -18, -5, -14], '#8ad878'); }
    if (var_('sapka')) { const sc = s.sc || '#d8403a'; gElips(g, 0, -6, 16, 9, sc); for (const [a, b2, r1, r2] of [[-7, -9, 2.8, 2.2], [6, -11, 3.2, 2.4], [1, -4, 2.2, 1.7], [11, -5, 1.8, 1.4]]) elips(g, a, b2, r1, r2, s.sn || '#fff'); }
    if (var_('kurbaga')) { for (const sx of [-1, 1]) gElips(g, 6 * sx, -8, 4.8, 4.8, Rr); }
    if (var_('yosun') && !var_('salyangoz')) { for (const [a, b2, r2] of [[-7, -8, 3.6], [-2, -10, 4], [4, -10, 4], [8, -7, 3.4]]) gElips(g, a, b2, r2, r2 * .8, '#5aa84a'); R(g, -9, -6, 1.2, 4, '#4a9a3a'); R(g, 9, -5, 1.2, 3, '#4a9a3a'); }
    if (var_('kafatasi')) { gElips(g, 0, -1, 8.5, 8.5, '#efe8d6'); cokgen(g, [-5, 5, 5, 5, 4, 10, -4, 10], '#e0d8c2'); g.strokeStyle = '#8a8070'; g.lineWidth = .6; g.beginPath(); for (let i = -3; i <= 3; i += 1.5) { g.moveTo(i, 6); g.lineTo(i, 9.5); } g.stroke(); cokgen(g, [-1, 2, 1, 2, 0, 4], '#2a2028'); }
    if (var_('kask')) { gElips(g, 0, -1, 10.8, 10.2, s.zc || '#8a94a8'); R(g, -8, -2, 16, 3, '#141020'); R(g, -.8, -10, 1.6, 8, acik(s.zc || '#8a94a8', .3)); cokgen(g, [-1, -10, 6, -20, 12, -16, 4, -8], V); cokgen(g, [0, -10, 6, -18, 9, -16, 3, -9], acik(V, .3)); if (!arka) { R(g, -5, -1.4, 2, 1.6, V); R(g, 3, -1.4, 2, 1.6, V); } }
    if (var_('alevTac')) for (const [a, h] of [[-7, 7], [-3.5, 11], [0, 14], [3.5, 11], [7, 7]]) { cokgen(g, [a - 2.6, -7, a, -7 - h, a + 2.6, -7], s.atc || '#ff7a1a'); cokgen(g, [a - 1.4, -7, a, -7 - h * .65, a + 1.4, -7], s.atc2 || '#ffe27a'); }
    if (var_('tac')) { const ty = var_('sapka') ? -14 : var_('kask') ? -10 : -9; cokgen(g, [-7, ty, -7, ty - 6, -4, ty - 3, 0, ty - 8, 4, ty - 3, 7, ty - 6, 7, ty], '#e8b830'); cokgen(g, [-6, ty, -6, ty - 4, -4, ty - 2, 0, ty - 6, 0, ty], '#ffd860'); R(g, -7, ty - 1, 14, 1.5, '#b8881a'); elips(g, 0, ty - 3, 1.3, 1.3, s.tg || '#e83a5a'); }
    if (var_('hale')) { g.strokeStyle = '#7a6a2a'; g.lineWidth = 2.6; g.beginPath(); g.ellipse(0, -17, 8, 2.4, 0, 0, Math.PI * 2); g.stroke(); g.strokeStyle = '#ffe88a'; g.lineWidth = 1.6; g.stroke(); }
    if (var_('olta')) { cizgiC(g, golgeR(Rr, .7), 1.4, [0, -8, -4, -20, -12, -18]); gElips(g, -12, -16, 3.4, 3.4, V); elips(g, -12.6, -16.6, 1.6, 1.6, '#ffffff'); }
    if (var_('hortumBurun')) { cizgiC(g, golgeR(Rr, .8), 5.4, [0, 2, -1, 10, 3, 15]); cizgiC(g, Rr, 3.8, [0, 2, -1, 10, 3, 15]); }
    if (var_('fildisi')) for (const sx of [-1, 1]) { cizgiC(g, '#c8bca0', 2.8, [4 * sx, 4, 9 * sx, 10, 6 * sx, 15]); cizgiC(g, '#fffaf0', 1.6, [4 * sx, 4, 9 * sx, 10, 6 * sx, 15]); }
    // ---- yüz
    if (arka) return;
    const yuz = s.yuz || '';
    if (yuz === 'yok' || var_('kask')) return;
    const fy = var_('sapka') ? 3 : -1;
    const yanak = (cx, cy) => elips(g, cx, cy, 1.9, 1.1, karisim(Rr, '#ff6a8a', .55));
    if (yuz === 'kukuleta') { for (const sx of [-1, 1]) { elips(g, 2.6 * sx, 1, 1.9, 1.3, V); R(g, 2.6 * sx - .6, .5, 1.2, .8, '#ffffff'); } return; }
    if (yuz === 'maske') {
      for (const sx of [-1, 1]) { cokgen(g, [1.5 * sx, -1, 7 * sx, -4, 7.5 * sx, 1, 2.5 * sx, 2], '#0c0814'); elips(g, 4.6 * sx, -.6, 1.2, 1.2, V); }
      g.strokeStyle = '#0c0814'; g.lineWidth = 1; g.beginPath(); g.moveTo(-4, 7); g.quadraticCurveTo(0, s.goz === 'kizgin' ? 5 : 9, 4, 7); g.stroke(); return;
    }
    if (yuz === 'sandik') { for (const sx of [-1, 1]) { elips(g, 4 * sx, -3, 1.8, 1.4, V); R(g, 4 * sx - .4, -3.6, .8, .6, '#ffffff'); } return; }
    if (var_('ekran')) {
      kutuCiz(g, -7.5, fy - 5, 15, 9.5, 2, '#14202e', '#3a4a5e', .8);
      const ec = s.ec || '#5af0ff';
      R(g, -4.5, fy - 2.5, 2, 3, ec); R(g, 2.5, fy - 2.5, 2, 3, ec); R(g, -4.5, fy - 2.5, 1, 1, '#d8ffff'); R(g, 2.5, fy - 2.5, 1, 1, '#d8ffff');
      R(g, -2, fy + 1.8, 4, .8, ec); R(g, -3, fy + 1, 1, .8, ec); R(g, 2, fy + 1, 1, .8, ec);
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
      } else if (gz === 'parlayan') {
        for (const sx of [-1, 1]) {
          cokgen(g, [1.2 * sx, fy - .5, 4 * sx, fy - 3, 7.2 * sx, fy - 1.6, 5.6 * sx, fy + 2, 2 * sx, fy + 1.6], koyu(V, .55));
          cokgen(g, [1.8 * sx, fy - .3, 4 * sx, fy - 2.2, 6.4 * sx, fy - 1.2, 5.2 * sx, fy + 1.3, 2.4 * sx, fy + 1.1], V);
          elips(g, 4 * sx, fy - .4, 1.3, 1, '#ffffff');
        }
      } else if (gz === 'bos') {
        for (const sx of [-1, 1]) { elips(g, 4 * sx, fy, 2.8, 3.2, '#0c0814'); elips(g, 4 * sx, fy + .4, 1, 1, V); }
      } else if (gz === 'tek') {
        elips(g, 0, fy - .5, 5, 4.8, '#1a1428'); elips(g, 0, fy - .5, 4.2, 4, '#fffaf0'); elips(g, 0, fy - .2, 2.8, 2.8, iris); elips(g, 0, fy - .2, 1, 2.4, '#0c0814'); R(g, -2.5, fy - 3, 1.4, 1.4, '#fff');
        if (s.agiz !== 'yok') { cokgen(g, [-2.5, fy + 5, 2.5, fy + 5, 0, fy + 6.5], '#5a1a2a'); }
        if (var_('dis')) for (const sx of [-1, 1]) cokgen(g, [2 * sx, fy + 5, 3.5 * sx, fy + 5, 3 * sx, fy + 9], '#fffaf0');
        return;
      } else if (gz === 'yarik') {
        for (const sx of [-1, 1]) {
          const ex = 4.2 * sx;
          cokgen(g, [ex - 3.2 * sx, fy + .3, ex - .4 * sx, fy - 2.8, ex + 3 * sx, fy - 1.4, ex + 2 * sx, fy + 2, ex - 1.6 * sx, fy + 2.2], '#1a1428');
          cokgen(g, [ex - 2.4 * sx, fy + .3, ex - .3 * sx, fy - 2, ex + 2.2 * sx, fy - 1, ex + 1.5 * sx, fy + 1.4, ex - 1.3 * sx, fy + 1.5], karisim(V, '#ffe060', .35));
          R(g, ex - .35, fy - 1.8, .8, 3.2, '#0c0814'); R(g, ex - 1.6 * sx, fy - 1.2, .8, .8, '#ffffff');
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
          if (gz === 'parlak' || gz === 'normal') yanak(7.2 * sx, fy + 3.2);
        }
        if (gz === 'kizgin') {
          for (const sx of [-1, 1]) cokgen(g, [7 * sx, fy - 4.6, 1.2 * sx, fy - 3, 1.2 * sx, fy - 1.6, 7 * sx, fy - 2.6], s.basR || Rr);
          g.strokeStyle = '#1a1a2a'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-7, fy - 4.4); g.lineTo(-1.5, fy - 2.6); g.moveTo(7, fy - 4.4); g.lineTo(1.5, fy - 2.6); g.stroke();
        }
      }
      if (gz === 'yarik' || gz === 'parlayan') { g.strokeStyle = '#1a1428'; g.lineWidth = 1; g.beginPath(); g.moveTo(-7, fy - 4); g.lineTo(-2, fy - 2.6); g.moveTo(7, fy - 4); g.lineTo(2, fy - 2.6); g.stroke(); }
      if (var_('goz3')) { elips(g, 0, fy - 5.5, 2.2, 1.6, '#1a1428'); elips(g, 0, fy - 5.5, 1.6, 1.1, V); R(g, -.3, fy - 6.2, .6, 1.4, '#1a1428'); }
      if (var_('gozler')) for (const [a, b2] of [[-7.5, fy - 3.5], [7.5, fy - 3.5], [-2.5, fy - 6], [2.5, fy - 6]]) { elips(g, a, b2, 1.2, 1.2, '#1a1428'); elips(g, a, b2, .7, .7, V); }
      const agiz = s.agiz || '';
      if (s.g === 'kus' || var_('gaga')) { const gc = s.gc || '#f5b830'; cokgen(g, [-2.6, fy + 2, 2.6, fy + 2, 0, fy + (gz === 'yarik' ? 7.5 : 6)], gc); cokgen(g, [-2.6, fy + 2, 2.6, fy + 2, 0, fy + 3.5], acik(gc, .35)); }
      else if (agiz === 'sirit') {
        cokgen(g, [-6, fy + 2.4, 6, fy + 2.4, 4, fy + 5.6, 0, fy + 6.4, -4, fy + 5.6], '#1a0e18');
        for (let i = -2; i <= 2; i++) { cokgen(g, [i * 2.2 - .9, fy + 2.4, i * 2.2, fy + 4, i * 2.2 + .9, fy + 2.4], '#fffaf0'); }
      }
      else if (agiz === 'yok') { }
      else if (s.k === 'kedi' && gz !== 'yarik') { g.strokeStyle = '#4a1a1a'; g.lineWidth = .8; g.beginPath(); g.arc(-1, fy + 2.6, 1, .1 * Math.PI, .9 * Math.PI); g.arc(1, fy + 2.6, 1, .1 * Math.PI, .9 * Math.PI); g.stroke(); R(g, -.6, fy + 1.4, 1.2, .8, '#e87890'); }
      else {
        if (gz === 'kizgin' || gz === 'yarik' || agiz === 'dis') { cokgen(g, [-2.6, fy + 2.6, 2.6, fy + 2.6, 1.8, fy + 4.6, -1.8, fy + 4.6], '#5a1a2a'); cokgen(g, [-2.2, fy + 2.6, -1.3, fy + 5, -.4, fy + 2.6], '#fff'); cokgen(g, [.4, fy + 2.6, 1.3, fy + 5, 2.2, fy + 2.6], '#fff'); }
        else { cokgen(g, [-2, fy + 2.2, 2, fy + 2.2, 1.2, fy + 3.8, -1.2, fy + 3.8], '#6a1a2a'); elips(g, 0, fy + 3.4, .9, .5, '#ff7a8a'); }
      }
    }
    if (var_('burun')) { gElips(g, 0, fy + 3, 3.2, 2.4, '#f08aa0'); }
    if (var_('biyik')) { g.strokeStyle = '#3a3a4a'; g.lineWidth = .7; g.beginPath(); for (const sx of [-1, 1]) { g.moveTo(3 * sx, fy + 3); g.lineTo(11 * sx, fy + 1); g.moveTo(3 * sx, fy + 4); g.lineTo(11 * sx, fy + 5); } g.stroke(); }
    if (var_('dis')) for (const sx of [-1, 1]) cokgen(g, [2 * sx, fy + 3, 3.5 * sx, fy + 3, 3 * sx, fy + 7.5], '#fffaf0');
    if (var_('sakal')) { const sc = s.skc || '#6aa858'; cokgen(g, [-5, fy + 4, 5, fy + 4, 3, fy + 11, 0, fy + 14, -3, fy + 11], sc); cokgen(g, [-3, fy + 5, 0, fy + 5, -1, fy + 11], acik(sc, .25)); }
    if (var_('dikis')) { g.strokeStyle = '#5a3a4a'; g.lineWidth = .7; g.beginPath(); g.moveTo(-9, fy - 5); g.lineTo(-6, fy - 7); g.moveTo(-8.5, fy - 7); g.lineTo(-6.5, fy - 4.5); g.stroke(); }
  });
}
// Ottomon için piksel son işlem: renk tonlu kontur, kenar ışığı ve gölgesi; hayaletlerde saydam etek, efsanevilerde ışıltı
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function yaratikPikselle(c, golge, o = {}) {
  const W = c.width, H = c.height, g = c.getContext('2d'), id = g.getImageData(0, 0, W, H), d = id.data;
  for (let i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
  if (o.hayalet && !golge) {
    let y0 = H, y1 = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3]) { if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const bas = y1 - (y1 - y0) * .34;
    for (let y = Math.ceil(bas); y <= y1; y++) { const t = (y - bas) / (y1 - bas + 1); for (let x = 0; x < W; x++) if (BAYER[(y & 3) * 4 + (x & 3)] / 16 < t * .9) d[(y * W + x) * 4 + 3] = 0; }
  }
  const k = new Uint8ClampedArray(d);
  const op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && k[(y * W + x) * 4 + 3] > 0;
  const kv = o.kontur ? rgb(o.kontur) : null;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    if (k[i + 3]) {
      if (golge) { const v = golge === 'beyaz' ? 255 : 46; d[i] = d[i + 1] = d[i + 2] = v; if (golge !== 'beyaz') d[i + 2] = 70; continue; }
      if (o.duz) continue;
      let f = 1;
      if (!op(x + 1, y + 1)) f = .8; else if (!op(x + 2, y + 2) && !op(x + 1, y + 2)) f = .9;
      if (f < 1) { d[i] = k[i] * f + 18 * (1 - f); d[i + 1] = k[i + 1] * f + 8 * (1 - f); d[i + 2] = k[i + 2] * f + 46 * (1 - f); }
      else if (!op(x - 1, y - 1) && !op(x - 1, y)) { d[i] = k[i] + (255 - k[i]) * .22; d[i + 1] = k[i + 1] + (255 - k[i + 1]) * .22; d[i + 2] = k[i + 2] + (240 - k[i + 2]) * .2; }
      continue;
    }
    // dış kontur: komşu rengin koyusu (hayaletlerde parlak)
    let n = 0, r = 0, gg = 0, bb = 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (op(x + dx, y + dy)) { const j = ((y + dy) * W + x + dx) * 4; r += k[j]; gg += k[j + 1]; bb += k[j + 2]; n++; }
    if (!n) continue;
    if (golge) { d[i] = 20; d[i + 1] = 16; d[i + 2] = 34; d[i + 3] = 255; continue; }
    if (kv) { d[i] = kv[0]; d[i + 1] = kv[1]; d[i + 2] = kv[2]; d[i + 3] = 255; continue; }
    const alt = op(x, y - 1) ? .7 : 1;
    d[i] = (r / n * .3 + 24 * .7) * alt; d[i + 1] = (gg / n * .26 + 18 * .7) * alt; d[i + 2] = (bb / n * .3 + 44 * .7) * alt; d[i + 3] = 255;
  }
  // efsanevi: dış ışıltı halkası
  if (o.isilti && !golge) {
    const k2 = new Uint8ClampedArray(d), op2 = (x, y) => x >= 0 && y >= 0 && x < W && y < H && k2[(y * W + x) * 4 + 3] > 0, iv = rgb(o.isilti);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4; if (k2[i + 3]) continue;
      if (op2(x + 1, y) || op2(x - 1, y) || op2(x, y + 1) || op2(x, y - 1)) { d[i] = iv[0]; d[i + 1] = iv[1]; d[i + 2] = iv[2]; d[i + 3] = 150; }
    }
  }
  g.putImageData(id, 0, 0); return c;
}
const RESIM = {}, YERLESIM = {};
function asamaOlcek(T) { return (T.tek ? 1.3 : [.8, 1.04, 1.3][T.asama - 1]) * (T.s.boy || 1) * 1.2; }
// Ottomonu 64x64 içine sığdır, ayakları zemine oturt
function yaratikYerlesim(tur) {
  if (YERLESIM[tur]) return YERLESIM[tur];
  const T = TUR[tur], c = tuval(170, 170), g = c.getContext('2d'), k = asamaOlcek(T);
  g.translate(85, 95); g.scale(k, k); yaratikCiz(g, T.s, false, T.tip);
  const d = g.getImageData(0, 0, 170, 170).data; let x0 = 170, x1 = 0, y0 = 170, y1 = 0;
  for (let y = 0; y < 170; y++) for (let x = 0; x < 170; x++) if (d[(y * 170 + x) * 4 + 3] > 110) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < x0) { x0 = x1 = 85; y0 = y1 = 95; }
  const boyut = Math.max(x1 - x0 + 1, y1 - y0 + 1), hedef = T.tek ? 46 : [30, 40, 48][T.asama - 1] || 40;
  const f = Math.min(Math.max(1, hedef / boyut), 60 / (x1 - x0 + 1), 57 / (y1 - y0 + 1));
  const taban = UCAN.includes(T.s.g) || T.s.ucan ? 58 : 61.5;
  return YERLESIM[tur] = { k: k * f, ox: 32 - f * ((x0 + x1) / 2 - 85), oy: taban - f * (y1 - 95) };
}
function yaratikResmi(tur, arka = false, golge = false) {
  const anahtar = tur + (arka ? 'A' : '') + (golge || '');
  if (RESIM[anahtar]) return RESIM[anahtar];
  const T = TUR[tur], c = tuval(64, 64), g = c.getContext('2d'), Y = yaratikYerlesim(tur);
  g.translate(Y.ox, Y.oy); g.scale(Y.k, Y.k);
  yaratikCiz(g, T.s, arka, T.tip);
  g.setTransform(1, 0, 0, 1, 0, 0);
  const hay = T.tip === 'hayalet';
  const sz = hay && (UCAN.includes(T.s.g) || T.s.ucan) && !(T.s.x || []).includes('mum');
  yaratikPikselle(c, golge, { hayalet: sz, kontur: hay ? karisim(T.s.v || '#c8b8ff', '#ffffff', .1) : null, isilti: T.efsane ? (T.s.v || '#ffe88a') : null });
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
  // bacaklar — adım karesinde belirgin açılma: öndeki bacak uzar, arkadaki havaya kalkar
  const ayak = '#2a2a2a', altK = koyu(alt, .8);
  if (yan) {
    const yd = yon === 'sag' ? 1 : -1;
    if (ad) {
      const on = 7 + 2 * yd, ark = 7 - 2 * yd;
      R(g, ark, 14, 2, 3, altK); R(g, ark + (yd > 0 ? -1 : 0), 16, 3, 1, ayak);           // arka bacak (yerden kalkmış)
      R(g, on, 14, 2, 4, alt); R(g, on + (yd > 0 ? 0 : -1), 17, 3, 1, ayak);               // ön bacak
    } else { R(g, 6, 14, 2, 4, alt); R(g, 8, 14, 2, 4, altK); R(g, 6 + (yd > 0 ? 0 : -1), 17, 3, 1, ayak); R(g, 8 + (yd > 0 ? 0 : -1), 17, 3, 1, ayak); }
  } else {
    const sL = ad > 0 ? 2 : 0, sR = ad < 0 ? 2 : 0; // kalkan bacak kısalır
    R(g, 5, 14, 2, 4 - sL, alt); R(g, 9, 14, 2, 4 - sR, alt);
    R(g, 5, 17 - sL, 3, 1, ayak); R(g, 8, 17 - sR, 3, 1, ayak);
  }
  // gövde
  if (yan) { R(g, 5, 9, 6, 6, ust); R(g, yon === 'sol' ? 9 : 5, 9, 2, 6, ustK); }
  else { R(g, 4, 9, 8, 6, ust); R(g, 10, 9, 2, 6, ustK); R(g, 4, 13, 8, 1, koyu(alt, 1)); if (!arka) R(g, 7, 9, 2, 1, acik(ust, .35)); }
  if (st.canta && (arka || yan)) { if (arka) { R(g, 4, 9, 8, 5, st.canta); R(g, 5, 10, 6, 1, acik(st.canta, .3)); } else R(g, yon === 'sol' ? 10 : 3, 9, 3, 5, st.canta); }
  if (st.amblem && !arka && !yan) { R(g, 6, 10, 4, 3, st.amblem); R(g, 7, 11, 2, 1, ust); }
  if (st.pelerin && arka) { R(g, 3, 9, 10, 9, st.pelerin); R(g, 3, 9, 10, 1, acik(st.pelerin, .3)); }
  // kollar
  if (yan) { const yd = yon === 'sag' ? 1 : -1, kx = 7 - (ad ? 2 * yd * ad : 0); R(g, kx, 10, 2, 4, ustK); R(g, kx + (ad ? yd * ad : 0), 13, 2, 1, ustK); R(g, kx + (ad ? yd * ad : 0), 14, 2, 1, ten); }
  else { R(g, 3, 9 + (ad > 0 ? 2 : 0), 1, 4 - (ad > 0 ? 1 : 0), ust); R(g, 12, 9 + (ad < 0 ? 2 : 0), 1, 4 - (ad < 0 ? 1 : 0), ustK); R(g, 3, 13 + (ad > 0 ? 1 : 0), 1, 1, ten); R(g, 12, 13 + (ad < 0 ? 1 : 0), 1, 1, ten); }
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
let OYUNCU_STIL = { sac: '#5a3a1a', sacTip: 'kisa', ust: '#3b6fd8', alt: '#2e3a5a', sapka: '#d0383a', sapkaLogo: '#ffffff', canta: '#e8b030' };
