// İkinci Kitap yarenleri: İmbat Adası, açık deniz, Derin Şehir, Bulut Yaylası, Kaf Dağı. Kurucular tur.mjs'te, ilk türler yarenler.mjs'te.
import { Y, W, su } from './yarenler.mjs';
import * as A from './tur.mjs';
const {
  S,
  C,
  PI,
  T2,
  v,
  hex,
  P,
  Rr,
  sub,
  yuz,
  burun,
  gaga,
  kulak,
  boynuz,
  tepe,
  tac,
  atki,
  sapka,
  kuyruk,
  serit,
  benek,
  ust,
  alt,
  cicek,
  mantar,
  kristal,
  kume,
  bulut,
  kaya,
  yildiz,
  sirt,
  camkanat,
} = A;
const { dort, ayakta, kus, balik, ucan, tek, torna, yilan, kiskac, etek, govde, petal, disc, spike, tail, mir, seed, curl, wing } = A;
const add = v.add,
  mul = v.mul,
  lerp = v.lerp;

/** elle yerleştirilen yuvarlak benekler: [[nokta, yarıçap]..] */
const leke = (m, c, L) => L.forEach(([p, k]) => m.paint('ball', [p, k], c, { soft: 0.008 }));
/** iki ucu düz koni/silindir: kova, mantar tıpa, kavanoz gibi eşyalar için */
function koni(m, b, p0, p1, r0, r1, c, o = {}) {
  const d = v.sub(p1, p0),
    L = v.len(d),
    u = mul(d, 1 / L),
    e = o.yum ?? 0.008,
    k = (r1 - r0) / L,
    f = 1 / Math.hypot(1, k),
    orta = lerp(p0, p1, 0.5);
  return m._add(
    b,
    (x, y, z) => {
      const a = x - p0[0],
        g = y - p0[1],
        h = z - p0[2],
        t = a * u[0] + g * u[1] + h * u[2],
        r = Math.sqrt(Math.max(0, a * a + g * g + h * h - t * t)),
        A = (r - r0 - k * Math.max(0, Math.min(L, t))) * f + e,
        B = Math.abs(t - L / 2) - L / 2 + e;
      return Math.min(Math.max(A, B), 0) + Math.hypot(Math.max(A, 0), Math.max(B, 0)) - e;
    },
    orta,
    Math.hypot(L / 2, Math.max(r0, r1)) + 0.004,
    c,
    { k: 0, cs: 0.004, ...o },
  );
}

// ================= İMBAT ADASI =================
/** kireç badanalı küçük ev: gövde, çatı pervazı, mavi kapı, panjurlu pencereler */
function ev(m, b, p, w, h, d, o = {}) {
  const K = '#fffdf6',
    M = o.mavi || '#2f7fd0',
    q = o.q || 1;
  sub(m, 'ev', 0.022 * q, () => {
    m.box(b, add(p, [0, h, 0]), [w, h, d], 0.03, K, { k: 0.006 });
    m.box(b, add(p, [0, h * 2, 0]), [w * 1.09, 0.02 * q, d * 1.09], 0.014, K, { k: 0 });
  });
  sub(m, 'evince', 0.015 * q, () => {
    if (o.kapi !== 0) {
      m.box(b, add(p, [o.kx || 0, h * 0.62, d]), [w * 0.3, h * 0.6, 0.014], 0.012, M, { k: 0 }).ball(b, add(p, [o.kx || 0, h * 1.2, d]), [w * 0.3, w * 0.3, 0.014], M, {
        k: 0.004,
        soft: 0.01,
      });
      m.ball(b, add(p, [(o.kx || 0) + w * 0.16, h * 0.6, d + 0.02]), 0.012 * q, '#f0c45a', { gl: 1, k: 0 });
    }
    for (const s of [1, -1]) {
      const c = add(p, [s * w, h * 1.1, 0]);
      m.box(b, c, [0.012, h * 0.34, d * 0.26], 0.008, '#ffd98a', { k: 0, em: 0.55 });
      for (const t of [1, -1]) m.box(b, add(c, [s * 0.008, 0, t * d * 0.42]), [0.013, h * 0.38, d * 0.15], 0.008, M, { k: 0 });
    }
    if (o.on)
      for (const s of o.on)
        m.box(b, add(p, [s * w * 0.55, h * 1.15, d]), [w * 0.2, h * 0.3, 0.012], 0.008, '#ffd98a', { k: 0, em: 0.55 }).box(
          b,
          add(p, [s * w * 0.85, h * 1.15, d + 0.004]),
          [w * 0.12, h * 0.34, 0.013],
          0.008,
          M,
          { k: 0 },
        );
  });
}
/** begonvil dalı: verilen noktalar boyunca dökülen pembe çiçek yığını */
const begonvil = (m, b, L, r, q = 1) =>
  sub(m, 'begonvil', 0.019 * q, () => {
    const R = seed(7);
    L.forEach((p, i) => {
      for (let j = 0; j < 4; j++)
        m.ball(
          b,
          add(p, [(R() - 0.5) * r * 1.9, (R() - 0.5) * r * 1.7, (R() - 0.3) * r * 1.3]),
          r * (0.5 + R() * 0.35),
          ['#e8429a', '#ff7fc0', '#d0308a', '#ff5fae'][(i + j) % 4],
          { k: 0.004, cs: 0.003 },
        );
      if (i % 2) m.ball(b, add(p, [r * 0.3, r * 0.3, r * 1.15]), r * 0.26, '#fff2c0', { k: 0.002, cs: 0.003 });
      if (i % 3 === 0) petal(m, b, p, [R() - 0.4, 0.4 - R(), 0.9], r * 2.1, r * 1.1, 0.25, i % 2 ? '#5fae4a' : '#7cc25a', { tip: 1 });
    });
  });
const kesis = (m, st) => {
  const q = st ? 1.4 : 1,
    K = ['#f0a070', '#e07a58'][st],
    k = kiskac(m, { q, y: 0.2, g: [0.2, 0.15, 0.18], c: K, b: '#fff0dc', kis: st ? 1.25 : 0.95, kc: K, ku: '#fff0dc', bL: 0.95, ka: 0.08, diz: 0.05 });
  m.bone('shell', 'hips', [0, k.y + 0.05 * q, -0.1 * q]);
  if (!st) {
    ev(m, 'shell', [0, 0.26, -0.13], 0.165, 0.15, 0.15, { on: [1, -1], kapi: 0 });
    begonvil(
      m,
      'shell',
      [
        [0.13, 0.55, 0.0],
        [0.17, 0.48, 0.02],
        [0.17, 0.4, 0.04],
        [0.06, 0.57, 0.0],
        [0.16, 0.33, 0.03],
      ],
      0.042,
    );
    sub(m, 'evince', 0.015, () =>
      m
        .box('shell', [-0.09, 0.62, -0.16], [0.035, 0.06, 0.035], 0.01, '#fffdf6', { k: 0 })
        .box('shell', [-0.09, 0.685, -0.16], [0.045, 0.012, 0.045], 0.006, '#e2774c', { k: 0 }),
    );
  } else {
    ev(m, 'shell', [0, 0.36, -0.18], 0.27, 0.16, 0.22, { on: [1, -1], kapi: 0, q: 1.25 });
    ev(m, 'shell', [-0.09, 0.69, -0.21], 0.17, 0.13, 0.16, { q: 1.15 });
    ev(m, 'shell', [0.02, 0.96, -0.26], 0.09, 0.08, 0.09, { q: 1, kapi: 0, on: [1, -1] });
    begonvil(
      m,
      'shell',
      [
        [0.23, 0.72, 0.02],
        [0.28, 0.63, 0.04],
        [0.29, 0.52, 0.05],
        [0.14, 0.74, 0.03],
        [0.28, 0.42, 0.05],
        [0.2, 0.66, 0.07],
        [-0.24, 0.93, -0.05],
        [-0.27, 0.84, -0.04],
        [-0.18, 0.96, -0.05],
      ],
      0.055,
      1.3,
    );
    sub(m, 'evince', 0.018, () => {
      m.box('shell', [0.16, 0.78, -0.3], [0.045, 0.1, 0.045], 0.012, '#fffdf6', { k: 0 }).box('shell', [0.16, 0.885, -0.3], [0.06, 0.016, 0.06], 0.008, '#e2774c', {
        k: 0,
      });
      for (let i = 0; i < 4; i++) m.box('shell', [0.31 + i * 0.012, 0.42 + i * 0.075, -0.36 + i * 0.05], [0.04, 0.036, 0.05], 0.01, '#fffdf6', { k: 0 });
      for (let i = 0; i < 6; i++)
        m.ball('shell', [-0.24 + i * 0.096, 0.35 - S((i / 5) * PI) * 0.045, 0.075], 0.022, ['#ffd23a', '#ff8a5a', '#7fd8ff'][i % 3], { em: 0.8, k: 0 });
    });
  }
  govde(m);
  yuz(m, k.h, {
    plan: 'crab',
    ex: 0.36,
    ey: 0.16,
    es: 0.52,
    my: -0.32,
    mw: 0.36,
    ir: ['#2f7fd0', '#e8a02e'][st],
    goz: st ? 'smug' : 'round',
    lid: K,
    cx: 0.66,
    cy: -0.24,
  });
};
Y(
  'badanak',
  'Badanak',
  'Kiracı Yengeç',
  'tas su',
  'dayanikli',
  { ev: [54, 'pansihan'], hab: 'ada' },
  'Kabuk ararken boş bir ada evine yerleşti, o gün bugündür kirasını deniz kabuğuyla öder. Her bahar duvarlarını kendi badanalar.',
  m => kesis(m, 0),
);
Y(
  'pansihan',
  'Pansihan',
  'Sırtında Mahalle',
  'tas su',
  'dayanikli',
  { hab: 'ada' },
  'Misafir geldikçe bir oda daha ekledi, sonunda sırtında koca bir sokak oldu. Akşam olunca bütün pencerelerini aynı anda yakar.',
  m => kesis(m, 1),
);

const cingir = (m, st) => {
  const q = st ? 1.45 : 1,
    y = (st ? 0.78 : 0.68) * q,
    K = ['#3fa8d8', '#2f6fc0'][st],
    N = '#fff6e4',
    G = '#f0c45a';
  m.cur.cell = 0.025 * Math.max(1, q * 0.88);
  m.bone('hips', 'root', [0, y - 0.1 * q, 0])
    .bone('chest', 'hips', [0, y, 0])
    .bone('head', 'chest', [0, y, 0]);
  const h = { p: [0, y, 0], r: [0.22 * q, 0.17 * q, 0.21 * q], b: 'head' };
  // seramik kubbe: altı geniş
  m.ball('head', h.p, h.r, K, { k: 0.03, gl: 0.8 }).cap('head', [0, y - 0.06 * q, 0], [0, y - 0.12 * q, 0], 0.215 * q, 0.245 * q, K, { k: 0.03, gl: 0.8 });
  m.tint((x, Y) => {
    const a = Math.atan2(x, 0.001 + 0) * 0;
    void a;
    return Y < y - 0.215 * q ? [...hex(G), 1] : null;
  });
  m.tint((x, Y, z) => {
    const a = Math.atan2(x, z),
      t = Math.abs((((((a / T2) * 12) % 1) + 1) % 1) - 0.5) * 2,
      u = (Y - y + 0.2 * q) / (0.07 * q);
    return u > 0 && u < 1 && u < 1 - t * 0.85 ? [...hex(N), 1] : Y > y + 0.115 * q ? [...hex(N), 1] : null;
  });
  sub(m, 'halka', 0.015, () => {
    m.torus('head', [0, y + 0.225 * q, 0], 0.045 * q, 0.013 * q, G, { rot: [90, 0, 0], gl: 1 }).ball('head', [0, y + 0.17 * q, 0], [0.05 * q, 0.025 * q, 0.05 * q], G, {
      gl: 1,
      k: 0.01,
    });
    if (st) mir(s => m.chain('head', [P(h, s * 0.62, 0.62), P(h, s * 1.15, 1.05, -0.1), P(h, s * 0.95, 1.6, -0.2)], [0.03, 0.024, 0.006], G, { gl: 1, k: 0.01 }));
  });
  for (let i = 0; i < 4; i++) m.bone('skirt' + i, 'hips', [S((i * PI) / 2) * 0.16 * q, y - 0.18 * q, C((i * PI) / 2) * 0.16 * q]);
  m.bone('tail1', 'hips', [0, y - 0.18 * q, 0]);
  sub(m, 'boru', 0.018, () => {
    const n = st ? 9 : 6;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * T2 + 0.35,
        b = 'skirt' + (Math.round(a / (PI / 2)) % 4),
        R = 0.185 * q,
        p = [S(a) * R, y - 0.17 * q, C(a) * R],
        L = (0.2 + ((i * 5) % n) * (st ? 0.02 : 0.028)) * q,
        c = ['#e8f4ff', '#ffd98a', '#8fe0e0', '#ffc0d4'][i % (st ? 4 : 3)];
      m.cap(b, p, add(p, [0, -0.075 * q, 0]), 0.0085, 0.0085, G, { k: 0 });
      m.cap(b, add(p, [0, -0.075 * q, 0]), add(p, [0, -0.075 * q - L, 0]), 0.026 * q, 0.026 * q, c, { gl: 1, k: 0, em: 0.12 });
    }
    // ortadaki tokmak ve rüzgâr tüyü
    const e = [0, y - 0.34 * q, 0];
    m.cap('tail1', [0, y - 0.17 * q, 0], [0, y - 0.5 * q, 0], 0.009, 0.009, G, { k: 0 }).ball('tail1', e, [0.05 * q, 0.022 * q, 0.05 * q], '#c9854a', { k: 0 });
    petal(m, 'tail1', [0, y - 0.48 * q, 0], [0, -1, 0.06], (st ? 0.24 : 0.17) * q, 0.1 * q, 0.2, '#ff8a5a', {
      up: [0, 0, 1],
      cf: t => (t > 0.6 ? N : '#ff8a5a'),
      tip: 1,
    });
  });
  if (st) {
    mir((s, n) => {
      const a = [s * 0.235 * q, y - 0.13 * q, 0.02],
        e = [s * 0.36 * q, y - 0.2 * q, 0.08 * q],
        f = [s * 0.44 * q, y - 0.05 * q, 0.14 * q];
      m.bone('arm' + n, 'chest', a).bone('arm' + n + '2', 'arm' + n, e);
      sub(m, 'kol', 0.018, () => {
        for (let i = 0; i < 5; i++) m.ball('arm' + n, lerp(a, e, i / 5), (0.034 - (i % 2) * 0.008) * q, i % 2 ? G : '#e8f4ff', { gl: 1, k: 0 });
        for (let i = 0; i < 5; i++) m.ball('arm' + n + '2', lerp(e, f, i / 5), (0.034 - (i % 2) * 0.008) * q, i % 2 ? G : '#ffc0d4', { gl: 1, k: 0 });
        for (let i = 0; i < 5; i++)
          petal(m, 'arm' + n + '2', f, [s * (0.4 + S(i) * 0.3), 0.9 - i * 0.28, 0.5], 0.11 * q, 0.05 * q, 0.3, '#fff0e4', { cf: t => (t > 0.6 ? '#ffb0c8' : '#fff0e4') });
      });
    });
  }
  govde(m);
  yuz(m, h, {
    plan: 'spirit',
    ex: 0.4,
    ey: -0.02,
    es: 0.56,
    my: -0.5,
    mw: 0.36,
    ir: ['#e0762a', '#ffcf3d'][st],
    goz: st ? 'lady' : 'round',
    lid: K,
    ag: st ? 'cat' : 'o',
    cy: -0.42,
  });
};
Y(
  'singirik',
  'Şıngırık',
  'Rüzgâr Çanı',
  'yel isik',
  'denge',
  { ev: [55, 'canozan'], hab: 'ada' },
  'Esinti geçince utanıp şıngırdar, esinti kesilince şaşırıp kendi sesini arar. Balkonların en tatlı sır tutamayanıdır.',
  m => cingir(m, 0),
);
Y(
  'canozan',
  'Çanozan',
  'Yel Ozanı',
  'yel isik',
  'buyucu',
  { hab: 'ada' },
  'Her borusunda bir yıldızın sesi saklıdır, çaldıkça yelkenliler yolunu bulur. Unuttuğu ezgiyi rüzgâra sorar, rüzgâr da hep başka söyler.',
  m => cingir(m, 1),
);

const enginar = (m, st) => {
  const Y1 = ['#8fb86a', '#6f9a5a'][st],
    Y2 = ['#c8e09a', '#a8c878'][st],
    M = ['#c08ae0', '#9a5ad8'][st];
  if (!st) {
    const k = dort(m, { st: 0, c: '#f4eccf', b: '#fffaf0', leg: '#f4eccf', foot: Y1, en: 1.04, bacak: 1.05, hs: [1.03, 0.95, 0.95] });
    const b = burun(m, k.h, '#fffaf0', { w: 0.42, e: 0.3, l: 0.36, nw: 0.22 });
    sub(m, 'yaprak', 0.021, () => {
      // sırtta kiremit gibi dizili enginar yaprakları
      for (let r = 0; r < 4; r++)
        for (let i = 0; i < 5; i++) {
          const a = (i - 2) * 0.52 + (r % 2) * 0.24,
            z = k.L * 0.95 - r * 0.115;
          petal(m, r < 2 ? 'chest' : 'hips', [S(a) * k.r * 0.92, k.y + C(a) * k.r * 0.9, z], [S(a) * 0.55, C(a) * 0.55 + 0.1, -0.85], 0.2, 0.17, 0.3, Y1, {
            up: [S(a), C(a), 0.3],
            cf: t => (t > 0.86 ? M : t > 0.55 ? Y2 : Y1),
            k: 0.012,
            tip: 1.1,
            curve: 0.12,
          });
        }
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * T2 + j * 0.5,
            p = P(k.h, S(a) * (0.42 - j * 0.22), 0.84 + j * 0.12, C(a) * (0.42 - j * 0.22) - 0.1);
          petal(m, 'head', p, [S(a) * (0.75 - j * 0.35), 1, C(a) * (0.75 - j * 0.35) - 0.1], 0.15, 0.13, 0.3, Y1, {
            cf: t => (t > 0.86 ? M : t > 0.55 ? Y2 : Y1),
            k: 0.012,
            tip: 1.1,
            curve: -0.2,
          });
        }
    });
    kulak(m, k.h, 'yan', '#f4eccf', '#ffd0b8', { k: 0.72 });
    kuyruk(m, 'dal', k.kuy, 0.8, Y1, Y2);
    govde(m);
    yuz(m, k.h, { b, plan: 'quad', ir: '#7a4ac0', ey: 0.02, es: 0.52, lid: '#f4eccf', mw: 0.38 });
    return;
  }
  const k = dort(m, { st: 2, q: 1.02, c: '#b9c98a', b: '#f0ecc8', leg: '#b9c98a', foot: '#5f8a4a', bacak: 1.05, en: 0.98, boyun: 0.98, hs: [0.98, 0.94, 0.98] });
  const b = burun(m, k.h, '#f4eed0', { w: 0.52, e: 0.42, l: 0.56, nw: 0.3 });
  const h = k.h,
    c0 = [0, h.p[1] - 0.03, h.p[2] - 0.12];
  sub(m, 'yele', 0.026, () => {
    // enginar yelesi: içten dışa üç halka
    for (let r = 0; r < 3; r++) {
      const n = 13 - r * 1,
        R = 0.2 + r * 0.035,
        L = 0.26 + r * 0.07;
      for (let i = 0; i < n; i++) {
        const a = ((i + (r % 2) * 0.5) / n) * T2,
          lo = C(a) < -0.6 ? 0.85 : 1,
          d = [S(a), C(a) * 0.95, 0.12 - r * 0.42];
        petal(m, r ? 'neck' : 'head', [S(a) * R, c0[1] + C(a) * R * 0.95, c0[2] - r * 0.075], d, L * lo, 0.17 + r * 0.015, 0.26, Y1, {
          up: [0, 0, 1],
          cf: t => (t > 0.86 ? M : t > 0.5 ? Y2 : Y1),
          tip: 1.1,
          k: 0.015,
          curve: 0.12,
        });
      }
    }
  });
  sub(m, 'ense', 0.024, () => {
    for (let r = 0; r < 4; r++)
      for (let i = -1; i < 2; i++) {
        const a = i * 0.62 + (r % 2) * 0.3,
          t = r / 3,
          p = lerp([0, h.p[1] + 0.12, h.p[2] - 0.2], [0, k.top - 0.02, k.L * 0.45], t);
        petal(m, r < 2 ? 'neck' : 'chest', [S(a) * 0.12, p[1] + (C(a) - 1) * 0.08, p[2]], [S(a) * 0.8, 0.75 - t * 0.4, -1], 0.27, 0.18, 0.26, Y1, {
          up: [0, 1, 0.4],
          cf: t2 => (t2 > 0.86 ? M : t2 > 0.5 ? Y2 : Y1),
          tip: 1.1,
          k: 0.015,
          curve: 0.1,
        });
      }
  });
  sub(m, 'cicek', 0.02, () => {
    // tepede açmış mor enginar çiçeği
    const p = P(h, 0, 1.05, -0.35);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.39996,
        r = Math.sqrt(i / 26);
      spike(m, 'head', add(p, [S(a) * r * 0.05, 0, C(a) * r * 0.05]), [S(a) * r * 0.85, 1, C(a) * r * 0.85 - 0.25], 0.23 - r * 0.05, 0.016, i % 3 ? M : '#e0a8ff', {
        k: 0.004,
        em: 0.15,
      });
    }
  });
  kulak(m, h, 'yuvarlak', '#b9c98a', '#f0d8b8', { k: 0.72, x: 0.6 });
  const T = [k.kuy, add(k.kuy, [0, 0.0, -0.2]), add(k.kuy, [0, 0.12, -0.38]), add(k.kuy, [0, 0.32, -0.44])];
  tail(m, 'hips', T, [0.055, 0.045, 0.038, 0.032], '#b9c98a', { k: 0.04 });
  sub(m, 'yaprak', 0.021, () => {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * T2;
      petal(m, 'tail3', add(T[3], [0, 0.0, 0]), [S(a) * 0.6, 1, C(a) * 0.6], 0.17, 0.1, 0.3, i % 2 ? Y1 : Y2, {
        tip: 1.1,
        curve: -0.25,
        cf: t => (t > 0.85 ? M : i % 2 ? Y1 : Y2),
      });
    }
    for (let i = 0; i < 8; i++) spike(m, 'tail3', add(T[3], [0, 0.05, 0]), [S(i * 0.8) * 0.35, 1, C(i * 0.8) * 0.35], 0.17, 0.014, M, { k: 0.004 });
  });
  govde(m);
  yuz(m, h, { b, plan: 'quad', ir: '#a05ae0', ey: 0.12, ex: 0.46, es: 0.42, tilt: -6, goz: 'fierce', lid: '#b9c98a', cheek: 0, mw: 0.44, ag: 'cat' });
};
Y(
  'enginik',
  'Enginik',
  'Tarla Tomurcuğu',
  'yaprak',
  'denge',
  { ev: [56, 'enginarslan'], hab: 'ada' },
  'Kızınca yapraklarının içine kapanır, yalnızca burnu dışarıda kalır. Gönlünü almak için yapraklarını tek tek okşamak gerekir.',
  m => enginar(m, 0),
);
Y(
  'enginarslan',
  'Enginarslan',
  'Bağların Kralı',
  'yaprak tas',
  'guclu',
  { hab: 'ada' },
  'Yelesi açınca bütün ada mor bir ışıkla uyanır. Görkemlidir ama kükremesi biraz limon ister.',
  m => enginar(m, 1),
);

const mantis = (m, st) => {
  const q = st ? 1.5 : 1.05,
    K = ['#a8d86a', '#5f9a4a'][st],
    K2 = ['#e0f4b0', '#c8dc8a'][st],
    L = '#27406f',
    G = '#f0c45a',
    R = '#e2503f',
    y = 0.3 * q;
  m.cur.cell = 0.023 * Math.max(1, q * 0.85);
  m.bone('hips', 'root', [0, y, -0.06 * q])
    .bone('chest', 'hips', [0, y + 0.1 * q, 0])
    .bone('neck', 'chest', [0, y + 0.32 * q, 0.05 * q])
    .bone('head', 'neck', [0, y + 0.42 * q, 0.06 * q])
    .bone('tail1', 'hips', [0, y, -0.14 * q]);
  // karın, ince uzun göğüs
  m.cap('tail1', [0, y + 0.01 * q, -0.12 * q], [0, y - 0.06 * q, -0.44 * q], 0.1 * q, 0.035 * q, K, { k: 0.04 }).cap(
    'chest',
    [0, y, -0.06 * q],
    [0, y + 0.34 * q, 0.05 * q],
    0.095 * q,
    0.062 * q,
    K,
    { k: 0.05 },
  );
  const h = { p: [0, y + 0.52 * q, 0.09 * q], r: [0.2 * q, 0.145 * q, 0.15 * q], b: 'head' };
  m.ball('head', h.p, h.r, K, { k: 0.04 }).cap('head', P(h, 0, -0.3, 0.3), P(h, 0, -1.0, 0.55), 0.1 * q, 0.045 * q, K, { k: 0.05 });
  mir(s => m.ball('head', P(h, s * 0.72, 0.28, 0.2), [0.085 * q, 0.1 * q, 0.09 * q], K, { k: 0.05 }));
  // dört ince bacak
  mir((s, n) => {
    for (const [nm, z0, z1, xx] of [
      ['legF', 0.02, 0.2, 0.26],
      ['legB', -0.1, -0.3, 0.28],
    ]) {
      const a = [s * 0.06 * q, y + 0.01 * q, z0 * q - 0.04 * q],
        kn = [s * (xx - 0.07) * q, y + 0.13 * q, (z0 + z1) * 0.5 * q],
        f = [s * xx * q, 0.018, z1 * q];
      m.bone(nm + n, 'hips', a).bone(nm + n + '2', nm + n, kn);
      m.cap(nm + n, a, kn, 0.034 * q, 0.026 * q, K, { k: 0.02 }).cap(nm + n + '2', kn, f, 0.026 * q, 0.02 * q, K, { k: 0.02 });
      sub(m, 'cizme', 0.018, () =>
        m
          .ball(nm + n + '2', add(f, [0, 0.016 * q, 0.014 * q]), [0.034 * q, 0.032 * q, 0.05 * q], '#7a4a30', { k: 0.01 })
          .cap(nm + n + '2', f, lerp(f, kn, 0.3), 0.03 * q, 0.034 * q, '#7a4a30', { k: 0.01 }),
      );
    }
    // kollar iki yana açık: zeybek
    const sh = [s * 0.085 * q, y + 0.27 * q, 0.045 * q],
      el = [s * (st ? 0.34 : 0.27) * q, y + 0.3 * q, 0.12 * q],
      ha = [s * (st ? 0.42 : 0.33) * q, y + (st ? 0.58 : 0.5) * q, 0.17 * q];
    m.bone('arm' + n, 'chest', sh).bone('arm' + n + '2', 'arm' + n, el);
    m.cap('arm' + n, sh, el, 0.034 * q, 0.036 * q, K, { k: 0.03 }).cap('arm' + n + '2', el, ha, 0.042 * q, 0.026 * q, K, { k: 0.02 });
    sub(m, 'orak', 0.016, () => {
      m.chain('arm' + n + '2', [ha, add(ha, [-s * 0.05 * q, 0.03 * q, 0.03 * q]), add(ha, [-s * 0.1 * q, -0.06 * q, 0.05 * q])], [0.022 * q, 0.02 * q, 0.005], K2, {
        k: 0.01,
      });
      for (let i = 0; i < 3; i++) spike(m, 'arm' + n + '2', lerp(el, ha, 0.3 + i * 0.25), [-s, 0.1, 0.2], 0.045 * q, 0.011 * q, K2, { k: 0.004 });
      m.torus('arm' + n, lerp(sh, el, 0.55), 0.04 * q, 0.014 * q, G, { rot: [0, 0, 80], gl: 1 });
    });
    // kanat pelerin
    m.bone('wing' + n, 'chest', [s * 0.05 * q, y + 0.16 * q, -0.08 * q]);
    sub(m, 'kanat', 0.02, () => {
      const p = [s * 0.05 * q, y + 0.16 * q, -0.09 * q];
      petal(m, 'wing' + n, p, st ? [s * 0.75, 0.05, -0.9] : [s * 0.22, -0.28, -1], (st ? 0.52 : 0.4) * q, (st ? 0.24 : 0.14) * q, 0.12, K2, {
        cf: t => (t > 0.82 ? G : t > 0.45 ? K2 : K),
        up: [0, 1, 0.2],
        tip: 1,
      });
      if (st) petal(m, 'wing' + n, add(p, [0, -0.02, 0]), [s * 0.45, -0.35, -1], 0.46 * q, 0.2 * q, 0.12, R, { cf: t => (t > 0.8 ? G : R), up: [0, 1, 0.2], tip: 1 });
    });
  });
  // cepken ve kuşak
  sub(m, 'cepken', 0.019, () => {
    m.cap('chest', [0, y + 0.12 * q, -0.015 * q], [0, y + 0.29 * q, 0.035 * q], 0.107 * q, 0.092 * q, L, { k: 0.02 });
    m.torus('chest', [0, y + 0.085 * q, -0.028 * q], 0.095 * q, 0.03 * q, R, { rot: [18, 0, 0], sy: 1.3 });
    if (st) mir(s => m.ball('chest', [s * 0.1 * q, y + 0.3 * q, 0.04 * q], [0.05 * q, 0.03 * q, 0.06 * q], G, { gl: 0.8, k: 0.01 }));
  });
  m.tint(
    (x, Yy, z) =>
      z > 0.035 * q && Math.abs(x) < 0.034 * q
        ? [...hex(K2), 1]
        : Math.abs(Math.abs(x) - 0.046 * q) < 0.0125 * q && z > 0
          ? [...hex(G), 1]
          : Yy > y + 0.33 * q
            ? [...hex(G), 1]
            : null,
    'cepken',
  );
  if (st) {
    // oyalı efe başlığı
    sub(m, 'fes', 0.02, () => {
      const p = P(h, 0, 0.72, -0.1);
      m.cap('head', p, add(p, [0, 0.085 * q, -0.01 * q]), 0.125 * q, 0.085 * q, '#8f2f3a', { k: 0.01 }).torus(
        'head',
        add(p, [0, 0.005 * q, 0]),
        0.122 * q,
        0.036 * q,
        L,
        {},
      );
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * T2;
        m.ball('head', add(p, [S(a) * 0.145 * q, -0.012 * q, C(a) * 0.145 * q]), 0.024 * q, [G, '#5fb8ff', '#ff8ac0', '#8fe06a'][i % 4], { k: 0, gl: 0.5 });
      }
      m.cap('head', add(p, [0, 0.16 * q, -0.01 * q]), add(p, [0.13 * q, 0.06 * q, -0.06 * q]), 0.02, 0.034, L, { k: 0.01 });
    });
  } else {
    boynuz(m, h, 'duyarga', K, G, { k: 1.1 });
    sub(m, 'bant', 0.016, () =>
      m
        .torus('head', P(h, 0, 0.5, 0), 0.165 * q, 0.02 * q, R, { rot: [-6, 0, 0] })
        .cap('head', P(h, -0.75, 0.45, -0.3), P(h, -1.15, 0.1, -0.7), 0.022, 0.03, R, { flat: [[0, 0, 1], 0.5] }),
    );
  }
  govde(m);
  yuz(m, h, {
    plan: 'crab',
    ex: 0.56,
    ey: 0.04,
    es: 0.56,
    mp: P(h, 0, -0.62, 0.98),
    mn: [0, -0.1, 1],
    mw: 0.34,
    ir: ['#e0762a', '#ffc53d'][st],
    goz: st ? 'smug' : 'round',
    lid: K,
    cx: 0.5,
    cy: -0.42,
  });
};
Y(
  'zeybocek',
  'Zeyböcek',
  'Kollar Havada',
  'yaprak yel',
  'hizli',
  { ev: [54, 'zeybeyi'], hab: 'ada' },
  'Kollarını açıp ağır ağır döner, uçan arılar bile onu alkışlamak için yavaşlar. Bir türlü diz vurmayı beceremez, çünkü dizi çok fazladır.',
  m => mantis(m, 0),
);
Y(
  'zeybeyi',
  'Zeybeyi',
  'Ada Efesi',
  'yaprak yel',
  'guclu',
  { hab: 'ada' },
  'Meydana çıkınca rüzgâr bile adımını ona uydurur. Güçlüye boyun eğmez, ama bir çocuk el uzatırsa hemen halkayı genişletir.',
  m => mantis(m, 1),
);

Y(
  'yelkenik',
  'Yelkenik',
  'Karada Kalan Kayık',
  'yel su',
  'hizli',
  { r: 0.4, hab: 'ada' },
  'Limandan ipini koparıp kaçmış, dalga bulamayınca rüzgârın üstünde yüzmeyi öğrenmiş. Rotası hep bir dondurmacıya çıkar.',
  m => {
    const M = '#2f7fd0',
      N = '#fffaf0',
      T = '#c9854a',
      y = 0.46;
    m.cur.cell = 0.025;
    m.bone('hips', 'root', [0, y - 0.08, 0])
      .bone('chest', 'hips', [0, y, 0])
      .bone('head', 'chest', [0, y, 0.05])
      .bone('tail1', 'hips', [0, y, -0.38])
      .bone('bal', 'chest', [0, y + 0.1, -0.05]);
    // tekne: ince yüzey, içi boş
    sub(m, 'tekne', 0.024, () => {
      m.ball('head', [0, y, 0.02], [0.23, 0.2, 0.42], N, { k: 0.02 }).ball('head', [0, y + 0.2, 0.0], [0.2, 0.17, 0.37], N, { neg: 1, k: 0.02 });
      m.cap('head', [0, y + 0.06, 0.36], [0, y + 0.25, 0.47], 0.045, 0.03, N, { k: 0.05 });
      m.cap('head', [0, y + 0.06, -0.34], [0, y + 0.18, -0.42], 0.045, 0.03, N, { k: 0.05 });
    });
    m.tint(
      (x, Yy, z) =>
        Yy < y - 0.1
          ? [...hex(M), 1]
          : Yy > y + 0.075 + Math.abs(z) * Math.abs(z) * 0.55
            ? [...hex(M), 1]
            : Math.abs(Yy - y + 0.075) < 0.014
              ? [...hex('#e2503f'), 1]
              : null,
      'tekne',
    );
    sub(m, 'guverte', 0.02, () => {
      m.box('head', [0, y + 0.07, -0.01], [0.1, 0.014, 0.24], 0.01, T, { k: 0 });
      for (const z of [-0.18, 0.13]) m.box('head', [0, y + 0.1, z], [0.135, 0.016, 0.04], 0.01, '#a8703f', { k: 0 });
      m.cap('bal', [0, y + 0.06, -0.04], [0, y + 0.92, -0.06], 0.02, 0.014, T, { k: 0 })
        .cap('bal', [0, y + 0.26, -0.05], [0, y + 0.24, -0.42], 0.013, 0.011, T, { k: 0 })
        .ball('bal', [0, y + 0.94, -0.06], 0.024, '#f0c45a', { gl: 1, k: 0 });
    });
    // yelken ve flok, rüzgârla şişkin
    const yk = (p0, p1, p2, c, c2, sis) =>
      m.sheet(
        'bal',
        9,
        11,
        (u, w) => {
          const a = lerp(p0, p1, w),
            b = lerp(p2, p1, w),
            p = lerp(a, b, u);
          return add(p, [S(u * PI) * S(Math.min(1, (1 - w) * 1.3) * PI * 0.5) * sis, 0, 0]);
        },
        (u, w) => (Math.abs(w - 0.34) < 0.07 || Math.abs(w - 0.56) < 0.035 ? c2 : c),
        { th: () => 0.007 },
      );
    yk([0, y + 0.27, -0.055], [0, y + 0.9, -0.06], [0, y + 0.25, -0.42], N, '#e2503f', 0.1);
    yk([0, y + 0.24, 0.42], [0, y + 0.84, -0.05], [0, y + 0.2, -0.01], '#ffe9c4', '#5fb8e8', 0.07);
    sub(m, 'bayrak', 0.016, () => petal(m, 'bal', [0, y + 0.92, -0.07], [0.25, 0.05, -1], 0.16, 0.08, 0.2, '#ffcf5a', { up: [1, 0, 0], tip: 1 }));
    // kürek kollar
    mir((s, n) => {
      const a = [s * 0.2, y + 0.1, 0.0],
        e = [s * 0.34, y + 0.0, 0.05],
        f = [s * 0.47, y - 0.14, 0.09];
      m.bone('arm' + n, 'chest', a).bone('arm' + n + '2', 'arm' + n, e);
      sub(m, 'kurek', 0.016, () => {
        m.cap('arm' + n, add(a, [-s * 0.05, 0.03, -0.01]), e, 0.015, 0.015, T, { k: 0.004 }).cap('arm' + n + '2', e, f, 0.015, 0.014, T, { k: 0.004 });
        petal(m, 'arm' + n + '2', lerp(e, f, 0.75), v.sub(f, e), 0.2, 0.1, 0.3, M, { up: [0, 0, 1], w0: 0.4 });
      });
    });
    sub(m, 'dumen', 0.018, () => petal(m, 'tail1', [0, y + 0.02, -0.38], [0, -0.75, -0.6], 0.2, 0.13, 0.3, M, { up: [1, 0, 0] }));
    // altında dönen yel
    sub(m, 'yel', 0.017, () => {
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 11; i++) {
          const f = t => {
            const a = t * 4.2 + j * PI,
              r = 0.27 - t * 0.15;
            return [S(a) * r, y - 0.2 - t * 0.19, C(a) * r];
          };
          const t = i / 11,
            t2 = (i + 1) / 11;
          m.cap('hips', f(t), f(t2), 0.02 * S(0.3 + t * 2.6) + 0.006, 0.02 * S(0.3 + t2 * 2.6) + 0.006, j ? '#c4f0ff' : '#ffffff', { k: 0.004, em: 0.25 });
        }
    });
    govde(m);
    const h = { p: [0, y - 0.01, 0.06], r: [0.225, 0.19, 0.38], b: 'head' };
    mir((s, n) => {
      m.decal('eye' + n, 'head', P(h, s * 0.46, 0.02), [s * 0.75, 0.05, 0.75], 0.17, 0.2);
      m.decal('cheek', 'head', P(h, s * 0.66, -0.34), [s * 0.8, -0.1, 0.5], 0.09, 0.06);
    });
    m.decal('mouth', 'head', P(h, 0, -0.34), [0, -0.1, 1], 0.12, 0.085);
    m.meta = { plan: 'float', iris: '#2f9fc0', lid: N, eye: 'round', mouth: 'cat' };
  },
);

// ================= AÇIK DENİZ (yalnız suda) =================
Y(
  'firlanat',
  'Fırlanat',
  'Dalga Sıçrayan',
  'su yel',
  'hizli',
  { r: 0.45, hab: su },
  'Suyun üstünde yüz kulaç uçar, sonra kuş olmadığını hatırlayıp dalar. Martılar ona hâlâ yer ayırır.',
  m => {
    const q = 1.25,
      y = 0.6,
      k = balik(m, {
        q,
        y,
        g: [0.115, 0.12, 0.31],
        c: '#3f7fd8',
        b: '#f2fbff',
        cz: '#8fe0ff',
        ky: 'hilal',
        kL: 1.05,
        sy: 'yok',
        f: '#5fc0ff',
        f2: '#e4f8ff',
        pL: 0.05,
        pw: 0.04,
      });
    mir((s, n) => {
      const b = [s * k.a * 0.85, y + 0.02 * q, k.c * 0.2];
      m.bone('wing' + n + '2', 'wing' + n, [s * 0.34 * q, y + 0.1 * q, -0.02]);
      // kuş kanadı gibi göğüs yüzgeci: yelpaze zar
      m.sheet(
        u =>
          u < 0.4
            ? [['wing' + n, 1]]
            : [
                ['wing' + n, 1.05 - u],
                ['wing' + n + '2', u - 0.05],
              ],
        17,
        7,
        (u, w) => {
          const a = [b[0] + s * u * 0.5 * q, b[1] + (0.17 * u - 0.05 * u * u) * q, b[2] + (0.1 * u - 0.2 * u * u) * q],
            L = (0.12 + 0.26 * S(Math.min(1, u * 1.15 + 0.12) * PI * 0.8)) * q;
          return add(a, [s * w * 0.04 * q * u, (-0.03 - 0.02 * Math.abs(S(u * 14))) * w, -L * w * (0.88 + 0.12 * Math.abs(S(u * 22)))]);
        },
        (u, w) => (Math.abs(S(u * 22)) < 0.22 ? '#ffffff' : w > 0.8 ? '#ffd76a' : v.lerp(hex('#3f9cf0'), hex('#c4f0ff'), w)),
        { th: (u, w) => 0.012 * Math.sqrt(Math.max(0, 1 - w)) + 0.003, em: 0.12 },
      );
      sub(m, 'yuzgec', 0.018, () => {
        petal(m, 'hips', [s * k.a * 0.6, y - 0.06 * q, -k.c * 0.45], [s * 0.9, -0.1, -0.8], 0.2 * q, 0.11 * q, 0.2, '#5fc0ff', {
          cf: t => (t > 0.65 ? '#ffd76a' : '#5fc0ff'),
        });
      });
    });
    sub(m, 'yuzgec', 0.018, () => {
      for (let i = 0; i < 3; i++)
        petal(m, 'hips', [0, y + k.b * 0.8, -k.c * (0.25 + i * 0.16)], [0, 1, -1.1], (0.15 - i * 0.03) * q, 0.08 * q, 0.2, '#5fc0ff', {
          up: [1, 0, 0],
          cf: t => (t > 0.6 ? '#ffd76a' : '#5fc0ff'),
        });
    });
    govde(m);
    yuz(m, k.h, { ...W, ir: '#ff8a3d', lid: '#3f7fd8', goz: 'round', ag: 'o' });
  },
);

const orka = (m, st) => {
  const q = st ? 2.0 : 1.2,
    y = st ? 0.74 : 0.48,
    K = ['#33405e', '#1f2740'][st],
    k = balik(m, {
      q,
      y,
      g: st ? [0.185, 0.18, 0.33] : [0.205, 0.195, 0.27],
      bas: 1.1,
      ku: 1.3,
      c: K,
      b: '#fbfdff',
      kar: -0.2,
      ky: 'duz',
      kL: 1.1,
      sy: 'yok',
      f: K,
      f2: ['#5a6a90', '#46557f'][st],
      pL: 0.04,
      pw: 0.04,
    });
  // kürek biçimli tek parça yüzgeç; göz arkası ve yan beyaz lekeler
  mir((s, n) => {
    sub(m, 'yuzgec', 0.02 * (st ? 1.2 : 1), () => {
      const p = [s * k.a * 0.85, y - k.b * 0.35, k.c * 0.1];
      m.chain('wing' + n, [p, add(p, [s * 0.13 * q, -0.05 * q, -0.05 * q]), add(p, [s * 0.23 * q, -0.11 * q, -0.15 * q])], [0.05 * q, 0.085 * q, 0.03 * q], K, {
        flat: [[s * -0.35, 1, 0], 0.3],
        k: 0.04,
      });
    });
    govde(m);
    m.paint('ball', [P(k.h, s * 0.82, 0.42, 0.18), [0.09 * q, 0.045 * q, 0.095 * q]], '#ffffff', { soft: 0.01 });
    m.paint(
      'ball',
      [
        [s * k.a * 0.9, y - k.b * 0.35, -k.c * 0.55],
        [0.09 * q, 0.06 * q, 0.13 * q],
      ],
      '#ffffff',
      { soft: 0.012 },
    );
  });
  m.paint(
    'ball',
    [
      [0, y + k.b * 0.95, -k.c * 0.62],
      [0.12 * q, 0.05 * q, 0.1 * q],
    ],
    '#a8b8d8',
    { soft: 0.02 },
  );
  sub(m, 'yelken', 0.021 * (st ? 1.2 : 1), () => {
    const p = [0, y + k.b * 0.84, -k.c * 0.42];
    m.chain(
      'hips',
      [add(p, [0, -0.02, 0.05 * q]), add(p, [0, 0.13 * q, -0.01 * q]), add(p, [0, (st ? 0.36 : 0.22) * q, (st ? -0.08 : -0.09) * q])],
      [0.1 * q, 0.07 * q, 0.012],
      K,
      { flat: [[1, 0, 0], 0.3], k: 0.05 },
    );
    if (st) {
      m.torus('hips', add(p, [0, 0.21 * q, -0.03 * q]), 0.052 * q, 0.012 * q, '#f0c45a', { gl: 1, k: 0 });
      mir(s =>
        m.chain('head', [P(k.h, s * 0.3, 0.92, 0.1), P(k.h, s * 0.36, 1.14, -0.1), P(k.h, s * 0.28, 1.3, -0.4)], [0.03 * q, 0.024 * q, 0.006], '#a8e4ff', {
          gl: 1,
          em: 0.3,
          k: 0.008,
        }),
      );
      m.ball('head', P(k.h, 0, 0.98, 0.18), [0.035 * q, 0.022 * q, 0.035 * q], '#7ff0ff', { gl: 1, em: 0.6, k: 0.004 });
    }
  });
  govde(m);
  yuz(m, k.h, {
    ...W,
    ex: 0.7,
    ey: 0.02,
    es: st ? 0.32 : 0.46,
    my: -0.3,
    mw: st ? 0.95 : 0.7,
    ag: st ? 'fang' : 'wide',
    ir: ['#3fa8e0', '#7fe8ff'][st],
    goz: st ? 'fierce' : 'round',
    lid: K,
    tilt: st ? -5 : 0,
    cheek: !st,
    cy: -0.3,
  });
};
Y(
  'orkay',
  'Orkay',
  'Kaptan Yardımcısı',
  'su golge',
  'guclu',
  { ev: [55, 'orkahan'], hab: su },
  'Gemilerin önünde yüzüp yol gösterir, ücretini tek bir ıslık olarak alır. Karnı açken bile önce arkadaşlarını sayar.',
  m => orka(m, 0),
);
Y(
  'orkahan',
  'Orkahan',
  'Engin Denizin Beyi',
  'su golge',
  'guclu',
  { hab: su },
  'Fırtınada kaybolan kayıkları sırtına alıp kıyıya bırakır. Sürüsündeki herkesin şarkısını ezbere bilir, unutanın kulağına fısıldar.',
  m => orka(m, 1),
);

Y(
  'burgubal',
  'Burgubal',
  'Tek Boynuzlu Balina',
  'buz su',
  'buyucu',
  { r: 0.35, hab: su },
  'Boynuzuyla buzlara delik açar, foklar oradan başını çıkarıp selam verir. Kimin burnu en uzun yarışında yıllardır birincidir.',
  m => {
    const q = 1.55,
      y = 0.62,
      K = '#a8bfdc',
      k = balik(m, {
        q,
        y,
        g: [0.175, 0.17, 0.29],
        bas: 1.08,
        ku: 1.35,
        c: K,
        b: '#ffffff',
        kar: -0.1,
        ky: 'duz',
        kL: 0.95,
        sy: 'yok',
        f: K,
        f2: '#e4f4ff',
        pL: 0.04,
        pw: 0.04,
      });
    sub(m, 'yuzgec', 0.021, () =>
      mir((s, n) => {
        const p = [s * k.a * 0.85, y - k.b * 0.4, k.c * 0.1];
        m.chain('wing' + n, [p, add(p, [s * 0.09 * q, -0.05 * q, -0.03 * q]), add(p, [s * 0.16 * q, -0.1 * q, -0.1 * q])], [0.04 * q, 0.062 * q, 0.026 * q], K, {
          flat: [[s * -0.35, 1, 0], 0.34],
          k: 0.04,
        });
      }),
    );
    govde(m);
    const R = seed(12);
    for (let i = 0; i < 26; i++) {
      const a = (R() - 0.5) * 3.4,
        z = (R() - 0.62) * 0.55 * q;
      m.paint('ball', [[S(a) * k.a, y + C(a) * k.b, z], (0.012 + R() * 0.022) * q], '#6a86b4', { soft: 0.006 });
    }
    sub(m, 'boynuz', 0.016, () => {
      const a = P(k.h, 0, 0.36, 0.86),
        d = v.norm([0, 0.3, 1]),
        n = 26,
        L = 0.62 * q;
      for (let i = 0; i < n; i++) {
        const t = i / n,
          r = (0.036 * (1 - t) + 0.006) * q,
          f = u => {
            const g = u * 30;
            return add(add(a, mul(d, u * L)), [S(g) * r * 0.42, C(g) * r * 0.42, 0]);
          };
        m.cap('head', f(t), f((i + 1) / n), r, r * 0.95, i % 4 < 2 ? '#fff6dc' : '#e8c88a', { gl: 0.7, k: 0.004, cs: 0.006 });
      }
      m.ball('head', add(a, mul(d, L * 1.02)), 0.022 * q, '#8ff0ff', { em: 1, k: 0 });
      for (let i = 0; i < 5; i++)
        kristal(
          m,
          'hips',
          [(i % 2 ? 0.03 : -0.03) * q, y + k.b * 0.85, (0.05 - i * 0.075) * q],
          [i % 2 ? 0.4 : -0.4, 1, -0.5],
          (0.13 - Math.abs(i - 1.5) * 0.015) * q,
          0.024 * q,
          '#c4f0ff',
          {},
        );
    });
    govde(m);
    yuz(m, k.h, { ...W, ex: 0.66, ey: -0.04, es: 0.44, my: -0.36, mw: 0.42, ir: '#4a7fe0', lid: K, goz: 'lady', cy: -0.36 });
  },
);

Y(
  'dolunaz',
  'Dolunaz',
  'Denizin Ayı',
  'isik su',
  'can',
  { r: 0.4, hab: su },
  'Yan yatıp güneşlenirken denizciler onu suya düşmüş dolunay sanır. Acelesi hiç yoktur, zaten med ile cezir onu taşır.',
  m => {
    const q = 1.35,
      y = 0.68,
      K = '#e8e4d0',
      B = '#fffbe8',
      F = '#8fa8d8';
    m.cur.cell = 0.027 * q * 0.92;
    m.bone('hips', 'root', [0, y, 0])
      .bone('chest', 'hips', [0, y, 0.06 * q])
      .bone('head', 'chest', [0, y, 0.12 * q])
      .bone('tail1', 'hips', [0, y, -0.24 * q])
      .bone('tail2', 'tail1', [0, y, -0.32 * q]);
    m.ball('hips', [0, y, 0], [0.115 * q, 0.285 * q, 0.29 * q], K, { k: 0.05, em: 0.16 }).ball('head', [0, y - 0.01 * q, 0.2 * q], [0.1 * q, 0.13 * q, 0.13 * q], K, {
      k: 0.1,
      em: 0.16,
    });
    m.tint((x, Yy, z) => (Math.hypot(Yy - y + 0.03 * q, z - 0.05 * q) < 0.18 * q ? [...hex(B), 0.55] : null));
    for (const [a, b, r] of [
      [0.1, -0.1, 0.055],
      [0.16, 0.04, 0.035],
      [-0.1, -0.13, 0.045],
      [0.02, -0.2, 0.03],
      [-0.17, 0.02, 0.032],
      [0.05, 0.02, 0.026],
      [-0.03, -0.05, 0.022],
    ])
      mir(s =>
        m.paint(
          'ball',
          [
            [s * 0.1 * q, y + a * q, b * q],
            [0.06 * q, r * q, r * q],
          ],
          '#c4bfa8',
          { soft: 0.008 },
        ),
      );
    const U = [1, 0, 0];
    sub(m, 'yuzgec', 0.02, () => {
      for (const s of [1, -1]) {
        m.bone(s > 0 ? 'earL' : 'earR', 'hips', [0, y + s * 0.24 * q, -0.14 * q]);
        const b = s > 0 ? 'earL' : 'earR';
        for (let i = 0; i < 4; i++)
          petal(m, b, [0, y + s * 0.235 * q, (-0.09 - i * 0.032) * q], [0, s, -0.28 - i * 0.12], (0.4 - i * 0.055) * q, 0.12 * q, 0.2, F, {
            up: U,
            cf: t => (t > 0.7 ? '#ffe9a0' : F),
            tip: 1.1,
            k: 0.02,
          });
      }
      // dalgalı arka etek
      for (let i = 0; i < 9; i++) {
        const a = ((i - 4) / 4) * 0.98;
        petal(m, i % 2 ? 'tail1' : 'tail2', [0, y + S(a) * 0.255 * q, -C(a) * 0.25 * q], [0, S(a) * 0.75, -1], 0.13 * q, 0.085 * q, 0.22, F, {
          up: U,
          cf: t => (t > 0.55 ? '#ffe9a0' : F),
          k: 0.02,
        });
      }
      mir((s, n) => {
        const p = [s * 0.105 * q, y - 0.02 * q, 0.06 * q];
        m.bone('wing' + n, 'chest', p);
        petal(m, 'wing' + n, p, [s * 0.9, 0.25, -0.55], 0.16 * q, 0.13 * q, 0.2, F, { cf: t => (t > 0.65 ? '#ffe9a0' : F) });
      });
      for (let i = 0; i < 3; i++) yildiz(m, 'hips', [0.02 * (i - 1), y + (0.36 + (i % 2) * 0.06) * q, (0.2 - i * 0.09) * q], 0.035 * q, '#ffe9a0', { em: 1 });
    });
    govde(m);
    const h = { p: [0, y - 0.005 * q, 0.2 * q], r: [0.108 * q, 0.135 * q, 0.135 * q], b: 'head' };
    mir((s, n) => {
      m.decal('eye' + n, 'head', [s * 0.095 * q, y + 0.05 * q, 0.2 * q], [s * 0.95, 0.05, 0.42], 0.11 * q, 0.13 * q);
      m.decal('cheek', 'head', [s * 0.092 * q, y - 0.045 * q, 0.2 * q], [s * 0.9, -0.1, 0.4], 0.065 * q, 0.045 * q);
    });
    m.decal('mouth', 'head', P(h, 0, -0.1), [0, 0, 1], 0.09 * q, 0.065 * q);
    m.meta = { plan: 'fish', iris: '#7a6ad8', lid: K, eye: 'sleepy', mouth: 'o' };
  },
);

Y(
  'sisecik',
  'Şişecik',
  'Mektup Taşıyan',
  'su isik',
  'denge',
  { r: 0.55, hab: su },
  'Denize atılmış bir şişede doğdu, içindeki mektubu okumadan sahibini arıyor. Mantar şapkasını çıkarıp herkese adını sorar.',
  m => {
    const y = 0.46,
      Q = 1.15,
      G = '#8fe0d8',
      G2 = '#d8fff4',
      K = '#ff9a7a';
    m.cur.cell = 0.024;
    m.bone('hips', 'root', [0, y, -0.1])
      .bone('chest', 'hips', [0, y, 0.02])
      .bone('head', 'chest', [0, y, 0.1])
      .bone('tail1', 'hips', [0, y, -0.36])
      .bone('tail2', 'tail1', [0, y, -0.46]);
    // cam şişe: geniş gövde, dar boyun, dudak
    m.part('sise', { cell: 0.025 });
    const z = a => a * Q;
    for (const [z0, z1, r0, r1] of [
      [-0.36, -0.12, 0.155, 0.175],
      [-0.12, -0.02, 0.175, 0.15],
      [-0.02, 0.06, 0.15, 0.125],
    ])
      m.cap('hips', [0, y, z(z0)], [0, y, z(z1)], r0 * Q, r1 * Q, G, { k: 0.02, gl: 1, em: 0.12 });
    m.torus('chest', [0, y, z(0.105)], 0.135 * Q, 0.026 * Q, G2, { rot: [90, 0, 0], gl: 1, em: 0.15, k: 0.02 });
    m.tint((x, Yy, zz) => {
      const a = Math.atan2(x, Yy - y);
      return Math.abs(a - 0.55) < 0.12 && zz < 0.02 && zz > z(-0.4)
        ? [1, 1, 1, 0.85, 0.5]
        : Math.abs(a + 0.5) < 0.05 && zz < -0.05 && zz > z(-0.3)
          ? [1, 1, 1, 0.7, 0.4]
          : null;
    }, 'sise');
    // şişenin içinden görünen mektup: yan yüzde kâğıt rulo
    sub(m, 'mektup', 0.016, () => {
      mir(s => {
        m.box('hips', [s * 0.176 * Q, y - 0.02, z(-0.2)], [0.012, 0.062, 0.1], 0.008, '#fff4d8', { k: 0, rot: [s * -8, 0, 0] });
        for (let i = 0; i < 3; i++)
          m.box('hips', [s * 0.19 * Q, y + 0.015 - i * 0.026, z(-0.2)], [0.005, 0.004, 0.07 - (i === 2 ? 0.025 : 0)], 0.003, '#8a7a9a', { k: 0, rot: [s * -8, 0, 0] });
        m.ball('hips', [s * 0.192 * Q, y - 0.058, z(-0.27)], [0.012, 0.017, 0.017], '#e2503f', { k: 0, gl: 1 });
      });
      // deniz yıldızı, midye
      m.ball('hips', [0.03, y + 0.18 * Q, z(-0.3)], [0.05, 0.028, 0.045], '#e8dcd0', { k: 0.004 });
      for (let i = 0; i < 5; i++)
        m.cap(
          'hips',
          [-0.06, y + 0.165 * Q, z(-0.17)],
          [-0.06 + S(i * 1.257) * 0.06, y + 0.165 * Q - Math.abs(S(i * 1.257)) * 0.012, z(-0.17) + C(i * 1.257) * 0.06],
          0.02,
          0.008,
          '#ff8a5a',
          { k: 0.01 },
        );
    });
    govde(m);
    const h = { p: [0, y + 0.015, z(0.2)], r: [0.165 * Q, 0.155 * Q, 0.15 * Q], b: 'head' };
    m.ball('head', h.p, h.r, K, { k: 0.03 }).cap('chest', [0, y, 0.02], h.p, 0.11, 0.12, K, { k: 0.03 });
    m.paint('ball', [P(h, 0, -0.55, 0.5), [0.14, 0.09, 0.14]], '#fff0dc', { soft: 0.02 });
    sub(m, 'yuzgec', 0.018, () => {
      mir((s, n) => {
        const p = [s * 0.15 * Q, y - 0.03, z(0.17)];
        m.bone('wing' + n, 'head', p);
        for (let i = 0; i < 3; i++) petal(m, 'wing' + n, p, [s, 0.35 - i * 0.4, -0.3], 0.17, 0.085, 0.25, '#ffc05a', { cf: t => (t > 0.6 ? '#fff0b8' : '#ffc05a') });
      });
      for (let i = -1; i < 2; i++)
        petal(m, 'tail2', [0, y, z(-0.44)], [0, i * 0.6, -1], 0.2, 0.12, 0.2, '#ffc05a', { up: [1, 0, 0], cf: t => (t > 0.6 ? '#fff0b8' : '#ffc05a') });
      m.cap('tail1', [0, y, z(-0.38)], [0, y, z(-0.46)], 0.05, 0.036, K, { k: 0.01 });
    });
    // mantar şapka
    sub(m, 'tipa', 0.018, () => {
      const p = P(h, 0, 0.9, -0.05);
      koni(m, 'head', add(p, [-0.004, -0.03, 0]), add(p, [0.03, 0.12, -0.03]), 0.074, 0.096, '#d8a870', { yum: 0.014 });
      koni(m, 'head', add(p, [-0.004, -0.02, 0]), add(p, [0.004, 0.022, -0.006]), 0.084, 0.088, '#e2503f');
      for (const [a, b] of [
        [0.05, 0.055],
        [-0.03, 0.09],
        [0.075, 0.1],
        [0.01, 0.06],
      ])
        m.ball('head', add(p, [a + 0.01, b, 0.066 - Math.abs(a) * 0.25]), 0.014, '#9a6a3e', { k: 0 });
    });
    govde(m);
    yuz(m, h, { ...W, ex: 0.48, ey: 0.06, es: 0.58, my: -0.42, mw: 0.4, ir: '#2f7fb8', lid: K, cx: 0.66 });
  },
);

// ================= DERİN ŞEHİR =================
const TUF = '#d8c0a0',
  TUF2 = '#b89a78';
const degirmen = (m, st) => {
  const q = st ? 1.5 : 1,
    R = 0.3 * q,
    y = (st ? 0.62 : 0.4) * q,
    D = 0.1 * q,
    K = [TUF, '#c0a484'][st];
  m.cur.cell = 0.026 * Math.max(1, q * 0.9);
  m.bone('hips', 'root', [0, y - R * 0.6, 0])
    .bone('chest', 'hips', [0, y, 0])
    .bone('head', 'chest', [0, y, 0]);
  // değirmen taşı: yüzü öne bakan yassı silindir
  sub(m, 'tas', 0.026 * Math.max(1, q * 0.86), () => {
    m._add(
      'head',
      (x, Yy, z) => {
        const r = Math.hypot(x, Yy - y),
          a = r - R,
          b = Math.abs(z) - D,
          e = 0.03 * q;
        return Math.min(Math.max(a + e, b + e), 0) + Math.hypot(Math.max(a + e, 0), Math.max(b + e, 0)) - e;
      },
      [0, y, 0],
      Math.hypot(R, D),
      K,
      { k: 0.01 },
    );
    m._add('head', (x, Yy, z) => Math.max(Math.hypot(x, Yy - y + 0.115 * q) - 0.052 * q, Math.abs(z) - D * 2), [0, y - 0.115 * q, 0], D * 2.1, '#5a4636', {
      neg: 1,
      k: 0.02,
    });
    for (let i = 0; i < 12; i++) {
      const a = ((i + 0.5) / 12) * T2;
      for (const z of [D, -D])
        m.cap('head', [S(a) * R * 0.8, y + C(a) * R * 0.8, z], [S(a + 0.12) * R * 1.02, y + C(a + 0.12) * R * 1.02, z], 0.016 * q, 0.024 * q, TUF2, { neg: 1, k: 0.012 });
    }
  });
  // ışınsal oyuklar ve kenar şeridi
  m.tint((x, Yy, z, c, n) => {
    const r = Math.hypot(x, Yy - y) / q,
      a = Math.atan2(x, Yy - y);
    if (Math.abs(n[2]) > 0.6) {
      if (r > 0.245 && r < 0.262) return [...hex(TUF2), 1];
      const w = Math.abs((((((a / T2) * 14) % 1) + 1) % 1) - 0.5);
      return r > 0.262 && w > 0.42 ? [...hex(TUF2), 1] : null;
    }
    return S(a * 26) * S(z * 40) > 0.6 ? [...hex(TUF2), 0.6] : null;
  }, 'tas');
  sub(m, 'yosun', 0.02, () => {
    const L = st
      ? [
          [-0.55, 1],
          [-0.75, 0.9],
          [0.3, 0.8],
          [0.12, 0.7],
        ]
      : [
          [-0.5, 1],
          [-0.72, 0.8],
          [-0.28, 0.7],
        ];
    for (const [a, k] of L)
      m.ball('head', [S(a) * R * 0.98, y + C(a) * R * 0.98, 0.02], [0.075 * q * k, 0.035 * q * k, 0.09 * q * k], '#8fb86a', { rot: [0, 0, -a * 57], k: 0.01 });
    if (!st) petal(m, 'head', [S(-0.5) * R, y + C(-0.5) * R, 0.02], [-0.3, 1, 0.2], 0.12, 0.07, 0.25, '#b8d86a', { tip: 1 });
  });
  const lx = (st ? 0.17 : 0.13) * q,
    ly = y - R * 0.86;
  mir((s, n) => {
    m.bone('leg' + n, 'hips', [s * lx, ly, 0]).bone('leg' + n + '2', 'leg' + n, [s * lx, ly * 0.5, 0]);
    const lr = (st ? 0.085 : 0.055) * q;
    m.cap('leg' + n, [s * lx * 0.9, ly + 0.05 * q, 0], [s * lx, lr, 0], lr, lr * 0.95, TUF2, { k: 0.02 }).ball(
      'leg' + n + '2',
      [s * lx * 1.05, lr * 0.8, 0.03 * q],
      [lr * 1.35, lr * 0.85, lr * 1.6],
      TUF2,
      { k: 0.02 },
    );
    const a = [s * R * 0.98, y - 0.02 * q, 0],
      e = [s * (R + 0.09 * q), y - 0.13 * q, 0.04 * q],
      f = [s * (R + 0.1 * q), y - 0.25 * q, 0.1 * q],
      ar = (st ? 0.075 : 0.042) * q;
    m.bone('arm' + n, 'head', a).bone('arm' + n + '2', 'arm' + n, e);
    m.cap('arm' + n, add(a, [-s * 0.03, 0, 0]), e, ar, ar * 0.9, TUF2, { k: 0.02 })
      .cap('arm' + n + '2', e, f, ar * 0.9, ar, TUF2, { k: 0.02 })
      .ball('arm' + n + '2', f, ar * 1.35, K, { k: 0.02 });
    if (st) {
      sub(m, 'mesale', 0.02, () => {
        const p = [s * R * 0.72, y + R * 0.72, 0];
        m.cap('head', p, add(p, [s * 0.05, 0.1, 0]), 0.045, 0.07, '#8a6a4a', { k: 0.01 });
        for (const [dx, L, c] of [
          [0, 0.24, '#ffd76a'],
          [0.05, 0.17, '#ff8a3d'],
          [-0.05, 0.17, '#ff8a3d'],
        ])
          spike(m, 'head', add(p, [s * 0.05 + dx, 0.12, 0]), [dx * 3, 1, -0.1], L, 0.055, c, { em: 1, k: 0.02 });
        kaya(m, 'arm' + n, [s * (R + 0.02), y + 0.05, 0], [0.12, 0.1, 0.12], TUF, { rot: [10, 30, s * 18] });
      });
    }
  });
  if (st) {
    m.meta.glow = '#ffb03d';
    // oyma güneş rozeti
    sub(m, 'rozet', 0.018, () => {
      m.torus('head', [0, y + 0.0, D], 0.262 * q, 0.014 * q, '#e8b64a', { rot: [90, 0, 0], gl: 0.8, k: 0 });
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * T2 + 0.31;
        m.ball('head', [S(a) * 0.262 * q, y + C(a) * 0.262 * q, D + 0.01], 0.022 * q, i % 2 ? '#e2774c' : '#5fc0b8', { gl: 1, em: 0.25, k: 0 });
      }
    });
  }
  govde(m);
  const h = { p: [0, y, 0], r: [R, R, D * 1.0], b: 'head' };
  mir((s, n) => {
    m.decal('eye' + n, 'head', [s * 0.105 * q, y + 0.055 * q, D], [0, 0, 1], 0.135 * q, 0.165 * q, { roll: st ? s * -6 : 0 });
    m.decal('cheek', 'head', [s * 0.185 * q, y - 0.055 * q, D], [0, 0, 1], 0.085 * q, 0.06 * q);
  });
  void h;
  m.meta = { ...m.meta, plan: 'biped', iris: ['#c9702e', '#ffb03d'][st], lid: K, eye: st ? 'fierce' : 'round', heavy: 1 };
};
Y(
  'tekercik',
  'Tekercik',
  'Yuvarlanan Kapı',
  'tas',
  'dayanikli',
  { ev: [57, 'devrantas'], hab: 'derin' },
  'Kapı olmak için doğdu ama hep yanlış deliği kapatır. Yokuş aşağı inerken "Kapı geliyor!" diye bağırır.',
  m => degirmen(m, 0),
);
Y(
  'devrantas',
  'Devrantaş',
  'Sekiz Katın Kilidi',
  'tas koz',
  'dayanikli',
  { hab: 'derin' },
  'Yeraltı şehrinin kapısını bin yıl boyunca içeriden tuttu. Artık kilitlemekten çok, yolunu bulana yol açmayı sever.',
  m => degirmen(m, 1),
);

const kuyu = (m, st) => {
  const q = st ? 1.35 : 1,
    SU = ['#6fc4e8', '#4a9fd8'][st],
    R = 0.24 * q,
    H = 0.27 * q;
  m.cur.cell = 0.026 * Math.max(1, q * 0.9);
  m.bone('hips', 'root', [0, 0.1 * q, 0])
    .bone('chest', 'hips', [0, 0.2 * q, 0])
    .bone('neck', 'chest', [0, H, 0])
    .bone('head', 'neck', [0, H + 0.08 * q, 0]);
  for (const [K, z] of [
    ['F', 0.1],
    ['B', -0.1],
  ])
    mir((s, n) => m.bone('leg' + K + n, 'hips', [s * 0.12 * q, 0.06 * q, z * q]));
  // taş bilezik
  sub(m, 'bilezik', 0.026 * Math.max(1, q * 0.9), () => {
    m._add(
      'hips',
      (x, Yy, z) => {
        const r = Math.hypot(x, z),
          a = Math.abs(r - R) - 0.045 * q,
          b = Math.abs(Yy - H * 0.5) - H * 0.5,
          e = 0.018 * q;
        return Math.min(Math.max(a + e, b + e), 0) + Math.hypot(Math.max(a + e, 0), Math.max(b + e, 0)) - e;
      },
      [0, H * 0.5, 0],
      Math.hypot(R + 0.045 * q, H * 0.5) + 0.01,
      TUF,
      { k: 0.01 },
    );
    m.torus('hips', [0, H, 0], R, 0.052 * q, '#e8d8bc', { k: 0.01, sy: 0.8 });
  });
  m.tint((x, Yy, z) => {
    const r = Math.floor((Yy / H) * 3.4),
      a = Math.atan2(x, z) / T2,
      t = (((a * 11 + (r % 2) * 0.5) % 1) + 1) % 1,
      f = ((((Yy / H) * 3.4) % 1) + 1) % 1;
    return Yy < H * 0.86 && (t < 0.09 || f < 0.13)
      ? [...hex('#8f7558'), 1]
      : (r * 7 + Math.floor(a * 11 + 11 + (r % 2) * 0.5) * 5) % 4 === 0 && Yy < H * 0.86
        ? [...hex('#c4a884'), 0.9]
        : null;
  }, 'bilezik');
  // su ve su ruhu
  sub(m, 'su', 0.022, () => m.ball('hips', [0, H * 0.8, 0], [R * 0.94, 0.03 * q, R * 0.94], '#2f6fb0', { gl: 1, em: 0.25, k: 0 }));
  const h = { p: [0, H + (st ? 0.24 : 0.17) * q, 0.03 * q], r: [0.185 * q, 0.165 * q, 0.17 * q], b: 'head' };
  m.cap('neck', [0, H * 0.75, 0], [0, h.p[1] - 0.06 * q, 0.01], 0.15 * q, 0.12 * q, SU, { k: 0.06, em: 0.12, gl: 0.7 }).ball('head', h.p, h.r, SU, {
    k: 0.06,
    em: 0.12,
    gl: 0.7,
  });
  mir((s, n) => {
    const a = [s * 0.15 * q, H + 0.03 * q, 0.1 * q],
      e = [s * R * 0.86, H + 0.055 * q, 0.13 * q];
    m.bone('arm' + n, 'chest', a).bone('arm' + n + '2', 'arm' + n, e);
    m.cap('arm' + n, [s * 0.1 * q, H + 0.02 * q, 0.06 * q], a, 0.045 * q, 0.042 * q, SU, { k: 0.03, em: 0.12 })
      .cap('arm' + n + '2', a, e, 0.042 * q, 0.044 * q, SU, { k: 0.02, em: 0.12 })
      .ball('arm' + n + '2', add(e, [s * 0.02, -0.01, 0.03]), 0.05 * q, SU, { k: 0.02, em: 0.12 });
  });
  const T = '#a8703f';
  if (!st) {
    // başında ters kova
    sub(m, 'kova', 0.0185, () => {
      const p = P(h, 0, 0.42, -0.02),
        U = v.norm([0.1, 1, -0.08]),
        e = t => add(p, mul(U, t));
      koni(m, 'head', e(0), e(0.19), 0.187, 0.142, T);
      for (const [t, r] of [
        [0.022, 0.189],
        [0.135, 0.162],
      ])
        koni(m, 'head', e(t - 0.014), e(t + 0.014), r + 0.003, r - 0.002, '#aab4bc', { gl: 1 });
      m.torus('head', e(0.2), 0.085, 0.017, '#aab4bc', { rot: [96, 28, 0], gl: 1, k: 0 });
    });
    m.tint((x, Yy, z, c) => (c[0] > c[2] * 1.4 && Math.abs(S(Math.atan2(x, z) * 6)) < 0.16 ? [...hex('#7a4f2c'), 0.9] : null), 'kova');
  } else {
    // çatı, çıkrık, sarkan kova
    sub(m, 'cati', 0.021, () => {
      mir(s => m.cap('hips', [s * R * 1.02, H * 0.6, -0.02], [s * R * 1.02, H + 0.62 * q, -0.02], 0.028 * q, 0.026 * q, T, { k: 0.004 }));
      const Yt = H + 0.66 * q;
      for (const s of [1, -1]) m.box('hips', [s * 0.17 * q, Yt - 0.0 * q, -0.02], [0.215 * q, 0.018 * q, 0.24 * q], 0.012, '#c0583f', { k: 0, rot: [0, 0, s * -34] });
      m.cap('hips', [0, Yt + 0.118 * q, -0.26 * q], [0, Yt + 0.118 * q, 0.22 * q], 0.022 * q, 0.022 * q, '#8f3f30', { k: 0.004 });
      m.cap('hips', [-R * 1.2, H + 0.5 * q, -0.02], [R * 1.25, H + 0.5 * q, -0.02], 0.02 * q, 0.02 * q, '#7a4f2c', { k: 0 })
        .cap('hips', [R * 1.25, H + 0.5 * q, -0.02], [R * 1.25, H + 0.4 * q, 0.05], 0.015 * q, 0.015 * q, '#7a4f2c', { k: 0 })
        .ball('hips', [R * 1.3, H + 0.39 * q, 0.05], 0.028 * q, '#c9854a', { k: 0 });
      m.bone('lamp', 'hips', [-R * 1.35, H + 0.5 * q, 0.0]);
      const u = [-R * 1.38, H + 0.16 * q, 0.0];
      m.cap('lamp', [-R * 1.2, H + 0.5 * q, -0.02], add(u, [0, 0.03 * q, 0]), 0.014, 0.014, '#f0dcb0', { k: 0 });
      koni(m, 'lamp', add(u, [0, -0.07 * q, 0]), add(u, [0, 0.05 * q, 0]), 0.055 * q, 0.075 * q, T);
      koni(m, 'lamp', add(u, [0, -0.005 * q, 0]), add(u, [0, 0.022 * q, 0]), 0.071 * q, 0.075 * q, '#aab4bc', { gl: 1 });
    });
    m.tint((x, Yy, z) => (Yy > H + 0.5 * q && S(z * 60) > 0.86 ? [...hex('#8f3f30'), 0.9] : null), 'cati');
    // sudan sakal, bıyık, kaş
    sub(m, 'sakal', 0.021, () => {
      for (let i = 0; i < 7; i++)
        petal(
          m,
          'head',
          P(h, (i - 3) * 0.2, -0.46, 0.84),
          [(i - 3) * 0.16, -1, 0.42],
          (0.26 - Math.abs(i - 3) * 0.035) * q,
          0.085 * q,
          0.4,
          i % 2 ? '#d8f4ff' : '#ffffff',
          { up: [0, 0, 1], tip: 1, k: 0.012, em: 0.15 },
        );
      mir(s =>
        m
          .chain('head', [P(h, s * 0.08, -0.26, 1.0), P(h, s * 0.4, -0.34, 1.0), P(h, s * 0.72, -0.12, 0.86)], [0.028 * q, 0.03 * q, 0.008], '#ffffff', {
            k: 0.02,
            em: 0.15,
          })
          .cap('head', P(h, s * 0.2, 0.42, 0.95), P(h, s * 0.62, 0.5, 0.78), 0.022 * q, 0.014 * q, '#ffffff', { k: 0.01 }),
      );
    });
    mantar(m, 'hips', [R * 0.72, H * 0.2, R * 0.8], [0.6, 0.6, 0.7], 0.1, 0.055, '#7fe0d0', { em: 0.7, b: '#ffffff' });
  }
  govde(m);
  yuz(m, h, {
    plan: 'hop',
    ex: 0.42,
    ey: st ? 0.02 : -0.08,
    es: st ? 0.44 : 0.56,
    my: -0.52,
    mw: 0.34,
    mouth: st ? false : undefined,
    ir: ['#2f5fb0', '#ffd76a'][st],
    goz: st ? 'sleepy' : 'round',
    lid: SU,
    ag: 'o',
    cheek: 1,
    cy: -0.42,
  });
};
Y(
  'kuyucuk',
  'Kuyucuk',
  'Kovadaki Bakış',
  'su golge',
  'can',
  { ev: [56, 'kuyudede'], hab: 'derin' },
  'Kuyunun dibinden gökyüzünü bir para kadar görür, onu ay sanıp dilek tutar. Seslenirsen sana kendi sesinle cevap verir.',
  m => kuyu(m, 0),
);
Y(
  'kuyudede',
  'Kuyudede',
  'Dipsiz Sohbet',
  'su golge',
  'can',
  { hab: 'derin' },
  'İçine atılan her sırrı saklar, hiçbirini satmaz. Susayan yolcuya önce su, sonra uzun bir hikâye ikram eder.',
  m => kuyu(m, 1),
);

const mumya = (m, st) => {
  const q = st ? 1.42 : 1,
    MUM = '#fff0c8',
    SARGI = ['#f0e4d0', '#e4d4b4'][st],
    G = '#f0c45a',
    y0 = 0.12 * q;
  tek(m, { q, y0: 0.12, ayak: SARGI, kol: SARGI, kx: 0.17, ky: st ? 0.42 : 0.34, kL: st ? 0.24 : 0.17, lx: 0.085, lr: 0.05, kr: 0.042, kyuk: st, elc: SARGI });
  const top = (st ? 0.72 : 0.56) * q,
    h = { p: [0, (st ? 0.54 : 0.41) * q, 0], r: [0.172 * q, 0.15 * q, 0.168 * q], b: 'head' };
  torna(
    m,
    'head',
    st
      ? [
          [0.21 * q, 0.13 * q],
          [0.18 * q, 0.3 * q],
          [0.165 * q, 0.62 * q],
        ]
      : [
          [0.175 * q, 0.14 * q],
          [0.168 * q, 0.3 * q],
          [0.16 * q, 0.47 * q],
        ],
    MUM,
    { k: 0.03 },
  );
  void y0;
  // erimiş mum akıntıları
  sub(m, 'akinti', 0.02, () => {
    const R = seed(4);
    m.torus('head', [0, top - 0.02 * q, 0], 0.125 * q, 0.04 * q, '#fffaf0', { k: 0.02 });
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * T2 + 0.35,
        L = (0.07 + R() * 0.13) * q * (C(a) > 0.55 ? 0.45 : 1);
      m.cap('head', [S(a) * 0.15 * q, top - 0.02 * q, C(a) * 0.15 * q], [S(a) * 0.172 * q, top - 0.03 * q - L, C(a) * 0.172 * q], 0.026 * q, 0.034 * q, '#fffaf0', {
        k: 0.02,
      });
    }
  });
  // sargılar: eğik şeritler
  sub(m, 'sargi', 0.021, () => {
    const L = st
      ? [
          [0.17, 8, 0.21],
          [0.245, -10, 0.2],
          [0.32, 7, 0.186],
          [0.4, -8, 0.18],
        ]
      : [
          [0.17, 9, 0.18],
          [0.235, -11, 0.177],
          [0.3, 7, 0.172],
        ];
    for (const [Yy, a, r] of L) m.torus('head', [0, Yy * q, 0], r * q, 0.021 * q, SARGI, { rot: [a * 0.6, 0, a], sy: 1.7, k: 0.004 });
    // alında bir tur ve uçuşan uç
    m.torus('head', [0, h.p[1] + 0.105 * q, 0], 0.166 * q, 0.02 * q, SARGI, { rot: [-7, 0, 12], sy: 1.6, k: 0.004 });
    m.bone('tail1', 'hips', [-0.1 * q, 0.3 * q, -0.15 * q]).bone('tail2', 'tail1', [-0.14 * q, 0.26 * q, -0.32 * q]);
    m.chain(
      ['tail1', 'tail2', 'tail2'],
      [
        [-0.08 * q, 0.3 * q, -0.14 * q],
        [-0.14 * q, 0.28 * q, -0.3 * q],
        [-0.1 * q, 0.35 * q, -0.42 * q],
        [-0.16 * q, 0.33 * q, -0.52 * q],
      ],
      [0.036 * q, 0.036 * q, 0.034 * q, 0.028 * q],
      SARGI,
      { k: 0.01, flat: [[0, 1, 0.3], 0.7] },
    );
  });
  const alev = (b, p, k) =>
    sub(m, 'alev', 0.018, () => {
      m.cap(b, p, add(p, [0, 0.05 * k, 0]), 0.012, 0.01, '#4a3a38', { k: 0 });
      const e = add(p, [0, 0.045 * k, 0]);
      m.ball(b, add(e, [0, 0.055 * k, 0]), [0.055 * k, 0.065 * k, 0.055 * k], '#ffcf5a', { em: 1, k: 0.02 })
        .cap(b, add(e, [0, 0.07 * k, 0]), add(e, [0.012 * k, 0.2 * k, -0.02 * k]), 0.045 * k, 0.004, '#ff9a3d', { em: 1, k: 0.03 })
        .ball(b, add(e, [0, 0.045 * k, 0.025 * k]), 0.032 * k, '#fff6c8', { em: 1, k: 0.01 });
    });
  m.bone('puff', 'head', [0, top, 0]);
  alev('head', [0, top, 0], q * 1.05);
  if (st) {
    mir((s, n) => {
      const f = [s * (0.17 + 0.24 * 0.92) * q, (0.42 - 0.24 * 0.35 + 0.24 * 0.7) * q, (0.02 + 0.24 * 0.5) * q];
      sub(m, 'elmum', 0.019, () =>
        m
          .cap('arm' + n + '2', f, add(f, [0, 0.13 * q, 0]), 0.036 * q, 0.034 * q, MUM, { k: 0 })
          .torus('arm' + n + '2', add(f, [0, 0.02 * q, 0]), 0.045 * q, 0.015 * q, G, { gl: 1, k: 0 })
          .torus('arm' + n + '2', add(f, [0, 0.13 * q, 0]), 0.026 * q, 0.014 * q, '#fffaf0', { k: 0.006 }),
      );
      alev('arm' + n + '2', add(f, [0, 0.13 * q, 0]), q * 0.78);
    });
    sub(m, 'gerdan', 0.018, () => {
      for (let j = 0; j < 2; j++)
        for (let i = 0; i < 9; i++) {
          const a = (i - 4) * 0.3;
          m.ball(
            'head',
            [S(a) * (0.182 + j * 0.012) * q, (0.375 - j * 0.04 - C(a) * 0.012) * q, C(a) * (0.182 + j * 0.012) * q],
            0.0215 * q,
            j ? ['#3fb8b0', '#e2574c'][i % 2] : G,
            { gl: 1, k: 0 },
          );
        }
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * T2;
        m.ball('head', [S(a) * 0.225 * q, 0.1 * q, C(a) * 0.225 * q], [0.055 * q, 0.05 * q, 0.055 * q], '#fffaf0', { k: 0.03 });
      }
    });
  }
  govde(m);
  yuz(m, h, {
    plan: 'biped',
    ex: 0.42,
    ey: 0.02,
    es: 0.5,
    my: -0.44,
    mw: 0.36,
    ag: st ? 'cat' : 'o',
    ir: ['#c9702e', '#ff9a3d'][st],
    goz: st ? 'smug' : 'round',
    lid: MUM,
    isil: '#ffcf5a',
    cx: 0.7,
    cy: -0.36,
  });
};
Y(
  'mumyacik',
  'Mumyacık',
  'Sargılı Mum',
  'isik golge',
  'denge',
  { ev: [56, 'mumyabey'], hab: 'derin' },
  'Karanlıktan korktuğu için kendini yakmış, sonra da üşümesin diye sarılmış. Hapşırınca bir an her yer kararır, hemen özür diler.',
  m => mumya(m, 0),
);
Y(
  'mumyabey',
  'Mumyabey',
  'Üç Alevli Rehber',
  'isik golge',
  'buyucu',
  { hab: 'derin' },
  'Dehlizlerde kaybolanın önüne düşer, hiç konuşmadan yolu gösterir. Eridikçe kısalır ama anlattığı hikâyeler uzar.',
  m => mumya(m, 1),
);

const tespih = (m, st) => {
  const q = st ? 1.75 : 1,
    K = [
      ['#7f9ab0', '#a8c0d0'],
      ['#2f9a9f', '#5fc8c0'],
    ][st],
    G = ['#f0d8a0', '#f0c45a'][st],
    n = st ? 8 : 7,
    L = 0.3 * q,
    R = 0.2 * q;
  m.cur.cell = 0.026 * Math.max(1, q * 0.85);
  m.bone('hips', 'root', [0, 0.16 * q, -0.06 * q])
    .bone('chest', 'hips', [0, 0.17 * q, 0.08 * q])
    .bone('head', 'chest', [0, 0.15 * q, 0.26 * q])
    .bone('tail1', 'hips', [0, 0.14 * q, -0.24 * q])
    .bone('tail2', 'tail1', [0, 0.1 * q, -0.38 * q]);
  // alt gövde
  m.cap('hips', [0, 0.12 * q, -0.24 * q], [0, 0.12 * q, 0.2 * q], 0.095 * q, 0.1 * q, '#f0e0cc', { k: 0.03 });
  // üst üste binen boncuk zırhlar
  sub(m, 'zirh', 0.024 * Math.max(1, q * 0.8), () => {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1),
        z = 0.2 * q - t * 0.47 * q,
        r = R * (0.84 + 0.22 * S(PI * (0.12 + t * 0.76))) * (t > 0.86 ? 0.82 : 1),
        b = t < 0.4 ? 'chest' : t > 0.8 ? 'tail1' : 'hips';
      m._add(
        b,
        (x, Yy, zz) => {
          const dx = x / 1.12,
            dy = (Yy - 0.115 * q) / (st ? 0.98 : 1.08),
            dz = (zz - z) / 0.5,
            d = Math.hypot(dx, dy, dz),
            k0 = (d - r) * 0.62;
          return Math.max(k0, 0.075 * q - Yy + Math.abs(x) * 0.05);
        },
        [0, 0.12 * q, z],
        r * 1.25,
        K[i % 2],
        { k: 0.006, cs: 0.006, gl: 0.7 },
      );
    }
  });
  m.tint((x, Yy, z) => {
    const u = ((0.2 * q - z) / (0.47 * q)) * (n - 1),
      f = Math.abs(u - Math.round(u) + 0.36);
    void f;
    return Yy < 0.105 * q ? [...hex(G), 1] : null;
  }, 'zirh');
  sub(m, 'boncuk', 0.019, () => {
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1),
        z = 0.19 * q - t * 0.47 * q,
        r = R * (0.84 + 0.22 * S(PI * (0.12 + t * 0.76))) * (t > 0.86 ? 0.82 : 1),
        b = t < 0.4 ? 'chest' : t > 0.8 ? 'tail1' : 'hips';
      if (st) mir(s => m.ball(b, [s * r * 0.98, 0.17 * q, z], 0.024 * q, i % 2 ? G : '#ff9a6a', { gl: 1, k: 0 }));
      else mir(s => m.ball(b, [s * r * 1.03, 0.19 * q, z], 0.024 * q, G, { gl: 1, k: 0 }));
    }
    // imame ve püskül kuyruk
    if (st) {
      const p = [0, 0.13 * q, -0.36 * q];
      m.cap('tail1', add(p, [0, 0, 0.05]), add(p, [0, 0.0, -0.1]), 0.045 * q, 0.02 * q, G, { gl: 1, k: 0 }).ball('tail2', add(p, [0, 0, -0.12]), 0.034 * q, '#ff9a6a', {
        gl: 1,
        k: 0,
      });
      for (let i = 0; i < 9; i++)
        m.cap('tail2', add(p, [0, 0, -0.14]), add(p, [S(i * 0.7) * 0.05, -0.1 - (i % 3) * 0.02, -0.26 - (i % 2) * 0.03]), 0.016, 0.013, i % 2 ? '#e2574c' : '#ff8a6a', {
          k: 0.004,
        });
    }
  });
  mir((s, nn) => {
    for (const [nm, z] of [
      ['legF', 0.15],
      ['legM', 0.0],
      ['legB', -0.15],
    ]) {
      const a = [s * 0.12 * q, 0.11 * q, z * q],
        kn = [s * 0.2 * q, 0.09 * q, z * q * 1.05],
        f = [s * 0.225 * q, 0.015, z * q * 1.12];
      m.bone(nm + nn, 'hips', a).bone(nm + nn + '2', nm + nn, kn);
      m.cap(nm + nn, a, kn, 0.036 * q, 0.03 * q, '#f0e0cc', { k: 0.02 }).cap(nm + nn + '2', kn, f, 0.03 * q, 0.024 * q, '#c9a88a', { k: 0.02 });
    }
  });
  const h = { p: [0, 0.165 * q, 0.29 * q], r: [0.155 * q, 0.135 * q, 0.125 * q], b: 'head' };
  m.ball('head', h.p, h.r, '#f0e0cc', { k: 0.04 });
  sub(m, 'duyarga', 0.018, () =>
    mir(s =>
      m
        .chain(
          'head',
          [P(h, s * 0.4, 0.8, 0.2), P(h, s * 0.62, 1.35, 0.35), P(h, s * 0.95, 1.75, 0.6)],
          [0.021 * Math.max(1, q * 0.75), 0.018 * Math.max(1, q * 0.75), 0.016 * Math.max(1, q * 0.75)],
          '#c9a88a',
          { k: 0.004 },
        )
        .ball('head', P(h, s * 0.98, 1.8, 0.64), 0.033 * Math.max(1, q * 0.75), G, { gl: 1, k: 0 }),
    ),
  );
  if (st) sub(m, 'alin', 0.018, () => m.ball('head', P(h, 0, 0.74, 0.72), [0.034 * q, 0.026 * q, 0.02 * q], '#ff9a6a', { gl: 1, em: 0.4, k: 0 }));
  govde(m);
  yuz(m, h, {
    plan: 'crab',
    ex: 0.44,
    ey: 0.0,
    es: 0.52,
    my: -0.46,
    mw: 0.36,
    ir: ['#4a7a8f', '#e07a2e'][st],
    goz: st ? 'sleepy' : 'round',
    lid: '#f0e0cc',
    cx: 0.72,
    cy: -0.36,
  });
};
Y(
  'tespicik',
  'Tespicik',
  'Tıkır Tıkır',
  'tas isik',
  'dayanikli',
  { ev: [58, 'tespihan'], hab: 'derin' },
  'Şaşırınca bir boncuk gibi yuvarlanır, durduğu yerde başı döner. Kardeşleriyle dizilince uzaktan tıkır tıkır sayı sayar gibi ses çıkarır.',
  m => tespih(m, 0),
);
Y(
  'tespihan',
  'Tespihan',
  'Sabır Kervanı',
  'tas isik',
  'dayanikli',
  { hab: 'derin' },
  'Derin yolların yolcu taşıyanıdır, sırtına oturan ağır ağır ama mutlaka varır. Acele edene bir boncuk verir, bitene kadar bekletir.',
  m => tespih(m, 1),
);

Y(
  'yankil',
  'Yankıl',
  'Üç Kere Söyleyen',
  'yel golge',
  'buyucu',
  { r: 0.35, hab: 'derin' },
  'Ne duysa üç kere söyler, sonuncusunu fısıldayarak. Yalnız kalınca kendine "Günaydın" der ve cevap gelince çok sevinir.',
  m => {
    const q = 1.2,
      y = 0.74,
      K = '#b8a8e8',
      B = '#f0e8ff',
      E = '#7ff0e0';
    m.cur.cell = 0.026;
    m.bone('hips', 'root', [0, y - 0.18, 0])
      .bone('chest', 'hips', [0, y - 0.08, 0])
      .bone('head', 'chest', [0, y, 0])
      .bone('tail1', 'hips', [0, y - 0.3, 0])
      .bone('tail2', 'tail1', [0, y - 0.44, -0.02]);
    const h = { p: [0, y, 0.02], r: [0.2 * q, 0.175 * q, 0.18 * q], b: 'head' };
    m.ball('head', h.p, h.r, K, { k: 0.05 });
    m.paint('ball', [P(h, 0, -0.35, 0.8), [0.15 * q, 0.1 * q, 0.1 * q]], B, { soft: 0.02 });
    // borazan kulaklar: iç içe halkalı huni
    mir((s, n) => {
      const b = P(h, s * 0.62, 0.62, -0.05),
        ax = v.norm([s * 0.78, 0.7, 0.42]),
        X = v.norm(v.cross([0, 1, 0], ax)),
        Z = v.cross(ax, X);
      m.bone('ear' + n, 'head', b);
      m.cap('ear' + n, add(b, mul(ax, -0.02)), add(b, mul(ax, 0.09)), 0.05 * q, 0.04 * q, K, { k: 0.03 });
      m.sheet(
        'ear' + n,
        29,
        9,
        (u, w) => {
          const a = u * T2,
            r = (0.035 + 0.21 * w ** 1.9) * q,
            L = (0.07 + 0.27 * w ** 0.8) * q;
          return add(add(b, mul(ax, L)), add(mul(X, S(a) * r), mul(Z, C(a) * r)));
        },
        (u, w) => (w > 0.9 ? E : Math.abs(((w * 4.2) % 1) - 0.5) < 0.16 ? B : K),
        { th: () => 0.011, em: 0.12 },
      );
      sub(m, 'ses', 0.018, () => m.ball('ear' + n, add(b, mul(ax, 0.13 * q)), 0.032 * q, E, { em: 1, k: 0 }));
    });
    // aşağı doğru küçülen ses halkaları
    sub(m, 'halka', 0.019, () => {
      const L = [
        ['chest', 0.2, 0.165, 0.035],
        ['hips', 0.3, 0.13, 0.031],
        ['tail1', 0.4, 0.096, 0.026],
        ['tail2', 0.49, 0.062, 0.021],
        ['tail2', 0.565, 0.03, 0.016],
      ];
      L.forEach(([b, d, r, t], i) => m.torus(b, [0, y - d * q, -i * 0.012], r * q, t * q, i % 2 ? B : K, { em: 0.1 + i * 0.12, k: 0.004 }));
    });
    mir((s, n) => {
      const a = [s * 0.17 * q, y - 0.17 * q, 0.05],
        e = [s * 0.25 * q, y - 0.2 * q, 0.12];
      m.bone('arm' + n, 'chest', a).bone('arm' + n + '2', 'arm' + n, e);
      m.cap('arm' + n, add(a, [-s * 0.03, 0.02, 0]), e, 0.035 * q, 0.03 * q, K, { k: 0.02 }).ball('arm' + n + '2', add(e, [s * 0.01, 0.02, 0.02]), 0.042 * q, B, {
        k: 0.02,
      });
    });
    govde(m);
    yuz(m, h, { plan: 'spirit', ex: 0.42, ey: 0.06, es: 0.54, my: -0.44, mw: 0.5, ag: 'o', ir: '#3fb8b0', lid: K, isil: E, cy: -0.3 });
  },
);

// ================= BULUT YAYLASI =================
const yaylaInek = (m, st) => {
  const K = ['#fff4e2', '#f4e0c0'][st],
    L = ['#c9854a', '#a8623a'][st],
    k = dort(
      m,
      st
        ? { st: 2, q: 1.06, c: K, b: '#fffaf0', leg: K, foot: '#5a4636', en: 1.16, bacak: 1.12, boyun: 0.9, bas: 1.0, hs: [1, 0.95, 1.0] }
        : { st: 0, q: 1.05, c: K, b: '#fffaf0', leg: K, foot: '#6a5040', en: 1.08, bacak: 1.1, hs: [1, 0.96, 0.98] },
    );
  const h = k.h;
  // büyük lekeler
  const R = seed(st ? 21 : 9);
  for (const [a, z, r] of st
    ? [
        [0.6, 0.1, 0.2],
        [-0.9, -0.25, 0.22],
        [1.5, -0.35, 0.16],
        [-1.6, 0.18, 0.15],
        [0.1, -0.42, 0.13],
      ]
    : [
        [0.8, 0.05, 0.1],
        [-0.7, -0.12, 0.12],
        [1.6, -0.18, 0.08],
      ])
    m.paint(
      'ball',
      [
        [S(a) * k.r, k.y + C(a) * k.r, z * k.q],
        [r, r * 0.8, r * (0.85 + R() * 0.4)],
      ],
      L,
      { soft: 0.008 },
    );
  m.paint('ball', [P(h, -0.62, 0.35, 0.55), [h.r[0] * 0.55, h.r[1] * 0.62, h.r[2] * 0.6]], L, { soft: 0.008 });
  const b = burun(m, h, '#ffc4b4', { w: 0.6, e: 0.4, l: st ? 0.55 : 0.42, y: -0.4, nose: false });
  sub(m, 'burundelik', 0.015, () =>
    mir(s => m.ball('head', [s * h.r[0] * 0.26, b.mp[1] + h.r[0] * 0.24, b.mp[2] - h.r[0] * 0.035], [0.02, 0.025, 0.018], '#c98478', { k: 0 })),
  );
  kulak(m, h, 'yan', K, '#ffc4b4', { k: st ? 0.86 : 0.9 });
  sub(m, 'boynuz', 0.02, () =>
    mir(s =>
      st
        ? m.chain('head', [P(h, s * 0.5, 0.78, -0.05), P(h, s * 1.05, 1.08, 0.0), P(h, s * 1.22, 1.62, 0.12)], [0.055, 0.045, 0.014], '#fff0d0', { gl: 0.7, k: 0.012 })
        : m.chain('head', [P(h, s * 0.45, 0.84, 0), P(h, s * 0.6, 1.14, 0.05)], [0.032, 0.013], '#fff0d0', { gl: 0.7, k: 0.012 }),
    ),
  );
  // alında perçem ve çiçekler
  sub(m, 'percem', 0.022, () => {
    for (let i = 0; i < 4; i++)
      petal(m, 'head', P(h, (i - 1.5) * 0.14, 0.92, 0.2), [(i - 1.5) * 0.35, -0.12, 1], 0.17 * k.q, 0.08 * k.q, 0.5, L, { curve: -0.45, k: 0.01 });
    const n = st ? 9 : 1;
    for (let i = 0; i < n; i++) {
      const a = (i - (n - 1) / 2) * 0.27;
      cicek(
        m,
        'head',
        st ? P(h, S(a) * 0.86, 0.72 + C(a) * 0.26, -0.12) : P(h, 0.5, 0.9, 0.25),
        [S(a) * 0.7, 1, 0.45],
        st ? 0.062 : 0.07,
        ['#ffffff', '#ff8ab8', '#ffd84a', '#8fb8ff'][i % 4],
        i % 4 === 2 ? '#e88a3a' : '#ffcf3a',
        { n: 5 },
      );
    }
  });
  // çan ve örme boyunluk
  sub(m, 'can', 0.02, () => {
    const p = [0, k.y + k.r * (st ? 0.72 : 0.42), k.L * 0.9 + k.r * (st ? 0.62 : 0.95)],
      q = st ? 1.6 : 1;
    if (st)
      for (let i = 0; i < 9; i++) {
        const a = (i - 4) * 0.4;
        m.ball('neck', [S(a) * k.r * 0.72, p[1] + 0.1 - C(a) * 0.06, p[2] - 0.12 + C(a) * 0.1], 0.036, ['#e2503f', '#f0c45a', '#3f8fc0'][i % 3], { k: 0.002 });
      }
    koni(m, 'chest', add(p, [0, 0.03 * q, 0.02]), add(p, [0, -0.07 * q, 0.035]), 0.03 * q, 0.056 * q, '#f0b83a', { gl: 1, yum: 0.012 });
    m.ball('chest', add(p, [0, -0.082 * q, 0.036]), 0.018 * q, '#a8702a', { k: 0 }).torus('chest', add(p, [0, 0.045 * q, 0.018]), 0.02 * q, 0.012, '#e2503f', {
      rot: [90, 0, 0],
      k: 0,
    });
  });
  if (st) {
    // sırtta nakışlı çul ve püsküller
    m.tint((x, y, z) => {
      const u = (z + 0.06) / 0.25;
      if (y < k.y + 0.02 || Math.abs(u) > 1) return null;
      const w = Math.abs(((((x * 13) % 1) + 1) % 1) - 0.5) * 2,
        e = Math.abs(u);
      return e > 0.86 ? [...hex('#f0c45a'), 1] : e > 0.68 ? [...hex('#27406f'), 1] : w > e * 1.3 ? [...hex('#e2503f'), 1] : [...hex('#fff0d8'), 1];
    }, 'body');
    sub(m, 'puskul', 0.02, () =>
      mir(s => {
        for (let i = 0; i < 6; i++) {
          const p = [s * (k.r + 0.005), k.y + 0.0, -0.28 + i * 0.088];
          m.ball('hips', p, 0.025, '#f0c45a', { k: 0 }).cap('hips', p, add(p, [s * 0.01, -0.075, 0]), 0.02, 0.026, i % 2 ? '#e2503f' : '#27406f', { k: 0 });
        }
      }),
    );
  }
  kuyruk(m, 'puskul', k.kuy, st ? 1.35 : 0.9, K, L);
  govde(m);
  yuz(m, h, { b, plan: 'quad', ir: '#6a4a2a', ex: 0.46, ey: 0.14, es: st ? 0.46 : 0.54, goz: st ? 'lady' : 'round', lid: K, mw: 0.4, cy: -0.2 });
};
Y(
  'danacan',
  'Danacan',
  'Zilli Buzağı',
  'yaprak isik',
  'can',
  { ev: [58, 'yaylinek'], hab: 'yayla' },
  'Yaylada en taze çiçeği o bulur ama yemeye kıyamaz, saçına takar. Çanının sesini kendi kalp atışı sanır.',
  m => yaylaInek(m, 0),
);
Y(
  'yaylinek',
  'Yaylinek',
  'Çiçekli Başbuğ',
  'yaprak isik',
  'can',
  { hab: 'yayla' },
  'Göç başlayınca sürünün önünde süslenip yürür, bulutlar ona yol açar. Sütünden içen bütün gün türkü söyler.',
  m => yaylaInek(m, 1),
);

const tulum = (m, st) => {
  const K = ['#f4ead8', '#e8dcc4'][st],
    T = '#8a4a2c',
    k = dort(
      m,
      st
        ? { st: 1, q: 1.42, c: K, b: '#fffaf0', leg: '#5a4a44', foot: '#33292a', en: 1.42, boy: 0.95, bacak: 0.95, boyun: 1.02, bas: 0.95 }
        : { st: 0, q: 1.02, c: K, b: '#fffaf0', leg: '#6a5a50', foot: '#443634', en: 1.3, boy: 0.9, bacak: 0.92, bas: 0.96 },
    );
  const h = k.h,
    q = k.q;
  // şişkin tulum torbası sırtta
  m.ball('hips', [0, k.y + k.r * 0.42, -k.L * 0.15], [k.r * 1.02, k.r * 0.95, k.L * 0.95 + k.r * 0.55], K, { k: 0.08 });
  const b = burun(m, h, '#fffaf0', { w: 0.44, e: 0.34, l: 0.5, nw: 0.24, nose: '#5a4038' });
  kulak(m, h, 'yan', K, '#ffc8b4', { k: 0.85 });
  boynuz(m, h, st ? 'keci' : 'kucuk', '#8a7a6a', '#c4b49c', { k: st ? 1.0 : 1.1 });
  // ağızlık (lülük) ve ses boruları (nav): iki kamış yan yana
  sub(m, 'nav', 0.0185 * Math.max(1, q * 0.9), () => {
    const a = [0, k.y + k.r * 1.2, -k.L * 0.55 - k.r * 0.35],
      e = [0, k.y + k.r * (st ? 2.25 : 2.0), -k.L * 0.75 - k.r * (st ? 1.35 : 1.05)];
    m.bone('tail1', 'hips', a).bone('tail2', 'tail1', lerp(a, e, 0.5));
    for (const s of [1, -1]) {
      const p0 = add(a, [s * 0.032 * q, 0, 0]),
        p1 = add(e, [s * 0.034 * q, 0, 0]);
      m.cap('tail1', p0, lerp(p0, p1, 0.55), 0.03 * q, 0.028 * q, '#d8a45a', { k: 0.002 }).cap('tail2', lerp(p0, p1, 0.55), p1, 0.028 * q, 0.028 * q, '#d8a45a', {
        k: 0.002,
      });
      for (let i = 0; i < 4; i++) m.ball(i < 2 ? 'tail1' : 'tail2', add(lerp(p0, p1, 0.26 + i * 0.17), [0, 0.026 * q, 0.012 * q]), 0.0145 * q, '#5a3420', { k: 0 });
    }
    const d = v.norm(v.sub(e, a));
    koni(m, 'tail2', add(e, mul(d, -0.03 * q)), add(e, mul(d, (st ? 0.16 : 0.11) * q)), 0.055 * q, (st ? 0.125 : 0.095) * q, T, { yum: 0.012 });
    koni(m, 'tail2', add(e, mul(d, (st ? 0.135 : 0.09) * q)), add(e, mul(d, (st ? 0.17 : 0.12) * q)), (st ? 0.12 : 0.09) * q, (st ? 0.128 : 0.099) * q, '#f0c45a', {
      gl: 1,
    });
    m.torus('tail1', a, 0.062 * q, 0.02 * q, T, { rot: [-52, 0, 0], k: 0 });
    // göğüsteki üfleme borusu
    const g = [0, k.y + k.r * 0.55, k.L * 0.9 + k.r * 0.75];
    if (st)
      m.cap('chest', g, add(g, [0.1 * q, 0.1 * q, 0.13 * q]), 0.022 * q, 0.018 * q, '#d8a45a', { k: 0 }).ball(
        'chest',
        add(g, [0.11 * q, 0.11 * q, 0.143 * q]),
        0.025 * q,
        T,
        { k: 0 },
      );
  });
  // tulum püskülleri ve şerit
  m.tint((x, y, z) => {
    const u = Math.abs(z + k.L * 0.15) / (0.05 * q);
    return y > k.y - 0.02 && u < 1
      ? u > 0.6
        ? [...hex('#f0c45a'), 1]
        : Math.abs(S(Math.atan2(x, y - k.y) * 9)) > 0.5
          ? [...hex('#c0303a'), 1]
          : [...hex('#27406f'), 1]
      : null;
  }, 'body');
  sub(m, 'puskul', 0.02, () => {
    mir(s => {
      for (let i = 0; i < (st ? 3 : 2); i++) {
        const p = [s * k.r * 1.06, k.y + k.r * (0.32 - i * 0.02), -k.L * 0.15 + (i - (st ? 1 : 0.5)) * 0.085 * q];
        m.ball('hips', p, 0.026 * q, '#f0c45a', { k: 0 }).cap('hips', p, add(p, [s * 0.012, -0.085 * q, 0]), 0.018 * q, 0.028 * q, ['#c0303a', '#27406f', '#3f9a5a'][i], {
          k: 0,
        });
      }
    });
    if (st)
      for (let i = 0; i < 5; i++)
        petal(m, 'head', P(h, (i - 2) * 0.12, -0.72, 0.72), [(i - 2) * 0.12, -1, 0.3], (0.24 - Math.abs(i - 2) * 0.03) * q, 0.07 * q, 0.4, '#fffaf0', {
          up: [0, 0, 1],
          tip: 1,
        });
  });
  if (st) atki(m, 'neck', [0, h.p[1] - h.r[1] * 0.98, h.p[2] - 0.12], 0.17 * q, '#c0303a', { r: 0.04 * q });
  govde(m);
  yuz(m, h, { b, plan: 'quad', ir: ['#c9702e', '#e8a02e'][st], ey: 0.1, es: st ? 0.44 : 0.52, goz: st ? 'smug' : 'round', lid: K, mw: 0.36, ag: 'o', cheek: 1 });
};
Y(
  'tulumcan',
  'Tulumcan',
  'Şişkin Oğlak',
  'yel',
  'denge',
  { ev: [57, 'tulumbey'], hab: 'yayla' },
  'Derin bir nefes alınca balon gibi şişer, verince bütün yayla horona durur. Hıçkırık tutarsa vay komşuların hâline.',
  m => tulum(m, 0),
);
Y(
  'tulumbey',
  'Tulumbey',
  'Horon Başı',
  'yel tas',
  'dayanikli',
  { hab: 'yayla' },
  'Sisin en koyu olduğu gün çalar, sesi duyan patikayı bulur. Horonu yarım bırakanı asla affetmez, baştan başlatır.',
  m => tulum(m, 1),
);

const egrelti = (m, st) => {
  const K = ['#7fc46a', '#4f9f6a'][st],
    K2 = ['#e8f8c4', '#cfe8b0'][st],
    F1 = ['#5fae4a', '#2f7a48'][st],
    F2 = ['#b8e07a', '#8fd06a'][st];
  /** eğrelti yaprağı: orta damar ve iki yana küçük yapraklar */
  const dal = (b, p, d, L, w, n = 7) => {
    const D = v.norm(d),
      X = v.norm(v.cross(D, [0, 1, 0.01])),
      N = v.norm(v.cross(X, D)),
      at = t => add(add(p, mul(D, L * t)), mul(N, L * (0.42 * t - 0.62 * t * t)));
    for (let i = 0; i < 4; i++) m.cap(b, at(i / 4), at((i + 1) / 4), 0.018 - i * 0.002, 0.016 - i * 0.002, F1, { k: 0.004 });
    for (let i = 0; i < n; i++) {
      const t = 0.14 + (i / n) * 0.8,
        l = w * S(PI * (0.16 + t * 0.78));
      for (const s of [1, -1]) petal(m, b, at(t), add(mul(X, s), mul(D, 0.55)), l, l * 0.46, 0.18, F1, { up: N, cf: u => (u > 0.6 ? F2 : F1), k: 0.004 });
    }
    petal(m, b, at(0.96), v.sub(at(1), at(0.9)), w * 0.6, w * 0.3, 0.18, F2, { up: N });
  };
  if (!st) {
    const k = ayakta(m, { q: 0.98, y: 0.25, bh: 0.2, r: 0.18, hr: 0.235, c: K, b: K2, foot: '#4f9a4a', al: 0.16, ar: 0.045, lr: 0.075, hs: [1, 0.95, 1] }),
      h = k.h,
      b = burun(m, h, K, { w: 0.5, e: 0.36, l: 0.5, nose: false });
    kuyruk(m, 'kalin', k.kuy, 0.95, K, F1);
    // başta kıvrık eğrelti filizleri
    sub(m, 'filiz', 0.0185, () => {
      for (const [s, z, r] of [
        [1, -0.1, 0.075],
        [-1, 0.1, 0.062],
      ]) {
        const p = P(h, s * 0.18, 0.92, z);
        m.cap('head', p, add(p, [s * 0.03, 0.13, -0.02]), 0.024, 0.021, F1, { k: 0.01 });
        curl(m, 'head', add(p, [s * 0.03, 0.13, -0.02]), s, { R: r, turns: 1.35, r0: 0.022, r1: 0.013, c: F2, out: 0.02, a0: 180, n: 12 });
      }
      for (let i = 0; i < 5; i++)
        petal(m, i < 2 ? 'chest' : 'hips', [0, k.y + 0.2 - i * 0.055, -0.165 - S(i * 0.6) * 0.03], [0, 0.75, -1], 0.13 - Math.abs(i - 1.5) * 0.015, 0.1, 0.25, F1, {
          up: [1, 0, 0],
          cf: t => (t > 0.6 ? F2 : F1),
        });
      mir(s => petal(m, 'head', P(h, s * 0.8, 0.35, -0.3), [s, 0.25, -0.5], 0.17, 0.1, 0.25, F1, { cf: t => (t > 0.6 ? F2 : F1) }));
    });
    leke(m, K2, [
      [P(h, 0.55, 0.62, 0.55), 0.03],
      [P(h, -0.6, 0.6, 0.5), 0.022],
      [P(h, 0.75, 0.4, 0.4), 0.02],
    ]);
    yuz(m, h, { b, plan: 'biped', ir: '#e8902e', ey: 0.1, es: 0.52, lid: K, mw: 0.42, ag: 'wide' });
    return;
  }
  // büyük: uzun boyunlu, sırtı eğrelti ormanı
  const k = dort(m, { st: 2, q: 1.02, c: K, b: K2, leg: K, foot: '#2a6a48', en: 1.12, bacak: 1.25, boyun: 1.36, bas: 0.86, one: 1.1, ense: 1.05, hs: [1, 0.92, 1.05] }),
    h = k.h,
    b = burun(m, h, K, { w: 0.56, e: 0.42, l: 0.62, nose: false });
  kuyruk(m, 'uzunkalin', k.kuy, 1.1, K, F2);
  sub(m, 'dal', 0.02, () => {
    dal('head', P(h, 0, 0.8, -0.35), [0, 0.9, -0.6], 0.42, 0.13, 6);
    mir(s => dal('head', P(h, s * 0.5, 0.7, -0.35), [s * 0.95, 0.62, -0.5], 0.36, 0.115, 6));
    for (const [z, L, a] of [
      [0.2, 0.52, 0.62],
      [-0.04, 0.6, 0.75],
      [-0.28, 0.5, 0.7],
    ])
      mir(s => dal(z > 0.1 ? 'chest' : 'hips', [s * 0.1, k.top - 0.03, z], [s * a, 0.85, -0.35 - (0.2 - z) * 0.5], L, 0.16, 7));
    dal('hips', [0, k.top - 0.02, 0.08], [0, 1, -0.3], 0.58, 0.16, 7);
    dal('hips', [0, k.top - 0.03, -0.24], [0, 0.8, -0.8], 0.5, 0.15, 7);
  });
  sub(m, 'mantar', 0.02, () => {
    mantar(m, 'chest', [0.24, k.top - 0.09, 0.08], [0.7, 0.8, 0.2], 0.09, 0.075, '#e2574c', { b: '#fff6e4' });
    mantar(m, 'hips', [-0.23, k.top - 0.1, -0.16], [-0.7, 0.8, 0.1], 0.07, 0.06, '#f0a03a', { b: '#fff6e4' });
  });
  leke(m, F2, [
    [[0.28, k.y + 0.12, 0.2], 0.05],
    [[0.3, k.y + 0.05, -0.05], 0.06],
    [[-0.29, k.y + 0.1, 0.05], 0.06],
    [[-0.28, k.y + 0.12, -0.24], 0.05],
    [[0.26, k.y + 0.14, -0.3], 0.045],
    [P(h, 0.6, 0.6, 0.3), 0.03],
    [P(h, -0.6, 0.62, 0.35), 0.03],
  ]);
  govde(m);
  yuz(m, h, { b, plan: 'quad', ir: '#f0a83a', ex: 0.5, ey: 0.16, es: 0.42, lid: K, goz: 'sleepy', mw: 0.55, ag: 'cat', cy: -0.2 });
};
Y(
  'egreltik',
  'Eğreltik',
  'Kıvrık Filiz',
  'yaprak',
  'denge',
  { ev: [59, 'egreltan'], hab: 'yayla' },
  'Başındaki filizler merak ettikçe açılır, utanınca yeniden kıvrılır. Ormanın en yaşlı bitkisinden doğmuş en küçük bebektir.',
  m => egrelti(m, 0),
);
Y(
  'egreltan',
  'Eğreltan',
  'Yürüyen Koru',
  'yaprak tas',
  'can',
  { hab: 'yayla' },
  'Sırtında kuşların mahallesi vardır, bu yüzden hapşırmamaya çok dikkat eder. Bir vadiyi üç adımda geçer, sonra dönüp çiçek ezdim mi diye bakar.',
  m => egrelti(m, 1),
);

Y(
  'serendev',
  'Serendev',
  'Direkli Ambar',
  'yaprak tas',
  'dayanikli',
  { r: 0.35, hab: 'yayla' },
  'Dört ayak üstünde yürüyen bir mısır ambarıdır, fareler merdivenini hâlâ arıyor. Karnı doluysa kapısını aralar, konuklara mısır dağıtır.',
  m => {
    const T = '#b0744a',
      T2c = '#8a5432',
      q = 1.3,
      y = 0.62 * q,
      w = 0.3 * q,
      d = 0.27 * q,
      hh = 0.2 * q;
    m.cur.cell = 0.034;
    m.bone('hips', 'root', [0, y - 0.12 * q, 0])
      .bone('chest', 'hips', [0, y - 0.05 * q, 0])
      .bone('head', 'chest', [0, y, 0])
      .bone('tail1', 'hips', [0, y - 0.05 * q, -d]);
    const Yt = y + hh;
    sub(m, 'ambar', 0.03, () =>
      m.box('head', [0, y, 0], [w, hh, d], 0.03, T, { k: 0 }).box('head', [0, y - hh, 0], [w * 1.13, 0.03 * q, d * 1.13], 0.015, T2c, { k: 0 }),
    );
    // yatay tahta araları
    m.tint((x, Yy, z) => (S(((Yy - y) / q) * 62) > 0.86 ? [...hex(T2c), 1] : null), 'ambar');
    sub(m, 'cati', 0.024, () => {
      // geniş hartama çatı
      for (let r = 0; r < 4; r++)
        for (const s of [1, -1]) {
          const t = r / 4,
            p = [s * (w * 1.28 - t * w * 1.2), Yt + 0.01 * q + t * 0.23 * q, 0];
          m.box('head', p, [w * 0.25, 0.017 * q, d * 1.28], 0.01, r % 2 ? '#6a5a54' : '#7f6c62', { k: 0, rot: [0, 0, s * -25] });
        }
      m.cap('head', [0, Yt + 0.245 * q, -d * 1.25], [0, Yt + 0.245 * q, d * 1.25], 0.03 * q, 0.03 * q, '#574840', { k: 0 });
      for (const z of [1, -1])
        for (let i = 0; i < 4; i++)
          m.box('head', [0, Yt + (0.035 + i * 0.05) * q, z * d * 0.93], [w * (0.86 - i * 0.24), 0.026 * q, 0.02 * q], 0.01, i % 2 ? T : '#a0683f', { k: 0 });
      bulut(m, 'head', [-0.17 * q, Yt + 0.17 * q, 0.1 * q], 0.075 * q, 5, '#8fc06a', { part: 0 });
      cicek(m, 'head', [-0.15 * q, Yt + 0.25 * q, 0.14 * q], [-0.3, 0.7, 0.6], 0.06, '#ffffff', '#ffcf3a', { n: 5 });
    });
    // direkler ve tepelerindeki yuvarlak tekerler
    for (const [nm, z] of [
      ['legF', 1],
      ['legB', -1],
    ])
      mir((s, n) => {
        const a = [s * w * 0.8, y - hh - 0.03 * q, z * d * 0.76],
          f = [s * w * 0.95, 0.03, z * d * 0.95];
        m.bone(nm + n, 'hips', a).bone(nm + n + '2', nm + n, lerp(a, f, 0.5));
        sub(m, 'direk', 0.024, () => {
          m.cap(nm + n, a, lerp(a, f, 0.5), 0.045 * q, 0.042 * q, T2c, { k: 0.002 }).cap(nm + n + '2', lerp(a, f, 0.5), f, 0.042 * q, 0.05 * q, T2c, { k: 0.002 });
          koni(m, nm + n, add(a, [0, -0.045 * q, 0]), add(a, [0, -0.01 * q, 0]), 0.105 * q, 0.1 * q, '#c4b49c', { yum: 0.012 });
          kaya(m, nm + n + '2', add(f, [0, 0.0, 0.01]), [0.075 * q, 0.04 * q, 0.08 * q], '#a8a098', { rot: [0, 30 * s + z * 20, 0] });
        });
      });
    // merdiven kuyruk, mısır koçanları
    sub(m, 'merdiven', 0.018, () => {
      const a = [0, y - hh * 0.4, -d * 1.05],
        e = [0, y - hh - 0.25 * q, -d * 1.05 - 0.3 * q];
      for (const s of [1, -1]) m.cap('tail1', add(a, [s * 0.075 * q, 0, 0]), add(e, [s * 0.085 * q, 0, 0]), 0.017 * q, 0.017 * q, T, { k: 0 });
      for (let i = 0; i < 5; i++) {
        const p = lerp(a, e, 0.12 + i * 0.19);
        m.cap('tail1', add(p, [-0.08 * q, 0, 0]), add(p, [0.08 * q, 0, 0]), 0.014 * q, 0.014 * q, '#d8a45a', { k: 0 });
      }
    });
    sub(m, 'misir', 0.0175, () =>
      mir((s, n) => {
        m.bone('ear' + n, 'head', [s * w * 1.05, Yt - 0.02 * q, d * 0.72]);
        for (let i = 0; i < 3; i++) {
          const p = [s * w * 1.09, Yt - 0.055 * q - (i % 2) * 0.025 * q, d * (0.78 - i * 0.42)];
          m.cap('ear' + n, p, add(p, [0, -0.09 * q, 0]), 0.034 * q, 0.022 * q, '#ffcf3a', { k: 0 });
          for (const e of [-1, 1])
            petal(m, 'ear' + n, add(p, [0, 0.025 * q, 0]), [s * 0.35, -0.5, e * 0.8], 0.13 * q, 0.06 * q, 0.25, '#c8dc8a', { tip: 1, up: [s, 0, 0] });
        }
        m.tint((x, Yy, z, c) => (c[0] > 0.95 && c[2] < 0.35 && S(Yy * 210) * S(z * 200) > 0.3 ? [...hex('#ffe88a'), 1] : null), 'misir');
      }),
    );
    govde(m);
    // yüz: ön duvarda, ağız yerine küçük ahşap kapı
    sub(m, 'kapi', 0.018, () => {
      m.box('head', [0, y - hh * 0.52, d * 1.0], [0.07 * q, 0.075 * q, 0.016 * q], 0.01, '#6a3f26', { k: 0 })
        .ball('head', [0, y - hh * 0.16, d * 1.0], [0.07 * q, 0.05 * q, 0.016 * q], '#6a3f26', { k: 0.004, soft: 0.01 })
        .ball('head', [0.035 * q, y - hh * 0.5, d * 1.0 + 0.022 * q], 0.013 * q, '#f0c45a', { gl: 1, k: 0 });
    });
    mir((s, n) => {
      m.decal('eye' + n, 'head', [s * 0.155 * q, y + 0.055 * q, d], [0, 0, 1], 0.13 * q, 0.16 * q);
      m.decal('cheek', 'head', [s * 0.21 * q, y - 0.055 * q, d], [0, 0, 1], 0.085 * q, 0.06 * q);
    });
    m.meta = { plan: 'quad', iris: '#5f8a3a', lid: T, eye: 'sleepy', heavy: 1 };
  },
);

Y(
  'muhlamik',
  'Muhlamik',
  'Uzayan Dost',
  'koz isik',
  'can',
  { r: 0.45, hab: 'yayla' },
  'Bakır tavasından çıkmaz, çünkü soğuk zeminden hiç hoşlanmaz. Sarıldığı kişiden ayrılması yarım saat sürer, çünkü uzar da uzar.',
  m => {
    const B = '#d07a48',
      B2 = '#f0a878',
      P1 = '#ffd45a',
      P2 = '#fff0a8',
      q = 1.18,
      H = 0.2 * q;
    m.cur.cell = 0.027;
    m.bone('hips', 'root', [0, H, 0])
      .bone('chest', 'hips', [0, H + 0.03, 0])
      .bone('head', 'chest', [0, H + 0.1 * q, 0]);
    const h = { p: [0, H + 0.2 * q, 0.02 * q], r: [0.215 * q, 0.165 * q, 0.19 * q], b: 'head' };
    // bakır tava
    sub(m, 'tava', 0.0235, () => {
      koni(m, 'hips', [0, H - 0.1 * q, 0], [0, H + 0.02 * q, 0], 0.24 * q, 0.325 * q, B, { gl: 1, yum: 0.015 });
      m.torus('hips', [0, H + 0.02 * q, 0], 0.32 * q, 0.023 * q, B2, { gl: 1, k: 0 });
      mir(s => m.torus('hips', [s * 0.365 * q, H + 0.0 * q, 0], 0.05 * q, 0.018 * q, '#f0c45a', { rot: [s * 20, 90, 0], gl: 1, k: 0 }));
    });
    m.tint((x, y, z) => {
      const a = Math.atan2(x, z);
      return y < H - 0.02 && y > H - 0.075 * q && S(a * 22) > 0.55 && S(y * 90) > -0.2 ? [...hex('#a85a34'), 0.9] : null;
    }, 'tava');
    // peynirli gövde ve taşan damlalar
    m.ball('chest', [0, H + 0.035 * q, 0], [0.3 * q, 0.055 * q, 0.3 * q], P1, { k: 0.06, gl: 0.5 })
      .ball('head', h.p, h.r, P1, { k: 0.1, gl: 0.5 })
      .cap('head', P(h, 0, 0.7, -0.05), P(h, 0.25, 1.35, -0.25), 0.1 * q, 0.035 * q, P1, { k: 0.08, gl: 0.5 })
      .ball('head', P(h, 0.42, 1.36, -0.25), 0.042 * q, P1, { k: 0.05, gl: 0.5 });
    const R = seed(5);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * T2 + 0.4,
        L = (0.05 + R() * 0.1) * q;
      m.cap('hips', [S(a) * 0.3 * q, H + 0.035 * q, C(a) * 0.3 * q], [S(a) * 0.335 * q, H + 0.01 * q - L, C(a) * 0.335 * q], 0.034 * q, 0.026 * q, P1, {
        k: 0.03,
        gl: 0.5,
      });
    }
    leke(m, P2, [
      [P(h, -0.6, 0.55, 0.5), 0.05],
      [P(h, 0.75, 0.3, 0.4), 0.035],
      [P(h, -0.4, 0.9, 0), 0.035],
      [P(h, 0.2, 0.6, -0.75), 0.06],
      [P(h, -0.6, 0.2, -0.7), 0.045],
    ]);
    // tereyağı ve mısır unu benekleri
    sub(m, 'yag', 0.02, () => m.box('head', P(h, -0.38, 0.92, 0.12), [0.05 * q, 0.028 * q, 0.042 * q], 0.012, '#fff6c8', { rot: [8, 25, 18], k: 0.004, gl: 0.6 }));
    // uzayan peynir kollar
    mir((s, n) => {
      const a = [s * 0.19 * q, H + 0.12 * q, 0.06 * q],
        e = [s * 0.36 * q, H + 0.17 * q, 0.11 * q],
        f = [s * 0.44 * q, H + 0.34 * q, 0.14 * q];
      m.bone('arm' + n, 'chest', a).bone('arm' + n + '2', 'arm' + n, e);
      m.cap('arm' + n, a, e, 0.05 * q, 0.034 * q, P1, { k: 0.05, gl: 0.5 })
        .cap('arm' + n + '2', e, f, 0.034 * q, 0.03 * q, P1, { k: 0.03, gl: 0.5 })
        .ball('arm' + n + '2', f, 0.055 * q, P1, { k: 0.03, gl: 0.5 });
    });
    // tavanın altında dört küçük kütük ayak ve buhar
    for (const [nm, z] of [
      ['legF', 1],
      ['legB', -1],
    ])
      mir((s, n) => {
        const a = [s * 0.14 * q, 0.1 * q, z * 0.13 * q];
        m.bone(nm + n, 'hips', a);
        sub(m, 'ayak', 0.021, () => koni(m, nm + n, a, [a[0] * 1.1, 0.0, a[2] * 1.1], 0.05 * q, 0.058 * q, '#8a5432', { yum: 0.012 }));
      });
    m.bone('puff', 'head', P(h, 0, 1.2, 0));
    sub(m, 'buhar', 0.0185, () => {
      for (const [x, z, k] of [
        [-0.24, -0.1, 1],
        [0.02, -0.2, 0.8],
      ])
        for (let i = 0; i < 9; i++) {
          const f = t => [(x + S(t * 5.5) * 0.035) * q, H + (0.48 + t * 0.25) * q, z * q],
            g = t => (0.008 + 0.017 * S(PI * t)) * k;
          m.cap('head', f(i / 9), f((i + 1) / 9), g(i / 9), g((i + 1) / 9), '#ffffff', { em: 0.3, k: 0.006 });
        }
    });
    govde(m);
    yuz(m, h, { plan: 'quad', ex: 0.4, ey: 0.06, es: 0.5, my: -0.38, mw: 0.5, ag: 'wide', ir: '#c9702e', lid: P1, cx: 0.7 });
  },
);

Y(
  'semsik',
  'Şemsik',
  'Yağmur Bekçisi',
  'su yaprak',
  'denge',
  { r: 0.4, hab: 'yayla' },
  'Yayla yağmurunda altına üç kişi alır, dördüncüye kendi yerini verir. Güneşli günde ne yapacağını bilemez, ters dönüp güneşlenir.',
  m => {
    const K = '#4aa8c8',
      K2 = '#ffd45a',
      B = '#fff6e4',
      q = 1.12,
      k = ayakta(m, {
        q,
        y: 0.23,
        bh: 0.17,
        r: 0.155,
        hr: 0.2,
        c: B,
        b: '#ffffff',
        foot: '#e8b03a',
        leg: B,
        al: 0.17,
        ar: 0.042,
        lr: 0.06,
        lw: 0.075,
        hs: [1.02, 0.94, 0.96],
      }),
      h = k.h,
      c = P(h, 0, 0.98, -0.05),
      R = 0.42 * q;
    // sarı yağmurluk
    sub(m, 'yagmurluk', 0.021, () => {
      koni(m, 'chest', [0, k.y + 0.17 * q, 0], [0, k.y - 0.03 * q, 0], 0.165 * q, 0.245 * q, K2, { gl: 0.6, yum: 0.015 });
      for (let i = 0; i < 2; i++) m.ball('chest', [0, k.y + (0.11 - i * 0.075) * q, (0.198 + i * 0.032) * q], 0.02 * q, '#ffffff', { k: 0, gl: 1 });
    });
    m.bone('tail1', 'head', c);
    // sekiz dilimli şemsiye şapka: her dilim gergin kumaş
    m.sheet(
      'tail1',
      33,
      9,
      (u, w) => {
        const a = u * T2 + PI,
          t = Math.abs(((((u * 8) % 1) + 1) % 1) - 0.5) * 2,
          r = R * w * (0.9 + 0.1 * t * t),
          yy = 0.2 * q * C(w * 1.42) + 0.012 * q * t * w;
        return [c[0] + S(a) * r, c[1] + yy, c[2] + C(a) * r];
      },
      (u, w) => (w > 0.9 ? '#ffffff' : Math.floor(u * 8 - 1e-6) % 2 ? K : '#e2574c'),
      { th: () => 0.01, gl: 0.5 },
    );
    sub(m, 'sap', 0.0175, () => {
      m.cap('tail1', add(c, [0, -0.06 * q, 0]), add(c, [0, 0.28 * q, 0]), 0.018 * q, 0.014 * q, '#a8703f', { k: 0 }).ball(
        'tail1',
        add(c, [0, 0.29 * q, 0]),
        0.026 * q,
        K2,
        { gl: 1, k: 0 },
      );
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * T2 + PI;
        m.ball('tail1', [c[0] + S(a) * R * 1.0, c[1] + 0.2 * q * C(1.42) + 0.008, c[2] + C(a) * R * 1.0], 0.021 * q, '#8fe0ff', { gl: 1, em: 0.2, k: 0 });
      }
    });
    // kıvrık baston sap elinde kuyruk gibi
    sub(m, 'baston', 0.018, () => {
      const p = k.kuy;
      m.bone('tail2', 'hips', p);
      m.chain(
        'tail2',
        [p, add(p, [0, -0.05, -0.1]), add(p, [0, 0.03, -0.19]), add(p, [0, 0.13, -0.17]), add(p, [0, 0.13, -0.1])],
        [0.028, 0.026, 0.026, 0.024, 0.02],
        '#a8703f',
        { k: 0.008, gl: 0.5 },
      );
    });
    mir((s, n) => petal(m, 'arm' + n + '2', k.el(s), [s * 0.8, -0.35, 0.5], 0.09 * q, 0.07 * q, 0.35, K2, {}));
    govde(m);
    yuz(m, h, { plan: 'biped', ir: '#3f8fc0', ex: 0.42, ey: -0.08, es: 0.56, my: -0.52, mw: 0.36, lid: B, ag: 'cat', cy: -0.46 });
  },
);

// ================= KAF DAĞI =================
const ZUM = '#2fd08a',
  ZUM2 = '#a8ffd8';
const kitap = (m, st) => {
  const KA = ['#7a5ad0', '#4a2f8f'][st],
    KG = '#fff4dc',
    G = '#f0c45a';
  if (!st) {
    // ayakta duran küçük ciltli kitap
    const y = 0.4,
      w = 0.2,
      hh = 0.255,
      d = 0.085;
    tek(m, { y0: 0.12, ayak: G, bacak: '#5a3fa8', kol: '#5a3fa8', elc: KG, kx: 0.2, ky: 0.36, kL: 0.15, kr: 0.03, lx: 0.085, lr: 0.042 });
    sub(m, 'sayfa', 0.024, () => m.box('head', [0.008, y, 0], [w * 0.96, hh * 0.985, d * 0.74], 0.008, KG, { k: 0 }));
    m.tint((x, Y, z) => (S(z * 210) > 0.4 && (Math.abs(x) > w * 0.8 || Math.abs(Y - y) > hh * 0.85) ? [...hex('#dcc8a0'), 1] : null), 'sayfa');
    sub(m, 'cilt', 0.022, () => {
      for (const z of [d * 0.85, -d * 0.85]) m.box('head', [0, y, z], [w, hh, 0.018], 0.014, KA, { k: 0 });
      m.box('head', [-w, y, 0], [0.024, hh, d * 0.95], 0.018, KA, { k: 0.01 });
    });
    sub(m, 'kose', 0.017, () => {
      for (const t of [-0.6, 0, 0.6]) m.cap('head', [-w - 0.02, y + t * hh, -d * 0.7], [-w - 0.02, y + t * hh, d * 0.7], 0.016, 0.016, G, { k: 0, gl: 0.8 });
      for (const a of [1, -1])
        for (const b of [1, -1]) m.box('head', [a * (w - 0.035), y + b * (hh - 0.035), d * 0.85 + 0.012], [0.042, 0.042, 0.012], 0.01, G, { k: 0, gl: 0.8 });
      yildiz(m, 'head', [0, y + hh * 0.72, d * 0.85 + 0.018], 0.05, '#ffe9a0', { em: 0.7 });
    });
    // kâğıttan kanatlar, ayraç kuyruk
    mir((s, n) => {
      const p = [s * (w + 0.005), y + 0.09, -0.05];
      m.bone('wing' + n, 'head', p);
      sub(m, 'kanat', 0.018, () => {
        for (let i = 0; i < 4; i++)
          petal(m, 'wing' + n, add(p, [0, -i * 0.035, 0]), [s, 0.75 - i * 0.42, -0.45], 0.27 - i * 0.03, 0.12, 0.2, i % 2 ? '#fff4dc' : '#ffe4b8', {
            up: [0, 0.3, 1],
            k: 0.004,
          });
      });
    });
    m.bone('tail1', 'hips', [0.05, y - hh, -0.03]);
    sub(m, 'ayrac', 0.018, () =>
      m.chain(
        'tail1',
        [
          [0.05, y - hh + 0.03, -0.04],
          [0.07, y - hh - 0.03, -0.12],
          [0.02, y - hh - 0.02, -0.21],
          [0.06, y - hh + 0.03, -0.29],
        ],
        [0.026, 0.03, 0.03, 0.034],
        '#e2503f',
        { flat: [[0, 1, 0.2], 0.55], k: 0.008 },
      ),
    );
    govde(m);
    mir((s, n) => {
      m.decal('eye' + n, 'head', [s * 0.085, y + 0.02, d], [0, 0, 1], 0.125, 0.155);
      m.decal('cheek', 'head', [s * 0.14, y - 0.085, d], [0, 0, 1], 0.075, 0.05);
    });
    m.decal('mouth', 'head', [0, y - 0.1, d], [0, 0, 1], 0.1, 0.07);
    m.meta = { ...m.meta, plan: 'biped', iris: '#c9702e', lid: KA, eye: 'round', mouth: 'cat' };
    return;
  }
  // açık dev kitap: iki kapağı kanat, ortasında tüy sorguçlu anlatıcı
  const q = 1.3,
    y = 0.78 * q;
  m.cur.cell = 0.031;
  m.bone('hips', 'root', [0, y - 0.14 * q, 0])
    .bone('chest', 'hips', [0, y, 0])
    .bone('head', 'chest', [0, y + 0.2 * q, 0.02]);
  const h = { p: [0, y + 0.3 * q, 0.05 * q], r: [0.185 * q, 0.17 * q, 0.175 * q], b: 'head' };
  m.cap('chest', [0, y + 0.12 * q, 0.02], [0, y - 0.2 * q, 0], 0.1 * q, 0.165 * q, KA, { k: 0.04 }).ball('head', h.p, h.r, '#ffecd8', { k: 0.02, cs: 0.004, em: 0.06 });
  mir((s, n) => {
    const a = [s * 0.03 * q, y + 0.04 * q, -0.14 * q];
    m.bone('wing' + n, 'chest', a).bone('wing' + n + '2', 'wing' + n, add(a, [s * 0.3 * q, 0.06 * q, 0.02]));
    const X = v.norm([s * 1, 0.16, 0.2]),
      U = v.norm([-s * 0.16, 1, -0.1]),
      N = v.cross(X, U);
    const levha = (z, W, H, c, th, kav, dk) =>
      m.sheet(
        u =>
          u < 0.45
            ? [['wing' + n, 1]]
            : [
                ['wing' + n, 1.02 - u],
                ['wing' + n + '2', u - 0.02],
              ],
        9,
        7,
        (u, w) => {
          const p = add(add(a, mul(X, u * W * q)), mul(U, (w - 0.5) * H * q));
          return add(p, mul(N, s * (z + kav * S(u * PI) - dk * u) * q));
        },
        c,
        { th: (u, w) => th * Math.sqrt(Math.max(0.02, Math.min(1, Math.min(u, 1 - u, w, 1 - w) * 14))) },
      );
    // deri kapak, üst üste sayfalar
    levha(-0.02, 0.62, 0.74, (u, w) => (Math.min(w, 1 - w) < 0.09 || u > 0.9 ? G : KA), 0.016, 0.02, 0);
    for (let i = 0; i < 4; i++)
      levha(
        0.02 + i * 0.012,
        0.57 - i * 0.012,
        0.66,
        (u, w) =>
          i === 3 && u > 0.16 && u < 0.86 && w > 0.12 && w < 0.88 && S(w * 58) > 0.55 && S(u * 20 + Math.floor(w * 9.2) * 2.1) > -0.7
            ? '#c4a87a'
            : u > 0.95
              ? '#e8d0a0'
              : KG,
        0.009,
        0.05 + i * 0.022,
        0.02,
      );
    // kollar
    const sh = [s * 0.12 * q, y + 0.06 * q, 0.04 * q],
      el = [s * 0.24 * q, y - 0.02 * q, 0.13 * q],
      ha = [s * 0.3 * q, y + 0.1 * q, 0.22 * q];
    m.bone('arm' + n, 'chest', sh).bone('arm' + n + '2', 'arm' + n, el);
    m.cap('arm' + n, sh, el, 0.045 * q, 0.05 * q, KA, { k: 0.03 })
      .cap('arm' + n + '2', el, ha, 0.055 * q, 0.07 * q, KA, { k: 0.02 })
      .ball('arm' + n + '2', add(ha, [0, 0.03 * q, 0.02]), 0.045 * q, '#ffe4c8', { k: 0.004 });
  });
  // cilt sırtı, sayfa etek
  sub(m, 'sirt', 0.022, () => {
    m.cap('chest', [0, y - 0.32 * q, -0.17 * q], [0, y + 0.41 * q, -0.17 * q], 0.045 * q, 0.045 * q, KA, { k: 0 });
    for (const t of [-0.26, -0.02, 0.2, 0.36]) m.torus('chest', [0, y + t * q, -0.17 * q], 0.045 * q, 0.012 * q, G, { gl: 0.8, k: 0 });
  });
  etek(m, { n: 11, y: y - 0.16 * q, R: 0.15 * q, L: 0.3 * q, w: 0.15 * q, c: KG, c2: '#ffe4b8', uc: G, tip: 1, ac: 0.24 });
  sub(m, 'sus', 0.0185, () => {
    m.torus('chest', [0, y - 0.13 * q, 0], 0.158 * q, 0.022 * q, G, { gl: 0.8, k: 0 });
    // kavuk yerine üst üste sarılmış sayfa rulosu ve üç tüy kalem
    m.torus('head', P(h, 0, 0.62, -0.05), 0.155 * q, 0.045 * q, KG, { k: 0.01, rot: [-6, 0, 0] }).ball(
      'head',
      P(h, 0, 0.86, -0.08),
      [0.135 * q, 0.085 * q, 0.135 * q],
      KA,
      { k: 0.01 },
    );
    m.ball('head', P(h, 0, 0.66, 0.93), 0.032 * q, ZUM, { gl: 1, em: 0.4, k: 0 });
    // kâğıt sakal
    for (let i = 0; i < 5; i++)
      petal(m, 'head', P(h, (i - 2) * 0.2, -0.6, 0.8), [(i - 2) * 0.14, -1, 0.3], (0.23 - Math.abs(i - 2) * 0.035) * q, 0.09 * q, 0.35, i % 2 ? '#fff4dc' : '#ffffff', {
        up: [0, 0, 1],
        tip: 1,
        curve: 0.2,
      });
  });
  sub(m, 'tuy', 0.018, () => {
    for (const [x, L, c] of [
      [-0.35, 0.3, '#ff8a9a'],
      [0, 0.4, ZUM],
      [0.35, 0.3, '#ffd76a'],
    ])
      petal(m, 'head', P(h, x, 0.95, -0.2), [x * 1.2, 1, -0.45], L * q, 0.11 * q, 0.2, c, { curve: -0.22, cf: t => (t > 0.7 ? '#ffffff' : c), tip: 1 });
  });
  for (let i = 0; i < 3; i++)
    yildiz(
      m,
      'root',
      [
        [-0.5, 1.42, 0.1],
        [0.52, 1.36, 0.14],
        [0.1, 1.72, -0.1],
      ][i].map(x => x * q * 0.98),
      0.045 * q,
      '#ffe9a0',
      { em: 1 },
    );
  govde(m);
  yuz(m, h, { plan: 'spirit', ex: 0.4, ey: 0.02, es: 0.46, my: -0.42, mw: 0.36, ag: 'cat', ir: '#7a5ad0', goz: 'lady', lid: '#ffe4c8' });
};
Y(
  'masalik',
  'Masalık',
  'Bir Varmış',
  'isik golge',
  'denge',
  { ev: [62, 'kissahan'], hab: 'kaf' },
  'Sayfalarını kendisi okuyamaz, bu yüzden herkese sonunu sorar. Uyurken rüyaları kenarına resim olarak çıkar.',
  m => kitap(m, 0),
);
Y(
  'kissahan',
  'Kıssahan',
  'Bin Bir Sayfa',
  'isik golge',
  'buyucu',
  { hab: 'kaf' },
  'Kapağını açınca anlattığı yer etrafında belirir, dinleyen kendini masalın içinde bulur. En güzel yerinde durup "Gerisi yarına" demeye bayılır.',
  m => kitap(m, 1),
);

const grifon = (m, st) => {
  const K = ['#f0c884', '#e0a850'][st],
    B = '#fff8ea',
    KN = ['#fffaf0', '#fff4e0'][st],
    U = ['#8fd8c0', '#2fae8a'][st],
    A = '#ffb03d',
    k = dort(
      m,
      st
        ? { st: 2, q: 1.08, c: K, b: B, leg: K, foot: A, nc: KN, hc: KN, en: 1.0, bacak: 1.12, boyun: 1.06, hs: [1, 0.98, 0.98] }
        : { st: 0, q: 1.05, c: K, b: B, leg: K, foot: A, hc: KN, en: 1.04, bacak: 1.05, hs: [1.02, 0.98, 0.96] },
    ),
    h = k.h;
  gaga(m, h, st ? 'kanca' : 'kisa', A, { k: st ? 1.05 : 0.95, y: -0.2 });
  // kulak yerine tüy kulaklar ve sorguç
  kulak(m, h, 'tuy', KN, U, { k: st ? 1.1 : 0.95 });
  sub(m, 'gogus', 0.022, () => {
    const n = st ? 3 : 2;
    for (let r = 0; r < n; r++)
      for (let i = -2; i < 3; i++)
        petal(
          m,
          'chest',
          [i * 0.075 * k.q * (st ? 1.25 : 1), k.y + k.r * (0.95 - r * 0.42) - Math.abs(i) * 0.012, k.L * 0.9 + k.r * (0.62 + r * 0.16) - Math.abs(i) * 0.035],
          [i * 0.22, -1, 0.42],
          (st ? 0.2 : 0.12) * k.q,
          (st ? 0.12 : 0.08) * k.q,
          0.3,
          KN,
          { up: [0, 0.3, 1], cf: t => (t > 0.7 ? (r === n - 1 ? U : '#ffe4b0') : KN), k: 0.012 },
        );
    if (st)
      for (let i = 0; i < 7; i++)
        petal(m, 'neck', lerp(P(h, 0, 0.55, -0.85), [0, k.top - 0.01, k.L * 0.5], i / 6), [(i % 2 ? 1 : -1) * 0.35, 0.65, -1], 0.24, 0.11, 0.25, i % 2 ? KN : U, {
          k: 0.012,
        });
  });
  // kanatlar
  mir((s, n) =>
    st
      ? wing(m, s, n, [s * k.r * 0.72, k.y + k.r * 0.72, k.L * 0.45], 0.98, KN, U, { dir: [s * 0.9, 0.95, -0.35], N: 10, fw: 0.17, fl: 0.5, t: 1.3 })
      : wing(m, s, n, [s * k.r * 0.75, k.y + k.r * 0.55, 0.05], 0.3, KN, U, { dir: [s * 0.9, 0.62, -0.4], N: 6, fw: 0.075, fl: 0.55, t: 0.7 }),
  );
  // aslan kuyruğu: ucunda zümrüt tüy püskül
  const T0 = k.kuy,
    T = st
      ? [T0, add(T0, [0, 0.0, -0.24]), add(T0, [0, 0.16, -0.42]), add(T0, [0, 0.4, -0.44])]
      : [T0, add(T0, [0, 0.02, -0.12]), add(T0, [0, 0.12, -0.19]), add(T0, [0, 0.24, -0.19])];
  tail(m, 'hips', T, st ? [0.055, 0.045, 0.036, 0.03] : [0.038, 0.031, 0.026, 0.022], K, { k: 0.04 });
  sub(m, 'puskul', 0.02, () => {
    for (let i = 0; i < 7; i++)
      petal(m, 'tail3', add(T[3], [0, -0.02, 0]), [S((i / 7) * T2) * 0.5, 1, C((i / 7) * T2) * 0.5], st ? 0.24 : 0.14, st ? 0.1 : 0.06, 0.3, i % 2 ? U : KN, { tip: 1 });
  });
  if (st) {
    // alında zümrüt ve ince altın alınlık
    sub(m, 'alinlik', 0.018, () => {
      m.torus('head', P(h, 0, 0.42, 0), h.r[0] * 0.93, 0.016, '#f0c45a', { rot: [-14, 0, 0], gl: 1, k: 0 });
      m.ball('head', P(h, 0, 0.6, 0.86), [0.034, 0.045, 0.026], ZUM, { gl: 1, em: 0.6, k: 0 });
    });
  } else m.paint('ball', [P(h, 0, 0.72, 0.62), [0.075, 0.08, 0.07]], U, { soft: 0.012 });
  govde(m);
  yuz(m, h, {
    plan: 'quad',
    ex: 0.46,
    ey: 0.1,
    es: st ? 0.42 : 0.54,
    mouth: false,
    ir: ['#3fae8a', '#ffb03d'][st],
    goz: st ? 'fierce' : 'round',
    lid: KN,
    cheek: st ? 0 : 1,
    cy: -0.24,
    tilt: st ? -5 : 0,
  });
};
Y(
  'kartaslik',
  'Kartaslık',
  'Yarı Pati Yarı Pençe',
  'yel isik',
  'hizli',
  { ev: [64, 'kartaslan'], hab: 'kaf' },
  'Miyavlasa mı ötse mi karar veremez, ikisini birden yapınca hapşırık sanırlar. Ağaca tırmanmayı çok iyi bilir, inmeyi annesine bırakır.',
  m => grifon(m, 0),
);
Y(
  'kartaslan',
  'Kartaslan',
  'Doruk Nöbetçisi',
  'yel isik',
  'guclu',
  { hab: 'kaf' },
  "Kaf Dağı'nın kapısını bekler, masal bilmeyeni içeri almaz. Dostunu sırtına alınca bulutların üstünden usul usul geçer.",
  m => grifon(m, 1),
);

const basamak = (m, st) => {
  const T = ['#6fd8a8', '#3fc08a'][st],
    U = '#c8ffe4',
    G = '#f0c45a',
    q = st ? 1.45 : 1;
  m.cur.cell = 0.026 * Math.max(1, q * 0.85);
  const tas = (b, p, s, rot, c = T) =>
    sub(m, 'tas' + b, 0.0235 * Math.max(1, q * 0.85), () => {
      m.box(b, p, s, Math.min(...s) * 0.42, c, { rot, k: 0, gl: 0.7, em: 0.1 }).box(b, add(p, [0, s[1] * 0.92, 0]), [s[0] * 1.06, s[1] * 0.3, s[2] * 1.06], 0.012, U, {
        rot,
        k: 0,
        gl: 0.6,
        em: 0.25,
      });
    });
  if (!st) {
    // üç taş üst üste, hafif kaymış; en üstteki yüz
    m.bone('hips', 'root', [0, 0.16, 0]).bone('chest', 'hips', [0, 0.28, 0]).bone('head', 'chest', [0, 0.5, 0]).bone('tail1', 'hips', [0, 0.12, 0]);
    tas('tail1', [0.03, 0.13, -0.02], [0.17, 0.055, 0.14], [0, 14, 4]);
    tas('hips', [-0.03, 0.29, 0], [0.205, 0.06, 0.165], [0, -10, -4], '#5fc89a');
    const h = { p: [0, 0.525, 0], r: [0.25, 0.155, 0.2], b: 'head' };
    m.box('head', h.p, [0.245, 0.145, 0.195], 0.085, T, { k: 0, gl: 0.6, em: 0.08 }).box('head', [0, 0.655, 0], [0.225, 0.028, 0.18], 0.025, U, { k: 0.01, em: 0.2 });
    kume(m, 'head', [0.09, 0.66, -0.04], 4, 0.05, 0.17, 0.027, ZUM, { ac: 0.5 });
    petal(m, 'head', [-0.12, 0.67, 0.02], [-0.5, 1, 0.2], 0.15, 0.08, 0.25, '#9fe07a', { tip: 1 });
    mir((s, n) => {
      const p = [s * 0.33, 0.46, 0.06];
      m.bone('arm' + n, 'head', p);
      sub(m, 'el', 0.021, () => m.box('arm' + n, p, [0.05, 0.045, 0.05], 0.022, '#5fc89a', { k: 0, gl: 0.6, em: 0.1, rot: [10, 20 * s, 12 * s] }));
    });
    sub(m, 'isik', 0.018, () => {
      for (const [Y1, R0] of [
        [0.215, 0.13],
        [0.372, 0.15],
      ])
        m.torus('hips', [0, Y1, 0], R0, 0.0125, '#e8fff4', { em: 1, k: 0 });
    });
    govde(m);
    mir((s, n) => {
      m.decal('eye' + n, 'head', [s * 0.115, 0.535, 0.195], [s * 0.08, 0, 1], 0.135, 0.165);
      m.decal('cheek', 'head', [s * 0.19, 0.46, 0.185], [s * 0.2, 0, 1], 0.075, 0.05);
    });
    m.decal('mouth', 'head', [0, 0.45, 0.195], [0, 0, 1], 0.1, 0.07);
    m.meta = { plan: 'float', iris: '#2f8a6a', lid: T, eye: 'round', mouth: 'grin', heavy: 1 };
    return;
  }
  // gövdesi zümrüt sütun, çevresinde dönerek yükselen basamaklar, tepesinde kandilli kubbe
  const y0 = 0.3 * q;
  m.bone('hips', 'root', [0, y0, 0])
    .bone('chest', 'hips', [0, 0.55 * q, 0])
    .bone('head', 'chest', [0, 0.72 * q, 0])
    .bone('bal', 'hips', [0, y0, 0])
    .bone('tail1', 'hips', [0, y0 - 0.05 * q, 0]);
  const h = { p: [0, 0.82 * q, 0.01], r: [0.2 * q, 0.17 * q, 0.185 * q], b: 'head' };
  m.cap('chest', [0, 0.3 * q, 0], [0, 0.68 * q, 0], 0.085 * q, 0.12 * q, T, { k: 0.03, gl: 0.7, em: 0.1 }).box('head', h.p, h.r, 0.11 * q, T, {
    k: 0.03,
    gl: 0.6,
    em: 0.08,
  });
  kristal(m, 'tail1', [0, 0.32 * q, 0], [0, -1, 0], 0.24 * q, 0.07 * q, ZUM, { em: 0.4 });
  for (let i = 0; i < 9; i++) {
    const a = i * 0.72 + 0.62,
      R = 0.3 * q,
      yy = (0.12 + i * 0.062) * q,
      p = [S(a) * R, yy, C(a) * R];
    tas(i < 5 ? 'bal' : 'chest', p, [0.115 * q, 0.027 * q, 0.07 * q], [0, a * 57.3 + 90, 0], i % 2 ? '#5fd0a0' : T);
    if (i % 3 === 1)
      sub(m, 'mum', 0.0185, () =>
        m
          .cap(i < 5 ? 'bal' : 'chest', add(p, [S(a) * 0.09, 0.03, C(a) * 0.09]), add(p, [S(a) * 0.09, 0.1, C(a) * 0.09]), 0.022, 0.02, '#fff4dc', { k: 0 })
          .ball(i < 5 ? 'bal' : 'chest', add(p, [S(a) * 0.09, 0.135, C(a) * 0.09]), [0.021, 0.035, 0.021], '#ffc84a', { em: 1, k: 0 }),
      );
  }
  sub(m, 'kubbe', 0.021, () => {
    const c = [0, 1.0 * q, 0];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * T2 + 0.52;
      m.cap('head', add(c, [S(a) * 0.12 * q, -0.02 * q, C(a) * 0.12 * q]), add(c, [S(a) * 0.12 * q, 0.13 * q, C(a) * 0.12 * q]), 0.017 * q, 0.017 * q, U, {
        k: 0,
        em: 0.2,
      });
    }
    m.ball('head', add(c, [0, 0.055 * q, 0]), 0.05 * q, '#ffd76a', { em: 1, k: 0 });
    koni(m, 'head', add(c, [0, 0.12 * q, 0]), add(c, [0, 0.15 * q, 0]), 0.155 * q, 0.15 * q, G, { gl: 0.8 });
    m.ball('head', add(c, [0, 0.155 * q, 0]), [0.135 * q, 0.12 * q, 0.135 * q], T, { k: 0.004, gl: 0.8, em: 0.1 });
    m.cap('head', add(c, [0, 0.26 * q, 0]), add(c, [0, 0.35 * q, 0]), 0.016 * q, 0.012, G, { gl: 1, k: 0.01 }).ball('head', add(c, [0, 0.29 * q, 0]), 0.026 * q, G, {
      gl: 1,
      k: 0,
    });
  });
  mir((s, n) => {
    const p = [s * 0.4 * q, 0.8 * q, 0.1 * q];
    m.bone('arm' + n, 'head', p);
    sub(m, 'el', 0.024, () =>
      m
        .box('arm' + n, p, [0.07 * q, 0.06 * q, 0.07 * q], 0.03 * q, T, { k: 0, gl: 0.7, em: 0.1, rot: [10, 25 * s, 14 * s] })
        .torus('arm' + n, add(p, [0, 0.0, 0]), 0.085 * q, 0.012 * q, G, { gl: 1, k: 0, rot: [10, 0, 14 * s] }),
    );
  });
  govde(m);
  mir((s, n) => {
    m.decal('eye' + n, 'head', [s * 0.09 * q, 0.835 * q, h.p[2] + h.r[2]], [s * 0.1, 0, 1], 0.1 * q, 0.125 * q, { roll: s * -5 });
    m.decal('cheek', 'head', [s * 0.14 * q, 0.765 * q, h.p[2] + h.r[2] * 0.97], [s * 0.25, 0, 1], 0.06 * q, 0.04 * q);
  });
  m.decal('mouth', 'head', [0, 0.765 * q, h.p[2] + h.r[2]], [0, 0, 1], 0.08 * q, 0.055 * q);
  m.meta = { plan: 'float', iris: '#e8a02e', lid: T, eye: 'smug', mouth: 'cat', heavy: 1 };
};
Y(
  'basamik',
  'Basamık',
  'Yarım Merdiven',
  'tas yel',
  'dayanikli',
  { ev: [63, 'merdivan'], hab: 'kaf' },
  'Üstüne basılınca gıdıklanır, bu yüzden üçüncü basamakta herkes düşer. Büyüyünce göğe kadar uzamayı hayal eder.',
  m => basamak(m, 0),
);
Y(
  'merdivan',
  'Merdivan',
  'Göğe Çıkan',
  'tas yel',
  'dayanikli',
  { hab: 'kaf' },
  'Basamaklarını sayan her seferinde başka bir sayı bulur. Yarıda dönene kızmaz, sadece manzarayı anlatıp merakta bırakır.',
  m => basamak(m, 1),
);

Y(
  'aynacik',
  'Aynacık',
  'Güzel Söz Söyleyen',
  'buz isik',
  'buyucu',
  { r: 0.35, hab: 'kaf' },
  'Karşısına geçene o gün yaptığı en iyi şeyi gösterir. Kendi yüzünü hiç görememiştir, nasıl biri olduğunu hep sana sorar.',
  m => {
    const G = '#f0c45a',
      G2 = '#fff0b8',
      CAM = '#bfe8f8',
      q = 1.1,
      y = 0.64 * q,
      a = 0.225 * q,
      b = 0.265 * q;
    m.cur.cell = 0.0245;
    m.bone('hips', 'root', [0, y - 0.2 * q, 0])
      .bone('chest', 'hips', [0, y - 0.1, 0])
      .bone('head', 'chest', [0, y, 0])
      .bone('tail1', 'hips', [0, y - b - 0.05, 0])
      .bone('tail2', 'tail1', [0, y - b - 0.2 * q, 0]);
    m.ball('head', [0, y, 0.0], [a, b, 0.055 * q], CAM, { k: 0, gl: 1, em: 0.12 });
    // camın üstünden geçen ışık şeridi
    m.tint((x, Y, z) => {
      const t = (x * 0.9 + (Y - y) * 0.55) / q;
      return z > 0 && ((t > 0.11 && t < 0.15) || (t > 0.165 && t < 0.18)) ? [1, 1, 1, 0.9, 0.4] : null;
    });
    sub(m, 'cerceve', 0.0185, () => {
      const n = 30;
      for (let i = 0; i < n; i++) {
        const f = t => [S(t) * a * 1.06, y + C(t) * b * 1.06, 0];
        m.cap('head', f((i / n) * T2), f(((i + 1) / n) * T2), 0.032 * q, 0.032 * q, G, { k: 0.004, gl: 0.9 });
      }
      for (let i = 0; i < 14; i++) {
        const t = (i / 14) * T2 + 0.22;
        m.ball('head', [S(t) * a * 1.07, y + C(t) * b * 1.07, 0.03 * q], 0.0175 * q, i % 2 ? '#7fe8d0' : G2, { gl: 1, em: 0.25, k: 0 });
      }
      // tepelik: yelpaze yapraklar ve zümrüt
      for (let i = -2; i < 3; i++)
        petal(m, 'head', [i * 0.035 * q, y + b * 1.08, 0], [i * 0.42, 1, 0], (0.17 - Math.abs(i) * 0.025) * q, 0.075 * q, 0.4, G, {
          up: [0, 0, 1],
          cf: t => (t > 0.65 ? G2 : G),
          gl: 0.8,
        });
      m.ball('head', [0, y + b * 1.12, 0.035 * q], [0.03 * q, 0.036 * q, 0.022 * q], ZUM, { gl: 1, em: 0.5, k: 0 });
      // sap
      m.cap('tail1', [0, y - b * 1.03, 0], [0, y - b - 0.09 * q, 0], 0.045 * q, 0.026 * q, G, { k: 0.01, gl: 0.9 })
        .cap('tail1', [0, y - b - 0.09 * q, 0], [0, y - b - 0.2 * q, 0], 0.026 * q, 0.034 * q, '#8f6ad8', { k: 0, gl: 0.6 })
        .ball('tail2', [0, y - b - 0.235 * q, 0], 0.042 * q, G, { gl: 0.9, k: 0 });
      // fiyonk ve sarkan kurdeleler
      mir(s => {
        petal(m, 'tail1', [0, y - b - 0.07 * q, 0.03 * q], [s, 0.28, 0.2], 0.15 * q, 0.1 * q, 0.35, '#ff9ac0', { up: [0, 0.2, 1] });
        petal(m, 'tail1', [0, y - b - 0.08 * q, 0.03 * q], [s * 0.5, -1, 0.15], 0.2 * q, 0.06 * q, 0.3, '#ff9ac0', { up: [0, 0, 1], tip: 1, w0: 0.6 });
      });
      m.ball('tail1', [0, y - b - 0.07 * q, 0.04 * q], 0.027 * q, '#ff7aa8', { k: 0 });
    });
    // kıvrımlı altın kanatlar, ucunda buz tüyler
    mir((s, n) => {
      const p = [s * a * 1.12, y + 0.02 * q, -0.01];
      m.bone('wing' + n, 'head', p);
      sub(m, 'kanat', 0.0185, () => {
        for (let i = 0; i < 4; i++)
          petal(m, 'wing' + n, add(p, [0, 0.05 * q - i * 0.035 * q, 0]), [s, 0.8 - i * 0.48, -0.25], (0.27 - i * 0.035) * q, 0.095 * q, 0.22, '#e4f8ff', {
            up: [0, 0.2, 1],
            cf: t => (t > 0.7 ? '#8fd8f8' : '#e4f8ff'),
            em: 0.12,
          });
        m.ball('wing' + n, p, 0.036 * q, G, { gl: 0.9, k: 0 });
      });
    });
    govde(m);
    mir((s, n) => {
      m.decal('eye' + n, 'head', [s * 0.095 * q, y + 0.025 * q, 0.046 * q], [s * 0.12, 0, 1], 0.13 * q, 0.165 * q);
      m.decal('cheek', 'head', [s * 0.135 * q, y - 0.075 * q, 0.042 * q], [s * 0.15, -0.1, 1], 0.075 * q, 0.05 * q);
    });
    m.decal('mouth', 'head', [0, y - 0.095 * q, 0.05 * q], [0, -0.05, 1], 0.1 * q, 0.07 * q);
    m.meta = { plan: 'float', iris: '#4a8fd8', lid: CAM, eye: 'lady', mouth: 'cat' };
  },
);

// ================= EFSANELER =================
Y(
  'imbathan',
  'İmbathan',
  'Meltemin Efendisi',
  'yel isik',
  'hizli',
  { hab: 'ada', leg: 1, r: 0.03, asama: 4 },
  'Her akşamüstü esen serinlik onun esnemesidir. Bin yıldır adanın tepesinde uyur, güzel bir türkü duyunca tek gözünü açar.',
  m => {
    const q = 1.55,
      K = '#4fc0d0',
      B = '#fff8e4',
      Y1 = '#ffd98a',
      KP = '#ffffff';
    m.cur.cell = 0.034;
    // uzun kurdele gövde: başta yükselen, sırtta dalgalanan
    const N = 26,
      f = t => [
        S(t * 5.2) * 0.1 * q * t,
        (0.98 - 1.0 * t + 0.62 * S(Math.min(1, t * 1.12) * PI * 1.55 + 0.35) * (0.25 + 0.55 * t) + t * t * 0.62) * q,
        (0.5 - 1.75 * t) * q,
      ],
      rr = t => (0.05 + 0.115 * S(Math.min(1, 0.32 + t * 0.95) * PI * 0.86) ** 0.8) * q;
    const bon = t => (t < 0.12 ? 'neck' : t < 0.38 ? 'chest' : t < 0.58 ? 'hips' : t < 0.8 ? 'tail1' : 'tail2');
    m.bone('hips', 'root', f(0.5))
      .bone('chest', 'hips', f(0.38))
      .bone('neck', 'chest', f(0.14))
      .bone('head', 'neck', f(0.03))
      .bone('tail1', 'hips', f(0.58))
      .bone('tail2', 'tail1', f(0.8));
    for (let i = 0; i < N; i++) m.cap(bon(i / N), f(i / N), f((i + 1) / N), rr(i / N), rr((i + 1) / N), K, { k: 0.04 });
    m.tint((x, Yy, z) => {
      const t = Math.max(0, Math.min(1, (0.5 * q - z) / (1.75 * q))),
        c = f(t);
      return z < 0.5 * q && Yy < c[1] - rr(t) * 0.35 ? [...hex(B), 1] : z < 0.42 * q && S(t * 60) > 0.82 && Yy > c[1] - rr(t) * 0.3 ? [...hex('#8fe0e4'), 0.9] : null;
    });
    const n0 = f(0),
      h = { p: add(n0, [0, 0.13 * q, 0.12 * q]), r: [0.185 * q, 0.165 * q, 0.19 * q], b: 'head' };
    m.ball('head', h.p, h.r, K, { k: 0.07 });
    const b = burun(m, h, B, { w: 0.56, e: 0.4, l: 0.66, nw: 0.26 });
    // köpük yele: baştan sırta
    sub(m, 'yele', 0.029, () => {
      for (let i = 0; i < 16; i++) {
        const t = i / 15,
          u = t * 0.62,
          c = i < 2 ? P(h, 0, 0.75 - i * 0.2, -0.5 - i * 0.35) : f(u),
          k = (0.105 - t * 0.05) * q;
        m.ball(i < 2 ? 'head' : bon(u), add(c, [(i % 2 ? 1 : -1) * 0.035 * q, i < 2 ? 0.02 : rr(u) * 0.86, 0]), [k, k * 0.95, k], i % 3 === 2 ? '#d8f4ff' : KP, {
          k: 0.03,
        });
      }
      for (let i = 0; i < 5; i++) {
        const a = (i - 2) * 0.5;
        m.ball('head', P(h, S(a) * 0.62, 0.66 + C(a) * 0.3, -0.1), 0.068 * q, i % 2 ? '#d8f4ff' : KP, { k: 0.03 });
      }
    });
    sub(m, 'sus', 0.021, () => {
      mir((s, n) => {
        // arkaya kıvrılan altın boynuz, uzun bıyık, yaprak kulak
        m.chain(
          'head',
          [P(h, s * 0.42, 0.78, -0.1), P(h, s * 0.72, 1.35, -0.5), P(h, s * 0.62, 1.75, -1.15), P(h, s * 0.85, 2.05, -1.5)],
          [0.036 * q, 0.03 * q, 0.022 * q, 0.008],
          '#f0c45a',
          { gl: 0.8, k: 0.01 },
        );
        const by = t => P(h, s * (0.36 + 1.5 * S(t * 1.7)), -0.36 - 0.5 * S(t * PI * 1.25), 1.2 - 2.1 * t);
        for (let i = 0; i < 10; i++) m.cap('head', by(i / 10), by((i + 1) / 10), (0.0175 - i * 0.0011) * q, (0.0165 - i * 0.0011) * q, Y1, { k: 0.004 });
        m.bone('ear' + n, 'head', P(h, s * 0.8, 0.35, -0.3));
        petal(m, 'ear' + n, P(h, s * 0.8, 0.35, -0.3), [s, 0.35, -0.6], 0.3 * q, 0.14 * q, 0.25, KP, { cf: t => (t > 0.6 ? Y1 : KP), curve: -0.15 });
        // kurdele kanatlar
        const w = add(f(0.3), [s * rr(0.3) * 0.7, rr(0.3) * 0.45, 0]);
        m.bone('wing' + n, 'chest', w).bone('wing' + n + '2', 'wing' + n, add(w, [s * 0.42 * q, 0.24 * q, -0.1 * q]));
        for (let j = 0; j < 3; j++)
          m.sheet(
            u =>
              u < 0.4
                ? [['wing' + n, 1]]
                : [
                    ['wing' + n, 1.1 - u],
                    ['wing' + n + '2', u - 0.1],
                  ],
            17,
            5,
            (u, ww) => {
              const L = (0.95 - j * 0.17) * q,
                W = (0.17 - j * 0.025) * q * (0.35 + 0.75 * S(PI * (0.15 + u * 0.72)));
              return [w[0] + s * u * L * 0.82, w[1] + (0.42 - j * 0.2) * L * S(u * 2.0) + 0.05 * q * S(u * 7 + j), w[2] - u * L * (0.28 + j * 0.24) - ww * W + 0.05 * q];
            },
            (u, ww) => (ww > 0.78 || u > 0.92 ? Y1 : ww < 0.2 ? K : j % 2 ? '#d8f4ff' : KP),
            { th: () => 0.011, em: 0.08 },
          );
        // küçük bacaklar
        for (const [t, bb] of [
          [0.3, 'chest'],
          [0.62, 'tail1'],
        ]) {
          const p = add(f(t), [s * rr(t) * 0.7, -rr(t) * 0.55, 0]);
          m.cap(bb, p, add(p, [s * 0.05 * q, -0.12 * q, 0.03 * q]), 0.048 * q, 0.036 * q, K, { k: 0.02 });
          for (let i = -1; i < 2; i++)
            m.cap(bb, add(p, [s * 0.05 * q, -0.12 * q, 0.03 * q]), add(p, [(s * 0.05 + i * 0.045) * q, -0.17 * q, 0.09 * q]), 0.02 * q, 0.012 * q, Y1, { k: 0.008 });
        }
      });
    });
    // kuyruk ucunda açılan üç kurdele
    sub(m, 'kuyruk', 0.02, () => {
      for (let i = -1; i < 2; i++)
        petal(m, 'tail2', f(0.97), [i * 0.55, 0.5 + Math.abs(i) * -0.2, -1], 0.55 * q, 0.17 * q, 0.2, KP, {
          curve: i ? 0.12 : 0.3,
          cf: t => (t > 0.72 ? Y1 : t > 0.35 ? '#d8f4ff' : KP),
        });
    });
    govde(m);
    yuz(m, h, { b, plan: 'float', ir: '#e8a02e', ex: 0.5, ey: 0.14, es: 0.42, goz: 'sleepy', lid: K, isil: '#ffd98a', mw: 0.5, ag: 'cat', cheek: 1, cy: -0.14 });
  },
);

/** çizgi film gözlü küçük yan başlar için: beyaz, bebek ve ışıltı */
const kucukGoz = (m, bn, c, R, y, z, x, c2 = '#2a2030') => {
  m.ball(bn, add(c, [x, y, z]), [R * 1.12, R * 1.28, R * 0.6], '#ffffff', { k: 0, cs: 0.002, gl: 1 })
    .ball(bn, add(c, [x * 0.96, y - R * 0.05, z + R * 0.4]), [R * 0.72, R * 0.9, R * 0.36], c2, { k: 0, cs: 0.002, gl: 1 })
    .ball(bn, add(c, [x * 0.96 + R * 0.22, y + R * 0.32, z + R * 0.62]), R * 0.24, '#ffffff', { k: 0, cs: 0.002, em: 0.5 });
};
Y(
  'yedibas',
  'Yedibaş',
  'Yedi Ayrı Fikir',
  'tas koz',
  'can',
  { hab: 'derin', leg: 1, r: 0.03, asama: 4 },
  'Yedi başı var, yedisi de aynı anda başka şeyden bahseder. Karar vermesi yüz yıl sürdüğü için kimseye kötülük etmeye vakti kalmamış.',
  m => {
    const K = '#8a78c0',
      B = '#ffe0c0',
      SR = '#ff9a4a',
      k = dort(m, {
        st: 2,
        q: 1.22,
        c: K,
        b: B,
        leg: K,
        foot: '#6a589a',
        en: 1.32,
        boy: 1.0,
        bacak: 1.35,
        boyun: 1.16,
        bas: 0.86,
        one: 0.98,
        ense: 1.05,
        hs: [1.02, 0.92, 1.04],
      }),
      h = k.h,
      q = k.q,
      b = burun(m, h, B, { w: 0.6, e: 0.42, l: 0.58, nw: 0.26 });
    boynuz(m, h, 'kucuk', '#f0c45a', '#fff0c0', { k: 1.05 });
    const RNK = ['#5fb0c8', '#e88a8a', '#7fc08a', '#e8b84a', '#c88ad8', '#8fa0e0'];
    // altı yan baş: üç sıra, iki yana yelpaze
    let i = 0;
    for (const [x, yy, z, r, bn] of [
      [0.36, 1.36, 0.2, 0.135, 'ear'],
      [0.6, 1.02, 0.34, 0.125, 'arm'],
      [0.72, 0.62, 0.42, 0.112, 'wing'],
    ])
      mir((s, n) => {
        const c = [s * x * q, yy * q, z * q + 0.05],
          a = [s * k.r * 0.42, k.y + k.r * 0.5, k.L * 0.8],
          md = [s * x * 0.74 * q, lerp(a, c, 0.5)[1] + 0.02, a[2] + 0.0],
          cc = RNK[i++],
          R = r * q,
          bb = bn + n;
        m.bone(bb, 'chest', a);
        if (bn !== 'arm') m.bone(bb + '2', bb, md);
        const b2 = bn === 'arm' ? bb : bb + '2';
        m.chain([bb, b2, b2], [a, md, lerp(md, c, 0.6), c], [0.115 * q, 0.085 * q, 0.072 * q, 0.07 * q], K, { k: 0.04 });
        sub(m, 'baslar', 0.027, () => {
          m.ball(b2, c, [R, R * 0.92, R * 0.98], cc, { k: 0.03 }).ball(b2, add(c, [0, -R * 0.3, R * 0.68]), [R * 0.62, R * 0.44, R * 0.58], B, { k: 0.03 });
        });
        sub(m, 'yuzler', 0.0145, () => {
          const ucgen = i % 3;
          mir(t => {
            kucukGoz(m, b2, c, R * 0.25, R * 0.26, R * 0.84, t * R * 0.4);
            m.cap(b2, add(c, [t * R * 0.4, R * 0.78, -R * 0.05]), add(c, [t * R * (ucgen ? 0.62 : 0.4), R * 1.32, -R * 0.2]), R * 0.15, R * 0.05, '#f0c45a', {
              k: 0.006,
              gl: 0.7,
            });
            m.ball(b2, add(c, [t * R * 0.17, -R * 0.12, R * 1.2]), R * 0.055, '#6a4a5a', { k: 0 });
          });
          // her başın ağzı başka: açık, gülen, somurtan
          if (ucgen === 0) m.ball(b2, add(c, [0, -R * 0.46, R * 1.17]), [R * 0.17, R * 0.14, R * 0.08], '#8a3040', { k: 0 });
          else
            for (let j = -2; j < 3; j++)
              m.ball(b2, add(c, [j * R * 0.12, -R * (0.44 + (ucgen === 1 ? -1 : 1) * j * j * 0.022), R * (1.2 - j * j * 0.02)]), R * 0.05, '#6a3040', { k: 0.006 });
        });
      });
    // kuyruk, sırt plakaları, benekler
    kuyruk(m, 'uzunkalin', k.kuy, 1.35, K, SR);
    sirt(m, ['chest', 'hips', 'hips', 'tail1'], [0, k.top - 0.02, k.L * 0.35], [0, k.top - 0.12, -k.L - k.r * 0.7], 6, 0.24 * q, 0.2 * q, SR, { kav: 0.05 });
    m.paint(
      'ball',
      [
        [0, k.y - 0.02, k.L * 0.9 + k.r * 0.55],
        [k.r * 0.72, k.r * 0.95, k.r * 0.6],
      ],
      B,
      { soft: 0.02 },
    );
    leke(m, '#a898d8', [
      [[0.33, k.y + 0.16, -0.12], 0.06],
      [[0.35, k.y + 0.06, -0.3], 0.05],
      [[-0.34, k.y + 0.15, -0.05], 0.055],
      [[-0.34, k.y + 0.05, -0.28], 0.06],
      [[0.28, k.y + 0.24, -0.35], 0.045],
      [[-0.27, k.y + 0.24, -0.4], 0.05],
    ]);
    govde(m);
    yuz(m, h, { b, plan: 'quad', ir: '#e8902e', ex: 0.48, ey: 0.14, es: 0.46, goz: 'smug', lid: K, mw: 0.55, ag: 'grin', cy: -0.2, heavy: 1 });
  },
);

Y(
  'zumrutay',
  'Zümrütay',
  'Boynuzunda Gece',
  'isik tas',
  'denge',
  { hab: 'kaf', leg: 1, r: 0.03, asama: 4 },
  'Boynuzlarının arasında ayı taşır, yorulunca dağın ardına bırakır. Gece yolunu şaşıranlara bir yıldız ödünç verir, sabah geri ister.',
  m => {
    const K = '#e8f0f4',
      B = '#ffffff',
      k = dort(m, {
        st: 2,
        q: 1.14,
        c: K,
        b: B,
        leg: K,
        foot: '#1fa070',
        en: 0.9,
        bacak: 0.8,
        bac: 1.24,
        boyun: 1.34,
        bas: 0.82,
        one: 1.02,
        ense: 0.92,
        hs: [0.98, 0.96, 1.05],
      }),
      h = k.h,
      b = burun(m, h, B, { w: 0.46, e: 0.36, l: 0.72, nw: 0.24 });
    // gece mavisi sırt: benekler yıldız gibi
    m.tint((x, y, z, c, n) => (n[1] > 0.2 && y > k.y + 0.05 && z < k.L * 1.05 ? [...hex('#3a5a9a'), Math.min(1, (n[1] - 0.2) * 1.9)] : null), 'body');
    const R = seed(17);
    for (let i = 0; i < 24; i++) {
      const a = (R() - 0.5) * 2.0,
        z = (R() - 0.55) * 0.85;
      m.paint('ball', [[S(a) * k.r, k.y + C(a) * k.r, z], 0.014 + R() * 0.016], '#fff4c0', { soft: 0.004, em: 0.8 });
    }
    kulak(m, h, 'yan', K, '#a8f0d0', { k: 0.95 });
    // zümrüt çatallı boynuz
    sub(m, 'boynuz', 0.0225, () => {
      mir(s => {
        const p = [P(h, s * 0.36, 0.85, -0.1), P(h, s * 0.95, 1.7, -0.35), P(h, s * 1.75, 2.5, -0.25), P(h, s * 1.65, 3.7, 0.05), P(h, s * 1.1, 4.5, 0.25)];
        m.chain('head', p, [0.045, 0.043, 0.04, 0.034, 0.012], ZUM, { gl: 1, em: 0.28, k: 0.012 });
        const dal = (a, d, L) => {
          const e = add(a, mul(v.norm([s * d[0], d[1], d[2]]), L));
          m.cap('head', a, e, 0.034, 0.01, '#5fe8b0', { gl: 1, em: 0.3, k: 0.012 });
          return e;
        };
        const u = [
          dal(p[1], [0.2, 0.7, 0.75], 0.27),
          dal(p[2], [1, 0.35, 0.15], 0.3),
          dal(lerp(p[2], p[3], 0.55), [1, 0.75, -0.1], 0.28),
          dal(p[3], [0.7, 1, -0.3], 0.25),
        ];
        u.forEach((e, i) => {
          if (i !== 0) yildiz(m, 'head', add(e, [0, 0.055, 0]), 0.055, '#fff0b0', { em: 1 });
        });
        yildiz(m, 'head', add(p[4], [0, 0.05, 0]), 0.05, '#fff0b0', { em: 1 });
      });
    });
    // boynuzların arasında hilal
    sub(m, 'ay', 0.021, () => {
      const c = P(h, 0, 3.0, 0.0),
        Q = 0.17;
      m.ball('head', c, [Q, Q, 0.045], '#fff6d0', { em: 0.9, k: 0 }).ball('head', add(c, [0, 0.095, 0]), [Q * 0.86, Q * 0.86, 0.12], '#fff6d0', { neg: 1, k: 0.006 });
    });
    // zümrüt yapraklı yele, göğüs tüyü, kuyruk
    sub(m, 'yele', 0.024, () => {
      for (let i = 0; i < 10; i++) {
        const t = i / 9,
          p = lerp(P(h, 0, 0.8, -0.65), [0, k.top - 0.01, k.L * 0.35], t);
        for (const s of i % 2 ? [1] : [-1])
          petal(m, i < 6 ? 'neck' : 'chest', add(p, [s * 0.025, 0, 0]), [s * 0.75, 0.15, -1], 0.33 - t * 0.08, 0.13, 0.25, i % 3 ? '#2fae80' : '#a8f0d0', {
            curve: 0.22,
            k: 0.012,
            cf: u => (u > 0.72 ? ZUM2 : i % 3 ? '#2fae80' : '#7fe0b8'),
          });
      }
      for (let i = -1; i < 2; i++)
        petal(m, 'chest', [i * 0.06, k.y + k.r * 0.75, k.L * 0.9 + k.r * 0.72], [i * 0.3, -1, 0.35], 0.27 - Math.abs(i) * 0.05, 0.12, 0.3, B, {
          up: [0, 0, 1],
          tip: 1,
          k: 0.02,
        });
      m.bone('tail1', 'hips', k.kuy);
      for (let i = 0; i < 5; i++)
        petal(m, 'tail1', k.kuy, [(i - 2) * 0.24, 0.35 - Math.abs(i - 2) * 0.12, -1], 0.34, 0.12, 0.28, i % 2 ? '#2fae80' : '#7fe0b8', {
          curve: 0.25,
          cf: u => (u > 0.7 ? ZUM2 : i % 2 ? '#2fae80' : '#7fe0b8'),
        });
    });
    // toynaklarda kristal
    for (const [nm, z] of [
      ['legF', 1],
      ['legB', -1],
    ])
      mir((s, n) => {
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * T2 + 0.6;
          kristal(m, nm + n + '2', [s * 0.13 * k.q * 0.9 + S(a) * 0.05, 0.14, z * k.L * 0.95 + C(a) * 0.05], [S(a) * 0.8, 0.8, C(a) * 0.8], 0.09, 0.018, ZUM, {});
        }
      });
    govde(m);
    yuz(m, h, { b, plan: 'quad', ir: '#2fae80', ex: 0.52, ey: 0.12, es: 0.44, goz: 'lady', lid: K, isil: '#d8ffe8', mw: 0.36, cy: -0.18 });
  },
);

/** Ak Sis'in reisi: yüzü silinmiş, elinde kimsenin hatırlamadığı fener */
Y(
  'unutus',
  'Unutuş',
  "Ak Sis'in Reisi",
  'golge isik',
  'buyucu',
  { hab: 'kaf', leg: 1, r: 0.03, asama: 4 },
  'Herkes onu unutunca o da kendi yüzünü unutmuş. Kötü değildir aslında, yalnızca adını söyleyecek birini bekler.',
  m => {
    const A = '#f4f6fb',
      G = '#c4c8dc',
      L = '#e0d8f0',
      q = 1.75,
      y = 0.86 * q;
    m.cur.cell = 0.036;
    m.bone('hips', 'root', [0, y - 0.22 * q, 0])
      .bone('chest', 'hips', [0, y, 0])
      .bone('neck', 'chest', [0, y + 0.13 * q, 0])
      .bone('head', 'neck', [0, y + 0.2 * q, 0.02 * q]);
    const h = { p: [0, y + 0.29 * q, 0.04 * q], r: [0.155 * q, 0.18 * q, 0.15 * q], b: 'head' };
    // pelerin gövde
    m.cap('chest', [0, y + 0.11 * q, -0.01 * q], [0, y - 0.2 * q, -0.02 * q], 0.12 * q, 0.2 * q, A, { k: 0.06 }).cap(
      'hips',
      [0, y - 0.16 * q, -0.02 * q],
      [0, y - 0.42 * q, -0.04 * q],
      0.2 * q,
      0.255 * q,
      A,
      { k: 0.05 },
    );
    m.ball('head', h.p, h.r, '#ffffff', { k: 0.03, em: 0.1 });
    m.tint((x, Yy, z) => (Yy < y - 0.12 * q ? [...hex(G), Math.min(0.85, (y - 0.12 * q - Yy) / (0.42 * q))] : null), 'body');
    // silgiyle silinmiş gibi duran göz ve ağız izleri
    const R = seed(23);
    mir(s => {
      for (let i = 0; i < 5; i++)
        m.paint('ball', [P(h, s * (0.36 + (R() - 0.5) * 0.2), 0.1 + (R() - 0.5) * 0.2, 0.92), [0.036 * q, 0.017 * q, 0.05 * q]], i % 2 ? '#c4c0d8' : '#d8d4e8', {
          soft: 0.018,
        });
      m.paint('ball', [P(h, s * 0.4, 0.08, 0.92), [0.024 * q, 0.012 * q, 0.05 * q]], '#a8a4c4', { soft: 0.012 });
    });
    for (let i = 0; i < 4; i++) m.paint('ball', [P(h, (i - 1.5) * 0.14, -0.42 + (i % 2) * 0.05, 0.92), [0.03 * q, 0.011 * q, 0.05 * q]], '#ccc8de', { soft: 0.014 });
    // başlık: yüzü çevreleyen derin kukuleta, tepesi sis gibi uçuşur
    sub(m, 'kukuleta', 0.033, () => {
      m.ball('head', P(h, 0, 0.12, -0.28), [0.215 * q, 0.235 * q, 0.2 * q], A, { k: 0.03 }).ball('head', P(h, 0, -0.02, 0.75), [0.165 * q, 0.195 * q, 0.2 * q], G, {
        neg: 1,
        k: 0.05,
      });
      m.chain('head', [P(h, 0, 1.15, -0.5), P(h, 0.05, 1.62, -1.0), P(h, -0.05, 1.72, -1.85), P(h, 0.05, 1.3, -2.5)], [0.12 * q, 0.085 * q, 0.05 * q, 0.012], A, {
        k: 0.08,
      });
      m.torus('neck', [0, y + 0.12 * q, 0], 0.13 * q, 0.05 * q, A, { k: 0.05, sy: 0.9 });
    });
    // yarım kalmış hale: kopuk parçalar
    sub(m, 'hale', 0.024, () => {
      const c = P(h, 0, 0.75, -1.5);
      for (const [a0, a1] of [
        [-1.9, -1.25],
        [-0.95, -0.2],
        [0.15, 1.0],
        [1.4, 1.85],
      ])
        for (let i = 0; i < 6; i++) {
          const g = t => {
            const a = a0 + (a1 - a0) * t;
            return add(c, [S(a) * 0.37 * q, C(a) * 0.37 * q, 0]);
          };
          m.cap('head', g(i / 6), g((i + 1) / 6), 0.017 * q, 0.017 * q, '#e8e0ff', { em: 0.65, k: 0 });
        }
    });
    // geniş kollu uzun kollar
    mir((s, n) => {
      const a = [s * 0.13 * q, y + 0.06 * q, 0],
        e = [s * 0.31 * q, y - 0.1 * q, 0.06 * q],
        f = [s * 0.36 * q, y - 0.26 * q, 0.2 * q];
      m.bone('arm' + n, 'chest', a).bone('arm' + n + '2', 'arm' + n, e);
      m.cap('arm' + n, a, e, 0.065 * q, 0.065 * q, A, { k: 0.04 }).cap('arm' + n + '2', e, f, 0.07 * q, 0.1 * q, A, { k: 0.03 });
      sub(m, 'el', 0.021, () => {
        for (let i = 0; i < 4; i++)
          m.chain(
            'arm' + n + '2',
            [
              add(f, [s * (i - 1.5) * 0.028 * q, -0.03 * q, 0.05 * q]),
              add(f, [s * (i - 1.5) * 0.042 * q, -0.1 * q, 0.11 * q]),
              add(f, [s * (i - 1.5) * 0.045 * q, -0.16 * q, 0.12 * q]),
            ],
            [0.022 * q, 0.018 * q, 0.009 * q],
            '#ffffff',
            { k: 0.008, em: 0.1 },
          );
      });
      sub(m, 'yen', 0.024, () => {
        for (let i = 0; i < 4; i++)
          petal(m, 'arm' + n + '2', add(f, [s * (i - 1.5) * 0.045 * q, 0, -0.04 * q]), [s * 0.12, -1, -0.25], (0.3 - i * 0.03) * q, 0.1 * q, 0.3, i % 2 ? L : A, {
            up: [0, 0, 1],
            tip: 1,
            k: 0.02,
          });
      });
    });
    etek(m, { n: 13, y: y - 0.36 * q, R: 0.22 * q, L: 0.46 * q, w: 0.19 * q, c: G, c2: L, tip: 1, ac: 0.42, degis: 1, cell: 0.026 });
    // göğsünde sönmüş fener ve çevresinde adları silinmiş boş kâğıtlar
    sub(m, 'fener', 0.0205, () => {
      m.bone('lamp', 'chest', [0, y - 0.0 * q, 0.16 * q]);
      const c = [0, y - 0.13 * q, 0.235 * q];
      m.cap('lamp', [0, y + 0.07 * q, 0.12 * q], add(c, [0, 0.075 * q, 0]), 0.011 * q, 0.011 * q, '#9a98b0', { k: 0 }).ball(
        'lamp',
        c,
        [0.047 * q, 0.055 * q, 0.047 * q],
        '#d4d8e8',
        { gl: 1, k: 0 },
      );
      koni(m, 'lamp', add(c, [0, 0.045 * q, 0]), add(c, [0, 0.078 * q, 0]), 0.052 * q, 0.022 * q, '#8a88a4', { gl: 0.5 });
      koni(m, 'lamp', add(c, [0, -0.068 * q, 0]), add(c, [0, -0.042 * q, 0]), 0.046 * q, 0.05 * q, '#8a88a4', { gl: 0.5 });
      for (let i = 0; i < 4; i++)
        m.cap(
          'lamp',
          add(c, [S(i * 1.57 + 0.78) * 0.045 * q, 0.05 * q, C(i * 1.57 + 0.78) * 0.045 * q]),
          add(c, [S(i * 1.57 + 0.78) * 0.045 * q, -0.05 * q, C(i * 1.57 + 0.78) * 0.045 * q]),
          0.0085 * q,
          0.0085 * q,
          '#8a88a4',
          { k: 0 },
        );
    });
    sub(m, 'kagit', 0.024, () => {
      for (const [x, yy, z, r0] of [
        [0.5, 0.42, 0.1, 20],
        [-0.52, 0.28, 0.16, -25],
        [0.56, -0.3, -0.05, 40],
        [-0.5, -0.36, 0.06, 10],
        [-0.3, 0.62, -0.2, 65],
      ])
        m.box('hips', [x * q, y + yy * q, z * q], [0.052 * q, 0.068 * q, 0.016], 0.008, '#ffffff', { rot: [r0 * 0.6, r0 * 1.5, r0], k: 0, em: 0.18 });
    });
    govde(m);
    m.meta = { plan: 'spirit', iris: '#c4c0d8', lid: '#ffffff', eye: 'sleepy', heavy: 1 };
  },
);

Y(
  'vefakus',
  'Vefakuş',
  'Hatırlayan',
  'isik yel',
  'denge',
  { hab: 'kaf', leg: 1, r: 0.03 },
  'Adını söyleyen ilk dostu sensin, o yüzden seni bir daha hiç unutmaz. Boynundaki fener, birisi hatırlandıkça biraz daha parlar.',
  m => {
    const W1 = '#ffffff',
      L = '#d8d0f4',
      G = '#ffd76a',
      k = kus(m, { st: 0, q: 1.12, c: W1, b: '#fff8e8', a: '#c8b8e8', kc: W1, ku: L, kq: 0.55, bas: 1.06 }),
      h = k.h;
    gaga(m, h, 'kisa', '#ffc45a', { k: 0.62, y: -0.22 });
    // unutuşun kukuletasından kalan sis perçem
    sub(m, 'percem', 0.019, () => {
      for (let i = 0; i < 4; i++)
        petal(
          m,
          'head',
          P(h, (i - 1.5) * 0.08, 0.92, -0.05),
          [(i - 1.5) * 0.3, 1, -0.55 - i * 0.12],
          (0.27 - Math.abs(i - 1.5) * 0.04) * k.q,
          0.085 * k.q,
          0.3,
          i % 2 ? L : W1,
          { curve: -0.3, tip: 1, cf: t => (t > 0.7 ? '#b8a8e8' : i % 2 ? L : W1) },
        );
    });
    // uzun kurdele kuyruk
    sub(m, 'kuyruk', 0.019, () => {
      m.bone('tail1', 'hips', k.kuy);
      for (let i = -1; i < 2; i++)
        petal(m, 'tail1', k.kuy, [i * 0.45, 0.45 - Math.abs(i) * 0.25, -1], (0.42 - Math.abs(i) * 0.08) * k.q, 0.1 * k.q, 0.25, W1, {
          curve: 0.22,
          cf: t => (t > 0.78 ? G : t > 0.45 ? L : W1),
          k: 0.02,
        });
    });
    // yanakta altın çiller: silinen gözyaşı izleri ışığa dönmüş
    leke(m, G, [
      [P(h, 0.62, -0.2, 0.74), 0.012],
      [P(h, 0.72, -0.12, 0.66), 0.01],
      [P(h, -0.62, -0.2, 0.74), 0.012],
      [P(h, -0.72, -0.12, 0.66), 0.01],
      [P(h, 0, 0.62, 0.8), 0.02],
    ]);
    // boyunda yanan küçük fener
    sub(m, 'fener', 0.016, () => {
      m.bone('lamp', 'chest', [0, 0.42 * k.q, 0.18 * k.q]);
      const c = [0, 0.285 * k.q, 0.235 * k.q];
      m.torus('chest', [0, 0.425 * k.q, 0.01], 0.17 * k.q, 0.016 * k.q, '#8f6ad8', { rot: [16, 0, 0], k: 0 });
      m.ball('lamp', c, [0.042 * k.q, 0.05 * k.q, 0.042 * k.q], '#fff0b0', { em: 1, k: 0 });
      koni(m, 'lamp', add(c, [0, 0.036 * k.q, 0]), add(c, [0, 0.072 * k.q, 0]), 0.048 * k.q, 0.018 * k.q, '#e0a83a', { gl: 0.8 });
      koni(m, 'lamp', add(c, [0, -0.062 * k.q, 0]), add(c, [0, -0.038 * k.q, 0]), 0.042 * k.q, 0.046 * k.q, '#e0a83a', { gl: 0.8 });
      m.torus('lamp', add(c, [0, 0.082 * k.q, 0]), 0.016 * k.q, 0.007, '#e0a83a', { rot: [90, 0, 0], k: 0 });
    });
    govde(m);
    yuz(m, h, { plan: 'bird', ex: 0.45, ey: 0.06, es: 0.54, mouth: false, ir: '#8f6ad8', isil: G, lid: W1, goz: 'round', cy: -0.26 });
  },
);
