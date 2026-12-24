// Yeni diyarlar: gerçek oyunda kilitler, yürüyerek geçişler ve her bölgenin hatasız açılması (ow.cjs ile)
const fs = require('fs'),
  path = require('path');
module.exports = async (p, shot) => {
  const K = JSON.parse(fs.readFileSync(path.join(__dirname, '../son.json')));
  for (const c of K.team) c.hp = 9999;
  const ac = async (z, pos, fl) => {
    await p.evaluate(k => localStorage.setItem('yaren.kayit', k), JSON.stringify({ ...K, zone: z, pos, fl: { ...K.fl, ...fl } }));
    await p.reload();
    await p.waitForFunction(() => window.STEP && document.querySelector('.tbtn'), null, { timeout: 20000 });
    await p.press('.tbtn .btn.gold');
    await p.until('window.F.W && !window.F.busy', 30, { talk: 1 });
  };
  let kotu = 0;
  const ok = async (ad, v, ek = '') => {
    if (!v) kotu++;
    if (!v)
      ek +=
        ' ' +
        (await p.evaluate(() =>
          JSON.stringify([window.F.zone, window.F.busy, !!window.F.auto, +window.F.p.x.toFixed(1), +window.F.p.z.toFixed(1), +window.F.p.y.toFixed(1)]),
        ));
    console.log(v ? 'tamam' : 'OLMADI', ad, ek);
  };
  /** geçiş perdeleri gerçek zamanla açılır: meşguliyet bitene dek bekle */
  const hazir = async z => {
    for (let i = 0; i < 160; i++) {
      await p.adv(0.1, { talk: 1 });
      if (await p.evaluate(z => window.F.W && !window.F.busy && (!z || window.F.zone === z), z)) return;
      await p.waitForTimeout(40);
    }
  };
  const zone = () => p.evaluate(() => window.F.zone);
  /** noktaya yürü (otomatik yürüyüş, gerçek çarpışma) */
  const yuru = async (L, bek) => {
    for (const [x, z] of L) {
      await p.evaluate(
        ([x, z]) => {
          window.F.auto = Object.assign([x, z], { done() {} });
        },
        [x, z],
      );
      await p.until(`window.F.zone === '${bek}' || !window.F.auto`, 80, { talk: 1 });
      await hazir();
      if ((await zone()) === bek) break;
    }
    await p.evaluate(() => {
      window.F.auto = null;
    });
    return (await zone()) === bek;
  };
  // kilit: k2 yokken iskelenin ucu kapalı
  await ac('liman', { x: 19, z: 12, ry: 0 }, {});
  await ok('k2 yokken açık deniz kapalı', !(await yuru([[19, 18]], 'yol_ada')), await zone());
  const F1 = { k2: 1, f_ada: 1, f_derin: 1, f_yayla: 1, f_liman: 1, f_orman: 1, f_bozkir: 1 };
  await ac('yayla', { x: 2, z: -50, ry: 3.14 }, { ...F1, f_orman: 0 });
  await ok('bir kayıp fener eksikken Kaf yolu kapalı', !(await yuru([[2, -56]], 'yol_kaf')), await zone());
  await ac('liman', { x: 19, z: 12, ry: 0 }, F1);
  const adim = [
    ['liman → açık deniz', [[19, 18.6]], 'yol_ada'],
    [
      'açık deniz → ada',
      [
        [0, 74],
        [0, 79],
      ],
      'ada',
    ],
    ['ada → açık deniz', [[0, -45]], 'yol_ada'],
  ];
  for (const [ad, L, b] of adim) await ok(ad, await yuru(L, b));
  for (const [z, x, y, ad, L, b] of [
    ['vadi', 47, -6, 'vadi → güvercin boğazı', [[56, -6]], 'yol_derin'],
    ['yol_derin', 66, 0, 'boğaz → derin şehir', [[73, 0]], 'derin'],
    ['derin', -48, -11, 'derin → boğaz', [[-54, -11]], 'yol_derin'],
    ['orman', 47, -23, 'orman → sisli dere', [[54, -23]], 'yol_yayla'],
    ['yol_yayla', 66, 0, 'dere → yayla', [[73, 0]], 'yayla'],
    ['yayla', 2, -50, 'yayla → zümrüt geçit', [[2, -57]], 'yol_kaf'],
    ['yol_kaf', 0, -66, 'geçit → kaf', [[0, -73]], 'kaf'],
    ['kaf', 0, 50, 'kaf → geçit', [[0, 57]], 'yol_kaf'],
    ['kale', -26, 22.3, 'kale → batık sarnıç', [[-30, 22.4]], 'gz_sarnic'],
    ['gz_sarnic', 0, 20, 'sarnıç → kale', [[0, 24]], 'kale'],
    ['orman', -39.4, -6.6, 'orman → çınar kovuğu', [[-43, -7]], 'gz_kovuk'],
    ['gz_kovuk', 0, 18, 'kovuk → orman', [[0, 22]], 'orman'],
    ['magara', -22.4, 11.8, 'mağara → ayna mağarası', [[-26.2, 14.6]], 'gz_ayna'],
    ['gz_ayna', 0, 18, 'ayna mağarası → mağara', [[0, 23]], 'magara'],
  ]) {
    await p.evaluate(
      ([z, x, y]) => {
        window.F.load(z, { x, z: y, ry: 0 }, { nofade: 1 });
      },
      [z, x, y],
    );
    await hazir(z);
    await p.adv(1.2, { talk: 1 });
    await ok(ad, await yuru(L, b), await zone());
  }
  // kaf: havadaki basamaklardan Anka yuvasına
  await p.evaluate(() => {
    window.F.load('kaf', { x: -30.5, z: -15.5, ry: 0 }, { nofade: 1 });
  });
  await hazir('kaf');
  await yuru(
    [
      [-32.4, -18],
      [-38, -22.4],
      [-39.4, -29],
      [-33.4, -34.2],
      [-30, -37],
    ],
    'x',
  );
  await ok(
    'havada duran basamaklar',
    await p.evaluate(() => window.F.p.y > 19),
    await p.evaluate(() => [window.F.p.x, window.F.p.y, window.F.p.z].map(v => v.toFixed(1)).join()),
  );
  // geçit: iki halat köprü
  await p.evaluate(() => {
    window.F.load('yol_kaf', { x: 14, z: 36, ry: 3.14 }, { nofade: 1 });
  });
  await hazir('yol_kaf');
  await yuru(
    [
      [14, 24],
      [14, 12],
    ],
    'x',
  );
  await ok('halat köprü', await p.evaluate(() => window.F.p.z < 13), await p.evaluate(() => [window.F.p.x, window.F.p.y, window.F.p.z].map(v => v.toFixed(1)).join()));
  await p.evaluate(() => window.F.menu('harita'));
  await p.adv(0.3);
  await shot('harita');
  console.log('hata sayısı', p.errs.length, 'olmayan', kotu);
};
