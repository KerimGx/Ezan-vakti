// Her şehre bir büyük cami: arazi düzler, avluyu ve yolu bağlar, yapıyı ve çevresini yerleştirir
import * as P from './props.js';
import { bank } from './props2.js';
import { CAMILER, KIBLE, camiGeo, sadGeo, sadakaTasi, gunesSaati, doseme, mahya } from './cami.js';
import { ss } from './kit.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot;
export const CAMI_RY = KIBLE + PI;
/** [x, z, avlu kotu?, bağlantı yolunun ara noktaları?, yamaç payı?] */
const YER = {
  koy: [
    -25.5,
    30,
    1.5,
    [
      [-30, 8],
      [-22, 2.5],
      [-12, 0.5],
      [-4, 0],
    ],
  ],
  ova: [25, -17, 1.6],
  teras: [29, 47, 2.4],
  vadi: [-17, 29, 1.4],
  magara: [29, 33, 1.1],
  doruk: [28, 40, 3.7],
  kale: [25, 35, 1.8],
  liman: [36, -10, 1.6],
  orman: [35, 35, 3.3],
  bozkir: [-27, 10, 2.4],
  ada: [29, -6, 2.2, null, 5],
  derin: [15, 42, 2, null, 2.6],
  yayla: [-24, 30, 6.2, null, 5],
};
export const camiId = id => 'o_cami_' + id;
/** ry ile dönmüş yapının yerel eksenleri */
export const yerel = (cx, cz, ry) => {
  const c = C(ry),
    s = S(ry);
  return {
    p: (u, v) => [cx + u * c + v * s, cz - u * s + v * c],
    t: (x, z) => {
      const dx = x - cx,
        dz = z - cz;
      return [dx * c - dz * s, dx * s + dz * c];
    },
  };
};
export function camiler(Z) {
  for (const id in YER) {
    const q = Z[id],
      K = CAMILER[id],
      [cx, cz, h, ara, pay = 7] = YER[id],
      Y = yerel(cx, cz, CAMI_RY),
      sel = K.u === 'selcuk',
      F = (u, v, r, fall) => {
        const [x, z] = Y.p(u, v);
        q.flats.push({ x, z, r, h, fall });
      };
    q.flats = q.flats || [];
    F(0, 1, 13.5, pay);
    F(0, 14, 11, pay);
    if (id === 'koy') F(0, 24, 8, 8);
    const [ax, az] = Y.p(0, 13),
      [bx, bz] = Y.p(0, 20.5);
    if (ara) q.paths.push({ pts: [[ax, az], [bx, bz], ...ara], w: 1.5 });
    else {
      let b = null,
        bd = 1e9;
      for (const p of q.paths)
        for (let i = 0; i < p.pts.length - 1; i++)
          for (let k = 0; k <= 8; k++) {
            const t = k / 8,
              x = p.pts[i][0] + (p.pts[i + 1][0] - p.pts[i][0]) * t,
              z = p.pts[i][1] + (p.pts[i + 1][1] - p.pts[i][1]) * t,
              d = hyp(x - bx, z - bz);
            if (d < bd) {
              bd = d;
              b = [x, z];
            }
          }
      q.paths.push({
        pts: bd > 9 ? [[ax, az], [bx, bz], [(bx + b[0]) / 2 + (bz - b[1]) * 0.12, (bz + b[1]) / 2 - (bx - b[0]) * 0.12], b] : [[ax, az], [bx, bz], b],
        w: 1.5,
      });
    }
    const sad = Y.p(-6.6, 16.2),
      sdk = Y.p(4.4, 13.2),
      gns = Y.p(7.9, 14.6);
    q.cami = { x: cx, z: cz, ry: CAMI_RY, h, Y, ad: K.ad, oda: camiId(id), sad, sdk, gns, kapi: [cx, cz, CAMI_RY, 0, sel ? 8.72 : 8.12] };
    q.alan = (x, z, m = 0) => {
      const [u, v] = Y.t(x, z);
      return Math.abs(u) < 10.8 + m && v > -9.6 - m && v < 20 + m;
    };
    const b0 = q.build;
    q.build = W => {
      const ar = W.arena;
      if (!ar) {
        kurCami(W, id);
        W.alan = q.alan;
      }
      b0.call(q, W);
      W.alan = null;
    };
  }
}
function kurCami(W, id) {
  const q = W.Z.cami,
    K = CAMILER[id],
    Y = q.Y,
    sel = K.u === 'selcuk',
    ah = K.u === 'ahsap',
    h = q.h,
    R = CAMI_RY,
    at = (g, u, v, o = {}) => {
      const [x, z] = Y.p(u, v);
      W.put(g, x, z, { ...o, y: o.y ?? h, ry: R + (o.ry || 0) });
    },
    col = (u, v, r) => {
      const [x, z] = Y.p(u, v);
      W.collide(x, z, r);
    };
  const g = camiGeo(id);
  at(g, 0, 0, { box: [15.6, 15.6] });
  if (sel) at(P.basket(), 0, 7.6, { y: -40, box: [5.2, 2.2] });
  else at(P.basket(), 0, 7.5, { y: -40, box: [3.7, 1.2] });
  at(doseme(20, 8.6, K.u === 'ahsap' ? '#c4beb2' : undefined, K.u === 'ahsap' ? '#a7a196' : undefined), 0, 15.6);
  for (let i = 0; i <= 5; i++) {
    if (sel && (i === 2 || i === 3)) continue;
    col(sel ? [-6.9, -3.4, 0, 0, 3.4, 6.9][i] : ah ? -7 + i * 2.8 : -7.28 + i * 2.912, ah ? 10.8 : 10.9, 0.32);
  }
  const m = ah ? 1 : K.o.m;
  for (const [u, v] of [
    [-8.5, 6.4],
    [8.5, 6.4],
    [-8.5, -6.4],
    [8.5, -6.4],
  ].slice(0, m)) {
    const [x, z] = Y.p(u, v);
    W.collide(x, z, 1.35);
  }
  const [sx, sz] = q.sad;
  W.put(sadGeo(id), sx, sz, { y: h, ry: R });
  W.collide(sx, sz, 1.62);
  for (let i = 0; i < 8; i++) {
    const a = R + (i * PI) / 4 + PI / 8;
    W.collide(sx + S(a) * 2.6, sz + C(a) * 2.6, 0.2);
  }
  W.put(sadakaTasi(), q.sdk[0], q.sdk[1], { y: h, col: 0.36 });
  W.put(gunesSaati(), q.gns[0], q.gns[1], { y: h, ry: 0, col: 0.45 });
  for (const [u, v, r] of [
    [9.2, 17.6, -PI / 2],
    [6.2, 19.2, PI],
  ])
    at(bank(), u, v, { ry: r, col: 0.55 });
  for (const u of [-2.6, 2.6]) at(P.lampPost(), u, 19.6, { ry: u > 0 ? 0 : PI, col: 0.2 });
  const T = P.trees,
    ag =
      { magara: () => P.crystal('#6fe8ff', '#2a7fd0', 1, 0.6), doruk: i => T.cam(i % 3, 1), kale: () => T.servi(1), vadi: i => T.zeytin(i), orman: i => T.cam(i % 3) }[
        id
      ] || (i => T.servi(i % 3));
  for (const [i, [u, v]] of [
    [-10, 11.4],
    [10, 11.4],
    [-10.4, 20.4],
    [10.4, 20.4],
  ].entries())
    at(ag(i), u, v, { y: undefined, s: id === 'magara' ? 1.5 : 1, col: 0.45 });
  if (m >= 2) {
    const L = 17 - 2 * 1.15,
      ma = mahya(+L.toFixed(1)),
      y = h + (K.o.mH || 20.5) * (K.o.ser === 2 ? 0.5 : 0.66) + 0.35;
    at(ma, 0, 6.4, { y });
  }
  W.camiY = h;
}
