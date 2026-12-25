// Betik arayüzü: hikâye dosyalarının kullandığı komutlar (A)
import * as THREE from 'three';
import { E, G, toScreen, tween, wait } from '../core.js';
import { ZONES } from '../world/zones.js';
import { Actor } from '../gfx/models.js';
import { KARSI, duyguBul } from '../gfx/jest.js';
import { glowSprite } from '../gfx/fx.js';
import { S, SET, addYaren, avgLv, fl, give, healAll, set } from './state.js';
import { MAX_LV, make, nameOf, stats } from './rules.js';
import { SPECIES } from '../data/species.js';
import { REISLER, TR, reisPay, arasSp, starters, teamOf } from '../data/trainers.js';
import { P, STORY } from '../data/story.js';
import { btn, elTag, h, icon, pic, root } from '../ui/dom.js';
import { ask, cine, closeDialog, fade, itemToast, modal, say, toast } from '../ui/hud.js';
import { ring } from '../ui/ring.js';
import { runBattle } from './battle.js';
import { MeydanSahne } from './meydansahne.js';
import { ciftKur } from './cift.js';
import { cry, music, sfx } from '../audio.js';
import { openMenu, openShop, openStone, openTakas } from '../ui/menu.js';
import { OLTA, balikN, oltaAt } from './olta.js';
import { VK, abdestBoz, bekleSaat, kildi } from './vakit.js';
import { savas } from './yaban.js';
import { olay } from './eklenti.js';
import { F } from './field.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  r = Math.random,
  hyp = Math.hypot;
/** konuşanın jestlerini başlatır, yakındakiler dinler ve karşılık verir. Sözün duygusunu döndürür */
export function konusur(a, t, sure, duygu) {
  const ana = a ? a.anim.soyle(t.split('{ad}').join(S.name), duygu, sure) : duygu || duyguBul(t),
    k = KARSI[ana],
    p = (a || F.hero)?.position;
  if (!p) return ana;
  if (F.hero && F.hero !== a && k) F.hero.anim.tepki(k, 0.45);
  let n = 0;
  for (const x of F.npcs) {
    if (n > 2) break;
    if (!x.a || x.a === a || !x.a.visible || x.a.anim.v > 0.1 || x.a.anim.pose || hyp(x.a.position.x - p.x, x.a.position.z - p.z) > 4.5) continue;
    n++;
    x.a.anim.tepki(k || 'd_dinle', 0.4 + r() * 0.5);
  }
  return ana;
}
// ================= betik arayüzü =================
export const A = (F.A = {
  /** konuşma. duygu: jesti elle seçer ('gul', 'uzul', 'sas'... ya da cümle cümle 'sas,gul'); verilmezse metinden çıkar */
  say: (who, t, { duygu } = {}) => {
    const n =
        who &&
        !who.anlat &&
        (F.npcs.find(x => x.d.who && P[x.d.who] === who) ||
          F.npcs.find(x => x.d.tr && TR[x.d.tr].n === who.n) ||
          F.npcs.find(x => x.who && x.who.n === who.n && x.who.m === who.m) ||
          (F.tmp && F.tmp.who === who ? F.tmp : null)),
      ana = who && !who.anlat ? konusur(n?.a, t, t.length * 0.03 * 0.5 + 0.2, duygu) : null;
    return say(who, t, {
      onDone: () => {
        if (n) n.a.anim.talking = 0;
        if (ana && r() < 0.3 && F.hero && !F.hero.anim.act && !F.hero.anim.jest) F.hero.anim.play('nod');
      },
    }).then(() => n?.a.anim.sus());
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
    olay('esya', { k, n });
  },
  money: n => {
    S.money += n;
    toast(`${n} akçe`, icon('akce'), 'para');
  },
  /** ödülü hemen yazıp kaydeder; dönen işlev bildirimleri gösterir (oyun arada kapansa da ödül kaybolmaz) */
  odul: (L, para = 0) => {
    for (const [k, n] of L) give(k, n);
    S.money += para;
    F.save();
    return () => {
      for (const [k, n] of L) {
        itemToast(k, n);
        olay('esya', { k, n });
      }
      if (para) toast(`${para} akçe`, icon('akce'), 'para');
      F.hud.refresh();
    };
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
    const yer = addYaren(c);
    music('bag_jingle', { once: true });
    toast(yeniYaren(SPECIES[sp].n, yer), icon('can'), 'gorev');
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
    if (t.reis) {
      if (!(await A.reis(t.rs || k))) return false;
      set('t_' + k);
      F.save();
      return true;
    }
    if (t.cift) return A.cift(k);
    const x = await savas({
      arena: F.W.Z.arena,
      trainer: t,
      foes: teamOf(t, S.st, make),
      boss: t.boss,
      reis: t.boss ? t.rs || k : null,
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
  /** hocasız büyük reis (REISLER tablosu): 'unutus'. A.wild gibi true/false döner */
  async reis(k, o = {}) {
    const q = REISLER[k];
    return A.wild(q.sp, q.lv, { boss: q.boss, ai: q.ai, reis: k, nobond: 1, noflee: 1, mus: q.mus, ...o });
  },
  /**
   * Yol arkadaşıyla ikili savaş. t: hoca kimliği ya da {foes: [[tür, sv, {boss}], ...], boss, ai, reis, mus, n}
   * o: {ortak: 'aras'|'gece'|'beste'|'halit'|'gokce', lv: ortağın seviye farkı, soz: ek sözler}. A.duel gibi true/false döner.
   */
  async cift(t, o = {}) {
    cine(false);
    closeDialog();
    const k = typeof t === 'string' ? t : null,
      T = k ? TR[k] : null,
      yen = k || 'cift_' + (t.reis || t.foes[0][0]),
      foes = k ? teamOf(T, S.st, make) : t.foes.map(f => (Array.isArray(f) ? make(...f) : f));
    const x = await runBattle(
      ciftKur(
        {
          trainer: T,
          foes,
          ai: T?.ai ?? t.ai,
          reis: k ? (T.boss ? T.rs || k : null) : t.reis,
          canta: k ? null : t.canta,
          pay: k ? undefined : t.pay,
          mus: t.mus,
          ease: ease(yen),
          ...F.bopt(),
          back: () => {
            F.W.apply();
            F.muzik();
            F.setFollow();
          },
        },
        { arena: F.W.Z.arena, ...o },
      ),
      MeydanSahne,
    );
    olay('savas', { res: x.res, foes, tr: T, wild: !T, caught: x.caught, ortak: o.ortak || 'aras' });
    if (x.res !== 'win') {
      lost(yen);
      await F.defeat();
      return false;
    }
    if (k) set('t_' + k);
    F.camFix && F.camUp(0, true);
    await fade(0);
    F.save();
    return true;
  },
  async wild(sp, lv, o = {}) {
    cine(false);
    closeDialog();
    if (o.boss && !o.reis) o = { ...o, reis: sp };
    const c = make(sp, lv, { mist: o.mist, boss: o.boss ? o.boss * reisPay(o.reis) : 0, shiny: o.shiny });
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
    if (S.yen?.aras0) await A.say(P.aras, 'Döndün demek! Yarenin de dinlenmiş. Haydi, bir daha!');
    else {
      await A.say(P.aras, 'Durun durun! Ben de geldim!');
      await A.say(P.aras, `Dede bana da bir yaren verdi: ${SPECIES[arasSp(S.st, 0)].n}! İki fenerci bir fenerciden iyidir.`);
      await A.say(P.aras, 'Yola çıkmadan bir ısınalım mı {ad}? Hadi, ilk düellomuz!');
    }
    if (await A.duel('aras0')) await A.after0();
    else await A.say(P.aras, 'Olur böyle şeyler! Nefeslen, etrafı gez. Hazır olunca Nuri Dede ile konuş, yine deneriz.');
  },
  async after0() {
    const g = A.odul([['yag', 5]]);
    await A.say(P.aras, TR.aras0.win);
    await A.say(P.aras, 'Ben kuzeyden dolaşacağım, sen doğudan git. Yolda yine karşılaşırız!');
    const d = F.npcs.find(q => q.d.who === 'dede');
    F.two(d);
    await A.say(P.dede, 'İkiniz de yolunuzu bulacaksınız. Al evladım, şu yağları yanına al.');
    g();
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
    olay('fener', { f: flag });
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
  async karabasanSavas(n, u) {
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
      'Beş fener, bir avuç yaren... Gecenin kendisini nasıl yeneceksin?',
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
    if (!(await A.wild('karabasan', 48, { boss: 3, ai: 3, ult: 1, nobond: 1, noflee: 1, mus: 'final' }))) return false;
    set('t_kara');
    F.save();
    F.two(n);
    cine(true);
    music('huzur');
    await A.say(P.kara, 'Işık... Neden... küçülüyorum...');
    return true;
  },
  async karabasan() {
    const n = F.npcs.find(q => q.d.who === 'gece'),
      u = F.fx.update.bind(F.fx);
    F.two(n);
    cine(true);
    // savaş kazanılmış ama tören yarım kalmışsa Karabasan yeniden çıkmaz
    if (!fl('t_kara') && !(await A.karabasanSavas(n, u))) return;
    F.two(n);
    cine(true);
    music('huzur');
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
    if ((await A.ceremony('f_kale', 'Gece Mührü')) === false) {
      F.fx.update = u;
      F.W.scene.remove(a);
      a.dispose();
      return;
    }
    await A.say(P.gece, 'Yıldızlar... Unutmuşum, ne kadar çoklar.');
    await A.say(P.gece, 'Köyünün feneri kaldı. Hadi git {ad}. Ben de arkandan geleceğim. Söz.');
    F.fx.update = u;
    F.save();
    await fade(1, true);
    await F.load('koy', { x: 9, z: 1, ry: -Math.PI / 2 }, { nofade: 1, noenter: 1 });
  },
  /** akan yazılar. L: [[başlık, yazı], ...] */
  jenerik: L => credits(L),
  async ending() {
    cine(true);
    await A.say(P.dede, 'Geldin... Altı fenerin ışığı ufukta göründü, bir bir saydım.');
    await A.say(P.dede, 'Ben bu feneri altmış yıl yaktım. Son kez yakmak bana değil, sana düşer.');
    await A.say(P.dede, 'Hadi {ad}. Kaldır fenerini, köyümüz renklerini özledi.');
    // herkes törende olsun diye önce yazılır; tören yarım kalırsa geri alınır
    set('son');
    F.populate();
    if ((await A.ceremony('son', null)) === false) {
      delete S.fl.son;
      F.populate();
      return;
    }
    const g = A.odul([
      ['ceviz', 3],
      ['gok_yag', 3],
    ]);
    closeDialog();
    await A.say(P.nine, 'Ay benim aslan kuzum! Mis gibi oldu her yer!');
    await A.say(P.aras, 'Başardık! Yani sen başardın. Ama ben de çok bağırdım kenardan!');
    await A.say(P.gece, 'Burası... çocukluğumun kokusu.');
    await A.say(P.dede, 'Bir varmış, bir yokmuş diye başlar masallar. Ama bizimki "hâlâ varmış" diye biter.');
    await credits();
    g();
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
      const yer = addYaren(make(sp, lv));
      F.save();
      music('bag_jingle', { once: true });
      await A.say(null, `${c.n} başını eğdi. Seni sınadı ve beğendi: artık o da senin yarenin!`);
      toast(yeniYaren(c.n, yer), icon('can'), 'gorev');
      F.muzik();
    }
    F.save();
  },
  async tower() {
    await A.say(
      P.gece,
      'Bin Bir Gece sınavına hoş geldin. Her gecede üç yaren, arada dinlenmek yok. Beş gecede bir gecenin reisi çıkar, sonra gecenin huyu değişir. En iyi derecen: ' +
        (S.tower || 0) +
        '.',
    );
    if ((await A.ask(['Başlayalım', 'Vazgeç'])) !== 0) return;
    healAll();
    let n = 0;
    const pool = Object.values(SPECIES)
      .filter(s => !s.leg && !s.ev && s.id !== 'karabasan')
      .map(s => s.id);
    for (;;) {
      const lv0 = Math.round(Math.max(44, Math.min(75, avgLv() - 5)) + n * 0.5),
        lv = Math.min(MAX_LV, lv0),
        reis = n % 5 === 4,
        foes = [0, 1, 2].map(i => make(pool[(r() * pool.length) | 0], lv, reis && i === 2 ? { boss: 1.5 } : {})),
        saha = n < 5 ? null : GECE[(((n / 5) | 0) - 1) % GECE.length];
      const x = await runBattle({
        arena: ['cayir', 'kiyi', 'kanyon', 'magara', 'kar', 'sis'][n % 6],
        trainer: { n: `${n + 1}. Gece`, m: 'golge', ai: 3, pay: 300 + n * 60, t: reis ? 'Gecenin reisi bekliyor' : saha?.n },
        foes,
        saha,
        reis: reis ? GREIS[((n / 5) | 0) % GREIS.length] : null,
        canta: n > 9 ? ['baklava'] : [],
        ease: (SET.zor ? 0.52 : 0.8) * (1 + Math.max(0, lv0 - MAX_LV) * 0.03), // üst üste savaş: her gece yumuşak, yorgunluk birikir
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
        healAll();
        await A.say(P.gece, 'Reisin gecesi bitti. Birer bardak çay için, yarenlerin soluklansın.');
      }
      S.team.forEach(c => {
        if (c.hp > 0) c.hp = Math.min(stats(c).can, (c.hp + stats(c).can * 0.5) | 0);
      });
      F.save();
      if ((await A.ask([`${n + 1}. geceye geç`, 'Burada bitir'])) !== 0) break;
    }
    toast(`Bin Bir Gece: ${n} gece`, icon('yildiz'), 'gorev');
    if (S.tower >= 5 && !fl('leg_karabasan')) {
      await A.say(P.gece, 'Beş gece... Sana birini emanet etmek istiyorum. Korkma, artık avucuma sığıyor.');
      await A.say(P.gece, 'Korkular sevilince küçülürmüş. Ona sen göz kulak ol, olur mu?');
      const yer = addYaren(make('karabasan', 45));
      set('leg_karabasan');
      music('bag_jingle', { once: true });
      toast(yeniYaren('Karabasan', yer), icon('can'), 'gorev');
      F.save();
    }
  },
});
/** Bin Bir Gece'nin kuralları: ilk beş gece sade, sonra her beş gecede bir değişir (rules.js saha) */
const GECE = [
    { n: 'Rüzgârlı gece', d: 'yel vuruşları güçlenir.', el: 'yel', k: 1.3 },
    { n: 'Yıldızlı gece', d: 'Işık iki kat hızlı dolar.', el: 'isik', k: 1, isik: 1 },
    { n: 'Ayazlı gece', d: 'buz vuruşları güçlenir.', el: 'buz', k: 1.3 },
    { n: 'Ters gece', d: 'yavaş olan önce davranır.', el: 'golge', k: 1, ters: 1 },
    { n: 'Kalkanlı gece', d: 'herkes savaşa kalkanla başlar.', el: 'tas', k: 1, kalkan: 0.2 },
    { n: 'Kuru gece', d: 'şifa yarıya iner.', el: 'koz', k: 1.15, sifa: 0.5 },
    { n: 'Dolunay', d: 'bütün vuruşlar güçlenir.', el: 'isik', k: 1, hepsi: 1.2 },
  ],
  GREIS = ['genel', 'yaprak', 'kaya', 'elvan', 'yildiz', 'ayaz', 'beste', 'gokce'];
const KAYIP = ['f_liman', 'f_orman', 'f_bozkir'];
const yeniYaren = (n, yer) => (yer === 'box' ? `${n} yarenin oldu! Takımın dolu, Bakımevi'nin bahçesinde bekliyor.` : `${n} yarenin oldu!`);
const ease = k => 1 - 0.08 * Math.min(4, S.yen?.[k] || 0),
  lost = k => {
    S.yen = S.yen || {};
    S.yen[k] = (S.yen[k] || 0) + 1;
  };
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
async function credits(M) {
  music('jenerik');
  const L = M || [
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
