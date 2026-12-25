// Hikâye: her bölgenin kişileri, nesneleri, görevleri. A: betik arayüzü (field.js)
import { fl, S, has, beadN, gotN } from '../game/state.js';
import { ZONES } from '../world/zones.js';
import { DEX } from './species.js';
export const P = {
  dede: { n: 'Nuri Dede', m: 'dede', pt: 0.7 },
  nine: { n: 'Hatice Nine', m: 'nine', pt: 0.85 },
  aras: { n: 'Aras', m: 'rakip', pt: 1.15 },
  lale: { n: 'Lale', m: 'bekci1', pt: 1.2 },
  poyraz: { n: 'Poyraz', m: 'bekci2', pt: 1.05 },
  kaya: { n: 'Usta Kaya', m: 'bekci3', pt: 0.7 },
  yildiz: { n: 'Yıldız', m: 'bekci4', pt: 1.2 },
  ayaz: { n: 'Ayaz', m: 'bekci5', pt: 0.95 },
  gece: { n: 'Gece Hanım', m: 'gece', pt: 1 },
  kara: { n: 'Karabasan', m: 'karabasan', pt: 0.5 },
  anka: { n: 'Zümrüdüanka', m: 'anka', pt: 1.3 },
  riza: { n: 'Çiftçi Rıza', m: 'ciftci', pt: 0.8 },
  ece: { n: 'Ece', m: 'cocuk2', pt: 1.4 },
  can: { n: 'Can', m: 'cocuk1', pt: 1.4 },
  hayri: { n: 'Tüccar Hayri', m: 'tuccar', pt: 0.8 },
  gulce: { n: 'Şifacı Gülce', m: 'sifaci', pt: 1.15 },
  temel: { n: 'Temel Reis', m: 'balikci', pt: 0.75 },
  hasan: { n: 'Kristalci Hasan', m: 'madenci', pt: 0.8 },
  asli: { n: 'Dağcı Aslı', m: 'dagci', pt: 1.1 },
  zeynep: { n: 'Zeynep', m: 'koylu1', pt: 1.15 },
  murat: { n: 'Murat', m: 'koylu2', pt: 0.95 },
  sis: { n: 'Lonca Üyesi', m: 'golge', pt: 0.8 },
};
const mills = () => [0, 1, 2].filter(i => fl('mill' + i)).length,
  pearls = () => [0, 1, 2].filter(i => fl('inci' + i)).length,
  trio = () => ['uclu1', 'uclu2', 'uclu3'].filter(t => fl('t_' + t)).length,
  guards = () => [1, 2, 3].filter(i => fl('t_muhafiz' + i)).length,
  fires = () => [0, 1, 2].filter(i => fl('mesale' + i)).length,
  kr = () => S.fl.kristal || 0;
let EK = { sonra: () => null, efsane: [] };
export const ekle = o => {
  EK = o;
};
/** metindeki "(2/3)" sayacını ilerleme olarak da verir: k = [yapılan, toplam] */
const ilerle = o => {
  const m = !o.k && /(\d+)\s*\/\s*(\d+)/.exec(o.t);
  if (m) o.k = [+m[1], +m[2]];
  return o;
};
/** sıradaki ana görev: metin (t), bölüm adı (s), hedef (z, x, y) ve varsa ilerleme (k) */
export const objective = () => ilerle(anaAdim());
function anaAdim() {
  const g = (t, z, x, y, s) => ({ t, z, x, y, s });
  if (!fl('starter')) return g('Çınarın altındaki Nuri Dede ile konuş.', 'koy', 1.8, -0.8, 'Sönen Fener');
  if (!fl('t_aras0')) return g('Aras ile ilk düellonu yap. Nuri Dede sizi bekliyor.', 'koy', 1.8, -0.8, 'İlk Işık');
  if (!fl('f_ova'))
    return !fl('ova_giris')
      ? g("Doğudaki Gelincik Ovası'na git.", 'ova', -46, 11, 'Birinci Fener')
      : mills() < 3
        ? g(
            `Sise boğulan değirmenleri kurtar. (${mills()}/3)`,
            'ova',
            ...[
              [-30, -16.4],
              [34, 16.4],
              [38, -22],
            ][[0, 1, 2].find(i => !fl('mill' + i))],
            'Birinci Fener',
          )
        : g("Kemerin ardındaki Lale'yi bul.", 'ova', 2.4, -37, 'Birinci Fener');
  if (!fl('f_teras'))
    return !fl('teras_giris')
      ? g("Ovanın kuzeyinden Ak Teraslar'a geç.", 'teras', 0, 50, 'İkinci Fener')
      : pearls() < 3
        ? g(`Fener merceği için üç inci bul. (${pearls()}/3)`, 'teras', ...PEARL[[0, 1, 2].find(i => !fl('inci' + i))], 'İkinci Fener')
        : g("İncileri Poyraz'a götür.", 'teras', 35.5, -30.5, 'İkinci Fener');
  if (!fl('f_vadi'))
    return !fl('vadi_giris')
      ? g("Ovanın doğusundan Peri Vadisi'ne geç.", 'vadi', -50, 6, 'Üçüncü Fener')
      : trio() < 3
        ? g(
            `${izVar([1, 2, 3].findIndex(i => !fl('t_uclu' + i))) ? 'Lonca üçlüsünü bul ve düelloda yen.' : 'Lonca üçlüsünün ayak izlerini bul, izlerini sür.'} (${trio()}/3)`,
            'vadi',
            ...uclu([1, 2, 3].findIndex(i => !fl('t_uclu' + i))),
            'Üçüncü Fener',
          )
        : g("Usta Kaya'nın kapısı açıldı. Onunla konuş.", 'vadi', 32.5, -26, 'Üçüncü Fener');
  if (!fl('f_magara'))
    return !fl('magara_giris')
      ? g("Vadinin kuzeyindeki Kristal Mağara'ya gir.", 'magara', 0, 36, 'Dördüncü Fener')
      : kr() < 4
        ? g(`Dört büyük kristali tekerlemedeki sırayla uyandır. (${kr()}/4)`, 'magara', ...KRIS[kr()].p, 'Dördüncü Fener')
        : g('Gölün ortasındaki Yıldız ile konuş.', 'magara', 1.6, 1.8, 'Dördüncü Fener');
  if (!fl('f_doruk'))
    return !fl('doruk_giris')
      ? g("Mağaranın kuzeyinden Ak Doruk'a çık.", 'doruk', 0, 50, 'Beşinci Fener')
      : fires() < 3
        ? g(`Donmuş meşaleleri yeniden yak. (${fires()}/3)`, 'doruk', ...MES[[0, 1, 2].find(i => !fl('mesale' + i))], 'Beşinci Fener')
        : g('Ayaz uyandı! Zirvedeki fenere çık.', 'doruk', 2.5, -29.5, 'Beşinci Fener');
  if (!fl('f_kale'))
    return guards() < 3
      ? g(`Kalenin muhafızlarını geç. (${guards()}/3)`, 'kale', 0, [27, -3, -13][[1, 2, 3].findIndex(i => !fl('t_muhafiz' + i))], 'Altıncı Fener')
      : !fl('t_gece')
        ? g('Gece Hanım ile konuş.', 'kale', 0, -29, 'Altıncı Fener')
        : g('Karabasan ile yüzleş!', 'kale', 0, -29, 'Altıncı Fener');
  if (!fl('son')) return g('Köye dön ve son feneri yak.', 'koy', 1.8, -0.8, 'Son Fener');
  const kf = EK.sonra(g);
  if (kf) return kf;
  const L = [
    ['tulpar', "Ak Doruk'ta geceleri kanat sesi duyuluyor.", 'doruk'],
    ['sahmeran', "Kristal Mağara'nın derininde bir bahçe açılmış.", 'magara'],
    ['tepegoz', "Peri Vadisi'nde biri masal bekliyor.", 'vadi'],
  ].find(x => !fl('leg_' + x[0]));
  if (L) {
    const q = LEG[L[0]];
    return g(L[1], L[2], q[0], q[1], 'Efsaneler');
  }
  const e = EK.efsane.find(x => !fl('leg_' + x[0]));
  if (e) return g(e[1], e[2], e[3], e[4], 'Efsaneler');
  return g(`Ottomon Defteri\'ni tamamla. (${gotN()}/${DEX.length})`, null, 0, 0, 'Serbest yolculuk');
}
export const PEARL = [
    [35.5, 21],
    [-29.5, -33],
    [-37, 4.5],
  ],
  MES = [
    [-26, 2],
    [27.5, 17],
    [23.5, -17],
  ],
  KRIS = [
    { p: [24, 8], c: ['#6fe8ff', '#2a7fd0'], n: 'Mavi' },
    { p: [-24, 8], c: ['#ff8fd0', '#b03f9a'], n: 'Pembe' },
    { p: [18, -22], c: ['#b98cff', '#6a3fd0'], n: 'Mor' },
    { p: [-18, -22], c: ['#9dffcf', '#2f9f8f'], n: 'Yeşil' },
  ],
  LEG = { tulpar: [-26, -4], sahmeran: [0, -27], tepegoz: [-20, -30], anka: [0, -17] };
/** Lonca üçlüsünün saklandığı yerler ve izlerinin başladığı yerler */
const UCLU = [
    [-18, -23.5],
    [22, 23.5],
    [3.5, -21],
  ],
  IZB = [
    [-36, -8],
    [2, 28],
    [2, -2],
  ],
  izVar = i => fl('iz' + (i + 1)) || fl('t_uclu' + (i + 1)),
  uclu = i => (izVar(i) ? UCLU : IZB)[i];
const izO = i => ({
  id: 'iz' + (i + 1),
  x: IZB[i][0],
  z: IZB[i][1],
  r: 2.4,
  t: 'İncele',
  ic: 'iz',
  look: 'parilti',
  if: () => fl('vadi_giris') && !izVar(i),
  do: async A => {
    await A.say(
      null,
      [
        'Toprakta taze bir ayak izi. Pelerinin sürüklendiği yer hâlâ belli.',
        'Çalıya bir pelerin ipliği takılmış. İzler buradan başlıyor.',
        'Tüf tozunun üstünde bir iz. Biri buradan aceleyle geçmiş.',
      ][i],
    );
    if (!(await A.hazirlik('iz', i, { yer: IZB[i], son: UCLU[i] }))) return;
    A.set('iz' + (i + 1));
    A.refresh();
    A.save();
    await A.say(
      null,
      [
        'Bacanın dibinde kara bir pelerin kıpırdadı. İşte Kurum!',
        'Kayanın ardından bir hapşırık geldi. İs burada saklanıyor!',
        'İzler burada bitiyor. Duman, taşa yaslanmış seni bekliyor!',
      ][i],
    );
  },
});
const mill = (i, x, z, sp, lv) => ({
  id: 'mill' + i,
  x,
  z,
  r: 2.4,
  t: 'Değirmen',
  ic: 'yel',
  if: () => !fl('mill' + i) && fl('ova_giris'),
  mist: 1,
  do: async A => {
    if (!fl('mill' + i + '_t')) {
      await A.say(null, 'Kanatlar kıpırdamıyor. Dişlinin arasına kocaman taşlar sıkışmış!');
      if (!(await A.hazirlik('tas', i))) return;
      A.set('mill' + i + '_t');
      A.save();
      await A.say(null, 'Dişli dönmeye başladı! Ama taşların altındaki sis uyandı, pervaneye dolandı. İçinden bir çift göz parlıyor...');
    } else await A.say(null, 'Pervaneye kara bir sis dolanmış. İçinden bir çift göz parlıyor...');
    if (await A.wild(sp, lv, { mist: 1, ai: 1, noflee: 1 })) {
      A.set('mill' + i);
      await A.millOn(i);
      await A.say(null, mills() < 3 ? `Değirmen yeniden dönüyor! Kalan: ${3 - mills()}` : 'Üç değirmen birden döndü. Esen rüzgâr, kemerin önündeki sisi dağıttı!');
      A.give(['simit', 'lokum', 'yag'][i], [2, 1, 3][i]);
      A.save();
    }
  },
});
const pearl = i => ({
  id: 'inci' + i,
  x: PEARL[i][0],
  z: PEARL[i][1],
  r: 1.8,
  t: 'Dal',
  ic: 'su',
  look: 'inci',
  if: () => fl('teras_giris') && !fl('inci' + i),
  do: async A => {
    await A.say(
      null,
      [
        'Sığ havuzun dibinde bir istiridye parlıyor. Suyun içinden ince bir akıntı geçiyor.',
        'Bu havuz daha derin. İki akıntı kuşağı dipteki istiridyeyi koruyor.',
        'En derin havuz bu. Akıntılar üst üste, aralarında hava kabarcıkları yükseliyor.',
      ][pearls()],
    );
    if (!(await A.hazirlik('dalis', pearls()))) return;
    A.set('inci' + i);
    A.sfx('hazine');
    await A.say(null, `Bir Deniz İncisi buldun! (${pearls()}/3)`);
    A.refresh();
    A.save();
  },
});
const TEKER = '"Önce gökyüzü uyanır, sonra gonca. Ardından akşam iner, en son yaprak kıpırdar."';
const crystal = i => ({
  id: 'kristal' + i,
  x: KRIS[i].p[0],
  z: KRIS[i].p[1],
  r: 2.5,
  t: 'Çal',
  ic: 'isik',
  look: 'kristal',
  k: i,
  if: () => fl('magara_giris'),
  do: async A => {
    A.sfx('nota' + i);
    A.ring(KRIS[i].p, KRIS[i].c[0]);
    if (kr() >= 4) return;
    if (kr() === i) {
      await A.wait(0.5);
      if (!(await A.hazirlik('ezgi', i))) return;
      S.fl.kristal = i + 1;
      if (i === 3) {
        A.sfx('hazine');
        await A.say(null, 'Dört kristal bir ağızdan şarkı söylüyor! Gölün üstünde bir ışık yolu belirdi.');
      } else await A.say(null, `${KRIS[i].n} kristal uyandı. (${i + 1}/4) Ezginin son sesi başka bir kristalden geldi, duydun mu?`);
      A.refresh();
      A.save();
    } else {
      await A.wait(0.4);
      A.sfx('hayir');
      await A.say(null, i < kr() ? 'Bu kristal zaten uyanık, usulca mırıldanıyor.' : 'Ses boşlukta kayboldu. Sırası bu değil galiba.');
      if (i > kr()) await A.say(null, `Yıldız'ın tekerlemesi neydi? ${TEKER}`);
    }
  },
});
const torch = (i, sp, lv) => ({
  id: 'mesale' + i,
  x: MES[i][0],
  z: MES[i][1],
  r: 2.2,
  t: 'Meşale',
  ic: 'koz',
  look: 'mesale',
  k: i,
  if: () => fl('doruk_giris'),
  dead: () => fl('mesale' + i),
  do: async A => {
    if (!fl('mesale' + i + '_b')) {
      await A.say(null, 'Meşale buz tutmuş. Buzun içinde bir şey kıpırdıyor!');
      if (!(await A.wild(sp, lv, { mist: 1, ai: 1, noflee: 1 }))) return;
      A.set('mesale' + i + '_b');
      A.save();
    }
    await A.say(null, 'Buz çözüldü. Şimdi fenerinle meşaleyi harla, ama doruğun rüzgârı kıskançtır.');
    if (await A.hazirlik('mesale', fires(), { yer: MES[i] })) {
      A.sfx('fener');
      A.set('mesale' + i);
      A.refresh();
      await A.say(null, fires() < 3 ? `Meşale yandı! Kalan: ${3 - fires()}` : 'Üçüncü meşale de yandı! Zirveden buz çatırtıları geliyor...');
      A.give(['borek', 'cay', 'altin_yag'][i], 2);
      A.save();
    }
  },
});
/** bekçi kalıbı: ön koşul, düello, fener töreni */
export const keeper = (id, pos, tr, o) => ({
  who: id,
  x: pos[0],
  z: pos[1],
  ry: pos[2],
  keeper: 1,
  mark: () => (o.ready() && !fl(o.f) ? 'unlem' : fl('son') && !fl('t_' + tr + '2') ? 'yildiz' : null),
  talk: async A => {
    if (fl(o.f)) {
      if (fl('son') && !fl('t_' + tr + '2')) {
        await A.say(P[id], o.again);
        if ((await A.ask(['Düelloya varım!', 'Sonra'])) === 0) {
          if (await A.duel(tr + '2')) {
            const g = A.odul([
              ['ceviz', 2],
              ['gok_yag', 2],
            ]);
            await A.say(P[id], 'Yine sen kazandın! Al, bunu hak ettin.');
            g();
          }
        }
        return;
      }
      await A.say(P[id], o.after);
      return;
    }
    if (!o.ready()) {
      for (const l of o.wait) await A.say(P[id], l);
      return;
    }
    // düello kazanılmış ama tören yarım kalmışsa yeniden düello istenmez
    if (!fl('t_' + tr)) {
      for (const l of o.pre) await A.say(P[id], l);
      if ((await A.ask(['Hazırım!', 'Biraz daha hazırlanayım'])) !== 0) {
        await A.say(P[id], "Acele yok. Fener Taşı'nda dinlenmeyi unutma.");
        return;
      }
      if (!(await A.duel(tr))) return;
      for (const l of o.win) await A.say(P[id], l);
    } else {
      await A.say(P[id], 'Düelloda kendini gösterdin. Şimdi sıra fenerin sınavında. Hazır mısın?');
      if ((await A.ask(['Sınava hazırım!', 'Biraz daha hazırlanayım'])) !== 0) return;
    }
    if ((await A.ceremony(o.f, o.seal, P[id])) === false) {
      await A.say(P[id], 'Fener bir yere gitmiyor. Hazır olduğunda gel, düelloyu yeniden yapmamız gerekmez.');
      return;
    }
    const g = A.odul(o.gift);
    for (const l of o.next) await A.say(P[id], l);
    g();
  },
});
export const shop = (z, who, x, zz, ry, l = 'Hoş geldin! Çantanı doldurmadan yola çıkma.') => ({
  who,
  x,
  z: zz,
  ry,
  shop: z,
  mark: () => 'akce',
  talk: async A => {
    await A.say(P[who], l);
    await A.shop(z);
  },
});
export const duel = (tr, x, z, ry, o = {}) => ({ tr, x, z, ry, ...o }),
  chat = (who, x, z, ry, L, o = {}) => ({
    who,
    x,
    z,
    ry,
    talk: async A => {
      const a = typeof L === 'function' ? L() : L;
      for (const l of a) await A.say(P[who], l);
    },
    ...o,
  });
/** düellosu da görevi de olan kişinin işareti: önce düello, sonra görev, en son teslim */
export const isaret = (tr, q, tamam) => (!fl('t_' + tr) ? 'duel' : fl(q) ? null : !fl(q + '_a') ? 'unlem' : tamam() ? 'yildiz' : null);
/** görev kalıbı: istenen yareni göster */
export const showQ = (who, x, z, ry, q) => ({
  who,
  x,
  z,
  ry,
  mark: () => (fl(q.f) ? null : fl(q.f + '_a') && q.ok() ? 'yildiz' : fl(q.f + '_a') ? null : 'unlem'),
  talk: async A => {
    if (fl(q.f)) {
      await A.say(P[who], q.after);
      return;
    }
    if (!fl(q.f + '_a')) {
      for (const l of q.ask) await A.say(P[who], l);
      A.set(q.f + '_a');
      A.quest(q.t);
      A.save();
      if (!q.ok()) return;
    }
    if (q.ok()) {
      for (const l of q.done) await A.say(P[who], l);
      q.take?.();
      A.set(q.f);
      for (const [k, n] of q.gift) A.give(k, n);
      if (q.money) A.money(q.money);
      A.sfx('gorev');
      A.save();
    } else await A.say(P[who], q.wait);
  },
});
export const SIDE = [
  { f: 'q_ece', n: "Ece'nin merakı", t: "Çınaraltı Köyü'ndeki Ece'ye bir Pırıl göster." },
  { f: 'q_boncuk', n: 'Kayıp boncuklar', t: "Bulduğun nazar boncuklarını Hatice Nine'ye götür. Ellisi kolyeye yeter, fazlası nazarlık olur.", open: () => beadN() > 0 },
  { f: 'q_riza', n: 'Sürünün bekçisi', t: "Çiftçi Rıza'ya bir Kangalcık ya da Kayakangal göster." },
  { f: 'q_temel', n: 'Uğurlu olta', t: "Temel Reis'in kumsalda kaybettiği oltayı bul." },
  { f: 'q_gulce', n: 'Bir bardak çay', t: "Şifacı Gülce'ye bir Semavur göster." },
  { f: 'q_hasan', n: 'Kristal kırıkları', t: "Mağarada beş kristal kırığı topla, Hasan'a götür." },
  { f: 'q_asli', n: 'Kayıp Pamuk', t: "Aslı'nın kaybolan Kardelik'i Pamuk'u Ak Doruk'ta bul." },
];
const kirik = () => S.fl.kirik || 0;
export const K5 = [
  [-10, 28],
  [27.7, -3.1],
  [-27, -4],
  [8.5, -28.5],
  [-8, 20],
];
export const STORY = {
  koy: {
    npc: [
      {
        who: 'dede',
        x: 1.8,
        z: -0.8,
        ry: 0.3,
        mark: () => (!fl('starter') || !fl('t_aras0') || (fl('f_kale') && !fl('son')) ? 'unlem' : null),
        talk: async A => {
          if (!fl('starter')) {
            await A.say(P.dede, 'Ah, geldin demek {ad}! Gördün mü, koca fener bir nefeste söndü.');
            await A.say(P.dede, 'Yedi diyarın yedi feneri vardır. Yandıkları sürece Sis, dağların ardında kalır.');
            await A.say(P.dede, 'Altısı daha önce sönmüştü. Bizimki sonuncuydu... Renkler bile solmaya başladı.');
            await A.say(P.dede, 'Ben artık yol yürüyemem. Ama bu el fenerinin yağı hiç bitmez. Onu taşıyacak yürek ister.');
            await A.say(P.dede, 'Tek başına da gidilmez elbet. Bak, üç küçük can seni bekliyor. Hangisi ottomonun olsun?');
            await A.starter();
            await A.say(P.dede, 'Biz bunlara ottomon deriz, yol arkadaşı demektir. O seni korur, sen de onu. Unutma: güç dediğin, güvendir.');
            await A.aras0();
            return;
          }
          if (!fl('t_aras0')) {
            await A.say(P.dede, 'Aras da burada! Yola çıkmadan bir ısının bakalım.');
            await A.aras0();
            return;
          }
          if (fl('f_kale') && !fl('son')) {
            await A.ending();
            return;
          }
          if (fl('son')) {
            await A.say(P.dede, 'Yedi fener de yanıyor. Eskiler, böyle gecelerde efsanelerin uyandığını söylerdi...');
            await A.say(P.dede, "Dorukta kanatlı bir at, mağarada yılanların şahı, vadide yalnız bir dev. Bir de Kaf Dağı'nın kuşu.");
            return;
          }
          const n = ['f_ova', 'f_teras', 'f_vadi', 'f_magara', 'f_doruk'].filter(fl).length;
          await A.say(
            P.dede,
            [
              'Doğudaki ovaya git evladım. Lale oranın bekçisidir, sana yol gösterir.',
              'Bir fener yandı bile! Gökyüzü gözüme daha mavi göründü.',
              'İki fener! Ottomonların da büyümüş, maşallah.',
              'Üçüncüyü duyunca nine oturduğu yerden halay çekti.',
              'Dört fener... Gece Hanım da bizim gibi bir bekçiydi, biliyor muydun?',
              'Bir tek kale kaldı. Oradaki fener, bizim köyünkinin kız kardeşidir.',
            ][n],
          );
        },
      },
      {
        who: 'nine',
        x: -9.4,
        z: 9.2,
        ry: 1.2,
        mark: () => {
          const k = [5, 12, 20, 35, 50].findIndex((n, i) => beadN() >= n && !fl('b_' + i));
          return k >= 0 ? 'yildiz' : null;
        },
        talk: async A => {
          const T = [5, 12, 20, 35, 50],
            G = [
              [
                ['baklava', 2],
                ['altin_yag', 3],
              ],
              [
                ['ceviz', 2],
                ['gok_yag', 1],
              ],
              [
                ['ceviz', 3],
                ['gok_yag', 3],
              ],
              [
                ['ceviz', 5],
                ['mesir', 3],
              ],
              [
                ['ceviz', 8],
                ['gok_yag', 8],
              ],
            ],
            n = beadN(),
            k = T.findIndex((q, i) => n >= q && !fl('b_' + i));
          if (k >= 0) {
            await A.say(P.nine, `Tam ${n} boncuk mu buldun? Kem gözler çatlasın! Al bakalım, bunlar senin.`);
            A.set('b_' + k);
            G[k].forEach(([a, b]) => A.give(a, b));
            if (k === 4) A.set('q_boncuk');
            A.save();
            return;
          }
          if (!fl('starter')) {
            await A.say(P.nine, 'Kuzum, dışarısı bir tuhaf oldu. Nuri Dede çınarın altında seni soruyor, koş!');
            return;
          }
          await A.say(
            P.nine,
            n
              ? `Şimdiye dek ${n} nazar boncuğu bulmuşsun. ${T.find(q => q > n) ? T.find(q => q > n) + ' olunca yine gel, sana sürprizim var.' : 'Hepsini tamamladın, aferin sana!'}`
              : 'Fırtınada boncuk kolyem koptu, tam elli boncuk diyarlara saçıldı! Görürsen topla e mi, kuzum?',
          );
          const w = await A.ask(['Biraz dinlenebilir miyim?', 'Görüşürüz nine']);
          if (w === 0) {
            await A.say(P.nine, 'Tabii ki! Tarhana çorbası da sıcak.');
            await A.rest();
          }
        },
      },
      showQ('ece', 10, 6.5, -1.2, {
        f: 'q_ece',
        t: "Ece'ye bir Pırıl göster.",
        ok: () => has('piril') || has('pervane'),
        ask: ['Geceleri artık hiç ateşböceği gelmiyor...', 'Ovada Pırıl diye bir ottomon varmış, karnı fener gibi yanıyormuş! Bana bir tane gösterir misin?'],
        wait: 'Pırıl buldun mu? Ovanın batısında, değirmenin oralarda gezerlermiş.',
        done: ['Aaa! Gerçekten parlıyor! Sanki yıldız avucuma kondu!'],
        gift: [
          ['altin_yag', 3],
          ['lokum', 2],
        ],
        after: 'Büyüyünce ben de fenerci olacağım!',
      }),
      chat('murat', 20, 4.5, -1.8, () =>
        fl('son')
          ? ['Köyün rengi yerine geldi. Bu akşam düğün var, sen de gel!']
          : fl('starter')
            ? [
                'Doğu kapısının ardı Gelincik Ovası. Yolda gezen yabani ottomonlara dokunursan savaş başlar.',
                'Arkasından sessizce yaklaşırsan gafil avlarsın, savaşa fazladan Işık ile girersin.',
              ]
            : ['Gökyüzü niye böyle soldu? İçim bir tuhaf.'],
      ),
      chat('zeynep', -4.5, 5.6, 2.4, () =>
        fl('son')
          ? ['Çeşmenin suyu bile daha tatlı akıyor sanki.']
          : ['Bu çeşmenin suyu şifalıdır derler.', "Köşe başlarındaki Fener Taşı'na dokunursan ottomonların dinlenir, yolculuğun da kaydedilir."],
      ),
      shop('koy', 'hayri', 9.8, 2.9, -2.4),
      {
        who: 'aras',
        x: 5.5,
        z: 3.8,
        ry: -2.2,
        if: () => fl('son'),
        mark: () => (fl('t_aras3') ? null : 'unlem'),
        talk: async A => {
          await A.say(
            P.aras,
            fl('t_aras3')
              ? 'Bugünlük pes! Fenerlerin ışığında oturup köyü seyrediyorum. Sen de otur biraz.'
              : 'Fenerler yandı, dünya kurtuldu... Ama bizim hesap kapanmadı!',
          );
          if (fl('t_aras3')) return;
          if ((await A.ask(['Son bir düello!', 'Sonra'])) === 0 && (await A.duel('aras3'))) {
            const g = A.odul([['ceviz', 3]]);
            await A.say(P.aras, 'Tamam, tamam! Sen bir numarasın. Ama yarın yine soracağım!');
            g();
          }
        },
      },
      {
        who: 'gece',
        x: -3.5,
        z: -20,
        ry: 0.5,
        if: () => fl('son'),
        talk: async A => {
          await A.say(P.gece, 'Geceleri artık uyuyabiliyorum. Pencerem fenerinize bakıyor.');
          await A.say(P.gece, 'Kalenin avlusunda "Bin Bir Gece" adını verdiğim bir sınav kurdum. Cesaretin varsa, orada görüşürüz.');
        },
      },
    ],
    obj: [
      {
        id: 'tower',
        x: 0,
        z: -29.2,
        r: 2.2,
        t: 'Fener',
        ic: 'fener',
        do: async A => {
          await A.say(null, fl('son') ? 'Çınaraltı Feneri. Işığı denizin öbür ucundan görünüyor.' : 'Koca fener sönük. Taşlarına sis sinmiş.');
        },
      },
    ],
  },
  ova: {
    enter: async A => {
      if (!fl('ova_giris')) {
        await A.walkIn(P.riza, -45.5, 10.8);
        await A.say(P.riza, 'Dur yolcu! Fener mi o elindeki? Şükürler olsun!');
        await A.say(P.riza, 'Ovayı sis bastı. Üç değirmenin kanadına kara bir şey dolandı, rüzgâr kesildi.');
        await A.say(P.riza, 'Bekçimiz Lale fenerin orada mahsur kaldı. Değirmenler dönerse rüzgâr sisi dağıtır, kemer açılır.');
        await A.say(P.riza, "Yabani ottomonlarla dost olmak istersen önce biraz yor, sonra Bağ Kur'a dokun. Al, şu yağlar da benden.");
        A.give('yag', 5);
        A.set('ova_giris');
        A.refresh();
        A.save();
      }
    },
    npc: [
      showQ('riza', -45.5, 9, 0.4, {
        f: 'q_riza',
        t: "Çiftçi Rıza'ya bir Kangalcık göster.",
        ok: () => has('kangalcik') || has('kayakangal'),
        ask: ["Sürümü bekleyen koca bir köpek vardı eskiden. Adı Karabaş'tı.", "Şu ovada gezen Kangalcık'lardan birini görsem, içim rahat eder."],
        wait: "Kangalcık'lar yolun iki yanında dolanır. Patileri büyük, gözleri uykuludur.",
        done: ['İşte bu! Bakışı aynı Karabaş... İyi bak ona, e mi?'],
        gift: [
          ['borek', 3],
          ['cay', 1],
        ],
        after: 'Sürü rahat, ben rahat. Allah razı olsun.',
      }),
      duel('efe', -31, 11.5, -1.5),
      duel('cem', -10, 8.2, -1.6),
      duel('elif', 28.5, 9, -2.3),
      keeper('lale', [2.4, -37, 0.1], 'lale', {
        f: 'f_ova',
        ready: () => mills() >= 3,
        wait: ['Seni kemerin ardından görebiliyorum! Ama bu sis geçit vermiyor.'],
        pre: [
          'Rüzgâr geri geldi! Demek değirmenleri sen kurtardın.',
          'Ben Lale, ovanın bekçisi. Fenerimi yakmak için bir bekçinin onayı gerek.',
          'Töre böyledir: ottomonlarınla düelloda bana güveninizi gösterin!',
        ],
        win: ['Kazandın! Ottomonların sana bakarken gözleri parlıyor.', 'Hadi, el fenerini kaldır. Bu ovaya renkleri birlikte geri verelim!'],
        seal: 'Gelincik Mührü',
        next: [
          'Bak... Gelincikler yeniden kıpkırmızı!',
          "Kuzeydeki yolun sisi de çekildi. Ak Teraslar'daki Poyraz'ı bul. Biraz havalıdır, aldırma.",
          'Dikkat et {ad}. Bu sis kendiliğinden gelmedi. Siyah pelerinli insanlar gördüm...',
        ],
        gift: [
          ['altin_yag', 3],
          ['borek', 2],
        ],
        after: 'Rüzgârı dinle, sana yolu söyler. Kuzeyde Ak Teraslar, doğuda Peri Vadisi.',
        again: 'Çiçeklerim çok büyüdü, ben de! Bir düello daha?',
      }),
      shop('ova', 'zeynep', 20, 42.6, -0.8, 'Tarlanın bereketi tezgâhta! Ne lazım?'),
      chat('murat', -24, 29.5, 0.2, () =>
        fl('f_ova')
          ? ['Bu evde yetmiş yıldır gelincik şerbeti kaynar. Artık yine kokusu geliyor.']
          : ['Rüzgâr esmeyince un yok, un olmayınca ekmek yok. Şu değirmenler bir dönse...', 'Kuzeybatıdaki değirmen en yakını. Yoldan sapıp tepeye çık.'],
      ),
    ],
    obj: [mill(0, -30, -16.4, 'gelincik', 6), mill(1, 34, 16.4, 'kangalcik', 7), mill(2, 38, -22, 'leylim', 8)],
    gates: [{ x: 2.2, z: -41, r: 9, if: () => mills() < 3, t: 'Fenerin çevresini koyu bir sis sarmış. Rüzgâr esse dağılırdı...' }],
    chest: [],
    wild2: 1,
  },
  teras: {
    enter: async A => {
      if (!fl('teras_giris')) {
        await A.walkIn(P.poyraz, 2.5, 47);
        await A.say(P.poyraz, "Hey hey hey! Lale'nin haberini aldım: ovayı aydınlatan sensin!");
        await A.say(P.poyraz, 'Ben Poyraz! Terasların bekçisi, dalgaların şampiyonu, saçların en havalısı.');
        await A.say(
          P.poyraz,
          'Fenerimin merceği kırıldı. Onarmak için üç Deniz İncisi lazım: biri iskelenin ucunda, biri beyaz havuzların arasında, biri de kuzeybatıdaki eski yolda.',
        );
        await A.say(P.poyraz, 'Bulursan fenerin oraya gel. Ben de o arada... dalga provası yapayım!');
        A.set('teras_giris');
        A.refresh();
        A.save();
      }
    },
    npc: [
      duel('temel', 26.5, 23.2, 1.5, {
        quest: 1,
        mark: () => isaret('temel', 'q_temel', () => fl('olta')),
        after: async A => {
          if (fl('q_temel')) {
            await A.say(P.temel, 'Uğurlu oltamla bugün üç kilo tuttum! Yarısı senin sayılır.');
            return;
          }
          if (!fl('q_temel_a')) {
            await A.say(P.temel, 'Uy, uğurlu oltamı kumsalda kaybettim! Onsuz ne balık tutarım, ne türkü.');
            await A.say(P.temel, 'Güneydeki palmiyelerin orada bir yerdeydi. Bulursan sana denizden çıkma bir şey veririm.');
            A.set('q_temel_a');
            A.quest("Temel Reis'in oltasını kumsalda bul.");
            A.refresh();
            A.save();
            return;
          }
          if (fl('olta')) {
            await A.say(P.temel, 'Oltam! Canım oltam! Al bunu, denizin dibinden çıktı.');
            A.set('q_temel');
            A.give('gok_yag', 2);
            A.money(300);
            A.sfx('gorev');
            A.save();
          } else await A.say(P.temel, 'Oltam palmiyelerin dibinde olmalı. Ucunda kırmızı mantar var.');
        },
      }),
      duel('naz', -6, 9, 1.8),
      duel('sis1', 7.5, -13, 2.6),
      {
        tr: 'aras1',
        x: 2,
        z: 1.5,
        ry: 0,
        if: () => fl('teras_giris') && !fl('t_aras1'),
        pre: async A => {
          await A.say(P.aras, 'Aa, {ad}! Ben de tam seni düşünüyordum.');
          await A.say(P.aras, 'Siyah pelerinlilerden birini kovaladım ama havuzların orada elimden kaçtı. Kendilerine Sis Loncası diyorlar.');
          await A.say(P.aras, 'Her neyse! Ottomonlarım epey büyüdü. Göster bakalım seninkileri!');
        },
        odul: [
          ['borek', 2],
          ['altin_yag', 2],
        ],
        post: A => A.say(P.aras, 'Bir dahaki sefere kesin kazanacağım. Al şunları, yolda lazım olur.'),
      },
      keeper('poyraz', [35.5, -30.5, -1.4], 'poyraz', {
        f: 'f_teras',
        ready: () => pearls() >= 3,
        wait: ['Mercek hâlâ kırık! Üç inci olmadan fener yanmaz dostum.', 'İskele, beyaz havuzlar ve kuzeybatıdaki eski yol. Unutma!'],
        pre: ['Üç inci de tamam mı? İnanılmazsın!', 'Mercek hazır. Ama önce töre! Bakalım dalgalarıma dayanabilecek misin?'],
        win: ['Vay be! Saçım bile bozuldu, o kadar iyiydin!', 'Hadi, denizi yeniden turkuaz yapalım!'],
        seal: 'Dalga Mührü',
        next: [
          'Şu renge bak! Gözüm yaşardı... Yok, deniz suyu kaçtı.',
          "Ovanın doğusundaki sis de açılmıştır. Peri Vadisi'nde Usta Kaya'yı bul.",
          "Ha, bir de: Lonca'nın başında Gece Hanım diye biri varmış. Eskiden o da bekçiymiş.",
        ],
        gift: [
          ['altin_yag', 4],
          ['baklava', 1],
          ['ayran', 2],
        ],
        after: 'Sörf zamanı! Peri Vadisi ovanın doğusunda, unutma.',
        again: 'Yeni bir hareket çalıştım: Tersine Dalga! Denemek ister misin?',
      }),
      shop('teras', 'murat', 24.3, 19.3, -0.4, 'Deniz havası iştah açar! Buyur, taze taze.'),
      chat('gulce', -10.5, 14.5, 2.2, [
        'Bu beyaz havuzlar bin yıldır insanların derdine derman olur.',
        'Durum etkisi alan ottomonuna Gül Lokumu ver. Tatlı yiyen tatlı uyanır.',
      ]),
    ],
    obj: [
      pearl(0),
      pearl(1),
      pearl(2),
      {
        id: 'olta',
        x: 19,
        z: 30,
        r: 1.6,
        t: 'Al',
        ic: 'el',
        look: 'parilti',
        if: () => fl('q_temel_a') && !fl('olta'),
        do: async A => {
          A.set('olta');
          A.sfx('hazine');
          await A.say(null, 'Kumların arasında kırmızı mantarlı bir olta buldun!');
          A.refresh();
          A.save();
        },
      },
    ],
  },
  vadi: {
    enter: async A => {
      if (!fl('vadi_giris')) {
        await A.walkIn(P.kaya, -47, 7.5);
        await A.say(P.kaya, "Durun bakalım! Ha, sen Lonca'dan değilsin. Gözlerinde ışık var.");
        await A.say(P.kaya, 'Ben Usta Kaya. Şu bacaları ben değil, rüzgâr oydu; ama yarısını ben tamir ettim.');
        await A.say(P.kaya, 'Üç pelerinli geldi, fenerimin kapısına zincir vurdu. Kurum, İs ve Duman. Her birinde bir anahtar var.');
        await A.say(P.kaya, 'Bu dizlerle peşlerinden koşamam. Onları yenersen gerisini birlikte hallederiz evlat!');
        A.set('vadi_giris');
        A.refresh();
        A.save();
      }
    },
    npc: [
      duel('uclu1', ...UCLU[0], 0.5, { if: () => izVar(0) }),
      duel('uclu2', ...UCLU[1], -2.5, { if: () => izVar(1) }),
      duel('uclu3', ...UCLU[2], 0, { if: () => izVar(2) }),
      duel('baloncu', -20, 6.2, -1.5),
      duel('ustabay', 14, 14, -2.3),
      duel('sureyya', 3, 4, -0.5),
      keeper('kaya', [32.5, -26, -0.8], 'kaya', {
        f: 'f_vadi',
        ready: () => trio() >= 3,
        wait: ['Üç anahtar da lazım evlat. Kurum batı yamacında, İs güneydoğuda, Duman kuzey yolunda.'],
        pre: ['Üç anahtar! Ha ha! O maskaraların suratını görmek isterdim.', 'Kırk yıldır bu töreni beklerim. Hadi, taşın sabrını sına bakalım!'],
        win: ['Taşı deldin geçtin! Su gibi sabırlı, köz gibi sıcaksın.', 'Kaldır fenerini. Vadi gün batımını özledi!'],
        seal: 'Kaya Mührü',
        next: [
          'İşte bu! Bacaların gölgesi bile neşelendi.',
          "Kuzeydeki kemerden Kristal Mağara'ya girilir. Yıldız orada yaşar, geceleri yıldız sayar.",
          'O pelerinliler korkuyor evlat. Kötü değiller, korkuyorlar. Bunu aklından çıkarma.',
        ],
        gift: [
          ['altin_yag', 5],
          ['baklava', 2],
          ['cay', 2],
        ],
        after: 'Kuzeydeki kemer mağaraya çıkar. Fenerini yanından ayırma.',
        again: 'Dizlerim iyileşti! Şimdi görürsün, hadi bir el daha!',
      }),
      shop('vadi', 'hayri', 8.3, 7.1, -2.6, 'Yine karşılaştık! Tüccar dediğin yolu kısa keser.'),
      showQ('gulce', -6.4, 11, 2.6, {
        f: 'q_gulce',
        t: "Şifacı Gülce'ye bir Semavur göster.",
        ok: () => has('semavur'),
        ask: ['Yaşlılara ilaç yapıyorum ama asıl eksik olan sıcak bir çay.', 'Vadide Semavur adında, çay demleyen bir ottomon gezermiş. Bir görsem tarifini sorardım!'],
        wait: "Semavur'u buldun mu? Kuzey yamacında, bacaların arasında dolaşırmış.",
        done: ['Mmm, tavşan kanı! Tarifini de verdi, ne kibar ottomon!'],
        gift: [
          ['cay', 3],
          ['ceviz', 1],
        ],
        after: 'Çay var, sohbet var. Daha ne olsun?',
      }),
    ],
    obj: [
      izO(0),
      izO(1),
      izO(2),
      {
        id: 'tepegoz',
        x: -20,
        z: -30,
        r: 2.6,
        t: 'Yaklaş',
        ic: 'konus',
        look: 'leg',
        sp: 'tepegoz',
        if: () => fl('son') && !fl('leg_tepegoz'),
        do: async A =>
          A.legend('tepegoz', 48, 1.6, [
            'Kocaman bir dev, dizlerini kucaklamış oturuyor. Tek gözü yaşlı.',
            '"Bana... masal... anlat..." diyor. Sonra utanıp ayağa kalkıyor. Belki önce oynamak ister!',
          ]),
      },
    ],
  },
  magara: {
    enter: async A => {
      if (!fl('magara_giris')) {
        await A.walkIn(P.yildiz, 1.5, 33.5);
        await A.say(P.yildiz, 'Tam hesapladığım gibi: yüz on dört adım. Hoş geldin {ad}.');
        await A.say(P.yildiz, 'Ben Yıldız. Gökyüzünü en iyi yerin altından okurum; burada kristaller yıldız gibi dizilir.');
        await A.say(P.yildiz, 'Lonca, dört büyük kristali susturdu. Doğru sırayla uyanırlarsa göldeki fenere yol açılır.');
        await A.say(P.yildiz, `Sırayı ninemden öğrendim: ${TEKER}`);
        await A.say(P.yildiz, 'Sıra şöyle: önce gökyüzü, sonra gül, sonra menekşe, en son çimen. Yani mavi, pembe, mor, yeşil.');
        A.set('magara_giris');
        A.refresh();
        A.save();
      }
    },
    npc: [
      duel('hasan', -14, 18, 1, {
        quest: 1,
        mark: () => isaret('hasan', 'q_hasan', () => kirik() >= 5),
        after: async A => {
          if (fl('q_hasan')) {
            await A.say(P.hasan, 'Bu kırıklardan bir avize yaptım. Karanlıkta gökkuşağı gibi!');
            return;
          }
          if (!fl('q_hasan_a')) {
            await A.say(P.hasan, 'Depremde kristallerin ucu kırıldı, beş parça mağaraya saçıldı. Toplar mısın?');
            A.set('q_hasan_a');
            A.quest('Mağarada beş kristal kırığı topla.');
            A.refresh();
            A.save();
            return;
          }
          if (kirik() >= 5) {
            await A.say(P.hasan, 'Beşi de tamam! Ellerin dert görmesin.');
            A.set('q_hasan');
            A.give('ceviz', 2);
            A.money(600);
            A.sfx('gorev');
            A.save();
          } else await A.say(P.hasan, `Şimdilik ${kirik()} kırık. Yolun kenarlarında parıldarlar, iyi bak.`);
        },
      }),
      duel('derya', 20.4, 13, -2.4),
      duel('sis2', -23, -10, 0.3),
      {
        tr: 'aras2',
        x: 1,
        z: -28,
        ry: 0,
        if: () => fl('magara_giris') && !fl('t_aras2'),
        pre: async A => {
          await A.say(P.aras, "{ad}! Az önce Gece Hanım'ı gördüm. Tek başına, karanlıkta oturuyordu.");
          await A.say(P.aras, 'Bağırmadı bile. "Işık olmazsa gölge de olmaz" dedi, sonra sisin içinde kayboldu.');
          await A.say(P.aras, 'İçim bir garip oldu. Bir düello iyi gelir, ne dersin?');
        },
        odul: [
          ['baklava', 1],
          ['altin_yag', 3],
        ],
        post: A => A.say(P.aras, 'Kaleye giden yolu ben de arayacağım. Orada buluşalım, söz mü?'),
      },
      keeper('yildiz', [1.6, 1.8, 0], 'yildiz', {
        f: 'f_magara',
        ready: () => kr() >= 4,
        wait: ['Kristaller henüz susuyor. Mavi, pembe, mor, yeşil. Gökyüzü, gül, menekşe, çimen.'],
        pre: ['Şarkıyı duydun mu? Bin yıldır kimse çalmamıştı.', 'Hesaplarıma göre kazanma ihtimalin yüzde elli bir. O yüzde birin adı da ottomonların. Başlayalım mı?'],
        win: ['Yüzde yüz... Yıldızlar yanılmaz, ama bazen şaşırtır.', 'Fenerini kaldır. Mağaranın da bir gökyüzü olsun.'],
        seal: 'Yıldız Mührü',
        next: [
          'Ne kadar parlak... Artık uyumak için bahanem kalmadı.',
          "Kuzey kapısı seni Ak Doruk'a çıkarır. Ayaz orada, buzların içinde uyuyor. Üç meşale yanmadan uyanmaz.",
          "Gece Hanım'ın yıldızını da gördüm haritamda. Sönük değil, yalnızca bulutların arkasında.",
        ],
        gift: [
          ['gok_yag', 2],
          ['baklava', 2],
          ['ayran', 3],
        ],
        after: 'Bu gece yedi yıldız kaydı, yedisi de dilek tuttu.',
        again: 'Yeni hesaplarım var. Bu kez yüzde elli iki diyorum!',
      }),
      shop('magara', 'zeynep', 6.3, 33.2, -2.4, 'Mağarada bile dükkân açtım, inanabiliyor musun?'),
    ],
    obj: [
      crystal(0),
      crystal(1),
      crystal(2),
      crystal(3),
      ...K5.map(([x, z], i) => ({
        id: 'kirik' + i,
        x,
        z,
        r: 1.6,
        t: 'Al',
        ic: 'el',
        look: 'parilti',
        if: () => fl('q_hasan_a') && !fl('kirik' + i),
        do: async A => {
          A.set('kirik' + i);
          S.fl.kirik = kirik() + 1;
          A.sfx('hazine');
          await A.say(null, `Bir kristal kırığı buldun. (${kirik()}/5)`);
          A.refresh();
          A.save();
        },
      })),
      {
        id: 'sahmeran',
        x: 0,
        z: -27,
        r: 2.6,
        t: 'Yaklaş',
        ic: 'konus',
        look: 'leg',
        sp: 'sahmeran',
        if: () => fl('son') && !fl('leg_sahmeran'),
        do: async A =>
          A.legend('sahmeran', 50, 1.5, [
            'Taşların arasında bir bahçe açmış. Ortasında, altın tacıyla biri sana bakıyor.',
            '"İnsanlara bir kez güvendim, canım yandı. Sen başka mısın? Göster bana."',
          ]),
      },
    ],
  },
  doruk: {
    enter: async A => {
      if (!fl('doruk_giris')) {
        await A.walkIn(P.asli, 2.5, 47.5);
        await A.say(P.asli, 'Hey, dur! O incecik kıyafetle zirveye mi? Al şu atkıyı... Şaka şaka, feneri tutman yeter.');
        await A.say(P.asli, 'Bekçi Ayaz, fenerini korumak için kendini buza kapattı. Üç meşale yanarsa buzlar çözülür.');
        await A.say(P.asli, 'Meşaleler yol boyunca: biri iglolarda, biri batı düzlüğünde, biri de zirvenin altında. Dikkat et, içlerine sis kaçmış.');
        A.set('doruk_giris');
        A.refresh();
        A.save();
      }
    },
    npc: [
      duel('kerem', 5, 38, 0.3, {
        quest: 1,
        mark: () => isaret('kerem', 'q_asli', () => fl('pamuk')),
        after: async A => {
          if (fl('q_asli')) {
            await A.say(P.asli, 'Pamuk artık yanımdan ayrılmıyor. Kulakları da hep çınlıyor!');
            return;
          }
          if (!fl('q_asli_a')) {
            await A.say(P.asli, "Kardelik'im Pamuk, tipide kayboldu. Beyaz karda beyaz tavşan... Nasıl bulacağım?");
            A.set('q_asli_a');
            A.quest("Aslı'nın Kardelik'i Pamuk'u bul.");
            A.refresh();
            A.save();
            return;
          }
          if (fl('pamuk')) {
            await A.say(P.asli, 'Pamuk! Üşümüşsün sen! Çok teşekkür ederim {ad}, bunlar senin.');
            A.set('q_asli');
            A.give('gok_yag', 3);
            A.give('ceviz', 1);
            A.sfx('gorev');
            A.save();
          } else await A.say(P.asli, 'Pamuk donmuş gölün oralarda oynamayı severdi.');
        },
      }),
      duel('ozan', 22, 4.5, 0.2),
      duel('sis3', -17, -20.5, 0.4),
      keeper('ayaz', [2.5, -29.5, 0.1], 'ayaz', {
        f: 'f_doruk',
        ready: () => fires() >= 3,
        wait: ['...', 'Buzun içindeki kişi kıpırdamıyor. Üç meşale de yanmalı.'],
        pre: [
          'Ne kadar... uyumuşum?',
          'Lonca geldiğinde feneri korumanın tek yolu buydu. Soğuk, her şeyi olduğu gibi saklar.',
          'Ama saklamak, yaşamak değilmiş. Göster bana: ateşin bu buzu eritecek kadar sıcak mı?',
        ],
        win: ['Eridim. Yıllar sonra ilk kez... sıcak.', 'Kaldır fenerini. Doruk yeniden görünsün.'],
        seal: 'Kar Mührü',
        next: [
          'Gökyüzü yeniden dans ediyor.',
          "Gece Hanım'ı tanırdım. Kalenin bekçisiydi. Karanlıktan korkan çocuklara masal anlatırdı.",
          'Bir gece uyuyakaldı ve feneri söndü. Kendini hiç affetmedi. Git ona, yalnız bırakma.',
        ],
        gift: [
          ['gok_yag', 3],
          ['mesir', 1],
          ['ayran', 3],
        ],
        after: 'Kale kuzeyde. İçeri girmeden önce ottomonlarını dinlendir.',
        again: 'Kalbim artık daha hızlı atıyor. Bir düello daha, lütfen.',
      }),
      shop('doruk', 'hayri', 25.5, 8, 1.2, 'Soğukta ticaret zor ama çay sıcak! Kaleye gitmeden stokla.'),
      {
        who: 'aras',
        x: 3,
        z: -45,
        ry: 0,
        if: () => fl('f_doruk') && !fl('f_kale'),
        talk: async A => {
          await A.say(P.aras, 'Söz verdiğim gibi buradayım. Kale şurada... İçim ürperiyor.');
          await A.say(P.aras, 'Ben ottomonlarını dinlendireyim, sen nefeslen.');
          await A.rest();
        },
      },
    ],
    obj: [
      torch(0, 'kardelik', 34),
      torch(1, 'buzag', 35),
      torch(2, 'karayaras', 36),
      {
        id: 'pamuk',
        x: -30,
        z: 27,
        r: 2,
        t: 'Pamuk?',
        ic: 'pati',
        look: 'yaren',
        sp: 'kardelik',
        if: () => fl('q_asli_a') && !fl('pamuk'),
        do: async A => {
          A.cry('kardelik');
          A.set('pamuk');
          await A.say(null, 'Küçük Kardelik seni görünce sevinçle zıpladı! Pamuk peşine takıldı.');
          A.refresh();
          A.save();
        },
      },
      {
        id: 'tulpar',
        x: -26,
        z: -4,
        r: 2.8,
        t: 'Yaklaş',
        ic: 'konus',
        look: 'leg',
        sp: 'tulpar',
        if: () => fl('son') && !fl('leg_tulpar'),
        do: async A =>
          A.legend('tulpar', 50, 1.5, [
            'Kanatlarından yıldız tozu dökülen bir at, karların üstünde duruyor.',
            'Sana bakıp ön ayağını yere vurdu. "Yetişebilir misin?" der gibi...',
          ]),
      },
    ],
  },
  kale: {
    enter: async A => {
      if (!fl('kale_giris')) {
        await A.say(null, 'Burada renk yok. Yalnızca sis ve uzaktan gelen bir ninni...');
        A.set('kale_giris');
        A.save();
      }
    },
    gates: [{ x: 0, z: -31.5, r: 6.5, if: () => guards() < 3, t: 'Kalenin kapısını sis tutuyor. Üç muhafız yenilmeden açılmaz.' }],
    npc: [
      duel('muhafiz1', 0, 27, 0, { block: 1 }),
      duel('muhafiz2', 0, -3, 0, { block: 1 }),
      duel('muhafiz3', 0, -13, 0, { block: 1 }),
      shop('kale', 'hayri', 5.5, 39, -2.3, 'Ben mi? Nereye gidersen oradayım. Ticaretin sırrı bu!'),
      {
        who: 'gece',
        x: 0,
        z: -29.5,
        ry: 0,
        if: () => !fl('f_kale'),
        mark: () => 'unlem',
        talk: async A => {
          if (!fl('t_gece')) {
            await A.say(P.gece, 'Demek beş feneri yakan sensin. Işığın gözlerimi acıtıyor.');
            await A.say(P.gece, 'Işık varsa gölge de vardır. Gölge varsa korku. Ben kimse korkmasın istedim.');
            await A.say(P.gece, 'Bütün fenerler sönerse gölgeler de kaybolur. Herkes sessizce uyur. Kötü mü bu?');
            await A.say(P.gece, 'Hayır diyeceksin. Biliyorum. O zaman beni durdurmayı dene!');
            if ((await A.ask(['Seni yalnız bırakmayacağım!', 'Önce hazırlanayım'])) !== 0) return;
            if (!(await A.duel('gece'))) return;
            await A.say(P.gece, 'Ottomonların yoruldu, yaralandı... ama hâlâ yanındalar. Benimki o gece... yanımda kimse yoktu.');
            A.save();
          }
          await A.karabasan();
        },
      },
    ],
    obj: [
      { id: 'kule', x: 4.5, z: -26, r: 2.2, t: 'Bin Bir Gece', ic: 'yildiz', look: 'parilti', if: () => fl('son'), do: async A => A.tower() },
      {
        id: 'anka',
        x: 0,
        z: -17,
        r: 2.8,
        t: 'Yaklaş',
        ic: 'konus',
        look: 'leg',
        sp: 'anka',
        if: () => fl('leg_tulpar') && fl('leg_sahmeran') && fl('leg_tepegoz') && !fl('leg_anka'),
        do: async A =>
          A.legend('anka', 54, 1.6, [
            'Kalenin avlusu gün doğumu gibi aydınlık. Zümrüdüanka sütunların arasına konmuş.',
            '"Yedi feneri yaktın, üç efsaneyle dost oldun. Şimdi benimle uçmaya hazır mısın?"',
          ]),
      },
    ],
  },
};
