"use strict";
// =====================================================================
//  v14 — 2.5D dünya
//  • Zemin, eğik bir kamerayla perspektif olarak çizilir (uzak satırlar
//    küçülür, yakın satırlar büyür).
//  • Ağaçlar, kayalar, fenerler, tabelalar, çitler, sandıklar, binalar,
//    insanlar ve ottomonlar zemine dik duran "kart"lar olarak çizilir.
//  • Kamera oyuncuyu yumuşakça izler; ufukta hafif hava sisi.
//  • Haritaya süsler: çiçekler, otlar, çakıllar, kar tümsekleri, sazlar,
//    kelebekler, baca dumanları.
//  • Mini harita (dokununca hızlı yolculuk) ve sanal joystick.
// =====================================================================
const P25 = { Z0: 380, T: .8, FY: 118, K: 0, hY: 0, Fx: 0, Fy: 0, hk: null, son: 0, acik: true };
function p25Ayar(h) {
  const ic = !!h.ic;
  P25.Z0 = ic ? 620 : 380; P25.T = ic ? .82 : .8; P25.FY = ic ? 108 : 118;
  P25.K = P25.T * P25.Z0 * P25.Z0; P25.hY = P25.FY - P25.T * P25.Z0;
}
function proj(wx, wy) {
  const Z = Math.max(60, P25.Z0 - (wy - P25.Fy)), s = P25.Z0 / Z;
  return [96 + (wx - P25.Fx) * s, P25.hY + P25.K / Z, s];
}
const p25Aktif = () => P25.acik && ayar.d25 !== false && durum === 'dunya';

// ----------------------------- dik duran karolar -----------------------------
const DIK = new Set('TnYReSQ[{]}f?'.split(''));
ZEMIN_RENK['\u0001'] = 'rgba(0,0,0,0)';
const DIK_ON = new Map(), ZEM_ON = new Map();
const karoV = (x, y) => ((x * 73856093) ^ (y * 19349663)) >>> 0 & 3;
function dikResim(h, ch, x, y, kare) {
  let c = ch === '?' ? (h.gizliKaro || 'T') : ch;
  const v = karoV(x, y), k = 'SQe'.includes(c) ? kare % 4 : 0;
  const key = c + h.zemin + v + k;
  let im = DIK_ON.get(key); if (im) return im;
  if (c === 'T' && '.Kj'.includes(h.zemin) && typeof agacSprite === 'function') im = agacSprite(v === 3 && h.zemin !== 'j' ? 'servi' : 'yuvarlak', v);
  else { const eskiB = KARO_BAGLAM; KARO_BAGLAM = h; im = karoYap(c, '\u0001', 0, v, k); KARO_BAGLAM = eskiB; }
  DIK_ON.set(key, im); return im;
}
function zeminKaro(h, x, y) {
  const v = karoV(x, y), key = h.zemin + v;
  let c = ZEM_ON.get(key); if (c) return c;
  c = tuval(16, 16); const g = c.getContext('2d'); zeminCiz(g, h.zemin, v);
  elips(g, 8.5, 14, 6.5, 2, 'rgba(10,30,10,.28)');
  ZEM_ON.set(key, c); return c;
}

// ----------------------------- süsler -----------------------------
const SUS_ON = {};
function susResim(tur, v) {
  const k = tur + v; if (SUS_ON[k]) return SUS_ON[k];
  const c = tuval(16, 16), g = c.getContext('2d'), r = tohum(v * 97 + tur.length * 13);
  const sap = (x, y, h, renk) => R(g, x, y, 1, h, renk);
  switch (tur) {
    case 'cicek': {
      const P = [['#ff5a6e', '#ffd0d8'], ['#ffd84a', '#fff4b0'], ['#f6f0ff', '#ffffff'], ['#b87aff', '#e8d0ff'], ['#ff8a3a', '#ffd0a0']];
      for (let i = 0; i < 3; i++) {
        const x = 4 + i * 3 + Math.floor(r() * 2), y = 8 + Math.floor(r() * 3), p = P[(v + i * 2) % P.length];
        sap(x, y + 1, 15 - y, '#3a8a32'); R(g, x + 1, y + 4, 1, 1, '#4aa040');
        R(g, x - 1, y, 3, 1, p[0]); R(g, x, y - 1, 1, 3, p[0]); R(g, x, y, 1, 1, '#ffe46a'); R(g, x - 1, y - 1, 1, 1, p[1]);
      }
      break;
    }
    case 'ot': for (let i = 0; i < 6; i++) { const x = 4 + Math.floor(r() * 8), h = 4 + Math.floor(r() * 5); g.strokeStyle = i % 2 ? '#3f9a3a' : '#2c7a2a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + .5, 15); g.quadraticCurveTo(x + .5, 15 - h * .6, x + .5 + (r() - .5) * 4, 15 - h); g.stroke(); } R(g, 6, 8, 1, 1, '#b8ec84'); break;
    case 'tas': elips(g, 6, 14, 3, 1.8, '#6a6a76'); elips(g, 5.6, 13.4, 2.3, 1.2, '#a8a8b8'); elips(g, 10.5, 14.5, 2, 1.2, '#7a7a86'); R(g, 10, 13.6, 1, 1, '#c8c8d4'); break;
    case 'kar': elips(g, 8, 14.5, 6, 2.2, '#c8d8ea'); elips(g, 7.5, 13.6, 5, 1.8, '#ffffff'); R(g, 5, 12, 1, 1, '#ffffff'); break;
    case 'buz': g.fillStyle = '#9ad8ff'; g.beginPath(); g.moveTo(8, 6); g.lineTo(10, 15); g.lineTo(6, 15); g.fill(); g.fillStyle = '#e8f8ff'; g.beginPath(); g.moveTo(8, 7); g.lineTo(8.8, 15); g.lineTo(7, 15); g.fill(); g.fillStyle = '#7ac0f0'; g.beginPath(); g.moveTo(11, 10); g.lineTo(12.5, 15); g.lineTo(10, 15); g.fill(); break;
    case 'kabuk': elips(g, 8, 14, 3, 1.6, '#f0b8a0'); for (let i = -2; i <= 2; i++) R(g, 8 + i, 12.6, .5, 2.4, '#d08070'); R(g, 12, 14, 2, 1, '#e8e0c8'); break;
    case 'kuru': for (let i = 0; i < 5; i++) { g.strokeStyle = '#a88a4a'; g.lineWidth = .8; g.beginPath(); g.moveTo(8, 15); g.lineTo(8 + (i - 2) * 2.4, 9 + Math.abs(i - 2)); g.stroke(); } break;
    case 'kor': elips(g, 8, 14, 4, 1.8, '#3a2420'); elips(g, 8, 13.4, 3, 1.2, '#5a3a30'); R(g, 7, 13, 2, 1, '#ff8a2a'); R(g, 9, 12.6, 1, 1, '#ffd060'); break;
    case 'saz': for (let i = 0; i < 4; i++) { const x = 5 + i * 2; R(g, x, 6 + i % 2 * 2, 1, 10 - i % 2 * 2, '#6a7a3a'); if (i % 2 === 0) { R(g, x - .5, 4 + i % 2 * 2, 2, 3, '#6a3a1a'); } } break;
    case 'kristal': g.fillStyle = '#b87aff'; g.beginPath(); g.moveTo(7, 7); g.lineTo(9, 15); g.lineTo(5, 15); g.fill(); g.fillStyle = '#e8d0ff'; g.beginPath(); g.moveTo(7, 8); g.lineTo(7.6, 15); g.lineTo(6, 15); g.fill(); g.fillStyle = '#7ae8f8'; g.beginPath(); g.moveTo(11, 10); g.lineTo(12.5, 15); g.lineTo(9.5, 15); g.fill(); break;
  }
  return SUS_ON[k] = c;
}
const SUS_TUR = { '.': ['cicek', 'ot', 'ot', 'tas', 'cicek'], N: ['kar', 'kar', 'buz'], K: ['kabuk', 'kuru', 'tas'], v: ['kor', 'tas'], C: ['kristal', 'tas'], d: ['tas', 'ot'], j: ['saz', 'saz', 'ot'], m: ['tas'] };
function susBul(h, ch, x, y) {
  if (h.ic || ch !== h.zemin) return null;
  const l = SUS_TUR[ch]; if (!l) return null;
  const r = (((x * 92837111) ^ (y * 689287499)) >>> 0) % 1000;
  if (r >= 130) return null;
  if (typeof esyaBul === 'function' && esyaBul(h, x, y)) return null;
  return susResim(l[r % l.length], r % 3);
}

// ----------------------------- zemin tuvali -----------------------------
const ZT = { c: tuval(32, 32), key: '', ox: 0, oy: 0 };
const ZMAX = 760; // v17: dikey tam ekranda en uzak zemin mesafesi (ötesi gökyüzü/sis)
const ufukY = () => P25.hY + P25.K / ZMAX;
function zeminTuvali(h, kare) {
  const Ztop = Math.min(ZMAX, P25.K / (Math.max(4, -OY - P25.hY))), Zb = P25.K / (192 + (LH - 192 - OY) - P25.hY), sTop = P25.Z0 / Ztop;
  const wyTop = P25.Fy + P25.Z0 - Ztop, wyBot = P25.Fy + P25.Z0 - Zb, yar = (96 + OX) / sTop + 16;
  const tx0 = Math.floor((P25.Fx - yar) / 16), tx1 = Math.ceil((P25.Fx + yar) / 16), ty0 = Math.floor(wyTop / 16) - 1, ty1 = Math.ceil(wyBot / 16) + 1;
  const key = O.harita + '|' + tx0 + ',' + ty0 + ',' + tx1 + ',' + ty1 + '|' + kare;
  if (key !== ZT.key) {
    ZT.key = key;
    const W = (tx1 - tx0 + 1) * 16, H = (ty1 - ty0 + 1) * 16;
    if (ZT.c.width !== W || ZT.c.height !== H) { ZT.c.width = W; ZT.c.height = H; }
    const g = ZT.c.getContext('2d'); g.imageSmoothingEnabled = false;
    for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) {
      const ch = karoAl(h, x, y) || h.kenar;
      g.drawImage(!h.ic && DIK.has(ch) ? zeminKaro(h, x, y) : karoGetir(h, x, y, kare), (x - tx0) * 16, (y - ty0) * 16);
    }
    ZT.ox = tx0 * 16; ZT.oy = ty0 * 16;
  }
  return { tx0, tx1, ty0, ty1 };
}
function zeminCiz25(x) {
  const c = ZT.c;
  const i0 = Math.max(-2 * OY, Math.ceil(2 * ufukY())), i1 = 2 * (LH - OY), gw = 192 + 2 * OX;
  for (let i = i0; i < i1; i++) {
    const sy = (i + .5) / 2, Z = P25.K / (sy - P25.hY), s = P25.Z0 / Z;
    const wy = P25.Fy + P25.Z0 - Z, srcY = Math.floor(wy - ZT.oy);
    if (srcY < 0 || srcY >= c.height) continue;
    x.drawImage(c, P25.Fx - (96 + OX) / s - ZT.ox, srcY, gw / s, 1, -OX, i / 2, gw, .5);
  }
}
// zemine yatık bir dikdörtgen (gölge, ışık) çizer
function yerDortgen(x, x0, y0, x1, y1, renk) {
  const a = proj(x0, y0), b2 = proj(x1, y0), c = proj(x1, y1), d = proj(x0, y1);
  x.fillStyle = renk; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b2[0], b2[1]); x.lineTo(c[0], c[1]); x.lineTo(d[0], d[1]); x.closePath(); x.fill();
}
function yerElips(x, wx, wy, rx, ry, renk) { const [sx, sy, s] = proj(wx, wy); elips(x, sx, sy, rx * s, ry * s * P25.T * s, renk); }

// ----------------------------- kelebekler -----------------------------
function kelebekler(v, x, h, cx, cy, now) {
  if (h.ic || h.zemin !== '.' || h.ortam === 'gece' || h.ortam === 'karanlik' || h.ortam === 'kar') return;
  for (let i = 0; i < 4; i++) {
    const t = now / 1000 + i * 9.3;
    const bx = Math.floor(P25.Fx / 96) * 96 + ((i * 131) % 192) - 48 + Math.sin(t * .4 + i) * 40, by = Math.floor(P25.Fy / 96) * 96 + ((i * 89) % 160) - 120 + Math.cos(t * .33 + i * 2) * 30;
    const zz = 10 + Math.sin(t * 2.1 + i) * 3, kanat = Math.sin(t * 22 + i) > 0, renk = ['#ffd84a', '#ff8ab0', '#ffffff', '#8ad0ff'][i];
    v.push({ y: by, ax: bx, ay: by, ciz: () => {
      const sx = bx - cx, sy = by - cy - zz;
      elips(x, sx, by - cy, 1.6, .5, 'rgba(0,0,0,.15)');
      if (kanat) { R(x, sx - 2, sy - 1, 2, 2, renk); R(x, sx + 1, sy - 1, 2, 2, renk); } else { R(x, sx - 1, sy - 1, 1, 2, renk); R(x, sx + 1, sy - 1, 1, 2, renk); }
      R(x, sx, sy - 1, 1, 2, '#3a2a2a');
    } });
  }
}

// ----------------------------- ana çizim -----------------------------
function dunyaCiz25(now) {
  const h = harita(), x = b;
  const dt = Math.min(60, now - (P25.son || now)); P25.son = now;
  p25Ayar(h);
  let px = O.x * 16, py = O.y * 16;
  if (hareket) { px += hareket.dx * 16 * hareket.t; py += hareket.dy * 16 * hareket.t; }
  let hx = px + 8, hy = py + 10;
  if (h.ic) { if (typeof icKamera === 'function') [hx, hy] = icKamera(h, hx, hy); else { hy = h.H * 8 + 6; hx = h.W * 16 <= 200 ? h.W * 8 : Math.max(96, Math.min(h.W * 16 - 96, hx)); } }
  if (P25.hk !== O.harita || Math.hypot(hx - P25.Fx, hy - P25.Fy) > 64) { P25.Fx = hx; P25.Fy = hy; P25.hk = O.harita; }
  else { const k = 1 - Math.exp(-dt / 90); P25.Fx += (hx - P25.Fx) * k; P25.Fy += (hy - P25.Fy) * k; }
  const cx = P25.Fx - 96, cy = P25.Fy - P25.FY; // eski düz koordinatlar (yardımcı kodlar için)
  kamera = { x: cx, y: cy };
  const kare = Math.floor(now / 260);
  x.setTransform(2, 0, 0, 2, 0, 0);
  // gökyüzü (ufuk görünmez ama kenar sisi için zemin rengi)
  x.fillStyle = h.ic ? '#140c0a' : '#9ac8e8'; x.fillRect(...TR());
  if (!h.ic && ufukY() > -OY) { // v17: dikey tam ekranda ufkun üstünde gökyüzü ve uzak tepeler
    const uy = ufukY(), o = h.ortam, gece = o === 'gece' || o === 'karanlik';
    const gk = x.createLinearGradient(0, -OY, 0, uy); gk.addColorStop(0, gece ? '#0c0a28' : o === 'kul' ? '#5a2a20' : '#5aa8e8'); gk.addColorStop(1, gece ? '#3a2a5a' : o === 'kul' ? '#c8603a' : o === 'kar' ? '#e8f2fc' : '#d8eefa');
    x.fillStyle = gk; x.fillRect(-OX, -OY, LW, uy + OY + 1);
    const tepe = gece ? '#1e1838' : o === 'kar' ? '#c8d8ea' : o === 'kul' ? '#3a1a14' : '#7aa8c8';
    x.fillStyle = tepe; x.beginPath(); x.moveTo(-OX, uy + 1);
    for (let i = -OX; i <= 192 + OX; i += 4) { const wx = i + P25.Fx * .05; x.lineTo(i, uy - 3 - Math.abs(Math.sin(wx / 23)) * 7 - Math.abs(Math.sin(wx / 9)) * 2); }
    x.lineTo(192 + OX, uy + 1); x.fill();
  }
  const A = zeminTuvali(h, kare);
  zeminCiz25(x);
  // bina gölgeleri ve iç mekân ışık huzmesi
  const gorunenBina = (h.binalar || []).filter(bn => bn.x * 16 < P25.Fx + 220 + OX * 2 && (bn.x + bn.w) * 16 > P25.Fx - 220 - OX * 2 && (bn.y + 3) * 16 > A.ty0 * 16 && bn.y * 16 < A.ty1 * 16 + 32);
  x.save(); x.globalAlpha = .22;
  for (const bn of gorunenBina) yerDortgen(x, bn.x * 16 + 4, (bn.y + 3) * 16 - 2, (bn.x + bn.w) * 16 + 6, (bn.y + 3) * 16 + 7, '#101830');
  x.restore();
  if (h.ic) { const k0 = proj(h.W * 8, 3 * 16); x.save(); x.setTransform(2 * k0[2], 0, 0, 2 * k0[2] * P25.T, 2 * (k0[0] - k0[2] * (h.W * 8 - cx)), 2 * (k0[1] - k0[2] * P25.T * (3 * 16 - cy))); icIsikHuzmesi(x, h, cx, cy, now); x.restore(); }
  const V = [];
  // binalar (dik) + baca dumanı
  for (const bn of gorunenBina) {
    const rb = binaResmi(bn);
    V.push({ y: (bn.y + 2) * 16 + 1, ax: (bn.x + bn.w / 2) * 16, ay: (bn.y + 3) * 16, kutu: [bn.x * 16 - 4, bn.y * 16 - (rb.ust || 26), bn.x * 16 - 4 + rb.width / 2, bn.y * 16 - (rb.ust || 26) + rb.height / 2], ciz: () => {
      const r = binaResmi(bn); x.drawImage(r, bn.x * 16 - 4 - cx, bn.y * 16 - (r.ust || 26) - cy, r.width / 2, r.height / 2);
      if ((bn.tip === 'ev' || bn.tip === 'yuva' || bn.tip === 'konak') && !h.ic) {
        const bx = bn.x * 16 + bn.w * 16 * .74 - cx, by = bn.y * 16 - (r.ust || 26) + 8 - cy;
        for (let i = 0; i < 3; i++) { const t = ((now / 2400 + i / 3 + bn.x * .13) % 1); x.globalAlpha = .32 * (1 - t); elips(x, bx + Math.sin(t * 5 + i) * 2 + t * 4, by - t * 18, 2 + t * 3, 1.6 + t * 2.4, '#f4f4f8'); }
        x.globalAlpha = 1;
      }
    } });
  }
  // dik karolar ve süsler
  if (!h.ic) for (let ty = A.ty0; ty <= A.ty1; ty++) for (let tx = A.tx0; tx <= A.tx1; tx++) {
    const ch = karoAl(h, tx, ty) || h.kenar;
    if (DIK.has(ch)) {
      const img = dikResim(h, ch, tx, ty, kare), agac = ch === 'T' || ch === 'n' || ch === '?' || ch === 'Y', k = agac ? 1.22 : 1;
      V.push({ y: ty * 16 - .2, ax: tx * 16 + 8, ay: ty * 16 + 15, kutu: agac ? [tx * 16 + 8 - 8 * k, ty * 16 + 16 - 16 * k, tx * 16 + 8 + 8 * k, ty * 16 + 16] : null, ciz: () => x.drawImage(img, tx * 16 - cx + 8 - 8 * k, ty * 16 - cy + 16 - 16 * k, 16 * k, 16 * k) });
    } else {
      if (typeof otBillboard === 'function' && OTLUK.includes(ch)) { otBillboard(V, x, h, ch, tx, ty, cx, cy, now); continue; }
      const s = susBul(h, ch, tx, ty);
      if (s) V.push({ y: ty * 16 - 6, ax: tx * 16 + 8, ay: ty * 16 + 14, ciz: () => x.drawImage(s, tx * 16 - cx, ty * 16 - cy - 1, 16, 16) });
    }
  }
  // yerdeki eşyalar
  for (const e of h.esya) if (!O.alinan[e.id]) {
    V.push({ y: e.y * 16 - 1, ax: e.x * 16 + 8, ay: e.y * 16 + 13, ciz: () => {
      const ex = e.x * 16 - cx, ey = e.y * 16 - cy, z = Math.sin(now / 300 + e.x) > .6 ? 1 : 0;
      elips(x, ex + 8, ey + 13, 4, 1.5, 'rgba(0,0,0,.25)');
      elips(x, ex + 8, ey + 8 - z, 4.5, 4.5, '#2a2238'); elips(x, ex + 8, ey + 8 - z, 3.6, 3.6, '#ffffff');
      if (e.esya.includes('ure')) { x.save(); x.translate(ex + 8, ey + 8 - z); x.scale(.7, .7); ottotopCiz(x, e.esya); x.restore(); }
      else { x.fillStyle = '#3a8ae8'; x.beginPath(); x.arc(ex + 8, ey + 8 - z, 3.6, Math.PI, 0); x.fill();
      R(x, ex + 4, ey + 7.5 - z, 8, 1, '#2a2238'); R(x, ex + 7, ey + 7 - z, 2, 2, '#ffffff'); }
    } });
  }
  // insanlar ve ottomonlar
  for (const n of h.npc) {
    if (!gorunur(n)) continue;
    let nx = n.x * 16, ny = n.y * 16, k2 = 0;
    if (n.anim) { const k = Math.min(1, (now - n.anim.t0) / 180); nx += n.anim.dx * 16 * k; ny += n.anim.dy * 16 * k; k2 = k > .12 && k < .78 ? ((n.x + n.y) % 2 ? 1 : 3) : 0; }
    if (n.yaratik) {
      V.push({ y: ny, ax: nx + 8, ay: ny + 15, ciz: () => {
        const z = Math.sin(now / 400) * 2, T = TUR[n.yaratik], v = T.s.v || '#ffffff';
        x.globalAlpha = .25 + Math.sin(now / 250) * .1; elips(x, nx - cx + 8, ny - cy + 12, 14, 5, v); x.globalAlpha = 1;
        elips(x, nx - cx + 8, ny - cy + 15, 8, 2.4, 'rgba(0,0,0,.28)');
        x.drawImage(kucukResim(n.yaratik), nx - cx - 8, ny - cy - 18 + z, 32, 32);
        if (Math.floor(now / 160) % 3 === 0) R(x, nx - cx + 8 + Math.sin(now / 90) * 12, ny - cy - 10 + Math.cos(now / 130) * 9, 1, 1, '#ffffff');
      } });
      continue;
    }
    V.push({ y: ny, ax: nx + 8, ay: ny + 15, ciz: () => {
      elips(x, nx - cx + 8, ny - cy + 15, 5, 1.6, 'rgba(0,0,0,.22)');
      x.drawImage(kisiResmi(n.stil, n.yon, n.durus || k2), nx - cx, ny - cy - 5, 16, 20);
      if (n.unlem) { kutuCiz(x, nx - cx + 4, ny - cy - 17, 8, 10, 2, '#fff', '#222', 1); R(x, nx - cx + 7, ny - cy - 15, 2, 4, '#e03a3a'); R(x, nx - cx + 7, ny - cy - 10, 2, 1.5, '#e03a3a'); }
    } });
  }
  // oyuncu
  const ft = hareket ? hareket.t : 0, adim = hareket ? (ft > .12 && ft < .78 ? (adimSay % 2 ? 1 : 3) : 0) : 0;
  const oyuncu = () => {
    elips(x, px - cx + 8, py - cy + 15, 5, 1.6, 'rgba(0,0,0,.22)');
    if (hareket) yuruTozu(x, px - cx, py - cy, ft, hareket, karoAl(h, O.x, O.y));
    x.drawImage(kisiResmi(OYUNCU_STIL, O.yon, NAMAZ_DURUS || adim), px - cx, py - cy - 5, 16, 20);
    oltaCiz(x, px - cx, py - cy, now);
    const t = karoAl(h, O.x, O.y);
    if (!hareket && OTLUK.includes(t)) x.drawImage(karoGetir(h, O.x, O.y, kare), 0, 10, 16, 6, px - cx, py - cy + 10, 16, 6);
  };
  V.push({ y: py, ax: px + 8, ay: py + 15, ciz: oyuncu });
  if (typeof ekVarliklar === 'function') ekVarliklar(V, x, h, cx, cy, now);
  kelebekler(V, x, h, cx, cy, now);
  V.sort((a, c) => a.y - c.y);
  const [pX, pY, pS] = proj(px + 8, py + 15), oyKutu = [pX - 11 * pS, pY - 24 * pS, pX + 11 * pS, pY + 2 * pS];
  for (const v of V) {
    const ax = v.ax !== undefined ? v.ax : P25.Fx, ay = v.ay !== undefined ? v.ay : v.y + 12;
    const [sx, sy, s] = proj(ax, ay);
    if (s < .5 && !v.kutu) continue; // çok uzaktaki küçük süsler çizilmez (hız)
    if (sx < -70 - OX || sx > 262 + OX || sy < -4 - OY || sy < ufukY() + 2 || sy > 290 + LH - 192 - OY) continue;
    x.setTransform(2 * s, 0, 0, 2 * s, 2 * (sx - s * (ax - cx)), 2 * (sy - s * (ay - cy)));
    let sil = false;
    if (v.kutu && ay > py + 17) { // oyuncunun önünde ve onu örtüyorsa yarı saydam
      const k0 = v.kutu, X0 = sx + s * (k0[0] - ax), X1 = sx + s * (k0[2] - ax), Y0 = sy + s * (k0[1] - ay), Y1 = sy + s * (k0[3] - ay);
      sil = X0 < oyKutu[2] && X1 > oyKutu[0] && Y0 < oyKutu[3] && Y1 > oyKutu[1];
    }
    if (sil) { x.globalAlpha = .42; v.ciz(); x.globalAlpha = 1; } else v.ciz();
  }
  // ağaç/bina arkasında kalan oyuncu silik görünür
  { const [sx, sy, s] = proj(px + 8, py + 15); x.setTransform(2 * s, 0, 0, 2 * s, 2 * (sx - s * (px + 8 - cx)), 2 * (sy - s * (py + 15 - cy))); x.globalAlpha = .3; x.drawImage(kisiResmi(OYUNCU_STIL, O.yon, NAMAZ_DURUS || adim), px - cx, py - cy - 5, 16, 20); x.globalAlpha = 1; }
  x.setTransform(2, 0, 0, 2, 0, 0);
  // ufuk sisi (derinlik)
  if (!h.ic) {
    const renk = h.ortam === 'gece' || h.ortam === 'karanlik' ? '20,24,60' : h.ortam === 'kar' ? '230,240,255' : h.ortam === 'kul' ? '120,60,40' : '200,226,250';
    const gr = x.createLinearGradient(0, -OY, 0, 74 - OY * .4); gr.addColorStop(0, `rgba(${renk},.55)`); gr.addColorStop(1, `rgba(${renk},0)`);
    x.fillStyle = gr; x.fillRect(-OX, -OY, LW, 74 + OY * .6);
  }
  // bulut gölgeleri zeminde süzülür
  if (!h.ortam || h.ortam === 'yaprak' || h.ortam === 'kar') {
    for (let i = 0; i < 3; i++) {
      const gw = h.W * 16 + 260, wx = ((now * .011 + i * 233) % gw) - 130, wy = (i * 157 + 40) % (h.H * 16);
      for (const [a, c2, rx, ry] of [[0, 0, 46, 20], [30, -8, 30, 16], [-28, 6, 28, 13]]) yerElips(x, wx + a, wy + c2, rx, ry / .8, 'rgba(24,30,70,.08)');
    }
  }
  ortamCiz(x);
  isikTonu(x, h);
  const [ox, oy] = proj(px + 8, py + 6);
  const oyuncuIsik = [ox, oy];
  if (h.ortam === 'karanlik') isikKatmani(x, 'rgba(10,6,14,.86)', [[...oyuncuIsik, 56], ...isikKaynaklari(h, cx, cy, kare)], '#7ae8f8');
  if (h.ortam === 'gece') isikKatmani(x, 'rgba(18,14,52,.62)', [[...oyuncuIsik, 42], ...isikKaynaklari(h, cx, cy, kare)], '#ffd890');
  if (h.ic) isikKatmani(x, 'rgba(36,18,8,.30)', [[...oyuncuIsik, 46], ...isikKaynaklari(h, cx, cy, kare)], '#ffc870');
  if (h.ortam === 'sis') { x.fillStyle = 'rgba(200,214,190,.14)'; x.fillRect(...TR()); }
  if (h.ortam === 'kul') { x.fillStyle = 'rgba(255,80,20,.08)'; x.fillRect(...TR()); }
  if (h.ortam === 'kar') { x.fillStyle = 'rgba(200,225,255,.06)'; x.fillRect(...TR()); }
  x.drawImage(vinyet(), ...TR());
  return true;
}
window.DUNYA25 = now => p25Aktif() ? dunyaCiz25(now) : false;

// ışık kaynakları düz ekran koordinatı verir: perspektife çevir
isikKaynaklari = (function (eski) {
  return function (h, cx, cy, kare) {
    const l = eski(h, cx, cy, kare); if (!p25Aktif()) return l;
    return l.map(([sx, sy, r, t]) => { const [a, b2, s] = proj(sx + cx, sy + cy); return [a, b2, r * s, t]; });
  };
})(isikKaynaklari);
// cami avizesi: dik kart olarak
if (typeof avizeCiz === 'function') avizeCiz = (function (eski) {
  return function (x, h, cx, cy, now) {
    if (!p25Aktif()) return eski(x, h, cx, cy, now);
    const [ax, ay] = avizeMerkez(h), [sx, sy, s] = proj(ax, ay);
    x.save(); x.setTransform(2 * s, 0, 0, 2 * s, 2 * (sx - s * (ax - cx)), 2 * (sy - s * (ay - cy))); eski(x, h, cx, cy, now); x.restore();
  };
})(avizeCiz);
// bina etiketleri: dik kartın üstünde
binaEtiketleri = (function (eski) {
  return function (h) {
    const l = eski(h); if (!p25Aktif()) return l;
    return l.map(([ex, ey, m]) => {
      const bn = (h.binalar || []).find(q => Math.abs(q.x + q.w / 2 - ex) < .01); if (!bn) return [ex, ey, m];
      const ax = (bn.x + bn.w / 2) * 16, ay = (bn.y + 3) * 16, [sx, sy, s] = proj(ax, ay);
      const X = sx + s * (ex * 16 - ax), Y = sy + s * (ey * 16 - ay);
      return [(X + kamera.x) / 16, (Y + kamera.y) / 16, m];
    });
  };
})(binaEtiketleri);

// ----------------------------- mini harita -----------------------------
const MINI_ON = {};
function miniTuval(h) {
  const k = O.harita + (O.bayrak['gizli_' + O.harita] ? 'g' : '');
  if (MINI_ON[k]) return MINI_ON[k];
  const c = tuval(h.W, h.H), g = c.getContext('2d');
  for (let y = 0; y < h.H; y++) for (let x = 0; x < h.W; x++) {
    let t = h.m[y][x];
    if (t === '?' || (gizliBahcede(h, x, y) && !O.bayrak['gizli_' + O.harita])) t = h.gizliKaro || 'T';
    let renk = MINI_RENK[t] || (typeof BOYA !== 'undefined' && BOYA[t]) || CATI[t] || '#8a7a6a';
    if (CATI[t]) renk = CATI[t]; if (KAPI.includes(t)) renk = t === ')' ? '#ffd040' : '#5a3a1a';
    R(g, x, y, 1, 1, renk);
  }
  return MINI_ON[k] = c;
}
const MINI = { x: 145, y: 21, w: 44, h: 44 };
function miniCiz(now) {
  const h = harita(); if (!O || h.ic || ayar.mini === false || (typeof NZ_YAZI !== 'undefined' && NZ_YAZI)) return;
  const c = miniTuval(h), { x: X, y: Y, w: W, h: H } = MINI;
  const ox = Math.max(0, Math.min(h.W - W, O.x - W / 2)), oy = Math.max(0, Math.min(h.H - H, O.y - H / 2));
  g.save(); g.globalAlpha = .92;
  kutuCiz(g, X - 2, Y - 2, W + 4, H + 4, 3, '#1d2f66', '#e8c060', .8);
  g.beginPath(); g.rect(X, Y, W, H); g.clip();
  g.imageSmoothingEnabled = false;
  const dx = h.W < W ? (W - h.W) / 2 : 0, dy = h.H < H ? (H - h.H) / 2 : 0;
  g.drawImage(c, Math.floor(ox), Math.floor(oy), Math.min(W, h.W), Math.min(H, h.H), X + dx, Y + dy, Math.min(W, h.W), Math.min(H, h.H));
  const ux = x2 => X + dx + x2 - Math.floor(ox), uy = y2 => Y + dy + y2 - Math.floor(oy);
  for (const bn of h.binalar || []) {
    const mx = ux(bn.x + bn.w / 2), my = uy(bn.y + 1);
    if (bn.tip === 'cami' || bn.tip === 'mescit') { elips(g, mx, my, 2.6, 2.6, '#ffd040'); elips(g, mx + .9, my - .5, 2, 2, '#1d2f66'); R(g, mx + 1.6, my - .2, .8, .8, '#ffd040'); }
    else if (bn.tip === 'sifahane') { R(g, mx - 2, my - .6, 4, 1.2, '#ffffff'); R(g, mx - .6, my - 2, 1.2, 4, '#ffffff'); R(g, mx - 1.6, my - .3, 3.2, .6, '#e8443a'); R(g, mx - .3, my - 1.6, .6, 3.2, '#e8443a'); }
  }
  for (const n of h.npc) if (gorunur(n) && n.egitmen && !O.yenilen[n.id]) R(g, ux(n.x), uy(n.y), 1, 1, '#e8443a');
  const yan = Math.floor(now / 400) % 2;
  R(g, ux(O.x) - 1, uy(O.y) - 1, 3, 3, '#ffffff'); R(g, ux(O.x) - .5, uy(O.y) - .5, 2, 2, yan ? '#3a6aff' : '#7aa0ff');
  g.restore();
  yazi('🗺', X + W - 4, Y + H + 1, 4, '#ffe8a8', 'center');
}
dunyaHUD = (function (eski) { return function (now) { eski(now); if (durum === 'dunya') { g._st(4, 0, 0, 4, 8 * RX, 0); miniCiz(now); g.setTransform(4, 0, 0, 4, 0, 0); } }; })(dunyaHUD);

// gezilen kentler ve hızlı yolculuk (cami kapısına)
haritaGir = (function (eski) {
  return async function (...a) { await eski(...a); if (O && !harita().ic) { O.gezilen = O.gezilen || {}; O.gezilen[O.harita] = 1; } };
})(haritaGir);
function camiKapisi(k) {
  const h = HARITALAR[k], c = (h.binalar || []).find(b => b.tip === 'cami') || (h.binalar || []).find(b => b.tip === 'mescit');
  return c ? [c.x + c.kapilar[0], c.y + 3] : null;
}
async function hizliYolculuk() {
  O.gezilen = O.gezilen || {}; O.gezilen[O.harita] = 1; O.gezilen.kasaba = 1;
  const kentler = Object.keys(HARITALAR).filter(k => !HARITALAR[k].ic && O.gezilen[k] && camiKapisi(k));
  const sec = await menu(['🗺️ Bölge haritası', ...kentler.map(k => '🕌 ' + HARITALAR[k].ad + (k === O.harita ? ' (buradasın)' : '')), 'Vazgeç'], { iptal: true, baslik: 'Hızlı yolculuk: gezdiğin kentlerin camisine git' });
  if (sec === 0) return haritaEkrani();
  const k = kentler[sec - 1]; if (!k) return;
  const [x0, y0] = camiKapisi(k);
  await perde(1, 220);
  await haritaGir(k, x0, y0, 'asagi');
  P25.hk = null;
  await perde(0, 220);
  banner = { m: HARITALAR[k].ad, son: performance.now() + 2400 };
}
cv.addEventListener('pointerdown', e => {
  if (durum !== 'dunya' || kilit || aktifMenu || hareket || !O || harita().ic || ayar.mini === false) return;
  const r = cv.getBoundingClientRect(), lx = (e.clientX - r.left) / r.width * RLW - 2 * RX, ly = (e.clientY - r.top) / r.height * RLH; // mini harita ekranın üstüne yapışık
  if (lx >= MINI.x - 3 && lx <= MINI.x + MINI.w + 3 && ly >= MINI.y - 3 && ly <= MINI.y + MINI.h + 5) { e.preventDefault(); sesBaslat(); olay(hizliYolculuk); }
});

// ----------------------------- sanal joystick -----------------------------
(function () {
  const J = document.getElementById('joy'), top = document.getElementById('joyTop'); if (!J) return;
  let id = null, yon = null, tekrar = null;
  const birak = () => {
    id = null; JOY_KOS = false; top.style.transform = ''; J.classList.remove('bas');
    if (yon) tus[yon] = 0; yon = null; clearInterval(tekrar); tekrar = null;
  };
  const yonAyarla = d => {
    if (d === yon) return;
    if (yon) tus[yon] = 0; yon = d; clearInterval(tekrar); tekrar = null;
    if (!d) return;
    yonBas(d);
    let n = 0; tekrar = setInterval(() => { if (!yon) return; n++; if (aktifMenu && n > 2) yonBas(yon); else if (!aktifMenu) tus[yon] = 1; }, 130);
  };
  const hareketEt = e => {
    const r = J.getBoundingClientRect(), R0 = r.width / 2, dx = e.clientX - (r.left + R0), dy = e.clientY - (r.top + R0);
    const L = Math.hypot(dx, dy), m = R0 * .62, k = L > m ? m / L : 1;
    top.style.transform = `translate(${dx * k}px,${dy * k}px)`;
    JOY_KOS = false; // v15: joystick kenarı artık koşturmaz (koşu yalnızca B)
    yonAyarla(L < R0 * .18 ? null : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'sag' : 'sol') : (dy > 0 ? 'asagi' : 'yukari'));
  };
  J.addEventListener('pointerdown', e => { e.preventDefault(); sesBaslat(); id = e.pointerId; J.setPointerCapture(id); J.classList.add('bas'); hareketEt(e); });
  J.addEventListener('pointermove', e => { if (e.pointerId === id) hareketEt(e); });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) J.addEventListener(t, e => { if (e.pointerId === id) birak(); });
})();
