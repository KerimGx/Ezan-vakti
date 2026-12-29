// Eski tariften zengin model: göz yuvası, kabartma burun, yüzey ve tüy bilgisi. İskelet hiç değişmez, bütün hareketler olduğu gibi çalışır
import { v, hex, evalPart, shade, grad } from '../sdf.mjs';
import { defs as ESKI } from '../creatures.mjs';
import '../yarenler3.mjs';
import '../evrim/hepsi.mjs';
import { defs as OZEL } from './ottomon.mjs';
import { tur, yuzey, TUYLU, insanYuzey } from './tur2.mjs';
import { defs as INSAN } from '../people.mjs';
import { GOZ, cizim } from './gozler.mjs';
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
  if (m.meta.plan === 'human') return insan(m);
  const G = GOZ[m.name];
  if (G) gozKur(m, G);
  if (oz) {
    if (G && !lo) kasKur(m, G);
    return m;
  }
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
      const [gx, gy] = d.o.boy || [0.8, 1],
        oyuk = G && OYUK.has(G.t);
      if (oyuk) yumru(m, P, ad(d.bone), v.add(d.c, v.mul(d.n, d.h * 0.12)), d.n, [d.w * gx * 0.52, d.h * gy * 0.52, d.h * 0.22], c, { neg: 1, k: 0.012 * Q });
      else yumru(m, P, ad(d.bone), v.sub(d.c, v.mul(d.n, d.h * 0.1)), d.n, [d.w * gx * 0.62, d.h * gy * 0.56, d.h * 0.19], c, { k: 0.03 * Q, cs: 0.006 });
    }
  if (G) kasKur(m, G);
  void T;
  return m;
}
/** taşa oyulan göz yuvaları */
const OYUK = new Set(['tas', 'kaya', 'kor']);
/** göz çıkartmalarını türün gözüne göre yerleştirir; ağız ve yanak bakışa uyar */
const AGIZ = { sert: 'ciddi', ofkeli: 'somurt', kararli: 'ciddi', dik: 'ciddi', magrur: 'ciddi', kurnaz: 'sirit', yaramaz: 'sirit', uykulu: 'uyku', huzunlu: 'somurt' };
const YANAKLI = new Set(['tatli', 'neseli', 'saskin', 'uykulu', 'yaramaz', undefined]),
  YANAKSIZ = new Set(['balik', 'kopekbaligi', 'derin', 'kertenkele', 'yilan', 'ejder', 'kurbaga', 'petek', 'sinek', 'orumcek', 'mantis', 'golge', 'golgeyuvar', 'oyuk', 'fer', 'sis', 'tas', 'kaya', 'kor', 'kus', 'yirtici', 'simsek']);
function gozKur(m, G) {
  if (G.t === 'nazar' || G.t === 'yok') return;
  const T = G.tip.o,
    rx = T.rx / 80,
    ry = (T.ry + (T.rb ?? T.ry)) / 160,
    ek = [];
  for (const d of m.decals) {
    if (!/^eye[LRX]$/.test(d.kind)) continue;
    const s = d.kind === 'eyeR' ? -1 : 1,
      B = d.o.bas,
      yer = (x, y, h) => {
        const z = Math.sqrt(Math.max(0.05, 1 - x * x - y * y)),
          n = v.norm([x / B.r[0], y / B.r[1], z / B.r[2]]);
        return { c: [B.p[0] + x * B.r[0], B.p[1] + y * B.r[1], B.p[2] + z * B.r[2]], n: v.norm([n[0] * (G.yaw ?? B.yaw), n[1] * 0.6, n[2]]), w: h, h };
      };
    const h = d.h * (d.kind === 'eyeX' ? 1.1 : G.b ?? 1);
    if (B && (G.x || G.y !== undefined)) Object.assign(d, yer(s * (G.x || B.x), G.y ?? B.y, h));
    d.w = d.h = h;
    d.o.roll = (G.t === 'bebek' ? d.o.roll || 0 : (d.o.roll || 0) * 0.4) + (G.e || 0) * s;
    d.o.boy = [rx, ry];
    if (B && G.n)
      for (const [x, y, q] of [[0.17, 0.44, 0.46], [0.66, 0.34, 0.4], [0.42, 0.62, 0.32]].slice(0, G.n / 2 + 0.5)) ek.push({ ...d, ...yer(s * x, y, h * q), o: { ...d.o, bas: null, ekgoz: 1 } });
    else if (G.n)
      for (const [x, y, q] of [[-0.12, 0.74, 0.46], [0.62, 0.56, 0.4]].slice(0, G.n / 2)) ek.push({ ...d, c: v.add(d.c, [s * x * h, y * h, -0.2 * h]), n: v.norm([d.n[0] + s * x * 0.5, d.n[1] + 0.5, d.n[2]]), w: h * q, h: h * q, o: { ...d.o, ekgoz: 1 } });
  }
  m.decals.push(...ek);
  m.meta.goz = cizim(G);
  delete m.meta.eye;
  delete m.meta.iris;
  delete m.meta.iris2;
  if (!m.meta.mouth && AGIZ[G.bak]) m.meta.mouth = AGIZ[G.bak];
  if (!YANAKLI.has(G.bak) || YANAKSIZ.has(G.t)) m.decals = m.decals.filter(d => d.kind !== 'cheek');
}
/** kaş kemiği: gözün üstünde, bakışın eğimini izleyen gerçek kabartma */
function kasKur(m, G) {
  if (!G.kas) return;
  const Q = m.olcek,
    [ui, uo] = { sert: [0.36, 0.06], ofkeli: [0.5, 0.04], kurnaz: [0.3, 0.16], magrur: [0.36, 0.26], asil: [0.22, 0.12], dik: [0.3, 0.26], kararli: [0.26, 0.05] }[G.bak] || [0.1, 0.1];
  for (const d of m.decals.filter(d => /^eye[LR]$/.test(d.kind) && !d.o.ekgoz)) {
    const P = enYakin(m, d.c);
    if (!P) continue;
    const [R, U] = cerceve(d.n),
      s = d.kind === 'eyeR' ? -1 : 1,
      [gx, gy] = d.o.boy || [0.8, 0.9],
      tek = m.decals.filter(e => /^eye[LR]$/.test(e.kind) && !e.o.ekgoz).length < 2,
      yer = (x, y) => {
        let p = v.add(d.c, v.add(v.mul(R, x * d.w * 0.5), v.mul(U, y * d.h * 0.5)));
        for (let i = 0; i < 3; i++) p = v.sub(p, v.mul(grad((...q) => evalPart(P, ...q), ...p), evalPart(P, ...p)));
        return p;
      },
      r = d.h * (0.075 + 0.055 * G.kas),
      ic = gy * (1 - 1.7 * ui) + 0.2,
      dis = gy * (1 - 1.7 * uo) + 0.2,
      a = yer(-s * gx * 1.02, tek ? Math.max(ic, dis) : ic),
      o = yer(0, Math.max((ic + dis) / 2 + 0.1, 0.3)),
      b = yer(s * gx * 1.12, tek ? Math.max(ic, dis) : dis - 0.12),
      c = shade(m, P, o, d.n, true).col,
      k = m.cur;
    m.cur = P;
    m.cap(m.bones[d.bone].name, a, o, r * 1.05, r, c, { k: 0.016 * Q, cs: 0.006 }).cap(m.bones[d.bone].name, o, b, r, r * 0.6, c, { k: 0.016 * Q, cs: 0.006 });
    m.cur = k;
  }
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
