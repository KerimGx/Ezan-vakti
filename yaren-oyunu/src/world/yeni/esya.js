// Yeni diyarların eşyaları: ortak parçalar ve İmbat Adası (tümü özgün, kodla üretilir). Ön yüz +z yönüdür
import * as THREE from 'three';
import { Geo, rng, mixc, noise } from '../kit.js';
import { memo, win } from '../props.js';
import { kemer } from '../yore.js';
import { YER2 } from '../../data/yer2.js';
import { PLACES } from '../../data/places.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  T2 = PI * 2,
  G = () => new Geo();
const W1 = '#a8703f',
  W2 = '#7a4f38',
  W3 = '#c9965f';
// ---------- ortak ----------
/** korkuluklu fener odası: her kulenin tepesi. y taban kotu, r gövde yarıçapı */
export const kuleBasi = (g, y, r, o = {}) => {
  const { ah = '#8a5a3a', cat = '#3f8f9a', cat2 = '#4faab0', dir = '#d9973f', tas = '#a8704a', uc = 1 } = o;
  g.cyl(0, y - 0.1, 0, r * 0.95, r * 1.45, 0.4, 16, ah, { top: tas });
  for (let i = 0; i < 12; i++) {
    const q = (i / 12) * T2;
    g.rod([S(q) * r * 1.34, y + 0.28, C(q) * r * 1.34], [S(q) * r * 1.34, y + 0.85, C(q) * r * 1.34], 0.035, 0.035, 4, ah);
  }
  g.lathe(
    [
      [r * 1.39, y + 0.8],
      [r * 1.39, y + 0.9],
      [r * 1.27, y + 0.9],
    ],
    16,
    ah,
  );
  for (let i = 0; i < 6; i++) {
    const q = (i / 6) * T2;
    g.rod([S(q) * r * 0.8, y + 0.3, C(q) * r * 0.8], [S(q) * r * 0.8, y + 2, C(q) * r * 0.8], 0.07, 0.07, 5, dir, { gl: 0.8 });
  }
  g.cyl(0, y + 1.95, 0, r * 1.05, r * 1.05, 0.14, 16, dir, { gl: 0.8 });
  if (uc)
    g.lathe(
      [
        [r * 1.22, y + 2.05, cat],
        [r * 1.05, y + 2.45, cat2],
        [r * 0.6, y + 2.95, cat],
        [0.12, y + 3.3, mixc(cat, '#000000', 0.2)],
        [0.06, y + 3.8, '#f6c945'],
        [0.001, y + 4.1, '#f6c945'],
      ],
      16,
      cat,
      { gl: 0.3 },
    );
  g.lampY = y + 1.1;
};
/** kule kapısı ve önündeki basamaklar */
const kuleKapi = (g, R, y, c, fr = '#fff6e4') => {
  g.box(0, y, R - 0.1, 1.5, 2.1, 0.5, fr);
  kemer(g, 0, y + 0.02, R + 0.14, 0.95, 1.75, 0, { kapi: c, fr });
  g.box(0, y - 0.3, R + 0.5, 1.7, 0.3, 0.9, '#bdb0a2');
  g.box(0, y - 0.6, R + 0.95, 2.1, 0.32, 0.9, '#a3968c');
};
/** ip üstünde sarkan şeyler için sarkık eğri */
export const sark = (a, b, n, d) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - d * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
  });
export const halat = (g, P, r = 0.03, c = '#b99a6a') => {
  for (let i = 0; i < P.length - 1; i++) g.rod(P[i], P[i + 1], r, r, 4, c);
};
/** diyarı kurar; kurulum sürerken görev, sandık ve boncuk yerleri boş tutulur (serpme eşyalar buralara konmaz) */
export const kur = (id, f) => W => {
  const e = W.rez,
    L = (W.rez = [...(e || [])]),
    Y = YER2[id] || {},
    Q = PLACES[id] || {};
  for (const k in Y) if (typeof Y[k][0] === 'number') L.push([Y[k][0], Y[k][1], 1.1]);
  for (const g of Y.yaban || []) L.push([g.x, g.z, g.r * 0.55]);
  for (const q of [...(Q.chest || []), ...(Q.bead || [])]) L.push([q[0], q[1], 1.3]);
  f(W);
  W.rez = e;
};
/** bulut denizi: diyarın çevresini saran yumuşak öbekler (tek ağ, hafifçe salınır) */
export const bulutDeniz = (W, y, L, o = {}) => {
  const g = G(),
    r = rng(o.sd || 5),
    { c = '#ffffff', c2 = '#d5e2f2', em = 0.35 } = o;
  for (const [x, z, s, h = 0] of L) {
    g.blob(x, h, z, [s * (1 + r() * 0.5), s * (0.24 + r() * 0.12), s * (0.8 + r() * 0.4)], c, {
      c2,
      seg: 9,
      rows: 5,
      am: 0.2,
      fr: 1.4,
      seed: r() * 50,
      cut: -0.25,
      gl: 0,
      em,
    });
  }
  const m = W.mesh(g, 0, y, 0);
  m.castShadow = false;
  m.receiveShadow = false;
  W.anim.push(t => {
    m.position.y = y + S(t * 0.21) * 0.35;
    m.position.x = S(t * 0.05) * 1.6;
  });
  return m;
};
/** kıyı boyunca bulut öbeği yerleri: f(x,z) uçurum dışı mı */
export const bulutHalka = (n, r0, r1, f, sd = 3, s0 = 6, s1 = 13) => {
  const r = rng(sd),
    L = [];
  for (let i = 0; i < n * 6 && L.length < n; i++) {
    const a = r() * T2,
      R = r0 + (r1 - r0) * Math.sqrt(r()),
      x = S(a) * R,
      z = C(a) * R;
    if (f && !f(x, z)) continue;
    L.push([x, z, s0 + ((s1 - s0) * (R - r0)) / (r1 - r0) + r() * 2]);
  }
  return L;
};
/** uçuşan kuş sürüsü: merkez çevresinde halka çizer */
export const suru = (W, x, y, z, R, n = 7, c = '#f4efe6', hiz = 0.35, sd = 1) => {
  const r = rng(sd + 40),
    ka = G();
  ka.face(
    [
      [0, 0, -0.12],
      [0.42, 0.02, -0.02],
      [0, 0, 0.14],
    ].reverse(),
    c,
    { gl: 0.2 },
  );
  ka.face(
    [
      [0, 0, -0.12],
      [0.42, 0.02, -0.02],
      [0, 0, 0.14],
    ],
    mixc(c, '#6a6a80', 0.35),
  );
  const go = G().blob(0, 0, 0, [0.09, 0.08, 0.24], c, { c2: mixc(c, '#8a8aa0', 0.4), seg: 6, rows: 4, am: 0 });
  go.face(
    [
      [-0.07, 0, -0.2],
      [0.07, 0, -0.2],
      [0.1, 0.01, -0.42],
      [-0.1, 0.01, -0.42],
    ].reverse(),
    c,
  );
  const B = go.build(),
    K = ka.build(),
    L = [];
  for (let i = 0; i < n; i++) {
    const m = W.mesh(G(), 0, 0, 0);
    m.geometry.dispose();
    m.geometry = B;
    m.castShadow = false;
    const sol = m.clone(),
      sag = m.clone();
    sol.geometry = sag.geometry = K;
    sol.position.set(0, 0, 0);
    sag.position.set(0, 0, 0);
    sol.scale.x = -1;
    m.add(sol, sag);
    m.rotation.order = 'YXZ';
    L.push({ m, sol, sag, f: r() * 0.9 + i * 0.12, d: r() * 2.4 - 1.2, h: r() * 1.6 - 0.8, k: 7 + r() * 3 });
  }
  W.anim.push(t => {
    for (const q of L) {
      const a = t * hiz + q.f,
        r = R + q.d;
      q.m.position.set(x + S(a) * r, y + q.h + S(t * 0.7 + q.f * 5) * 0.5, z + C(a) * r);
      q.m.rotation.y = a + (hiz > 0 ? PI / 2 : -PI / 2);
      q.m.rotation.z = hiz > 0 ? -0.3 : 0.3;
      const w = S(t * q.k + q.f * 9) * 0.65 * Math.max(0.15, S(t * 0.5 + q.f * 3) + 0.4);
      q.sag.rotation.z = w;
      q.sol.rotation.z = -w;
    }
  });
};
/** yukarıdan süzülen ışık huzmesi */
export const huzme = (W, x, y, z, h, r0, r1, c = '#ffe9b8', a = 0.16) => {
  const p = [],
    cs = [],
    ix = [],
    n = 16,
    k = new THREE.Color(c);
  // iç içe üç koni, uçları karararak kaybolur: kenarı yumuşak durur
  for (const q of [1, 0.78, 0.52]) {
    const b = p.length / 3;
    for (const [t, i] of [
      [0, 0],
      [0.25, 0.8],
      [0.7, 0.6],
      [1, 0],
    ])
      for (let j = 0; j <= n; j++) {
        const u = (j / n) * T2,
          R = (r1 + (r0 - r1) * t) * q;
        p.push(S(u) * R, t * h, C(u) * R);
        cs.push(k.r * i, k.g * i, k.b * i);
      }
    for (let v = 0; v < 3; v++)
      for (let j = 0; j < n; j++) {
        const o = b + v * (n + 1) + j;
        ix.push(o, o + 1, o + n + 2, o, o + n + 2, o + n + 1);
      }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
  g.setIndex(ix);
  const m = new THREE.Mesh(
    g,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: a * 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    }),
  );
  m.position.set(x, y, z);
  m.renderOrder = 4;
  W.scene.add(m);
  // kamera içine girince söner, yoksa ekranı ağartır
  let parlak = a * 0.55;
  W.anim.push(t => {
    parlak = a * 0.55 * (1 + S(t * 0.7 + x) * 0.16);
  });
  m.onBeforeRender = (_, __, cam) => {
    const e = cam.matrixWorld.elements,
      u = Math.hypot(e[12] - x, e[14] - z) - r1;
    m.material.opacity = parlak * Math.max(0, Math.min(1, u / 5));
  };
  return m;
};
/** duman ya da buğu: yükselip kaybolan öbekler */
export const duman = (W, x, y, z, c = '#ffffff', s = 1) => {
  for (let i = 0; i < 3; i++) {
    const g = W.glow(x, y, z, c, 1.4 * s, 0.5);
    g.material.blending = 1;
    W.anim.push(t => {
      const k = (t * 0.22 + i / 3) % 1;
      g.position.set(x + S(k * 5 + i) * 0.25 * s, y + k * 3.4 * s, z);
      g.scale.setScalar((0.6 + k * 1.8) * s);
      g.material.opacity = 0.32 * S(k * PI);
    });
  }
};
// ---------- İmbat Adası ----------
/** burundaki ak taş fener: taş kaide, mavi kuşak, bakır tepe */
export const adaKule = () =>
  memo('adaKule', () => {
    const g = G(),
      r = 1.7,
      H = 8.6;
    g.cyl(0, -1.2, 0, 3.5, 3.1, 1.6, 8, '#b9ab98', { top: '#d8cbb6' });
    g.cyl(0, 0.4, 0, 2.6, 2.45, 0.5, 8, '#d8cbb6', { top: '#ece2cc' });
    for (let i = 0; i < 8; i++) {
      const t = i / 8,
        R = q => r * (1.24 - 0.44 * q - 0.12 * S(q * PI));
      g.cyl(0, 0.9 + H * t, 0, R(t), R(t + 0.125), H / 8 + 0.01, 18, i === 3 || i === 6 ? '#2f7fc0' : '#fffdf6', { cap: false, aof: () => 0.86 + t * 0.14 });
    }
    for (const y of [4.05, 7.25]) g.cyl(0, y, 0, r * 1.05 - (y - 4) * 0.08, r * 1.05 - (y - 4) * 0.08, 0.1, 18, '#ece2cc');
    kuleBasi(g, 0.9 + H, r * 0.86, { ah: '#2a5f94', tas: '#ece2cc', cat: '#c8693f', cat2: '#e08a52' });
    kuleKapi(g, r * 1.24, 0.9, '#2f7fc0');
    for (let i = 0; i < 4; i++) {
      const q = 0.9 + i * 1.5;
      win(g, S(q) * r * (1.1 - i * 0.05), 2.7 + i * 1.5, C(q) * r * (1.1 - i * 0.05), 0.38, 0.7, q, { em: 0.7, fr: '#2f7fc0' });
    }
    // bekçi evi: kuleye bitişik ak küp
    g.box(-2.9, -0.8, -0.6, 3, 3.3, 3, '#fffdf6', { ao: 0.84, top: '#f0eee6' });
    for (const s of [-1, 1]) g.box(-2.9 + s * 1.42, 2.5, -0.6, 0.16, 0.24, 3, '#fffdf6');
    for (const s of [-1, 1]) g.box(-2.9, 2.5, -0.6 + s * 1.42, 3, 0.24, 0.16, '#fffdf6');
    win(g, -3.1, 1, 0.92, 0.6, 0.8, 0, { shut: '#2f7fc0', fr: '#2f7fc0', fl: 1 });
    win(g, -4.42, 1, -0.6, 0.6, 0.8, -PI / 2, { shut: '#2f7fc0', fr: '#2f7fc0' });
    return g;
  });
/** yelken bezli değirmen çarkı */
export const yelkenCark = () =>
  memo('yelkenCark', () => {
    const g = G();
    g.blob(0, 0, 0, 0.26, W2, { seg: 8, am: 0 });
    g.rod([0, 0, -0.9], [0, 0, 1.2], 0.07, 0.05, 5, W2);
    const n = 10,
      U = i => {
        const a = (i / n) * T2;
        return [S(a), C(a)];
      };
    for (let i = 0; i < n; i++) {
      const [x, y] = U(i),
        [x2, y2] = U(i + 1);
      g.rod([0, 0, 0], [x * 3, y * 3, 0], 0.045, 0.03, 4, W2);
      g.rod([0, 0, 1.15], [x * 2.9, y * 2.9, 0], 0.012, 0.012, 3, '#e6dcc4');
      g.rod([x * 2.9, y * 2.9, 0], [x2 * 2.9, y2 * 2.9, 0], 0.014, 0.014, 3, '#e6dcc4');
      const A = [
          [x * 0.9, y * 0.9, 0.02],
          [x * 2.8, y * 2.8, 0.02],
          [x * 1.5 + x2 * 1, y * 1.5 + y2 * 1, 0.24],
        ],
        c = i % 5 === 0 ? '#5fa8dc' : '#fffaf0';
      g.face(A, c);
      g.face([...A].reverse(), mixc(c, '#8a93a8', 0.18));
    }
    return g;
  });
/** taş gövdeli, ak sıvalı, saz külahlı ada değirmeni */
export const adaDegirmen = () =>
  memo('adaDegirmen', () => {
    const g = G(),
      r = rng(4);
    g.cyl(0, -0.9, 0, 2.7, 2.5, 1.2, 14, '#cbbca4', { top: '#e2d6bf' });
    g.cyl(0, 0.3, 0, 2.2, 1.75, 4.3, 16, '#fffdf6', { cap: false, aof: q => 0.85 + q * 0.03 });
    for (let i = 0; i < 26; i++) {
      const a = r() * T2;
      g.blob(S(a) * 2.45, -0.25 + r() * 0.5, C(a) * 2.45, [0.3, 0.2, 0.22], ['#d8c9b4', '#b8a891', '#e6dac4'][i % 3], { seg: 6, rows: 4, am: 0.1 });
    }
    g.lathe(
      [
        [2.15, 4.4, '#b08a54'],
        [1.75, 4.75, '#c9a468'],
        [1.0, 5.6, '#d6b478'],
        [0.3, 6.35, '#c9a468'],
        [0.001, 6.6, '#8a6a42'],
      ],
      14,
      '#c9a468',
    );
    g.rod([0, 4.85, 0.6], [0, 4.85, 2.35], 0.12, 0.1, 6, W2);
    kemer(g, 0, 0.32, 2.16, 0.9, 1.7, 0, { kapi: '#2f7fc0', fr: '#fffdf6', cift: '#d8c9b4' });
    g.box(0, 0.05, 2.5, 1.5, 0.28, 0.8, '#d8c9b4');
    for (const q of [1.2, -1.2, PI]) win(g, S(q) * 1.98, 2.5, C(q) * 1.98, 0.42, 0.55, q, { fr: '#2f7fc0' });
    return g;
  });
/** sokağın üstünden geçen begonvilli ak kemer */
export const begonvilKemer = (c = '#d8428f', w = 3) =>
  memo('begK' + c + w, () => {
    const g = G(),
      r = rng(11),
      n = 9,
      R = w / 2;
    for (const s of [-1, 1]) g.box(s * (R + 0.3), -0.5, 0, 0.6, 2.7, 0.8, '#fffdf6', { ao: 0.84 });
    for (let i = 0; i < n; i++) {
      const a = (i / n) * PI,
        b = ((i + 1) / n) * PI,
        P = (q, d, z) => [C(q) * (R + d), 2.1 + S(q) * (R * 0.62 + d), z],
        K = [P(a, 0, 0.4), P(a, 0.6, 0.4), P(b, 0.6, 0.4), P(b, 0, 0.4)];
      g.face(K, '#fffdf6');
      g.face(K.map(([x, y]) => [x, y, -0.4]).reverse(), '#eef1ee');
      g.face([P(a, 0.6, 0.4), P(a, 0.6, -0.4), P(b, 0.6, -0.4), P(b, 0.6, 0.4)], '#ffffff');
      g.face([P(a, 0, -0.4), P(a, 0, 0.4), P(b, 0, 0.4), P(b, 0, -0.4)], '#dfe6ea');
    }
    for (let i = 0; i < 26; i++) {
      const a = r() * r() * PI * 1.05,
        x = C(a) * (R + 0.5),
        y = 2.1 + S(a) * (R * 0.62 + 0.55) - (a < 0.35 ? r() * 1.7 : 0);
      g.blob(x + (r() - 0.5) * 0.3, y, (r() - 0.5) * 1.1, 0.24 + r() * 0.2, r() < 0.68 ? c : '#5f9f4a', {
        c2: r() < 0.5 ? mixc(c, '#7a1f5a', 0.4) : '#3f7a3f',
        seg: 6,
        rows: 4,
        am: 0.25,
        sway: 0.03,
      });
    }
    return g;
  });
/** mavi masa, hasır iskemleler, üstünde çay ve meze yerine zeytin, ekmek */
export const kahveTakim = (c = '#2f7fc0', k = 0) =>
  memo('kahveT' + c + k, () => {
    const g = G();
    g.cyl(0, 0, 0, 0.26, 0.05, 0.12, 8, c);
    g.rod([0, 0.1, 0], [0, 0.7, 0], 0.045, 0.045, 5, c);
    g.cyl(0, 0.68, 0, 0.5, 0.52, 0.07, 14, '#fffaf0', { top: k ? '#eaf4fa' : '#ffffff' });
    for (const s of [-1, 1]) {
      const x = s * 0.92;
      for (const a of [-0.17, 0.17]) for (const b of [-0.17, 0.17]) g.box(x + a, 0, b, 0.05, 0.42, 0.05, c);
      g.box(x, 0.4, 0, 0.42, 0.06, 0.42, '#d9b56e', { top: '#ecd08c' });
      for (const b of [-0.17, 0.17]) g.box(x + s * 0.19, 0.42, b, 0.05, 0.55, 0.05, c);
      for (const y of [0.62, 0.84]) g.box(x + s * 0.19, y, 0, 0.04, 0.08, 0.4, c);
      g.cyl(s * 0.24, 0.75, 0.1, 0.055, 0.07, 0.11, 8, '#c8502a', { top: '#a83a1a' });
      g.cyl(s * 0.24, 0.745, 0.1, 0.1, 0.11, 0.015, 8, '#ffffff');
    }
    g.cyl(0, 0.75, -0.16, 0.13, 0.15, 0.05, 9, '#f4e8d0', { top: '#5a7a34' });
    g.blob(0.02, 0.8, 0.26, [0.17, 0.07, 0.09], '#d99a4a', { seg: 7, rows: 4, am: 0 });
    return g;
  });
/** kamış gölgelik: dört direk, asma örtü, küçük ampuller */
export const cardak = (w = 5, d = 3.4, c = '#2f7fc0', cic = '#d8428f') =>
  memo('cardak' + w + d + c + cic, () => {
    const g = G(),
      r = rng(w * 7 + d),
      H = 2.7;
    for (const x of [-1, 0, 1]) for (const z of [-1, 1]) g.box((x * w) / 2, -0.4, (z * d) / 2, 0.13, H + 0.4, 0.13, c);
    for (const z of [-1, 1]) g.box(0, H, (z * d) / 2, w + 0.5, 0.13, 0.13, c);
    const n = Math.round(w / 0.55);
    for (let i = 0; i <= n; i++) g.box(-w / 2 + (i / n) * w, H + 0.12, 0, 0.07, 0.08, d + 0.7, '#e8dcbc');
    for (let i = 0; i < n * 3; i++)
      g.blob((r() - 0.5) * (w + 0.4), H + 0.26 + r() * 0.14, (r() - 0.5) * (d + 0.5), [0.42, 0.15, 0.36], r() < 0.4 ? cic : '#7fb04a', {
        c2: '#4f7f3a',
        seg: 6,
        rows: 4,
        am: 0.25,
        sway: 0.02,
      });
    for (const z of [-1, 1]) {
      const P = sark([-w / 2, H - 0.1, (z * d) / 2], [w / 2, H - 0.1, (z * d) / 2], 8, 0.22);
      halat(g, P, 0.012, '#5a4a40');
      P.slice(1, -1).forEach(q => g.blob(q[0], q[1] - 0.07, q[2], 0.07, '#ffd98a', { seg: 5, rows: 4, am: 0, em: 0.9 }));
    }
    return g;
  });
/** Beste'nin rüzgâr çanları: eğri direk, sarkan borular ve deniz kabukları */
export const canDirek = (v = 0) =>
  memo('canD' + v, () => {
    const g = G(),
      r = rng(v + 90),
      c = ['#2f7fc0', '#e0a04a', '#d8428f'][v % 3];
    g.cyl(0, -0.3, 0, 0.3, 0.24, 0.5, 8, '#cbbca4');
    g.rod([0, 0, 0], [0.12, 3.1, 0], 0.075, 0.055, 6, '#f4ecdc');
    g.rod([0.12, 3.05, 0], [1.15, 3.35, 0], 0.05, 0.035, 5, '#f4ecdc');
    g.cyl(0.95, 2.9, 0, 0.42, 0.34, 0.09, 12, c);
    g.rod([0.95, 2.95, 0], [0.95, 3.3, 0], 0.012, 0.012, 3, '#8a7a6a');
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * T2,
        L = 0.55 + r() * 0.5,
        x = 0.95 + S(a) * 0.32,
        z = C(a) * 0.32;
      g.rod([x, 2.9, z], [x, 2.65, z], 0.008, 0.008, 3, '#8a7a6a');
      g.rod([x, 2.65, z], [x, 2.65 - L, z], 0.04, 0.04, 6, i % 2 ? '#dfeaf0' : '#f0cf6a', { gl: 0.9 });
    }
    g.rod([0.95, 2.9, 0], [0.95, 1.85, 0], 0.008, 0.008, 3, '#8a7a6a');
    g.blob(0.95, 1.75, 0, [0.16, 0.2, 0.06], '#fff0e0', { c2: '#f0b8a0', seg: 7, rows: 5, am: 0.05 });
    return g;
  });
/** denizden çıkan delikli kaya kemeri */
export const kayaKemer = (c = '#dccdb8', c2 = '#a8988a', s = 1) =>
  memo('kayaK' + c + s, () => {
    const g = G(),
      o = i => ({ c2, am: 0.32, flat: 1, seg: 9, seed: i * 5.3 });
    g.blob(-4.6 * s, 0.6, 0, [2.5 * s, 5.4 * s, 2.6 * s], c, o(1));
    g.blob(4.4 * s, 0.2, 0.4, [2.0 * s, 4.7 * s, 2.2 * s], c, o(2));
    g.blob(0, 5.0 * s, 0.2, [5.6 * s, 1.7 * s, 2.0 * s], c, o(3));
    g.blob(-3.2 * s, 4.5 * s, 0, [2.2 * s, 2.0 * s, 2.0 * s], c, o(4));
    g.blob(3.4 * s, 4.1 * s, 0.2, [2.0 * s, 1.9 * s, 1.9 * s], c, o(5));
    for (let i = 0; i < 9; i++)
      g.blob((i - 4) * 1.05 * s, 6.5 * s - Math.abs(i - 4) * 0.12, S(i * 3) * 0.7, [0.7, 0.32, 0.6], '#a3bf62', { c2: '#6f8f42', seg: 6, rows: 4, am: 0.25 });
    return g;
  });
/** denizden yükselen tek kaya */
export const denizKaya = (v = 0, c = '#dccdb8', c2 = '#a8988a') =>
  memo('denizK' + v + c, () => {
    const g = G(),
      r = rng(v * 7 + 2),
      n = 3 + (v % 2);
    for (let i = 0; i < n; i++)
      g.blob((r() - 0.5) * 2.4, -0.2, (r() - 0.5) * 2, [1 + r() * 0.8, 1.6 + r() * 2.6, 0.9 + r() * 0.8], c, { c2, am: 0.34, flat: 1, seg: 8, seed: v * 11 + i * 3 });
    for (let i = 0; i < 3; i++) g.blob((r() - 0.5) * 1.6, 2.4 + r(), (r() - 0.5) * 1.4, [0.5, 0.2, 0.45], '#a3bf62', { c2: '#6f8f42', seg: 6, rows: 4, am: 0.2 });
    return g;
  });
/** hasır güneşlik ve altında kilimli kerevet */
export const hasirGolge = (c = '#2f7fc0') =>
  memo('hasirG' + c, () => {
    const g = G(),
      n = 12;
    g.rod([0, -0.4, 0], [0, 2.5, 0], 0.06, 0.05, 6, W1);
    g.lathe(
      [
        [1.65, 1.95, '#b8904f'],
        [1.5, 2.1, '#d9b56e'],
        [0.8, 2.45, '#e6c883'],
        [0.001, 2.78, '#b8904f'],
      ],
      n,
      '#d9b56e',
    );
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * T2;
      g.rod([S(a) * 1.62, 2.0, C(a) * 1.62], [S(a) * 1.72, 1.72, C(a) * 1.72], 0.03, 0.012, 3, '#c9a45c');
    }
    g.box(0.9, 0, 0.2, 0.9, 0.24, 1.8, W3);
    g.box(0.9, 0.24, 0.2, 0.86, 0.1, 1.76, '#fffaf0', { top: c });
    g.box(0.9, 0.3, -0.5, 0.7, 0.16, 0.34, '#ffffff');
    return g;
  });
/** sarı posta kutusu ve güvercinli pano */
export const postaKutu = () =>
  memo('postaKutu', () => {
    const g = G();
    g.box(0, 0, 0, 0.34, 0.5, 0.3, '#5a5f70');
    g.box(0, 0.5, 0, 0.62, 0.78, 0.46, '#f6c22f', { top: '#ffd95a' });
    g.box(0, 1.28, 0, 0.7, 0.1, 0.54, '#2f4f8f');
    g.box(0, 1.02, 0.235, 0.4, 0.06, 0.02, '#2a2438');
    g.box(0, 0.68, 0.235, 0.34, 0.22, 0.02, '#fffaf0');
    g.face(
      [
        [-0.17, 0.9, 0.25],
        [0, 0.78, 0.25],
        [0.17, 0.9, 0.25],
      ].reverse(),
      '#e2574c',
    );
    return g;
  });
/** taş korunmuş küçük bahçe: iki sıra kekik ve lavanta */
export const lavanta = (L = 3, c = '#9a7fd8') =>
  memo('lavanta' + L + c, () => {
    const g = G(),
      r = rng(L * 3);
    for (let i = 0; i < L * 3; i++) {
      const x = -L / 2 + (i + 0.5) / 3;
      g.blob(x, 0.16, 0, [0.24, 0.24, 0.26], '#8fae7a', { c2: '#5f7f5a', seg: 6, rows: 4, am: 0.15 });
      for (let k = 0; k < 4; k++) {
        const a = r() * T2,
          q = 0.1 + r() * 0.12;
        g.rod([x + S(a) * q * 0.4, 0.2, C(a) * q * 0.4], [x + S(a) * q, 0.52 + r() * 0.16, C(a) * q], 0.012, 0.045, 4, c, { sway: 0.05 });
      }
    }
    return g;
  });
/** suya sarkan ağaç salıncak yerine deniz merdiveni: kayaya oyulu basamaklar */
export const tasMerdiven = (n = 6, w = 1.8, c = '#e8dcc6', yk = 0.24, dr = 0.42) =>
  memo('tasM' + [n, w, c, yk, dr], () => {
    const g = G();
    for (let i = 0; i < n; i++) g.box(0, -0.6, -i * dr, w - (i % 2) * 0.06, 0.6 + yk * (i + 1), dr + 0.02, c, { top: mixc(c, '#ffffff', 0.35) });
    return g;
  });
/** kabaran dalga köpüğü: kıyı kayalarının dibinde */
export const kopuk = (W, x, z, r) => {
  const g = G(),
    m = W.mesh(
      g.lathe(
        [
          [r * 1.2, 0],
          [r, 0.03],
          [r * 0.9, 0],
        ],
        14,
        '#ffffff',
        { em: 0.6, wob: a => 1 + 0.12 * S(a * 3 + x) },
      ),
      x,
      0.05,
      z,
    );
  m.castShadow = false;
  W.anim.push(t => {
    const k = 1 + S(t * 1.1 + x) * 0.07;
    m.scale.set(k, 1, k);
  });
};
/** zıplayan yunuslar: yol boyunca art arda atlar */
export const yunus = (W, x, z, yon = 0, R = 3, sure = 5, fz = 0) => {
  const g = G();
  g.blob(0, 0, 0, [0.3, 0.34, 1.1], '#6f8fb0', { c2: '#e8f0f6', seg: 9, rows: 7, am: 0 });
  g.blob(0, -0.03, 1.12, [0.1, 0.09, 0.3], '#6f8fb0', { c2: '#dfe8f0', seg: 6, rows: 4, am: 0 });
  for (const k of [0, 1]) {
    const A = [
      [0, 0.3, 0.1],
      [0, 0.72, -0.3],
      [0, 0.28, -0.4],
    ];
    g.face(k ? A : [...A].reverse(), '#5a7a9c');
  }
  for (const s of [-1, 1]) {
    const A = [
        [0, 0, -1.0],
        [s * 0.5, 0.04, -1.45],
        [0, 0.02, -1.25],
      ],
      B = [
        [s * 0.22, -0.12, 0.3],
        [s * 0.7, -0.3, 0],
        [s * 0.22, -0.14, 0],
      ];
    for (const K of [A, B]) g.face(K, '#5a7a9c').face([...K].reverse(), '#5a7a9c');
  }
  for (const s of [-1, 1]) g.blob(s * 0.19, 0.1, 0.78, 0.045, '#20202c', { seg: 5, rows: 4, am: 0 });
  const m = W.mesh(g, x, -2, z);
  m.rotation.order = 'YXZ';
  m.rotation.y = yon;
  W.anim.push(t => {
    const k = ((t + fz) % sure) / 1.5;
    m.visible = k < 1;
    if (k >= 1) return;
    const u = (k * 2 - 1) * R;
    m.position.set(x + S(yon) * u, -0.9 + S(k * PI) * 2.5, z + C(yon) * u);
    m.rotation.x = (k - 0.5) * 2.1;
  });
};
/** frenk inciri */
export const kaktus = (v = 0) =>
  memo('kaktus' + v, () => {
    const g = G(),
      r = rng(v + 21),
      pad = (x, y, z, s, a, k) => {
        const b = G().blob(0, s * 0.85, 0, [s * 0.6, s, s * 0.16], k % 2 ? '#7fb06a' : '#6a9f5f', { c2: '#4a7a4a', seg: 7, rows: 5, am: 0 });
        for (let i = 0; i < 3; i++)
          b.blob((i - 1) * s * 0.35, s * (1.7 - Math.abs(i - 1) * 0.16), 0, s * 0.13, ['#e2574c', '#f0a03a', '#ffd54a'][(i + k) % 3], { seg: 5, rows: 4, am: 0 });
        g.add(b, { x, y, z, ry: a, rz: (r() - 0.5) * 0.7 });
      };
    for (let i = 0; i < 4; i++) {
      const a = r() * T2,
        q = r() * 0.4;
      pad(S(a) * q, 0, C(a) * q, 0.42, r() * 3, i);
      pad(S(a) * q * 1.3, 0.62, C(a) * q * 1.3, 0.34, r() * 3, i + 1);
    }
    return g;
  });
/** alçak bağ kütüğü: rüzgâra eğilmiş sepet asma */
export const bagKutuk = (v = 0) =>
  memo('bagK' + v, () => {
    const g = G(),
      r = rng(v + 31);
    g.rod([0, -0.1, 0], [0.06, 0.4, 0], 0.08, 0.06, 5, '#6b4a3a');
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * T2;
      g.blob(S(a) * 0.36, 0.46 + r() * 0.12, C(a) * 0.36, [0.3, 0.2, 0.3], '#9cc452', { c2: '#5a8a3a', seg: 6, rows: 4, am: 0.22, sway: 0.05 });
    }
    for (let i = 0; i < 3; i++) {
      const a = i * 2.1 + v;
      g.blob(S(a) * 0.52, 0.3, C(a) * 0.52, [0.1, 0.17, 0.1], v % 2 ? '#6a3f8f' : '#c9d96a', { seg: 5, rows: 4, am: 0.18, fr: 6 });
    }
    return g;
  });
export { noise };
