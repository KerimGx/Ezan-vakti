// Yareni sevmek: yanında durunca okşanır, koşup gelir, sevinir. Ayrıca soğukta titreme, sudan çıkınca silkinme, uzun molada uyuklama
import * as THREE from 'three';
import { G, wait } from '../core.js';
import { SPECIES } from '../data/species.js';
import { cry, sfx } from '../audio.js';
import { eklenti } from './eklenti.js';
import { S } from './state.js';
import { suNokta } from './olta.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  hyp = Math.hypot,
  r = Math.random,
  P = V(0, 0, 0);
let dur = 0,
  sevinc = 0,
  uzak = 0,
  bekle = null,
  serbest = null;
const kalp = (F, a, n = 1) => {
  a.B.head.getWorldPosition(P);
  F.fx.emit({
    kind: 'heart',
    n,
    p: V(P.x, P.y + a.height * 0.28, P.z),
    r: 0.16,
    v: [0, 0.75, 0],
    c: ['#ff8fb0', '#ff6f96', '#ffd76f'],
    s: [0.1, 0.19],
    life: 1.1,
    rot: 0,
    add: false,
  });
};
/** yaren şu an sevilebilir mi */
const hazir = F => {
  const f = F.follow;
  return f && f.a.visible && !F.camFix && !F.folYer && Math.abs(f.p.y - F.p.y) < 0.5 && hyp(f.p.x - F.p.x, f.p.z - F.p.z) < 2.6 + f.a.radius && f.c.hp > 0;
};
/** ikisini yandan, yüzleri görünecek kadar yakından gösterir; engelsiz yanı seçer */
function yandan(F, x, z, boy) {
  const W = F.W,
    mx = (x + F.p.x) / 2,
    mz = (z + F.p.z) / 2,
    L = hyp(x - F.p.x, z - F.p.z) || 1,
    ux = (x - F.p.x) / L,
    uz = (z - F.p.z) / L,
    u = 2.7 + boy * 0.75;
  let en = 1e9,
    P = null;
  for (const s of [1, -1]) {
    const cx = mx + uz * u * s + ux * 0.5,
      cz = mz - ux * u * s + uz * 0.5;
    let k = Math.max(0, W.height(cx, cz) - F.p.y) * 2;
    for (const c of W.cols) if (hyp(c.x - cx, c.z - cz) < c.r + 0.7 || hyp(c.x - (cx + mx) / 2, c.z - (cz + mz) / 2) < c.r + 0.3) k += 2;
    for (const b of W.boxes) if (hyp(b.x - cx, b.z - cz) < Math.max(b.w, b.d) + 1) k += 4;
    for (const n of F.npcs) if (hyp(n.x - (cx + mx) / 2, n.z - (cz + mz) / 2) < 1) k += 1.5;
    k += Math.abs(((Math.atan2(cx - mx, cz - mz) - F.cam.yaw + 9.42) % 6.283) - 3.14) * 0.25;
    if (k < en) ((en = k), (P = { x: cx, z: cz }));
  }
  F.camFix = { p: V(P.x, Math.max(F.p.y + 1.05 + boy * 0.12, W.height(P.x, P.z) + 0.5), P.z), l: V(mx, F.p.y + 0.42 + boy * 0.18, mz), k: 3.6 };
}
/** yareni sevme sahnesi: çağırır, yaren koşup gelir, kahraman eğilip okşar */
export async function sev(F) {
  const f = F.follow,
    a = f?.a,
    H = F.hero;
  if (!a) return;
  a.anim.sleep = 0;
  a.anim.otur = 0;
  f.bek = 0;
  const dx = f.p.x - F.p.x,
    dz = f.p.z - F.p.z,
    d = hyp(dx, dz) || 1,
    ol = H.scale.y || 1;
  a.updateMatrixWorld(true);
  a.B.head.getWorldPosition(P);
  // başının kahramana göre yüksekliği ve gövdesinden ne kadar önde olduğu
  const on = Math.min(a.radius * 1.1, Math.max(0, hyp(P.x - f.p.x, P.z - f.p.z))),
    ust = Math.min(a.height * 0.86, P.y - f.p.y + a.height * 0.13),
    diz = ust < 0.74 * ol,
    el = diz ? Math.max(0.36, Math.min(0.8, ust / ol + 0.02)) : Math.min(0.98, ust / ol),
    ara = (diz ? 0.46 : 0.44) * ol + on + a.radius * 0.2,
    yer = { x: F.p.x + (dx / d) * ara, z: F.p.z + (dz / d) * ara, ry: Math.atan2(-dx, -dz) };
  if (F.W.Z.indoor) {
    F.two({ x: yer.x, z: yer.z, a, d: { sabit: 1 } });
    F.spk = null;
  } else {
    F.face(yer);
    yandan(F, yer.x, yer.z, a.height);
  }
  sfx('selam', { v: 0.5 });
  H.anim.tepki('haydi', 0, 0.8);
  cry(f.c.sp, 1.12, 0.6);
  a.anim.play('hop2');
  F.folYer = yer;
  for (let t = 0; t < 1.8 && hyp(f.p.x - yer.x, f.p.z - yer.z) > 0.16; t += 0.1) await wait(0.1);
  await wait(0.35);
  H.anim.oksaY = el;
  H.anim.oksaZ = 0.33;
  H.anim.pose = diz ? 'oksa' : 'oksaA';
  await wait(0.3);
  for (let i = 0; i < 2; i++) {
    a.anim.play('sevil');
    for (let k = 0; k < 4; k++) {
      kalp(F, a);
      if (k === 1) cry(f.c.sp, 1.2 + r() * 0.12, 0.35);
      await wait(0.42);
    }
  }
  H.anim.pose = null;
  const son = ['happy', 'zafer', 'selamla', 'hop2', a.anim.plan === 'quad' ? 'kuyruk' : 'happy'][(r() * 5) | 0];
  a.anim.play(son);
  H.anim.tepki('d_gul', 0.2, 1);
  kalp(F, a, 5);
  sfx('isilti', { v: 0.4 });
  await wait(1.15);
  F.folYer = null;
  serbest = f;
  S.n.sev = (S.n.sev || 0) + 1;
  uzak = 0;
}
const sicak = c => /koz|buz/.test((SPECIES[c.sp]?.el || []).join(' '));
eklenti({
  kur(F) {
    dur = uzak = 0;
    bekle = null;
    const A = F.hero?.anim;
    if (!A) return;
    // karlı yerde üşünür: ateş ve buz yarenleri dışında herkes arada bir titrer
    const kar = F.W.Z.snow && !F.W.Z.indoor;
    A.usur = kar ? 1 : 0;
    for (const n of F.npcs) if (n.a?.anim.plan === 'human') n.a.anim.usur = kar ? 1 : 0;
    if (F.follow) F.follow.a.anim.usur = kar && !sicak(F.follow.c) ? 1 : 0;
  },
  yakin(F) {
    if (dur < 0.7 || !hazir(F) || suNokta(F)) return null;
    return { d: 8.5, t: 'Sev', ic: 'kalp', do: () => sev(F) };
  },
  olay(ad, v) {
    if (ad === 'savas' && v.res === 'win') bekle = { t: 0.7, n: 'zafer' };
    else if (ad === 'balik' || ad === 'bag') bekle = { t: 0.8, n: 'happy' };
  },
  kare(F, dt) {
    const f = F.follow,
      H = F.hero;
    if (!H) return;
    dur = F.spd < 0.25 && !F.busy ? dur + dt : 0;
    if (!f) {
      H.anim.bakY = null;
      return;
    }
    const a = f.a.anim,
      dx = f.p.x - F.p.x,
      dz = f.p.z - F.p.z,
      d = hyp(dx, dz);
    // kahraman beklerken yarenine bakabilsin
    if (d < 3 && f.a.visible) {
      let y = (Math.atan2(dx, dz) - H.rotation.y) % 6.2832;
      if (y > Math.PI) y -= 6.2832;
      if (y < -Math.PI) y += 6.2832;
      H.anim.bakY = Math.abs(y) < 2.1 ? y : null;
    } else H.anim.bakY = null;
    if (F.busy) return;
    sevinc -= dt;
    // geride kalıp yetişince sevinir
    if (d > 4.6) uzak += dt;
    else if (uzak && d < 2.2 + f.a.radius && f.sp0 < 1.2) {
      if (uzak > 0.9 && sevinc < 0 && f.a.visible && serbest !== f) {
        a.play('happy');
        kalp(F, f.a, 3);
        cry(f.c.sp, 1.1, 0.4);
        sevinc = 25;
      }
      uzak = 0;
      serbest = null;
    }
    // sudan çıkınca silkinir
    const su = F.W.depth(f.p.x, f.p.z);
    if (su > 0.08) f.islak = Math.min(2, (f.islak || 0) + dt);
    else if (f.islak > 0.35 && su < 0 && f.sp0 < 0.5 && !a.act) {
      f.islak = 0;
      a.play('shake');
      F.fx.emit({
        kind: 'drop',
        n: 22,
        p: V(f.p.x, f.p.y + f.a.height * 0.5, f.p.z),
        r: f.a.radius,
        sp: [0.8, 2.2],
        c: ['#bfe6ff', '#ffffff'],
        s: [0.05, 0.11],
        life: 0.6,
        g: 5,
      });
    }
    if (bekle && (bekle.t -= dt) < 0) {
      if (f.a.visible) {
        a.play(bekle.n);
        kalp(F, f.a, 2);
      }
      bekle = null;
    }
  },
  sil(F) {
    if (F.hero) F.hero.anim.bakY = null;
    bekle = null;
  },
});
