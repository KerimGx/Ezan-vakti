// Sınav senaryosu: başarı, yenilgi + yeniden dene, bırakıp dönme, arka plan duraklatması, kayıt. Örnek: s_ova.cjs
//   OLC=30 → yalnız ölçüm tablosu · FOTO=1 → bölüm bölüm fotoğraf
const fs = require('fs'),
  path = require('path');
const BOT = fs.readFileSync(path.join(__dirname, '../sinavbot.js'), 'utf8');
exports.bolgeAc = async ({ ac, KAY }, z, pos, sil = [], ek = {}) => {
  const K = JSON.parse(JSON.stringify(KAY));
  Object.assign(K, { zone: z, pos, on: {}, sinav: {} }, ek);
  for (const f of sil) delete K.fl[f];
  for (const c of K.team) c.hp = 9999;
  const a = await ac('a', K);
  await a.kos(+(process.env.HIZ || 10));
  await a.press('.tbtn .btn.gold');
  await a.evaluate(() => (window.__oto = () => window.__dlg?.()));
  await a.bekle(() => window.F.W && !window.F.busy, 40);
  await a.evaluate(() => {
    for (const w of [...window.F.wild]) window.F.drop(w);
    window.F.wild.length = 0;
    window.F.groups.forEach(g => (g.t0 = 1e9));
  });
  await a.addScriptTag({ content: BOT });
  return a;
};
/** o: { f, z, pos, sil: silinecek bayraklar, muhur } */
exports.sinav = async (t, o) => {
  const { ok, bek, sure } = t,
    a = await exports.bolgeAc(t, o.z, o.pos, [o.f, ...(o.sil || [])]);
  if (process.env.OLC) {
    const n = +process.env.OLC;
    for (const [z, L] of process.env.ZOR
      ? [[+process.env.ZOR, ['acemi', 'orta', 'usta']]]
      : [
          [1, ['acemi', 'orta', 'usta']],
          [0.55, ['acemi']],
          [1.25, ['orta', 'usta']],
        ])
      for (const p of L) {
        const q = await a.evaluate(
          ([f, p, n, z]) => {
            const q = window.SB.olc(f, p, n, { zor: z });
            return [window.SB.yaz(q), q.neden];
          },
          [o.f, p, n, z],
        );
        console.log('zor', z, q[0]);
        if (process.env.NEDEN) console.log(JSON.stringify(q[1]));
      }
    return a;
  }
  /** kip: 'usta' oynar · 'kotu' hiçbir şey yapmaz, can biter */
  const oyna = kip =>
    a.evaluate(kip => {
      const P = { ...window.SB.PROF[kip === 'kotu' ? 'usta' : kip] };
      window.__oto = () => {
        if (window.__dlg) window.__dlg();
        const E = window.__sinav;
        if (!E?.on) {
          P.k0 = null;
          P.bas = 1;
          return;
        }
        if (kip === 'kotu') E.can = Math.max(0.01, E.can - 0.02);
        if (kip === 'kotu' && E.can < 0.02) E.yenil('deneme');
        else window.SB.oyna(E, P, 1 / 30);
      };
    }, kip);
  const dugme = async (ad, sn = 60) => {
    await a.bekle(ad => [...document.querySelectorAll('.shade .btn')].some(b => b.textContent.includes(ad)), sn, ad);
    await a.evaluate(ad => {
      const b = [...document.querySelectorAll('.shade .btn')].find(b => b.textContent.includes(ad));
      for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
    }, ad);
  };
  const basla = () =>
    a.evaluate(f => {
      window.__r = null;
      window.F.run(async () => {
        window.__r = await window.F.A.ceremony(f, null);
      });
    }, o.f);
  const cev = () =>
    a.evaluate(() =>
      [
        window.F.W.cols.length,
        window.F.W.boxes.length,
        window.__sinavlar
          .hunerler()
          .flatMap(e => e.par?.[2] || [])
          .filter(m => m.visible).length,
      ].join(),
    );
  const cev0 = await cev();
  // 1. yenilgi → bırak: fener yanmaz
  await oyna('kotu');
  await basla();
  await a.bekle(() => document.querySelector('.snk'), 20);
  if (process.env.FOTO) await a.shot('0kart');
  await dugme('Başlayalım');
  await dugme('Bırak', 40);
  await a.bekle(() => !window.F.busy, 30);
  ok('bırakınca fener yanmaz', await a.evaluate(f => window.__r === false && !window.S.fl[f] && !window.__sinav && !document.querySelector('.snv'), o.f), sure());
  ok('yenilgi hatırlanır', await a.evaluate(f => window.S.sinav[f]?.k === 1 && window.S.sinav[f].y === 0, o.f));
  const cev1 = await cev();
  ok('çevre eski hâline döner', cev1 === cev0, cev0 + ' → ' + cev1);
  // 2. duraklat → bırak
  await oyna(process.env.PROF || 'usta');
  await basla();
  await dugme('Başlayalım');
  await a.bekle(() => window.__sinav?.on, 30);
  await a.evaluate(() => window.yarenPause(true));
  await bek(120);
  const s0 = await a.evaluate(() => window.__sinav.sure);
  await a.evaluate(() => window.yarenPause(false));
  await bek(250);
  ok('arka planda durur', (await a.evaluate(() => window.__sinav.sure)) === s0 && (await a.evaluate(() => window.G.paused)));
  await dugme('Devam et');
  // 3. bir kez yenil → yeniden dene, sonra başar
  await a.bekle(s => window.__sinav.sure > s + 2, 20, s0);
  await a.evaluate(() => window.__sinav.yenil('deneme'));
  await dugme('Yeniden dene');
  await a.bekle(() => window.__sinav?.on, 30);
  const foto = process.env.FOTO ? +process.env.FOTO : 0;
  let i = 0;
  if (foto) {
    while (i < foto && !(await a.evaluate(() => window.__sinav?.son === 'basar'))) {
      await bek(+(process.env.ARALIK || 900));
      await a.shot('s' + i++);
    }
  }
  // bot kendi de yenilebilir: oyuncu gibi yeniden dener (en çok 3 kez, sayısı yazılır)
  const var_ = ad => [...document.querySelectorAll('.shade .btn')].some(b => b.textContent.includes(ad));
  let yenik = 0;
  for (; yenik < 4; yenik++) {
    await a.bekle(() => !window.__sinav?.on && [...document.querySelectorAll('.shade .btn')].some(b => /Devam|Yeniden dene/.test(b.textContent)), 80).catch(() => {});
    if (yenik === 3 || !(await a.evaluate(var_, 'Yeniden dene'))) break;
    await dugme('Yeniden dene');
    await a.bekle(() => window.__sinav?.on, 30);
  }
  if (yenik) console.log('not: bot', yenik, 'kez daha yenildi');
  const son = await a.evaluate(() => ({
    son: window.__sinav?.son,
    n: window.__sinav?.nokta,
    s: window.__sinav?.sure | 0,
    h: window.__sinav?.hata,
    yen: window.__sinav?.yen,
  }));
  if (foto) await a.shot('z_sonuc');
  ok('sınav geçildi', son.son === 'basar', JSON.stringify(son) + ' ' + sure());
  await dugme('Devam');
  if (foto) {
    for (const k of [900, 700, 800]) {
      await bek(k);
      await a.shot('t' + i++);
    }
  }
  await a.bekle(() => !window.F.busy, 60);
  ok('fener yandı', await a.evaluate(f => window.__r === true && !!window.S.fl[f] && window.S.sinav[f].y >= 1 && window.F.W.lit, o.f), sure());
  ok('kayıtta', await a.evaluate(f => JSON.parse(localStorage.getItem('yaren.kayit')).sinav[f].y >= 1, o.f));
  ok('sınav taşı', await a.evaluate(() => !!window.F.sinavTas));
  if (foto) {
    await a.evaluate(() => {
      const q = window.F.sinavTas,
        T = window.F.W.Z.tower || { x: 0, z: -34 },
        a = Math.atan2(q.x - T.x, q.z - T.z);
      window.F.p.set(q.x + Math.sin(a) * 1.6, window.F.W.height(q.x + Math.sin(a) * 1.6, q.z + Math.cos(a) * 1.6), q.z + Math.cos(a) * 1.6);
      window.F.ry = a + Math.PI;
      window.F.cam.yaw = a;
      window.F.snap();
    });
    await bek(300);
    await a.shot('z_tas');
  }
  return a;
};
