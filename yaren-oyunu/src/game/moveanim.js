// Hareket görselleri: her element kendi parçacık diliyle konuşur
import * as THREE from 'three';
import { wait, tween, E, G } from '../core.js';
import { sfx } from '../audio.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const LOOK = {
  koz: { k: 'flame', k2: 'glow', c: ['#ffd05a', '#ff8a2e', '#ff5a2a'], c1: '#c22a1a', g: -1.6, hit: 'koz', col: '#ff7a2e', core: '#fff3b0' },
  su: { k: 'drop', k2: 'dot', c: ['#7fd4ff', '#3aa0f0', '#c8f2ff'], g: 6, hit: 'su', col: '#3aa8ff', core: '#e8fbff', add: false },
  yaprak: { k: 'leaf', k2: 'petal', c: ['#7fd45a', '#4aa84a', '#c9ee7a'], g: 1.5, hit: 'yaprak', col: '#6fd45a', core: '#f0ffc8', add: false },
  tas: { k: 'chip', k2: 'smoke', c: ['#c9a27a', '#a57f5c', '#8a6a50'], g: 9, hit: 'tas', col: '#e0b483', core: '#fff0d8', add: false },
  yel: { k: 'swirl', k2: 'slash', c: ['#d8fff6', '#9ff0e2', '#ffffff'], g: 0, hit: 'yel', col: '#8ff0e0', core: '#ffffff' },
  simsek: { k: 'bolt', k2: 'star', c: ['#fff59a', '#ffd52e', '#ffffff'], g: 0, hit: 'simsek', col: '#ffd52e', core: '#fffde0' },
  buz: { k: 'flake', k2: 'dot', c: ['#e8faff', '#a8e2ff', '#ffffff'], g: 1.2, hit: 'buz', col: '#9fdcff', core: '#ffffff' },
  golge: { k: 'smoke', k2: 'glow', c: ['#8a5cff', '#5a34c0', '#c98cff'], c1: '#2a1460', g: -0.6, hit: 'golge', col: '#9a62ff', core: '#f0d8ff' },
  hayalet: { k: 'smoke', k2: 'dot', c: ['#3f6cff', '#2a48c8', '#58b8e8'], c1: '#0e1650', g: -0.9, hit: 'golge', col: '#5a86ff', core: '#bcd8ff' },
  isik: { k: 'star', k2: 'glow', c: ['#fff6c8', '#ffe08a', '#ffc6dc'], g: -0.3, hit: 'isik', col: '#ffe6a0', core: '#ffffff' },
};
export function burst(F, p, el, big = 1) {
  const L = LOOK[el];
  F.emit({
    kind: L.k,
    n: (14 * big) | 0,
    p,
    r: 0.15,
    sp: [1.6, 4.2 * Math.sqrt(big)],
    c: L.c,
    c1: L.c1,
    s: [0.22, 0.48 * big],
    life: [0.35, 0.75],
    g: L.g,
    drag: 2.4,
    spin: [-7, 7],
    add: L.add,
  });
  F.emit({ kind: L.k2, n: (8 * big) | 0, p, r: 0.1, sp: [0.8, 2.6], c: L.c, s: [0.12, 0.34], life: [0.3, 0.8], g: L.g * 0.5, drag: 1.5, add: L.add });
  F.emit({ kind: 'glow', n: 1, p, c: L.col, s: 0.9 * big ** 0.6, s1: 2.5 * big ** 0.6, life: 0.26, a: 0.6, fin: 0.05 });
  F.emit({ kind: 'star', n: 1, p, c: L.core, s: 1.9 * big ** 0.5, s1: 0.3, life: 0.2, fin: 0.02, a: 0.85 });
}
export function charge(F, p, el, d = 0.5, R = 1.3) {
  const L = LOOK[el];
  F.stream(d, 46, () => {
    const a = Math.random() * 6.28,
      b = Math.random() * 2 - 0.7,
      q = V(p.x + Math.sin(a) * R, p.y + b * R * 0.7, p.z + Math.cos(a) * R);
    return { kind: L.k2, p: q, v: [(p.x - q.x) * 2.4, (p.y - q.y) * 2.4, (p.z - q.z) * 2.4], c: L.c, s: [0.12, 0.3], s1: 0.04, life: 0.4, spin: 4, add: L.add };
  });
  F.emit({ kind: 'glow', p, c: L.col, s: 0.3, s1: 1.7, life: d, a: 0.7, fin: 0.8 });
}
export function aura(F, p, h, el, up = 1, d = 0.7) {
  const L = LOOK[el];
  F.stream(d, 60, () => {
    const a = Math.random() * 6.28,
      r = 0.5 + h * 0.28;
    return {
      kind: up > 0 ? L.k2 : 'smoke',
      p: V(p.x + Math.sin(a) * r, p.y + (up > 0 ? 0.05 : h), p.z + Math.cos(a) * r),
      v: [0, up * (1.3 + Math.random() * 1.6), 0],
      c: up > 0 ? L.c : ['#5a34a0', '#3a2470'],
      s: [0.14, 0.34],
      life: [0.45, 0.85],
      orb: 2 * up,
      add: up > 0 ? L.add : false,
      a: up > 0 ? 1 : 0.6,
    };
  });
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
/** B: {F, A:[aktörler], home, H(s)}; vuruş anında çözülür */
export async function strike(B, s, m) {
  const F = B.F,
    a = B.A[s],
    d = B.A[1 - s],
    el = m.el,
    L = LOOK[el],
    A = B.mid(s),
    D = B.mid(1 - s),
    ground = V(d.position.x, d.position.y + 0.04, d.position.z),
    dir = D.clone().sub(A).setY(0).normalize(),
    side = V(dir.z, 0, -dir.x);
  const snd = 's_' + el;
  const muzzle = () =>
    A.clone()
      .addScaledVector(dir, 0.45 * a.scale.x + a.radius * 0.4)
      .add(V(0, a.height * 0.12, 0));
  if (m.an === 'vur' || m.an === 'kes') {
    // hazırlık (geriye toplanır) → atılma → vuruş → takip → sıçrayarak dönüş
    const kes = m.an === 'kes',
      st = a.position.clone(),
      to = d.position.clone().addScaledVector(dir, -(0.5 + d.radius * 0.7 * d.scale.x + a.radius * 0.5 * a.scale.x));
    a.anim.speed = 0;
    a.anim.play('attack', null, { tur: kes ? 'kes' : vurusTuru(a.anim, m) });
    await wait(0.19);
    sfx('atil');
    const tr = F.stream(0.24, 70, () => ({ kind: kes ? L.k2 : L.k, p: B.mid(s), r: 0.3, c: L.c, s: [0.15, 0.4], life: 0.35, add: L.add }));
    F.emit({
      kind: 'smoke',
      n: 5,
      p: V(st.x, st.y + 0.06, st.z),
      r: 0.25,
      v: [-dir.x * 1.2, 0.35, -dir.z * 1.2],
      c: '#e8dcc4',
      s: 0.2,
      s1: 0.6,
      life: 0.45,
      a: 0.5,
      add: false,
    });
    await tween(
      0.2,
      k => {
        a.position.lerpVectors(st, to, k);
        a.position.y = st.y + (to.y - st.y) * k + Math.sin(k * Math.PI) * 0.3;
      },
      E.in,
    );
    const n = kes ? 3 : 1;
    for (let i = 0; i < n; i++) {
      F.emit({
        kind: 'slash',
        p: D.clone().add(V(0, (i - 1) * 0.16, 0)),
        c: L.core,
        s: 2.1,
        s1: 2.9,
        rot: (i - 0.5) * 1.5 + (s ? 3 : 0),
        life: 0.28,
        fin: 0.05,
      });
      if (n > 1) {
        sfx('kes');
        if (i < n - 1) burst(F, D, el, 0.3);
        await wait(0.085);
      }
    }
    sfx(snd);
    burst(F, D, el, 1);
    setTimeout(
      () =>
        tween(0.32, k => {
          a.position.lerpVectors(to, st, k);
          a.position.y = to.y + (st.y - to.y) * k + Math.sin(k * Math.PI) * 0.42;
        }),
      170 / G.speed,
    );
    return;
  }
  if (m.an === 'at') {
    a.anim.play('at');
    await wait(0.25);
    const n = el === 'tas' ? 1 : 4;
    const ps = [];
    for (let i = 0; i < n; i++) {
      const from = muzzle(),
        arc = el === 'tas' ? 1.8 : 0.5 + Math.random() * 0.7,
        sx = (i - (n - 1) / 2) * 0.5;
      ps.push(
        (async () => {
          await wait(i * 0.075);
          sfx('at');
          let rk = null;
          if (el === 'tas') {
            rk = F.mesh(new THREE.IcosahedronGeometry(0.42, 0), { c: '#b08a66', add: false });
            rk.material.dispose();
            rk.material = new THREE.MeshLambertMaterial({ color: '#c39a72', flatShading: true });
          }
          const o = V(0, 0, 0);
          await tween(
            0.36,
            k => {
              o.lerpVectors(from, D, k);
              o.y += Math.sin(k * Math.PI) * arc;
              o.addScaledVector(side, Math.sin(k * Math.PI) * sx);
              if (rk) {
                rk.position.copy(o);
                rk.rotation.set(k * 9, k * 7, 0);
              }
              F.emit({ kind: 'glow', p: o, c: L.col, s: 0.75, s1: 0.1, life: 0.2, fin: 0.02, a: 0.8 });
              F.emit({ kind: L.k, n: 1, p: o, r: 0.08, c: L.c, s: [0.26, 0.5], s1: 0.08, life: 0.32, spin: 6, add: L.add, fin: 0.02 });
            },
            E.lin,
          );
          if (rk) F.kill(rk);
          if (i < n - 1) {
            burst(F, D, el, 0.45);
          }
        })(),
      );
    }
    await Promise.all(ps);
    sfx(snd);
    burst(F, D, el, 1.25);
    return;
  }
  if (m.an === 'isin') {
    a.anim.play('isin');
    charge(F, muzzle(), el, 0.42);
    sfx('dol');
    await wait(0.45);
    sfx(snd);
    const from = muzzle();
    if (el === 'koz' || el === 'golge' || el === 'hayalet') {
      F.stream(0.5, 90, () => {
        const v = D.clone().sub(from).multiplyScalar(2.6);
        return {
          kind: L.k,
          p: from,
          r: 0.12,
          v: [v.x + (Math.random() - 0.5) * 1.5, v.y + (Math.random() - 0.5) * 1.5, v.z + (Math.random() - 0.5) * 1.5],
          c: L.c,
          c1: L.c1,
          s: 0.3,
          s1: 1.15,
          life: 0.4,
          spin: 3,
          add: true,
          fin: 0.1,
        };
      });
      await wait(0.34);
      burst(F, D, el, 1.4);
    } else {
      F.beam(from, D, L.col, 0.34, 0.5, L.core);
      await wait(0.14);
      F.stream(0.3, 70, () => ({ kind: L.k, p: D, r: 0.3, sp: [1, 3], c: L.c, s: [0.2, 0.4], life: 0.4, drag: 2, add: L.add }));
      await wait(0.08);
      burst(F, D, el, 1.3);
    }
    return;
  }
  if (m.an === 'halka') {
    a.anim.play('halka');
    await wait(0.28);
    // girdabın içindeki rakip de savrulup döner
    d.anim.play('girdap');
    sfx(snd);
    const t0 = G.t;
    F.stream(0.75, 130, () => {
      const k = Math.random(),
        r = 0.3 + k * 1.05,
        an = Math.random() * 6.28;
      return {
        kind: Math.random() < 0.6 ? L.k : L.k2,
        p: V(ground.x + Math.sin(an) * r, ground.y + k * (1 + d.height), ground.z + Math.cos(an) * r),
        c: L.c,
        s: [0.2, 0.46],
        life: [0.3, 0.55],
        orb: 9,
        spin: 5,
        add: L.add,
        v: [0, 0.6, 0],
      };
    }).f;
    const o = F.emit({ kind: 'swirl', p: ground.clone().add(V(0, 0.7, 0)), c: L.col, s: 2, s1: 4, life: 0.8, spin: 9, a: 0.5 });
    await wait(0.5);
    burst(F, D, el, 1.3);
    return;
  }
  if (m.an === 'yer') {
    a.anim.play('yer');
    await wait(0.3);
    G.shake = 0.16;
    sfx('gurle');
    F.emit({
      kind: 'smoke',
      n: 10,
      p: ground,
      r: 0.8,
      sp: [0.4, 1.4],
      c: el === 'koz' ? '#ff9a4a' : '#d8c3a0',
      s: 0.5,
      s1: 1.4,
      life: 0.7,
      add: false,
      a: 0.6,
    });
    await wait(0.22);
    sfx(snd);
    const n = 6,
      ms = [];
    for (let i = 0; i < n; i++) {
      const an = (i / n) * 6.28,
        r = i ? 0.55 : 0,
        h = (1.3 + Math.random() * 0.9) * (i ? 0.8 : 1.35);
      const g = el === 'yaprak' ? new THREE.ConeGeometry(0.13, h, 5) : new THREE.ConeGeometry(0.34, h, el === 'koz' ? 9 : 6);
      const x = new THREE.Mesh(
        g,
        new THREE.MeshLambertMaterial({
          color: el === 'koz' ? '#ff7a2e' : el === 'yaprak' ? '#4f9a3f' : '#c99a72',
          emissive: el === 'koz' ? '#ff4a10' : '#000',
          flatShading: true,
        }),
      );
      x.position.set(ground.x + Math.sin(an) * r, ground.y - h, ground.z + Math.cos(an) * r);
      x.rotation.set(Math.cos(an) * 0.35 * !!i, 0, -Math.sin(an) * 0.35 * !!i);
      F.scene.add(x);
      ms.push([x, h]);
    }
    tween(0.16, k => ms.forEach(([x, h]) => (x.position.y = ground.y - h + k * h * 1.4)), E.out)
      .then(() => wait(0.3))
      .then(() =>
        tween(0.3, k =>
          ms.forEach(([x, h]) => {
            x.position.y = ground.y + h * 0.4 - k * h * 1.6;
          }),
        ),
      )
      .then(() =>
        ms.forEach(([x]) => {
          F.scene.remove(x);
          x.geometry.dispose();
          x.material.dispose();
        }),
      );
    await wait(0.1);
    burst(F, D, el, 1.6);
    F.shock(ground, L.col, 3.2);
    return;
  }
  if (m.an === 'dalga') {
    a.anim.play('dalga');
    charge(F, muzzle(), el, 0.3);
    await wait(0.36);
    sfx(snd);
    sfx('gurle');
    const w0 = a.position.clone().addScaledVector(dir, 0.4),
      w1 = d.position.clone().addScaledVector(dir, 1.9),
      solid = { su: ['#2f8fe0', '#f2fbff'], yel: ['#7fe0d0', '#ffffff'], buz: ['#a8dcf8', '#ffffff'] }[el] || [L.col, L.core];
    F.wave(w0, w1, solid[0], solid[1], 0.8, ground.y, (c, k) => {
      for (let i = 0; i < 3; i++) {
        const u = (Math.random() - 0.5) * 4.2,
          q = c.clone().addScaledVector(side, u);
        q.y = ground.y + Math.random() * 1.7 * Math.sin(Math.min(1, k * 1.15) * 3.14);
        F.emit({
          kind: Math.random() < 0.5 ? L.k : L.k2,
          p: q,
          v: [dir.x * 2, 1.2 + Math.random() * 2, dir.z * 2],
          c: L.c,
          s: [0.16, 0.42],
          life: 0.5,
          g: 5,
          add: L.add,
          spin: 3,
        });
      }
      F.emit({ kind: 'smoke', p: c, r: 1.4, c: '#ffffff', s: 0.6, s1: 1.3, life: 0.45, a: 0.3, add: false });
    });
    await wait(0.56);
    G.shake = 0.3;
    burst(F, D, el, 1.8);
    return;
  }
  if (m.an === 'gok') {
    a.anim.play('gok');
    sfx('dol');
    const top = V(D.x, D.y + 7, D.z);
    if (el === 'golge') {
      F.emit({ kind: 'shadow', p: V(D.x, D.y + 3.4, D.z), c: '#1a0b38', s: 0.3, s1: 5, life: 0.9, add: false, fin: 0.5 });
      F.emit({ kind: 'ring', p: V(D.x, D.y + 3.4, D.z), c: '#c98cff', s: 0.3, s1: 5, life: 0.9, fin: 0.5 });
    } else F.emit({ kind: 'ring', p: V(D.x, D.y + 3, D.z), c: L.col, s: 0.3, s1: 3.6, life: 0.75, fin: 0.6, spin: 2 });
    await wait(0.55);
    sfx(snd);
    G.shake = 0.34;
    if (el === 'simsek') {
      F.bolt(top, ground, L.col, 0.36, 0.2);
      F.bolt(top.clone().add(V(1.5, 0, 1)), ground.clone().add(V(0.6, 0, 0.3)), L.col, 0.3, 0.1);
    } else F.beam(top, ground, L.col, el === 'golge' ? 0.9 : 0.75, 0.6, el === 'golge' ? '#2a1050' : L.core);
    await wait(0.08);
    burst(F, D, el, 1.9);
    F.shock(ground, L.col, 4);
    return;
  }
  if (m.an === 'yagmur') {
    // gökten art arda beş damla: her biri ayrı yere düşer, sonuncusu hedefi bulur
    a.anim.play('gok');
    sfx('dol');
    F.emit({ kind: 'ring', p: V(D.x, D.y + 3.4, D.z), c: L.col, s: 0.4, s1: 4.4, life: 0.9, fin: 0.5, spin: 1.5 });
    charge(F, muzzle(), el, 0.35, 1);
    await wait(0.4);
    const P = [0, 1, 2, 3, 4].map(i => (i < 4 ? V(ground.x + Math.sin(i * 2.4 + 0.6) * 1.05, ground.y, ground.z + Math.cos(i * 2.4 + 0.6) * 0.8) : ground));
    await Promise.all(
      P.map(async (q, i) => {
        await wait(i * 0.1);
        const o = V(0, 0, 0),
          y0 = D.y + 6;
        await tween(
          0.24,
          k => {
            o.set(q.x + dir.x * -1.4 * (1 - k), y0 + (q.y - y0) * k, q.z + dir.z * -1.4 * (1 - k));
            F.emit({ kind: 'glow', p: o, c: L.col, s: 0.75, s1: 0.1, life: 0.22, fin: 0.02 });
            F.emit({ kind: L.k, p: o, r: 0.12, c: L.c, s: [0.2, 0.42], s1: 0.05, life: 0.35, add: L.add });
          },
          E.lin,
        );
        if (i % 2 === 0) sfx(snd);
        G.shake = Math.max(G.shake, i === 4 ? 0.26 : 0.12);
        burst(F, i === 4 ? D : V(q.x, q.y + 0.25, q.z), el, i === 4 ? 1.5 : 0.6);
        F.shock(q, L.col, i === 4 ? 3.2 : 1.4);
      }),
    );
    return;
  }
  if (m.an === 'nefes') {
    a.anim.play('nefes');
    sfx('nefes');
    charge(F, muzzle(), el, 0.7, 2.2);
    F.shock(V(a.position.x, a.position.y + 0.05, a.position.z), L.col, 3, 0.6);
    await wait(0.75);
    const from = muzzle(),
      top = V(D.x, D.y + 8, D.z);
    G.shake = 0.45;
    sfx(snd);
    F.beam(from, D, L.col, 0.62, 0.95, L.core);
    F.stream(0.8, 120, () => ({
      kind: Math.random() < 0.5 ? L.k : 'star',
      p: D,
      r: 0.5,
      sp: [2, 5.5],
      c: L.c,
      c1: L.c1,
      s: [0.3, 0.75],
      life: [0.4, 0.8],
      drag: 1.6,
      g: L.g * 0.3,
      spin: 5,
      add: L.add,
    }));
    await wait(0.3);
    F.shock(ground, L.col, 5, 0.7);
    await wait(0.22);
    F.shock(ground, L.core, 6, 0.7);
    F.beam(top, ground, L.col, 1, 0.6, L.core);
    await wait(0.2);
    burst(F, D, el, 2.6);
    G.shake = 0.6;
    return;
  }
}
