// savaş 2.0: reis uyarısı, yaren değiştiren hoca, Aras'lı ikili, Unutuş'un üç evresi. HANGI=reis,cift,unutus,ikili,yaban
module.exports = async ({ ac, KAY, ok, bek, sure }) => {
  const HANGI = (process.env.HANGI || 'reis,cift,ikili,unutus,yaban').split(','),
    SV = +(process.env.SV || 66);
  const K = JSON.parse(JSON.stringify(KAY));
  K.zone = 'ova';
  K.pos = { x: -33, z: 9, ry: 2 };
  K.on = { ip: 9 };
  K.rip = {};
  for (const c of K.team) (c.hp = 9999), (c.lv = SV), (c.xp = 0);
  const a = await ac('a', K);
  await a.kos(8);
  await a.press('.tbtn .btn.gold');
  await a.bekle(() => window.F.W && !window.F.busy, 30);
  const dol = () =>
    a.evaluate(() => {
      for (const c of window.S.team) (c.hp = window.__dev.stats(c).can), (c.st = null);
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
    const v = await a.bekle(() => window.__yak || (!window.F.busy && window.F.W.scene === window.G.scene), max).then(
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
