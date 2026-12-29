// Kayıp fenerler, olta, iç mekânlar: 1.1 ile gelen hikâye
import { fl, set, S, has, avgLv } from '../game/state.js';
import { ZONES } from '../world/zones.js';
import { STORY, P, SIDE, ekle, keeper, shop, duel, chat, showQ } from './story.js';
import { SPECIES, suda } from './species.js';
import { nerede, evAt } from './yasam.js';
const PI = Math.PI,
  r = Math.random,
  cl = (x, a, b) => Math.max(a, Math.min(b, x));
Object.assign(P, {
  piri: { n: 'Piraye Kaptan', m: 'reis', pt: 0.7 },
  mico: { n: 'Miço Barış', m: 'mico', pt: 1.3 },
  nazmi: { n: 'Fırıncı Nazmi', m: 'asci', pt: 1.05 },
  saban: { n: 'Hancı Şaban', m: 'hanci', pt: 0.75 },
  mese: { n: 'Ormancı Meşe', m: 'ormanci', pt: 0.85 },
  yaprak: { n: 'Yaprak Ana', m: 'yaprakana', pt: 0.95 },
  elvan: { n: 'Yörük Elvan', m: 'yoruk', pt: 1 },
  veli: { n: 'Çoban Veli', m: 'coban', pt: 0.9 },
  telli: { n: 'Âşık Telli', m: 'asik', pt: 0.85 },
  defne: { n: 'Kaşif Defne', m: 'kazici', pt: 1.15 },
  usta: { n: 'Oltacı Usta', m: 'usta', pt: 0.7 },
  selin: { n: 'Balıkbilimci Selin', m: 'koylu1', pt: 1.15 },
  meryem: { n: 'Meryem', m: 'koylu1', pt: 1.1 },
  nergis: { n: 'Bakıcı Nergis', m: 'sifaci', pt: 1.2 },
  rustem: { n: 'Marangoz Rüstem', m: 'koylu2', pt: 0.8 },
  emine: { n: 'Çiftçi Emine', m: 'nine', pt: 0.95 },
  hamza: { n: 'Değirmenci Hamza', m: 'ciftci', pt: 0.75 },
  guler: { n: 'Natır Güler', m: 'nine', pt: 0.9 },
  galip: { n: 'Çömlekçi Galip', m: 'usta', pt: 0.8 },
  fadime: { n: 'Halıcı Fadime', m: 'nine', pt: 1 },
  cihan: { n: 'Balon Ustası Cihan', m: 'tuccar', pt: 0.95 },
  bora: { n: 'Buz Balıkçısı Bora', m: 'balikci', pt: 0.8 },
  golge: { n: 'Muhafız Gölge', m: 'golge', pt: 0.8 },
  dursun: { n: 'Lokantacı Dursun', m: 'balikci', pt: 0.85 },
  rifki: { n: 'Kahveci Rıfkı', m: 'koylu2', pt: 0.8 },
  ahmet: { n: 'Balıkçı Ahmet', m: 'balikci', pt: 0.9 },
  kervan: { n: 'Kervancıbaşı', m: 'tuccar', pt: 0.75 },
  dondu: { n: 'Döndü Nine', m: 'nine', pt: 0.85 },
});
export const tut = z => S.tut?.[z] || 0,
  /** o sularda tutulan ayrı tür sayısı (eski kayıtlarda bilinmez, yeterli sayılır) */
  tutTur = z => (S.tutTur?.[z] ? S.tutTur[z].length : tut(z) ? 9 : 0),
  limanTamam = () => tut('liman') >= 3 && tutTur('liman') >= 2,
  KAYIP = ['f_liman', 'f_orman', 'f_bozkir'];
const kayip = () => KAYIP.filter(fl).length,
  balikTur = () => Object.keys(S.balik || {}).length,
  fidan = () => [0, 1, 2].filter(i => fl('fidan' + i)).length,
  can = () => [0, 1, 2].filter(i => fl('can' + i)).length;
const lv = (k, a, b = 56) => cl(Math.round(avgLv() + k), a, b),
  kok = new Set(
    Object.values(SPECIES)
      .filter(s => s.ev)
      .map(s => s.ev[1]),
  );
/** henüz tanışılmamış, gidilebilen bir diyarda yaşayan yaren için ipucu */
export function ipucu(su) {
  const L = [];
  for (const s of Object.values(SPECIES)) {
    if (S.got[s.id] || kok.has(s.id) || s.leg) continue;
    const y = nerede(s.id).filter(([z, t]) => fl('v_' + z) && ['su', 'dip', 'geceSu'].includes(t) === !!su);
    if (y.length) L.push([s, y[(r() * y.length) | 0]]);
  }
  if (!L.length) return su ? 'Bu suların bütün sakinleriyle tanışmışsın. Helal olsun!' : 'Gezdiğin yerlerde tanışmadığın ottomon kalmamış. Yeni yollar seni bekler.';
  const [s, [z, t]] = L[(r() * L.length) | 0];
  return t === 'dip'
    ? `${ZONES[z].name}, derin su... Orada "${s.t}" dedikleri ${s.n} yaşar. Ona ancak en iyi olta uzanır.`
    : t.startsWith('gece')
      ? `${ZONES[z].name} tarafında, güneş batınca ${s.n} adında bir hayalet ottomon belirirmiş. Korkma, ${s.t} derler ona.`
      : `${ZONES[z].name} tarafında ${s.n} adında bir ottomon gezermiş. ${s.t} derler.`;
}
// ---- kalıplar ----
const yat = (x, z, t = 'Yumuşacık... Biraz kestirdin. Ottomonların da dinlendi.') => ({
  id: 'yatak',
  x,
  z,
  r: 1.9,
  t: 'Uzan',
  ic: 'yatak',
  do: async A => {
    const u = await A.uyu();
    if (u) await A.say(null, u === 2 ? 'Derin, deliksiz bir uyku... Ottomonların da dinlendi.' : t);
  },
});
const bak = (id, x, z, t, ic, L, R = 1.7) => ({
  id,
  x,
  z,
  r: R,
  t,
  ic,
  do: async A => {
    for (const l of typeof L === 'function' ? L() : L) await A.say(null, l);
  },
});
const dost = (sp, x, z, L) => ({
  id: 'd_' + sp,
  x,
  z,
  r: 1.7,
  t: 'Sev',
  ic: 'pati',
  look: 'yaren',
  sp,
  do: async A => {
    A.cry(sp);
    await A.say(null, L[(r() * L.length) | 0]);
  },
});
const hediye = (who, x, z, ry, f, L, G, S2, o = {}) => ({
  who,
  x,
  z,
  ry,
  mark: () => (fl(f) ? null : 'yildiz'),
  talk: async A => {
    if (!fl(f)) {
      for (const l of L) await A.say(P[who], l);
      set(f);
      for (const [k, n] of G) A.give(k, n);
      A.save();
      return;
    }
    const q = typeof S2 === 'function' ? S2() : S2;
    for (const l of q) await A.say(P[who], l);
  },
  ...o,
});
// ---- fener defterleri: her fener odasında bir sayfa ----
const SAYFA = {
  koy: [
    '"Birinci fener: Çınaraltı. Onu yakan ilk bekçi, çınarın altında uyuyakalan bir çocuktu."',
    '"Rüyasında bir ses ona dedi ki: Işık, paylaşınca azalmayan tek şeydir."',
  ],
  ova: ['"İkinci fener: Gelincik. Bekçisi feneri rüzgârla yakardı."', '"Değirmenler onun dostuydu. Ekmek kokusu gelen evde karanlık barınmaz, derdi."'],
  teras: ['"Üçüncü fener: Dalga. Merceği üç inciden yapıldı."', '"Denizciler o ışığı görünce şarkı söylerdi. Bazıları hâlâ söylüyor, su altında."'],
  vadi: ['"Dördüncü fener: Kaya. Onu bir dev taşıdı buraya, tek başına."', '"Karşılığında istediği tek şey bir masaldı. Kimse vakit bulup anlatmadı."'],
  magara: ['"Beşinci fener: Yıldız. Yerin altına bir gökyüzü lazımdı."', '"Kristaller, gündüz gören ama gece hatırlayan taşlardır."'],
  doruk: ['"Altıncı fener: Kar. En soğuk yerde en sıcak ışık."', '"Bekçileri hep az konuşurdu. Kar, sesi saklar; bahar gelince geri verir."'],
  kale: [
    '"Yedinci fener: Gece. Çocuklar karanlıktan korkmasın diye yapıldı."',
    '"Bekçisi her gece masal okurdu. Bir gece masalın sonunu bulamadı."',
    'Sayfanın kenarına yeni bir satır eklenmiş: "Sonunu sen getirdin. Teşekkür ederim."',
  ],
  liman: [
    '"Kayıp fenerlerin ilki: Yakamoz. Deniz yükselince haritalardan silindi."',
    '"Oysa balıklar yolunu hiç şaşırmadı. Her gece ışığının olduğu yere gelip beklediler."',
  ],
  orman: ['"Kayıp fenerlerin ikincisi: Fısıltı. Ağaçlar büyüdü, ışığı yaprakların ardında kaldı."', '"Kökler birbirine ne anlatır bilir misin? Kimin susadığını."'],
  bozkir: [
    '"Kayıp fenerlerin sonuncusu: Gökayna. Tuz Gölü\'nde yer ile gök birbirine karışır."',
    '"Kervanlar yolunu şaşırınca, bu fener iki kere yanardı: bir yukarıda, bir aşağıda."',
  ],
};
export const KITAP = Object.keys(SAYFA);
const kitapN = () => KITAP.filter(k => fl('ktp_' + k)).length;
const kitap = (id, x = 2.3, z = -1.3) => ({
  id: 'ktp_' + id,
  x,
  z,
  r: 1.8,
  t: 'Oku',
  ic: 'kitap',
  do: async A => {
    const ilk = !fl('ktp_' + id);
    for (const l of ['Fener Defteri açık duruyor...', ...SAYFA[id]]) await A.say(null, l);
    if (!ilk) return;
    set('ktp_' + id);
    A.sfx('hazine');
    if (kitapN() < KITAP.length) {
      await A.say(null, `Sayfayı aklına yazdın. (${kitapN()}/${KITAP.length})`);
      if (!fl('q_kitap_a')) {
        set('q_kitap_a');
        A.quest('Fener odalarındaki defterleri oku.');
      }
    } else {
      await A.say(null, 'On fenerin on sayfası da tamam! Defterin son yaprağından minicik bir ışık süzüldü...');
      set('q_kitap');
      A.hediyeYaren('evrencik', lv(-2, 12, 50), 1);
      await A.say(null, 'Evrencik ottomonun oldu! Göz kırpınca içinde yıldızlar dönüyor.');
    }
    A.save();
  },
});
const feneri = (id, ek = []) => ({
  npc: [],
  obj: [
    kitap(id),
    {
      id: 'mrc_' + id,
      x: 0,
      z: -1.3,
      r: 1.7,
      t: 'Bak',
      ic: 'fener',
      do: async A => {
        A.sfx('isilti');
        await A.say(null, ['Dev mercek ağır ağır dönüyor. Işığı avucuna düştü, ılık ılık.', 'Merceğin içinde yüzlerce küçük sen var. Hepsi gülümsüyor.'][(r() * 2) | 0]);
      },
    },
    ...ek,
  ],
});
// ================================================================ Yakamoz Limanı
const lig = (sp, x, z, f, l, L, o) => ({
  id: sp,
  x,
  z,
  r: 2.8,
  t: 'Yaklaş',
  ic: 'konus',
  look: 'leg',
  sp,
  if: () => f() && !fl('leg_' + sp),
  do: async A => A.legend(sp, l(), 1.5, L, o),
});
STORY.liman = {
  enter: async A => {
    if (!fl('liman_giris')) {
      await A.walkIn(P.mico, 2, -40);
      await A.say(P.mico, 'Hoş geldin, hoş geldin! Limana yıllardır karadan kimse gelmemişti!');
      await A.say(P.mico, "Ben Barış, Piraye Kaptan'ın miçosu. Burası Yakamoz Limanı. Eskiden denizin en parlak feneri bizdeydi.");
      await A.say(P.mico, 'Söndü, sonra herkes unuttu. Haritalardan bile sildiler! Kaptan her akşam mendireğin ucunda bekliyor.');
      await A.say(
        P.mico,
        S.olta
          ? 'Oltan da varmış! Kaptan denizle barışık olanı sever. Şu iskelelerden üç balık tut, sonra onunla konuş.'
          : "Kaptan denizle barışık olanı sever. Oltacı Usta'dan bir olta al, üç balık tut, sonra onunla konuş.",
      );
      A.set('liman_giris');
      A.quest('Limanda üç balık tut, Piraye Kaptan ile konuş.');
      A.save();
    }
  },
  npc: [
    duel('mico', 4, 5.5, 0.4),
    duel('suna', -27, 2.5, 1.2),
    duel('dalgic', 24.4, -16, -1.2),
    keeper('piri', [38.8, 32.2, -2.5], 'piri', {
      f: 'f_liman',
      ready: limanTamam,
      get wait() {
        return [
          'Bu mendirekte otuz yıl bekledim. Deniz, acele edeni sevmez evlat.',
          tut('liman') < 3
            ? `Limanda üç balık tut, hepsi de aynı soydan olmasın; ellerin suyu tanısın. (${tut('liman')}/3) Sonra konuşuruz.`
            : 'Üçü de aynı soydan! Deniz bir tek ses değildir evlat. Bir de başka tür tut, sonra konuşuruz.',
        ];
      },
      pre: [
        'Ellerin tuz kokuyor. Demek deniz seni kabul etti.',
        "Yakamoz Feneri'ni gemiler unuttu ama balıklar unutmadı. Her gece ışığın olduğu yere gelirler.",
        'Törenin usulünü bilirsin. Dalgalarım yaşlıdır ama hâlâ serttir!',
      ],
      win: ['Ha ha! Kürek gibi ottomonların var, akıntıya karşı bile gider!', 'Kaldır fenerini. Deniz yeniden parlasın.'],
      seal: 'Yakamoz Mührü',
      next: [
        'Bak hele... Balıklar sıçrıyor. Bayram ediyorlar.',
        'Dedemin dediğine göre kayıp fener üç taneymiş. Biri ormanda, biri tuzun ortasında.',
        'Bir de cemre vardır: ışık yanınca suya düşer. İskelenin ucuna gözün takılsın.',
      ],
      gift: [
        ['gok_yag', 1],
        ['altin_yag', 3],
        ['kabuk', 12],
      ],
      after: 'Rüzgâr kıçtan, deniz çarşaf. Ömrümün en güzel nöbeti bu.',
      again: 'Dizginledim yeni bir akıntı! Bir daha kapışalım mı?',
    }),
    shop('liman', 'hayri', 13.4, 0.4, 0.1, 'Deniz yolu, kara yolu, fark etmez! Hayri her yerde.'),
    chat('ahmet', 1.75, 17.7, 2.8, () => [
      S.olta ? 'Mantar dalar dalmaz çek, ne erken ne geç. Balık asılınca da bırak ipi, yorulsun.' : 'Oltan yok mu? Mavi çatılı dükkâna uğra, Usta seni boş çevirmez.',
      ipucu(1),
    ]),
    chat('sis', 24, -27, 2, () =>
      fl('son')
        ? ['Pelerini çıkardım, balıkçı oldum! Balıklar da sisi sevmiyormuş meğer.']
        : [
            "Ben mi? Lonca'dan ayrıldım. Burada kimse bana neden karanlıkta oturduğumu sormuyor.",
            'Deniz geceleri kendi kendine parlar, biliyor musun? Yakamoz derler. Hiç fenersiz.',
          ],
    ),
  ],
  obj: [
    lig(
      'cemresu',
      19,
      19.2,
      () => fl('f_liman'),
      () => lv(3, 14),
      [
        'İskelenin ucunda su ayağa kalkmış, sana bakıyor. İçinde küçük bir güneş yüzüyor.',
        '"İkinci cemre benim. Suya düşerim, buzları uyandırırım. Yüreğin de ılık mı, bakalım."',
      ],
      { arena: 'su_liman' },
    ),
    {
      id: 'haz1',
      x: 41,
      z: 32,
      r: 1.8,
      t: 'Kaz',
      ic: 'el',
      look: 'parilti',
      if: () => fl('q_hazine_a') && !fl('haz1'),
      do: async A => {
        set('haz1');
        A.sfx('hazine');
        await A.say(null, 'Mendireğin taşları arasından bir şişe çıktı. İçinde bir not: "Ağaçların hocası yedi taşın ortasında oturur."');
        A.give('kabuk', 5);
        A.refresh();
        A.save();
      },
    },
    bak('gemi', -13.2, 10.6, 'Bak', 'el', ['Yelkenlinin adı "Yakamoz Kızı". Güvertesinde bir martı uyukluyor.'], 1.6),
  ],
};
Object.assign(STORY, {
  o_fliman: feneri('liman'),
  o_kahve: {
    npc: [
      {
        who: 'rifki',
        x: -2.8,
        z: -2.75,
        ry: 0,
        shop: 'kahve',
        mark: () => 'akce',
        talk: async A => {
          await A.say(P.rifki, 'Çay taze, sohbet demli. Ne içersin?');
          await A.shop('kahve');
        },
      },
      {
        who: 'telli',
        x: 2.9,
        z: -0.1,
        ry: -0.3,
        mark: () => (S.fl.telli_bugun === S.gun ? null : 'konus'),
        talk: async A => {
          S.fl.telli_bugun = S.gun; // her gün yeni bir haberi olur
          await A.say(P.telli, 'Sazım var, sözüm var; gezdiğim yerden haber var.');
          A.sfx('nota' + ((r() * 4) | 0));
          await A.say(P.telli, ipucu(0));
          if ((await A.ask(['Bir tane daha!', 'Sağ ol âşık'])) === 0) {
            A.sfx('nota' + ((r() * 4) | 0));
            await A.say(P.telli, ipucu(S.olta && r() < 0.6 ? 1 : 0));
          }
        },
      },
      duel('tavlaci', -2.4, 2.75, 2.9),
    ],
    obj: [dost('simitan', -4.2, 0.2, ['Simitan tepsisini sallayıp göz kırptı.', 'Susam kokusu... Karnın guruldadı.'])],
  },
  o_balik: {
    npc: [
      {
        who: 'dursun',
        x: 0.4,
        z: -1.7,
        ry: 0.1,
        mark: () => (fl('q_pazar') ? null : enBuyuk() >= 70 ? 'yildiz' : fl('q_pazar_a') ? null : 'unlem'),
        talk: async A => {
          if (fl('q_pazar')) {
            await A.say(P.dursun, 'Duvara resmini astım: "Yetmişlik tutan usta!" Gel, bir tabak da benden.');
            await A.rest();
            return;
          }
          if (enBuyuk() >= 70) {
            await A.say(P.dursun, `${enBuyuk()} santim mi? Uy ne diyorsun! Resmini duvara asıyorum!`);
            set('q_pazar');
            A.money(500);
            A.give('baklava', 2);
            A.give('kabuk', 8);
            A.sfx('gorev');
            A.save();
            return;
          }
          await A.say(P.dursun, 'Bizde balık yenmez, balıkla sohbet edilir! Menüde mısır ekmeği, turşu, bir de laf var.');
          await A.say(P.dursun, 'Bir merakım var: şöyle yetmiş santimi geçen bir dev görsem... Tutup bana anlatır mısın?');
          if (!fl('q_pazar_a')) {
            set('q_pazar_a');
            A.quest('Yetmiş santimden büyük bir balık tut.');
            A.save();
          }
        },
      },
    ],
    obj: [],
  },
  o_olta: {
    npc: [
      {
        who: 'usta',
        x: 0,
        z: -2.45,
        ry: 0,
        mark: () => (!S.olta || (S.olta === 2 && !fl('q_usta_a')) ? 'unlem' : S.olta === 2 && (S.inv.kabuk || 0) >= 40 ? 'yildiz' : 'kabuk'),
        talk: async A => {
          if (!S.olta) {
            await A.say(P.usta, 'Limana gelip oltasız gezmek mi? Olmaz! Al bakalım, ilk olta bendendir.');
            A.olta(1);
            await A.say(P.usta, 'Suyun kenarına git, denize dön, at. Mantar dalınca çek. Gerisi sabır.');
            if (!fl('q_olta_a')) {
              await A.say(P.usta, "Çınaraltı'ndaki Can da oltaya pek meraklıdır. Üç balık tut, ona anlat; sevinir.");
              set('q_olta_a');
              A.quest("Üç balık tut, köydeki Can'a haber ver.");
            }
            A.save();
            return;
          }
          if (S.olta === 1) {
            await A.say(P.usta, "Bu olta çocuk işi. Uğurlu Olta diye bir şey vardı, eşi benzeri yok; Temel Reis'te olacaktı.");
            await A.say(P.usta, "Ak Teraslar'ın iskelesinde oturur o. Bir kardeşi daha varmış, bir iyiliğini gör, belki sana verir.");
          }
          if (S.olta === 2) {
            if (!fl('q_usta_a')) {
              await A.say(P.usta, 'Uğurlu Olta! Demek Temel sana güvendi. O zaman sana sırrımı açayım.');
              await A.say(P.usta, 'Ay ışığından misina örerim. Adı Yakamoz Oltası. Derin suyun sakinleri ancak ona gelir.');
              await A.say(P.usta, 'Kırk Sedef Kabuk getir, senin için öreyim. Balık tuttukça deniz kabuk verir.');
              set('q_usta_a');
              A.quest("Oltacı Usta'ya kırk Sedef Kabuk getir.");
            }
            if ((S.inv.kabuk || 0) >= 40 && (await A.ask(["Yakamoz Oltası'nı ör! (40 kabuk)", 'Şimdilik kalsın'])) === 0) {
              S.inv.kabuk -= 40;
              await A.say(P.usta, 'Işığı kısalım... Bir düğüm, bir düğüm daha...');
              A.sfx('isilti');
              A.olta(3);
              set('q_usta');
              await A.say(P.usta, "Tamamdır. Derinlere bir bak. Tuz Gölü'nün dibinde bir gölge varmış, derler.");
              A.save();
              return;
            }
          }
          if (S.olta === 3) await A.say(P.usta, 'Misinan ay gibi parlıyor. Benim ustam görse ağlardı.');
          if ((await A.ask(['Kabuk takası yapalım', 'Kolay gelsin'])) === 0) await A.takas();
        },
      },
    ],
    obj: [bak('oltalar', -2.9, -2.4, 'Bak', 'olta', ['Duvarda her boyda olta var. En eskisinin altında "Nuri, 7 yaş" yazıyor.'])],
  },
  o_akvaryum: {
    npc: [
      {
        who: 'selin',
        x: -2.2,
        z: 1.9,
        ry: 0.5,
        mark: () => (akvSira() >= 0 ? 'yildiz' : fl('selin') ? null : 'unlem'),
        talk: async A => {
          if (!fl('selin')) {
            await A.say(P.selin, 'Hoş geldin! Burası suyun altındaki masal evi. Balıklar burada misafir, isteyen istediği gün denize döner.');
            await A.say(P.selin, 'Senin tuttuğun türler de tanklara gelir. Kaç tür tanırsan o kadar armağan!');
            set('selin');
            A.quest("Farklı balık türleri tut, Selin'e anlat.");
            A.save();
          }
          const k = akvSira(),
            n = balikTur();
          if (k >= 0) {
            await A.say(P.selin, `Tam ${n} tür mü? İnanılmaz! Bunu defterime yazıyorum. Al, bu da senin.`);
            set('akv_' + k);
            for (const [a, b] of AKV[k][1]) A.give(a, b);
            if (k === AKV.length - 1) set('q_akv');
            if (k === 2) {
              A.hediyeYaren('nurazan', lv(-1, 15, 50), 1);
              await A.say(P.selin, 'Bir de şu var: bu Nurazan tanktan çıkıp hep senin geldiğin kapıya bakıyor. Götür onu.');
            }
            A.sfx('gorev');
            A.save();
            return;
          }
          const sn = AKV.find(([m]) => m > n);
          await A.say(P.selin, sn ? `Şu ana dek ${n} tür tuttun. ${sn[0]} olunca bir sürprizim var!` : 'Bütün suları tanıyorsun artık. Ben senden öğreniyorum.');
          if (n < 44) await A.say(P.selin, ipucu(1));
        },
      },
    ],
    obj: [
      bak(
        'tank',
        0,
        1.6,
        'İzle',
        'balik',
        () =>
          balikTur()
            ? ['Tuttuğun balıklar camın ardında yüzüyor. Biri seni görünce burnunu cama dayadı.']
            : ['Tanklar şimdilik boş, su pırıl pırıl. İlk konuğunu bekliyor.'],
        1.5,
      ),
    ],
  },
  o_han: {
    npc: [
      {
        who: 'saban',
        x: -3.6,
        z: -2.45,
        ry: 0,
        shop: 'han',
        mark: () => 'akce',
        talk: async A => {
          await A.say(P.saban, 'Yolcu hanı, yorgunun canı! Yatak mı, yemek mi?');
          const k = await A.ask(['Biraz uyuyayım', 'Yiyecek bakayım', 'Sağ ol']);
          if (k === 0) {
            await A.rest();
            await A.say(P.saban, 'Horlaman bile türkü gibi maşallah!');
          } else if (k === 1) await A.shop('han');
        },
      },
      duel('gezgin', 1.6, 2.1, 2.8),
    ],
    obj: [yat(2.4, -1.2)],
  },
  o_simit: {
    npc: [
      showQ('nazmi', 1.3, -1.6, 0, {
        f: 'q_simit',
        t: "Fırıncı Nazmi'ye bir Simitan göster.",
        ok: () => has('simitan'),
        ask: [
          'Hamur kabarıyor, fırın yanıyor ama bir şey eksik: susamın sesi!',
          'Simitan diye bir ottomon varmış, kabuğu susamlı. Onu bir görsem simitlerim masal olur!',
        ],
        wait: 'Simitan köyün doğusunda ya da limanın batı yamacında gezermiş. Kokusundan tanırsın.',
        done: ['Aman da aman! Susamı yıldız gibi! Tarifi buldum, tarifi buldum!'],
        gift: [
          ['simit', 8],
          ['borek', 3],
          ['ceviz', 1],
        ],
        after: 'Fırından yeni çıktı, sıcak sıcak!',
      }),
      {
        who: 'mico',
        x: -2.7,
        z: 2.3,
        ry: 2.9,
        if: () => fl('t_mico'),
        talk: async A => {
          await A.say(P.mico, 'Burası en sevdiğim yer. Kaptan "iki simit al" diyor, ben yolda birini yiyorum.');
          await A.shop('firin');
        },
      },
    ],
    obj: [bak('firin', -1.9, -1.5, 'Bak', 'koz', ['Taş fırının içi kıpkırmızı. Kürekle bir tepsi simit çıkıyor.'])],
  },
  o_reis: {
    npc: [],
    obj: [
      yat(-3.5, -0.6),
      {
        id: 'hazine',
        x: 0.3,
        z: 0.1,
        r: 1.8,
        t: 'Harita',
        ic: 'harita',
        do: async A => {
          if (fl('q_hazine')) {
            await A.say(null, 'Haritanın üstünde artık bir teşekkür notu var: "Hazine, onu arayanın yoludur. Piraye."');
            return;
          }
          if (!fl('q_hazine_a')) {
            await A.say(null, 'Masada yarım bir define haritası var. Kenarında Kaptan\'ın el yazısı: "Bulan alsın, ben yolu sevdim."');
            await A.say(null, 'İlk işaret: "Mendireğin ucunda, taşların en yaşlısı."');
            set('q_hazine_a');
            A.quest("Piraye Kaptan'ın define haritasını izle.");
            A.save();
          } else
            await A.say(
              null,
              !fl('haz1')
                ? 'İlk işaret: "Mendireğin ucunda, taşların en yaşlısı."'
                : !fl('haz2')
                  ? 'İkinci işaret: "Ağaçların hocası yedi taşın ortasında oturur." Fısıltı Ormanı olmalı.'
                  : 'Son işaret: "Taştan krallar nöbet tutar, hazine onların gölgesinde." Bozkırdaki dev başlar!',
            );
        },
      },
      bak('teleskop', 3.4, -1.7, 'Bak', 'goz', () => [
        fl('f_liman')
          ? 'Teleskoptan mendireğe baktın. Fenerin ışığı dalgalara basamak basamak iniyor.'
          : 'Teleskoptan mendireğe baktın. Kaptan, sönük fenerin dibinde tek başına oturuyor.',
      ]),
    ],
  },
});
const AKV = [
    [
      5,
      [
        ['altin_yag', 3],
        ['kabuk', 10],
      ],
    ],
    [
      12,
      [
        ['gok_yag', 2],
        ['ceviz', 1],
      ],
    ],
    [
      20,
      [
        ['gok_yag', 2],
        ['kabuk', 20],
      ],
    ],
    [
      32,
      [
        ['ceviz', 3],
        ['mesir', 1],
      ],
    ],
    [
      44,
      [
        ['ceviz', 5],
        ['gok_yag', 5],
        ['mesir', 2],
      ],
    ],
  ],
  akvSira = () => AKV.findIndex(([n], i) => balikTur() >= n && !fl('akv_' + i)),
  enBuyuk = () => Math.max(0, ...Object.values(S.balik || {}).map(b => b.max));
// ================================================================ Fısıltı Ormanı
const FID = [
  [-19.5, -31],
  [31, -7],
  [-24, 33.5],
];
const fidanO = (i, sp, l) => ({
  id: 'fidan' + i,
  x: FID[i][0],
  z: FID[i][1],
  r: 2.2,
  t: 'Fidan',
  ic: 'yaprak',
  look: 'parilti',
  if: () => fl('orman_giris') && !fl('fidan' + i),
  do: async A => {
    if (!fl('fidan' + i + '_s')) {
      await A.say(null, 'Bir fısıltı fidanı. Yaprakları kapanmış, üstüne sis çökmüş. İçinde biri kıpırdıyor!');
      if (!(await A.wild(evAt(sp, lv(-1, 9, 50)), lv(-1, 9, 50), { mist: 1, ai: 1, noflee: 1 }))) return;
      set('fidan' + i + '_s');
      A.save();
    }
    await A.say(null, 'Fidanın toprağı kupkuru. Kaynaktan bir kova su getirmeli, ama yolda dökmeden!');
    if (!(await A.hazirlik('kova', fidan(), { yer: FID[i], kaynak: i }))) return;
    await A.say(null, 'Şimdi ona usulca bir ninni... Halkaları yakala!');
    const k = await A.ritim(FID[i], 3, '#9fe07a');
    set('fidan' + i);
    A.ring(FID[i], '#b8f08a');
    A.sfx('isilti');
    await A.say(null, k > 2 ? 'Fidan bir anda boy verdi! Yaprakları "teşekkür ederim" diye hışırdadı.' : 'Fidan gözünü açtı ve gerindi. Uyanık!');
    await A.say(null, fidan() < 3 ? `Uyanan fidan: ${fidan()}/3` : 'Üç fidan da uyandı. Orman yeniden konuşuyor!');
    A.give(['altin_yag', 'cay', 'ceviz'][i], [2, 2, 1][i]);
    A.refresh();
    A.save();
  },
});
STORY.orman = {
  enter: async A => {
    if (!fl('orman_giris')) {
      await A.walkIn(P.mese, 1.6, -45);
      await A.say(P.mese, 'Şşş... Duyuyor musun? Hiçbir şey. İşte sorun bu.');
      await A.say(P.mese, 'Ben Meşe, bu ormanın ormancısı. Ağaçlar eskiden birbirine masal anlatırdı. Fener sönünce sustular.');
      await A.say(P.mese, 'Üç fısıltı fidanı var. Onlar uyanırsa orman da uyanır. Yaprak Ana gerisini bilir; kuzeyde, taşların arasında.');
      A.set('orman_giris');
      A.quest('Üç fısıltı fidanını uyandır, Yaprak Ana ile konuş.');
      A.refresh();
      A.save();
    }
  },
  npc: [
    duel('tuna', -7.6, -18, 0.8),
    duel('reyhan', -21, 6, 1.4),
    duel('avare', 34, -14, -1.6),
    {
      tr: 'arasO',
      x: 4.6,
      z: 12.4,
      ry: -0.6,
      if: () => fl('orman_giris') && fidan() > 0 && !fl('t_arasO'),
      pre: async A => {
        await A.say(P.aras, '{ad}! Bu ağaçların yanında kendimi karınca gibi hissediyorum.');
        await A.say(P.aras, 'Fidanlardan birini uyandırırken seni izledim. Ninni söylerken yüzün gülüyordu.');
        await A.say(P.aras, 'Neyse, duygusallık bitti! Düello!');
      },
      odul: [
        ['altin_yag', 2],
        ['cay', 1],
      ],
      post: A => A.say(P.aras, 'Tamam, sen yine öndesin. Ama ben de epey yol aldım, değil mi?'),
    },
    keeper('yaprak', [2.8, 38.4, 0.3], 'yaprak', {
      f: 'f_orman',
      ready: () => fidan() >= 3,
      get wait() {
        return [
          'Ağaçlar henüz uykuda yavrum. Ben de onlarla susuyorum.',
          `Üç fısıltı fidanını uyandır. (${fidan()}/3) Batı düzlüğünde, doğu patikasında, bir de derenin ötesinde.`,
        ];
      },
      pre: [
        'Duyuyor musun? "Hoş geldin" diyorlar. Bin yaprak, tek ağızdan.',
        'Ben Yaprak Ana. Bu ormandaki her ağacı adıyla bilirim. Seninkini de öğrendiler.',
        'Feneri uyandırmadan önce köklerini görmek isterim. Hazır mısın?',
      ],
      win: ['Köklerin derin, dalların güneşe dönük. Ne güzel büyümüşsün.', 'Kaldır ışığını yavrum. Gölgeler de dinlensin.'],
      seal: 'Fısıltı Mührü',
      next: [
        'Şimdi bir masal başladı... Seninle ilgili, dinle.',
        'Toprağa cemre düştü. Ulu çınarın dibinde bekliyor seni.',
        "Bir kayıp fener daha var: Peri Vadisi'nin güneyinde, tuzun gökyüzüne karıştığı yerde.",
      ],
      gift: [
        ['gok_yag', 2],
        ['ceviz', 1],
        ['cay', 2],
      ],
      after: 'Bir ağaca sarıl, bir şey isteme. O sana bir şey verir zaten.',
      again: 'Bahar geldi, dallarım kıpır kıpır. Bir oyun daha oynayalım mı?',
    }),
    shop('orman', 'zeynep', 6.9, -31.2, -1.3, 'Ormanın ortasında dükkân mı olur? Olur olur! Buyur.'),
  ],
  obj: [
    fidanO(0, 'lalecik'),
    fidanO(1, 'porsun'),
    fidanO(2, 'oruk'),
    lig(
      'cemretoprak',
      6.4,
      -4.4,
      () => fl('f_orman'),
      () => lv(3, 18),
      [
        'Ulu çınarın kökleri arasından toprak kabarıyor. Üstünde çiçek açan kocaman bir can doğruluyor.',
        '"Üçüncü cemre benim. Toprağa düşerim, tohumları uyandırırım. Sen neyi uyandırırsın?"',
      ],
    ),
    {
      id: 'haz2',
      x: 0,
      z: 39.6,
      r: 1.8,
      t: 'Kaz',
      ic: 'el',
      look: 'parilti',
      if: () => fl('haz1') && !fl('haz2'),
      do: async A => {
        set('haz2');
        A.sfx('hazine');
        await A.say(null, 'Taşların ortasından bakır bir kutu çıktı. Notu şöyle: "Taştan krallar nöbet tutar, hazine onların gölgesinde."');
        A.give('gok_yag', 1);
        A.refresh();
        A.save();
      },
    },
    {
      id: 'balta',
      x: 19.6,
      z: -20.4,
      r: 1.7,
      t: 'Al',
      ic: 'el',
      look: 'parilti',
      if: () => fl('q_mese_a') && !fl('balta'),
      do: async A => {
        set('balta');
        A.sfx('hazine');
        await A.say(null, 'Devrilmiş kütüğün yanında tahta saplı bir düdük buldun!');
        A.refresh();
        A.save();
      },
    },
  ],
};
Object.assign(STORY, {
  o_forman: feneri('orman'),
  o_agac: {
    npc: [],
    obj: [
      dost('puhucuk', -1.2, 1.4, ['Puhucuk bir kitabı ters tutmuş, çok ciddi okuyor.', '"Huuu" dedi Puhucuk. Galiba "sessiz ol" demek.']),
      yat(3.1, -0.4, 'Çınarın içinde uyumak... Rüyanda dallar sana ninni söyledi.'),
      bak(
        'masal',
        -1.5,
        -3,
        'Masal oku',
        'kitap',
        () =>
          [
            ['"Bir varmış, bir yokmuş... Bir tohum varmış, gölgesinden korkarmış. Büyüyünce o gölgede bir köy oturmuş."'],
            ['"Tilki ay ışığını kuyruğuna takmış. Herkes onu feneri var sanmış. O da utanmış, bir daha hiç söndürmemiş."'],
            ['"Kaplumbağa yarışa hiç girmemiş. Ama yolda herkese selam vermiş. Sonunda herkes onu beklemiş."'],
          ][(r() * 3) | 0],
      ),
    ],
  },
  o_mantar: { npc: [duel('mantarci', 1.4, 0.9, -0.4)], obj: [yat(-1.7, -0.5, 'Yastık mantar kokuyor ama şaşılacak kadar rahat.')] },
  o_kulube: {
    npc: [
      {
        who: 'mese',
        x: 0.9,
        z: 0.4,
        ry: 0.2,
        mark: () => (fl('q_mese') ? null : fl('balta') ? 'yildiz' : fl('q_mese_a') ? null : 'unlem'),
        talk: async A => {
          if (fl('q_mese')) {
            await A.say(P.mese, 'Düdüğü çalınca sincirler koşup geliyor. Akşam yemeğinde on iki kişiyiz.');
            return;
          }
          if (fl('balta')) {
            await A.say(P.mese, 'Kuş düdüğüm! Dedem oymuştu bunu. Ağaç kesmem ben, onları çağırırım.');
            set('q_mese');
            A.give('ceviz', 1);
            A.give('gok_yag', 1);
            A.money(400);
            A.sfx('gorev');
            A.save();
            return;
          }
          await A.say(P.mese, 'Ormancı dediğin ağaç kesmez, ağaç bekler. Ama kuş düdüğümü kaybettim, kimse gelmiyor artık.');
          if (!fl('q_mese_a')) {
            await A.say(P.mese, 'Kulübenin kuzeydoğusunda devrilmiş bir kütük var, en son orada oturmuştum.');
            set('q_mese_a');
            A.quest("Ormancı Meşe'nin kuş düdüğünü bul.");
            A.save();
          }
        },
      },
    ],
    obj: [yat(3.2, -0.6), dost('sincir', -1.9, 1.3, ['Sincir cebine bir fındık koydu. Sonra vazgeçip geri aldı.', 'Sincir kuyruğuyla burnunu gıdıkladı.'])],
  },
});
// ================================================================ Tuz Gölü Bozkırı
STORY.bozkir = {
  enter: async A => {
    if (!fl('bozkir_giris')) {
      await A.walkIn(P.veli, 1.6, -48);
      await A.say(P.veli, 'Selamünaleyküm yolcu! Bozkıra hoş geldin. Burada gök büyüktür, dert küçüktür.');
      await A.say(P.veli, "Lakin kervanlar yolunu bulamaz oldu. Gökayna Feneri'nin üç çanı vardı, rüzgâr dağıttı götürdü.");
      await A.say(P.veli, "Çanın biri Pehlivan'da, güreşmeden vermez. Birini Kaşif Defne buldu, bilmece sorar. Üçüncüsü tuzun kıyısında bir yerde.");
      A.set('bozkir_giris');
      A.quest("Üç kervan çanını bul, Yörük Elvan'a götür.");
      A.refresh();
      A.save();
    }
  },
  npc: [
    duel('pehlivan', -21.5, 25, 0.8, {
      mark: () => (fl('can0') ? null : fl('t_pehlivan') ? 'yildiz' : 'duel'),
      after: async A => {
        if (!fl('can0')) {
          await A.say({ n: 'Koca Pehlivan', m: 'pehlivan', pt: 0.7 }, 'Söz sözdür, çan senindir. Ama yıllardır sustu; tokmağını bir uyandır bakalım.');
          if (!(await A.hazirlik('can', can()))) return;
          set('can0');
          await A.say({ n: 'Koca Pehlivan', m: 'pehlivan', pt: 0.7 }, 'Al kervan çanını, omzunda değil yüreğinde taşı.');
          A.sfx('hazine');
          A.refresh();
          A.save();
          return;
        }
        await A.say({ n: 'Koca Pehlivan', m: 'pehlivan', pt: 0.7 }, 'Er meydanında yenen de yenilen de kazanır. Çünkü ikisi de meydana çıkmıştır.');
      },
      post: async A => {
        await A.say(
          { n: 'Koca Pehlivan', m: 'pehlivan', pt: 0.7 },
          'Maşallah! Sırtım ilk kez toprak gördü. Çan senindir; yıllardır sustu, tokmağını uyandır da sesini duyalım!',
        );
        if (!(await A.hazirlik('can', can()))) return;
        set('can0');
        await A.say({ n: 'Koca Pehlivan', m: 'pehlivan', pt: 0.7 }, 'İşte bu ses! Helal olsun!');
        A.sfx('hazine');
        await A.say(null, `Kervan çanı buldun! (${can()}/3)`);
        A.refresh();
      },
    }),
    duel('coban', -5.5, -2, 1.2),
    duel('ciritci', 10.5, -20, -2.2),
    keeper('elvan', [5.2, 38.6, 0.2], 'elvan', {
      f: 'f_bozkir',
      ready: () => can() >= 3,
      get wait() {
        return [
          'Rüzgâr esiyor ama çan sesi gelmiyor. Çan çalmazsa kervan durur.',
          `Üç çanı da bul. (${can()}/3) Pehlivan yörük çadırlarında, Kaşif taş başların yanında, sonuncusu tuzun kıyısında.`,
        ];
      },
      pre: [
        'Bu ses... Üç çan bir arada! Atalarım kıpırdandı şimdi.',
        'Ben Elvan. Yurdum sırtımda, yolum yıldızda. Bu feneri bekleyen son yörüğüm.',
        'Bozkırda söz atla yarışır. Seninkini görelim!',
      ],
      win: ['Rüzgârı geçtin! Dedem olsa sana bir at bağışlardı.', 'Kaldır ışığını. Yer ile gök yeniden kavuşsun!'],
      seal: 'Gökayna Mührü',
      next: [
        'Bak aşağıya... Fener iki kere yanıyor. Bir gökte, bir gölde.',
        'Taştan başların arasında biri uyandı diyorlar. Yalnız ona gitmeden önce köydeki son feneri yakmış ol.',
        'Kervan yola çıkıyor. Adını da türküye kattık.',
      ],
      gift: [
        ['gok_yag', 3],
        ['ceviz', 1],
        ['mesir', 1],
      ],
      after: 'Nereye gidersen git, yurdun gökyüzü olsun.',
      again: 'Atlar huysuz, belli ki yarış istiyorlar. Bir tur daha?',
    }),
    shop('bozkir', 'hayri', 7.2, -33.2, -1.2, 'Tuz ucuz, su pahalı! Şaka şaka, buyur bak.'),
    chat(
      'veli',
      -14,
      5.5,
      1.8,
      () => [fl('f_bozkir') ? 'Çanlar çalıyor, koyunlar bile oynayarak yürüyor.' : 'Sürüyü yıldıza bakarak güderim. Yıldız yoksa koyuna sorarım.', ipucu(0)],
      { if: () => fl('bozkir_giris') },
    ),
  ],
  obj: [
    {
      id: 'can2',
      x: 17.3,
      z: 21,
      r: 2,
      t: 'Bak',
      ic: 'el',
      look: 'parilti',
      if: () => fl('bozkir_giris') && !fl('can2'),
      do: async A => {
        if (!fl('can2_s')) {
          await A.say(null, 'Tuz kristallerinin arasında bir çan parlıyor. Uzanınca kristaller kıpırdadı!');
          if (!(await A.wild(evAt('tuzcuk', lv(0, 18, 52)), lv(0, 18, 52), { mist: 1, ai: 2, noflee: 1 }))) return;
          set('can2_s');
          A.save();
        }
        await A.say(null, 'Çanın içi tuz dolmuş, sesi çıkmıyor. Tokmağını doğru anda vurursan tuz dökülür.');
        if (await A.hazirlik('can', can())) {
          set('can2');
          A.sfx('hazine');
          await A.say(null, `Kervan çanı buldun! (${can()}/3)`);
          A.refresh();
          A.save();
        }
      },
    },
    {
      id: 'haz3',
      x: 38,
      z: -45.6,
      r: 1.9,
      t: 'Kaz',
      ic: 'el',
      look: 'parilti',
      if: () => fl('haz2') && !fl('haz3'),
      do: async A => {
        set('haz3');
        set('q_hazine');
        A.sfx('hazine');
        await A.say(null, 'Taş kralın gölgesinden kocaman bir sandık çıktı. Kapağı... göz kırptı!');
        A.hediyeYaren('sandukkan', lv(0, 20, 52), 1);
        await A.say(null, 'Meğer hazine bir ottomonmuş! Sandukkan peşine takıldı. İçinden de bir avuç armağan döküldü.');
        A.give('ceviz', 3);
        A.give('gok_yag', 2);
        A.money(1500);
        A.refresh();
        A.save();
      },
    },
    lig(
      'nemrutan',
      37.4,
      -38.2,
      () => fl('f_bozkir') && fl('son'),
      () => lv(4, 46, 58),
      ['Taş başlardan biri gözlerini açtı. Toprak titriyor.', '"Bin yıl güneşin doğuşunu bekledim. Sen de bekler misin, yoksa getirir misin?"'],
    ),
  ],
};
const SORU = [
  ['Taş başların en büyüğü sabahları nereye bakar?', ['Güneşin doğduğu yere', "Tuz Gölü'ne", 'Birbirlerine'], 0],
  ['Kervansaraylar arasında ne kadar yol olurdu?', ['Bir haftalık', 'Bir günlük', 'Bir saatlik'], 1],
  ['Üç cemre sırasıyla nereye düşer?', ['Toprağa, suya, havaya', 'Suya, havaya, toprağa', 'Havaya, suya, toprağa'], 2],
];
Object.assign(STORY, {
  o_fbozkir: feneri('bozkir'),
  o_kervan: {
    npc: [
      {
        who: 'kervan',
        x: 5.2,
        z: 0.5,
        ry: -0.7,
        shop: 'bozkir',
        mark: () => 'akce',
        talk: async A => {
          await A.say(P.kervan, 'İpek mi, baharat mı, bir gece uyku mu? Kervansarayda üç gün kalmak bedavadır, töre böyle.');
          const k = await A.ask(['Dinleneyim', 'Mallara bakayım', 'Hayırlı işler']);
          if (k === 0) {
            await A.rest();
            await A.say(P.kervan, 'Develer bile seninle esnedi.');
          } else if (k === 1) await A.shop('bozkir');
        },
      },
      duel('kervanci', -2.6, 2.9, 0.6),
    ],
    obj: [
      bak('havuz', 0, 1.9, 'Bak', 'su', ['Avlunun ortasındaki havuza bin yıldır yolcular dilek tutup su içmiş.', 'Sen de bir dilek tuttun. Söyleme, olmaz sonra.'], 1.5),
      dost('devecan', 2.6, 3.1, ['Devecan geviş getirirken bir hikâye anlatıyor gibi. Uzun bir hikâye.', 'Devecan başını omzuna koydu. Ağır ama tatlı.']),
    ],
  },
  o_cadir: {
    npc: [
      hediye(
        'dondu',
        0,
        1.3,
        0.1,
        'g_cadir',
        ['Çadıra eğilerek girilir, gönülden çıkılmaz. Hoş geldin kuzum.', 'Al, yayık ayranı. Bir de kendi dokuduğum torbaya ceviz koydum.'],
        [
          ['ayran', 5],
          ['ceviz', 1],
        ],
        ['Kıl çadır yağmurda sıkışır, güneşte açılır. İnsan da öyle olmalı.', 'Biraz uzan istersen, yol yorgunusundur.'],
      ),
    ],
    obj: [
      yat(-2, -1.4, 'Keçe yastık, uzaktan çan sesi... Mis gibi uyudun.'),
      dost('tiftik', 2.2, 1.9, ['Tiftik bulut gibi yumuşak. Elin içinde kayboldu.', 'Tiftik "mee" dedi ve sana yaslandı.']),
    ],
  },
  o_kazi: {
    npc: [
      {
        who: 'defne',
        x: 0.4,
        z: -0.5,
        ry: 0.1,
        mark: () => (fl('bozkir_giris') && !fl('can1') ? 'unlem' : null),
        talk: async A => {
          if (fl('can1')) {
            await A.say(P.defne, 'Şu kırık parçaları birleştiriyorum. Bir yüz çıkıyor... Sana benziyor!');
            return;
          }
          await A.say(P.defne, 'Toprağın altında bir kütüphane var, sayfaları taştan. Ben Defne, kazı başkanıyım.');
          await A.say(P.defne, 'Kervan çanı mı? Buldum, evet. Ama tarihe saygı duyana veririm. Üç sorum var!');
          for (const [q, o, d] of SORU) {
            await A.say(P.defne, q);
            if ((await A.ask(o)) !== d) {
              A.sfx('hayir');
              await A.say(P.defne, 'Yok, öyle değil. Biraz gez, dinle, sonra yine dene.');
              return;
            }
            A.sfx('iyi');
          }
          await A.say(P.defne, 'Üçte üç! Şimdi çanı toprağın uykusundan uyandıralım, tokmağı sen vur.');
          if (!(await A.hazirlik('can', can()))) {
            await A.say(P.defne, 'Olsun, acelesi yok. Hazır olunca yine gel.');
            return;
          }
          set('can1');
          A.sfx('hazine');
          await A.say(P.defne, 'Bin yıl sonra ilk ses! Çan senindir. Bir gün benimle kazıya da gel.');
          await A.say(null, `Kervan çanı buldun! (${can()}/3)`);
          A.refresh();
          A.save();
        },
      },
    ],
    obj: [
      bak('kitabe', -2, -0.5, 'Oku', 'kitap', [
        'Tablette çivi yazısı var. Yanına çevirisi iliştirilmiş:',
        '"Bugün hava güzeldi. Ottomonumla yürüdüm. Yazmaya değer başka bir şey olmadı."',
        '"Not: Üç cemre, önce havaya, sonra suya, en son toprağa düştü."',
      ]),
    ],
  },
});
// ================================================================ Eski diyarların evleri
Object.assign(STORY, {
  o_nine: {
    npc: [],
    obj: [
      yat(3.3, -0.7),
      dost('tekirnaz', 1.9, 2.2, [
        'Tekirnaz mırıldadı, sonra sırtını dönüp uyudu. Demek ki seni sevdi.',
        'Tekirnaz patisini çorbaya uzattı. Göz göze geldiniz. Vazgeçti.',
      ]),
      {
        id: 'corba',
        x: -2.4,
        z: -1.9,
        r: 1.7,
        t: 'Çorba iç',
        ic: 'can',
        do: async A => {
          await A.rest();
          await A.say(null, 'Sıcacık tarhana! İçin ısındı, ottomonların da tabağı yaladı.');
        },
      },
    ],
  },
  o_ece: {
    npc: [
      hediye(
        'meryem',
        0.6,
        1.9,
        0.5,
        'g_ece',
        ['Ah, sen {ad} olmalısın! Ece ile Can senden başka şey konuşmuyor.', 'Yolda acıkırsın. Al şunları, itiraz istemem.'],
        [
          ['simit', 4],
          ['borek', 1],
        ],
        () => [
          S.olta ? 'Can sana dedesinin oltasını verdi ha? O oltaya kimseyi dokundurmazdı.' : 'Can yine göletin iskelesinde. Elinde olta, aklında balık.',
          'Ece de büyüyünce fenerci olacakmış. Gözünü senden ayırmıyor.',
        ],
      ),
    ],
    obj: [
      yat(-1.75, -0.6, 'Yatak biraz kısa ama rahat.'),
      bak(
        'defter',
        1.7,
        0.4,
        'Bak',
        'kitap',
        ['Can\'ın balık defteri: "Karidik tutunca hemen bırak, çünkü kıskacı gıdıklıyor."', '"Not: Balıklar yalnız suda yaşar. Dün birini cebime koydum, çok kızdı."'],
        1.8,
      ),
    ],
  },
  o_bakim: {
    npc: [
      {
        who: 'nergis',
        x: -2.6,
        z: -2.65,
        ry: 0,
        mark: () => 'can',
        talk: async A => {
          await A.say(
            P.nergis,
            S.box.length
              ? 'Hoş geldin! Ottomonların burada mışıl mışıl. Seni görünce kuyruklar sallandı.'
              : 'Hoş geldin! Takımın dolunca yeni ottomonlarına burada bakarım.',
          );
          const k = await A.ask(['Takımımı düzenleyeyim', 'Ottomonlarıma bakar mısın?', 'Görüşürüz']);
          if (k === 0) await A.bahce();
          else if (k === 1) {
            await A.rest();
            await A.say(P.nergis, 'Hepsi pırıl pırıl! Tırnaklarını da kestim.');
          }
        },
      },
    ],
    obj: [],
  },
  o_dede: {
    npc: [],
    obj: [
      dost('kandilik', 2, 1.8, ['Kandilik göz kırptı, içindeki alev de kırptı.', 'Kandilik raftaki fenerlere bakıp iç çekti.']),
      {
        id: 'harita10',
        x: 0.2,
        z: 0.3,
        r: 1.9,
        t: 'Eski harita',
        ic: 'harita',
        do: async A => {
          await A.say(null, "Nuri Dede'nin sararmış haritası. Yedi fener işaretli... Ama üç yerde daha, silik birer yıldız var.");
          await A.say(
            null,
            'Güneyde deniz kıyısı, ovanın altında bir orman, vadinin altında bembeyaz bir göl. Altında bir not: "Kayıp fenerler. Çok geç kaldım, belki sen..."',
          );
          if (!fl('harita10')) {
            set('harita10');
            A.quest('Üç kayıp feneri bul: liman, orman ve bozkır.');
            A.save();
          }
        },
      },
      bak(
        'raflar',
        0,
        -2.5,
        'Bak',
        'fener',
        () => {
          const n = ['f_ova', 'f_teras', 'f_vadi', 'f_magara', 'f_doruk', 'f_kale', 'son', ...KAYIP].filter(fl).length;
          return [
            `Rafta on küçük fener duruyor. ${n ? n + ' tanesi yanıyor.' : 'Hepsi sönük.'}`,
            n >= 10 ? 'On fenerin onu da yanıyor. Oda gündüz gibi!' : 'Sen bir feneri yaktıkça, buradaki kardeşi de uyanıyor.',
          ];
        },
        2.2,
      ),
      bak('kure', 3.4, -2, 'Çevir', 'harita', ['Küreyi çevirdin. Parmağın denizin ortasında durdu. "Burada ejderha var" yazıyor, yanına da gülen bir yüz çizilmiş.']),
    ],
  },
  o_marangoz: {
    npc: [
      showQ('rustem', -0.2, -1.4, 0.1, {
        f: 'q_marangoz',
        t: "Marangoz Rüstem'e bir Kunduzan göster.",
        ok: () => has('kunduzan'),
        ask: [
          'Tahtanın iyisini ben bilirim sanırdım. Meğer bir ustası daha varmış!',
          "Fısıltı Ormanı'nda Kunduzan diye bir ottomon, dişiyle dolap yaparmış. Bir görsem, çırağı olurum!",
        ],
        wait: 'Kunduzan ormandaki derenin kıyısında gezermiş. Orman, ovanın güney kapısından gidilir.',
        done: ['Şu işçiliğe bak! Çivi yok, tutkal yok! Usta, elini öpeyim!'],
        gift: [
          ['ceviz', 2],
          ['altin_yag', 3],
        ],
        money: 500,
        after: 'Yeni tabureyi Kunduzan usulü yaptım. Sallanıyor ama gururla!',
      }),
    ],
    obj: [],
  },
  o_fkoy: feneri('koy', [bak('pencere', 0, 2.2, 'Bak', 'goz', ['Pencereden bütün köy görünüyor. Herkesin ışığı yanıyor.'], 1.4)]),
  o_ciftlik: {
    npc: [
      showQ('emine', -0.6, 0.9, 0.4, {
        f: 'q_ciftlik',
        t: "Çiftçi Emine'ye bir Civcan ya da Horozan göster.",
        ok: () => has('civcan') || has('horozan'),
        ask: [
          'Rıza dışarıda sürüyü gözler, ben evi. Ama bizi uyandıracak horoz kalmadı!',
          "Batıdaki çayırda Civcan'lar varmış. Bir tane göster, sesini öğreneyim de saati onunla kurayım.",
        ],
        wait: 'Civcan sarı, yuvarlak, gürültücü. Kaçırman imkânsız!',
        done: ['Üüü-ürüüü! İşte bu! Sabah oldu mu şimdi, akşam mı?'],
        gift: [
          ['borek', 4],
          ['ayran', 3],
          ['altin_yag', 2],
        ],
        after: 'Sütü sağdım, yoğurdu mayaladım. Otur, bir kaşık al.',
      }),
    ],
    obj: [dost('kemircik', 2.6, 2.4, ['Kemircik yanaklarını buğdayla doldurmuş. Konuşamıyor.', 'Kemircik bir peynir parçasını sana uzattı, sonra kendi yedi.'])],
  },
  o_degirmen: {
    npc: [
      hediye(
        'hamza',
        0.6,
        0.9,
        0,
        'g_degirmen',
        ['Taş dönüyor, un akıyor! Bunu sana borçluyuz evlat.', 'Al, ilk undan börek yaptık. Sıcakken ye.'],
        [
          ['borek', 3],
          ['simit', 4],
          ['cay', 1],
        ],
        ['Değirmenin sesi var ya, uyku ilacıdır. Durunca uyanırsın.'],
      ),
    ],
    obj: [bak('tas', 0, -1.4, 'Bak', 'yel', ['Koca değirmen taşı ağır ağır dönüyor. Un, kar gibi yağıyor.'])],
  },
  o_fova: feneri('ova'),
  o_sifa: {
    npc: [
      {
        who: 'guler',
        x: -2.2,
        z: -1.6,
        ry: 0.4,
        shop: 'sifa',
        mark: () => 'akce',
        talk: async A => {
          await A.say(P.guler, "Şifa Evi'ne hoş geldin. Su sıcak, havlu temiz, dert yasak!");
          if ((await A.ask(['İlaçlara bakayım', 'Sağ ol'])) === 0) await A.shop('sifa');
        },
      },
    ],
    obj: [
      {
        id: 'havuz',
        x: 1.2,
        z: 0.4,
        r: 1.9,
        t: 'Yıkan',
        ic: 'su',
        do: async A => {
          await A.rest();
          await A.say(null, 'Mavi suya ayaklarını soktun. Ottomonların köpükten sakal yaptı. Hepiniz pamuk gibi oldunuz.');
        },
      },
    ],
  },
  o_fteras: feneri('teras'),
  o_comlek: {
    npc: [
      {
        who: 'galip',
        x: 1.3,
        z: 0.4,
        ry: -0.6,
        mark: () => (fl('q_comlek') ? null : 'unlem'),
        talk: async A => {
          await A.say(
            P.galip,
            fl('q_comlek') ? 'Senin çömleğin rafın en üstünde. Görenler "bunu hangi usta yaptı" diyor.' : 'Çamur sabırdır, çark zamandır. Bir çömlek yapmak ister misin?',
          );
          if ((await A.ask(['Çarkın başına geçeyim', 'Sonra'])) !== 0) return;
          const k = await A.ritim([0.1, -0.9], 4, '#e0a070');
          if (k >= 3) {
            await A.say(P.galip, k === 4 ? 'Kusursuz! Kırk yıllık usta elinden çıkmış gibi!' : 'Güzel oldu! Azıcık yamuk ama karakterli.');
            if (!fl('q_comlek')) {
              set('q_comlek');
              A.hediyeYaren('testicik', lv(-3, 12, 40), 0);
              await A.say(P.galip, 'Bak, çömleğin kıpırdıyor! İçinden bir Testicik çıktı. Demek onu sen uyandırdın, senindir artık.');
              A.sfx('gorev');
            } else A.money(60);
            A.save();
          } else await A.say(P.galip, 'Çamur elinden kaçtı. Olsun, çamur affeder. Bir daha dene.');
        },
      },
    ],
    obj: [],
  },
  o_hali: {
    npc: [
      {
        who: 'fadime',
        x: 0,
        z: -0.9,
        ry: 0,
        shop: 'hali',
        mark: () => 'akce',
        talk: async A => {
          await A.say(P.fadime, 'Her kilimde bir mektup saklıdır yavrum. Şu elibelinde, "evimizi özledik" diyor.');
          await A.say(P.fadime, 'Yağı ipekten süzerim, ışığı uzun gider. Bakmak ister misin?');
          if ((await A.ask(['Bakayım', 'Kolay gelsin'])) === 0) await A.shop('hali');
        },
      },
    ],
    obj: [dost('kilimbaga', 2, 2, ["Kilimbaga'nın sırtındaki desen az önce değişti, yemin edebilirsin.", 'Kilimbaga başını içeri çekti, sonra "ce" yaptı.'])],
  },
  o_balon: {
    npc: [
      {
        who: 'cihan',
        x: -0.7,
        z: 0.7,
        ry: 0.2,
        mark: () => (fl('g_balon') ? null : 'unlem'),
        talk: async A => {
          if (!fl('g_balon')) {
            await A.say(P.cihan, 'Uçmak için tüy gerekmez, sıcak bir yürek yeter. Bir de iyi dikilmiş bez!');
            await A.say(P.cihan, 'Balonum seni gördüğün her diyara götürür. Yolcu ilk biniş hediyesini de alsın!');
            set('g_balon');
            A.give('altin_yag', 2);
            A.save();
          }
          await A.say(P.cihan, 'Rüzgâr uygun. Uçalım mı?');
          await A.balon();
        },
      },
    ],
    obj: [],
  },
  o_fvadi: feneri('vadi'),
  o_fmagara: {
    npc: [],
    obj: [
      kitap('magara', 2.7, 1.1),
      {
        id: 'teleskop',
        x: -1.5,
        z: -1.3,
        r: 1.8,
        t: 'Bak',
        ic: 'yildiz',
        do: async A => {
          A.sfx('isilti');
          await A.say(
            null,
            ["Yerin altından yıldızlara bakıyorsun. Biri göz kırptı. Belki de Evrencik'tir.", 'Teleskopun ucunda bir takımyıldız: tıpkı ottomonuna benziyor.'][
              (r() * 2) | 0
            ],
          );
        },
      },
    ],
  },
  o_iglo: {
    npc: [],
    obj: [
      yat(-1.8, 0.1, 'Kar evin içi şaşırtıcı biçimde sıcak. Mışıl mışıl uyudun.'),
      dost('kartopik', 1.1, 1.6, ['Kartopik sobaya yaklaştı, biraz eridi, geri kaçtı.', 'Kartopik sana kartopu uzattı. Kendisiymiş.']),
    ],
  },
  o_iglo2: {
    npc: [
      hediye(
        'bora',
        0.6,
        0.9,
        0,
        'g_bora',
        [
          'Otur otur, buz soğuk ama çay sıcak. Ben Bora, delikten balık tutarım.',
          'Batıdaki donmuş gölde bir deliğim var. Oltanı oradan sarkıt, yıldız gibi balıklar çıkar.',
        ],
        [
          ['kabuk', 8],
          ['cay', 1],
        ],
        () => ['Buzun altında deniz var, denizin altında gökyüzü. Bir gün anlarsın.', S.olta ? ipucu(1) : "Oltan yoksa köydeki Can'a sor, dedesininki duruyordur."],
      ),
    ],
    obj: [],
  },
  o_fdoruk: feneri('doruk'),
  o_saray: {
    npc: [
      chat('golge', 1.8, 2.4, -0.5, () => [
        'Artık muhafız değilim, misafir ağırlıyorum. Çok daha güzel.',
        'Hanımım bu masada masal yazardı. Şimdi her akşam birini bitiriyor.',
      ]),
    ],
    obj: [
      kitap('kale', -2.4, -3.6),
      yat(4.6, -1.6, "Gece Sarayı'nda, mor perdelerin altında rüyasız bir uyku."),
      bak('sofra', 0, 0.8, 'Otur', 'konus', ['Sofrada dört bardak var. Kurum, İs ve Duman her akşam çaya geliyormuş.'], 1.6),
    ],
  },
});
/** odalardaki sandıklar */
export const SANDIK = {
  o_fkoy: [[-2, 2.6]],
  o_fova: [[-2, 2.6]],
  o_fteras: [[-2, 2.6]],
  o_fvadi: [[-2, 2.6]],
  o_fmagara: [[-1.4, 3]],
  o_fdoruk: [[-2, 2.6]],
  o_fliman: [[-2, 2.6]],
  o_forman: [[-2, 2.6]],
  o_fbozkir: [[-2, 2.6]],
  o_saray: [
    [-4.9, 2.7],
    [3.9, 3.2],
  ],
  o_reis: [[2.6, 2.3]],
  o_kervan: [[-5.6, 2.9]],
  o_agac: [[0.9, 3.1]],
  o_marangoz: [[2.4, 2.1]],
};
// ================================================================ eski kişilere ekler
STORY.koy.npc.push({
  who: 'can',
  x: -13.6,
  z: -11.6,
  ry: 2.4,
  if: () => fl('starter'),
  mark: () => (!fl('t_aras0') || fl('q_olta') ? null : !S.olta ? 'unlem' : (S.n.tut || 0) >= 3 ? 'yildiz' : null),
  talk: async A => {
    if (!fl('t_aras0')) {
      await A.say(P.can, 'Şşş, balıkları ürkütme! Nuri Dede seni bekliyormuş, sonra yine gel.');
      return;
    }
    if (!S.olta) {
      await A.say(P.can, 'Bak, göletin içinde ottomonlar yüzüyor! Balıklar karaya çıkmaz, onlarla dost olmanın tek yolu olta.');
      await A.say(P.can, 'Dedemin eski oltası var. Ben kendiminkini yaptım, bu sende dursun. İncitmiyor, yalnızca "gel, konuşalım" diyor.');
      A.olta(1);
      await A.say(P.can, 'Suya dön, "Olta At"a dokun. Mantar dibe dalınca hemen bir daha dokun!');
      await A.say(P.can, 'Sonra basılı tut, çek. Balık asılınca bırak, yoksa misina kopar. Üç tane tut da gel!');
      if (!fl('q_olta_a')) {
        set('q_olta_a');
        A.quest("Üç balık tut, Can'a haber ver.");
      }
      A.save();
      return;
    }
    if (!fl('q_olta')) {
      if ((S.n.tut || 0) >= 3) {
        await A.say(P.can, 'Üç balık mı? Ben ilkini bir haftada tutmuştum!');
        await A.say(P.can, 'Güneydeki yoldan gidersen Yakamoz Limanı var. Orada deniz kadar kocaman balıklar yüzer!');
        set('q_olta');
        A.give('kabuk', 6);
        A.give('altin_yag', 2);
        A.sfx('gorev');
        A.save();
      } else await A.say(P.can, `Şimdilik ${S.n.tut || 0} balık tuttun. Çubuk yeşildeyken çekersen daha çabuk gelir.`);
      return;
    }
    await A.say(P.can, ipucu(1));
  },
});
STORY.teras.obj.push(
  lig(
    'cemreyel',
    8.4,
    -32,
    () => kayip() >= 3,
    () => lv(3, 22),
    [
      'Beyaz havuzların üstünde rüzgâr bir beden olmuş. Kanatlarında badem çiçekleri dönüyor.',
      '"Birinci cemre benim. Havaya düşerim, kuşları uyandırırım. Üç kayıp feneri yakan sen misin?"',
    ],
  ),
);
{
  const t = STORY.teras.npc.find(n => n.tr === 'temel'),
    eski = t.after;
  t.after = async A => {
    if (fl('q_temel') && S.olta !== 2 && S.olta !== 3) {
      await A.say(P.temel, 'Uy, dur hele! Oltamın bir de kardeşi vardı. Bende iki, sende yok; olmaz böyle.');
      A.olta(2);
      await A.say(P.temel, 'Uğurlu Olta derler. Balık daha çabuk gelir, büyüğü de kaçmaz. Hayrını gör!');
      A.save();
      return;
    }
    await eski(A);
    if (fl('q_temel') && (S.olta || 0) < 2) {
      await A.say(P.temel, "Bir de şu: Uğurlu Olta'nın kardeşi. Sana layık!");
      A.olta(2);
      A.save();
    }
  };
}
// ================================================================ yan görev defteri
SIDE.push(
  {
    f: 'f_liman',
    n: 'Kayıp fener: Yakamoz',
    get t() {
      return !limanTamam()
        ? tut('liman') < 3
          ? `Limanda en az iki ayrı türden üç balık tut. (${tut('liman')}/3)`
          : 'Limanda başka türden bir balık daha tut.'
        : 'Mendireğin ucundaki Piraye Kaptan ile konuş.';
    },
    open: () => fl('liman_giris'),
  },
  {
    f: 'f_orman',
    n: 'Kayıp fener: Fısıltı',
    get t() {
      return fidan() < 3 ? `Fısıltı fidanlarını uyandır. (${fidan()}/3)` : 'Taşların arasındaki Yaprak Ana ile konuş.';
    },
    open: () => fl('orman_giris'),
  },
  {
    f: 'f_bozkir',
    n: 'Kayıp fener: Gökayna',
    get t() {
      return can() < 3 ? `Kervan çanlarını bul. (${can()}/3) Pehlivan, Kaşif Defne ve tuzun kıyısı.` : 'Kuzeydeki Yörük Elvan ile konuş.';
    },
    open: () => fl('bozkir_giris'),
  },
  { f: 'q_olta', n: 'İlk olta', t: "Üç balık tut, göletteki Can'a haber ver." },
  {
    f: 'q_usta',
    n: 'Ay ışığından misina',
    get t() {
      return `Oltacı Usta'ya kırk Sedef Kabuk getir. (${S.inv.kabuk || 0}/40)`;
    },
  },
  {
    f: 'q_akv',
    n: 'Yakamoz Akvaryumu',
    get t() {
      return `Farklı balık türleri tut. (${balikTur()}/44)`;
    },
    open: () => fl('selin'),
  },
  {
    f: 'q_pazar',
    n: 'Yetmişlik',
    get t() {
      return `Yetmiş santimden büyük bir balık tut. (En büyüğü: ${enBuyuk()} cm)`;
    },
  },
  {
    f: 'q_hazine',
    n: "Piraye Kaptan'ın haritası",
    get t() {
      return !fl('haz1')
        ? 'Mendireğin ucunda, taşların en yaşlısı.'
        : !fl('haz2')
          ? 'Ağaçların hocası yedi taşın ortasında oturur.'
          : 'Taştan krallar nöbet tutar, hazine onların gölgesinde.';
    },
  },
  {
    f: 'q_kitap',
    n: 'Fener defterleri',
    get t() {
      return `Fener odalarındaki sayfaları oku. (${kitapN()}/${KITAP.length})`;
    },
  },
  { f: 'q_simit', n: 'Susamın sesi', t: "Fırıncı Nazmi'ye bir Simitan göster." },
  { f: 'q_mese', n: 'Kuş düdüğü', t: "Ormancı Meşe'nin düdüğü kulübenin kuzeydoğusundaki kütüğün yanında." },
  { f: 'q_marangoz', n: 'Dişli usta', t: "Marangoz Rüstem'e bir Kunduzan göster." },
  { f: 'q_ciftlik', n: 'Çiftliğin saati', t: "Çiftçi Emine'ye bir Civcan ya da Horozan göster." },
);
/** kayıp fenerlerin sıradaki adımı: { t, z, x, y, k } (henüz gidilmediyse diyarın girişi) */
export const KAYIPLAR = {
  f_liman: {
    n: 'Yakamoz',
    z: 'liman',
    ilk: "Çınaraltı'nın güneyindeki limanda kayıp bir fener var.",
    adim: () =>
      !S.olta && tut('liman') < 3
        ? { t: "Limandaki Oltacı Usta'dan bir olta al.", z: 'o_olta', x: 0, y: -2.45 }
        : !limanTamam()
          ? {
              t: tut('liman') < 3 ? 'İskeleden iki ayrı türden üç balık tut.' : 'İskeleden başka türden bir balık tut.',
              x: 5,
              y: 15,
              r: 4.4,
              k: [Math.min(tut('liman'), 3), 3],
            }
          : { t: 'Mendireğin ucundaki Piraye Kaptan ile konuş.', x: 38.8, y: 32.2 },
  },
  f_orman: {
    n: 'Fısıltı',
    z: 'orman',
    ilk: 'Ovanın güneyindeki ormanda kayıp bir fener var.',
    adim: () => {
      const i = [0, 1, 2].find(i => !fl('fidan' + i));
      return i === undefined
        ? { t: 'Taşların arasındaki Yaprak Ana ile konuş.', x: 2.8, y: 38.4 }
        : { t: 'Uykudaki fısıltı fidanlarını uyandır.', x: FID[i][0], y: FID[i][1], k: [fidan(), 3] };
    },
  },
  f_bozkir: {
    n: 'Gökayna',
    z: 'bozkir',
    ilk: 'Vadinin güneyindeki bozkırda kayıp bir fener var.',
    adim: () => {
      const k = [can(), 3];
      return !fl('can1')
        ? { t: "Kaşif Defne'nin bilmecesini çöz, kervan çanını al.", z: 'o_kazi', x: 0.4, y: -0.5, k }
        : !fl('can0')
          ? { t: fl('t_pehlivan') ? 'Koca Pehlivan ile konuş, kervan çanını al.' : 'Koca Pehlivan ile düello yap, kervan çanını kazan.', x: -21.5, y: 25, k }
          : !fl('can2')
            ? { t: 'Tuzun kıyısındaki parıltıya bak, son çanı al.', x: 17.3, y: 21, k }
            : { t: 'Kuzeydeki Yörük Elvan ile konuş.', x: 5.2, y: 38.6 };
    },
  },
};
export const kayipAdim = f => {
  const K = KAYIPLAR[f];
  return fl(K.z + '_giris') ? { z: K.z, ...K.adim() } : { t: K.ilk, z: K.z, x: 0, y: 0 };
};
/** ana hikâye bitince gösterilecek hedefler */
export function sonra() {
  const f = KAYIP.find(k => !fl(k) && fl(KAYIPLAR[k].z + '_giris')) || KAYIP.find(k => !fl(k));
  return f ? { ...kayipAdim(f), s: `Kayıp Fenerler · ${kayip() + 1}. fener` } : null;
}
export const EFSANE = [
  ['anka', "Sis Kalesi'nin avlusu gün doğumu gibi aydınlık.", 'kale', 0, -17],
  ['cemresu', "Yakamoz Limanı'nın iskelesinde suya cemre düştü.", 'liman', 19, 19.2],
  ['cemretoprak', 'Ulu çınarın dibinde toprağa cemre düştü.', 'orman', 6.4, -4.4],
  ['cemreyel', "Ak Teraslar'da havaya cemre düştü.", 'teras', 8.4, -32],
  ['nemrutan', 'Bozkırdaki taş krallardan biri gözünü açtı.', 'bozkir', 37.4, -38.2],
];
ekle({ sonra, efsane: EFSANE });
