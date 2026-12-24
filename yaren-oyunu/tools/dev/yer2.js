// Yeni diyar denetimi: YER2 noktaları erişilebilir ve boş mu; çıkış, giriş, taş, sandık, boncuk
import { World, Q } from '../../src/world/world.js';
import { ZONES } from '../../src/world/zones.js';
import { VAHSI } from '../../src/data/yasam.js';
import { YER2 } from '../../src/data/yer2.js';
import { PLACES } from '../../src/data/places.js';
import { STORY } from '../../src/data/story.js';
import '../../src/data/sakin2.js';
import { newGame } from '../../src/game/state.js';
Q.grass = 0;
Q.shadow = 0;
newGame('x', 'hero1');
const hyp = Math.hypot;
const sel = (W, sx, sz, st = 0.5) => {
  const N = Math.ceil(W.Z.size / st),
    o = -W.Z.size / 2,
    seen = new Uint8Array(N * N),
    q = [[Math.round((sx - o) / st), Math.round((sz - o) / st)]];
  seen[q[0][1] * N + q[0][0]] = 1;
  while (q.length) {
    const [i, j] = q.pop(),
      x = o + i * st,
      z = o + j * st;
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const u = i + a,
        v = j + b;
      if (u < 0 || v < 0 || u >= N || v >= N || seen[v * N + u]) continue;
      const X = o + u * st,
        Z = o + v * st,
        p = { x, z, y: W.height(x, z) };
      let ok = true;
      for (let k = 1; k <= 5 && ok; k++) ok = W.move(p, x + ((X - x) * k) / 5 - p.x, z + ((Z - z) * k) / 5 - p.z, 0.32);
      if (!ok || hyp(p.x - X, p.z - Z) > 0.12) continue;
      seen[v * N + u] = 1;
      q.push([u, v]);
    }
  }
  let n = 0;
  for (const k of seen) n += k;
  return {
    m2: n * st * st,
    d: (x, z) => {
      let b = 99;
      const c = Math.round((x - o) / st),
        d = Math.round((z - o) / st);
      for (let j = d - 8; j <= d + 8; j++)
        for (let i = c - 8; i <= c + 8; i++) if (i >= 0 && j >= 0 && i < N && j < N && seen[j * N + i]) b = Math.min(b, hyp(o + i * st - x, o + j * st - z));
      return b;
    },
  };
};
window.yer2Bak = id => {
  const W = new World(id),
    Z = W.Z,
    L = [],
    F = sel(W, Z.spawn.x, Z.spawn.z),
    bak = (ad, x, z, r) => {
      const d = F.d(x, z);
      if (d > r) L.push(`${ad} erişilemez (${d.toFixed(1)}) [${x}, ${z}] h${W.height(x, z).toFixed(1)}`);
    },
    engel = (x, z, m) =>
      W.cols
        .filter(c => hyp(c.x - x, c.z - z) < c.r + m)
        .map(c => `daire@${c.x.toFixed(1)},${c.z.toFixed(1)}`)
        .concat(
          W.boxes
            .filter(b => {
              const dx = x - b.x,
                dz = z - b.z;
              return Math.abs(dx * b.c - dz * b.s) < b.w + m && Math.abs(dx * b.s + dz * b.c) < b.d + m;
            })
            .map(b => `kutu@${b.x.toFixed(1)},${b.z.toFixed(1)}`),
        );
  for (const e of Z.exits) bak('çıkış ' + e.to, e.x, e.z, e.r + 0.4);
  for (const k in Z.entry) bak('giriş ' + k, Z.entry[k].x, Z.entry[k].z, 0.6);
  if (Z.shrine) {
    bak('taş', Z.shrine.x, Z.shrine.z, 2.2);
    bak('taş önü', Z.shrine.x, Z.shrine.z + 2.4, 0.6);
  }
  if (Z.namaz) bak('namazgâh', Z.namaz.x, Z.namaz.z, 1);
  if (Z.cami) for (const k of ['sad', 'sdk', 'gns']) bak(k, ...Z.cami[k], 3.4);
  for (const k of Z.doors || []) bak('kapı ' + k.to, k.x + k.nx * 1.4, k.z + k.nz * 1.4, 0.7);
  const P = PLACES[id] || { chest: [], bead: [] };
  P.chest.forEach((c, i) => {
    bak('sandık' + i, c[0], c[1], Z.deniz ? 1.7 : 1.5);
    const e = engel(c[0], c[1], 0.3);
    if (e.length) L.push(`sandık${i} çakışıyor ${e}`);
  });
  P.bead.forEach((c, i) => bak('boncuk' + i, c[0], c[1], 0.8));
  for (const n of STORY[id]?.npc || []) {
    bak('kişi ' + (n.who || n.tr), n.x, n.z, 1.6);
    const e = engel(n.x, n.z, 0.25);
    if (e.length) L.push(`kişi ${n.who || n.tr} çakışıyor ${e}`);
  }
  const Y = YER2[id] || {};
  for (const k in Y)
    if (!['yaban', 'su', 'tur'].includes(k)) {
      const [x, z] = Y[k];
      bak('YER2.' + k, x, z, 0.75);
      const e = engel(x, z, 0.3);
      if (e.length) L.push(`YER2.${k} çakışıyor ${e}`);
    }
  (Y.tur || []).forEach((q, i) => bak('tur' + i, q[0], q[1], 0.75));
  for (const [i, g] of [...(Y.yaban || []), ...(VAHSI[id] || [])].entries()) {
    let n = 0;
    for (let k = 0; k < 60; k++) {
      const a = k * 2.4,
        q = Math.sqrt(k / 60) * g.r,
        x = g.x + Math.sin(a) * q,
        z = g.z + Math.cos(a) * q;
      if (W.walkable(x, z, W.height(x, z)) && W.free(x, z, 0.6) && (Z.deniz || W.T.slope(x, z) <= 0.8) && F.d(x, z) < 1) n++;
    }
    if (n < 24) L.push(`yaban ${i} dar (${n}/60)`);
  }
  for (const [i, g] of (Y.su || []).entries()) {
    let n = 0;
    for (let k = 0; k < 60; k++) {
      const a = k * 2.4,
        q = Math.sqrt(k / 60) * g.r;
      if (W.depth(g.x + Math.sin(a) * q, g.z + Math.cos(a) * q) > 0.8) n++;
    }
    if (n < 14) L.push(`su ${i} dar (${n}/60)`);
  }
  const m = F.m2;
  W.dispose();
  return { id, m2: Math.round(m), L };
};
/** yürünebilir alanın kaba haritası: her hane 2 m */
window.harita2 = (id, st = 2) => {
  const W = new World(id),
    F = sel(W, W.Z.spawn.x, W.Z.spawn.z),
    o = W.Z.size / 2,
    L = [];
  for (let z = -o + st / 2; z < o; z += st) {
    let s = '';
    for (let x = -o + st / 2; x < o; x += st) s += F.d(x, z) < st * 0.5 ? '.' : W.height(x, z) > 9 ? '#' : W.depth(x, z) > 0.4 ? '~' : '+';
    L.push(String(Math.round(z)).padStart(4) + ' ' + s);
  }
  return L.join('\n');
};
