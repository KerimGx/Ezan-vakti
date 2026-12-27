import test from 'node:test';
import assert from 'node:assert/strict';
import { SKILLS, TREES, canLearn } from '../src/data/skills.js';
import { BASES, AFFIXES, UNIQUES, SLOTS } from '../src/data/items.js';
import { MONSTERS, BOSS, FLOORS } from '../src/data/monsters.js';

test('yetenekler: dal ve ön koşullar geçerli, her seviyede sayı üretir', () => {
  for (const [id, s] of Object.entries(SKILLS)) {
    assert.ok(TREES[s.dal], id);
    if (s.on) { assert.equal(SKILLS[s.on].dal, s.dal, id); assert.ok(SKILLS[s.on].sev <= s.sev, id); }
    for (const l of [1, 10, 20]) { assert.doesNotMatch(s.metin(l), /NaN|undefined/, id); for (const f of ['mana', 'hasar']) if (s[f]) assert.ok(Number.isFinite(s[f](l)), id + f); }
  }
  assert.equal(canLearn({ level: 1, skillPoints: 1, skills: {} }, 'agirDarbe'), null);
  assert.match(canLearn({ level: 20, skillPoints: 1, skills: {} }, 'kasirga'), /Önce Ağır Darbe/);
});
test('eşyalar: her yuvaya 1. seviyede bir taban, ekler ve eşsizler geçerli', () => {
  const yerler = new Set(Object.values(BASES).map(b => b.yer));
  for (const s of SLOTS) assert.ok(yerler.has(s.replace(/\d$/, '')), s);
  const ids = new Set([...AFFIXES.map(a => a.id), 'olum']);
  for (const a of AFFIXES) { a.k.forEach((t, i) => { assert.ok(t[1] <= t[2], a.id); if (i) assert.ok(t[0] > a.k[i - 1][0] && t[1] > a.k[i - 1][2], a.id + ' kademe çakışıyor'); }); for (const y of a.yer) assert.ok(yerler.has(y), a.id + y); }
  for (const u of UNIQUES) { assert.ok(BASES[u.taban], u.ad); assert.ok(u.sev >= BASES[u.taban].sev, u.ad); for (const k in u.oz) assert.ok(ids.has(k), u.ad + ' ' + k); }
});
test('katlar: canavarlar tanımlı, zorluk artarak ilerliyor, son katta boss alanı var', () => {
  FLOORS.forEach((f, i) => { for (const [m, w] of f.tur) { assert.ok(MONSTERS[m], m); assert.ok(w > 0); } if (i) assert.ok(f.sev > FLOORS[i - 1].sev); });
  assert.ok(FLOORS.at(-1).arena);
  for (const m of Object.values(MONSTERS)) if (m.cagir) assert.ok(MONSTERS[m.cagir]);
  assert.equal(BOSS.evreler[0].can, 1);
});
