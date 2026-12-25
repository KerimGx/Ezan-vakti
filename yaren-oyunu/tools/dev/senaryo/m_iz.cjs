// Kahramanlık izleri: eski kayıtta toplu bildirim, tek bildirim, ödül bir kez, sayfa
module.exports = async (p, shot) => {
  const { ok, son } = await require('./m_ortak.cjs')(p, { k: { zone: 'ova', pos: { x: -33, z: 4, ry: 3 } } });
  const S = (f, a) => p.evaluate(f, a);
  const L = await S(() => window.__dev.izListe());
  ok('en az 40 iz', L.length >= 40, L.length);
  ok(
    'sayılar',
    L.every(q => Number.isFinite(q.deger) && q.hedefler[0] < q.hedefler[1] && q.hedefler[1] < q.hedefler[2] && !/undefined|NaN|\{|—/.test(q.d + q.odul + q.ad)),
  );
  await p.adv(6);
  ok('işlendi', await S(() => Object.keys(window.S.iz || {}).length > 3), await S(() => Object.keys(window.S.iz).length));
  const once = await S(() => window.S.money);
  await S(() => window.F.menu('iz'));
  await p.waitForTimeout(500);
  await shot('1sayfa');
  const n = await S(() => window.__dev.izAl(window.F)),
    ara = await S(() => window.S.money);
  ok('ödül verildi', n > 3 && ara > once, `${n} iz, ${ara - once} akçe`);
  ok('ikinci kez verilmez', (await S(() => window.__dev.izAl(window.F))) === 0 && (await S(() => window.S.money)) === ara);
  await S(() => window.__menuClose?.());
  await p.adv(0.4);
  await S(() => {
    window.S.n.atla = 5;
    window.__dev.olay('atla', {});
  });
  await p.adv(3.2);
  await shot('2bildirim');
  ok('yeni iz', await S(() => window.S.iz.atla?.[0] >= 1 && window.__dev.izListe().find(q => q.id === 'atla').al === 1));
  ok('kayda yazılır', await S(() => JSON.parse(JSON.stringify(window.S)).iz.atla.length === 2));
  son();
};
