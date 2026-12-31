// Eşya tabanları, özellikler (affix), efsaneler, takımlar, taşlar.

export const RARITY = {
  0: { id: 0, name: 'Sıradan', color: '#c8c2b4', affix: [0, 0] },
  1: { id: 1, name: 'Tılsımlı', color: '#6f9df0', affix: [1, 2] },
  2: { id: 2, name: 'Nadir', color: '#f0d050', affix: [3, 4] },
  3: { id: 3, name: 'Destansı', color: '#b06cf0', affix: [4, 5] },
  4: { id: 4, name: 'Efsanevi', color: '#ff8a2a', affix: [4, 5] },
  5: { id: 5, name: 'Takım', color: '#4fd07a', affix: [4, 5] },
};

export const SLOTS = ['silah', 'kandil', 'baslik', 'zirh', 'eldiven', 'cizme', 'kolye', 'yuzuk1', 'yuzuk2'];
export const SLOT_NAME = { silah: 'Silah', kandil: 'Kandil', baslik: 'Başlık', zirh: 'Zırh', eldiven: 'Eldiven', cizme: 'Çizme', kolye: 'Kolye', yuzuk1: 'Yüzük', yuzuk2: 'Yüzük', yuzuk: 'Yüzük' };

// Taban isimleri: ilvl arttıkça kademesi yükselir (8 kademe)
export const BASES = {
  kilic: ['Paslı Pala', 'Mezarcı Kılıcı', 'Köy Celladı', 'Kor Yatağan', 'Çapa Kılıcı', 'Ayaz Dişi', 'Gece Yarığı', 'Kralkesen'],
  hancer: ['Körelmiş Çift', 'Kefen Makası', 'Diken Çifti', 'Köz İğneleri', 'Balık Kılçığı', 'Buz Saçağı', 'Ayna Kıymığı', 'Yas Tırnağı'],
  asa: ['Kuru Dal', 'Çoban Asası', 'Kemik Değnek', 'Köz Budağı', 'Fener Direği', 'Keşiş Asası', 'Saray Şamdanı', 'Ağıt Direği'],
  kandil: ['Teneke Fener', 'Mezar Kandili', 'Bakır Kandil', 'Köz Kabı', 'Gemi Feneri', 'Buz Feneri', 'Cam Kandil', 'Yıldız Kandili'],
  baslik: ['Çuval Başlık', 'Deri Kukuleta', 'Demir Tas', 'Kömürcü Miğferi', 'Mercan Taç', 'Keşiş Örtüsü', 'Muhafız Miğferi', 'Yas Tacı'],
  zirh: ['Kefen Bezi', 'Yamalı Aba', 'Halka Zırh', 'Kabuk Zırh', 'Pullu Zırh', 'Kürklü Zırh', 'Gece Zırhı', 'Ağıt Zırhı'],
  eldiven: ['Sargı Bezi', 'Deri Eldiven', 'Zincir Eldiven', 'Köz Eldiveni', 'Halat Sargı', 'Kürk Eldiven', 'Demir Pençe', 'Yas Eldiveni'],
  cizme: ['Yırtık Çarık', 'Yol Çizmesi', 'Mezarcı Çizmesi', 'Kül Çizmesi', 'Tuz Çizmesi', 'Kar Çizmesi', 'Saray Çizmesi', 'Son Yol'],
  kolye: ['İpte Düğme', 'Bakır Muska', 'Diş Kolye', 'Köz Muska', 'İnci Dizisi', 'Buz Damlası', 'Ayna Madalyon', 'Gözyaşı Kolyesi'],
  yuzuk: ['Tel Halka', 'Bakır Yüzük', 'Kemik Yüzük', 'Kor Yüzük', 'Sedef Yüzük', 'Gümüş Yüzük', 'Mühür Yüzük', 'Yemin Yüzüğü'],
};
export const TIER_LVL = [1, 5, 11, 18, 25, 33, 42, 52];

// Özellikler: v(ilvl) -> en düşük/en yüksek. adj: isimde kullanılan sıfat
const A = (id, stat, adj, slots, lo, hi, per, txt, w = 10, dec = 0) => ({ id, stat, adj, slots, lo, hi, per, txt, w, dec });
const ALL = ['silah', 'kandil', 'baslik', 'zirh', 'eldiven', 'cizme', 'kolye', 'yuzuk'];
export const AFFIX = [
  A('guc', 'guc', 'Pehlivan', ALL, 2, 4, .55, '+{v} Güç', 8),
  A('cev', 'cev', 'Çevik', ALL, 2, 4, .55, '+{v} Çeviklik', 8),
  A('ruh', 'ruh', 'Ermiş', ALL, 2, 4, .55, '+{v} Ruh', 8),
  A('day', 'day', 'Dayanıklı', ALL, 2, 4, .55, '+{v} Dayanç', 11),
  A('can', 'can', 'Diri', ['baslik', 'zirh', 'eldiven', 'cizme', 'kolye', 'yuzuk'], 8, 14, 2.6, '+{v} Can', 11),
  A('canp', 'canp', 'Kanlı', ['zirh', 'kolye'], 3, 6, .08, '+%{v} Can', 6),
  A('zirhp', 'zirhp', 'Katı', ['baslik', 'zirh', 'eldiven', 'cizme'], 6, 12, .25, '+%{v} Zırh', 8),
  A('direnc', 'direnc', 'Muskalı', ['kandil', 'baslik', 'zirh', 'eldiven', 'cizme', 'kolye', 'yuzuk'], 4, 8, .6, '+{v} Tüm Direnç', 9),
  A('dmgp', 'dmgp', 'Azgın', ['silah', 'kandil', 'eldiven', 'yuzuk', 'kolye'], 3, 6, .16, '+%{v} Hasar', 8),
  A('fizp', 'fizp', 'Keskin', ['silah', 'kandil', 'yuzuk'], 4, 8, .22, '+%{v} Fiziksel Hasar', 5),
  A('atesp', 'atesp', 'Közlü', ['silah', 'kandil', 'yuzuk', 'kolye'], 4, 8, .22, '+%{v} Ateş Hasarı', 5),
  A('ayazp', 'ayazp', 'Buzlu', ['silah', 'kandil', 'yuzuk', 'kolye'], 4, 8, .22, '+%{v} Ayaz Hasarı', 5),
  A('golgep', 'golgep', 'Karanlık', ['silah', 'kandil', 'yuzuk', 'kolye'], 4, 8, .22, '+%{v} Gölge Hasarı', 5),
  A('isikp', 'isikp', 'Nurlu', ['silah', 'kandil', 'yuzuk', 'kolye'], 4, 8, .22, '+%{v} Işık Hasarı', 5),
  A('krit', 'krit', 'Amansız', ['silah', 'eldiven', 'yuzuk', 'kolye', 'baslik'], 1.5, 3, .055, '+%{v} Kritik Şansı', 7, 1),
  A('kritd', 'kritd', 'Yaralayan', ['silah', 'eldiven', 'yuzuk', 'kolye'], 8, 14, .5, '+%{v} Kritik Hasarı', 7),
  A('hiz', 'hiz', 'Tez', ['silah', 'eldiven', 'yuzuk'], 3, 5, .1, '+%{v} Saldırı Hızı', 6),
  A('yuru', 'yuru', 'Yolcu', ['cizme', 'kandil'], 4, 7, .1, '+%{v} Yürüme Hızı', 9),
  A('calma', 'calma', 'Emici', ['silah', 'yuzuk'], .6, 1.2, .022, 'Hasarın %{v}’i can olarak döner', 4, 1),
  A('canvur', 'canvur', 'Susamış', ['silah', 'eldiven', 'yuzuk'], 2, 4, .55, 'Vuruş başına +{v} Can', 6),
  A('yenile', 'yenile', 'Şifalı', ['baslik', 'zirh', 'cizme', 'kolye'], 1, 2, .35, 'Saniyede +{v} Can', 6, 1),
  A('kayn', 'kayn', 'Derin', ['kandil', 'baslik', 'kolye'], 6, 10, .25, '+{v} En Çok Kaynak', 5),
  A('kaynr', 'kaynr', 'Coşkun', ['silah', 'kandil', 'baslik', 'yuzuk'], 5, 9, .2, '+%{v} Kaynak Kazancı', 6),
  A('cdr', 'cdr', 'Sabırsız', ['kandil', 'baslik', 'kolye', 'eldiven'], 2, 4, .07, '-%{v} Bekleme Süresi', 6, 1),
  A('alan', 'alan', 'Uğultulu', ['silah', 'kandil', 'baslik'], 4, 8, .14, '+%{v} Alan Büyüklüğü', 5),
  A('elitp', 'elitp', 'Avcı', ['silah', 'kandil', 'kolye'], 5, 10, .24, 'Seçkinlere +%{v} Hasar', 5),
  A('dotp', 'dotp', 'Kanatan', ['silah', 'eldiven', 'yuzuk'], 6, 12, .3, '+%{v} Kanama ve Yanma Hasarı', 4),
  A('azalt', 'azalt', 'Kabuklu', ['zirh', 'baslik', 'kolye'], 1, 2, .05, '-%{v} Alınan Hasar', 4, 1),
  A('kacis', 'kacis', 'Kaygan', ['cizme', 'zirh', 'eldiven'], 1, 3, .06, '+%{v} Sıyrılma', 5, 1),
  A('diken', 'diken', 'Dikenli', ['zirh', 'baslik'], 8, 16, .6, 'Vuranlara %{v} Hasar Döner', 3),
  A('sans', 'sans', 'Kısmetli', ['kandil', 'cizme', 'yuzuk', 'kolye'], 5, 10, .25, '+%{v} Buluntu Şansı', 6),
  A('akce', 'akce', 'Bereketli', ['cizme', 'yuzuk', 'eldiven'], 8, 14, .4, '+%{v} Akçe', 5),
  A('xp', 'xp', 'Bilge', ['baslik', 'kolye', 'kandil'], 2, 4, .06, '+%{v} Tecrübe', 4),
];
export const AFFIX_BY = {}; for (const a of AFFIX) AFFIX_BY[a.id] = a;
export const STAT_NAME = {
  guc: 'Güç', cev: 'Çeviklik', ruh: 'Ruh', day: 'Dayanç', can: 'Can', canp: 'Can %', zirh: 'Zırh', zirhp: 'Zırh %', direnc: 'Tüm Direnç', dmgp: 'Hasar %', fizp: 'Fiziksel %', atesp: 'Ateş %', ayazp: 'Ayaz %', golgep: 'Gölge %', isikp: 'Işık %',
  krit: 'Kritik Şansı', kritd: 'Kritik Hasarı', hiz: 'Saldırı Hızı', yuru: 'Yürüme Hızı', calma: 'Can Çalma', canvur: 'Vuruş Başına Can', yenile: 'Can Yenileme', kayn: 'En Çok Kaynak', kaynr: 'Kaynak Kazancı', cdr: 'Bekleme Azaltma', alan: 'Alan', elitp: 'Seçkin Hasarı', dotp: 'Sürekli Hasar', azalt: 'Hasar Azaltma', kacis: 'Sıyrılma', diken: 'Diken', sans: 'Buluntu Şansı', akce: 'Akçe', xp: 'Tecrübe',
};

// Efsane güçleri. on: tetikleyici, do: eylem. mod: yetenek değiştirici.
// Tetikler: hit crit kill dodge hurt potion skill elitekill low
const L = (id, name, slot, desc, fl, eff, o = {}) => ({ id, name, slot, desc, fl, ...eff, ...o });
export const LEGENDS = [
  // Herkes
  L('l01', 'Adsızın Kandili', 'kandil', 'Öldürdüğün düşmanların ruhu %25 olasılıkla patlar (%220 silah hasarı).', 'İçinde yanan şey yağ değil.', { on: 'kill', ch: .25, do: 'nova', dmg: 2.2, r: 3.2, type: 'isik' }),
  L('l02', 'Zühre’nin Yaşmağı', 'baslik', 'Canın %35’in altına inince 3 sn yenilmez olursun (45 sn bekler).', 'Kör gözlerini ağlarken gören olmadı.', { on: 'low', icd: 45, do: 'invuln', time: 3 }),
  L('l03', 'Son Selam', 'eldiven', 'Kritik vuruşlar %20 olasılıkla yakındaki düşmanlara ışık okları yollar.', 'Kapıda durup el salladı. Kapı kırk yıldır açık.', { on: 'crit', ch: .2, do: 'bolts', n: 3, dmg: .9, type: 'isik' }),
  L('l04', 'Yalın Ayak', 'cizme', 'Kaçınmadan sonra 3 sn %40 hızlı yürür, %15 fazla vurursun.', 'Mezara giderken ayakkabılar çıkarılır.', { on: 'dodge', do: 'buff', stat: { yuru: 40, dmgp: 15 }, time: 3 }),
  L('l05', 'Kırk Düğme', 'zirh', 'Vurulunca %15 olasılıkla çevrendekileri donduran bir dalga yayılır.', 'Annesi her yıl bir düğme daha dikti.', { on: 'hurt', ch: .15, icd: 3, do: 'freeze', r: 4.5, time: 1.5, dmg: 1 }),
  L('l06', 'Yarım Kalan Söz', 'kolye', 'Yetenekler %12 olasılıkla kaynak harcamaz ve beklemesini sıfırlar.', '“Sana bir şey söyle…”', { on: 'skill', ch: .12, do: 'refund' }),
  L('l07', 'Düğün Halkası', 'yuzuk', 'Öldürdüğün her düşman 4 sn boyunca %2 hasar verir (en çok %30).', 'İki halkaydı. Öteki toprağın altında.', { on: 'kill', do: 'stack', stat: { dmgp: 2 }, max: 15, time: 4 }),
  L('l08', 'Tuz Yüzüğü', 'yuzuk', 'Gözyaşı şişesi içince çevrene %400 hasarlık patlama yayılır.', 'Tadı deniz gibi ama denizden değil.', { on: 'potion', do: 'nova', dmg: 4, r: 5, type: 'ayaz' }),
  L('l09', 'Mezarcının Payı', 'eldiven', 'Seçkin düşman öldürünce canının ve kaynağının %50’si dolar.', 'Her çukur için bir akçe. Kendi çukuru için hiç.', { on: 'elitekill', do: 'restore', v: .5 }),
  L('l10', 'Kuzgun Gözü', 'kolye', 'Vuruşlar %8 olasılıkla en yakın düşmana bir yas kuzgunu yollar (%300).', 'Ölüyü ilk o bulur. Bazen tek o bulur.', { on: 'hit', ch: .08, do: 'bolts', n: 1, dmg: 3, type: 'golge' }),
  L('l11', 'Taş Ninnisi', 'zirh', 'Hareketsiz durdukça her saniye %6 hasar azaltma kazanırsın (en çok %36).', 'Beşiği sallayan bir taş, beşiğin içinde bir taş.', { on: 'tick', do: 'still' }),
  L('l12', 'Çatlak Çan Tokası', 'cizme', 'Her 6. vuruş bir çan darbesi yayar (%180, sersemletir).', 'Köyün çanından kopan tek parça.', { on: 'hit', every: 6, do: 'nova', dmg: 1.8, r: 3.5, type: 'isik', stun: .5 }),
  L('l13', 'Kayıp Gölge', 'baslik', 'Kaçınma iki kez kullanılabilir.', 'Arkana bakma. Artık orada kimse yok.', { mod: { stat: { dodges: 1 } } }),
  L('l14', 'Sönmeyen', 'kandil', 'Kandil ruhu her 1,2 saniyede bir yakındaki düşmana ışık atar (%110).', 'Rüzgâr denedi. Su denedi. Kral denedi.', { on: 'tick', every: 1.2, do: 'bolts', n: 1, dmg: 1.1, type: 'isik' }),
  L('l15', 'Üç Damla', 'kolye', 'Gözyaşı şişesi iki kat iyileştirir ve 5 sn %25 hız verir.', 'Biri giden için, biri kalan için, biri söylenmeyen için.', { on: 'potion', do: 'buff', stat: { yuru: 25, hiz: 25 }, time: 5, mod: { stat: { potion: 100 } } }),
  L('l16', 'Bin Kişilik Sofra', 'yuzuk', 'Yakınındaki her düşman için %4 hasar kazanırsın (en çok %40).', 'Tabaklar konuldu. Kimse oturmadı.', { on: 'tick', do: 'crowd', v: 4, max: 40 }),
  // Yasbozan
  L('y01', 'Dağ Yaran', 'silah', 'Yarma üç kola ayrılır ve %35 fazla vurur.', 'Dağ yarıldı. İçinden bir köy sesi geldi.', { mod: { skill: 'yarma', m: p => { p.waves = (p.waves || 1) + 2; p.dmg *= 1.35; p.waveDmg *= 1.15; } } }, { cls: 'yasbozan' }),
  L('y02', 'Kardeşsiz', 'silah', 'Kıyam bir kez daha iner, bekleme süresi %25 azalır.', 'Dört kılıç dövüldü. Üçü gömüldü.', { mod: { skill: 'kiyam', m: p => { p.count = (p.count || 1) + 1; p.cdMul = .75; } } }, { cls: 'yasbozan' }),
  L('y03', 'Fırtına Göbeği', 'zirh', 'Kasırga Yası düşmanları çeker ve hızlı döner.', 'Fırtınanın ortası sessizdir. Oraya yerleşti.', { mod: { skill: 'kasirga', m: p => { p.pull = 5; p.tick *= .72; } } }, { cls: 'yasbozan' }),
  L('y04', 'Zincir Ustası', 'eldiven', 'Zincirçeken’in beklemesi yarıya iner ve çektiklerine iki kat vurur.', 'Bağladığı son şey kendi eliydi.', { mod: { skill: 'zincir', m: p => { p.cdMul = .5; p.dmg *= 2; } } }, { cls: 'yasbozan' }),
  L('y05', 'Göçük', 'cizme', 'Mezar Sıçrayışı indiği yeri 4 sn yakar, alanı %30 genişler.', 'Bir adım attı, ova çukur oldu.', { mod: { skill: 'sicra', m: p => { p.ground = 1; p.radius *= 1.3; } } }, { cls: 'yasbozan' }),
  L('y06', 'Yaralı Boğa', 'baslik', 'Üçüncü kombo vuruşu bir yarık dalgası da açar (%200).', 'Düştüğünü kimse görmedi çünkü düşmedi.', { on: 'combo', do: 'wave', dmg: 2 }, { cls: 'yasbozan' }),
  // Gölgebiçen
  L('g01', 'İkiz Yas', 'silah', 'Hançer Yelpazesi iki kat hançer fırlatır.', 'Biri keser, öteki özür diler.', { mod: { skill: 'yelpaze', m: p => { p.count = Math.round(p.count * 2); p.dmg *= .8; } } }, { cls: 'golgebicen' }),
  L('g02', 'Kuzgun Annesi', 'silah', 'Kuzgun Sürüsü sürekli sana eşlik eder.', 'Yuvası yok. Omuzların var.', { mod: { skill: 'kuzgun', m: p => { p.time = 9999; p.dmg *= .8; } } }, { cls: 'golgebicen' }),
  L('g03', 'Gece Örtüsü', 'zirh', 'Gölge Adımı beklemesiz olur ve patlayan bir gölge bırakır.', 'Üstünü örtecek kimse yoktu, gece örttü.', { mod: { skill: 'adim', m: p => { p.cdMul = .25; p.echo = Math.max(p.echo || 0, 1.6); } } }, { cls: 'golgebicen' }),
  L('g04', 'Cerrah Eli', 'eldiven', 'Suikast iki hedefe daha sıçrar.', 'Eli hiç titremedi. Yüreği bir kez.', { mod: { skill: 'suikast', m: p => { p.count = (p.count || 1) + 2; } } }, { cls: 'golgebicen' }),
  L('g05', 'Ağu Kökü', 'kandil', 'Zehirli Sis ölümlerle yayılır ve iki kat hızlı işler.', 'Kökünden söktüler. Kök onları söktü.', { mod: { skill: 'sis', m: p => { p.spread = 1; p.tick *= .55; } } }, { cls: 'golgebicen' }),
  L('g06', 'Yüzü Olmayan', 'baslik', 'Bin Yara altı kez daha keser ve kanatır.', 'Aynaya baktı, ayna başını çevirdi.', { mod: { skill: 'binyara', m: p => { p.hits += 6; p.bleed = 1.2; } } }, { cls: 'golgebicen' }),
  // Kandilci
  L('k01', 'Yıldız Toplayan', 'silah', 'Ruh Alevi iki ek alev topu fırlatır.', 'Gök boşalınca fark ettiler.', { mod: { skill: 'ruhalevi', m: p => { p.count = (p.count || 1) + 2; p.dmg *= .8; } } }, { cls: 'kandilci' }),
  L('k02', 'Çancının Asası', 'silah', 'Çan Darbesi iki kez daha çalar ve seni izler.', 'Çan kuleden indi. O merdivenleri inemedi.', { mod: { skill: 'can', m: p => { p.pulses += 2; p.follow = 1; } } }, { cls: 'kandilci' }),
  L('k03', 'Kış Mumu', 'kandil', 'Ayaz Nefesi donmuş düşmanlara %80 fazla vurur ve beklemesi kısalır.', 'Isıtmaz. Yalnızca nerede üşüdüğünü gösterir.', { mod: { skill: 'ayaznefes', m: p => { p.dmg *= 1.8; p.cdMul = .6; } } }, { cls: 'kandilci' }),
  L('k04', 'Çığlık Teli', 'yuzuk', 'Feryat dört kez daha sıçrar.', 'Sazın kopan teli hâlâ titriyor.', { mod: { skill: 'feryat', m: p => { p.jumps += 4; } } }, { cls: 'kandilci' }),
  L('k05', 'Peri Yuvası', 'zirh', 'Kandil Perileri sayısı iki artar ve hiç sönmezler.', 'Göğsünün içinde küçük bir pencere var.', { mod: { skill: 'peri', m: p => { p.count += 2; p.time = 9999; } } }, { cls: 'kandilci' }),
  L('k06', 'Şafak Tacı', 'baslik', 'Son Işık %50 geniş yağar ve seni iyileştirir.', 'Sabah olmadı. Sabahı taktı.', { mod: { skill: 'sonisik', m: p => { p.radius *= 1.5; p.heal = .06; } } }, { cls: 'kandilci' }),
];
export const LEGEND = {}; for (const l of LEGENDS) LEGEND[l.id] = l;

// Takımlar: 2/3/5 parça ödülleri
export const SETS_ITEM = {
  demir: { name: 'Demir Yas', cls: 'yasbozan', pieces: { baslik: 'Demir Yas Miğferi', zirh: 'Demir Yas Zırhı', eldiven: 'Demir Yas Pençesi', cizme: 'Demir Yas Çizmesi', silah: 'Demir Yas Kılıcı' },
    bonus: { 2: { desc: '%25 fiziksel hasar, %15 zırh', st: { fizp: 25, zirhp: 15 } }, 3: { desc: 'Yarma’nın bedeli yarıya iner, %50 fazla vurur', mod: { skill: 'yarma', m: p => { p.costMul = .5; p.dmg *= 1.5; p.waveDmg *= 1.5; } } }, 5: { desc: 'Her vuruş %20 olasılıkla kardeşlerinden birinin kılıcını indirir (%350)', on: 'hit', ch: .2, icd: .5, do: 'meteor', dmg: 3.5, r: 2.6, type: 'isik' } } },
  kan: { name: 'Kan Kardeşliği', cls: 'yasbozan', pieces: { baslik: 'Kan Kardeşi Miğferi', zirh: 'Kan Kardeşi Zırhı', eldiven: 'Kan Kardeşi Eldiveni', cizme: 'Kan Kardeşi Çizmesi', kolye: 'Kan Kardeşi Andı' },
    bonus: { 2: { desc: '+%2 can çalma, +%10 can', st: { calma: 2, canp: 10 } }, 3: { desc: 'Kasırga Yası %80 fazla vurur', mod: { skill: 'kasirga', m: p => { p.dmg *= 1.8; } } }, 5: { desc: 'Kan Andı’nın beklemesi yarıya iner; ant sürerken %60 fazla vurursun', mod: { skill: 'kanandi', m: p => { p.cdMul = .5; p.stat = { ...p.stat, dmgp: (p.stat.dmgp || 0) + 60 }; } } } } },
  kuzgunlu: { name: 'Kuzgun Tüyü', cls: 'golgebicen', pieces: { baslik: 'Kuzgun Kukuletası', zirh: 'Kuzgun Pelerini', eldiven: 'Kuzgun Pençesi', cizme: 'Kuzgun Adımı', silah: 'Kuzgun Gagaları' },
    bonus: { 2: { desc: '%25 gölge hasarı, %6 kritik şansı', st: { golgep: 25, krit: 6 } }, 3: { desc: 'Kuzgunlar iki kat vurur', mod: { skill: 'kuzgun', m: p => { p.dmg *= 2; } } }, 5: { desc: 'Kritikler %25 olasılıkla üç kuzgun salar (her biri %160)', on: 'crit', ch: .25, icd: .25, do: 'bolts', n: 3, dmg: 1.6, type: 'golge' } } },
  ince: { name: 'İnce Kesik', cls: 'golgebicen', pieces: { baslik: 'İnce Kesik Maskesi', zirh: 'İnce Kesik Yeleği', eldiven: 'İnce Kesik Eldiveni', cizme: 'İnce Kesik Terliği', yuzuk: 'İnce Kesik Halkası' },
    bonus: { 2: { desc: '%30 kritik hasarı, %8 saldırı hızı', st: { kritd: 30, hiz: 8 } }, 3: { desc: 'Suikast %80 fazla vurur', mod: { skill: 'suikast', m: p => { p.dmg *= 1.8; } } }, 5: { desc: 'Her 5. vuruş çevrendeki herkesi keser (%260)', on: 'hit', every: 5, do: 'nova', dmg: 2.6, r: 3.6, type: 'golge' } } },
  kor: { name: 'Kor Duası', cls: 'kandilci', pieces: { baslik: 'Kor Duası Başlığı', zirh: 'Kor Duası Cübbesi', eldiven: 'Kor Duası Eldiveni', cizme: 'Kor Duası Terliği', silah: 'Kor Duası Asası' },
    bonus: { 2: { desc: '%25 ateş hasarı, +20 en çok Öz', st: { atesp: 25, kayn: 20 } }, 3: { desc: 'Ruh Alevi %60 fazla vurur ve yakar', mod: { skill: 'ruhalevi', m: p => { p.dmg *= 1.6; p.burn = (p.burn || 0) + .8; } } }, 5: { desc: 'Vuruşlar %15 olasılıkla göktaşı düşürür (%400)', on: 'hit', ch: .15, icd: .5, do: 'meteor', dmg: 4, r: 3, type: 'ates' } } },
  sabah: { name: 'Sabah Yıldızı', cls: 'kandilci', pieces: { baslik: 'Sabah Yıldızı Tacı', zirh: 'Sabah Yıldızı Cübbesi', kandil: 'Sabah Yıldızı Kandili', cizme: 'Sabah Yıldızı Çizmesi', kolye: 'Sabah Yıldızı Muskası' },
    bonus: { 2: { desc: '%25 ışık hasarı, -%8 bekleme', st: { isikp: 25, cdr: 8 } }, 3: { desc: 'Feryat %60 fazla vurur', mod: { skill: 'feryat', m: p => { p.dmg *= 1.6; } } }, 5: { desc: 'Yetenek kullanınca her yana altı ışık oku saçılır (%130)', on: 'skill', do: 'bolts', n: 6, dmg: 1.3, type: 'isik' } } },
};

// Gözyaşı taşları
export const GEMS = {
  lal: { name: 'Lâl', color: '#e0384a', silah: ['kritd', 10], zirh: ['can', 22], taki: ['canvur', 4], txt: 'Kanayan taş' },
  kehribar: { name: 'Kehribar', color: '#ffa53a', silah: ['atesp', 5], zirh: ['zirhp', 5], taki: ['akce', 8], txt: 'İçinde bir arı uyur' },
  gokce: { name: 'Gökçe', color: '#58a8ff', silah: ['ayazp', 5], zirh: ['direnc', 6], taki: ['cdr', 1.2], txt: 'Kış göğünden kopma' },
  morsal: { name: 'Morsalkım', color: '#a866f0', silah: ['golgep', 5], zirh: ['kacis', 1.2], taki: ['krit', 1.1], txt: 'Akşam kokar' },
  ay: { name: 'Aytaşı', color: '#f2ecd0', silah: ['isikp', 5], zirh: ['yenile', 2.5], taki: ['kaynr', 5], txt: 'Yalnız geceleri ağırlaşır' },
  yosun: { name: 'Yosun Taşı', color: '#5fc878', silah: ['dmgp', 3.5], zirh: ['canp', 2], taki: ['sans', 6], txt: 'Mezar taşlarında büyür' },
};
export const GEM_TIER = ['Çatlak', 'Donuk', 'Sade', 'Parlak', 'Kusursuz', 'Kutsal', 'Ağlayan'];
export const gemValue = (g, slot, tier) => { const k = slot === 'silah' || slot === 'kandil' ? 'silah' : (slot === 'kolye' || slot.startsWith('yuzuk')) ? 'taki' : 'zirh'; const [st, v] = GEMS[g][k]; return [st, +(v * (1 + tier * .75)).toFixed(1)]; };

export const MATS = {
  kul: { name: 'Kül', desc: 'Sıradan eşyalardan', color: '#a9a39a' },
  cevher: { name: 'Öz Cevheri', desc: 'Nadir ve destansı eşyalardan', color: '#7fb0ff' },
  gozyasi: { name: 'Gözyaşı', desc: 'Efsanevi eşyalardan', color: '#ffb060' },
};
export const UPG_MAX = 15;
export const upgMul = l => 1 + l * .07 + (l >= 5 ? .05 : 0) + (l >= 10 ? .1 : 0) + (l >= 15 ? .2 : 0);
export const upgCost = (it, l) => ({ akce: Math.round((25 + it.lvl * 9) * Math.pow(1.32, l) * (1 + it.rar * .35)), kul: 2 + l * 2 + Math.floor(it.lvl / 8), cevher: l >= 5 ? (l - 4) * 2 : 0, gozyasi: l >= 10 ? l - 9 : 0 });

// Kandil ağacı: ruhlarla açılır, tüm kahramanlarda ortaktır
export const LANTERN = [
  { id: 'fitil', name: 'Fitil', desc: 'Hasar +%{2}', st: { dmgp: 2 }, max: 15, x: 0 },
  { id: 'yag', name: 'Yağ', desc: 'Can +%{2.5}', st: { canp: 2.5 }, max: 15, x: 1 },
  { id: 'cam', name: 'Cam', desc: 'Tüm Direnç +{5}', st: { direnc: 5 }, max: 12, x: 2 },
  { id: 'isik', name: 'Işık', desc: 'Buluntu şansı +%{4}', st: { sans: 4 }, max: 12, x: 3 },
  { id: 'duman', name: 'Duman', desc: 'Yürüme hızı +%{1}', st: { yuru: 1 }, max: 10, x: 4 },
  { id: 'kivilcim', name: 'Kıvılcım', desc: 'Kritik hasarı +%{5}', st: { kritd: 5 }, max: 12, x: 5 },
  { id: 'golge', name: 'Gölgesi', desc: 'Alınan hasar -%{1}', st: { azalt: 1 }, max: 12, x: 6 },
  { id: 'sicaklik', name: 'Sıcaklık', desc: 'Şişe iyileştirmesi +%{6}', st: { potion: 6 }, max: 10, x: 7 },
];
export const lanternCost = l => Math.round(30 * Math.pow(1.38, l));

// Köy yapıları
export const BUILDINGS = {
  demirhane: { name: 'Demirhane', npc: 'haydar', max: 5, desc: ['Örs çatlak. Eşyalar en çok +3 olur.', 'Yükseltme sınırı +6', 'Yükseltme sınırı +9, sökümden %25 fazla malzeme', 'Yükseltme sınırı +12, eşyaya yuva açma', 'Yükseltme sınırı +15', 'Yükseltme bedelleri %25 düşer'] },
  nakishane: { name: 'Nakışhane', npc: 'mihri', max: 5, desc: ['Kapalı. Mihri henüz iğnesini bulamadı.', 'Özellik değiştirme açılır', 'Taş birleştirme açılır', 'Efsane gücü sökme açılır', 'Efsane gücü işleme açılır', 'Nakış bedelleri %30 düşer'] },
  sifahane: { name: 'Şifahane', npc: 'zuhre', max: 5, desc: ['3 gözyaşı şişesi', '4 şişe', 'Şişeler %25 fazla iyileştirir', '5 şişe', 'Şişe içince kaynak da dolar', '6 şişe'] },
  mezarlik: { name: 'Mezarlık', npc: 'veli', max: 5, desc: ['İsim taşları gömülebilir', 'Gömülen her isim %10 fazla güç verir', 'Haritada isimsiz mezarlar görünür', 'Gömülen her isim %25 fazla güç verir', 'Kefen Soyan daha sık çıkar', 'Gömülen her isim %50 fazla güç verir'] },
  sandik: { name: 'Ambar', npc: null, max: 4, desc: ['40 göz ambar', '80 göz ambar', '120 göz ambar', '160 göz ambar', '220 göz ambar'] },
};
export const STASH = [40, 80, 120, 160, 220];
export const buildCost = (b, l) => ({ akce: Math.round(400 * Math.pow(3.4, l)), kul: 15 * (l + 1) * (l + 1), cevher: l >= 1 ? 6 * l * l : 0, gozyasi: l >= 3 ? 4 * (l - 2) : 0 });
