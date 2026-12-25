// etkinlik senaryolarının ortak yardımcıları
/** iki oyuncuyu etkinliğe sokar; o.hiz: oyun ve etkinlik saati birlikte hızlanır */
exports.basla = async (a, b, id, sec = {}, o = {}) => { const hiz = o.hiz || 5; for (const p of [a, b]) { await p.kos(hiz); await p.evaluate(h => { window.ARK.hiz = h; for (const z in window.__dev.ZONES) if (!window.__dev.ZONES[z].indoor) window.S.fl['v_' + z] = 1; window.ARK.kim(); }, hiz); } await b.bekle(() => window.ARK.E.ac?.has('kaf'), 15); await a.bekle(() => window.ARK.E.ac?.has('kaf'), 15); await a.evaluate(([id, s]) => { window.ARK.etkinlik(id, s); }, [id, sec]); await b.bekle(() => document.querySelector('.dvt'), 25); if (o.davet) await b.shot('davet'); await b.press('.dvt .btn.gold'); await Promise.all([a, b].map(p => p.bekle(() => window.ARK.et && window.ARK.et.T0 != null, 60))); };
exports.oynuyor = L => Promise.all(L.map(p => p.bekle(() => window.ARK.et?.ilk && !window.ARK.et.dur, 60)));
exports.sonuc = (L, sn = 60) => Promise.all(L.map(p => p.bekle(() => document.querySelector('.ets2'), sn)));
exports.oz = p => p.evaluate(() => ({ h: document.querySelector('.ets2 h2')?.textContent, y: document.querySelector('.ets2 .alt')?.textContent, L: [...document.querySelectorAll('.etl tr')].map(t => t.textContent), et: window.S.on.et }));
exports.dunyada = L => Promise.all(L.map(p => p.bekle(() => !window.ARK.et && !window.F.busy && !window.F.gecici && window.F.zone === 'ova', 40)));
/** sonuç tutarlılığı: iki ekranda da "sonuç tutmadı" yok, kazanan tek */
exports.tutar = (x, y) => !/tutmadı/.test(x.h + y.h);
/** arka plana alma: sayfa gizli görünür, döngüsü durur */
exports.gizle = async (p, v) => { await p.evaluate(v => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')); }, v); if (v) await p.dur(); };
