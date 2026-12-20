"use strict";
// =====================================================================
//  v10 — Beş vakit namaz
//  Vakitler gerçek takvime göre hesaplanır (Ezan Vakti uygulamasındaki
//  Diyanet yöntemiyle: imsak 18°, yatsı 17°, temkinler dahil).
//  Her şehirde cami, meydanlarda mescit var: abdest alınır, imama
//  uyularak cemaatle namaz kılınır. Kılınan vakitler defterde tutulur.
// =====================================================================
const NZ_SEHIRLER = [["Adana",37.00,35.32],["Adıyaman",37.76,38.28],["Afyonkarahisar",38.76,30.54],["Ağrı",39.72,43.05],["Aksaray",38.37,34.03],["Amasya",40.65,35.83],["Ankara",39.93,32.86],["Antalya",36.89,30.71],["Ardahan",41.11,42.70],["Artvin",41.18,41.82],["Aydın",37.85,27.85],["Balıkesir",39.65,27.88],["Bartın",41.64,32.34],["Batman",37.89,41.13],["Bayburt",40.26,40.23],["Bilecik",40.14,29.98],["Bingöl",38.88,40.50],["Bitlis",38.40,42.11],["Bolu",40.74,31.61],["Burdur",37.72,30.29],["Bursa",40.19,29.06],["Çanakkale",40.15,26.41],["Çankırı",40.60,33.62],["Çorum",40.55,34.95],["Denizli",37.78,29.09],["Diyarbakır",37.91,40.24],["Düzce",40.84,31.16],["Edirne",41.68,26.56],["Elazığ",38.68,39.22],["Erzincan",39.75,39.49],["Erzurum",39.90,41.27],["Eskişehir",39.78,30.52],["Gaziantep",37.07,37.38],["Giresun",40.91,38.39],["Gümüşhane",40.46,39.48],["Hakkari",37.58,43.74],["Hatay",36.20,36.16],["Iğdır",39.92,44.04],["Isparta",37.76,30.55],["İstanbul",41.01,28.98],["İzmir",38.42,27.14],["Kahramanmaraş",37.58,36.94],["Karabük",41.20,32.62],["Karaman",37.18,33.22],["Kars",40.60,43.10],["Kastamonu",41.38,33.78],["Kayseri",38.73,35.49],["Kırıkkale",39.85,33.51],["Kırklareli",41.73,27.22],["Kırşehir",39.15,34.16],["Kilis",36.72,37.12],["Kocaeli",40.77,29.92],["Konya",37.87,32.48],["Kütahya",39.42,29.98],["Malatya",38.36,38.31],["Manisa",38.61,27.43],["Mardin",37.31,40.74],["Mersin",36.81,34.64],["Muğla",37.22,28.36],["Muş",38.75,41.51],["Nevşehir",38.62,34.71],["Niğde",37.97,34.68],["Ordu",40.98,37.88],["Osmaniye",37.07,36.25],["Rize",41.03,40.52],["Sakarya",40.78,30.40],["Samsun",41.29,36.33],["Siirt",37.93,41.94],["Sinop",42.03,35.15],["Sivas",39.75,37.02],["Şanlıurfa",37.16,38.79],["Şırnak",37.52,42.46],["Tekirdağ",40.98,27.51],["Tokat",40.31,36.55],["Trabzon",41.00,39.72],["Tunceli",39.11,39.55],["Uşak",38.68,29.41],["Van",38.49,43.38],["Yalova",40.66,29.27],["Yozgat",39.82,34.81],["Zonguldak",41.46,31.80]];
const VAKIT_AD = ['Sabah', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'];
const VAKIT_EK = ['Sabah\'a', 'Öğle\'ye', 'İkindi\'ye', 'Akşam\'a', 'Yatsı\'ya'];
const REKAT = [2, 4, 4, 3, 4];
// ---------------------------- vakit hesabı ----------------------------
const nzRad = d => d * Math.PI / 180, nzDeg = r => r * 180 / Math.PI;
const nzFix = (a, b) => { a = a - b * Math.floor(a / b); return a < 0 ? a + b : a; };
function nzJul(y, m, d) { if (m <= 2) { y--; m += 12; } const A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4); return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5; }
function nzGunes(jd) {
  const D = jd - 2451545, g = nzFix(357.529 + .98560028 * D, 360), q = nzFix(280.459 + .98564736 * D, 360), L = nzFix(q + 1.915 * Math.sin(nzRad(g)) + .02 * Math.sin(nzRad(2 * g)), 360), e = 23.439 - .00000036 * D;
  const RA = nzFix(nzDeg(Math.atan2(Math.cos(nzRad(e)) * Math.sin(nzRad(L)), Math.cos(nzRad(L)))) / 15, 24);
  return { dec: nzDeg(Math.asin(Math.sin(nzRad(e)) * Math.sin(nzRad(L)))), eq: q / 15 - RA };
}
// [imsak, güneş, öğle, ikindi, akşam, yatsı] — Türkiye saatiyle (UTC+3) gün içi dakika
function nzVakitler(y, m, d, lat, lng) {
  const jd = nzJul(y, m, d) - lng / 360;
  const noon = t => nzFix(12 - nzGunes(jd + t / 24).eq, 24);
  const ang = (a, t, ccw) => { const s = nzGunes(jd + t / 24), z = noon(t), v = nzDeg(Math.acos((-Math.sin(nzRad(a)) - Math.sin(nzRad(s.dec)) * Math.sin(nzRad(lat))) / (Math.cos(nzRad(s.dec)) * Math.cos(nzRad(lat))))) / 15; return z + (ccw ? -v : v); };
  const asr = t => { const s = nzGunes(jd + t / 24), a = -nzDeg(Math.atan(1 / (1 + Math.tan(nzRad(Math.abs(lat - s.dec)))))); return ang(a, t); };
  let r = [5, 6, 12, 13, 18, 18];
  for (let i = 0; i < 2; i++) { const p = r; r = [ang(18, p[0], 1), ang(.833, p[1], 1), noon(p[2]), asr(p[3]), ang(.833, p[4]), ang(17, p[5])]; }
  const adj = [0, -7, 5, 4, 7, 0];
  return r.map((h, i) => Math.round((h + 3 - lng / 15) * 60 + adj[i]));
}
const saatYaz = m => { m = nzFix(Math.round(m), 1440); return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); };
const sureYaz = m => { m = Math.max(0, Math.round(m)); const s = Math.floor(m / 60), d = m % 60; return s ? `${s} sa ${d} dk` : `${d} dk`; };
let NAMAZ_TEST = null, NAMAZ_TEST_GUN = null; // test için: gün içi dakika ve haftanın günü
function trSimdi() {
  const n = new Date(Date.now() + 3 * 3600e3);
  const t = { y: n.getUTCFullYear(), m: n.getUTCMonth() + 1, d: n.getUTCDate(), min: n.getUTCHours() * 60 + n.getUTCMinutes() + n.getUTCSeconds() / 60, wd: n.getUTCDay() };
  if (NAMAZ_TEST !== null) t.min = NAMAZ_TEST;
  if (NAMAZ_TEST_GUN !== null) t.wd = NAMAZ_TEST_GUN;
  return t;
}
function nzSehir() { return NZ_SEHIRLER.find(s => s[0] === ayar.sehir) || NZ_SEHIRLER.find(s => s[0] === 'İstanbul'); }
const VAKIT_ON = {};
function gunVakitleri(y, m, d) {
  const s = nzSehir(), k = `${s[0]}_${y}_${m}_${d}`;
  return VAKIT_ON[k] || (VAKIT_ON[k] = nzVakitler(y, m, d, s[1], s[2]));
}
function dunGun(t) { const x = new Date(Date.UTC(t.y, t.m - 1, t.d - 1)); return { y: x.getUTCFullYear(), m: x.getUTCMonth() + 1, d: x.getUTCDate() }; }
function vakitBilgi() {
  const t = trSimdi(), v = gunVakitleri(t.y, t.m, t.d), m = t.min;
  let aktif = -1, gun = t;
  if (m >= v[0] && m < v[1]) aktif = 0;
  else if (m >= v[2] && m < v[3]) aktif = 1;
  else if (m >= v[3] && m < v[4]) aktif = 2;
  else if (m >= v[4] && m < v[5]) aktif = 3;
  else if (m >= v[5]) aktif = 4;
  else if (m < v[0]) { aktif = 4; gun = dunGun(t); }   // gece yarısından sonra: dünün yatsısı
  const bas = [v[0], v[2], v[3], v[4], v[5]];
  let sonraki = bas.findIndex(b => b > m), kalan;
  if (sonraki < 0) { sonraki = 0; kalan = 1440 - m + v[0]; } else kalan = bas[sonraki] - m;
  const gunAnahtar = `${gun.y}-${gun.m}-${gun.d}`;
  return { v, m, aktif, sonraki, kalan, gunAnahtar, cuma: t.wd === 5 && aktif === 1, kerahat: m >= v[1] && m < v[2], wd: t.wd, sehir: nzSehir()[0] };
}
// ---------------------------- kayıt ----------------------------
function nz() {
  if (!O.namaz) O.namaz = { kayit: {}, toplam: 0, cuma: 0, bes: 0, abdest: 0 };
  return O.namaz;
}
const kilindiMi = d => d.aktif >= 0 && !!((nz().kayit[d.gunAnahtar] || 0) & (1 << d.aktif));
function kilindiIsaretle(d) {
  const N = nz(); N.kayit[d.gunAnahtar] = (N.kayit[d.gunAnahtar] || 0) | (1 << d.aktif); N.toplam++;
  if (d.cuma) N.cuma++;
  const ks = Object.keys(N.kayit); if (ks.length > 40) for (const k of ks.slice(0, ks.length - 40)) delete N.kayit[k];
  return N.kayit[d.gunAnahtar] === 31;
}
const abdestVar = () => Date.now() - (nz().abdest || 0) < 6 * 3600e3;

// ---------------------------- bildirim ve gösterge ----------------------------
let NZ_SON = null, NZ_BANNER = null, NZ_YAZI = null;
function vakitKontrol() {
  if (!O) return;
  const d = vakitBilgi(), k = d.aktif >= 0 ? d.gunAnahtar + '_' + d.aktif : 'yok';
  if (NZ_SON === null) { NZ_SON = k; return; }
  if (k === NZ_SON) return;
  NZ_SON = k;
  if (d.aktif < 0 || ayar.namazBildirim === false) return;
  const ad = d.cuma ? 'Cuma' : VAKIT_AD[d.aktif];
  NZ_BANNER = { ust: `🕌 ${ad} vakti girdi`, alt: kilindiMi(d) ? 'Allah kabul etsin.' : 'Ezan okunuyor · Cemaatle kılmak için camiye git', son: performance.now() + 7000 };
  if (ayar.ses !== false) { // yumuşak bir çan sesi (ezanın taklidi değil)
    [[523, 0], [659, .35], [784, .7], [659, 1.2], [784, 1.55]].forEach(([f, t]) => bip(f, .9, 'sine', .035, t));
  }
}
setInterval(() => { try { vakitKontrol(); } catch (e) { } }, 4000);
const _dunyaHUDNamaz = dunyaHUD;
dunyaHUD = function (now) {
  _dunyaHUDNamaz(now);
  if (!O) return;
  const d = vakitBilgi();
  if (ayar.namazGosterge !== false && !NZ_YAZI) {
    // sağ üst: şimdiki vakit ve sıradakine kalan süre
    const kil = kilindiMi(d), ad = d.aktif >= 0 ? (d.cuma ? 'Cuma' : VAKIT_AD[d.aktif]) : 'Kuşluk';
    const ust = `🕌 ${ad}${d.aktif >= 0 ? (kil ? ' ✓' : '') : ''}`, alt = `${VAKIT_EK[d.sonraki]} ${sureYaz(d.kalan)}`;
    g._st ? g._st(4, 0, 0, 4, 8 * RX, 0) : 0; // v17: ekranın sağ üst köşesine yapışık
    g.font = 'bold 5.4px system-ui, sans-serif'; const w = Math.max(g.measureText(ust).width, g.measureText(alt).width) + 8;
    const x0 = 192 - w - 3, y0 = 3, vurgu = d.aktif >= 0 && !kil;
    g.globalAlpha = .9; kutuCiz(g, x0, y0, w, 15, 3, vurgu ? '#fff4d0' : '#fffdf4', vurgu ? '#b8862a' : '#3a3552', .8); g.globalAlpha = 1;
    yazi(ust, x0 + 4, y0 + 6.6, 5.4, vurgu ? '#7a4a12' : '#3a3552');
    yazi(alt, x0 + 4, y0 + 12.6, 4.6, '#5a5670');
    g.setTransform(4, 0, 0, 4, 0, 0);
  }
  if (NZ_BANNER && now < NZ_BANNER.son) {
    const k = Math.max(0, Math.min(1, (NZ_BANNER.son - now) / 400, (now - (NZ_BANNER.son - 7000)) / 400));
    g.globalAlpha = k; kutuCiz(g, 14, 158, 164, 24, 4, '#fdf6e0', '#1e5a3a', 1.2);
    R(g, 16, 160, 160, 1, ALTIN[2]);
    yazi(NZ_BANNER.ust, 96, 169, 7.4, '#1e5a3a', 'center'); yazi(NZ_BANNER.alt, 96, 177.5, 5, '#5a4a3a', 'center'); g.globalAlpha = 1;
  }
  if (NZ_YAZI) { // namaz sırasında üstte bilgi şeridi
    kutuCiz(g, 22, 4, 148, 22, 4, 'rgba(18,40,30,.88)', '#e6b844', .9);
    yazi(NZ_YAZI.ust, 96, 12.5, 6.2, '#fff0c0', 'center'); yazi(NZ_YAZI.alt, 96, 21, 5.4, '#e8f4ec', 'center');
  }
};
// ---------------------------- cami içi ----------------------------
const _ortamCizCami = ortamCiz;
ortamCiz = function (x) {
  _ortamCizCami(x);
  const h = harita(); if (h && (h.tip === 'cami' || h.tip === 'mescit')) avizeCiz(x, h, kamera.x, kamera.y, performance.now());
};
function selamVer() { const s = trSimdi().min; return s < 660 ? 'Hayırlı sabahlar' : s < 1080 ? 'Selamün aleyküm' : 'Hayırlı akşamlar'; }
async function camiImam() {
  const h = harita(), d = vakitBilgi();
  await say(`İmam Efendi: ${selamVer()} evladım${d.wd === 5 ? ', hayırlı cumalar' : ''}. Allah'ın evine hoş geldin.`);
  while (true) {
    const d2 = vakitBilgi(), kil = kilindiMi(d2), ad = d2.cuma ? 'Cuma' : VAKIT_AD[d2.aktif];
    const sec = [], is = [];
    if (d2.aktif >= 0 && !kil) { sec.push(`🤲 ${ad} namazını cemaatle kıl`); is.push('kil'); }
    sec.push('🕰️ Bugünün vakitleri'); is.push('vakit');
    sec.push('📿 Namaz defterim'); is.push('defter');
    sec.push('💬 Sohbet et'); is.push('sohbet');
    sec.push('↩️ Ayrıl'); is.push('ayril');
    const i = await menu(sec, { sutun: 1, baslik: d2.aktif >= 0 ? `${ad} vakti · ${kil ? 'kılındı ✓' : 'kılınmadı'}` : `${VAKIT_EK[d2.sonraki]} ${sureYaz(d2.kalan)} var` });
    const s = is[i];
    if (!s || s === 'ayril') return say('İmam Efendi: Yolun açık olsun. Ottomonlarına iyi bak, her canlı emanettir.');
    if (s === 'vakit') await vakitEkrani();
    else if (s === 'defter') await namazDefteri();
    else if (s === 'sohbet') { for (const t of IMAM_SOHBET[(nz().toplam + d2.m | 0) % IMAM_SOHBET.length]) await say('İmam Efendi: ' + t); }
    else if (s === 'kil') {
      if (!abdestVar()) { await say('İmam Efendi: Namazdan önce abdest almak gerekir evladım. Girişin yanındaki musluklarda abdestini al, biz saf tutup seni bekleriz.'); continue; }
      if (d2.cuma) for (const t of HUTBE[Math.floor(Date.now() / 6048e5) % HUTBE.length]) await say('İmam Efendi (hutbe): ' + t);
      else await say(`İmam Efendi: Haydi, saflarımızı sıklaştıralım. ${ad} namazının farzını ${d2.cuma ? 2 : REKAT[d2.aktif]} rekât olarak kılacağız.`);
      await cemaatNamaz(h, d2, ad, d2.cuma ? 2 : REKAT[d2.aktif]);
      return;
    }
  }
}
const IMAM_SOHBET = [
  ['Namaz, günün telaşı içinde gönlü dinlendiren bir duraktır.', 'Beş vakit, günü beş güzel parçaya böler: sabah, öğle, ikindi, akşam ve yatsı.'],
  ['Komşunu gözet, yolda kalana el uzat. İyilik, paylaştıkça çoğalır.', 'Savaşta yendiğin ottomonu da hor görme; o da bir cana sahiptir.'],
  ['Temizlik çok güzeldir. Abdest hem bedeni hem gönlü ferahlatır.', 'Abdest alırken eller, ağız, burun, yüz ve kollar yıkanır; baş ve kulaklar meshedilir, ayaklar yıkanır.'],
  ['Sabır, her zorluğun anahtarıdır derler.', 'Rozet peşindeysen acele etme; her ustanın önünde sabırla hazırlanan kazanır.'],
  ['Bu caminin mihrabını usta bir taş ustası, kubbesini de dedelerimiz yapmış.', 'Kubbenin altında söylenen her söz yankılanır; o yüzden burada sessizce ve edeple bulunuruz.']
];
const HUTBE = [
  ['Aziz cemaat! Bugün Cuma, haftanın bayramıdır.', 'Birbirimize karşı merhametli olalım; küsleri barıştıralım, yetimi ve yoksulu unutmayalım.', 'Doğaya ve her canlıya iyi davranalım; onlar bize emanettir.'],
  ['Kıymetli kardeşlerim! Doğruluk ve dürüstlük, insanın en güzel süsüdür.', 'Verdiğimiz sözü tutalım, emanete hıyanet etmeyelim.', 'Ölçüyü ve tartıyı doğru tutalım; kimsenin hakkını yemeyelim.'],
  ['Muhterem cemaat! Ana-babaya iyilik etmek, güzel ahlakın temelidir.', 'Büyüklerimize hürmet, küçüklerimize sevgi gösterelim.', 'Ailemizle, komşularımızla güzel geçinelim.']
];
async function muezzinKonus() {
  const d = vakitBilgi();
  await say(`Müezzin Efendi: Ezanı ben okurum evladım. ${d.aktif >= 0 ? `Şu an ${d.cuma ? 'Cuma' : VAKIT_AD[d.aktif]} vakti.` : 'Şu an kuşluk vakti; namaz vakti değil.'}`);
  await say(`Müezzin Efendi: ${VAKIT_AD[d.sonraki]} ezanı saat ${saatYaz(d.v[[0, 2, 3, 4, 5][d.sonraki]])}'de, ${sureYaz(d.kalan)} sonra okunacak. (${d.sehir} vaktine göre)`);
}
async function cemaatKonus(i) {
  const d = vakitBilgi(), N = nz();
  const s = [
    d.wd === 5 ? 'Hayırlı cumalar evlat!' : 'Aleyküm selam evlat, hoş geldin.',
    kilindiMi(d) ? 'Allah kabul etsin! Cemaatle kılınan namazın sevabı daha çoktur derler.' : 'Vakit girdiyse İmam Efendi\'ye haber ver, birlikte kılalım.',
    'Ben yıllardır bu camiye gelirim. Kubbenin altındaki serinlik bambaşkadır.',
    'Torunum da senin gibi ottomon peşinde koşuyor. Dikkatli ol evladım!',
    N.toplam >= 5 ? `Seni sık görüyoruz maşallah. Bugüne dek cemaatle ${N.toplam} vakit kıldın.` : 'Namazdan sonra biraz otur, dinlen; acele etme.'
  ];
  await say('Cemaatten biri: ' + s[(i + Math.floor(d.m / 30)) % s.length]);
}
function camiEtkilesim(t) {
  if (t === 'ö') return abdestAl();
  if (t === 'ç') return say('Mihrap: kıble yönünü gösteren, çinilerle süslü sivri kemerli niş. İmam namazı burada kıldırır.');
  if (t === 'ş') return say('Mermer minber: İmam Efendi Cuma günleri hutbeyi bu merdivenli kürsüden okur.');
  if (t === 'ğ') return say('Oymalı ceviz vaaz kürsüsü. Vaizler cemaate burada nasihat eder.');
  if (t === 'ü') return say('Yeşil zemin üzerine altın varakla işlenmiş bir hat levhası. Hattatın kalemi ne kadar ince!');
  if (t === 'â') return say('Rahlenin üzerinde, kadife kılıfı içinde Kur\'an-ı Kerim duruyor.');
  if (t === '!') return say('Renkli camlı pencerelerden süzülen ışık halıya düşüyor.');
  if (t === '8') return say('Yekpare mermer sütun. Kubbenin yükünü taşıyor.');
  if (t === '3') return say('Yaşlı cemaat için minderli bir sedir.');
  return null;
}
async function abdestAl() {
  if (abdestVar()) return say('Abdestin zaten var. Ferahlık içindesin.');
  await say('Musluğu açtın. Serin su mermer teknede şırıldıyor...');
  const adim = ['Ellerini bileklere kadar yıkadın.', 'Ağzına ve burnuna su verdin.', 'Yüzünü yıkadın.', 'Kollarını dirseklerle beraber yıkadın.', 'Başını ve kulaklarını meshettin.', 'Ayaklarını topuklarla beraber yıkadın.'];
  for (const a of adim) { bip(880 + Math.random() * 200, .05, 'sine', .02); bip(660, .08, 'sine', .015, .06); await say(a, 900); }
  nz().abdest = Date.now(); kaydet();
  await say('Abdestini aldın. Gönlün de bedenin de ferahladı.');
}
// ---------------------------- cemaatle namaz ----------------------------
async function cemaatNamaz(h, d, ad, rekat) {
  const imam = h.npc.find(n => /_imam$/.test(n.id)), digerleri = h.npc.filter(n => n !== imam);
  if (!imam) return;
  const muzik = MUZIK.calan; MUZIK.durdur(); dialogKapat();
  await perde(1, 350);
  const ix = imam.x0, iy = imam.y0, saf = iy + 1;
  imam.x = ix; imam.y = iy; imam.yon = 'yukari'; imam.anim = null;
  // saf: imamın hemen arkası, ortadan iki yana; yetmezse ikinci saf
  const yerler = [];
  for (const sy of [saf, saf + 1]) for (const dx of [0, -1, 1, -2, 2, -3, 3, -4, 4, -5, 5]) { const x = ix + dx; if (GECER.has(karoAl(h, x, sy))) yerler.push([x, sy]); }
  O.x = yerler[0][0]; O.y = yerler[0][1]; O.yon = 'yukari';
  digerleri.forEach((n, i) => { const [x, y] = yerler[i + 1] || [n.x0, n.y0]; n.x = x; n.y = y; n.yon = 'yukari'; n.anim = null; });
  if (typeof takipSifirla === 'function') takipSifirla();
  NAMAZ_GIZLE = true;
  const durus = async (dr, ms, alt) => {
    NZ_YAZI.alt = alt;
    imam.durus = dr; await bekle(280);
    NAMAZ_DURUS = dr; for (const n of digerleri) n.durus = dr;
    await bekle(ms);
  };
  NZ_YAZI = { ust: `${ad} namazı · ${rekat} rekât farz`, alt: 'Niyet edildi' };
  await perde(0, 350);
  await bekle(900);
  const tekbir = () => { if (ayar.ses !== false) bip(392, .5, 'sine', .025); };
  tekbir(); NZ_YAZI.alt = 'İmam: "Allâhu Ekber" (İftitah tekbiri)'; await bekle(1300);
  for (let r = 1; r <= rekat; r++) {
    NZ_YAZI.ust = `${ad} namazı · ${r}. rekât`;
    await durus('kiyam', r === 1 ? 1500 : 1100, 'Kıyam: ayakta kıraat');
    tekbir(); await durus('ruku', 1100, 'Rükû: "Sübhâne rabbiye\'l-azîm"');
    await durus('kiyam', 550, 'Kavme: doğrulma');
    tekbir(); await durus('secde', 1100, 'Secde: "Sübhâne rabbiye\'l-a\'lâ"');
    await durus('oturus', 550, 'Celse: iki secde arası oturuş');
    tekbir(); await durus('secde', 1100, 'Secde');
    if (r === 2 && rekat > 2) await durus('oturus', 1500, 'Ka\'de-i ûlâ: ilk oturuş');
    if (r === rekat) await durus('oturus', 1700, 'Ka\'de-i âhire: son oturuş');
  }
  NZ_YAZI.ust = `${ad} namazı kılındı`; NZ_YAZI.alt = 'Selam: "Esselâmü aleyküm ve rahmetullah"';
  if (ayar.ses !== false) { bip(523, .6, 'sine', .025); bip(659, .8, 'sine', .022, .5); }
  await bekle(1800);
  NZ_YAZI.alt = 'Tesbihat ve dua...'; await bekle(1400);
  imam.durus = null; NAMAZ_DURUS = null; for (const n of digerleri) n.durus = null;
  NZ_YAZI = null;
  await perde(1, 300);
  for (const n of h.npc) { n.x = n.x0; n.y = n.y0; n.yon = n.yon0; n.anim = null; }
  NAMAZ_GIZLE = false;
  O.yon = 'asagi';
  await perde(0, 300);
  if (muzik) MUZIK.cal(muzik);
  // sonuç
  const bes = kilindiIsaretle(d);
  iyilestir(); melodi([659, 784, 988], .16);
  await say('İmam Efendi: Allah kabul etsin! Birlikte kılmak ne güzeldi.');
  await say('Gönlün huzurla doldu. Ottomonların da sakinleşip tamamen dinlendi.');
  const N = nz();
  if (Math.random() < .5 || N.toplam === 1) {
    const ikram = ['sifaOtu', 'iksir', 'super', 'kure'][N.toplam % 4];
    if (ESYA[ikram]) { O.canta[ikram] = (O.canta[ikram] || 0) + 1; await say(`Cemaatten yaşlı bir amca, çıkışta sana bir ${ESYA[ikram].ad} ikram etti. "Yolun açık olsun evlat!"`); }
  }
  if (d.cuma) { O.canta.superKure = (O.canta.superKure || 0) + 1; await say('Cuma namazının ardından cami avlusunda lokma dağıtılıyordu. Sana da bir Süper Ottotop hediye ettiler!'); }
  if (bes) {
    N.bes++; O.canta.canlandir = (O.canta.canlandir || 0) + 1; melodi([784, 988, 1175, 1568], .14);
    await say('İmam Efendi: Maşallah! Bugün beş vaktin hepsini cemaatle kıldın. Bu Canlandırma Otu senin olsun.');
  }
  const unvan = namazUnvani(N.toplam);
  if (unvan && unvan.esik === N.toplam) await say(`Yeni unvan: ${unvan.ad}! (${N.toplam} vakit cemaatle)`);
  kaydet();
}
let NAMAZ_GIZLE = false;
const NAMAZ_UNVAN = [{ esik: 1, ad: '🕌 Cemaate Katılan' }, { esik: 10, ad: '📿 Cami Dostu' }, { esik: 40, ad: '🌙 Cami Müdavimi' }, { esik: 100, ad: '⭐ Gönlü Mescitte' }];
function namazUnvani(n) { let u = null; for (const x of NAMAZ_UNVAN) if (n >= x.esik) u = x; return u; }
// ---------------------------- ekranlar ----------------------------
function vakitTablosu() {
  const d = vakitBilgi(), ad = ['İmsak', 'Güneş', 'Öğle', 'İkindi', 'Akşam', 'Yatsı'], kayit = nz().kayit[d.gunAnahtar] || 0;
  const vi = [0, -1, 1, 2, 3, 4];
  const satir = ad.map((a, i) => {
    const aktif = vi[i] >= 0 && vi[i] === d.aktif, kil = vi[i] >= 0 && (kayit & (1 << vi[i]));
    return `<tr style="${aktif ? 'background:#fff1c8;font-weight:bold' : ''}"><td>${a}${vi[i] === 1 && d.wd === 5 ? ' (Cuma)' : ''}</td><td style="text-align:right">${saatYaz(d.v[i])}</td><td style="text-align:center">${vi[i] < 0 ? '☀️' : kil ? '✅' : aktif ? '⏳' : '·'}</td></tr>`;
  }).join('');
  return `<b>📍 ${d.sehir}</b> · ${trSimdi().d}.${trSimdi().m}.${trSimdi().y}<br><table style="width:100%;margin:6px 0;border-collapse:collapse;font-size:15px">${satir}</table>` +
    `${d.aktif >= 0 ? `Şu an <b>${d.cuma ? 'Cuma' : VAKIT_AD[d.aktif]}</b> vakti${kilindiMi(d) ? ' — kılındı, Allah kabul etsin.' : '.'}` : 'Şu an kuşluk vakti (namaz vakti değil).'}<br>` +
    `<b>${VAKIT_EK[d.sonraki]}</b> ${sureYaz(d.kalan)} kaldı.<br><br><small>Vakitler Diyanet yöntemiyle, cihazının saatine göre hesaplanır. Şehrini Namaz Vakitleri menüsünden seçebilirsin.</small>`;
}
async function vakitEkrani() { await bilgi('🕰️ Namaz Vakitleri', vakitTablosu()); }
async function namazDefteri() {
  const N = nz(), u = namazUnvani(N.toplam), d = vakitBilgi();
  const gunler = Object.keys(N.kayit).slice(-7).reverse().map(k => `<tr><td>${k.split('-').reverse().join('.')}</td><td>${VAKIT_AD.map((a, i) => (N.kayit[k] & (1 << i)) ? '✅' : '▫️').join(' ')}</td></tr>`).join('');
  await bilgi('📿 Namaz Defteri', `Cemaatle kılınan: <b>${N.toplam}</b> vakit<br>Cuma namazı: <b>${N.cuma}</b> · Beş vakti tamamlanan gün: <b>${N.bes}</b><br>Unvan: <b>${u ? u.ad : '—'}</b><br>Abdest: ${abdestVar() ? '💧 var' : 'yok'}<br><br>` +
    `<small>${VAKIT_AD.join(' · ')}</small><table style="width:100%;font-size:15px">${gunler || '<tr><td>Henüz kayıt yok.</td></tr>'}</table>`);
}
async function namazMenusu() {
  while (true) {
    const i = await menu(['🕰️ Bugünün vakitleri', '📿 Namaz defterim', `📍 Şehir: ${nzSehir()[0]}`, `🔔 Vakit bildirimi: ${ayar.namazBildirim === false ? 'Kapalı' : 'Açık'}`, `🕌 Ekranda vakit göstergesi: ${ayar.namazGosterge === false ? 'Kapalı' : 'Açık'}`, '↩️ Geri'], { panel: true, sutun: 1, baslik: '🕌 Namaz' });
    if (i === 0) await vakitEkrani();
    else if (i === 1) await namazDefteri();
    else if (i === 2) {
      const j = await menu(NZ_SEHIRLER.map(s => s[0]), { panel: true, sutun: 3, baslik: '📍 Şehrini seç', baslangic: NZ_SEHIRLER.indexOf(nzSehir()) });
      if (j >= 0) { ayar.sehir = NZ_SEHIRLER[j][0]; ayarKaydet(); NZ_SON = null; }
    }
    else if (i === 3) { ayar.namazBildirim = ayar.namazBildirim === false; ayarKaydet(); }
    else if (i === 4) { ayar.namazGosterge = ayar.namazGosterge === false; ayarKaydet(); }
    else return;
  }
}
function namazKarti() { const N = O.namaz; if (!N || !N.toplam) return ''; const u = namazUnvani(N.toplam); return `<br>🕌 Cemaatle namaz: <b>${N.toplam}</b> vakit${u ? ` · ${u.ad}` : ''}`; }
// ---------------------------- kayıt güvenliği ----------------------------
// v10'da bazı evlerin yerine cami yapıldı: o evin içinde kaydedilmiş oyunlar cami önüne alınır
const _yukleNamaz = yukle;
yukle = function () {
  const v = _yukleNamaz(); if (!v) return v;
  const duzelt = o => {
    if (!o || !o.harita) return;
    if (!HARITALAR[o.harita]) {
      const m = o.harita.match(/^ic_([a-z]+)_/); const k = m && HARITALAR[m[1]] ? m[1] : 'kasaba', h = HARITALAR[k];
      const c = (h.binalar || []).find(b => b.tip === 'cami' || b.tip === 'mescit') || (h.binalar || [])[0];
      o.harita = k; if (c) { o.x = c.x + c.kapilar[0]; o.y = c.y + 3; }
    }
    const h = HARITALAR[o.harita];
    if (!GECER.has(karoAl(h, o.x, o.y))) { // durduğu yere bina yapıldıysa en yakın açık hücre
      let en = null;
      for (let r = 1; r < 12 && !en; r++) for (let dy = -r; dy <= r && !en; dy++) for (let dx = -r; dx <= r; dx++) if (GECER.has(karoAl(h, o.x + dx, o.y + dy))) { en = [o.x + dx, o.y + dy]; break; }
      if (en) { o.x = en[0]; o.y = en[1]; }
    }
  };
  duzelt(v); duzelt(v.sonSifa);
  return v;
};
