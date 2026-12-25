// Olta yarışması: iki arkadaş aynı iskelede. Balıkların yolu ortak saatten; kim önce tutarsa onun. Sonda dev balık, birlikte çekilir
import { G, damp, wait } from '../../core.js';
import { F } from '../field.js';
import { eklenti } from '../eklenti.js';
import { Actor } from '../../gfx/models.js';
import { h, icon } from '../../ui/dom.js';
import { IN } from '../../ui/hud.js';
import { music, sfx, sfxYa } from '../../audio.js';
import { rng } from '../../world/kit.js';
import { SPECIES } from '../../data/species.js';
import * as P from '../../world/props.js';
import * as X from '../../world/props2.js';
import { Takim } from '../olta.js';
import { sicrat, suY } from '../canli.js';
import { V, cl, etkinlik, hyp, sayi, yerles } from './cekirdek.js';
import { Geo, kivilcim, kume, parca, yerHalka } from './arac.js';
import { DUZ, alan } from './alan.js';
const SURE = 95,
  DEV = 34, // dev balık evresi
  VUR = 1.05, // dev balıkta çekiş aralığı
  GY = 12;
const TUR = [
  // tür, ağırlık, boy aralığı, direnç, ölçek
  [['hamsik', 'alabal', 'karidik', 'barbunik'], 6, [14, 28], 0.85, 1],
  [['atnil', 'palamik', 'kalkancik', 'fofik', 'cizirik'], 4, [30, 58], 1, 1.25],
  [['kilcik', 'sekizik', 'vatozcuk', 'yunucan'], 2, [60, 96], 1.25, 1.5],
];
alan('ik_olta', {
  n: 'Söğütlü Göl',
  mus: 'huzur',
  amb: 'dalga_ses',
  yari: [16, 14],
  tepe: 0,
  ot: 0.9,
  pal: { g1: '#7fb05a', g2: '#6fa04c', g3: '#a3c46a', path: '#c8a878', sand: '#dcc89a', rock: '#8f8a86', rock2: '#6a6662', cl0: 0.6, cl1: 0.85 },
  light: { sun: [0.5, 0.6, -0.3], c: '#ffe8c0', i: 2.3, sky: '#c0dce8', gr: '#6a8a6a', hi: 1.5 },
  sky: { top: '#5f9fd8', mid: '#b8dcec', low: '#ffe8c0', cloud: 0.6 },
  fog: { a: '#cfe4e8', b: '#fff0d0', near: 30, far: 100, y: 0, h: 0.1 },
  ek: {
    water: { y: 0, a: '#5fd0c8', b: '#1f6f8c', foam: '#ffffff' },
    h: (x, z) => {
      const k = Math.max(0, Math.min(1, (z - 0.4 + Math.sin(x * 0.4) * 0.5) / 2.2));
      const u = Math.max(0, Math.min(1, (-z - 14 + Math.sin(x * 0.3)) / 4));
      return -2 + 2.5 * k * k * (3 - 2 * k) + 3.4 * u;
    },
  },
  kur(W) {
    const y0 = W.T.h.bind(W.T);
    W.T.h = (x, z) => (Math.abs(x) < 3.5 && z > -1.7 && z < 3.4 ? DUZ + 0.12 : y0(x, z));
    const g = new Geo();
    for (let i = 0; i < 13; i++) g.box(0, DUZ, -1.5 + i * 0.4, 6.8, 0.12, 0.36, i % 2 ? '#b98a5a' : '#a87a4c');
    for (const x of [-3.2, 0, 3.2]) for (const z of [-1.5, 1.2]) g.cyl(x, -2, z, 0.14, 0.14, 2.9, 8, '#7a5a3a');
    for (const s of [-1, 1]) g.rod([s * 3.3, DUZ + 0.75, -1.5], [s * 3.3, DUZ + 0.75, 3], 0.05, 0.05, 6, '#8a6a4a');
    W.scene.add(parca(g));
    const r = rng(9);
    for (let i = 0; i < 26; i++) {
      const a = r() * 6.28;
      W.put(P.trees.yaprakli(i % 3), Math.sin(a) * 19 + (r() - 0.5) * 3, -4 + Math.cos(a) * 17, { s: 1 + r() * 0.5, ry: a });
    }
    for (let i = 0; i < 14; i++) W.put(X.saz(), -13 + i * 2 + r(), 0.6 + r() * 0.8 + (Math.abs(-13 + i * 2) < 4 ? 4 : 0), { s: 0.9 + r() * 0.4 });
    for (let i = 0; i < 9; i++) W.put(X.nilufer(), (r() * 2 - 1) * 13, -10 - r() * 3, { y: 0.02 });
    for (const x of [-4.2, 4.2]) W.put(P.lampPost(1), x, 2.6, {});
  },
});
/** tohumdan balık geçidi */
function gecit(sd) {
  const r = rng(sd % 1e6),
    L = [];
  for (let t = 0.5; t < SURE - 6; t += 1.7 + r() * 1.2) {
    let u = r() * TUR.reduce((a, x) => a + x[1], 0),
      k = 0;
    while (k < TUR.length - 1 && (u -= TUR[k][1]) > 0) k++;
    const T = TUR[k],
      alt = r() < 0.09;
    L.push({
      i: L.length,
      t,
      y: r() < 0.5 ? -1 : 1,
      sp: T[0][Math.floor(r() * T[0].length)],
      cm: Math.round(T[2][0] + r() * (T[2][1] - T[2][0])),
      z: T[3],
      s: T[4],
      v: 0.95 + r() * 0.75,
      d: -3.4 - r() * 6.4 + k * -0.3,
      f: r() * 6.28,
      alt,
    });
  }
  return L;
}
const balikYer = (b, t, o) => {
  const u = t - b.t;
  o.x = b.y * (-GY + b.v * u);
  o.z = b.d + Math.sin(u * 0.6 + b.f) * 0.7;
  return o;
};
const O2 = { x: 0, z: 0 };
class Yarisma {
  constructor(O) {
    this.O = O;
    this.K = kume(O);
    this.L = gecit(O.sd + O.tur * 17);
    this.puan = [0, 0];
    this.n = [0, 0];
    this.enb = [0, 0];
    this.hal = 'bos'; // bos → ucus → bekle → vur → cek
    this.hx = O.ben ? 1.6 : -1.6;
    this.hz = -5.5;
    this.nis = yerHalka(0.4, 0.55, O.ben ? '#ff9a7a' : '#8fe8d0', 0.9, 0);
    this.K.add(this.nis);
    this.tk = new Takim(F, 2);
    this.tk.b.copy(this.tk.ucu());
    this.on = [];
    O.sil(() => {
      this.tk?.dispose();
      this.tk2?.dispose();
      for (const b of this.L) b.a?.dispose();
      this.dev?.dispose();
      F.hero && (F.hero.anim.hold = null);
    });
    O.karsila('tut', d => this.oTuttu(d));
    O.karsila('cek', d => this.vurus(O.es, d));
    O.karsila('dev', d => O.ben === 1 && this.devSon(d));
    this.gb = h('i');
    this.pf = h('i', '', icon('balik'));
    this.pan = h('div', 'olta', h('div', 'oyol', h('u', '', icon('olta')), this.pf), (this.gi = h('div', 'oger', h('b'), this.gb)), (this.ip = h('div', 'ot', '')));
    this.pan.style.display = 'none';
    this.dg = { t: 'At', ic: 'olta', et: () => this.bas() };
    O.el.append(this.pan);
  }
  goster(v) {
    this.pan.style.display = v ? '' : 'none';
  }
  bas() {
    const O = this.O,
      t = O.t;
    if (t < 0 || this.bit) return;
    if (this.evre === 'dev') return this.devBas();
    if (this.hal === 'bos') {
      if (t > SURE) return;
      this.hal = 'ucus';
      this.ut = 0;
      this.u0 = this.tk.ucu().clone();
      F.hero.anim.play('attack');
      sfx('at');
    } else if (this.hal === 'bekle') {
      this.topla();
      sfx('tik');
    } else if (this.hal === 'vur') {
      this.hal = 'cek';
      this.pr = 0.22;
      this.ge = 0.3;
      this.as = 0;
      this.at = 1;
      this.goster(1);
      sfx('makara');
    } else if (this.hal === 'cek') {
      const K = this.as > 0;
      this.pr += K ? 0.02 : 0.085 / this.b.z;
      this.ge += (K ? 0.34 : 0.15) * (0.8 + this.b.z * 0.2);
      F.hero.anim.gerili = 1;
    }
  }
  topla() {
    if (this.b) {
      this.b.tutan = null;
      this.b.kac = this.O.t;
    }
    this.b = null;
    this.hal = 'bos';
    this.goster(0);
  }
  yakala() {
    const b = this.b,
      O = this.O,
      p = b.cm * (b.alt ? 2 : 1);
    b.al = 1;
    b.k = (b.k || 0) | 1;
    this.puan[O.ben] += p;
    this.n[O.ben]++;
    this.enb[O.ben] = Math.max(this.enb[O.ben], b.cm);
    O.yolla('tut', { i: b.i });
    O.buyuk(`${SPECIES[b.sp].n} ${b.cm} cm${b.alt ? ' ×2' : ''}`, 1.3, 'kz');
    sfx('gorev');
    sicrat(F, this.tk.b.x, this.tk.b.z, 1.2);
    kivilcim(F.p.x, F.p.y + 1.5, F.p.z, b.alt ? ['#ffe27a', '#ffd15c'] : ['#dff8ff', '#8ff0e0'], 16);
    F.hero.anim.play('happy');
    this.ucur(b, F.p);
    this.b = null;
    this.hal = 'bos';
    this.goster(0);
  }
  /** tutulan balık sudan zıplayıp sepete girer */
  ucur(b, p) {
    b.uc = { t: 0, x: b.a?.position.x ?? 0, z: b.a?.position.z ?? -4, px: p.x, pz: p.z + 0.4 };
  }
  oTuttu(d) {
    const b = this.L[d?.i | 0],
      O = this.O;
    if (!b || (b.k || 0) & 2) return;
    b.k = (b.k || 0) | 2; // ikimiz aynı anda tuttuysak ikimize de sayılır
    const ilk = !b.al;
    b.al = 1;
    this.puan[O.es] += b.cm * (b.alt ? 2 : 1);
    this.n[O.es]++;
    this.enb[O.es] = Math.max(this.enb[O.es], b.cm);
    if (this.b === b) {
      this.b = null;
      this.hal = 'bos';
      this.goster(0);
      O.buyuk(`${O.A.ad} kaptı!`, 1.2, 'kc');
    }
    const q = O.A.gor?.a.position;
    if (q && ilk) this.ucur(b, q);
    sfx('sicra');
  }
  kare(dt, t) {
    const O = this.O,
      p = F.p,
      W = F.W,
      H = F.hero,
      q = O.A.gor?.a;
    F.ry = H.rotation.y = Math.PI + (this.hal === 'bos' ? 0 : Math.atan2(-(this.tk.b.x - p.x), -(this.tk.b.z - p.z)) * 0.6);
    H.anim.hold = 'olta';
    H.anim.gerili = damp(H.anim.gerili || 0, this.hal === 'cek' ? 0.5 + this.ge * 0.4 : this.evre === 'dev' ? 0.7 : 0.1, 6, dt);
    if (q && !this.tk2) this.tk2 = new Takim({ W, hero: q }, 1);
    /* nişan */ this.nis.visible = this.hal === 'bos' && t >= 0 && this.evre !== 'dev';
    if (this.hal === 'bos') {
      this.hx = cl(this.hx + IN.x * 6 * dt, -9.5, 9.5);
      this.hz = cl(this.hz + IN.y * 6 * dt, -10.5, -2.8);
      this.nis.position.set(this.hx, 0.06, this.hz);
      this.nis.scale.setScalar(1 + Math.sin(G.t * 5) * 0.08);
      const u = this.tk.ucu();
      this.tk.b.set(u.x, u.y - 0.7, u.z);
      this.tk.ger = 0;
      this.tk.kal = 0.75;
    } else if (this.hal === 'ucus') {
      this.ut += dt / 0.5;
      const k = Math.min(1, this.ut);
      this.tk.b.lerpVectors(this.u0, V(this.hx, 0.04, this.hz), k);
      this.tk.b.y += Math.sin(k * Math.PI) * 1.4;
      if (k >= 1) {
        this.hal = 'bekle';
        this.bt = 0;
        sicrat(F, this.hx, this.hz, 0.6);
        sfx('mantar');
      }
    } else if (this.hal === 'bekle' || this.hal === 'vur') {
      const v = this.hal === 'vur';
      this.tk.b.set(this.hx, 0.03 + Math.sin(G.t * 2.2) * 0.03 - (v ? 0.16 : 0), this.hz);
      this.tk.ger = v ? 0.5 : 0.12;
      if (v) {
        this.vt += dt;
        if (this.vt > 1.15) {
          O.buyuk('Kaçtı!', 0.8, 'kc');
          this.topla();
        }
      }
      if (t > SURE) this.topla();
    } else if (this.hal === 'cek') {
      this.at -= dt;
      if (this.as > 0) {
        this.as -= dt;
        if (this.as <= 0) this.at = 0.9 + Math.random() * 1.2;
      } else if (this.at < 0) {
        this.as = 0.5 + Math.random() * 0.45 * this.b.z;
        sfx('makara');
      }
      const K = this.as > 0;
      this.ge = Math.max(0, this.ge - dt * 0.42);
      this.pr -= dt * (K ? 0.09 : 0.045);
      const k = 1 - this.pr * 0.8;
      this.tk.b.set(p.x + (this.hx - p.x) * k + Math.sin(G.t * (K ? 9 : 3)) * 0.3, -0.04, -1.9 + (this.hz + 1.9) * k);
      this.tk.ger = 0.3 + this.ge * 0.7;
      if (Math.random() < dt * (K ? 14 : 5))
        F.fx.emit({ kind: 'drop', p: V(this.tk.b.x, 0.05, this.tk.b.z), r: 0.25, sp: [0.6, 1.6], v: [0, 1.6, 0], c: '#ffffff', s: [0.06, 0.16], life: 0.5, g: 6 });
      this.gb.style.height = Math.min(1, this.ge) * 100 + '%';
      this.gi.className = 'oger' + (this.ge > 0.8 ? ' cok' : this.ge > 0.3 ? ' iyi' : ' az');
      this.pf.style.left = (1 - cl(this.pr, 0, 1)) * 100 + '%';
      const y = K ? 'Asılıyor, bekle!' : 'Dokun, dokun, çek!';
      if (this.ip.textContent !== y) {
        this.ip.textContent = y;
        this.pan.classList.toggle('as', K);
      }
      if (this.ge >= 1 || this.pr <= 0) {
        sfx('kop');
        O.buyuk(this.ge >= 1 ? 'Misina koptu!' : 'Kurtuldu!', 1, 'kc');
        this.topla();
      } else if (this.pr >= 1) this.yakala();
    }
    this.tk.update(dt);
    /* balıklar */ for (const b of this.L) {
      if (b.uc) {
        b.uc.t += dt * 1.9;
        const k = b.uc.t;
        if (k >= 1 || !b.a) {
          this.kaldir(b);
          b.uc = null;
          continue;
        }
        b.a.position.set(b.uc.x + (b.uc.px - b.uc.x) * k, Math.sin(k * Math.PI) * 2.2 + k * 0.9, b.uc.z + (b.uc.pz - b.uc.z) * k);
        b.a.rotation.z = k * 6;
        b.a.update(dt);
        continue;
      }
      const u = t - b.t,
        ic = u > 0 && b.v * u < GY * 2 && !b.al;
      if (!ic) {
        if (b.a) this.kaldir(b);
        continue;
      }
      if (!b.a) {
        b.a = new Actor(b.sp, { lo: true });
        b.a.scale.setScalar(b.s);
        if (b.alt) b.a.u.uHue.value = 1.35;
        this.K.add(b.a);
      }
      balikYer(b, t, O2);
      const a = b.a,
        ben = this.b === b,
        px = a.position.x,
        pz = a.position.z;
      let x = O2.x,
        z = O2.z;
      b.cx = damp(b.cx || 0, 0, 1.2, dt);
      b.cz = damp(b.cz || 0, 0, 1.2, dt);
      if (ben) {
        const m = this.tk.b;
        b.cx = m.x - x;
        b.cz = m.z - z;
      } else if (this.hal === 'bekle' && !this.b && !(b.kac > t - 3)) {
        /* mantarı gören balık yanaşır */ const d = hyp(x + b.cx - this.hx, z + b.cz - this.hz);
        if (d < 2.1) {
          b.cx = damp(b.cx, this.hx - x, 1.9, dt);
          b.cz = damp(b.cz, this.hz - z, 1.9, dt);
          this.bt += dt;
          if (d < 0.75 && this.bt > 0.5) {
            this.b = b;
            this.hal = 'vur';
            this.vt = 0;
            sfx('dalis');
            sicrat(F, this.hx, this.hz, 0.8);
            O.buyuk('Vurdu!', 0.7);
          }
        }
      }
      x += b.cx;
      z += b.cz;
      a.position.set(x, suY(W, a, b.alt ? 0.5 : 0.62) + (ben && this.hal === 'cek' ? Math.abs(Math.sin(G.t * 8)) * 0.18 : 0), z);
      if (hyp(x - px, z - pz) > 0.002) a.rotation.y = Math.atan2(x - px, z - pz);
      a.anim.speed = 1;
      a.update(dt);
      if (b.alt && Math.random() < dt * 4) F.fx.emit({ kind: 'star', p: V(x, 0.2, z), r: 0.3, v: [0, 0.5, 0], sp: [0, 0.3], c: '#ffe27a', s: [0.1, 0.2], life: 0.7 });
    }
    /* arkadaşın oltası */ if (this.tk2 && q) {
      const d = this.od;
      if (d && d[0]) this.tk2.b.set(damp(this.tk2.b.x, d[1], 9, dt), d[0] === 1 ? 0.03 : -0.04, damp(this.tk2.b.z, d[2], 9, dt));
      else {
        const u = this.tk2.ucu();
        this.tk2.b.set(u.x, u.y - 0.7, u.z);
      }
      this.tk2.ger = d?.[0] === 2 ? 0.8 : 0.1;
      this.tk2.update(dt);
    }
    O.durum = [this.hal === 'bos' || this.hal === 'ucus' ? 0 : this.hal === 'cek' ? 2 : 1, +this.tk.b.x.toFixed(1), +this.tk.b.z.toFixed(1)];
    this.dg.t = this.evre === 'dev' ? 'Çek!' : { bos: 'At', ucus: 'At', bekle: 'Topla', vur: 'Yakala!', cek: 'Çek' }[this.hal];
    if (!this.evre && t > SURE && this.hal === 'bos') this.devBasla(t);
    if (this.evre === 'dev') this.devKare(dt, t);
    if (F.fr % 8 === 0 && !this.bit)
      O.ustYaz(
        this.puan[O.ben],
        this.evre === 'dev' ? '' : Math.max(0, Math.ceil(SURE - Math.max(0, t))),
        this.puan[O.es],
        this.evre === 'dev' ? 'Dev balık!' : `${this.n[O.ben]} balık`,
      );
  }
  kaldir(b) {
    if (!b.a) return;
    this.K.remove(b.a);
    b.a.dispose();
    b.a = null;
  }
  // ---------- dev balık: ortak saatin vuruşlarında birlikte ----------
  devBasla() {
    this.evre = 'dev';
    this.D0 = SURE + 4.5; // iki tarafta aynı
    this.vur = [{}, {}];
    this.mes = 0.35;
    this.sn = -1;
    this.goster(0);
    this.O.buyuk('Dev balık! Birlikte çekin!', 2.2, 'kz');
    sfxYa('unlem', 'unlem');
    this.dev = new Actor('umbalina');
    this.dev.scale.setScalar(1.7);
    this.K.add(this.dev);
    this.dp = h(
      'div',
      'olp',
      h('div', 'olk', (this.dk = h('i')), (this.dk2 = h('i', 'e'))),
      h('div', 'olb', (this.db = h('i'))),
      (this.dy = h('small', '', 'Halka kapanınca “Çek!”')),
    );
    this.O.el.append(this.dp);
  }
  vno(t) {
    return Math.round((t - this.D0) / VUR);
  }
  devBas() {
    const t = this.O.t,
      n = this.vno(t),
      f = Math.abs(t - this.D0 - n * VUR);
    if (n < 0 || n * VUR > DEV || this.vur[this.O.ben][n] != null) return;
    const v = f < 0.13 ? 2 : f < 0.27 ? 1 : 0;
    this.vurus(this.O.ben, [n, v]);
    this.O.yolla('cek', [n, v]);
    sfx(v === 2 ? 'dol' : v ? 'tik' : 'hayir', { r: v === 2 ? 1.2 : 1 });
    this.dk.className = 'v' + v;
    F.hero.anim.play('attack');
  }
  vurus(kim, d) {
    if (!Array.isArray(d) || !this.vur) return;
    const n = sayi(d[0], 0, 99, -1) | 0,
      v = sayi(d[1], 0, 2, 0) | 0;
    if (n < 0 || this.vur[kim][n] != null) return;
    this.vur[kim][n] = v;
    if (kim === this.O.es) this.dk2.className = 'e v' + v;
    /* ikimiz de vurduysak ortak çekiş */ const a = this.vur[0][n],
      b = this.vur[1][n];
    if (a && b) {
      this.mes = Math.min(1, this.mes + 0.045 + (a + b) * 0.014);
      this.parla = 1;
      if (this.mes > 0.995) this.tamam = 1;
      sicrat(F, this.dev.position.x, this.dev.position.z, 1.6);
    } else if (a != null && b != null && (a || b)) this.mes = Math.min(1, this.mes + 0.012);
  }
  devKare(dt, t) {
    const n = this.vno(t),
      u = t - this.D0,
      f = (((u % VUR) + VUR) % VUR) / VUR;
    if (u > 0 && !this.bit) this.mes = Math.max(0, this.mes - dt * 0.012);
    if (n !== this.sn) {
      this.sn = n;
      if (n >= 0) sfx('tik', { r: 0.8, g: 0.6 });
      setTimeout(() => this.dk && !this.bit && ((this.dk.className = ''), (this.dk2.className = 'e')), 380);
    }
    /* halka vuruşta kapanır */ this.dk.parentNode.style.setProperty('--h', (1 + (1 - f) * 1.1).toFixed(3));
    this.db.style.width = this.mes * 100 + '%';
    this.parla = damp(this.parla || 0, 0, 4, dt);
    const a = this.dev,
      z = -11 + this.mes * 7;
    a.position.set(
      damp(a.position.x, Math.sin(t * 0.7) * 2 * (1 - this.mes), 3, dt),
      suY(F.W, a, 0.55) + this.parla * 0.5 + Math.sin(t * 2) * 0.08,
      damp(a.position.z || -11, z, 3, dt),
    );
    a.rotation.y = Math.sin(t * 0.9) * 0.5;
    a.anim.speed = 1;
    a.update(dt);
    this.tk.b.set(a.position.x - 0.2, 0, a.position.z + 0.9);
    this.tk.ger = 0.9;
    if (this.O.ben === 0 && !this.bit && u > 0 && (this.tamam || u > DEV)) {
      const d = { ok: this.tamam ? 1 : 0, p: this.puan };
      this.O.yolla('dev', d);
      this.devSon(d);
    }
  }
  devSon(d) {
    if (this.bit || !d) return;
    this.bit = 1;
    this.ok = d.ok ? 1 : 0;
    if (Array.isArray(d.p)) this.puan = [sayi(d.p[0], 0, 9999, 0), sayi(d.p[1], 0, 9999, 0)];
    this.dp?.remove();
    this.O.buyuk(this.ok ? 'Umbalina sizi selamladı!' : 'Dalıp gitti... Bir dahaki sefere!', 2.4, this.ok ? 'kz' : '');
    if (this.ok && this.dev) {
      const q = this.dev.position;
      sicrat(F, q.x, q.z, 3);
      kivilcim(q.x, 1.4, q.z, ['#ffe27a', '#8ff0e0', '#ffffff'], 50, { sp: [2, 5] });
      F.hero.anim.play('zafer');
      this.O.A.gor?.a.anim.play('zafer');
    }
    sfxYa(this.ok ? 'gorev_bitti' : 'dalis', 'gorev');
    this.bitR?.();
  }
}
eklenti({ hiz: v => (G.ark?.et?.e.id === 'olta' ? 0 : v) });
etkinlik({
  id: 'olta',
  n: 'Olta Yarışması',
  ic: 'olta',
  renk: '#2f8fb8',
  ozet: 'Aynı iskelede kim daha çok tutar',
  uzun: 'Halkayı balığın önüne götür, “At”. Mantar dalınca “Yakala”, sonra dokuna dokuna çek; balık asılınca bekle. Parlak balıklar iki kat sayılır. Sonunda dev bir konuk gelir: onu ancak ikiniz aynı anda çekerseniz görürsünüz!',
  sure: '2,5 dk',
  yer: 'Söğütlü Göl',
  cagri: 'olta yarışmasına',
  basYazi: 'Rastgele!',
  yuru: 1,
  icice: 1,
  rk: v => v + ' cm',
  davet: () => 'seni olta yarışmasına çağırıyor.',
  async hazir(O) {
    const x = O.ben ? 1.6 : -1.6;
    await O.git('ik_olta', { x, z: -0.9, ry: Math.PI }, { yeni: 1 });
    yerles(x, -0.9, Math.PI);
    O.A.sabit = { x: -x, z: -0.9, ry: Math.PI, pose: null, hold: 'olta' };
    F.camFix = { p: V(0, 5.4, 5.6), l: V(0, 0.2, -4.4), k: 60 };
    O.s = new Yarisma(O);
    O.sil(() => {
      O.s = null;
      O.A.sabit = null;
      F.camFix = null;
    });
    O.ustKur({});
    O.eylem = () => (O.s && !O.s.bit ? O.s.dg : null);
    music('huzur');
  },
  anlik(O, d) {
    if (O.s && Array.isArray(d)) O.s.od = d.map(v => sayi(v, -20, 20, 0));
  },
  kare(O, dt, t) {
    O.s?.kare(dt, t);
  },
  async oyna(O) {
    const s = O.s;
    if (!s.bit) await new Promise(r => ((s.bitR = r), O.sil(r)));
    if (O.bitti || !s.bit) return null;
    await wait(2.6);
    const [a, b] = s.puan;
    return {
      kaz: a === b ? -1 : a > b ? 0 : 1,
      oz: [a, b, s.ok],
      deger: s.puan[O.ben] || undefined,
      skor: `${s.puan[O.ben]} - ${s.puan[O.es]} cm`,
      L: [
        ['Balık', s.n[O.ben], s.n[O.es]],
        ['En büyük', s.enb[O.ben] + ' cm', s.enb[O.es] + ' cm'],
        ['Dev balık', s.ok ? 'Birlikte!' : 'Kaçtı', null],
      ],
      pay: 90 + (s.ok ? 60 : 0),
      dost: s.ok ? 20 : 12,
    };
  },
});
