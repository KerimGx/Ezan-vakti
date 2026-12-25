// panel sayfaları fotoğrafı: ana, birlikte, dostluk, nöbet
module.exports = async d => {
  const { ok, bek } = d,
    [a] = await require('./ortak.cjs')(d),
    bas = m => a.evaluate(m => { const q = [...document.querySelectorAll('.arkp button, .arkp .btn')].find(x => x.textContent.includes(m)); if (!q) return 0; for (const t of ['pointerdown', 'pointerup']) q.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 })); return 1; }, m);
  await a.press('.dst2');
  await bek(400);
  await a.shot('p1');
  ok('birlikte açıldı', await bas('Birlikte'));
  await bek(400);
  await a.shot('p2');
  await a.evaluate(() => { const g = document.querySelector('.brg'); if (g) g.scrollTop = 1e4; });
  await bek(200);
  await a.shot('p3');
};
