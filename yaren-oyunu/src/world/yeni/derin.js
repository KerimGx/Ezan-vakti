// Derin Şehir: sarmal sokaklı kuyu şehir, oyma cepheler, kemerli salonlar ve yer altı kaynağı
import * as P from '../props.js';
import * as X from '../props2.js';
import * as Y from '../yore.js';
import { Geo, rng } from '../kit.js';
import * as E from './esya.js';
import * as O from './oyma.js';
import { hayvan } from './hayvan.js';
import { sarmalP, SAR, OYUK } from './sekil.js';
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos;
/** salon ağızları: [x, z, ry, açıklık, toplam en, boy] */
const AGIZ = [
  [36, -10, -PI / 2, 4.4, 9, 8],
  [5, -32.6, 0, 4, 8, 7.4],
  [32.4, -33.4, -0.62, 4, 8.4, 7.4],
  [33.6, 13.4, -2.36, 4, 8.4, 7.4],
  [-12.8, -32.8, 0.77, 4, 8, 7.4],
  [-15.6, 13.4, 2.4, 4, 8, 7.4],
];
/** oyma cephesinde kapısı olan odalar: [x, z, ry] */
const cep = (ad, a, pay) => {
  const [cx, cz, R] = OYUK[ad];
  return [cx + C(a) * (R + pay), cz + S(a) * (R + pay), Math.atan2(-C(a), -S(a))];
};
export const MUTFAK = cep('mutfak', (9.5 / 11) * 6.283, 0.6),
  OKUMA = cep('kitap', 0.5, -0.4),
  NOBET = (() => {
    const [x, z, a] = sarmalP(2.06985, 0.94);
    return [x, z, Math.atan2(-C(a), -S(a))];
  })();
const KAPI = [-35.4, -10.2];
export const derinKur = W => {
  const h = W.T.h.bind(W.T),
    r = rng(77);
  // ---- sarmal sokakların oyma cepheleri ----
  let k = 0;
  for (let p = 0.04; p < 2.98;) {
    const R = SAR.r0 + SAR.ara * (p + 0.9),
      ust = p >= 2,
      [x, z, a] = sarmalP(p, ust ? 0.94 : 0.93),
      [ox, oz] = sarmalP(p, 0.45),
      y = h(ox, oz),
      ry = Math.atan2(-C(a), -S(a)),
      yan = [-1, 1].map(s => {
        const [bx, bz] = sarmalP(p + (s * 1.7) / (6.283 * R), ust ? 1.2 : 1.08);
        return h(bx, bz);
      }),
      T = Math.min(...yan) - y,
      H = Math.min(5.5, Math.round(T * 2) / 2);
    let bos = H > 2.7;
    for (const [mx, mz] of AGIZ) if (ust && Math.hypot(mx - x, mz - z) < 6) bos = false;
    if (ust && Math.hypot(KAPI[0] + 14 - x, KAPI[1] - z) < 7.5) bos = false;
    if (bos) {
      W.put(O.cephe(Math.hypot(x - NOBET[0], z - NOBET[1]) < 1.6 ? 0 : k % 15, H), x, z, { y: y - 0.04, ry, box: [3.7, 1.3] });
      if (k % 4 === 1) W.glow(x - C(a) * 0.9, y + 1.5, z - S(a) * 0.9, '#ffb04a', 2.2, 0.8);
      k++;
    }
    p += 3.72 / (6.283 * R);
  }
  // iç kenar korkulukları
  for (let p = 0.16; p < 2.97;) {
    const R = SAR.r0 + SAR.ara * (p + 0.02),
      [x, z, a] = sarmalP(p, 0.02),
      [ox, oz] = sarmalP(p, 0.3);
    W.put(O.korkuluk(2.4), x, z, { y: h(ox, oz), ry: Math.atan2(-C(a), -S(a)) });
    p += 2.45 / (6.283 * R);
  }
  // salon ağızları
  for (const [x, z, a, w, T, H] of AGIZ) {
    W.put(O.oymaKemer(w, T, H), x, z, { ry: a });
    for (const s of [-1, 1]) {
      const d = (w / 2 + T / 2) / 2;
      W.boxes.push({ x: x + s * C(a) * d, z: z - s * S(a) * d, w: (T - w) / 4, d: 0.75, c: C(a), s: S(a) });
    }
  }
  // şehir kapısı: kemer ve yuvasındaki dev taş teker
  W.put(O.oymaKemer(4.6, 10, 9), KAPI[0], KAPI[1], { ry: -PI / 2 });
  for (const s of [-1, 1]) W.boxes.push({ x: KAPI[0], z: KAPI[1] + s * 3.65, w: 0.75, d: 1.35, c: 1, s: 0 });
  W.put(O.tasKapi(), KAPI[0] + 2.2, KAPI[1] - 3.9, { ry: PI / 2, box: [4.6, 1.1] });
  for (const s of [-1, 1]) W.put(P.brazier(1), KAPI[0] - 2.4, KAPI[1] + s * 3.6, { col: 0.6 });
  for (const s of [-1, 1]) W.glow(KAPI[0] - 2.4, h(KAPI[0] - 2.4, KAPI[1] + s * 3.6) + 1.3, KAPI[1] + s * 3.6, '#ffa04a', 3);
  // giriş vadisi: peri bacaları, güvercinler, kervan eşyası
  [
    [-53, -24, 8.5, 1, 1],
    [-46.6, -30, 7, 2, 1],
    [-55, 1.6, 7.5, 0, 1],
    [-44.4, 9.4, 6, 3, 0],
    [-54.6, 9, 5, 1, 1],
  ].forEach(([x, z, H, v, d]) => W.put(P.chimneyRock(v, H, d), x, z, { ry: Math.atan2(-46 - x, -10 - z), col: 1.9 }));
  W.put(Y.guvercinlik(), -43.6, -20.4, { ry: -0.6, col: 1.2 });
  W.put(Y.kagni(), -46.8, 2.4, { ry: 0.7, col: 1.2 });
  W.put(X.cadir('#c8763a', 1), -53.6, -17.6, { ry: 1, col: 1.8 });
  W.put(Y.testiAgac(), -41.6, -3.6, { ry: 1, col: 0.6 });
  E.suru(W, -47, 15, -11, 8, 8, '#f4efe6', 0.4, 3);
  W.scatter(16, (x, z, r) => x < -42 && W.put(P.rock((r() * 6) | 0, '#dcbf94', '#a8805a'), x, z, { s: 0.5 + r() * 0.9, ry: r() * 6, col: 0.55 }), { r1: 56, pd: 2 });
  W.scatter(20, (x, z, r) => x < -42 && W.put(P.bush('#b0a85a', '#7a7a44', (r() * 4) | 0, '#ffd54a'), x, z, { s: 0.5 + r() * 0.5 }), { r1: 56, pd: 1.6 });
  // ---- kuyunun içi ----
  const ip = new Geo(),
    [tx, tz] = [SAR.x, SAR.z];
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.283 + 0.3;
    O.kandilIp(ip, [tx + C(a) * 1.9, 3.2, tz + S(a) * 1.9], [tx + C(a) * 23.4, 6.4, tz + S(a) * 23.4], 12, 1.7);
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.283 + 0.9;
    O.kandilIp(ip, [tx + C(a) * 2.2, -3.4, tz + S(a) * 2.2], [tx + C(a) * 13.2, -1.6, tz + S(a) * 13.2], 7, 0.8);
  }
  const im = W.mesh(ip, 0, 0, 0);
  im.castShadow = false;
  E.huzme(W, tx - 6, -9, tz + 2, 26, 3, 5.5, '#ffe2a8', 0.1);
  E.huzme(W, tx + 5.6, -9, tz - 4.6, 26, 2, 3.8, '#ffe2a8', 0.08);
  // taban meydanı: kilimler, sofra, küp, sergi
  for (const [x, z, c, a] of [
    [-1, -4.4, '#b8392f', 0.4],
    [9.6, -14, '#2f7f8a', 1.2],
    [8.6, -5, '#c8763a', -0.7],
  ])
    W.put(P.rug(c), x, z, { ry: a, dy: 0.03 });
  W.put(Y.sofra(0), -1, -4.4, { ry: 0.4, col: 0.8 });
  W.put(P.stall('#3f9f98', 1), 10, -14.6, { ry: -1.15, box: [2.6, 1.6] });
  W.put(Y.comlekRaf(), -3.4, -13.6, { ry: 1.1, box: [2, 0.8] });
  W.put(P.well(), 4.6, -17.2, { col: 1.1 });
  for (const [x, z, s] of [
    [-3.6, -10.6, 1],
    [-4.2, -9.6, 1.2],
    [11.6, -9.4, 1.1],
    [7.8, -16.6, 0.9],
    [-1.4, -17, 1],
  ])
    W.put(Y.kup((x * 2) & 1, '#c8754a'), x, z, { s, col: 0.35 * s });
  for (const [x, z] of [
    [-2, -8],
    [10.4, -7.2],
    [1, -17.6],
    [6.6, -2.6],
  ])
    W.put(P.lampPost(), x, z, { col: 0.2 });
  // sokak eşyaları: sarmal boyunca, duvara yaslı
  for (let p = 0.3, i = 0; p < 2.9; p += 0.075 + r() * 0.05, i++) {
    const [x, z, a] = sarmalP(p, 0.74),
      ry = Math.atan2(-C(a), -S(a)),
      R = SAR.r0 + SAR.ara * (p + 0.9);
    if (p > 2 && AGIZ.some(q => Math.hypot(q[0] - x, q[1] - z) < 6.4)) continue;
    if (p > 1.86 && Math.hypot(x + 21, z + 10) < 5) continue;
    if (!W.free(x, z, 0.5) || Math.hypot(W.Z.shrine.x - x, W.Z.shrine.z - z) < 3) continue;
    const t = i % 7;
    if (t === 0) W.put(Y.kup(0, '#c8754a'), x, z, { col: 0.35 });
    else if (t === 1) W.put(Y.saksi(['#e8443a', '#ffd54a', '#d8428f'][i % 3], i & 1), x, z, { col: 0.35 });
    else if (t === 2) W.put(X.bank(), x, z, { ry, box: [1.8, 0.6] });
    else if (t === 3) W.put(P.basket(), x, z, { col: 0.4 });
    else if (t === 4 && R > 18) W.put(Y.tabure('#c8392f'), x, z, { col: 0.3 });
    else if (t === 5) W.put(X.tasBas(i % 3), x, z, { ry, s: 0.7, col: 0.4 });
    else W.put(Y.minder(['#c8392f', '#2f7f8a'][i & 1]), x, z, { ry });
  }
  // üst sokaktaki vinç: küfe iner çıkar
  {
    const [x, z, a] = sarmalP(2.36, 0.16),
      ry = Math.atan2(-C(a), -S(a));
    W.put(O.makara(), x, z, { ry, col: 0.9 });
    const bx = x + S(ry) * 2.5,
      bz = z + C(ry) * 2.5,
      m = W.mesh(new Geo().add(P.basket(), { s: 1.3 }).rod([0, 0.3, 0], [0, 7, 0], 0.02, 0.02, 4, '#d9b56e'), bx, 0, bz);
    W.anim.push(t => {
      m.position.y = -4.6 + 3.8 * (0.5 + 0.5 * S(t * 0.35));
      m.rotation.y = S(t * 0.6) * 0.3;
    });
  }
  // ---- salon duvarlarının oyma evleri ----
  for (const [ad, pay, H] of [
    ['salon', 0.7, 5.5],
    ['mutfak', 0.6, 5.5],
    ['ahir', 0.7, 3],
    ['kiler', 0.6, 3],
  ]) {
    const [cx, cz, R] = OYUK[ad],
      n = Math.floor((6.283 * (R + pay)) / 3.9);
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * 6.283,
        dis = q => h(cx + C(a + q) * (R + 2.6), cz + S(a + q) * (R + 2.6));
      if (Math.min(dis(-0.28), dis(0), dis(0.28)) < 11) continue;
      const x = cx + C(a) * (R + pay),
        z = cz + S(a) * (R + pay);
      W.put(O.cephe(((i * 4 + R * 3) % 15) | 0, H), x, z, { y: h(cx + C(a) * (R - 1.6), cz + S(a) * (R - 1.6)) - 0.05, ry: Math.atan2(-C(a), -S(a)), box: [3.7, 1.3] });
    }
  }
  // ---- büyük salon ----
  {
    const [cx, cz, R] = OYUK.salon;
    for (let i = 0; i < 6; i++) {
      const a = 0.52 + (i / 6) * 6.283;
      W.put(O.oymaSutun(6), cx + C(a) * (R - 1.6), cz + S(a) * (R - 1.6), { col: 0.75 });
      const b = a + 6.283 / 12,
        L = 2 * (R - 1.6) * S(PI / 6);
      W.put(O.yay(Math.round(L * 10) / 10, 0.7), cx + C(b) * (R - 1.6) * C(PI / 6), cz + S(b) * (R - 1.6) * C(PI / 6), { ry: PI / 2 - b, dy: 6.1 });
    }
    W.put(P.rug('#8f3f34'), cx, cz, { s: 1.6, dy: 0.03 });
    W.put(Y.sofra(1), cx + 4.6, cz + 0.4, { col: 0.8 });
    W.put(Y.sofra(0), cx + 0.6, cz + 5.2, { ry: 1, col: 0.8 });
    W.put(Y.semaver(), cx - 3, cz + 6, { ry: 2.6, col: 0.6 });
    for (let i = 0; i < 4; i++) W.put(Y.sedir('#2f7f8a'), cx + 7.6 * C(-0.9 + i * 0.6), cz + 7.6 * S(-0.9 + i * 0.6), { ry: -PI / 2 + 0.9 - i * 0.6, box: [2, 0.8] });
    W.glow(cx, 6.4, cz, '#ffb85a', 7, 0.7);
  }
  // ---- kuzey salonu: mutfak ----
  {
    const [cx, cz] = OYUK.mutfak;
    W.put(O.kazan(), cx + 3.2, cz + 0.6, { col: 0.9 });
    W.glow(cx + 3.2, h(cx + 3.2, cz) + 0.5, cz + 0.6, '#ff8a3a', 3);
    E.duman(W, cx + 3.2, h(cx + 3.2, cz) + 1.3, cz + 0.6, '#fff0dc', 0.8);
    W.put(Y.tandir(), cx - 3.6, cz - 1.8, { ry: 0.6, col: 0.9 });
    W.put(Y.sofra(1), cx - 0.4, cz + 0.4, { col: 0.8 });
    W.put(Y.odun(0), cx + 5, cz - 2, { ry: -1.2, box: [1, 2] });
    for (const [x, z] of [
      [cx - 5, cz + 0.6],
      [cx - 5.2, cz + 1.6],
      [cx + 5.4, cz + 2.4],
    ])
      W.put(Y.kup(0, '#a8694a'), x, z, { col: 0.4, s: 1.2 });
  }
  // ---- ahır ----
  {
    const [cx, cz] = OYUK.ahir;
    W.put(O.yemlik(), cx + 4.6, cz - 1.6, { ry: -PI / 2 + 0.3, box: [2.8, 0.9] });
    W.put(O.yemlik(), cx - 0.4, cz + 5.8, { ry: PI, box: [2.8, 0.9] });
    W.put(X.yigin(), cx - 5, cz + 3.4, { s: 0.9, col: 1.2 });
    W.put(X.balya(), cx + 3.4, cz + 5, { ry: 0.6, col: 0.7 });
    W.put(X.balya(), cx - 4, cz - 4.6, { ry: 1.6, col: 0.7 });
    hayvan(W, 'keci', cx + 3, cz - 0.6, { c: '#efe6d6', ry: 1.2 });
    hayvan(W, 'koyun', cx + 0.4, cz + 4.2, { c: '#fbf4e6', ry: 0.2 });
    hayvan(W, 'koyun', cx - 2.2, cz + 1.6, { c: '#e8dcc6', gez: 0.9 });
  }
  // ---- ambar ----
  {
    const [cx, cz, R] = OYUK.kiler;
    for (let i = 0; i < 8; i++) {
      if (i === 4 || i === 5) continue; // geçidin ağzı açık kalsın
      const a = 1.9 + i * 0.46;
      W.put(Y.kup(i & 1, i % 3 ? '#c8754a' : '#a8694a'), cx + S(a + PI) * (R - 1.1), cz + C(a + PI) * (R - 1.1), { s: 1.5, col: 0.55 });
    }
    W.put(O.mantarYatak(0), cx - 1, cz + 4.6, { ry: 0.1, box: [2.6, 0.9] });
    W.put(O.mantarYatak(1), cx + 4, cz - 2.6, { ry: 1.1, box: [2.6, 0.9] });
    W.glow(cx + 4, h(cx, cz) + 0.9, cz - 2.6, '#7fe8d8', 3.4, 0.8);
  }
  // ---- kitap salonu ----
  {
    const [cx, cz, R] = OYUK.kitap;
    for (let i = 0; i < 5; i++) {
      const a = 1.45 + i * 0.52;
      W.put(O.kitapNis(i), cx + C(a) * (R - 0.4), cz + S(a) * (R - 0.4), { ry: Math.atan2(-C(a), -S(a)), box: [3.1, 0.9] });
    }
    W.put(O.cephe(0, 5.5), OKUMA[0], OKUMA[1], { y: h(cx, cz) - 0.05, ry: OKUMA[2], box: [3.7, 1.3] });
    W.put(P.rug('#2f7f8a'), cx, cz, { s: 1.2, dy: 0.03 });
    W.put(O.rahle(), cx - 0.8, cz + 0.4, { ry: 0.5, col: 0.4 });
    W.put(Y.minder('#c8392f'), cx - 0.4, cz + 1.4, { ry: 0.5 });
    W.put(O.rahle(), cx - 2.6, cz + 2.6, { ry: 0.9, col: 0.4 });
    E.huzme(W, cx, 2, cz, 14, 1.2, 2.6, '#ffe9b8', 0.16);
  }
  // ---- kaynak: yer altı gölü ----
  {
    const [cx, cz, R] = OYUK.kaynak;
    for (let i = 0; i < 13; i++) {
      const a = 2.2 + i * 0.36;
      W.put(O.damlaTas(i % 5, '#b9c4b0', '#6f8f88'), cx + S(a) * (R - 0.6 + r() * 0.5), cz + C(a) * (R - 0.6 + r() * 0.5), {
        s: 0.9 + r() * 0.9,
        ry: r() * 6,
        col: 0.55,
      });
    }
    for (let i = 0; i < 6; i++) {
      const a = 2.5 + i * 0.7;
      W.put(P.crystal('#7ff0e0', '#2f9f98', i % 3, 0.6), cx + S(a) * (R - 1.8), cz + C(a) * (R - 1.8), { s: 0.5 + r() * 0.4, col: 0.4 });
    }
    W.put(X.nilufer(0), cx - 1.4, cz - 2.6, { y: 0.92 });
    W.put(X.nilufer(1), cx + 2, cz - 3.4, { y: 0.92 });
    W.glow(cx, 1.6, cz - 2, '#6ff0e0', 9, 0.8);
    E.huzme(W, cx, 0.9, cz - 2, 15, 1.1, 3, '#c8fff0', 0.18);
  }
  // cami avlusuna giden geçit ve salonlara giden yollar
  for (const [x, z] of [
    [4.4, 23.4],
    [12.6, 24.8],
    [39.4, -13.6],
    [39.4, -6.6],
    [36.4, 17],
    [-17.4, 17.4],
    [-17, -36.6],
    [2, -37.4],
    [8, -37.6],
    [36, -36.6],
    [42.6, -26],
    [44.4, -21],
    [-29, -13.2],
    [-29, -7],
  ]) {
    W.put(P.lampPost(), x, z, { col: 0.2 });
    W.glow(x, h(x, z) + 2.4, z, '#ffc46a', 2.6, 0.7);
  }
  // hava bacaları ve kayanın üstü: kuru otlar, küçük peri bacaları
  for (let i = 0; i < 60; i++) {
    const x = (r() - 0.5) * 106,
      z = (r() - 0.5) * 106,
      y = h(x, z);
    if (y < 11.5 || h(x + 1.5, z) < 11 || h(x - 1.5, z) < 11 || h(x, z + 1.5) < 11 || h(x, z - 1.5) < 11) continue;
    if (i % 5 === 0) W.put(P.chimneyRock(i % 4, 3 + r() * 3, 0), x, z, { ry: r() * 6 });
    else if (i % 5 === 1) W.put(P.well(), x, z, { s: 0.8 });
    else W.put(P.bush('#b8a85a', '#8a7a44', i % 4), x, z, { s: 0.7 + r() * 0.5 });
  }
  hayvan(W, 'kedi', 1.8, -5, { c: '#e8a45a', ry: 2.2 });
  hayvan(W, 'kedi', -27, -12.4, { c: '#6a6478', ry: 0.6 });
  hayvan(W, 'kedi', -20.4, 22, { c: '#f4efe6', ry: 1.4 });
};
