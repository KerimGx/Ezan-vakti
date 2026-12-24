// Kayık: öğretici, kürek, şamandıralar, yüzen armağan, olta, kıyıya çıkış, su bineği, açık deniz
module.exports = async (p, shot) => {
  const { ok, git, eylem, isin, son } = await require('./m_ortak.cjs')(p, {
    sil: ['g_kayik', 'kayik'],
    fl: { eyer: 1, kayik0: 0 },
    k: { zone: 'teras', pos: { x: 33, z: 10, ry: 1.5 }, olta: 2, binek: {} },
  });
  const S = (f, a) => p.evaluate(f, a);
  await isin(34.6, 9.6, 1.5);
  ok('yunus konuş', (await eylem()) === 'Konuş');
  ok('görev alındı', await S(() => !!window.S.fl.g_kayik_a));
  await isin(43, 7.4, 1.5);
  await p.adv(0.4);
  await shot('1iskele');
  ok('kayığa bin', (await S(() => window.F.near?.t)) === 'Kayığa Bin', await S(() => window.F.near?.t));
  await S(() => window.F.action());
  await p.adv(0.3);
  await shot('2binis');
  await p.adv(1);
  ok('kayıkta', await S(() => window.F.kayik?.tur === 'kayik'));
  const sam = [
    [52, 15],
    [56, 2],
    [49, -10],
  ];
  for (let i = 0; i < 3; i++) {
    ok('şamandıra ' + i, await git(...sam[i], 40, { stop: `window.__yuru() || window.S.fl.ky${i}` }));
    if (!i) await shot('3kurek');
  }
  await p.adv(0.5);
  ok('üçü yandı', await S(() => !!window.S.fl.ky_ok));
  // yüzen armağan
  const y0 = await S(() => window.S.n.yuzer || 0);
  await S(() => {
    window.S.yuzer = null;
  });
  // olta
  ok('açıkta olta', (await S(() => window.F.near?.t)) === 'Olta At', await S(() => window.F.near?.t));
  await S(() => window.F.action());
  await p.adv(1.6);
  await shot('4olta');
  await S(() => {
    [...document.querySelectorAll('.olta .btn')].pop()?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 5, clientY: 5 }));
    [...document.querySelectorAll('.olta .btn')].pop()?.dispatchEvent(new PointerEvent('pointerup', { bubbles: true, clientX: 5, clientY: 5 }));
  });
  for (let i = 0; i < 40 && (await S(() => window.F.busy)); i++) {
    await S(() => {
      document.querySelector('.tapall')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      for (const g of [...document.querySelectorAll('.shade .modal .row .btn, .opts .btn')].slice(-1))
        for (const t of ['pointerdown', 'pointerup']) g.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
      const b = window.__bt;
      if (b?.pickA) b.pickA({ t: 'flee' });
    });
    await p.adv(0.6, { talk: 1 });
  }
  ok('olta bitti, kayıkta', await S(() => !window.F.busy && window.F.kayik && window.F.hero.anim.pose === 'kurek'));
  // kaydet: kıyı konumu
  await S(() => window.F.save());
  ok('kayıt kıyıda', await S(() => window.S.pos.x < 46), await S(() => JSON.stringify(window.S.pos)));
  await S(() => window.F.menu('takim'));
  await p.waitForTimeout(150);
  await S(() => window.__menuClose());
  await p.adv(0.5);
  ok('menüden sonra kayıkta', await S(() => !!window.F.kayik));
  await git(44.6, 5.2, 40, { stop: 'window.__yuru()' });
  await p.until("window.F.near && window.F.near.t === 'Karaya Çık'", 8);
  ok('karaya çık', (await S(() => window.F.near?.t)) === 'Karaya Çık', await S(() => window.F.near?.t));
  await shot('5kiyi');
  await S(() => window.F.action());
  await p.adv(1);
  ok(
    'karada',
    await S(() => !window.F.kayik && window.F.W.walkable(window.F.p.x, window.F.p.z, window.F.p.y)),
    await S(() =>
      window.F.p
        .toArray()
        .map(v => v.toFixed(1))
        .join(),
    ),
  );
  await isin(34.6, 9.6, 1.5);
  await eylem();
  ok('görev bitti', await S(() => !!window.S.fl.g_kayik && !!window.S.fl.kayik));
  // su bineği
  await S(() => {
    const c = window.S.box.find(c => c.sp === 'karetta');
    c.hp = 50;
    window.S.binek = { id: c.id };
  });
  await isin(39.6, 0, 1.5);
  await p.adv(0.6);
  await p.press('.ekb');
  await p.adv(1.4);
  ok('karetta sırtında', await S(() => window.F.kayik?.tur === 'binek' && window.F.binek?.sp === 'karetta'), await S(() => window.F.binek?.sp));
  await git(52, -6, 25);
  await shot('6karetta');
  await git(40, 0, 25, { stop: "window.F.near && window.F.near.t === 'Karaya Çık'" });
  await p.until("window.F.near && window.F.near.t === 'Karaya Çık'", 8);
  await S(() => window.F.action());
  await p.adv(1.2);
  ok('karettadan indi', await S(() => !window.F.kayik && !window.F.binek));
  // açık deniz
  await S(() => {
    const e = { to: 'yol_ada' };
    const Z = window.__dev.ZONES.yol_ada;
    window.F.load(e.to, Object.keys(Z.entry)[0]);
  });
  await p.until('window.F.zone==="yol_ada" && !window.F.busy', 40, { talk: 1 });
  await p.adv(1);
  ok('açık denizde kayıkta', await S(() => window.F.kayik?.tur === 'kayik'));
  const q = await S(() => window.F.W && window.F.acikTur.slice(0, 2));
  ok(
    'ilk şamandıraya',
    await git(...q[0], 60),
    await S(() =>
      window.F.p
        .toArray()
        .map(v => v.toFixed(0))
        .join(),
    ),
  );
  await p.adv(0.4);
  await shot('7deniz');
  ok('yarış çanı', (await S(() => window.F.near?.t)) === 'Kayık Yarışı', await S(() => window.F.near?.t));
  await S(() => window.F.action());
  await p.adv(1, { talk: 1 });
  await S(() => {
    const b = document.querySelector('.opts .btn');
    for (const t of ['pointerdown', 'pointerup']) b?.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
  });
  await p.adv(1);
  const L = await S(() => window.F.acikTur);
  const t0 = await S(() => window.G.t);
  let g = true;
  const ara = { 6: [29, 51], 10: [-23, 15] };
  for (const k of [...L.slice(1), L[0]].flatMap((q, i) => (ara[i] ? [ara[i], q] : [q]))) {
    const v = await git(...k, 40, { stop: 'window.__yuru()' });
    if (!v)
      console.log(
        'takıldı',
        k,
        await S(() =>
          window.F.p
            .toArray()
            .map(v => v.toFixed(0))
            .join(),
        ),
      );
    g = v && g;
  }
  await p.adv(0.5);
  ok('yarış turu', g && (await S(() => !!window.S.tur?.enada)), ((await S(() => window.G.t)) - t0).toFixed(0) + ' sn, rekor ' + (await S(() => window.S.tur?.enada)));
  await shot('8yaris');
  ok('yüzen alınanlar', (await S(() => window.S.n.yuzer || 0)) >= y0, await S(() => window.S.n.yuzer));
  await S(() => {
    const e = window.F.W.Z.exits[0];
    window.F.load(e.to, e.at);
  });
  await p.until('window.F.zone!=="yol_ada" && !window.F.busy', 40, { talk: 1 });
  await p.adv(1);
  ok('denizden çıkınca yaya', await S(() => !window.F.kayik && window.F.sabitY == null && window.F.hero.anim.pose !== 'kurek'), await S(() => window.F.zone));
  await shot('9liman');
  son();
};
