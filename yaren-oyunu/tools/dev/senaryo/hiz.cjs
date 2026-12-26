// "Geç" ve yürüyüş hızları: yeni oyun, Aras'ın gelişi, sa'y. INIT=tools/dev/hizolc.js [GEC=0|1] node tools/dev/ow.cjs önek tools/dev/senaryo/hiz.cjs
module.exports = async (p, shot) => {
  const GEC = process.env.GEC !== '0';
  let hata = 0;
  const bak = async (ad, sinir = 5.8) => {
    const h = await p.evaluate(() => ({ s: HIZ.saat, n: HIZ.saatN, k: HIZ.kisi, sp: G.speed }));
    const hizli = Object.entries(h.k).filter(([, o]) => o.v > sinir);
    const kotu = h.s > 1.01 || Math.abs(h.sp - 1) > 1e-6 || hizli.length;
    if (kotu) hata++;
    console.log((kotu ? 'HATA ' : 'tamam ') + ad, 'saat x' + h.s.toFixed(2), `(${h.n} kare)`, 'şimdiki hız x' + h.sp, '|', Object.entries(h.k).filter(([, o]) => o.v > 0.3).map(([a, o]) => `${a} ${o.v}`).join(', '));
    await p.evaluate(() => HIZ.bas());
  };
  // konuşmayı ya gerçek "Geç" düğmesiyle ya da dokunarak ilerletir
  const yuru = async (kosul, sn = 60) => {
    for (let i = 0; i < sn * 4; i++) {
      if (await p.evaluate(k => !!eval(k), kosul)) return true;
      await p.evaluate(g => {
        const e = document.querySelector('.gecd');
        const o = { bubbles: true, clientX: 5, clientY: 5, pointerId: 3 };
        if (e && g) e.dispatchEvent(new PointerEvent('pointerdown', o));
        else window.__dlg?.();
      }, GEC);
      await p.adv(0.25, { f: 30 });
    }
    console.log('HATA olmadı:', kosul); hata++; await shot('takildi');
    return false;
  };
  await p.evaluate(() => HIZ.kur());
  await p.press('.tbtn .btn');
  await p.adv(0.3);
  await p.press('.create .btn.gold');
  await p.waitForTimeout(400);
  await yuru("F.W && !F.busy && !document.querySelector('.dlg')");
  await p.adv(3);
  await bak('açılıştan sonra');
  // gerçek yürüyüş: 3 sn ileri
  const v = await p.evaluate(async () => {
    const { IN } = __dev, x = F.p.x, z = F.p.z;
    IN.y = 1;
    for (let i = 0; i < 90; i++) window.STEP(1 / 30, false);
    IN.y = 0;
    return Math.hypot(F.p.x - x, F.p.z - z) / 3;
  });
  console.log('köyde koşu', v.toFixed(2), 'm/sn');
  await bak('köyde yürürken');
  // ilk ottomon
  await p.evaluate(() => { window.__bit = 0; F.run(async () => { await F.A.starter(); window.__bit = 1; }); });
  await yuru("document.querySelector('.stc')");
  await p.press('.stc:nth-child(1)');
  await p.press('.st3 ~ .row .btn');
  await yuru("document.querySelector('.ykr')", 20);
  await p.press('.ykr ~ .row .btn');
  await bak('ottomon seçimi');
  await p.evaluate(() => { const d = F.A.duel; F.A.duel = async () => { F.A.duel = d; window.__duel = 1; return true; }; F.run(async () => { await F.A.say(F.npcs[0].who || null, 'Deneme satırı bir.'); await F.A.aras0(); window.__bit = 2; }); });
  await yuru('window.__bit === 2');
  await p.adv(6);
  await bak("Aras'ın gelişi");
  // sa'y
  await p.evaluate(async () => {
    S.name = 'Deneme'; await F.load('mekke', null, { nofade: 1, noenter: 1, nosave: 1 });
    S.umre = Object.assign(S.umre || {}, { a: 4, n: 0, hs: 0, hm: 0 });
  });
  await p.adv(1);
  await p.evaluate(() => HIZ.bas());
  // sa'y, gerçekte olduğu gibi Safa'daki noktadan başlatılır
  await p.evaluate(() => {
    const e = F.objs.map(o => o.d || o).find(o => o.id === 'safa');
    F.grace = 0; F.p.set(e.x, F.W.height(e.x, e.z), e.z);
    F.run(() => e.do(F.A, e));
  });
  await yuru("document.querySelector('.nk')", 20);
  // "Dua et" düğmesi açılana dek bekle (perde gerçek zamanda açılır), sonra bir kez bas
  for (let i = 0; i < 40 && !(await p.evaluate(() => window.__umre?.acik)); i++) { await p.waitForTimeout(30); await p.adv(0.1); }
  const durum = () => p.evaluate(() => `düğme ${window.__umre?.acik ? 'açık' : 'kapalı'}, poz ${F.hero.anim.pose}, busy ${F.busy}`);
  console.log('dua:', await durum());
  await p.adv(0.8);
  await p.press('.nd');
  await p.adv(0.3);
  console.log('basınca:', await durum());
  const t = await p.evaluate(async () => {
    const { IN } = __dev; let s = 0; const z0 = F.p.z;
    IN.y = -1;
    for (let i = 0; i < 30 * 40 && Math.abs(F.p.z - z0) < 40; i++) { window.STEP(1 / 30, false); s += 1 / 30; }
    IN.y = 0;
    return [s.toFixed(1), Math.abs(F.p.z - z0).toFixed(1)];
  });
  console.log('sa’y: ', t[1], 'm', t[0], 'sn');
  if (+t[1] < 30) { hata++; console.log('HATA sa’y ilerlemedi'); await shot('say'); }
  await bak("sa'y", 5.8);
  console.log('hatalar', hata);
};
