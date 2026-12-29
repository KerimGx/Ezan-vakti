// Ortak yüzey dokuları: her biri kenarları birleşen kare, kodla çizilir. Çıktı: L (parlaklık, 0,5 yansız), H (yükseklik), A (kart örtüsü)
// node tools/yeni/yuzey.mjs [boy=512] [adlar…]  (BPY: içinde Pillow olan python)
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { writeFileSync, mkdirSync, rmSync, readFileSync } from 'fs';
import { execFileSync } from 'child_process';
import { YUZEY } from '../../src/gfx/yuzeyler.js';
const { sin, cos, abs, min, max, floor, sqrt, PI, hypot, exp } = Math,
  T = 2 * PI,
  kis = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
  ss = (a, b, x) => ((x = kis((x - a) / (b - a))), x * x * (3 - 2 * x)),
  mix = (a, b, t) => a + (b - a) * t,
  mod = (a, n) => ((a % n) + n) % n;
const hs = (i, j, s) => {
  let n = (Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(s, 974634777)) | 0;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  n = Math.imul(n ^ (n >>> 15), 1911520717);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};
const zar = s => {
  let k = 0;
  return () => hs(k++, 17, s);
};
/** dönüşlü eğim gürültüsü (−1…1): fx, fy karedeki tekrar */
const pn = (u, v, fx, fy, s) => {
  const x = u * fx,
    y = v * fy,
    i = floor(x),
    j = floor(y),
    f = x - i,
    g = y - j,
    a = f * f * f * (f * (f * 6 - 15) + 10),
    b = g * g * g * (g * (g * 6 - 15) + 10),
    k = (p, q) => {
      const w = hs(mod(i + p, fx), mod(j + q, fy), s) * T;
      return cos(w) * (f - p) + sin(w) * (g - q);
    };
  return 1.5 * mix(mix(k(0, 0), k(1, 0), a), mix(k(0, 1), k(1, 1), a), b);
};
const fb = (u, v, fx, fy, o, s, g = 0.5) => {
  let t = 0,
    a = 1,
    n = 0;
  for (let k = 0; k < o; k++) {
    t += a * pn(u, v, fx, fy, s + k * 7);
    n += a;
    a *= g;
    fx *= 2;
    fy *= 2;
  }
  return t / n;
};
const sirt = (u, v, fx, fy, o, s) => {
  let t = 0,
    a = 1,
    n = 0;
  for (let k = 0; k < o; k++) {
    t += a * (1 - 2 * abs(pn(u, v, fx, fy, s + k * 7)));
    n += a;
    a *= 0.5;
    fx *= 2;
    fy *= 2;
  }
  return t / n;
};
/** hücre gürültüsü: [en yakın, ikinci, kimlik, kenara uzaklık] (hücre biriminde) */
const hu = (u, v, nx, ny, s, j = 0.9) => {
  const x = u * nx,
    y = v * ny,
    i = floor(x),
    k = floor(y);
  let a = 9,
    b = 9,
    id = 0,
    ax = 0,
    ay = 0;
  const P = [];
  for (let p = -2; p <= 2; p++)
    for (let q = -2; q <= 2; q++) {
      const I = mod(i + p, nx),
        K = mod(k + q, ny),
        X = i + p + 0.5 + (hs(I, K, s) - 0.5) * j,
        Y = k + q + 0.5 + (hs(I, K, s + 1) - 0.5) * j,
        d = hypot(X - x, Y - y);
      P.push([X, Y]);
      if (d < a) {
        b = a;
        a = d;
        id = I * 131 + K;
        ax = X;
        ay = Y;
      } else if (d < b) b = d;
    }
  let e = 9;
  for (const [X, Y] of P) {
    const dx = X - ax,
      dy = Y - ay,
      l = hypot(dx, dy);
    if (l > 1e-6) e = min(e, ((X + ax) / 2 - x) * (dx / l) + ((Y + ay) / 2 - y) * (dy / l));
  }
  return [a, b, id, e, x - ax, y - ay];
};
/** dizili taş ya da tuğla: sıra boyları ve en az–en çok genişlik (0–1) */
const orgu = (siralar, wmin, wmax, s) => {
  const R = [],
    t = siralar.reduce((a, b) => a + b, 0),
    r = zar(s);
  let y = 0;
  for (const h of siralar) {
    const W = [];
    let x = 0;
    while (x < 0.999) {
      let w = mix(wmin, wmax, r());
      if (1 - x - w < wmin) w = 1 - x;
      W.push([x, x + w, r(), r(), r()]);
      x += w;
    }
    R.push([y / t, (y + h) / t, W, r()]);
    y += h;
  }
  return (u, v) => {
    v = mod(v, 1);
    const q = R.find(k => v < k[1]) || R[R.length - 1];
    u = mod(u + q[3], 1);
    const b = q[2].find(k => u < k[1]) || q[2][q[2].length - 1];
    return [min(u - b[0], b[1] - u), min(v - q[0], q[1] - v), b[2], b[3], b[4], (u - b[0]) / (b[1] - b[0]), (v - q[0]) / (q[1] - q[0])];
  };
};
// ---- noktadan hesaplanan yüzeyler: (u, v) → [L, H] ----
const tasO = orgu([1.15, 0.85, 1, 1.25, 0.8, 1.05, 0.9], 0.13, 0.3, 5),
  tugO = orgu(Array(12).fill(1), 0.2499, 0.2501, 9),
  tahO = orgu([1, 0.86, 1.1, 0.94, 1.1], 0.45, 0.75, 21);
const damar = (u, v, s, w = 1) => {
  // uzunlamasına ahşap damarı
  const e = pn(u, v, 2, 3, s) * 0.05 * w,
    a = fb(u, v + e, 3, 26, 3, s + 3),
    c = pn(u, v + e, 5, 90, s + 9);
  return [a, c];
};
const NOK = {
  tas(u, v) {
    const wu = u + pn(u, v, 9, 9, 1) * 0.008,
      wv = v + pn(u, v, 9, 9, 2) * 0.008,
      [ex, ey, r1, r2] = tasO(wu, wv),
      e = min(ex, ey) - 0.006 * r2,
      ic = ss(0, 0.017, e),
      koy = ss(0, 0.05, e),
      p = fb(u, v, 12, 12, 4, 31),
      c = max(0, sirt(u + r1, v, 7, 7, 3, 44) - 0.62) * 1.6,
      h = ic * (0.5 + koy * 0.16 + (r1 - 0.5) * 0.16 + p * 0.12 - c * 0.25) + (1 - ic) * (0.24 + p * 0.06);
    return [mix(0.43 + p * 0.05, 0.5 + (r2 - 0.5) * 0.17 + p * 0.07 - c * 0.16 + (koy - 0.6) * 0.05, ic), h];
  },
  kaya(u, v) {
    const wu = u + pn(u, v, 4, 4, 3) * 0.05,
      wv = v + pn(u, v, 4, 4, 4) * 0.05,
      k = hu(wu, wv, 5, 5, 6),
      yz = ((k[2] * 0.618) % 1) - 0.5,
      eg = (k[4] * cos(k[2]) + k[5] * sin(k[2])) * 0.24,
      p = fb(u, v, 6, 6, 5, 12),
      ct = ss(0.05, 0, k[3]) * 0.6,
      s2 = sirt(u, v, 6, 6, 4, 71);
    return [0.5 + yz * 0.1 + p * 0.14 - ct * 0.18 + max(0, s2 - 0.5) * 0.06, 0.5 + yz * 0.24 + eg + p * 0.24 - ct * 0.16];
  },
  tabaka(u, v) {
    const w = v + pn(u, v, 3, 3, 3) * 0.03 + pn(u, v, 9, 5, 5) * 0.008,
      b = fb(0.1, w, 1, 11, 3, 8),
      ince = fb(u, w, 2, 34, 3, 18),
      p = fb(u, v, 9, 9, 4, 28),
      yar = max(0, sirt(u, v, 6, 2, 3, 91) - 0.66) * 2;
    return [0.5 + b * 0.2 + ince * 0.1 + p * 0.06 - yar * 0.16, 0.5 + b * 0.4 + ince * 0.16 + p * 0.12 - yar * 0.34];
  },
  ahsap(u, v) {
    const [a, c] = damar(u, v, 4),
      ck = max(0, sirt(u, v, 3, 22, 2, 61) - 0.8) * 3;
    return [0.5 + a * 0.2 + c * 0.05 - ck * 0.2, 0.5 + a * 0.2 + c * 0.1 - ck * 0.35];
  },
  tahta(u, v) {
    const [ex, ey, r1, r2, r3, x, y] = tahO(u, v),
      e = min(ex * 1.6, ey),
      ic = ss(0.001, 0.012, e),
      [a, c] = damar(u + r1, v + r2, 11),
      bx = x - 0.2 - r3 * 0.6,
      by = (y - 0.5) * 0.22,
      bd = hypot(bx * 0.7, by),
      bud = r1 > 0.45 ? ss(0.05, 0.0, bd) : 0,
      hal = r1 > 0.45 ? sin(bd * 260) * ss(0.12, 0.02, bd) * 0.06 : 0,
      civ = min(hypot((x - 0.04) * 0.6, (y - 0.5) * 0.2), hypot((x - 0.96) * 0.6, (y - 0.5) * 0.2)) < 0.0075 ? 1 : 0;
    return [mix(0.22, 0.5 + (r2 - 0.5) * 0.17 + a * 0.17 + c * 0.04 - bud * 0.2 + hal - civ * 0.2, ic), mix(0.16, 0.56 + (r1 - 0.5) * 0.08 + a * 0.12 + c * 0.07 - bud * 0.08 + hal + ss(0, 0.03, e) * 0.05 + civ * 0.1, ic)];
  },
  kabuk(u, v) {
    const w = u + pn(u, v, 4, 3, 2) * 0.05 + pn(u, v, 9, 7, 3) * 0.015,
      k = hu(w, v + pn(u, v, 6, 3, 9) * 0.06, 9, 3, 15, 0.95),
      y = ss(0.0, 0.26, k[3]),
      p = fb(w, v, 24, 6, 3, 44),
      r = ((k[2] * 0.377) % 1) - 0.5;
    return [mix(0.24, 0.54 + r * 0.13 + p * 0.16, y), mix(0.12, 0.58 + r * 0.16 + p * 0.2 + ss(0.2, 0.5, k[3]) * 0.1, y)];
  },
  kiremit(u, v) {
    // alaturka: iki kapak bir oluk; v çatının yukarısına gider
    const N = 8,
      M = 5,
      y = v * M,
      j = floor(y),
      f = y - j,
      x = u * N,
      i = floor(x),
      g = x - i,
      r = hs(i, j, 3),
      r2 = hs(i, j, 8),
      kap = g < 0.62,
      yt = kap ? (g / 0.62) * 2 - 1 : ((g - 0.62) / 0.38) * 2 - 1,
      dud = kap ? f - 0.05 * yt * yt - r * 0.07 : f - 0.06 + 0.05 * yt * yt,
      kub = kap ? sqrt(max(0, 1 - yt * yt * 0.94)) : -0.32 * sqrt(max(0, 1 - yt * yt)) - 0.02,
      bas = ss(0, 0.05, dud) + (dud < 0 ? 1 : 0),
      bind = dud < 0 ? 1 : 1 - f,
      p = fb(u, v, 16, 16, 4, 9),
      ag = ss(0.2, 0.0, dud < 0 ? 0 : 1 - f) * 0.5;
    const h = 0.34 + kub * 0.36 + (1 - f) * 0.17 * (dud < 0 ? 0 : 1) + p * 0.04 + (r2 - 0.5) * 0.03;
    const gol = dud < 0 ? 0.24 : ss(1.0, 0.86, f) * 0.05;
    return [0.52 + (r - 0.5) * 0.2 + (kap ? kub * 0.05 : -0.17) + p * 0.1 - gol + (r2 > 0.86 ? 0.08 : 0) - ag * 0.16 + (bas - 1) * 0.02 + bind * 0.02, h];
  },
  siva(u, v) {
    const a = fb(u, v, 3, 3, 3, 3),
      m = fb(u + pn(u, v, 4, 4, 5) * 0.05, v, 10, 16, 3, 13),
      k = fb(u, v, 60, 60, 2, 23),
      c = ss(0.955, 0.995, sirt(u + pn(u, v, 16, 16, 8) * 0.03 + pn(u, v, 6, 6, 9) * 0.02, v, 4, 4, 2, 33)) * ss(0.18, 0.5, pn(u, v, 3, 3, 55));
    return [0.5 + a * 0.05 + m * 0.035 + k * 0.03 - c * 0.07, 0.5 + a * 0.14 + m * 0.24 + k * 0.08 - c * 0.18];
  },
  kumas(u, v) {
    const n = 22,
      x = u * n,
      y = v * n,
      i = floor(x),
      j = floor(y),
      f = x - i - 0.5,
      g = y - j - 0.5,
      ust = (i + j) % 2,
      a = ust ? cos(g * PI) * (1 - f * f * 2.4) : cos(f * PI) * (1 - g * g * 2.4),
      tel = sin((ust ? f : g) * 26 + hs(i, j, 5) * 3) * 0.05,
      r = hs(ust ? i : 0, ust ? 0 : j, 7) - 0.5,
      p = fb(u, v, 4, 4, 3, 6);
    return [0.4 + a * 0.16 + r * 0.06 + p * 0.05 + tel * 0.6, 0.25 + a * 0.5 + tel];
  },
  orme(u, v) {
    // örgü: v harfi ilmekler
    const n = 14,
      m = 18,
      x = u * n,
      g = abs(x - floor(x) - 0.5),
      y = v * m - g * 1.5,
      f = y - floor(y) - 0.5,
      e = 1 - (f * f) / 0.25,
      o = 1 - ((g - 0.25) * (g - 0.25)) / 0.0625,
      h = sqrt(max(0, e)) * sqrt(max(0, o)),
      t = sin((x + y * 2) * 14) * 0.05;
    return [0.3 + h * 0.28 + t * h, 0.1 + h * 0.75 + t];
  },
  tugla(u, v) {
    const [ex, ey, r1, r2] = tugO(u + pn(u, v, 14, 14, 4) * 0.003, v + pn(u, v, 14, 14, 7) * 0.003),
      e = min(ex, ey),
      ic = ss(0.004, 0.014, e),
      p = fb(u, v, 14, 14, 4, 5);
    return [mix(0.62 + p * 0.06, 0.49 + (r1 - 0.5) * 0.2 + p * 0.1, ic), mix(0.25 + p * 0.06, 0.6 + (r2 - 0.5) * 0.1 + p * 0.12, ic)];
  },
  mermer(u, v) {
    const wu = u + fb(u, v, 3, 3, 3, 4) * 0.16,
      wv = v + fb(u, v, 3, 3, 3, 14) * 0.16,
      a = ss(0.8, 1, sirt(wu, wv, 2, 3, 2, 9)),
      b = ss(0.86, 1, sirt(wu, wv, 5, 4, 2, 19)),
      p = fb(u, v, 4, 4, 4, 29);
    return [0.52 + p * 0.06 - a * 0.13 - b * 0.06, 0.5 + p * 0.05 - a * 0.03];
  },
  metal(u, v) {
    const k = hu(u, v, 9, 9, 4, 0.7),
      p = fb(u, v, 8, 8, 3, 7);
    return [0.5 + (0.45 - k[0]) * 0.1 + p * 0.05, 0.3 + k[0] * k[0] * 0.9 + p * 0.03];
  },
  toprak(u, v) {
    const p = fb(u, v, 4, 4, 5, 3),
      q = fb(u, v, 30, 30, 3, 13),
      k = hu(u + pn(u, v, 20, 20, 3) * 0.006, v, 17, 17, 5, 0.95),
      r = hs(k[2], 3, 9),
      b = r > 0.7 ? ss(0.36, 0.2, k[0] * (1.15 - 0.4 * hs(k[2], 5, 9))) : 0,
      k2 = hu(u, v, 40, 40, 25, 0.95),
      b2 = hs(k2[2], 3, 19) > 0.8 ? ss(0.34, 0.2, k2[0]) : 0,
      cv = ss(0.1, 0.45, p) * 0.1;
    return [0.47 + p * 0.11 + q * 0.07 + b * (0.05 + (r - 0.85) * 0.5) + b2 * 0.04, 0.36 + p * 0.22 + q * 0.09 + b * 0.24 * sqrt(max(0, 1 - k[0] * k[0] * 5)) + b2 * 0.1 - cv];
  },
  arnavut(u, v) {
    const k = hu(u + pn(u, v, 9, 9, 3) * 0.01, v + pn(u, v, 9, 9, 6) * 0.01, 8, 8, 5, 0.72),
      e = k[3],
      ic = ss(0.03, 0.12, e),
      r = hs(k[2], 1, 3) - 0.5,
      p = fb(u, v, 12, 12, 4, 7);
    return [mix(0.33 + p * 0.1, 0.51 + r * 0.17 + p * 0.09, ic), mix(0.16 + p * 0.08, 0.5 + r * 0.1 + p * 0.09 + ss(0.05, 0.4, e) * 0.24, ic)];
  },
  kar(u, v) {
    const a = fb(u + pn(u, v, 3, 3, 2) * 0.06, v, 3, 4, 4, 3, 0.45),
      k = fb(u, v, 70, 70, 2, 13);
    return [0.51 + a * 0.05 + k * 0.03, 0.5 + a * 0.4 + k * 0.05];
  },
  kum(u, v) {
    const w = pn(u, v, 3, 3, 4) * 0.7 + pn(u, v, 7, 7, 6) * 0.22,
      s = sin((v * 13 + w) * T),
      d = 0.5 + s * 0.5,
      k = fb(u, v, 80, 80, 2, 13),
      p = fb(u, v, 3, 3, 3, 23),
      m = 0.55 + 0.45 * ss(-0.35, 0.3, p);
    return [0.5 + (d - 0.5) * 0.07 * m + k * 0.06 + p * 0.05, 0.5 + (d * d - 0.4) * 0.26 * m + k * 0.06 + p * 0.1];
  },
  hali(u, v) {
    const n = 26,
      x = u * n,
      y = v * n * 1.5,
      i = floor(x),
      j = floor(y),
      f = x - i - 0.5,
      g = y - j - 0.5,
      h = max(0, 1 - (f * f + g * g) * 3),
      r = hs(i, mod(j, n * 1.5), 5) - 0.5;
    return [0.38 + h * 0.16 + r * 0.1, 0.2 + h * 0.6 + r * 0.1];
  },
  sac(u, v) {
    // saç teli: v boyunca akar
    const w = u + pn(u, v, 3, 2, 4) * 0.03,
      a = fb(w, v, 14, 1, 2, 4),
      b = fb(w, v, 64, 2, 2, 14);
    return [0.48 + a * 0.24 + b * 0.16, 0.5 + a * 0.55 + b * 0.25];
  },
};
// ---- boyanarak çizilen yüzeyler: yapraklar, saplar, otlar üst üste ----
class Tuval {
  constructor(N, L0 = 0.2, H0 = 0.05) {
    this.N = N;
    this.L = new Float32Array(N * N).fill(L0);
    this.H = new Float32Array(N * N).fill(H0);
    this.A = new Float32Array(N * N);
  }
  /** f(x, y) yerel birimde → [örtü, L, H]; s: yarıçap (0–1 kare payı); sar: kenardan sarar; k: [x0, y0, boy] alt kare */
  bas(cx, cy, s, a, f, k = null) {
    const N = this.N,
      c = cos(a),
      q = sin(a),
      R = Math.ceil(s * N * 1.02),
      X = cx * N,
      Y = cy * N;
    for (let j = floor(Y - R); j <= Y + R; j++)
      for (let i = floor(X - R); i <= X + R; i++) {
        if (k && (i < k[0] * N || j < k[1] * N || i >= (k[0] + k[2]) * N || j >= (k[1] + k[2]) * N)) continue;
        const dx = (i + 0.5 - X) / (s * N),
          dy = (j + 0.5 - Y) / (s * N),
          r = f(dx * c + dy * q, -dx * q + dy * c);
        if (!r || r[0] <= 0) continue;
        const o = mod(j, N) * N + mod(i, N),
          w = min(1, r[0]);
        this.L[o] = mix(this.L[o], r[1], w);
        this.H[o] = mix(this.H[o], r[2], w);
        this.A[o] = max(this.A[o], w);
      }
  }
}
/** yaprak: ucu y=1'de, sapı y=−1'de; en: genişlik, uc: sivrilik */
const yaprak = (en, uc, l, h, N, s) => (x, y) => {
  if (y < -1 || y > 1) return null;
  const t = (y + 1) / 2,
    w = en * Math.pow(sin(PI * Math.pow(t, uc)), 0.8),
    e = (w - abs(x)) * s * N;
  if (e <= 0) return null;
  const orta = ss(0.07, 0.0, abs(x)),
    dm = max(0, sin((y * 1.0 - abs(x) * 1.1) * 17)) * 0.04;
  return [min(1, e * 0.8), l + (t - 0.5) * 0.12 + orta * 0.07 - dm - ss(0.5, 1, abs(x) / (w + 1e-4)) * 0.05, h + (1 - (x / (w + 1e-4)) ** 2) * 0.12 - orta * 0.06 - dm * 0.5];
};
const CIZ = {
  yaprak(N) {
    const t = new Tuval(N, 0.16, 0.02),
      r = zar(6),
      n = 420;
    for (let k = 0; k < n; k++) {
      const d = k / n;
      t.bas(r(), r(), 0.062 + r() * 0.026, r() * T, yaprak(0.52, 0.8, 0.3 + d * 0.26 + (r() - 0.5) * 0.1, 0.1 + d * 0.72, N, 0.07));
    }
    return t;
  },
  saman(N) {
    const t = new Tuval(N, 0.24, 0.05),
      r = zar(8),
      n = 1500;
    for (let k = 0; k < n; k++) {
      const d = k / n,
        l = 0.3 + d * 0.24 + (r() - 0.5) * 0.18,
        h = 0.08 + d * 0.8,
        w = 0.026 + r() * 0.02;
      t.bas(r(), r(), 0.13 + r() * 0.1, (r() - 0.5) * 0.3, (x, y) => (abs(y) > 1 || abs(x) > w ? null : [min(1, (w - abs(x)) * 60), l + y * 0.05, h + (1 - (x / w) ** 2) * 0.08]));
    }
    return t;
  },
  cim(N) {
    const t = new Tuval(N, 0.3, 0.05),
      r = zar(12),
      n = 2600;
    for (let k = 0; k < n; k++) {
      const d = k / n,
        X = r(),
        Y = r(),
        z = pn(X, Y, 3, 3, 7),
        l = 0.33 + d * 0.16 + (r() - 0.5) * 0.1 + z * 0.09,
        h = 0.08 + d * 0.62 + z * 0.14,
        b = (r() - 0.5) * 0.5;
      t.bas(X, Y, 0.022 + r() * 0.024, pn(X, Y, 4, 4, 17) * 2.4 + (r() - 0.5) * 2.2, (x, y) => {
        const q = (y + 1) / 2,
          w = 0.13 * (1 - q) + 0.02,
          x1 = x - b * q * q;
        return abs(y) > 1 || abs(x1) > w ? null : [min(1, (w - abs(x1)) * 14), l + q * 0.15, h + q * 0.14];
      });
    }
    return t;
  },
  /** 2×2 yaprak öbeği kartı: oval · ince (zeytin, söğüt) · yuvarlak (kavak, fındık) · çiçek */
  kart(N) {
    const t = new Tuval(N, 0.42, 0.1),
      r = zar(14);
    for (let q = 0; q < 4; q++) {
      const x0 = (q % 2) * 0.5,
        y0 = (q >> 1) * 0.5,
        k = [x0, y0, 0.5],
        cx = x0 + 0.25,
        cy = y0 + 0.25,
        n = [34, 66, 40, 34][q];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * T + r();
        t.bas(cx + sin(a) * 0.08, cy + cos(a) * 0.08, 0.1, -a, (x, y) => (abs(y) > 1 || abs(x) > 0.035 ? null : [1, 0.2, 0.05]), k);
      }
      for (let i = 0; i < n; i++) {
        const d = i / n,
          a = i * 2.399 + r() * 0.5,
          R = (0.186 - d * 0.15) * (0.84 + r() * 0.2),
          s = [0.052, 0.046, 0.046, 0.046][q] * (0.85 + r() * 0.35),
          l = 0.34 + d * 0.2 + (r() - 0.5) * 0.12,
          h = 0.16 + d * 0.62,
          px = cx + sin(a) * R,
          py = cy + cos(a) * R;
        if (q === 3) {
          t.bas(px, py, s, r() * T, (x, y) => {
            const g = Math.atan2(x, y),
              R2 = hypot(x, y),
              w = 0.62 + 0.36 * abs(cos(g * 2.5));
            return R2 > w ? null : [min(1, (w - R2) * s * N), R2 < 0.2 ? 0.75 : l + 0.08 + R2 * 0.1, h + (1 - R2) * 0.1];
          }, k);
        } else t.bas(px, py, s, -a + (r() - 0.5) * 1.1, yaprak([0.5, 0.24, 0.74][q], [0.8, 0.9, 0.62][q], l, h, N, s), k);
      }
    }
    return t;
  },
  /** 2×2 dal kartı: çam dalı · servi pulu · eğrelti · palmiye yaprağı (hepsi ucu yukarıda) */
  dal(N) {
    const t = new Tuval(N, 0.4, 0.1),
      r = zar(24),
      cub = (w, l0, l1, h) => (x, y) => {
        const q = (y + 1) / 2,
          e = w * (1 - q * 0.8) - abs(x);
        return abs(y) > 1 || e <= 0 ? null : [min(1, e * 40), mix(l0, l1, q), h];
      };
    // çam: gövdeden çıkan yan dallar, her birinde iğneler
    const cam = (x0, y0, n, boy, aci, w) => {
      const k = [x0, y0, 0.5];
      for (let p = 0; p < n; p++) {
        const f = p / n,
          py = y0 + 0.025 + f * 0.42,
          L = boy * (1 - f * 0.72) * (0.85 + r() * 0.3);
        for (const s of [-1, 1]) {
          const a = s * (aci - f * 0.35),
            m = Math.round(L * 230);
          for (let i = 0; i < m; i++) {
            const q = i / m,
              X = x0 + 0.25 + sin(a) * L * q,
              Y = py + cos(a) * L * q;
            for (const z of [-1, 1]) t.bas(X, Y, 0.021 * (1 - q * 0.35) + 0.004, -(a + z * (0.75 - q * 0.4) + (r() - 0.5) * 0.3), cub(w, 0.33 + f * 0.05, 0.55 + r() * 0.08, 0.3 + f * 0.4 + r() * 0.15), k);
          }
        }
      }
      for (let i = 0; i < 26; i++) t.bas(x0 + 0.25 + (r() - 0.5) * 0.02, y0 + 0.4 + r() * 0.05, 0.026, (r() - 0.5) * 1.6, cub(w, 0.4, 0.62, 0.8), k);
    };
    cam(0, 0, 13, 0.23, 1.15, 0.11);
    // servi: sıkı pullar
    {
      const k = [0.5, 0, 0.5];
      for (let i = 0; i < 420; i++) {
        const f = i / 420,
          y = 0.03 + f * 0.42,
          w = 0.15 * Math.pow(sin(PI * Math.pow(0.06 + f * 0.92, 0.75)), 0.7),
          x = (r() - 0.5) * 2 * w;
        t.bas(0.75 + x, y, 0.024, (-x / (w + 0.01)) * 0.6 + (r() - 0.5) * 0.5, cub(0.34, 0.34 + r() * 0.08, 0.52 + r() * 0.1, 0.2 + r() * 0.6), k);
      }
    }
    // eğrelti
    {
      const k = [0, 0.5, 0.5];
      t.bas(0.25, 0.75, 0.24, 0, (x, y) => (abs(x) > 0.02 || abs(y) > 0.96 ? null : [1, 0.42, 0.7]), k);
      for (let p = 0; p < 26; p++) {
        const f = p / 26,
          L = 0.2 * sin(PI * Math.pow(0.1 + f * 0.88, 0.7)) + 0.012;
        for (const s of [-1, 1]) t.bas(0.25 + s * L * 0.5 * 0.95, 0.52 + f * 0.44 + L * 0.16, L * 0.54, -s * 1.22, yaprak(0.17 + 0.02 / (L + 0.05) * 0.4, 0.62, 0.42 + f * 0.08 + r() * 0.06, 0.4 + (p % 2) * 0.12, N, L * 0.5), k);
      }
    }
    // palmiye: ince şeritler
    {
      const k = [0.5, 0.5, 0.5];
      for (let p = 0; p < 40; p++) {
        const f = p / 40,
          L = 0.215 * Math.pow(sin(PI * (0.14 + f * 0.8)), 0.6);
        for (const s of [-1, 1]) t.bas(0.75 + s * L * 0.42, 0.515 + f * 0.4 + L * 0.3, L * 0.54, -s * (0.95 - f * 0.45), yaprak(0.13 + 0.014 / (L + 0.03), 0.6, 0.4 + r() * 0.12, 0.35 + (p % 2) * 0.15, N, L * 0.5), k);
      }
      t.bas(0.75, 0.74, 0.235, 0, (x, y) => (abs(x) > 0.028 * (1.3 - y) || abs(y) > 0.98 ? null : [1, 0.6, 0.8]), k);
    }
    return t;
  },
};
/** yumuşat: noktasal çizimde üst örnekleme yerine küçük kutu */
const uret = (ad, N) => {
  const L = new Uint8Array(N * N),
    H = new Uint8Array(N * N),
    b = x => kis(Math.round(x * 255), 0, 255);
  let A = null;
  if (NOK[ad]) {
    const f = NOK[ad],
      l = new Float32Array(N * N),
      h = new Float32Array(N * N);
    for (let j = 0, o = 0; j < N; j++)
      for (let i = 0; i < N; i++, o++) {
        for (const [a, c] of [
          [0.25, 0.3],
          [0.75, 0.7],
        ]) {
          const r = f((i + a) / N, (j + c) / N);
          l[o] += r[0] / 2;
          h[o] += r[1] / 2;
        }
      }
    // ortalama parlaklık yansız kalsın: doku rengi koyultmaz
    let m = 0;
    for (const x of l) m += x;
    m /= l.length;
    for (let o = 0; o < l.length; o++) {
      L[o] = b((l[o] * 0.5) / m);
      H[o] = b(h[o]);
    }
  } else {
    const t = CIZ[ad](N * 2),
      M = N * 2,
      kart = ad === 'kart' || ad === 'dal',
      w = new Float32Array(N * N),
      l = new Float32Array(N * N);
    if (kart) A = new Uint8Array(N * N);
    let m = 0,
      mw = 0;
    for (let j = 0, o = 0; j < N; j++)
      for (let i = 0; i < N; i++, o++) {
        let a = 0,
          p = 0,
          h = 0;
        for (const q of [0, 1, M, M + 1]) {
          const z = j * 2 * M + i * 2 + q,
            c = kart ? t.A[z] + 1e-4 : 1;
          a += c / 4;
          p += (t.L[z] * c) / 4;
          h += (t.H[z] * c) / 4;
        }
        l[o] = p / a;
        w[o] = a;
        H[o] = b(h / a);
        m += p;
        mw += a;
        if (A) A[o] = b(a);
      }
    m /= mw;
    for (let o = 0; o < l.length; o++) L[o] = b((l[o] * 0.5) / m);
  }
  return { L, H, A };
};
if (!isMainThread) {
  for (const ad of workerData.L) {
    const r = uret(ad, workerData.N);
    parentPort.postMessage({ ad, ...r });
  }
} else {
  const [b, ...sec] = process.argv.slice(2),
    N = +b || 512,
    ad = YUZEY.map(y => y.ad).filter(a => (NOK[a] || CIZ[a]) && (!sec.length || sec.includes(a))),
    d = new URL('../../.cache/yuzey/', import.meta.url).pathname,
    P = process.env.BPY;
  if (!P) throw Error('BPY: içinde Pillow olan python');
  mkdirSync(d, { recursive: true });
  mkdirSync(d + '../../assets/doku', { recursive: true });
  const L = [[], [], [], []];
  ad.forEach((a, i) => L[i % 4].push(a));
  await Promise.all(
    L.filter(l => l.length).map(
      l =>
        new Promise((ok, no) => {
          const w = new Worker(new URL(import.meta.url), { workerData: { L: l, N } });
          w.on('message', ({ ad, L, H, A }) => writeFileSync(d + ad + '.ham', Buffer.concat([L, H, ...(A ? [A] : [])])));
          w.on('error', no);
          w.on('exit', ok);
        }),
    ),
  );
  // tek kanal, üst üste: L, H (ve A). Renk kanalı olmadığından küçülür
  const py = `import sys
from PIL import Image
d,o,N=sys.argv[1],sys.argv[2],int(sys.argv[3])
for a in sys.argv[4:]:
    b=open(d+a+'.ham','rb').read(); Image.frombytes('L',(N,len(b)//N),b).convert('RGB').save(o+a+'.webp',quality=${process.env.KAL || 78},method=6)
`;
  execFileSync(P, ['-I', '-c', py, d, d + '../../assets/doku/', '' + N, ...ad]);
  console.log(ad.map(a => a + ' ' + (readFileSync(d + '../../assets/doku/' + a + '.webp').length >> 10) + 'KB').join(', '));
}
