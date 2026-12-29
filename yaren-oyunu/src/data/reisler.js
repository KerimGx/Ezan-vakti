// Reis kitabı: her reisin önceden haber verdiği büyük vuruşu, kendine özgü kuralı ve evreleri.
// Kuralların nasıl yürüdüğü game/reis.js dosyasındadır; burada yalnız sayılar ve sözler durur.
/**
 * n      kuralın adı (ipucu başlığı)
 * ipucu  ilk karşılaşmada gösterilen tek cümle
 * b      büyük vuruş: {n, el (yoksa reisin kendi elementi), pow, an, yaz, ek: {isik: -n, st: 'durum'}}
 * ilk    kaçıncı turda nefes toplar (yoksa 2) · ara: iki büyük vuruş arasındaki olağan tur sayısı (yoksa 2)
 * sayac  nefes toplama turu harcamadan, sayacı ekranda görünerek gelir
 * evre   [{h: can eşiği, yaz, self: {guc|sav|hiz}, ara}]
 * can    yarenin can çarpanına eklenen dayanıklılık (yoksa 1.3; Masal'da yok)
 * guc    vuruşlarının çarpanı (tools/dev/sim.mjs ile ölçülüp ayarlanır; Masal'da 1)
 * kural  reis.js KURAL tablosundaki ad · kilit: evre eşiği tek vuruşta geçilemez
 */
export const REIS = {
  genel: {
    n: 'Büyük Vuruş',
    ipucu: 'Reis büyük vuruşundan önce nefesini toplar. O tur <b>Kolla</b>, kalkan aç ya da ottomon değiştir!',
    b: { n: 'Öfkeli Nefes', pow: 116, an: 'nefes' },
    evre: [{ h: 0.5, yaz: '{ad} silkindi, gözleri parladı!', self: { guc: 1 } }],
  },
  nobet: {
    n: 'Sisin Reisi',
    ipucu: 'Reis birinizi gözüne kestirir. <b>Kolla</b> ile arkadaşının önüne geç!',
    b: { n: 'Sis Patlaması', pow: 124, an: 'gok' },
    evre: [{ h: 0.5, yaz: 'Sis kabardı, {ad} öfkelendi!', self: { guc: 1 } }],
  },
  // ---- Birinci Kitap ----
  lale: {
    can: 1.31,
    guc: 1.35,
    n: 'Gelincik Kasırgası',
    ipucu: 'Gelinşah büyük vuruşundan önce taç yapraklarını toplar. O tur <b>Kolla</b> ile karşıla!',
    b: { n: 'Gelincik Kasırgası', el: 'yaprak', pow: 96, an: 'halka', yaz: 'taç yapraklarını topluyor!' },
    evre: [{ h: 0.5, yaz: 'Ova bir anda çiçeğe durdu. {ad} coştu!', self: { hiz: 1 } }],
  },
  poyraz: {
    can: 1.22,
    guc: 1.31,
    n: 'Üç Turda Bir Dalga',
    ipucu: 'Dev dalga her <b>üç turda</b> bir gelir. Sayacı izle, dalga vuracağı tur kolla!',
    b: { n: 'Dev Dalga', el: 'su', pow: 104, an: 'dalga', yaz: 'dalgayı çağırıyor!', ek: { isik: -1 } },
    sayac: 3,
    evre: [{ h: 0.4, yaz: 'Rüzgâr sertleşti, dalgalar büyüdü!', self: { guc: 1 } }],
  },
  kaya: {
    can: 2.13,
    guc: 1.52,
    n: 'Üst Üste Taşlar',
    ipucu: '{ad} her tur bir taş dizer; üç taş olunca yer yarılır. <b>Etkili</b> ya da ağır bir vuruş taşı düşürür.',
    b: { n: 'Yer Yarılması', el: 'tas', pow: 122, an: 'yer', yaz: 'üçüncü taşı koydu!' },
    kural: 'tas',
    evre: [{ h: 0.5, yaz: '{ad} kayalarını silkeledi!', self: { sav: 1 } }],
  },
  yildiz: {
    can: 1.79,
    guc: 0.97,
    n: 'Kristal Kalkan',
    ipucu: 'Kristal kalkan, üstünde yazan elementle <b>tek vuruşta</b> kırılır. Kırılınca {ad} bir tur sersemler!',
    b: { n: 'Yıldız Yağmuru', el: 'isik', pow: 124, an: 'gok', yaz: 'yıldızları topluyor!' },
    kural: 'kristal',
    ilk: 3,
    ara: 2,
    evre: [{ h: 0.5, yaz: 'Kristaller yeniden çınladı!', self: { guc: 1 } }],
  },
  ayaz: {
    can: 1.78,
    guc: 0.77,
    n: 'Buz Zırhı',
    ipucu: 'Buz zırhı gelen vuruşu hafifletir. <b>Köz</b> zırhı bir anda eritir, öbür vuruşlar kat kat soyar.',
    b: { n: 'Zirvenin Çığı', el: 'buz', pow: 128, an: 'dalga', yaz: 'zirvedeki karı topluyor!' },
    kural: 'zirh',
    ilk: 3,
    evre: [{ h: 0.5, yaz: 'Ayaz bastırdı, zırh yeniden buz tuttu!', self: { guc: 1 } }],
  },
  gece: {
    can: 1.67,
    guc: 1.38,
    n: 'Gece Çökünce',
    ipucu: 'Gece çökünce Işığın dolmaz. <b>Kusursuz</b> bir vuruş ya da Işık elementi karanlığı dağıtır.',
    b: { n: 'Gecenin Kalbi', el: 'golge', pow: 128, an: 'gok', yaz: 'geceyi avucunda topluyor!', ek: { isik: -2 } },
    kural: 'karanlik',
    evre: [
      { h: 0.65, yaz: 'Kalenin bütün ışıkları kısıldı. Gece çöküyor!' },
      { h: 0.3, yaz: '{ad} son gücüyle doğruldu!', self: { guc: 1 } },
    ],
  },
  karabasan: {
    can: 2.22,
    guc: 1.13,
    n: 'Korkuyla Büyüyen',
    ipucu: 'Karabasan korkuyla büyür: <b>Ürkek</b> ya da uyuyan ottomona çok sert vurur. Korkanı geri çek!',
    b: { n: 'Bitmeyen Kâbus', el: 'golge', pow: 126, an: 'nefes', yaz: 'bütün korkuları içine çekiyor!', ek: { st: 'urkek' } },
    kural: 'korku',
    kilit: 1,
    evre: [
      { h: 0.66, yaz: 'Karabasan büyüdü! Duvarlardaki gölgeler kıpırdıyor.', self: { guc: 1 } },
      { h: 0.33, yaz: 'Karabasan titriyor. Işığa dayanamıyor ama daha da öfkeli!', self: { sav: -1, hiz: 1 }, ara: 1 },
    ],
  },
  // ---- Kayıp fenerler ----
  piri: {
    can: 1,
    guc: 0.6,
    n: 'Yelken Açık',
    ipucu: 'Rüzgâr iki turda bir döner: <b>yelken açıkken</b> sert vurur ama savunması düşer.',
    b: { n: 'Borda Dalgası', el: 'su', pow: 112, an: 'dalga', yaz: 'dümeni kırıyor!' },
    kural: 'yelken',
    ilk: 3,
    evre: [{ h: 0.5, yaz: 'Yelkenler rüzgârla doldu!', self: { hiz: 1 } }],
  },
  yaprak: {
    can: 2.05,
    guc: 1.28,
    n: 'Kök Salan',
    ipucu: '{ad} kök salınca her tur iyileşir. <b>Etkili</b> bir vuruş kökleri söker.',
    b: { n: 'Uyanan Orman', el: 'yaprak', pow: 112, an: 'yer', yaz: 'ormanı uyandırıyor!' },
    kural: 'kok',
    evre: [{ h: 0.5, yaz: 'Bütün orman hışırdadı. Kökler yeniden tuttu!', self: { sav: 1 } }],
  },
  elvan: {
    can: 2.26,
    guc: 1.25,
    n: 'Gözüne Kestiren',
    ipucu: '{ad} bir ottomonunu gözüne kestirir. Cirit inmeden <b>ottomon değiştirirsen</b> vuruş boşa gider.',
    b: { n: 'Cirit Akını', pow: 126, an: 'kes', yaz: 'gözünü kırpmadan nişan alıyor!' },
    kural: 'nisan',
    evre: [{ h: 0.5, yaz: 'Bozkır gümbür gümbür. {ad} dörtnala kalktı!', self: { hiz: 1 } }],
  },
  // ---- İkinci Kitap ----
  beste: {
    can: 2.74,
    guc: 1.44,
    n: 'Rüzgâr Çanları',
    ipucu: 'Çanları dinle: rüzgâr <b>senden yanayken</b> vur, ondan yanayken kolla.',
    b: { n: 'İmbat Fırtınası', el: 'yel', pow: 128, an: 'dalga', yaz: 'bütün çanları birden çaldırıyor!' },
    kural: 'ruzgar',
    ilk: 3,
    evre: [{ h: 0.5, yaz: 'Çanlar hep bir ağızdan çaldı!', self: { hiz: 1 } }],
  },
  halit: {
    can: 2.08,
    guc: 0.95,
    n: 'Taş Kapı',
    ipucu: 'Kapı kapalıyken vuruşlar işlemez: güçlen, iyileş, ışık topla. <b>Kapı açılınca</b> bütün gücünle vur!',
    b: { n: 'Değirmen Taşı', el: 'tas', pow: 132, an: 'yer', yaz: 'kapıyı aralıyor, taş yuvarlanacak!' },
    kural: 'kapi',
    ilk: 4,
    ara: 3,
    evre: [{ h: 0.5, yaz: 'Koridorun sonunda bir kapı daha gümbürdedi!', self: { sav: 1 } }],
  },
  gokce: {
    can: 1.95,
    guc: 1.6,
    n: 'Hızlanan Horon',
    ipucu: 'Horon her tur hızlanır, vuruşlar sertleşir. <b>Kusursuz</b> zamanlama tempoyu bozar.',
    b: { n: 'Sallama', pow: 126, an: 'gok', yaz: 'tulumu şişiriyor!' },
    kural: 'horon',
    evre: [{ h: 0.5, yaz: 'Tulum coştu, yayla sallandı!', self: { guc: 1 } }],
  },
  aras: {
    can: 1.3,
    n: 'Seni İyi Tanır',
    ipucu: 'Aras seni iyi tanır: <b>aynı elementle</b> üst üste vurursan alışır. Şaşırt onu!',
    b: { n: 'Fenerci Andı', pow: 122, an: 'nefes', yaz: 'bütün gücünü topluyor!' },
    kural: 'alisik',
    evre: [{ h: 0.5, yaz: 'Aras güldü: "İşte şimdi başlıyoruz!"', self: { guc: 1 } }],
  },
  aras4: {
    can: 2.45,
    guc: 1.42,
    n: 'Unutulan Arkadaş',
    ipucu: 'Aras seni unutmuş. Her <b>Kusursuz</b> vuruş ona bir anı geri verir; hatırladıkça eli yavaşlar.',
    b: { n: 'Ak Sisin Nefesi', pow: 122, an: 'nefes', yaz: 'içindeki sisi topluyor!' },
    kural: 'animsa',
    evre: [
      { h: 0.6, yaz: 'Aras duraksadı: "Bu hamleyi... Bir yerden biliyorum."' },
      { h: 0.3, yaz: 'Aras başını tuttu: "Köy yolu... İki fener... Sen..."' },
    ],
  },
  unutus: {
    can: 1.35,
    guc: 0.83,
    n: 'Unutuş',
    ipucu: 'Unutuş her evrede bir şeyi unutturur. İyi zamanlanan her vuruş ve korunma onu <b>geri getirir</b>.',
    b: { n: 'Her Şeyi Unut', el: 'golge', pow: 124, an: 'nefes', yaz: 'bembeyaz sisi içine çekiyor!' },
    kural: 'unut',
    kilit: 1,
    ilk: 3,
    evre: [
      { h: 0.66, yaz: 'Ak Sis kalınlaştı. Aranızdaki bağ silikleşiyor!', self: { guc: 1 } },
      { h: 0.33, yaz: 'Ak Sis her yanı sardı. Ottomonların kim olduğunu bile unutuyor!', self: { hiz: 1 }, ara: 1 },
    ],
  },
  // ---- Efsaneler ----
  tepegoz: {
    can: 2.1,
    guc: 1.1,
    n: 'Uykucu Dev',
    ipucu: 'Tepegöz büyük vuruşundan sonra yorulup <b>uyuklar</b>. O turu kaçırma!',
    b: { n: 'Dev Topuz', el: 'tas', pow: 140, an: 'yer', yaz: 'topuzunu iki eliyle kaldırıyor!' },
    kural: 'uyukla',
    evre: [{ h: 0.5, yaz: 'Tepegöz ayağını yere vurdu, mağara inledi!', self: { guc: 1 } }],
  },
  sahmeran: {
    can: 1.2,
    n: 'Şifalı Bahçe',
    ipucu: 'Şahmeran bahçesine kök salınca her tur iyileşir. <b>Etkili</b> bir vuruş kökleri söker.',
    b: { n: 'Yeraltı Bahçesi', el: 'yaprak', pow: 122, an: 'yer', yaz: 'bahçesini uyandırıyor!' },
    kural: 'kok',
    evre: [{ h: 0.5, yaz: 'Şahmeran doğruldu, pulları ışıldadı!', self: { guc: 1 } }],
  },
  tulpar: {
    can: 1.55,
    n: 'Yıldız Dörtnalı',
    ipucu: 'Tulpar bir ottomonunu gözüne kestirir. Dörtnala kalkmadan <b>ottomon değiştirirsen</b> ıskalar.',
    b: { n: 'Yıldız Dörtnalı', el: 'yel', pow: 130, an: 'kes', yaz: 'kanatlarını açıyor, dörtnala kalkacak!' },
    kural: 'nisan',
    evre: [{ h: 0.5, yaz: 'Tulpar kişnedi, yelesinden yıldızlar döküldü!', self: { hiz: 1 } }],
  },
  anka: {
    can: 1.02,
    guc: 0.78,
    n: 'Küllerinden Doğan',
    ipucu: 'Zümrüdüanka küllerinden <b>bir kez daha</b> doğar. Bütün ışığını hemen harcama!',
    b: { n: 'Bin Yıllık Alev', el: 'koz', pow: 126, an: 'nefes', yaz: 'kanatlarını ateşle dolduruyor!' },
    kural: 'dogus',
    evre: [{ h: 0.5, yaz: 'Anka parladı, avlu gün gibi aydınlandı!', self: { guc: 1 } }],
  },
};
/** Kaf Dağı'ndaki sınav: aynı gece, daha derin */
REIS.gece2 = { ...REIS.gece, can: 1.95, guc: 1.5 };
/** hangi kitap sayfası: açıkça verilen, hocanın adı, türün adı ya da genel */
export const reisAdi = (...L) => {
  for (const k of L) {
    if (!k) continue;
    if (REIS[k]) return k;
    const s = String(k).replace(/\d+$/, '');
    if (REIS[s]) return s;
  }
  return 'genel';
};
