"use strict";
// =====================================================================
//  v6 — SU OTTOMONLARI VE OLTA
//  • Yalnızca suda yaşayan ottomonlar çimende çıkmaz; olta ile tutulur.
//  • Hem karada hem suda yaşayabilenler (amfibiler) çimende de, suda da çıkar.
//  • Suyu olmayan bazı bölgelere gölet eklenir.
// =====================================================================

// Yalnızca suda yaşayan eski soylar (yeni su soyları SU_SOY'a yaratiklar.js'te eklenir)
['yilancik', 'balikcik', 'pusbaligi', 'agucuk', 'ahtapotcuk', 'derinisik', 'mercancik'].forEach(id => SU_SOY.add(id));
// Karada da yaşayabilen su ottomonları (amfibiler)
const AMFIBI = new Set(['damlacik', 'fokurtu', 'foki', 'kaplumbik', 'kabukcuk', 'salyancik', 'camurcuk', 'pengucuk', ...EK_AMFIBI]);
const soyKoku = id => SOYLAR[TUR[id].soy].ids[0];
const suYaratigi = id => SU_SOY.has(soyKoku(id));

// Olta tabloları: [soy kökü, en düşük sv, en yüksek sv, ağırlık]; aşama seviyeye göre seçilir
const SU_TABLO = {
  kasaba: [['balikcik', 3, 6, 30], ['siskocuk', 3, 6, 25], ['yilancik', 4, 6, 14], ['fokurtu', 3, 5, 14], ['kaplumbik', 4, 6, 10], ['atcik', 4, 6, 6], ['incicik', 4, 6, 4]],
  cayir: [['balikcik', 4, 7, 28], ['siskocuk', 4, 7, 22], ['fokurtu', 4, 7, 16], ['yilancik', 5, 7, 12], ['kaplumbik', 5, 7, 10], ['atcik', 5, 7, 8], ['salyancik', 4, 6, 6]],
  orman: [['fokurtu', 7, 10, 24], ['balikcik', 7, 10, 20], ['salyancik', 7, 10, 14], ['atcik', 8, 10, 12], ['camurcuk', 7, 10, 12], ['siskocuk', 8, 10, 10], ['incicik', 8, 10, 6]],
  liman: [['balikcik', 12, 17, 20], ['ahtapotcuk', 12, 17, 15], ['kabukcuk', 12, 16, 14], ['yunuscuk', 13, 17, 12], ['vatozcuk', 13, 17, 12], ['siskocuk', 12, 17, 10], ['derinisik', 14, 17, 8], ['incicik', 13, 17, 6], ['balinacik', 15, 17, 3]],
  sahil: [['yunuscuk', 15, 20, 16], ['vatozcuk', 15, 20, 14], ['agucuk', 15, 20, 13], ['mercancik', 15, 19, 12], ['ahtapotcuk', 15, 20, 10], ['atcik', 16, 20, 10], ['incicik', 16, 20, 8], ['balinacik', 16, 20, 8], ['pusbaligi', 16, 20, 5], ['foki', 15, 19, 4]],
  magara: [['derinisik', 19, 25, 26], ['pusbaligi', 19, 24, 20], ['yilancik', 20, 25, 16], ['camurcuk', 19, 24, 14], ['siskocuk', 20, 25, 12], ['vatozcuk', 21, 25, 8]],
  yayla: [['balikcik', 30, 38, 20], ['fokurtu', 30, 38, 18], ['atcik', 32, 38, 16], ['yunuscuk', 33, 38, 14], ['incicik', 32, 38, 12], ['siskocuk', 32, 38, 12], ['kaplumbik', 32, 38, 8]],
  karli: [['foki', 32, 38, 24], ['pengucuk', 32, 38, 20], ['balinacik', 33, 38, 16], ['yilancik', 33, 38, 14], ['vatozcuk', 34, 38, 12], ['incicik', 34, 38, 10], ['kartopu', 33, 37, 4]],
  simsek: [['balikcik', 38, 43, 30], ['yilancik', 39, 43, 18], ['vatozcuk', 40, 43, 14], ['siskocuk', 39, 43, 14], ['derinisik', 40, 43, 12], ['atcik', 40, 43, 12]],
  bataklik: [['fokurtu', 40, 46, 22], ['camurcuk', 40, 46, 18], ['agucuk', 41, 46, 16], ['pusbaligi', 42, 46, 14], ['salyancik', 40, 45, 12], ['siskocuk', 42, 46, 10], ['kaplumbik', 42, 46, 8]],
  perili: [['pusbaligi', 44, 48, 26], ['derinisik', 44, 48, 20], ['vatozcuk', 45, 48, 16], ['agucuk', 45, 48, 14], ['incicik', 45, 48, 12], ['yunuscuk', 45, 48, 12]],
  zirve: [['atcik', 48, 53, 22], ['yilancik', 48, 53, 20], ['balinacik', 49, 53, 16], ['yunuscuk', 49, 53, 16], ['incicik', 49, 53, 14], ['mercancik', 48, 53, 12]]
};

// v7: yeni su soyları
(function () {
  const ek = { kasaba: [['kagitgemi', 3, 6, 10]], cayir: [['kagitgemi', 4, 7, 8], ['istakozcuk', 5, 7, 6]], orman: [['kalamarcik', 8, 10, 6], ['kunduzcuk', 7, 10, 12]],
    liman: [['kalamarcik', 12, 17, 12], ['istakozcuk', 12, 17, 12], ['kagitgemi', 12, 16, 8], ['yuzgeccik', 14, 17, 6]], sahil: [['yuzgeccik', 15, 20, 10], ['kalamarcik', 15, 20, 10], ['istakozcuk', 15, 20, 8], ['sarmalcik', 16, 20, 5]],
    magara: [['sarmalcik', 19, 25, 14], ['kalamarcik', 20, 25, 8]], yayla: [['kagitgemi', 30, 38, 10], ['istakozcuk', 32, 38, 8]], karli: [['buzkupu', 32, 38, 22], ['yuzgeccik', 34, 38, 6]],
    simsek: [['akimcik', 38, 43, 14], ['yuzgeccik', 40, 43, 8]], bataklik: [['akimcik', 40, 46, 16], ['kunduzcuk', 40, 46, 12], ['kalamarcik', 42, 46, 8]], perili: [['kagitgemi', 44, 48, 12], ['kalamarcik', 45, 48, 10]],
    zirve: [['buzkupu', 48, 53, 12], ['sarmalcik', 48, 53, 10], ['yuzgeccik', 49, 53, 10], ['istakozcuk', 48, 53, 8]] };
  for (const k in ek) for (const v of ek[k]) if (TUR[v[0]]) SU_TABLO[k].push(v);
})();

// Suyu olmayan bölgelere gölet: çevresi yürünebilir düz zeminden seçilen dikdörtgen
const GOLET = { orman: [5, 3], perili: [4, 3], karli: [5, 3], simsek: [4, 3], zirve: [5, 3] };
const YURUNUR = new Set('.gPFKBCvuNGmIXdjz0_:~=@?'.split('')), OT_KARO = 'gGuz';
function goletKaz(k, gw, gh) {
  const h = HARITALAR[k]; if (!h) return;
  for (let y = 0; y < h.H; y++) for (let x = 0; x < h.W; x++) if (h.m[y][x] === 'W') return; // zaten suyu var
  const zemin = h.zemin, dolu = (x, y) => h.npc.some(n => n.x0 === x && n.y0 === y) || h.esya.some(e => e.x === x && e.y === y) || h.isinlar[x + ',' + y] || h.tetik.some(t => x >= t.alan[0] - 1 && x <= t.alan[2] + 1 && y >= t.alan[1] - 1 && y <= t.alan[3] + 1);
  let en = null;
  for (let y = 2; y + gh + 2 < h.H; y++) for (let x = 2; x + gw + 2 < h.W; x++) {
    let tamam = true;
    for (let yy = y - 1; yy <= y + gh && tamam; yy++) for (let xx = x - 1; xx <= x + gw && tamam; xx++) {
      const t = h.m[yy][xx], ic = yy >= y && yy < y + gh && xx >= x && xx < x + gw;
      if (ic ? !(t === zemin || OT_KARO.includes(t)) : !YURUNUR.has(t)) tamam = false;
      if (dolu(xx, yy)) tamam = false;
    }
    if (tamam) { let ot = 0; for (let yy = y; yy < y + gh; yy++) for (let xx = x; xx < x + gw; xx++) if (OT_KARO.includes(h.m[yy][xx])) ot++; const p = Math.abs(x + gw / 2 - h.W / 2) + Math.abs(y - h.H * .6) + ot * 1.5; if (!en || p < en.p) en = { x, y, p }; }
  }
  if (!en) return;
  for (let yy = en.y; yy < en.y + gh; yy++) for (let xx = en.x; xx < en.x + gw; xx++) h.m[yy][xx] = 'W';
  h.golet = [en.x, en.y, gw, gh];
}
for (const k in GOLET) for (const [gw, gh] of [GOLET[k], [4, 2], [3, 2]]) { goletKaz(k, gw, gh); if (HARITALAR[k].golet) break; }

// Çimen tablolarından yalnızca-su ottomonlarını çıkar; çimendeki amfibileri olta tablosuna da ekle
for (const k in HARITALAR) {
  const h = HARITALAR[k]; if (h.ic) continue;
  if (h.vahsi) {
    const amf = h.vahsi.filter(v => AMFIBI.has(soyKoku(v[0])));
    h.vahsi = h.vahsi.filter(v => !suYaratigi(v[0]));
    if (SU_TABLO[k]) for (const v of amf) { const kk = soyKoku(v[0]); if (!SU_TABLO[k].some(s => s[0] === kk)) SU_TABLO[k].push([kk, v[1], v[2], Math.max(4, v[3] >> 1)]); }
  }
  if (SU_TABLO[k]) h.suVahsi = SU_TABLO[k];
}
// Seviyeye uygun evrim aşaması (bazen bir alt aşama)
function suAsama(kok, lv) {
  const soy = SOYLAR[TUR[kok].soy];
  let a = 0; if (soy.ev[0] && lv >= soy.ev[0]) a = 1; if (soy.ev[1] && lv >= soy.ev[1]) a = 2;
  if (a > 0 && Math.random() < .3) a--;
  return soy.ids[Math.min(a, soy.ids.length - 1)];
}

// ----------------------------- Balıkçı ve olta -----------------------------
(function () {
  const n = HARITALAR.kasaba.npc.find(n => n.id === 'balikci'); if (!n) return;
  n.ad = 'Balıkçı Hasan Reis'; n.stil = { osm: 1, sac: '#d8d0c0', sacTip: 'kisa', ust: '#e8e0cc', alt: '#3a4a5a', sapka: '#3a5a8a', sapkaTip: 'kalpak', yelek: '#2a6a8a', kusak: '#c8402e', sakal: 1 };
  n.ozel = async () => {
    if (!O.bayrak.olta) {
      await say('Balıkçı Hasan Reis: Hoş geldin evlat! Bu sularda ne ottomonlar yaşar bilsen...');
      await say('Balıkçı Hasan Reis: Suda yaşayanlar karaya hiç çıkmaz; onları ancak oltayla tutabilirsin.');
      await say('Balıkçı Hasan Reis: Al, babamdan kalma bu oltayı sana veriyorum. Bereketli olsun!');
      O.bayrak.olta = 1; melodi([523, 659, 784, 1047], .12);
      await say('🎣 Olta aldın! Suya bakarken A tuşuna basarak balık tutabilirsin.');
      await say('Balıkçı Hasan Reis: Şamandıra suya batınca hemen A\'ya bas! Geç kalırsan kaçar.');
      kaydet(); return;
    }
    const s = ['Balıkçı Hasan Reis: Şamandıra dalınca çabuk ol! Su ottomonları sabırsızdır.',
      'Balıkçı Hasan Reis: Denizde yunuslar, göllerde denizatları... Her suyun kendi sakinleri var.',
      'Balıkçı Hasan Reis: Kurbağalar ve kaplumbağalar hem karada hem suda yaşar; onları çimende de görürsün.',
      'Balıkçı Hasan Reis: Sırtında ada taşıyan bir balina görmüşler... Ummanata derler ona.'];
    await say(s[Math.floor(Math.random() * s.length)]);
  };
})();

// ----------------------------- Balık tutma -----------------------------
let OLTA = null; // { x, y, t0, faz: 'at'|'bekle'|'isirdi'|'cek', ... }
async function baliktut(wx, wy) {
  const h = harita();
  if (!O.bayrak.olta) return say('Pırıl pırıl bir su. İçinde bir şeyler kıpırdıyor gibi... Bir oltan olsaydı!');
  if (!h.suVahsi) return say('Burada hiçbir şey oltaya gelmiyor gibi...');
  OLTA = { x: wx, y: wy, t0: performance.now(), faz: 'at' };
  bip(500, .08, 'triangle', .05); await bekle(450);
  OLTA.faz = 'bekle'; OLTA.t0 = performance.now();
  const bos = Math.random() < .15, sure = 1200 + Math.random() * 2600;
  // bekleme sırasında A'ya erken basmak oltayı çeker
  let erken = false;
  await new Promise(r => { const t = setTimeout(() => { aCoz = null; r(); }, sure); aCoz = () => { erken = true; clearTimeout(t); aCoz = null; r(); }; });
  if (erken) { OLTA = null; return say('Oltayı çok erken çektin... Hiçbir şey yok.', 1200); }
  if (bos) { OLTA = null; return say('Hiçbir şey vurmadı... Biraz daha sabır!', 1200); }
  OLTA.faz = 'isirdi'; OLTA.t0 = performance.now();
  bip(990, .06); bip(1320, .08, 'square', .05, .07);
  let yakaladi = false;
  await new Promise(r => { const t = setTimeout(() => { aCoz = null; r(); }, 750); aCoz = () => { yakaladi = true; clearTimeout(t); aCoz = null; r(); }; });
  if (!yakaladi) { OLTA = null; return say('Ah! Kaçtı... Şamandıra dalınca hemen A\'ya basmalısın.', 1400); }
  OLTA.faz = 'cek'; OLTA.t0 = performance.now(); bip(660, .1, 'square', .06); await bekle(380);
  OLTA = null;
  await say('Bir şey oltaya takıldı!', 900);
  const tab = h.suVahsi, top = tab.reduce((a, v) => a + v[3], 0);
  let r = Math.random() * top, sec = tab[0];
  for (const v of tab) { r -= v[3]; if (r < 0) { sec = v; break; } }
  const lv = rastgele(sec[1], sec[2]);
  await savas([yeniYaratik(suAsama(sec[0], lv), lv)], null, { arka: 'deniz' });
}
// Oltanın dünyada çizimi: ip, şamandıra, halkalar ve ünlem
function oltaCiz(x, px, py, now) {
  if (!OLTA) return;
  const bx = OLTA.x * 16 + 8 - (O.x * 16 - px), by = OLTA.y * 16 + 9 - (O.y * 16 - py);
  const [dx, dy] = YON[O.yon], elx = px + 8 + dx * 5, ely = py + 3 + dy * 3;
  const t = (now - OLTA.t0) / 1000;
  let sx = bx, sy = by;
  if (OLTA.faz === 'at') { const k = Math.min(1, t / .45); sx = elx + (bx - elx) * k; sy = ely + (by - ely) * k - Math.sin(k * Math.PI) * 14; }
  if (OLTA.faz === 'bekle') sy += Math.sin(t * 4) * .8;
  if (OLTA.faz === 'isirdi') sy += 2 + Math.sin(t * 40) * 1.2;
  if (OLTA.faz === 'cek') { const k = Math.min(1, t / .35); sx = bx + (elx - bx) * k; sy = by + (ely - by) * k - Math.sin(k * Math.PI) * 10; }
  // olta kamışı
  x.strokeStyle = '#6a4424'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(px + 8 + dx * 2, py + 8 + dy * 2); x.lineTo(elx + dx * 4, ely - 6 + dy * 4); x.stroke();
  // ip
  x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = .6; x.beginPath(); x.moveTo(elx + dx * 4, ely - 6 + dy * 4); x.quadraticCurveTo((elx + sx) / 2, Math.max(ely, sy) + 4, sx, sy - 1); x.stroke();
  if (OLTA.faz !== 'at' && OLTA.faz !== 'cek') { // halkalar
    for (let i = 0; i < 2; i++) { const rr = ((t * 6 + i * 3) % 6) + 2; x.globalAlpha = Math.max(0, .6 - rr / 10); x.strokeStyle = '#ffffff'; x.lineWidth = .7; x.beginPath(); x.ellipse(bx, by + 2, rr, rr * .45, 0, 0, Math.PI * 2); x.stroke(); }
    x.globalAlpha = 1;
  }
  // şamandıra
  elips(x, sx, sy, 2.2, 2.2, '#1a1a2a'); elips(x, sx, sy, 1.6, 1.6, '#ffffff'); x.fillStyle = '#e83a3a'; x.beginPath(); x.arc(sx, sy, 1.6, Math.PI, 0); x.fill();
  if (OLTA.faz === 'isirdi') {
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + t * 6; R(x, Math.round(bx + Math.cos(a) * 5), Math.round(by + 2 + Math.sin(a) * 2), 1, 1, '#e8f8ff'); }
    kutuCiz(x, px + 4, py - 17, 8, 10, 2, '#fff', '#222', 1); R(x, px + 7, py - 15, 2, 4, '#e03a3a'); R(x, px + 7, py - 10, 2, 1.5, '#e03a3a');
  }
}
