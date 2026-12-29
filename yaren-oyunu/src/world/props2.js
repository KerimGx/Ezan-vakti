// Yeni diyarların yapıları: liman, orman, bozkır
import { Geo, rng, mixc, col, ss, lerp } from './kit.js';
import { memo, tiled, win, egik } from './props.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  G = () => new Geo();
const W1 = '#a8703f',
  W2 = '#7a4f38',
  W3 = '#c9965f';
export const tabela = (k = 'balik', c = '#fff4dc') =>
  memo('tabela' + k + c, () => {
    const g = G();
    g.rod([0, 2.3, 0], [0, 2.3, 0.95], 0.035, 0.03, 5, '#4a4048');
    for (const z of [0.3, 0.8]) g.rod([0, 2.3, z], [0, 2.12, z], 0.012, 0.012, 4, '#4a4048');
    const q = G();
    q.box(0, 0, 0, 0.9, 0.62, 0.07, W2);
    for (const s of [1, -1]) {
      const e = G();
      e.box(0, 0.05, 0.04, 0.8, 0.52, 0.015, c);
      const D = (x, y, w, h, cc, r = 0) => e.box(x, y, 0.056, w, h, 0.012, cc, { ry: r });
      if (k === 'balik') {
        e.blob(-0.04, 0.31, 0.06, [0.2, 0.11, 0.02], '#3f8fc0', { seg: 12, am: 0 });
        e.face(
          [
            [0.13, 0.31, 0.07],
            [0.29, 0.2, 0.07],
            [0.29, 0.42, 0.07],
          ],
          '#3f8fc0',
        );
        e.blob(-0.14, 0.33, 0.085, 0.02, '#ffffff', { seg: 6, rows: 4 });
      }
      if (k === 'kahve') {
        D(-0.03, 0.18, 0.24, 0.2, '#c8392f');
        D(0.12, 0.22, 0.07, 0.1, '#c8392f');
        D(-0.03, 0.13, 0.36, 0.04, '#8a5a3a');
        for (const x of [-0.09, 0.02]) D(x, 0.42, 0.03, 0.09, '#b9a99a');
      }
      if (k === 'olta') {
        e.rod([-0.28, 0.12, 0.06], [0.22, 0.5, 0.06], 0.018, 0.01, 5, '#8a5a3a');
        e.rod([0.22, 0.5, 0.06], [0.24, 0.22, 0.06], 0.006, 0.006, 4, '#4a4048');
        e.blob(0.24, 0.2, 0.06, 0.045, '#e8443a', { seg: 7, rows: 5 });
      }
      if (k === 'han') {
        D(0, 0.14, 0.5, 0.1, '#8a5a3a');
        D(0.05, 0.24, 0.4, 0.08, '#c8392f');
        D(-0.17, 0.24, 0.12, 0.09, '#ffffff');
        D(-0.25, 0.14, 0.05, 0.3, '#8a5a3a');
      }
      if (k === 'simit') {
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * 6.283;
          e.blob(S(a) * 0.15, 0.31 + C(a) * 0.15, 0.06, 0.045, '#c9803a', { seg: 6, rows: 4 });
        }
      }
      if (k === 'kalp') {
        for (const x of [-0.08, 0.08]) e.blob(x, 0.36, 0.06, [0.1, 0.1, 0.02], '#ec6a4c', { seg: 10, am: 0 });
        e.face(
          [
            [-0.17, 0.33, 0.07],
            [0, 0.13, 0.07],
            [0.17, 0.33, 0.07],
          ],
          '#ec6a4c',
        );
      }
      if (k === 'fener') {
        D(0, 0.14, 0.2, 0.24, '#ffd15c');
        D(0, 0.38, 0.28, 0.05, '#c0702a');
        D(0, 0.43, 0.14, 0.05, '#c0702a');
        D(0, 0.1, 0.26, 0.05, '#c0702a');
      }
      if (k === 'cekic') {
        e.rod([-0.15, 0.12, 0.06], [0.12, 0.42, 0.06], 0.022, 0.022, 5, '#8a5a3a');
        D(0.13, 0.39, 0.22, 0.12, '#6b6a72');
      }
      if (k === 'kup') {
        e.lathe(
          [
            [0.06, 0.12],
            [0.16, 0.28],
            [0.07, 0.42],
            [0.1, 0.47],
          ],
          10,
          '#c9734a',
          { z: 0.06 },
        );
      }
      q.add(e, { ry: s > 0 ? 0 : PI });
    }
    g.add(q, { y: 1.5, z: 0.55, ry: PI / 2 });
    return g;
  });
export const rihtim = (L = 8) =>
  memo('rihtim' + L, () => {
    const g = G(),
      r = rng(L * 5),
      c = ['#cfc3b2', '#bdb0a0', '#d9cfc0', '#b3a698'];
    for (let j = 0; j < 4; j++)
      for (let i = 0; i < Math.round(L / 1.1); i++) {
        const n = Math.round(L / 1.1);
        g.box(-L / 2 + ((i + 0.5) * L) / n + (j % 2 ? 0.2 : -0.1), -2.6 + j * 0.85, 0, L / n - 0.05, 0.83, 1.2 + r() * 0.08, c[(r() * 4) | 0], { ao: 0.7 });
      }
    g.box(0, 0.78, 0, L, 0.24, 1.4, '#e3d9ca', { bottom: 1 });
    for (let i = 0; i < Math.round(L / 1.6); i++) g.box(-L / 2 + 0.8 + i * 1.6, 0.8, 0.12, 0.05, 0.235, 1.18, '#b3a698');
    return g;
  });
export const baba = () =>
  memo('baba', () => {
    const g = G();
    g.lathe(
      [
        [0.2, 0],
        [0.15, 0.1],
        [0.13, 0.38],
        [0.24, 0.46],
        [0.24, 0.55],
        [0.001, 0.6],
      ],
      12,
      '#4a4a56',
      { gl: 0.5 },
    );
    g.lathe(
      [
        [0.17, 0.14],
        [0.21, 0.2],
        [0.17, 0.26],
      ],
      10,
      '#d9c09a',
    );
    return g;
  });
export const tekne = (c = '#2f7fb8', c2 = '#fff6e6') =>
  memo('tekne' + c, () => {
    const g = G(),
      N = 12;
    const sec = i => {
      const t = i / N,
        z = -2.9 + 5.8 * t,
        w = 1.15 * Math.pow(S(PI * (0.1 + t * 0.87)), 0.62),
        y = 0.75 + 0.75 * Math.pow(Math.abs(t - 0.42) * 1.9, 2.3);
      return [z, w, y];
    };
    for (let i = 0; i < N; i++) {
      const [z0, w0, y0] = sec(i),
        [z1, w1, y1] = sec(i + 1);
      for (const s of [-1, 1]) {
        const f = [
            [0, -0.5, z0],
            [0, -0.5, z1],
            [s * w1 * 0.78, 0.1, z1],
            [s * w0 * 0.78, 0.1, z0],
          ],
          u = [
            [s * w0 * 0.78, 0.1, z0],
            [s * w1 * 0.78, 0.1, z1],
            [s * w1, y1, z1],
            [s * w0, y0, z0],
          ],
          k = [
            [s * w0, y0, z0],
            [s * w1, y1, z1],
            [s * w1 * 1.05, y1 + 0.12, z1],
            [s * w0 * 1.05, y0 + 0.12, z0],
          ];
        g.face(s < 0 ? f.reverse() : f, '#b8323a');
        g.face(s < 0 ? [...u].reverse() : u, c, { gl: 0.4 });
        g.face(s < 0 ? u : [...u].reverse(), W3);
        g.face(s < 0 ? [...k].reverse() : k, c2);
        g.face(s < 0 ? k : [...k].reverse(), c2);
      }
      g.face(
        [
          [-w0 * 0.85, 0.42, z0],
          [-w1 * 0.85, 0.42, z1],
          [w1 * 0.85, 0.42, z1],
          [w0 * 0.85, 0.42, z0],
        ],
        i % 2 ? '#c9965f' : '#bd8a55',
      );
    }
    for (const [i, f] of [
      [0, -1],
      [N, 1],
    ]) {
      const [z, w, y] = sec(i),
        P = [
          [-w * 1.05, y + 0.12, z],
          [-w, y, z],
          [-w * 0.78, 0.1, z],
          [0, -0.5, z],
          [w * 0.78, 0.1, z],
          [w, y, z],
          [w * 1.05, y + 0.12, z],
        ];
      g.face(f < 0 ? P : [...P].reverse(), c);
      g.face(f < 0 ? [...P].reverse() : P, W3);
    }
    g.box(0, 0.42, -1.2, 1.25, 1.15, 1.3, c2);
    g.box(0, 1.57, -1.15, 1.5, 0.1, 1.6, c);
    for (const s of [-1, 1]) win(g, s * 0.64, 0.85, -1.2, 0.5, 0.4, (s * PI) / 2, { glass: '#bfe9ff', em: 0.4 });
    win(g, 0, 0.85, -0.54, 0.7, 0.42, 0, { glass: '#bfe9ff', em: 0.4 });
    g.rod([0, 0.4, 0.3], [0, 4.2, 0.2], 0.08, 0.05, 7, W2);
    g.rod([0, 1.4, 0.3], [0, 1.9, 2.4], 0.05, 0.035, 6, W2);
    for (const s of [1, -1]) {
      const f = [
        [0, 1.55, 0.4],
        [0, 2.0, 2.3],
        [0, 3.9, 0.3],
      ];
      g.face(s > 0 ? f : f.reverse(), '#fff2d8');
    }
    g.rod([0, 4.1, 0.2], [0, 1.5, 2.85], 0.012, 0.012, 4, '#5a4a4a');
    g.face(
      [
        [0, 4.15, 0.2],
        [0, 4.4, -0.4],
        [0, 3.95, 0.2],
      ],
      '#e2574c',
    );
    g.face(
      [
        [0, 3.95, 0.2],
        [0, 4.4, -0.4],
        [0, 4.15, 0.2],
      ],
      '#e2574c',
    );
    for (const [x, z] of [
      [1.12, 0.6],
      [-1.12, 0.6],
      [1.12, -0.6],
      [-1.12, -0.6],
    ])
      g.lathe(
        [
          [0.2, -0.06],
          [0.27, 0],
          [0.2, 0.06],
          [0.13, 0],
        ],
        10,
        '#fff',
        { x, y: 0.62, z },
      );
    return g;
  });
export const aglar = () =>
  memo('aglar', () => {
    const g = G();
    for (const x of [-1.5, 1.5]) g.rod([x, -0.2, 0], [x, 1.9, 0], 0.06, 0.05, 6, W2);
    g.rod([-1.6, 1.8, 0], [1.6, 1.8, 0], 0.04, 0.04, 6, W2);
    for (let i = 0; i <= 14; i++) {
      const x = -1.4 + i * 0.2;
      g.rod([x, 1.78, 0.02], [x + S(i) * 0.05, 0.5 + Math.abs(S(i * 0.45)) * 0.35, 0.12], 0.011, 0.011, 3, '#4f9fa8');
    }
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 14; i++) {
        const y = 1.6 - j * 0.19,
          x = -1.4 + i * 0.2;
        g.rod([x, y, 0.03 + j * 0.015], [x + 0.2, y + S(i + j) * 0.04, 0.03 + j * 0.015], 0.01, 0.01, 3, '#4f9fa8');
      }
    for (let i = 0; i < 6; i++) g.blob(-1.2 + i * 0.48, 0.62 + Math.abs(S(i * 1.4)) * 0.2, 0.16, 0.075, i % 2 ? '#ffb03f' : '#e8443a', { seg: 7, rows: 5, am: 0 });
    return g;
  });
export const capa = () =>
  memo('capa', () => {
    const g = G(),
      c = '#4f5566';
    g.rod([0, 0.1, 0], [0, 1.6, 0], 0.08, 0.07, 8, c, { gl: 0.5 });
    g.rod([-0.45, 1.3, 0], [0.45, 1.3, 0], 0.05, 0.05, 6, W2);
    g.lathe(
      [
        [0.1, 1.6],
        [0.17, 1.7],
        [0.1, 1.8],
        [0.07, 1.7],
      ],
      10,
      c,
    );
    for (let i = 0; i < 8; i++) {
      const a = -1.25 + i * 0.357,
        b = a + 0.357;
      g.rod([S(a) * 0.75, 0.85 - C(a) * 0.75, 0], [S(b) * 0.75, 0.85 - C(b) * 0.75, 0], 0.08, 0.08, 6, c, { gl: 0.5 });
    }
    for (const s of [-1, 1]) g.box(s * 0.74, 0.55, 0, 0.26, 0.3, 0.06, c, { taper: 0.3 });
    return g;
  });
export const samandira = (c = '#e8443a') =>
  memo('saman' + c, () => {
    const g = G();
    g.lathe(
      [
        [0.001, -0.4],
        [0.4, -0.25],
        [0.45, 0],
        [0.38, 0.22],
        [0.12, 0.8],
        [0.1, 1.0],
      ],
      14,
      c,
      { gl: 0.4 },
    );
    g.lathe(
      [
        [0.45, -0.04],
        [0.46, 0.06],
      ],
      14,
      '#ffffff',
    );
    g.blob(0, 1.1, 0, 0.13, '#ffe08a', { em: 1, seg: 8, am: 0 });
    return g;
  });
export const flama = (L = 8) =>
  memo('flama' + L, () => {
    const g = G(),
      n = Math.round(L / 0.5),
      q = ['#e2574c', '#f0b03f', '#3f8fc0', '#fff4dc', '#5fb87a'];
    const y = t => 3.1 - S(t * PI) * 0.55;
    for (const s of [-1, 1]) g.rod([(s * L) / 2, -0.2, 0], [(s * L) / 2, 3.2, 0], 0.06, 0.05, 6, W2);
    for (let i = 0; i < n; i++) {
      const a = i / n,
        b = (i + 1) / n,
        x0 = -L / 2 + a * L,
        x1 = -L / 2 + b * L;
      g.rod([x0, y(a), 0], [x1, y(b), 0], 0.012, 0.012, 3, '#5a4a4a');
      const m = (x0 + x1) / 2,
        f = [
          [x0 + 0.06, y(a) - 0.02, 0],
          [m, y(a) - 0.42, 0.03],
          [x1 - 0.06, y(b) - 0.02, 0],
        ];
      g.face(f, q[i % 5]);
      g.face([...f].reverse(), q[i % 5]);
    }
    return g;
  });
export const bank = () =>
  memo('bank', () => {
    const g = G();
    for (const x of [-0.7, 0.7]) {
      g.box(x, -0.1, 0, 0.1, 0.52, 0.46, '#4a4a56');
      g.box(x, 0.4, -0.2, 0.08, 0.5, 0.08, '#4a4a56');
    }
    for (let i = 0; i < 3; i++) g.box(0, 0.42, -0.14 + i * 0.15, 1.7, 0.05, 0.12, W3);
    for (let i = 0; i < 2; i++) g.box(0, 0.58 + i * 0.18, -0.2, 1.7, 0.12, 0.05, W3);
    return g;
  });
export const kulube = (o = {}) =>
  memo('kulube' + JSON.stringify(o), () => {
    const g = G(),
      { w = 4.6, d = 3.8, c = '#a87850', roof = '#5f7f4a' } = o,
      H = 2.0;
    g.box(0, -0.7, 0, w + 0.4, 0.9, d + 0.4, '#8f8a80');
    for (let j = 0; j < 7; j++) {
      const y = 0.34 + j * 0.28;
      for (const s of [-1, 1]) {
        g.rod([-w / 2 - 0.25, y, (s * d) / 2], [w / 2 + 0.25, y, (s * d) / 2], 0.155, 0.155, 8, j % 2 ? c : mixc(c, '#5a3a2a', 0.18));
        g.rod([(s * w) / 2, y + 0.13, -d / 2 - 0.25], [(s * w) / 2, y + 0.13, d / 2 + 0.25], 0.155, 0.155, 8, j % 2 ? mixc(c, '#5a3a2a', 0.1) : c);
      }
    }
    g.box(0, 0.2, 0, w - 0.1, H, d - 0.1, c);
    const Y = 0.2 + H,
      X = w / 2 + 0.5,
      Z = d / 2 + 0.7,
      R = 1.9,
      cs = [roof, mixc(roof, '#2f4a2a', 0.25), mixc(roof, '#c9e08a', 0.2)],
      r = rng(7);
    for (const s of [-1, 1]) {
      egik(g, [-s * X, Y + 0.05, s * Z], [s * X, Y + 0.05, s * Z], [-s * X, Y + R, 0], [s * X, Y + R, 0], cs[0]);
      const q = [
        [-X, Y - 0.02, s * Z],
        [X, Y - 0.02, s * Z],
        [X, Y + R - 0.08, 0],
        [-X, Y + R - 0.08, 0],
      ];
      g.face(s > 0 ? q.reverse() : q, W2, { ao: [0.7, 0.7, 0.7, 0.7], m: 'tahta' });
      g.box(0, Y - 0.06, s * Z, 2 * X, 0.13, 0.07, W2, { m: 'ahsap', keskin: 1 });
      for (const e of [-1, 1]) g.rod([e * X, Y, s * Z], [e * X, Y + R, 0], 0.06, 0.06, 5, W2);
    }
    for (const s of [-1, 1]) {
      const f = [
        [s * (w / 2 + 0.06), Y, d / 2 + 0.3],
        [s * (w / 2 + 0.06), Y, -d / 2 - 0.3],
        [s * (w / 2 + 0.06), Y + R * 0.84, 0],
      ];
      g.face(s > 0 ? f : f.reverse(), c);
    }
    g.rod([-X - 0.1, Y + R + 0.05, 0], [X + 0.1, Y + R + 0.05, 0], 0.12, 0.12, 7, W2);
    for (let i = 0; i < 14; i++) g.blob((r() - 0.5) * w, Y + R * (0.2 + r() * 0.6), (r() < 0.5 ? 1 : -1) * Z * 0.5, [0.3, 0.1, 0.25], '#7fae4f', { seg: 7, am: 0.2 });
    g.box(-w * 0.2, 0.2, d / 2 + 0.14, 1.05, 1.62, 0.12, W2);
    g.box(-w * 0.2, 0.2, d / 2 + 0.2, 0.84, 1.48, 0.08, o.door || '#c0702a');
    g.blob(-w * 0.2 + 0.28, 0.9, d / 2 + 0.27, 0.05, '#f6c945', { seg: 6 });
    g.box(-w * 0.2, -0.02, d / 2 + 0.5, 1.3, 0.2, 0.7, '#8f8a80');
    win(g, w * 0.24, 0.9, d / 2 + 0.16, 0.7, 0.62, 0, { em: 0.8, shut: '#7a4f38', fl: 1 });
    for (const s of [-1, 1]) win(g, s * (w / 2 + 0.16), 0.9, 0, 0.6, 0.6, (s * PI) / 2, { em: 0.8 });
    g.box(w * 0.3, Y + 0.6, -d * 0.22, 0.6, 1.9, 0.6, '#9a8f86', { taper: 0.9 });
    return g;
  });
export const kocaAgac = () =>
  memo('kocaagac', () => {
    const g = G(),
      r = rng(8),
      c1 = '#8f7055',
      c2 = '#6f5442';
    g.lathe(
      [
        [5.2, -1.2, c2],
        [3.7, 0.1, c2],
        [2.95, 1.2, c1],
        [2.65, 3, c1],
        [2.45, 6, '#9a7a5e'],
        [2.6, 8.5, c1],
        [2.0, 10.5, c2],
      ],
      22,
      c1,
      { wob: q => 1 + 0.1 * S(q * 6 + 1) + 0.05 * S(q * 13), aof: y => 0.7 + Math.min(0.3, y * 0.08) },
    );
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + 0.45;
      if (C(a) > 0.86) continue;
      g.rod([S(a) * 2.6, 0.9, C(a) * 2.6], [S(a) * 5.4, -0.4, C(a) * 5.4], 0.75, 0.25, 8, c2);
    }
    for (let i = 0; i < 7; i++) {
      const a = i * 0.9,
        L = 4.6 + r() * 1.6,
        y = 8.4 + r() * 2;
      g.rod([S(a) * 1.4, y - 1.4, C(a) * 1.4], [S(a) * L, y + 1.6, C(a) * L], 0.75, 0.3, 7, c1);
    }
    for (let i = 0; i < 40; i++) {
      const a = i * 2.4,
        q = 6.8 * Math.sqrt((i + 0.5) / 40),
        y = 13.6 - q * 0.52 + r() * 1.1;
      g.blob(S(a) * q, y, C(a) * q, 1.9 + r() * 0.7, i % 3 ? '#6fb45a' : '#93cc68', { c2: '#2f7a4f', sway: 0.02, seg: 10, seed: i, am: 0.17 });
    }
    const z = 2.78;
    g.box(0, 0.1, z, 1.7, 2.35, 0.5, c2, { taper: 0.86 });
    g.box(0, 0.1, z + 0.16, 1.15, 1.8, 0.3, '#5a3a2a', { taper: 0.9 });
    g.box(0, 0.1, z + 0.24, 0.98, 1.68, 0.22, '#c0702a', { taper: 0.9 });
    g.blob(0.3, 0.95, z + 0.4, 0.06, '#f6c945', { seg: 6 });
    g.box(0, -0.12, z + 0.9, 1.9, 0.26, 1.1, '#9a8f7a');
    for (const [a, y] of [
      [0.55, 3.6],
      [-0.6, 4.4],
      [0.1, 5.6],
      [1.4, 3.1],
      [-1.5, 3.4],
    ])
      win(g, S(a) * 2.55, y, C(a) * 2.55, 0.55, 0.75, a, { em: 0.9, fl: 1 });
    for (let i = 0; i < 6; i++) {
      const a = -1 + i * 0.4;
      g.lathe(
        [
          [0.001, -0.3],
          [0.13, -0.18],
          [0.13, 0.05],
          [0.04, 0.12],
        ],
        8,
        ['#ffd98a', '#ffb0a0', '#a8e0ff'][i % 3],
        { x: S(a) * 3.6, y: 5.2 + (i % 2) * 0.7, z: C(a) * 3.6, em: 1 },
      );
      g.rod([S(a) * 3.6, 5.3, C(a) * 3.6], [S(a) * 3.6, 9, C(a) * 3.6], 0.012, 0.012, 3, '#5a4a3a');
    }
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7 + 1.2,
        y = 0.8 + r() * 5;
      g.lathe(
        [
          [0.001, -0.05],
          [0.38, 0],
          [0.28, 0.1],
          [0.001, 0.14],
        ],
        9,
        ['#e8844a', '#7ff0d8', '#f0c070'][i % 3],
        { x: S(a) * 2.75, y, z: C(a) * 2.75, em: i % 3 === 1 ? 0.5 : 0 },
      );
    }
    return g;
  });
export const mantarEv = (c = '#e2574c') =>
  memo('mantarev' + c, () => {
    const g = G();
    g.lathe(
      [
        [1.75, -0.4, '#e9d9be'],
        [1.6, 0.2, '#fff4e0'],
        [1.35, 1.3, '#fff4e0'],
        [1.45, 2.3, '#f3e2c4'],
        [2.2, 2.6, '#e0c9a4'],
      ],
      18,
      '#fff4e0',
      { wob: q => 1 + 0.03 * S(q * 4) },
    );
    const cc = col(c),
      wh = col('#fff8ea');
    const D = [];
    const r = rng(5);
    for (let i = 0; i < 13; i++) {
      const a = i * 2.4,
        y = 0.25 + (i / 13) * 0.7,
        q = Math.sqrt(1 - y * y);
      D.push([S(a) * q, y, C(a) * q, 0.13 + r() * 0.09]);
    }
    g.blob(0, 2.45, 0, [3.0, 2.0, 3.0], c, {
      seg: 44,
      rows: 30,
      am: 0,
      cut: -0.02,
      cf: (x, y, z) => {
        for (const d of D) if (Math.hypot(x - d[0], y - d[1], z - d[2]) < d[3]) return wh;
        return mixc(cc, '#ffffff', Math.max(0, y) * 0.12);
      },
    });
    g.box(0, 0.05, 1.55, 1.15, 1.7, 0.3, W2, { taper: 0.9 });
    g.box(0, 0.05, 1.63, 0.92, 1.54, 0.22, '#6fae5a', { taper: 0.9 });
    g.blob(0.28, 0.8, 1.78, 0.05, '#f6c945', { seg: 6 });
    g.box(0, -0.12, 1.95, 1.4, 0.2, 0.7, '#a39a88');
    for (const a of [-0.75, 0.75, 2.4]) win(g, S(a) * 1.44, 1.0, C(a) * 1.44, 0.46, 0.5, a, { em: 0.9, fl: 1 });
    g.cyl(1.2, 3.6, -0.6, 0.24, 0.2, 1.3, 8, '#c98f6a');
    return g;
  });
export const cadir = (c = '#b8323a', k = 0) =>
  memo('cadir' + c + k, () => {
    const g = Object.assign(G(), { mal: 'kumas' }),
      N = 16;
    if (k === 0) {
      g.lathe(
        [
          [2.5, -0.1],
          [2.42, 1.5],
        ],
        N,
        '#f3e4c8',
        { flat: 1, cf: (j, i) => (i % 2 ? '#f3e4c8' : '#e6d2ae') },
      );
      g.lathe(
        [
          [2.44, 0.95],
          [2.46, 1.35],
        ],
        N,
        c,
        { flat: 1, cf: (j, i) => (i % 2 ? c : '#fbe9c6') },
      );
      g.lathe(
        [
          [2.75, 1.42],
          [1.6, 2.5],
          [0.45, 3.15],
          [0.4, 3.4],
          [0.001, 3.45],
        ],
        N,
        '#fff6e4',
        { flat: 1, cf: (j, i) => (j === 0 ? (i % 2 ? '#fff6e4' : '#efdfc0') : j === 1 ? (i % 4 < 2 ? c : '#fff6e4') : c) },
      );
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * 6.283;
        g.blob(S(a) * 2.74, 1.34, C(a) * 2.74, 0.07, ['#f0b03f', '#2f8f86', '#27608f'][i % 3], { seg: 6, rows: 4 });
      }
      g.box(0, -0.05, 2.36, 1.15, 1.62, 0.22, W2);
      g.box(0, -0.05, 2.42, 0.94, 1.5, 0.2, c);
      g.box(0, 0.3, 2.53, 0.5, 0.7, 0.02, '#fbe9c6');
      g.box(0, 0.45, 2.55, 0.26, 0.4, 0.02, '#27608f');
    } else {
      const f = (a, b) => {
        g.face(a, b);
        g.face([...a].reverse(), mixc(b, '#2a1a2a', 0.3));
      };
      for (let i = 0; i < 8; i++) {
        const x0 = -2.6 + i * 0.65,
          x1 = x0 + 0.65,
          q = i % 2 ? c : mixc(c, '#fff4dc', 0.75),
          sag = x => 0.16 * Math.cos(x * 2.4);
        f(
          [
            [x0, 1.15 + sag(x0), 1.9],
            [x1, 1.15 + sag(x1), 1.9],
            [x1, 2.5 + sag(x1), 0],
            [x0, 2.5 + sag(x0), 0],
          ],
          q,
        );
        f(
          [
            [x0, 2.5 + sag(x0), 0],
            [x1, 2.5 + sag(x1), 0],
            [x1, 0.1, -2.0],
            [x0, 0.1, -2.0],
          ],
          q,
        );
      }
      for (const x of [-2.5, 0, 2.5]) {
        g.rod([x, -0.2, 1.85], [x, 1.35, 1.88], 0.05, 0.045, 6, W1);
        g.rod([x, -0.2, 0], [x, 2.7, 0], 0.06, 0.05, 6, W1);
      }
      for (const s of [-1, 1]) g.rod([s * 2.55, 1.1, 1.9], [s * 3.3, -0.1, 2.9], 0.015, 0.015, 3, '#d9c09a');
    }
    return g;
  });
export const kervansaray = () =>
  memo('kervan', () => {
    const g = G(),
      c = '#e3cda2',
      c2 = '#cdb285',
      r = rng(6),
      W = 15,
      D = 11,
      H = 4.4;
    g.box(0, -1, 0, W + 0.6, 1.3, D + 0.6, '#b39a74');
    g.box(0, 0.3, 0, W, H, D, c, { taper: 0.985 });
    for (let i = 0; i < 70; i++) {
      const s = i % 4,
        u = (r() - 0.5) * 0.94,
        y = 0.5 + r() * 3.8,
        q = s < 2;
      const x = q ? u * W : (((s === 2 ? 1 : -1) * W) / 2) * 0.995,
        z = q ? (((s ? -1 : 1) * D) / 2) * 0.995 : u * D;
      g.box(x, y, z, q ? 0.8 : 0.1, 0.34, q ? 0.1 : 0.8, [c2, '#efdcb4', '#d9c095'][i % 3]);
    }
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        g.lathe(
          [
            [1.15, -1, c2],
            [1.0, 1, c],
            [0.92, H + 0.9, c],
            [1.12, H + 1.1, c2],
            [1.12, H + 1.5, c2],
          ],
          12,
          c,
          { x: (x * W) / 2, z: (z * D) / 2 },
        );
        g.lathe(
          [
            [1.2, H + 1.5],
            [0.5, H + 2.7],
            [0.02, H + 3.3],
          ],
          12,
          '#c0603f',
          { x: (x * W) / 2, z: (z * D) / 2, flat: 1, cf: (j, k) => (k % 2 ? '#c0603f' : '#a8503a') },
        );
      }
    for (let i = 0; i < 11; i++) for (const s of [-1, 1]) g.box(-W / 2 + 1.4 + i * 1.22, H + 0.3, s * (D / 2 - 0.2), 0.7, 0.6, 0.4, c2);
    g.box(0, 0.1, D / 2 + 0.3, 5.2, 5.9, 1.2, '#efdcb4');
    g.box(0, 6.0, D / 2 + 0.3, 5.6, 0.3, 1.5, c2);
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 9; i++) {
        const a = Math.abs(i - 4) * 0.5,
          top = 3.2 + 1.5 * Math.sqrt(Math.max(0, 1 - (a / 2.1) ** 2));
        if (j === 0) g.box((i - 4) * 0.5, top, D / 2 + 0.94, 0.52, 0.34, 0.1, i % 2 ? '#2f8f9a' : '#fff4dc', { gl: 0.6 });
      }
    for (let i = 0; i < 8; i++)
      for (const s of [-1, 1]) {
        const y = 0.5 + i * 0.62;
        g.box(s * 2.3, y, D / 2 + 0.92, 0.36, 0.36, 0.06, i % 2 ? '#c8392f' : '#2f8f9a', { gl: 0.5, ry: 0 });
      }
    g.box(0, 0.1, D / 2 + 0.75, 3.0, 3.5, 0.5, '#8a6a4a');
    g.box(0, 0.1, D / 2 + 0.95, 2.5, 3.1, 0.2, '#7a4f38');
    for (const s of [-1, 1]) {
      g.box(s * 0.62, 0.16, D / 2 + 1.06, 1.12, 2.9, 0.06, '#a8703f');
      for (let i = 0; i < 4; i++) for (const x of [-0.32, 0.32]) g.blob(s * 0.62 + x, 0.6 + i * 0.7, D / 2 + 1.1, 0.06, '#d9a03f', { seg: 6, rows: 4, gl: 1 });
    }
    g.box(0, -0.1, D / 2 + 1.7, 4.6, 0.3, 1.4, '#c9b08a');
    for (const x of [-5.2, 5.2]) win(g, x, 2.2, D / 2 + 0.02, 0.7, 1.1, 0, { em: 0.8, fr: '#8a6a4a' });
    g.blob(0, H + 0.3, 0, [2.6, 2.2, 2.6], '#d8a86a', { c2: '#b8804a', seg: 18, am: 0, cut: 0 });
    g.lathe(
      [
        [0.12, H + 2.4],
        [0.05, H + 3.2],
        [0.001, H + 3.4],
      ],
      8,
      '#f0c04a',
      { gl: 1 },
    );
    return g;
  });
export const tasBas = (v = 0) =>
  memo('tasbas' + v, () => {
    const g = Object.assign(G(), { mal: 'kaya' }),
      c = ['#cbbfae', '#bfb2a2', '#d6cab8'][v % 3],
      c2 = '#8f8478';
    g.box(0, -0.5, 0, 2.3, 0.9, 2.0, c2, { ry: v });
    g.lathe(
      [
        [0.55, 0.2],
        [0.72, 0.7],
        [0.95, 1.2],
        [1.02, 1.9],
        [0.95, 2.5],
        [0.7, 2.8],
      ],
      14,
      c,
      { wob: q => 1 + 0.06 * S(q * 3 + v) + 0.1 * C(q) },
    );
    if (v % 3 === 0)
      g.lathe(
        [
          [1.0, 2.35, c],
          [0.95, 2.7, c],
          [0.55, 3.7, c],
          [0.2, 4.1, c2],
          [0.001, 4.2, c2],
        ],
        12,
        c,
      );
    else if (v % 3 === 1) {
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * 6.283;
        g.blob(S(a) * 0.8, 2.7, C(a) * 0.75, 0.32, c, { c2, seg: 8, am: 0.1 });
      }
      g.blob(0, 2.8, 0, [0.8, 0.4, 0.8], c, { seg: 10 });
    } else {
      for (let i = 0; i < 9; i++) {
        const a = -1.3 + i * 0.325;
        g.box(S(a) * 0.95, 2.45, C(a) * 0.92 - 0.1, 0.28, 0.55, 0.16, c, { ry: a, taper: 0.7 });
      }
      g.blob(0, 2.7, 0, [0.85, 0.3, 0.85], c2, { seg: 10 });
    }
    g.box(0, 1.5, 1.08, 0.26, 0.72, 0.34, c, { taper: 0.6 });
    for (const s of [-1, 1]) {
      g.box(s * 0.42, 2.12, 0.95, 0.5, 0.13, 0.26, c);
      g.blob(s * 0.4, 1.95, 0.98, [0.2, 0.12, 0.1], '#7a6f64', { seg: 8, am: 0 });
      g.blob(s * 0.4, 1.95, 1.03, [0.13, 0.09, 0.08], c, { seg: 8, am: 0 });
      g.box(s * 1.02, 1.6, 0.05, 0.16, 0.5, 0.34, c2);
    }
    g.box(0, 1.28, 1.08, 0.5, 0.06, 0.1, '#7a6f64');
    if (v % 2 === 0)
      for (let i = 0; i < 9; i++) {
        const a = -1.1 + i * 0.275;
        g.blob(S(a) * 0.72, 0.95 - C(a) * 0.15, C(a) * 0.8 + 0.05, [0.2, 0.42, 0.2], c, { c2, seg: 7, am: 0.1 });
      }
    return g;
  });
export const balya = () =>
  memo('balya', () => {
    const g = G();
    g.rod([-0.6, 0.55, 0], [0.6, 0.55, 0], 0.55, 0.55, 14, '#e6c36a');
    for (const s of [-1, 1]) {
      const b = G();
      b.cyl(0, 0, 0, 0.55, 0.55, 0.02, 14, '#f0d58a');
      b.cyl(0, 0.02, 0, 0.36, 0.36, 0.01, 14, '#d9b458');
      b.cyl(0, 0.03, 0, 0.18, 0.18, 0.01, 14, '#f0d58a');
      g.add(b, { x: s * 0.6, y: 0.55, rz: (-s * PI) / 2 });
    }
    for (const x of [-0.25, 0.25]) g.rod([x - 0.02, 0.55, 0], [x + 0.02, 0.55, 0], 0.56, 0.56, 14, '#b8904a');
    return g;
  });
export const yigin = () =>
  memo('yigin', () => {
    const g = G();
    g.lathe(
      [
        [1.0, -0.1],
        [1.15, 0.4],
        [0.9, 1.2],
        [0.35, 2.0],
        [0.001, 2.3],
      ],
      12,
      '#e6c36a',
      { wob: q => 1 + 0.05 * S(q * 6), aof: y => 0.75 + y * 0.12 },
    );
    g.rod([0, 2, 0], [0, 2.8, 0], 0.05, 0.04, 5, W2);
    return g;
  });
export const tuz = (v = 0) =>
  memo('tuz' + v, () => {
    const g = G(),
      r = rng(v + 40);
    for (let i = 0; i < 7; i++) {
      const s = 0.25 + r() * 0.45,
        x = (r() - 0.5) * 1.4,
        z = (r() - 0.5) * 1.2;
      g.box(x, -0.15, z, s, s * (1 + r()), s, ['#ffffff', '#ffe9ee', '#f3f7fb', '#ffdfe6'][i % 4], { ry: r() * 3, gl: 0.6, ao: 0.75 });
    }
    return g;
  });
export const kavak = (v = 0) =>
  memo('kavak' + v, () => {
    const g = G(),
      r = rng(v + 61),
      H = 6 + v * 0.8;
    g.rod([0, -0.2, 0], [0, H * 0.6, 0], 0.17, 0.07, 7, '#c9bfa8', { m: 'kabuk' });
    const n = 7;
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1),
        q = lerp(0.72, 0.3, f * f) * (i ? 1 : 0.8),
        c = mixc('#8db850', '#cfe07a', f);
      g.blob((r() - 0.5) * 0.3, 1.7 + f * (H - 2.1), (r() - 0.5) * 0.3, [q, q * 1.35, q], c, { c2: '#5f8f3f', seg: 8, rows: 6, seed: i + v * 9, sway: 0.03, yap: 3, am: 0.16 });
    }
    return g;
  });
export const asma = (v = 0) =>
  memo('asma' + v, () => {
    const g = G(),
      r = rng(v + 6);
    for (const x of [-1.1, 1.1]) g.rod([x, -0.2, 0], [x, 1.35, 0], 0.05, 0.05, 5, W2);
    for (const y of [0.75, 1.25]) g.rod([-1.1, y, 0], [1.1, y, 0], 0.012, 0.012, 3, '#8a7a6a');
    for (const x of [-0.55, 0.55]) g.rod([x, -0.1, 0], [x + 0.1, 1.1, 0], 0.06, 0.04, 5, '#6b4a3a');
    for (let i = 0; i < 9; i++) g.blob(-1 + i * 0.25, 1.0 + r() * 0.3, (r() - 0.5) * 0.3, 0.26, '#8fbf4a', { c2: '#4f8a3a', seg: 7, am: 0.2, seed: i, sway: 0.06 });
    for (let i = 0; i < 6; i++) {
      const x = -0.9 + i * 0.36,
        z = i % 2 ? 0.22 : -0.2;
      for (let k = 0; k < 7; k++) g.blob(x + S(k * 2.4) * 0.06, 0.86 - k * 0.04, z + C(k * 2.4) * 0.06, 0.05, v % 2 ? '#c9d96a' : '#6a3f8f', { seg: 5, rows: 4, am: 0 });
    }
    return g;
  });
export const saz = (v = 0) =>
  memo('saz' + v, () => {
    const g = G(),
      r = rng(v + 15);
    for (let i = 0; i < 14; i++) {
      const a = r() * 6.28,
        q = r() * 0.55,
        h = 1.0 + r() * 0.9,
        x = S(a) * q,
        z = C(a) * q,
        l = (r() - 0.5) * 0.3;
      g.rod([x, -0.5, z], [x + l, h, z + l * 0.5], 0.025, 0.012, 4, i % 2 ? '#8fb04f' : '#6f9a48', { sway: 0.16 });
      if (i % 3 === 0) g.rod([x + l * 0.8, h - 0.1, z + l * 0.4], [x + l, h + 0.22, z + l * 0.5], 0.055, 0.05, 8, '#8a5a3a', { sway: 0.16, m: 'kumas' }).rod([x + l, h + 0.2, z + l * 0.5], [x + l * 1.05, h + 0.38, z + l * 0.5], 0.014, 0.004, 4, '#b89a5a', { sway: 0.16 });
      // kılıç yaprak: dipten çıkıp uca doğru kıvrılır
      const b = r() * 6.28,
        u = 0.75 + r() * 0.8,
        dx = S(b),
        dz = C(b),
        P = (t, k) => [x + dx * 0.55 * u * t * t + dz * k, -0.4 + (u + 0.4) * t - 0.35 * t * t * t, z + dz * 0.55 * u * t * t - dx * k];
      for (let k = 0; k < 3; k++) {
        const w = [0.03, 0.036, 0.024, 0.002],
          F = [P(k / 3, -w[k]), P(k / 3, w[k]), P((k + 1) / 3, w[k + 1]), P((k + 1) / 3, -w[k + 1])];
        g.face(F, i % 2 ? '#9dbd5a' : '#7fa84c', { sway: 0.14 });
        g.face([...F].reverse(), '#6a9244', { sway: 0.14 });
      }
    }
    return g;
  });
export const nilufer = (v = 0) =>
  memo('nilufer' + v, () => {
    const g = G(),
      r = rng(v + 2);
    for (let i = 0; i < 5; i++) {
      const x = (r() - 0.5) * 2.4,
        z = (r() - 0.5) * 2.4,
        R = 0.28 + r() * 0.2;
      g.cyl(x, 0, z, R, R, 0.025, 11, '#6fb45a', { top: i % 2 ? '#7cc25a' : '#5fa64f' });
      if (i < 2) {
        for (let k = 0; k < 8; k++) {
          const a = k * 0.785;
          g.blob(x + S(a) * 0.1, 0.1, z + C(a) * 0.1, [0.07, 0.09, 0.07], ['#ff9ec4', '#ffffff'][v % 2], { seg: 6, rows: 4, am: 0 });
        }
        g.blob(x, 0.13, z, 0.06, '#ffd54a', { seg: 6, rows: 4 });
      }
    }
    return g;
  });
export const kutuk = (v = 0) =>
  memo('kutuk' + v, () => {
    const g = G();
    g.rod([-1.4, 0.32, 0], [1.4, 0.38, 0.1], 0.36, 0.32, 10, '#7f624c');
    for (const [x, s] of [
      [-1.4, -1],
      [1.4, 1],
    ]) {
      const b = G();
      b.cyl(0, 0, 0, 0.33, 0.33, 0.02, 12, '#d9b48a');
      b.cyl(0, 0.02, 0, 0.2, 0.2, 0.01, 12, '#c49a6c');
      g.add(b, { x, y: s < 0 ? 0.32 : 0.38, z: s < 0 ? 0 : 0.1, rz: (-s * PI) / 2 });
    }
    for (let i = 0; i < 6; i++) g.blob(-1.1 + i * 0.42, 0.62, (i % 2) * 0.1 - 0.05, [0.3, 0.1, 0.24], '#7fae4f', { seg: 8, am: 0.2, seed: i });
    g.lathe(
      [
        [0.05, 0.6],
        [0.04, 0.8],
      ],
      6,
      '#fff4e0',
      { x: 0.5 },
    );
    g.blob(0.5, 0.8, 0, [0.16, 0.1, 0.16], '#e8844a', { seg: 8, am: 0 });
    return g;
  });
export const egrelti = (v = 0) =>
  memo('egrelti' + v, () => {
    const g = G(),
      r = rng(v + 12);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.39996 + r() * 0.3,
        L = (i < 7 ? 0.95 : 0.7) * (0.85 + r() * 0.35),
        k = i < 7 ? 0.62 : 1.0,
        x = S(a),
        z = C(a),
        D = [];
      for (let j = 0; j <= 4; j++) {
        const t = j / 4;
        D.push([x * L * t, 0.02 + L * k * S(t * 2.2) * 0.95, z * L * t]);
      }
      g.dal(D, L * 0.72, 2, i % 2 ? '#7fbd58' : '#9ace66', '#3f7a3c', { yan: [z, 0, -x], cati: 0.05, sway: 0.16, ao: 0.55 });
    }
    return g;
  });
export const yosunTas = (h = 2.6, v = 0) =>
  memo('yosuntas' + h + v, () => {
    const g = G();
    g.blob(0, h * 0.42, 0, [0.55, h * 0.62, 0.42], '#a5a39a', {
      c2: '#6f7068',
      am: 0.16,
      seg: 9,
      seed: v * 3 + 1,
      flat: 1,
      cf: (x, y, z, d) => (y > 0.55 ? col('#7fae4f') : mixc('#6f7068', '#b0ada2', ss(0.1, 0.9, 0.5 + y * 0.5))),
    });
    for (let i = 0; i < 7; i++) {
      const q = (i / 7) * 6.283;
      g.blob(S(q) * 0.17, h * 0.5 + C(q) * 0.17, 0.39, 0.045, '#9dffcf', { em: 0.9, seg: 6, am: 0 });
    }
    g.blob(0, h * 0.5, 0.4, 0.07, '#9dffcf', { em: 0.9, seg: 7, am: 0 });
    return g;
  });
export const oba = () =>
  memo('oba', () => {
    const g = G();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * 6.283;
      g.blob(S(a) * 0.62, 0.06, C(a) * 0.62, [0.17, 0.13, 0.15], '#9a8f86', { seg: 7, am: 0.2, seed: i });
    }
    for (let i = 0; i < 4; i++) {
      const a = i * 0.785;
      g.rod([S(a) * 0.45, 0.06, C(a) * 0.45], [-S(a) * 0.45, 0.16, -C(a) * 0.45], 0.07, 0.06, 6, '#6b4630');
    }
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26;
      g.lathe(
        [
          [0.14, 0.1, '#ff7a2a'],
          [0.11, 0.34, '#ffb13a'],
          [0.001, 0.75 + (i % 2) * 0.2, '#ffe88a'],
        ],
        6,
        '#ff9a3a',
        { x: S(a) * 0.14, z: C(a) * 0.14, em: 1, sway: 0.25 },
      );
    }
    for (const s of [-1, 1]) g.rod([s * 0.75, -0.1, 0], [s * 0.1, 1.5, 0], 0.04, 0.03, 5, W2);
    g.rod([0, 1.45, 0], [0, 1.05, 0], 0.012, 0.012, 3, '#3a3436');
    g.lathe(
      [
        [0.12, 0.72],
        [0.24, 0.82],
        [0.22, 1.0],
        [0.26, 1.04],
      ],
      10,
      '#3a3436',
      { gl: 0.5 },
    );
    return g;
  });
export const buzDelik = () =>
  memo('buzdelik', () => {
    const g = G();
    g.lathe(
      [
        [1.25, 0.05],
        [1.1, 0.16],
        [0.92, 0.12],
        [0.88, -0.05],
      ],
      18,
      '#f4fbff',
      { wob: q => 1 + 0.06 * S(q * 5) },
    );
    g.face(
      [...Array(16)].map((_, i) => [S((i / 16) * 6.283) * 0.92, 0.02, C((i / 16) * 6.283) * 0.92]),
      '#2f7fb8',
      { gl: 1, em: 0.15 },
    );
    return g;
  });
export const savasHavuz = (R = 1.5, c = '#4fc9dc', kenar = 0) =>
  memo('shavuz' + R.toFixed(1) + c + kenar, () => {
    const g = G(),
      n = 26;
    const wb = q => 1 + 0.05 * S(q * 3 + 1) + 0.03 * S(q * 7);
    const b = g.nv,
      c0 = mixc(c, '#1f5f9a', 0.45);
    g.kat = [0, 0, 0, 0];
    g.vert(0, 0.05, 0, 0, 1, 0, c0, 0.18, 1, 1);
    for (let k = 0; k <= n; k++) {
      const q = (k / n) * 6.283;
      g.vert(S(q) * R * wb(q), 0.05, C(q) * R * wb(q), 0, 1, 0, col(c), 0.18, 1, 1);
    }
    for (let k = 0; k < n; k++) g.i.push(b, b + 1 + k, b + 2 + k);
    const st = [
        ['#b9ada0', '#a3988c', '#cfc4b6'],
        ['#eaf6ff', '#cfe7f6', '#ffffff'],
        ['#8f86c0', '#7a70b0', '#a59ad0'],
        ['#e6c39a', '#d9a884', '#f0d3ae'],
      ][kenar],
      r = rng(5);
    for (let i = 0; i < 17; i++) {
      const q = (i / 17) * 6.283,
        w = R * wb(q) + 0.1;
      g.blob(S(q) * w, 0.05, C(q) * w, [0.24 + r() * 0.1, 0.13 + r() * 0.07, 0.2 + r() * 0.08], st[i % 3], { seg: 7, rows: 5, am: 0.16, seed: i });
    }
    return g;
  });
