// Balık, köpekbalığı, yunus, balina gövdeleri. Gövde burundan kuyruğa kesit kesit tarif edilir: [z (c), yarı yükseklik (b), y kayması (b)]
import { hex } from './sdf.mjs';
import { sub, govde, petal, mir, S } from './tur.mjs';
const lerp = (a, b, t) => a + (b - a) * t,
  cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)),
  U = [1, 0, 0];
/** w: genişlik/yükseklik; g: göz (ex, ey, yaw); ag: ağız [y (b), z (c), eğim, genişlik] */
const TIP = {
  mekik: { w: 0.8, K: [[1.3, 0.15, -0.1], [1.02, 0.36, -0.07], [0.62, 0.7, -0.01], [0.2, 0.95, 0.02], [-0.25, 1, 0], [-0.7, 0.78, 0], [-1.1, 0.46, 0], [-1.5, 0.2, 0]], cene: 1, solungac: 1, gR: 0.62, g: { ex: 0.84, ey: 0.32 }, ag: [-0.2, 1.42, -0.15, 0.34] },
  dolgun: { w: 0.84, K: [[1.2, 0.18, -0.42], [1.0, 0.42, -0.24], [0.68, 0.8, -0.06], [0.25, 1.02, 0.04], [-0.25, 1, 0.02], [-0.7, 0.76, 0], [-1.1, 0.44, 0], [-1.5, 0.2, 0]], cene: 1, solungac: 1, gR: 0.62, g: { ex: 0.82, ey: 0.4 }, ag: [-0.55, 1.3, -0.3, 0.34] },
  kopek: { w: 0.94, K: [[1.62, 0.1, 0.12], [1.24, 0.3, 0.1], [0.78, 0.6, 0.05], [0.3, 0.88, 0.02], [-0.2, 1, 0], [-0.7, 0.76, 0], [-1.15, 0.42, 0.04], [-1.6, 0.18, 0.1]], g: { ex: 0.82, ey: 0.36 }, ag: [-0.34, 1.12, -0.42, 0.72], disli: 1 },
  yunus: { w: 0.9, K: [[0.98, 0.5, 0.1], [0.68, 0.76, 0.04], [0.28, 0.96, 0.01], [-0.2, 1, 0], [-0.7, 0.74, 0], [-1.15, 0.42, 0], [-1.6, 0.18, 0]], gaga: [0.28, 0.14, 1.72], g: { ex: 0.88, ey: -0.02 }, ag: [-0.42, 1.62, -0.3, 0.24] },
  balina: { w: 1.02, K: [[1.12, 0.4, 0.02], [0.82, 0.74, 0.03], [0.34, 1, 0.02], [-0.15, 1, 0], [-0.65, 0.72, 0], [-1.1, 0.4, 0], [-1.6, 0.17, 0]], girtlak: 1, g: { ex: 0.96, ey: -0.12 }, ag: [-0.16, 1.4, -0.05, 0.9] },
  narval: { w: 0.98, K: [[1.04, 0.52, 0.06], [0.74, 0.82, 0.05], [0.3, 1, 0.02], [-0.2, 0.98, 0], [-0.7, 0.72, 0], [-1.15, 0.4, 0], [-1.6, 0.17, 0]], g: { ex: 0.86, ey: 0.0 }, ag: [-0.38, 1.38, -0.2, 0.4] },
  orka: { w: 0.96, K: [[1.28, 0.26, -0.08], [1.02, 0.52, -0.03], [0.62, 0.82, 0.01], [0.2, 0.99, 0.02], [-0.25, 0.98, 0], [-0.7, 0.74, 0], [-1.15, 0.42, 0], [-1.6, 0.18, 0]], cene: 0.8, g: { ex: 0.92, ey: 0.08 }, ag: [-0.3, 1.44, -0.12, 0.6] },
  yilan: { w: 0.9, K: [[1.5, 0.3, -0.06], [1.15, 0.56, -0.02], [0.6, 0.86, 0], [0, 0.92, 0], [-0.6, 0.94, 0], [-1.0, 0.86, 0], [-1.4, 0.6, 0]], cene: 1.3, gR: 0.78, g: { ex: 0.84, ey: 0.42 }, ag: [-0.3, 1.72, -0.1, 0.62] },
  fener: { w: 1.0, K: [[0.92, 0.46, 0.22], [0.6, 0.86, 0.12], [0.1, 1.06, 0.04], [-0.4, 0.86, 0], [-0.9, 0.5, 0], [-1.4, 0.22, 0]], altcene: 1, g: { ex: 0.66, ey: 0.5 }, ag: [-0.06, 1.18, 0.2, 1.0] },
};
/** hangi balık hangi gövdede; boy: uzunluk, en: kalınlık */
export const BALIK = {
  hamsik: ['mekik', 1.1], hamsikral: ['mekik', 1.42], palamik: ['mekik', 1.08], palamir: ['mekik', 1.36], barbunik: ['dolgun', 1.02], barbunaz: ['dolgun', 1.2],
  cizirik: ['yilan', 1], cizgol: ['yilan', 1.1], kemirik: ['kopek', 1.05], disdalga: ['kopek', 1.25], kopuksah: ['kopek', 1.3], fenerik: ['fener', 1], dipfener: ['fener', 1.05],
  yunucan: ['yunus', 1.08], yunusay: ['yunus', 1.24], balinay: ['balina', 1.0], umbalina: ['balina', 1.2], incikef: ['mekik', 1.12], incisultan: ['mekik', 1.25],
  kilcik: ['mekik', 1.05], kilicbey: ['mekik', 1.2], nurazan: ['dolgun', 1.2], alabal: ['mekik', 1.05], alaselale: ['mekik', 1.24], orkay: ['orka', 1.05], orkahan: ['orka', 1.15], burgubal: ['narval', 1.15],
};
/** balık. g: yarıçaplar; ky: kuyruk catal/yelpaze/hilal/sivri/duz/kopek; sy: sırt diken/yelken/uc; */
export function balik(m, o) {
  const q = o.q || 1, y = o.y ?? 0.5, [ad, boy = 1, en = 1] = BALIK[m.name] || [], T = TIP[ad];
  const [a0, b, c] = (o.g || [0.17, 0.18, 0.27]).map((x, i) => x * q * (i === 2 && T ? boy : 1)), a = T ? b * T.w * en : a0;
  const z1 = -c * (T ? -T.K[T.K.length - 1][0] * 0.97 : o.ku || 1.4), W = o.c, F = o.f || W, F2 = o.f2 || F;
  govde(m);
  m.cur.cell = o.cell || 0.026 * Math.max(1, q * 0.9);
  m.bone('hips', 'root', [0, y, 0]).bone('chest', 'hips', [0, y, c * 0.2]).bone('head', 'chest', [0, y, c * 0.35]).bone('tail1', 'hips', [0, y, -c * 0.55]).bone('tail2', 'tail1', [0, y, lerp(-c * 0.55, z1, 0.65)]);
  let h;
  const ek = {};
  if (!T) {
    const hr = [a * 1.05, b * 1.03, c * 0.7 * (o.bas || 1)], hp = [0, y + b * 0.04, c * 0.42];
    m.ball('head', hp, hr, W, { k: 0.1 }).ball('hips', [0, y, -c * 0.12], [a * 0.96, b * 0.96, c * 0.92], W, { k: 0.1 }).cap('tail1', [0, y, -c * 0.55], [0, y + 0.01, z1], b * 0.62, b * 0.2, W, { k: 0.06, flat: [U, 0.72] });
    h = { p: hp, r: hr, b: 'head' };
  } else {
    const w = a / b, K = T.K, n = ([z, r, dy]) => [0, y + dy * b, z * c];
    for (let i = 0; i < K.length - 1; i++) {
      const z = (K[i][0] + K[i + 1][0]) / 2, kb = z > 0.4 ? 'head' : z > 0 ? 'chest' : z > -0.55 ? 'hips' : z > -1.05 ? 'tail1' : 'tail2', f = z < -0.8 ? 0.8 : 1;
      m.cap(kb, n(K[i]), n(K[i + 1]), K[i][1] * b, K[i + 1][1] * b, W, { k: 0.05, flat: [U, w * f] });
    }
    const on = K[0][0], p = [0, y + b * 0.02, c * 0.5], r = [b * w * 0.8, b * 0.8, c * (on + (T.K[0][1] * b) / c - 0.5)];
    h = { p, r, b: 'head', R: b * 0.86 };
    h.goz = { ...T.g, yaw: 1, gR: b * (T.gR || 0.86), mp: [0, y + T.ag[0] * b, T.ag[1] * c], mn: [0, T.ag[2], 1], mw: T.ag[3] * (b / ((r[0] + r[1] + r[2]) / 3)) };
    const cap = (A, B, r1, r2, cc, k, f = w) => m.cap('head', [0, y + A[0] * b, A[1] * c], [0, y + B[0] * b, B[1] * c], r1 * b, r2 * b, cc, { k, flat: [U, f], cs: 0.012 });
    if (T.cene) cap([-0.48, 0.5], [K[0][2] - 0.2, on + 0.02], 0.34 * T.cene, 0.15 * T.cene, o.b || W, 0.008);
    if (T.disli) {
      cap([-0.42, 0.5], [-0.34, 1.02], 0.44, 0.24, o.b || W, 0.02, 1.0);
      ek.dis = 1;
    }
    if (T.gaga) {
      const [r1, r2, z] = T.gaga;
      cap([-0.16, 0.95], [-0.24, z], r1, r2, W, 0.05, 1.15);
      cap([-0.36, 0.8], [-0.4, z - 0.08], r1 * 0.9, r2 * 0.85, o.b || W, 0.008, 1.15);
    }
    if (T.girtlak) {
      m.ball('head', [0, y - b * 0.4, c * 0.5], [a * 0.98, b * 0.66, c * 0.84], o.b || W, { k: 0.012, cs: 0.008 });
      for (let i = -3; i <= 3; i++) m.cap('head', [i * a * 0.24, y - b * (1.05 - Math.abs(i) * 0.06), c * 1.05], [i * a * 0.27, y - b * (1.08 - Math.abs(i) * 0.1), -c * 0.1], b * 0.035, b * 0.035, o.b || W, { neg: 1, k: 0.012 });
    }
    if (T.altcene) m.ball('head', [0, y - b * 0.44, c * 0.62], [a * 1.0, b * 0.5, c * 0.62], W, { k: 0.01, cs: 0.01 });
    if (T.solungac)
      mir(s => {
        m.ball('head', [s * a * 0.6, y - b * 0.06, c * 0.42], [a * 0.42, b * 0.62, c * 0.26], W, { k: 0.03 });
        const L = [[0.42, 0.3, 0.8], [0.0, 0.12, 0.99], [-0.46, 0.24, 0.84]].map(([Y, z, x]) => [s * a * x, y + b * Y, c * z]);
        for (let i = 0; i < 2; i++) m.cap('head', L[i], L[i + 1], b * 0.045, b * 0.045, W, { neg: 1, k: 0.014 });
      });
    if (ad === 'kopek')
      mir(s => {
        for (let i = 0; i < 4; i++) m.cap('chest', [s * a * 0.96, y + b * 0.34, c * (0.42 - i * 0.12)], [s * a * 1.02, y - b * 0.34, c * (0.46 - i * 0.12)], b * 0.035, b * 0.035, W, { neg: 1, k: 0.01 });
      });
  }
  if (o.b)
    m.tint((x, Y, z) => {
      const t = (y + b * (o.kar ?? -0.12) - Y + S((z * 26) / q) * 0.008) / 0.03;
      return t > -0.5 ? [...hex(o.b), cl(t + 0.5)] : null;
    });
  if (o.cz) m.tint((x, Y, z) => (Math.abs(Y - y - b * (o.czy ?? -0.06) - S((z * 26) / q) * 0.008) < b * 0.075 && z < c * 0.3 ? [...hex(o.cz), 0.95] : null));
  const R = (bn, p, d, L, w, cc = F, oo = {}) => petal(m, bn, p, d, L * q, w * q, 0.2, cc, { up: U, k: 0.02, cf: t => (t > 0.6 ? F2 : cc), ...oo }), tp = [0, y + 0.01, z1 + 0.02], kL = o.kL || 1;
  sub(m, 'yuzgec', 0.018, () => {
    if (ad === 'kopek') {
      R('tail2', tp, [0, 1.05, -0.62], 0.34 * kL, 0.13, F, { tip: 1, curve: 0.12, cf: null });
      R('tail2', tp, [0, -0.95, -0.55], 0.2 * kL, 0.11, F, { tip: 1, curve: -0.1, cf: null });
    } else if (o.ky === 'yelpaze') for (let i = -2; i < 3; i++) R('tail2', tp, [0, i * 0.42, -1], (0.26 - Math.abs(i) * 0.015) * kL, 0.12);
    else if (o.ky === 'hilal') mir(s => { R('tail2', tp, [0, s * 1.3, -0.5], 0.26 * kL, 0.1, F, { tip: 1, curve: s * 0.1 }); R('tail2', tp, [0, s * 0.6, -0.8], 0.17 * kL, 0.11); });
    else if (o.ky === 'duz') mir(s => { R('tail2', tp, [s, 0.06, -0.75], 0.3 * kL, 0.15, F, { up: [0, 1, 0], tip: 1 }); R('tail2', tp, [s * 0.45, 0.06, -1], 0.17 * kL, 0.12, F, { up: [0, 1, 0] }); });
    else if (o.ky === 'sivri') R('tail2', tp, [0, 0.05, -1], 0.3 * kL, 0.16, F, { tip: 1 });
    else mir(s => { R('tail2', tp, [0, s * 0.85, -0.8], 0.26 * kL, 0.15); R('tail2', tp, [0, s * 0.35, -1], 0.17 * kL, 0.11); });
    const sL = o.sL || 1;
    if (o.sy === 'uc') R('hips', [0, y + b * 0.85, c * 0.02], [0, 1, -0.75], 0.27 * sL, 0.2, F, { tip: 1, curve: -0.2 });
    else if (o.sy === 'yelken') for (let i = 0; i < 6; i++) R('hips', [0, y + b * 0.82 - Math.abs(i - 2) * 0.012, c * (0.35 - i * 0.22)], [0, 1, -0.35 - i * 0.08], (0.27 - Math.abs(i - 1.5) * 0.03) * sL, 0.11);
    else if (o.sy !== 'yok') for (let i = 0; i < 4; i++) R('hips', [0, y + b * 0.86, c * (0.12 - i * 0.24)], [0, 1, -0.7 - i * 0.16], (0.17 - i * 0.02) * sL, 0.085);
    if (o.ay) R('hips', [0, y - b * 0.85, -c * 0.35], [0, -1, -0.7], 0.15 * sL, 0.1);
    mir((s, n) => {
      const p = [s * a * 0.9, y - b * 0.28, c * 0.12], L = o.pL || 0.19, w = o.pw || 0.09;
      m.bone('wing' + n, 'chest', p);
      if (ad === 'kopek') petal(m, 'wing' + n, p, [s, -0.42, -0.5], L * 1.25 * q, 0.15 * q, 0.3, F, { k: 0.02, tip: 1 });
      else if (ad === 'yunus') petal(m, 'wing' + n, p, [s * 0.9, -0.55, -0.7], L * q, 0.12 * q, 0.34, F, { k: 0.02, tip: 1 });
      else for (let i = 0; i < 3; i++) petal(m, 'wing' + n, p, [s * 0.9, -0.4 + i * 0.3, o.pz ?? -0.6], L * q, w * q, 0.25, F, { k: 0.018, cf: t => (t > 0.62 ? F2 : F) });
    });
  });
  m.meta.plan = 'fish';
  return { h, y, a, b, c, q, z1, gov: { p: [0, y, -c * 0.05], r: [a, b, c * 0.95] } };
}
