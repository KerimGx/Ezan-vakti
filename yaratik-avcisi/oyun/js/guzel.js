// v5.2 — Savaş sahnesi güzelleştirmeleri: derinlikli zemin, otlu/taşlı platformlar,
// gün ışığı, ufuk pusu, vinyet ve canlı ön plan.
const ARKA_TEMA = {
  cayir:    { p: ['#8cc46a', '#a7d987', '#5a8a3a'], tur: 'ot',   gunes: 1 },
  orman:    { p: ['#5a9040', '#7ab860', '#3a6a2a'], tur: 'ot',   isik: '#fffbd0' },
  sahil:    { p: ['#e0c486', '#f8e8b8', '#b8985a'], tur: 'kum',  gunes: 1 },
  magara:   { p: ['#6e5c50', '#86725f', '#3a2e28'], tur: 'tas',  karanlik: .38, isik: '#5ac8e8' },
  volkan:   { p: ['#5e3e36', '#764c40', '#2a1a14'], tur: 'kor',  karanlik: .22, isik: '#ff8a2a' },
  kar:      { p: ['#d8e6f4', '#ffffff', '#a8c0d8'], tur: 'kar',  gunes: 1 },
  yayla:    { p: ['#80c464', '#a8e088', '#4e8a3a'], tur: 'cicek', gunes: 1 },
  sehir:    { p: ['#74748a', '#9a9ab0', '#4a4a5e'], tur: 'kaldirim', karanlik: .12, isik: '#ffb070' },
  bataklik: { p: ['#5a6e40', '#76885a', '#2e3a22'], tur: 'kamis', karanlik: .18 },
  perili:   { p: ['#3a3654', '#4e4a6e', '#1a1830'], tur: 'hayalet', karanlik: .3, isik: '#c8b8ff' },
  zirve:    { p: ['#8e857a', '#b8b0a4', '#5a544c'], tur: 'tas',  gunes: 1 },
  tapinak:  { p: ['#cfc6dc', '#f4f0fa', '#8a80a0'], tur: 'mermer', isik: '#ffe8a8' }
};
const _eskiArkaPlan = arkaPlan;
const ARKA_GUZEL = {};
// Olta savaşı: açık deniz, ottomon suyun içinden çıkar, oyuncu iskelede
function denizArka() {
  const c = tuval(192, 192), x = c.getContext('2d'), r = tohum(4242);
  const gk = x.createLinearGradient(0, 0, 0, 70); gk.addColorStop(0, '#4a9ae8'); gk.addColorStop(1, '#cfeeff'); x.fillStyle = gk; x.fillRect(0, 0, 192, 70);
  const hg = x.createRadialGradient(150, 16, 2, 150, 16, 60); hg.addColorStop(0, 'rgba(255,250,215,.9)'); hg.addColorStop(.2, 'rgba(255,240,190,.3)'); hg.addColorStop(1, 'rgba(255,240,190,0)'); x.fillStyle = hg; x.fillRect(0, 0, 192, 70);
  elips(x, 150, 16, 6, 6, '#ffffff');
  for (const [bx, by, s2] of [[18, 22, 1], [84, 12, .8]]) for (const [dx, dy, rr] of [[0, 0, 6], [7, -2, 7], [14, 0, 6], [7, 2, 5]]) elips(x, bx + dx * s2, by + dy * s2, rr * s2, rr * s2 * .7, '#ffffff');
  // uzak kıyı
  x.fillStyle = '#7aa8c8'; x.beginPath(); x.moveTo(0, 70); for (let i = 0; i <= 192; i += 8) x.lineTo(i, 66 - Math.abs(Math.sin(i / 23)) * 6); x.lineTo(192, 70); x.fill();
  const dg = x.createLinearGradient(0, 68, 0, 192); dg.addColorStop(0, '#5ab4e8'); dg.addColorStop(.4, '#2e7ac8'); dg.addColorStop(1, '#1a4a98'); x.fillStyle = dg; x.fillRect(0, 68, 192, 124);
  for (let i = 0; i < 90; i++) { const yy = 72 + Math.pow(r(), .9) * 118, w = 2 + (yy - 70) / 14; R(x, Math.floor(r() * 192), Math.floor(yy), Math.round(w), 1, r() < .5 ? '#8ad4f8' : '#3a8ad8'); }
  // güneş yansıması
  x.globalAlpha = .5; for (let yy = 72; yy < 120; yy += 3) R(x, 146 - (yy - 70) * .2 + (yy % 2) * 3, yy, 6 + (yy - 70) * .3, 1, '#fff8d0'); x.globalAlpha = 1;
  // rakip: suyun üstünde halkalar
  for (const [rx, ry, a] of [[34, 8, .5], [26, 6, .7], [18, 4, .9]]) { x.globalAlpha = a; x.strokeStyle = '#d8f4ff'; x.lineWidth = 1; x.beginPath(); x.ellipse(144, 72, rx, ry, 0, 0, Math.PI * 2); x.stroke(); }
  x.globalAlpha = 1; elips(x, 144, 72, 16, 3.5, 'rgba(10,40,90,.35)');
  // oyuncu: ahşap iskele
  elips(x, 54, 156, 52, 10, 'rgba(10,20,60,.35)');
  for (const px of [12, 92]) { R(x, px, 150, 5, 30, '#5a3a1e'); R(x, px, 150, 2, 30, '#7a5230'); }
  for (let i = 0; i < 7; i++) { const yy = 136 + i * 4; R(x, 0, yy, 104 - i * 2, 4, i % 2 ? '#a8743a' : '#b8844a'); R(x, 0, yy + 3, 104 - i * 2, 1, '#6a4424'); }
  R(x, 0, 135, 106, 1, '#d8a868');
  const vg = x.createRadialGradient(96, 100, 70, 96, 100, 150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,6,28,.35)'); x.fillStyle = vg; x.fillRect(-OX, -OY, LW, LH);
  return c;
}
arkaPlan = function (ad2) {
  if (ARKA_GUZEL[ad2]) return ARKA_GUZEL[ad2];
  if (ad2 === 'deniz') return ARKA_GUZEL[ad2] = denizArka();
  const taban = _eskiArkaPlan(ad2), T = ARKA_TEMA[ad2];
  if (!T) return taban;
  const c = tuval(192, 192), x = c.getContext('2d'), r = tohum(ad2.length * 131 + 7);
  x.drawImage(taban, 0, 0);
  const [pa, pu, pk] = T.p;
  // gökyüzü: güneş halesi ve ışık huzmeleri
  if (T.gunes) {
    const hg = x.createRadialGradient(28, 14, 2, 28, 14, 70); hg.addColorStop(0, 'rgba(255,250,215,.85)'); hg.addColorStop(.18, 'rgba(255,240,190,.35)'); hg.addColorStop(1, 'rgba(255,240,190,0)');
    x.fillStyle = hg; x.fillRect(0, 0, 192, 92);
    x.globalAlpha = .1; for (let i = 0; i < 5; i++) { const a = .25 + i * .22; cokgen(x, [28, 14, 28 + Math.cos(a) * 240, 14 + Math.sin(a) * 240, 28 + Math.cos(a + .07) * 240, 14 + Math.sin(a + .07) * 240], '#fffbe0'); } x.globalAlpha = 1;
    elips(x, 28, 14, 7, 7, '#fff8d8'); elips(x, 28, 14, 5, 5, '#ffffff');
  }
  // ufuk pusu (uzak/yakın derinliği)
  const pus = x.createLinearGradient(0, 62, 0, 100); pus.addColorStop(0, 'rgba(255,255,255,0)'); pus.addColorStop(.75, T.karanlik ? 'rgba(160,150,200,.18)' : 'rgba(255,255,255,.32)'); pus.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = pus; x.fillRect(0, 62, 192, 38);
  // zemin: uzak açık, yakın koyu (perspektif)
  const zg = x.createLinearGradient(0, 92, 0, 192); zg.addColorStop(0, 'rgba(255,255,255,.16)'); zg.addColorStop(.45, 'rgba(0,0,0,0)'); zg.addColorStop(1, 'rgba(10,10,30,.2)');
  x.fillStyle = zg; x.fillRect(0, 92, 192, 100);
  // zemin ayrıntıları — aşağıya indikçe büyür
  const detay = (sayi, fn) => { for (let i = 0; i < sayi; i++) { const yy = 96 + Math.pow(r(), .8) * 94, s = .6 + (yy - 92) / 60; fn(Math.floor(r() * 192), Math.floor(yy), s); } };
  const tutam = (tx, ty, s, renk, koyuR) => { const h = Math.max(2, Math.round(3 * s)); R(x, tx, ty - h, 1, h, renk); R(x, tx - 1, ty - h + 1, 1, h - 1, koyuR); R(x, tx + 1, ty - h + 1, 1, h - 1, koyuR); if (s > 1.2) { R(x, tx - 2, ty - h + 2, 1, h - 2, renk); R(x, tx + 2, ty - h + 2, 1, h - 2, renk); } };
  switch (T.tur) {
    case 'ot': detay(70, (tx, ty, s) => tutam(tx, ty, s, acik(pa, .25), koyu(pa, .7))); break;
    case 'cicek': detay(55, (tx, ty, s) => tutam(tx, ty, s, acik(pa, .25), koyu(pa, .7))); detay(26, (tx, ty, s) => { const rk = ['#ffffff', '#ffd84a', '#ff6a8a', '#c88aff'][tx % 4]; R(x, tx, ty - 2, 1, 2, koyu(pa, .7)); R(x, tx - 1, ty - 3, 3, 1, rk); R(x, tx, ty - 4, 1, 3, rk); R(x, tx, ty - 3, 1, 1, '#ffe070'); }); break;
    case 'kum': detay(40, (tx, ty, s) => { R(x, tx, ty, Math.round(3 * s), 1, koyu(pa, .85)); }); detay(10, (tx, ty) => { elips(x, tx, ty, 2, 1.2, '#fff4f0'); R(x, tx - 1, ty, 1, 1, '#f0a0a0'); }); break;
    case 'tas': case 'kor': detay(34, (tx, ty, s) => { const w = Math.round(2 + 2 * s); elips(x, tx, ty, w, w * .55, koyu(pa, .7)); elips(x, tx - .5, ty - .6, w - 1, (w - 1) * .5, acik(pa, .15)); });
      if (T.tur === 'kor') detay(14, (tx, ty, s) => { R(x, tx, ty, Math.round(4 * s), 1, '#ff7a2a'); R(x, tx + 1, ty, Math.round(2 * s), 1, '#ffd060'); }); break;
    case 'kar': detay(40, (tx, ty) => { R(x, tx, ty, 1, 1, '#ffffff'); R(x, tx + 1, ty + 1, 1, 1, '#c8dcee'); }); break;
    case 'kaldirim': for (let yy = 100, h = 6; yy < 192; yy += h, h += 1.5) { R(x, 0, Math.floor(yy), 192, 1, 'rgba(40,40,60,.25)'); for (let xx = (yy * 3) % 14; xx < 192; xx += 10 + h) R(x, Math.floor(xx), Math.floor(yy), 1, Math.floor(h), 'rgba(40,40,60,.18)'); } break;
    case 'kamis': detay(26, (tx, ty, s) => { const h = Math.round(7 * s); R(x, tx, ty - h, 1, h, '#4a5a30'); R(x, tx, ty - h - 2, 1, 3, '#7a5a2a'); }); break;
    case 'hayalet': detay(20, (tx, ty) => { x.globalAlpha = .35; elips(x, tx, ty, 6, 1.5, '#8a7ac8'); x.globalAlpha = 1; }); break;
    case 'mermer': for (let yy = 100, h = 8; yy < 192; yy += h, h += 2) R(x, 0, Math.floor(yy), 192, 1, 'rgba(120,100,160,.22)'); detay(12, (tx, ty) => { R(x, tx, ty, 3, 1, '#e8c060'); }); break;
  }
  // platformlar: kontur, üst ışık, ön kenarda ot/taş saçağı
  const platform = (px, py, rx, ry) => {
    elips(x, px + 3, py + 4, rx + 2, ry + 1.5, 'rgba(10,10,30,.25)');
    elips(x, px, py + 2.5, rx + 1, ry + 1, koyu(pk, .7));
    elips(x, px, py + 2, rx, ry, pk);
    elips(x, px, py, rx + 1, ry + 1, koyu(pk, .8));
    elips(x, px, py, rx, ry, pa);
    const ug = x.createRadialGradient(px - rx * .25, py - ry * .4, 1, px, py, rx); ug.addColorStop(0, pu); ug.addColorStop(.7, pa); ug.addColorStop(1, koyu(pa, .9));
    x.fillStyle = ug; x.beginPath(); x.ellipse(px, py - .5, rx - 2, ry - 1.5, 0, 0, Math.PI * 2); x.fill();
    x.globalAlpha = .55; x.strokeStyle = '#ffffff'; x.lineWidth = 1; x.beginPath(); x.ellipse(px, py - .5, rx - 3, ry - 2, 0, Math.PI * 1.15, Math.PI * 1.75); x.stroke(); x.globalAlpha = 1;
    const otlu = T.tur === 'ot' || T.tur === 'cicek' || T.tur === 'kamis';
    for (let a = .08; a < Math.PI - .08; a += .14) {
      const ex = px + Math.cos(a) * rx, ey = py + Math.sin(a) * ry + 1;
      if (otlu) { const h = 2 + ((a * 100) | 0) % 3; R(x, Math.round(ex), Math.round(ey - h + 2), 1, h, acik(pa, .2)); R(x, Math.round(ex) + 1, Math.round(ey - h + 3), 1, h - 1, koyu(pa, .75)); }
      else if (((a * 50) | 0) % 3 === 0) elips(x, ex, ey + 1.5, 2, 1.3, koyu(pk, .85));
    }
    if (T.tur === 'cicek') for (let i = 0; i < 5; i++) { const a = r() * Math.PI * 2, fx = px + Math.cos(a) * rx * .7, fy = py + Math.sin(a) * ry * .6; R(x, Math.round(fx), Math.round(fy), 1, 1, ['#ffffff', '#ffd84a', '#ff6a8a'][i % 3]); }
  };
  platform(144, 72, 38, 9); platform(52, 150, 48, 11);
  // ortam ışığı ve vinyet
  if (T.karanlik) { x.fillStyle = `rgba(10,6,30,${T.karanlik})`; x.fillRect(-OX, -OY, LW, LH); }
  if (T.isik) { x.globalCompositeOperation = 'lighter'; for (const [lx, ly, lr] of [[144, 60, 46], [52, 138, 58]]) { const lg = x.createRadialGradient(lx, ly, 2, lx, ly, lr); lg.addColorStop(0, T.isik + '30'); lg.addColorStop(1, T.isik + '00'); x.fillStyle = lg; x.fillRect(lx - lr, ly - lr, lr * 2, lr * 2); } x.globalCompositeOperation = 'source-over'; }
  const vg = x.createRadialGradient(96, 100, 70, 96, 100, 150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,6,28,.38)');
  x.fillStyle = vg; x.fillRect(-OX, -OY, LW, LH);
  return ARKA_GUZEL[ad2] = c;
};

// Savaş sahnesine canlı ön plan: süzülen ışık zerreleri / yapraklar
const ON_PLAN = [];
function savasOnPlan(x, now) {
  if (!S) return;
  const T = ARKA_TEMA[S.arka]; if (!T) return;
  const renk = { ot: '#fff8c0', cicek: '#ffd0e0', kum: '#ffffff', tas: '#d8d0c0', kor: '#ff9a3a', kar: '#ffffff', kaldirim: '#ffd890', kamis: '#c8ff9a', hayalet: '#c8b8ff', mermer: '#ffe8a8' }[T.tur];
  while (ON_PLAN.length < 14) ON_PLAN.push({ x: Math.random() * 192, y: Math.random() * 192, v: 4 + Math.random() * 8, f: Math.random() * 6, b: Math.random() < .3 ? 2 : 1 });
  const kar = T.tur === 'kar', kor = T.tur === 'kor';
  for (const p of ON_PLAN) {
    const t = now / 1000 + p.f;
    const py = kar ? (p.y + t * p.v * 2) % 200 - 4 : kor ? 196 - ((p.y + t * p.v * 2) % 200) : (p.y - t * p.v * .6 + 400) % 200 - 4;
    const px = (p.x + Math.sin(t * .9) * 6 + 200) % 196 - 2;
    x.globalAlpha = kar ? .9 : .35 + .35 * Math.sin(t * 2.3);
    R(x, Math.round(px), Math.round(py), p.b, p.b, renk);
  }
  x.globalAlpha = 1;
}
const _eskiSavasCiz = savasCiz;
savasCiz = function (now) { _eskiSavasCiz(now); try { savasOnPlan(b, now); } catch (e) {} };

// =====================================================================
//  v6 — Dünya haritası güzelleştirmeleri
// =====================================================================
// Su: yuvarlak köşeli doğal kıyı, sığ-derin geçişi, köpük, parıltı ve nilüferler
karoYap = (function (onceki) {
  return function (ch, z, m, v, kare) {
    if (ch === 'W' || ch === 'L' || ch === 's') {
      const c = tuval(16, 16), g = c.getContext('2d');
      const ust = m & 1, sag = m & 2, alt = m & 4, sol = m & 8;
      zeminCiz(g, z === 'm' || z === 'C' ? z : z, v);
      const kumlu = z === 'K', karli = z === 'N';
      const kiyi = ch === 'L' ? '#5a2a1e' : kumlu ? '#d8bc80' : karli ? '#c8d8e8' : z === 'j' ? '#4a5a34' : z === 'd' ? '#9a9080' : z === 'v' ? '#4a2e28' : '#4e9a3e';
      const yol = (ins, r) => {
        const x0 = sol ? ins : -1, y0 = ust ? ins : -1, x1 = sag ? 16 - ins : 17, y1 = alt ? 16 - ins : 17;
        const r1 = ust && sol ? r : 0, r2 = ust && sag ? r : 0, r3 = alt && sag ? r : 0, r4 = alt && sol ? r : 0;
        g.beginPath(); g.moveTo(x0 + r1, y0); g.lineTo(x1 - r2, y0); if (r2) g.arcTo(x1, y0, x1, y0 + r2, r2); else g.lineTo(x1, y0);
        g.lineTo(x1, y1 - r3); if (r3) g.arcTo(x1, y1, x1 - r3, y1, r3); else g.lineTo(x1, y1);
        g.lineTo(x0 + r4, y1); if (r4) g.arcTo(x0, y1, x0, y1 - r4, r4); else g.lineTo(x0, y1);
        g.lineTo(x0, y0 + r1); if (r1) g.arcTo(x0, y0, x0 + r1, y0, r1); else g.lineTo(x0, y0);
        g.closePath();
      };
      const PAL = ch === 'L' ? ['#3a1a10', '#ffb02a', '#f06a1a', '#d8401a', 'rgba(255,230,140,.95)', '#ffd060', '#fff0a0'] : ch === 's' ? [koyu(kiyi, .7), '#6a8a5a', '#4a6a4a', '#3a5640', 'rgba(170,200,150,.7)', '#7a9a7a', '#b8d0b0'] : [koyu(kiyi, .78), '#7ccaf0', '#4a9ee0', '#3482cc', 'rgba(240,252,255,.9)', '#a8e0fc', '#ffffff'];
      g.fillStyle = PAL[0]; yol(1.5, 7); g.fill();                        // ıslak kıyı gölgesi / kor kenar
      g.fillStyle = PAL[1]; yol(2.5, 6); g.fill();                        // sığ
      g.fillStyle = PAL[2]; yol(4.5, 5); g.fill();                        // orta
      g.fillStyle = PAL[3]; yol(7, 4); g.fill();                          // derin
      g.save(); g.strokeStyle = PAL[4]; g.lineWidth = 1; g.setLineDash([2 + (kare % 2), 2]); g.lineDashOffset = kare; yol(3, 5.5); g.stroke(); g.restore();
      const r = tohum(v * 97 + 3);
      if (ch === 'L') { for (let i = 0; i < 3; i++) { const xx = 3 + Math.floor(r() * 9), yy = 3 + Math.floor(r() * 9), p2 = (kare + i) % 4; elips(g, xx, yy, 1 + (p2 > 1 ? .8 : 0), 1 + (p2 > 1 ? .8 : 0), PAL[5]); if (p2 === 2) R(g, xx, yy - 2, 1, 1, PAL[6]); } return c; }
      if (ch === 's') { if ((kare + v) % 4 === 0) { elips(g, 9, 7, 1.5, 1.5, PAL[5]); R(g, 8.5, 6, 1, 1, PAL[6]); } if (v === 2) { elips(g, 6, 10, 3, 2, '#4a8a3a'); elips(g, 6, 9.6, 2.4, 1.4, '#6aaa4a'); R(g, 6, 9, 1, 1, '#f8b8d0'); } return c; }
      for (let i = 0; i < 3; i++) { const xx = ((Math.floor(r() * 12) + kare) % 12) + 2, yy = 4 + Math.floor(r() * 9); R(g, xx, yy, 3, 1, PAL[5]); if ((kare + i) % 3 === 0) R(g, xx + 1, yy - 1, 1, 1, PAL[6]); }
      if (!kumlu && !karli && v === 1 && !ust && !alt) { elips(g, 10, 10, 3, 2, '#3a8a3a'); elips(g, 10, 9.6, 2.6, 1.6, '#5ab84a'); cokgen(g, [10, 10, 13, 9, 13, 11], '#3482cc'); if (kare % 4 < 2) { R(g, 9, 9, 1, 1, '#ffd0e8'); R(g, 10, 8, 1, 1, '#ffffff'); } }
      if (karli && v === 2) { g.globalAlpha = .55; elips(g, 7, 8, 4, 2, '#e8f4ff'); g.globalAlpha = 1; }
      return c;
    }
    if (ch === 'P' && (z === '.' || z === 'j')) {
      const c = onceki(ch, z, m, v, kare), g = c.getContext('2d'), ot = z === 'j' ? '#5a7040' : '#5aa446', ac = z === 'j' ? '#7a9058' : '#86c862';
      const r = tohum(v * 53 + 11);
      const kenar = (yatay, sabit, yon) => { for (let i = 1; i < 15; i += 3) { const j = i + Math.floor(r() * 2), h2 = 1 + Math.floor(r() * 2); if (yatay) { R(g, j, yon > 0 ? sabit : sabit - h2 + 1, 1, h2, r() < .5 ? ot : ac); } else { R(g, yon > 0 ? sabit : sabit - h2 + 1, j, h2, 1, r() < .5 ? ot : ac); } } };
      if (m & 1) kenar(true, 2, 1); if (m & 4) kenar(true, 13, -1); if (m & 8) kenar(false, 2, 1); if (m & 2) kenar(false, 13, -1);
      if (v === 3) { elips(g, 8, 9, 1.4, 1, '#a89a88'); R(g, 7, 8, 1, 1, '#d8ccb8'); }
      return c;
    }
    return onceki(ch, z, m, v, kare);
  };
})(karoYap);
KARO_ON.clear && KARO_ON.clear();

// Dünya atmosferi: kenar karartması, gün ışığı huzmeleri ve uçuşan kelebekler
const _eskiIsikTonu = isikTonu;
isikTonu = function (x, h) {
  _eskiIsikTonu(x, h);
  if (h.ic) return;
  const now = performance.now(), o = h.ortam;
  const gunduz = !o || o === 'yaprak' || o === 'kar';
  if (gunduz) {
    x.save(); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const k = (now / 14000 + i / 3) % 1, bx = -40 + k * 260; x.globalAlpha = .05 * Math.sin(k * Math.PI); cokgen(x, [bx, 0, bx + 22, 0, bx - 30, 192, bx - 62, 192], '#fff4c8'); }
    x.restore();
    if (h.zemin === '.' && h.vahsi) { // kelebekler
      for (let i = 0; i < 3; i++) {
        const t = now / 1000 + i * 7.3, kx = 96 + Math.sin(t * .23 + i) * 80 + Math.sin(t * 1.1) * 8, ky = 96 + Math.cos(t * .17 + i * 2) * 70 + Math.sin(t * 2.3) * 5;
        const kanat = Math.abs(Math.sin(t * 14)) * 2 + .5, renk = ['#ffe070', '#ffffff', '#ff9ac8'][i];
        elips(x, kx, ky + 10, 1.5, .6, 'rgba(0,0,0,.15)'); R(x, Math.round(kx), Math.round(ky), 1, 2, '#3a2a2a');
        x.fillStyle = renk; x.fillRect(Math.round(kx - kanat), Math.round(ky), Math.ceil(kanat), 2); x.fillRect(Math.round(kx + 1), Math.round(ky), Math.ceil(kanat), 2);
      }
    }
  }
  const ek = Math.max(LW, LH) / 192, vg = x.createRadialGradient(96, 96 + (LH - 192) / 2 - OY, 80 * ek, 96, 96 + (LH - 192) / 2 - OY, 150 * ek); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, o === 'gece' || o === 'karanlik' ? 'rgba(4,2,20,.45)' : 'rgba(20,14,40,.26)');
  x.fillStyle = vg; x.fillRect(-OX, -OY, LW, LH);
};
