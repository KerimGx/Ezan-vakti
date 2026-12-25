// biri fener sınavındayken arkadaşı: aynı bölgeye girer, dolaşır, etkinliğe/düelloya/yanına çağırır. Sınav bölünmez.
const fs = require('fs'),
  path = require('path');
module.exports = async t => {
  const { ok, bek, sure } = t,
    [a, b] = await require('./ortak.cjs')(t),
    pos = { x: 3.2, z: -35.6, ry: 3 },
    cag = (i, s = {}) => b.evaluate(([i, s]) => { window.ARK.etkinlik(i, s); }, [i, s]),
    yazi = (p, r) => p.bekle(r => new RegExp(r).test(document.body.textContent), 12, r).then(() => 1).catch(() => 0),
    sinav = () => a.evaluate(() => ({ on: !!window.__sinav, dv: !!document.querySelector('.dvt'), sure: window.__sinav?.sure || 0, et: !!window.ARK.et }));
  // b başka bölgede bekler, a sınava başlar
  await b.evaluate(() => { window.S.fl.k2_koy = window.S.fl.k2_koy_a = 1; window.F.load('koy'); }); // İkinci Kitap'ın açılış sahnesi görülmüş olsun
  await b.bekle(() => window.F.zone === 'koy' && !window.F.busy, 30);
  await a.addScriptTag({ content: fs.readFileSync(path.join(__dirname, '../sinavbot.js'), 'utf8') });
  await a.evaluate(q => {
    delete window.S.fl.f_ova;
    window.F.p.set(q.x, window.F.W.height(q.x, q.z), q.z);
    window.F.snap();
    const P = { ...window.SB.PROF.usta };
    window.__oto = () => {
      window.__dlg?.();
      const E = window.__sinav;
      if (!E?.on) { P.k0 = null; P.bas = 1; return; }
      if (window.__sak) { E.sure = Math.min(E.sure, 60); E.can = 1; }
      window.SB.oyna(E, P, 1 / 30);
    };
    window.__r = null;
    window.F.run(async () => { window.__r = await window.F.A.ceremony('f_ova', null); });
  }, pos);
  const dugme = async (p, ad, sn = 60) => {
    await p.bekle(ad => [...document.querySelectorAll('.shade .btn')].some(x => x.textContent.includes(ad)), sn, ad);
    await p.evaluate(ad => {
      const q = [...document.querySelectorAll('.shade .btn')].find(x => x.textContent.includes(ad));
      for (const t of ['pointerdown', 'pointerup']) q.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
    }, ad);
  };
  await dugme(a, 'Başlayalım', 25);
  await a.bekle(() => window.__sinav?.on, 30);
  // arkadaş aynı bölgeye gelir, sınav alanına yürür
  await b.evaluate(q => window.F.load('ova', { x: q.x + 2.5, z: q.z + 3, ry: 3 }), pos);
  await b.bekle(() => window.F.zone === 'ova' && !window.F.busy, 30);
  await a.bekle(() => window.ARK.gor, 15);
  let s = await sinav();
  ok('arkadaş gelince sınav sürüyor', s.on && !s.dv, `${s.sure | 0} sn ${sure()}`);
  ok('durumu görünüyor', await b.bekle(() => window.ARK.E?.dur === 7, 10).then(() => 1).catch(() => 0));
  await a.shot('a1');
  await b.shot('b1');
  await cag('halay', { y: 0, z: 0 });
  ok('nazikçe sınavda deniyor', await yazi(b, 'şu an fener sınavında'), sure());
  await b.shot('b2');
  await b.bekle(() => !window.ARK.kilit && !window.F.busy, 15);
  await b.evaluate(() => { window.ARK.cagir(); window.ARK.nobet(0, -1); });
  await bek(600);
  await b.bekle(() => !window.ARK.kilit && !window.F.busy, 15);
  s = await sinav();
  ok('davetler sınavı bölmedi', s.on && !s.dv && !s.et, `${s.sure | 0} sn ${sure()}`);
  // sınav biter → b haber alır, bu kez davet geçer
  await a.bekle(() => !window.__sinav?.on && [...document.querySelectorAll('.shade .btn')].some(x => /Devam|Yeniden dene|Bırak/.test(x.textContent)), 80);
  const son = await a.evaluate(() => window.__sinav?.son);
  await dugme(a, son === 'basar' ? 'Devam' : 'Bırak');
  const haber = yazi(b, 'sınavını bitirdi');
  await a.bekle(() => !window.F.busy, 60);
  ok('sınav sonucu yazıldı', await a.evaluate(s => window.__r === s, son === 'basar'), `${son} ${sure()}`);
  ok('bitince haber gitti', await haber, sure());
  await cag('halay', { y: 0, z: 0 });
  ok('şimdi davet geçiyor', await a.bekle(() => document.querySelector('.dvt'), 12).then(() => 1).catch(() => 0), sure());
};
