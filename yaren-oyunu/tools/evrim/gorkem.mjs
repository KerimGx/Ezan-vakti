// Son hâllerin ortak parçaları: yele, pelerin, zırh, tül yüzgeç, hale, kule, kavuk, asa... Hepsi tur.mjs kurucularının üstüne takılır.
import * as A from '../tur.mjs';
import { ANA } from '../anatomi.mjs';
import { BALIK } from '../deniz.mjs';
import { DURUS_KUS } from '../kanatli.mjs';
export * from '../tur.mjs';
const { S, C, PI, T2, v, hex, P, Rr, sub, petal, spike, mir, seed, wing } = A;
export const add = v.add,
  mul = v.mul,
  lerp = v.lerp,
  mix = (a, b, t) => a + (b - a) * t,
  cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** yeni adları gövde çizelgelerine yaz */
export const ana = o => Object.assign(ANA, o);
export const baliktip = o => Object.assign(BALIK, o);
export const kusdur = o => Object.assign(DURUS_KUS, o);

// ================= KUMAŞ, YÜZGEÇ =================
/** dalgalı tül: p'den d yönüne uzayan geniş yüzgeç/kurdele. y: yan yön, dal: dalga, ac: uçta açılma, isin: ışın çizgisi */
export function tul(m, bone, p, d, L, w, c, c2, o = {}) {
  const u0 = v.norm(d);
  let y = v.norm(o.y || v.cross(Math.abs(u0[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], u0));
  y = v.norm(v.sub(y, mul(u0, v.dot(y, u0))));
  const n = v.cross(u0, y),
    A1 = hex(c),
    B1 = hex(c2 || c),
    K = o.kenar && hex(o.kenar),
    is = o.isin || 0,
    faz = o.faz || 0;
  sub(m, o.part || 'yuzgec', o.cell || 0.018, () =>
    m.sheet(
      bone,
      o.nu || 9,
      o.nv || 13,
      (a, t) => {
        const k = a * 2 - 1,
          g = w * 0.5 * mix(o.w0 ?? 0.35, 1, S((Math.min(1, t * (o.sis || 1.15)) * PI) / 2)) * (o.siv ? 1 - t ** 3 * o.siv : 1),
          uz = L * t * (1 - (o.yay ?? 0.18) * k * k * t) * (1 + (o.dis || 0) * t * S(k * (o.nd || 9)));
        return add(add(add(p, mul(u0, uz)), mul(y, k * g)), mul(n, (o.dal ?? 0.08) * L * S(t * 4.4 + k * (o.kv ?? 1.3) + faz) * t + (o.kiv || 0) * L * t * t + (o.cuk || 0) * w * k * k));
      },
      (a, t) => {
        const k = Math.abs(a * 2 - 1);
        if (K && (t > 0.93 || k > 0.92)) return K;
        const q = v.lerp(A1, B1, cl(t * 1.15 - 0.1));
        return is && Math.abs(((a * is) % 1) - 0.5) < 0.12 ? v.lerp(q, [1, 1, 1], 0.4) : q;
      },
      { th: (a, t) => (o.th || 0.01) * Math.sqrt(cl((1 - Math.abs(a * 2 - 1)) * 5 + 0.05)) * (1 - 0.6 * t) + 0.0015, em: o.em, gl: o.gl },
    ),
  );
}
/** sırttan aşağı pelerin. y1 omuz, y0 etek; R omuzda ve etekte yarıçap; ac yarım açı */
export function pelerin(m, o) {
  const { y1, y0, R1, R0, c, ic, tr } = o,
    ac = o.ac ?? 1.35,
    z = o.z || 0,
    b1 = o.b1 || 'chest',
    b2 = o.b2 || 'hips',
    H1 = hex(c),
    H2 = hex(o.c2 || c),
    T = tr && hex(tr),
    I = ic && hex(ic);
  void I;
  sub(m, 'pelerin', o.cell || 0.02, () =>
    m.sheet(
      (a, t) => (t < 0.4 ? [[b1, 1]] : t > 0.75 ? [[b2, 1]] : [[b1, (0.75 - t) / 0.35], [b2, (t - 0.4) / 0.35 + 0.001]]),
      o.nu || 19,
      o.nv || 12,
      (a, t) => {
        const an = (a - 0.5) * 2 * ac,
          r = mix(R1, R0, t ** (o.us ?? 0.8)) * (1 + (o.kiv ?? 0.07) * t * C(an * (o.n || 7)));
        return [S(an) * r * (o.ex || 1), mix(y1, y0, t) + (o.uc || 0) * t * C(an * 3) + (o.yaka ?? 0.05) * (1 - t) * Math.abs(S(an)), z - C(an) * r * (o.ez || 1) - (o.sav || 0) * t * t];
      },
      (a, t) => {
        if (T && (t > 0.92 || a < 0.045 || a > 0.955)) return T;
        if (o.desen) {
          const q = o.desen(a, t);
          if (q) return q;
        }
        return v.lerp(H1, H2, t);
      },
      { th: () => o.th || 0.011, em: o.em, gl: o.gl },
    ),
  );
}
/** dört ayaklının sırtına atılan örtü: iki yandan sarkar. k: dort() dönüşü */
export function ortu(m, k, o) {
  const r = k.r * (o.kal || 1.07),
    ac = o.ac ?? 1.75,
    z1 = o.z1 ?? k.L * 0.55,
    z0 = o.z0 ?? -k.L * 0.95,
    y = k.y;
  sub(m, o.part || 'heybe', o.cell || 0.019, () => {
    m.sheet(
      (a, t) => (t < 0.35 ? [['chest', 1]] : t > 0.65 ? [['hips', 1]] : [['chest', (0.65 - t) / 0.3], ['hips', (t - 0.35) / 0.3 + 0.001]]),
      21,
      11,
      (a, t) => {
        const an = (a - 0.5) * 2 * ac,
          asagi = Math.max(0, Math.abs(an) - 1.35) * r;
        return [S(cl(an, -1.45, 1.45)) * r * (1.02 + asagi * 0.3), y + C(cl(an, -1.45, 1.45)) * r - asagi * 1.1, mix(z1, z0, t)];
      },
      (a, t) => o.desen(a, t),
      { th: () => 0.013 },
    );
    if (o.sacak)
      mir(s => {
        for (let i = 0; i < 6; i++) {
          const zz = mix(z1, z0, (i + 0.5) / 6),
            an = 1.45,
            asagi = (ac - 1.35) * r,
            p = [s * S(an) * r * (1.02 + asagi * 0.3), y + C(an) * r - asagi * 1.1, zz];
          m.cap(i < 3 ? 'chest' : 'hips', p, add(p, [0, -0.05 * k.q, 0]), 0.012 * k.q, 0.018 * k.q, i % 2 ? o.sacak : o.sacak2 || o.sacak, { k: 0.004 });
        }
      });
  });
}
/** kilim deseni (a,t) → renk; R: [zemin, elmas, orta, kenar] */
export const dokuma =
  (R, fa = 4, ft = 3) =>
  (a, t) => {
    if (a < 0.06 || a > 0.94 || t < 0.07 || t > 0.93) return R[3] || R[1];
    const x = Math.abs(((a * fa) % 1) - 0.5) * 2,
      y = Math.abs(((t * ft) % 1) - 0.5) * 2,
      d = x + y;
    return d < 0.4 ? R[2] : d < 0.72 ? R[1] : d > 1.75 ? R[2] : R[0];
  };

// ================= YELE, TAÇ, HALE =================
/** boynu saran yele: sıra sıra yaprak biçimli tutamlar. p merkez, r yarıçap, eg halkanın eğimi (derece) */
export function yele(m, bone, p, r, L, c, c2, o = {}) {
  const n = o.n || 12,
    sira = o.sira || 2,
    e = ((o.eg ?? 35) * PI) / 180;
  sub(m, o.part || 'yele', o.cell || 0.022, () => {
    for (let j = 0; j < sira; j++)
      for (let i = 0; i < n; i++) {
        const a = ((i + (j % 2) * 0.5) / n) * T2,
          x = S(a),
          y = C(a);
        if (o.bos && y < -1 + o.bos) continue;
        const Rj = r * (1 - j * 0.08),
          d0 = [x, y * C(e), y * S(e)],
          q = add(p, add([0, 0, 0], [x * Rj, y * C(e) * Rj - j * (o.adimy ?? 0.0), y * S(e) * Rj * 0.6 - j * (o.adim ?? 0.06)])),
          l = L * (1 - j * 0.1) * (0.9 + 0.2 * S(i * 2.7)) * (1 + (o.ust || 0) * Math.max(0, y)) * (1 + (o.alt || 0) * Math.max(0, -y));
        petal(m, bone, q, [d0[0] * (o.yat ?? 0.9), d0[1] * (o.yat ?? 0.9) - (o.sark ?? 0.25), d0[2] - (o.geri ?? 0.55)], l, o.w || L * 0.42, 0.3, j % 2 && o.c3 ? o.c3 : c, { up: [x * 0.3, 0.4, 1], cf: t => (t > (o.tq ?? 0.6) ? c2 : j % 2 && o.c3 ? o.c3 : c), tip: o.tip ?? 1, k: 0.02, curve: o.curve ?? -0.12, em: o.em });
      }
  });
}
/** başın arkasında halka: ışın sayısı n */
export function hale(m, bone, p, R, c, o = {}) {
  sub(m, 'hale', o.cell || 0.015, () => {
    const em = o.em ?? 0.8,
      n = o.n ?? 12;
    m.torus(bone, p, R, o.r || R * 0.07, c, { rot: [90 + (o.eg || 0), 0, 0], gl: 0.8, em });
    if (o.ic) m.torus(bone, p, R * 0.8, R * 0.035, o.ic, { rot: [90 + (o.eg || 0), 0, 0], gl: 0.8, em });
    for (let i = 0; i < n; i++) {
      const a = (i / n) * T2,
        d = [S(a), C(a), 0],
        l = R * (o.L || 0.42) * (i % 2 ? 0.62 : 1);
      if (o.ust && C(a) < -0.2) continue;
      m.cap(bone, add(p, mul(d, R * 1.02)), add(p, mul(d, R * 1.02 + l)), R * (o.w || 0.085), 0.004, i % 2 ? o.c2 || c : c, { gl: 0.8, em, k: 0.004 });
      if (o.tas && !(i % 2)) m.ball(bone, add(p, mul(d, R * 1.04 + l)), R * 0.075, o.tas, { gl: 1, em: 0.5, k: 0 });
    }
  });
}
/** alev tepelik / alev yele: noktalar boyunca */
export function alevler(m, bone, L, c, c2, o = {}) {
  sub(m, o.part || 'alevuc', o.cell || 0.018, () => {
    L.forEach(([p, d, l, w], i) => {
      spike(m, Array.isArray(bone) ? bone[i % bone.length] : bone, p, d, l, w, c, { em: o.em ?? 1 });
      const s = i % 2 ? 1 : -1;
      spike(m, Array.isArray(bone) ? bone[i % bone.length] : bone, add(p, [s * w * 0.6, 0, 0]), add(d, [s * 0.45, 0, 0]), l * 0.62, w * 0.7, c2 || c, { em: o.em ?? 1 });
    });
  });
}
/** kavuk: iri sarık, taş ve sorguç */
export function kavuk(m, h, c, c2, o = {}) {
  const R = Rr(h) * (o.k || 1),
    p = P(h, 0, o.y ?? 0.72, o.z ?? -0.08);
  sub(m, 'kavuk', 0.018, () => {
    if (o.fes) m.ball(h.b, add(p, [0, 0.52 * R, -0.05 * R]), [0.5 * R, 0.42 * R, 0.5 * R], o.fes, { k: 0.02 });
    const n = 3;
    for (let j = 0; j < n; j++) m.torus(h.b, add(p, [0, (0.12 + j * 0.2) * R, (-0.03 - j * 0.01) * R]), (0.72 - j * 0.1 + (j === 1 ? 0.06 : 0)) * R, 0.235 * R, j % 2 ? o.c3 || c : c, { rot: [j % 2 ? 9 : -9, 0, j % 2 ? 7 : -7], k: 0.02, cs: 0.004 });
    m.ball(h.b, add(p, [0, 0.2 * R, -0.03 * R]), [0.66 * R, 0.42 * R, 0.66 * R], c, { k: 0.02 });
  });
  if (c2)
    sub(m, 'tac', 0.013, () => {
      const g = add(p, [0, 0.3 * R, 0.86 * R]);
      m.ball(h.b, g, [0.17 * R, 0.2 * R, 0.09 * R], '#f6c945', { gl: 0.9, k: 0.004 }).ball(h.b, add(g, [0, 0, 0.06 * R]), [0.1 * R, 0.13 * R, 0.07 * R], c2, { gl: 1, em: 0.25, k: 0 });
      if (o.tuy !== 0) for (let i = -1; i < 2; i++) petal(m, h.b, add(g, [i * 0.05 * R, 0.1 * R, -0.03 * R]), [i * 0.35, 1, -0.25], (0.95 - Math.abs(i) * 0.25) * R, 0.24 * R, 0.25, o.tuy || '#ffffff', { cf: t => (t > 0.7 ? c2 : o.tuy || '#ffffff'), curve: -0.25, k: 0.005 });
    });
}
/** miğfer: yarım küre, burunluk, tepe */
export function migfer(m, h, c, tr, o = {}) {
  const [a, b, d] = h.r;
  sub(m, 'zirh', 0.016, () => {
    m.ball(h.b, add(h.p, [0, b * 0.36, -d * 0.08]), [a * 1.06, b * 0.78, d * 1.02], c, { gl: 0.8, k: 0.006 });
    m.torus(h.b, add(h.p, [0, b * 0.3, -d * 0.06]), (a + d) * 0.52, b * 0.075, tr, { gl: 0.9, rot: [o.eg ?? 8, 0, 0] });
    m.cap(h.b, add(h.p, [0, b * 1.08, -d * 0.1]), add(h.p, [0, b * (1.5 + (o.H || 0)), -d * 0.16]), a * 0.17, 0.006, tr, { gl: 0.9, k: 0.02 });
    if (o.burun !== 0) m.cap(h.b, P(h, 0, 0.5, 0.92), P(h, 0, 0.02, 1.08), a * 0.09, a * 0.06, tr, { gl: 0.9, k: 0.004 });
    if (o.tas) m.ball(h.b, P(h, 0, 0.52, 0.98), a * 0.13, o.tas, { gl: 1, em: 0.3, k: 0 });
  });
}

// ================= ZIRH, SÜS =================
/** yuvarlak levha: kabara, yaldız kenar, ortada taş */
export function levha(m, bone, p, n, R, c, tr, o = {}) {
  const N = v.norm(n);
  let X = v.cross([0, 1, 0], N);
  if (v.len(X) < 0.1) X = [1, 0, 0];
  X = v.norm(X);
  const Y = v.cross(N, X);
  sub(m, o.part || 'zirh', o.cell || 0.015, () => {
    m.cap(bone, p, add(p, mul(N, R * 0.18)), R, R * 0.82, c, { gl: 0.7, k: 0.004, flat: [N, 0.32] });
    if (tr)
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * T2,
          b = ((i + 1) / 16) * T2,
          q = t => add(add(p, mul(N, R * 0.1)), add(mul(X, C(t) * R * 0.94), mul(Y, S(t) * R * 0.94)));
        m.cap(bone, q(a), q(b), R * 0.1, R * 0.1, tr, { gl: 0.9, k: 0.004 });
      }
    if (o.tas) m.ball(bone, add(p, mul(N, R * 0.3)), R * (o.tk || 0.3), o.tas, { gl: 1, em: o.tem ?? 0.3, k: 0 });
  });
}
/** iki omuza kat kat zırh. k: ayakta() dönüşü */
export function omuzluk(m, k, c, tr, o = {}) {
  mir((s, n) => {
    for (let j = 0; j < (o.kat || 2); j++) {
      const p = [s * (k.r * 1.02 + j * 0.035 * k.q), k.y + k.bh * 0.86 - j * 0.05 * k.q, 0];
      sub(m, 'zirh', 0.016, () => {
        m.ball('arm' + n, p, [(0.115 - j * 0.012) * k.q, 0.07 * k.q, (0.12 - j * 0.01) * k.q].map(x => x * (o.k || 1)), c, { gl: 0.7, k: 0.006, rot: [0, 0, -s * 28] });
        m.torus('arm' + n, add(p, [s * 0.012 * k.q, -0.02 * k.q, 0]), 0.1 * k.q * (o.k || 1), 0.014 * k.q, tr, { gl: 0.9, rot: [0, 0, -s * 28] });
      });
    }
    if (o.dik) sub(m, 'zirh', 0.016, () => { for (let i = 0; i < o.dik; i++) spike(m, 'arm' + n, [s * (k.r * 1.02 + (i - 0.5) * 0.05 * k.q), k.y + k.bh * 0.92, (i - (o.dik - 1) / 2) * 0.05 * k.q], [s * (0.5 + i * 0.3), 1, 0], 0.13 * k.q, 0.026 * k.q, o.dc || tr, { gl: 0.6 }); });
  });
}
/** gerdanlık: halka + sallanan taş */
export function kolye(m, bone, p, R, c, tas, o = {}) {
  sub(m, 'tac', 0.014, () => {
    m.torus(bone, p, R, o.r || R * 0.09, c, { gl: 0.9, rot: [o.eg ?? 18, 0, 0], sy: o.sy });
    if (tas) {
      const g = add(p, [0, -S(((o.eg ?? 18) * PI) / 180) * R - R * 0.18, R * 0.98]);
      m.ball(bone, g, [R * 0.26, R * 0.3, R * 0.12], c, { gl: 0.9, k: 0.004 }).ball(bone, add(g, [0, 0, R * 0.09]), [R * 0.16, R * 0.2, R * 0.1], tas, { gl: 1, em: o.em ?? 0.35, k: 0 });
    }
    for (let i = 0; i < (o.boncuk || 0); i++) {
      const a = (i / o.boncuk) * T2;
      m.ball(bone, add(p, [S(a) * R, -C(a) * R * S(((o.eg ?? 18) * PI) / 180), C(a) * R]), R * 0.15, i % 2 ? o.b2 || c : o.b1 || c, { gl: 0.8, k: 0.002 });
    }
  });
}
/** havada süzülen ışıltılar */
export const isilti = (m, bone, L, c, o = {}) => sub(m, 'isilti', 0.013, () => L.forEach(([p, r], i) => (o.yildiz ? A.yildiz(m, bone, p, r, i % 2 && o.c2 ? o.c2 : c, { n: o.n || 4, em: 1 }) : m.ball(bone, p, r, i % 2 && o.c2 ? o.c2 : c, { em: 1, gl: 1, k: 0 }))));
/** elde uzun asa; tepe(p) ucunu çizer */
export function asa(m, bone, p, H, c, tepe, o = {}) {
  const a = [p[0], o.alt ?? 0.02, p[2]],
    b = [p[0] + (o.eg || 0), H, p[2]];
  sub(m, 'asa', 0.016, () => {
    m.cap(bone, a, b, o.r || 0.02, o.r || 0.02, c, { k: 0.004, gl: o.gl });
    for (const t of o.bog || []) m.torus(bone, lerp(a, b, t), (o.r || 0.02) * 1.25, (o.r || 0.02) * 0.6, o.bc || '#f0c45a', { gl: 0.9 });
  });
  tepe?.(b);
}
/** pala: kabzadan uca kavis */
export function pala(m, bone, p, d, L, c = '#dfe8f2', kab = '#c9902e', o = {}) {
  const u = v.norm(d),
    y = v.norm(o.y || v.cross(u, [1, 0, 0]));
  sub(m, 'zirh', 0.013, () => {
    const q = t => add(add(p, mul(u, L * t)), mul(y, (o.kv ?? 0.2) * L * t * t));
    for (let i = 0; i < 6; i++) m.cap(bone, q(i / 6), q((i + 1) / 6), L * mix(0.06, 0.075, S((i / 6) * PI)) * (i > 4 ? 0.8 : 1), i === 5 ? 0.005 : L * 0.07, c, { gl: 0.9, flat: [v.cross(u, y), 0.28], k: 0.004 });
    m.cap(bone, add(p, mul(y, -0.09 * L)), add(p, mul(y, 0.09 * L)), L * 0.035, L * 0.035, kab, { gl: 0.9, k: 0.004 }).cap(bone, p, add(p, mul(u, -0.2 * L)), L * 0.034, L * 0.04, o.sap || '#5a3a2e', { k: 0.004 }).ball(bone, add(p, mul(u, -0.22 * L)), L * 0.05, kab, { gl: 0.9, k: 0 });
  });
}
/** sakal: yelpaze gibi sarkan tutamlar */
export function sakal(m, h, c, o = {}) {
  const R = Rr(h),
    n = o.n || 7,
    p = o.p || P(h, 0, o.y ?? -0.62, o.z ?? 0.72);
  sub(m, 'sakal', 0.018, () => {
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < n - j * 2; i++) {
        const k = n - j * 2 > 1 ? (i / (n - 1 - j * 2)) * 2 - 1 : 0;
        petal(m, h.b, add(p, [k * R * (o.g || 0.52), Math.abs(k) * 0.2 * R, j * 0.06 * R - Math.abs(k) * 0.24 * R]), [k * 0.35, -1, 0.12], (o.L || 0.9) * R * (1 - Math.abs(k) * 0.4) * (1 - j * 0.24), 0.32 * R, 0.4, c, { up: [0, 0.2, 1], curve: 0.12, tip: 1, k: 0.02, cf: o.c2 ? t => (t > 0.65 ? o.c2 : c) : null });
      }
  });
}
/** kıvrık bıyık */
export function biyik(m, h, c, o = {}) {
  const R = Rr(h),
    a = o.p || P(h, 0, o.y ?? -0.22, o.z ?? 1.0),
    k = o.k || 1;
  sub(m, 'biyik', 0.013, () => mir(s => m.chain(h.b, [add(a, [s * 0.05 * R, 0, 0]), add(a, [s * 0.3 * R * k, -0.1 * R * k, -0.06 * R]), add(a, [s * 0.58 * R * k, -0.02 * R * k, -0.2 * R]), add(a, [s * 0.74 * R * k, 0.2 * R * k, -0.32 * R])], [0.075 * R * k, 0.1 * R * k, 0.06 * R * k, 0.008], c, { k: 0.015 })));
}

// ================= YAPI =================
/** küçük kule: gövde, ışıklı pencereler, külah ya da kubbe, tepe topu */
export function kule(m, b, p, r, H, c, cat, o = {}) {
  sub(m, o.part || 'kule', o.cell || 0.017, () => {
    m.cap(b, p, add(p, [0, H, 0]), r, r * (o.dar || 0.92), c, { k: 0.004, cs: 0.004 });
    if (o.kusak) for (const t of [0.12, 0.97]) m.torus(b, add(p, [0, H * t, 0]), r * 1.0, r * 0.14, o.kusak, { k: 0.002, cs: 0.002 });
    const t = add(p, [0, H, 0]);
    if (o.kubbe) m.ball(b, t, [r * 1.05, r * 1.15, r * 1.05], cat, { gl: 0.6, k: 0.002, cs: 0.002 });
    else m.cap(b, add(t, [0, r * 0.1, 0]), add(t, [0, r * (o.kH || 2.2), 0]), r * 1.32, 0.005, cat, { k: 0.002, cs: 0.002 });
    m.ball(b, add(t, [0, r * (o.kubbe ? 1.35 : o.kH || 2.2), 0]), r * 0.2, o.top || '#f6c945', { gl: 0.9, k: 0.002 });
  });
  const n = o.pen ?? 3;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * T2 + (o.pa || 0);
    m.paint('ball', [add(p, [S(a) * r, H * (o.py || 0.62), C(a) * r]), [r * 0.34, r * 0.44, r * 0.34]], o.isik || '#ffd76a', { soft: 0.004, em: 1, part: o.part || 'kule' });
  }
}
/** küçük ağaç */
export function agac(m, b, p, H, R, c, o = {}) {
  sub(m, 'dal', 0.018, () => m.cap(b, p, add(p, [0, H, 0]), R * 0.24, R * 0.16, o.g || '#7a5230', { k: 0.01 }));
  sub(m, 'yaprak', 0.024, () => {
    const s = seed(o.s || 5);
    m.ball(b, add(p, [0, H + R * 0.5, 0]), [R, R * 0.8, R], c, { k: 0.02 });
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * T2 + s();
      m.ball(b, add(p, [S(a) * R * 0.75, H + R * (0.25 + s() * 0.6), C(a) * R * 0.75]), R * (0.42 + s() * 0.16), i % 2 && o.c2 ? o.c2 : c, { k: 0.012, cs: 0.006 });
    }
  });
}
/** ev: duvar, kırma çatı, pencere, kapı */
export function ev(m, b, p, s, c, cat, o = {}) {
  const [x, y, z] = s,
    r = o.rot || 0;
  sub(m, 'ev', 0.017, () => {
    m.box(b, add(p, [0, y, 0]), [x, y, z], 0.01, c, { k: 0.002, cs: 0.002, rot: [0, r, 0] });
    m.box(b, add(p, [0, y * 2 + y * 0.42, 0]), [x * 1.25, y * 0.5, z * 1.25], 0.01, cat, { k: 0.002, cs: 0.002, taper: -0.62, rot: [0, r, 0] });
    if (o.baca) m.cap(b, add(p, [x * 0.5, y * 2.4, 0]), add(p, [x * 0.5, y * 3.3, 0]), x * 0.16, x * 0.16, o.baca, { k: 0.002 });
  });
  const f = A.rotv([0, r, 0], [0, 0, z]),
    g = A.rotv([0, r, 0], [x * 0.45, 0, 0]);
  for (const k of [-1, 1]) m.paint('ball', [add(add(p, [0, y * 1.15, 0]), add(f, mul(g, k))), [x * 0.26, y * 0.34, x * 0.26]], o.isik || '#ffd76a', { soft: 0.003, em: 1, part: 'ev' });
}
/** açık tüylü kanatlar (dört ayaklıya da ayakta durana da) */
export const kanatlar = (m, p, L, c, c2, o = {}) => sub(m, 'kanat', o.cell || 0.022, () => mir((s, n) => wing(m, s, n, [s * p[0], p[1], p[2]], L, c, c2, { dir: [s * (o.dx ?? 0.85), o.dy ?? 0.6, o.dz ?? -0.35], N: o.N || 9, fw: o.fw || L * 0.2, fl: o.fl || 0.6, t: o.t || 1.2, tq: o.tq, par: o.par })));
/** yelpaze kuyruk: iri tüyler, uçta göz/taş */
export function tavus(m, bone, p, L, c, c2, o = {}) {
  const n = o.n || 9;
  sub(m, 'yelpaze', o.cell || 0.02, () => {
    for (let j = 0; j < (o.sira || 1); j++)
      for (let i = 0; i < n - j; i++) {
        const k = n - j > 1 ? (i / (n - j - 1)) * 2 - 1 : 0,
          a = k * (o.ac || 1.15),
          l = L * (1 - j * 0.24) * (1 - Math.abs(k) * (o.kis ?? 0.12)),
          d = v.norm([S(a), C(a) * (o.yuk ?? 0.9), -(o.geri ?? 0.55)]);
        petal(m, bone, add(p, [0, 0, j * 0.012]), d, l, (o.w || 0.16) * L * 1.2, 0.22, c, { up: [0, 0.35, 1], cf: t => (o.goz && t > 0.72 && t < 0.9 ? o.goz : t > (o.tq ?? 0.6) ? c2 : c), k: 0.012, tip: o.tip, em: o.em, curve: o.curve });
        if (o.tas) m.ball(bone, add(add(p, [0, 0, j * 0.012]), mul(d, l * 0.84)), L * 0.035, o.tas, { gl: 1, em: 0.6, k: 0 });
      }
  });
}
/** yıldırım: kırık çizgi */
export const yildirim = (m, bone, p, d, L, r, c, o = {}) => {
  const u = v.norm(d);
  let y = v.norm(v.cross(u, o.y || [0, 0, 1]));
  if (!(v.len(y) > 0.5)) y = [1, 0, 0];
  sub(m, 'simsek', 0.015, () => m.chain(bone, [p, add(add(p, mul(u, L * 0.3)), mul(y, L * 0.12)), add(add(p, mul(u, L * 0.42)), mul(y, -L * 0.1)), add(add(p, mul(u, L * 0.72)), mul(y, L * 0.1)), add(p, mul(u, L))], [r, r * 1.05, r * 0.95, r * 0.7, 0.004], c, { em: 1, k: 0 }));
};

// ================= ÖNCEKİ HÂLDEN BÜYÜTME =================
/** önceki hâlin tarifini bu modele çizer, sonra büyütür, boyar, parça çıkarır; dönen: bağlantı noktaları.
 *  o: {q ölçek, bas baş ölçeği, sil: [parça], renk: {'#eski': '#yeni'} ya da rgb=>rgb, y yükseltme, gozsuz} */
export function temel(m, id, o = {}) {
  const ad = m.name,
    q = o.q || 1.25,
    b = o.bas || 1,
    dy = o.y || 0;
  m.name = id;
  ESKITARIF[id](m);
  m.name = ad;
  if (o.sil) {
    m.parts = m.parts.filter(p => p.name === 'body' || !o.sil.includes(p.name));
    m.sheets = m.sheets.filter(s => !o.sil.includes(s.part));
    m.paints = m.paints.filter(p => !o.sil.includes(p.part));
  }
  const L = o.renk && typeof o.renk !== 'function' ? Object.entries(o.renk).map(([x, y]) => [hex(x), hex(y)]) : null,
    boya = !o.renk
      ? x => x
      : L
        ? x => {
            let e = null,
              f = 0.3;
            for (const z of L) {
              const d = Math.hypot(x[0] - z[0][0], x[1] - z[0][1], x[2] - z[0][2]);
              if (d < f) (f = d), (e = z);
            }
            return e ? [0, 1, 2].map(i => cl(x[i] + e[1][i] - e[0][i])) : x;
          }
        : o.renk,
    rk = x => {
      if (!x) return x;
      const a = typeof x === 'string' ? hex(x) : x;
      return [...boya(a.slice(0, 3)), ...a.slice(3)];
    },
    hb = m.bones.findIndex(x => x.name === 'head'),
    altta = i => {
      while (i > 0) {
        if (i === hb) return true;
        i = m.bones[i].parent;
      }
      return false;
    },
    hp = hb >= 0 ? [...m.bones[hb].pos] : [0, 0, 0],
    F = kb => {
      // ileri dönüşüm ve ters dönüşüm
      const h = b !== 1 && altta(kb),
        s = h ? q * b : q,
        t = h ? [hp[0] * q * (1 - b), hp[1] * q * (1 - b) + dy, hp[2] * q * (1 - b)] : [0, dy, 0];
      return { s, t, i: p => [p[0] * s + t[0], p[1] * s + t[1], p[2] * s + t[2]] };
    },
    sar = (p, kb) => {
      const f = F(kb),
        d = p.d,
        s = f.s,
        [a, e, c] = f.t;
      return Object.assign(p, { d: (x, y, z) => s * d((x - a) / s, (y - e) / s, (z - c) / s), c: f.i(p.c), br: p.br * s, k: p.k * s, cs: p.cs * s, col: rk(p.col), col2: rk(p.col2) });
    };
  for (const p of m.parts) {
    p.cell *= Math.max(1, q * 0.92);
    p.prims.forEach(x => sar(x, x.b));
  }
  m.paints = m.paints.map(p => {
    if (p.fn) {
      const f = p.fn;
      return { ...p, fn: (x, y, z, c, n) => { const r = f(x / q, (y - dy) / q, z / q, c, n); return r ? [...boya(r.slice(0, 3)), ...r.slice(3)] : r; } };
    }
    return p.d ? sar({ ...p }, b !== 1 && Math.abs(p.c[1] - hp[1]) < 0.4 && p.c[1] > hp[1] - 0.12 ? hb : 0) : p;
  });
  for (const s of m.sheets) {
    const P0 = s.P,
      c0 = s.col,
      t0 = s.o.th,
      f = F(typeof s.bone === 'string' ? m.bones.findIndex(x => x.name === s.bone) : 0);
    s.P = (u, w) => f.i(P0(u, w));
    s.col = (u, w) => rk(typeof c0 === 'function' ? c0(u, w) : c0);
    if (t0) s.o = { ...s.o, th: typeof t0 === 'function' ? (u, w) => t0(u, w) * f.s : t0 * f.s };
  }
  for (const d of m.decals) {
    const f = F(d.bone);
    d.c = f.i(d.c);
    d.w *= f.s;
    d.h *= f.s;
    if (d.o.bas) d.o = { ...d.o, bas: { ...d.o.bas, p: f.i(d.o.bas.p), r: d.o.bas.r.map(x => x * f.s), R: d.o.bas.R * f.s } };
  }
  m.bones.forEach((x, i) => (x.pos = F(i).i(x.pos)));
  m.cur = m.parts[0];
  return dugum(m, q);
}
export const ESKITARIF = {};
/** bitmiş modelden bağlantı noktaları: baş, göğüs, sırt, kuyruk */
export function dugum(m, q = 1) {
  const e = m.decals.find(d => d.o.bas)?.o.bas,
    kp = n => m.bones.find(b => b.name === n)?.pos,
    g = m.parts[0].prims.filter(p => !p.neg && /^(hips|chest)/.test(m.bones[p.b].name));
  let r = 0.1,
    ust = 0;
  for (const p of g) {
    r = Math.max(r, Math.abs(p.c[0]) + p.br * 0.8);
    ust = Math.max(ust, p.c[1] + p.br * 0.9);
  }
  const h = e ? { p: e.p, r: e.r, b: e.bone || 'head', R: e.R } : { p: kp('head'), r: [0.2 * q, 0.2 * q, 0.2 * q], b: 'head', R: 0.2 * q };
  return { h, q, r, ust, hips: kp('hips'), chest: kp('chest'), kuy: kp('tail1'), kp };
}
/** gövdenin yüzeyindeki nokta (dışarıdan bakınca) */
export const yuz3 = (m, p0, d, R = 1.2) => A.yuzeyde(m, p0, d, R);
/** minik balık: sürü, eşlikçi */
export function minik(m, bone, p, L, c, c2) {
  sub(m, 'minik', 0.013, () => {
    m.ball(bone, p, [L * 0.2, L * 0.24, L * 0.42], c, { gl: 0.5, k: 0.004 });
    m.cap(bone, add(p, [0, 0, -L * 0.36]), add(p, [0, L * 0.2, -L * 0.62]), L * 0.07, L * 0.05, c2, { k: 0.01 }).cap(bone, add(p, [0, 0, -L * 0.36]), add(p, [0, -L * 0.2, -L * 0.62]), L * 0.07, L * 0.05, c2, { k: 0.01 });
    mir(s => m.ball(bone, add(p, [s * L * 0.15, L * 0.06, L * 0.24]), L * 0.055, '#1c2430', { gl: 1, k: 0 }));
  });
}
/** balığın tül kuyruğu, sırt yelkeni ve yan yüzgeçleri; k: balik() dönüşü */
export function tulkuyruk(m, k, L, w, c, c2, o = {}) {
  const tp = [0, k.y + 0.01, k.z1 + 0.03];
  for (const s of o.uc3 ? [1, 0, -1] : [1, -1]) tul(m, 'tail2', tp, [0, s * (o.ac ?? 0.7), -1], L * (s ? 1 : 0.8) * (s < 0 ? (o.altk ?? 1) : 1), w, c, c2, { y: [0, 1, 0], dal: o.dal ?? 0.1, isin: o.isin ?? 4, faz: s + 1, siv: o.siv, dis: o.dis, nd: o.nd, em: o.em, kenar: o.kenar, w0: o.w0 ?? 0.2 });
}
export const tulsirt = (m, k, L, w, c, c2, o = {}) => tul(m, 'hips', [0, k.y + k.b * (o.yk ?? 0.8), k.c * (o.z ?? 0.05)], [0, 1, -(o.eg ?? 0.7)], L, w, c, c2, { y: [0, 0.5, 1], dal: 0.06, isin: 5, w0: 0.6, ...o });
export const tulyan = (m, k, L, w, c, c2, o = {}) => mir((s, n) => tul(m, 'wing' + n, [s * k.a * 0.88, k.y - k.b * (o.yk ?? 0.28), k.c * 0.14], [s * (o.dx ?? 0.9), o.dy ?? -0.25, -(o.dz ?? 0.7)], L, w, c, c2, { y: [0, 0.35, 1], dal: 0.08, isin: 4, faz: 0.6, w0: 0.3, ...o }));

/** bele sarılı kuşak (ayakta duranlar için), yanda sarkan uçlu */
export const kusakla = (m, k, c, tr, o = {}) => { const q = k.q, y = k.y + (o.y ?? 0.02) * q, R = k.r * (o.R || 0.98); sub(m, 'kusak', 0.017, () => { for (let i = 0; i < 3; i++) m.torus('hips', [0, y + (i - 1) * 0.026 * q, 0], R - Math.abs(i - 1) * 0.006 * q, 0.02 * q, i === 1 && o.c2 ? o.c2 : c, { k: 0.006 }); const p = [R * 0.72, y, R * 0.72]; for (const [d, L] of [[0.25, 0.2], [-0.2, 0.15]]) m.cap('hips', p, add(p, [(0.03 + d * 0.06) * q, -L * q, 0.02 * q]), 0.022 * q, 0.03 * q, c, { k: 0.004, flat: [[0.7, 0, 0.7], 0.35] }).ball('hips', add(p, [(0.03 + d * 0.06) * q, -(L + 0.01) * q, 0.02 * q]), 0.022 * q, tr, { k: 0 }); }); };

/** süslü kelebek kanatları: üst ve alt çift, damarlı, gözlü, kuyruklu. b kök, q boy; o: {c,c2,kenar,goz,goz2,uc,L,aci,z} */
export const pervaz = (m, b, q, o) => mir((s, n) => {
  const W = (bn, p, an, U, B, uc, faz) => {
    const a = (an * PI) / 180, X = [s * C(a) * U, S(a) * U, -U * (o.z ?? 0.3)], Y = [-S(a) * B * s * 1, C(a) * B, 0], ce = add(p, mul(X, 0.94));
    m.bone(bn, 'chest', p);
    A.disc(m, bn, ce, X, Y, (r, t) => {
      const x = C(t) * r, y = S(t) * r, d = Math.hypot(x - 0.42, y * 1.05);
      if (r > 0.93) return o.kenar;
      if (d < 0.13) return o.goz2 || o.kenar;
      if (d < 0.25) return o.goz;
      if (d < 0.3) return o.kenar;
      if (r > 0.76) return Math.abs(((t / T2) * 16 + faz) % 1) < 0.42 ? o.c2 : o.kenar;
      const da = Math.abs(S(Math.atan2(y, x + 1.02) * 9));
      return da < 0.16 ? o.damar || o.kenar : v.lerp(hex(o.c2), hex(o.c), cl(r * 1.25));
    }, { na: 57, nr: 13, th: 0.009, dome: 0.03 * q, em: o.em ?? 0.12, edge: t => 1 + uc * Math.max(0, C(t - 0.2 * s * 0)) ** 14 - 0.05 * Math.abs(S(t * 7)) });
  };
  const L = (o.L || 0.5) * q, p = [s * b[0], b[1], b[2]];
  sub(m, 'kanat', 0.02, () => { W('wing' + n, p, o.aci ?? 34, L * 0.72, L * 0.6, o.uc ?? 0.16, 0); W('lw' + n, add(p, [0, -0.06 * q, -0.02 * q]), o.aci2 ?? -40, L * 0.56, L * 0.44, o.uc2 ?? 0.75, 0.5); });
});
// ================= HAYALETLER =================
export const kemikler = (m, L) => L.forEach(([n, p, q]) => m.bone(n, p, q));
/** kıvrımlı örtü (hayalet eteği): L [[kemik, alt, üst] …], R(y) yarıçap */
export function sisetek(m, L, o) {
  const y1 = Math.max(...L.map(l => l[2])),
    y0 = Math.min(...L.map(l => l[1])),
    enb = Math.max(...[0, 0.25, 0.5, 0.75, 1].map(t => o.R(y0 + (y1 - y0) * t))) * 1.35;
  for (const [b, a, u] of L)
    m._add(
      b,
      (x, y, z) => {
        const t = cl((y1 - y) / (y1 - y0)),
          an = Math.atan2(x, z),
          k = (o.dal ?? 0.13) * t,
          R = o.R(y) * (1 + k * C(an * (o.n || 9) + S(y * 7) * 0.6 + (o.faz || 0)) + k * 0.4 * C(an * 5 + 1.7));
        return Math.max((Math.hypot(x, z) - R) * 0.72, a - y, y - u);
      },
      [0, (a + u) / 2, 0],
      Math.hypot(enb, (u - a) / 2),
      o.c,
      { k: o.k ?? 0.03, cs: 0.02, c2: o.c2, grad: o.c2 ? [[0, y1, 0], [0, y0, 0]] : undefined },
    );
}
const HAL = { mor: '#9f8cff', mavi: '#7fc8ff', buz: '#bfe8ff', yesil: '#8fffd0', pembe: '#ffb0f0', altin: '#ffe0a0' };
/** hayalet ışıltısı ve alttan dağılma */
export const hal = (m, c, g, y0, y1) => (m.meta.hal = [HAL[c] || c, g, +y0.toFixed(3), +y1.toFixed(3)]);
/** hayalet gövdesi: baş + örtü + kollar. → {h, el(s), R} */
export function sisgov(m, o) {
  const q = o.q,
    hy = o.hy * q,
    hr = (o.hr || 0.17) * q,
    y1 = (o.y1 || o.hy - 0.16) * q,
    R1 = (o.R1 || 0.16) * q,
    R0 = (o.R0 || 0.34) * q,
    h = { p: [0, hy, 0.02 * q], r: [hr, hr * (o.hoy || 0.98), hr * 0.97], b: 'head' };
  m.cur.cell = (o.cell || 0.024) * q;
  kemikler(m, [['hips', 'root', [0, y1 * 0.45, 0]], ['chest', 'hips', [0, y1 * 0.7, 0]], ['neck', 'chest', [0, y1 * 0.95, 0]], ['head', 'neck', [0, hy - hr * 0.7, 0.01]], ['tail1', 'hips', [0, y1 * 0.35, -0.02]], ['tail2', 'tail1', [0, y1 * 0.16, -0.05 * q]]]);
  m.ball('head', h.p, h.r, o.c, { k: 0.04, em: o.em });
  const R = y => R1 + (R0 - R1) * cl((y1 - y) / y1) ** (o.us || 1.15);
  sisetek(m, [['chest', y1 * 0.56, y1], ['tail1', y1 * 0.27, y1 * 0.6], ['tail2', 0.02 * q, y1 * 0.31]], { R, n: o.n || 9, dal: o.dal ?? 0.14, c: o.K || o.c, c2: o.K2, k: 0.04 });
  m.ball('chest', [0, y1 * 0.94, 0], [R1 * 1.18, R1 * 0.6, R1 * 0.95], o.K || o.c, { k: 0.05 });
  if (o.em) m.cur.prims.forEach(p => (p.em = Math.max(p.em || 0, o.em)));
  const e = o.el || [0.42, 0.06, 0.12],
    d = o.di || [0.3, -0.1, 0.05],
    kr = (o.kr || 0.05) * q,
    el = s => [s * e[0] * q, y1 + e[1] * q, e[2] * q];
  mir((s, n) => {
    const p = [s * R1 * 0.95, y1 - 0.05 * q, 0],
      D = [s * d[0] * q, y1 + d[1] * q, d[2] * q];
    m.bone('arm' + n, 'chest', p).bone('arm' + n + '2', 'arm' + n, D);
    m.cap('arm' + n, p, D, kr, kr, o.kc || o.K || o.c, { k: 0.04, em: o.em }).cap('arm' + n + '2', D, el(s), kr, kr * 0.95, o.kc || o.K || o.c, { k: 0.03, em: o.em });
    m.ball('arm' + n + '2', el(s), kr * 1.3, o.elc || o.c, { k: 0.02, em: o.em });
  });
  return { h, el, R, q, y1, r: R1, gov: { p: [0, y1 * 0.5, 0], r: [R0 * 0.8, y1 * 0.5, R0 * 0.8] } };
}
