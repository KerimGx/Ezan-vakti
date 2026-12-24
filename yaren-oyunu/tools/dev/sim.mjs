// Macerayı üç tür oyuncu gibi oynatıp dengeyi ölçer: node tools/dev/sim.mjs [koşu] [zorluk 0-2] [ayrıntı: hepsi]
import * as R from '../../src/game/rules.js';
import { REISLER, TR, teamOf } from '../../src/data/trainers.js';
import { MOVES } from '../../src/data/moves.js';
import { ZONES } from '../../src/world/zones.js';
import { eff } from '../../src/data/elements.js';
import { SPECIES } from '../../src/data/species.js';
import { evAt } from '../../src/data/yasam.js';
import { S, SET } from '../../src/game/state.js';
const N = +process.argv[2] || 120,
  ZR = process.argv[3] === undefined ? 1 : +process.argv[3],
  ATLA = +(process.env.ATLA || 0), // hocaların ve yabanilerin atlanan payı
  HEPSI = process.argv[4] === 'hepsi',
  r = Math.random;
const grade = q => {
  const x = r();
  return x < q * 0.45 ? 3 : x < q ? 2 : 1;
};
const gelen = (c, f) => Math.max(...SPECIES[f.sp].el.map(e => eff(e, SPECIES[c.sp].el)));
/** oyuncu: q zamanlama becerisi, a reisi okuma ve taktik becerisi */
export const io = (q, a) => ({
  choose: b => {
    const me = b.me,
      Y = b.S[0],
      foe = b.foe,
      h = me.hp / R.stats(me).can,
      nt = b.niy,
      R0 = b.rs;
    const oku = r() < a;
    if (nt?.t === 'buyuk' && oku) {
      const v = b.dmg(1, R0.buyuk).n;
      if (v < me.hp * 0.25) {
      } else {
        const L = me.mv.filter(id => MOVES[id].shield && b.olur(id));
        if (L.length && r() < 0.4) return { t: 'move', id: L[0] };
        return { t: 'kolla' };
      }
    }
    if (nt?.t === 'bekle' && oku) {
      const s = me.mv.filter(id => !MOVES[id].pow && b.olur(id) && (MOVES[id].self || (MOVES[id].heal && h < 0.7)));
      return s.length ? { t: 'move', id: s[0] } : { t: 'kolla' };
    }
    if (b.nefes && !(R0 && nt?.t === 'bekle')) return { t: 'ult' };
    if (h < 0.35 && b.pot > 0 && r() < 0.35 + a * 0.5) {
      b.pot--;
      b.inv[b.potN] = 1;
      return { t: 'item', id: b.potN };
    }
    if (h < 0.4) {
      const s = me.mv.filter(id => MOVES[id].heal && !MOVES[id].pow && b.olur(id));
      if (s.length && r() < 0.3 + a * 0.5) return { t: 'move', id: s[0] };
    }
    const k = gelen(me, foe);
    if (k > 1.5 && r() < 0.25 + a * 0.3 && !b.sw) {
      const i = Y.team.findIndex((c, i) => i !== Y.i && c.hp > R.stats(c).can * 0.5 && gelen(c, foe) <= 1);
      if (i >= 0) {
        b.sw = 1;
        return { t: 'swap', i };
      }
    }
    b.sw = 0;
    const L = me.mv.filter(id => MOVES[id].pow && b.olur(id)).map(id => MOVES[id]);
    let best = L[0] || MOVES[me.mv[0]],
      bs = -1;
    for (const m of L) {
      const s = b.dmg(0, m).n * (0.75 + r() * (1 - a) * 0.7) * (R.ahenk(Y, m) ? 1 + a * 0.06 : 1);
      if (s > bs) {
        bs = s;
        best = m;
      }
    }
    return { t: 'move', id: best.id };
  },
  timing: () => grade(q),
  guard: () => grade(q * 0.9),
  next: b => {
    let best = -1,
      bs = -99;
    b.S[0].team.forEach((c, i) => {
      if (c.hp <= 0) return;
      const s = c.lv + r() * 3 - gelen(c, b.foe) * 5;
      if (s > bs) ((bs = s), (best = i));
    });
    return best;
  },
  bond: () => 1,
});
const B1 = {
  ova: {
    catch: [
      ['leylim', 5],
      ['kangalcik', 6],
    ],
    tr: ['efe', 'cem', 'elif'],
    mist: [
      ['gelincik', 6],
      ['kangalcik', 7],
      ['leylim', 8],
    ],
    boss: ['lale'],
    wild: 6,
  },
  teras: { catch: [['karetta', 11]], tr: ['temel', 'naz', 'sis1', 'aras1'], boss: ['poyraz'], wild: 7 },
  vadi: { catch: [['cakcakal', 19]], tr: ['baloncu', 'ustabay', 'sureyya', 'uclu1', 'uclu2', 'uclu3'], boss: ['kaya'], wild: 6 },
  magara: { tr: ['hasan', 'derya', 'sis2', 'aras2'], boss: ['yildiz'], wild: 8 },
  doruk: {
    tr: ['kerem', 'ozan', 'sis3'],
    mist: [
      ['kardelik', 34],
      ['buzag', 35],
      ['karayaras', 36],
    ],
    boss: ['ayaz'],
    wild: 8,
  },
  kale: { tr: ['muhafiz1', 'muhafiz2', 'muhafiz3'], boss: ['gece', 'karabasan'], wild: 7 },
};
/** yan işler: kayıp fenerler ve yol hocalarından bir kısmı */
const YAN = { teras: ['mico', 'suna'], vadi: ['tuna', 'yaprak'], magara: ['pehlivan', 'coban'], doruk: ['elvan'], kale: ['piri'] };
/** İkinci Kitap: her diyar bir yol ve bir şehir; yabaniler bölge aralığında */
const B2 = {
  acik: { lv: [48, 51], tr: ['yelkenci', 'dalyanci', 'kayikci'], wild: 4 },
  ada: { lv: [50, 54], tr: ['zeytinci', 'degirmenci', 'bagci', 'ucurtmaci'], boss: ['beste'], wild: 6 },
  bogaz: { lv: [54, 56], tr: ['guvercinci', 'comlekci', 'yolcu'], wild: 4 },
  derin: { lv: [55, 58], tr: ['kandilci', 'kuyucu', 'mahzenci', 'kilitci'], boss: ['halit'], wild: 6 },
  sisli: { lv: [58, 60], tr: ['cayci', 'koprucu', 'siscoban'], wild: 4 },
  yayla: { lv: [59, 62], tr: ['kemenceci', 'varagelci', 'kovanci', 'horoncu'], boss: ['aras4', 'gokce'], wild: 6 },
  gecit: { lv: [62, 64], tr: ['ipci', 'dinleyen', 'adsiz'], wild: 4 },
  kaf: { lv: [64, 68], tr: ['masalci', 'aynaci', 'tekerlemeci', 'tasadam'], boss: ['gece2', 'unutus'], wild: 8 },
};
const HAVUZ = Object.values(SPECIES).filter(s => !s.leg && !s.ev && !['karabasan', 'unutus', 'vefakus'].includes(s.id));
const pot = l => (l > 34 ? 'baklava' : l > 20 ? 'borek' : 'simit');
export async function campaign(q, a, st, acc, zor = 1) {
  SET.zor = zor;
  const team = (S.team = [R.make(st, 5)]);
  S.st = st;
  const lv = () => team.reduce((t, c) => t + c.lv, 0) / team.length;
  const evo = () => {
    for (const c of team) {
      const e = R.canEvolve(c);
      if (e) R.evolve(c, e);
      if (e || r() < 0.5) c.mv = R.defaultMoves(c.sp, c.lv);
    }
  };
  const fight = async (key, foes, o = {}) => {
    if (process.env.EKLV) foes = foes.map(c => R.make(c.sp, c.lv + +process.env.EKLV, { boss: c.boss, mist: c.mist }));
    const f0 = Math.max(...foes.map(c => c.lv));
    for (let k = 0; k < 8; k++) {
      // reis öncesi ve yenilgiden sonra Fener Taşı'nda dinlenir; arada ancak takım yorulunca
      const kal = team.reduce((s, c) => s + c.hp / R.stats(c).can, 0) / team.length;
      if (k || o.din || kal < 0.35 + a * 0.3) team.forEach(R.heal);
      else team.forEach(c => ((c.st = null), c.hp > 0 || (c.hp = 0)));
      foes.forEach(c => (R.heal(c), (c.gone = false)));
      const b = new R.Battle({
        team,
        foes,
        io: io(q, a),
        potN: pot(lv()),
        ...o,
        zor,
        canta: [...(o.canta || [])],
        easy: R.zorluk(zor).gelen * +(process.env.GEL || 1) * (1 - 0.08 * Math.min(4, k)),
        pot: (o.pot || 0) + (k > 1 ? 1 : 0),
      });
      const res = await b.run(),
        A = (acc[key] = acc[key] || { n: 0, w: 0, w4: 0, rd: 0, lv: 0, fl: 0, hp: 0, f: 0 });
      A.n++;
      A.rd += b.round;
      if (!k) (A.f++, (A.lv += lv()), (A.fl += f0));
      if (res === 'win' && !k) A.w++;
      if (res === 'win' && k < 4) A.w4++;
      evo();
      if (res === 'win' || res === 'flee') {
        A.hp += team.reduce((s, c) => s + c.hp / R.stats(c).can, 0) / team.length;
        return;
      }
    }
  };
  const hoca = k => {
    const T = TR[k];
    return fight(k, teamOf(T, st, R.make), { ai: T.ai, reis: T.boss ? T.rs || k : null, canta: T.canta, pot: T.boss ? 3 : 1, din: T.boss });
  };
  const reis = k => {
    if (k === 'karabasan') return fight(k, [R.make('karabasan', 48, { boss: 3 })], { ai: 3, pot: 4, din: 1 });
    const q = REISLER[k];
    return fight(k, [R.make(SPECIES[q.sp] ? q.sp : q.yedek, q.lv, { boss: q.boss })], { ai: q.ai, reis: k, pot: 4, din: 1 });
  };
  await hoca('aras0');
  for (const [B, ad] of [
    [B1, 1],
    [B2, 2],
  ])
    for (const z in B) {
      const p = B[z],
        W = ad === 1 ? ZONES[z].wild : null;
      for (const c of p.catch || []) if (team.length < 5) team.push(R.make(...c));
      const K = [...p.tr, ...(YAN[z] && ad === 1 ? YAN[z] : [])].map(t => () => hoca(t));
      for (const m of p.mist || []) K.push(() => fight(z + '-sisli', [R.make(...m, { mist: 1 })], { wild: 1, ai: 1 }));
      let w = p.wild;
      const yab = i => {
        const g = W && W[Math.min(W.length - 1, ((i * W.length) / p.wild) | 0)],
          [x, y] = g ? g.lv || ZONES[z].lvA : p.lv,
          l = x + ((r() * (y - x + 1)) | 0),
          sp = g ? g.t[(r() * g.t.length) | 0][0] : HAVUZ[(r() * HAVUZ.length) | 0].id;
        return fight(z + '-yabani', [R.make(evAt(sp, l, 0.35), l)], { wild: 1 });
      };
      if (ATLA) for (let i = K.length; i--;) if (r() < ATLA) K.splice(i, 1);
      if (ATLA) w = Math.round(w * (1 - ATLA));
      while (K.length || w) {
        if (w && (r() < 0.5 || !K.length)) await yab(Math.max(0, p.wild - w--));
        else await K.shift()();
      }
      for (const b of p.boss || []) await (TR[b] && !TR[b].reis ? hoca(b) : reis(b));
    }
}
export const OYUNCU = [
  ['yeni', 0.35, 0.3],
  ['orta', 0.65, 0.65],
  ['usta', 0.9, 0.95],
];
if (process.argv[1]?.endsWith('sim.mjs')) {
  const T = {};
  for (const [nm, q, a] of OYUNCU) {
    T[nm] = {};
    for (let i = 0; i < N; i++) await campaign(q, a, ['kozkuzu', 'suvan', 'findicik'][i % 3], T[nm], ZR);
  }
  const y = x => String(Math.round(x * 100)).padStart(4);
  console.log(`zorluk ${R.ZOR[ZR].n}, ${N} koşu  |  ilk denemede kazanma %, (4 deneme içinde %), tur, takım sv / rakip sv`);
  console.log('hoca'.padEnd(14) + OYUNCU.map(o => o[0].padEnd(30)).join(''));
  for (const k in T.orta) {
    const reis = TR[k]?.boss || k === 'karabasan' || k === 'unutus';
    if (!HEPSI && /yabani|sisli/.test(k)) continue;
    console.log(
      (reis ? '* ' : '  ') +
        k.padEnd(12) +
        OYUNCU.map(([o]) => {
          const A = T[o][k];
          return `${y(A.w / A.f)} (${y(A.w4 / A.f)}) ${(A.rd / A.n).toFixed(1).padStart(4)}t ${(A.lv / A.f).toFixed(1)}/${(A.fl / A.f).toFixed(0)}`.padEnd(30);
        }).join(''),
    );
  }
}
