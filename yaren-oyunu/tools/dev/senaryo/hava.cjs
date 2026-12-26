// Oyun havaları: her şehirde halkaya girip dansı ölçü ölçü oynar, sonra zanaatı dener. Kaydın uzunluğu ile adım hesabı tutuyor mu?
//   BOLGE=koy,ova KAYIT=kayit.json node tools/dev/ow.cjs <önek> tools/dev/senaryo/hava.cjs
const fs = require('fs');
module.exports = async (p, shot) => {
  const J = JSON.parse(fs.readFileSync(process.env.KAYIT, 'utf8'));
  for (const z of (process.env.BOLGE || 'koy').split(',')) {
    const j = JSON.parse(JSON.stringify(J));
    Object.assign(j, { zone: z, pos: { x: 0, z: 8, ry: 0 }, on: {} });
    j.fl['f_' + z] = 1;
    await p.evaluate(k => localStorage.setItem('yaren.kayit', k), JSON.stringify(j));
    await p.reload();
    await p.waitForFunction(() => window.STEP && document.querySelector('.tbtn'), null, { timeout: 30000 });
    await p.press('.tbtn .btn');
    for (let i = 0; i < 80 && !(await p.evaluate(() => !!(window.F?.W && F.hud && F.zone && F.kul))); i++) {
      await p.adv(0.2, { talk: 1 });
      await p.waitForTimeout(60);
    }
    await p.until('!F.busy', 20, { talk: 1 });
    for (const tip of ['eb_', 'us_']) {
      const r = await p.evaluate(
        async ([z, tip]) => {
          const F = window.F,
            K = F.kul,
            n = F.npcs.find(n => n.d.who === tip + z);
          if (!n) return { yok: F.npcs.map(n => n.d.who).join(' ') };
          window.__tip = tip;
          window.__o = null;
          F.p.set(n.x + 0.9, F.W.height(n.x + 0.9, n.z + 0.9), n.z + 0.9);
          window.__bitti = 0;
          F.talk(n).then(
            () => (window.__bitti = 1),
            e => (window.__bitti = 'HATA ' + e.message),
          );
          return { ok: 1, mus: K.mus };
        },
        [z, tip],
      );
      if (r.yok) {
        console.log(z, tip, 'kişi yok:', r.yok);
        continue;
      }
      let foto = 0,
        son = '';
      for (let i = 0; i < 400; i++) {
        const q = await p.evaluate(async () => {
          const f = 60;
          for (let i = 0; i < f; i++) {
            const E = window.__ritim,
              K = window.F.kul;
            if (E) {
              const Y = window.__Y || K.Y;
              if (tipE(E)) E.oto = 1;
              else if (Y && K.oyunda != null) {
                const o = window.__o || (window.__o = { V: [], k: 0 });
                if (!o.V.length) {
                  let b = Math.ceil(2.6 / (Y.olcu * Y.adim));
                  for (const [n, L] of Y.L) for (let i = 0; i < n; i++, b++) for (const a of L) o.V.push((b * Y.olcu + a) * Y.adim);
                }
                if (o.k < o.V.length && K.oyunda >= o.V[o.k] - 0.01) {
                  E.vur.push(1);
                  o.k++;
                }
              }
            }
            window.STEP(1 / f, false);
            if (window.__dlg) window.__dlg();
            if (window.__ask) window.__ask(0);
          }
          function tipE() {
            return !window.F.kul.Y || window.__tip === 'us_';
          }
          const e = document.querySelector('.rt,.ritim');
          return { b: window.__bitti, r: !!window.__ritim, t: window.F.kul.oyunda, y: e?.textContent?.slice(0, 60) || '', poz: window.F.hero.anim.pose };
        });
        if (q.r) son = q;
        if (q.r && q.t > 9 && !foto) {
          foto = 1;
          await shot(z + '_' + tip);
        }
        if (q.b) {
          son = { ...son, b: q.b };
          break;
        }
      }
      const s = await p.evaluate(tip => {
        const K = window.S.kul,
          z = window.F.zone,
          o = window.__o;
        window.__o = null;
        return { yildiz: (tip === 'eb_' ? K.o : K.z)[z], vurus: o && [o.k, o.V.length], poz: window.F.hero.anim.pose };
      }, tip);
      console.log(z, tip, JSON.stringify(son), JSON.stringify(s));
      await p.adv(1, { talk: 1 });
    }
    // kaydın uzunluğu tam sayıda ölçü mü?
    const u = await p.evaluate(async () => {
      const K = window.F.kul,
        Y = K.Y || { adim: 0, olcu: 1 },
        c = new OfflineAudioContext(2, 44100, 44100),
        b = await c.decodeAudioData(await (await fetch('ses/' + K.mus + '.ogg')).arrayBuffer());
      return [K.mus, b.duration.toFixed(3), Y.adim ? (b.duration / Y.adim / Y.olcu).toFixed(4) : '-', 'hiz ' + K.hiz.toFixed(3)];
    });
    console.log('  kayıt', u.join(' '), 'hata', p.errs.length);
  }
};
