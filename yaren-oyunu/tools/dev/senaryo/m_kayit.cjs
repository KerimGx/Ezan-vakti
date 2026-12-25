// Kaydet, oyunu kapat, aç: binek, kayık, sofra, ilan, toplama ve izler yerinde mi
module.exports = async (p, shot) => {
  const { ok, isin, son } = await require('./m_ortak.cjs')(p, { k: { zone: 'ova', pos: { x: -33, z: 4, ry: 3 } } });
  const S = (f, a) => p.evaluate(f, a);
  await S(() => {
    const s = window.S;
    for (const k of ['g_ot_a', 'topla', 'g_ot_t', 'ocak', 'g_ot', 'eyer', 'g_eyer', 'g_eyer_a', 'binek0', 'ilan0', 'kayik', 'g_kayik', 'kayik0', 'g_huner', 'huner_n'])
      s.fl[k] = 1;
    s.tarif = { tarhana: 1 };
    s.mlz = { nane: 4 };
    s.sofra = { id: 'tarhana', n: 2, k: 2 };
    window.__dev.IL();
    const L = window.__dev.ilanlar('ova');
    L[0].alindi = 1;
    s.ilan.e.push({ ...L[0] });
  });
  await S(() => window.F.load('ova', { x: -30, z: 8, ry: 0 }));
  await p.until('window.F.zone==="ova" && !window.F.busy', 30, { talk: 1 });
  const q = await S(() => {
    const q = window.__dev.bitkiler().find(q => !q.gece);
    return [q.x, q.z, q.i];
  });
  await isin(q[0] + 0.5, q[1] + 0.6, -2.4);
  await p.adv(0.5);
  await S(() => window.F.action());
  await p.adv(1.6);
  await S(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'b', code: 'KeyB' })));
  await p.adv(2);
  ok('binekte', await S(() => !!window.F.binek));
  const oz = () =>
    S(() =>
      JSON.stringify([window.S.sofra, window.S.mlz, window.S.ilan.e.map(e => [e.t, e.ad, e.k]), window.S.ilan.l.ova.map(e => e.ad), window.S.topla, window.S.tarif]),
    );
  const ilk = await oz();
  const ac = async () => {
    await S(() => window.F.save());
    await p.reload();
    await p.waitForFunction(() => window.STEP && document.querySelector('.tbtn'), null, { timeout: 30000 });
    await p.press('.tbtn .btn.gold');
    await p.until('window.F.W && !window.F.busy && window.F.hud', 40, { talk: 1 });
    await p.adv(1);
  };
  await ac();
  ok('kayıt aynı', (await oz()) === ilk, (await oz()) === ilk ? '' : ilk + '\n' + (await oz()));
  ok('toplanan geri gelmedi', await S(i => !window.__dev.bitkiler().some(q => q.i === i), q[2]));
  ok('yaya ve serbest', await S(() => !window.F.busy && !window.F.hero.anim.pose));
  // kayıktayken kaydet: açılışta kıyıda olmalı
  await S(() => window.F.load('teras', { x: 38, z: 8, ry: 1.5 }));
  await p.until('window.F.zone==="teras" && !window.F.busy', 30, { talk: 1 });
  await isin(43, 7.4, 1.5);
  await p.adv(0.6);
  const t = await S(() => window.F.near?.t);
  await S(() => window.F.action());
  await p.adv(3, { talk: 1 });
  ok('kayıkta', await S(() => !!window.F.kayik), t);
  await ac();
  ok(
    'açılışta iskelede',
    await S(
      () =>
        Math.hypot(window.F.p.x - 43, window.F.p.z - 7.4) < 3 &&
        (window.F.W.depth(window.F.p.x, window.F.p.z) < 0.5 || window.F.W.height(window.F.p.x, window.F.p.z) > window.F.W.Z.water.y),
    ),
    await S(() => [window.F.p.x.toFixed(1), window.F.p.z.toFixed(1), !!window.F.kayik].join()),
  );
  // açık denizde kaydet
  await S(() => window.F.load('yol_ada'));
  await p.until('window.F.zone==="yol_ada" && !window.F.busy', 30, { talk: 1 });
  await p.adv(1);
  await ac();
  ok('açık denizde kayıkta açılır', await S(() => window.F.zone === 'yol_ada' && window.F.kayik?.tur === 'kayik'));
  await shot('1');
  son();
};
