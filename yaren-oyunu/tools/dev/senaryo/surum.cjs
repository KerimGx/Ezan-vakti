// b eski derlemeyle (ESKI=klasör) aynı odaya girer: ikisi de kimin güncellemesi gerektiğini görür, savaş başlamaz
module.exports = async t => {
  const { ac, KAY, ok, bek, sure } = t,
    k = ad => ({ ...JSON.parse(JSON.stringify(KAY)), name: ad, on: { ip: 9, dn: 1, du: 1 } });
  const P = await Promise.all([ac('a', k('Deniz')), ac('b', k('Ece'))]);
  await Promise.all(
    P.map(async p => {
      await p.evaluate(() => { window.ARK.sonra = { kod: 'ABCDEF' }; });
      await p.kos(6);
      await p.press('.tbtn .btn.gold');
    }),
  );
  await Promise.all(P.map(p => p.bekle(() => window.F.W && !window.F.busy && window.ARK.oda?.durum === 'surum', 40)));
  const [x, y] = await Promise.all(P.map(p => p.evaluate(() => [window.ARK.surumYazi(), !!window.ARK.bagli])));
  ok('yeni taraf', /^Arkadaşının/.test(x[0]) && !x[1], x[0]);
  ok('eski taraf', /^Senin/.test(y[0]) && !y[1], y[0]);
  await P[0].press('.dst2');
  await bek(500);
  await P[0].shot('surum');
  ok('bitti', 1, sure());
};
