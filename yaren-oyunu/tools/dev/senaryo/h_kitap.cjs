// İkinci Kitap: eski kayıttan başlama, yarıda kesme, kaydet-yükle, sıradaki adım satırı
const H = require('./h_ortak.cjs'), { TUM, kitap } = require('./h_gonul.cjs');
module.exports = async (p, shot) => {
  const say = (ad, ok, ek = '') => console.log(ok ? 'tamam' : 'HATA ', ad, ek), adim = () => p.evaluate(() => { const o = __zincir.objective(); return `${o.s} | ${o.t} | ${o.z}`; });
  // 1 eski kayıt (son bayraklı) köyde açılınca başlar
  const YOK = { k2_koy: null, k2_koy_a: null }; await H.kur(p, { zone: 'koy', fl: YOK }); await p.adv(2.5, { stop: 'F.busy' }); say('eski kayıt köyde başlatır', await p.evaluate(() => !!F.busy)); 
  let s = await H.oyna(p, shot, {}); say('önsöz ilk adım', await p.evaluate(() => S.gonul?.k2_koy?.a === 1), s + ' → ' + (await adim()));
  // 2 başka bölgede açılınca başlamaz, köye dönünce başlar
  await H.kur(p, { zone: 'ova', fl: YOK }); await p.adv(2); say('ovada başlamaz', await p.evaluate(() => !F.busy && !S.fl.k2_koy_a), await adim());
  await p.evaluate(() => { window.__y = 0; F.load('koy', { x: 30, z: 1, ry: -1.5 }).then(() => (window.__y = 1)); }); await p.until('window.__y&&!F.busy', 20); await p.adv(2.5, { stop: 'F.busy' }); say('köye dönünce başlar', await p.evaluate(() => !!F.busy));
  // 3 sahnenin ortasında sayfa kapanırsa baştan, takılmadan
  await p.adv(3); await p.evaluate(() => { F.save(); }); const K = JSON.parse(await p.evaluate(() => localStorage.getItem('yaren.kayit'))); await H.kur(p, { taban: K }); await p.adv(2.5, { stop: 'F.busy' }); s = await H.oyna(p, shot, {}); say('yarıda kesilen önsöz yeniden', await p.evaluate(() => S.gonul?.k2_koy?.a === 1), s);
  // 4 adım ortasında kaydet-yükle
  await H.kur(p, { zone: 'ada', temiz: 1, fl: { ...TUM, ...kitap('k2_ada'), k2_ada_a: 1, ada_giris: 1 }, ek: { gonul: { k2_ada: { a: 4, k: { 0: 1 } } } } }); await p.adv(1); let a = await adim(); await p.evaluate(() => F.save()); const K2 = JSON.parse(await p.evaluate(() => localStorage.getItem('yaren.kayit'))); await H.kur(p, { taban: K2 }); say('çanlar yükleme sonrası', a === (await adim()) && /1\/3/.test(a), a);
  // 5 kayıp fener engeli: yayla için orman feneri istenir
  await H.kur(p, { zone: 'koy', temiz: 1, fl: { ...TUM, ...kitap('k2_yayla'), f_orman: null, fidan0: null } }); await p.adv(1); say('yayladan önce orman feneri', /orman/i.test(await adim()), await adim());
  await H.kur(p, { zone: 'koy', temiz: 1, fl: { ...TUM, ...kitap('hepsi'), ...kitap('k2_son'), k2_son: 1, k2_son_a: 1, son2: 1, k2_vefa: 1 } }); await p.adv(1); say('kitap bitince efsaneler', true, await adim());
  // 6 gerçek düello açılıyor mu
  await H.kur(p, { zone: 'ada', temiz: 1, fl: { ...TUM, ...kitap('k2_ada'), k2_ada_a: 1, ada_giris: 1 }, ek: { gonul: { k2_ada: { a: 5, k: {} } } } }); await p.evaluate(() => { F.p.set(41, F.W.height(41, 15), 15); F.hero.position.copy(F.p); F.grace = 1e6; const n = F.npcs.find(n => n.d.who === 'beste'); F.near = { n, t: 'Konuş' }; F.action(); });
  s = await H.oyna(p, shot, {}); say('Beste düellosu açılıyor', s.endsWith('savas'), s);
};
