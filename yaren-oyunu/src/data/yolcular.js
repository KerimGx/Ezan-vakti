// Şehirler arası yolların insanları: yolcular, satıcılar, düellocular ve ufak hikâyeler (1.2)
import { fl, S, avgLv } from '../game/state.js';
import { ZONES } from '../world/zones.js';
import { STORY, P, chat, duel, shop } from './story.js';
import { TR } from './trainers.js';
import { evAt } from './yasam.js';
const r = Math.random,
  PI = Math.PI;
Object.assign(P, {
  sadik: { n: 'Gezgin Sadık', m: 'asik', pt: 0.85 },
  cemile: { n: 'Zeytinci Cemile', m: 'nine', pt: 0.95 },
  bagci: { n: 'Bağcı Remzi', m: 'ciftci', pt: 0.85 },
  ulak: { n: 'Ulak Yavuz', m: 'dagci', pt: 1.1 },
  ferhat: { n: 'Taşçı Ferhat', m: 'madenci', pt: 0.85 },
  kizak: { n: 'Kızakçı Tekin', m: 'ormanci', pt: 0.85 },
  nobet: { n: 'Eski Nöbetçi', m: 'golge', pt: 0.8 },
  lavinya: { n: 'Lavantacı Firuze', m: 'sifaci', pt: 1.15 },
  findikci: { n: 'Fındıkçı Dursun', m: 'ciftci', pt: 0.85 },
  kervanb: { n: 'Kervanbaşı İdris', m: 'hanci', pt: 0.8 },
  seyyar: { n: 'Seyyar Satıcı Raif', m: 'tuccar', pt: 0.8 },
  yolcu1: { n: 'Yolcu Hasret', m: 'koylu1', pt: 1.1 },
  yolcu2: { n: 'Yolcu Kerem', m: 'koylu2', pt: 0.95 },
  minik: { n: 'Minik Yolcu', m: 'cocuk2', pt: 1.4 },
});
const T = (id, n, m, ai, team, pay, pre, win, post) => {
    TR[id] = { n, m, ai, team, pre, win, post };
    Object.defineProperty(TR[id], 'pay', { enumerable: true, get: () => pay || Math.round((40 + avgLv() * 26) * 1.2) });
  },
  uy = (a, b, k, L) => () => {
    const l = Math.max(a, Math.min(b, Math.round(avgLv() + k)));
    return L.map(([s, d = 0, o]) => [evAt(s, l + d, 1, () => 0), l + d, o]);
  };
T(
  'y_ova',
  'Kavakçı Selim',
  'cocuk1',
  1,
  [
    ['cikcik', 4],
    ['topragan', 5],
  ],
  70,
  'Bu kavakları ben saydım: tam yirmi! Yirmi birinci sen ol, düello edelim!',
  'Kavak gibi dimdik durdun!',
  'Kavağın dibinde uyursan rüyanda deniz görürsün. Denedim.',
);
T(
  'y_teras',
  'Sütun Avcısı Nil',
  'kazici',
  1,
  [
    ['zeytinik', 9],
    ['nazarcik', 10],
  ],
  160,
  'Şu sütunlar iki bin yıldır ayakta. Bakalım sen ne kadar dayanacaksın!',
  'Sütunlar şahit, hak ettin.',
  'Her kırık sütunun altında bir hikâye var. Kazmadan önce kulak ver.',
);
T(
  'y_vadi',
  'Pekmezci Bahar',
  'koylu1',
  2,
  [
    ['salkim', 15],
    ['balonik', 16],
  ],
  260,
  'Üzümü ezerken kollarım kuvvetlendi. Yarenlerim de öyle!',
  'Pekmez gibi ağır, bal gibi tatlı bir yenilgi.',
  'Bağ bozumunda yine gel. Şırayı birlikte içeriz.',
);
T(
  'y_magara',
  'Yankıcı Rüzgâr',
  'mico',
  2,
  [
    ['cakcakal', 22],
    ['kartalik', 22],
    ['kertik', 23],
  ],
  420,
  'Heeey! ...heeey! Duydun mu? Kanyon bile düello istiyor!',
  'Yenildim! ...yenildim! Tamam, sen de duydun.',
  'Kanyona güzel söz söyle, sana güzel söz döner.',
);
T(
  'y_doruk',
  'Oduncu Baltacı Hıdır',
  'ormanci',
  2,
  [
    ['orsuk', 29],
    ['marasik', 29],
    ['vasik', 30],
  ],
  560,
  'Bu soğukta ya odun kıracaksın ya düello edeceksin. Baltam bilemede, gel bakalım!',
  'Terledim valla! Sobaya gerek kalmadı.',
  'Kuru dal keserim, yaş dala dokunmam. Orman da bana dokunmaz.',
);
T(
  'y_kale',
  'Sis Gözcüsü',
  'golge',
  2,
  [
    ['golpar', 37],
    ['karayaras', 37],
    ['hayalbaz', 38],
  ],
  720,
  'Dur! Kaleye giden yolda ışık yasak. O feneri söndür... ya da beni yen.',
  'Işığın gözümü aldı. Geç, kimseye söylemem.',
  'Sana bir sır vereyim: ben de karanlıktan korkarım.',
);
T(
  'y_liman',
  'Uçurtmacı Mavi',
  'cocuk2',
  1,
  uy(5, 50, -2, [['martinaz'], ['kumrak', 1]]),
  0,
  'Uçurtmam denizin üstüne kaçtı! Üzgünüm ama düello edersek geçer!',
  'Aa, bak! Uçurtmam geri geldi!',
  'Rüzgâr doğudan esince uçurtma, batıdan esince kum havalanır.',
);
T(
  'y_orman',
  'Kabukçu Temmuz',
  'cocuk1',
  1,
  uy(8, 52, -2, [['sincir'], ['kemircik'], ['domdom', 1]]),
  0,
  'Bin tane fındık kırdım, bir tek dişim kırılmadı! Sıra sende!',
  'Kabuğuma çekiliyorum!',
  'Çürük fındık sudan belli olur: iyisi batar, çürüğü yüzer.',
);
T(
  'y_bozkir',
  'Mızrakçı Orhan',
  'pehlivan',
  2,
  uy(18, 54, -1, [['taycik'], ['tarlakac'], ['devecan', 1]]),
  0,
  'Bu yolda haydut çoktur. Ben değilim ama yine de bir düello alırım!',
  'Haydutlar seni görünce yol değiştirsin!',
  'Kervanın en önünde gözü pek, en arkasında sabırlı olan yürür.',
);
/** yerel konumla kişi kurar: a yerel bakış açısı (0 ileri, π geri, π/2 sağ) */
const yol = (id, f) => {
  const Y = ZONES[id].Y,
    p = (u, v, a, g) => {
      const [x, z] = Y.p(u, v);
      return g(+x.toFixed(2), +z.toFixed(2), Y.r(a));
    };
  STORY[id] = f({
    C: (who, u, v, a, L, o) => p(u, v, a, (x, z, ry) => chat(who, x, z, ry, L, o)),
    D: (tr, u, v, a) => p(u, v, a, (x, z, ry) => duel(tr, x, z, ry)),
    M: (z0, who, u, v, a, l) => p(u, v, a, (x, z, ry) => shop(z0, who, x, z, ry, l)),
    G: (who, t0, t1, yan, L) => {
      const n = 12,
        gez = Array.from({ length: n + 1 }, (_, i) => {
          const [u, v] = Y.at(t0 + ((t1 - t0) * i) / n, yan);
          return Y.p(u, v);
        });
      return { ...chat(who, gez[0][0], gez[0][1], 0, L), gez };
    },
    O: (id2, u, v, R, t, ic, L) =>
      p(u, v, 0, (x, z) => ({
        id: id2,
        x,
        z,
        r: R,
        t,
        ic,
        do: async A => {
          for (const l of typeof L === 'function' ? L() : L) await A.say(null, l);
        },
      })),
  });
};
const sec =
  (...L) =>
  () =>
    L[(r() * L.length) | 0];
yol('yol_ova', ({ C, D, G, O }) => ({
  npc: [
    C('sadik', 30, -6.5, PI, () =>
      fl('v_ova')
        ? [
            'Yine yola düşmüşsün! Yolu bitiren ayak değil, meraktır.',
            'Ana yoldan ayrılan ince patikalar vardır. Çoğunun ucunda bir sandık, bir çardak ya da bir dost bekler.',
          ]
        : [
            'Selam yolcu! Ben Sadık, ayağım hiç durmaz.',
            'Köyden ovaya giden yol budur. Eskiden bir solukta gidilirdi derler; yok öyle şey. Yolun da bir gönlü var.',
            'Yol üstünde Fener Taşı görürsen dokun, yarenlerin dinlensin.',
          ],
    ),
    D('y_ova', -52, -13, -PI / 2),
    G(
      'yolcu1',
      0.3,
      0.62,
      1.4,
      sec(['Ovadan geliyorum. Un, yumurta, bir de bir sepet dedikodu getirdim!'], ['Bu dere köydeki gölete dökülür. Balıklar da yolunu oradan bulur.']),
    ),
  ],
  obj: [O('ot_dere', -11.7, 2.3, 2, 'Dinle', 'nota', ['Dere taşların arasından geçerken fısıldıyor. İçin ferahladı.'])],
}));
yol('yol_teras', ({ C, D, G }) => ({
  npc: [
    C('cemile', -43, -16, -PI / 2, [
      'Bu zeytinleri dedemin dedesi dikmiş. O yemedi, biz yiyoruz. Biz de dikeriz, torunlar yer.',
      'Zeytin ağacı bin yıl yaşar evladım. Acelesi yoktur. Sen de acele etme.',
    ]),
    D('y_teras', 9, 37.5, PI / 2),
    G(
      'yolcu2',
      0.55,
      0.85,
      -1.4,
      sec(['Teraslardaki suya ayağını sokmadan dönme, yazık olur!'], ['Yokuş yukarı giderken arkana da bak. Ovanın en güzel hâli buradan görünür.']),
    ),
  ],
}));
yol('yol_vadi', ({ C, D, M, G }) => ({
  npc: [
    C('bagci', -46, 4, PI / 2 + 0.4, [
      'Şu asmalar beni tanır. Sabah selam vermezsem o gün üzüm vermezler.',
      'İleride taş bacalar başlar. İçlerinde insanlar yaşar, yazın serin kışın sıcak.',
    ]),
    M('ova', 'seyyar', -36.6, 26.5, -PI / 2, 'Yolda dükkân olur mu deme! Tekerlek döner, tezgâh gezer.'),
    D('y_vadi', 13, -17.5, PI / 2),
    G('minik', 0.3, 0.5, 1.5, sec(['Annem "yoldan ayrılma" dedi. Ben de yolu yanımda götürüyorum!'], ['Bir balon gördüm, kocamandı! Vadiye gidiyordu!'])),
  ],
}));
yol('yol_magara', ({ C, D }) => ({
  npc: [
    C('ferhat', -8, 17, 0.8, ['Bu kayayı rüzgâr oydu, ben yalnızca köprüsünü yaptım.', 'Suyun rengine bakma, içi temizdir. Köprüden geçerken sağlam bas, yeter.']),
    D('y_magara', 34, 4, PI),
    C(
      'elvan',
      53,
      21.5,
      -PI / 2,
      () =>
        fl('f_bozkir')
          ? ['Bozkırın feneri yanınca bu yana da bir yol türküsü söyleyeyim dedim.']
          : ['Çadırımı kanyona kurdum, rüzgâr geçene kadar buradayım. Obam aslında güneydeki tuz gölünde.'],
      { if: () => !fl('v_bozkir') || fl('f_bozkir') },
    ),
  ],
}));
yol('yol_doruk', ({ C, D }) => ({
  npc: [
    C('kizak', -34, 31, -PI / 2 + 0.3, [
      'Yukarı çıktıkça kar kalınlaşır. Çoraplarını çift giydin mi?',
      'Çamların dibindeki patikadan sap, eski oduncu kulübesini görürsün.',
    ]),
    D('y_doruk', 28, -41, 2.4),
    C('ulak', 45, 23, PI, () =>
      fl('f_doruk')
        ? ["Ak Doruk'un feneri yandı diye mektup taşıyorum. Sevinçli mektup hafif olur!"]
        : ['Doruktan mektup getiriyorum ama yazılar donmuş. Isınınca okuruz artık.'],
    ),
  ],
}));
yol('yol_kale', ({ C, D }) => ({
  npc: [
    C('nobet', 10, 22, -PI / 2, () =>
      fl('f_kale')
        ? ['Kalenin ışığı buradan bile görünüyor. Artık nöbet tutmuyorum, yıldız sayıyorum.']
        : ['Ben bu surların son nöbetçisiyim. Sis gelince herkes gitti, ben kaldım.', 'Kaledeki Gece Hanım kötü biri değildir. Yalnızca çok uzun süre yalnız kaldı.'],
    ),
    D('y_kale', 50.6, 0.6, PI),
  ],
}));
yol('yol_liman', ({ C, D, M, G, O }) => ({
  npc: [
    C('lavinya', -44, -28, -PI / 2, ['Lavantayı şafakta toplarsan kokusu bir yıl gitmez.', 'Bir demet al, yastığının altına koy. Rüyanda deniz yeşil olur.']),
    M('koy', 'seyyar', -9.5, -9.8, -0.6 + PI, 'Tuzlu havada mide kazınır. Buyur, bir şeyler atıştır!'),
    D('y_liman', 5, 24, -PI / 2),
    G(
      'yolcu2',
      0.62,
      0.9,
      1.4,
      sec(['Limanda bir balıkçı gördüm, oltasıyla konuşuyordu. Olta da cevap veriyordu sanki.'], ['Şu iskeleden olta atan boş dönmez, benden söylemesi.']),
    ),
  ],
  obj: [O('mv_deniz', -4.5, 33.5, 2.2, 'Seyret', 'goz', ['Dalgalar bir geliyor, bir gidiyor. Ufukta bir yelkenli, küçücük bir beyaz nokta.'])],
}));
yol('yol_orman', ({ C, D, G }) => ({
  npc: [
    C('findikci', -41.5, -1.5, -PI / 2, [
      'Fındığın üç düşmanı vardır: kurt, sincap, bir de benim torun.',
      'Ötede bahçe biter, orman başlar. Orman da bahçedir aslında, sahibi yok, o kadar.',
    ]),
    D('y_orman', -28, 24.5, PI / 2 + 0.4),
    G(
      'yolcu1',
      0.55,
      0.8,
      -1.4,
      sec(
        ['Ormanda yolunu kaybedersen fenerleri izle. Hepsi seni birine götürür.'],
        ['Köprünün altında bir kurbağa var, her geçene vırak diyor. Sanırım selam veriyor.'],
      ),
    ),
  ],
}));
yol('yol_bozkir', ({ C, D, M, G }) => ({
  npc: [
    C('kervanb', 34, -13.5, PI / 2, [
      'Bu kervansarayda üç gece yemek, yatak, yem bedavaydı eskiden. Hanın töresi böyledir.',
      'Kuyunun yanındaki namazgâhı da kervancılar yapmış. Yolda vakit girince saf tutarlarmış.',
    ]),
    M('vadi', 'seyyar', 18.3, 23.6, PI / 2, 'Bozkırın ortasında gölge bulamazsın ama beni bulursun!'),
    D('y_bozkir', -12, -6.5, -PI / 2),
    C('veli', -39, 27, -0.6, ['Sürüyü bu yana getirdim, otu güzel. Kekik kokusu geldi mi burnuna?']),
    G('yolcu2', 0.7, 0.95, 1.4, sec(['Çan sesi duyarsan kervan yakındır. Duymazsan deve uyumuştur.'], ['Bu kavakları yolcular dikmiş. Her geçen bir fidan bırakırmış.'])),
  ],
}));
