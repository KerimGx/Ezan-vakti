"use strict";
// =====================================================================
//  v6 — OTTOMON KİMLİKLERİ
//  Her soy kendine özgü bir imza taşır:
//   • Desen: çizgi, kaplan, benek, halka, kilim baklavası, pul, dalga... (gövde rengine işlenir)
//   • Oran: bazı soylar tıknaz, bazıları uzun boylu
//   • Siluet: aynı gövde/kulak/kuyruk kalıbını paylaşan soylara farklı kulak, kuyruk ve süs
//  Evrimde imza büyür: 1. aşamada yalnızca sırtta silik, 2. aşamada tam desen,
//  3. aşamada desen parıltıyla uyanır ve ottomonu gizemli bir hale sarar.
// =====================================================================

for (const o of [RESIM, YERLESIM, URL_ON]) for (const k in o) delete o[k];
const DESENLER = ['serit', 'benek', 'baklava', 'kaplan', 'halka', 'pul', 'dalga', 'zikzak', 'yildiz', 'sirt', 'kusak', 'yarim', 'nokta', 'ok'];
const KIMLIK = {}; // soy index -> { desen, renk, sx, sy, k, ku, ek }

// Tipe göre uygun kulak/baş süsü ve kuyruk seçenekleri
const K_TIP = {
  ates: ['sivri', 'boynuz', 'diken'], su: ['yuzgec', 'yuvarlak', 'sarkik'], bitki: ['yaprak', 'anten', 'yuvarlak'], ruzgar: ['tepe', 'uzun', 'baykus'],
  tas: ['boynuz', 'diken', 'yuvarlak'], elektrik: ['anten', 'sivri', 'diken'], buz: ['diken', 'yuvarlak', 'sivri'], ruh: ['anten', 'uzun', 'baykus'],
  ejder: ['boynuz', 'diken', 'yuzgec'], hayalet: ['sivri', 'anten', 'boynuz'], karanlik: ['kedi', 'boynuz', 'sivri'], zehir: ['diken', 'anten', 'yaprak'],
  metal: ['anten', 'boynuz', 'diken'], peri: ['uzun', 'anten', 'yuvarlak'], normal: ['yuvarlak', 'sarkik', 'kedi', 'boynuz']
};
// Gövdeye yakışmayan kulakları ele (kuşa kedi kulağı, yılana tavşan kulağı olmasın)
const K_GOVDE = { kus: ['tepe', 'baykus', 'diken', 'boynuz', 'anten'], yilan: ['boynuz', 'diken', 'yuzgec', 'tepe'], balik: ['yuzgec', 'diken', 'boynuz'], dik: ['boynuz', 'diken', 'tepe', 'sivri', 'anten', 'yuzgec'] };
const KU_TIP = { ates: ['alev', 'kabarik'], elektrik: ['simsek', 'uzun'], su: ['yuzgec', 'uzun'], zehir: ['igne', 'uzun'], ejder: ['uzun', 'alev'], bitki: ['kabarik', 'uzun'], buz: ['kabarik', 'uzun'] };
// Tipe özgü, her gövdede düzgün duran süsler (2. aşamada küçük, 3. aşamada tam)
const SUS_TIP = { ates: ['lav'], su: ['yuzgecYan'], bitki: ['yosun'], ruzgar: ['bulut'], tas: ['kristalSirt'], elektrik: ['simsekCizgi'], buz: ['buzKristal'], ruh: ['goz3'], ejder: ['pul'], hayalet: ['zincir'], karanlik: ['yildizlar'], zehir: ['benek'], metal: ['vida'], peri: ['yildizlar'], normal: ['benek'] };
const ESKI_K = new Set(['sivri', 'yuvarlak', 'kedi', 'sarkik', 'uzun', 'boynuz', 'diken', 'tepe', 'anten', 'yaprak', 'yuzgec', 'baykus']);

(function kimlikDagit() {
  const ilkTip = soy => Array.isArray(soy.tip) ? soy.tip[0] : soy.tip, sonTip = soy => Array.isArray(soy.tip) ? soy.tip[soy.tip.length - 1] : soy.tip;
  // 1) Desenleri aynı gövdeyi paylaşan soylar arasında döndürerek dağıt
  const grup = {};
  SOYLAR.forEach((soy, si) => { if (soy.tek) return; const s2 = soy.s[1] || soy.s[0]; (grup[s2.g] = grup[s2.g] || []).push(si); });
  for (const g in grup) {
    const kay = g.length * 3;
    grup[g].forEach((si, j) => {
      const soy = SOYLAR[si], r = tohum(si * 977 + 13);
      const desen = DESENLER[(j + kay) % DESENLER.length];
      const ana = soy.s[1].r || '#888888', lum = rgb(ana).reduce((a, v, i) => a + v * [.3, .59, .11][i], 0) / 255;
      const vurgu = soy.s[2] && soy.s[2].v || '#ffe08a';
      const renk = j % 3 === 2 ? karisim(vurgu, lum > .55 ? '#2a1a3a' : '#ffffff', .25) : lum > .55 ? karisim(koyu(ana, .58), '#2a1a4a', .25) : karisim(acik(ana, .42), '#fff4d8', .2);
      const oranlar = [[1, 1], [1.1, .93], [.92, 1.08], [1.06, .96], [.95, 1.05]];
      const [sx, sy] = oranlar[Math.floor(r() * oranlar.length)];
      KIMLIK[si] = { desen, renk, sx, sy, sus: (SUS_TIP[sonTip(soy)] || [])[0] };
    });
  }
  // 2) Aynı aşamada aynı gövde+kulak+kuyruk kalıbını paylaşanlara farklı kulak/kuyruk ver
  const imza = {};
  SOYLAR.forEach((soy, si) => { if (soy.tek) return; soy.s.forEach((s, a) => { const k = [a, s.g, s.k || '-', s.ku || '-'].join('|'); (imza[k] = imza[k] || []).push([si, a]); }); });
  const kulakSecim = {}, kuyrukSecim = {};
  for (const k in imza) {
    const liste = imza[k]; if (liste.length < 2) continue;
    const kullanilan = new Set([liste[0][0] in kulakSecim ? kulakSecim[liste[0][0]] : (SOYLAR[liste[0][0]].s[liste[0][1]].k || '-')]);
    liste.slice(1).forEach(([si, a], j) => {
      const soy = SOYLAR[si], tip = Array.isArray(soy.tip) ? soy.tip[a] : soy.tip, s = soy.s[a];
      if (!(si in kulakSecim)) {
        const izin = K_GOVDE[s.g] || null, aday = (K_TIP[tip] || K_TIP.normal).concat(K_TIP.normal, izin || []).filter(o => !izin || izin.includes(o));
        const sec = aday.find(o => !kullanilan.has(o) && o !== s.k) || aday[j % aday.length];
        kulakSecim[si] = sec;
        if (!s.ku && KU_TIP[tip] && j % 2 === 0) kuyrukSecim[si] = KU_TIP[tip][j % KU_TIP[tip].length];
      }
      kullanilan.add(kulakSecim[si]);
    });
  }
  // 3) Seçimleri soyun bütün aşamalarına uygula (yalnızca standart kulak taşıyan/hiç taşımayan aşamalara)
  SOYLAR.forEach((soy, si) => {
    if (soy.tek || !KIMLIK[si]) return;
    const K = KIMLIK[si];
    soy.s = soy.s.map((s0, a) => {
      const s = Object.assign({}, s0); s.x = [...(s0.x || [])];
      if (kulakSecim[si] && (!s.k || ESKI_K.has(s.k)) && (!K_GOVDE[s.g] || K_GOVDE[s.g].includes(kulakSecim[si])) && !['kure', 'kutu', 'golem', 'gem', 'yildiz', 'kirpibalik', 'istiridye', 'vatoz', 'balina', 'yunus', 'denizati', 'sandik', 'fincan', 'totem'].includes(s.g)) { s.k = kulakSecim[si]; if (s.k === 'tepe' && !s.tc) s.tc = soy.s[2].v || s.r; }
      if (kuyrukSecim[si] && !s.ku && ['dortayak', 'dik', 'yuvarlak', 'oval', 'insan', 'yilan'].includes(s.g)) s.ku = kuyrukSecim[si];
      if (a === 2 && K.sus && !s.x.includes(K.sus) && s.x.length < 6) s.x.push(K.sus);
      s.desen = K.desen; s.desenR = K.renk; s.sx = K.sx; s.sy = K.sy;
      return s;
    });
  });
  // TUR tablosundaki görünümleri güncelle
  for (const id of TUR_SIRA) { const T = TUR[id], soy = SOYLAR[T.soy]; if (!soy.tek) T.s = soy.s[T.asama - 1]; }
})();

// Yavrular biraz daha iri: evrim farkı büyüklükten çok biçimden gelsin
asamaOlcek = function (T) { return (T.tek ? 1.3 : [.9, 1.08, 1.3][T.asama - 1]) * (T.s.boy || 1) * 1.2; };
// ----------------------------- Desen işleme -----------------------------
function rgbHsv([r, g, b]) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) { h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, mx ? d / mx : 0, mx]; }
function desenVar(tur, x, y, u, v) {
  const h = (a, b) => (((a * 73856093) ^ (b * 19349663)) >>> 0) % 1000 / 1000;
  switch (tur) {
    case 'serit': return ((x + 64) % 6) < 2;
    case 'kaplan': return ((x + Math.round(Math.sin(y * .45) * 2) + 64) % 7) < 2 && (y % 9) > 1;
    case 'benek': { const cx = Math.floor(x / 7), cy = Math.floor(y / 7), ox = cx * 7 + 2 + h(cx, cy) * 3, oy = cy * 7 + 2 + h(cy, cx + 9) * 3; return (x - ox) ** 2 + (y - oy) ** 2 < 2.6; }
    case 'halka': { const cx = Math.floor(x / 9), cy = Math.floor(y / 9), ox = cx * 9 + 4.5, oy = cy * 9 + 4.5, d = Math.hypot(x - ox, y - oy); return d > 1.6 && d < 2.9; }
    case 'baklava': return (Math.abs((x % 8) - 4) + Math.abs((y % 8) - 4)) === 4 || (x % 8 === 4 && y % 8 === 4);
    case 'pul': { const sy = Math.floor(y / 4), sx = x + (sy % 2) * 3, d = Math.hypot((sx % 6) - 3, (y % 4) - 4); return d > 2.2 && d < 3.3; }
    case 'dalga': return ((y + Math.round(Math.sin(x * .55) * 1.6) + 64) % 6) < 2;
    case 'zikzak': return ((y + Math.abs((x % 8) - 4) + 64) % 9) < 2;
    case 'yildiz': { const cx = Math.floor(x / 9), cy = Math.floor(y / 9); if (h(cx, cy) < .45) return false; const ox = cx * 9 + 4, oy = cy * 9 + 4; return (x === ox && Math.abs(y - oy) <= 1) || (y === oy && Math.abs(x - ox) <= 1); }
    case 'sirt': return v < .36 + Math.sin(u * 14) * .05;
    case 'kusak': return v > .42 && v < .56;
    case 'yarim': return u * .8 + v * .6 > .95;
    case 'nokta': return x % 4 === 0 && y % 4 === 0;
    case 'ok': return ((Math.abs(x - 32) + y + 64) % 7) < 2;
  }
  return false;
}
function desenUygula(c, T) {
  const s = T.s; if (!s.desen || T.tek) return;
  const W = c.width, H = c.height, ol = W / 64, g = c.getContext('2d'), id = g.getImageData(0, 0, W, H), d = id.data;
  const ana = rgb(s.r), [ah, as, av] = rgbHsv(ana), kar = rgb(s.kr || '#ffffff');
  let x0 = W, x1 = 0, y0 = H, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (d[(y * W + x) * 4 + 3] > 110) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0) return;
  const asama = T.asama, dr = rgb(asama === 3 ? karisim(s.desenR, s.v || '#ffe08a', .5) : s.desenR);
  const govde = (p) => {
    const [h, sa, va] = rgbHsv(p);
    const dk = Math.hypot(p[0] - kar[0], p[1] - kar[1], p[2] - kar[2]), da = Math.hypot(p[0] - ana[0], p[1] - ana[1], p[2] - ana[2]);
    if (dk < da * .8) return false;
    if (as < .14) return sa < .22 && Math.abs(va - av) < .32;
    const dh = Math.min(Math.abs(h - ah), 360 - Math.abs(h - ah));
    return dh < 22 && sa > as * .45 && va > av * .35;
  };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = (y * W + x) * 4; if (d[i + 3] < 110) continue;
    const u = (x - x0) / (x1 - x0 + 1), v = (y - y0) / (y1 - y0 + 1);
    if (asama === 1 && v > .5) continue; // yavruda yalnızca sırtta silik iz
    if (!desenVar(s.desen, Math.floor(x / ol), Math.floor(y / ol), u, v)) continue;
    const p = [d[i], d[i + 1], d[i + 2]]; if (!govde(p)) continue;
    const k = asama === 1 ? .45 : asama === 2 ? .8 : .9, isik = p[0] * .3 + p[1] * .59 + p[2] * .11, ref = ana[0] * .3 + ana[1] * .59 + ana[2] * .11, f = Math.max(.6, Math.min(1.25, isik / Math.max(1, ref)));
    d[i] = d[i] * (1 - k) + Math.min(255, dr[0] * f) * k; d[i + 1] = d[i + 1] * (1 - k) + Math.min(255, dr[1] * f) * k; d[i + 2] = d[i + 2] * (1 - k) + Math.min(255, dr[2] * f) * k;
  }
  g.putImageData(id, 0, 0);
}
// 3. aşama: ottomonun çevresinde gizemli, yumuşak bir hale
function haleUygula(c, renk) {
  const W = c.width, H = c.height, g = c.getContext('2d'), id = g.getImageData(0, 0, W, H), d = id.data, k = new Uint8ClampedArray(d), iv = rgb(renk);
  const op = (x, y) => x >= 0 && y >= 0 && x < W && y < H && k[(y * W + x) * 4 + 3] > 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; if (k[i + 3]) continue;
    let n = 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, -2]]) if (op(x + dx, y + dy)) n++;
    if (n && ((x + y) % 2 === 0 || n > 1)) { d[i] = iv[0]; d[i + 1] = iv[1]; d[i + 2] = iv[2]; d[i + 3] = n > 1 ? 95 : 60; }
  }
  g.putImageData(id, 0, 0);
}

// Yerleşim ve resim: oran (tıknaz/uzun) + desen + hale
yaratikYerlesim = function (tur) {
  if (YERLESIM[tur]) return YERLESIM[tur];
  const T = TUR[tur], c = tuval(170, 170), g = c.getContext('2d'), k = asamaOlcek(T), sx = T.s.sx || 1, sy = T.s.sy || 1;
  g.translate(85, 95); g.scale(k * sx, k * sy); yaratikCiz(g, T.s, false, T.tip);
  const d = g.getImageData(0, 0, 170, 170).data; let x0 = 170, x1 = 0, y0 = 170, y1 = 0;
  for (let y = 0; y < 170; y++) for (let x = 0; x < 170; x++) if (d[(y * 170 + x) * 4 + 3] > 110) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < x0) { x0 = x1 = 85; y0 = y1 = 95; }
  const boyut = Math.max(x1 - x0 + 1, y1 - y0 + 1), hedef = T.tek ? 46 : [30, 40, 48][T.asama - 1] || 40;
  const f = Math.min(Math.max(1, hedef / boyut), 60 / (x1 - x0 + 1), 57 / (y1 - y0 + 1));
  const taban = UCAN.includes(T.s.g) || T.s.ucan ? 58 : 61.5;
  return YERLESIM[tur] = { k: k * f, sx, sy, ox: 32 - f * ((x0 + x1) / 2 - 85), oy: taban - f * (y1 - 95) };
};
let ROTUS = true;
// ---- v8 rötuş: delik/çıkıntı temizliği, gürültü azaltma ve hacimli ışık ----
function rotus(c, temizlikYalniz = false) {
  const W = c.width, H = c.height, g = c.getContext('2d'), id = g.getImageData(0, 0, W, H), d = id.data;
  const A = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] > 0;
  const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  // 1) tek piksellik delikleri doldur, tek piksellik çıkıntıları sil
  for (let gec = 0; gec < 2; gec++) {
    const sil = [], dol = [];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const n = N4.filter(([dx, dy]) => A(x + dx, y + dy)).length;
      if (A(x, y) && n <= 1) sil.push(x, y); else if (!A(x, y) && n >= 3) dol.push(x, y);
    }
    for (let i = 0; i < sil.length; i += 2) d[(sil[i + 1] * W + sil[i]) * 4 + 3] = 0;
    for (let i = 0; i < dol.length; i += 2) {
      const x = dol[i], y = dol[i + 1], j = (y * W + x) * 4; let r = 0, gg = 0, bb = 0, n = 0;
      for (const [dx, dy] of N4) if (A(x + dx, y + dy)) { const k = ((y + dy) * W + x + dx) * 4; r += d[k]; gg += d[k + 1]; bb += d[k + 2]; n++; }
      if (n) { d[j] = r / n; d[j + 1] = gg / n; d[j + 2] = bb / n; d[j + 3] = 255; }
    }
  }
  // 2) gürültü azaltma: çevresindeki 3-4 komşu aynı renkteyken tek başına farklı olan pikseli o renge çek
  const k = new Uint8ClampedArray(d), fark = (i, j) => Math.abs(k[i] - k[j]) + Math.abs(k[i + 1] - k[j + 1]) + Math.abs(k[i + 2] - k[j + 2]);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = (y * W + x) * 4; if (!k[i + 3]) continue;
    const kom = N4.map(([dx, dy]) => ((y + dy) * W + x + dx) * 4).filter(j => k[j + 3]);
    if (kom.length < 4) continue;
    if (kom.every(j => fark(i, j) > 60)) {
      const ref = kom.find(j => kom.filter(q => fark(j, q) < 30).length >= 3);
      if (ref !== undefined) { d[i] = k[ref]; d[i + 1] = k[ref + 1]; d[i + 2] = k[ref + 2]; }
    }
  }
  if (temizlikYalniz) { g.putImageData(id, 0, 0); return c; }
  // 3) hacim: kenara uzaklık alanından yüzey eğimi; sol-üst ışık, sağ-alt yumuşak gölge
  const D = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) D[y * W + x] = A(x, y) ? 99 : 0;
  for (let gec = 0; gec < 2; gec++) {
    const yon = gec ? -1 : 1;
    for (let y = gec ? H - 1 : 0; gec ? y >= 0 : y < H; y += yon) for (let x = gec ? W - 1 : 0; gec ? x >= 0 : x < W; x += yon) {
      const i = y * W + x; if (!D[i]) continue;
      const a = (x - yon >= 0 && x - yon < W) ? D[i - yon] : 0, b2 = (y - yon >= 0 && y - yon < H) ? D[i - yon * W] : 0;
      D[i] = Math.min(D[i], a + 1, b2 + 1);
    }
  }
  const dd = (x, y) => x >= 0 && y >= 0 && x < W && y < H ? D[y * W + x] : 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = D[y * W + x]; if (!v || v > 5) continue;
    const gx = dd(x + 1, y) - dd(x - 1, y), gy = dd(x, y + 1) - dd(x, y - 1), l = Math.hypot(gx, gy) || 1;
    // yüzey normali içe doğru gradyanın tersi; ışık sol-üstten
    const isik = ((gx / l) * .62 + (gy / l) * .78), guc = (1 - (v - 1) / 5) * .25, i = (y * W + x) * 4;
    if (isik > .15) { const t = guc * isik; d[i] += (255 - d[i]) * t; d[i + 1] += (250 - d[i + 1]) * t; d[i + 2] += (235 - d[i + 2]) * t; }
    else if (isik < -.25) { const t = guc * -isik * .9; d[i] = d[i] * (1 - t) + 30 * t; d[i + 1] = d[i + 1] * (1 - t) + 22 * t; d[i + 2] = d[i + 2] * (1 - t) + 60 * t; }
  }
  g.putImageData(id, 0, 0); return c;
}
yaratikResmi = function (tur, arka = false, golge = false) {
  const anahtar = tur + (arka ? 'A' : '') + (golge || '');
  if (RESIM[anahtar]) return RESIM[anahtar];
  const T = TUR[tur], c = tuval(64, 64), g = c.getContext('2d'), Y = yaratikYerlesim(tur);
  g.translate(Y.ox, Y.oy); g.scale(Y.k * (Y.sx || 1), Y.k * (Y.sy || 1));
  yaratikCiz(g, T.s, arka, T.tip);
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (!golge) { const a = g.getImageData(0, 0, 64, 64), dd = a.data; for (let i = 3; i < dd.length; i += 4) dd[i] = dd[i] > 110 ? 255 : 0; g.putImageData(a, 0, 0); desenUygula(c, T); if (ROTUS) rotus(c); }
  const hay = T.tip === 'hayalet';
  const sz = hay && (UCAN.includes(T.s.g) || T.s.ucan) && !(T.s.x || []).includes('mum');
  yaratikPikselle(c, golge, { hayalet: sz, kontur: hay ? karisim(T.s.v || '#c8b8ff', '#ffffff', .1) : null, isilti: T.efsane ? (T.s.v || '#ffe88a') : null });
  if (!golge && !T.efsane && T.asama === 3) haleUygula(c, T.s.v || '#ffe88a');
  return RESIM[anahtar] = c;
};

// ----------------------------- Evrim gösterisi -----------------------------
// 1) Enerji halkaları içe çöker, ışık sütunu yükselir  2) eski ve yeni siluet giderek hızlanan bir nabızla
// boyut değiştirir  3) beyaz patlama, şok dalgası ve ışınlarla yeni form belirir.
evrimCiz = function (now) {
  const x = b, Y = TUR[E.yeni], V = Y.s.v || TIP[Y.tip].renk;
  const t = Math.min(1, (now - E.t0) / 3200);
  const gr = x.createRadialGradient(96, 84, 10, 96, 84, 140); gr.addColorStop(0, karisim('#2a2050', V, .25)); gr.addColorStop(1, '#0c0a1e'); x.fillStyle = gr; x.fillRect(-OX, -OY, LW, LH);
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 + now / (E.bitti ? 2400 : 900 - t * 500); x.globalAlpha = .18 + (E.bitti ? .1 : t * .25); x.fillStyle = i % 2 ? V : '#ffffff'; x.beginPath(); x.moveTo(96, 80); x.arc(96, 80, 170, a, a + Math.PI / 30); x.fill(); }
  x.globalAlpha = 1;
  if (!E.bitti) {
    // içe çöken halkalar
    for (let i = 0; i < 3; i++) { const k = ((now / 900 + i / 3) % 1), rr = 90 * (1 - k); x.globalAlpha = k * .7; x.strokeStyle = i % 2 ? V : '#ffffff'; x.lineWidth = 2; x.beginPath(); x.ellipse(96, 84, rr, rr * .9, 0, 0, Math.PI * 2); x.stroke(); }
    x.globalAlpha = 1;
    // ışık sütunu
    const sut = x.createLinearGradient(0, 192, 0, 0); sut.addColorStop(0, 'rgba(255,255,255,0)'); sut.addColorStop(.5, `rgba(255,255,255,${.15 + t * .35})`); sut.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = sut; x.fillRect(96 - 18 - t * 20, 0, 36 + t * 40, 192);
    // yörüngedeki zerreler
    for (let i = 0; i < 10; i++) { const a = now / (260 - t * 150) + i / 10 * Math.PI * 2, rr = 52 - t * 30; R(x, Math.round(96 + Math.cos(a) * rr), Math.round(84 + Math.sin(a) * rr * .45), 2, 2, i % 2 ? V : '#ffffff'); }
    const f = 2 + t * t * 22, yeniMi = Math.sin(t * Math.PI * f) <= 0;
    const tur = yeniMi ? E.yeni : E.eski, boy = yeniMi ? 128 : 104 + Math.sin(now / 90) * 2;
    x.drawImage(yaratikResmi(tur, false, 'beyaz'), 96 - boy / 2, 84 - boy / 2 - (yeniMi ? 8 : 0), boy, boy);
    if (Math.random() < .5) parcacik({ x: 96 + rnd(-50, 50), y: 160, vy: -90 - t * 60, sekil: 'yildiz', boy: 2, renk: Math.random() < .5 ? '#ffffff' : V, omur: .9 });
    if (t > .97 && !E.patladi) { E.patladi = true; }
  } else {
    const k = (now - E.t1) / 1000;
    // şok dalgası ve ışınlar
    if (k < 1.2) {
      for (let i = 0; i < 2; i++) { const rr = (k - i * .15) * 160; if (rr > 0) { x.globalAlpha = Math.max(0, 1 - rr / 160); x.strokeStyle = i ? V : '#ffffff'; x.lineWidth = 4; x.beginPath(); x.ellipse(96, 80, rr, rr * .85, 0, 0, Math.PI * 2); x.stroke(); } }
      x.globalAlpha = Math.max(0, .7 - k * .6); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + k; cokgen(x, [96, 80, 96 + Math.cos(a - .05) * 200, 80 + Math.sin(a - .05) * 200, 96 + Math.cos(a + .05) * 200, 80 + Math.sin(a + .05) * 200], '#ffffff'); }
      x.globalAlpha = 1;
    }
    const z = Math.sin(now / 300) * 2;
    elips(x, 96, 146, 40, 7, 'rgba(0,0,0,.35)');
    x.globalAlpha = .35 + Math.sin(now / 200) * .15; elips(x, 96, 80, 56, 54, V); x.globalAlpha = 1;
    x.drawImage(yaratikResmi(E.yeni), 32, 16 + z, 128, 128);
    if (Math.random() < .25) parcacik({ x: 96 + rnd(-56, 56), y: 80 + rnd(-50, 50), vy: -20, sekil: 'yildiz', boy: 2, renk: V, omur: .7 });
    if (k < .45) { x.globalAlpha = 1 - k / .45; R(x, -OX, -OY, LW, LH, '#ffffff'); x.globalAlpha = 1; }
  }
  fxCiz(x, now);
};
