// Yöre evleri ve eşyaları: her şehrin kendi yapı geleneği (tümü özgün, kodla üretilir). Ön yüz +z yönüdür
import { Geo, rng, mixc, col } from './kit.js';
import { memo, tiled, win, egik, mahya, koseTas } from './props.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  G = () => new Geo();
const W1 = '#a8703f',
  W2 = '#7a4f38',
  W3 = '#c9965f',
  DM = '#4a4048';
/** yuvarlak kemerli çerçeve: sağ alttan yukarı, sola */
const kem = (w, h, n = 8) => {
  const P = [
      [-w / 2, 0],
      [w / 2, 0],
    ],
    hs = h - w / 2;
  for (let i = 0; i <= n; i++) {
    const a = (PI * i) / n;
    P.push([(w / 2) * C(a), hs + (w / 2) * S(a)]);
  }
  return P;
};
const F3 = (g, P, z, c, o) =>
  g.face(
    P.map(([x, y]) => [x, y, z]),
    c,
    o,
  );
/** kemerli pencere ya da kapı */
export const kemer = (g, x, y, z, w, h, ry, o = {}) => {
  const q = G();
  q.box(0, -0.06, 0.02, w + 0.34, 0.08, 0.16, o.fr || '#cfae7c');
  F3(q, kem(w + 0.3, h + 0.17), 0.035, o.fr || '#cfae7c', { m: 'kaya' });
  if (o.cift) F3(q, kem(w + 0.5, h + 0.3), 0.02, o.cift);
  F3(q, kem(w, h), 0.06, o.kapi || o.cam || '#ffd98a', o.kapi ? { m: 'tahta' } : { em: 0.75, m: 'cam' });
  if (o.kapi) {
    for (const s of [-1, 1]) q.box(s * w * 0.24, 0.05, 0.075, w * 0.4, h * 0.62, 0.03, mixc(o.kapi, '#ffffff', 0.14));
    q.blob(w * 0.1, h * 0.4, 0.11, 0.045, '#f6c945', { seg: 6, rows: 4, am: 0 });
  } else {
    q.box(0, 0, 0.07, 0.045, h - 0.04, 0.03, o.mil || '#7a4f38');
    q.box(0, h * 0.5, 0.07, w, 0.045, 0.03, o.mil || '#7a4f38');
  }
  if (o.kepenk) for (const s of [-1, 1]) q.box(s * (w * 0.74 + 0.12), 0, 0.03, w * 0.46, h - 0.12, 0.05, o.kepenk);
  g.add(q, { x, y, z, ry });
};
/** kesme taş duvar: taş dokulu kutu, köşelerinde iri taşlar */
const tas = (g, x, y, z, w, h, d, L, sd, n = 10) => {
  g.box(x, y, z, w, h, d, mixc(L[0], L[1], 0.5), { ao: 0.8, m: 'tas' });
  koseTas(g, x, y, z, w, d, h, L, { b: 0.36, t: 0.035 });
};
/** x eksenine dik yuvarlak kapak */
const kapak = (g, x, y, z, r, s, c) => {
  const q = G();
  q.cyl(0, 0, 0, r, r, 0.012, 16, c);
  g.add(q, { x, y, z, rz: (-s * PI) / 2 });
};
/** beşik çatı: mahya x boyunca. L renk dizisi (ilki asıl renk) */
const besik = (g, x, y, z, w, d, h, L, o = {}) => {
  const Z = d / 2,
    X = w / 2,
    c = mixc(L[0], L[1], 0.5);
  for (const s of [-1, 1])
    egik(g, [x - s * X, y + 0.07, z + s * Z], [x + s * X, y + 0.07, z + s * Z], [x - s * X, y + h + 0.02, z], [x + s * X, y + h + 0.02, z], c, { kal: 0.04 });
  const ek = o.eave || W2;
  for (const s of [-1, 1]) {
    const q = [
      [x - X, y, z + s * Z],
      [x + X, y, z + s * Z],
      [x + X, y + h - 0.05, z],
      [x - X, y + h - 0.05, z],
    ];
    g.face(s > 0 ? [...q].reverse() : q, ek, { ao: [0.7, 0.7, 0.7, 0.7], m: 'tahta' });
    g.box(x, y - 0.03, z + s * Z, w, 0.12, 0.06, ek, { m: 'ahsap', keskin: 1 });
  }
  for (const s of [-1, 1]) {
    const B = [
      [x + s * (X - (o.ic || 0.35)), y, z + Z],
      [x + s * (X - (o.ic || 0.35)), y, z - Z],
      [x + s * (X - (o.ic || 0.35)), y + h, z],
    ];
    g.face(s > 0 ? B : [...B].reverse(), o.alin || '#e6d9c2');
    if (o.arka !== 0) g.face(s > 0 ? [...B].reverse() : B, ek);
    for (const e of [-1, 1]) g.rod([x + s * X, y, z + e * Z], [x + s * X, y + h, z], 0.06, 0.06, 4, o.eave || W2);
  }
  g.face(
    [
      [x - X, y, z + Z],
      [x - X, y, z - Z],
      [x + X, y, z - Z],
      [x + X, y, z + Z],
    ],
    o.eave || W2,
    { ao: [0.6, 0.6, 0.6, 0.6] },
  );
  mahya(g, [[x - X, y + h + 0.03, z], [x + X, y + h + 0.03, z]], mixc(L[0], '#2a1a28', 0.2), 0.09);
};
/** etli yaprak: kökten a yönüne L uzunlukta; orta damardan hafifçe katlanır, ucu sarkar */
const yaprak = (g, p, a, L, w, kalk, sark, c, c2) => {
  const x = S(a),
    z = C(a),
    P = (t, k) => [p[0] + x * L * t + z * w * k, p[1] + kalk * S(t * 2.4) + sark * t * t + Math.abs(k) * w * 0.35, p[2] + z * L * t - x * w * k],
    E = [0.12, 0.85, 1, 0.62, 0];
  for (let i = 0; i < 4; i++) {
    const t = i / 4,
      u = (i + 1) / 4,
      A = P(t, 0),
      B = P(u, 0),
      l = P(t, -E[i]),
      m = P(u, -E[i + 1]),
      o = P(t, E[i]),
      n = P(u, E[i + 1]);
    for (const [f, k] of [
      [[A, o, n, B], c],
      [[l, A, B, m], c],
      [[B, n, o, A], c2],
      [[m, B, A, l], c2],
    ])
      g.face(f[0] === f[3] || (i === 3 && k) ? f.filter((v, i, F) => !i || v.some((q, j) => Math.abs(q - F[i - 1][j]) > 1e-6)) : f, k);
  }
};
/** beş taç yapraklı küçük çiçek: yer, baktığı yön, yarıçap */
const cicek = (g, p, n, R, c, k = 0) => {
  const l = Math.hypot(...n) || 1,
    N = n.map(q => q / l),
    U = Math.abs(N[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0],
    X = [U[1] * N[2] - U[2] * N[1], U[2] * N[0] - U[0] * N[2], U[0] * N[1] - U[1] * N[0]],
    Y = [N[1] * X[2] - N[2] * X[1], N[2] * X[0] - N[0] * X[2], N[0] * X[1] - N[1] * X[0]],
    Q = (a, r, h) => [0, 1, 2].map(i => p[i] + (X[i] * S(a) + Y[i] * C(a)) * r + N[i] * h);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.283 + k;
    g.face([Q(a, R * 0.12, 0), Q(a - 0.48, R * 0.74, R * 0.26), Q(a, R, R * 0.16), Q(a + 0.48, R * 0.74, R * 0.26)].reverse(), mixc(c, '#ffffff', 0.12 + (i % 2) * 0.08));
    g.face([Q(a, R * 0.12, 0), Q(a - 0.48, R * 0.74, R * 0.26), Q(a, R, R * 0.16), Q(a + 0.48, R * 0.74, R * 0.26)], mixc(c, '#3a1030', 0.22));
  }
  g.blob(...Q(0, 0, R * 0.12), R * 0.2, '#ffd75a', { seg: 5, rows: 3, am: 0 });
};
export const saksi = (c = '#e8443a', v = 0) =>
  memo('saksi' + c + v, () => {
    const g = G(),
      r = rng(v + 4);
    g.lathe(
      [
        [0.13, 0],
        [0.19, 0.26],
        [0.22, 0.27],
        [0.22, 0.33],
        [0.16, 0.33],
      ],
      9,
      ['#c8653a', '#e6dccb', '#3f7fa8'][v % 3],
    );
    for (let i = 0; i < 4; i++) g.blob((r() - 0.5) * 0.2, 0.42 + r() * 0.1, (r() - 0.5) * 0.2, 0.13, '#7fb35e', { c2: '#3f7a44', seg: 7, rows: 5, sway: 0.1 });
    g.cyl(0, 0.3, 0, 0.17, 0.17, 0.02, 9, '#5a4030');
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4 + r() * 0.5,
        q = 0.05 + r() * 0.17,
        x = S(a) * q,
        z = C(a) * q;
      cicek(g, [x, 0.57 + r() * 0.12 - q * 0.35, z], [x * 2.6, 0.55, z * 2.6], 0.062 + r() * 0.014, c, i);
    }
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9 + v;
      yaprak(g, [S(a) * 0.12, 0.36, C(a) * 0.12], a, 0.2, 0.05, 0.05, -0.05, '#86bd62', '#4f8a42');
    }
    return g;
  });
/** begonvil: duvardan sarkan öbek */
const begonvil = (g, x, y, z, w, h, sd, c = '#d8428f') => {
  const r = rng(sd);
  for (let i = 0; i < 11; i++) {
    const u = (r() - 0.5) * w,
      v = -r() * r() * h;
    g.blob(x + u, y + v, z + r() * 0.1, 0.17 + r() * 0.1, i % 3 ? c : '#f06fb0', { c2: '#8f2f6f', seg: 7, rows: 4, am: 0.2, seed: i + sd, sway: 0.02, yap: 4 });
  }
  for (let i = 0; i < 6; i++) g.blob(x + (r() - 0.5) * w, y + 0.06 - r() * h * 0.5, z, 0.16, '#6fae58', { c2: '#3f7a44', seg: 6, rows: 4, seed: i });
};
// ---------- evler ----------
/** Trakya: alçak, badanalı, hayatlı ev */
export const trakyaEv = (o = {}) =>
  memo('trakya' + JSON.stringify(o), () => {
    const { c = '#fffaf0', b = '#3f7fc0', seed = 1 } = o,
      g = G(),
      w = 5.6,
      d = 3.2,
      h = 2.05;
    g.box(0, -0.8, 0.3, w + 0.3, 1.0, d + 1.5, '#a99c90');
    g.box(0, 0.2, 0, w, h, d, c, { ao: 0.84 });
    for (const s of [-1, 1]) {
      g.box(0, 0.2, s * (d / 2 + 0.01), w + 0.02, 0.42, 0.03, b);
      g.box(s * (w / 2 + 0.01), 0.2, 0, 0.03, 0.42, d + 0.02, b);
    }
    g.box(-0.2, 0.2, d / 2 + 0.02, 0.96, 1.55, 0.08, '#fff');
    g.box(-0.2, 0.2, d / 2 + 0.05, 0.8, 1.45, 0.08, b);
    g.blob(0.05, 0.9, d / 2 + 0.11, 0.04, '#f6c945', { seg: 5, rows: 4 });
    for (const x of [-1.85, 1.55]) win(g, x, 0.95, d / 2 + 0.03, 0.62, 0.72, 0, { shut: b, fr: '#ffffff', fl: 1 });
    for (const s of [-1, 1]) win(g, s * (w / 2 + 0.03), 0.95, 0, 0.6, 0.7, (s * PI) / 2, { shut: b, fr: '#ffffff' });
    win(g, 0, 0.95, -d / 2 - 0.03, 0.6, 0.7, PI, { fr: '#ffffff' });
    for (const x of [-2.6, -1.0, 1.0, 2.6]) {
      g.rod([x, 0.1, d / 2 + 0.95], [x, h + 0.16, d / 2 + 0.95], 0.07, 0.06, 6, W1);
      g.rod([x, h - 0.22, d / 2 + 0.95], [x + (x < 0 ? 0.28 : -0.28), h + 0.14, d / 2 + 0.95], 0.04, 0.04, 4, W1);
    }
    for (const x of [-1.8, 1.8]) for (const y of [0.4, 0.68]) g.box(x, y, d / 2 + 0.95, 1.55, 0.07, 0.06, W1);
    tiled(g, 0, h + 0.24, 0.42, w + 0.9, d + 1.75, 1.05, '#d9674c', { eave: W2 });
    g.box(1.5, h + 0.7, -0.5, 0.42, 0.95, 0.42, c, { top: '#6a5a58' });
    g.box(1.5, h + 1.64, -0.5, 0.54, 0.1, 0.54, '#c0603f');
    // kapı önünde kuruyan biber ve mısır dizileri
    const r = rng(seed);
    for (let k = 0; k < 3; k++) {
      const x = -2.35 + k * 0.34;
      for (let i = 0; i < 6; i++)
        g.blob(x + (r() - 0.5) * 0.07, h - 0.05 - i * 0.13, d / 2 + 0.97, [0.055, 0.08, 0.055], k === 1 ? '#f0b83a' : '#d8332a', { seg: 5, rows: 4, am: 0 });
    }
    return g;
  });
/** Ege: beyaz küp ev, dış merdiven, begonvil */
export const egeEv = (o = {}) =>
  memo('ege' + JSON.stringify(o), () => {
    const { b = '#2f7fc0', cc = '#d8428f', seed = 1 } = o,
      g = G(),
      A = '#fffdf6',
      B = '#eef1ee',
      w = 4.3,
      d = 3.8,
      h = 2.5;
    g.box(0, -0.8, 0, w + 0.2, 1.0, d + 0.2, '#d9d3c6');
    g.box(0, 0.1, 0, w, h, d, A, { ao: 0.86, top: B });
    const kor = (x, z, W, D, y) => {
      for (const s of [-1, 1]) {
        g.box(x, y, z + s * (D / 2 - 0.08), W, 0.3, 0.16, A);
        g.box(x + s * (W / 2 - 0.08), y, z, 0.16, 0.3, D, A);
      }
    };
    kor(0, 0, w, d, h + 0.1);
    g.box(-0.75, h + 0.1, -0.55, 2.5, 2.05, 2.5, A, { ao: 0.9, top: B });
    kor(-0.75, -0.55, 2.5, 2.5, h + 2.15);
    // dış merdiven
    for (let i = 0; i < 9; i++) g.box(w / 2 + 0.38, 0, d / 2 - 0.25 - i * 0.36, 0.76, 0.28 * (i + 1) + 0.06, 0.37, i % 2 ? A : B);
    g.box(w / 2 + 0.8, 0, d / 2 - 0.25 - 3.3, 0.1, h + 0.3, 0.5, A);
    kemer(g, -0.35, 0.1, d / 2, 0.86, 1.72, 0, { kapi: b, fr: '#ffffff', cift: '#cfe0ea' });
    g.box(-0.35, 0, d / 2 + 0.3, 1.3, 0.14, 0.6, '#d9d3c6');
    win(g, 1.25, 0.85, d / 2 + 0.02, 0.55, 0.74, 0, { shut: b, fr: b, fl: 1 });
    win(g, -1.55, 0.85, d / 2 + 0.02, 0.5, 0.74, 0, { shut: b, fr: b });
    win(g, -0.75, h + 0.75, 0.72, 0.55, 0.76, 0, { shut: b, fr: b, fl: 1 });
    win(g, -w / 2 - 0.02, 0.9, 0, 0.5, 0.72, -PI / 2, { shut: b, fr: b });
    win(g, 0, 0.9, -d / 2 - 0.02, 0.5, 0.72, PI, { shut: b, fr: b });
    begonvil(g, -0.6, 2.45, d / 2 + 0.12, 2.5, 1.0, seed * 7, cc);
    begonvil(g, w / 2 - 0.3, h + 0.5, d / 2 + 0.05, 1.0, 1.3, seed * 7 + 3, cc);
    g.rod([-1.75, 0, d / 2 + 0.15], [-1.5, 2.4, d / 2 + 0.1], 0.06, 0.04, 5, '#8a6a4a');
    g.box(-1.35, h + 2.4, -1.1, 0.4, 0.55, 0.4, A);
    g.box(-1.35, h + 2.95, -1.1, 0.3, 0.12, 0.3, '#c8653a');
    return g;
  });
/** Kapadokya: sarı kesme taş, kemerli ön yüz */
export const kapadokyaEv = (o = {}) =>
  memo('kapadokya' + JSON.stringify(o), () => {
    const { seed = 1, k = '#8f4a3a' } = o,
      g = G(),
      L = ['#e9c993', '#f0d6a6', '#deb87e', '#e4c08a'],
      w = 5,
      d = 4,
      h = 2.7;
    g.box(0, -0.8, 0, w + 0.2, 1.0, d + 0.2, '#c9a472');
    tas(g, 0, 0.1, 0, w, h, d, L, seed + 3, 9);
    g.box(0, h + 0.02, 0, w + 0.24, 0.16, d + 0.24, '#f3ddb4');
    g.box(0, h - 0.32, d / 2 + 0.02, w + 0.06, 0.1, 0.1, '#f3ddb4');
    tas(g, 0.5, h + 0.18, -0.3, 3.6, 2.2, d - 0.8, L, seed + 9, 8);
    g.box(0.5, h + 2.38, -0.3, 3.84, 0.16, d - 0.56, '#f3ddb4');
    g.box(0.5, h + 2.54, -0.3, 3.5, 0.18, d - 0.95, '#dcb983');
    kemer(g, -1.35, 0.1, d / 2 + 0.02, 1.05, 1.95, 0, { kapi: k, fr: '#f6e4c0', cift: '#d4aa70' });
    for (const x of [0.3, 1.55]) kemer(g, x, 0.85, d / 2 + 0.02, 0.58, 1.1, 0, { fr: '#f6e4c0', cift: '#d4aa70' });
    for (const x of [-0.55, 0.5, 1.55]) kemer(g, x, h + 0.72, d / 2 - 0.69, 0.5, 1.08, 0, { fr: '#f6e4c0', cift: '#d4aa70' });
    for (const s of [-1, 1]) kemer(g, s * (w / 2 + 0.02), 0.9, -0.2, 0.55, 1.05, (s * PI) / 2, { fr: '#f6e4c0' });
    kemer(g, 0.3, 0.9, -d / 2 - 0.02, 0.55, 1.05, PI, { fr: '#f6e4c0' });
    for (let i = 0; i < 7; i++) {
      const x = -2.1 + i * 0.7;
      g.blob(x, h - 0.12, d / 2 + 0.06, 0.08, '#d4aa70', { seg: 6, rows: 4, am: 0 });
    }
    for (let i = 0; i < 4; i++)
      g.lathe(
        [
          [0.1, 0],
          [0.15, 0.14],
          [0.07, 0.27],
          [0.1, 0.32],
        ],
        7,
        ['#c8653a', '#a8503a'][i % 2],
        { x: -2.1 + i * 0.3, y: h + 0.18, z: 1.55 - (i % 2) * 0.2 },
      );
    return g;
  });
/** Mardin: bal rengi taş, oymalı kemerler, teras */
export const mardinEv = (o = {}) =>
  memo('mardin' + JSON.stringify(o), () => {
    const { seed = 1, k = '#5f3f2f' } = o,
      g = G(),
      L = ['#e0b26f', '#ebc487', '#d4a25e', '#e6bb7a'],
      w = 5.6,
      d = 4.4,
      h = 2.9,
      K = '#f6ddae';
    g.box(0, -0.8, 0, w + 0.2, 1.0, d + 0.2, '#b88a54');
    tas(g, 0, 0.1, 0, w, h, d, L, seed + 5, 10);
    const pet = (x, z, W, D, y) => {
      for (const s of [-1, 1]) {
        g.box(x, y + 0.3, z + s * (D / 2 - 0.06), W, 0.09, 0.14, K);
        g.box(x + s * (W / 2 - 0.06), y + 0.3, z, 0.14, 0.09, D, K);
        const n = Math.round(W / 0.42),
          m = Math.round(D / 0.42);
        for (let i = 0; i <= n; i++) g.box(x - W / 2 + 0.06 + ((W - 0.12) * i) / n, y, z + s * (D / 2 - 0.06), 0.13, 0.31, 0.11, i % 2 ? K : '#d4a25e');
        for (let i = 1; i < m; i++) g.box(x + s * (W / 2 - 0.06), y, z - D / 2 + (D * i) / m, 0.11, 0.31, 0.13, i % 2 ? K : '#d4a25e');
      }
    };
    g.box(0, h + 0.02, 0, w + 0.2, 0.14, d + 0.2, K);
    pet(0, 0, w + 0.1, d + 0.1, h + 0.16);
    tas(g, -0.95, h + 0.16, -0.45, 3.4, 2.5, 3.2, L, seed + 11, 8);
    g.box(-0.95, h + 2.66, -0.45, 3.6, 0.13, 3.4, K);
    pet(-0.95, -0.45, 3.5, 3.3, h + 2.79);
    kemer(g, 0, 0.1, d / 2 + 0.02, 1.1, 2.1, 0, { kapi: k, fr: K, cift: '#c08f4c' });
    for (const x of [-1.85, 1.85]) kemer(g, x, 0.95, d / 2 + 0.02, 0.62, 1.25, 0, { fr: K, cift: '#c08f4c' });
    for (const x of [-1.75, -0.15]) kemer(g, x, h + 0.75, 1.17, 0.56, 1.25, 0, { fr: K, cift: '#c08f4c' });
    g.box(-0.95, h + 0.62, 1.24, 2.9, 0.1, 0.1, K);
    for (const s of [-1, 1]) kemer(g, s * (w / 2 + 0.02), 1, 0, 0.6, 1.2, (s * PI) / 2, { fr: K });
    kemer(g, 0, 1, -d / 2 - 0.02, 0.6, 1.2, PI, { fr: K });
    for (let i = 0; i < 9; i++) {
      const x = -2.4 + i * 0.6;
      g.face(
        [
          [x - 0.16, h - 0.2, d / 2 + 0.04],
          [x, h - 0.42, d / 2 + 0.04],
          [x + 0.16, h - 0.2, d / 2 + 0.04],
          [x, h + 0.02, d / 2 + 0.04],
        ],
        i % 2 ? K : '#c08f4c',
      );
    }
    for (let i = 0; i < 8; i++) g.box(w / 2 + 0.32, 0, d / 2 - 0.4 - i * 0.38, 0.64, 0.36 * (i + 1), 0.39, i % 2 ? '#d4a25e' : '#e0b26f');
    return g;
  });
/** Erzurum: taş duvar arasında ahşap hatıllar, kalın kar */
export const erzurumEv = (o = {}) =>
  memo('erzurum' + JSON.stringify(o), () => {
    const { seed = 1, k = '#7a3f34' } = o,
      g = G(),
      L = ['#8a8794', '#9d9aa6', '#7a7886', '#aaa6b0'],
      w = 5.2,
      d = 4.2,
      h = 2.4,
      AH = '#6a4632';
    g.box(0, -0.8, 0, w + 0.2, 1.0, d + 0.2, '#6f6c7a');
    tas(g, 0, 0.1, 0, w, h, d, L, seed + 7, 9);
    for (const y of [0.75, 1.5, 2.3]) {
      for (const s of [-1, 1]) {
        g.box(0, y, s * (d / 2 + 0.02), w + 0.1, 0.12, 0.06, AH);
        g.box(s * (w / 2 + 0.02), y, 0, 0.06, 0.12, d + 0.1, AH);
      }
    }
    g.box(0, h + 0.1, 0, w + 0.3, 1.75, d + 0.3, '#e6d9c4', { ao: 0.84, bottom: 1 });
    for (const sx of [-1, 0, 1]) for (const s of [-1, 1]) g.box(sx * (w / 2 + 0.1), h + 0.1, s * (d / 2 + 0.16), 0.16, 1.75, 0.06, AH);
    for (const s of [-1, 1]) {
      g.box(0, h + 0.1, s * (d / 2 + 0.16), w + 0.34, 0.13, 0.07, AH);
      g.box(0, h + 1.72, s * (d / 2 + 0.16), w + 0.34, 0.13, 0.07, AH);
    }
    g.box(-1.2, 0.1, d / 2 + 0.04, 1.1, 1.72, 0.1, AH);
    g.box(-1.2, 0.1, d / 2 + 0.08, 0.9, 1.6, 0.09, k);
    g.blob(-0.88, 0.9, d / 2 + 0.15, 0.045, '#f6c945', { seg: 5 });
    g.box(-1.2, 0, d / 2 + 0.4, 1.5, 0.16, 0.8, '#c9c6d0', { top: '#ffffff' });
    win(g, 1.1, 0.95, d / 2 + 0.04, 0.5, 0.58, 0, { fr: AH });
    for (const x of [-1.45, 0, 1.45]) win(g, x, h + 0.6, d / 2 + 0.17, 0.5, 0.72, 0, { fr: AH, shut: k });
    for (const s of [-1, 1]) for (const z of [-0.95, 0.95]) win(g, s * (w / 2 + 0.17), h + 0.6, z, 0.5, 0.72, (s * PI) / 2, { fr: AH });
    for (const x of [-1, 1]) win(g, x, h + 0.6, -d / 2 - 0.17, 0.5, 0.72, PI, { fr: AH });
    // karlı çatı
    const y = h + 1.85;
    g.box(0, y, 0, w + 1.1, 0.14, d + 1.1, AH, { bottom: 1 });
    g.box(0, y + 0.14, 0, w + 1.2, 0.5, d + 1.2, '#f3f9ff', { taper: 0.84, top: '#ffffff', gl: 0.25 });
    g.blob(0, y + 0.5, 0, [w * 0.5, 0.42, d * 0.46], '#ffffff', { c2: '#dfeefb', am: 0.1, seg: 14, seed });
    g.box(1.5, y + 0.3, -0.7, 0.52, 1.15, 0.52, '#8a8794');
    g.box(1.5, y + 1.42, -0.7, 0.66, 0.12, 0.66, '#ffffff');
    const r = rng(seed + 2);
    for (let i = 0; i < 16; i++) {
      const x = -w / 2 - 0.4 + (i * (w + 0.8)) / 15,
        l = 0.16 + r() * 0.34;
      g.lathe(
        [
          [0.001, -l],
          [0.045, 0],
        ],
        5,
        '#cfeeff',
        { x, y: y + 0.1, z: d / 2 + 0.52, gl: 1, em: 0.12 },
      );
    }
    return g;
  });
/** Karadeniz: taş zemin, göz dolma ahşap kat, hartama çatı */
export const karadenizEv = (o = {}) =>
  memo('karadeniz' + JSON.stringify(o), () => {
    const { seed = 1, k = '#3f7f6a' } = o,
      g = G(),
      L = ['#8f9088', '#a4a59b', '#7f8078', '#b3b3a8'],
      w = 5.4,
      d = 4.2,
      h = 1.7,
      AH = '#5a3c2a';
    g.box(0, -0.9, 0, w + 0.2, 1.1, d + 0.2, '#77786f');
    tas(g, 0, 0.1, 0, w, h, d, L, seed + 1, 9);
    const y = h + 0.1,
      W = w + 0.7,
      D = d + 0.7,
      H = 2.0;
    g.box(0, y, 0, W, H, D, AH, { bottom: 1, ao: 0.8 });
    const goz = (ry, U, Z, sk) => {
      const q = G(),
        n = Math.round(U / 0.5),
        u = U / n;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 4; j++) {
          const x = -U / 2 + (i + 0.5) * u,
            yy = y + 0.16 + j * 0.45;
          if (sk(x, j)) continue;
          q.box(x, yy, Z, u - 0.13, 0.33, 0.05, (i + j) % 3 ? '#e9e2d2' : '#cfc6b4', { ao: 0.92 });
        }
      g.add(q, { ry });
    };
    const pen = [-1.75, 0, 1.75];
    goz(0, W, D / 2, (x, j) => (j === 1 || j === 2) && pen.some(p => Math.abs(p - x) < 0.52));
    goz(PI, W, D / 2, (x, j) => (j === 1 || j === 2) && pen.some(p => Math.abs(p - x) < 0.52));
    for (const s of [-1, 1]) goz((s * PI) / 2, D, W / 2, (x, j) => (j === 1 || j === 2) && Math.abs(Math.abs(x) - 1.1) < 0.5);
    for (const x of pen) {
      win(g, x, y + 0.62, D / 2 + 0.03, 0.6, 0.78, 0, { fr: '#8a5f42' });
      win(g, x, y + 0.62, -D / 2 - 0.03, 0.6, 0.78, PI, { fr: '#8a5f42' });
    }
    for (const s of [-1, 1]) for (const z of [-1.1, 1.1]) win(g, s * (W / 2 + 0.03), y + 0.62, z, 0.6, 0.78, (s * PI) / 2, { fr: '#8a5f42' });
    g.box(-1.1, 0.1, d / 2 + 0.04, 1.2, 1.55, 0.1, AH);
    g.box(-1.1, 0.1, d / 2 + 0.08, 1.0, 1.44, 0.09, k);
    g.blob(-0.72, 0.8, d / 2 + 0.15, 0.045, '#f6c945', { seg: 5 });
    win(g, 1.3, 0.7, d / 2 + 0.04, 0.5, 0.5, 0, { fr: AH });
    g.box(-1.1, 0, d / 2 + 0.4, 1.6, 0.16, 0.8, '#9d9e94');
    besik(g, 0, y + H, 0, W + 1.2, D + 1.4, 1.5, ['#7a6a5c', '#8a7a6a', '#6b5c50', '#94836f'], { eave: AH, alin: '#6a4a36', ic: 0.6 });
    g.box(1.6, y + H + 0.4, -0.8, 0.5, 1.5, 0.5, '#8f9088');
    g.box(1.6, y + H + 1.9, -0.8, 0.64, 0.12, 0.64, '#5a4a48');
    const r = rng(seed);
    for (let k = 0; k < 4; k++) {
      const x = -2.3 + k * 0.26;
      for (let i = 0; i < 4; i++) g.blob(x, y - 0.16 - i * 0.15, D / 2 + 0.02, [0.06, 0.09, 0.06], '#f0c04a', { seg: 5, rows: 4, am: 0 });
    }
    for (let i = 0; i < 5; i++) g.blob(-W / 2 + r() * W, y + H + 0.25 + r() * 0.5, (D / 2) * 0.8, [0.3, 0.08, 0.24], '#7fae4f', { seg: 7, rows: 4, am: 0.2 });
    return g;
  });
/** Kastamonu/Bolu: çantı (geçme kütük) ev, dik çatı */
export const cantiEv = (o = {}) =>
  memo('canti' + JSON.stringify(o), () => {
    const { seed = 1, k = '#b8503a' } = o,
      g = G(),
      w = 5.2,
      d = 4.2,
      L = ['#a8764a', '#b98555', '#946440'],
      n = 8,
      R = 0.165;
    tas(g, 0, -0.7, 0, w + 0.3, 1.15, d + 0.3, ['#8f8a80', '#a39d92', '#7f7a72'], seed + 2, 7);
    const r = rng(seed);
    for (let j = 0; j < n; j++) {
      const y = 0.62 + j * R * 2,
        c = L[(r() * 3) | 0];
      for (const s of [-1, 1]) {
        g.rod([-w / 2 - 0.28, y, (s * d) / 2], [w / 2 + 0.28, y, (s * d) / 2], R, R, 7, c);
        g.rod([(s * w) / 2, y + R * 0.5, -d / 2 - 0.28], [(s * w) / 2, y + R * 0.5, d / 2 + 0.28], R, R, 7, L[(j + 1) % 3]);
        for (const e of [-1, 1]) {
          g.blob(e * (w / 2 + 0.28), y, (s * d) / 2, [0.03, R, R], '#e0bd8a', { seg: 7, rows: 5, am: 0 });
          g.blob((s * w) / 2, y + R * 0.5, e * (d / 2 + 0.28), [R, R, 0.03], '#e0bd8a', { seg: 7, rows: 5, am: 0 });
        }
      }
    }
    g.box(0, 0.45, 0, w - 0.1, 2.75, d - 0.1, '#7a5236');
    g.box(-1.1, 0.45, d / 2 + 0.14, 1.1, 1.75, 0.12, W2);
    g.box(-1.1, 0.45, d / 2 + 0.19, 0.9, 1.62, 0.09, k);
    g.blob(-0.78, 1.2, d / 2 + 0.26, 0.045, '#f6c945', { seg: 5 });
    g.box(-1.1, 0, d / 2 + 0.75, 1.7, 0.2, 1.0, '#8f8a80');
    g.box(-1.1, 0.2, d / 2 + 0.5, 1.4, 0.22, 0.6, '#a39d92');
    win(g, 1.1, 1.15, d / 2 + 0.18, 0.74, 0.84, 0, { fr: W2, shut: k, fl: 1 });
    for (const s of [-1, 1]) win(g, s * (w / 2 + 0.18), 1.15, 0, 0.7, 0.84, (s * PI) / 2, { fr: W2, shut: k });
    win(g, 0, 1.15, -d / 2 - 0.18, 0.7, 0.84, PI, { fr: W2 });
    besik(g, 0, 3.15, 0, w + 1.5, d + 1.7, 2.3, ['#8a5f42', '#7a5238', '#9a6d4c', '#6b4732'], { eave: '#5a3c2a', alin: '#a8764a', ic: 0.7, n: 7 });
    win(g, w / 2 + 0.08, 3.6, 0, 0.55, 0.7, PI / 2, { fr: W2 });
    win(g, -w / 2 - 0.08, 3.6, 0, 0.55, 0.7, -PI / 2, { fr: W2 });
    tas(g, 1.5, 3.4, -0.9, 0.62, 2.3, 0.62, ['#8f8a80', '#a39d92'], seed, 5);
    g.box(1.5, 5.68, -0.9, 0.78, 0.12, 0.78, '#6f6a62');
    for (let i = 0; i < 7; i++) g.blob(-w / 2 + r() * w, 3.5 + r() * 1.1, (d / 2) * 0.6, [0.34, 0.1, 0.26], '#6fae4f', { seg: 7, rows: 4, am: 0.2 });
    return g;
  });
/** Konya/Yörük: kerpiç duvar, toprak dam, hezenler */
export const kerpicEv = (o = {}) =>
  memo('kerpic' + JSON.stringify(o), () => {
    const { seed = 1, k = '#2f7f9f' } = o,
      g = G(),
      c = '#dcb98a',
      c2 = '#c9a272',
      w = 5,
      d = 4,
      h = 2.4,
      r = rng(seed + 8);
    g.box(0, -0.8, 0, w + 0.3, 1.05, d + 0.3, '#b0936e');
    g.box(0, 0.1, 0, w, h, d, c, { taper: 0.97, ao: 0.8, top: '#b9935f' });
    for (let i = 0; i < 26; i++) {
      const s = i % 4,
        u = (r() - 0.5) * 0.86,
        y = 0.3 + r() * 1.8,
        q = 0.5 - 0.006;
      g.box(
        s < 2 ? u * w : (s === 2 ? 1 : -1) * w * (q - y * 0.006),
        y,
        s < 2 ? (s ? -1 : 1) * d * (q - y * 0.006) : u * d,
        s < 2 ? 0.5 : 0.05,
        0.17,
        s < 2 ? 0.05 : 0.5,
        r() < 0.5 ? c2 : '#e6c89c',
      );
    }
    for (let i = 0; i < 9; i++) {
      const x = -w / 2 + 0.35 + (i * (w - 0.7)) / 8;
      g.rod([x, h - 0.05, -d / 2 - 0.32], [x, h - 0.05, d / 2 + 0.36], 0.075, 0.075, 6, W2);
    }
    g.box(0, h + 0.08, 0, w + 0.5, 0.16, d + 0.5, '#c8a067');
    g.box(0, h + 0.24, 0, w + 0.34, 0.16, d + 0.34, '#b9935f', { taper: 0.97, top: '#d6b27a' });
    for (const s of [-1, 1]) {
      g.box(0, h + 0.36, s * (d / 2 + 0.02), w + 0.3, 0.16, 0.24, c);
      g.box(s * (w / 2 + 0.02), h + 0.36, 0, 0.24, 0.16, d + 0.3, c);
    }
    g.box(-1.1, 0.1, d / 2, 1.1, 1.66, 0.16, W2);
    g.box(-1.1, 0.1, d / 2 + 0.05, 0.9, 1.55, 0.12, k);
    g.blob(-0.78, 0.85, d / 2 + 0.13, 0.045, '#f6c945', { seg: 5 });
    win(g, 1.05, 1.0, d / 2, 0.6, 0.66, 0, { fr: k, fl: 1 });
    for (const s of [-1, 1]) win(g, ((s * w) / 2) * 0.985, 1.0, -0.2, 0.55, 0.62, (s * PI) / 2, { fr: k });
    win(g, 0, 1.0, (-d / 2) * 0.985, 0.55, 0.62, PI, { fr: k });
    for (let q = 0; q < 5; q++) {
      const x = 0.1 + q * 0.24 + (q > 1 ? 1.0 : 0);
      if (x > 2.3) continue;
      for (let i = 0; i < 6; i++)
        g.blob(x + (r() - 0.5) * 0.05, h - 0.22 - i * 0.13, d / 2 + 0.32, [0.05, 0.08, 0.05], q % 2 ? '#a8261f' : '#d8332a', { seg: 5, rows: 4, am: 0 });
    }
    for (const s of [-0.24, 0.24]) g.rod([w / 2 + 0.95, 0, s - 0.6], [w / 2 + 0.1, h + 0.7, s - 0.6], 0.045, 0.045, 5, W1);
    for (let i = 0; i < 7; i++) {
      const t = (i + 0.7) / 7.6;
      g.rod([w / 2 + 0.95 - 0.85 * t, (h + 0.7) * t, -0.84], [w / 2 + 0.95 - 0.85 * t, (h + 0.7) * t, -0.36], 0.035, 0.035, 5, W1);
    }
    for (let i = 0; i < 5; i++)
      g.blob(-1.6 + i * 0.5, h + 0.44, -0.9 + (i % 2) * 0.4, [0.3, 0.1, 0.3], ['#e8a03a', '#d8443a', '#f0c85a'][i % 3], { seg: 8, rows: 4, am: 0.15 });
    return g;
  });
// ---------- tezgâhlar ve sokak eşyası ----------
/** dikey dokuma tezgâhı: dokuyan +z tarafında oturur */
export const dokumaTezgah = (c = '#c8392f') =>
  memo('dtez' + c, () => {
    const g = G(),
      q = [c, '#27406f', '#fbe9c6', '#eeb23f', '#2f8f86'];
    for (const s of [-1, 1]) {
      g.box(s * 1.05, -0.1, 0, 0.16, 2.3, 0.16, W2);
      g.box(s * 1.05, -0.1, 0.05, 0.22, 0.16, 0.9, W2);
    }
    for (const y of [0.42, 1.98]) g.rod([-1.12, y, 0], [1.12, y, 0], 0.09, 0.09, 8, W1);
    g.rod([-1.1, 1.45, 0.12], [1.1, 1.45, 0.12], 0.035, 0.035, 5, W3);
    for (let i = 0; i < 25; i++) g.box(-0.9 + i * 0.075, 0.45, 0, 0.014, 1.5, 0.02, '#f6efe0', { ao: 1 });
    const W = 12,
      H = 6,
      s = 0.15;
    for (let j = 0; j < H; j++)
      for (let i = 0; i < W; i++) {
        const a = Math.abs(i - 5.5) % 4,
          b = Math.abs((j % 5) - 2),
          e = a + b;
        g.box(-0.9 + (i + 0.5) * s, 0.5 + j * 0.125, 0.015, s, 0.125, 0.05, q[i === 0 || i === W - 1 ? 1 : e < 1.6 ? 3 : e < 2.6 ? 2 : e < 3.6 ? 4 : 0], { ao: 1 });
      }
    for (let i = 0; i < 5; i++) g.blob(-0.8 + i * 0.4, 1.52, 0.16, 0.07, q[i], { seg: 6, rows: 5, am: 0 });
    for (let i = 0; i < 4; i++) g.blob(1.4 + (i % 2) * 0.22, 0.1, 0.3 + (i >> 1) * 0.22, 0.12, q[(i + 1) % 5], { seg: 7, rows: 5, am: 0.08 });
    return g;
  });
export const tabure = (c = '#c8392f') =>
  memo('tabure' + c, () => {
    const g = G();
    for (let i = 0; i < 4; i++) {
      const a = (i * PI) / 2 + 0.78;
      g.rod([S(a) * 0.19, -0.05, C(a) * 0.19], [S(a) * 0.13, 0.27, C(a) * 0.13], 0.03, 0.03, 5, W2);
    }
    g.cyl(0, 0.26, 0, 0.2, 0.2, 0.05, 10, W1, { top: c });
    g.lathe(
      [
        [0.2, 0.31],
        [0.17, 0.35],
        [0.001, 0.36],
      ],
      10,
      c,
    );
    return g;
  });
/** alçak yer sofrası: k 0 çay, 1 gözleme, 2 meyve */
export const sofra = (k = 0) =>
  memo('sofra' + k, () => {
    const g = G();
    for (const s of [-1, 1]) g.box(s * 0.3, 0, 0, 0.08, 0.26, 0.5, W2);
    g.cyl(0, 0.25, 0, 0.58, 0.6, 0.05, 16, k ? '#d9a24a' : '#c9ccd4', { gl: 0.7 });
    if (k === 0) {
      for (let i = 0; i < 4; i++) {
        const a = i * 1.57 + 0.4,
          x = S(a) * 0.34,
          z = C(a) * 0.34;
        g.cyl(x, 0.3, z, 0.09, 0.09, 0.015, 9, '#ffffff');
        g.lathe(
          [
            [0.04, 0.31],
            [0.055, 0.35],
            [0.04, 0.39],
            [0.055, 0.43],
          ],
          8,
          '#c8452a',
          { x, z, em: 0.15, gl: 1 },
        );
      }
      g.lathe(
        [
          [0.11, 0.3],
          [0.14, 0.4],
          [0.09, 0.5],
          [0.03, 0.54],
        ],
        10,
        '#c0c4cc',
        { gl: 1 },
      );
      g.rod([0.1, 0.4, 0], [0.23, 0.48, 0], 0.025, 0.018, 5, '#c0c4cc');
    } else if (k === 1) {
      for (let i = 0; i < 5; i++) g.cyl((i % 2) * 0.03, 0.3 + i * 0.028, 0.02, 0.27, 0.26, 0.026, 14, i % 2 ? '#f0d49a' : '#e2b870', { top: '#f3dca6' });
      g.lathe(
        [
          [0.1, 0.3],
          [0.13, 0.42],
          [0.11, 0.42],
        ],
        9,
        '#ffffff',
        { x: 0.4, z: 0.2 },
      );
      g.cyl(0.4, 0.41, 0.2, 0.1, 0.1, 0.01, 9, '#f6f3ea');
    } else {
      const r = rng(7);
      for (let i = 0; i < 16; i++)
        g.blob((r() - 0.5) * 0.5, 0.36 + r() * 0.09, (r() - 0.5) * 0.5, 0.08, ['#8f3f7a', '#e8a03a', '#9cc24f', '#d8332a'][i % 4], { seg: 7, rows: 5, am: 0 });
    }
    return g;
  });
/** tandır ve sac */
export const tandir = () =>
  memo('tandir', () => {
    const g = G();
    g.lathe(
      [
        [0.8, -0.2, '#a8623f'],
        [0.78, 0.5, '#c07a50'],
        [0.6, 0.72, '#c98a5c'],
        [0.42, 0.74, '#8a4a30'],
        [0.4, 0.4, '#ff8a3a'],
      ],
      14,
      '#c07a50',
    );
    g.cyl(0, 0.42, 0, 0.4, 0.4, 0.02, 12, '#ff7a2a', { em: 0.9 });
    g.box(1.25, -0.1, 0, 0.1, 0.4, 0.1, DM);
    for (const [x, z] of [
      [1.0, 0.3],
      [1.7, 0.3],
      [1.0, -0.3],
      [1.7, -0.3],
    ])
      g.rod([x, -0.1, z], [x, 0.34, z], 0.04, 0.04, 5, DM);
    g.lathe(
      [
        [0.5, 0.34],
        [0.42, 0.4],
        [0.22, 0.45],
        [0.001, 0.47],
      ],
      16,
      '#3f3a44',
      { x: 1.35 },
    );
    g.cyl(1.35, 0.46, 0, 0.34, 0.33, 0.02, 14, '#f0d49a', { top: '#f6e2b4' });
    for (let i = 0; i < 6; i++) g.blob(1.35 + S(i * 2.1) * 0.2, 0.485, C(i * 2.1) * 0.2, [0.05, 0.01, 0.05], '#b87a3a', { seg: 6, rows: 3, am: 0 });
    for (let i = 0; i < 3; i++) g.rod([1.1 + i * 0.22, 0.02, -0.2], [1.2 + i * 0.2, 0.06, 0.25], 0.05, 0.05, 5, '#7a4a34');
    g.cyl(1.35, 0.02, 0, 0.2, 0.1, 0.16, 7, '#ff8a3a', { em: 0.9 });
    return g;
  });
export const odun = (v = 0) =>
  memo('odun' + v, () => {
    const g = G(),
      r = rng(v + 2);
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < 6 - (j % 2); i++) {
        const x = -0.85 + i * 0.34 + (j % 2) * 0.17,
          y = 0.14 + j * 0.28,
          c = ['#8a5f42', '#7a5238', '#96694a'][(r() * 3) | 0];
        g.rod([x, y, -0.4], [x, y, 0.4], 0.155, 0.155, 7, c);
        for (const s of [-1, 1]) g.blob(x, y, s * 0.4, [0.14, 0.14, 0.02], '#e0bd8a', { seg: 7, rows: 5, am: 0 });
      }
    for (const s of [-1, 1]) g.rod([s * 1.05, -0.1, 0], [s * 1.05, 1.3, 0], 0.05, 0.05, 5, W2);
    return g;
  });
export const kup = (v = 0, c = '#c8754a') =>
  memo('kup' + v + c, () => {
    const g = G();
    g.lathe(
      [
        [0.18, 0],
        [0.34, 0.3],
        [0.36, 0.55],
        [0.2, 0.85],
        [0.17, 0.93],
        [0.24, 1.0],
        [0.19, 1.0],
        [0.13, 0.9],
      ],
      12,
      c,
      { cf: undefined },
    );
    g.lathe(
      [
        [0.352, 0.48],
        [0.366, 0.52],
        [0.352, 0.57],
      ],
      12,
      mixc(c, '#fff4dc', 0.6),
    );
    if (v % 2) for (const s of [-1, 1]) g.rod([s * 0.19, 0.9, 0], [s * 0.34, 0.62, 0], 0.035, 0.035, 5, c);
    return g;
  });
/** kağnı */
export const kagni = () =>
  memo('kagni', () => {
    const g = G();
    for (const s of [-1, 1]) {
      g.rod([s * 0.72, 0.52, 0], [s * 0.86, 0.52, 0], 0.52, 0.52, 16, '#6b4732');
      kapak(g, s * 0.86, 0.52, 0, 0.52, s, '#a8764a');
      kapak(g, s * 0.72, 0.52, 0, 0.52, -s, '#8a5f42');
      g.rod([s * 0.85, 0.52, 0], [s * 0.92, 0.52, 0], 0.1, 0.1, 8, DM);
      kapak(g, s * 0.92, 0.52, 0, 0.1, s, DM);
      for (const e of [-1, 1]) {
        const q = G();
        q.box(0, -0.5, 0, 0.02, 1.0, 0.1, '#6b4732');
        g.add(q, { x: s * 0.87, y: 0.52, rx: e * 0.7 });
      }
    }
    g.rod([-0.8, 0.52, 0], [0.8, 0.52, 0], 0.07, 0.07, 6, W2);
    for (let i = 0; i < 5; i++) g.box(-0.48 + i * 0.24, 0.72, 0, 0.2, 0.07, 2.6, i % 2 ? '#b98555' : W1);
    for (const s of [-1, 1]) {
      g.rod([s * 0.58, 0.75, -1.2], [s * 0.16, 0.58, 2.9], 0.055, 0.05, 5, W2);
      for (const z of [-1.1, -0.3, 0.5, 1.1]) g.rod([s * 0.6, 0.75, z], [s * 0.74, 1.32, z], 0.035, 0.03, 5, W2);
      g.rod([s * 0.72, 1.25, -1.2], [s * 0.72, 1.25, 1.2], 0.035, 0.035, 5, W2);
    }
    g.rod([-0.6, 0.6, 2.85], [0.6, 0.6, 2.85], 0.06, 0.06, 6, W1);
    for (let i = 0; i < 6; i++)
      g.blob(-0.3 + (i % 3) * 0.3, 0.95 + (i > 2 ? 0.2 : 0), -0.7 + (i % 2) * 0.6 + (i > 2 ? 0.3 : 0), [0.34, 0.24, 0.4], '#e6c36a', {
        c2: '#b98f3f',
        seg: 8,
        am: 0.25,
        seed: i,
      });
    return g;
  });
/** çamaşır ya da kilim asılı ip */
export const ip = (L = 5, k = 0) =>
  memo('ip' + L + k, () => {
    const g = G(),
      Q = [
        ['#e2574c', '#ffffff', '#3f8fc0', '#f6c945', '#ffffff', '#5fb87a'],
        ['#c8392f', '#27406f', '#eeb23f', '#2f8f86', '#8f3f6f'],
        ['#ffffff', '#cfe4f4', '#ffffff', '#f6d0dc'],
      ][k],
      y = u => 1.95 - S((u + 0.5) * PI) * 0.16;
    for (const s of [-1, 1]) {
      g.rod([(s * L) / 2, -0.2, 0], [(s * L) / 2, 2.05, 0], 0.06, 0.05, 6, W2);
    }
    for (let i = 0; i < 8; i++) g.rod([(i / 8 - 0.5) * L, y(i / 8 - 0.5), 0], [((i + 1) / 8 - 0.5) * L, y((i + 1) / 8 - 0.5), 0], 0.012, 0.012, 3, '#e6dccb');
    const n = Math.round(L / 0.95);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n - 0.5,
        x = u * L,
        w = 0.34 + ((i * 7) % 3) * 0.05,
        h = k === 1 ? 1.15 : 0.6 + ((i * 5) % 3) * 0.14,
        c = Q[i % Q.length],
        y0 = y(u) - 0.01,
        zz = 0.05 * (i % 2 ? 1 : -1);
      const f = (y1, y2, cc, z) => {
        const p = [
          [x - w, y0 - y2, zz * y2 + z],
          [x + w, y0 - y2, zz * y2 + z],
          [x + w, y0 - y1, zz * y1 + z],
          [x - w, y0 - y1, zz * y1 + z],
        ];
        g.face(p, cc);
        g.face(p.map(q => [q[0], q[1], q[2] - 2 * z]).reverse(), cc);
      };
      f(0, h, c, 0.008);
      if (k === 1) for (let j = 0; j < 4; j++) f(0.12 + j * 0.26, 0.2 + j * 0.26, Q[(i + j + 1) % Q.length], 0.014);
    }
    for (let i = 0; i < g.nv; i++) if (g.p[i * 3 + 1] < 1.9 && Math.abs(Math.abs(g.p[i * 3]) - L / 2) > 0.1) g.a[i * 4 + 2] = (1.95 - g.p[i * 3 + 1]) * 0.05;
    return g;
  });
// Trakya
export const aycicek = (v = 0) =>
  memo('aycicek' + v, () => {
    const g = G(),
      r = rng(v + 60),
      H = 1.35 + r() * 0.5,
      n0 = g.nv;
    g.rod([0, -0.1, 0], [0.05, H, 0.05], 0.035, 0.028, 4, '#6fa04a');
    for (let i = 0; i < 5; i++) {
      const a = i * 2.2 + v,
        y = 0.3 + i * 0.2,
        L = 0.56 - i * 0.05;
      yaprak(g, [S(a) * 0.03, y, C(a) * 0.03], a, L, L * 0.34, 0.16, -0.16, i % 2 ? '#7fb35e' : '#74a853', '#4f8a42');
    }
    const q = G(),
      N = 15;
    // iki sıra taç yaprak: arkadakiler uzun ve koyu, öndekiler kısa ve parlak
    for (let s = 0; s < 2; s++)
      for (let i = 0; i < N; i++) {
        const a = ((i + s * 0.5) / N) * 6.283 + (r() - 0.5) * 0.08,
          R = (s ? 0.27 : 0.33) * (0.93 + r() * 0.14),
          z = s ? 0.05 : 0.02,
          d = [S(a), C(a)],
          w = 0.048,
          B = [d[0] * 0.11, d[1] * 0.11, z],
          M = 0.62,
          l = [d[0] * R * M - d[1] * w, d[1] * R * M + d[0] * w, z + 0.03],
          m = [d[0] * R * M + d[1] * w, d[1] * R * M - d[0] * w, z + 0.03],
          o = [d[0] * R * M, d[1] * R * M, z + 0.012],
          T = [d[0] * R, d[1] * R, z + 0.005],
          c = s ? '#ffcf3a' : '#ffb01f';
        q.face([B, o, T, l], c, { em: 0.1 });
        q.face([B, m, T, o], s ? '#ffbf2a' : '#f59c14', { em: 0.1 });
        q.face([l, T, m, B], '#d98f1a');
      }
    q.blob(0, 0, 0.035, [0.15, 0.15, 0.055], '#6b3f22', { c2: '#8a5a2a', seg: 11, rows: 6, am: 0 });
    // çekirdekler sarmal dizilir
    for (let i = 0; i < 34; i++) {
      const a = i * 2.39996,
        R = 0.022 * Math.sqrt(i + 0.5);
      q.blob(S(a) * R, C(a) * R, 0.088 - R * R * 1.9, [0.011, 0.011, 0.012], i > 22 ? '#c98a34' : '#4a2a18', { seg: 5, rows: 3, am: 0 });
    }
    q.blob(0, 0, -0.03, [0.13, 0.13, 0.04], '#6fa04a', { seg: 7, rows: 4, am: 0 });
    g.add(q, { x: 0.05, y: H + 0.08, z: 0.1, rx: -0.22, s: 1.55 });
    for (let i = n0; i < g.nv; i++) g.a[i * 4 + 2] = Math.max(0, g.p[i * 3 + 1]) * 0.07;
    return g;
  });
export const supurge = (c = '#e2574c') =>
  memo('supurge' + c, () => {
    const g = G();
    g.rod([0, 0.62, 0], [0, 1.15, 0], 0.035, 0.03, 6, '#d9b05a');
    g.lathe(
      [
        [0.001, 0],
        [0.24, 0.01],
        [0.2, 0.22],
        [0.09, 0.5],
        [0.055, 0.66],
      ],
      10,
      '#e6c36a',
      { wob: q => 1 + 0.07 * S(q * 9) },
    );
    for (const y of [0.4, 0.5, 0.6])
      g.lathe(
        [
          [0.13 - (y - 0.4) * 0.34, y - 0.025],
          [0.145 - (y - 0.4) * 0.34, y],
          [0.12 - (y - 0.4) * 0.34, y + 0.025],
        ],
        9,
        y === 0.5 ? '#3f8fc0' : c,
      );
    g.blob(0, 0.5, 0.105, [0.035, 0.035, 0.012], '#e8f6ff', { em: 0.4, gl: 1, seg: 7, rows: 5, am: 0 });
    return g;
  });
export const supurgeTezgah = () =>
  memo('stez', () => {
    const g = G(),
      cs = ['#e2574c', '#8f5fb0', '#3f9f6a', '#e8a03a'];
    g.box(0, 0.5, 0, 2.2, 0.1, 0.8, W3, { bottom: 1 });
    for (const x of [-1, 1]) for (const z of [-0.3, 0.3]) g.rod([x, -0.1, z], [x, 0.5, z], 0.05, 0.05, 5, W2);
    for (let i = 0; i < 3; i++) g.add(supurge(cs[i]), { x: -0.7 + i * 0.55, y: 0.68, z: 0, rz: PI / 2 + 0.15, ry: 0.5, s: 0.8 });
    for (const s of [-1, 1]) g.rod([s * 1.35, -0.2, -0.6], [s * 1.35, 1.9, -0.6], 0.05, 0.05, 5, W2);
    g.rod([-1.4, 1.75, -0.6], [1.4, 1.75, -0.6], 0.04, 0.04, 5, W2);
    for (let i = 0; i < 6; i++) g.add(supurge(cs[i % 4]), { x: -1.1 + i * 0.44, y: 1.72, z: -0.55, rz: PI, s: 0.95 });
    for (let i = 0; i < 4; i++)
      g.lathe(
        [
          [0.05, 0],
          [0.24, 0.1],
          [0.16, 0.55],
          [0.3, 1.0],
        ],
        8,
        '#d9b45a',
        { x: 1.75 + (i % 2) * 0.3, z: -0.4 + (i >> 1) * 0.5 },
      );
    return g;
  });
// Ege
export const zeytinTasi = () =>
  memo('zeytintasi', () => {
    const g = G();
    g.cyl(0, -0.3, 0, 1.4, 1.34, 0.85, 18, '#c9bfae', { top: '#a99d8c' });
    g.lathe(
      [
        [1.36, 0.55],
        [1.36, 0.72],
        [1.18, 0.72],
        [1.18, 0.56],
      ],
      18,
      '#d9cfbe',
    );
    g.cyl(0, 0.55, 0, 1.17, 1.17, 0.02, 16, '#5f6a3a', { gl: 0.8 });
    g.rod([0, 0.5, 0], [0, 2.3, 0], 0.1, 0.09, 7, W2);
    const T = G();
    T.rod([-0.2, 0, 0], [0.2, 0, 0], 0.62, 0.62, 18, '#a99d8c');
    for (const s of [-1, 1]) kapak(T, s * 0.2, 0, 0, 0.62, s, '#cfc5b4');
    T.rod([-0.22, 0, 0], [0.22, 0, 0], 0.12, 0.12, 8, W2);
    g.add(T, { x: 0.62, y: 1.18, z: 0 });
    g.rod([0, 1.18, 0], [2.2, 1.18, 0], 0.06, 0.05, 6, W1);
    const r = rng(5);
    for (let i = 0; i < 18; i++) {
      const a = r() * 6.28,
        q = 0.35 + r() * 0.7;
      g.blob(S(a) * q, 0.6, C(a) * q, 0.06, i % 3 ? '#6f7a3a' : '#3f3a4a', { seg: 6, rows: 4, am: 0 });
    }
    for (let i = 0; i < 3; i++)
      g.lathe(
        [
          [0.05, 0],
          [0.24, 0.35],
          [0.22, 0.6],
          [0.09, 0.8],
          [0.09, 0.95],
          [0.13, 1.0],
        ],
        10,
        '#c8754a',
        { x: -1.7 - (i % 2) * 0.4, z: -0.5 + i * 0.5 },
      );
    return g;
  });
/** küçük antik tiyatro: basamaklar -z'ye doğru yükselir, sahne +z */
export const tiyatro = () =>
  memo('tiyatro', () => {
    const g = G(),
      c = ['#efe6d6', '#e2d7c4', '#f6efe2'],
      N = 5,
      M = 15;
    g.cyl(0, -0.5, 0.2, 3.1, 3.1, 0.56, 24, '#d9cdb8', { top: '#e6dcc9' });
    for (let j = 0; j < N; j++)
      for (let i = 0; i < M; i++) {
        if (i === 3 || i === 11) {
          for (let k = 0; k < 2; k++) {
            const a = PI / 2 + 0.1 + ((i + 0.5) / M) * (PI - 0.2),
              R = 3.3 + j * 0.72 + k * 0.36;
            g.box(S(a) * R, -0.6, C(a) * R + 0.2, 0.8, 0.86 + j * 0.4 + k * 0.2, 0.38, '#d6cab6', { ry: a });
          }
          continue;
        }
        if (j === N - 1 && i % 4 === 1) continue;
        const a = PI / 2 + 0.1 + ((i + 0.5) / M) * (PI - 0.2),
          R = 3.48 + j * 0.72,
          w = ((PI - 0.2) / M) * R + 0.02;
        g.box(S(a) * R, -0.6, C(a) * R + 0.2, w, 1.0 + j * 0.4, 0.74, c[(i + j) % 3], { ry: a, ao: 0.8 });
      }
    for (const [x, h] of [
      [-2.9, 2.6],
      [2.9, 1.7],
    ]) {
      g.box(x, -0.3, 3.1, 0.8, 0.5, 0.8, '#e2d7c4');
      g.lathe(
        [
          [0.3, 0.2],
          [0.27, 0.4],
          [0.24, h],
        ],
        14,
        '#f6efe2',
        { x, z: 3.1, wob: q => 1 - 0.07 * Math.abs(S(q * 7)) },
      );
      g.lathe(
        [
          [0.25, h],
          [0.36, h + 0.2],
          [0.42, h + 0.28],
          [0.001, h + 0.28],
        ],
        12,
        '#efe6d6',
        { x, z: 3.1 },
      );
    }
    g.blob(3.9, 0.1, 3.4, [0.3, 0.24, 0.6], '#f0e7d8', { am: 0.1, seg: 9 });
    return g;
  });
// Kapadokya
export const cark = () =>
  memo('cark', () => {
    const g = G();
    for (const s of [-1, 1]) g.box(s * 0.5, -0.1, 0, 0.1, 0.62, 0.7, W2);
    g.box(0, 0.46, 0.0, 1.2, 0.08, 0.8, W1, { bottom: 1 });
    g.cyl(0, 0.54, 0, 0.3, 0.3, 0.05, 14, '#8a8078');
    g.lathe(
      [
        [0.1, 0.59],
        [0.2, 0.72],
        [0.21, 0.86],
        [0.1, 1.0],
        [0.13, 1.08],
        [0.09, 1.07],
      ],
      14,
      '#b8593a',
      { gl: 0.5 },
    );
    g.cyl(0, 0.06, 0, 0.38, 0.38, 0.07, 14, '#7a6a60');
    g.blob(0.46, 0.62, 0.1, [0.15, 0.1, 0.13], '#a8593a', { seg: 8, am: 0.2 });
    g.lathe(
      [
        [0.1, 0.54],
        [0.13, 0.66],
        [0.11, 0.66],
      ],
      8,
      '#6f9fb0',
      { x: -0.44, z: 0.1 },
    );
    return g;
  });
export const comlekRaf = () =>
  memo('comlekraf', () => {
    const g = G(),
      r = rng(14),
      Q = ['#c8653a', '#b0503a', '#d98a5a', '#3f7f9f', '#e6d2ae'];
    for (const s of [-1, 1]) g.box(s * 1.2, -0.1, 0, 0.12, 2.0, 0.5, W2);
    for (let j = 0; j < 3; j++) {
      const y = 0.3 + j * 0.62;
      g.box(0, y, 0, 2.5, 0.07, 0.55, W1, { bottom: 1 });
      for (let i = 0; i < 6; i++) {
        const x = -0.98 + i * 0.39,
          h = 0.24 + r() * 0.2,
          k = 0.07 + r() * 0.06,
          c = Q[(r() * 5) | 0];
        g.lathe(
          [
            [k * 0.7, 0],
            [k * 1.6, h * 0.4],
            [k * 1.5, h * 0.62],
            [k * 0.7, h * 0.86],
            [k, h],
          ],
          9,
          c,
          { x, y: y + 0.07, gl: 0.5 },
        );
        g.lathe(
          [
            [k * 1.62, h * 0.42],
            [k * 1.68, h * 0.48],
            [k * 1.6, h * 0.54],
          ],
          9,
          '#fff4dc',
          { x, y: y + 0.07 },
        );
      }
    }
    return g;
  });
/** testi asılı dilek ağacı */
export const testiAgac = () =>
  memo('testiagac', () => {
    const g = G(),
      r = rng(31),
      c = '#8a6a52';
    g.rod([0, -0.3, 0], [0.1, 1.7, 0], 0.24, 0.17, 7, c);
    const D = [
      [-1.5, 3.2, 0.3],
      [1.6, 3.4, -0.2],
      [0.3, 3.7, 1.3],
      [-0.2, 3.5, -1.4],
      [1.0, 2.7, 1.1],
      [-1.1, 2.7, -0.9],
    ];
    for (const p of D) {
      g.rod([0.1, 1.7, 0], [p[0] * 0.5, 2.5, p[2] * 0.5], 0.12, 0.08, 5, c);
      g.rod([p[0] * 0.5, 2.5, p[2] * 0.5], p, 0.08, 0.035, 5, c);
    }
    for (let i = 0; i < 22; i++) {
      const p = D[i % 6],
        t = 0.35 + r() * 0.65,
        x = p[0] * t + (r() - 0.5) * 0.3,
        z = p[2] * t + (r() - 0.5) * 0.3,
        y = 1.9 + (p[1] - 1.9) * t * 0.92 - 0.3 - r() * 0.35;
      g.rod([x, y + 0.28, z], [x, y + 0.5, z], 0.008, 0.008, 3, '#e6dccb');
      g.lathe(
        [
          [0.04, 0],
          [0.1, 0.1],
          [0.05, 0.22],
          [0.07, 0.28],
        ],
        7,
        ['#c8653a', '#b0503a', '#e2a070', '#3f7f9f', '#f0c04a'][i % 5],
        { x, y, z },
      );
    }
    for (let i = 0; i < 10; i++)
      g.blob(D[i % 6][0] * (0.8 + r() * 0.3), D[i % 6][1] + r() * 0.2, D[i % 6][2] * (0.8 + r() * 0.3), 0.24, '#a9bf7a', {
        c2: '#6f8f58',
        seg: 7,
        rows: 5,
        am: 0.25,
        sway: 0.03,
        seed: i,
      });
    return g;
  });
/** güvercinlik oyulmuş kaya */
export const guvercinlik = () =>
  memo('guvercinlik', () => {
    const g = G();
    g.lathe(
      [
        [2.4, -0.6, '#d9a37c'],
        [2.2, 0.8, '#ecc49a'],
        [1.95, 2.4, '#e0b088'],
        [1.7, 3.8, '#f0cda4'],
        [1.2, 5.2, '#e6ba90'],
        [0.5, 6.0, '#c9967a'],
        [0.001, 6.3, '#b98468'],
      ],
      14,
      '#ecc49a',
      { wob: (q, y) => 1 + 0.08 * S(q * 3 + 1) + 0.05 * S(q * 7 + y) },
    );
    const R = y => 2.3 - y * 0.16;
    for (let j = 0; j < 4; j++)
      for (let i = -2; i <= 2; i++) {
        const a = i * 0.3,
          y = 1.5 + j * 0.72,
          r = R(y) * 1.04;
        const q = G();
        F3(q, kem(0.34, 0.46), 0.02, '#fff4e0');
        F3(q, kem(0.22, 0.34), 0.05, '#4a3040');
        q.box(0, -0.06, 0.1, 0.34, 0.05, 0.18, '#c98a5f');
        if ((i + j * 2) % 3 === 0) {
          q.blob(0, 0.08, 0.16, [0.07, 0.08, 0.12], '#f4f6fb', { seg: 7, rows: 5, am: 0 });
          q.blob(0, 0.17, 0.25, 0.05, '#e6ebf4', { seg: 6, rows: 4, am: 0 });
        }
        g.add(q, { x: S(a) * r, y, z: C(a) * r, ry: a });
      }
    for (let i = -2; i <= 2; i++) {
      const a = i * 0.3,
        r = R(4.4);
      g.blob(S(a) * r, 4.45, C(a) * r, 0.1, ['#c8392f', '#2f7f9f'][i & 1], { seg: 6, rows: 4, am: 0 });
    }
    return g;
  });
// Mardin
export const telkariTezgah = () =>
  memo('telkari', () => {
    const g = G(),
      g1 = { gl: 1, em: 0.18 };
    g.box(0, 0.5, 0, 2.0, 0.09, 0.85, W2, { bottom: 1, top: '#3a3558' });
    for (const x of [-0.9, 0.9]) for (const z of [-0.33, 0.33]) g.box(x, -0.1, z, 0.1, 0.62, 0.1, W2);
    for (let i = 0; i < 5; i++) {
      const x = -0.72 + i * 0.34,
        k = G();
      for (let q = 0; q < 8; q++) {
        const a = (q / 8) * 6.283;
        k.blob(S(a) * 0.09, 0, C(a) * 0.09, [0.035, 0.012, 0.035], '#eef4fb', { seg: 5, rows: 4, am: 0, ...g1 });
      }
      k.blob(0, 0.01, 0, 0.035, i % 2 ? '#5fd0e8' : '#e84f6a', { seg: 6, rows: 4, am: 0, em: 0.4 });
      g.add(k, { x, y: 0.61, z: 0.15 });
    }
    g.lathe(
      [
        [0.05, 0.59],
        [0.12, 0.62],
        [0.03, 0.66],
        [0.03, 0.8],
        [0.1, 0.86],
        [0.12, 0.95],
        [0.06, 1.02],
      ],
      9,
      '#dfe6f0',
      { x: 0.72, z: -0.18, ...g1 },
    );
    g.lathe(
      [
        [0.1, 0.59],
        [0.12, 0.72],
        [0.05, 0.76],
      ],
      8,
      '#d9973f',
      { x: -0.78, z: -0.2, gl: 1 },
    );
    g.lathe(
      [
        [0.045, 0.76],
        [0.001, 0.94],
      ],
      6,
      '#ffb03a',
      { x: -0.78, z: -0.2, em: 1 },
    );
    g.box(0, 0.59, -0.3, 0.7, 0.42, 0.06, '#3a3558');
    for (let i = 0; i < 3; i++)
      g.lathe(
        [
          [0.06, 0],
          [0.075, 0.01],
          [0.06, 0.02],
        ],
        9,
        '#f3f7ff',
        { x: -0.22 + i * 0.22, y: 0.75, z: -0.26, ...g1 },
      );
    return g;
  });
export const bakirci = () =>
  memo('bakirci', () => {
    const g = G(),
      B = '#d9774a',
      gl = { gl: 1, em: 0.06 },
      r = rng(6);
    g.lathe(
      [
        [0.3, -0.2],
        [0.26, 0.1],
        [0.24, 0.5],
      ],
      9,
      '#7a5238',
    );
    g.box(0, 0.5, 0, 0.34, 0.1, 0.24, '#5a5a68', { gl: 0.6 });
    g.box(0, 0.6, 0, 0.5, 0.12, 0.26, '#6a6a78', { gl: 0.6 });
    g.lathe(
      [
        [0.1, 0.72],
        [0.2, 0.76],
        [0.24, 0.92],
        [0.22, 0.92],
      ],
      12,
      B,
      gl,
    );
    for (const s of [-1, 1]) g.box(s * 1.05 + 0.2, -0.1, -1.0, 0.1, 2.1, 0.4, W2);
    for (let j = 0; j < 3; j++) {
      g.box(0.2, 0.25 + j * 0.65, -1.0, 2.2, 0.06, 0.5, W1, { bottom: 1 });
      for (let i = 0; i < 4; i++) {
        const x = -0.62 + i * 0.55,
          k = 0.1 + r() * 0.06,
          y = 0.31 + j * 0.65;
        if (j === 1 && i % 2) {
          g.cyl(x, y, -1, 0.2, 0.22, 0.03, 14, B, gl);
          continue;
        }
        g.lathe(
          [
            [k, 0],
            [k * 1.7, k],
            [k * 1.6, k * 2.2],
            [k * 0.6, k * 3],
            [k * 0.7, k * 3.5],
          ],
          11,
          i % 3 ? B : '#e8b45a',
          { x, y, z: -1, ...gl },
        );
      }
    }
    for (let i = 0; i < 3; i++)
      g.lathe(
        [
          [0.18, 0],
          [0.32, 0.12],
          [0.34, 0.3],
          [0.3, 0.3],
        ],
        12,
        B,
        { x: 1.3 + i * 0.05, y: i * 0.16, z: 0.1, ...gl },
      );
    return g;
  });
/** iki direk arasında renkli cam fener dizisi */
export const fenerDizi = (L = 7, k = 0) =>
  memo('fenerdizi' + L + k, () => {
    const g = G(),
      n = Math.round(L / 0.8),
      Q = [
        ['#ff7a5a', '#ffd15c', '#5fd8e8', '#ff8fd0', '#9dffb0'],
        ['#e2574c', '#f6c945', '#3f8fc0'],
      ][k],
      y = t => 3.0 - S(t * PI) * 0.42;
    for (const s of [-1, 1]) {
      g.rod([(s * L) / 2, -0.2, 0], [(s * L) / 2, 3.1, 0], 0.06, 0.05, 6, DM);
      g.blob((s * L) / 2, 3.14, 0, 0.08, '#f0c04a', { seg: 6, rows: 4, am: 0 });
    }
    for (let i = 0; i < 10; i++) g.rod([(i / 10 - 0.5) * L, y(i / 10), 0], [((i + 1) / 10 - 0.5) * L, y((i + 1) / 10), 0], 0.01, 0.01, 3, '#3a3040');
    for (let i = 1; i < n; i++) {
      const t = i / n,
        x = (t - 0.5) * L,
        h = y(t);
      g.rod([x, h, 0], [x, h - 0.16, 0], 0.008, 0.008, 3, '#3a3040');
      g.lathe(
        [
          [0.001, -0.34],
          [0.07, -0.27],
          [0.13, -0.12],
          [0.08, 0],
          [0.05, 0.02],
        ],
        8,
        Q[i % Q.length],
        { x, y: h - 0.16, em: 0.85, gl: 1 },
      );
      g.lathe(
        [
          [0.055, 0.0],
          [0.06, 0.04],
          [0.001, 0.07],
        ],
        7,
        '#d9973f',
        { x, y: h - 0.16, gl: 1 },
      );
    }
    return g;
  });
// Erzurum
export const semaver = () =>
  memo('semaver', () => {
    const g = G(),
      gl = { gl: 1, em: 0.05 };
    g.box(0, 0.52, 0, 1.7, 0.08, 0.9, W1, { bottom: 1, top: '#b8392f' });
    for (const x of [-0.75, 0.75]) for (const z of [-0.36, 0.36]) g.box(x, -0.1, z, 0.09, 0.64, 0.09, W2);
    g.lathe(
      [
        [0.18, 0.6],
        [0.12, 0.66],
        [0.12, 0.72],
        [0.24, 0.86],
        [0.26, 1.08],
        [0.18, 1.24],
        [0.12, 1.28],
        [0.1, 1.5],
        [0.13, 1.52],
      ],
      12,
      '#e8b45a',
      { x: -0.35, ...gl },
    );
    g.rod([-0.35, 0.9, 0.24], [-0.35, 0.86, 0.4], 0.025, 0.02, 5, '#e8b45a', gl);
    for (const s of [-1, 1]) g.rod([-0.35 + s * 0.25, 1.1, 0], [-0.35 + s * 0.36, 1.0, 0], 0.025, 0.025, 5, '#7a4f38');
    g.lathe(
      [
        [0.06, 1.52],
        [0.13, 1.6],
        [0.1, 1.7],
        [0.03, 1.75],
      ],
      9,
      '#ffffff',
      { x: -0.35 },
    );
    for (let i = 0; i < 5; i++) {
      const x = 0.1 + (i % 3) * 0.26,
        z = i > 2 ? 0.2 : -0.12;
      g.cyl(x, 0.6, z, 0.085, 0.085, 0.015, 9, '#ffffff');
      g.lathe(
        [
          [0.036, 0.615],
          [0.05, 0.66],
          [0.036, 0.7],
          [0.05, 0.75],
        ],
        7,
        '#c8452a',
        { x, z, em: 0.15, gl: 1 },
      );
    }
    g.lathe(
      [
        [0.1, 0.6],
        [0.13, 0.68],
        [0.12, 0.68],
      ],
      8,
      '#ffffff',
      { x: 0.62, z: 0.22 },
    );
    for (let i = 0; i < 4; i++) g.box(0.58 + (i % 2) * 0.07, 0.66 + (i >> 1) * 0.05, 0.22, 0.06, 0.05, 0.06, '#ffffff');
    return g;
  });
/** atlı kızak */
export const kizak = (c = '#c8392f') =>
  memo('kizak' + c, () => {
    const g = G();
    for (const s of [-1, 1]) {
      g.rod([s * 0.5, 0.06, -1.1], [s * 0.5, 0.06, 0.9], 0.045, 0.045, 5, DM);
      g.rod([s * 0.5, 0.06, 0.9], [s * 0.5, 0.5, 1.35], 0.045, 0.04, 5, DM);
      for (const z of [-0.8, 0, 0.7]) g.rod([s * 0.5, 0.08, z], [s * 0.42, 0.42, z], 0.035, 0.035, 5, W2);
    }
    g.box(0, 0.4, -0.1, 1.0, 0.08, 2.0, W1, { bottom: 1 });
    for (const s of [-1, 1]) {
      g.box(s * 0.5, 0.46, -0.35, 0.07, 0.5, 1.4, c);
      g.box(s * 0.54, 0.62, -0.35, 0.02, 0.1, 1.2, '#f6c945');
      for (let i = 0; i < 3; i++) g.blob(s * 0.55, 0.82, -0.8 + i * 0.45, 0.06, '#fff4dc', { seg: 5, rows: 4, am: 0 });
    }
    g.box(0, 0.46, -1.05, 1.06, 0.85, 0.08, c);
    g.box(0, 0.48, -0.55, 0.92, 0.26, 0.5, '#f0ead8');
    g.blob(0, 0.76, -0.6, [0.44, 0.1, 0.26], '#ffffff', { am: 0.2, seg: 9 });
    g.box(0, 0.46, 0.6, 0.8, 0.3, 0.5, '#8a5f42');
    return g;
  });
/** cağ kebabı ocağı */
export const cag = () =>
  memo('cag', () => {
    const g = G();
    g.box(0, -0.1, 0, 2.0, 0.7, 0.7, '#8a7a72', { top: '#3a3038' });
    g.box(0, 0.56, 0, 1.6, 0.1, 0.4, '#ff7a2a', { em: 0.95 });
    for (const s of [-1, 1]) g.box(s * 0.95, 0.5, 0, 0.1, 0.7, 0.3, DM);
    g.rod([-1.15, 1.08, 0], [1.25, 1.08, 0], 0.03, 0.03, 6, '#aab0bc');
    g.rod([-0.6, 1.08, 0], [0.5, 1.08, 0], 0.3, 0.22, 12, '#a8562f', { cf: undefined });
    for (let i = 0; i < 8; i++) {
      const x = -0.55 + i * 0.14;
      g.rod([x, 1.08, 0], [x + 0.05, 1.08, 0], 0.31 - i * 0.011, 0.31 - i * 0.011, 12, i % 2 ? '#c8743f' : '#8a4426');
    }
    g.rod([1.2, 1.08, 0], [1.2, 1.3, 0], 0.03, 0.03, 5, '#aab0bc');
    g.box(0, 0.6, 0.62, 2.1, 0.06, 0.5, W3, { bottom: 1 });
    for (let i = 0; i < 3; i++) {
      g.cyl(-0.65 + i * 0.6, 0.66, 0.62, 0.2, 0.22, 0.03, 12, '#ffffff');
      g.box(-0.65 + i * 0.6, 0.69, 0.62, 0.26, 0.04, 0.1, '#a8562f');
      g.blob(-0.55 + i * 0.6, 0.71, 0.7, 0.05, '#d8332a', { seg: 6, rows: 4, am: 0 });
    }
    return g;
  });
export const oltuTezgah = () =>
  memo('oltu', () => {
    const g = G(),
      K = '#1a1722',
      gl = { gl: 1, em: 0.02 };
    g.box(0, 0.5, 0, 1.9, 0.09, 0.8, W1, { bottom: 1, top: '#5a7a6a' });
    for (const x of [-0.85, 0.85]) for (const z of [-0.3, 0.3]) g.box(x, -0.1, z, 0.1, 0.62, 0.1, W2);
    for (let t = 0; t < 3; t++) {
      const x0 = -0.6 + t * 0.55;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 6.283;
        g.blob(x0 + S(a) * 0.15, 0.62, 0.12 + C(a) * 0.12, 0.026, t === 1 ? '#7a2a2f' : K, { seg: 6, rows: 4, am: 0, ...gl });
      }
      g.rod([x0, 0.62, 0.24], [x0, 0.62, 0.34], 0.014, 0.02, 5, '#dfe6f0', gl);
    }
    for (let i = 0; i < 5; i++) g.blob(-0.7 + i * 0.16, 0.64, -0.22, [0.08, 0.07, 0.07], K, { flat: 1, am: 0.3, seg: 6, seed: i, ...gl });
    g.rod([0.5, 0.8, -0.15], [0.8, 0.8, -0.15], 0.17, 0.17, 14, '#8a8078');
    for (const s of [-1, 1]) kapak(g, 0.65 + s * 0.15, 0.8, -0.15, 0.17, s, '#a39a90');
    g.box(0.65, 0.58, -0.15, 0.2, 0.2, 0.2, DM);
    g.box(0, 0.59, -0.36, 1.6, 0.5, 0.05, '#5a7a6a');
    for (let i = 0; i < 6; i++) g.blob(-0.62 + i * 0.24, 0.88, -0.32, [0.05, 0.07, 0.02], K, { seg: 6, rows: 4, am: 0, ...gl });
    return g;
  });
// Osmanlı
const EBRU = ['#2f5fa8', '#e8a03a', '#c8392f', '#2f8f7a', '#f6efe0'];
const ebruYuz = (g, x, y, z, w, d, sd) => {
  const n = 9,
    m = 6,
    r = rng(sd),
    a0 = r() * 6;
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const u = i / n - 0.5,
        v = j / m - 0.5,
        q = S(u * 9 + S(v * 7 + a0) * 1.8) + C(v * 8 + S(u * 6) * 1.5 + a0);
      g.box(x + (u + 0.5 / n) * w, y, z + (v + 0.5 / m) * d, w / n + 0.002, 0.015, d / m + 0.002, EBRU[Math.abs(Math.floor(q * 1.6 + 4)) % 5], { ao: 1, gl: 0.7 });
    }
};
export const ebruTekne = () =>
  memo('ebru', () => {
    const g = G();
    g.box(0, 0.5, 0, 1.7, 0.1, 1.0, W2, { bottom: 1 });
    for (const x of [-0.75, 0.75]) for (const z of [-0.4, 0.4]) g.box(x, -0.1, z, 0.1, 0.62, 0.1, W2);
    g.box(-0.2, 0.6, 0, 1.06, 0.12, 0.78, '#8a8f9a', { top: '#cfd6de' });
    ebruYuz(g, -0.2, 0.71, 0, 0.96, 0.68, 3);
    for (let i = 0; i < 5; i++) {
      g.lathe(
        [
          [0.05, 0.6],
          [0.06, 0.72],
          [0.05, 0.72],
        ],
        7,
        EBRU[i],
        { x: 0.5 + (i % 2) * 0.16, z: -0.32 + i * 0.16 },
      );
      g.rod([0.5 + (i % 2) * 0.16, 0.68, -0.32 + i * 0.16], [0.56 + (i % 2) * 0.16, 0.92, -0.3 + i * 0.16], 0.012, 0.008, 4, W3);
    }
    for (const s of [-1, 1]) g.rod([s * 1.5, -0.2, -1.2], [s * 1.5, 1.8, -1.2], 0.05, 0.05, 5, W2);
    g.rod([-1.5, 1.65, -1.2], [1.5, 1.65, -1.2], 0.015, 0.015, 4, '#e6dccb');
    for (let i = 0; i < 3; i++) {
      const q = G();
      ebruYuz(q, 0, 0, 0, 0.72, 0.9, 11 + i * 5);
      g.add(q, { x: -0.95 + i * 0.95, y: 1.18, z: -1.18, rx: PI / 2 });
    }
    return g;
  });
/** tezhip rahlesi ve kâğıtlar */
export const tezhip = () =>
  memo('tezhip', () => {
    const g = G();
    g.box(0, 0.3, 0, 1.2, 0.07, 0.7, W1, { bottom: 1 });
    for (const s of [-1, 1]) g.box(s * 0.5, 0, 0, 0.08, 0.32, 0.6, W2);
    g.box(0, 0.37, 0.02, 0.7, 0.02, 0.5, '#fbf3dc');
    for (const [x, z, k] of [
      [0, 0.02, 0.15],
      [-0.22, -0.12, 0.07],
      [0.22, -0.12, 0.07],
      [-0.22, 0.16, 0.07],
      [0.22, 0.16, 0.07],
    ])
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * 6.283;
        g.blob(x + S(a) * k * 0.7, 0.395, z + C(a) * k * 0.7, [k * 0.3, 0.008, k * 0.3], i % 2 ? '#2f5fa8' : '#e8b83a', { seg: 5, rows: 3, am: 0, gl: 1 });
      }
    g.lathe(
      [
        [0.045, 0.37],
        [0.05, 0.46],
        [0.03, 0.48],
      ],
      7,
      '#2a2836',
      { x: 0.48, z: -0.2 },
    );
    g.rod([0.48, 0.44, -0.2], [0.56, 0.68, -0.24], 0.012, 0.006, 4, '#b8804a');
    return g;
  });
export const laleTarh = (v = 0, w = 2.6, d = 1.1) =>
  memo('laletarh' + v + w, () => {
    const g = G(),
      r = rng(v + 50),
      Q = [
        ['#d8332a', '#f6c945'],
        ['#8f3f9f', '#ffffff'],
        ['#f07fa0', '#fff4dc'],
        ['#e8703a', '#d8332a'],
      ][v % 4];
    g.box(0, -0.15, 0, w + 0.2, 0.3, d + 0.2, '#cfc4b4', { top: '#6b4f3f' });
    for (let i = 0; i < Math.round(w * 9); i++) {
      const x = (r() - 0.5) * (w - 0.2),
        z = (r() - 0.5) * (d - 0.2),
        h = 0.38 + r() * 0.2,
        c = Q[r() < 0.7 ? 0 : 1],
        n0 = g.nv;
      g.rod([x, 0.1, z], [x, h, z], 0.014, 0.012, 3, '#6fa04a');
      g.lathe(
        [
          [0.025, 0],
          [0.07, 0.06],
          [0.06, 0.13],
          [0.075, 0.19],
        ],
        6,
        c,
        { x, y: h - 0.02, z, em: 0.06 },
      );
      const a = r() * 6.28,
        p = [
          [x, 0.12, z],
          [x + S(a) * 0.1 + 0.03, 0.25, z + C(a) * 0.1],
          [x + S(a) * 0.08, 0.4, z + C(a) * 0.08],
        ];
      g.face(p, '#5f9a4a');
      g.face([...p].reverse(), '#5f9a4a');
      for (let k = n0; k < g.nv; k++) g.a[k * 4 + 2] = g.p[k * 3 + 1] * 0.1;
    }
    return g;
  });
/** mermer çeşme-fıskiye havuzu */
export const fiskiye = () =>
  memo('fiskiye', () => {
    const g = G(),
      M = '#f3eee6';
    g.lathe(
      [
        [1.7, -0.4],
        [1.7, 0.4],
        [1.5, 0.46],
        [1.42, 0.4],
        [1.4, 0.1],
      ],
      8,
      M,
      { flat: 1 },
    );
    g.cyl(0, 0.02, 0, 1.4, 1.4, 0.24, 16, '#6fd0e0', { em: 0.25, gl: 1 });
    g.lathe(
      [
        [0.2, 0.1],
        [0.13, 0.4],
        [0.12, 0.8],
        [0.55, 1.02],
        [0.6, 1.1],
        [0.5, 1.08],
        [0.1, 0.98],
        [0.08, 1.4],
        [0.26, 1.5],
        [0.28, 1.56],
        [0.05, 1.52],
      ],
      14,
      M,
    );
    g.lathe(
      [
        [0.55, 1.06],
        [0.001, 1.07],
      ],
      12,
      '#8fe0ec',
      { em: 0.3, gl: 1 },
    );
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283;
      g.rod([S(a) * 0.55, 1.06, C(a) * 0.55], [S(a) * 0.75, 0.3, C(a) * 0.75], 0.02, 0.03, 4, '#d6f6ff', { em: 0.4 });
    }
    g.lathe(
      [
        [0.03, 1.55],
        [0.045, 1.8],
        [0.001, 2.0],
      ],
      6,
      '#e6fbff',
      { em: 0.4 },
    );
    return g;
  });
// Karadeniz
export const serender = () =>
  memo('serender', () => {
    const g = G(),
      r = rng(12);
    for (const x of [-1.2, 1.2])
      for (const z of [-1.1, 1.1]) {
        g.box(x, -0.5, z, 0.5, 0.6, 0.5, '#8f9088');
        g.box(x, 0, z, 0.22, 2.1, 0.22, W2);
        g.cyl(x, 2.05, z, 0.42, 0.42, 0.09, 12, '#a8876a');
      }
    g.box(0, 2.16, 0, 3.4, 0.16, 3.2, W2, { bottom: 1 });
    for (let j = 0; j < 8; j++) g.box(0, 2.32 + j * 0.2, 0, 2.6, 0.19, 2.4, ['#8a5f42', '#7a5238', '#96694a'][j % 3], { ao: 0.9 });
    for (const s of [-1, 1]) {
      for (const x of [-1.6, 0, 1.6]) g.rod([x, 2.3, s * 1.5], [x, 3.95, s * 1.5], 0.05, 0.05, 5, W2);
      for (const y of [2.6, 2.85]) {
        g.box(0, y, s * 1.5, 3.3, 0.06, 0.05, W1);
        g.box(s * 1.62, y, 0, 0.05, 0.06, 3.1, W1);
      }
    }
    g.box(0, 2.35, 1.22, 0.8, 1.35, 0.06, '#5a3c2a');
    besik(g, 0, 3.95, 0, 4.2, 4.0, 1.25, ['#7a6a5c', '#8a7a6a', '#6b5c50'], { eave: '#5a3c2a', alin: '#8a5f42', ic: 0.7 });
    for (let i = 0; i < 9; i++)
      for (let j = 0; j < 3; j++) g.blob(-1.4 + i * 0.35, 3.75 - j * 0.14 - r() * 0.04, 1.52, [0.05, 0.08, 0.05], '#f0c04a', { seg: 5, rows: 4, am: 0 });
    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      g.box(2.1 + 0.9 * (1 - t), -0.1 + t * 2.2, 0.3, 0.3, 0.07, 0.8, W1, { bottom: 1 });
    }
    for (const z of [-0.1, 0.7]) g.rod([3.1, -0.1, z], [1.7, 2.3, z], 0.05, 0.05, 5, W2);
    return g;
  });
/** çay ocağı: bel boyu, düzgün budanmış sıra */
export const cayOcagi = (L = 4, v = 0) =>
  memo('cayocagi' + L + v, () => {
    const g = G(),
      r = rng(v + 20),
      n = Math.round(L / 0.62);
    for (let i = 0; i < n; i++)
      g.blob(((i + 0.5) / n) * L - L / 2, 0.26, (r() - 0.5) * 0.1, [0.48, 0.42, 0.46], '#5fae4a', {
        c2: '#2f7038',
        seg: 9,
        rows: 6,
        am: 0.12,
        seed: i + v * 9,
        sway: 0.05,
      });
    for (let i = 0; i < n * 3; i++) g.blob((r() - 0.5) * L, 0.62 + r() * 0.06, (r() - 0.5) * 0.5, [0.06, 0.07, 0.06], '#b6e07a', { seg: 5, rows: 4, am: 0, sway: 0.1 });
    return g;
  });
export const balikTez = () =>
  memo('baliktez', () => {
    const g = G(),
      r = rng(9);
    for (const x of [-1.5, 1.5]) for (const z of [-0.7, 0.7]) g.rod([x, -0.2, z], [x, z > 0 ? 2.1 : 2.45, z], 0.06, 0.05, 6, W2);
    for (let i = 0; i < 8; i++) {
      const a = -1.7 + i * 0.425,
        b = a + 0.425,
        c = i % 2 ? '#ffffff' : '#2f6fa8',
        p = [
          [a, 2.55, -0.9],
          [a, 2.1, 1.05],
          [b, 2.1, 1.05],
          [b, 2.55, -0.9],
        ];
      g.face(p, c);
      g.face([...p].reverse(), c, { ao: [0.6, 0.6, 0.6, 0.6] });
      g.face(
        [
          [a, 2.1, 1.05],
          [a, 1.88, 1.08],
          [b, 1.88, 1.08],
          [b, 2.1, 1.05],
        ],
        c,
      );
    }
    g.box(0, -0.1, 0.1, 3.0, 0.8, 1.1, '#3f6f8f');
    const T = G();
    T.box(0, 0, 0, 3.05, 0.1, 1.3, W1, { bottom: 1 });
    for (let t = 0; t < 3; t++) {
      const x = -0.98 + t * 0.98;
      T.cyl(x, 0.1, 0, 0.42, 0.45, 0.05, 14, '#c8392f', { top: '#d8443a' });
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * 6.283,
          k = t === 1 ? 1.35 : 1,
          c = ['#7fa8c8', '#8f9fb8', '#6fb0c0'][t];
        T.blob(x + S(a) * 0.24, 0.18 + (i % 2) * 0.02, C(a) * 0.24, [0.045 * k, 0.035, 0.12 * k], c, { c2: '#e6eef6', seg: 6, rows: 4, am: 0, gl: 1 });
      }
      T.blob(x, 0.2, 0, 0.07, '#f6d84a', { seg: 6, rows: 4, am: 0 });
    }
    g.add(T, { y: 0.7, z: 0.15, rx: 0.16 });
    for (let i = 0; i < 4; i++) g.box(1.85, 0.0 + i * 0.22, -0.3 + (r() - 0.5) * 0.1, 0.5, 0.2, 0.7, i % 2 ? '#3f8fc0' : '#e8a03a');
    return g;
  });
/** yapımı süren taka: kızakta omurga ve postalar */
export const takaYapim = () =>
  memo('takayapim', () => {
    const g = G(),
      N = 13,
      sec = i => {
        const t = i / (N - 1),
          z = -2.8 + 5.6 * t,
          w = 1.15 * Math.pow(S(PI * (0.1 + t * 0.82)), 0.6),
          y = 1.35 + 0.7 * Math.pow(Math.abs(t - 0.42) * 1.9, 2.2);
        return [z, w, y];
      };
    g.box(0, 0.45, 0, 0.16, 0.2, 5.6, W2, { bottom: 1 });
    g.rod([0, 0.55, 2.75], [0, 2.3, 3.2], 0.09, 0.07, 6, W2);
    for (let i = 0; i < N; i++) {
      const [z, w, y] = sec(i);
      for (const s of [-1, 1]) {
        g.rod([0, 0.55, z], [s * w * 0.75, 0.8, z], 0.05, 0.05, 5, W3);
        g.rod([s * w * 0.75, 0.8, z], [s * w, y, z], 0.05, 0.045, 5, W3);
      }
    }
    for (let i = 0; i < N - 1; i++) {
      const [z0, w0, y0] = sec(i),
        [z1, w1, y1] = sec(i + 1);
      for (const s of [-1, 1]) {
        g.rod([s * w0, y0, z0], [s * w1, y1, z1], 0.045, 0.045, 5, W1);
        const L = s > 0 ? 3 : 2;
        for (let j = 0; j < L; j++) {
          const a = 0.06 + j * 0.26,
            b = a + 0.24,
            Q = (w, y, k) => [s * (w * 0.76 + w * 0.24 * k + 0.05), 0.8 + (y - 0.8) * k];
          const A = Q(w0, y0, a),
            B = Q(w1, y1, a),
            C1 = Q(w1, y1, b),
            D = Q(w0, y0, b),
            p = [
              [...A, z0],
              [...B, z1],
              [...C1, z1],
              [...D, z0],
            ];
          g.face(s > 0 ? [...p].reverse() : p, j % 2 ? '#d9a870' : '#c9965f');
          g.face(s > 0 ? p : [...p].reverse(), '#b07f4c');
        }
      }
    }
    for (const z of [-1.8, 0, 1.8]) {
      g.box(0, -0.1, z, 1.7, 0.56, 0.24, '#8a5f42');
      for (const s of [-1, 1]) g.rod([s * 1.7, -0.1, z], [s * 1.05, 1.3, z], 0.05, 0.05, 5, W2);
    }
    for (let i = 0; i < 6; i++) g.box(-2.6, 0.02 + i * 0.1, 0.2 + (i % 2) * 0.06, 0.5, 0.09, 2.8, i % 2 ? '#d9a870' : '#c9965f');
    return g;
  });
// Kastamonu
/** Karagöz perdesi: +z yönüne bakar */
export const perde = () =>
  memo('perde', () => {
    const g = G();
    g.box(0, -0.2, -0.7, 4.0, 0.5, 2.0, W2, { top: W1 });
    for (const x of [-1.9, 1.9]) for (const z of [-1.6, 0.2]) g.box(x, 0.3, z, 0.16, 3.0, 0.16, W2);
    g.box(0, 0.3, 0.2, 3.7, 0.95, 0.12, '#8f2a34');
    for (let i = 0; i < 9; i++) g.box(-1.65 + i * 0.412, 0.36, 0.27, 0.06, 0.8, 0.03, '#f0c04a');
    g.box(0, 1.25, 0.2, 3.7, 0.12, 0.2, '#f0c04a', { gl: 0.8 });
    g.box(0, 1.38, 0.1, 2.5, 1.5, 0.04, '#fff2c8', { em: 0.92, ao: 1 });
    for (const s of [-1, 1]) {
      g.box(s * 1.55, 1.38, 0.16, 0.62, 1.55, 0.1, '#b8323a');
      for (let i = 0; i < 4; i++) g.rod([s * (1.32 + i * 0.15), 1.38, 0.24], [s * (1.3 + i * 0.15), 2.92, 0.24], 0.06, 0.05, 5, i % 2 ? '#8f2a34' : '#d8443a');
    }
    for (let i = 0; i < 9; i++) {
      const a = -1.65 + i * 0.37,
        b = a + 0.37,
        p = [
          [a, 3.1, 0.3],
          [a, 2.86, 0.32],
          [(a + b) / 2, 2.62, 0.32],
          [b, 2.86, 0.32],
          [b, 3.1, 0.3],
        ];
      g.face(p, i % 2 ? '#f0c04a' : '#b8323a');
    }
    g.box(0, 3.1, -0.7, 4.3, 0.12, 2.3, W2, { bottom: 1 });
    besik(g, 0, 3.2, -0.7, 4.5, 2.5, 0.8, ['#b8323a', '#c8443a', '#a02a34'], { eave: '#7a4f38', alin: '#f0c04a', ic: 0.3, n: 3 });
    g.box(0, 0.3, -1.6, 3.7, 2.8, 0.1, '#7a3f34');
    for (const s of [-1, 1]) g.box(s * 1.9, 0.3, -0.7, 0.1, 2.8, 1.7, '#8f4a3a');
    return g;
  });
/** Karagöz ile Hacivat'ın deri tasvirleri: düz, renkli, yarı saydam görünümlü */
export const tasvir = k =>
  memo('tasvir' + k, () => {
    const g = G(),
      e = { em: 0.55 },
      f = (P, c, z = 0) => {
        const p = P.map(q => [q[0], q[1], z]);
        g.face(p, c, e);
      };
    const O = (x, y, r, c, z, n = 10) =>
      f(
        Array.from({ length: n }, (_, i) => {
          const a = (i / n) * 6.283;
          return [x + C(a) * r, y + S(a) * r];
        }),
        c,
        z,
      );
    if (k === 'karagoz') {
      f(
        [
          [-0.2, 0],
          [-0.06, 0],
          [-0.04, 0.36],
          [-0.2, 0.36],
        ],
        '#2f6f4a',
      );
      f(
        [
          [0.04, 0],
          [0.2, 0],
          [0.2, 0.36],
          [0.02, 0.36],
        ],
        '#2f6f4a',
      );
      f(
        [
          [-0.26, 0.3],
          [0.26, 0.3],
          [0.22, 0.74],
          [-0.2, 0.74],
        ],
        '#c8392f',
        0.004,
      );
      f(
        [
          [-0.24, 0.42],
          [0.25, 0.42],
          [0.24, 0.52],
          [-0.23, 0.52],
        ],
        '#f0c04a',
        0.008,
      );
      O(0, 0.92, 0.2, '#e0a070', 0.004);
      f(
        [
          [-0.2, 0.8],
          [0.12, 0.72],
          [0.2, 0.86],
          [0.1, 0.9],
          [-0.16, 0.92],
        ],
        '#1f1a24',
        0.008,
      );
      f(
        [
          [-0.23, 0.98],
          [0.22, 1.0],
          [0.12, 1.26],
          [-0.16, 1.24],
        ],
        '#d8443a',
        0.01,
      );
      f(
        [
          [-0.23, 0.98],
          [0.22, 1.0],
          [0.21, 1.05],
          [-0.22, 1.03],
        ],
        '#f0c04a',
        0.013,
      );
      O(0.09, 0.96, 0.035, '#1f1a24', 0.014, 7);
      f(
        [
          [0.18, 0.58],
          [0.5, 0.74],
          [0.52, 0.66],
          [0.2, 0.46],
        ],
        '#e0a070',
        0.012,
      );
    } else {
      f(
        [
          [-0.17, 0],
          [-0.05, 0],
          [-0.04, 0.36],
          [-0.17, 0.36],
        ],
        '#8a5a2a',
      );
      f(
        [
          [0.03, 0],
          [0.16, 0],
          [0.16, 0.36],
          [0.02, 0.36],
        ],
        '#8a5a2a',
      );
      f(
        [
          [-0.24, 0.18],
          [0.24, 0.18],
          [0.18, 0.74],
          [-0.16, 0.74],
        ],
        '#2f7f6a',
        0.004,
      );
      f(
        [
          [-0.03, 0.18],
          [0.05, 0.18],
          [0.06, 0.74],
          [-0.02, 0.74],
        ],
        '#f0c04a',
        0.008,
      );
      O(0, 0.91, 0.17, '#e6b088', 0.004);
      f(
        [
          [-0.28, 0.72],
          [-0.02, 0.7],
          [-0.03, 0.84],
          [-0.16, 0.84],
        ],
        '#1f1a24',
        0.008,
      );
      f(
        [
          [-0.17, 0.98],
          [0.17, 0.98],
          [0.1, 1.34],
          [-0.08, 1.34],
        ],
        '#2f7f6a',
        0.01,
      );
      f(
        [
          [-0.18, 0.97],
          [0.18, 0.97],
          [0.17, 1.04],
          [-0.17, 1.04],
        ],
        '#f0c04a',
        0.013,
      );
      O(-0.07, 0.94, 0.03, '#1f1a24', 0.014, 7);
      f(
        [
          [-0.18, 0.56],
          [-0.44, 0.74],
          [-0.48, 0.68],
          [-0.18, 0.46],
        ],
        '#e6b088',
        0.012,
      );
    }
    const n = g.nv;
    for (let i = 0; i < n; i++) g.a[i * 4] = 1;
    return g;
  });
export const kovan = (c = '#f0c04a') =>
  memo('kovan' + c, () => {
    const g = G();
    for (const x of [-0.25, 0.25]) for (const z of [-0.2, 0.2]) g.box(x, -0.1, z, 0.07, 0.34, 0.07, W2);
    g.box(0, 0.24, 0, 0.66, 0.36, 0.56, c);
    g.box(0, 0.6, 0, 0.66, 0.3, 0.56, mixc(c, '#ffffff', 0.4));
    g.box(0, 0.9, 0, 0.78, 0.08, 0.68, '#c9ccd4');
    g.box(0, 0.28, 0.29, 0.3, 0.05, 0.03, '#3a2a24');
    g.box(0, 0.24, 0.36, 0.4, 0.03, 0.16, W1);
    return g;
  });
export const oymaTezgah = () =>
  memo('oyma', () => {
    const g = G(),
      r = rng(3),
      K = ['#d9a870', '#b98050', '#e6c090'];
    g.box(0, 0.5, 0, 2.1, 0.12, 0.8, W1, { bottom: 1 });
    for (const x of [-0.9, 0.9]) for (const z of [-0.3, 0.3]) g.box(x, -0.1, z, 0.13, 0.62, 0.13, W2);
    for (let i = 0; i < 4; i++) {
      const x = -0.75 + i * 0.24,
        k = G();
      k.rod([0, 0, 0], [0, 0, 0.34], 0.02, 0.02, 5, K[i % 3]);
      k.blob(0, 0.01, -0.07, [0.06, 0.025, 0.09], K[i % 3], { seg: 7, rows: 4, am: 0 });
      g.add(k, { x, y: 0.65, z: -0.08, ry: (r() - 0.5) * 0.3 });
    }
    g.lathe(
      [
        [0.08, 0.62],
        [0.2, 0.7],
        [0.24, 0.8],
        [0.21, 0.8],
        [0.1, 0.68],
      ],
      12,
      '#c9925a',
      { x: 0.45, z: 0 },
    );
    g.box(0.86, 0.62, 0.1, 0.1, 0.22, 0.1, '#7a5238');
    g.box(0.86, 0.82, 0.1, 0.3, 0.1, 0.12, '#5a5a68');
    for (let i = 0; i < 14; i++) g.blob(-0.9 + r() * 1.8, 0.02, 0.5 + r() * 0.6, [0.07, 0.02, 0.04], '#e6c090', { seg: 5, rows: 3, am: 0.2 });
    g.box(0, 0.62, -0.5, 2.1, 1.2, 0.06, '#8a5f42');
    for (let i = 0; i < 7; i++) {
      const x = -0.85 + i * 0.28;
      g.rod([x, 0.95, -0.44], [x, 1.45, -0.44], 0.022, 0.018, 5, K[i % 3]);
      g.blob(x, 1.55, -0.43, [0.07, 0.1, 0.03], K[i % 3], { seg: 7, rows: 5, am: 0 });
    }
    return g;
  });
// Konya
export const semahane = () =>
  memo('semahane', () => {
    const g = G(),
      W = ['#c9965f', '#b98555', '#d9a870'];
    g.cyl(0, -0.5, 0, 3.75, 3.7, 0.56, 32, '#b98f5f', { top: '#c9965f' });
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.283,
        b = ((i + 1) / 24) * 6.283;
      for (let j = 0; j < 3; j++) {
        const r0 = j * 1.2,
          r1 = j * 1.2 + 1.2;
        g.face(
          [
            [S(a) * r0, 0.07, C(a) * r0],
            [S(a) * r1, 0.07, C(a) * r1],
            [S(b) * r1, 0.07, C(b) * r1],
            [S(b) * r0, 0.07, C(b) * r0],
          ],
          W[(i + j) % 3],
          { gl: 0.3 },
        );
      }
    }
    for (const [r0, r1, c] of [
      [3.4, 3.52, '#8a5a34'],
      [1.0, 1.08, '#8a5a34'],
    ])
      for (let i = 0; i < 32; i++) {
        const a = (i / 32) * 6.283,
          b = ((i + 1) / 32) * 6.283;
        g.face(
          [
            [S(a) * r0, 0.078, C(a) * r0],
            [S(a) * r1, 0.078, C(a) * r1],
            [S(b) * r1, 0.078, C(b) * r1],
            [S(b) * r0, 0.078, C(b) * r0],
          ],
          c,
        );
      }
    return g;
  });
/** keçe serilmiş zemin ve rulolar */
export const kece = () =>
  memo('kece', () => {
    const g = G(),
      w = 2.6,
      d = 1.7;
    g.box(0, 0, 0, w, 0.045, d, '#f3ead8');
    const O = (x, z, r, c, y, n = 14) =>
      g.face(
        Array.from({ length: n }, (_, i) => {
          const a = (-i / n) * 6.283;
          return [x + C(a) * r, y, z + S(a) * r];
        }),
        c,
      );
    O(0, 0, 0.56, '#c8392f', 0.05);
    O(0, 0, 0.42, '#f0c04a', 0.054);
    O(0, 0, 0.28, '#27608f', 0.058);
    O(0, 0, 0.13, '#f3ead8', 0.062);
    for (const sx of [-1, 1])
      for (const sz of [-1, 1]) {
        O(sx * 0.92, sz * 0.52, 0.22, '#27608f', 0.05);
        O(sx * 0.92, sz * 0.52, 0.12, '#e87f3a', 0.054);
      }
    for (const s of [-1, 1]) {
      g.box(0, 0.045, s * 0.78, w - 0.1, 0.008, 0.07, '#2f8f7a');
      g.box(s * 1.22, 0.045, 0, 0.07, 0.008, d - 0.1, '#2f8f7a');
    }
    for (let i = 0; i < 3; i++)
      g.rod(
        [-1.1 + (i === 2 ? 0.3 : 0), 0.2 + (i === 2 ? 0.34 : 0), -1.3 - (i % 2) * 0.42 + (i === 2 ? -0.2 : 0)],
        [0.9, 0.2 + (i === 2 ? 0.34 : 0), -1.3 - (i % 2) * 0.42 + (i === 2 ? -0.2 : 0)],
        0.2,
        0.2,
        10,
        ['#c8392f', '#e6dcc6', '#27608f'][i],
      );
    for (let i = 0; i < 5; i++) g.blob(1.7, 0.18, -0.6 + i * 0.32, 0.19, ['#c8392f', '#f0c04a', '#27608f', '#2f8f7a', '#f3ead8'][i], { am: 0.18, seg: 8, seed: i });
    return g;
  });
export const minder = (c = '#c8392f') =>
  memo('minder' + c, () => {
    const g = G();
    g.blob(0, 0.09, 0, [0.38, 0.11, 0.34], c, { c2: mixc(c, '#2a1a28', 0.3), seg: 10, rows: 6, am: 0.06 });
    for (const [x, z] of [
      [-0.3, -0.26],
      [0.3, -0.26],
      [-0.3, 0.26],
      [0.3, 0.26],
    ])
      g.blob(x, 0.08, z, 0.05, '#f0c04a', { seg: 5, rows: 4, am: 0 });
    return g;
  });
/** kapı önü sediri */
export const sedir = (c = '#c8392f') =>
  memo('sedir' + c, () => {
    const g = G();
    g.box(0, -0.1, 0, 2.0, 0.46, 0.7, W1);
    g.box(0, 0.36, 0.02, 1.96, 0.12, 0.66, c);
    for (let i = 0; i < 3; i++) g.box(-0.62 + i * 0.62, 0.48, -0.24, 0.56, 0.3, 0.14, i % 2 ? '#fbe9c6' : mixc(c, '#f6c945', 0.4));
    for (let i = 0; i < 9; i++) g.box(-0.88 + i * 0.22, 0.12, 0.36, 0.06, 0.2, 0.02, '#f0c04a');
    return g;
  });
// ---------- çalgılar (oyuncunun kemiğine takılır; ölçüler insan modeline göre) ----------
export const CALGI = {
  davul: () =>
    memo('c_davul', () => {
      const g = G();
      g.rod([-0.13, 0, 0], [0.13, 0, 0], 0.235, 0.235, 16, '#b8323a');
      for (const s of [-1, 1]) {
        const q = G();
        q.cyl(0, 0, 0, 0.23, 0.23, 0.012, 16, '#fbf0d8');
        g.add(q, { x: s * 0.13, rz: (-s * PI) / 2 });
        g.rod([s * 0.115, 0, 0], [s * 0.14, 0, 0], 0.245, 0.245, 16, '#c9965f');
      }
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * 6.283,
          b = a + 0.31;
        g.rod([-0.11, S(a) * 0.242, C(a) * 0.242], [0.11, S(b) * 0.242, C(b) * 0.242], 0.008, 0.008, 3, '#f6e6c0');
      }
      return g;
    }),
  tokmak: () =>
    memo('c_tokmak', () => {
      const g = G();
      g.rod([0, -0.02, -0.02], [0, -0.04, 0.24], 0.016, 0.018, 5, W1);
      g.blob(0, -0.045, 0.26, 0.045, '#e6d2ae', { seg: 7, rows: 5, am: 0 });
      return g;
    }),
  zurna: () =>
    memo('c_zurna', () => {
      const g = G();
      g.lathe(
        [
          [0.012, 0],
          [0.018, 0.1],
          [0.022, 0.28],
          [0.035, 0.36],
          [0.075, 0.43],
          [0.06, 0.42],
          [0.001, 0.36],
        ],
        10,
        '#8a4a2a',
        { gl: 0.5 },
      );
      for (let i = 0; i < 5; i++) g.blob(0, 0.1 + i * 0.035, 0.02, 0.007, '#1f1a20', { seg: 4, rows: 3, am: 0 });
      g.lathe(
        [
          [0.02, 0.06],
          [0.03, 0.065],
          [0.02, 0.075],
        ],
        8,
        '#f0c04a',
        { gl: 1 },
      );
      return g;
    }),
  ney: () =>
    memo('c_ney', () => {
      const g = G();
      g.rod([0, 0, 0], [0, 0.52, 0], 0.016, 0.016, 7, '#d9b870');
      for (const y of [0.02, 0.18, 0.34, 0.5])
        g.lathe(
          [
            [0.017, y - 0.012],
            [0.021, y],
            [0.017, y + 0.012],
          ],
          7,
          '#a8793f',
        );
      return g;
    }),
  saz: () =>
    memo('c_saz', () => {
      const g = G();
      g.blob(0, 0, 0, [0.15, 0.19, 0.1], '#b8703a', { c2: '#7a4424', seg: 12, rows: 9, am: 0, gl: 0.5 });
      g.blob(0, 0, 0.055, [0.135, 0.175, 0.05], '#e0b070', { seg: 12, rows: 8, am: 0 });
      g.blob(0, 0.01, 0.1, [0.03, 0.03, 0.012], '#4a2f20', { seg: 7, rows: 4, am: 0 });
      g.rod([0, 0.15, 0.045], [0, 0.74, 0.02], 0.02, 0.016, 6, '#6b4028');
      g.box(0, 0.72, 0.01, 0.05, 0.13, 0.03, '#6b4028');
      for (const s of [-1, 1]) for (let i = 0; i < 3; i++) g.rod([s * 0.02, 0.75 + i * 0.03, 0.01], [s * 0.05, 0.75 + i * 0.03, 0.01], 0.006, 0.008, 4, '#f3e6c8');
      for (let i = -1; i < 2; i++) g.rod([i * 0.009, -0.12, 0.108], [i * 0.006, 0.74, 0.045], 0.0025, 0.0025, 3, '#f6f6f6');
      return g;
    }),
  kemence: () =>
    memo('c_kemence', () => {
      const g = G();
      g.box(0, 0, 0, 0.1, 0.3, 0.06, '#a8602f', { taper: 0.8, bottom: 1 });
      g.box(0, 0.02, 0.034, 0.085, 0.26, 0.012, '#d9a060', { taper: 0.8 });
      g.rod([0, 0.3, 0], [0, 0.43, 0], 0.018, 0.016, 5, '#6b4028');
      g.blob(0, 0.46, 0, [0.032, 0.035, 0.022], '#6b4028', { seg: 6, rows: 4, am: 0 });
      for (let i = -1; i < 2; i++) g.rod([i * 0.018, 0.03, 0.05], [i * 0.01, 0.43, 0.022], 0.0025, 0.0025, 3, '#f6f6f6');
      return g;
    }),
  yay: () =>
    memo('c_yay', () => {
      const g = G();
      g.rod([-0.3, 0, 0], [0.16, 0, 0], 0.01, 0.01, 5, '#6b4028');
      g.rod([-0.29, -0.03, 0], [0.13, -0.025, 0], 0.006, 0.006, 3, '#f6f0e0');
      return g;
    }),
  def: () =>
    memo('c_def', () => {
      const g = G();
      g.lathe(
        [
          [0.17, -0.03],
          [0.18, 0],
          [0.17, 0.03],
        ],
        16,
        '#a8602f',
      );
      g.cyl(0, 0.02, 0, 0.168, 0.168, 0.01, 16, '#fbf0d8');
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * 6.283;
        g.blob(S(a) * 0.185, 0, C(a) * 0.185, 0.02, '#f0c04a', { seg: 5, rows: 4, am: 0, gl: 1 });
      }
      return g;
    }),
  kasik: () =>
    memo('c_kasik', () => {
      const g = G();
      for (const s of [-1, 1]) {
        g.rod([0, 0, 0], [s * 0.035, 0.11, 0.02], 0.009, 0.009, 4, '#e0b070');
        g.blob(s * 0.045, 0.15, 0.025, [0.032, 0.045, 0.014], '#d8443a', { seg: 6, rows: 4, am: 0 });
      }
      return g;
    }),
  mendil: (c = '#ffffff') =>
    memo('c_mendil' + c, () => {
      const g = G(),
        p = [
          [0, 0, 0],
          [0.03, 0.16, 0.02],
          [0.17, 0.13, 0.05],
          [0.15, -0.01, 0.03],
        ];
      g.face(p, c);
      g.face([...p].reverse(), c);
      const q = [
        [0, 0, 0],
        [0.15, -0.01, 0.03],
        [0.1, -0.13, 0.0],
      ];
      g.face(q, mixc(c, '#c8392f', 0.15));
      g.face([...q].reverse(), mixc(c, '#c8392f', 0.15));
      for (let i = 0; i < g.nv; i++) g.a[i * 4 + 2] = 0.05;
      return g;
    }),
};
