// Kaf Dağı: ayna göl, gökten dökülen şelale, masal heykelleri, Anka yuvası ve zümrüt kule
import * as P from '../props.js';
import * as X from '../props2.js';
import { rng } from '../kit.js';
import { namazgah } from '../yollar.js';
import * as E from './esya.js';
import * as D from './dag.js';
import * as M from './masal.js';
import { hayvan } from './hayvan.js';
import { basamakYol, ANKA } from './kurul.js';
const PI = Math.PI,
  S = Math.sin,
  C = Math.cos;
export const KAF_EV = { vefa: [20.4, 37.4, -PI / 2], salon: [12.6, -24.6, 0] };
export const kafKur = W => {
  const h = W.T.h.bind(W.T),
    r = rng(91);
  namazgah(W, W.Z.namaz);
  W.alan = W.Z.alan;
  // girişteki zümrüt kapı
  W.put(M.zumrutKapi(5.6), 0, 45.6, {});
  for (const s of [-1, 1]) for (const u of [3.4, 4.8]) W.collide(s * u, 45.6, 0.8);
  // ayna göl: üstünde asılı ada ve ondan dökülen su
  const [ax, ay, az] = [-3, 13, 5.4];
  W.put(M.ucanAda(0, 4.4), ax, az, { y: ay, ry: 0.4 });
  D.selale(W, ax + 0.4, 0.95, az + 4.1, 0, 2.4, ay - 0.9, { c: '#b8f4ee', n: 18 });
  for (const [x, y, z, R, v, k] of [
    [17, 15.5, 16, 2.6, 1, 0.7],
    [-19, 17, 17, 3, 2, 1.3],
    [11, 19, -8, 2.2, 0, 2.2],
    [-12, 24, -34, 2.8, 1, 0.2],
    [31, 23, -30, 3.4, 2, 1.8],
    [-34, 27, 14, 3.2, 0, 2.9],
  ]) {
    const m = W.mesh(M.ucanAda(v, R), x, y, z);
    m.castShadow = false;
    W.anim.push(t => {
      m.position.y = y + S(t * 0.35 + k * 3) * 0.55;
      m.rotation.y = t * 0.03 + k;
    });
  }
  for (const [x, z, v] of [
    [8, 17, 0],
    [-9, 12, 1],
    [4, 10.4, 1],
    [-6.4, 18.6, 0],
  ])
    W.put(X.nilufer(v), x, z, { y: 0.93 });
  M.isilti(W, 0, 1, 14, 15, 5, 70, '#c8fff0');
  // heykel bahçesi
  const [hx, hz] = [31.4, -12];
  W.put(M.heykel(4), hx, hz, { ry: -0.9, col: 1.9 });
  for (let i = 0; i < 4; i++) {
    const a = -0.9 + (i - 1.5) * 1.22 + PI;
    W.put(M.heykel(i), hx + S(a) * 6, hz + C(a) * 6, { ry: a + PI, col: 1.2 });
  }
  M.isilti(W, hx, h(hx, hz) + 0.5, hz, 7, 5, 36, '#ffe9a0');
  // gökteki basamaklar ve Anka yuvası
  basamakYol(W, ANKA);
  for (let i = 0; i < ANKA.length - 1; i++) {
    const [a, b, y] = ANKA[i],
      [c, d, y1] = ANKA[i + 1],
      n = Math.round(Math.hypot(c - a, d - b) / 1.5);
    for (let k = i ? 0 : 1; k < n; k++) {
      const u = k / n;
      W.put(M.ucanTas((i + k) % 3), a + (c - a) * u, b + (d - b) * u, { y: y + (y1 - y) * u + 0.04, ry: i + k });
    }
  }
  M.isilti(W, -37, 9, -27, 5, 12, 50, '#b8ffe6', { yuk: 0.4 });
  W.put(M.ankaYuva(2.1), -30, -39.6, { col: 2.2 });
  W.glow(-30, 21.4, -39.6, '#ffb04a', 5, 0.9);
  M.isilti(W, -30, 20.4, -39.6, 2.6, 5, 30, '#ffc46a', { yuk: 0.6 });
  // Vefa'nın kulübesi ve bahçesi
  {
    const [x, z, a] = KAF_EV.vefa;
    W.put(M.vefaEv(), x, z, { ry: a, col: 2.6 });
    E.duman(W, x + 0.9, h(x, z) + 5, z + 1.3, '#ffffff', 0.9);
    for (const [u, w, v] of [
      [16.4, 40.6, 0],
      [16, 41.3, 1],
      [22.6, 33.4, 2],
    ])
      W.put(M.kitapYigin(v), u, w, { ry: v, col: 0.35 });
    W.put(X.bank(), 15.6, 34, { ry: 2, box: [1.8, 0.6] });
    for (const [u, w, q] of [
      [17.6, 31.6, 0.5],
      [24.4, 33, -0.4],
    ])
      W.put(D.sirikCit(2), u, w, { ry: q, box: [3.4, 0.4] });
  }
  // hatıra salonunun yamaca oyulu kapısı
  {
    const [x, z, a] = KAF_EV.salon;
    W.put(M.salonKapi(), x, z, { y: h(x, z + 1.6) + 0.02, ry: a, box: [7.6, 2.4] });
    W.boxes.push({ x, z: z - 2.6, w: 3.7, d: 2, c: 1, s: 0 });
    for (const s of [-1, 1]) W.put(M.kafLamba(), x + s * 4.4, z + 3.2, { ry: s > 0 ? PI : 0, col: 0.2 });
    W.glow(x, h(x, z + 3) + 2, z + 1.4, '#b8ffe6', 5, 0.7);
  }
  // son meydan: kulenin önünde kristal halkası, dönen sayfalar
  W.put(P.rug('#2f8f86'), 0, -36.6, { s: 1.5, dy: 0.02 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * 6.283 + 0.39;
    W.put(P.crystal('#7ff0c8', '#2f9f86', i % 3, 0.45), S(a) * 9.4, -33 + C(a) * 9.4, { s: 1.1 + (i % 2) * 0.5, ry: i, col: 0.6 });
  }
  M.sayfalar(W, 0, h(0, -46) + 2, -46, 3.6, 16);
  M.isilti(W, 0, h(0, -40) + 0.4, -40, 9, 9, 60, '#ffe9a0');
  // yol lambaları
  for (const [x, z] of [
    [-2.8, 50],
    [2.8, 50],
    [-8, 37.6],
    [9.6, 33.4],
    [-19, 30.6],
    [-28.4, 17.4],
    [-29.4, 5.6],
    [-20.4, -9.6],
    [-9.6, -17.4],
    [21, 29.6],
    [30, 15],
    [30.6, 2],
    [22.4, -15.6],
    [9, -19.6],
    [-2.8, -21],
    [2.8, -21],
    [-2.8, -28],
    [2.8, -28],
  ])
    W.put(M.kafLamba(), x, z, { ry: x > 0 ? PI : 0, col: 0.2 });
  // zümrüt kayalar, ışık ağaçları, parlayan çalılar
  W.scatter(30, (x, z, r) => W.put(M.isikAgac((r() * 3) | 0), x, z, { s: 0.9 + r() * 0.7, ry: r() * 6, col: 0.4 }), { r1: 47, pd: 2.8, minY: 2 });
  W.scatter(26, (x, z, r) => W.put(P.crystal('#5fe0b0', '#1f8f78', (r() * 4) | 0, 0.3), x, z, { s: 0.7 + r() * 1.3, ry: r() * 6, col: 0.5 }), {
    r1: 48,
    pd: 2.4,
    minY: 2,
  });
  W.scatter(24, (x, z, r) => W.put(P.bush('#4fbf9a', '#267a6a', (r() * 4) | 0, ['#ffe9a0', '#c98cff', '#ffffff'][(r() * 3) | 0]), x, z, { s: 0.8 + r() * 0.8 }), {
    r1: 48,
    pd: 2,
    minY: 1.8,
  });
  // çevre yamaçlarında dev sivriler
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 6.283 + r() * 0.16,
      k = 1 / Math.max(Math.abs(S(a)) / 54, Math.abs(C(a)) / (C(a) > 0 ? 55 : 57)),
      x = S(a) * k,
      z = C(a) * k;
    if (Math.abs(x) < 9 && z > 0) continue;
    W.put(P.crystal('#4fcfa0', '#1f7f70', i % 4, 0.2), x, z, { s: 3 + r() * 3.4, ry: r() * 6, dy: -1 });
  }
  hayvan(W, 'geyik', -18, 26, { c: '#f4f8f0', ry: 1.6 });
  hayvan(W, 'geyik', 24, 25.4, { c: '#e8f4ea', gez: 1.6 });
  hayvan(W, 'geyik', -8, -23.4, { c: '#f4f8f0', ry: 0.5 });
  E.suru(W, 0, 16, 10, 16, 7, '#ffe9b0', 0.24, 6);
  E.suru(W, -30, 27, -38, 6, 4, '#ff9a5a', -0.4, 8);
};
