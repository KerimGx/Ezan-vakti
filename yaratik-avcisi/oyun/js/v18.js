"use strict";
// =====================================================================
//  v18 — uzun ve dik duran çimenler, gerçekçi fırlatma kolu,
//  evrim sahnesinin açılış gösterisi ve Osmanlı yıldız süslemesi
// =====================================================================

// ------------------------- DİK ÇİMEN (yabani ot) -------------------------
const OT_RENK = new Map(), OT_ON = new Map();
function otRenk(h, ch, tx, ty) {
  const k = O.harita + ch; if (OT_RENK.has(k)) return OT_RENK.get(k);
  let renk = '#4a9a3e';
  try {
    const im = karoGetir(h, tx, ty, 0), c = tuval(16, 16), g2 = c.getContext('2d'); g2.drawImage(im, 0, 0);
    const d = g2.getImageData(0, 0, 16, 16).data; let r = 0, gg = 0, bb = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200) { r += d[i]; gg += d[i + 1]; bb += d[i + 2]; n++; }
    if (n) renk = karisim(hexle(r / n, gg / n, bb / n), '#3a9a30', .62);
  } catch (e) { }
  OT_RENK.set(k, renk); return renk;
}
// 20x14 boyutunda, rüzgârda iki kareli bir ot tutamı
function otSprite(renk, v, f) {
  const k = renk + v + f; if (OT_ON.has(k)) return OT_ON.get(k);
  const c = tuval(40, 28), g2 = c.getContext('2d'), r = tohum(v * 97 + 13);
  g2.lineCap = 'round';
  const katman = [[koyu(renk, .5), 13, 2.6], [koyu(renk, .72), 12, 2.3], [renk, 11, 2], [acik(renk, .2), 8, 1.5]];
  for (const [cl, n, w] of katman) {
    g2.strokeStyle = cl; g2.lineWidth = w;
    for (let i = 0; i < n; i++) {
      const bx = 2 + r() * 36, h = 14 + r() * 13, egim = (f ? 1 : -1) * (1 + r() * 2.5) + (r() - .5) * 5;
      g2.beginPath(); g2.moveTo(bx, 28); g2.quadraticCurveTo(bx + egim * .3, 28 - h * .6, bx + egim, 28 - h); g2.stroke();
    }
  }
  for (let i = 0; i < 5; i++) { const bx = 4 + r() * 32, by = 4 + r() * 10; g2.fillStyle = acik(renk, .55); g2.fillRect(bx, by, 1.5, 1.5); }
  OT_ON.set(k, c); return c;
}
function otBillboard(V, x, h, ch, tx, ty, cx, cy, now) {
  const renk = otRenk(h, ch, tx, ty), v = karoV(tx, ty), f = Math.floor(now / 650 + tx * .37 + ty * .61) % 2;
  V.push({ y: ty * 16 + 4, ax: tx * 16 + 8, ay: ty * 16 + 15, ciz: () => x.drawImage(otSprite(renk, v, f), tx * 16 - cx - 2, ty * 16 - cy + 3, 20, 14) });
}

// ------------------------- FIRLATMA KOLU -------------------------
const KOLSUZ = new WeakMap();
function kolsuzResim(im) {
  let c = KOLSUZ.get(im); if (c) return c;
  c = tuval(im.width, im.height); const g2 = c.getContext('2d'); g2.drawImage(im, 0, 0);
  const s = im.width / 32; g2.clearRect(24 * s, 17 * s, 5 * s, 15 * s); // sağ kolu sil (sırttan görünüm)
  g2.fillStyle = '#1e1a2e'; g2.fillRect(23.4 * s, 18 * s, .8 * s, 12 * s);
  KOLSUZ.set(im, c); return c;
}
const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
// zaman çizelgesi (ms): 0-300 kurma, 300-400 savurma (330'da bırakır), 400-650 takip, 650-950 dinlenme
function kolDurumu(t) {
  const ara = (a, b2, k) => a + (b2 - a) * k;
  if (t < 300) { const k = ease(t / 300); return { aci: ara(90, -15, k), boy: ara(1, 1.18, k), dx: 3 * k, dy: 2 * k, top: true }; }
  if (t < 400) { const k = (t - 300) / 100; return { aci: ara(-15, -100, k), boy: ara(1.18, .72, k), dx: ara(3, -3, k), dy: ara(2, -4, k), top: t < 330 }; }
  if (t < 650) { const k = ease((t - 400) / 250); return { aci: ara(-100, -205, k), boy: ara(.72, .95, k), dx: ara(-3, -1, k), dy: ara(-4, 0, k), top: false }; }
  const k = ease(Math.min(1, (t - 650) / 300)); return { aci: ara(155, 90, k), boy: .95 + .05 * k, dx: -1 + k, dy: 0, top: false };
}
function oyuncuAtisCiz(x, now, px, py) {
  const K = typeof S !== 'undefined' && S && S.kol, t = K ? now - K.t0 : 1e9, im = kisiResmi(OYUNCU_STIL, 'yukari', 0);
  if (t > 950) { x.drawImage(im, px, py, 64, 80); return; }
  const D = kolDurumu(t), bx = px + D.dx, by = py + D.dy;
  // gövde hafifçe eğilir
  x.drawImage(kolsuzResim(im), bx, by + D.dy * .3, 64, 80 - D.dy * .6);
  // kol: omuzdan döner
  const ox = bx + 51, oy = by + 39, L = 21 * D.boy, w = 7.5, a = D.aci * Math.PI / 180;
  x.save(); x.translate(ox, oy); x.rotate(a);
  x.fillStyle = '#1e1a2e'; x.beginPath(); x.roundRect(-2.5, -w / 2 - 1.2, L + 3, w + 2.4, 3); x.fill();
  const kg = x.createLinearGradient(0, -w / 2, 0, w / 2); kg.addColorStop(0, '#d8d8d8'); kg.addColorStop(1, '#9a9aa4');
  x.fillStyle = kg; x.beginPath(); x.roundRect(-1.5, -w / 2, L - 4, w, 2.5); x.fill();
  x.fillStyle = '#e8b888'; x.beginPath(); x.arc(L - 1, 0, 3.6, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#1e1a2e'; x.lineWidth = 1; x.stroke();
  if (D.top) { // elde ottomon küresi
    x.translate(L + 2, 0); x.rotate(-a);
    x.fillStyle = '#1e1a2e'; x.beginPath(); x.arc(0, 0, 5.4, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#e8443a'; x.beginPath(); x.arc(0, 0, 4.4, Math.PI, 0); x.fill();
    x.fillStyle = '#f8f8f8'; x.beginPath(); x.arc(0, 0, 4.4, 0, Math.PI); x.fill();
    x.fillStyle = '#1e1a2e'; x.fillRect(-4.4, -.6, 8.8, 1.2); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(0, 0, 1.4, 0, Math.PI * 2); x.fill();
  }
  x.restore();
  // savurma anında hız izi
  if (t > 290 && t < 430) {
    x.globalAlpha = .45 * (1 - Math.abs(t - 360) / 70); x.strokeStyle = '#ffffff'; x.lineWidth = 2.5; x.beginPath();
    x.arc(ox, oy, 24, -20 * Math.PI / 180, -100 * Math.PI / 180, true); x.stroke(); x.globalAlpha = 1;
  }
}
(function () {
  const _kg = kureyleGonder;
  kureyleGonder = async function (kim, ara = false) {
    if (kim === 'o' && !ara && typeof S !== 'undefined' && S && S.benGoster) {
      S.kol = { t0: performance.now() };
      if (typeof bip === 'function') { bip(200, .12, 'triangle', .03); bip(420, .08, 'triangle', .03, .28); }
      await bekle(330);
      const p = _kg(kim, ara);
      if (S && S.atis) S.atis.bas = { x: 70, y: 98 };
      return p;
    }
    return _kg(kim, ara);
  };
})();

// ------------------------- EVRİM GÖSTERİSİ -------------------------
function osmanliYildiz(x, cx, cy, r, renk, aci, kalin = 1.2) {
  x.strokeStyle = renk; x.lineWidth = kalin;
  for (const d of [0, Math.PI / 4]) { x.beginPath(); for (let i = 0; i < 4; i++) { const a = aci + d + i * Math.PI / 2; const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * .92; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.closePath(); x.stroke(); }
  x.beginPath(); x.ellipse(cx, cy, r * .62, r * .57, 0, 0, Math.PI * 2); x.stroke();
}
function evrimGiris(now) {
  const x = b, Y = TUR[E.eski], V = Y.s.v || TIP[Y.tip].renk, k = (now - E.giris) / 1000;
  const gr = x.createRadialGradient(96, 84, 6, 96, 84, 150); gr.addColorStop(0, karisim('#2a2050', V, .3)); gr.addColorStop(1, '#0a0818'); x.fillStyle = gr; x.fillRect(...TR());
  x.globalAlpha = Math.min(1, k * 2) * .35; osmanliYildiz(x, 96, 84, 74, '#e8c060', now / 3000); osmanliYildiz(x, 96, 84, 50, V, -now / 2200, 1); x.globalAlpha = 1;
  // zeminde ışık halkası
  const p = .5 + .5 * Math.sin(now / 260);
  x.globalAlpha = .35 + p * .2; elips(x, 96, 146, 46 + p * 4, 9, V); x.globalAlpha = 1; elips(x, 96, 146, 36, 6, 'rgba(0,0,0,.4)');
  // ottomon belirir, süzülür ve nabız gibi parlar
  const gir = Math.min(1, k / .5), z = Math.sin(now / 340) * 3 - Math.min(1, k) * 6, boy = 104 * (.7 + .3 * gir);
  const im = yaratikResmi(E.eski);
  x.globalAlpha = gir; x.drawImage(im, 96 - boy / 2, 136 - boy + z, boy, boy);
  x.globalAlpha = gir * (.15 + p * .3); x.drawImage(yaratikResmi(E.eski, false, 'beyaz'), 96 - boy / 2, 136 - boy + z, boy, boy); x.globalAlpha = 1;
  if (Math.random() < .5) parcacik({ x: 96 + rnd(-46, 46), y: 150, vy: rnd(-90, -50), sekil: 'yildiz', boy: rnd(1.5, 2.5), renk: Math.random() < .5 ? '#ffffff' : V, omur: .9 });
  if (Math.random() < .12) parcacik({ x: 96, y: 146, sekil: 'zemin', boy: 6, buyu: 70, omur: .7, renk: V, kalin: 2 });
  fxCiz(x, now);
}
(function () {
  const _ev = evrimCiz;
  evrimCiz = function (now) {
    if (!E) return;
    if (E.t0 == null) return evrimGiris(now);
    _ev(now);
    // altın Osmanlı yıldızı dönüşüm boyunca döner, sonunda genişleyip söner
    const x = b, t = Math.min(1, (now - E.t0) / (E.sure || 3200));
    x.globalCompositeOperation = 'lighter';
    if (!E.bitti) { x.globalAlpha = .18 + t * .25; osmanliYildiz(x, 96, 84, 80 - t * 26, '#e8c060', now / (900 - t * 600), 1.4); osmanliYildiz(x, 96, 84, 40 + t * 20, '#ffffff', -now / 700, 1); }
    else { const k = (now - E.t1) / 900; if (k < 1) { x.globalAlpha = 1 - k; osmanliYildiz(x, 96, 84, 60 + k * 140, '#ffe8a0', now / 1500, 3); } }
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  };
})();
