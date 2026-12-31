// Sefer ilerleyişi ve köy işlemleri (arayüz ve bot aynı işlevleri kullanır)
import { ZONES, SIDES, ZONE, ZONE_ORDER, ACTS, SETS } from '../data/bolgeler.js';
import { CLASSES, SKILLS } from '../data/siniflar.js';
import { AFFIX, AFFIX_BY, UPG_MAX, upgCost, LANTERN, lanternCost, BUILDINGS, buildCost, STASH, LEGEND, GEMS, GEM_TIER } from '../data/esyalar.js';
import { MOBS } from '../data/canavarlar.js';
import { salvage, sellPrice, affixVal, dropItem } from './esya.js';
import { Rng, hash } from './rng.js';
import { BAG, slotFor, compare, HATIRA } from './kahraman.js';
const R = new Rng((Date.now() & 0xffffff) ^ 0x1234);

export const prog = h => (h.pr = h.pr || { 1: 0 })[h.diff] || 0;
export const unlocked = (h, id) => { const z = ZONE[id]; const i = ZONE_ORDER.indexOf(id); if (i >= 0) return i <= prog(h); return !!(h.asked[id] || h.diff > 1) && isDone(h, z.need); };
export const isDone = (h, id) => !!h.done[id + h.diff];
export function completeZone(h, id) { // dönüş: yeni açılanlar
  const r = { first: !isDone(h, id), next: null, act: 0, last: false }; h.done[id + h.diff] = 1; const i = ZONE_ORDER.indexOf(id); if (i >= 0 && r.first) { if (i === prog(h) && i < ZONE_ORDER.length - 1) { h.pr[h.diff] = i + 1; r.next = ZONE_ORDER[i + 1]; } const z = ZONE[id]; if (z.last) { r.last = true; r.act = 5; h.won = Math.max(h.won || 0, h.diff); if (h.diff < 5) h.maxDiff = Math.max(h.maxDiff, h.diff + 1); } else if (z.final && z.id !== 'z57') { r.act = z.act; h.act = Math.max(h.act, z.act + 1); } } else if (r.first) { h.sp += 1; h.pp += 1; r.side = true; } return r;
}
export const nextZone = id => { const i = ZONE_ORDER.indexOf(id); return i >= 0 && i < ZONE_ORDER.length - 1 ? ZONE_ORDER[i + 1] : null; };
export const curAct = h => ZONE[ZONE_ORDER[Math.min(prog(h), ZONE_ORDER.length - 1)]].act;
export const sideOffers = h => SIDES.filter(z => isDone(h, z.need) && !h.asked[z.id] && !isDone(h, z.id));
export const wellOpen = h => (h.won || 0) >= 1 || h.wellTest;
export const WELL_MODS = { ofkeli: { name: 'Öfkeli', desc: 'Düşmanlar %20 sert vurur', }, kalabalik: { name: 'Kalabalık', desc: 'Daha çok düşman' }, seckin: { name: 'Seçkin', desc: 'Seçkinler iki kat' }, karanlik: { name: 'Karanlık', desc: 'Kandilin menzili kısalır' }, bereket: { name: 'Bereketli', desc: 'Buluntu şansı artar' } };
export function wellZone(floor, h) { const r = new Rng(hash('kuyu' + floor + h.id)), sets = Object.keys(SETS), set = r.pick(sets.filter(s => SETS[s].kind === 'zindan')), all = ZONES.filter(z => z.set === set || (SETS[z.set].kind === 'zindan')), src = r.pick(all), boss = floor % 5 === 0; const pool = [...new Set([...src.mobs, ...r.pick(ZONES).mobs])].slice(0, 5); const B = ['canyutan', 'kokana', 'dipsiz', 'susturan', 'ildir', 'gitmeyen'], m = ['degirmenci', 'obabasi', 'besikci', 'lostromo', 'fenerci', 'basyazici', 'cig', 'cellatbasi', 'aynakral', 'veli0']; return { id: 'kuyu' + floor, name: `Dipsiz Kuyu — ${floor}. kat`, act: 0, lvl: 48 + Math.floor(floor / 2), set, mobs: pool, size: boss ? 60 : 78, final: boss, well: floor, goal: boss ? { t: 'boss', boss: B[(floor / 5 - 1) % 6 | 0], text: 'Katın sahibini uğurla' } : floor % 3 === 0 ? { t: 'boss', boss: r.pick(m), text: 'Kat bekçisini uğurla' } : { t: 'temizle', n: 60, text: 'Sesleri sustur, inişi aç' } }; }

// ---------- alışveriş
const can = (A, c) => (c.akce || 0) <= A.akce && (c.kul || 0) <= A.mats.kul && (c.cevher || 0) <= A.mats.cevher && (c.gozyasi || 0) <= A.mats.gozyasi;
const pay = (A, c) => { if (!can(A, c)) return false; A.akce -= c.akce || 0; for (const k of ['kul', 'cevher', 'gozyasi']) A.mats[k] -= c[k] || 0; return true; };
export const canPay = can;
const mul = (c, k) => { const o = {}; for (const i in c) o[i] = Math.max(c[i] ? 1 : 0, Math.round(c[i] * k)); return o; };
export const upCap = A => [3, 6, 9, 12, 15, 15][A.town.demirhane];
export const upPrice = (A, it) => mul(upgCost(it, it.up), A.town.demirhane >= 5 ? .75 : 1);
export function upgradeItem(A, it) { if (it.up >= Math.min(UPG_MAX, upCap(A))) return 'cap'; if (!pay(A, upPrice(A, it))) return 'para'; it.up++; return 'ok'; }
export const sockPrice = (A, it) => ({ akce: 200 + it.lvl * 60, cevher: 6 + (it.sock.length * 10), gozyasi: it.sock.length ? 2 : 0 });
export function addSocket(A, it) { if (A.town.demirhane < 3 || it.sock.length >= 3) return 'cap'; if (!pay(A, sockPrice(A, it))) return 'para'; it.sock.push(null); return 'ok'; }
export function salvageItem(A, it) { const s = salvage(it, A.town.demirhane >= 2 ? .25 : 0); for (const k in s) A.mats[k] += s[k]; for (const g of it.sock) if (g) addGem(A, g.g, g.t, 1); if (it.leg && !A.codex[it.leg]) s.leg = it.leg; return s; }
export function sellItem(A, it) { const p = sellPrice(it); A.akce += p; for (const g of it.sock) if (g) addGem(A, g.g, g.t, 1); return p; }
const nk = A => A.town.nakishane >= 5 ? .7 : 1;
export const rerollPrice = (A, it) => mul({ akce: Math.round((60 + it.lvl * 22) * Math.pow(1.5, it.rr || 0)), cevher: 1 + Math.floor(it.lvl / 15) + (it.rr || 0), gozyasi: it.rar >= 4 ? 1 : 0 }, nk(A));
export function reroll(A, it, i) { if (A.town.nakishane < 1) return 'kapali'; if (it.rri != null && it.rri !== i) return 'tek'; const have = new Set(it.aff.map(a => a[0])), prime = null; const pool = AFFIX.filter(a => a.slots.includes(it.s) && (!have.has(a.id))); if (!pool.length) return 'yok'; if (!pay(A, rerollPrice(A, it))) return 'para'; const a = R.weighted(pool, x => x.w); it.aff[i] = [a.id, affixVal(R, a, it.lvl, Math.max(it.rar, 3))]; it.rr = (it.rr || 0) + 1; it.rri = i; return 'ok'; }
export const extractPrice = A => mul({ akce: 2500, cevher: 10, gozyasi: 3 }, nk(A));
export function extract(A, it) { if (A.town.nakishane < 3 || !it.leg) return 'kapali'; if (A.codex[it.leg]) return 'var'; if (!pay(A, extractPrice(A))) return 'para'; A.codex[it.leg] = 1; return 'ok'; }
export const imprintPrice = (A, it) => mul({ akce: 1500 + it.lvl * 120, cevher: 12, gozyasi: 5 }, nk(A));
export function imprint(A, it, leg) { if (A.town.nakishane < 4 || !A.codex[leg]) return 'kapali'; const L = LEGEND[leg]; if (it.rar < 2 || it.rar === 5 || it.leg || L.slot !== it.s) return 'uymaz'; if (!pay(A, imprintPrice(A, it))) return 'para'; it.leg = leg; it.rar = 4; it.nm = L.name + ' (işli)'; return 'ok'; }
export const addGem = (A, g, t, n) => { const k = g + t; A.gems[k] = (A.gems[k] || 0) + n; if (A.gems[k] <= 0) delete A.gems[k]; };
export const mergePrice = (A, t) => mul({ akce: Math.round(80 * Math.pow(2.6, t)) }, nk(A));
export function mergeGem(A, g, t) { if (A.town.nakishane < 2 || t >= GEM_TIER.length - 1) return 'kapali'; if ((A.gems[g + t] || 0) < 3) return 'az'; if (!pay(A, mergePrice(A, t))) return 'para'; addGem(A, g, t, -3); addGem(A, g, t + 1, 1); return 'ok'; }
export function socketGem(A, it, i, g, t) { if (i >= it.sock.length || !(A.gems[g + t] > 0)) return 'yok'; if (it.sock[i]) addGem(A, it.sock[i].g, it.sock[i].t, 1); addGem(A, g, t, -1); it.sock[i] = { g, t }; return 'ok'; }
export function unsocket(A, it, i) { if (it.sock[i]) { addGem(A, it.sock[i].g, it.sock[i].t, 1); it.sock[i] = null; } }
export function lanternUp(A, id) { const n = LANTERN.find(x => x.id === id), l = A.lantern[id] || 0; if (l >= n.max) return 'cap'; const c = lanternCost(l); if (A.ruh < c) return 'para'; A.ruh -= c; A.lantern[id] = l + 1; return 'ok'; }
export function build(A, id) { const l = A.town[id]; if (l >= BUILDINGS[id].max) return 'cap'; if (!pay(A, buildCost(id, l))) return 'para'; A.town[id]++; return 'ok'; }
export function bury(A, i) { const k = A.held.indexOf(i); if (k < 0) return false; A.held.splice(k, 1); A.names.push(i); return true; }
export const gamblePrice = h => 60 + h.lvl * 45;
export function gamble(A, h, slot) { if (h.bag.length >= BAG) return 'dolu'; if (!pay(A, { akce: gamblePrice(h) })) return 'para'; let it, k = 0; do { it = dropItem(R, { lvl: h.lvl, kind: 'sandik', mf: 0, cls: h.cls, prime: CLASSES[h.cls].prime }); } while (it.s !== slot && k++ < 400); h.bag.push(it); it.nw = 1; return it; }
export const respecPrice = h => h.lvl < 10 ? 0 : h.lvl * 40;
export function respec(A, h) { if (!pay(A, { akce: respecPrice(h) })) return 'para'; for (const id in h.sk) { h.sp += h.sk[id]; } for (const id in h.pas) h.pp += h.pas[id]; h.sk = { [CLASSES[h.cls].skills[0].id]: 1 }; h.sp -= 1; h.pas = {}; h.seal = {}; h.bar = [CLASSES[h.cls].skills[0].id, null, null, null, null]; return 'ok'; }

export function equip(h, it, slot) { slot = slot || (it.s === 'yuzuk' ? (slotFor(h, it) || 'yuzuk1') : it.s); if (it.s === 'silah' && it.w !== CLASSES[h.cls].weapon) return false; const i = h.bag.indexOf(it), old = h.eq[slot]; if (i >= 0) h.bag.splice(i, 1); if (old) h.bag.push(old); h.eq[slot] = it; delete it.nw; return true; }
export function unequip(h, slot) { if (!h.eq[slot] || h.bag.length >= BAG) return false; h.bag.push(h.eq[slot]); delete h.eq[slot]; return true; }
export function learn(h, id) { h.sp--; h.sk[id] = (h.sk[id] || 0) + 1; if (h.sk[id] === 1) { const i = h.bar.indexOf(null); if (i >= 0) h.bar[i] = id; } }
export { compare };
