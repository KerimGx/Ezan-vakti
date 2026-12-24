// Oyun kamerasıyla fotoğraf: YER="bolge,x,z,ry;..." node tools/dev/ow.cjs önek tools/dev/senaryo/kam.cjs
const fs = require('fs'),
  path = require('path');
module.exports = async (p, shot) => {
  const K = JSON.parse(fs.readFileSync(path.join(__dirname, '../son.json')));
  if (process.env.FL) Object.assign(K.fl, JSON.parse(process.env.FL));
  let z0 = null,
    i = 0;
  for (const q of process.env.YER.split(';')) {
    const [z, x, y, a = 0] = q.split(',').map((v, i) => (i ? +v : v));
    if (z0 === null) {
      await p.evaluate(k => localStorage.setItem('yaren.kayit', k), JSON.stringify({ ...K, zone: z, pos: { x, z: y, ry: a }, saat: +(process.env.SAAT || 11) }));
      await p.reload();
      await p.waitForFunction(() => window.STEP && document.querySelector('.tbtn'), null, { timeout: 20000 });
      await p.press('.tbtn .btn.gold');
    } else await p.evaluate(([z, x, y, a]) => window.F.load(z, { x, z: y, ry: a }, { nofade: 1 }), [z, x, y, a]);
    z0 = z;
    for (let k = 0; k < 100; k++) {
      await p.adv(0.1, { talk: 1 });
      if (await p.evaluate(z => window.F.W && !window.F.busy && window.F.zone === z, z)) break;
      await p.waitForTimeout(40);
    }
    await p.adv(1.5, { talk: 1 });
    await shot('k' + i++);
  }
};
