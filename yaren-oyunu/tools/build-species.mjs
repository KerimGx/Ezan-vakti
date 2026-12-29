// tools/yarenler.mjs içindeki kısa tariflerden oyun verisi üretir → src/data/species2.js
import fs from 'fs';
import path from 'path';
import { TUR } from './yarenler.mjs';
import './yarenler3.mjs';
import { MOVES } from '../src/data/moves.js';
const root = path.resolve(import.meta.dirname, '..'),
  by = Object.fromEntries(TUR.map(t => [t.id, t])),
  pre = {};
for (const t of TUR) if (t.ev) pre[t.ev[1]] = t;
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
const kok = t => {
  while (pre[t.id]) t = pre[t.id];
  return t;
};
function ogren(t) {
  const r = rnd(kok(t).id),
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
  if (t.asama >= 3 || t.rol === 'guclu' || t.rol === 'buyucu') L.push([45 + j(3), el[1] ? B[3] : B[3]]);
  /* ileri seviyeler (48-62): öteki güçlü hareket, ikinci tadın zirvesi */ L.push(
    [49 + j(3), A[2].find(x => x !== g1)],
    [55 + j(3), pick(B[2], [g2]) || g2],
    [61 + j(3), B[3]],
  );
  return L.filter(([, m], i) => L.findIndex(x => x[1] === m) === i);
}
function guc(t) {
  const p = pre[t.id],
    as = t.asama || (p ? 2 : 1);
  let T;
  if (as === 4) T = 388;
  else if (as === 3) T = t.id === 'uluevren' ? 352 : 326;
  else if (p && t.ev) T = 240 + (p.ev[0] - 14) * 0.9;
  else if (p) T = 286 + (p.ev[0] - 16) * 1.3;
  else if (t.ev) T = 182 + (t.ev[0] - 14) * 1.6;
  else T = t.r ? 306 : 250;
  if (t.leg && as !== 4) T = 372;
  const r = rnd('g' + t.id),
    k = ROL[t.rol];
  let b = k.map(x => ((x * T) / 4) * (0.955 + r() * 0.09));
  const s = b.reduce((a, c) => a + c, 0);
  return b.map(x => Math.round((x * T) / s));
}
const kolay = t => t.r ?? (t.leg ? 0.08 : pre[t.id] ? (t.ev ? 0.4 : 0.28) : t.ev ? Math.max(0.42, 0.9 - (t.ev[0] - 14) * 0.022) : 0.5);
const out = TUR.map(t => {
  for (const [, m] of ogren(t)) if (!MOVES[m]) throw Error('hareket yok ' + m);
  if (t.ev && !by[t.ev[1]]) throw Error('tür yok ' + t.ev[1]);
  const o = { t: t.t, h: t.hab };
  if (t.ev) o.ev = t.ev;
  if (t.leg) o.leg = 1;
  if (t.dip) o.dip = 1;
  if (t.asama === 3) o.as = 3;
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
console.log('species2.js', out.length);
