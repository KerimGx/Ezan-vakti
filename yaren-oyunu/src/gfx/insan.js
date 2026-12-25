// İnsan yürüyüşü: adım boyu hıza bağlı, basan ayak yerde sabit; kalça-omuz karşıtlığı, ağırlık aktarımı, koşuda havada kalma.
// Yaşlı, çocuk, iri, hanım ve cübbeli kişiler kendi yürüyüşünü taşır
import { r, mv, sc, oku, S, C, PI, P2, cl, lp, ss, kes, ease } from './kemik.js';
import { bacakKur, bacak, yol, taban, burul, Y } from './bacak.js';
const STIL = {
  // ad: adım boyu, S: ayağın yerde aldığı en uzun yol, kal: ayak kaldırma, yay: yaylanma, sal: yana kayma, yat: kalça yatması, don: kalça dönmesi,
  // kol: kol savurma, ic: kolun gövdeye yakınlığı, egil: gövde eğimi, bas: baş eğimi, diz: kalça alçaklığı, gen: ayak açıklığı
  normal: { ad: 1, S: 0.38, kal: 0.05, yay: 1, sal: 0.015, yat: 0.05, don: 0.09, kol: 1, ic: 0.17, egil: 0.03, bas: 0, diz: 0.004, gen: 0 },
  hanim: { ad: 0.92, S: 0.34, kal: 0.042, yay: 0.85, sal: 0.013, yat: 0.055, don: 0.1, kol: 0.8, ic: 0.2, egil: 0.02, bas: 0, diz: 0.002, gen: -0.008 },
  yasli: { ad: 0.8, S: 0.25, kal: 0.026, yay: 0.55, sal: 0.016, yat: 0.035, don: 0.05, kol: 0.5, ic: 0.1, egil: 0.17, bas: -0.08, diz: 0.022, gen: 0.008 },
  cocuk: { ad: 0.88, S: 0.34, kal: 0.07, yay: 2, sal: 0.017, yat: 0.055, don: 0.12, kol: 1.4, ic: 0.08, egil: 0, bas: -0.05, diz: 0.002, gen: 0 },
  iri: { ad: 0.93, S: 0.36, kal: 0.045, yay: 1.15, sal: 0.034, yat: 0.075, don: 0.1, kol: 0.75, ic: 0.02, egil: -0.03, bas: 0.02, diz: 0.012, gen: 0.018 },
};
const YASLI = /^(dede|nine|imam2|yaprakana|balikci|nurana|halit|mkhoca)$/,
  COCUK = /^(cocuk\d|mico|mkcocuk|vefac|nuric|gecec)$/,
  IRI = /^(pehlivan|tuccar|asci|hanci|bekci3|vefa)$/,
  ASA = /^(dede|yaprakana|coban|beste|nurana)$/;
export function insanKur(A, E) {
  const ad = A.a.modelName || '',
    st = YASLI.test(ad) ? 'yasli' : COCUK.test(ad) ? 'cocuk' : IRI.test(ad) ? 'iri' : A.kadin ? 'hanim' : 'normal';
  A.stil = st;
  A.st = STIL[st];
  A.asa = ASA.test(ad);
  A.fat = A.a.meta.fat || 0;
  A.L = [];
  A.kd = null;
  A.huyNo = A.agir = 0;
  A.uzun = E.h.bb[1];
  A.genis = E.h.bb[2];
  A.etek = !!A.a.B.etek;
  A.bl = bacakKur(E, 'legL', 0);
  A.br = bacakKur(E, 'legR', 0.5);
  A.zl = A.zr = 0;
}
/** saniyedeki adım sayısı (model hızına göre) */
export function insanAdim(A, v) {
  if (A.dn > 0.5) return 2.4 + Math.min(2, Math.abs(A.turn) * 0.45);
  return (4.9 * v) / ((v + 0.55) * A.st.ad);
}
/** w: yürüyüş ağırlığı, kw: kollar serbest mi (0..1) */
export function insanYuru(A, w, kw, t) {
  const st = A.st,
    v = A.v,
    kos = ss(2, 3.8, v),
    dn = A.dn,
    f = Math.max(0.6, insanAdim(A, v)),
    T = 2 / f,
    adim = v / f,
    S0 = Math.min((A.etek ? 0.9 : 1) * lp(st.S, Math.max(st.S, 0.36), kos), 1.24 * adim) * (1 - dn),
    du = dn > 0.5 ? 0.62 : cl(S0 / (2 * Math.max(adim, 0.02)), 0.15, 0.62),
    uL = kes((A.phase + 0.25) / P2),
    uR = kes(uL + 0.5),
    c = C(P2 * uL),
    s = S(P2 * uL),
    q = kes(uL * 2),
    canli = cl(v / 0.9, 0.25, 1) * (1 - dn * 0.7),
    fren = cl(-A.pl * 1.7, 0, 1),
    kalk = cl(A.pl * 1.5, 0, 1),
    uz = S0 * 0.42,
    boy = A.bl.boy,
    eg = A.egim;
  // kalça yüksekliği: yürürken basan bacağın üstünde yükselir, koşarken basınca yaylanır, sonra havalanır
  const alt = boy - Math.sqrt(Math.max(0.01, boy * boy - uz * uz)),
    genlik = lp(0.012, 0.034, kos) * st.yay * canli,
    y = -Math.max(st.diz, alt * 0.8) - genlik * C(P2 * (q - lp(0.1, 0.3, kos))) + 0.026 * kos - fren * 0.045 - Math.abs(eg) * 0.03,
    x = lp(st.sal, 0.005, kos) * s * canli,
    hp = (lp(0.02, 0.1, kos) + kalk * 0.08 - fren * 0.1) * 1,
    hy = -lp(st.don, 0.15, kos) * c * canli,
    hz = lp(st.yat, 0.03, kos) * s * canli;
  mv('root', x * w, y * w, 0);
  r('root', 0, 0, cl(-A.turn * Math.min(v, 6) * 0.013, -0.24, 0.24) * w);
  r('hips', hp * w, hy * w, hz * w);
  // bacaklar
  const vT = v * (1 - du) * T,
    kal = lp(st.kal, 0.2, kos) * lp(1, 0.8, dn);
  for (let i = 0; i < 2; i++) {
    const L = i ? A.br : A.bl,
      u = i ? uR : uL,
      g = yol(u, du, S0, vT, kal, lp(0.85, 0.72, kos)),
      a0 = g.yer ? lp(-0.28, 0.5, u / du) : L.a,
      tw = burul(u, du, A.turn, T) * w,
      zt = g.z - 0.025 - 0.035 * kos + L.fz + L.x * S(tw) + 0.05 * (g.yer ? a0 : 0) * (1 - dn);
    let ty = taban(L, a0) + g.y + cl(eg, -0.6, 0.6) * zt;
    if (w < 1) ty += 4 * w * (1 - w) * 0.03;
    const kx = (L.x * (0.86 - 0.3 * kos * (1 - dn)) + L.yan * st.gen - L.x - x) / boy;
    bacak(L, L.hy + y + L.x * hz, L.hz - hy * L.x, hp, ty, zt, w, kx - hz, tw - hy);
  }
  // gövde: omuzlar kalçanın tersine döner, baş ileriye bakar
  const gp = st.egil + lp(0.03, 0.19, kos) + kalk * 0.2 - fren * 0.3 + cl(eg, -0.5, 0.5) * 0.3,
    gy = lp(0.17, 0.3, kos) * c * canli * st.kol,
    gz = -hz * 1.25;
  r('chest', gp * w, gy * w, gz * w);
  r(
    'head',
    (-(gp + hp) * 0.78 + st.bas + S(P2 * (q - 0.25)) * lp(0.018, 0.03, kos)) * w,
    -(gy + hy) * 0.85 * w + cl(A.turn * 0.07, -0.35, 0.35) * w,
    -(gz + hz) * 0.7 * w - cl(A.turn * 0.02, -0.1, 0.1),
  );
  // kollar: bacağın tersi, bir an geriden; koşarken dirsek bükülü ve gövdeye yakın
  if (kw > 0.001) {
    const k = w * kw,
      cg = C(P2 * (uL - 0.035)),
      ak = lp(0.36, 0.78, kos) * st.kol * canli,
      e0 = lp(0.3, A.kadin ? 1 : 1.42, kos),
      ic = st.ic * (1 - A.fat * 0.75) + kos * 0.1;
    r('armL', (cg * ak - 0.06 - 0.16 * kos - fren * 0.35) * k, -0.34 * kos * k, (-ic + fren * 0.3) * k);
    r('armR', (-cg * ak - 0.06 - 0.16 * kos - fren * 0.35) * k, 0.34 * kos * k, (ic - fren * 0.3) * k);
    r('armL2', -(e0 + Math.max(0, -cg) * 0.4 * Math.min(1, st.kol) - Math.max(0, cg) * 0.16) * k, 0, 0);
    r('armR2', -(e0 + Math.max(0, cg) * 0.4 * Math.min(1, st.kol) - Math.max(0, -cg) * 0.16) * k, 0, 0);
    if (A.asa) asa(A, uL, w * kw, canli);
  }
  if (A.etek) {
    const ac = lp(0.2, 0.66, kos) + S0 * 0.45;
    sc('etek', 1 + lp(0.13, 0.2, kos) * w, 1 - 0.03 * kos * w, 1 + ac * w);
    mv('etek', 0, 0, lp(0.012, 0.03, kos) * w);
    r('etek', (-hp * 0.8 + S(P2 * (q - 0.2)) * 0.035) * w, -hy * 0.5 * w, (-hz * 0.6 + s * 0.03) * w + A.yl * 0.12);
  }
}
/** asa: ucu yere basar, basan ayakla birlikte geride kalır, sonra kalkıp öne geçer. Asa hep dik durur */
function asa(A, uL, k, canli) {
  const u = kes(uL + 0.04),
    du = 0.6,
    yer = u < du ? 1 - (2 * u) / du : -1 + 2 * ease((u - du) / (1 - du)),
    kal = u < du ? 0 : S(((u - du) / (1 - du)) * PI),
    P = -yer * 0.24 * canli,
    ust = -0.34 - yer * 0.2 * canli;
  r('armR', (ust - oku('armR')) * k, -oku('armR', 1) * k, (0.1 - oku('armR', 2)) * k);
  r('armR2', (P - ust - oku('chest') - oku('hips') - oku('armR2')) * k);
  mv('armR', 0, 0.035 * kal * k, 0);
}
/** ayakta duruş: soluk, ağırlığı bir bacaktan ötekine alma, yamaçta ayakların ayrı yüksekliğe basması. d: durma ağırlığı, kw: kollar */
export function insanDur(A, d, kw, t, dt) {
  const q = S(t * 0.31 + 0.4),
    s = (q / (0.35 + Math.abs(q))) * 1.35 * d,
    st = A.st,
    boy = A.bl.boy,
    x = 0.014 * s,
    yat = 0.034 * s;
  let dy = -0.004 * Math.abs(s) - st.diz * d,
    egri = 0;
  if (A.zemin) egri = zeminOku(A, dt) * d;
  dy += Math.min(0, egri);
  mv('root', x, dy, 0);
  r('hips', st.egil * 0.25 * d, -0.03 * s, yat);
  r('chest', (st.egil * 0.75 + S(t * 1.6) * 0.012) * d, 0.03 * s, -yat * 1.2);
  r('head', st.bas * d - st.egil * 0.7 * d, 0.02 * s, -0.02 * s);
  for (const L of [A.bl, A.br]) {
    const h = (L === A.bl ? A.zl : A.zr) * d,
      bos = Math.max(0, L.yan * -s) * 0.5,
      ex = -x / boy - yat;
    // boşta kalan bacağın dizi hafif kırık
    if (Math.abs(h) > 0.004 || dy < -0.004 || bos > 0.02) bacak(L, L.hy + dy, L.hz, 0, taban(L, 0) + h, L.fz + bos * 0.05, 1, ex, L.yan * bos * 0.12 + 0.03 * s);
    else r(L.ad, 0, 0, ex);
  }
  const b = S(t * 1.6 - 0.5) * 0.02,
    ic = st.ic * 0.55 * (1 - A.fat * 0.8);
  const k = d * kw;
  r('armL', (b - 0.03) * k, 0, (-ic - b * 0.6) * k - yat * 0.4 * kw);
  r('armR', (b - 0.03) * k, 0, (ic + b * 0.6) * k - yat * 0.4 * kw);
  r('armL2', -0.16 * k);
  r('armR2', -0.16 * k);
  if (A.asa) {
    r('armR', -0.3 * k, 0, 0.06 * k);
    r('armR2', (0.46 - st.egil) * k);
  }
}
/** kahramanın iki ayağının altındaki zemin (yalnız A.zemin(x, z) verilmişse). Alçak kalan ayağın payını döndürür */
function zeminOku(A, dt) {
  const a = A.a,
    p = a.position,
    k = a.scale.x || 1,
    sy = S(a.rotation.y) * 0.08 * k,
    cy = C(a.rotation.y) * 0.08 * k,
    e = 1 - Math.exp(-14 * dt),
    zl = cl((A.zemin(p.x + cy, p.z - sy) - p.y) / k, -0.13, 0.13),
    zr = cl((A.zemin(p.x - cy, p.z + sy) - p.y) / k, -0.13, 0.13);
  A.zl += (zl - A.zl) * e;
  A.zr += (zr - A.zr) * e;
  return Math.min(A.zl, A.zr);
}
/** giysi, saç ve fener: gövdenin hareketini geriden izler. ku: rüzgârlanma (0..1) */
export function kumas(A, t, w) {
  const ku = A.ku,
    pl = A.pl,
    yl = A.yl,
    dl = A.dl,
    d = S(t * (4 + ku * 7)) * (0.25 + ku);
  r('hairB', S(t * 2) * 0.05 + ku * 0.62 + d * 0.07 - pl * 0.45 - dl * 0.5, yl * 0.3, yl * 0.7);
  r('cape', 0.04 + S(t * 1.6) * 0.04 + ku * 0.7 + d * 0.07 + pl * 0.3 - dl * 0.4, yl * 0.3, yl * 0.45);
  r('cape2', S(t * 1.6 - 0.8) * 0.06 + ku * 0.3 + S(t * (4 + ku * 7) - 1.1) * 0.1 * ku - dl * 0.5, yl * 0.3);
  r('puff', S(t * 1.5) * 0.3 - pl * 0.3);
  const z = 1 + S(t * 2) * 0.12;
  sc('puff', z, z, z);
}
/** elde sallanan fener: kol nasıl dönerse dönsün ağırlığıyla aşağı sarkar, geriden salınır */
export function fener(A, t) {
  const e = oku('root') + oku('hips') + oku('chest') + oku('armR') + oku('armR2');
  r('lamp', -e + S(t * 2.3) * 0.05 + A.fs, 0, -(oku('chest', 2) + oku('hips', 2) + oku('root', 2) + oku('armR', 2)) * 0.8 + S(t * 1.9) * 0.04 + A.yl * 0.5);
}
