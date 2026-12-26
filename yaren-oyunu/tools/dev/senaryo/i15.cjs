// herkes kendi seviyesiyle: MOD=duello|ikili|nobet, YON=ters ise düşük seviyeli olan çağırır. ESKI ile 2.2.0'a karşı da denenir
module.exports = async t => {
  const { ok, bek, sure } = t,
    MOD = process.env.MOD || 'duello',
    [LA, LB] = process.env.YON === 'ters' ? [14, 58] : [58, 14];
  const sev = (K, l) => K.team.forEach((c, i) => Object.assign(c, { lv: l + i, xp: 0 }));
  const [a, b] = await require('./ortak.cjs')(t, { dz: (A, B) => (sev(A, LA), sev(B, LB)) });
  const ger = p => p.evaluate(() => window.S.team.map(c => [c.id, c.lv]).sort().join('|')),
    sav = p => p.evaluate(() => window.__bt.B.Y.map(y => y.team.map(c => [c.id, c.lv]).sort().join('|'))),
    can = p => p.evaluate(() => window.__bt.B.Y.slice(0, 2).map(y => y.team.map(c => window.__dev.stats(c).can).join()));
  const G = [await ger(a), await ger(b)];
  if (MOD === 'duello') {
    await a.press('.dst2');
    await bek(400);
    await a.press('.arkg .akt:nth-child(1)');
    await bek(300);
    await a.shot('ayar');
    await a.press('.arks .set:nth-child(2) button:nth-child(3)').catch(() => {});
    await a.press('.arkp .btn.gold');
    await b.bekle(() => document.querySelector('.dvt'), 15);
    await bek(300);
    await b.shot('davet');
    await b.press('.dvt .btn.gold');
    await Promise.all([a, b].map(p => p.bekle(() => document.querySelector('.tsec'), 20)));
    await bek(300);
    await Promise.all([a.shot('sec1'), b.shot('sec2')]);
    for (const p of [a, b]) for (const i of [1, 2, 3, 4, 5]) if (await p.evaluate(i => !!document.querySelector(`.tsec .yr:nth-child(${i})`) && !document.querySelector('.tsm .btn.gold:not(.off)'), i)) await p.press(`.tsec .yr:nth-child(${i})`);
    await a.press('.tsm .btn.gold');
    await b.press('.tsm .btn.gold');
  } else if (MOD === 'ikili') {
    await a.evaluate(() => {
      const g = window.F.groups.find(q => !q.su);
      window.F.spawnWild(g, true);
      window.F.wildBattle(window.F.wild.at(-1), false);
    });
  } else {
    await a.evaluate(() => { window.ARK.nobet(1); });
    await b.bekle(() => document.querySelector('.dvt'), 15);
    await b.press('.dvt .btn.gold');
  }
  await Promise.all([a, b].map(p => p.bekle(() => window.__bt?.pickA && window.ARK.kopru, 30)));
  const [x, y] = [await sav(a), await sav(b)];
  const icinde = (k, B) => k.split('|').every(q => B.split('|').includes(q));
  ok('a kendi seviyesiyle', icinde(x[0], G[0]), x[0]);
  ok('b kendi seviyesiyle', icinde(x[1], G[1]), x[1]);
  ok('iki cihazda aynı', x.join('/') === y.join('/') && (await can(a)).join('/') === (await can(b)).join('/'), 'karşı ' + x.slice(2).join(' '));
  await bek(2500);
  await Promise.all([a.shot('s1'), b.shot('s2')]);
  const P = p => p.evaluate(() => window.S.team.map(c => c.lv));
  await a.oto();
  await b.oto();
  const N = MOD === 'nobet' ? 3 : 1;
  for (let i = 0; i < N; i++) {
    await Promise.all([a, b].map(p => p.bekle(() => window.__bt?.B && window.__bt.tohum !== window.__son && window.__bt.B.sonuc, 80)));
    const h = p => p.evaluate(() => { const B = window.__bt.B; window.__son = window.__bt.tohum; return [B.sonuc, B.ozet(), window.__bt.kopru.duzelt || 0]; });
    const [q, r] = [await h(a), await h(b)];
    ok(`sonuç aynı ${i + 1}`, q.join() === r.join() && !q[2], q[0] + ' ' + sure());
    if (q[0] !== 'win') break;
    if (MOD === 'nobet') ok('dalgada seviyeler', 1, (await sav(a)).join(' / '));
  }
  if (MOD === 'duello') {
    await a.press('.dsn .btn.soft');
    await b.press('.dsn .btn.soft').catch(() => {});
  }
  await Promise.all([a, b].map(p => p.bekle(() => !window.F.busy && window.F.W.scene === window.G.scene && !window.ARK.kilit, 40)));
  ok('gezintiye dönüldü', 1, `${LA}: ${await P(a)} | ${LB}: ${await P(b)} ${sure()}`);
};
