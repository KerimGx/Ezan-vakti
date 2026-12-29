// Dünyadaki nesneler: sandık, kristal, meşale, sis kapıları
import * as THREE from 'three';
import { E, tween } from '../core.js';
import { outer } from '../world/zones.js';
import * as PR from '../world/props.js';
import * as HE from '../world/hikayeesya.js';
import { Actor } from '../gfx/models.js';
import { glowSprite, tex } from '../gfx/fx.js';
import { fl } from './state.js';
import { KRIS } from '../data/story.js';
import { SK, sandikG, sandikK } from '../world/sandik.js';
const hyp = Math.hypot;
export const Nesne = {
  /** sandık ağı: gövde + menteşeden dönen kapak. ry yoksa en yakın yola, içeride odanın ortasına bakar */
  sandikKur(q, ry) {
    const W = this.W,
      id = outer(this.zone).replace('yol_', ''),
      ic = !!W.Z.indoor,
      dolu = !fl(q.id);
    if (ry === undefined) {
      ry = Math.atan2(-q.x, -q.z + 2);
      if (!ic) {
        let b = 1e9;
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * 6.283;
          let c = 0;
          for (const u of [1.3, 2.2, 3.4]) {
            const X = q.x + Math.sin(a) * u,
              Z = q.z + Math.cos(a) * u;
            c += W.T.pd(X, Z) + (W.walkable(X, Z, q.y) && !W.cols.some(k => k !== q.col && hyp(k.x - X, k.z - Z) < k.r + 0.35) ? 0 : 6) + Math.abs(W.T.h(X, Z) - q.y) * 3;
          }
          if (c < b) {
            b = c;
            ry = a;
          }
        }
      }
    }
    if (!ic && !q.sy) {
      let m = -99;
      for (const [u, v] of [
        [-0.5, -0.35],
        [0.5, -0.35],
        [0.5, 0.35],
        [-0.5, 0.35],
      ])
        m = Math.max(m, W.T.h(q.x + u * Math.cos(ry) + v * Math.sin(ry), q.z - u * Math.sin(ry) + v * Math.cos(ry)));
      q.y = m + 0.03;
    }
    const cocuk = (g, y, z) => {
      const m = W.mesh(g, 0, y, z);
      W.scene.remove(m);
      return m;
    };
    q.mesh = W.mesh(sandikG(id, dolu ? 0 : 1, ic ? 0 : 1), q.x, q.y, q.z);
    q.mesh.rotation.y = ry;
    const kp = cocuk(sandikK(id), SK.H + 0.012, -SK.D / 2 - 0.012);
    q.mesh.add(kp);
    q.kp = kp;
    const AC = -1.95;
    kp.rotation.x = dolu ? 0 : AC;
    let isik = null;
    q.ac = async () => {
      isik = glowSprite('#ffe08a', 1.5);
      isik.position.set(0, 0.5, 0);
      isik.material.opacity = 0;
      q.mesh.add(isik);
      await tween(
        0.13,
        k => {
          kp.rotation.x = 0.035 * Math.sin(k * 9.4);
        },
        E.lin,
      );
      tween(
        0.62,
        k => {
          isik.material.opacity = 0.75 * k;
          isik.position.y = 0.42 + k * 0.3;
        },
        E.lin,
      );
      await tween(
        0.55,
        k => {
          const s = 1.5,
            t = k - 1;
          kp.rotation.x = AC * (1 + (s + 1) * t * t * t + s * t * t);
        },
        E.lin,
      );
    };
    q.bosalt = () => {
      const e = q.mesh,
        y = sandikG(id, 1, ic ? 0 : 1);
      if (isik)
        tween(
          0.6,
          k => {
            isik.material.opacity = 0.75 * (1 - k);
          },
          E.lin,
        ).then(() => {
          if (this.W !== W) return;
          const n = W.mesh(y, q.x, q.y, q.z);
          n.rotation.y = ry;
          e.remove(isik);
          e.remove(kp);
          n.add(kp);
          W.scene.remove(e);
          q.mesh = n;
        });
    };
  },
  look(q) {
    const o = q.d,
      W = this.W,
      y = W.height(o.x, o.z);
    if (o.look === 'mesale') {
      const on = !!fl('mesale' + o.k);
      if (q.on === on) return;
      if (q.mesh) W.scene.remove(q.mesh);
      q.on = on;
      q.mesh = W.mesh(PR.brazier(on), o.x, y, o.z);
      q.mesh.scale.setScalar(1.5);
      if (!q.col) q.col = W.collide(o.x, o.z, 0.7);
      if (on) {
        const g = glowSprite('#ffb04a', 6);
        g.position.set(0, 1, 0);
        q.mesh.add(g);
      }
      return;
    }
    if (q.mesh || q.a) return;
    if (o.esya) {
      // hikâye eşyası: { esya: hikayeesya adı | Geo, ne: [], y | dy, ry, s, isik, kati }
      q.mesh = W.mesh(typeof o.esya === 'string' ? HE[o.esya](...(o.ne || [])) : typeof o.esya === 'function' ? o.esya() : o.esya, o.x, o.y ?? y + (o.dy || 0), o.z);
      q.mesh.rotation.y = o.ry || 0;
      if (o.s) q.mesh.scale.setScalar(o.s);
      if (o.isik) {
        const g = glowSprite(o.isik, 1.5);
        g.position.y = 0.3;
        g.material.opacity = 0.55;
        q.mesh.add(g);
        q.spark = 1;
      }
      if (o.kati) q.col = W.collide(o.x, o.z, o.kati);
      return;
    }
    if (o.look === 'kristal') {
      const c = KRIS[o.k].c;
      q.mesh = W.mesh(PR.crystal(c[0], c[1], o.k % 3, 0.8), o.x, y, o.z);
      q.mesh.scale.setScalar(2.2);
      const g = glowSprite(c[0], 3.6);
      g.position.y = 0.9;
      g.material.opacity = 0.55;
      q.mesh.add(g);
      q.col = W.collide(o.x, o.z, 1.1);
    } else if (o.look === 'inci' || o.look === 'parilti') {
      const g = new THREE.Group();
      if (o.look === 'inci') {
        const m = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 20, 14),
          new THREE.MeshPhongMaterial({ color: '#fff4f8', emissive: '#8a7f9a', shininess: 120, specular: '#ffffff' }),
        );
        g.add(m);
      }
      g.add(glowSprite(o.look === 'inci' ? '#ffd9f0' : '#fff0a8', 1.9));
      g.position.set(o.x, y + 0.5, o.z);
      W.scene.add(g);
      q.mesh = g;
      q.spark = 1;
    } else if (o.look === 'leg' || o.look === 'yaren') {
      const a = new Actor(o.sp);
      a.position.set(o.x, y, o.z);
      a.rotation.y = Math.atan2(this.p.x - o.x, this.p.z - o.z);
      if (o.look === 'leg') {
        a.scale.setScalar(1.15);
        q.spark = 1;
      }
      W.scene.add(a);
      q.a = a;
      q.col = W.collide(o.x, o.z, a.radius * 0.7);
    }
  },
  fog(x, z, R) {
    const g = new THREE.Group(),
      n = Math.max(14, Math.round(R * 4.5)),
      big = R > 5;
    for (let i = 0; i < n; i++) {
      const s = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: tex('smoke'), color: i % 3 ? '#6a4f98' : '#8f78c4', transparent: true, opacity: 0.8, depthWrite: false }),
      );
      const a = (i / n) * 6.283,
        q = big ? R * (i % 5 ? 0.92 : 0.55) : i % 3 ? R * 0.75 : R * 0.3;
      s.position.set(Math.sin(a) * q, 0.6 + (i % 4) * 0.75, Math.cos(a) * q);
      s.scale.setScalar((big ? 3.6 : 2.6) + (i % 3) * 0.7);
      s.userData = { x: s.position.x, y: s.position.y, i };
      g.add(s);
    }
    g.position.set(x, this.W.height(x, z), z);
    this.W.scene.add(g);
    const f = { g, k: 1 };
    this.fogs.push(f);
    return f;
  },
  clearFog(f) {
    this.fogs.splice(this.fogs.indexOf(f), 1);
    if (f.col) this.W.uncollide(f.col);
    tween(
      1.6,
      k =>
        f.g.children.forEach(s => {
          s.material.opacity = 0.8 * (1 - k);
          s.position.y = s.userData.y + k * 2.5;
          s.scale.setScalar(3 + k * 3);
        }),
      E.lin,
    ).then(() => this.W?.scene.remove(f.g));
  },
};
