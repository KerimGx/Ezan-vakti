// yareni sevme sahnesi kare kare. env: TUR=kozkuzu,badik ZON=ova PX PZ HERO=hero4
module.exports = async ({ ac, KAY, ok }) => {
  const K = JSON.parse(JSON.stringify(KAY));
  K.zone = process.env.ZON || 'ova';
  K.pos = { x: +(process.env.PX || -33), z: +(process.env.PZ || 9), ry: 2 };
  K.on = { ip: 9 };
  const SP = (process.env.TUR || 'kozkuzu').split(',');
  K.team[0].sp = SP[0];
  for (const c of K.team) c.hp = 9999;
  if (process.env.HERO) K.hero = process.env.HERO;
  const a = await ac('a', K);
  await a.kos(8);
  await a.press('.tbtn .btn.gold');
  await a.bekle(() => window.F.W && !window.F.busy, 30);
  await a.waitForTimeout(3500);
  await a.dur();
  const ad = s =>
    a.evaluate(async s => {
      for (let i = 0; i < s * 30; i++) {
        window.STEP(1 / 30, false);
        await new Promise(r => setTimeout(r, 1));
      }
    }, s);
  let n = 0;
  for (const sp of SP) {
    await a.evaluate(sp => {
      const F = window.F;
      window.S.team[0].sp = sp;
      F.setFollow();
      F.setPosFollow();
    }, sp);
    await ad(1.6);
    console.log(sp, await a.evaluate(() => JSON.stringify([window.F.near && window.F.near.t, window.F.follow.a.visible, window.F.follow.a.height.toFixed(2)])));
    if (!n) await a.shot('0dugme');
    await a.evaluate(() => {
      window.F.action();
    });
    for (const s of SP.length > 1 ? [2.6] : [0.4, 0.7, 0.8, 0.6, 1.2, 0.8, 0.5, 0.5]) {
      await ad(s);
      await a.shot('s' + String(n++).padStart(2, '0') + (SP.length > 1 ? sp : ''));
      if (process.env.YAZ) console.log(await a.evaluate(() => JSON.stringify([window.F.hero.anim.pose, window.F.hero.anim.oksaY, window.F.follow.a.anim.act])));
    }
    for (let i = 0; i < 12 && (await a.evaluate(() => window.F.busy)); i++) await ad(0.5);
  }
  ok('sev', await a.evaluate(() => window.S.n.sev));
};
