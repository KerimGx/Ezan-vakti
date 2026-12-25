// Yeni diyarların yerlileri: köylüler, esnaf ve kısa sohbetler. Hikâye kişileri başka dosyada aynı STORY kayıtlarına eklenir
import { STORY, P, chat, shop } from './story.js';
import { SANDIK } from './story2.js';
import { SHOPS } from './items.js';
import { ZONES } from '../world/zones.js';
import { KURSU } from '../world/odalar2.js';
import { fl } from '../game/state.js';
const PI = Math.PI;
/** kayda bölge kişisi ve nesnesi ekler; başka dosyanın yazdıkları korunur */
const ekle = (z, npc = [], obj = []) => {
  if (!ZONES[z]) return;
  const q = (STORY[z] ||= { npc: [], obj: [] });
  q.npc = [...(q.npc || []), ...npc];
  q.obj = [...(q.obj || []), ...obj];
};
for (const z of ['ada', 'derin', 'yayla', 'kaf', 'yol_ada', 'yol_derin', 'yol_yayla', 'yol_kaf', 'gz_sarnic', 'gz_kovuk', 'gz_ayna']) ekle(z);
/** bakılan nesne: her bakışta sıradaki sözü söyler */
const bak = (id, x, z, L, o = {}) => {
  let i = 0;
  return {
    id,
    x,
    z,
    r: 1.7,
    t: 'Bak',
    ic: 'goz',
    do: async A => {
      if (o.sfx) A.sfx(o.sfx);
      await A.say(null, L[i++ % L.length]);
    },
    ...o,
  };
};
Object.assign(P, {
  pembe: { n: 'Postacı Pembe', m: 'adali_k', pt: 1.12 },
  nazmi2: { n: 'Zeytinyağcı Nazmi', m: 'adali_e', pt: 0.86 },
  cemil: { n: 'Kahveci Cemil', m: 'adali_e', pt: 0.96 },
  nermin: { n: 'Bakkal Nermin', m: 'adali_k', pt: 1.02 },
  rasim: { n: 'Süngerci Rasim', m: 'adali_e', pt: 0.78 },
  defne2: { n: 'Defne', m: 'cocuk2', pt: 1.42 },
  fatma: { n: 'Aşçı Fatma', m: 'derinli_k', pt: 0.98 },
  yusufe: { n: 'Kitapçı Yusuf', m: 'derinli_e', pt: 0.82 },
  kadir: { n: 'Nöbetçi Kadir', m: 'derinli_e', pt: 0.9 },
  selime: { n: 'Bakkal Selime', m: 'derinli_k', pt: 1.08 },
  halil: { n: 'Sucu Halil', m: 'derinli_e', pt: 1.04 },
  kerim: { n: 'Kerim', m: 'cocuk1', pt: 1.4 },
  emine2: { n: 'Emine Yenge', m: 'yaylaci_k', pt: 0.94 },
  salihu: { n: 'Peynirci Salih', m: 'yaylaci_e', pt: 0.84 },
  asiye: { n: 'Dokumacı Asiye', m: 'yaylaci_k', pt: 1.06 },
  mustafa: { n: 'Çoban Mustafa', m: 'yaylaci_e', pt: 0.92 },
  nazli: { n: 'Nazlı', m: 'cocuk2', pt: 1.36 },
  memis: { n: 'Çerçi Memiş', m: 'tuccar', pt: 0.98 },
  suna: { n: 'Ressam Suna', m: 'koylu1', pt: 1.1 },
  haydar: { n: 'Masal Avcısı Haydar', m: 'asik', pt: 0.8 },
});
Object.assign(SHOPS, {
  ada: SHOPS.ada || ['altin_yag', 'gok_yag', 'simit', 'borek', 'lokum', 'ayran', 'cay', 'mesir'],
  derin: SHOPS.derin || ['altin_yag', 'gok_yag', 'borek', 'baklava', 'lokum', 'ayran', 'cay', 'mesir'],
  yayla: SHOPS.yayla || ['altin_yag', 'gok_yag', 'borek', 'baklava', 'lokum', 'ayran', 'cay', 'mesir'],
  kaf: SHOPS.kaf || ['gok_yag', 'baklava', 'lokum', 'ayran', 'cay', 'mesir'],
});
// ================================================================ İmbat Adası
ekle('ada', [
  shop('ada', 'nermin', 8.4, -29.4, PI, 'Hoş geldin, ayağın denizden yeni çıkmış belli. Sepetini doldur, ada yokuşu tatlıdır ama yorar.'),
  chat('rasim', -5.4, -31.4, PI - 0.4, () =>
    fl('f_ada')
      ? [
          'Fener yandı, balıklar bile yolunu buldu! Dün sünger çıkarırken bir yunus bana göz kırptı.',
          'Denizin dibi karanlık olur ama yukarıda bir ışık varsa insan korkmaz.',
        ]
      : [
          'Yirmi yıl sünger çıkardım, denizin dibini avucumun içi gibi bilirdim. Şimdi suyun altı bile sisli.',
          'Yine de deniz küsmez. Biraz bekler, sonra yine koynuna alır.',
        ],
  ),
  chat('defne2', -5.2, 19.4, 2.6, () => [
    'Buradan bakınca bütün deniz benim oluyor! İstersen yarısı senin olsun.',
    fl('f_ada') ? 'Geceleri fener göz kırpınca ben de ona göz kırpıyorum. Anlaşıyoruz biz.' : 'Rüzgâr dün şapkamı aldı. Kızmadım, o da üşümüştür belki.',
  ]),
]);
ekle(
  'o_posta',
  [
    chat('pembe', -0.9, -2.35, 0, () => [
      'Bu adada mektup rüzgârla gelir, ben yalnız düşmesin diye tutarım.',
      fl('f_ada')
        ? 'Fener yandı ya, sahipsiz mektuplar birer birer sahibini hatırlıyor. Bugün tam on yedi tanesi gitti!'
        : 'Şu gözlerdeki mektupların üstünde ad yok. Sis adları silmiş. Atmıyorum, belki bir gün hatırlanırlar.',
    ]),
  ],
  [
    bak(
      'pst_raf',
      0.6,
      -2.9,
      [
        'Bir zarfın üstünde yalnızca şu yazıyor: "Denizi ilk kez gören torunuma."',
        'Bir kartpostalda Yakamoz Limanı var. Arkasında: "Buranın martıları senin martılarına selam söyledi."',
        'Yırtık bir zarftan lavanta kokusu geliyor.',
      ],
      { r: 1.5, ic: 'kitap' },
    ),
  ],
);
ekle(
  'o_islik',
  [
    chat('nazmi2', 0.9, -1.2, -0.6, [
      'Taş ağır döner, yağ yavaş akar. Zeytin acele edeni sevmez.',
      'Dedemin dedesi dikmiş dışarıdaki ağaçları. Gölgesinde oturacağını bilmeden dikmiş. İyilik dediğin de böyle bir şey işte.',
    ]),
  ],
  [
    bak(
      'isl_tas',
      -1.6,
      -1.1,
      ['Değirmen taşı hâlâ ılık. Üstünde yüzlerce yılın ince çizgileri var.', 'Taşı parmağınla itince yarım tur döndü. Oda bir anda taze zeytin koktu.'],
      { r: 2.3, ic: 'tas' },
    ),
  ],
);
ekle(
  'o_dkahve',
  [shop('kahve', 'cemil', -2.7, -2.75, 0, 'Buyur, köşedeki sedir denizi en iyi gören yerdir. Çay mı, lokum mu?')],
  [
    bak(
      'dkh_dugum',
      -4.3,
      1.4,
      [
        'Duvarda altı denizci düğümü var. Altıncısının altında "Dostluk düğümü: Çekildikçe sıkılaşır" yazıyor.',
        'Bir düğümü taklit etmeye çalıştın. Parmağın içinde kaldı, sonra güç bela çıktı.',
      ],
      { r: 1.6, ic: 'el' },
    ),
  ],
);
// ================================================================ Derin Şehir
ekle('derin', [
  shop('derin', 'selime', 9.2, -12.4, -1.2, 'Hoş geldin! Yukarıda gün, burada kandil. İkisinin de altında karın acıkır.'),
  chat('halil', 2.8, -16.2, 0.8, [
    'Bu kuyu şehrin kalbidir. Kulağını taşa daya, yer altı ırmağının sesini duyarsın.',
    'Her sabah yüz kapıya su taşırım. Yüz kere "eline sağlık" duyarım, yorgunluğum gider.',
  ]),
  chat('kerim', -13.4, -19.6, 0.8, () => [
    'Saklambaçta kimse beni bulamaz! Bir kere ben bile kendimi bulamadım.',
    fl('f_derin')
      ? 'Artık kandilden kandile koşuyoruz, hiç karanlık yer kalmadı. Saklanmak zorlaştı ama olsun.'
      : 'Karanlık köşelerden korkmuyorum. Sadece yanlarından biraz hızlı geçiyorum.',
  ]),
]);
ekle(
  'o_mutfak',
  [
    chat('fatma', 1.7, -1.4, -0.5, [
      'Bu kazan bin yıldır kaynar. İçine herkes bir şey atar, herkes bir tabak alır.',
      'Kapımız yabancıya da açıktır. Sofraya oturan yabancı kalmaz zaten.',
    ]),
  ],
  [bak('mtf_kazan', 0.2, -2.4, ['Kazanda mercimek, nane ve biraz da sabır kaynıyor.', 'Buhar yüzüne vurdu. İçin ısındı.'], { r: 1.7, ic: 'kase' })],
);
ekle(
  'o_okuma',
  [
    chat('yusufe', 0, -0.9, 0, () => [
      'Yukarıda kitaplar solar, burada solmaz. Taş, sözü iyi saklar.',
      fl('f_derin')
        ? 'Fener yandığından beri silinen satırlar geri geliyor. Dün bir masalın sonunu ilk kez okudum.'
        : 'Bazı sayfaların yazısı uçtu gitti. Boş sayfaları da saklıyorum. Onların da bir hikâyesi vardı.',
    ]),
  ],
  [
    bak(
      'okm_kure',
      0,
      -2.2,
      ['Küreyi çevirdin. Parmağın bir adanın üstünde durdu.', 'Kürenin altına biri incecik yazmış: "Dünya büyüktür ama bir selam her yere yetişir."'],
      { r: 1.5, ic: 'harita' },
    ),
  ],
);
ekle(
  'o_nobet',
  [
    chat('kadir', 1.7, -1.2, -0.4, [
      'Şu taş teker var ya, içeriden bir kişi yuvarlar, dışarıdan yüz kişi açamaz. Ama biz yıllardır kapatmadık.',
      'Nöbetin sırrı uyanık kalmak değil, kimin geldiğini gülerek sormaktır.',
    ]),
  ],
  [
    bak('nbt_defter', 0, -0.6, ['Nöbet defteri: "Bu gece üç yolcu geldi. Üçüne de çorba verildi."', 'Defterin son satırı: "Karanlıkta gelen, ışıkta karşılansın."'], {
      r: 1.3,
      ic: 'kitap',
    }),
  ],
);
// ================================================================ Bulut Yaylası
ekle('yayla', [
  chat('mustafa', -34.4, 1.6, 1.4, () => [
    'Koyunlarımın her birinin adı var. Şu tombul olan Bulut. Hepsi mi Bulut? Evet, hepsi Bulut.',
    fl('f_yayla') ? 'Fener yanınca sürü evin yolunu kendi buluyor. Bana da kaval çalmak kaldı.' : 'Sis basınca çanlarını dinlerim. Çan sesi varsa kimse kaybolmamıştır.',
  ]),
  chat('nazli', -2.6, -6.6, 0.6, [
    'Bulutların üstünde oturuyoruz biz! Aşağıdakiler yağmur sanıyor, aslında ben su döküyorum.',
    'Horon öğrenmek ister misin? Önce ayağını yere vur. Sonra bir daha vur. Oldu işte!',
  ]),
]);
ekle(
  'o_yayla',
  [
    chat('emine2', 1.9, -1.9, 0.3, [
      'Gel gel, kapıda durma, içeri soğuk giriyor. Mısır ekmeği yeni çıktı.',
      'Yaylada kapı kilitlenmez. Biri üşürse girsin, acıkırsa yesin diye.',
    ]),
  ],
  [
    bak('yyl_ocak', -2.6, -2.3, ['Ocakta çam odunu çıtırdıyor. Ev reçine ve ekmek kokuyor.', 'Közde bir patates pişiyor. Üstüne "Nazlı\'nın" diye bir çöp batırılmış.'], {
      r: 1.6,
      ic: 'el',
    }),
  ],
);
ekle(
  'o_peynir',
  [shop('yayla', 'salihu', -0.8, -1.55, 0, 'Peynir sabır ister, ben de sana sabırla satarım. Buyur, ne lazım?')],
  [
    bak(
      'pyn_raf',
      -1.4,
      -2.9,
      ['Raflarda teker teker peynirler diziliyor. En alttakinin üstünde "Bayramlık" yazıyor.', 'Bir tekere hafifçe vurdun. Tok bir ses çıktı. Olmuş bu.'],
      { r: 1.3, ic: 'el' },
    ),
  ],
);
ekle(
  'o_dokuma',
  [
    chat('asiye', -1.4, -1.0, 0.2, [
      'Her ilmek bir söz gibidir. Yanlış attın mı, söker yeniden atarsın. Ayıp değil.',
      'Şu kilimdeki koçboynuzu gücü, elibelinde anneyi anlatır. Yazmayı bilmeyen ninelerimiz böyle yazmış.',
    ]),
  ],
  [
    bak('dkm_tezgah', 4, -0.4, ['Tezgâhta yarım bir kilim var. Ortasında küçücük bir fener deseni.', 'İplerin arasından ışık süzülüyor. Kilim daha bitmeden güzel.'], {
      r: 1.6,
      ic: 'el',
    }),
  ],
);
// ================================================================ Kaf Dağı
const [hx, hz] = [31.4, -12],
  heyk = (i, id, L) => {
    const a = -0.9 + (i - 1.5) * 1.22 + PI;
    return bak(id, hx + Math.sin(a) * 6, hz + Math.cos(a) * 6, L, { r: 2.1, ic: 'yildiz', sfx: 'isilti' });
  };
ekle(
  'kaf',
  [
    shop('kaf', 'memis', -5.4, 41.4, 2.4, 'Yedi dağ aştım, sekizincisinde seni buldum! Heybemde ne varsa yarısı masal, yarısı lokum.'),
    chat('suna', 27, -5.6, 2.2, () => [
      'Bu dağın rengini tutturamıyorum. Her bakışta başka bir yeşil oluyor.',
      fl('f_kaf')
        ? 'Fener yandı, resmim kendiliğinden bitti sanki. Altına senin adını yazdım.'
        : 'Resmimin ortasını boş bıraktım. Orası yanınca güzel olacak, biliyorum.',
    ]),
    chat('haydar', -23.6, 22.4, 1.4, [
      'Kırk yıldır masalların nerede bittiğini ararım. Meğer hepsi buraya, bu gölün kıyısına gelirmiş.',
      'Kimi masal anlatılmadığı için solar. Birine bir masal anlat, bak nasıl yeniden yeşeriyor.',
    ]),
  ],
  [
    heyk(0, 'hk_elma', ['Kaidede yazıyor: "Gökten üç elma düştü. Biri anlatana, biri dinleyene, biri de paylaşana."']),
    heyk(1, 'hk_at', ['Kanatlı at yarım kalmış bir masalı anlatıyor: Hiç inmek istemeyen bir atla, onu sabırla bekleyen bir çocuk.']),
    heyk(2, 'hk_hali', ['Uçan halının ucu kıpırdadı mı ne? Kaidede: "Ağır yükle uçulmaz, kırgınlığını yere bırak."']),
    heyk(3, 'hk_nar', ['"Çarşıdan aldım bir tane, eve geldim bin tane." Bilmecenin cevabı karşında duruyor.']),
  ],
);
ekle(
  'o_vefa',
  [],
  [
    bak(
      'vfa_kitap',
      -3.4,
      0.4,
      ['Kitapların hepsinin son sayfası boş. Kenarına küçük bir not düşülmüş: "Sonunu birlikte yazalım."', 'En üstteki kitabın arasında kurumuş bir çınar yaprağı var.'],
      { r: 1.5, ic: 'kitap' },
    ),
    bak('vfa_dur', 2.7, -1.8, ['Dürbünün ucu gökyüzüne değil, çok uzaktaki bir köye dönük. Bir çınar ağacı görünüyor.'], { r: 1.6, ic: 'goz' }),
  ],
);
const YER = [
  ['koy', 'Çınaraltı Köyü', 'Her yol bu ağacın gölgesinden başlar.'],
  ['ova', 'Gelincik Ovası', 'Rüzgâr değirmeni döndürür, değirmen unu, un da sofrayı.'],
  ['teras', 'Ak Teraslar', 'Su sabredince taş olur, taş sabredince saray.'],
  ['vadi', 'Peri Vadisi', 'Bacaların içinde hâlâ ışık yakanlar var.'],
  ['magara', 'Kristal Mağara', 'Karanlığın da sakladığı güzellikler olur.'],
  ['doruk', 'Ak Doruk', 'En soğuk yerde en sıcak çay içilir.'],
  ['liman', 'Yakamoz Limanı', 'Dönen her tekneye biri mutlaka el sallar.'],
  ['orman', 'Fısıltı Ormanı', 'Ağaçlar konuşmaz, ama iyi dinler.'],
  ['bozkir', 'Tuz Gölü Bozkırı', 'Uzak görünür, yürüyünce yakındır.'],
  ['ada', 'İmbat Adası', 'Çanlar rüzgâra teşekkür eder.'],
  ['derin', 'Derin Şehir', 'Yerin altında bile bir kandil yeter.'],
  ['yayla', 'Bulut Yaylası', 'Bulutun üstünde de komşu vardır.'],
];
ekle(
  'o_hatira',
  [],
  YER.map(([z, n, s], i) => bak('htr_' + z, KURSU[i][0], KURSU[i][1], [`${n}. ${s}`], { r: 1.35, ic: 'isik', sfx: 'isilti' })),
);
// ================================================================ fener odaları
const mercek = (id, L, d) => ekle('o_f' + id, [], [bak('mrc_' + id, 0, -1.3, L, { ic: 'fener', sfx: 'isilti' }), bak('ntu_' + id, 2.3, -1.3, d, { ic: 'kitap' })]);
mercek(
  'ada',
  ['Merceğin içinde deniz dönüyor. Bir an için kendini dalganın üstünde sandın.'],
  ['Fener defteri: "Bu gece on dört tekne geçti. On dördü de korna çaldı. Biz de ışığı iki kere kırptık."', 'Sayfanın kenarına bir martı çizilmiş. Şapkası var.'],
);
mercek(
  'derin',
  ['Işık yukarı değil, aşağı akıyor. Sokak sokak, kapı kapı iniyor.'],
  ['Fener defteri: "Bizim fener gökyüzünü değil, komşuyu aydınlatır."', '"Yağ azaldı. Selime bir testi, Halil bir testi getirdi. Taştı."'],
);
mercek(
  'yayla',
  ['Merceğe bir bulut girmiş, çıkamıyor. Hâlinden memnun görünüyor.'],
  ['Fener defteri: "Bulut fenerin üstüne oturdu. Süpürgeyle kaldırdık."', '"Aşağıdan bir ışık bize göz kırptı. Biz de tulum çaldık, duymuşlardır."'],
);
mercek('kaf', ['Merceğin içinde bütün fenerler var. Hepsi birden sana bakıyor.'], ['Defterin ilk sayfası boş. İkinci sayfada tek bir söz var: "Hoş geldin."']);
for (const z of ['ada', 'derin', 'yayla', 'kaf']) SANDIK['o_f' + z] = [[-2, 2.6]];
Object.assign(SANDIK, { o_islik: [[3.4, 2.7]], o_nobet: [[-3.5, 2.7]], o_dokuma: [[-4.2, 2.9]], o_hatira: [[0, 3.9]] });
