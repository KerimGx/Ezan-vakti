// savaş 2.0: reis uyarısı, yaren değiştiren hoca, Aras'lı ikili, Unutuş'un üç evresi. HANGI=reis,yaban,eski,degisim,kule,cift,ikili,unutus
module.exports = async ({ ac, KAY, ok, bek, sure }) => {
  const HANGI = (process.env.HANGI || 'reis,cift,ikili,unutus,yaban').split(','),
    SV = +(process.env.SV || 66);
  const K = JSON.parse(JSON.stringify(KAY));
  K.zone = 'ova';
  K.pos = { x: -33, z: 9, ry: 2 };
  K.on = { ip: 9 };
  K.rip = {};
  for (const c of K.team) ((c.hp = 9999), (c.lv = SV), (c.xp = 0));
  const a = await ac('a', K);
  await a.kos(8);
  await a.press('.tbtn .btn.gold');
  await a.bekle(() => window.F.W && !window.F.busy, 30);
  const dol = () =>
    a.evaluate(() => {
      for (const c of window.S.team) ((c.hp = window.__dev.stats(c).can), (c.st = null));
      window.__bt = null;
    });
  await dol();
  await a.oto({ gec: 1 });
  /** seçici ekranda belirince oyunu dondurup fotoğraf çek */
  const yakala = async (ad, sel, max = 60, ek = 0.25) => {
    await a.evaluate(
      ([sel, ek]) => {
        const o = (window.__oto0 = window.__oto0 || window.__oto);
        window.__yak = 0;
        let n = 0;
        window.__oto = () => {
          const e = [...document.querySelectorAll(sel)].find(e => !e.classList.contains('hide') && e.getBoundingClientRect().width > 0);
          if (e && ++n > ek * 30) {
            window.__kos++;
            window.__yak = 1;
            window.__oto = o;
            return;
          }
          if (!e) n = 0;
          o();
        };
      },
      [sel, ek],
    );
    const v = await a
      .bekle(() => window.__yak || (!window.F.busy && window.F.W.scene === window.G.scene), max)
      .then(
        () => a.evaluate(() => window.__yak),
        () => 0,
      );
    if (v) await a.shot(ad);
    ok(ad, v, sure());
    await a.kos(8);
    return v;
  };
  const bas = async f => {
    await a.evaluate(f => {
      window.__son = null;
      window.F.run(async () => {
        window.__son = await new Function('A', 'return ' + f)(window.F.A);
      });
    }, f);
    await a.bekle(() => !!window.__bt, 20);
  };
  const bitir = async ad => {
    await a.evaluate(() => {
      if (window.__oto0) window.__oto = window.__oto0;
    });
    await a.bekle(() => !window.F.busy && window.F.W.scene === window.G.scene, 150);
    ok(ad + ' bitti', (await a.evaluate(() => window.__son)) != null, String(await a.evaluate(() => window.__son)) + ' ' + sure());
    await dol();
  };
  if (HANGI.includes('reis')) {
    await bas("A.duel('kaya2')");
    await yakala('hamle', '.bt:not(.busy) .cmds .mv', 30, 0.1);
    await yakala('ipucu', '.rsb .krl', 90, 0.6);
    await yakala('uyari', '.nyt.buyuk', 60, 0.3);
    await yakala('evre', '.evb', 90, 0.6);
    await bitir('reis');
  }
  if (HANGI.includes('yaban')) {
    const yab = async (ad, sp, o, sel, ek) => {
      await a.evaluate(
        ([sp, o]) => {
          const F = window.F,
            g = F.groups.find(q => !q.su);
          F.spawnWild(g, true);
          const w = F.wild.at(-1),
            c = w.c;
          Object.assign(c, { sp, lv: 60, ...o });
          c.hp = window.__dev.stats(c).can;
          window.__r0 = Math.random;
          Math.random = () => window.__r0() * 0.4;
          window.__bt = null;
          F.wildBattle(w, false);
        },
        [sp, o],
      );
      await a.bekle(() => !!window.__bt, 20);
      await yakala(ad, sel, 40, ek);
      await a.evaluate(() => (Math.random = window.__r0));
      await a.evaluate(() => (window.__son = 1));
      await bitir(ad);
    };
    await yab('suru_basi', 'yabandom', { boss: 1.35, basi: 1 }, '.bt:not(.busy) .cmds .mv', 0.1);
    await yab('kacacak', 'leyleka', { boss: 0, st: null }, '.nyt.topla', 0.3);
  }
  if (HANGI.includes('eski')) {
    // 60. seviyede kalmış eski kayıt: yeni usta hareketleri öğrenilmiş sayılır, tecrübe yeniden işler
    const d = () =>
      a.evaluate(() =>
        window.S.team.map(c => [c.sp, c.lv, c.xp, c.kn.length, (window.__dev.SPECIES?.[c.sp]?.L || []).filter(([l, m]) => l <= c.lv && !c.kn.includes(m)).length]),
      );
    const x = await d();
    await bas("A.duel('masalci')");
    await bitir('eski kayıt');
    const y = await d();
    ok(
      'eski kayıt ilerliyor',
      y.some((c, i) => c[1] > x[i][1] || c[2] > x[i][2]),
      JSON.stringify(x[0]) + ' ' + JSON.stringify(y[0]),
    );
  }
  if (HANGI.includes('degisim')) {
    // hoca kötü eşleşmede yaren değiştiriyor: Yaren değiştiği an dondurulur
    for (let k = 0; k < 6; k++) {
      await bas("A.duel('kandilci')");
      await a.evaluate(() => {
        const s = window.__bt.constructor.prototype;
        if (!s.__e) {
          s.__e = s.e_recall;
          s.e_recall = function (d) {
            if (d.s && !d.forced && !window.__dgs) {
              window.__dgs = 1;
              const e = document.createElement('b');
              e.className = 'dgs';
              e.style.cssText = 'position:fixed;width:2px;height:2px';
              document.body.append(e);
            }
            return s.__e.call(this, d);
          };
        }
      });
      if (await yakala('degisim', '.dgs', 60, 0.5)) k = 9;
      await a.evaluate(() => document.querySelector('.dgs')?.remove());
      await bitir('hoca ' + k);
    }
  }
  if (HANGI.includes('kule')) {
    await a.evaluate(() => {
      window.S.team.forEach(c => (c.lv = 80));
      window.F.A.ask = async () => 0;
      const o = window.__oto0 || window.__oto;
      window.__oto = window.__oto0 = () => {
        if (window.__bt?.B) window.__bt.B.easy = 0.02;
        o();
      };
    });
    await dol();
    await bas('A.tower()');
    await yakala('kule_reis', '.krl', 200, 0.4);
    await yakala('kule_saha', '.shr', 200, 0.4);
  }
  if (HANGI.includes('cift')) {
    await bas("A.cift({ foes: [['tepegoz', 64, { boss: 2.6 }]], ai: 3, reis: 'tepegoz' }, { ortak: 'aras' })");
    await yakala('cift_soz', '.sbl', 40, 0.5);
    await yakala('cift_sec', '.bt:not(.busy) .cmds .mv', 40, 0.1);
    await yakala('cift_uyari', '.nyt.buyuk', 60, 0.3);
    await bitir('çift reis');
  }
  if (HANGI.includes('ikili')) {
    await bas("A.duel('aksis1')");
    await yakala('ikili_sec', '.bt:not(.busy) .cmds .mv', 40, 0.1);
    await bitir('ak sis ikilisi');
  }
  if (HANGI.includes('unutus')) {
    await bas("A.duel('unutus')");
    await yakala('unutus_1', '.mv.unt', 90, 0.1);
    await yakala('unutus_2', '.evb', 90, 0.6);
    await yakala('unutus_2b', '.bt:not(.busy) .cmds .mv', 60, 0.1);
    await yakala('unutus_3', '.evb', 90, 0.6);
    await yakala('unutus_3b', '.bt:not(.busy) .cmds .mv', 60, 0.1);
    await bitir('unutuş');
  }
};
