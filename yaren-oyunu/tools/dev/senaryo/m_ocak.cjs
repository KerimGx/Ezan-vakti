// Toplama ve ocak: otacının görevi, toplama, pişirme oyunu, deneme, sofra bereketi, menü sayfası
module.exports = async (p, shot) => {
  const { ok, isin, eylem, son } = await require('./m_ortak.cjs')(p, { k: { zone: 'koy', pos: { x: 7, z: 16, ry: 3 } } });
  const S = (f, a) => p.evaluate(f, a);
  const yakin = () => S(() => window.F.near?.t || null);
  const bas = s =>
    S(s => {
      const e = typeof s === 'string' ? document.querySelector(s) : null;
      if (!e) return false;
      for (const t of ['pointerdown', 'pointerup', 'click']) e.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
      return true;
    }, s);
  await isin(7.2, 11.4, 0.3);
  await p.adv(0.5);
  await shot('1otaci');
  ok('otacı konuş', (await eylem()) === 'Konuş');
  ok('dağarcık', await S(() => !!window.S.fl.topla));
  await p.adv(0.5);
  const B = await S(() => window.__dev.bitkiler().map(q => [q.x, q.z, q.k, !!q.gece]));
  ok('bitkiler', B.length >= 8, B.map(q => q[2]).join());
  let n = 0;
  for (const [x, z, , g] of B) {
    if (g || n >= 4) continue;
    await isin(x + 0.5, z + 0.6, Math.atan2(-0.5, -0.6));
    await p.adv(0.5);
    if ((await yakin()) !== 'Topla') {
      console.log('yakın', await yakin(), x, z);
      continue;
    }
    if (!n) await shot('2bitki');
    await S(() => window.F.action());
    await p.adv(0.45);
    if (!n) await shot('3topla');
    await p.adv(1);
    n++;
  }
  ok('toplandı', n >= 3 && (await S(() => window.S.n.topla >= 3)), await S(() => JSON.stringify(window.S.mlz)));
  await isin(7.2, 11.4, 0.3);
  await eylem();
  ok('ocak açıldı', await S(() => !!window.S.fl.ocak && !!window.S.tarif.tarhana));
  await isin(5.5, 13, Math.PI);
  await p.adv(0.5);
  ok('pişir düğmesi', (await yakin()) === 'Pişir', await yakin());
  await S(() => window.F.action());
  await p.adv(0.5);
  await shot('4panel');
  await bas('.ocp .btn.gold');
  // oyun
  const oyna = async f => {
    for (let i = 0; i < 90; i++) {
      await p.adv(0.2, { talk: 1 });
      const d = await S(() => {
        const e = document.querySelector('.pis');
        if (!e) return 0;
        const m = e.querySelector('.pism:not(.git)');
        if (m) {
          m.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
          return 1;
        }
        const b = e.querySelector('.pisband'),
          i = e.querySelector('.pisi'),
          u = e.querySelector('.pisu');
        if (b) {
          const v = parseFloat(i.style.left) < parseFloat(b.style.left) + 15;
          u.dispatchEvent(new PointerEvent(v ? 'pointerdown' : 'pointerup', { bubbles: true }));
          return 2;
        }
        if (parseFloat(i.style.left) > 62) u.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        return 3;
      });
      if (f && f[d] && i > 6) {
        await shot(f[d]);
        f[d] = null;
      }
      if (await S(() => !!document.querySelector('.shade .modal .yld'))) return;
    }
  };
  await oyna({ 2: '5ates', 3: '6indir' });
  await p.waitForTimeout(700);
  await shot('7kart');
  const y = await S(() => window.S.pis?.tarhana);
  ok('tarhana pişti', y >= 2, y + ' yıldız');
  await bas('.shade .modal .btn.gold');
  await p.adv(0.4);
  ok('sofra kuruldu', await S(() => window.S.sofra?.n === 3 && window.S.sofra.id === 'tarhana'));
  // deneme: böğürtlen şerbeti
  await S(() => {
    window.S.mlz.bogurtlen = 3;
    window.S.mlz.bal = 2;
    window.S.mlz.elma = 2;
    window.S.mlz.mantar = 3;
    window.S.mlz.kekik = 2;
  });
  await p.adv(0.3);
  await S(() => {
    window.__ocakKapat?.();
  });
  await p.adv(0.4);
  await S(() => window.F.action());
  await p.adv(0.4);
  await S(() => {
    const e = [...document.querySelectorAll('.ocp .itr')].find(q => /Deneme/.test(q.textContent));
    for (const t of ['pointerdown', 'pointerup', 'click']) e.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
  });
  for (let i = 0; i < 3; i++)
    await S(() => {
      const e = [...document.querySelectorAll('.ocp .mkg .mkc')].find(q => /Böğürtlen/.test(q.textContent));
      for (const t of ['pointerdown', 'pointerup', 'click']) e.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
    });
  await p.waitForTimeout(100);
  await shot('8deneme');
  await bas('.ocp .btn.gold');
  await oyna();
  ok('deneyerek tarif', await S(() => !!window.S.tarif.serbet), await S(() => window.S.n.kesif));
  await S(() => {
    const e = document.querySelector('.shade .modal .btn:not(.gold)');
    for (const t of ['pointerdown', 'pointerup', 'click']) e?.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
  });
  await p.adv(0.4);
  await S(() => window.__ocakKapat?.());
  await p.adv(0.5);
  ok('ocaktan çıkıldı', await S(() => !window.F.busy && !window.F.hero.anim.pose && !document.querySelector('.ocp')));
  await isin(7.2, 11.4, 0.3);
  await eylem();
  ok('görev bitti', await S(() => !!window.S.fl.g_ot));
  // savaşta bereket: xp
  await S(() => {
    window.S.sofra = { id: 'revani', n: 2, k: 3 };
  });
  ok(
    'bopt',
    await S(() => {
      const o = window.F.bopt();
      return Math.abs(o.xpk - (o.xpk / 1.25) * 1.25) < 1e-6 && o.xpNot === 'Sofra bereketi';
    }),
    await S(() => window.F.bopt().xpk),
  );
  await S(() => window.F.menu('mutfak'));
  await p.waitForTimeout(250);
  await shot('9menu');
  await S(() => {
    const e = [...document.querySelectorAll('.mks')][1];
    for (const t of ['pointerdown', 'pointerup', 'click']) e.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
  });
  await p.waitForTimeout(100);
  await shot('10yemek');
  await S(() => {
    const e = [...document.querySelectorAll('.mks')][2];
    for (const t of ['pointerdown', 'pointerup', 'click']) e.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
  });
  await p.waitForTimeout(100);
  await shot('11dagarcik');
  await S(() => window.__menuClose());
  await p.adv(0.3);
  // ev ocağı
  await S(() => window.F.load('o_ece', 'in'));
  await p.until('window.F.zone==="o_ece" && !window.F.busy', 30, { talk: 1 });
  await isin(0.2, -1, Math.PI);
  await p.adv(0.5);
  ok('ev ocağı', (await yakin()) === 'Pişir', await yakin());
  // yeni gün
  await S(() => window.F.load('koy', { x: 0, z: 10, ry: 0 }));
  await p.until('window.F.zone==="koy" && !window.F.busy', 30, { talk: 1 });
  const b1 = await S(() => window.__dev.bitkiler().length);
  await S(() => {
    window.S.gun = (window.S.gun || 1) + 1;
    window.__dev.olay('gun', { gun: window.S.gun });
  });
  await p.adv(0.3);
  ok('yeni gün yeniler', (await S(() => window.__dev.bitkiler().length)) > b1, b1 + ' → ' + (await S(() => window.__dev.bitkiler().length)));
  await p.adv(0.3);
  await S(() => {
    window.__dev.olay('hava', { t: 'yagmur' });
  });
  await p.adv(0.2);
  ok('yağmur mantarı', await S(() => window.__dev.bitkiler().filter(q => q.k === 'mantar').length >= 4));
  son();
};
