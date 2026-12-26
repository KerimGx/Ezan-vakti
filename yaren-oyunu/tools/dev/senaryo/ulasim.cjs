// Görev zincirlerindeki her toplama noktası ve hedef yürüyerek ulaşılabilir mi? KY=bitmiş kayıt [Z=koy,ova] node tools/dev/ow.cjs önek tools/dev/senaryo/ulasim.cjs
module.exports = async (p, shot) => {
  await p.evaluate(k => localStorage.setItem('yaren.kayit', k), require('fs').readFileSync(process.env.KY, 'utf8'));
  await p.reload(); await p.waitForFunction(() => window.STEP && document.querySelector('.tbtn'), null, { timeout: 40000 });
  await p.press('.tbtn .btn'); await p.waitForTimeout(500); await p.adv(4, { talk: 1 }); await p.until('!F.busy', 40, { talk: 1 });
  const Z = await p.evaluate(() => {
    const M = {};
    for (const q of __zincir) q.adim.forEach((s, i) => {
      const e = (a, tur, r) => { if (Array.isArray(a) && typeof a[0] === 'string' && typeof a[1] === 'number') (M[a[0]] = M[a[0]] || []).push({ id: q.id, i, tur, x: a[1], z: a[2], r }); };
      if (s.topla) s.topla.yer.forEach(a => e(a, 'topla', s.topla.r || 1.9));
      if (typeof s.yer !== 'function') e(s.yer, 'yer', s.yer?.[3] || 3);
    });
    return M;
  });
  let kotu = 0, top = 0;
  for (const z of Object.keys(Z)) {
    if (process.env.Z && !process.env.Z.split(',').includes(z)) continue;
    const r = await p.evaluate(async ([z, L]) => {
      F.busy = 1; await F.load(z, null, { nofade: 1, noenter: 1, nosave: 1, stay: 1 });
      const q = F.p.clone(), st = 0.5, G = new Set(), Q = [[F.p.x, F.p.z, F.p.y]], en = L.map(() => [99]);
      let h = 0;
      const bak = (x, z) => L.forEach((k, i) => { const d = Math.hypot(k.x - x, k.z - z); if (d < en[i][0]) en[i] = [d, x, z]; });
      while (h < Q.length && h < 90000) {
        const [x, z, y] = Q[h++]; bak(x, z);
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
          const X = x + a * st, Z = z + b * st, k = Math.round(X * 2) * 4096 + Math.round(Z * 2);
          if (G.has(k)) continue;
          q.set(x, y, z); F.W.move(q, (a * st) / 2, (b * st) / 2, 0.32); F.W.move(q, (a * st) / 2, (b * st) / 2, 0.32);
          if (Math.hypot(q.x - X, q.z - Z) < 0.12) { G.add(k); Q.push([X, Z, q.y]); }
        }
      }
      F.busy = 0;
      return { n: h, en: en.map(e => e.map(v => +v.toFixed(1))) };
    }, [z, Z[z]]);
    Z[z].forEach((k, i) => { top++; if (r.en[i][0] > k.r) { kotu++; console.log('ULAŞILMAZ', z, k.id, 'adım', k.i, k.tur, k.x, k.z, 'en yakın', r.en[i].join(' ')); } });
    console.log(z, 'gezilen', r.n, 'nokta', Z[z].length);
  }
  console.log('toplam', top, 'ulaşılmaz', kotu);
};
