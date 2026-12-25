// Klavye ve eski kayıt: sınav alanları hiç olmayan bir kayıtta, gerçek tuş vuruşlarıyla kart açılır, yürünür, atlanır, duraklatılır
const { bolgeAc } = require('./s_ortak.cjs');
module.exports = async t => {
  const { ok, bek, sure } = t,
    a = await bolgeAc(t, 'kaf', { x: 3, z: -35, ry: 1 }, ['f_kaf'], { sinav: undefined, huner: undefined, tutTur: undefined }),
    dugme = async ad => {
      await a.bekle(ad => [...document.querySelectorAll('.shade .btn')].some(b => b.textContent.includes(ad)), 40, ad);
      await a.evaluate(ad => {
        const b = [...document.querySelectorAll('.shade .btn')].find(b => b.textContent.includes(ad));
        for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
      }, ad);
    };
  await a.kos(1);
  await a.evaluate(() => {
    window.__r = null;
    window.F.run(async () => (window.__r = await window.F.A.ceremony('f_kaf', null)));
  });
  await dugme('Başlayalım');
  await a.bekle(() => window.__sinav?.on && !window.__sinav.d.gos, 40);
  // yıldızın gösterdiği ilk üç basamağı ok tuşları ve boşlukla çık
  const TUS = { '-1': 'ArrowLeft', 0: 'ArrowUp', 1: 'ArrowRight' };
  for (let i = 0; i < 3; i++) {
    await a.bekle(() => !window.__sinav.d.zp && window.__sinav.d.te !== 1, 20);
    const k = await a.evaluate(() => window.__sinav.d.dog[window.__sinav.d.i + 1]);
    await a.keyboard.down(TUS[k]);
    await a.bekle(k => window.__sinav.d.sec === k, 5, k).catch(() => {});
    await a.keyboard.up(TUS[k]);
    await bek(60);
    await a.keyboard.press('Space', { delay: 60 });
    await a.bekle(i => window.__sinav.d.i >= i && !window.__sinav.d.zp, 6, i).catch(() => {});
  }
  const d = await a.evaluate(() => ({ i: window.__sinav.d.i, h: window.__sinav.hata }));
  ok('ok tuşları ve boşlukla çıkılır', d.i >= 2, JSON.stringify(d));
  await a.keyboard.press('Escape');
  await a.bekle(() => [...document.querySelectorAll('.shade .btn')].some(b => b.textContent.includes('Bırak')), 10);
  ok('Escape duraklatır', true);
  await dugme('Bırak');
  await a.bekle(() => !window.F.busy, 30);
  ok('eski kayıtta bırakılınca fener yanmaz', await a.evaluate(() => window.__r === false && !window.S.fl.f_kaf && typeof window.S.sinav === 'object'), sure());
};
