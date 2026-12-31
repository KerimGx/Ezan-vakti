// Harita sağlaması: her bölge × tohum için bütün hedeflere ve çıkışa yürünebiliyor mu?
import { World } from '../src/sim/dunya.js'; import { newAccount, newHero } from '../src/sim/kahraman.js'; import { ZONE, ZONE_ORDER, SIDES, KAT, katZone } from '../src/data/bolgeler.js';
const N = +(process.argv[2] || 3), pay = +(process.argv[3] || 0), A = newAccount(), h = newHero('yasbozan', 'T'); let hata = 0, say = 0; const L = [...ZONE_ORDER, ...SIDES.map(z => z.id)].filter((_, i) => i % 3 === pay);
for (const id of L) for (const kat of KAT[id] ? [1, 2] : [0]) for (let s = 0; s < N; s++) {
  const w = new World(id, h, A, { det: 1, seed: 't' + s, zone: kat ? katZone(id, kat) : undefined }), m = w.map, n = m.n; say++; const r = .42; const acik = (x, z) => { const q = { x, z }; m.slide(q, r); return Math.hypot(q.x - x, q.z - z) < .09; };
  // yarım hücrelik ızgarada oyuncu yarıçapıyla sel
  const k = 2, W = n * k, D = new Uint8Array(W * W), q = [Math.round(w.p.z * k) * W + Math.round(w.p.x * k)]; D[q[0]] = 1; for (let i = 0; i < q.length; i++) { const x = q[i] % W, z = (q[i] / W) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + a, Z = z + b, c = Z * W + X; if (D[c]) continue; if (!acik(X / k, Z / k)) continue; D[c] = 1; q.push(c); } }
  const ulas = (o, R) => { for (let a = -R; a <= R; a += .5) for (let b = -R; b <= R; b += .5) if (Math.hypot(a, b) <= R && D[Math.round((o.z + b) * k) * W + Math.round((o.x + a) * k)]) return true; return false; };
  for (const o of w.objs) if (!o.brk && !ulas(o, (o.r || 1.5) + .4)) { hata++; console.log('ULAŞILMAZ', id, kat, 's' + s, o.k, o.goal ? 'HEDEF' : '', o.x.toFixed(1), o.z.toFixed(1), 'kat?', m.at(Math.floor(o.x), Math.floor(o.z))); } const mu = w.mobs.filter(q => !q.boss && !ulas(q, 1.2)); if (mu.length) { hata++; console.log('MOB', id, kat, 's' + s, mu.length, mu[0].x.toFixed(1), mu[0].z.toFixed(1)); }
} console.log(pay, 'harita', say, 'hata', hata);
