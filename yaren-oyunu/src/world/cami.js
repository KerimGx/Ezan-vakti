// Büyük camiler: klasik kubbeli, Selçuklu külahlı ve ahşap üsluplar; şadırvan, avlu, mahya (tümü özgün, kodla üretilir)
import { Geo, rng, col, mixc, lerp, ss, renkYuzey } from './kit.js';
import { memo } from './props.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  G = () => new Geo();
/** n0'dan sonraki köşelere gece ışığı verir (gündüz kapalı) */
export const gece = (g, n0, v = 1) => {
  for (let i = n0; i < g.nv; i++) g.a[i * 4 + 3] = v;
  return g;
};
/** sivri kemer dış çizgisi: sağ alttan tepeye, oradan sol alta */
const kemerEgri = (w, h, n = 6, e = 0.3) => {
  const r = w / 2,
    R = r * (1 + e),
    hs = h - r * Math.sqrt(1 + 2 * e),
    am = Math.acos(e / (1 + e)),
    P = [];
  for (let i = 0; i <= n; i++) {
    const a = (am * i) / n;
    P.push([-r * e + R * C(a), hs + R * S(a)]);
  }
  P[n][0] = 0;
  return [
    ...P,
    ...P.slice(0, n)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
};
export const sivri = (w, h, n = 5) => [[-w / 2, 0], [w / 2, 0], ...kemerEgri(w, h, n)];
/** duvara yapışık sivri kemerli pencere */
export const pencere = (g, x, y, z, ry, w, h, o = {}) => {
  const q = G(),
    A = (ww, hh, dz, dy, c, oo) =>
      q.face(
        sivri(ww, hh).map(([a, b]) => [a, b + dy, dz]),
        c,
        oo,
      );
  A(w + 0.26, h + 0.22, 0.03, -0.09, o.cer || '#d9cfbf');
  const n0 = q.nv;
  if (o.renk) {
    const P = sivri(w, h, 5),
      m = h * 0.5;
    const cs = o.renk;
    q.face(
      [
        [-w / 2, 0, 0.06],
        [w / 2, 0, 0.06],
        [w / 2, m, 0.06],
        [-w / 2, m, 0.06],
      ],
      cs[0],
      { em: 0.25 },
    );
    const U = P.filter(p => p[1] > m - 0.01);
    q.face([[-w / 2, m, 0.06], [w / 2, m, 0.06], ...U.map(p => [p[0], p[1], 0.06])], cs[1 % cs.length], { em: 0.25 });
    for (let i = 0; i < 3; i++)
      q.face(
        [
          [0, m - 0.24 + i * 0.22, 0.07],
          [0.12, m - 0.12 + i * 0.22, 0.07],
          [0, m + i * 0.22, 0.07],
          [-0.12, m - 0.12 + i * 0.22, 0.07],
        ],
        cs[2 % cs.length],
        { em: 0.4 },
      );
  } else A(w, h, 0.06, 0, o.cam || '#6f8fb0', { em: 0.16, gl: 0.5 });
  gece(q, n0, 0.95);
  if (o.kafes !== 0) {
    const c = o.kafesC || '#e9e2d2';
    q.box(0, 0, 0.075, 0.05, h * 0.96, 0.03, c);
    for (let i = 1; i < 4; i++) q.box(0, h * i * 0.2, 0.075, w * 0.96, 0.04, 0.03, c);
  }
  q.box(0, -0.16, 0.07, w + 0.34, 0.1, 0.16, o.cer || '#d9cfbf');
  g.add(q, { x, y, z, ry });
};
/** kurşun ya da çinili kubbe: damarlı, kasnak bilezikli */
export const kubbe = (g, x, y, z, R, H, c, o = {}) => {
  const sg = o.seg || 28,
    P = [
      [R * 1.05, 0],
      [R * 1.05, R * 0.05],
      [R, R * 0.07],
    ],
    N = o.rows || 9;
  for (let i = 0; i <= N; i++) {
    const t = ((i / N) * PI) / 2,
      k = o.sis ? 1 + o.sis * S(t * 2) : 1;
    P.push([Math.max(0.001, R * C(t) * k), R * 0.07 + H * Math.pow(S(t), o.us || 1)]);
  }
  const b = g.nv;
  g.lathe(P, sg, c, { x, y, z, gl: o.gl ?? 0.35, em: o.em || 0, aof: q => (q < 0.02 ? 0.75 : 1) });
  const k2 = col(o.c2 || mixc(c, '#3a3350', 0.16)),
    L = sg + 1;
  for (let i = b; i < g.nv; i++) {
    const k = (i - b) % L,
      j = ((i - b) / L) | 0;
    if (j < 3) {
      const e = col(o.bilezik || mixc(c, '#ffffff', 0.3));
      for (let q = 0; q < 3; q++) g.c[i * 4 + q] = e[q];
    } else if (k % 2 && !o.duz) for (let q = 0; q < 3; q++) g.c[i * 4 + q] = k2[q];
  }
  return y + R * 0.07 + H;
};
/** hilalli alem */
export const alem = (g, x, y, z, s = 1, c = '#f5c542', ry = 0) => {
  const q = G();
  q.lathe(
    [
      [0.05, 0],
      [0.05, 0.12],
      [0.15, 0.22],
      [0.16, 0.3],
      [0.05, 0.42],
      [0.045, 0.5],
      [0.1, 0.57],
      [0.1, 0.63],
      [0.035, 0.72],
      [0.03, 0.98],
    ],
    10,
    c,
    { gl: 0.9 },
  );
  const n = 14,
    r = 0.27,
    cy = 1.24,
    P = [],
    I = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      a = 0.5 + t * (2 * PI - 1),
      w = 1 - 0.42 * S(PI * t);
    P.push([r * S(a), cy + r * C(a)]);
    I.push([r * w * S(a), cy + 0.05 + r * w * C(a) - 0.05]);
  }
  for (let i = 0; i < n; i++) {
    const f = z => [
        [...P[i], z],
        [...P[i + 1], z],
        [...I[i + 1], z],
        [...I[i], z],
      ],
      o = { gl: 0.8 },
      A = f(0.035),
      B = f(-0.035);
    q.face([...A].reverse(), c, o);
    q.face(B, c, o);
    q.face([A[0], A[1], B[1], B[0]], c, o);
    q.face([A[3], B[3], B[2], A[2]], c, o);
  }
  g.add(q, { x, y, z, s, ry });
};
/** kemer dizisi: n göz, göz genişliği b, üzengi ve üst kot; kemer taşları iki renkli */
export const revak = (g, n, b, hu, hT, th, c, c1, c2, o = {}) => {
  const kal = o.kal || 0.5,
    w = b - kal,
    hK = hu + (w / 2) * Math.sqrt(1.6),
    E = kemerEgri(w, hK, 6),
    X0 = (-n * b) / 2,
    eski = g.renk;
  g.renk = new Map([...(eski || []), ...renkYuzey({ mermer: [c1, c2] })]); // kemer taşları hangi renkte olursa olsun taştır
  for (let i = 0; i < n; i++) {
    const X = X0 + (i + 0.5) * b;
    for (const s of [1, -1]) {
      const zz = (s * th) / 2,
        F = (p, cc) => g.face(s > 0 ? p : [...p].reverse(), cc);
      F(
        [
          [X + w / 2, hu, zz],
          [X + b / 2, hu, zz],
          [X + b / 2, hT, zz],
          [X + w / 2, hT, zz],
        ],
        c,
      );
      F(
        [
          [X - b / 2, hu, zz],
          [X - w / 2, hu, zz],
          [X - w / 2, hT, zz],
          [X - b / 2, hT, zz],
        ],
        c,
      );
      for (let k = 0; k < E.length - 1; k++) {
        const p = E[k],
          q = E[k + 1];
        F(
          [
            [X + p[0], hT, zz],
            [X + q[0], hT, zz],
            [X + q[0], q[1], zz],
            [X + p[0], p[1], zz],
          ],
          c,
        );
        const m = u => {
            const d = Math.hypot(u[0], u[1] - hu) || 1;
            return [X + u[0] + (u[0] / d) * 0.26, u[1] + (Math.max(0.0, u[1] - hu) / d) * 0.3];
          },
          P = m(p),
          Q = m(q),
          z2 = zz + s * 0.03;
        F(
          [
            [X + p[0], p[1], z2],
            [P[0], P[1], z2],
            [Q[0], Q[1], z2],
            [X + q[0], q[1], z2],
          ],
          k % 2 ? c1 : c2,
        );
      }
    }
    for (let k = 0; k < E.length - 1; k++) {
      const p = E[k],
        q = E[k + 1];
      g.face(
        [
          [X + p[0], p[1], -th / 2],
          [X + p[0], p[1], th / 2],
          [X + q[0], q[1], th / 2],
          [X + q[0], q[1], -th / 2],
        ],
        k % 2 ? c1 : c2,
        { ao: [0.85, 0.85, 0.8, 0.8] },
      );
    }
  }
  g.renk = eski;
};
/** mermer sütun: kaide, gövde, mukarnas başlık */
export const sutun = (g, x, z, h, r = 0.2, c = '#efe8dc', c2 = '#d9cdb8') => {
  g.box(x, 0, z, r * 3, 0.16, r * 3, c2);
  g.lathe(
    [
      [r * 1.3, 0.16],
      [r * 1.35, 0.24],
      [r, 0.32],
      [r * 0.9, h - 0.5],
      [r * 0.95, h - 0.46],
      [r * 1.05, h - 0.4],
      [r * 1.35, h - 0.22],
      [r * 1.7, h - 0.12],
    ],
    12,
    c,
    { x, z, aof: y => 0.75 + Math.min(0.25, y * 0.3) },
  );
  g.box(x, h - 0.13, z, r * 3.6, 0.14, r * 3.6, c2);
};
/** minare: kürsü, pabuç, gövde, şerefe(ler), petek, külah, alem */
export function minare(g, x, z, o = {}) {
  const { H = 20, r = 0.72, c = '#f3ebdb', c2 = '#d9ccb4', kul = '#8494a2', ser = 1, al = '#f5c542', bant, sg = 14, kare = 1, em = 0 } = o,
    q = G();
  if (kare) {
    q.box(0, 0, 0, r * 3, 0.5, r * 3, c2);
    q.box(0, 0.5, 0, r * 2.7, 4.2, r * 2.7, c);
    q.box(0, 4.55, 0, r * 2.95, 0.22, r * 2.95, c2);
    for (const a of [0, PI / 2, PI, -PI / 2]) {
      const f = sivri(r * 1.3, 2.5).map(([u, v]) => [u, v + 1.2, r * 1.36]);
      const e = G();
      e.face(f, c2);
      e.face(
        sivri(r * 1.0, 2.2).map(([u, v]) => [u, v + 1.3, r * 1.375]),
        mixc(c, c2, 0.35),
      );
      q.add(e, { ry: a });
    }
    q.lathe(
      [
        [r * 1.9, 4.75],
        [r * 1.02, 6.2],
      ],
      8,
      c,
      { flat: 1, a0: PI / 8 },
    );
  } else
    q.lathe(
      [
        [r * 1.7, 0],
        [r * 1.6, 0.6],
        [r * 1.02, 1.4],
      ],
      8,
      c2,
      { flat: 1, a0: PI / 8 },
    );
  const y0 = kare ? 6.2 : 1.4,
    yS = ser === 2 ? [H * 0.5, H * 0.7] : [H * 0.66];
  q.lathe(
    [
      [r * 1.12, y0],
      [r * 1.12, y0 + 0.22],
    ],
    sg,
    c2,
  );
  let y = y0,
    rr = r;
  yS.forEach((s, k) => {
    const r1 = rr * 0.93,
      bn = bant ? 9 : 1,
      cf = bant ? j => (j % 2 ? bant[(j >> 1) % bant.length] : c) : null;
    const pr = Array.from({ length: bn + 1 }, (_, i) => [lerp(rr, r1, i / bn), lerp(y, s, i / bn)]);
    q.lathe(pr, sg, c, { flat: 1, em, ...(cf ? { cf } : {}) }); // mukarnas
    for (let i = 0; i < 4; i++)
      q.lathe(
        [
          [r1 + 0.02 + i * 0.1, s - 0.52 + i * 0.13],
          [r1 + 0.13 + i * 0.1, s - 0.4 + i * 0.13],
        ],
        sg,
        i % 2 ? c2 : c,
        { flat: 1 },
      );
    const R = r1 + 0.52;
    q.cyl(0, s, 0, R, R, 0.12, sg, c2);
    q.lathe(
      [
        [R, s + 0.12],
        [R, s + 0.72],
        [R - 0.07, s + 0.74],
        [R - 0.08, s + 0.12],
      ],
      sg,
      c,
      { flat: 1 },
    );
    for (let i = 0; i < sg; i++) {
      const a = ((i + 0.5) / sg) * 2 * PI;
      q.box(S(a) * (R + 0.005), s + 0.22, C(a) * (R + 0.005), 0.2, 0.34, 0.03, c2, { ry: a });
    }
    const n0 = q.nv;
    for (let i = 0; i < sg; i++) {
      const a = (i / sg) * 2 * PI;
      q.blob(S(a) * (R + 0.06), s + 0.82, C(a) * (R + 0.06), 0.085, '#ffe08a', { em: 0.3, seg: 6, rows: 4, am: 0 });
    }
    gece(q, n0);
    q.box(0, s + 0.12, r1 * 0.9, 0.42, 0.95, 0.2, '#5a4436');
    y = s + 0.12;
    rr = r1 * 0.9;
  });
  const yT = H - 3.1;
  q.lathe(
    [
      [rr, y],
      [rr * 0.94, yT],
    ],
    sg,
    c,
    { flat: 1, em },
  );
  q.lathe(
    [
      [rr * 1.02, yT - 0.1],
      [rr * 1.25, yT],
      [rr * 1.25, yT + 0.12],
    ],
    sg,
    c2,
    { flat: 1 },
  );
  q.lathe(
    [
      [rr * 1.3, yT + 0.1],
      [rr * 1.18, yT + 0.35],
      [rr * 0.62, yT + 1.7],
      [0.05, H],
    ],
    sg,
    kul,
    { gl: 0.35, em: o.kem || 0 },
  );
  alem(q, 0, H - 0.05, 0, 1.05, al);
  g.add(q, { x, z, y: o.y || 0 });
  return yS.map(s => s + 1.6);
}
/** çift kanatlı oymalı kapı ve taç kapı */
const tacKapi = (g, z, o) => {
  const { c, c2, cini, kapi = '#8a4f34', W = 3.6, H = 5.0 } = o;
  g.box(0, 0, z + 0.2, W, H, 0.55, c);
  g.box(0, H, z + 0.22, W + 0.3, 0.22, 0.75, c2);
  g.box(0, H + 0.22, z + 0.2, W * 0.8, 0.16, 0.55, c);
  for (const s of [-1, 1]) g.box(s * (W / 2 - 0.2), 0.1, z + 0.5, 0.22, H - 0.3, 0.08, c2);
  const f = (w, h, dz, cc, oo) =>
    g.face(
      sivri(w, h, 7).map(([a, b]) => [a, b, z + dz]),
      cc,
      oo,
    );
  f(W - 0.85, H - 0.55, 0.49, cini || c2);
  f(W - 1.1, H - 0.75, 0.5, mixc(c, '#8a7f90', 0.22));
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5 - j; i++) g.box((i - (4 - j) / 2) * 0.34, 3.05 + j * 0.27, z + 0.5, 0.26, 0.22, 0.12, j % 2 ? c2 : c, { taper: 0.7 });
  g.box(0, 2.62, z + 0.52, 2.05, 0.36, 0.08, cini || '#2f7f9f');
  for (let i = 0; i < 7; i++) g.box(-0.84 + i * 0.28, 2.72, z + 0.565, 0.14, 0.16, 0.02, '#f5d98a', { ry: 0 });
  g.box(0, 0, z + 0.5, 2.0, 2.6, 0.1, c2);
  for (const s of [-1, 1]) {
    g.box(s * 0.44, 0.04, z + 0.56, 0.85, 2.42, 0.08, kapi);
    for (let k = 0; k < 3; k++) {
      g.box(s * 0.44, 0.22 + k * 0.76, z + 0.6, 0.62, 0.6, 0.04, mixc(kapi, '#3a2018', 0.3));
      g.face(
        [
          [s * 0.44, 0.3 + k * 0.76, z + 0.645],
          [s * 0.44 + 0.2, 0.52 + k * 0.76, z + 0.645],
          [s * 0.44, 0.74 + k * 0.76, z + 0.645],
          [s * 0.44 - 0.2, 0.52 + k * 0.76, z + 0.645],
        ],
        '#e0b45a',
        { gl: 0.5 },
      );
    }
    g.blob(s * 0.12, 1.2, z + 0.64, 0.06, '#f5c542', { seg: 7, rows: 5, am: 0, gl: 0.8 });
  }
};
export const CAMI = {
  klasik: { c: '#f6efdf', c2: '#ddd0b8', k: '#8fa1ad', al: '#f5c542', m: 2, a1: '#d9654a', a2: '#fff4e0', renk: ['#e2574c', '#3f8fc0', '#ffd15c'], cini: '#2f7f9f' },
};
/** üslup: kubbeli büyük cami. Yerel eksen: kapı +z, kıble −z; ana kütle 15×15 */
export const cami = (o = {}) =>
  memo('cami' + JSON.stringify(o), () => {
    const U = { ...CAMI.klasik, ...o },
      { c, c2, k, al, a1, a2, renk, cini, m } = U,
      g = G(),
      W = 15,
      H = 6.1,
      h = W / 2,
      wn = { cer: c2, renk },
      sc = U.kubbeEm || 0,
      gl = U.gl ?? 0.35,
      D = { gl, em: sc, c2: U.k2, bilezik: U.bil };
    g.box(0, -1.4, 1.5, W + 1.6, 1.46, W + 4.8, U.taban || mixc(c2, '#8f8490', 0.35), { top: U.zemin || mixc(c2, '#ffffff', 0.25) });
    g.box(0, 0, 0, W, H, W, c);
    g.box(0, 0, 0, W + 0.3, 0.5, W + 0.3, c2);
    g.box(0, 2.95, 0, W + 0.16, 0.16, W + 0.16, c2);
    g.box(0, H - 0.28, 0, W + 0.3, 0.18, W + 0.3, c2);
    g.box(0, H - 0.1, 0, W + 0.6, 0.24, W + 0.6, c2, { bottom: 1 });
    // cephe pencereleri ve payandalar
    for (const [a, dz] of [
      [PI / 2, 0],
      [-PI / 2, 0],
      [PI, 0],
    ]) {
      const e = G();
      for (let i = 0; i < 5; i++) {
        const x = -5.6 + i * 2.8;
        if (a !== PI || i !== 2) pencere(e, x, 0.95, h, 0, 1.0, 1.7, { cer: c2, cam: '#7f9fc0' });
        pencere(e, x, 3.45, h, 0, 1.0, 2.0, wn);
      }
      for (let i = 0; i < 6; i++) e.box(-7 + i * 2.8, 0, h + 0.1, 0.46, H - 0.3, 0.36, i % 5 ? mixc(c, c2, 0.3) : c2, { taper: 1 });
      g.add(e, { ry: a, z: dz });
    }
    {
      const e = G();
      g.box(0, 0.2, -h - 0.3, 2.6, 4.6, 0.75, c);
      g.box(0, 4.8, -h - 0.3, 2.8, 0.2, 0.95, c2);
      pencere(e, 0, 2.6, h + 0.68, 0, 0.8, 1.5, wn);
      g.add(e, { ry: PI });
    }
    for (const s of [-1, 1])
      for (const x of [4.35, 6.35]) {
        pencere(g, s * x, 0.95, h, 0, 0.95, 1.7, { cer: c2, cam: '#7f9fc0' });
      }
    for (let i = 0; i < 5; i++) if (i !== 2) pencere(g, -5.6 + i * 2.8, 4.62, h, 0, 0.8, 0.95, { ...wn, kafes: 0 });
    // köşe kubbeleri, yarım kubbeler, kare kasnak
    const T = U.tek ? 11.4 : 10.2,
      hT = U.tek ? 2.3 : 1.7,
      y1 = H + 0.1,
      y2 = y1 + hT;
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        if (!U.tek) {
          g.lathe(
            [
              [1.62, y1],
              [1.62, y1 + 0.55],
            ],
            12,
            c,
            { x: sx * 5.75, z: sz * 5.75, flat: 1 },
          );
          const t = kubbe(g, sx * 5.75, y1 + 0.5, sz * 5.75, 1.6, 1.25, k, { ...D, seg: 16, rows: 6 });
          alem(g, sx * 5.75, t - 0.04, sz * 5.75, 0.62, al);
        }
        g.lathe(
          [
            [0.62, y1],
            [0.62, y2 + 1.1],
            [0.7, y2 + 1.15],
            [0.7, y2 + 1.3],
          ],
          8,
          c,
          { x: sx * T * 0.47, z: sz * T * 0.47, flat: 1 },
        );
        kubbe(g, sx * T * 0.47, y2 + 1.28, sz * T * 0.47, 0.66, 0.72, k, { ...D, seg: 12, rows: 5 });
      }
    g.box(0, y1, 0, T, hT, T, c);
    g.box(0, y2 - 0.12, 0, T + 0.3, 0.22, T + 0.3, c2, { bottom: 1 });
    if (!U.tek)
      for (let i = 0; i < 4; i++) {
        const a = (i * PI) / 2,
          e = G(),
          R = 3.35;
        e.lathe(
          [
            [R, 0],
            [R, 0.95],
            [R + 0.14, 1.0],
            [R + 0.14, 1.12],
          ],
          24,
          c,
          { flat: 0 },
        );
        kubbe(e, 0, 1.08, 0, R, 2.25, k, { ...D, seg: 28, rows: 8 });
        for (let j = -2; j <= 2; j++) {
          const b = j * 0.52;
          pencere(e, S(b) * R, 0.16, C(b) * R, b, 0.5, 0.75, { ...wn, kafes: 0 });
        }
        g.add(e, { x: S(a) * (T / 2 - 0.15), z: C(a) * (T / 2 - 0.15), y: y1, ry: a });
      }
    else
      for (let i = 0; i < 4; i++) {
        const e = G(),
          P = kemerEgri(8.6, 5.4, 9).map(([x, y]) => [x, y - 1.7]);
        e.face([[-4.3, 0, 0.02], [4.3, 0, 0.02], ...P.filter(p => p[1] > 0).map(p => [p[0], p[1], 0.02])], mixc(c, c2, 0.5));
        for (let j = -2; j <= 2; j++) pencere(e, j * 1.5, 0.35, 0.03, 0, 0.78, 2.5 - Math.abs(j) * 0.5, wn);
        const q = P.filter(p => p[1] > -0.2);
        for (let j = 0; j < q.length - 1; j++) {
          const [x0, y0] = q[j],
            [x1, yy] = q[j + 1],
            n = 1.09;
          e.face(
            [
              [x0, y0, 0.07],
              [x0 * n, y0 * n, 0.07],
              [x1 * n, yy * n, 0.07],
              [x1, yy, 0.07],
            ],
            j % 2 ? a1 : a2,
          );
        }
        g.add(e, { x: (S((i * PI) / 2) * T) / 2, z: (C((i * PI) / 2) * T) / 2, y: y1, ry: (i * PI) / 2 });
      }
    const yk = U.tek ? y2 + 0.95 : y2,
      R = U.tek ? 5.2 : 4.75;
    if (U.tek)
      g.lathe(
        [
          [T * 0.56, y2 + 0.08],
          [R + 0.12, yk],
        ],
        8,
        k,
        { flat: 1, a0: PI / 8, gl },
      );
    g.lathe(
      [
        [R, yk],
        [R, yk + 1.45],
        [R + 0.18, yk + 1.5],
        [R + 0.18, yk + 1.68],
      ],
      32,
      c,
      { x: 0, z: 0 },
    );
    for (let i = 0; i < 16; i++) {
      const a = ((i + 0.5) / 16) * 2 * PI;
      pencere(g, S(a) * R, yk + 0.22, C(a) * R, a, 0.72, 1.1, { ...wn, kafes: 0 });
      const b = (i / 16) * 2 * PI;
      g.box(S(b) * (R + 0.08), yk, C(b) * (R + 0.08), 0.34, 1.5, 0.34, c2, { ry: b });
    }
    const yT = kubbe(g, 0, yk + 1.62, 0, R, U.tek ? 4.3 : 3.9, k, { ...D, seg: 36, rows: 12 });
    alem(g, 0, yT - 0.06, 0, 1.7, al);
    // son cemaat yeri: beş kemer, beş kubbecik
    const pz = h + 3.4,
      hu = 2.3,
      hP = 4.35;
    const e = G();
    revak(e, 5, 3, hu, hP, 0.45, c, a1, a2);
    g.add(e, { z: pz });
    for (const s of [-1, 1]) {
      const f = G();
      revak(f, 1, 3.4, hu, hP, 0.45, c, a1, a2);
      g.add(f, { x: s * (h - 0.22), z: h + 1.75, ry: PI / 2 });
    }
    for (let i = 0; i <= 5; i++) sutun(g, -h + 0.22 + (i * (W - 0.44)) / 5, pz, hu + 0.02, 0.2, U.sut || '#f4efe6', c2);
    g.box(0, hP, h + 1.85, W + 0.5, 0.22, 4.0, c2, { bottom: 1 });
    for (let i = 0; i < 5; i++) {
      const x = -6 + i * 3,
        b = i === 2 ? 1.12 : 1;
      g.lathe(
        [
          [1.28, hP + 0.2],
          [1.28, hP + 0.2 + 0.3 * b],
        ],
        12,
        c,
        { x, z: h + 1.8, flat: 1 },
      );
      const t = kubbe(g, x, hP + 0.15 + 0.3 * b, h + 1.8, 1.26, 0.98 * b, k, { ...D, seg: 16, rows: 6 });
      alem(g, x, t - 0.04, h + 1.8, 0.5, al);
      const n0 = g.nv;
      g.rod([x, 2.9, h + 1.8], [x, hP, h + 1.8], 0.012, 0.012, 4, '#8a6a3a');
      g.blob(x, 2.8, h + 1.8, [0.16, 0.2, 0.16], '#ffe6a8', { em: 0.45, seg: 9, rows: 6, am: 0 });
      gece(g, n0);
    }
    tacKapi(g, h, { c, c2, cini, kapi: U.kapi });
    const MR = { H: U.mH || 20.5, c, c2, kul: U.kul || k, ser: U.ser || 1, al, bant: U.bant, em: U.mem };
    const mk = [
      [-h - 0.95, h - 1.1],
      [h + 0.95, h - 1.1],
      [-h - 0.95, -h + 1.1],
      [h + 0.95, -h + 1.1],
    ].slice(0, m);
    for (const [i, [x, z]] of mk.entries()) minare(g, x, z, i < 2 ? MR : { ...MR, H: MR.H * 0.86, ser: 1 });
    return g;
  });
/** Selçuklu üslubu: yüksek taç kapı, külahlı kubbe, tuğla minare */
export const selcuk = (o = {}) =>
  memo('selcuk' + JSON.stringify(o), () => {
    const U = { ...CAMI.klasik, k: '#3fa9b8', ...o },
      { c, c2, k, al, a1, a2, renk, cini } = U,
      g = G(),
      W = 15,
      H = 5.6,
      h = W / 2,
      wn = { cer: c2, renk };
    g.box(0, -1.4, 1.5, W + 1.6, 1.46, W + 4.8, U.taban || mixc(c2, '#8f8490', 0.35), { top: U.zemin || mixc(c2, '#ffffff', 0.2) });
    g.box(0, 0, 0, W, H, W, c);
    g.box(0, 0, 0, W + 0.3, 0.55, W + 0.3, c2);
    g.box(0, H - 0.1, 0, W + 0.4, 0.3, W + 0.4, c2, { bottom: 1 });
    for (let i = 0; i < 14; i++)
      for (const a of [0, PI / 2, PI, -PI / 2]) {
        const x = -h + 0.55 + (i * (W - 1.1)) / 13;
        if (i % 2) g.box(S(a) * (h + 0.02) + C(a) * x, H + 0.2, C(a) * (h + 0.02) - S(a) * x, 0.62, 0.5, 0.32, c, { ry: a, taper: 0.72 });
      }
    for (const a of [PI / 2, -PI / 2, PI]) {
      const e = G();
      for (let i = 0; i < 4; i++) {
        const x = -5.1 + i * 3.4;
        pencere(e, x, 1.5, h, 0, 0.95, 2.6, wn);
      }
      for (let i = 0; i < 5; i++) {
        e.lathe(
          [
            [0.52, 0],
            [0.52, H - 0.6],
            [0.05, H + 0.1],
          ],
          8,
          i % 4 ? mixc(c, c2, 0.35) : c2,
          { x: -6.9 + i * 3.45, z: h, flat: 1 },
        );
      }
      for (let i = 0; i < 26; i++) e.box(-7 + i * 0.56, H - 0.62, h + 0.05, 0.3, 0.3, 0.06, i % 2 ? cini : '#f6e3b0', { ry: 0 });
      g.add(e, { ry: a });
    }
    for (const s of [-1, 1]) for (const x of [3.7, 5.9]) pencere(g, s * x, 1.5, h, 0, 0.95, 2.6, wn);
    for (let i = 0; i < 26; i++) if (Math.abs(-7 + i * 0.56) > 3) g.box(-7 + i * 0.56, H - 0.62, h + 0.05, 0.3, 0.3, 0.06, i % 2 ? cini : '#f6e3b0');
    // sekizgen kasnak ve külah
    const y1 = H + 0.2;
    g.lathe(
      [
        [5.6, y1],
        [5.0, y1 + 0.8],
      ],
      8,
      c2,
      { flat: 1, a0: PI / 8 },
    );
    g.lathe(
      [
        [4.85, y1 + 0.8],
        [4.85, y1 + 3.5],
        [5.15, y1 + 3.62],
        [5.15, y1 + 3.9],
      ],
      12,
      c,
      { flat: 1 },
    );
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) / 12) * 2 * PI,
        q = 4.85 * C(PI / 12);
      pencere(g, S(a) * q, y1 + 1.25, C(a) * q, a, 0.82, 1.75, wn);
      const b = (i / 12) * 2 * PI;
      g.rod([S(b) * 4.88, y1 + 0.8, C(b) * 4.88], [S(b) * 4.88, y1 + 3.6, C(b) * 4.88], 0.13, 0.13, 6, c2);
    }
    for (let i = 0; i < 48; i++) {
      const a = ((i + 0.5) / 48) * 2 * PI;
      g.box(S(a) * 5.1, y1 + 3.62, C(a) * 5.1, 0.3, 0.22, 0.1, i % 2 ? cini : '#f6e3b0', { ry: a });
    }
    const yk = y1 + 3.88,
      Hk = U.kulH || 5.4,
      n = 24,
      kp = Array.from({ length: 9 }, (_, i) => [lerp(5.45, 0.06, i / 8), yk + (Hk * i) / 8]);
    g.lathe(kp, n, k, {
      flat: 1,
      gl: U.gl ?? 0.55,
      cf: (j, i) => (U.kar && j > 4 - ((i * 7) % 3) ? '#f7fbff' : i % 2 ? k : mixc(k, U.k2 || '#1f5a7a', j % 2 ? 0.28 : 0.16)),
    });
    g.lathe(
      [
        [5.45, yk],
        [5.3, yk - 0.12],
      ],
      n,
      c2,
    );
    alem(g, 0, yk + Hk - 0.1, 0, 1.7, al);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        const x = sx * 5.7,
          z = sz * 5.7;
        g.lathe(
          [
            [1.35, H],
            [1.35, H + 1.0],
            [1.5, H + 1.05],
            [1.5, H + 1.2],
          ],
          8,
          c,
          { x, z, flat: 1 },
        );
        g.lathe(
          [
            [1.62, H + 1.18],
            [0.04, H + 3.1],
          ],
          16,
          k,
          { x, z, flat: 1, gl: 0.5, cf: (j, i) => (U.kar && i % 3 ? '#f2f8ff' : i % 2 ? k : mixc(k, '#1f5a7a', 0.2)) },
        );
        alem(g, x, H + 3.0, z, 0.6, al);
      }
    // taç kapı
    const T = U.kapiH || 7.6;
    g.box(0, 0, h + 0.55, 5.0, T, 1.1, c);
    g.box(0, T, h + 0.55, 5.3, 0.26, 1.35, c2);
    for (let i = 0; i < 7; i++) g.box(-2.1 + i * 0.7, T + 0.26, h + 0.55, 0.5, 0.42, 0.8, c, { taper: 0.7 });
    for (const s of [-1, 1]) {
      g.box(s * 2.16, 0.3, h + 1.12, 0.34, T - 0.7, 0.1, c2);
      g.box(s * 1.72, 0.3, h + 1.12, 0.24, T - 1.2, 0.08, cini);
      for (let i = 0; i < 9; i++)
        g.face(
          [
            [s * 2.16, 0.7 + i * 0.7, h + 1.18],
            [s * 2.16 + 0.13, 0.92 + i * 0.7, h + 1.18],
            [s * 2.16, 1.14 + i * 0.7, h + 1.18],
            [s * 2.16 - 0.13, 0.92 + i * 0.7, h + 1.18],
          ],
          '#f0d9a8',
        );
    }
    for (let i = 0; i < 13; i++) g.box(-1.9 + i * 0.317, T - 0.72, h + 1.12, 0.2, 0.3, 0.08, i % 2 ? cini : '#f6e3b0');
    {
      const f = (w, H2, dz, cc) =>
        g.face(
          sivri(w, H2, 8).map(([a, b]) => [a, b, h + dz]),
          cc,
        );
      f(3.1, T - 1.2, 1.11, c2);
      f(2.8, T - 1.4, 1.12, mixc(c, '#6a5a60', 0.28));
      for (let j = 0; j < 6; j++)
        for (let i = 0; i < 7 - j; i++) g.box((i - (6 - j) / 2) * 0.36, 3.35 + j * 0.32, h + 1.14, 0.28, 0.27, 0.16, j % 2 ? c2 : c, { taper: 0.66 });
    }
    const q = G();
    tacKapi(q, 0, { c, c2, cini, kapi: U.kapi, W: 2.9, H: 3.25 });
    g.add(q, { z: h + 0.72, sy: 0.92, sz: 0.9 });
    for (const s of [-1, 1]) {
      sutun(g, s * 3.4, h + 3.4, 2.9, 0.22, U.sut || c, c2);
      sutun(g, s * 6.9, h + 3.4, 2.9, 0.22, U.sut || c, c2);
      const e = G();
      revak(e, 1, 3.7, 2.8, 4.3, 0.5, c, a1, a2, { kal: 0.4 });
      g.add(e, { x: s * 5.2, z: h + 3.4 });
      const f = G();
      revak(f, 1, 3.4, 2.8, 4.3, 0.5, c, a1, a2, { kal: 0.4 });
      g.add(f, { x: s * 6.95, z: h + 1.7, ry: PI / 2 });
      g.box(s * 5.2, 4.3, h + 1.8, 4.3, 0.22, 3.9, c2, { bottom: 1 });
      g.lathe(
        [
          [2.2, 4.5],
          [0.04, 6.4],
        ],
        16,
        k,
        { x: s * 5.2, z: h + 1.8, flat: 1, gl: 0.5, cf: (j, i) => (U.kar && i % 3 ? '#f2f8ff' : i % 2 ? k : mixc(k, '#1f5a7a', 0.2)) },
      );
      alem(g, s * 5.2, 6.3, h + 1.8, 0.5, al);
      const n0 = g.nv;
      g.rod([s * 5.2, 3.1, h + 1.8], [s * 5.2, 4.3, h + 1.8], 0.012, 0.012, 4, '#8a6a3a');
      g.blob(s * 5.2, 3, h + 1.8, [0.16, 0.2, 0.16], '#ffe6a8', { em: 0.45, seg: 9, rows: 6, am: 0 });
      gece(g, n0);
    }
    const M = { H: U.mH || 19.5, r: 0.78, c: U.mc || '#c98a5a', c2, kul: k, al, sg: 12, bant: U.bant || ['#3fa9b8', '#b5704a'] };
    minare(g, -h - 1.0, h - 1.1, M);
    if ((U.m || 1) > 1) minare(g, h + 1.0, h - 1.1, M);
    return g;
  });
/** ahşap üslup: taş kaide üstünde kalem işi saçaklı, kırma çatılı orman camisi */
export const ahsap = (o = {}) =>
  memo('ahsap' + JSON.stringify(o), () => {
    const U = { c: '#b98050', c2: '#7f5236', k: '#6f8f58', k2: '#4a6a46', tas: '#a7a196', al: '#f5c542', renk: ['#5fb87a', '#ffd15c', '#e2574c'], ...o },
      { c, c2, k, k2, tas, al, renk } = U,
      g = G(),
      W = 15,
      h = W / 2,
      H = 5.6,
      r = rng(7),
      wn = { cer: c2, renk, kafesC: '#d9b98a' };
    g.box(0, -1.4, 1.5, W + 1.8, 1.46, W + 4.8, tas, { top: mixc(tas, '#ffffff', 0.2) });
    g.box(0, 0, 0, W + 0.3, 1.15, W + 0.3, tas);
    for (let i = 0; i < 90; i++) {
      const a = ((i % 4) * PI) / 2,
        x = (r() - 0.5) * W;
      g.box(S(a) * (h + 0.16) + C(a) * x, 0.1 + r() * 0.75, C(a) * (h + 0.16) - S(a) * x, 0.5 + r() * 0.4, 0.22, 0.06, ['#b9b3a8', '#958f86', '#c4beb2'][i % 3], {
        ry: a,
      });
    }
    g.box(0, 1.1, 0, W, H - 1.1, W, c);
    for (let j = 0; j < 13; j++)
      for (const a of [0, PI / 2, PI, -PI / 2])
        g.box(S(a) * (h + 0.03), 1.2 + j * 0.34, C(a) * (h + 0.03), W + 0.1, 0.3, 0.1, j % 2 ? c : mixc(c, c2, 0.22), { ry: a, taper: 1 });
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) g.box(sx * h, 1, sz * h, 0.5, H - 1, 0.5, c2);
    for (const a of [PI / 2, -PI / 2, PI]) {
      const e = G();
      for (let i = 0; i < 4; i++) {
        pencere(e, -5.1 + i * 3.4, 1.75, h + 0.1, 0, 1.05, 2.4, wn);
        e.box(-6.8 + i * 3.4, 1.1, h + 0.12, 0.3, H - 1.1, 0.16, c2);
      }
      g.add(e, { ry: a });
    }
    for (const s of [-1, 1]) for (const x of [3.6, 5.8]) pencere(g, s * x, 1.75, h + 0.1, 0, 1.05, 2.4, wn);
    // katlı kırma çatı (yontma tahta kiremit)
    const cati = (X0, X1, y0, y1, n) => {
      for (let j = 0; j < n; j++) {
        const a = j / n,
          b = (j + 1) / n,
          A = lerp(X0, X1, a),
          B = lerp(X0, X1, b) + 0.0,
          ya = lerp(y0, y1, a),
          yb = lerp(y0, y1, b);
        for (let q = 0; q < 4; q++) {
          const m = Math.max(4, Math.round((A * 2) / 0.75));
          for (let i = 0; i < m; i++) {
            const u0 = (i / m) * 2 - 1,
              u1 = ((i + 1) / m) * 2 - 1,
              cl = [k, k2, mixc(k, '#c9d98a', 0.2), mixc(k, k2, 0.5)][(r() * 4) | 0],
              P = (u, R, y) => {
                const s = S((q * PI) / 2),
                  co = C((q * PI) / 2);
                return [s * R + co * u * R, y, co * R - s * u * R];
              };
            g.face([P(u0, A, ya + 0.06), P(u1, A, ya + 0.06), P(u1, B, yb), P(u0, B, yb)], cl, { ao: [0.78, 0.78, 1, 1] });
          }
        }
      }
    };
    const sacak = (X, y) => {
      g.box(0, y - 0.12, 0, X * 2, 0.14, X * 2, c2, { bottom: 1 });
      for (let q = 0; q < 4; q++)
        for (let i = 0; i < Math.round((X * 2) / 0.55); i++) {
          const x = -X + 0.27 + i * 0.55,
            s = S((q * PI) / 2),
            co = C((q * PI) / 2),
            R = X - 0.04;
          const e = [
            [-0.2, 0, 0],
            [0.2, 0, 0],
            [0, -0.26, 0],
          ].map(([u, v]) => [s * R + co * (x + u), y - 0.1 + v, co * R - s * (x + u)]);
          g.face([e[0], e[2], e[1]], i % 2 ? '#e8d3a8' : '#d98a5a');
          g.face(e, i % 2 ? '#e8d3a8' : '#d98a5a');
        }
    };
    sacak(9.1, H + 0.1);
    cati(9.1, 5.2, H + 0.1, H + 2.5, 7);
    g.box(0, H + 2.3, 0, 9.6, 2.0, 9.6, c);
    for (const a of [0, PI / 2, PI, -PI / 2]) {
      const e = G();
      for (let i = 0; i < 5; i++) pencere(e, -3.6 + i * 1.8, H + 2.65, 4.8, 0, 0.85, 1.3, { ...wn, kafes: 0 });
      g.add(e, { ry: a });
    }
    sacak(6.1, H + 4.4);
    cati(6.1, 1.9, H + 4.4, H + 7.4, 8);
    g.lathe(
      [
        [1.9, H + 7.2],
        [1.9, H + 8.5],
        [2.15, H + 8.6],
      ],
      8,
      c,
      { flat: 1, a0: PI / 8 },
    );
    for (let i = 0; i < 8; i++) {
      const a = (i * PI) / 4;
      pencere(g, S(a) * 1.78, H + 7.5, C(a) * 1.78, a, 0.55, 0.8, { ...wn, kafes: 0 });
    }
    const t = kubbe(g, 0, H + 8.55, 0, 2.2, 1.9, U.kb || '#6fa08a', { seg: 20, rows: 8, gl: 0.3 });
    alem(g, 0, t - 0.05, 0, 1.5, al);
    // ahşap son cemaat yeri
    for (let i = 0; i < 6; i++) {
      const x = -7 + i * 2.8,
        z = h + 3.3;
      g.box(x, 0, z, 0.5, 0.3, 0.5, tas);
      g.box(x, 0.3, z, 0.26, 3.0, 0.26, c2);
      for (const s of [-1, 1]) if ((i || s > 0) && (i < 5 || s < 0)) g.rod([x, 2.5, z], [x + s * 0.75, 3.2, z], 0.07, 0.07, 5, c2);
    }
    g.box(0, 3.2, h + 3.3, 14.6, 0.3, 0.32, c2);
    for (const s of [-1, 1]) g.box(s * 7, 3.2, h + 1.7, 0.3, 0.3, 3.4, c2);
    {
      const n = 22;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 5; j++) {
          const x0 = -8 + (i * 16) / n,
            x1 = x0 + 16 / n,
            a = j / 5,
            b = (j + 1) / 5;
          g.face(
            [
              [x0, lerp(3.45, 4.75, a) + 0.06, lerp(h + 4.1, h, a)],
              [x1, lerp(3.45, 4.75, a) + 0.06, lerp(h + 4.1, h, a)],
              [x1, lerp(3.45, 4.75, b), lerp(h + 4.1, h, b)],
              [x0, lerp(3.45, 4.75, b), lerp(h + 4.1, h, b)],
            ],
            [k, k2, mixc(k, '#c9d98a', 0.2)][(r() * 3) | 0],
            { ao: [0.8, 0.8, 1, 1] },
          );
        }
      g.box(0, 3.34, h + 2.05, 16, 0.1, 4.1, c2, { bottom: 1 });
    }
    for (const x of [-4.2, 4.2]) {
      const n0 = g.nv;
      g.blob(x, 2.75, h + 1.8, [0.16, 0.2, 0.16], '#ffe6a8', { em: 0.45, seg: 9, rows: 6, am: 0 });
      g.rod([x, 2.9, h + 1.8], [x, 3.4, h + 1.8], 0.012, 0.012, 4, '#8a6a3a');
      gece(g, n0);
    }
    tacKapi(g, h, { c: mixc(c, '#ffffff', 0.12), c2, cini: '#3f7f5a', kapi: '#6f3f28', W: 3.2, H: 4.1 });
    minare(g, -h - 1.15, h - 1.2, { H: U.mH || 18, r: 0.74, c, c2, kul: k, al, sg: 10, bant: [mixc(c, c2, 0.35)] });
    return g;
  });
/** sekizgen şadırvan: hazne, musluklar, tabureler, saçaklı kubbe */
export const sadirvan = (o = {}) =>
  memo('sadirvan' + JSON.stringify(o), () => {
    const { c = '#f4efe6', c2 = '#d9cdb8', k = '#8fa1ad', al = '#f5c542', ah } = o,
      g = G(),
      N = 8;
    g.lathe(
      [
        [3.05, -0.5, c2],
        [3.05, 0.06, mixc(c2, '#ffffff', 0.3)],
        [0.001, 0.06],
      ],
      8,
      c2,
      { flat: 1, a0: PI / 8 },
    );
    g.lathe(
      [
        [1.15, 0.06],
        [1.15, 0.22],
        [1.0, 0.26],
        [1.0, 1.15],
        [1.1, 1.2],
        [1.1, 1.32],
        [0.9, 1.32],
      ],
      8,
      c,
      { flat: 1, a0: PI / 8 },
    );
    g.lathe(
      [
        [0.92, 1.24],
        [0.001, 1.26],
      ],
      16,
      '#6fd3e6',
      { gl: 0.9 },
    );
    g.lathe(
      [
        [1.72, 0.06],
        [1.72, 0.24],
        [1.62, 0.24],
        [1.62, 0.1],
      ],
      8,
      c,
      { flat: 1, a0: PI / 8 },
    );
    g.lathe(
      [
        [0.14, 1.2],
        [0.1, 1.55],
        [0.34, 1.66],
        [0.36, 1.74],
        [0.05, 1.72],
      ],
      12,
      c,
    );
    for (let i = 0; i < N; i++) {
      const a = (i * PI) / 4,
        s = S(a),
        q = C(a),
        R = 1.0 * C(PI / 8);
      const f = sivri(0.46, 0.6).map(([u, v]) => [s * (R + 0.01) + q * u, 0.42 + v, q * (R + 0.01) - s * u]);
      g.face(f, mixc('#5fa8b8', c, 0.25));
      g.rod([s * R, 0.82, q * R], [s * (R + 0.2), 0.82, q * (R + 0.2)], 0.035, 0.03, 6, '#d9a441', { gl: 0.8 });
      g.rod([s * (R + 0.18), 0.83, q * (R + 0.18)], [s * (R + 0.18), 0.74, q * (R + 0.18)], 0.03, 0.025, 6, '#d9a441', { gl: 0.8 });
      g.cyl(s * 2.05, 0.06, q * 2.05, 0.2, 0.22, 0.34, 10, ah ? '#a8703f' : c, { top: ah ? '#c9965f' : '#ffffff' });
      const b = a + PI / 8;
      const x = S(b) * 2.6,
        z = C(b) * 2.6;
      const m = G();
      sutun(m, 0, 0, 2.05, 0.13, ah ? '#a8703f' : c, ah ? '#7f5236' : c2);
      g.add(m, { x, z });
      const L = 2 * 2.6 * S(PI / 8);
      const e = G();
      revak(e, 1, L, 2.0, 3.42, 0.2, ah ? '#b98050' : c, o.a1 || '#d9654a', o.a2 || '#fff4e0', { kal: 0.3 });
      g.add(e, { x: S(a) * 2.6 * C(PI / 8), z: C(a) * 2.6 * C(PI / 8), ry: a });
    }
    g.lathe(
      [
        [3.45, 3.38],
        [3.45, 3.5],
        [2.3, 4.05],
      ],
      8,
      ah ? '#7f5236' : c2,
      { flat: 1, a0: PI / 8 },
    );
    g.lathe(
      [
        [3.4, 3.39],
        [0.1, 3.39],
      ].reverse(),
      8,
      ah ? '#a8703f' : '#efe6d4',
      { flat: 1, a0: PI / 8 },
    );
    g.lathe(
      [
        [2.2, 4.0],
        [2.2, 4.3],
      ],
      8,
      c,
      { flat: 1, a0: PI / 8 },
    );
    const t = kubbe(g, 0, 4.25, 0, 2.15, 1.55, k, { seg: 24, rows: 8, em: o.em || 0 });
    alem(g, 0, t - 0.04, 0, 0.85, al);
    const n0 = g.nv;
    g.blob(0, 2.75, 0, [0.2, 0.24, 0.2], '#ffe6a8', { em: 0.4, seg: 9, rows: 6, am: 0 });
    gece(g, n0);
    return g;
  });
/** musalla taşı, sadaka taşı ve güneş saati */
export const sadakaTasi = () =>
  memo('sadakatasi', () => {
    const g = G();
    g.lathe(
      [
        [0.34, -0.3],
        [0.34, 0.12],
        [0.24, 0.2],
        [0.2, 1.25],
        [0.28, 1.32],
        [0.28, 1.42],
        [0.16, 1.43],
        [0.14, 1.36],
        [0.001, 1.36],
      ],
      12,
      '#e6ddcd',
    );
    for (let i = 0; i < 4; i++) g.blob(S(i * 1.7) * 0.06, 1.4, C(i * 1.7) * 0.06, [0.05, 0.015, 0.05], '#f5c542', { seg: 8, rows: 4, am: 0, gl: 0.8 });
    return g;
  });
export const gunesSaati = () =>
  memo('gunessaati', () => {
    const g = G();
    g.lathe(
      [
        [0.42, -0.3],
        [0.42, 0.1],
        [0.2, 0.18],
        [0.17, 0.85],
        [0.5, 0.98],
        [0.5, 1.08],
        [0.001, 1.08],
      ],
      16,
      '#e6ddcd',
    );
    g.face(
      [
        [0, 1.09, 0.3],
        [0.02, 1.09, -0.3],
        [0.02, 1.45, -0.3],
      ],
      '#c98a3a',
    );
    g.face(
      [
        [0, 1.45, -0.3],
        [0, 1.09, -0.3],
        [0, 1.09, 0.3],
      ],
      '#c98a3a',
    );
    for (let i = 0; i < 9; i++) {
      const a = -PI / 2 + (i * PI) / 8;
      g.box(S(a) * 0.4, 1.08, 0.0 + C(a) * 0.4, 0.03, 0.015, 0.12, '#6a5a50', { ry: a });
    }
    return g;
  });
/** taş döşeli avlu */
export const doseme = (w, d, c = '#e6dccb', c2 = '#cfc2ae') =>
  memo(['doseme', w, d, c].join(), () => {
    const g = G(),
      n = Math.round(w / 1.1),
      m = Math.round(d / 1.1);
    g.box(0, -0.9, 0, w, 0.94, d, c2);
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const x = -w / 2 + ((i + 0.5) * w) / n,
          z = -d / 2 + ((j + 0.5) * d) / m;
        g.box(x, 0.02, z, w / n - 0.06, 0.035, d / m - 0.06, (i * 7 + j * 3) % 5 ? c : mixc(c, c2, 0.5));
      }
    return g;
  });
/** iki minare arasında kandil dizisi (mahya): yalnız gece parlar */
export const mahya = (L, yazi = 'yildiz') =>
  memo('mahya' + L + yazi, () => {
    const g = G(),
      y = u => -1.5 * (1 - (2 * u - 1) ** 2),
      N = 34;
    for (let i = 0; i < 20; i++) g.rod([-L / 2 + (i * L) / 20, y(i / 20), 0], [-L / 2 + ((i + 1) * L) / 20, y((i + 1) / 20), 0], 0.012, 0.012, 3, '#6a5a50');
    const n0 = g.nv,
      K = (x, yy) => g.blob(x, yy, 0, 0.085, '#d9d2c0', { em: 0, seg: 6, rows: 4, am: 0 });
    for (let i = 1; i < N; i++) K(-L / 2 + (i * L) / N, y(i / N) - 0.1);
    const cx = 0,
      cy = -3.1;
    for (let i = 0; i <= 12; i++) {
      const a = 0.55 + (i / 12) * (2 * PI - 1.1);
      K(cx + S(a) * 1.0, cy + C(a) * 1.0);
      if (i > 1 && i < 11) K(cx + S(a) * 0.68, cy + 0.2 + C(a) * 0.68);
    }
    K(cx, cy + 0.42);
    for (const s of [-1, 1])
      for (let i = 0; i < 5; i++) {
        const a = (i * 2 * PI) / 5;
        K(s * 3.1 + S(a) * 0.42, -2.7 + C(a) * 0.42);
        K(s * 3.1 + S(a + 0.63) * 0.2, -2.7 + C(a + 0.63) * 0.2);
      }
    gece(g, n0);
    return g;
  });
/** şehir camileri: yer (x, z), üslup, avlu parçaları. Hepsinin mihrabı aynı yöne (kıbleye) bakar */
/** kıble taşı: sivri kemerli, güneş kursu işlemeli */
export const namazTasi = () =>
  memo('namaztasi', () => {
    const g = G(),
      c = '#e9dfcd';
    g.box(0, -0.4, 0, 1.7, 0.55, 0.5, '#cbbda4');
    g.box(0, 0.15, 0, 1.3, 1.55, 0.26, c);
    g.face(
      sivri(1.3, 1.1, 7).map(([x, y]) => [x, y + 1.35, 0.13]),
      c,
    );
    g.face(
      sivri(1.3, 1.1, 7).map(([x, y]) => [-x, y + 1.35, -0.13]),
      '#d3c6ae',
    );
    for (const s of [-1, 1]) g.box(s * 0.56, 0.15, 0.02, 0.12, 1.7, 0.28, '#d8ccb6');
    for (const [w, h2, z, k] of [
      [0.92, 1.7, 0.137, '#2f8f86'],
      [0.76, 1.56, 0.142, '#f4ecdc'],
      [0.6, 1.4, 0.147, '#d9c9ae'],
    ])
      g.face(
        sivri(w, h2, 7).map(([x, y]) => [x, y + 0.22, z]),
        k,
      );
    g.cyl(0, 2.0, 0.13, 0.14, 0.14, 0.02, 14, '#f0c04a', { gl: 0.8 });
    return g;
  });
/** abdest musluğu: küçük taş çeşme ve oturağı */
export const abdestTasi = () =>
  memo('abdesttasi', () => {
    const g = G(),
      c = '#e0d5c0';
    g.box(0, -0.4, -0.25, 0.8, 1.7, 0.34, c);
    g.box(0, 1.3, -0.25, 0.94, 0.12, 0.44, '#c9bca2');
    g.face(
      sivri(0.5, 0.75, 6).map(([x, y]) => [x, y + 0.42, -0.075]),
      '#3f8f9f',
      { gl: 0.4 },
    );
    g.rod([0, 0.78, -0.08], [0, 0.78, 0.1], 0.035, 0.03, 6, '#d9a441', { gl: 0.8 });
    g.rod([0, 0.78, 0.09], [0, 0.69, 0.09], 0.03, 0.025, 6, '#d9a441', { gl: 0.8 });
    g.box(0, -0.3, 0.16, 0.8, 0.5, 0.5, c);
    g.box(0, 0.2, 0.16, 0.62, 0.02, 0.34, '#6fd3e6', { gl: 0.9 });
    return g;
  });
export const KIBLE = 0.42; // dünya yönü: (sin, cos) — güneyin az doğusu
export const CAMILER = {
  koy: { ad: 'Çınaraltı Camii', u: 'cami', o: { m: 2, c: '#f8f0de', c2: '#decfb4', k: '#8b9eab' } },
  ova: {
    ad: 'Gelincik Camii',
    u: 'cami',
    o: { m: 2, tek: 1, c: '#fbf3e4', c2: '#e2c9a8', k: '#7f93a6', a1: '#e2574c', cini: '#c8453a', renk: ['#e2574c', '#ffd15c', '#58a4c8'], mH: 22 },
  },
  teras: {
    ad: 'Ak Mermer Camii',
    u: 'cami',
    o: {
      m: 2,
      c: '#ffffff',
      c2: '#dfeceb',
      k: '#3fb5bd',
      k2: '#2a8f9f',
      bil: '#eafcfb',
      a1: '#5fc6cf',
      a2: '#ffffff',
      cini: '#2fa5b5',
      renk: ['#3fb5d0', '#7fe0e6', '#ffd98a'],
      gl: 0.6,
      kul: '#3fb5bd',
      kapi: '#7a5a48',
    },
  },
  vadi: {
    ad: 'Kaya Camii',
    u: 'cami',
    o: {
      m: 1,
      tek: 1,
      c: '#f3d3a6',
      c2: '#d9a878',
      k: '#c98a62',
      k2: '#b57350',
      bil: '#f6dcb4',
      a1: '#c96a48',
      a2: '#f8e4c0',
      cini: '#b5563f',
      renk: ['#e8743f', '#ffc45a', '#5fa8a0'],
      kul: '#b86f4c',
      gl: 0.1,
      mH: 21,
      kapi: '#7a4430',
    },
  },
  magara: {
    ad: 'Billur Camii',
    u: 'cami',
    o: {
      m: 2,
      c: '#cfc6f2',
      c2: '#9a8cd8',
      k: '#6fdcf6',
      k2: '#a88cff',
      bil: '#f0ecff',
      kubbeEm: 0.34,
      a1: '#b98cff',
      a2: '#e9f6ff',
      cini: '#6fe8ff',
      renk: ['#ff8fd0', '#6fe8ff', '#9dffcf'],
      gl: 1,
      kul: '#8fd8ff',
      mem: 0.1,
      al: '#ffe9a0',
      mH: 19,
    },
  },
  doruk: {
    ad: 'Kar Camii',
    u: 'selcuk',
    o: {
      m: 1,
      kar: 1,
      c: '#e6e2e4',
      c2: '#a9b0c4',
      k: '#4f7fae',
      k2: '#2f5488',
      a1: '#6f8fc0',
      a2: '#f4f8ff',
      cini: '#3f7fc0',
      renk: ['#ffb45a', '#ffd98a', '#e2574c'],
      mc: '#cfd0dc',
      bant: ['#5f86b8', '#a9b0c4'],
      kulH: 6.4,
      kapi: '#6a4636',
    },
  },
  kale: {
    ad: 'Ulu Cami',
    u: 'cami',
    o: {
      m: 4,
      c: '#c9bfe0',
      c2: '#8f80b4',
      k: '#5d5590',
      k2: '#453c74',
      bil: '#b9a8e0',
      a1: '#7a5fae',
      a2: '#e6dcf6',
      cini: '#8f5fb0',
      renk: ['#ffb45a', '#b98cff', '#ffd98a'],
      kul: '#574a86',
      ser: 2,
      mH: 23,
      sut: '#e6dff2',
    },
  },
  liman: {
    ad: 'Yalı Camii',
    u: 'cami',
    o: {
      m: 2,
      tek: 1,
      c: '#fffaf0',
      c2: '#e4dccb',
      k: '#5f8fb8',
      k2: '#4a789f',
      a1: '#3f7fc0',
      a2: '#fff8ea',
      cini: '#2f6fa8',
      renk: ['#3f8fc0', '#8fd0ea', '#ffd98a'],
      kul: '#5f8fb8',
      mH: 22,
    },
  },
  orman: { ad: 'Yeşil Ahşap Camii', u: 'ahsap', o: {} },
  bozkir: {
    ad: 'Çifte Minareli Cami',
    u: 'selcuk',
    o: { m: 2, c: '#ecd2a4', c2: '#cda671', k: '#3fa9b8', kapiH: 8, mH: 21, a1: '#3fa9b8', a2: '#f6e3b0', cini: '#2f93a8' },
  },
  ada: {
    ad: 'İmbat Camii',
    u: 'cami',
    o: {
      m: 1,
      tek: 1,
      c: '#fffdf6',
      c2: '#d8c9b4',
      k: '#d9764f',
      k2: '#b85a3c',
      a1: '#d8c9b4',
      a2: '#fffdf6',
      cini: '#2f8fc8',
      renk: ['#3fa9d8', '#ffd98a', '#d8428f'],
      kul: '#d9764f',
      kapi: '#2f7fc0',
      mH: 17,
    },
  },
  derin: {
    ad: 'Oyma Cami',
    u: 'cami',
    o: {
      m: 1,
      tek: 1,
      c: '#dcb98c',
      c2: '#b08660',
      k: '#c99c70',
      k2: '#a87a54',
      bil: '#e8cda0',
      a1: '#a8694a',
      a2: '#efd6ac',
      cini: '#3f9f98',
      renk: ['#ffb45a', '#5fc6b8', '#ffd98a'],
      kul: '#b08660',
      gl: 0.1,
      mem: 0.08,
      mH: 11,
      kapi: '#6f4430',
    },
  },
  yayla: { ad: 'Yayla Camii', u: 'ahsap', o: {} },
};
export const camiGeo = id => {
  const k = CAMILER[id];
  return (k.u === 'cami' ? cami : k.u === 'selcuk' ? selcuk : ahsap)(k.o);
};
export const sadGeo = id => {
  const { o, u } = CAMILER[id];
  return sadirvan({
    c: u === 'ahsap' ? '#a7a196' : o.c,
    c2: u === 'ahsap' ? '#8f8a80' : o.c2,
    k: u === 'ahsap' ? '#6fa08a' : o.k,
    a1: o.a1,
    a2: o.a2,
    ah: u === 'ahsap' ? 1 : 0,
    em: o.kubbeEm,
  });
};
