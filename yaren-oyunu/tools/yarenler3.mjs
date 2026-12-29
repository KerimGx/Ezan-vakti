// Hayalet ottomonlar ve baştan çizilen eski türler. Kurucular tur.mjs'te; tür bilgisi Y ile yazılır, yalnız görünüşü değişenler def ile.
import { Y, su } from './yarenler.mjs';
import './yarenler2.mjs';
import { def } from './creatures.mjs';
import * as A from './tur.mjs';
const { S, C, PI, T2, v, hex, P, sub, yuz, burun, gaga, kulak, boynuz, tac, sapka, atki, benek, kume, kaya, koni, yildiz, dort, kus, balik, tek, torna, govde, petal, disc, spike, mir, seed } = A;
const add = v.add,
  mul = v.mul,
  lerp = v.lerp,
  cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const kemikler = (m, L) => L.forEach(([n, p, q]) => m.bone(n, p, q));
/** kıvrımlı örtü: R(y) yarıçap, n kıvrım sayısı, dal kıvrım derinliği (aşağı doğru artar). L: [[kemik, alt, üst] …] */
function ortu(m, L, o) {
  const y1 = Math.max(...L.map(l => l[2])),
    y0 = Math.min(...L.map(l => l[1])),
    enb = Math.max(...[0, 0.25, 0.5, 0.75, 1].map(t => o.R(y0 + (y1 - y0) * t))) * 1.35;
  for (const [b, a, u] of L)
    m._add(
      b,
      (x, y, z) => {
        const t = cl((y1 - y) / (y1 - y0)),
          an = Math.atan2(x - (o.x || 0), z - (o.z || 0)),
          k = (o.dal ?? 0.13) * t,
          R = o.R(y) * (1 + k * C(an * (o.n || 9) + S(y * 7) * 0.6 + (o.faz || 0)) + k * 0.4 * C(an * 5 + 1.7)),
          d = (Math.hypot(x - (o.x || 0), z - (o.z || 0)) - R) * 0.72;
        return Math.max(d, a - y, y - u);
      },
      [o.x || 0, (a + u) / 2, o.z || 0],
      Math.hypot(enb, (u - a) / 2),
      o.c,
      { k: o.k ?? 0.03, cs: 0.02, c2: o.c2, grad: o.c2 ? [[0, y1, 0], [0, y0, 0]] : undefined },
    );
}
/** iki parçalı kol: omuz, dirsek, el */
function kol(m, s, n, par, p, d, e, r, c, o = {}) {
  m.bone('arm' + n, par, p).bone('arm' + n + '2', 'arm' + n, d);
  m.cap('arm' + n, p, d, r, r * 0.95, c, { k: 0.04 }).cap('arm' + n + '2', d, e, r * 0.95, r * (o.uc ?? 0.9), c, { k: 0.03 });
  if (o.el) m.ball('arm' + n + '2', e, r * 1.25, o.el, { k: 0.02 });
}
const HAL = { mor: '#9f8cff', mavi: '#7fc8ff', buz: '#bfe8ff', yesil: '#8fffd0', pembe: '#ffb0f0', altin: '#ffe0a0' };
const hal = (m, c, g, y0, y1) => (m.meta.hal = [HAL[c] || c, g, +y0.toFixed(3), +y1.toFixed(3)]);

// ================= ÇAMAŞIR İPİNDEN KAÇANLAR =================
const nevres = (m, st) => {
  const q = st ? 1.45 : 1,
    K = ['#fbfaff', '#f2efff'][st],
    M = ['#8fb6ea', '#b48fe0'][st];
  m.cur.cell = 0.024 * q;
  kemikler(m, [['hips', 'root', [0, 0.34 * q, 0]], ['chest', 'hips', [0, 0.42 * q, 0]], ['head', 'chest', [0, 0.52 * q, 0]], ['tail1', 'hips', [0, 0.28 * q, -0.02]], ['tail2', 'tail1', [0, 0.14 * q, -0.05 * q]]]);
  const h = { p: [0, 0.66 * q, 0.01], r: [0.215 * q, 0.2 * q, 0.2 * q], b: 'head' };
  m.ball('head', h.p, h.r, K, { k: 0.03 });
  const R = y => (0.2 + 0.1 * cl((0.62 * q - y) / (0.6 * q)) ** 1.3) * q;
  ortu(m, [['head', 0.52 * q, 0.66 * q], ['chest', 0.34 * q, 0.55 * q], ['tail1', 0.17 * q, 0.37 * q], ['tail2', 0.02 * q, 0.2 * q]], { R, n: st ? 11 : 9, dal: 0.16, c: K });
  // örtünün altından kalkan kollar
  mir((s, n) => {
    const p = [s * 0.17 * q, 0.5 * q, 0.03 * q],
      d = [s * 0.29 * q, 0.5 * q, 0.08 * q],
      e = [s * (st ? 0.46 : 0.36) * q, (st ? 0.66 : 0.58) * q, 0.1 * q];
    kol(m, s, n, 'chest', p, d, e, 0.052 * q, K);
    for (let i = 0; i < 3; i++) petal(m, 'arm' + n + '2', lerp(d, e, 0.2 + i * 0.35), [s * 0.12, -1, -0.12], (0.22 - i * 0.04) * q, 0.12 * q, 0.2, K, { up: [0, 0, 1], cf: t => (t > 0.8 ? M : K) });
  });
  // çiçekli basma: küçük çiçekler ve alt kenar oyası
  m.tint((x, y, z) => {
    if (y > 0.5 * q && z > 0) return null;
    const a = Math.atan2(x, z),
      u = (a * 3.2) / 1,
      w = (y * 9) / q,
      i = Math.round(u + (Math.round(w) % 2) * 0.5) - (Math.round(w) % 2) * 0.5,
      du = u - i,
      dw = w - Math.round(w),
      r = Math.hypot(du, dw),
      f = 0.22 + 0.07 * C(Math.atan2(dw, du) * 5);
    return r < 0.075 ? [...hex('#ffd76a'), 1] : r < f ? [...hex(M), 1] : null;
  });
  if (!st) {
    // başında unutulmuş iki mandal
    sub(m, 'odun', 0.013, () => {
      for (const [x, z, a] of [[-0.07, 0.02, 14], [0.08, -0.02, -18]]) {
        const p = P(h, x / 0.215, 0.92, z);
        m.box('head', add(p, [0, 0.035, 0]), [0.016, 0.062, 0.014], 0.008, '#e0a860', { rot: [6, 0, a], k: 0 }).box('head', add(p, [0.004, 0.035, 0.026]), [0.016, 0.062, 0.01], 0.006, '#c98a45', { rot: [-9, 0, a], k: 0 });
      }
    });
  } else {
    // dantel taç, mandal gerdanlık
    sub(m, 'dantel', 0.016, () => {
      for (let i = 0; i < 13; i++) {
        const a = (i / 13) * T2;
        petal(m, 'head', [S(a) * 0.15 * q, 0.82 * q, C(a) * 0.14 * q], [S(a) * 0.45, 1, C(a) * 0.45], (C(a) > 0.2 ? 0.17 : 0.12) * q, 0.085 * q, 0.2, '#ffffff', { cf: t => (t > 0.72 ? M : '#ffffff') });
      }
    });
    sub(m, 'odun', 0.015, () => {
      for (let i = 0; i < 7; i++) {
        const a = (i - 3) * 0.36,
          p = [S(a) * 0.235 * q, (0.44 + Math.abs(i - 3) * 0.018) * q, C(a) * 0.235 * q];
        m.box('chest', p, [0.013 * q, 0.045 * q, 0.012 * q], 0.006, i % 2 ? '#e0a860' : '#c98a45', { rot: [0, (a * 180) / PI, 0], k: 0 });
      }
      m.torus('chest', [0, 0.475 * q, 0], 0.228 * q, 0.007 * q, '#f4e8d0', { rot: [-9, 0, 0], k: 0 });
    });
  }
  govde(m);
  yuz(m, h, { plan: 'spirit', ex: 0.42, ey: 0.02, es: 0.52, my: -0.46, mw: 0.42, ag: st ? 'wide' : 'o', ir: '#2a2440', goz: 'round', lid: K, cheek: !st });
  hal(m, st ? 'mor' : 'mavi', 0.55, 0.02, 0.3 * q);
};
Y('nevresik', 'Nevresik', 'Kaçak Çarşaf', 'hayalet', 'denge', { ev: [22, 'nevreshan'], hab: 'gece' }, 'Rüzgârlı bir gece çamaşır ipinden kaçmış, dönmeyi unutmuş. Birini korkutunca kendisi daha çok korkar.', m => nevres(m, 0));
Y('nevreshan', 'Nevreşhan', 'Dantelli Gece', 'hayalet', 'buyucu', { hab: 'gece' }, 'Mandallarından gerdanlık yapmış, eteğini yıldızlara sermiş. Üstü açık uyuyan çocukları usulca örter.', m => nevres(m, 1));

// ================= KENDİ YÜRÜYEN KEPENEK =================
const kepenek = (m, st) => {
  const q = st ? 1.5 : 1,
    K = ['#ece0c8', '#cfc0a4'][st],
    I = '#1c1730',
    N = ['#c9583a', '#3a6a8f'][st];
  m.cur.cell = 0.024 * q;
  kemikler(m, [['hips', 'root', [0, 0.3 * q, 0]], ['chest', 'hips', [0, 0.42 * q, 0]], ['head', 'chest', [0, 0.6 * q, 0]], ['tail1', 'hips', [0, 0.24 * q, 0]], ['tail2', 'tail1', [0, 0.12 * q, 0]]]);
  // dik omuzlu keçe: köşeli çan
  const kes = (b, a, u) =>
    m._add(
      b,
      (x, y, z) => {
        const t = cl((0.62 * q - y) / (0.6 * q)),
          w = (0.235 + 0.06 * t) * q,
          d = (0.135 + 0.1 * t) * q,
          e = Math.pow(Math.pow(Math.abs(x) / w, 3.2) + Math.pow(Math.abs(z) / d, 3.2), 1 / 3.2);
        return Math.max((e - 1) * d * 0.85, a - y, y - u);
      },
      [0, (a + u) / 2, 0],
      0.42 * q,
      K,
      { k: 0.05, cs: 0.02 },
    );
  kes('chest', 0.36 * q, 0.6 * q);
  kes('tail1', 0.17 * q, 0.4 * q);
  kes('tail2', 0.03 * q, 0.2 * q);
  mir(s => m.ball('chest', [s * 0.2 * q, 0.57 * q, 0], [0.085 * q, 0.06 * q, 0.12 * q], K, { k: 0.04 }));
  // başlık: içi karanlık
  const h = { p: [0, 0.76 * q, 0.03 * q], r: [0.2 * q, 0.19 * q, 0.18 * q], b: 'head' };
  m.ball('head', [0, 0.77 * q, -0.02 * q], [0.235 * q, 0.235 * q, 0.215 * q], K, { k: 0.04 }).cap('head', [0, 0.93 * q, -0.04 * q], [0, 1.08 * q, -0.13 * q], 0.12 * q, 0.03 * q, K, { k: 0.06 });
  m.ball('head', [0, 0.745 * q, 0.2 * q], [0.165 * q, 0.165 * q, 0.13 * q], I, { neg: 1, k: 0.03 });
  sub(m, 'golge', 0.02 * q, () => m.ball('head', [0, 0.745 * q, 0.045 * q], [0.172 * q, 0.172 * q, 0.115 * q], I, { k: 0 }));
  // nakış: göğüs ortasından inen dikiş, omuzda koç boynuzu
  m.tint((x, y, z) => {
    const Yk = y / q,
      X = Math.abs(x) / q;
    if (z > 0 && X < 0.014 && Yk < 0.56) return [...hex(N), 1];
    if (z > 0 && Yk < 0.5 && Yk > 0.12 && Math.abs(X - 0.045 - 0.02 * S(Yk * 60)) < 0.012) return [...hex(N), 1];
    if (Yk > 0.075 && Yk < 0.1) return [...hex(N), 1];
    const r = Math.hypot(X - 0.15, Yk - 0.43);
    return z > 0 && (Math.abs(r - 0.045) < 0.011 || r < 0.016) ? [...hex(N), 1] : null;
  });
  mir((s, n) => {
    const p = [s * 0.22 * q, 0.52 * q, 0.02],
      d = [s * 0.3 * q, 0.4 * q, 0.06 * q],
      e = [s * 0.31 * q, 0.36 * q, 0.17 * q];
    kol(m, s, n, 'chest', p, d, e, 0.058 * q, K, { uc: 1.1 });
    m.ball('arm' + n + '2', add(e, [0, 0, 0.035 * q]), 0.045 * q, I, { k: 0.01 });
  });
  if (st) {
    sub(m, 'cubuk', 0.017, () => {
      const p = [-0.31 * q, 0.38 * q, 0.21 * q];
      m.chain('armR2', [add(p, [0, -0.36 * q, 0]), add(p, [0, 0.52 * q, 0]), add(p, [0.05 * q, 0.64 * q, 0]), add(p, [0.14 * q, 0.62 * q, 0]), add(p, [0.15 * q, 0.53 * q, 0])], [0.018 * q, 0.017 * q, 0.017 * q, 0.016 * q, 0.012 * q], '#8a5a34', { k: 0.004 });
    });
    sub(m, 'can', 0.015, () => {
      const p = [-0.16 * q, 0.86 * q, 0.21 * q];
      m.cap('armR2', p, add(p, [0, -0.06 * q, 0]), 0.018 * q, 0.036 * q, '#f0c45a', { gl: 0.9 }).ball('armR2', add(p, [0, -0.085 * q, 0]), 0.014 * q, '#8a6a34', { gl: 0.9 });
    });
  } else
    sub(m, 'can', 0.014, () => {
      m.torus('chest', [0, 0.565 * q, 0.0], 0.15 * q, 0.012, '#8a4a34', { rot: [16, 0, 0], k: 0 });
      m.cap('chest', [0, 0.52 * q, 0.16 * q], [0, 0.46 * q, 0.175 * q], 0.018, 0.034, '#f0c45a', { gl: 0.9 }).ball('chest', [0, 0.435 * q, 0.18 * q], 0.013, '#8a6a34', { gl: 0.9 });
    });
  govde(m);
  yuz(m, { p: [0, 0.745 * q, 0.045 * q], r: [0.172 * q, 0.172 * q, 0.115 * q], b: 'head' }, { plan: 'spirit', ex: 0.42, ey: 0.08, es: 0.5, mouth: st ? false : true, my: -0.5, mw: 0.34, ir: '#ffd76a', lid: I, cheek: 0, isil: '#ffd76a' });
  hal(m, 'altin', 0.3, 0.02, 0.2 * q);
};
Y('kececik', 'Keçecik', 'Boş Kepenek', 'hayalet tas', 'dayanikli', { ev: [26, 'kepenaga'], hab: 'gece' }, 'Çobanı onu yaylada unutmuş, o da sürüyü kendi başına indirmiş. İçine bakanı iki altın ışık karşılar.', m => kepenek(m, 0));
Y('kepenaga', 'Kepenağa', 'Sürüsüz Çoban', 'hayalet tas', 'dayanikli', { hab: 'gece' }, 'Sisli gecelerde çıngırağı duyulur; sesi izleyen kayıp kuzular sabaha ağılda uyanır.', m => kepenek(m, 1));

// ================= FESİN SAHİBİ =================
const fesli = (m, st) => {
  const q = st ? 1.45 : 1,
    F = ['#c93a3a', '#a82c3c'][st],
    D = ['#d8d0f4', '#bdb4e6'][st];
  m.cur.cell = 0.024 * q;
  const hy = (st ? 0.78 : 0.42) * q,
    h = { p: [0, hy, 0.02 * q], r: [0.19 * q, 0.175 * q, 0.18 * q], b: 'head' };
  kemikler(m, st ? [['hips', 'root', [0, 0.36 * q, 0]], ['chest', 'hips', [0, 0.48 * q, 0]], ['neck', 'chest', [0, 0.62 * q, 0]], ['head', 'neck', [0, 0.68 * q, 0.01]], ['tail1', 'hips', [0, 0.28 * q, 0]], ['tail2', 'tail1', [0, 0.14 * q, 0]]] : [['hips', 'root', [0, 0.3 * q, 0]], ['chest', 'hips', [0, 0.34 * q, 0]], ['head', 'chest', [0, 0.36 * q, 0]], ['tail1', 'hips', [0, 0.26 * q, -0.02]], ['tail2', 'tail1', [0.03, 0.14 * q, -0.06 * q]]]);
  m.ball('head', h.p, h.r, D, { k: 0.05, em: 0.12 });
  if (!st) m.chain(['tail1', 'tail2', 'tail2'], [[0, 0.33 * q, 0], [0.03 * q, 0.2 * q, -0.02], [-0.03 * q, 0.1 * q, -0.05 * q], [0.04 * q, 0.03 * q, -0.1 * q]], [0.13 * q, 0.085 * q, 0.05 * q, 0.012], D, { k: 0.05, em: 0.12 });
  // fes ve püskül
  sub(m, 'fes', 0.019 * q, () => {
    koni(m, 'head', [0, hy + 0.085 * q, 0], [0, hy + 0.33 * q, -0.015 * q], (st ? 0.165 : 0.2) * q, (st ? 0.125 : 0.15) * q, F, { yum: 0.02 * q });
    m.cap('head', [0, hy + 0.33 * q, -0.015 * q], [0, hy + 0.36 * q, -0.015 * q], 0.014 * q, 0.011 * q, F, { k: 0.01 });
  });
  m.bone('earL', 'head', [0, hy + 0.35 * q, -0.015 * q]);
  sub(m, 'puskul', 0.014, () => {
    const L = [[0, hy + 0.35 * q, -0.015 * q], [0.1 * q, hy + 0.345 * q, 0.01], [0.17 * q, hy + 0.27 * q, 0.02], [0.185 * q, hy + 0.15 * q, 0.03]];
    m.chain('earL', L, [0.012, 0.012, 0.014, 0.022].map(x => x * q), '#2a2438', { k: 0.004 });
    for (let i = 0; i < 6; i++) m.cap('earL', L[3], add(L[3], [S(i * 1.05) * 0.03 * q, -0.12 * q, C(i * 1.05) * 0.03 * q]), 0.011 * q, 0.006, '#2a2438', { k: 0.003 });
    m.torus('earL', add(L[3], [0, -0.012 * q, 0]), 0.02 * q, 0.007 * q, '#f0c45a', { gl: 0.9, k: 0 });
  });
  if (st) {
    const K = '#3a3560',
      Yk = '#f4eefc';
    const R = y => (0.135 + 0.15 * cl((0.62 * q - y) / (0.6 * q)) ** 1.1) * q;
    ortu(m, [['chest', 0.36 * q, 0.62 * q], ['tail1', 0.18 * q, 0.4 * q], ['tail2', 0.02 * q, 0.21 * q]], { R, n: 8, dal: 0.13, c: K, k: 0.04 });
    m.ball('chest', [0, 0.58 * q, 0], [0.16 * q, 0.09 * q, 0.13 * q], K, { k: 0.05 });
    m.tint((x, y, z) => {
      const X = Math.abs(x) / q,
        Yy = y / q;
      if (z < 0.02 || Yy > 0.66) return null;
      if (X < 0.012 + (Yy - 0.4) * 0.35 && Yy > 0.4) return [...hex(Yk), 1];
      return X < 0.008 ? [...hex('#241f44'), 1] : null;
    });
    sub(m, 'papyon', 0.014, () => mir(s => petal(m, 'chest', [0, 0.625 * q, 0.13 * q], [s, 0.12, 0.25], 0.11 * q, 0.085 * q, 0.4, F, {})) || m.ball('chest', [0, 0.625 * q, 0.14 * q], 0.018 * q, '#f0c45a', { gl: 0.9 }));
    sub(m, 'altin', 0.013, () => {
      for (let i = 0; i < 3; i++) m.ball('chest', [0, (0.5 - i * 0.075) * q, (0.165 + i * 0.02) * q], 0.014 * q, '#f0c45a', { gl: 0.9, k: 0 });
    });
    mir((s, n) => {
      const p = [s * 0.13 * q, 0.58 * q, 0],
        d = [s * 0.27 * q, 0.47 * q, 0.04 * q],
        e = s > 0 ? [0.3 * q, 0.6 * q, 0.15 * q] : [-0.3 * q, 0.36 * q, 0.13 * q];
      kol(m, s, n, 'chest', p, d, e, 0.05 * q, K, { el: '#f6f2ff' });
    });
    sub(m, 'baston', 0.015, () => {
      const p = [-0.3 * q, 0.38 * q, 0.16 * q];
      m.cap('armR2', p, add(p, [-0.03 * q, -0.34 * q, 0.03 * q]), 0.014 * q, 0.012 * q, '#5a3a28', { k: 0 }).ball('armR2', add(p, [0, 0.03 * q, 0]), 0.028 * q, '#f0c45a', { gl: 0.9 });
    });
    // burma bıyık ve tek gözlük
    sub(m, 'biyik', 0.013, () => mir(s => m.chain('head', [P(h, s * 0.04, -0.3, 1.0), P(h, s * 0.36, -0.42, 0.98), P(h, s * 0.7, -0.28, 0.84), P(h, s * 0.82, -0.04, 0.76)], [0.024 * q, 0.028 * q, 0.016 * q, 0.004], '#5a5090', { k: 0.014 })));
    sub(m, 'gozluk', 0.012, () => {
      m.torus('head', P(h, 0.42, 0.06, 0.95), 0.066 * q, 0.008 * q, '#f0c45a', { gl: 0.9, rot: [84, 0, -22] });
      m.chain('head', [P(h, 0.72, -0.1, 0.76), P(h, 0.9, -0.5, 0.6), P(h, 0.6, -1.0, 0.5)], [0.004, 0.004, 0.004], '#f0c45a', { k: 0, gl: 0.9 });
    });
  }
  govde(m);
  yuz(m, h, { plan: 'spirit', ex: 0.42, ey: 0.04, es: 0.5, my: -0.46, mw: 0.4, mouth: st ? false : true, ag: 'cat', ir: '#5a3fc0', lid: D, cheek: !st });
  hal(m, 'mor', 0.5, 0.01, (st ? 0.3 : 0.17) * q);
};
Y('fescik', 'Fesçik', 'Sahipsiz Fes', 'hayalet', 'hizli', { ev: [27, 'fesefendi'], hab: 'gece' }, 'Eski bir tramvayda unutulmuş, sahibini baş baş arıyor. Uyanınca saçınız dağılmışsa gece başınızda dinlenmiştir.', m => fesli(m, 0));
Y('fesefendi', 'Fesefendi', 'Son Tramvay Yolcusu', 'hayalet', 'buyucu', { hab: 'gece' }, 'Her gece yarısı durakta görünür, selamını verir, gelmeyen tramvayı bekler. Yer isteyene mutlaka yerini bırakır.', m => fesli(m, 1));

// ================= KARA TREN =================
Y('dudukce', 'Düdükçe', 'Buharlı Islık', 'hayalet koz', 'hizli', { ev: [30, 'karatren'], hab: 'gece' }, 'Terk edilmiş istasyonun düdüğünde yaşar. Tren gelmese de saat başı öter, çünkü birinin beklediğini bilir.', m => {
  const M = '#e0a840',
    D = '#e8eef8';
  m.cur.cell = 0.022;
  kemikler(m, [['hips', 'root', [0, 0.26, 0]], ['chest', 'hips', [0, 0.32, 0]], ['head', 'chest', [0, 0.36, 0]], ['tail1', 'hips', [0, 0.2, -0.02]], ['tail2', 'tail1', [0.02, 0.1, -0.05]]]);
  torna(m, 'head', [[0.12, 0.3], [0.165, 0.36], [0.175, 0.5], [0.15, 0.58]], M, { k: 0.015, gl: 0.9 });
  sub(m, 'metal', 0.016, () => {
    m.torus('head', [0, 0.34, 0], 0.165, 0.022, '#c98a2e', { gl: 0.9 }).torus('head', [0, 0.585, 0], 0.15, 0.018, '#c98a2e', { gl: 0.9 });
    m.ball('head', [0, 0.62, 0], [0.13, 0.05, 0.13], M, { gl: 0.9, k: 0.01 }).cap('head', [0, 0.66, 0], [0, 0.72, 0], 0.03, 0.04, '#c98a2e', { gl: 0.9 });
    m.cap('head', [0.14, 0.5, -0.05], [0.27, 0.56, -0.09], 0.026, 0.022, M, { gl: 0.9 }).torus('head', [0.31, 0.58, -0.1], 0.04, 0.013, '#c94a3a', { rot: [90, 30, 0] });
  });
  sub(m, 'buhar', 0.024, () => {
    m.chain(['tail1', 'tail2', 'tail2'], [[0, 0.27, 0], [0.04, 0.17, -0.02], [-0.03, 0.09, -0.05], [0.03, 0.02, -0.1]], [0.12, 0.085, 0.055, 0.014], D, { k: 0.05, em: 0.2 });
    m.bone('earL', 'head', [0, 0.72, 0]);
    for (const [x, y, z, r] of [[0, 0.77, 0, 0.05], [0.05, 0.84, 0.01, 0.062], [-0.03, 0.9, -0.02, 0.055], [0.03, 0.97, -0.03, 0.038]]) m.ball('earL', [x, y, z], r, D, { k: 0.03, em: 0.2 });
  });
  mir((s, n) => {
    sub(m, 'buhar', 0.024, () => {
      const p = [s * 0.15, 0.4, 0.03],
        e = [s * 0.27, 0.36, 0.1];
      m.bone('arm' + n, 'chest', p);
      m.cap('arm' + n, p, e, 0.032, 0.04, D, { k: 0.02, em: 0.2 });
    });
  });
  govde(m);
  yuz(m, { p: [0, 0.46, 0], r: [0.178, 0.16, 0.178], b: 'head' }, { plan: 'spirit', ex: 0.42, ey: 0.1, es: 0.52, my: -0.46, mw: 0.32, ag: 'o', ir: '#ff8a2e', lid: M });
  hal(m, 'buz', 0.4, 0.0, 0.17);
});
Y('karatren', 'Karatren', 'Gecikmiş Sefer', 'hayalet koz', 'guclu', { hab: 'gece' }, 'Rayı olmayan yerlerden geçer, kimseyi ezmez, kimseyi bırakmaz. Gurbetten dönenleri bedava taşır; bileti bir türküdür.', m => {
  const q = 1.45,
    K = '#3a3650',
    K2 = '#57507a',
    R1 = '#c9403a',
    G = '#f0c45a',
    D = '#cfd8f0',
    y = 0.42 * q;
  m.cur.cell = 0.032;
  kemikler(m, [['hips', 'root', [0, y, -0.1 * q]], ['chest', 'hips', [0, y, 0.1 * q]], ['head', 'chest', [0, y + 0.02 * q, 0.26 * q]], ['tail1', 'hips', [0, y, -0.42 * q]], ['tail2', 'tail1', [0, y - 0.04 * q, -0.62 * q]]]);
  // kazan: yatay silindir
  koni(m, 'chest', [0, y, -0.2 * q], [0, y, 0.36 * q], 0.2 * q, 0.2 * q, K, { yum: 0.03 * q, k: 0.01 });
  koni(m, 'head', [0, y, 0.33 * q], [0, y, 0.44 * q], 0.225 * q, 0.215 * q, K2, { yum: 0.035 * q, k: 0.01 });
  // makinist kulübesi
  m.box('hips', [0, y + 0.07 * q, -0.32 * q], [0.23 * q, 0.27 * q, 0.15 * q], 0.03 * q, K, { k: 0.01 });
  sub(m, 'dam', 0.026, () => m.ball('hips', [0, y + 0.35 * q, -0.32 * q], [0.28 * q, 0.06 * q, 0.2 * q], R1, { k: 0 }));
  mir(s => m.paint('box', [[s * 0.235 * q, y + 0.16 * q, -0.32 * q], [0.03 * q, 0.075 * q, 0.075 * q], 0.01], '#ffd98a', { soft: 0.006, em: 1 }));
  sub(m, 'altin', 0.022, () => {
    for (const z of [-0.08, 0.12, 0.3]) m.torus('chest', [0, y, z * q], 0.203 * q, 0.012 * q, G, { rot: [90, 0, 0], gl: 0.9, k: 0 });
    m.torus('head', [0, y, 0.445 * q], 0.2 * q, 0.012 * q, G, { rot: [90, 0, 0], gl: 0.9, k: 0 });
    // çan ve kubbe
    m.ball('chest', [0, y + 0.21 * q, 0.02 * q], [0.07 * q, 0.075 * q, 0.07 * q], G, { gl: 0.9 });
  });
  sub(m, 'baca', 0.022, () => {
    koni(m, 'chest', [0, y + 0.16 * q, 0.24 * q], [0, y + 0.36 * q, 0.24 * q], 0.055 * q, 0.075 * q, K, { yum: 0.01 });
    m.torus('chest', [0, y + 0.37 * q, 0.24 * q], 0.08 * q, 0.02 * q, R1, { k: 0 });
  });
  // fener: tepesinde
  sub(m, 'lamba2', 0.016, () => m.ball('head', [0, y + 0.255 * q, 0.42 * q], [0.055 * q, 0.055 * q, 0.04 * q], '#fff0b8', { em: 1, k: 0 }));
  sub(m, 'metal', 0.02, () => {
    m.torus('head', [0, y + 0.255 * q, 0.43 * q], 0.058 * q, 0.014 * q, K2, { rot: [90, 0, 0], gl: 0.9 });
    // önde kürek ızgara
    for (let i = -3; i <= 3; i++) m.cap('head', [i * 0.055 * q, y - 0.16 * q, 0.42 * q], [i * 0.075 * q, y - 0.34 * q, (0.6 - Math.abs(i) * 0.035) * q], 0.017 * q, 0.014 * q, R1, { k: 0.002 });
    m.cap('head', [-0.23 * q, y - 0.34 * q, 0.5 * q], [0, y - 0.345 * q, 0.61 * q], 0.018 * q, 0.018 * q, R1, { k: 0.004 }).cap('head', [0.23 * q, y - 0.34 * q, 0.5 * q], [0, y - 0.345 * q, 0.61 * q], 0.018 * q, 0.018 * q, R1, { k: 0.004 });
  });
  // tekerlekler (bacak kemikleri)
  mir((s, n) => {
    for (const [k, z, r] of [['F', 0.18, 0.13], ['B', -0.2, 0.17]]) {
      const p = [s * 0.21 * q, y - 0.2 * q, z * q];
      m.bone('leg' + k + n, 'hips', p);
      sub(m, 'metal', 0.02, () => {
        m.torus('leg' + k + n, p, r * q, 0.026 * q, R1, { rot: [0, 0, 90], k: 0 }).cap('leg' + k + n, add(p, [-s * 0.03 * q, 0, 0]), add(p, [s * 0.03 * q, 0, 0]), 0.035 * q, 0.03 * q, G, { gl: 0.9 });
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * T2;
          m.cap('leg' + k + n, p, add(p, [0, S(a) * r * q, C(a) * r * q]), 0.012 * q, 0.012 * q, R1, { k: 0.004 });
        }
      });
    }
  });
  // buhar yelesi ve kuyruk
  sub(m, 'buhar', 0.036, () => {
    m.bone('earL', 'chest', [0, y + 0.38 * q, 0.24 * q]);
    for (const [x, Yy, z, r] of [[0, 0.44, 0.22, 0.07], [0.03, 0.54, 0.13, 0.095], [-0.05, 0.6, 0.0, 0.11], [0.05, 0.64, -0.15, 0.1], [-0.02, 0.62, -0.3, 0.075]]) m.ball('earL', [x * q, y + Yy * q, z * q], r * q, D, { k: 0.06, em: 0.15 });
    for (const [z, r] of [[-0.5, 0.17], [-0.64, 0.14], [-0.78, 0.09]]) m.ball(z < -0.6 ? 'tail2' : 'tail1', [S(z * 9) * 0.04 * q, y - 0.05 * q, z * q], r * q, D, { k: 0.08, em: 0.15 });
  });
  govde(m);
  m.meta.heavy = 1;
  yuz(m, { p: [0, y, 0.34 * q], r: [0.2 * q, 0.2 * q, 0.115 * q], b: 'head' }, { plan: 'float', ex: 0.4, ey: 0.1, es: 0.5, my: -0.44, mw: 0.62, ag: 'wide', ir: '#ff7a2e', lid: K2, heavy: 1, cheek: 0, isil: '#ffb060' });
  hal(m, 'mavi', 0.45, 0.0, 0.16 * q);
});

// ================= AK GEYİK =================
Y('akgeyik', 'Akgeyik', 'Sis Kılavuzu', 'hayalet isik', 'hizli', { hab: 'gece', leg: 1 }, 'Peşine düşen avcıyı hep aynı pınara götürür; okunu orada bırakan bir daha ava çıkmaz. İzinde kar erimez, çiçek açar.', m => {
  const q = 1.0,
    A1 = '#f4f6ff',
    k = dort(m, { st: 2, q, c: A1, b: '#ffffff', foot: '#b8c4ec', shin: '#dfe6ff', kafa: 'geyik', hs: [0.84, 0.86, 0.92], bas: 0.86, bacak: 0.72, boyun: 1.12, en: 0.86, bac: 1.12 }),
    b = burun(m, k.h, '#ffffff');
  kulak(m, k.h, 'yan', A1, '#c8d0ff', { yuk: 0.25, k: 0.9 });
  // dallanan, uçları ışıyan boynuzlar
  mir(s => {
    const a = P(k.h, s * 0.4, 0.82, -0.1),
      R = 0.25,
      pt = (x, y, z) => add(a, [s * x * R, y * R, z * R]);
    sub(m, 'kristal', 0.018, () => {
      m.chain('head', [a, pt(0.5, 0.9, -0.3), pt(1.2, 1.7, -0.5), pt(1.5, 2.7, -0.2), pt(1.2, 3.5, 0.2)], [0.036, 0.032, 0.026, 0.02, 0.008], '#e4ecff', { em: 0.35, k: 0.012 });
      for (const [p, e] of [[[0.5, 0.9, -0.3], [0.3, 1.5, 0.6]], [[1.2, 1.7, -0.5], [2.1, 2.2, -0.5]], [[1.42, 2.3, -0.34], [2.3, 3.1, -0.2]], [[1.35, 2.0, -0.42], [0.7, 2.6, 0.0]]]) m.cap('head', pt(...p), pt(...e), 0.02, 0.007, '#e4ecff', { em: 0.35, k: 0.012 });
    });
    sub(m, 'isik', 0.014, () => {
      for (const e of [[1.2, 3.5, 0.2], [0.3, 1.5, 0.6], [2.1, 2.2, -0.5], [2.3, 3.1, -0.2], [0.7, 2.6, 0.0]]) m.ball('head', pt(...e), 0.024, '#fff6d0', { em: 1, k: 0 });
    });
  });
  // boyunda sis yelesi, kısa kuyruk
  sub(m, 'yele', 0.024, () => {
    for (let i = 0; i < 9; i++) {
      const t = i / 8,
        p = lerp([0, k.h.p[1] + 0.04, k.h.p[2] - 0.16], [0, k.y + k.r * 0.7, k.L * 0.7], t);
      petal(m, t < 0.4 ? 'head' : 'neck', p, [S(i * 2.2) * 0.35, 0.1, -1], 0.24, 0.12, 0.35, '#ffffff', { cf: u => (u > 0.55 ? '#c0ccff' : '#ffffff'), tip: 1, em: 0.2 });
    }
    m.bone('tail1', 'hips', k.kuy);
    for (let i = -1; i < 2; i++) petal(m, 'tail1', k.kuy, [i * 0.3, 0.5, -1], 0.2, 0.09, 0.4, '#ffffff', { tip: 1 });
  });
  benek(m, '#cfe0ff', { p: k.gov.p, r: k.gov.r, n: 18, k: 0.036, y0: 0.2, em: 0.9 });
  m.paint('ball', [P(k.h, 0, 0.55, 0.85), [0.03, 0.05, 0.04]], '#fff0b8', { soft: 0.01, em: 1 });
  govde(m);
  yuz(m, k.h, { b, plan: 'quad', ey: 0.06, ex: 0.52, es: 0.5, ir: '#7fb0ff', lid: A1, isil: '#dfe8ff', mw: 0.26, cheek: 0 });
  hal(m, 'buz', 0.55, 0.0, 0.3);
});

// ================= SİSTEKİ TAYFA =================
const tayfa = (m, st) => {
  const q = st ? 1.5 : 1,
    D = ['#cfe4ee', '#a9c4d6'][st],
    L = '#24406e';
  m.cur.cell = 0.024 * q;
  const hy = (st ? 0.84 : 0.62) * q,
    h = { p: [0, hy, 0.02 * q], r: [(st ? 0.17 : 0.2) * q, (st ? 0.165 : 0.185) * q, (st ? 0.165 : 0.185) * q], b: 'head' };
  kemikler(m, [['hips', 'root', [0, 0.32 * q, 0]], ['chest', 'hips', [0, 0.44 * q, 0]], ['neck', 'chest', [0, hy - 0.2 * q, 0]], ['head', 'neck', [0, hy - 0.12 * q, 0.01]], ['tail1', 'hips', [0, 0.26 * q, -0.02]], ['tail2', 'tail1', [0, 0.12 * q, -0.06 * q]]]);
  m.ball('head', h.p, h.r, D, { k: 0.05, em: 0.12 });
  if (!st) {
    m.ball('chest', [0, 0.4 * q, 0], [0.165 * q, 0.15 * q, 0.145 * q], '#ffffff', { k: 0.05 });
    m.tint((x, y, z) => (y < 0.5 * q && y > 0.28 * q && S((y * 78) / q) > 0 ? [...hex(L), 1] : null));
    m.chain(['tail1', 'tail2', 'tail2'], [[0, 0.3 * q, 0], [0.03 * q, 0.19 * q, -0.03], [-0.03 * q, 0.1 * q, -0.07 * q], [0.03 * q, 0.03 * q, -0.13 * q]], [0.135 * q, 0.095 * q, 0.06 * q, 0.014], D, { k: 0.04, em: 0.12, cs: 0.008 });
    mir((s, n) => {
      const p = [s * 0.14 * q, 0.46 * q, 0.02];
      kol(m, s, n, 'chest', p, [s * 0.25 * q, 0.42 * q, 0.05 * q], [s * 0.3 * q, (s > 0 ? 0.52 : 0.34) * q, 0.11 * q], 0.043 * q, '#ffffff', { el: D });
    });
    sub(m, 'baslik', 0.018, () => {
      m.ball('head', [0, hy + 0.13 * q, -0.01], [0.178 * q, 0.12 * q, 0.17 * q], '#c9403a', { k: 0.02 }).cap('head', [0.02, hy + 0.2 * q, -0.03], [0.13 * q, hy + 0.27 * q, -0.08 * q], 0.085 * q, 0.03 * q, '#c9403a', { k: 0.04 });
      m.torus('head', [0, hy + 0.085 * q, 0.0], 0.175 * q, 0.03 * q, '#e2574c', { rot: [-6, 0, 0], k: 0.004 }).ball('head', [0.15 * q, hy + 0.28 * q, -0.09 * q], 0.042 * q, '#ffffff', { k: 0 });
    });
    sub(m, 'atki', 0.016, () => petal(m, 'chest', [0, 0.49 * q, 0.13 * q], [0.25, -1, 0.35], 0.15 * q, 0.09 * q, 0.3, '#c9403a', {}).torus('chest', [0, 0.51 * q, 0.01], 0.13 * q, 0.026 * q, '#c9403a', { rot: [14, 0, 0] }));
  } else {
    const K = '#22385c',
      R = y => (0.17 + 0.15 * cl((0.68 * q - y) / (0.66 * q)) ** 1.1) * q;
    ortu(m, [['chest', 0.38 * q, 0.66 * q], ['tail1', 0.18 * q, 0.42 * q], ['tail2', 0.02 * q, 0.21 * q]], { R, n: 7, dal: 0.12, c: K, k: 0.04 });
    m.ball('chest', [0, 0.62 * q, 0], [0.205 * q, 0.1 * q, 0.15 * q], K, { k: 0.05 });
    m.tint((x, y, z) => {
      const X = Math.abs(x) / q,
        Yy = y / q;
      return z > 0 && Yy < 0.68 && X < 0.01 ? [...hex('#14233c'), 1] : z > 0 && Yy < 0.6 && Math.abs(X - 0.075 - (0.6 - Yy) * 0.05) < 0.008 ? [...hex('#f0c45a'), 1] : null;
    });
    // kalkık yaka, sis sakal, kaptan şapkası
    sub(m, 'yaka', 0.02, () => mir(s => petal(m, 'neck', [s * 0.05 * q, 0.66 * q, 0.03 * q], [s * 0.85, 0.75, -0.1], 0.2 * q, 0.17 * q, 0.3, K, { cf: t => (t > 0.8 ? '#f0c45a' : K) })));
    sub(m, 'buhar', 0.022, () => {
      for (let i = 0; i < 9; i++) {
        const a = (i - 4) * 0.24;
        petal(m, 'head', P(h, S(a) * 0.86, -0.36, C(a) * 0.84), [S(a) * 0.6, -1, 0.35], (0.26 - Math.abs(i - 4) * 0.022) * q, 0.085 * q, 0.4, '#e8f4fa', { tip: 1, curve: 0.12, em: 0.15 });
      }
    });
    sub(m, 'sapka', 0.018, () => {
      m.ball('head', [0, hy + 0.175 * q, -0.015 * q], [0.2 * q, 0.075 * q, 0.195 * q], '#f4f2ea', { k: 0.01 }).torus('head', [0, hy + 0.115 * q, 0], 0.165 * q, 0.026 * q, '#14233c', { sy: 1.4, k: 0.004 });
      m.ball('head', [0, hy + 0.09 * q, 0.165 * q], [0.12 * q, 0.014 * q, 0.07 * q], '#14233c', { k: 0, gl: 0.6 });
    });
    sub(m, 'rozet', 0.013, () => {
      const p = [0, hy + 0.15 * q, 0.178 * q];
      m.torus('head', add(p, [0, 0.026 * q, 0]), 0.011 * q, 0.005 * q, '#f0c45a', { rot: [90, 0, 0], gl: 0.9, k: 0 }).cap('head', add(p, [0, 0.014 * q, 0]), add(p, [0, -0.024 * q, 0]), 0.006 * q, 0.006 * q, '#f0c45a', { gl: 0.9 });
      m.chain('head', [add(p, [-0.026 * q, -0.008 * q, 0]), add(p, [0, -0.028 * q, 0]), add(p, [0.026 * q, -0.008 * q, 0])], [0.004 * q, 0.007 * q, 0.004 * q], '#f0c45a', { gl: 0.9, k: 0 });
    });
    mir((s, n) => {
      const p = [s * 0.17 * q, 0.62 * q, 0],
        d = [s * 0.31 * q, 0.5 * q, 0.05 * q],
        e = s > 0 ? [0.37 * q, 0.63 * q, 0.17 * q] : [-0.35 * q, 0.38 * q, 0.13 * q];
      kol(m, s, n, 'chest', p, d, e, 0.06 * q, K, { el: D });
      sub(m, 'altin', 0.014, () => m.torus('arm' + n + '2', lerp(d, e, 0.62), 0.062 * q, 0.009 * q, '#f0c45a', { rot: s > 0 ? [35, 0, -20] : [50, 0, 10], gl: 0.9, k: 0 }));
    });
    // elinde gemici feneri
    const f = [0.38 * q, 0.5 * q, 0.2 * q];
    sub(m, 'lamba2', 0.015, () => m.ball('armL2', add(f, [0, -0.02 * q, 0]), [0.045 * q, 0.055 * q, 0.045 * q], '#ffe08a', { em: 1, k: 0 }));
    sub(m, 'kandil', 0.013, () => {
      m.cap('armL2', add(f, [0, 0.045 * q, 0]), add(f, [0, 0.075 * q, 0]), 0.045 * q, 0.014 * q, '#c98a2e', { gl: 0.9 }).cap('armL2', add(f, [0, -0.08 * q, 0]), add(f, [0, -0.095 * q, 0]), 0.046 * q, 0.05 * q, '#c98a2e', { gl: 0.9 }).torus('armL2', add(f, [0, 0.11 * q, 0]), 0.03 * q, 0.006 * q, '#c98a2e', { rot: [90, 0, 0], gl: 0.9 });
      for (let i = 0; i < 4; i++) m.cap('armL2', add(f, [S(i * 1.57) * 0.05 * q, 0.04 * q, C(i * 1.57) * 0.05 * q]), add(f, [S(i * 1.57) * 0.05 * q, -0.08 * q, C(i * 1.57) * 0.05 * q]), 0.006 * q, 0.006 * q, '#c98a2e', { gl: 0.9 });
    });
  }
  govde(m);
  yuz(m, h, { plan: 'spirit', ex: 0.42, ey: 0.0, es: 0.5, my: -0.44, mw: 0.36, mouth: st ? false : true, ir: '#2f8fa0', lid: D, cheek: !st });
  hal(m, 'buz', 0.5, 0.01, (st ? 0.3 : 0.18) * q);
};
Y('tayfacik', 'Tayfacık', 'Sis Çocuğu', 'su hayalet', 'denge', { ev: [28, 'sisreis'], hab: su }, 'Limana sis inince güverteye çıkar, halatları sıkılar. Sabah düğümlerin hepsi fiyonk olmuştur.', m => tayfa(m, 0));
Y('sisreis', 'Sisreis', 'Görünmez Kaptan', 'su hayalet', 'guclu', { hab: su }, 'Fırtınada yolunu şaşıran teknenin önünde bir fener belirir. Limana varınca teşekkür edecek kimse bulunmaz.', m => tayfa(m, 1));

// ================= BATIK KALYON =================
Y('batikalyon', 'Batıkalyon', 'Dönmeyen Gemi', 'su hayalet', 'dayanikli', { hab: su, r: 0.35 }, 'Dibe indiği gün yola devam etmeye karar vermiş. Yelkenleri rüzgârla değil, gemicilerin ninnileriyle dolar.', m => {
  const q = 1.5,
    O = '#6f7f8a',
    O2 = '#53626e',
    YE = '#dfeef2',
    y = 0.34 * q;
  m.cur.cell = 0.03;
  kemikler(m, [['hips', 'root', [0, y, 0]], ['chest', 'hips', [0, y, 0.08 * q]], ['head', 'chest', [0, y + 0.02 * q, 0.22 * q]], ['tail1', 'hips', [0, y, -0.3 * q]], ['tail2', 'tail1', [0, y - 0.05 * q, -0.5 * q]]]);
  // tekne: burnu kalkık, karnı geniş
  const L = [[-0.42, 0.11, 0.1], [-0.25, 0.19, 0.02], [0, 0.215, -0.02], [0.22, 0.19, 0.0], [0.4, 0.12, 0.07], [0.52, 0.045, 0.14]];
  for (let i = 0; i < L.length - 1; i++) m.cap(i < 1 ? 'tail1' : i < 3 ? 'hips' : 'head', [0, y + L[i][2] * q, L[i][0] * q], [0, y + L[i + 1][2] * q, L[i + 1][0] * q], L[i][1] * q, L[i + 1][1] * q, O, { k: 0.05 });
  m._add('hips', (x, Yy, z) => -(Yy - (y + 0.1 * q + z * z * 0.42)) * 0.9, [0, y + 0.4 * q, 0], 0.62 * q, O, { neg: 1, k: 0.02 });
  serit2(m, O2, y, q);
  sub(m, 'guverte', 0.024, () => {
    m.ball('hips', [0, y + 0.07 * q, 0], [0.17 * q, 0.03 * q, 0.36 * q], '#8a7a66', { k: 0 });
    m.box('tail1', [0, y + 0.18 * q, -0.32 * q], [0.15 * q, 0.1 * q, 0.1 * q], 0.02, O2, { k: 0.01 });
  });
  sub(m, 'direk', 0.018, () => {
    m.cap('chest', [0, y + 0.05 * q, 0.02 * q], [0, y + 0.86 * q, -0.02 * q], 0.022 * q, 0.014 * q, '#8a6a4a', { k: 0 }).cap('tail1', [0, y + 0.1 * q, -0.26 * q], [0.02 * q, y + 0.6 * q, -0.3 * q], 0.018 * q, 0.011 * q, '#8a6a4a', { k: 0 });
    m.cap('head', [0, y + 0.13 * q, 0.42 * q], [0, y + 0.3 * q, 0.74 * q], 0.02 * q, 0.01 * q, '#8a6a4a', { k: 0 });
    for (const [h2, w, z] of [[0.76, 0.24, 0], [0.4, 0.3, 0.01]]) m.cap('chest', [-w * q, y + h2 * q, z], [w * q, y + h2 * q, z], 0.012 * q, 0.012 * q, '#8a6a4a', { k: 0 });
  });
  // yırtık yelkenler
  sub(m, 'yelken', 0.02, () => {
    m.sheet('chest', 15, 15, (u, w) => { const X = (u - 0.5) * (0.44 + w * 0.12) * q, al = w > 0.85 ? S(u * 23) * 0.025 + S(u * 9 + 1) * 0.03 : 0; return [X, y + (0.75 - w * 0.33 + al) * q, (0.03 + S(PI * w) * S(PI * u) * 0.13) * q]; }, (u, w) => (Math.hypot(u - 0.5, (w - 0.5) * 0.9) < 0.17 && Math.hypot(u - 0.57, (w - 0.45) * 0.9) > 0.15 ? '#7fb0c8' : S(w * 40) > 0.94 ? '#b8d0d8' : YE), { th: () => 0.006 });
    m.sheet('tail1', 11, 13, (u, w) => [(u - 0.5) * 0.34 * q, y + (0.56 - w * 0.3 + (w > 0.85 ? S(u * 17) * 0.03 : 0)) * q, (-0.29 + S(PI * w) * S(PI * u) * 0.09) * q], (u, w) => (S(w * 34) > 0.94 ? '#b8d0d8' : YE), { th: () => 0.006 });
    m.bone('earL', 'chest', [0, y + 0.86 * q, -0.02 * q]);
    petal(m, 'earL', [0, y + 0.86 * q, -0.02 * q], [0.2, 0.05, -1], 0.2 * q, 0.09 * q, 0.2, '#5fb0c8', { up: [1, 0, 0], tip: 1 });
  });
  // yosun ve kıç feneri
  sub(m, 'yosun', 0.02, () => {
    for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, z = -0.34 + i * 0.085; petal(m, z > 0.2 ? 'head' : 'hips', [s * (0.2 - Math.abs(z) * 0.18) * q, y + 0.03 * q, z * q], [s * 0.4, -1, 0], (0.13 + (i % 3) * 0.05) * q, 0.045 * q, 0.3, '#6fae8a', { up: [0, 0, 1], tip: 1 }); }
  });
  sub(m, 'lamba2', 0.016, () => m.ball('tail1', [0, y + 0.38 * q, -0.46 * q], [0.042 * q, 0.052 * q, 0.042 * q], '#b8ffe8', { em: 1, k: 0 }));
  sub(m, 'kandil', 0.014, () => m.cap('tail1', [0, y + 0.43 * q, -0.46 * q], [0, y + 0.47 * q, -0.46 * q], 0.04 * q, 0.01 * q, '#c98a2e', { gl: 0.9 }).cap('tail1', [0, y + 0.33 * q, -0.46 * q], [0, y + 0.2 * q, -0.4 * q], 0.014 * q, 0.012 * q, '#c98a2e', { gl: 0.9 }));
  govde(m);
  yuz(m, { p: [0, y + 0.02 * q, 0.24 * q], r: [0.17 * q, 0.16 * q, 0.24 * q], b: 'head' }, { plan: 'swim', ex: 0.72, ey: 0.12, es: 0.4, my: -0.4, mw: 0.6, ag: 'wide', ir: '#8fffe0', lid: O, cheek: 0, isil: '#8fffe0' });
  hal(m, 'yesil', 0.5, 0.0, 0.24 * q);
});
function serit2(m, c, y, q) {
  m.tint((x, Y1, z, k, n) => (Math.abs(n[1]) < 0.85 && Math.abs((((Y1 - y - z * z * 0.42) / q) * 17) % 1) < 0.09 ? [...hex(c), 1] : null));
}

// ================= ALAZLAR =================
const alaz = (m, st) => {
  const q = st ? 1.5 : 1,
    K = ['#8fe0ff', '#7fa8ff'][st],
    I = ['#e8fcff', '#e4ecff'][st],
    U1 = ['#3f8fe0', '#5a4fd0'][st];
  m.cur.cell = 0.024 * q;
  const hy = (st ? 0.72 : 0.36) * q,
    h = { p: [0, hy, 0.02 * q], r: [(st ? 0.17 : 0.2) * q, (st ? 0.17 : 0.19) * q, (st ? 0.16 : 0.18) * q], b: 'head' };
  kemikler(m, [['hips', 'root', [0, (st ? 0.34 : 0.26) * q, 0]], ['chest', 'hips', [0, (st ? 0.48 : 0.3) * q, 0]], ['head', 'chest', [0, hy - 0.08 * q, 0]], ['tail1', 'hips', [0, (st ? 0.28 : 0.2) * q, -0.01]], ['tail2', 'tail1', [0, 0.1 * q, -0.03 * q]], ['earL', 'head', [0, hy + 0.12 * q, 0]], ['earL2', 'earL', [0, hy + 0.27 * q, -0.02]]]);
  const em = 0.62;
  m.ball('head', h.p, h.r, K, { k: 0.05, em });
  // tepeye savrulan alev dili
  m.chain(['earL', 'earL2', 'earL2'], [[0, hy + 0.08 * q, 0], [0.03 * q, hy + 0.23 * q, -0.02 * q], [-0.035 * q, hy + 0.35 * q, -0.04 * q], [0.02 * q, hy + 0.5 * q, -0.05 * q]], [0.15 * q, 0.1 * q, 0.055 * q, 0.008], U1, { k: 0.06, em, cs: 0.05 });
  mir(s => {
    m.chain('earL', [[s * 0.1 * q, hy + 0.08 * q, -0.01], [s * 0.18 * q, hy + 0.19 * q, -0.03 * q], [s * 0.15 * q, hy + 0.32 * q, -0.05 * q]], [0.085 * q, 0.05 * q, 0.008], U1, { k: 0.05, em, cs: 0.04 });
    if (st) m.chain('earL', [[s * 0.15 * q, hy + 0.0, -0.03 * q], [s * 0.28 * q, hy + 0.06 * q, -0.06 * q], [s * 0.31 * q, hy + 0.2 * q, -0.08 * q]], [0.06 * q, 0.04 * q, 0.007], U1, { k: 0.04, em, cs: 0.04 });
  });
  m.paint('ball', [P(h, 0, -0.1, 0.6), [0.15 * q, 0.15 * q, 0.14 * q]], I, { soft: 0.05, em: 0.5 });
  if (!st) {
    m.chain(['tail1', 'tail2', 'tail2'], [[0, 0.28 * q, 0], [0.02 * q, 0.17 * q, -0.01], [-0.02 * q, 0.09 * q, -0.03 * q], [0.02 * q, 0.02 * q, -0.06 * q]], [0.13 * q, 0.085 * q, 0.045 * q, 0.01], K, { k: 0.05, em });
    sub(m, 'alev', 0.018, () => { for (const [x, y, z, r] of [[-0.27, 0.42, 0.02, 0.034], [0.28, 0.33, -0.04, 0.028], [0.23, 0.55, 0.03, 0.02]]) m.ball('hips', [x * q, y * q, z * q], r * q, K, { em: 0.9, k: 0 }).cap('hips', [x * q, (y + 0.01) * q, z * q], [x * q, (y + 0.09) * q, z * q], r * 0.7 * q, 0.004, U1, { em: 0.9, k: 0.02 }); });
  } else {
    const R = y => (0.13 + 0.14 * cl((0.6 * q - y) / (0.58 * q)) ** 1.2) * q;
    ortu(m, [['chest', 0.34 * q, 0.6 * q], ['tail1', 0.17 * q, 0.38 * q], ['tail2', 0.02 * q, 0.2 * q]], { R, n: 7, dal: 0.24, c: K, c2: U1, k: 0.05 });
    m.cur.prims.forEach(p => (p.em = Math.max(p.em, 0.5)));
    mir((s, n) => {
      const p = [s * 0.12 * q, 0.56 * q, 0],
        d = [s * 0.29 * q, 0.5 * q, 0.05 * q],
        e = [s * 0.38 * q, 0.64 * q, 0.12 * q];
      kol(m, s, n, 'chest', p, d, e, 0.05 * q, K);
      for (let i = 0; i < 3; i++) m.chain('arm' + n + '2', [e, add(e, [s * (0.03 + i * 0.03) * q, 0.07 * q, (0.03 - i * 0.03) * q]), add(e, [s * (0.01 + i * 0.05) * q, 0.17 * q, (0.03 - i * 0.04) * q])], [0.045 * q, 0.026 * q, 0.005], U1, { em: 0.8, k: 0.02 });
    });
    m.cur.prims.forEach(p => (p.em = Math.max(p.em, 0.5)));
    tac(m, 'head', P(h, 0, 0.72, 0.2), 0.105 * q, '#cfe0ff', { n: 7, tas: '#ffffff' });
  }
  govde(m);
  yuz(m, h, { plan: 'spirit', ex: 0.42, ey: -0.02, es: 0.5, my: -0.48, mw: 0.42, ag: st ? 'wide' : 'cat', ir: '#1f3f9f', lid: K, cheek: 0, isil: '#bfe8ff' });
  hal(m, st ? 'mor' : 'mavi', 0.45, 0.0, (st ? 0.28 : 0.14) * q);
};
Y('alazik', 'Alazık', 'Soğuk Kıvılcım', 'hayalet koz', 'hizli', { ev: [24, 'alazhan'], hab: 'gece' }, 'Sazlıkların üstünde gezinen mavi alev odur. Elini uzatsan yakmaz, yalnızca bir anını ısıtır.', m => alaz(m, 0));
Y('alazhan', 'Alazhan', 'Mavi Harman', 'hayalet koz', 'buyucu', { hab: 'gece' }, 'Sönen her ocaktan bir kıvılcım toplar, sahibini bulana dek taşır. Bu yüzden hiçbir ocak büsbütün sönmüş sayılmaz.', m => alaz(m, 1));

// ================= KERVANKIRAN =================
Y('kervankiran', 'Kervankıran', 'Yanıltan Yıldız', 'hayalet golge', 'buyucu', { hab: 'gece', leg: 1 }, 'Sabah yıldızına benzer, kervanları gece yarısı yola çıkarırmış. Yaptığına pişman olmuş; şimdi yitik yolcuların önünde parlar.', m => {
  const q = 1.5,
    G = '#fff0b8',
    K = '#4a3f8f',
    y = 0.98 * q;
  m.cur.cell = 0.03;
  kemikler(m, [['hips', 'root', [0, 0.44 * q, 0]], ['chest', 'hips', [0, 0.6 * q, 0]], ['neck', 'chest', [0, 0.72 * q, 0]], ['head', 'neck', [0, y - 0.14 * q, 0]], ['tail1', 'hips', [0, 0.34 * q, -0.02]], ['tail2', 'tail1', [0, 0.17 * q, -0.06 * q]]]);
  // sekiz kollu yıldız baş
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * T2,
      L = i % 2 ? 0.24 : i === 0 ? 0.42 : 0.35;
    m.cap('head', [0, y, 0], [S(a) * L * q, y + C(a) * L * q, 0], 0.13 * q, 0.012, G, { flat: [[0, 0, 1], 0.55], k: 0.04, em: 0.35 });
  }
  const h = { p: [0, y, 0.02 * q], r: [0.165 * q, 0.165 * q, 0.11 * q], b: 'head' };
  m.ball('head', h.p, h.r, '#fffbe8', { k: 0.03, em: 0.25 });
  // gece rengi pelerin
  const R = Y1 => (0.1 + 0.24 * cl((0.78 * q - Y1) / (0.76 * q)) ** 0.9) * q;
  ortu(m, [['chest', 0.44 * q, 0.78 * q], ['tail1', 0.2 * q, 0.48 * q], ['tail2', 0.02 * q, 0.24 * q]], { R, n: 9, dal: 0.17, c: K, c2: '#241c54', k: 0.04 });
  m.tint((x, Y1, z) => { if (Y1 > 0.74 * q) return null; const a = Math.atan2(x, z) * 6, w = (Y1 * 15) / q, r = Math.hypot(((a % 1) + 1) % 1 - 0.5, ((w % 1) + 1) % 1 - 0.5); return r < 0.12 && S(Math.floor(a) * 12.7 + Math.floor(w) * 7.3) > 0.1 ? [...hex('#fff0b8'), 1, 1] : null; });
  // omuzda kilim, boyunda deve çanları
  sub(m, 'heybe', 0.022, () => {
    m.torus('chest', [0, 0.72 * q, 0], 0.13 * q, 0.045 * q, '#c9403a', { sy: 1.5, k: 0.01 });
    for (let i = 0; i < 11; i++) { const a = (i / 11) * T2; petal(m, 'chest', [S(a) * 0.15 * q, 0.7 * q, C(a) * 0.15 * q], [S(a) * 0.7, -1, C(a) * 0.7], 0.13 * q, 0.09 * q, 0.25, i % 2 ? '#c9403a' : '#f0b84a', { up: [S(a), 0.4, C(a)] }); }
  });
  sub(m, 'can', 0.016, () => { for (const [a, s2] of [[-0.62, 0.8], [0, 1.15], [0.62, 0.8]]) { const p = [S(a) * 0.205 * q, 0.62 * q, C(a) * 0.205 * q]; m.cap('chest', p, add(p, [0, -0.06 * q * s2, 0]), 0.018 * q * s2, 0.04 * q * s2, '#f0c45a', { gl: 0.9 }).ball('chest', add(p, [0, -0.09 * q * s2, 0]), 0.015 * q * s2, '#a8742e', { gl: 0.9 }); } });
  mir((s, n) => {
    const p = [s * 0.12 * q, 0.66 * q, 0.02],
      d = [s * 0.3 * q, 0.58 * q, 0.06 * q],
      e = [s * 0.42 * q, 0.7 * q, 0.13 * q];
    kol(m, s, n, 'chest', p, d, e, 0.05 * q, K, { el: '#fffbe8' });
    sub(m, 'yildiz2', 0.016, () => yildiz(m, 'arm' + n + '2', add(e, [s * 0.03 * q, 0.14 * q, 0.02]), 0.07 * q, G, { em: 1 }));
  });
  govde(m);
  yuz(m, h, { plan: 'spirit', ex: 0.42, ey: 0.06, es: 0.5, my: -0.44, mw: 0.36, ir: '#3a2f8f', lid: '#fffbe8', isil: G, cheek: 0 });
  hal(m, 'mor', 0.5, 0.0, 0.34 * q);
});

// ================= HAMAMIN TAKUNYASI =================
Y('takunyacik', 'Takunyacık', 'Gece Tıkırtısı', 'su hayalet', 'hizli', { hab: 'gece' }, 'Hamam kapandıktan sonra göbek taşında tek başına dans eder. Sesine kapı açan, yerde yalnız iki ıslak iz bulur.', m => {
  const D = '#e4f0fa',
    O = '#a8683a',
    q = 1.08;
  m.cur.cell = 0.024;
  kemikler(m, [['hips', 'root', [0, 0.26 * q, 0]], ['chest', 'hips', [0, 0.34 * q, 0]], ['neck', 'chest', [0, 0.46 * q, 0]], ['head', 'neck', [0, 0.52 * q, 0.01]]]);
  const h = { p: [0, 0.62 * q, 0.02], r: [0.195 * q, 0.185 * q, 0.18 * q], b: 'head' };
  m.ball('head', h.p, h.r, D, { k: 0.05, em: 0.12 }).ball('chest', [0, 0.38 * q, 0], [0.15 * q, 0.15 * q, 0.135 * q], D, { k: 0.06, em: 0.12 });
  // peştamal: kırmızı çizgili
  ortu(m, [['hips', 0.14 * q, 0.4 * q]], { R: y => (0.155 + 0.05 * cl((0.4 * q - y) / (0.26 * q))) * q, n: 8, dal: 0.12, c: '#fbf4ea', k: 0.02 });
  m.tint((x, y, z) => { const w = y / q; return w < 0.4 && w > 0.13 && Math.hypot(x, z) > 0.12 && (Math.abs(w - 0.19) < 0.014 || Math.abs(w - 0.235) < 0.008 || Math.abs(w - 0.36) < 0.012) ? [...hex('#c9403a'), 1] : null; });
  // başta havlu sarık
  sub(m, 'havlu', 0.02, () => {
    m.torus('head', [0, 0.72 * q, 0], 0.15 * q, 0.05 * q, '#fbf4ea', { rot: [-8, 0, 0], k: 0.02 }).ball('head', [0, 0.78 * q, -0.01], [0.13 * q, 0.085 * q, 0.125 * q], '#fbf4ea', { k: 0.04 }).ball('head', [0.03, 0.86 * q, 0.02], [0.06 * q, 0.05 * q, 0.06 * q], '#fbf4ea', { k: 0.03 });
    m.tint((x, y) => (Math.abs(y - 0.735 * q) < 0.011 ? [...hex('#3f7fd0'), 1] : null), 'havlu');
  });
  // sedef kakmalı takunyalar
  mir((s, n) => {
    const x = s * 0.105 * q;
    m.bone('leg' + n, 'hips', [x, 0.2 * q, 0]).bone('leg' + n + '2', 'leg' + n, [x, 0.12 * q, 0]);
    m.cap('leg' + n, [x, 0.22 * q, 0], [x, 0.14 * q, 0.01], 0.05 * q, 0.045 * q, D, { k: 0.02, em: 0.12 }).ball('leg' + n + '2', [x, 0.13 * q, 0.05 * q], [0.055 * q, 0.035 * q, 0.09 * q], D, { k: 0.02, em: 0.12 });
    sub(m, 'odun', 0.016, () => {
      m.box('leg' + n + '2', [x, 0.09 * q, 0.03 * q], [0.066 * q, 0.016 * q, 0.135 * q], 0.014, O, { k: 0 });
      for (const z of [-0.055, 0.1]) m.box('leg' + n + '2', [x, 0.04 * q, z * q], [0.056 * q, 0.042 * q, 0.02 * q], 0.008, '#8a5230', { k: 0.004 });
      m.torus('leg' + n + '2', [x, 0.1 * q, 0.085 * q], 0.066 * q, 0.014 * q, '#c9403a', { rot: [90, 0, 0], k: 0 });
    });
    sub(m, 'inci', 0.012, () => { for (let i = 0; i < 3; i++) m.ball('leg' + n + '2', [x + (i - 1) * 0.036 * q, (0.158 - Math.abs(i - 1) * 0.012) * q, 0.1 * q], 0.013, '#fff8f0', { gl: 1, k: 0 }); });
    const p = [s * 0.13 * q, 0.44 * q, 0.02];
    kol(m, s, n, 'chest', p, [s * 0.24 * q, 0.44 * q, 0.05 * q], [s * 0.29 * q, 0.54 * q, 0.1 * q], 0.04 * q, D, { el: D });
  });
  sub(m, 'tas3', 0.014, () => { const p = [0.32 * q, 0.6 * q, 0.13 * q]; m.ball('armL2', p, [0.075 * q, 0.04 * q, 0.075 * q], '#e0b050', { gl: 0.9 }).ball('armL2', add(p, [0, 0.03 * q, 0]), [0.064 * q, 0.03 * q, 0.064 * q], '#bfe8ff', { gl: 1, em: 0.3, k: 0 }); });
  sub(m, 'buhar', 0.022, () => { m.bone('tail1', 'chest', [0, 0.4 * q, -0.12 * q]); for (const [x, y, z, r] of [[-0.12, 0.34, -0.16, 0.06], [0.1, 0.44, -0.2, 0.07], [-0.04, 0.55, -0.24, 0.055], [0.06, 0.65, -0.25, 0.035]]) m.ball('tail1', [x * q, y * q, z * q], r * q, '#f2f8ff', { k: 0.05, em: 0.2 }); });
  govde(m);
  yuz(m, h, { plan: 'biped', ex: 0.42, ey: 0.0, es: 0.5, my: -0.46, mw: 0.34, ag: 'cat', ir: '#3f8fd0', lid: D });
  hal(m, 'buz', 0.42, -0.1, 0.02);
});

// ================= UNUTMABENİ ÇİÇEĞİ =================
Y('unutmanaz', 'Unutmanaz', 'Mavi Hatıra', 'hayalet yaprak', 'can', { hab: 'gece' }, 'Bir sözün verildiği yerde biter. Unutulan sözler yüzünden ağlar, tutulanlar için gece yarısı yeniden açar.', m => {
  const q = 1.1,
    M = '#6fa0f0',
    M2 = '#b8d0ff',
    G = '#7fb89a',
    y = 0.62 * q;
  m.cur.cell = 0.024;
  kemikler(m, [['hips', 'root', [0, 0.3 * q, 0]], ['chest', 'hips', [0, 0.36 * q, 0]], ['head', 'chest', [0, 0.46 * q, 0]], ['tail1', 'hips', [0, 0.26 * q, 0]], ['tail2', 'tail1', [0.02, 0.13 * q, -0.02]]]);
  const h = { p: [0, y, 0.03 * q], r: [0.17 * q, 0.165 * q, 0.13 * q], b: 'head' };
  m.ball('head', h.p, h.r, '#fff8dc', { k: 0.03 });
  m.chain(['chest', 'tail1', 'tail2', 'tail2'], [[0, 0.5 * q, 0], [0, 0.34 * q, 0], [0.04 * q, 0.2 * q, -0.01], [-0.03 * q, 0.1 * q, -0.03 * q], [0.03 * q, 0.02 * q, -0.06 * q]], [0.05 * q, 0.085 * q, 0.06 * q, 0.035 * q, 0.008], G, { k: 0.04 });
  sub(m, 'petal', 0.018, () => {
    for (let i = 0; i < 5; i++) { const a = (i / 5) * T2 + PI; petal(m, 'head', [S(a) * 0.1 * q, y + C(a) * 0.1 * q, -0.02 * q], [S(a), C(a), 0.1], 0.27 * q, 0.27 * q, 0.2, M, { up: [0, 0, 1], cf: t => (t < 0.3 ? '#ffffff' : t > 0.9 ? M2 : M), cup: 0.02 }); }
  });
  // omuzdan sarkan küçük çiçekler ve tül etek
  mir((s, n) => {
    const p = [s * 0.05 * q, 0.4 * q, 0.02],
      e = [s * 0.3 * q, 0.46 * q, 0.06 * q];
    m.bone('arm' + n, 'chest', p).bone('arm' + n + '2', 'arm' + n, lerp(p, e, 0.5));
    sub(m, 'dal', 0.016, () => m.chain(['arm' + n, 'arm' + n + '2'], [p, add(lerp(p, e, 0.5), [0, 0.03 * q, 0]), e], [0.022, 0.018, 0.013], G, { k: 0.01 }));
    for (const [t, dy, k] of [[1, 0, 1], [0.6, 0.06, 0.7]]) { const c = add(lerp(p, e, t), [0, dy * q, 0.01]); for (let i = 0; i < 5; i++) { const a = (i / 5) * T2; sub(m, 'petal', 0.016, () => petal(m, 'arm' + n + '2', c, [S(a), C(a), 0.35], 0.075 * k * q, 0.07 * k * q, 0.25, M, { up: [0, 0, 1], cf: u => (u < 0.4 ? '#ffffff' : M) })); } sub(m, 'inci', 0.011, () => m.ball('arm' + n + '2', add(c, [0, 0, 0.012]), 0.016 * k, '#ffd76a', { k: 0 })); }
  });
  for (let i = 0; i < 7; i++) { const a = (i / 7) * T2 + 0.3; sub(m, 'yaprak', 0.018, () => petal(m, 'tail1', [S(a) * 0.05 * q, 0.38 * q, C(a) * 0.05 * q], [S(a) * 0.8, -1, C(a) * 0.8], 0.24 * q, 0.11 * q, 0.25, '#9fd0b8', { up: [S(a), 0.5, C(a)], tip: 1, cf: t => (t > 0.6 ? '#d0f0e4' : '#8fc4a8') })); }
  govde(m);
  yuz(m, h, { plan: 'float', ex: 0.42, ey: 0.02, es: 0.52, my: -0.46, mw: 0.32, ir: '#4f7fe0', lid: '#fff8dc' });
  hal(m, 'mavi', 0.5, 0.0, 0.22 * q);
});

// ================= KORKULUKLAR =================
const korkuluk = (m, st) => {
  const q = st ? 1.5 : 1,
    C1 = '#d9b878',
    S1 = '#e8c25a',
    G = ['#6a8fb0', '#5a3f6a'][st];
  m.cur.cell = 0.024 * q;
  const hy = 0.76 * q,
    h = { p: [0, hy, 0.02], r: [0.18 * q, 0.175 * q, 0.165 * q], b: 'head' };
  kemikler(m, [['hips', 'root', [0, 0.34 * q, 0]], ['chest', 'hips', [0, 0.46 * q, 0]], ['neck', 'chest', [0, 0.58 * q, 0]], ['head', 'neck', [0, 0.64 * q, 0]], ['tail1', 'hips', [0, 0.32 * q, 0]], ['tail2', 'tail1', [0, 0.18 * q, 0]]]);
  m.ball('head', h.p, h.r, C1, { k: 0.02 });
  sub(m, 'cuval', 0.02, () => m.torus('neck', [0, hy - 0.16 * q, 0.01], 0.085 * q, 0.026 * q, '#8a5a34', { k: 0.004 }));
  // yamalı gömlek
  ortu(m, [['chest', 0.3 * q, 0.58 * q]], { R: y => (0.105 + 0.07 * cl((0.58 * q - y) / (0.28 * q)) ** 0.8) * q, n: 7, dal: 0.1, c: G, k: 0.03 });
  m.tint((x, y, z) => {
    const X = x / q,
      Yy = y / q;
    if (Yy > 0.58 || z < 0) return null;
    if (Math.abs(X - 0.07) < 0.045 && Math.abs(Yy - 0.42) < 0.045) return [...hex(S((X + Yy) * 160) > 0 ? '#c9583a' : '#e08a5a'), 1];
    if (Math.abs(X + 0.09) < 0.035 && Math.abs(Yy - 0.35) < 0.035) return [...hex('#f0c45a'), 1];
    return null;
  });
  // sırık ve saman
  sub(m, 'direk', 0.017, () => { m.cap('tail1', [0, 0.36 * q, 0], [0, 0.16 * q, 0], 0.024 * q, 0.022 * q, '#8a6038', { k: 0 }).cap('tail2', [0, 0.17 * q, 0], [0, 0.015, 0], 0.022 * q, 0.015 * q, '#8a6038', { k: 0 }); });
  const saman = (b, p, d, n, L, ac) => sub(m, 'saman', 0.014, () => { const R = seed(n * 7 + 3); for (let i = 0; i < n; i++) { const a = (i / n) * T2; let X = v.cross([0.1, 0.9, 0.3], v.norm(d)); X = v.norm(X); const Z = v.cross(v.norm(d), X); m.cap(b, p, add(p, mul(v.norm(add(v.norm(d), add(mul(X, S(a) * ac * (0.5 + R())), mul(Z, C(a) * ac * (0.5 + R()))))), L * (0.75 + R() * 0.5))), 0.013 * q, 0.005, i % 3 ? S1 : '#c99a3a', { k: 0.002 }); } });
  saman('chest', [0, 0.33 * q, 0], [0, -1, 0], 14, 0.17 * q, 0.75);
  mir((s, n) => {
    const p = [s * 0.09 * q, 0.53 * q, 0],
      d = [s * 0.25 * q, 0.54 * q, 0],
      e = [s * (st ? 0.42 : 0.36) * q, (st ? 0.6 : 0.54) * q, 0.03 * q];
    kol(m, s, n, 'chest', p, d, e, 0.05 * q, G, { uc: 1.25 });
    saman('arm' + n + '2', e, [s, -0.35, 0.2], 9, 0.13 * q, 0.6);
  });
  saman('head', P(h, 0.8, 0.45, 0), [0.8, -0.6, 0.1], 6, 0.13 * q, 0.5);
  saman('head', P(h, -0.8, 0.45, 0), [-0.8, -0.6, 0.1], 6, 0.13 * q, 0.5);
  // hasır şapka / geniş kenarlı kara şapka
  const H = ['#e0b85a', '#33283f'][st];
  sub(m, 'sapka', 0.018 * q, () => {
    m.ball('head', [0, hy + 0.1 * q, -0.01], [(st ? 0.32 : 0.28) * q, 0.022 * q, (st ? 0.3 : 0.26) * q], H, { rot: [-7, 0, 5], k: 0 });
    m.chain('head', [[0, hy + 0.1 * q, -0.01], [0.01, hy + 0.24 * q, -0.03 * q], ...(st ? [[0.05 * q, hy + 0.4 * q, -0.08 * q], [0.15 * q, hy + 0.44 * q, -0.1 * q]] : [])], st ? [0.165 * q, 0.12 * q, 0.06 * q, 0.012] : [0.15 * q, 0.115 * q], H, { k: 0.02 });
    m.torus('head', [0, hy + 0.135 * q, -0.012], 0.156 * q, 0.02 * q, st ? '#c9403a' : '#c9583a', { rot: [-7, 0, 5], k: 0 });
  });
  if (st) {
    // omzunda dost karga, göğsünde kabak fener
    sub(m, 'karga', 0.016, () => { const p = [0.27 * q, 0.68 * q, 0]; m.ball('armL', p, [0.05 * q, 0.05 * q, 0.075 * q], '#2a2438', { rot: [-24, 0, 0] }).ball('armL', add(p, [0, 0.06 * q, 0.05 * q]), 0.04 * q, '#2a2438', { k: 0.02 }).cap('armL', add(p, [0, 0.055 * q, 0.085 * q]), add(p, [0, 0.045 * q, 0.13 * q]), 0.014 * q, 0.004, '#f0b84a', { k: 0 }); mir(s => m.ball('armL', add(p, [s * 0.022 * q, 0.072 * q, 0.082 * q]), 0.008 * q, '#ffe08a', { em: 1, k: 0 })); petal(m, 'armL', add(p, [0, -0.01, -0.05 * q]), [0, -0.4, -1], 0.11 * q, 0.06 * q, 0.3, '#2a2438', {}); });
    sub(m, 'kandil', 0.016, () => { const p = [-0.44 * q, 0.4 * q, 0.05 * q]; m.cap('armR2', add(p, [0, 0.17 * q, 0]), add(p, [0, 0.06 * q, 0]), 0.006, 0.006, '#8a6038', { k: 0 }); for (let i = 0; i < 6; i++) { const a = (i / 6) * T2; m.ball('armR2', add(p, [S(a) * 0.035 * q, 0, C(a) * 0.035 * q]), [0.045 * q, 0.06 * q, 0.045 * q], '#f08a2e', { em: 0.6, k: 0.006 }); } });
  }
  govde(m);
  yuz(m, h, { plan: 'float', ex: 0.42, ey: 0.02, es: 0.5, my: -0.44, mw: 0.55, ag: st ? 'grin' : 'wide', ir: '#ffb03d', lid: C1, cheek: 0 });
  hal(m, 'altin', st ? 0.32 : 0.24, -0.05, 0.1 * q);
};
Y('korkulcuk', 'Korkulcuk', 'Tarla Nöbetçisi', 'hayalet yaprak', 'dayanikli', { ev: [25, 'korkulbey'], hab: 'gece' }, 'Kargaları korkutmak için dikilmiş, onlarla arkadaş olmuş. Hasattan sonra kimse almayınca kendi başına dolaşmaya başlamış.', m => korkuluk(m, 0));
Y('korkulbey', 'Korkulbey', 'Harman Gölgesi', 'hayalet yaprak', 'dayanikli', { hab: 'gece' }, 'Ay ışığında tarlaları tek tek gezer, devrilen başakları doğrultur. Omzundaki karga ona her köyün haberini fısıldar.', m => korkuluk(m, 1));

// ================= TAŞ PLAK =================
Y('tasplak', 'Taşplak', 'Cızırtılı Hatıra', 'hayalet yel', 'buyucu', { hab: 'gece' }, 'Sahibi göçmüş bir konakta hâlâ aynı şarkıyı çalar. İğnesi takılınca o yılı yeniden yaşatır.', m => {
  const q = 1.2,
    O = '#8a4f2e',
    G = '#f0c45a',
    H = '#c94a6a';
  m.cur.cell = 0.024;
  kemikler(m, [['hips', 'root', [0, 0.18 * q, 0]], ['chest', 'hips', [0, 0.24 * q, 0]], ['neck', 'chest', [0, 0.36 * q, -0.1 * q]], ['head', 'neck', [0, 0.52 * q, -0.08 * q]], ['tail1', 'hips', [0, 0.12 * q, -0.02]]]);
  m.box('chest', [0, 0.22 * q, 0], [0.21 * q, 0.085 * q, 0.19 * q], 0.02, O, { k: 0.01 });
  sub(m, 'kasnak', 0.018, () => { m.box('chest', [0, 0.135 * q, 0], [0.235 * q, 0.02 * q, 0.215 * q], 0.012, '#6a3a22', { k: 0 }).box('chest', [0, 0.305 * q, 0], [0.225 * q, 0.014 * q, 0.205 * q], 0.01, '#6a3a22', { k: 0 }); });
  sub(m, 'altin', 0.014, () => { for (const x of [-0.15, 0, 0.15]) m.ball('chest', [x * q, 0.22 * q, 0.193 * q], [0.022 * q, 0.03 * q, 0.01], G, { gl: 0.9, k: 0 }); m.cap('chest', [0.2 * q, 0.24 * q, 0.02], [0.29 * q, 0.24 * q, 0.02], 0.01, 0.01, G, { gl: 0.9, k: 0 }).cap('chest', [0.29 * q, 0.24 * q, 0.02], [0.29 * q, 0.31 * q, 0.02], 0.01, 0.01, G, { gl: 0.9, k: 0.004 }).ball('chest', [0.29 * q, 0.325 * q, 0.02], 0.02, O, { k: 0 }); });
  // plak
  sub(m, 'plak', 0.016, () => {
    m.bone('earR', 'chest', [0, 0.335 * q, 0.03 * q]);
    disc(m, 'earR', [0, 0.335 * q, 0.03 * q], [0.18 * q, 0, 0], [0, 0, 0.18 * q], r => (r < 0.1 ? '#f0c45a' : r < 0.34 ? '#c9403a' : S(r * 90) > 0.6 ? '#4a4460' : '#211d30'), { na: 33, nr: 17, th: 0.012, gl: 0.6 });
  });
  // dilim dilim boru: ağzı karanlık, içinden bakar
  const a0 = [0, 0.36 * q, -0.16 * q],
    hp = [0, 0.7 * q, 0.02 * q];
  sub(m, 'altin', 0.018, () => m.chain('neck', [a0, [0, 0.5 * q, -0.2 * q], [0, 0.6 * q, -0.14 * q]], [0.03 * q, 0.035 * q, 0.05 * q], G, { gl: 0.9, k: 0.01 }));
  sub(m, 'boru', 0.02, () => {
    const e = v.norm([0, 0.2, 1]),
      X = [1, 0, 0],
      Yv = v.cross(e, X),
      b = [0, 0.62 * q, -0.12 * q];
    m.sheet('head', 49, 15, (u, w) => { const a = u * T2, r = (0.05 + 0.27 * w ** 1.9 * (1 + 0.07 * C(a * 9))) * q, z = (0.3 * w - 0.05 * Math.max(0, w - 0.75) * 4 * 0.3) * q; return add(add(b, mul(e, z)), add(mul(X, S(a) * r), mul(Yv, -C(a) * r))); }, (u, w) => (w > 0.94 ? G : Math.abs((((u * 9) % 1) + 1) % 1 - 0.5) > 0.44 ? '#8f2f4a' : v.lerp(hex(H), hex('#f0a0b0'), w * 0.5)), { th: () => 0.009 });
  });
  sub(m, 'golge', 0.018, () => m.ball('head', [0, 0.665 * q, 0.02 * q], [0.165 * q, 0.165 * q, 0.1 * q], '#1c1730', { k: 0, rot: [-11, 0, 0] }));
  // notalar
  sub(m, 'ses', 0.014, () => { for (const [x, y, z, c] of [[0.36, 0.82, 0.1, '#ffd98a'], [-0.38, 0.66, 0.12, '#bfa8ff']]) { m.ball('tail1', [x * q, y * q, z * q], [0.032 * q, 0.024 * q, 0.018 * q], c, { em: 0.8, rot: [0, 0, 20], k: 0 }).cap('tail1', [(x + 0.028) * q, y * q, z * q], [(x + 0.028) * q, (y + 0.12) * q, z * q], 0.007 * q, 0.007 * q, c, { em: 0.8, k: 0 }).cap('tail1', [(x + 0.028) * q, (y + 0.12) * q, z * q], [(x + 0.08) * q, (y + 0.08) * q, z * q], 0.009 * q, 0.004, c, { em: 0.8, k: 0.004 }); } });
  sub(m, 'altin', 0.016, () => { for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const n = 'leg' + (z > 0 ? 'F' : 'B') + (x > 0 ? 'L' : 'R'), p = [x * 0.18 * q, 0.12 * q, z * 0.16 * q]; m.bone(n, 'hips', p); m.chain(n, [p, add(p, [x * 0.035 * q, -0.05 * q, z * 0.03 * q]), add(p, [x * 0.02 * q, -0.1 * q, z * 0.02 * q])], [0.026 * q, 0.02 * q, 0.028 * q], G, { gl: 0.9, k: 0.01 }); } });
  govde(m);
  yuz(m, { p: [0, 0.665 * q, 0.02 * q], r: [0.165 * q, 0.165 * q, 0.1 * q], b: 'head' }, { plan: 'float', ex: 0.42, ey: 0.08, es: 0.5, my: -0.46, mw: 0.4, ag: 'cat', ir: '#ffd98a', lid: '#1c1730', cheek: 0, isil: '#ffd98a' });
  void hp;
  hal(m, 'pembe', 0.4, -0.05, 0.06);
});

// ================= AHŞAP KONAK =================
Y('konakhan', 'Konakhan', 'Işıkları Yanan Ev', 'hayalet tas', 'dayanikli', { hab: 'gece', r: 0.3 }, 'Yüz yıldır boş duran konak bir gece kalkıp yürümüş. İçinde mutlu bir ailenin sesi duyulur; o, evine dönecekleri bekler.', m => {
  const q = 1.5,
    O = '#a8785a',
    O2 = '#8a5f48',
    W = '#f0e4cc',
    I = '#ffd98a';
  m.cur.cell = 0.032;
  kemikler(m, [['hips', 'root', [0, 0.26 * q, 0]], ['chest', 'hips', [0, 0.38 * q, 0]], ['head', 'chest', [0, 0.52 * q, 0.02]], ['tail1', 'hips', [0, 0.18 * q, -0.02]]]);
  // zemin kat ve dışa taşan üst kat
  m.box('hips', [0, 0.27 * q, 0], [0.21 * q, 0.13 * q, 0.17 * q], 0.012, '#c4b49a', { k: 0 });
  m.box('head', [0, 0.56 * q, 0.02 * q], [0.27 * q, 0.17 * q, 0.2 * q], 0.014, O, { k: 0 });
  // tahta kaplama çizgileri
  m.tint((x, y, z, c, n) => (y > 0.4 * q && Math.abs(n[1]) < 0.5 && ((((y / q) * 21) % 1) + 1) % 1 < 0.13 ? [...hex(O2), 1] : null));
  // çatı
  sub(m, 'cati', 0.026, () => {
    m._add('head', (x, y, z) => { const t = (y - 0.72 * q) / (0.24 * q), w = (0.34 - 0.26 * cl(t)) * q, d = (0.27 - 0.2 * cl(t)) * q; return Math.max(Math.abs(x) - w, Math.abs(z - 0.02 * q) - d, 0.72 * q - y, y - 0.95 * q) * 0.66; }, [0, 0.83 * q, 0.02 * q], 0.46 * q, '#a8503a', { k: 0 });
    for (let i = 0; i < 3; i++) m.torus('head', [0, 2, 0], 0.001, 0.001, '#a8503a', { k: 0 });
  });
  sub(m, 'odun', 0.02, () => {
    m.box('head', [0, 0.725 * q, 0.02 * q], [0.345 * q, 0.016 * q, 0.275 * q], 0.01, W, { k: 0 });
    for (const x of [-1, 1]) for (const z of [-0.18, 0.22]) m.box('head', [x * 0.272 * q, 0.56 * q, z * q], [0.018 * q, 0.17 * q, 0.018 * q], 0.005, W, { k: 0 });
    // cumbayı taşıyan eliböğründeler
    for (const x of [-0.2, -0.07, 0.07, 0.2]) m.cap('hips', [x * q, 0.3 * q, 0.17 * q], [x * q, 0.4 * q, 0.22 * q], 0.014 * q, 0.014 * q, W, { k: 0 });
    // kapı
    m.box('hips', [0, 0.235 * q, 0.172 * q], [0.06 * q, 0.095 * q, 0.012 * q], 0.01, '#6a3f2c', { k: 0 }).ball('hips', [0, 0.33 * q, 0.172 * q], [0.06 * q, 0.03 * q, 0.012 * q], I, { em: 1, k: 0 });
    // pencere pervazları ve kafesler
    for (const s of [-1, 1]) { m.box('head', [s * 0.13 * q, 0.68 * q, 0.224 * q], [0.092 * q, 0.012 * q, 0.02 * q], 0.005, W, { k: 0 }).box('head', [s * 0.13 * q, 0.445 * q, 0.224 * q], [0.095 * q, 0.012 * q, 0.024 * q], 0.005, W, { k: 0 }); }
  });
  sub(m, 'kaya', 0.022, () => m.box('head', [0.17 * q, 0.93 * q, -0.06 * q], [0.04 * q, 0.09 * q, 0.04 * q], 0.008, '#8a7a70', { k: 0 }).box('head', [0.17 * q, 1.02 * q, -0.06 * q], [0.05 * q, 0.014 * q, 0.05 * q], 0.006, '#6a5a52', { k: 0 }));
  // yan pencerelerde ışık
  sub(m, 'lamba2', 0.018, () => mir(s => { for (const z of [-0.08, 0.1]) m.box('head', [s * 0.272 * q, 0.57 * q, z * q], [0.006 * q, 0.075 * q, 0.045 * q], 0.004, I, { em: 1, k: 0 }); m.box('hips', [s * 0.14 * q, 0.28 * q, 0.172 * q], [0.035 * q, 0.05 * q, 0.004 * q], 0.004, I, { em: 1, k: 0 }); }));
  // bacadan duman, altta sis etek
  sub(m, 'duman', 0.03, () => {
    m.bone('earL', 'head', [0.17 * q, 1.03 * q, -0.06 * q]);
    for (const [x, y, z, r] of [[0.17, 1.08, -0.06, 0.045], [0.21, 1.16, -0.07, 0.06], [0.16, 1.24, -0.1, 0.052], [0.2, 1.31, -0.12, 0.034]]) m.ball('earL', [x * q, y * q, z * q], r * q, '#d8dcf4', { k: 0.04, em: 0.2 });
  });
  sub(m, 'buhar', 0.034, () => { for (let i = 0; i < 12; i++) { const a = (i / 12) * T2; m.ball('tail1', [S(a) * 0.2 * q, (0.1 + (i % 2) * 0.03) * q, C(a) * 0.17 * q], (0.085 + (i % 3) * 0.014) * q, '#cfd4f0', { k: 0.05, em: 0.15 }); } });
  // kanatlı kepenkler: kol
  mir((s, n) => {
    const p = [s * 0.27 * q, 0.56 * q, 0.2 * q];
    m.bone('arm' + n, 'head', p);
    sub(m, 'kapi', 0.016, () => { m.box('arm' + n, add(p, [s * 0.075 * q, 0, 0.03 * q]), [0.07 * q, 0.1 * q, 0.01 * q], 0.006, '#4f7f8f', { rot: [0, -s * 24, 0], k: 0 }); for (let i = -2; i < 3; i++) m.box('arm' + n, add(p, [s * 0.075 * q, i * 0.034 * q, 0.04 * q]), [0.056 * q, 0.006 * q, 0.008 * q], 0.003, '#3f6878', { rot: [0, -s * 24, 0], k: 0 }); });
  });
  govde(m);
  m.meta.heavy = 1;
  yuz(m, { p: [0, 0.56 * q, 0.02 * q], r: [0.27 * q, 0.17 * q, 0.2 * q], b: 'head' }, { plan: 'float', ex: 0.48, ey: 0.03, es: 0.5, my: -0.75, mw: 0.4, mouth: false, ir: '#ffb84a', lid: '#4a2f28', cheek: 0, heavy: 1, isil: I });
  hal(m, 'mor', 0.4, 0.0, 0.2 * q);
});

// ================= İPİ KOPAN UÇURTMA =================
Y('ucurtay', 'Uçurtay', 'İpi Kopan', 'hayalet yel', 'hizli', { hab: 'gece' }, 'Bir çocuğun elinden kaçalı kırk bahar olmuş. Hâlâ her baharda aynı tepeye iner, belki yeniden tutan olur diye.', m => {
  const q = 1.25,
    y = 0.7 * q,
    K = ['#8f7fd8', '#e07a9a', '#f0c45a', '#6fc0d0'];
  m.cur.cell = 0.024;
  kemikler(m, [['hips', 'root', [0, y - 0.14 * q, 0]], ['chest', 'hips', [0, y - 0.04 * q, 0]], ['head', 'chest', [0, y, 0.01]], ['tail1', 'hips', [0, y - 0.34 * q, 0]], ['tail2', 'tail1', [0.04 * q, y - 0.52 * q, -0.03]]]);
  // baklava biçimli gövde: dört renkli kumaş
  m._add('head', (x, Y1, z) => { const a = Math.abs(x) / 0.27, b = (Y1 - y) / q, w = b > 0 ? b / 0.27 : -b / 0.36, e = (a / q + w - 1) * 0.2 * q, k = 0.035 * q * (1 - cl(a / q + w)) + 0.014; return Math.max(e, Math.abs(z) - k); }, [0, y - 0.04 * q, 0], 0.4 * q, K[0], { k: 0 });
  m.tint((x, Y1) => { const i = (x > 0 ? 1 : 0) + (Y1 > y ? 2 : 0); return Math.abs(x) < 0.007 * q || Math.abs(Y1 - y) < 0.007 * q ? [...hex('#fff4e0'), 1] : [...hex(K[i]), 1]; });
  sub(m, 'odun', 0.014, () => m.cap('head', [0, y + 0.285 * q, -0.03 * q], [0, y - 0.37 * q, -0.03 * q], 0.01 * q, 0.01 * q, '#c98a45', { k: 0 }).cap('head', [-0.285 * q, y, -0.03 * q], [0.285 * q, y, -0.03 * q], 0.01 * q, 0.01 * q, '#c98a45', { k: 0 }));
  // yama ve sökük
  sub(m, 'yama', 0.014, () => { m.box('head', [0.13 * q, y - 0.12 * q, 0.034 * q], [0.04 * q, 0.036 * q, 0.004], 0.003, '#fff4e0', { rot: [0, 0, 18], k: 0 }); for (let i = 0; i < 4; i++) m.cap('head', [(0.095 + i * 0.022) * q, y - 0.075 * q + i * 0.007 * q, 0.036 * q], [(0.095 + i * 0.022) * q, y - 0.095 * q + i * 0.007 * q, 0.04 * q], 0.004, 0.004, '#c9403a', { k: 0 }); });
  // yanlarda püsküller (kol), kuyrukta fiyonklar
  mir((s, n) => { const p = [s * 0.27 * q, y, 0]; m.bone('arm' + n, 'head', p).bone('arm' + n + '2', 'arm' + n, add(p, [s * 0.08 * q, -0.05 * q, 0])); sub(m, 'kurdele', 0.016, () => { for (let i = 0; i < 3; i++) petal(m, i ? 'arm' + n + '2' : 'arm' + n, add(p, [s * i * 0.02 * q, -i * 0.01 * q, 0]), [s * (1 - i * 0.25), -0.35 - i * 0.4, 0.1], (0.2 - i * 0.02) * q, 0.05 * q, 0.25, K[(i + 1) % 4], { up: [0, 0, 1], curve: 0.1 * s }); }); });
  const T = [[0, y - 0.36 * q, 0], [0.07 * q, y - 0.45 * q, -0.02], [-0.03 * q, y - 0.54 * q, -0.04], [0.06 * q, y - 0.62 * q, -0.07], [0, y - 0.69 * q, -0.1]];
  sub(m, 'rope', 0.013, () => m.chain(['tail1', 'tail2', 'tail2', 'tail2'], T, [0.009, 0.009, 0.008, 0.006, 0.005], '#fff4e0', { k: 0.002 }));
  sub(m, 'kurdele', 0.015, () => { for (let i = 1; i < 4; i++) mir(s => petal(m, i > 1 ? 'tail2' : 'tail1', T[i], [s, 0.25, 0.1], (0.12 - i * 0.012) * q, 0.075 * q, 0.35, K[i], { up: [0, 0, 1] })); });
  govde(m);
  yuz(m, { p: [0, y + 0.0 * q, 0], r: [0.2 * q, 0.17 * q, 0.045 * q], b: 'head' }, { plan: 'float', ex: 0.42, ey: 0.12, es: 0.44, my: -0.44, mw: 0.4, ag: 'cat', ir: '#4a3f8f', lid: '#f4ecff' });
  hal(m, 'mor', 0.42, y - 0.72 * q, y - 0.42 * q);
});

// ================= BAŞTAN ÇİZİLEN ESKİLER =================
const hamsi = (m, st) => {
  const q = st ? 1.55 : 1.05,
    y = st ? 0.62 : 0.42,
    B = ['#3f7fc4', '#2c5fae'][st],
    T = ['#ffcf4d', '#ffb52e'][st],
    k = balik(m, { q, y, g: [0.13, 0.145, 0.29], c: '#e6f0f6', b: '#f8fcff', kar: -0.55, ky: 'catal', kL: 1.05, sy: st ? 'yelken' : 'dik', sL: st ? 0.85 : 0.9, f: T, f2: '#fff0b0', pL: 0.18, ay: 1 });
  m.tint((x, Y1) => { const t = (Y1 - y) / q; return t > 0.028 ? [...hex(B), cl((t - 0.028) * 60)] : t > 0.004 ? [...hex(T), 1] : null; });
  sub(m, 'bub', 0.016, () => { for (const [x, Y1, z, r] of [[0.2, 0.19, 0.12, 0.035], [-0.19, 0.24, 0.2, 0.026], [0.15, -0.18, -0.1, 0.028]]) m.ball('hips', [x * q, y + Y1 * q, z * q], r * q, '#bdf0ff', { gl: 1, em: 0.3 }); });
  if (st) {
    tac(m, 'head', P(k.h, 0, 0.94, 0.05), 0.085 * q, '#f6c945', { n: 7, tas: '#ff5e6c', tas2: '#7ff0ff' });
    sub(m, 'mus', 0.014, () => mir(s => { const a = P(k.h, s * 0.06, -0.12, 1.02); m.chain('head', [a, add(a, [s * 0.045 * q, -0.018 * q, -0.02 * q]), add(a, [s * 0.085 * q, 0.0, -0.05 * q]), add(a, [s * 0.105 * q, 0.035 * q, -0.07 * q])], [0.011 * q, 0.015 * q, 0.009 * q, 0.003], '#3b3344', { k: 0.015 }); }));
  }
  govde(m);
  yuz(m, k.h, { plan: 'fish', ir: '#1c5fae', lid: B, ag: st ? 'none' : 'o', cheek: !st, cx: 0.8, cy: -0.3 });
};
def('hamsik', m => hamsi(m, 0));
def('hamsikral', m => hamsi(m, 1));
def('leylim', m => {
  const W = '#fffdf6',
    K = '#2c2f45',
    O = '#ff7b3d',
    k = kus(m, { q: 1, c: W, a: O, kc: W, ku: K, kq: 0.45 });
  gaga(m, k.h, 'uzun', O, { k: 1.0, y: -0.1 });
  // başındaki çer çöp yuva
  sub(m, 'nest', 0.015, () => { const R = seed(9), q = k.h.r[0] * 0.82, y = k.h.p[1] + k.h.r[1] * 0.8; for (let i = 0; i < 20; i++) { const a = (i / 20) * T2, t = a + 0.9 + R() * 0.5, p = [S(a) * q, y + R() * 0.04, k.h.p[2] - 0.02 + C(a) * q]; m.cap('head', v.sub(p, [S(t) * 0.055, (R() - 0.5) * 0.04, C(t) * 0.055]), add(p, [S(t) * 0.065, (R() - 0.5) * 0.04, C(t) * 0.065]), 0.012, 0.008, ['#9b6b3f', '#7d5230', '#b98a55'][i % 3], { k: 0 }); } m.ball('head', [0, y + 0.005, k.h.p[2] - 0.02], [q * 0.95, 0.028, q * 0.95], '#7d5230', { k: 0.01 }); });
  sub(m, 'fluff', 0.018, () => { for (const [x, z] of [[0, 0], [0.035, 0.02], [-0.035, 0.01]]) spike(m, 'head', [x, k.h.p[1] + k.h.r[1] * 0.85, k.h.p[2] - 0.02 + z], [x * 6, 1, -0.3], 0.11, 0.03, W); });
  m.bone('tail1', 'hips', k.kuy);
  sub(m, 'plume', 0.018, () => { for (let i = -1; i < 2; i++) petal(m, 'tail1', k.kuy, [i * 0.3, 0.15, -1], 0.15, 0.08, 0.35, K); });
  govde(m);
  yuz(m, k.h, { plan: 'bird', mouth: false, ir: '#2a1c24', lid: W, cy: -0.4 });
});
// cezve: geniş dip, dar boğaz, döküm ağzı, uzun sap
const cezve = (m, st) => {
  const q = st ? 1.4 : 1.05,
    K = ['#d08a4a', '#a8582f'][st],
    K2 = ['#f0b878', '#d88a4a'][st],
    KA = '#3a2420';
  tek(m, { q, y0: 0.1, plan: 'biped', ayak: ['#8a5230', '#6a3a28'][st], kol: st ? K : null, kx: 0.22, ky: 0.27, kL: 0.17, lx: 0.1, lr: 0.046 });
  torna(m, 'head', [[0.19 * q, 0.13 * q], [0.25 * q, 0.2 * q], [0.255 * q, 0.27 * q], [0.2 * q, 0.38 * q], [0.145 * q, 0.47 * q]], K, { k: 0.02, gl: 0.9 });
  koni(m, 'head', [0, 0.5 * q, 0], [0, 0.6 * q, 0], 0.142 * q, 0.2 * q, K, { yum: 0.012, k: 0.03, gl: 0.9 });
  const h = { p: [0, 0.27 * q, 0], r: [0.25 * q, 0.19 * q, 0.25 * q], b: 'head' };
  sub(m, 'agiz', 0.018, () => {
    m.torus('head', [0, 0.605 * q, 0], 0.195 * q, 0.016 * q, K2, { gl: 0.9 }).ball('head', [0, 0.6 * q, 0], [0.185 * q, 0.026 * q, 0.185 * q], KA, { k: 0 });
    m.cap('head', [0.12 * q, 0.57 * q, 0.13 * q], [0.22 * q, 0.64 * q, 0.2 * q], 0.06 * q, 0.024 * q, K, { gl: 0.9, k: 0.04 });
  });
  sub(m, 'mist', 0.02, () => { for (const [x, z, r] of [[0.05, 0.05, 0.05], [-0.07, -0.02, 0.06], [0.03, -0.09, 0.045], [-0.03, 0.09, 0.04], [0.1, -0.03, 0.036]]) m.ball('head', [x * q, 0.625 * q, z * q], [r * q, r * 0.55 * q, r * q], '#d8a878', { k: 0.014 }); });
  // uzun sap
  m.bone('tail1', 'head', [-0.15 * q, 0.55 * q, -0.08 * q]);
  sub(m, 'odun', 0.018, () => { m.cap('tail1', [-0.17 * q, 0.55 * q, -0.08 * q], [-0.3 * q, 0.64 * q, -0.15 * q], 0.024 * q, 0.02 * q, K2, { gl: 0.9, k: 0.01 }).cap('tail1', [-0.3 * q, 0.64 * q, -0.15 * q], [-0.56 * q, 0.86 * q, -0.29 * q], 0.027 * q, 0.036 * q, '#5a3428', { k: 0 }).torus('tail1', [-0.58 * q, 0.88 * q, -0.3 * q], 0.026 * q, 0.009 * q, '#f0c45a', { rot: [90, 30, 0], gl: 0.9, k: 0 }); });
  // dövme bakır çukurları ve kuşak
  m.tint((x, y, z) => { const t = y / q; if (Math.abs(t - 0.435) < 0.012 || Math.abs(t - 0.16) < 0.01) return [...hex(K2), 1]; const a = Math.atan2(x, z) * 7, w = t * 26; return z < 0.1 * q && t < 0.4 && Math.hypot(((a % 1) + 1) % 1 - 0.5, ((w % 1) + 1) % 1 - 0.5) < 0.24 ? [...hex(K2), 0.45] : null; });
  sub(m, 'duman', 0.021, () => { m.bone('earL', 'head', [0, 0.64 * q, 0]).bone('earL2', 'earL', [0, 0.78 * q, 0]); for (const [x, f] of st ? [[-0.07, 1], [0.07, 0.85]] : [[0, 1]]) m.chain(['earL', 'earL', 'earL2'], [[x * q, 0.64 * q, 0], [(x + 0.05) * q, 0.73 * q, 0], [(x - 0.04) * q, 0.84 * q * f, 0], [(x + 0.03) * q, 0.98 * q * f, 0]], [0.03 * q, 0.036 * q, 0.028 * q, 0.006], '#f4ece4', { em: 0.3, k: 0.02 }); });
  if (st) {
    sub(m, 'biyik', 0.016, () => mir(s => m.chain('head', [P(h, s * 0.05, -0.36, 0.95), P(h, s * 0.34, -0.42, 0.96), P(h, s * 0.62, -0.2, 0.84), P(h, s * 0.7, 0.04, 0.78)], [0.026 * q, 0.034 * q, 0.02 * q, 0.005], KA, { k: 0.02 })));
    sub(m, 'fincan', 0.015, () => { const p = [0.36 * q, 0.24 * q, 0.16 * q]; m.cap('armL2', p, add(p, [0, 0.07 * q, 0]), 0.035 * q, 0.054 * q, '#fff8ea', { k: 0 }).torus('armL2', add(p, [0, 0.075 * q, 0]), 0.052 * q, 0.009 * q, '#3f7fd0', {}).ball('armL2', add(p, [0, 0.078 * q, 0]), [0.046 * q, 0.012 * q, 0.046 * q], KA, { k: 0 }); });
  }
  govde(m);
  yuz(m, h, { plan: 'biped', ex: 0.4, ey: 0.16, es: 0.48, my: -0.36, mw: 0.34, mouth: st ? false : true, ir: '#7a3a20', lid: K });
};
def('cezvecik', m => cezve(m, 0));
def('cezvehan', m => cezve(m, 1));
// biber: omuzları geniş, aşağı incelip kıvrılan gövde
const biber = (m, st) => {
  const q = st ? 1.4 : 1.05,
    K = ['#e8483a', '#b02430'][st],
    G = '#4f9a44',
    y = 0.6 * q;
  m.cur.cell = 0.024 * q;
  kemikler(m, [['hips', 'root', [0, 0.36 * q, 0]], ['chest', 'hips', [0, 0.42 * q, 0]], ['head', 'chest', [0, 0.5 * q, 0]], ['tail1', 'hips', [0.01, 0.32 * q, 0]], ['tail2', 'tail1', [0.05 * q, 0.16 * q, 0.02 * q]]]);
  const h = { p: [0, y, 0], r: [0.2 * q, 0.175 * q, 0.18 * q], b: 'head' };
  m.ball('head', h.p, h.r, K, { k: 0.05, gl: 0.5 });
  mir(s => m.ball('head', [s * 0.09 * q, y + 0.06 * q, -0.01], [0.115 * q, 0.12 * q, 0.15 * q], K, { k: 0.03, gl: 0.5 }));
  m.chain(['chest', 'tail1', 'tail2', 'tail2'], [[0, 0.54 * q, 0], [0, 0.38 * q, 0], [0.03 * q, 0.22 * q, 0.01], [0.1 * q, 0.11 * q, 0.03 * q], [st ? 0.24 * q : 0.19 * q, 0.09 * q, 0.04 * q]], [0.175 * q, 0.135 * q, 0.085 * q, 0.05 * q, 0.01], K, { k: 0.05, gl: 0.5 });
  sub(m, 'canak', 0.018, () => {
    m.chain('head', [[0, y + 0.13 * q, 0], [0, y + 0.23 * q, -0.01], [-0.05 * q, y + 0.31 * q, -0.02]], [0.05 * q, 0.034 * q, 0.03 * q], G, { k: 0.02 });
    for (let i = 0; i < 6; i++) { const a = (i / 6) * T2 + 0.3; petal(m, 'head', [S(a) * 0.03 * q, y + 0.17 * q, C(a) * 0.03 * q], [S(a), -0.3, C(a)], 0.17 * q, 0.1 * q, 0.25, G, { up: [0, 1, 0], tip: 1, curve: -0.1 }); }
  });
  mir((s, n) => { const p = [s * 0.16 * q, 0.5 * q, 0.02]; m.bone('arm' + n, 'chest', p); sub(m, 'yaprak', 0.018, () => { petal(m, 'arm' + n, p, [s, st ? 0.35 : -0.15, 0.2], (st ? 0.34 : 0.24) * q, (st ? 0.17 : 0.13) * q, 0.25, G, { cf: t => (t > 0.65 ? '#9ad86a' : G), tip: 1, curve: -0.12 }); if (st) petal(m, 'arm' + n, add(p, [0, -0.03 * q, 0]), [s, -0.2, 0.1], 0.24 * q, 0.13 * q, 0.25, G, { cf: t => (t > 0.65 ? '#ffcf5a' : G), tip: 1 }); }); });
  if (st) {
    sub(m, 'alev', 0.02, () => { for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.42; spike(m, 'head', [S(a) * 0.12 * q, y + 0.13 * q, -0.06 * q], [S(a) * 0.8, 1.2, -0.35], (0.3 - Math.abs(i - 3) * 0.03) * q, 0.05 * q, i % 2 ? '#ffcf5a' : '#ff7a2e', { em: 1, k: 0.02 }); } });
    benek(m, '#ffb03d', { p: h.p, r: h.r, n: 7, k: 0.026 * q, y0: 0.35, em: 0.8 });
  }
  govde(m);
  yuz(m, h, { plan: 'float', ex: 0.42, ey: 0.0, es: 0.5, my: -0.5, mw: 0.42, ir: '#4a9a3f', lid: K, ag: st ? 'fang' : undefined });
};
def('biberik', m => biber(m, 0));
def('isotan', m => biber(m, 1));
// konuşan çarık: yüzü burnunda, ucu yukarı kıvrık
def('carikcik', m => {
  const K = '#c9402e',
    K2 = '#a8302a',
    T = '#d9985a',
    B = '#3f7fd0';
  m.cur.cell = 0.025;
  kemikler(m, [['hips', 'root', [0, 0.16, 0]], ['chest', 'hips', [0, 0.18, 0.06]], ['head', 'chest', [0, 0.2, 0.12]], ['earL', 'head', [0, 0.32, 0.3]], ['tail1', 'hips', [0, 0.34, -0.2]]]);
  const h = { p: [0, 0.2, 0.16], r: [0.2, 0.165, 0.22], b: 'head' };
  m.ball('head', h.p, h.r, K, { k: 0.06 }).ball('hips', [0, 0.17, -0.12], [0.165, 0.15, 0.2], K, { k: 0.08 }).cap('hips', [0, 0.2, -0.14], [0, 0.37, -0.2], 0.155, 0.15, K, { k: 0.05 });
  m.ball('hips', [0, 0.4, -0.17], [0.115, 0.13, 0.115], K2, { neg: 1, k: 0.02 });
  // kıvrık burun, ucunda ponpon
  m.chain('earL', [[0, 0.3, 0.26], [0, 0.4, 0.37], [0, 0.52, 0.37], [0, 0.57, 0.27]], [0.09, 0.062, 0.042, 0.02], K, { k: 0.06 });
  sub(m, 'yun', 0.022, () => { for (let i = 0; i < 12; i++) { const Yy = 1 - (2 * (i + 0.5)) / 12, a = i * 2.4, r = Math.sqrt(1 - Yy * Yy); m.ball('earL', [S(a) * r * 0.05, 0.57 + Yy * 0.05, 0.25 + C(a) * r * 0.05], 0.04, B, { k: 0.01, cs: 0.004 }); } });
  // köselede dikiş, taban ayrılınca ağız olur
  sub(m, 'kosele', 0.018, () => { m.box('hips', [0, 0.035, -0.1], [0.16, 0.026, 0.22], 0.024, T, { k: 0.01 }).ball('chest', [0, 0.04, 0.16], [0.205, 0.03, 0.23], T, { k: 0.02 }); });
  sub(m, 'sus', 0.015, () => {
    m.torus('hips', [0, 0.375, -0.2], 0.15, 0.024, '#f0b84a', { rot: [-12, 0, 0], k: 0 });
    for (let i = 0; i < 3; i++) mir(s => m.cap('chest', [s * 0.07, 0.335 - i * 0.014 + (i ? 0 : 0.01), 0.02 + i * 0.055], [-s * 0.05, 0.345 - i * 0.014, 0.05 + i * 0.055], 0.011, 0.011, '#fff4e0', { k: 0 }));
  });
  sub(m, 'orgu', 0.02, () => m.cap('tail1', [0, 0.34, -0.17], [0, 0.5, -0.2], 0.12, 0.13, B, { k: 0 }).torus('tail1', [0, 0.52, -0.2], 0.115, 0.026, '#ffffff', { rot: [-8, 0, 0], k: 0.004 }).ball('tail1', [0, 0.53, -0.2], [0.1, 0.012, 0.1], '#2f5fa8', { k: 0 }));
  mir((s, n) => { for (const [k, z] of [['F', 0.2], ['B', -0.12]]) m.bone('leg' + k + n, 'hips', [s * 0.09, 0.1, z]); });
  govde(m);
  yuz(m, h, { plan: 'hop', ex: 0.6, ey: 0.2, es: 0.44, my: -0.42, mw: 0.6, ag: 'wide', ir: '#4a2c1e', lid: K, cx: 0.86, cy: -0.2 });
});
void [atki, sapka, boynuz, kume, kaya];
