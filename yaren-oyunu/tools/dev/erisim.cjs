// Erişim denetimi: her bölgede geçitlerden kişilere, kapılara, nesnelere ve geri; yol bulunuyor mu, gerçek adımlarla yürünüyor mu
//   KAYIT=kayıt.json [BOLGE=koy,ova] node tools/dev/ow.cjs önek tools/dev/erisim.cjs
const fs = require('fs');
module.exports = async p => {
  let k = fs.readFileSync(process.env.KAYIT || __dirname + '/son.json', 'utf8');
  if (!JSON.parse(k).fl) k = Object.values(JSON.parse(k))[0];
  k = JSON.parse(k);
  k.zone = 'koy';
  k.pos = null;
  await p.evaluate(k => localStorage.setItem('yaren.kayit', JSON.stringify(k)), k);
  await p.reload();
  await p.waitForFunction(() => window.STEP && document.querySelector('.tbtn'), null, { timeout: 30000 });
  await p.press('.tbtn .btn');
  await p.waitForTimeout(500);
  await p.adv(5, { talk: 1 });
  const L = process.env.BOLGE ? process.env.BOLGE.split(',') : await p.evaluate(() => Object.keys(__dev.ZONES));
  for (const z of L) {
    const r = await p.evaluate(async z => {
      const hyp = Math.hypot,
        U = [],
        Z = __dev.ZONES[z];
      const y = F.load(z, undefined, { nofade: 1, noenter: 1 });
      for (let i = 0; i < 400 && (F.zone !== z || !F.W || F.busy); i++) {
        STEP(1 / 30, false);
        window.__dlg?.();
        await new Promise(r => setTimeout(r, 1));
      }
      await y;
      const W = F.W,
        yur = (Y, h, r) => {
          // gerçek oyun adımıyla (1/60 sn, 5.6 m/sn) yolu izle
          const p = { x: Y[0][0], z: Y[0][1], y: W.height(Y[0][0], Y[0][1]) };
          for (const q of Y.slice(1)) {
            let en = 1e9,
              t = 0;
            for (let k = 0; k < 3000; k++) {
              const dx = q[0] - p.x,
                dz = q[1] - p.z,
                d = hyp(dx, dz);
              if (d < 0.35 || hyp(p.x - h[0], p.z - h[1]) < r) break;
              W.move(p, (dx / d) * 0.093, (dz / d) * 0.093, 0.32);
              if (d < en - 0.05) {
                en = d;
                t = 0;
              } else if (++t > 90)
                return [p.x.toFixed(1), p.z.toFixed(1), 'hedef', q[0].toFixed(1), q[1].toFixed(1), 'pd', W.T.pd ? W.T.pd(p.x, p.z).toFixed(1) : ''].join(' ');
            }
          }
          return null;
        };
      const bas = [
          ...(Z.exits || []).map(e => ({ ad: 'çıkış ' + e.to, x: e.x, z: e.z, r: (e.r || 1) + 0.4 })),
          ...(Z.doors || []).map(e => ({ ad: 'kapı ' + e.to, x: e.x + e.nx, z: e.z + e.nz, r: 0.7 })),
        ],
        hed = [...bas];
      for (const n of F.npcs) hed.push({ ad: 'kişi ' + n.n, x: n.x, z: n.z, r: 1.6 });
      for (const o of F.story.obj || []) hed.push({ ad: `nesne ${o.t || o.id || o.m} (${o.x},${o.z})`, x: o.x, z: o.z, r: Math.max(1.5, (o.r || 1.4) + 0.2) });
      for (const [x, z] of F.pl?.bead || []) hed.push({ ad: `boncuk (${x},${z})`, x, z, r: 1.1 });
      for (const [x, z] of F.pl?.chest || []) hed.push({ ad: `sandık (${x},${z})`, x, z, r: 1.7 });
      if (Z.shrine) hed.push({ ad: 'Fener Taşı', x: Z.shrine.x, z: Z.shrine.z, r: 2.2 });
      for (const q of __dev.GOREV)
        try {
          const h = q.hedef?.();
          if (h?.z === z && h.x != null) hed.push({ ad: 'görev ' + q.id, x: h.x, z: h.y, r: h.r ? Math.max(1.3, h.r * 0.6) : 1.6 });
        } catch (e) {
          U.push('HATA hedef ' + q.id + ' ' + e.message);
        }
      const gez = new Set(F.npcs.filter(n => n.d.gez && n.col).map(n => n.col));
      for (const c of gez) W.uncollide(c);
      const bs = bas.map(b => {
        // geçidin iç yanı
        const u = hyp(b.x, b.z) || 1;
        return b.ad[0] === 'k' ? [b.x, b.z] : [b.x - (b.x / u) * (b.r + 0.6), b.z - (b.z / u) * (b.r + 0.6)];
      });
      for (const h of hed) {
        const A = new __dev.YolBul(W);
        A.iste(h.x, h.z, h.r, gez);
        for (let i = 0; i < 4000 && !A.bitti; i++) A.adim(50, 1e6, 1e6);
        bs.forEach((b, i) => {
          if (bas[i] === h) return;
          const Y = A.yol(b[0], b[1]);
          if (!Y || A.kalan(b[0], b[1]) == null) return U.push(`${bas[i].ad} → ${h.ad}: YOL YOK`);
          // oyunda yol sürekli yenilenir: takılınca bulunduğu yerden yeniden sorulur
          let s = yur(Y, [h.x, h.z], h.r);
          for (let k = 0; k < 4 && s; k++) {
            const [x, z] = s.split(' ').map(Number),
              Y2 = A.yol(x, z);
            s = Y2 ? yur([[x, z], ...Y2.slice(1)], [h.x, h.z], h.r) : s;
          }
          if (s) U.push(`${bas[i].ad} → ${h.ad}: yürürken takılıyor (${s})`);
        });
      }
      // düz tırmanış: geçitlere yol ortasından yaklaşırken eğim
      return { U, n: hed.length * bs.length };
    }, z);
    const m = {};
    for (const u of r.U) (m[u.replace(/^.*? → /, '')] ||= []).push(u.split(' → ')[0]);
    console.log(
      z,
      r.n,
      r.U.length
        ? '\n  ' +
            Object.entries(m)
              .map(([a, b]) => `${a}  ← ${b.join(', ')}`)
              .slice(0, 14)
              .join('\n  ')
        : 'temiz',
    );
  }
  if (p.errs.length) console.log('HATALAR', [...new Set(p.errs)].slice(0, 4));
};
