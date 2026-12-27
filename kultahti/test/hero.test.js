import test from 'node:test';
import assert from 'node:assert/strict';
import { Rng } from '../src/core/rng.js';
import { makeItem, drop, rollRarity, Bag, price } from '../src/game/loot.js';
import { newHero, derive, equip, gainXp, xpFor, armorCut, save, load } from '../src/game/hero.js';
import { AFFIXES, RARITY, UNIQUES, BASES } from '../src/data/items.js';

test('20.000 eşya: seviye sınırı, ek sayısı ve değer aralıkları tutar', () => {
  const rng = new Rng(5);
  for (let n = 0; n < 20000; n++) {
    const lvl = rng.int(1, 40), it = drop(rng, lvl, rng.range(1, 6), rng.int(0, 200)), b = BASES[it.taban];
    assert.ok(it.ad && !/undefined|null/.test(it.ad)); assert.ok(b.sev <= lvl); assert.ok(price(it) > 0);
    if (it.nadir === 'essiz') continue;
    const ids = Object.keys(it.oz).filter(k => k !== 'olum'), [lo, hi] = RARITY[it.nadir].ek;
    assert.ok(ids.length <= hi && ids.length >= Math.min(lo, 1), it.nadir + ids.length);
    for (const id of ids) { const a = AFFIXES.find(x => x.id === id); assert.ok(a.yer.includes(b.yer)); assert.ok(a.k.some(t => t[0] <= lvl && it.oz[id] >= t[1] && it.oz[id] <= t[2])); }
  }
});
test('nadirlik: ganimet çarpanı ve şans eşsiz oranını artırır, sıradanlar çoğunlukta', () => {
  const count = (q, mf) => { const r = new Rng(9), c = { siradan: 0, buyulu: 0, nadir: 0, essiz: 0 }; for (let i = 0; i < 40000; i++) c[rollRarity(r, q, mf)]++; return c; };
  const a = count(1, 0), b = count(5, 0), c = count(1, 150);
  assert.ok(a.siradan > 28000 && a.siradan > a.buyulu && a.buyulu > a.nadir && a.nadir > a.essiz && a.essiz > 0);
  assert.ok(b.essiz > a.essiz * 3 && c.nadir > a.nadir * 1.4);
});
test('çanta: üst üste binmez, dolunca reddeder', () => {
  const rng = new Rng(3), bag = new Bag(); let n = 0;
  while (bag.add(makeItem(rng, 20))) n++;
  const seen = new Set();
  for (const e of bag.items) { const [w, h] = Bag.size(e.it); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (e.x + x) + ',' + (e.y + y); assert.ok(!seen.has(k)); seen.add(k); assert.ok(e.x + x < 10 && e.y + y < 4); } }
  assert.ok(n >= 5);
});
test('kuşanma: güç şartı, yer değiştirme ve dolu çantada eşya kaybolmaz', () => {
  const rng = new Rng(1), h = newHero(rng), agir = makeItem(rng, 20, { base: 'cellat' }), iyi = makeItem(rng, 3, { base: 'baltacik', rarity: 'buyulu' });
  h.bag.add(agir); h.bag.add(iyi);
  assert.match(equip(h, agir, 'silah'), /62 Güç/);
  const eski = h.equip.silah;
  assert.equal(equip(h, iyi, 'silah'), null);
  assert.equal(h.equip.silah, iyi); assert.ok(h.bag.items.some(e => e.it === eski)); assert.ok(!h.bag.items.some(e => e.it === iyi));
  // 2x3 balta 2x4 celladın yerine sığar ama tersi sığmaz: çanta ağzına kadar doluyken cellat geri dönemez.
  const g = newHero(rng); g.guc = 99; g.equip.silah = makeItem(rng, 20, { base: 'cellat' }); const k = makeItem(rng, 1, { base: 'baltacik' });
  g.bag.put(k, 0, 0); while (g.bag.add(makeItem(rng, 5, { base: 'yuzuk' })));
  const once = g.bag.items.length;
  assert.match(equip(g, k, 'silah'), /yer yok/); assert.equal(g.bag.items.length, once); assert.equal(BASES[g.equip.silah.taban].ad, 'Cellat Baltası'); assert.ok(g.bag.items.some(e => e.it === k));
});
test('seviye, türetilmiş değerler ve kayıt gidiş dönüşü', () => {
  const h = newHero(new Rng(2)); const d0 = derive(h);
  assert.equal(gainXp(h, xpFor(1) + xpFor(2) + 3), 2); assert.equal(h.level, 3); assert.equal(h.xp, 3); assert.equal(h.statPoints, 10);
  h.guc += 10; h.skills.baltaUstaligi = 3; const d1 = derive(h);
  assert.ok(d1.hasar[1] > d0.hasar[1] && d1.can > d0.can);
  assert.ok(armorCut(0, 5) === 0 && armorCut(50, 5) < armorCut(150, 5) && armorCut(1e6, 5) === 0.75);
  h.bag.add(makeItem(new Rng(4), 9, { unique: UNIQUES[0] }));
  const g = load(save(h)); assert.deepEqual(derive(g), derive(h)); assert.deepEqual(g.bag.items, h.bag.items); assert.ok(g.bag instanceof Bag);
});
