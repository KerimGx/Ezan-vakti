// Hareket görselleri: her element kendi diliyle konuşur, güçlü hareketlerin kendi sahnesi vardır (game/hamle.js)
import * as THREE from 'three';
import { wait, tween, E, G } from '../core.js';
import { sfx } from '../audio.js';
import { akis, dalga, halka, hortum, isikVer, isin, kesik, koy, kubbe, kuyruk, los, muhur, simsek, sivri, top } from '../gfx/efekt.js';
import { HAMLE } from './hamle.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  R = Math.random,
  rnd = (a, b) => a + R() * (b - a);
/** k, k2: parçacık şekilleri · c: renkleri · c0,c1,c2: akan yüzeylerin kenar, gövde, çekirdek rengi · col, core: ışık ve parıltı · add: ışıma payı (0 örter, 1 ışır) · m: mühür · iz: yerde kalan */
export const LOOK = {
  koz: {
    k: 'alev',
    k2: 'kivil',
    c: ['#ffb03a', '#ff7a22', '#ff5a1e'],
    c1: '#a01c10',
    g: -1.4,
    col: '#ff7a2e',
    core: '#fff3b0',
    add: 0.45,
    c0: '#a81c08',
    c2: '#fff0a0',
    gv: '#ff7a1e',
    m: 'koz',
    madd: 0.5,
    iz: 'yanik',
    izc: '#2a1712',
  },
  su: {
    k: 'drop',
    k2: 'baloncuk',
    c: ['#7fd4ff', '#3aa0f0', '#c8f2ff'],
    g: 6,
    col: '#3aa8ff',
    core: '#e8fbff',
    add: 0.15,
    c0: '#0b4a9e',
    c2: '#eafcff',
    gv: '#35a4f4',
    m: 'su',
    iz: 'birikinti',
    izc: '#6cc4f4',
  },
  yaprak: {
    k: 'leaf',
    k2: 'petal',
    c: ['#7fd45a', '#4aa84a', '#c9ee7a'],
    g: 1.2,
    col: '#7ee05a',
    core: '#f0ffc8',
    add: 0,
    c0: '#2a6a24',
    c2: '#f4ffc0',
    gv: '#76d34e',
    m: 'yaprak',
    iz: 'yapraklar',
    izc: '#5fae44',
  },
  tas: {
    k: 'chip',
    k2: 'kum',
    c: ['#d2ab82', '#a57f5c', '#8a6a50'],
    g: 9,
    col: '#ffbf74',
    core: '#fff0d8',
    add: 0,
    c0: '#6a4f3e',
    c2: '#ffe9c4',
    gv: '#c89c70',
    m: 'tas',
    madd: 0.3,
    iz: 'catlak',
    izc: '#2e211a',
  },
  yel: {
    k: 'swirl',
    k2: 'feather',
    c: ['#d8fff6', '#9ff0e2', '#ffffff'],
    g: 0,
    col: '#8ff0e0',
    core: '#ffffff',
    add: 0.55,
    c0: '#3a9c98',
    c2: '#eafff9',
    gv: '#86dccf',
    m: 'yel',
    iz: 'sarmal',
    izc: '#c8fff4',
  },
  simsek: {
    k: 'elektrik',
    k2: 'kivil',
    c: ['#fff07a', '#ffd52e', '#fffbd8'],
    g: 0,
    col: '#ffd52e',
    core: '#fffde0',
    add: 1,
    c0: '#d87400',
    c2: '#fffde8',
    gv: '#ffcc1e',
    m: 'simsek',
    iz: 'lif',
    izc: '#ffd52e',
  },
  buz: {
    k: 'kiymik',
    k2: 'flake',
    c: ['#e8faff', '#a8e2ff', '#ffffff'],
    g: 5,
    col: '#9fdcff',
    core: '#ffffff',
    add: 0.25,
    c0: '#3a86cc',
    c2: '#ffffff',
    gv: '#a4e0ff',
    m: 'buz',
    iz: 'don',
    izc: '#d4f2ff',
  },
  golge: {
    k: 'duman',
    k2: 'glow',
    c: ['#7a4ae0', '#4a2aa0', '#a06af0'],
    c1: '#1a0b3a',
    g: -0.5,
    col: '#9a62ff',
    core: '#f0d8ff',
    add: 0.15,
    c0: '#1e0a48',
    c2: '#ecc8ff',
    gv: '#8a4dff',
    m: 'golge',
    madd: 0.45,
    iz: 'havuz',
    izc: '#1c0c3c',
  },
  hayalet: {
    k: 'sis',
    k2: 'dot',
    c: ['#6f94ff', '#4a6cf0', '#8fd0ff'],
    c1: '#16206a',
    g: -0.8,
    col: '#5a86ff',
    core: '#d4e6ff',
    add: 0.6,
    c0: '#101c70',
    c2: '#dcecff',
    gv: '#5a84ff',
    m: 'hayalet',
    iz: 'sarmal',
    izc: '#6f94ff',
  },
  isik: {
    k: 'star',
    k2: 'glow',
    c: ['#fff6c8', '#ffe08a', '#ffc6dc'],
    g: -0.3,
    col: '#ffd878',
    core: '#ffffff',
    add: 1,
    c0: '#ff8a5a',
    c2: '#fff6d4',
    gv: '#ffc84e',
    m: 'isik',
    iz: 'cicekler',
    izc: '#fff0b0',
  },
};
/** akan yüzey renkleri */
export const RK = el => ({ c0: LOOK[el].c0, c1: LOOK[el].gv, c2: LOOK[el].c2 });
const ust = (p, y) => V(p.x, p.y + y, p.z);
/** elementin kendi patlaması */
const PATLA = {
  koz(F, p, b) {
    const q = Math.sqrt(b);
    F.emit({
      kind: 'patlama',
      n: 1 + (b > 1.2) + (b > 2),
      p,
      r: 0.22 * b,
      c: '#ff7418',
      ck: '#fff2ae',
      c1: '#6a1808',
      s: 0.9 * q,
      s1: 2.3 * q,
      life: [0.5, 0.72],
      add: 0.2,
    });
    F.emit({
      kind: 'alev',
      n: 5 * b,
      p,
      r: 0.3 * q,
      sp: [0.8, 2.2 * q],
      v: [0, 1.1, 0],
      c: LOOK.koz.c,
      ck: '#fff3b0',
      s: [0.45 * q, 0.9 * q],
      life: [0.35, 0.7],
      add: 0.5,
      drag: 2,
    });
    F.emit({
      kind: 'kivil',
      n: 14 * b,
      p,
      r: 0.1,
      sp: [2.4, 6 * q],
      v: [0, 1.2, 0],
      c: ['#ffd05a', '#ff9a3a'],
      ck: '#fffbe0',
      s: [0.045, 0.09],
      life: [0.45, 0.95],
      g: 5,
      drag: 1.2,
      uz: 0.06,
      tb: 5,
    });
    F.emit({
      kind: 'duman',
      n: 2 * b,
      p: ust(p, 0.25),
      r: 0.3 * q,
      v: [0, 1.1, 0],
      c: '#5c4640',
      ck: '#a08a7c',
      s: 0.5 * q,
      s1: 1.5 * q,
      life: [0.8, 1.2],
      delay: [0.12, 0.3],
      add: 0,
      a: 0.55,
      spin: [-0.6, 0.6],
    });
  },
  su(F, p, b) {
    const q = Math.sqrt(b);
    F.emit({
      kind: 'su',
      n: 1 + (b > 1.4),
      p: ust(p, 0.12),
      r: 0.05 * b,
      c: '#46b0ff',
      ck: '#f6feff',
      kac: 3,
      s: 1.35 * q,
      s1: 2 * q,
      life: [0.55, 0.7],
      add: 0.1,
      rot: rnd(-0.12, 0.12),
    });
    F.emit({
      kind: 'drop',
      n: 15 * b,
      p,
      r: 0.15,
      sp: [1.6, 4.4 * q],
      v: [0, 1.8, 0],
      c: LOOK.su.c,
      s: [0.07, 0.19],
      life: [0.5, 1],
      g: 9.5,
      uz: 0.045,
      sek: 0,
      add: 0.1,
    });
    F.emit({ kind: 'baloncuk', n: 4 * b, p, r: 0.4 * q, sp: [0.3, 1.1], v: [0, 0.8, 0], c: '#c8f2ff', s: [0.1, 0.28], life: [0.5, 1], add: 0.5, tb: 2, drag: 1 });
    F.emit({ kind: 'duman', n: 2 * b, p, r: 0.3 * q, c: '#d8f2ff', ck: '#ffffff', s: 0.5 * q, s1: 1.4 * q, life: [0.5, 0.8], add: 0.2, a: 0.4 });
  },
  yaprak(F, p, b) {
    const q = Math.sqrt(b);
    for (const kind of ['leaf', 'mese', 'petal'])
      F.emit({
        kind,
        n: 5.5 * b,
        p,
        r: 0.2,
        sp: [1.6, 4.2 * q],
        v: [0, 0.8, 0],
        c: kind === 'petal' ? ['#ffb0cc', '#fff0b8', '#ff8fb4'] : LOOK.yaprak.c,
        s: [0.16, 0.34],
        life: [0.6, 1.3],
        g: 1.6,
        drag: 2.3,
        spin: [-7, 7],
        add: 0,
        tb: 5,
      });
    F.emit({ kind: 'dot', n: 9 * b, p, r: 0.3, sp: [0.5, 2], v: [0, 0.6, 0], c: ['#f6ffb0', '#d2ff8a'], s: [0.04, 0.09], life: [0.5, 1.1], drag: 1.6, tb: 3 });
    F.emit({ kind: 'duman', n: 1.6 * b, p, r: 0.2, c: '#9fdc7a', ck: '#f0ffd0', s: 0.5 * q, s1: 1.5 * q, life: 0.5, add: 0.3, a: 0.4 });
  },
  tas(F, p, b) {
    const q = Math.sqrt(b);
    F.emit({
      kind: 'chip',
      n: 13 * b,
      p,
      r: 0.2,
      sp: [1.6, 4.4 * q],
      v: [0, 1.9, 0],
      c: LOOK.tas.c,
      s: [0.09, 0.3 * q],
      life: [0.8, 1.5],
      g: 10,
      spin: [-9, 9],
      add: 0,
      sek: 0.35,
    });
    F.emit({
      kind: 'duman',
      n: 4 * b,
      p,
      r: 0.35 * q,
      sp: [0.4, 1.4],
      c: ['#c9ab88', '#b0906e'],
      ck: '#f6e2c4',
      s: 0.5 * q,
      s1: 1.6 * q,
      life: [0.6, 1.1],
      add: 0,
      a: 0.72,
      spin: [-0.8, 0.8],
      drag: 1.4,
    });
    F.emit({ kind: 'kum', n: 3 * b, p, r: 0.2, sp: [0.5, 1.6], c: '#e8cfa8', s: 0.5 * q, s1: 1.5 * q, life: [0.4, 0.7], add: 0, a: 0.8 });
  },
  yel(F, p, b) {
    const q = Math.sqrt(b);
    F.emit({ kind: 'swirl', n: 3 * b, p, r: 0.25, c: LOOK.yel.c, ck: '#e8fffa', s: 0.6 * q, s1: 2.2 * q, life: [0.35, 0.6], spin: [7, 12], add: 0.35, a: 0.6 });
    F.emit({ kind: 'kivil', n: 10 * b, p, r: 0.2, sp: [2.5, 5.5 * q], c: ['#ffffff', '#c8fff4'], s: [0.05, 0.1], life: [0.25, 0.5], uz: 0.13, drag: 3, a: 0.8 });
    F.emit({
      kind: 'feather',
      n: 4 * b,
      p,
      r: 0.3,
      sp: [0.8, 2.4],
      v: [0, 0.6, 0],
      c: ['#ffffff', '#d8fff6'],
      s: [0.18, 0.32],
      life: [0.8, 1.4],
      g: 0.7,
      drag: 2.4,
      spin: [-4, 4],
      add: 0,
      tb: 5,
    });
    F.emit({ kind: 'duman', n: 2 * b, p, r: 0.3, c: '#d4f6ee', ck: '#ffffff', s: 0.4 * q, s1: 1.5 * q, life: [0.35, 0.6], add: 0.2, a: 0.42 });
  },
  simsek(F, p, b) {
    const q = Math.sqrt(b);
    for (let i = 0; i < 3 + b; i++)
      F.emit({ kind: 'elektrik', p, r: 0.15, c: LOOK.simsek.c, ck: '#ffffff', s: rnd(1, 1.7) * q, s1: rnd(1.5, 2.3) * q, life: 0.12, delay: i * 0.055, fin: 0.05 });
    F.emit({
      kind: 'kivil',
      n: 20 * b,
      p,
      r: 0.1,
      sp: [3, 7.5 * q],
      v: [0, 1, 0],
      c: ['#fff6a0', '#ffe04a', '#ffffff'],
      s: [0.04, 0.085],
      life: [0.25, 0.6],
      g: 7,
      drag: 1.6,
      uz: 0.07,
      sek: 0.5,
    });
    F.emit({ kind: 'glow', p, c: '#ffd52e', s: 1.6 * q, s1: 3 * q, life: 0.3, a: 0.55, fin: 0.05 });
  },
  buz(F, p, b) {
    const q = Math.sqrt(b);
    F.emit({
      kind: 'kiymik',
      n: 15 * b,
      p,
      r: 0.2,
      sp: [1.8, 4.8 * q],
      v: [0, 1.4, 0],
      c: ['#c8f0ff', '#8ed2ff', '#ffffff'],
      ck: '#ffffff',
      s: [0.12, 0.34],
      life: [0.6, 1.1],
      g: 8,
      spin: [-9, 9],
      add: 0.25,
      sek: 0.3,
    });
    F.emit({
      kind: 'flake',
      n: 7 * b,
      p,
      r: 0.35,
      sp: [0.5, 1.8],
      v: [0, 0.6, 0],
      c: '#ffffff',
      s: [0.1, 0.24],
      life: [0.7, 1.4],
      g: 0.8,
      drag: 1.8,
      spin: [-3, 3],
      add: 0.5,
      tb: 3,
    });
    F.emit({ kind: 'duman', n: 3 * b, p, r: 0.3 * q, sp: [0.2, 0.8], c: '#bfe6fa', ck: '#ffffff', s: 0.5 * q, s1: 1.7 * q, life: [0.6, 1], add: 0.2, a: 0.5 });
  },
  golge(F, p, b) {
    const q = Math.sqrt(b);
    F.emit({
      kind: 'duman',
      n: 4 * b,
      p,
      r: 0.3 * q,
      sp: [0.4, 1.7],
      c: ['#4a2a9a', '#3a1c80'],
      ck: '#a878ff',
      c1: '#140828',
      s: 0.6 * q,
      s1: 1.7 * q,
      life: [0.5, 0.9],
      add: 0,
      a: 0.85,
      spin: [-2, 2],
      drag: 1.6,
    });
    F.emit({
      kind: 'sis',
      n: 5 * b,
      p,
      r: 0.3 * q,
      sp: [0.4, 1.4],
      c: ['#8a50f0', '#a868f0'],
      ck: '#d0a8ff',
      s: [0.7 * q, 1.3 * q],
      life: [0.5, 0.9],
      add: 0.4,
      a: 0.65,
      spin: [-2, 2],
    });
    F.emit({ kind: 'kivil', n: 10 * b, p, r: 0.1, sp: [2, 5 * q], c: ['#c98cff', '#8a4dff'], s: [0.05, 0.09], life: [0.35, 0.7], drag: 2, uz: 0.09, tb: 4 });
    F.emit({ kind: 'shadow', p, c: '#120428', s: 1.4 * q, s1: 0.4, life: 0.35, add: 0, a: 0.7, fin: 0.05 });
  },
  hayalet(F, p, b) {
    const q = Math.sqrt(b);
    F.emit({
      kind: 'sis',
      n: 7 * b,
      p,
      r: 0.35 * q,
      sp: [0.5, 1.9],
      v: [0, 0.7, 0],
      c: LOOK.hayalet.c,
      ck: '#b4ccff',
      s: [0.7 * q, 1.4 * q],
      life: [0.6, 1.1],
      add: 0.45,
      a: 0.7,
      spin: [-1.5, 1.5],
    });
    F.emit({
      kind: 'alev',
      n: 3 * b,
      p,
      r: 0.35 * q,
      sp: [0.3, 1.3],
      v: [0, 0.9, 0],
      c: ['#5a8cff', '#4a6cf0'],
      ck: '#e6f4ff',
      s: [0.35, 0.75],
      life: [0.5, 0.9],
      add: 0.65,
    });
    F.emit({ kind: 'dot', n: 9 * b, p, r: 0.3, sp: [0.8, 2.6], v: [0, 0.8, 0], c: ['#cfe4ff', '#8fb4ff'], s: [0.04, 0.1], life: [0.6, 1.2], drag: 1.6, tb: 6 });
  },
  isik(F, p, b) {
    const q = Math.sqrt(b);
    for (let i = 0; i < 5 * q; i++) {
      const a = (i / (5 * q)) * 6.283 + R();
      F.emit({
        kind: 'isin',
        p: V(p.x + Math.sin(a) * 0.42 * q, p.y + Math.cos(a) * 0.42 * q, p.z),
        rot: -a,
        c: '#ffe7a0',
        s: 0.8 * q,
        s1: 1.6 * q,
        life: 0.35,
        a: 0.55,
        fin: 0.1,
      });
    }
    F.emit({ kind: 'star', n: 10 * b, p, r: 0.25, sp: [1, 3.6 * q], v: [0, 0.4, 0], c: LOOK.isik.c, s: [0.2, 0.5], life: [0.4, 0.95], drag: 2, spin: [-2, 2] });
    F.emit({
      kind: 'pul',
      n: 6 * b,
      p,
      r: 0.25,
      sp: [0.8, 2.6],
      v: [0, 0.7, 0],
      c: ['#ffd98a', '#ffc6dc', '#ffffff'],
      s: [0.12, 0.26],
      life: [0.6, 1.2],
      drag: 1.8,
      spin: [-4, 4],
      add: 0.7,
      tb: 3,
    });
    F.emit({ kind: 'ring', p, c: '#fff0b8', s: 0.4, s1: 2.7 * q, life: 0.4, fin: 0.05, a: 0.8 });
  },
};
/** elementin patlaması; big 0.3 (küçük) – 2.6 (en büyük) */
export function burst(F, p, el, big = 1) {
  const L = LOOK[el],
    q = Math.sqrt(big);
  PATLA[el](F, p, big);
  F.emit({ kind: 'glow', p, c: L.col, s: 1.1 * q, s1: 2.6 * q, life: 0.24, a: 0.55, fin: 0.05 });
  F.emit({ kind: 'carpma', p, c: L.col, ck: L.core, s: 0.7 * q, s1: 1.9 * q, life: 0.16, fin: 0.02, a: 0.95, fl: 1 });
}
/** çevreden toplanan güç */
export function charge(F, p, el, d = 0.5, Rr = 1.3) {
  const L = LOOK[el];
  F.stream(d, 60, () => {
    const a = R() * 6.28,
      b = R() * 2 - 0.7,
      q = V(p.x + Math.sin(a) * Rr, p.y + b * Rr * 0.7, p.z + Math.cos(a) * Rr);
    return R() < 0.65
      ? { kind: 'kivil', p: q, v: [(p.x - q.x) * 2.7, (p.y - q.y) * 2.7, (p.z - q.z) * 2.7], c: L.c, ck: L.core, s: [0.04, 0.08], life: 0.36, uz: 0.1, add: 0.9 }
      : {
          kind: L.k2 === 'kivil' ? 'dot' : L.k2,
          p: q,
          v: [(p.x - q.x) * 2.4, (p.y - q.y) * 2.4, (p.z - q.z) * 2.4],
          c: L.c,
          s: [0.1, 0.24],
          s1: 0.03,
          life: 0.4,
          spin: 4,
          add: L.add,
        };
  });
  F.emit({ kind: 'glow', p, c: L.col, s: 0.3, s1: 1.9, life: d, a: 0.75, fin: 0.85 });
  F.emit({ kind: 'ring', n: 2, p, c: L.col, s: Rr * 2, s1: 0.2, life: d * 0.7, delay: [0, d * 0.3], a: 0.5, fin: 0.4 });
}
/** gövdeyi saran güç: up 1 yükselir, −1 çöker */
export function aura(F, p, h, el, up = 1, d = 0.7) {
  const L = LOOK[el],
    r = 0.5 + h * 0.28;
  F.stream(d, 70, () => {
    const a = R() * 6.28,
      q = V(p.x + Math.sin(a) * r, p.y + (up > 0 ? 0.05 : h), p.z + Math.cos(a) * r);
    if (up < 0)
      return { kind: 'duman', p: q, v: [0, -(1.3 + R() * 1.2), 0], c: ['#5a34a0', '#3a2470'], s: [0.2, 0.4], s1: 0.6, life: [0.45, 0.85], orb: -2, add: 0, a: 0.6 };
    return R() < 0.5
      ? { kind: 'kivil', p: q, v: [0, 1.8 + R() * 2, 0], c: L.c, ck: L.core, s: [0.04, 0.08], life: [0.4, 0.7], uz: 0.12, orb: 2 }
      : { kind: L.k, p: q, v: [0, 1.1 + R() * 1.3, 0], c: L.c, s: [0.16, 0.36], life: [0.45, 0.85], orb: 2, add: L.add };
  });
  if (up > 0) {
    const m = koy(
      F,
      new THREE.CylinderGeometry(r * 1.15, r, h * 1.25, 28, 1, true).translate(0, h * 0.62, 0),
      akis({ ...RK(el), add: 0.8, ns: [3, 0.5, 7, 0.9], ky: [0.05, -1.4, 0, -2.4], ke: [0, 0, 0.05, 0.7], er: 0.15, a: 0.8 }),
      p.clone(),
    );
    tween(d + 0.2, k => (m.material.uniforms.er.value = 0.15 + (k < 0.2 ? 1 - k * 5 : (k - 0.2) * 1.4)), E.lin).then(() => F.kill(m));
  }
}
/** yakın dövüş hareketinin gövdeyle nasıl yapıldığı */
const VUR = {
  koz_pati: 'pence',
  damla: 'dal',
  yaprak_tokat: 'kuyruk',
  tas_kafa: 'kafa',
  kanat: 'kanat',
  citirti: 'isir',
  kiragi: 'pence',
  golge_pence: 'pence',
  pirilti: 'firil',
  ocak_carpmasi: 'kafa',
  ayaz_isirigi: 'isir',
  gece_isirigi: 'isir',
  altin_boynuz: 'kafa',
  kuyruk_saplagi: 'kuyruk',
  carsaf_saplagi: 'firil',
  gorunmez_tokat: 'pence',
  ters_kose: 'firil',
  gece_treni: 'kafa',
};
/** türün iskeleti o vuruşu yapamıyorsa kendine yakışanı seçer */
export function vurusTuru(A, m) {
  const P = A.plan,
    t = VUR[m.id] || 'dal',
    B = A.a.B,
    kol = !!B.armL,
    kuyruk = A.tails.length > 1;
  if (P === 'bird') return t === 'kanat' || t === 'pence' ? 'kanat' : t === 'firil' ? 'firil' : 'gaga';
  if (P === 'crab') return kol ? 'kiskac' : 'dal';
  if (P === 'hop') return t === 'kafa' || t === 'isir' ? 'kafa' : t === 'firil' ? 'firil' : 'tekme';
  if (P === 'fish') return t === 'pence' || t === 'kuyruk' || t === 'kanat' ? 'kuyruk' : t === 'isir' ? 'isir' : t === 'firil' ? 'firil' : 'dal';
  if (P === 'serpent') return t === 'kuyruk' ? 'kuyruk' : 'isir';
  if (P === 'snail' || P === 'frog') return t === 'firil' ? 'firil' : t === 'kafa' ? 'kafa' : 'dal';
  if (P === 'float') return t === 'pence' || t === 'kuyruk' ? 'firil' : t === 'firil' ? 'firil' : 'dal';
  if (P === 'fly') return t === 'kanat' ? 'kanat' : t === 'isir' ? 'isir' : t === 'firil' ? 'firil' : 'dal';
  if (P === 'spirit') return t === 'pence' && kol ? 'pence' : t === 'kafa' ? 'dal' : 'firil';
  if (P === 'swim') return t === 'pence' || t === 'kanat' ? 'kuyruk' : t === 'firil' ? 'dal' : t;
  if (t === 'kanat' && !B.wingL) return kol ? 'pence' : 'kafa';
  if (t === 'kuyruk' && !kuyruk) return 'pence';
  if (t === 'isir' && P === 'biped') return 'pence';
  return t;
}
/** hareketin görünen izi: hareket kendi izini isterse o, yoksa gövdenin yaptığı */
const IZI = {
  yaprak_tokat: 'tokat',
  kiragi: 'tokat',
  damla: 'tokat',
  citirti: 'isir',
  ayaz_isirigi: 'isir',
  gece_isirigi: 'isir',
  kanat: 'kanat',
  koz_pati: 'pence',
  golge_pence: 'pence',
};
// ================= hamlenin bağlamı =================
/** hareket sahnelerinin ortak araçları */
export class Hamle {
  constructor(B, s, m) {
    const a = B.A[s],
      d = B.A[1 - s],
      F = B.F,
      L = LOOK[m.el];
    Object.assign(this, { F, a, d, s, m, L, el: m.el, rk: RK(m.el), A: B.mid(s), D: B.mid(1 - s), snd: 's_' + m.el });
    this.ground = V(d.position.x, d.position.y + 0.04, d.position.z);
    this.alt = V(a.position.x, a.position.y + 0.04, a.position.z);
    this.dir = this.D.clone().sub(this.A).setY(0).normalize();
    this.side = V(this.dir.z, 0, -this.dir.x);
    this.guc = m.cost || 0; // 0–5
    this.boy = Math.max(1, d.height * d.scale.y); // hedefin boyu
    this.B = B;
  }
  get kam() {
    return G.cam.position;
  }
  agiz() {
    const { a, dir, A } = this;
    return A.clone()
      .addScaledVector(dir, 0.45 * a.scale.x + a.radius * 0.4)
      .add(V(0, a.height * 0.12, 0));
  }
  oynat(ad, o) {
    this.a.anim.play(ad, null, o);
  }
  yerdeki(p) {
    return V(p.x, this.F.yer ? this.F.yer(p.x, p.z) + 0.04 : this.ground.y, p.z);
  }
  /** hedefteki patlama, ışık, yer izi, sarsıntı ve ses birlikte */
  patla(b = 1, o = {}) {
    const { F, el, L, ground } = this,
      p = o.p || this.D;
    if (o.ses !== 0) sfx(this.snd);
    burst(F, p, el, b);
    isikVer(p, L.col, 0.9 + b * 0.5, 3.5 + b * 1.4, 0.3 + b * 0.1);
    if (b >= 0.9 && o.iz !== 0)
      muhur(F, o.yer || ground, o.iz || L.iz, {
        c: L.izc,
        ck: L.core,
        R: 0.75 + b * 0.4,
        d: 0.55 + b * 0.25,
        ac: 0.12,
        add: { yel: 0.6, simsek: 0.9, isik: 0.6, hayalet: 0.6, su: 0.15, buz: 0.2 }[el] ?? 0,
        a: el === 'tas' || el === 'koz' ? 0.85 : 0.75,
      });
    if (b >= 1.2 && o.halka !== 0) halka(F, ground, { ...this.rk, R: 1.1 + b * 0.75, d: 0.4 + b * 0.08, add: Math.max(0.3, L.add) });
    G.shake = Math.max(G.shake, o.sars ?? 0.07 * b);
  }
  /** saldıranın ayağının altında element mührü */
  muhur(R0 = 1.1, d = 0.6, o = {}) {
    const { L } = this;
    return muhur(this.F, o.p || this.alt, o.ad || L.m, { c: o.c || L.col, ck: L.core, R: R0 + this.a.radius * 0.4, d, ac: 0.28, don: 1.6, add: L.madd ?? 0.7, ...o });
  }
  /** havada, bakana dönük mühür */
  gokMuhur(p, R0, d, o = {}) {
    return muhur(this.F, p, o.ad || this.L.m, { c: o.c || this.L.col, ck: this.L.core, R: R0, d, ac: 0.3, don: 2, dik: o.dik || this.kam, ...o });
  }
  los(k, d) {
    return los(k, d);
  }
  topla(d = 0.42, R0 = 1.3) {
    sfx('dol');
    charge(this.F, this.agiz(), this.el, d, R0);
  }
  /** a'dan b'ye uçan cisim. o: d, yay (yükseklik), yan, w (kuyruk eni), c, f(konum, k), ag (ağ), don */
  async ucur(a, b, o = {}) {
    const { F, L, side } = this,
      q = V(0, 0, 0),
      k0 = o.kuyruk === 0 ? null : kuyruk(F, { w: o.w ?? 0.17, c: o.c || L.col, ck: o.ck || L.core, add: o.add ?? Math.max(0.5, L.add), n: o.n || 13 }),
      yon = b.clone().sub(a).normalize();
    await tween(
      o.d || 0.36,
      k => {
        const e = o.e ? o.e(k) : k;
        q.lerpVectors(a, b, e);
        q.y += Math.sin(e * Math.PI) * (o.yay ?? 0.5);
        if (o.yan) q.addScaledVector(side, Math.sin(e * Math.PI) * o.yan);
        k0?.ekle(q);
        if (o.ag) {
          o.ag.position.copy(q);
          if (o.don) o.ag.rotation.set(k * o.don, k * o.don * 0.7, 0);
          else if (o.bak) o.ag.lookAt(q.clone().add(yon));
        }
        o.f?.(q, k);
      },
      E.lin,
    );
    k0?.bit(o.sonuk || 0.22);
    if (o.ag && !o.kal) F.kill(o.ag);
  }
  /** gövdeyle atılıp vurma; vurunca f çağrılır, sonra saldıran yerine sıçrar */
  async atil(tur, f, o = {}) {
    const { F, a, d, dir, L, B, s } = this,
      st = a.position.clone(),
      ev = o.ev || st, // vurunca döneceği yer
      to = d.position.clone().addScaledVector(dir, -(0.5 + d.radius * 0.7 * d.scale.x + a.radius * 0.5 * a.scale.x)),
      hiz = o.d || 0.2;
    a.anim.speed = 0;
    a.anim.play('attack', null, { tur });
    await wait(0.19);
    sfx('atil');
    const w = 0.14 + a.radius * 0.35,
      K = [0, 1, 2].map(i => kuyruk(F, { w: w * (i ? 0.45 : 1), c: L.col, ck: L.core, add: Math.max(0.55, L.add), a: i ? 0.8 : 0.55, n: 10, ic: i ? 0.25 : 0.05 })),
      q = V(0, 0, 0);
    F.stream(hiz + 0.06, 80, () => ({
      kind: R() < 0.5 ? L.k : 'kivil',
      p: B.mid(s),
      r: a.radius * 0.7,
      v: [-dir.x * 1.4, 0.3, -dir.z * 1.4],
      c: L.c,
      ck: L.core,
      s: R() < 0.5 ? [0.2, 0.45] : [0.05, 0.1],
      life: 0.35,
      uz: 0.05,
      add: L.add,
      spin: 3,
    }));
    F.emit({
      kind: 'duman',
      n: 5,
      p: V(st.x, st.y + 0.08, st.z),
      r: 0.25,
      v: [-dir.x * 1.2, 0.35, -dir.z * 1.2],
      c: '#d8c8ac',
      ck: '#fff6e2',
      s: 0.25,
      s1: 0.8,
      life: 0.5,
      a: 0.55,
      add: 0,
    });
    await tween(
      hiz,
      k => {
        a.position.lerpVectors(st, to, k);
        if (o.zik) a.position.addScaledVector(this.side, Math.sin(k * 9.42) * o.zik * (1 - k * 0.5));
        a.position.y = st.y + (to.y - st.y) * k + Math.sin(k * Math.PI) * (o.yay ?? 0.3);
        B.mid && q.copy(B.mid(s));
        K[0].ekle(q);
        const y = a.height * 0.3;
        q.y += y;
        K[1].ekle(q);
        q.y -= y * 2;
        K[2].ekle(q);
        o.f?.(q, k);
      },
      E.in,
    );
    for (const k of K) k.bit(0.2);
    await f?.(to);
    setTimeout(
      () =>
        tween(0.32, k => {
          a.position.lerpVectors(to, ev, k);
          a.position.y = to.y + (ev.y - to.y) * k + Math.sin(k * Math.PI) * 0.42;
        }),
      170 / G.speed,
    );
  }
  /** vuruşun havadaki izi */
  async iz(tur, o = {}) {
    const { F, L, D, kam, s, rk } = this,
      c = { ...rk, ...o.renk },
      t = s ? 1 : 0,
      b = o.R || 0.75 + this.boy * 0.42,
      k = (p, rot, R0, e = {}) => kesik(F, p, kam, { ...c, R: R0, rot, ters: t, d: 0.34, add: Math.max(0.35, L.add), ...e });
    if (tur === 'pence' || tur === 'kiskac') {
      for (let i = -1; i < 2; i++) k(D.clone().add(V(i * 0.2, i * 0.05, 0)), (t ? -1 : 1) * 0.75 + i * 0.07, b * (i ? 0.92 : 1.12));
      if (tur === 'kiskac') k(D, (t ? 1 : -1) * 0.75, b);
    } else if (tur === 'isir') {
      F.emit({ kind: 'dis', p: D, c: L.col, ck: '#ffffff', s: 2.5 * b, s1: 1.2 * b, life: 0.3, rot: 0, fin: 0.12, add: 0.35, fl: 1 });
      await wait(0.09);
      k(D, 1.57, b * 0.8);
    } else if (tur === 'kafa' || tur === 'gaga' || tur === 'tekme')
      halka(F, D.clone().addScaledVector(this.dir, -0.2), { ...c, R: b * 1.4, d: 0.32, yuz: this.A, add: 0.7 });
    else if (tur === 'kanat') {
      k(D, 0.7, b * 1.15);
      k(D, -0.7, b * 1.15);
      F.emit({
        kind: 'feather',
        n: 8,
        p: D,
        r: 0.4,
        sp: [1, 2.6],
        c: ['#ffffff', ...L.c],
        s: [0.18, 0.34],
        life: [0.7, 1.2],
        g: 0.8,
        drag: 2.2,
        spin: [-4, 4],
        add: 0,
        tb: 4,
      });
    } else if (tur === 'firil') {
      k(D, 0.2, b * 1.25, { egim: 1.1 });
      k(D, 3.3, b * 1.25, { egim: 1.1 });
    } else if (tur === 'tokat') k(D, (t ? -1 : 1) * 1.1, b * 1.45, { d: 0.4 });
    else k(D, tur === 'kuyruk' ? 0.15 : (t ? -1 : 1) * 0.5, b * 1.3);
  }
}
// ================= hareket biçimlerinin genel hâli =================
const BICIM = {
  async vur(C) {
    const t = vurusTuru(C.a.anim, C.m);
    await C.atil(t, async () => {
      C.iz(IZI[C.m.id] || t);
      C.patla(0.8 + C.guc * 0.2);
    });
  },
  async kes(C) {
    await C.atil('kes', async () => {
      const { F, D, kam, rk, L } = C,
        n = 3 + (C.guc > 2);
      for (let i = 0; i < n; i++) {
        kesik(F, D.clone().add(V((i - 1) * 0.08, (i - 1) * 0.16, 0)), kam, {
          ...rk,
          R: 1 + C.boy * 0.32,
          rot: (i % 2 ? 1 : -1) * (0.5 + i * 0.24),
          ters: i % 2,
          d: 0.3,
          add: Math.max(0.4, L.add),
        });
        sfx('kes');
        if (i < n - 1) burst(F, D, C.el, 0.3);
        await wait(0.085);
      }
      C.patla(0.9 + C.guc * 0.15);
    });
  },
  async at(C) {
    const { F, D, L, el } = C;
    C.oynat('at');
    await wait(0.25);
    const n = 4;
    await Promise.all(
      Array.from({ length: n }, async (_, i) => {
        await wait(i * 0.075);
        sfx('at');
        await C.ucur(C.agiz(), D, {
          yay: 0.4 + R() * 0.6,
          yan: (i - (n - 1) / 2) * 0.5,
          f: q => {
            F.emit({ kind: 'glow', p: q, c: L.col, s: 0.6, s1: 0.1, life: 0.16, fin: 0.02, a: 0.8 });
            F.emit({ kind: L.k, p: q, r: 0.06, c: L.c, s: [0.3, 0.5], s1: 0.1, life: 0.3, spin: 6, add: L.add, fin: 0.02 });
          },
        });
        if (i < n - 1) burst(F, D, el, 0.4);
      }),
    );
    C.patla(1 + C.guc * 0.12);
  },
  async isin(C) {
    C.oynat('isin');
    const { F, D, rk, L } = C,
      w = 0.17 + C.guc * 0.045;
    if (C.guc) C.muhur(1, 0.7);
    C.topla(0.4);
    await wait(0.42);
    sfx(C.snd);
    const from = C.agiz();
    burst(F, from, C.el, 0.3);
    isikVer(D, L.col, 1.3, 5, 0.6);
    isin(F, from, D, {
      ...rk,
      w,
      d: 0.5 + C.guc * 0.05,
      add: Math.max(0.45, L.add),
      uc: () => F.emit({ kind: L.k2, p: D, r: 0.2, sp: [1, 3], c: L.c, s: [0.1, 0.3], life: 0.35, drag: 2, add: L.add, spin: 4 }),
    });
    await wait(0.2);
    C.patla(0.9 + C.guc * 0.2, { ses: 0 });
  },
  async halka(C) {
    C.oynat('halka');
    await wait(0.26);
    const { F, ground, L, d, D, rk } = C;
    d.anim.play('girdap');
    sfx(C.snd);
    muhur(F, ground, 'sarmal', { c: L.col, ck: L.core, R: 1.3 + d.radius * 0.5, d: 0.5, ac: 0.2, don: 9, add: 0.6, a: 0.8 });
    hortum(F, ground, { ...rk, R: 0.75 + d.radius * 0.7, h: 1 + C.boy * 1.15, d: 0.85, add: Math.max(0.3, L.add) });
    F.stream(0.7, 70 + C.guc * 14, () => C.girdapta(L.k, L.k2));
    await wait(0.52);
    C.patla(0.9 + C.guc * 0.16);
    void D;
  },
  async yer(C) {
    C.oynat('yer');
    const { F, ground, L, rk } = C;
    if (C.guc > 2) C.muhur(1.2, 0.6);
    await wait(0.3);
    G.shake = 0.16;
    sfx('gurle');
    muhur(F, ground, C.el === 'koz' ? 'lav' : 'catlak', {
      c: C.el === 'koz' ? '#ff7a1e' : '#2e211a',
      ck: L.core,
      R: 1.7,
      d: 0.9,
      ac: 0.25,
      add: C.el === 'koz' ? 0.8 : 0,
    });
    F.emit({ kind: 'duman', n: 8, p: ground, r: 0.8, sp: [0.4, 1.4], c: C.el === 'koz' ? '#ff9a4a' : '#d8c3a0', s: 0.5, s1: 1.5, life: 0.8, add: 0, a: 0.6, flat: 1 });
    await wait(0.24);
    sfx(C.snd);
    sivri(F, ground, { tur: 0, n: 7, R: 0.75, h: 1 + C.boy * 0.45, ...rk, isi: C.el === 'koz' ? 1 : 0, d: 0.35, w: 1.5 });
    await wait(0.1);
    C.patla(1.1 + C.guc * 0.12, { iz: 0 });
  },
  async dalga(C) {
    C.oynat('dalga');
    const { F, a, d, dir, side, ground, L, rk } = C;
    C.muhur(1.1, 0.6);
    C.topla(0.32);
    await wait(0.36);
    sfx(C.snd);
    sfx('gurle');
    const w0 = a.position.clone().addScaledVector(dir, 0.4),
      w1 = d.position.clone().addScaledVector(dir, 1.7);
    dalga(F, w0, w1, { ...rk, en: 0.9, boy: 0.85 + C.boy * 0.3, d: 0.8, add: C.el === 'su' ? 0.05 : 0.3 }, (c, k, h) => C.kopur(c, k, h));
    await wait(0.56);
    C.patla(1.3 + C.guc * 0.12, { sars: 0.3 });
    (void side, ground, L);
  },
  async gok(C) {
    C.oynat('gok');
    sfx('dol');
    const { F, D, ground, L, rk } = C,
      ust0 = V(D.x, D.y + 3.1, D.z);
    los(0.42, 0.3);
    muhur(F, ust0, L.m, { c: L.col, ck: L.core, R: 1.7, d: 0.75, ac: 0.4, don: 2.4, duz: 1 });
    C.muhur(1.1, 0.8);
    F.stream(0.5, 40, () => ({
      kind: 'kivil',
      p: V(D.x + rnd(-1.6, 1.6), D.y + 3 + rnd(-0.2, 0.6), D.z + rnd(-1.6, 1.6)),
      v: [0, -2.4, 0],
      c: L.c,
      ck: L.core,
      s: [0.04, 0.08],
      life: 0.5,
      uz: 0.12,
    }));
    await wait(0.55);
    sfx(C.snd);
    isin(F, ust0, ground, { ...rk, w: 0.55, d: 0.6, sar: 3, add: Math.max(0.5, L.add) });
    await wait(0.1);
    C.patla(1.6 + C.guc * 0.08, { ses: 0, sars: 0.36 });
    los(0, 0.7);
  },
  async yagmur(C) {
    // gökten art arda beş damla: her biri ayrı yere düşer, sonuncusu hedefi bulur
    C.oynat('gok');
    sfx('dol');
    const { F, D, L } = C;
    C.gokMuhur(V(D.x, D.y + 3.2, D.z), 1.7, 0.9, { duz: 1, dik: null });
    C.topla(0.35, 1);
    await wait(0.4);
    await C.dusur(5, 0.1, {
      f: q => {
        F.emit({ kind: 'glow', p: q, c: L.col, s: 0.75, s1: 0.1, life: 0.2, fin: 0.02 });
        F.emit({ kind: L.k, p: q, r: 0.12, c: L.c, s: [0.25, 0.45], s1: 0.05, life: 0.35, add: L.add });
      },
    });
  },
};
Object.assign(Hamle.prototype, {
  /** hortumun içinde dönen bir parçacık */
  girdapta(k, k2, o = {}) {
    const { ground, d, L } = this,
      t = R(),
      r = (0.3 + t * 1.05) * (0.8 + d.radius * 0.4),
      an = R() * 6.28;
    return {
      kind: R() < 0.62 ? k : k2,
      p: V(ground.x + Math.sin(an) * r, ground.y + t * (0.8 + this.boy), ground.z + Math.cos(an) * r),
      c: L.c,
      s: [0.16, 0.38],
      life: [0.35, 0.65],
      orb: 9,
      spin: 5,
      add: L.add,
      v: [0, 0.8, 0],
      ...o,
    };
  },
  /** yürüyen dalganın önünden saçılanlar */
  kopur(c, k, h) {
    const { F, side, dir, L, el } = this;
    for (let i = 0; i < 3; i++) {
      const u = (R() - 0.5) * 3.8,
        q = c.clone().addScaledVector(side, u);
      q.y = c.y + R() * 1.4 * h;
      if (R() < 0.75)
        F.emit({
          kind: R() < 0.6 ? L.k : L.k2,
          p: q,
          v: [dir.x * 2.4, 1.2 + R() * 2, dir.z * 2.4],
          c: L.c,
          s: [0.08, 0.3],
          life: 0.55,
          g: el === 'yel' ? 0.5 : 6,
          add: L.add,
          spin: 3,
          uz: el === 'su' ? 0.04 : 0,
        });
    }
    F.emit({ kind: 'duman', p: c, r: 1.5, c: el === 'su' ? '#d8f2ff' : L.c[0], ck: '#ffffff', s: 0.5, s1: 1.3, life: 0.5, a: 0.35, add: 0.2 });
    void k;
  },
  /** gökten n tane düşer. o: ara, f(konum), ag(i) → ağ, b (son patlama) */
  async dusur(n, ara, o = {}) {
    const { F, D, ground, dir, L, el, rk } = this;
    await Promise.all(
      Array.from({ length: n }, async (_, i) => {
        await wait(i * ara);
        const son = i === n - 1,
          q = son ? ground : this.yerdeki(V(ground.x + Math.sin(i * 2.4 + 0.6) * 1.15, 0, ground.z + Math.cos(i * 2.4 + 0.6) * 0.85)),
          a = V(q.x - dir.x * 1.6, D.y + 6, q.z - dir.z * 1.6);
        await this.ucur(a, V(q.x, q.y + 0.1, q.z), { d: 0.26, yay: 0, w: 0.22, f: o.f, ag: o.ag?.(son), don: o.don });
        if (i % 2 === 0) sfx(this.snd);
        if (son) this.patla(o.b || 1.5, { sars: 0.26 });
        else {
          burst(F, V(q.x, q.y + 0.25, q.z), el, 0.5);
          halka(F, q, { ...rk, R: 0.9, d: 0.3 });
          G.shake = Math.max(G.shake, 0.12);
        }
        void L;
      }),
    );
  },
});
/** Ottomon Nefesi: çevre kararır, mühür açılır, güç toplanır; büyük ışın, ardından gökten son vuruş */
async function nefes(C) {
  const { F, D, ground, L, el, rk, a } = C;
  C.oynat('nefes');
  sfx('nefes');
  los(0.62, 0.35);
  C.muhur(1.9, 1.9, { don: 2.6 });
  aura(F, a.position, a.height, el, 1, 0.8);
  charge(F, C.agiz(), el, 0.72, 2.3);
  const t = top(F, C.agiz(), { ...rk, R: 0.05, add: Math.max(0.5, L.add) });
  tween(0.72, k => {
    t.position.copy(C.agiz());
    t.scale.setScalar(0.05 + 0.42 * k * k);
  });
  halka(F, C.alt, { ...rk, R: 2.8, d: 0.6, duvar: 0.7 });
  await wait(0.75);
  t.sil();
  const from = C.agiz();
  G.shake = 0.45;
  sfx(C.snd);
  isikVer(D, L.col, 2.4, 8, 1.1);
  burst(F, from, el, 0.7);
  halka(F, from, { ...rk, R: 1.5, d: 0.35, yuz: D });
  isin(F, from, D, { ...rk, w: 0.42, d: 0.95, sar: 4, add: Math.max(0.5, L.add) });
  F.stream(0.8, 90, () => ({
    kind: R() < 0.5 ? L.k : 'kivil',
    p: D,
    r: 0.5,
    sp: [2, 5.5],
    c: L.c,
    ck: L.core,
    c1: L.c1,
    s: R() < 0.5 ? [0.3, 0.6] : [0.05, 0.11],
    life: [0.4, 0.8],
    drag: 1.6,
    uz: 0.06,
    g: L.g * 0.3,
    spin: 5,
    add: L.add,
  }));
  await wait(0.3);
  halka(F, ground, { ...rk, R: 3.4, d: 0.6, duvar: 0.9 });
  muhur(F, V(D.x, D.y + 3.2, D.z), L.m, { c: L.col, ck: L.core, R: 2.1, d: 0.5, ac: 0.22, don: 3, duz: 1 });
  await wait(0.24);
  sfx('gurle');
  isin(F, V(D.x, D.y + 7, D.z), ground, { ...rk, w: 0.8, d: 0.6, sar: 4, add: Math.max(0.5, L.add) });
  if (el === 'buz' || el === 'tas')
    sivri(F, ground, {
      tur: el === 'buz' ? 1 : 0,
      n: 9,
      R: 1.05,
      h: 1.7,
      ...rk,
      d: 0.4,
      kir:
        el === 'buz'
          ? (q, h) =>
              F.emit({ kind: 'kiymik', n: 5, p: q, r: h * 0.3, sp: [1, 3], v: [0, 1, 0], c: L.c, s: [0.12, 0.3], life: [0.5, 0.9], g: 8, spin: [-8, 8], add: 0.3 })
          : null,
    });
  if (el === 'simsek')
    for (let i = 0; i < 3; i++)
      simsek(F, V(D.x + rnd(-2, 2), D.y + 6, D.z + rnd(-1, 1)), V(ground.x + rnd(-0.8, 0.8), ground.y, ground.z + rnd(-0.6, 0.6)), { w: 0.2, d: 0.45 });
  await wait(0.2);
  C.patla(2.5, { sars: 0.6 });
  los(0, 0.8);
}
/** B: {F, A:[aktörler], mid(s)}; vuruş anında çözülür */
export async function strike(B, s, m) {
  const C = new Hamle(B, s, m);
  try {
    if (m.an === 'nefes') return await nefes(C);
    const f = HAMLE[m.id];
    if (f) return await f(C);
    return await (BICIM[m.an] || BICIM.vur)(C);
  } finally {
    if (C.kapan) C.kapan();
  }
}
// ================= vurmayan hareketler =================
/** güçlenme, şifa, kalkan: kendine; toz ve lanet: karşıya. B, s: yapan · t: hedef */
export async function destek(B, s, t, m) {
  const C = new Hamle(B, s, m),
    { F, a, L, el, rk } = C,
    p = a.position,
    D = t == null ? C.D : B.mid(t),
    h = a.height * a.scale.y,
    ozel = HAMLE[m.id];
  if (ozel) return ozel(C, D);
  if (m.an === 'lanet' || m.an === 'toz') {
    const Q = C.agiz(),
      v = D.clone().sub(Q).multiplyScalar(1.5),
      bl = m.an === 'toz';
    if (!bl) C.gokMuhur(V(D.x, D.y + C.boy * 0.75 + 0.5, D.z), 0.8, 0.7, { ad: 'golge', c: L.col });
    F.stream(0.5, 80, () =>
      R() < 0.45
        ? { kind: 'duman', p: Q, r: 0.2, v: [v.x, v.y + 0.7, v.z], c: L.c, ck: L.core, s: 0.25, s1: 0.95, life: 0.75, add: 0.25, a: 0.5, g: 1.4, spin: [-2, 2] }
        : {
            kind: bl ? 'dot' : L.k2,
            p: Q,
            r: 0.3,
            v: [v.x, v.y + 1, v.z],
            c: bl ? ['#ffe9a0', ...L.c] : L.c,
            s: bl ? [0.05, 0.12] : [0.12, 0.3],
            life: 0.7,
            g: 2,
            tb: 4,
            orb: 0.5,
          },
    );
    await wait(0.55);
    F.emit({ kind: 'duman', n: 5, p: D, r: 0.5, c: L.c, ck: L.core, s: 0.6, s1: 1.4, life: 0.8, add: 0.2, a: 0.5 });
    return;
  }
  C.muhur(1.1, 0.6);
  isikVer(C.A, L.col, 1, 4, 0.7);
  if (m.an === 'kalkan') {
    await wait(0.12);
    kubbe(F, C.A, { c: L.col, k: L.core, R: Math.max(a.radius * a.scale.x, h * 0.55) * 1.35, d: 0.85 });
    halka(F, C.alt, { ...rk, R: 1.6, d: 0.45, duvar: h * 0.8 });
    await wait(0.4);
    return;
  }
  aura(F, p, h, el, 1, 0.6);
  if (m.an === 'sifa') {
    F.stream(0.6, 26, () => ({
      kind: R() < 0.4 ? 'heart' : 'star',
      p: C.A,
      r: a.radius + 0.25,
      v: [0, 1.1, 0],
      c: ['#a8f5a0', '#e8ffb8', '#ffffff'],
      s: [0.14, 0.32],
      life: [0.6, 1],
      rot: R() < 0.5 ? 0 : 0.2,
      add: 0.5,
    }));
    halka(F, C.alt, { c0: '#3aa05a', c1: '#9af09a', c2: '#ffffff', R: 1.7, d: 0.6, duvar: h * 0.6 });
  } else halka(F, C.alt, { ...rk, R: 1.7, d: 0.45, duvar: h * 0.7 });
  await wait(0.45);
}
