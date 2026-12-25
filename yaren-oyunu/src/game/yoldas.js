// Yanımızda yürüyen yaren
import * as THREE from 'three';
import { G, damp, dampA } from '../core.js';
import { Actor, modelInfo } from '../gfx/models.js';
import { S, fl } from './state.js';
import { SPECIES, suda } from '../data/species.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  r = Math.random,
  hyp = Math.hypot,
  /** bu kadar saniye beklenirse yaren uyur */
  UYKU = 32;
export const Yoldas = {
  setFollow() {
    let c = S.team.find(q => q.hp > 0 && !suda(q.sp));
    if (c && this.W.Z.indoor && (this.W.Z.cami || modelInfo(c.sp).bb[2] > 0.95)) c = null;
    if (this.follow && this.follow.c === c && this.follow.sp === c?.sp) return;
    if (this.follow) {
      this.W.scene.remove(this.follow.a);
      this.follow.a.dispose();
      this.follow = null;
    }
    if (!c || !fl('starter')) return;
    const a = new Actor(c.sp);
    if (c.sh) a.u.uHue.value = 1.35;
    const q = this.p.clone().add(V(-Math.sin(this.ry) * 0.5 + Math.cos(this.ry) * 1.35, 0, -Math.cos(this.ry) * 0.5 - Math.sin(this.ry) * 1.35));
    q.y = this.W.height(q.x, q.z);
    a.position.copy(q);
    a.rotation.y = this.ry;
    this.W.scene.add(a);
    this.follow = { a, c, sp: c.sp, p: q, sp0: 0 };
    this.trail = [q.clone()];
  },
  setPosFollow() {
    const f = this.follow;
    f.p.set(this.p.x + 1.2, this.p.y, this.p.z + 0.8);
    this.trail = [];
    f.a.position.copy(f.p);
  },
  /** yoldaşın duracağı yer boş mu? */
  bos(x, z, y, R) {
    const W = this.W;
    return (
      W.walkable(x, z, y) &&
      !W.cols.some(c => hyp(c.x - x, c.z - z) < c.r + R) &&
      !W.boxes.some(b => {
        const u = x - b.x,
          w = z - b.z;
        return Math.abs(u * b.c - w * b.s) < b.w + R && Math.abs(u * b.s + w * b.c) < b.d + R;
      })
    );
  },
  /** kahramanın yanındaki yer: yoldaş kamerayla kahramanın arasında kalmasın. Yer yoksa null, gerek yoksa v = 0 */
  yanYer(f, gap, dt) {
    if (this.takT > 0) {
      this.takT -= dt;
      return null;
    }
    const p = this.p,
      c = this.cam,
      ux = Math.sin(c.yaw),
      uz = Math.cos(c.yaw),
      sx = uz,
      sz = -ux,
      R = f.a.radius,
      want = 0.42 + R,
      rx = f.p.x - p.x,
      rz = f.p.z - p.z,
      lat = rx * sx + rz * sz,
      d = hyp(rx, rz);
    if (d > gap + 2.4) return null;
    if (this.spd < 0.3 && d < gap + 0.7 && (rx * ux + rz * uz < 0 || Math.abs(lat) > want - 0.15)) return { v: 0 };
    const g = this.spd < 0.3 ? 0.25 : gap * 0.7,
      bx = -Math.sin(this.ry) * g,
      bz = -Math.cos(this.ry) * g,
      on = bx * ux + bz * uz,
      l0 = bx * sx + bz * sz;
    if (Math.abs(l0) > 0.35) this.yan = Math.sign(l0);
    else if (Math.abs(lat) > 0.25 || !this.yan) this.yan = lat < 0 ? -1 : 1;
    for (const s of on > -0.35 && Math.abs(l0) < want ? [this.yan, -this.yan] : [0]) {
      const k = s ? s * want - l0 : 0,
        x = p.x + bx + sx * k,
        z = p.z + bz + sz * k;
      if (!this.bos(x, z, f.p.y, 0.25)) continue;
      if (s) this.yan = s;
      const q = hyp(x - f.p.x, z - f.p.z);
      return { x, z, v: q < 0.12 ? 0 : Math.min(6.6, this.spd * 0.8 + q * 2.6, q / Math.max(dt, 0.001)) };
    }
    return null;
  },
  /** sabit kamerada yoldaş, kamerayla konuşanların arasına giriyor mu? */
  ortuyor(f) {
    const c = this.camFix,
      a = G.cam.position,
      dx = c.l.x - a.x,
      dz = c.l.z - a.z,
      L = hyp(dx, dz) || 1,
      ux = dx / L,
      uz = dz / L,
      fx = f.p.x - a.x,
      fz = f.p.z - a.z,
      t = fx * ux + fz * uz,
      y = Math.abs(fx * uz - fz * ux),
      R = f.a.radius;
    return t > -R && t < L + 0.5 && y < R + 0.35 + t * 0.3;
  },
  /** kahraman suya girince kıyıda bekler; çok uzaklaşırsa cesaretini toplayıp geçer. Su, kuş, uçan ve süzülen yarenler aldırmaz */
  suKiyi(f, d) {
    const W = this.W;
    if (!W.Z.water || W.Z.indoor) return false;
    if (f.kuru === undefined) f.kuru = /quad|biped|hop|serpent|snail/.test(f.a.anim.plan) && !SPECIES[f.sp].el.includes('su');
    if (!f.kuru || W.depth(this.p.x, this.p.z) < 0.17) {
      f.gec = 0;
      return false;
    }
    if (d > 6.2) f.gec = 1;
    const a = Math.atan2(this.p.x - f.p.x, this.p.z - f.p.z);
    return !f.gec && W.depth(f.p.x, f.p.z) < 0.17 && W.depth(f.p.x + Math.sin(a) * 0.55, f.p.z + Math.cos(a) * 0.55) > 0.12;
  },
  fol(dt) {
    const f = this.follow;
    if (!f) return;
    const y = this.folYer;
    if (y) {
      if (y.gizle) {
        f.a.visible = false;
        return;
      }
      const dx = y.x - f.p.x,
        dz = y.z - f.p.z,
        q = hyp(dx, dz),
        v = q > 0.12 ? Math.min(4.5, 0.8 + q * 3) : 0;
      if (v) {
        f.p.x += (dx / q) * v * dt;
        f.p.z += (dz / q) * v * dt;
      }
      f.a.rotation.y = dampA(f.a.rotation.y, v && q > 0.5 ? Math.atan2(dx, dz) : y.ry, 8, dt);
      f.sp0 = damp(f.sp0, v, 9, dt);
      f.p.y = damp(f.p.y, this.W.height(f.p.x, f.p.z), 14, dt);
      f.a.position.copy(f.p);
      f.a.visible = true;
      this.dinle(f, dt);
      f.a.update(dt);
      this.trail.length = 0;
      return;
    }
    const L = this.trail,
      p = this.p,
      last = L[L.length - 1];
    if (!last || last.distanceTo(p) > 0.35) {
      L.push(p.clone());
      if (L.length > 40) L.shift();
    }
    const gap = 1.15 + f.a.radius * 0.75,
      d = hyp(p.x - f.p.x, p.z - f.p.z);
    let v = 0;
    if (d > 14) {
      f.p.copy(L[Math.max(0, L.length - 5)] || p);
      L.splice(0, L.length - 5);
    }
    const kiyi = this.suKiyi(f, d),
      Y = kiyi ? { v: 0 } : this.camFix || d > 14 ? null : this.yanYer(f, gap, dt);
    if (Y) {
      if (L.length > 4) L.splice(0, L.length - 4);
      v = Y.v;
      const a = v > 0.3 ? Math.atan2(Y.x - f.p.x, Y.z - f.p.z) : Math.atan2(p.x - f.p.x, p.z - f.p.z);
      if (v) {
        const m = (this.fv = this.fv || V(0, 0, 0)),
          e = Math.atan2(Y.x - f.p.x, Y.z - f.p.z);
        m.copy(f.p);
        const ok = this.W.move(m, Math.sin(e) * v * dt, Math.cos(e) * v * dt, 0.25),
          y = hyp(m.x - f.p.x, m.z - f.p.z);
        this.tak = !ok || y < v * dt * 0.3 ? (this.tak || 0) + dt : 0;
        if (this.tak > 0.4) {
          this.tak = 0;
          this.takT = 1.4;
        }
        f.p.x = m.x;
        f.p.z = m.z;
      }
      if (v > 0.3 || kiyi || this.spd < 0.3)
        f.a.rotation.y = dampA(
          f.a.rotation.y,
          v > 0.6 && this.spd > 0.5 ? Math.atan2(Math.sin(a) + Math.sin(this.ry) * 1.5, Math.cos(a) + Math.cos(this.ry) * 1.5) : a,
          v ? 8 : 3,
          dt,
        );
    } else if (d > gap) {
      let t = null;
      while (L.length > 1 && hyp(L[0].x - f.p.x, L[0].z - f.p.z) < 0.5) L.shift();
      t = L[0] || p;
      const a = Math.atan2(t.x - f.p.x, t.z - f.p.z);
      v = Math.min(6.4, Math.max(1.2, (d - gap) * 3.2 + (this.spd > 1 ? this.spd * 0.75 : 0)));
      f.a.rotation.y = dampA(f.a.rotation.y, a, 10, dt);
      f.p.x += Math.sin(a) * v * dt;
      f.p.z += Math.cos(a) * v * dt;
    } else {
      const a = Math.atan2(p.x - f.p.x, p.z - f.p.z);
      if (this.spd < 0.3) f.a.rotation.y = dampA(f.a.rotation.y, a, 3, dt);
    }
    f.sp0 = damp(f.sp0, v, 9, dt);
    f.p.y = damp(f.p.y, this.W.height(f.p.x, f.p.z), 14, dt);
    f.a.position.copy(f.p);
    f.a.visible = this.camFix ? !this.ortuyor(f) : hyp(G.cam.position.x - f.p.x, G.cam.position.z - f.p.z) > f.a.radius + 1.7;
    this.dinle(f, dt);
    f.a.update(dt);
  },
  /** yoldaş bir süre durunca oturur, keyfi yerindeyse sevinir, mola uzarsa kıvrılıp uyur */
  dinle(f, dt) {
    const a = f.a.anim;
    a.speed = f.sp0 / 4.6;
    if (f.sp0 > 0.08 || this.camFix || this.folYer) {
      if (f.bek > UYKU && !this.folYer) a.play('stretch');
      f.bek = 0;
    } else {
      f.bek = (f.bek || 0) + dt;
      if (f.bek > 14 && f.bek < UYKU && r() < dt * 0.05 && !a.act) {
        a.play('happy');
        f.bek = 2;
      }
    }
    a.otur = f.bek > 3.2 && f.bek < UYKU ? 1 : 0;
    a.sleep = f.bek > UYKU ? 1 : 0;
  },
};
