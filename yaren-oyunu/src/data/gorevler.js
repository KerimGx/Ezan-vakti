// Var olan bütün yan görevlerin kaydı: ne, kim, nerede, ne kadar kaldı, ne kazandırır
import { S, fl, has, beadN, gotN } from '../game/state.js';
import { SIDE, LEG, K5, STORY } from './story.js';
import { KAYIPLAR, KAYIP, EFSANE, KITAP, kayipAdim } from './story2.js';
import { GOREV, OZET, eski, gorevEkle, gBul } from './gorev.js';
import { VAHSI, BALIK } from './yasam.js';
import { SPECIES } from './species.js';
import { KIDS } from '../game/camihayat.js';
import { SEHIR, Kl, kulN } from '../game/kultur.js';
import { camiId } from '../world/camiler.js';
import { ZONES, outer } from '../world/zones.js';
import { PLACES } from './places.js';
import { umreAdim } from '../game/umre.js';
import { VAKIT, kildi } from '../game/vakit.js';
const yer = (z, x, y, r) => ({ z, x, y, r }),
  uzak = z => globalThis.F?.durak?.(z) ?? 0,
  /** listeden gidilebilen en yakın yer (durak sayısına göre) */
  yakin = L => {
    let b = null,
      d = 1e9;
    for (const q of L) {
      const u = uzak(q.z);
      if (u < d) {
        d = u;
        b = q;
      }
    }
    return b;
  };
/** bu türlerden biriyle karşılaşılabilecek en yakın yer (geniş alan: r) */
export const yuva = (...sp) => {
  const L = [];
  for (const z in VAHSI) for (const g of VAHSI[z]) if (g.t.some(q => sp.includes(q[0]))) L.push({ z, x: g.x, y: g.z, r: g.r });
  return yakin(L);
};
/** olta atılacak kıyılar: liman iskelesi, köyün göleti, bozkırın tuz gölü */
/** diyarda bulunmamış boncuk sayısı */
const kalanBon = z => PLACES[z]?.bead?.filter((_, i) => !S.beads[`${z}_${i}`]).length || 0,
  burada = () => outer(globalThis.F?.zone || 'koy');
/** camide imamın yeri */
const IMAM = [-2.5, -4.85];
const KIYI = { koy: [-16.5, -18.5, 5.5], liman: [5, 15, 4.4], bozkir: [19.6, 20.6, 4.4] };
const alindi = f => fl(f + '_a'),
  gor = z => () => fl('v_' + z);
/** birine bir yaren göster */
const goster = (id, n, kim, dis, H, sp, t, odul) => ({
  id,
  n,
  kim,
  odul,
  grup: 'gonul',
  acik: gor(dis),
  t: () =>
    !alindi(id)
      ? `${kim} seninle konuşmak istiyor.`
      : sp.some(has)
        ? `Aradığı ottomon sende. ${kim} seni bekliyor, git göster.`
        : `${t} bul, onunla bağ kur, sonra ${kim} görsün.`,
  hedef: () => (!alindi(id) || sp.some(has) ? H : yuva(...sp)),
});
/** düellodan sonra verilen, bir şey buldurma görevi */
const buldur = (id, n, kim, tr, H, bul, t, odul, ileri) => ({
  id,
  n,
  kim,
  odul,
  grup: 'gonul',
  acik: () => fl('v_' + H.z) && !!(!tr || fl('t_' + tr)),
  t: () => (!alindi(id) ? `${kim} yardım istiyor. Onunla konuş.` : bul() ? t : `Tamam! Şimdi ${kim} ile konuş.`),
  hedef: () => (alindi(id) && bul()) || H,
  ileri: () => (alindi(id) ? ileri?.() : null),
});
const BON = [5, 12, 20, 35, 50],
  AKV = [5, 12, 20, 32, 44],
  tur = () => Object.keys(S.balik || {}).length,
  boy = () => Math.max(0, ...Object.values(S.balik || {}).map(b => b.max)),
  kabuk = () => S.inv.kabuk || 0,
  tut = () => S.n.tut || 0,
  bekci = [
    ['lale', 'ova', 2.4, -37, 'Lale'],
    ['poyraz', 'teras', 35.5, -30.5, 'Poyraz'],
    ['kaya', 'vadi', 32.5, -26, 'Usta Kaya'],
    ['yildiz', 'magara', 1.6, 1.8, 'Yıldız'],
    ['ayaz', 'doruk', 2.5, -29.5, 'Ayaz'],
    ['piri', 'liman', 38.8, 32.2, 'Piraye Kaptan'],
    ['yaprak', 'orman', 2.8, 38.4, 'Yaprak Ana'],
    ['elvan', 'bozkir', 5.2, 38.6, 'Yörük Elvan'],
  ],
  rovN = () => bekci.filter(b => fl('t_' + b[0] + '2')).length,
  // yalnız feneri yanan bekçi yeniden düello eder
  rov = () => yakin(bekci.filter(b => fl('f_' + b[1]) && !fl('t_' + b[0] + '2')).map(b => ({ z: b[1], x: b[2], y: b[3], n: b[4] })));
gorevEkle(
  // ---------- kayıp fenerler
  ...KAYIP.map(f => ({
    id: f,
    n: `Kayıp fener: ${KAYIPLAR[f].n}`,
    kim: { f_liman: 'Piraye Kaptan', f_orman: 'Yaprak Ana', f_bozkir: 'Yörük Elvan' }[f],
    grup: 'fener',
    alindi: () => fl(KAYIPLAR[f].z + '_giris'),
    acik: () => fl('harita10') || fl('son') || fl('v_' + KAYIPLAR[f].z),
    t: () => kayipAdim(f).t,
    hedef: () => kayipAdim(f),
    ileri: () => kayipAdim(f).k || null,
    odul: 'Bir fener ışığı, bekçinin mührü, armağanlar. Üçü yanınca cemreler uyanır.',
  })),
  // ---------- gönül: kişilerin hikâyesi
  goster('q_ece', "Ece'nin merakı", 'Ece', 'koy', yer('koy', 10, 6.5), ['piril', 'pervane'], 'Karnı fener gibi yanan bir Pırıl', [
    ['altin_yag', 3],
    ['lokum', 2],
  ]),
  goster('q_riza', 'Sürünün bekçisi', 'Çiftçi Rıza', 'ova', yer('ova', -45.5, 9), ['kangalcik', 'kayakangal'], 'Uykulu gözlü bir Kangalcık', [
    ['borek', 3],
    ['cay', 1],
  ]),
  goster('q_gulce', 'Bir bardak çay', 'Şifacı Gülce', 'vadi', yer('vadi', -6.4, 11), ['semavur'], 'Çay demleyen bir Semavur', [
    ['cay', 3],
    ['ceviz', 1],
  ]),
  goster('q_simit', 'Susamın sesi', 'Fırıncı Nazmi', 'o_simit', yer('o_simit', 1.3, -1.6), ['simitan'], 'Kabuğu susamlı bir Simitan', [
    ['simit', 8],
    ['borek', 3],
    ['ceviz', 1],
  ]),
  goster('q_marangoz', 'Dişli usta', 'Marangoz Rüstem', 'o_marangoz', yer('o_marangoz', -0.2, -1.4), ['kunduzan'], "Fısıltı Ormanı'ndan bir Kunduzan", [
    ['ceviz', 2],
    ['altin_yag', 3],
    ['akce', 500],
  ]),
  goster('q_ciftlik', 'Çiftliğin saati', 'Çiftçi Emine', 'o_ciftlik', yer('o_ciftlik', -0.6, 0.9), ['civcan', 'horozan'], 'Sesi gür bir Civcan', [
    ['borek', 4],
    ['ayran', 3],
    ['altin_yag', 2],
  ]),
  buldur(
    'q_temel',
    'Uğurlu olta',
    'Temel Reis',
    'temel',
    yer('teras', 26.5, 23.2),
    () => !fl('olta') && yer('teras', 19, 30),
    'Kumsaldaki palmiyelerin dibinde kırmızı mantarlı oltayı bul.',
    [
      ['gok_yag', 2],
      ['akce', 300],
    ],
  ),
  buldur(
    'q_hasan',
    'Kristal kırıkları',
    'Kristalci Hasan',
    'hasan',
    yer('magara', -14, 18),
    () => {
      const i = K5.findIndex((_, i) => !fl('kirik' + i));
      return i >= 0 && yer('magara', ...K5[i]);
    },
    'Mağarada parıldayan beş kristal kırığını topla.',
    [
      ['ceviz', 2],
      ['akce', 600],
    ],
    () => [S.fl.kirik || 0, 5],
  ),
  buldur(
    'q_asli',
    'Kayıp Pamuk',
    'Dağcı Aslı',
    'kerem',
    yer('doruk', 5, 38),
    () => !fl('pamuk') && yer('doruk', -30, 27),
    "Donmuş gölün oralarda oynayan Kardelik Pamuk'u bul.",
    [
      ['gok_yag', 3],
      ['ceviz', 1],
    ],
  ),
  buldur(
    'q_mese',
    'Kuş düdüğü',
    'Ormancı Meşe',
    null,
    yer('o_kulube', 0.9, 0.4),
    () => !fl('balta') && yer('orman', 19.6, -20.4),
    'Kulübenin kuzeydoğusunda, devrilmiş kütüğün yanında tahta düdüğü ara.',
    [
      ['ceviz', 1],
      ['gok_yag', 1],
      ['akce', 400],
    ],
  ),
  {
    id: 'q_comlek',
    n: 'Çarkın başında',
    kim: 'Çömlekçi Galip',
    grup: 'gonul',
    alindi: gor('o_comlek'),
    acik: gor('vadi'),
    t: 'Çömlekçi Galip ile çarkın başına geç. Dört halkadan en az üçünü yakala.',
    hedef: () => yer('o_comlek', 1.3, 0.4),
    odul: 'Çömlekten çıkan sürpriz bir ottomon',
  },
  {
    id: 't_aras3',
    n: 'Bitmeyen hesap',
    kim: 'Aras',
    grup: 'gonul',
    alindi: () => fl('son'),
    t: 'Aras köyde seni bekliyor. Son bir düello istiyor.',
    hedef: () => yer('koy', 5.5, 3.8),
    odul: [['ceviz', 3]],
  },
  {
    id: 'rovans',
    n: 'Bekçilerle rövanş',
    kim: 'Fener bekçileri',
    grup: 'gonul',
    alindi: () => fl('son'),
    bitti: () => rovN() >= bekci.length,
    t: () => {
      const b = rov();
      return b ? `Bekçiler yeniden düello istiyor. Sırada ${b.n} var.` : 'Kalan bekçiler önce kendi fenerlerinin yanmasını bekliyor.';
    },
    hedef: () => rov(),
    ileri: () => [rovN(), bekci.length],
    odul: 'Her bekçiden 2 Bilge Cevizi ve 2 Gök Yağı',
  },
  // ---------- diyarın yan görevleri
  {
    id: 'q_boncuk',
    n: 'Kayıp boncuklar',
    kim: 'Hatice Nine',
    grup: 'diyar',
    alindi: () => beadN() > 0,
    acik: gor('koy'),
    t: () => {
      const i = BON.findIndex((n, i) => beadN() >= n && !fl('b_' + i)),
        n = BON.find(n => n > beadN());
      return i >= 0
        ? 'Hatice Nine armağanını hazırladı. Boncukları ona götür.'
        : `Mavi ışıldayan nazar boncuklarını topla.${n ? ` ${n} olunca Hatice Nine'ye uğra.` : ''} ${kalanBon(burada()) ? `Bu diyarda ${kalanBon(burada())} tane saklı.` : 'Bu diyardakiler tamam.'}`;
    },
    hedef: () =>
      BON.some((n, i) => beadN() >= n && !fl('b_' + i))
        ? yer('koy', -9.4, 9.2)
        : yakin(
            Object.keys(PLACES)
              .filter(kalanBon)
              .map(z => ({ z })),
          ),
    ileri: () => [Math.min(50, beadN()), 50],
    odul: '5, 12, 20, 35 ve 50 boncukta ayrı ayrı armağan',
  },
  {
    id: 'q_hazine',
    n: "Piraye Kaptan'ın haritası",
    kim: 'Piraye Kaptan',
    grup: 'diyar',
    acik: gor('o_reis'),
    t: () =>
      !alindi('q_hazine')
        ? 'Kaptanın evinde, masanın üstünde yarım bir define haritası duruyor.'
        : !fl('haz1')
          ? 'İlk işaret: "Mendireğin ucunda, taşların en yaşlısı."'
          : !fl('haz2')
            ? 'İkinci işaret: "Ağaçların hocası yedi taşın ortasında oturur."'
            : 'Son işaret: "Taştan krallar nöbet tutar, hazine onların gölgesinde."',
    hedef: () => (!alindi('q_hazine') ? yer('o_reis', 0.3, 0.1) : !fl('haz1') ? yer('liman', 41, 32) : !fl('haz2') ? yer('orman', 0, 39.6) : yer('bozkir', 38, -45.6)),
    ileri: () => (alindi('q_hazine') ? [['haz1', 'haz2', 'haz3'].filter(fl).length, 3] : null),
    odul: 'Hazinenin kendisi: nadir bir ottomon, 3 Bilge Cevizi, 2 Gök Yağı, 1500 akçe',
  },
  {
    id: 'q_kitap',
    n: 'Fener defterleri',
    kim: 'Eski bekçiler',
    grup: 'diyar',
    acik: () => KITAP.some(z => fl('v_o_f' + z)),
    t: () =>
      KITAP.some(z => !fl('ktp_' + z) && fl(z === 'koy' ? 'son' : 'f_' + z))
        ? 'Yanan fenerlerin içine gir, defterdeki sayfayı oku.'
        : 'Kalan sayfalar henüz yanmayan fenerlerin içinde.',
    hedef: () =>
      yakin(
        KITAP.filter(z => !fl('ktp_' + z) && fl(z === 'koy' ? 'son' : 'f_' + z)).map(z =>
          z === 'kale' ? yer('o_saray', -2.4, -3.6) : z === 'magara' ? yer('o_fmagara', 2.7, 1.1) : yer('o_f' + z, 2.3, -1.3),
        ),
      ),
    ileri: () => [KITAP.filter(z => fl('ktp_' + z)).length, KITAP.length],
    odul: 'Yıldızlardan gelen bir ottomon: Evrencik',
  },
  {
    id: 'q_umre',
    n: 'Umre yolculuğu',
    kim: 'Kervancı Bekir',
    grup: 'diyar',
    alindi: () => fl('mk_kervan') || fl('mk_giris') || S.umre?.a > 0,
    acik: () => fl('t_aras0'),
    t: () =>
      umreAdim()?.t ||
      (!fl('mk_kervan') && !fl('mk_giris')
        ? 'Köyün güneyinde Kervancı Bekir hacı adaylarını bekliyor.'
        : "Hicaz Yolu'nun ortasındaki beyaz mescitte, mîkatta ihrama gir."),
    hedef: () => umreAdim() || (uzak('yol_mekke') > 6 || (!fl('mk_kervan') && !fl('mk_giris')) ? yer('koy', 16, 26) : yer('yol_mekke', 19.6, -14)),
    ileri: () => (S.umre?.a > 0 ? [S.umre.a - 1, 5] : null),
    odul: 'Gönül huzuru ve haber getiren bir ottomon: Hüthüt',
  },
  // ---------- uğraşlar
  {
    id: 'q_olta',
    n: 'İlk olta',
    kim: 'Can',
    grup: 'usta',
    alindi: () => alindi('q_olta') || !!S.olta,
    acik: () => fl('t_aras0'),
    t: () =>
      !S.olta ? "Göletin başındaki Can'ın sana bir teklifi var." : tut() < 3 ? 'Suya dön, "Olta At"a dokun. Üç balık tut.' : "Göletin başındaki Can'a haber ver.",
    hedef: () => (S.olta && tut() < 3 ? yer('koy', ...KIYI.koy) : yer('koy', -13.6, -11.6)),
    ileri: () => (S.olta ? [Math.min(3, tut()), 3] : null),
    odul: [
      ['kabuk', 6],
      ['altin_yag', 2],
    ],
  },
  {
    id: 'q_usta',
    n: 'Ay ışığından misina',
    kim: 'Oltacı Usta',
    grup: 'usta',
    acik: () => S.olta === 2,
    t: () =>
      !alindi('q_usta')
        ? "Uğurlu Olta'yı Oltacı Usta'ya göster."
        : kabuk() < 40
          ? 'Balık tut, kırk Sedef Kabuk biriktir.'
          : "Kırk Sedef Kabuk tamam. Oltacı Usta'ya götür.",
    hedef: () => (!alindi('q_usta') || kabuk() >= 40 ? yer('o_olta', 0, -2.45) : yer('liman', ...KIYI.liman)),
    ileri: () => (alindi('q_usta') ? [Math.min(40, kabuk()), 40] : null),
    odul: 'Derin suların kapısını açan Yakamoz Oltası',
  },
  {
    id: 'q_akv',
    n: 'Yakamoz Akvaryumu',
    kim: 'Balıkbilimci Selin',
    grup: 'usta',
    alindi: () => fl('selin'),
    acik: gor('liman'),
    t: () =>
      !fl('selin')
        ? 'Selin, limandaki akvaryumda seninle tanışmak istiyor.'
        : AKV.some((n, i) => tur() >= n && !fl('akv_' + i))
          ? "Yeni türleri Selin'e anlat, armağanını al."
          : `Farklı balık türleri tut. ${AKV.find(n => n > tur()) || 44} tür olunca Selin'e uğra.`,
    hedef: () => (!fl('selin') || AKV.some((n, i) => tur() >= n && !fl('akv_' + i)) ? yer('o_akvaryum', -2.2, 1.9) : balikYeri()),
    ileri: () => (fl('selin') ? [Math.min(44, tur()), 44] : null),
    odul: '5, 12, 20, 32 ve 44 türde ayrı ayrı armağan, bir de ottomon',
  },
  {
    id: 'q_pazar',
    n: 'Yetmişlik',
    kim: 'Lokantacı Dursun',
    grup: 'usta',
    acik: gor('o_balik'),
    t: () =>
      boy() >= 70
        ? "Yetmişliği tuttun! Lokantacı Dursun'a anlat."
        : !alindi('q_pazar')
          ? 'Lokantacı Dursun ile konuş.'
          : `Yetmiş santimden büyük bir balık tut. En büyüğü ${boy()} cm.`,
    hedef: () => (boy() >= 70 || !alindi('q_pazar') ? yer('o_balik', 0.4, -1.7) : yer('liman', ...KIYI.liman)),
    odul: [
      ['baklava', 2],
      ['kabuk', 8],
      ['akce', 500],
    ],
  },
  {
    id: 'kul_tam',
    n: "Anadolu'nun renkleri",
    kim: 'On şehrin ustaları',
    grup: 'usta',
    alindi: () => !!S.kul && kulN() > 0,
    acik: () => fl('t_aras0'),
    t: () => {
      const q = kulYer();
      return q
        ? q.usta
          ? `${ZONES[q.z].name}: ustanın yanına otur, zanaatını öğren.`
          : `${ZONES[q.z].name}: halkanın yanına git, oyuna katıl.`
        : 'On şehrin oyununu ve zanaatını öğren.';
    },
    hedef: () => kulYer(),
    ileri: () => [S.kul ? kulN() : 0, 20],
    odul: [
      ['akce', 5000],
      ['altin_yag', 5],
      ['ceviz', 3],
    ],
  },
  {
    id: 'q_vakit',
    n: 'Beş vaktin ışığı',
    kim: 'İmamlar',
    grup: 'usta',
    alindi: () => fl('imam0'),
    acik: () => fl('t_aras0'),
    t: () => (fl('imam0') ? 'Bir günde beş vakit namazın hepsini kıl: camide ya da yolda seccadenle.' : 'Köyün camisine uğra, Harun Hoca ile tanış.'),
    hedef: () => (fl('imam0') ? yakin(KIDS.map(z => yer(camiId(z), 0.5, STORY[camiId(z)].obj[0].z))) : yer(camiId('koy'), ...IMAM)),
    ileri: () => (S.nam ? [VAKIT.filter(kildi).length, 5] : null),
    odul: 'Huzur ve günün armağanı',
  },
  {
    id: 'q_cami',
    n: 'On şehrin kubbesi',
    kim: 'İmamlar',
    grup: 'usta',
    alindi: () => fl('imam0'),
    t: () => (KIDS.every(z => fl('v_' + camiId(z))) ? 'On camiyi de gördün! Herhangi bir caminin imamıyla konuş.' : 'Her şehrin camisine gir, imamıyla tanış.'),
    hedef: () => {
      const L = KIDS.filter(z => !fl('v_' + camiId(z)));
      return yakin((L.length ? L : KIDS).map(z => yer(camiId(z), ...IMAM)));
    },
    ileri: () => [KIDS.filter(z => fl('v_' + camiId(z))).length, KIDS.length],
    odul: [
      ['gok_yag', 3],
      ['ceviz', 2],
      ['akce', 1500],
    ],
  },
  // ---------- efsaneler
  ...[
    ['tulpar', "Ak Doruk'ta geceleri kanat sesi duyuluyor.", 'doruk'],
    ['sahmeran', "Kristal Mağara'nın derininde bir bahçe açılmış.", 'magara'],
    ['tepegoz', "Peri Vadisi'nde yalnız bir dev, masal bekliyor.", 'vadi'],
  ].map(([k, t, z]) => efsane(k, t, z, ...LEG[k], () => fl('son'))),
  ...EFSANE.map(([k, t, z, x, y]) =>
    efsane(
      k,
      t,
      z,
      x,
      y,
      {
        anka: () => fl('leg_tulpar') && fl('leg_sahmeran') && fl('leg_tepegoz'),
        cemresu: () => fl('f_liman'),
        cemretoprak: () => fl('f_orman'),
        cemreyel: () => KAYIP.every(fl),
        nemrutan: () => fl('f_bozkir') && fl('son'),
      }[k],
    ),
  ),
  efsane(
    'vangol',
    "Tuz Gölü'nün dibinde kadim bir gölge yüzüyor. Yakamoz Oltası ile derine at.",
    'bozkir',
    KIYI.bozkir[0],
    KIYI.bozkir[1],
    () => S.olta === 3 && fl('v_bozkir'),
  ),
  {
    ...efsane('karabasan', 'Gece Hanım\'ın "Bin Bir Gece" sınavında beş gece dayan.', 'kale', 4.5, -26, () => fl('son')),
    n: 'Bin Bir Gece',
    kim: 'Gece Hanım',
    ileri: () => [Math.min(5, S.tower || 0), 5],
    odul: 'Avucuna sığan bir korku: Karabasan',
  },
  {
    id: 'defter',
    n: 'Ottomon Defteri',
    kim: 'Nuri Dede',
    grup: 'efsane',
    alindi: () => fl('son'),
    bitti: () => gotN() >= Object.keys(SPECIES).length,
    t: 'Diyarlardaki bütün ottomonlarla tanış.',
    hedef: () => null,
    ileri: () => [gotN(), Object.keys(SPECIES).length],
  },
);
function efsane(k, t, z, x, y, on) {
  return {
    id: 'leg_' + k,
    n: SPECIES[k].n,
    kim: SPECIES[k].t,
    grup: 'efsane',
    alindi: on,
    t,
    hedef: () => yer(z, x, y),
    odul: `${SPECIES[k].n} ottomonun olur`,
  };
}
/** henüz tutulmamış bir türün yaşadığı en yakın kıyı */
function balikYeri() {
  const L = Object.keys(KIYI).filter(z => BALIK[z] && [...BALIK[z].t, ...(S.olta > 2 ? BALIK[z].dip || [] : [])].some(q => !S.balik?.[q[0]]));
  return yakin((L.length ? L : ['liman']).map(z => yer(z, ...KIYI[z])));
}
/** gidilebilen en yakın şehirde eksik kalan oyun ya da zanaat */
function kulYer() {
  const K = S.kul ? Kl() : { o: {}, z: {} },
    L = [];
  for (const z of SEHIR) {
    if (z === 'kale' && !fl('f_kale')) continue;
    const n = k => STORY[z]?.npc.find(n => n.who === k + z) || {};
    if (!K.o[z]) L.push({ z, x: n('eb_').x, y: n('eb_').z });
    else if (!K.z[z]) L.push({ z, x: n('us_').x, y: n('us_').z, usta: 1 });
  }
  return yakin(L);
}
/** SIDE'a yazılıp kayda geçmemiş görevler (eski düzen) de defterde görünür */
eski.tamamla = () => {
  for (const q of SIDE) if (!gBul(q.f)) GOREV.push({ id: q.f, n: q.n, grup: 'diyar', t: () => q.t, alindi: () => fl(q.f + '_a') || !!q.open?.() });
};
// ---------- hikâyenin özeti: "Şimdiye dek" ----------
OZET.push(
  { t: "Bir gece Çınaraltı'nın feneri de söndü. Nuri Dede sana hiç sönmeyen el fenerini ve bir ottomon emanet etti.", if: () => fl('starter') },
  { t: 'Çocukluk arkadaşın Aras da yola çıktı. İlk düellonuzu çınarın altında yaptınız.', if: () => fl('t_aras0') },
  { t: "Gelincik Ovası'nda üç değirmeni sisten kurtardın, Lale'nin fenerini yaktın. Gelincikler yeniden kızardı.", if: () => fl('f_ova') },
  { t: "Ak Teraslar'da üç inciyi bulup Poyraz'ın kırık merceğini onardın. Deniz turkuaz rengini geri aldı.", if: () => fl('f_teras') },
  { t: "Peri Vadisi'nde Sis Loncası'nın üçlüsünü yendin; Usta Kaya'nın feneri kırk yıl sonra yandı.", if: () => fl('f_vadi') },
  { t: "Kristal Mağara'da taşların şarkısını doğru sırayla çaldın. Yıldız'ın yeraltı göğü ışıdı.", if: () => fl('f_magara') },
  { t: "Ak Doruk'ta üç meşaleyi yaktın, Ayaz buzundan uyandı. Gece Hanım'ın eskiden bir bekçi olduğunu öğrendin.", if: () => fl('f_doruk') },
  { t: "Sis Kalesi'nde Gece Hanım'ı yalnız bırakmadın, Karabasan'ı birlikte küçülttünüz.", if: () => fl('f_kale') },
  { t: 'Köyünün fenerini yaktın. Yedi fener yanıyor, efsaneler uyandı.', if: () => fl('son') },
  { t: "Yakamoz Limanı'nın unutulmuş feneri yeniden denize bakıyor.", if: () => fl('f_liman') },
  { t: "Fısıltı Ormanı'nın fidanları uyandı, ağaçlar yine masal anlatıyor.", if: () => fl('f_orman') },
  { t: "Gökayna Feneri iki kere yanıyor: bir gökte, bir Tuz Gölü'nde.", if: () => fl('f_bozkir') },
);
