// "Sahipsizler Sofrası": baştan sona, geceleri
module.exports = async (p, shot) => {
  const { ok, isin, kazan, son } = await require('./m_ortak.cjs')(p, {
    k: { zone: 'koy', pos: { x: 4, z: 12, ry: 0 }, saat: 12 },
    sil: ['hy_sofra', 'hy_sofra_a'],
    dz: K => {
      if (K.gonul) delete K.gonul.hy_sofra;
    },
  });
  const S = (f, a) => p.evaluate(f, a);
  const q = () =>
    S(() => {
      const q = window.__zincir.find(q => q.id === 'hy_sofra');
      return { no: q.no(), h: q.hedefi(), t: q.metin(), bit: !!window.S.fl.hy_sofra };
    });
  const git = async z => {
    if ((await S(() => window.F.zone)) === z) return;
    await S(z => {
      window.__yb = 0;
      window.F.load(z, null, { noenter: 1, nosave: 1, nofade: 1 }).then(() => (window.__yb = 1));
    }, z);
    for (let i = 0; i < 60; i++) {
      if (await p.until('window.__yb && !window.F.busy', 1, { talk: 1 })) return;
      await p.waitForTimeout(60);
    }
  };
  await p.adv(1, { talk: 1 });
  ok('görev açık', (await q()).no === 0, (await q()).t);
  let kare = 0;
  const tek = {};
  for (let i = 0; i < 16; i++) {
    const g = await q();
    if (g.bit) break;
    console.log('adım', g.no, g.t, JSON.stringify(g.h));
    await git(g.h.z);
    if (g.no) await S(() => (window.S.saat = 21.5));
    await p.adv(1);
    // hedefe yaklaş: hedefin çevresinde yürünebilir bir yer
    const [x, z] = await S(h => {
      const W = window.F.W;
      for (const R of [1.3, 1.7, 2.1])
        for (let a = 0; a < 6.3; a += 0.4) {
          const x = h.x + Math.sin(a) * R,
            z = h.y + Math.cos(a) * R;
          if (W.walkable(x, z, W.height(x, z)) && W.free(x, z, 0.4)) return [x, z];
        }
      return [h.x, h.y];
    }, g.h);
    await isin(x, z, Math.atan2(g.h.x - x, g.h.y - z));
    await S(() =>
      window.F.wild.slice().forEach(w => {
        w.tired = 99;
        window.F.grace = 30;
      }),
    );
    await p.adv(0.6);
    await shot('a' + String(kare++).padStart(2, '0'));
    const t = await S(() => window.F.near?.t || null);
    await S(() => window.F.action());
    let sn = 0;
    const nm = g.no + '_' + i;
    // sahneyi oynat: arada fotoğraf, savaş çıkarsa kazan
    for (let k = 0; k < 160; k++) {
      await p.adv(0.7, { talk: 1 });
      await S(k => {
        const L = [...document.querySelectorAll('.opts .btn')],
          b = L[k % 2 ? 0 : Math.min(1, L.length - 1)];
        if (b && !/Sonra gelirim/.test(b.textContent))
          for (const t of ['pointerdown', 'pointerup', 'click']) b.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
      }, k);
      if ([1, 3].includes(g.no) ? k % 3 === 1 : g.no >= 5 && k % 4 === 1) await shot(`s${nm}_${String(k).padStart(3, '0')}`);
      if (await S(() => !!(window.__bt && window.__bt.B && window.F.busy && window.F.W.scene !== window.G.scene))) {
        ok('savaş kazanıldı', await kazan());
      }
      if (!(await S(() => window.F.busy))) {
        if (++sn > 2) break;
      } else sn = 0;
      await p.waitForTimeout(15);
    }
    const y = await q();
    const ilerledi = y.bit || y.no > g.no || y.t !== g.t;
    if (ilerledi) ok(`adım ${g.no} [${t}]`, true, y.t);
    else console.log('söz:', await S(() => document.querySelector('.dlg')?.textContent || ''), 'yeniden deneniyor');
    // aynı kişide başka görevin sözü sıradaysa bir daha konuşulur
    if (!ilerledi && (tek[g.no] = (tek[g.no] || 0) + 1) < 3) continue;
    if (!ilerledi) {
      ok(`adım ${g.no} takıldı`, false);
      await shot('takildi');
      break;
    }
  }
  ok('görev bitti', (await q()).bit);
  ok('Fesçik geldi', await S(() => [...window.S.team, ...(window.S.box || [])].some(c => c.sp === 'fescik')));
  ok(
    'ödül',
    await S(() => (window.S.inv.gok_yag || 0) >= 2 && (window.S.inv.ceviz || 0) >= 2),
    await S(() => JSON.stringify([window.S.inv.gok_yag, window.S.inv.ceviz, window.S.inv.cay])),
  );
  await S(() => (window.S.saat = 22));
  await p.adv(2);
  ok('gece konukları köyde', await S(() => ['hy_nevres', 'hy_kepenek'].every(w => window.F.npcs.some(n => n.d.who === w))));
  await isin(15, 19.4, 2.4);
  await p.adv(1);
  await shot('son_konuk');
  await S(() => (window.S.saat = 10));
  await p.adv(2);
  ok('gündüz yoklar', await S(() => !['hy_nevres', 'hy_kepenek'].some(w => window.F.npcs.some(n => n.d.who === w))));
  son();
};
