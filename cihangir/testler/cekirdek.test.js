import test from 'node:test'; import assert from 'node:assert/strict';
import { Harita, BOY } from '../src/cekirdek/harita.js'; import { tur, say, ORAN } from '../src/cekirdek/savas.js';
const h = new Harita(1453);
test('harita: yerler ve geçitler', () => { const say_ = {}; for (const y of h.yerler) say_[y.t] = (say_[y.t] || 0) + 1; console.log(say_); assert.ok(h.yerler.find(y => y.ben)); assert.ok(say_.sehir >= 34, 'şehir ' + say_.sehir); assert.ok(say_.kamp > 120); assert.ok(say_.tapinak === 3 && say_.sunak === 6); assert.equal(h.gecitler.length, 18); });
test('yol: kapalı geçitler bölgeyi mühürler, açık olunca her yere gidilir', () => {
  const b = h.yerler.find(y => y.ben); let kopuk = 0; for (const y of h.yerler) { const ic = h.yol(b.x, b.z, y.x, y.z, () => false); if (y.b === 0) { if (!ic) kopuk++; } else assert.equal(ic, null, `${y.t}#${y.id} bölge ${y.b} geçitsiz ulaşıldı`); if (!h.yol(b.x, b.z, y.x, y.z, () => true)) kopuk++; } console.log('ulaşılamayan', kopuk, '/', h.yerler.length); assert.equal(kopuk, 0);
  h.gecitler.forEach((p, k) => { assert.ok(h.yol(b.x, b.z, p.x, p.z, () => true), p.ad); });
});
const T = (br, kum = [], o = {}) => ({ br, kum, bonus: {}, ofke: 0, etki: [], ...o });
function savas(a, b, orn = () => ORAN.acik) { a.hedefT = b; b.hedefT = a; let t = 0; while (say(a.br) >= 1 && say(b.br) >= 1 && t < 900) { tur([a, b], orn, () => []); t++; } return t; }
test('savaş: eşit güç uzun sürer, üstün tür ve kademe kazanır', () => {
  const t = savas(T([{ t: 'piyade', k: 1, n: 1000 }]), T([{ t: 'piyade', k: 1, n: 1000 }])); console.log('eşit süre', t); assert.ok(t > 60 && t < 600);
  let a = T([{ t: 'piyade', k: 1, n: 1000 }]), b = T([{ t: 'suvari', k: 1, n: 1000 }]); savas(a, b); assert.ok(say(a.br) > say(b.br)); a = T([{ t: 'okcu', k: 3, n: 500 }]); b = T([{ t: 'okcu', k: 1, n: 800 }]); savas(a, b); assert.ok(say(a.br) > 0, 'T3 500 > T1 800');
  a = T([{ t: 'piyade', k: 2, n: 1000 }], [{ id: 'kursad', sv: 20, yt: [3, 3, 0, 0] }]); b = T([{ t: 'piyade', k: 2, n: 1000 }]); const s = savas(a, b); console.log('kumandanlı kalan', say(a.br) | 0, s, 'sn'); assert.ok(say(a.br) > 150);
});
test('kayıp muhasebesi korunur', () => { const a = T([{ t: 'piyade', k: 1, n: 700 }, { t: 'okcu', k: 2, n: 300 }]), b = T([{ t: 'suvari', k: 2, n: 1500 }]); savas(a, b); let z = 0; for (const k in a.zay) z += a.zay[k].reduce((p, c) => p + c, 0); assert.ok(Math.abs(z + say(a.br) - 1000) < 1); });
