// Savaş sahnesi: kuralları (rules.js) görüntüye ve dokunuşa bağlar
import * as THREE from 'three';
import { G, wait, tween, damp, E, toScreen } from '../core.js';
import { World } from '../world/world.js';
import { Actor } from '../gfx/models.js';
import { ACT } from '../gfx/eylem.js';
import { Particles } from '../gfx/particles.js';
import { Battle, UZUN, zorluk, stats, nameOf, need, bondChance, canUse, kademeYaz, MAX_EN, canEvolve, evolve } from './rules.js';
import { MOVES } from '../data/moves.js';
import { SPECIES, suda } from '../data/species.js';
import { savasHavuz } from '../world/props2.js';
import { ELEM, STATUS, eff } from '../data/elements.js';
import { BN, TUR } from '../data/ozellik.js';
import { savasAyrinti, emekSatir, yeniKart } from '../ui/gelisim.js';
import { ITEMS } from '../data/items.js';
import { reisEkle } from './reissahne.js';
import { S, SET, buzz, see, addYaren, kilik } from './state.js';
import { h, add, icon, elIcon, itIcon, pic, tap, btn, root, show } from '../ui/dom.js';
import { ring, yerBul } from '../ui/ring.js';
import { strike, aura, burst, destek, LOOK, charge } from './moveanim.js';
import { yukseklik } from './hamle.js';
import { efektSifir, isikVer, kubbeAg, kubbe, halka, isit, muhur, hortum, isin, los } from '../gfx/efekt.js';
import { efektYukle } from '../gfx/efektdoku.js';
import { sfx, music, cry } from '../audio.js';
import { pickYaren, learnDialog } from '../ui/pick.js';
import { fade, gecDur } from '../ui/hud.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export { BN };
const HOME = [V(-1, 0, 1.3), V(1.6, 0, -1.1)];
export class BattleScene {
  /** o: {arena, foes, trainer, wild, boss, first, ult, noflee, tut} */
  constructor(o) {
    Object.assign(this, o);
    this.t = 0;
    this.A = [null, null];
    this.cT = { p: V(-3.6, 2.4, 7), l: V(0.2, 1, 0) };
    this.cL = V(0.2, 1, 0);
  }
  // --- alt sahnelerin (çok kişilik) değiştirdiği yerler: s = yer numarası, 0 biz, 1 rakip ---
  ct(s) {
    return this.B?.cur(s);
  }
  rk(s) {
    return !!s;
  }
  home(s) {
    return HOME[s];
  }
  bak(s, H) {
    return s ? Math.atan2(-H.x * 2 - 0.9, -H.z * 2 + 2.4) : Math.atan2(HOME[1].x - H.x, HOME[1].z - H.z);
  }
  atan(s) {
    return s ? this.tr : this.hero;
  }
  mid(s) {
    const a = this.A[s];
    return V(a.position.x, a.position.y + a.height * 0.5 * a.scale.y, a.position.z);
  }
  scr(s, k = 0.55) {
    const a = this.A[s];
    return toScreen(V(a.position.x, a.position.y + a.height * k * a.scale.y, a.position.z));
  }
  // --- kamera ---
  shot(n, s = 0) {
    const c = this.cT;
    this.sh = n;
    if (n === 'idle') {
      const big = Math.max(this.A[1]?.height || 1, 1.2);
      c.p.set(-2.2, 1.75 + big * 0.22, 6.5 + big * 0.75);
      c.l.set(-0.24, 0.28 + big * 0.3, -0.3);
    } else {
      const a = this.A[s] || { position: HOME[s], height: 1.2, radius: 0.6 },
        p = a.position,
        H = a.height,
        q = s ? -1 : 1,
        d = 2.7 + H * 1.55 + a.radius * 1.2;
      if (n === 'yakin') {
        c.p.set(p.x + (s ? -d * 0.3 : d * 0.62), p.y + H * 0.62 + 0.25, p.z + (s ? d * 0.98 : -d * 0.2 + d));
        c.l.set(p.x, p.y + H * 0.55, p.z);
        if (!s) {
          c.p.set(p.x + d * 0.55, p.y + H * 0.6 + 0.2, p.z + d * 0.55);
        }
      } else if (n === 'yan') {
        c.p.set(-2.1 + s * 0.5, 1.9, 6.5 + Math.max(0, H - 1.2) * 1.1);
        c.l.set(p.x * 0.34 - 0.14, 0.72 + Math.max(0, H - 1.2) * 0.3, p.z * 0.3);
      }
    }
    this.kadraj(n === 'yakin' ? s : null, n === 'yan' ? s : null);
  }
  /** gökte ya da yüksekte geçen hareketlerde kamera geri çekilip başını kaldırır: hedefin üstünde h birim görünür */
  goge(m, s, t) {
    const h = yukseklik(m),
      a = this.A[t],
      b = this.A[s],
      c = this.cT;
    if (!h || !a) return;
    const f = Math.tan((G.cam.fov * Math.PI) / 360) || 0.27,
      y0 = Math.min(a.position.y, b ? b.position.y : 9),
      H = Math.max(h, a.height * a.scale.y * 1.1);
    for (let i = 0; i < 24; i++) {
      const L = q => Math.hypot(q.x - c.p.x, q.z - c.p.z),
        d = L(a.position),
        dl = L(c.l),
        yc = y0 + (H - 0.3) / 2;
      const ly = c.p.y + ((yc - c.p.y) * dl) / d,
        db = b ? L(b.position) : d,
        alt = c.p.y + ((ly - c.p.y) * db) / dl - f * db * 1.02;
      if ((H + 0.3) / 2 <= f * d * 0.97 && alt <= y0) {
        c.l.y = ly;
        return;
      }
      const x = (c.p.x - c.l.x) / dl,
        z = (c.p.z - c.l.z) / dl;
      c.p.x += x * 0.25;
      c.p.z += z * 0.25;
      c.p.y += 0.02;
      if (i === 23) c.l.y = ly;
    }
  }
  /** uzun yarenler de kadraja sığar: baş ya da ayak taşıyorsa bakış kaydırılır, yetmezse kamera geri çekilir. Sığan sahneye dokunmaz.
   *  s: yalnız o savaşçıya bakılır; y: yanlara taşma yalnız onun için sayılır */
  kadraj(s, y) {
    const c = this.cT,
      f = Math.tan((G.cam.fov * Math.PI) / 360) || 0.27,
      L = [];
    for (const k of this.A.keys()) {
      const a = this.A[k];
      if (a && a.visible !== false && (s == null || k === s)) L.push(a);
    }
    if (!L.length) return;
    const oran = G.cam.aspect || 2;
    // başı ekrandan taşacak kadar uzunsa yazı ve kartların altında kalacak yere dek indirilir
    let sin = 0.94;
    for (let i = 0; i < 60; i++) {
      const dx = c.l.x - c.p.x,
        dy = c.l.y - c.p.y,
        dz = c.l.z - c.p.z,
        yt = Math.hypot(dx, dz),
        d = Math.hypot(yt, dy),
        sn = dy / d,
        cs = yt / d,
        ux = dx / yt,
        uz = dz / yt;
      let ust = 0,
        alt = 0,
        yan = 0,
        der = 1;
      for (const a of L) {
        const H = a.height * a.scale.y,
          px = a.position.x - c.p.x,
          pz = a.position.z - c.p.z,
          ile = px * ux + pz * uz,
          en = Math.abs(px * uz - pz * ux) + a.radius * a.scale.x * 0.5;
        for (let q = 0; q < 2; q++) {
          const y = a.position.y + (q ? H * 1.05 : 0) - c.p.y,
            z = Math.max(0.3, ile * cs + y * sn),
            v = (y * cs - ile * sn) / (z * f);
          if (q && v > ust) ((ust = v), (der = z));
          if (!q && v < alt) alt = v;
          if (y == null || a === this.A[y]) yan = Math.max(yan, en / (z * f * oran));
        }
      }
      if (!i) sin -= Math.min(0.36, Math.max(0, ust - 0.94) * 1.5);
      const tas = ust - sin;
      if (tas <= 0 && yan < 1.02) {
        // indirilen baş rakip kartının altında kalmasın: sahne azıcık sola alınır
        if (s == null && i) ((c.p.x += (0.94 - sin) * 1.3), (c.l.x += (0.94 - sin) * 1.3));
        break;
      }
      if (tas > 0 && alt - tas > -0.8) c.l.y += Math.max(0.01, tas * der * f * 0.7);
      else {
        // geri çekil: baktığı yönün tersine
        c.p.x -= ux * d * 0.035;
        c.p.z -= uz * d * 0.035;
        c.p.y += d * 0.006;
      }
    }
  }
  /** vuruşta kısa bir yakınlaşma; ayarlardan kapatılabilir */
  vurgu(k) {
    if (SET.kamera !== 0) this.zm = Math.max(this.zm || 0, k);
  }
  /** kısa ağır çekim: hız kendine döner */
  yavasla(k, ms) {
    if (this.yvs || SET.kamera === 0) return;
    const o = G.speed;
    this.yvs = 1;
    G.speed = o * k;
    setTimeout(() => {
      // savaş bu arada bittiyse hız çoktan geri verilmiştir
      if (SAHNE === this && Math.abs(G.speed - o * k) < 1e-6) G.speed = o;
      this.yvs = 0;
    }, ms);
  }
  update(dt) {
    this.nefesCiz(dt);
    this.t += dt;
    const c = this.cT,
      L = this.sh === 'idle' ? 2.6 : 5.5,
      sw = this.sh === 'idle' ? 1 : 0.3,
      cam = G.cam;
    cam.position.set(
      damp(cam.position.x, c.p.x + Math.sin(this.t * 0.23) * 0.5 * sw, L, dt),
      damp(cam.position.y, c.p.y + Math.sin(this.t * 0.31) * 0.14 * sw, L, dt),
      damp(cam.position.z, c.p.z, L, dt),
    );
    this.cL.set(damp(this.cL.x, c.l.x, L, dt), damp(this.cL.y, c.l.y, L, dt), damp(this.cL.z, c.l.z, L, dt));
    cam.lookAt(this.cL);
    if (this.zm || cam.zoom !== 1) {
      this.zm = this.zm > 0.004 ? this.zm * Math.exp(-3.4 * dt) : 0;
      this.zz = this.zm ? damp(this.zz || 0, this.zm, 20, dt) : 0;
      cam.zoom = 1 + this.zz * 0.13;
      cam.updateProjectionMatrix();
    }
    for (const a of [...this.A, this.hero, this.tr, this.es]) a?.update(dt);
    this.F.update(dt);
    this.W.update(dt, G.t, V(0, 0.2, 0), cam);
    if (this.foeLabel) this.place();
    const st = this.A.map((_, s) => this.ct(s));
    st.forEach((c, s) => {
      if (c?.st && c.hp > 0 && this.A[s] && Math.random() < dt * 5) {
        const p = this.mid(s),
          k = c.st,
          a = this.A[s];
        if (k === 'yanik') this.F.emit({ kind: 'flame', p, r: a.radius * 0.7, c: ['#ff8a2e', '#ffd05a'], v: [0, 1, 0], s: 0.26, s1: 0.05, life: 0.6, rot: 0 });
        else if (k === 'uyku') this.F.emit({ kind: 'dot', p: p.add(V(0.2, a.height * 0.5, 0)), c: '#c8b8ff', v: [0.25, 0.6, 0], s: 0.1, s1: 0.26, life: 1, a: 0.8 });
        else if (k === 'donuk') this.F.emit({ kind: 'flake', p, r: a.radius, c: '#e0f6ff', s: 0.2, life: 0.8, g: 0.6 });
        else if (k === 'uyusuk') this.F.emit({ kind: 'bolt', p, r: a.radius, c: '#ffe45a', s: 0.32, life: 0.18 });
        else if (k === 'sarmasik') this.F.emit({ kind: 'leaf', p, r: a.radius, c: '#6fc45a', s: 0.2, life: 0.8, add: false, v: [0, 0.4, 0] });
        else this.F.emit({ kind: 'smoke', p, r: a.radius, c: '#7a55c7', s: 0.3, s1: 0.6, life: 0.8, a: 0.5, add: false, v: [0, 0.4, 0] });
      }
    });
  }
  // --- kurulum ---
  async run() {
    this.prev = { scene: G.scene, update: G.update };
    const W = (this.W = World.al(this.arena, { arena: true }));
    this.F = new Particles(W.scene);
    this.F.yer = (x, z) => W.height(x, z);
    this.F.u.uIt.value = 0.35;
    efektYukle('muhur');
    isit(G.r, W.scene, G.cam);
    this.hero = new Actor(kilik());
    this.hero.position.set(-3.55, W.height(-3.55, -1.2), -1.2);
    this.hero.rotation.y = 1.5;
    W.scene.add(this.hero);
    if (this.trainer) {
      this.tr = new Actor(this.trainer.m);
      this.tr.position.set(4, W.height(4, -2.6), -2.6);
      this.tr.rotation.y = -0.75;
      W.scene.add(this.tr);
    }
    this.ui();
    this.shot('idle');
    G.cam.fov = 30;
    G.cam.updateProjectionMatrix();
    this.foeBase = this.foes[0];
    const boss = this.foes.some(c => c.boss && !c.basi);
    music(this.mus || (this.trainer?.boss || boss ? 'boss' : 'savas'));
    const io = {
      ev: (t, d) => this['e_' + t]?.(d),
      choose: b => this.choose(b),
      timing: (b, m) => this.timing(m),
      guard: (b, m) => this.guard(m),
      next: b => pickYaren({ title: 'Sırada kim var?', force: true, ok: c => c.hp > 0 }).then(c => S.team.indexOf(c)),
      bond: (b, oil) => this.bondRing(oil),
    };
    this.B = new Battle({
      team: S.team,
      foes: this.foes,
      wild: this.wild,
      boss,
      ai: this.trainer?.ai ?? (this.ai || 0),
      io,
      easy: zorluk(SET.zor).gelen * (this.ease || 1),
      zor: SET.zor ?? 1,
      reis: this.reis || null,
      canta: this.canta || this.trainer?.canta,
      saha: this.saha || null,
      yab: this.yab || null,
      uyum: S.uyum || 0,
      inv: S.inv,
      first: this.first || 0,
      ult: this.ult || this.trainer?.boss,
      noflee: this.noflee || !this.wild,
      xpk: this.xpk,
      gucK: this.gucK || 1,
      bondX: this.bagK || 0,
    });
    W.apply();
    G.scene = W.scene;
    G.update = dt => this.update(dt);
    if (this.trainer) {
      this.shot('yakin', 1);
      G.cam.position.set(1.2, 1.7, 2.4);
      this.cL.set(4, 1, -2.6);
      this.cT.l.set(4, 0.95, -2.6);
      this.cT.p.set(0.9, 1.5, 1.6);
      this.vs();
      await fade(0);
      await wait(1.6);
    } else {
      G.cam.position.set(0.4, 1.1, 3.2);
      await fade(0);
    }
    const res = await this.B.run();
    S.uyum = this.B.uyum;
    S.n.sav++;
    const out = { res, caught: this.caught };
    for (const s of [0, 1]) for (const c of this.B.S[s].team) delete c.gone;
    await this.after(res);
    return out;
  }
  dispose() {
    for (const a of [...this.A, this.hero, this.tr, this.es]) a?.dispose();
    this.W.dispose();
    this.el.remove();
  }
  vs() {
    sfx('vs');
    const v = h(
      'div',
      'vs',
      h('div', '', pic(S.hero), h('h1', '', S.name)),
      h('div', '', pic(this.trainer.m), h('h1', '', this.trainer.n), this.trainer.t && h('p', '', this.trainer.t)),
    );
    v.style.animationDuration = 1.9 / G.speed + 's';
    root().append(v);
    setTimeout(() => v.remove(), 1900 / G.speed);
  }
  // --- arayüz ---
  ui() {
    const card = (c, foe) => {
      const o = {};
      o.el = h(
        'div',
        'card ' + c,
        h('div', 'nm', (o.nm = h('span', '')), (o.els = h('span', 'tags')), (o.lv = h('span', 'lv'))),
        (o.bar = h('div', 'bar', (o.fill = h('i')), (o.sh = h('div', 'sh')))),
        h('div', 'hp', (o.hp = foe ? h('div', 'dots') : h('span', '')), (o.tags = h('div', 'tags')), !foe && (o.en = h('div', 'en'))),
      );
      if (!foe) {
        o.el.append((o.uy = h('div', 'bar uy', (o.uf = h('i')))));
        o.uy.style.height = '.5rem';
      }
      this.ayrTus(o, () => savasAyrinti(this.B.cur(foe ? 1 : 0), this.B.S[foe ? 1 : 0].sg, { foe, yab: this.wild, ben: foe && { c: this.B.me, sg: this.B.S[0].sg } }));
      return o;
    };
    this.C = [card('me'), card('foe', 1)];
    this.cm = h('div', 'cmds');
    const key = (c, ic, t, f) => tap(h('div', 'key touch ' + c, icon(ic), t), f);
    this.k = {
      sw: key('', 'degis', 'Değiş', () => this.menu('swap')),
      kl: key('', 'kalkan', 'Kolla', () => this.pickA?.({ t: 'kolla' })),
      it: key('', 'canta', 'Çanta', () => this.menu('item')),
      bd: this.wild && !this.nobond ? key('bond', 'fener', 'Bağ Kur', () => this.menu('bond')) : null,
      fl: this.wild && !this.noflee ? key('', 'kac', 'Kaç', () => this.pickA?.({ t: 'flee' })) : null,
    };
    this.sd = h('div', 'side', Object.values(this.k));
    this.sayE = h('div', 'say no');
    this.el = h('div', 'bt busy', this.C[1].el, this.C[0].el, this.cm, this.sd, this.sayE);
    show(this.C[0].el, false);
    show(this.C[1].el, false);
    root().append(this.el);
  }
  /** karta dokununca ayrıntılar açılır (yalnız seçim sırasında) */
  ayrTus(o, f) {
    o.el.append(icon('bilgi', 'ayi2'));
    o.el.classList.add('touch');
    tap(o.el, () => this.pickA && !document.querySelector('.shade.ayr') && f());
  }
  say(t, d = 1.6) {
    this.sayE.innerHTML = t;
    this.sayE.classList.remove('no');
    clearTimeout(this.sayT);
    this.sayT = setTimeout(() => this.sayE.classList.add('no'), (d * 1000) / G.speed);
  }
  card(s, quick) {
    const c = this.B.cur(s),
      o = this.C[s],
      M = stats(c),
      k = Math.max(0, c.hp / M.can),
      B = this.B.S[s];
    if (o.c !== c) {
      o.c = c;
      o.nm.textContent = (c.basi === 1 ? 'Sürü Başı ' : c.mist ? 'Sisli ' : '') + nameOf(c) + (c.sh ? ' ✦' : '');
      o.els.replaceChildren(...SPECIES[c.sp].el.map(e => elIcon(e, 'sm')));
      quick = true;
      if (s) o.hp.replaceChildren(...(this.trainer ? this.foes.map(() => h('i')) : []));
    }
    o.lv.textContent = 'Sv ' + c.lv;
    if (quick) {
      o.fill.style.transition = 'none';
      requestAnimationFrame(() => (o.fill.style.transition = ''));
    }
    if (this.A[s]) this.A[s].anim.yara = c.hp > 0 && k < 0.28 ? 1 : 0;
    o.fill.style.width = k * 100 + '%';
    o.bar.className = 'bar' + (k < 0.22 ? ' low' : k < 0.5 ? ' mid' : '');
    o.sh.style.width = Math.min(100, (B.sh / M.can) * 100) + '%';
    if (s) [...o.hp.children].forEach((d, i) => d.classList.toggle('x', this.foes[i].hp <= 0));
    else {
      o.hp.textContent = `${Math.max(0, c.hp)} / ${M.can}`;
      if (!o.en.children.length) for (let i = 0; i < MAX_EN; i++) o.en.append(h('i'));
      [...o.en.children].forEach((d, i) => d.classList.toggle('on', i < B.en));
      o.uf.style.width = this.B.uyum + '%';
    }
    const t = [];
    if (c.st) {
      const x = h('span', 'tag', STATUS[c.st].n);
      x.style.setProperty('--c', STATUS[c.st].c);
      t.push(x);
    }
    if (B.kol) {
      const x = h('span', 'tag', 'Kolluyor');
      x.style.setProperty('--c', '#2f86c0');
      t.push(x);
    }
    if (B.unut && B.unut.t !== 'hamle') {
      const x = h('span', 'tag', B.unut.t === 'uyum' ? 'Uyum silindi' : 'Element silindi');
      x.style.setProperty('--c', '#8d9ab8');
      t.push(x);
    }
    for (const [g, v] of kademeYaz(B.sg)) {
      const x = h('span', 'tag', BN[g] + (v > 0 ? ' +' : ' ') + v);
      x.style.setProperty('--c', v > 0 ? '#3f9f6a' : '#a0525f');
      t.push(x);
    }
    o.tags.replaceChildren(...t);
  }
  num(s, t, c = '', sub) {
    const p = this.scr(s, 0.8),
      e = h('div', 'num ' + c, t);
    if (sub) e.append(h('small', '', sub));
    this.el.append(e);
    yerBul(e, p.x + (Math.random() - 0.5) * 24, p.y);
    setTimeout(() => e.remove(), 1100);
  }
  /** oyuncu seçimi */
  choose(b) {
    this.shot('idle');
    this.card(0);
    this.card(1);
    const c = b.me,
      foe = b.foe,
      en = b.S[0].en;
    const L = c.mv.map(id =>
      this.mvEk(
        this.mvBtn(id, en, MOVES[id].pow ? eff(MOVES[id].el, SPECIES[foe.sp].el) : 1, () => this.pickA?.({ t: 'move', id })),
        id,
        b.S[0],
      ),
    );
    const u = b.nefes ? tap(h('button', 'mv ult', icon('yildiz'), 'Ottomon Nefesi'), () => this.pickA?.({ t: 'ult' })) : null;
    this.cm.replaceChildren(...[u, ...L].filter(Boolean));
    const ok = S.team.some(x => x !== c && x.hp > 0);
    this.k.sw.classList.toggle('off', !ok);
    this.k.bd?.classList.toggle('off', !['yag', 'altin_yag', 'gok_yag'].some(i => S.inv[i] > 0));
    this.el.classList.remove('busy');
    sfx('sira');
    this.tut?.(this, b);
    return new Promise(r => {
      this.pickA = a => {
        if (a.t === 'move' && !b.olur(a.id)) return;
        this.pickA = null;
        this.el.classList.add('busy');
        this.sayE.classList.add('no');
        r(a);
      };
      window.__bt = this;
    });
  }
  /** hareket düğmesi; k: etki çarpanı */
  mvBtn(id, en, k, f) {
    const m = MOVES[id];
    const e = h(
      'button',
      'mv' + (m.cost > en ? ' off' : ''),
      icon(m.el, 'big'),
      m.n,
      h(
        'small',
        '',
        h('span', 'cost', m.cost ? Array.from({ length: m.cost }, () => h('i')) : '+1 Işık'),
        m.pow ? h('span', 'mvt', icon(TUR[m.tr].ic), m.pow) : h('span', '', this.moveKind(m)),
      ),
      k > 1 ? h('span', 'ef', 'Etkili ▲') : k < 1 ? h('span', 'ef dn2', 'Zayıf ▼') : null,
    );
    e.style.setProperty('--c', ELEM[m.el].c);
    e.style.setProperty('--d', ELEM[m.el].d);
    let ht;
    e.addEventListener('pointerdown', () => {
      ht = setTimeout(() => this.say(`<b>${m.n}</b>${m.pow ? ` (${TUR[m.tr].n})` : ''}: ${m.d}`, 3), 380);
    });
    for (const x of ['pointerup', 'pointerleave', 'pointercancel']) e.addEventListener(x, () => clearTimeout(ht));
    return tap(e, f);
  }
  moveKind(m) {
    return m.heal ? 'İyileşme' : m.shield ? 'Kalkan' : m.en ? 'Işık +' + m.en : m.self ? 'Güçlenme' : m.st ? STATUS[m.st[0]].n : 'Zayıflatma';
  }
  async menu(k) {
    if (!this.pickA) return;
    if (k === 'swap') {
      const c = await pickYaren({ title: 'Kim girsin?', ok: x => x.hp > 0 && x !== this.B.me });
      if (c) this.pickA?.({ t: 'swap', i: S.team.indexOf(c) });
    } else this.bag(k);
  }
  bag(k) {
    const ids = Object.keys(ITEMS).filter(
      i => S.inv[i] > 0 && (k === 'bond' ? ITEMS[i].use === 'bag' : ITEMS[i].use !== 'bag' && ITEMS[i].use !== 'takas' && !ITEMS[i].lvl && !ITEMS[i].gel),
    );
    const sh = h('div', 'shade'),
      close = () => {
        sh.remove();
      };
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
                h('div', '', it.n, h('small', '', k === 'bond' ? `Bağ şansı yaklaşık %${Math.round(bondChance(this.B.foe, id, 1, this.B.bondX) * 100)}` : it.d)),
                h('span', 'q', '×' + S.inv[id]),
              ),
              async () => {
                if (k === 'bond') {
                  close();
                  this.pickA?.({ t: 'bond', oil: id });
                  return;
                }
                if (it.use === 'savas' || it.use === 'takim') {
                  close();
                  this.pickA?.({ t: 'item', id });
                  return;
                }
                sh.style.display = 'none';
                const c = await pickYaren({ title: it.n + ' kime?', ok: x => canUse(it, x) });
                close();
                if (c) this.pickA?.({ t: 'item', id, i: S.team.indexOf(c) });
              },
            );
          })
        : h('p', '', 'Kullanabileceğin bir şey yok.'),
    );
    list.style.cssText = 'max-height:60vh;width:30rem;padding:.3rem';
    const m = h('div', 'panel modal', h('h2', '', k === 'bond' ? 'Hangi yağ?' : 'Çanta'), list, h('div', 'row', btn('soft sm', 'Vazgeç', close)));
    sh.append(m);
    root().append(sh);
  }
  // --- zamanlama ---
  timing(m) {
    const a = this.A[0];
    this.shot('yan', 1);
    if (m.an !== 'nefes') charge(this.F, this.mid(0), m.el, 0.6, 1.1);
    return ring(() => this.scr(1), { col: LOOK[m.el].col, dur: m.an === 'nefes' ? 0.75 : 0.82, text: S.n.sav < 3 ? 'Halkalar birleşince dokun!' : '' }).then(g => {
      if (g === 3) S.n.kus++;
      return g;
    });
  }
  guard(m) {
    this.shot('yan', 0);
    if (m.an !== 'nefes') charge(this.F, this.mid(1), m.el, 0.6, 1.1);
    return ring(() => this.scr(0), { col: '#8fe0ff', dur: m.an === 'nefes' ? 0.72 : 0.78, guard: true, text: S.n.sav < 3 ? 'Korunmak için dokun!' : '' });
  }
  async bondRing(oil, s = 1) {
    this.shot('yakin', s);
    this.hero.anim.hold = 'lamp';
    this.hero.anim.play('lift');
    sfx('fener');
    this.say('Feneri kaldır... kalp atışını yakala!', 2.4);
    await wait(0.5);
    let q = 0;
    for (let i = 0; i < 3; i++) {
      const g = await ring(() => this.scr(s), { col: ITEMS[oil].c, dur: 0.95 - i * 0.13, text: i ? '' : 'Üç kez, tam zamanında!' });
      q += [0, 0.72, 1, 1.28][g];
      this.F.shock(V(this.A[s].position.x, this.A[s].position.y + 0.05, this.A[s].position.z), ITEMS[oil].c, 1.5 + g * 0.6, 0.5);
      this.A[s].flash(1, 0.85, 0.5, 0.35);
      await tween(0.2, k => this.A[s].flash(1, 0.85, 0.5, 0.35 * (1 - k)));
    }
    return q / 3;
  }
  // --- olaylar ---
  spawnActor(s) {
    const c = this.ct(s),
      rk = this.rk(s);
    if (this.A[s]) {
      this.W.scene.remove(this.A[s]);
      this.A[s].dispose();
    }
    this.havuz(s);
    const a = (this.A[s] = new Actor(c.sp)),
      H = this.home(s),
      ol = !c.boss ? 1 : this.iri ? Math.max(1.3, Math.min(2.1, 2.15 / a.height)) : this.foes.length > 1 ? 1.12 : 1.22;
    const big = Math.max(0, a.radius * (this.iri ? ol : 1) - 0.8);
    a.position.set(H.x + (rk ? big * 0.7 : -big * 0.4), this.W.height(H.x, H.z), H.z - (rk ? big * 0.6 : 0));
    a.rotation.y = this.bak(s, H);
    if (c.sh) a.u.uHue.value = 1.35;
    if (c.mist) a.u.uMist.value = 0.8;
    a.scale.setScalar(ol);
    a.anim.savas = 1;
    a.anim.yara = c.hp > 0 && c.hp < stats(c).can * 0.28 ? 1 : 0;
    this.W.scene.add(a);
    if (suda(c.sp)) this.suya(a, s);
    else if (this.W.depth(a.position.x, a.position.z) > 0.1) a.position.y = this.W.Z.water.y;
    return a;
  }
  /** balıklar savaşta da sudadır: göl derinse orada yüzer, karadaysa kendi havuzunda durur */
  suya(a, s) {
    const W = this.W,
      p = a.position,
      H = a.height * a.scale.y;
    if (W.depth(p.x, p.z) > 0.45) {
      p.y = Math.max(W.Z.water.y - H * 0.34, W.T.h(p.x, p.z) - H * 0.1);
      return;
    }
    const R = Math.min(2.3, a.radius * a.scale.x * 1.18 + 0.3),
      z = W.Z.snow ? 1 : W.Z.dark ? 2 : ['vadi', 'bozkir'].includes(W.Z.from || W.id) ? 3 : 0,
      m = W.mesh(savasHavuz(R, W.Z.snow ? '#6fc4ea' : W.Z.dark ? '#5a7fe0' : '#4fc9dc', z), p.x, p.y - 0.02, p.z);
    m.castShadow = false;
    this.hv = this.hv || [];
    this.hv[s] = m;
    p.y -= H * 0.24;
  }
  havuz(s) {
    const m = this.hv?.[s];
    if (m) {
      this.W.scene.remove(m);
      m.geometry.dispose();
      this.hv[s] = null;
    }
  }
  async enter(s, quick) {
    const a = this.spawnActor(s),
      c = this.ct(s),
      p = a.position,
      at = this.atan(s);
    a.visible = false;
    const L = LOOK[SPECIES[c.sp].el[0]];
    const from = at ? at.position.clone().add(V(this.rk(s) ? 0 : 0.3, 1, 0)) : null;
    if (from) {
      at.anim.play('lift');
      sfx('at');
      const o = V(0, 0, 0),
        to = this.mid(s);
      await tween(
        0.42,
        k => {
          o.lerpVectors(from, to, k);
          o.y += Math.sin(k * 3.14) * 1.4;
          this.F.emit({ kind: 'glow', p: o, c: L.col, s: 0.7, s1: 0.1, life: 0.25, fin: 0.02 });
          this.F.emit({ kind: 'star', p: o, r: 0.1, c: '#fff6d0', s: 0.3, s1: 0.05, life: 0.35 });
        },
        E.lin,
      );
    }
    a.visible = true;
    a.anim.play('spawn');
    sfx('gel');
    burst(this.F, this.mid(s), SPECIES[c.sp].el[0], 0.9);
    this.F.shock(V(p.x, p.y + 0.05, p.z), L.col, 2.2);
    cry(c.sp);
    show(this.C[s].el, true);
    this.card(s, true);
    if (c.sh) this.F.emit({ kind: 'star', n: 16, p: this.mid(s), r: 0.8, sp: [0.4, 1.5], c: ['#fff2a8', '#ffffff'], s: [0.2, 0.5], life: [0.5, 1.1] });
    await wait(quick ? 0.3 : 0.55);
  }
  async e_start() {
    this.card;
    const f = this.B.foe;
    this.foes.forEach(c => see(c.sp));
    if (this.wild) {
      const a = this.spawnActor(1);
      this.shot('yakin', 1);
      await wait(0.35);
      a.anim.play('roar');
      cry(f.sp);
      show(this.C[1].el, true);
      this.card(1, true);
      this.say(`${f.basi === 1 ? 'Sürü başı' : f.mist ? 'Sisli' : 'Yabani'} <b>${SPECIES[f.sp].n}</b> belirdi!${f.sh ? ' <b>Işıltılı!</b>' : ''}`, 1.7);
      if (f.sh) sfx('isilti');
      if (this.foes.length === 1 && f.boss) G.shake = 0.3;
      await wait(1.15);
    } else {
      this.say(`<b>${this.trainer.n}</b> düello istiyor!`, 1.6);
      this.shot('idle');
      await wait(0.3);
      await this.enter(1);
    }
    this.shot('idle');
    this.say(`Hadi <b>${nameOf(this.B.me)}</b>!`, 1.1);
    await this.enter(0);
    if (this.B.S[0].en > 2) {
      this.say('Gafil avladın! Fazladan <b>Işık</b> kazandın.', 1.5);
      await wait(0.6);
    }
  }
  async e_use({ s, m, u }) {
    this.card(s);
    const c = this.B.cur(s);
    if (u) {
      const e = ELEM[m.el];
      sfx('cut');
      const cu = h('div', 'cut', pic(c.sp), h('div', '', h('h1', '', m.n), h('p', '', nameOf(c) + ' · Ottomon Nefesi')));
      cu.style.setProperty('--c', e.c);
      cu.style.setProperty('--d', e.d);
      root().append(cu);
      setTimeout(() => cu.remove(), 1400 / G.speed);
      this.shot('yakin', s);
      this.A[s].anim.play('roar');
      cry(c.sp);
      await wait(1.2);
    } else {
      this.say(`${s ? (c.mist ? 'Sisli ' : '') : ''}${nameOf(c)}: <b>${m.n}</b>`, 1.5);
      this.A[s].anim.lookX = -0.1;
      await wait(0.18);
    }
  }
  async e_kolla({ s }) {
    this.say(`<b>${nameOf(this.B.cur(s))}</b> kendini kolluyor!`, 1.1);
    await this.kollaGor(s);
  }
  async e_hit({ s, m, n, ab, k, tr, cr, g, b, ah, sav }) {
    const t = 1 - s;
    if (b) this.nefesTut(s, 0);
    this.shot(m.an === 'nefes' ? 'idle' : 'yan', t);
    this.goge(m, s, t);
    await strike(this, s, m);
    this.card(s);
    if (!s) this.ahenkGor(t, ah);
    await this.carpti(t, { m, n, ab, k, tr, cr, g: s === 1 ? (sav && g < 2 ? 2 : g) : 1 });
    if (b && sav) this.num(t, 'Karşıladın!', 'heal');
  }
  /** darbenin karşıdaki etkisi: g savunma derecesi */
  async carpti(t, { m, n, ab, k, tr, cr, g }) {
    const d = this.A[t],
      can = stats(this.ct(t)).can,
      son = n > 0 && this.ct(t).hp <= 0,
      agir = son ? 1 : Math.min(1, 0.14 + (n / can) * 1.3 + (cr ? 0.28 : 0) + (k > 1 ? 0.12 : 0) - (k < 1 ? 0.08 : 0));
    // hafif darbede irkilir, ağırında yerden kesilip savrulur; son vuruşta kısa bir ağır çekim
    if (g >= 2 && !son) {
      d.anim.play('guard', null, { tam: g === 3 });
      this.dome(t, g === 3 ? '#fff2b8' : '#a8e4ff');
    } else d.anim.play('hurt', null, { g: agir });
    G.don = son ? 0.12 : cr || k > 1 ? 0.095 : 0.05;
    this.vurgu(son ? 1 : 0.2 + agir * 0.65);
    sfx(k > 1 ? 'guclu' : k < 1 ? 'zayif' : 'vurus');
    if (cr) sfx('kritik');
    G.shake = Math.max(G.shake, (k > 1 ? 0.2 : 0.1) + (cr ? 0.14 : 0) + Math.min(0.2, (n / can) * 0.4));
    if (SET.titre && (cr || k > 1 || m.cost > 2)) buzz(cr ? 60 : 30);
    if (ab) this.num(t, 'Kalkan −' + ab, 'wk');
    if (n)
      this.num(
        t,
        tr ? [icon(TUR[tr].ic), String(n)] : n,
        't' + tr + ' ' + (cr ? 'cr' : k > 1 ? 'big' : k < 1 ? 'wk' : ''),
        cr ? 'Can alıcı!' : k > 1 ? 'Çok etkili!' : k < 1 ? 'Pek etkili değil' : '',
      );
    this.card(t);
    if (son) this.yavasla(0.24, 330);
    else if (cr || m.pow > 110) this.yavasla(0.25, 90);
    if (SET.kamera === 0) G.shake *= 0.35;
    // parlama hareketin renginde: göz almaz, vuruşu belli eder
    const f = LOOK[m.el] ? new THREE.Color(LOOK[m.el].col).lerp(new THREE.Color('#fff'), 0.35) : { r: 1, g: 1, b: 1 };
    tween(0.24, q => d.flash(f.r, f.g, f.b, (cr ? 0.5 : 0.32) * (1 - q)), E.lin);
    await wait(0.5);
  }
  dome(s, c) {
    const a = this.A[s];
    kubbe(this.F, this.mid(s), { c, k: '#ffffff', R: Math.max(a.radius * a.scale.x, a.height * a.scale.y * 0.55) * 1.3, d: 0.6 });
  }
  async e_support({ s, m }) {
    this.shot('yan', s);
    this.goge(m, 1 - s, m.an === 'lanet' ? 1 - s : s);
    this.A[s].anim.play(ACT[m.an] ? m.an : 'happy');
    sfx(m.an === 'sifa' ? 'sifa' : m.an === 'kalkan' ? 'kalkan' : m.an === 'guc' ? 'guc' : 'lanet');
    await destek(this, s, 1 - s, m);
  }
  async e_heal({ s, n }) {
    if (n <= 0) return;
    sfx('can');
    const a = this.A[s];
    const y = V(a.position.x, a.position.y + 0.04, a.position.z);
    this.F.stream(0.45, 40, () => ({
      kind: Math.random() < 0.3 ? 'heart' : 'star',
      p: this.mid(s),
      r: a.radius + 0.1,
      v: [0, 1.4, 0],
      c: ['#a8f5a0', '#e8ffb8'],
      s: [0.12, 0.32],
      life: 0.7,
      rot: 0,
      add: 0.5,
    }));
    halka(this.F, y, { c0: '#3aa05a', c1: '#a8f5a0', c2: '#ffffff', R: 1.4, d: 0.5, duvar: a.height * a.scale.y * 0.5 });
    isikVer(y, '#a8f5a0', 1, 4, 0.5);
    this.num(s, '+' + n, 'heal');
    this.card(s);
    await wait(0.45);
  }
  async e_shield({ s }) {
    this.dome(s, '#bfe6ff');
    this.card(s);
    await wait(0.3);
  }
  async e_energy({ s }) {
    sfx('isik');
    this.card(s);
    await wait(0.2);
  }
  async e_buff({ s, k, d, up }) {
    if (d) {
      sfx(up ? 'art' : 'dus');
      const a = this.A[s];
      this.F.emit({
        kind: up ? 'star' : 'dot',
        n: 14,
        p: this.mid(s),
        r: a.radius,
        v: [0, up ? 1.8 : -1.4, 0],
        c: up ? ['#ffd76f', '#ff9a6a'] : ['#7a8ad0', '#9a7ac0'],
        s: [0.14, 0.3],
        life: 0.7,
      });
      this.num(s, `${BN[k]} ${up ? '▲' : '▼'}`, up ? 'heal' : 'wk');
    } else this.num(s, `${BN[k]} daha ${up ? 'artmaz' : 'düşmez'}`, 'wk');
    this.card(s);
    await wait(0.36);
  }
  async e_status({ s, st }) {
    sfx('durum');
    this.num(s, STATUS[st].n + '!', 'wk');
    this.card(s);
    if (st === 'uyku') this.A[s].anim.sleep = true;
    await wait(0.5);
  }
  async e_nope({ s }) {
    this.num(s, 'Etkilemedi', 'wk');
    await wait(0.4);
  }
  async e_skip({ s, st }) {
    this.card(s);
    this.shot('yan', s);
    this.say(`${nameOf(this.B.cur(s))} ${st === 'uyku' ? 'mışıl mışıl uyuyor' : st === 'donuk' ? 'soğuktan kıpırdayamadı' : 'uyuşup kaldı'}...`, 1.4);
    await wait(0.9);
  }
  async e_cure({ s, st }) {
    if (st === 'uyku') this.A[s].anim.sleep = false;
    this.card(s);
  }
  async e_dot({ s, n, st }) {
    sfx(st === 'yanik' ? 's_koz' : 's_yaprak');
    burst(this.F, this.mid(s), st === 'yanik' ? 'koz' : 'yaprak', 0.5);
    this.A[s].anim.play('hurt', null, { g: 0.12 });
    this.num(s, n, 'wk', STATUS[st].n);
    this.card(s);
    await wait(0.5);
  }
  async e_round() {
    if (this.B.round === UZUN) this.say('Savaş uzadı! Artık vuruşlar ağırlaşıyor, şifa azalıyor.', 3.5);
    this.card(0);
    this.card(1);
    if (this.B.rs) this.rsYaz(1);
    this.nytYaz(1, null);
  }
  async e_faint({ s }) {
    const a = this.A[s],
      c = this.ct(s);
    this.card(s);
    a.anim.sleep = false;
    a.anim.play('faint');
    this.shot('yan', s);
    cry(c.sp, 0.75);
    sfx('bayil');
    this.say(
      this.rk(s)
        ? c.mist
          ? `<b>${nameOf(c)}</b> sisten kurtuldu!`
          : this.wild
            ? `<b>${nameOf(c)}</b> pes etti!`
            : `<b>${nameOf(c)}</b> yoruldu!`
        : `<b>${nameOf(c)}</b> çok yoruldu...`,
      1.5,
    );
    await wait(0.95);
    if (c.mist) {
      a.anim.act = null;
      a.anim.play('happy');
      await tween(0.7, k => (a.u.uMist.value = 0.8 * (1 - k)));
      this.F.emit({ kind: 'smoke', n: 16, p: this.mid(s), r: 0.5, sp: [0.6, 1.8], c: ['#8a5cff', '#5a34a0'], s: 0.4, s1: 1.2, life: 0.9, add: false, a: 0.6 });
      await wait(0.5);
    }
    this.F.emit({ kind: 'glow', n: 12, p: this.mid(s), r: 0.5, sp: [0.2, 0.8], v: [0, 1.4, 0], c: ['#fff2c0', '#ffd98a'], s: [0.2, 0.5], life: [0.6, 1.1] });
    await tween(0.45, k => {
      a.u.uDiss.value = k;
    });
    a.visible = false;
    a.u.uDiss.value = 0;
  }
  async e_xp({ gain }) {
    for (const g of gain) {
      this.xp = this.xp || new Map();
      const q = this.xp.get(g.c) || { c: g.c, from: g.from, n: 0, nw: [], em: [0, 0, 0, 0, 0, 0] };
      q.n += g.n;
      for (const [i, v] of g.em || []) q.em[i] += v;
      for (const u of g.ups) q.nw.push(...u.nw);
      this.xp.set(g.c, q);
    }
    if (gain.some(g => g.c === this.B.me && g.ups.length)) {
      sfx('seviye');
      this.num(0, 'Seviye ' + this.B.me.lv + '!', 'cr');
      aura(this.F, this.A[0].position, this.A[0].height, 'isik', 1, 0.8);
      this.card(0);
      await wait(0.8);
    }
  }
  async e_recall({ s, forced }) {
    const a = this.A[s];
    if (!a || !a.visible) return;
    if (!forced) {
      this.say(s ? `${this.trainer.n} ottomonunu geri çağırdı.` : `Dinlen biraz, <b>${nameOf(this.B.cur(s))}</b>!`, 1.2);
      sfx('geri');
      this.F.emit({ kind: 'star', n: 14, p: this.mid(s), r: 0.6, sp: 1, c: '#fff0b8', s: 0.3, life: 0.5 });
      const k0 = a.scale.x;
      await tween(0.28, k => a.scale.setScalar(k0 * (1 - k) + 0.001));
      a.visible = false;
    }
  }
  async e_enter({ s, forced }) {
    this.shot('idle');
    if (!this.wild || s === 0)
      this.say(
        s
          ? `${this.trainer.n}: ${this.ct(1).basi ? 'Hadi gözdem, göster kendini' : 'Sıra sende'} <b>${nameOf(this.B.cur(1))}</b>!`
          : `Hadi <b>${nameOf(this.B.cur(0))}</b>!`,
        1.2,
      );
    await this.enter(s, true);
  }
  async e_item({ id, c, r }) {
    const it = ITEMS[id];
    this.say(`<b>${it.n}</b> ikram ettin!`, 1.3);
    this.hero.anim.play('lift');
    sfx('ye');
    if (c === this.B.me || it.use === 'takim') {
      this.A[0].anim.play('happy');
      aura(this.F, this.A[0].position, this.A[0].height, 'isik', 1, 0.5);
      if (r > 0) this.num(0, '+' + r, 'heal');
    }
    this.card(0);
    await wait(0.8);
  }
  async e_flee({ ok }) {
    this.say(ok ? 'Sağ salim uzaklaştın!' : 'Kaçamadın!', 1.2);
    sfx(ok ? 'kac' : 'hayir');
    await wait(0.7);
  }
  async e_bond({ ok, oil, near, s = 1, kim = this.hero, ad = '' }) {
    const a = this.A[s],
      c = this.ct(s),
      L = ITEMS[oil].c,
      H = kim.position.clone().add(V(0.35, 0.9, 0.2)),
      D = this.mid(s),
      o = V(0, 0, 0);
    this.shot('yakin', s);
    sfx('isilti');
    await tween(
      0.6,
      k => {
        o.lerpVectors(H, D, k);
        o.y += Math.sin(k * 3.14) * 1.2;
        this.F.emit({ kind: 'glow', p: o, c: L, s: 1, s1: 0.1, life: 0.4, fin: 0.02 });
        this.F.emit({ kind: 'star', p: o, r: 0.15, c: '#fff', s: 0.35, s1: 0.05, life: 0.5 });
      },
      E.io,
    );
    const or = Math.max(a.radius * a.scale.x, a.height * a.scale.y * 0.6) * 1.15,
      orb = kubbeAg(this.F, or, L, '#ffffff'),
      yer0 = V(a.position.x, a.position.y + 0.04, a.position.z);
    orb.material.uniforms.a.value = 0;
    orb.material.uniforms.ag.value = 0.9;
    muhur(this.F, yer0, 'semse', { c: L, ck: '#ffffff', R: 1.1 + a.radius, d: (ok ? 3 : near) * 0.62, ac: 0.35, don: 1.4 });
    orb.position.copy(D);
    const beats = ok ? 3 : near;
    for (let i = 0; i < beats; i++) {
      sfx('kalp');
      a.flash(1, 0.9, 0.6, 0.5);
      await tween(
        0.62,
        k => {
          const b = Math.sin(k * Math.PI);
          orb.material.uniforms.a.value = 0.3 + b * 0.7;
          orb.scale.setScalar(or * (0.9 + b * 0.16));
          orb.material.uniforms.t.value = k;
          orb.rotation.y += 0.02;
          a.flash(1, 0.9, 0.6, 0.55 * b);
        },
        E.lin,
      );
      this.F.emit({ kind: 'heart', n: 2 + i, p: D, r: 0.5, v: [0, 1, 0], c: ['#ff8fb0', '#ffc0d0'], s: [0.2, 0.34], life: 0.9, rot: 0, add: false });
    }
    a.flash(1, 1, 1, 0);
    this.F.kill(orb);
    if (ok) {
      if (!ad) this.caught = c;
      a.u.uMist.value = 0;
      a.anim.play('happy');
      cry(c.sp);
      music('bag_jingle', { once: true });
      this.F.emit({
        kind: 'heart',
        n: 14,
        p: D,
        r: 0.6,
        sp: [0.8, 2],
        v: [0, 1.6, 0],
        c: ['#ff7a9c', '#ffd76f', '#ffb0c8'],
        s: [0.24, 0.5],
        life: [0.8, 1.6],
        rot: 0,
        add: false,
      });
      halka(this.F, yer0, { c0: L, c1: L, c2: '#ffffff', R: 3.6, d: 0.8, duvar: a.height * 0.7 });
      isikVer(yer0, L, 1.6, 6, 0.8);
      this.say(ad ? `<b>${ad}</b>, <b>${SPECIES[c.sp].n}</b> ile bağ kurdu!` : `<b>${SPECIES[c.sp].n}</b> artık senin ottomonun!`, 2.6);
      if (!ad) S.n.bag++;
      await wait(1.7);
    } else {
      sfx('kop');
      this.F.emit({ kind: 'star', n: 20, p: D, r: 0.4, sp: [1.5, 3.5], c: L, s: 0.3, life: 0.5 });
      a.anim.play('roar');
      this.say(near > 1 ? 'Ah! Az kalsın oluyordu!' : ad ? 'Henüz güvenmiyor.' : 'Henüz sana güvenmiyor.', 1.5);
      await wait(0.9);
    }
  }
  // --- sonrası ---
  async after(res) {
    this.el.classList.add('busy');
    if (res === 'flee') return;
    if (res === 'lose') {
      this.say('Ottomonların çok yoruldu...', 2);
      this.hero.anim.play('yenil');
      music(null);
      await wait(1.4);
      return;
    }
    if (res === 'win') {
      music('zafer', { once: true });
      this.shot('yakin', 0);
      this.A[0].anim.play('zafer');
      this.A[0].anim.savas = 0;
      this.hero.anim.play('zafer');
      this.A[0].anim.mood = 'happy';
      await wait(0.7);
    }
    if (res === 'bond' && this.caught) {
      const c = this.caught,
        w = addYaren(c),
        f = !S.got['_' + c.sp];
      S.got['_' + c.sp] = 1;
      delete S.got['_' + c.sp];
      await this.newCard(c, w);
      return;
    }
    await this.odul(Math.round((this.trainer ? this.trainer.pay || 100 : 6 + this.foes[0].lv * 2.2) * zorluk(SET.zor).odul * (this.foes[0].basi === 1 ? 3 : 1)));
  }
  /** kazanç penceresi, yeni hareketler ve büyüme */
  async odul(pay, baslik = 'Kazandın!', ek = null) {
    S.money += pay;
    const X = [...(this.xp?.values() || [])];
    const rows = X.map(q => {
      const f = h('i'),
        b = h('div', 'bar xp', f),
        lv = h('span', '', 'Sv ' + q.from.lv),
        up = q.c.lv > q.from.lv ? h('span', 'up', q.c.lv - q.from.lv > 1 ? `+${q.c.lv - q.from.lv} seviye!` : 'Seviye atladı!') : null;
      f.style.width = (q.from.xp / need(q.from.lv)) * 100 + '%';
      b.style.height = '.6rem';
      setTimeout(() => {
        if (up) {
          f.style.width = '100%';
          sfx('xp');
          setTimeout(() => {
            f.style.transition = 'none';
            f.style.width = '0';
            lv.textContent = 'Sv ' + q.c.lv;
            setTimeout(() => {
              f.style.transition = '';
              f.style.width = (q.c.xp / need(q.c.lv)) * 100 + '%';
            }, 40);
          }, 480);
        } else {
          f.style.width = (q.c.xp / need(q.c.lv)) * 100 + '%';
        }
      }, 350);
      return h(
        'div',
        'xr',
        pic(q.c.sp, 'disc', { sh: q.c.sh }),
        h('div', '', h('div', '', nameOf(q.c), ' ', lv, emekSatir(q.em)), b),
        h('span', '', '+' + q.n + ' den.'),
        up,
      );
    });
    const sh = h('div', 'shade');
    sh.style.background = 'rgba(26,16,48,.28)';
    await new Promise(r => {
      const m = h(
        'div',
        'panel modal res',
        h('h2', '', baslik),
        ek,
        h('div', 'resl', rows),
        h('p', '', icon('akce'), ` ${pay} akçe kazandın.${this.xpk > 1 ? ` ${this.xpNot || 'Huzur bereketi'}: +%${Math.round((this.xpk - 1) * 100)} tecrübe.` : ''}`),
        h(
          'div',
          'row',
          btn('gold', 'Devam', () => {
            sh.remove();
            r();
          }),
        ),
      );
      m.querySelector('p .ic').style.color = '#d99a1c';
      sh.append(m);
      root().append(sh);
    });
    for (const q of X) for (const id of q.nw) if (!q.c.mv.includes(id)) await learnDialog(q.c, id);
    // bir savaştan sonra en çok iki evrim: ötekiler sırasını bekler (karttan da evrimleşebilir)
    let evr = 0;
    for (const c of S.team) {
      const to = canEvolve(c);
      if (to && c.hp > 0 && evr++ < 2) await this.evolveScene(c, to);
    }
  }
  newCard(c, w) {
    return yeniKart(c, w === 'team' ? 'Takımına katıldı!' : "Takımın dolu; Ottomon Bahçesi'ne gitti.");
  }
  async evolveScene(c, to) {
    const old = c.sp,
      sn = SPECIES[old].n;
    for (const s of this.A.keys()) {
      if (this.A[s]) this.A[s].visible = false;
      this.havuz(s);
    }
    for (const q of [this.hero, this.es]) if (q) q.visible = false;
    const a = new Actor(old),
      b = new Actor(to);
    for (const x of [a, b]) {
      x.position.set(0, this.W.height(0, 0), 0);
      x.rotation.y = 0.1;
      this.W.scene.add(x);
      if (c.sh) x.u.uHue.value = 1.35;
    }
    b.visible = false;
    if (suda(old) || suda(to)) {
      this.suya(a.radius > b.radius ? a : b, 0);
      a.position.y = b.position.y = this.W.height(0, 0) - Math.min(a.height, b.height) * 0.2;
    }
    const upd = G.update;
    G.update = dt => {
      a.update(dt);
      b.update(dt);
      upd(dt);
    };
    this.cT.p.set(0.5, 1.5, 4.6);
    this.cT.l.set(0, 0.8, 0);
    this.sh = 'evo';
    music('evrim', { once: true });
    this.say(`Aa! <b>${nameOf(c)}</b> değişiyor!`, 2.4);
    const m = V(0, a.position.y + 0.7, 0),
      y0 = V(0, a.position.y + 0.04, 0),
      el = SPECIES[to].el[0],
      Lk = LOOK[el],
      bb = Math.max(a.height, b.height);
    // element mührü açılır, çevre kararır, ışık sütunu yükselir
    los(0.55, 0.8);
    muhur(this.F, y0, Lk.m, { c: Lk.col, ck: '#ffffff', R: 2.1, d: 4.1, ac: 0.9, don: 0.9, kap: 0.6 });
    muhur(this.F, V(0, y0.y + 0.02, 0), 'halay', { c: '#ffe08a', ck: '#ffffff', R: 2.8, d: 3.6, ac: 1.2, don: -0.5, a: 0.55, kap: 0.6 });
    wait(1.1).then(() => {
      isin(this.F, y0, V(0, y0.y + 7, 0), { c0: Lk.c0, c1: '#ffe9a8', c2: '#ffffff', w: 1.05, d: 2.3, sar: 5, add: 0.8, a: 0.13, ica: 0.07 });
      hortum(this.F, y0, { c0: Lk.c0, c1: Lk.gv, c2: '#ffffff', R: 1.35, h: bb * 1.7, d: 2.2, add: 0.6, sar: 5, a: 0.24 });
      isikVer(y0, '#ffe9a8', 1.1, 8, 2.6);
    });
    charge(this.F, m, el, 1.2, 2.4);
    this.F.stream(2.6, 60, () => {
      const q = Math.random() * 6.28;
      return {
        kind: 'star',
        p: V(Math.sin(q) * 1.6, a.position.y + Math.random() * 0.4, Math.cos(q) * 1.6),
        v: [0, 1.6, 0],
        orb: 3,
        c: ['#fff2b8', '#ffd76f', '#ffffff', Lk.col],
        s: [0.15, 0.4],
        life: 1.1,
      };
    });
    a.anim.play('evrim');
    b.anim.act = null;
    await tween(1.3, k => {
      a.flash(1, 0.97, 0.85, k);
      this.cT.p.z = 4.6 - k * 0.7;
    });
    b.flash(1, 0.97, 0.85, 1);
    // ışığın içinde iki siluet nefes alır gibi büyüyüp küçülerek yer değiştirir
    const ks = a.scale.x;
    for (let i = 0; i < 9; i++) {
      const v = i % 2 === 0,
        x = v ? b : a;
      a.visible = !v;
      b.visible = v;
      a.anim.act = null;
      if (v) b.anim.play('evrim');
      await tween(0.2 - i * 0.013, k =>
        x.scale.set(ks * (1 - Math.sin(k * 3.14) * 0.07), ks * (1 + Math.sin(k * 3.14) * (0.08 + i * 0.012)), ks * (1 - Math.sin(k * 3.14) * 0.07)),
      );
    }
    a.scale.setScalar(ks);
    b.scale.setScalar(ks);
    this.cT.p.set(0.5, 1.5 + b.height * 0.1, 4.4 + Math.max(0, b.height - 1.2) * 1.9);
    this.cT.l.set(0, b.height * 0.52, 0);
    a.visible = false;
    b.visible = true;
    G.shake = 0.25;
    los(0, 0.9);
    halka(this.F, y0, { c0: Lk.c0, c1: '#ffe9a0', c2: '#ffffff', R: 5, d: 1, duvar: 1.6 });
    halka(this.F, V(0, y0.y + b.height * 0.5, 0), { c0: Lk.c0, c1: Lk.gv, c2: '#ffffff', R: 3, d: 0.7, yuz: G.cam.position });
    isikVer(m, Lk.col, 2.6, 9, 1);
    muhur(this.F, y0, Lk.iz, { c: Lk.izc, ck: '#ffffff', R: 2.4, d: 2, ac: 0.3, add: 0.3 });
    burst(this.F, m, el, 2.4);
    this.F.stream(1.2, 30, () => ({
      kind: 'pul',
      p: V(0, y0.y + b.height + 0.8, 0),
      r: 1.6,
      v: [0, -0.7, 0],
      c: ['#fff2b8', '#ffffff', Lk.col],
      s: [0.1, 0.24],
      life: 1.4,
      spin: [-4, 4],
      tb: 2,
    }));
    b.anim.play('roar');
    cry(to);
    await tween(0.8, k => b.flash(1, 0.97, 0.85, 1 - k));
    evolve(c, to);
    S.got[to] = S.seen[to] = 1;
    for (const s of this.A.keys())
      if (this.C[s] && this.ct(s) === c) {
        this.C[s].c = null;
        this.card(s);
      }
    const nw = SPECIES[to].L.filter(([l]) => l <= c.lv)
      .map(x => x[1])
      .filter(x => !c.mv.includes(x));
    this.say(`<b>${sn}</b> evrimleşip <b>${SPECIES[to].n}</b> oldu!`, 3);
    await wait(1.2);
    b.anim.play('zafer');
    await new Promise(r => {
      const sh = h('div', 'shade');
      sh.style.background = 'none';
      sh.append(
        h(
          'div',
          'opts',
          btn('gold', 'Harika!', () => {
            sh.remove();
            r();
          }),
        ),
      );
      root().append(sh);
    });
    this.havuz(0);
    this.W.scene.remove(a, b);
    a.dispose();
    b.dispose();
    G.update = upd;
    this.hero.visible = true;
  }
}
reisEkle(BattleScene.prototype);
let SAHNE = null; // süren savaş
export async function runBattle(o, Sahne = BattleScene) {
  gecDur();
  await fade(1);
  const b = (SAHNE = new Sahne(o));
  const keep = { scene: G.scene, update: G.update, fov: G.cam.fov, p: G.cam.position.clone(), q: G.cam.quaternion.clone() };
  o.hide?.(true);
  G.speed = [1, 1.35, 1.8][SET.hiz] || 1;
  let r;
  try {
    r = await b.run();
  } finally {
    SAHNE = null;
    G.speed = 1; // savaş dışında oyun hep gerçek zamanda akar
    efektSifir();
  }
  await fade(1);
  b.dispose();
  G.scene = keep.scene;
  G.update = keep.update;
  G.cam.fov = keep.fov;
  G.cam.zoom = 1;
  G.cam.updateProjectionMatrix();
  G.cam.position.copy(keep.p);
  G.cam.quaternion.copy(keep.q);
  o.back?.();
  return r;
}
