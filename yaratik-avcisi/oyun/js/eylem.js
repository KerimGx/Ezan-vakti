"use strict";
// =====================================================================
//  v8: Dünyada yapılabilecek yeni şeyler
//  • Gizli geçitler ve gizli bahçeler (nadir ottomonlar, sandık, meyve)
//  • Sandık açma, meyve toplama, ağaç sallama, saklı eşya arama
//  • Peşinden yürüyen ilk ottomon
//  • Bölge haritası ekranı
// =====================================================================

// ----------------------------- karolar -----------------------------
// '?' gizli geçit: o haritanın ağacı/duvarı gibi görünür ama içinden geçilir
const _kgV8 = karoGetir;
karoGetir = function (h, x, y, kare) {
  if (karoAl(h, x, y) === '?') { const t = h.m[y][x]; h.m[y][x] = h.gizliKaro || 'T'; const c = _kgV8(h, x, y, kare); h.m[y][x] = t; return c; }
  return _kgV8(h, x, y, kare);
};
function sandikCiz(g, acik) {
  elips(g, 8, 14.5, 7, 1.8, 'rgba(0,0,0,.3)');
  if (acik) {
    R(g, 2, 3, 12, 4, AHSAP[1]); R(g, 3, 4, 10, 2, '#1a0e08'); R(g, 2, 3, 12, 1, AHSAP[3]);
  }
  R(g, 2, 7, 12, 7, AHSAP[2]); R(g, 2, 7, 12, 1, AHSAP[4]); R(g, 2, 13, 12, 1, AHSAP[0]);
  for (const x of [2, 7, 12]) R(g, x, 7, 2, 7, ALTIN[1]);
  R(g, 2, 7, 12, 1, ALTIN[2]); R(g, 3, 8, 1, 5, ALTIN[2]);
  if (!acik) {
    elips(g, 8, 7, 6.5, 3.2, AHSAP[2]); elips(g, 8, 6.4, 6, 2.6, AHSAP[3]); R(g, 1.5, 6, 13, 2, AHSAP[1]);
    R(g, 7, 3.5, 2, 4, ALTIN[1]); R(g, 7, 3.5, 1, 4, ALTIN[2]);
    R(g, 6.5, 8, 3, 3, ALTIN[2]); R(g, 7.5, 9, 1, 1.5, '#2a1a0a');
  } else {
    R(g, 4, 6, 8, 2, '#ffe070'); R(g, 5, 5, 2, 1, '#fff8c0'); R(g, 9, 5, 1, 1, '#fff8c0');
  }
}
function caliCiz(g, meyveli, v) {
  elips(g, 8, 14.5, 7, 1.8, 'rgba(0,0,0,.28)');
  elips(g, 8, 10, 7.4, 5.4, '#1e5a2a'); elips(g, 8, 9.4, 6.6, 4.8, '#2f7e38'); elips(g, 6.4, 8, 3.8, 2.8, '#46a050');
  R(g, 4, 7, 1, 1, '#7cc86a'); R(g, 10, 6, 1, 1, '#7cc86a'); R(g, 12, 10, 1, 1, '#24682e');
  if (meyveli) {
    const renk = v % 3 === 0 ? ['#5a1a4a', '#9a3a7a'] : v % 3 === 1 ? ['#c81e3a', '#ff6a7a'] : ['#c8401a', '#ff9a4a'];
    for (const [x, y] of [[4, 9], [8, 7], [11, 9], [6, 11], [10, 12], [12, 7]]) { R(g, x, y, 2, 2, renk[0]); R(g, x, y, 1, 1, renk[1]); }
  }
}
const _kyV8 = karoYap;
karoYap = function (ch, z, m, v, kare) {
  if (ch === '[' || ch === '{' || ch === ']' || ch === '}') {
    const c = tuval(16, 16), g = c.getContext('2d'); zeminCiz(g, z, v);
    if (ch === '[' || ch === '{') sandikCiz(g, ch === '{'); else caliCiz(g, ch === ']', v);
    return c;
  }
  return _kyV8(ch, z, m, v, kare);
};

// ----------------------------- durum -----------------------------
const MEYVE_SURE = 480; // saniye: çalı yeniden meyve verir
const meyveTuru = (k, x, y) => ['dut', 'ahududu', 'alic', 'dut'][(x * 7 + y * 13 + k.length) % 4];
const sandikAnahtar = (k, x, y) => `sd_${k}_${x}_${y}`;
const meyveAnahtar = (k, x, y) => `mv_${k}_${x}_${y}`;
let DURUM_O = null;
function dunyaDurum() {
  if (!O) return;
  O.meyve = O.meyve || {};
  for (const k in HARITALAR) {
    const h = HARITALAR[k]; if (h.ic) continue;
    for (let y = 0; y < h.H; y++) for (let x = 0; x < h.W; x++) {
      const c = h.m[y][x];
      if (c === '[' || c === '{') h.m[y][x] = O.alinan[sandikAnahtar(k, x, y)] ? '{' : '[';
      else if (c === ']' || c === '}') { const t = O.meyve[meyveAnahtar(k, x, y)]; h.m[y][x] = t !== undefined && O.sure - t < MEYVE_SURE ? '}' : ']'; }
    }
  }
}
// gizli bahçenin içinde mi?
function gizliBahcede(h, x, y) { return (h.gizli || []).some(([x1, y1, x2, y2]) => x >= x1 && x <= x2 && y >= y1 && y <= y2); }

// ----------------------------- peşinden yürüyen ottomon -----------------------------
let TAKIP = null;
function takipSifirla() { TAKIP = O ? { x: O.x, y: O.y, px: O.x, py: O.y, harita: O.harita, sag: false } : null; }
function takipci() { if (!O || ayar.takip === false) return null; return O.takim.find(m => m.hp > 0) || null; }
const _guncelleV8 = guncelle;
guncelle = function (dt) {
  const once = hareket;
  _guncelleV8(dt);
  if (!once && hareket && O) {
    if (!TAKIP || TAKIP.harita !== O.harita) takipSifirla();
    TAKIP.px = TAKIP.x; TAKIP.py = TAKIP.y; TAKIP.x = O.x; TAKIP.y = O.y;
    if (TAKIP.x !== TAKIP.px) TAKIP.sag = TAKIP.x > TAKIP.px;
  }
};
const _haritaGirV8 = haritaGir;
haritaGir = async function (...a) { await _haritaGirV8(...a); takipSifirla(); dunyaDurum(); };

// ----------------------------- dünya çiziminde ek varlıklar -----------------------------
function ekVarliklar(varliklar, x, h, cx, cy, now) {
  if (DURUM_O !== O) { DURUM_O = O; dunyaDurum(); takipSifirla(); }
  // takipçi
  const m = takipci();
  if (m && TAKIP && !(typeof NAMAZ_GIZLE !== 'undefined' && NAMAZ_GIZLE) && TAKIP.harita === O.harita && !(TAKIP.x === O.x && TAKIP.y === O.y && TAKIP.px === O.x && TAKIP.py === O.y)) {
    const t = hareket ? hareket.t : 1;
    const fx = (TAKIP.px + (TAKIP.x - TAKIP.px) * t) * 16, fy = (TAKIP.py + (TAKIP.y - TAKIP.py) * t) * 16;
    if (!(Math.round(fx / 16) === O.x && Math.round(fy / 16) === O.y && !hareket)) {
      varliklar.push({ y: fy - .5, ax: fx + 8, ay: fy + 14, ciz: () => {
        const zz = hareket ? -Math.abs(Math.sin(t * Math.PI)) * 1.2 : Math.sin(now / 320) * .8;
        elips(x, fx - cx + 8, fy - cy + 14.5, 6.5, 2, 'rgba(0,0,0,.25)');
        const img = yaratikKucuk(m.tur), s = 26;
        x.save();
        if (TAKIP.sag) { x.translate(fx - cx + 8, 0); x.scale(-1, 1); x.drawImage(img, -s / 2, fy - cy - 10 + zz, s, s); }
        else x.drawImage(img, fx - cx + 8 - s / 2, fy - cy - 10 + zz, s, s);
        x.restore();
        if (TAKIP.kalp && now - TAKIP.kalp < 1400) { const k = (now - TAKIP.kalp) / 1400; x.globalAlpha = 1 - k; kalpCiz(x, fx - cx + 8, fy - cy - 14 - k * 10); x.globalAlpha = 1; }
      } });
    }
  }
  // saklı eşyaların parıltısı ve gizli geçitlerde kıpırdayan yapraklar
  const x0 = Math.floor(cx / 16) - 1, y0 = Math.floor(cy / 16) - 1;
  for (const e of h.gizliEsya || []) {
    if (O.alinan[e.id] || e.x < x0 || e.x > x0 + 14 || e.y < y0 || e.y > y0 + 14) continue;
    const f = ((now + e.x * 400 + e.y * 170) % 2600) / 2600;
    if (f < .22) varliklar.push({ y: e.y * 16 + 20, ax: e.x * 16 + 8, ay: e.y * 16 + 12, ciz: () => { const a = Math.sin(f / .22 * Math.PI); x.globalAlpha = a; yildizCiz(x, e.x * 16 - cx + 8 + (e.x % 3 - 1) * 3, e.y * 16 - cy + 6, 2 + a * 1.5, '#fffbe0'); x.globalAlpha = 1; } });
  }
  for (let y = y0; y <= y0 + 14; y++) for (let xx = x0; xx <= x0 + 14; xx++) {
    if (karoAl(h, xx, y) !== '?') continue;
    const f = ((now + xx * 731 + y * 211) % 4200) / 4200;
    if (f < .3) varliklar.push({ y: y * 16 + 18, ax: xx * 16 + 8, ay: y * 16 + 15, ciz: () => { const k = f / .3; x.globalAlpha = Math.sin(k * Math.PI) * .9; R(x, xx * 16 - cx + 4 + k * 6, y * 16 - cy + 2 + k * 10, 2, 1, '#9ee08a'); R(x, xx * 16 - cx + 11 - k * 4, y * 16 - cy + 5 + k * 8, 1, 1, '#c8f0a0'); x.globalAlpha = 1; } });
  }
  // ağaç sallama yaprakları
  if (SALLA && now - SALLA.t0 < 900) {
    const k = (now - SALLA.t0) / 900;
    varliklar.push({ y: SALLA.y * 16 + 30, ax: SALLA.x * 16 + 8, ay: SALLA.y * 16 + 15, ciz: () => {
      for (let i = 0; i < 7; i++) {
        const lx = SALLA.x * 16 - cx + 8 + Math.sin(i * 2.1 + k * 6) * (5 + i), ly = SALLA.y * 16 - cy + 2 + k * (14 + i * 3);
        x.globalAlpha = 1 - k; R(x, lx, ly, 2, 1, i % 2 ? '#5aae46' : '#9ee08a'); x.globalAlpha = 1;
      }
    } });
  }
}
function yildizCiz(x, cx, cy, r, renk) { x.fillStyle = renk; x.fillRect(cx - .5, cy - r, 1, r * 2); x.fillRect(cx - r, cy - .5, r * 2, 1); x.fillRect(cx - 1, cy - 1, 2, 2); }
function kalpCiz(x, cx, cy) { const p = [[-2, 0], [-1, -1], [1, -1], [2, 0]]; R(x, cx - 3, cy - 1, 2, 2, '#ff5a7a'); R(x, cx + 1, cy - 1, 2, 2, '#ff5a7a'); R(x, cx - 3, cy, 6, 2, '#ff5a7a'); R(x, cx - 2, cy + 2, 4, 1, '#ff5a7a'); R(x, cx - 1, cy + 3, 2, 1, '#ff5a7a'); R(x, cx - 2, cy - 1, 1, 1, '#ffd0d8'); }

// ----------------------------- etkileşimler -----------------------------
let SALLA = null;
const SALLANAN = {};
const AGAC_KARO = 'Tnt';
async function sandikAc(h, x, y) {
  const k = sandikAnahtar(O.harita, x, y);
  if (O.alinan[k]) return say('Sandık boş. Biri çoktan açmış... sen!');
  const ilerleme = O.rozet.length, gizli = gizliBahcede(h, x, y);
  const havuz = gizli ? ['hiper', 'ultraKure', 'canlandir', 'ahududu'] : ilerleme < 2 ? ['iksir', 'kure', 'superKure', 'dut'] : ilerleme < 5 ? ['super', 'superKure', 'sifaOtu', 'ahududu'] : ['hiper', 'ultraKure', 'super', 'canlandir'];
  const r = tohum(x * 97 + y * 31 + O.harita.length * 7);
  const esya = havuz[Math.floor(r() * havuz.length)], adet = gizli ? 2 + Math.floor(r() * 2) : 1 + Math.floor(r() * 2);
  const para = (gizli ? 600 : 150) + ilerleme * 80;
  O.alinan[k] = 1; h.m[y][x] = "{";
  bip(400, .08, 'triangle', .06); bip(620, .1, 'triangle', .06, .1); melodi([784, 988, 1319, 1568], .1);
  O.canta[esya] = (O.canta[esya] || 0) + adet; O.para += para;
  await say(`Sandığın kapağını kaldırdın... ${adet} adet ${ESYA[esya].ad} ve ${para} akçe buldun!`);
  kaydet();
}
async function meyveTopla(h, x, y) {
  const k = meyveAnahtar(O.harita, x, y), tur = meyveTuru(O.harita, x, y), adet = 1 + ((x + y + O.sure) % 3 === 0 ? 1 : 0);
  O.meyve = O.meyve || {}; O.meyve[k] = O.sure; h.m[y][x] = '}';
  O.canta[tur] = (O.canta[tur] || 0) + adet; melodi([988, 1175], .09);
  await say(`Çalıdan ${adet} ${ESYA[tur].ad} topladın! (${ESYA[tur].ac})`);
  kaydet();
}
async function agacSalla(h, x, y) {
  const k = O.harita + ',' + x + ',' + y;
  const tekrar = SALLANAN[k] !== undefined && O.sure - SALLANAN[k] < 240;
  if (!tekrar) SALLANAN[k] = O.sure;
  SALLA = { x, y, t0: performance.now() }; bip(180, .12, 'sawtooth', .03); bip(140, .14, 'sawtooth', .03, .08);
  await bekle(500);
  if (tekrar) return say('Bu ağacı az önce salladın. Yaprakları hâlâ titriyor.');
  const r = Math.random(), vahsi = (h.vahsi || []).filter(v => TUR[v[0]]);
  if (r < .32 || h.ic) return say('Yapraklar hışırdadı ama hiçbir şey düşmedi.');
  if (r < .62) { const tur = ['dut', 'ahududu', 'alic'][Math.floor(Math.random() * 3)]; O.canta[tur] = (O.canta[tur] || 0) + 1; melodi([988, 1175]); kaydet(); return say(`Dalların arasından bir ${ESYA[tur].ad} düştü!`); }
  if (r < .72) { const p = 40 + Math.floor(Math.random() * 120); O.para += p; melodi([1175, 1568]); kaydet(); return say(`Ağaçtan bir kese düştü! İçinde ${p} akçe var.`); }
  if (!vahsi.length || !O.takim.some(m => m.hp > 0)) return say('Tepeden bir kuş havalandı.');
  const agacta = vahsi.filter(v => ['ruzgar', 'bitki', 'zehir', 'normal', 'elektrik', 'karanlik'].includes(TUR[v[0]].tip));
  const sec = (agacta.length ? agacta : vahsi)[Math.floor(Math.random() * (agacta.length || vahsi.length))];
  await say(`Ağaçtan bir ottomon düştü!`);
  await savas([yeniYaratik(sec[0], rastgele(sec[1], sec[2]))], null);
}
async function gizliEsyaBul(h, e) {
  O.alinan[e.id] = 1; O.canta[e.esya] = (O.canta[e.esya] || 0) + e.adet;
  melodi([784, 988, 1319, 1568], .09);
  await say(`Dibinde bir şey parlıyordu... ${e.adet > 1 ? e.adet + ' adet ' : ''}${ESYA[e.esya].ad} buldun!`);
  kaydet();
}
const TAKIP_SOZ = ['{a} sana sevgiyle bakıyor.', '{a} mutlu mutlu etrafında dönüyor!', '{a} yorulmuş gibi ama seninle yürümekten memnun.', '{a} bir şey koklamaya çalışıyor.', '{a} başını sana sürtüyor.', '{a} uzaktaki bir sesi dinliyor.'];
const _etkilesimV8 = etkilesim;
etkilesim = function () {
  const [dx, dy] = YON[O.yon], x = O.x + dx, y = O.y + dy, h = harita();
  const m = takipci();
  if (m && TAKIP && !(typeof NAMAZ_GIZLE !== 'undefined' && NAMAZ_GIZLE) && TAKIP.harita === O.harita && TAKIP.x === x && TAKIP.y === y && !npcBul(h, x, y)) {
    TAKIP.kalp = performance.now(); bip(880, .06); bip(1175, .08, 'square', .05, .07);
    const oran = m.hp / stat(m).hp, s = oran < .3 ? '{a} çok yorgun görünüyor... Bir şifahaneye uğrasan iyi olur.' : TAKIP_SOZ[Math.floor(Math.random() * TAKIP_SOZ.length)];
    return void olay(() => say(s.replace('{a}', ad(m))));
  }
  if (npcBul(h, x, y) || esyaBul(h, x, y)) return _etkilesimV8();
  const t = karoAl(h, x, y);
  if (t === '[' || t === '{') return void olay(() => sandikAc(h, x, y));
  if (t === ']') return void olay(() => meyveTopla(h, x, y));
  if (t === '}') return void olay(() => say('Çalıda henüz yeni meyve yok. Biraz sonra yeniden uğra.'));
  const gz = (h.gizliEsya || []).find(e => e.x === x && e.y === y && !O.alinan[e.id]);
  if (gz) return void olay(() => gizliEsyaBul(h, gz));
  if (!h.ic && AGAC_KARO.includes(t) && x > 0 && y > 0 && x < h.W - 1 && y < h.H - 1) return void olay(() => agacSalla(h, x, y));
  if (t === 'R') return void olay(() => say('Yosun tutmuş bir kaya. Dibinde bir şey yok gibi.'));
  if (t === '?') return;
  return _etkilesimV8();
};
// Gizli geçit, gizli bahçe karşılaşmaları
async function gizliKarsilasma() {
  const h = harita(), v = (h.vahsi || []).filter(x => TUR[x[0]]);
  const s = v[Math.floor(Math.random() * v.length)], T = TUR[s[0]], soy = SOYLAR[T.soy];
  const id = soy.ids[Math.min(soy.ids.length - 1, T.asama)] || s[0];
  await say('Gizli bahçenin uzun otları arasında nadir bir ottomon belirdi!');
  await savas([yeniYaratik(id, Math.min(100, s[2] + 3 + Math.floor(Math.random() * 4)))], null);
}
const _vardiV8 = vardi;
vardi = function () {
  const h = harita(), t = karoAl(h, O.x, O.y);
  if (t === '?' && !O.bayrak['gizli_' + O.harita]) {
    O.bayrak['gizli_' + O.harita] = 1;
    return void olay(async () => { melodi([659, 880, 1175, 1568], .11); flasDunya('#c8ffb0', 300); await say('Sık dalların arasından geçtin... Gizli bir bahçe buldun! 🌿'); kaydet(); });
  }
  if (gizliBahcede(h, O.x, O.y) && OTLUK.includes(t)) { if (h.vahsi && h.vahsi.length && Math.random() < .14) olay(gizliKarsilasma); return; }
  return _vardiV8();
};

// ----------------------------- harita ekranı -----------------------------
const MINI_RENK = {
  '.': '#7cc45c', g: '#3f9a3a', G: '#8ac8d8', u: '#6e5446', z: '#5e7a3a', P: '#e0c890', '0': '#d6c8aa', K: '#efd9a0', C: '#8a7868', v: '#7a4e42', N: '#f2f7fc', m: '#e6e0ee', d: '#b8ae9e', j: '#6e7e54',
  W: '#3c8ad4', s: '#3e6a56', L: '#ff6a1a', I: '#c4e6f6', B: '#b88250', T: '#1f5a30', n: '#2a5a48', t: '#4a3a3a', x: '#726c62', U: '#6e6488', V: '#2a1c1a', c: '#3a2e28',
  F: '#ff8aa0', R: '#8a8a98', S: '#c8955a', Q: '#7ad0ff', '[': '#ffd040', '{': '#a87838', ']': '#d83a5a', '}': '#2f7e38', Y: '#4a9a4a', e: '#ffe89a', Z: '#9a96aa', k: '#7ae8f8', p: '#f4f0fa', O: '#7a4aa8', q: '#a8a2b8', X: '#0c0808', f: '#c8bea4', w: '#f2e8d4'
};
function miniHarita(h) {
  const k = 4, c = tuval(h.W * k, h.H * k), g = c.getContext('2d');
  for (let y = 0; y < h.H; y++) for (let x = 0; x < h.W; x++) {
    let t = h.m[y][x];
    if (t === '?') t = h.gizliKaro || 'T';
    if (!h.ic && gizliBahcede(h, x, y) && !O.bayrak['gizli_' + O.harita]) t = h.gizliKaro || 'T';
    let renk = MINI_RENK[t] || (typeof BOYA !== 'undefined' && BOYA[t]) || (CATI[t]) || (KAPI.includes(t) ? '#ffd040' : '#8a7a6a');
    if (CATI[t]) renk = CATI[t];
    if (KAPI.includes(t)) renk = '#5a3a1a';
    R(g, x * k, y * k, k, k, renk);
    if ('TntxUVc'.includes(t)) R(g, x * k, y * k + k - 1, k, 1, 'rgba(0,0,0,.25)');
  }
  for (const n of h.npc) if (gorunur(n) && n.egitmen && !O.yenilen[n.id]) { R(g, n.x * k, n.y * k, k, k, '#e8443a'); }
  R(g, O.x * k - 1, O.y * k - 1, k + 2, k + 2, '#ffffff'); R(g, O.x * k, O.y * k, k, k, '#3a6aff');
  return c.toDataURL();
}
async function haritaEkrani() {
  const h = harita();
  const ad2 = h.ic ? `${h.ad} (${HARITALAR[h.dis] ? HARITALAR[h.dis].ad : ''})` : h.ad;
  const yonler = h.ic ? '' : ['kuzey', 'guney', 'bati', 'dogu'].filter(y => h[y]).map(y => `${{ kuzey: '⬆️ Kuzey', guney: '⬇️ Güney', bati: '⬅️ Batı', dogu: '➡️ Doğu' }[y]}: ${HARITALAR[h[y]].ad}`).join('<br>');
  const sandik = h.ic ? 0 : h.m.flat().filter(c => c === '[').length;
  const gz = !h.ic && h.gizli && h.gizli.length ? (O.bayrak['gizli_' + O.harita] ? '🌿 Gizli bahçeyi buldun.' : '🌿 Bu bölgede bir gizli bahçe var... Ağaçların arasına bak!') : '';
  await bilgi(`🗺️ ${ad2}`, `<div style="text-align:center"><img src="${miniHarita(h)}" style="width:100%;max-height:min(250px,46vh);object-fit:contain;image-rendering:pixelated;border:3px solid #5a3a1a;border-radius:6px;background:#222"></div>
    <div style="font-size:12px;margin-top:4px;line-height:1.45">🔵 Sen · 🔴 Yenilmemiş eğitmen · 🟨 Sandık${sandik ? ` (${sandik})` : ''}<br>${yonler}${gz ? '<br>' + gz : ''}</div>`);
}
// ---- Köylü istekleri: her bölgede bir sakin belirli türden bir ottomon görmek ister ----
const ISTEK_SOZ = {
  ates: 'Ocağım söndü, bir türlü yakamıyorum. Bana bir Ateş ottomonu gösterir misin?',
  su: 'Kuyumuz kurudu sanki... Bir Su ottomonu görsem içim ferahlardı.',
  bitki: 'Bahçemdeki fideler büyümüyor. Bir Bitki ottomonu getirsen, ona danışsam!',
  ruzgar: 'Değirmenim dönmüyor! Bir Rüzgâr ottomonu üflese ne güzel olur.',
  tas: 'Evimin duvarı çatladı. Bir Taş ottomonu taşlardan anlar derler.',
  elektrik: 'Fenerim yanmıyor... Bir Elektrik ottomonu görmeyi çok isterim.',
  buz: 'Bu sıcakta bir Buz ottomonunun serinliğini hissetmek isterdim.',
  hayalet: 'Geceleri tavan arasından sesler geliyor. Bir Hayalet ottomonu bana durumu anlatabilir mi?',
  karanlik: 'Karanlıktan korkuyorum. Bir Karanlık ottomonu görsem belki alışırım.',
  zehir: 'Bahçeme zararlılar dadandı. Bir Zehir ottomonu onları kaçırır mı dersin?',
  celik: 'Kılıcım paslandı. Bir Çelik ottomonuna bakıp ilham almak istiyorum.',
  peri: 'Torunuma peri masalı anlatıyorum. Gerçek bir Peri ottomonu görse ne sevinir!',
  psisik: 'Rüyalarımda hep aynı şeyi görüyorum. Bir Psişik ottomonu bunu çözebilir mi?',
  ejder: 'Dedem bir ejder gördüğünü söylerdi. Bana bir Ejder ottomonu gösterebilir misin?',
  normal: 'Ben sade şeyleri severim. Bana sıradan, sevimli bir Normal ottomon göster!'
};
(function istekKur() {
  const tipler = Object.keys(ISTEK_SOZ).filter(t => TIP[t]);
  const odul = [['superKure', 3], ['super', 2], ['ultraKure', 2], ['canlandir', 1], ['hiper', 2]];
  Object.keys(HARITALAR).forEach((k, i) => {
    const h = HARITALAR[k]; if (h.ic) return;
    const n = h.npc.find(n => n.id === `sakin_${k}_0`); if (!n) return;
    const tip = tipler[(i * 5 + k.length) % tipler.length], [esya, adet] = odul[i % odul.length];
    n.istek = tip;
    n.ozel = async () => {
      const bay = 'istek_' + k;
      if (O.bayrak[bay]) return say(`Gösterdiğin ${TIP[tip].ad} ottomonunu hiç unutmayacağım. Sağ ol, ${O.isim}!`);
      const m = O.takim.find(m => m.hp > 0 && (TUR[m.tur].tip === tip));
      if (!m) return say(ISTEK_SOZ[tip] + ` (Takımında ${TIP[tip].ad} türünden bir ottomonla tekrar gel.)`);
      await say(`Aaa, ${ad(m)}! Tam da görmek istediğim gibi bir ${TIP[tip].ad} ottomonu!`);
      O.bayrak[bay] = 1; const para = 300 + O.rozet.length * 120;
      O.canta[esya] = (O.canta[esya] || 0) + adet; O.para += para; melodi([784, 988, 1175, 1568], .1);
      await say(`Teşekkür olarak ${adet} ${ESYA[esya].ad} ve ${para} akçe aldın!`);
      kaydet();
    };
  });
})();
// ---- Gün döngüsü: cihaz saatine göre akşam kızıllığı ve gece karanlığı (fenerli) ----
function gunEvresi(saat) {
  // 0: gündüz, >0: akşam/gece yoğunluğu; tur: 'aksam' | 'gece' | 'safak'
  if (saat >= 7 && saat < 17.5) return null;
  if (saat >= 17.5 && saat < 19.5) return { tur: 'aksam', k: (saat - 17.5) / 2 };
  if (saat >= 19.5 && saat < 21) return { tur: 'gece', k: .35 + (saat - 19.5) / 1.5 * .65 };
  if (saat >= 21 || saat < 5) return { tur: 'gece', k: 1 };
  if (saat >= 5 && saat < 6) return { tur: 'gece', k: 1 - (saat - 5) * .6 };
  return { tur: 'safak', k: 1 - (saat - 6) };
}
let GUN_TEST = null;
const _dunyaCizV8 = dunyaCiz;
dunyaCiz = function (now) {
  _dunyaCizV8(now);
  if (ayar.gun === false || !O) return;
  const h = harita(); if (h.ic || h.ortam === 'gece' || h.ortam === 'karanlik' || h.heryer) return;
  const d = new Date(), e = gunEvresi(GUN_TEST !== null ? GUN_TEST : d.getHours() + d.getMinutes() / 60); if (!e) return;
  const x = b; x.save();
  if (e.tur === 'aksam' || e.tur === 'safak') {
    x.globalCompositeOperation = 'soft-light'; x.fillStyle = e.tur === 'aksam' ? '#ff7a30' : '#ffb0c8'; x.globalAlpha = .55 * e.k + .15; x.fillRect(-OX, -OY, LW, LH);
    x.globalCompositeOperation = 'multiply'; x.globalAlpha = .25 + .4 * e.k; x.fillStyle = e.tur === 'aksam' ? '#ffb070' : '#e8c0e0'; x.fillRect(-OX, -OY, LW, LH);
  } else {
    const k = e.k, px = O.x * 16 + 8 - kamera.x + (hareket ? hareket.dx * 16 * hareket.t : 0), py = O.y * 16 + 8 - kamera.y + (hareket ? hareket.dy * 16 * hareket.t : 0);
    x.globalCompositeOperation = 'multiply'; x.globalAlpha = 1;
    const gr = x.createRadialGradient(px, py, 10, px, py, 120);
    gr.addColorStop(0, `rgba(255,236,190,1)`); gr.addColorStop(.35, `rgba(${Math.round(255 - 170 * k)},${Math.round(255 - 150 * k)},${Math.round(255 - 80 * k)},1)`);
    gr.addColorStop(1, `rgba(${Math.round(255 - 205 * k)},${Math.round(255 - 190 * k)},${Math.round(255 - 120 * k)},1)`);
    x.fillStyle = gr; x.fillRect(-OX, -OY, LW, LH);
    // yıldız gibi parıldayan ateşböcekleri
    x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 7; i++) {
      const t = now / 1000 + i * 1.7, fx = (i * 53 + Math.sin(t * .6 + i) * 22 + 400) % 192, fy = (i * 37 + Math.cos(t * .5 + i * 2) * 18 + 400) % 192;
      x.globalAlpha = k * (.35 + .35 * Math.sin(t * 3 + i)); x.fillStyle = '#d8ff8a'; x.fillRect(Math.round(fx), Math.round(fy), 1, 1);
      x.globalAlpha *= .4; x.fillRect(Math.round(fx) - 1, Math.round(fy), 3, 1); x.fillRect(Math.round(fx), Math.round(fy) - 1, 1, 3);
    }
  }
  x.restore();
};
