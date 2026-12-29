// Çok kişilik savaş sahnesi: meydan.js kurallarını görüntüye bağlar. Yer numarası = motordaki yuva numarası.
import * as THREE from 'three';
import { G, wait, tween, E, toScreen } from '../core.js';
import { World } from '../world/world.js';
import { Actor } from '../gfx/models.js';
import { ACT } from '../gfx/eylem.js';
import { Particles } from '../gfx/particles.js';
import { BattleScene, BN } from './battle.js';
import { Meydan, dostca } from './meydan.js';
import { stats, nameOf, MAX_EN, need, addXp, emekKazan, kademeYaz, xpFor, canUse, bondChance, make } from './rules.js';
import { MOVES } from '../data/moves.js';
import { SPECIES } from '../data/species.js';
import { ELEM, STATUS, eff } from '../data/elements.js';
import { ITEMS } from '../data/items.js';
import { savasAyrinti } from '../ui/gelisim.js';
import { S, SET, see, kilik } from './state.js';
import { h, icon, elIcon, itIcon, pic, tap, btn, root, show } from '../ui/dom.js';
import { ring, grade } from '../ui/ring.js';
import { strike, aura, burst, LOOK, charge } from './moveanim.js';
import { sfx, music, cry } from '../audio.js';
import { pickYaren } from '../ui/pick.js';
import { fade } from '../ui/hud.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const SURE = { duello: 60, ikili: 90 };
const YER = { ben: V(-1.15, 0, 1.6), es: V(-2.95, 0, 0.1), r0: V(1.3, 0, -2.2), r1: V(3.35, 0, -0.8), tek: V(2.1, 0, -1.5) },
  D1 = [V(-1, 0, 1.3), V(1.6, 0, -1.1)];
export class MeydanSahne extends BattleScene {
  /** o: {tur, ben, yuva:[{t,s,team,uy,cift,ad,hr}], tohum, arena, kopru, wild, trainer, ai, ult, ease, nobond, noflee, mus, yaz, xpk, pay} */
  constructor(o) {
    super({ foes: [], ...o });
    this.Y0 = o.yuva;
    this.taraf = o.yuva[o.ben].t;
    this.esN = o.tur === 'ikili' ? o.yuva.findIndex((y, n) => n !== o.ben && y.t === this.taraf) : -1;
    this.rakN = o.yuva.map((y, n) => (y.t !== this.taraf ? n : -1)).filter(n => n >= 0);
    this.A = o.yuva.map(() => null);
    this.foes = o.yuva[this.rakN[0]].team;
    this.isr = new Map();
    if (o.tur === 'ikili') {
      this.cT = { p: V(-1.4, 2.9, 8.6), l: V(0.3, 0.55, -0.5) };
    }
  }
  y(n) {
    return this.B.Y[n];
  }
  ct(n) {
    const y = this.B?.Y[n];
    return y && !y.bos ? this.B.cur(y) : null;
  }
  rk(n) {
    return this.Y0[n].t !== this.taraf;
  }
  ad(n) {
    return this.Y0[n].ad || this.trainer?.n || '';
  }
  /** yuvanın portresi: oyuncularda kılığın ilk beş harfi, yol arkadaşında kendi resmi */
  pr(n) {
    return this.Y0[n].pr || this.Y0[n].hr.slice(0, 5);
  }
  home(n) {
    if (this.tur === 'duello') return D1[this.rk(n) ? 1 : 0];
    return n === this.ben ? YER.ben : n === this.esN ? YER.es : this.Y0[n].cift ? YER.tek : n === this.rakN[0] ? YER.r0 : YER.r1;
  }
  bak(n, H) {
    if (this.tur === 'duello') return super.bak(this.rk(n) ? 1 : 0, H);
    return this.rk(n) ? Math.atan2(-1.9 - H.x, 2.2 - H.z) : Math.atan2(2.1 - H.x, -1.5 - H.z);
  }
  atan(n) {
    return n === this.ben ? this.hero : n === this.esN ? this.es : this.wild ? null : this.tr;
  }
  shot(n, s = 0) {
    if (this.tur === 'duello') return super.shot(n, n === 'idle' ? 0 : this.rk(s) ? 1 : 0, s);
    const c = this.cT;
    this.sh = n;
    const big = Math.max(1.2, ...this.rakN.map(k => (this.A[k]?.height || 1) * (this.A[k]?.scale.y || 1)));
    if (n === 'idle') {
      c.p.set(-1.4 - big * 0.12, 2.6 + big * 0.26, 7.9 + big * 0.66);
      c.l.set(0.3, 0.2 + big * 0.3, -0.5);
      this.kadraj(null);
      return;
    }
    const a = this.A[s],
      H = a ? a.height * a.scale.y : 1.2,
      p = a ? a.position : this.home(s),
      r = this.rk(s);
    if (n === 'yakin') {
      const d = 3 + H * 1.55 + (a?.radius || 0.6) * 1.2;
      c.p.set(p.x + (r ? -d * 0.3 : d * 0.55), p.y + H * 0.62 + 0.3, p.z + (r ? d * 0.98 : d * 0.6));
      c.l.set(p.x, p.y + H * 0.55, p.z);
    } else {
      c.p.set(-1.9 + (r ? 0.35 : -0.3), 2.45, 7.9 + Math.max(0, H - 1.2) * 1.05);
      c.l.set(p.x * 0.42 - 0.1, 0.72 + Math.max(0, H - 1.2) * 0.3, p.z * 0.32);
    }
    this.kadraj(n === 'yakin' ? s : null, n === 'yan' ? s : null);
  }
  // --- kurulum ---
  async run() {
    const W = (this.W = World.al(this.arena, { arena: true })),
      sc = W.scene,
      ko = (a, x, z, ry) => {
        a.position.set(x, W.height(x, z), z);
        a.rotation.y = ry;
        sc.add(a);
        return a;
      },
      ik = this.tur === 'ikili';
    this.F = new Particles(sc);
    this.hero = ik ? ko(new Actor(kilik()), -3.35, 2.15, 2) : ko(new Actor(kilik()), -3.55, -1.2, 1.5);
    if (ik) this.es = ko(new Actor(this.Y0[this.esN].hr), -4, -1.6, 1.7);
    if (!ik) this.tr = ko(new Actor(this.Y0[this.rakN[0]].hr), 4, -2.6, -0.75);
    else if (this.trainer) this.tr = ko(new Actor(this.trainer.m), 4, -3.6, -0.75);
    this.ui();
    this.shot('idle');
    G.cam.fov = Math.max(30, Math.min(38, 2 * Math.atan(0.563 / G.cam.aspect) * 57.3));
    G.cam.updateProjectionMatrix();
    music(this.mus || (!ik || this.trainer?.boss || this.foes.some(c => c.boss && !c.basi) ? 'boss' : 'savas'));
    const io = this.kopru.io(this);
    this.B = new Meydan({
      tur: this.tur,
      yuva: this.Y0,
      tohum: this.tohum,
      io,
      wild: this.wild,
      ai: this.ai || 0,
      easy: this.ease || 1,
      ult: this.ult,
      zor: this.zor ?? 1,
      reis: this.reis || null,
      canta: this.canta || this.trainer?.canta || [],
      nobond: this.nobond,
      bagKim: this.bagKim,
      kac: !this.noflee,
    });
    W.apply();
    G.scene = sc;
    G.update = dt => this.update(dt);
    this.kopru.b = this.B;
    window.__bt = this;
    G.cam.position.set(ik ? -0.6 : 0.4, ik ? 1.7 : 1.1, ik ? 4.4 : 3.2);
    if (!ik) {
      this.vsArk();
      await fade(0);
      await wait(1.6);
    } else if (this.trainer) {
      this.shot('idle');
      await fade(0);
    } else await fade(0);
    const res = await this.B.run();
    clearInterval(this.svI);
    if (ik) S.uyum = this.y(this.ben).uy;
    S.n.sav++;
    const ben = this.taraf ? { win: 'lose', lose: 'win' }[res] || res : res;
    const out = { res: ben, caught: this.caught };
    await this.sonra(ben, out);
    return out;
  }
  vsArk() {
    sfx('vs');
    const r = this.Y0[this.rakN[0]],
      v = h('div', 'vs', h('div', '', pic(S.hero), h('h1', '', S.name)), h('div', '', pic(this.pr(this.rakN[0])), h('h1', '', r.ad)));
    v.style.animationDuration = 1.9 / G.speed + 's';
    root().append(v);
    setTimeout(() => v.remove(), 1900 / G.speed);
  }
  // --- arayüz ---
  ui() {
    const kur = n => {
      const o = {},
        rk = this.rk(n),
        ben = n === this.ben;
      o.el = h(
        'div',
        'card ' + (ben ? 'me' : rk ? 'foe' + (n === this.rakN[1] ? ' iki' : '') : 'dostk'),
        !ben && !(rk && this.tur === 'ikili') && h('div', 'oy', (o.oy = h('span', '', this.ad(n))), (o.dr = h('small', ''))),
        h('div', 'nm', (o.nm = h('span', '')), (o.els = h('span', 'tags')), (o.lv = h('span', 'lv'))),
        (o.bar = h('div', 'bar', (o.fill = h('i')), (o.sh = h('div', 'sh')))),
        h('div', 'hp', (o.hp = rk ? h('div', 'dots') : h('span', '')), (o.tags = h('div', 'tags')), !rk && (o.en = h('div', 'en'))),
      );
      if (ben) {
        o.el.append((o.uy = h('div', 'bar uy', (o.uf = h('i')))));
        o.uy.style.height = '.5rem';
      }
      this.ayrTus(o, () => {
        const y = this.y(n),
          b = this.y(this.ben);
        savasAyrinti(this.B.cur(y), y.sg, { foe: rk, yab: this.wild, ben: rk && { c: this.B.cur(b), sg: b.sg } });
      });
      show(o.el, false);
      return o;
    };
    this.C = this.Y0.map((_, n) => kur(n));
    this.cm = h('div', 'cmds');
    const key = (c, ic, t, f) => tap(h('div', 'key touch ' + c, icon(ic), t), f),
      ik = this.tur === 'ikili';
    this.k = {
      sw: key('', 'degis', 'Değiş', () => this.menu('swap')),
      kl: key('', 'kalkan', 'Kolla', () => this.pickA?.({ t: 'kolla' })),
      it: ik ? key('', 'canta', 'Çanta', () => this.bagAc('item')) : null,
      bd: this.wild && !this.nobond ? key('bond', 'fener', 'Bağ Kur', () => this.bagAc('bond')) : null,
      fl: !ik ? key('', 'kac', 'Pes Et', () => this.pesEt()) : this.wild && !this.noflee ? key('', 'kac', 'Kaç', () => this.pickA?.({ t: 'kac' })) : null,
    };
    this.sd = h('div', 'side', Object.values(this.k));
    this.sayE = h('div', 'say no');
    this.bk = h('div', 'bkl hide');
    this.sv = h('div', 'sya hide');
    this.el = h(
      'div',
      'bt coklu busy' + (ik ? ' ikili' : ''),
      this.C.map(c => c.el),
      ik && (this.ds = h('div', 'dst hide', icon('can'), h('div', 'bar', (this.df = h('i'))))),
      this.cm,
      this.sd,
      this.sayE,
      this.bk,
      this.sv,
    );
    root().append(this.el);
  }
  card(n, quick) {
    const y = this.y(n),
      o = this.C[n],
      c = this.B.cur(y),
      M = stats(c),
      k = Math.max(0, c.hp / M.can);
    if (o.c !== c) {
      o.c = c;
      o.nm.textContent = (c.basi === 1 ? 'Sürü Başı ' : c.mist ? 'Sisli ' : '') + nameOf(c) + (c.sh ? ' ✦' : '');
      o.els.replaceChildren(...SPECIES[c.sp].el.map(e => elIcon(e, 'sm')));
      quick = true;
      if (this.rk(n)) o.hp.replaceChildren(...(this.wild || n === this.rakN[1] || y.team.length < 2 ? [] : y.team.map(() => h('i'))));
    }
    o.lv.textContent = 'Sv ' + c.lv;
    if (quick) {
      o.fill.style.transition = 'none';
      requestAnimationFrame(() => (o.fill.style.transition = ''));
    }
    o.fill.style.width = k * 100 + '%';
    o.bar.className = 'bar' + (k < 0.22 ? ' low' : k < 0.5 ? ' mid' : '');
    o.sh.style.width = Math.min(100, (y.sh / M.can) * 100) + '%';
    o.el.classList.toggle('bitti', !!y.bos);
    if (this.rk(n)) [...o.hp.children].forEach((d, i) => d.classList.toggle('x', y.team[i].hp <= 0));
    else {
      o.hp.textContent = `${Math.max(0, c.hp)} / ${M.can}`;
      if (!o.en.children.length) for (let i = 0; i < MAX_EN; i++) o.en.append(h('i'));
      [...o.en.children].forEach((d, i) => d.classList.toggle('on', i < y.en));
      if (o.uf) o.uf.style.width = y.uy + '%';
    }
    const t = [];
    if (y.kol) {
      const x = h('span', 'tag', 'Kolluyor');
      x.style.setProperty('--c', '#2f86c0');
      t.push(x);
    }
    if (y.unut && y.unut.t !== 'hamle') {
      const x = h('span', 'tag', y.unut.t === 'uyum' ? 'Uyum silindi' : 'Element silindi');
      x.style.setProperty('--c', '#8d9ab8');
      t.push(x);
    }
    if (c.st) {
      const x = h('span', 'tag', STATUS[c.st].n);
      x.style.setProperty('--c', STATUS[c.st].c);
      t.push(x);
    }
    for (const [g, v] of kademeYaz(y.sg)) {
      const x = h('span', 'tag', BN[g] + (v > 0 ? ' +' : ' ') + v);
      x.style.setProperty('--c', v > 0 ? '#3f9f6a' : '#a0525f');
      t.push(x);
    }
    o.tags.replaceChildren(...t);
    if (this.ds) {
      this.df.style.width = this.B.dost + '%';
      this.ds.classList.toggle('dolu', this.B.dost >= 100);
    }
  }
  hepsi() {
    for (const y of this.B.Y) if (this.C[y.n].c) this.card(y.n);
  }
  /** "arkadaşın seçiyor" bilgisi; boş: gizle */
  bekle(t) {
    this.bk.classList.toggle('hide', !t);
    if (t) this.bk.replaceChildren(...[t].flat());
  }
  /** yol arkadaşının sözü: başının üstünde kısa bir balon */
  konus(n, t) {
    this.blE?.remove();
    const e = (this.blE = h('div', 'sbl', t));
    this.blN = n;
    this.el.append(e);
    const k = this.scr(n, 1.25);
    e.style.left = k.x + 'px';
    e.style.top = k.y + 'px';
    if (this.es && n === this.esN) this.es.anim.soyle(t, null, 1.4);
    setTimeout(() => {
      e.remove();
      if (this.blE === e) this.blE = null;
    }, 2600 / G.speed);
  }
  /** motor bozuk eşleşmeyi düzelttiğinde sahneyi yeniden kur */
  tazele() {
    for (const y of this.B.Y) {
      const c = this.B.cur(y);
      if (y.bos) {
        if (this.A[y.n]) this.A[y.n].visible = false;
        continue;
      }
      if (this.C[y.n].c !== c) this.spawnActor(y.n);
      this.card(y.n, true);
    }
  }
  // --- oyuncunun seçimleri (yalnızca kendi cihazında) ---
  sayac(sn, f) {
    clearInterval(this.svI);
    const t0 = Date.now();
    this.sv.classList.add('hide');
    this.svI = setInterval(() => {
      const k = sn - (Date.now() - t0) / 1000;
      if (k <= 15) {
        this.sv.classList.remove('hide');
        this.sv.textContent = Math.max(0, Math.ceil(k));
      }
      if (k <= 0) {
        dur();
        f();
      }
    }, 250);
    const dur = () => {
      clearInterval(this.svI);
      this.sv.classList.add('hide');
    };
    return dur;
  }
  async sec(b, y) {
    this.shot('idle');
    this.hepsi();
    if (y.bos) return this.moral(y);
    const c = b.cur(y),
      en = y.en,
      F = b.canli(1 - y.t),
      es = b.es(y),
      esV = es && !es.bos;
    const L = c.mv.map(id => {
      const m = MOVES[id],
        K = m.pow ? F.map(f => eff(m.el, SPECIES[b.cur(f).sp].el)) : [1];
      return this.mvEk(
        this.mvBtn(id, en, K.some(k => k > 1) ? 1.6 : K.every(k => k < 1) ? 0.6 : 1, () => this.hareket(id)),
        id,
        y,
      );
    });
    const u = b.nefes(y) ? tap(h('button', 'mv ult', icon('yildiz'), 'Ottomon Nefesi'), () => this.hareket('ult')) : null,
      d = b.dost >= 100 && esV ? tap(h('button', 'mv ult dn3', icon('can'), 'Dostluk Nefesi'), () => this.pickA?.({ t: 'dost' })) : null;
    this.cm.replaceChildren(...[d, d && u ? null : u, ...L].filter(Boolean));
    if (d && u) {
      u.classList.add('yari');
      d.classList.add('yari');
      d.after(u);
    }
    this.k.sw.classList.toggle('off', !y.team.some(x => x !== c && x.hp > 0));
    if (this.k.bd) {
      show(this.k.bd, b.bagOlur() && (b.bagKim == null || b.bagKim === y.n));
      this.k.bd.classList.toggle('off', !['yag', 'altin_yag', 'gok_yag'].some(i => S.inv[i] > 0));
    }
    this.el.classList.remove('busy');
    this.bekle(null);
    sfx('sira');
    this.ipucu(b, y);
    const a = await new Promise(r => {
      const dur = this.sayac(SURE[this.tur], () => {
        document.querySelectorAll('#ui>.shade').forEach(s => s.remove());
        this.hdfSil();
        this.pickA?.(b.temel(y));
      });
      this.pickA = a => {
        this.pickA = null;
        dur();
        this.hdfSil();
        this.el.classList.add('busy');
        this.sayE.classList.add('no');
        r(a);
      };
    });
    if (!this.kopru.bos) this.bekle(this.kopru.beklenen(`${this.tur === 'ikili' ? this.ad(this.esN) : this.ad(this.rakN[0])} seçiyor...`));
    return a;
  }
  ipucu(b, y) {
    S.on = S.on || {};
    const n = (S.on.ip = S.on.ip || 0);
    if (this.tur === 'ikili') {
      if (n < 3 && b.tur_ === 1) {
        S.on.ip++;
        this.say(
          [
            'Aynı rakibe birlikte vurursanız <b>Omuz Omuza</b> olur!',
            '<b>Kolla</b> ile arkadaşına gelen darbeyi sen karşılarsın.',
            'İyileştirme ve kalkanı <b>arkadaşına</b> da yapabilirsin.',
          ][n],
          4,
        );
      } else if (b.dost >= 100 && !S.on.dn) {
        S.on.dn = 1;
        this.say('Dostluk doldu! <b>Dostluk Nefesi</b> iki rakibe birden vurur.', 4);
      }
    } else if (b.tur_ === 1 && !S.on.du) {
      S.on.du = 1;
      this.say('İkiniz de aynı anda seçersiniz. Seçimin rakibine görünmez!', 4);
    }
  }
  /** hareket seçildi: gerekiyorsa hedefi sor */
  async hareket(id) {
    if (!this.pickA) return;
    const b = this.B,
      y = this.y(this.ben),
      m = id === 'ult' ? { pow: 165, el: SPECIES[b.cur(y).sp].el[0], n: 'Ottomon Nefesi' } : MOVES[id];
    if (id !== 'ult' && !b.olur(y, id)) return;
    const es = b.es(y),
      L = dostca(m) ? [y, es].filter(q => q && !q.bos) : b.canli(1 - y.t);
    const n = L.length < 2 || (m.an === 'dalga' && !dostca(m)) ? L[0]?.n : await this.hedefSec(L, m);
    if (n == null) return;
    this.pickA?.(id === 'ult' ? { t: 'ult', h: n } : { t: 'move', id, h: n });
  }
  hdfSil() {
    this.hd?.el.remove();
    const r = this.hd?.r;
    this.hd = null;
    this.el.classList.remove('hsec');
    r?.(null);
  }
  hedefSec(L, m) {
    this.hdfSil();
    this.el.classList.add('hsec');
    return new Promise(r => {
      const bit = v => {
        const q = this.hd;
        if (!q) return;
        this.hd = null;
        q.el.remove();
        this.el.classList.remove('hsec');
        r(v);
      };
      const N = L.map(q => {
        const c = this.B.cur(q),
          k = m.pow ? eff(m.el, SPECIES[c.sp].el) : 1,
          dl = this.esA && this.esA.h === q.n && this.rk(q.n);
        const e = tap(
          h(
            'div',
            'hdf touch' + (this.rk(q.n) ? '' : ' dost'),
            h('b', '', nameOf(c)),
            k > 1 ? h('span', 'ef', 'Etkili ▲') : k < 1 ? h('span', 'ef dn2', 'Zayıf ▼') : null,
            dl ? h('span', 'om', 'Omuz omuza!') : null,
          ),
          () => bit(q.n),
        );
        e.n = q.n;
        return e;
      });
      const el = h(
        'div',
        'hdl',
        h('div', 'hdt', dostca(m) ? 'Kime?' : 'Hangi rakibe?'),
        N,
        btn('soft sm hdg', 'Geri', () => bit(null), 'geri'),
      );
      this.hd = { el, N, r };
      this.el.append(el);
      this.hdfYer();
    });
  }
  hdfYer() {
    for (const e of this.hd?.N || []) {
      const a = this.A[e.n];
      if (!a) continue;
      const p = this.scr(e.n, 0.5),
        q = this.scr(e.n, 1.05),
        o = this.scr(e.n, -0.05),
        R = Math.max(innerHeight * 0.15, Math.min(innerHeight * 0.3, o.y - q.y));
      e.style.left = p.x + 'px';
      e.style.top = p.y + 'px';
      e.style.width = e.style.height = R + 'px';
    }
  }
  update(dt) {
    super.update(dt);
    if (this.blE) {
      const p = this.scr(this.blN, 1.25);
      this.blE.style.left = p.x + 'px';
      this.blE.style.top = p.y + 'px';
    }
    this.hdfYer();
    if (this.im && this.esA) {
      const p = this.scr(this.esA.h, 1.25);
      this.im.style.left = p.x + 'px';
      this.im.style.top = p.y + 'px';
    }
  }
  /** arkadaş bu tur ne seçti (ikili savaşta görünür, düelloda yalnız "hazır") */
  esSecti(n, a) {
    const o = this.C[n];
    if (this.tur !== 'ikili') {
      if (o.dr) o.dr.textContent = 'hazır ✓';
      return;
    }
    const m = a.t === 'move' ? MOVES[a.id] : null;
    if (o.dr)
      o.dr.textContent = m
        ? m.n
        : {
            ult: 'Ottomon Nefesi',
            dost: 'Dostluk Nefesi!',
            kolla: 'Seni kolluyor',
            swap: 'Ottomon değiştiriyor',
            item: ITEMS[a.id]?.n || 'Çanta',
            bag: 'Bağ kuracak',
            kac: 'Kaçmak istiyor',
            moral: 'Moral veriyor',
          }[a.t] || 'hazır ✓';
    if (this.pickA && ((m && !dostca(m)) || a.t === 'ult') && this.A[a.h] && this.rk(a.h)) {
      this.im?.remove();
      this.esA = a;
      for (const e of this.hd?.N || []) if (e.n === a.h && !e.querySelector('.om')) e.append(h('span', 'om', 'Omuz omuza!'));
      this.im = h('div', 'esi', pic(this.pr(n), 'disc'));
      this.el.append(this.im);
    }
  }
  async moral(y) {
    this.bekle('Ottomonların yoruldu. Arkadaşına moral ver!');
    this.shot('yakin', this.esN);
    await wait(0.5);
    const g = await ring(() => this.scr(this.esN), { col: '#ffb0c8', dur: 0.9, text: 'Alkış tut!' });
    this.hero.anim.play('wave');
    this.shot('idle');
    this.bekle(this.kopru.beklenen(`${this.ad(this.esN)} seçiyor...`));
    return { t: 'moral', g };
  }
  async menu() {
    if (!this.pickA) return;
    const y = this.y(this.ben),
      cur = this.B.cur(y),
      c = await pickYaren({ title: 'Kim girsin?', list: y.team, ok: x => x.hp > 0 && x !== cur });
    if (c) this.pickA?.({ t: 'swap', i: y.team.indexOf(c) });
  }
  async pesEt() {
    if (!this.pickA) return;
    const sh = h('div', 'shade'),
      ev = await new Promise(r => {
        const d = v => {
          sh.remove();
          r(v);
        };
        sh.append(
          h(
            'div',
            'panel modal',
            h('p', '', 'Düellodan çekilmek istiyor musun? Arkadaşın kazanmış sayılır.'),
            h(
              'div',
              'row',
              btn('red', 'Pes et', () => d(1)),
              btn('soft', 'Devam', () => d(0)),
            ),
          ),
        );
        root().append(sh);
      });
    if (ev) this.pickA?.({ t: 'pes' });
  }
  bagAc(k) {
    if (!this.pickA) return;
    const y = this.y(this.ben),
      es = this.B.es(y),
      f = this.B.canli(1 - y.t)[0],
      ids = Object.keys(ITEMS).filter(i => S.inv[i] > 0 && (k === 'bond' ? ITEMS[i].use === 'bag' : ITEMS[i].use !== 'bag' && ITEMS[i].use !== 'takas' && !ITEMS[i].lvl && !ITEMS[i].gel));
    const sh = h('div', 'shade'),
      close = () => sh.remove();
    const list = h(
      'div',
      'col',
      ids.length
        ? ids.map(id => {
            const it = ITEMS[id];
            return tap(
              h(
                'button',
                'itr',
                itIcon(it),
                h('div', '', it.n, h('small', '', k === 'bond' ? `Bağ şansı yaklaşık %${Math.round(bondChance(this.B.cur(f), id, 1, this.B.bagX) * 100)}` : it.d)),
                h('span', 'q', '×' + S.inv[id]),
              ),
              async () => {
                close();
                if (k === 'bond') {
                  this.pickA?.({ t: 'bag', yag: id });
                  return;
                }
                if (it.use === 'savas' || it.use === 'takim') {
                  this.pickA?.({ t: 'item', id });
                  return;
                }
                const ec = es && !es.bos ? this.B.cur(es) : null,
                  c = await pickYaren({ title: it.n + ' kime?', list: ec ? [...y.team, ec] : y.team, ok: x => canUse(it, x) });
                if (c) this.pickA?.(c === ec ? { t: 'item', id, es: 1, i: 0 } : { t: 'item', id, i: y.team.indexOf(c) });
              },
            );
          })
        : h('p', '', 'Kullanabileceğin bir şey yok.'),
    );
    list.style.cssText = 'max-height:60vh;width:30rem;padding:.3rem';
    sh.append(h('div', 'panel modal', h('h2', '', k === 'bond' ? 'Hangi yağ?' : 'Çanta'), list, h('div', 'row', btn('soft sm', 'Vazgeç', close))));
    root().append(sh);
  }
  vurus(b, y, m, T) {
    this.shot(T.length > 1 ? 'idle' : 'yan', T[0].n);
    return ring(() => this.scr(T[0].n), {
      col: LOOK[m.el].col,
      dur: m.an === 'nefes' ? 0.8 : 0.82,
      text: m.dost ? 'Birlikte, tam zamanında!' : S.n.sav < 3 ? 'Halkalar birleşince dokun!' : '',
    }).then(g => {
      if (g === 3) S.n.kus++;
      return g;
    });
  }
  kalkan(b, y, m) {
    return ring(() => this.scr(y.n), { col: '#8fe0ff', dur: m.an === 'nefes' ? 0.76 : 0.8, guard: true, text: S.n.sav < 3 ? 'Korunmak için dokun!' : '' });
  }
  sonraki(b, y) {
    return new Promise(r => {
      const dur = this.sayac(30, () => {
        document.querySelectorAll('#ui>.shade').forEach(s => s.remove());
        r(y.team.findIndex(c => c.hp > 0));
      });
      pickYaren({ title: 'Sırada kim var?', force: true, list: y.team, ok: c => c.hp > 0 }).then(c => {
        dur();
        r(y.team.indexOf(c));
      });
    });
  }
  bagla(b, y, yag) {
    return this.bondRing(yag, b.canli(1)[0].n);
  }
  // --- olaylar ---
  async cik(n, quick) {
    show(this.C[n].el, true);
    await this.enter(n, quick);
  }
  async e_basla() {
    const b = this.B,
      F = this.rakN;
    for (const n of F) for (const c of this.y(n).team) see(c.sp);
    if (this.wild) {
      this.shot('idle');
      for (const n of F) if (this.ct(n)) this.spawnActor(n);
      await wait(0.3);
      for (const n of F)
        if (this.ct(n)) {
          this.A[n].anim.play('roar');
          cry(this.ct(n).sp);
          show(this.C[n].el, true);
          this.card(n, true);
          await wait(0.25);
        }
      const L = F.map(n => this.ct(n)).filter(Boolean);
      this.say(
        L.length > 1
          ? `Yabani <b>${SPECIES[L[0].sp].n}</b> ve <b>${SPECIES[L[1].sp].n}</b> belirdi!`
          : `${L[0].basi === 1 ? 'Sürü başı' : L[0].mist ? 'Sisli' : 'Yabani'} <b>${SPECIES[L[0].sp].n}</b> belirdi!`,
        1.8,
      );
      await wait(1.1);
    } else if (this.trainer) {
      this.say(`<b>${this.trainer.n}</b> ikinize birden meydan okuyor!`, 1.8);
      await wait(0.4);
      for (const n of F) if (this.ct(n)) await this.cik(n, true);
    }
    this.shot('idle');
    if (this.tur === 'duello') {
      await this.cik(this.rakN[0], true);
      this.say(`Hadi <b>${nameOf(this.ct(this.ben))}</b>!`, 1.1);
      await this.cik(this.ben, true);
    } else {
      this.say('Birlikte! Hadi ottomonlar!', 1.4);
      show(this.ds, true);
      await Promise.all([this.ben, this.esN].filter(n => this.ct(n)).map((n, i) => wait(i * 0.18).then(() => this.cik(n, true))));
    }
  }
  e_secildi() {
    this.bekle(null);
    this.im?.remove();
    this.im = this.esA = null;
    for (const o of this.C) if (o.dr) o.dr.textContent = '';
  }
  adi(y) {
    return y.s === 'ai' ? nameOf(this.B.cur(y)) : this.tur === 'duello' && this.rk(y.n) ? `${this.ad(y.n)}: ${nameOf(this.B.cur(y))}` : nameOf(this.B.cur(y));
  }
  async e_kullan({ y, m, u, T, D }) {
    const c = this.B.cur(y);
    this.card(y.n);
    if (u) {
      const e = ELEM[m.el];
      sfx('cut');
      const cu = h('div', 'cut', pic(c.sp), h('div', '', h('h1', '', m.n), h('p', '', nameOf(c) + ' · Ottomon Nefesi')));
      cu.style.setProperty('--c', e.c);
      cu.style.setProperty('--d', e.d);
      root().append(cu);
      setTimeout(() => cu.remove(), 1400 / G.speed);
      this.shot('yakin', y.n);
      this.A[y.n].anim.play('roar');
      cry(c.sp);
      await wait(1.2);
    } else {
      this.say(`${this.adi(y)}: <b>${m.n}</b>${this.tur === 'ikili' && D !== y && !T.length ? ' → ' + nameOf(this.B.cur(D)) : ''}`, 1.5);
      await wait(0.18);
    }
    if (m.pow) {
      this.shot(T.length > 1 ? 'idle' : 'yan', T[0].n);
      if (m.an !== 'nefes') charge(this.F, this.mid(y.n), m.el, 0.6, 1.1);
    }
  }
  golge(a, d) {
    return { F: this.F, A: [this.A[a], this.A[d]], mid: i => this.mid(i ? d : a) };
  }
  not(n, g) {
    if (g > 1) {
      const p = this.scr(n);
      grade(p.x, p.y - 20, g);
    }
  }
  async e_vurdu({ y, m, g, V, b }) {
    if (b) this.nefesTut(y.n, 0);
    if (y.s !== 'ai' && y.n !== this.ben) this.not(V[0].h.n, g);
    this.shot(V.length > 1 || m.an === 'nefes' ? 'idle' : 'yan', V[0].h.n);
    await strike(this.golge(y.n, V[0].h.n), 0, m);
    this.card(y.n);
    await Promise.all(
      V.map((v, i) =>
        wait(i * 0.1).then(() => {
          if (v.omuz) {
            this.num(v.h.n, 'Omuz omuza!', 'heal');
            sfx('art');
          }
          if (y.s !== 'ai') this.ahenkGor(v.h.n, v.ah);
          return this.carpti(v.h.n, { m, n: v.n, ab: v.ab, k: v.k, tr: v.tr, cr: v.cr, g: v.h.s === 'ai' ? 1 : v.sav && v.g < 2 ? 2 : v.g }).then(() => {
            if (b && v.sav) this.num(v.h.n, 'Karşıladı!', 'heal');
          });
        }),
      ),
    );
  }
  async e_dostluk({ L }) {
    const c = L.map(q => this.B.cur(q)),
      e = c.map(x => ELEM[SPECIES[x.sp].el[0]]);
    sfx('cut');
    const cu = h('div', 'cut', pic(c[0].sp), h('div', '', h('h1', '', 'Dostluk Nefesi'), h('p', '', c.map(nameOf).join(' ve '))), c[1] && pic(c[1].sp));
    cu.style.setProperty('--c', e[0].c);
    cu.style.setProperty('--d', e[1]?.c || e[0].d);
    root().append(cu);
    setTimeout(() => cu.remove(), 1500 / G.speed);
    this.hepsi();
    this.shot('idle');
    for (const q of L) {
      this.A[q.n].anim.play('roar');
      cry(this.B.cur(q).sp);
      this.F.emit({ kind: 'heart', n: 8, p: this.mid(q.n), r: 0.5, v: [0, 1.4, 0], c: ['#ff8fb0', '#ffd76f'], s: [0.2, 0.4], life: 1, rot: 0, add: false });
    }
    await wait(1.3);
  }
  async e_dostvurdu({ L, V, G: N }) {
    L.forEach((q, i) => {
      if (q.n !== this.ben) this.not(V[i % V.length].h.n, N[i]);
    });
    await Promise.all(L.map((q, i) => strike(this.golge(q.n, V[i % V.length].h.n), 0, { el: SPECIES[this.B.cur(q).sp].el[0], an: 'nefes' })));
    await Promise.all(V.map(v => this.carpti(v.h.n, { m: { cost: 4, pow: 200 }, n: v.n, ab: v.ab, k: v.k, cr: false, g: 1 })));
    this.hepsi();
  }
  async e_destek({ y, m, T, D }) {
    const a = this.A[y.n];
    this.shot('yan', T[0]?.n ?? D.n);
    a.anim.play(ACT[m.an] ? m.an : T.length ? 'cast' : 'happy');
    sfx(m.an === 'sifa' ? 'sifa' : m.an === 'kalkan' ? 'kalkan' : m.an === 'guc' ? 'guc' : 'lanet');
    if (T.length) {
      const Q = this.mid(y.n),
        X = this.mid(T[0].n),
        L = LOOK[m.el];
      this.F.stream(0.5, 70, () => {
        const v = X.clone().sub(Q).multiplyScalar(1.5);
        return {
          kind: m.an === 'toz' ? 'dot' : L.k2,
          p: Q,
          r: 0.25,
          v: [v.x, v.y + 1, v.z],
          c: m.an === 'toz' ? ['#ffe9a0', '#d8f2a0'] : L.c,
          s: [0.12, 0.3],
          life: 0.65,
          g: 2.2,
          orb: 0.5,
        };
      });
      await wait(0.55);
      return;
    }
    const d = this.A[D.n],
      p = d.position;
    if (D !== y) {
      const o = V(0, 0, 0),
        A = this.mid(y.n),
        B = this.mid(D.n);
      await tween(
        0.34,
        k => {
          o.lerpVectors(A, B, k);
          o.y += Math.sin(k * 3.14) * 0.9;
          this.F.emit({ kind: 'glow', p: o, c: LOOK[m.el].col, s: 0.8, s1: 0.1, life: 0.3, fin: 0.02 });
        },
        E.lin,
      );
      this.F.emit({ kind: 'heart', n: 5, p: B, r: 0.5, v: [0, 1.2, 0], c: ['#ff8fb0', '#ffc0d0'], s: [0.2, 0.34], life: 0.9, rot: 0, add: false });
    }
    aura(this.F, p, d.height, m.el, 1, 0.6);
    this.F.shock(V(p.x, p.y + 0.05, p.z), LOOK[m.el].col, 1.9);
    await wait(0.45);
  }
  e_can({ h, n }) {
    return this.e_heal({ s: h.n, n });
  }
  e_zirh({ h, n }) {
    return this.e_shield({ s: h.n, n });
  }
  e_isik({ h, n }) {
    return this.e_energy({ s: h.n, n });
  }
  e_gecti({ h, st }) {
    return this.e_cure({ s: h.n, st });
  }
  e_durum({ h, st }) {
    return this.e_status({ s: h.n, st });
  }
  e_bosa({ h }) {
    return this.e_nope({ s: h.n });
  }
  e_kemir({ h, n, st }) {
    return this.e_dot({ s: h.n, n, st });
  }
  e_buff({ h, k, d, up }) {
    return super.e_buff({ s: h.n, k, d, up });
  }
  async e_atla({ y, st }) {
    this.card(y.n);
    this.shot('yan', y.n);
    this.say(`${nameOf(this.B.cur(y))} ${st === 'uyku' ? 'mışıl mışıl uyuyor' : st === 'donuk' ? 'soğuktan kıpırdayamadı' : 'uyuşup kaldı'}...`, 1.4);
    await wait(0.9);
  }
  async e_kolla({ y }) {
    this.card(y.n);
    const es = this.B.es(y);
    this.say(`<b>${nameOf(this.B.cur(y))}</b> ${es && !es.bos ? 'arkadaşını' : 'kendini'} kolluyor!`, 1.2);
    await this.kollaGor(y.n);
    await wait(0.15);
  }
  async e_siper({ y, h }) {
    this.say(`<b>${nameOf(this.B.cur(y))}</b> araya girdi!`, 1.2);
    const a = this.A[y.n],
      p0 = a.position.clone(),
      t = this.A[h.n].position,
      to = p0.clone().lerp(t, 0.45);
    this.dome(y.n, '#fff2b8');
    sfx('atil');
    await tween(0.2, k => a.position.lerpVectors(p0, to, k));
    setTimeout(() => tween(0.3, k => a.position.lerpVectors(to, p0, k)), 1500 / G.speed);
  }
  async e_moral({ y, h, g, n }) {
    (y.n === this.ben ? this.hero : this.es)?.anim.play('wave');
    this.say(`<b>${this.ad(y.n)}</b> moral veriyor!`, 1.3);
    if (g > 1) {
      sfx('isik');
      this.F.emit({ kind: 'heart', n: 8, p: this.mid(h.n), r: 0.6, v: [0, 1.3, 0], c: ['#ff8fb0', '#ffd76f'], s: [0.2, 0.36], life: 1, rot: 0, add: false });
      this.num(h.n, 'Işık +1', 'heal');
    }
    if (n > 0) this.num(h.n, '+' + n, 'heal');
    this.hepsi();
    await wait(0.6);
  }
  async e_don({ y, zor }) {
    const a = this.A[y.n];
    if (!a || !a.visible || zor) return;
    this.say(this.rk(y.n) ? `${this.ad(y.n)} ottomonunu geri çağırdı.` : `Dinlen biraz, <b>${nameOf(this.B.cur(y))}</b>!`, 1.1);
    sfx('geri');
    this.F.emit({ kind: 'star', n: 14, p: this.mid(y.n), r: 0.6, sp: 1, c: '#fff0b8', s: 0.3, life: 0.5 });
    const k0 = a.scale.x;
    await tween(0.28, k => a.scale.setScalar(k0 * (1 - k) + 0.001));
    a.visible = false;
  }
  async e_gir({ y }) {
    this.shot('idle');
    if (y.s === 'ai' && this.wild) {
      this.say(`Bir yabani daha: <b>${nameOf(this.B.cur(y))}</b>!`, 1.2);
    } else this.say(`${y.n === this.ben ? '' : this.ad(y.n) + ': '}Hadi <b>${nameOf(this.B.cur(y))}</b>!`, 1.2);
    see(this.B.cur(y).sp);
    await this.cik(y.n, true);
  }
  async e_item({ y, h, id, c, r }) {
    const it = ITEMS[id];
    if (y.n === this.ben) S.inv[id] = Math.max(0, (S.inv[id] || 0) - 1);
    this.say(`<b>${y.n === this.ben ? it.n : this.ad(y.n)}</b> ${y.n === this.ben ? 'ikram ettin!' : it.n + ' ikram etti!'}`, 1.4);
    (y.n === this.ben ? this.hero : this.es).anim.play('lift');
    sfx('ye');
    if (c === this.B.cur(h) || it.use === 'takim') {
      const a = this.A[h.n];
      a.anim.play('happy');
      aura(this.F, a.position, a.height, 'isik', 1, 0.5);
      if (r > 0) this.num(h.n, '+' + r, 'heal');
    }
    this.hepsi();
    await wait(0.8);
  }
  async e_kac({ y, ok }) {
    this.say(ok ? 'Birlikte sağ salim uzaklaştınız!' : 'Kaçamadınız!', 1.2);
    sfx(ok ? 'kac' : 'hayir');
    await wait(0.7);
  }
  async e_bag({ y, h, ok, yag, az }) {
    const b = y.n === this.ben;
    if (b) S.inv[yag] = Math.max(0, (S.inv[yag] || 0) - 1);
    if (!b) {
      this.es.anim.hold = 'lamp';
      this.es.anim.play('lift');
      sfx('fener');
    }
    await this.e_bond({ ok, oil: yag, near: az, s: h.n, kim: b ? this.hero : this.es, ad: b ? '' : this.ad(y.n) });
    (b ? this.hero : this.es).anim.hold = null;
  }
  async e_bayildi({ h }) {
    await this.e_faint({ s: h.n });
    if (this.rk(h.n) && this.y(this.ben) && !this.y(this.ben).bos) this.hero.anim.play('nod');
  }
  async e_tukendi({ y }) {
    show(this.C[y.n].el, y.n === this.ben || y.n === this.esN);
    this.card(y.n);
    if (y.s === 'ai') return;
    this.say(y.n === this.ben ? 'Ottomonların yoruldu; arkadaşına güven!' : `<b>${this.ad(y.n)}</b> için ottomonları yoruldu. Şimdi sıra sende!`, 1.8);
    await wait(1);
  }
  e_tur() {
    if (this.B.tur_ === 14) this.say('Meydan ısındı! Artık vuruşlar güçleniyor, iyileşme azalıyor.', 4);
    this.hepsi();
    for (const n of this.rakN) {
      this.nytYaz(n, null);
      if (this.y(n).rs) this.rsYaz(n);
    }
    this.kopru.turSonu?.(this.B);
  }
  // --- sonrası ---
  /** savaşın tecrübesi: yalnız kendi gerçek yarenlerine; seviye farkı ne olursa olsun bir savaşta en çok bir seviyelik */
  tecrube(k = 0.7) {
    const kp = this.y(this.ben).team;
    this.xp = new Map();
    for (const [i, c] of S.team.entries()) {
      const q = kp.find(x => x.id === c.id);
      if (!q) continue;
      let n = 0;
      for (const { c: f, m } of this.B.yenilen) n += xpFor(f, c, !this.wild) * k * (this.xpk || 1) * (q.hp <= 0 ? 0.5 : m[this.ben]?.has(q.id) ? 1 : 0.65);
      n = Math.round(Math.min(n, need(c.lv) * 1.05));
      if (n < 1) continue;
      const from = { lv: c.lv, xp: c.xp },
        up = addXp(c, n),
        em = [0, 0, 0, 0, 0, 0];
      for (const { c: f, m } of this.B.yenilen) if (m[this.ben]?.has(q.id)) for (const [i, v] of emekKazan(c, f, this.wild ? 1 : 1.25)) em[i] += v;
      this.xp.set(c, { c, from, n, nw: up.flatMap(u => u.nw), em });
    }
  }
  /** savaşta eskiyen canı gerçek yarenlere işle (yalnız savaşı başlatan) */
  yazCan() {
    for (const q of this.y(this.ben).team) {
      const c = S.team.find(x => x.id === q.id);
      if (!c) continue;
      c.hp = q.hp <= 0 ? 0 : Math.max(1, Math.min(stats(c).can, Math.round((q.hp / stats(q).can) * stats(c).can)));
      c.st = q.hp > 0 && ['yanik', 'donuk', 'uyusuk'].includes(q.st) ? q.st : null;
      c.stT = c.st ? q.stT : 0;
    }
  }
  async sonra(res, out) {
    this.el.classList.add('busy');
    this.bekle(null);
    if (this.yaz) this.yazCan();
    out.yenilen = this.B.yenilen;
    if (this.onceki) this.B.yenilen = [...this.onceki, ...this.B.yenilen];
    if (this.tur === 'duello') return;
    if (res === 'flee') return;
    if (res === 'lose') {
      this.say('Bu sefer olmadı...', 2);
      music(null);
      await wait(1.4);
      return;
    }
    if (this.ara && res === 'win') {
      this.say(this.ara, 1.8);
      sfx('gorev');
      this.hero.anim.play('wave');
      this.es.anim.play('wave');
      await wait(1.7);
      return;
    }
    if (res === 'bond' && this.caught) {
      const { addYaren } = await import('./state.js'),
        f = this.caught,
        c = make(f.sp, f.lv, { shiny: !!f.sh, huy: f.huy, mr: f.mr, cv: f.cv, mv: [...f.mv] });
      c.hp = Math.max(1, Math.round((f.hp / stats(f).can) * stats(c).can));
      this.tecrube();
      await this.newCard(c, addYaren(c));
      if (this.xp.size) await this.odul(this.pay || 0, 'Birlikte!', this.ekSatir());
      return;
    }
    if (res === 'win' || res === 'bond') {
      music('zafer', { once: true });
      const n = this.ct(this.ben) ? this.ben : this.esN;
      if (this.A[n]?.visible) {
        this.shot('yakin', n);
        for (const k of [this.ben, this.esN])
          if (this.ct(k)) {
            this.A[k].anim.play('zafer');
            this.A[k].anim.savas = 0;
            this.A[k].anim.mood = 'happy';
          }
      }
      this.hero.anim.play('wave');
      this.es.anim.play('wave');
      await wait(0.8);
      this.tecrube();
      await this.odul(this.pay || 0, this.sonYazi || 'Birlikte kazandınız!', this.ekSatir());
      if (this.ekOdul) await this.ekOdul();
    }
  }
  /** arkadaşın bağlantısı kesildi: ikilide yarenleri savaşmayı sürdürür, düello sonuçsuz kalır */
  koptu(iptal) {
    this.bekle(null);
    this.hdfSil();
    this.koptuT = 1;
    const o = this.C?.[iptal ? this.rakN[0] : this.esN];
    if (o?.dr) o.dr.textContent = 'bağlantısı koptu';
    this.say(iptal ? 'Bağlantı koptu. Düello yarıda kaldı.' : 'Arkadaşının bağlantısı koptu. Ottomonları yanında kaldı!', 2.4);
  }
  agDurum(k) {
    if (this.agK === k) return;
    this.agK = k;
    if (!this.bk.classList.contains('hide')) {
      const t = this.kopru.beklenen(`${this.ad(this.tur === 'ikili' ? this.esN : this.rakN[0])} seçiyor...`);
      if (t) this.bekle(t);
    }
  }
  ekSatir() {
    return h('div', 'ekp', pic(S.hero, 'disc'), h('span', '', `${S.name} ve ${this.ad(this.esN)}`), pic(this.pr(this.esN), 'disc'));
  }
}
