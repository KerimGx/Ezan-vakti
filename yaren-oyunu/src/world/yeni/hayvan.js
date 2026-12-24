// Diyarların sokak ve çayır hayvanları: az üçgenli gövde, hafif nefes, baş ve kuyruk oynatma
import { Geo, mixc } from '../kit.js';
const S = Math.sin,
  C = Math.cos,
  G = () => new Geo();
const O = { am: 0, rows: 5, seg: 7 };
const goz = (g, x, y, z, r = 0.03) => {
  for (const s of [-1, 1]) g.blob(s * x, y, z, r, '#241f2c', { seg: 5, rows: 4, am: 0 });
};
const ayak = (g, X, Z, h, r, c, c2) => {
  for (const x of [-X, X]) for (const z of [-Z, Z]) g.rod([x, h, z], [x, 0, z * 1.04], r, r * 0.8, 5, c).cyl(x, 0, z * 1.04, r * 0.95, r * 0.9, h * 0.18, 5, c2 || c);
};
const kulak = (g, x, y, z, a, b, c) => {
  for (const s of [-1, 1]) {
    const K = [
      [s * x, y, z],
      [s * (x + a), y + b, z],
      [s * (x * 0.3), y + b * 0.3, z],
    ];
    g.face(K, c).face([...K].reverse(), c);
  }
};
/** tür: [gövde, baş (kendi menteşesinde), baş yeri] */
const TUR = {
  kedi: c => {
    const g = G(),
      b = G();
    g.blob(0, 0.3, 0, [0.15, 0.16, 0.3], c, { c2: mixc(c, '#ffffff', 0.5), ...O });
    ayak(g, 0.08, 0.18, 0.22, 0.045, c, '#ffffff');
    g.rod([0, 0.36, -0.26], [0.05, 0.62, -0.42], 0.045, 0.035, 5, c).rod([0.05, 0.62, -0.42], [0.12, 0.78, -0.36], 0.035, 0.02, 5, c);
    b.blob(0, 0.06, 0.08, [0.15, 0.13, 0.13], c, { c2: mixc(c, '#ffffff', 0.6), ...O });
    b.blob(0, 0.02, 0.2, [0.06, 0.045, 0.04], '#fff6ea', O);
    kulak(b, 0.05, 0.15, 0.06, 0.08, 0.13, c);
    goz(b, 0.065, 0.08, 0.195, 0.024);
    return [g, b, [0, 0.42, 0.26]];
  },
  keci: c => {
    const g = G(),
      b = G();
    g.blob(0, 0.66, 0, [0.26, 0.28, 0.5], c, { c2: mixc(c, '#6a5a50', 0.4), ...O });
    ayak(g, 0.15, 0.3, 0.52, 0.06, c, '#4a3f3a');
    g.rod([0, 0.82, -0.44], [0, 0.98, -0.56], 0.05, 0.02, 5, c);
    b.rod([0, -0.18, -0.06], [0, 0.14, 0.08], 0.12, 0.09, 6, c);
    b.blob(0, 0.2, 0.18, [0.11, 0.12, 0.21], c, { c2: mixc(c, '#ffffff', 0.5), ...O });
    for (const s of [-1, 1])
      b.rod([s * 0.06, 0.28, 0.1], [s * 0.1, 0.5, -0.04], 0.035, 0.022, 5, '#8a7a66').rod([s * 0.1, 0.5, -0.04], [s * 0.16, 0.56, -0.2], 0.022, 0.008, 5, '#8a7a66');
    kulak(b, 0.09, 0.22, 0.1, 0.16, -0.02, c);
    b.rod([0, 0.1, 0.28], [0, -0.06, 0.26], 0.04, 0.008, 5, mixc(c, '#ffffff', 0.4));
    goz(b, 0.09, 0.24, 0.24);
    return [g, b, [0, 0.86, 0.42]];
  },
  koyun: c => {
    const g = G(),
      b = G();
    g.blob(0, 0.6, 0, [0.38, 0.36, 0.52], c, { c2: mixc(c, '#b8a890', 0.5), seg: 9, rows: 6, am: 0.22, fr: 5 });
    ayak(g, 0.17, 0.26, 0.34, 0.06, '#5a4a44');
    b.blob(0, 0.06, 0.12, [0.12, 0.14, 0.2], '#5a4a44', O);
    b.blob(0, 0.2, 0, [0.17, 0.12, 0.15], c, { ...O, am: 0.2 });
    kulak(b, 0.1, 0.1, 0.04, 0.15, -0.05, '#5a4a44');
    goz(b, 0.08, 0.1, 0.24);
    return [g, b, [0, 0.74, 0.5]];
  },
  inek: c => {
    const g = G(),
      b = G();
    g.blob(0, 0.98, 0, [0.44, 0.46, 0.86], c, { c2: mixc(c, '#fff4e4', 0.6), ...O, seg: 9, rows: 6 });
    g.blob(0.2, 1.12, 0.2, [0.28, 0.26, 0.34], '#fff4e4', O).blob(-0.22, 1.06, -0.36, [0.26, 0.28, 0.3], '#fff4e4', O);
    ayak(g, 0.26, 0.52, 0.72, 0.1, c, '#4a3f3a');
    g.blob(0, 0.54, -0.34, [0.2, 0.12, 0.2], '#f0b8a8', O);
    g.rod([0, 1.2, -0.82], [0.04, 0.6, -0.98], 0.035, 0.03, 5, c).blob(0.04, 0.54, -0.98, 0.07, '#5a4038', O);
    b.blob(0, 0, 0.14, [0.22, 0.24, 0.32], c, O).blob(0, -0.08, 0.42, [0.17, 0.14, 0.12], '#f0c4b0', O);
    b.blob(0, 0.08, 0.24, [0.08, 0.16, 0.22], '#fff4e4', O);
    for (const s of [-1, 1]) b.rod([s * 0.12, 0.2, 0.06], [s * 0.28, 0.4, 0.06], 0.045, 0.012, 5, '#efe3c8');
    kulak(b, 0.18, 0.12, 0.04, 0.22, -0.03, c);
    goz(b, 0.18, 0.05, 0.3, 0.036);
    b.cyl(0, -0.4, 0.02, 0.09, 0.05, 0.13, 7, '#e8b84a', { gl: 0.8 });
    return [g, b, [0, 1.16, 0.86]];
  },
  geyik: c => {
    const g = G(),
      b = G();
    g.blob(0, 0.98, 0, [0.28, 0.32, 0.62], c, { c2: mixc(c, '#8fd8c4', 0.4), ...O, seg: 8 });
    ayak(g, 0.16, 0.42, 0.78, 0.06, c, '#d9a84a');
    g.blob(0, 1.1, -0.62, [0.08, 0.12, 0.1], '#ffffff', O);
    b.rod([0, -0.36, -0.12], [0, 0.18, 0.1], 0.15, 0.1, 6, c);
    b.blob(0, 0.26, 0.2, [0.12, 0.13, 0.24], c, O).blob(0, 0.22, 0.42, [0.05, 0.05, 0.05], '#4a3f4a', O);
    kulak(b, 0.09, 0.32, 0.08, 0.2, 0.08, c);
    for (const s of [-1, 1]) {
      b.rod([s * 0.06, 0.36, 0.1], [s * 0.26, 0.8, -0.06], 0.035, 0.025, 5, '#f2c65a', { gl: 0.8 }).rod(
        [s * 0.26, 0.8, -0.06],
        [s * 0.2, 1.16, 0.06],
        0.025,
        0.01,
        5,
        '#f2c65a',
        { gl: 0.8 },
      );
      b.rod([s * 0.2, 0.66, 0], [s * 0.12, 0.92, 0.16], 0.022, 0.01, 4, '#f2c65a').rod([s * 0.26, 0.8, -0.06], [s * 0.46, 1.04, -0.06], 0.022, 0.01, 4, '#f2c65a');
    }
    goz(b, 0.1, 0.3, 0.28, 0.03);
    return [g, b, [0, 1.34, 0.52]];
  },
  tavuk: c => {
    const g = G(),
      b = G();
    g.blob(0, 0.26, 0, [0.14, 0.15, 0.2], c, { c2: mixc(c, '#8a5a3a', 0.35), ...O });
    for (const s of [-1, 1]) g.rod([s * 0.05, 0.14, 0], [s * 0.05, 0, 0.02], 0.014, 0.014, 4, '#e8a03a');
    g.face(
      [
        [0, 0.3, -0.14],
        [0.07, 0.5, -0.32],
        [-0.07, 0.5, -0.32],
      ],
      '#5a3a34',
    ).face(
      [
        [-0.07, 0.5, -0.32],
        [0.07, 0.5, -0.32],
        [0, 0.3, -0.14],
      ],
      '#5a3a34',
    );
    b.rod([0, -0.08, -0.04], [0, 0.06, 0.02], 0.075, 0.055, 6, c).blob(0, 0.1, 0.03, 0.07, c, O);
    b.rod([0, 0.09, 0.09], [0, 0.08, 0.16], 0.022, 0.004, 4, '#e8a03a');
    b.box(0, 0.15, 0.03, 0.02, 0.07, 0.09, '#e2452f');
    goz(b, 0.05, 0.12, 0.07, 0.015);
    return [g, b, [0, 0.38, 0.14]];
  },
  marti: () => {
    const g = G(),
      b = G();
    g.blob(0, 0.26, 0, [0.12, 0.13, 0.25], '#ffffff', { c2: '#e6ecf4', ...O });
    for (const s of [-1, 1]) g.blob(s * 0.1, 0.3, -0.06, [0.04, 0.09, 0.24], '#a9b8cc', O).rod([s * 0.04, 0.15, 0], [s * 0.04, 0, 0.02], 0.012, 0.012, 4, '#f0a03a');
    g.box(0, 0.27, -0.33, 0.08, 0.03, 0.14, '#3a3a4a');
    b.blob(0, 0.06, 0.02, 0.085, '#ffffff', O).rod([0, 0.05, 0.09], [0, 0.03, 0.22], 0.026, 0.008, 5, '#f0a03a');
    goz(b, 0.06, 0.09, 0.05, 0.016);
    return [g, b, [0, 0.38, 0.18]];
  },
};
/** hayvanı yerleştirir: gez > 0 ise o yarıçapta ağır ağır dolaşır */
export const hayvan = (W, tur, x, z, o = {}) => {
  const { c = '#d8a05a', ry = 0, s = 1, gez = 0, col = tur === 'inek' ? 0.7 : 0.35, y } = o,
    [g, b, [bx, by, bz]] = TUR[tur](c),
    Y = y ?? W.T.h(x, z),
    m = W.mesh(g, x, Y, z),
    k = W.mesh(b, bx, by, bz),
    f = x * 1.7 + z * 2.3;
  m.add(k);
  m.scale.setScalar(s);
  m.rotation.order = 'YXZ';
  m.rotation.y = ry;
  if (!gez && col) W.collide(x, z, col * s);
  const ot = tur === 'keci' || tur === 'koyun' || tur === 'inek' || tur === 'geyik' || tur === 'tavuk';
  let a = ry,
    q = f;
  if (gez) m.position.set(x + S(q) * gez, W.T.h(x + S(q) * gez, z + C(q * 1.3) * gez), z + C(q * 1.3) * gez);
  W.anim.push((t, dt) => {
    k.rotation.y = S(t * 0.5 + f) * 0.35;
    k.rotation.x = ot ? Math.max(0, S(t * 0.31 + f)) * (tur === 'tavuk' ? 1.1 + S(t * 9) * 0.25 : 0.75) : S(t * 0.8 + f) * 0.08;
    m.scale.y = s * (1 + S(t * 2.1 + f) * 0.012);
    if (!gez) return;
    // otlarken durur, başını kaldırınca birkaç adım atar
    if (S(t * 0.31 + f) < -0.1) {
      q += (Math.min(dt, 0.1) * 0.35) / Math.max(0.6, gez);
      const X = x + S(q) * gez,
        Z = z + C(q * 1.3) * gez;
      a = Math.atan2(X - m.position.x, Z - m.position.z);
      m.position.set(X, W.T.h(X, Z), Z);
    }
    let d = a - m.rotation.y;
    d -= Math.round(d / 6.28318) * 6.28318;
    m.rotation.y += d * 0.05;
  });
  return m;
};
