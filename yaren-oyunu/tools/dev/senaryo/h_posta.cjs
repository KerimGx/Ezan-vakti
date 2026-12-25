// Vefa Postası ve yan görevler: yarıda kesme, kaydet-yükle, takım doluyken yaren verme, sonraki sohbetler
const H = require('./h_ortak.cjs'),
  { TUM, kitap, zincirOyna } = require('./h_gonul.cjs');
const say = (ad, ok, ek = '') => console.log(ok ? 'tamam' : 'HATA ', ad, ek);
const kayit = async p => {
  await p.evaluate(() => F.save());
  return JSON.parse(await p.evaluate(() => localStorage.getItem('yaren.kayit')));
};
module.exports = async (p, shot) => {
  const V = { ...TUM, ...kitap('vp_'), vp_bas: 1, vp_bas_a: 1 },
    HEP = Object.fromEntries('nine tas kurus yildiz cicek tohum deniz corba sise'.split(' ').map(k => ['vp_' + k, 1]));
  // 1 teslimatın ortasında sahne kapanırsa adım baştan
  await H.kur(p, { zone: 'koy', temiz: 1, fl: V, ek: { gonul: {} }, pos: { x: -8.4, z: 10.4, ry: 0 } });
  await p.evaluate(() => {
    const n = F.npcs.find(n => n.d.who === 'nine');
    F.near = { n, t: 'Konuş' };
    F.action();
  });
  await p.adv(4);
  let K = await kayit(p);
  await H.kur(p, { taban: K });
  say('yarıda kesilen teslimat baştan', await p.evaluate(() => !S.fl.vp_nine && !(S.gonul.vp_nine?.a > 0)));
  // 2 iki teslimat arasında kaydet-yükle
  await H.kur(p, { zone: 'liman', temiz: 1, fl: { ...V, vp_sise_a: 1 }, ek: { gonul: { vp_sise: { a: 1, k: { 0: 1, 2: 1 } } } } });
  K = await kayit(p);
  await H.kur(p, { taban: K });
  const m = await p.evaluate(() => {
    const q = __zincir.find(q => q.id === 'vp_sise');
    return q.metin() + ' ' + JSON.stringify(q.hedefi());
  });
  say('şişeler yüklemeden sonra', /2\/3/.test(m), m);
  // 3 takım doluyken adı olmayan bahçeye gider
  await H.kur(p, { zone: 'kaf', temiz: 1, fl: { ...V, ...HEP, vp_son_a: 1 }, ek: { gonul: { vp_son: { a: 1, k: {} } } } });
  await p.evaluate(() => {
    while (S.team.length < 6) S.team.push({ ...JSON.parse(JSON.stringify(S.team[0])), id: 9000 + S.team.length });
    delete S.got.unutus;
    window.__b = S.box.length;
  });
  const s = await zincirOyna(p, shot, 'vp_son', { tur: 6 });
  const u = await p.evaluate(() => ({
    t: S.team.length,
    y: [...S.team, ...S.box].filter(c => c.sp === 'unutus').map(c => [c.nick, c.lv, c.hp, c.mv.length]),
    got: S.got.unutus,
  }));
  say('takım doluyken unutuş bahçede', s === 'BİTTİ' && u.y.length === 1 && u.got && u.t === 6, JSON.stringify(u));
  K = await kayit(p);
  await H.kur(p, { taban: K });
  say('kayıttan sonra duruyor', await p.evaluate(() => [...S.team, ...S.box].some(c => c.sp === 'unutus')));
  // 4 dövüşebiliyor
  await p.evaluate(() => {
    const i = S.box.findIndex(c => c.sp === 'unutus'),
      c = S.box.splice(i, 1)[0];
    S.team.splice(0, 1, c);
    F.refresh();
    F.run(() => F.A.duel('beste2'));
  });
  const r = await H.oyna(p, shot, {});
  await p.adv(4);
  await shot('unutus');
  say('takımda düelloya girer', r.endsWith('savas') || (await p.evaluate(() => !!window.__bt)), r);
  // 5 sonraki sohbet bir kez, sonra eski söz
  await H.kur(p, { zone: 'koy', temiz: 1, fl: V, pos: { x: 4, z: 0, ry: 0 } });
  for (let i = 0; i < 3; i++) {
    await p.evaluate(() => {
      const n = F.npcs.find(n => n.d.who === 'dede');
      F.near = { n, t: 'Konuş' };
      F.action();
    });
    await H.oyna(p, shot, {});
  }
  say('dede yeni sözler', await p.evaluate(() => S.fl.sn_dede0 && S.fl.sn_dede1 && !F.busy));
};
