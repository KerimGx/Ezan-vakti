// Perdeler ve bölgeler. Her bölgenin haritası tohumdan üretilir.
// goal: gorev türü -> cik (çıkışı bul), temizle, topla, yak (kandil), kurtar (ruh), koru (dalga), boss
const Z = (id, name, act, lvl, set, mobs, goal, o = {}) => ({ id, name, act, lvl, set, mobs, goal, ...o });

export const ACTS = {
  1: { name: 'Ağlamayan Köy', roman: 'I', verse: 0, color: '#8fa3b8' },
  2: { name: 'Kül Ormanı', roman: 'II', verse: 1, color: '#d06a3a' },
  3: { name: 'Kurumuş Deniz', roman: 'III', verse: 2, color: '#8fc8c4' },
  4: { name: 'Ayaz Manastırı', roman: 'IV', verse: 3, color: '#a8c8f0' },
  5: { name: 'Gecekale', roman: 'V', verse: 4, color: '#a487d8' },
};

export const ZONES = [
  // I
  Z('z11', 'Adsız Mezarlık', 1, 1, 'mezarlik', ['kefenli', 'fisilti'], { t: 'cik', text: 'Mezarlıktan çıkış yolunu bul' }, { size: 62, tut: 1 }),
  Z('z12', 'Sazlık Yolu', 1, 2, 'mezarlik', ['kefenli', 'dikisli', 'fisilti'], { t: 'yak', n: 4, text: 'Yol kandillerini yeniden yak' }, { size: 84 }),
  Z('z13', 'Terk Edilmiş Tarlalar', 1, 4, 'mezarlik', ['kefenli', 'kopek', 'kemikokcu'], { t: 'kurtar', n: 5, text: 'Korkuluklara bağlanmış ruhları çöz' }, { size: 92 }),
  Z('z14', 'Değirmen Altı', 1, 5, 'mahzen', ['mezareri', 'kemikokcu', 'fisilti'], { t: 'boss', boss: 'degirmenci', text: 'Değirmenci Hamza’yı bul' }, { size: 84 }),
  Z('z15', 'Kuru Dere', 1, 7, 'mezarlik', ['dikisli', 'agitkadin', 'tastasiyan'], { t: 'topla', n: 6, item: 'Çan Kırığı', text: 'Düşmanlardan çan kırıklarını topla' }, { size: 96 }),
  Z('z16', 'Eski Köy Meydanı', 1, 8, 'mezarlik', ['kefenli', 'mezareri', 'agitkadin', 'kopek'], { t: 'koru', waves: 4, text: 'Meydandaki kandili üç gece boyunca koru' }, { size: 90 }),
  Z('z17', 'Kule Mahzeni', 1, 9, 'mahzen', ['mezareri', 'kemikokcu', 'agitkadin', 'tastasiyan'], { t: 'boss', boss: 'veli0', text: 'Mezarcı Kethüdası’nı devir' }, { size: 96 }),
  Z('z18', 'Çanın Dibi', 1, 10, 'mahzen', ['mezareri', 'tastasiyan'], { t: 'boss', boss: 'canyutan', text: 'Çan Yutan’ın karnındaki sözü al' }, { size: 60, final: 1 }),
  // II
  Z('z21', 'Korluk Eteği', 2, 11, 'orman', ['korbeden', 'korkopek', 'kefenli'], { t: 'cik', text: 'Ormanın içine giden yolu bul' }, { size: 90 }),
  Z('z22', 'Köz Patikası', 2, 12, 'orman', ['korbeden', 'kokkol', 'koktanan'], { t: 'yak', n: 5, text: 'Kömürcü ocaklarını kutsal alevle yak' }, { size: 96 }),
  Z('z23', 'Kömürcüler Obası', 2, 13, 'orman', ['komurdev', 'korkopek', 'dumanli'], { t: 'boss', boss: 'obabasi', text: 'Obabaşı Körük’ü söndür' }, { size: 98 }),
  Z('z24', 'Kök Kovuğu', 2, 15, 'kovuk', ['kokkol', 'koktanan', 'fisilti'], { t: 'kurtar', n: 6, text: 'Köklerin sardığı ruhları kes' }, { size: 92 }),
  Z('z25', 'Duman Vadisi', 2, 16, 'orman', ['dumanli', 'korbeden', 'komurdev'], { t: 'topla', n: 7, item: 'Yanık Oyuncak', text: 'Yanık oyuncakları topla' }, { size: 102 }),
  Z('z26', 'Beşikler Korusu', 2, 17, 'orman', ['kokkol', 'koktanan', 'korkopek', 'fisilti'], { t: 'boss', boss: 'besikci', text: 'Beşikçi’nin ninnisini sustur' }, { size: 98 }),
  Z('z27', 'Derin Kovuk', 2, 18, 'kovuk', ['kokkol', 'koktanan', 'korbeden', 'komurdev'], { t: 'temizle', n: 153, text: 'Kovuğu ölülerden arındır' }, { size: 100 }),
  Z('z28', 'Ananın Kucağı', 2, 20, 'kovuk', ['kokkol', 'koktanan'], { t: 'boss', boss: 'kokana', text: 'Kökana’nın göğsündeki sözü al' }, { size: 60, final: 1 }),
  // III
  Z('z31', 'Tuz Kıyısı', 3, 21, 'tuzla', ['tuzlu', 'tuzfisilti', 'zipkinci'], { t: 'cik', text: 'Çekilmiş denizin yolunu bul' }, { size: 94 }),
  Z('z32', 'Batıklar Ovası', 3, 22, 'tuzla', ['tuzlu', 'mercan', 'capaci'], { t: 'kurtar', n: 6, text: 'Batıklarda sıkışmış mürettebatı kurtar' }, { size: 102 }),
  Z('z33', 'Kemik Resif', 3, 24, 'tuzla', ['mercan', 'tuzfisilti', 'denizkizi'], { t: 'boss', boss: 'lostromo', text: 'Lostromo Yengeç’i kabuğundan çıkar' }, { size: 100 }),
  Z('z34', 'Geminin Karnı', 3, 25, 'batik', ['tuzlu', 'zipkinci', 'tuzfisilti'], { t: 'topla', n: 7, item: 'Seyir Defteri Yaprağı', text: 'Seyir defterinin yapraklarını bul' }, { size: 96 }),
  Z('z35', 'Gözyaşı Çukuru', 3, 26, 'tuzla', ['denizkizi', 'capaci', 'tuzlu', 'mercan'], { t: 'yak', n: 6, text: 'Kurumuş fenerleri yak' }, { size: 104 }),
  Z('z36', 'Martısız Liman', 3, 27, 'tuzla', ['zipkinci', 'tuzlu', 'capaci', 'denizkizi'], { t: 'boss', boss: 'fenerci', text: 'Fenerci Nazlı’yı huzura kavuştur' }, { size: 102 }),
  Z('z37', 'Dipsiz Dehliz', 3, 28, 'batik', ['mercan', 'capaci', 'tuzfisilti', 'denizkizi'], { t: 'koru', waves: 5, text: 'Deniz kandilini tuz fırtınasından koru' }, { size: 100 }),
  Z('z38', 'Kaptanın Köşkü', 3, 30, 'batik', ['tuzlu', 'zipkinci'], { t: 'boss', boss: 'dipsiz', text: 'Kaptan Dipsiz’in sustuğu sözü al' }, { size: 60, final: 1 }),
  // IV
  Z('z41', 'Donuk Geçit', 4, 31, 'kar', ['donukeri', 'karkopek', 'fisilti'], { t: 'cik', text: 'Manastır yolunu bul' }, { size: 98 }),
  Z('z42', 'Kurt Yamacı', 4, 32, 'kar', ['karkopek', 'ayazdev', 'donukeri'], { t: 'temizle', n: 161, text: 'Yamacı sessiz sürülerden kurtar' }, { size: 104 }),
  Z('z43', 'Buzlu Şapel', 4, 33, 'manastir', ['kesis', 'zincirli', 'mumcu'], { t: 'yak', n: 6, text: 'Şapelin mumlarını yak' }, { size: 98 }),
  Z('z44', 'Suskunlar Merdiveni', 4, 34, 'kar', ['kesis', 'donukeri', 'zincirli', 'karkopek'], { t: 'kurtar', n: 7, text: 'Buza gömülmüş çırakları çöz' }, { size: 106 }),
  Z('z45', 'Çığ Boğazı', 4, 36, 'kar', ['ayazdev', 'karkopek', 'kesis'], { t: 'boss', boss: 'cig', text: 'Çığ Dede’yi uyut' }, { size: 104 }),
  Z('z46', 'Yazıhane', 4, 37, 'manastir', ['kesis', 'mumcu', 'zincirli', 'donukeri'], { t: 'boss', boss: 'basyazici', text: 'Başyazıcı’nın kalemini kır' }, { size: 102 }),
  Z('z47', 'Dilsiz Hücreler', 4, 38, 'manastir', ['zincirli', 'kesis', 'ayazdev', 'mumcu'], { t: 'topla', n: 8, item: 'Kesik Dua', text: 'Duvarlara kazınmış duaları topla' }, { size: 106 }),
  Z('z48', 'Büyük Susuş', 4, 40, 'manastir', ['kesis', 'zincirli'], { t: 'boss', boss: 'susturan', text: 'Baş Susturan’ın diktiği sözü çöz' }, { size: 60, final: 1 }),
  // V
  Z('z51', 'Yıkık Surlar', 5, 41, 'sehir', ['muhafiz', 'sarayokcu', 'soytari'], { t: 'cik', text: 'Surların içine gir' }, { size: 102 }),
  Z('z52', 'Kapalıçarşı', 5, 42, 'saray', ['aynayuz', 'soytari', 'muhafiz'], { t: 'kurtar', n: 7, text: 'Tezgâhlara zincirlenmiş ruhları çöz' }, { size: 104 }),
  Z('z53', 'Cellat Meydanı', 5, 43, 'sehir', ['cellat', 'muhafiz', 'sarayokcu', 'dadi'], { t: 'boss', boss: 'cellatbasi', text: 'Cellatbaşı Kör Sadık’ı durdur' }, { size: 106 }),
  Z('z54', 'Saray Bahçesi', 5, 44, 'sehir', ['dadi', 'aynayuz', 'cellat', 'soytari'], { t: 'yak', n: 7, text: 'Bahçe kandillerini Elâ için yak' }, { size: 108 }),
  Z('z55', 'Ayna Galerisi', 5, 45, 'saray', ['aynayuz', 'dadi', 'sarayokcu'], { t: 'boss', boss: 'aynakral', text: 'Aynadakiyle yüzleş' }, { size: 106 }),
  Z('z56', 'Taht Yolu', 5, 46, 'saray', ['muhafiz', 'cellat', 'sarayokcu', 'dadi', 'aynayuz'], { t: 'temizle', n: 187, text: 'Taht yolunu aç' }, { size: 110 }),
  Z('z57', 'Taht Salonu', 5, 47, 'saray', ['muhafiz', 'cellat'], { t: 'boss', boss: 'ildir', text: 'Kral Ildır’ın karşısına çık' }, { size: 60, final: 1 }),
  Z('z58', 'Elâ’nın Odası', 5, 48, 'saray', ['fisilti', 'dadi'], { t: 'boss', boss: 'gitmeyen', text: 'Son ağıtı bitir' }, { size: 60, final: 1, last: 1 }),
];

// Yan zindanlar: NPC görevleriyle açılır
export const SIDES = [
  Z('y11', 'Boğulmuş Kuyu', 1, 6, 'mahzen', ['dikisli', 'fisilti', 'mezareri'], { t: 'kurtar', n: 4, text: 'Kuyuya atılanları bul' }, { size: 78, need: 'z13', npc: 'zuhre', q: 'Köylüler ağlayanları kuyuya atardı. Kimse adlarını söylemedi. Sen in, seslerini yukarı çıkar.' }),
  Z('y12', 'Demircinin Yanık Evi', 1, 9, 'mahzen', ['korbeden', 'mezareri', 'kemikokcu'], { t: 'topla', n: 5, item: 'Örs Parçası', text: 'Haydar’ın örsünü parça parça topla' }, { size: 80, need: 'z15', npc: 'haydar', q: 'Örsümü o yangında bıraktım. Oğlumu da. Örsü getir. Ötekini isteyecek yüzüm yok.' }),
  Z('y21', 'Kundakçı İni', 2, 14, 'kovuk', ['korbeden', 'dumanli', 'komurdev'], { t: 'boss', boss: 'obabasi', text: 'Yangını başlatanı bul' }, { size: 84, need: 'z22', npc: 'haydar', q: 'Ormanı yakan ateşin sesi kulağımda. Körük sesiydi o. Benim körüğümdü. Kim çaldıysa hâlâ orada.' }),
  Z('y22', 'Dilek Ağacının Altı', 2, 18, 'kovuk', ['kokkol', 'fisilti', 'koktanan'], { t: 'yak', n: 5, text: 'Bağlanmış dileklerin önünde kandil yak' }, { size: 86, need: 'z25', npc: 'mihri', q: 'Gençken o ağaca bir çaput bağladım. “Dönsün” dedim. Döndü de. Keşke dönmeseydi. Dileklerin hepsini çöz.' }),
  Z('y31', 'Yelken Dikenler', 3, 24, 'batik', ['tuzlu', 'denizkizi', 'zipkinci'], { t: 'kurtar', n: 6, text: 'Yelkenlere dikilmiş ruhları sök' }, { size: 88, need: 'z32', npc: 'mihri', q: 'Annem yelken dikerdi. Son yelkenine kendi adını işlemiş. Bulursan ipliği sök; o da gitsin.' }),
  Z('y32', 'Balina Kaburgası', 3, 28, 'batik', ['mercan', 'capaci', 'tuzfisilti'], { t: 'boss', boss: 'lostromo', text: 'Kaburganın içindekini uyandır' }, { size: 90, need: 'z35', npc: 'veli', q: 'Bir balina gömmüştüm. Evet, balina. Kimse yardım etmedi. Mezarı kıpırdıyormuş, git bak.' }),
  Z('y41', 'Kar Altındaki Okul', 4, 34, 'manastir', ['fisilti', 'mumcu', 'zincirli'], { t: 'kurtar', n: 8, text: 'Sıralarında oturan çocukları uyandır' }, { size: 90, need: 'z43', npc: 'zuhre', q: 'O okulda ders verirdim. Çığ düştüğünde yoklama alıyordum. Listeyi bitiremedim. Sen bitir.' }),
  Z('y42', 'Sessizlik Kuyusu', 4, 38, 'manastir', ['kesis', 'ayazdev', 'zincirli'], { t: 'koru', waves: 5, text: 'Kuyunun başındaki kandili koru' }, { size: 90, need: 'z46', npc: 'veli', q: 'Manastırdakiler söylenmemiş sözleri bir kuyuya fısıldarmış. Kuyu dolmuş. Taşmadan dinle.' }),
  Z('y51', 'Elâ’nın Oyun Evi', 5, 43, 'saray', ['dadi', 'fisilti', 'soytari'], { t: 'topla', n: 6, item: 'Bez Bebek', text: 'Elâ’nın bebeklerini topla' }, { size: 92, need: 'z52', npc: 'zuhre', q: 'Bir şey söylemedim sana. Elâ’nın sütannesiydim ben. Bebeklerini bul. Onlarsız uyuyamaz.' }),
  Z('y52', 'Unutulmuş Kışla', 5, 46, 'saray', ['muhafiz', 'sarayokcu', 'cellat'], { t: 'temizle', n: 153, text: 'Son bölüğü terhis et' }, { size: 96, need: 'z54', npc: 'haydar', q: 'O kışladaki her kılıcı ben dövdüm. Hepsi benim boynuma. Terhis et onları, evlat.' }),
];

export const ZONE = {}; for (const z of [...ZONES, ...SIDES]) ZONE[z.id] = z;
ZONE.koy = { id: 'koy', name: 'Son Ocak', act: 0, lvl: 1, set: 'koy', mobs: [], goal: { t: 'cik' }, size: 46, town: 1 };
export const ZONE_ORDER = ZONES.map(z => z.id);

// Görünüm setleri: zemin katmanları (doku no), duvar türü, süsler, ışık, hava
// Doku katmanları render/dokular.js içindeki sırayla aynı.
export const SETS = {
  mezarlik: { kind: 'acik', floor: ['toprak', 'olucim', 'kaldirim'], wall: 'orman', props: ['mezar', 'mezar2', 'cit', 'oluagac', 'kaya', 'ot', 'saz', 'fener'], big: ['turbe', 'yikikev', 'kuyu'], amb: '#39465c', amb2: '#1a1712', sun: '#8fa8d8', sunI: 1.15, fog: '#141b26', fogD: .021, lamp: '#ffb066', torch: '#ff9a48', weather: 'sis', music: 'koy' },
  koy: { kind: 'acik', floor: ['toprak', 'olucim', 'kaldirim'], wall: 'orman', props: [], big: [], amb: '#3c4660', amb2: '#241a12', sun: '#8fa8d8', sunI: 1.1, fog: '#141a26', fogD: .018, lamp: '#ffb066', torch: '#ff9a48', weather: 'kivilcim', music: 'kasaba' },
  mahzen: { kind: 'zindan', floor: ['tasdoseme', 'toprak', 'kaldirim'], wall: 'tasduvar', props: ['lahit', 'sutun', 'kirikkup', 'kemik', 'mesale', 'kaya', 'zincir'], big: [], amb: '#2c2f3c', amb2: '#1a130e', sun: '#5a6688', sunI: .5, fog: '#0b0c12', fogD: .03, lamp: '#ffb066', torch: '#ff8a3a', weather: 'toz', music: 'mahzen' },
  orman: { kind: 'acik', floor: ['kul', 'komur', 'toprak'], wall: 'yanikorman', props: ['yanikagac', 'yanikagac2', 'kutuk', 'kaya', 'kemik', 'kortas', 'besik'], big: ['ocak', 'yikikev'], amb: '#4a3430', amb2: '#241008', sun: '#d08a5a', sunI: .95, fog: '#251712', fogD: .024, lamp: '#ffc07a', torch: '#ff6a24', weather: 'kul', music: 'orman' },
  kovuk: { kind: 'zindan', floor: ['kokzemin', 'toprak', 'kul'], wall: 'kokduvar', props: ['kok', 'mantar', 'kemik', 'besik', 'kaya', 'kortas'], big: [], amb: '#2f3524', amb2: '#1c0f08', sun: '#6a7a4a', sunI: .5, fog: '#0f120b', fogD: .03, lamp: '#ffc07a', torch: '#c8e060', weather: 'spor', music: 'kovuk' },
  tuzla: { kind: 'acik', floor: ['tuz', 'kum', 'catlaktuz'], wall: 'tuzkaya', props: ['tuzkristal', 'gemikaburga', 'capa', 'mercanc', 'kaya', 'sandal', 'kemik'], big: ['batik', 'fenerk'], amb: '#35424c', amb2: '#1a1c1e', sun: '#a6c4d2', sunI: .72, fog: '#1a262c', fogD: .02, lamp: '#ffd9a0', torch: '#7fe0e0', weather: 'tuz', music: 'deniz' },
  batik: { kind: 'zindan', floor: ['guverte', 'kum', 'tuz'], wall: 'gemiduvar', props: ['fici', 'sandik0', 'mercanc', 'capa', 'mesale', 'kemik', 'zincir'], big: [], amb: '#26383c', amb2: '#14100c', sun: '#4a7a80', sunI: .5, fog: '#081114', fogD: .03, lamp: '#ffd9a0', torch: '#5ad0d0', weather: 'damla', music: 'batik' },
  kar: { kind: 'acik', floor: ['kar', 'buz', 'kaya0'], wall: 'karkaya', props: ['karliagac', 'kaya', 'buzdiken', 'kariskelet', 'fener'], big: ['cadir', 'yikikev'], amb: '#36435c', amb2: '#1c2130', sun: '#9fb8ea', sunI: .78, fog: '#1b2536', fogD: .024, lamp: '#ffc890', torch: '#8fc8ff', weather: 'kar', music: 'kar' },
  manastir: { kind: 'zindan', floor: ['mermer', 'buz', 'tasdoseme'], wall: 'manastirduvar', props: ['sutun', 'sira', 'mumluk', 'heykel', 'buzdiken', 'kitaplik', 'zincir'], big: [], amb: '#2d3648', amb2: '#171419', sun: '#6f8cc0', sunI: .6, fog: '#0c111b', fogD: .028, lamp: '#ffc890', torch: '#9fc8ff', weather: 'buzdoz', music: 'manastir' },
  sehir: { kind: 'acik', floor: ['karakaldirim', 'komur', 'tasdoseme'], wall: 'sehirduvar', props: ['dikenlicit', 'heykel', 'fener', 'oluagac', 'araba', 'kafes', 'kaya'], big: ['karaev', 'cesme'], amb: '#38304c', amb2: '#191119', sun: '#9080c8', sunI: 1.0, fog: '#17121f', fogD: .023, lamp: '#ffb8a0', torch: '#b070ff', weather: 'yagmur', music: 'sehir' },
  saray: { kind: 'zindan', floor: ['karamermer', 'hali', 'mermer'], wall: 'sarayduvar', props: ['sutun2', 'heykel', 'ayna', 'mumluk', 'kitaplik', 'vazo', 'kafes'], big: [], amb: '#2f2740', amb2: '#1c0f16', sun: '#7a5ab0', sunI: .55, fog: '#0d0914', fogD: .027, lamp: '#ffb8a0', torch: '#c080ff', weather: 'toz', music: 'saray' },
};

// İki aşamalı bölgeler: önce bir geçiş aşaması (öteki iklimde), sonra bölgenin kendisi
const OTEKI = { mezarlik: 'mahzen', mahzen: 'mezarlik', orman: 'kovuk', kovuk: 'orman', tuzla: 'batik', batik: 'tuzla', kar: 'manastir', manastir: 'kar', sehir: 'saray', saray: 'sehir' };
const g = { c: t => ({ t: 'cik', text: t }), t: (n, t) => ({ t: 'temizle', n, text: t }), y: (n, t) => ({ t: 'yak', n, text: t }), k: (n, t) => ({ t: 'kurtar', n, text: t }), b: t => ({ t: 'koru', waves: 3, text: t }), p: (n, item, t) => ({ t: 'topla', n, item, text: t }) };
export const KAT = {
  z13: ['Göçük Lağım', g.c('Tarlalara çıkan ağzı bul')], z14: ['Suyu Çekilmiş Ark', g.y(3, 'Ark boyundaki kandilleri yak')], z15: ['Söğüt Altı Geçidi', g.t(110, 'Geçidi ölülerden arındır')], z16: ['Bodrum Kat Yolu', g.k(4, 'Bodruma kilitlenenleri çöz')], z17: ['Kule Bayırı', g.c('Kulenin kapısına ulaş')],
  z21: ['Kökaltı Girişi', g.t(120, 'Girişi yanıklardan temizle')], z22: ['İsli İn', g.k(4, 'İne sığınan ruhları çöz')], z23: ['Kül Yağmuru Kovuğu', g.c('Obaya çıkan ağzı bul')], z24: ['Devrik Ağaçlar', g.y(4, 'Yol ağızlarındaki kandilleri yak')], z25: ['Boğuk Dehliz', g.b('Kandil sönerse vadiyi bulamazsın')], z26: ['Ninni Yarığı', g.p(5, 'Beşik Çanı', 'Yarığa dökülen beşik çanlarını topla')], z27: ['Köz Çanağı', g.c('Kovuğun ağzını bul')],
  z31: ['Kum Altı Ambarı', g.c('Kıyıya çıkan merdiveni bul')], z32: ['Yan Yatmış Gemi', g.t(130, 'Güverteyi boğulmuşlardan temizle')], z33: ['Kayıp Sintine', g.y(4, 'Sintine kandillerini yak')], z34: ['Çatlak Tuz Tavası', g.k(5, 'Tuza gömülenleri çöz')], z35: ['Dar Ambar', g.p(6, 'Tuzlu Mektup', 'Yerine ulaşmamış mektupları topla')], z36: ['Kürekçiler Katı', g.k(5, 'Zincirli kürekçileri çöz')], z37: ['Girdap Çukuru', g.c('Dehlizin ağzını bul')],
  z41: ['Ters Rüzgâr Geçidi', g.y(4, 'Geçit fenerlerini yak')], z42: ['Buz Mahzeni', g.c('Yamaca çıkan kapıyı bul')], z43: ['Şapel Avlusu', g.t(140, 'Avluyu temizle')], z44: ['Yemekhane', g.p(6, 'Kırık Kaşık', 'Çırakların kaşıklarını topla')], z45: ['Taş Kiler', g.b('Ateşi canlı tut')], z46: ['Arka Bahçe', g.k(5, 'Karda unutulanları çöz')], z47: ['Rüzgârlı Dam', g.c('Hücrelere inen kapağı bul')],
  z51: ['Muhafız Koğuşu', g.t(150, 'Koğuşu boşalt')], z52: ['Boş Hanlar Sokağı', g.y(5, 'Sokak kandillerini yak')], z53: ['Zindan Koridoru', g.k(6, 'Hücrelerdekileri çöz')], z54: ['Çinili Geçit', g.c('Bahçeye çıkan kapıyı bul')], z55: ['Güz Avlusu', g.p(7, 'Ayna Kırığı', 'Avluya saçılan ayna kırıklarını topla')], z56: ['Nöbet Meydanı', g.b('Son nöbeti tut')],
};
export function katZone(id, k) { const z = ZONE[id], q = KAT[id]; if (!q) return z; if (k === 2) return { ...z, kat: 2 }; return { ...z, kat: 1, name: q[0], ust: z.name, goal: q[1], set: OTEKI[z.set], size: Math.round(z.size * .94) }; }
