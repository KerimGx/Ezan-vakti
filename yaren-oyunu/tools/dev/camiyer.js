// Cami yeri arar: her şehirde 20×27 m'lik düz ve boş alan (tarayıcıda çalışır)
import { World, Q } from '../../src/world/world.js';
import { ZONES, SEHIR } from '../../src/world/zones.js';
import { STORY } from '../../src/data/story.js';
import '../../src/data/story2.js';
import '../../src/data/sakin2.js';
import { PLACES } from '../../src/data/places.js';
import { KIBLE } from '../../src/world/cami.js';
import { newGame } from '../../src/game/state.js';
Q.grass = 0;
Q.shadow = 0;
newGame('x', 'hero1');
const hyp = Math.hypot;
const sc = World.prototype.scatter,
  rg = World.prototype.ring;
window.camiyer = (yalniz, o = {}) => {
  const out = {};
  World.prototype.scatter = () => {};
  World.prototype.ring = () => {};
  for (const id of SEHIR) {
    if (yalniz && !yalniz.includes(id)) continue;
    const Z = ZONES[id],
      cs = Z.cami;
    const W = new World(id),
      st = STORY[id],
      q = [Math.sin(KIBLE), Math.cos(KIBLE)],
      r = [q[1], -q[0]];
    const P = (x, z, u, v) => [x + r[0] * u - q[0] * v, z + r[1] * u - q[1] * v]; // v: kapı yönü
    const N = [
      ...st.npc.map(n => [n.x, n.z, 1.6, n.who || n.tr]),
      ...(st.obj || []).map(n => [n.x, n.z, 2.2, n.id]),
      ...(Z.doors || []).map(n => [n.x + n.nx * 1.5, n.z + n.nz * 1.5, 2.5, n.to]),
      ...(Z.exits || []).map(n => [n.x, n.z, 7, 'çıkış']),
      ...Object.values(Z.entry).map(n => [n.x, n.z, 2.5, 'giriş']),
      [Z.shrine.x, Z.shrine.z, 4, 'taş'],
      ...(Z.tower ? [[Z.tower.x, Z.tower.z, 6, 'kule']] : []),
    ];
    const B = [...PLACES[id].chest.map((c, i) => [...c, 1.5, 's' + i]), ...PLACES[id].bead.map((c, i) => [...c, 1.5, 'b' + i])];
    const L = [];
    const lim = Z.size / 2 - 9;
    for (let x = -lim; x <= lim; x += 2)
      for (let z = -lim; z <= lim; z += 2) {
        let bad = 0,
          cost = 0,
          hs = [],
          why = [];
        const loc = (X, Zz) => [(X - x) * r[0] + (Zz - z) * r[1], -((X - x) * q[0] + (Zz - z) * q[1])];
        const ic = (X, Zz, m) => {
          const [u, v] = loc(X, Zz);
          return Math.abs(u) < 10 + m && v > -9 - m && v < 17 + m;
        };
        for (const n of N)
          if (ic(n[0], n[1], n[2])) {
            bad++;
            why.push(n[3]);
          }
        for (const c of W.cols)
          if (ic(c.x, c.z, c.r)) {
            bad += 0.6;
            why.push('sütun');
          }
        for (const b of W.boxes)
          if (ic(b.x, b.z, Math.max(b.w, b.d))) {
            bad += 1;
            why.push('kutu');
          }
        if (bad > (o.tol || 0)) continue;
        for (const b of B)
          if (ic(b[0], b[1], b[2])) {
            cost += 2;
            why.push(b[3]);
          }
        for (const g of Z.wild || [])
          if (ic(g.x, g.z, 2)) {
            cost += 3;
            why.push('yabani');
          }
        for (const g of Z.fish || [])
          if (ic(g.x, g.z, g.r)) {
            cost += 6;
            why.push('balık');
          }
        let su = 0,
          yol = 0;
        for (let u = -10; u <= 10; u += 2)
          for (let v = -9; v <= 17; v += 2) {
            const [X, Zz] = P(x, z, u, v);
            if (Math.abs(X) > Z.size / 2 - 2 || Math.abs(Zz) > Z.size / 2 - 2) {
              bad = 99;
              break;
            }
            const h = W.T.h(X, Zz);
            hs.push(h);
            if (Z.water && h < Z.water.y + 0.3) su++;
            if (v < 11 && W.T.pd(X, Zz) < 0.6) yol++;
          }
        if (bad > 50) continue;
        if (su > 6) continue;
        if (yol > 3) continue;
        hs.sort((a, b) => a - b);
        const md = hs[hs.length >> 1],
          sp = hs[Math.floor(hs.length * 0.92)] - hs[Math.floor(hs.length * 0.08)];
        const [dx, dz] = P(x, z, 0, 18),
          pd = W.T.pd(dx, dz);
        cost += sp * 0.9 + su * 0.8 + yol * 1.2 + Math.min(12, pd) * 0.35 + hyp(x, z) * 0.02 + bad * 3;
        L.push({ x, z, cost: +cost.toFixed(1), h: +md.toFixed(1), sp: +sp.toFixed(1), pd: +pd.toFixed(1), su, yol, why: why.join(',') });
      }
    L.sort((a, b) => a.cost - b.cost);
    const S = [];
    for (const c of L) {
      if (S.every(s => hyp(s.x - c.x, s.z - c.z) > 7)) S.push(c);
      if (S.length > (o.n || 5)) break;
    }
    out[id] = S;
    W.dispose();
  }
  World.prototype.scatter = sc;
  World.prototype.ring = rg;
  return out;
};
