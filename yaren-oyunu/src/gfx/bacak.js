// Bacaklar: modelin ayağını örgüden ölçer, basan ayağı yerde tutan ve diz açısını bulan düzlem çözücü
import { r, S, C, cl, ease, P2 } from './kemik.js';
/** ayak tabanlarını ve kanat yönünü örgüden bir kez ölçer (model başına bir kez) */
export function olcu(E) {
  if (E.olcu) return E.olcu;
  const o = (E.olcu = {}),
    L = E.h.bones,
    si = E.g.attributes.skinIndex.array,
    sw = E.g.attributes.skinWeight.array,
    P = E.g.attributes.position.array,
    n = E.g.attributes.position.count,
    ilgi = L.map((b, i) => {
      const ad = b[0];
      if (/^leg/.test(ad) && !(ad.length < 6 && L.some(q => q[0] === ad + '2'))) return (o[ad] = { alt: 9, z0: 9, z1: -9, ust: b[3] });
      if (/^wing[LR]2?$/.test(ad)) return (o[ad[4] === 'L' ? 'kanatL' : 'kanatR'] ??= { uz: 0, x: 0, y: 0, z: 0, k: L.find(q => q[0] === ad.slice(0, 5)) });
      return null;
    }),
    ana = k => (sw[k * 4 + 1] > sw[k * 4] ? si[k * 4 + 1] : si[k * 4]);
  for (let k = 0; k < n; k++) {
    const q = ilgi[ana(k)];
    if (!q) continue;
    const x = P[k * 3],
      y = P[k * 3 + 1],
      z = P[k * 3 + 2];
    if (q.k) {
      const dx = x - q.k[2],
        dy = y - q.k[3],
        dz = z - q.k[4],
        d = dx * dx + dy * dy + dz * dz;
      if (d > q.uz) Object.assign(q, { uz: d, x: dx, y: dy, z: dz });
    } else if (y < q.alt) q.alt = y;
  }
  for (let k = 0; k < n; k++) {
    const q = ilgi[ana(k)];
    if (!q || q.k || P[k * 3 + 1] > q.alt + 0.035) continue;
    const z = P[k * 3 + 2];
    if (z < q.z0) q.z0 = z;
    if (z > q.z1) q.z1 = z;
  }
  return o;
}
/** bacak tanımı: kalça, diz ve ayak ortası (dinlenme hâli) */
export function bacakKur(E, ad, faz = 0) {
  const L = E.h.bones,
    b = L.find(q => q[0] === ad),
    d = L.find(q => q[0] === ad + '2'),
    m = olcu(E)[ad + (d ? '2' : '')];
  if (!b || !m || m.alt > 8) return null;
  const ucu = d || b,
    yar = Math.max(0.02, (m.z1 - m.z0) / 2),
    A = Math.max(0.012, Math.min(yar * 0.55, (ucu[3] - m.alt) * 0.45, 0.06)),
    fy = m.alt + A,
    fz = (m.z0 + m.z1) / 2,
    o = { ad, ad2: ad + '2', tek: !d, yan: b[2] < 0 ? -1 : 1, x: b[2], hy: b[3], hz: b[4], A, B: Math.min(yar, A * 3), fy, fz, faz, boy: b[3] - fy, tw: 0, a: 0 };
  if (d) {
    const uy = d[3] - b[3],
      uz = d[4] - b[4],
      vy = fy - d[3],
      vz = fz - d[4];
    o.l1 = Math.hypot(uy, uz);
    o.l2 = Math.hypot(vy, vz);
    o.t1 = Math.atan2(uz, -uy);
    o.t2 = Math.atan2(vz, -vy);
    o.D = Math.hypot(uy + vy, uz + vz) * 0.9985;
  }
  return o;
}
/** ayak tabanı a kadar eğikken ayak ortasının yerden yüksekliği */
export const taban = (L, a) => {
  const c = L.A * C(a),
    s = L.B * S(a);
  return Math.sqrt(c * c + s * s);
};
/** (hy, hz) kalçasından (ty, tz) ayak ortasına. pit: üst kemiklerin toplam eğimi, w: etki, ex: yana açı, tw: burulma. Ayağın eğimini döndürür */
export function bacak(L, hy, hz, pit, ty, tz, w, ex = 0, tw = 0) {
  const dy = ty - hy,
    dz = tz - hz;
  if (L.tek) {
    const a = L.fz - L.hz !== 0 ? Math.atan2(L.fz - L.hz, L.hy - L.fy) - Math.atan2(dz, -dy) : -Math.atan2(dz, -dy);
    r(L.ad, (a - pit) * w, tw * w, ex * w);
    return (L.a = a);
  }
  const D = Math.max(Math.abs(L.l1 - L.l2) + 0.01, Math.min(L.D, Math.hypot(dy, dz))),
    q = Math.atan2(dz, -dy),
    ca = cl((L.l1 * L.l1 + D * D - L.l2 * L.l2) / (2 * L.l1 * D), -1, 1),
    th = q + Math.acos(ca),
    ky = L.l1 * C(th),
    kz = L.l1 * S(th),
    sh = Math.atan2(D * S(q) - kz, D * C(q) - ky),
    a1 = L.t1 - th,
    a = L.t2 - sh,
    c = C(a1),
    s = S(a1);
  // burulma ve yana açı üst kemikten önce uygulanmış gibi (küçük açı yaklaşımı)
  r(L.ad, (a1 - pit) * w, (tw * c + ex * s) * w, (ex * c - tw * s) * w);
  r(L.ad2, (a - a1) * w);
  return (L.a = a);
}
/** adım yolu. u: evre (0'da basar), du: yerde kalma payı, S0: yerdeki yol, vT: havadayken gövdenin aldığı yol. Y.z ayak ortası, Y.y yerden yükseklik */
export const Y = { z: 0, y: 0, yer: 0 };
export function yol(u, du, S0, vT, kal, gec) {
  if (u < du) {
    Y.z = S0 * (0.5 - u / du);
    Y.y = 0;
    Y.yer = 1;
    return Y;
  }
  const s = (u - du) / (1 - du),
    m = Math.min(vT, S0 * 0.9),
    s2 = s * s,
    s3 = s2 * s;
  Y.z = S0 * (-0.5 + 3 * s2 - 2 * s3) - m * (2 * s3 - 3 * s2 + s);
  Y.y = kal * S(Math.PI * Math.pow(s, gec));
  Y.yer = 0;
  return Y;
}
/** yerinde dönerken ayağın gövdeye göre burulması: basan ayak dünyada sabit kalır */
export const burul = (u, du, w, T) => {
  const h = w * du * T * 0.5;
  return u < du ? h * (1 - (2 * u) / du) : -h + 2 * h * ease((u - du) / (1 - du));
};
export { P2 };
