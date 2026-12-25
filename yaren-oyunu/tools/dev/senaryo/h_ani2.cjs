// Anıların kesinti denemeleri: sahne ortasında çıkış, sayfa yenileme, hızlı geçiş, defterden yeniden yaşama, eski kayıtta kıvılcım
const H = require('./h_ortak.cjs');
module.exports = async (p, shot) => {
  let kotu = 0; const ok = (ad, v, ek = '') => { if (!v) kotu++; console.log(v ? 'tamam' : 'OLMADI', ad, ek); };
  const dur = () => p.evaluate(() => ({ z: F.zone, busy: F.busy, ani: F.ani?.id || null, fl: Object.keys(S.fl).filter(k => k.startsWith('ani')).join(), poz: [+F.p.x.toFixed(1), +F.p.z.toFixed(1)], hiz: G.speed, filtre: document.querySelector('canvas').style.filter, cer: document.querySelectorAll('.anicer,.anicik,.anibas,.dlg,.shade,.uoy').length, kisi: F.hero.anim ? 1 : 0, kz: JSON.parse(localStorage.getItem('yaren.kayit')).zone, near: F.near?.t }));
  const basla = async (z, x, y, fl) => { await H.kur(p, { zone: z, pos: { x, z: y, ry: 0 }, fl }); await p.adv(.4); await p.evaluate(() => F.action()); };
  const bit = async () => { for (let i = 0; i < 40; i++) { if ((await p.evaluate(() => (HK.bos = 0, HK.kos(6)))) === 'bitti') return; await p.waitForTimeout(80); } };
  // 1) hatıradan çık (gezinti sırasında)
  await basla('teras', 32.6, -27.4); await p.evaluate(() => HK.kos(20, { stop: "window.__gez&&!window.__dlg" })); let d = await dur(); ok('sahne açıldı', d.ani === 'teras' && d.kz === 'teras', JSON.stringify(d));
  await p.evaluate(() => { HK.bas(document.querySelector('.anicik')); }); await p.adv(.3); await bit(); d = await dur(); ok('çıkış: geri döndü, sayılmadı', !d.ani && d.z === 'teras' && !/ani_teras/.test(d.fl) && !d.busy && d.hiz === 1 && !d.filtre && !d.cer && d.near === 'Hatırla', JSON.stringify(d));
  // 2) sahne ortasında sayfa kapanır (başka bölgede geçen sahne)
  await p.evaluate(() => F.save()); await basla('bozkir', 6.4, 40.6, { f_bozkir: 1 }); await p.evaluate(() => HK.kos(30, { stop: "window.__gez&&!window.__dlg" })); d = await dur(); ok('kervansaray anısı', d.ani === 'bozkir' && d.z === 'o_kervan' && d.kz === 'bozkir', JSON.stringify(d));
  await p.evaluate(() => { F.save(); }); await p.reload(); await p.waitForFunction(() => window.STEP && document.querySelector('.tbtn'), null, { timeout: 20000 }); await p.press('.tbtn .btn.gold'); await p.until('F.W&&!F.busy', 30, { talk: 1 }); await p.adv(.5); d = await dur(); ok('yenilenince kayıt sağlam', d.z === 'bozkir' && !d.ani && d.near === 'Hatırla', JSON.stringify(d));
  // 3) Geç düğmesiyle hızlı tamamlama
  await H.kur(p, { zone: 'doruk', pos: { x: -2.4, z: -29, ry: 0 } }); await p.adv(.4); await p.evaluate(async () => { F.action(); for (let i = 0; i < 40; i++) { const g = document.querySelector('.dlg .gecd,.gecd'); if (g) HK.bas(g); const r = await HK.kos(1.5); if (r === 'bitti') break; } }); await p.evaluate(() => HK.kos(20)); d = await dur(); ok('hızlı geçerek bitti', /ani_doruk/.test(d.fl) && !d.busy, JSON.stringify(d) + (await p.evaluate(() => S.ani_hediye + ' ' + HK.sure.toFixed(0) + 'sn')));
  // 4) defter sayfası ve yeniden yaşama
  await p.evaluate(() => { F.menu('hatira'); }); await p.adv(.3); await p.waitForTimeout(300); await shot('defter'); await p.evaluate(() => { HK.bas(document.querySelector('.htk.var')); const b = [...document.querySelectorAll('.hta .btn')].find(b => /Yeniden/.test(b.textContent)); b && HK.bas(b); }); await p.waitForTimeout(400); await p.until('F.ani', 20); d = await dur(); ok('yeniden yaşa', d.ani, JSON.stringify(d)); await bit(); d = await dur(); ok('yeniden yaşandı, dönüldü', !d.ani && !d.busy && d.z === 'doruk', JSON.stringify(d));
  // 5) yeni oyunda kıvılcım yok
  await H.kur(p, { zone: 'ova', pos: { x: 7, z: -38, ry: 0 }, temiz: 1, fl: { intro: 1, starter: 1, aras0: 1 } }); await p.adv(.5); d = await dur(); ok('fener sönükken kıvılcım yok', d.near !== 'Hatırla', JSON.stringify(d));
  console.log(kotu ? kotu + ' SORUN' : 'hepsi tamam');
};
