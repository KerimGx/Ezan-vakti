// Yarenlerin yürüyüşü: dört ayaklı (adım, tırıs, dörtnal), zıplayan, iki ayaklı, kuş, böcek, balık, yengeç, yılan, salyangoz, ruh...
// Hız, bacak boyuna oranlanır: kısa bacaklı aynı hızda daha sık adım atar ya da sekerek koşar
import { r, mv, sc, S, C, PI, P2, cl, lp, ss, kes, ease } from './kemik.js';
import { olcu, bacakKur, bacak, yol, taban, burul } from './bacak.js';
const G = 9.8;
/** koşarken yerden kesilmeyen kuşlar */
const UCMAZ = /^(civcan|cikcik|cikbey|horozan|tavusnaz|kabarik|badik)$/,
  BADI = /^(badik|badisah|karskaz|gakgak|martinaz|martireis|puhucuk|puhubilge)$/;
/** iki ayaklı mizaçları. hz: adım sıklığı, kal: ayak kaldırma (bacak payı), yay: yaylanma, yat: yana yatma, don: gövde dönmesi, kol: kol savurma, yan: kolların açıklığı */
const MIZAC = {
  badi: { hz: 1, kal: 0.42, yay: 0.02, yat: 0.13, don: 0.2, kol: 0.35, yan: 0.3, egil: 0 },
  sek: { hz: 0.88, kal: 0.5, yay: 0.045, yat: 0.05, don: 0.14, kol: 0.9, yan: 0.12, egil: 0.06 },
  mars: { hz: 0.95, kal: 0.62, yay: 0.022, yat: 0.06, don: 0.18, kol: 0.95, yan: 0, egil: -0.05 },
  agir: { hz: 0.82, kal: 0.34, yay: 0.03, yat: 0.1, don: 0.16, kol: 0.55, yan: 0.1, egil: 0.08 },
};
export function yaratikKur(A, E) {
  const P = A.plan,
    a = A.a,
    M = E.h.meta,
    ad = a.modelName || '',
    boy = E.h.bb[1],
    en = E.h.bb[2],
    o = olcu(E);
  let i = 0;
  for (const c of ad) i = (i * 31 + c.charCodeAt(0)) % 997;
  A.huyNo = i;
  /* kızak kayar, zıplamaz */ A.kizak = ad === 'carikcik';
  A.agir = M.heavy || /^(domdom|mandacik|ayulu|yabandom|balinay|umbalina)$/.test(ad) ? 1 : 0;
  if (P === 'quad' || P === 'hop') {
    const L = ['legBL', 'legFL', 'legBR', 'legFR'].map(n => bacakKur(E, n)).filter(Boolean);
    if (L.length < 4) for (const n of ['legL', 'legR']) L.push(bacakKur(E, n));
    A.L = L.filter(Boolean);
    const ust = n => E.h.bones[E.h.bones.find(b => b[0] === n)[1]][0];
    for (const q of A.L) {
      q.on = q.ad[3] === 'F';
      q.gog = ust(q.ad) === 'chest';
    }
  } else if (P === 'biped' || P === 'bird') {
    A.L = [bacakKur(E, 'legL', 0), bacakKur(E, 'legR', 0.5)].filter(Boolean);
    A.mz = MIZAC[P === 'bird' ? (BADI.test(ad) ? 'badi' : 'sek') : M.heavy ? 'agir' : en / boy > 0.6 ? 'badi' : i % 2 ? 'sek' : 'mars'];
  }
  A.L = A.L || [];
  A.BL = A.L.length ? A.L.reduce((t, q) => t + q.boy, 0) / A.L.length : 0.15;
  const k = o.kanatL;
  // kanat örgüde gövdeye kapalıysa: uç yönü, dış yüzü ve üçüncü ekseni (sol kanat)
  A.kd = null;
  A.kEl = k ? Math.atan2(k.y, Math.abs(k.x) + 0.01) * 0.75 : 0;
  if (k && (k.x * k.x) / k.uz < 0.45) {
    const u = Math.sqrt(k.uz),
      d = [k.x / u, k.y / u, k.z / u],
      m = Math.hypot(1 - d[0] * d[0], -d[0] * d[1], -d[0] * d[2]),
      n = [(1 - d[0] * d[0]) / m, (-d[0] * d[1]) / m, (-d[0] * d[2]) / m];
    A.kd = d;
    A.kn0 = n;
    A.kb = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]];
  }
  A.kanUz = k ? Math.sqrt(k.uz) : 0;
  A.ucar = P === 'bird' && !!k && !UCMAZ.test(ad);
  A.uc = A.uk = 0;
  A.HB = a.rest.hips || { x: 0, y: 0.3, z: 0 };
  A.CB = a.rest.chest || { x: 0, y: 0, z: 0 };
  A.genis = en;
  A.uzun = boy;
}
/** evre hızı (radyan/sn). Adım boyu, basma payı ve çevrim süresini A'ya yazar */
export function yaratikAdim(A, v) {
  const P = A.plan,
    L = A.BL,
    dn = A.dn > 0.5;
  if (P === 'quad' || P === 'hop') {
    if (P === 'hop') {
      const f = dn ? 1.8 : cl((2.9 * v) / (v + 0.75) / Math.pow(L / 0.15, 0.25), 1.2, 3.1);
      A.T = 1 / f;
      A.du = 0.36;
      A.S0 = dn ? 0 : Math.min((v / f) * 0.36, L * 1.5);
      A.nf = v;
      return P2 * f;
    }
    const n = v / Math.sqrt(G * L),
      g = ss(1.45, 2.3, n),
      fm = cl(2.3 / Math.sqrt(L), 2.3, 4.6);
    let S0 = L * lp(0.6, 1.02, cl(n / 1.5)),
      du = lp(lp(lp(0.64, 0.5, ss(0.4, 0.75, n)), 0.4, ss(0.8, 1.5, n)), 0.25, g),
      f = Math.max(0.45, (v * du) / S0);
    if (dn) {
      f = 1.7;
      S0 = 0;
      du = 0.6;
    } else {
      if (f > fm) {
        f = fm;
        du = Math.max(0.17, (f * S0) / v);
      }
      S0 = Math.min((v * du) / f, L * 1.3);
    }
    A.T = 1 / f;
    A.du = du;
    A.S0 = S0;
    A.nf = n;
    A.gal = g * (dn ? 0 : 1);
    return P2 * f;
  }
  if (P === 'biped' || P === 'bird') {
    const fm = cl(2.7 / Math.sqrt(L), 2.4, 6) * A.mz.hz,
      f = dn ? Math.min(4, fm * 0.7) : (fm * v) / (v + 0.75),
      ad = v / Math.max(f, 0.1);
    A.T = 2 / Math.max(f, 0.5);
    A.S0 = dn ? 0 : Math.min(L * 1.2, 1.2 * ad);
    A.du = dn ? 0.6 : cl(A.S0 / (2 * Math.max(ad, 0.02)), 0.14, 0.6);
    A.nf = v / Math.sqrt(G * L);
    return PI * Math.max(f, 0.5);
  }
  if (P === 'crab') return P2 * cl(v / 0.62, 0.9, 4.2);
  if (P === 'frog') return P2 * cl(1 + v * 0.35, 1.1, 2.4);
  if (P === 'snail') return P2 * cl(0.5 + v * 0.55, 0.5, 2.6);
  return 4 + v * 2.6;
}
/** dört ayaklı ve zıplayanlar */
function dortAyak(A, w, t) {
  const L = A.BL,
    v = A.v,
    f = kes(A.phase / P2),
    { du, S0, T } = A,
    zip = A.plan === 'hop',
    g = zip ? 0 : A.gal,
    tr = zip ? 1 : ss(0.4, 0.75, A.nf),
    eg = cl(A.egim, -0.7, 0.7),
    fren = cl(-A.pl * 1.6, 0, 1),
    kalk = cl(A.pl * 1.4, 0, 1),
    yr = 1 - g;
  // gövde: tırısta çift yay, dörtnalda toplanıp açılma
  let y,
    ph = 0,
    pc = 0,
    hava = 0,
    ry = 0,
    rz = 0,
    ez = 0;
  if (zip) {
    const q = kes(f),
      s = cl((q - du) / (1 - du)),
      yer = cl(q / du);
    hava = 4 * s * (1 - s) * (0.085 + 0.1 * cl(v / 4)) * lp(1, 0.6, A.dn) * (0.7 + A.uzun * 0.45) * (A.kizak ? 0.2 : 1);
    ez = q < du ? S(yer * PI) : 0;
    const egil = q < du ? lp(0.2, -0.26, ease(yer)) : lp(-0.26, 0.2, s);
    ph = egil * (1 - A.dn * 0.7) * (A.kizak ? 0.35 : 1);
    y = -ez * L * 0.42 + hava - L * 0.04;
    pc = -ph * 0.4;
  } else {
    const uz = S0 * 0.42,
      alt = L - Math.sqrt(Math.max(L * L * 0.2, L * L - uz * uz)),
      m = du * 0.5,
      E = C(P2 * (f - 0.92));
    y = -alt * 0.8 - L * 0.03 - C(2 * P2 * (f - m)) * L * lp(0.035, 0.1, g) * lp(0.5, 1, tr) * (A.agir ? 0.8 : 1) + L * 0.12 * g;
    ph = g * (-0.1 * C(P2 * (f - 0.27)) - 0.13 * E) + kalk * -0.12;
    pc = g * 0.2 * E + yr * S(2 * P2 * f) * 0.025 + kalk * 0.05;
    ry = yr * S(P2 * f) * 0.07;
    rz = yr * C(P2 * (f - 0.25)) * lp(0.055, 0.03, tr) * (A.agir ? 1.6 : 1);
  }
  ph += fren * 0.14 - eg * 0.85;
  y -= fren * L * 0.12;
  if (A.dn > 0.5) ry = rz = 0;
  mv('root', 0, y * w, 0);
  r('root', 0, 0, cl(-A.turn * Math.min(v, 5) * 0.018, -0.26, 0.26) * w);
  if (ez) sc('root', 1 + ez * 0.05 * w, 1 - ez * 0.07 * w, 1 + ez * 0.05 * w);
  r('hips', ph * w, ry * w, rz * w);
  r('chest', pc * w, (-ry * 1.7 + cl(A.turn * 0.05, -0.2, 0.2)) * w, -rz * 1.5 * w);
  const bk = -(ph + pc) * 0.75 + (zip ? 0 : yr * S(2 * P2 * (f - 0.1)) * 0.05 + g * S(P2 * (f - 0.2)) * 0.09) + 0.08 * g;
  r('neck', bk * 0.45 * w, ry * 0.4 * w);
  r('head', bk * 0.55 * w, (ry * 0.4 + cl(A.turn * 0.08, -0.35, 0.35)) * w, -cl(A.turn * 0.02, -0.12, 0.12) * w);
  // bacaklar
  const HB = A.HB,
    CB = A.CB,
    ch = C(ph),
    sh = S(ph),
    ct = C(ph + pc),
    st = S(ph + pc),
    gy = HB.y + y + CB.y * ch - CB.z * sh,
    gz = HB.z + CB.y * sh + CB.z * ch,
    vT = v * (1 - du) * T,
    kal = zip ? L * 0.35 : L * lp(lp(0.2, 0.34, tr), 0.5, g);
  for (const q of A.L) {
    const on = q.on,
      sag = q.yan < 0;
    // basma sırası: adım -> tırıs -> dörtnal
    let faz;
    if (zip) faz = on ? (sag ? 0.03 : 0) : 0.07;
    else if (!on) faz = sag ? lp(0.5, 0.13, g) : 0;
    else faz = sag ? lp(lp(0.75, 1, tr), 0.62, g) : lp(lp(0.25, 0.5, tr), 0.5, g);
    const u = kes(f - faz + 1),
      a0 = u < du ? lp(-0.3, 0.45, u / du) : q.a,
      p = yol(u, du, S0, vT, kal, 0.8),
      tw = A.dn > 0.5 ? burul(u, du, A.turn, T) * w : 0;
    let jy, jz, pit;
    if (q.gog) {
      const oy = q.hy - HB.y - CB.y,
        oz = q.hz - HB.z - CB.z;
      jy = gy + oy * ct - oz * st;
      jz = gz + oy * st + oz * ct;
      pit = ph + pc;
    } else {
      const oy = q.hy - HB.y,
        oz = q.hz - HB.z;
      jy = HB.y + y + oy * ch - oz * sh;
      jz = HB.z + oy * sh + oz * ch;
      pit = ph;
    }
    const tz = q.fz + p.z + (on ? 0.12 : -0.08) * S0 * g + (tw ? q.x * S(tw) * 1.5 : 0) + (zip && !p.yer ? (on ? 0.35 : -0.55) * L * S(cl((u - du) / (1 - du)) * PI) : 0);
    let ty = taban(q, a0) + p.y + eg * tz + (p.yer ? 0 : hava);
    if (w < 1) ty += 4 * w * (1 - w) * L * 0.14;
    bacak(q, jy, jz, pit, ty, tz, w, -(q.gog ? -rz * 0.5 : rz), tw);
  }
  A.evF = f;
}
/** iki ayaklılar ve yerdeki kuşlar. w: ağırlık */
function ikiAyak(A, w, t) {
  const M = A.mz,
    L = A.BL,
    v = A.v,
    { du, S0, T } = A,
    dn = A.dn,
    uL = kes(A.phase / P2),
    q = kes(uL * 2),
    c = C(P2 * uL),
    s = S(P2 * uL),
    kos = ss(1.3, 2.6, A.nf),
    eg = cl(A.egim, -0.6, 0.6),
    fren = cl(-A.pl * 1.6, 0, 1),
    kalk = cl(A.pl * 1.4, 0, 1),
    uz = S0 * 0.42,
    alt = L - Math.sqrt(Math.max(L * L * 0.2, L * L - uz * uz)),
    bird = A.plan === 'bird',
    canli = cl(v / 0.9, 0.35, 1),
    olc = 0.6 + A.uzun * 0.4,
    hv = (M.yay * (0.5 + kos * 1.5) + 0.02 * kos) * olc * canli,
    hava = hv * (0.5 - 0.5 * C(P2 * (q - lp(0.1, 0.24, kos)))),
    y = -alt * 0.8 - L * 0.04 + hava - fren * L * 0.2,
    yat = M.yat * (1 - kos * 0.45) * s * lp(canli, 0.7, dn),
    hy = -M.don * c * (1 - dn),
    hp = kalk * 0.12 - fren * 0.16 + M.egil + kos * (A.agir ? 0.16 : 0.2) + eg * 0.25;
  // paytak yatış kökten olur: basan ayağın üstüne yığılır
  const x = yat * (0.1 + L * 0.35);
  mv('root', x * w, y * w, 0);
  r('root', 0, 0, (cl(-A.turn * Math.min(v, 5) * 0.016, -0.24, 0.24) - yat) * w);
  const ez = Math.max(0, 1 - hava / Math.max(hv, 0.001) - 0.62) * (0.5 + kos) * M.yay * 9;
  sc('hips', 1 + ez * 0.12 * w, 1 - ez * 0.2 * w, 1 + ez * 0.12 * w);
  r('hips', hp * 0.55 * w, hy * w, 0);
  r('chest', hp * 0.45 * w, -hy * 1.6 * w, yat * 0.35 * w);
  r('neck', bird ? 0 : 0, 0, 0);
  r('head', (-hp * 0.8 + S(P2 * (q - 0.3)) * 0.035) * w, (hy * 0.5 + cl(A.turn * 0.07, -0.3, 0.3)) * w, yat * 0.45 * w);
  const vT = v * (1 - du) * T,
    kal = L * M.kal * lp(1, 1.15, kos),
    pit = hp * 0.55;
  for (const l of A.L) {
    const u = kes(uL + l.faz),
      a0 = u < du ? lp(-0.25, 0.4, u / du) : l.a,
      p = yol(u, du, S0, vT, kal, 0.82),
      tw = burul(u, du, A.turn, T) * w * (dn > 0.5 ? 1 : 0.5),
      tz = l.fz + p.z - 0.03 * kos + l.x * S(tw);
    let ty = taban(l, a0) + p.y + eg * tz + (p.yer ? 0 : hava * 0.6) - l.x * -yat * 0.9;
    if (w < 1) ty += 4 * w * (1 - w) * L * 0.16;
    bacak(l, l.hy + y, l.hz - hy * l.x, pit, ty, tz, w, yat * 0.9 - (x / Math.max(L, 0.1)) * 0.6, tw - hy);
  }
  const cg = C(P2 * (uL - 0.04)),
    ak = lp(0.55, 0.95, kos) * M.kol * canli * (1 - dn * 0.6);
  r('armL', (cg * ak - kos * 0.25 - fren * 0.4) * w, 0, (M.yan * (0.4 + kos * 0.6) + yat * 0.6 + fren * 0.3) * w);
  r('armR', (-cg * ak - kos * 0.25 - fren * 0.4) * w, 0, (-M.yan * (0.4 + kos * 0.6) + yat * 0.6 - fren * 0.3) * w);
  r('armL2', -(0.25 + kos * 0.7 + Math.max(0, -cg) * 0.4) * w);
  r('armR2', -(0.25 + kos * 0.7 + Math.max(0, cg) * 0.4) * w);
  if (A.a.B.wingL && !bird) kanatCirp(A, w * kos * 0.5, t * 16, 0.4);
  A.evF = uL;
}
/** kapalı duran kanadı yana açar: uç yönü ve dış yüzü birlikte çevrilir (dış yüz üste gelir). fi: çırpma açısı, k: açılma */
export function kanatAc(A, fi, k) {
  const d = A.kd,
    n = A.kn0,
    b = A.kb,
    cf = C(fi),
    sf = S(fi),
    e = 0.98,
    g = -0.2;
  // hedef: uç (cf, sf, geriye az), dış yüz yukarı, üçüncü eksen bunlara dik
  const d1 = cf * e,
    d2 = sf * e,
    d3 = g,
    n1 = -sf,
    n2 = cf,
    b1 = d2 * 0 - d3 * n2,
    b2 = d3 * n1 - d1 * 0,
    b3 = d1 * n2 - d2 * n1,
    m11 = d1 * d[0] + n1 * n[0] + b1 * b[0],
    m12 = d1 * d[1] + n1 * n[1] + b1 * b[1],
    m13 = cl(d1 * d[2] + n1 * n[2] + b1 * b[2], -1, 1),
    m23 = d2 * d[2] + n2 * n[2] + b2 * b[2],
    m33 = d3 * d[2] + b3 * b[2],
    x = Math.atan2(-m23, m33) * k,
    y = Math.asin(m13) * k,
    z = Math.atan2(-m12, m11) * k;
  r('wingL', x, y, z);
  r('wingR', x, -y, -z);
}
/** kanat: k kadar açılıp faz ile çırpılır */
function kanatCirp(A, k, faz, gen) {
  const f = S(faz),
    f2 = S(faz - 0.9);
  if (A.kd) return kanatAc(A, 0.12 + f * gen, k);
  for (let i = 0; i < 2; i++) {
    const q = i ? -1 : 1,
      n = i ? 'wingR' : 'wingL';
    r(n, C(faz) * 0.18 * gen * k, 0, q * (0.12 - A.kEl + f * gen) * k);
    r(n + '2', 0, 0, q * (f2 * gen * 0.75 + 0.1) * k);
  }
}
/** kuşlar: baş, adımın yarısında yerinde durur, sonra öne atılır; hızlanınca havalanır */
function kus(A, w, t, dt) {
  const v = A.v,
    git = A.ucar && w > 0 && A.dn < 0.5 && v > 2.5 && A.nf > 1.7 ? 1 : 0;
  A.uc += (git - A.uc) * (1 - Math.exp(-(git ? 5 : 6.5) * dt));
  if (!git && A.uc < 0.01) A.uc = 0;
  const uc = ease(cl(A.uc)),
    yr = w * (1 - uc);
  if (yr > 0.002) {
    ikiAyak(A, yr, t);
    const q = kes(kes(A.phase / P2) * 2),
      k = cl(A.S0 * 0.22, 0, 0.05) * (0.6 + A.uzun * 0.4),
      ile = q < 0.4 ? lp(-1, 1, ease(q / 0.4)) : lp(1, -1, (q - 0.4) / 0.6);
    mv('head', 0, 0, ile * k * yr);
    if (A.a.B.neck2) {
      r('neck', -ile * 0.12 * yr);
      r('neck2', ile * 0.16 * yr);
    }
    const kos = ss(1.3, 2.6, A.nf);
    r('tail1', S(A.phase * 2) * 0.06 * yr, S(A.phase) * 0.14 * yr);
    if (kos > 0.01 || A.pl < -0.1) kanatCirp(A, yr * Math.max(kos * 0.75, cl(-A.pl * 1.8)), t * 26, 0.45);
  }
  const s2 = S(t * 2) * 0.05 * (1 - uc);
  r('wingL', 0, 0, s2 - A.yl * 0.3);
  r('wingR', 0, 0, -s2 - A.yl * 0.3);
  if (uc > 0.002) {
    const buyuk = cl((A.kanUz - 0.35) / 0.6),
      hz = lp(21, 10.5, buyuk),
      gecis = 4 * uc * (1 - uc),
      suz = buyuk * ss(0.1, 0.6, S(t * 0.8)) * (1 - gecis);
    A.uk += dt * hz * (1 - suz * 0.75) * (1 + gecis * 0.35);
    const f = S(A.uk),
      yk = cl(0.2 + A.uzun * 0.32, 0.3, 0.75);
    mv('root', 0, uc * (yk + S(t * 1.7) * 0.05 - f * 0.045 * (1 - suz)), 0);
    r('root', uc * (0.34 + cl(A.pl * 0.4, -0.5, 0.3)) - gecis * 0.35, 0, cl(-A.turn * 0.16, -0.6, 0.6) * uc);
    r('chest', uc * 0.08 - f * 0.04 * uc);
    r('neck', -uc * 0.12 + f * 0.03);
    r('head', -uc * 0.32 + f * 0.05 * uc, cl(A.turn * 0.1, -0.4, 0.4) * uc);
    kanatCirp(A, uc, A.uk, lp(lp(0.75, 0.62, buyuk) + gecis * 0.25, 0.1, suz));
    for (const l of A.L) {
      r(l.ad, (1.05 + S(t * 3 + l.yan) * 0.05) * uc);
      r(l.ad2, 0.35 * uc);
    }
    r('tail1', -0.15 * uc - cl(-A.pl) * 0.5 * uc);
  }
}
const PLAN = {
  quad: dortAyak,
  hop: dortAyak,
  biped: ikiAyak,
  crab(A, w, t) {
    const f = A.phase / P2,
      S0 = Math.min(0.42, (A.v / Math.max(0.9, cl(A.v / 0.62, 0.9, 4.2))) * 0.55);
    mv('root', S(f * P2) * 0.012 * w, (Math.abs(S(f * P2)) * 0.03 - 0.015) * w, 0);
    r('root', 0, 0, S(f * P2) * 0.045 * w);
    r('hips', 0, S(f * P2 + 0.5) * 0.06 * w, 0);
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) {
        const n = 'leg' + 'FMB'[i] + 'LR'[j],
          q = j ? -1 : 1,
          u = kes(f + ((i + j) % 2) * 0.5 + i * 0.05),
          yer = u < 0.55,
          z = yer ? 1 - (2 * u) / 0.55 : -1 + 2 * ease((u - 0.55) / 0.45),
          h = yer ? 0 : S(((u - 0.55) / 0.45) * PI),
          d = A.dn > 0.5 ? A.turn * 0.12 * z : (z * S0) / (2 * Math.max(0.28, A.genis * 0.75));
        r(n, 0, -q * d * w * (A.dn > 0.5 ? -q : 1), q * h * 0.42 * w);
        r(n + '2', 0, 0, q * h * -0.3 * w);
      }
  },
  frog(A, w) {
    const q = kes(A.phase / P2),
      du = 0.4,
      s = cl((q - du) / (1 - du)),
      yer = cl(q / du),
      hv = 4 * s * (1 - s),
      ez = q < du ? S(yer * PI) : 0,
      egil = q < du ? lp(0.16, -0.4, ease(yer)) : lp(-0.4, 0.16, s);
    mv('root', 0, (hv * (0.2 + 0.12 * cl(A.v / 4)) - ez * 0.05) * w, 0);
    r('root', egil * w);
    sc('root', 1 + ez * 0.07 * w, 1 - ez * 0.12 * w, 1 + ez * 0.07 * w);
    const ac = q < du ? ease(cl((yer - 0.7) / 0.3)) : 1 - ease(cl((s - 0.25) / 0.6));
    for (const k of ['L', 'R']) {
      const y = k === 'L' ? 1 : -1;
      r('leg' + k, ac * 1.2 * w, 0, y * ac * 0.12 * w);
      r('leg' + k + '2', ac * 0.9 * w);
      r('arm' + k, (q < du ? 0 : lp(0.7, -0.9, s)) * w);
    }
  },
  snail(A, w, t) {
    const f = A.phase,
      k = S(f);
    sc('hips', 1 - k * 0.03 * w, 1 - k * 0.05 * w, 1 + k * 0.09 * w);
    mv('hips', 0, 0, k * 0.03 * w);
    r('neck', (S(f - 0.7) * 0.1 + 0.05) * w);
    r('head', -(S(f - 0.7) * 0.08 + 0.05) * w);
    r('shell', k * 0.07 * w - A.pl * 0.3, 0, S(f * 0.5) * 0.06 * w);
    r('tail1', S(f - 1.6) * 0.12 * w, S(f * 0.5 - 1) * 0.14 * w);
    r('chest', S(f - 0.4) * 0.05 * w);
  },
  serpent(A, w, t) {
    const f = A.phase * 0.55;
    // kıvrımlar yana kayar, gövde ters yöne süzülür
    mv('root', S(f) * 0.05 * w, Math.abs(S(f)) * 0.012 * w, 0);
    r('hips', 0.05 * w, C(f) * 0.24 * w, S(f) * 0.04 * w);
    r('chest', 0.1 * w, S(f - 0.4) * -0.2 * w, S(f - 0.4) * -0.09 * w);
    r('neck', 0.06 * w, S(f - 1) * -0.18 * w, S(f - 1) * -0.1 * w);
    r('neck2', -0.05 * w, S(f - 1.5) * 0.1 * w, S(f - 1.6) * 0.1 * w);
    r('head', -0.14 * w, C(f) * -0.1 * w, S(f - 1.8) * 0.1 * w);
    r('tail1', 0, S(f + 0.8) * 0.4 * w);
    r('tail2', 0, S(f + 1.6) * 0.5 * w);
  },
};
/** havada ve suda duranlar her an kıpırdar (w: ilerleme ağırlığı) */
const SUREKLI = {
  bird: kus,
  fly(A, w, t, dt) {
    const v = A.v * w,
      buyuk = cl((A.kanUz - 0.4) / 0.7),
      n = cl(v / 5);
    A.uk += dt * (lp(24, 12, buyuk) + Math.abs(A.pl) * 14 + n * 6);
    const f = S(A.uk),
      f2 = S(A.uk - 0.9),
      ka = lp(0.5, 0.62, buyuk);
    mv('root', S(t * 1.1) * 0.05 + S(t * 2.7) * 0.015, S(t * 2.2) * 0.055 + 0.04 - f * 0.022 * (1 + buyuk), S(t * 0.8) * 0.03);
    r('root', n * 0.42 + A.pl * 0.5, S(t * 0.9) * 0.05, cl(-A.turn * 0.12, -0.5, 0.5) + S(t * 1.1 + 1.2) * 0.05);
    r('hips', -f * 0.03);
    r('head', -n * 0.3 - A.pl * 0.3, cl(A.turn * 0.06, -0.3, 0.3));
    for (let i = 0; i < 2; i++) {
      const q = i ? -1 : 1,
        k = i ? 'R' : 'L';
      r('wing' + k, f * 0.1, q * (f * -0.22 - n * 0.2), q * (f * ka + 0.08));
      r('wing' + k + '2', 0, q * f2 * -0.12, q * f2 * ka * 0.6);
      r('lw' + k, 0, q * f2 * -0.18, q * f2 * ka * 0.7);
    }
    r('tail1', n * -0.2 + S(t * 2.2 - 0.8) * 0.08 - A.pl * 0.3, A.yl * 0.5);
  },
  fish(A, w, t, dt) {
    const v = A.v * w,
      m = 0.15 + cl(v / 4) * 0.24;
    A.uk += dt * (4.2 + v * 2.6 + Math.max(0, A.pl) * 14);
    const k = A.uk;
    mv('root', S(k + 1.2) * m * 0.05, S(t * 1.7) * 0.05 + 0.02, 0);
    r('root', S(t * 1.3) * 0.05 - A.pl * 0.25, S(k + 1.5) * m * 0.4, cl(-A.turn * 0.13, -0.5, 0.5) + S(k + 1.5) * m * 0.12);
    r('hips', 0, S(k + 0.8) * m * 0.3);
    r('head', 0, S(k + 2.4) * m * -0.35 + cl(A.turn * 0.07, -0.3, 0.3));
    r('tail1', 0, S(k) * m * 1.05 + A.yl * 0.5);
    r('tail2', 0, S(k - 0.95) * m * 1.9 + A.yl * 0.7);
    const dur = 1 - cl(v / 2.5);
    for (let i = 0; i < 2; i++) {
      const q = i ? -1 : 1,
        f = S(t * 4.6 + i * 0.5);
      r('wing' + (i ? 'R' : 'L'), f * 0.12 * dur, q * (f * 0.34 * dur - 0.12 - cl(v / 4) * 0.35 - Math.min(0, A.pl) * 1.1), q * f * 0.16 * dur);
    }
    r('earL', S(t * 2) * 0.1 - A.pl * 0.5, A.yl * 0.5);
    r('earR', S(t * 2 + 0.6) * 0.1 - A.pl * 0.5, A.yl * 0.5);
  },
  swim(A, w, t, dt) {
    const v = A.v * w;
    A.uk += dt * (2 + v * 1.7 + Math.max(0, A.pl) * 8);
    const k = A.uk,
      cek = S(k),
      g = 0.5 + cl(v / 2) * 0.55;
    mv('root', 0, S(t * 1.6) * 0.045 + S(k - 0.6) * 0.03 * cl(v), 0);
    r('root', S(t * 1.6 + 1) * 0.04 + C(k) * 0.05 * cl(v), 0, cl(-A.turn * 0.09, -0.35, 0.35));
    r('head', -C(k) * 0.05 * cl(v), cl(A.turn * 0.09, -0.35, 0.35));
    r('neck', S(k - 0.8) * 0.05);
    r('neck2', S(k - 1.4) * -0.05);
    for (let i = 0; i < 2; i++) {
      const q = i ? -1 : 1,
        s = i ? 'R' : 'L';
      r('legF' + s, C(k) * -0.2 * g, q * C(k) * 0.42 * g, q * cek * 0.62 * g);
      r('legF' + s + '2', 0, 0, q * S(k - 0.9) * 0.5 * g);
      r('legB' + s, 0, q * S(k + 1.9) * 0.25 * g, q * S(k + 1) * 0.3 * g);
      r('legB' + s + '2', 0, 0, q * S(k + 0.2) * 0.35 * g);
    }
    r('tail1', S(k * 1 - 1) * 0.12 * g, S(t * 1.8) * 0.12 + A.yl * 0.5);
  },
  float(A, w, t) {
    const n = cl(A.v / 4) * w;
    mv('root', S(t * 0.9) * 0.03, S(t * 1.8) * 0.06 + 0.02, 0);
    r('root', n * 0.3 + A.pl * 0.5, 0, S(t * 1.2) * 0.06 + cl(-A.turn * 0.07, -0.3, 0.3));
    r('head', -n * 0.12, S(t * 0.6) * 0.06);
    r('tail1', S(t * 2) * 0.1 + n * 0.55 + A.pl * 0.4, 0, S(t * 1.7) * 0.14 + A.yl * 0.4);
    r('tail2', S(t * 2 - 0.7) * 0.14 + n * 0.35, 0, S(t * 1.7 - 0.7) * 0.2 + A.yl * 0.5);
    r('bal', S(t * 1.1) * 0.035 - n * 0.2 - A.pl * 0.5, 0, S(t * 1.3) * 0.05 + A.yl * 0.4);
    const f = S(t * 2.4) * 0.22;
    r('armL', n * 0.4, 0, f + n * 0.2);
    r('armR', n * 0.4, 0, -f - n * 0.2);
    r('legL', S(t * 2.1) * 0.15 + n * 0.5);
    r('legR', S(t * 2.1 + 1.2) * 0.15 + n * 0.5);
    r('wingL', 0, f * -1.1, f * 0.4);
    r('wingR', 0, f * 1.1, f * -0.4);
    for (let i = 0; i < 4; i++) r('skirt' + i, S(t * 1.8 + i * 1.5) * 0.12 + n * 0.4 - A.pl * 0.3, 0, C(t * 1.5 + i) * 0.1 + A.yl * 0.25);
  },
  spirit(A, w, t) {
    const n = cl(A.v / 4.5) * w;
    mv('root', S(t * 0.8) * 0.03, S(t * 1.3) * 0.08 + 0.08 + n * 0.05, 0);
    r('root', n * 0.32 + A.pl * 0.45, 0, S(t * 0.8 + 1) * 0.04 + cl(-A.turn * 0.08, -0.35, 0.35));
    r('chest', 0, S(t * 0.7) * 0.05);
    r('head', -n * 0.24 - A.pl * 0.2, cl(A.turn * 0.07, -0.3, 0.3));
    for (let i = 0; i < 4; i++) r('skirt' + i, S(t * (1.6 + n * 3) + i * 1.6) * (0.16 + n * 0.08) + n * 0.55 - A.pl * 0.4, 0, C(t * 1.4 + i) * 0.13 + A.yl * 0.4);
    r('tail1', n * 0.4 + S(t * 1.7) * 0.1, A.yl * 0.4);
    r('tail2', n * 0.3 + S(t * 1.7 - 0.8) * 0.14, A.yl * 0.5);
    for (let i = 0; i < 2; i++) {
      const q = i ? -1 : 1,
        k = i ? 'R' : 'L';
      r('arm' + k, S(t * 1.2 + q) * 0.12 + n * 0.75, 0, q * (S(t * 1.1) * 0.07 + 0.05 + n * 0.18));
      r('arm' + k + '2', S(t * 1.2 - 0.7 + q) * 0.16 - n * 0.2);
      r('wing' + k, 0, q * S(t * 7) * -0.2, q * S(t * 7) * 0.2);
    }
  },
};
/** kendi kendine kıpırdayan küçük şeyler (yürümezken) */
const DURAN = {
  crab(A, d, t) {
    for (let i = 0; i < 2; i++) {
      const q = i ? -1 : 1,
        k = i ? 'R' : 'L';
      r('arm' + k, S(t * 1.9 + q) * 0.08, S(t * 1.3) * 0.09 * q, 0);
      r('arm' + k + '2', 0, S(t * 2.6 + q) * 0.12 + Math.max(0, S(t * 0.8 + q) - 0.8) * S(t * 20) * 1.2 * d, 0);
    }
    r('hips', S(t * 1.6) * 0.012, 0, S(t * 0.9) * 0.015);
  },
  frog(A, d, t) {
    const b = S(t * 2.4);
    sc('hips', 1 + b * 0.025, 1 - b * 0.02, 1 + b * 0.025);
    sc('chest', 1 + S(t * 4.8) * 0.02, 1, 1 + S(t * 4.8) * 0.03);
  },
  snail(A, d, t) {
    r('neck', S(t * 1.2) * 0.05);
    r('earL', S(t * 1.4) * 0.14, 0, S(t * 1.1) * 0.12);
    r('earR', S(t * 1.3 + 2) * 0.14, 0, S(t * 1.2 + 1) * 0.12);
    r('shell', 0, 0, A.yl * 0.25);
  },
  serpent(A, d, t) {
    r('chest', S(t * 1.5) * 0.02, S(t * 1.1) * 0.09 + A.yl * 0.2, S(t * 1.3) * 0.05);
    r('neck', 0, S(t * 1.1 - 0.6) * 0.1, S(t * 1.3 - 0.5) * 0.07);
    r('neck2', 0, 0, S(t * 1.3 - 1) * -0.09);
    r('tail1', 0, 0, Math.max(0, S(t * 0.7)) * S(t * 26) * 0.05);
  },
  biped(A, d, t) {
    const s = S(t * 0.9) * d;
    r('hips', 0, 0, s * 0.03);
    r('chest', 0, 0, s * -0.035);
    r('armL', S(t * 1.8) * 0.05 * d, 0, (0.05 + S(t * 1.8) * 0.05) * d);
    r('armR', S(t * 1.8 + 0.5) * 0.05 * d, 0, -(0.05 + S(t * 1.8) * 0.05) * d);
  },
  quad(A, d, t) {
    const s = S(t * 0.6) * d;
    r('chest', 0, 0, s * 0.02);
    r('neck', S(t * 1.4) * 0.02 * d, S(t * 0.5) * 0.04 * d);
    for (let i = 0; i < 2; i++) {
      const q = i ? -1 : 1,
        k = i ? 'R' : 'L';
      r('wing' + k, 0, 0, q * (S(t * 1.8) * 0.07 - 0.1 * d));
      r('wing' + k + '2', 0, 0, q * S(t * 1.8 - 0.8) * 0.07);
    }
  },
};
DURAN.hop = DURAN.quad;
/** w: ilerleme ağırlığı */
export function yaratik(A, w, t, dt) {
  const P = A.plan;
  DURAN[P]?.(A, 1 - w, t);
  if (SUREKLI[P]) SUREKLI[P](A, w, t, dt);
  else if (w > 0.002) PLAN[P]?.(A, w, t);
  if (P === 'quad' && w > 0.01 && A.kanUz) kanatCirp(A, w * (0.25 + A.gal * 0.75), A.phase + 1, 0.3 + A.gal * 0.25);
}
