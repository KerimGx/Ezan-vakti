// İlan tahtaları ve ilanların kullandığı bütün noktalar yürüyerek ulaşılır mı, ulak koşusunun süresi yeter mi
module.exports = async (p, shot) => {
  const { ok, son } = await require('./m_ortak.cjs')(p, { k: { zone: 'ova', pos: { x: -33, z: 4, ry: 3 } } });
  let en = 0;
  for (const z of ['ova', 'koy', 'teras', 'liman', 'orman', 'bozkir', 'vadi', 'magara', 'doruk', 'kale', 'ada', 'derin', 'yayla', 'kaf']) {
    if (z !== 'ova') {
      await p.evaluate(z => window.F.load(z, { x: 0, z: 0, ry: 0 }), z);
      if (!(await p.until(`window.F.zone==="${z}" && !window.F.busy`, 30, { talk: 1 }))) console.log('yüklenemedi', z);
    }
    const r = await p.evaluate(z => {
      const D = window.__dev,
        W = window.F.W,
        [px, pz, pr] = D.PANO[z],
        Y = D.TOPLA_YER[z],
        o = { uz: [], sure: [] },
        B = new D.YolBul(W),
        kalan = (a, b, c, d) => {
          B.iste(c, d, 1.5);
          for (let i = 0; i < 400 && !B.bitti; i++) B.adim(50, a, b);
          return B.kalan(a, b);
        },
        e = Object.values(W.Z.entry)[0],
        bx = px + Math.sin(pr) * 1.6,
        bz = pz + Math.cos(pr) * 1.6;
      o.pano = kalan(e.x, e.z, bx, bz);
      Y.forEach((q, i) => {
        // hepsinden tahtaya
        const k = i ? B.kalan(q[0], q[1]) : (kalan(e.x, e.z, bx, bz), B.kalan(q[0], q[1]));
        if (k == null) o.uz.push(i);
      });
      for (let g = 1; g <= 4; g++) {
        let s = g * 977 + 5;
        const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
        (r(), r(), r());
        const no = D.ILT.ulak.u(z, r).p.map(i => Y[i]);
        let L = Math.hypot(no[0][0] - bx, no[0][1] - bz),
          G = kalan(bx, bz, no[0][0], no[0][1]) || 999;
        for (let i = 1; i < no.length; i++) {
          L += Math.hypot(no[i][0] - no[i - 1][0], no[i][1] - no[i - 1][1]);
          G += kalan(no[i - 1][0], no[i - 1][1], no[i][0], no[i][1]) || 999;
        }
        o.sure.push([D.ulakSure(z, L), +(G / 8.6).toFixed(0)]);
      }
      return o;
    }, z);
    const kotu = Math.max(...r.sure.map(q => q[1] / q[0]));
    en = Math.max(en, kotu);
    ok(
      z,
      r.pano != null && !r.uz.length && kotu < 0.85,
      `giriş-tahta ${r.pano?.toFixed(0)} m, ulaşılmayan ${r.uz}, süre/gereken ${r.sure.map(q => q.join('/')).join(' ')}`,
    );
  }
  // yollardaki toplama ve ilan noktaları
  for (const z of await p.evaluate(() => Object.keys(window.__dev.TOPLA_YER).filter(z => !window.__dev.PANO[z]))) {
    await p.evaluate(z => window.F.load(z, { x: 0, z: 0, ry: 0 }), z);
    await p.until(`window.F.zone==="${z}" && !window.F.busy`, 30, { talk: 1 });
    const r = await p.evaluate(z => {
      const D = window.__dev,
        W = window.F.W,
        B = new D.YolBul(W),
        e = Object.values(W.Z.entry)[0];
      B.iste(e.x, e.z, 1.5);
      for (let i = 0; i < 400 && !B.bitti; i++) B.adim(50, 999, 999);
      return D.TOPLA_YER[z]
        .map((q, i) => [i, B.kalan(q[0], q[1])])
        .filter(q => q[1] == null)
        .map(q => q[0]);
    }, z);
    ok(z, !r.length, `ulaşılmayan ${r}`);
  }
  son();
};
