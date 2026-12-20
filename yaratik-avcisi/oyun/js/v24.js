// =====================================================================
//  v24: YUMUŞAK (HD) OTTOMONLAR + FANTASTİK KATMAN + 4× SAVAŞ TAMPONU
//  • Ottomonlar 256/336 piksellik tuvalde, kenar yumuşatmalı çizilir
//    (palete oturtma ve piksel kontur yok) — piksel görüntüsü kalkar.
//  • Tasarım bayraklarıyla fantastik öğeler: aura, run (parlayan rünler),
//    isik (ışık kanatları), kure (yörünge küreleri), yildiz (ışıltı),
//    duman (ruh dumanı), alevAura, buzAura.
//  • Savaş ve evrim sahnesi 4× tamponda çizilir; ottomonlar yumuşak ölçeklenir.
// =====================================================================
(function () {
  if (typeof TS === 'undefined' || typeof tasarimAn !== 'function') return;
  const OS = 256, AS = 336; // çizim boyu; çıktı yarısı (128 / 168 piksel)
  // ---------------- renk yardımcıları ----------------
  const h2r = TS.h2r, karis = TS.karis;
  const rgba = (hex, a) => { const [r, g, b] = h2r(hex); return `rgba(${r},${g},${b},${a})`; };
  const acikR = (hex, k) => karis(hex, '#ffffff', k);
  function tohumla(s) { let t = Math.abs(s | 0) % 2147483646 + 1; return () => (t = t * 16807 % 2147483647) / 2147483647; }

  // ---------------- maske: sınır kutusu ve iç noktalar ----------------
  function maske(c) {
    const N = 64, m = tuval(N, N), g = m.getContext('2d'); g.drawImage(c, 0, 0, N, N);
    const d = g.getImageData(0, 0, N, N).data; let x0 = N, x1 = 0, y0 = N, y1 = 0; const ic = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 150) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; ic.push([x, y]); }
    const k = c.width / N;
    return { x0: x0 * k, x1: (x1 + 1) * k, y0: y0 * k, y1: (y1 + 1) * k, w: (x1 - x0 + 1) * k, h: (y1 - y0 + 1) * k, cx: (x0 + x1 + 1) / 2 * k, cy: (y0 + y1 + 1) / 2 * k, ic: ic.map(([x, y]) => [x * k + k / 2, y * k + k / 2]), k };
  }

  // ---------------- fantastik öğeler ----------------
  function aura(g, M, col, S, tur) {
    g.save(); g.globalCompositeOperation = 'destination-over';
    const R = Math.max(M.w, M.h) * .64, gr = g.createRadialGradient(M.cx, M.cy, R * .1, M.cx, M.cy, R);
    gr.addColorStop(0, rgba(col, .5)); gr.addColorStop(.55, rgba(col, .2)); gr.addColorStop(1, rgba(col, 0));
    g.fillStyle = gr; g.beginPath(); g.ellipse(M.cx, M.cy, R, R * .92, 0, 0, Math.PI * 2); g.fill();
    if (tur === 'alev' || tur === 'buz' || tur === 'isin') {
      const r = tohumla(S * 7 + M.w | 0), n = tur === 'isin' ? 14 : 9;
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (r() - .5) * (tur === 'isin' ? Math.PI * 2 : 2.4), L = R * (.55 + r() * .5), bx = M.cx + Math.cos(a) * R * .3, by = M.cy + Math.sin(a) * R * .3;
        const tx = M.cx + Math.cos(a) * L, ty = M.cy + Math.sin(a) * L, w = R * (tur === 'buz' ? .06 : .12);
        const lg = g.createLinearGradient(bx, by, tx, ty); lg.addColorStop(0, rgba(col, .55)); lg.addColorStop(1, rgba(acikR(col, .5), 0));
        g.fillStyle = lg; g.beginPath();
        const nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
        if (tur === 'buz') { g.moveTo(bx + nx, by + ny); g.lineTo(tx, ty); g.lineTo(bx - nx, by - ny); }
        else { g.moveTo(bx + nx, by + ny); g.quadraticCurveTo(bx + nx * 2 + (tx - bx) * .5, by + ny * 2 + (ty - by) * .5, tx, ty); g.quadraticCurveTo(bx - nx * 2 + (tx - bx) * .5, by - ny * 2 + (ty - by) * .5, bx - nx, by - ny); }
        g.closePath(); g.fill();
      }
    }
    g.restore();
  }
  function isikKanat(g, M, col, S, arka) {
    g.save(); g.globalCompositeOperation = 'destination-over';
    const yon = arka ? -1 : 1, ax = M.cx + yon * M.w * .12, ay = M.y0 + M.h * .38, L = Math.max(M.w, M.h) * .62;
    for (let i = 0; i < 4; i++) {
      const a = -Math.PI / 2 + yon * (.25 + i * .32), tx = ax + Math.cos(a) * L * (1 - i * .12), ty = ay + Math.sin(a) * L * (1 - i * .12);
      const lg = g.createLinearGradient(ax, ay, tx, ty); lg.addColorStop(0, rgba(acikR(col, .3), .75)); lg.addColorStop(.7, rgba(acikR(col, .6), .35)); lg.addColorStop(1, rgba('#ffffff', 0));
      g.fillStyle = lg; const w = L * (.2 - i * .025), nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
      g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(ax + (tx - ax) * .5 + nx, ay + (ty - ay) * .5 + ny, tx, ty); g.quadraticCurveTo(ax + (tx - ax) * .5 - nx * .4, ay + (ty - ay) * .5 - ny * .4, ax, ay); g.fill();
      g.strokeStyle = rgba('#ffffff', .35); g.lineWidth = S / 220; g.stroke();
    }
    g.restore();
  }
  function kure(g, M, col, S, n, seed) {
    const r = tohumla(seed);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + r() * .8 + .4, rr = S * (.026 + r() * .012), x = Math.max(rr * 2.6, Math.min(S - rr * 2.6, M.cx + Math.cos(a) * M.w * .62)), y = M.cy - M.h * .1 + Math.sin(a) * M.h * .28;
      g.save(); g.globalCompositeOperation = Math.sin(a) < 0 ? 'destination-over' : 'source-over';
      const gr = g.createRadialGradient(x - rr * .3, y - rr * .3, 0, x, y, rr * 2.6);
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(.25, acikR(col, .4)); gr.addColorStop(.42, rgba(col, .85)); gr.addColorStop(1, rgba(col, 0));
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, rr * 2.6, 0, Math.PI * 2); g.fill(); g.restore();
    }
  }
  function yildiz(g, M, col, S, n, seed) {
    const r = tohumla(seed + 11);
    for (let i = 0; i < n; i++) {
      const a = r() * Math.PI * 2, d = .5 + r() * .25, x = M.cx + Math.cos(a) * M.w * d, y = M.cy + Math.sin(a) * M.h * d, s = S * (.012 + r() * .018);
      g.save(); g.translate(x, y); g.fillStyle = i % 3 ? '#ffffff' : acikR(col, .5); g.shadowColor = col; g.shadowBlur = s * 2;
      g.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? s * .25 : s; const aa = k * Math.PI / 4; g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } g.closePath(); g.fill(); g.restore();
    }
  }
  function duman(g, M, col, S, seed) {
    const r = tohumla(seed + 23); g.save(); g.globalCompositeOperation = 'destination-over'; g.lineCap = 'round';
    for (let i = 0; i < 5; i++) {
      const x = M.x0 + M.w * (.2 + r() * .6), y = M.y0 + M.h * (.15 + r() * .3), L = M.h * (.35 + r() * .3), sw = (r() - .5) * M.w * .5;
      g.strokeStyle = rgba(acikR(col, .3), .22 + r() * .12); g.lineWidth = S * (.03 + r() * .03);
      g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + sw, y - L * .4, x - sw, y - L * .7, x + sw * .5, y - L); g.stroke();
    }
    g.restore();
  }
  const RUN = [ // Göktürk damgasını andıran basit işaretler (birim kare içinde)
    p => { p.moveTo(-.5, .5); p.lineTo(0, -.5); p.lineTo(.5, .5); },
    p => { p.moveTo(0, -.5); p.lineTo(0, .5); p.moveTo(-.4, -.1); p.lineTo(.4, -.1); },
    p => { p.arc(0, 0, .42, .6, Math.PI * 2 - .6); },
    p => { p.moveTo(-.45, -.45); p.lineTo(.45, .45); p.moveTo(.45, -.45); p.lineTo(-.45, .45); },
    p => { p.moveTo(-.4, .5); p.lineTo(-.4, -.5); p.lineTo(.4, 0); p.lineTo(-.4, 0); },
    p => { p.arc(0, 0, .35, 0, Math.PI * 2); p.moveTo(0, -.6); p.lineTo(0, .6); }
  ];
  function run(g, M, col, S, seed) {
    if (!M.ic.length) return;
    const r = tohumla(seed + 37), n = 4 + Math.floor(r() * 3);
    g.save(); g.globalCompositeOperation = 'source-atop'; g.lineCap = 'round'; g.lineJoin = 'round';
    for (let i = 0; i < n; i++) {
      const [x, y] = M.ic[Math.floor(r() * M.ic.length)], s = S * (.035 + r() * .02);
      g.save(); g.translate(x, y); g.scale(s, s); g.beginPath(); RUN[Math.floor(r() * RUN.length)](g);
      g.shadowColor = col; g.shadowBlur = 10; g.strokeStyle = acikR(col, .55); g.lineWidth = .16; g.stroke(); g.restore();
    }
    g.restore();
  }
  function fantastik(c, P, D, tur, arka) {
    const g = c.getContext('2d'), S = c.width, M = maske(c); if (!M.ic.length) return;
    const tip = TIP[tur.tip] ? TIP[tur.tip].renk : '#ffd040', col = P.renkF ? (D.p[P.renkF] || tip) : tip, seed = (tur.soy || 0) * 131 + (tur.asama || 1) * 17 + (arka ? 5 : 0);
    const efsane = D.efsane;
    // arka plan efektleri: ayrı katmanda çizilip kenarlara doğru yumuşakça söndürülür
    const ak = D.hd ? tuval(S, c.height) : null, ag = ak ? ak.getContext('2d') : g;
    if (P.isik && (!D.resim || D.hd)) isikKanat(ag, M, P.isik === 1 ? col : (D.p[P.isik] || col), S, arka);
    if (P.duman && (!D.resim || D.hd)) duman(ag, M, col, S, seed);
    if ((P.aura || efsane) && (!D.resim || D.hd)) aura(ag, M, col, S, typeof P.aura === 'string' ? P.aura : (efsane ? 'isin' : ''));
    if (ak) {
      const Hh = c.height; ag.globalCompositeOperation = 'destination-in';
      let lg = ag.createLinearGradient(0, 0, S, 0); lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(.14, '#000'); lg.addColorStop(.86, '#000'); lg.addColorStop(1, 'rgba(0,0,0,0)'); ag.fillStyle = lg; ag.fillRect(0, 0, S, Hh);
      lg = ag.createLinearGradient(0, 0, 0, Hh); lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(.14, '#000'); lg.addColorStop(.86, '#000'); lg.addColorStop(1, 'rgba(0,0,0,0)'); ag.fillStyle = lg; ag.fillRect(0, 0, S, Hh);
      g.save(); g.globalCompositeOperation = 'destination-over'; g.drawImage(ak, 0, 0); g.restore();
    }
    if (P.run && !arka && !D.hd) run(g, M, col, S, seed);
    if (P.kure) kure(g, M, col, S, P.kure === 1 ? 3 : P.kure, seed);
    if (P.yildiz || efsane) yildiz(g, M, col, S, P.yildiz > 1 ? P.yildiz : 7, seed);
    if (D.resim && !D.saydam && !D.hd) { // efektleri de keskin piksele oturt
      const im = g.getImageData(0, 0, S, c.height), d = im.data;
      for (let i = 3; i < d.length; i += 4) if (d[i] && d[i] < 255) { if (d[i] < 96) d[i] = 0; else { const a = d[i] / 255; d[i - 3] = Math.min(255, d[i - 3] / a); d[i - 2] = Math.min(255, d[i - 2] / a); d[i - 1] = Math.min(255, d[i - 1] / a); d[i] = 255; } }
      g.putImageData(im, 0, 0);
    }
  }

  // ---------------- v25: illüstrasyon ayarları ----------------
  const TAS_RENK = { ates: '#ff4a2a', su: '#2aa8ff', bitki: '#3ad86a', normal: '#e8a030', ruzgar: '#7ae8ff', elektrik: '#ffd820', buz: '#9ae8ff', tas: '#c87a3a', hayalet: '#a070ff', karanlik: '#c02a5a', zehir: '#b84ae8', metal: '#5ad8e8', ejder: '#6a5aff', peri: '#ff6ab8', ruh: '#ff5ad0' };
  function dokuSec(P, tur) {
    const t = tur.tip;
    if (t === 'metal' || P.metal || P.zirh) return 'metal';
    if (t === 'tas' || P.tas) return 'tas';
    if (P.plan === 'yilan' || P.plan === 'balik' || ['kertenkele', 'timsah'].includes(P.tip) || (P.plan === 'iki' && P.tip === 'dino')) return 'pul';
    if (P.plan === 'bitki' || (t === 'bitki' && P.plan === 'dik')) return 'yaprak';
    if (['dort', 'iki', 'kus'].includes(P.plan) || P.tuylu) return 'tuy';
    return 'benek';
  }
  function takiVar(P, tur) { // takı: kafası olan canlılarda; 1. aşamada her iki soydan birinde
    if (['nesne', 'bitki', 'balcik', 'salyangoz', 'ahtapot', 'bocek'].includes(P.plan)) return false;
    return (tur.asama || 1) > 1 || (tur.soy || 0) % 2 === 0;
  }
  // ---------------- yeni ottomon resmi ----------------
  const onceki = window.yaratikResmi, ON = {};
  const yeni = function (id, arka, golge) {
    const tur = typeof id === 'object' ? id : TUR[id]; const D0 = tasarimAn(tur);
    if (!D0) return onceki(id, arka, golge);
    const k = tur.id + (arka ? 'A' : 'O') + (golge || ''); if (ON[k]) return ON[k];
    const P0 = D0.P, D = Object.assign({}, D0, { resim: true, hedef: D0.efsane ? 60 : [0, 42, 51, 58][D0.asama] || 52, doku: dokuSec(P0, tur), taki: takiVar(P0, tur), takiRenk: TAS_RENK[tur.tip] || '#e83a5a', p: Object.assign({}, D0.p, P0.ra ? { a: P0.ra } : {}, P0.rb ? { b: P0.rb } : {}, P0.rc ? { c: P0.rc } : {}) });
    let c;
    try {
      const mdl = window.OTT26 && typeof M26 !== 'undefined' ? window.OTT26(tur, D) : null;
      if (mdl) { c = M26.ciz(mdl, arka ? AS : OS, !!arka); D.resim = true; D.hd = true; }
      else c = TS.resimUret(D, arka ? AS : OS, !!arka, false, 'v19_' + tur.id);
      fantastik(c, D.P, D, tur, !!arka);
      if (golge) { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = golge === 'beyaz' ? '#ffffff' : '#2e2e46'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over'; }
    } catch (e) { console.warn('v24', tur.id, e && e.stack); return onceki(id, arka, golge); }
    c._hd = true; return (ON[k] = c);
  };
  try { yaratikResmi = yeni; } catch (e) { }
  window.yaratikResmi = yeni;

  // menü/defter resimleri: yumuşak 192 px
  const URL2 = {};
  const resimURL2 = function (tur, golge) {
    const k = tur + (golge ? 'G' : ''); if (URL2[k]) return URL2[k];
    const c = tuval(256, 256), g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(yaratikResmi(tur, false, golge ? 'koyu' : false), 0, 0, 256, 256);
    return URL2[k] = c.toDataURL();
  };
  try { resimURL = resimURL2; } catch (e) { } window.resimURL = resimURL2;
  // dünyada peşinden yürüyen ottomon: yumuşak 96 px
  const KUC = new Map();
  const kucuk2 = function (tur) {
    let c = KUC.get(tur); if (c) return c;
    c = tuval(64, 64); const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(yaratikResmi(tur), 0, 0, 64, 64);
    c._hd = true; KUC.set(tur, c); return c;
  };
  try { yaratikKucuk = kucuk2; } catch (e) { } window.yaratikKucuk = kucuk2;
  const st = document.createElement('style');
  st.textContent = '#panel img,#menu img,.ybas img,.mliste img,.yaratikImg{image-rendering:auto!important}';
  document.head.appendChild(st);

  // ---------------- 4× savaş/evrim tamponu ----------------
  const buf4 = tuval(LW * 4, LH * 4), b4 = buf4.getContext('2d');
  { const s = b4.setTransform.bind(b4); b4._st = s;
    b4.setTransform = function (a, b_, c, d, e, f) { if (typeof a === 'object') return s(a); const z = ZOOM * 2; return s(a * z, b_ * z, c * z, d * z, (e + 2 * OX) * z, (f + 2 * OY) * z); }; }
  window.B4 = b4; window.BUF4 = buf4;
  const boy0 = boyutla;
  const boy1 = function () { boy0(); if (buf4.width !== RLW * 4 || buf4.height !== RLH * 4) { buf4.width = RLW * 4; buf4.height = RLH * 4; } };
  try { boyutla = boy1; } catch (e) { } window.boyutla = boy1; boy1();
  const tam0 = tamponSec;
  const tam1 = function () { tam0(); if (durum === 'savas' || durum === 'evrim') { buf = buf4; b = b4; } };
  try { tamponSec = tam1; } catch (e) { } window.tamponSec = tam1;
})();

// ---------------- v24: büyüyen kentler için kayıt güvenliği ----------------
(function () {
  if (typeof yukle !== 'function') return;
  const y0 = yukle;
  function duzelt(v) {
    try {
      const h = HARITALAR[v.harita]; if (!h) return v;
      const ok = (x, y) => x >= 0 && y >= 0 && x < h.W && y < h.H && GECER.has(karoAl(h, x, y));
      if (ok(v.x, v.y)) return v;
      const gor = new Set([v.x + ',' + v.y]), q = [[Math.max(0, Math.min(h.W - 1, v.x)), Math.max(0, Math.min(h.H - 1, v.y))]];
      while (q.length) { const [x, y] = q.shift(); if (ok(x, y)) { v.x = x; v.y = y; return v; }
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + a, ny = y + b, k = nx + ',' + ny; if (nx < 0 || ny < 0 || nx >= h.W || ny >= h.H || gor.has(k)) continue; gor.add(k); q.push([nx, ny]); } }
    } catch (e) { }
    return v;
  }
  const y1 = function () { const v = y0(); return v ? duzelt(v) : v; };
  try { yukle = y1; } catch (e) { } window.yukle = y1; window.konumDuzelt = duzelt;
})();
