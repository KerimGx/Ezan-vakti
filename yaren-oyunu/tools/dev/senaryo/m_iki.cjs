// Uğraşlar iki kişilik odada: biri binekte, öteki ocakta ve ilan başında; ikili savaş bereketle; hata olmamalı
module.exports = async t => {
  const { ok, bek, sure } = t,
    [a, b] = await require('./ortak.cjs')(t);
  ok('yakın', await a.evaluate(() => window.ARK.yakin()), sure());
  for (const p of [a, b])
    await p.evaluate(() => {
      const S = window.S;
      for (const k of ['g_ot_a', 'topla', 'g_ot_t', 'ocak', 'pis0', 'g_ot', 'g_eyer_a', 'eyer', 'g_eyer', 'binek0', 'ilan0', 'v_ova']) S.fl[k] = 1;
      S.tarif = { tarhana: 1 };
      S.mlz = { nane: 5 };
      S.yem = { tarhana: [0, 0, 2] };
      window.F.refresh();
    });
  await bek(600); // eyer düğmesi bir sonraki karede belirir
  await a.evaluate(() => {
    if (!window.S.team.some(c => c.sp === 'kangal')) window.F.A.hediyeYaren && 0;
    dispatchEvent(new KeyboardEvent('keydown', { key: 'b', code: 'KeyB' }));
  });
  await bek(1800);
  ok('biri binekte', await a.evaluate(() => !!window.F.binek), await a.evaluate(() => window.F.binek?.sp));
  await b.evaluate(() => window.__sofra('tarhana', 3));
  ok('öteki sofra kurdu', await b.evaluate(() => window.S.sofra?.n === 3));
  await a.shot('bin1');
  await b.shot('bin2');
  // binekteyken ikili savaş
  await a.evaluate(() => {
    const g = window.F.groups.find(q => !q.su);
    window.F.spawnWild(g, true);
    window.F.wildBattle(window.F.wild.at(-1), false);
  });
  await Promise.all([a, b].map(p => p.bekle(() => window.__bt?.pickA && window.ARK.kopru, 30)));
  ok('binekten ikili savaşa', 1, sure());
  await a.oto();
  await b.oto();
  await Promise.all([a, b].map(p => p.bekle(() => window.__bt.B.sonuc, 60)));
  const g = p => p.evaluate(() => ({ s: window.__bt.B.sonuc, h: window.__bt.B.ozet() }));
  const [x, y] = [await g(a), await g(b)];
  ok('sonuç aynı', x.s === y.s && x.h === y.h, x.s);
  await Promise.all([a, b].map(p => p.bekle(() => !window.F.busy && window.F.W.scene === window.G.scene && !window.ARK.kilit, 40)));
  ok('ikisi de gezintide', 1, sure());
  ok('ikili savaş bereketi harcamaz', await b.evaluate(() => window.S.sofra?.n === 3), await b.evaluate(() => window.S.sofra?.n));
  await a.shot('bin3');
  await b.shot('bin4');
};
