// Gezinti: oyuncu, kamera, yoldaş, yabaniler, kişiler, geçişler ve hikâye betikleri
import * as THREE from 'three';
import { G, damp, dampA, toScreen, tween, wait } from '../core.js';
import { World } from '../world/world.js';
import { ZONES, outer } from '../world/zones.js';
import * as PR from '../world/props.js';
import { Actor, trimModels } from '../gfx/models.js';
import { Particles } from '../gfx/particles.js';
import { glowSprite } from '../gfx/fx.js';
import { S, avgLv, beadN, fl, healAll, ihramda, kilik, save, set } from './state.js';
import { Hac } from './hac.js';
import { ihramYol, umreTik } from './umre.js';
import { Kultur } from './kultur.js';
import { tak } from '../gfx/calgi.js';
import { TR } from '../data/trainers.js';
import { P, STORY } from '../data/story.js';
import { SANDIK } from '../data/story2.js';
import { BONCUK, PLACES } from '../data/places.js';
import { h, icon, root, yerles, goster } from '../ui/dom.js';
import { Hud, IN, banner, cine, closeDialog, fade, say, toast } from '../ui/hud.js';
import { amb, music, sfx } from '../audio.js';
import { openMenu, openStone } from '../ui/menu.js';
import { balikAI, balikDog, odaCanli, odaKur, yuzenYoldas } from './canli.js';
import { oltaAt, suNokta } from './olta.js';
import { GUN, gunK } from '../world/gun.js';
import { SAAT, geceVakti, ilerlet, simdiki, vakitKur } from './vakit.js';
import { Cami, abdestAl, acikNamaz } from './camihayat.js';
import { suYeri } from './abdest.js';
import { vakitPanel } from '../ui/namazpanel.js';
import { enYakin, gecir, her, olay } from './eklenti.js';
import { Kamera } from './kamera.js';
import { Yaban } from './yaban.js';
import { Yoldas } from './yoldas.js';
import { Izci } from './izci.js';
import { Mektup } from './mektup.js';
import { Nesne } from './nesne.js';
import { LOOT } from '../data/ganimet.js';
import '../data/mekke.js';
import '../data/kultur.js';
import '../data/yolcular.js';
import '../data/sakin2.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  r = Math.random,
  hyp = Math.hypot,
  /** kilit bayrağı tek ad ya da liste olabilir; biri bile yanmadıysa kapalı */
  eksik = n => !!n && [].concat(n).some(k => !fl(k));
export const F = {
  ...Kamera,
  ...Yaban,
  ...Yoldas,
  ...Izci,
  ...Mektup,
  ...Nesne,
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
    this.gidis = 1; // bölge değişiyor (binek inmesin)
    vakitKur();
    if (o.ani) GUN.h = o.ani.saat ?? 10;
    const onceki = this.W ? outer(this.zone) : null;
    if (!o.nofade) await fade(1);
    this.unload();
    this.ani = o.ani || null; // geçmişten bir sahne: günlük hayat, eklentiler ve kayıt durur
    const Z = ZONES[zone],
      ic = !!Z.indoor,
      kp = typeof at === 'string' && (at === 'in' || at.startsWith('r_'));
    /* geçici bölge (iki kişilik etkinlik): kayıttaki yer değişmez */ this.gecici = !!o.gecici;
    if (!o.gecici) S.zone = zone;
    this.zone = zone;
    const W = (this.W = World.al(zone, {
      lit: o.ani ? o.ani.lit !== 0 : ic ? true : zone === 'koy' ? !!fl('son') || !!o.lit : !!Z.aydin || !!fl(Z.lit) || !!o.lit,
    }));
    const sc = W.scene;
    this.fx = W.fx = new Particles(sc);
    this.fx.yer = (x, z) => W.height(x, z);
    const e = typeof at === 'string' ? Z.entry[at] : at || Z.spawn;
    this.ry = e.ry ?? 0;
    this.p = V(e.x, W.height(e.x, e.z), e.z);
    let sonra = 0;
    if (at && typeof at === 'object' && !Z.deniz && this.dar()) {
      const q = Z.shrine || Z.spawn;
      sonra = 1;
      this.p.set(q.x, W.height(q.x, q.z + 2.4), q.z + 2.4);
    }
    if ((typeof at === 'string' && !kp) || o.push) for (let q = 0; q < 30; q++) W.move(this.p, Math.sin(this.ry) * 0.22, Math.cos(this.ry) * 0.22);
    this.cam.yaw = ic ? 0 : kp ? this.ry : this.ry + Math.PI;
    this.cam.pitch = ic ? 0.74 : 0.38;
    this.kapiT = 1.1;
    this.camFix = null;
    this.hero = new Actor(o.ani?.hero || kilik());
    if (!ic) this.hero.anim.zemin = (x, z) => W.height(x, z);
    this.hizA = null;
    sc.add(this.hero);
    this.spd = 0;
    W.mills?.forEach((m, i) => {
      m.on = !!fl('mill' + i);
      m.sp = m.on ? 1 : 0;
    });
    this.story = o.ani ? { npc: [] } : STORY[zone] || { npc: [] };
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
    this.pl = o.ani ? { chest: [], bead: [] } : PLACES[zone] || { chest: SANDIK[zone] || [], bead: [] };
    if (ic) odaKur(this);
    this.populate();
    this.hac = zone === 'mekke' ? new Hac(this) : null;
    this.kul = o.ani ? null : new Kultur(this);
    if (!o.ani) this.cemKur();
    this.kusKur();
    if (!o.ani) this.setFollow();
    if (Z.wild && !o.ani)
      Z.wild.forEach(g => {
        const q = { ...g, t0: 0, live: 0 };
        this.groups.push(q);
        if (fl('starter') && (!g.gc || geceVakti())) for (let i = 0; i < g.n; i++) this.spawnWild(q, true);
      });
    for (const g of (!o.ani && Z.fish) || []) {
      const q = { ...g, t0: 0, live: 0, su: 1 };
      this.groups.push(q);
      for (let i = 0; i < g.n; i++) balikDog(this, q, true);
    }
    her('kur', this);
    if (sonra) {
      // eklentinin kurduğu iskelede ya da köprüde kaydedilmişse oraya dönülür
      const y = this.p.clone();
      this.p.set(e.x, W.height(e.x, e.z), e.z);
      if (this.dar()) this.p.copy(y);
      else {
        this.hero.position.copy(this.p);
        if (this.follow) this.setPosFollow();
      }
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
        dost: () => !this.serbest && G.ark?.panel(),
        gorev: () => !this.serbest && this.menu('gorev'),
        iz: () => !this.serbest && this.izGoster(),
        busy: () => this.busy > 0 && !this.serbest,
        vakit: () => {
          if (!this.busy) this.run(() => this.namazPanel());
        },
      });
    this.hud.refresh();
    this.refresh();
    if (!o.ani && !o.gecici) {
      const once = this.sonBolge;
      this.sonBolge = zone;
      set('v_' + zone);
      olay('bolge', { z: zone, once });
    }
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
        toast('Ayakkabılarını rafa bıraktın. Ottomonun avluda seni bekliyor.', icon('cami'), null);
      }
    }
    this.busy--;
    this.gidis = 0;
    if (!o.noenter && this.story.enter) {
      this.run(() => this.story.enter(this.A));
    }
  },
  unload() {
    if (!this.W) return;
    G.ark?.kaldir();
    her('sil', this);
    this.cemSil();
    this.kusSil();
    this.hac?.sil();
    this.hac = null;
    this.kul?.sil();
    this.kul = null;
    this.sabitY = this.kiyi = this.yc = null;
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
          this.fx.emit({
            kind: 'star',
            n: 18,
            p: V(x, q.y + 0.7, z),
            r: 0.3,
            sp: [0.6, 2],
            v: [0, 1.6, 0],
            c: ['#ffe9a0', '#ffd15c'],
            s: [0.2, 0.45],
            life: [0.5, 1.1],
          });
          const T = LOOT[outer(this.zone)],
            L = T[(i + (W.Z.indoor ? this.zone.length : 0)) % T.length];
          await wait(0.45);
          this.A.give(L[0], L[1]);
          const m = 40 + ((avgLv() * 14) | 0);
          this.A.money(m);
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
      const lock = !this.ani && this.locked(e) && !W.Z.aydin;
      let f = this.fogs.find(q => q.e === e);
      if (lock && !f) {
        f = this.fog(e.x, e.z, e.r + 0.6);
        f.e = e;
      } else if (!lock && f) this.clearFog(f);
    }
  },
  locked(e) {
    return e.kapi ? false : ihramYol(e) ? true : this.zone === 'koy' ? !fl('t_aras0') : eksik(e.need);
  },
  save() {
    const p = this.kiyi || this.p; // sudayken son basılan kıyı
    if (!this.gecici) S.pos = { x: +p.x.toFixed(2), z: +p.z.toFixed(2), ry: +this.ry.toFixed(2) };
    save();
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
      yerles(e, s.x, s.y);
      requestAnimationFrame(f);
    };
    f();
  },
  nearest() {
    if (G.ark?.et) return G.ark.et.yakin();
    let b = null,
      bd = 9;
    const px = this.p.x + Math.sin(this.ry) * 0.5,
      pz = this.p.z + Math.cos(this.ry) * 0.5;
    for (const n of this.npcs) {
      if (n.tmp) continue; // sahneden giden konuk
      // yan yana duran iki kişiden görevin kişisi öne geçer
      const y = this.yon,
        d = hyp(n.x - px, n.z - pz) - (y?.tip === 'yer' && hyp(y.x - n.x, y.z - n.z) < 1.2 ? 0.9 : 0);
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
    if (ak && ak[0] < bd) {
      bd = ak[0];
      b = ak[1];
    }
    const ek = enYakin(this, px, pz, bd);
    if (ek) b = { t: ek.t, ic: ek.ic, ek };
    if (!b) {
      const q = suNokta(this);
      if (q) b = { t: 'Olta At', ic: 'olta', q };
    }
    return b;
  },
  action() {
    if (this.serbest) return this.serbest.bas();
    const a = this.near;
    if (!a || this.busy) return;
    if (a.et) a.et();
    else if (a.ark) G.ark.panel();
    else if (a.ek?.hizli) a.ek.hizli(this.A);
    else if (a.ek)
      this.run(async () => {
        await a.ek.do(this.A);
        this.refresh();
      });
    else if (a.s) this.run(() => this.stone());
    else if (a.k) this.gir(a.k);
    else if (a.q) this.run(() => oltaAt(this, this.A, a.q));
    else if (a.o)
      this.run(async () => {
        this.face(a.o);
        await a.o.d.do(this.A);
        this.refresh();
      });
    else this.talk(a.n);
  },
  /** kapıdan içeri */
  gir(k) {
    if (this.busy) return;
    if (eksik(k.need)) {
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
        if (d < bd && !(e.gizli && d > 5)) {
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
          icon((b.nx == null ? this.locked(b) : eksik(b.need)) ? 'kilit' : b.nx == null ? 'pusula' : 'kapi'),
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
        if (n.el && n.mk.endsWith('n') && n.el.gor) {
          const q = n.el.ex - s.x,
            y = n.el.ey,
            k = n.mk.length > 1 ? 4.6 : 2.1;
          if (Math.abs(q) < 10 * R && s.y > y - k * R && s.y < y + 2.2 * R) s.y = y - k * R;
        }
      goster(e, s.v && !(s.y < 8.4 * R && s.x < 33 * R)); // görev kartının altında kalmasın
      yerles(e, s.x, s.y);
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
      this.toparla?.();
      this.leave?.();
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
    this.camFix = {
      p: V(best.cx, Math.max(y + 1.55, this.W.height(best.cx, best.cz) + 0.6), best.cz),
      l: V(mx + (dx / L) * 0.25, y + 0.72, mz + (dz / L) * 0.25),
      k: 4,
    };
    this.spk = n;
  },
  async talk(n) {
    const d = n.d;
    await this.run(async () => {
      this.two(n);
      sfx('selam');
      if (d.tr) await this.duelNpc(n);
      else await d.talk(this.A);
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
      if (d.after) await d.after(this.A);
      else await F.A.say(who, t.post || t.win);
      return;
    }
    if (d.pre) await d.pre(this.A);
    else if (t.pre) await F.A.say(who, t.pre);
    if (await this.A.duel(d.tr)) {
      const odul = d.odul && this.A.odul(d.odul);
      if (d.post) await d.post(this.A);
      else if (t.win) await F.A.say(who, t.win);
      odul?.();
      if (d.block) {
        const a = n.a,
          x0 = n.x;
        this.W.uncollide(n.col);
        n.col = null;
        a.anim.speed = 0.4;
        await tween(1.8, k => {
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
    if (G.ark?.et) return void G.ark.et.cikSor();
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
  update(dt) {
    const W = this.W;
    if (!W) return;
    this.fr = (this.fr || 0) + 1;
    this.grace -= dt;
    S.time += dt;
    const p = this.p;
    let mv = 0;
    if (!this.busy || this.serbest) {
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
    mv = gecir('hiz', mv, this, dt);
    this.spd = damp(this.spd, mv, 11, dt);
    if (this.spd > 0.08) {
      const x0 = p.x,
        z0 = p.z;
      W.move(p, Math.sin(this.ry) * this.spd * dt, Math.cos(this.ry) * this.spd * dt, this.yc || 0.32);
      const re = hyp(p.x - x0, p.z - z0);
      if (re < this.spd * dt * 0.3) this.spd *= 0.8;
      const ad = Math.floor((this.hero.anim.phase + 0.25) / Math.PI);
      if (ad !== this.adN && this.spd > 0.4) {
        this.adN = ad;
        sfx(W.Z.indoor ? (W.Z.cami ? 'hali' : 'adim_tahta') : W.Z.snow ? 'adim_kar' : W.height(p.x, p.z) > W.T.h(p.x, p.z) + 0.05 ? 'adim_tahta' : 'adim');
        if (this.spd > 4 && !W.Z.indoor)
          this.fx.emit({
            kind: 'smoke',
            n: 2,
            p: V(p.x, p.y + 0.08, p.z),
            r: 0.15,
            v: [0, 0.4, 0],
            c: W.Z.pal.path,
            s: 0.16,
            s1: 0.55,
            life: 0.5,
            a: 0.4,
            add: false,
          });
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
    if (H.anim.hold !== 'olta') H.anim.hold = !H.anim.pose && (this.ani ? this.ani.tut : !W.lit || (W.Z.dark && !W.Z.indoor) || this.geceMi()) ? 'lamp' : null;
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
        // efsane, yaklaşana yüzünü döner
        if (o.d.look === 'leg' && hyp(o.x - p.x, o.z - p.z) < 9) o.a.rotation.y = dampA(o.a.rotation.y, Math.atan2(p.x - o.x, p.z - o.z), 3, dt);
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
      if (g.live < g.n && fl('starter') && !this.busy && (!g.gc || geceVakti())) {
        g.t0 -= dt;
        if (g.t0 < 0) {
          g.t0 = g.gc ? 6 : 25;
          g.su ? balikDog(this, g) : this.spawnWild(g);
        }
      }
    if (!this.ani && this.kapilar(dt)) return;
    const yolda = gecir('yolda', false, this);
    for (const e of yolda || this.ani ? [] : W.Z.exits || []) {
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
    if (!this.ani) G.ark?.kare(dt);
    her('kare', this, dt);
    this.fx.update(dt);
    W.update(dt, G.t, p, G.cam);
    if (this.fr % 4 === 0) {
      this.near = this.serbest ? this.serbest.yakin() : this.busy ? null : this.nearest();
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
    if (this.ani) {
      music(this.ani.mus || 'huzur');
      amb(Z.indoor ? 'ic' : this.ani.saat > 19 || this.ani.saat < 5 ? 'gece_ses' : Z.amb || this.zone);
      return;
    }
    const g = (this.mzG = this.geceMi());
    music(this.mzEk?.() || (g ? 'gece' : Z.music)); // mzEk: hikâyenin o bölgeye geçici ezgisi
    amb(g ? 'gece_ses' : Z.indoor ? Z.amb || 'ic' : Z.amb || this.zone);
  },
  vakitTik(dt) {
    if (this.ani) {
      GUN.h = this.ani.saat ?? 10;
      return;
    }
    if (this.busy || !fl('starter')) {
      GUN.h = S.saat;
      return;
    }
    for (const e of ilerlet(dt / SAAT)) this.vakitOlay(e);
    if (this.mzG !== this.geceMi()) this.muzik();
    const kr = geceVakti(); // akşam ve imsakta gece konukları gelir gider
    if (this.gcG !== kr) {
      if (this.gcG != null) this.refresh();
      this.gcG = kr;
    }
    if ((this.vkT = (this.vkT || 0) - dt) < 0) {
      this.vkT = 0.8;
      this.hud?.vakit();
    }
  },
  /** vakit girdi, çıkıyor ya da yeni gün başladı */
  vakitOlay(e, sessiz) {
    olay('vakit', e);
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
    else if (k && this.kayik) await say(null, 'Suyun üstünde olmaz. Önce bir kıyıya yanaş.');
    else if (k === 'abdest') await abdestAl(this, this.A);
    else if (k === 'seccade') await acikNamaz(this, this.A);
  },
  kahraman(ad) {
    const o = this.hero,
      a = new Actor(ad);
    a.position.copy(o.position);
    a.rotation.copy(o.rotation);
    this.W.scene.remove(o);
    o.dispose();
    this.W.scene.add(a);
    a.anim.zemin = o.anim.zemin;
    this.hero = a;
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
};
