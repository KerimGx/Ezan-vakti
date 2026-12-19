"use strict";
// =====================================================================
//  Binalar ve iç mekânlar: her binanın içine girilebilir.
//  Şifahane, çarşı dükkânı, konaklar, Bilge Konağı ve Er Meydanı (arena)
// =====================================================================
const BINA_TIP = { H: 'sifahane', M: 'carsi', A: 'arena', J: 'konak', D: 'yuva', E: 'ev', ')': 'cami' };
function binalariBul(h) {
  const gor = new Set(), list = [];
  for (let y = 0; y < h.H; y++) for (let x = 0; x < h.W; x++) {
    const ch = h.m[y][x]; if (!CATI[ch] || gor.has(x + ',' + y)) continue;
    let x1 = x; while (x1 + 1 < h.W && h.m[y][x1 + 1] === ch) x1++;
    let y1 = y; while (y1 + 1 < h.H && h.m[y1 + 1][x] === ch) y1++;
    for (let yy = y; yy <= y1; yy++) for (let xx = x; xx <= x1; xx++) gor.add(xx + ',' + yy);
    const wy = y1 + 1, kapilar = [], kch = [];
    for (let xx = x; xx <= x1; xx++) { const t = h.m[wy] && h.m[wy][xx]; if (t && KAPI.includes(t)) { kapilar.push(xx - x); kch.push(t); } }
    if (!kapilar.length) continue;
    let tip = BINA_TIP[kch[0]] || 'ev'; if (tip === 'cami' && x1 - x + 1 < 5) tip = 'mescit';
    list.push({ x, y, w: x1 - x + 1, ch, kapilar, kch: kch[0], tip });
  }
  return list;
}

// ----------------------------- şablonlar ----------------------------------
const IC_SABLON = {
  sifahane: ['############', '#^^&^!!^&^^#', '#5::::::::5#', '#8::1111::8#', '#::::::::::#', '#7:~~~~~~:9#', '#::~~~~~~::#', '#3::~~~~::4#', '#3::::::::5#', '#####==#####'],
  carsi: ['############', '#$$$!$$!$$$#', '#*_________#', '#11111___**#', '#_________*#', '#5_~~~~~~__#', '#__~~~~~~_4#', '#*________5#', '#####==#####'],
  yuva: ['##########', '#!%/!!%2!#', '#<____5_i#', '#<__~~~__#', '#___~~~_4#', '#33_~~~__#', '#7_______#', '####==####'],
  konak: ['############', '#2222!!2222#', '#__________#', '#_ii_>>_ii_#', '#__________#', '#_ii_~~_ii_#', '#____~~____#', '#+_______5_#', '#6________6#', '#####==#####'],
  ev0: ['##########', '#^!%!!^&!#', '#33333___#', '#__~~~~__#', '#5_~~~~_4#', '#__~~~~__#', '#7______5#', '####==####'],
  ev1: ['##########', '#&!/!%!2!#', '#______i_#', '#_4__~~__#', '#____~~_6#', '#33_____5#', '#7_______#', '####==####'],
  ev2: ['########', '#%!/!^%#', '#3___i_#', '#3_~~__#', '#__~~_4#', '#5____7#', '###==###'],
  // cami: mihrap (ç), minber (ş), vaaz kürsüsü (ğ), hat levhası (ü), halı (ı), rahle (â), abdest musluğu (ö)
  cami: ['###############', '#ü!&^!^ç^!^&!ü#', '#8ııığııışııı8#', '#ııııııııııııı#', '#ııııııııııııı#', '#8ııııııııııı8#', '#ııııııııııııı#', '#âıııııııııııâ#', '#3ıııııııııııö#', '#######==######'],
  mescit: ['###########', '#ü!&!ç!&!ü#', '#ıııııışıı#', '#ııııııııı#', '#ııııııııı#', '#âıııııııâ#', '#3ıııııııö#', '#####=#####'],
  arena: ['############', '#^^%^!!^%^^#', '#|8::::::8|#', '#6::::::::6#', '#::@@@@@@::#', '#::@@@@@@::#', '#::@@@@@@::#', '#::@@@@@@::#', '#6::::::::6#', '#|::::::::|#', '#33::::::33#', '#::::::::::#', '#####==#####']
};
const IC_AD = { cami: 'Cami-i Şerif', mescit: 'Mescit', sifahane: 'Şifahane', carsi: 'Çarşı Dükkânı', yuva: 'Evin', konak: 'Bilge Konağı', ev: 'Konak', arena: 'Er Meydanı' };
const IC_ZEMIN = { cami: 'ı', mescit: 'ı', sifahane: ':', carsi: '_', yuva: '_', konak: '_', ev: '_', arena: ':' };

// Türk mitolojisi ve Osmanlı'dan anlatılar (konak sakinleri)
const ANLATI = [
  ['Ozan Dede', 'yasli', ['Kopuzumu duyuyor musun? Dede Korkut boylarını anlatırım ben.', 'Basat, tek gözlü Tepegöz\'ü yenmek için onun tek zayıf yerini bulmuş: gözünü!', 'Derler ki Tepegöz hâlâ dağlarda bir yerde uyuyor... Baron yenilince uyanacakmış.']],
  ['Nine', 'nine', ['Gel evladım, otur şöyle sedire. Bir çay koyayım.', 'Umay Ana bebekleri ve anneleri korur. Beşiklerin başında kanatlı bir kuş gibi bekler.', 'Gökte bir kuş süzüldüğünü görürsen, belki de odur...']],
  ['Kervancı Yusuf', 'tuccar', ['İpek Yolu\'nu baştan başa dolaştım, ama böyle ottomonlar hiçbir diyarda yok!', 'Kaf Dağı\'nın ardında Zümrüdüanka yaşarmış. Yüzlerce yıl yaşar, sonra küllerinden doğarmış.', 'Kızıl Volkan\'ın tepesinde bir kanat sesi duymuştum... Kimseye söyleme.']],
  ['Hattat Selim', 'hattat', ['Kamış kalemle yazı yazmak sabır ister. Ottomon yetiştirmek de öyle.', 'Ergenekon\'da demir dağı eriten atalarımıza yolu bir bozkurt göstermiş.', 'Fısıltı Ormanı\'nda gümüş yeleli bir kurt görülürmüş, gece yarısı uluyan...']],
  ['Kahveci Rıfat', 'kahveci', ['Bir fincan kahvenin kırk yıl hatırı vardır, bilirsin.', 'Nasreddin Hoca eşeğine ters binmiş. "Hocam neden ters bindin?" demişler. "Ben ters binmedim, eşek ters duruyor!" demiş.', 'Hah hah! Ottomonlarını da böyle güldürmeyi unutma.']],
  ['Ebru Ustası Leman', 'kiz2', ['Suyun üstüne boyaları serpip kâğıda aktarırım. Her ebru tektir, ottomonlar gibi!', 'Sisli Bataklık\'ta Şahmeran\'ın saklı bahçesi varmış. Yılanların şahı, yarı insan yarı yılan...', 'Sırrını kimseye söylemeyene şifa bilgisini öğretirmiş.']],
  ['Balıkçı Reis', 'reis', ['Denizde fırtına çıktığında Su İyesi\'ne dua ederiz.', 'Her suyun bir iyesi vardır derler. Pınarın, gölün, denizin...', 'Sahil Yolu\'nun kuzeyindeki kayalıklarda bazen mavi bir ışık parlar.']],
  ['Çoban Ali', 'coban', ['Yaylada sürülerimi otlatırken bir at gördüm; kanatları vardı!', 'Tulpar derler ona. Kahramanların kanatlı atıdır, rüzgârdan hızlı koşar.', 'Rüzgâr Yaylası\'nda iz sürersen belki sen de görürsün.']],
  ['Karagözcü Hayri', 'hattat', ['Perdeyi kurdum, mumu yaktım! Karagöz ile Hacivat birazdan çıkar.', 'Hacivat: "Ah, Karagöz\'üm! Ottomon Diyarı ne güzel bir yer." Karagöz: "Güzel ama her çalıdan bir ottomon fırlıyor!"', 'Hah hah! Gölge oyunu en çok Ayışığı Kasabası\'nda sevilir.']],
  ['Yaşlı Avcı', 'yasli', ['Karlı Zirve\'de kış hiç bitmez. Ayaz Ata dolaşır oralarda.', 'Ak sakallı, buz nefesli bir ihtiyar... İyilere hediye, kötülere ayaz getirir.', 'Bir de Yelbeğen var, çok başlı dev. Gök Tapınağı\'nın yakınında yaşarmış.']],
  ['Kâhin Kadın', 'kahin', ['Gök Tanrı\'nın, Ülgen\'in ve Erlik\'in hikâyesini bilir misin?', 'Ülgen gökte, Erlik yeraltında hüküm sürer. Erlik\'in ottomonları karanlıkta parlar.', 'Kristal Mağarası\'nın derinliklerinde yeraltının kapısı varmış...']],
  ['Kilimci Fatma', 'nine', ['Her kilimin bir dili var. Bu "elibelinde" motifi bereketi anlatır.', 'Bu "koçboynuzu" ise güç ve kahramanlık demek.', 'Al bakalım, yolunda işine yarar!']],
  ['Hezarfen Hayranı', 'genc2', ['Hezârfen Ahmed Çelebi kanat takıp Galata Kulesi\'nden uçmuş, bilir misin?', 'Ben de rüzgâr ottomonlarımla bir gün uçacağım!', 'Rüzgâr tipine karşı taş ve elektrik iyi gelir; ama metal onu durdurur.']],
  ['Karakoncolos Avcısı', 'bekci2', ['Zemheri ayında gece dışarı çıkma! Karakoncolos dolaşır.', 'Kapıyı çalıp seslenir, adını bilirse çağırır... Cevap verme sakın!', 'Ayışığı Kasabası\'nın batısındaki mezarlıkta görülmüş...']]
];
const HEDIYE = ['iksir', 'kure', 'super', 'superKure', 'canlandir', 'sifaOtu', 'kure'];
const ESNAF_STIL = {
  hemsire: { osm: 1, sac: '#5a3a2a', sacTip: 'uzun', ust: '#ffffff', alt: '#d8a0b0', sapka: '#f4f4f8', sapkaTip: 'yemeni', kaftan: '#e48aa6' },
  hekim: { osm: 1, sac: '#3a2a1a', ust: '#f4efe4', alt: '#3a3a4a', sapka: '#2a6a5a', sapkaTip: 'kavuk', kaftan: '#2a7a6a', sakal: true },
  esnaf: { osm: 1, sac: '#3a2a1a', ust: '#f4efe4', alt: '#3a3a5a', sapka: '#c8302a', sapkaTip: 'fes', yelek: '#2a4a8a', kusak: '#e8b030', sakal: true },
  yasli: { osm: 1, sac: '#dddddd', sacTip: 'kel', ust: '#f4efe4', alt: '#4a3a2a', sapka: '#7a3a2a', sapkaTip: 'kavuk', kaftan: '#7a5a3a', sakal: true },
  nine: { osm: 1, sac: '#cccccc', sacTip: 'uzun', ust: '#e8d8c0', alt: '#6a4a5a', sapka: '#f0ece2', sapkaTip: 'yemeni', kaftan: '#8a4a6a' },
  tuccar: { osm: 1, sac: '#2a1a0a', ust: '#f4efe4', alt: '#4a3a2a', sapka: '#e8e0d0', sapkaTip: 'kavuk', kaftan: '#a8682a', kusak: '#3a6a3a', sakal: true },
  hattat: { osm: 1, sac: '#3a2a1a', ust: '#f4efe4', alt: '#3a3a4a', sapka: '#b82a2a', sapkaTip: 'fes', kaftan: '#3a4a6a' },
  kahveci: { osm: 1, sac: '#2a1a0a', ust: '#f4efe4', alt: '#2a2a3a', sapka: '#c8302a', sapkaTip: 'fes', yelek: '#6a2a2a', kusak: '#e8b030', sakal: true },
  kiz2: { osm: 1, sac: '#7a3a1a', sacTip: 'uzun', ust: '#e8a0b8', alt: '#5a4a8a', yelek: '#5a2a7a' },
  reis: { osm: 1, sac: '#2a2a2a', ust: '#f4f4f8', alt: '#2a3a6a', sapka: '#2a3a6a', sapkaTip: 'kalpak', yelek: '#2a4a8a', sakal: true },
  coban: { osm: 1, sac: '#6a4a2a', ust: '#a8743a', alt: '#4a4a3a', sapka: '#5a4636', sapkaTip: 'kalpak', yelek: '#6a5038', sakal: true },
  kahin: { osm: 1, sac: '#1a1a2a', sacTip: 'uzun', ust: '#3a2a5a', alt: '#2a1a3a', sapka: '#5a3a8a', sapkaTip: 'yemeni', kaftan: '#4a2a6a' },
  genc2: { osm: 1, sac: '#2a1a0a', sacTip: 'diken', ust: '#f4efe4', alt: '#3a4a6a', yelek: '#3a8a5a', kusak: '#e8b030' },
  bekci2: { osm: 1, sac: '#3a3a3a', ust: '#f4efe4', alt: '#3a2a2a', sapkaTip: 'bork', kaftan: '#8a2a2a', kusak: '#e8b030', sakal: true },
  katip: { osm: 1, sac: '#3a2a1a', ust: '#f4efe4', alt: '#3a3a4a', sapka: '#f0ece2', sapkaTip: 'kavuk', kaftan: '#4a5a8a' },
  hakem: { osm: 1, sac: '#2a2a2a', ust: '#f4efe4', alt: '#3a2a2a', sapkaTip: 'bork', kaftan: '#2a4a8a', kusak: '#e8b030', sakal: true }
};

// Cami ve mescit sakinleri: imam, müezzin ve cemaat (davranışları namaz.js'de)
ESNAF_STIL.imam = { osm: 1, sac: '#3a2a1a', ust: '#f4efe4', alt: '#3a3a3a', sapka: '#2a6a4a', sapkaTip: 'kavuk', kaftan: '#2e3a34', sakal: true };
ESNAF_STIL.muezzin = { osm: 1, sac: '#2a1a0a', ust: '#f4efe4', alt: '#3a3a4a', sapka: '#f4efe4', sapkaTip: 'kavuk', kaftan: '#3a4a6a', sakal: true };
const CEMAAT_STIL = ['yasli', 'coban', 'tuccar', 'kahveci', 'genc2', 'hattat', 'esnaf'];
function camiSakinleri(ic, anahtar, k, npc) {
  const buyuk = ic.tip === 'cami', ix = buyuk ? 7 : 5;
  ic.camiDis = k; ic.mihrap = [ix, 2];
  npc({ id: anahtar + '_imam', x: ix, y: 2, yon: 'asagi', stil: ESNAF_STIL.imam, ad: 'İmam Efendi', ozel: () => camiImam() });
  if (buyuk) npc({ id: anahtar + '_mu', x: 4, y: 3, yon: 'sag', stil: ESNAF_STIL.muezzin, ad: 'Müezzin Efendi', ozel: () => muezzinKonus() });
  const yer = buyuk ? [[3, 5, 'yukari'], [10, 4, 'yukari'], [6, 6, 'yukari'], [12, 6, 'sol']] : [[2, 4, 'yukari'], [8, 3, 'sol']];
  yer.forEach(([x, y, yon], i) => {
    const s = CEMAAT_STIL[(x * 3 + y + k.length + i) % CEMAAT_STIL.length];
    npc({ id: anahtar + '_c' + i, x, y, yon, stil: ESNAF_STIL[s], ad: 'Cemaatten biri', cemaat: true, ozel: () => cemaatKonus(i) });
  });
}

let ANLATI_SIRA = 0;
const anlatiSec = () => ANLATI[(ANLATI_SIRA++ * 5) % ANLATI.length];
function icMekanKur() {
  const yeni = {};
  for (const k in HARITALAR) {
    const h = HARITALAR[k]; if (h.ic) continue;
    h.binalar = binalariBul(h);
    if (h.binalar.filter(b => b.tip !== 'ev').length >= 2) h.m = h.m.map(r => r.map(c => c === 'P' ? '0' : c)); // kasabalarda kaldırım
    for (const b of h.binalar) {
      const tip = b.tip, anahtar = `ic_${k}_${b.x}_${b.y}`;
      let sab = IC_SABLON[tip];
      if (tip === 'ev') sab = IC_SABLON['ev' + ((b.x * 7 + b.y * 3) % 3)];
      const ust = sab[1].split('').map(c => '!2/^'.includes(c) ? c : '#').join(''), satir = [sab[0], ust, ...sab.slice(1)];
      const ic = {
        ad: tip === 'ev' ? IC_AD.ev : IC_AD[tip], zemin: IC_ZEMIN[tip], kenar: ',', ic: true, tip, dis: k, bina: b,
        muzik: tip === 'arena' ? 'mehter' : (tip === 'cami' || tip === 'mescit') ? null : 'konak', arka: h.arka, magaza: h.magaza, ortam: null,
        satir, W: satir[0].length, H: satir.length, m: satir.map(s => s.split('')),
        npc: [], esya: [], tetik: [], engel: [], isinlar: {}, renk: null
      };
      // çıkışlar ve girişler
      const cikis = []; ic.m[ic.H - 1].forEach((c, x) => { if (c === '=') cikis.push(x); });
      b.ic = anahtar; b.giris = [];
      b.kapilar.forEach((d, i) => b.giris.push([cikis[Math.min(cikis.length - 1, Math.round(i * (cikis.length - 1) / Math.max(1, b.kapilar.length - 1)))], ic.H - 2]));
      cikis.forEach((x, j) => { const i = Math.min(b.kapilar.length - 1, Math.round(j * (b.kapilar.length - 1) / Math.max(1, cikis.length - 1))); ic.isinlar[x + ',' + (ic.H - 1)] = [k, b.x + b.kapilar[i], b.y + 3, 'asagi']; });
      const npc = (o) => { o.y += 1; ic.npc.push(Object.assign({ yon: 'asagi', harita: anahtar }, o, { x0: o.x, y0: o.y, yon0: o.yon || 'asagi' })); };
      const r = tohum(b.x * 31 + b.y * 17 + k.length * 7);
      if (tip === 'sifahane') {
        npc({ id: anahtar + '_s', x: 5, y: 2, stil: ESNAF_STIL.hemsire, ad: 'Şifacı Sevgi Hatun', ozel: () => sifaEvi() });
        npc({ id: anahtar + '_h', x: 2, y: 6, yon: 'sag', stil: ESNAF_STIL.hekim, ad: 'Hekimbaşı', sozler: hekimSozleri(r) });
      } else if (tip === 'carsi') {
        npc({ id: anahtar + '_e', x: 3, y: 2, stil: ESNAF_STIL.esnaf, ad: 'Esnaf', ozel: () => market() });
        const a = anlatiSec();
        npc({ id: anahtar + '_m', x: 8, y: 6, yon: 'sol', stil: ESNAF_STIL[a[1]], ad: a[0], sozler: a[2].map(s => `${a[0]}: ${s}`) });
      } else if (tip === 'yuva') {
        const anne = h.npc.find(n => n.id === 'anne');
        if (anne) { h.npc.splice(h.npc.indexOf(anne), 1); Object.assign(anne, { x: 6, y: 5, x0: 6, y0: 5, yon: 'sol', yon0: 'sol', harita: anahtar, stil: Object.assign({}, anne.stil, { osm: 1, sapka: '#e07a8a', sapkaTip: 'yemeni', kaftan: '#c8607a' }), ozel: () => anneKonus() }); ic.npc.push(anne); }
      } else if (tip === 'konak') {
        npc({ id: anahtar + '_k', x: 5, y: 2, stil: ESNAF_STIL.katip, ad: 'Kâtip Efendi', sozler: ['Kâtip Efendi: Burası Bilge Ayşe\'nin konağı. Diyarın bütün ottomon kayıtları bu raflarda.', 'Kâtip Efendi: Takiyüddin Efendi zamanında gökyüzünü bu usturlapla gözlerlermiş.', 'Kâtip Efendi: Rafları incele; eski kitaplarda efsanevi ottomonların izleri yazılı.'] });
      } else if (tip === 'ev') {
        const say2 = ic.W >= 10 ? 2 : 1, yerler = [[6, 3], [3, 4], [7, 5], [4, 5]].filter(([x, y]) => x < ic.W - 1 && y < ic.H - 1 && IC_YER.includes(ic.m[y + 1][x]));
        for (let i = 0; i < say2 && i < yerler.length; i++) {
          const a = anlatiSec(), [x, y] = yerler[i], id = anahtar + '_' + i, hediye = HEDIYE[ANLATI_SIRA % HEDIYE.length];
          npc({ id, x, y, yon: i ? 'sol' : 'asagi', stil: ESNAF_STIL[a[1]], ad: a[0], ozel: () => sakinKonus(id, a, hediye) });
        }
      } else if (tip === 'cami' || tip === 'mescit') {
        if (typeof camiSakinleri === 'function') camiSakinleri(ic, anahtar, k, npc);
      } else if (tip === 'arena') {
        // ustayı içeri al
        let usta = null, en = 99;
        for (const n of h.npc) if (n.egitmen && n.egitmen.rozet) { const d = Math.abs(n.x0 - (b.x + b.w / 2)) + Math.abs(n.y0 - (b.y + 3)); if (d < en) { en = d; usta = n; } }
        if (usta && en < 12) {
          h.npc.splice(h.npc.indexOf(usta), 1);
          Object.assign(usta, { x: 5, y: 4, x0: 5, y0: 4, yon: 'asagi', yon0: 'asagi', harita: anahtar });
          ic.npc.push(usta);
          const rz = ROZETLER.find(z => z.id === usta.egitmen.rozet); ic.renk = rz ? rz.renk : '#c8382a'; b.renk = ic.renk;
          ic.ad = `${usta.ad.replace('Usta ', '')} Er Meydanı`;
          npc({ id: anahtar + '_hk', x: 9, y: 10, yon: 'sol', stil: ESNAF_STIL.hakem, ad: 'Meydan Hakemi', sozler: [`Meydan Hakemi: Er meydanına hoş geldin! Burada ${usta.ad} ile güreşir gibi kozlarını paylaşırsın.`, `Meydan Hakemi: ${usta.ad}'nın sevdiği tip: ${TIP[TUR[(typeof usta.egitmen.takim === 'function' ? usta.egitmen.takim() : usta.egitmen.takim).slice(-1)[0][0]].tip].ad}. Ona göre hazırlan!`] });
        } else ic.renk = '#c8382a';
      }
      yeni[anahtar] = ic;
    }
  }
  Object.assign(HARITALAR, yeni);
}
function hekimSozleri(r) {
  const t = [
    'Hekimbaşı: Hayalet tipine normal hamleler hiç işlemez. Karanlık ise hayaletin korkulu rüyasıdır.',
    'Hekimbaşı: Zehir; bitki ve peri tiplerine çok etkili, ama metal zehirlenmez.',
    'Hekimbaşı: Metal; buz, taş ve periye karşı sağlamdır. Ateş ve elektrik onu eritir.',
    'Hekimbaşı: Peri; ejderleri ve karanlığı alt eder. Zehir ve metal ona zarar verir.',
    'Hekimbaşı: Ruh tipine karanlık ve hayalet hamleleri çok etkilidir.'
  ];
  const i = Math.floor(r() * t.length);
  return ['Hekimbaşı: İbn-i Sina\'nın kitaplarını okuyarak yetiştim. Ottomonlar da insanlar gibi şifaya muhtaçtır.', t[i], t[(i + 2) % t.length]];
}
async function anneKonus() {
  await say('Annen: Hoş geldin {isim}! Biraz dinlen, ottomonların da dinlensin.');
  await sifaUygula(); await say('Ottomonların tamamen iyileşti!');
  await say(['Annen: Sofrada mercimek çorbası var, soğumadan iç!', 'Annen: Ottomonlarını iyi besle ve onlara iyi davran, olur mu?', 'Annen: Yorulursan eve gel, sıcak bir çorba hazır!'][Math.floor(Math.random() * 3)]);
}
async function sakinKonus(id, a, hediye) {
  for (const s of a[2]) await say(`${a[0]}: ${s}`);
  if (!O.alinan[id] && hediye && ESYA[hediye]) {
    O.alinan[id] = 1; O.canta[hediye] = (O.canta[hediye] || 0) + 1; melodi([784, 988, 1319]);
    await say(`${a[0]} sana bir ${ESYA[hediye].ad} hediye etti!`); kaydet();
  }
}
// Kitaplık ve eşya yazıları
const KITAP = [
  'Eski bir kitap: "Gök Tanrı\'nın kızı Umay, iyiliği korur. Peri ottomonlarının ışığı ondan gelir."',
  'Bir el yazması: "Zümrüdüanka küllerinden doğar. Ateşi ne söner ne yakar."',
  'Kitapta bir harita: Kaf Dağı\'nın ardında, bulutların üstünde altın bir kuş resmi var.',
  'Dede Korkut Kitabı: "Ağız açmayınca göñül şâd olmaz..." Yanında Tepegöz\'ün bir çizimi var.',
  'Bir yaprak: "Şahmeran\'ın sırrını tutan, şifanın sırrına erer."',
  'Bir defter: "Bozkurt, kayıp yolcuları Ergenekon\'dan çıkarır. Gümüş yelesi ay ışığında parlar."',
  'Yıldız cetveli: Takiyüddin\'in gözlemleri. Kenarlarda ottomon burçları çizilmiş!',
  'Bir şiir: "Kuşlar dahi bilir yuvası nerde, sen de bil ottomonunun gönlünü..."'
];
async function icEtkilesim(t, x, y) {
  const h = harita();
  if ((h.tip === 'cami' || h.tip === 'mescit') && typeof camiEtkilesim === 'function') { const r = camiEtkilesim(t, x, y); if (r) return r; }
  if (t === '1') { const n = npcBul(h, x + YON[O.yon][0], y + YON[O.yon][1]); if (n) return konus(n); return say('Cilalı ceviz bir tezgâh.'); }
  if (t === '2' || t === 'i') return say(KITAP[(x * 3 + y * 5 + O.x) % KITAP.length]);
  if (t === '7') { await say('Sedef kakmalı Emanet Sandığı. Ottomonlarını burada saklayabilirsin.'); return kutuEkrani(); }
  if (t === '9') { await say('Şifa havuzunun berrak suyu ottomonlarını tazeliyor...'); await sifaUygula(); return say('Ottomonların tamamen iyileşti!'); }
  if (t === '<') { await say('Yumuşacık yorganın altına girip biraz kestirdin...'); await sifaUygula(); return say('Dinlendin! Ottomonların tamamen iyileşti.'); }
  if (t === '4') return say('İnce belli bardaklarda tavşan kanı çay. Mis gibi kokuyor!');
  if (t === '5') return say('Saksıda rengârenk laleler. Lale Devri\'nden kalma bir tür olmalı.');
  if (t === '6') return say('Pirinç mangalda közler çıtırdıyor. İçerisi sıcacık.');
  if (t === '/') return say('Ocakta odunlar yanıyor. Üstünde bir bakır cezve duruyor.');
  if (t === '3') return say('Minderli sedir. Oturup soluklanmak için birebir.');
  if (t === '8') return say('Mermer sütun, ince bir altın işlemeyle süslenmiş.');
  if (t === '*') return say('Çuvallarda baharat, küplerde zeytinyağı var.');
  if (t === '|') return say('Tuğ ve sancak. Er meydanının şanını taşıyor.');
  if (t === '>') return say('Rahlenin üstünde açık bir kitap: "Ottomon Diyarı Tarihi, Cilt I"');
  if (t === '+') return say('Pirinç bir usturlap. Yıldızların yerini ölçmeye yarıyor.');
  if (t === '^') return say('İznik çinisi. Laleler, karanfiller ve mavi kıvrımlar...');
  if (t === '%') return say('Duvarda el dokuması bir kilim asılı.');
  if (t === '!') return say('Kafesli pencereden dışarısı görünüyor.');
  if (t === '$') return say('Raflarda bakır kaplar, ipek kumaşlar ve baharat kavanozları.');
  if (t === '&') return say('Duvar nişinde bir kandil titrek titrek yanıyor.');
  return null;
}
const IC_ETKILESIM = '1279<4563/8*|>+^%!$&içşğüâö';
function binaBul(h, x, y) { return (h.binalar || []).find(b => b.y + 2 === y && x >= b.x && x < b.x + b.w); }
async function binayaGir(x, y) {
  const h = harita(), b = binaBul(h, x, y); if (!b || !b.ic) return kapi(karoAl(h, x, y));
  const i = Math.max(0, b.kapilar.indexOf(x - b.x)), [gx, gy] = b.giris[i];
  bip(520, .07, 'triangle', .05); bip(700, .08, 'triangle', .05, .06);
  await perde(1, 220);
  await haritaGir(b.ic, gx, gy, 'yukari');
  await perde(0, 220);
  banner = { m: harita().ad, son: performance.now() + 2000 };
}

icMekanKur();
const ETIKET_AD = { sifahane: 'ŞİFAHANE', carsi: 'ÇARŞI', konak: 'BİLGE KONAĞI', yuva: 'EVİN', arena: 'ER MEYDANI' };
function binaEtiketleri(h) {
  return (h.binalar || []).filter(b => ETIKET_AD[b.tip]).map(b => [b.x + b.w / 2, b.y + (b.tip === 'arena' ? .55 : .8), ETIKET_AD[b.tip]]);
}
// Pencerelerden süzülen gün ışığı
function icIsikHuzmesi(x, h, cx, cy, now) {
  const dis = HARITALAR[h.dis], gece = dis && (dis.ortam === 'gece' || dis.ortam === 'karanlik');
  if (gece) return;
  x.save(); x.globalCompositeOperation = 'lighter';
  for (let xx = 0; xx < h.W; xx++) if (h.m[2][xx] === '!') {
    const sx = xx * 16 - cx, sy = 3 * 16 - cy, a = .07 + Math.sin(now / 900 + xx) * .015;
    x.fillStyle = `rgba(255,230,160,${a})`;
    x.beginPath(); x.moveTo(sx + 3, sy); x.lineTo(sx + 13, sy); x.lineTo(sx + 22, sy + 40); x.lineTo(sx + 6, sy + 40); x.closePath(); x.fill();
  }
  x.restore();
}
