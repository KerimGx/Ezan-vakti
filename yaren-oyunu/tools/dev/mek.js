// Mekanik yerleşimi: erişilebilir noktalar, adacıklar, dar köşeler (tarayıcıda çalışır; mek.cjs sürer)
import { World, Q } from '../../src/world/world.js';
import { ZONES } from '../../src/world/zones.js';
import { STORY } from '../../src/data/story.js';
import '../../src/data/yolcular.js';
import '../../src/data/mekke.js';
import '../../src/data/kultur.js';
import '../../src/game/camihayat.js';
import { PLACES } from '../../src/data/places.js';
import { newGame } from '../../src/game/state.js';
import { rng } from '../../src/world/kit.js';
Q.grass = 0;
Q.shadow = 0;
newGame('x', 'hero1');
const hyp = Math.hypot;
/** başlangıçtan yürüyerek varılan ızgara */
export function sel(W, sx, sz, st = 0.5, seen) {
  const N = Math.ceil(W.Z.size / st),
    o = -W.Z.size / 2,
    I = (i, j) => j * N + i,
    q = [];
  seen = seen || new Uint8Array(N * N);
  const p0 = [Math.round((sx - o) / st), Math.round((sz - o) / st)];
  q.push(p0);
  seen[I(...p0)] = 1;
  const L = [];
  while (q.length) {
    const [i, j] = q.pop(),
      x = o + i * st,
      z = o + j * st;
    L.push([x, z]);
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
        Z = o + v * st,
        p = { x, z, y: W.height(x, z) };
      if (!W.move(p, X - x, Z - z, 0.32) || hyp(p.x - X, p.z - Z) > 0.12) continue;
      seen[I(u, v)] = 1;
      q.push([u, v]);
    }
  }
  return {
    L,
    seen,
    N,
    o,
    st,
    /** en yakın varılan noktanın uzaklığı */
    d: (x, z, r) => {
      let b = 1e9;
      const c = Math.round((x - o) / st),
        d = Math.round((z - o) / st),
        R = Math.ceil(r / st) + 1;
      for (let j = d - R; j <= d + R; j++)
        for (let i = c - R; i <= c + R; i++) if (i >= 0 && j >= 0 && i < N && j < N && seen[I(i, j)]) b = Math.min(b, hyp(o + i * st - x, o + j * st - z));
      return b;
    },
  };
}
const dolu = id => {
  const Z = ZONES[id],
    st = STORY[id] || { npc: [] },
    L = [];
  for (const n of st.npc) {
    L.push([n.x, n.z, 2.6]);
    for (const g of n.gez || []) L.push([g[0], g[1], 1.6]);
  }
  for (const o of st.obj || []) L.push([o.x, o.z, (o.r || 2) + 1.5]);
  for (const g of st.gates || []) L.push([g.x, g.z, g.r + 3]);
  for (const c of PLACES[id]?.chest || []) L.push([c[0], c[1], 3]);
  for (const c of PLACES[id]?.bead || []) L.push([c[0], c[1], 1.4]);
  for (const e of Z.exits || []) L.push([e.x, e.z, e.r + 4]);
  for (const e of Object.values(Z.entry || {})) L.push([e.x, e.z, 3.5]);
  for (const k of Z.doors || []) L.push([k.x + k.nx * 1.5, k.z + k.nz * 1.5, 3.4]);
  if (Z.shrine) L.push([Z.shrine.x, Z.shrine.z, 4.4]);
  if (Z.tower) L.push([Z.tower.x, Z.tower.z, 6]);
  for (const k of Z.oyun || []) L.push([k.x, k.z, 5]);
  return L;
};
window.tara = (id, R = 3) => {
  const Z = ZONES[id],
    W = new World(id),
    e = Z.spawn || Object.values(Z.entry)[0],
    F = sel(W, e.x, e.z),
    D = dolu(id),
    bos = (x, z, r) => D.every(q => hyp(q[0] - x, q[1] - z) > q[2] + r);
  // varılamayan düz parçalar
  const say = F.seen.slice(),
    ada = [],
    N = F.N;
  for (let j = 4; j < N - 4; j += 2)
    for (let i = 4; i < N - 4; i += 2) {
      const x = F.o + i * F.st,
        z = F.o + j * F.st;
      if (say[j * N + i]) continue;
      if (Math.max(Math.abs(x), Math.abs(z)) > Z.size / 2 - 8) continue;
      if (!W.walkable(x, z, W.height(x, z)) || W.T.slope(x, z) > 0.6 || !W.free(x, z, 0.3)) continue;
      const g = sel(W, x, z, 0.5, say);
      if (g.L.length < 30) continue;
      let cx = 0,
        cz = 0;
      for (const [a, b] of g.L) {
        cx += a;
        cz += b;
      }
      cx /= g.L.length;
      cz /= g.L.length;
      let best = null;
      for (let k = 0; k < g.L.length; k += 2) {
        const d = F.d(g.L[k][0], g.L[k][1], 10);
        if (!best || d < best.d) best = { d, x: g.L[k][0], z: g.L[k][1] };
      }
      ada.push({
        n: g.L.length,
        c: [+cx.toFixed(1), +cz.toFixed(1)],
        y: +W.height(best.x, best.z).toFixed(1),
        d: +best.d.toFixed(1),
        k: [best.x, best.z],
        su: +W.depth((cx + best.x) / 2, (cz + best.z) / 2).toFixed(1),
      });
    }
  // geniş boş köşeler
  const r = rng(id.length * 91 + 7),
    C = F.L.filter(
      ([x, z]) => W.free(x, z, R - 0.4) && bos(x, z, R - 0.6) && W.T.pd(x, z) > R - 0.8 && W.T.slope(x, z) < 0.3 && (!Z.water || W.height(x, z) > Z.water.y + 0.2),
    ),
    yer = [];
  for (let i = 0; i < 14 && C.length; i++) {
    let b = null,
      bs = -1;
    for (let t = 0; t < 900; t++) {
      const c = C[(r() * C.length) | 0],
        d = Math.min(26, ...yer.map(f => hyp(f[0] - c[0], f[1] - c[1]))),
        dh = Math.max(...[0, 1, 2, 3, 4, 5].map(k => Math.abs(W.T.h(c[0] + Math.sin(k) * 2.4, c[1] + Math.cos(k) * 2.4) - W.T.h(c[0], c[1])))),
        s = d + Math.min(9, W.T.pd(c[0], c[1])) - dh * 6;
      if (s > bs) {
        bs = s;
        b = c;
      }
    }
    yer.push(b);
  }
  const out = {
    ada: ada.sort((a, b) => a.d - b.d).slice(0, 12),
    yer: yer.map(c => [c[0], c[1], +W.T.pd(c[0], c[1]).toFixed(1), +W.height(c[0], c[1]).toFixed(1)]),
    alan: F.L.length / 4,
  };
  W.dispose();
  return out;
};
/** su yüzeyi: kayık gezer mi, kıyıya yakın en uygun iskele */
window.su = id => {
  const Z = ZONES[id];
  if (!Z.water) return null;
  const W = new World(id),
    e = Z.spawn || Object.values(Z.entry)[0],
    F = sel(W, e.x, e.z),
    st = 1,
    N = Z.size,
    o = -N / 2,
    seen = new Uint8Array(N * N),
    ok = (x, z) => W.depth(x, z) > 0.45 && W.height(x, z) < Z.water.y + 0.1 && W.cols.every(c => hyp(c.x - x, c.z - z) > c.r + 0.7),
    L = [];
  for (let j = 3; j < N - 3; j++)
    for (let i = 3; i < N - 3; i++) {
      if (seen[j * N + i] || !ok(o + i, o + j)) continue;
      const q = [[i, j]],
        g = [];
      seen[j * N + i] = 1;
      while (q.length) {
        const [a, b] = q.pop();
        g.push([o + a, o + b]);
        for (const [u, v] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const c = a + u,
            d = b + v;
          if (c < 3 || d < 3 || c >= N - 3 || d >= N - 3 || seen[d * N + c] || !ok(o + c, o + d)) continue;
          seen[d * N + c] = 1;
          q.push([c, d]);
        }
      }
      if (g.length > 40) {
        const kiyi = g
          .map(p => [p[0], p[1], F.d(p[0], p[1], 3)])
          .filter(p => p[2] < 2.6)
          .slice(0, 400);
        const x = g.map(p => p[0]),
          z = g.map(p => p[1]);
        L.push({
          n: g.length,
          kutu: [Math.min(...x), Math.min(...z), Math.max(...x), Math.max(...z)],
          kiyi: kiyi.filter((_, i) => i % Math.ceil(kiyi.length / 14) === 0).map(p => [p[0], p[1], +p[2].toFixed(1)]),
        });
      }
    }
  const dk = [W.bridge, W.pier, ...W.decks].filter(Boolean).map(b => ({ x: b.x, z: b.z, L: b.L, w: b.w, y: b.y, ry: b.ry, ns: b.ns }));
  W.dispose();
  return { L, dk };
};
/** toplama yerleri: yürünür, boş, yola çok uzak olmayan, dağınık noktalar */
window.topla = (id, n = 44) => {
  const Z = ZONES[id],
    W = new World(id),
    e = Z.spawn || Object.values(Z.entry)[0],
    F = sel(W, e.x, e.z),
    D = [...dolu(id), ...(HUNER[id] || []).flatMap(([t, x, z, , o]) => [[x, z, 3.4, 1], ...(o.b ? [[o.b[0], o.b[1], 2.6, 1]] : [])])],
    r = rng(id.length * 57 + 3),
    C = F.L.filter(
      ([x, z]) =>
        W.free(x, z, 0.7) &&
        D.every(q => hyp(q[0] - x, q[1] - z) > (q[3] ? q[2] : Math.min(q[2], 3))) &&
        W.T.pd(x, z) > 0.4 &&
        (!Z.shrine || hyp(Z.shrine.x - x, Z.shrine.z - z) > 6) &&
        W.T.slope(x, z) < 0.55 &&
        (!Z.water || W.height(x, z) > Z.water.y + 0.05),
    ),
    out = [];
  for (let i = 0; i < n && C.length; i++) {
    let b = null,
      bs = -1;
    for (let t = 0; t < 260; t++) {
      const c = C[(r() * C.length) | 0],
        d = Math.min(30, ...out.map(f => hyp(f[0] - c[0], f[1] - c[1])));
      if (d > bs) {
        bs = d;
        b = c;
      }
    }
    // suya yakınlık ve ağaç dibi bilgisi: s kıyı, a ağaç dibi
    let s = 0;
    if (Z.water) for (let k = 0; k < 12 && !s; k++) if (W.depth(b[0] + Math.sin(k * 0.52) * 3, b[1] + Math.cos(k * 0.52) * 3) > 0.05) s = 1;
    const a = W.cols.some(c => c.r > 0.25 && c.r < 1.6 && hyp(c.x - b[0], c.z - b[1]) < c.r + 1.6) ? 2 : 0;
    out.push([b[0], b[1], s + a]);
  }
  W.dispose();
  return out;
};
window.sinama = (id, L) => {
  const Z = ZONES[id],
    W = new World(id),
    e = Z.spawn || Object.values(Z.entry)[0],
    F = sel(W, e.x, e.z);
  const out = L.map(([x, z, r]) => +F.d(x, z, r + 1).toFixed(2));
  W.dispose();
  return out;
};

import { KAYIKLAR, suGecer } from '../../src/game/kayik.js';
import { YER2 } from '../../src/data/yer2.js';
import { YUZER } from '../../src/data/suyer.js';
import '../../src/data/gorevler.js';
/** kayıkla varılan, birbirinden uzak su noktaları (yüzen armağanlar) */
window.suyer = (id, n = 16) => {
  const W = new World(id),
    N = W.Z.size,
    o = -N / 2,
    seen = new Uint8Array(N * N),
    q = [],
    L = [],
    g = W.Z.deniz ? [YER2[id].giris] : KAYIKLAR[id] || [];
  for (const k of g)
    for (let j = -3; j <= 3; j++)
      for (let i = -3; i <= 3; i++) {
        const a = Math.round(k[0] - o) + i,
          b = Math.round(k[1] - o) + j;
        if (hyp(i, j) < 2.6 && suGecer(W, o + a, o + b) && !seen[b * N + a]) {
          seen[b * N + a] = 1;
          q.push([a, b]);
        }
      }
  while (q.length) {
    const [a, b] = q.pop();
    L.push([o + a, o + b]);
    for (const [u, v] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const c = a + u,
        d = b + v;
      if (c < 4 || d < 4 || c >= N - 4 || d >= N - 4 || seen[d * N + c] || !suGecer(W, o + c, o + d)) continue;
      seen[d * N + c] = 1;
      q.push([c, d]);
    }
  }
  const r = rng(id.length * 31 + 5),
    C = L.filter(([x, z]) => suGecer(W, x, z, 1.2, 0.6) && g.every(k => hyp(k[0] - x, k[1] - z) > 5)),
    out = [];
  for (let i = 0; i < n && C.length; i++) {
    let b = null,
      bs = -1;
    for (let t = 0; t < 300; t++) {
      const c = C[(r() * C.length) | 0],
        d = Math.min(40, ...out.map(f => hyp(f[0] - c[0], f[1] - c[1])));
      if (d > bs) {
        bs = d;
        b = c;
      }
    }
    if (bs > 4) out.push(b);
  }
  W.dispose();
  return { alan: L.length, yer: out };
};
/** derinlik tablosu: denetim için */
window.derin = (id, x0, z0, x1, z1, st = 2) => {
  const W = new World(id),
    out = [];
  for (let z = z0; z <= z1; z += st)
    out.push(
      z +
        ': ' +
        Array.from({ length: Math.floor((x1 - x0) / st) + 1 }, (_, i) =>
          suGecer(W, x0 + i * st, z) ? '~' : W.walkable(x0 + i * st, z, W.height(x0 + i * st, z)) ? '.' : '#',
        ).join(''),
    );
  W.dispose();
  return out;
};

/** şamandıra turunun uzunluğu ve ardışık iki nokta arasında düz gidilemeyen parçalar */
window.tur = id => {
  const W = new World(id),
    L = YER2[id].tur,
    out = [];
  let u = 0;
  L.forEach((a, i) => {
    const b = L[(i + 1) % L.length],
      d = hyp(b[0] - a[0], b[1] - a[1]);
    u += d;
    let k = 0;
    for (let t = 0; t < d; t += 0.5) if (!suGecer(W, a[0] + ((b[0] - a[0]) * t) / d, a[1] + ((b[1] - a[1]) * t) / d)) k += 0.5;
    out.push([i, d | 0, k]);
  });
  W.dispose();
  return { u: u | 0, out: JSON.stringify(out) };
};
/** iki su noktası arasında düz gidilebilen en kısa ara durak */
window.arasu = (id, a, b) => {
  const W = new World(id),
    duz = (a, b) => {
      const d = hyp(b[0] - a[0], b[1] - a[1]);
      for (let t = 0; t <= d; t += 0.5) if (!suGecer(W, a[0] + ((b[0] - a[0]) * t) / d, a[1] + ((b[1] - a[1]) * t) / d, 1.3)) return false;
      return true;
    };
  let e = null;
  for (let x = Math.min(a[0], b[0]) - 24; x < Math.max(a[0], b[0]) + 24; x++)
    for (let z = Math.min(a[1], b[1]) - 24; z < Math.max(a[1], b[1]) + 24; z++) {
      const m = [x, z],
        s = hyp(x - a[0], z - a[1]) + hyp(x - b[0], z - b[1]);
      if ((!e || s < e.s) && suGecer(W, x, z, 1.3) && duz(a, m) && duz(m, b)) e = { x, z, s };
    }
  W.dispose();
  return e;
};
/** hüner engelleri için açıklıklar: [x, z, yola bakan yön, boş yarıçap, yola uzaklık] ve göl adacığı yerleri */
window.huneryer = (id, n = 9) => {
  const W = new World(id),
    Z = W.Z,
    g = [...dolu(id), ...(KAYIKLAR[id] || []).map(k => [k[0], k[1], 4]), ...(YUZER[id] || []).map(k => [k[0], k[1], 2])],
    e = Z.spawn || Object.values(Z.entry)[0],
    s = sel(W, e.x, e.z),
    r = rng(id.length * 97 + 3),
    yon = (x, z) => {
      let b = 1e9,
        a = 0;
      for (let i = 0; i < 24; i++) {
        const q = (i / 24) * 6.2832;
        let c = 0;
        for (const u of [3.6, 5, 7])
          c +=
            W.T.pd(x + Math.sin(q) * u, z + Math.cos(q) * u) +
            (W.free(x + Math.sin(q) * u, z + Math.cos(q) * u, 0.7) ? 0 : 5) +
            Math.max(0, W.T.slope(x + Math.sin(q) * u, z + Math.cos(q) * u) - 0.4) * 9;
        if (c < b) {
          b = c;
          a = q;
        }
      }
      return a;
    },
    duz = (x, z, R) => {
      let m = 9,
        M = -9;
      for (let i = 0; i < 12; i++) {
        const h = W.T.h(x + Math.sin(i * 0.524) * R, z + Math.cos(i * 0.524) * R);
        m = Math.min(m, h);
        M = Math.max(M, h);
      }
      return M - m;
    },
    C = s.L.filter(([x, z]) => {
      const p = W.T.pd(x, z);
      return (
        p > 3.6 &&
        p < 17 &&
        W.free(x, z, 3.1) &&
        duz(x, z, 2.8) < 1.3 &&
        (!Z.water || W.depth(x, z) < -0.25) &&
        g.every(q => hyp(q[0] - x, q[1] - z) > q[2] + 3) &&
        Math.abs(x) < Z.size / 2 - 9 &&
        Math.abs(z) < Z.size / 2 - 9
      );
    }),
    out = [];
  for (let i = 0; i < n && C.length; i++) {
    let b = null,
      bs = -1;
    for (let t = 0; t < 500; t++) {
      const c = C[(r() * C.length) | 0],
        d = Math.min(30, ...out.map(f => hyp(f[0] - c[0], f[1] - c[1]))) - W.T.pd(...c) * 0.4 - duz(...c, 2.8) * 4;
      if (d > bs) {
        bs = d;
        b = c;
      }
    }
    if (out.every(f => hyp(f[0] - b[0], f[1] - b[1]) > 13)) out.push([b[0], b[1], +yon(...b).toFixed(1), +W.T.pd(...b).toFixed(0)]);
  }
  // adacık: suda, kıyıdan 5-8 m; [x, z, kıyı x, kıyı z]
  const ada = [];
  if (Z.water && !Z.deniz)
    for (let x = -Z.size / 2 + 8; x < Z.size / 2 - 8; x += 1)
      for (let z = -Z.size / 2 + 8; z < Z.size / 2 - 8; z += 1) {
        if (W.depth(x, z) < 0.5) continue;
        let b = null;
        for (let i = 0; i < 24; i++) {
          const a = i * 0.2618;
          for (let d = 2; d < 9; d += 0.5) {
            const u = x + Math.sin(a) * d,
              v = z + Math.cos(a) * d;
            if (W.depth(u, v) < 0.35 && s.d(u, v, 1.5) < 0.6) {
              if (!b || d < b[2]) b = [u, v, d];
              break;
            }
          }
        }
        if (!b || b[2] < 4.2 || b[2] > 7.5) continue;
        if (W.free(x, z, 1.8) && g.every(q => hyp(q[0] - x, q[1] - z) > q[2] + 2) && g.every(q => hyp(q[0] - b[0], q[1] - b[1]) > q[2]))
          ada.push([x, z, +b[0].toFixed(1), +b[1].toFixed(1), b[2]]);
      }
  const ad2 = [];
  for (const a of ada.sort((p, q) => W.T.pd(p[2], p[3]) - W.T.pd(q[2], q[3]))) if (ad2.length < 3 && ad2.every(f => hyp(f[0] - a[0], f[1] - a[1]) > 14)) ad2.push(a);
  W.dispose();
  return { yer: out.map(q => q.join(',')).join(' '), ada: ad2.map(q => q.join(',')).join(' ') };
};
import { hunerKur } from '../../src/game/huner.js';
import { HUNER } from '../../src/data/huner.js';
/** hüner engelleri: önü erişilir mi, yürünür alanı daraltıyor mu, açılınca sandığa varılıyor mu */
window.hunerdenet = id => {
  const Z = ZONES[id],
    e = Z.spawn || Object.values(Z.entry)[0],
    out = [],
    kur = ev => {
      const W = new World(id),
        F = { W, zone: id, sandikKur() {}, hero: null };
      return [W, hunerKur(F, ev)];
    },
    W0 = new World(id),
    s0 = sel(W0, e.x, e.z);
  W0.dispose();
  const [W1, L1] = kur(0),
    s1 = sel(W1, e.x, e.z),
    [W2, L2] = kur(9),
    s2 = sel(W2, e.x, e.z),
    D = dolu(id),
    H = STORY[id] || { npc: [] };
  const yut = s0.L.length - s1.L.length;
  L1.forEach((q, i) => {
    const o = HUNER[id][i][4],
      a = L2[i],
      not = [];
    const N = q.t === 'basamak' ? [[q.kx, q.kz]] : q.G ? q.G.map(g => [g.x, g.z]) : q.t === 'kapi' ? [[q.gx, q.gz]] : [[q.ax, q.az]];
    for (const [x, z] of N) {
      const d = s1.d(x, z, 2.4);
      if (d > (q.t === 'golge' ? 0.8 : q.t === 'hortum' ? 1.4 : 1.6)) not.push('önü kapalı ' + d.toFixed(1));
    }
    if (q.kc?.length && s1.d(q.s.x, q.s.z, 1.4) < 1.2) not.push('kapalıyken içine girilebiliyor');
    if (a.s && q.t !== 'kule') {
      const d = s2.d(a.s.x, a.s.z, 2);
      if (d > 1.35) not.push('açılınca sandığa varılmıyor ' + d.toFixed(1));
    }
    if (q.t === 'basamak' && sel(W2, o.b[0], o.b[1]).L.length < 900) not.push('adacıktan dönülmüyor');
    if (q.K) for (const k of q.K) if (s2.d(k.x, k.z, 1.6) > 1.1) not.push('kandile varılmıyor');
    if (q.Q) for (const k of [1, 2]) if (s2.d(q.Q[k].x, q.Q[k].z, 1.6) > 1.1) not.push('aynaya varılmıyor');
    if (o.b && q.t === 'yazi' && s1.d(o.b[0], o.b[1], 1.5) > 0.7) not.push('kazı yerine varılmıyor');
    // yerleşmiş kişi ve nesnelerle çakışma
    const R = q.kc ? 3.2 : q.t === 'ayna' || q.t === 'kandil' ? 3 : 1.7;
    for (const [x, z] of [[q.x, q.z], ...(o.b && q.t !== 'basamak' ? [o.b] : [])])
      for (const n of [...H.npc, ...(H.obj || [])])
        if (hyp(n.x - x, n.z - z) < R + 0.6) not.push('çakışma ' + (n.who || n.tr || n.id) + ' ' + hyp(n.x - x, n.z - z).toFixed(1));
    if (not.length) out.push(q.id + ' ' + q.t + ' [' + q.x + ',' + q.z + ']: ' + not.join('; '));
  });
  W1.dispose();
  W2.dispose();
  return { n: L1.length, yutulan: yut, sorun: out };
};
import { TOPLA_YER } from '../../src/data/topla_yer.js';
import { kampYer, kampKac } from '../../src/game/ocak.js';
window.kamp = id => {
  const W = new World(id),
    k = kampYer(W, kampKac(W, STORY[id])),
    e = W.Z.spawn || Object.values(W.Z.entry)[0],
    d = k && sel(W, e.x, e.z).d(k.x, k.z, 3);
  W.dispose();
  return k ? [k.x, k.z, k.y, k.c, d].map(v => +v.toFixed(1)).join() + (W.Z.shrine ? ' taş ' + W.Z.shrine.x + ',' + W.Z.shrine.z : '') : 'YOK';
};
window.bosluk = (id, x, z, R = 5) => {
  const W = new World(id),
    D = dolu(id),
    o = [];
  for (let i = -R; i <= R; i += 0.7)
    for (let j = -R; j <= R; j += 0.7)
      if (W.free(x + i, z + j, 0.75) && D.every(q => hyp(q[0] - x - i, q[1] - z - j) > 2.2))
        o.push([(x + i).toFixed(1), (z + j).toFixed(1), W.T.pd(x + i, z + j).toFixed(1)].join());
  W.dispose();
  return o.join(' ');
};
window.pano = id => {
  const W = new World(id),
    s = W.Z.shrine || W.Z.spawn,
    k = kampYer(W, kampKac(W, STORY[id])),
    D = dolu(id),
    e = W.Z.spawn || Object.values(W.Z.entry)[0],
    y = sel(W, e.x, e.z);
  let b = null;
  for (let d = 5; d < 19; d += 0.8)
    for (let i = 0; i < 40; i++) {
      const a = i * 0.157,
        x = s.x + Math.sin(a) * d,
        z = s.z + Math.cos(a) * d,
        p = W.T.pd(x, z);
      if (p < 0.5 || p > 2.4 || !W.free(x, z, 1.5) || W.T.slope(x, z) > 0.3 || (W.Z.water && W.T.h(x, z) < W.Z.water.y + 0.3)) continue;
      if (k && hyp(k.x - x, k.z - z) < 4) continue;
      if (D.some(q => hyp(q[0] - x, q[1] - z) < 3) || (HUNER[id] || []).some(q => hyp(q[1] - x, q[2] - z) < 4)) continue;
      if ((TOPLA_YER[id] || []).some(q => hyp(q[0] - x, q[1] - z) < 1.8) || y.d(x, z, 2.2) > 3) continue;
      // yüzü yola baksın
      let ry = 0,
        m = 9;
      for (let j = 0; j < 24; j++) {
        const v = W.T.pd(x + Math.sin(j * 0.2618) * 1.6, z + Math.cos(j * 0.2618) * 1.6) + (Math.abs(Math.sin(j * 0.1309)) > 0.8 ? 0.7 : 0);
        if (v < m) {
          m = v;
          ry = j * 0.2618;
        }
      }
      const c = d + Math.abs(p - 1) * 2 + (Math.cos(ry) < 0.2 ? 5 : 0);
      if (!b || c < b.c) b = { x, z, ry, c };
    }
  W.dispose();
  return b ? [b.x, b.z, b.ry, b.c].map(v => +v.toFixed(2)) : null;
};
window.suengel = (id, L) => {
  const W = new World(id),
    o = L.map(([x, z]) => ({
      x,
      z,
      ok: suGecer(W, x, z),
      der: +W.depth(x, z).toFixed(2),
      h: +W.height(x, z).toFixed(2),
      wy: W.Z.water.y,
      c: W.cols.filter(c => hyp(c.x - x, c.z - z) < c.r + 4).map(c => [c.x, c.z, c.r].map(v => +v.toFixed(1)).join()),
    }));
  W.dispose();
  return o;
};
/** açık deniz yarışı: şamandıralar arasında kapalı ayaklar için en az sayıda ara halka bulur → { ayak: [[x, z], …] } */
window.turayak = id => {
  const W = new World(id),
    T = YER2[id].tur,
    h = 1.5,
    n = 121,
    X = i => (i - 60) * h,
    A = new Uint8Array(n * n),
    out = {};
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) A[j * n + i] = suGecer(W, X(i), X(j), 2.3) ? 1 : 0;
  const duz = (a, b, r = 1.9) => {
    const L = hyp(b[0] - a[0], b[1] - a[1]);
    for (let d = 0; d < L; d += 0.6) if (!suGecer(W, a[0] + ((b[0] - a[0]) * d) / L, a[1] + ((b[1] - a[1]) * d) / L, d < 3 || L - d < 3 ? 1.1 : r)) return false;
    return true;
  };
  T.forEach((a, t) => {
    const b = T[(t + 1) % T.length];
    if (duz(a, b)) return;
    // Dijkstra
    const D = new Float32Array(n * n).fill(1e9),
      P = new Int32Array(n * n).fill(-1),
      ix = q => Math.round(q[1] / h + 60) * n + Math.round(q[0] / h + 60),
      s = ix(a),
      e = ix(b),
      Q = [s],
      K = new Uint8Array(n * n);
    D[s] = 0;
    while (Q.length) {
      let m = 0;
      for (let q = 1; q < Q.length; q++) if (D[Q[q]] < D[Q[m]]) m = q;
      const c = Q.splice(m, 1)[0];
      if (K[c]) continue;
      K[c] = 1;
      if (c === e) break;
      for (let dj = -1; dj < 2; dj++)
        for (let di = -1; di < 2; di++) {
          const i = (c % n) + di,
            j = ((c / n) | 0) + dj,
            k = j * n + i;
          if ((!di && !dj) || i < 0 || j < 0 || i >= n || j >= n || (!A[k] && hyp(X(i) - b[0], X(j) - b[1]) > 3 && hyp(X(i) - a[0], X(j) - a[1]) > 3)) continue;
          const d = D[c] + hyp(di, dj);
          if (d < D[k]) {
            D[k] = d;
            P[k] = c;
            Q.push(k);
          }
        }
    }
    const yol = [];
    for (let c = e; c >= 0; c = P[c]) yol.unshift([X(c % n), X((c / n) | 0)]);
    const o = [];
    let p = a;
    for (let g = 0; g < 6 && !duz(p, b); g++) {
      let k = yol.length - 1;
      while (k > 0 && !(hyp(yol[k][0] - p[0], yol[k][1] - p[1]) > 4 && duz(p, yol[k]))) k--;
      if (!k) break;
      o.push((p = yol[k]));
      yol.splice(0, k);
    }
    out[t] = o;
  });
  W.dispose();
  return out;
};
