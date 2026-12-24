// Gündelik ve oyun duruşları: binek, kürek, toplama, yemek, mektup, saklanma, sarılma, kartopu, dans...
// Kullanım: aktor.anim.pose = 'bin'. `ust: 1` olanlar yalnız gövdeyi tutar, kişi o sırada yürüyebilir.
// Dışarıdan ayar: A.evre (0..1 döngü evresi; verilmezse kendi saatiyle akar), A.yan (+1 eş solda, -1 sağda), A.guc (0..1 çaba), A.binek (bineğin Animator'ı)
import { elUzat, ayakBas } from './ik.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  mx = Math.max,
  mn = Math.min,
  yum = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)),
  ara = (a, b, x) => yum((x - a) / (b - a)),
  /** a'da başlar, b-c arasında tam, d'de biter */
  nabiz = (x, a, b, c, d) => ara(a, b, x) * (1 - ara(c, d, x));
/** döngü evresi 0..1: dışarıdan verilmişse o, yoksa saat */
const evre = (A, t, sn) => (A.evre != null ? A.evre : (((t / sn) % 1) + 1) % 1);
const nefes = (r, t, k = 1) => {
  const b = S(t * 1.7) * k;
  r('chest', b * 0.012);
  r('head', b * 0.014, S(t * 0.43) * 0.04 * k);
};
/** iki ayağı yere basık tut, kalça dy kadar alçalsın */
const cokus = (r, mv, A, dy, ax = 0.085, zl = 0, zr = 0) => {
  mv('root', 0, -dy, 0);
  ayakBas(r, A, 'L', ax, 0.05, zl, dy, 0.35);
  ayakBas(r, A, 'R', -ax, 0.05, zr, dy, -0.35);
};
/** bağdaş kurmak: yerde, dizler dışa açık */
const bagdas = (r, mv, sc, A) => {
  const d = 0.31;
  mv('root', 0, -d, 0);
  ayakBas(r, A, 'L', -0.05, 0.055, 0.2, d, 1.2, 0.25, 0.35);
  ayakBas(r, A, 'R', 0.05, 0.075, 0.14, d, -1.2, 0.3, 0.35);
  mv('etek', 0, -0.02, 0.09);
  sc('etek', 1.5, 0.42, 1.55);
};
/** tabureye ya da sıraya oturuş (t_dik ile aynı yükseklik) */
const sira = (r, mv, sc) => {
  mv('root', 0, 0.02, -0.02);
  mv('etek', 0, 0, 0.12);
  sc('etek', 1.12, 0.92, 1.75);
  r('legL', -1.42, 0.16, 0.07);
  r('legR', -1.42, -0.16, -0.07);
  r('legL2', 1.36);
  r('legR2', 1.36);
};
export const DURUS = {
  // ---------- yolculuk ----------
  /** binek üstünde: kalça bineğin sırtına gelir. Dizginler elde; tırısta kalkıp oturur, dörtnalda öne eğilir */
  bin(r, mv, sc, t, A) {
    const B = A.binek,
      v = B ? B.speed : A.speed,
      w = mn(1, v * 1.8),
      dn = ara(0.62, 1.0, v),
      q = B ? B.phase : t * (9 + v * 6),
      b = S(q * 2) * 0.5 + 0.5,
      g = S(q + 0.6);
    mv('root', 0, w * ((1 - dn) * b * 0.035 + dn * (g * 0.03 + 0.035)), dn * 0.02);
    r('legL', -1.02 - dn * 0.12, 0, 0.5);
    r('legR', -1.02 - dn * 0.12, 0, -0.5);
    r('legL2', 1.0 + dn * 0.32 + b * 0.08 * w, 0, -0.38);
    r('legR2', 1.0 + dn * 0.32 + b * 0.08 * w, 0, 0.38);
    sc('etek', 1.5, 0.62, 1.55);
    mv('etek', 0, 0.01, 0.05);
    r('hips', -0.04 + w * (1 - dn) * (b - 0.5) * 0.12);
    r('chest', 0.05 + dn * 0.34 + w * (1 - dn) * (0.5 - b) * 0.1 + dn * g * 0.07 + S(t * 1.6) * 0.01, 0, -A.turn * 0.05);
    r('head', -0.02 - dn * 0.3 - dn * g * 0.05, A.turn * 0.12);
    const z = 0.27 + dn * 0.03 + w * g * 0.018,
      y = 0.6 + w * (1 - dn) * (0.5 - b) * 0.03,
      d = A.turn * 0.02;
    elUzat(r, A, 'L', 0.065, y - mx(0, d), z - mx(0, d) * 1.6, 1.1, -0.7, -0.5);
    elUzat(r, A, 'R', -0.065, y + mn(0, d), z + mn(0, d) * 1.6, -1.1, -0.7, -0.5);
  },
  /** kürek: yakala, asıl, bırak, dön. Eller önde birlikte gidip gelir */
  kurek(r, mv, sc, t, A) {
    const q = evre(A, t, 1.9),
      cek = ara(0.04, 0.46, q) - ara(0.56, 1.0, q),
      suda = nabiz(q, 0, 0.06, 0.44, 0.52),
      ez = 1 - cek;
    sira(r, mv, sc);
    r('hips', ez * 0.1 - cek * 0.06);
    r('legL', -0.02 - cek * 0.06);
    r('legR', -0.02 - cek * 0.06);
    r('legL2', -0.42 - cek * 0.2);
    r('legR2', -0.42 - cek * 0.2);
    r('chest', ez * 0.42 - cek * 0.26);
    r('head', -ez * 0.3 + cek * 0.12, S(t * 0.5) * 0.08);
    const y = 0.56 + cek * 0.05 - (1 - suda) * 0.05,
      z = 0.36 - cek * 0.17;
    elUzat(r, A, 'L', 0.13, y, z, 1, -0.4, -0.7);
    elUzat(r, A, 'R', -0.13, y, z, -1, -0.4, -0.7);
    r('hairB', -ez * 0.2 + cek * 0.15);
    r('cape', -ez * 0.2);
  },
  /** yüzme (yüzüstü kulaç yerine kurbağalama: başı hep suyun üstünde) */
  yuzme(r, mv, sc, t, A) {
    const q = evre(A, t, 1.6),
      a = nabiz(q, 0.0, 0.3, 0.42, 0.75),
      k = nabiz(q, 0.35, 0.6, 0.72, 1.0);
    mv('root', 0, 0.12 + S(q * 2 * PI) * 0.03, 0);
    r('hips', 1.05);
    r('chest', 0.12 - a * 0.12);
    r('head', -0.95 - a * 0.12);
    r('legL', -0.35 * k, 0, 0.55 * k);
    r('legR', -0.35 * k, 0, -0.55 * k);
    r('legL2', 1.1 * k);
    r('legR2', 1.1 * k);
    elUzat(r, A, 'L', 0.08 + a * 0.24, 0.84 - a * 0.1, 0.2 - a * 0.04, 1, 0, -0.6);
    elUzat(r, A, 'R', -0.08 - a * 0.24, 0.84 - a * 0.1, 0.2 - a * 0.04, -1, 0, -0.6);
    r('cape', -0.8);
  },
  /** halatla ya da merdivenle tırmanma */
  tirman(r, mv, sc, t, A) {
    const q = evre(A, t, 1.1) * 2 * PI,
      s = S(q);
    r('chest', 0.08, s * 0.1, s * 0.06);
    r('hips', 0, 0, -s * 0.06);
    r('head', -0.3, s * 0.08);
    elUzat(r, A, 'L', 0.09, 0.82 + s * 0.09, 0.2, 1, -0.7, -0.1);
    elUzat(r, A, 'R', -0.09, 0.82 - s * 0.09, 0.2, -1, -0.7, -0.1);
    mv('root', 0, Math.abs(C(q)) * 0.02, 0);
    ayakBas(r, A, 'L', 0.09, 0.13 - s * 0.09, 0.14, 0, 0.7);
    ayakBas(r, A, 'R', -0.09, 0.13 + s * 0.09, 0.14, 0, -0.7);
  },
  // ---------- iş ----------
  /** diz çöküp yerden toplama: uzan, kopar, sepete koy (A.evre 0.45 = kopardığı an) */
  topla(r, mv, sc, t, A) {
    const q = evre(A, t, 1.5),
      u = nabiz(q, 0.05, 0.32, 0.45, 0.62),
      kop = nabiz(q, 0.4, 0.46, 0.5, 0.6),
      koy = nabiz(q, 0.6, 0.76, 0.84, 1.0),
      d = 0.17;
    mv('root', 0, -d - u * 0.015, 0.0);
    ayakBas(r, A, 'L', 0.1, 0.05, 0.13, d + u * 0.015, 0.4);
    ayakBas(r, A, 'R', -0.08, 0.075, -0.16, d + u * 0.015, -0.25, -0.5, 1);
    sc('etek', 1.22, 0.66, 1.45);
    r('hips', 0.1);
    r('chest', 0.52 + u * 0.24 - koy * 0.16 - kop * 0.06, -0.12 * u + koy * 0.24);
    r('head', -0.12 - u * 0.1, 0.1 * koy);
    elUzat(r, A, 'R', -0.07 + koy * 0.13, 0.5 - u * 0.1 + kop * 0.05 + koy * 0.02, 0.24 + u * 0.12 - koy * 0.04, -1, -0.2, -0.5);
    elUzat(r, A, 'L', 0.13, 0.5, 0.2, 1, -0.4, -0.4);
    r('cape', -0.4);
    r('hairB', -0.35);
  },
  /** tencere karıştırma: sağ el kepçeyle döner, sol el kulpta; arada bir koklar */
  karistir(r, mv, sc, t, A) {
    const q = evre(A, t, 1.5) * 2 * PI,
      kk = nabiz(((t * 0.11) % 1) + 0, 0.72, 0.78, 0.9, 0.97);
    r('chest', 0.2 + kk * 0.14, S(q) * 0.06, C(q) * 0.025);
    r('hips', 0, 0, S(q) * 0.02);
    r('head', 0.24 - kk * 0.12, S(q) * 0.05);
    elUzat(r, A, 'R', -0.03 + S(q) * 0.055, 0.6, 0.27 + C(q) * 0.045, -1.1, -0.35, -0.5);
    elUzat(r, A, 'L', 0.16, 0.56, 0.2, 1, -0.5, -0.5);
  },
  /** kepçeden tatma: üfler, tadar, başını sallar */
  tat(r, mv, sc, t, A) {
    const q = evre(A, t, 2.6),
      y = nabiz(q, 0.02, 0.2, 0.62, 0.8),
      on = nabiz(q, 0.62, 0.7, 0.86, 0.95);
    r('chest', 0.06 + y * 0.04);
    r('head', 0.12 * y + on * S(t * 9) * 0.12, 0, on * 0.08);
    elUzat(r, A, 'R', -0.05 - (1 - y) * 0.06, 0.6 + y * 0.2, 0.3, -1.1, -0.5, -0.3);
    elUzat(r, A, 'L', 0.06, 0.58 + y * 0.12, 0.27, 1.1, -0.5, -0.4);
  },
  /** ağır bir şeyi itme (A.guc: çaba) */
  it(r, mv, sc, t, A) {
    const g = A.guc ?? 0.7,
      q = t * 3.4,
      z = S(t * 23) * 0.008 * g;
    r('root', 0.2 + g * 0.12);
    r('chest', 0.12 + z);
    r('head', -0.12 + z, 0, z);
    elUzat(r, A, 'L', 0.13, 0.72, 0.33, 1, -0.8, 0);
    elUzat(r, A, 'R', -0.13, 0.72, 0.33, -1, -0.8, 0);
    mv('root', 0, -0.05, 0);
    r('legL', -0.35 - S(q) * 0.3);
    r('legR', -0.35 + S(q) * 0.3);
    r('legL2', 0.35 + mx(0, C(q)) * 0.45);
    r('legR2', 0.35 + mx(0, -C(q)) * 0.45);
  },
  /** halat çekme: geriye yaslanıp asılır */
  cek(r, mv, sc, t, A) {
    const q = evre(A, t, 1.3),
      a = nabiz(q, 0.05, 0.4, 0.5, 0.95),
      g = A.guc ?? 0.7;
    mv('root', 0, -0.06 - a * 0.02, -0.04 - a * 0.05);
    r('root', -0.12 - a * 0.16 * g);
    ayakBas(r, A, 'L', 0.1, 0.05, 0.2 + a * 0.02, 0.05, 0.4);
    ayakBas(r, A, 'R', -0.1, 0.05, -0.03, 0.05, -0.4);
    r('chest', 0.18 - a * 0.22, -0.22);
    r('head', 0.05 - a * 0.1, 0.2);
    elUzat(r, A, 'L', 0.03, 0.62, 0.34 - a * 0.15, 1, -0.5, -0.6);
    elUzat(r, A, 'R', -0.05, 0.6, 0.24 - a * 0.13, -1, -0.5, -0.6);
  },
  /** iki elle önünde bir şey taşıma (yürürken de olur) */
  tasi(r, mv, sc, t, A) {
    r('chest', -0.08);
    r('head', 0.05);
    elUzat(r, A, 'L', 0.12, 0.6 + S(t * 2) * 0.004, 0.23, 1, -0.6, -0.4);
    elUzat(r, A, 'R', -0.12, 0.6 + S(t * 2) * 0.004, 0.23, -1, -0.6, -0.4);
  },
  /** ocağa ya da feneri canlandırmaya üfleme */
  ufle(r, mv, sc, t, A) {
    const q = evre(A, t, 2),
      al = nabiz(q, 0, 0.32, 0.36, 0.5),
      uf = nabiz(q, 0.42, 0.52, 0.82, 1);
    mv('root', 0, -0.12, 0);
    ayakBas(r, A, 'L', 0.1, 0.05, 0.1, 0.12, 0.4);
    ayakBas(r, A, 'R', -0.09, 0.06, -0.1, 0.12, -0.3);
    sc('etek', 1.18, 0.74, 1.35);
    r('chest', 0.34 - al * 0.2 + uf * 0.16);
    sc('chest', 1 + al * 0.05 - uf * 0.02, 1 + al * 0.04, 1 + al * 0.07 - uf * 0.02);
    r('head', -0.08 - al * 0.12 + uf * 0.02);
    elUzat(r, A, 'L', 0.09, 0.78, 0.28, 1, -0.6, -0.2);
    elUzat(r, A, 'R', -0.09, 0.78, 0.28, -1, -0.6, -0.2);
  },
  // ---------- okuma, fener, bekleyiş ----------
  /** mektup okuma: gözler satırları izler, satır sonunda başa döner */
  mektup(r, mv, sc, t, A) {
    const s = (t * 0.42) % 1,
      x = s < 0.86 ? s / 0.86 : 1 - (s - 0.86) / 0.14,
      sat = ((t * 0.42) % 5) | 0;
    nefes(r, t, 0.6);
    r('chest', 0.05);
    r('head', 0.24 + sat * 0.014, 0.1 - x * 0.2, S(t * 0.6) * 0.03);
    elUzat(r, A, 'L', 0.085, 0.665 + S(t * 1.7) * 0.004, 0.27, 1.1, -0.9, -0.2);
    elUzat(r, A, 'R', -0.085, 0.665 + S(t * 1.7) * 0.004, 0.27, -1.1, -0.9, -0.2);
  },
  /** feneri rüzgârdan sakınma: sağ elde fener göğse yakın, sol avuç siper, omuzlar kapalı */
  siper(r, mv, sc, t, A) {
    const es = S(t * 1.3) * 0.5 + S(t * 3.1 + 1) * 0.5,
      yn = A.yan || 1;
    r('chest', 0.16 + es * 0.02, -0.16 * yn, 0.03 * yn);
    r('head', 0.12 + es * 0.02, 0.24 * yn, 0.04 * yn);
    elUzat(r, A, 'R', -0.05, 0.62, 0.23, -1.1, -0.7, -0.1);
    elUzat(r, A, 'L', 0.075, 0.68 + es * 0.008, 0.27, 1.2, -0.5, 0.1);
    r('lamp', 0.95 + es * 0.05, 0, es * 0.04);
  },
  /** feneri yukarı kaldırıp bakınma (yürürken de olur) */
  fener(r, mv, sc, t, A) {
    r('chest', -0.03, -0.12);
    r('head', -0.06, S(t * 0.7) * 0.28);
    elUzat(r, A, 'R', -0.2, 0.86 + S(t * 1.6) * 0.008, 0.26, -1, -0.7, -0.2);
    r('lamp', 1.75 + S(t * 2.4) * 0.09, 0, S(t * 1.9) * 0.09);
    r('armL', 0, 0, -0.03);
  },
  /** çömelip saklanma; arada bir başını uzatıp bakar */
  saklan(r, mv, sc, t, A) {
    const q = evre(A, t, 4.2),
      bak = nabiz(q, 0.5, 0.6, 0.82, 0.88),
      y = S(ara(0.56, 0.86, q) * 2 * PI) * 0.55 * bak,
      z = S(t * 31) * 0.006 * (1 - bak),
      d = 0.215 - bak * 0.05;
    cokus(r, mv, A, d, 0.1, 0.07, 0.03);
    sc('etek', 1.32, 0.6, 1.4);
    r('hips', 0.12);
    r('chest', 0.6 - bak * 0.24 + z, 0, z);
    r('head', 0.16 - bak * 0.52, y);
    elUzat(r, A, 'L', 0.1, 0.72 - bak * 0.1, 0.24, 1, -0.7, 0.1);
    elUzat(r, A, 'R', -0.1, 0.72 - bak * 0.1, 0.24, -1, -0.7, 0.1);
    r('cape', -0.5);
    r('hairB', -0.5);
  },
  /** parmak ucunda sessizce ilerleme */
  sessiz(r, mv, sc, t, A) {
    const v = S(A.phase);
    mv('root', 0, -0.035, 0);
    r('chest', 0.3, v * 0.08);
    r('head', -0.16, S(t * 1.1) * 0.22);
    elUzat(r, A, 'L', 0.13, 0.66 + v * 0.03, 0.22, 1, -0.8, 0);
    elUzat(r, A, 'R', -0.13, 0.66 - v * 0.03, 0.22, -1, -0.8, 0);
  },
  /** ince kütük ya da ip üstünde denge: kollar iki yanda */
  denge(r, mv, sc, t, A) {
    const k = (A.guc ?? 0.35) * (S(t * 2.3) * 0.6 + S(t * 3.7 + 1) * 0.4);
    r('root', 0, 0, k * 0.1);
    r('chest', 0.05, 0, -k * 0.24);
    r('head', 0.08, 0, k * 0.1);
    r('armL', -0.12, 0, 1.05 - k * 0.5);
    r('armR', -0.12, 0, -1.05 - k * 0.5);
    r('armL2', -0.1, 0, 0.15);
    r('armR2', -0.1, 0, -0.15);
  },
  // ---------- ikili ----------
  /** sarılma: eş tam karşıda (0.42 birim). A.yan başın hangi omza yaslandığı */
  saril(r, mv, sc, t, A) {
    const y = A.yan || 1,
      s = S(t * 1.5) * 0.015,
      p = Math.abs(S(t * 3.2)) * nabiz((t * 0.3) % 1, 0.2, 0.3, 0.6, 0.7);
    r('root', 0.05, 0, s);
    r('chest', 0.1);
    r('head', 0.06, 0.12 * y, 0.26 * y);
    elUzat(r, A, 'L', 0.11 - (y > 0 ? 0.03 : 0), 0.74 + (y > 0 ? 0.06 : -0.06), 0.32, 1.3, -0.1, 0.1);
    elUzat(r, A, 'R', -0.11 + (y > 0 ? 0 : 0.03), 0.74 + (y > 0 ? -0.06 : 0.06) - p * 0.03, 0.32 - p * 0.02, -1.3, -0.1, 0.1);
  },
  /** el ele: eşin olduğu yana (A.yan) kol uzanır; yürürken de olur, eller birlikte sallanır */
  elele(r, mv, sc, t, A) {
    const y = A.yan || 1,
      n = y > 0 ? 'L' : 'R',
      v = mn(1, A.speed * 2.5),
      s = S(v > 0.05 ? A.phase : t * 1.6) * (0.03 + v * 0.06);
    elUzat(r, A, n, 0.265 * y, 0.49, 0.03 + s, 1.0 * y, -0.6, -0.5);
    r('head', 0, 0.16 * y * nabiz((t * 0.13) % 1, 0.3, 0.38, 0.62, 0.7));
  },
  /** çakmak için el havada bekler (vuruşun kendisi: anim.play('cak')) */
  cak(r, mv, sc, t, A) {
    const b = Math.abs(S(t * 3)) * 0.02;
    nefes(r, t);
    r('chest', 0.02, 0.2);
    r('head', -0.04, -0.1);
    elUzat(r, A, 'R', -0.13, 0.98 + b, 0.2, -1, -0.5, -0.2);
    r('armL', -0.05, 0, 0.12);
    r('armL2', -0.5);
  },
  /** el sıkışma */
  tokalas(r, mv, sc, t, A) {
    const s = S(t * 7) * 0.02 * nabiz((t * 0.35) % 1, 0.05, 0.12, 0.5, 0.65);
    nefes(r, t);
    r('chest', 0.08, 0.14);
    r('head', 0.02);
    elUzat(r, A, 'R', -0.02, 0.6 + s, 0.33, -1, -0.8, -0.3);
  },
  // ---------- oyun ----------
  /** kartopu elde, nişan alır (atış: anim.play('kartopu')) */
  kartopu(r, mv, sc, t, A) {
    const b = S(t * 5) * 0.012;
    r('hips', 0, -0.22);
    r('chest', -0.05 + b, -0.28);
    r('head', 0.02, 0.44);
    elUzat(r, A, 'R', -0.26, 0.9 + b, -0.04, -1, -0.6, -0.6);
    elUzat(r, A, 'L', 0.12, 0.72, 0.28, 1, -0.7, 0);
    mv('root', 0, -0.02 + b, 0);
    ayakBas(r, A, 'L', 0.09, 0.05, 0.1, 0.02 - b);
    ayakBas(r, A, 'R', -0.1, 0.05, -0.1, 0.02 - b);
  },
  /** sevinç dansı: iki yana zıplaya zıplaya, kollar havada, arada bir tam tur */
  dans(r, mv, sc, t, A) {
    const q = evre(A, t, 0.56) * PI * 1 + ((t / 0.56) | 0) * (A.evre != null ? 0 : PI),
      b = Math.abs(S(q)),
      y = S(q),
      tur = ((t / 0.56) % 8) / 8,
      d = ara(0.75, 1, tur) * 2 * PI,
      ez = mx(0, 1 - b * 4);
    mv('root', y * 0.05, b * 0.09, 0);
    r('root', 0, d);
    sc('root', 1 + ez * 0.04, 1 - ez * 0.07, 1 + ez * 0.04);
    r('hips', 0, y * 0.14, y * 0.09);
    r('chest', 0.03, -y * 0.2, -y * 0.13);
    r('head', -0.06, 0, y * 0.14);
    r('armL', -0.5, 0, 1.75 + y * 0.35);
    r('armR', -0.5, 0, -1.75 + y * 0.35);
    r('armL2', -0.75 + b * 0.3, 0, 0.35);
    r('armR2', -0.75 + b * 0.3, 0, -0.35);
    r('legL', -mx(0, y) * 0.75, 0, 0.1);
    r('legL2', mx(0, y) * 0.95);
    r('legR', -mx(0, -y) * 0.75, 0, -0.1);
    r('legR2', mx(0, -y) * 0.95);
    r('cape', b * 0.3);
    r('hairB', b * 0.25);
  },
  // ---------- dinlenme ----------
  /** yerde bağdaş kurup oturma */
  bagdas(r, mv, sc, t, A) {
    bagdas(r, mv, sc, A);
    nefes(r, t);
    r('chest', 0.05);
    r('head', 0.02, S(t * 0.4) * 0.18);
    elUzat(r, A, 'L', 0.17, 0.48, 0.2, 1, -0.4, -0.5);
    elUzat(r, A, 'R', -0.17, 0.48, 0.2, -1, -0.4, -0.5);
  },
  /** bağdaşta çay: üfler, yudumlar, "oh" der, bardağı indirir */
  cay(r, mv, sc, t, A) {
    bagdas(r, mv, sc, A);
    icim(r, mv, sc, t, A);
  },
  /** taburede, sırada çay */
  t_cay(r, mv, sc, t, A) {
    sira(r, mv, sc);
    icim(r, mv, sc, t, A);
  },
  /** sırt üstü uzanıp yıldızlara bakma */
  uzan(r, mv, sc, t, A) {
    const b = S(t * 1.3) * 0.012;
    mv('root', 0, 0.16, 0.2);
    r('root', -1.5);
    r('chest', b, 0, 0);
    r('head', 0.16, S(t * 0.3) * 0.16);
    r('legL', -0.62, 0, 0.05);
    r('legL2', 1.05);
    r('legR', -0.12, 0, -0.06);
    r('legR2', 0.12);
    elUzat(r, A, 'L', 0.13, 0.92, -0.13, 1, 0.5, 0.2);
    elUzat(r, A, 'R', -0.13, 0.92, -0.13, -1, 0.5, 0.2);
  },
  /** diz çöküp bir yareni okşama */
  oksa(r, mv, sc, t, A) {
    const q = evre(A, t, 1.15),
      s = S(q * 2 * PI),
      d = 0.17,
      Y = A.oksaY ?? 0.52,
      Z = A.oksaZ ?? 0.36;
    mv('root', 0, -d, 0);
    ayakBas(r, A, 'L', 0.1, 0.05, 0.13, d, 0.4);
    ayakBas(r, A, 'R', -0.08, 0.075, -0.16, d, -0.25, -0.5, 1);
    sc('etek', 1.22, 0.66, 1.45);
    r('chest', 0.26, 0.12 + s * 0.03, -0.03);
    r('head', 0.04, -0.06, 0.1 + s * 0.03);
    elUzat(r, A, 'R', -0.02 + s * 0.05, Y + d * 0.9 + C(q * 2 * PI) * 0.025, Z + s * 0.03, -1, -0.5, -0.3);
    elUzat(r, A, 'L', 0.12, 0.5, 0.2, 1, -0.5, -0.4);
  },
  /** ayakta okşama: boylu yarenler için */
  oksaA(r, mv, sc, t, A) {
    const q = evre(A, t, 1.15),
      s = S(q * 2 * PI);
    nefes(r, t);
    r('chest', 0.06, 0.16 + s * 0.03);
    r('head', -0.08, -0.1, 0.08);
    elUzat(r, A, 'R', -0.03 + s * 0.05, (A.oksaY ?? 0.8) + C(q * 2 * PI) * 0.03, A.oksaZ ?? 0.32, -1, -0.5, -0.3);
    r('armL', -0.1, 0, 0.02);
    r('armL2', -0.3);
  },
  // ---------- ayakta bekleyiş ----------
  kolBagla(r, mv, sc, t, A) {
    nefes(r, t);
    r('chest', -0.02);
    elUzat(r, A, 'L', -0.075, 0.645, 0.2, 1.1, -0.6, 0.1);
    elUzat(r, A, 'R', 0.075, 0.615, 0.215, -1.1, -0.6, 0.1);
  },
  elBelde(r, mv, sc, t, A) {
    nefes(r, t);
    r('chest', -0.04);
    elUzat(r, A, 'L', 0.165, 0.535, 0.03, 1.2, -0.1, -0.5);
    elUzat(r, A, 'R', -0.165, 0.535, 0.03, -1.2, -0.1, -0.5);
  },
  /** soğukta büzülme: kollarını ovuşturur, titrer */
  usu(r, mv, sc, t, A) {
    const z = S(t * 38) * 0.008,
      o = S(t * 6) * 0.03;
    mv('root', z * 0.5, -0.012, 0);
    r('chest', 0.16 + z, 0, z);
    r('head', 0.12, 0, z * 2);
    elUzat(r, A, 'L', -0.11, 0.66 + o, 0.17, 1, -0.7, 0.3);
    elUzat(r, A, 'R', 0.11, 0.64 - o, 0.185, -1, -0.7, 0.3);
    r('legL', 0, 0, -0.05);
    r('legR', 0, 0, 0.05);
  },
};
/** çay içişi: 9 sn'lik döngü */
function icim(r, mv, sc, t, A) {
  const q = evre(A, t, 9),
    al = nabiz(q, 0.06, 0.16, 0.42, 0.52),
    uf = nabiz(q, 0.14, 0.18, 0.26, 0.3),
    yu = nabiz(q, 0.29, 0.34, 0.4, 0.45),
    oh = nabiz(q, 0.5, 0.56, 0.7, 0.8);
  r('chest', 0.05 - oh * 0.08 - yu * 0.03 + S(t * 1.7) * 0.01);
  r('head', 0.06 + uf * 0.08 - yu * 0.22 - oh * 0.06, S(t * 0.37) * 0.16 * (1 - al), oh * 0.08);
  elUzat(r, A, 'R', -0.09 + al * 0.05, 0.56 + al * 0.215 + yu * 0.025, 0.24 + al * 0.05, -1.1, -0.6, -0.2);
  elUzat(r, A, 'L', 0.09 - al * 0.03, 0.54 + al * 0.12, 0.23 + al * 0.02, 1.1, -0.6, -0.3);
}
for (const k of ['tasi', 'siper', 'fener', 'denge', 'elele', 'cak', 'kolBagla', 'elBelde', 'usu', 'sessiz', 'mektup', 'tokalas']) DURUS[k].ust = 1;
for (const k of ['saril']) DURUS[k].goz = 3;
for (const k of ['dans', 'oksa', 'oksaA']) DURUS[k].goz = 3;
