// bütün etkinliklerde rövanş ve temiz dönüş. E=id,id… (tur elle bitirilir)
const T = require('./etk.cjs');
const HEP = { yaris: { p: 'sogut' }, saklambac: { y: 'pazar' }, kartopu: { y: 'kar' }, olta: {}, halay: { y: 3, z: 0 }, sinav: { b: 0 }, define: { z: 'koy' }, kamp: { y: 'guvec' } };
module.exports = async d => {
  const { ok, bek, sure } = d,
    [a, b] = await require('./ortak.cjs')(d),
    iki = f => Promise.all([a, b].map(f)),
    say = p => p.evaluate(() => [document.querySelectorAll('.etk,.ets2,.dvt,.hap').length, window.F.W.scene.children.length, window.F.W.cols.length, window.F.busy, window.F.zone].join());
  const once = await iki(say),
    hava = p => p.evaluate(() => window.__dev.HAVA.t);
  /* iki kayıtta ayrı hava: etkinlikte aynı olmalı, dönünce eski hâline gelmeli */ await a.evaluate(() => window.__dev.HAVA.zorla('yagmur', 1, true));
  await b.evaluate(() => window.__dev.HAVA.zorla('sis', 1, true));
  for (const id of (process.env.E || Object.keys(HEP).join()).split(',')) {
    try {
      await T.basla(a, b, id, HEP[id]);
      await T.oynuyor([a, b]);
      await bek(500);
      const hv = await iki(hava);
      if (hv[0] !== hv[1]) ok(id + ' hava aynı', 0, hv.join());
      for (let i = 0; i < 2; i++) {
        await iki(p => p.evaluate(() => window.ARK.et.bit({ oz: 1, bas: 'Deneme', kaz: null, sat: [] })));
        await T.sonuc([a, b], 25);
        await iki(p => p.press('.ets2 .btn.gold'));
        await iki(p => p.bekle(i => window.ARK.et?.tur === i + 1 && !document.querySelector('.ets2'), 25, i));
        await T.oynuyor([a, b]);
        await bek(400);
      }
      if (process.env.FOTO) await a.shot(id);
      const s = await iki(p => p.evaluate(() => window.ARK.et.t.toFixed(1)));
      await iki(p => p.evaluate(() => window.ARK.et.bit({ oz: 1, bas: 'Deneme', kaz: null, sat: [] })));
      await T.sonuc([a, b], 25);
      await b.press('.ets2 .btn:not(.gold)');
      await a.press('.ets2 .btn:not(.gold)').catch(() => {});
      await iki(p => p.bekle(() => !window.ARK.et && !window.F.busy && window.F.zone === 'ova', 30));
      await bek(300);
      const h2 = await iki(hava);
      ok(id + ' iki rövanş, dönüş', h2.join() === 'yagmur,sis', hv[0] + ' · ' + h2.join() + ' · ' + s.join(' / ') + ' ' + sure());
    } catch (e) {
      ok(id + ' rövanş', 0, String(e.message || e).slice(0, 160) + ' ' + sure());
      break;
    }
  }
  const son = await iki(say);
  console.log('önce', once.join(' | '), 'sonra', son.join(' | '));
};
