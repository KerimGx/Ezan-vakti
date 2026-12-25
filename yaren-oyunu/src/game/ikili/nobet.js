// Sis Nöbeti: dereceler, her hafta değişen kural, dalgaların kurulması
import { S } from '../state.js';
import { BALIK, evAt } from '../../data/yasam.js';
import { MAX_LV, ciftPay, heal, make, stats } from '../rules.js';
import { SPECIES } from '../../data/species.js';
import { REIS } from '../../data/reisler.js';
import { MACUN } from '../../data/items.js';
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
/** k: seviye farkı, ai: akıl, b: son dalganın canı, n: dalga, sol: arada toplanan can, ac: açılması için bitirilmiş derece */
export const NOBET = [
  { ad: 'Alacakaranlık', d: 'Ottomonlarınızdan biraz zayıf sisliler.', k: -5, ai: 0, para: 140, b: 2.8, n: 3, sol: 0.4 },
  { ad: 'Gece Yarısı', d: 'Sizinle denk sisliler.', k: -2, ai: 2, para: 260, b: 3.6, n: 3, sol: 0.4 },
  { ad: 'Zifiri', d: 'Yalnızca iyi anlaşan ikililer için.', k: 1, ai: 3, para: 420, b: 4.2, n: 3, sol: 0.4 },
  { ad: 'Kandilsiz Gece', d: 'Beş dalga, kısa soluk. Ortada da sonda da dev bir sisli.', k: 0, ai: 3, para: 760, b: 3.6, n: 5, sol: 0.3, ac: 3 },
  { ad: 'Reisler Gecesi', d: 'Üç dalga, üç büyük gölge: yolda yendiğin reisler sisin içinden dönüyor.', k: 1, ai: 3, para: 900, b: 1, n: 3, sol: 0.55, ac: 4, reis: 1 },
];
/** her pazartesi değişir. el: yalnız bu soydan, dev: hep tek ve kocaman, uyum: dolu ışık, can/ez: sislinin canı ve vuruşu, sh: parlak */
export const KURAL = [
  { ad: 'Dev Sis', d: 'Her dalgada tek ama kocaman bir sisli.', dev: 1 },
  { ad: 'Kor Haftası', d: 'Sisin içinden yalnız Köz soyu geliyor.', el: 'koz' },
  { ad: 'Dolu Fener', d: 'Her dalgaya ışığınız dolu başlarsınız.', uyum: 100 },
  { ad: 'Keskin Rüzgâr', d: 'Sisliler çabuk dağılır ama sert vurur.', can: 0.62, ez: 1.35 },
  { ad: 'Sağanak', d: 'Sisin içinden yalnız Su soyu geliyor.', el: 'su' },
  { ad: 'Parlak Sis', d: 'Sisliler ışıl ışıl ve iki seviye güçlü. Akçe bir buçuk kat.', sh: 1, k: 2, para: 1.5 },
  { ad: 'Orman Uyandı', d: 'Sisin içinden yalnız Yaprak soyu geliyor.', el: 'yaprak' },
  { ad: 'Uzun Soluk', d: 'Aralarda bütün can geri gelir ama bir dalga fazladır.', n: 1, sol: 1 },
  { ad: 'Şimşekli Gece', d: 'Sisin içinden yalnız Şimşek soyu geliyor.', el: 'simsek' },
];
export const hafta = () => Math.floor((Date.now() / 864e5 + 3) / 7);
export const haftaKural = () => hafta() % KURAL.length;
export const kuralTemiz = k => (Number.isInteger(k) && KURAL[k] ? k : -1);
export const dalga = (z, kr) => NOBET[z].n + (KURAL[kr]?.n || 0);
/** derece açık mı (en iyi biten derece S.on.nb) */
export const acikMi = z => (S.on?.nb || 0) >= (NOBET[z].ac || 0);
/** bu dalgada tek ve kocaman mı */
export const devMi = (z, kr, i) => {
  const N = NOBET[z],
    n = dalga(z, kr);
  return !!(N.reis || KURAL[kr]?.dev || i === n - 1 || (n >= 5 && i === 2));
};
/** gölge reisler: hikâyede karşılaşılanlar; üçten azsa her dalga dev bir sisli */
const reisler = () => {
  const y = Object.keys(REIS).filter(k => SPECIES[k] && S.seen?.[k]);
  return y.length >= 3 ? y : [];
};
/** balık yarenler karaya çıkmaz: nöbette görünmezler */
let denizde = null;
const balikMi = id => {
  if (!denizde) {
    denizde = new Set();
    for (const b of Object.values(BALIK))
      for (const q of [...(b.t || []), ...(b.dip || [])]) for (let k = q[0]; k && !denizde.has(k); k = SPECIES[k]?.ev?.[1]) denizde.add(k);
  }
  return denizde.has(id);
};
let gece = null; // bu nöbetin reisleri
/** dalganın sislileri → { f: [yaren], rs: reis kuralı } */
export function dalgaKur(z, i, L, kr) {
  const N = NOBET[z],
    K = KURAL[kr] || {},
    dev = devMi(z, kr, i),
    lv = cl(Math.round(L + N.k + (K.k || 0) + (i * 4) / Math.max(2, dalga(z, kr) - 1)), 3, MAX_LV);
  if (N.reis) {
    if (!i || !gece) gece = [...reisler()].sort(() => Math.random() - 0.5);
    const k = gece[i];
    if (k) {
      const c = make(k, lv, { mist: 1, boss: (2.3 + i * 0.35) * ciftPay(lv), shiny: K.sh });
      return { f: [can(c, K)], rs: k };
    }
  }
  const uy = Object.values(SPECIES).filter(s => !s.leg && !balikMi(s.id) && (!K.el || s.el[0] === K.el)),
    al = lv > 26 && uy.filter(s => !s.ev).length > 2 ? uy.filter(s => !s.ev) : uy,
    bir = o => {
      let sp;
      for (let k = 0; k < 20; k++) {
        sp = evAt(al[(Math.random() * al.length) | 0].id, lv, 0.2);
        if (SPECIES[sp] && !SPECIES[sp].leg) break;
      }
      return can(make(sp, lv, { mist: 1, shiny: K.sh, ...o }), K);
    };
  if (!dev) return { f: [bir(), bir()], rs: 'nobet' };
  const son = i === dalga(z, kr) - 1,
    c = bir({ boss: (N.reis ? 3.4 : N.b) * (son ? 1 : 0.72) * ciftPay(lv) });
  return { f: [c], rs: 'nobet' };
}
const can = (c, K) => {
  heal(c);
  if (K.can) c.hp = Math.max(1, Math.round(stats(c).can * K.can));
  return c;
};
/** biten nöbetin ödülü: [eşya, adet]; haftanın ilk kurallı bitirişinde bir pay daha */
export function odul(z, kr) {
  const L = [
      [
        ['yag', 3],
        ['simit', 3],
        ['cay', 1],
      ],
      [
        [MACUN[(Math.random() * 6) | 0], 1],
        ['altin_yag', 2],
        ['borek', 2],
        ['baklava', 1],
      ],
      [
        ['gok_yag', 1],
        ['ceviz', 1],
        [MACUN[(Math.random() * 6) | 0], 3],
        ['mesir', 1],
      ],
      [
        ['gok_yag', 2],
        ['ceviz', 2],
        ['cila', 1],
        ['mesir', 2],
      ],
      [
        ['gok_yag', 2],
        ['ceviz', 3],
        ['cila', 2],
        ['altin_yag', 5],
      ],
    ][z],
    O = [L[(Math.random() * L.length) | 0]],
    o = (S.on = S.on || {});
  if (kr >= 0) {
    if (o.nh?.w !== hafta()) o.nh = { w: hafta(), z: [] };
    if (!o.nh.z.includes(z)) {
      o.nh.z.push(z);
      O.push(['altin_yag', 1 + z]);
    }
  }
  return O;
}
