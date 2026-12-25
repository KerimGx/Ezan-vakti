// Bir kez oynayan hareketler. Her biri dört evrelidir: hazırlık, vuruş, takip, dönüş.
// Süreler saniye: savaş görselleri (game/moveanim.js) etkilerini DEGME anına göre başlatır
import { g } from './govde.js';
import { el, huy } from './huy.js';
import { r, sc, S, PI, P2, cl, ease, ss, pulse } from './kemik.js';
export const ACT = {
  attack: 0.95,
  cast: 1.05,
  at: 0.95,
  isin: 1.3,
  halka: 1.25,
  yer: 1.1,
  dalga: 1.2,
  gok: 1.3,
  nefes: 2.1,
  guc: 1.1,
  sifa: 1.3,
  kalkan: 1.0,
  lanet: 1.15,
  toz: 1.05,
  girdap: 0.62,
  hurt: 0.75,
  faint: 1.25,
  happy: 1.3,
  roar: 1.1,
  dodge: 0.6,
  guard: 0.75,
  spawn: 0.75,
  zafer: 1.9,
  yenil: 2.2,
  evrim: 1.4,
  sevil: 2.1,
  selamla: 1.2,
  kaldir: 1.4,
  wave: 1.6,
  lift: 1.2,
  scared: 1.5,
  nod: 0.8,
  kartopu: 0.9,
  cak: 0.95,
  takla: 1.15,
};
/** vuruşun rakibe değdiği an (saniye) */
export const DEGME = { attack: 0.42, at: 0.24, isin: 0.45, halka: 0.28, yer: 0.3, dalga: 0.36, gok: 0.55, nefes: 0.75, kartopu: 0.34, cak: 0.36, takla: 0.82 };
/** el boş kalsın diye fener bir anlığına kaybolur */
const fenersiz = (at, d) => {
  const v = 1 - 0.99 * pulse(at, 0, 0.1, d - 0.14, d);
  sc('lamp', v, v, v);
};
const out = t => 1 - (1 - t) ** 3,
  nb = pulse,
  tit = (at, h) => S(at * h);
/** yakın dövüş türleri: c hazırlık, u atılma, h vuruş */
const VUR = {
  /** gövdeyle dalış */
  dal(A, at, c, u, h) {
    g.pit = 0.26 * c - 0.2 * u + 0.28 * h;
    g.bas = 0.2 * c - 0.1 * u + 0.35 * h;
    g.ez = 0.55 * c - 0.5 * u + 0.75 * h;
    g.kan = -0.3 * c + 0.9 * u - 0.4 * h;
    g.kol = -0.6 * c + 0.7 * u + 0.4 * h;
    g.agiz = h > 0.3 ? 1 : 0;
  },
  /** boynuz ya da kafa: baş geri çekilir, sonra çekiç gibi iner */
  kafa(A, at, c, u, h) {
    g.pit = -0.2 * c + 0.1 * u + 0.36 * h;
    g.bas = -0.45 * c + 0.35 * u + 0.62 * h;
    g.ez = 0.4 * c - 0.35 * u + 0.4 * h;
    g.kol = -0.5 * c - 0.4 * h;
    g.kuy = 0.3 * c - 0.2 * h;
    g.goz = 1;
  },
  isir(A, at, c, u, h) {
    g.pit = 0.18 * c - 0.1 * u + 0.18 * h;
    g.bas = 0.15 * c - 0.5 * u + 0.38 * h;
    g.by = tit(at, 38) * 0.3 * h;
    g.bz = tit(at, 38) * 0.14 * h;
    g.ez = 0.45 * c - 0.45 * u + 0.1 * h;
    g.kol = 0.5 * u - 0.3 * h;
    g.agiz = u > 0.2 || at < 0.4 ? 1 : 0;
    g.goz = 1;
  },
  /** pençe ya da yumruk: sağ yan geri çekilir, gövde dönerek iner */
  pence(A, at, c, u, h) {
    g.pit = -0.14 * c - 0.42 * u + 0.24 * h;
    g.don = -0.45 * c - 0.3 * u + 0.5 * h;
    g.on = 0.3 * c + 1 * u - 0.7 * h;
    g.sagKol = -0.7 * c + 1.4 * u + 0.6 * h;
    g.sagYan = 0.6 * c + 0.9 * u - 0.5 * h;
    g.sagDir = 0.7 * c + 0.3 * u;
    g.kol = 0.4 * u;
    g.yat = 0.1 * u - 0.12 * h;
    g.ez = 0.35 * c - 0.3 * u + 0.2 * h;
    g.kan = 0.6 * u;
    g.agiz = h > 0.2 ? 1 : 0;
    g.goz = 1;
  },
  /** kuyruk: ters döner, tam tur atarken kuyruk savrulur */
  kuyruk(A, at, c, u, h) {
    g.don = -0.5 * c + P2 * ease(cl((at - 0.24) / 0.42));
    g.pit = 0.12 * c + 0.1 * h;
    g.kuyS = 0.7 * c - 1.1 * nb(at, 0.28, 0.38, 0.5, 0.75);
    g.kuy = 0.25 * u;
    g.ez = 0.4 * c - 0.2 * h;
    g.kol = 0.6 * u;
    g.yan = 0.5 * u;
    g.goz = 1;
  },
  kanat(A, at, c, u, h) {
    const d = nb(at, 0.36, 0.43, 0.46, 0.56),
      i = nb(at, 0.52, 0.6, 0.62, 0.74);
    g.kan = -0.2 * c + 1.5 * u - 0.7 * d + 1.1 * i;
    g.pit = 0.1 * c - 0.42 * u + 0.12 * d - 0.2 * i;
    g.y = 0.16 * u + 0.12 * i;
    g.hv = Math.max(u, i * 0.8);
    g.ez = 0.4 * c - 0.25 * u;
    g.kol = 1.4 * u - 0.9 * d;
    g.yan = 0.7 * u;
    g.agiz = 1;
  },
  gaga(A, at, c, u, h) {
    const v = Math.max(0, S((at - 0.36) * 24)) * ss(0.86, 0.74, at) * (at > 0.36 ? 1 : 0);
    g.pit = -0.15 * c + 0.12 * u + 0.2 * h + 0.12 * v;
    g.bas = -0.4 * c - 0.25 * u + 0.75 * v;
    g.kan = 0.7 * u + 0.35 * v;
    g.ez = 0.4 * c - 0.4 * u;
    g.agiz = v > 0.4 ? 0 : 1;
  },
  /** zıplayanın çifte tekmesi */
  tekme(A, at, c, u, h) {
    g.pit = 0.2 * c - 0.7 * u - 0.75 * nb(at, 0.34, 0.42, 0.5, 0.66);
    g.y = 0.12 * u + 0.16 * nb(at, 0.3, 0.42, 0.48, 0.68);
    g.hv = Math.max(u, nb(at, 0.3, 0.36, 0.52, 0.7));
    g.ark = nb(at, 0.34, 0.42, 0.5, 0.66);
    g.ez = 0.8 * c - 0.3 * u + 0.5 * nb(at, 0.64, 0.72, 0.76, 0.9);
    g.kulak = -0.5 * u;
  },
  /** kıskaç: iki kol açılıp önde kapanır */
  kiskac(A, at, c, u, h) {
    r('armL', -0.3 * u, 0.55 * (c + u) - 0.75 * h, 0);
    r('armR', -0.3 * u, -0.55 * (c + u) + 0.75 * h, 0);
    r('armL2', 0, -0.3 * h);
    r('armR2', 0, 0.3 * h);
    g.pit = -0.25 * u + 0.2 * h;
    g.ez = 0.5 * c - 0.2 * u + 0.4 * h;
    g.y = 0.05 * u;
  },
  /** art arda üç kesik: gövde bir sağa bir sola savrulur */
  kes(A, at, c, u, h) {
    const k = nb(at, 0.34, 0.39, 0.56, 0.68),
      s = S((at - 0.36) * 36.9 + 1.57) * k;
    g.don = -0.35 * c + 0.42 * s;
    g.yat = -0.16 * s;
    g.pit = -0.12 * c - 0.2 * u + 0.18 * k;
    g.on = 0.7 * u + (0.7 + s * 0.5) * k;
    g.sagKol = -0.6 * c + 1.2 * u + (0.9 + s * 0.8) * k;
    g.sagYan = 0.7 * c + (0.2 - s * 0.9) * k;
    g.kol = 0.4 * u + (0.8 - s * 0.7) * k;
    g.kan = 0.6 * u + (0.4 + s * 0.7) * k;
    g.kuyS = -0.9 * s;
    g.ez = 0.4 * c - 0.4 * u;
    g.goz = 1;
    g.agiz = k > 0.3 ? 1 : 0;
  },
  /** topaç gibi dönerek çarpma */
  firil(A, at, c, u, h) {
    g.don = -0.7 * c + P2 * 2 * ease(cl((at - 0.16) / 0.66));
    g.ez = 0.6 * c - 0.3 * u + 0.4 * h;
    g.pit = 0.15 * h;
    g.yan = 0.9 * (u + h);
    g.kan = 0.6 * (u + h);
  },
};
const HAREKET = {
  attack(A, q, at, o) {
    const c = nb(at, 0, 0.16, 0.2, 0.3),
      u = nb(at, 0.19, 0.29, 0.36, 0.43),
      h = nb(at, 0.37, 0.43, 0.53, 0.86);
    g.goz = 0;
    (VUR[o.tur] || VUR.dal)(A, at, c, u, h);
    g.z += -0.2 * c + 0.05 * u + 0.12 * h;
    g.y -= 0.1 * c;
    if (A.plan !== 'quad' && A.plan !== 'hop') g.hv = Math.max(g.hv, u * 0.7);
    else g.hv = Math.max(g.hv, nb(at, 0.21, 0.27, 0.34, 0.41));
  },
  /** fırlatma: geriye toplanır, kol ya da başla savurur */
  at(A, q, at) {
    const c = nb(at, 0, 0.14, 0.18, 0.26),
      h = nb(at, 0.18, 0.26, 0.36, 0.8),
      t = nb(at, 0.24, 0.3, 0.5, 0.7) * S(at * 82) * 0.3;
    g.z = -0.14 * c + 0.14 * h;
    g.y = -0.07 * c;
    g.pit = -0.26 * c + 0.3 * h + t * 0.12;
    g.bas = -0.4 * c + 0.2 * h + t * 0.25;
    g.don = 0.3 * c - 0.18 * h;
    g.ez = 0.35 * c - 0.3 * nb(at, 0.18, 0.24, 0.26, 0.36);
    g.sagKol = -0.9 * c + 1.7 * h;
    g.sagYan = 0.8 * c;
    g.sagDir = 0.9 * c - 0.1 * h;
    g.kol = 0.4 * c;
    g.on = 0.7 * h;
    g.kan = 0.7 * c - 0.3 * h;
    g.kuy = 0.35 * h - 0.2 * c;
    g.agiz = at > 0.2 && at < 0.65 ? 1 : 0;
  },
  /** ışın ya da soluk: derin nefes, sonra geri tepen uzun üfleyiş */
  isin(A, q, at) {
    const c = nb(at, 0, 0.32, 0.4, 0.47),
      h = nb(at, 0.42, 0.49, 0.95, 1.22),
      z = S(at * 76) * 0.012 * h;
    g.z = -0.1 * c + 0.06 * h - 0.14 * ss(0.5, 0.95, at) * h;
    g.y = 0.03 * c - 0.06 * h;
    g.pit = -0.3 * c + 0.14 * h;
    g.bas = -0.4 * c + 0.1 * h;
    g.x = z;
    g.gog = 0.12 * c - 0.03 * h;
    g.ez = -0.2 * c + 0.12 * h;
    g.kol = -0.7 * c - 0.5 * h;
    g.yan = 0.5 * c + 0.3 * h;
    g.kan = 0.9 * c + 0.35 * h;
    g.kuy = 0.3 * c;
    g.kulak = -0.4 * h;
    g.goz = c > 0.5 ? 2 : 0;
    g.agiz = h > 0.15 ? 1 : 0;
  },
  /** girdap: kolları açıp döner, rakibi de döndürür */
  halka(A, q, at) {
    const h = nb(at, 0.08, 0.3, 0.8, 1.15),
      c = nb(at, 0, 0.1, 0.12, 0.24);
    g.don = -0.5 * c + P2 * (A.agir ? 1 : 2) * ease(cl((at - 0.12) / 0.95));
    g.y = -0.06 * c + 0.1 * h;
    g.hv = A.agir ? 0 : h * 0.8;
    g.ez = 0.45 * c - 0.2 * h + 0.5 * nb(at, 1.02, 1.1, 1.12, 1.25);
    g.bas = -0.3 * h;
    g.kol = 0.9 * h;
    g.yan = 1.1 * h;
    g.kan = 0.9 * h;
    g.kuy = 0.3 * h;
    g.goz = h > 0.4 ? 3 : 0;
    g.agiz = h > 0.4 ? 1 : 0;
  },
  /** yer sarsma: şahlanır, bütün ağırlığıyla iner */
  yer(A, q, at) {
    const c = nb(at, 0, 0.18, 0.23, 0.31),
      h = nb(at, 0.27, 0.32, 0.46, 0.92),
      sek = Math.max(0, S((at - 0.36) * 15)) * nb(at, 0.36, 0.4, 0.5, 0.8);
    g.pit = -0.85 * c + 0.26 * h - 0.06 * sek;
    g.y = 0.14 * c - 0.1 * h + 0.05 * sek;
    g.hv = A.plan === 'quad' ? 0 : c;
    g.ez = -0.4 * c + 0.85 * h;
    g.bas = -0.25 * c + 0.3 * h;
    g.kol = 2.6 * c + 0.3 * h;
    g.dir = 0.3 * c;
    g.kan = 1.2 * c - 0.3 * h;
    g.kuy = 0.3 * h;
    g.on = 0.25 * c;
    g.goz = 1;
    g.agiz = 1;
  },
  /** dalga: geriye yaslanır, iki yanı kaldırıp öne savurur */
  dalga(A, q, at) {
    const c = nb(at, 0, 0.2, 0.24, 0.34),
      u = nb(at, 0.2, 0.34, 0.42, 0.56),
      h = nb(at, 0.4, 0.54, 0.72, 1.1);
    g.y = -0.12 * c + 0.08 * u - 0.04 * h;
    g.z = -0.14 * c - 0.04 * u + 0.18 * h;
    g.pit = 0.22 * c - 0.5 * u + 0.3 * h;
    g.bas = 0.25 * c - 0.35 * u + 0.1 * h;
    g.ez = 0.6 * c - 0.45 * u + 0.25 * h;
    g.kol = -0.7 * c + 2.4 * u + 1.3 * h;
    g.yan = 0.4 * u;
    g.kan = -0.4 * c + 1.4 * u + 0.1 * h;
    g.kuy = -0.3 * c + 0.4 * u;
    g.agiz = u + h > 0.3 ? 1 : 0;
  },
  /** gökten çağırma: başını göğe kaldırıp seslenir, sonra indirir */
  gok(A, q, at) {
    const c = nb(at, 0.02, 0.26, 0.48, 0.57),
      h = nb(at, 0.5, 0.57, 0.72, 1.18);
    g.pit = -0.34 * c + 0.24 * h;
    g.bas = -0.72 * c + 0.4 * h;
    g.y = 0.03 * c - 0.07 * h;
    g.ez = -0.35 * c + 0.45 * h;
    g.kol = 2.7 * c + 0.5 * h;
    g.yan = 0.3 * c;
    g.dir = 0.2 * c;
    g.kan = 1.2 * c - 0.4 * h;
    g.kuy = 0.35 * c;
    g.x = S(at * 60) * 0.006 * c;
    g.agiz = c > 0.3 ? 1 : 0;
    g.goz = c > 0.3 && at < 0.45 ? 2 : 0;
  },
  /** Yaren Nefesi: ışığı içine toplar, titreyerek büyür, patlar */
  nefes(A, q, at) {
    const c = nb(at, 0, 0.3, 0.66, 0.77),
      h = nb(at, 0.7, 0.8, 1.55, 2.05),
      z = S(at * 88) * (0.006 + 0.012 * ss(0.2, 0.7, at));
    g.y = -0.13 * c + 0.03 * h;
    g.z = -0.08 * c + 0.05 * h - 0.3 * ss(0.8, 1.6, at) * h;
    g.x = z * (c + h * 0.8);
    g.pit = 0.2 * c - 0.02 * h;
    g.bas = 0.35 * c - 0.05 * h;
    g.ez = 0.65 * c - 0.3 * nb(at, 0.72, 0.8, 0.84, 1);
    g.kol = 0.9 * c - 0.6 * h;
    g.dir = 1.1 * c;
    g.yan = -0.2 * c + 0.8 * h;
    g.kan = -0.5 * c + 1.15 * h;
    g.kuy = -0.3 * c + 0.35 * h;
    g.kulak = -0.5 * h;
    g.goz = at < 0.66 ? 2 : 0;
    g.agiz = h > 0.1 ? 1 : 0;
  },
  /** güçlenme: çömelir, göğsünü açıp gerinir */
  guc(A, q, at) {
    const c = nb(at, 0, 0.18, 0.26, 0.36),
      h = nb(at, 0.28, 0.42, 0.78, 1.08);
    g.y = -0.12 * c + 0.03 * h;
    g.ez = 0.6 * c - 0.35 * h;
    g.pit = 0.25 * c - 0.28 * h;
    g.bas = 0.3 * c - 0.3 * h;
    g.gog = 0.14 * h;
    g.kol = 0.4 * c + 1.1 * h;
    g.yan = 0.9 * h;
    g.dir = 0.8 * c + 1.7 * h;
    g.kan = -0.3 * c + 1.1 * h;
    g.kuy = 0.4 * h;
    g.x = S(at * 70) * 0.008 * h;
    g.goz = h > 0.3 ? 1 : 2;
    g.agiz = h > 0.3 ? 1 : 0;
  },
  /** şifa: gözlerini yumup hafifçe salınır */
  sifa(A, q, at) {
    const h = nb(at, 0, 0.3, 0.95, 1.3);
    g.y = 0.03 * h;
    g.yat = S(at * 5) * 0.09 * h;
    g.bas = -0.16 * h;
    g.bz = S(at * 5 - 0.5) * 0.14 * h;
    g.gog = 0.05 * h * (0.5 + 0.5 * S(at * 6));
    g.kol = 0.7 * h;
    g.yan = 0.7 * h;
    g.kan = 0.5 * h;
    g.kuyS = S(at * 6) * 0.4 * h;
    g.goz = at < 0.9 ? 2 : 3;
    g.agiz = 3;
  },
  /** kalkan: içine kapanır, sonra dimdik durur */
  kalkan(A, q, at) {
    const c = nb(at, 0, 0.16, 0.5, 0.68),
      h = nb(at, 0.55, 0.68, 0.76, 1);
    g.y = -0.14 * c;
    g.ez = 0.55 * c - 0.3 * h;
    g.pit = 0.24 * c - 0.1 * h;
    g.bas = 0.35 * c - 0.15 * h;
    g.kol = 1.5 * c;
    g.dir = 1.2 * c;
    g.yan = -0.3 * c + 0.3 * h;
    g.kan = -0.5 * c + 0.7 * h;
    g.kulak = -0.6 * c;
    g.goz = c > 0.4 ? 2 : 0;
  },
  /** sinsi bakış: sokulur, başını yana eğer */
  lanet(A, q, at) {
    const h = nb(at, 0, 0.3, 0.8, 1.12);
    g.pit = 0.24 * h;
    g.z = 0.08 * h;
    g.y = -0.06 * h;
    g.bas = -0.15 * h + S(at * 7) * 0.05 * h;
    g.bz = S(at * 4.4) * 0.28 * h;
    g.by = S(at * 4.4 + 1) * 0.15 * h;
    g.kol = 1.2 * h;
    g.dir = 0.4 * h + S(at * 16) * 0.2 * h;
    g.yan = 0.2 * h;
    g.kuyS = S(at * 7) * 0.45 * h;
    g.goz = 1;
    g.agiz = 0;
  },
  /** silkelenip toz saçar */
  toz(A, q, at) {
    const h = nb(at, 0.06, 0.2, 0.62, 0.9),
      k = S(at * 46) * h;
    g.yat = k * 0.16;
    g.bz = S(at * 46 - 0.8) * 0.24 * h;
    g.don = S(at * 23) * 0.12 * h;
    g.y = -0.05 * h;
    g.ez = 0.25 * h;
    g.kan = 0.7 * h + k * 0.35;
    g.yan = 0.5 * h + k * 0.2;
    g.kuyS = S(at * 46 - 2) * 0.6 * h;
    g.goz = h > 0.4 ? 2 : 0;
  },
  cast: (A, q, at) => HAREKET.isin(A, q, at * 1.15),
  roar(A, q, at) {
    const c = nb(at, 0, 0.18, 0.24, 0.36),
      h = nb(at, 0.22, 0.36, 0.78, 1.08);
    g.y = -0.08 * c + 0.03 * h;
    g.z = -0.08 * c + 0.12 * h;
    g.pit = 0.12 * c - 0.2 * h;
    g.bas = 0.3 * c - 0.32 * h + S(at * 66) * 0.03 * h;
    g.by = S(at * 52) * 0.04 * h;
    g.ez = 0.4 * c - 0.3 * h;
    g.gog = 0.08 * h;
    g.kol = 1.2 * h;
    g.yan = 0.7 * h;
    g.dir = 0.8 * h;
    g.kan = -0.2 * c + 1.0 * h;
    g.kuy = 0.35 * h;
    g.kuyS = S(at * 14) * 0.25 * h;
    g.agiz = h > 0.15 ? 1 : 0;
    g.goz = c > 0.5 ? 2 : 0;
  },
  /** girdaba kapılma: ayakları kesilir, fırıl fırıl döner */
  girdap(A, q, at) {
    const h = nb(q, 0, 0.3, 0.8, 1);
    g.y = 0.3 * h * (A.agir ? 0.4 : 1);
    g.hv = h;
    g.don = P2 * 2 * ease(q);
    g.yat = S(at * 16) * 0.22 * h;
    g.kol = 1.2 * h;
    g.yan = 1.0 * h;
    g.kan = 0.8 * h;
    g.kulak = -0.5 * h;
    g.goz = 4;
    g.agiz = 2;
  },
  /** sarsılma. o.g: darbenin ağırlığı (0..1): hafifse irkilir, ağırsa yerden kesilip savrulur */
  hurt(A, q, at, o) {
    const w = o.g ?? 0.4,
      k = (0.55 + w * 0.85) * (A.agir ? 0.75 : 1),
      h = nb(at, 0, 0.07, 0.16 + w * 0.08, 0.75),
      uc = w > 0.45 ? S(cl(at / (0.34 + w * 0.12)) * PI) * (w - 0.25) : 0,
      in_ = nb(at, 0.36 + w * 0.12, 0.44 + w * 0.12, 0.48 + w * 0.12, 0.72);
    g.z = -0.34 * k * h;
    g.x = S(at * 46) * 0.03 * k * (1 - cl(at * 3.4));
    g.y = uc * 0.42 - 0.06 * h - (w > 0.45 ? 0.08 * in_ : 0);
    g.hv = cl(uc * 2.4);
    g.pit = -0.34 * k * h + 0.14 * in_;
    g.don = w > 0.6 ? 0.55 * h * (A.huyNo % 2 ? 1 : -1) : 0.14 * h;
    g.yat = S(at * 13) * 0.1 * k * (1 - q);
    g.ez = 0.75 * nb(at, 0, 0.03, 0.06, 0.16) - 0.25 * nb(at, 0.08, 0.16, 0.2, 0.34) + 0.5 * in_;
    g.bas = -0.35 * k * h + 0.25 * in_;
    g.kol = 0.4 * k * h;
    g.yan = 0.75 * k * h;
    g.kan = 0.8 * k * h;
    g.kuy = -0.2 * h;
    g.kulak = -0.6 * h;
    g.goz = at < 0.5 ? 4 : 1;
    g.agiz = 2;
  },
  /** savunma: siner, darbeyi yayarak karşılar. o.tam: tam zamanında, geri iter */
  guard(A, q, at, o) {
    const h = nb(at, 0, 0.08, 0.36, 0.7),
      i = o.tam ? nb(at, 0.1, 0.2, 0.26, 0.5) : 0,
      d = nb(at, 0.02, 0.1, 0.14, 0.4);
    g.y = -0.12 * h;
    g.z = -0.13 * d + 0.22 * i;
    g.x = S(at * 58) * 0.012 * d;
    g.pit = 0.2 * h - 0.18 * i;
    g.bas = 0.36 * h - 0.3 * i;
    g.ez = 0.5 * h - 0.4 * i;
    g.kol = 1.5 * h;
    g.dir = 1.1 * h - 0.9 * i;
    g.yan = -0.35 * h + 0.6 * i;
    g.kan = -0.55 * h + 1.1 * i;
    g.kulak = -0.5 * h;
    g.goz = i > 0.2 ? 0 : 2;
    g.agiz = i > 0.2 ? 1 : 0;
  },
  /** kaçınma: yana sıçrar, iner, yerine döner. o.yon: 1 ya da -1 */
  dodge(A, q, at, o) {
    const y = o.yon || 1,
      h = nb(at, 0.02, 0.17, 0.3, 0.58),
      c = nb(at, 0, 0.05, 0.06, 0.12);
    g.x = 0.62 * h * y;
    g.y = S(cl((at - 0.04) / 0.2) * PI) * 0.2 + S(cl((at - 0.36) / 0.2) * PI) * 0.08 - 0.08 * c;
    g.hv = nb(at, 0.04, 0.09, 0.18, 0.25);
    g.yat = -0.32 * h * y * (1 - ss(0.2, 0.4, at));
    g.ez = 0.4 * c + 0.4 * nb(at, 0.22, 0.27, 0.3, 0.4);
    g.kan = 0.8 * g.hv;
    g.yan = 0.6 * h;
  },
  /** yorulup yıkılma: sendeler, dizleri çözülür, yana devrilir, hafifçe seker */
  faint(A, q, at) {
    const P = A.plan,
      c = nb(at, 0, 0.12, 0.2, 0.42),
      sal = S(at * 9) * nb(at, 0.05, 0.2, 0.3, 0.5),
      d = ease(cl((at - 0.32) / 0.34)),
      sek = at > 0.66 ? S(cl((at - 0.66) / 0.24) * PI) * 0.06 : 0;
    g.goz = at < 0.36 ? 4 : 2;
    g.agiz = 2;
    g.bas = 0.3 * d - 0.25 * c;
    g.kulak = -0.6 * d;
    if (/^(quad|hop|biped|bird|crab|human|frog|snail|serpent)$/.test(P)) {
      const en = P === 'human' ? 0.16 : A.genis * 0.42,
        yuk = P === 'human' ? 1 : 0.55 + A.uzun * 0.45;
      g.yat = sal * 0.14;
      g.z = -0.12 * c;
      g.pit = -0.18 * c;
      g.y = -0.05 * c;
      if (P === 'serpent' || P === 'snail') {
        g.pit += 1.1 * d - sek;
        g.ez = 0.35 * d;
      } else {
        g.hv = d * 0.75;
        g.x = (-0.18 * d) / yuk;
        g.y += (en * 0.5 * d + sek) / yuk;
        r('root', 0, 0, d * 1.42 - sek);
      }
      g.kol = 0.4 * d;
      g.yan = 0.35 * d;
      g.kan = -0.25 * d;
    } else {
      const yer = Math.min(0.75, A.uzun * 0.34) / (0.55 + A.uzun * 0.45);
      g.y = 0.06 * c - yer * d + sek;
      g.don = sal * 0.5 + d * 1.2;
      g.pit = P === 'fish' || P === 'swim' ? 0.1 * d : 0.55 * d - sek * 2;
      g.yat = P === 'fish' || P === 'swim' ? d * 1.3 : d * 0.4;
      g.ez = 0.25 * d;
      g.kan = -0.5 * d;
      g.yan = 0.3 * d;
    }
  },
  /** sevinç: türe göre üç ayrı biçim */
  happy(A, q, at) {
    const tur = A.plan === 'human' ? 0 : A.huyNo % 3,
      s = Math.abs(S(q * PI * 3)),
      yer = Math.max(0, 1 - s * 4) * (q > 0.04 && q < 0.97 ? 1 : 0),
      k = 1 - q * 0.35;
    g.goz = 3;
    g.agiz = 3;
    g.kuyS = S(at * 19) * 0.5;
    g.bas = -0.14;
    if (A.agir && A.plan !== 'human') {
      // ağır: iki yana sallanıp tepinir
      g.yat = S(at * 9.7) * 0.14 * (1 - q);
      g.y = Math.abs(S(at * 9.7)) * 0.05;
      g.ez = Math.max(0, 0.4 - Math.abs(S(at * 9.7))) * 0.8;
      g.kol = 1.4 * nb(q, 0, 0.15, 0.7, 1);
      g.yan = 0.8 * nb(q, 0, 0.15, 0.7, 1);
      return;
    }
    g.y = s * 0.24 * k;
    g.hv = cl(s * 2.2 - 0.4) * 0.9;
    g.ez = yer * 0.55 - s * 0.12;
    g.kol = s * 1.9 * k;
    g.yan = s * 0.6 * k;
    g.kan = (0.3 + 0.8 * S(at * 24)) * s;
    g.kulak = s * 0.3 - 0.15;
    if (tur === 1) g.don = P2 * ease(cl((q - 0.3) / 0.42));
    else if (tur === 2) {
      g.yat = S(q * PI * 6) * 0.2 * k;
      g.bz = -S(q * PI * 6) * 0.2 * k;
    } else {
      g.don = S(q * P2) * 0.35;
      g.pit = -0.16 * s;
    }
  },
  /** zafer: çömelir, dönerek yüksek sıçrar, göğsünü gere gere durur */
  zafer(A, q, at) {
    const c = nb(at, 0, 0.16, 0.22, 0.3),
      s = S(cl((at - 0.24) / 0.5) * PI),
      in_ = nb(at, 0.7, 0.77, 0.82, 1),
      h = nb(at, 0.85, 1.05, 1.6, 1.9),
      ag = A.agir ? 0.5 : 1;
    g.y = -0.13 * c + 0.46 * s * ag - 0.1 * in_;
    g.hv = cl(s * 2 - 0.3) * 0.9;
    g.don = A.agir ? 0 : P2 * ease(cl((at - 0.26) / 0.46));
    g.ez = 0.7 * c - 0.3 * s + 0.65 * in_ - 0.15 * h;
    g.pit = 0.14 * c - 0.1 * s - 0.24 * h;
    g.bas = 0.2 * c - 0.2 * s - 0.25 * h;
    g.kol = -0.5 * c + 2.4 * s + 2.5 * h;
    g.yan = 0.3 * s + 0.25 * h;
    g.dir = 0.3 * h * (1 + S(at * 14)) * 0.5;
    g.kan = 1.1 * s + 0.95 * h + S(at * 22) * 0.25 * (s + h);
    g.gog = 0.07 * h;
    g.kuy = 0.35 * h;
    g.kuyS = S(at * 15) * 0.35 * h;
    g.goz = 3;
    g.agiz = s + h > 0.3 ? 1 : 3;
  },
  /** yenilgi: omuzlar düşer, başını sallar, derin bir nefes alır */
  yenil(A, q, at) {
    const h = ss(0, 0.5, at) * (1 - ss(1.95, 2.2, at)),
      n = nb(at, 1.2, 1.5, 1.6, 1.95);
    g.y = -0.05 * h;
    g.pit = 0.3 * h - 0.16 * n;
    g.bas = 0.42 * h - 0.2 * n;
    g.by = S((at - 0.55) * 8) * 0.24 * nb(at, 0.5, 0.65, 0.95, 1.2);
    g.kol = 0.12 * h;
    g.yan = -0.12 * h;
    g.gog = 0.07 * n;
    g.kulak = -0.5 * h;
    g.kuy = -0.35 * h;
    g.kan = -0.2 * h;
    g.goz = at > 0.5 && at < 1.2 ? 2 : 1;
    g.agiz = 2;
  },
  /** büyüme: içine kapanıp titrer, ışıkla birlikte uzar */
  evrim(A, q, at) {
    const c = ss(0, 0.35, q);
    g.y = -0.12 * c;
    g.ez = 0.5 * c - 0.75 * ss(0.6, 1, q);
    g.pit = 0.28 * c;
    g.bas = 0.4 * c - 0.5 * ss(0.7, 1, q);
    g.kol = 1.1 * c;
    g.dir = 1.2 * c;
    g.kan = -0.5 * c;
    g.x = S(at * 80) * 0.014 * q;
    g.goz = 2;
  },
  /** çağrılınca ışıktan çıkış: sıçrayarak iner, silkinir */
  spawn(A, q, at) {
    const h = out(cl(at / 0.3)),
      s = S(cl((at - 0.06) / 0.34) * PI),
      in_ = nb(at, 0.36, 0.43, 0.47, 0.66);
    A.boy = 0.12 + h * 0.88;
    g.y = s * 0.34 - 0.08 * in_;
    g.hv = cl(s * 2);
    g.don = (1 - h) * -2.4;
    g.ez = -0.45 * nb(at, 0, 0.08, 0.14, 0.3) + 0.8 * in_;
    g.kol = 1.7 * s;
    g.yan = 0.7 * s;
    g.kan = 1.1 * s;
    g.bas = -0.25 * s + 0.2 * in_;
    g.kuy = 0.3 * s;
    g.agiz = 3;
    g.goz = 3;
  },
  /** okşanma: ele doğru sokulur, gözlerini kısar */
  sevil(A, q, at) {
    const h = nb(q, 0, 0.18, 0.84, 1);
    g.z = 0.05 * h;
    g.y = 0.02 * S(at * 7) * h - 0.02 * h;
    g.bas = -0.24 * h + S(at * 7) * 0.05 * h;
    g.bz = S(at * 3.5) * 0.24 * h;
    g.yat = S(at * 3.5) * 0.07 * h;
    g.kuyS = S(at * 17) * 0.55 * h;
    g.kuy = 0.2 * h;
    g.kulak = -0.35 * h;
    g.yan = 0.25 * h * (1 + S(at * 9));
    g.kan = 0.25 * h * (1 + S(at * 12));
    g.gog = 0.03 * h * S(at * 7);
    g.goz = 3;
    g.agiz = 3;
  },
  /** yarenin selamı: ön patisini ya da kolunu kaldırır */
  selamla(A, q, at) {
    const h = nb(q, 0, 0.2, 0.8, 1);
    g.on = h * (0.75 + S(at * 13) * 0.2);
    g.sagKol = 1.2 * h;
    g.sagYan = (1.2 + S(at * 13) * 0.35) * h;
    g.pit = A.plan === 'quad' ? -0.12 * h : 0;
    g.yat = -0.07 * h;
    g.bz = 0.16 * h;
    g.kan = 0.5 * h * (1 + S(at * 16) * 0.6);
    g.kuyS = S(at * 13) * 0.4 * h;
    g.goz = 3;
    g.agiz = 3;
  },
  wave(A, q, at) {
    if (A.plan !== 'human') return HAREKET.selamla(A, q, at);
    const h = nb(q, 0, 0.18, 0.82, 1),
      s = S(at * 11.5);
    r('armR', -0.18 * h, 0, (-2.32 + s * 0.09) * h);
    r('armR2', 0, 0, (-0.35 + s * 0.42) * h);
    g.yat = 0.02 * h;
    r('chest', 0, 0, 0.07 * h + s * 0.012 * h);
    g.bz = 0.13 * h + s * 0.03 * h;
    g.y = 0.012 * h * Math.abs(s);
    g.goz = q > 0.15 && q < 0.85 ? 3 : 0;
    g.agiz = 3;
  },
  /** ışığı kaldırıp uzatma (fenerden yaren çağırırken): çeker, savurur, elini uzatmış kalır */
  lift(A, q, at) {
    if (A.plan !== 'human') return HAREKET.roar(A, q, at);
    const c = nb(at, 0, 0.12, 0.15, 0.26),
      h = nb(at, 0.14, 0.28, 0.75, 1.18);
    r('armR', 0.7 * c - 2.0 * h, 0, 0.12 * h);
    r('armR2', -0.9 * c - 0.05 * h);
    r('armL', 0.35 * h, 0, 0.35 * h);
    r('armL2', -0.4 * h);
    r('chest', 0, 0.25 * c - 0.34 * h, 0);
    g.pit = -0.1 * c + 0.1 * h;
    g.z = -0.03 * c + 0.05 * h;
    g.y = -0.03 * c - 0.012 * h;
    g.bas = -0.16 * h;
    g.by = 0.14 * h;
    g.agiz = h > 0.3 ? 1 : 0;
  },
  kaldir: (A, q, at) => HAREKET.lift(A, q, at * 0.86),
  scared(A, q, at) {
    const h = nb(q, 0, 0.1, 0.78, 1),
      s = S(cl(q * 6) * PI);
    g.x = S(at * 44) * 0.014 * h;
    g.y = s * 0.12 - 0.05 * h;
    g.hv = s;
    g.z = -0.1 * h;
    g.pit = -0.12 * h;
    g.kol = 2.0 * h;
    g.yan = -0.45 * h;
    g.dir = 1.2 * h;
    g.kan = 0.7 * h + S(at * 30) * 0.3 * h;
    g.bas = 0.1 * h;
    g.by = S(at * 6) * 0.22 * h;
    g.kulak = -0.7 * h;
    g.kuy = -0.4 * h;
    g.goz = q < 0.75 ? 4 : 0;
    g.agiz = 2;
  },
  /** kartopu atma: kol geriye gerilir, gövdeyle savrulur (elden çıkış 0.34 sn) */
  kartopu(A, q, at) {
    const c = nb(at, 0, 0.16, 0.22, 0.34),
      h = nb(at, 0.24, 0.36, 0.55, 0.88);
    g.z = -0.03 * c + 0.05 * h;
    g.pit = -0.12 * c + 0.2 * h;
    g.bas = -0.1 * h;
    r('chest', 0, -0.4 * c + 0.42 * h);
    if (A.plan !== 'human') {
      g.sagKol = -0.8 * c + 1.8 * h;
      g.on = h;
      return;
    }
    fenersiz(at, 0.9);
    el(A, 'R', -0.27, 0.93, -0.12, c, -1, -0.5, -0.6);
    el(A, 'R', -0.02, 0.66, 0.3, h, -1, -0.3, 0);
    el(A, 'L', 0.14, 0.74, 0.27, c, 1, -0.7, 0);
    g.goz = at < 0.3 ? 1 : 3;
    g.agiz = at > 0.3 ? 1 : 0;
  },
  /** çak: el havada buluşur (değme 0.36 sn), sonra geriye esner */
  cak(A, q, at) {
    const c = nb(at, 0, 0.16, 0.22, 0.34),
      h = nb(at, 0.2, 0.36, 0.5, 0.9),
      s = nb(at, 0.35, 0.38, 0.42, 0.6);
    g.y = -0.03 * c + 0.03 * h;
    g.pit = -0.08 * c + 0.07 * h - 0.05 * s;
    g.bas = -0.1 * h;
    r('chest', 0, -0.25 * c + 0.22 * h);
    if (A.plan !== 'human') {
      g.on = 1.1 * h;
      g.sagKol = 2.2 * h;
      g.kan = 1.2 * h;
    } else {
      fenersiz(at, 0.95);
      el(A, 'R', -0.24, 0.86, 0, c, -1, -0.6, -0.4);
      el(A, 'R', -0.1, 0.96 - s * 0.02, 0.27 - s * 0.03, h, -1, -0.7, 0);
    }
    g.goz = 3;
    g.agiz = at > 0.3 ? 1 : 3;
  },
  /** takla: çömelir, öne yuvarlanıp ayakları üstüne düşer. Başörtülüler takla yerine dönerek sıçrar */
  takla(A, q, at) {
    const c = nb(at, 0, 0.14, 0.2, 0.32),
      u = ease(cl((at - 0.24) / 0.54)),
      h = nb(at, 0.2, 0.34, 0.66, 0.82),
      in_ = nb(at, 0.76, 0.84, 0.9, 1.12),
      b = A.uzun * 0.42,
      w = P2 * u;
    g.y = -0.1 * c - 0.09 * in_ + (A.kadin ? 0.34 : 0.3) * S(cl((at - 0.24) / 0.54) * PI);
    g.ez = 0.5 * c + 0.6 * in_;
    g.goz = 3;
    g.agiz = h > 0.3 ? 1 : 3;
    g.yan = (A.kadin ? 1.3 : 0.4) * h + 0.8 * in_;
    g.kan = 0.7 * h + 0.6 * in_;
    if (A.kadin) {
      g.don = w;
      g.hv = 0.6 * h;
      return;
    }
    // ayaklar değil gövdenin ortası etrafında döner
    r('root', w);
    g.y += b * (1 - Math.cos(w));
    g.z = -b * S(w);
    g.hv = h;
    g.bas = 0.5 * h;
    g.kol = 1.1 * h;
    g.dir = 0.8 * h;
  },
  nod(A, q) {
    const h = S(q * PI * 2.5) ** 2 * (1 - q * 0.4);
    g.bas = 0.32 * h;
    g.pit = 0.06 * h;
    g.goz = 3;
    g.agiz = 3;
  },
};
/** hareketi g'ye yazar */
export function eylem(A, n, q, at, o) {
  g.var = 1;
  const f = HAREKET[n];
  if (f) f(A, q, at, o);
  else huy(A, n, q, at);
}
/** savaş duruşu: tetikte, ayak ucunda yaylanır. yr: ağır yaralı (çömelmiş, soluk soluğa) */
export function savasDur(A, t, k, yr) {
  const s = t * 3.1,
    b = S(s) * 0.5 + 0.5,
    d = k * (1 - yr);
  g.var = 1;
  g.y += (-0.035 - b * 0.035) * d - (0.13 + S(t * 4.6) * 0.012) * yr * k;
  g.pit += (0.06 + b * 0.04) * d + (0.2 + S(t * 4.6) * 0.05) * yr * k;
  g.bas += -0.05 * d + (0.24 + S(t * 4.6 - 0.6) * 0.07) * yr * k;
  g.yat += S(t * 1.55) * 0.035 * d + (0.1 + S(t * 1.2) * 0.03) * yr * k;
  g.ez += b * 0.1 * d + 0.08 * yr * k;
  g.kol += (0.55 + b * 0.12) * d;
  g.dir += 0.75 * d;
  g.yan += 0.12 * d + 0.1 * yr * k;
  g.kan += (0.22 + b * 0.14) * d - 0.2 * yr * k;
  g.kuy += 0.16 * d - 0.3 * yr * k;
  g.kulak -= 0.45 * yr * k;
  g.gog += S(t * 4.6) * 0.05 * yr * k;
  if (yr > 0.5) g.goz = S(t * 1.7) > 0.86 ? 2 : 1;
}
