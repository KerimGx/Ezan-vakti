// Canavarlar, seçkin özellikleri ve bölüm sonu düşmanları.
// hp/dmg: seviyeye göre temel değerin çarpanı. wind: vuruştan önceki hazırlık (kaçma payı).

export const MOBS = {
  // --- Perde I: Ağlamayan Köy
  kefenli: { name: 'Kefenli', model: 'kefenli', ai: 'yakin', hp: 1, dmg: 1, spd: 2.5, r: .42, range: 1.5, wind: .55, cd: 1.5, desc: 'Kefeni yıkanmadan gömülmüş. Yürüyor çünkü kimse ona yatmasını söylemedi.' },
  dikisli: { name: 'Dikişli', model: 'dikisli', ai: 'atilgan', hp: .62, dmg: .85, spd: 4.9, r: .36, range: 1.3, wind: .35, cd: 1.2, leap: 5, desc: 'Ağıt yakmasın diye ağzı dikilmiş bir ulak.' },
  mezareri: { name: 'Mezar Eri', model: 'mezareri', ai: 'kalkan', hp: 1.5, dmg: 1.1, spd: 2.7, r: .45, range: 1.7, wind: .5, cd: 1.7, block: .7, desc: 'Nöbeti bitmedi. Komutanı da öldü ama emri geri almadı.' },
  kemikokcu: { name: 'Kemik Okçu', model: 'kemikokcu', ai: 'menzil', hp: .7, dmg: .9, spd: 2.7, r: .38, range: 9, wind: .6, cd: 2.2, proj: 'ok', pspd: 12, desc: 'Yayı çekerken hâlâ nefesini tutuyor.' },
  agitkadin: { name: 'Feryatçı', model: 'agitkadin', ai: 'buyucu', hp: .8, dmg: 1.15, spd: 2.2, r: .4, range: 9, wind: .9, cd: 3, type: 'golge', aoe: 1.9, fly: 1, desc: 'Ağıdı yarım kaldı; şimdi yalnızca çığlığı var.' },
  tastasiyan: { name: 'Taş Taşıyan', model: 'tastasiyan', ai: 'agir', hp: 3.4, dmg: 1.9, spd: 1.8, r: .8, range: 2.5, wind: 1.0, cd: 2.6, aoe: 2.3, poise: 1, desc: 'Sırtındaki mezar taşlarında tek bir isim yok.' },
  fisilti: { name: 'Fısıltı', model: 'fisilti', ai: 'yakin', hp: .32, dmg: .5, spd: 4.2, r: .28, range: 1.0, wind: .3, cd: 1.1, swarm: 1, desc: 'Unutulmuş çocuk sesleri. Kalabalık gelirler.' },
  kopek: { name: 'Yas Köpeği', model: 'kopek', ai: 'atilgan', hp: .7, dmg: .9, spd: 5.4, r: .42, range: 1.4, wind: .35, cd: 1.5, leap: 6, quad: 1, desc: 'Sahibinin mezarını beklerken derisini bile unuttu.' },
  // --- Perde II: Kül Ormanı
  korbeden: { name: 'Kor Beden', model: 'korbeden', ai: 'patlar', hp: .6, dmg: 2.2, spd: 4.1, r: .4, range: 1.6, wind: .7, cd: 1, type: 'ates', aoe: 2.8, desc: 'İçinde sönmeyen bir yangın taşır. Sarılmak ister.' },
  kokkol: { name: 'Kökkol', model: 'kokkol', ai: 'yakin', hp: 1.6, dmg: 1.15, spd: 2.4, r: .5, range: 2.2, wind: .65, cd: 1.7, desc: 'Ormanda kaybolanı kökler sahiplenir.' },
  dumanli: { name: 'Duman Feryatçısı', model: 'agitkadin', tint: '#ff7a3a', ai: 'buyucu', hp: .85, dmg: 1.2, spd: 2.3, r: .4, range: 9, wind: .85, cd: 2.8, type: 'ates', aoe: 2, fly: 1, desc: 'Dumanın içinde evladını arar.' },
  korkopek: { name: 'Köz Tazısı', model: 'kopek', tint: '#ff6a2a', ai: 'atilgan', hp: .8, dmg: 1, spd: 5.6, r: .42, range: 1.4, wind: .33, cd: 1.4, leap: 6.5, quad: 1, type: 'ates', desc: 'Ayak bastığı yerde ot bitmez.' },
  komurdev: { name: 'Kömür Taşıyan', model: 'tastasiyan', tint: '#c4502a', ai: 'agir', hp: 3.6, dmg: 2, spd: 1.9, r: .8, range: 2.5, wind: 1, cd: 2.5, aoe: 2.5, poise: 1, type: 'ates', desc: 'Ocağı söndü, sırtındaki yük sönmedi.' },
  koktanan: { name: 'Kök Tükürücü', model: 'mercan', tint: '#7a8f4a', ai: 'menzil', hp: .8, dmg: .95, spd: 2.3, r: .42, range: 9, wind: .6, cd: 2.1, proj: 'diken', pspd: 11, shots: 3, spread: .5, type: 'golge', desc: 'Dikenleri bir zamanlar gül dalıydı.' },
  // --- Perde III: Kurumuş Deniz
  tuzlu: { name: 'Tuzlu Boğulmuş', model: 'tuzlu', ai: 'yakin', hp: 1.35, dmg: 1.15, spd: 2.6, r: .45, range: 2.1, wind: .55, cd: 1.6, desc: 'Deniz çekildi, o boğulmaya devam etti.' },
  mercan: { name: 'Mercan Sırt', model: 'mercan', ai: 'menzil', hp: .95, dmg: 1, spd: 2.2, r: .45, range: 9, wind: .6, cd: 2.2, proj: 'tuz', pspd: 12, shots: 2, spread: .25, type: 'ayaz', desc: 'Sırtında ölü bir resif büyür.' },
  tuzfisilti: { name: 'Kabuk Fısıltısı', model: 'fisilti', tint: '#9fd0d8', ai: 'yakin', hp: .36, dmg: .55, spd: 4.4, r: .28, range: 1, wind: .3, cd: 1.1, swarm: 1, desc: 'Kulağını dayarsan denizi değil, adını duyarsın.' },
  zipkinci: { name: 'Zıpkıncı', model: 'kemikokcu', tint: '#8fb8b0', ai: 'menzil', hp: .9, dmg: 1.25, spd: 2.6, r: .4, range: 10, wind: .8, cd: 2.6, proj: 'zipkin', pspd: 16, desc: 'Son avı kendisiydi.' },
  capaci: { name: 'Çapa Sürüyen', model: 'tastasiyan', tint: '#7fa8a4', ai: 'agir', hp: 3.7, dmg: 2.1, spd: 1.8, r: .8, range: 2.7, wind: 1.05, cd: 2.6, aoe: 2.6, poise: 1, desc: 'Gemi battığında çapayı bırakmayan tek kişi.' },
  denizkizi: { name: 'Kuyu Ağıtçısı', model: 'agitkadin', tint: '#6fc4d4', ai: 'sifa', hp: .9, dmg: 1, spd: 2.4, r: .4, range: 8, wind: .8, cd: 3.2, type: 'ayaz', aoe: 1.8, fly: 1, desc: 'Ölüleri iyileştirir; ne acı bir merhamet.' },
  // --- Perde IV: Ayaz Manastırı
  kesis: { name: 'Suskun Keşiş', model: 'kesis', ai: 'buyucu', hp: 1, dmg: 1.2, spd: 2.4, r: .4, range: 9, wind: .85, cd: 2.7, type: 'ayaz', aoe: 2, desc: 'Yeminini tuttu. Yanarken bile bağırmadı.' },
  ayazdev: { name: 'Ayaz Devi', model: 'ayazdev', ai: 'agir', hp: 4, dmg: 2.1, spd: 1.9, r: .85, range: 2.7, wind: 1, cd: 2.5, aoe: 2.6, poise: 1, type: 'ayaz', desc: 'Dağ onu yutamadı, o da dağı.' },
  karkopek: { name: 'Ak Kurt', model: 'kopek', tint: '#bcd4ea', ai: 'atilgan', hp: .85, dmg: 1.05, spd: 5.8, r: .42, range: 1.4, wind: .32, cd: 1.4, leap: 7, quad: 1, type: 'ayaz', desc: 'Uluması yok; sesini manastır aldı.' },
  zincirli: { name: 'Zincirli Çırak', model: 'dikisli', tint: '#8fa6c8', ai: 'atilgan', hp: .8, dmg: 1, spd: 5, r: .36, range: 1.4, wind: .33, cd: 1.2, leap: 5.5, desc: 'Bir kelime söyledi, dilinden oldu.' },
  donukeri: { name: 'Donuk Er', model: 'mezareri', tint: '#a4c4e0', ai: 'kalkan', hp: 1.6, dmg: 1.2, spd: 2.8, r: .45, range: 1.8, wind: .48, cd: 1.6, block: .75, type: 'ayaz', desc: 'Geçidi hâlâ bekliyor.' },
  mumcu: { name: 'Mum Bekçisi', model: 'kesis', tint: '#ffd9a0', ai: 'cagiran', hp: 1.2, dmg: 1, spd: 2.1, r: .4, range: 9, wind: 1, cd: 5, type: 'isik', summon: 'fisilti', desc: 'Her mum bir çocuk için yandı.' },
  // --- Perde V: Gecekale
  muhafiz: { name: 'Gece Muhafızı', model: 'muhafiz', ai: 'yakin', hp: 1.8, dmg: 1.35, spd: 3, r: .48, range: 2.4, wind: .55, cd: 1.5, desc: 'Kralın kapısını kırk yıldır açan olmadı.' },
  aynayuz: { name: 'Aynayüz', model: 'aynayuz', ai: 'hayalet', hp: .9, dmg: 1.4, spd: 4.2, r: .38, range: 1.5, wind: .38, cd: 1.7, type: 'golge', desc: 'Yüzüne bakan, ağlamayan bir kendini görür.' },
  sarayokcu: { name: 'Burç Okçusu', model: 'kemikokcu', tint: '#8a78b8', ai: 'menzil', hp: .95, dmg: .85, spd: 2.8, r: .4, range: 11, wind: .6, cd: 2, proj: 'ok', pspd: 15, shots: 3, spread: .3, type: 'golge', desc: 'Emre göre ağlayan herkes düşmandı.' },
  dadi: { name: 'Kara Dadı', model: 'agitkadin', tint: '#a07ad8', ai: 'cagiran', hp: 1.2, dmg: 1.2, spd: 2.3, r: .4, range: 9, wind: .9, cd: 5, type: 'golge', fly: 1, summon: 'fisilti', desc: 'Elâ’ya ninni söylerdi. Hâlâ söylüyor.' },
  cellat: { name: 'Saray Celladı', model: 'tastasiyan', tint: '#6a5a86', ai: 'agir', hp: 4, dmg: 2.3, spd: 2.1, r: .8, range: 2.7, wind: .95, cd: 2.3, aoe: 2.6, poise: 1, desc: 'Ağlayanları o susturdu. Şimdi kendi susamıyor.' },
  soytari: { name: 'Hüzün Soytarısı', model: 'dikisli', tint: '#c06a9a', ai: 'patlar', hp: .8, dmg: 2.4, spd: 4.6, r: .36, range: 1.6, wind: .65, cd: 1, aoe: 2.9, type: 'golge', desc: 'Kralı güldüremediği için kendini patlattı. Her gece yeniden.' },
  // --- Kaçkın
  soyan: { name: 'Kefen Soyan', model: 'fisilti', tint: '#ffcf5a', ai: 'kacan', hp: 4, dmg: 0, spd: 5.2, r: .34, range: 0, wind: 0, cd: 1, scale: 1.35, desc: 'Ölülerden çaldıklarıyla kaçar. Yakala.' },
};

export const ELITE = {
  hizli: { name: 'Tez', color: '#7fe0b0', st: { spd: 1.35, atk: 1.3 } },
  alevli: { name: 'Alevli', color: '#ff7a30', aura: 'ates' },
  donduran: { name: 'Donduran', color: '#84cfff', orbs: 'ayaz' },
  kalkanli: { name: 'Kabuklu', color: '#c9c2b0', shield: 1 },
  vampir: { name: 'Emici', color: '#d0304a', leech: 1 },
  zehirli: { name: 'Ağulu', color: '#8fd05a', pool: 'zehir' },
  bolunen: { name: 'Bölünen', color: '#c08ae0', split: 1 },
  cekici: { name: 'Çekici', color: '#a08aff', pull: 1 },
  yildirim: { name: 'Çığlıklı', color: '#ffe59a', shock: 1 },
  golgeli: { name: 'Gölgeli', color: '#8060c0', blink: 1 },
};
export const ELITE_LIST = Object.keys(ELITE);

// Saldırı ilkelleri: slam (daire), cone, line, ring (genişleyen halka), rain, volley, charge, summon, beam, pull, spiral, safe
const S = (o) => o;
export const BOSSES = {
  canyutan: { name: 'Çan Yutan', title: 'Köyün Suskun Midesi', model: 'canyutan', hp: 34, dmg: 1.6, spd: 2.0, r: 1.3, scale: 1, type: 'fiz', range: 3.2,
    intro: 'Köyün çanı çalmasın diye onu yuttu. Karnında hâlâ bir ağıt çınlıyor.',
    moves: [
      S({ t: 'slam', wind: .9, r: 3.6, off: 2.4, dmg: 1.4, anim: 'ez', w: 3 }),
      S({ t: 'cone', wind: .8, range: 5.5, arc: 1.7, dmg: 1.2, anim: 'supur', w: 3 }),
      S({ t: 'ring', wind: 1.1, n: 1, gap: .7, spd: 7, max: 13, dmg: 1.2, anim: 'can', w: 2, type: 'isik' }),
      S({ t: 'charge', wind: .9, dist: 12, spd: 13, w0: 1.6, dmg: 1.6, anim: 'kos', w: 2 }),
    ],
    phases: [
      { hp: .66, say: 'Karnındaki çan çatlıyor!', add: [S({ t: 'summon', mob: 'kefenli', n: 4, wind: .8, anim: 'bagir', w: 1.5, cd: 16 }), S({ t: 'ring', wind: 1.1, n: 3, gap: .8, spd: 7, max: 14, dmg: 1.1, anim: 'can', w: 3, type: 'isik' })] },
      { hp: .33, say: 'Çan yerinden oynadı. Uğultu yeri sarsıyor!', haste: 1.25, add: [S({ t: 'rain', wind: 1.0, n: 9, r: 2, area: 9, dmg: 1.2, anim: 'bagir', w: 3 })] },
    ], drop: 'I' },
  kokana: { name: 'Kökana', title: 'Kül Ormanının Annesi', model: 'kokana', hp: 38, dmg: 1.7, spd: 1.9, r: 1.2, scale: 1, type: 'golge', range: 4,
    intro: 'Yangında üç evladını kaybetti. Kökleriyle bütün ormanı kucakladı ki bir daha kimse gitmesin.',
    moves: [
      S({ t: 'line', wind: .8, range: 12, width: 1.8, n: 3, spread: .55, dmg: 1.3, anim: 'sapla', w: 3 }),
      S({ t: 'cone', wind: .75, range: 5.5, arc: 2.2, dmg: 1.2, anim: 'supur', w: 3 }),
      S({ t: 'rain', wind: .95, n: 7, r: 1.8, area: 8, dmg: 1.15, anim: 'buyu', w: 3, follow: 1 }),
      S({ t: 'volley', wind: .7, n: 9, spread: 1.6, spd: 9, dmg: .8, proj: 'diken', anim: 'buyu', w: 2 }),
    ],
    phases: [
      { hp: .7, say: 'Kökler beşikleri yukarı itiyor!', add: [S({ t: 'summon', mob: 'kokkol', n: 3, wind: .8, anim: 'bagir', w: 1.5, cd: 18 })] },
      { hp: .4, say: 'Kabuğunun altından yangın görünüyor!', haste: 1.2, add: [S({ t: 'spiral', wind: .8, time: 3.2, arms: 3, spd: 7, dmg: .8, proj: 'kor', anim: 'buyu', w: 3, type: 'ates' }), S({ t: 'pull', wind: .9, range: 12, dmg: .4, anim: 'cek', w: 2 })] },
    ], drop: 'II' },
  dipsiz: { name: 'Kaptan Dipsiz', title: 'Kurumuş Denizin Son Kaptanı', model: 'dipsiz', hp: 42, dmg: 1.8, spd: 2.5, r: 1.1, scale: 1, type: 'ayaz', range: 3.6,
    intro: 'Mürettebatını kurtaramadı. Denizi de suçlayamadı; deniz o gün ağlayıp bitmişti.',
    moves: [
      S({ t: 'cone', wind: .7, range: 6, arc: 2.6, dmg: 1.25, anim: 'supur', w: 3 }),
      S({ t: 'charge', wind: .75, dist: 13, spd: 15, w0: 1.5, dmg: 1.5, anim: 'kos', w: 2.5 }),
      S({ t: 'line', wind: .7, range: 15, width: 1.6, n: 1, dmg: 1.5, anim: 'sapla', w: 3 }),
      S({ t: 'volley', wind: .65, n: 7, spread: 1.0, spd: 12, dmg: .85, proj: 'tuz', anim: 'buyu', w: 2 }),
    ],
    phases: [
      { hp: .7, say: 'Batık gemisinin zili çalıyor!', add: [S({ t: 'summon', mob: 'tuzlu', n: 3, wind: .8, anim: 'bagir', w: 1.5, cd: 18 }), S({ t: 'rain', wind: 1.0, n: 12, r: 1.7, area: 10, dmg: 1.1, anim: 'bagir', w: 3 })] },
      { hp: .4, say: '“Herkes güverteye! Su geliyor!”', haste: 1.25, add: [S({ t: 'ring', wind: .9, n: 4, gap: .65, spd: 8.5, max: 15, dmg: 1.1, anim: 'ez', w: 3, type: 'ayaz' })] },
    ], drop: 'III' },
  susturan: { name: 'Baş Susturan', title: 'Dilsizlerin Efendisi', model: 'susturan', hp: 44, dmg: 1.85, spd: 2.2, r: 1.0, scale: 1, type: 'ayaz', range: 7,
    intro: 'Kralın buyruğunu yazan el onundu: “Ağlamak yasaktır.” Önce kendi ağzını dikti.',
    moves: [
      S({ t: 'rain', wind: .9, n: 8, r: 1.9, area: 8, dmg: 1.2, anim: 'buyu', w: 3, follow: 1 }),
      S({ t: 'beam', wind: .9, time: 2.6, range: 13, width: 1.2, turn: 1.2, dmg: 0.37, anim: 'buyu', w: 2.5 }),
      S({ t: 'volley', wind: .6, n: 11, spread: 2.2, spd: 10, dmg: .85, proj: 'buz', anim: 'buyu', w: 3 }),
      S({ t: 'cone', wind: .7, range: 6, arc: 1.8, dmg: 1.2, anim: 'supur', w: 2 }),
    ],
    phases: [
      { hp: .7, say: 'Sessizlik duvar gibi iniyor. Işık halkasına sığın!', add: [S({ t: 'safe', wind: 2.6, r: 3, dmg: 3.2, anim: 'yemin', w: 2.5, cd: 14 }), S({ t: 'summon', mob: 'zincirli', n: 4, wind: .8, anim: 'bagir', w: 1.2, cd: 18 })] },
      { hp: .38, say: 'Dikişleri sökülüyor. Kırk yıllık çığlık dışarı çıkıyor!', haste: 1.3, add: [S({ t: 'spiral', wind: .7, time: 3.6, arms: 4, spd: 8, dmg: .8, proj: 'buz', anim: 'bagir', w: 3 })] },
    ], drop: 'IV' },
  ildir: { name: 'Kral Ildır', title: 'Ağlamayan Kral', model: 'ildir', hp: 50, dmg: 2.0, spd: 3.0, r: .95, scale: 1, type: 'golge', range: 3.4,
    intro: '“Ona ağlarsanız gider. Gitmesin.”',
    moves: [
      S({ t: 'cone', wind: .55, range: 5.2, arc: 2.3, dmg: 1.15, anim: 'supur', w: 3 }),
      S({ t: 'charge', wind: .6, dist: 12, spd: 18, w0: 1.4, dmg: 1.4, anim: 'kos', w: 2.5 }),
      S({ t: 'slam', wind: .8, r: 3.8, off: 2, dmg: 1.5, anim: 'ez', w: 2.5 }),
      S({ t: 'line', wind: .65, range: 14, width: 1.5, n: 3, spread: .5, dmg: 1.2, anim: 'sapla', w: 2.5 }),
    ],
    phases: [
      { hp: .72, say: '“Muhafızlar! Biri ağlıyor!”', add: [S({ t: 'summon', mob: 'muhafiz', n: 2, wind: .7, anim: 'bagir', w: 1.2, cd: 20 }), S({ t: 'rain', wind: .85, n: 10, r: 1.9, area: 9, dmg: 1.15, anim: 'yemin', w: 3, follow: 1 })] },
      { hp: .42, say: 'Tacı düştü. Gözlerinden siyah bir yaş süzülüyor.', haste: 1.3, add: [S({ t: 'spiral', wind: .6, time: 3, arms: 5, spd: 9, dmg: .75, proj: 'yas', anim: 'yemin', w: 2.5 }), S({ t: 'ring', wind: .8, n: 3, gap: .5, spd: 10, max: 15, dmg: 1.1, anim: 'ez', w: 2.5 })] },
    ], drop: 'V' },
  gitmeyen: { name: 'Gitmeyen', title: 'Kırk Yıllık Yasın Kendisi', model: 'gitmeyen', hp: 62, dmg: 2.1, spd: 2.6, r: 1.4, scale: 1, type: 'golge', range: 4,
    intro: 'Elâ’nın odasında artık Elâ yok. Onun yerinde, bırakılmayan her şey var.',
    moves: [
      S({ t: 'cone', wind: .6, range: 7, arc: 2.4, dmg: 1.2, anim: 'supur', w: 3 }),
      S({ t: 'slam', wind: .8, r: 4.4, off: 3, dmg: 1.5, anim: 'ez', w: 3 }),
      S({ t: 'rain', wind: .85, n: 12, r: 1.9, area: 10, dmg: 1.1, anim: 'buyu', w: 3, follow: 1 }),
      S({ t: 'beam', wind: .9, time: 3, range: 16, width: 1.4, turn: 1.3, dmg: 0.34, anim: 'buyu', w: 2.5 }),
    ],
    phases: [
      { hp: .75, say: 'Yüzler hep bir ağızdan fısıldıyor: “Kal.”', add: [S({ t: 'summon', mob: 'fisilti', n: 8, wind: .7, anim: 'bagir', w: 1.5, cd: 16 }), S({ t: 'pull', wind: .8, range: 15, dmg: .4, anim: 'cek', w: 2 })] },
      { hp: .5, say: 'Elâ’nın sesi: “Ağıtı söyle. Işıkta dur.”', add: [S({ t: 'safe', wind: 2.4, r: 3, dmg: 3.4, anim: 'yemin', w: 3, cd: 13 }), S({ t: 'ring', wind: .8, n: 4, gap: .55, spd: 10, max: 17, dmg: 1.1, anim: 'ez', w: 3 })] },
      { hp: .22, say: 'Ağıtın son sözü boğazında. Bitir.', haste: 1.35, add: [S({ t: 'spiral', wind: .6, time: 4, arms: 6, spd: 9, dmg: .75, proj: 'yas', anim: 'yemin', w: 4 })] },
    ], drop: 'V' },
  // --- ara düşmanlar (büyütülmüş ve kendi hareketleri olan)
  veli0: { name: 'Mezarcı Kethüdası', title: 'İlk Çukurun Bekçisi', model: 'tastasiyan', hp: 15, dmg: 1.35, spd: 2, r: .95, scale: 1.25, type: 'fiz', range: 2.8, mini: 1,
    moves: [S({ t: 'slam', wind: 1.05, r: 3, off: 2, dmg: 1.3, anim: 'ez', w: 3 }), S({ t: 'cone', wind: .9, range: 4.5, arc: 1.7, dmg: 1.1, anim: 'supur', w: 2 }), S({ t: 'summon', mob: 'kefenli', n: 2, wind: .8, anim: 'bagir', w: 1, cd: 18 })], phases: [{ hp: .5, haste: 1.2, add: [S({ t: 'rain', wind: 1, n: 5, r: 1.8, area: 7, dmg: 1, anim: 'bagir', w: 2 })] }] },
  degirmenci: { name: 'Değirmenci Hamza', title: 'Kemik Öğüten', model: 'kokkol', tint: '#d8c8a0', hp: 17, dmg: 1.4, spd: 2.4, r: .8, scale: 1.55, type: 'fiz', range: 2.8, mini: 1,
    moves: [S({ t: 'cone', wind: .75, range: 5, arc: 2.6, dmg: 1.2, anim: 'supur', w: 3 }), S({ t: 'charge', wind: .8, dist: 10, spd: 12, w0: 1.4, dmg: 1.4, anim: 'kos', w: 2 }), S({ t: 'ring', wind: 1, n: 2, gap: .7, spd: 7, max: 11, dmg: 1, anim: 'ez', w: 2 })], phases: [{ hp: .5, haste: 1.2, add: [] }] },
  obabasi: { name: 'Obabaşı Körük', title: 'Sönmeyen Ocak', model: 'korbeden', hp: 19, dmg: 1.5, spd: 2.9, r: .8, scale: 1.6, type: 'ates', range: 2.6, mini: 1,
    moves: [S({ t: 'volley', wind: .6, n: 7, spread: 1.2, spd: 10, dmg: .85, proj: 'kor', anim: 'buyu', w: 3 }), S({ t: 'slam', wind: .8, r: 3.2, off: 2, dmg: 1.3, anim: 'ez', w: 3 }), S({ t: 'rain', wind: .9, n: 6, r: 1.8, area: 7, dmg: 1.1, anim: 'bagir', w: 2, follow: 1 })], phases: [{ hp: .5, haste: 1.25, add: [S({ t: 'spiral', wind: .7, time: 2.4, arms: 3, spd: 7, dmg: .75, proj: 'kor', anim: 'bagir', w: 2 })] }] },
  besikci: { name: 'Beşikçi', title: 'Boş Beşikleri Sallayan', model: 'agitkadin', tint: '#c8e07a', hp: 18, dmg: 1.5, spd: 2.6, r: .7, scale: 1.55, type: 'golge', range: 7, mini: 1, fly: 1,
    moves: [S({ t: 'rain', wind: .85, n: 7, r: 1.7, area: 7, dmg: 1.1, anim: 'buyu', w: 3, follow: 1 }), S({ t: 'volley', wind: .6, n: 9, spread: 6.28, spd: 8, dmg: .8, proj: 'diken', anim: 'buyu', w: 3 }), S({ t: 'summon', mob: 'fisilti', n: 5, wind: .7, anim: 'bagir', w: 1.2, cd: 16 })], phases: [{ hp: .5, haste: 1.25, add: [S({ t: 'pull', wind: .8, range: 11, dmg: .4, anim: 'cek', w: 2 })] }] },
  lostromo: { name: 'Lostromo Yengeç', title: 'Tuzun Yuttuğu', model: 'mercan', hp: 21, dmg: 1.55, spd: 2.5, r: .85, scale: 1.6, type: 'ayaz', range: 3, mini: 1,
    moves: [S({ t: 'line', wind: .7, range: 11, width: 1.6, n: 3, spread: .5, dmg: 1.2, anim: 'sapla', w: 3 }), S({ t: 'cone', wind: .7, range: 5, arc: 2.2, dmg: 1.2, anim: 'supur', w: 3 }), S({ t: 'volley', wind: .6, n: 7, spread: 1, spd: 11, dmg: .85, proj: 'tuz', anim: 'buyu', w: 2 })], phases: [{ hp: .5, haste: 1.25, add: [S({ t: 'ring', wind: .8, n: 2, gap: .6, spd: 8, max: 12, dmg: 1, anim: 'ez', w: 2 })] }] },
  fenerci: { name: 'Fenerci Nazlı', title: 'Yanmayan Fenerin Kızı', model: 'agitkadin', tint: '#7fd8e8', hp: 21, dmg: 1.6, spd: 2.7, r: .7, scale: 1.6, type: 'isik', range: 7, mini: 1, fly: 1,
    moves: [S({ t: 'beam', wind: .8, time: 2.2, range: 12, width: 1.1, turn: 1.1, dmg: 0.34, anim: 'buyu', w: 3 }), S({ t: 'rain', wind: .85, n: 8, r: 1.7, area: 8, dmg: 1.1, anim: 'buyu', w: 3, follow: 1 }), S({ t: 'summon', mob: 'tuzfisilti', n: 5, wind: .7, anim: 'bagir', w: 1.2, cd: 16 })], phases: [{ hp: .5, haste: 1.25, add: [S({ t: 'spiral', wind: .7, time: 2.6, arms: 3, spd: 8, dmg: .75, proj: 'buz', anim: 'bagir', w: 2 })] }] },
  basyazici: { name: 'Başyazıcı', title: 'Buyruğun Kalemi', model: 'kesis', tint: '#b8a0ff', hp: 23, dmg: 1.65, spd: 2.5, r: .7, scale: 1.5, type: 'golge', range: 7, mini: 1,
    moves: [S({ t: 'line', wind: .65, range: 13, width: 1.4, n: 5, spread: .4, dmg: 1.15, anim: 'sapla', w: 3 }), S({ t: 'volley', wind: .55, n: 9, spread: 1.6, spd: 11, dmg: .85, proj: 'yas', anim: 'buyu', w: 3 }), S({ t: 'rain', wind: .8, n: 8, r: 1.8, area: 8, dmg: 1.1, anim: 'buyu', w: 2, follow: 1 })], phases: [{ hp: .5, haste: 1.3, add: [S({ t: 'summon', mob: 'zincirli', n: 3, wind: .7, anim: 'bagir', w: 1.2, cd: 16 })] }] },
  cig: { name: 'Çığ Dede', title: 'Geçidin Altında Kalan', model: 'ayazdev', hp: 25, dmg: 1.7, spd: 2.2, r: 1.1, scale: 1.3, type: 'ayaz', range: 3.2, mini: 1,
    moves: [S({ t: 'slam', wind: .85, r: 3.6, off: 2.2, dmg: 1.35, anim: 'ez', w: 3 }), S({ t: 'ring', wind: .9, n: 3, gap: .6, spd: 8, max: 13, dmg: 1.05, anim: 'ez', w: 3 }), S({ t: 'charge', wind: .8, dist: 12, spd: 13, w0: 1.6, dmg: 1.4, anim: 'kos', w: 2 })], phases: [{ hp: .5, haste: 1.25, add: [S({ t: 'rain', wind: .9, n: 10, r: 1.9, area: 9, dmg: 1.1, anim: 'bagir', w: 3 })] }] },
  cellatbasi: { name: 'Cellatbaşı Kör Sadık', title: 'Son Emri Bekleyen', model: 'muhafiz', tint: '#c84a5a', hp: 27, dmg: 1.75, spd: 3, r: .85, scale: 1.55, type: 'fiz', range: 3.2, mini: 1,
    moves: [S({ t: 'cone', wind: .6, range: 5.4, arc: 2.4, dmg: 1.2, anim: 'supur', w: 3 }), S({ t: 'charge', wind: .65, dist: 11, spd: 16, w0: 1.4, dmg: 1.4, anim: 'kos', w: 3 }), S({ t: 'slam', wind: .8, r: 3.4, off: 2, dmg: 1.4, anim: 'ez', w: 2 })], phases: [{ hp: .5, haste: 1.3, add: [S({ t: 'ring', wind: .75, n: 2, gap: .5, spd: 10, max: 13, dmg: 1.05, anim: 'ez', w: 2 })] }] },
  aynakral: { name: 'Aynadaki', title: 'Senin Yüzünle Bakan', model: 'aynayuz', hp: 25, dmg: 1.5, spd: 4, r: .7, scale: 1.4, type: 'golge', range: 2.6, mini: 1,
    moves: [S({ t: 'charge', wind: .5, dist: 11, spd: 20, w0: 1.3, dmg: 1.3, anim: 'kos', w: 3 }), S({ t: 'cone', wind: .5, range: 4.6, arc: 2.2, dmg: 1.15, anim: 'supur', w: 3 }), S({ t: 'volley', wind: .5, n: 12, spread: 6.28, spd: 10, dmg: .8, proj: 'yas', anim: 'buyu', w: 2 })], phases: [{ hp: .5, haste: 1.3, add: [S({ t: 'summon', mob: 'aynayuz', n: 2, wind: .6, anim: 'bagir', w: 1.4, cd: 15 })] }] },
};
