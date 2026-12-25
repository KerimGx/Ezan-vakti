// cevher, emek, huy ve marifet iki cihazda: düelloda aynı sayılar, eşit seçenek, ayrıntı paneli, takasla taşınma
module.exports = async t => {
  const { ok, bek, sure } = t;
  const [a, b] = await require('./ortak.cjs')(t, {
    dz: (A, B) => {
      Object.assign(A.team[0], { cv: [30, 30, 30, 30, 30, 30], em: [40, 100, 0, 0, 0, 100], huy: 'atesli', mr: 'pehlivan' });
      Object.assign(A.team[1], { nick: 'Pamuk', cv: [1, 2, 3, 4, 5, 6], em: [6, 5, 4, 3, 2, 1], huy: 'nazli', mr: 'avci' });
      Object.assign(B.team[0], { cv: [0, 0, 0, 0, 0, 0], em: [0, 0, 0, 0, 0, 0], huy: 'dengeli', mr: 'duru' });
    },
  });
  await a.press('.dst2');
  await bek(400);
  await a.press('.arkg .akt:nth-child(1)');
  await bek(300);
  await a.shot('ayar');
  await a.evaluate(() => window.__menuClose?.());
  await bek(400);
  const duel = async g => {
    await a.evaluate(g => { window.ARK.duello({ n: 3, e: 1, g, s: 0 }); }, g);
    await b.bekle(() => document.querySelector('.dvt'), 15);
    await bek(200);
    if (g) await b.shot('davet');
    await b.press('.dvt .btn.gold');
    await Promise.all([a, b].map(p => p.bekle(() => document.querySelector('.tsec'), 20)));
    for (const p of [a, b]) for (const i of [1, 2, 3]) await p.press(`.tsec .yr:nth-child(${i})`);
    await a.press('.tsm .btn.gold');
    await b.press('.tsm .btn.gold');
    await Promise.all([a, b].map(p => p.bekle(() => window.__bt?.pickA && window.ARK.kopru, 30)));
    const oz = p => p.evaluate(() => JSON.stringify(window.__bt.B.Y.map(y => y.team.map(c => [c.sp, c.lv, c.huy, c.mr, c.cv, c.em, c.hp]))));
    const [x, y] = [await oz(a), await oz(b)];
    ok(`iki cihazda aynı değerler (eşit: ${g})`, x === y, x.slice(0, 170));
    const c = JSON.parse(x)[0][0];
    ok(g ? 'cevher ve emek eşitlendi' : 'cevher ve emek taşındı', g ? c[4].join() === '15,15,15,15,15,15' && c[5].join() === '0,0,0,0,0,0' : c[4].join() === '30,30,30,30,30,30' && c[5].join() === '40,100,0,0,0,100', JSON.stringify(c));
    if (!g) {
      await bek(3500);
      await a.press('.bt .card.foe');
      await bek(400);
      await a.shot('panel');
      ok('ayrıntı paneli açıldı', await a.evaluate(() => !!document.querySelector('.ayr')));
      await a.press('.ayr .btn');
    }
    for (const p of [a, b]) await p.oto();
    await Promise.all([a, b].map(p => p.bekle(() => document.querySelector('.dsn'), 70)));
    const [ra, rb] = await Promise.all([a, b].map(p => p.evaluate(() => [window.__bt.B.sonuc, window.__bt.B.ozet(), window.__bt.kopru.duzelt || 0])));
    ok('sonuç aynı', ra.join() === rb.join() && !ra[2], ra[0] + ' ' + sure());
    await a.press('.dsn .btn.soft');
    await b.press('.dsn .btn.soft').catch(() => {});
    await Promise.all([a, b].map(p => p.bekle(() => !window.F.busy && !window.ARK.kilit && !document.querySelector('.dsn'), 20)));
  };
  if (process.env.HANGI !== 'takas') await duel(+(process.env.ESIT || 0));
  else {
    await a.evaluate(() => { window.ARK.etkinlik('takas', {}); });
    await b.bekle(() => document.querySelector('.dvt'), 20);
    await b.press('.dvt .btn.gold');
    await Promise.all([a, b].map(p => p.bekle(() => document.querySelector('.tkp') && !document.querySelector('.bkl'), 25)));
    await a.press('.tkc:nth-child(2)');
    await b.press('.tkc:nth-child(1)');
    await bek(700);
    await a.shot('takas');
    await a.press('.tkk:last-child');
    await bek(400);
    await a.shot('takas2');
    await a.press('.ayr .btn');
    await a.press('.tkp .btn.gold');
    await bek(300);
    await b.press('.tkp .btn.gold');
    await Promise.all([a, b].map(p => p.bekle(() => document.querySelector('.ets2'), 30)));
    const q = await b.evaluate(() => { const c = [...window.S.team, ...window.S.box].find(c => c.nick === 'Pamuk'); return c && [c.cv.join(), c.em.join(), c.huy, c.mr].join(' '); });
    ok('takasta özgün değerler korundu', q === '1,2,3,4,5,6 6,5,4,3,2,1 nazli avci', q);
  }
};
