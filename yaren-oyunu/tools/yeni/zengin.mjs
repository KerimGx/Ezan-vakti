// Eski tariften zengin model: göz yuvası, kabartma burun, yüzey ve tüy bilgisi. İskelet hiç değişmez, bütün hareketler olduğu gibi çalışır
import { v, hex, evalPart, shade, grad } from '../sdf.mjs';
import { defs as ESKI } from '../creatures.mjs';
import '../yarenler2.mjs';
import { defs as OZEL } from './ottomon.mjs';
import { tur, yuzey, TUYLU, insanYuzey } from './tur2.mjs';
import { defs as INSAN } from '../people.mjs';
import '../people2.mjs';
export const defs = { ...ESKI, ...INSAN, ...OZEL };
export { INSAN };
const cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
  ss = (a, b, x) => {
    const t = cl((x - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
/** modelin boyu: desen sıklığı ve tüy boyu buna göre ölçeklenir */
function olcek(m) {
  let y = 0.2,
    x = 0;
  for (const p of m.parts)
    for (const q of p.prims)
      if (!q.neg && /^(body|govde2|kaya|bulut)$/.test(p.name)) {
        y = Math.max(y, q.c[1] + q.br * 0.8);
        x = Math.max(x, Math.hypot(q.c[0], q.c[2]) + q.br * 0.7);
      }
  return cl(Math.max(y * 0.98, x * 1.3), 0.7, 2.3);
}
/** çıkartmanın oturduğu parça */
const enYakin = (m, c) => m.parts.filter(p => p.prims.length && !p.o.noDecal).reduce((a, p) => {
  const d = Math.abs(evalPart(p, ...c));
  return !a || d < a[0] ? [d, p] : a;
}, null)?.[1];
const cerceve = n => {
  const R = v.norm(v.cross([0, 1, 0], n));
  return [R, v.cross(n, R), n];
};
/** yönlü elipsoit */
function yumru(m, part, bone, c, n, r, col, o) {
  const [R, U, N] = cerceve(v.norm(n)),
    k = m.cur,
    mn = Math.min(...r);
  m.cur = part;
  m._add(bone, (x, y, z) => {
    const d = [x - c[0], y - c[1], z - c[2]],
      a = v.dot(d, R) / r[0],
      b = v.dot(d, U) / r[1],
      e = v.dot(d, N) / r[2],
      k0 = Math.hypot(a, b, e);
    if (k0 < 1e-4) return -mn;
    return (k0 * (k0 - 1)) / Math.hypot(a / r[0], b / r[1], e / r[2]);
  }, c, Math.max(...r), col, o);
  m.cur = k;
}
export function zengin(m, lo = 0) {
  const T = tur(m.name),
    oz = !!m.doku;
  m.olcek = oz ? 1 : olcek(m);
  m.meta.yuz = 2;
  m.yz = oz ? p => m.doku[p] || 'duz' : p => yuzey(m.name, p);
  if (oz) return m;
  if (m.meta.plan === 'human') return insan(m);
  const Q = m.olcek,
    ad = i => m.bones[i].name;
  // kabartma burun: çıkartma yerine parlak küçük yumru
  const nb = m.decals.filter(d => d.kind === 'nose' && m.meta.noseK !== 'wide');
  if (nb.length) {
    m.decals = m.decals.filter(d => !nb.includes(d));
    for (const d of nb) {
      const c = m.meta.nose === 'cat' ? '#e0788c' : /^#/.test(m.meta.nose) ? m.meta.nose : '#3a2a30',
        P = enYakin(m, d.c);
      let p = d.c;
      if (P) for (let i = 0; i < 3; i++) p = v.sub(p, v.mul(grad((...q) => evalPart(P, ...q), ...p), evalPart(P, ...p)));
      if (lo) {
        m.paints.push({ d: (x, y, z) => Math.hypot(x - p[0], y - p[1], z - p[2]) - d.w * 0.42, col: hex(c), em: 0, gl: 0.8, soft: 0.01, part: P?.name ?? 'body' });
        continue;
      }
      let bp = m.parts.find(q => q.name === 'burunuc');
      if (!bp) {
        m.part('burunuc', { cell: 0.0085 * Q });
        bp = m.cur;
        bp.o.s = 'burun';
        bp.o.noDecal = 1;
        m.cur = m.parts[0];
      }
      yumru(m, bp, ad(d.bone), v.add(p, v.mul(d.n, d.h * 0.06)), d.n, [d.w * 0.45, d.h * 0.42, d.h * 0.36], c, { gl: 1, k: 0.004 });
      yumru(m, bp, ad(d.bone), v.add(p, v.add(v.mul(d.n, d.h * 0.02), [0, -d.h * 0.2, 0])), d.n, [d.w * 0.2, d.h * 0.32, d.h * 0.3], c, { gl: 1, k: 0.012 * Q });
    }
  }
  const rk = RENKLI[m.name];
  if (rk) for (const p of m.parts) for (const q of p.prims) for (const h in rk) if (!q.s && hex(h).every((x, i) => Math.abs(x - q.col[i]) < 0.004)) q.s = rk[h];
  if (lo) return m;
  // göz yuvası: gözün oturduğu yumuşak kabarıklık
  if (!['nazarcik', 'nazarhan', 'dolunaz', 'aynacik', 'yelkenik'].includes(m.name))
    for (const d of m.decals.filter(d => /^eye[LR]$/.test(d.kind))) {
      const P = enYakin(m, d.c);
      if (!P || Math.abs(evalPart(P, ...d.c)) > 0.03 * Q) continue;
      const c = shade(m, P, d.c, d.n, true).col;
      yumru(m, P, ad(d.bone), v.sub(d.c, v.mul(d.n, d.h * 0.1)), d.n, [d.w * 0.5, d.h * 0.5, d.h * 0.19], c, { k: 0.03 * Q, cs: 0.006 });
    }
  void T;
  return m;
}
/** rengine göre yüzey: davulun derisi, saatin kadranı ve yelkovanı */
const RENKLI = {
  davulcan: { '#fff0d8': 'davulderi' },
  davulbaz: { '#fff0d8': 'davulderi' },
  tefik: { '#fff0d8': 'davulderi' },
  saatbaba: { '#fffaf0': 'duz', '#3a2a28': 'duz', '#e8b64a': 'maden' },
};
/** insan: rengine ve parçasına göre ten, saç, kumaş, deri, maden */
function insan(m) {
  m.olcek = 1;
  m.yz = p => insanYuzey(p, m.baslik);
  const ayni = (a, h) => {
    const b = hex(h);
    return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 0.004;
  };
  for (const p of m.parts)
    for (const q of p.prims) {
      if (p.name !== 'head') q.cs = Math.min(q.cs, 0.0025); // giysi parçaları birbirine renk vermesin
      if (p.name === 'cloth' && !q.neg) q.k = Math.min(q.k, 0.014); // atkı ile yelek arasında kat izi
      if (q.s || q.neg) continue;
      for (const y in m.renk) if (m.renk[y].some(h => ayni(q.col, h))) q.s = y;
      if (q.em > 0.3) q.s = 'isik';
      else if (q.gl >= 0.6) q.s = q.col[0] > 0.5 && q.col[0] > q.col[2] * 1.25 && q.col[1] < q.col[0] * 0.95 ? 'maden' : 'duz';
    }
  return m;
}
const KAT = 0.036;
/** köşedeki tüy boyu (m) */
export function BOY(m, b) {
  const bone = m.bones[b.bs[0][0]].name;
  if (m.kurk) return m.kurk(b.p, b.n, b.part, bone, b.col);
  if (m.meta.plan === 'human') return b.yu === 'sac' && b.part === 'beard' ? 0.009 : b.yu === 'orgu' ? 0.004 : 0;
  const t = TUYLU[b.yu];
  if (!t || b.em > 0.3) return 0;
  const T = tur(m.name),
    Q = m.olcek,
    y = b.p[1] / Q;
  let k = (T.boy || 0.35) * t * KAT * Q;
  if (b.uv) return Math.min(0.03, k * 0.55); // yaprak biçimli yele, sakal
  if (/^ear/.test(bone)) k *= b.n[2] > 0.35 ? 0.18 : 0.5;
  else if (/^head/.test(bone)) k *= 0.72 + 0.5 * ss(0.35, 0.9, Math.abs(b.n[0])) * ss(0.35, -0.5, b.n[1]);
  else if (/^(leg|arm)/.test(bone)) k *= 0.6;
  else if (/^tail/.test(bone)) k *= 1.45;
  else if (/^(chest|neck)/.test(bone)) k *= 1 + 0.4 * ss(0.2, 0.8, b.n[2]);
  if (/^(leg|hips|arm)/.test(bone) && m.meta.plan !== 'float') k *= 0.12 + 0.88 * ss(0.045, 0.15, y);
  if (b.part === 'fluff') k *= 0.6;
  if (b.glp > 0.4) k *= 0.1;
  return Math.min(0.05, k);
}
