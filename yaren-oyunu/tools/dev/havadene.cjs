// Hava denetimi: dağılım, geçiş, olay ve yasaklar.   node tools/dev/ow.cjs önek tools/dev/havadene.cjs
const fs = require('fs');
module.exports = async p => {
  let k = JSON.parse(fs.readFileSync(__dirname + '/son.json', 'utf8'));
  if (!k.fl) k = JSON.parse(Object.values(k)[0]);
  k.zone = 'koy';
  k.pos = null;
  await p.evaluate(k => localStorage.setItem('yaren.kayit', JSON.stringify(k)), k);
  await p.reload();
  await p.waitForFunction(() => window.STEP && document.querySelector('.tbtn'), null, { timeout: 60000 });
  await p.press('.tbtn .btn');
  await p.waitForTimeout(500);
  await p.adv(5, { talk: 1 });
  const r = await p.evaluate(async () => {
    const H = window.HAVA,
      ne = window.__dev.havaNe,
      Z = window.__dev.ZONES,
      D = {},
      hata = [];
    for (const z in Z) {
      if (Z[z].indoor || Z[z].dark) continue;
      const s = (D[z] = {});
      for (let g = 1; g <= 60; g++)
        for (let h = 0; h < 24; h += 3) {
          const q = ne(z, g, h, Z[z]);
          s[q.t] = (s[q.t] || 0) + 1;
          if (JSON.stringify(q) !== JSON.stringify(ne(z, g, h + 2.9, Z[z]))) hata.push('dilim ' + z);
        }
      for (const t in s) s[t] = Math.round(s[t] / 4.8);
    }
    if (Object.keys(D.mekke).some(t => /sis|firtina|kar|yagmur/.test(t))) hata.push('mekke havası');
    const L = [],
      onceki = H.degis;
    H.degis = (t, o) => (L.push(o + '>' + t), onceki(t, o));
    const bek = s => {
      for (let i = 0; i < s * 20; i++) window.STEP(1 / 20, i % 10 === 0);
    };
    const u = () => window.__dev.U.uHava.value.toArray().map(x => +x.toFixed(2));
    H.zorla('acik');
    bek(3);
    H.zorla('yagmur');
    const a0 = u();
    bek(4);
    const a1 = u();
    bek(20);
    const a2 = u();
    if (!(a0[2] < 0.05 && a1[2] > 0.1 && a1[2] < a2[2])) hata.push('yağmur yumuşak başlamadı');
    H.zorla('acik');
    bek(12);
    const a3 = u();
    if (a3[2] > 0.01 || a3[0] < 0.2) hata.push('yağmur dinince yer ıslak kalmalı');
    const F = window.F,
      git = async z => {
        const y = F.load(z, undefined, { nofade: 1, noenter: 1, nosave: 1 });
        for (let i = 0; i < 400 && (F.zone !== z || !F.W || F.busy); i++) {
          window.STEP(1 / 30, false);
          await new Promise(r => setTimeout(r, 1));
        }
        await y;
      };
    H.zorla('firtina');
    await git('mekke');
    bek(4);
    const m = [H.t, ...u()];
    if (H.t !== 'acik') hata.push('mekke fırtına');
    await git('o_dede');
    bek(4);
    const ic = u();
    if (ic.some(x => x > 0)) hata.push('iç mekânda yağış');
    await git('liman');
    bek(2);
    const li = [H.t, ...u()];
    H.zorla(null);
    bek(3);
    return { D, L, a: [a0, a1, a2, a3], m, ic, li, son: H.t, hata };
  });
  console.log(JSON.stringify(r).replace(/"/g, ''));
};
