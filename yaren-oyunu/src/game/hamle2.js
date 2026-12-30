// Hareketlerin kendi sahneleri (2): şimşek, buz, gölge, ışık, hayalet
import * as THREE from 'three';
import { wait, tween, E, G } from '../core.js';
import { sfx } from '../audio.js';
import { akis, dalga, geceMal, halka, hayal, hortum, isikVer, isin, kesik, koy, kubbe, kuyruk, los, muhur, nesne, serit, simsek, sivri, top } from '../gfx/efekt.js';
import { aura, burst, charge } from './moveanim.js';
import { balyoz, solu, yelpaze } from './hamle.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  R = Math.random,
  rnd = (a, b) => a + R() * (b - a),
  ust = (p, y) => V(p.x, p.y + y, p.z),
  BUZ = { tur: 1, c0: '#2470c8', c1: '#9adcff', c2: '#f4fcff' },
  GECE = { c0: '#12062e', c1: '#7a42e8', c2: '#f0d0ff' },
  HAY = { c0: '#101c70', c1: '#5a84ff', c2: '#e0eeff' };
/** gökten inen tek yıldırım: ışık, yer izi ve kıvılcımıyla */
function yildirim(C, q, o = {}) {
  const { F, D } = C;
  sfx('s_simsek', { g: o.g ?? 1 });
  simsek(F, V(q.x + rnd(-0.9, 0.9), D.y + 6.5, q.z - 0.4), q, { w: o.w || 0.24, d: o.d || 0.4, dal: o.dal ?? 4 });
  F.emit({ kind: 'glow', p: ust(q, 0.3), c: '#ffe04a', s: 1.6, s1: 3.4, life: 0.22, a: 0.7, fin: 0.03 });
  F.emit({ kind: 'kivil', n: 10, p: q, r: 0.1, sp: [2, 5], v: [0, 2, 0], c: ['#fff6a0', '#ffffff'], s: [0.04, 0.09], life: 0.5, g: 8, uz: 0.07, sek: 0.4 });
  muhur(F, q, 'lif', { c: '#ffe04a', ck: '#ffffff', R: o.R || 1.1, d: 0.5, ac: 0.08, add: 0.9, isi: 0.6 });
  isikVer(q, '#ffe89a', o.isik || 2.2, 9, 0.3);
  G.shake = Math.max(G.shake, o.sars ?? 0.2);
}
/** kaybolup belirme: erir (1) ya da geri gelir (0) */
const eri = (a, k0, k1, d) => (a.u.uDiss ? tween(d, k => (a.u.uDiss.value = k0 + (k1 - k0) * k), E.lin) : wait(d));
/** hareket bitince ya da yarıda kalınca görünürlük geri gelir */
const gorun = C => {
  const o = C.a.u.uDiss?.value ?? 0;
  C.kapan = () => setTimeout(() => C.a.u.uDiss && eri(C.a, C.a.u.uDiss.value, o, 0.2), 60);
  return o;
};
const buzKir = F => (q, h) => {
  F.emit({
    kind: 'kiymik',
    n: 4,
    p: q,
    r: h * 0.25,
    sp: [1, 3],
    v: [0, 1.2, 0],
    c: ['#c8f0ff', '#8ed2ff', '#ffffff'],
    s: [0.1, 0.28],
    life: [0.5, 0.9],
    g: 8,
    spin: [-9, 9],
    add: 0.3,
    sek: 0.3,
  });
};
/** gölge gözler: karanlıkta açılır */
const gozler = (F, p, n, r, c = '#d8a0ff') => {
  for (let i = 0; i < n; i++)
    F.emit({
      kind: 'goz',
      p: V(p.x + rnd(-r, r), p.y + rnd(-0.3, r * 0.8), p.z + rnd(-0.4, 0.3)),
      c,
      ck: '#ffffff',
      s: rnd(0.25, 0.6),
      s1: rnd(0.35, 0.7),
      life: rnd(0.35, 0.6),
      delay: i * 0.05,
      rot: 0,
      fl: 1,
      add: 0.7,
    });
};
const hayaletcik = (F, o) => F.emit({ kind: 'hayaletcik', c: ['#c8dcff', '#ffffff', '#a8c4ff'], ck: '#ffffff', rot: rnd(-0.2, 0.2), add: 0.15, a: 0.85, ...o });
export const HAMLE2 = {
  // ================= şimşek =================
  async cizirti(C) {
    C.oynat('isin');
    C.topla(0.3, 0.9);
    await wait(0.38);
    sfx(C.snd);
    const { F, D } = C;
    for (let i = 0; i < 2; i++) simsek(F, C.agiz(), D.clone().add(V(0, i * 0.2 - 0.1, 0)), { w: 0.09, d: 0.36, dal: 2, kez: 4 });
    F.stream(0.3, 24, () => ({ kind: 'elektrik', p: D, r: 0.35, c: C.L.c, s: [0.5, 1], life: 0.09 }));
    await wait(0.18);
    C.patla(0.75, { ses: 0 });
  },
  async simsek_oku(C) {
    C.oynat('at');
    await wait(0.25);
    sfx('at');
    const { F, D } = C;
    await Promise.all(
      [0, 1, 2].map(async i => {
        await wait(i * 0.08);
        await C.ucur(C.agiz(), D, {
          yay: 0.15,
          yan: (i - 1) * 0.5,
          d: 0.17,
          w: 0.2,
          n: 9,
          f: q => {
            F.emit({ kind: 'bolt', p: q, c: '#ffe04a', ck: '#ffffff', s: 0.75, life: 0.06, rot: C.s ? 1.2 : -1.2, fl: 1 });
            F.emit({ kind: 'elektrik', p: q, c: C.L.c, s: 0.6, life: 0.07 });
          },
        });
        if (i < 2) burst(F, D, 'simsek', 0.35);
      }),
    );
    C.patla(1.05);
  },
  async akim_dalgasi(C) {
    // yerden yürüyen akım
    C.oynat('isin');
    C.muhur(1.1, 0.7);
    C.topla(0.36);
    await wait(0.42);
    const { F, D, ground, alt } = C;
    sfx(C.snd);
    let o = alt.clone();
    for (let i = 1; i <= 5; i++) {
      const q = C.yerdeki(
        alt
          .clone()
          .lerp(ground, i / 5)
          .addScaledVector(C.side, i < 5 ? (i % 2 ? 0.35 : -0.35) : 0),
      );
      simsek(F, ust(o, 0.15), ust(q, 0.15), { w: 0.15, d: 0.3, dal: 2, sap: 0.35 });
      isin(F, q, ust(q, 0.7 + i * 0.18), { ...C.rk, w: 0.16, d: 0.3, sar: 1, add: 0.9 });
      muhur(F, q, 'lif', { c: '#ffd52e', ck: '#ffffff', R: 0.6 + i * 0.1, d: 0.4, ac: 0.08, add: 0.9 });
      o = q;
      await wait(0.055);
    }
    simsek(F, C.agiz(), D, { w: 0.18, d: 0.36 });
    C.patla(1.35, { ses: 0 });
  },
  async cakim(C) {
    await C.atil(
      'kes',
      async () => {
        const { F, D, kam, s } = C;
        for (let i = 0; i < 4; i++) {
          const a = [0.7, -0.8, 1.5, 0.1][i],
            y = V(Math.sin(a) * 1.5, Math.cos(a) * 1.5, 0);
          kesik(F, D, kam, { c0: '#ff9a1a', c1: '#ffe04a', c2: '#ffffff', R: 1.25, rot: a, ters: i % 2, d: 0.24, add: 0.9 });
          simsek(F, D.clone().add(y), D.clone().sub(y), { w: 0.12, d: 0.2, dal: 2, kez: 2 });
          sfx('kes');
          await wait(0.07);
        }
        void s;
        C.patla(1.2);
      },
      { d: 0.12, yay: 0.05 },
    );
  },
  async kivilcim_pence(C) {
    await C.atil('pence', () => {
      C.iz('pence', { R: 1.15, renk: { c0: '#ff8a1a', c1: '#ffe04a', c2: '#ffffff' } });
      for (let i = -1; i < 2; i++)
        simsek(C.F, C.D.clone().add(V(0.7 + i * 0.25, 0.8, 0)), C.D.clone().add(V(-0.7 + i * 0.25, -0.7, 0)), { w: 0.08, d: 0.26, dal: 1, kez: 2 });
      C.patla(0.95);
    });
  },
  async simsek_kosusu(C) {
    // zikzak çizen şimşek koşusu
    const { F, a, d, dir, side, D } = C;
    C.muhur(1.3, 0.6);
    aura(F, a.position, a.height, 'simsek', 1, 0.35);
    C.topla(0.36, 1.6);
    await wait(0.38);
    let o = C.B.mid(C.s).clone();
    const st = a.position.clone(),
      N = 5;
    a.anim.play('attack', null, { tur: 'dal' });
    for (let i = 1; i <= N; i++) {
      const q = st
        .clone()
        .lerp(d.position, (i / N) * 0.72)
        .addScaledVector(side, i < N ? (i % 2 ? 0.95 : -0.95) : 0);
      q.y = st.y + (d.position.y - st.y) * (i / N);
      sfx('atil');
      await tween(0.055, k => a.position.lerpVectors(a.position, q, k), E.lin);
      const y = C.B.mid(C.s).clone();
      simsek(F, o, y, { w: 0.24, d: 0.42, dal: 3, sap: 0.25 });
      F.emit({ kind: 'elektrik', n: 2, p: y, c: C.L.c, s: 1.2, life: 0.14 });
      isikVer(y, '#ffe04a', 1.6, 5, 0.2);
      o = y;
    }
    simsek(F, o, D.clone().addScaledVector(dir, 0.6), { w: 0.34, d: 0.4, dal: 5 });
    yildirim(C, C.ground, { w: 0.3 });
    C.patla(2, { ses: 0, sars: 0.42 });
    const son = a.position.clone();
    setTimeout(
      () =>
        tween(0.32, k => {
          a.position.lerpVectors(son, st, k);
          a.position.y += Math.sin(k * 3.14) * 0.4;
        }),
      200 / G.speed,
    );
  },
  async gok_balyozu(C) {
    // yıldırımdan balyoz
    C.oynat('gok');
    const { F, D, ground } = C;
    los(0.5, 0.35);
    C.muhur(1.6, 1.4);
    const { m, vur } = balyoz(C, 1.35, { c0: '#8a5a10', c1: '#ffd23a', c2: '#ffffff', isi: 1 });
    muhur(F, ust(D, 4), 'simsek', { c: '#ffd52e', ck: '#ffffff', R: 2.2, d: 0.9, ac: 0.45, don: 3, duz: 1 });
    sfx('dol');
    let n = 0;
    await vur(0.6, 0.14, p => {
      if (n++ % 7 === 0) {
        simsek(F, V(p.x + rnd(-1.6, 1.6), p.y + 2.4, p.z - 0.3), p.clone(), { w: 0.14, d: 0.24, dal: 2 });
        sfx('s_simsek', { g: 0.4 });
      }
      F.emit({ kind: 'elektrik', p, r: 0.4, c: C.L.c, s: [0.7, 1.4], life: 0.09 });
    });
    for (let i = 0; i < 6; i++) {
      const b = i * 1.047;
      simsek(F, ust(ground, 0.2), C.yerdeki(V(ground.x + Math.sin(b) * 2.5, 0, ground.z + Math.cos(b) * 2)), { w: 0.17, d: 0.45, dal: 3 });
    }
    yildirim(C, ground, { w: 0.42, R: 2.2 });
    halka(F, ground, { ...C.rk, R: 3.8, d: 0.6, duvar: 1.3, add: 0.9 });
    C.patla(2.5, { ses: 0, sars: 0.65 });
    los(0, 0.8);
    tween(0.4, k => (m.material.uniforms.er.value = k), E.lin).then(() => F.kill(m));
  },
  async gok_gurultusu(C) {
    C.oynat('gok');
    const { F, D, ground } = C;
    los(0.5, 0.3);
    C.muhur(1.4, 1.1);
    bulut(C, ust(D, 3.8), 1);
    sfx('gurle', { g: 0.6 });
    await wait(0.5);
    for (let i = 0; i < 4; i++) {
      yildirim(C, C.yerdeki(V(ground.x + Math.sin(i * 2.2) * 1.1, 0, ground.z + Math.cos(i * 2.2) * 0.8)), { g: 0.7, w: 0.18, R: 0.8 });
      await wait(0.09);
    }
    yildirim(C, ground, { w: 0.42, d: 0.55, dal: 6, R: 2, isik: 3 });
    sfx('gurle');
    C.patla(2, { ses: 0, sars: 0.5 });
    los(0, 0.8);
  },
  async firtina_yuregi(C) {
    // hedefi içine alan fırtınanın yüreği atar, sonra bütün yıldırımlar birden iner
    C.oynat('gok');
    const { F, D, ground } = C;
    los(0.58, 0.35);
    C.muhur(1.7, 1.5);
    const p = ust(D, 3.2);
    bulut(C, ust(D, 4), 1.5);
    const g = top(F, p, { c0: '#e08a00', c1: '#ffe04a', c2: '#ffffff', R: 0.05, ns: [3, 2, 7, 4], dis: 0.5 });
    sfx('dol');
    for (let i = 0; i < 3; i++) {
      sfx('kalp');
      const s0 = 0.05 + i * 0.22;
      for (let j = 0; j < 2; j++) simsek(F, ust(p, 0.1), V(p.x + rnd(-2, 2), p.y + rnd(-0.4, 1.3), p.z + rnd(-0.8, 0.8)), { w: 0.1, d: 0.25, dal: 2 });
      F.emit({ kind: 'ring', p, c: '#ffe04a', s: 0.8, s1: 2.6, life: 0.24 });
      await tween(0.2, k => g.scale.setScalar(s0 + 0.24 * Math.sin(k * 1.9)));
    }
    hortum(F, ground, { c0: '#5a4a2a', c1: '#ffd83a', c2: '#ffffff', R: 1.7, h: 3.4, d: 0.8, add: 0.5, sar: 4 });
    for (let i = 0; i < 6; i++) {
      const b = i * 1.047;
      yildirim(C, C.yerdeki(V(ground.x + Math.sin(b) * 1.5, 0, ground.z + Math.cos(b) * 1.2)), { g: 0.6, w: 0.16, R: 0.9, sars: 0.25 });
      await wait(0.05);
    }
    await tween(0.12, k => (g.position.y = p.y - k * k * 2.6), E.lin);
    g.sil();
    yildirim(C, ground, { w: 0.5, d: 0.6, dal: 7, R: 2.4, isik: 3.4 });
    halka(F, ground, { ...C.rk, R: 3.8, d: 0.7, duvar: 1.4, add: 0.9 });
    sfx('gurle');
    C.patla(2.5, { ses: 0, sars: 0.62 });
    los(0, 0.8);
  },
  async gurleme(C) {
    // ses dalgaları: davul gibi üç gümbürtü
    C.oynat('gok');
    const { F, D, ground } = C;
    C.muhur(1.2, 0.9);
    await wait(0.3);
    for (let i = 0; i < 3; i++) {
      sfx('gurle', { g: 0.6 + i * 0.2 });
      halka(F, C.B.mid(C.s), { c0: '#c88a1a', c1: '#ffe89a', c2: '#ffffff', R: 1.6 + i * 0.4, d: 0.36, yuz: D });
      halka(F, D.clone().addScaledVector(C.dir, -0.5 + i * 0.3), { c0: '#c88a1a', c1: '#ffe89a', c2: '#ffffff', R: 1.7 + i * 0.4, d: 0.4, yuz: C.A });
      G.shake = 0.16 + i * 0.07;
      await wait(0.13);
    }
    yildirim(C, ground, { w: 0.34, dal: 5, R: 1.7 });
    C.patla(1.55, { ses: 0 });
  },
  async cifte_cakim(C) {
    C.oynat('gok');
    const { F, ground, D } = C;
    los(0.4, 0.3);
    C.muhur(1.2, 0.9);
    bulut(C, ust(D, 3.7), 0.8);
    await wait(0.46);
    const q = C.yerdeki(V(ground.x + 0.6, 0, ground.z + 0.4));
    yildirim(C, q, { w: 0.28, R: 1.3 });
    burst(F, ust(q, 0.4), 'simsek', 0.7);
    await wait(0.2);
    yildirim(C, ground, { w: 0.4, d: 0.5, dal: 6, R: 1.8, isik: 2.8 });
    C.patla(1.6, { ses: 0, sars: 0.4 });
    los(0, 0.6);
  },
  async sarj(C) {
    const { F, a, A, alt } = C,
      h = a.height * a.scale.y,
      r = a.radius * a.scale.x + 0.5;
    C.muhur(1.2, 0.7);
    charge(F, A, 'simsek', 0.4, 1.5);
    for (let i = 0; i < 7; i++) {
      const b = i * 2.3;
      wait(i * 0.07).then(() =>
        simsek(F, V(alt.x + Math.sin(b) * r, alt.y, alt.z + Math.cos(b) * r), V(alt.x + Math.sin(b + 1) * r * 0.6, alt.y + h * 1.15, alt.z + Math.cos(b + 1) * r * 0.6), {
          w: 0.07,
          d: 0.2,
          dal: 1,
          sap: 0.25,
        }),
      );
    }
    isikVer(A, '#ffe04a', 1.6, 4, 0.7);
    halka(F, alt, { ...C.rk, R: 1.8, d: 0.5, duvar: h * 0.8 });
    await wait(0.48);
  },
  async simsek_zirhi(C) {
    const { F, a, A, alt } = C,
      h = a.height * a.scale.y,
      r = Math.max(a.radius * a.scale.x, h * 0.55) * 1.3;
    C.muhur(1.2, 0.7);
    kubbe(F, A, { c: '#ffd52e', k: '#fffde8', R: r, d: 0.95 });
    F.stream(0.75, 16, () => {
      const b = R() * 6.28,
        y = rnd(-0.7, 0.8),
        q = t => V(A.x + Math.sin(b + t) * r * Math.sqrt(1 - y * y), A.y + y * r + t * 0.3, A.z + Math.cos(b + t) * r * Math.sqrt(1 - y * y));
      simsek(F, q(0), q(0.9), { w: 0.07, d: 0.18, dal: 1, sap: 0.15, kez: 2 });
      return null;
    });
    halka(F, alt, { ...C.rk, R: 1.8, d: 0.5, duvar: h * 0.7 });
    await wait(0.5);
  },
  // ================= buz =================
  async buz_solugu(C) {
    await solu(C, 0.34, 58, () =>
      R() < 0.5
        ? { kind: 'duman', c: '#c8ecff', ck: '#ffffff', s: 0.15, s1: 0.85, add: 0.25, a: 0.55 }
        : { kind: 'flake', c: '#ffffff', s: [0.1, 0.24], spin: 5, add: 0.5 },
    );
    C.patla(0.75, { ses: 0 });
  },
  async kar_tanesi(C) {
    // iri kar taneleri testere gibi döner
    C.oynat('halka');
    await wait(0.26);
    const { F, ground, D } = C;
    C.d.anim.play('girdap');
    sfx(C.snd);
    for (let i = 0; i < 5; i++) {
      const o = i * 1.257;
      const h = kuyruk(F, { w: 0.1, c: '#a8e2ff', n: 9 }),
        q = V(0, 0, 0);
      tween(
        0.55,
        k => {
          const r = 1.7 * (1 - k * k) + 0.05,
            b = o + k * 6.5;
          q.set(D.x + Math.sin(b) * r, D.y + 0.5 - k * 0.5 + Math.sin(b * 2) * 0.15, D.z + Math.cos(b) * r);
          h.ekle(q);
          F.emit({ kind: 'flake', p: q, c: '#dff6ff', ck: '#ffffff', s: 0.75, life: 0.05, rot: k * 16, fl: 1, fin: 0.01, add: 0.5 });
        },
        E.lin,
      ).then(() => h.bit());
    }
    await wait(0.52);
    void ground;
    C.patla(1.05);
  },
  async buz_sacagi(C) {
    // hedefin üstünde buz saçağı oluşur ve düşer
    C.oynat('at');
    const { F, D, ground } = C;
    C.topla(0.3);
    const L = Array.from({ length: 5 }, (_, i) => {
      const m = nesne(F, 'mizrak', V(ground.x + (i - 2) * 0.36, D.y + 2.3 + (i % 2) * 0.25, ground.z + (i % 2 ? 0.25 : -0.15)), { ...BUZ, R: 0.05 });
      m.rotation.x = Math.PI / 2;
      return m;
    });
    tween(0.32, k => L.forEach((m, i) => m.scale.setScalar(0.05 + (0.5 + (i === 2) * 0.22) * k)));
    await wait(0.38);
    await Promise.all(
      L.map(async (m, i) => {
        await wait([0.12, 0.04, 0.2, 0, 0.08][i]);
        const y = m.position.y;
        await tween(0.15, k => (m.position.y = y + (ground.y + 0.4 - y) * k * k), E.lin);
        buzKir(F)(m.position, 1.2);
        F.emit({ kind: 'carpma', p: m.position, c: '#c8f0ff', s: 0.5, s1: 1.2, life: 0.12 });
        sfx('kir', { g: 0.5 });
        F.kill(m);
      }),
    );
    C.patla(1.05);
  },
  async buz_mizragi(C) {
    C.oynat('at');
    const { F, D, dir } = C,
      a = C.agiz().add(V(0, 0.45, 0)),
      m = nesne(F, 'mizrak', a, { ...BUZ, R: 0.05, isi: 0.5 });
    C.muhur(1, 0.7);
    charge(F, a, 'buz', 0.3, 1.2);
    m.lookAt(D);
    await tween(0.34, k => m.scale.setScalar(0.05 + 0.9 * k));
    sfx('at');
    halka(F, a, { ...C.rk, R: 1.2, d: 0.3, yuz: D });
    await C.ucur(a, D.clone().addScaledVector(dir, 0.35), {
      ag: m,
      bak: 1,
      yay: 0.1,
      d: 0.19,
      w: 0.34,
      kal: 1,
      f: q => F.emit({ kind: 'flake', n: 2, p: q, r: 0.25, c: '#ffffff', s: [0.1, 0.2], life: 0.5, g: 1 }),
    });
    sivri(F, C.ground, { ...BUZ, n: 7, R: 0.75, h: 1 + C.boy * 0.3, d: 0.25, kir: buzKir(F) });
    C.patla(1.55, { sars: 0.32 });
    wait(0.25).then(() => {
      buzKir(F)(m.position, 1.6);
      F.kill(m);
    });
  },
  async ayaz_nefesi(C) {
    C.muhur(1, 0.8);
    const { F, ground } = C,
      s = solu(C, 0.5, 90, () => {
        const q = R();
        return q < 0.45
          ? { kind: 'duman', c: '#c8ecff', ck: '#ffffff', s: 0.2, s1: 1.15, add: 0.25, a: 0.55 }
          : q < 0.8
            ? { kind: 'flake', c: '#ffffff', s: [0.1, 0.26], spin: 5, add: 0.5 }
            : { kind: 'kiymik', c: ['#c8f0ff', '#8ed2ff'], s: [0.1, 0.22], spin: 6, add: 0.3 };
      });
    await wait(0.5);
    muhur(F, ground, 'don', { c: '#d8f4ff', ck: '#ffffff', R: 1.9, d: 1.1, ac: 0.4, add: 0.3 });
    isin(F, C.agiz(), C.D, { ...C.rk, w: 0.2, d: 0.45, sar: 2, add: 0.3, a: 0.7 });
    await s;
    sivri(F, ground, { ...BUZ, n: 6, R: 0.8, h: 0.8, d: 0.3, kir: buzKir(F) });
    C.patla(1.2, { ses: 0, iz: 0 });
  },
  async ayna_buzu(C) {
    // ışın buz aynalarından seke seke gelir
    C.oynat('isin');
    C.muhur(1.1, 0.9);
    C.topla(0.4);
    const { F, D, side } = C,
      a = C.agiz(),
      P = [
        a
          .clone()
          .lerp(D, 0.3)
          .addScaledVector(side, 1.15)
          .add(V(0, 0.7, 0)),
        a
          .clone()
          .lerp(D, 0.55)
          .addScaledVector(side, -1.1)
          .add(V(0, 0.9, 0)),
        a
          .clone()
          .lerp(D, 0.85)
          .addScaledVector(side, 1)
          .add(V(0, 1.2, 0)),
      ],
      L = P.map((p, i) => {
        const m = nesne(F, 'ayna', p, { ...BUZ, R: 0.05, isi: 0.4 });
        m.lookAt(i % 2 ? a : D);
        return m;
      });
    tween(0.3, k => L.forEach(m => m.scale.setScalar(0.05 + 0.95 * k)));
    sfx('boncuk');
    await wait(0.46);
    sfx(C.snd);
    let o = a;
    for (const q of [...P, D]) {
      isin(F, o, q, { ...C.rk, w: 0.17, d: 0.42, sar: 1, add: 0.55 });
      F.emit({ kind: 'parilti', p: q, c: '#bfeaff', ck: '#ffffff', s: 0.6, s1: 2, life: 0.22 });
      sfx('boncuk', { r: 1.2 });
      o = q;
      await wait(0.065);
    }
    C.patla(1.5, { ses: 0 });
    wait(0.2).then(() =>
      L.forEach(m => {
        buzKir(F)(m.position, 1);
        F.kill(m);
      }),
    );
  },
  async tipi(C) {
    C.oynat('halka');
    C.muhur(1, 0.7);
    await wait(0.26);
    const { F, ground, D } = C;
    C.d.anim.play('girdap');
    sfx(C.snd);
    sfx('yel');
    muhur(F, ground, 'don', { c: '#d8f4ff', ck: '#ffffff', R: 1.8, d: 1, ac: 0.4, add: 0.3 });
    hortum(F, ground, { ...C.rk, R: 1.2, h: 1.1 + C.boy * 1.2, d: 0.95, add: 0.4, sar: 3 });
    F.stream(0.8, 110, () => ({
      kind: R() < 0.7 ? 'flake' : 'kivil',
      p: V(D.x, D.y + rnd(-0.6, 1.2), D.z),
      r: 1.5,
      orb: 7,
      v: [0, -0.4, 0],
      c: '#ffffff',
      s: [0.06, 0.2],
      life: 0.5,
      spin: 6,
      uz: 0.03,
      add: 0.5,
    }));
    await wait(0.6);
    C.patla(1.35, { iz: 0 });
  },
  async cig(C) {
    // çığ: önünde kar bulutu ve kütleler
    C.oynat('dalga');
    const { F, a, d, dir, side } = C;
    C.muhur(1.3, 0.8);
    C.topla(0.34);
    await wait(0.4);
    sfx('gurle');
    sfx(C.snd);
    dalga(
      F,
      a.position.clone().addScaledVector(dir, 0.1),
      d.position.clone().addScaledVector(dir, 2),
      { c0: '#7ab4dc', c1: '#d8f0fc', c2: '#ffffff', en: 1.15, boy: 1.15 + C.boy * 0.25, d: 0.85, add: 0 },
      (c, k, h) => {
        for (let i = 0; i < 2; i++)
          F.emit({
            kind: 'duman',
            p: c
              .clone()
              .addScaledVector(side, rnd(-1.8, 1.8))
              .add(V(0, rnd(0, 1.1) * h, 0)),
            v: [dir.x * 3, 0.6, dir.z * 3],
            c: '#e4f4fc',
            ck: '#ffffff',
            s: 0.5,
            s1: 1.4,
            life: 0.6,
            add: 0,
            a: 0.8,
            spin: 1,
          });
        if (R() < 0.7)
          F.emit({
            kind: 'chip',
            p: c
              .clone()
              .addScaledVector(side, rnd(-1.6, 1.6))
              .add(V(0, h, 0)),
            v: [dir.x * 4, 2, dir.z * 4],
            c: ['#ffffff', '#d0ecfa'],
            s: [0.16, 0.4],
            life: 0.8,
            g: 9,
            spin: 8,
            add: 0,
            sek: 0.3,
          });
      },
    );
    await wait(0.58);
    C.patla(2, { sars: 0.48 });
    F.emit({
      kind: 'duman',
      n: 9,
      p: C.ground,
      r: 1.1,
      flat: 1,
      sp: [0.5, 1.6],
      c: '#e4f4fc',
      ck: '#ffffff',
      s: 0.8,
      s1: 2,
      life: [0.8, 1.3],
      add: 0,
      a: 0.75,
      spin: 0.5,
    });
  },
  async kara_kis(C) {
    // gök kararır, tipi kopar, buzdan dalga yürür ve donup kırılır
    C.oynat('dalga');
    const { F, a, d, dir, D, ground, side } = C;
    los(0.52, 0.35);
    C.muhur(1.7, 1.5);
    F.stream(1.5, 120, () => ({
      kind: R() < 0.6 ? 'flake' : 'kivil',
      p: V(D.x + rnd(-4, 4), D.y + rnd(0, 3.4), D.z + rnd(-2, 2)),
      v: [C.s ? -7 : 7, -1.6, 0],
      c: '#ffffff',
      s: [0.06, 0.18],
      life: 0.6,
      uz: 0.05,
      spin: 5,
      add: 0.5,
    }));
    C.topla(0.4, 2);
    await wait(0.48);
    sfx('yel');
    sfx(C.snd);
    for (let i = 0; i < 5; i++) {
      const q = C.yerdeki(a.position.clone().lerp(d.position, 0.25 + i * 0.17));
      for (const s of [-1, 0, 1])
        sivri(F, C.yerdeki(q.clone().addScaledVector(side, s * (0.75 + i * 0.1))), {
          ...BUZ,
          n: 4,
          R: 0.32,
          h: 0.6 + i * 0.22 + (s ? 0 : 0.35),
          d: 0.5 - i * 0.06,
          yat: 0.6,
          kir: i > 2 ? buzKir(F) : null,
        });
      G.shake = 0.14 + i * 0.05;
      sfx('s_buz', { g: 0.5 });
      await wait(0.085);
    }
    dalga(
      F,
      a.position.clone().addScaledVector(dir, 1.2),
      d.position.clone().addScaledVector(dir, 2),
      { ...C.rk, en: 1.3, boy: 1.4 + C.boy * 0.3, d: 0.5, add: 0.15 },
      (c, k, h) => C.kopur(c, k, h),
    );
    await wait(0.3);
    sivri(F, ground, { ...BUZ, n: 10, R: 1.1, h: 1.6 + C.boy * 0.5, d: 0.45, kir: buzKir(F), isi: 0.4 });
    C.patla(2.5, { sars: 0.58 });
    los(0, 0.9);
  },
  async buzul(C) {
    C.oynat('yer');
    const { F, ground, D } = C;
    los(0.4, 0.3);
    C.muhur(1.6, 1.3);
    muhur(F, ground, 'buz', { c: '#9fdcff', ck: '#ffffff', R: 2.4, d: 1.1, ac: 0.5, don: 0.7 });
    F.stream(0.5, 44, () => ({ kind: 'duman', p: ground, r: 1.8, flat: 1, v: [0, 0.6, 0], c: '#d0f0ff', ck: '#ffffff', s: 0.4, s1: 1.2, life: 0.8, add: 0.2, a: 0.45 }));
    await wait(0.5);
    sfx('gurle');
    sfx(C.snd);
    G.shake = 0.3;
    // çevresinde yükselen halka, ortada dev buzul
    for (let i = 0; i < 6; i++) {
      const b = i * 1.047;
      wait(i * 0.03).then(() =>
        sivri(F, C.yerdeki(V(ground.x + Math.sin(b) * 1.5, 0, ground.z + Math.cos(b) * 1.2)), { ...BUZ, n: 4, R: 0.35, h: 1.1, d: 0.6, kir: buzKir(F) }),
      );
    }
    await wait(0.22);
    sivri(F, ground, { ...BUZ, n: 11, R: 1, h: 2.3 + C.boy * 0.8, w: 1.15, d: 0.5, isi: 0.55, yat: 0.32, kir: buzKir(F) });
    halka(F, ground, { ...C.rk, R: 3.4, d: 0.6, duvar: 1.2 });
    void D;
    C.patla(2.4, { sars: 0.58 });
    los(0, 0.8);
  },
  async kutup_isigi(C) {
    // gökte dalgalanan ışık perdeleri hedefe iner
    C.oynat('gok');
    const { F, D, ground } = C;
    los(0.62, 0.4);
    C.muhur(1.4, 1.3);
    sfx('isilti');
    const L = [
      ['#1a8a6a', '#6affc0'],
      ['#2a5ac8', '#7ad0ff'],
      ['#7a2ac0', '#e08aff'],
    ].map(([c0, c1], j) => {
      const g = new THREE.PlaneGeometry(7, 2.4, 40, 1),
        P = g.attributes.position;
      for (let i = 0; i < P.count; i++) P.setZ(i, Math.sin(P.getX(i) * 1.4 + j * 2) * 0.55 + Math.sin(P.getX(i) * 3.1 + j) * 0.2);
      const m = koy(
        F,
        g,
        akis({ c0, c1, c2: '#f0fff8', a: 0.62, ns: [2.4, 0.12, 6, 0.2], ky: [0.12, 0, -0.18, 0], ke: [0.16, 0.16, 0.12, 0.7], add: 0.4, er: 1.4 }),
        V(D.x + (j - 1) * 0.5, D.y + 2.7 + j * 0.35, D.z - 0.8 - j * 0.6),
        6,
      );
      m.rotation.y = (j - 1) * 0.25;
      return m;
    });
    tween(
      1.5,
      k =>
        L.forEach((m, j) => {
          m.material.uniforms.er.value = k < 0.3 ? 1.4 - k * 5 : k > 0.7 ? 0.2 + (k - 0.7) * 5 : 0.2;
          m.position.x += Math.sin(k * 7 + j * 2) * 0.004;
        }),
      E.lin,
    ).then(() => L.forEach(m => F.kill(m)));
    F.stream(1, 40, () => ({
      kind: 'flake',
      p: V(D.x + rnd(-2.4, 2.4), D.y + 3, D.z + rnd(-1, 1)),
      v: [0, -2, 0],
      c: ['#c8ffe8', '#c8e8ff', '#f0d0ff'],
      s: [0.08, 0.2],
      life: 1,
      spin: 3,
      tb: 3,
    }));
    await wait(0.62);
    sfx(C.snd);
    for (let i = 0; i < 3; i++) {
      isin(F, V(D.x + (i - 1) * 1.3, D.y + 4, D.z - 0.8), i === 1 ? ground : D, {
        c0: ['#1a8a6a', '#2a5ac8', '#7a2ac0'][i],
        c1: ['#6affc0', '#7ad0ff', '#e08aff'][i],
        c2: '#ffffff',
        w: 0.3,
        d: 0.55,
        sar: 2,
        add: 0.8,
      });
      await wait(0.07);
    }
    sivri(F, ground, { ...BUZ, n: 8, R: 1, h: 1.3, d: 0.3, kir: buzKir(F), isi: 0.5 });
    C.patla(2, { ses: 0, sars: 0.4 });
    los(0, 0.9);
  },
  async buz_uykusu(C, D) {
    const { F } = C,
      a = C.agiz(),
      v = D.clone().sub(a).multiplyScalar(1.6);
    F.stream(0.45, 60, () =>
      R() < 0.6
        ? { kind: 'flake', p: a, r: 0.2, v: [v.x + rnd(-0.6, 0.6), v.y + 0.6, v.z], c: '#ffffff', s: [0.08, 0.2], life: 0.7, g: 1.2, spin: 4, tb: 4, add: 0.4 }
        : { kind: 'duman', p: a, r: 0.1, v: [v.x, v.y + 0.5, v.z], c: '#c8ecff', ck: '#ffffff', s: 0.2, s1: 1, life: 0.7, add: 0.2, a: 0.45 },
    );
    await wait(0.5);
    muhur(F, C.ground, 'don', { c: '#d8f4ff', ck: '#ffffff', R: 1.3, d: 0.9, ac: 0.3, add: 0.3 });
    F.stream(0.5, 9, () => ({ kind: 'uyku', p: ust(D, 0.4), r: 0.3, v: [0.3, 0.8, 0], c: '#d8f2ff', s: 0.25, s1: 0.5, life: 1, rot: 0, add: 0.3 }));
  },
  async kar_ortusu(C) {
    const { F, a, A, alt } = C,
      h = a.height * a.scale.y,
      r = Math.max(a.radius * a.scale.x, h * 0.55) * 1.35;
    C.muhur(1.2, 0.7);
    muhur(F, alt, 'don', { c: '#d8f4ff', ck: '#ffffff', R: r * 1.6, d: 0.9, ac: 0.3, add: 0.3 });
    F.stream(0.5, 60, () => ({
      kind: R() < 0.7 ? 'flake' : 'duman',
      p: ust(A, h * 0.8),
      r: 0.9,
      v: [0, -1.6, 0],
      c: '#ffffff',
      s: [0.1, 0.26],
      life: 0.7,
      add: 0.2,
      orb: 2,
      a: 0.8,
    }));
    await wait(0.18);
    kubbe(F, A, { c: '#9fdcff', k: '#ffffff', R: r, d: 0.9 });
    for (let i = 0; i < 6; i++) {
      const b = i * 1.047;
      sivri(F, C.yerdeki(V(alt.x + Math.sin(b) * r, 0, alt.z + Math.cos(b) * r)), { ...BUZ, n: 3, R: 0.16, h: 0.5, d: 0.35 });
    }
    await wait(0.34);
  },
  // ================= gölge =================
  async fisilti(C) {
    // kulağa üflenen fısıltı: dalga dalga koyu halkalar
    C.oynat('isin');
    C.topla(0.3, 0.9);
    await wait(0.4);
    sfx('lanet', { g: 0.6 });
    const { F, D } = C,
      a = C.agiz();
    for (let i = 0; i < 3; i++) {
      const p = a.clone(),
        o = i * 0.07;
      wait(o).then(() =>
        tween(
          0.28,
          k => {
            p.lerpVectors(a, D, k);
            F.emit({ kind: 'ring', p, c: '#a06af0', ck: '#f0d8ff', s: 0.25 + k * 0.7, life: 0.07, fl: 1, fin: 0.01, a: 0.8 });
            F.emit({ kind: 'duman', p, r: 0.1, c: '#4a2a9a', ck: '#a878ff', s: 0.3, s1: 0.6, life: 0.3, add: 0, a: 0.6 });
          },
          E.lin,
        ),
      );
    }
    await wait(0.4);
    C.patla(0.75);
  },
  async sis_oku(C) {
    await yelpaze(
      C,
      5,
      0.06,
      i => ({
        yay: 0.3,
        yan: Math.sin(i * 2.4) * 0.9,
        w: 0.2,
        d: 0.3,
        add: 0.2,
        c: '#7a42e8',
        ck: '#f0d8ff',
        f: (q, k) => {
          C.F.emit({ kind: 'duman', p: q, r: 0.05, c: '#3a1c80', ck: '#a878ff', s: 0.35, s1: 0.7, life: 0.35, add: 0, a: 0.8 });
          C.F.emit({ kind: 'yildiz8', p: q, c: '#d8a0ff', s: 0.35, life: 0.05, rot: k * 8, fl: 1 });
        },
      }),
      { b: 1.05 },
    );
  },
  async kabus(C) {
    C.oynat('isin');
    los(0.42, 0.3);
    C.muhur(1.1, 0.8);
    C.topla(0.4);
    const { F, D } = C;
    gozler(F, ust(D, 0.4), 7, 1.3);
    await wait(0.48);
    sfx(C.snd);
    isin(F, C.agiz(), D, { ...GECE, w: 0.26, d: 0.55, sar: 3, add: 0.25 });
    F.stream(0.4, 40, () => ({ kind: 'duman', p: D, r: 0.4, sp: [0.4, 1.6], c: '#2a1260', ck: '#a878ff', s: 0.5, s1: 1.2, life: 0.6, add: 0, a: 0.8, spin: 2 }));
    await wait(0.22);
    C.patla(1.35, { ses: 0 });
    los(0, 0.6);
  },
  async can_emme(C) {
    // hedefin ışığı şerit şerit çekilir
    C.oynat('isin');
    C.muhur(1, 1);
    await wait(0.4);
    sfx(C.snd);
    const { F, D, side } = C,
      a = C.agiz();
    muhur(F, D, 'golge', { c: '#ff6aa0', ck: '#ffe0f0', R: 0.9, d: 0.4, ac: 0.2, don: -5, dik: C.kam });
    for (let i = 0; i < 7; i++) {
      wait(i * 0.05).then(() => {
        const h = kuyruk(F, { w: 0.13, c: i % 2 ? '#ff5a90' : '#a05aff', ck: '#ffe8f4', n: 15 }),
          q = V(0, 0, 0),
          x = rnd(-1, 1),
          y = rnd(0.1, 1);
        tween(
          0.42,
          k => {
            q.lerpVectors(D, a, k).addScaledVector(side, Math.sin(k * 3.14) * x).y += Math.sin(k * 3.14) * y;
            h.ekle(q);
            F.emit({ kind: R() < 0.3 ? 'heart' : 'dot', p: q, r: 0.05, c: ['#ff8fb4', '#d8a0ff'], s: 0.13, life: 0.3, rot: 0 });
          },
          E.lin,
        ).then(() => h.bit());
      });
    }
    await wait(0.42);
    C.patla(1);
    halka(F, a, { c0: '#a01a5a', c1: '#ff7ab0', c2: '#ffffff', R: 1, d: 0.35, yuz: D });
  },
  async gece_yarisi(C) {
    // gece yarısının karası tek noktaya toplanır, sonra ışın olup boşalır
    C.oynat('isin');
    los(0.6, 0.35);
    C.muhur(1.3, 1, { ad: 'saat', c: '#9a62ff' });
    const { F, D } = C,
      g = top(F, C.agiz(), { ...GECE, R: 0.05, add: 0.05 });
    charge(F, C.agiz(), 'golge', 0.46, 1.8);
    sfx('dol');
    await tween(0.48, k => {
      g.position.copy(C.agiz());
      g.scale.setScalar(0.05 + 0.4 * k);
    });
    g.sil();
    sfx(C.snd);
    isikVer(D, '#9a62ff', 2, 6, 0.8);
    isin(F, C.agiz(), D, { ...GECE, w: 0.34, d: 0.62, sar: 4, add: 0.1 });
    F.stream(0.45, 34, () => ({ kind: 'yildiz8', p: C.agiz().lerp(D, R()), r: 0.5, c: ['#d8a0ff', '#ffffff'], s: [0.1, 0.3], life: 0.4, spin: 3 }));
    await wait(0.24);
    C.patla(1.6, { ses: 0, sars: 0.32 });
    los(0, 0.7);
  },
  async gece_isirigi(C) {
    await C.atil('isir', async () => {
      const { F, D } = C;
      F.emit({ kind: 'duman', n: 5, p: D, r: 0.4, c: '#1e0a48', ck: '#7a4ae0', s: 0.8, s1: 1.4, life: 0.5, add: 0, a: 0.9 });
      await C.iz('isir', { R: 1.35, renk: GECE });
      C.patla(1);
    });
  },
  async pusu(C) {
    // gölgeye dalar, hedefin ardında belirir
    const { F, a, d, D, dir, kam } = C,
      e = gorun(C),
      st = a.position.clone();
    muhur(F, C.alt, 'havuz', { c: '#14062c', ck: '#7a42e8', R: 1.1 + a.radius, d: 0.5, ac: 0.18 });
    F.emit({ kind: 'duman', n: 8, p: C.alt, r: 0.4, sp: [0.4, 1.2], v: [0, 0.8, 0], c: '#2a1260', ck: '#8a5af0', s: 0.5, s1: 1.2, life: 0.6, add: 0, a: 0.85 });
    sfx('lanet', { g: 0.6 });
    await eri(a, e, 1, 0.22);
    const q = C.yerdeki(d.position.clone().addScaledVector(dir, 0.9 + d.radius));
    muhur(F, q, 'havuz', { c: '#14062c', ck: '#7a42e8', R: 1.1, d: 0.5, ac: 0.15 });
    gozler(F, ust(q, 0.9), 2, 0.3, '#ff7ad0');
    await wait(0.2);
    const ry = a.rotation.y;
    a.position.set(q.x, d.position.y, q.z);
    a.rotation.y = ry + Math.PI;
    a.anim.speed = 0;
    a.anim.play('attack', null, { tur: 'pence' });
    await eri(a, 1, e, 0.14);
    sfx('kes');
    for (const s of [0.8, -0.8]) kesik(F, D, kam, { ...GECE, R: 1.5, rot: s, ters: s < 0, d: 0.32, add: 0.3 });
    C.patla(1.15);
    const geri = async () => {
      await wait(0.2);
      await eri(a, e, 1, 0.12);
      a.position.copy(st);
      a.rotation.y = ry;
      await eri(a, 1, e, 0.2);
    };
    C.kapan = null;
    geri();
  },
  async golge_dansi(C) {
    // gölge kopyaları her yandan keser
    const { F, a, D, kam, side, dir } = C;
    los(0.35, 0.3);
    C.muhur(1.2, 0.8);
    await wait(0.2);
    await C.atil('kes', async () => {
      for (let i = 0; i < 6; i++) {
        const b = i * 1.9,
          p = D.clone()
            .addScaledVector(side, Math.sin(b) * 1.5)
            .addScaledVector(dir, Math.cos(b) * 0.9)
            .add(V(0, rnd(0.1, 0.7), 0)),
          h = kuyruk(F, { w: 0.34, c: '#5a2ab8', ck: '#d8a0ff', add: 0.15, n: 9 }),
          q = V(0, 0, 0),
          o = D.clone().multiplyScalar(2).sub(p);
        F.emit({ kind: 'duman', n: 3, p, r: 0.2, c: '#1e0a48', ck: '#8a5af0', s: 0.9, s1: 0.4, life: 0.3, add: 0, a: 0.95 });
        F.emit({ kind: 'goz', p: ust(p, 0.15), c: '#ff9ae0', s: 0.36, life: 0.22, rot: 0, fl: 1 });
        tween(0.13, k => h.ekle(q.lerpVectors(p, o, k)), E.lin).then(() => h.bit(0.15));
        kesik(F, D, kam, { ...GECE, R: 1.25, rot: b, ters: i % 2, d: 0.26, add: 0.3 });
        sfx('kes');
        if (i % 2) burst(F, D, 'golge', 0.3);
        await wait(0.075);
      }
      C.patla(1.45);
      los(0, 0.6);
    });
    void a;
  },
  async yarasa_akini(C) {
    C.oynat('kes');
    const { F, D, dir, side } = C;
    los(0.5, 0.3);
    C.muhur(1.4, 1);
    await wait(0.3);
    sfx(C.snd);
    sfx('yel');
    const a = C.A.clone()
      .addScaledVector(dir, -1)
      .add(V(0, 0.6, 0));
    for (let i = 0; i < 26; i++) {
      const y = rnd(-0.4, 1.5),
        x = rnd(-1.6, 1.6),
        f = rnd(9, 15),
        s = rnd(0.35, 0.7),
        q = V(0, 0, 0),
        b = D.clone()
          .addScaledVector(dir, 2.6)
          .addScaledVector(side, x * 0.7)
          .add(V(0, y * 0.8 + 0.5, 0));
      wait(i * 0.022).then(() =>
        tween(
          0.55,
          k => {
            q.lerpVectors(a, b, k).addScaledVector(side, Math.sin(k * 3.14) * x * 0.5).y += Math.sin(k * f) * 0.14 + (k < 0.6 ? y * Math.sin(k * 5.2) * 0.4 : 0);
            F.emit({
              kind: 'yarasa',
              p: q,
              c: ['#3a1c80', '#5a2ab8'],
              ck: '#ff9ae0',
              s: s * (0.75 + 0.35 * Math.sin(k * 50 + i)),
              life: 0.045,
              rot: Math.sin(k * 20 + i) * 0.35,
              add: 0,
              fl: 1,
              fin: 0.01,
            });
            if (R() < 0.35) F.emit({ kind: 'duman', p: q, c: '#2a1260', ck: '#7a4ae0', s: 0.25, s1: 0.5, life: 0.35, add: 0, a: 0.6 });
          },
          E.lin,
        ),
      );
    }
    await wait(0.42);
    for (let i = 0; i < 3; i++) {
      burst(F, D, 'golge', 0.4);
      F.emit({ kind: 'dis', p: D.clone().add(V(rnd(-0.4, 0.4), rnd(-0.3, 0.3), 0)), c: '#e0b0ff', s: 1.1, s1: 0.6, life: 0.2, rot: rnd(-0.5, 0.5), fl: 1 });
      sfx('kes');
      await wait(0.09);
    }
    C.patla(1.9, { sars: 0.36 });
    los(0, 0.8);
  },
  async tutulma(C) {
    // güneş kararır, tacı parlar, hüzme iner
    C.oynat('gok');
    const { F, D, ground } = C,
      p = ust(D, 3.2);
    los(0.72, 0.5);
    C.muhur(1.5, 1.4);
    sfx('dol');
    const g = top(F, p, { c0: '#ff9a4a', c1: '#ffe0b0', c2: '#ffffff', R: 0.75, er: 1.2, dis: 0.15 }),
      k0 = koy(F, new THREE.CircleGeometry(1, 40), new THREE.MeshBasicMaterial({ color: '#08020f' }), p.clone().addScaledVector(C.side, 2), 8);
    k0.lookAt(C.kam);
    const sag = V(1, 0, 0).applyQuaternion(G.cam.quaternion),
      on = C.kam.clone().sub(p).normalize().multiplyScalar(0.9);
    await tween(
      0.62,
      k => {
        g.er(1.2 - k * 1.5);
        k0.scale.setScalar(0.74);
        k0.position
          .copy(p)
          .add(on)
          .addScaledVector(sag, 1.9 * (1 - k) ** 1.4);
      },
      E.lin,
    );
    sfx(C.snd);
    F.emit({ kind: 'parilti', p: p.clone().add(on), c: '#fff0d8', s: 1, s1: 4.5, life: 0.4 });
    halka(F, p.clone().add(on), { c0: '#ff8a4a', c1: '#ffd8a0', c2: '#ffffff', R: 2.4, d: 0.5, yuz: C.kam });
    isikVer(p, '#c08aff', 2, 8, 0.9);
    isin(F, p, ground, { ...GECE, w: 0.62, d: 0.65, sar: 4, add: 0.15 });
    F.stream(0.4, 36, () => ({ kind: 'duman', p: D, r: 0.8, orb: 4, c: '#1e0a48', ck: '#8a5af0', s: 0.6, s1: 1.4, life: 0.6, add: 0, a: 0.85 }));
    await wait(0.18);
    C.patla(2, { ses: 0, sars: 0.42 });
    los(0, 0.9);
    tween(
      0.35,
      k => {
        g.er(-0.3 + k * 1.6);
        k0.scale.setScalar(0.74 * (1 - k));
      },
      E.lin,
    ).then(() => {
      g.sil();
      F.kill(k0);
    });
  },
  async karanlik_kuyu(C) {
    // her şeyi yutan kuyu
    C.oynat('gok');
    const { F, D, ground } = C;
    los(0.66, 0.4);
    C.muhur(1.7, 1.6);
    muhur(F, ground, 'havuz', { c: '#0a0218', ck: '#7a42e8', R: 2.5, d: 1.2, ac: 0.5, don: 3, a: 1 });
    muhur(F, ust(ground, 0.05), 'sarmal', { c: '#8a4dff', ck: '#f0d0ff', R: 2.3, d: 1.1, ac: 0.6, don: -10, add: 0.6 });
    const p = ust(D, 0.7 + C.boy * 0.4),
      g = top(F, p, { c1: '#6a30d8', c2: '#e8c8ff', R: 0.05, mal: geceMal({ c: '#020006', c1: '#1c0a40', k: '#a060ff', yl: 0.35 }) }),
      // kuyuyu saran eğik ışık halkası
      hk = muhur(F, p, 'sarmal', { c: '#8a4dff', ck: '#ffe0ff', R: 1.7, d: 0.75, ac: 0.35, don: -16, dik: C.kam, add: 0.7 });
    hk.rotateX(-1.15);
    sfx('dol');
    F.stream(0.85, 110, () => {
      const b = R() * 6.28,
        r = rnd(1.6, 3),
        q = V(p.x + Math.sin(b) * r, p.y + rnd(-1.2, 1.6), p.z + Math.cos(b) * r),
        v = p.clone().sub(q).multiplyScalar(2.1);
      return {
        kind: R() < 0.6 ? 'kivil' : 'chip',
        p: q,
        v,
        c: ['#a06aff', '#5a2ab8', '#d8a0ff', '#6a5a80'],
        s: [0.06, 0.18],
        s1: 0.02,
        life: 0.44,
        uz: 0.07,
        orb: 2.4,
        add: 0.4,
      };
    });
    C.d.anim.play('girdap');
    await tween(0.72, k => {
      g.scale.setScalar(0.05 + 0.85 * k);
      G.shake = Math.max(G.shake, 0.08 + k * 0.14);
    });
    sfx('kalp');
    await tween(0.14, k => g.scale.setScalar(0.9 * (1 - k * 0.85)));
    g.sil();
    sfx(C.snd);
    sfx('gurle');
    isin(F, ground, ust(ground, 6), { ...GECE, w: 0.7, d: 0.6, sar: 4, add: 0.15 });
    halka(F, ground, { ...GECE, R: 3.6, d: 0.7, duvar: 1.5, add: 0.3 });
    C.patla(2.5, { ses: 0, sars: 0.6, iz: 0 });
    los(0, 0.9);
  },
  async gece_cokusu(C) {
    // yıldızlı gece kubbesi hedefin üstüne kapanır; içinde vurulur
    const { F, a, D, ground, kam } = C;
    los(0.6, 0.35);
    C.muhur(1.6, 1);
    aura(F, a.position, a.height, 'golge', 1, 0.4);
    const r = 1.35 + C.boy * 0.45,
      m = koy(F, new THREE.SphereGeometry(1, 28, 14, 0, 6.2832, 0, Math.PI * 0.56), geceMal({ er: 0.9 }), ground.clone(), 5);
    m.scale.setScalar(r);
    sfx('lanet');
    await tween(0.4, k => {
      m.material.uniforms.er.value = 0.9 * (1 - k);
      m.position.y = ground.y + (1 - k) * 2.2;
    });
    F.stream(0.5, 44, () => ({
      kind: 'yildiz8',
      p: V(D.x + rnd(-1, 1) * r * 0.7, D.y + rnd(-0.4, 1.2), D.z + 0.6),
      c: ['#ffffff', '#d8a0ff', '#ffe8b0'],
      s: [0.1, 0.28],
      life: 0.4,
    }));
    await C.atil('dal', async () => {
      for (let i = 0; i < 3; i++) {
        kesik(F, D, kam, { ...GECE, c2: '#ffffff', R: 1.6, rot: i * 1.3, ters: i % 2, d: 0.26, add: 0.6 });
        sfx('kes');
        await wait(0.07);
      }
      tween(
        0.3,
        k => {
          m.material.uniforms.er.value = 0.15 + k * 0.7;
          m.scale.setScalar(r * (1 + k * 0.5));
        },
        E.lin,
      ).then(() => F.kill(m));
      halka(F, ground, { ...GECE, R: 3.4, d: 0.6, duvar: 1.3, add: 0.3 });
      C.patla(2.4, { sars: 0.55 });
      los(0, 0.9);
    });
  },
  async ninni(C, D) {
    const { F } = C,
      a = C.agiz(),
      v = D.clone().sub(a).multiplyScalar(1.2);
    sfx('nota1');
    for (let i = 0; i < 8; i++)
      F.emit({
        kind: 'nota',
        p: a,
        r: 0.1,
        v: [v.x, v.y + 0.9 + Math.sin(i * 1.7) * 0.5, v.z],
        c: ['#d8a0ff', '#8ab8ff', '#ffd0f0'],
        s: 0.3,
        s1: 0.45,
        life: 0.95,
        delay: i * 0.07,
        rot: Math.sin(i) * 0.3,
        g: 1.2,
        tb: 3,
        add: 0.25,
      });
    await wait(0.6);
    sfx('nota3');
    F.emit({ kind: 'duman', n: 5, p: D, r: 0.5, c: '#5a3aa8', ck: '#d8c0ff', s: 0.6, s1: 1.3, life: 1, add: 0.1, a: 0.5 });
    F.stream(0.6, 8, () => ({ kind: 'uyku', p: ust(D, 0.4), r: 0.3, v: [0.3, 0.9, 0], c: '#e0c8ff', s: 0.25, s1: 0.55, life: 1.1, rot: 0, add: 0.3 }));
  },
  async sinsi_bakis(C, D) {
    const { F } = C,
      p = ust(D, C.boy * 0.55 + 0.9);
    los(0.4, 0.25);
    F.emit({ kind: 'duman', n: 6, p, r: 0.5, c: '#1e0a48', ck: '#5a2ab8', s: 0.9, s1: 1.4, life: 0.8, add: 0, a: 0.85 });
    F.emit({ kind: 'goz', p, c: '#c070ff', ck: '#fff0ff', s: 0.5, s1: 1.9, life: 0.7, rot: 0, fl: 1, add: 0.6 });
    await wait(0.35);
    halka(F, D, { ...GECE, R: 1.6, d: 0.4, yuz: C.kam });
    await wait(0.25);
    los(0, 0.4);
  },
  // ================= ışık =================
  async isilti(C) {
    await solu(C, 0.3, 40, () => ({ kind: R() < 0.6 ? 'star' : 'pul', c: C.L.c, s: [0.12, 0.34], spin: 5 }), { ses: 'boncuk' });
    C.patla(0.75);
  },
  async isik_huzmesi(C) {
    C.oynat('isin');
    C.topla(0.36);
    await wait(0.42);
    sfx(C.snd);
    const { F, D, side } = C,
      a = C.agiz();
    for (const s of [-1, 0, 1])
      isin(
        F,
        a
          .clone()
          .addScaledVector(side, s * 0.3)
          .add(V(0, Math.abs(s) * 0.15, 0)),
        D,
        { ...C.rk, w: s ? 0.09 : 0.17, d: 0.5, sar: s ? 0 : 2, add: 0.85 },
      );
    await wait(0.2);
    C.patla(1.05, { ses: 0 });
  },
  async safak(C) {
    // hedefin ardından gün doğar, ışığı saldıranda toplanır
    C.oynat('isin');
    C.muhur(1.2, 0.9);
    const { F, A, D } = C;
    for (let i = 0; i < 9; i++) {
      const b = (i / 8 - 0.5) * 2.6;
      F.emit({
        kind: 'isin',
        p: V(A.x + Math.sin(b) * 1.1, A.y + Math.cos(b) * 1.1, A.z - 0.5),
        rot: -b,
        c: i % 2 ? '#ffb87a' : '#ffe08a',
        s: 1.2,
        s1: 2.6,
        life: 0.7,
        a: 0.55,
        delay: i * 0.02,
      });
    }
    C.topla(0.44, 1.7);
    await wait(0.48);
    sfx(C.snd);
    isikVer(D, '#ffd08a', 2, 7, 0.8);
    isin(F, C.agiz(), D, { c0: '#ff7a6a', c1: '#ffcf7a', c2: '#ffffff', w: 0.3, d: 0.6, sar: 4, add: 0.8 });
    await wait(0.22);
    C.patla(1.45, { ses: 0 });
  },
  async parlak_hamle(C) {
    await C.atil(
      'dal',
      () => {
        C.F.emit({ kind: 'parilti', p: C.D, c: '#ffd070', ck: '#ffffff', s: 1, s1: 3.4, life: 0.35, rot: 0 });
        C.iz('kafa', { R: 1.2 });
        C.patla(1.2);
      },
      { d: 0.15, f: q => C.F.emit({ kind: 'star', p: q, r: 0.3, c: C.L.c, s: [0.2, 0.45], life: 0.5, spin: 3 }) },
    );
  },
  async gunes_pencesi(C) {
    await C.atil('pence', () => {
      C.iz('pence', { R: 1.2, renk: { c0: '#ff7a3a', c1: '#ffd05a', c2: '#ffffff' } });
      halka(C.F, C.D, { c0: '#ff9a4a', c1: '#ffe08a', c2: '#ffffff', R: 1.4, d: 0.35, yuz: C.kam });
      C.patla(1);
    });
  },
  async altin_boynuz(C) {
    const { F, a, D, dir } = C,
      m = nesne(F, 'boynuz', C.agiz(), { c0: '#9a5a08', c1: '#ffbe2a', c2: '#fff4c0', isi: 0.5, R: 0.05 }),
      s = 0.75 + a.radius * 0.7,
      yer = () => {
        m.position
          .copy(C.B.mid(C.s))
          .addScaledVector(dir, a.radius * 0.8 + 0.25)
          .add(V(0, a.height * 0.12, 0));
        m.lookAt(D);
      };
    C.muhur(1.1, 0.6);
    sfx('isilti');
    await tween(0.3, k => {
      yer();
      m.scale.setScalar(0.05 + s * k);
    });
    await C.atil(
      'kafa',
      () => {
        for (const x of [-0.25, 0.25])
          isin(
            F,
            D.clone()
              .addScaledVector(dir, -0.8)
              .add(V(x, 0, 0)),
            D.clone()
              .addScaledVector(dir, 1.6)
              .add(V(x * 2, 0.3, 0)),
            { c0: '#d88a1a', c1: '#ffd84a', c2: '#ffffff', w: 0.15, d: 0.3, sar: 1 },
          );
        C.iz('kafa', { R: 1.4 });
        F.emit({ kind: 'parilti', p: D, c: '#ffd070', ck: '#ffffff', s: 1, s1: 3.2, life: 0.3 });
        C.patla(1.45, { sars: 0.3 });
        tween(0.25, k => (m.material.uniforms.er.value = k), E.lin).then(() => F.kill(m));
      },
      { f: yer },
    );
  },
  async safak_atilisi(C) {
    // ışık kuyruğuyla, ufuk çizgisi gibi
    const { F, a, D, dir } = C;
    C.muhur(1.4, 0.7);
    los(0.3, 0.3);
    aura(F, a.position, a.height, 'isik', 1, 0.4);
    C.topla(0.4, 1.9);
    await wait(0.42);
    const m = koy(
        F,
        new THREE.ConeGeometry(1, 3.2, 26, 8, true).rotateX(Math.PI / 2),
        akis({ c0: '#ff6a7a', c1: '#ffcf7a', c2: '#ffffff', add: 0.8, ns: [2, 0.6, 5, 1.2], ky: [0.3, -2.4, 0.6, -3.4], ke: [0, 0, 0.35, 0.02], dis: 0.12 }),
        C.A,
      ),
      r = 0.55 + a.radius;
    await C.atil(
      'dal',
      () => {
        F.kill(m);
        for (let i = 0; i < 9; i++) {
          const b = i * 0.698;
          F.emit({ kind: 'isin', p: V(D.x + Math.sin(b) * 1, D.y + Math.cos(b) * 1, D.z), rot: -b, c: i % 2 ? '#ffb8a0' : '#ffe8a0', s: 1.4, s1: 3, life: 0.45, a: 0.7 });
        }
        isin(F, D.clone().addScaledVector(dir, -1.4), D.clone().addScaledVector(dir, 3), { c0: '#ff7a6a', c1: '#ffd88a', c2: '#ffffff', w: 0.45, d: 0.4, sar: 3 });
        halka(F, C.ground, { ...C.rk, R: 3, d: 0.6, duvar: 1 });
        C.patla(2, { sars: 0.42 });
        los(0, 0.7);
      },
      {
        d: 0.17,
        yay: 0.1,
        f: () => {
          m.position.copy(C.B.mid(C.s)).addScaledVector(dir, 0.3);
          m.lookAt(D);
          m.scale.setScalar(r);
        },
      },
    );
  },
  async bin_fener(C) {
    // yüzlerce kâğıt fener döne döne toplanır, sonra hep birden çarpar
    const { F, D, ground } = C;
    C.oynat('gok');
    los(0.6, 0.35);
    C.muhur(1.7, 1.5);
    sfx('fener');
    const L = Array.from({ length: 24 }, (_, i) => ({ a: i * 2.4, r: rnd(1.3, 2.9), y: rnd(0.3, 2.6), h: rnd(2, 3.6), s: rnd(0.35, 0.65), q: V(0, 0, 0) }));
    isikVer(ust(D, 0.8), '#ffc060', 2, 8, 1.4);
    await tween(
      0.85,
      k => {
        const e = Math.min(1, k * 2.4);
        for (const f of L) {
          const b = f.a + k * f.h;
          f.q.set(D.x + Math.sin(b) * f.r, D.y + f.y * (0.2 + 0.8 * e) - 0.5, D.z + Math.cos(b) * f.r * 0.8);
          F.emit({ kind: 'fener', p: f.q, c: '#ffb45a', ck: '#fffbe0', s: f.s * e, life: 0.045, rot: Math.sin(b * 2) * 0.15, add: 0.3, fl: 1, fin: 0.01 });
          if (R() < 0.12) F.emit({ kind: 'glow', p: f.q, c: '#ffb040', s: 0.9, s1: 0.2, life: 0.4, a: 0.5 });
        }
      },
      E.lin,
    );
    sfx('at');
    for (const f of L) {
      const p = f.q.clone(),
        t = kuyruk(F, { w: 0.11, c: '#ffb040', ck: '#fffbe0', n: 9 }),
        q = V(0, 0, 0);
      tween(0.2, k => t.ekle(q.lerpVectors(p, D, k * k)), E.lin).then(() => t.bit(0.12));
    }
    await wait(0.2);
    sfx('fener_son');
    isin(F, ground, ust(ground, 6), { c0: '#ff9a3a', c1: '#ffe08a', c2: '#ffffff', w: 0.65, d: 0.6, sar: 4 });
    halka(F, ground, { c0: '#ff8a2a', c1: '#ffe08a', c2: '#ffffff', R: 3.6, d: 0.7, duvar: 1.2 });
    C.patla(2.4, { sars: 0.5 });
    los(0, 0.9);
  },
  async gokkusagi(C) {
    C.oynat('halka');
    C.muhur(1.2, 0.9);
    await wait(0.24);
    const { F, A, D, side } = C,
      K = ['#ff5a6a', '#ff9a4a', '#ffe04a', '#6ae07a', '#5ac8ff', '#6a7aff', '#c07aff'],
      a = C.yerdeki(A.clone().addScaledVector(C.dir, 0.3));
    sfx(C.snd);
    C.d.anim.play('girdap');
    // yedi renk kemer olup hedefe iner
    const L = K.map((c, i) => kuyruk(F, { w: 0.13, c, ck: '#ffffff', n: 34, gz: 0, ic: 0.12, add: 0.45, a: 0.95 })),
      q = V(0, 0, 0);
    await tween(
      0.46,
      k => {
        L.forEach((h, i) => {
          q.lerpVectors(a, D, k);
          q.y += Math.sin(k * 3.14) * (2.9 - i * 0.17) + (1 - k) * 0.2;
          q.addScaledVector(side, 0.001 * i);
          h.ekle(q);
        });
        F.emit({ kind: 'yildiz8', n: 2, p: q, r: 0.4, c: K, s: [0.15, 0.35], life: 0.4 });
      },
      E.lin,
    );
    L.forEach((h, i) => h.bit(0.4 + i * 0.03));
    for (let i = 0; i < 7; i += 2) halka(F, C.ground, { c0: K[i], c1: K[i], c2: '#ffffff', R: 1.5 + i * 0.22, d: 0.45 + i * 0.03, duvar: 0.8 });
    F.emit({ kind: 'pul', n: 22, p: D, r: 0.3, sp: [1.4, 4], v: [0, 1, 0], c: K, s: [0.14, 0.3], life: [0.7, 1.3], g: 1, drag: 2, spin: [-5, 5], add: 0.4 });
    C.patla(1.55);
  },
  async renk_cumbusu(C) {
    C.oynat('halka');
    await wait(0.26);
    const { F, ground, D } = C,
      K = ['#ff7a9c', '#ffd24a', '#7ae08a', '#6ac8ff', '#c08aff'];
    C.d.anim.play('girdap');
    sfx(C.snd);
    muhur(F, ground, 'semse', { c: '#ffc6dc', ck: '#ffffff', R: 1.8, d: 0.8, ac: 0.3, don: 4 });
    for (let i = 0; i < 5; i++) {
      const b = i * 1.257,
        q = V(D.x + Math.sin(b) * 1.1, D.y + 0.3 + (i % 2) * 0.5, D.z + Math.cos(b) * 0.8);
      sfx('boncuk', { r: 0.9 + i * 0.15 });
      F.emit({ kind: 'carpma', p: q, c: K[i], ck: '#ffffff', s: 0.5, s1: 1.7, life: 0.2 });
      F.emit({
        kind: i % 2 ? 'star' : 'pul',
        n: 14,
        p: q,
        r: 0.1,
        sp: [1.4, 3.4],
        c: [K[i], '#ffffff'],
        s: [0.14, 0.32],
        life: [0.5, 1],
        g: 2,
        drag: 1.6,
        spin: [-5, 5],
        add: 0.6,
      });
      halka(F, q, { c0: K[i], c1: K[i], c2: '#ffffff', R: 1, d: 0.35, yuz: C.kam });
      await wait(0.085);
    }
    C.patla(1.25);
  },
  async gunes_halkasi(C) {
    C.oynat('gok');
    const { F, D, ground } = C;
    los(0.45, 0.35);
    C.muhur(1.5, 1.2);
    sfx('dol');
    const p = ust(D, 3);
    for (let i = 0; i < 3; i++)
      muhur(F, ust(D, 3.4 - i * 0.8), i === 1 ? 'semse' : 'isik', {
        c: '#ffd76a',
        ck: '#ffffff',
        R: 2.1 - i * 0.42,
        d: 0.9 - i * 0.1,
        ac: 0.35,
        don: i % 2 ? -3.4 : 3.4,
        duz: 1,
      });
    const g = top(F, p, { c0: '#ff9a3a', c1: '#ffe08a', c2: '#ffffff', R: 0.05 });
    F.stream(0.6, 40, () => ({
      kind: 'pul',
      p: V(D.x + rnd(-2, 2), D.y + rnd(0, 3), D.z + rnd(-1, 1)),
      v: [0, 0.8, 0],
      c: ['#ffe08a', '#ffffff'],
      s: [0.08, 0.2],
      life: 0.7,
      spin: 4,
    }));
    await tween(0.58, k => g.scale.setScalar(0.05 + 0.6 * k));
    g.sil();
    sfx(C.snd);
    isikVer(D, '#ffe08a', 2.6, 9, 1);
    isin(F, ust(D, 7), ground, { c0: '#ff7a2a', c1: '#ffcc4a', c2: '#fff6d8', w: 0.7, d: 0.7, sar: 5, add: 0.85 });
    halka(F, ground, { ...C.rk, R: 3.4, d: 0.7, duvar: 1.3 });
    await wait(0.14);
    C.patla(2, { ses: 0, sars: 0.42 });
    los(0, 0.8);
  },
  async fener_yagmuru(C) {
    // gökten yanan fenerler yağar
    C.oynat('gok');
    const { F, D } = C;
    los(0.55, 0.35);
    C.muhur(1.6, 1.4);
    C.gokMuhur(ust(D, 3.6), 2.1, 1.1, { duz: 1, dik: null });
    C.topla(0.36, 1.6);
    sfx('fener');
    F.stream(1, 16, () => ({
      kind: 'fener',
      p: V(D.x + rnd(-3, 3), D.y + rnd(2, 3.6), D.z - rnd(0.6, 2)),
      v: [0, -0.8, 0],
      c: '#ffb45a',
      ck: '#fffbe0',
      s: [0.25, 0.45],
      life: 1.2,
      rot: rnd(-0.1, 0.1),
      add: 0.2,
    }));
    await wait(0.44);
    await C.dusur(9, 0.075, {
      ag: son => nesne(F, 'fener', D, { c0: '#c0501a', c1: '#ffc05a', c2: '#ffffff', isi: 1.4, R: son ? 1.3 : 0.75 }),
      don: 3,
      b: 2.4,
      f: q => F.emit({ kind: 'alev', p: q, r: 0.1, c: ['#ffc05a', '#ff9a3a'], ck: '#fffbe0', s: [0.3, 0.55], life: 0.3, add: 0.6 }),
    });
    halka(F, C.ground, { c0: '#ff8a2a', c1: '#ffe08a', c2: '#ffffff', R: 3.4, d: 0.7, duvar: 1.2 });
    los(0, 0.8);
  },
  async dilek(C) {
    // kayan yıldız
    const { F, A, alt, a } = C,
      p = ust(A, 1.1),
      h = kuyruk(F, { w: 0.2, c: '#ffe08a', n: 20 }),
      q = V(0, 0, 0),
      s = p.clone().add(V(C.s ? 2.6 : -2.6, 2.4, -1));
    C.muhur(1.1, 0.8);
    sfx('isilti');
    await tween(
      0.36,
      k => {
        h.ekle(q.lerpVectors(s, p, k));
        F.emit({ kind: 'star', n: 2, p: q, r: 0.1, c: C.L.c, s: [0.15, 0.4], life: 0.5, spin: 3 });
      },
      E.lin,
    );
    h.bit();
    F.emit({ kind: 'parilti', p, c: '#ffe08a', ck: '#ffffff', s: 1, s1: 3, life: 0.4 });
    F.emit({ kind: 'star', n: 16, p, r: 0.2, sp: [0.8, 2.4], v: [0, -0.4, 0], c: C.L.c, s: [0.16, 0.36], life: [0.7, 1.2], g: 1.2, drag: 1.4, spin: 3 });
    halka(F, alt, { ...C.rk, R: 1.8, d: 0.5, duvar: a.height * 0.8 });
    await wait(0.2);
  },
  async sifa_isigi(C) {
    const { F, a, A, alt } = C,
      h = a.height * a.scale.y;
    C.muhur(1.3, 0.9);
    isikVer(A, '#ffe6a0', 1.6, 5, 0.9);
    isin(F, ust(A, 5), alt, { c0: '#ff9a4a', c1: '#ffd66a', c2: '#fff6d0', w: Math.min(0.62, a.radius + 0.12), d: 0.75, sar: 3, a: 0.5, ica: 0.22, add: 0.5 });
    F.stream(0.6, 34, () => ({
      kind: ['heart', 'star', 'pul'][(R() * 3) | 0],
      p: V(alt.x, alt.y + R() * h, alt.z),
      r: a.radius + 0.4,
      v: [0, 1, 0],
      c: ['#ffe08a', '#ffc6dc', '#ffffff'],
      s: [0.14, 0.32],
      life: [0.7, 1.1],
      rot: 0,
    }));
    await wait(0.55);
  },
  async nazar_degmesi(C, D) {
    // mavi nazar açılır, kem göz değer
    const { F } = C,
      p = ust(D, C.boy * 0.55 + 0.95);
    sfx('boncuk');
    const g = nesne(F, 'nazar', p, { c0: '#0a2a9a', c1: '#2a6af0', c2: '#ffffff', isi: 0.3, R: 0.05 }),
      k0 = [
        ['#ffffff', 0.62],
        ['#8ad0ff', 0.42],
        ['#0a1230', 0.2],
      ].map(([c, r], i) => {
        const m = koy(F, new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: c }), p, 8 + i);
        m.scale.setScalar(0.05);
        return m;
      }),
      yer = s => {
        g.scale.setScalar(s);
        g.lookAt(C.kam);
        const o = C.kam.clone().sub(p).normalize();
        k0.forEach((m, i) => {
          m.scale.setScalar(s);
          m.position.copy(p).addScaledVector(o, (0.12 + i * 0.02) * s + 0.02);
          m.lookAt(C.kam);
        });
      };
    await tween(0.36, k => yer(0.05 + 0.75 * k), E.out);
    F.emit({ kind: 'ring', p, c: '#6ab0ff', s: 1, s1: 3, life: 0.4 });
    F.stream(0.3, 24, () => ({ kind: 'kivil', p, r: 0.3, v: [0, -3.4, 0], c: ['#6ab0ff', '#ffffff'], s: 0.07, life: 0.4, uz: 0.09 }));
    await wait(0.28);
    tween(0.25, k => yer(0.8 * (1 - k) + 0.01)).then(() => {
      F.kill(g);
      k0.forEach(m => F.kill(m));
    });
  },
  // ================= hayalet =================
  async puf(C) {
    await solu(C, 0.28, 46, () => ({ kind: 'sis', c: C.L.c, ck: '#ffffff', s: 0.2, s1: 0.95, add: 0.6, spin: 2 }));
    hayaletcik(C.F, { p: C.D, v: [0, 1.4, 0], s: 0.4, s1: 1, life: 0.6 });
    C.patla(0.75, { ses: 0 });
  },
  async gorunmez_tokat(C) {
    // saldıran görünmez olur, koca bir el izi belirir
    const e = gorun(C),
      { F, a, D } = C;
    await eri(a, e, 0.92, 0.2);
    await C.atil('pence', async () => {
      eri(a, 0.92, e, 0.25);
      C.kapan = null;
      const m = muhur(F, D, 'pati', { c: '#8fb4ff', ck: '#ffffff', R: 1.25, d: 0.25, ac: 0.08, dik: C.kam, rot: C.s ? 0.5 : -0.5 });
      void m;
      C.iz('tokat', { R: 1.4, renk: HAY });
      C.patla(1.2);
    });
  },
  async icinden_gecis(C) {
    // hayal olup hedefin içinden geçer
    const { F, a, d, D, dir, kam } = C,
      e = gorun(C),
      st = a.position.clone(),
      son = d.position.clone().addScaledVector(dir, 1.5),
      h = kuyruk(F, { w: 0.45, c: '#5a84ff', ck: '#e0eeff', n: 16 });
    await eri(a, e, 0.55, 0.2);
    sfx('atil');
    a.anim.play('attack', null, { tur: 'firil' });
    await tween(
      0.24,
      k => {
        a.position.lerpVectors(st, son, k);
        h.ekle(C.B.mid(C.s));
        F.emit({ kind: 'sis', p: C.B.mid(C.s), r: 0.2, c: C.L.c, s: 0.6, s1: 1.1, life: 0.4, spin: 2 });
      },
      E.lin,
    );
    h.bit();
    hayaletcik(F, { p: D, v: [dir.x * 2.4, 0.4, dir.z * 2.4], s: 1.2, s1: 1.6, life: 0.4 });
    kesik(F, D, kam, { ...HAY, R: 1.5, rot: C.s ? -1.2 : 1.2, ters: C.s, d: 0.34 });
    C.patla(1);
    C.kapan = null;
    (async () => {
      await wait(0.2);
      await eri(a, 0.55, 1, 0.12);
      a.position.copy(st);
      await eri(a, 1, e, 0.25);
    })();
  },
  async mavi_alaz(C) {
    C.muhur(1.1, 0.8);
    const { F, D } = C,
      B = { c0: '#1424a0', c1: '#4a8aff', c2: '#e8f6ff' },
      s = solu(
        C,
        0.52,
        85,
        () =>
          R() < 0.8
            ? { kind: 'alev', c: ['#4a7aff', '#6fa8ff', '#5a5af0'], ck: '#eafaff', c1: '#1a1a80', s: 0.25, s1: 1.2, add: 0.6 }
            : { kind: 'dot', c: '#cfe4ff', s: [0.05, 0.12], tb: 6 },
        { isik: 1.6 },
      );
    await wait(0.5);
    isin(F, C.agiz(), D, { ...B, w: 0.18, d: 0.45, sar: 2, a: 0.75 });
    await s;
    for (let i = 0; i < 6; i++) {
      const b = i * 1.047;
      F.emit({
        kind: 'alev',
        n: 2,
        p: V(C.ground.x + Math.sin(b) * 0.9, C.ground.y + 0.3, C.ground.z + Math.cos(b) * 0.7),
        c: '#4a7aff',
        ck: '#eafaff',
        s: 0.6,
        s1: 0.9,
        v: [0, 0.8, 0],
        life: 0.7,
        add: 0.6,
      });
    }
    C.patla(1.3, { ses: 0 });
  },
  async bobo(C) {
    // çevresinde hayaletçikler döner, hep birden "bö!" der
    C.oynat('halka');
    await wait(0.26);
    const { F, D } = C;
    C.d.anim.play('girdap');
    const q = V(0, 0, 0);
    sfx('lanet', { g: 0.5 });
    await tween(
      0.5,
      k => {
        for (let i = 0; i < 5; i++) {
          const b = i * 1.257 + k * 5.5;
          q.set(D.x + Math.sin(b) * 1.25, D.y + 0.25 + Math.sin(b * 2) * 0.2, D.z + Math.cos(b) * 0.95);
          hayaletcik(F, { p: q, s: 0.62 * Math.min(1, k * 4), life: 0.045, rot: Math.sin(b * 2) * 0.2, fl: 1, fin: 0.01 });
          if (R() < 0.3) F.emit({ kind: 'sis', p: q, c: C.L.c, s: 0.3, s1: 0.6, life: 0.35, a: 0.6 });
        }
      },
      E.lin,
    );
    hayaletcik(F, { p: D.clone().add(C.kam.clone().sub(D).normalize().multiplyScalar(0.8)), s: 0.8, s1: 3, life: 0.4, rot: 0, a: 0.75 });
    halka(F, D, { ...HAY, R: 1.8, d: 0.4, yuz: C.kam });
    C.patla(1.05);
  },
  async sis_dugumu(C) {
    // sisten şeritler hedefi düğümler ve sıkar
    C.oynat('halka');
    C.muhur(1.2, 0.9);
    await wait(0.26);
    const { F, D, ground, boy, d } = C;
    C.d.anim.play('girdap');
    sfx(C.snd);
    const S = [],
      r0 = 0.6 + d.radius * 0.8;
    for (let i = 0; i < 5; i++) {
      const P = [];
      for (let j = 0; j <= 40; j++) {
        const b = (j / 40) * 6.283,
          y = Math.sin(b * 2 + i * 1.3) * 0.32 * boy;
        P.push(V(Math.sin(b + i * 1.26) * r0, y, Math.cos(b + i * 1.26) * r0));
      }
      const m = serit(F, [{ P, w0: 0.13, w1: 0.13 }], { c: ['#5a84ff', '#8fd0ff', '#4a6cf0'][i % 3], ck: '#f0f6ff', gz: 0.5, add: 0.6 });
      m.position.copy(D);
      S.push(m);
    }
    F.stream(0.55, 44, () => C.girdapta('sis', 'dot', { s: [0.4, 0.8] }));
    await tween(
      0.56,
      k =>
        S.forEach((m, i) => {
          const e = Math.min(1, k * 3),
            q = (1.9 - 0.9 * e) * (k > 0.72 ? 1 - (k - 0.72) * 1.7 : 1);
          m.scale.set(q, 1, q);
          m.rotation.set(Math.sin(i * 2) * 0.35, k * (i % 2 ? 7 : -7), Math.cos(i * 2) * 0.35);
          m.material.uniforms.a.value = e;
        }),
      E.lin,
    );
    S.forEach(m =>
      tween(
        0.2,
        k => {
          m.scale.multiplyScalar(1 + k * 0.12);
          m.material.uniforms.a.value = 1 - k;
        },
        E.lin,
      ).then(() => F.kill(m)),
    );
    void ground;
    C.patla(1.5);
  },
  async ters_kose(C) {
    // bir kapıdan girer, hedefin arkasındaki kapıdan çıkar
    const { F, a, d, D, dir, kam } = C,
      e = gorun(C),
      st = a.position.clone(),
      ry = a.rotation.y,
      k1 = C.B.mid(C.s).clone().addScaledVector(dir, 0.2),
      q = C.yerdeki(d.position.clone().addScaledVector(dir, 1.1 + d.radius)),
      kp = p => {
        muhur(F, ust(p, 0), 'kapi', { c: '#6f94ff', ck: '#ffffff', R: 1.15, d: 0.42, ac: 0.15, dik: kam, rot: 0 });
        F.emit({ kind: 'sis', n: 6, p, r: 0.5, c: C.L.c, s: 0.6, s1: 1.2, life: 0.5, spin: 2 });
      };
    kp(k1);
    sfx('kapi');
    await eri(a, e, 1, 0.26);
    kp(ust(q, 0.9));
    sfx('kapi');
    a.position.set(q.x, d.position.y, q.z);
    a.rotation.y = ry + Math.PI;
    await wait(0.16);
    a.anim.speed = 0;
    a.anim.play('attack', null, { tur: 'firil' });
    await eri(a, 1, e, 0.14);
    for (const s of [0.3, 2, -1.2]) kesik(F, D, kam, { ...HAY, R: 1.5, rot: s, d: 0.34 });
    C.patla(1.5, { sars: 0.28 });
    C.kapan = null;
    (async () => {
      await wait(0.24);
      await eri(a, e, 1, 0.12);
      a.position.copy(st);
      a.rotation.y = ry;
      await eri(a, 1, e, 0.22);
    })();
  },
  async gece_treni(C) {
    // hayalet tren gecenin içinden çıkıp geçer
    const { F, side, ground, D } = C;
    C.oynat('gok');
    los(0.6, 0.35);
    C.muhur(1.4, 1.1);
    const s = C.s ? -1 : 1,
      on = V(side.x, 0, side.z).normalize(),
      yon = on.x * s > 0 ? on : on.clone().negate();
    // ray: kameraya göre soldan sağa, hedefin içinden
    const sag = V(1, 0, 0).applyQuaternion(G.cam.quaternion).setY(0).normalize(),
      y = sag.multiplyScalar(s),
      a = ground.clone().addScaledVector(y, -9.5),
      b = ground.clone().addScaledVector(y, 11);
    void yon;
    const L = [];
    for (const k of [-0.42, 0.42]) {
      const P = [],
        w = V(-y.z, 0, y.x).multiplyScalar(k);
      for (let i = 0; i <= 14; i++)
        P.push(
          C.yerdeki(
            a
              .clone()
              .lerp(b, i / 14)
              .add(w),
          ).add(V(0, 0.05, 0)),
        );
      L.push({ P, w0: 0.05, w1: 0.05 });
    }
    const ray = serit(F, L, { c: '#5a84ff', ck: '#e0eeff', add: 0.8 }),
      m = hayal(F, 'tren', a, { R: 1.35, c: '#3a64ff', k: '#e8f2ff' });
    ray.material.uniforms.a.value = 0;
    tween(0.3, k => (ray.material.uniforms.a.value = k * 0.8));
    m.lookAt(a.clone().add(y));
    m.position.y = ground.y;
    sfx('gurle', { g: 0.6 });
    await wait(0.3);
    sfx('gurle');
    sfx(C.snd);
    let vur = 0,
      coz;
    const oldu = new Promise(r => (coz = r));
    tween(
      0.95,
      k => {
        m.position.lerpVectors(a, b, k);
        m.position.y = ground.y + Math.abs(Math.sin(k * 50)) * 0.03;
        const p = m.position;
        F.emit({
          kind: 'sis',
          p: V(p.x + y.x * 1.2, p.y + 2.5, p.z + y.z * 1.2),
          v: [-y.x * 2, 1, -y.z * 2],
          c: C.L.c,
          ck: '#ffffff',
          s: 0.6,
          s1: 1.7,
          life: 0.8,
          a: 0.8,
          spin: 1,
        });
        F.emit({ kind: 'glow', p: V(p.x + y.x * 1.95, p.y + 1.4, p.z + y.z * 1.95), c: '#fff0b0', s: 1.5, life: 0.05, fl: 1, fin: 0.01 });
        F.emit({
          kind: 'kivil',
          n: 2,
          p: V(p.x, p.y + 0.1, p.z),
          r: 0.5,
          sp: [0.5, 2],
          v: [-y.x * 3, 1, -y.z * 3],
          c: ['#8fd0ff', '#ffffff'],
          s: 0.07,
          life: 0.4,
          g: 5,
          uz: 0.06,
        });
        G.shake = Math.max(G.shake, 0.14);
        if (!vur && k > 0.4) {
          vur = 1;
          coz();
        }
        m.material.uniforms.er.value = k > 0.72 ? (k - 0.72) * 3.6 : 0;
        ray.material.uniforms.a.value = k > 0.7 ? 0.8 * (1 - (k - 0.7) / 0.3) : 0.8;
      },
      E.lin,
    ).then(() => {
      F.kill(m);
      F.kill(ray);
    });
    await oldu;
    halka(F, D, { ...HAY, R: 2.4, d: 0.5, yuz: C.kam });
    C.patla(2.1, { sars: 0.5 });
    los(0, 0.9);
  },
  async perili_konak(C) {
    // hedefin ardında perili konak belirir, pencereleri yanar, hayaletçikler üşüşür
    C.oynat('gok');
    const { F, D, ground, kam } = C;
    los(0.55, 0.35);
    C.muhur(1.2, 0.9);
    const o = D.clone().sub(kam).setY(0).normalize(),
      p = C.yerdeki(ground.clone().addScaledVector(o, 1.5 + C.d.radius)),
      m = hayal(F, 'konak', p, { R: 1.55, c: '#2a44c8', k: '#c8d8ff', er: 1 });
    m.lookAt(kam.x, p.y, kam.z);
    sfx('kapi');
    F.stream(0.5, 24, () => ({ kind: 'sis', p, r: 1.4, flat: 1, v: [0, 0.7, 0], c: C.L.c, s: 0.6, s1: 1.4, life: 0.8, spin: 1 }));
    await tween(0.42, k => (m.material.uniforms.er.value = 1 - k * 1.1), E.lin);
    const Q = [
      [-0.62, 1.32],
      [0.62, 1.32],
      [0, 1.32],
      [-0.5, 0.52],
      [0.5, 0.52],
    ].map(([x, y]) => m.localToWorld(V(x, y, 0.95)));
    for (const q of Q) F.emit({ kind: 'glow', p: q, c: '#ffd070', ck: '#ffffff', s: 0.8, life: 0.75, fl: 1, fin: 0.1 });
    sfx(C.snd);
    await Promise.all(
      Q.map(async (q, i) => {
        await wait(i * 0.05);
        const r = V(0, 0, 0);
        await tween(
          0.3,
          k => {
            r.lerpVectors(q, D, k).y += Math.sin(k * 3.14) * 0.6;
            hayaletcik(F, { p: r, s: 0.35 + k * 0.5, life: 0.045, fl: 1, fin: 0.01, rot: Math.sin(k * 9 + i) * 0.3 });
            if (R() < 0.5) F.emit({ kind: 'sis', p: r, c: C.L.c, s: 0.35, s1: 0.7, life: 0.4 });
          },
          E.lin,
        );
        if (i < 4) burst(F, D, 'hayalet', 0.35);
      }),
    );
    C.patla(1.6, { sars: 0.3 });
    los(0, 0.8);
    tween(0.5, k => (m.material.uniforms.er.value = -0.1 + k * 1.2), E.lin).then(() => F.kill(m));
  },
  async bin_adim(C) {
    // görünmez kalabalığın ayak izleri dört yandan gelir, hedefi çiğneyip geçer
    C.oynat('yer');
    const { F, ground, D } = C;
    los(0.55, 0.35);
    C.muhur(1.7, 1.6);
    await wait(0.26);
    for (let i = 0; i < 6; i++) {
      const b = i * 1.047 + 0.3;
      for (let j = 0; j < 5; j++)
        wait(j * 0.1 + (i % 3) * 0.03).then(() => {
          const r = 3.3 - j * 0.68,
            x = (j % 2 ? 1 : -1) * 0.16,
            q = C.yerdeki(V(ground.x + Math.sin(b) * r + Math.cos(b) * x, 0, ground.z + Math.cos(b) * r - Math.sin(b) * x));
          muhur(F, q, 'izler', { c: '#7aa0ff', ck: '#ffffff', R: 0.36, d: 0.7, ac: 0.05, add: 0.7, rot: -b, isi: 0.8 });
          F.emit({ kind: 'sis', p: q, c: C.L.c, s: 0.2, s1: 0.7, v: [0, 0.8, 0], life: 0.5 });
          if (i % 2) sfx('adim', { g: 1.4 });
        });
    }
    G.shake = 0.12;
    await wait(0.6);
    // ağırlık çöker
    for (let i = 0; i < 5; i++) {
      F.emit({
        kind: 'ayak',
        p: D.clone().add(V(rnd(-0.6, 0.6), rnd(0.2, 0.9), 0.4)),
        v: [0, -3, 0],
        c: '#8fb4ff',
        ck: '#ffffff',
        s: rnd(0.8, 1.3),
        life: 0.22,
        rot: rnd(-0.3, 0.3),
        fl: 1,
      });
      sfx('vurus', { g: 0.6 });
      halka(F, ground, { ...HAY, R: 1.4 + i * 0.4, d: 0.36 });
      G.shake = 0.18 + i * 0.05;
      await wait(0.07);
    }
    sfx('gurle');
    halka(F, ground, { ...HAY, R: 3.6, d: 0.7, duvar: 1.4 });
    F.stream(0.3, 40, () => ({
      kind: 'hayaletcik',
      p: ground,
      r: 1.4,
      flat: 1,
      v: [0, 3, 0],
      c: '#c8dcff',
      s: [0.3, 0.6],
      s1: 0.2,
      life: 0.7,
      rot: 0,
      add: 0.2,
      a: 0.7,
    }));
    C.patla(2.4, { sars: 0.55 });
    los(0, 0.9);
  },
  async hatira_seli(C) {
    // solmuş hatıra kartlarından bir sel
    C.oynat('dalga');
    const { F, a, d, dir, side } = C;
    los(0.45, 0.3);
    C.muhur(1.7, 1.4, { ad: 'hayalet' });
    C.topla(0.4, 1.8);
    await wait(0.44);
    sfx('ani_ac');
    sfx(C.snd);
    for (let i = 0; i < 2; i++) {
      dalga(
        F,
        a.position.clone().addScaledVector(dir, 0.2),
        d.position.clone().addScaledVector(dir, 2.2),
        { c0: '#18288a', c1: '#6a94ff', c2: '#f0f6ff', en: 1.2, boy: 1.2 + i * 0.35 + C.boy * 0.25, d: 0.85, add: 0.35 },
        (c, k, h) => {
          for (let j = 0; j < 2; j++)
            F.emit({
              kind: 'kart',
              p: c
                .clone()
                .addScaledVector(side, rnd(-2, 2))
                .add(V(0, rnd(0.2, 1.6) * h, 0)),
              v: [dir.x * 4.4, rnd(0.4, 2), dir.z * 4.4],
              c: ['#fff4e0', '#e0ecff', '#ffe8c8'],
              ck: '#ffffff',
              s: [0.22, 0.44],
              life: 0.7,
              spin: [-6, 6],
              add: 0,
              g: 1.6,
            });
          if (R() < 0.6) F.emit({ kind: 'sis', p: c, r: 1.5, c: C.L.c, s: 0.6, s1: 1.4, life: 0.5, a: 0.6 });
        },
      );
      await wait(0.12);
    }
    await wait(0.44);
    F.emit({
      kind: 'kart',
      n: 18,
      p: C.D,
      r: 0.5,
      sp: [1.4, 4],
      v: [0, 1.6, 0],
      c: ['#fff4e0', '#e0ecff'],
      s: [0.24, 0.46],
      life: [0.9, 1.6],
      g: 1.8,
      drag: 1.8,
      spin: [-6, 6],
      add: 0,
      tb: 4,
    });
    halka(F, C.ground, { ...HAY, R: 3.4, d: 0.7, duvar: 1.3 });
    C.patla(2.4, { sars: 0.5 });
    los(0, 0.9);
  },
  async on_ikinci_vurus(C) {
    // gökteki saat on ikiye gelir; son vuruşta yıkılır
    C.oynat('gok');
    const { F, D, ground, kam } = C,
      p = ust(D, 2.2);
    los(0.6, 0.35);
    C.muhur(1.4, 1.4);
    const m = muhur(F, p, 'saat', { c: '#6f94ff', ck: '#ffffff', R: 1.75, d: 1.15, ac: 0.35, dik: kam, rot: 0, isi: 1, add: 0.55, kap: 0.2 });
    // akrep ve yelkovan
    const kol = (w, L) => {
        const g = new THREE.PlaneGeometry(w, L).translate(0, L / 2 - 0.12, 0.02);
        const q = koy(F, g, new THREE.MeshBasicMaterial({ color: '#f0f6ff', transparent: true }), p, 8);
        q.quaternion.copy(m.quaternion);
        return q;
      },
      A = kol(0.12, 0.85),
      B = kol(0.08, 1.35),
      q0 = m.quaternion.clone(),
      dq = new THREE.Quaternion();
    for (let i = 0; i < 4; i++) {
      sfx('nota' + (3 - i), { g: 0.8 });
      const s = i / 4;
      F.emit({ kind: 'ring', p, c: '#8fb4ff', s: 2.4, s1: 4, life: 0.24, a: 0.6 });
      await tween(0.2, k => {
        const t = (s + k * 0.25) ** 1.3;
        A.quaternion.copy(q0).multiply(dq.setFromAxisAngle(V(0, 0, 1), (1 - t) * 2));
        B.quaternion.copy(q0).multiply(dq.setFromAxisAngle(V(0, 0, 1), (1 - t) * 14));
      });
    }
    sfx('gurle');
    sfx(C.snd);
    F.emit({ kind: 'parilti', p, c: '#a8c4ff', ck: '#ffffff', s: 1.4, s1: 4.6, life: 0.35 });
    await tween(
      0.14,
      k => {
        for (const x of [m, A, B]) x.position.y = p.y - k * k * 2;
      },
      E.lin,
    );
    F.kill(A);
    F.kill(B);
    isin(F, ust(D, 6.5), ground, { ...HAY, w: 0.6, d: 0.6, sar: 4, add: 0.6 });
    for (let i = 0; i < 12; i++) {
      const b = i * 0.5236;
      F.emit({
        kind: 'yildiz8',
        p: V(ground.x + Math.sin(b) * 1.6, ground.y + 0.25, ground.z + Math.cos(b) * 1.3),
        c: '#cfe0ff',
        s: 0.2,
        s1: 0.8,
        life: 0.5,
        delay: i * 0.02,
      });
    }
    halka(F, ground, { ...HAY, R: 3, d: 0.6, duvar: 1.2 });
    C.patla(2.1, { ses: 0, sars: 0.5 });
    los(0, 0.9);
  },
  async eski_ani(C) {
    const { F, a, A, alt } = C,
      h = a.height * a.scale.y;
    C.muhur(1.3, 0.9);
    sfx('ani_ac', { g: 0.6 });
    for (let i = 0; i < 7; i++)
      F.emit({
        kind: 'kart',
        p: V(alt.x + Math.sin(i * 0.9) * (a.radius + 0.6), alt.y + 0.1 + (i % 3) * 0.2, alt.z + Math.cos(i * 0.9) * (a.radius + 0.6)),
        v: [0, 1.2, 0],
        orb: 2.4,
        c: ['#fff4e0', '#ffe8c8', '#e0ecff'],
        ck: '#ffffff',
        s: 0.12,
        s1: 0.4,
        life: 1.1,
        delay: i * 0.05,
        rot: rnd(-0.25, 0.25),
        add: 0,
      });
    F.stream(0.6, 22, () => ({
      kind: R() < 0.5 ? 'heart' : 'dot',
      p: A,
      r: a.radius + 0.3,
      v: [0, 1, 0],
      c: ['#a8c4ff', '#ffe0b0'],
      s: [0.1, 0.26],
      life: 0.9,
      rot: 0,
      add: 0.4,
    }));
    halka(F, alt, { ...HAY, R: 1.7, d: 0.6, duvar: h * 0.6 });
    await wait(0.55);
  },
  async gorunmezlik(C) {
    const { F, a, A, alt } = C,
      e = gorun(C),
      h = a.height * a.scale.y;
    C.muhur(1.2, 0.8);
    F.emit({ kind: 'sis', n: 9, p: A, r: 0.5, c: C.L.c, s: 0.7, s1: 1.5, life: 0.7, spin: 2 });
    await eri(a, e, 0.9, 0.28);
    kubbe(F, A, { c: '#6f94ff', k: '#ffffff', R: Math.max(a.radius * a.scale.x, h * 0.55) * 1.35, d: 0.8 });
    await wait(0.12);
    C.kapan = null;
    eri(a, 0.9, e, 0.4);
    void alt;
    await wait(0.2);
  },
  async saklambac(C, D) {
    const { F, a } = C,
      e = gorun(C);
    F.emit({ kind: 'sis', n: 6, p: C.A, r: 0.4, c: C.L.c, s: 0.7, s1: 1.3, life: 0.5, spin: 2 });
    await eri(a, e, 1, 0.2);
    for (let i = 0; i < 4; i++) {
      hayaletcik(F, { p: D.clone().add(V([-1, 1, -0.6, 0.7][i], [0.2, 0.5, 0.9, 0][i], 0.3)), s: 0.3, s1: 0.8, life: 0.28, rot: 0, fl: 1 });
      sfx('boncuk', { r: 0.7 + i * 0.12 });
      await wait(0.1);
    }
    C.kapan = null;
    eri(a, 1, e, 0.25);
    halka(F, D, { ...HAY, R: 1.4, d: 0.4, yuz: C.kam });
    await wait(0.12);
  },
};
/** fırtına bulutu: hedefin üstünde döner, içinde şimşek çakar */
function bulut(C, p, d) {
  const { F } = C;
  F.stream(d, 40, () => ({
    kind: 'duman',
    p,
    r: 1.5,
    flat: 1,
    orb: 1.6,
    c: ['#3a3a4a', '#4a4658'],
    ck: '#9a94a8',
    s: 0.9,
    s1: 1.7,
    life: [0.5, 0.8],
    add: 0,
    a: 0.85,
    spin: [-0.5, 0.5],
  }));
  F.stream(d, 9, () => ({ kind: 'elektrik', p, r: 1.1, c: C.L.c, s: [0.8, 1.6], life: 0.1 }));
  F.stream(d, 6, () => ({ kind: 'glow', p, r: 0.9, c: '#ffe89a', s: [1.2, 2.2], life: 0.14, a: 0.6 }));
}
