// Eşya üretimi, değerleri ve ganimet zarları
import { RARITY, BASES, TIER_LVL, AFFIX, AFFIX_BY, LEGENDS, LEGEND, SETS_ITEM, gemValue, upgMul, GEMS } from '../data/esyalar.js';
let uid = 1; export const setUid = v => { uid = Math.max(uid, v); }; export const newUid = () => uid++;
export const SLOT_ROLL = ['silah', 'silah', 'kandil', 'baslik', 'zirh', 'eldiven', 'cizme', 'kolye', 'yuzuk', 'yuzuk'];
export const WCLS = { yasbozan: 'kilic', golgebicen: 'hancer', kandilci: 'asa' };
export const tierOf = l => { let t = 0; for (let i = 0; i < TIER_LVL.length; i++) if (l >= TIER_LVL[i]) t = i; return t; };
export const wbase = l => 7 * Math.pow(1.075, l - 1);
const RM = [1, 1.06, 1.13, 1.2, 1.28, 1.28];

export function affixVal(R, a, lvl, rar) { const s = a.per * lvl, q = rar >= 4 ? R.f(.55, 1) : rar === 3 ? R.f(.35, 1) : R.f(0, 1); const v = (a.lo + s) + (a.hi - a.lo + s * .35) * q; return a.dec ? +v.toFixed(1) : Math.round(v); }
export function rollAffixes(R, it, n, prime) {
  const have = new Set(it.aff.map(a => a[0])); for (let i = 0; i < n; i++) { const pool = AFFIX.filter(a => a.slots.includes(it.s) && !have.has(a.id)); if (!pool.length) break; const a = R.weighted(pool, x => (['guc', 'cev', 'ruh'].includes(x.id) ? (x.id === prime ? x.w * 1.6 : x.w * .25) : x.w)); have.add(a.id); it.aff.push([a.id, affixVal(R, a, it.lvl, it.rar)]); }
}
export function makeItem(R, { lvl, rar, slot, cls, prime, leg, set }) {
  lvl = Math.max(1, Math.round(lvl)); let L = null, S = null;
  if (leg) { L = LEGEND[leg]; slot = L.slot; rar = 4; } else if (set) { S = SETS_ITEM[set[0]]; slot = set[1]; rar = 5; }
  slot = slot || R.pick(SLOT_ROLL); const wc = (L && L.cls) || (S && S.cls) || cls; const it = { u: newUid(), s: slot, w: slot === 'silah' ? WCLS[wc] : undefined, t: tierOf(lvl), lvl, rar, aff: [], up: 0, sock: [] };
  if (L) { it.leg = L.id; it.nm = L.name; } if (S) { it.set = set[0]; it.nm = S.pieces[slot]; }
  const [a, b] = RARITY[rar].affix; rollAffixes(R, it, R.i(a, b), prime); it.q = +R.f(.9, 1.1).toFixed(2);
  if (rar >= 1 && R.chance(.1 + rar * .07)) it.sock.push(null); if (rar >= 3 && R.chance(.25)) it.sock.push(null);
  if (!it.nm) { const base = BASES[slot === 'silah' ? it.w : slot][it.t], best = it.aff[0]; it.nm = rar >= 3 ? `${AFFIX_BY[best[0]].adj} ${it.aff[1] ? AFFIX_BY[it.aff[1][0]].adj + ' ' : ''}${base}` : rar >= 1 ? `${AFFIX_BY[best[0]].adj} ${base}` : base; }
  return it;
}
export const baseName = it => BASES[it.s === 'silah' ? it.w : it.s][it.t];
export function itemBase(it) { // taban değerler
  const m = upgMul(it.up) * RM[it.rar] * (it.q || 1), l = it.lvl, r = {};
  if (it.s === 'silah') { const k = it.w === 'kilic' ? 1.18 : it.w === 'hancer' ? .92 : 1.02, v = wbase(l) * m * k; r.min = Math.max(1, Math.round(v * .82)); r.max = Math.round(v * 1.18); }
  else if (it.s === 'kandil') { r.dmgp = +((3 + l * .12) * m).toFixed(1); r.kaynr = +((4 + l * .1) * m).toFixed(1); }
  else if (it.s === 'kolye') r.direnc = Math.round((3 + l * .5) * m); else if (it.s.startsWith('yuzuk')) r.dmgp = +((1.5 + l * .08) * m).toFixed(1);
  else r.zirh = Math.round((it.s === 'zirh' ? 1.7 : 1) * (4 + l * 2.1) * m);
  return r;
}
export function itemStats(it, out = {}) {
  const add = (k, v) => { out[k] = (out[k] || 0) + v; }, b = itemBase(it); for (const k in b) if (k !== 'min' && k !== 'max') add(k, b[k]);
  const am = 1 + it.up * .025; for (const [id, v] of it.aff) add(AFFIX_BY[id].stat, v * am); for (const g of it.sock) if (g) { const [k, v] = gemValue(g.g, it.s, g.t); add(k, v); } if (it.leg && LEGEND[it.leg].mod?.stat) for (const k in LEGEND[it.leg].mod.stat) add(k, LEGEND[it.leg].mod.stat[k]); return out;
}
// Nadirlik zarı. kind: normal, elit, sandik, boss
export function rollRarity(R, kind, mf = 0, lvl = 1) {
  const w = { normal: [46, 38, 13, 2.6, .55, .22], elit: [0, 38, 44, 14, 3.2, 1.3], sandik: [4, 38, 42, 12, 3, 1.2], boss: [0, 0, 46, 36, 13, 5] }[kind]; const k = 1 + mf / 100, W = w.map((x, i) => i >= 3 ? x * k : i === 2 ? x * Math.sqrt(k) : x); if (lvl < 4) { W[4] = W[5] = 0; W[3] *= .4; } if (lvl < 14) W[5] = 0; let s = W.reduce((a, b) => a + b), r = R.next() * s; for (let i = 0; i < 6; i++) { r -= W[i]; if (r <= 0) return i; } return 0;
}
export function dropItem(R, { lvl, kind, mf, cls, prime, force }) {
  let rar = force ?? rollRarity(R, kind, mf, lvl), leg, set; if (rar === 4) { const pool = LEGENDS.filter(l => !l.cls || l.cls === cls); leg = R.pick(pool).id; } if (rar === 5) { const ss = Object.entries(SETS_ITEM).filter(([, s]) => s.cls === cls), [id, s] = R.pick(ss); set = [id, R.pick(Object.keys(s.pieces))]; }
  return makeItem(R, { lvl: lvl + R.i(-1, 1), rar, cls, prime, leg, set });
}
export const salvage = (it, bonus = 0) => { const r = {}, k = 1 + bonus; if (it.rar <= 1) r.kul = Math.round((it.rar + 1 + it.lvl / 14) * k); else if (it.rar <= 3) { r.kul = Math.round((3 + it.lvl / 10) * k); r.cevher = Math.round((it.rar - 1) * k * (1 + it.lvl / 40)); } else { r.cevher = Math.round(4 * k); r.gozyasi = Math.round(k + it.lvl / 40); } if (it.up) r.kul = (r.kul || 0) + it.up * 2; return r; };
export const sellPrice = it => Math.round((4 + it.lvl * 2.2) * (1 + it.rar * .9) * (1 + it.up * .15));
export const randomGem = (R, lvl) => ({ g: R.pick(Object.keys(GEMS)), t: Math.max(0, Math.min(5, Math.floor(lvl / 13 + R.f(-.8, .6)))) });
