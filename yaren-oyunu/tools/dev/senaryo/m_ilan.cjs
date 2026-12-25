// İlan tahtası: bütün şehirlerde üretim, panel, her türün baştan sona oynanması, rütbe, kaydet-yükle
module.exports = async (p, shot) => {
  const { ok, isin, eylem, kazan, son } = await require('./m_ortak.cjs')(p, { k: { zone: 'ova', pos: { x: -33, z: 4, ry: 3 } } });
  const S = (f, a) => p.evaluate(f, a);
  const yakin = () => S(() => window.F.near?.t || null);
  const bas = s =>
    S(s => {
      const e = document.querySelector(s);
      if (!e) return false;
      for (const t of ['pointerdown', 'pointerup', 'click']) e.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
      return true;
    }, s);
  await S(() => {
    const s = window.S;
    for (const k of ['g_ot', 'topla', 'ocak', 'g_ot_a', 'g_eyer', 'eyer', 'kayik', 'g_huner', 'olta']) s.fl[k] = 1;
    s.tarif = { tarhana: 1, sote: 1 };
    s.yem = { tarhana: [1, 0, 1], sote: [1, 0, 1] };
  });
  // 1) her şehir her gün üç ilan üretebiliyor mu
  const U = await S(() => {
    const D = window.__dev,
      o = { tur: {}, az: [], hata: [] };
    const g0 = window.S.gun;
    for (let g = 1; g <= 60; g++) {
      window.S.gun = g;
      for (const z of ['koy', 'ova', 'teras', 'liman', 'orman', 'bozkir', 'vadi', 'magara', 'doruk', 'kale', 'ada', 'derin', 'yayla', 'kaf']) {
        const L = D.ilanlar(z);
        if (L.length !== 3) o.az.push(z + g);
        for (const e of L) {
          o.tur[e.t] = (o.tur[e.t] || 0) + 1;
          const m = e.ad + e.m + D.ILT[e.t].t(e, window.F);
          if (/undefined|NaN|\{|—/.test(m) || !(e.para > 0)) o.hata.push(e.t + ':' + m.slice(0, 90));
          const h = D.ILT[e.t].h(e, window.F);
          if (h && !(isFinite(h.x) && isFinite(h.y))) o.hata.push('hedef ' + e.t + z);
        }
      }
    }
    window.S.gun = g0;
    window.S.ilan = null;
    return o;
  });
  ok('üretim', !U.az.length && !U.hata.length && Object.keys(U.tur).length === 14, JSON.stringify(U).slice(0, 500));
  // 2) panel
  const [px, pz, pr] = [-34.54, 1.24, 0.79];
  const tahta = async () => {
    await isin(px + Math.sin(pr) * 1.5, pz + Math.cos(pr) * 1.5, pr + Math.PI);
    await p.adv(0.6);
  };
  await tahta();
  await shot('1tahta');
  ok('tahta eylemi', (await yakin()) === 'İlanlar', await yakin());
  await S(() => window.F.action());
  await p.until('!!document.querySelector(".p-ilan")', 12, { talk: 1 });
  await shot('2panel');
  await bas('.ilp .btn.gold');
  await p.adv(0.5, { talk: 1 });
  const al = await S(() => window.S.ilan.e.map(e => e.t));
  ok('ilan alındı', al.length === 1 && (await S(() => window.S.izle === 'il0')), al.join());
  await S(() => window.__ilanKapat?.());
  await p.adv(0.6);
  // 3) türler tek tek
  const kur = async (t, ek = {}) =>
    S(
      ([t, ek]) => {
        const D = window.__dev,
          F = window.F;
        window.S.ilan.e = [];
        let e = null;
        for (let i = 0; i < 40 && !e; i++) {
          let s = 7 + i * 13;
          const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
          (r(), r());
          e = D.ILT[t].u(F.zone, r);
          if (e && ek.hz && (e.hz || F.zone) !== ek.hz) e = null;
        }
        if (!e) return null;
        e = { ...e, t, z: F.zone, hz: e.hz || F.zone, k: 0, ad: 'Deneme ' + t, m: 'deneme', as: 'Fırıncı Nuri', un: D.ILT[t].un, para: 100 };
        D.ILT[t].son?.(e);
        window.S.ilan.e = [e];
        D.olay('gun', {});
        window.F.izle('il0');
        return e;
      },
      [t, ek],
    );
  const Y = await S(() => window.__dev.TOPLA_YER.ova);
  const yenile = async (z = 'ova', x = -33, y = 4) => {
    await S(([z, x, y]) => window.F.load(z, { x, z: y, ry: 0 }), [z, x, y]);
    await p.until(`window.F.zone==="${z}" && !window.F.busy`, 30, { talk: 1 });
    await p.adv(0.4);
  };
  const bitti = async (t, n0) =>
    ok(
      t + ' bitti',
      await S(n => window.S.ilan.n === n + 1 && !window.S.ilan.e.length, n0),
      await S(() => JSON.stringify([window.S.ilan.n, window.S.un, window.S.ilan.e.map(e => [e.t, e.k])])),
    );
  const N = () => S(() => window.S.ilan.n || 0);
  // dağılan
  let n = await N(),
    e = await kur('dagilan');
  await yenile();
  for (const [i, k] of e.p.entries()) {
    await isin(Y[k][0] + 2.4, Y[k][1], -Math.PI / 2);
    await p.adv(0.3);
    if (!i) await shot('3dagilan');
    await isin(Y[k][0] + 0.8, Y[k][1], -Math.PI / 2);
    await p.adv(0.3);
  }
  await bitti('dagilan', n);
  // devriye
  n = await N();
  await S(() => {
    window.S.saat = 21.5;
  });
  e = await kur('devriye');
  await yenile();
  for (const [i, k] of e.p.entries()) {
    await isin(Y[k][0] + 1.1, Y[k][1] + 0.4, -Math.PI / 2);
    await p.adv(0.5);
    if (!i) ok('kandil', (await yakin()) === 'Yak', await yakin());
    await S(() => window.F.action());
    await p.adv(1.1);
    if (!i) await shot('4kandil');
  }
  await bitti('devriye', n);
  await S(() => {
    window.S.saat = 10;
  });
  // kayıp
  n = await N();
  e = await kur('kayip', { hz: 'ova' });
  await yenile();
  for (const [i, k] of e.p.entries()) {
    await isin(Y[k][0] + 1.2, Y[k][1] + 0.9, -2.2);
    await p.adv(0.6);
    if (i === 0) await shot('5iz');
    if (i === 4) await shot('6bulundu');
    const t = await yakin();
    if (t !== 'İncele' && t !== 'Çağır') console.log('kayıp adımı', i, t);
    await eylem();
  }
  await p.adv(3, { talk: 1 });
  await bitti('kayip', n);
  // teslimat
  n = await N();
  e = await kur('teslim', { hz: 'ova' });
  await yenile();
  {
    const q = await S(w => {
      const n = window.F.npcs.find(q => q.d.who === w);
      return n ? [n.x, n.z] : null;
    }, e.w);
    const [x, z] = q || [e.x, e.y];
    await isin(x + 1.2, z + 1.2, -2.4);
    await p.adv(0.5);
    await shot('7teslim');
    ok('teslim düğmesi', (await yakin()) === 'Teslim Et', await yakin());
    await eylem();
  }
  await bitti('teslim', n);
  // yemek, ot, göster (tahtada)
  for (const t of ['yemek', 'ot', 'goster']) {
    n = await N();
    e = await kur(t);
    await S(e => {
      if (e.t === 'ot') window.S.mlz = { [e.id]: 9 };
      if (e.t === 'goster') ((window.S.ilan.e[0].el = null), (window.S.ilan.e[0].lv = 1));
    }, e);
    await yenile();
    await tahta();
    await S(() => window.F.action());
    for (let i = 0; i < 20 && !(await S(() => !!document.querySelector('.p-ilan'))); i++) {
      await bas('.shade .btn.gold');
      await p.adv(0.3, { talk: 1 });
    }
    if (t === 'yemek') await shot('8teslimpanel');
    await bas('.ilis .btn.gold');
    if (t === 'goster') {
      await p.adv(0.3);
      await S(() => {
        const e = document.querySelector('.panel .itr, .modal .itr, .panel .yr, .modal .yr') || document.querySelector('.modal button');
        for (const t of ['pointerdown', 'pointerup', 'click']) e.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
      });
    }
    await p.until('!!document.querySelector(".p-ilan")', 12, { talk: 1 });
    await S(() => window.__ilanKapat?.());
    await p.adv(0.5);
    await bitti(t, n);
  }
  // olayla ilerleyenler
  for (const [t, ol] of [
    ['yaban', e => ['savas', { res: 'win', wild: true, foes: [{ sp: e.sp }] }]],
    ['balik', e => ['balik', { sp: e.sp, cm: 30 }]],
    ['huner', () => ['huner', { id: 'ova0', z: 'ova', t: 'diken' }]],
  ]) {
    n = await N();
    e = await kur(t, { hz: 'ova' });
    if (!e) {
      ok(t + ' kuruldu', false);
      continue;
    }
    for (let i = 0; i < (e.n || 1); i++) await S(([a, v]) => window.__dev.olay(a, v), ol(e));
    await p.adv(0.3);
    await bitti(t, n);
  }
  // sis: gerçek savaş açılır
  n = await N();
  e = await kur('sis', { hz: 'ova' });
  await yenile();
  for (const [i, k] of e.p.entries()) {
    await isin(Y[k][0] + 1.7, Y[k][1] + 0.6, -1.9);
    await p.adv(0.6);
    if (!i) await shot('9sis');
    await S(() => window.F.action());
    const k1 = await kazan();
    ok('sis savaşı ' + i, k1);
    if (!k1) await shot('9b');
  }
  await bitti('sis', n);
  // düello
  n = await N();
  e = await kur('duello');
  await yenile();
  {
    const k = Y[e.p[0]];
    await isin(k[0] + 1.3, k[1] + 1.1, -2.3);
    await p.adv(0.5);
    await shot('10duello');
    ok('düellocu', (await yakin()) === 'Konuş', await yakin());
    await S(() => window.F.action());
    for (let i = 0; i < 20 && !(await bas('.opts .btn')); i++) await p.adv(0.4, { talk: 1 });
    ok('düello savaşı', await kazan());
    await p.adv(2, { talk: 1 });
    await bitti('duello', n);
  }
  // ulak
  n = await N();
  e = await kur('ulak');
  ok('ulak yolu', e && e.p.length === 8);
  // rütbe
  await S(() => {
    window.S.ilan.e = [];
    window.S.un = 20;
    window.S.ilan.r = 0;
  });
  await yenile();
  await tahta();
  await S(() => window.F.action());
  await p.adv(0.8);
  await shot('11rutbe');
  await bas('.shade .btn.gold');
  await p.adv(0.4);
  await bas('.shade .btn.gold');
  await p.until('!!document.querySelector(".p-ilan")', 12, { talk: 1 });
  await shot('12panel');
  ok('rütbe ödülü', await S(() => window.S.ilan.r === 2 && !!window.S.tarif.revani && window.S.fener.renkler.includes(1)));
  await S(() => window.__ilanKapat?.());
  await p.adv(0.4);
  await S(() => window.F.menu('gorev'));
  await p.waitForTimeout(200);
  await S(() => window.__menuClose?.());
  await p.adv(0.3);
  son();
};
