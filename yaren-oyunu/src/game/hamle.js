// Hareketlerin kendi sahneleri (1): köz, su, yaprak, taş, yel. Diğer elementler game/hamle2.js'te.
// Her biri C'yi (moveanim.js, Hamle) alır; söz, vuruş anında çözülür. Burada olmayan hareket genel biçimiyle oynar.
import * as THREE from 'three';
import { wait, tween, E, G } from '../core.js';
import { sfx } from '../audio.js';
import { akis, dalga, halka, hilal, hortum, isikVer, isin, kaya, kesik, kok, koy, kubbe, kuyruk, los, muhur, nesne, sivri, top } from '../gfx/efekt.js';
import { aura, burst, charge } from './moveanim.js';
import { HAMLE2 } from './hamle2.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z),
  R = Math.random,
  rnd = (a, b) => a + R() * (b - a),
  ust = (p, y) => V(p.x, p.y + y, p.z);
/** hareketin hedefin üstünde kaç birimlik gökyüzü istediği (kamera için) */
const YUK = { gok: 4.2, yagmur: 4.2, nefes: 3.8, halka: 2.6 },
  YUKS = {
    demirci: 2.9,
    gok_balyozu: 3.9,
    kullerin_atesi: 4.4,
    ogle_gunesi: 4.4,
    tutulma: 4.4,
    bin_fener: 3.8,
    gokkusagi: 3.9,
    sahin_dalisi: 4.2,
    dalis: 3,
    goc_kanadi: 3,
    yanardag: 3.8,
    yedi_ocak: 3,
    ulu_kok: 3.8,
    orman_ofkesi: 3.2,
    peri_bacasi: 3.4,
    dag_yumrugu: 3.4,
    heyelan: 3.6,
    buzul: 3.6,
    kara_kis: 3.2,
    cig: 2.8,
    tufan: 3,
    yedi_dalga: 3,
    kasirga: 3.6,
    bin_kanat: 3,
    dip_dalgasi: 3.2,
    simsek_kosusu: 3,
    buz_sacagi: 3,
    gece_treni: 3.4,
    perili_konak: 4,
    gece_cokusu: 3,
    bin_adim: 3,
    hatira_seli: 3,
    on_ikinci_vurus: 4.3,
    capa: 2.8,
    safak: 2.6,
    kaya_firlat: 0,
  };
export const yukseklik = m => YUKS[m.id] ?? YUK[m.an] ?? 0;
/** ağızdan koni hâlinde üfleme; f(i): her parçacığın ayarı */
export async function solu(C, d, rate, f, o = {}) {
  C.oynat('isin');
  C.topla(o.topla ?? 0.34, 0.9);
  await wait(0.42);
  sfx(o.ses || C.snd);
  const { F, D, side } = C,
    a = C.agiz(),
    v = D.clone().sub(a),
    ac = o.ac ?? 0.3,
    sure = o.sure || 0.42;
  isikVer(D, C.L.col, o.isik ?? 1.1, 5, d + 0.35);
  F.stream(d, rate, () => {
    const y = (R() - 0.5) * ac,
      z = (R() - 0.5) * ac;
    return { p: a, r: 0.05, v: [(v.x + side.x * y * 2.6) / sure, (v.y + z * 2) / sure, (v.z + side.z * y * 2.6) / sure], life: [sure * 0.85, sure * 1.25], ...f() };
  });
  await wait(o.var ?? 0.36);
}
/** aynı anda n cismi yelpaze gibi uçurur; f(i): ucur ayarı, son vuruşta C.patla */
export async function yelpaze(C, n, ara, f, o = {}) {
  C.oynat('at');
  await wait(0.25);
  await Promise.all(
    Array.from({ length: n }, async (_, i) => {
      await wait(i * ara);
      if (i % 2 === 0) sfx('at');
      const q = i === n - 1 ? C.D : C.D.clone().add(V(rnd(-0.35, 0.35), rnd(-0.35, 0.35) * C.boy, rnd(-0.2, 0.2)));
      await C.ucur(C.agiz(), q, f(i));
      if (i < n - 1) o.vur ? o.vur(q, i) : burst(C.F, q, C.el, 0.35);
    }),
  );
  C.patla(o.b ?? 1, o);
}
/** görünmez bir elin salladığı dev balyoz: kalkar, durur, iner. vur(kalkış, iniş, f(baş)) */
export function balyoz(C, R0, o) {
  const { F, D, ground, s } = C,
    y = s ? 1 : -1, // sap saldıranın yanında
    m = nesne(F, 'cekic', V(D.x + y * 1.9 * R0, ground.y + 0.62 * R0 + C.boy * 0.28, D.z + 0.05), { ...o, R: 0.05 }),
    b = V(0, 0, 0);
  m.rotation.order = 'YZX';
  m.rotation.y = s ? Math.PI : 0;
  return {
    m,
    async vur(d0, d1, f) {
      const bas = () => f?.(m.localToWorld(b.set(1.9, 0, 0)));
      await tween(d0, k => {
        m.scale.setScalar(0.05 + (R0 - 0.05) * Math.min(1, k * 1.6));
        m.rotation.z = 0.9 + k * 0.95;
        m.updateMatrixWorld();
        bas();
      });
      await tween(
        d1,
        k => {
          m.rotation.z = 1.85 * (1 - k * k) - 0.12 * k;
          m.updateMatrixWorld();
          bas();
        },
        E.lin,
      );
    },
  };
}
/** yer çatlağından sırayla yükselen sütunlar */
async function sutun(C, n, ara, Rr, f) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + 0.4;
    f(C.yerdeki(V(C.ground.x + Math.sin(a) * Rr, 0, C.ground.z + Math.cos(a) * Rr * 0.8)), i);
    await wait(ara);
  }
}
const yerSesi = () => {
  sfx('gurle');
  G.shake = Math.max(G.shake, 0.2);
};
const LAV = { c0: '#8a1804', c1: '#ff6a14', c2: '#fff0a0' },
  AGAC = { c0: '#4a3020', c1: '#b0804e', c2: '#d8f08a' },
  KAYA = { c0: '#6a4f3e', c1: '#d8b48c', c2: '#ffcf8a' };
/** ateş sütunu */
async function atesSutunu(F, p, h, w, d = 0.55) {
  isin(F, p, ust(p, h), { ...LAV, w, d, sar: 2, add: 0.45, ns: [1, 0.7, 2, 1.6], son: 0.6 });
  F.stream(d * 0.7, 44, () => ({ kind: 'alev', p, r: w, v: [0, 3 + R() * 2.5, 0], c: ['#ff8a2a', '#ff5a1e'], ck: '#fff3b0', s: [0.5, 1], life: [0.4, 0.7], add: 0.5 }));
  F.emit({ kind: 'kivil', n: 12, p, r: 0.2, sp: [1, 3], v: [0, 4, 0], c: ['#ffd05a', '#ff9a3a'], s: [0.05, 0.1], life: [0.6, 1.1], g: 6, uz: 0.06 });
}
/** kökü hedefin çevresinde burgulayarak yükseltir */
const sarKok = (C, i, o = {}) => {
  const { ground, boy, d } = C,
    r = 0.42 + d.radius * 0.75 * d.scale.x,
    L = [],
    yon = i % 2 ? 1 : -1;
  for (let j = 0; j <= 9; j++) {
    const t = j / 9,
      a = i * 2.1 + t * 5.2 * yon,
      q = r * (1.5 - t * 0.62);
    L.push(V(ground.x + Math.sin(a) * q, ground.y - 0.2 + t * boy * 0.95, ground.z + Math.cos(a) * q));
  }
  return kok(C.F, L, { ...AGAC, w: 0.11, d: 0.4, yap: ['#7fd45a', '#4aa84a', '#c9ee7a'], ...o });
};
/** yerde ilerleyen toprak kabartısı: saldırandan hedefe */
async function yerdenGit(C, d, f) {
  const a = C.alt,
    b = C.ground;
  let j = 0;
  await tween(
    d,
    k => {
      if (k * 9 > j) {
        j++;
        f(C.yerdeki(V(a.x + (b.x - a.x) * k + rnd(-0.12, 0.12), 0, a.z + (b.z - a.z) * k + rnd(-0.12, 0.12))), k);
      }
    },
    E.lin,
  );
}
const toz = (F, p, n = 4, s = 1) =>
  F.emit({
    kind: 'duman',
    n,
    p,
    r: 0.35 * s,
    sp: [0.4, 1.4],
    c: ['#c9ab88', '#b8966e'],
    ck: '#f6e2c4',
    s: 0.45 * s,
    s1: 1.4 * s,
    life: [0.6, 1.1],
    add: 0,
    a: 0.65,
    drag: 1.2,
    spin: [-0.7, 0.7],
  });
const cakil = (F, p, n = 8, h = 3) =>
  F.emit({
    kind: 'chip',
    n,
    p,
    r: 0.25,
    sp: [0.6, 1.8],
    v: [0, h, 0],
    c: ['#d2ab82', '#a57f5c', '#8a6a50'],
    s: [0.08, 0.24],
    life: [0.8, 1.4],
    g: 10,
    add: 0,
    spin: [-8, 8],
    sek: 0.35,
  });
/** gökten inen dev alevli kuş: kanatları alevden */
function kusUcur(C, kivil) {
  const { F, D } = C,
    m = muhur(F, V(D.x, D.y + 2.2, D.z), 'kus', { c: '#ff6a10', ck: '#ffe890', R: 1.9, d: 0.75, ac: 0.35, dik: C.kam, rot: 0, isi: 0.4, add: 0.55, kap: 0.2, nu: 1 });
  tween(1.1, k => {
    m.position.y = D.y + 2.2 + Math.sin(k * 9) * 0.12 - Math.max(0, k - 0.62) * 5.2;
    kivil(m.position, k);
  });
  return m;
}
export const HAMLE = {
  // ================= köz =================
  async kivilcim(C) {
    await yelpaze(C, 6, 0.05, i => ({
      yay: 0.3 + R() * 0.7,
      yan: (i - 2.5) * 0.42,
      w: 0.1,
      d: 0.32,
      f: q => C.F.emit({ kind: 'kivil', n: 2, p: q, r: 0.05, sp: [0.5, 1.4], c: ['#ffd05a', '#ff9a3a'], ck: '#fffbe0', s: [0.05, 0.1], life: 0.4, g: 3, uz: 0.05 }),
    }));
  },
  async koz_ufleme(C) {
    await solu(C, 0.34, 50, () => ({ kind: 'alev', c: C.L.c, ck: '#fff3b0', s: 0.18, s1: 0.85, add: 0.5 }));
    C.patla(0.75, { ses: 0 });
  },
  async alev(C) {
    C.muhur(1, 0.8);
    isin(C.F, C.agiz(), C.agiz(), { ...LAV, w: 0.001, d: 0.01, sar: 0 });
    const s = solu(
      C,
      0.55,
      85,
      () =>
        R() < 0.75
          ? { kind: 'alev', c: C.L.c, ck: '#fff3b0', c1: '#a01c10', s: 0.25, s1: 1.25, add: 0.45 }
          : { kind: 'kivil', c: ['#ffd05a', '#ff9a3a'], s: [0.05, 0.1], uz: 0.05, tb: 6 },
      { isik: 1.7 },
    );
    await wait(0.5);
    isin(C.F, C.agiz(), C.D, { ...LAV, w: 0.2, d: 0.5, sar: 1, add: 0.4, a: 0.7 });
    await s;
    C.patla(1.25, { ses: 0 });
  },
  async ocak_carpmasi(C) {
    aura(C.F, C.a.position, C.a.height, 'koz', 1, 0.3);
    await C.atil(
      'kafa',
      () => {
        C.iz('kafa');
        C.patla(1.3);
        atesSutunu(C.F, C.ground, 1.6, 0.35, 0.4);
      },
      { f: q => C.F.emit({ kind: 'alev', p: q, r: C.a.radius * 0.8, c: C.L.c, ck: '#fff3b0', s: [0.5, 0.95], life: 0.35, add: 0.5 }) },
    );
  },
  async kor_tirnak(C) {
    await C.atil(
      'pence',
      () => {
        C.iz('pence', { R: 1.15 });
        C.F.emit({ kind: 'pence', n: 1, p: C.D, c: '#ffb03a', ck: '#fffbe0', s: 1.6, s1: 2.3, life: 0.35, rot: 0, fl: 1 });
        C.patla(0.95);
      },
      { f: q => C.F.emit({ kind: 'kivil', n: 2, p: q, r: 0.2, sp: [0.5, 1.5], c: ['#ffd05a'], s: 0.08, life: 0.35, uz: 0.06 }) },
    );
  },
  async demirci(C) {
    // kor hâlindeki balyoz iner, örsten kıvılcım saçılır
    C.oynat('gok');
    sfx('dol');
    const { F, D } = C,
      { m, vur } = balyoz(C, 0.95, { c0: '#5a2a1c', c1: '#ff7a2a', c2: '#fff0b0', isi: 1 });
    C.gokMuhur(ust(D, 3.2), 1.3, 0.6, { duz: 1, dik: null });
    await vur(0.42, 0.13, p => F.emit({ kind: 'alev', p, r: 0.35, c: C.L.c, ck: '#fff3b0', s: [0.3, 0.6], life: 0.4, v: [0, 1, 0], add: 0.5 }));
    C.patla(1.5, { sars: 0.36 });
    F.emit({
      kind: 'kivil',
      n: 36,
      p: C.D,
      r: 0.15,
      sp: [4, 9],
      v: [0, 1.6, 0],
      c: ['#fff0a0', '#ffc04a', '#ffffff'],
      s: [0.05, 0.1],
      life: [0.35, 0.8],
      g: 9,
      uz: 0.07,
      sek: 0.4,
    });
    tween(0.4, k => (m.material.uniforms.er.value = k), E.lin).then(() => F.kill(m));
  },
  async yanardag(C) {
    C.oynat('yer');
    C.muhur(1.2, 0.7);
    const { F, ground, D } = C;
    await wait(0.3);
    yerSesi();
    muhur(F, ground, 'lav', { c: '#ff6a14', ck: '#fff0a0', R: 2, d: 1.3, ac: 0.4, add: 0.7, isi: 0.8 });
    toz(F, ground, 6, 1.4);
    await wait(0.28);
    sivri(F, ground, { tur: 0, n: 9, R: 0.95, h: 1.15, w: 2, c0: '#3a2018', c1: '#8a5238', c2: '#ff8a2a', isi: 1.4, d: 0.75, yat: 0.55 });
    await wait(0.14);
    sfx('s_koz');
    atesSutunu(F, ground, 4.6, 0.5, 0.75);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.26 + 0.5,
        m = kaya(F, D, rnd(0.13, 0.22), { c0: '#3a2018', c1: '#a85a34', c2: '#ffb040', isi: 1.6 }),
        q = C.yerdeki(V(ground.x + Math.sin(a) * rnd(1.4, 2.2), 0, ground.z + Math.cos(a) * rnd(1, 1.6)));
      C.ucur(ust(ground, 1.4), q, { d: 0.75, yay: 2.2, w: 0.16, c: '#ff7a1e', ag: m, don: 9 }).then(() => burst(F, ust(q, 0.15), 'koz', 0.3));
    }
    await wait(0.12);
    C.patla(1.9, { iz: 'krater', sars: 0.42 });
  },
  async kor_firtinasi(C) {
    C.oynat('halka');
    C.muhur(1.1, 0.7);
    await wait(0.26);
    const { F, ground, D } = C;
    C.d.anim.play('girdap');
    sfx(C.snd);
    muhur(F, ground, 'lav', { c: '#ff6a14', ck: '#fff0a0', R: 1.6, d: 0.7, ac: 0.25, don: 5, add: 0.7 });
    hortum(F, ground, { ...LAV, R: 1.15, h: 1.4 + C.boy * 1.3, d: 0.95, add: 0.35, sar: 4 });
    F.stream(0.75, 95, () =>
      C.girdapta('alev', 'kivil', R() < 0.6 ? { kind: 'alev', ck: '#fff3b0', s: [0.4, 0.8], spin: 0 } : { kind: 'kivil', s: [0.06, 0.11], uz: 0.05 }),
    );
    isikVer(D, '#ff7a2e', 1.8, 6, 0.9);
    await wait(0.62);
    C.patla(1.6);
  },
  async yedi_ocak(C) {
    // hedefi çeviren yedi ocak sırayla tutuşur, sonra ortadaki parlar
    C.oynat('yer');
    los(0.45, 0.3);
    C.muhur(1.3, 1.2);
    await wait(0.3);
    const { F, ground } = C;
    yerSesi();
    muhur(F, ground, 'koz', { c: '#ff7a2e', ck: '#fff0a0', R: 2.2, d: 1.1, ac: 0.5, don: 0.8 });
    await sutun(C, 7, 0.085, 1.55, (q, i) => {
      sfx(i % 2 ? 'alev' : 's_koz', { g: 0.6 });
      atesSutunu(F, q, 1.5, 0.2, 0.85 - i * 0.05);
      G.shake = 0.1;
    });
    await wait(0.12);
    atesSutunu(F, ground, 5.5, 0.72, 0.8);
    halka(F, ground, { ...LAV, R: 3.2, d: 0.6, duvar: 1 });
    C.patla(2.3, { sars: 0.5 });
    los(0, 0.8);
  },
  async kullerin_atesi(C) {
    // küller döner, içlerinden alev kuşu doğar
    C.oynat('gok');
    const { F, D } = C;
    los(0.5, 0.35);
    C.muhur(1.3, 1.1);
    F.stream(0.5, 60, () => ({
      kind: R() < 0.5 ? 'duman' : 'feather',
      p: ust(D, 1.9),
      r: 1.4,
      orb: 5,
      v: [0, 0.6, 0],
      c: ['#8a7a72', '#5c4640', '#ff8a3a'],
      ck: '#d8c4b4',
      s: [0.2, 0.45],
      life: [0.4, 0.7],
      add: 0,
      a: 0.8,
    }));
    await wait(0.42);
    sfx('s_koz');
    kusUcur(C, (p, k) => {
      for (const s of [-1, 1])
        F.emit({
          kind: 'alev',
          p: V(p.x + s * rnd(0.3, 1.5), p.y + rnd(-0.2, 0.5), p.z),
          r: 0.1,
          v: [s * 0.4, 0.8 - k, 0],
          c: C.L.c,
          ck: '#fff3b0',
          s: [0.35, 0.75],
          life: [0.3, 0.55],
          add: 0.5,
        });
      F.emit({ kind: 'kivil', p, r: 0.6, v: [0, -1, 0], c: '#ffd05a', s: 0.08, life: 0.6, uz: 0.06 });
    });
    isikVer(ust(D, 2), '#ff8a2e', 2, 8, 1.1);
    await wait(0.92);
    atesSutunu(F, C.ground, 5, 0.6, 0.7);
    C.patla(2.4, { sars: 0.5, iz: 'yanik' });
    F.emit({
      kind: 'feather',
      n: 14,
      p: ust(D, 0.6),
      r: 0.5,
      sp: [1, 3.4],
      v: [0, 1, 0],
      c: ['#ffb03a', '#ff7a22', '#fff0a0'],
      s: [0.2, 0.42],
      life: [1, 1.9],
      g: 0.7,
      drag: 2,
      spin: [-3, 3],
      add: 0.35,
      tb: 3,
    });
    los(0, 0.8);
  },
  async ogle_gunesi(C) {
    C.oynat('gok');
    const { F, D, ground } = C,
      p = ust(D, 2.75),
      g = top(F, p, { c0: '#ff5a08', c1: '#ffb52a', c2: '#fff6c0', R: 0.05, add: 0.4, dis: 0.2 });
    C.muhur(1.2, 0.9);
    sfx('dol');
    charge(F, p, 'isik', 0.5, 1.6);
    muhur(F, p, 'saat', { c: '#ffce5a', ck: '#ffffff', R: 1.9, d: 0.9, ac: 0.4, don: 1.2, dik: C.kam });
    isikVer(p, '#ffd05a', 2.2, 9, 1.3);
    await tween(0.55, k => g.scale.setScalar(0.05 + 0.72 * k));
    F.stream(0.5, 26, () => {
      const a = R() * 6.28;
      return { kind: 'isin', p: V(p.x + Math.sin(a), p.y + Math.cos(a), p.z), rot: -a, c: '#ffd76a', s: 0.9, s1: 1.7, life: 0.35, a: 0.5 };
    });
    sfx('s_koz');
    await tween(
      0.24,
      k => {
        g.position.y = p.y - k * k * 2.1;
        g.scale.setScalar(0.77 + k * 0.2);
      },
      E.lin,
    );
    isin(F, ust(D, 6), ground, { c0: '#ff7a1a', c1: '#ffd05a', c2: '#ffffff', w: 0.65, d: 0.55, sar: 3 });
    g.sil();
    C.patla(2.1, { sars: 0.42 });
  },
  async kor_yurek(C) {
    C.muhur(1.1, 0.7);
    aura(C.F, C.a.position, C.a.height * C.a.scale.y, 'koz', 1, 0.7);
    isikVer(C.A, '#ff7a2e', 1.4, 4, 0.8);
    for (let i = 0; i < 2; i++) {
      sfx('kalp');
      C.F.emit({ kind: 'heart', p: ust(C.A, 0.1), c: '#ff6a2a', ck: '#fff0b0', s: 0.4, s1: 1.7, life: 0.45, rot: 0, add: 0.6 });
      halka(C.F, C.alt, { ...LAV, R: 1.6 + i * 0.6, d: 0.4, duvar: 0.5 });
      await wait(0.24);
    }
  },
  async kul_bulutu(C, D) {
    const { F } = C,
      a = C.agiz(),
      v = D.clone().sub(a).multiplyScalar(1.6);
    F.stream(0.4, 70, () => ({
      kind: R() < 0.7 ? 'duman' : 'kivil',
      p: a,
      r: 0.12,
      v: [v.x + rnd(-0.6, 0.6), v.y + rnd(-0.2, 1), v.z + rnd(-0.6, 0.6)],
      c: ['#6a5a54', '#8a7a72', '#4a3e3a'],
      ck: '#c8b4a4',
      s: 0.2,
      s1: 1.2,
      life: [0.55, 0.9],
      drag: 1.2,
      add: 0,
      a: 0.75,
      uz: 0.03,
      spin: [-1, 1],
    }));
    await wait(0.5);
    F.emit({
      kind: 'duman',
      n: 9,
      p: D,
      r: 0.55,
      sp: [0.1, 0.5],
      c: ['#5c4e48', '#7a6a62'],
      ck: '#b8a498',
      s: 0.7,
      s1: 1.6,
      life: [0.8, 1.4],
      add: 0,
      a: 0.7,
      spin: [-0.5, 0.5],
    });
    F.emit({ kind: 'kivil', n: 10, p: D, r: 0.5, sp: [0.2, 1], v: [0, 0.8, 0], c: '#ff9a3a', s: 0.06, life: [0.6, 1.1], tb: 4 });
  },
  async dem(C) {
    // tavşankanı buğu: ince belli bardaktan yükselir gibi sarar
    C.muhur(1.1, 0.7, { c: '#ffb060' });
    const { F, a, A } = C,
      h = a.height * a.scale.y;
    F.stream(0.7, 34, () => ({
      kind: 'duman',
      p: C.alt,
      r: a.radius + 0.25,
      v: [0, 1.4, 0],
      orb: 2.4,
      c: ['#fff0dc', '#ffe0c0'],
      ck: '#ffffff',
      s: 0.25,
      s1: 0.95,
      life: [0.8, 1.3],
      add: 0.35,
      a: 0.5,
    }));
    F.stream(0.7, 16, () => ({ kind: 'heart', p: A, r: 0.4, v: [0, 1, 0], c: ['#ff8a5a', '#ffc07a'], s: [0.14, 0.26], life: 0.9, rot: 0, add: 0.3 }));
    halka(F, C.alt, { c0: '#b0401a', c1: '#ffa050', c2: '#fff4dc', R: 1.6, d: 0.6, duvar: h * 0.6 });
    await wait(0.5);
  },
  // ================= su =================
  async kopuk(C) {
    await yelpaze(
      C,
      9,
      0.045,
      () => {
        const s = rnd(0.2, 0.5);
        return {
          kuyruk: 0,
          yay: 0.4 + R() * 0.9,
          yan: rnd(-0.9, 0.9),
          d: 0.42,
          f: (q, k) =>
            C.F.emit({
              kind: 'baloncuk',
              p: q,
              c: ['#c8f2ff', '#e8f0ff', '#d8ffe8'],
              ck: '#ffffff',
              s: s * Math.min(1, k * 4 + 0.3),
              life: 0.05,
              add: 0.35,
              fin: 0.01,
              rot: 0,
              fl: 1,
            }),
        };
      },
      {
        b: 0.95,
        vur: q => {
          sfx('damla');
          C.F.emit({ kind: 'ring', p: q, c: '#c8f2ff', s: 0.2, s1: 0.8, life: 0.2 });
          C.F.emit({ kind: 'drop', n: 5, p: q, sp: [1, 2.4], c: C.L.c, s: [0.06, 0.12], life: 0.4, g: 7 });
        },
      },
    );
  },
  async fiskiye(C) {
    await solu(
      C,
      0.36,
      60,
      () =>
        R() < 0.6
          ? { kind: 'drop', c: C.L.c, s: [0.12, 0.24], uz: 0.05, g: 2, add: 0.15 }
          : { kind: 'duman', c: '#bfe8ff', ck: '#ffffff', s: 0.15, s1: 0.6, add: 0.3, a: 0.5 },
      { ac: 0.12 },
    );
    isin(C.F, C.agiz(), C.D, { ...C.rk, w: 0.12, d: 0.3, sar: 1, add: 0.15 });
    C.patla(0.75, { ses: 0 });
  },
  async sis_perdesi(C, D) {
    const { F } = C;
    halka(F, C.ground, { c0: '#8ab8d0', c1: '#d8ecf4', c2: '#ffffff', R: 2.4, d: 0.8, duvar: 1.2, add: 0.1 });
    F.stream(0.6, 40, () => ({
      kind: 'duman',
      p: V(D.x, C.ground.y + 0.2, D.z),
      r: 1.2,
      flat: 1,
      v: [0, 0.5, 0],
      orb: 1.6,
      c: ['#d8e8f0', '#c0d8e6'],
      ck: '#ffffff',
      s: 0.6,
      s1: 1.7,
      life: [0.8, 1.3],
      add: 0,
      a: 0.55,
      spin: [-0.4, 0.4],
    }));
    await wait(0.6);
  },
  async dalga_kirbaci(C) {
    // iki kez şaklayan su kırbacı
    C.oynat('at');
    await wait(0.2);
    const { F, D, side, dir } = C,
      a = C.agiz();
    for (let j = 0; j < 2; j++) {
      const s = j ? -1 : 1,
        k0 = kuyruk(F, { w: 0.24, c: '#46b0ff', ck: '#f2feff', add: 0.2, n: 22, gz: 0.3, ic: 0.12 }),
        q = V(0, 0, 0);
      sfx('atil');
      await tween(
        0.24,
        k => {
          q.lerpVectors(a, D, k ** 0.7);
          q.addScaledVector(side, Math.sin(k * 3.14) * 1.25 * s).y += Math.sin(k * 3.14) * 0.9;
          k0.ekle(q);
          F.emit({ kind: 'drop', n: 2, p: q, r: 0.1, sp: [0.4, 1.3], c: C.L.c, s: [0.07, 0.15], life: 0.45, g: 7, uz: 0.04 });
        },
        E.lin,
      );
      k0.bit(0.18);
      C.iz('tokat', { R: 1.2 });
      kesik(F, D, C.kam, { ...C.rk, R: 1.5, rot: s * 0.8, ters: j, d: 0.35, add: 0.2 });
      if (!j) {
        burst(F, D, 'su', 0.5);
        await wait(0.06);
      }
    }
    void dir;
    C.patla(1.1);
  },
  async girdap(C) {
    C.oynat('halka');
    C.muhur(1, 0.7);
    await wait(0.26);
    const { F, ground } = C;
    C.d.anim.play('girdap');
    sfx(C.snd);
    muhur(F, ground, 'sarmal', { c: '#4ab4f4', ck: '#f0feff', R: 1.9, d: 0.7, ac: 0.2, don: 11, add: 0.2, isi: 0.6 });
    hortum(F, ground, { c0: '#0b4a9e', c1: '#46aef4', c2: '#f2feff', R: 1.05, h: 0.9 + C.boy * 1.15, d: 0.95, add: 0.08, sar: 4 });
    F.stream(0.75, 85, () => C.girdapta('drop', 'baloncuk', { uz: 0.03, g: 1 }));
    await wait(0.6);
    C.patla(1.35);
  },
  async dip_dalgasi(C) {
    // yer mavileşir, su hedefin altından kabarıp fışkırır
    C.oynat('dalga');
    C.muhur(1.1, 0.7);
    const { F, ground, D } = C;
    muhur(F, ground, 'birikinti', { c: '#2a8ae0', ck: '#c8f2ff', R: 2.1, d: 1.1, ac: 0.45, a: 0.9 });
    F.stream(0.45, 40, () => ({ kind: 'baloncuk', p: ground, r: 1.1, flat: 1, v: [0, 1, 0], c: '#d8f6ff', s: [0.08, 0.24], life: 0.5, add: 0.4 }));
    await wait(0.52);
    sfx(C.snd);
    sfx('gurle');
    halka(F, ground, { ...C.rk, R: 2.7, d: 0.7, duvar: 1.9, add: 0.1 });
    isin(F, ground, ust(ground, 3.4), { ...C.rk, w: 0.62, d: 0.65, sar: 3, add: 0.12, son: 0.6 });
    F.emit({ kind: 'su', n: 5, p: ust(ground, 0.5), r: 0.9, c: '#46b0ff', ck: '#f6feff', s: 1.7, s1: 2.6, life: [0.6, 0.8], add: 0.1, rot: 0 });
    void D;
    await wait(0.08);
    C.patla(1.6, { sars: 0.32 });
  },
  async capa(C) {
    C.oynat('at');
    await wait(0.24);
    sfx('at');
    const { F, D, ground } = C,
      m = nesne(F, 'capa', C.agiz(), { c0: '#2c3c50', c1: '#a8c0d4', c2: '#ffffff', R: 0.62 }),
      a = C.agiz(),
      q0 = V(0, 0, 0),
      ip = kuyruk(F, { w: 0.05, c: '#c8a070', ck: '#fff0d0', add: 0, n: 26, gz: 0, ic: 0.7 });
    await C.ucur(a, V(D.x, ground.y + 0.5, D.z), {
      d: 0.5,
      yay: 1.5,
      w: 0.3,
      c: '#46b0ff',
      add: 0.2,
      ag: m,
      kal: 1,
      f: (q, k) => {
        m.rotation.set(0, 0.5, k * 6.283);
        ip.ekle(q0.copy(q));
        F.emit({ kind: 'drop', n: 2, p: q, r: 0.3, sp: [0.3, 1], c: C.L.c, s: [0.08, 0.16], life: 0.5, g: 6 });
      },
    });
    ip.bit(0.5);
    C.patla(1.6, { sars: 0.38, iz: 'catlak' });
    toz(F, ground, 4);
    wait(0.35)
      .then(() => tween(0.3, k => (m.material.uniforms.er.value = k), E.lin))
      .then(() => F.kill(m));
  },
  async kiyi_doven(C) {
    // dalganın sırtında gelir
    const { F, a, d, dir } = C;
    C.muhur(1.2, 0.6);
    C.topla(0.3);
    await wait(0.3);
    sfx('gurle');
    sfx(C.snd);
    dalga(
      F,
      a.position.clone().addScaledVector(dir, -0.4),
      d.position.clone().addScaledVector(dir, 1.2),
      { ...C.rk, en: 0.75, boy: 0.8 + C.boy * 0.2, d: 0.62, add: 0.05 },
      (c, k, h) => C.kopur(c, k, h),
    );
    await C.atil(
      'dal',
      () => {
        C.patla(1.9, { sars: 0.4 });
        halka(F, C.ground, { ...C.rk, R: 2.8, d: 0.6, duvar: 1.3, add: 0.1 });
      },
      { d: 0.34, yay: 1 },
    );
  },
  async akinti(C) {
    // su kovanı içinde burgulanarak dalar
    const { F, d, dir } = C;
    los(0.35, 0.3);
    C.muhur(1.4, 0.8);
    aura(F, C.a.position, C.a.height, 'su', 1, 0.4);
    C.topla(0.42, 1.8);
    await wait(0.42);
    sfx(C.snd);
    const r = 0.45 + C.a.radius * 0.8,
      m = koy(
        F,
        new THREE.ConeGeometry(1, 2.6, 26, 8, true).rotateX(Math.PI / 2),
        akis({ ...C.rk, add: 0.12, pr: 0, ns: [2, 0.7, 5, 1.4], ky: [1.4, -1.8, 2.2, -2.6], ke: [0, 0, 0.25, 0.02], dis: 0.25 }),
        C.A,
      );
    await C.atil(
      'dal',
      () => {
        F.kill(m);
        isin(F, C.D.clone().addScaledVector(dir, -1), C.D.clone().addScaledVector(dir, 2.4), { ...C.rk, w: 0.55, d: 0.45, sar: 4, add: 0.12 });
        halka(F, C.D, { ...C.rk, R: 2.6, d: 0.5, yuz: C.A, add: 0.2 });
        C.patla(2.3, { sars: 0.5 });
        los(0, 0.7);
      },
      {
        d: 0.32,
        yay: 0.5,
        f: (q, k) => {
          m.position.copy(C.B.mid(C.s)).addScaledVector(dir, 0.35);
          m.lookAt(d.position.x, m.position.y, d.position.z);
          m.scale.set(r, r, 0.75 + k * 0.5);
          F.emit({ kind: 'drop', n: 4, p: q, r, sp: [0.6, 2], v: [-dir.x * 2, 0.6, -dir.z * 2], c: C.L.c, s: [0.1, 0.22], life: 0.5, g: 5, uz: 0.05, orb: 6 });
        },
      },
    );
  },
  async tufan(C) {
    C.oynat('dalga');
    const { F, a, d, dir, D } = C;
    los(0.38, 0.3);
    C.muhur(1.3, 1);
    F.stream(1.3, 90, () => ({
      kind: 'drop',
      p: V(D.x + rnd(-3.4, 3.4), D.y + 5, D.z + rnd(-2, 2)),
      v: [-1.2, -11, 0],
      c: '#a8dcff',
      s: 0.1,
      life: 0.55,
      uz: 0.05,
      add: 0.4,
      a: 0.7,
    }));
    C.topla(0.36);
    await wait(0.46);
    sfx(C.snd);
    sfx('gurle');
    dalga(
      F,
      a.position.clone().addScaledVector(dir, 0.2),
      d.position.clone().addScaledVector(dir, 2.2),
      { ...C.rk, en: 1.25, boy: 1.35 + C.boy * 0.3, d: 0.9, add: 0.05 },
      (c, k, h) => {
        C.kopur(c, k, h);
        C.kopur(c, k, h);
      },
    );
    await wait(0.6);
    C.patla(2, { sars: 0.42 });
    los(0, 0.8);
  },
  async yedi_dalga(C) {
    // yedi dalga: her biri öncekinden büyük
    C.oynat('dalga');
    const { F, a, d, dir, D } = C;
    los(0.4, 0.3);
    C.muhur(1.5, 1.5, { ad: 'su' });
    C.topla(0.34);
    await wait(0.38);
    for (let i = 0; i < 7; i++) {
      const b = i === 6,
        o = { ...C.rk, en: 0.5 + i * 0.12, boy: 0.45 + i * 0.13 + (b ? 0.45 + C.boy * 0.2 : 0), d: b ? 0.75 : 0.6, add: 0.05 };
      if (i % 2 === 0) sfx(C.snd, { g: 0.5 + i * 0.08 });
      dalga(
        F,
        a.position
          .clone()
          .addScaledVector(dir, 0.3)
          .addScaledVector(C.side, b ? 0 : (i % 2 ? 1 : -1) * 0.35),
        d.position.clone().addScaledVector(dir, b ? 2.2 : 0.7),
        o,
        b ? (c, k, h) => C.kopur(c, k, h) : null,
      ).then(() => b || burst(F, D, 'su', 0.3));
      G.shake = Math.max(G.shake, 0.05 + i * 0.03);
      await wait(b ? 0.5 : 0.1);
    }
    sfx('gurle');
    halka(F, C.ground, { ...C.rk, R: 3.4, d: 0.7, duvar: 1.6, add: 0.1 });
    C.patla(2.5, { sars: 0.55 });
    los(0, 0.8);
  },
  async kaynak(C) {
    const { F, a, alt } = C,
      h = a.height * a.scale.y;
    C.muhur(1.2, 0.8);
    muhur(F, alt, 'birikinti', { c: '#7fd4ff', ck: '#ffffff', R: 1.2, d: 0.7, ac: 0.3 });
    halka(F, alt, { ...C.rk, R: 1.5, d: 0.7, duvar: h, add: 0.15 });
    F.stream(0.6, 46, () => ({
      kind: R() < 0.6 ? 'drop' : 'baloncuk',
      p: alt,
      r: a.radius + 0.3,
      flat: 1,
      v: [0, 3.2, 0],
      c: ['#c8f2ff', '#a8f5d8'],
      s: [0.1, 0.24],
      life: [0.6, 0.9],
      g: 5,
      add: 0.3,
    }));
    await wait(0.5);
  },
  // ================= yaprak =================
  async cicek_fiskesi(C) {
    await yelpaze(
      C,
      4,
      0.06,
      i => ({
        yay: 0.5,
        yan: (i - 1.5) * 0.5,
        c: '#ff9fc4',
        w: 0.12,
        d: 0.34,
        f: (q, k) =>
          C.F.emit({ kind: 'cicek', p: q, c: ['#ff9fc4', '#fff0b8', '#ffffff'][i % 3], ck: '#fff6c8', s: 0.5, life: 0.05, rot: k * 9, add: 0, fl: 1, fin: 0.01 }),
      }),
      { b: 0.8, iz: 'cicekler' },
    );
  },
  async findik_yagmuru(C) {
    await yelpaze(
      C,
      8,
      0.045,
      () => ({
        yay: 1 + R() * 1.2,
        yan: rnd(-0.7, 0.7),
        w: 0.07,
        c: '#c98a4a',
        add: 0.1,
        d: 0.42,
        f: (q, k) => C.F.emit({ kind: 'findik', p: q, c: ['#b8763a', '#d09a5a'], ck: '#fff0d0', s: 0.34, life: 0.05, rot: k * 14, add: 0, fl: 1, fin: 0.01 }),
      }),
      {
        vur: q => {
          sfx('vurus', { g: 0.4 });
          C.F.emit({ kind: 'findik', p: q, sp: [1, 2.4], v: [0, 2.6, 0], c: '#c98a4a', s: 0.3, life: 1.1, g: 10, spin: [-12, 12], add: 0, sek: 0.5 });
          C.F.emit({ kind: 'carpma', p: q, c: '#ffe0a0', s: 0.5, s1: 1, life: 0.13 });
        },
      },
    );
  },
  async diken_yagmuru(C) {
    await yelpaze(
      C,
      11,
      0.028,
      () => ({
        yay: 0.15,
        yan: rnd(-0.6, 0.6),
        w: 0.08,
        c: '#8ae05a',
        add: 0.35,
        d: 0.22,
        f: q =>
          C.F.emit({
            kind: 'kiymik',
            p: q,
            v: [C.dir.x * 0.01, 0, C.dir.z * 0.01],
            c: '#5cbc3c',
            ck: '#f0ffc8',
            s: 0.34,
            life: 0.05,
            add: 0,
            fl: 1,
            fin: 0.01,
            rot: -1.2,
          }),
      }),
      { b: 1.15, vur: q => burst(C.F, q, 'yaprak', 0.18) },
    );
  },
  async budak(C) {
    // yerden sürünüp koçbaşı gibi vuran dev dal
    C.oynat('yer');
    C.muhur(1.1, 0.7);
    await wait(0.28);
    yerSesi();
    const { F, alt, ground, D, side } = C,
      L = (s, h) => [
        alt
          .clone()
          .addScaledVector(side, s * 0.4)
          .setY(alt.y - 0.3),
        alt
          .clone()
          .lerp(ground, 0.25)
          .addScaledVector(side, s)
          .add(V(0, h, 0)),
        alt
          .clone()
          .lerp(ground, 0.6)
          .addScaledVector(side, -s * 0.6)
          .add(V(0, 0.2, 0)),
        D.clone().addScaledVector(C.dir, 0.25),
      ],
      o = { ...AGAC, d: 0.35, uz: 0.32, yap: C.L.c };
    kok(F, L(0.5, 0.8), { ...o, w: 0.27 });
    kok(F, L(-0.9, 1.1), { ...o, w: 0.15 });
    kok(F, L(1.2, 0.4), { ...o, w: 0.12 });
    await wait(0.3);
    C.patla(1.55, { sars: 0.3 });
  },
  async sarmasik(C) {
    C.oynat('yer');
    await wait(0.28);
    sfx(C.snd);
    for (let i = 0; i < 4; i++) sarKok(C, i, { w: 0.075, c0: '#2e6a28', c1: '#7cc450', uz: 0.4, d: 0.5 });
    muhur(C.F, C.ground, 'kokler', { c: '#4a7a34', ck: '#c9ee7a', R: 1.5, d: 0.9, ac: 0.3 });
    await wait(0.42);
    C.patla(0.9, { iz: 0 });
  },
  async orman_ofkesi(C) {
    C.oynat('yer');
    C.muhur(1.3, 0.9);
    await wait(0.3);
    yerSesi();
    const { F, ground } = C;
    muhur(F, ground, 'kokler', { c: '#3a5a28', ck: '#c9ee7a', R: 2.3, d: 1.2, ac: 0.4 });
    toz(F, ground, 5, 1.2);
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047,
        q = r => V(ground.x + Math.sin(a + (1.7 - r) * 0.5) * r, ground.y, ground.z + Math.cos(a + (1.7 - r) * 0.5) * r * 0.85);
      wait(i * 0.035).then(() =>
        kok(F, [q(1.8).setY(ground.y - 0.3), ust(q(1.75), 1.1 + C.boy * 0.4), ust(q(1), 1.7 + C.boy * 0.75), ust(q(0.25), 0.5 + C.boy * 0.45)], {
          ...AGAC,
          w: 0.2,
          d: 0.35,
          uz: 0.36,
          yap: C.L.c,
        }),
      );
    }
    await wait(0.44);
    sfx(C.snd);
    C.patla(2, { sars: 0.42, iz: 0 });
  },
  async ulu_kok(C) {
    C.oynat('yer');
    const { F, ground, D } = C;
    los(0.4, 0.3);
    C.muhur(1.6, 1.3);
    muhur(F, ground, 'yaprak', { c: '#8ae05a', ck: '#fbffd8', R: 2.4, d: 1.2, ac: 0.5, don: 0.9 });
    F.stream(0.5, 50, () => ({ kind: 'dot', p: ground, r: 2, flat: 1, v: [0, 1.6, 0], c: ['#d2ff8a', '#fff6b0'], s: [0.05, 0.12], life: 0.8, tb: 3 }));
    await wait(0.5);
    yerSesi();
    // üç ulu kök birbirine dolanıp yükselir, sonra hedefin üstüne kapanır
    for (let i = 0; i < 3; i++) {
      const L = [];
      for (let j = 0; j <= 10; j++) {
        const t = j / 10,
          a = i * 2.094 + t * 4.4,
          r = 1.5 * (1 - t) ** 0.8 + 0.12;
        L.push(V(ground.x + Math.sin(a) * r, ground.y - 0.3 + Math.sin(Math.min(1, t * 1.15) * 1.7) * (2.4 + C.boy * 0.8), ground.z + Math.cos(a) * r * 0.85));
      }
      kok(F, L, { ...AGAC, w: 0.34, n: 34, d: 0.4, uz: 0.42, isi: 0.5, yap: C.L.c });
    }
    await wait(0.44);
    sfx(C.snd);
    isin(F, ust(D, 6), ground, { c0: '#4a9a2a', c1: '#c8f06a', c2: '#ffffff', w: 0.55, d: 0.6, sar: 3, add: 0.6 });
    halka(F, ground, { ...C.rk, R: 3.2, d: 0.7, duvar: 1.1, add: 0.4 });
    C.patla(2.4, { sars: 0.52, iz: 'cicekler' });
    los(0, 0.8);
  },
  cicek_firtinasi: C => yaprakHortumu(C, ['cicek', 'petal'], ['#ff9fc4', '#ffd0e0', '#fff0b8'], { c0: '#e0608a', c1: '#ffb8d0', c2: '#ffffff' }, 'cicekler', 1.3),
  bin_yaprak: C => yaprakHortumu(C, ['leaf', 'mese'], C.L.c, C.rk, 'yapraklar', 1.45),
  bahar_esintisi: C => yaprakHortumu(C, ['petal', 'leaf'], ['#ffd0e0', '#d2ff8a', '#ffffff'], { c0: '#8ac85a', c1: '#e8ffb8', c2: '#ffffff' }, 'cicekler', 1),
  async yedi_bahar(C) {
    // mevsimin yedi rengi halka halka açılır
    C.oynat('halka');
    const { F, ground, D } = C,
      K = ['#ff8fb4', '#ffb86a', '#fff08a', '#a8f07a', '#7ae0c8', '#8ab8ff', '#d8a0ff'];
    los(0.32, 0.3);
    C.muhur(1.5, 1.3);
    await wait(0.28);
    C.d.anim.play('girdap');
    muhur(F, ground, 'cicekler', { c: '#ffc0d8', ck: '#ffffff', R: 2.5, d: 1.3, ac: 0.6, don: 1.5, add: 0.4 });
    for (let i = 0; i < 7; i++) {
      sfx(i % 3 ? 'boncuk' : C.snd, { r: 1 + i * 0.08 });
      halka(F, ground, { c0: K[i], c1: K[i], c2: '#ffffff', R: 1.2 + i * 0.28, d: 0.75, duvar: 0.7 + i * 0.22, add: 0.3 });
      F.emit({
        kind: i % 2 ? 'petal' : 'cicek',
        n: 8,
        p: ground,
        r: 0.7,
        sp: [0.6, 2],
        v: [0, 3 + i * 0.3, 0],
        c: K[i],
        ck: '#fff8d0',
        s: [0.18, 0.4],
        life: [0.8, 1.4],
        g: 2.4,
        orb: 5,
        spin: [-5, 5],
        add: 0,
      });
      await wait(0.085);
    }
    hortum(F, ground, { c0: '#ff7aa8', c1: '#ffe08a', c2: '#ffffff', R: 1.2, h: 1.4 + C.boy * 1.3, d: 0.7, add: 0.25, sar: 5 });
    await wait(0.18);
    isikVer(D, '#ffd0e0', 2, 7, 0.8);
    C.patla(2.3, { sars: 0.42, iz: 0 });
    los(0, 0.7);
  },
  async gunes_ozu(C) {
    // önce gün ışığı yapraklara dolar, sonra tek ışın olur
    C.oynat('isin');
    const { F } = C,
      p = C.agiz();
    C.muhur(1.4, 1, { ad: 'isik', c: '#ffe06a' });
    isin(F, ust(C.A, 5), C.A, { c0: '#d8a020', c1: '#ffe88a', c2: '#ffffff', w: 0.4, d: 0.6, sar: 2, a: 0.7 });
    charge(F, p, 'isik', 0.5, 1.8);
    charge(F, p, 'yaprak', 0.5, 1.4);
    const g = top(F, p, { c0: '#6ab42a', c1: '#ffe86a', c2: '#ffffff', R: 0.05 });
    await tween(0.55, k => {
      g.position.copy(C.agiz());
      g.scale.setScalar(0.05 + 0.36 * k);
    });
    g.sil();
    sfx(C.snd);
    sfx('s_isik');
    isikVer(C.D, '#e8ff9a', 2.2, 7, 0.9);
    isin(F, C.agiz(), C.D, {
      c0: '#5aa824',
      c1: '#ffe86a',
      c2: '#ffffff',
      w: 0.38,
      d: 0.7,
      sar: 4,
      uc: () => F.emit({ kind: 'leaf', p: C.D, r: 0.3, sp: [1.5, 4], c: C.L.c, s: [0.16, 0.34], life: 0.6, drag: 2, spin: 6, add: 0 }),
    });
    await wait(0.24);
    C.patla(1.9, { ses: 0, sars: 0.38, iz: 'cicekler' });
  },
  async bahar(C) {
    const { F, a, alt } = C,
      h = a.height * a.scale.y;
    C.muhur(1.3, 0.9);
    muhur(F, alt, 'cicekler', { c: '#ffb8d0', ck: '#fff8d0', R: 1.7, d: 1, ac: 0.45, add: 0.2 });
    halka(F, alt, { c0: '#4aa84a', c1: '#d2ff8a', c2: '#ffffff', R: 1.8, d: 0.7, duvar: h * 0.6, add: 0.4 });
    F.stream(0.6, 40, () => ({
      kind: ['cicek', 'petal', 'leaf'][(R() * 3) | 0],
      p: alt,
      r: a.radius + 0.5,
      flat: 1,
      v: [0, 1.5, 0],
      orb: 2.5,
      c: ['#ffb8d0', '#fff0b8', '#a8e87a'],
      s: [0.14, 0.3],
      life: [0.7, 1.2],
      spin: [-3, 3],
      add: 0,
    }));
    await wait(0.5);
  },
  async kok_kalkani(C) {
    const { F, a, alt } = C,
      r = a.radius * a.scale.x + 0.45,
      h = a.height * a.scale.y;
    C.muhur(1.2, 0.8);
    muhur(F, alt, 'kokler', { c: '#4a6a34', ck: '#c9ee7a', R: r * 1.8, d: 0.8, ac: 0.25 });
    for (let i = 0; i < 6; i++) {
      const b = i * 1.047,
        q = (k, y) => V(alt.x + Math.sin(b + y * 0.5) * k, alt.y + y, alt.z + Math.cos(b + y * 0.5) * k);
      kok(F, [q(r, -0.2), q(r * 1.12, h * 0.5), q(r * 0.75, h * 1.02), q(0.06, h * 1.25)], { ...AGAC, w: 0.085, d: 0.35, uz: 0.28, yap: i % 2 ? C.L.c : null });
    }
    await wait(0.3);
    kubbe(F, C.A, { c: '#8ae05a', k: '#f8ffd8', R: Math.max(r, h * 0.62) * 1.12, d: 0.6 });
    await wait(0.25);
  },
  // ================= taş =================
  async kum_savur(C) {
    await solu(
      C,
      0.3,
      70,
      () =>
        R() < 0.45
          ? { kind: 'kum', c: ['#f0d8a8', '#e0c088'], s: 0.2, s1: 0.85, add: 0, a: 0.85 }
          : { kind: 'duman', c: ['#e8cfa0', '#d8b880'], ck: '#fff4d8', s: 0.15, s1: 0.7, add: 0, a: 0.6 },
      { ses: 'atil', topla: 0.2, isik: 0.3 },
    );
    C.patla(0.75);
  },
  async kaya_firlat(C) {
    C.oynat('at');
    const { F, alt } = C,
      m = kaya(F, ust(alt, -0.3), 0.36),
      a = C.agiz().add(V(0, 0.5, 0));
    cakil(F, alt, 5, 2);
    await tween(0.25, k => m.position.lerpVectors(alt, a, k));
    sfx('at');
    await C.ucur(a, C.D, { ag: m, don: 8, yay: 0.8, w: 0.26, c: '#d8b48c', ck: '#fff4e0', add: 0.15, d: 0.34, f: q => toz(F, q, 1, 0.5) });
    C.patla(1.15, { sars: 0.24 });
  },
  async cakil_seli(C) {
    await yelpaze(
      C,
      10,
      0.035,
      () => ({ yay: 0.25 + R() * 0.5, yan: rnd(-0.8, 0.8), w: 0.11, c: '#d8b48c', add: 0.1, d: 0.27, ag: kaya(C.F, C.agiz(), rnd(0.08, 0.17)), don: 14 }),
      {
        b: 1.15,
        vur: q => {
          cakil(C.F, q, 3, 1.4);
          toz(C.F, q, 1, 0.6);
        },
      },
    );
  },
  async sarsinti(C) {
    C.oynat('yer');
    C.muhur(1.1, 0.6);
    await wait(0.3);
    const { F, ground, alt } = C;
    for (let i = 0; i < 3; i++) {
      yerSesi();
      G.shake = 0.24 + i * 0.07;
      halka(F, i ? ground : alt, { c0: '#8a6a50', c1: '#e0c09a', c2: '#fff4dc', R: 2.2 + i * 0.7, d: 0.5, duvar: 0.45 + i * 0.15, add: 0.05 });
      if (i === 1) muhur(F, ground, 'catlak', { c: '#2a1d16', ck: '#6a4a34', R: 2.3, d: 1.2, ac: 0.18 });
      cakil(F, ground, 9, 3 + i);
      toz(F, ground, 3, 1 + i * 0.2);
      await wait(0.13);
    }
    C.patla(1.4, { iz: 0, sars: 0.42 });
  },
  async peri_bacasi(C) {
    C.oynat('yer');
    C.muhur(1.2, 0.8);
    await wait(0.3);
    yerSesi();
    const { F, ground, D } = C;
    muhur(F, ground, 'catlak', { c: '#2a1d16', ck: '#8a6a50', R: 1.9, d: 1.2, ac: 0.3 });
    F.stream(0.3, 30, () => ({ kind: 'chip', p: ground, r: 0.9, flat: 1, v: [0, 2 + R() * 2, 0], c: C.L.c, s: [0.08, 0.2], life: 0.7, g: 9, add: 0, spin: 8 }));
    await wait(0.32);
    // ortada büyük öbek, iki yanında küçükleri
    const L = [
      [0, 0, 0.72 + C.boy * 0.2],
      [-1.45, 0.35, 0.5],
      [1.4, 0.3, 0.56],
    ];
    for (const [i, [x, z, s]] of L.entries()) {
      const q = C.yerdeki(V(ground.x + x, 0, ground.z + z)),
        M = [
          nesne(F, 'peri', q, { tur: 0, c0: '#b58a62', c1: '#f6deba', c2: '#ffffff', R: s }),
          nesne(F, 'peritas', q, { tur: 0, c0: '#4a372e', c1: '#7a6152', c2: '#ffcf8a', R: s }),
        ],
        her = f => M.forEach(f);
      her(m => {
        m.rotation.y = i * 1.9 + 0.3;
        m.position.y = q.y - 2.7 * s;
      });
      wait(i * 0.05)
        .then(() => tween(0.2, k => her(m => (m.position.y = q.y - 2.7 * s * (1 - k))), E.out))
        .then(() => wait(0.5))
        .then(() =>
          tween(
            0.4,
            k =>
              her(m => {
                m.material.uniforms.er.value = k;
                m.position.y = q.y - k * 0.7;
              }),
            E.lin,
          ),
        )
        .then(() => her(m => F.kill(m)));
      wait(i * 0.05).then(() => toz(F, q, 3, s * 1.5));
    }
    await wait(0.13);
    cakil(F, D, 12, 4);
    C.patla(1.9, { iz: 0, sars: 0.46 });
  },
  async dag_yumrugu(C) {
    C.oynat('yer');
    const { F, ground, D } = C;
    los(0.4, 0.3);
    C.muhur(1.6, 1.2);
    muhur(F, ground, 'tas', { c: '#ffbf74', ck: '#fff4dc', R: 2.2, d: 0.9, ac: 0.4 });
    await wait(0.42);
    yerSesi();
    muhur(F, ground, 'catlak2', { c: '#241810', ck: '#ffb060', R: 2.6, d: 1.5, ac: 0.25 });
    const s = 1.15 + C.boy * 0.28,
      m = nesne(F, 'yumruk', ust(ground, -2.4), { tur: 0, c0: '#5c4636', c1: '#c89c72', c2: '#ffa040', isi: 0.9, R: s });
    m.rotation.y = C.s ? 0.4 : -0.4;
    F.stream(0.24, 60, () => ({
      kind: 'chip',
      p: ground,
      r: 1.1,
      flat: 1,
      sp: [0.5, 2],
      v: [0, 4, 0],
      c: C.L.c,
      s: [0.1, 0.3],
      life: 1,
      g: 10,
      add: 0,
      spin: 8,
      sek: 0.3,
    }));
    await wait(0.12);
    await tween(0.16, k => (m.position.y = ground.y - 2.4 + k * (2.4 + s * 0.75)), E.out);
    halka(F, ground, { ...KAYA, R: 3.4, d: 0.65, duvar: 1.1, add: 0.1 });
    halka(F, D, { ...KAYA, R: 2, d: 0.4, add: 0.4 });
    sfx(C.snd);
    C.patla(2.5, { iz: 0, sars: 0.65 });
    los(0, 0.8);
    wait(0.5)
      .then(() =>
        tween(
          0.45,
          k => {
            m.material.uniforms.er.value = k;
            m.position.y -= 0.02;
          },
          E.lin,
        ),
      )
      .then(() => F.kill(m));
  },
  async heyelan(C) {
    // hedefin ardındaki yamaçtan yuvarlanan kayalar
    C.oynat('yer');
    C.muhur(1.2, 0.8);
    const { F, dir, ground, side } = C;
    await wait(0.3);
    yerSesi();
    const n = 9;
    await Promise.all(
      Array.from({ length: n }, async (_, i) => {
        await wait(i * 0.055);
        const x = (i % 3) - 1 + rnd(-0.3, 0.3),
          son = i === n - 1,
          r = son ? 0.62 : rnd(0.24, 0.46),
          a = ground
            .clone()
            .addScaledVector(dir, 3.6)
            .addScaledVector(side, x * 1.3)
            .add(V(0, 3.4, 0)),
          b = C.yerdeki(
            ground
              .clone()
              .addScaledVector(dir, son ? 0.1 : -0.4 - R())
              .addScaledVector(side, son ? 0 : x),
          ).add(V(0, r * 0.7, 0)),
          m = kaya(F, a, r);
        let j = 0;
        await C.ucur(a, b, {
          kuyruk: 0,
          yay: 0,
          d: 0.46,
          ag: m,
          don: -7,
          kal: 1,
          f: (q, k) => {
            q.y = m.position.y = b.y + (a.y - b.y) * (1 - k) ** 1.5 + Math.abs(Math.sin(k * 9.4)) * 0.45 * (1 - k);
            if (k * 6 > j) {
              j++;
              toz(F, q, 1, 0.8);
            }
          },
        });
        cakil(F, b, 4, 2);
        G.shake = Math.max(G.shake, 0.18);
        wait(0.3)
          .then(() => tween(0.35, k => (m.material.uniforms.er.value = k), E.lin))
          .then(() => F.kill(m));
      }),
    );
    C.patla(2, { sars: 0.5, iz: 'krater' });
    toz(F, ground, 8, 1.7);
  },
  async kristal(C) {
    // yer boyunca sırayla fışkıran kristaller
    C.oynat('isin');
    C.topla(0.3);
    await wait(0.38);
    const { F, ground } = C,
      K = { tur: 1, c0: '#b0603a', c1: '#ffc88a', c2: '#ffffff' };
    await yerdenGit(C, 0.34, (q, k) => {
      sfx('boncuk', { r: 0.8 + k * 0.6, g: 0.6 });
      sivri(F, q, { ...K, n: 3, R: 0.2, h: 0.35 + k * 0.5, d: 0.25, a: 0.95 });
      F.emit({ kind: 'yildiz8', p: ust(q, 0.4), c: '#ffe0b0', s: 0.2, s1: 0.7, life: 0.25 });
    });
    sivri(F, ground, {
      ...K,
      n: 7,
      R: 0.65,
      h: 0.9 + C.boy * 0.35,
      d: 0.3,
      kir: (q, h) =>
        F.emit({
          kind: 'kristal',
          n: 3,
          p: q,
          r: 0.1,
          sp: [1, 3],
          v: [0, 1, 0],
          c: ['#ffc88a', '#fff0d8'],
          s: [0.12, 0.26 * h + 0.1],
          life: 0.8,
          g: 8,
          spin: [-8, 8],
          add: 0.3,
        }),
    });
    C.patla(1.05, { iz: 0 });
  },
  async tas_tilsimi(C) {
    // havada dört taş mühür dizilir, aralarından ışın geçer
    C.oynat('isin');
    C.muhur(1.1, 0.8);
    C.topla(0.4, 1.5);
    const { F, D } = C,
      a = C.agiz();
    for (let i = 1; i < 4; i++) {
      const q = a.clone().lerp(D, i * 0.23);
      wait(i * 0.09).then(() => {
        sfx('boncuk', { r: 0.7 + i * 0.15 });
        muhur(F, q, i % 2 ? 'tas' : 'semse', { c: '#ffbf74', ck: '#fff8e8', R: 0.42 + i * 0.13, d: 0.7, ac: 0.18, don: i % 2 ? 3 : -3, dik: a });
      });
    }
    await wait(0.46);
    sfx(C.snd);
    isikVer(D, '#ffbf74', 1.8, 6, 0.7);
    isin(F, a, D, { c0: '#9a5a24', c1: '#ffbf74', c2: '#fff8e8', w: 0.3, d: 0.6, sar: 3, add: 0.5 });
    await wait(0.2);
    C.patla(1.55, { ses: 0 });
  },
  async kum_girdabi(C) {
    C.oynat('halka');
    C.muhur(1, 0.7);
    await wait(0.26);
    const { F, ground } = C;
    C.d.anim.play('girdap');
    sfx('yel');
    muhur(F, ground, 'sarmal', { c: '#c89c60', ck: '#fff0d0', R: 1.9, d: 0.8, ac: 0.2, don: 9, add: 0 });
    hortum(F, ground, { c0: '#8a6238', c1: '#e8c488', c2: '#fff6de', R: 1.15, h: 1.2 + C.boy * 1.2, d: 0.95, add: 0, sar: 2 });
    F.stream(0.75, 70, () => C.girdapta('kum', 'chip', { add: 0, s: [0.2, 0.55] }));
    await wait(0.6);
    C.patla(1.35);
  },
  async yer_kalbi(C) {
    // hedefin altından kor damarlı dev kaya kalkar, yükselir, geri çakılır
    C.oynat('gok');
    const { F, D, ground } = C;
    los(0.5, 0.35);
    C.muhur(1.6, 1.4);
    muhur(F, ground, 'lav', { c: '#ff8a2a', ck: '#fff4c0', R: 2.2, d: 1.2, ac: 0.4, add: 0.7 });
    await wait(0.3);
    yerSesi();
    const m = kaya(F, ust(ground, -0.8), 0.95, { c0: '#3c2a22', c1: '#a87a54', c2: '#ff9a30', isi: 2 }),
      t = ust(D, 2.6);
    F.stream(0.5, 46, () => ({
      kind: R() < 0.6 ? 'chip' : 'kivil',
      p: ground,
      r: 1.2,
      flat: 1,
      v: [0, 4 + R() * 2, 0],
      c: ['#d2ab82', '#a57f5c', '#ffb060'],
      s: [0.08, 0.26],
      life: 0.8,
      add: 0,
      spin: 6,
      uz: 0.02,
    }));
    await tween(0.44, k => {
      m.position.lerpVectors(ust(ground, -0.8), t, k);
      m.rotation.y += 0.05;
    });
    isikVer(t, '#ff9a40', 2, 7, 0.6);
    for (let i = 0; i < 2; i++) {
      sfx('kalp');
      F.emit({ kind: 'ring', p: t, c: '#ffb060', s: 1.4, s1: 3.2, life: 0.3 });
      await tween(0.13, k => m.scale.setScalar(0.95 + Math.sin(k * 3.14) * 0.22));
    }
    await tween(0.16, k => (m.position.y = t.y + (ground.y + 0.4 - t.y) * k * k), E.lin);
    F.kill(m);
    sivri(F, ground, { tur: 0, n: 10, R: 1.4, h: 1.5, w: 1.7, ...KAYA, isi: 0.8, d: 0.5, yat: 0.7 });
    halka(F, ground, { c0: '#c0501a', c1: '#ffb060', c2: '#fff8dc', R: 3.6, d: 0.7, duvar: 1.2, add: 0.4 });
    sfx(C.snd);
    burst(F, D, 'koz', 0.8);
    C.patla(2.5, { sars: 0.65, iz: 'krater' });
    los(0, 0.8);
  },
  async kaya_yagmuru(C) {
    C.oynat('gok');
    C.muhur(1.2, 0.9);
    C.gokMuhur(ust(C.D, 3.4), 1.7, 0.9, { duz: 1, dik: null });
    C.topla(0.35);
    await wait(0.42);
    await C.dusur(6, 0.085, { ag: son => kaya(C.F, C.D, son ? 0.72 : rnd(0.26, 0.42)), don: 7, f: q => toz(C.F, q, 1, 0.5), b: 1.7 });
  },
  async kis_uykusu(C) {
    const { F, a, alt } = C;
    C.muhur(1.2, 0.9);
    for (let i = 0; i < 7; i++) {
      const b = i * 0.9,
        r = a.radius * a.scale.x + 0.4,
        q = C.yerdeki(V(alt.x + Math.sin(b) * r, 0, alt.z + Math.cos(b) * r)),
        m = kaya(F, q, rnd(0.13, 0.22));
      tween(0.35, k => (m.position.y = q.y - 0.3 + k * 0.38), E.out)
        .then(() => wait(0.6))
        .then(() => tween(0.3, k => (m.position.y = q.y + 0.08 - k * 0.4), E.in))
        .then(() => F.kill(m));
    }
    F.stream(0.7, 8, () => ({
      kind: 'uyku',
      p: ust(C.A, 0.4),
      r: 0.25,
      v: [0.3, 0.9, 0],
      c: ['#fff0d0', '#ffe0a8'],
      s: 0.2,
      s1: 0.5,
      life: 1.2,
      rot: rnd(-0.2, 0.2),
      add: 0.2,
    }));
    F.stream(0.6, 26, () => ({ kind: 'dot', p: C.A, r: a.radius + 0.3, v: [0, 0.8, 0], c: ['#ffe0a8', '#d8f0a0'], s: [0.06, 0.12], life: 0.9, orb: 1.5 }));
    await wait(0.55);
  },
  async tas_kabuk(C) {
    // çevresinde dönen taş levhalar kapanır
    const { F, a, A } = C,
      r = a.radius * a.scale.x + 0.55,
      h = a.height * a.scale.y,
      L = Array.from({ length: 9 }, () => kaya(F, C.alt, rnd(0.17, 0.27)));
    C.muhur(1.2, 0.7);
    sfx('gurle', { g: 0.5 });
    tween(
      0.85,
      k => {
        const e = Math.min(1, k * 3);
        L.forEach((m, i) => {
          const b = i * 0.698 + k * 5,
            q = r * (1.9 - 0.9 * e);
          m.position.set(A.x + Math.sin(b) * q, C.alt.y + (0.15 + ((i * 0.37) % 1) * h) * e, A.z + Math.cos(b) * q);
          m.material.uniforms.er.value = Math.max(0, k - 0.7) * 3.2;
        });
      },
      E.lin,
    ).then(() => L.forEach(m => F.kill(m)));
    await wait(0.3);
    kubbe(F, A, { c: '#ffbf74', k: '#fff6e4', R: Math.max(r, h * 0.6) * 1.15, d: 0.65 });
    toz(F, C.alt, 4);
    await wait(0.22);
  },
  // ================= yel =================
  async esinti(C) {
    await solu(
      C,
      0.3,
      44,
      () =>
        R() < 0.6
          ? { kind: 'kivil', c: ['#ffffff', '#c8fff4'], s: [0.05, 0.09], uz: 0.16, a: 0.7 }
          : { kind: 'swirl', c: C.L.c, s: 0.2, s1: 0.7, spin: 9, add: 0.6, a: 0.7 },
      { ses: 'yel', topla: 0.2 },
    );
    C.patla(0.75);
  },
  async hortum(C) {
    await yelHortumu(C, 1, 1.1);
  },
  async tuy_firtinasi(C) {
    await yelHortumu(C, 1.05, 1.25, () => C.girdapta('feather', 'feather', { kind: 'feather', add: 0, s: [0.22, 0.44], c: ['#ffffff', '#d8fff6', '#b8e8e0'] }));
  },
  async dalis(C) {
    // göğe yükselir, tepeden süzülüp vurur
    const { F, a, D } = C,
      y0 = a.position.y;
    a.anim.play('happy');
    sfx('yel');
    F.emit({ kind: 'duman', n: 6, p: C.alt, r: 0.3, sp: [0.8, 1.8], c: '#e0f6f0', ck: '#ffffff', s: 0.4, s1: 1.2, life: 0.6, a: 0.6, add: 0.1, flat: 1 });
    await tween(0.28, k => (a.position.y = y0 + k * 2.4), E.out);
    C.kapan = () => (a.position.y = Math.min(a.position.y, y0 + 3));
    const st = a.position.clone();
    await C.atil(
      'gaga',
      () => {
        F.emit({
          kind: 'feather',
          n: 9,
          p: D,
          r: 0.3,
          sp: [1, 3],
          c: ['#ffffff', '#d8fff6'],
          s: [0.2, 0.36],
          life: [0.7, 1.2],
          g: 0.8,
          drag: 2,
          spin: [-4, 4],
          add: 0,
          tb: 4,
        });
        halka(F, C.ground, { ...C.rk, R: 2, d: 0.4, duvar: 0.6 });
        C.patla(1.05);
      },
      { yay: 0, d: 0.19 },
    );
    void st;
    setTimeout(() => tween(0.3, k => (a.position.y = a.position.y + (y0 - a.position.y) * k)), 520 / G.speed);
  },
  async yel_bicagi(C) {
    // havayı yaran üç hilal
    C.oynat('at');
    const { F, D, dir, kam } = C;
    await wait(0.22);
    await Promise.all(
      [0, 1, 2].map(async i => {
        await wait(i * 0.09);
        sfx('kes');
        const a = C.agiz(),
          m = hilal(F, a, { c0: '#4fc8b8', c1: '#c8fff4', c2: '#ffffff' });
        await C.ucur(a, D, {
          ag: m,
          kuyruk: i === 1 ? undefined : 0,
          w: 0.3,
          yay: 0.1,
          yan: (i - 1) * 0.55,
          d: 0.24,
          f: (q, k) => {
            m.lookAt(kam);
            m.rotateZ((C.s ? 1 : -1) * (1.57 + (i - 1) * 0.7));
            m.scale.setScalar(0.45 + k * 0.5);
            F.emit({ kind: 'kivil', p: q, r: 0.4, v: [dir.x * 4, 0, dir.z * 4], c: '#ffffff', s: 0.06, life: 0.25, uz: 0.14 });
          },
        });
        C.iz('dal', { R: 1.1 });
        if (i < 2) burst(F, D, 'yel', 0.4);
      }),
    );
    C.patla(1.2);
  },
  async goc_kanadi(C) {
    // V düzeninde göç eden kuşlar hedefin içinden geçer
    C.oynat('kes');
    C.muhur(1, 0.7);
    const { F, dir, side, D } = C;
    await wait(0.24);
    sfx('yel');
    const n = 9,
      a0 = C.A.clone()
        .addScaledVector(dir, -2.6)
        .add(V(0, 1.2, 0)),
      b0 = D.clone()
        .addScaledVector(dir, 3.4)
        .add(V(0, 0.9, 0));
    for (let i = 0; i < n; i++) {
      const j = i - 4,
        of = side
          .clone()
          .multiplyScalar(j * 0.34)
          .addScaledVector(dir, -Math.abs(j) * 0.32),
        m = muhur(F, a0, 'kus', { c: '#bff4ea', ck: '#ffffff', R: 0.44, d: 0.5, ac: 0.05, dik: C.kam, rot: 0, add: 0.35, kap: 0.12 }),
        k0 = kuyruk(F, { w: 0.1, c: '#9ff0e2', n: 12 });
      tween(
        0.62,
        k => {
          m.position.lerpVectors(a0, b0, k).add(of);
          m.position.y -= Math.sin(k * 3.14) * 1.1;
          m.scale.set(0.44, 0.44 * (0.55 + 0.45 * Math.abs(Math.sin(k * 16 + i))), 1);
          k0.ekle(m.position);
        },
        E.lin,
      ).then(() => k0.bit());
    }
    await wait(0.36);
    for (let i = 0; i < 3; i++) {
      C.iz('kanat', { R: 1 });
      burst(F, D, 'yel', 0.4);
      sfx('kes');
      await wait(0.06);
    }
    C.patla(1.35);
  },
  async sahin_dalisi(C) {
    const { F, a, D, dir } = C,
      y0 = a.position.y;
    los(0.25, 0.3);
    C.muhur(1.2, 0.5);
    a.anim.play('happy');
    sfx('yel');
    halka(F, C.alt, { ...C.rk, R: 1.8, d: 0.4, duvar: 0.8 });
    await tween(0.34, k => (a.position.y = y0 + k * 3.6), E.out);
    F.emit({ kind: 'yildiz8', p: C.B.mid(C.s), c: '#e0fff8', s: 0.4, s1: 2, life: 0.25 });
    sfx('kritik', { g: 0.5 });
    await wait(0.12);
    const r = 0.5 + a.radius,
      m = koy(
        F,
        new THREE.ConeGeometry(1, 2.8, 26, 8, true).rotateX(Math.PI / 2),
        akis({ ...C.rk, add: 0.6, ns: [2, 0.6, 5, 1.2], ky: [0.4, -2.4, 0.8, -3.4], ke: [0, 0, 0.35, 0.02], dis: 0.1 }),
        C.A,
      );
    await C.atil(
      'gaga',
      () => {
        F.kill(m);
        isin(F, C.A.clone().add(V(0, 3, 0)), D, { ...C.rk, w: 0.26, d: 0.3, sar: 2 });
        halka(F, C.ground, { ...C.rk, R: 3, d: 0.6, duvar: 1.3 });
        C.iz('kanat', { R: 1.5 });
        F.emit({
          kind: 'feather',
          n: 14,
          p: D,
          r: 0.4,
          sp: [1.4, 4],
          v: [0, 1, 0],
          c: ['#ffffff', '#d8fff6', '#e8d8b8'],
          s: [0.2, 0.44],
          life: [0.9, 1.6],
          g: 0.8,
          drag: 2,
          spin: [-4, 4],
          add: 0,
          tb: 4,
        });
        C.patla(1.9, { sars: 0.42 });
        los(0, 0.6);
      },
      {
        yay: 0,
        d: 0.17,
        f: () => {
          m.position.copy(C.B.mid(C.s)).addScaledVector(dir, 0.2);
          m.lookAt(D);
          m.scale.setScalar(r);
        },
      },
    );
    setTimeout(() => tween(0.3, k => (a.position.y = a.position.y + (y0 - a.position.y) * k)), 520 / G.speed);
  },
  async bin_kanat(C) {
    const { F, D, kam, ground } = C;
    los(0.4, 0.3);
    C.muhur(1.6, 1.2);
    aura(F, C.a.position, C.a.height, 'yel', 1, 0.4);
    await wait(0.34);
    await C.atil('kes', async () => {
      F.stream(0.7, 60, () => ({
        kind: 'feather',
        p: D,
        r: 1.6,
        orb: 8,
        v: [0, rnd(-0.6, 1.2), 0],
        c: ['#ffffff', '#d8fff6', '#b2f5ea'],
        s: [0.2, 0.45],
        life: [0.4, 0.8],
        spin: 6,
        add: 0.1,
      }));
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4;
        kesik(F, D.clone().add(V(Math.sin(a) * 0.35, Math.cos(a) * 0.3, 0)), kam, { ...C.rk, R: 1 + (i % 3) * 0.3 + C.boy * 0.2, rot: a, ters: i % 2, d: 0.26 });
        if (i % 2 === 0) sfx('kes');
        if (i % 3 === 0) burst(F, D, 'yel', 0.35);
        await wait(0.055);
      }
      hortum(F, ground, { ...C.rk, R: 1.4, h: 1.6 + C.boy * 1.3, d: 0.6, add: 0.5, sar: 4 });
      halka(F, ground, { ...C.rk, R: 3.2, d: 0.6, duvar: 1.2 });
      C.patla(2.3, { sars: 0.45 });
      los(0, 0.7);
    });
  },
  async poyraz_nefesi(C) {
    C.muhur(1.1, 0.9);
    const { F, D } = C,
      s = solu(
        C,
        0.55,
        95,
        () => {
          const q = R();
          return q < 0.5
            ? { kind: 'kivil', c: ['#ffffff', '#c8fff4'], s: [0.05, 0.1], uz: 0.18, a: 0.75 }
            : q < 0.75
              ? { kind: 'duman', c: '#d4f6ee', ck: '#ffffff', s: 0.2, s1: 1.1, add: 0.2, a: 0.45 }
              : q < 0.9
                ? { kind: 'swirl', c: C.L.c, s: 0.25, s1: 1, spin: 10, a: 0.7 }
                : { kind: 'flake', c: '#ffffff', s: [0.1, 0.2], spin: 4 };
        },
        { ses: 'yel', ac: 0.4 },
      );
    await wait(0.46);
    isin(F, C.agiz(), D, { ...C.rk, w: 0.32, d: 0.55, sar: 4, add: 0.5, a: 0.55 });
    await s;
    halka(F, D, { ...C.rk, R: 2.2, d: 0.45, yuz: C.A });
    C.patla(1.45);
  },
  async lodos(C) {
    // sıcak rüzgâr duvarı
    C.oynat('dalga');
    const { F, a, d, dir } = C,
      rk = { c0: '#d88a4a', c1: '#ffe0b0', c2: '#ffffff' };
    C.muhur(1.2, 0.8);
    C.topla(0.32);
    await wait(0.38);
    sfx('yel');
    sfx('gurle');
    for (let i = 0; i < 3; i++) {
      dalga(
        F,
        a.position.clone().addScaledVector(dir, 0.2),
        d.position.clone().addScaledVector(dir, 2.4),
        { ...(i === 1 ? rk : C.rk), en: 1 + i * 0.1, boy: 0.9 + i * 0.28, d: 0.72, add: 0.6 },
        i
          ? null
          : (c, k, h) => {
              C.kopur(c, k, h);
              F.emit({
                kind: 'leaf',
                p: c,
                r: 1.6,
                v: [dir.x * 5, 1, dir.z * 5],
                c: ['#e0a050', '#c8703a', '#d8c060'],
                s: [0.16, 0.3],
                life: 0.7,
                spin: 8,
                add: 0,
                tb: 6,
              });
            },
      );
      await wait(0.1);
    }
    await wait(0.24);
    C.patla(1.9, { sars: 0.36 });
  },
  async kasirga(C) {
    // üç hortum yürüyüp hedefte birleşir
    C.oynat('dalga');
    const { F, a, ground, side, dir } = C;
    los(0.42, 0.3);
    C.muhur(1.6, 1.3);
    C.topla(0.36);
    await wait(0.36);
    sfx('yel');
    sfx('gurle');
    const P = [-1, 0, 1].map(i => {
      const s = a.position
          .clone()
          .addScaledVector(dir, 0.6)
          .addScaledVector(side, i * 1.9),
        q = s.clone();
      hortum(F, q, { ...C.rk, R: 0.8 + (i ? 0 : 0.25), h: 2.1 + (i ? 0 : 0.6), d: 1.15, add: 0.45, sar: 3 });
      tween(
        0.72,
        k => {
          q.lerpVectors(s, ground, k);
          q.addScaledVector(side, Math.sin(k * 9 + i * 2) * 0.3 * (1 - k));
          q.y = C.yerdeki(q).y;
          F.emit({
            kind: R() < 0.5 ? 'leaf' : 'duman',
            p: q,
            r: 0.5,
            orb: 9,
            v: [0, 2, 0],
            c: ['#c8d8b0', '#e8fff8'],
            ck: '#ffffff',
            s: [0.2, 0.4],
            life: 0.5,
            add: 0.1,
            a: 0.7,
          });
        },
        E.lin,
      );
      return q;
    });
    await wait(0.66);
    C.d.anim.play('girdap');
    hortum(F, ground, { ...C.rk, R: 1.9, h: 2.4 + C.boy * 1.4, d: 0.85, add: 0.4, sar: 5 });
    halka(F, ground, { ...C.rk, R: 3.6, d: 0.7, duvar: 1 });
    G.shake = 0.4;
    await wait(0.22);
    C.patla(2.4, { sars: 0.55 });
    los(0, 0.8);
    void P;
  },
  async yel_dansi(C) {
    const { F, a, alt } = C,
      h = a.height * a.scale.y;
    C.muhur(1.2, 0.8);
    sfx('yel');
    hortum(F, alt, { ...C.rk, R: a.radius + 0.55, h: h * 1.3, d: 0.8, add: 0.6, sar: 3 });
    F.stream(0.6, 40, () => ({
      kind: R() < 0.5 ? 'feather' : 'swirl',
      p: V(alt.x, alt.y + R() * h, alt.z),
      r: a.radius + 0.6,
      orb: 8,
      v: [0, 0.8, 0],
      c: C.L.c,
      s: [0.18, 0.36],
      life: 0.6,
      spin: 5,
      add: 0.3,
    }));
    await wait(0.5);
  },
  async meltem(C) {
    const { F, a, alt } = C,
      h = a.height * a.scale.y;
    C.muhur(1.2, 0.8);
    halka(F, alt, { c0: '#5ac8b0', c1: '#d8fff0', c2: '#ffffff', R: 1.9, d: 0.8, duvar: h * 0.7 });
    F.stream(0.7, 34, () => ({
      kind: ['petal', 'swirl', 'heart'][(R() * 3) | 0],
      p: V(alt.x, alt.y + R() * h, alt.z),
      r: a.radius + 0.5,
      orb: 3,
      v: [0, 0.8, 0],
      c: ['#d8fff6', '#a8f0d0', '#ffe0ec'],
      s: [0.14, 0.3],
      life: [0.7, 1.1],
      rot: 0,
      add: 0.3,
    }));
    await wait(0.5);
  },
  ...HAMLE2,
};
/** yaprak ya da çiçekten hortum */
async function yaprakHortumu(C, K, c, rk, iz, b) {
  C.oynat('halka');
  if (C.guc > 1) C.muhur(1.1, 0.7);
  await wait(0.26);
  const { F, ground } = C;
  C.d.anim.play('girdap');
  sfx(C.snd);
  sfx('yel', { g: 0.6 });
  muhur(F, ground, iz, { c: c[0], ck: '#fffbe0', R: 1.7, d: 0.8, ac: 0.3, don: 4, add: 0.1 });
  hortum(F, ground, { ...rk, R: 1 + b * 0.1, h: 0.9 + C.boy * 1.2, d: 0.9, add: 0.1, sar: 3, a: 0.5 });
  F.stream(0.72, 80 + C.guc * 14, () => C.girdapta(K[0], K[1], { c, add: 0, s: [0.2, 0.42] }));
  await wait(0.58);
  F.emit({
    kind: K[0],
    n: 12,
    p: C.D,
    r: 0.3,
    sp: [1.5, 4],
    v: [0, 1, 0],
    c,
    ck: '#fffbe0',
    s: [0.2, 0.42],
    life: [0.8, 1.5],
    g: 1.2,
    drag: 2,
    spin: [-6, 6],
    add: 0,
    tb: 4,
  });
  C.patla(b, { iz: 0 });
}
async function yelHortumu(C, b, g, f) {
  C.oynat('halka');
  await wait(0.26);
  const { F, ground } = C;
  C.d.anim.play('girdap');
  sfx('yel');
  muhur(F, ground, 'sarmal', { c: '#b8f4ea', ck: '#ffffff', R: 1.6, d: 0.6, ac: 0.2, don: 11, add: 0.5, a: 0.8 });
  hortum(F, ground, { ...C.rk, R: b, h: 1.1 + C.boy * 1.25, d: 0.9, add: 0.45, sar: 4 });
  F.stream(0.7, 70, f || (() => C.girdapta('swirl', 'feather')));
  F.stream(0.6, 14, () => ({ kind: 'duman', p: ground, r: 0.7, flat: 1, orb: 6, c: '#e0e8d8', ck: '#ffffff', s: 0.4, s1: 1, life: 0.5, add: 0, a: 0.45 }));
  await wait(0.56);
  C.patla(g);
}
