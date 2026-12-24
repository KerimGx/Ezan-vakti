// Bir kez oynayan hareketler: vuruş, seslenme, sarsılma, bayılma, sevinme, el sallama...
import { r, mv, sc, S, PI, cl, ease, pulse } from './kemik.js';
import { huy } from './huy.js';
const YERDE = /^(quad|hop|biped|bird|crab|human|frog|snail)$/,
  out = t => 1 - (1 - t) ** 3;
/** A.goz ve A.agiz: hareketin istediği yüz (yoksa null) */
export function eylem(A, n, q, at) {
  const P = A.plan;
  let eye = null,
    mo = null;
  if (n === 'attack') {
    const w1 = pulse(q, 0, 0.25, 0.32, 0.45),
      h = pulse(q, 0.32, 0.48, 0.55, 1);
    mv('root', 0, w1 * -0.05 + h * 0.1, w1 * -0.2 + h * 0.46);
    r('root', w1 * -0.22 + h * 0.26);
    sc('root', 1 + w1 * 0.06 - h * 0.04, 1 - w1 * 0.09 + h * 0.03, 1 + w1 * 0.02 + h * 0.07);
    r('head', w1 * -0.2 + h * 0.25);
    r('chest', 0, w1 * 0.22 - h * 0.3);
    r('armR', -h * 1.9 + w1 * 0.7);
    r('armL', -h * 0.8 - w1 * 0.3);
    r('wingL', 0, 0, w1 * 0.6 - h * 0.6);
    r('wingR', 0, 0, -w1 * 0.6 + h * 0.6);
    for (const s of ['L', 'R']) {
      r('legF' + s, -h * 0.55 + w1 * 0.2);
      r('legB' + s, h * 0.4 - w1 * 0.15);
    }
    A.tails.forEach(k => (P === 'crab' ? r(k, h * 0.2 - w1 * 0.08) : r(k, w1 * -0.16 + h * 0.1)));
    mo = q > 0.3 ? 1 : 0;
    eye = 0;
  } else if (n === 'cast' || n === 'roar') {
    const c = pulse(q, 0, 0.3, 0.6, 1),
      v = pulse(q, 0.3, 0.45, 0.75, 0.95);
    mv('root', 0, c * 0.07, -c * 0.06 + v * 0.12);
    r('root', -c * 0.16 + v * 0.22);
    sc('root', 1 - c * 0.02 + v * 0.05, 1 + c * 0.05 - v * 0.06, 1 - c * 0.02 + v * 0.05);
    r('head', -c * 0.3 + v * 0.3);
    r('neck', -c * 0.1);
    r('armL', -c * 1.5, 0, c * 0.4);
    r('armR', -c * 1.5, 0, -c * 0.4);
    r('wingL', 0, 0, c * 0.6);
    r('wingR', 0, 0, -c * 0.6);
    A.tails.forEach((k, i) => r(k, -v * 0.12, S(at * 14 - i) * 0.12 * c));
    if (v > 0.1) {
      mo = 1;
      r('head', S(at * 70) * 0.02, S(at * 60) * 0.02);
    }
    sc('chest', 1 + c * 0.06, 1 + c * 0.06, 1 + c * 0.06);
  } else if (n === 'hurt') {
    const h = pulse(q, 0, 0.12, 0.3, 1),
      y = S(q * PI * 3) * (1 - q);
    mv('root', S(at * 48) * 0.045 * h, Math.max(0, S(cl(q * 2.4) * PI)) * 0.09, -h * 0.24);
    r('root', -h * 0.26 + y * 0.05, h * 0.12, S(at * 30) * 0.05 * h);
    sc('root', 1 + h * 0.05, 1 - h * 0.07, 1 + h * 0.05);
    r('head', -h * 0.3);
    r('armL', h * 0.5, 0, h * 0.5);
    r('armR', h * 0.5, 0, -h * 0.5);
    r('wingL', 0, 0, h * 0.5);
    r('wingR', 0, 0, -h * 0.5);
    eye = 4;
    mo = 2;
  } else if (n === 'dodge') {
    const h = pulse(q, 0, 0.3, 0.5, 1);
    mv('root', h * 0.55, h * 0.12, 0);
    r('root', 0, 0, -h * 0.26);
  } else if (n === 'guard') {
    const h = pulse(q, 0, 0.2, 0.6, 1);
    mv('root', 0, -h * 0.03, -h * 0.07);
    sc('root', 1 + h * 0.04, 1 - h * 0.08, 1 + h * 0.04);
    r('head', h * 0.25);
    r('armL', -h * 1.3, 0, -h * 0.4);
    r('armR', -h * 1.3, 0, h * 0.4);
    r('wingL', 0, 0, -h * 0.3);
    r('wingR', 0, 0, h * 0.3);
    eye = 2;
  } else if (n === 'faint') {
    const h = ease(cl(q * 1.4)),
      z = q > 0.7 ? S(((q - 0.7) / 0.3) * PI) * 0.05 : 0;
    if (YERDE.test(P)) {
      r('root', 0, 0, h * 1.35 - z);
      mv('root', -h * 0.25, h * A.a.radius * 0.22 + z * 0.3, 0);
      for (const l of ['legFL', 'legFR', 'legBL', 'legBR', 'legL', 'legR']) r(l, S(l.length + h * 3) * 0.3 * h);
    } else {
      mv('root', 0, -h * Math.min(0.6, A.a.height * 0.3), 0);
      r('root', h * 0.9, 0, h * 0.3);
    }
    r('head', h * 0.3);
    eye = q < 0.25 ? 4 : 2;
    mo = 2;
  } else if (n === 'happy') {
    const h = Math.abs(S(q * PI * 3)) * (1 - q * 0.4),
      ez = Math.max(0, 1 - h * 5) * (q > 0.05 && q < 0.95 ? 1 : 0);
    mv('root', 0, h * 0.22, 0);
    sc('root', 1 + ez * 0.05, 1 - ez * 0.08, 1 + ez * 0.05);
    r('root', 0, S(q * PI * 2) * 0.3, 0);
    r('head', -0.12);
    r('armL', -h * 2.2, 0, 0.5 * h);
    r('armR', -h * 2.2, 0, -0.5 * h);
    r('wingL', 0, 0, h * 0.7);
    r('wingR', 0, 0, -h * 0.7);
    A.tails.forEach(k => r(k, 0, S(at * 18) * 0.22));
    eye = 3;
    mo = 3;
  } else if (n === 'wave') {
    const h = pulse(q, 0, 0.15, 0.85, 1);
    r('armR', 0, 0, -h * 2.5);
    r('armR2', 0, 0, -h * 0.3 + S(at * 12) * 0.4 * h);
    r('chest', 0, 0, h * 0.06);
    r('head', 0, 0, h * 0.1);
    eye = q > 0.2 && q < 0.8 ? 3 : 0;
    mo = 3;
  } else if (n === 'lift') {
    const h = pulse(q, 0, 0.3, 0.8, 1);
    r('armR', -h * 2.6);
    r('armR2', h * 0.2);
    r('head', -h * 0.3);
    r('chest', -h * 0.08);
    mv('root', 0, h * 0.02, 0);
  } else if (n === 'scared') {
    const h = pulse(q, 0, 0.12, 0.8, 1),
      z = S(at * 44) * 0.018 * h;
    mv('root', z, Math.max(0, S(cl(q * 5) * PI)) * 0.1 - h * 0.03, -h * 0.08);
    r('root', -h * 0.08);
    r('armL', -h * 1.9, 0, -h * 0.45);
    r('armR', -h * 1.9, 0, h * 0.45);
    r('armL2', -h * 1.2);
    r('armR2', -h * 1.2);
    r('head', -h * 0.12, S(at * 6) * 0.2 * h);
    eye = q < 0.75 ? 4 : 0;
    mo = 2;
  } else if (n === 'nod') {
    r('head', S(q * PI * 2.5) ** 2 * 0.3 * (1 - q * 0.4));
    eye = 3;
    mo = 3;
  } else if (n === 'spawn') {
    const h = out(q);
    sc('root', 0.2 + h * 0.8, h * (1 + S(q * PI) * 0.25), 0.2 + h * 0.8);
  } else {
    huy(A, n, q, at);
  }
  A.goz = eye;
  A.agiz = mo;
}
