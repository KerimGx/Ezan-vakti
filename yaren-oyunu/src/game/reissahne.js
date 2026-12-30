// Savaş sahnesinin 2.0 parçaları: reis niyeti ve kuralı, evre çizgileri, Kolla, Ahenk, Unutuş, öfkeli ve ürkek yabaniler.
// Hem tek kişilik (battle.js) hem çok kişilik (meydansahne.js) sahneye eklenir; s = sahnedeki yer numarası.
import * as THREE from 'three';
import { E, G, tween, wait } from '../core.js';
import { S } from './state.js';
import { ahenk, nameOf } from './rules.js';
import { MOVES } from '../data/moves.js';
import { ITEMS } from '../data/items.js';
import { SPECIES } from '../data/species.js';
import { ELEM } from '../data/elements.js';
import { h, icon, itIcon, show, tap } from '../ui/dom.js';
import { LOOK, aura, burst, charge } from './moveanim.js';
import { halka, hortum, isikVer, isin, los, muhur } from '../gfx/efekt.js';
import { cry, sfx } from '../audio.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** unutulan şeyin adı */
const UNUT = {
  hamle: id => `<b>${MOVES[id]?.n || 'Bir hareket'}</b> hatırından silindi`,
  uyum: () => 'Uyumunuzu unuttu, <b>Ottomon Nefesi</b> uyuyor',
  element: () => 'Hangi elementten olduğunu unuttu',
};
const Ek = {
  /** yuvanın savaş durumu (motorlar farklı adla tutar) */
  yv(s) {
    return this.B.Y ? this.B.Y[s] : this.B.S[s];
  },
  rsi(s) {
    return this.B.Y ? this.B.Y[s].rs : s ? this.B.rs : null;
  },
  /** kartın altındaki niyet ve kural satırı; dokununca reisin ipucu yeniden okunur */
  rsKur(s) {
    const o = this.C[s];
    if (o.rs) return o.rs;
    o.nt = h('div', 'nyt hide');
    o.kr = h('div', 'krl hide');
    o.rs = tap(h('div', 'rsb touch', o.nt, o.kr), () => {
      const R = this.rsi(s);
      if (R) this.say(R.yaz(R.q.ipucu), 5);
    });
    o.el.append(o.rs);
    return o.rs;
  },
  rsYaz(s) {
    const R = this.rsi(s),
      o = this.C[s];
    if (!R || !o.rs) return;
    const c = R.cip(),
      k = R.kalan,
      L = [];
    if (k) L.push(icon('unlem'), h('span', '', k === 1 ? `${R.q.b.n}: sıradaki tur` : `${R.q.b.n}: ${k} tur`));
    if (c) L.push(icon(c.ic), h('span', '', c.y));
    show(o.kr, L.length);
    o.kr.style.setProperty('--c', c?.c || '#8a7a9a');
    o.kr.replaceChildren(...L);
    if (o.evs) [...o.evs.children].forEach((e, i) => e.classList.toggle('gec', i < R.d.e));
  },
  nytYaz(s, nt) {
    const o = this.C[s];
    if (!nt) return o.nt && show(o.nt, false);
    this.rsKur(s);
    const R = this.rsi(s),
      hd = nt.h != null && this.B.Y && this.B.Y[nt.h] && !this.B.Y[nt.h].bos && this.tur === 'ikili' ? ' → ' + nameOf(this.B.cur(this.B.Y[nt.h])) : '';
    let ic = 'unlem',
      y = '',
      c = '';
    if (nt.t === 'buyuk') [y, c] = [R.q.b.n + '!' + hd, 'buyuk'];
    else if (nt.t === 'topla') [y, c] = ['Nefes topluyor' + hd, 'topla'];
    else if (nt.t === 'sersem') [ic, y, c] = ['yildiz', 'Sersemledi, tam sırası!', 'sers'];
    else if (nt.t === 'bekle') [ic, y] = ['kalkan', 'Bekliyor'];
    else if (nt.t === 'kacacak') [ic, y, c] = ['kac', 'Kaçmaya hazırlanıyor', 'topla'];
    else if (nt.t === 'hamle') {
      const m = MOVES[nt.id];
      [ic, y] = [m.el, m.n + (m.pow ? hd : '')];
      o.nt.style.setProperty('--c', ELEM[m.el].c);
    }
    if (nt.t !== 'hamle') o.nt.style.removeProperty('--c');
    o.nt.className = 'nyt ' + c;
    o.nt.replaceChildren(icon(ic), h('span', '', y));
  },
  // --- reis ---
  async e_reis({ s, R }) {
    const o = this.C[s];
    this.rsKur(s);
    if (R.q.evre?.length && !o.evs) {
      o.evs = h(
        'div',
        'evs',
        R.q.evre.map(v => {
          const e = h('i');
          e.style.left = v.h * 100 + '%';
          return e;
        }),
      );
      o.bar.append(o.evs);
    }
    this.rsYaz(s);
    S.rip = S.rip || {};
    if (!S.rip[R.id]) {
      S.rip[R.id] = 1;
      this.say(`<small>${R.q.n}</small><br>${R.yaz(R.q.ipucu)}`, 5.2);
      sfx('gorev');
      await wait(2.6);
    }
  },
  async e_niyet({ s, R, nt }) {
    this.nytYaz(s, nt);
    if (R) this.rsYaz(s);
    if (nt?.t === 'kacacak') {
      this.say(`<b>${nameOf(this.ct(s))}</b> kaçacak yer arıyor!`, 2.2);
      this.A[s].anim.play('hurt');
      await wait(0.6);
    } else if (nt?.t === 'buyuk') {
      this.nefesTut(s, 1);
      sfx('unlem');
      this.say(`<b>${nameOf(this.ct(s))}</b> ${(R.q.sayac || R.kr.hazir) && R.q.b.yaz ? R.q.b.yaz : 'büyük vuruşa hazır!'} Bu tur kendini kolla!`, 3);
      await wait(0.45);
    } else if (nt?.t !== 'topla') this.nefesTut(s, 0);
  },
  /** nefes toplayan reisin çevresinde dönen ışıltı (update'te çizilir) */
  nefesTut(s, k) {
    this.nf = k ? { s, t: 0 } : null;
  },
  nefesCiz(dt) {
    const q = this.nf,
      a = q && this.A[q.s];
    if (!a || !a.visible) return;
    q.t -= dt;
    if (q.t > 0) return;
    q.t = 0.05;
    const L = LOOK[this.rsi(q.s)?.buyuk.el || 'isik'];
    this.F.emit({ kind: 'glow', p: this.mid(q.s), r: a.height * 0.75, n: 1, c: L.c, s: [0.12, 0.3], s1: 0.02, life: 0.55, orb: 2.6, v: [0, 0.7, 0] });
  },
  async e_topla({ s, R }) {
    this.nytYaz(s, { t: 'topla', h: R.d.h });
    this.nefesTut(s, 1);
    this.shot('yakin', s);
    this.say(`<b>${nameOf(this.ct(s))}</b> ${R.q.b.yaz || 'nefesini topluyor!'}`, 1.9);
    this.A[s].anim.play('guc');
    sfx('dol');
    charge(this.F, this.mid(s), R.buyuk.el, 1, 2);
    {
      const a = this.A[s],
        L = LOOK[R.buyuk.el],
        y = V(a.position.x, a.position.y + 0.04, a.position.z);
      los(0.45, 0.4);
      muhur(this.F, y, L.m, { c: L.col, ck: '#ffffff', R: Math.max(1.5, a.radius * a.scale.x * 2.1), d: 1.9, ac: 0.6, don: 1.4, kap: 0.45, a: 0.85 });
      hortum(this.F, y, { c0: L.c0, c1: L.gv, c2: L.c2, R: a.radius * a.scale.x + 0.35, h: a.height * a.scale.y * 1.25, d: 1.3, add: 0.6, sar: 5, a: 0.3 });
      isikVer(y, L.col, 1.5, 7, 1.4);
    }
    G.shake = Math.max(G.shake, 0.12);
    await wait(1.25);
    this.shot('idle');
  },
  async e_bos({ s, nt }) {
    this.nefesTut(s, 0);
    if (nt?.t === 'sersem') {
      this.say(`<b>${nameOf(this.ct(s))}</b> sersemledi, toparlanamıyor!`, 1.3);
      this.A[s].anim.play('hurt');
      this.F.emit({ kind: 'star', n: 9, p: this.mid(s), r: 0.6, v: [0, 0.8, 0], c: '#ffe27a', s: [0.16, 0.3], life: 0.9, orb: 2 });
      await wait(0.75);
    } else await wait(0.2);
  },
  async e_kural({ s, yaz, iyi, ne }) {
    this.rsYaz(s);
    this.card(s);
    const a = this.A[s],
      p = a?.position;
    if (a?.visible) {
      if (ne === 'kir') {
        sfx('s_tas');
        burst(this.F, this.mid(s), 'tas', 0.8);
        G.shake = Math.max(G.shake, 0.16);
      } else if (ne === 'soy') {
        this.num(s, 'Zırh çatladı', 'wk');
        sfx('kalkan');
      } else if (ne === 'gece') {
        sfx('lanet');
        this.F.emit({ kind: 'smoke', n: 22, p: this.mid(s), r: 1.4, sp: [0.5, 1.8], c: ['#2a1a55', '#4a2f8a'], s: 0.6, s1: 2, life: 1.3, add: false, a: 0.55 });
      } else if (ne === 'safak' || ne === 'dogus') {
        sfx('isik');
        aura(this.F, p, a.height, ne === 'dogus' ? 'koz' : 'isik', 1, 0.8);
      } else if (ne === 'kur') {
        sfx('kalkan');
        this.dome(s, '#bfe6ff');
      }
    }
    if (!yaz) return;
    this.say(yaz, iyi ? 1.8 : 2);
    await wait(0.95);
  },
  async e_evre({ s, R, n, yaz }) {
    const a = this.A[s],
      e = ELEM[SPECIES[this.ct(s).sp].el[0]];
    this.nefesTut(s, 0);
    this.card(s);
    this.rsYaz(s);
    this.shot('yakin', s);
    a.anim.play('roar');
    cry(this.ct(s).sp, 0.85);
    sfx('unlem');
    G.shake = 0.34;
    const b = h('div', 'evb', h('small', '', `${n + 1}. perde`), h('b', ''));
    b.lastChild.innerHTML = yaz;
    b.style.setProperty('--c', e.c);
    this.el.append(b);
    setTimeout(() => b.remove(), 2300 / G.speed);
    {
      const L = LOOK[SPECIES[this.ct(s).sp].el[0]],
        y = V(a.position.x, a.position.y + 0.05, a.position.z),
        H = a.height * a.scale.y;
      los(0.6, 0.6);
      muhur(this.F, y, L.m, { c: L.col, ck: '#ffffff', R: Math.max(1.8, a.radius * a.scale.x * 2.5), d: 2.3, ac: 0.45, don: 0.8, kap: 0.5 });
      halka(this.F, y, { c0: L.c0, c1: L.gv, c2: L.c2, R: 4, d: 0.8, duvar: H * 0.6 });
      isin(this.F, y, V(y.x, y.y + 7, y.z), { c0: L.c0, c1: L.gv, c2: L.c2, w: 0.55, d: 0.9, sar: 4, add: 0.7, a: 0.3 });
      hortum(this.F, y, { c0: L.c0, c1: L.gv, c2: L.c2, R: a.radius * a.scale.x + 0.5, h: H * 1.4, d: 1.5, add: 0.6, sar: 5, a: 0.3 });
      isikVer(y, L.col, 2, 9, 1.2);
    }
    aura(this.F, a.position, a.height, SPECIES[this.ct(s).sp].el[0], 1, 0.9);
    await tween(0.6, k => a.flash(1, 0.95, 0.8, 0.7 * (1 - k)), E.lin);
    await wait(1.2);
    this.shot('idle');
  },
  // --- Kolla ve Ahenk ---
  async kollaGor(s) {
    this.card(s);
    sfx('kalkan');
    this.A[s].anim.play('guard');
    this.dome(s, '#a8e4ff');
    this.num(s, 'Kolluyor', 'heal', '+1 Işık');
    await wait(0.4);
  },
  ahenkGor(s, ah) {
    if (!ah) return;
    this.num(s, 'Ahenk ' + '♪'.repeat(ah), 'ahn');
    if (ah > 1) sfx('art');
  },
  // --- rakibin çantası ---
  async e_ikram({ s, id, n }) {
    this.shot('yan', s);
    const it = ITEMS[id];
    this.say(`${this.trainer?.n || 'Rakip'} çantasından <b>${it.n}</b> çıkardı!`, 1.7);
    this.tr?.anim.play('lift');
    sfx('ye');
    const a = this.A[s],
      e = h('div', 'ikr', itIcon(it)),
      p = this.scr(s, 1.1);
    e.style.left = p.x + 'px';
    e.style.top = p.y + 'px';
    this.el.append(e);
    setTimeout(() => e.remove(), 1200 / G.speed);
    await wait(0.55);
    a.anim.play('happy');
    aura(this.F, a.position, a.height, 'isik', 1, 0.5);
    if (n > 0) this.num(s, '+' + n, 'heal');
    this.card(s);
    await wait(0.6);
  },
  // --- yabaniler ---
  async e_kizdi({ s }) {
    const a = this.A[s];
    this.shot('yakin', s);
    this.say(`<b>${nameOf(this.ct(s))}</b> öfkelendi!`, 1.5);
    a.anim.play('roar');
    cry(this.ct(s).sp, 0.8);
    G.shake = 0.2;
    this.F.emit({
      kind: 'smoke',
      n: 8,
      p: this.mid(s).add(V(0, a.height * 0.5, 0)),
      r: 0.3,
      v: [0, 1.2, 0],
      c: ['#ff8a5a', '#ffd0a0'],
      s: 0.2,
      s1: 0.5,
      life: 0.7,
      add: false,
      a: 0.7,
    });
    await wait(0.8);
    this.shot('idle');
  },
  async e_kacti({ s, ok }) {
    const a = this.A[s];
    this.nytYaz(s, null);
    if (!ok) {
      this.say(`<b>${nameOf(this.ct(s))}</b> kaçmak istedi ama kıpırdayamadı!`, 1.5);
      await wait(0.8);
      return;
    }
    this.say(`<b>${nameOf(this.ct(s))}</b> çalıların arasına kaçtı!`, 1.6);
    sfx('kac');
    const p0 = a.position.clone(),
      r0 = a.rotation.y;
    a.anim.speed = 1;
    await tween(0.55, k => {
      a.rotation.y = r0 + Math.min(1, k * 3) * 2.4;
      a.position.set(p0.x + k * k * 5, p0.y + Math.abs(Math.sin(k * 9)) * 0.2, p0.z - k * k * 4);
    });
    a.visible = false;
    await wait(0.5);
  },
  // --- Unutuş ---
  async e_unuttu({ h: q, t, id }) {
    this.card(q.n);
    sfx('lanet');
    this.F.emit({
      kind: 'smoke',
      n: 14,
      p: this.mid(q.n),
      r: 0.7,
      sp: [0.2, 0.9],
      v: [0, 0.5, 0],
      c: ['#c9d2e8', '#8d9ab8'],
      s: 0.4,
      s1: 1.3,
      life: 1.2,
      add: false,
      a: 0.6,
    });
    this.say(`<b>${nameOf(q.c)}</b>: ${UNUT[t](id)}!`, 2.2);
    await wait(1);
    if (!this.unIp) {
      this.unIp = 1;
      this.say('Halkaları <b>tam zamanında</b> yakala, birlikte hatırlayın!', 2.4);
      await wait(1);
    }
  },
  async e_hatirladi({ h: q, t, id }) {
    this.card(q.n);
    sfx('isilti');
    const a = this.A[q.n];
    aura(this.F, a.position, a.height, 'isik', 1, 0.8);
    this.num(q.n, 'Hatırladı!', 'heal', t === 'hamle' ? MOVES[id].n : t === 'uyum' ? 'Uyum' : 'Element');
    a.anim.play('happy');
    await wait(0.55);
  },
  async e_isikgitti({ h: q }) {
    this.card(q.n);
    this.num(q.n, 'Işık söndü', 'wk');
    await wait(0.3);
  },
  async e_temiz({ s }) {
    this.card(s);
    this.num(s, 'Güçleri dağıldı', 'wk');
    await wait(0.4);
  },
  async e_saha({ saha }) {
    if (!saha?.n) return;
    this.el.classList.add('sahali');
    this.el.append(h('div', 'shr', icon(saha.el || 'yildiz'), h('span', '', saha.n)));
    this.say(`<b>${saha.n}</b>${saha.d ? ': ' + saha.d : ''}`, 3);
    await wait(1.4);
  },
  /** hareket düğmeleri: unutulan hareket sisle örtülür, Ahenk'i sürdüren nota taşır */
  mvEk(e, id, y) {
    const m = MOVES[id];
    if (y.unut?.t === 'hamle' && y.unut.id === id) {
      e.classList.add('unt');
      e.append(h('span', 'unf', icon('sis'), 'Unuttu'));
    } else if (m.pow && ahenk(y, m)) e.append(h('span', 'aht', icon('nota')));
    return e;
  },
};
export const reisEkle = P => {
  for (const k of Object.getOwnPropertyNames(Ek)) if (!Object.prototype.hasOwnProperty.call(P, k)) P[k] = Ek[k];
};
