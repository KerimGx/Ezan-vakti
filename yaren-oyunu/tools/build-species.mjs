// tools/yarenler.mjs ve tools/evrim içindeki kısa tariflerden oyun verisi üretir → src/data/species2.js, src/data/evrim.js
import fs from 'fs';
import path from 'path';
import { TUR } from './yarenler.mjs';
import './yarenler3.mjs';
import { ASAMA, EFSANE, EV, KOK, KOMSU, SOY } from './evrim/soylar.mjs';
import { MOVES } from '../src/data/moves.js';
const root = path.resolve(import.meta.dirname, '..'),
  evrimJs = path.join(root, 'src/data/evrim.js'),
  yazEvrim = (guc, ata) =>
    fs.writeFileSync(
      evrimJs,
      '// tools/build-species.mjs üretir (kaynak: tools/evrim/soylar.mjs). SOY: [soyun türleri, evrim seviyeleri] defter sırasıyla · GUC: elle yazılmış türlerin gücü · ATA: yavru → yaradılışın okunduğu tür\nexport const SOY = [\n' +
        [...SOY, ...EFSANE].map(([z, ...s]) => JSON.stringify([z.join(' '), ...s])).join(',\n') +
        `\n];\nexport const GUC = ${JSON.stringify(guc)};\nexport const ATA = ${JSON.stringify(ata)};\n`,
    ),
  eskiler = new Set(TUR.map(t => t.id)),
  pre = {};
for (const t of TUR) if (t.ev) pre[t.ev[1]] = t;
await import('./evrim/hepsi.mjs'); // yeni hâller TUR'a eklenir
yazEvrim({}, {}); // species.js soyları buradan okur
const { ELLE } = await import('../src/data/species.js');
const by = Object.fromEntries(TUR.map(t => [t.id, t])),
  SOYLAR = Object.fromEntries([...SOY, ...EFSANE].map(([z]) => [z[0], z])),
  /** soyun ilk bilinen türü: hareket ve yaradılış tohumu ondan gelir ki eskiler değişmesin */
  ata = id => {
    const z = SOYLAR[KOK[id]],
      e = z.find(x => eskiler.has(x) || ELLE[x]);
    return e || z[0];
  };
for (const k in KOK) if (!by[k] && !ELLE[k]) throw Error('tarifi yok: ' + k);
for (const t of TUR) if (!KOK[t.id]) throw Error('soyu yok: ' + t.id);
const hash = s => {
    let h = 2166136261;
    for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    return h >>> 0;
  },
  rnd = k => {
    let s = hash(k) || 1;
    return () => (s = (Math.imul(s ^ (s >>> 15), 2246822519) + 1) >>> 0) / 4294967296;
  };
const ROL = {
  hizli: [0.9, 1.02, 0.82, 1.26],
  guclu: [1.02, 1.24, 0.96, 0.78],
  dayanikli: [1.1, 0.92, 1.3, 0.68],
  can: [1.38, 0.86, 1.02, 0.74],
  buyucu: [0.9, 1.18, 0.88, 1.04],
  denge: [1, 1.02, 0.98, 1],
};
/** element başına: [temel, orta, güçlü seçenekleri, zirve, destekler] */
const H = {
  koz: ['koz_pati', 'kivilcim', ['alev', 'ocak_carpmasi'], 'yanardag', ['kor_yurek', 'dem', 'kul_bulutu']],
  su: ['damla', 'kopuk', ['girdap', 'dalga_kirbaci'], 'tufan', ['kaynak', 'sis_perdesi']],
  yaprak: ['yaprak_tokat', 'findik_yagmuru', ['cicek_firtinasi', 'diken_yagmuru'], 'orman_ofkesi', ['polen', 'bahar', 'kok_kalkani', 'sarmasik']],
  tas: ['tas_kafa', 'kaya_firlat', ['sarsinti', 'cakil_seli'], 'peri_bacasi', ['tas_kabuk', 'toz_duman', 'kis_uykusu']],
  yel: ['kanat', 'hortum', ['yel_bicagi', 'tuy_firtinasi'], 'lodos', ['yel_dansi', 'meltem']],
  simsek: ['citirti', 'simsek_oku', ['cakim', 'akim_dalgasi'], 'gok_gurultusu', ['sarj', 'simsek_zirhi']],
  buz: ['kiragi', 'buz_sacagi', ['tipi', 'ayaz_nefesi'], 'cig', ['kar_ortusu', 'buz_uykusu']],
  golge: ['golge_pence', 'sis_oku', ['kabus', 'pusu', 'can_emme'], 'tutulma', ['sinsi_bakis', 'ninni']],
  isik: ['pirilti', 'isik_huzmesi', ['safak', 'renk_cumbusu'], 'gunes_halkasi', ['sifa_isigi', 'nazar_degmesi', 'dilek']],
  hayalet: ['carsaf_saplagi', 'bobo', ['mavi_alaz', 'gorunmez_tokat', 'sis_dugumu'], 'gece_treni', ['gorunmezlik', 'saklambac', 'eski_ani']],
};
/** tek elementlilere uygun ikinci tat */
const YAN = {
  koz: ['tas', 'isik'],
  su: ['buz', 'yel'],
  yaprak: ['isik', 'tas'],
  tas: ['koz', 'golge'],
  yel: ['simsek', 'isik'],
  simsek: ['yel', 'koz'],
  buz: ['su', 'tas'],
  golge: ['yel', 'buz'],
  isik: ['yel', 'yaprak'],
  hayalet: ['golge', 'buz'],
};
const TERCIH = {
  hizli: ['yel_dansi', 'sarj', 'meltem', 'yel_bicagi', 'cakim', 'pusu', 'dalga_kirbaci', 'gorunmezlik', 'gorunmez_tokat'],
  guclu: ['kor_yurek', 'simsek_zirhi', 'ocak_carpmasi', 'sarsinti', 'alev'],
  dayanikli: ['tas_kabuk', 'kar_ortusu', 'kok_kalkani', 'kis_uykusu', 'toz_duman'],
  can: ['kaynak', 'dem', 'bahar', 'sifa_isigi', 'kis_uykusu', 'can_emme', 'eski_ani'],
  buyucu: ['polen', 'ninni', 'nazar_degmesi', 'sinsi_bakis', 'buz_uykusu', 'kul_bulutu', 'sis_perdesi', 'saklambac', 'mavi_alaz'],
  denge: ['dilek', 'sarmasik'],
};
/** elle yazılmış soylara sonradan katılanlar komşusunun hareketlerini öğrenir; yeni elementi varsa onun da üç hareketini */
function katil(t) {
  let n = KOMSU[t.id];
  if (!ELLE[n]) n = SOYLAR[KOK[t.id]].find(x => ELLE[x]);
  const L = ELLE[n].L.map(x => [...x]),
    var_ = new Set(L.map(x => x[1])),
    lv = (EV[KOK[t.id]]?.[0] || 30) + 4;
  for (const e of t.el.split(' '))
    if (!ELLE[n].el.split(' ').includes(e))
      [H[e][1], H[e][2][0], H[e][3]].forEach((m, i) => {
        if (!var_.has(m)) L.push([lv + i * 7, m]);
      });
  return L.sort((a, b) => a[0] - b[0]);
}
function ogren(t) {
  if (ELLE[ata(t.id)] || SOYLAR[KOK[t.id]].some(x => ELLE[x])) return katil(t);
  const r = rnd(ata(t.id)),
    el = t.el.split(' '),
    A = H[el[0]],
    ek = el[1] || YAN[el[0]][r() < 0.55 ? 0 : 1],
    B = H[ek],
    pick = (L, no = []) => {
      const c = L.filter(x => !no.includes(x)),
        p = c.filter(x => TERCIH[t.rol].includes(x));
      return p.length && r() < 0.8 ? p[(r() * p.length) | 0] : c[(r() * c.length) | 0];
    },
    j = n => Math.round((r() - 0.5) * n);
  const g1 = pick(A[2]),
    d1 = pick(A[4]),
    g2 = pick(B[2]),
    d2 = pick(B[4], [d1]);
  const L = [
    [1, A[0]],
    [4 + j(3), el[1] ? B[0] : A[1]],
    [8 + j(3), el[1] ? A[1] : d1],
    [13 + j(3), el[1] ? d1 : B[1]],
    [18 + j(3), el[1] ? B[1] : g1],
    [24 + j(3), el[1] ? g1 : d2],
    [30 + j(3), el[1] ? (r() < 0.5 ? g2 : d2) : g2],
    [38 + j(3), A[3]],
  ];
  if (t.asama >= 3 || ASAMA[t.id] === 3 || t.rol === 'guclu' || t.rol === 'buyucu') L.push([45 + j(3), el[1] ? B[3] : B[3]]);
  /* ileri seviyeler (48-62): öteki güçlü hareket, ikinci tadın zirvesi */ L.push(
    [49 + j(3), A[2].find(x => x !== g1)],
    [55 + j(3), pick(B[2], [g2]) || g2],
    [61 + j(3), B[3]],
  );
  return L.filter(([, m], i) => L.findIndex(x => x[1] === m) === i);
}
const efsane = id => SOYLAR[KOK[id]].length === 2;
/** türün toplam gücü: yavru 180-215, orta 262-300, son 336-360; efsaneler 372-406, evrimleşince 420-450 */
function toplam(id) {
  const z = SOYLAR[KOK[id]],
    as = ASAMA[id],
    [e1] = EV[z[0]];
  if (efsane(id)) {
    const t = by[z[0]],
      T = ELLE[z[0]] ? ELLE[z[0]].b.reduce((a, c) => a + c, 0) : t.asama === 4 ? 388 : 372;
    return as === 1 ? T : 424 + (T - 372) * 0.6;
  }
  if (as === 1) return 182 + (e1 - 14) * 1.35;
  if (as === 2) return 262 + (e1 - 14) * 0.95;
  return Math.max(ILKLER.has(z[0]) ? 350 : 0, 336 + (EV[z[1]][0] - 30) * 0.7);
}
const ILKLER = new Set(['kozkuzu', 'suvan', 'findicik', ...Object.keys(KOK).filter(k => KOK.uluevren === KOK[k] && ASAMA[k] === 1)]);
function guc(t) {
  const T = toplam(t.id),
    r = rnd('g' + t.id),
    k = ROL[t.rol];
  let b = k.map(x => ((x * T) / 4) * (0.955 + r() * 0.09));
  const s = b.reduce((a, c) => a + c, 0);
  return b.map(x => Math.round((x * T) / s));
}
/** nadir soylar her yaşta nadirdir */
const nadir = id =>
  SOYLAR[KOK[id]].some(x => {
    const r = eskiler.has(x) ? by[x].r : null;
    return r != null && r <= 0.1;
  });
const kolay = t => {
  if (efsane(t.id)) return t.r ?? 0.08;
  if (nadir(t.id)) return 0.08;
  const as = ASAMA[t.id];
  return as === 1 ? Math.min(t.r ?? 1, Math.max(0.42, 0.9 - (EV[t.id][0] - 14) * 0.022)) : as === 2 ? 0.4 : 0.24;
};
/** yaşadığı yer soyun ortak malıdır */
const yurt = id => {
  for (const x of SOYLAR[KOK[id]]) if (eskiler.has(x) && by[x].hab) return by[x].hab;
};
const out = TUR.map(t => {
  for (const [, m] of ogren(t)) if (!MOVES[m]) throw Error('hareket yok ' + m);
  const o = { t: t.t, h: t.hab || yurt(t.id) };
  if (efsane(t.id)) o.leg = 1;
  if (t.dip || by[KOK[t.id]]?.dip) o.dip = 1;
  return [
    t.id,
    t.n,
    t.el,
    guc(t),
    +kolay(t).toFixed(2),
    o,
    ogren(t)
      .map(x => x.join(':'))
      .join(' '),
    t.d,
  ];
});
fs.writeFileSync(
  path.join(root, 'src/data/species2.js'),
  '// tools/build-species.mjs üretir (kaynak: tools/yarenler.mjs, tools/yarenler2.mjs, tools/yarenler3.mjs). [id, ad, elementler, [can,güç,sav,hız], bağ kolaylığı, seçenekler, öğrenilenler, hikâye]\nexport const YENI = [\n' +
    out.map(x => JSON.stringify(x)).join(',\n') +
    '\n];\n',
);
/** elle yazılmış türlerin yeni gücü: yavrular ve efsaneler olduğu gibi kalır, ortalar ve sonlar soyun ölçüsüne gelir */
const GUC = {};
for (const k in ELLE)
  if (ASAMA[k] > 1) {
    const b = ELLE[k].b,
      s = b.reduce((a, c) => a + c, 0),
      T = toplam(k);
    GUC[k] = b.map(x => Math.round((x * T) / s));
  }
/** sonradan yavru kazanan soylar: yaradılış yine eski ilk türden okunur */
const ATA = {};
for (const z of Object.values(SOYLAR)) if (ata(z[0]) !== z[0]) ATA[z[0]] = ata(z[0]);
yazEvrim(GUC, ATA);
console.log('species2.js', out.length, 'evrim.js', SOY.length + EFSANE.length, 'soy');
