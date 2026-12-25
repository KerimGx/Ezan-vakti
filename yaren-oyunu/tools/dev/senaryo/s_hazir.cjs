// Hazırlık adımları: değirmen taşları, inci dalışı, kristal ezgisi, meşale, iz sürme, su taşıma, kervan çanı, balık türü.
// Nesnelere yürüyüp gerçek düğmeyle açar; yabani savaşı atlanır. BOLGE=teras,vadi · PROF=orta · FOTO=1
const { bolgeAc } = require('./s_ortak.cjs');
const W = {
  ova: { b: ['f_ova', 'mill0', 'mill1', 'mill2'], pos: { x: -30, z: -13 }, n: ['mill0', 'mill1', 'mill2'], f: ['mill0', 'mill1', 'mill2'], birak: 1 },
  teras: { b: ['f_teras', 'inci0', 'inci1', 'inci2'], pos: { x: 34, z: 19 }, n: ['inci0', 'inci1', 'inci2'], f: ['inci0', 'inci1', 'inci2'], birak: 1 },
  magara: {
    b: ['f_magara', 'kristal'],
    pos: { x: 22, z: 8 },
    n: ['kristal2', 'kristal0', 'kristal1', 'kristal2', 'kristal3'],
    f: [null, 'kristal', 'kristal', 'kristal', 'kristal'],
  },
  doruk: { b: ['f_doruk', 'mesale0', 'mesale1', 'mesale2'], pos: { x: -26, z: 4 }, n: ['mesale0', 'mesale1', 'mesale2'], f: ['mesale0', 'mesale1', 'mesale2'], birak: 1 },
  vadi: { b: ['f_vadi', 't_uclu1', 't_uclu2', 't_uclu3', 'iz1', 'iz2', 'iz3'], pos: { x: -36, z: -6 }, n: ['iz1', 'iz2', 'iz3'], f: ['iz1', 'iz2', 'iz3'], birak: 1 },
  orman: { b: ['f_orman', 'fidan0', 'fidan1', 'fidan2'], pos: { x: -19, z: -28 }, n: ['fidan0', 'fidan1', 'fidan2'], f: ['fidan0', 'fidan1', 'fidan2'], birak: 1 },
  bozkir: { b: ['f_bozkir', 'can2'], pos: { x: 17, z: 24 }, n: ['can2'], f: ['can2'], birak: 1 },
};
module.exports = async t => {
  const { ok, bek, sure } = t;
  let a;
  for (const z of (process.env.BOLGE || 'teras,magara').split(',')) {
    const w = W[z];
    a = await bolgeAc(t, z, { ...w.pos, ry: 0 }, w.b);
    await a.evaluate(prof => {
      const F = window.F;
      F.A.wild = async () => true;
      for (const q of window.__an.anListe()) if (q.z === F.zone) window.S.fl[q.id] = 1; // hikâye anları bu denemenin konusu değil
      F.A.ritim = async () => 3;
      window.__prof = prof;
      window.__kur = () => {
        const P = { ...window.SB.PROF[window.__prof] };
        window.__oto = () => {
          window.__dlg?.();
          const O = window.__masa,
            E = window.__sinav;
          if (O && !window.__dur) window.SB.M[O.ad](O, P);
          else if (E?.on && !window.__dur) window.SB.oyna(E, P, 1 / 30);
        };
      };
      window.__kur();
    }, process.env.PROF || 'orta');
    let no = 0;
    for (const id of w.n) {
      const f = w.f[no++],
        T0 = await a.evaluate(() => window.G.t);
      const git = async () => {
        await a.evaluate(id => {
          const F = window.F,
            o = F.story.obj.find(o => o.id === id);
          for (const [dx, dz] of [
            [0, 1.3],
            [0, -1.3],
            [1.3, 0],
            [-1.3, 0],
            [1, 1],
            [-1, -1],
            [0.4, 1.9],
          ])
            if (window.SB.acik(F.W, o.x + dx, o.z + dz, 0.35)) {
              F.p.set(o.x + dx, F.W.height(o.x + dx, o.z + dz), o.z + dz);
              F.ry = Math.atan2(-dx, -dz);
              F.cam.yaw = F.ry + Math.PI;
              F.near = null; // eski yerin düğmesi kalmasın
              break;
            }
          F.snap();
        }, id);
        await a
          .bekle(() => window.F.near && !window.F.busy, 15)
          .catch(async () => console.log('yakında yok', await a.evaluate(() => [window.F.busy, window.F.p.x, window.F.p.z, window.F.near?.t].join(' '))));
        await a.evaluate(() => {
          window.__prof0 = window.F.near?.t;
          window.F.action();
        });
        await a.bekle(() => window.F.busy, 5).catch(() => console.log('açılmadı'));
      };
      // ilkinde önce bırakıp dön
      if (w.birak && no === 1) {
        await a.evaluate(() => (window.__dur = 1));
        await git();
        await a.bekle(() => window.__masa || window.__sinav?.on, 30);
        await bek(300);
        if (process.env.FOTO) await a.shot(z + '_a');
        await a.evaluate(() => window.__menuClose());
        const p = await a.evaluate(() => !!window.__sinav);
        if (p)
          await a.evaluate(() => {
            const b = [...document.querySelectorAll('.shade .btn')].find(b => b.textContent.includes('Bırak'));
            for (const t of ['pointerdown', 'pointerup']) b.dispatchEvent(new PointerEvent(t, { bubbles: true, clientX: 5, clientY: 5 }));
          });
        await a.bekle(() => !window.F.busy, 20);
        ok(z + ' bırakınca yapılmamış sayılır', await a.evaluate(f => !window.S.fl[f] && !document.querySelector('.snv,.mas'), f));
        await a.evaluate(() => (window.__dur = 0));
      }
      await git();
      if (process.env.FOTO && f) {
        await a.bekle(() => window.__masa || window.__sinav?.on || !window.F.busy, 30);
        for (let k = 0; k < +process.env.FOTO; k++) {
          await bek(+(process.env.ARALIK || 500));
          if (await a.evaluate(() => window.__masa || window.__sinav?.on)) await a.shot(`${z}_${no}${k}`);
        }
      }
      const e = await a
        .bekle(() => !window.F.busy, 90)
        .then(
          () => 1,
          () => 0,
        );
      const q = await a.evaluate(([f, T0]) => [f ? window.S.fl[f] : window.S.fl.kristal || 0, (window.G.t - T0) | 0], [f, T0]);
      ok(`${z} ${id}${f ? '' : ' (yanlış sıra)'}`, e && (f ? !!q[0] : !q[0]), q[1] + ' sn');
    }
  }
  console.log('toplam', sure());
};
