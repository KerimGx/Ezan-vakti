// İlan tahtası ve ilanların dünyadaki nesneleri
import { Geo } from './kit.js';
import { memo } from './props.js';
const G = () => new Geo(),
  S = Math.sin,
  C = Math.cos;
export const ilanTahta = () =>
  memo('ilantahta', () => {
    const g = G();
    for (const x of [-0.95, 0.95]) {
      g.cyl(x, -0.2, 0, 0.09, 0.08, 2.5, 8, '#7a4f38');
      g.blob(x, 2.34, 0, 0.12, '#f3c25a', { seg: 9, am: 0, gl: 1 });
      g.blob(x, 0, 0, [0.24, 0.13, 0.22], '#9a8f8a', { seg: 7, am: 0.2 });
    }
    g.box(0, 0.72, 0, 1.96, 1.22, 0.08, '#b98556');
    for (let i = 0; i < 4; i++) g.box(0, 0.75 + i * 0.3, 0.045, 1.9, 0.02, 0.012, '#8f6340');
    for (const [y, h] of [
      [0.68, 0.1],
      [1.9, 0.1],
    ])
      g.box(0, y, 0.02, 2.1, h, 0.15, '#8a5a3c');
    // küçük kiremit çatı
    for (const s of [1, -1]) {
      const q = G();
      q.box(0, 0, 0, 2.5, 0.07, 0.56, '#c8553a');
      for (let i = 0; i < 7; i++) q.rod([-1.08 + i * 0.36, 0.08, -0.26], [-1.08 + i * 0.36, 0.08, 0.27], 0.05, 0.05, 6, i % 2 ? '#d96a48' : '#b8462f');
      g.add(q, { x: 0, y: 2.26, z: s * 0.2, ry: 0, rx: s * 0.62, rz: 0 });
    }
    g.rod([-1.26, 2.42, 0], [1.26, 2.42, 0], 0.06, 0.06, 8, '#a83f2a');
    // asılı kâğıtlar
    for (const [x, y, w, h, r, c, p] of [
      [-0.62, 1.12, 0.42, 0.54, 0.06, '#fff3d6', '#e2574c'],
      [-0.08, 1.18, 0.46, 0.6, -0.05, '#fff8e8', '#2f9a8f'],
      [0.5, 1.02, 0.4, 0.5, 0.1, '#ffeec2', '#e29a1f'],
      [0.62, 1.52, 0.34, 0.26, -0.08, '#fff3d6', '#6f58c0'],
      [-0.55, 0.84, 0.36, 0.2, -0.1, '#ffe2d0', '#e2574c'],
    ]) {
      const q = G();
      q.box(0, 0, 0, w, h, 0.012, c);
      for (let i = 0; i < Math.floor(h / 0.12) - 1; i++) q.box(-0.02 * (i % 2), 0.07 + i * 0.095, 0.01, w * 0.68, 0.02, 0.006, '#b59a78');
      q.blob(0, h - 0.04, 0.02, 0.035, p, { seg: 7, am: 0, gl: 1 });
      g.add(q, { x: x, y: y, z: 0.055, ry: 0, rx: 0, rz: r });
    }
    return g;
  });
export const yumak = () =>
  memo('ilyumak', () => {
    const g = G();
    for (const [x, z, r, c, c2] of [
      [0, 0, 0.22, '#e2574c', '#f07a6a'],
      [0.27, 0.1, 0.16, '#3f8fc0', '#6fb4e0'],
    ]) {
      g.blob(x, r * 0.9, z, r, c, { seg: 12, am: 0.02 });
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 8; j++) {
          const a = (j / 8) * 6.283,
            b = ((j + 1) / 8) * 6.283,
            t = i * 0.62,
            f = q => [x + C(q) * C(t) * r * 1.02, r * 0.9 + S(q) * r * 1.02, z + C(q) * S(t) * r * 1.02];
          g.rod(f(a), f(b), r * 0.07, r * 0.07, 4, c2);
        }
    }
    g.rod([0.1, 0.02, 0.2], [0.42, 0.02, 0.4], 0.014, 0.014, 4, '#e2574c');
    return g;
  });
export const zarf = () =>
  memo('ilzarf', () => {
    const g = G();
    for (const [x, y, z, r] of [
      [0, 0.03, 0, 0.3],
      [0.1, 0.07, 0.08, -0.5],
    ]) {
      const q = G();
      q.box(0, 0, 0, 0.5, 0.03, 0.34, '#fff3d6');
      q.rod([-0.24, 0.035, -0.16], [0, 0.04, 0.03], 0.012, 0.012, 4, '#c9a878');
      q.rod([0.24, 0.035, -0.16], [0, 0.04, 0.03], 0.012, 0.012, 4, '#c9a878');
      q.blob(0, 0.04, 0.03, [0.055, 0.02, 0.055], '#e2574c', { seg: 9, am: 0, gl: 1 });
      g.add(q, { x: x, y: y, z: z, ry: r, rx: -0.12, rz: 0 });
    }
    return g;
  });
export const boncukG = () =>
  memo('ilboncuk', () => {
    const g = G();
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7;
      g.blob(S(a) * 0.23, 0.07, C(a) * 0.23, i % 3 ? 0.075 : 0.1, i % 3 ? '#cf3348' : '#3f8fd0', { seg: 9, am: 0, gl: 1 });
    }
    return g;
  });
export const kagitF = () =>
  memo('ilkagit', () => {
    const g = G();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283;
      g.blob(S(a) * 0.08, 0.27, C(a) * 0.08, [0.15, 0.22, 0.15], i % 2 ? '#ff9a5a' : '#ffc873', { seg: 8, am: 0, em: 0.35 });
    }
    g.cyl(0, 0.02, 0, 0.1, 0.1, 0.05, 10, '#7a4f38');
    g.cyl(0, 0.46, 0, 0.1, 0.08, 0.05, 10, '#7a4f38');
    g.rod([0, 0.5, 0], [0, 0.66, 0], 0.015, 0.015, 5, '#7a4f38');
    return g;
  });
/** toprağa basılmış minik pati izleri: +z yönüne gider */
export const patiIz = () =>
  memo('ilpati', () => {
    const g = G();
    for (let i = 0; i < 5; i++) {
      const x = i % 2 ? 0.15 : -0.15,
        z = -0.8 + i * 0.42;
      g.blob(x, 0.02, z, [0.1, 0.02, 0.11], '#5a4034', { seg: 9, am: 0, cut: 0 });
      for (const [a, b] of [
        [-0.09, 0.12],
        [0, 0.16],
        [0.09, 0.12],
      ])
        g.blob(x + a, 0.02, z + b, [0.038, 0.018, 0.045], '#5a4034', { seg: 7, am: 0, cut: 0 });
    }
    return g;
  });
/** devriyenin yaktığı sokak kandili: k 0 sönük, 1 yanık */
export const sokakKandil = (k = 0) =>
  memo('ilkandil' + k, () => {
    const g = G();
    g.cyl(0, -0.05, 0, 0.2, 0.15, 0.2, 8, '#8f8790');
    g.cyl(0, 0.1, 0, 0.055, 0.045, 1.55, 7, '#4a3f52');
    g.rod([0, 1.6, 0], [0.34, 1.78, 0], 0.03, 0.025, 6, '#4a3f52');
    g.rod([0.34, 1.78, 0], [0.34, 1.62, 0], 0.012, 0.012, 5, '#4a3f52');
    g.cyl(0.34, 1.2, 0, 0.1, 0.15, 0.38, 6, k ? '#ffd57a' : '#6a6478', k ? { em: 1 } : {});
    g.cyl(0.34, 1.58, 0, 0.2, 0.02, 0.16, 6, '#c9743f');
    g.cyl(0.34, 1.14, 0, 0.13, 0.12, 0.06, 6, '#c9743f');
    return g;
  });
/** sis yumağı */
export const sisYumak = () =>
  memo('ilsis', () => {
    const g = G();
    for (const [x, y, z, r, c] of [
      [0, 0.72, 0, 0.55, '#8d82ad'],
      [0.48, 0.5, 0, 0.36, '#a196c2'],
      [-0.48, 0.52, -0.02, 0.38, '#7f749f'],
      [0.24, 0.32, 0.3, 0.3, '#b3a9d0'],
      [-0.25, 0.3, 0.3, 0.32, '#a196c2'],
      [-0.2, 1.12, -0.05, 0.34, '#a196c2'],
      [0.22, 1.16, 0, 0.28, '#b3a9d0'],
      [0.76, 0.34, 0.05, 0.22, '#b3a9d0'],
      [-0.78, 0.34, 0.02, 0.23, '#a196c2'],
      [0, 0.4, -0.35, 0.4, '#7f749f'],
    ])
      g.blob(x, y, z, r, c, { seg: 14, am: 0.025, em: 0.08 });
    for (const x of [-0.2, 0.2]) g.blob(x, 0.82, 0.52, [0.07, 0.11, 0.05], '#ffe9a0', { seg: 8, am: 0, em: 1 });
    return g;
  });
