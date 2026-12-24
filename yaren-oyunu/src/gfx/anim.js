// İskelet planına göre prosedürel animasyon: yürüyüş, koşu, bekleme huyları, duruşlar ve bunların arasında yumuşak geçiş
import { POZ } from './poz.js';
export const HANIM = /^(hero[24]|hanim|hacK|mkzehra|yr_\w+_k$)/;
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  cl = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x),
  ease = t => t * t * (3 - 2 * t),
  out = t => 1 - (1 - t) ** 3,
  ss = (a, b, x) => ease(cl((x - a) / (b - a)));
const pulse = (t, a, b, c, d) => (t < a ? 0 : t < b ? ease((t - a) / (b - a)) : t < c ? 1 : t < d ? 1 - ease((t - c) / (d - c)) : 0);
export const ACT = {
  attack: 0.75,
  cast: 1.05,
  hurt: 0.6,
  faint: 1.2,
  happy: 1.3,
  roar: 1.1,
  dodge: 0.5,
  guard: 0.7,
  spawn: 0.6,
  wave: 1.6,
  talk: 1.1,
  lift: 1.6,
  scared: 1.5,
  nod: 0.8,
  shake: 0.9,
  stretch: 1.7,
  sniff: 1.6,
  scratch: 1.5,
  look: 2.2,
  hop2: 0.7,
  shift: 2.4,
};
/** geçiş süresi: darbe hızlı, duruşlar yavaş */
const GEC = { hurt: 0.06, attack: 0.08, dodge: 0.06, guard: 0.1, faint: 0.16, spawn: 0 };
/** beklerken kendiliğinden yapılan küçük hareketler */
const BEKLE = {
  human: ['look', 'shift', 'stretch', 'look'],
  quad: ['look', 'shake', 'sniff', 'scratch', 'stretch'],
  hop: ['look', 'shake', 'sniff', 'hop2'],
  biped: ['look', 'shake', 'stretch', 'hop2'],
  bird: ['look', 'shake', 'sniff', 'hop2'],
  frog: ['look', 'hop2'],
  crab: ['look', 'hop2'],
};
const YERDE = new Set(['quad', 'hop', 'biped', 'bird', 'crab', 'human', 'frog', 'snail']);
export class Animator {
  constructor(a) {
    this.a = a;
    this.t = Math.random() * 20;
    this.speed = 0;
    this.act = null;
    this.at = 0;
    this.blink = 1 + Math.random() * 3;
    this.plan = a.meta.plan || 'quad';
    this.phase = 0;
    this.mood = null;
    this.sleep = false;
    this.talking = 0;
    this.lookY = 0;
    this.lookX = 0;
    this.hold = null;
    this.k = 1;
    this.names = a.bones.map(b => b.name);
    this.tails = this.names.filter(n => /^tail\d/.test(n));
    this.ears = this.names.filter(n => /^ear[LR]$/.test(n));
    this.seed = Math.random() * 9;
    /** otur: 1 olunca dört ayaklı çöker. pose: 'kiyam', 'ruku'... (poz.js). selam: başın sağa sola dönüşü. bekle: beklerken kendi kendine kıpırdasın mı */
    this.kadin = HANIM.test(a.modelName || '');
    /* hanımlar rükünleri kendi duruşlarıyla kılar */ this.otur = 0;
    this.ot = 0;
    this.pose = null;
    this.selam = 0;
    this.sl = 0;
    this.bekle = true;
    this.bt = 3 + Math.random() * 6;
    this.act2 = null;
    this.a2 = 0;
    const n = a.bones.length * 9;
    this.prev = new Float32Array(n);
    this.off = new Float32Array(n);
    this.bk = 0;
    this.bd = 0.2;
    this.key = '';
    this.no = 0;
    this.hazir = false;
    this.sp0 = 0;
    this.ry0 = null;
    this.turn = 0;
    this.yl = 0;
    this.ylv = 0;
    this.pl = 0;
    this.plv = 0;
  }
  play(n, cb) {
    this.act = n;
    this.at = 0;
    this.cb = cb;
    this.dur = ACT[n] || 1;
    this.no++;
    this.act2 = null;
    this.bt = 5 + Math.random() * 6;
  }
  /** hareketten doğan gecikme: kuyruk, saç, pelerin ve kulaklar geriden gelir */
  savrul(dt) {
    const a = this.a,
      ry = a.rotation.y;
    let d = this.ry0 === null ? 0 : (ry - this.ry0) % 6.28319;
    if (d > PI) d -= 6.28319;
    if (d < -PI) d += 6.28319;
    this.ry0 = ry;
    const w = dt > 0 ? cl(d / dt, -9, 9) : 0;
    this.turn += (w - this.turn) * (1 - Math.exp(-9 * dt));
    const acc = dt > 0 ? cl((this.speed - this.sp0) / dt, -6, 6) : 0;
    this.sp0 = this.speed;
    const h = Math.min(dt, 0.033);
    this.ylv += ((-this.turn * 0.11 - this.yl) * 90 - this.ylv * 9) * h;
    this.yl = cl(this.yl + this.ylv * h, -1, 1);
    this.plv += ((acc * 0.07 - this.pl) * 80 - this.plv * 8) * h;
    this.pl = cl(this.pl + this.plv * h, -0.7, 0.7);
  }
  update(dt) {
    const a = this.a,
      B = a.B,
      R = a.rest;
    this.t += dt;
    this.savrul(dt);
    const t = this.t + this.seed,
      sp = this.speed;
    this.phase += dt * (this.plan === 'human' ? 9.5 : 11) * (0.35 + sp * 0.75) * (sp > 0.02 ? 1 : 0) * this.k;
    for (const b of a.bones) {
      b.rotation.set(0, 0, 0);
      b.position.copy(R[b.name]);
      b.scale.setScalar(1);
    }
    const r = (n, x = 0, y = 0, z = 0) => {
        const b = B[n];
        if (b) {
          b.rotation.x += x;
          b.rotation.y += y;
          b.rotation.z += z;
        }
      },
      mv = (n, x, y, z) => {
        const b = B[n];
        if (b) {
          b.position.x += x;
          b.position.y += y;
          b.position.z += z;
        }
      },
      sc = (n, x, y, z) => {
        const b = B[n];
        if (b) b.scale.set(b.scale.x * x, b.scale.y * y, b.scale.z * z);
      };
    const p = this.phase,
      br = S(t * 2.1),
      w = Math.min(1, sp * 1.6),
      rn = ss(0.62, 1.02, sp),
      P = this.plan,
      tn = cl(this.turn, -5, 5),
      poz = P === 'human' && this.pose ? (this.kadin && POZ['k_' + this.pose]) || POZ[this.pose] : null,
      iki = P === 'biped' || P === 'human';
    this.ot += ((this.otur && (P === 'quad' || P === 'hop') && sp < 0.05 && !this.act ? 1 : 0) - this.ot) * (1 - Math.exp(-5 * dt));
    this.sl += (this.selam - this.sl) * (1 - Math.exp(-4.5 * dt));
    // --- beklerken yaşam ---
    if (!poz) {
      sc('chest', 1 + br * 0.014, 1 + br * 0.02, 1 + br * 0.014);
      r('head', S(t * 1.05) * 0.035 + br * 0.012 + this.lookX, S(t * 0.47) * 0.1 + this.lookY + tn * 0.06, S(t * 0.73) * 0.03 - tn * 0.02);
    } else r('head', this.lookX, this.lookY);
    const tw = Math.max(0, S(t * 0.9 + 1) - 0.93) * 14;
    this.ears.forEach((e, i) => {
      const s = e.endsWith('L') ? 1 : -1;
      r(e, S(t * 2.1 + i) * 0.03 - w * 0.22 - rn * 0.15 + this.pl * 0.5, this.yl * 0.25, s * (S(t * 1.7) * 0.05 + (i ? tw : 0) * S(t * 34) * 0.16) + this.yl * 0.3);
    });
    r('earL2', this.pl * 0.4, 0, S(t * 2.6) * 0.13 + this.yl * 0.3);
    r('earR2', this.pl * 0.4, 0, S(t * 2.6 + 0.7) * 0.13 + this.yl * 0.3);
    this.tails.forEach((n, i) => {
      r(n, S(t * 1.6 - i * 0.55) * 0.055 + w * 0.03 - this.pl * (0.25 + i * 0.12), S(t * 2.3 - i * 0.6) * (0.11 + w * 0.1) + this.yl * (0.4 + i * 0.22), 0);
    });
    if (YERDE.has(P) && w > 0.01) r('root', 0, 0, cl(-tn * 0.045 * w, -0.16, 0.16));
    if (P === 'quad' || P === 'hop') {
      if (P === 'hop' && sp > 0.02) {
        const h = Math.abs(S(p * 0.5)),
          yk = C(p * 0.5) * Math.sign(S(p * 0.5)),
          ez = Math.max(0, 1 - h * 4) * w;
        mv('root', 0, h * (0.24 + rn * 0.08) * w, 0);
        r('root', yk * -0.24 * w);
        sc('root', 1 + ez * 0.05, 1 - ez * 0.09 + h * 0.03 * w, 1 + ez * 0.05);
        for (const q of ['FL', 'FR']) r('leg' + q, (-0.75 * h + 0.1) * w);
        for (const q of ['BL', 'BR']) r('leg' + q, (1.0 * h - 0.12) * w);
        r('earL', -0.35 * yk * w);
        r('earR', -0.35 * yk * w);
      } else {
        // tırıstan dörtnala
        const o = [
            ['FL', 0, 0],
            ['BR', 0.35, 2.95],
            ['FR', PI, 0.55],
            ['BL', PI + 0.35, 2.45],
          ],
          am = 0.62 + rn * 0.22;
        for (const [n, o0, o1] of o) {
          const f = p + o0 + (o1 - o0) * rn,
            s = S(f);
          r('leg' + n, -s * am * w);
          r('leg' + n + '2', Math.max(0, C(f)) * (0.78 + rn * 0.35) * w * (n[0] === 'F' ? 0.85 : 0.75));
        }
        if (P !== 'hop') {
          const f = S(p + 0.3);
          mv('root', 0, (Math.abs(S(p)) * 0.035 * (1 - rn) + (f * 0.5 + 0.5) * 0.085 * rn) * w, 0);
          r('root', C(p + 0.3) * -0.09 * rn * w);
          r('hips', S(p + 1.2) * 0.12 * rn * w, 0, S(p) * 0.03 * (1 - rn) * w);
          r('chest', (S(p * 2) * 0.03 * (1 - rn) - S(p + 1.2) * 0.16 * rn) * w, 0, S(p) * -0.035 * (1 - rn) * w);
          r('head', (S(p * 2 + 1) * -0.05 * (1 - rn) - C(p + 0.3) * -0.08 * rn) * w);
        }
      }
      for (const s of ['L', 'R']) {
        const q = s === 'L' ? 1 : -1;
        r('wing' + s, 0, 0, q * (S(t * 1.8) * 0.07 - 0.1) + q * w * S(p) * 0.25);
        r('wing' + s + '2', 0, 0, q * S(t * 1.8 - 0.8) * 0.07);
      }
      if (this.ot > 0.004) this.cok(r, mv, this.ot, t);
    } else if (iki) {
      if (poz) {
        poz(r, mv, sc, t, this);
        r('head', 0, this.sl * 1.15);
        r('hairB', S(t * 1.6) * 0.03);
        r('lamp', 0);
        if (B.lamp) sc('lamp', 0.01, 0.01, 0.01);
      } else {
        const hv = a.meta.heavy ? 0.7 : 1,
          s = S(p),
          c = C(p),
          am = 0.72 + rn * 0.24;
        sc('etek', 1 + 0.06 * w, 1, 1 + w * (0.16 + rn * 0.46));
        mv('etek', 0, 0, rn * 0.03 * w);
        r('legL', s * -am * w - rn * 0.12 * w);
        r('legR', s * am * w - rn * 0.12 * w);
        r('legL2', (Math.max(0, c) * (0.9 + rn * 0.55) + rn * 0.18) * w);
        r('legR2', (Math.max(0, -c) * (0.9 + rn * 0.55) + rn * 0.18) * w);
        r('armL', s * (0.7 + rn * 0.2) * w * hv + br * 0.02, rn * 0.12 * w, -0.04 - br * 0.02 + rn * 0.1 * w);
        r('armR', -s * (0.7 + rn * 0.2) * w * hv + br * 0.02, -rn * 0.12 * w, 0.04 + br * 0.02 - rn * 0.1 * w);
        r('armL2', -0.3 * w - rn * 0.95 * w - Math.max(0, -s) * 0.3 * w);
        r('armR2', -0.3 * w - rn * 0.95 * w - Math.max(0, s) * 0.3 * w);
        const yer = Math.abs(S(p + 0.25)),
          ez = Math.max(0, 1 - yer * 3.2) * w;
        mv('root', 0, yer * (0.045 + rn * 0.035) * w - ez * 0.012, 0);
        sc('hips', 1 + ez * 0.02, 1 - ez * 0.035, 1 + ez * 0.02);
        r('chest', (0.09 + rn * 0.13) * w + cl(this.pl * 0.35, -0.2, 0.2), s * (0.1 + rn * 0.06) * w, 0);
        r('hips', 0, s * -0.09 * w, s * 0.04 * w);
        r('head', -(0.06 + rn * 0.1) * w - S(p * 2) * 0.025 * w, s * -0.07 * w);
        r('hairB', S(t * 2) * 0.05 + w * 0.32 + rn * 0.25 + S(p * 2) * 0.1 * w - this.pl * 0.5, this.yl * 0.3, this.yl * 0.7);
        r('cape', 0.04 + S(t * 1.6) * 0.04 + w * (0.42 + S(p * 2) * 0.09) + rn * 0.32 + this.pl * 0.3, this.yl * 0.3, this.yl * 0.45);
        r('cape2', S(t * 1.6 - 0.8) * 0.06 + w * 0.25 + S(p * 2 - 1) * 0.12 * w, this.yl * 0.3);
        r('puff', S(t * 1.5) * 0.3);
        if (B.puff) sc('puff', 1 + S(t * 2) * 0.12, 1 + S(t * 2) * 0.12, 1 + S(t * 2) * 0.12);
        if (!w && P === 'human') {
          r('hips', 0, 0, S(t * 0.55) * 0.025);
          mv('root', S(t * 0.55) * 0.008, 0, 0);
          r('armL', 0, 0, S(t * 0.55) * -0.02);
          r('armR', 0, 0, S(t * 0.55) * -0.02);
        }
        if (this.hold === 'lamp') {
          r('armR', -0.95 + s * 0.2 * w, 0, 0.12);
          r('armR2', -0.35 + rn * 0.8 * w);
          r('lamp', 0.95 + 0.35 + S(t * 2.4) * 0.12 + S(p * 2) * 0.15 * w - this.pl * 0.6, 0, S(t * 1.9) * 0.1 + this.yl * 0.5);
        } else if (this.hold === 'olta') {
          const g = this.gerili || 0;
          r('armR', -1.02 - g * 0.3 + S(t * 2) * 0.02, 0, 0.3);
          r('armR2', -0.5 - g * 0.25);
          r('armL', -1.0 - g * 0.35 + S(t * 2) * 0.02, 0, -0.52);
          r('armL2', -0.62 - g * 0.2, 0, -0.3);
          r('chest', -0.2 * g + S(t * 9) * 0.02 * g);
          r('head', 0.1 * g);
          r('hips', -0.05 * g);
          sc('lamp', 0.01, 0.01, 0.01);
        } else r('lamp', S(t * 2) * 0.06 + s * 0.3 * w - this.pl * 0.8, 0, this.yl * 0.6);
        if (this.talking > 0 && P === 'human' && !w && !this.act) {
          const q = S(t * 2.6),
            e = S(t * 1.7 + 1);
          r('armR', -0.35 - Math.max(0, q) * 0.4, 0, 0.1);
          r('armR2', -0.75 - Math.max(0, q) * 0.35);
          r('armL', -0.2 - Math.max(0, e) * 0.3, 0, -0.08);
          r('armL2', -0.5 - Math.max(0, e) * 0.4);
          r('head', S(t * 5.2) * 0.035, e * 0.05);
          r('chest', 0, q * 0.04);
        }
      }
    } else if (P === 'bird') {
      const h = Math.abs(S(p));
      r('legL', S(p) * -(0.6 + rn * 0.2) * w);
      r('legR', S(p) * (0.6 + rn * 0.2) * w);
      r('legL2', Math.max(0, C(p)) * 0.7 * w);
      r('legR2', Math.max(0, -C(p)) * 0.7 * w);
      mv('root', 0, h * (0.04 + rn * 0.03) * w, 0);
      r('root', rn * 0.12 * w, 0, S(p) * 0.06 * w);
      r('neck', S(p * 2) * 0.1 * w + br * 0.02);
      r('neck2', S(p * 2) * -0.1 * w - br * 0.02);
      for (const s of ['L', 'R']) {
        const q = s === 'L' ? 1 : -1;
        r('wing' + s, 0, 0, q * (S(t * 2) * 0.05 + w * S(p * 2) * (0.3 + rn * 0.35) + rn * 0.3 * w));
        r('wing' + s + '2', 0, 0, q * S(t * 2 - 0.7) * 0.06);
      }
    } else if (P === 'fly') {
      const f = S(t * (a.radius > 0.7 ? 7.5 : 11));
      mv('root', S(t * 1.1) * 0.03, S(t * 2.4) * 0.055 + 0.03, 0);
      r('root', w * 0.28 + this.pl * 0.3, 0, cl(-tn * 0.09, -0.3, 0.3));
      for (const s of ['L', 'R']) {
        const q = s === 'L' ? 1 : -1;
        r('wing' + s, f * 0.12, q * f * -0.42, q * (f * 0.28 + 0.06));
        r('wing' + s + '2', 0, q * S(t * 9 - 0.8) * -0.25, q * f * 0.16);
        r('lw' + s, 0, q * f * -0.32, 0);
      }
    } else if (P === 'fish') {
      mv('root', 0, S(t * 2) * 0.06 + 0.02, 0);
      const k = 5 + w * 7,
        m = 0.16 + w * 0.2;
      r('root', S(t * 1.3) * 0.05, S(t * k + 1.4) * m * 0.35, cl(-tn * 0.1, -0.35, 0.35));
      r('tail1', 0, S(t * k) * m);
      r('tail2', 0, S(t * k - 0.9) * m * 1.7);
      for (const s of ['L', 'R']) r('wing' + s, 0, (s === 'L' ? 1 : -1) * (S(t * 5) * 0.3 - 0.1), 0);
    } else if (P === 'swim') {
      mv('root', 0, S(t * 1.6) * 0.05, 0);
      r('root', S(t * 1.6 + 1) * 0.04, 0, cl(-tn * 0.06, -0.2, 0.2));
      const k = 2.2 + w * 3.5;
      for (const s of ['L', 'R']) {
        const q = s === 'L' ? 1 : -1;
        r('legF' + s, 0, q * C(t * k) * 0.22, q * S(t * k) * 0.4);
        r('legF' + s + '2', 0, 0, q * S(t * k - 0.8) * 0.35);
        r('legB' + s, 0, 0, q * S(t * k + 1) * 0.25);
      }
    } else if (P === 'frog') {
      const h = Math.abs(S(p * 0.45));
      if (sp > 0.02) {
        const ez = Math.max(0, 1 - h * 4) * w;
        mv('root', 0, h * 0.3 * w, 0);
        r('root', -h * 0.2 * w);
        sc('root', 1 + ez * 0.06, 1 - ez * 0.1, 1 + ez * 0.06);
        for (const s of ['L', 'R']) {
          r('leg' + s, h * 0.7 * w);
          r('leg' + s + '2', h * 0.5 * w);
          r('arm' + s, h * -0.7 * w);
        }
      }
      sc('hips', 1 + br * 0.02, 1 - br * 0.02, 1 + br * 0.02);
    } else if (P === 'snail') {
      const q = S(p * 0.6) * 0.06 * w;
      sc('hips', 1, 1, 1 + q);
      r('neck', S(t * 1.2) * 0.05);
      r('earL', S(t * 1.4) * 0.12, 0, S(t * 1.1) * 0.1);
      r('earR', S(t * 1.3 + 2) * 0.12, 0, S(t * 1.2 + 1) * 0.1);
      r('shell', 0, 0, S(p * 0.6) * 0.05 * w + this.yl * 0.2);
    } else if (P === 'float') {
      mv('root', 0, S(t * 1.8) * 0.06 + 0.02, 0);
      r('root', w * 0.15 + this.pl * 0.3, 0, S(t * 1.2) * 0.06 + cl(-tn * 0.05, -0.2, 0.2));
      r('tail1', S(t * 2) * 0.1 - w * 0.4, 0, S(t * 1.7) * 0.14);
      r('tail2', S(t * 2 - 0.7) * 0.14, 0, S(t * 1.7 - 0.7) * 0.2);
      r('bal', S(t * 1.1) * 0.035 - this.pl * 0.3, 0, S(t * 1.3) * 0.05 + this.yl * 0.3);
      r('armL', 0, 0, S(t * 2.4) * 0.22);
      r('armR', 0, 0, -S(t * 2.4) * 0.22);
      for (const s of ['L', 'R']) r('wing' + s, 0, (s === 'L' ? 1 : -1) * S(t * 2.4) * -0.25, (s === 'L' ? 1 : -1) * S(t * 2.4) * 0.08);
    } else if (P === 'crab') {
      mv('root', 0, Math.abs(S(p)) * 0.025 * w, 0);
      ['legF', 'legM', 'legB'].forEach((n, i) =>
        ['L', 'R'].forEach((s, j) => {
          const q = j ? -1 : 1,
            f = p + ((i + j) % 2) * PI;
          r(n + s, 0, S(f) * 0.35 * w, q * Math.max(0, C(f)) * 0.3 * w);
        }),
      );
      for (const s of ['L', 'R']) {
        const q = s === 'L' ? 1 : -1;
        r('arm' + s, S(t * 1.9 + q) * 0.07, S(t * 1.3) * 0.08 * q, 0);
        r('arm' + s + '2', 0, S(t * 2.6 + q) * 0.1, 0);
      }
    } else if (P === 'serpent') {
      r('chest', 0, S(t * 1.1) * 0.09 + this.yl * 0.2, S(t * 1.3) * 0.05);
      r('neck', 0, S(t * 1.1 - 0.6) * 0.1, S(t * 1.3 - 0.5) * 0.07);
      r('neck2', 0, 0, S(t * 1.3 - 1) * -0.09);
      r('hips', 0, w * S(p * 0.5) * 0.1, 0);
    } else if (P === 'spirit') {
      mv('root', 0, S(t * 1.3) * 0.09 + 0.08, 0);
      r('root', w * 0.12 + this.pl * 0.25, 0, cl(-tn * 0.05, -0.2, 0.2));
      for (let i = 0; i < 4; i++) r('skirt' + i, S(t * 1.6 + i * 1.6) * 0.16 - this.pl * 0.4, 0, C(t * 1.4 + i) * 0.13 + this.yl * 0.3);
      for (const s of ['L', 'R']) {
        const q = s === 'L' ? 1 : -1;
        r('arm' + s, S(t * 1.2 + q) * 0.12, 0, q * (S(t * 1.1) * 0.07 + 0.05));
        r('arm' + s + '2', S(t * 1.2 - 0.7 + q) * 0.16);
      }
    }
    // --- beklerken küçük huylar ---
    const L = BEKLE[P];
    if (L && this.bekle && !poz && !this.act && !this.sleep && sp < 0.03 && !this.hold && this.talking <= 0 && this.ot < 0.1) {
      if (this.act2) {
        this.a2 += dt;
        const q = this.a2 / ACT[this.act2];
        if (q >= 1) {
          this.act2 = null;
          this.bt = 4 + Math.random() * 7;
        } else this.huy(this.act2, q, r, mv, sc, this.a2);
      } else if ((this.bt -= dt) < 0) {
        this.act2 = L[(Math.random() * L.length) | 0];
        this.a2 = 0;
      }
    } else if (this.act2) {
      this.act2 = null;
      this.no++;
      this.bt = 3 + Math.random() * 5;
    }
    // --- hareketler ---
    let eye = null,
      mo = null;
    if (this.act) {
      this.at += dt;
      const q = cl(this.at / this.dur),
        n = this.act;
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
        this.tails.forEach(k => (P === 'crab' ? r(k, h * 0.2 - w1 * 0.08) : r(k, w1 * -0.16 + h * 0.1)));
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
        this.tails.forEach((k, i) => r(k, -v * 0.12, S(this.at * 14 - i) * 0.12 * c));
        if (v > 0.1) {
          mo = 1;
          r('head', S(this.at * 70) * 0.02, S(this.at * 60) * 0.02);
        }
        sc('chest', 1 + c * 0.06, 1 + c * 0.06, 1 + c * 0.06);
      } else if (n === 'hurt') {
        const h = pulse(q, 0, 0.12, 0.3, 1),
          y = S(q * PI * 3) * (1 - q);
        mv('root', S(this.at * 48) * 0.045 * h, Math.max(0, S(cl(q * 2.4) * PI)) * 0.09, -h * 0.24);
        r('root', -h * 0.26 + y * 0.05, h * 0.12, S(this.at * 30) * 0.05 * h);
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
        if (YERDE.has(P)) {
          r('root', 0, 0, h * 1.35 - z);
          mv('root', -h * 0.25, h * a.radius * 0.22 + z * 0.3, 0);
          for (const l of ['legFL', 'legFR', 'legBL', 'legBR', 'legL', 'legR']) r(l, S(l.length + h * 3) * 0.3 * h);
        } else {
          mv('root', 0, -h * Math.min(0.6, a.height * 0.3), 0);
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
        this.tails.forEach(k => r(k, 0, S(this.at * 18) * 0.22));
        eye = 3;
        mo = 3;
      } else if (n === 'wave') {
        const h = pulse(q, 0, 0.15, 0.85, 1);
        r('armR', 0, 0, -h * 2.5);
        r('armR2', 0, 0, -h * 0.3 + S(this.at * 12) * 0.4 * h);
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
          z = S(this.at * 44) * 0.018 * h;
        mv('root', z, Math.max(0, S(cl(q * 5) * PI)) * 0.1 - h * 0.03, -h * 0.08);
        r('root', -h * 0.08);
        r('armL', -h * 1.9, 0, -h * 0.45);
        r('armR', -h * 1.9, 0, h * 0.45);
        r('armL2', -h * 1.2);
        r('armR2', -h * 1.2);
        r('head', -h * 0.12, S(this.at * 6) * 0.2 * h);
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
        this.huy(n, q, r, mv, sc, this.at);
      }
      if (this.at >= this.dur) {
        const cb = this.cb;
        if (n === 'faint') {
          this.at = this.dur;
          this.cb = null;
        } else {
          this.act = null;
          this.cb = null;
          this.no++;
        }
        cb && cb();
      }
    }
    // --- yüz ---
    this.blink -= dt;
    if (this.blink < -0.13) this.blink = Math.random() < 0.18 ? 0.12 : 1.6 + Math.random() * 3.6;
    if (poz && poz.goz != null && eye === null) eye = poz.goz;
    if (eye === null) eye = this.sleep ? 2 : this.mood === 'happy' ? 3 : this.mood === 'hurt' ? 1 : this.blink < 0 ? 2 : 0;
    if (mo === null) {
      mo = this.mood === 'happy' ? 3 : this.mood === 'hurt' ? 2 : 0;
      if (this.talking > 0) {
        this.talking -= dt;
        mo = S(this.t * 19) > 0 ? 3 : 0;
      }
    }
    a.setFace(eye, mo);
    if (this.sleep) {
      r('head', 0.35 + S(t * 1.1) * 0.04);
      mv('root', 0, -0.03, 0);
      sc('chest', 1 + S(t * 1.1) * 0.03, 1 + S(t * 1.1) * 0.03, 1 + S(t * 1.1) * 0.03);
    }
    this.gecis(dt);
  }
  /** dört ayaklı oturuşu: arka ayaklar kıvrılır, ön ayaklar dik kalır */
  cok(r, mv, k, t) {
    const R = this.a.rest,
      bl = R.legBL,
      fl = R.legFL;
    if (!bl || !fl) return;
    const A = 0.5 * k,
      zz = Math.abs((R.chest?.z || 0) + fl.z),
      H = R.hips?.y || 0.35;
    mv('root', 0, -Math.min(H * 0.34, S(A) * zz + H * 0.06 * k), 0);
    r('hips', -A);
    r('legFL', A);
    r('legFR', A);
    r('legBL', A - 1.25 * k);
    r('legBR', A - 1.25 * k);
    r('legBL2', 1.5 * k);
    r('legBR2', 1.5 * k);
    r('head', A * 0.75);
    this.tails.forEach((n, i) => r(n, 0.16 * k, S(t * 3.1 - i * 0.5) * 0.12 * k));
  }
  /** beklerken yapılan küçük hareketler */
  huy(n, q, r, mv, sc, at) {
    const h = pulse(q, 0, 0.18, 0.82, 1),
      P = this.plan;
    if (n === 'look') {
      const y = S(q * PI * 2) * 0.6;
      r('head', S(q * PI * 4) * 0.05 * h, y * h, 0);
      r('chest', 0, y * 0.2 * h);
      this.ears.forEach(e => r(e, 0.1 * h));
    } else if (n === 'shake') {
      const k = S(at * 42) * h * (1 - q * 0.3);
      r('chest', 0, 0, k * 0.12);
      r('head', 0, 0, S(at * 42 - 0.6) * 0.22 * h);
      r('hips', 0, 0, S(at * 42 - 1.4) * 0.08 * h);
      this.ears.forEach(e => r(e, 0, 0, S(at * 42 - 1) * 0.4 * h));
      this.tails.forEach(e => r(e, 0, S(at * 42 - 2) * 0.25 * h));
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
        this.tails.forEach(k => r(k, 0.2 * h));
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
  /** duruş değişince eski duruşla fark saklanır, kısa sürede erir: hiçbir geçiş sıçramaz */
  gecis(dt) {
    const L = this.a.bones,
      p = this.prev,
      o = this.off,
      key = this.no + '|' + this.hold + this.sleep + this.pose;
    let f = 0;
    if (key !== this.key) {
      const ilk = !this.hazir;
      this.bd = this.pose !== this.poz0 ? 0.42 : this.act ? (GEC[this.act] ?? 0.16) : 0.2;
      this.poz0 = this.pose;
      this.key = key;
      if (!ilk && this.bd > 0) {
        this.bk = 1;
        f = 1;
      } else this.bk = 0;
    }
    if (f)
      for (let i = 0, k = 0; i < L.length; i++, k += 9) {
        const b = L[i],
          e = b.rotation,
          q = b.position,
          s = b.scale;
        o[k] = p[k] - e.x;
        o[k + 1] = p[k + 1] - e.y;
        o[k + 2] = p[k + 2] - e.z;
        o[k + 3] = p[k + 3] - q.x;
        o[k + 4] = p[k + 4] - q.y;
        o[k + 5] = p[k + 5] - q.z;
        o[k + 6] = p[k + 6] - s.x;
        o[k + 7] = p[k + 7] - s.y;
        o[k + 8] = p[k + 8] - s.z;
      }
    if (this.bk > 0) {
      this.bk = f ? 1 - Math.min(0.5, dt / this.bd) : this.bk - dt / this.bd;
      if (this.bk > 0) {
        const w = ease(this.bk);
        for (let i = 0, k = 0; i < L.length; i++, k += 9) {
          const b = L[i],
            e = b.rotation,
            q = b.position,
            s = b.scale;
          e.set(e.x + o[k] * w, e.y + o[k + 1] * w, e.z + o[k + 2] * w);
          q.set(q.x + o[k + 3] * w, q.y + o[k + 4] * w, q.z + o[k + 5] * w);
          s.set(s.x + o[k + 6] * w, s.y + o[k + 7] * w, s.z + o[k + 8] * w);
        }
      }
    }
    for (let i = 0, k = 0; i < L.length; i++, k += 9) {
      const b = L[i],
        e = b.rotation,
        q = b.position,
        s = b.scale;
      p[k] = e.x;
      p[k + 1] = e.y;
      p[k + 2] = e.z;
      p[k + 3] = q.x;
      p[k + 4] = q.y;
      p[k + 5] = q.z;
      p[k + 6] = s.x;
      p[k + 7] = s.y;
      p[k + 8] = s.z;
    }
    this.hazir = true;
  }
}
