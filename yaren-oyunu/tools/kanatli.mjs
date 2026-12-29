// Kuş gövdeleri: her kuşun kendi duruşu. L bacak, g gövde (en, boy, uzunluk), eg göğsün kalkışı (derece), b başın yeri (yukarı, ileri), nr boyun, hr baş, hs baş biçimi
import { sub, govde, petal, mir, wing, S, C, PI } from './tur.mjs';
import { v } from './sdf.mjs';
export const DURUS_KUS = {
  badik: { L: 0.13, g: [0.175, 0.155, 0.24], eg: 8, b: [0.33, 0.15], nr: 0.095, hr: 0.175, hs: [1, 0.95, 1.08], kuy: 1 },
  martinaz: { L: 0.17, g: [0.15, 0.14, 0.25], eg: 6, b: [0.29, 0.2], nr: 0.085, hr: 0.145, hs: [0.95, 0.92, 1.14], kL: 1.35 },
  capkinay: { L: 0.07, g: [0.145, 0.165, 0.175], eg: 34, b: [0.27, 0.1], nr: 0.14, hr: 0.185, hs: [0.92, 0.86, 1.18] },
  alcik: { L: 0.3, g: [0.145, 0.135, 0.2], eg: 12, b: [0.44, 0.17], nr: 0.05, hr: 0.12, hs: [0.95, 0.95, 1.1], ab: 0.017 },
  cikcik: { L: 0.09, g: [0.165, 0.16, 0.205], eg: 24, b: [0.23, 0.12], nr: 0.13, hr: 0.16, hs: [1, 0.92, 1.02] },
  cikbey: { L: 0.11, g: [0.16, 0.16, 0.22], eg: 30, b: [0.29, 0.14], nr: 0.12, hr: 0.15, hs: [1, 0.9, 1.04] },
  civcan: { L: 0.12, g: [0.17, 0.165, 0.185], eg: 14, b: [0.29, 0.08], nr: 0.13, hr: 0.185, hs: [1, 0.98, 0.98] },
  puhucuk: { L: 0.06, g: [0.2, 0.24, 0.185], eg: 0, b: [0.3, 0.035], nr: 0.19, hr: 0.225, hs: [1.14, 0.9, 0.9], lz: 0.04, dik: 1 },
  puhubilge: { L: 0.07, g: [0.2, 0.26, 0.19], eg: 0, b: [0.33, 0.035], nr: 0.18, hr: 0.21, hs: [1.14, 0.9, 0.9], lz: 0.04, dik: 1 },
  kartalik: { L: 0.13, g: [0.19, 0.215, 0.19], eg: 14, b: [0.33, 0.09], nr: 0.12, hr: 0.16, hs: [1, 0.84, 1.16], dik: 1, kL: 1.4 },
  taklacik: { L: 0.11, g: [0.165, 0.16, 0.235], eg: 26, b: [0.33, 0.17], nr: 0.08, hr: 0.115, hs: [0.95, 0.95, 1.08], gog: 1.12, kL: 1.2 },
  kelaynik: { L: 0.24, g: [0.135, 0.13, 0.215], eg: 10, b: [0.36, 0.17], nr: 0.045, hr: 0.11, hs: [0.88, 0.88, 1.2], ab: 0.017, kL: 1.2 },
  gakgak: { L: 0.15, g: [0.14, 0.135, 0.255], eg: 22, b: [0.28, 0.2], nr: 0.095, hr: 0.135, hs: [0.92, 0.88, 1.2], kL: 1.35 },
  keklin: { L: 0.1, g: [0.195, 0.175, 0.235], eg: 16, b: [0.3, 0.16], nr: 0.085, hr: 0.12, hs: [0.95, 0.95, 1.06] },
  nurcuk: { L: 0.07, g: [0.175, 0.17, 0.2], eg: 16, b: [0.25, 0.08], nr: 0.14, hr: 0.165, hs: [1.02, 0.94, 0.98] },
  huthut: { L: 0.14, g: [0.13, 0.13, 0.215], eg: 26, b: [0.31, 0.16], nr: 0.065, hr: 0.12, hs: [0.9, 0.9, 1.14], kL: 1.2 },
  leylim: { L: 0.32, g: [0.145, 0.135, 0.205], eg: 14, b: [0.44, 0.17], nr: 0.055, hr: 0.125, hs: [0.95, 0.95, 1.1], ab: 0.017, kL: 1.15 },
  kargabey: { hs: [0.92, 0.88, 1.2], bas: 0.86 }, kartalhan: { hs: [1, 0.84, 1.18], bas: 0.9 }, martireis: { hs: [0.94, 0.92, 1.14], bas: 0.86 }, badisah: { hs: [0.92, 0.94, 1.14], bas: 0.9 },
  posthan: { hs: [0.95, 0.95, 1.08], bas: 0.8 }, kelayhan: { hs: [0.88, 0.88, 1.2], bas: 0.82 }, horozan: { hs: [0.92, 0.95, 1.06], bas: 0.84 }, kabarik: { hs: [0.88, 0.95, 1.08], bas: 0.74 },
  cikan: { hs: [1, 0.9, 1.06], bas: 0.9 }, karskaz: { hs: [0.9, 0.9, 1.16], bas: 0.9 }, tavusnaz: { hs: [0.92, 0.92, 1.1], bas: 0.84 }, allituna: { hs: [0.9, 0.92, 1.16], bas: 0.9 }, nurkanat: { hs: [0.96, 0.94, 1.06], bas: 0.88 },
};
/** st 0: yavru; 1+: boyunlu yetişkin. bac, boyun, kan: kapali/acik/yok */
export function kus(m, o) {
  const q = o.q || 1, st = o.st || 0, W = o.c, A = o.a || '#ff9a3d', K = DURUS_KUS[m.name] || {}, hs = K.hs || [1, 0.97, 1.03];
  let h, kuy, Y, kb, bo, gogus, gb;
  govde(m);
  m.cur.cell = o.cell || 0.026 * Math.max(1, q * 0.9);
  const legs = (y0, lw, z, d, ab) =>
    mir((s, n) => {
      const x = s * lw;
      m.bone('leg' + n, 'hips', [x, y0, z]).bone('leg' + n + '2', 'leg' + n, [x, y0 * 0.5, z - d]);
      if (st || K.L > 0.1) m.cap('leg' + n, [x, y0 + 0.03 * q, z], [x, y0 * 0.74, z - d * 0.5], (st ? 0.062 : 0.05) * q, 0.034 * q * (ab ? 0.7 : 1), o.but || W, { k: 0.05 });
      sub(m, 'ayak', 0.016, () => {
        const r = (ab || o.ab || 0.022) * q;
        m.cap('leg' + n, [x, y0 * (st ? 0.8 : 1), z - d * 0.4], [x, y0 * 0.5, z - d], r, r * 1.05, A).cap('leg' + n + '2', [x, y0 * 0.5, z - d], [x, 0.02, z], r, r * 0.9, A);
        if (o.perde) petal(m, 'leg' + n + '2', [x, 0.022, z - 0.01], [0, 0, 1], 0.15 * q, 0.15 * q, 0.2, A, { k: 0.01, w0: 0.3 });
        for (const a of o.perde ? [-0.6, 0, 0.6] : [-0.6, 0, 0.6, PI]) m.cap('leg' + n + '2', [x, 0.018, z], [x + S(a) * 0.08 * q, 0.013, z + C(a) * (a === PI ? 0.05 : 0.095) * q], r * 0.85, r * 0.6, A, { k: 0.012 });
      });
    });
  if (!st) {
    const D = { L: 0.18, g: [0.2, 0.19, 0.21], eg: 0, b: [0.33, 0.06], nr: 0.12, hr: 0.215, ...K }, [gx, gy, gz] = D.g.map(x => x * q), L = D.L * q, e = (D.eg * PI) / 180, hr = D.hr * q;
    Y = L + gy * 0.86;
    const hp = [0, Y + D.b[0] * q, D.b[1] * q], go = [0, Y + S(e) * gz * 0.5 + (D.dik ? gy * 0.3 : 0), C(e) * gz * 0.42 * (D.dik ? 0.3 : 1)], gr = D.gog || 1;
    m.bone('hips', 'root', [0, Y - gy * 0.2, -gz * 0.2]).bone('chest', 'hips', [0, Y + gy * 0.1, gz * 0.2]).bone('neck', 'chest', v.lerp(go, hp, 0.35)).bone('head', 'neck', v.lerp(go, hp, 0.72));
    m.ball('hips', [0, Y, -0.02 * q], [gx, gy, gz], W, { k: 0.09, rot: [-D.eg, 0, 0] }).ball('chest', go, [gx * 0.96 * gr, gy * 0.92 * gr, gz * 0.62 * gr], o.gc || W, { k: 0.09, cs: 0.04 });
    m.cap('neck', v.lerp(go, hp, 0.2), v.lerp(go, hp, 0.85), Math.max(D.nr * 1.35, 0.06) * q, D.nr * q, o.nc || o.hc || W, { k: 0.07, cs: 0.03 });
    const r = [hr * hs[0], hr * hs[1], hr * hs[2]];
    m.ball('head', hp, r, o.hc || W, { k: 0.05 });
    h = { p: hp, r, b: 'head' };
    bo = { p: v.lerp(go, hp, 0.52), r: D.nr * q * 1.3 };
    gogus = [0, go[1], go[2] + gz * 0.62 * gr];
    gb = { p: go, r: [gx * 0.96 * gr, gy * 0.92 * gr, gz * 0.62 * gr] };
    legs(L + gy * 0.12, gx * 0.48, D.lz ?? 0.0, D.L > 0.2 ? 0.03 * q : 0, D.ab);
    kuy = [0, Y - S(e) * gz * 0.8, -C(e) * gz * 0.92];
    if (o.b) m.paint('ball', [[0, Y - gy * 0.25, gz * (D.dik ? 0.9 : 0.8)], [gx * 0.78, gy * 0.95, gz * 0.62]], o.b, { soft: 0.02 });
    kb = { p: [gx * 0.88, Y + gy * (D.dik ? 0.5 : 0.32) + S(e) * gz * 0.2, gz * (D.dik ? 0.1 : 0.3)], d: D.dik ? [0.12, -1, -0.32] : [0.14, -0.16 - S(e) * 0.8, -1], L: gz * 1.35 * (D.kL || 1) };
  } else {
    const lg = (o.bac || 1) * 0.4 * q, nk = (o.boyun || 1) * 0.22 * q, w = o.en || 1;
    Y = lg + 0.1 * q;
    const c0 = [0, Y + 0.06 * q, 0.1 * q], hr = 0.165 * q * (o.bas || 1) * (K.bas || 1), n1 = [0, Y + 0.1 * q + nk, 0.17 * q], hp = [0, n1[1] + hr * 0.75, 0.2 * q], nr = (o.nr || 0.1) * q * (K.bas ? 0.94 : 1);
    m.bone('hips', 'root', [0, Y, -0.05 * q]).bone('chest', 'hips', [0, Y + 0.04 * q, 0.06 * q]).bone('neck', 'chest', [0, Y + 0.15 * q, 0.14 * q]).bone('neck2', 'neck', v.lerp([0, Y + 0.15 * q, 0.14 * q], n1, 0.5)).bone('head', 'neck2', v.lerp(n1, hp, 0.3));
    m.ball('hips', [0, Y, -0.1 * q], [0.17 * q * w, 0.165 * q * w, 0.24 * q], W, { k: 0.1 }).ball('chest', c0, [0.175 * q * w, 0.185 * q * w, 0.175 * q], o.gc || W, { k: 0.1, cs: 0.04 });
    m.cap('neck', v.add(c0, [0, 0.06 * q, 0.03 * q]), v.lerp(c0, n1, 0.6), nr * 1.35, nr, o.nc || W, { k: 0.08, cs: 0.03 }).cap('neck2', v.lerp(c0, n1, 0.6), n1, nr, nr * 0.95, o.nc || W, { k: 0.05 });
    const r = [hr * hs[0], hr * hs[1], hr * hs[2]];
    m.ball('head', hp, r, o.hc || W, { k: 0.06 });
    h = { p: hp, r, b: 'head' };
    bo = { p: [0, Y + 0.2 * q, 0.165 * q], r: nr * 1.2 };
    gogus = [0, c0[1], c0[2] + 0.175 * q];
    gb = { p: c0, r: [0.175 * q * w, 0.185 * q * w, 0.175 * q] };
    legs(lg, 0.085 * q * w, -0.04 * q, 0.03 * q);
    kuy = [0, Y + 0.03 * q, -0.29 * q];
    if (o.b) m.paint('ball', [[0, Y - 0.02 * q, 0.15 * q], [0.14 * q * w, 0.2 * q, 0.16 * q]], o.b, { soft: 0.025 });
    kb = { p: [0.165 * q * w, Y + 0.1 * q, 0.06 * q], d: [0.18, -0.28, -1], L: 0.36 * q };
  }
  const kc = o.kc || W, ku = o.ku || kc;
  if (o.kan === 'acik') sub(m, 'kanat', 0.022, () => mir((s, n) => wing(m, s, n, [s * 0.13 * q * (o.en || 1), Y + (st ? 0.15 : 0.1) * q, 0.06 * q], (o.kL || 0.58) * q, kc, ku, { dir: [s * 0.8, o.ky ?? 0.55, -0.4], N: 8, fw: 0.13 * q, fl: 0.62, t: q })));
  else if (o.kan !== 'yok')
    mir((s, n) => {
      const b = [s * kb.p[0], kb.p[1], kb.p[2]];
      m.bone('wing' + n, 'chest', b);
      sub(m, 'kanat', 0.02, () => {
        // omuz tüyü, sonra üst üste uçuş tüyleri
        for (let i = 0; i < 5; i++) petal(m, 'wing' + n, v.add(b, [0, -i * 0.022 * q, -i * 0.022 * q]), [s * kb.d[0], kb.d[1] - i * 0.13, kb.d[2]], kb.L * (1 - i * 0.09) * (o.kL || 1), 0.115 * q, 0.3, kc, { cf: t => (t > (o.kq ?? 0.5) ? ku : o.km && t > 0.25 ? o.km : kc), cs: 0.01, k: 0.015 });
        if (!st) petal(m, 'wing' + n, v.add(b, [s * 0.012 * q, 0.012 * q, 0.02 * q]), [s * kb.d[0], kb.d[1] - 0.1, kb.d[2]], kb.L * 0.5, 0.13 * q, 0.34, kc, { cs: 0.01, k: 0.015 });
      });
    });
  m.meta.plan = 'bird';
  return { h, Y, q, kuy, st, gov: { p: [0, Y, -0.05 * q], r: [0.19 * q, 0.19 * q, 0.26 * q] }, bo, gogus, gb };
}
