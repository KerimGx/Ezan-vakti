"use strict";
// =====================================================================
//  OTTOMON DİYARI: KRİSTAL EFSANESİ — oyun motoru
// =====================================================================
const $ = id => document.getElementById(id);
const bekle = ms => new Promise(r => setTimeout(r, ms));
const rastgele = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const KAYIT = 'yaratikDiyari_kayit_v2', AYAR = 'yaratikDiyari_ayar';

let O = null, S = null, E = null, HK = null;
let durum = 'baslik', kilit = false, hareket = null, adimSay = 0, perdeA = 0, banner = null, carpmaSes = 0, flasD = null;
let ayar = Object.assign({ muzik: true, ses: true }, (() => { try { return JSON.parse(localStorage.getItem(AYAR)) || {}; } catch (e) { return {}; } })());
const varsayilan = () => ({ v8: 1, isim: 'Kaşif', harita: 'kasaba', x: 10 + HARITA_OFS.kasaba[0], y: 12 + HARITA_OFS.kasaba[1], yon: 'sol', takim: [], kutu: [], canta: { kure: 0, iksir: 0 }, para: 1000, yenilen: {}, bayrak: {}, gorulen: {}, yakalanan: {}, alinan: {}, rozet: [], sonSifa: { harita: 'kasaba', x: 3 + HARITA_OFS.kasaba[0], y: 5 + HARITA_OFS.kasaba[1] }, baslangic: null, sure: 0 });
const harita = () => HARITALAR[O.harita];
const ETIKET = {
};

// ------------------------------ OTTOMON -----------------------------
const gerekenTP = lv => Math.floor(4 * lv ** 3 / 5);
// --- Soy Değeri (IV), Emek Puanı (EV) ve Mizaç (Nature) ---
const STAT4 = ['hp', 'atk', 'def', 'spd'];
const STAT_KISA = { hp: 'Can', atk: 'Saldırı', def: 'Savunma', spd: 'Hız' };
const MIZAC = {
  gozupek: { ad: 'Gözüpek', art: 'atk', az: 'def' }, inatci: { ad: 'İnatçı', art: 'atk', az: 'spd' },
  sabirli: { ad: 'Sabırlı', art: 'def', az: 'atk' }, temkinli: { ad: 'Temkinli', art: 'def', az: 'spd' },
  cevik: { ad: 'Çevik', art: 'spd', az: 'atk' }, aceleci: { ad: 'Aceleci', art: 'spd', az: 'def' },
  yigit: { ad: 'Yiğit', art: 'atk', az: 'atk' }, uysal: { ad: 'Uysal', art: 'def', az: 'def' }, haylaz: { ad: 'Haylaz', art: 'spd', az: 'spd' },
  hirsli: { ad: 'Hırslı', art: 'atk', az: 'def' }, sakin: { ad: 'Sakin', art: 'def', az: 'atk' }, telasli: { ad: 'Telaşlı', art: 'spd', az: 'def' }
};
const MIZAC_IDS = Object.keys(MIZAC);
function soyVer(m) {
  if (!m.iv) { m.iv = {}; for (const k of STAT4) m.iv[k] = Math.floor(Math.random() * 32); }
  if (!m.ev) m.ev = { hp: 0, atk: 0, def: 0, spd: 0 };
  if (!m.mizac || !MIZAC[m.mizac]) m.mizac = MIZAC_IDS[Math.floor(Math.random() * MIZAC_IDS.length)];
  return m;
}
function stat(m) {
  if (!m.iv || !m.ev || !m.mizac) soyVer(m);
  const b = TUR[m.tur].b, iv = m.iv, ev = m.ev, mz = MIZAC[m.mizac];
  const ham = (v, k) => Math.floor((v * 2 + iv[k] + Math.floor(ev[k] / 4)) * m.lv / 100);
  const f = (v, k) => { let x = ham(v, k) + 5; if (mz.art !== mz.az) { if (mz.art === k) x = Math.floor(x * 1.1); if (mz.az === k) x = Math.floor(x * .9); } return x; };
  return { hp: ham(b[0], 'hp') + m.lv + 10, atk: f(b[1], 'atk'), def: f(b[2], 'def'), spd: f(b[3], 'spd') };
}
// Yenilen ottomonun en güçlü yanından Emek Puanı kazanılır
function emekVer(m, d) {
  soyVer(m); const T = TUR[d.tur], en = T.b.indexOf(Math.max(...T.b)), k = STAT4[en];
  const miktar = T.tek ? 3 : T.asama;
  const top = STAT4.reduce((a, s) => a + m.ev[s], 0), ek = Math.max(0, Math.min(miktar, 252 - m.ev[k], 510 - top));
  if (!ek) return;
  const eskiMax = stat(m).hp; m.ev[k] += ek; if (k === 'hp' && m.hp > 0) m.hp += stat(m).hp - eskiMax;
}
function soyYorumu(m) {
  const t = STAT4.reduce((a, k) => a + m.iv[k], 0);
  return t >= 110 ? 'Kusursuz bir soy! ✨' : t >= 90 ? 'Çok güçlü bir soy' : t >= 62 ? 'İyi bir soy' : t >= 40 ? 'Ortalama bir soy' : 'Zayıf ama gayretli';
}
function yeniYaratik(tur, lv) {
  const m = { tur, lv, xp: gerekenTP(lv), hamleler: [], durum: null };
  soyVer(m);
  const liste = OGRENME[TUR[tur].og].filter(h => h[0] <= lv).map(h => h[1]);
  const essiz = [...new Set(liste)], vur = essiz.filter(h => HAMLE[h].guc), dur = essiz.filter(h => !HAMLE[h].guc);
  // en az 3 saldırı hamlesi (varsa), en yeni öğrenilenler öncelikli
  const sec = [...vur.slice(-3), ...dur.slice(-1)]; for (const h of essiz.slice().reverse()) if (sec.length < 4 && !sec.includes(h)) sec.push(h);
  m.hamleler = essiz.filter(h => sec.includes(h)).slice(-4);
  m.hp = stat(m).hp; return m;
}
const ad = m => TUR[m.tur].ad;
const tipEtiket = t => `<span class="etk" style="background:${TIP[t].renk}">${TIP[t].ad}</span>`;
function iyilestir() { for (const m of O.takim) { m.hp = stat(m).hp; m.durum = null; } }
async function yaratikVer(m) {
  O.gorulen[m.tur] = 1; O.yakalanan[m.tur] = 1;
  melodi([523, 659, 784, 1047], .12);
  if (O.takim.length < 6) { O.takim.push(m); await say(`${ad(m)} takımına katıldı!`); }
  else { O.kutu.push(m); await say(`${ad(m)} Şifahane\'deki Emanet Sandığı\'na gönderildi.`); }
}

// ------------------------------ SES EFEKTİ ----------------------------
let AC = null;
function sesBaslat() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); MUZIK.baslat(AC); MUZIK.sesAyari(ayar.muzik); } catch (e) { } }
  if (AC && AC.state === 'suspended') AC.resume();
}
function bip(f = 660, sure = .06, tip = 'square', hacim = .05, gecikme = 0) {
  if (!AC || !ayar.ses) return;
  const t = AC.currentTime + gecikme, o = AC.createOscillator(), g = AC.createGain();
  o.type = tip; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(hacim, t); g.gain.exponentialRampToValueAtTime(.0001, t + sure);
  o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + sure + .02);
}
const melodi = (notalar, ara = .12) => notalar.forEach((n, i) => bip(n, ara * .9, 'square', .05, i * ara));

// ------------------------------ ARAYÜZ -------------------------------
const cv = $('c'), g = cv.getContext('2d');
// İki tampon: dünya 1× (hızlı), savaş/evrim/başlık 2× (ottomonlar ayrıntılı). Koordinatlar her ikisinde 192'lik.
const buf1 = tuval(192, 192), b1 = buf1.getContext('2d'), buf2 = tuval(384, 384), b2 = buf2.getContext('2d'); b2.setTransform(2, 0, 0, 2, 0, 0);
let buf = buf2, b = b2;
// v17: tam ekran — mantıksal tuval ekranın oranında genişler (kısa kenar 192). Oyun kodu yine 192'lik
// "kare" koordinatlarıyla çizer; kare ekranda (OX, OY) kadar kaydırılır, artan alanı dünya ve savaş doldurur.
let OX = 0, OY = 0, LW = 192, LH = 192, OYd = 0, OYs = 0, HUD_OY = 0;
// v17.1: görüş alanı — dünyada kamera biraz yakın (Z), savaş ve diğer ekranlar Z=1.
// RLW/RLH gerçek mantıksal ekran; LW/LH/OX/OY o anki görünümün "kare" koordinatındaki genişliği ve kenar payları.
let RLW = 192, RLH = 192, RX = 0, ZOOM = 1;
const DUNYA_ZOOM = 1.28;
// tüm görünür alanı ve 192'lik kareyi birlikte kapsayan dikdörtgen (tam ekran dolgular için)
function TR() { const x0 = Math.min(0, -OX), y0 = Math.min(0, -OY); return [x0, y0, Math.max(192, 192 + OX) - x0, Math.max(192, LH - OY) - y0]; }
function gorunum(mod) {
  ZOOM = mod === 'dunya' ? DUNYA_ZOOM : 1;
  LW = RLW / ZOOM; LH = RLH / ZOOM; OX = (LW - 192) / 2;
  OY = mod === 'savas' ? OYs : (LH - 192) / 2; HUD_OY = OY;
}
for (const [cx, k] of [[b1, 1], [b2, 2], [g, 4]]) {
  const st = cx.setTransform.bind(cx); cx._st = st;
  cx.setTransform = function (a, b_, c, d, e, f) { if (typeof a === 'object') return st(a); const z = ZOOM, oy = cx === g ? HUD_OY : OY; return st(a * z, b_ * z, c * z, d * z, (e + k * OX) * z, (f + k * oy) * z); };
}
function boyutla() {
  const el = $('ekran'), w = Math.max(1, el.clientWidth), h = Math.max(1, el.clientHeight);
  if (w < h) { LW = 192; LH = Math.round(192 * h / w); OX = 0; OYd = Math.round((LH - 192) / 2); OYs = Math.round((LH - 192) * .2); }
  else { LH = 192; LW = Math.round(192 * w / h); OX = Math.round((LW - 192) / 2); OYd = OYs = 0; }
  RLW = LW; RLH = LH; RX = OX; ZOOM = 1; OY = OYd; HUD_OY = OY;
  if (cv.width !== LW * 4 || cv.height !== LH * 4) { cv.width = LW * 4; cv.height = LH * 4; }
  buf2.width = LW * 2; buf2.height = LH * 2; buf1.width = LW; buf1.height = LH;
  document.documentElement.style.setProperty('--kareY', (OYs + 192) / LH * h + 'px');
  document.documentElement.style.setProperty('--yan', OX / LW * w + 'px');
  if (typeof savas25Sifirla === 'function') savas25Sifirla();
}
addEventListener('resize', () => boyutla());
addEventListener('orientationchange', () => setTimeout(boyutla, 120));
function kucukResim(t) { return typeof yaratikKucuk === 'function' ? yaratikKucuk(t) : yaratikResmi(t); }
function tamponSec() { const az = durum === 'hikaye'; buf = az ? buf1 : buf2; b = az ? b1 : b2; } // v10: dünya da 2× (karakter ve bina ayrıntısı)
let aCoz = null, aktifMenu = null;
const tus = { yukari: 0, asagi: 0, sol: 0, sag: 0, B: 0 };
let JOY_KOS = false, ADIM_ARTIK = 0; // v14: joystick ile koşu, adımlar arası akıcı geçiş
function tusSifirla() { for (const k in tus) tus[k] = 0; document.querySelectorAll('.bas').forEach(e => e.classList.remove('bas')); }
function dialogKapat() { $('dialog').style.display = 'none'; }
const kisiAdi = t => t.replace(/\{isim\}/g, O ? O.isim : '');
// Savaşta yazı kutuları ekranın altındaki kontrol alanına iner; ottomonlar hiç örtülmez
function yerlestir(el) { const sv = durum === 'savas'; $('app').classList.toggle('savasta', sv); const hedef = sv ? $('savasAlan') : $('ekran'); if (el.parentNode !== hedef) hedef.appendChild(el); }
async function say(metin, oto = 0) {
  metin = kisiAdi(metin);
  const d = $('dialog'), m = $('dmetin'), ok = $('dok'), etk = $('dad');
  const kon = metin.match(/^([^:!?.,]{2,24}): ([\s\S]+)$/);
  if (kon) { etk.textContent = kon[1]; etk.style.display = 'block'; metin = kon[2]; } else etk.style.display = 'none';
  yerlestir(d); d.style.display = 'block'; ok.style.display = 'none';
  let i = 0, atla = false;
  aCoz = () => { atla = true; };
  while (i < metin.length && !atla) { i += 1; m.textContent = metin.slice(0, i); if (i % 3 === 0) bip(1200, .01, 'square', .012); await bekle(16); }
  m.textContent = metin; ok.style.display = 'block';
  await new Promise(r => { let bitti = false; const son = () => { if (!bitti) { bitti = true; aCoz = null; r(); } }; aCoz = son; if (oto) setTimeout(son, oto); });
  ok.style.display = 'none';
}
function menu(secenekler, ayar2 = {}) {
  const { iptal = true, sutun = 2, panel = false, baslik = '', icerik = '', baslangic = 0, aciklama = null } = ayar2;
  return new Promise(res => {
    dialogKapat();
    const kap = panel ? $('panel') : $('menu');
    kap.innerHTML = '';
    if (!panel) yerlestir(kap);
    if (panel) {
      const ust = document.createElement('div'); ust.className = 'pust'; ust.innerHTML = `<b>${baslik}</b>`;
      if (iptal) { const gb = document.createElement('button'); gb.textContent = '✖ Geri'; gb.onclick = e => { e.stopPropagation(); bitir(-1); }; ust.appendChild(gb); }
      kap.appendChild(ust);
      if (icerik) { const ic = document.createElement('div'); ic.className = 'icerik'; ic.innerHTML = icerik; kap.appendChild(ic); }
    } else if (iptal) { const kb = document.createElement('button'); kb.className = 'kapat'; kb.textContent = '✖'; kb.onclick = e => { e.stopPropagation(); bitir(-1); }; kap.appendChild(kb); }
    if (!panel && baslik) { const bb = document.createElement('div'); bb.className = 'mbaslik'; bb.innerHTML = kisiAdi(baslik); kap.appendChild(bb); }
    const liste = document.createElement('div'); liste.className = 'mliste'; liste.style.gridTemplateColumns = `repeat(${sutun},1fr)`;
    const btns = secenekler.map((s, i) => {
      const o = typeof s === 'string' ? { html: s } : s;
      const bt = document.createElement('button'); bt.innerHTML = o.html; if (o.cls) bt.className = o.cls; if (o.stil) bt.setAttribute('style', o.stil); if (o.pasif) bt.classList.add('pasif');
      bt.onclick = e => { e.stopPropagation(); bitir(i); }; liste.appendChild(bt);
      bt.onpointerenter = e => { if (e.pointerType === 'mouse' && aktifMenu && aktifMenu.btns === btns) { aktifMenu.idx = i; vurgula(); } };
      return bt;
    });
    kap.appendChild(liste);
    let acik = null;
    if (aciklama) { acik = document.createElement('div'); acik.className = 'maciklama'; kap.appendChild(acik); }
    kap.style.display = panel ? 'flex' : 'block';
    let bitti = false;
    function bitir(i) { if (bitti) return; bitti = true; kap.style.display = 'none'; aktifMenu = null; bip(i < 0 ? 440 : 880, .05); res(i); }
    aktifMenu = { btns, idx: Math.min(baslangic, Math.max(0, btns.length - 1)), sutun, iptal, bitir, aciklama, acik }; vurgula();
  });
}
function vurgula() {
  if (!aktifMenu) return;
  aktifMenu.btns.forEach((bt, i) => bt.classList.toggle('sec', i === aktifMenu.idx));
  const bt = aktifMenu.btns[aktifMenu.idx]; if (bt) bt.scrollIntoView({ block: 'nearest' });
  if (aktifMenu.acik) aktifMenu.acik.innerHTML = aktifMenu.aciklama[aktifMenu.idx] || '';
}
const bilgi = (baslik, icerik) => menu([], { panel: true, baslik, icerik });
function isimSor() {
  return new Promise(res => {
    const p = $('panel');
    p.innerHTML = `<div class="pust"><b>Adın ne?</b></div><div class="icerik">Ottomon Diyarı'nda seni hangi isimle tanısınlar?<br><br>
      <input id="isimGir" maxlength="10" value="" placeholder="Kaşif" style="font:inherit;font-size:20px;width:100%;padding:8px;border-radius:8px;border:2px solid #3a3552" autocomplete="off"></div>
      <div class="mliste" style="grid-template-columns:1fr"><button id="isimTamam">✔ Tamam</button></div>`;
    p.style.display = 'flex';
    const gir = $('isimGir'); setTimeout(() => gir.focus(), 100);
    const bitir = () => { const v = gir.value.trim().slice(0, 10) || 'Kaşif'; p.style.display = 'none'; aktifMenu = null; res(v); };
    $('isimTamam').onclick = e => { e.stopPropagation(); bitir(); };
    gir.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') bitir(); });
    gir.addEventListener('pointerdown', e => e.stopPropagation());
    aktifMenu = { btns: [$('isimTamam')], idx: 0, sutun: 1, iptal: false, bitir: () => bitir() };
  });
}

// ------------------------------ GİRİŞ --------------------------------
function yonBas(d) {
  sesBaslat();
  if (aktifMenu) { const m = aktifMenu, n = m.btns.length; if (!n) { const ic = document.querySelector('#panel .icerik'); if (ic && (d === 'yukari' || d === 'asagi')) ic.scrollBy({ top: d === 'asagi' ? 70 : -70, behavior: 'smooth' }); return; } m.idx = (m.idx + { yukari: -m.sutun, asagi: m.sutun, sol: -1, sag: 1 }[d] + n) % n; vurgula(); bip(520, .03); return; }
  tus[d] = 1;
}
function aBas() {
  sesBaslat();
  if (aktifMenu) { const m = aktifMenu; if (m.btns.length) m.bitir(m.idx); else m.bitir(-1); return; }
  if (aCoz) { aCoz(); return; }
  if (durum === 'dunya' && !kilit && !hareket) etkilesim();
}
function bBas() {
  sesBaslat(); tus.B = 1;
  if (aktifMenu) { if (aktifMenu.iptal || !aktifMenu.btns.length) aktifMenu.bitir(-1); return; }
  if (aCoz) { aCoz(); return; }
}
function menuBas() { sesBaslat(); if (durum === 'dunya' && !kilit && !hareket && !aktifMenu) olay(anaMenu); else if (aktifMenu) bBas(); }
window.geriTusu = () => { if (durum === 'baslik' && aktifMenu && !aktifMenu.iptal) return 'cik'; if (aktifMenu || aCoz) bBas(); else menuBas(); tus.B = 0; return 'ok'; };
document.querySelectorAll('#dpad [data-y]').forEach(el => {
  const d = el.dataset.y;
  el.addEventListener('pointerdown', e => { e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add('bas'); yonBas(d); });
  const birak = () => { el.classList.remove('bas'); tus[d] = 0; };
  el.addEventListener('pointerup', birak); el.addEventListener('pointercancel', birak); el.addEventListener('lostpointercapture', birak);
});
for (const [id, f] of [['tA', aBas], ['tB', bBas], ['tMenu', menuBas]]) {
  const el = $(id);
  el.addEventListener('pointerdown', e => { e.preventDefault(); el.classList.add('bas'); f(); });
  const birak = () => { el.classList.remove('bas'); if (id === 'tB') tus.B = 0; };
  el.addEventListener('pointerup', birak); el.addEventListener('pointercancel', birak); el.addEventListener('pointerleave', birak);
}
$('dialog').addEventListener('pointerdown', e => { e.preventDefault(); aBas(); });
cv.addEventListener('pointerdown', e => { if (durum === 'hikaye' || durum === 'baslik') { e.preventDefault(); aBas(); } });
const KLAVYE = { ArrowUp: 'yukari', ArrowDown: 'asagi', ArrowLeft: 'sol', ArrowRight: 'sag', w: 'yukari', s: 'asagi', a: 'sol', d: 'sag' };
addEventListener('keydown', e => {
  if (e.target && e.target.tagName === 'INPUT') return;
  if (e.repeat) return;
  if (KLAVYE[e.key]) { yonBas(KLAVYE[e.key]); e.preventDefault(); }
  else if (e.key === 'z' || e.key === 'Enter' || e.key === ' ') aBas();
  else if (e.key === 'x' || e.key === 'Escape' || e.key === 'Backspace') bBas();
  else if (e.key === 'm') menuBas();
});
addEventListener('keyup', e => { if (KLAVYE[e.key]) tus[KLAVYE[e.key]] = 0; if (e.key === 'x') tus.B = 0; });
addEventListener('contextmenu', e => e.preventDefault());

// ------------------------------ KAYIT --------------------------------
function kaydet() { try { localStorage.setItem(KAYIT, JSON.stringify(O)); } catch (e) { } }
function yukle() { try { const k = localStorage.getItem(KAYIT); if (!k) return null; const ham = JSON.parse(k), v = Object.assign(varsayilan(), ham); if (!ham.v8) kayitTasi(v); for (const m of [...v.takim, ...v.kutu]) { soyVer(m); m.hp = Math.min(m.hp, stat(m).hp); } return v; } catch (e) { return null; } }
// v8 öncesi kayıtlar: haritalar büyüdüğü için konumlar kaydırılır
function kayitTasi(v) {
  const icAnahtar = (hk, x, y) => { const of = HARITA_OFS[hk] || [0, 0]; return `ic_${hk}_${x + of[0]}_${y + of[1]}`; };
  const tasi = o => {
    if (!o || !o.harita) return;
    const m = o.harita.match(/^ic_([a-z]+)_(\d+)_(\d+)$/);
    if (m) o.harita = icAnahtar(m[1], +m[2], +m[3]);
    else { const of = HARITA_OFS[o.harita] || [0, 0]; o.x += of[0]; o.y += of[1]; }
  };
  tasi(v); tasi(v.sonSifa);
  for (const key of Object.keys(v.alinan || {})) { const m = key.match(/^ic_([a-z]+)_(\d+)_(\d+)(_.*)$/); if (m) v.alinan[icAnahtar(m[1], +m[2], +m[3]) + m[4]] = 1; }
  v.v8 = 1;
}
function ayarKaydet() { try { localStorage.setItem(AYAR, JSON.stringify(ayar)); } catch (e) { } }

// ------------------------------ PERDE ---------------------------------
async function perde(hedef, sure = 280) {
  const bas = perdeA, t0 = performance.now();
  while (true) { const k = Math.min(1, (performance.now() - t0) / sure); perdeA = bas + (hedef - bas) * k; if (k >= 1) break; await bekle(16); }
}
function flasDunya(renk, sure) { flasD = { renk, t0: performance.now(), sure }; }

// ------------------------------ DÜNYA ---------------------------------
async function olay(fn) {
  if (kilit) return; kilit = true;
  try { await fn(); } catch (e) { console.error(e); }
  finally { kilit = false; tusSifirla(); dialogKapat(); }
}
const YON = { yukari: [0, -1], asagi: [0, 1], sol: [-1, 0], sag: [1, 0] };
const TERS = { yukari: 'asagi', asagi: 'yukari', sol: 'sag', sag: 'sol' };
const GECER = new Set('.gPFKBCvuNGmIXdjz0_:~=@?ı'.split(''));
const OTLUK = 'gGuz';
function karoAl(h, x, y) { if (y < 0 || y >= h.H || x < 0 || x >= h.W) return null; return h.m[y][x]; }
const gorunur = n => !n.gorunur || n.gorunur();
function npcBul(h, x, y) { return h.npc.find(n => n.x === x && n.y === y && gorunur(n)); }
function npcGetir(hk, id) { return HARITALAR[hk].npc.find(n => n.id === id); }
function esyaBul(h, x, y) { return h.esya.find(e => e.x === x && e.y === y && !O.alinan[e.id]); }
function gecilebilir(x, y) { const h = harita(), t = karoAl(h, x, y); return !!t && GECER.has(t) && !npcBul(h, x, y) && !esyaBul(h, x, y); }
function guncelle(dt) {
  if (durum !== 'dunya') return;
  if (hareket) {
    hareket.t += dt / (tus.B ? 115 : 220); // v15: daha yavaş yürüyüş, koşu yalnızca B ile
    if (hareket.t >= 1) { const art = Math.min(.5, hareket.t - 1); O.x += hareket.dx; O.y += hareket.dy; hareket = null; adimSay++; vardi(); ADIM_ARTIK = art; }
    return;
  }
  if (kilit || aktifMenu) { ADIM_ARTIK = 0; return; }
  const d = ['yukari', 'asagi', 'sol', 'sag'].find(k => tus[k]); if (!d) { ADIM_ARTIK = 0; return; }
  O.yon = d; const [dx, dy] = YON[d], nx = O.x + dx, ny = O.y + dy, h = harita();
  if (ny < 0 && h.kuzey) return void olay(() => gecis(h.kuzey, 'kuzey'));
  if (ny >= h.H && h.guney) return void olay(() => gecis(h.guney, 'guney'));
  if (nx < 0 && h.bati) return void olay(() => gecis(h.bati, 'bati'));
  if (nx >= h.W && h.dogu) return void olay(() => gecis(h.dogu, 'dogu'));
  const en = h.engel.find(e => e.x === nx && e.y === ny && e.aktif());
  if (en) { olay(en.olay); return; }
  if (gecilebilir(nx, ny)) { hareket = { dx, dy, t: O.yon === d && ADIM_ARTIK ? ADIM_ARTIK : 0 }; ADIM_ARTIK = 0; return; }
  const t = karoAl(h, nx, ny);
  if (t && KAPI.includes(t)) { olay(() => binayaGir(nx, ny)); return; }
  const simdi = performance.now(); if (simdi - carpmaSes > 300) { carpmaSes = simdi; bip(110, .06, 'square', .04); }
}
function npcSifirla(h) { h.npc.forEach(n => { n.x = n.x0; n.y = n.y0; n.yon = n.yon0; n.anim = null; }); }
async function haritaGir(hedef, x, y, yon) {
  npcSifirla(harita());
  O.harita = hedef; O.x = x; O.y = y; if (yon) O.yon = yon;
  MUZIK.cal(harita().muzik); ortamSifirla(); kaydet();
}
async function gecis(hedef, yonu) {
  await perde(1, 200);
  const h1 = harita(), h2 = HARITALAR[hedef], o1 = h1.ofs || [0, 0], o2 = h2.ofs || [0, 0];
  let x = O.x - o1[0] + o2[0], y = O.y - o1[1] + o2[1];
  if (yonu === 'kuzey') y = h2.H - 1; if (yonu === 'guney') y = 0; if (yonu === 'dogu') x = 0; if (yonu === 'bati') x = h2.W - 1;
  if (!GECER.has(karoAl(h2, x, y))) { // güvenlik: kenardaki en yakın açık hücre
    let en = null;
    for (let i = 0; i < Math.max(h2.W, h2.H); i++) for (const d of [i, -i]) {
      const nx = yonu === 'kuzey' || yonu === 'guney' ? x + d : x, ny = yonu === 'dogu' || yonu === 'bati' ? y + d : y;
      if (!en && GECER.has(karoAl(h2, nx, ny))) en = [nx, ny];
    }
    if (en) [x, y] = en;
  }
  await haritaGir(hedef, x, y);
  await perde(0, 200);
  banner = { m: h2.ad, son: performance.now() + 2400 };
}
function vardi() {
  const h = harita();
  const is = h.isinlar[O.x + ',' + O.y];
  if (is) return void olay(async () => { bip(300, .2, 'triangle', .06); await perde(1, 300); await haritaGir(is[0], is[1], is[2], is[3]); await perde(0, 300); banner = { m: harita().ad, son: performance.now() + 2400 }; });
  for (const tt of h.tetik) { const [x1, y1, x2, y2] = tt.alan; if (O.x >= x1 && O.x <= x2 && O.y >= y1 && O.y <= y2 && tt.aktif()) return void olay(tt.olay); }
  for (const n of h.npc) if (n.egitmen && n.egitmen.gorus && !O.yenilen[n.id] && gorunur(n) && gorur(n)) return void olay(() => egitmenGordu(n));
  const t = karoAl(h, O.x, O.y);
  if (h.vahsi && ((OTLUK.includes(t) && Math.random() < .1) || (h.heryer === t && Math.random() < .055))) olay(vahsiKarsilasma);
}
function gorur(n) {
  const [dx, dy] = YON[n.yon], h = harita();
  for (let k = 1; k <= n.egitmen.gorus; k++) {
    const x = n.x + dx * k, y = n.y + dy * k;
    if (x === O.x && y === O.y) return true;
    const t = karoAl(h, x, y); if (!t || !GECER.has(t) || npcBul(h, x, y)) return false;
  }
  return false;
}
async function npcYuru(n, dx, dy) { n.yon = dx > 0 ? 'sag' : dx < 0 ? 'sol' : dy > 0 ? 'asagi' : 'yukari'; n.anim = { dx, dy, t0: performance.now() }; await bekle(180); n.x += dx; n.y += dy; n.anim = null; }
async function egitmenGordu(n) {
  n.unlem = true; bip(990, .08); bip(1320, .1, 'square', .05, .08); await bekle(700); n.unlem = false;
  const [dx, dy] = YON[n.yon];
  while (!(n.x + dx === O.x && n.y + dy === O.y)) await npcYuru(n, dx, dy);
  O.yon = TERS[n.yon];
  await egitmenSavasi(n);
}
async function egitmenSavasi(n, rovans) {
  const e = n.egitmen;
  if (!rovans) for (const s of e.sozler) await say(`${n.ad}: ${s}`);
  else await say(`${n.ad}: Rövanş zamanı! Bu sefer tüm gücümle geliyorum!`);
  const takim = (typeof e.takim === 'function' ? e.takim() : e.takim).map(([t, lv]) => yeniYaratik(t, lv + (rovans ? 15 : 0)));
  const sonuc = await savas(takim, { ad: n.ad, id: n.id, para: e.para, yenilgi: e.yenilgi, stil: n.stil, muzik: e.muzik || 'egitmen', rovans });
  if (sonuc !== 'kazandi') return;
  if (e.rozet && !O.rozet.includes(e.rozet)) {
    O.rozet.push(e.rozet); const r = ROZETLER.find(x => x.id === e.rozet);
    melodi([523, 659, 784, 1047, 784, 1047], .15);
    await say(`🏅 ${r.ad}'nu kazandın! (Toplam ${O.rozet.length}/${ROZETLER.length})`);
    if (e.sonra) await say(`${n.ad}: ${e.sonra}`);
  }
  if (e.sonrasi && !rovans) await e.sonrasi();
  kaydet();
}
async function vahsiKarsilasma() {
  const h = harita(), top = h.vahsi.reduce((a, v) => a + v[3], 0);
  let r = Math.random() * top, sec = h.vahsi[0];
  for (const v of h.vahsi) { r -= v[3]; if (r < 0) { sec = v; break; } }
  await savas([yeniYaratik(sec[0], rastgele(sec[1], sec[2]))], null);
}
function etkilesim() {
  const [dx, dy] = YON[O.yon], x = O.x + dx, y = O.y + dy, h = harita();
  const n = npcBul(h, x, y); if (n) return void olay(() => konus(n));
  const es = esyaBul(h, x, y);
  if (es) return void olay(async () => { O.alinan[es.id] = 1; O.canta[es.esya] = (O.canta[es.esya] || 0) + es.adet; melodi([784, 988, 1319]); await say(`${es.adet > 1 ? es.adet + ' adet ' : ''}${ESYA[es.esya].ad} buldun!`); kaydet(); });
  const t = karoAl(h, x, y);
  if (t && KAPI.includes(t)) return void olay(() => binayaGir(x, y));
  if (h.ic && IC_ETKILESIM.includes(t)) return void olay(() => icEtkilesim(t, x, y));
  if (t === 'S') return void olay(() => say(h.tabela[x + ',' + y] || 'Tabela okunmuyor.'));
  if (t === 'Q') return void olay(cesme);
  if (t === 'q') return void olay(() => say(O.bayrak.baron ? 'Orman Kristali yerine dönmüş. Yemyeşil bir ışıkla parlıyor.' : 'Kaide bomboş... Burada bir kristal olmalıydı.'));
  if (t === 'k') return void olay(() => say('Kristal, içinde yıldızlar varmış gibi pırıl pırıl parlıyor.'));
  if (t === 'W' || t === 's') return void olay(() => baliktut(x, y));
  if (t === 'L') return void olay(() => say('Kızgın lav fokur fokur kaynıyor. Yaklaşmasan iyi olur!'));
}
async function konus(n) {
  n.yon = TERS[O.yon];
  if (n.egitmen && !O.yenilen[n.id] && gorunur(n)) return egitmenSavasi(n);
  if (n.ozel) return n.ozel();
  if (n.egitmen) {
    if (e2Rovans(n)) {
      await say(`${n.ad}: Tekrar karşılaştık! Bir rövanşa var mısın?`);
      const i = await menu(['Evet, savaşalım!', 'Şimdi değil'], {});
      if (i === 0) return egitmenSavasi(n, true);
      return say(`${n.ad}: Hazır olduğunda buradayım.`);
    }
    return say(`${n.ad}: ${n.egitmen.sonra || n.egitmen.yenilgi}`);
  }
  for (const s of n.sozler) await say(s);
}
const e2Rovans = n => n.egitmen.rozet && O.bayrak.baron;
async function sifaUygula() {
  await perde(.6, 200); iyilestir(); melodi([659, 784, 988, 1319], .14); await bekle(700); await perde(0, 200);
  O.sonSifa = { harita: O.harita, x: O.x, y: O.y }; kaydet();
}
async function cesme() {
  await say('Şifa Çeşmesi\'nin berrak suyu ottomonlarını tazeliyor...');
  await sifaUygula(); await say('Ottomonların tamamen iyileşti!');
}
async function kapi(t) {
  if (t === 'H') return sifaEvi();
  if (t === 'M') return market();
  if (t === 'J') return say('Laboratuvarın kapısı kilitli. Bilge Ayşe dışarıda çalışıyor.');
  if (t === 'D') { await say('Annen: Hoş geldin {isim}! Biraz dinlen, ottomonların da dinlensin.'); await sifaUygula(); return say('Ottomonların tamamen iyileşti!'); }
  if (t === 'A') return say('Arena\'nın ustası kapının önünde bekliyor.');
  if (t === 'E') return say(['Kapı kilitli. İçeriden radyo sesi geliyor.', 'Kimse yok gibi görünüyor.', 'Kapıda "Rahatsız etmeyin" yazıyor.'][(O.x + O.y) % 3]);
}
async function sifaEvi() {
  await say('Şifacı Sevgi Hatun: Şifahane\'ye hoş geldin! Ottomonlarını iyileştireyim mi?');
  while (true) {
    const i = await menu(['💖 İyileştir', '📦 Sandık', '🚪 Çık'], { sutun: 3 });
    if (i === 0) { await sifaUygula(); await say('Ottomonların tamamen iyileşti. Geçmiş olsun, yine bekleriz!'); return; }
    if (i === 1) { await kutuEkrani(); continue; }
    return;
  }
}
async function kutuEkrani() {
  while (true) {
    const i = await menu([`📥 Sandıktan al (${O.kutu.length})`, '📤 Sandığa koy', '🚪 Çık'], { sutun: 1, baslik: 'Emanet Sandığı' });
    if (i === 0) {
      if (!O.kutu.length) { await say('Sandık boş.'); continue; }
      if (O.takim.length >= 6) { await say('Takımın dolu! Önce birini sandığa koy.'); continue; }
      const j = await menu(O.kutu.map(yaratikSatiri), { panel: true, baslik: 'Sandıktan al', sutun: 1 });
      if (j >= 0) { const m = O.kutu.splice(j, 1)[0]; O.takim.push(m); await say(`${ad(m)} takıma katıldı!`); kaydet(); }
    } else if (i === 1) {
      if (O.takim.length <= 1) { await say('Takımında en az bir ottomon kalmalı.'); continue; }
      const j = await menu(O.takim.map(yaratikSatiri), { panel: true, baslik: 'Sandığa koy', sutun: 1 });
      if (j >= 0) { const m = O.takim.splice(j, 1)[0]; O.kutu.push(m); await say(`${ad(m)} sandığa kondu.`); kaydet(); }
    } else return;
  }
}
async function market() {
  await say('Esnaf: Hoş geldin, buyur! Neye ihtiyacın var?');
  const ids = MAGAZA[harita().magaza] || MAGAZA.kasaba;
  while (true) {
    const i = await menu(ids.map(id => ({ html: `<div><b>${ESYA[id].ad}</b> — ${ESYA[id].fiyat} akçe<br><span style="font-size:12px;color:#666">${ESYA[id].ac} · Sende: ${O.canta[id] || 0}</span></div>` })), { panel: true, baslik: `🏪 Çarşı — 💰 ${O.para} akçe`, sutun: 1 });
    if (i < 0) break;
    const id = ids[i], f = ESYA[id].fiyat;
    const j = await menu(['1 adet', '5 adet', '10 adet', 'Vazgeç'], { sutun: 2, baslik: `${ESYA[id].ad} — kaç tane?` });
    const adet = [1, 5, 10][j]; if (!adet) continue;
    if (O.para < f * adet) { await say('Yeterli akçen yok.'); continue; }
    O.para -= f * adet; O.canta[id] = (O.canta[id] || 0) + adet; melodi([880, 1175]);
    await say(`${adet} adet ${ESYA[id].ad} aldın!`, 1100);
  }
  kaydet(); await say('Esnaf: Hayırlı işler, yine bekleriz!');
}

// ------------------------------ MENÜLER -------------------------------
function hpRenk(o) { return o > .5 ? '#3cc85a' : o > .2 ? '#f2c230' : '#e8443a'; }
const durumRozet = m => m.durum ? `<span class="etk" style="background:${DURUM[m.durum].renk}">${DURUM[m.durum].kisa}</span>` : '';
function yaratikSatiri(m) {
  const max = stat(m).hp, o = m.hp / max;
  return { html: `<img src="${resimURL(m.tur)}"><div style="flex:1"><b>${ad(m)}</b> <span style="color:#666">Sv.${m.lv}</span> ${tipEtiket(TUR[m.tur].tip)} ${durumRozet(m)}<div class="hpbar"><i style="width:${o * 100}%;background:${hpRenk(o)}"></i></div><span style="font-size:12px">${m.hp > 0 ? `Can ${m.hp}/${max}` : '💤 Bayıldı'}</span></div>`, pasif: m.hp <= 0 };
}
function soyTablo(m, st) {
  soyVer(m); const mz = MIZAC[m.mizac], ik = { hp: '❤️', atk: '⚔️', def: '🛡️', spd: '💨' };
  const sat = k => { const r = mz.art !== mz.az ? (mz.art === k ? 'color:#c8341e' : mz.az === k ? 'color:#2a5ac8' : '') : ''; const ok = mz.art !== mz.az ? (mz.art === k ? ' ▲' : mz.az === k ? ' ▼' : '') : '';
    return `<tr><td style="${r}">${ik[k]} ${STAT_KISA[k]}${ok}</td><td style="text-align:right"><b>${k === 'hp' ? m.hp + '/' + st.hp : st[k]}</b></td><td style="text-align:right">${m.iv[k]}<small>/31</small></td><td style="text-align:right">${m.ev[k]}<small>/252</small></td></tr>`; };
  return `<div>🎭 Mizaç: <b>${mz.ad}</b> <small>${mz.art !== mz.az ? `(+${STAT_KISA[mz.art]}, −${STAT_KISA[mz.az]})` : '(dengeli)'}</small><br>🧬 ${soyYorumu(m)}</div>
  <table style="width:100%;border-collapse:collapse;margin:4px 0 6px;font-size:.95em"><tr style="font-size:.8em;color:#7a6a4a"><td>Değer</td><td style="text-align:right">Toplam</td><td style="text-align:right">Soy (IV)</td><td style="text-align:right">Emek (EV)</td></tr>${STAT4.map(sat).join('')}</table>`;
}
function yaratikBilgi(m) {
  const st = stat(m), t = TUR[m.tur], sonraki = gerekenTP(m.lv + 1) - m.xp;
  const hamle = h => { const H = HAMLE[h]; return `<div class="yhamle" style="--t:${TIP[H.tip].renk}"><b>${H.ad}</b> ${tipEtiket(H.tip)}<br><small>${hamleAciklama(h).split(' · ').slice(1).join(' · ') || 'Durum hamlesi'}</small></div>`; };
  const sonraki2 = (OGRENME[t.og] || []).filter(([lv, h]) => lv > m.lv && !m.hamleler.includes(h)).slice(0, 3).map(([lv, h]) => `Sv.${lv} ${HAMLE[h].ad}`).join(' · ');
  return `<div class="ybilgi"><div class="ybas"><img src="${resimURL(m.tur)}"><div><b style="font-size:1.15em">${t.ad}</b> Sv.${m.lv}<br>${tipEtiket(t.tip)} ${durumRozet(m)}<br><small>${t.ac}</small></div></div>
  <div class="yham"><b>⚔️ Hamleler</b>${m.hamleler.map(hamle).join('')}${sonraki2 ? `<small style="color:#7a6a4a">📜 Yakında: ${sonraki2}</small>` : ''}</div>
  <div class="ysoy">${soyTablo(m, st)}⭐ Sonraki seviyeye: ${Math.max(0, sonraki)} TP${t.ev ? `<br>🔮 Seviye ${t.ev[1]}'de ${TUR[t.ev[0]].ad}'a evrimleşir` : '<br>🌟 Son evrim aşaması'}</div></div>`;
}
async function anaMenu() {
  while (true) {
    const yatayMi = innerWidth > innerHeight;
    const i = await menu(['🐾 Takım', '🎒 Çanta', '📖 Ottomon Defteri', '🎯 Görev', '🗺️ Harita', '🏅 Rozetler', '🕌 Namaz', '⚙️ Ayarlar', '💾 Kaydet', yatayMi ? '📱 Dikey oyna' : '📱 Yatay oyna', '✖ Kapat'], { panel: true, sutun: 2, baslik: `${O.isim} · 💰 ${O.para} akçe` });
    if (i === 0) await takimEkrani();
    else if (i === 1) await cantaEkrani();
    else if (i === 2) await defterEkrani();
    else if (i === 3) await bilgi('🎯 Görev', `<b>Şu anki hedefin:</b><br><br>${hedefMetni()}`);
    else if (i === 4) await haritaEkrani();
    else if (i === 5) await rozetEkrani();
    else if (i === 6) await namazMenusu();
    else if (i === 7) await ayarEkrani();
    else if (i === 8) { kaydet(); bip(880); await say('Oyun kaydedildi!'); }
    else if (i === 9) { ayar.yon = yatayMi ? 'dikey' : 'yatay'; ayarKaydet(); yonUygula(); if (!(window.Android && Android.yonAyarla)) await say('Telefonunu yan çevir; oyun yatay düzene kendiliğinden geçer.'); }
    else return;
  }
}
async function rozetEkrani() {
  const sure = Math.floor(O.sure / 60);
  await bilgi('🏅 Kâşif Kartı', `<b>${O.isim}</b><br>💰 ${O.para} akçe · 📖 ${Object.keys(O.yakalanan).length}/${TUR_SIRA.length} · ⏱ ${Math.floor(sure / 60)} sa ${sure % 60} dk<br><br>` +
    `<b>Rozetler: ${O.rozet.length}/${ROZETLER.length}</b><div class="rozetler">` +
    ROZETLER.map(r => { const v = O.rozet.includes(r.id); return `<div class="rozet ${v ? 'var' : ''}"><span style="--r:${v ? r.renk : '#bbb'}"></span>${v ? r.ad.replace(' Rozeti', '') : '???'}</div>`; }).join('') + '</div>' +
    (O.bayrak.baron ? '<br>🏆 <b>Ottomon Diyarı\'nın Kahramanı</b>' : '') + (typeof namazKarti === 'function' ? namazKarti() : ''));
}
function yonUygula() { try { if (window.Android && Android.yonAyarla) Android.yonAyarla(ayar.yon || 'oto'); } catch (e) { } }
yonUygula();
async function ayarEkrani() {
  while (true) {
    const YONAD = { oto: 'Otomatik (telefonu çevir)', dikey: 'Hep dikey', yatay: 'Hep yatay' };
    const i = await menu([`🎵 Müzik: ${ayar.muzik ? 'Açık' : 'Kapalı'}`, `🔊 Ses efektleri: ${ayar.ses ? 'Açık' : 'Kapalı'}`, `📱 Ekran yönü: ${YONAD[ayar.yon || 'oto']}`, `🐾 Peşimden yürüyen ottomon: ${ayar.takip === false ? 'Kapalı' : 'Açık'}`, `🌗 Gün döngüsü (gerçek saat): ${ayar.gun === false ? 'Kapalı' : 'Açık'}`, `🧊 2.5D dünya görünümü: ${ayar.d25 === false ? 'Kapalı' : 'Açık'}`, `🗺️ Mini harita: ${ayar.mini === false ? 'Kapalı' : 'Açık'}`, '↩️ Geri'], { panel: true, sutun: 1, baslik: '⚙️ Ayarlar' });
    if (i === 0) { ayar.muzik = !ayar.muzik; MUZIK.sesAyari(ayar.muzik); ayarKaydet(); }
    else if (i === 1) { ayar.ses = !ayar.ses; ayarKaydet(); }
    else if (i === 2) { const sira = ['oto', 'yatay', 'dikey']; ayar.yon = sira[(sira.indexOf(ayar.yon || 'oto') + 1) % 3]; ayarKaydet(); yonUygula(); }
    else if (i === 3) { ayar.takip = ayar.takip === false; ayarKaydet(); }
    else if (i === 4) { ayar.gun = ayar.gun === false; ayarKaydet(); }
    else if (i === 5) { ayar.d25 = ayar.d25 === false; ayarKaydet(); }
    else if (i === 6) { ayar.mini = ayar.mini === false; ayarKaydet(); }
    else return;
  }
}
async function takimEkrani() {
  while (true) {
    const i = await menu(O.takim.map(yaratikSatiri), { panel: true, sutun: 1, baslik: 'Takım' });
    if (i < 0) return;
    const m = O.takim[i];
    const j = await menu(['📋 Bilgi', '⬆️ Başa al', '↩️ Geri'], { sutun: 3, baslik: ad(m) });
    if (j === 0) await bilgi(ad(m), yaratikBilgi(m));
    if (j === 1 && i > 0) { O.takim.splice(i, 1); O.takim.unshift(m); await say(`${ad(m)} artık takımın başında!`, 1100); }
  }
}
const cantaListesi = savasta => Object.keys(ESYA).filter(id => O.canta[id] > 0 && (savasta || !ESYA[id].kure));
async function esyaKullan(id, m) {
  const max = stat(m).hp, E2 = ESYA[id];
  if (E2.canlandir) { if (m.hp > 0) { await say('Bu ottomon bayılmamış.'); return false; } m.hp = Math.floor(max / 2); }
  else if (E2.sifa) { if (!m.durum) { await say('Bu ottomonun bir rahatsızlığı yok.'); return false; } m.durum = null; }
  else {
    if (m.hp <= 0) { await say('Bayılmış ottomonda iksir işe yaramaz.'); return false; }
    if (m.hp >= max) { await say('Canı zaten dolu.'); return false; }
    m.hp = Math.min(max, m.hp + E2.can);
  }
  O.canta[id]--; melodi([784, 988]);
  await say(E2.sifa ? `${ad(m)} tamamen iyileşti!` : `${ad(m)} iyileşti! (Can ${m.hp}/${max})`, 1300);
  return true;
}
async function cantaEkrani() {
  while (true) {
    const ids = cantaListesi(false);
    const kureler = ['kure', 'superKure', 'ultraKure'].map(k => O.canta[k] || 0);
    const i = await menu(ids.map(id => `<div><b>${ESYA[id].ad}</b> ×${O.canta[id]}<br><span style="font-size:12px;color:#666">${ESYA[id].ac}</span></div>`), { panel: true, sutun: 1, baslik: '🎒 Çanta', icerik: `Küreler: ${kureler[0]} Normal · ${kureler[1]} Süper · ${kureler[2]} Ultra` + (ids.length ? '' : '<br>Başka eşyan yok.') });
    if (i < 0) return;
    const j = await menu(O.takim.map(yaratikSatiri), { panel: true, sutun: 1, baslik: `${ESYA[ids[i]].ad} kime?` });
    if (j >= 0) await esyaKullan(ids[i], O.takim[j]);
  }
}
async function defterEkrani() {
  const gor = Object.keys(O.gorulen).length, yak = Object.keys(O.yakalanan).length;
  while (true) {
    const i = await menu(TUR_SIRA.map((t, k) => {
      const no = String(k + 1).padStart(3, '0');
      if (O.yakalanan[t]) return { html: `<img src="${resimURL(t)}"><span>#${no} ${TUR[t].ad}</span>`, cls: 'defter' };
      if (O.gorulen[t]) return { html: `<img src="${resimURL(t, 1)}"><span>#${no} ${TUR[t].ad}</span>`, cls: 'defter' };
      return { html: `<div class="soru">?</div><span>#${no} ???</span>`, cls: 'defter' };
    }), { panel: true, sutun: 3, baslik: `📖 Defter — 👁 ${gor} · ✅ ${yak}/${TUR_SIRA.length}` });
    if (i < 0) return;
    const t = TUR_SIRA[i], T = TUR[t];
    if (!O.gorulen[t]) { await say('Bu ottomonu henüz görmedin.', 1100); continue; }
    const soy = T.tek ? '✨ Efsanevi — evrimleşmez' : SOYLAR[T.soy].ids.map(x => O.gorulen[x] ? TUR[x].ad : '???').join(' → ');
    await bilgi(T.ad, `<div style="display:flex;gap:10px;align-items:center"><img src="${resimURL(t, !O.yakalanan[t])}" style="width:96px;height:96px;image-rendering:pixelated"><div><b style="font-size:18px">${T.ad}</b><br>${tipEtiket(T.tip)}<br><small>${O.yakalanan[t] ? T.ac : 'Yakalarsan hakkında daha çok şey öğrenirsin.'}</small></div></div><div style="margin-top:8px"><b>Evrim:</b> ${soy}</div>`);
  }
}

// ------------------------------ SAVAŞ ---------------------------------
const carpan = s => s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
const oA = () => O.takim[S.oi], dA = () => S.d[S.di];
const sifirMod = () => ({ atk: 0, def: 0, spd: 0 });
const KONUM = { d: { x: 144, y: 42 }, o: { x: 52, y: 118 } };
async function anim(kim, tur, sure) { if (!S) return; const a = { kim, tur, t0: performance.now(), sure }; S.anim = a; await bekle(sure); if (S && S.anim === a) S.anim = null; }
async function efektOynat(fx, kim) {
  const f = EFEKT[fx]; if (!f) return;
  const k = KONUM[kim], h = KONUM[kim === 'o' ? 'd' : 'o'];
  await bekle(f(k, h));
}
async function hpBekle(k) { const t0 = performance.now(); while (performance.now() - t0 < 2000) { const m = k === 'o' ? oA() : dA(); if (Math.abs(S.gHP[k] - m.hp) < .5) break; await bekle(16); } }
function topSesi() { bip(900, .05); bip(500, .08, 'square', .05, .05); }
async function savas(dTakim, eg, ops = {}) {
  MUZIK.cal(eg ? (eg.muzik || 'egitmen') : (ops.muzik || 'savas'));
  // geçiş efekti
  bip(330, .1); for (let i = 0; i < 3; i++) { await perde(.85, 70); await perde(0, 70); } await perde(1, 250);
  fxSifirla();
  S = { d: dTakim, di: 0, eg, oi: O.takim.findIndex(m => m.hp > 0), mod: { o: sifirMod(), d: sifirMod() }, gHP: {}, iz: {}, izT: {}, dGoster: false, oGoster: false, egGoster: !!eg, benGoster: true, anim: null, kure: null, katilan: new Set(), arka: ops.arka || harita().arka, efsane: !!ops.efsane };
  S.gHP.d = dA().hp; S.gHP.o = oA().hp; S.iz.d = S.gHP.d; S.iz.o = S.gHP.o; S.katilan.add(S.oi);
  durum = 'savas';
  await perde(0, 250);
  if (eg) {
    S.egAnim = performance.now();
    await say(`${eg.ad} seni düelloya davet etti!`, 1400);
    await Promise.all([say(`${eg.ad}, ${ad(dA())} gönderdi!`, 1300), kureyleGonder('d')]);
  } else {
    await vahsiGiris(!!ops.efsane);
    await say(`${ops.efsane ? 'Efsanevi' : 'Vahşi'} ${ad(dA())} ortaya çıktı!`, ops.efsane ? 1400 : 700);
  }
  O.gorulen[dA().tur] = 1;
  await Promise.all([say(`Haydi ${ad(oA())}!`, 1300), kureyleGonder('o')]);
  await bekle(250);
  let sonuc = null;
  while (!sonuc) sonuc = await turOyna();
  // ---- sonuç
  if (sonuc === 'kaybetti') {
    if (eg && eg.kaybedilebilir) {
      await perde(1, 300); durum = 'dunya'; S = null; fxSifirla(); iyilestir(); MUZIK.cal(harita().muzik); await perde(0, 300); return sonuc;
    }
    await say('Savaşacak ottomonun kalmadı...'); await say('Gözlerin karardı!');
    await perde(1, 600);
    O.para = Math.floor(O.para / 2); iyilestir();
    npcSifirla(harita());
    const sf = O.sonSifa;
    O.harita = sf.harita; O.x = sf.x; O.y = sf.y; O.yon = 'asagi'; durum = 'dunya'; S = null; fxSifirla(); MUZIK.cal(harita().muzik); ortamSifirla();
    await perde(0, 400);
    await say('Son dinlendiğin yerde kendine geldin. Ottomonların iyileşti ama akçelerinin yarısını kaybettin.');
    kaydet(); return sonuc;
  }
  if (sonuc === 'kazandi' && S.oGoster && oA() && oA().hp > 0) { zaferEfekti(); await anim('o', 'sevinc', 800); }
  if (sonuc === 'kazandi' && eg) {
    MUZIK.cal('zafer');
    S.egGoster = true; S.egAnim = performance.now(); S.egCikis = null;
    await say(`${eg.ad}: ${eg.yenilgi}`);
    O.para += eg.para; await say(`${eg.para} akçe kazandın!`);
    O.yenilen[eg.id] = 1;
  } else if (sonuc === 'kazandi') MUZIK.cal('zafer');
  await perde(1, 250); durum = 'dunya'; S = null; fxSifirla(); await perde(0, 250);
  for (const m of O.takim) if (m.evrim && m.hp > 0) { m.evrim = false; await evrimles(m); }
  MUZIK.cal(harita().muzik);
  kaydet(); return sonuc;
}
function hamleAciklama(h) {
  const H = HAMLE[h], p = [];
  p.push(`<b style="color:${TIP[H.tip].renk}">▶ ${H.ad}</b> <span class="etk" style="background:${TIP[H.tip].renk}">${TIP[H.tip].ad}</span>`);
  if (H.guc) p.push(`Güç <b>${H.guc}</b> · İsabet %${H.is || 95}`); else p.push(`İsabet %${(H.is || 95) + 5 > 100 ? 100 : (H.is || 95) + 5}`);
  if (H.once) p.push('Önce vurur');
  if (H.cok) p.push(`${H.cok[0]}-${H.cok[1]} kez vurur`);
  if (H.sifa) p.push(`Canının %${Math.round(H.sifa * 100)}'ini iyileştirir`);
  if (H.geri) p.push(`Verdiği hasarın %${Math.round(H.geri * 100)}'i kadar geri teper`);
  if (H.emme) p.push('Verdiği hasarın yarısını can olarak emer');
  if (H.d) p.push(`${H.d[1] >= 1 ? '' : '%' + Math.round(H.d[1] * 100) + ' ihtimalle '}${DURUM[H.d[0]].ad.toLowerCase()} etkisi`);
  if (H.st) { const [hd, st, dg, sn] = H.st; p.push(`${sn !== undefined && sn < 1 ? '%' + Math.round(sn * 100) + ' ihtimalle ' : ''}${hd === 'o' ? 'kendi' : 'rakibin'} ${STAT_AD[st]} ${dg > 0 ? '+' : ''}${dg}`); }
  return p.join(' · ');
}
function etkinStat(kim) {
  const m = kim === 'o' ? oA() : dA(), st = stat(m), md = S.mod[kim];
  return { atk: st.atk * carpan(md.atk) * (m.durum === 'yanik' ? .5 : 1), def: st.def * carpan(md.def), spd: st.spd * carpan(md.spd) * (m.durum === 'felc' ? .5 : 1) };
}
async function turOyna() {
  const o = oA(), d = dA();
  let eylem = null;
  while (!eylem) {
    const s = await menu([{ html: '⚔️ Savaş', cls: 'kom k1' }, { html: '🎒 Çanta', cls: 'kom k2' }, { html: '🐾 Takım', cls: 'kom k3' }, { html: '🏃 Kaç', cls: 'kom k4' }], { iptal: false, baslik: `${ad(o)} ne yapsın?` });
    if (s === 0) {
      const i = await menu(o.hamleler.map(h => {
        const H = HAMLE[h], et = H.guc ? ((ETKI[H.tip] || {})[TUR[d.tur].tip] ?? 1) : undefined, renk = TIP[H.tip].renk;
        const ip = et === 0 ? '<i class="ip ip0">Etkisiz</i>' : et > 1 ? '<i class="ip ip2">Çok etkili</i>' : et < 1 ? '<i class="ip ip1">Az etkili</i>' : '';
        const alt = H.guc ? `Güç ${H.guc}${H.is ? ' · %' + H.is : ''}` : (H.d ? DURUM[H.d[0]].ad : 'Güçlendirme');
        return { html: `<div class="hm"><b>${H.ad}</b><span>${TIP[H.tip].ad} · ${alt}</span></div>${ip}`, cls: 'hamleB', stil: `border-color:${renk};background:linear-gradient(90deg,${renk}33,#ffffff 70%)` };
      }), { baslik: 'Hangi hamle?', baslangic: Math.min(S.sonHamle || 0, o.hamleler.length - 1), aciklama: o.hamleler.map(hamleAciklama) });
      if (i >= 0) { S.sonHamle = i; eylem = { t: 'hamle', h: o.hamleler[i] }; }
    } else if (s === 1) {
      const ids = cantaListesi(true);
      if (!ids.length) { await say('Çantan boş!', 1000); continue; }
      const i = await menu(ids.map(id => `${ESYA[id].ad} ×${O.canta[id]}`), { sutun: 2, baslik: 'Çanta (B: geri)' });
      if (i < 0) continue;
      const id = ids[i];
      if (ESYA[id].kure) {
        if (S.eg) { await say('Başka bir eğitmenin ottomonunu yakalayamazsın!', 1500); continue; }
        eylem = { t: 'kure', id };
      } else {
        const j = await menu(O.takim.map(yaratikSatiri), { panel: true, sutun: 1, baslik: `${ESYA[id].ad} kime?` });
        if (j < 0) continue;
        if (await esyaKullan(id, O.takim[j])) eylem = { t: 'esya' };
      }
    } else if (s === 2) {
      const i = await menu(O.takim.map(yaratikSatiri), { panel: true, sutun: 1, baslik: 'Kimi göndereceksin?' });
      if (i < 0) continue;
      if (i === S.oi) { await say(`${ad(o)} zaten savaşıyor!`, 1000); continue; }
      if (O.takim[i].hp <= 0) { await say(`${ad(O.takim[i])} savaşacak durumda değil!`, 1200); continue; }
      eylem = { t: 'degis', i };
    } else eylem = { t: 'kac' };
  }
  if (eylem.t === 'kac') {
    if (S.eg) { await say('Eğitmen savaşından kaçamazsın!', 1300); return null; }
    const sans = etkinStat('o').spd >= etkinStat('d').spd ? 1 : 0.6;
    if (Math.random() < sans) { bip(440, .08); bip(330, .1, 'square', .05, .08); await say('Güvenle kaçtın!', 900); return 'kacti'; }
    await say('Kaçamadın!', 1000);
  } else if (eylem.t === 'degis') {
    await Promise.all([say(`${ad(o)}, geri dön!`, 900), geriCagir('o')]);
    S.oi = eylem.i; S.mod.o = sifirMod(); S.gHP.o = oA().hp; S.katilan.add(S.oi);
    await Promise.all([say(`Haydi ${ad(oA())}!`, 1100), kureyleGonder('o', true)]);
  } else if (eylem.t === 'kure') {
    if (await kureAt(eylem.id)) return 'yakalandi';
  }
  const dh = dusmanHamle();
  let sira;
  if (eylem.t === 'hamle') {
    const H = HAMLE[eylem.h], DH = HAMLE[dh];
    let once;
    if ((H.once || 0) !== (DH.once || 0)) once = (H.once || 0) > (DH.once || 0);
    else { const so = etkinStat('o').spd, sd = etkinStat('d').spd; once = so === sd ? Math.random() < .5 : so > sd; }
    sira = once ? [['o', eylem.h], ['d', dh]] : [['d', dh], ['o', eylem.h]];
  } else sira = [['d', dh]];
  for (const [k, h] of sira) { const r = await saldir(k, h); if (r) return r === 'kes' ? null : r; }
  for (const k of ['o', 'd']) { const r = await turSonu(k); if (r) return r === 'kes' ? null : r; }
  return null;
}
function dusmanHamle() {
  const d = dA(), o = oA(), hs = d.hamleler;
  const sifaH = hs.find(h => HAMLE[h].sifa);
  if (sifaH && d.hp < stat(d).hp * .4 && Math.random() < .6) return sifaH;
  const durumHamle = hs.filter(h => HAMLE[h].d && !HAMLE[h].guc);
  if (durumHamle.length && !o.durum && Math.random() < .25) return durumHamle[0];
  if (Math.random() < 0.75) {
    let en = hs[0], ev = -1;
    for (const h of hs) {
      const H = HAMLE[h];
      const v = H.guc ? H.guc * ((ETKI[H.tip] || {})[TUR[o.tur].tip] ?? 1) * (H.tip === TUR[d.tur].tip ? 1.5 : 1) * ((H.is || 95) / 100) : 12;
      if (v > ev) { ev = v; en = h; }
    }
    return en;
  }
  return hs[Math.floor(Math.random() * hs.length)];
}
const onEk = kim => kim === 'd' ? (S.eg ? 'Rakip ' : S.efsane ? 'Efsanevi ' : 'Vahşi ') : '';
async function durumVer(kim, d) {
  const m = kim === 'o' ? oA() : dA();
  if (m.hp <= 0 || m.durum || DURUM[d].bagisik.includes(TUR[m.tur].tip)) return false;
  m.durum = d; if (d === 'uyku') m.uyku = rastgele(1, 3) + 1;
  await efektOynat('d_' + d, kim === 'o' ? 'd' : 'o');
  const metin = { yanik: 'yandı!', felc: 'felç oldu! Hareket etmekte zorlanabilir.', donma: 'buz kesti!', uyku: 'uykuya daldı!', zehir: 'zehirlendi!' }[d];
  await say(`${onEk(kim)}${ad(m)} ${metin}`, 1200);
  return true;
}
async function saldir(kim, hId) {
  const hk = kim === 'o' ? 'd' : 'o';
  const a = kim === 'o' ? oA() : dA(), h = kim === 'o' ? dA() : oA();
  if (a.hp <= 0) return null;
  const on = onEk(kim);
  // durum kontrolleri
  if (a.durum === 'uyku') {
    a.uyku--; if (a.uyku > 0) { await efektOynat('d_uyku', hk); await say(`${on}${ad(a)} mışıl mışıl uyuyor.`, 1000); return null; }
    a.durum = null; await say(`${on}${ad(a)} uyandı!`, 900);
  }
  if (a.durum === 'donma') {
    if (Math.random() < .25) { a.durum = null; await say(`${on}${ad(a)} buzları kırıp çözüldü!`, 1000); }
    else { await efektOynat('d_donma', hk); await say(`${on}${ad(a)} donmuş, kıpırdayamıyor!`, 1000); return null; }
  }
  if (a.durum === 'felc' && Math.random() < .25) { await efektOynat('d_felc', hk); await say(`${on}${ad(a)} felç oldu! Hareket edemiyor!`, 1000); return null; }
  const H = HAMLE[hId];
  if (typeof hamleAfisi === 'function') hamleAfisi(kim, hId);
  await bekle(420); // v15: hamle adı yazısı yok; tip rengi aurası ve efektler gösterir
  if (Math.random() * 100 >= (H.is || 95) + (H.guc ? 0 : 5)) { await say(`${on}${ad(a)} ıskaladı!`, 1000); return null; }
  if (!H.guc) {
    if (H.sifa) {
      const mx = stat(a).hp; if (a.hp >= mx) { await say('Ama canı zaten dolu!', 1000); return null; }
      await anim(kim, 'durum', 300); await efektOynat(H.fx, kim);
      const ic = Math.max(1, Math.floor(mx * H.sifa)); a.hp = Math.min(mx, a.hp + ic); melodi([660, 880]);
      darbeYazi('+' + ic, kim === 'd' ? 146 : 58, kim === 'd' ? 54 : 128, '#8aff9a', 1);
      await hpBekle(kim); await say(`${on}${ad(a)} ${ic} can kazandı!`, 1000);
      return null;
    }
    if (H.st) {
      const [hedef, st, deg] = H.st, tk = hedef === 'o' ? kim : hk, hm = tk === kim ? a : h;
      const eski = S.mod[tk][st], yeni = Math.max(-6, Math.min(6, eski + deg));
      if (yeni === eski) { await say('Ama hiçbir şey olmadı!', 1000); return null; }
      await anim(kim, 'durum', 300);
      await efektOynat(H.fx, kim);
      S.mod[tk][st] = yeni; bip(deg > 0 ? 880 : 300, .15, 'triangle', .06);
      await say(`${onEk(tk)}${ad(hm)} ${STAT_AD[st]} ${deg > 1 ? 'çok yükseldi!' : deg > 0 ? 'yükseldi!' : 'düştü!'}`, 1100);
      return null;
    }
    if (H.d) {
      if (h.durum || DURUM[H.d[0]].bagisik.includes(TUR[h.tur].tip)) { await say('Ama başarısız oldu!', 1000); return null; }
      await efektOynat(H.fx, kim);
      await durumVer(hk, H.d[0]); return null;
    }
    return null;
  }
  const etki = H.guc ? ((ETKI[H.tip] || {})[TUR[h.tur].tip] ?? 1) : 1;
  if (etki === 0) { await say(`${onEk(hk)}${ad(h)} üzerinde hiçbir etkisi yok!`, 1200); return null; }
  await hazirlik(kim, H.tip, H.guc);
  await anim(kim, 'vur', 200);
  await efektOynat(H.fx, kim);
  const as = etkinStat(kim), hs = etkinStat(hk);
  const stab = H.tip === TUR[a.tur].tip ? 1.5 : 1, kritik = Math.random() < 1 / 16;
  const vurus = H.cok ? rastgele(H.cok[0], H.cok[1]) : 1;
  for (let v = 1; v < vurus; v++) { await bekle(60); await efektOynat(H.fx, kim); }
  const hasar = Math.max(1, Math.floor((Math.floor((2 * a.lv / 5 + 2) * H.guc * as.atk / hs.def / 50) + 2) * stab * etki * (kritik ? 1.5 : 1) * (0.85 + Math.random() * 0.15))) * vurus;
  const oran = hasar / stat(h).hp, hx = hk === 'd' ? 146 : 58, hy = hk === 'd' ? 54 : 128;
  vurusDarbesi(hk, KONUM[hk], oran, etki, kritik, TIP[H.tip].renk);
  darbeSesi(oran, etki, kritik);
  S.izT[hk] = performance.now() + 420;
  h.hp = Math.max(0, h.hp - hasar);
  darbeYazi('-' + hasar, hx, hy, kritik ? '#ffd23a' : etki > 1 ? '#ff8a4a' : '#ffffff', 1 + Math.min(.7, oran));
  const ny = hy - 9 * (1 + Math.min(.7, oran)) - 4;
  if (kritik) darbeYazi('KRİTİK!', hx, ny, '#ffd23a', .9, 120);
  if (etki > 1) darbeYazi('ÇOK ETKİLİ!', hx, ny - (kritik ? 11 : 0), '#ff6a3a', .85, 200);
  else if (etki < 1) darbeYazi('az etkili', hx, ny, '#c8c8d8', .7, 160);
  await bekle(Math.max(0, DARBE.donma - performance.now()));
  anim(hk, 'hasar', 420);
  await hpBekle(hk); await bekle(120);
  // v15: kritik / çok etkili / az etkili yazı yerine görsel olarak (vurusDarbesi) gösterilir
  if (H.emme && a.hp > 0) { const ic = Math.max(1, Math.floor(hasar / 2)); a.hp = Math.min(stat(a).hp, a.hp + ic); await say(`${on}${ad(a)} ${ic} can emdi!`, 900); }
  if (H.geri && a.hp > 0) {
    const gt = Math.max(1, Math.floor(hasar * H.geri)); a.hp = Math.max(0, a.hp - gt); anim(kim, 'hasar', 300);
    await hpBekle(kim); await say(`${on}${ad(a)} geri tepmeden ${gt} hasar aldı!`, 900);
    if (a.hp <= 0) return kim === 'd' ? dusmanBayildi() : oyuncuBayildi();
  }
  if (h.hp <= 0) return hk === 'd' ? dusmanBayildi() : oyuncuBayildi();
  if (H.d && Math.random() < H.d[1]) await durumVer(hk, H.d[0]);
  if (H.st && Math.random() < (H.st[3] ?? 1)) {
    const [hedef, st, deg] = H.st, tk = hedef === 'o' ? kim : hk, hm = tk === kim ? a : h;
    const yeni = Math.max(-6, Math.min(6, S.mod[tk][st] + deg));
    if (yeni !== S.mod[tk][st]) { S.mod[tk][st] = yeni; await say(`${onEk(tk)}${ad(hm)} ${STAT_AD[st]} ${deg > 0 ? 'yükseldi!' : 'düştü!'}`, 1000); }
  }
  return null;
}
async function turSonu(kim) {
  const m = kim === 'o' ? oA() : dA();
  if (!m || m.hp <= 0 || (m.durum !== 'yanik' && m.durum !== 'zehir')) return null;
  const hs = Math.max(1, Math.floor(stat(m).hp / (m.durum === 'yanik' ? 16 : 8)));
  await efektOynat('d_' + m.durum, kim === 'o' ? 'd' : 'o');
  S.izT[kim] = performance.now() + 380; darbeYazi('-' + hs, kim === 'd' ? 146 : 58, kim === 'd' ? 54 : 128, m.durum === 'yanik' ? '#ff9a4a' : '#d080ff', .9);
  m.hp = Math.max(0, m.hp - hs); anim(kim, 'hasar', 300); await hpBekle(kim);
  await say(`${onEk(kim)}${ad(m)} ${m.durum === 'yanik' ? 'yanığı yüzünden acı çekiyor!' : 'zehirden zarar gördü!'}`, 1000);
  if (m.hp <= 0) return kim === 'd' ? dusmanBayildi() : oyuncuBayildi();
  return null;
}
async function dusmanBayildi() {
  const d = dA();
  bip(200, .3, 'triangle', .07); await anim('d', 'bayil', 500); S.dGoster = false;
  await say(`${onEk('d')}${ad(d)} bayıldı!`, 1100);
  const kazanc = Math.floor(TUR[d.tur].exp * d.lv / 4 * (S.eg ? 1.5 : 1));
  for (let i = 0; i < O.takim.length; i++) {
    const m = O.takim[i]; if (m.hp <= 0) continue;
    const x = S.katilan.has(i) ? kazanc : Math.floor(kazanc / 2);
    if (S.katilan.has(i)) emekVer(m, d);
    await xpVer(m, x, !S.katilan.has(i));
  }
  if (S.eg && S.di < S.d.length - 1) {
    S.di++; S.mod.d = sifirMod(); S.gHP.d = dA().hp; O.gorulen[dA().tur] = 1; S.katilan = new Set([S.oi]);
    await Promise.all([say(`${S.eg.ad}, ${ad(dA())} gönderdi!`, 1200), kureyleGonder('d', true)]);
    return 'kes';
  }
  return 'kazandi';
}
async function oyuncuBayildi() {
  const o = oA();
  bip(200, .3, 'triangle', .07); await anim('o', 'bayil', 500); S.oGoster = false;
  await say(`${ad(o)} bayıldı!`, 1100);
  if (!O.takim.some(m => m.hp > 0)) return 'kaybetti';
  let i;
  do { i = await menu(O.takim.map(yaratikSatiri), { panel: true, sutun: 1, baslik: 'Sıradaki ottomonunu seç', iptal: false }); } while (O.takim[i].hp <= 0);
  S.oi = i; S.mod.o = sifirMod(); S.gHP.o = oA().hp; S.katilan.add(i);
  await Promise.all([say(`Haydi ${ad(oA())}!`, 1100), kureyleGonder('o', true)]);
  return 'kes';
}
async function xpVer(m, x, sessiz) {
  if (m.lv >= 100) return;
  if (!sessiz) await say(`${ad(m)}, ${x} TP kazandı!`, 900);
  m.xp += x;
  while (m.lv < 100 && m.xp >= gerekenTP(m.lv + 1)) {
    const eskiMax = stat(m).hp; m.lv++; m.hp += stat(m).hp - eskiMax;
    melodi([659, 784, 988], .1);
    if (S && S.oGoster && oA() === m) seviyeEfekti();
    await say(`${ad(m)} seviye ${m.lv} oldu!`, 1200);
    for (const [l, h] of OGRENME[TUR[m.tur].og]) if (l === m.lv) await hamleOgren(m, h);
    const ev = TUR[m.tur].ev; if (ev && m.lv >= ev[1]) m.evrim = true;
  }
}
async function hamleOgren(m, h) {
  if (m.hamleler.includes(h)) return;
  if (m.hamleler.length < 4) { m.hamleler.push(h); melodi([784, 1047]); await say(`${ad(m)}, ${HAMLE[h].ad} hamlesini öğrendi!`, 1300); return; }
  await say(`${ad(m)}, ${HAMLE[h].ad} öğrenmek istiyor ama zaten 4 hamlesi var.`);
  const i = await menu([...m.hamleler.map(x => `${HAMLE[x].ad}<small style="background:${TIP[HAMLE[x].tip].renk}">${HAMLE[x].guc || '—'}</small>`), `${HAMLE[h].ad} öğrenmesin`], { iptal: false, baslik: `Hangi hamleyi unutsun? (Yeni: ${HAMLE[h].ad}, güç ${HAMLE[h].guc || '—'})` });
  if (i < 4) { const eski = m.hamleler[i]; m.hamleler[i] = h; await say(`1, 2 ve... Puf! ${ad(m)}, ${HAMLE[eski].ad} hamlesini unuttu ve ${HAMLE[h].ad} hamlesini öğrendi!`); }
  else await say(`${ad(m)}, ${HAMLE[h].ad} hamlesini öğrenmedi.`);
}
// Küre animasyonu: fırlat → ottomona çarp → sekip havada dur → kapak açılır, ışık ottomonu içine çeker → kapanır → yere düşüp seker → sallanır
const KURE_TEPE = { x: 126, y: 14 }, KURE_YER = { x: 144, y: 70 };
function kureFaz(faz, sure) { S.kure.faz = faz; S.kure.ft = performance.now(); S.kure.fs = sure; return bekle(sure); }
function kurePoz(now) {
  const K = S.kure, t = Math.min(1, (now - K.ft) / K.fs), e = t * t * (3 - 2 * t);
  switch (K.faz) {
    case 'at': return { x: 30 + (144 - 30) * t, y: 140 + (40 - 140) * t - Math.sin(t * Math.PI) * 46, rot: t * 9, kapak: 0 };
    case 'sek': return { x: 144 + (KURE_TEPE.x - 144) * e, y: 40 + (KURE_TEPE.y - 40) * t - Math.sin(t * Math.PI) * 14, rot: 9 + t * 5, kapak: 0 };
    case 'ac': return { x: KURE_TEPE.x, y: KURE_TEPE.y + Math.sin(now / 120) * 1.2, rot: 0, kapak: Math.min(1, t * 4) };
    case 'kapan': return { x: KURE_TEPE.x, y: KURE_TEPE.y, rot: 0, kapak: 1 - t };
    case 'dus': { const yy = t < .55 ? KURE_TEPE.y + (KURE_YER.y - KURE_TEPE.y) * (t / .55) ** 2 : t < .8 ? KURE_YER.y - Math.sin((t - .55) / .25 * Math.PI) * 10 : KURE_YER.y - Math.sin((t - .8) / .2 * Math.PI) * 4;
      return { x: KURE_TEPE.x + (KURE_YER.x - KURE_TEPE.x) * Math.min(1, t * 1.3), y: yy, rot: t * 3, kapak: 0 }; }
    case 'sallan': return { x: KURE_YER.x + (K.sallan ? Math.sin((now - K.sallan) / 70) * 2 : 0), y: KURE_YER.y, rot: K.sallan ? Math.sin((now - K.sallan) / 70) * .5 : 0, kapak: 0 };
    case 'kac': return { x: KURE_YER.x, y: KURE_YER.y, rot: 0, kapak: Math.min(1, t * 3) };
  }
  return { x: KURE_YER.x, y: KURE_YER.y, rot: 0, kapak: 0 };
}
function kureCiz(x, now) {
  const K = S.kure, P = kurePoz(now);
  const kr = { kure: '#e8443a', superKure: '#3a7ae8', ultraKure: '#2a2a2a' }[K.renk] || '#e8443a';
  // ışık huzmesi (kapak açıkken ottomona)
  if (K.faz === 'ac' && P.kapak > .5) {
    const t = Math.min(1, (now - K.ft) / K.fs);
    x.globalAlpha = .35 + .25 * Math.sin(now / 40); x.globalCompositeOperation = 'lighter';
    cokgen(x, [P.x - 2, P.y - 2, P.x + 2, P.y - 2, 144 + 24 * (1 - t), 50, 144 - 24 * (1 - t), 50], acik(kr, .4));
    x.globalAlpha = .5; cokgen(x, [P.x - 1, P.y - 2, P.x + 1, P.y - 2, 144 + 8, 48, 144 - 8, 48], '#ffffff');
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
  }
  if (K.faz === 'dus' || K.faz === 'sallan' || K.faz === 'kac') elips(x, KURE_YER.x, KURE_YER.y + 6, 6 - Math.max(0, (KURE_YER.y - P.y) / 12), 1.6, 'rgba(20,10,40,.3)');
  x.save(); x.translate(Math.round(P.x), Math.round(P.y)); x.scale(1.4, 1.4); x.rotate(P.rot);
  // alt yarı
  elips(x, 0, 0, 6, 6, '#1c1a2a'); x.fillStyle = '#f4f4f8'; x.beginPath(); x.arc(0, 0, 5, 0, Math.PI); x.fill();
  R(x, -5, -.6, 10, 1.4, '#1c1a2a');
  if (P.kapak > 0) { // açık ağız: içi parlıyor
    elips(x, 0, -.5, 4.6, 1.6 + P.kapak, '#fff8e0'); elips(x, 0, -.5, 3, 1 + P.kapak * .6, '#ffffff');
  }
  // kapak (üst yarı) arka menteşeden açılır
  x.save(); x.translate(-5, 0); x.rotate(-P.kapak * 1.9); x.translate(5, 0);
  x.fillStyle = '#1c1a2a'; x.beginPath(); x.arc(0, 0, 6, Math.PI, 0); x.fill();
  x.fillStyle = kr; x.beginPath(); x.arc(0, 0, 5, Math.PI, 0); x.fill();
  R(x, -3, -4, 2, 1, acik(kr, .5));
  if (K.renk === 'ultraKure') { R(x, -3, -4, 1, 3, '#ffd840'); R(x, 2, -4, 1, 3, '#ffd840'); }
  x.restore();
  elips(x, 0, 0, 1.9, 1.9, '#1c1a2a'); elips(x, 0, 0, 1.1, 1.1, K.tamam ? '#ffe14a' : K.faz === 'sallan' && K.sallan ? (Math.floor(now / 90) % 2 ? '#ff5a4a' : '#fff') : '#fff');
  x.restore();
}
async function kureAt(kureId) {
  const d = dA(), K = ESYA[kureId];
  O.canta[kureId]--;
  await say(`${K.ad} fırlattın!`, 500);
  S.kure = { sallan: 0, renk: kureId, faz: 'at', ft: performance.now(), fs: 420 };
  bip(700, .1); await bekle(420);
  // çarpma
  bip(180, .07, 'square', .08); anim('d', 'hasar', 240);
  patla({ x: 144, y: 40 }, 8, ['#ffffff', '#ffe0a0'], 50, { sekil: 'yildiz' });
  await kureFaz('sek', 420);
  // havada açıl, ışıkla içine çek
  bip(520, .12, 'triangle', .06); bip(780, .2, 'triangle', .05, .1);
  S.kure.cek = performance.now();
  await kureFaz('ac', 760);
  S.dGoster = false; S.kure.cek = 0; bip(500, .08);
  patla({ x: KURE_TEPE.x, y: KURE_TEPE.y }, 10, ['#ffffff', '#ffd0f0'], 40, { sekil: 'yildiz' });
  await kureFaz('kapan', 180);
  await kureFaz('dus', 640);
  bip(220, .05, 'square', .05);
  S.kure.faz = 'sallan'; S.kure.ft = performance.now(); S.kure.fs = 1;
  const mh = stat(d).hp;
  const durumBonus = d.durum === 'uyku' || d.durum === 'donma' ? 2 : d.durum ? 1.5 : 1;
  let p = ((3 * mh - 2 * d.hp) * TUR[d.tur].yak) / (3 * mh * 255) * K.kure * durumBonus;
  p = Math.min(1, p * 1.5 + 0.04);
  const yak = Math.random() < p, n = yak ? 3 : Math.floor(Math.random() * 3);
  await bekle(350);
  for (let i = 0; i < n; i++) { S.kure.sallan = performance.now(); bip(300, .06); await bekle(500); S.kure.sallan = 0; await bekle(350); }
  if (yak) {
    S.kure.tamam = true; melodi([523, 659, 784, 1047], .12); patla({ x: KURE_YER.x, y: KURE_YER.y - 2 }, 16, ['#ffe14a', '#ffffff'], 60, { sekil: 'yildiz' });
    MUZIK.cal('zafer');
    await say(`Yakaladın! ${ad(d)} artık senin!`);
    await say(`Mizacı: ${MIZAC[soyVer(d).mizac].ad}. ${soyYorumu(d)}.`, 1300);
    const yeni = !O.yakalanan[d.tur];
    O.yakalanan[d.tur] = 1; O.gorulen[d.tur] = 1;
    if (yeni) await say(`${ad(d)} Ottomon Defteri'ne kaydedildi!`, 1300);
    // Yakalamak da tecrübe kazandırır (savaşla yenmenin yarısı kadar)
    const kazanc = Math.max(1, Math.floor(TUR[d.tur].exp * d.lv / 4 * .5));
    for (let i = 0; i < O.takim.length; i++) {
      const m = O.takim[i]; if (m.hp <= 0) continue;
      await xpVer(m, S.katilan.has(i) ? kazanc : Math.floor(kazanc / 2), !S.katilan.has(i));
    }
    if (O.takim.length < 6) O.takim.push(d);
    else { O.kutu.push(d); await say(`Takımın dolu. ${ad(d)} Şifahane\'deki Emanet Sandığı\'na gönderildi.`); }
    S.kure = null; return true;
  }
  await kureFaz('kac', 260); S.kure = null; S.dGoster = true; bip(200, .1); patla(KONUM.d, 12, ['#ffffff', '#ffe0a0'], 70, { sekil: 'yildiz' }); anim('d', 'gir', 260);
  await say(['Hay aksi! Hemen kurtuldu!', 'Ah! Az kalsın yakalıyordun!', 'Neredeyse! Çok yaklaştın!'][n], 1100);
  return false;
}
async function evrimles(m) {
  const eski = m.tur, yeni = TUR[m.tur].ev[0];
  MUZIK.cal('evrim');
  // v18: evrim sahnesi hemen açılır; ottomon önce parlayarak belirir, sonra dönüşür
  durum = 'evrim'; E = { eski, yeni, t0: null, giris: performance.now(), sure: 4600, bitti: false };
  await say(`Ne? ${TUR[eski].ad} evrimleşiyor!`);
  dialogKapat(); E.t0 = performance.now();
  await bekle(E.sure);
  const eMax = stat(m).hp; m.tur = yeni; m.hp += stat(m).hp - eMax; E.bitti = true; E.t1 = performance.now();
  O.gorulen[yeni] = 1; O.yakalanan[yeni] = 1;
  melodi([523, 659, 784, 1047, 1319], .13);
  await say(`Tebrikler! ${TUR[eski].ad}, ${TUR[yeni].ad} oldu!`);
  for (const [l, h] of OGRENME[TUR[yeni].og]) if (l === m.lv) await hamleOgren(m, h);
  durum = 'dunya'; E = null;
  // zincirleme evrim (çok yüksek seviyede)
  const ev = TUR[m.tur].ev; if (ev && m.lv >= ev[1]) await evrimles(m);
}

// ------------------------------ SAVAŞ ARKA PLANLARI --------------------
const ARKA_ON = {};
function arkaPlan(ad2) {
  if (ARKA_ON[ad2]) return ARKA_ON[ad2];
  const c = tuval(192, 192), x = c.getContext('2d'), r = tohum(ad2.length * 99);
  const gok = (a, b, y = 100) => { const gr = x.createLinearGradient(0, 0, 0, y); gr.addColorStop(0, a); gr.addColorStop(1, b); x.fillStyle = gr; x.fillRect(0, 0, 192, y); };
  const tepe = (y, gen, renk, frek, faz) => { x.fillStyle = renk; x.beginPath(); x.moveTo(0, 192); for (let i = 0; i <= 192; i += 4) x.lineTo(i, y - Math.abs(Math.sin(i / frek + faz)) * gen); x.lineTo(192, 192); x.fill(); };
  const zemin = (y, a, b) => { R(x, 0, y, 192, 192 - y, a); for (let i = 0; i < 160; i++) R(x, Math.floor(r() * 192), y + Math.floor(r() * (192 - y)), 2, 1, b); };
  const bulut = (cx, cy, s) => { for (const [dx, dy, rr] of [[0, 0, 6], [7, -2, 7], [14, 0, 6], [7, 2, 5]]) elips(x, cx + dx * s, cy + dy * s, rr * s, rr * s * .7, '#ffffff'); };
  const platform = (px, py, rx, ry, a, b2, c2) => { elips(x, px, py + 2, rx, ry, c2); elips(x, px, py, rx, ry, a); elips(x, px, py - 1, rx - 4, ry - 2.5, b2); };
  switch (ad2) {
    case 'cayir': gok('#7ac8f8', '#d8f2ff', 92); bulut(20, 20, 1); bulut(120, 34, .8); tepe(84, 18, '#8ad07a', 30, 0); tepe(92, 10, '#6ab85a', 22, 2); zemin(92, '#a8dc80', '#8ac868'); platform(144, 72, 38, 9, '#8cc46a', '#a7d987', '#5a8a3a'); platform(52, 150, 48, 11, '#8cc46a', '#a7d987', '#5a8a3a'); break;
    case 'orman': gok('#5aa070', '#a8d8a0', 92); for (let i = 0; i < 9; i++) { const tx = i * 24 + r() * 8; R(x, tx + 7, 40, 5, 60, '#3a2a1a'); elips(x, tx + 10, 40, 16, 22, i % 2 ? '#2a5a3a' : '#1f4a30'); } for (let i = 0; i < 5; i++) { x.globalAlpha = .15; cokgen(x, [30 + i * 35, 0, 40 + i * 35, 0, 20 + i * 35, 100, 10 + i * 35, 100], '#fffbd0'); x.globalAlpha = 1; } zemin(92, '#6aa850', '#5a9040'); platform(144, 72, 38, 9, '#5a9040', '#7ab860', '#3a6a2a'); platform(52, 150, 48, 11, '#5a9040', '#7ab860', '#3a6a2a'); break;
    case 'sahil': gok('#6ab8f0', '#d0ecff', 64); bulut(30, 18, 1); bulut(140, 26, 1.1); R(x, 0, 60, 192, 22, '#3c8ad4'); for (let i = 0; i < 30; i++) R(x, Math.floor(r() * 190), 62 + Math.floor(r() * 18), 4, 1, '#8ad0f8'); R(x, 0, 80, 192, 3, '#e8f8ff'); zemin(83, '#f0dca0', '#e0c486'); platform(144, 72, 38, 9, '#e0c486', '#f8e8b8', '#b8985a'); platform(52, 150, 48, 11, '#e0c486', '#f8e8b8', '#b8985a'); break;
    case 'magara': R(x, ...TR(), '#2e2420'); for (let i = 0; i < 14; i++) { const sx = r() * 192; cokgen(x, [sx - 6, 0, sx + 6, 0, sx, 14 + r() * 20], '#4a3a32'); } for (let i = 0; i < 6; i++) { const kx = r() * 192, ky = 50 + r() * 40; cokgen(x, [kx - 4, ky + 10, kx, ky - 8, kx + 4, ky + 10], '#5ac8e8'); elips(x, kx, ky + 2, 8, 8, 'rgba(90,200,232,.15)'); } zemin(92, '#5a4a40', '#483a32'); platform(144, 72, 38, 9, '#6e5c50', '#86725f', '#3a2e28'); platform(52, 150, 48, 11, '#6e5c50', '#86725f', '#3a2e28'); break;
    case 'volkan': gok('#4a1010', '#e8601a', 92); cokgen(x, [40, 92, 100, 20, 120, 20, 180, 92], '#3a1a14'); elips(x, 110, 22, 12, 4, '#ff8a2a'); for (let i = 0; i < 20; i++) R(x, Math.floor(r() * 192), Math.floor(r() * 80), 1, 1, '#ffb04a'); zemin(92, '#4a2e28', '#3a2420'); for (let i = 0; i < 6; i++) R(x, Math.floor(r() * 180), 100 + Math.floor(r() * 80), 8, 1, '#e8501a'); platform(144, 72, 38, 9, '#5e3e36', '#764c40', '#2a1a14'); platform(52, 150, 48, 11, '#5e3e36', '#764c40', '#2a1a14'); break;
    case 'kar': gok('#a8c8e8', '#e8f4fc', 92); cokgen(x, [0, 92, 40, 30, 80, 92], '#d8e8f4'); cokgen(x, [30, 50, 40, 30, 50, 50], '#ffffff'); cokgen(x, [70, 92, 130, 18, 190, 92], '#c8dcee'); cokgen(x, [115, 38, 130, 18, 145, 38], '#ffffff'); zemin(92, '#eef4fb', '#d8e6f4'); platform(144, 72, 38, 9, '#d8e6f4', '#ffffff', '#a8c0d8'); platform(52, 150, 48, 11, '#d8e6f4', '#ffffff', '#a8c0d8'); break;
    case 'yayla': gok('#6ab4f0', '#e0f4ff', 92); bulut(30, 16, 1); bulut(130, 28, .9); tepe(76, 26, '#9aa8d8', 40, 1); tepe(84, 14, '#7ec46a', 26, 3); tepe(92, 8, '#68b058', 18, 0); zemin(92, '#9ad87a', '#80c464'); for (let i = 0; i < 30; i++) R(x, Math.floor(r() * 192), 96 + Math.floor(r() * 90), 1, 1, ['#ffffff', '#ffd84a', '#ff8ab0'][i % 3]); platform(144, 72, 38, 9, '#80c464', '#a8e088', '#4e8a3a'); platform(52, 150, 48, 11, '#80c464', '#a8e088', '#4e8a3a'); break;
    case 'sehir': gok('#3a2a6a', '#f09a6a', 92); { const kb = (cx, by, rr, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, by, rr, rr * .95, 0, Math.PI, 0); x.fill(); R(x, cx - .5, by - rr - 6, 1, 6, '#e8b84a'); elips(x, cx, by - rr - 3, 1.3, 1.3, '#e8b84a'); };
      for (let i = 0; i < 7; i++) { const bx = i * 30 - 6, bh = 22 + Math.floor(r() * 16), c = i % 2 ? '#2a2448' : '#342c58'; R(x, bx, 92 - bh, 26, bh, c); kb(bx + 13, 92 - bh, 10, c); for (let wx = bx + 4; wx < bx + 24; wx += 6) { R(x, wx, 92 - bh + 6, 3, 5, r() < .7 ? '#ffd870' : '#8ac8ff'); elips(x, wx + 1.5, 92 - bh + 6, 1.5, 1.2, '#ffd870'); } }
      R(x, 88, 30, 12, 62, '#2a2448'); cokgen(x, [86, 30, 102, 30, 94, 10], '#3a3460'); R(x, 93.5, 5, 1, 5, '#e8b84a'); for (let wy = 40; wy < 86; wy += 10) R(x, 92, wy, 3, 4, '#ffd870'); } zemin(92, '#8a8aa0', '#74748a'); for (let i = 0; i < 192; i += 24) R(x, i, 140, 14, 2, '#e8e8f0'); platform(144, 72, 38, 9, '#74748a', '#9a9ab0', '#4a4a5e'); platform(52, 150, 48, 11, '#74748a', '#9a9ab0', '#4a4a5e'); break;
    case 'bataklik': gok('#4a5a4a', '#b8c8a8', 92); for (let i = 0; i < 7; i++) { const tx = i * 30 + r() * 10; R(x, tx + 6, 40, 4, 55, '#2a2a22'); for (const [a2, b2] of [[-8, 48], [16, 44], [-4, 60]]) { x.strokeStyle = '#2a2a22'; x.lineWidth = 2; x.beginPath(); x.moveTo(tx + 8, b2 + 8); x.lineTo(tx + 8 + a2, b2); x.stroke(); } } zemin(92, '#4a5e3a', '#3e5030'); for (let i = 0; i < 8; i++) { elips(x, r() * 192, 100 + r() * 80, 6, 2, '#3a5a4a'); elips(x, r() * 192, 100 + r() * 80, 3, 1.4, '#6aaa4a'); } platform(144, 72, 38, 9, '#5a6e40', '#76885a', '#2e3a22'); platform(52, 150, 48, 11, '#5a6e40', '#76885a', '#2e3a22'); x.fillStyle = 'rgba(220,235,210,.12)'; x.fillRect(0, 50, 192, 60); break;
    case 'perili': gok('#0c0a28', '#3a2a5a', 92); for (let i = 0; i < 50; i++) R(x, Math.floor(r() * 192), Math.floor(r() * 85), 1, 1, r() < .7 ? '#ffffff' : '#c8b8ff'); elips(x, 150, 26, 15, 15, '#f8f0c8'); elips(x, 146, 23, 12, 12, '#fffbe8'); elips(x, 153, 30, 3, 2, '#e8dca8'); tepe(88, 12, '#1e1838', 28, 1); for (const gx of [12, 40, 168]) { R(x, gx, 70, 10, 20, '#2a2440'); elips(x, gx + 5, 70, 5, 4, '#2a2440'); } zemin(92, '#2e2a44', '#262238'); platform(144, 72, 38, 9, '#3a3654', '#4e4a6e', '#1a1830'); platform(52, 150, 48, 11, '#3a3654', '#4e4a6e', '#1a1830'); break;
    case 'zirve': gok('#2a5ab8', '#c8e4ff', 92); cokgen(x, [-10, 92, 40, 20, 90, 92], '#8a8ea8'); cokgen(x, [28, 40, 40, 20, 52, 40], '#ffffff'); cokgen(x, [60, 92, 120, 10, 190, 92], '#9a9eb8'); cokgen(x, [104, 34, 120, 10, 136, 34], '#ffffff'); for (const [bx, by2, s2] of [[10, 70, 1.3], [90, 78, 1.6], [160, 66, 1.2]]) bulut(bx, by2, s2); zemin(92, '#a39a8e', '#8e857a'); platform(144, 72, 38, 9, '#8e857a', '#b8b0a4', '#5a544c'); platform(52, 150, 48, 11, '#8e857a', '#b8b0a4', '#5a544c'); break;
    case 'tapinak': gok('#2a1a5a', '#8a6ab8', 92); for (let i = 0; i < 40; i++) R(x, Math.floor(r() * 192), Math.floor(r() * 80), 1, 1, '#ffffff'); for (const px of [10, 60, 150, 180]) { R(x, px, 20, 12, 72, '#d8d0e8'); R(x, px, 20, 4, 72, '#f4f0fa'); R(x, px - 3, 16, 18, 5, '#c8c0d8'); } zemin(92, '#e6e0ee', '#cfc6dc'); platform(144, 72, 38, 9, '#cfc6dc', '#f4f0fa', '#8a80a0'); platform(52, 150, 48, 11, '#cfc6dc', '#f4f0fa', '#8a80a0'); break;
  }
  return ARKA_ON[ad2] = c;
}

// ------------------------------ ÇİZİM -------------------------------
function yazi(m, x, y, boyut = 7, renk = '#222', hiza = 'left', kalin = true) {
  g.font = `${kalin ? 'bold ' : ''}${boyut}px system-ui, sans-serif`; g.textAlign = hiza; g.fillStyle = renk; g.fillText(m, x, y);
}
function konturYazi(m, x, y, boyut, renk, kontur, hiza = 'center') {
  g.font = `900 ${boyut}px system-ui, sans-serif`; g.textAlign = hiza; g.lineJoin = 'round';
  g.strokeStyle = kontur; g.lineWidth = boyut / 4; g.strokeText(m, x, y); g.fillStyle = renk; g.fillText(m, x, y);
}
// Ortam parçacıkları (dünya)
let ORTAM = [];
function ortamSifirla() { ORTAM = []; }
function ortamGuncelle(dt) {
  const tur = harita().ortam; if (!tur || tur === 'karanlik') return;
  const s = dt / 1000;
  const hedef = Math.round({ yaprak: 10, kul: 22, kar: 45, isilti: 18, sis: 9, gece: 14 }[tur] * LW * LH / 36864); // v17: tam ekran alanına göre
  while (ORTAM.length < hedef) {
    const p = { x: -OX + Math.random() * (LW + 8) - 4, y: tur === 'kul' ? LH - OY + 4 : -OY - 4 - Math.random() * (LH - 2), t: Math.random() * 6 };
    if (tur === 'isilti' || tur === 'gece') { p.y = -OY + Math.random() * LH; p.omur = 2 + Math.random() * 3; p.yas = 0; if (tur === 'isilti') p.omur = 1 + Math.random(); }
    if (tur === 'sis') { p.x = ORTAM.length < hedef - 1 ? -OX + Math.random() * (LW + 68) - 60 : -OX - 70; p.y = -OY + Math.random() * (LH + 8) - 4; p.r = 22 + Math.random() * 22; p.v = 4 + Math.random() * 6; }
    if (!ORTAM.length || Math.random() < .5) ORTAM.push(p); else ORTAM.push(p);
  }
  for (const p of ORTAM) {
    p.t += s;
    if (tur === 'yaprak') { p.y += 18 * s; p.x += Math.sin(p.t * 2) * 12 * s + 6 * s; }
    if (tur === 'kar') { p.y += 26 * s; p.x += Math.sin(p.t * 1.5) * 8 * s - 4 * s; }
    if (tur === 'kul') { p.y -= 22 * s; p.x += Math.sin(p.t * 3) * 10 * s; }
    if (tur === 'isilti') p.yas += s;
    if (tur === 'gece') { p.yas += s; p.x += Math.sin(p.t * .9) * 6 * s; p.y += Math.cos(p.t * 1.3) * 5 * s; }
    if (tur === 'sis') p.x += p.v * s;
  }
  ORTAM = ORTAM.filter(p => tur === 'isilti' || tur === 'gece' ? p.yas < p.omur : tur === 'sis' ? p.x < 260 + 2 * OX : (p.y < LH - OY + 8 && p.y > -OY - LH - 8));
}
function ortamCiz(x) {
  const tur = harita().ortam; if (!tur) return;
  for (const p of ORTAM) {
    if (tur === 'yaprak') { R(x, Math.round(p.x), Math.round(p.y), 2, 1, (p.t % 2) > 1 ? '#5aae46' : '#d8a040'); R(x, Math.round(p.x) + 1, Math.round(p.y) + 1, 1, 1, '#3a8a32'); }
    if (tur === 'kar') R(x, Math.round(p.x), Math.round(p.y), p.t % 3 > 1.5 ? 2 : 1, p.t % 3 > 1.5 ? 2 : 1, '#ffffff');
    if (tur === 'kul') R(x, Math.round(p.x), Math.round(p.y), 1, 1, p.t % 1 > .5 ? '#ffb04a' : '#e8501a');
    if (tur === 'sis') { x.globalAlpha = .13; elips(x, p.x, p.y, p.r, p.r * .45, '#e8f0dc'); elips(x, p.x + p.r * .4, p.y - p.r * .15, p.r * .6, p.r * .3, '#f4f8ec'); x.globalAlpha = 1; }
    if (tur === 'gece') { const a = Math.sin(p.yas / p.omur * Math.PI); x.globalAlpha = a * .35; elips(x, p.x, p.y, 3, 3, '#d8ff7a'); x.globalAlpha = a; R(x, Math.round(p.x), Math.round(p.y), 1, 1, '#f4ffb0'); x.globalAlpha = 1; }
    if (tur === 'isilti') { const a = Math.sin(p.yas / p.omur * Math.PI); x.globalAlpha = a; R(x, Math.round(p.x) - 1, Math.round(p.y), 3, 1, '#f8e8ff'); R(x, Math.round(p.x), Math.round(p.y) - 1, 1, 3, '#f8e8ff'); x.globalAlpha = 1; }
  }
}
let kamera = { x: 0, y: 0 }, NAMAZ_DURUS = null;
function dunyaCiz(now) {
  if (typeof DUNYA25 === 'function' && DUNYA25(now)) return;
  const h = harita(), x = b;
  let px = O.x * 16, py = O.y * 16;
  if (hareket) { px += hareket.dx * 16 * hareket.t; py += hareket.dy * 16 * hareket.t; }
  let cx = px + 8 - 96, cy = py + 8 - 96;
  cx = h.W * 16 <= 192 ? (h.W * 16 - 192) / 2 : Math.max(0, Math.min(h.W * 16 - 192, cx));
  cy = h.H * 16 <= 192 ? (h.H * 16 - 192) / 2 : Math.max(0, Math.min(h.H * 16 - 192, cy));
  cx = Math.round(cx); cy = Math.round(cy); kamera = { x: cx, y: cy };
  const kare = Math.floor(now / 260);
  const x0 = Math.floor(cx / 16), y0 = Math.floor(cy / 16);
  for (let y = y0; y <= y0 + 12; y++) for (let xx = x0; xx <= x0 + 12; xx++) x.drawImage(karoGetir(h, xx, y, kare), xx * 16 - cx, y * 16 - cy);
  const gorunenBina = (h.binalar || []).filter(b => b.x * 16 - cx < 200 && (b.x + b.w) * 16 - cx > -8 && b.y * 16 - cy < 200 && (b.y + 3) * 16 - cy > -80);
  for (const b of gorunenBina) binaGolge(x, b, cx, cy);
  if (h.ic) icIsikHuzmesi(x, h, cx, cy, now);
  // yerdeki eşyalar
  for (const e of h.esya) if (!O.alinan[e.id]) {
    const ex = e.x * 16 - cx, ey = e.y * 16 - cy, z = Math.sin(now / 300 + e.x) > .6 ? 1 : 0;
    elips(x, ex + 8, ey + 13, 4, 1.5, 'rgba(0,0,0,.25)');
    elips(x, ex + 8, ey + 8 - z, 4.5, 4.5, '#2a2238'); elips(x, ex + 8, ey + 8 - z, 3.6, 3.6, '#ffffff');
    x.fillStyle = e.esya.includes('ure') ? '#e8443a' : '#3a8ae8'; x.beginPath(); x.arc(ex + 8, ey + 8 - z, 3.6, Math.PI, 0); x.fill();
    R(x, ex + 4, ey + 7.5 - z, 8, 1, '#2a2238'); R(x, ex + 7, ey + 7 - z, 2, 2, '#ffffff');
  }
  // varlıklar
  const varliklar = gorunenBina.map(b => ({ y: (b.y + 2) * 16 + 1, ciz: () => { const r = binaResmi(b); x.drawImage(r, b.x * 16 - 4 - cx, b.y * 16 - (r.ust || 26) - cy, r.width / 2, r.height / 2); } }));
  for (const n of h.npc) {
    if (!gorunur(n)) continue;
    let nx = n.x * 16, ny = n.y * 16, k2 = 0;
    if (n.anim) { const k = Math.min(1, (now - n.anim.t0) / 180); nx += n.anim.dx * 16 * k; ny += n.anim.dy * 16 * k; k2 = k > .12 && k < .78 ? ((n.x + n.y) % 2 ? 1 : 3) : 0; }
    if (n.yaratik) {
      varliklar.push({ y: ny, ciz: () => {
        const z = Math.sin(now / 400) * 2, T = TUR[n.yaratik], v = T.s.v || '#ffffff';
        x.globalAlpha = .25 + Math.sin(now / 250) * .1; elips(x, nx - cx + 8, ny - cy + 12, 14, 5, v); x.globalAlpha = 1;
        elips(x, nx - cx + 8, ny - cy + 15, 8, 2.4, 'rgba(0,0,0,.28)');
        x.drawImage(kucukResim(n.yaratik), nx - cx - 8, ny - cy - 18 + z, 32, 32);
        if (Math.floor(now / 160) % 3 === 0) R(x, nx - cx + 8 + Math.sin(now / 90) * 12, ny - cy - 10 + Math.cos(now / 130) * 9, 1, 1, '#ffffff');
      } });
      continue;
    }
    varliklar.push({ y: ny, ciz: () => {
      elips(x, nx - cx + 8, ny - cy + 15, 5, 1.6, 'rgba(0,0,0,.22)');
      x.drawImage(kisiResmi(n.stil, n.yon, n.durus || k2), nx - cx, ny - cy - 5, 16, 20);
      if (n.unlem) { kutuCiz(x, nx - cx + 4, ny - cy - 17, 8, 10, 2, '#fff', '#222', 1); R(x, nx - cx + 7, ny - cy - 15, 2, 4, '#e03a3a'); R(x, nx - cx + 7, ny - cy - 10, 2, 1.5, '#e03a3a'); }
    } });
  }
  // yürüme döngüsü: her adımda önce açılma (sol/sağ sırayla), sonra toparlanma; toparlanırken gövde 1 piksel yükselir
  const ft = hareket ? hareket.t : 0, adim = hareket ? (ft > .12 && ft < .78 ? (adimSay % 2 ? 1 : 3) : 0) : 0, zipla = 0; // v11: zıplama yok, akıcı adım
  varliklar.push({ y: py, ciz: () => {
    elips(x, px - cx + 8, py - cy + 15, zipla ? 4.4 : 5, 1.6, 'rgba(0,0,0,.22)');
    if (hareket) yuruTozu(x, px - cx, py - cy, ft, hareket, karoAl(h, O.x, O.y));
    x.drawImage(kisiResmi(OYUNCU_STIL, O.yon, NAMAZ_DURUS || adim), px - cx, py - cy - 5 + zipla, 16, 20);
    oltaCiz(x, px - cx, py - cy, now);
    const t = karoAl(h, O.x, O.y);
    if (!hareket && OTLUK.includes(t)) x.drawImage(karoGetir(h, O.x, O.y, kare), 0, 10, 16, 6, px - cx, py - cy + 10, 16, 6);
  } });
  if (typeof ekVarliklar === 'function') ekVarliklar(varliklar, x, h, cx, cy, now);
  varliklar.sort((a, c) => a.y - c.y).forEach(v => v.ciz());
  // gezinen bulut gölgeleri (açık hava)
  if (!h.ortam || h.ortam === 'yaprak' || h.ortam === 'kar') {
    x.fillStyle = 'rgba(24,30,70,.09)';
    for (let i = 0; i < 3; i++) {
      const gw = h.W * 16 + 260, wx = ((now * .011 + i * 233) % gw) - 130, wy = (i * 157 + 40) % (h.H * 16);
      for (const [a, c, rx, ry] of [[0, 0, 46, 20], [30, -8, 30, 16], [-28, 6, 28, 13]]) { x.beginPath(); x.ellipse(wx - cx + a, wy - cy + c, rx, ry, 0, 0, Math.PI * 2); x.fill(); }
    }
  }
  ortamCiz(x);
  isikTonu(x, h);
  const oyuncuIsik = [px - cx + 8, py - cy + 6];
  if (h.ortam === 'karanlik') isikKatmani(x, 'rgba(10,6,14,.86)', [[...oyuncuIsik, 56], ...isikKaynaklari(h, cx, cy, kare)], '#7ae8f8');
  if (h.ortam === 'gece') isikKatmani(x, 'rgba(18,14,52,.62)', [[...oyuncuIsik, 42], ...isikKaynaklari(h, cx, cy, kare)], '#ffd890');
  if (h.ic) isikKatmani(x, 'rgba(36,18,8,.30)', [[...oyuncuIsik, 46], ...isikKaynaklari(h, cx, cy, kare)], '#ffc870');
  if (h.ortam === 'sis') { x.fillStyle = 'rgba(200,214,190,.14)'; x.fillRect(...TR()); }
  if (h.ortam === 'kul') { x.fillStyle = 'rgba(255,80,20,.08)'; x.fillRect(...TR()); }
  if (h.ortam === 'kar') { x.fillStyle = 'rgba(200,225,255,.06)'; x.fillRect(...TR()); }
  x.drawImage(vinyet(), ...TR());
}
// Işık kaynakları: lamba, çeşme, kristal, kapı pencereleri
// Adım tozu: koşarken ve kum/toprak yolda belirgin, çimende yaprakçık
function yuruTozu(x, sx, sy, t, hr, zemin) {
  const kosu = tus.B, kum = 'KP0vdCN'.includes(zemin), ot = OTLUK.includes(zemin);
  if (!kosu && !kum && !ot) return;
  const a = (1 - t) * (kosu ? .7 : .45), ax = sx + 8 - hr.dx * 7, ay = sy + 15 - hr.dy * 5;
  x.globalAlpha = a;
  const renk = ot ? '#8ad86a' : zemin === 'N' ? '#ffffff' : '#e8dcc0';
  for (let i = 0; i < (kosu ? 3 : 2); i++) { const r2 = 1 + t * 2.4 + i * .4; elips(x, ax + (i - 1) * 3 * (1 + t) - hr.dx * t * 4, ay - t * 3 - i, r2, r2 * .8, renk); }
  x.globalAlpha = 1;
}
function isikKaynaklari(h, cx, cy, kare) {
  const l = [], x0 = Math.floor(cx / 16) - 2, y0 = Math.floor(cy / 16) - 2;
  for (let y = y0; y <= y0 + 16; y++) for (let x = x0; x <= x0 + 16; x++) {
    const t = karoAl(h, x, y); if (!t) continue;
    const sx = x * 16 - cx + 8, sy = y * 16 - cy;
    if (t === 'e') l.push([sx, sy + 3, 40 + (kare % 3 === 0 ? 2 : 0), 1]);
    else if (t === 'Q') l.push([sx, sy + 8, 26, 0]);
    else if (t === 'k') l.push([sx, sy + 9, 26, 2]);
    else if (t === 'w' || KAPI.includes(t)) l.push([sx, sy + 8, 14, 1]);
    else if (t === '6' || t === '/') l.push([sx, sy + 9, 44 + (kare % 3 === 0 ? 3 : 0), 1]);
    else if (t === '&') l.push([sx, sy + 6, 30 + (kare % 2), 1]);
    else if (t === '!') l.push([sx, sy + 16, 40, 0]);
    else if (t === '9') l.push([sx, sy + 8, 30, 2]);
    else if (t === '=') l.push([sx, sy + 4, 30, 0]);
  }
  return l;
}
const ISIK_TUVAL = tuval(192, 192);
function isikKatmani(x, renk, isiklar, parilti) {
  const c = ISIK_TUVAL.getContext('2d');
  c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 192, 192); c.fillStyle = renk; c.fillRect(...TR());
  c.globalCompositeOperation = 'destination-out';
  for (const [lx, ly, r] of isiklar) { const gr = c.createRadialGradient(lx, ly, r * .2, lx, ly, r); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.55, 'rgba(0,0,0,.65)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(lx - r, ly - r, r * 2, r * 2); }
  x.drawImage(ISIK_TUVAL, 0, 0);
  x.save(); x.globalCompositeOperation = 'lighter';
  for (const [lx, ly, r, tur] of isiklar) {
    if (!tur) continue; const rr = r * .6, renk2 = tur === 2 ? '#7ae8f8' : parilti;
    const gr = x.createRadialGradient(lx, ly, 0, lx, ly, rr); gr.addColorStop(0, renk2 + '40'); gr.addColorStop(1, renk2 + '00'); x.fillStyle = gr; x.fillRect(lx - rr, ly - rr, rr * 2, rr * 2);
  }
  x.restore();
}
let VINYET = null;
function vinyet() {
  if (VINYET) return VINYET;
  VINYET = tuval(192, 192); const c = VINYET.getContext('2d');
  const gr = c.createRadialGradient(96, 96, 70, 96, 96, 140); gr.addColorStop(0, 'rgba(10,8,30,0)'); gr.addColorStop(1, 'rgba(10,8,30,.32)');
  c.fillStyle = gr; c.fillRect(...TR()); return VINYET;
}
function dunyaHUD(now) {
  for (const [ex, ey, m] of binaEtiketleri(harita())) {
    const sx = ex * 16 - kamera.x, sy = ey * 16 - kamera.y; if (sx < -30 || sx > 222 || sy < -10 || sy > 200) continue;
    g.font = 'bold 6px system-ui, sans-serif'; const w = g.measureText(m).width + 6;
    kutuCiz(g, sx - w / 2, sy - 5, w, 9, 2, '#fffdf4', '#3a3552', 1); yazi(m, sx, sy + 2, 6, '#3a3552', 'center');
  }
  g._st(4, 0, 0, 4, 4 * RX, 0); // v17: bundan sonrası (konum, vakit, mini harita) ekranın üstüne yapışır
  if (banner && now < banner.son) {
    const k = Math.min(1, (banner.son - now) / 300, (now - (banner.son - 2400)) / 300);
    g.globalAlpha = Math.max(0, k); kutuCiz(g, 4, 25, 112, 17, 3, '#fffdf4', '#3a3552'); yazi('📍 ' + banner.m, 9, 36.5, 8, '#3a3552'); // v22: MENÜ tuşunun altında g.globalAlpha = 1;
  }
}
function hpKutu(x, y, w, m, gHP, oyuncu, iz) {
  const max = stat(m).hp, oran = Math.max(0, Math.min(1, gHP / max));
  const yk = oyuncu ? 34 : 24;
  kutuCiz(g, x + 1.5, y + 2, w, yk, 4, 'rgba(10,6,30,.35)');
  const zg = g.createLinearGradient(0, y, 0, y + yk); zg.addColorStop(0, '#ffffff'); zg.addColorStop(1, '#ece6d8');
  kutuCiz(g, x, y, w, yk, 4, zg, '#1d2f66', 1.8);
  g.strokeStyle = '#e8c060'; g.lineWidth = .7; g.beginPath(); g.roundRect(x + 1.6, y + 1.6, w - 3.2, yk - 3.2, 3); g.stroke();
  for (const [kx, ky] of [[x + 2.4, y + yk - 2.4], [x + w - 2.4, y + yk - 2.4]]) { cokgen(g, [kx, ky - 1.6, kx + 1.6, ky, kx, ky + 1.6, kx - 1.6, ky], '#c8902a'); }
  R(g, x + 3, y + 1.5, w - 6, .6, 'rgba(255,255,255,.9)');
  yazi(ad(m), x + 5, y + 9.5, 7, '#2a2640'); 
  kutuCiz(g, x + w - 24, y + 3.5, 20, 8, 2.5, '#2e2a48'); yazi('Sv.' + m.lv, x + w - 14, y + 9.3, 5.8, '#ffe28a', 'center');
  kutuCiz(g, x + 4, y + 12.5, w - 9, 7, 3, '#2e2a48');
  yazi('CAN', x + 6.5, y + 18, 4.6, '#ffc040');
  kutuCiz(g, x + 17, y + 14, w - 23.5, 4, 2, '#5a5670');
  const izO = Math.max(0, Math.min(1, (iz || 0) / max));
  if (izO > oran + .002) { const t = Math.floor(performance.now() / 70) % 2; kutuCiz(g, x + 17, y + 14, Math.max(3, (w - 23.5) * izO), 4, 2, t ? '#fff4e0' : '#ff5a3a'); }
  if (oran > 0) { const hg = g.createLinearGradient(0, y + 14, 0, y + 18); hg.addColorStop(0, acik(hpRenk(oran), .35)); hg.addColorStop(.5, hpRenk(oran)); hg.addColorStop(1, koyu(hpRenk(oran), .75)); kutuCiz(g, x + 17, y + 14, Math.max(3, (w - 23.5) * oran), 4, 2, hg); }
  if (oyuncu) {
    yazi(`${Math.ceil(gHP)} / ${max}`, x + w - 6, y + 27, 7, '#333', 'right');
    const a = gerekenTP(m.lv), bb = gerekenTP(m.lv + 1), xo = Math.max(0, Math.min(1, (m.xp - a) / (bb - a)));
    yazi('TP', x + 5, y + 32.2, 4, '#3a8ad8'); kutuCiz(g, x + 12, y + 29.6, w - 17, 2.6, 1.2, '#d0cce0'); if (xo > 0) kutuCiz(g, x + 12, y + 29.6, Math.max(2, (w - 17) * xo), 2.6, 1.2, '#4aa8f0');
  }
  const t = TIP[TUR[m.tur].tip]; kutuCiz(g, x + 4, y - 5, 24, 7, 2, t.renk); yazi(t.ad, x + 16, y, 5, '#fff', 'center');
  if (m.durum) { const dd = DURUM[m.durum]; kutuCiz(g, x + 30, y - 5, 16, 7, 2, dd.renk); yazi(dd.kisa, x + 38, y, 5, '#fff', 'center'); }
}
// v17: 192'lik bir resmi kareye çizer, kenar satır/sütunlarını uzatarak taşan ekranı da doldurur
function kenarUzat(x, im) {
  const s = im.width / 192;
  const m = 14, ust = OY + m, alt = LH - 192 - OY + m, yan = OX + m;
  x.drawImage(im, 0, 0, im.width, 2 * s, -yan, -ust, 192 + 2 * yan, ust + 1); x.drawImage(im, 0, im.height - 2 * s, im.width, 2 * s, -yan, 191, 192 + 2 * yan, alt + 1);
  x.drawImage(im, 0, 0, 2 * s, im.height, -yan, 0, yan + 1, 192); x.drawImage(im, im.width - 2 * s, 0, 2 * s, im.height, 191, 0, yan + 1, 192);
  x.drawImage(im, 0, 0, 192, 192);
}
function savasCiz(now) {
  const x = b;
  { const ap = arkaPlan(S.arka); if (ap.ofs) x.drawImage(ap, -ap.ofs[0], -ap.ofs[1], ap.width / 2, ap.height / 2); else kenarUzat(x, ap); }
  if (['cayir', 'sahil', 'yayla', 'zirve'].includes(S.arka)) {
    for (let i = 0; i < 3; i++) { const bx = ((now * (.006 + i * .003) + i * 80) % 260) - 40, by2 = 8 + i * 13; x.globalAlpha = .85; for (const [dx, dy, rr] of [[0, 0, 5], [6, -2, 6], [12, 0, 5]]) elips(x, bx + dx, by2 + dy, rr, rr * .65, '#ffffff'); x.globalAlpha = 1; }
  }
  // gölgeler
  const an = S.anim, k = an ? Math.min(1, (now - an.t0) / an.sure) : 0;
  const ofs = kim => {
    let dx = 0, dy = 0, gor = true, alfa = 1;
    if (an && an.kim === kim) {
      const yon = kim === 'o' ? 1 : -1;
      if (an.tur === 'vur') { const p = Math.sin(k * Math.PI); // v15: derinlikte rakibe doğru atılma
        if (kim === 'o') return { dx: p * 24, dy: -p * 20, gor: true, alfa: 1, olcek: 1 - p * .16 };
        return { dx: -p * 22, dy: p * 18, gor: true, alfa: 1, olcek: 1 + p * .18 }; }
      if (an.tur === 'hasar') { gor = Math.floor(k * 8) % 2 === 1; dx = Math.sin(k * 30) * 2; }
      if (an.tur === 'bayil') { dy = k * 28; alfa = 1 - k; }
      if (an.tur === 'gir') { const s = .3 + .7 * k; return { dx: 0, dy: 0, gor: true, alfa: 1, olcek: s }; }
      if (an.tur === 'durum') dy = -Math.abs(Math.sin(k * Math.PI * 2)) * 6;
      if (an.tur === 'kay') { dx = (1 - k) * (1 - k) * 110 * (kim === 'd' ? 1 : -1); dy = -Math.abs(Math.sin(k * Math.PI * 3)) * 4 * (1 - k); }
      if (an.tur === 'geri') return { dx: 0, dy: -k * 6, gor: true, alfa: 1, olcek: Math.max(.04, 1 - k * k) };
      if (an.tur === 'sevinc') dy = -Math.abs(Math.sin(k * Math.PI * 3)) * 10;
      if (an.tur === 'guc') { dx = Math.sin(k * 60) * 1.2; dy = -Math.sin(k * Math.PI) * 3; }
    }
    return { dx, dy, gor, alfa, olcek: 1 };
  };
  const nefes = Math.round(Math.sin(now / 320));
  // v15: gölge yaratıkla birlikte zeminde hareket eder; zıplayınca küçülür
  const golge = (kim, gx, gy, rx, ry) => {
    const f = ofs(kim), hava = an && an.kim === kim && ['durum', 'sevinc', 'guc', 'geri'].includes(an.tur);
    const yuk = hava ? Math.max(0, -f.dy) : 0, sc = f.olcek * (1 - Math.min(.45, yuk / 30));
    x.globalAlpha = f.alfa; elips(x, gx + f.dx, gy + (hava ? 0 : f.dy), rx * sc, ry * sc, 'rgba(20,10,40,.32)'); x.globalAlpha = 1;
  };
  if (S.dGoster && !(S.kure && S.kure.cek)) golge('d', 144, 72, 18, 3.5);
  if (S.oGoster) golge('o', 52, 150, 26, 5);
  // eğitmen portreleri
  if (S.eg && S.egGoster) {
    const g0 = S.egAnim ? Math.min(1, (now - S.egAnim) / 400) : 1, c0 = S.egCikis ? Math.min(1, (now - S.egCikis) / 300) : 0;
    x.drawImage(kisiResmi(S.eg.stil || STIL.sis, 'asagi', 0), 122 + (1 - g0) * 80 + c0 * 80, 4, 48, 60);
  }
  if (S.benGoster) {
    const c0 = S.benCikis ? Math.max(0, Math.min(1, (now - S.benCikis - 260) / 320)) : 0; // v18: önce fırlatır, sonra çekilir
    if (typeof oyuncuAtisCiz === 'function') oyuncuAtisCiz(x, now, 20 - c0 * 90, 80); else x.drawImage(kisiResmi(OYUNCU_STIL, 'yukari', 0), 20 - c0 * 90, 80, 64, 80);
  }
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; // v24: yumuşak ottomonlar
  if (S.dGoster && S.kure && S.kure.cek) {
    const k = Math.min(1, (now - S.kure.cek) / 700), e = Math.pow(k, 1.6), im = beyazSiluet(yaratikResmi(dA().tur)), sz = 64 * (1 - e * .95);
    const cx = 144 + (KURE_TEPE.x - 144) * e, cy = 42 + (KURE_TEPE.y - 42) * e;
    x.globalAlpha = 1 - e * .3; x.drawImage(k < .15 ? yaratikResmi(dA().tur) : im, Math.round(cx - sz / 2), Math.round(cy - sz / 2 + (1 - e) * 10), sz, sz); x.globalAlpha = 1;
    if (Math.random() < .5) patla({ x: cx + (Math.random() - .5) * 30 * (1 - e), y: cy + (Math.random() - .5) * 30 * (1 - e) }, 1, ['#ffffff', '#ffb0b0'], 10, { sekil: 'yildiz' });
  } else if (S.dGoster) {
    const f = ofs('d'), [ix, iy] = darbeOfset('d', now), bz = darbeBeyaz('d', now); if (f.gor || bz) { x.globalAlpha = f.alfa; const s = 64 * f.olcek, im = yaratikResmi(dA().tur); x.drawImage(bz ? beyazSiluet(im) : im, Math.round(144 - s / 2 + f.dx + ix), Math.round(74 - s + f.dy + nefes + iy), s, s); x.globalAlpha = 1; }
  }
  x.imageSmoothingEnabled = false;
  if (S.kure) kureCiz(x, now);
  x.imageSmoothingEnabled = true;
  if (S.oGoster) {
    const f = ofs('o'), [ix, iy] = darbeOfset('o', now), bz = darbeBeyaz('o', now); if (f.gor || bz) { x.globalAlpha = f.alfa; const s = 84 * f.olcek, im = yaratikResmi(oA().tur, true); x.drawImage(bz ? beyazSiluet(im) : im, Math.round(52 - s / 2 + f.dx + ix), Math.round(158 - s + f.dy - nefes + iy), s, s); x.globalAlpha = 1; }
  }
  x.imageSmoothingEnabled = false;
  const ort = HARITALAR[O.harita].ortam;
  if (ort && ort !== 'karanlik') ortamCiz(x);
  if (ort === 'gece' || ort === 'karanlik') { x.fillStyle = 'rgba(20,14,50,.18)'; x.fillRect(-OX - 160, -OY - 160, LW + 320, LH + 320); }
  fxCiz(x, now);
  flasCiz(x, now);
  for (const kk of ['o', 'd']) {
    const m = kk === 'o' ? oA() : dA(); if (!m) continue; const hedef = m.hp, mx = stat(m).hp, adim = Math.max(.25, mx / 70);
    if (S.gHP[kk] > hedef) S.gHP[kk] = Math.max(hedef, S.gHP[kk] - adim); else if (S.gHP[kk] < hedef) S.gHP[kk] = Math.min(hedef, S.gHP[kk] + adim);
    if (!(S.iz[kk] >= S.gHP[kk])) S.iz[kk] = S.gHP[kk]; else if (now > (S.izT[kk] || 0)) S.iz[kk] = Math.max(S.gHP[kk], S.iz[kk] - Math.max(adim * 1.5, (S.iz[kk] - S.gHP[kk]) * .12));
  }
}
function savasHUD() {
  if (S.dGoster || S.kure) hpKutu(5, 12, 94, dA(), S.gHP.d, false, S.iz.d);
  if (S.oGoster) hpKutu(94, 104, 94, oA(), S.gHP.o, true, S.iz.o);
  darbeYazilariCiz(g, performance.now());
  if (S.eg) for (let i = 0; i < S.d.length; i++) { elips(g, 12 + i * 8, 44, 3, 3, '#2a2238'); elips(g, 12 + i * 8, 44, 2.3, 2.3, i < S.di || S.d[i].hp <= 0 ? '#888' : '#e8443a'); }
}
function evrimCiz(now) {
  const x = b;
  R(x, ...TR(), '#1a1830');
  for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2 + now / 900; x.fillStyle = i % 2 ? '#3a3560' : '#2a2650'; x.beginPath(); x.moveTo(96, 80); x.arc(96, 80, 160, a, a + Math.PI / 24); x.fill(); }
  const t = (now - E.t0) / (E.sure || 3200);
  let tur = E.eski, golge = false;
  if (E.bitti) { tur = E.yeni; if (now - E.t1 < 400) { x.globalAlpha = 1 - (now - E.t1) / 400; R(x, ...TR(), '#fff'); x.globalAlpha = 1; } }
  else { const f = 2 + t * t * 20; tur = Math.sin(t * Math.PI * f) > 0 ? E.eski : E.yeni; golge = 'beyaz'; if (Math.random() < .3) parcacik({ x: 96 + rnd(-40, 40), y: 130, vy: -80, sekil: 'yildiz', boy: 2, renk: '#ffffff', omur: .8 }); }
  x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
  x.drawImage(yaratikResmi(tur, false, golge), 36, 20, 120, 120);
  x.imageSmoothingEnabled = false;
  fxCiz(x, now);
}
function baslikCiz(now) {
  const x = b;
  const gr = x.createLinearGradient(0, 0, 0, 192); gr.addColorStop(0, '#2a1a5a'); gr.addColorStop(.45, '#c86a8a'); gr.addColorStop(.7, '#ffc27a'); gr.addColorStop(1, '#ffe0a0');
  x.fillStyle = gr; x.fillRect(...TR());
  const r = tohum(5); for (let i = 0; i < 40; i++) { const tw = Math.sin(now / 400 + i) > .3; if (tw) R(x, Math.floor(r() * 192), Math.floor(r() * 70), 1, 1, '#ffffff'); }
  cokgen(x, [0, 150, 50, 90, 90, 130, 130, 80, 192, 140, 192, 192, 0, 192], '#5a3a7a');
  // ay ve uçan Zümrüdüanka
  elips(x, 150, 34, 13, 13, 'rgba(255,240,200,.25)'); elips(x, 150, 34, 9, 9, '#fff4d6'); elips(x, 147, 31, 2, 2, '#f0e0b8'); elips(x, 153, 37, 1.5, 1.5, '#f0e0b8');
  { const t = (now / 9000) % 1, ax = -40 + t * 280, ay = 46 + Math.sin(t * 6.28) * 10; x.globalAlpha = .9; x.drawImage(kucukResim('zumruduanka'), ax, ay, 36, 36); x.globalAlpha = 1; }
  // kubbeli şehir silueti, servi ağaçları
  const sil = '#4a2e66';
  const kub = (cx, by, r) => { x.fillStyle = sil; x.beginPath(); x.ellipse(cx, by, r, r * .95, 0, Math.PI, 0); x.fill(); R(x, cx - .5, by - r - 5, 1, 5, sil); elips(x, cx, by - r - 2, 1.2, 1.2, sil); };
  R(x, 10, 112, 70, 30, sil); kub(45, 112, 18); kub(20, 114, 8); kub(70, 114, 8);
  R(x, 120, 116, 60, 26, sil); kub(150, 116, 13); kub(128, 118, 6); kub(172, 118, 6);
  R(x, 98, 88, 10, 40, sil); cokgen(x, [96, 88, 110, 88, 103, 70], sil); R(x, 102.5, 64, 1, 6, sil);
  for (const sx of [6, 88, 114, 186]) cokgen(x, [sx, 140, sx + 3, 116, sx + 6, 140], '#3a2456');
  cokgen(x, [0, 165, 40, 130, 100, 160, 150, 120, 192, 160, 192, 192, 0, 192], '#3a2a5a');
  R(x, 0, 168, 192, 24, '#2a1a3a');
  // kristal
  const ky = 120 + Math.sin(now / 500) * 3;
  elips(x, 96, ky, 22, 22, 'rgba(200,170,255,.18)');
  cokgen(x, [96, ky - 18, 106, ky, 96, ky + 18, 86, ky], '#7ae8f8'); cokgen(x, [96, ky - 18, 106, ky, 96, ky], '#c8f8ff'); cokgen(x, [86, ky, 96, ky + 18, 96, ky], '#4a9ac8');
  ['kivilcik', 'damlacik', 'filizcik'].forEach((t, i) => { const z = Math.abs(Math.sin(now / 300 + i)) * 5; x.drawImage(yaratikResmi(t), 14 + i * 60 + (i === 1 ? 6 : 0), 124 - z, 44, 44); });
}
function baslikHUD(now) {
  konturYazi('OTTOMON', 96, 52, 31, '#ffe14a', '#3a1a6a');
  konturYazi('☾ ✦ ☽', 96, 22, 9, '#ffe8a8', '#3a1a6a');
  konturYazi('✦ Kristal Efsanesi ✦', 96, 73, 8.5, '#ffffff', '#3a1a6a');
  konturYazi('Kaf Dağı\'nın ardındaki diyar', 96, 84, 5.5, '#ffe8c0', '#3a1a6a');
}
function hikayeCiz(now) {
  const x = b; R(x, ...TR(), '#0c0a18');
  const r = tohum(9); for (let i = 0; i < 50; i++) { if (Math.sin(now / 500 + i * 3) > 0) R(x, Math.floor(r() * 192), Math.floor(r() * 192), 1, 1, '#8a8ab8'); }
}
function hikayeHUD(now) {
  if (!HK) return;
  const satirlar = []; g.font = '600 9px system-ui, sans-serif';
  for (const p of HK.metin.split('\n')) { let s = ''; for (const w of p.split(' ')) { if (g.measureText(s + ' ' + w).width > 160 && s) { satirlar.push(s); s = w; } else s = s ? s + ' ' + w : w; } satirlar.push(s); }
  const k = Math.min(1, (now - HK.t0) / 600);
  g.globalAlpha = k;
  satirlar.forEach((s, i) => { g.textAlign = 'center'; g.fillStyle = '#f4f0ff'; g.fillText(s, 96, 96 - satirlar.length * 6 + i * 13); });
  if (k >= 1 && Math.floor(now / 500) % 2) { g.fillStyle = '#e8c050'; g.fillText('▼', 172, 182); }
  g.globalAlpha = 1;
}
async function hikayeEkrani(metinler, muzik) {
  const onceki = durum; durum = 'hikaye'; if (muzik) MUZIK.cal(muzik);
  await perde(0, 300);
  for (const m of metinler) {
    HK = { metin: m, t0: performance.now() };
    await bekle(400);
    await new Promise(r => { aCoz = () => { aCoz = null; r(); }; });
    bip(880, .04);
  }
  await perde(1, 400); HK = null; durum = onceki === 'hikaye' ? 'dunya' : onceki; await perde(0, 300);
}

let son = performance.now(), sureSayac = 0;
function dongu(now) {
  const dt = Math.min(50, now - son); son = now;
  requestAnimationFrame(dongu);
  const svNu = durum === 'savas'; if (svNu !== dongu.sv) { dongu.sv = svNu; $('app').classList.toggle('savasta', svNu); }
  const evNu = durum === 'evrim'; if (evNu !== dongu.ev) { dongu.ev = evNu; $('app').classList.toggle('evrimde', evNu); }
  if (O && durum === 'dunya') { sureSayac += dt; if (sureSayac > 1000) { O.sure++; sureSayac -= 1000; } }
  try {
    if (durum !== 'baslik' && durum !== 'hikaye' && !O) return;
    guncelle(dt); fxGuncelle(dt); if (durum === 'dunya' || durum === 'savas') ortamGuncelle(dt);
    tamponSec(); gorunum(durum);
    b._st(1, 0, 0, 1, 0, 0); b.imageSmoothingEnabled = false; b.fillStyle = '#141a3c'; b.fillRect(0, 0, buf.width, buf.height);
    { const k = (b === b2 || b === window.B4) ? 2 : 1; b.setTransform(k, 0, 0, k, 0, 0); }
    if (durum === 'baslik') baslikCiz(now);
    else if (durum === 'hikaye') hikayeCiz(now);
    else if (durum === 'dunya') dunyaCiz(now);
    else if (durum === 'savas' && S) savasCiz(now);
    else if (durum === 'evrim' && E) evrimCiz(now);
    if (flasD) { const k = (now - flasD.t0) / flasD.sure; if (k < 1) { b.globalAlpha = .8 * (1 - k); R(b, ...TR(), flasD.renk); b.globalAlpha = 1; } else flasD = null; }
    const [sx, sy] = durum === 'savas' ? sarsOfset(now) : [0, 0];
    g._st(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
    g.fillStyle = '#000'; g.fillRect(0, 0, cv.width, cv.height);
    g.drawImage(buf, sx * 4, sy * 4, cv.width, cv.height);
    g.setTransform(4, 0, 0, 4, 0, 0);
    if (durum === 'baslik') baslikHUD(now);
    else if (durum === 'hikaye') hikayeHUD(now);
    else if (durum === 'dunya') dunyaHUD(now);
    else if (durum === 'savas' && S) savasHUD();
    if (perdeA > 0) { g.fillStyle = `rgba(0,0,0,${perdeA})`; g.fillRect(...TR()); }
  } catch (e) { console.error(e); }
}

// ------------------------------ BAŞLANGIÇ ---------------------------
async function baslat() {
  durum = 'baslik'; MUZIK.cal('baslik');
  while (true) {
    const kayit = yukle();
    const sec = kayit ? ['▶️ Devam Et', '✨ Yeni Oyun', '⚙️ Ayarlar'] : ['✨ Yeni Oyun', '⚙️ Ayarlar'];
    const etiket = sec.map(m => m.includes('Devam') ? { html: `<div class="hm"><b>▶️ Devam Et</b><span>${kayit.isim} · 🏅 ${kayit.rozet.length}/${ROZETLER.length} · 📖 ${Object.keys(kayit.yakalanan).length}/${TUR_SIRA.length} · ${HARITALAR[kayit.harita] ? HARITALAR[kayit.harita].ad : ''}</span></div>`, cls: 'kom k1' } : { html: m, cls: 'kom ' + (m.includes('Yeni') ? 'k3' : 'k4') });
    const i = await menu(etiket, { iptal: false, sutun: 1 });
    const secilen = sec[i]; if (!secilen) continue;
    if (secilen.includes('Ayarlar')) { await ayarEkrani(); continue; }
    if (secilen.includes('Devam')) {
      await perde(1, 250); O = kayit; durum = 'dunya'; MUZIK.cal(harita().muzik); await perde(0, 250);
      banner = { m: harita().ad, son: performance.now() + 2400 }; return;
    }
    if (kayit) {
      const j = await menu(['Evet, baştan başla', 'Vazgeç'], { iptal: false, sutun: 1, baslik: 'Eski kaydın silinecek. Emin misin?' });
      if (j !== 0) continue;
    }
    await perde(1, 300); await yeniOyun(); return;
  }
}
async function yeniOyun() {
  O = varsayilan();
  await hikayeEkrani([
    'Uzak bir diyarda, insanlar ve ottomonlar barış içinde yaşardı.',
    'Bu barışı, Gök Tapınağı\'nda uyuyan efsanevi Billur Ejderi\'nin dört kristali korurdu:\nOrman, Deniz, Toprak ve Ateş.',
    'Ama bir gün, ülkenin üstüne gri bir sis çökmeye başladı...',
    'Sisin ardında, kristalleri ele geçirmek isteyen gizemli bir örgüt vardı.',
    'Ve Gündoğdu Kasabası\'nda yaşayan genç bir kâşif, büyük maceraya atılmak üzereydi...'
  ], 'evrim');
  O.isim = await isimSor();
  durum = 'dunya'; MUZIK.cal('kasaba');
  await perde(0, 400);
  await say('Bilge Ayşe: Ah, işte geldin {isim}! Seni bekliyordum.');
  await say('Bilge Ayşe: Ben Bilge Ayşe. Yıllardır bu diyarın ottomonlarını inceliyorum.');
  await say('Bilge Ayşe: Bu da torunum Deniz. O da bugün ilk ottomonunu alacak.');
  await say('Deniz: Selam {isim}! Hazırsan başlayalım. Ben senden sonra seçeceğim!');
  await say('Bilge Ayşe: Sana üç ottomon gösteriyorum. Birini seç, en yakın dostun olacak!');
  const sec = ['kivilcik', 'damlacik', 'filizcik'];
  let secilen = null;
  while (!secilen) {
    const i = await menu(sec.map(t => ({ cls: 'kart', html: `<div class="ust"><img src="${resimURL(t)}"><div><b style="font-size:17px">${TUR[t].ad}</b><br>${tipEtiket(TUR[t].tip)}</div></div><span style="font-size:13px;color:#555">${TUR[t].ac} Evrimleri: ${TUR[TUR[t].ev[0]].ad} → ${TUR[TUR[TUR[t].ev[0]].ev[0]].ad}</span>` })), { panel: true, sutun: 1, iptal: false, baslik: 'İlk ottomonunu seç!' });
    const j = await menu(['Evet!', 'Hayır, başkası'], { iptal: false, baslik: `${TUR[sec[i]].ad} (${TIP[TUR[sec[i]].tip].ad} tipi) seçilsin mi?` });
    if (j === 0) secilen = sec[i];
  }
  O.baslangic = secilen;
  O.takim.push(yeniYaratik(secilen, 5)); O.gorulen[secilen] = 1; O.yakalanan[secilen] = 1;
  melodi([523, 659, 784, 1047], .13);
  await say(`${TUR[secilen].ad} artık senin yol arkadaşın!`);
  await deniz1Olay();
  banner = { m: harita().ad, son: performance.now() + 2400 };
}
boyutla(); requestAnimationFrame(dongu);
olay(baslat);
