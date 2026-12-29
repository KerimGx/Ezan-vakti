// Hüner: her engel türü baştan sona (açma, ödül, bilmece, geçiş, bölgeden çıkıp dönme)
module.exports = async (p, shot) => {
  const TAK = ['kozkuzu', 'suvan', 'findicik', 'kangalcik', 'leylim', 'cakcakal', 'kardelik', 'hilalik', 'nurcuk'];
  const { ok, isin, son } = await require('./m_ortak.cjs')(p, { k: { zone: 'koy', pos: { x: 0, z: 10, ry: 0 } } });
  const S = (f, a) => p.evaluate(f, a);
  const HD = await S(() => window.__dev.HUNER);
  const takim = L =>
    S(
      ([L, T]) => {
        window.S.team = L.map((sp, i) => ({ ...window.S.team[0], id: 9000 + i, sp, lv: 40, hp: 100 }));
      },
      [L, TAK],
    );
  /** eylemi başlat, seçimleri ilkinden geç, bitene kadar oynat */
  const yap = async (sn = 40, foto) => {
    const t = await S(() => window.F.near?.t || null);
    await S(() => window.F.action());
    let i = 0;
    const N = sn * 2;
    while (i++ < N) {
      await p.adv(0.5, { talk: 1 });
      await S(() => {
        const b = document.querySelector('.opts .btn, .opts > *');
        if (b) for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
      });
      if (foto && i === foto[0]) await shot(foto[1]);
      if (await S(() => !window.F.busy)) break;
      if (await S(() => !!window.__bt?.B)) return t + ' savaş';
    }
    return t;
  };
  const git = async z => {
    await S(z => {
      const e = Object.values(window.__dev.ZONES[z].entry)[0];
      window.F.load(z, { x: e.x, z: e.z, ry: 0 });
    }, z);
    await p.until(`window.F.zone==="${z}" && !window.F.busy`, 40, { talk: 1 });
    await p.adv(0.6);
  };
  /** engelin önü */
  const on = async (z, i, u = 0, v = 3.3) => {
    const [, x, zz, ry] = HD[z][i];
    await isin(x + u * Math.cos(ry) + v * Math.sin(ry), zz - u * Math.sin(ry) + v * Math.cos(ry), ry + Math.PI);
    await p.adv(0.5);
  };
  const ev = (z, i) => S(k => window.S.huner?.[k] || 0, z + i);
  const al = (z, i) => S(k => !!window.S.fl['h_' + k], z + i);
  const yakin = () => S(() => window.F.near?.t || null);
  // uygun yaren yok
  await takim(['suvan']);
  await on('koy', 0);
  await shot('koy_diken0');
  ok('ipucu', (await yap()) === 'Hüner' && (await ev('koy', 0)) === 0);
  await takim(TAK.slice(0, 5));
  await on('koy', 0);
  await yap(40, [6, 'koy_diken1']);
  ok('diken açıldı', (await ev('koy', 0)) === 1);
  await on('koy', 0, 0, 0.6);
  await shot('koy_oyuk');
  ok('sandık', (await yakin()) === 'Aç', await yakin());
  await yap();
  ok('sandık alındı', await al('koy', 0));
  await on('koy', 1, 0, 1.5);
  await yap(40, [6, 'koy_kuyu']);
  ok('kuyu', (await ev('koy', 1)) === 1 && (await al('koy', 1)));
  await on('koy', 2, 0, 2.7);
  await yap(40, [6, 'koy_kule']);
  ok('kule filiz', (await ev('koy', 2)) === 1);
  await p.adv(0.5);
  ok('tırman', (await yap(10, [2, 'koy_tirman'])) === 'Tırman');
  await p.adv(0.4);
  ok('kule tepesi', (await yakin()) === 'Aç', (await yakin()) + ' ' + (await S(() => window.F.p.y.toFixed(1))));
  await shot('koy_tepe');
  await yap();
  ok('kule sandığı', await al('koy', 2));
  await p.adv(0.4);
  ok('in', (await yap(10)) === 'Aşağı İn' && (await S(() => window.F.p.y < window.F.W.T.h(window.F.p.x, window.F.p.z) + 0.3)));
  await on('koy', 3);
  await yap(40, [6, 'koy_catlak']);
  ok('çatlak', (await ev('koy', 3)) === 1);
  await takim(['nurcuk', 'cakcakal', 'hilalik', 'kardelik', 'leylim']);
  await on('koy', 4, 0, 1.6);
  await yap(40, [6, 'koy_yazi']);
  ok('yazıt', (await ev('koy', 4)) === 1 && (await S(() => window.F.hedef?.s)) === 'Yazıtın Sırrı');
  await isin(-10.5 + 1.2, -25, 0);
  await p.adv(0.5);
  ok('kaz', (await yap(20, [2, 'koy_kaz'])) === 'Kaz' && (await ev('koy', 4)) === 2, await yakin());
  await p.adv(0.5);
  await yap();
  ok('kazı sandığı', await al('koy', 4));
  // ova: kapı, gölge, kandil
  await git('ova');
  await on('ova', 2, 3.1, 4.4);
  await yap(40, [6, 'ova_kapi']);
  ok('rüzgâr kapısı', (await ev('ova', 2)) === 1);
  await on('ova', 4, 0, 1.6);
  await yap(40, [6, 'ova_golge']);
  ok('gölge kapısı', (await ev('ova', 4)) === 1);
  await p.adv(0.4);
  const t = await yap(10);
  ok('geçit', t === 'Geç' && (await S(() => Math.hypot(window.F.p.x + 39, window.F.p.z + 10.5) < 3.5)), t);
  await shot('ova_gecti');
  await takim(['kozkuzu', 'suvan', 'leylim', 'cakcakal', 'kardelik']);
  await on('ova', 5, 0, 1.7);
  await yap(40, [6, 'ova_kandil']);
  ok('ana kandil', (await ev('ova', 5)) === 1);
  const yak = async k => {
    const q = await S(k => {
      const e = window.__dev.hunerler().find(e => e.id === 'ova5');
      const q = e.K.find(q => q.k === k);
      return [q.x, q.z, e.x, e.z];
    }, k);
    const d = Math.hypot(q[0] - q[2], q[1] - q[3]);
    await isin(q[0] + ((q[2] - q[0]) / d) * 1.0, q[1] + ((q[3] - q[1]) / d) * 1.0, Math.atan2(q[0] - q[2], q[1] - q[3]));
    await p.adv(0.4);
    return yap(10);
  };
  await yak('gunes');
  ok(
    'yanlış sıra söner',
    await S(() =>
      window.__dev
        .hunerler()
        .find(e => e.id === 'ova5')
        .K.every(q => !q.on),
    ),
  );
  for (const k of ['yaprak', 'balik', 'gunes']) await yak(k);
  ok('kandil bilmecesi', (await ev('ova', 5)) === 2);
  await shot('ova_kandil2');
  // teras: basamak, ayna, hortum
  await git('teras');
  const bk = await S(() => {
    const e = window.__dev.hunerler().find(e => e.t === 'basamak');
    return [e.kx, e.kz, e.x, e.z, e.o.b[0], e.o.b[1]];
  });
  await isin(bk[2], bk[3], Math.atan2(bk[0] - bk[2], bk[1] - bk[3]));
  await p.adv(0.5);
  await yap(40, [6, 'teras_basamak']);
  ok('buz basamağı', (await ev('teras', 1)) === 1);
  await isin(bk[2], bk[3], Math.atan2(bk[4] - bk[2], bk[5] - bk[3]));
  await S(
    ([x, z]) => {
      const F = window.F,
        I = window.__dev.IN;
      window.__yuru = () => {
        const a = Math.atan2(x - F.p.x, z - F.p.z) - F.cam.yaw;
        I.x = Math.sin(a) * 0.8;
        I.y = Math.cos(a) * 0.8;
        if (F.near?.t === 'Aç') {
          I.x = I.y = 0;
          return true;
        }
      };
    },
    [bk[4], bk[5]],
  );
  ok('adacığa yürüdü', await p.until('window.__yuru()', 12));
  await shot('teras_ada');
  await yap();
  ok('adacık sandığı', await al('teras', 1));
  await takim(['nurcuk', 'leylim']);
  await on('teras', 3, -2.5, 0.2);
  console.log(
    await S(() =>
      JSON.stringify([
        window.F.near?.t,
        window.F.p.toArray().map(v => +v.toFixed(1)),
        window.__dev
          .hunerler()
          .find(e => e.t === 'ayna')
          .Q.map(q => [q.x, q.z, q.y].map(v => +v.toFixed(1))),
      ]),
    ),
  );
  await yap(40, [6, 'teras_ayna']);
  ok('billur', (await ev('teras', 3)) === 1);
  for (const i of [1, 2])
    for (let k = 0; k < 4; k++) {
      const [x, z, d] = await S(i => {
        const e = window.__dev.hunerler().find(e => e.t === 'ayna');
        return [e.Q[i].x, e.Q[i].z, e.Q[i].k];
      }, i);
      if (!d) break;
      await isin(x + 0.3, z + 1.1, Math.PI);
      await p.adv(0.4);
      await yap(10);
      if (i === 1 && k === 0) await shot('teras_ayna2');
    }
  ok('ayna bilmecesi', (await ev('teras', 3)) === 2);
  await shot('teras_ayna3');
  await on('teras', 5, 0, 1.6);
  await yap(40, [6, 'teras_hortum']);
  ok('rüzgâr halkası', (await ev('teras', 5)) === 1);
  await p.adv(0.3);
  const u = await yap(10, [4, 'teras_ucus']);
  ok('uçuş', u === 'Uç' && (await S(() => Math.hypot(window.F.p.x + 9, window.F.p.z - 4) < 4 && window.F.sabitY == null)), u);
  // vadi: semaver, usta
  await takim(['suvan', 'kozkuzu', 'cakcakal']);
  await git('vadi');
  ok('ustanın görevi', await S(() => !!window.F.npcs.find(n => n.d.who === 'hunerbasi')));
  await isin(4.5, 26, Math.PI);
  await p.adv(0.4);
  await yap();
  ok('görev alındı', await S(() => !!window.S.fl.g_huner_a));
  await on('vadi', 3, 0, 2);
  await yap(40);
  ok('semaver dolu', (await ev('vadi', 3)) === 1);
  await yap(40, [6, 'vadi_semaver']);
  ok('semaver tamam', (await ev('vadi', 3)) === 2);
  await p.adv(0.4);
  await shot('vadi_semaver2');
  // düzenek (düğmeli)
  await git('liman');
  await on('liman', 2, 0, 1.7);
  await S(() => window.F.action());
  let gor = 0;
  for (let i = 0; i < 160; i++) {
    await p.adv(0.35, { talk: 1 });
    await S(() => {
      const b = document.querySelector('.opts .btn, .opts > *');
      if (b) for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
    });
    if (await S(() => !!document.querySelector('.hnd'))) {
      if (!gor++) await shot('liman_duzenek');
      await S(() => {
        const D = window.__dev.ezgi;
        const k = document.querySelector('.hnd');
        if (!k) return;
        k.n = (k.n ?? -1) + 1;
        k.querySelector(`[data-i="${D[k.n]}"]`)?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 5, clientY: 5 }));
      });
      await p.waitForTimeout(90);
    }
    if (await S(() => !window.F.busy)) break;
  }
  ok('düzenek çözüldü', (await ev('liman', 2)) === 2, gor);
  // çıkıp dönünce kalıcı
  await git('koy');
  ok('kalıcı', await S(() => window.__dev.hunerler().every(e => e.ev >= 1)));
  await S(() => window.F.menu('canta'));
  await p.waitForTimeout(150);
  await S(() => window.__menuClose());
  await p.adv(0.4);
  ok('bölge bitti ödülü', await S(() => !!window.S.fl.hz_koy));
  ok('sayım', await S(() => window.S.n.huner >= 9), await S(() => window.S.n.huner));
  son();
};
