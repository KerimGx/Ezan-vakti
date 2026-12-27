// Ortalama bir oyuncuyu taklit eden bot: yaklaşır, vurur, iksir içer, ganimet kuşanır, canı azalınca çekilir.
import { Rng } from '../src/core/rng.js';
import { World } from '../src/game/sim.js';
import { newHero, equip, derive, equipError } from '../src/game/hero.js';
import { BASES, SLOTS } from '../src/data/items.js';
import { canLearn } from '../src/data/skills.js';
import { price } from '../src/game/loot.js';
const PLAN = ['agirDarbe', 'baltaUstaligi', 'agirDarbe', 'atilim', 'agirDarbe', 'kasirga', 'kanEmici', 'kasirga', 'kalinKemik', 'kasirga', 'baltaUstaligi', 'kasirga', 'kalinKemik', 'baltaUstaligi', 'kasirga', 'baltaUstaligi'];
const power = h => { const d = derive(h); return (d.hasar[0] + d.hasar[1] + d.ates * 2) * d.saldiriHizi * (1 + d.kritik / 100) * 3 + d.can * 0.6 + d.zirh * 0.7 + d.direnc; };
export function manage(h) {
  for (; h.statPoints > 0; h.statPoints--) h[['guc', 'dirilik', 'dirilik', 'guc', 'ceviklik'][h.statPoints % 5]]++;
  let i = Object.values(h.skills).reduce((a, b) => a + b, 0);
  while (h.skillPoints > 0) { const id = [PLAN[i], 'agirDarbe', 'baltaUstaligi', 'kalinKemik', 'kasirga'].find(k => k && !canLearn(h, k)); if (!id) break; h.skills[id] = (h.skills[id] || 0) + 1; h.skillPoints--; i++; }
  for (const e of [...h.bag.items]) for (const s of SLOTS) { if (equipError(h, e.it, s) || !h.bag.items.includes(e)) continue; const old = h.equip[s], a = power(h); h.equip[s] = e.it; const b = power(h); h.equip[s] = old; if (b > a) equip(h, e.it, s); }
  for (const e of [...h.bag.items]) { h.bag.take(e.it); h.altin += Math.round(price(e.it) * 0.25); }
}
export function shop(h) { for (const [k, n, c] of [['can', 8, 18], ['mana', 4, 14]]) while (h.iksir[k] < n && h.altin >= c) { h.iksir[k]++; h.altin -= c; } }
// Bir katı oynar. Dönen: { sonuc:'cikti'|'oldu'|'sure', t, ... }
export function play(h, floor, seed, { limit = 900, temizle = 0.75 } = {}) {
  const w = new World({ hero: h, floor, seed }), dt = 1 / 30, p = w.p, g = w.g; let hedefD = null, hedef = null, icilen = 0, enAz = 1, sıkış = 0, son = { x: p.x, y: p.y };
  const total = w.mon.length;
  const yol = o => { if (hedef !== o) { hedef = o; hedefD = g.distance(Math.floor(o.x), Math.floor(o.y)); } const v = g.descend(hedefD, p.x, p.y); return v || { x: o.x - p.x, y: o.y - p.y }; };
  while (w.t < limit) {
    const inp = {}, alive = w.mon.filter(m => !m.olu); let near = null, nd = 99, cok = 0;
    for (const m of alive) if (m.suru.uyan) { const q = Math.hypot(m.x - p.x, m.y - p.y); if (q < 2.3) cok++; if (q < nd) { nd = q; near = m; } }
    const oran = h.can / w.d.can; enAz = Math.min(enAz, oran);
    if (oran < 0.45 && !p.sifa && h.iksir.can) { inp.iksir = 'can'; icilen++; } else if (h.mana < 7 && h.iksir.mana) inp.iksir = 'mana';
    const kac = w.bolge.find(z => !z.bizim && Math.hypot(z.x - p.x, z.y - p.y) < z.r + 0.2 && z.gecik - z.t < 0.75);
    if (kac) { inp.mx = p.x - kac.x || 1; inp.my = p.y - kac.y; }
    else if (near && nd < 9) {
      if (oran < 0.25 && !h.iksir.can && nd < 4 && Math.floor(w.t) % 3) { inp.mx = p.x - near.x; inp.my = p.y - near.y; }
      else if (nd < 1.5 + near.yaricap) { if (cok >= 3 && h.skills.kasirga) inp.yetenek = 'kasirga'; else if (h.skills.agirDarbe) inp.yetenek = 'agirDarbe'; inp.vur = true; }
      else if (near.def.menzil > 3 && h.skills.atilim && nd < 6 && (p.bekleme.atilim || 0) <= 0) { inp.yetenek = 'atilim'; inp.nisan = { x: (near.x - p.x) / nd, y: (near.y - p.y) / nd }; }
      else { const v = yol({ x: near.x, y: near.y }); hedef = null; inp.mx = v.x; inp.my = v.y; }
    } else {
      const it = w.yer.find(o => o.esya && Math.hypot(o.x - p.x, o.y - p.y) < 8 && !o.birak);
      const uyuyan = alive.filter(m => !m.boss), bit = uyuyan.length <= total * (1 - temizle);
      let o = it || (w.boss && !w.boss.olu && bit ? w.boss : null) || (bit ? { x: w.map.exit.x + 0.5, y: w.map.exit.y + 0.5, son: true } : null);
      if (!o) { const D = g.distance(Math.floor(p.x), Math.floor(p.y)); let b = 1e9; for (const m of uyuyan) { const q = D[g.i(Math.floor(m.x), Math.floor(m.y))]; if (q >= 0 && q < b) { b = q; o = m; } } }
      if (!o) o = { x: w.map.exit.x + 0.5, y: w.map.exit.y + 0.5, son: true };
      const q = Math.hypot(o.x - p.x, o.y - p.y);
      if (o === it && q < 1) { w.etkiles({ tip: 'esya', o: it }); it.birak = true; manage(h); w.tazele(); }
      else if (o.son && q < 1.2) return { sonuc: 'cikti', t: w.t, icilen, enAz, w };
      else { const v = yol(o.son ? (yol.s ||= o) : o); inp.mx = v.x; inp.my = v.y; }
    }
    if (Math.hypot(p.x - son.x, p.y - son.y) > 0.5) { son = { x: p.x, y: p.y }; sıkış = 0; } else if ((sıkış += dt) > 6 && !near) { sıkış = 0; hedef = null; p.x = Math.floor(p.x) + 0.5; p.y = Math.floor(p.y) + 0.5; }
    w.step(dt, inp);
    if (w.olay.some(e => e.t === 'seviye')) { manage(h); w.tazele(); }
    w.olay.length = 0;
    for (const k of ['x', 'y']) if (!Number.isFinite(p[k]) || !Number.isFinite(h.can)) throw new Error('NaN');
    if (p.olu) return { sonuc: 'oldu', t: w.t, icilen, enAz: 0, w };
  }
  return { sonuc: 'sure', t: w.t, icilen, enAz, w };
}
export function campaign(seed, zorluk = 0, maxTry = 60) {
  const h = newHero(new Rng(seed)); h.zorluk = zorluk; const kat = [];
  let f = 0, n = 0; const say = [0, 0, 0, 0, 0], sure = [0, 0, 0, 0, 0], sev = [];
  while (f < 5 && n++ < maxTry) {
    const d = derive(h); h.can = d.can; h.mana = d.mana; h.iksir.can = Math.max(h.iksir.can, 2); shop(h); sev[f] ??= h.level;
    const r = play(h, f, seed * 100 + n); manage(h); sure[f] += r.t;
    if (r.sonuc === 'cikti') f++; else { say[f]++; if (r.sonuc === 'sure') kat.push('SÜRE@' + f); }
  }
  return { bitti: f === 5, olum: say, dakika: sure.map(s => +(s / 60).toFixed(1)), sev, son: h.level, kat };
}
if (process.argv[1]?.endsWith('bot.js')) for (const s of process.argv.slice(2).map(Number)) { const t = Date.now(); console.log(s, JSON.stringify(campaign(s)), ((Date.now() - t) / 1000).toFixed(0) + ' sn'); }
