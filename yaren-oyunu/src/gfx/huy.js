// Beklerken kendiliğinden yapılan küçük hareketler. Yarenler koklar, kaşınır, esner, uyuklar; kişiler yaşına ve yapısına göre oyalanır
import { r, mv, oku, S, PI, P2, cl, ease, ss, pulse as nb } from './kemik.js';
import { g } from './govde.js';
import { elUzat } from './ik.js';
/** eli gövdeye göre bir noktaya götürür; kolun o ana dek birikmiş açısı w kadar silinir */
export function el(A, s, x, y, z, w, px, py, pz) {
  if (w < 0.002) return;
  for (const n of ['arm' + s, 'arm' + s + '2']) r(n, -oku(n) * w, -oku(n, 1) * w, -oku(n, 2) * w);
  elUzat(r, A, s, x, y, z, px, py, pz, w);
}
const YAREN = {
  /** kulak kabartıp iki yana bakar, başını yana eğer */
  look(A, q, at, h) {
    const y = S(q * P2) * 0.7;
    g.by = y * h;
    g.bas = S(q * PI * 4) * 0.05 * h - 0.05 * h;
    g.bz = nb(q, 0.36, 0.46, 0.56, 0.66) * 0.3;
    g.kulak = 0.18 * h;
    g.yat = y * 0.03 * h;
  },
  /** baştan kuyruğa dalga dalga silkinir */
  shake(A, q, at, h) {
    const k = S(at * 42) * h * (1 - q * 0.3);
    g.yat = k * 0.13;
    g.y = -0.03 * h;
    g.bz = S(at * 42 + 0.9) * 0.26 * h;
    g.kuyS = S(at * 42 - 1.6) * 0.55 * h;
    g.kan = 0.45 * h + k * 0.3;
    g.yan = 0.3 * h + k * 0.2;
    g.goz = q < 0.8 ? 2 : 0;
    r('earL', 0, 0, S(at * 42) * 0.4 * h);
    r('earR', 0, 0, S(at * 42) * 0.4 * h);
  },
  /** burnunu yere indirip iz sürer */
  sniff(A, q, at, h) {
    const kis = Math.max(0, S(at * 15)) * h;
    g.pit = 0.24 * h;
    g.bas = 0.5 * h + kis * 0.07;
    g.by = S(at * 2.6) * 0.32 * h;
    g.y = -0.05 * h;
    g.kulak = 0.1 * h;
    g.kuyS = S(at * 6) * 0.2 * h;
    g.kol = -0.3 * h;
  },
  /** arka ayağıyla kulağının dibini kaşır */
  scratch(A, q, at, h) {
    const k = S(at * 32) * h;
    if (A.plan === 'quad' || A.plan === 'hop') {
      g.pit = -0.26 * h;
      g.y = -0.07 * h;
      g.yat = 0.13 * h;
      r('legBR', -1.15 * h + k * 0.17, 0, -0.3 * h);
      r('legBR2', -0.2 * h);
      g.bas = 0.2 * h;
      g.by = -0.4 * h;
      g.bz = -0.35 * h + k * 0.05;
    } else {
      g.sagKol = 2.3 * h;
      g.sagDir = 0.9 * h + k * 0.2;
      g.bz = -0.22 * h;
      g.yat = 0.04 * h;
    }
    g.goz = q > 0.15 && q < 0.85 ? 3 : 0;
  },
  /** önce ön ayaklarını uzatıp gerinir, sonra dikilir; esner */
  stretch(A, q, at) {
    const a = nb(q, 0, 0.24, 0.5, 0.66),
      b = nb(q, 0.56, 0.72, 0.84, 1),
      esne = nb(q, 0.16, 0.3, 0.48, 0.62);
    if (A.plan === 'quad' || A.plan === 'hop') {
      g.pit = 0.36 * a - 0.12 * b;
      g.z = -0.1 * a + 0.04 * b;
      g.y = -0.04 * a + 0.02 * b;
      g.bas = -0.6 * a - 0.15 * b;
      g.kuy = 0.5 * a;
    } else {
      g.kol = 2.5 * a;
      g.yan = 0.35 * a + 0.5 * b;
      g.kan = 1.0 * a;
      g.ez = -0.35 * a;
      g.y = 0.02 * a;
      g.bas = -0.3 * a;
      g.yat = S(q * P2 * 1.5) * 0.08 * a;
    }
    g.agiz = esne > 0.35 ? 1 : 0;
    g.goz = esne > 0.25 ? 2 : 0;
  },
  hop2(A, q, at) {
    const s = Math.abs(S(q * P2)),
      yer = Math.max(0, 1 - s * 4) * (q > 0.04 && q < 0.96 ? 1 : 0);
    g.y = s * 0.16;
    g.hv = cl(s * 2 - 0.3) * 0.8;
    g.ez = yer * 0.5 - s * 0.1;
    g.kan = s * 0.9;
    g.kol = s * 0.8;
    g.yan = s * 0.5;
    g.kulak = s * 0.3;
    g.goz = 3;
  },
  /** kuyruğunun peşinde bir tur döner */
  kuyruk(A, q, at, h) {
    const d = P2 * ease(cl((q - 0.16) / 0.68));
    g.don = d * (A.huyNo % 2 ? 1 : -1);
    g.by = (A.huyNo % 2 ? 0.7 : -0.7) * h;
    g.kuyS = (A.huyNo % 2 ? 1 : -1) * 0.7 * h;
    g.y = Math.abs(S(at * 11)) * 0.06 * h;
    g.goz = 3;
    g.agiz = q > 0.3 && q < 0.8 ? 3 : 0;
  },
  /** ön patisini yalar, yüzünü siler */
  yalan(A, q, at, h) {
    const k = S(at * 9) * h;
    g.pit = -0.1 * h;
    g.y = -0.04 * h;
    g.on = h * (0.95 + k * 0.12);
    g.sagKol = 1.9 * h;
    g.sagDir = 1.0 * h + k * 0.2;
    g.bas = 0.3 * h + k * 0.09;
    g.by = -0.18 * h;
    g.bz = -0.12 * h;
    g.goz = 2;
  },
  /** kuş tüylerini gagasıyla düzeltir */
  tuy(A, q, at, h) {
    const y = A.huyNo % 2 ? 1 : -1;
    g.by = y * 1.05 * h;
    g.bas = 0.35 * h + Math.max(0, S(at * 17)) * 0.13 * h;
    g.bz = y * -0.15 * h;
    g.yat = y * -0.05 * h;
    r(y > 0 ? 'wingL' : 'wingR', 0, 0, y * (0.3 + S(at * 17) * 0.05) * h);
    g.goz = 2;
  },
  /** ayakta uyuklar: başı ağır ağır düşer, birden uyanır */
  uyukla(A, q, at) {
    const d = ss(0.05, 0.72, q) * (1 - ss(0.76, 0.81, q)),
      u = nb(q, 0.77, 0.82, 0.86, 1);
    g.bas = 0.5 * d + S(at * 2.2) * 0.04 * d - 0.28 * u;
    g.bz = 0.2 * d;
    g.y = -0.07 * d + 0.05 * u;
    g.pit = 0.08 * d;
    g.kulak = -0.35 * d + 0.35 * u;
    g.goz = q < 0.77 ? (d > 0.25 ? 2 : 1) : 0;
    g.agiz = u > 0.4 ? 4 : 0;
  },
  esne(A, q, at) {
    const h = nb(q, 0.08, 0.36, 0.62, 0.86);
    g.bas = -0.42 * h;
    g.pit = -0.08 * h;
    g.gog = 0.07 * h;
    g.kulak = -0.35 * h;
    g.yan = 0.2 * h;
    g.agiz = h > 0.3 ? 1 : 0;
    g.goz = h > 0.2 ? 2 : 0;
  },
};
/** üşüme: büzülür, tir tir titrer */
YAREN.titre = (A, q, at, h) => {
  g.x = S(at * 58) * 0.007 * h;
  g.ez = 0.22 * h;
  g.y = -0.04 * h;
  g.bas = 0.16 * h;
  g.bz = S(at * 58) * 0.02 * h;
  g.kulak = -0.35 * h;
  g.kuy = -0.35 * h;
  g.kan = -0.1 * h;
  g.goz = (at * 0.8) % 1 > 0.5 ? 2 : 1;
  g.agiz = S(at * 30) > 0 ? 4 : 2;
};
YAREN.shift = YAREN.look;
YAREN.talk = YAREN.look;
const KISI = {
  /** etrafa bakınır: önce gözü ve başı, ardından omuzları döner */
  look(A, q, at, h) {
    const y = S(q * P2) * 0.72,
      y2 = S(q * P2 - 0.55) * 0.3;
    g.by = y * h;
    g.bas = -0.06 * h + S(q * PI * 4) * 0.05 * h;
    r('chest', 0, y2 * h);
    r('hips', 0, y2 * 0.35 * h);
  },
  /** elini beline koyup ağırlığını bir bacağına verir */
  shift(A, q, at, h) {
    g.yat = 0.05 * h;
    g.x = 0.022 * h;
    g.y = -0.004 * h;
    g.by = 0.28 * S(q * PI) * h;
    g.bz = -0.07 * h;
    r('chest', 0, 0.06 * h, -0.07 * h);
    el(A, 'R', -0.15 - A.fat * 0.03, 0.5, 0.045, h, -1, 0.1, -0.35);
  },
  /** iki kolunu kaldırıp gerinir, esner, yana eğilir */
  stretch(A, q, at) {
    const h = nb(q, 0.04, 0.3, 0.7, 0.96),
      y = S(q * P2 * 1.5) * h;
    g.y = 0.014 * h;
    g.pit = -0.12 * h;
    g.bas = -0.22 * h;
    r('chest', 0, 0, y * 0.12);
    el(A, 'L', 0.1, 1.06, -0.02, h, 1, 0.2, -0.3);
    el(A, 'R', -0.1, 1.06, -0.02, h, -1, 0.2, -0.3);
    g.agiz = h > 0.35 && q < 0.66 ? 1 : 0;
    g.goz = h > 0.3 ? 2 : 0;
  },
  /** fenerini gözünün önüne kaldırıp bakar, camını siler */
  fener(A, q, at, h) {
    const k = nb(q, 0.3, 0.4, 0.66, 0.76),
      s = S(at * 13) * 0.018 * k;
    g.bas = 0.16 * h;
    g.by = -0.16 * h;
    g.pit = 0.02 * h;
    el(A, 'R', -0.09, 0.79, 0.2, h, -1, -0.8, -0.1);
    el(A, 'L', -0.03 + s, 0.66 + s, 0.24, k, 1, -0.6, 0);
    g.goz = q > 0.74 && q < 0.93 ? 3 : 0;
    g.agiz = q > 0.7 ? 3 : 0;
  },
  /** yanındaki yarenine bakıp gülümser, elini uzatır */
  yaren(A, q, at, h) {
    const y = cl(A.bakY || 0, -1.5, 1.5),
      s = y < 0 ? 'R' : 'L',
      k = nb(q, 0.24, 0.42, 0.66, 0.84),
      d = y < 0 ? -1 : 1;
    g.by = y * 0.75 * h;
    g.bas = 0.3 * h;
    g.bz = d * -0.1 * h;
    r('chest', 0.12 * h, y * 0.25 * h);
    el(A, s, d * 0.24, 0.5 + S(at * 9) * 0.015, 0.16, k, d, 0, -0.5);
    g.goz = q > 0.2 && q < 0.88 ? 3 : 0;
    g.agiz = 3;
  },
  /** ellerini arkasında bağlayıp topuklarında sallanır */
  topuk(A, q, at, h) {
    const s = S(at * 3.4);
    g.y = Math.max(0, s) * 0.012 * h;
    g.pit = s * 0.05 * h - 0.04 * h;
    g.bas = -0.06 * h;
    g.bz = S(at * 1.7) * 0.07 * h;
    el(A, 'L', 0.03, 0.47, -0.145, h, 1, 0, -0.4);
    el(A, 'R', -0.03, 0.46, -0.15, h, -1, 0, -0.4);
  },
  /** omzunu ve yenini silkeler */
  silk(A, q, at, h) {
    const k = Math.abs(S(at * 10)) * nb(q, 0.2, 0.3, 0.7, 0.82);
    g.by = 0.45 * h;
    g.bas = 0.16 * h;
    r('chest', 0, 0.08 * h, 0.04 * h);
    el(A, 'R', 0.115 + k * 0.03, 0.72 - k * 0.09, 0.09, h, -1, -0.7, 0.3);
  },
  /** ensesini kaşır, düşünür */
  ense(A, q, at, h) {
    g.by = 0.2 * h;
    g.bas = 0.08 * h;
    g.bz = -0.16 * h;
    el(A, 'R', -0.12, 0.96 + S(at * 15) * 0.012 * h, -0.1, h, -1, 0.35, 0.1);
    g.goz = q > 0.4 && q < 0.6 ? 2 : 0;
  },
  /** sakalını sıvazlar */
  sakal(A, q, at, h) {
    const k = S(at * 4) * 0.5 + 0.5;
    g.bas = 0.08 * h;
    g.by = 0.12 * S(q * PI * 3) * h;
    el(A, 'L', 0.03, 0.86 - k * 0.1, 0.19 + k * 0.02, h, 0.9, -0.8, 0.1);
    g.goz = q > 0.35 && q < 0.7 ? 1 : 0;
  },
  /** elini beline dayayıp doğrulur, "of" der */
  bel(A, q, at, h) {
    g.pit = -0.2 * h;
    g.bas = -0.1 * h;
    g.y = 0.01 * h;
    el(A, 'L', 0.075, 0.5, -0.11, h, 1, 0.1, -0.6);
    g.goz = h > 0.5 && q < 0.7 ? 2 : 0;
    g.agiz = h > 0.4 && q < 0.7 ? 4 : 0;
  },
  /** göbeğine pat pat vurur */
  gobek(A, q, at, h) {
    const k = Math.max(0, S(at * 9)) * 0.022;
    g.pit = -0.07 * h;
    g.bas = 0.1 * h;
    const z = 0.15 + A.fat * 0.06;
    el(A, 'L', 0.07, 0.55, z + k, h, 1, -0.4, -0.2);
    el(A, 'R', -0.07, 0.56, z + k, h, -1, -0.4, -0.2);
    g.goz = 3;
    g.agiz = 3;
  },
  /** çocuk yerinde duramaz: iki sekiş ve bir dönüş */
  sek(A, q, at, h) {
    const s = Math.abs(S(q * PI * 3));
    g.y = s * 0.09;
    g.hv = cl(s * 1.6 - 0.2) * 0.7;
    g.don = S(q * PI * 3) * 0.25 * h;
    g.kol = 0.3 * s;
    g.yan = 0.7 * s;
    g.bz = S(q * PI * 3) * 0.12;
    g.goz = 3;
    g.agiz = 3;
  },
  /** göğe bakıp derin bir nefes alır */
  nefes(A, q, at) {
    const h = nb(q, 0, 0.36, 0.6, 1);
    g.gog = 0.05 * h;
    g.pit = -0.08 * h;
    g.bas = -0.24 * h;
    g.yan = 0.16 * h;
    g.goz = h > 0.5 ? 2 : 0;
  },
  /** üşüme: kollarını ovuşturur, omuzlarını kaldırıp titrer */
  titre(A, q, at, h) {
    const s = S(at * 9) * 0.03,
      z = 0.15 + (A.kadin ? 0.05 : 0) + (A.fat || 0) * 0.04;
    mv('armL', 0, 0.024 * h, 0);
    mv('armR', 0, 0.024 * h, 0);
    g.x = S(at * 52) * 0.004 * h;
    g.y = -0.012 * h;
    g.pit = 0.07 * h;
    g.bas = 0.13 * h;
    el(A, 'L', -0.1, 0.62 + s, z, h, 0.8, -0.8, -0.1);
    if (A.ix.lamp === undefined && !A.asa) el(A, 'R', 0.1, 0.58 - s, z + 0.015, h, -0.8, -0.8, -0.1);
    g.goz = (at * 0.7) % 1 > 0.55 ? 2 : 0;
    g.agiz = S(at * 26) > 0 ? 4 : 2;
  },
  talk(A, q, at, h) {
    el(A, 'R', -0.13, 0.66 + S(at * 9) * 0.03, 0.2, h, -1, -0.7, -0.2);
    g.bas = S(at * 8) * 0.05 * h;
  },
};
Object.assign(KISI, { shake: KISI.silk, sniff: KISI.nefes, scratch: KISI.ense, hop2: KISI.sek, esne: KISI.stretch });
/** hareketin süresi (saniye) */
export const SURE = {
  look: 2.6,
  shake: 0.95,
  sniff: 2.2,
  scratch: 1.7,
  stretch: 2.3,
  hop2: 0.8,
  kuyruk: 1.3,
  yalan: 2.1,
  tuy: 1.9,
  uyukla: 4.6,
  esne: 1.8,
  shift: 3.4,
  fener: 3,
  yaren: 2.8,
  topuk: 4,
  silk: 1.9,
  ense: 2.1,
  sakal: 2.8,
  bel: 2.4,
  gobek: 1.9,
  sek: 1.2,
  nefes: 2.8,
  titre: 2.2,
  talk: 1.1,
};
/** kimin beklerken neler yaptığı */
export const BEKLE = {
  quad: ['look', 'shake', 'sniff', 'scratch', 'stretch', 'yalan', 'kuyruk', 'uyukla', 'esne'],
  hop: ['look', 'shake', 'sniff', 'hop2', 'yalan', 'scratch', 'hop2', 'uyukla'],
  biped: ['look', 'shake', 'stretch', 'hop2', 'scratch', 'uyukla', 'esne'],
  bird: ['look', 'shake', 'sniff', 'hop2', 'tuy', 'tuy', 'uyukla'],
  frog: ['look', 'hop2', 'esne'],
  crab: ['look', 'hop2', 'shake'],
  serpent: ['look', 'esne', 'uyukla'],
  snail: ['look', 'esne', 'uyukla'],
  float: ['look', 'shake'],
  spirit: ['look', 'esne'],
  fly: ['look', 'shake'],
  normal: ['look', 'shift', 'stretch', 'topuk', 'silk', 'ense', 'nefes', 'look'],
  hanim: ['look', 'shift', 'nefes', 'silk', 'topuk', 'look'],
  yasli: ['look', 'bel', 'nefes', 'topuk', 'look'],
  cocuk: ['look', 'sek', 'stretch', 'topuk', 'sek', 'ense'],
  iri: ['look', 'gobek', 'stretch', 'shift', 'gobek'],
};
/** sakalı olan yaşlılar */
export const SAKALLI = /^(dede|imam2?|mkhoca|yaprakana_|halit|vefa|asik|reis|balikci|sifaci_)$/;
export function huy(A, n, q, at) {
  g.var = 1;
  const f = (A.plan === 'human' ? KISI : YAREN)[n];
  if (f) f(A, q, at, nb(q, 0, 0.18, 0.82, 1));
}
