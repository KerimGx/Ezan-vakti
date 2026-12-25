// Sandık: içi oyuk gövde ve menteşeden dönen, iç yüzü kapalı kubbeli kapak
import { Geo, mixc, rng } from './kit.js';
import { memo } from './props.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  G = () => new Geo();
const W = 0.92,
  D = 0.62,
  H = 0.42,
  K = 0.055,
  R = 0.2; /* en, derinlik, gövde boyu, tahta kalınlığı, kapak kubbesi */
/** yüzü istenen yöne çevirerek ekler */
const yuz = (g, p, d, c, o) => {
  const u = [0, 1, 2].map(i => p[1][i] - p[0][i]),
    v = [0, 1, 2].map(i => p[2][i] - p[0][i]),
    n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  g.face(n[0] * d[0] + n[1] * d[1] + n[2] * d[2] < 0 ? [...p].reverse() : p, c, o);
};
/** renk takımı: şehirlerin sandığı kendi ağacına ve nakışına boyanır */
export const SANDIK_R = {
  koy: ['#b8703f', '#8f4f2f', '#f3c24f', '#c8392f'],
  ova: ['#c07a40', '#93522c', '#f3c24f', '#5f9f4f'],
  teras: ['#d9b48a', '#b48a62', '#e9c65f', '#2f9fb8'],
  vadi: ['#b56a44', '#8a4a34', '#e9b04f', '#8f5fb0'],
  magara: ['#5f5390', '#42396f', '#8fe6ff', '#c98cff'],
  doruk: ['#9a7a66', '#735748', '#dfeaf6', '#4f8fc0'],
  kale: ['#5a4668', '#3f3150', '#d9a03f', '#c8395f'],
  liman: ['#a87850', '#7f5638', '#e9c65f', '#2f7fb8'],
  orman: ['#8a6a44', '#644a30', '#c9b04f', '#4f9f5a'],
  bozkir: ['#c98f55', '#a06a3c', '#f0c04a', '#c0603f'],
  mekke: ['#8f6440', '#6a472e', '#f3cf62', '#2f8f6a'],
  ada: ['#e6ddcc', '#b9a88e', '#e9c65f', '#2f7fc0'],
  derin: ['#a8774e', '#7a5238', '#f0b84a', '#3f9f98'],
  yayla: ['#8a5f3f', '#65432c', '#d9b04a', '#b8443a'],
  kaf: ['#4f9f8a', '#2f6f68', '#ffe08a', '#7a4fc0'],
};
/** gövde: bos → içi boşalmış, değilse kadife üstünde altınlar */
export const sandikG = (id = 'koy', bos = 0, tas = 1) =>
  memo('sg' + id + bos + tas, () => {
    const g = G(),
      [c, c2, al, kd] = SANDIK_R[id] || SANDIK_R.koy,
      X = W / 2,
      Z = D / 2,
      r = rng(7),
      y0 = 0.07,
      koyu = mixc(c2, '#1a0f14', 0.45);
    if (tas) {
      g.box(0, -0.7, 0, W + 0.42, 0.72, D + 0.4, '#b5a99c', { top: '#cbbfb0', ao: 0.7 });
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * 6.283 + 0.4;
        g.blob(S(a) * 0.74, 0.0, C(a) * 0.6, [0.13 + r() * 0.05, 0.07, 0.11 + r() * 0.04], '#a89c90', { seg: 7, rows: 4, am: 0.2, seed: i });
      }
    }
    for (const x of [-1, 1]) for (const z of [-1, 1]) g.box(x * (X - 0.07), 0.01, z * (Z - 0.07), 0.12, 0.08, 0.12, c2);
    // dış duvarlar: üç sıra tahta
    for (let j = 0; j < 3; j++) {
      const a = y0 + (j * (H - y0)) / 3,
        h = (H - y0) / 3 - 0.008,
        k = j % 2 ? c : mixc(c, c2, 0.22);
      g.box(0, a, Z - K / 2, W, h, K, k, { ao: 0.82 });
      g.box(0, a, -Z + K / 2, W, h, K, k, { ao: 0.82 });
      for (const s of [-1, 1]) g.box(s * (X - K / 2), a, 0, K, h, D - K * 2, k, { ao: 0.82 });
    }
    // iç yüzler ve taban (hepsi içe bakar)
    const x = X - K,
      z = Z - K,
      t = H - 0.01,
      b = y0 + 0.03,
      ic = [0.45, 0.45, 0.9, 0.9],
      q = mixc(kd, '#2a1020', 0.35);
    yuz(
      g,
      [
        [-x, b, z],
        [x, b, z],
        [x, t, z],
        [-x, t, z],
      ],
      [0, 0, -1],
      q,
      { ao: ic },
    );
    yuz(
      g,
      [
        [-x, b, -z],
        [x, b, -z],
        [x, t, -z],
        [-x, t, -z],
      ],
      [0, 0, 1],
      q,
      { ao: ic },
    );
    for (const s of [-1, 1])
      yuz(
        g,
        [
          [s * x, b, -z],
          [s * x, b, z],
          [s * x, t, z],
          [s * x, t, -z],
        ],
        [-s, 0, 0],
        q,
        { ao: ic },
      );
    yuz(
      g,
      [
        [-x, b, -z],
        [x, b, -z],
        [x, b, z],
        [-x, b, z],
      ],
      [0, 1, 0],
      mixc(kd, '#2a1020', 0.2),
    );
    g.box(0, y0 - 0.02, 0, W - 0.02, 0.03, D - 0.02, koyu, { bottom: 1 });
    // ağız pervazı
    for (const s of [-1, 1]) {
      g.box(0, H - 0.035, s * (Z - K / 2), W + 0.03, 0.045, K + 0.03, al, { gl: 0.8, bottom: 1 });
      g.box(s * (X - K / 2), H - 0.035, 0, K + 0.03, 0.045, D - 0.06, al, { gl: 0.8, bottom: 1 });
    }
    // madenî kuşaklar, perçinler, kilit gözü
    for (const s of [-1, 1]) {
      const u = s * 0.3;
      g.box(u, y0 - 0.01, Z + 0.012, 0.085, H - y0 - 0.02, 0.025, al, { gl: 0.9 });
      g.box(u, y0 - 0.01, -Z - 0.012, 0.085, H - y0 - 0.02, 0.025, al, { gl: 0.9 });
      for (const h of [0.13, 0.3]) g.blob(u, h, Z + 0.03, 0.022, '#fff0b8', { seg: 6, rows: 4, am: 0, gl: 1 });
      for (const v of [-1, 1]) for (const h of [0.08, 0.27]) g.box(s * (X + 0.004), h, v * (Z - 0.035), 0.03, 0.09, 0.09, al, { gl: 0.8 });
      g.lathe(
        [
          [0.05, -0.02],
          [0.068, 0],
          [0.05, 0.02],
          [0.036, 0],
        ],
        9,
        al,
        { x: s * (X + 0.03), y: 0.24, gl: 0.9 },
      );
    }
    g.box(0, 0.22, Z + 0.014, 0.19, 0.17, 0.03, al, { gl: 0.9 });
    g.box(0, 0.25, Z + 0.032, 0.035, 0.07, 0.01, '#3a2028');
    if (!bos) {
      for (let i = 0; i < 26; i++)
        g.cyl((r() - 0.5) * 0.62, 0.2 + r() * 0.1, (r() - 0.5) * 0.34, 0.05, 0.05, 0.018, 8, i % 3 ? '#ffd45a' : '#ffe9a0', { gl: 1, em: 0.25 });
      for (const [u, v, k] of [
        [-0.2, 0.06, '#e8443a'],
        [0.16, -0.05, '#3fb8d0'],
        [0.02, 0.1, '#5fd08a'],
      ])
        g.blob(u, 0.32, v, 0.05, k, { seg: 7, rows: 5, am: 0, gl: 1, em: 0.3 });
      g.box(0, 0.12, 0, W - 0.16, 0.1, D - 0.16, '#f0b83f', { gl: 0.8, em: 0.15 });
    }
    return g;
  });
/** kapak: menteşe arkada (0,0,0), öne doğru +z uzanır; iç yüzü döşeli, kenarları kalın */
export const sandikK = (id = 'koy') =>
  memo('sk' + id, () => {
    const g = G(),
      [c, c2, al, kd] = SANDIK_R[id] || SANDIK_R.koy,
      X = W / 2 + 0.012,
      N = 9,
      dD = D + 0.024,
      h0 = 0.05,
      P = (i, e) => {
        const a = (PI * i) / N,
          rz = dD / 2 - e,
          ry = R - e;
        return [h0 + S(a) * ry, dD / 2 - C(a) * rz];
      }; /* i=0 arka, N ön */
    const q = mixc(kd, '#2a1020', 0.25),
      dis = i => (i % 2 ? c : mixc(c, c2, 0.25)),
      pts = [[0, 0], ...Array.from({ length: N + 1 }, (_, i) => P(i, 0)), [0, dD]],
      ins = [[0, K], ...Array.from({ length: N + 1 }, (_, i) => P(i, K)), [0, dD - K]],
      m = [0.03, dD / 2];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, b] = [pts[i], pts[i + 1]],
        [e, f] = [ins[i], ins[i + 1]],
        o = [(a[0] + b[0]) / 2 - m[0], (a[1] + b[1]) / 2 - m[1]];
      yuz(
        g,
        [
          [-X, ...a],
          [X, ...a],
          [X, ...b],
          [-X, ...b],
        ],
        [0, o[0], o[1]],
        dis(i),
      );
      yuz(
        g,
        [
          [-X + K, ...e],
          [X - K, ...e],
          [X - K, ...f],
          [-X + K, ...f],
        ],
        [0, -o[0], -o[1]],
        q,
        { ao: [0.8, 0.8, 0.8, 0.8] },
      );
    }
    for (const s of [-1, 1])
      for (let i = 0; i < pts.length - 1; i++) {
        const [a, b] = [pts[i], pts[i + 1]],
          M = [0, dD / 2];
        yuz(
          g,
          [
            [s * X, ...M],
            [s * X, ...a],
            [s * X, ...b],
          ],
          [s, 0, 0],
          mixc(c, c2, 0.35),
        );
        const [e, f] = [ins[i], ins[i + 1]];
        yuz(
          g,
          [
            [s * (X - K), ...M],
            [s * (X - K), ...e],
            [s * (X - K), ...f],
          ],
          [-s, 0, 0],
          q,
          { ao: [0.8, 0.8, 0.8] },
        );
      }
    // alt kenar (ağız çerçevesi)
    for (const s of [-1, 1])
      yuz(
        g,
        [
          [s * X, 0, 0],
          [s * X, 0, dD],
          [s * (X - K), 0, dD],
          [s * (X - K), 0, 0],
        ],
        [0, -1, 0],
        c2,
      );
    yuz(
      g,
      [
        [-X, 0, 0],
        [X, 0, 0],
        [X, 0, K],
        [-X, 0, K],
      ],
      [0, -1, 0],
      c2,
    );
    yuz(
      g,
      [
        [-X, 0, dD],
        [X, 0, dD],
        [X, 0, dD - K],
        [-X, 0, dD - K],
      ],
      [0, -1, 0],
      c2,
    );
    // kuşaklar (kubbeyi saran), kenar pervazı, sap ve kilit dili
    for (const u of [-0.3, 0.3])
      for (let i = 0; i < pts.length - 1; i++) {
        const o = p => {
            const y = p[0] - m[0],
              z = p[1] - m[1],
              l = Math.hypot(y, z) || 1;
            return [p[0] + (y / l) * 0.02, p[1] + (z / l) * 0.02];
          },
          a = o(pts[i]),
          b = o(pts[i + 1]),
          n = [(a[0] + b[0]) / 2 - m[0], (a[1] + b[1]) / 2 - m[1]];
        yuz(
          g,
          [
            [u - 0.045, ...a],
            [u + 0.045, ...a],
            [u + 0.045, ...b],
            [u - 0.045, ...b],
          ],
          [0, n[0], n[1]],
          al,
          { gl: 0.9 },
        );
        for (const s of [-1, 1])
          yuz(
            g,
            [
              [u + s * 0.045, ...a],
              [u + s * 0.045, ...b],
              [u + s * 0.045, ...pts[i + 1]],
              [u + s * 0.045, ...pts[i]],
            ],
            [s, 0, 0],
            al,
          );
      }
    for (const s of [-1, 1]) g.box(s * (X + 0.004), 0.004, dD / 2, 0.022, 0.045, dD - 0.02, al, { gl: 0.8, bottom: 1 });
    g.box(0, 0.004, dD + 0.004, W, 0.045, 0.022, al, { gl: 0.8, bottom: 1 });
    g.box(0, -0.09, dD + 0.02, 0.11, 0.16, 0.03, '#f9dc7c', { gl: 1, bottom: 1 });
    g.blob(0, -0.03, dD + 0.045, 0.03, kd, { seg: 7, rows: 5, am: 0, gl: 1 });
    return g;
  });
export const SK = { H, D };
