// Eşya üretimi, ganimet düşürme ve envanter ızgarası.
import { BASES, AFFIXES, RARITY, UNIQUES } from '../data/items.js';
let nextId = 1;
export const seedIds = n => { nextId = Math.max(nextId, n); };

const fits = (a, base) => a.yer.includes(base.yer);
const tiers = (a, lvl) => a.k.filter(t => t[0] <= lvl);

export function makeItem(rng, lvl, { rarity, base, unique } = {}) {
  if (unique) base = unique.taban;
  if (!base) {
    // Yakın seviyedeki tabanlar daha sık: 20. seviyede deri başlık yağmaz.
    const pool = Object.entries(BASES).filter(([, b]) => b.sev <= lvl).map(([k, b]) => ({ k, w: 1 / (1 + Math.max(0, lvl - b.sev - 4) * 0.35) * (['kolye', 'yuzuk'].includes(b.yer) ? 0.55 : 1) }));
    base = rng.weighted(pool).k;
  }
  const b = BASES[base], it = { id: nextId++, taban: base, nadir: rarity || 'siradan', sev: lvl, oz: {} };
  if (b.hasar) it.hasar = [...b.hasar];
  if (b.zirh) it.zirh = rng.int(...b.zirh);
  if (b.olum) it.oz.olum = Math.round((b.olum - 1) * 100);
  if (unique) {
    it.nadir = 'essiz'; it.ad = unique.ad; it.soz = unique.soz;
    for (const k in unique.oz) it.oz[k] = Math.round(unique.oz[k] * (unique.oz[k] > 9 ? rng.range(0.88, 1.12) : 1));
    return it;
  }
  const [lo, hi] = RARITY[it.nadir].ek;
  let left = rng.int(lo, hi), on = 0, son = 0, adOn = null, adSon = null;
  const cap = it.nadir === 'nadir' ? 3 : 1;
  const pool = AFFIXES.filter(a => fits(a, b) && tiers(a, lvl).length);
  while (left-- > 0) {
    const c = pool.filter(a => !(a.id in it.oz) && (a.tur === 'on' ? on < cap : son < cap));
    if (!c.length) break;
    const a = rng.weighted(c), ts = tiers(a, lvl), t = ts[Math.max(0, ts.length - 1 - (rng.chance(0.35) ? 1 : 0))];
    it.oz[a.id] = rng.int(t[1], t[2]);
    if (a.tur === 'on') { on++; adOn ??= t[3]; } else { son++; adSon ??= t[3]; }
  }
  it.ad = it.nadir === 'nadir' ? rareName(rng) : [adSon, adOn, b.ad].filter(Boolean).join(' ');
  return it;
}
const R1 = ['Kan', 'Kemik', 'Kül', 'Gece', 'Kor', 'Yas', 'Fırtına', 'Kuzgun', 'Demir', 'Ölüm'], R2 = ['Pençesi', 'Yemini', 'Isırığı', 'Kabuğu', 'Çığlığı', 'Mührü', 'Gölgesi', 'Hükmü', 'Öfkesi', 'Bağı'];
const rareName = rng => rng.pick(R1) + ' ' + rng.pick(R2);

// q: düşürenin ganimet çarpanı, mf: büyülü eşya bulma yüzdesi (azalan verim)
export function rollRarity(rng, q, mf) {
  const m = 1 + (mf * 160) / (mf + 160) / 100;
  if (rng.chance(0.006 * q * m)) return 'essiz';
  if (rng.chance(0.045 * q * m)) return 'nadir';
  if (rng.chance(0.2 * Math.min(3, q) * m)) return 'buyulu';
  return 'siradan';
}
export function drop(rng, lvl, q, mf = 0, forced = null) {
  let r = forced || rollRarity(rng, q, mf);
  if (r === 'essiz') {
    const u = UNIQUES.filter(x => x.sev <= lvl);
    if (u.length) return makeItem(rng, lvl, { unique: rng.pick(u) });
    r = 'nadir';
  }
  return makeItem(rng, lvl, { rarity: r });
}
// Ölen canavardan ne düşer: altın, iksir, eşya listesi.
export function lootFor(rng, lvl, q, mf) {
  const out = [];
  if (rng.chance(Math.min(1, 0.32 * Math.sqrt(q)))) out.push({ altin: Math.round(rng.range(3, 8) * (1 + lvl * 0.55) * Math.sqrt(q)) });
  if (rng.chance(0.13)) out.push({ iksir: 'can' });
  if (rng.chance(0.08)) out.push({ iksir: 'mana' });
  const n = q >= 5 ? rng.int(2, 3) : q >= 2 ? 1 : rng.chance(0.13) ? 1 : 0;
  for (let i = 0; i < n; i++) out.push({ esya: drop(rng, lvl, q, mf) });
  return out;
}
export function price(it) {
  const b = BASES[it.taban], pow = Object.values(it.oz).reduce((s, v) => s + Math.abs(v), 0);
  return Math.max(2, Math.round((8 + b.sev * 7 + pow * 3) * RARITY[it.nadir].fiyat));
}

export class Bag {
  constructor(w = 10, h = 4, items = []) { this.w = w; this.h = h; this.items = items; } // {it,x,y}
  static size(it) { const b = BASES[it.taban]; return [b.w, b.h]; }
  at(x, y) { return this.items.find(e => { const [w, h] = Bag.size(e.it); return x >= e.x && y >= e.y && x < e.x + w && y < e.y + h; }); }
  canPut(it, x, y, ignore = null) {
    const [w, h] = Bag.size(it);
    if (x < 0 || y < 0 || x + w > this.w || y + h > this.h) return false;
    return !this.items.some(e => { if (e === ignore) return false; const [ew, eh] = Bag.size(e.it); return x < e.x + ew && e.x < x + w && y < e.y + eh && e.y < y + h; });
  }
  put(it, x, y) { if (!this.canPut(it, x, y)) return false; this.items.push({ it, x, y }); return true; }
  add(it) { for (let x = 0; x < this.w; x++) for (let y = 0; y < this.h; y++) if (this.put(it, x, y)) return true; return false; }
  take(it) { const i = this.items.findIndex(e => e.it === it); return i < 0 ? null : this.items.splice(i, 1)[0].it; }
}
