// Halay düeti: aynı ezgide iki kişilik ritim. Bir sen, bir o, sonra birlikte. Ezgi iki telefonda da ortak saatten başlar
import { G, damp, wait } from '../../core.js';
import { S, SET, buzz } from '../state.js';
import { F } from '../field.js';
import { eklenti } from '../eklenti.js';
import { Actor } from '../../gfx/models.js';
import { tak } from '../../gfx/calgi.js';
import { h, icon } from '../../ui/dom.js';
import { music, muzikYukle, muzikZaman, sfx } from '../../audio.js';
import { ZONES } from '../../world/zones.js';
import { rng } from '../../world/kit.js';
import * as P from '../../world/props.js';
import * as X from '../../world/props2.js';
import { fenerDizi } from '../../world/yore.js';
import { YORE } from '../kultur.js';
import { V, etkinlik, sayi, yerles } from './cekirdek.js';
import { Geo, kivilcim, kume, parca } from './arac.js';
import { DUZ, alan } from './alan.js';
const TAM = 0.12,
  GUZEL = 0.24,
  ONU = 2.2, // işaretin yolda kaldığı süre
  X0 = 0.17;
const YL = ['koy', 'ova', 'liman', 'doruk', 'vadi', 'teras', 'magara', 'kale'];
const Y_ = i => YORE[YL[i]];
alan('ik_halay', {
  n: 'Şenlik Meydanı',
  mus: 'huzur',
  amb: 'ruzgar',
  yari: [9, 7],
  tepe: 2.2,
  ot: 0,
  pal: { g1: '#7aa854', g2: '#6a9848', g3: '#98bc60', path: '#d0ac7c', sand: '#d8c090', rock: '#948a86', rock2: '#6c6462', cl0: 0.6, cl1: 0.85 },
  light: { sun: [-0.55, 0.42, 0.6], c: '#ffd0a0', i: 2.3, sky: '#c8b8e0', gr: '#7a6a5a', hi: 1.55 },
  sky: { top: '#5a5fae', mid: '#e8a8a0', low: '#ffd9a0', cloud: 0.7 },
  fog: { a: '#e8c4b8', b: '#ffdcb0', near: 26, far: 80, y: 0, h: 0.1 },
  kur(W) {
    const g = new Geo();
    g.cyl(0, DUZ - 0.2, 0, 5.6, 5.6, 0.23, 40, '#b8a48a')
      .cyl(0, DUZ - 0.2, 0, 5.1, 5.1, 0.245, 40, '#dcc8a4')
      .cyl(0, DUZ - 0.2, 0, 1.5, 1.5, 0.25, 24, '#c8553f')
      .cyl(0, DUZ - 0.2, 0, 1.15, 1.15, 0.255, 24, '#f0d8a0');
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      g.box(Math.sin(a) * 4.5, DUZ + 0.02, Math.cos(a) * 4.5, 0.42, 0.06, 0.42, ['#2f8f8f', '#d8443a', '#e8a83a'][i % 3], { ry: a + 0.78 });
    }
    W.scene.add(parca(g));
    for (const [x, z] of [
      [-5.4, 3.4],
      [5.4, 3.4],
      [-3.9, -3.6],
      [3.9, -3.6],
    ])
      W.put(P.lampPost(1), x, z, {});
    for (const [x, z, ry] of [
      [0, -4.2, 0],
      [-7.2, -1, 1.3],
      [7.2, -1, -1.3],
    ])
      W.put(fenerDizi(7, 0), x, z, { ry });
    W.put(X.flama(8), 0, -6, {});
    const r = rng(5);
    for (let i = 0; i < 22; i++) {
      const a = 1.9 + (i / 21) * 5.6,
        R = 12.5 + r() * 5;
      W.put(i % 3 ? P.trees.yaprakli(i % 3) : P.trees.cinar(), Math.sin(a + 1.2) * R, Math.cos(a + 1.2) * R - 2, { s: 0.9 + r() * 0.5, ry: a });
    }
  },
});
/** nota dizisi: { t, k: 0 davet eden, 1 davetli, 2 birlikte; y: 0 sol, 1 sağ ayak } */
function notalar(Y, sd, tur) {
  const B = Y.olcu * Y.adim,
    r = rng((sd % 1e6) + tur * 31),
    K = Y.L.map(x => x[1]).filter(k => k.length > 1),
    az = K[0],
    ort = K[Math.min(1, K.length - 1)],
    sik = K[K.length - 1],
    kis = B > 3.3,
    L = [],
    fz = [];
  let o = Math.ceil(2.4 / B),
    kim = tur & 1;
  const koy = (n, d, mod) => {
    fz.push([o * B, mod]);
    for (let i = 0; i < n; i++, o++) {
      d.forEach((a, j) => L.push({ t: (o * Y.olcu + a) * Y.adim, k: mod === 2 ? 2 : mod === 1 ? (i + kim) & 1 : (i * d.length + j + kim) & 1, y: r() < 0.5 ? 0 : 1 }));
    }
  };
  koy(2, az, 2);
  koy(kis ? 2 : 4, ort, 1); // sırayla ölçü ölçü
  koy(kis ? 1 : 2, ort, 2);
  koy(kis ? 2 : 3, sik, 0); // adım adım paslaşma
  kim ^= 1;
  koy(kis ? 2 : 4, sik, 1);
  koy(kis ? 2 : 3, sik, 2);
  L.push({ t: o * B, k: 2, y: 1 });
  L.forEach((n, i) => (n.i = i));
  return { L, fz, bas: L[0].t, son: o * B };
}
class Duet {
  constructor(O, sol) {
    this.O = O;
    this.sol = sol; // sıranın solundaki oyuncu
    this.Y = Y_(O.a.y);
    this.K = kume(O);
    Object.assign(this, notalar(this.Y, O.sd, O.tur));
    this.q = [[], []]; // [oyuncu][nota] → 0 kaçtı 1 güzel 2 tam
    this.i0 = 0;
    this.kay = 0;
    this.seri = 0;
    this.enS = 0;
    this.yan = [0, 0];
    this.C = [];
    this.kur();
    this.ekran();
    O.karsila('v', d => Array.isArray(d) && this.yaz(O.es, sayi(d[0], 0, 999, -1) | 0, sayi(d[1], 0, 2, 0) | 0));
    O.karsila('son', () => {
      this.esSon = 1;
      this.bak();
    });
    O.sil(() => {
      for (const a of this.C) a.dispose();
      for (const m of this.ek || []) m.parent?.remove(m);
      removeEventListener('keydown', this.kd);
      this.bitR?.();
    });
  }
  kur() {
    const O = this.O,
      Y = this.Y,
      ara = Y.ara;
    const ekle = (m, x, z, poz, cal) => {
      const a = new Actor(m, { lo: true });
      a.position.set(x, DUZ, z);
      a.anim.bekle = false;
      a.anim.pose = poz;
      if (cal) tak(a, cal);
      this.K.add(a);
      this.C.push(a);
      a.poz0 = poz;
      return a;
    };
    this.ekip = [];
    for (let i = 0; i < 2; i++) {
      const u = (1.5 + i) * ara;
      this.ekip.push(ekle(Y.e[i % Y.e.length], -u, 0, 'dik', Y.elde), ekle(Y.k[i % Y.k.length], u, 0, 'dik', Y.elde));
    }
    for (const [m, poz, cal, x, z] of Y.cal) ekle(m, x * 1.6, z - 0.7, poz, cal);
    /* mendil ya da kaşık bizim elimize de */ this.ek = [];
    const el = Y.elde || (Y.bas === 'mendil' || Y.bas === 'mendilK' ? Y.bas : null);
    if (el)
      for (const a of Y.elde ? [F.hero, O.A.gor?.a] : [O.ben === this.sol ? F.hero : O.A.gor?.a]) {
        if (!a) continue;
        const n0 = new Set();
        a.traverse(o => n0.add(o));
        tak(a, el);
        a.traverse(o => n0.has(o) || this.ek.push(o));
      }
  }
  ekran() {
    const O = this.O,
      iki = O.a.z;
    this.not = Array.from({ length: 12 }, () => h('i'));
    this.he = h('div', 'rh');
    this.geri = h('div', 'rg');
    this.yol = h('div', 'ry hly', this.he, this.geri, ...this.not);
    this.yol.style.setProperty('--r', this.Y.renk);
    this.ses = h('div', 'hls', '');
    this.alan = h('div', 'ra touch');
    this.tus = iki
      ? [h('div', 'nd hls0 touch', icon('geri'), h('span', '', 'Sol')), h('div', 'nd hls1 touch', icon('ileri'), h('span', '', 'Sağ'))]
      : [h('div', 'nd tek touch sn hls1', icon('halay'), h('span', '', 'Oyna'))];
    this.el = h('div', 'hlp' + (iki ? ' iki' : ''), this.alan, this.yol, this.ses, ...this.tus);
    O.el.append(this.el);
    const bas = (e, y) => {
      e.preventDefault?.();
      this.vur(y);
    };
    this.alan.addEventListener('pointerdown', e => bas(e, e.clientX > innerWidth / 2 ? 1 : 0));
    this.tus.forEach((b, i) => b.addEventListener('pointerdown', e => bas(e, iki ? i : 1)));
    this.kd = e => {
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === 'arrowleft' || k === 'a') bas(e, 0);
      else if (k === 'arrowright' || k === 'd') bas(e, 1);
      else if (k === ' ' || k === 'e' || k === 'enter') bas(e, -1);
    };
    addEventListener('keydown', this.kd);
    this.W = this.yol.clientWidth || 400;
  }
  soyle(t, c) {
    this.geri.textContent = t;
    this.geri.className = 'rg';
    void this.geri.offsetWidth;
    this.geri.className = 'rg a ' + c;
  }
  bizim(n) {
    return n.k === 2 || n.k === this.O.ben;
  }
  vur(y) {
    const O = this.O;
    if (O.dur || this.bitti || !(O.t > 0)) return;
    const b = this.tus[this.O.a.z ? (y < 0 ? 0 : y) : 0];
    b.classList.remove('vur');
    void b.offsetWidth;
    b.classList.add('vur');
    let en = null,
      d0 = GUZEL;
    for (let i = this.i0; i < this.L.length && this.L[i].t < this.z + 0.5; i++) {
      const n = this.L[i];
      if (!this.bizim(n) || this.q[O.ben][i] != null) continue;
      const d = Math.abs(n.t - this.z + 0.02);
      if (d <= d0) {
        d0 = d;
        en = n;
      }
    }
    if (!en) return;
    const v = O.a.z && y >= 0 && y !== en.y ? 0 : d0 <= TAM ? 2 : 1;
    this.isle(en, v, O.a.z && !v);
  }
  isle(n, v, ters) {
    const O = this.O;
    this.yaz(O.ben, n.i, v);
    O.yolla('v', [n.i, v]);
    if (v) {
      this.seri++;
      this.enS = Math.max(this.enS, this.seri);
      this.soyle(v > 1 ? (this.seri > 3 ? `Tam! ×${this.seri}` : 'Tam!') : 'Güzel', v > 1 ? 't' : 'g');
      this.he.classList.remove('v');
      void this.he.offsetWidth;
      this.he.classList.add('v');
      buzz(8);
      sfx(this.Y.elde ? 's_tas' : 'tik', { g: v > 1 ? 0.6 : 0.4, r: this.Y.elde ? 1.7 : 1 });
    } else {
      this.seri = 0;
      this.soyle(ters ? 'Öteki ayak!' : 'Kaçtı', 'k');
    }
  }
  yaz(kim, i, v) {
    const n = this.L[i];
    if (!n || this.q[kim][i] != null || (n.k !== 2 && n.k !== kim)) return;
    this.q[kim][i] = v;
    if (!v) this.yan[kim] = 1;
    const a = kim === this.O.ben ? F.hero : this.O.A.gor?.a;
    if (v && a) kivilcim(a.position.x, DUZ + 0.5, a.position.z, ['#ffe9a0', this.Y.renk], v > 1 ? 7 : 3, { sp: [0.6, 1.7] });
    if (n.k === 2 && this.q[0][i] && this.q[1][i]) {
      /* ikimiz birden */ this.bir = (this.bir || 0) + 1;
      if (this.q[0][i] + this.q[1][i] === 4) kivilcim(0, DUZ + 1.7, 0.2, ['#ffb8c8', '#ffe27a', '#ffffff'], 10, { sp: [0.8, 2.2] });
    }
  }
  /** uyum yüzdesi: iki tarafta aynı dizilerden */
  uyum(hepsi) {
    let a = 0,
      m = 0;
    for (const n of this.L) {
      const [p, q] = [this.q[0][n.i], this.q[1][n.i]];
      if (n.k === 2) {
        if (!hepsi && (p == null || q == null)) continue;
        m += 2;
        a += p && q ? (p + q) / 2 : ((p || 0) + (q || 0)) * 0.2;
      } else {
        const v = n.k ? q : p;
        if (!hepsi && v == null) continue;
        m++;
        a += v === 2 ? 1 : v ? 0.7 : 0;
      }
    }
    return m ? Math.round((a / m) * 100) : 0;
  }
  basla() {
    this.cal = 1;
    music(this.Y.mus, { at: () => Math.max(0, this.O.t) });
  }
  kare(dt, t) {
    const O = this.O,
      Y = this.Y,
      q = O.A.gor?.a;
    if (t >= 0 && !this.cal) this.basla();
    const g = this.cal ? muzikZaman(Y.mus) : null;
    if (g != null) {
      const d = g - t;
      if (Math.abs(d) > 0.6 && t > 1 && !(this.yen > t - 3)) {
        this.yen = t;
        this.basla();
      } else if (Math.abs(d) < 0.6) this.kay = damp(this.kay, d, 5, dt);
    }
    const z = (this.z = t + this.kay),
      zp = Math.max(0.6, z) * Y.hiz; // duruşların saati eksiye düşmez
    /* oyuncular */ const oy = z > this.bas - 0.4 && !this.bitti;
    this.yan[0] *= Math.exp(-dt * 1.8);
    this.yan[1] *= Math.exp(-dt * 1.8);
    if (!this.bitti) {
      F.hero.anim.pose = oy ? Y.poz : 'dik';
      F.hero.anim.t = zp - F.hero.anim.seed - this.yan[O.ben] * 0.35 - dt;
      O.A.sabit && (O.A.sabit.pose = oy ? Y.poz : 'dik');
      if (q) q.anim.t = zp - q.anim.seed - this.yan[O.es] * 0.35 - dt;
    }
    for (const a of this.C) {
      if (!this.bitti) {
        if (this.ekip.includes(a)) a.anim.pose = oy ? (this.ekip.indexOf(a) & 1 && Y.kadinPoz) || Y.poz : 'dik';
        a.anim.t = zp - a.anim.seed - dt;
      }
      a.update(dt);
    }
    if (Math.random() < dt * 1.5)
      F.fx.emit({
        kind: 'glow',
        p: V((Math.random() - 0.5) * 8, DUZ + Math.random() * 1.8, (Math.random() - 0.5) * 3),
        v: [0, 0.4, 0],
        c: ['#ffe9a0', Y.renk],
        s: [0.08, 0.2],
        life: 1.8,
      });
    /* kamera */ const c = F.camFix,
      a = Math.sin(t * 0.16) * 0.34;
    if (c && !this.bitti) {
      c.p.set(Math.sin(a) * 6.6, 2.5 + Math.sin(t * 0.11) * 0.3, Math.cos(a) * 6.6);
      c.k = 3;
    }
    if (this.bitti) return;
    /* kaçanlar */ while (this.i0 < this.L.length && z > this.L[this.i0].t + GUZEL) {
      const n = this.L[this.i0++];
      if (this.bizim(n) && this.q[O.ben][n.i] == null) this.isle(n, 0);
    }
    if (SET.oto)
      for (let i = this.i0; i < this.L.length && this.L[i].t <= z; i++) if (this.bizim(this.L[i]) && this.q[O.ben][i] == null) this.isle(this.L[i], i % 3 ? 2 : 1);
    /* yol */ let n = 0;
    for (let i = Math.max(0, this.i0 - 2); i < this.L.length && n < this.not.length; i++) {
      const L = this.L[i],
        u = (L.t - z) / ONU,
        v = this.q[L.k === 2 ? O.ben : L.k][i];
      if (u > 1.02) break;
      if (v > 0 || u < -0.2) continue;
      const e = this.not[n++],
        be = this.bizim(L),
        c = (L.k === 2 ? 'b' : be ? 's' : 'o') + (O.a.z && be ? (L.y ? ' y1' : ' y0') : '');
      if (e.className !== c) e.className = c;
      e.style.transform = `translate(${((X0 + u * (1 - X0)) * this.W).toFixed(1)}px,-50%)`;
      e.style.opacity = v === 0 ? 0.25 : Math.min(1, (1.02 - u) * 6);
    }
    for (; n < this.not.length; n++) this.not[n].style.opacity = 0;
    /* sıra kimde */ let f = null;
    for (const x of this.fz) if (z > x[0] - 1.6) f = x;
    let y = 'Ezgiyi dinle, işaret halkaya gelince dokun!';
    if (f && z > this.bas - 1.2) {
      if (f[1] === 2) y = 'Birlikte!';
      else if (f[1] === 0) y = 'Bir sen, bir o!';
      else {
        const s = this.L.slice(this.i0).find(x => x.t > z - 0.1);
        y = !s ? '' : s.k === O.ben ? 'Sıra sende!' : `Şimdi ${O.A.ad} oynuyor`;
      }
    }
    if (this.ses.textContent !== y) this.ses.textContent = y;
    if (F.fr % 8 === 0) {
      const s = k => this.q[k].reduce((x, v) => x + (v === 2), 0);
      O.ustYaz(s(O.ben), z > this.bas ? '%' + this.uyum() : '♪', s(O.es), 'uyum');
    }
    if (z > this.son + 0.9 && !this.benSon) {
      this.benSon = 1;
      O.yolla('son', 1);
      this.bak();
    }
  }
  bak() {
    if (!this.benSon || !this.esSon || this.bitti) return;
    this.bitti = 1;
    this.el.remove();
    this.puan = this.uyum(1);
    const O = this.O,
      q = O.A.gor?.a;
    O.buyuk(this.puan >= 85 ? 'Tek yürek!' : this.puan >= 60 ? 'Ne güzel uydunuz!' : 'Hey, eline sağlık!', 2, 'kz asa');
    F.hero.anim.pose = null;
    O.A.sabit && (O.A.sabit.pose = null);
    /* çak! */ const yon = F.p.x < 0 ? Math.PI / 2 : -Math.PI / 2;
    F.ry = F.hero.rotation.y = yon;
    O.A.sabit && (O.A.sabit.ry = -yon);
    F.hero.anim.play('cak', () => F.hero?.anim.play('zafer'));
    q?.anim.play('cak', () => q.anim.play('zafer'));
    for (const a of this.ekip) {
      a.anim.pose = null;
      a.anim.play('happy');
    }
    sfx('gorev');
    kivilcim(0, DUZ + 1.4, 0.2, ['#ffe9a0', this.Y.renk, '#ffffff'], 40, { sp: [1, 4] });
    F.camFix && ((F.camFix.p = V(0, 2.1, 4.4)), (F.camFix.l = V(0, DUZ + 0.75, 0)));
    this.bitR?.();
  }
}
eklenti({ hiz: v => (G.ark?.et?.e.id === 'halay' ? 0 : v) });
etkinlik({
  id: 'halay',
  n: 'Halay Düeti',
  ic: 'halay',
  renk: '#d8443a',
  ozet: 'Sekiz yörenin ezgisinde kol kola',
  uzun: 'İşaret halkaya gelince dokun. Altın işaretler ikinizin: aynı anda vurursanız uyum artar. Renkli işaretler senin, soluk olanlar arkadaşının. “Kıvrak” seçilirse sol ve sağ ayak ayrı!',
  sure: '1 dk',
  yer: 'Şenlik Meydanı',
  cagri: 'halay düetine',
  basYazi: 'Haydi!',
  rk: v => '%' + v,
  secenek: () => [
    { k: 'y', n: 'Ezgi', L: YL.map((z, i) => [i, `${Y_(i).ad}${S.on.yr?.[z] ? ' %' + S.on.yr[z] : ''}`]) },
    {
      k: 'z',
      n: 'Adım',
      L: [
        [0, 'Sakin'],
        [1, 'Kıvrak'],
      ],
    },
  ],
  temiz: a => ({ y: sayi(a.y, 0, YL.length - 1, 0) | 0, z: a.z ? 1 : 0 }),
  bilgi: a => [h('span', '', `${ZONES[YL[a.y]]?.name || ''} yöresinden. `), h('span', '', Y_(a.y).satir[0])],
  davet: a => `seni ${Y_(a.y).ad} düetine çağırıyor.`,
  sozler: () => [0, 1, 2, 3],
  async hazir(O) {
    const ky = k => (/[24]$/.test(k) ? 1 : 0),
      be = ky(S.hero),
      es = ky((O.A.E?.hr || 'hero1').slice(0, 5)),
      sag = be === es ? O.ben : be; // oğlanlar solda, kızlar sağda
    const x = (sag ? 0.5 : -0.5) * Y_(O.a.y).ara;
    muzikYukle(Y_(O.a.y).mus);
    await O.git('ik_halay', { x, z: 0, ry: 0 }, { yeni: 1 });
    yerles(x, 0, 0);
    F.hero.anim.bekle = false;
    O.A.sabit = { x: -x, z: 0, ry: 0, pose: 'dik' };
    F.camFix = { p: V(0, 2.5, 6.6), l: V(0, DUZ + 0.85, -0.4), k: 60 };
    O.ustKur({ y: 'uyum' });
    O.s = new Duet(O, be === es ? 0 : be ? O.es : O.ben);
    O.sil(() => {
      O.s = null;
      O.A.sabit = null;
      F.camFix = null;
      F.hero.anim.pose = null;
      F.hero.anim.bekle = true;
    });
    music(null);
  },
  durdu(O) {
    if (O.s) O.s.cal = 0;
    music(null);
  },
  kare(O, dt, t) {
    O.s?.kare(dt, t);
  },
  async oyna(O) {
    const s = O.s;
    if (!s.bitti) await new Promise(r => (s.bitR = r));
    if (O.bitti || !s.bitti) return null;
    await wait(2.6);
    const u = s.puan,
      y = u >= 85 ? 3 : u >= 60 ? 2 : 1,
      n = (k, v) => s.q[k].reduce((a, x) => a + (x === v), 0),
      z = YL[O.a.y];
    return {
      oz: [u, n(0, 2), n(1, 2), n(0, 0), n(1, 0)],
      deger: u,
      skor: `Uyum %${u}`,
      yildiz: y,
      L: [
        ['Tam vuruş', n(O.ben, 2), n(O.es, 2)],
        ['Güzel vuruş', n(O.ben, 1), n(O.es, 1)],
        ['Kaçan', n(O.ben, 0), n(O.es, 0)],
      ],
      pay: 50 + u,
      dost: 8 + y * 3,
      odul() {
        S.on.yr = S.on.yr || {};
        S.on.yr[z] = Math.max(S.on.yr[z] || 0, u);
      },
    };
  },
});
