// Cami içleri: saf çizgili halı, mihrap, minber, kürsü, avize, çini ve vitraylar. Kıble duvarı z−, kapı z+
import { Geo, rng, mixc, lerp, renkYuzey } from './kit.js';
import { memo } from './props.js';
import { pencere, sutun } from './cami.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  G = () => Object.assign(new Geo(), { renk: RENK }),
  L90 = PI / 2,
  R90 = -PI / 2;
export const CW = 15,
  CD = 13.8,
  SAF0 = -CD / 2 + 3.25,
  SAFA = 1.5; // ilk saf ve saf aralığı
const st = o => ({
  hali: '#a8323a',
  hali2: '#e8c98a',
  hali3: '#27506f',
  duvar: '#fbf5e8',
  cini: '#2f7fa8',
  cini2: '#f4f8f6',
  cini3: '#e2574c',
  trim: '#c9a05a',
  renk: ['#e2574c', '#3f8fc0', '#ffd15c'],
  mermer: '#f4efe6',
  ahsap: '#8a4f34',
  ...o,
});
export const IC = {
  koy: st({}),
  ova: st({ hali: '#b8403a', hali3: '#7a2f3a', cini: '#c8453a', cini3: '#2f7fa8', renk: ['#e2574c', '#ffd15c', '#58a4c8'] }),
  teras: st({
    hali: '#2f8f96',
    hali2: '#e8f4ea',
    hali3: '#1f5f78',
    duvar: '#ffffff',
    cini: '#2fa5b5',
    cini3: '#ffd98a',
    renk: ['#3fb5d0', '#7fe0e6', '#ffd98a'],
    mermer: '#ffffff',
  }),
  vadi: st({
    hali: '#a8482f',
    hali3: '#6f3a2f',
    duvar: '#f6dcb4',
    cini: '#c96a48',
    cini2: '#fbeed6',
    cini3: '#5fa8a0',
    trim: '#b5774f',
    renk: ['#e8743f', '#ffc45a', '#5fa8a0'],
    mermer: '#f0cfa0',
  }),
  magara: st({
    hali: '#4a3f9a',
    hali2: '#bfe8ff',
    hali3: '#2f2a6a',
    duvar: '#cdc4f0',
    cini: '#5fc8e8',
    cini2: '#efeaff',
    cini3: '#ff8fd0',
    trim: '#a88cff',
    renk: ['#ff8fd0', '#6fe8ff', '#9dffcf'],
    mermer: '#e6e0fa',
    ahsap: '#5f4f9a',
  }),
  doruk: st({
    hali: '#2f5488',
    hali2: '#e6eef8',
    hali3: '#8f3a3f',
    duvar: '#eef0f4',
    cini: '#3f7fc0',
    cini3: '#ffb45a',
    renk: ['#ffb45a', '#ffd98a', '#e2574c'],
    ahsap: '#7a5238',
  }),
  kale: st({
    hali: '#6a3f86',
    hali2: '#e8d3f0',
    hali3: '#3f2f66',
    duvar: '#ded4ee',
    cini: '#8f5fb0',
    cini2: '#f4eefa',
    cini3: '#ffb45a',
    renk: ['#ffb45a', '#b98cff', '#ffd98a'],
    mermer: '#ece4f6',
    ahsap: '#5a3f5f',
  }),
  liman: st({ hali: '#27608f', hali2: '#f4e6c4', hali3: '#1f4060', cini: '#2f6fa8', cini3: '#5fc6cf', renk: ['#3f8fc0', '#8fd0ea', '#ffd98a'] }),
  orman: st({
    hali: '#3f7f56',
    hali2: '#f0e0b0',
    hali3: '#7a4a2f',
    duvar: '#d9b080',
    cini: '#5f8f58',
    cini2: '#f4e8c8',
    cini3: '#d98a3f',
    trim: '#7f5236',
    renk: ['#5fb87a', '#ffd15c', '#e2574c'],
    mermer: '#e8d3a8',
    ahsap: '#6f3f28',
    tahta: 1,
  }),
  bozkir: st({
    hali: '#b5532f',
    hali2: '#f6dca0',
    hali3: '#1f6f80',
    duvar: '#f2dcb4',
    cini: '#2f93a8',
    cini2: '#f8eccc',
    cini3: '#b5704a',
    trim: '#c98a5a',
    renk: ['#3fa9b8', '#ffd15c', '#e2574c'],
    mermer: '#ecd2a4',
  }),
  ada: st({
    hali: '#2f7fa8',
    hali2: '#fff4dc',
    hali3: '#1f5a80',
    duvar: '#fffdf6',
    cini: '#2f8fc8',
    cini3: '#e8a04a',
    trim: '#c8845a',
    renk: ['#3fa9d8', '#ffd98a', '#d8428f'],
    mermer: '#f6ecd8',
    ahsap: '#8a5f42',
  }),
  derin: st({
    hali: '#8f3f34',
    hali2: '#f0d6a8',
    hali3: '#4f2f34',
    duvar: '#dcb98c',
    cini: '#3f9f98',
    cini2: '#f2dfba',
    cini3: '#d9843f',
    trim: '#a87a54',
    renk: ['#ffb45a', '#5fc6b8', '#ffd98a'],
    mermer: '#e2c49a',
    ahsap: '#6f4a34',
  }),
  yayla: st({
    hali: '#9a3a34',
    hali2: '#f4e6c4',
    hali3: '#3f5f4a',
    duvar: '#c99a68',
    cini: '#6f8fc0',
    cini2: '#f6ead0',
    cini3: '#d9a03f',
    trim: '#8a5a3a',
    renk: ['#8fc0f0', '#ffd15c', '#9ccf7a'],
    mermer: '#e0cba4',
    ahsap: '#7a4a30',
    tahta: 1,
  }),
};
/** cami içindeki renklerin yüzeyleri */
const RENK = renkYuzey({
  mermer: Object.values(IC).map(o => o.mermer),
  siva: Object.values(IC).map(o => o.duvar),
  duz: Object.values(IC).flatMap(o => [o.cini, o.cini2, o.cini3, o.trim]),
  ahsap: Object.values(IC).map(o => o.ahsap),
  hali: Object.values(IC).flatMap(o => [o.hali, o.hali2, o.hali3]),
});
const sivri = (w, h, n = 5) => {
  const r = w / 2,
    e = 0.3,
    R = r * 1.3,
    hs = h - r * Math.sqrt(1.6),
    am = Math.acos(e / 1.3),
    P = [];
  for (let i = 0; i <= n; i++) {
    const a = (am * i) / n;
    P.push([-r * e + R * C(a), hs + R * S(a)]);
  }
  P[n][0] = 0;
  return [
    [-r, 0],
    [r, 0],
    ...P,
    ...P.slice(0, n)
      .reverse()
      .map(([x, y]) => [-x, y]),
  ];
};
/** kabuk: zemin, halı, duvarlar, çini kuşağı, pencereler */
const kabuk = k =>
  memo('camikabuk' + k, () => {
    const g = G(),
      o = IC[k],
      X = CW / 2,
      Z = CD / 2,
      H = 5.4,
      r = rng(k.length * 9 + 3);
    g.box(0, -0.6, 0, CW + 0.6, 0.5, CD + 0.6, mixc(o.hali, '#1a1020', 0.5));
    g.box(0, -0.1, 0, CW, 0.1, CD, o.hali, { ao: 1 });
    g.box(0, -0.1, Z - 0.55, CW, 0.108, 1.1, o.mermer, { gl: 0.5 });
    // saflar: her kişiye bir mihrap deseni
    const F = (p, c) =>
      g.face(
        p.map(([x, z, y = 0.006]) => [x, y, z]),
        c,
      );
    for (let q = 0; q < 6; q++) {
      const z = SAF0 + q * SAFA + 0.42;
      F(
        [
          [-X + 0.1, z],
          [X - 0.1, z],
          [X - 0.1, z - 0.07],
          [-X + 0.1, z - 0.07],
        ],
        o.hali2,
      );
      F(
        [
          [-X + 0.1, z - 0.1],
          [X - 0.1, z - 0.1],
          [X - 0.1, z - 0.16],
          [-X + 0.1, z - 0.16],
        ],
        o.hali3,
      );
      for (let i = 0; i < 14; i++) {
        const x = -7 + 0.5 + i,
          a = sivri(0.72, 1.02, 4).map(([u, v]) => [x + u, z - 0.24 - v]),
          b = sivri(0.58, 0.9, 4).map(([u, v]) => [x + u, z - 0.28 - v, 0.009]);
        F(a, mixc(o.hali, o.hali2, 0.5));
        F(b, mixc(o.hali, i % 2 ? '#ffffff' : '#1a1020', 0.1));
        F(
          [
            [x, z - 0.5, 0.012],
            [x + 0.09, z - 0.62, 0.012],
            [x, z - 0.74, 0.012],
            [x - 0.09, z - 0.62, 0.012],
          ],
          o.hali2,
        );
        F(
          [
            [x, z - 0.58, 0.014],
            [x + 0.04, z - 0.62, 0.014],
            [x, z - 0.66, 0.014],
            [x - 0.04, z - 0.62, 0.014],
          ],
          o.hali3,
        );
      }
    }
    const wl = (x, z, L, ry, arka) => {
      const q = G();
      q.box(0, -0.1, -0.15, L, H + 0.1, 0.3, o.duvar, { ao: 0.8 });
      q.box(0, 0, 0.03, L, 0.22, 0.1, o.mermer);
      const n = Math.round(L / 0.52);
      if (o.tahta) {
        for (let i = 0; i < n; i++) q.box(-L / 2 + ((i + 0.5) * L) / n, 0.22, 0.02, L / n - 0.04, 1.8, 0.06, mixc(o.duvar, o.ahsap, 0.35 + (i % 2) * 0.14));
      } else
        for (let i = 0; i < n; i++)
          for (let j = 0; j < 4; j++) {
            const u = -L / 2 + ((i + 0.5) * L) / n,
              y = 0.22 + j * 0.45,
              w = L / n - 0.02,
              d = (i + j) % 2;
            q.face(
              [
                [u - w / 2, y, 0.035],
                [u + w / 2, y, 0.035],
                [u + w / 2, y + 0.43, 0.035],
                [u - w / 2, y + 0.43, 0.035],
              ],
              d ? o.cini2 : mixc(o.cini, o.cini2, 0.12),
              { gl: 0.5 },
            );
            const m = y + 0.215,
              e = d ? 0.15 : 0.12;
            q.face(
              [
                [u, m - e, 0.045],
                [u + e, m, 0.045],
                [u, m + e, 0.045],
                [u - e, m, 0.045],
              ],
              d ? o.cini : o.cini2,
            );
            q.face(
              [
                [u, m - 0.06, 0.05],
                [u + 0.06, m, 0.05],
                [u, m + 0.06, 0.05],
                [u - 0.06, m, 0.05],
              ],
              o.cini3,
            );
          }
      q.box(0, 2.03, 0.03, L, 0.12, 0.1, o.trim);
      q.box(0, H - 0.1, 0.03, L, 0.16, 0.16, o.trim);
      for (let i = 0; i < Math.round(L / 0.42); i++) q.box(-L / 2 + 0.21 + (i * L) / Math.round(L / 0.42), H - 0.5, 0.02, 0.2, 0.3, 0.05, i % 2 ? o.cini : o.cini3);
      const np = arka ? [-5.9, -4.1, 4.1, 5.9] : [-4.9, -2.45, 0, 2.45, 4.9];
      for (const u of np) pencere(q, u, 2.55, 0.0, 0, 1.0, 2.0, { cer: o.trim, renk: o.renk, kafesC: o.mermer });
      for (const u of arka ? [-1.9, 1.9] : []) pencere(q, u, 3.3, 0.0, 0, 0.8, 1.3, { cer: o.trim, renk: o.renk, kafes: 0 });
      if (arka) pencere(q, 0, 4.05, 0.02, 0, 0.8, 0.9, { cer: o.trim, renk: o.renk, kafes: 0 });
      for (let i = 0; i <= (arka ? 0 : 5); i++) if (!arka) q.box(-L / 2 + 0.7 + (i * (L - 1.4)) / 5, 2.15, 0.04, 0.24, H - 2.4, 0.14, mixc(o.duvar, o.trim, 0.4));
      g.add(q, { x, z, ry });
    };
    wl(0, -Z, CW, 0, 1);
    wl(-X, 0, CD, L90);
    wl(X, 0, CD, R90);
    for (const s of [-1, 1]) {
      g.box(s * (X / 2 + 0.5), -0.1, Z + 0.12, X - 1.0, 0.75, 0.26, o.ahsap);
      g.box(s * (X / 2 + 0.5), 0.65, Z + 0.12, X - 0.96, 0.08, 0.34, o.trim);
      for (let i = 0; i < 11; i++) g.box(s * (1.35 + i * 0.56), 0.08, Z - 0.02, 0.34, 0.46, 0.03, mixc(o.ahsap, '#ffffff', i % 2 ? 0.14 : 0.24));
      g.box(s * 0.95, -0.1, Z + 0.12, 0.2, 1.3, 0.4, o.trim);
      g.blob(s * 0.95, 1.3, Z + 0.12, 0.15, '#f0c04a', { seg: 8, am: 0, gl: 1 });
    }
    g.box(0, -0.06, Z + 0.12, 1.7, 0.09, 0.5, o.mermer);
    return g;
  });
/** mihrap: iç içe daralan nişler, mukarnas, sütunceler */
const mihrap = k =>
  memo('mihrap' + k, () => {
    const g = G(),
      o = IC[k],
      c = o.mermer;
    g.box(0, 0, 0, 2.9, 3.75, 0.5, c);
    g.box(0, 3.75, 0, 3.15, 0.16, 0.62, o.trim);
    for (let i = 0; i < 7; i++) g.box(-1.2 + i * 0.4, 3.9, 0, 0.28, 0.3, 0.3, c, { taper: 0.45 });
    g.box(0, 0.0, 0.27, 2.5, 3.5, 0.04, o.trim);
    g.box(0, 0.04, 0.29, 2.34, 3.36, 0.03, o.cini, { gl: 0.4 });
    for (let i = 0; i < 20; i++) {
      const s = i % 2 ? 1 : -1,
        y = 0.25 + (i >> 1) * 0.33;
      g.face(
        [
          [s * 1.02, y, 0.325],
          [s * 1.02 + 0.09, y + 0.12, 0.325],
          [s * 1.02, y + 0.24, 0.325],
          [s * 1.02 - 0.09, y + 0.12, 0.325],
        ],
        o.cini2,
      );
    }
    const cs = [o.mermer, mixc(o.cini, '#ffffff', 0.25), mixc(o.cini, '#1a2a4a', 0.1), mixc(o.cini, '#1a2a4a', 0.32), mixc(o.cini, '#141a38', 0.55)];
    cs.forEach((q, i) =>
      g.face(
        sivri(1.8 - i * 0.22, 2.95 - i * 0.16, 7).map(([a, b]) => [a, b + 0.02, 0.33 + i * 0.006]),
        q,
        { gl: 0.3 },
      ),
    );
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 4 - j; i++) g.box((i - (3 - j) / 2) * 0.26, 1.72 + j * 0.2, 0.37, 0.2, 0.17, 0.1, j % 2 ? o.trim : o.mermer, { taper: 0.6 });
    g.lathe(
      [
        [0.001, 0.3],
        [0.09, 0.34],
        [0.11, 0.5],
        [0.05, 0.62],
        [0.03, 0.72],
      ],
      10,
      '#f0c04a',
      { z: 0.42, y: 0.95, gl: 1 },
    );
    g.blob(0, 1.42, 0.42, 0.1, '#ffe9a8', { em: 0.9, seg: 9, am: 0 });
    for (const s of [-1, 1]) sutun(g, s * 1.02, 0.42, 2.0, 0.09, o.mermer, o.trim);
    g.box(0, 3.08, 0.32, 2.0, 0.3, 0.05, o.cini3);
    for (let i = 0; i < 9; i++) g.box(-0.84 + i * 0.21, 3.14, 0.35, 0.12, 0.17, 0.02, '#ffe9b0');
    return g;
  });
/** minber: merdiven, şerefli kapı, külahlı köşk. Yerel: basamaklar −z'ye çıkar */
const minber = k =>
  memo('minber' + k, () => {
    const g = G(),
      o = IC[k],
      c = o.tahta || k === 'koy' || k === 'doruk' ? o.ahsap : o.mermer,
      c2 = o.trim,
      L = 4.2,
      H = 2.35;
    for (let i = 0; i < 9; i++) {
      const z = L / 2 - 0.45 - i * 0.34;
      g.box(0, 0, z, 0.8, 0.24 + i * 0.25, 0.36, i % 2 ? c : mixc(c, '#ffffff', 0.1), { top: o.hali });
    }
    g.box(0, 0, -L / 2 + 0.55, 0.9, H, 1.1, c);
    for (const s of [-1, 1]) {
      const f = [
        [s * 0.46, 0, L / 2 - 0.2],
        [s * 0.46, 0, -L / 2],
        [s * 0.46, H + 0.75, -L / 2],
        [s * 0.46, H + 0.75, -L / 2 + 1.0],
        [s * 0.46, 0.85, L / 2 - 0.2],
      ];
      g.face(s > 0 ? f : [...f].reverse(), c);
      const b = f.map(([x, y, z]) => [x - s * 0.1, y, z]);
      g.face(s > 0 ? b.reverse() : b, mixc(c, '#1a1020', 0.2));
      g.rod([s * 0.43, 0.88, L / 2 - 0.2], [s * 0.43, H + 0.8, -L / 2 + 1.0], 0.07, 0.07, 6, c2);
      for (let i = 0; i < 9; i++) {
        const t = (i % 3) / 3,
          j = (i / 3) | 0,
          z = -L / 2 + 0.55 + (i % 3) * 0.75,
          y = 0.45 + j * 0.7;
        if (y > 2.6 - (z + L / 2) * 0.62) continue;
        const p = [
          [s * 0.475, y, z - 0.24],
          [s * 0.475, y + 0.26, z],
          [s * 0.475, y + 0.52, z + 0],
          [s * 0.475, y + 0.26, z + 0.24],
        ];
        const q = [
          [s * 0.475, y, z],
          [s * 0.475, y + 0.27, z + 0.24 * -s],
          [s * 0.475, y + 0.54, z],
          [s * 0.475, y + 0.27, z + 0.24 * s],
        ];
        g.face(q, j % 2 ? o.cini : c2);
      }
    }
    for (const s of [-1, 1]) {
      g.box(s * 0.47, 0, L / 2 - 0.12, 0.16, 2.35, 0.16, c2);
      for (const z of [-L / 2 + 0.1, -L / 2 + 1.0]) g.rod([s * 0.4, H, z], [s * 0.4, H + 1.35, z], 0.05, 0.05, 7, c2);
    }
    g.box(0, 2.3, L / 2 - 0.12, 1.12, 0.3, 0.22, c);
    g.face(
      sivri(0.9, 0.5, 5).map(([a, b]) => [a, b + 2.6, L / 2 - 0.01]),
      c2,
    );
    g.box(0, 2.38, L / 2, 0.7, 0.14, 0.03, o.cini);
    g.box(0, H + 1.3, -L / 2 + 0.55, 1.1, 0.14, 1.15, c2, { bottom: 1 });
    g.lathe(
      [
        [0.62, H + 1.42],
        [0.5, H + 1.55],
        [0.2, H + 2.35],
        [0.02, H + 2.8],
      ],
      8,
      o.cini,
      { z: -L / 2 + 0.55, flat: 1, gl: 0.3 },
    );
    g.lathe(
      [
        [0.03, H + 2.7],
        [0.07, H + 2.86],
        [0.02, H + 3.0],
        [0.001, H + 3.15],
      ],
      8,
      '#f0c04a',
      { z: -L / 2 + 0.55, gl: 1 },
    );
    return g;
  });
/** vaaz kürsüsü */
const kursu = k =>
  memo('kursu' + k, () => {
    const g = G(),
      o = IC[k];
    g.box(0, 0, 0, 1.1, 0.5, 1.0, o.ahsap);
    g.box(0, 0.5, 0, 1.0, 0.12, 0.9, o.hali3);
    for (const s of [-1, 1]) {
      g.box(s * 0.52, 0.5, 0, 0.07, 0.6, 0.95, mixc(o.ahsap, '#ffffff', 0.12));
      g.box(s * 0.52, 1.1, 0, 0.1, 0.07, 1.0, o.trim);
    }
    g.box(0, 0.5, -0.45, 1.1, 0.85, 0.07, mixc(o.ahsap, '#ffffff', 0.12));
    g.box(0, 0.5, 0.46, 1.1, 0.5, 0.07, mixc(o.ahsap, '#ffffff', 0.12));
    g.box(0, 1.0, 0.46, 1.14, 0.07, 0.14, o.trim);
    for (let i = 0; i < 4; i++) g.box(-0.39 + i * 0.26, 0.08, 0.51, 0.18, 0.34, 0.02, i % 2 ? o.cini : o.trim);
    g.box(0, 1.06, 0.42, 0.5, 0.04, 0.32, o.ahsap, { ry: 0 });
    g.box(0, 1.1, 0.42, 0.42, 0.04, 0.28, '#fff6e0');
    return g;
  });
/** halka avize ve zincirleri */
const avize = (R = 2.3) =>
  memo('avize' + R, () => {
    const g = G(),
      n = 18;
    for (const [q, y] of [
      [R, 0],
      [R * 0.5, 0.35],
    ])
      for (let i = 0; i < 28; i++) {
        const a = (i / 28) * 2 * PI,
          b = ((i + 1) / 28) * 2 * PI;
        g.rod([S(a) * q, y, C(a) * q], [S(b) * q, y, C(b) * q], 0.035, 0.035, 5, '#c9963a', { gl: 0.7 });
      }
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * PI;
      g.lathe(
        [
          [0.03, 0.02],
          [0.075, 0.1],
          [0.085, 0.2],
          [0.06, 0.26],
        ],
        8,
        '#fff0c4',
        { x: S(a) * R, z: C(a) * R, em: 0.85 },
      );
    }
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 2 * PI;
      g.lathe(
        [
          [0.03, 0.37],
          [0.07, 0.45],
          [0.08, 0.55],
          [0.055, 0.6],
        ],
        8,
        '#fff0c4',
        { x: S(a) * R * 0.5, z: C(a) * R * 0.5, em: 0.85 },
      );
      g.rod([S(a) * R, 0, C(a) * R], [S(a) * 0.1, 1.9, C(a) * 0.1], 0.01, 0.01, 3, '#a8803a');
    }
    g.rod([0, 1.85, 0], [0, 4, 0], 0.02, 0.02, 4, '#a8803a');
    return g;
  });
/** yer şamdanı, rahle, kitaplık, ayakkabılık, vakit levhası, tespihlik */
const samdan = () =>
  memo('yersamdan', () => {
    const g = G();
    g.lathe(
      [
        [0.3, 0],
        [0.28, 0.08],
        [0.1, 0.2],
        [0.07, 0.9],
        [0.12, 0.98],
        [0.2, 1.05],
        [0.16, 1.1],
      ],
      14,
      '#c9963a',
      { gl: 0.9 },
    );
    g.lathe(
      [
        [0.11, 1.1],
        [0.1, 1.75],
        [0.03, 1.78],
      ],
      12,
      '#fff6e0',
    );
    g.blob(0, 1.88, 0, [0.05, 0.1, 0.05], '#ffd98a', { em: 1, seg: 8, am: 0 });
    return g;
  });
export const rahle = (c = '#8a4f34') =>
  memo('rahle' + c, () => {
    const g = G();
    for (const s of [-1, 1]) {
      const q = G();
      q.box(0, 0, 0, 0.06, 0.62, 0.42, c);
      g.add(q, { x: s * 0.17, rz: s * 0.55 });
    }
    g.box(-0.13, 0.44, 0, 0.3, 0.035, 0.4, '#fffaf0', { ry: 0 });
    g.box(0.13, 0.44, 0, 0.3, 0.035, 0.4, '#fffaf0');
    g.box(0, 0.435, 0, 0.6, 0.02, 0.44, '#2f6f58');
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) g.box(s * 0.14, 0.478, -0.13 + i * 0.065, 0.2, 0.004, 0.02, '#5a5a66');
    return g;
  });
const kitaplik = k =>
  memo('kitaplik' + k, () => {
    const g = G(),
      o = IC[k],
      r = rng(4),
      cs = ['#2f6f58', '#8a2f36', '#27406f', '#c9963a', '#5a3f6a'];
    g.box(0, 0, 0, 1.9, 1.9, 0.4, o.ahsap);
    g.box(0, 1.9, 0, 2.02, 0.1, 0.5, o.trim);
    for (let j = 0; j < 3; j++) {
      g.box(0, 0.16 + j * 0.58, 0.06, 1.72, 0.5, 0.32, mixc(o.ahsap, '#1a1020', 0.45));
      let x = -0.8;
      while (x < 0.74) {
        const w = 0.08 + r() * 0.05,
          h = 0.32 + r() * 0.12;
        g.box(x + w / 2, 0.17 + j * 0.58, 0.12, w - 0.012, h, 0.24, cs[(r() * 5) | 0]);
        g.box(x + w / 2, 0.17 + j * 0.58 + h * 0.7, 0.242, w - 0.03, 0.03, 0.006, '#f0d9a0');
        x += w;
      }
    }
    return g;
  });
const raf = k =>
  memo('ayakkabilik' + k, () => {
    const g = G(),
      o = IC[k],
      r = rng(6),
      cs = ['#6b3f32', '#3a3f5a', '#a8603a', '#c8392f', '#4a6a4a'];
    g.box(0, 0, 0, 1.7, 0.05, 0.42, o.ahsap);
    for (const s of [-1, 1]) g.box(s * 0.83, 0, 0, 0.06, 0.86, 0.42, o.ahsap);
    for (const y of [0.4, 0.8]) g.box(0, y, 0, 1.7, 0.05, 0.42, mixc(o.ahsap, '#ffffff', 0.12));
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 4; i++)
        if (r() < 0.75)
          for (const s of [-1, 1]) g.blob(-0.6 + i * 0.4 + s * 0.07, 0.1 + j * 0.4, 0.04, [0.055, 0.05, 0.12], cs[(i + j * 2) % 5], { seg: 8, rows: 5, am: 0 });
    return g;
  });
const levha = k =>
  memo('levha' + k, () => {
    const g = G(),
      o = IC[k];
    g.box(0, 0, 0, 1.7, 1.15, 0.08, o.ahsap);
    g.box(0, 0.07, 0.03, 1.56, 1.01, 0.06, '#fff8e6');
    for (let i = 0; i < 5; i++) {
      g.cyl(-0.62 + i * 0.31, 0.62, 0.062, 0.12, 0.12, 0.0, 14, '#ffffff');
      const c = G();
      c.lathe(
        [
          [0.125, 0],
          [0.125, 0.02],
          [0.105, 0.025],
          [0.001, 0.025],
        ],
        16,
        '#ffffff',
      );
      g.add(c, { x: -0.62 + i * 0.31, y: 0.66, z: 0.062, rx: L90 });
      const a = i * 1.1;
      g.rod([-0.62 + i * 0.31, 0.66, 0.095], [-0.62 + i * 0.31 + S(a) * 0.07, 0.66 + C(a) * 0.07, 0.095], 0.008, 0.006, 4, '#2b2142');
      g.rod([-0.62 + i * 0.31, 0.66, 0.095], [-0.62 + i * 0.31 + S(a * 3) * 0.09, 0.66 + C(a * 3) * 0.09, 0.095], 0.006, 0.004, 4, '#e2574c');
      g.box(-0.62 + i * 0.31, 0.4, 0.065, 0.2, 0.05, 0.01, o.cini);
      g.box(-0.62 + i * 0.31, 0.3, 0.065, 0.14, 0.035, 0.01, '#8a7f90');
    }
    g.box(0, 0.92, 0.065, 0.9, 0.07, 0.01, o.cini3);
    return g;
  });
const tespihlik = () =>
  memo('tespihlik', () => {
    const g = G();
    g.lathe(
      [
        [0.22, 0],
        [0.2, 0.05],
        [0.04, 0.1],
        [0.04, 1.1],
        [0.06, 1.14],
      ],
      10,
      '#8a4f34',
    );
    const cs = ['#2f6f58', '#c8392f', '#27406f', '#e8c98a'];
    for (let q = 0; q < 4; q++) {
      const a = (q * PI) / 2 + 0.4;
      g.rod([0, 1.05, 0], [S(a) * 0.22, 1.08, C(a) * 0.22], 0.018, 0.015, 5, '#8a4f34');
      for (let i = 0; i < 15; i++) {
        const t = i / 14,
          y = 1.06 - S(t * PI) * 0.42,
          e = (t - 0.5) * 0.12;
        g.blob(S(a) * 0.2 + C(a) * e, y, C(a) * 0.2 - S(a) * e, 0.02, cs[q], { seg: 5, rows: 4, am: 0 });
      }
    }
    return g;
  });
/** ön duvar: yalnızca namaz kamerası içeriden baktığında görünür */
export const onDuvar = k => {
  const g = G(),
    o = IC[k],
    L = CW,
    H = 5.4;
  g.box(0, -0.1, 0.15, L, H + 0.1, 0.3, o.duvar, { ao: 0.8 });
  g.box(0, 0, -0.03, L, 0.22, 0.1, o.mermer);
  g.box(0, 2.04, -0.03, L, 0.12, 0.1, o.trim);
  const n = 28,
    f = (p, c) => g.face(p.reverse(), c, { gl: 0.5 });
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 4; j++) {
      const u = -L / 2 + ((i + 0.5) * L) / n,
        y = 0.22 + j * 0.45,
        w = L / n - 0.02,
        d = (i + j) % 2,
        m = y + 0.215;
      f(
        [
          [u - w / 2, y, -0.035],
          [u + w / 2, y, -0.035],
          [u + w / 2, y + 0.43, -0.035],
          [u - w / 2, y + 0.43, -0.035],
        ],
        d ? o.cini2 : mixc(o.cini, o.cini2, 0.12),
      );
      f(
        [
          [u, m - 0.13, -0.045],
          [u + 0.13, m, -0.045],
          [u, m + 0.13, -0.045],
          [u - 0.13, m, -0.045],
        ],
        d ? o.cini : o.cini2,
      );
    }
  const e = (w, h, x, y, z, c, q) =>
    g.face(
      sivri(w, h, 6).map(([a, b]) => [x - a, y + b, z]),
      c,
      q,
    );
  g.box(0, 0, -0.06, 2.7, 0.1, 0.2, o.mermer);
  e(2.7, 3.7, 0, 0, -0.09, o.mermer);
  e(2.2, 3.35, 0, 0, -0.1, o.trim);
  e(2.0, 3.2, 0, 0, -0.11, o.hali3);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++)
      g.face(
        [
          [s * (0.06 + i * 0.19) + 0.08, 0.06, -0.13],
          [s * (0.06 + i * 0.19) - 0.08, 0.06, -0.13],
          [s * (0.06 + i * 0.19) - 0.08, 2.1 - i * 0.16, -0.13],
          [s * (0.06 + i * 0.19) + 0.08, 2.1 - i * 0.16, -0.13],
        ],
        mixc(o.hali, '#1a1020', i % 2 ? 0.1 : 0.28),
      );
    for (const x of [3.2, 5.6]) {
      e(1.3, 2.0, s * x, 2.7, -0.02, o.mermer);
      e(1.05, 1.75, s * x, 2.8, -0.03, o.renk[(x > 4) + 0], { em: 0.45 });
    }
  }
  return g;
};
export function camiIc(W, k) {
  const o = IC[k],
    X = CW / 2,
    Z = CD / 2,
    P = (g, x, z, ry = 0, b = 0, y = 0) => W.put(g, x, z, { y, ry, ...(Array.isArray(b) ? { box: b } : b ? { col: b } : {}) });
  P(kabuk(k), 0, 0);
  P(mihrap(k), 0, -Z + 0.3, 0, [3, 0.7]);
  P(minber(k), 4.55, -Z + 2.35, 0, [1.1, 4.3]);
  P(kursu(k), -4.6, -Z + 1.25, 0, [1.2, 1.1]);
  for (const s of [-1, 1]) P(samdan(), s * 2.0, -Z + 0.75, 0, 0.3);
  const f = memo('camisutun' + k, () => {
    const g = G();
    sutun(g, 0, 0, 5.3, 0.27, o.mermer, o.trim);
    return g;
  });
  for (const x of [-6.45, 6.45]) for (const z of [-2.3, 2.7]) P(f, x, z, 0, 0.42);
  P(kitaplik(k), -X + 0.3, 1.0 - 0.75, L90, [2, 0.55]);
  P(rahle(o.ahsap), -X + 1.35, 1.25, L90, 0.3);
  P(raf(k), -3.4, Z - 0.32, PI, [1.75, 0.5]);
  P(raf(k), 3.4, Z - 0.32, PI, [1.75, 0.5]);
  P(levha(k), X - 0.12, 0.2, R90, 0, 1.0);
  P(tespihlik(), X - 0.55, 4.6, 0, 0.25);
  W.avize = W.mesh(avize(1.9), 0, 4.35, -1.6);
  W.glow(0, 4.5, -1.6, '#ffd98a', 4.4, 0.28);
  W.glow(0, 1.45, -Z + 0.8, '#ffe0a0', 1.0, 0.5);
  for (const s of [-1, 1]) W.glow(s * 2, 1.92, -Z + 0.75, '#ffc46a', 1.0, 0.6);
}
