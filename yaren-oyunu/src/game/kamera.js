// Gezinti kamerası: oyuncuyu izler, engellerin önüne geçer, oda ve sahne kameraları
import * as THREE from 'three';
import { G, damp } from '../core.js';
import { IN } from '../ui/hud.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  hyp = Math.hypot;
export const Kamera = {
  // ---------- kare ----------
  snap() {
    this.camUp(1, true);
  },
  camUp(dt, snap) {
    const c = this.cam,
      W = this.W,
      cam = G.cam;
    if (this.camFix) {
      IN.yaw = IN.pitch = 0;
      const f = this.camFix,
        k = snap ? 1 : 1 - Math.exp(-(f.k || 3) * dt);
      cam.position.lerp(f.p, k);
      this.cl.lerp(f.l, k);
      cam.lookAt(this.cl);
      return;
    }
    if (W.Z.indoor) {
      this.odaKam(dt, snap);
      return;
    }
    c.yaw += IN.yaw;
    c.pitch = Math.max(0.06, Math.min(1.12, c.pitch + IN.pitch));
    IN.yaw = IN.pitch = 0;
    if (this.spd > 0.6 && G.t - IN.drag > 1.1 && (!this.busy || this.serbest)) {
      let d = (this.ry + Math.PI - c.yaw) % 6.2832;
      if (d > Math.PI) d -= 6.2832;
      if (d < -Math.PI) d += 6.2832;
      const s = Math.abs(d);
      if (s < 2.5) c.yaw += d * dt * 0.55 * Math.min(1, this.spd / 5) * (s < 0.1 ? 0 : 1);
    }
    const tx = this.p.x,
      ty = this.p.y + 1.15 + (c.h || 0),
      tz = this.p.z,
      Y = Math.sin(c.yaw),
      C = Math.cos(c.yaw);
    const reach = pt => {
      const cp = Math.cos(pt),
        sx = Y * cp,
        sy = Math.sin(pt),
        sz = C * cp;
      for (let q = 1; q <= c.d; q += 0.4) {
        const x = tx + sx * q,
          y = ty + sy * q,
          z = tz + sz * q;
        let hit = W.T.h(x, z) + 0.3 > y - 0.9 * (1 - q / c.d);
        if (!hit && y < this.p.y + (W.Z.alcak ? 1.1 : 5))
          // alcak: çitleri bel hizasında bölge
          for (const b of W.hucre(x, z).b) {
            const ex = x - b.x,
              ez = z - b.z,
              u = ex * b.c - ez * b.s,
              w = ex * b.s + ez * b.c;
            if (Math.abs(u) < b.w + 0.25 && Math.abs(w) < b.d + 0.25) {
              hit = true;
              break;
            }
          }
        if (!hit && y < this.p.y + 4.6)
          for (const o of W.Z.exits || [])
            if (hyp(x - o.x, z - o.z) < o.r + 0.6) {
              hit = true;
              break;
            }
        if (!hit)
          for (const o of W.hucre(x, z).c)
            if (o.r > 1.3 && hyp(x - o.x, z - o.z) < o.r) {
              hit = true;
              break;
            }
        if (hit) return Math.max(1.7, q - 0.5);
      }
      return c.d;
    };
    let D = reach(c.pitch),
      up = 0;
    if (D < c.d * 0.72)
      for (let u = 0.14; c.pitch + u < 1.1; u += 0.14) {
        const d = reach(c.pitch + u);
        if (d > D + 0.5) {
          D = d;
          up = u;
        }
        if (D >= c.d * 0.9) break;
      }
    this.lift = snap ? up : damp(this.lift || 0, up, up > (this.lift || 0) ? 5 : 1.6, dt);
    const pt = c.pitch + this.lift,
      cp = Math.cos(pt),
      sx = Y * cp,
      sy = Math.sin(pt),
      sz = C * cp;
    if (pt !== c.pitch) D = Math.min(D, reach(pt));
    this.cd = snap ? D : damp(this.cd, D, D < this.cd ? 12 : 3, dt);
    const T = V(tx, ty, tz);
    this.ct = snap || !this.ct ? T : this.ct.lerp(T, 1 - Math.exp(-14 * dt));
    cam.position.set(
      this.ct.x + sx * this.cd,
      Math.max(this.ct.y + sy * this.cd, W.T.h(this.ct.x + sx * this.cd, this.ct.z + sz * this.cd) + 0.35),
      this.ct.z + sz * this.cd,
    );
    this.cl = this.cl || V(0, 0, 0);
    this.cl.copy(this.ct);
    cam.lookAt(this.cl);
  },
  /** oda kamerası: önü açık ev maketi gibi, oyuncuyu yumuşakça izler */
  odaKam(dt, snap) {
    const c = this.cam,
      q = this.W.Z.room,
      cam = G.cam;
    c.yaw = Math.max(-0.55, Math.min(0.55, c.yaw + IN.yaw));
    c.pitch = Math.max(0.5, Math.min(1.05, c.pitch + IN.pitch));
    IN.yaw = IN.pitch = 0;
    const w = q.R ? q.R * 2 : q.w,
      d = Math.min(9.6, w * 0.42 + 4.3),
      gx = Math.max(0.2, w / 2 - 2.6),
      gz = Math.max(0.2, q.d / 2 - 1.9),
      tx = Math.max(-gx, Math.min(gx, this.p.x * 0.8)),
      tz = Math.max(-gz, Math.min(gz, this.p.z * 0.75)) - 0.15,
      T = V(tx, 0.62, tz),
      k = snap || !this.ct ? 1 : 1 - Math.exp(-4.5 * dt);
    this.ct = snap || !this.ct ? T : this.ct.lerp(T, k);
    const cp = Math.cos(c.pitch);
    this.od = snap ? d : damp(this.od || d, d, 3, dt);
    cam.position.set(this.ct.x + Math.sin(c.yaw) * cp * this.od, this.ct.y + Math.sin(c.pitch) * this.od, this.ct.z + Math.cos(c.yaw) * cp * this.od);
    this.cl = this.cl || V(0, 0, 0);
    this.cl.copy(this.ct);
    cam.lookAt(this.cl);
  },
};
