// Yabani yarenler: doğma, dolaşma, kovalama, savaşa giriş ve sonrası
import * as THREE from 'three';
import { G, damp, dampA } from '../core.js';
import { ZONES } from '../world/zones.js';
import { Actor } from '../gfx/models.js';
import { fl, healAll, set } from './state.js';
import { make } from './rules.js';
import { ITEMS, SHOPS, MACUN } from '../data/items.js';
import { AGR, SHY, evAt } from '../data/yasam.js';
import { fade, gecKur, say } from '../ui/hud.js';
import { runBattle } from './battle.js';
import { cry, sfx } from '../audio.js';
import { sec, seviye } from './canli.js';
import { abdestBoz, geceVakti, huzurDus, huzurK } from './vakit.js';
import { SPECIES } from '../data/species.js';
import { gecir, olay } from './eklenti.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  r = Math.random,
  hyp = Math.hypot;
/** arkadaş katılırsa ikili savaş, yoksa her zamanki savaş */
export const savas = async o => {
  gecKur(0);
  const y = await G.ark?.ortak(o),
    x = y || (await runBattle(o));
  olay('savas', { res: x.res, foes: o.foes, tr: o.trainer, wild: !!o.wild, caught: x.caught, ikili: !!y });
  return x;
};
/** yabaninin savaş huyu: ürkekler kaçmaya, sertler öfkelenmeye yatkındır; efsane, reis ve sisliler hariç */
const huyu = c => (c.boss || c.mist ? null : SHY.has(c.sp) ? 'kacar' : AGR.has(c.sp) ? 'kizar' : null);
/** sürü başı: nadir, iri, biraz güçlü; yenince bölgenin çarşısından iyi bir armağan bırakır */
/** ilk hayaletten sonra */
const HAYALET = [
  'Hayalet ottomonlar korkulacak şeyler değildir. Unutulmuş bir eşyadan, yarım kalmış bir sözden doğar, gece olunca sahibini aramaya çıkarlar.',
  'Işık ve köz onları yumuşatır; onlar da toprağa ve gölgeye karşı güçlüdür. Yakalamaca oynamayı da pek severler!',
];
/** hayalet mi: saklambaç oynar, puf diye gelir gider */
const hayalet = sp => SPECIES[sp].el.includes('hayalet');
const BASI = { sans: 0.045, lv: 2, boss: 1.35, boy: 1.3 };
export const Yaban = {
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
    const lv0 = seviye(this, g.lv),
      basi = lv0 > 7 && r() < BASI.sans,
      lv = Math.min(78, lv0 + (basi ? BASI.lv : 0)),
      sp = evAt(sec(g.t), lv, basi ? 0.8 : 0.35),
      c = make(sp, lv, { shiny: r() < 0.016, basi, boss: basi ? BASI.boss : 0 });
    const a = new Actor(sp, { lo: true });
    if (basi) a.scale.setScalar(BASI.boy);
    if (c.sh) a.u.uHue.value = 1.35;
    a.position.set(x, this.W.height(x, z), z);
    a.rotation.y = r() * 6.28;
    this.W.scene.add(a);
    g.live++;
    const w = { c, a, g, p: a.position, ry: a.rotation.y, st: 'dur', t: r() * 4, tx: x, tz: z, v: 0, tired: 0, hay: hayalet(sp), sk: 0 };
    this.wild.push(w);
    if (w.hay && !first) this.puf(w, 1);
  },
  /** hayaletin sisi: belirirken büyüyerek gelir */
  puf(w, gel) {
    const { x, y, z } = w.p;
    if (hyp(x - this.p.x, z - this.p.z) < 30) {
      this.fx.emit({
        kind: 'smoke',
        n: 10,
        p: V(x, y + w.a.height * 0.45, z),
        r: w.a.radius * 0.8,
        v: [0, 0.6, 0],
        c: ['#dfe8ff', '#a9b8f0'],
        s: [0.3, 0.6],
        s1: 1.1,
        life: [0.5, 0.9],
        a: 0.5,
        add: false,
      });
    }
    if (gel) w.dog = 0.5;
  },
  /** ürkek hayaletin oyunu: gözünün önünden silinir, arkandan bakar. Yer bulamazsa kaçar */
  saklan(w) {
    for (let k = 0; k < 8; k++) {
      const a = this.ry + Math.PI + (r() - 0.5) * 1.6,
        q = 3.3 + r() * 1.4,
        x = this.p.x + Math.sin(a) * q,
        z = this.p.z + Math.cos(a) * q,
        y = this.W.height(x, z);
      if (Math.abs(y - this.p.y) > 1.2 || !this.W.walkable(x, z, y) || !this.W.free(x, z, 0.5)) continue;
      this.puf(w);
      sfx('s_hayalet', { r: 1.25, g: 0.6 });
      w.p.set(x, y, z);
      w.ry = Math.atan2(this.p.x - x, this.p.z - z);
      w.sk++;
      w.st = 'bak';
      w.t = 2.2;
      w.tired = 2.4;
      this.puf(w, 1);
      this.emote(w, '?');
      return true;
    }
    return false;
  },
  wildAI(w, dt) {
    const W = this.W,
      p = w.p,
      dx = this.p.x - p.x,
      dz = this.p.z - p.z,
      d = hyp(dx, dz),
      sp = w.c.sp;
    // imsak: gece konukları sise karışır
    if (w.g.gc && !geceVakti() && !this.busy && (w.git = (w.git ?? r() * 5) - dt) < 0) {
      this.puf(w);
      this.wild.splice(this.wild.indexOf(w), 1);
      this.drop(w);
      w.g.live--;
      return;
    }
    if (w.dog > 0) {
      w.dog -= dt;
      w.a.scale.setScalar((w.c.basi ? BASI.boy : 1) * Math.max(0.05, 1 - Math.max(0, w.dog) / 0.5));
    }
    w.t -= dt;
    w.tired -= dt;
    const far = d > 34;
    w.a.visible = !far;
    if (far) {
      if (w.t < 0) w.t = 1;
      return;
    }
    const facing = (Math.sin(w.ry) * dx + Math.cos(w.ry) * dz) / (d || 1);
    const sees = d < (AGR.has(sp) ? 7.5 : 5.5) * gecir('sezgi', 1, w, this) && (facing > -0.15 || (d < 3.2 && this.spd > 3.6)) && this.grace <= 0 && !this.busy;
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
      } else if (SHY.has(sp) && w.hay && w.sk < 2 && this.saklan(w)) {
        want = 0;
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
      const x = await savas({ arena: f, foes: [w.c], wild: 1, first: back ? 2 : 0, yab: huyu(w.c), ...this.bopt() });
      if (i >= 0) this.wild.splice(this.wild.indexOf(w), 1);
      this.drop(w);
      w.g.live--;
      w.g.t0 = 22 + r() * 18;
      await this.afterBattle(x.res);
      if (w.hay && x.res !== 'lose' && !fl('hayalet_ilk')) {
        set('hayalet_ilk');
        await say(null, HAYALET[0]);
        await say(null, HAYALET[1]);
        this.save();
      }
      if (w.c.basi && x.res === 'win') this.basiOdul(w.c);
      delete w.c.basi;
    } finally {
      this.busy--;
      this.grace = 2.6;
    }
  },
  /** sürü başının armağanı */
  basiOdul(c) {
    const L = (SHOPS[this.zone] || SHOPS.ova).filter(k => ITEMS[k].p >= 100),
      z = r(),
      k = z < 0.1 ? 'ceviz' : z < 0.16 ? 'cila' : z < 0.5 ? MACUN[(r() * 6) | 0] : L.length ? L[(r() * L.length) | 0] : 'altin_yag',
      n = z < 0.16 ? 1 : c.lv > 30 ? 2 : 1;
    this.A.give(k, n);
    olay('surubasi', { sp: c.sp, lv: c.lv });
    this.save();
  },
  bopt() {
    return gecir(
      'bopt',
      {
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
      },
      this,
    );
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
    await say(null, (sh ? "Fener Taşı'nın sıcağında gözünü açtın." : 'Sıcak odada bir nefes aldın.') + ' Ottomonların dinlendi. Bir dahaki sefere daha kararlılar!');
    this.hud.refresh();
    this.save();
  },
};
