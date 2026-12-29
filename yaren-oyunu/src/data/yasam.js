// Kim nerede yaşar: kara grupları, su grupları, huylar, seviye uyarlaması
import { SOYU, SPECIES } from './species.js';
import { ATA } from './evrim.js';
const g = (x, z, r, n, lv, t) => ({ x, z, r, n, lv, t });
const yE = (u, v, ...q) => g(u, v, ...q),
  yN = (u, v, ...q) => g(v, -u, ...q),
  yS = (u, v, ...q) => g(-v, u, ...q);
/** kara grupları. t: [tür, ağırlık] ; lv yoksa bölgenin uyarlanan seviyesi kullanılır */
export const VAHSI = {
  koy: [
    g(
      -30,
      3,
      7,
      3,
      [2, 4],
      [
        ['cikcik', 5],
        ['taklacik', 3],
        ['topragan', 3],
        ['tiktik', 2],
      ],
    ),
    g(
      28,
      -21,
      8,
      3,
      [2, 4],
      [
        ['lokumik', 3],
        ['cikcik', 4],
        ['cezvecik', 2],
        ['simitan', 1.5],
      ],
    ),
    g(
      -8,
      25,
      6,
      3,
      [2, 4],
      [
        ['pofuduk', 3],
        ['cikcik', 3],
        ['testicik', 2.5],
        ['tekirnaz', 1.5],
      ],
    ),
    g(
      17,
      31,
      7,
      3,
      [2, 4],
      [
        ['lokumik', 3],
        ['taklacik', 3],
        ['piril', 1],
        ['tefik', 1.5],
      ],
    ),
  ],
  ova: [
    g(
      -40,
      24,
      11,
      4,
      [4, 6],
      [
        ['gelincik', 5],
        ['leylim', 3],
        ['kangalcik', 2],
        ['karincik', 3],
        ['ugurcan', 3],
      ],
    ),
    g(
      -44,
      -14,
      10,
      4,
      [4, 7],
      [
        ['gelincik', 3],
        ['piril', 4],
        ['kangalcik', 3],
        ['dikencik', 3],
        ['civcan', 2.5],
        ['cekirgen', 1.5],
      ],
    ),
    g(
      22,
      22,
      10,
      4,
      [6, 8],
      [
        ['leylim', 3],
        ['virnil', 3],
        ['vizbal', 3],
        ['ipekcik', 2.5],
        ['gunebak', 2.5],
      ],
    ),
    g(
      43,
      41,
      9,
      4,
      [6, 9],
      [
        ['kangalcik', 3],
        ['piril', 3],
        ['nazarcik', 1],
        ['sipik', 3],
        ['kabarik', 1.5],
        ['davulcan', 2],
      ],
    ),
    g(
      -10,
      44,
      9,
      3,
      [6, 8],
      [
        ['virnil', 4],
        ['nazarcik', 1],
        ['badik', 3],
        ['kemircik', 2.5],
        ['topragan', 2],
      ],
    ),
    g(
      48,
      -38,
      9,
      3,
      [7, 9],
      [
        ['gakgak', 3],
        ['tiftik', 3],
        ['patlicik', 2.5],
        ['tefik', 1],
      ],
    ),
    g(
      -36,
      -44,
      9,
      3,
      [5, 8],
      [
        ['cikcik', 3],
        ['gunebak', 2],
        ['kemircik', 3],
        ['circirnaz', 1.5],
        ['sogancik', 1],
      ],
    ),
  ],
  teras: [
    g(
      22,
      14,
      10,
      4,
      [10, 13],
      [
        ['karetta', 3],
        ['lulesam', 3],
        ['yengiz', 2],
        ['martinaz', 3],
        ['capkinay', 1.5],
      ],
    ),
    g(
      -20,
      24,
      10,
      4,
      [10, 13],
      [
        ['virnil', 3],
        ['leylim', 3],
        ['nazarcik', 2],
        ['bulutcuk', 3],
        ['zeytinik', 3],
        ['suvan', 0.5],
      ],
    ),
    g(
      -8,
      -36,
      10,
      4,
      [12, 15],
      [
        ['nazarcik', 2],
        ['karetta', 2],
        ['travercik', 3],
        ['semendik', 2.5],
        ['esinti', 2],
        ['alkimar', 1.5],
      ],
    ),
    g(
      26,
      -18,
      9,
      4,
      [12, 15],
      [
        ['karetta', 3],
        ['leylim', 2],
        ['yusufcan', 3],
        ['alcik', 2.5],
        ['pamutay', 1.5],
        ['findicik', 0.5],
      ],
    ),
    g(
      -46,
      24,
      8,
      3,
      [13, 16],
      [
        ['bulutcuk', 3],
        ['esinti', 3],
        ['yildizik', 1.5],
        ['evrencik', 0.35],
      ],
    ),
  ],
  vadi: [
    g(
      -42,
      32,
      9,
      4,
      [17, 20],
      [
        ['akrebik', 4],
        ['salyabaca', 3],
        ['balonik', 3],
        ['cakmakik', 3],
        ['testicik', 2],
        ['kozkuzu', 0.5],
      ],
    ),
    g(
      -24,
      -20,
      10,
      4,
      [18, 21],
      [
        ['salyabaca', 3],
        ['cakcakal', 3],
        ['semavur', 2],
        ['kayacan', 2.5],
        ['keklin', 2],
        ['ibrikan', 1.2],
      ],
    ),
    g(
      24,
      12,
      10,
      4,
      [18, 22],
      [
        ['balonik', 3],
        ['akrebik', 3],
        ['cakcakal', 2],
        ['kilimbaga', 2],
        ['kartalik', 2.5],
        ['uckilim', 1.2],
      ],
    ),
    g(
      14,
      -30,
      9,
      4,
      [20, 23],
      [
        ['cakcakal', 3],
        ['semavur', 2],
        ['kilimbaga', 2],
        ['cinicik', 2.5],
        ['kertik', 2.5],
        ['kartalik', 2],
      ],
    ),
  ],
  magara: [
    g(
      -20,
      20,
      8,
      4,
      [24, 27],
      [
        ['yarasis', 4],
        ['akrebik', 2],
        ['golpar', 2],
        ['orsuk', 2.5],
        ['kandilik', 2],
      ],
    ),
    g(
      8,
      -26,
      7,
      4,
      [24, 27],
      [
        ['yarasis', 3],
        ['piril', 2],
        ['cakcakal', 2],
        ['billurcuk', 2.5],
        ['kivrik', 2.5],
      ],
    ),
    g(
      -22,
      -14,
      8,
      4,
      [26, 29],
      [
        ['golpar', 3],
        ['karayaras', 2],
        ['nazarcik', 2],
        ['hilalik', 2.5],
        ['sarkitik', 1.5],
        ['gulyabani', 0.35],
      ],
    ),
    g(
      22,
      -14,
      8,
      4,
      [26, 29],
      [
        ['yarasis', 2],
        ['golpar', 2],
        ['salyabaca', 2],
        ['komuruk', 2.5],
        ['billurcuk', 2],
        ['sarkitik', 1.5],
      ],
    ),
  ],
  doruk: [
    g(
      -8,
      20,
      10,
      4,
      [31, 34],
      [
        ['kardelik', 5],
        ['buzag', 3],
        ['kartopik', 3],
        ['marasik', 2.5],
      ],
    ),
    g(
      44,
      23,
      8,
      4,
      [32, 35],
      [
        ['buzag', 3],
        ['kardelik', 3],
        ['golpar', 2],
        ['mamucuk', 2.5],
        ['karskaz', 1.5],
        ['kangalcik', 1],
      ],
    ),
    g(
      -34,
      6,
      9,
      3,
      [33, 36],
      [
        ['kardelik', 3],
        ['karayaras', 2],
        ['leyleka', 2],
        ['kurtay', 2.5],
        ['kartopik', 2],
      ],
    ),
    g(
      6,
      -10,
      9,
      4,
      [34, 37],
      [
        ['buzag', 3],
        ['kardelen', 1.5],
        ['leyleka', 2],
        ['vasik', 2.5],
        ['mamucuk', 2],
        ['yildizik', 1],
      ],
    ),
  ],
  kale: [
    g(
      -22,
      26,
      8,
      4,
      [39, 42],
      [
        ['karayaras', 4],
        ['golpar', 2],
        ['karapars', 2],
        ['oruk', 2],
        ['hayalbaz', 1.5],
        ['gulyabani', 0.5],
      ],
    ),
    g(
      -24,
      -12,
      8,
      4,
      [40, 43],
      [
        ['nazarhan', 2],
        ['karayaras', 3],
        ['simcakal', 2],
        ['puhucuk', 2],
        ['sirtik', 1.5],
        ['evrencik', 0.35],
      ],
    ),
  ],
  liman: [
    g(-39, 0, 8, 4, 0, [
      ['yengiz', 4],
      ['karetta', 2],
      ['lulesam', 3],
      ['fokul', 3],
      ['kumrak', 3],
    ]),
    g(-34, -28, 10, 4, 0, [
      ['badik', 3],
      ['gakgak', 3],
      ['pofuduk', 3],
      ['tekirnaz', 2],
      ['semendik', 2],
      ['simitan', 1.2],
    ]),
    g(34, -38, 8, 4, 0, [
      ['martinaz', 4],
      ['alcik', 3],
      ['kandilik', 2],
      ['capkinay', 1.5],
      ['circirnaz', 1.5],
    ]),
    g(15, -36, 8, 3, 0, [
      ['kumrak', 3],
      ['martinaz', 3],
      ['yengiz', 2],
      ['hayalbaz', 0.6],
    ]),
  ],
  orman: [
    g(-28, -26, 11, 4, 0, [
      ['sincir', 4],
      ['domdom', 3],
      ['mantarik', 3],
      ['alacan', 2],
    ]),
    g(28, -36, 10, 4, 0, [
      ['tilkuyruk', 3],
      ['bukalim', 3],
      ['puhucuk', 2],
      ['cayan', 1.5],
      ['kirkpabuc', 1.5],
    ]),
    g(-34, 0, 9, 4, 0, [
      ['lalecik', 4],
      ['alacan', 3],
      ['oruk', 2],
      ['tavusnaz', 1.5],
      ['kokarcicek', 1.5],
    ]),
    g(38, 4, 9, 4, 0, [
      ['porsun', 3],
      ['gergedik', 2.5],
      ['puhucuk', 2],
      ['kabakandil', 1.5],
      ['kaplanur', 0.35],
    ]),
    g(12, 25, 7, 4, 0, [
      ['mandacik', 3],
      ['yusufcan', 3],
      ['kunduzan', 2],
      ['semendik', 2],
      ['mantarik', 2],
    ]),
    g(-34, 38, 8, 3, 0, [
      ['tilkuyruk', 3],
      ['oruk', 2],
      ['porsun', 2],
      ['findicik', 0.5],
      ['kaplanur', 0.4],
    ]),
  ],
  bozkir: [
    g(-46, 11, 8, 4, 0, [
      ['taycik', 3],
      ['devecan', 3],
      ['tarlakac', 1.5],
      ['karakulik', 1.5],
      ['kabarik', 1],
    ]),
    g(20, -16, 9, 4, 0, [
      ['tuzcuk', 3],
      ['kertik', 3],
      ['travercik', 2],
      ['magmacik', 2],
    ]),
    g(42, -26, 9, 4, 0, [
      ['kelaynik', 3],
      ['aslancik', 2],
      ['sirtik', 1.5],
      ['sandukkan', 1.5],
      ['lambacin', 0.35],
    ]),
    g(-10, 34, 9, 4, 0, [
      ['salkim', 3],
      ['biberik', 3],
      ['narcik', 3],
      ['patlicik', 2],
      ['sogancik', 1],
      ['karpuzan', 1.2],
    ]),
    g(-42, -38, 9, 4, 0, [
      ['cinicik', 2],
      ['carikcik', 1.5],
      ['degirdev', 1.5],
      ['uckilim', 1.2],
      ['sazende', 1.2],
    ]),
    g(30, 42, 9, 3, 0, [
      ['frenkin', 1.5],
      ['tiftik', 3],
      ['davulcan', 2],
      ['sipik', 2],
      ['magmacik', 1.5],
    ]),
  ],
  // yollar (yerel u, v ile)
  yol_ova: [
    yE(
      -42,
      33,
      9,
      4,
      [3, 5],
      [
        ['cikcik', 4],
        ['topragan', 3],
        ['taklacik', 3],
        ['leylim', 1],
      ],
    ),
    yE(
      45,
      -39,
      9,
      4,
      [4, 6],
      [
        ['gelincik', 4],
        ['karincik', 3],
        ['leylim', 2],
        ['civcan', 1.5],
      ],
    ),
    yE(
      4,
      36,
      8,
      3,
      [3, 5],
      [
        ['badik', 3],
        ['ugurcan', 2],
        ['virnil', 2],
      ],
    ),
    yE(
      -24,
      -6,
      8,
      3,
      [3, 5],
      [
        ['lokumik', 3],
        ['cekirgen', 2],
        ['kangalcik', 1.5],
      ],
    ),
    yE(
      48,
      34,
      9,
      3,
      [4, 6],
      [
        ['pofuduk', 3],
        ['gelincik', 3],
        ['tekirnaz', 1.5],
      ],
    ),
  ],
  yol_teras: [
    yN(
      2,
      42,
      9,
      4,
      [8, 11],
      [
        ['zeytinik', 4],
        ['nazarcik', 2],
        ['keklin', 2],
      ],
    ),
    yN(
      -19,
      -38,
      9,
      4,
      [8, 11],
      [
        ['gakgak', 3],
        ['kangalcik', 3],
        ['tiftik', 2],
      ],
    ),
    yN(
      52,
      -36,
      9,
      4,
      [9, 12],
      [
        ['bulutcuk', 3],
        ['leylim', 2],
        ['esinti', 1.5],
        ['zeytinik', 2],
      ],
    ),
    yN(
      -46,
      -14,
      8,
      3,
      [7, 10],
      [
        ['zeytinik', 3],
        ['dikencik', 3],
        ['martinaz', 1.5],
      ],
    ),
    yN(
      18,
      -8,
      8,
      3,
      [8, 11],
      [
        ['ipekcik', 3],
        ['nazarcik', 2],
        ['virnil', 2],
      ],
    ),
  ],
  yol_vadi: [
    yE(
      -13,
      44,
      9,
      4,
      [13, 16],
      [
        ['salkim', 3],
        ['ipekcik', 2],
        ['vizbal', 3],
      ],
    ),
    yE(
      -36,
      -31,
      9,
      4,
      [13, 16],
      [
        ['patlicik', 3],
        ['biberik', 3],
        ['keklin', 2],
      ],
    ),
    yE(
      49,
      -43,
      9,
      4,
      [15, 18],
      [
        ['balonik', 3],
        ['akrebik', 3],
        ['testicik', 2],
      ],
    ),
    yE(
      22,
      6,
      9,
      3,
      [14, 17],
      [
        ['gunebak', 3],
        ['salkim', 2],
        ['tilkuyruk', 1.5],
      ],
    ),
    yE(
      48,
      14,
      8,
      3,
      [15, 18],
      [
        ['balonik', 3],
        ['kayacan', 2],
        ['uckilim', 1],
      ],
    ),
  ],
  yol_magara: [
    yN(
      -35,
      -43,
      7,
      4,
      [21, 23],
      [
        ['cakcakal', 3],
        ['akrebik', 3],
        ['kayacan', 2],
      ],
    ),
    yN(
      -38,
      24,
      7,
      4,
      [21, 24],
      [
        ['kertik', 3],
        ['kilimbaga', 2],
        ['kartalik', 2],
      ],
    ),
    yN(
      52,
      21,
      7,
      4,
      [22, 25],
      [
        ['cakmakik', 3],
        ['yarasis', 3],
        ['semavur', 1.5],
      ],
    ),
    yN(
      -45,
      -16,
      5,
      2,
      [21, 23],
      [
        ['akrebik', 2],
        ['salyabaca', 2],
      ],
    ),
    yN(
      43,
      -21,
      5,
      3,
      [23, 25],
      [
        ['yarasis', 3],
        ['komuruk', 1.5],
        ['billurcuk', 1.5],
      ],
    ),
  ],
  yol_doruk: [
    yN(
      -9,
      42,
      9,
      4,
      [27, 30],
      [
        ['orsuk', 3],
        ['mantarik', 3],
        ['sincir', 2],
      ],
    ),
    yN(
      30,
      -38,
      9,
      4,
      [29, 32],
      [
        ['vasik', 3],
        ['marasik', 3],
        ['kartopik', 2],
      ],
    ),
    yN(
      57,
      43,
      7,
      3,
      [30, 33],
      [
        ['kardelik', 4],
        ['buzag', 3],
        ['yildizik', 0.7],
      ],
    ),
    yN(
      -46,
      6,
      9,
      3,
      [27, 29],
      [
        ['orsuk', 3],
        ['porsun', 2],
        ['puhucuk', 1.5],
      ],
    ),
    yN(
      16,
      14,
      8,
      3,
      [28, 31],
      [
        ['kartopik', 3],
        ['kurtay', 2],
        ['karskaz', 1.5],
      ],
    ),
  ],
  yol_kale: [
    yN(
      7,
      -43,
      8,
      4,
      [35, 38],
      [
        ['karayaras', 3],
        ['golpar', 3],
        ['simcakal', 1.5],
      ],
    ),
    yN(
      -40,
      25,
      9,
      4,
      [34, 37],
      [
        ['kurtay', 3],
        ['leyleka', 2],
        ['mamucuk', 2],
      ],
    ),
    yN(
      57,
      38,
      7,
      3,
      [37, 40],
      [
        ['hayalbaz', 2],
        ['nazarhan', 1.5],
        ['puhucuk', 2],
      ],
    ),
    yN(
      -44,
      2,
      9,
      3,
      [34, 37],
      [
        ['buzag', 3],
        ['kardelen', 1.5],
        ['vasik', 2],
      ],
    ),
    yN(
      30,
      12,
      7,
      3,
      [36, 39],
      [
        ['oruk', 2],
        ['karayaras', 3],
        ['sirtik', 1.5],
      ],
    ),
  ],
  yol_liman: [
    yS(-15, -43, 9, 4, 0, [
      ['tekirnaz', 3],
      ['ipekcik', 3],
      ['pofuduk', 2],
    ]),
    yS(22, -34, 9, 4, 0, [
      ['semendik', 3],
      ['capkinay', 2],
      ['circirnaz', 1.5],
    ]),
    yS(-5, 22, 7, 4, 0, [
      ['yengiz', 3],
      ['kumrak', 3],
      ['karetta', 2],
      ['martinaz', 2],
    ]),
    yS(48, 16, 8, 3, 0, [
      ['martinaz', 4],
      ['fokul', 3],
      ['kandilik', 1.5],
    ]),
    yS(-50, 6, 8, 3, 0, [
      ['badik', 3],
      ['cikcik', 3],
      ['gakgak', 1.5],
    ]),
  ],
  yol_orman: [
    yS(-19, 44, 9, 4, 0, [
      ['kemircik', 3],
      ['domdom', 2],
      ['alacan', 2],
    ]),
    yS(-48, -26, 8, 4, 0, [
      ['sincir', 4],
      ['findicik', 0.5],
      ['kirkpabuc', 2],
    ]),
    yS(-5, -45, 8, 4, 0, [
      ['mantarik', 4],
      ['tilkuyruk', 2],
      ['puhucuk', 1.5],
    ]),
    yS(54, 14, 9, 3, 0, [
      ['porsun', 2],
      ['lalecik', 3],
      ['bukalim', 2],
    ]),
    yS(6, 8, 8, 3, 0, [
      ['dikencik', 3],
      ['tavusnaz', 1],
      ['kemircik', 2],
    ]),
  ],
  yol_bozkir: [
    yS(-27, -43, 9, 4, 0, [
      ['tarlakac', 3],
      ['taycik', 3],
      ['sogancik', 1.5],
    ]),
    yS(-43, 24, 9, 4, 0, [
      ['tiftik', 4],
      ['devecan', 2],
      ['davulcan', 1.5],
    ]),
    yS(40, 44, 9, 4, 0, [
      ['kelaynik', 3],
      ['uckilim', 1.5],
      ['karakulik', 1.5],
    ]),
    yS(-2, -34, 9, 4, 0, [
      ['kertik', 3],
      ['sirtik', 1.5],
      ['aslancik', 1],
    ]),
    yS(60, -20, 9, 3, 0, [
      ['carikcik', 2],
      ['sandukkan', 1.5],
      ['sazende', 1.5],
    ]),
  ],
  // ---------- İkinci Kitap ----------
  ada: [
    g(
      19,
      25,
      9,
      4,
      [50, 52],
      [
        ['zeybocek', 4],
        ['enginik', 3],
        ['singirik', 2],
        ['zeytinik', 1.5],
      ],
    ),
    g(
      -25,
      33,
      8,
      4,
      [50, 52],
      [
        ['enginik', 4],
        ['zeybocek', 2],
        ['nazarcik', 1.5],
        ['yelkenik', 1],
      ],
    ),
    g(
      -37,
      -15,
      8,
      4,
      [51, 53],
      [
        ['badanak', 4],
        ['singirik', 3],
        ['martinaz', 2],
      ],
    ),
    g(
      -38,
      13,
      7,
      3,
      [51, 54],
      [
        ['yelkenik', 3],
        ['badanak', 3],
        ['singirik', 2],
      ],
    ),
  ],
  yol_derin: [
    yE(
      -47,
      14,
      7,
      3,
      [50, 53],
      [
        ['tespicik', 3],
        ['akrebik', 2],
        ['kertik', 2],
      ],
    ),
    yE(
      -28,
      33,
      7,
      3,
      [50, 53],
      [
        ['tekercik', 3],
        ['tespicik', 3],
        ['bacakule', 2],
      ],
    ),
    yE(
      -14,
      -33,
      7,
      3,
      [51, 54],
      [
        ['tekercik', 4],
        ['sahvan', 1],
        ['tespicik', 2],
      ],
    ),
    yE(
      17,
      -8,
      7,
      3,
      [52, 55],
      [
        ['tespicik', 3],
        ['gergedik', 2],
        ['keklin', 2],
      ],
    ),
    yE(
      40,
      -25,
      8,
      3,
      [53, 56],
      [
        ['tekercik', 3],
        ['akrebik', 2],
        ['kuyucuk', 1.5],
      ],
    ),
    yE(
      46,
      28,
      7,
      3,
      [53, 56],
      [
        ['tespicik', 3],
        ['tekercik', 2],
        ['mumyacik', 1.2],
      ],
    ),
  ],
  derin: [
    g(
      -49,
      -22,
      6,
      3,
      [54, 55],
      [
        ['tekercik', 3],
        ['tespicik', 3],
        ['yarasis', 2],
      ],
    ),
    g(
      4,
      -36,
      6,
      3,
      [55, 56],
      [
        ['mumyacik', 4],
        ['kuyucuk', 2],
        ['yankil', 1.5],
      ],
    ),
    g(
      43.6,
      23,
      6,
      4,
      [56, 58],
      [
        ['kuyucuk', 4],
        ['tespicik', 2],
        ['mumyacik', 2],
      ],
    ),
    g(
      -22,
      -42,
      5,
      3,
      [55, 57],
      [
        ['yankil', 3],
        ['mumyacik', 2],
        ['tekercik', 2],
      ],
    ),
  ],
  yol_yayla: [
    yE(
      -52,
      -2,
      7,
      3,
      [54, 57],
      [
        ['egreltik', 4],
        ['mantarik', 2],
        ['semsik', 2],
      ],
    ),
    yE(
      -33,
      -33,
      8,
      3,
      [54, 57],
      [
        ['semsik', 3],
        ['egreltik', 3],
        ['findicik', 2],
      ],
    ),
    yE(
      -19,
      29,
      7,
      3,
      [55, 58],
      [
        ['egreltik', 3],
        ['semsik', 2],
        ['kestirpi', 2],
      ],
    ),
    yE(
      25,
      14,
      7,
      3,
      [56, 59],
      [
        ['tulumcan', 3],
        ['semsik', 3],
        ['egreltik', 2],
      ],
    ),
    yE(
      33,
      29,
      7,
      3,
      [56, 59],
      [
        ['egreltik', 3],
        ['danacan', 2],
        ['tulumcan', 2],
      ],
    ),
    yE(
      43,
      -19,
      6,
      2,
      [57, 60],
      [
        ['danacan', 3],
        ['tulumcan', 2],
        ['serendev', 0.8],
      ],
    ),
  ],
  yayla: [
    g(
      -30,
      -20,
      8,
      4,
      [58, 60],
      [
        ['danacan', 4],
        ['tulumcan', 3],
        ['egreltik', 2],
      ],
    ),
    g(
      28,
      -28,
      9,
      4,
      [59, 61],
      [
        ['tulumcan', 4],
        ['danacan', 2],
        ['muhlamik', 1.5],
        ['semsik', 2],
      ],
    ),
    g(
      6,
      37,
      8,
      4,
      [59, 61],
      [
        ['egreltik', 3],
        ['semsik', 3],
        ['serendev', 1.5],
      ],
    ),
    g(
      32,
      5,
      6,
      3,
      [60, 62],
      [
        ['muhlamik', 3],
        ['serendev', 2],
        ['danacan', 2],
      ],
    ),
  ],
  yol_kaf: [
    yN(
      -52,
      19,
      7,
      3,
      [60, 63],
      [
        ['tulumcan', 2],
        ['basamik', 3],
        ['bulutcuk', 2],
      ],
    ),
    yN(
      -44,
      34,
      6,
      3,
      [60, 63],
      [
        ['basamik', 3],
        ['masalik', 2],
        ['leylim', 1],
      ],
    ),
    yN(
      5,
      -7,
      6,
      2,
      [62, 64],
      [
        ['kartaslik', 2],
        ['basamik', 3],
      ],
    ),
    yN(
      26,
      17,
      7,
      3,
      [62, 65],
      [
        ['masalik', 3],
        ['kartaslik', 2],
        ['hilalik', 2],
      ],
    ),
    yN(
      49,
      -20,
      6,
      3,
      [63, 66],
      [
        ['basamik', 3],
        ['aynacik', 1.5],
        ['kartaslik', 2],
      ],
    ),
    yN(
      54,
      -35,
      6,
      3,
      [63, 66],
      [
        ['masalik', 3],
        ['aynacik', 1.5],
        ['yildizik', 2],
      ],
    ),
  ],
  kaf: [
    g(
      -33,
      18,
      8,
      4,
      [62, 64],
      [
        ['masalik', 4],
        ['aynacik', 2],
        ['basamik', 2],
      ],
    ),
    g(
      33,
      19,
      8,
      4,
      [62, 64],
      [
        ['basamik', 4],
        ['kartaslik', 2],
        ['masalik', 2],
      ],
    ),
    g(
      -14,
      -20,
      5,
      3,
      [64, 66],
      [
        ['aynacik', 3],
        ['masalik', 2],
        ['yildizik', 1.5],
      ],
    ),
    g(
      17,
      -33,
      8,
      4,
      [65, 68],
      [
        ['kartaslik', 4],
        ['aynacik', 2],
        ['basamik', 2],
      ],
    ),
  ],
};
/**
 * Gece konukları: hayalet ottomonlar. [kara grubunun sırası, kaç tane, [tür, ağırlık]...]
 * Güneş batınca o grubun çevresinde belirir, imsakla birlikte çekilirler; HEP diyarları gün görmediği için orada hep gezerler
 */
export const GECE = {
  koy: [
    [0, 2, ['nevresik', 4], ['fescik', 1]],
    [2, 1, ['nevresik', 3], ['korkulcuk', 1]],
  ],
  ova: [
    [0, 2, ['korkulcuk', 4], ['unutmanaz', 2]],
    [4, 1, ['nevresik', 2], ['alazik', 2]],
    [6, 1, ['korkulcuk', 3], ['ucurtay', 0.6]],
  ],
  teras: [
    [0, 2, ['takunyacik', 4], ['nevresik', 1.5]],
    [4, 1, ['ucurtay', 2], ['takunyacik', 2]],
  ],
  vadi: [
    [0, 2, ['kececik', 3], ['alazik', 2]],
    [2, 2, ['ucurtay', 2.5], ['tasplak', 2]],
  ],
  magara: [
    [0, 2, ['alazik', 4], ['kececik', 2]],
    [2, 1, ['alazik', 2], ['gulyabani', 1], ['konakhan', 0.3]],
  ],
  doruk: [
    [2, 2, ['kececik', 4], ['alazik', 2]],
    [0, 1, ['nevresik', 2], ['kececik', 2]],
  ],
  kale: [
    [0, 2, ['fescik', 3], ['tasplak', 2], ['konakhan', 1]],
    [1, 2, ['nevresik', 3], ['dudukce', 2], ['gulyabani', 1]],
  ],
  liman: [
    [1, 2, ['fescik', 3], ['nevresik', 2]],
    [3, 2, ['takunyacik', 2.5], ['tasplak', 2.5]],
  ],
  orman: [
    [0, 2, ['alazik', 4], ['unutmanaz', 2]],
    [3, 2, ['kabakandil', 2], ['korkulcuk', 2.5], ['gulyabani', 0.5]],
  ],
  bozkir: [
    [0, 2, ['dudukce', 4], ['sandukkan', 1.5]],
    [3, 2, ['korkulcuk', 3], ['konakhan', 0.8], ['fescik', 1]],
  ],
  yol_ova: [
    [1, 2, ['korkulcuk', 4], ['nevresik', 2]],
    [3, 1, ['unutmanaz', 3], ['korkulcuk', 1]],
  ],
  yol_teras: [
    [0, 1, ['unutmanaz', 3], ['ucurtay', 1.5]],
    [2, 2, ['ucurtay', 2.5], ['nevresik', 2]],
  ],
  yol_vadi: [
    [0, 2, ['alazik', 3], ['korkulcuk', 2]],
    [2, 1, ['kececik', 3], ['ucurtay', 1.5]],
  ],
  yol_magara: [
    [0, 1, ['kececik', 3], ['alazik', 2]],
    [2, 1, ['dudukce', 3], ['alazik', 2]],
  ],
  yol_doruk: [
    [0, 2, ['alazik', 3], ['unutmanaz', 2]],
    [4, 1, ['kececik', 4], ['nevresik', 1]],
  ],
  yol_kale: [
    [0, 2, ['fescik', 3], ['alazik', 2]],
    [2, 1, ['konakhan', 1], ['tasplak', 2], ['gulyabani', 1]],
  ],
  yol_liman: [
    [0, 1, ['fescik', 2], ['unutmanaz', 2]],
    [2, 2, ['takunyacik', 3], ['tasplak', 1.5]],
  ],
  yol_orman: [
    [2, 2, ['alazik', 3], ['unutmanaz', 3]],
    [0, 1, ['korkulcuk', 3], ['kabakandil', 1]],
  ],
  yol_bozkir: [
    [1, 2, ['dudukce', 4], ['kececik', 2]],
    [4, 1, ['sandukkan', 2], ['konakhan', 0.8]],
  ],
  ada: [
    [0, 2, ['ucurtay', 3], ['nevresik', 2]],
    [3, 1, ['takunyacik', 2], ['unutmanaz', 2]],
  ],
  yol_derin: [
    [1, 1, ['kececik', 2], ['sandukkan', 2]],
    [5, 2, ['mumyacik', 3], ['konakhan', 1]],
  ],
  derin: [
    [1, 1, ['alazik', 3], ['tasplak', 2]],
    [3, 2, ['kececik', 2], ['konakhan', 1], ['sandukkan', 2]],
  ],
  yol_yayla: [
    [0, 2, ['kececik', 3], ['alazik', 2]],
    [3, 1, ['unutmanaz', 3], ['ucurtay', 1]],
  ],
  yayla: [
    [0, 2, ['kececik', 4], ['nevresik', 1]],
    [2, 1, ['ucurtay', 2], ['unutmanaz', 2]],
  ],
  yol_kaf: [
    [0, 1, ['tasplak', 3], ['nevresik', 2]],
    [3, 2, ['fescik', 2], ['unutmanaz', 2], ['konakhan', 1]],
  ],
  kaf: [
    [0, 1, ['tasplak', 2], ['ucurtay', 2]],
    [3, 1, ['konakhan', 2], ['dudukce', 2]],
  ],
};
export const HEP = new Set(['magara', 'kale', 'derin']);
/** diyarın gece grupları, kara gruplarının yerleriyle */
export const geceGrup = z => (GECE[z] || []).map(([i, n, ...t]) => ({ ...VAHSI[z][i], n, t, gc: HEP.has(z) ? 0 : 1, hay: 1 }));
/** su grupları: yalnızca suda yüzer. gece: karanlıkta yüze çıkan hayaletler. dip: derin oltayla gelenler */
export const BALIK = {
  koy: {
    lv: [2, 4],
    t: [
      ['alabal', 4],
      ['karidik', 3],
      ['hamsik', 2],
    ],
    g: [g(-22, -17, 6, 4)],
  },
  ova: {
    lv: [5, 8],
    t: [
      ['alabal', 4],
      ['karidik', 3],
      ['atnil', 2],
      ['barbunik', 2],
    ],
    g: [g(-13, -28, 5, 2), g(5, 12, 6, 3), g(9, 37, 6, 2)],
  },
  teras: {
    lv: [10, 15],
    t: [
      ['hamsik', 5],
      ['palamik', 4],
      ['barbunik', 3],
      ['kalkancik', 2],
      ['pelte', 2],
      ['vatozcuk', 2],
      ['hamsikral', 0.5],
    ],
    g: [g(40, 14, 8, 4), g(49, 2, 7, 3), g(37, -6, 7, 3), g(47, -30, 7, 2)],
    dip: [
      ['istakor', 2],
      ['istirin', 2],
    ],
  },
  magara: {
    lv: [25, 28],
    t: [
      ['cizirik', 3],
      ['fenerik', 3],
      ['murekka', 2],
      ['nurazan', 1.2],
    ],
    g: [g(-10, 3, 5, 3), g(11, -6, 5, 3)],
  },
  doruk: {
    lv: [31, 36],
    t: [
      ['kilcik', 3],
      ['balinay', 2.5],
      ['palamik', 3],
      ['alabal', 2],
    ],
    g: [],
    dip: [['yildizan', 2]],
  },
  liman: {
    lv: 0,
    t: [
      ['hamsik', 5],
      ['palamik', 4],
      ['barbunik', 3],
      ['kalkancik', 3],
      ['fofik', 3],
      ['pelte', 2],
      ['kemirik', 2.5],
      ['sekizik', 2.5],
      ['yunucan', 2],
      ['incikef', 2],
      ['kilcik', 2],
      ['vatozcuk', 2],
      ['murekka', 1.5],
      ['atnil', 1.5],
      ['balinay', 1],
    ],
    g: [g(-6, 20, 8, 5), g(12, 20, 7, 4), g(28, 24, 6, 4), g(-34, 20, 8, 4), g(46, 26, 6, 3)],
    gece: [
      ['tayfacik', 7],
      ['batikalyon', 1.5],
    ],
    dip: [
      ['istakor', 2],
      ['dikenaz', 2],
      ['yildizan', 2],
      ['istirin', 2],
    ],
  },
  orman: {
    lv: 0,
    t: [
      ['alabal', 4],
      ['atnil', 2.5],
      ['cizirik', 2],
      ['karidik', 2],
      ['nurazan', 1.2],
    ],
    g: [g(15, 11, 6, 4), g(-12, 22, 5, 2)],
  },
  yol_ova: {
    lv: [3, 6],
    t: [
      ['alabal', 4],
      ['karidik', 3],
      ['atnil', 1.5],
    ],
    g: [yE(-7, -8, 6, 3), yE(-20, 34, 6, 3)],
  },
  yol_liman: {
    lv: 0,
    t: [
      ['hamsik', 5],
      ['barbunik', 3],
      ['palamik', 3],
      ['pelte', 2],
      ['fofik', 2],
      ['incikef', 1.5],
      ['yunucan', 1],
    ],
    g: [yS(20, 44, 8, 4), yS(38, 44, 7, 3), yS(-10, 46, 8, 3)],
    gece: [['tayfacik', 5]],
    dip: [
      ['istakor', 2],
      ['kemirik', 2],
    ],
  },
  yol_orman: {
    lv: 0,
    t: [
      ['alabal', 4],
      ['cizirik', 2],
      ['atnil', 2],
      ['nurazan', 1],
    ],
    g: [yS(36, -6, 6, 3), yS(31, 30, 6, 3)],
  },
  bozkir: {
    lv: 0,
    t: [
      ['karidik', 3],
      ['kalkancik', 2],
      ['vatozcuk', 2],
      ['fenerik', 1.5],
      ['nurazan', 1],
    ],
    g: [g(26, 10, 9, 4), g(36, 18, 8, 3)],
    dip: [
      ['dikenaz', 2],
      ['vangol', 0.5],
    ],
  },
  // ---------- İkinci Kitap ----------
  yol_ada: {
    lv: [48, 54],
    t: [
      ['firlanat', 4],
      ['orkay', 3],
      ['sisecik', 3],
      ['dolunaz', 2.5],
      ['burgubal', 1.5],
      ['yunucan', 2],
      ['palamik', 2],
      ['vatozcuk', 1.5],
    ],
    g: [yS(-48, -6, 9, 3), yS(-24, 12, 9, 4), yS(-4, -10, 9, 4), yS(18, 16, 9, 4), yS(34, -4, 8, 3), yS(54, 12, 9, 4)],
    gece: [
      ['tayfacik', 4],
      ['batikalyon', 3],
    ],
    dip: [
      ['burgubal', 2],
      ['yildizan', 1],
    ],
  },
  ada: {
    lv: [50, 54],
    t: [
      ['firlanat', 4],
      ['sisecik', 3],
      ['hamsik', 2],
      ['orkay', 2],
      ['dolunaz', 1.5],
      ['sekizik', 1.5],
    ],
    g: [g(-14, -43, 7, 4), g(26, -42, 8, 4), g(-52, 8, 7, 3), g(-11, 53, 6, 3)],
    gece: [
      ['tayfacik', 3],
      ['batikalyon', 1.5],
    ],
    dip: [
      ['istakor', 2],
      ['burgubal', 1],
    ],
  },
  derin: {
    lv: [55, 58],
    t: [
      ['fenerik', 3],
      ['nurazan', 2],
      ['cizirik', 2],
      ['murekka', 1.5],
    ],
    g: [g(39, -45, 5, 4)],
  },
  yayla: {
    lv: [58, 62],
    t: [
      ['alabal', 4],
      ['karidik', 3],
      ['atnil', 1.5],
      ['sisecik', 1],
    ],
    g: [g(17, 3, 6, 4)],
  },
  kaf: {
    lv: [62, 67],
    t: [
      ['dolunaz', 3],
      ['firlanat', 2.5],
      ['nurazan', 2],
      ['sisecik', 2],
      ['burgubal', 1],
    ],
    g: [g(0, 14, 11, 5)],
    dip: [
      ['vangol', 1],
      ['yildizan', 2],
    ],
  },
};
/** saldırgan ve ürkek türler. Listede olmayan son hâl saldırgan, yavru ürkek huyunu soyundan alır */
export const AGR = new Set(
  'cakcakal yarasis golpar karayaras akrebik simcakal karapars nazarhan kurtay ayulu vasik vasakar gulyabani kaplanur sirtik karakulik cayan porsun porsukaga gergedik gergehan kertik kertenkor domdom yabandom gakgak kargabey yengiz yengebas sandukkan cakmakik yildiray komuruk karaelmas nevreshan kepenaga karatren alazhan korkulbey sandukkan tekercik devrantas enginarslan zeybeyi tulumbey kartaslik kartaslan'.split(
    ' ',
  ),
);
export const SHY = new Set(
  'gelincik leylim kardelik nazarcik kardelen leyleka cikcik sincir alacan alaguz lalecik keklin badik pofuduk tiftik kelaynik bukalim marasik taklacik lokumik ipekcik martinaz tavusnaz puhucuk karincik hilalik nevresik fescik takunyacik unutmanaz alazik kececik ucurtay enginik singirik kuyucuk mumyacik egreltik semsik masalik aynacik'.split(
    ' ',
  ),
);
for (const Z of new Set(Object.values(SOYU))) {
  if (SPECIES[Z[0]].leg) continue;
  const v = Z.map(x => (AGR.has(x) ? 1 : SHY.has(x) ? -1 : 0));
  for (let i = 1; i < 3; i++) if (!v[i] && v[i - 1] > 0) AGR.add(Z[i], (v[i] = 1));
  for (let i = 1; i >= 0; i--) if (!v[i] && v[i + 1] < 0) SHY.add(Z[i], (v[i] = -1));
}
/** tablolarda soyun ortasıyla anılanlar: yabanda yavrusu da gezer */
const ORTA = new Set(Object.values(ATA));
/**
 * seviyeye göre soyun uygun hâli. Seviyesi yetmeyen yavrusuna iner, yeten k olasılığıyla büyür (k=1: kesin büyür).
 * Yabanda seviye aştıkça büyümüşü çoğalır, son hâli hep seyrek kalır.
 */
export const evAt = (sp, lv, k = 1, rnd = Math.random) => {
  const Z = SOYU[sp];
  if (SPECIES[sp].leg) return sp;
  let i = k < 1 && ORTA.has(sp) ? 0 : Z.indexOf(sp);
  while (i && lv < SPECIES[Z[i - 1]].ev[0]) i--;
  for (let e; (e = SPECIES[Z[i]].ev); i++) {
    const d = lv - e[0] - (k < 1 ? 2 : 0);
    if (d < 0 || (k < 1 && rnd() >= (i ? Math.min(0.35, k * 0.5 + d * 0.005) : Math.min(Math.max(k, 0.6), k + d * 0.008)))) break;
  }
  return Z[i];
};
/** türün yaşadığı bölgeler (soyu birlikte yaşar) */
export const nerede = sp => {
  const Z = SOYU[sp],
    has = t => t?.some(q => Z.includes(q[0]));
  const L = [];
  for (const z of new Set([...Object.keys(VAHSI), ...Object.keys(BALIK)])) {
    if (VAHSI[z]?.some(q => has(q.t))) L.push([z, 'kara']);
    if (has(BALIK[z]?.t)) L.push([z, 'su']);
    if (has(BALIK[z]?.dip)) L.push([z, 'dip']);
    if (!L.some(q => q[0] === z)) {
      if (GECE[z]?.some(([, , ...t]) => has(t))) L.push([z, HEP.has(z) ? 'kara' : 'gece']);
      if (has(BALIK[z]?.gece)) L.push([z, 'geceSu']);
    }
  }
  return L;
};
