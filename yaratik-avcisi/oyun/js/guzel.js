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
arkaPlan = function (ad2) {
  if (ARKA_GUZEL[ad2]) return ARKA_GUZEL[ad2];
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
  if (T.karanlik) { x.fillStyle = `rgba(10,6,30,${T.karanlik})`; x.fillRect(0, 0, 192, 192); }
  if (T.isik) { x.globalCompositeOperation = 'lighter'; for (const [lx, ly, lr] of [[144, 60, 46], [52, 138, 58]]) { const lg = x.createRadialGradient(lx, ly, 2, lx, ly, lr); lg.addColorStop(0, T.isik + '30'); lg.addColorStop(1, T.isik + '00'); x.fillStyle = lg; x.fillRect(lx - lr, ly - lr, lr * 2, lr * 2); } x.globalCompositeOperation = 'source-over'; }
  const vg = x.createRadialGradient(96, 100, 70, 96, 100, 150); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(8,6,28,.38)');
  x.fillStyle = vg; x.fillRect(0, 0, 192, 192);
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
