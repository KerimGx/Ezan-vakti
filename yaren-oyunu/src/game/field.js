// Gezinti: oyuncu, kamera, yoldaş, yabaniler, kişiler, geçişler ve hikâye betikleri
import * as THREE from 'three';
import { G, wait, tween, damp, dampA, E, toScreen } from '../core.js';
import { World, Q } from '../world/world.js';
import { ZONES, outer } from '../world/zones.js';
import * as PR from '../world/props.js';
import { Actor, modelInfo, trimModels } from '../gfx/models.js';
import { Particles } from '../gfx/particles.js';
import { toon } from '../gfx/materials.js';
import { glowSprite, tex } from '../gfx/fx.js';
import { S, SET, fl, set, give, save, healAll, lead, avgLv, alive, addYaren, beadN, kilik, ihramda } from './state.js';
import { Hac } from './hac.js';
import { umreAdim, umreTik, ihramYol } from './umre.js';
import { Kultur } from './kultur.js';
import '../data/mekke.js';
import '../data/kultur.js';
import { tak } from '../gfx/calgi.js';
import { make, stats, nameOf } from './rules.js';
import { SPECIES, suda, DEX } from '../data/species.js';
import { AGR, SHY, evAt } from '../data/yasam.js';
import { ITEMS } from '../data/items.js';
import { TR, teamOf, starters, arasSp } from '../data/trainers.js';
import { STORY, P, objective, SIDE, KRIS } from '../data/story.js';
import { SANDIK } from '../data/story2.js';
import '../data/yolcular.js';
import { PLACES, BONCUK } from '../data/places.js';
import { sandikG, sandikK, SK } from '../world/sandik.js';
import { h, icon, pic, btn, root, show, elTag, itIcon } from '../ui/dom.js';
import { Hud, IN, fade, say, ask, toast, itemToast, banner, modal, cine, closeDialog } from '../ui/hud.js';
import { ring } from '../ui/ring.js';
import { runBattle } from './battle.js';
import { sfx, music, cry, amb } from '../audio.js';
import { openMenu, openShop, openStone, openTakas } from '../ui/menu.js';
import { seviye, sec, balikDog, balikAI, yuzenYoldas, odaKur, odaCanli } from './canli.js';
import { oltaAt, suNokta, balikN, OLTA } from './olta.js';
import { GUN, gunK } from '../world/gun.js';
import { SAAT, vakitKur, ilerlet, simdiki, kildi, abdestBoz, bekleSaat, VK, huzurK, huzurDus } from './vakit.js';
import { Cami, abdestAl, acikNamaz } from './camihayat.js';
import { suYeri } from './abdest.js';
import { vakitPanel } from '../ui/namazpanel.js';
import { camiId } from '../world/camiler.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  r = Math.random,
  hyp = Math.hypot;
/** arkadaş katılırsa ikili savaş, yoksa her zamanki savaş */
const savas = async o => (await G.ark?.ortak(o)) || runBattle(o);
const LOOT = {
  koy: [
    ['simit', 2],
    ['yag', 3],
  ],
  ova: [
    ['yag', 3],
    ['simit', 3],
    ['ayran', 2],
  ],
  teras: [
    ['altin_yag', 2],
    ['borek', 2],
    ['cay', 1],
  ],
  vadi: [
    ['ceviz', 1],
    ['altin_yag', 3],
    ['borek', 3],
  ],
  magara: [
    ['ceviz', 1],
    ['baklava', 2],
    ['gok_yag', 1],
  ],
  doruk: [
    ['ceviz', 2],
    ['gok_yag', 2],
    ['mesir', 1],
  ],
  kale: [
    ['ceviz', 2],
    ['gok_yag', 3],
    ['mesir', 1],
  ],
  liman: [
    ['kabuk', 6],
    ['altin_yag', 2],
    ['borek', 2],
  ],
  orman: [
    ['altin_yag', 3],
    ['ceviz', 1],
    ['cay', 2],
  ],
  bozkir: [
    ['gok_yag', 1],
    ['ceviz', 1],
    ['baklava', 2],
  ],
  yol_ova: [
    ['yag', 3],
    ['ayran', 2],
    ['simit', 3],
  ],
  yol_teras: [
    ['altin_yag', 1],
    ['borek', 2],
    ['yag', 4],
  ],
  yol_vadi: [
    ['altin_yag', 2],
    ['ayran', 3],
    ['lokum', 2],
  ],
  yol_magara: [
    ['altin_yag', 3],
    ['cay', 2],
    ['ceviz', 1],
  ],
  yol_doruk: [
    ['gok_yag', 1],
    ['baklava', 1],
    ['cay', 3],
  ],
  yol_kale: [
    ['gok_yag', 2],
    ['mesir', 1],
    ['baklava', 2],
  ],
  yol_liman: [
    ['simit', 4],
    ['altin_yag', 1],
    ['kabuk', 5],
  ],
  yol_orman: [
    ['ceviz', 1],
    ['cay', 2],
    ['altin_yag', 2],
  ],
  yol_bozkir: [
    ['gok_yag', 1],
    ['ayran', 3],
    ['ceviz', 1],
  ],
  mekke: [
    ['hurma', 5],
    ['zemzem', 2],
    ['gok_yag', 2],
    ['ceviz', 1],
  ],
  yol_mekke: [
    ['hurma', 3],
    ['altin_yag', 3],
    ['ayran', 3],
  ],
};
export const F = {
  ...Cami,
  W: null,
  busy: 0,
  cam: { yaw: 0, pitch: 0.4, d: 7.4 },
  npcs: [],
  wild: [],
  objs: [],
  fogs: [],
  trail: [],
  grace: 0,
  // ---------- bölge kurulumu ----------
  async load(zone, at, o = {}) {
    this.auto = null;
    this.folYer = null;
    if (!ZONES[zone]) {
      zone = 'koy';
      at = null;
    }
    this.busy++;
    vakitKur();
    const onceki = this.W ? outer(this.zone) : null;
    if (!o.nofade) await fade(1);
    this.unload();
    const Z = ZONES[zone],
      ic = !!Z.indoor,
      kp = typeof at === 'string' && (at === 'in' || at.startsWith('r_'));
    S.zone = zone;
    this.zone = zone;
    const W = (this.W = new World(zone, { lit: ic ? true : zone === 'koy' ? !!fl('son') || !!o.lit : !!Z.aydin || !!fl(Z.lit) }));
    const sc = W.scene;
    this.fx = W.fx = new Particles(sc);
    const e = typeof at === 'string' ? Z.entry[at] : at || Z.spawn;
    this.ry = e.ry ?? 0;
    this.p = V(e.x, W.height(e.x, e.z), e.z);
    if (at && typeof at === 'object' && this.dar()) {
      const q = Z.shrine || Z.spawn;
      this.p.set(q.x, W.height(q.x, q.z + 2.4), q.z + 2.4);
    }
    if ((typeof at === 'string' && !kp) || o.push) for (let q = 0; q < 30; q++) W.move(this.p, Math.sin(this.ry) * 0.22, Math.cos(this.ry) * 0.22);
    this.cam.yaw = ic ? 0 : kp ? this.ry : this.ry + Math.PI;
    this.cam.pitch = ic ? 0.74 : 0.38;
    this.kapiT = 1.1;
    this.camFix = null;
    this.hero = new Actor(kilik());
    this.hizA = null;
    sc.add(this.hero);
    this.spd = 0;
    W.mills?.forEach((m, i) => {
      m.on = !!fl('mill' + i);
      m.sp = m.on ? 1 : 0;
    });
    this.story = STORY[zone] || { npc: [] };
    this.balik = [];
    this.yuzen = null;
    this.tik = null;
    this.sakin = [];
    this.npcs = [];
    this.objs = [];
    this.fogs = [];
    this.wild = [];
    this.groups = [];
    this.follow = null;
    this.trail = [];
    this.pl = PLACES[zone] || { chest: SANDIK[zone] || [], bead: [] };
    if (ic) odaKur(this);
    this.populate();
    this.hac = zone === 'mekke' ? new Hac(this) : null;
    this.kul = new Kultur(this);
    this.cemKur();
    this.kusKur();
    this.setFollow();
    if (Z.wild)
      Z.wild.forEach(g => {
        const q = { ...g, t0: 0, live: 0 };
        this.groups.push(q);
        if (fl('starter')) for (let i = 0; i < g.n; i++) this.spawnWild(q, true);
      });
    for (const g of Z.fish || []) {
      const q = { ...g, t0: 0, live: 0, su: 1 };
      this.groups.push(q);
      for (let i = 0; i < g.n; i++) balikDog(this, q, true);
    }
    W.apply();
    G.scene = sc;
    G.update = dt => this.update(dt);
    G.cam.fov = 44;
    G.cam.updateProjectionMatrix();
    this.snap();
    if (!this.hud)
      this.hud = new Hud({
        menu: t => this.menu(t),
        action: () => this.action(),
        dost: () => G.ark?.panel(),
        busy: () => this.busy > 0,
        vakit: () => {
          if (!this.busy) this.run(() => this.namazPanel());
        },
      });
    this.hud.refresh();
    this.refresh();
    set('v_' + zone);
    this.muzik(1);
    trimModels(ic ? 30 : 44);
    G.r.compile?.(sc, G.cam);
    this.grace = 2.5;
    if (!o.nosave) this.save();
    if (!o.stay) {
      await fade(0);
      if (ic || onceki !== zone) banner(Z.name, Z.sub, ic);
      this.hud.visible(true);
      if (Z.indoor && Z.cami && S.team.length && !fl('cami_y')) {
        set('cami_y');
        toast('Ayakkabılarını rafa bıraktın. Yarenin avluda seni bekliyor.', icon('cami'), null);
      }
    }
    this.busy--;
    if (!o.noenter && this.story.enter) {
      this.run(() => this.story.enter(A));
    }
  },
  unload() {
    if (!this.W) return;
    G.ark?.kaldir();
    this.cemSil();
    this.kusSil();
    this.hac?.sil();
    this.hac = null;
    this.kul?.sil();
    this.kul = null;
    this.sabitY = null;
    for (const x of [...this.npcs, ...this.wild, ...this.objs, ...(this.balik || []), ...(this.sakin || []), ...(this.yuzen ? [this.yuzen] : [])]) this.drop(x);
    this.balik = [];
    this.sakin = [];
    this.yuzen = null;
    this.tik = null;
    this.kapEt?.el.remove();
    this.kapEt = null;
    this.hero?.dispose();
    this.follow?.a.dispose();
    this.W.dispose();
    this.W = null;
  },
  drop(x) {
    x.el?.remove();
    if (x.a) {
      this.W?.scene.remove(x.a);
      x.a.dispose();
    }
    if (x.mesh) this.W?.scene.remove(x.mesh);
    if (x.col) this.W?.uncollide(x.col);
  },
  /** hikâye durumuna göre kişi ve nesneleri yeniler */
  populate() {
    const W = this.W,
      st = this.story,
      keep = new Set();
    for (const d of st.npc) {
      const ok = !d.if || d.if();
      let n = this.npcs.find(x => x.d === d);
      if (!ok) {
        if (n) {
          this.drop(n);
          this.npcs.splice(this.npcs.indexOf(n), 1);
        }
        continue;
      }
      if (n) continue;
      const m = d.tr ? TR[d.tr].m : P[d.who].m,
        a = new Actor(m);
      a.position.set(d.x, W.height(d.x, d.z), d.z);
      a.rotation.y = d.ry || 0;
      W.scene.add(a);
      if (m === 'balikci' || m === 'dede') a.anim.k = 0.8;
      if (d.poz) {
        a.anim.pose = d.poz;
        a.anim.bekle = false;
      }
      if (d.dy) a.position.y += d.dy;
      if (d.cal) tak(a, d.cal);
      n = { d, a, x: d.x, z: d.z, ry: d.ry || 0, col: W.collide(d.x, d.z, 0.42), n: d.tr ? TR[d.tr].n : P[d.who].n };
      this.npcs.push(n);
    }
    for (const o of st.obj || []) {
      const ok = !o.if || o.if() || o.look === 'mesale';
      let q = this.objs.find(x => x.d === o);
      if (!ok) {
        if (q) {
          this.drop(q);
          this.objs.splice(this.objs.indexOf(q), 1);
        }
        continue;
      }
      if (q) {
        this.look(q);
        continue;
      }
      q = { d: o, x: o.x, z: o.z, r: o.r };
      this.objs.push(q);
      this.look(q);
    }
    this.pl.chest.forEach(([x, z, ry], i) => {
      const id = `c_${this.zone}_${i}`;
      if (this.objs.some(q => q.id === id)) return;
      const q = { id, x, z, r: 1.9, y: W.height(x, z), col: W.collide(x, z, 0.6) };
      this.sandikKur(q, ry);
      /* kapağın iç yüzü döşeli: açılınca arkası görünmez */ q.d = {
        t: 'Aç',
        ic: 'sandik',
        dead: () => fl(id),
        do: async () => {
          set(id);
          sfx('sandik');
          await q.ac(1);
          this.fx.emit({ kind: 'star', n: 18, p: V(x, q.y + 0.7, z), r: 0.3, sp: [0.6, 2], v: [0, 1.6, 0], c: ['#ffe9a0', '#ffd15c'], s: [0.2, 0.45], life: [0.5, 1.1] });
          const T = LOOT[outer(this.zone)],
            L = T[(i + (W.Z.indoor ? this.zone.length : 0)) % T.length];
          await wait(0.45);
          A.give(L[0], L[1]);
          const m = 40 + ((avgLv() * 14) | 0);
          A.money(m);
          q.bosalt();
          this.save();
        },
      };
      this.objs.push(q);
    });
    this.pl.bead.forEach(([x, z], i) => {
      const id = `${this.zone}_${i}`;
      if (S.beads[id] || this.objs.some(q => q.id === id)) return;
      const y = W.height(x, z),
        g = new THREE.Group();
      const m = W.mesh(PR.nazar(), 0, 0, 0);
      W.scene.remove(m);
      g.add(m);
      const gl = glowSprite('#7fc4ff', 1.5);
      gl.material.opacity = 0.5;
      g.add(gl);
      g.position.set(x, y + 0.75, z);
      W.scene.add(g);
      this.objs.push({ id, x, z, bead: 1, mesh: g, y: y + 0.75 });
    });
    for (const g of st.gates || []) {
      let f = this.fogs.find(q => q.d === g);
      if (g.if() && !f) {
        f = this.fog(g.x, g.z, g.r);
        f.d = g;
        f.col = W.collide(g.x, g.z, g.r);
      } else if (!g.if() && f) this.clearFog(f);
    }
    for (const e of W.Z.exits || []) {
      const lock = this.locked(e) && !W.Z.aydin;
      let f = this.fogs.find(q => q.e === e);
      if (lock && !f) {
        f = this.fog(e.x, e.z, e.r + 0.6);
        f.e = e;
      } else if (!lock && f) this.clearFog(f);
    }
  },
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
    if (!ic) {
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
  locked(e) {
    return e.kapi ? false : ihramYol(e) ? true : this.zone === 'koy' ? !fl('t_aras0') : e.need && !fl(e.need);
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
  refresh() {
    if (!this.W) return;
    this.populate();
    const o = (this.ob = umreAdim() || objective()),
      q = this.hedef || o;
    this.hud?.quest(q.t, q.s);
    this.hud?.refresh();
  },
  save() {
    S.pos = { x: +this.p.x.toFixed(2), z: +this.p.z.toFixed(2), ry: +this.ry.toFixed(2) };
    save();
  },
  // ---------- yabaniler ----------
  spawnWild(g, first) {
    let x,
      z,
      k = 0;
    do {
      const a = r() * 6.283,
        q = Math.sqrt(r()) * g.r;
      x = g.x + Math.sin(a) * q;
      z = g.z + Math.cos(a) * q;
    } while (
      ++k < 30 &&
      (!this.W.walkable(x, z, this.W.height(x, z)) || !this.W.free(x, z, 0.6) || this.W.T.slope(x, z) > 0.8 || hyp(x - this.p.x, z - this.p.z) < (first ? 9 : 15))
    );
    if (k >= 30) return;
    const lv = seviye(this, g.lv),
      sp = evAt(sec(g.t), lv, 0.35),
      c = make(sp, lv, { shiny: r() < 0.016 });
    const a = new Actor(sp, { lo: true });
    if (c.sh) a.u.uHue.value = 1.35;
    a.position.set(x, this.W.height(x, z), z);
    a.rotation.y = r() * 6.28;
    this.W.scene.add(a);
    g.live++;
    this.wild.push({ c, a, g, p: a.position, ry: a.rotation.y, st: 'dur', t: r() * 4, tx: x, tz: z, v: 0, tired: 0 });
  },
  wildAI(w, dt) {
    const W = this.W,
      p = w.p,
      dx = this.p.x - p.x,
      dz = this.p.z - p.z,
      d = hyp(dx, dz),
      sp = w.c.sp;
    w.t -= dt;
    w.tired -= dt;
    const far = d > 34;
    w.a.visible = !far;
    if (far) {
      if (w.t < 0) w.t = 1;
      return;
    }
    const facing = (Math.sin(w.ry) * dx + Math.cos(w.ry) * dz) / (d || 1);
    const sees = d < (AGR.has(sp) ? 7.5 : 5.5) && (facing > -0.15 || (d < 3.2 && this.spd > 3.6)) && this.grace <= 0 && !this.busy;
    let want = 0,
      goal = null;
    if (w.st === 'kov') {
      if (d > 12 || w.t < 0 || this.busy) {
        w.st = 'dur';
        w.t = 2;
        w.tired = 5;
      } else {
        goal = [this.p.x, this.p.z];
        want = 4.7;
      }
    } else if (w.st === 'kac') {
      if (w.t < 0) {
        w.st = 'dur';
        w.t = 2.5;
        w.tired = 6;
        w.a.anim.mood = null;
      } else {
        goal = [p.x - dx * 4 + dz * w.sd, p.z - dz * 4 - dx * w.sd];
        want = 4.9;
      }
    } else if (sees && w.tired <= 0) {
      if (AGR.has(sp)) {
        this.emote(w, '!');
        cry(sp, 1, 0.6);
        w.st = 'kov';
        w.t = 6;
      } else if (SHY.has(sp)) {
        this.emote(w, '!');
        w.st = 'kac';
        w.t = 1.7;
        w.sd = r() < 0.5 ? 1.6 : -1.6;
      } else {
        if (w.st !== 'bak') {
          w.st = 'bak';
          this.emote(w, '?');
        }
        w.t = 1.5;
      }
    } else if (w.st === 'bak') {
      if (w.t < 0) {
        w.st = 'dur';
        w.tired = 4;
      } else if (d > 2.2) {
        goal = [this.p.x, this.p.z];
        want = 0.8;
      }
    } else if (w.t < 0) {
      if (w.st === 'gez') {
        w.st = 'dur';
        w.t = 1.5 + r() * 4;
        w.oc = r() < 0.4;
        if (w.oc) w.t += 4;
        if (r() < 0.18) w.a.anim.play('happy');
      } else {
        w.st = 'gez';
        w.t = 5;
        const a = r() * 6.28,
          q = r() * w.g.r;
        w.tx = w.g.x + Math.sin(a) * q;
        w.tz = w.g.z + Math.cos(a) * q;
      }
    }
    if (w.st === 'gez') {
      goal = [w.tx, w.tz];
      want = 1.15;
      if (hyp(w.tx - p.x, w.tz - p.z) < 0.7) w.t = -1;
    }
    w.v = damp(w.v, want, 6, dt);
    if (goal && w.v > 0.05) {
      const a = Math.atan2(goal[0] - p.x, goal[1] - p.z);
      w.ry = dampA(w.ry, a, 7, dt);
      if (!W.move(p, Math.sin(w.ry) * w.v * dt, Math.cos(w.ry) * w.v * dt, 0.3 + w.a.radius * 0.3)) {
        if (w.st === 'gez') w.t = -1;
        else w.ry += 2 * dt;
      }
    } else p.y = W.height(p.x, p.z);
    w.a.rotation.y = w.ry;
    w.a.anim.speed = w.v / 3.2;
    w.a.anim.otur = w.st === 'dur' && w.oc ? 1 : 0;
    if (w.a.anim.sleep && w.st !== 'dur') {
      w.a.anim.sleep = false;
    }
    w.a.anim.lookY = w.st === 'bak' ? 0.2 : 0;
    if (d < 26 || (this.fr + this.wild.indexOf(w)) % 3 === 0) w.a.update(d < 26 ? dt : dt * 3);
    if (w.c.sh && r() < dt * 3) this.fx.emit({ kind: 'star', p: V(p.x, p.y + w.a.height * 0.6, p.z), r: w.a.radius, c: '#fff2a8', s: 0.3, life: 0.6 });
    if (!this.busy && this.grace <= 0 && d < 0.75 + w.a.radius * 0.55) {
      const back = facing < -0.25 && w.st !== 'kov';
      this.wildBattle(w, back);
    }
  },
  async wildBattle(w, back) {
    this.busy++;
    const i = this.wild.indexOf(w);
    sfx('karsilas');
    const f = this.W.Z.arena;
    try {
      const x = await savas({ arena: f, foes: [w.c], wild: 1, first: back ? 2 : 0, ...this.bopt() });
      if (i >= 0) this.wild.splice(this.wild.indexOf(w), 1);
      this.drop(w);
      w.g.live--;
      w.g.t0 = 22 + r() * 18;
      await this.afterBattle(x.res);
    } finally {
      this.busy--;
      this.grace = 2.6;
    }
  },
  bopt() {
    return {
      xpk: huzurK(),
      hide: () => {
        this.kul?.sustur();
        this.hud.visible(false);
      },
      back: () => {
        this.W.apply();
        this.hud.visible(true);
        this.muzik();
        this.setFollow();
        this.refresh();
      },
    };
  },
  async afterBattle(res) {
    huzurDus();
    if (res === 'lose') {
      await this.defeat();
      return false;
    }
    this.save();
    await fade(0);
    return true;
  },
  async defeat() {
    healAll();
    abdestBoz();
    const sh = ZONES[this.zone].shrine,
      sp = this.W.Z.spawn;
    this.camFix = null;
    if (sh) this.p.set(sh.x, this.W.height(sh.x, sh.z + 2.4), sh.z + 2.4);
    else this.p.set(sp.x, 0, sp.z);
    this.ry = Math.PI;
    this.setFollow();
    this.follow && this.setPosFollow();
    this.snap();
    await fade(0);
    await say(null, (sh ? "Fener Taşı'nın sıcağında gözünü açtın." : 'Sıcak odada bir nefes aldın.') + ' Yarenlerin dinlendi. Bir dahaki sefere daha kararlılar!');
    this.hud.refresh();
    this.save();
  },
  setPosFollow() {
    const f = this.follow;
    f.p.set(this.p.x + 1.2, this.p.y, this.p.z + 0.8);
    this.trail = [];
    f.a.position.copy(f.p);
  },
  // ---------- etkileşim ----------
  emote(w, t) {
    const e = h('div', 'mark', t);
    e.style.fontSize = '2.2rem';
    e.style.color = t === '!' ? '#ffd76f' : '#bfe6ff';
    root().append(e);
    const t0 = G.t,
      a = w.a;
    const f = () => {
      if (G.t - t0 > 0.9 || !this.W) {
        e.remove();
        return;
      }
      const s = toScreen(V(a.position.x, a.position.y + a.height + 0.35, a.position.z));
      e.style.left = s.x + 'px';
      e.style.top = s.y + 'px';
      requestAnimationFrame(f);
    };
    f();
  },
  nearest() {
    let b = null,
      bd = 9;
    const px = this.p.x + Math.sin(this.ry) * 0.5,
      pz = this.p.z + Math.cos(this.ry) * 0.5;
    for (const n of this.npcs) {
      const d = hyp(n.x - px, n.z - pz);
      if (d < 1.9 && d < bd) {
        bd = d;
        b = { t: 'Konuş', ic: n.d.shop ? 'akce' : 'konus', n };
      }
    }
    for (const o of this.objs) {
      if (o.bead || o.d.dead?.()) continue;
      const d = hyp(o.x - px, o.z - pz);
      if (d < o.r && d - 0.3 < bd) {
        bd = d;
        b = { t: o.d.t, ic: o.d.ic, o };
      }
    }
    const s = this.W.Z.shrine;
    if (s) {
      const d = hyp(s.x - px, s.z - pz);
      if (d < 2 && d < bd) {
        bd = d;
        b = { t: 'Dinlen', ic: 'fener', s };
      }
    }
    for (const k of this.W.Z.doors || []) {
      const d = hyp(k.x + k.nx * 0.5 - this.p.x, k.z + k.nz * 0.5 - this.p.z);
      if (d < 1.7 && d < bd) {
        bd = d;
        b = { t: 'Gir', ic: 'kapi', k };
      }
    }
    const ak = G.ark?.yakinda(px, pz);
    if (ak && ak[0] < bd) b = ak[1];
    if (!b) {
      const q = suNokta(this);
      if (q) b = { t: 'Olta At', ic: 'olta', q };
    }
    return b;
  },
  action() {
    const a = this.near;
    if (!a || this.busy) return;
    if (a.ark) G.ark.panel();
    else if (a.s) this.run(() => this.stone());
    else if (a.k) this.gir(a.k);
    else if (a.q) this.run(() => oltaAt(this, A, a.q));
    else if (a.o)
      this.run(async () => {
        this.face(a.o);
        await a.o.d.do(A);
        this.refresh();
      });
    else this.talk(a.n);
  },
  /** kapıdan içeri */
  gir(k) {
    if (this.busy) return;
    if (k.need && !fl(k.need)) {
      if (this.kapiT > 0) return;
      this.kapiT = 4;
      this.run(() => say(null, k.msg || 'Kapı kilitli.'));
      return;
    }
    sfx('kapi');
    this.load(k.to, 'in');
  },
  /** en yakın kapının adı */
  kapilar(dt) {
    this.kapiT -= dt;
    const W = this.W,
      p = this.p;
    let b = null,
      bd = 5.2;
    if (!this.busy)
      for (const k of W.Z.doors || []) {
        const d = hyp(k.x - p.x, k.z - p.z);
        if (d < bd) {
          bd = d;
          b = k;
        }
      }
    if (!b && !this.busy && !W.Z.indoor) {
      bd = 13;
      for (const e of W.Z.exits || []) {
        const d = hyp(e.x - p.x, e.z - p.z);
        if (d < bd) {
          bd = d;
          b = e;
        }
      }
    }
    if (b && b.nx != null && bd < 1.5 && this.kapiT <= 0 && this.spd > 0.9) {
      const dot = -(Math.sin(this.ry) * b.nx + Math.cos(this.ry) * b.nz),
        lat = Math.abs((p.x - b.x) * b.nz - (p.z - b.z) * b.nx);
      if (dot > 0.55 && lat < 0.75) {
        this.gir(b);
        return true;
      }
    }
    if (this.kapEt?.k !== b) {
      this.kapEt?.el.remove();
      this.kapEt = null;
      if (b) {
        const el = h(
          'div',
          'mark kapim',
          icon((b.nx == null ? this.locked(b) : b.need && !fl(b.need)) ? 'kilit' : b.nx == null ? 'pusula' : 'kapi'),
          b.name,
          b.hedef ? h('small', '', b.hedef) : null,
        );
        root().append(el);
        this.kapEt = { k: b, el };
      }
    }
    if (this.kapEt) {
      const e = this.kapEt.el,
        s = toScreen(b.nx == null ? V(b.x, W.height(b.x, b.z) + 2.7, b.z) : V(b.x + b.nx * 0.3, W.height(b.x + b.nx, b.z + b.nz) + 2.25, b.z + b.nz * 0.3));
      const R = Math.min(innerHeight * 0.0365, innerWidth * 0.0195);
      for (const n of this.npcs)
        if (n.el && n.mk.endsWith('n') && n.el.style.display !== 'none') {
          const q = parseFloat(n.el.style.left) - s.x,
            y = parseFloat(n.el.style.top),
            k = n.mk.length > 1 ? 4.6 : 2.1;
          if (Math.abs(q) < 10 * R && s.y > y - k * R && s.y < y + 2.2 * R) s.y = y - k * R;
        }
      e.style.display = s.v ? '' : 'none';
      e.style.left = s.x + 'px';
      e.style.top = s.y + 'px';
    }
    return false;
  },
  /** betik çalıştır: kontrolü kapat, bitince geri ver */
  async run(f) {
    this.busy++;
    this.hud.visible(false);
    try {
      await f();
    } catch (e) {
      console.error(e);
    }
    closeDialog();
    cine(false);
    this.camFix = null;
    this.busy--;
    if (!this.busy) {
      this.hud.visible(true);
      this.refresh();
    }
    this.grace = Math.max(this.grace, 1.6);
    if (this.gec && !this.busy) {
      const g = this.gec;
      this.gec = null;
      await this.load(g.z, g.at);
    }
  },
  face(o) {
    this.ry = Math.atan2(o.x - this.p.x, o.z - this.p.z);
  },
  two(n) {
    this.face(n);
    n.want = n.d.sabit ? null : Math.atan2(this.p.x - n.x, this.p.z - n.z);
    const mx = (n.x + this.p.x) / 2,
      mz = (n.z + this.p.z) / 2,
      dx = n.x - this.p.x,
      dz = n.z - this.p.z,
      L = hyp(dx, dz) || 1;
    if (this.W.Z.indoor) {
      if (n.d.imam && this.p.x < 0) {
        this.camFix = { p: V(-0.1, 1.85, -2.7), l: V(-1.75, 0.85, -4.75), k: 4 };
        this.spk = n;
        return;
      }
      const yan = Math.abs(dx) < 1 ? (mx > 0.4 ? -3 : 3) : 0,
        sn = this.W.Z.room.w / 2 - 0.7;
      this.camFix = { p: V(Math.max(-sn, Math.min(sn, mx * 0.92 + yan)), 1.75, mz + (yan ? 2.4 : 3.9)), l: V(mx, 0.82, mz - 0.1), k: 4 };
      this.spk = n;
      return;
    }
    let best = null;
    for (const s of [1, -1]) {
      const cx = mx + (dz / L) * 3.6 * s - (dx / L) * 1.5,
        cz = mz - (dx / L) * 3.6 * s - (dz / L) * 1.5;
      let bad = Math.max(0, this.W.height(cx, cz) - n.a.position.y);
      for (const c of this.W.cols) if (hyp(c.x - cx, c.z - cz) < c.r + 0.7) bad += 2;
      for (const b of this.W.boxes) if (hyp(b.x - cx, b.z - cz) < Math.max(b.w, b.d) + 1) bad += 4;
      const da = Math.abs(((Math.atan2(cx - mx, cz - mz) - this.cam.yaw + 9.42) % 6.283) - 3.14);
      bad += da * 0.3;
      if (!best || bad < best.bad) best = { cx, cz, bad };
    }
    const y = Math.max(n.a.position.y, this.p.y);
    this.camFix = { p: V(best.cx, Math.max(y + 1.55, this.W.height(best.cx, best.cz) + 0.6), best.cz), l: V(mx + (dx / L) * 0.25, y + 0.72, mz + (dz / L) * 0.25), k: 4 };
    this.spk = n;
  },
  async talk(n) {
    const d = n.d;
    await this.run(async () => {
      this.two(n);
      sfx('selam');
      if (d.tr) await this.duelNpc(n);
      else await d.talk(A);
      n.want = n.d.sabit ? null : n.ry;
      this.spk = null;
    });
    this.refresh();
  },
  async duelNpc(n) {
    const d = n.d,
      t = TR[d.tr],
      who = { n: t.n, m: t.m, pt: t.m === 'golge' ? 0.75 : t.m.startsWith('cocuk') ? 1.4 : 1 };
    if (fl('t_' + d.tr)) {
      if (d.after) await d.after(A);
      else await say(who, t.post || t.win);
      return;
    }
    if (d.pre) await d.pre(A);
    else if (t.pre) await say(who, t.pre);
    if (await A.duel(d.tr)) {
      if (d.post) await d.post(A);
      else if (t.win) await say(who, t.win);
      if (d.block) {
        const a = n.a,
          x0 = n.x;
        this.W.uncollide(n.col);
        n.col = null;
        a.anim.speed = 0.5;
        await tween(0.9, k => {
          n.x = x0 + k * 3;
          a.position.x = n.x;
          a.position.y = this.W.height(n.x, n.z);
          a.rotation.y = 1.57;
        });
        a.anim.speed = 0;
        n.col = this.W.collide(n.x, n.z, 0.42);
        n.ry = -1.4;
        n.want = -1.4;
      }
      this.save();
    }
  },
  async stone() {
    healAll();
    S.heal = { z: this.zone };
    this.hero.anim.play('lift');
    sfx('sifa');
    const s = this.W.Z.shrine,
      y = this.W.height(s.x, s.z);
    this.fx.emit({
      kind: 'star',
      n: 30,
      p: V(s.x, y + 1, s.z),
      r: 1.2,
      sp: [0.4, 1.6],
      v: [0, 1.4, 0],
      c: ['#ffe9a0', '#ffc46a', '#ffffff'],
      s: [0.2, 0.45],
      life: [0.7, 1.5],
    });
    this.fx.shock(V(s.x, y + 0.1, s.z), '#ffd98a', 4, 0.9);
    this.save();
    this.hud.refresh();
    await wait(0.5);
    const to = await openStone(this);
    if (to && ihramda()) await say(null, 'İhramdasın. Umreni tamamlamadan başka diyara geçilmez.');
    else if (to)
      await this.load(
        to,
        (() => {
          const q = ZONES[to].shrine;
          return { x: q.x, z: q.z + 2.4, ry: Math.PI };
        })(),
      );
  },
  menu(t) {
    if (this.busy) return;
    this.busy++;
    G.paused = true;
    this.hud.stop();
    openMenu(t, this).then(() => {
      G.paused = false;
      this.busy--;
      this.setFollow();
      this.refresh();
      this.save();
    });
  },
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
    if (this.spd > 0.6 && G.t - IN.drag > 1.1 && !this.busy) {
      let d = (this.ry + Math.PI - c.yaw) % 6.2832;
      if (d > Math.PI) d -= 6.2832;
      if (d < -Math.PI) d += 6.2832;
      const s = Math.abs(d);
      if (s < 2.5) c.yaw += d * dt * 0.55 * Math.min(1, this.spd / 5) * (s < 0.1 ? 0 : 1);
    }
    const tx = this.p.x,
      ty = this.p.y + 1.15,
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
        if (!hit && y < this.p.y + 5)
          for (const b of W.boxes) {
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
          for (const o of W.cols)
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
    D = Math.min(D, reach(pt));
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
  update(dt) {
    const W = this.W;
    if (!W) return;
    this.fr = (this.fr || 0) + 1;
    this.grace -= dt;
    S.time += dt;
    const p = this.p;
    let mv = 0;
    if (!this.busy) {
      const m = Math.min(1, hyp(IN.x, IN.y));
      if (m > 0.05) {
        const a = Math.atan2(IN.x, IN.y) + this.cam.yaw;
        this.ry = dampA(this.ry, a, 13, dt);
        mv = m > 0.82 ? 5.6 : m * 4.4;
      }
    }
    if (this.auto) {
      const [ax, az] = this.auto,
        d = hyp(ax - p.x, az - p.z);
      if (d < 0.15) {
        this.auto.done();
        this.auto = null;
      } else {
        this.ry = dampA(this.ry, Math.atan2(ax - p.x, az - p.z), 10, dt);
        mv = Math.min(2.6, d * 4);
      }
    }
    this.spd = damp(this.spd, mv, 11, dt);
    if (this.spd > 0.08) {
      const x0 = p.x,
        z0 = p.z;
      W.move(p, Math.sin(this.ry) * this.spd * dt, Math.cos(this.ry) * this.spd * dt, 0.32);
      const re = hyp(p.x - x0, p.z - z0);
      if (re < this.spd * dt * 0.3) this.spd *= 0.8;
      const ad = Math.floor((this.hero.anim.phase + 0.25) / Math.PI);
      if (ad !== this.adN && this.spd > 0.4) {
        this.adN = ad;
        sfx(W.Z.indoor ? (W.Z.cami ? 'hali' : 'adim_tahta') : W.Z.snow ? 'adim_kar' : W.height(p.x, p.z) > W.T.h(p.x, p.z) + 0.05 ? 'adim_tahta' : 'adim');
        if (this.spd > 4 && !W.Z.indoor)
          this.fx.emit({ kind: 'smoke', n: 2, p: V(p.x, p.y + 0.08, p.z), r: 0.15, v: [0, 0.4, 0], c: W.Z.pal.path, s: 0.16, s1: 0.55, life: 0.5, a: 0.4, add: false });
      }
    } else p.y = damp(p.y, W.height(p.x, p.z), 14, dt);
    if (mv > 4.8) this.kosu = 1;
    else if (this.kosu && !mv) {
      this.kosu = 0;
      if (!W.Z.indoor)
        this.fx.emit({
          kind: 'smoke',
          n: 5,
          p: V(p.x + Math.sin(this.ry) * 0.25, p.y + 0.08, p.z + Math.cos(this.ry) * 0.25),
          r: 0.2,
          v: [Math.sin(this.ry) * 0.7, 0.35, Math.cos(this.ry) * 0.7],
          c: W.Z.pal.path,
          s: 0.18,
          s1: 0.7,
          life: 0.55,
          a: 0.4,
          add: false,
        });
    }
    this.vakitTik(dt);
    if (this.sabitY != null) p.y = this.sabitY;
    const H = this.hero;
    H.position.x = p.x;
    H.position.z = p.z;
    H.position.y = damp(H.position.y, p.y, 18, dt);
    if (Math.abs(H.position.y - p.y) > 1.5) H.position.y = p.y;
    H.rotation.y = this.ry;
    H.anim.speed = (this.hizA ?? this.spd) / 5;
    if (H.anim.hold !== 'olta') H.anim.hold = !H.anim.pose && (!W.lit || (W.Z.dark && !W.Z.indoor) || this.geceMi()) ? 'lamp' : null;
    H.update(dt);
    this.tik?.(dt);
    this.fol(dt);
    this.hac?.update(dt);
    this.kul?.update(dt);
    umreTik(this, dt);
    yuzenYoldas(this, dt);
    for (const b of [...this.balik]) balikAI(this, b, dt);
    odaCanli(this, dt);
    this.camiCanli(dt);
    for (const n of this.npcs) {
      const d = hyp(n.x - p.x, n.z - p.z);
      n.a.visible = d < 48;
      if (d < 48) n.a.ayrinti(n.a.position.distanceTo(G.cam.position));
      if (n.namaz) {
        n.a.update(dt);
        n.a.anim.lookY = 0;
        this.mark(n, 99);
        continue;
      }
      if (d < 48) {
        if (n.d.gez && !n.tmp && !n.home) this.gezgin(n, d, dt);
        if (n.want != null) {
          const f0 = Math.abs(((((n.want - n.a.rotation.y + 9.4248) % 6.2832) + 6.2832) % 6.2832) - 3.1416);
          n.a.rotation.y = dampA(n.a.rotation.y, n.want, 6, dt);
          n.a.anim.speed = f0 > 0.22 ? 0.32 : 0;
        }
        if (!n.sel && !n.d.sabit && d < 5 && !this.busy && this.grace < 1.5 && !n.a.anim.act && !n.tmp) {
          n.sel = 1;
          if (r() < 0.75) n.a.anim.play(r() < 0.7 ? 'wave' : 'nod');
        }
        if (d < 5.5) {
          let q = Math.atan2(p.x - n.x, p.z - n.z) - n.a.rotation.y;
          q = ((q + 9.4248) % 6.2832) - 3.1416;
          n.a.anim.lookY = damp(n.a.anim.lookY, Math.max(-0.7, Math.min(0.7, q)), 5, dt);
        } else n.a.anim.lookY = damp(n.a.anim.lookY, 0, 3, dt);
        n.a.update(dt);
      }
      this.mark(n, d);
      if (n.d.tr && !this.busy && !fl('t_' + n.d.tr) && d < (n.d.block ? 3 : 3.4) && Math.abs(n.a.position.y - p.y) < 1.6 && this.grace <= 0 && !n.no) {
        n.no = 1;
        setTimeout(() => (n.no = 0), 6000);
        this.emote(n, '!');
        sfx('unlem');
        this.talk(n);
      }
    }
    for (const o of this.objs) {
      if (o.a) {
        o.a.ayrinti(o.a.position.distanceTo(G.cam.position));
        o.a.update(dt);
      }
      if (o.bead) {
        o.mesh.rotation.y += dt * 2;
        o.mesh.position.y = o.y + Math.sin(G.t * 2 + o.x) * 0.1;
        if (!this.busy && hyp(o.x - p.x, o.z - p.z) < 1 && Math.abs(o.y - 0.75 - p.y) < 1.5) {
          S.beads[o.id] = 1;
          sfx('boncuk');
          this.fx.emit({ kind: 'star', n: 14, p: V(o.x, o.y, o.z), sp: [1, 2.4], c: ['#7fd0ff', '#ffffff'], s: 0.3, life: 0.6 });
          this.drop(o);
          this.objs.splice(this.objs.indexOf(o), 1);
          toast(`Nazar boncuğu! (${beadN()}/${BONCUK})`, icon('goz'), null);
          this.save();
          break;
        }
      } else if (o.spark && r() < dt * 5)
        this.fx.emit({
          kind: 'star',
          p: V(o.x, this.W.height(o.x, o.z) + 0.6, o.z),
          r: o.a ? o.a.radius : 0.5,
          v: [0, 0.7, 0],
          c: ['#fff6c8', '#ffd9f0'],
          s: [0.16, 0.38],
          life: 0.9,
        });
    }
    for (const f of this.fogs)
      for (const s of f.g.children) {
        const u = s.userData;
        s.position.x = u.x + Math.sin(G.t * 0.7 + u.i) * 0.35;
        s.position.y = u.y + Math.sin(G.t * 0.9 + u.i * 2) * 0.2;
        s.material.rotation = G.t * 0.12 * (u.i % 2 ? 1 : -1);
      }
    for (const w of [...this.wild]) this.wildAI(w, dt);
    for (const g of this.groups)
      if (g.live < g.n && fl('starter') && !this.busy) {
        g.t0 -= dt;
        if (g.t0 < 0) {
          g.t0 = 25;
          g.su ? balikDog(this, g) : this.spawnWild(g);
        }
      }
    if (this.kapilar(dt)) return;
    for (const e of W.Z.exits || []) {
      const d = hyp(e.x - p.x, e.z - p.z);
      if (d < e.r + (e.kapi ? 0.35 : 0.6) && !this.busy) {
        if (this.locked(e)) {
          const a = Math.atan2(p.x - e.x, p.z - e.z);
          this.run(async () => {
            this.auto = Object.assign([e.x + Math.sin(a) * (e.r + 3.4), e.z + Math.cos(a) * (e.r + 3.4)], { done: () => {} });
            await say(
              null,
              ihramYol(e)
                ? 'İhramdasın. Umreni tamamlamadan bu yoldan dönülmez.'
                : this.zone === 'koy'
                  ? 'Önce Nuri Dede ile konuşmalı, sonra Aras ile düello yapmalısın.'
                  : e.msg || 'Yoğun bir sis yolu kapatıyor. Bölgenin feneri yanmadan geçilmez.',
            );
            this.auto = null;
          });
        } else {
          if (e.kapi) sfx('kapi');
          this.load(e.to, e.at);
        }
        return;
      }
    }
    for (const g of this.story.gates || [])
      if (g.if() && !this.busy && hyp(g.x - p.x, g.z - p.z) < g.r + 1 && !(this.gt > G.t)) {
        this.gt = G.t + 8;
        toast(g.t, icon('golge'), 'hayir');
      }
    this.camUp(dt);
    G.ark?.kare(dt);
    this.fx.update(dt);
    W.update(dt, G.t, p, G.cam);
    if (this.fr % 4 === 0) {
      this.near = this.busy ? null : this.nearest();
      this.hud?.setAct(this.near && { t: this.near.t, ic: this.near.ic, k: this.near });
      if (this.near && this.hud.cur) this.hud.cur = { ...this.near };
      this.compass();
    }
    if (!W.lit && r() < dt * 7)
      this.fx.emit({
        kind: 'smoke',
        p: V(p.x + (r() - 0.5) * 26, p.y + 0.4, p.z + (r() - 0.5) * 26),
        v: [0.5, 0.1, 0.2],
        c: '#9a8fc0',
        s: 1.2,
        s1: 3,
        life: 3.2,
        a: 0.16,
        add: false,
      });
    if (r() < dt * (W.Z.dark ? 5 : 2.2) && W.lit) {
      const q = V(p.x + (r() - 0.5) * 18, p.y + 1 + r() * 3, p.z + (r() - 0.5) * 18);
      if (this.zone === 'koy') this.fx.emit({ kind: 'petal', p: q, v: [0.8, -0.4, 0.3], c: ['#ffc3d4', '#ffffff'], s: 0.13, life: 4, spin: 2, add: false });
      else if (this.zone === 'ova') this.fx.emit({ kind: 'petal', p: q, v: [1.2, -0.3, 0.4], c: ['#ff5a4a', '#ff8a6a'], s: 0.13, life: 4, spin: 2, add: false });
      else if (W.Z.indoor) {
        if (r() < 0.5)
          this.fx.emit({
            kind: 'dot',
            p: V((r() - 0.5) * W.Z.room.w * 0.8, 0.6 + r() * 2, (r() - 0.5) * W.Z.room.d * 0.8),
            v: [0.08, 0.05, 0.04],
            c: '#fff0c8',
            s: 0.035,
            life: 5,
            a: 0.7,
          });
      } else if (this.zone === 'orman')
        this.fx.emit({ kind: r() < 0.5 ? 'leaf' : 'glow', p: q, v: [0.5, -0.35, 0.2], c: ['#a8d86a', '#e8f08a'], s: 0.15, life: 4, spin: 1.5, add: false });
      else if (W.Z.dark || this.zone === 'kale') this.fx.emit({ kind: 'glow', p: q, v: [0.1, 0.25, 0.1], c: ['#9ff0ff', '#ffb0f0'], s: 0.22, life: 4 });
      else this.fx.emit({ kind: 'dot', p: q, v: [0.5, 0.1, 0.2], c: '#fff6d8', s: 0.06, life: 4, a: 0.8 });
    }
  },
  hint() {
    const t =
      'ontouchstart' in window
        ? 'Sol tarafta parmağını sürükleyerek yürü, sağ tarafta sürükleyerek etrafına bak.'
        : 'W A S D ile yürü, fareyle sürükleyerek bak, E ile etkileş.';
    toast(t, icon('el'), null);
  },
  /** kayıtlı yer artık bir binanın içinde ya da suda mı? */
  dar() {
    const W = this.W,
      p = this.p;
    return (
      !W.walkable(p.x, p.z, p.y) ||
      W.cols.some(c => hyp(c.x - p.x, c.z - p.z) < c.r * 0.8) ||
      W.boxes.some(b => {
        const x = p.x - b.x,
          z = p.z - b.z;
        return Math.abs(x * b.c - z * b.s) < b.w && Math.abs(x * b.s + z * b.c) < b.d;
      })
    );
  },
  // ---------- vakit ----------

  geceMi() {
    return !this.W?.Z.indoor && gunK(this.W?.Z || {}) === 1 && GUN.g > 0.55;
  },
  /** bölgenin müziği; gece açık havada gece ezgisi ve cırcırlar */
  muzik() {
    const Z = this.W?.Z;
    if (!Z) return;
    const g = (this.mzG = this.geceMi());
    music(g ? 'gece' : Z.music);
    amb(g ? 'gece_ses' : Z.indoor ? Z.amb || 'ic' : Z.amb || this.zone);
  },
  vakitTik(dt) {
    if (this.busy || !fl('starter')) {
      GUN.h = S.saat;
      return;
    }
    for (const e of ilerlet(dt / SAAT)) this.vakitOlay(e);
    if (this.mzG !== this.geceMi()) this.muzik();
    if ((this.vkT = (this.vkT || 0) - dt) < 0) {
      this.vkT = 0.8;
      this.hud?.vakit();
    }
  },
  /** vakit girdi, çıkıyor ya da yeni gün başladı */
  vakitOlay(e, sessiz) {
    if (e.gir) {
      if (!sessiz || e.gir === simdiki()) music('vakit', { once: true });
      this.kul?.ezan();
      if (sessiz) return;
      const cm = this.W.Z.indoor;
      if (cm) toast(`${e.gir.n} vakti girdi.`, icon(e.gir.ic), null);
      else banner(`${e.gir.n} Vakti`, e.gir.id === 'sabah' ? 'Namaz uykudan hayırlıdır' : 'Haydi namaza, haydi kurtuluşa');
      if (cm && this.W.Z.cami) this.cemKur();
      this.hud?.vakit();
      if (!fl('vk0')) {
        set('vk0');
        setTimeout(() => toast('Sağ üstteki saate dokun: vakitler ve en yakın cami.', icon('cami'), null), 3800);
      }
    } else if (e.az && !sessiz) toast(`${e.az.n} vakti çıkmak üzere.`, icon('vakit'), null);
  },
  async namazPanel(ic) {
    const su = suYeri(this),
      k = await vakitPanel({ su, ic: ic || (this.W.Z.indoor && this.W.Z.cami) });
    if (k === 'yol') this.camiyeYol();
    else if (k === 'abdest') await abdestAl(this, A);
    else if (k === 'seccade') await acikNamaz(this, A);
  },
  hedefKoy(o) {
    this.hedef = { s: 'Yol', ...o };
    this.refresh();
  },
  /** en yakın caminin kapısını pusulaya ver */
  camiyeYol() {
    const z0 = this.zone,
      seen = new Set([outer(z0)]),
      q = [outer(z0)];
    while (q.length) {
      const z = q.shift();
      if (z === 'mekke') {
        this.hedefKoy({ z, x: 12, y: 0, t: 'Mescid-i Haram yolunu izle.' });
        return;
      }
      if (ZONES[z].cami && !ZONES[z].indoor && (z === outer(z0) || fl('v_' + z) || !ZONES[z].yol)) {
        this.hedefKoy({ z: camiId(z), x: 0, y: 3, t: ZONES[z].cami.ad + ' yolunu izle.' });
        return;
      }
      for (const e of ZONES[z].exits || [])
        if (!seen.has(e.to)) {
          seen.add(e.to);
          q.push(e.to);
        }
    }
  },
  kahraman(ad) {
    const o = this.hero,
      a = new Actor(ad);
    a.position.copy(o.position);
    a.rotation.copy(o.rotation);
    this.W.scene.remove(o);
    o.dispose();
    this.W.scene.add(a);
    this.hero = a;
  },
  async mektuplar() {
    if (!S.v11) await this.mektup();
    if (!S.v12) await this.mektup12();
    if (!S.v13) await this.mektup13();
    if (!S.v14) await this.mektup14();
  },
  /** 1.3 kaydıyla dönen oyuncuya yenilikler */
  async mektup14() {
    S.v14 = 1;
    if (!fl('starter')) return;
    await this.run(async () => {
      sfx('esya');
      await say(null, 'Kanadı mürekkepli bir kırlangıç omzuna kondu. İki kişilik bir mektup getirmiş:');
      await say(null, '"Artık yolculuk tek başına değil! Sağ üstteki iki kişilik düğmeye dokun, bir oda kur, kodunu arkadaşına gönder."');
      await say(null, '"Aynı diyarda gezin, birbirinize düelloda meydan okuyun, ikili savaşlara omuz omuza girin."');
    });
    this.save();
  },
  /** 1.2 kaydıyla dönen oyuncuya yenilikler */
  async mektup13() {
    S.v13 = 1;
    if (!fl('starter')) return;
    await this.run(async () => {
      sfx('esya');
      await say(null, 'Taçlı bir kuş başının üstünde bir tur attı, önüne kum kokan bir mektup düştü:');
      await say(null, '"Bozkırın doğusunda yeni bir yol açıldı: Hicaz Yolu. Ucunda, sisin hiç uğramadığı bir şehir var: Mekke."');
      await say(null, '"Kervancı Bekir, Çınaraltı\'nda develerini yüklüyor. Kâbe\'yi görmek, umre yapmak istersen seni götürür."');
      await say(null, '"Bir de şehirleri yeniden dolaş. Her birinin artık kendi oyunu, kendi zanaatı, kendi ezgisi var."');
    });
    this.save();
  },
  /** 1.1 kaydıyla dönen oyuncuya yenilikler */
  async mektup12() {
    S.v12 = 1;
    if (!fl('starter')) return;
    await this.run(async () => {
      sfx('esya');
      await say(null, 'Bembeyaz bir güvercin önüne bir mektup bıraktı:');
      await say(null, '"Şehirlerin arasına uzun yollar döşendi. Fener Taşı\'yla geçmeden önce bir kez yürü, yol güzeldir."');
      await say(null, '"On şehrin onunda da bir cami yükseldi. Artık gün doğuyor, gün batıyor; beş vakit namaz kılınıyor."');
      await say(null, '"Sağ üstteki saate dokun, en yakın caminin yolunu bul. İmam seni bekliyor."');
    });
    this.save();
  },
  /** 1.0 kaydıyla dönen oyuncuya yenilikler */
  async mektup() {
    S.v11 = 1;
    if (!fl('starter')) return;
    await this.run(async () => {
      sfx('esya');
      await say(null, 'Bir martı omzuna kondu. Gagasında üç satırlık bir mektup var:');
      await say(null, '"Köyün güneyindeki yol açıldı! Yakamoz Limanı\'nda deniz seni bekliyor. Ovanın güneyinde bir orman, vadinin güneyinde bir göl var."');
      await say(null, '"Artık bütün evlerin kapısı açık, içeri buyur. Diyarlara da yüzlerce yeni yaren geldi."');
      await say(null, '"Balıklar suya döndü. Onlarla tanışmak istersen köydeki göletin iskelesinde Can\'ı bul, sana bir olta versin."');
      if (!S.olta) toast('Yeni: Olta için göletteki Can ile konuş.', icon('olta'), 'gorev');
    });
    this.save();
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
    const Y = this.camFix || d > 14 ? null : this.yanYer(f, gap, dt);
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
      if (v > 0.3 || this.spd < 0.3)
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
  /** yoldaş bir süre durunca oturur, keyfi yerindeyse sevinir */
  dinle(f, dt) {
    const a = f.a.anim;
    a.speed = f.sp0 / 4.6;
    if (f.sp0 > 0.08 || this.camFix) f.bek = 0;
    else {
      f.bek = (f.bek || 0) + dt;
      if (f.bek > 14 && r() < dt * 0.05 && !a.act) {
        a.play('happy');
        f.bek = 2;
      }
    }
    a.otur = f.bek > 3.2 ? 1 : 0;
  },
  /** yolda gidip gelen yolcu: oyuncu yaklaşınca durup selam verir */
  gezgin(n, d, dt) {
    const L = n.d.gez,
      a = n.a;
    if (n.gi == null) {
      n.gi = 1;
      n.gy = 1;
    }
    if (this.busy || d < 2.6) {
      n.gv = damp(n.gv || 0, 0, 8, dt);
      if (d < 2.6 && !this.busy) n.want = Math.atan2(this.p.x - n.x, this.p.z - n.z);
      a.anim.speed = n.gv / 3.2;
      return;
    }
    n.want = null;
    const [tx, tz] = L[n.gi],
      dx = tx - n.x,
      dz = tz - n.z,
      q = hyp(dx, dz);
    if (q < 0.3) {
      n.gi += n.gy;
      if (n.gi < 0 || n.gi >= L.length) {
        n.gy *= -1;
        n.gi += n.gy * 2;
      }
      return;
    }
    n.gv = damp(n.gv || 0, 1.5, 4, dt);
    a.rotation.y = dampA(a.rotation.y, Math.atan2(dx, dz), 5, dt);
    n.x += (dx / q) * n.gv * dt;
    n.z += (dz / q) * n.gv * dt;
    if (n.col) {
      n.col.x = n.x;
      n.col.z = n.z;
    }
    a.position.set(n.x, damp(a.position.y, this.W.height(n.x, n.z), 12, dt), n.z);
    n.ry = a.rotation.y;
    a.anim.speed = n.gv / 3.2;
  },
  mark(n, d) {
    const k = !this.busy && d < 26 ? (n.d.mark ? n.d.mark() : n.d.tr && !fl('t_' + n.d.tr) ? 'unlem' : null) : null,
      nm = !this.busy && d < 4.5;
    const key = (k || '') + (nm ? 'n' : '');
    if (n.mk !== key) {
      n.mk = key;
      n.el?.remove();
      n.el = null;
      if (key) {
        n.el = h('div', 'mark', k && icon(k), nm && n.n);
        if (k) n.el.style.setProperty('--m', k === 'akce' ? '#3aa39f' : k === 'yildiz' ? '#4aa85a' : n.d.tr ? '#ec6a4c' : '#f0a428');
        root().append(n.el);
      }
    }
    if (n.el) {
      const s = toScreen(V(n.x, n.a.position.y + 1.72 + (k ? Math.sin(G.t * 4) * 0.06 : 0), n.z));
      const R = Math.min(innerHeight * 0.0365, innerWidth * 0.0195),
        hud = s.y < 5.4 * R && (s.x > innerWidth - 17 * R || s.x < 25 * R);
      n.el.style.display = s.v && !hud ? '' : 'none';
      n.el.style.left = s.x + 'px';
      n.el.style.top = s.y + 'px';
    }
  },
  compass() {
    const o = this.hedef || this.ob;
    if (!o || !o.z || this.busy) {
      this.hud?.point(null);
      return;
    }
    let x = o.x,
      z = o.y;
    if (o.z !== this.zone) {
      const e = this.route(this.zone, o.z);
      if (!e) {
        this.hud.point(null);
        return;
      }
      x = e.x;
      z = e.z;
    }
    const d = hyp(x - this.p.x, z - this.p.z);
    if (d < 3) {
      if (this.hedef && o.z === this.zone) {
        this.hedef = null;
        this.refresh();
      }
      this.hud.point(null);
      return;
    }
    const a = Math.atan2(x - this.p.x, z - this.p.z) - this.cam.yaw;
    this.hud.point(Math.PI - a);
  },
  route(a, b) {
    const yol = z => [...(ZONES[z].exits || []), ...(ZONES[z].doors || [])],
      seen = new Set([a]),
      q = yol(a).map(e => [e.to, e]);
    while (q.length) {
      const [z, e] = q.shift();
      if (z === b) return e;
      if (seen.has(z)) continue;
      seen.add(z);
      for (const x of yol(z)) if (!seen.has(x.to)) q.push([x.to, e]);
    }
    return null;
  },
};
// ================= betik arayüzü =================
const A = (F.A = {
  say: (who, t) => {
    const n =
      who && (F.npcs.find(x => x.d.who && P[x.d.who] === who) || F.npcs.find(x => x.d.tr && TR[x.d.tr].n === who.n) || (F.tmp && F.tmp.who === who ? F.tmp : null));
    const T = t.length * 0.03 * 0.5 + 0.2;
    if (n) n.a.anim.talking = T;
    return say(who, t, {
      onDone: () => {
        if (n) n.a.anim.talking = 0;
        if (who && r() < 0.3 && F.hero && !F.hero.anim.act) F.hero.anim.play('nod');
      },
    });
  },
  ask,
  wait,
  sfx,
  cry,
  set,
  save: () => F.save(),
  refresh: () => F.refresh(),
  quest: t => {
    toast('Yeni görev: ' + t, icon('gorev'), 'gorev');
  },
  give: (k, n = 1) => {
    give(k, n);
    itemToast(k, n);
  },
  money: n => {
    S.money += n;
    toast(`${n} akçe`, icon('akce'), 'para');
  },
  ring: (p, c) => {
    const y = F.W.height(p[0], p[1]);
    F.fx.shock(V(p[0], y + 0.15, p[1]), c, 5, 0.9);
    F.fx.emit({ kind: 'star', n: 20, p: V(p[0], y + 1.4, p[1]), r: 0.8, sp: [0.6, 2], c, s: [0.2, 0.5], life: 1 });
  },
  millOn: async i => {
    const m = F.W.mills[i];
    F.camFix = { p: V(m.x + (m.x > 0 ? -9 : 9), F.W.height(m.x, m.z) + 4.5, m.z + 11), l: V(m.x, F.W.height(m.x, m.z) + 3.6, m.z), k: 2.4 };
    await fade(0);
    await wait(0.5);
    sfx('yel');
    m.on = true;
    await wait(1.9);
    F.populate();
  },
  uyu: async () => {
    const h1 = S.saat,
      g = h1 >= 18.5 || h1 < 5;
    const c = await ask(g ? ['Sabaha kadar uyu', 'Biraz kestir', 'Vazgeç'] : ['Biraz kestir', 'Akşama kadar dinlen', 'Vazgeç']);
    if (c === 2) return 0;
    const uz = g ? c === 0 : c === 1;
    if (uz && g && S.nam.top > 0 && !kildi(VK.yatsi) && (await ask(['Önce namazımı kılayım', 'Yine de uyu'])) === 0) return 0;
    await fade(1);
    healAll();
    abdestBoz();
    sfx('dinlen');
    if (uz) for (const e of bekleSaat(g ? VK.sabah : VK.aksam)) F.vakitOlay(e, 1);
    await wait(0.9);
    F.hud.refresh();
    F.hud.vakit();
    await fade(0);
    return uz ? 2 : 1;
  },
  rest: async () => {
    await fade(1);
    healAll();
    sfx('dinlen');
    await wait(0.9);
    F.hud.refresh();
    await fade(0);
  },
  shop: z => openShop(z),
  takas: () => openTakas(),
  bahce: async () => {
    await openMenu('bahce', F);
    F.setFollow();
  },
  balon: async () => {
    const to = await openStone(F, 'Balon Yolculuğu', 'Gördüğün diyarların üstünden süzülerek geç.');
    if (to) {
      const q = ZONES[to].shrine;
      await F.load(to, { x: q.x, z: q.z + 2.4, ry: Math.PI });
    }
  },
  olta: n => {
    S.olta = n;
    sfx('hazine');
    toast(OLTA[n].n + ' senin!', icon('olta'), 'gorev');
  },
  hediyeYaren: (sp, lv, sh) => {
    const c = make(sp, lv, { shiny: !!sh });
    addYaren(c);
    music('bag_jingle', { once: true });
    toast(`${SPECIES[sp].n} yarenin oldu!`, icon('can'), 'gorev');
    F.setFollow();
    F.hud.refresh();
  },
  async ritim(pos, n, col) {
    const y = F.W.height(...pos),
      c = V(pos[0], y + 1, pos[1]);
    let ok = 0;
    for (let i = 0; i < n; i++) {
      const g = await ring(() => toScreen(c), { col, dur: 0.95 - i * 0.08 });
      if (g > 1) {
        ok++;
        sfx('nota' + (i % 4));
        F.fx.emit({ kind: 'star', n: 8, p: c, r: 0.3, sp: [0.6, 1.6], c: [col, '#fff6d0'], s: [0.2, 0.4], life: 0.8 });
      } else sfx('hayir');
      await wait(0.25);
    }
    return ok;
  },
  load: (z, at, o) => F.load(z, at, o),
  F,
  ZONES,
  tara: q => oltaAt(F, A, q),
  balikN,
  follow: () => F.setFollow(),
  async duel(k) {
    cine(false);
    closeDialog();
    const t = TR[k];
    const x = await savas({
      arena: F.W.Z.arena,
      trainer: t,
      foes: teamOf(t, S.st, make),
      boss: t.boss,
      ease: ease(k),
      tut: k === 'aras0' ? tut : null,
      ...F.bopt(),
      back: () => {
        F.W.apply();
        F.muzik();
        F.setFollow();
      },
    });
    if (x.res !== 'win') {
      lost(k);
      await F.defeat();
      return false;
    }
    set('t_' + k);
    F.camFix && F.camUp(0, true);
    await fade(0);
    F.save();
    return true;
  },
  async wild(sp, lv, o = {}) {
    cine(false);
    closeDialog();
    const c = make(sp, lv, { mist: o.mist, boss: o.boss, shiny: o.shiny });
    const x = await savas({
      arena: F.W.Z.arena,
      foes: [c],
      wild: 1,
      ease: ease(sp),
      ...o,
      ...F.bopt(),
      back: () => {
        F.W.apply();
        F.muzik();
        F.setFollow();
      },
    });
    A.last = x;
    if (x.res === 'lose' || x.res === 'flee') {
      if (x.res === 'lose') {
        lost(sp);
        await F.defeat();
      } else await fade(0);
      return false;
    }
    if (o.mist !== 1 || !STORY.ova) await fade(0);
    else await fade(0);
    F.save();
    return true;
  },
  async walkIn(who, x, z) {
    cine(true);
    let n = F.npcs.find(q => (q.d.who && P[q.d.who] === who) || (q.d.tr && TR[q.d.tr].n === who.n));
    await wait(0.5);
    if (n) {
      n.home = [n.x, n.z, n.ry];
    } else {
      const a = new Actor(who.m);
      F.W.scene.add(a);
      n = { a, who, x, z, ry: 0, d: {}, tmp: 1 };
      F.npcs.push(n);
      F.tmp = n;
    }
    const p = F.p,
      L = hyp(x - p.x, z - p.z) || 1,
      k = Math.min(1, 1.9 / L),
      ex = p.x + (x - p.x) * k,
      ez = p.z + (z - p.z) * k,
      sx = p.x + ((x - p.x) / L) * 6.5,
      sz = p.z + ((z - p.z) / L) * 6.5;
    F.face({ x: ex, z: ez });
    if (n.col) {
      F.W.uncollide(n.col);
      n.col = null;
    }
    n.x = ex;
    n.z = ez;
    n.a.position.set(sx, F.W.height(sx, sz), sz);
    F.two(n);
    n.want = Math.atan2(p.x - ex, p.z - ez);
    n.a.rotation.y = n.want;
    n.a.anim.speed = 0.7;
    await tween(
      1.1,
      q => {
        const X = sx + (ex - sx) * q,
          Z = sz + (ez - sz) * q;
        n.a.position.set(X, F.W.height(X, Z), Z);
      },
      E.lin,
    );
    n.a.anim.speed = 0;
    n.a.anim.play('wave');
    await wait(0.5);
    F.leave = async () => {
      if (n.home) {
        [n.x, n.z, n.ry] = n.home;
      }
    };
    if (!F._w) {
      F._w = 1;
      const run = F.run.bind(F);
      F.run = async f => {
        await run(f);
        if (F.leave) {
          F.leave = null;
          const m = F.npcs.filter(q => q.tmp || q.home);
          for (const q of m) {
            if (q.home) {
              const [hx, hz, hr] = q.home;
              q.home = null;
              walkTo(q, hx, hz, hr);
            } else walkTo(q, q.x + (q.x - F.p.x) * 5, q.z + (q.z - F.p.z) * 5, 0, true);
          }
        }
      };
    }
  },
  async starter() {
    const X = [
        [-0.2, 1.7],
        [1.6, 2.4],
        [3.4, 1.7],
      ],
      As = starters.map((s, i) => {
        const a = new Actor(s);
        a.position.set(X[i][0], F.W.height(...X[i]), X[i][1]);
        a.rotation.y = 0.1;
        F.W.scene.add(a);
        a.anim.play('spawn');
        return a;
      });
    closeDialog();
    F.camFix = { p: V(1.6, F.W.height(1.6, 5.4) + 1.7, 7.2), l: V(1.6, F.W.height(1.6, 2) + 0.55, 1.8), k: 3 };
    const u = F.fx.update.bind(F.fx);
    F.fx.update = d => {
      u(d);
      As.forEach(a => a.update(d));
    };
    F.hero.visible = false;
    starters.forEach((s, i) => setTimeout(() => cry(s), i * 350));
    await wait(0.9);
    let ch = 0;
    const pick = await new Promise(res => {
      const cs = starters.map((s, i) => {
        const q = SPECIES[s],
          e = h('div', 'stc touch', pic(s, 'disc'), q.n, elTag(q.el[0]), h('small', '', q.d.split('.')[0] + '.'));
        e.addEventListener('pointerdown', () => {
          ch = i;
          cs.forEach((c, k) => c.classList.toggle('sel', k === i));
          cry(s);
          As[i].anim.play('happy');
          b.classList.remove('off');
          b.textContent = q.n + ' olsun!';
        });
        return e;
      });
      const b = btn('gold off', 'Bir yaren seç', () => {
        sh.remove();
        res(ch);
      });
      const m = h('div', 'panel modal', h('div', 'st3', cs), h('div', 'row', b));
      m.style.cssText = 'top:auto;bottom:.8rem;transform:translateX(-50%);animation:none;padding:.9rem 1.1rem 1rem';
      m.querySelector('.row').style.marginTop = '.7rem';
      const sh = h('div', 'shade', m);
      sh.style.background = 'none';
      root().append(sh);
    });
    S.st = starters[pick];
    const c = make(S.st, 5, { huy: 'sicak' });
    addYaren(c);
    set('starter');
    music('bag_jingle', { once: true });
    As.forEach((a, i) => {
      if (i !== pick) {
        a.anim.play('wave');
      }
    });
    As[pick].anim.play('happy');
    await wait(1.3);
    As.forEach(a => {
      F.W.scene.remove(a);
      a.dispose();
    });
    F.fx.update = u;
    F.hero.visible = true;
    F.setFollow();
    F.muzik();
    const n = F.npcs.find(q => q.d.who === 'dede');
    F.two(n);
    toast(`${SPECIES[S.st].n} yarenin oldu!`, icon('can'), 'gorev');
    F.save();
  },
  async aras0() {
    await A.walkIn(P.aras, F.p.x + 3, F.p.z + 2.4);
    await A.say(P.aras, 'Durun durun! Ben de geldim!');
    await A.say(P.aras, `Dede bana da bir yaren verdi: ${SPECIES[arasSp(S.st, 0)].n}! İki fenerci bir fenerciden iyidir.`);
    await A.say(P.aras, 'Yola çıkmadan bir ısınalım mı {ad}? Hadi, ilk düellomuz!');
    if (!(await A.duel('aras0'))) {
      await A.say(P.aras, 'Olur böyle şeyler! Hazır olunca bana haber ver, yine deneriz.');
      return A.aras0b();
    }
    await A.after0();
  },
  async aras0b() {
    await A.say(P.aras, 'Haydi, bir daha!');
    if (await A.duel('aras0')) await A.after0();
    else await A.aras0b();
  },
  async after0() {
    await A.say(P.aras, TR.aras0.win);
    await A.say(P.aras, 'Ben kuzeyden dolaşacağım, sen doğudan git. Yolda yine karşılaşırız!');
    const d = F.npcs.find(q => q.d.who === 'dede');
    F.two(d);
    await A.say(P.dede, 'İkiniz de yolunuzu bulacaksınız. Al evladım, şu yağları yanına al.');
    A.give('yag', 5);
    await A.say(P.dede, "Doğu kapısı Gelincik Ovası'na açılır. Fener Taşı görürsen mutlaka dokun; dinlenirsin.");
    F.save();
  },
  async light(pos) {
    F.camFix = null;
    const y = F.W.height(...pos),
      c = V(pos[0], y + 1, pos[1]);
    F.hero.anim.play('lift');
    for (let i = 0; i < 3; i++) {
      const g = await ring(() => toScreen(c), { col: '#ff9a3a', dur: 0.95 - i * 0.1 });
      if (g === 1) {
        i--;
        sfx('hayir');
        await wait(0.2);
        continue;
      }
      sfx('s_koz');
      F.fx.emit({ kind: 'flame', n: 10 + i * 6, p: c, r: 0.3, sp: [0.4, 1.4], v: [0, 1.8, 0], c: ['#ffd05a', '#ff8a2e'], s: [0.3, 0.7], life: 0.8, rot: 0 });
      await wait(0.2);
    }
    sfx('fener');
  },
  /** fener yakma töreni */
  async ceremony(flag, seal) {
    const W = F.W,
      t = W.Z.tower || { x: 0, z: -34 },
      ly = W.towerY || W.height(t.x, t.z) + 8;
    closeDialog();
    cine(true);
    music('toren', { once: true });
    const a = Math.atan2(F.p.x - t.x, F.p.z - t.z),
      D = 15;
    F.hero.anim.play('lift');
    F.camFix = { p: V(F.p.x + Math.sin(a + 0.5) * 3.4, F.p.y + 1.5, F.p.z + Math.cos(a + 0.5) * 3.4), l: V(F.p.x, F.p.y + 1.1, F.p.z), k: 3 };
    sfx('fener');
    await wait(1.3);
    const o = V(0, 0, 0),
      s = V(F.p.x, F.p.y + 1.7, F.p.z),
      e = V(t.x, ly, t.z),
      gl = glowSprite('#ffd98a', 1.6);
    W.scene.add(gl);
    F.camFix = {
      p: V(t.x + Math.sin(a + 0.35) * D, Math.max(ly + 1.5, W.height(t.x + Math.sin(a + 0.35) * D, t.z + Math.cos(a + 0.35) * D) + 2), t.z + Math.cos(a + 0.35) * D),
      l: V(t.x, ly - 1.6, t.z),
      k: 1.6,
    };
    await tween(
      1.9,
      k => {
        o.lerpVectors(s, e, k);
        o.x += Math.sin(k * 9) * (1 - k) * 1.2;
        o.y += Math.sin(k * 3.14) * 1.6;
        gl.position.copy(o);
        F.fx.emit({ kind: 'star', n: 2, p: o, r: 0.1, c: ['#fff2c0', '#ffd15c'], s: [0.2, 0.5], s1: 0.05, life: 0.9, g: 0.4 });
      },
      E.io,
    );
    W.scene.remove(gl);
    set(flag);
    G.shake = 0.25;
    sfx('isilti');
    sfx('gurle');
    F.fx.shock(e, '#fff0b8', 14, 1.4, { up: G.cam.position });
    F.fx.emit({ kind: 'star', n: 60, p: e, r: 0.6, sp: [3, 8], c: ['#fff6d0', '#ffd15c', '#ffb0c8'], s: [0.4, 1], life: [1, 2], drag: 1.5 });
    W.ignite();
    await wait(1.5);
    F.camFix = { p: V(t.x + Math.sin(a + 0.9) * (D + 12), ly + 9, t.z + Math.cos(a + 0.9) * (D + 12)), l: V(t.x, ly - 3, t.z), k: 0.7 };
    await wait(4.2);
    cine(false);
    healAll();
    if (seal) {
      const im = icon('fener');
      im.style.cssText = 'width:6rem;height:6rem;color:#f5b83d;filter:drop-shadow(0 .25rem 0 #c9851a)';
      sfx('gorev');
      await modal(
        seal,
        h(
          'div',
          '',
          im,
          h('p', '', 'Fener yandı! Bölgenin renkleri geri geldi.'),
          h(
            'p',
            '',
            KAYIP.includes(flag)
              ? `Kayıp fener: ${KAYIP.filter(fl).length} / 3`
              : `Yanan fener: ${['f_ova', 'f_teras', 'f_vadi', 'f_magara', 'f_doruk', 'f_kale', 'son'].filter(fl).length} / 7`,
          ),
        ),
        'Yola devam!',
      );
    }
    F.muzik();
    const n = F.npcs.find(q => q.d.keeper);
    if (n && flag !== 'f_kale') F.two(n);
    else F.camFix = null;
    F.refresh();
    F.save();
  },
  async karabasan() {
    const n = F.npcs.find(q => q.d.who === 'gece');
    F.two(n);
    cine(true);
    music('gerilim');
    G.shake = 0.4;
    sfx('gurle');
    await A.say(P.gece, 'Ne... ne oluyor? Sis artık beni dinlemiyor!');
    const k = new Actor('karabasan');
    const kx = 0,
      kz = -34.5;
    k.position.set(kx, F.W.height(kx, kz) + 0.6, kz);
    k.scale.setScalar(0.01);
    F.W.scene.add(k);
    const u = F.fx.update.bind(F.fx);
    F.fx.update = d => {
      u(d);
      k.update(d);
    };
    F.camFix = { p: V(2.2, F.W.height(0, -24) + 1.3, -24.5), l: V(0, F.W.height(kx, kz) + 2, kz), k: 2 };
    cry('karabasan');
    F.fx.stream(1.8, 60, () => ({
      kind: 'smoke',
      p: V(kx, k.position.y + 1, kz),
      r: 1.6,
      v: [0, 1.4, 0],
      c: ['#5a34a0', '#2a1460', '#8a5cff'],
      s: 1,
      s1: 2.6,
      life: 1.2,
      a: 0.7,
      add: false,
    }));
    await tween(1.7, q => k.scale.setScalar(0.01 + q * 1.7), E.out);
    k.anim.play('roar');
    G.shake = 0.5;
    await wait(0.6);
    for (const l of [
      'Dinlemek mi? Sen beni hiç çağırmadın küçük kız. Ben hep buradaydım.',
      'Söylenmemiş her korkuda, yastığa gömülen her ağlamada büyüdüm.',
      'Altı fener, bir avuç yaren... Gecenin kendisini nasıl yeneceksin?',
    ])
      await A.say(P.kara, l);
    await A.say(P.gece, '{ad}, kaç! Bu benim hatam...');
    if ((await A.ask(['Korkuyorum. Ama yalnız değilim!', 'Yarenlerim, birlikte!'])) >= 0) {
    }
    F.fx.update = u;
    F.W.scene.remove(k);
    k.dispose();
    closeDialog();
    set('t_gece');
    const ok = await A.wild('karabasan', 48, { boss: 3, ai: 3, ult: 1, nobond: 1, noflee: 1, mus: 'final' });
    if (!ok) return;
    F.two(n);
    cine(true);
    music('huzur');
    await A.say(P.kara, 'Işık... Neden... küçülüyorum...');
    await A.say(P.gece, 'Ne kadar da ufakmış. Bunca yıl... bundan mı korktum?');
    await A.say(P.gece, 'O gece uyuyakaldım. Fenerim söndü, yarenim karanlıkta kayboldu. Kimseye söyleyemedim.');
    await A.say(P.gece, 'Keşke biri bana "korkmak ayıp değil" deseydi.');
    await A.ask(['Korkmak ayıp değil.', 'Artık yalnız değilsin.']);
    const a = new Actor('anka');
    a.scale.setScalar(1.5);
    const y = F.W.height(0, -24);
    a.position.set(-14, y + 14, -10);
    F.W.scene.add(a);
    F.fx.update = d => {
      u(d);
      a.update(d);
      F.fx.emit({ kind: 'flame', p: a.position.clone().add(V(0, 1.4, 0)), r: 0.8, c: ['#ffd05a', '#ff8a5a', '#8ff0d0'], s: 0.4, s1: 0.05, life: 0.9 });
    };
    a.anim.speed = 1;
    cry('anka');
    F.camFix = { p: V(5, y + 2.2, -17), l: V(0, y + 2.6, -25), k: 2 };
    await tween(
      2.6,
      q => {
        a.position.set(-14 + 14 * q, y + 14 * (1 - q), -10 - 15 * q);
        a.rotation.y = 1 - q * 0.7;
      },
      E.out,
    );
    a.anim.speed = 0;
    G.shake = 0.15;
    await A.say(P.anka, 'Yanan her fener benim bir tüyümdür. Yandım, söndüm; şimdi yeniden doğuyorum.');
    await A.say(P.anka, 'Küçük bekçi, senin fenerin hiç sönmedi. Yalnızca üstünü örttün. Haydi, birlikte yakalım.');
    await A.ceremony('f_kale', 'Gece Mührü');
    await A.say(P.gece, 'Yıldızlar... Unutmuşum, ne kadar çoklar.');
    await A.say(P.gece, 'Köyünün feneri kaldı. Hadi git {ad}. Ben de arkandan geleceğim. Söz.');
    F.fx.update = u;
    F.save();
    await fade(1, true);
    await F.load('koy', { x: 9, z: 1, ry: -Math.PI / 2 }, { nofade: 1, noenter: 1 });
  },
  async ending() {
    cine(true);
    await A.say(P.dede, 'Geldin... Altı fenerin ışığı ufukta göründü, bir bir saydım.');
    await A.say(P.dede, 'Ben bu feneri altmış yıl yaktım. Son kez yakmak bana değil, sana düşer.');
    await A.say(P.dede, 'Hadi {ad}. Kaldır fenerini, köyümüz renklerini özledi.');
    set('son');
    F.populate();
    await A.ceremony('son', null);
    const names = F.npcs;
    closeDialog();
    await A.say(P.nine, 'Ay benim aslan kuzum! Mis gibi oldu her yer!');
    await A.say(P.aras, 'Başardık! Yani sen başardın. Ama ben de çok bağırdım kenardan!');
    await A.say(P.gece, 'Burası... çocukluğumun kokusu.');
    await A.say(P.dede, 'Bir varmış, bir yokmuş diye başlar masallar. Ama bizimki "hâlâ varmış" diye biter.');
    await credits();
    A.give('ceviz', 3);
    A.give('gok_yag', 3);
    await A.say(null, 'Yeni yolculuklar seni bekliyor: efsaneler uyandı, bekçiler yeniden düello istiyor!');
    F.save();
  },
  async legend(sp, lv, boss, L, o = {}) {
    for (const l of L) await A.say(null, l);
    if ((await A.ask(['Yaklaş', 'Geri çekil'])) !== 0) return;
    const c = SPECIES[sp];
    const ok = await A.wild(sp, lv, { boss, ai: 3, noflee: 1, mus: 'boss', ...o });
    if (!ok) return;
    set('leg_' + sp);
    if (!A.last.caught) {
      const y = make(sp, lv);
      addYaren(y);
      music('bag_jingle', { once: true });
      await A.say(null, `${c.n} başını eğdi. Seni sınadı ve beğendi: artık o da senin yarenin!`);
      toast(`${c.n} yarenin oldu!`, icon('can'), 'gorev');
      F.muzik();
    }
    F.save();
  },
  async tower() {
    await A.say(P.gece, 'Bin Bir Gece sınavına hoş geldin. Her gecede üç yaren, arada dinlenmek yok. En iyi derecen: ' + (S.tower || 0) + '.');
    if ((await A.ask(['Başlayalım', 'Vazgeç'])) !== 0) return;
    healAll();
    let n = 0;
    const pool = Object.values(SPECIES)
      .filter(s => !s.leg && !s.ev)
      .map(s => s.id);
    for (;;) {
      const lv = Math.round(Math.max(46, Math.min(60, avgLv() - 3)) + n * 0.8),
        foes = [0, 1, 2].map(() => make(pool[(r() * pool.length) | 0], Math.min(60, lv)));
      const x = await runBattle({
        arena: ['cayir', 'kiyi', 'kanyon', 'magara', 'kar', 'sis'][n % 6],
        trainer: { n: `${n + 1}. Gece`, m: 'golge', ai: 3, pay: 300 + n * 60 },
        foes,
        ...F.bopt(),
        back: () => {
          F.W.apply();
          F.muzik();
          F.setFollow();
        },
      });
      if (x.res !== 'win') {
        await F.defeat();
        break;
      }
      n++;
      S.tower = Math.max(S.tower || 0, n);
      await fade(0);
      if (n % 5 === 0) {
        A.give('ceviz', 2);
        A.give('mesir', 1);
      }
      S.team.forEach(c => {
        if (c.hp > 0) c.hp = Math.min(stats(c).can, (c.hp + stats(c).can * 0.3) | 0);
      });
      F.save();
      if ((await A.ask([`${n + 1}. geceye geç`, 'Burada bitir'])) !== 0) break;
    }
    toast(`Bin Bir Gece: ${n} gece`, icon('yildiz'), 'gorev');
    if (S.tower >= 5 && !fl('leg_karabasan')) {
      await A.say(P.gece, 'Beş gece... Sana birini emanet etmek istiyorum. Korkma, artık avucuma sığıyor.');
      await A.say(P.gece, 'Korkular sevilince küçülürmüş. Ona sen göz kulak ol, olur mu?');
      addYaren(make('karabasan', 45));
      set('leg_karabasan');
      music('bag_jingle', { once: true });
      toast('Karabasan yarenin oldu!', icon('can'), 'gorev');
      F.save();
    }
  },
});
const KAYIP = ['f_liman', 'f_orman', 'f_bozkir'];
const ease = k => 1 - 0.08 * Math.min(4, S.yen?.[k] || 0),
  lost = k => {
    S.yen = S.yen || {};
    S.yen[k] = (S.yen[k] || 0) + 1;
  };
F.A = A;
const tut = (b, B) => {
  const m =
    B.round === 0
      ? 'Bir hareket seç. <b>Etkili ▲</b> yazanlar daha çok hasar verir!'
      : B.round === 1
        ? 'Temel vuruş <b>Işık</b> doldurur, güçlü hareketler Işık harcar.'
        : B.round === 2
          ? 'Alttaki renkli çubuk <b>Uyum</b>. Dolunca Yaren Nefesi açılır!'
          : null;
  if (m) b.say(m, 5);
};
async function walkTo(n, x, z, ry, rm) {
  const a = n.a,
    x0 = a.position.x,
    z0 = a.position.z,
    L = hyp(x - x0, z - z0),
    W = F.W;
  n.want = null;
  a.rotation.y = Math.atan2(x - x0, z - z0);
  a.anim.speed = 0.55;
  const T = Math.min(4, L / 3.2);
  await tween(
    T,
    k => {
      if (F.W !== W) return;
      a.position.set(x0 + (x - x0) * k, W.height(x0 + (x - x0) * k, z0 + (z - z0) * k), z0 + (z - z0) * k);
      n.x = a.position.x;
      n.z = a.position.z;
    },
    E.lin,
  );
  if (F.W !== W) return;
  a.anim.speed = 0;
  if (rm) {
    F.drop(n);
    const i = F.npcs.indexOf(n);
    if (i >= 0) F.npcs.splice(i, 1);
    F.tmp = null;
  } else {
    n.x = x;
    n.z = z;
    n.want = ry;
    n.ry = ry;
    if (!n.col) n.col = W.collide(x, z, 0.42);
  }
}
async function credits() {
  music('jenerik');
  const L = [
    ['YAREN', 'Sönen Fenerler'],
    ['Hikâye, dünya ve yarenler', 'Bu oyundaki her yaren, her ezgi ve her diyar bu masal için özgün olarak hazırlandı.'],
    ['İlham', "Anadolu masalları, Kapadokya'nın bacaları, Pamukkale'nin suları, Karadeniz'in horonu, Van'ın kedileri, Kangal'ın sadakati"],
    ['Teşekkürler', 'three.js · Nunito · Baloo 2 · Lemonada'],
    ['Yarenlerin', S.team.map(c => nameOf(c)).join(', ')],
    ['Fenerci', S.name],
    ['', 'Korkmak ayıp değil. Yeter ki yanında bir ışık, bir de yaren olsun.'],
    ['SON', 'Ama fenerler hâlâ yanıyor...'],
  ];
  const d = h(
    'div',
    'credits',
    h(
      'div',
      '',
      L.map(([a, b]) => [h('h2', '', a), h('p', '', b)]),
    ),
  );
  root().append(d);
  await new Promise(res => {
    const t = setTimeout(done, 46000);
    const b = btn('soft sm', 'Geç', done);
    b.style.cssText = 'position:absolute;right:1.5rem;bottom:1.2rem';
    d.append(b);
    function done() {
      clearTimeout(t);
      d.remove();
      res();
    }
    window.__cr = done;
  });
  F.muzik();
}
