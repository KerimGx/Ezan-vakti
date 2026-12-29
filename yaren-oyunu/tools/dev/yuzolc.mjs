// Yüz ölçümü: pişmiş modellerde göz, ağız ve yanağın ne kadarı gövdenin altında kalmış?  node tools/dev/yuzolc.mjs [ad …]   (YER=.cache/yeni)
import fs from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
const YER = process.env.YER || '.cache/yeni';
if (isMainThread) {
  let L = process.argv.slice(2);
  if (!L.length) L = fs.readdirSync(YER).map(f => f.replace('.json', ''));
  const son = [];
  await Promise.all(
    [0, 1, 2, 3].map(
      i =>
        new Promise(ok => new Worker(fileURLToPath(import.meta.url), { workerData: L.filter((_, k) => k % 4 === i) }).on('message', r => son.push(...r)).on('exit', ok)),
    ),
  );
  son.sort((a, b) => a.en - b.en);
  for (const r of son) if (r.not.length) console.log(r.ad.padEnd(13), r.not.join(' | '));
  console.log('ölçülen', son.length, 'sorunlu', son.filter(r => r.not.length).length);
} else {
  const cik = [];
  for (const ad of workerData) {
    const m = JSON.parse(fs.readFileSync(`${YER}/${ad}.json`))[0];
    if (m.meta.plan === 'human') continue;
    const D = m.decal,
      P = m.pos,
      I = m.idx,
      T = [],
      not = [];
    let en = 1;
    for (let i = 0; i < I.length; i += 3) T.push([I[i] * 3, I[i + 1] * 3, I[i + 2] * 3]);
    let y0 = 1e9,
      y1 = -1e9;
    for (let i = 1; i < P.length; i += 3) ((y0 = Math.min(y0, P[i])), (y1 = Math.max(y1, P[i])));
    const isin = (o, d, L) => {
      for (const [a, b, c] of T) {
        const e1 = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]],
          e2 = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]],
          h = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]],
          A = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2];
        if (Math.abs(A) < 1e-12) continue;
        const s = [o[0] - P[a], o[1] - P[a + 1], o[2] - P[a + 2]],
          u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / A;
        if (u < 0 || u > 1) continue;
        const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]],
          w = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / A;
        if (w < 0 || u + w > 1) continue;
        const t = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / A;
        if (t > 0 && t < L) return true;
      }
      return false;
    };
    const G = 11,
      n = D.pos.length / 3 / (G * G),
      goz = [];
    for (let k = 0; k < n; k++) {
      const tur = D.kinds[D.kind[k * G * G]];
      if (!/^(eye|mouth|cheek)/.test(tur)) continue;
      let N = [0, 0, 0],
        gor = 0,
        top = 0,
        R = tur === 'cheek' ? 0.3 : tur === 'mouth' ? 0.25 : 0.36;
      for (let i = 0; i < G * G; i++) for (let a = 0; a < 3; a++) N[a] += D.nor[(k * G * G + i) * 3 + a];
      const l = Math.hypot(...N);
      N = N.map(x => x / l);
      const kose = i => D.pos.slice((k * G * G + i) * 3, (k * G * G + i) * 3 + 3),
        c = kose(60),
        w = Math.hypot(...kose(0).map((x, a) => x - kose(10)[a]));
      for (let i = 0; i < G * G; i++) {
        const u = (i % G) / 10 - 0.5,
          v = Math.floor(i / G) / 10 - 0.5;
        if (Math.hypot(u, v) > R) continue;
        const p = kose(i);
        top++;
        if (!isin(p, N, 0.6)) gor++;
      }
      const f = gor / top;
      if (f < (tur === 'cheek' ? 0.9 : 0.86)) (not.push(`${tur} %${Math.round(f * 100)}`), (en = Math.min(en, f)));
      if (/^eye[LR]/.test(tur)) goz.push({ c, w, oran: w / (y1 - y0) });
    }
    if (goz.length && Math.max(...goz.map(g => g.oran)) < 0.055) not.push('göz küçük ' + goz[0].oran.toFixed(3));
    if (!goz.length) not.push('göz yok');
    cik.push({ ad, not, en });
  }
  parentPort.postMessage(cik);
}
