import test from 'node:test';
import assert from 'node:assert/strict';
import { Rng } from '../src/core/rng.js';
import { World } from '../src/game/sim.js';
import { newHero, save, load } from '../src/game/hero.js';
import { FLOORS, MONSTERS as MON } from '../src/data/monsters.js';
const kur = (floor, seed = 5, f = () => {}) => { const h = newHero(new Rng(seed)); f(h); return new World({ hero: h, floor, seed }); };
const yurut = (w, s, inp = {}) => { for (let i = 0; i < s * 60; i++) w.step(1 / 60, typeof inp === 'function' ? inp(i) : inp); };

test('kamp güvenli; bütün katlar kurulur, canavarlar duvarda doğmaz', () => {
  const k = kur(-1); yurut(k, 2, { mx: 1, my: 0 }); assert.equal(k.mon.length, 0); assert.ok(k.p.x > 13);
  for (let i = 0; i < FLOORS.length; i++) for (let s = 1; s <= 12; s++) { const w = kur(i, s); assert.ok(w.mon.length > 15, i + ' ' + w.mon.length); for (const m of w.mon) assert.ok(w.g.walk(Math.floor(m.x), Math.floor(m.y)), m.ad); assert.equal(!!w.boss, i === 4); }
});
test('vuruş hasar verir, ölen canavar deneyim ve ganimet bırakır', () => {
  const w = kur(0), m = w.mon[0]; w.mon = [m]; m.x = w.p.x + 1; m.y = w.p.y; m.sersem = 99; m.rank = 'sıradan'; m.huy = []; const xp = w.h.xp + w.h.level * 1000;
  yurut(w, 12, { vur: true }); assert.ok(m.olu); assert.ok(w.h.xp + w.h.level * 1000 > xp);
});
test('atılım hasarsız geçer ve bekleme süresi işler; mana yetmezse yetenek çıkmaz', () => {
  const w = kur(-1, 1, h => { h.skills.atilim = 1; }); w.h.mana = 20; w.step(1 / 60, { yetenek: 'atilim', nisan: { x: 1, y: 0 } }); const can = w.h.can; w.yarala(50, 'ates'); w.step(1 / 60, {}); w.yarala(50, 'ates'); assert.ok(w.h.can >= can);
  yurut(w, 0.8); assert.ok(w.p.bekleme.atilim > 0); const m = w.h.mana; w.step(1 / 60, { yetenek: 'atilim' }); assert.ok(w.h.mana >= m); yurut(w, 3); w.h.mana = 0; w.step(1 / 60, { yetenek: 'atilim' }); assert.notEqual(w.p.hal, 'atil');
});
test('can düşmanı: öldüren canavar ad alır, kayıttan sonra aynı katta bekler, ölünce altını geri verir', () => {
  const w = kur(1, 9, h => { h.altin = 1000; }), m = w.mon.find(q => q.rank === 'sıradan'); w.p.dokunulmaz = 0; w.yarala(1e6, 'fizik', m); assert.ok(w.p.olu); assert.equal(w.h.altin, 850); const H = w.h.hasim; assert.equal(H.altin, 150); assert.equal(H.tur, m.tur);
  const h = load(save(w.h)); h.can = 50; assert.equal(new World({ hero: h, floor: 0, seed: 1 }).hasim, undefined); const v = new World({ hero: h, floor: 1, seed: 77 }); assert.equal(v.hasim.ad, H.ad); assert.ok(v.g.walk(Math.floor(v.hasim.x), Math.floor(v.hasim.y)));
  v.yarala(1e6, 'fizik', v.hasim); assert.equal(h.hasim.kez, 2); h.can = 50; const z = new World({ hero: h, floor: 1, seed: 78 }); assert.ok(z.hasim.huy.length >= 3); while (!z.hasim.olu) z.vur(z.hasim, 50); assert.equal(h.hasim, null); assert.ok(z.yer.some(e => e.altin > 200)); assert.ok(z.yer.some(e => e.esya && ['nadir', 'essiz'].includes(e.esya.nadir)));
});
test('boss: uyanır, evre değiştirir, kaçılırsa sıfırlanır, ölünce eşsiz düşürür', () => {
  const w = kur(4, 3, h => { h.level = 15; h.dirilik = 400; }), A = w.map.arena, b = w.boss; w.mon = [b]; w.tazele(); w.h.can = w.d.can; w.p.x = A.x + 4; w.p.y = A.y + 3; yurut(w, 1.6); assert.ok(b.suru.uyan);
  b.can = b.canM * 0.5; yurut(w, 0.2); assert.equal(b.evre, 1); w.p.x = w.map.start.x + 0.5; w.p.y = w.map.start.y + 0.5; yurut(w, 0.1); assert.equal(b.can, b.canM); assert.equal(b.suru.uyan, false);
  while (!b.olu) w.vur(b, 50); assert.ok(w.yer.some(e => e.esya?.nadir === 'essiz')); assert.ok(w.olay.some(e => e.t === 'zafer'));
});
test('dolu çantada yerdeki eşya kaybolmaz; ölüyken etkileşim yok', () => {
  const w = kur(0, 4); w.dok(w.p, [{ altin: 5 }]); const it = { id: 999, taban: 'cellat', nadir: 'siradan', sev: 16, oz: {}, hasar: [1, 2], ad: 'x' }; while (w.h.bag.add({ ...it, id: Math.random() })); w.yer.push({ esya: it, x: w.p.x, y: w.p.y, t: 1 }); w.etkiles(); assert.ok(w.yer.some(e => e.esya === it)); w.p.olu = true; assert.equal(w.etkiles(), null);
});
test('köşe arkasındaki canavar donmaz: görüş hattı yokken de oyuncuya yürür', () => {
  for (const tur of ['iskelet', 'gulyabani', 'hayalet', 'karaHayalet']) for (let s = 1; s <= 6; s++) {
    const w = kur(1, s), g = w.g; let yer = null;
    for (const m of w.mon) { m.olu = true; m.ht = 99; }
    for (let y = 3; y < g.h - 3 && !yer; y++) for (let x = 3; x < g.w - 3 && !yer; x++) if (g.walk(x, y) && g.walk(x + 1, y + 1) && !g.walk(x + 1, y) && g.walk(x, y + 1)) yer = [x, y];
    if (!yer) continue; w.p.x = yer[0] + 0.5; w.p.y = yer[1] + 0.5; w.hucre = -1; w._sight(); w.h.can = w.d.can = 1e6;
    const m = w._spawn((MON[tur]), yer[0] + 1.5, yer[1] + 1.6, { tur, suru: { uyan: true } }); let vurdu = false; for (let i = 0; i < 60 * 8 && !vurdu; i++) { w.h.can = 1e6; w.step(1 / 60, {}); vurdu = w.olay.some(e => e.t === 'yara'); } assert.ok(vurdu, `${tur} tohum ${s}: 8 sn boyunca saldıramadı`);
  }
});
test('can düşmanı öldükten sonra havada kalan oku oyuncuyu öldürürse oyun çökmez', () => {
  const w = kur(1, 9), m = w.mon.find(q => q.rank === 'sıradan'); w.p.dokunulmaz = 0; w.yarala(1e6, 'fizik', m); const h = w.h; h.can = 50;
  const v = new World({ hero: h, floor: 1, seed: 77 }), d = v.hasim, ad = d.ad; while (!d.olu) v.vur(d, 50); assert.equal(h.hasim, null); h.can = 1; v.p.dokunulmaz = 0; v.yarala(1e6, 'soguk', d); assert.ok(v.p.olu); assert.equal(h.hasim.ad, ad); assert.equal(h.hasim.kez, 1);
});
