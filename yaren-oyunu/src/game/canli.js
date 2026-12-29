// Sudaki yarenler, su kenarı yoldaşı, akvaryum ve bakımevi sakinleri
import * as THREE from 'three';
import { G, damp, dampA } from '../core.js';
import { Actor, modelInfo } from '../gfx/models.js';
import { SPECIES, suda } from '../data/species.js';
import { BALIK, evAt } from '../data/yasam.js';
import { S, fl, avgLv, alive } from './state.js';
import { make } from './rules.js';
import { outer } from '../world/zones.js';
import { fenerRaf } from '../world/mobilya.js';
import { sfx } from '../audio.js';
import { geceVakti } from './vakit.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  r = Math.random,
  hyp = Math.hypot,
  cl = (x, a, b) => Math.max(a, Math.min(b, x));
/** bölgenin yabani seviyesi: sabit aralık ya da takıma uyan aralık */
export function seviye(F, lv) {
  const Z = F.W.Z;
  let n;
  if (lv) n = lv[0] + ((r() * (lv[1] - lv[0] + 1)) | 0);
  else {
    const [a, b] = Z.lvA || [2, 66];
    n = cl(Math.round(avgLv() - 2.5 + r() * 3), a, b);
  }
  if (fl('son')) n = Math.max(n, Math.round(avgLv() - 8 + r() * 4));
  return cl(n, 2, 76);
}
export const sec = t => {
  let u = r() * t.reduce((a, q) => a + q[1], 0);
  for (const q of t) if ((u -= q[1]) <= 0) return q[0];
  return t[0][0];
};
/** suya batma payı ve gereken derinlik */
const derin = sp => {
  const h = modelInfo(sp).bb[1];
  return Math.max(0.62, h * 0.5);
};
export const suY = (W, a, k = 0.42) => W.Z.water.y - a.height * a.scale.y * k;
export function sicrat(F, x, z, k = 1) {
  const y = F.W.Z.water.y;
  F.fx.emit({
    kind: 'drop',
    n: (10 * k) | 0,
    p: V(x, y + 0.1, z),
    r: 0.25,
    sp: [0.8, 2.2 * k],
    v: [0, 2.2, 0],
    c: ['#ffffff', '#c8f4ff'],
    s: [0.08, 0.2],
    life: 0.7,
    g: 6,
  });
  F.fx.shock(V(x, y + 0.04, z), '#e8fbff', 1.6 * k, 0.7);
}
/** görünen balık ekler */
export function balikDog(F, g, first) {
  const W = F.W,
    B = BALIK[F.zone];
  const gc = !!B.gece && geceVakti();
  let sp = sec(gc ? [...B.t, ...B.gece] : B.t),
    lv = seviye(F, B.lv);
  const hay = gc && B.gece.some(q => q[0] === sp);
  sp = evAt(sp, lv, 0.3);
  const need = derin(sp) + 0.15;
  let x,
    z,
    k = 0;
  do {
    const a = r() * 6.283,
      q = Math.sqrt(r()) * g.r;
    x = g.x + Math.sin(a) * q;
    z = g.z + Math.cos(a) * q;
  } while (++k < 30 && (W.depth(x, z) < need || W.height(x, z) > W.Z.water.y || hyp(x - F.p.x, z - F.p.z) < (first ? 0 : 8)));
  if (k >= 30) return;
  const a = new Actor(sp, { lo: true }),
    sh = r() < 0.016;
  if (sh) a.u.uHue.value = 1.35;
  a.position.set(x, suY(W, a), z);
  a.rotation.y = r() * 6.28;
  W.scene.add(a);
  g.live++;
  F.balik.push({
    sp,
    lv,
    sh,
    hay,
    a,
    g,
    p: a.position,
    ry: a.rotation.y,
    v: 0,
    t: r() * 3,
    tx: x,
    tz: z,
    need,
    hal: 'yuz',
    zt: 4 + r() * 12,
    i: F.balik.length,
  });
}
export function balikAI(F, b, dt) {
  const W = F.W,
    p = b.p,
    d = hyp(F.p.x - p.x, F.p.z - p.z);
  // gün doğunca sis çocukları sulara karışır
  if (b.hay && b.hal !== 'olta' && !geceVakti()) {
    if (d < 40) sicrat(F, p.x, p.z, 0.8);
    F.drop(b);
    F.balik.splice(F.balik.indexOf(b), 1);
    b.g.live--;
    return;
  }
  b.a.visible = d < 40;
  if (d > 40) return;
  b.t -= dt;
  b.zt -= dt;
  let want = 0.7,
    y = suY(W, b.a) + Math.sin(G.t * 1.7 + b.i) * 0.05;
  if (b.hal === 'olta') {
    want = b.hiz || 1.6;
  } else if (b.hal === 'kac') {
    want = 3.4;
    if (b.t < 0) b.hal = 'yuz';
  } else if (b.t < 0) {
    b.t = 3 + r() * 4;
    for (let k = 0; k < 8; k++) {
      const a = r() * 6.28,
        q = r() * b.g.r,
        x = b.g.x + Math.sin(a) * q,
        z = b.g.z + Math.cos(a) * q;
      if (W.depth(x, z) > b.need) {
        b.tx = x;
        b.tz = z;
        break;
      }
    }
    if (d < 9 && r() < 0.4) {
      const q = 2.4 / d;
      const x = F.p.x + (p.x - F.p.x) * q,
        z = F.p.z + (p.z - F.p.z) * q;
      if (W.depth(x, z) > b.need) {
        b.tx = x;
        b.tz = z;
      }
    }
  }
  const L = hyp(b.tx - p.x, b.tz - p.z);
  if (L < 0.35) want = b.hal === 'olta' ? 0 : 0.12;
  b.v = damp(b.v, want, 3, dt);
  if (L > 0.2) b.ry = dampA(b.ry, Math.atan2(b.tx - p.x, b.tz - p.z), b.hal === 'olta' ? 6 : 2.4, dt);
  const nx = p.x + Math.sin(b.ry) * b.v * dt,
    nz = p.z + Math.cos(b.ry) * b.v * dt;
  if (W.depth(nx, nz) > b.need * 0.85 && W.height(nx, nz) < W.Z.water.y) {
    p.x = nx;
    p.z = nz;
  } else {
    b.ry += 2.4 * dt;
    b.t = Math.min(b.t, 0.2);
  }
  if (b.zip != null) {
    b.zip += dt * 1.25;
    const k = b.zip;
    y += Math.sin(Math.min(1, k) * Math.PI) * (0.9 + b.a.height * 0.5);
    b.a.rotation.x = -0.9 * Math.cos(Math.min(1, k) * Math.PI);
    if (k >= 1) {
      b.zip = null;
      b.a.rotation.x = 0;
      sicrat(F, p.x, p.z);
      if (d < 14) sfx('sicra', { g: 0.35 });
    }
  } else if (b.zt < 0) {
    b.zt = 9 + r() * 14;
    if (b.hal === 'yuz' && b.a.anim.plan === 'fish' && d < 26) {
      b.zip = 0;
      sicrat(F, p.x, p.z, 0.7);
    }
  }
  p.y = b.zip != null ? y : damp(p.y, y - (b.hal === 'kac' ? 0.5 : 0), 5, dt);
  b.a.rotation.y = b.ry;
  b.a.anim.speed = Math.min(1, b.v / 2);
  if (d < 24 || (F.fr + b.i) % 3 === 0) b.a.update(d < 24 ? dt : dt * 3);
  if (r() < dt * 0.8 && d < 22 && b.zip == null) F.fx.shock(V(p.x, W.Z.water.y + 0.03, p.z), '#dff8ff', 0.5 + b.a.radius, 1.1);
}
// ---------- sudaki yoldaş: takımdaki balık, derin su yakındaysa yanında yüzer ----------
export function yuzenYoldas(F, dt) {
  const W = F.W;
  let y = F.yuzen;
  if (!W.Z.water || W.Z.indoor) return;
  F.yzt = (F.yzt || 0) - dt;
  if (F.yzt < 0) {
    F.yzt = 0.5;
    const c = fl('starter') ? S.team.find(q => q.hp > 0 && suda(q.sp)) : null;
    let best = null;
    if (c) {
      const need = derin(c.sp) + 0.1;
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * 6.283,
          q = i % 2 ? 2.6 : 4.6,
          x = F.p.x + Math.sin(a) * q,
          z = F.p.z + Math.cos(a) * q;
        if (W.depth(x, z) < need || W.height(x, z) > W.Z.water.y) continue;
        const s = y ? hyp(x - y.p.x, z - y.p.z) : 0;
        if (!best || s < best.s) best = { x, z, s };
      }
    }
    if (y && (!c || y.c !== c || y.sp !== c.sp || (!best && ++y.yok > 5))) {
      sicrat(F, y.p.x, y.p.z);
      W.scene.remove(y.a);
      y.a.dispose();
      y = F.yuzen = null;
    }
    if (!y && c && best) {
      const a = new Actor(c.sp);
      if (c.sh) a.u.uHue.value = 1.35;
      a.position.set(best.x, suY(W, a) - 0.6, best.z);
      W.scene.add(a);
      y = F.yuzen = { a, c, sp: c.sp, p: a.position, ry: 0, v: 0, tx: best.x, tz: best.z, need: derin(c.sp), yok: 0 };
      sicrat(F, best.x, best.z);
    }
    if (y && best) {
      y.tx = best.x;
      y.tz = best.z;
      y.yok = 0;
    }
  }
  if (!y) return;
  const p = y.p,
    L = hyp(y.tx - p.x, y.tz - p.z);
  y.v = damp(y.v, L > 0.5 ? Math.min(5.5, 1 + L * 1.4) : 0, 5, dt);
  const g = L > 0.5 ? Math.atan2(y.tx - p.x, y.tz - p.z) : Math.atan2(F.p.x - p.x, F.p.z - p.z);
  y.ry = dampA(y.ry, g, 5, dt);
  const nx = p.x + Math.sin(y.ry) * y.v * dt,
    nz = p.z + Math.cos(y.ry) * y.v * dt;
  if (W.depth(nx, nz) > y.need * 0.8 && W.height(nx, nz) < W.Z.water.y) {
    p.x = nx;
    p.z = nz;
  }
  p.y = damp(p.y, suY(W, y.a) + Math.sin(G.t * 1.8) * 0.05, 4, dt);
  y.a.rotation.y = y.ry;
  y.a.anim.speed = y.v / 3;
  y.a.update(dt);
  if (r() < dt * y.v * 0.7) F.fx.shock(V(p.x, W.Z.water.y + 0.03, p.z), '#e8fbff', 0.8 + y.a.radius, 0.8);
}
// ---------- odaların sakinleri ----------
const RAF = [
  ['f_ova', '#ff7a6a'],
  ['f_teras', '#5fe0f0'],
  ['f_vadi', '#ffb45a'],
  ['f_magara', '#c08cff'],
  ['f_doruk', '#bfe6ff'],
  ['f_kale', '#8f7fff'],
  ['son', '#ffe07a'],
  ['f_liman', '#4f9fff'],
  ['f_orman', '#8fe06a'],
  ['f_bozkir', '#ff9a4a'],
];
export function odaKur(F) {
  const W = F.W,
    Z = W.Z;
  F.sakin = [];
  if (Z.raflar)
    RAF.forEach(([f, c], i) => {
      const x = -3.2 + i * 0.64,
        z = -3.05,
        on = !!fl(f);
      W.mesh(fenerRaf(c, on), x, 0, z).scale.setScalar(0.92);
      W.boxes.push({ x, z, w: 0.3, d: 0.25, c: 1, s: 0 });
      if (on) W.glow(x, 1, z, c, 1.5, 0.9);
    });
  if (Z.vitrin) {
    const L = Object.keys(S.balik || {})
      .filter(suda)
      .sort((a, b) => (S.balik[b].max || 0) - (S.balik[a].max || 0));
    Z.vitrin.forEach((q, i) => {
      for (let k = 0; k < 2; k++) {
        const sp = L[i + k * Z.vitrin.length];
        if (!sp) return;
        const a = new Actor(sp, { lo: true }),
          s = Math.min(0.8, (q[3] * 0.62) / a.height, (Math.min(q[2], q[4]) * 0.42) / a.radius);
        a.scale.setScalar(s);
        W.scene.add(a);
        F.sakin.push({ a, q, f: k * 3.1 + i, k, sp });
      }
    });
  }
  if (Z.yuva)
    S.box
      .filter(c => !suda(c.sp) && modelInfo(c.sp).bb[2] < 0.8)
      .slice(0, Z.yuva.length)
      .forEach((c, i) => {
        const [x, z] = Z.yuva[i],
          a = new Actor(c.sp, { lo: true });
        if (c.sh) a.u.uHue.value = 1.35;
        a.scale.setScalar(Math.min(1, 0.62 / a.radius));
        a.position.set(x, 0.24, z);
        a.rotation.y = r() * 1.6 - 0.8;
        a.anim.sleep = i % 2 === 0;
        W.scene.add(a);
        W.collide(x, z, 0.45);
        F.sakin.push({ a, yat: 1, sp: c.sp });
      });
}
export function odaCanli(F, dt) {
  for (const s of F.sakin || []) {
    if (s.q) {
      const [x, z, w, h, d] = s.q,
        t = G.t * 0.32 + s.f,
        X = Math.sin(t) * w * 0.3,
        Zz = Math.sin(t * 2) * d * 0.22,
        dx = Math.cos(t) * w * 0.3,
        dz = 2 * Math.cos(t * 2) * d * 0.22;
      s.a.position.set(x + X, 0.5 + h * (0.18 + s.k * 0.34) + Math.sin(t * 3) * 0.06, z + Zz);
      s.a.rotation.y = Math.atan2(dx, dz);
      s.a.anim.speed = 0.25;
    } else if (r() < dt * 0.06) s.a.anim.play('happy');
    s.a.update(dt);
  }
}
