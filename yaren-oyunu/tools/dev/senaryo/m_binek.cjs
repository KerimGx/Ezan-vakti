// Binek: eyer görevi baştan sona, dörtnala, atlama, savaş, bölge değişimi, iniş
module.exports = async (p, shot) => {
  const { ok, git, eylem, isin, son } = await require('./m_ortak.cjs')(p, { sil: ['g_eyer', 'eyer'], k: { zone: 'ova', pos: { x: 14, z: -3, ry: 2 } } });
  const S = f => p.evaluate(f);
  await isin(15, -5.6, 3);
  ok('saraç konuş', (await eylem()) === 'Konuş');
  ok('görev alındı', await S(() => !!window.S.fl.g_eyer_a));
  await shot('1sarac');
  for (const [x, z] of [
    [21, 17.2],
    [-9, -14.8],
    [42, -26.8],
  ]) {
    await isin(x, z, 3.1);
    ok('parça ' + x, (await eylem()) === 'Al');
  }
  await isin(15, -5.6, 3);
  await eylem(60);
  ok('eyer', await S(() => !!window.S.fl.eyer));
  ok('taycık', await S(() => [...window.S.team, ...window.S.box].some(c => c.sp === 'taycik')));
  await p.adv(1);
  await shot('2dugme');
  await p.press('.ekb');
  await p.adv(0.25);
  await shot('3cikis');
  await p.adv(1.2);
  ok('binildi', await S(() => !!window.F.binek), await S(() => window.F.binek?.sp));
  for (const [x, z] of [
    [22.5, 1.5],
    [31, -3.2],
    [38.2, -14],
  ])
    ok('halka ' + x, await git(x, z, 12, { stop: 'window.__yuru()' }));
  await p.adv(0.2);
  await shot('4kosu');
  for (const [x, z] of [
    [36, -22],
    [38.2, -8],
    [27, -2.4],
    [14, 0.5],
  ])
    await git(x, z, 12);
  await p.adv(0.5);
  await p.until('window.S.fl.g_eyer && !window.F.busy', 20, { talk: 1 });
  ok('görev bitti', await S(() => !!window.S.fl.g_eyer));
  ok('atlama', await S(() => window.S.n.atla > 0), await S(() => window.S.n.atla));
  // hız ölçümü
  await p.adv(1);
  if (!(await S(() => !!window.F.binek))) {
    await p.press('.ekb');
    await p.adv(1.2);
  }
  await isin(-50, 7, 1.5);
  const v = await S(async () => {
    const F = window.F,
      I = window.__dev.IN;
    F.cam.yaw = F.ry + Math.PI;
    I.x = 0;
    I.y = -1;
    let m = 0;
    for (let i = 0; i < 100; i++) {
      window.STEP(1 / 30, false);
      m = Math.max(m, F.spd);
    }
    return m;
  });
  ok('dörtnala hız ~9.5', v > 9 && v < 10.4, v.toFixed(1));
  await shot('5dort');
  await S(() => {
    window.__dev.IN.y = 0;
  });
  await p.adv(1);
  // savaş: bindiğin yaren ilk çıkar, sonra sırtında devam
  await S(() => {
    const F = window.F,
      g = F.groups.find(q => !q.su);
    F.spawnWild(g, true);
    F.wildBattle(F.wild.at(-1), false);
  });
  let sv = 0; // modeller gerçek zamanda yüklenir
  for (let i = 0; i < 60 && !sv; i++) {
    sv = await p.until('window.__bt && window.__bt.B', 0.5);
    if (!sv) await p.waitForTimeout(100);
  }
  if (!sv)
    console.log('savaş yok', await S(() => JSON.stringify([window.F.busy, window.F.wild.length, window.F.groups.map(g => [g.su, g.n])])));
  ok('ilk çıkan binek', await S(() => window.S.team[0].sp === window.F.binek?.sp && window.__bt.B.me === window.S.team[0]));
  await S(() => {
    window.__bt.B.foe.hp = 1;
  });
  await S(() => {
    window.__oto2 = setInterval(() => {}, 1e9);
  });
  for (let i = 0; i < 60 && !(await S(() => !window.F.busy && window.F.W.scene === window.G.scene)); i++) {
    await S(() => {
      const b = window.__bt;
      if (b?.pickA) {
        b.B.foe.hp = Math.min(b.B.foe.hp, 1);
        b.pickA({ t: 'move', id: b.B.me.mv[0] });
      }
      const g = [...document.querySelectorAll('.shade .modal .row .btn')].pop();
      if (g) for (const t of ['pointerdown', 'pointerup']) g.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
    });
    await p.adv(0.8, { talk: 1 });
  }
  await p.adv(1.5);
  ok('savaş sonrası binekte', await S(() => !!window.F.binek && !window.F.busy));
  // kaydet, bölge değiştir
  await S(() => {
    const e = window.F.W.Z.exits.find(q => q.to === 'yol_teras');
    window.F.load(e.to, e.at);
  });
  await p.until('window.F.zone==="yol_teras" && !window.F.busy', 30, { talk: 1 });
  await p.adv(1);
  ok('yeni bölgede binekte', await S(() => !!window.F.binek && !!window.F.binek.a.parent));
  await shot('6yol');
  await S(() => window.F.load('o_nine', 'in'));
  await p.until('window.F.zone==="o_nine" && !window.F.busy', 30, { talk: 1 });
  ok('içeride inmiş', await S(() => !window.F.binek && window.F.hero.anim.pose !== 'bin'));
  await p.adv(1);
  await S(() => window.F.load('ova', { x: -33, z: 9, ry: 2 }));
  await p.until('window.F.zone==="ova" && !window.F.busy', 30, { talk: 1 });
  await p.adv(1);
  await p.press('.ekb');
  await p.adv(1);
  await S(() => window.F.menu('canta'));
  await p.waitForTimeout(200);
  await S(() => window.__menuClose());
  await p.adv(0.5);
  ok('menüden sonra binekte', await S(() => !!window.F.binek));
  await p.press('.ekb');
  await p.adv(0.15);
  await shot('7inis');
  await p.adv(1);
  ok(
    'indi',
    await S(() => !window.F.binek && window.F.follow?.a.visible && Math.abs(window.G.cam.fov - 44) < 1.5),
    await S(() => window.F.follow?.sp + ' ' + window.G.cam.fov),
  );
  await shot('8yaya');
  son();
};
