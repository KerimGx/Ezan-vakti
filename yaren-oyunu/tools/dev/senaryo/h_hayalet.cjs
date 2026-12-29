// Hayalet ottomonlar: gece gelir, gündüz gider, saklambaç, ilk karşılaşma sözü, deniz hayaletleri, iki gece efsanesi
module.exports = async (p, shot) => {
  const { ok, isin, kazan, eylem, son } = await require('./m_ortak.cjs')(p, {
    k: { zone: 'koy', pos: { x: 6, z: 14, ry: 0 }, saat: 12 },
    fl: { f_orman: 1, f_bozkir: 1 },
    sil: ['hayalet_ilk', 'leg_akgeyik', 'leg_kervankiran'],
  });
  const S = (f, a) => p.evaluate(f, a);
  const yukle = async (z, saat) => {
    // dolaşan bir yabani savaş açtıysa önce o biter
    if (await S(() => !!(window.F?.busy && window.__bt?.B))) await kazan();
    await S(
      ([z, h]) => {
        window.S.saat = h;
        window.__yb = 0;
        window.F.load(z, null, { noenter: 1, nosave: 1, nofade: 1 }).then(() => (window.__yb = 1));
      },
      [z, saat],
    );
    for (let i = 0; i < 60; i++) {
      if (await p.until('window.__yb && !window.F.busy', 1, { talk: 1 })) return true;
      await p.waitForTimeout(60);
    }
    return false;
  };
  const say = () =>
    S(() => {
      const F = window.F;
      return { gece: F.wild.filter(w => w.g.gc).length, hay: F.wild.filter(w => w.hay).map(w => w.c.sp), hepsi: F.wild.length, grup: F.groups.filter(g => g.gc).length };
    });
  // 1) her diyarda gece/gündüz
  const eksik = [],
    fazla = [],
    gor = new Set();
  const Z = (process.env.BOLGE || 'koy,ova,teras,orman,bozkir,vadi,liman,doruk,yol_bozkir,ada,yayla,kaf').split(',');
  for (const z of process.env.KISIM ? [] : Z) {
    await yukle(z, 12);
    const g = await say();
    if (g.gece) fazla.push(z + g.gece);
    await yukle(z, 22);
    const n = await say();
    if (n.grup && !n.gece) eksik.push(z);
    if (!n.grup) eksik.push(z + ' (grup yok)');
    n.hay.forEach(s => gor.add(s));
    if (z === 'ova') {
      // aynı bölgede gündüz olunca çekilirler
      await S(() => (window.S.saat = 8));
      await p.adv(9);
      const d = await say();
      ok('sabah olunca çekilirler', d.gece === 0, JSON.stringify([n.gece, d.gece]));
      await S(() => (window.S.saat = 18.45));
      await p.adv(40, { talk: 1 });
      const a = await say();
      ok('akşam olunca kendiliğinden gelirler', a.gece > 0, `${a.gece} hayalet, saat ${await S(() => window.S.saat.toFixed(2))}`);
    }
  }
  ok('gündüz gece hayaleti yok', !fazla.length, fazla.join(' '));
  ok('gece her diyarda hayalet var', !eksik.length, eksik.join(' '));
  console.log('görülen hayaletler:', [...gor].join(' '));
  // 2) saklambaç ve ilk karşılaşma
  if (process.env.KISIM !== 'efsane') await yukle('koy', 22);
  const kim = await S(() => {
    const F = window.F;
    return F.wild.map(w => [w.c.sp, !!w.hay, +w.p.x.toFixed(1), +w.p.z.toFixed(1)]).filter(q => q[1]);
  });
  ok('köyde hayalet', kim.length > 0, JSON.stringify(kim));
  if (kim.length) {
    // saklanan ürkeklerdendir: birini ürkek bir türe çevirip yüzünü oyuncuya döndür
    const [x, z] = await S(() => {
      const L = window.F.wild.filter(w => w.hay),
        w = L.find(w => ['nevresik', 'fescik'].includes(w.c.sp)) || L[0];
      if (!['nevresik', 'fescik'].includes(w.c.sp)) w.c.sp = 'nevresik';
      window.__hw = w;
      return [w.p.x, w.p.z];
    });
    await isin(x + 2.6, z, -Math.PI / 2);
    await S(() => {
      const w = window.__hw,
        F = window.F;
      F.grace = 0;
      w.tired = 0;
      w.ry = Math.atan2(F.p.x - w.p.x, F.p.z - w.p.z);
    });
    await p.adv(0.3);
    await shot('1kir');
    const sk = await p.until('window.F.wild.some(w => w.sk > 0) || window.F.busy', 14);
    ok('hayalet saklandı ya da savaş açıldı', sk);
    await shot('2saklan');
    // açılan savaş başka bir yabaniyle olabilir: ilk hayalet sözü gelene dek hayaletle savaş
    let v = false;
    for (let k = 0; k < 4 && !(await S(() => !!window.S.fl.hayalet_ilk)); k++) {
      if (!(await S(() => window.F.busy))) {
        await S(() => {
          const w = window.F.wild.find(w => w.hay);
          for (const c of window.S.team) c.hp = window.__dev.stats(c).can;
          window.__bt = null;
          if (w) window.F.wildBattle(w, false);
        });
      }
      v = await kazan();
      await p.adv(1, { talk: 1 });
    }
    ok('hayaletle savaş', v);
    await p.adv(3, { talk: 1 });
    ok('ilk hayalet sözü', await S(() => !!window.S.fl.hayalet_ilk));
  }
  // 3) efsaneler: gündüz izi, gece kendisi
  for (const [z, sp, x, y] of [
    ['orman', 'akgeyik', 13.9, 22],
    ['yol_bozkir', 'kervankiran', 20, 20],
  ]) {
    await yukle(z, 12);
    let o = await S(sp => window.F.objs.map(o => o.d?.id || o.id).filter(i => String(i).startsWith(sp)), sp);
    ok(sp + ' gündüz yalnız izi var', o.length === 1 && o[0] === sp + '_iz', o.join(' '));
    await isin(x + 1.4, y, -Math.PI / 2);
    await p.adv(0.5);
    await shot('3' + sp + '_iz');
    await S(() => (window.S.saat = 21));
    await p.adv(1.5);
    o = await S(sp => window.F.objs.map(o => o.d?.id || o.id).filter(i => String(i).startsWith(sp)), sp);
    ok(sp + ' gece kendisi var', o.length === 1 && o[0] === sp, o.join(' '));
    await isin(x + 2.6, y + 1, -Math.PI / 2 - 0.3);
    await p.adv(1);
    await shot('4' + sp);
    await p.adv(0.4);
    const t = await S(() => window.F.near?.t || null);
    await S(() => {
      for (const c of window.S.team) c.hp = window.__dev.stats(c).can;
      window.__bt = null;
      window.F.action();
    });
    for (let i = 0; i < 25 && !(await S(() => !!window.__bt?.B && window.F.W.scene !== window.G.scene)); i++) {
      await p.adv(0.7, { talk: 1 });
      await S(() => {
        const b = document.querySelector('.opts .btn');
        if (b) for (const t of ['pointerdown', 'pointerup', 'click']) b.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
      });
      await p.waitForTimeout(40);
    }
    const v = await kazan();
    ok(sp + ' savaşı', v, t);
    if (!v) {
      await shot('takildi_' + sp);
      console.log(
        await S(() =>
          JSON.stringify({
            busy: window.F.busy,
            bt: !!window.__bt,
            pick: !!window.__bt?.pickA,
            hp: window.__bt?.B?.foe?.hp,
            me: window.__bt?.B?.me?.hp,
            sp: window.__bt?.B?.me?.sp,
            tur: window.__bt?.B?.round,
            opt: [...document.querySelectorAll('.btn')].map(b => b.textContent).slice(0, 14),
          }),
        ),
      );
    }
    await p.adv(2, { talk: 1 });
    ok(sp + ' yenilince/dost olunca kapanır', await S(sp => !!window.S.fl['leg_' + sp], sp));
  }
  // 4) deniz hayaletleri
  const deniz = {};
  for (let i = 0; i < 6; i++) {
    await yukle('liman', 23);
    await p.adv(1);
    for (const b of await S(() => (window.F.balik || []).map(b => b.sp || b.c?.sp))) deniz[b] = (deniz[b] || 0) + 1;
  }
  console.log('gece denizinde:', JSON.stringify(deniz));
  void eylem;
  son();
};
