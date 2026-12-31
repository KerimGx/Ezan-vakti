// Kahraman kaydı, seviye, değer hesabı
import { CLASSES, SKILLS, PASSIVES, SKILL_MAX, PASSIVE_MAX, SEAL_RANK } from '../data/siniflar.js';
import { SLOTS, LEGEND, SETS_ITEM, LANTERN, BUILDINGS } from '../data/esyalar.js';
import { NAMES, NAME_VAL } from '../data/metin.js';
import { itemStats, itemBase, makeItem, setUid } from './esya.js';
import { Rng } from './rng.js';

export const LVL_MAX = 60;
export const xpNeed = l => l >= LVL_MAX ? Math.round(26000 * Math.pow(1.02, l - LVL_MAX)) : Math.round((Math.min(300, 34 + (l - 1) * 42) + l * 2.2) * 10 * Math.pow(1.055, l - 1) * (1 + Math.max(0, Math.min(1, (l - 4) / 8)) * .8));
export const mobXp = l => 10 * Math.pow(1.055, l - 1);

export function newAccount() { return { v: 1, lantern: {}, ruh: 0, stash: [], codex: {}, town: { demirhane: 0, nakishane: 0, sifahane: 0, mezarlik: 0, sandik: 0 }, akce: 0, mats: { kul: 0, cevher: 0, gozyasi: 0 }, gems: {}, names: [], held: [], opt: { sarsinti: 1, titresim: 1, ses: .8, muzik: .6, kalite: 'oto', sayi: 1, sokum: 0 }, heroes: [], uid: 1 }; }
export function newHero(cls, name) {
  const C = CLASSES[cls], R = new Rng(7), h = { id: 'h' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), cls, name, lvl: 1, xp: 0, sp: 0, pp: 0, sk: { [C.skills[0].id]: 1 }, seal: {}, pas: {}, bar: [C.skills[0].id, null, null, null, null], eq: {}, bag: [], diff: 1, maxDiff: 1, prog: 0, done: {}, sides: {}, act: 1, at: 'z11', town: 0, time: 0, kills: 0, deaths: 0, pr: { 1: 0 }, well: 0, hatira: {}, hp0: 0, talk: {}, intro: 0, qs: {}, asked: {} };
  const w = makeItem(R, { lvl: 1, rar: 0, slot: 'silah', cls, prime: C.prime }); w.q = 1; h.eq.silah = w; const k = makeItem(R, { lvl: 1, rar: 0, slot: 'kandil', cls, prime: C.prime }); k.q = 1; h.eq.kandil = k; return h;
}
export const HATIRA = { guc: { name: 'Öfke', desc: 'Hasar +%1', st: { dmgp: 1 } }, can: { name: 'Direnç', desc: 'Can +%1', st: { canp: 1 } }, krit: { name: 'Keskinlik', desc: 'Kritik hasarı +%2', st: { kritd: 2 } }, kismet: { name: 'Kısmet', desc: 'Buluntu şansı +%2', st: { sans: 2 } } };

export function skillParams(id, rank, h, P) {
  const s = SKILLS[id], p = { ...s.p, dur: s.dur, cost: s.cost, cd: s.cd, costMul: 1, cdMul: 1, charges: s.p.charges || 1 }; if (p.stat) p.stat = { ...p.stat };
  const si = h.seal[id]; if (si != null && rank >= SEAL_RANK && s.seals[si]) s.seals[si].m(p);
  if (P) for (const m of P.mods) if (m.skill === id) m.m(p);
  p.dmg = (p.dmg || 0) * (1 + .13 * (rank - 1)); if (p.waveDmg) p.waveDmg *= 1 + .13 * (rank - 1); const al = P ? 1 + P.alan / 100 : 1; if (p.radius) p.radius *= al; if (p.range && s.kind === 'melee') p.range *= Math.sqrt(al); if (s.kind === 'cone') p.range *= Math.sqrt(al);
  p.cost = Math.round(p.cost * p.costMul); p.cd = p.cd * p.cdMul * (P ? 1 - Math.min(55, P.cdr) / 100 : 1) * (1 - Math.min(.18, (rank - 1) * .015)); p.kind = s.kind; p.type = s.type; p.id = id; p.anim = s.anim; p.hit = s.hit || .2; p.rank = rank; return p;
}
const KEYS = ['guc', 'cev', 'ruh', 'day', 'can', 'canp', 'zirh', 'zirhp', 'direnc', 'dmgp', 'fizp', 'atesp', 'ayazp', 'golgep', 'isikp', 'krit', 'kritd', 'hiz', 'yuru', 'calma', 'canvur', 'yenile', 'kayn', 'kaynr', 'cdr', 'alan', 'elitp', 'dotp', 'azalt', 'kacis', 'diken', 'sans', 'akce', 'xp', 'cellat', 'sondurus', 'potion', 'dodges'];
export function calc(h, acc, eqOverride) {
  const C = CLASSES[h.cls], S = {}; for (const k of KEYS) S[k] = 0; const add = (o, m = 1) => { for (const k in o) S[k] = (S[k] || 0) + o[k] * m; };
  const l = h.lvl, b = C.base; S.guc += b.guc + b.gl * (l - 1); S.cev += b.cev + b.cl * (l - 1); S.ruh += b.ruh + b.rl * (l - 1); S.day += b.day + b.dl * (l - 1);
  const eq = eqOverride || h.eq, mods = [], procs = [], sets = {}; let wmin = 3, wmax = 5;
  for (const sl of SLOTS) { const it = eq[sl]; if (!it) continue; const st = itemStats(it); add(st); if (sl === 'silah') { const x = itemBase(it); wmin = x.min; wmax = x.max; } if (it.leg) { const L = LEGEND[it.leg]; if (L.mod?.skill) mods.push(L.mod); if (L.on) procs.push(L); } if (it.set) (sets[it.set] = sets[it.set] || new Set()).add(it.s); }
  for (const id in sets) { const n = sets[id].size, B = SETS_ITEM[id].bonus; for (const k of [2, 3, 5]) if (n >= k) { const x = B[k]; if (x.st) add(x.st); if (x.mod) mods.push(x.mod); if (x.on) procs.push({ ...x, id: id + k }); } }
  for (const id in h.pas) { const p = PASSIVES[id], r = h.pas[id]; if (p && r) add(p.st, r * (p.lvlScale ? 1 + l * .12 : 1)); }
  for (const n of LANTERN) { const r = acc.lantern[n.id] || 0; if (r) add(n.st, r); }
  const ml = acc.town.mezarlik, nm = 1 + (ml >= 5 ? .5 : ml >= 3 ? .25 : ml >= 1 ? .1 : 0); for (const i of acc.names) { const N = NAMES[i]; if (N) S[N.st] += NAME_VAL[N.st] * nm; }
  for (const k in h.hatira) add(HATIRA[k].st, h.hatira[k]);
  if (acc.town.sifahane >= 2) S.potion += 25; if (h.hanir) add(h.hanir);
  const P = S; P.prime = S[C.prime]; P.mods = mods; P.procs = procs; P.wmin = wmin; P.wmax = wmax; P.wd = (wmin + wmax) / 2;
  P.maxhp = Math.round((b.hp + b.hpl * (l - 1) + S.day * 4 + S.can) * (1 + S.canp / 100)); P.armor = Math.round((S.zirh + S.guc * .5 + S.cev * .5) * (1 + S.zirhp / 100)); P.resist = S.direnc + S.ruh * .3; P.koru = P.resist + P.armor * (h.cls === 'yasbozan' ? .12 : .085);
  P.krit = Math.min(75, 5 + S.krit + S.cev * .02); P.kritd = 50 + S.kritd; P.speed = C.move * (1 + Math.min(60, S.yuru) / 100); P.haste = 1 + Math.min(110, S.hiz) / 100; P.maxres = C.res.max + S.kayn; P.regen = C.res.regen > 0 ? C.res.regen * (1 + S.kaynr / 100) : C.res.regen; P.gain = 1 + S.kaynr / 100;
  P.pmul = (1 + P.prime / 100); P.azalt = Math.min(60, S.azalt + (h.cls === 'yasbozan' ? 14 : 0)); P.kacis = Math.min(40, S.kacis); P.potions = 3 + (acc.town.sifahane >= 1 ? 1 : 0) + (acc.town.sifahane >= 3 ? 1 : 0) + (acc.town.sifahane >= 5 ? 1 : 0);
  P.power = Math.round(P.wd * P.pmul * (1 + S.dmgp / 100) * (1 + Math.max(S.fizp, S.atesp, S.ayazp, S.golgep, S.isikp) / 200) * (1 + P.krit / 100 * P.kritd / 100) * P.haste * 10 / 10); P.tough = Math.round(P.maxhp / (1 - P.armor / (P.armor + 40 + 14 * l)) / (1 - P.azalt / 100) / (1 - P.kacis / 100)); return P;
}
export const canSkill = (h, id) => { const s = SKILLS[id], r = h.sk[id] || 0; return h.sp > 0 && h.lvl >= s.lvl && r < SKILL_MAX && (r < 1 || h.lvl >= s.lvl + (r - 1) * 2); };
export const canPassive = (h, id) => h.pp > 0 && (h.pas[id] || 0) < PASSIVE_MAX;
export function gainXp(h, x) { let up = 0; h.xp += x; while (h.xp >= xpNeed(h.lvl + (h.lvl >= LVL_MAX ? h.hl || 0 : 0))) { h.xp -= xpNeed(h.lvl + (h.lvl >= LVL_MAX ? h.hl || 0 : 0)); if (h.lvl < LVL_MAX) { h.lvl++; h.sp++; if (h.lvl % 2 === 0) h.pp++; } else { h.hl = (h.hl || 0) + 1; h.hp1 = (h.hp1 || 0) + 1; } up++; } return up; }
export const slotFor = (h, it, P) => { if (it.s !== 'yuzuk') return it.s; if (!h.eq.yuzuk1) return 'yuzuk1'; if (!h.eq.yuzuk2) return 'yuzuk2'; return null; };
export function compare(h, acc, it) { // it takılırsa güç ve dayanıklılık değişimi
  const base = calc(h, acc), test = s => { const p = calc(h, acc, { ...h.eq, [s]: it }); return { slot: s, dp: p.power - base.power, dt: p.tough - base.tough, sc: (p.power / base.power - 1) * 1.15 + (p.tough / base.tough - 1) }; }; if (it.s === 'silah' && it.w !== CLASSES[h.cls].weapon) return null; if (it.s !== 'yuzuk') return test(it.s); const a = test('yuzuk1'), b = test('yuzuk2'); return a.sc >= b.sc ? a : b;
}
export const fixUid = acc => { let m = 1; const v = i => { if (i && i.u >= m) m = i.u + 1; }; acc.stash.forEach(v); for (const h of acc.heroes) { h.bag.forEach(v); Object.values(h.eq).forEach(v); } setUid(m); };
export const BAG = 48;
