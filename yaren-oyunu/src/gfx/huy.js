// Beklerken kendiliğinden yapılan küçük hareketler: bakınma, silkelenme, koklama, kaşınma, esneme...
import { r, mv, sc, S, C, PI, cl, ease, ss, pulse } from './kemik.js';
/** beklerken yapılan küçük hareketler */
export function huy(A, n, q, at) {
  const h = pulse(q, 0, 0.18, 0.82, 1),
    P = A.plan;
  if (n === 'look') {
    const y = S(q * PI * 2) * 0.6;
    r('head', S(q * PI * 4) * 0.05 * h, y * h, 0);
    r('chest', 0, y * 0.2 * h);
    A.ears.forEach(e => r(e, 0.1 * h));
  } else if (n === 'shake') {
    const k = S(at * 42) * h * (1 - q * 0.3);
    r('chest', 0, 0, k * 0.12);
    r('head', 0, 0, S(at * 42 - 0.6) * 0.22 * h);
    r('hips', 0, 0, S(at * 42 - 1.4) * 0.08 * h);
    A.ears.forEach(e => r(e, 0, 0, S(at * 42 - 1) * 0.4 * h));
    A.tails.forEach(e => r(e, 0, S(at * 42 - 2) * 0.25 * h));
    r('wingL', 0, 0, (0.35 + k * 0.4) * h);
    r('wingR', 0, 0, -(0.35 - k * 0.4) * h);
  } else if (n === 'sniff') {
    r('neck', 0.35 * h);
    r('head', 0.35 * h + S(at * 16) * 0.05 * h, S(at * 2.4) * 0.18 * h);
    r('chest', 0.06 * h);
  } else if (n === 'scratch') {
    r('legBR', -0.75 * h + S(at * 30) * 0.16 * h);
    r('legBR2', -0.35 * h);
    r('root', 0, 0, 0.1 * h);
    r('head', 0.1 * h, -0.25 * h, -0.32 * h);
  } else if (n === 'stretch') {
    if (P === 'human' || P === 'biped') {
      r('armL', -2.5 * h, 0, 0.35 * h);
      r('armR', -2.5 * h, 0, -0.35 * h);
      r('chest', -0.14 * h);
      r('head', -0.2 * h);
      mv('root', 0, 0.018 * h, 0);
    } else {
      r('root', 0.2 * h);
      mv('root', 0, -0.03 * h, -0.05 * h);
      r('legFL', -0.75 * h);
      r('legFR', -0.75 * h);
      r('head', -0.4 * h);
      A.tails.forEach(k => r(k, 0.2 * h));
    }
  } else if (n === 'hop2') {
    const y = Math.abs(S(q * PI * 2));
    mv('root', 0, y * 0.1, 0);
    r('wingL', 0, 0, y * 0.5);
    r('wingR', 0, 0, -y * 0.5);
    r('armL', -y * 0.5);
    r('armR', -y * 0.5);
  } else if (n === 'shift') {
    r('hips', 0, 0, 0.07 * h);
    mv('root', 0.025 * h, -0.006 * h, 0);
    r('legR', -0.1 * h, 0, -0.07 * h);
    r('legL', 0, 0, -0.07 * h);
    r('legR2', 0.2 * h);
    r('armR', -0.3 * h, 0, 0.25 * h);
    r('armR2', -1.1 * h);
    r('head', 0, 0.2 * h, -0.05 * h);
  } else if (n === 'talk') {
    r('armR', -0.7 * h, 0, 0.1);
    r('armR2', -0.8 * h + S(at * 9) * 0.2 * h);
    r('head', S(at * 8) * 0.06 * h);
  }
}
