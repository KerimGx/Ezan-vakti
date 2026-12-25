// Erişilebilirlik denetimi ve sandık/boncuk yerleşimi (tarayıcıda çalışır)
import { World, Q } from '../../src/world/world.js';
import { ZONES } from '../../src/world/zones.js';
import { STORY, P } from '../../src/data/story.js';
import { SANDIK } from '../../src/data/story2.js';
import '../../src/data/yolcular.js';
import '../../src/data/sakin2.js';
import '../../src/game/camihayat.js';
import { PLACES } from '../../src/data/places.js';
import { DIYAR } from '../../src/world/zones.js';
import { S, newGame } from '../../src/game/state.js';
import { rng } from '../../src/world/kit.js';
Q.grass = 0;
Q.shadow = 0;
newGame('x', 'hero1');
const hyp = Math.hypot;
const NC = { koy: 2, ova: 4, teras: 4, vadi: 4, magara: 4, doruk: 4, kale: 3, liman: 4, orman: 5, bozkir: 5 };
const YAL = window.YALNIZ;
function flood(W, sx, sz, st = 0.5) {
  const N = Math.ceil(W.Z.size / st),
    o = -W.Z.size / 2,
    seen = new Uint8Array(N * N),
    I = (i, j) => j * N + i,
    q = [];
  const p0 = [Math.round((sx - o) / st), Math.round((sz - o) / st)];
  q.push(p0);
  seen[I(...p0)] = 1;
  while (q.length) {
    const [i, j] = q.pop();
    const x = o + i * st,
      z = o + j * st;
    for (const [a, b] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const u = i + a,
        v = j + b;
      if (u < 0 || v < 0 || u >= N || v >= N || seen[I(u, v)]) continue;
      const X = o + u * st,
        Z = o + v * st;
      const p = { x, z, y: W.height(x, z) };
      if (!W.move(p, X - x, Z - z, 0.32)) continue;
      if (hyp(p.x - X, p.z - Z) > 0.12) continue;
      seen[I(u, v)] = 1;
      q.push([u, v]);
    }
  }
  return {
    ok: (x, z, r) => {
      let b = 1e9;
      const c = Math.round((x - o) / st),
        d = Math.round((z - o) / st),
        R = Math.ceil(r / st) + 1;
      for (let j = d - R; j <= d + R; j++)
        for (let i = c - R; i <= c + R; i++) if (i >= 0 && j >= 0 && i < N && j < N && seen[I(i, j)]) b = Math.min(b, hyp(o + i * st - x, o + j * st - z));
      return b;
    },
    list: () => {
      const L = [];
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (seen[I(i, j)]) L.push([o + i * st, o + j * st]);
      return L;
    },
  };
}
window.place = () => {
  const out = {},
    rep = [];
  for (const id of DIYAR) {
    if (YAL && !YAL.includes(id)) continue;
    const Z = ZONES[id],
      W = new World(id),
      st = STORY[id],
      e = Object.values(Z.entry)[0] || Z.spawn;
    const all = [];
    for (const n of st.npc) all.push([n.tr || n.who, n.x, n.z, 1.9, 0.42]);
    const eski = [];
    if (!Z.yol) {
      for (const k of ['chest', 'bead'])
        for (const [i, c] of PLACES[id][k].entries()) eski.push([k + i, c[0], c[1], k === 'chest' ? 1.7 : 0.9, k === 'chest' ? 0.55 : 0]);
      all.push(...eski);
    }
    if (Z.yol) for (const [i, c] of PLACES[id].chest.entries()) all.push(['sandık' + i, c[0], c[1], 1.7, 0.55]);
    for (const o of st.obj || []) all.push([o.id, o.x, o.z, o.r, o.look === 'mesale' ? 0.7 : o.look === 'kristal' ? 1.1 : o.look === 'leg' ? 0.9 : 0]);
    const inside = all
      .filter(
        a =>
          !W.walkable(a[1], a[2], W.height(a[1], a[2])) ||
          W.cols.some(c => hyp(c.x - a[1], c.z - a[2]) < c.r + (a[4] ? 0.3 : 0.1)) ||
          W.boxes.some(b => {
            const dx = a[1] - b.x,
              dz = a[2] - b.z,
              u = dx * b.c - dz * b.s,
              w = dx * b.s + dz * b.c;
            return Math.abs(u) < b.w + 0.35 && Math.abs(w) < b.d + 0.35;
          }),
      )
      .map(a => a[0]);
    all.forEach(a => a[4] && W.collide(a[1], a[2], a[4]));
    const F = flood(W, (Z.spawn || e).x, (Z.spawn || e).z);
    for (const a of all) {
      const d = F.ok(a[1], a[2], a[3]);
      if (d > a[3]) rep.push(`${id}: ${a[0]} erişilemez (${d.toFixed(1)})`);
    }
    for (const n of inside) {
      const a = all.find(q => q[0] === n);
      let b = null,
        bd = 99;
      for (let i = 0; i < 1500; i++) {
        const an = i * 2.4,
          q = 0.1 * Math.sqrt(i) * 1.4,
          x = a[1] + Math.sin(an) * q,
          z = a[2] + Math.cos(an) * q;
        if (
          q < bd &&
          W.walkable(x, z, W.height(x, z)) &&
          W.cols.every(c => (c.x === a[1] && c.z === a[2]) || hyp(c.x - x, c.z - z) > c.r + 0.55) &&
          W.boxes.every(k => {
            const dx = x - k.x,
              dz = z - k.z;
            return Math.abs(dx * k.c - dz * k.s) > k.w + 0.6 || Math.abs(dx * k.s + dz * k.c) > k.d + 0.6;
          }) &&
          F.ok(x, z, 1) < 0.5
        ) {
          bd = q;
          b = [x, z];
        }
      }
      rep.push(`${id}: çakışan: ${n} → ${b?.map(v => v.toFixed(1))}`);
    }
    for (const x of Z.exits || []) if (F.ok(x.x, x.z, x.r + 0.5) > x.r + 0.4) rep.push(`${id}: çıkış ${x.to} erişilemez`);
    for (const k in Z.entry) if (F.ok(Z.entry[k].x, Z.entry[k].z, 1) > 0.6) rep.push(`${id}: giriş ${k} kapalı`);
    if (F.ok(Z.shrine.x, Z.shrine.z, 2) > 2) rep.push(`${id}: taş erişilemez`);
    if (st.gates) {
      for (const g of st.gates) {
        W.collide(g.x, g.z, g.r);
      }
      const F2 = flood(W, Z.spawn.x, Z.spawn.z),
        k = st.npc.find(n => n.keeper || n.who === 'gece');
      rep.push(`${id}: kapı ${F2.ok(k.x, k.z, 1.9) > 1.9 ? 'tutuyor' : 'DELİNİYOR'}`);
    }
    if (1) {
      for (const [i, g] of (Z.wild || []).entries()) {
        let n = 0;
        for (let k = 0; k < 60; k++) {
          const an = k * 2.4,
            q = Math.sqrt(k / 60) * g.r,
            x = g.x + Math.sin(an) * q,
            z = g.z + Math.cos(an) * q;
          if (W.walkable(x, z, W.height(x, z)) && W.free(x, z, 0.6) && W.T.slope(x, z) <= 0.8) n++;
        }
        if (n < 24) rep.push(`${id}: yabani grup ${i} dar (${n}/60)`);
      }
      for (const [i, g] of (Z.fish || []).entries()) {
        let n = 0;
        for (let k = 0; k < 60; k++) {
          const an = k * 2.4,
            q = Math.sqrt(k / 60) * g.r;
          if (W.depth(g.x + Math.sin(an) * q, g.z + Math.cos(an) * q) > 0.8) n++;
        }
        if (n < 14) rep.push(`${id}: balık grubu ${i} dar (${n}/60)`);
      }
      rep.push(`${id}: erişilen ${(F.list().length * 0.25) | 0} m²`);
      W.dispose();
      continue;
    }
    // yerleşim: yollardan uzak, birbirinden uzak noktalar
    const r = rng(id.length * 31 + 11),
      C = F.list().filter(
        ([x, z]) =>
          W.free(x, z, 1.1) &&
          all.every(a => hyp(a[1] - x, a[2] - z) > 4) &&
          Object.values(Z.entry).every(q => hyp(q.x - x, q.z - z) > 6) &&
          (Z.exits || []).every(q => hyp(q.x - x, q.z - z) > 7) &&
          W.T.slope(x, z) < 0.45 &&
          (!Z.water || W.height(x, z) > Z.water.y + 0.15),
      );
    const far = [];
    const pickF = (n, w) => {
      const L = [];
      for (let i = 0; i < n; i++) {
        let b = null,
          bs = -1;
        for (let t = 0; t < 700; t++) {
          const c = C[(r() * C.length) | 0];
          const d = Math.min(...far.map(f => hyp(f[0] - c[0], f[1] - c[1])), 60),
            s = Math.min(d, 26) + Math.min(W.T.pd(c[0], c[1]), 9) * w;
          if (s > bs) {
            bs = s;
            b = c;
          }
        }
        far.push(b);
        L.push(b.map(v => +v.toFixed(1)));
      }
      return L;
    };
    out[id] = { chest: pickF(NC[id], 1.5), bead: pickF(5, 0.8) };
    rep.push(`${id}: erişilen ${(F.list().length * 0.25) | 0} m²`);
    W.dispose();
  }
  return { out, rep };
};
/** odalar: kişi, nesne, sandık ve kapı erişimi; dış kapıların önü */
window.odalarim = () => {
  const rep = [];
  for (const id in ZONES) {
    const Z = ZONES[id];
    if (!Z.indoor) continue;
    const W = new World(id),
      st = STORY[id] || { npc: [] };
    if (!STORY[id]) rep.push(id + ': HİKÂYE YOK');
    const all = [
      ...st.npc.map(n => [n.tr || n.who, n.x, n.z, 2.1, 0.42]),
      ...(st.obj || []).map(o => [o.id, o.x, o.z, o.r, o.look === 'yaren' ? 0.45 : 0]),
      ...(SANDIK[id] || []).map(c => ['sandık', c[0], c[1], 1.9, 0.55]),
    ];
    const cak = (x, z, m) => {
      const L = [];
      for (const c of W.cols) if (hyp(c.x - x, c.z - z) < c.r + m) L.push('sütun@' + c.x.toFixed(1) + ',' + c.z.toFixed(1));
      for (const b of W.boxes) {
        const dx = x - b.x,
          dz = z - b.z;
        if (Math.abs(dx * b.c - dz * b.s) < b.w + m && Math.abs(dx * b.s + dz * b.c) < b.d + m) L.push('kutu@' + b.x.toFixed(1) + ',' + b.z.toFixed(1));
      }
      return L;
    };
    for (const a of all)
      if (a[4]) {
        const L = cak(a[1], a[2], a[4] * 0.72);
        if (L.length) rep.push(`${id}: ${a[0]} çakışıyor: ${L.join(' ')}`);
        if (!W.walkable(a[1], a[2], 0)) rep.push(`${id}: ${a[0]} duvarda`);
      }
    for (let i = 0; i < all.length; i++)
      for (let j = 0; j < i; j++)
        if (all[i][4] && all[j][4] && hyp(all[i][1] - all[j][1], all[i][2] - all[j][2]) < all[i][4] + all[j][4] + 0.05)
          rep.push(`${id}: ${all[i][0]} ile ${all[j][0]} üst üste`);
    all.forEach(a => a[4] && W.collide(a[1], a[2], a[4]));
    const F = flood(W, 0, Z.room.d / 2 - 0.75, 0.25);
    for (const a of all) {
      const d = F.ok(a[1], a[2], a[3] + 0.4);
      if (d > a[3] + 0.3) rep.push(`${id}: ${a[0]} erişilemez (${d.toFixed(1)})`);
    }
    if (F.ok(0, Z.room.d / 2 + 0.1, 0.6) > 0.6) rep.push(id + ': çıkış kapalı');
  }
  for (const id of DIYAR) {
    const Z = ZONES[id],
      W = new World(id),
      F = flood(W, Z.spawn.x, Z.spawn.z);
    for (const k of Z.doors || []) {
      const p = { x: k.x + k.nx * 2.2, z: k.z + k.nz * 2.2 };
      p.y = W.height(p.x, p.z);
      if (F.ok(p.x, p.z, 1.2) > 1.2) rep.push(`${id}: ${k.to} kapı önü erişilemez`);
      let en = 9,
        el = 9;
      for (let i = 0; i < 60; i++) {
        W.move(p, -k.nx * 0.09, -k.nz * 0.09);
        const d = hyp(p.x - k.x, p.z - k.z),
          lat = Math.abs((p.x - k.x) * k.nz - (p.z - k.z) * k.nx);
        if (lat < 0.7 && d < en) {
          en = d;
          el = lat;
        }
      }
      if (en > 1.4) rep.push(`${id}: ${k.to} kapıya ulaşılmıyor d=${en.toFixed(2)} lat=${el.toFixed(2)}`);
      const e = Z.entry['r_' + k.to];
      if (!W.walkable(e.x, e.z, W.height(e.x, e.z)) || W.cols.some(c => hyp(c.x - e.x, c.z - e.z) < c.r)) rep.push(`${id}: r_${k.to} girişi kapalı`);
    }
  }
  return rep;
};
window.yakin = (id, x, z, R) => {
  const W = new World(id);
  return {
    h: W.height(x, z),
    c: W.cols.filter(c => hyp(c.x - x, c.z - z) < c.r + R).map(c => [c.x, c.z, c.r].map(v => +v.toFixed(2))),
    b: W.boxes.filter(b => hyp(b.x - x, b.z - z) < Math.max(b.w, b.d) + R).map(b => [b.x, b.z, b.w, b.d].map(v => +v.toFixed(2))),
    d: (W.Z.doors || []).map(d => [d.to, +d.x.toFixed(1), +d.z.toFixed(1), +d.nx.toFixed(2), +d.nz.toFixed(2)]),
  };
};
