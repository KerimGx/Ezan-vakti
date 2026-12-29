// Derin Şehir'in eşyaları: tüfe oyulmuş ev yüzleri, taş kapı, kule, kitaplık ve ambarlar. Ön yüz +z yönüdür
import { Geo, rng, mixc } from '../kit.js';
import { memo } from '../props.js';
import { kemer } from '../yore.js';
import { kuleBasi, sark, halat } from './esya.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  T2 = PI * 2,
  G = () => Object.assign(new Geo(), { huy: 'kaya' });
const TUF = ['#dcb98c', '#d2ac7e', '#e4c598', '#cfa678'],
  KOYU = '#4a2f28',
  AC = '#f0d6ac',
  W1 = '#a8703f',
  W2 = '#7a4f38';
/** kemerli çokgen noktaları */
const kem = (w, h, n = 8) => {
  const P = [
    [-w / 2, 0],
    [w / 2, 0],
  ];
  for (let i = 0; i <= n; i++) {
    const a = (PI * i) / n;
    P.push([(w / 2) * C(a), h - w / 2 + (w / 2) * S(a)]);
  }
  return P;
};
/** oyuk: koyu ya da içi aydınlık kemerli girinti */
const oyuk = (g, x, y, z, w, h, c = KOYU, em = 0, fr = AC) => {
  g.face(
    kem(w + 0.26, h + 0.14).map(([a, b]) => [x + a, y + b, z + 0.02]),
    fr,
  );
  g.face(
    kem(w, h).map(([a, b]) => [x + a, y + b, z + 0.035]),
    c,
    { em, cs: undefined },
  );
};
const kandil = (g, x, y, z) => {
  g.rod([x, y, z], [x, y + 0.02, z + 0.24], 0.02, 0.02, 4, '#c98a3a');
  g.cyl(x, y - 0.05, z + 0.26, 0.05, 0.1, 0.09, 7, '#c98a3a', { gl: 0.7 });
  g.blob(x, y + 0.13, z + 0.26, [0.055, 0.1, 0.055], '#ffc04a', { seg: 5, rows: 4, am: 0, em: 1 });
};
/** kaya yüzüne oyulmuş ev: 3,5 m en, H boy; ortası (0,0), yüzü z=0,65 */
export const cephe = (v = 0, H = 5.4) =>
  memo('cephe' + v + '_' + H, () => {
    const g = G(),
      r = rng(v * 13 + 5),
      c = TUF[v % 4],
      z = 0.65,
      kat = H > 4.5;
    g.box(0, -0.9, 0, 3.7, H + 0.9, 1.3, c, { ao: 0.82, top: AC });
    // düzensiz sıva ve katman izleri
    for (let i = 0; i < 5; i++) g.box((r() - 0.5) * 2.6, 0.3 + r() * (H - 1), z - 0.02, 0.5 + r() * 0.8, 0.1 + r() * 0.2, 0.07, mixc(c, '#b08258', 0.35));
    g.box(0, H - 0.1, 0.12, 3.8, 0.26, 1.4, AC, { top: '#e8cda0' });
    if (kat) {
      g.box(0, 2.62, 0.08, 3.74, 0.16, 1.3, AC);
      for (let i = 0; i < 9; i++) g.box(-1.6 + i * 0.4, 2.44, z + 0.03, 0.18, 0.18, 0.1, mixc(c, '#8a5a3c', 0.25));
    }
    const k = v % 5,
      kapiC = ['#3f8f8a', '#a8503a', '#5a6fa8', '#8f5f3a', '#4f7f4f'][(v * 3) % 5];
    if (k === 0) {
      kemer(g, -0.8, 0.02, z, 0.95, 1.8, 0, { kapi: kapiC, fr: AC, cift: '#c79a6c' });
      oyuk(g, 0.85, 0.85, z, 0.62, 0.95, '#ffb65a', 0.85);
      if (kat) for (const x of [-1.05, 0, 1.05]) oyuk(g, x, 3.2, z, 0.56, 1.15, x ? '#ffb65a' : KOYU, x ? 0.8 : 0);
      if (kat)
        g.box(0, 2.95, z + 0.12, 0.9, 0.62, 0.06, '#b8392f')
          .box(0, 3.1, z + 0.16, 0.86, 0.1, 0.03, '#f0c25a')
          .box(0, 3.34, z + 0.16, 0.86, 0.06, 0.03, '#2f6f8f');
    } else if (k === 1) {
      oyuk(g, 0, 0.02, z, 2.2, 2.2, KOYU);
      g.box(0, 0.05, z + 0.05, 2.0, 0.42, 0.3, AC);
      for (const x of [-0.66, -0.05, 0.6]) {
        g.lathe(
          [
            [0.12, 0.46],
            [0.24, 0.7],
            [0.2, 0.96],
            [0.1, 1.06],
            [0.13, 1.14],
          ],
          8,
          ['#c8754a', '#a8583a', '#d99a5a'][Math.round(x * 2 + 1.4)],
          { x, z: z + 0.08 },
        );
      }
      if (kat) for (let i = 0; i < 12; i++) oyuk(g, -1.25 + (i % 6) * 0.5, 3.1 + ((i / 6) | 0) * 0.72, z, 0.24, 0.36, KOYU, 0, i % 5 ? AC : '#fffaf0');
    } else if (k === 2) {
      for (let i = 0; i < 7; i++) g.box(1.35 - i * 0.36, 0, z + 0.3, 0.38, 0.36 * (i + 1), 0.62, mixc(c, '#ffffff', 0.12));
      g.box(-1.3, 2.36, z + 0.42, 1.2, 0.16, 0.86, W1);
      kemer(g, -1.2, 2.56, z, 0.85, 1.6, 0, { kapi: kapiC, fr: AC });
      oyuk(g, -1.15, 0.6, z, 0.7, 1.2, '#ffb65a', 0.8);
      if (kat) oyuk(g, 0.6, 3.2, z, 0.8, 1.2, KOYU);
      for (const x of [-1.86, -1.3, -0.74]) g.rod([x, 2.5, z + 0.8], [x, 3.2, z + 0.8], 0.035, 0.035, 4, W2);
      g.rod([-1.9, 3.2, z + 0.8], [-0.7, 3.2, z + 0.8], 0.04, 0.04, 4, W2);
    } else if (k === 3) {
      for (const x of [-1.2, 0, 1.2]) {
        oyuk(g, x, 0.1, z, 0.86, 2.1, x ? mixc(c, '#8a5a3c', 0.4) : KOYU);
        if (x) kandil(g, x, 1.2, z);
      }
      for (const x of [-1.8, -0.6, 0.6, 1.8]) g.cyl(x * 0.98, 0, z + 0.02, 0.13, 0.11, 2.2, 7, AC).box(x * 0.98, 2.16, z + 0.02, 0.34, 0.16, 0.34, AC);
      if (kat) {
        oyuk(g, 0, 3.05, z, 1.3, 1.5, '#ffb65a', 0.75);
        g.box(0, 3.05, z + 0.05, 0.07, 1.4, 0.05, W2).box(0, 3.7, z + 0.05, 1.3, 0.07, 0.05, W2);
        for (const x of [-1.3, 1.3]) oyuk(g, x, 3.4, z, 0.4, 0.7, KOYU);
      }
    } else {
      const q = ['#c8443a', '#2f8f8a', '#e0a03a'][v % 3];
      oyuk(g, -0.35, 0.75, z, 2.1, 1.65, '#ffb65a', 0.55);
      g.box(-0.35, 0, z + 0.22, 2.3, 0.78, 0.46, W1, { top: '#c9965f' });
      for (let i = 0; i < 6; i++) {
        const x = -1.4 + i * 0.42,
          K = [
            [x - 0.21, 2.36, z + 0.05],
            [x - 0.21, 2.02, z + 0.95],
            [x + 0.21, 2.02, z + 0.95],
            [x + 0.21, 2.36, z + 0.05],
          ];
        g.face(K, i % 2 ? '#fff4dc' : q).face([...K].reverse(), i % 2 ? '#e6d6b8' : mixc(q, '#000000', 0.2));
      }
      for (let i = 0; i < 5; i++) g.blob(-1.2 + i * 0.42, 0.88, z + 0.24, [0.13, 0.1, 0.13], ['#e2573a', '#f0b03f', '#8fb04a'][i % 3], { seg: 6, rows: 4, am: 0 });
      kandil(g, 1.35, 1.5, z);
      if (kat) for (const x of [-1, 0.4]) oyuk(g, x, 3.25, z, 0.66, 1.0, x > 0 ? KOYU : '#ffb65a', x > 0 ? 0 : 0.8);
    }
    return g;
  });
/** sokak kenarı: oyma korkuluk */
export const korkuluk = (L = 2.4) =>
  memo('korkuluk' + L, () => {
    const g = G();
    g.box(0, -0.5, 0, L, 0.82, 0.24, '#d2ac7e', { top: AC });
    for (const s of [-1, 1]) g.box((s * L) / 2, -0.5, 0, 0.32, 1.14, 0.34, '#dcb98c', { top: AC });
    for (let i = 0; i < 3; i++) g.box(-L * 0.28 + i * L * 0.28, 0.02, 0.13, 0.3, 0.2, 0.02, '#a87a54');
    return g;
  });
/** salon ağızlarındaki büyük oyma kemer: W açıklık, toplam en ve boy verilir */
export const oymaKemer = (w = 4.4, T = 8.6, H = 7.4, d = 1.5) =>
  memo('oymaK' + [w, T, H, d], () => {
    const g = G(),
      c = '#d2ac7e',
      n = 10,
      h = 4.6,
      P = kem(w, h, n).slice(2),
      z = d / 2;
    for (const s of [-1, 1]) {
      const X = (s * (w / 2 + T / 2)) / 2;
      g.box(X, -1, 0, T / 2 - w / 2, H + 1, d, c, { top: AC });
      g.cyl(s * (w / 2 + 0.32), 0, z + 0.05, 0.26, 0.22, h - w / 2, 8, AC);
      g.box(s * (w / 2 + 0.32), h - w / 2 - 0.05, z + 0.05, 0.7, 0.26, 0.6, AC);
      g.box(s * (w / 2 + 0.32), -0.1, z + 0.05, 0.72, 0.3, 0.62, AC);
      kandil(g, s * (w / 2 + 1.05), 1.9, z);
    }
    for (let i = 0; i < n; i++) {
      const [a, b] = P[i],
        [e, f] = P[i + 1];
      for (const s of [1, -1]) {
        const K = [
          [a, b, s * z],
          [a, H, s * z],
          [e, H, s * z],
          [e, f, s * z],
        ];
        g.face(s > 0 ? K : [...K].reverse(), c);
      }
      g.face(
        [
          [a, b, z],
          [e, f, z],
          [e, f, -z],
          [a, b, -z],
        ],
        '#b98c66',
      );
      const m = (i + 0.5) / n,
        q = m * PI,
        R = w / 2 + 0.36;
      g.box(C(q) * R, h - w / 2 + S(q) * R - 0.2, z + 0.06, 0.4, 0.4, 0.24, i % 2 ? '#a8694a' : AC);
    }
    g.box(0, H - 0.1, 0, T, 0.4, d + 0.3, AC);
    // orta madalyon: sekiz kollu yıldız ve kuş yuvaları
    for (const q of [0, PI / 4]) {
      const y = 5.9,
        s = 0.62;
      g.face(
        [0, 1, 2, 3].map(i => [C(q + (i * PI) / 2) * s, y + S(q + (i * PI) / 2) * s, z + 0.05 + q * 0.02]),
        q ? '#3f9f98' : '#f0b84a',
      );
    }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) oyuk(g, s * (1.3 + i * 0.62), 5.5, z, 0.34, 0.56, KOYU);
    return g;
  });
/** değirmen taşı kapı: yuvasında duran dev taş teker */
export const tasKapi = () =>
  memo('tasKapi', () => {
    const g = G(),
      R = 2.05;
    const t = G();
    t.cyl(0, -0.3, 0, R, R, 0.6, 22, '#b9ada0', { top: '#cabfb2' });
    t.lathe(
      [
        [R * 0.98, 0.31],
        [R * 0.8, 0.36],
        [R * 0.72, 0.31],
      ],
      22,
      '#a3968a',
    );
    t.lathe(
      [
        [R, -0.3],
        [0.001, -0.3],
      ].reverse(),
      22,
      '#b0a497',
    );
    t.cyl(0, 0.25, 0, 0.42, 0.36, 0.14, 12, '#8f8276', { top: '#4a3f3a' });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * T2;
      t.box(S(a) * 1.05, 0.3, C(a) * 1.05, 0.09, 0.05, 1.0, '#8f8276', { ry: a });
    }
    g.add(t, { y: R - 0.15, rx: PI / 2 });
    g.box(0, -0.6, 0, 4.9, 0.66, 1.1, '#a3764f', { top: '#c49a6c' });
    g.box(0, 0, -0.62, 4.9, 1.1, 0.3, '#c99c70', { top: AC });
    return g;
  });
/** şehrin ortasındaki sütun kule: dıştan dolanan taş basamaklar, tepede fener */
export const derinKule = () =>
  memo('derinKule', () => {
    const g = G(),
      H = 12.6,
      R = t => 2.15 - 0.5 * t - 0.16 * S(t * PI);
    g.cyl(0, -0.8, 0, 3.2, 2.9, 1.2, 12, '#b98c66', { top: '#dcbf94' });
    for (let i = 0; i < 9; i++) {
      const a = i / 9,
        b = (i + 1) / 9;
      g.cyl(0, 0.3 + H * a, 0, R(a), R(b), H / 9 + 0.01, 14, TUF[i % 4], { cap: false, aof: () => 0.8 + a * 0.2 });
      g.cyl(0, 0.28 + H * b, 0, R(b) + 0.1, R(b) + 0.1, 0.12, 14, i % 3 === 2 ? '#3f9f98' : AC);
    }
    for (let i = 0; i < 46; i++) {
      const t = i / 46,
        a = 0.6 + t * T2 * 1.9;
      g.box(S(a) * (R(t) + 0.32), 0.3 + H * 0.93 * t, C(a) * (R(t) + 0.32), 0.52, 0.17, 0.78, i % 2 ? '#c99c70' : AC, { ry: a });
      if (i % 5 === 2)
        g.rod([S(a) * (R(t) + 0.66), 0.4 + H * 0.93 * t, C(a) * (R(t) + 0.66)], [S(a) * (R(t) + 0.66), 1.2 + H * 0.93 * t, C(a) * (R(t) + 0.66)], 0.03, 0.03, 4, W2);
    }
    for (let i = 0; i < 9; i++) {
      const a = 2.4 + i * 1.33,
        t = 0.16 + i * 0.085,
        q = G();
      oyuk(q, 0, 0, 0, 0.46, 0.9, i % 3 ? '#ffb65a' : KOYU, i % 3 ? 0.85 : 0);
      g.add(q, { x: S(a) * (R(t) + 0.02), y: H * t, z: C(a) * (R(t) + 0.02), ry: a });
    }
    kuleBasi(g, 0.3 + H, 1.45, { ah: '#8a5a3a', tas: AC, cat: '#3f9f98', cat2: '#5fc6b8' });
    g.box(0, 0.35, 2.1, 1.5, 2.2, 0.5, AC);
    kemer(g, 0, 0.4, 2.36, 0.95, 1.8, 0, { kapi: '#3f8f8a', fr: '#f6e2bc' });
    g.box(0, 0.1, 2.75, 1.6, 0.3, 0.8, '#c99c70');
    return g;
  });
/** oyma sütun: başlıklı, bilezikli */
export const oymaSutun = (h = 5) =>
  memo('oymaS' + h, () => {
    const g = G();
    g.box(0, -0.4, 0, 1.3, 0.8, 1.3, '#b98c66', { top: AC });
    g.lathe(
      [
        [0.52, 0.4],
        [0.42, 0.7],
        [0.4, h * 0.5],
        [0.5, h * 0.52, '#3f9f98'],
        [0.5, h * 0.56, '#3f9f98'],
        [0.4, h * 0.58],
        [0.44, h - 0.7],
        [0.78, h - 0.1, AC],
      ],
      12,
      '#d2ac7e',
    );
    g.box(0, h - 0.12, 0, 1.6, 0.5, 1.6, '#dcb98c', { top: AC });
    return g;
  });
/** iki sütunu bağlayan yay */
export const yay = (L = 6, k = 0.6) =>
  memo('yay' + L + k, () => {
    const g = G(),
      n = 9;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI,
        b = ((i + 1) / n) * PI,
        m = (a + b) / 2;
      g.rod([C(a) * L * 0.5, S(a) * L * 0.34, 0], [C(b) * L * 0.5, S(b) * L * 0.34, 0], k * 0.5, k * 0.5, 5, i % 2 ? '#d2ac7e' : AC);
      if (i === 4)
        g.rod([0, S(m) * L * 0.34, 0], [0, S(m) * L * 0.34 - 0.9, 0], 0.02, 0.02, 3, '#c98a3a').blob(0, S(m) * L * 0.34 - 1.05, 0, [0.16, 0.22, 0.16], '#ffc46a', {
          seg: 7,
          rows: 5,
          am: 0,
          em: 0.95,
        });
    }
    return g;
  });
/** duvara oyulmuş kitaplık */
export const kitapNis = (v = 0) =>
  memo('kitapN' + v, () => {
    const g = G(),
      r = rng(v + 61),
      R = ['#b8443a', '#2f7f8a', '#e0a83f', '#5a7f4a', '#7a5a9f', '#c8763a'];
    g.box(0, -0.6, -0.1, 3.1, 4.9, 0.9, '#d2ac7e', { top: AC });
    for (let j = 0; j < 4; j++) {
      const y = 0.45 + j * 0.92;
      for (const s of [-1, 1]) {
        g.box(s * 0.72, y, 0.36, 1.3, 0.76, 0.02, KOYU);
        g.box(s * 0.72, y - 0.09, 0.46, 1.36, 0.1, 0.3, AC);
        let x = s * 0.72 - 0.6;
        while (x < s * 0.72 + 0.5) {
          const w = 0.07 + r() * 0.08,
            h = 0.42 + r() * 0.24;
          if (r() < 0.86) g.box(x + w / 2, y + 0.01, 0.46, w, h, 0.22, R[(r() * 6) | 0], { rz: 0 });
          x += w + 0.012;
        }
      }
    }
    for (const x of [-1.5, 0, 1.5]) g.cyl(x, 0, 0.42, 0.13, 0.11, 4, 7, AC);
    g.box(0, 4.05, 0.2, 3.3, 0.3, 0.8, AC);
    return g;
  });
/** rahle ve açık kitap */
export const rahle = () =>
  memo('rahleD', () => {
    const g = G();
    for (const s of [-1, 1])
      g.rod([s * 0.3, 0, -0.18], [-s * 0.22, 0.62, 0.02], 0.045, 0.045, 4, W1).rod([s * 0.3, 0, 0.18], [-s * 0.22, 0.62, 0.22], 0.045, 0.045, 4, W1);
    for (const s of [-1, 1]) {
      const K = [
        [0, 0.62, -0.2],
        [0, 0.62, 0.3],
        [s * 0.4, 0.74, 0.3],
        [s * 0.4, 0.74, -0.2],
      ];
      g.face(s > 0 ? K : [...K].reverse(), '#fff6e0');
      for (let i = 0; i < 4; i++) {
        const z = -0.12 + i * 0.1,
          L = [
            [s * 0.06, 0.65, z],
            [s * 0.06, 0.65, z + 0.025],
            [s * 0.33, 0.732, z + 0.025],
            [s * 0.33, 0.732, z],
          ];
        g.face(s > 0 ? L : [...L].reverse(), '#a08a7a');
      }
    }
    return g;
  });
/** dikitler: yerden ve kayadan çıkan damla taşları */
export const damlaTas = (v = 0, c = '#cfa67a', c2 = '#8f684c') =>
  memo('damlaT' + v + c, () => {
    const g = G(),
      r = rng(v + 71);
    for (let i = 0; i < 5; i++) {
      const a = r() * T2,
        q = i ? 0.4 + r() * 0.5 : 0,
        h = (i ? 0.7 : 1.7) + r() * 1.1,
        w = 0.2 + h * 0.12;
      g.lathe(
        [
          [w * 1.3, -0.3, c2],
          [w, 0.1, c],
          [w * 0.55, h * 0.45, c],
          [w * 0.6, h * 0.5, mixc(c, '#ffffff', 0.25)],
          [w * 0.2, h * 0.9, c],
          [0.001, h, AC],
        ],
        7,
        c,
        { x: S(a) * q, z: C(a) * q },
      );
    }
    return g;
  });
/** ortak kazan: ocak üstünde bakır kazan, kepçe */
export const kazan = () =>
  memo('kazanD', () => {
    const g = G(),
      r = rng(3);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * T2;
      g.blob(S(a) * 0.78, 0.14, C(a) * 0.78, [0.24, 0.2, 0.2], ['#8f8276', '#a89a8c'][i % 2], { seg: 6, rows: 4, am: 0.15 });
    }
    for (let i = 0; i < 5; i++) g.blob((r() - 0.5) * 0.7, 0.14, (r() - 0.5) * 0.7, 0.15, '#ff8a3a', { seg: 5, rows: 4, am: 0.2, em: 0.9 });
    g.lathe(
      [
        [0.3, 0.42],
        [0.66, 0.56],
        [0.78, 0.86],
        [0.74, 1.12],
        [0.84, 1.16],
        [0.8, 1.2],
        [0.7, 1.12],
      ],
      14,
      '#c8763a',
      { gl: 0.9 },
    );
    g.cyl(0, 1.02, 0, 0.7, 0.7, 0.02, 14, '#e8a85a');
    g.rod([0.2, 1.0, 0.1], [0.75, 1.75, 0.3], 0.03, 0.03, 5, W2);
    return g;
  });
/** mantar yatağı: kütük sıra, ak mantarlar */
export const mantarYatak = (v = 0) =>
  memo('mantarY' + v, () => {
    const g = G(),
      r = rng(v + 81);
    g.box(0, -0.2, 0, 2.6, 0.5, 0.9, W2, { top: '#5a3a2c' });
    for (let i = 0; i < 12; i++) {
      const x = -1.1 + (i % 6) * 0.44 + r() * 0.1,
        z = i < 6 ? -0.2 : 0.2,
        s = 0.7 + r() * 0.6;
      g.cyl(x, 0.28, z, 0.05 * s, 0.045 * s, 0.18 * s, 5, '#fff2de');
      g.blob(x, 0.28 + 0.2 * s, z, [0.14 * s, 0.1 * s, 0.14 * s], v % 2 ? '#8fe0d0' : '#f4e4cc', { c2: '#fffaf0', seg: 6, rows: 4, am: 0, em: v % 2 ? 0.55 : 0.05 });
    }
    return g;
  });
/** yemlik */
export const yemlik = () =>
  memo('yemlik', () => {
    const g = G();
    g.box(0, 0, 0, 2.8, 0.7, 0.9, '#b98c66', { top: '#8f684c' });
    for (let i = 0; i < 7; i++) g.blob(-1.1 + i * 0.36, 0.72, 0, [0.26, 0.16, 0.34], '#e6c65a', { c2: '#b8903a', seg: 6, rows: 4, am: 0.3, fr: 5 });
    return g;
  });
/** kuyu başı vinci: ahşap ayaklar, makara */
export const makara = () =>
  memo('makaraD', () => {
    const g = G();
    for (const s of [-1, 1]) {
      g.rod([s * 1.1, -0.3, -1], [s * 0.5, 3.4, 0.2], 0.12, 0.1, 6, W1);
      g.rod([s * 0.9, 1.2, -0.7], [s * 0.2, 3.1, 1.6], 0.09, 0.08, 6, W1);
    }
    g.rod([-0.9, 3.35, 0.2], [0.9, 3.35, 0.2], 0.1, 0.1, 6, W2);
    g.rod([0, 3.3, 0], [0, 3.45, 2.6], 0.11, 0.09, 6, W1);
    const t = G().cyl(0, -0.09, 0, 0.3, 0.3, 0.18, 12, '#c98a3a', { gl: 0.6 });
    g.add(t, { y: 3.2, z: 2.5, rz: PI / 2 });
    const d = G().cyl(0, -0.5, 0, 0.26, 0.26, 1, 10, '#d9b56e');
    g.add(d, { x: 0.5, y: 1, z: -0.75, rz: PI / 2 });
    return g;
  });
/** ipte sıralı kandiller: a'dan b'ye sarkar */
export const kandilIp = (g, a, b, n = 9, d = 1.4) => {
  const P = sark(a, b, n, d);
  halat(g, P, 0.018, '#6a4a34');
  P.slice(1, -1).forEach((q, i) => {
    g.rod(q, [q[0], q[1] - 0.24, q[2]], 0.01, 0.01, 3, '#6a4a34');
    g.lathe(
      [
        [0.05, -0.62],
        [0.16, -0.46],
        [0.13, -0.28],
        [0.04, -0.22],
      ],
      7,
      ['#ffb65a', '#ff8a5a', '#5fd8c8', '#ffd98a'][i % 4],
      { x: q[0], y: q[1], z: q[2], em: 0.85 },
    );
  });
  return g;
};
