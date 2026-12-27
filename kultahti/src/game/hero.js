// Kahraman: özellikler, seviye, kuşanma ve türetilmiş savaş değerleri.
import { BASES, SLOTS } from '../data/items.js';
import { SKILLS } from '../data/skills.js';
import { Bag, makeItem } from './loot.js';

export const xpFor = l => Math.round(42 * Math.pow(l, 1.72)); // l -> l+1
export const MAX_LEVEL = 60;

export function newHero(rng, ad = 'Akıncı') {
  const h = { ad, level: 1, xp: 0, statPoints: 0, skillPoints: 1, guc: 25, ceviklik: 20, dirilik: 25, irade: 10,
    skills: {}, bar: ['agirDarbe', null, null, null], equip: {}, bag: new Bag(), stash: new Bag(10, 8), altin: 40, iksir: { can: 4, mana: 2 }, zorluk: 0, acikKat: 0, acikZorluk: 0, olum: 0, etkiler: [] };
  h.equip.silah = makeItem(rng, 1, { base: 'baltacik' });
  h.equip.govde = makeItem(rng, 1, { base: 'deriZirh' });
  const d = derive(h); h.can = d.can; h.mana = d.mana;
  return h;
}

export function derive(h, zorlukDirenc = 0) {
  const t = { hasarYuzde: 0, hasar: 0, ates: 0, soguk: 0, zirhYuzde: 0, zirh: 0, mana: 0, can: 0, guc: 0, ceviklik: 0, hizYuzde: 0, yuru: 0, canCalma: 0, direnc: 0, sans: 0, kritik: 0, canYuzde: 0, sonNefes: 0, olum: 0 };
  const add = o => { for (const k in o) t[k] = (t[k] || 0) + o[k]; };
  let silahYuzde = 0, taban = [1, 3], hiz = 1.2;
  for (const s of SLOTS) {
    const it = h.equip[s];
    if (!it) continue;
    const { hasarYuzde = 0, zirhYuzde = 0, ...oz } = it.oz;
    add(oz);
    // Eşyadaki % hasar ve % zırh yalnız o eşyayı büyütür.
    if (it.hasar) { silahYuzde = hasarYuzde; taban = it.hasar; hiz = BASES[it.taban].hiz; }
    if (it.zirh) t.zirh += Math.round(it.zirh * (1 + zirhYuzde / 100));
  }
  for (const id in h.skills) if (h.skills[id] && SKILLS[id].tip === 'pasif') add(SKILLS[id].etki(h.skills[id]));
  for (const e of h.etkiler || []) add(e.etki);
  const guc = h.guc + t.guc, cev = h.ceviklik + t.ceviklik;
  const can = Math.max(1, Math.round((38 + h.dirilik * 2 + h.level * 5 + t.can) * (1 + t.canYuzde / 100)));
  const zayif = h.can !== undefined && h.can < can * 0.3 ? t.sonNefes : 0;
  const carpan = (1 + guc * 0.011) * (1 + (t.hasarYuzde + zayif) / 100);
  return {
    can, mana: Math.round(14 + h.irade * 1.6 + h.level * 1.6 + t.mana), guc, ceviklik: cev,
    hasar: taban.map(d => Math.max(1, Math.round((d * (1 + silahYuzde / 100) + t.hasar) * carpan))),
    ates: t.ates, soguk: t.soguk, olum: t.olum,
    zirh: Math.round((t.zirh + cev * 0.5) * (1 + t.zirhYuzde / 100)),
    saldiriHizi: hiz * (1 + Math.min(120, t.hizYuzde + zayif) / 100), yuru: 3.55 * (1 + Math.min(60, t.yuru) / 100),
    kritik: Math.min(60, 4 + cev * 0.09 + t.kritik), canCalma: Math.min(12, t.canCalma),
    direnc: Math.min(75, t.direnc + zorlukDirenc), sans: t.sans,
    canYenile: 0.25 + h.level * 0.06, manaYenile: 0.9 + h.irade * 0.035,
  };
}
// Zırh hasarı saldıranın seviyesine göre keser; en çok %75.
export const armorCut = (zirh, lvl) => Math.min(0.75, zirh / (zirh + 55 + lvl * 16));

export function gainXp(h, n) {
  let ups = 0;
  if (h.level >= MAX_LEVEL) return 0;
  h.xp += Math.round(n);
  while (h.level < MAX_LEVEL && h.xp >= xpFor(h.level)) { h.xp -= xpFor(h.level); h.level++; h.statPoints += 5; h.skillPoints++; ups++; }
  if (ups) { const d = derive(h); h.can = d.can; h.mana = d.mana; }
  return ups;
}
export function equipError(h, it, slot) {
  const b = BASES[it.taban];
  if (slot.replace(/\d$/, '') !== b.yer) return 'Buraya takılmaz';
  if (b.guc && h.guc + bonusGuc(h, slot) < b.guc) return `${b.guc} Güç gerekir`;
  return null;
}
const bonusGuc = (h, haric) => SLOTS.reduce((s, k) => s + (k !== haric && h.equip[k]?.oz.guc || 0), 0);

// Çantadan kuşanır; eski eşya çantaya döner. Yer yoksa hiçbir şey değişmez.
export function equip(h, it, slot) {
  const e = equipError(h, it, slot);
  if (e) return e;
  const entry = h.bag.items.find(x => x.it === it), old = h.equip[slot];
  if (!entry) return 'Eşya çantada değil';
  h.bag.take(it);
  if (old && !h.bag.put(old, entry.x, entry.y) && !h.bag.add(old)) { h.bag.items.push(entry); return 'Çantada yer yok'; }
  h.equip[slot] = it;
  return null;
}
export const save = h => JSON.stringify({ v: 1, h: { ...h, etkiler: [], bag: h.bag.items, stash: h.stash.items } });
export function load(s) {
  const { v, h } = JSON.parse(s);
  if (v !== 1) throw new Error('bilinmeyen kayıt sürümü ' + v);
  return { ...h, bag: new Bag(10, 4, h.bag), stash: new Bag(10, 8, h.stash) };
}
