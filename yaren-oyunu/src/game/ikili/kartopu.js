// Kartopu: kendi yarında siper al, topla, at. Topun yolu ortak saatten hesaplanır; isabete vurulan taraf karar verir
import { G, damp, dampA, wait } from '../../core.js';
import { S } from '../state.js';
import { F } from '../field.js';
import { eklenti } from '../eklenti.js';
import { h, icon, tap } from '../../ui/dom.js';
import { music, sfx, sfxYa } from '../../audio.js';
import { rng } from '../../world/kit.js';
import * as P from '../../world/props.js';
import * as X from '../../world/props2.js';
import { cl, etkinlik, hyp, sayi, yerles } from './cekirdek.js';
import { Geo, glowSprite, kume, parca, yerHalka } from './arac.js';
import { DUZ, alan } from './alan.js';
const AX = 8.5,
  AZ = 9.5,
  G0 = 9.8,
  HEDEF = 5,
  SURE = 70;
/** siperler: kendi yarında [x, z] (öteki yarı aynalı) */
const SIPER = [
  [-5, 3.6],
  [0, 4.6],
  [5, 3.6],
  [-2.8, 7.4],
  [2.8, 7.4],
];
const YER = {
  kar: {
    n: 'Kar Meydanı',
    top: ['#ffffff', '#dfefff'],
    iz: '#ffffff',
    mus: 'y_doruk',
    kis: 1,
    amb: 'ruzgar',
    pal: { g1: '#f4f9ff', g2: '#e3eefb', g3: '#ffffff', path: '#c9d6ea', sand: '#d6e6f4', rock: '#8f9cc0', rock2: '#6f7ba6', cl0: 0.56, cl1: 0.78, gloss: 0.1 },
    light: { sun: [0.4, 0.75, 0.4], c: '#fff0e0', i: 2.1, sky: '#b9d0ff', gr: '#9fb0d8', hi: 1.6 },
    sky: { top: '#5f9fe0', mid: '#a9d4f4', low: '#f4f0f0', cloud: 0.5 },
    fog: { a: '#cfe0f4', b: '#fff0e8', near: 26, far: 90, y: 0, h: 0.08 },
  },
  isik: {
    n: 'Işık Gecesi',
    top: ['#ffe9a0', '#ffd15c'],
    iz: '#ffd15c',
    mus: 'gece',
    amb: 'gece_ses',
    parla: 1,
    pal: { g1: '#4f7f6a', g2: '#3f6f5f', g3: '#5f8f74', path: '#8f8a8c', sand: '#7f8f8a', rock: '#5f6a8a', rock2: '#4a5474', cl0: 0.6, cl1: 0.85 },
    light: { sun: [0.3, 0.8, 0.3], c: '#a9c0ff', i: 1.5, sky: '#5f74b8', gr: '#2f3f5a', hi: 1.3 },
    sky: { top: '#0d1636', mid: '#24356c', low: '#4a6498', cloud: 0.2, stars: 1, sun: 0 },
    fog: { a: '#24356c', b: '#4a6498', near: 24, far: 80, y: 0, h: 0.1 },
    ot: 0.7,
  },
  yaprak: {
    n: 'Güz Bahçesi',
    top: ['#e2904c', '#d9643a'],
    iz: '#e2904c',
    mus: 'y_orman',
    amb: 'kus',
    pal: { g1: '#c9a85a', g2: '#b8923f', g3: '#d9b86a', path: '#c89a66', sand: '#c8a878', rock: '#a08a7a', rock2: '#7f6a5f', cl0: 0.6, cl1: 0.85 },
    light: { sun: [0.55, 0.6, 0.35], c: '#ffe0b0', i: 2.4, sky: '#e8d0b0', gr: '#8f6a4a', hi: 1.4 },
    sky: { top: '#6fa8d8', mid: '#c8dce8', low: '#ffe8c0', cloud: 0.5 },
    fog: { a: '#e8d8c0', b: '#fff0d0', near: 26, far: 90, y: 0, h: 0.08 },
    cicek: ['#e2574c', '#ffb84a', '#ffffff'],
    ot: 0.8,
  },
};
for (const k in YER) {
  const Y = YER[k];
  alan('ik_top_' + k, {
    ...Y,
    yari: [AX, AZ],
    kur(W) {
      const r = rng(k.length * 7 + 3);
      for (let i = 0; i < 34; i++) {
        const a = (i / 34) * 6.283,
          x = Math.sin(a) * (AX + 4 + r() * 6),
          z = Math.cos(a) * (AZ + 4 + r() * 6);
        if (Math.abs(z) > AZ && Math.abs(x) < 4) continue; // kameranın arkası açık kalsın
        const t =
          k === 'kar'
            ? P.trees.cam(i % 3, 1)
            : k === 'yaprak'
              ? P.trees.yaprakli(i % 3, ['#e2904c', '#d9643a', '#e8b84a'][i % 3], '#a8543a')
              : i % 2
                ? P.trees.servi(i % 3)
                : P.trees.yaprakli(i % 3, '#4f9f7a', '#2f6f5f');
        W.put(t, x, z, { s: 0.9 + r() * 0.5, ry: r() * 6 });
      }
      for (const s of [-1, 1]) {
        W.put(X.flama(8), s * (AX + 0.9), 0, { ry: Math.PI / 2 });
        for (const z of [-6, 6]) W.put(P.lampPost(1), s * (AX + 1.2), z, {});
      }
      /* orta çizgi */ const g = new Geo();
      for (let i = -8; i <= 8; i++)
        g.blob(i * 1.06, DUZ + 0.05, 0, [0.62, 0.2, 0.42], k === 'kar' ? '#a9d8f4' : k === 'isik' ? '#ffd98a' : '#a8683a', {
          seg: 9,
          am: 0.1,
          seed: i,
          em: k === 'isik' ? 0.5 : 0,
        });
      W.scene.add(parca(g));
      W.boxes.push({ x: 0, z: 0, w: AX + 1, d: 0.7, c: 1, s: 0 });
    },
  });
}
const siperGeo = k => {
  const g = new Geo();
  if (k === 'kar')
    for (let i = 0; i < 9; i++) g.box(-0.86 + (i % 4) * 0.58 + (i > 3 ? 0.14 : 0), i < 4 ? 0 : i < 7 ? 0.36 : 0.7, 0, 0.55, 0.36, 0.55, i % 2 ? '#eaf4ff' : '#d3e6fa');
  else if (k === 'isik') {
    g.box(0, 0, 0, 2.3, 0.9, 0.5, '#6f7ba0');
    g.box(0, 0.9, 0, 2.45, 0.12, 0.62, '#9fb0d8');
    for (const s of [-0.7, 0, 0.7]) g.blob(s, 0.5, 0.26, 0.12, '#ffd98a', { em: 0.8, seg: 7 });
  } else {
    g.lathe(
      [
        [0.5, 0],
        [0.5, 1.2],
        [0.001, 1.2],
      ],
      14,
      '#d9b060',
      { x: -1.2, y: 0 },
    );
    g.box(0, 0, 0, 2.3, 0.86, 0.62, '#d9b45f');
    for (const s of [-0.6, 0, 0.6]) g.box(s, -0.01, 0, 0.06, 0.88, 0.65, '#a8683a');
  }
  return g;
};
/** topun t anındaki yeri */
const topYer = (b, t, o) => {
  const u = t - b.T;
  o.x = b.p[0] + b.v[0] * u;
  o.y = b.p[1] + b.v[1] * u - 0.5 * G0 * u * u;
  o.z = b.p[2] + b.v[2] * u;
  return o;
};
const Q = { x: 0, y: 0, z: 0 };
class Savas {
  constructor(O) {
    this.O = O;
    this.k = O.a.y;
    this.Y = YER[this.k];
    this.K = kume(O);
    this.yn = O.ben ? -1 : 1; // benim yarım: +z çağıranın
    this.top = [];
    this.no = 0;
    this.can = [0, 0]; // yediğim isabetler
    this.set = [0, 0];
    this.sn = 1;
    this.T0 = 0;
    this.cep = 4;
    this.cepT = 0;
    this.atT = 0;
    this.saglam = 0;
    this.isabet = [0, 0];
    this.siper = [];
    for (const y of [1, -1])
      SIPER.forEach(([x, z], i) => {
        const m = parca(siperGeo(this.k));
        m.position.set(x * y, DUZ, z * y);
        this.K.add(m);
        const s = { m, x: x * y, z: z * y, y, i, can: 4, b: { x: x * y, z: z * y, w: 1.15, d: 0.32, c: 1, s: 0 } };
        F.W.boxes.push(s.b);
        this.siper.push(s);
      });
    this.geo = new Geo();
    this.geo.blob(0, 0, 0, 0.21, this.Y.top[0], { seg: 9, am: 0.1, em: this.Y.parla ? 0.9 : 0.1 });
    O.karsila('at', b => this.gelen(b));
    O.karsila('is', d => this.sonuc(d));
    O.karsila('set', d => O.ben === 1 && this.yeniSet(d));
    this.dugme();
  }
  dugme() {
    this.kb = tap(h('button', 'kbt as', icon('yukari'), h('span', '', 'Aşırt')), () => this.at(1));
    this.kd = h('button', 'kbt eg', icon('asagi'), h('span', '', 'Eğil'));
    this.kd.addEventListener('pointerdown', e => {
      e.preventDefault();
      e.stopPropagation();
      this.egil = !this.egil;
      this.kd.classList.toggle('on', this.egil);
    });
    this.ce = h(
      'div',
      'kbc',
      [0, 1, 2, 3].map(() => h('i')),
    );
    this.O.el.append(this.kb, this.kd, this.ce);
    this.dg = { t: 'At', ic: 'el', et: () => this.at(0) };
    this.tus = e => {
      if (e.repeat) return;
      if (e.key === 'q' || e.key === 'Q') this.at(1);
      if (e.key === 'c' || e.key === 'C' || e.key === 'Shift') {
        this.egil = !this.egil;
        this.kd.classList.toggle('on', this.egil);
      }
    };
    addEventListener('keydown', this.tus);
    this.O.sil(() => removeEventListener('keydown', this.tus));
  }
  oynar() {
    const t = this.O.t;
    return t >= this.T0 && !this.bit && !this.ara && !this.O.dur;
  }
  at(as) {
    const O = this.O,
      t = O.t,
      e = O.A.gor?.a.position;
    if (!this.oynar() || !e || G.t < this.atT || G.t < this.sars) return;
    if (this.cep < 1) return sfx('hayir');
    this.cep--;
    this.atT = G.t + 0.62;
    if (this.egil) {
      this.egil = false;
      this.kd.classList.remove('on');
    }
    F.ry = Math.atan2(e.x - F.p.x, e.z - F.p.z);
    F.hero.anim.play('kartopu');
    /* elden çıkış 0.34 sn sonra; hedefin gidişine göre biraz önüne */ const p = F.p,
      T = t + 0.34,
      vx = this.evx || 0,
      d = hyp(e.x - p.x, e.z - p.z),
      u = as ? 1.55 : cl(d / 15.5, 0.35, 1.3),
      hx = cl(e.x + vx * u * 0.6, -AX, AX),
      hz = e.z,
      ey = O.esEgik ? 0.42 : 0.85,
      s = Math.sin(F.ry),
      c = Math.cos(F.ry),
      a = [p.x + s * 0.3 + c * 0.25, DUZ + 1.25, p.z + c * 0.3 - s * 0.25],
      y1 = DUZ + (as ? 0.1 : ey),
      b = {
        n: O.ben * 1000 + (this.no = (this.no + 1) % 900),
        T: +T.toFixed(3),
        as,
        p: a.map(v => +v.toFixed(2)),
        v: [(hx - a[0]) / u, (y1 - a[1] + 0.5 * G0 * u * u) / u, (hz - a[2]) / u].map(v => +v.toFixed(3)),
        s: this.sn,
      };
    O.yolla('at', b);
    this.ekle(b, O.ben);
    sfx('at');
  }
  gelen(b) {
    if (!b || !Array.isArray(b.p) || !Array.isArray(b.v) || b.p.length !== 3 || b.v.length !== 3 || ![...b.p, ...b.v, b.T, b.n].every(Number.isFinite)) return;
    if (this.top.length > 14 || Math.abs(b.v[2]) > 30 || Math.abs(b.v[0]) > 30 || Math.abs(b.v[1]) > 14 || b.s !== this.sn) return;
    this.O.A.gor?.a.anim.play('kartopu');
    this.ekle({ n: b.n, T: Math.max(b.T, this.O.t - 0.5), as: b.as ? 1 : 0, p: b.p, v: b.v, s: b.s }, this.O.es);
  }
  ekle(b, kim) {
    b.kim = kim;
    b.m = parca(this.geo);
    b.m.visible = false;
    if (this.Y.parla) b.m.add(glowSprite('#ffd98a', 1.5));
    this.K.add(b.m);
    if (b.as) {
      /* aşırtmanın düşeceği yer */ const u = (b.v[1] + Math.sqrt(b.v[1] ** 2 + 2 * G0 * (b.p[1] - DUZ))) / G0;
      b.h = yerHalka(0.75, 0.95, kim === this.O.ben ? '#8fe8d0' : '#ff7a5c', 0.8, 0);
      b.h.position.set(b.p[0] + b.v[0] * u, DUZ + 0.05, b.p[2] + b.v[2] * u);
      this.K.add(b.h);
    }
    this.top.push(b);
  }
  sok(b, patla) {
    const i = this.top.indexOf(b);
    if (i >= 0) this.top.splice(i, 1);
    this.K.remove(b.m);
    b.m.geometry.dispose();
    if (b.h) this.K.remove(b.h);
    if (patla) {
      const q = b.m.position;
      F.fx?.emit({
        kind: this.Y.parla ? 'star' : 'smoke',
        n: 16,
        p: { x: q.x, y: q.y, z: q.z },
        r: 0.15,
        sp: [0.8, 2.6],
        v: [0, 1.4, 0],
        g: 5,
        c: this.Y.top,
        s: 0.14,
        s1: 0.4,
        life: 0.6,
        a: 0.9,
        add: !!this.Y.parla,
      });
    }
  }
  /** vurulan tarafın kararı: { n, k: 'v' oyuncu | 's' siper, i, c: toplam } */
  sonuc(d) {
    if (!d || !Number.isFinite(d.n)) return;
    const b = this.top.find(x => x.n === d.n),
      O = this.O;
    if (d.k === 'v') {
      if (d.s !== this.sn) return;
      this.can[O.es] = cl(d.c | 0, 0, HEDEF);
      this.isabet[O.ben]++;
      const a = O.A.gor?.a;
      a?.anim.play('hurt');
      if (b && a) b.m.position.set(a.position.x, a.position.y + 0.9, a.position.z);
      sfx('guclu');
      O.buyuk('İsabet!', 0.8, 'kz');
    } else if (d.k === 's') this.siperVur(this.siper.find(s => s.i === d.i && s.y !== this.yn));
    if (b) this.sok(b, 1);
    this.bak();
  }
  siperVur(s) {
    if (!s || s.can <= 0) return;
    s.can--;
    sfx('vurus');
    if (s.can <= 0) {
      const i = F.W.boxes.indexOf(s.b);
      if (i >= 0) F.W.boxes.splice(i, 1);
    }
  }
  /** set bitti mi (yalnız çağıran karar verir) */
  bak() {
    const O = this.O;
    if (O.ben !== 0 || this.ara || this.bit) return;
    const [a, b] = this.can,
      sure = O.t - this.T0 >= SURE;
    if (a < HEDEF && b < HEDEF && !sure) return;
    const k = a === b ? -1 : a < b ? 0 : 1,
      d = { k, c: [a, b], T: +(O.t + 4).toFixed(2), n: this.sn };
    O.yolla('set', d);
    this.yeniSet(d);
  }
  async yeniSet(d) {
    const O = this.O;
    if (!d || this.ara || d.n !== this.sn) return;
    this.ara = 1;
    const k = sayi(d.k, -1, 1, -1);
    this.can = [cl(d.c?.[0] | 0, 0, HEDEF), cl(d.c?.[1] | 0, 0, HEDEF)];
    if (k !== 1) this.set[0]++;
    if (k !== 0) this.set[1]++;
    for (const b of [...this.top]) this.sok(b);
    const w = k < 0 ? 'Berabere!' : k === O.ben ? 'Set senin!' : `Set ${O.A.ad} için`;
    O.buyuk(w, 1.6, k === O.ben ? 'kz' : k < 0 ? '' : 'kc');
    F.hero.anim.play(k === O.ben ? 'zafer' : 'nod');
    sfxYa(k === O.ben ? 'gorev' : 'selam', 'gorev');
    const [x, y] = this.set;
    if ((Math.max(x, y) >= 2 && x !== y) || this.sn >= 5) {
      this.bit = 1;
      O.yur = 0;
      this.bitR?.();
      return;
    }
    await wait(1.8);
    if (O.bitti || !O.s) return;
    this.sn++;
    this.can = [0, 0];
    this.T0 = Math.max(sayi(d.T, 0, 9999, O.t + 2), O.t + 0.5);
    for (const s of this.siper) {
      if (s.can <= 0) F.W.boxes.push(s.b);
      s.can = 4;
    }
    this.cep = 4;
    this.yerim();
    O.buyuk(`${this.sn}. set`, 1.2);
    this.ara = 0;
  }
  yerim() {
    yerles(0, this.yn * 6, this.yn > 0 ? Math.PI : 0);
    F.cam.pitch = 0.36;
  }
  kare(dt, t) {
    const O = this.O,
      p = F.p,
      e = O.A.gor?.a.position,
      H = F.hero;
    if (O.t < this.T0 || this.ara) O.yur = O.ilk && !this.bit && !this.ara && O.t > this.T0 - 2 ? 1 : 0;
    else O.yur = this.bit ? 0 : 1;
    if (e) {
      if (this.ex != null && dt > 0) this.evx = damp(this.evx || 0, cl((e.x - this.ex) / dt, -6, 6), 5, dt);
      this.ex = e.x;
    }
    /* kamera hep rakibe bakar */ if (e && !this.bit) F.cam.yaw = dampA(F.cam.yaw, Math.atan2((e.x - p.x) * 0.55, e.z - p.z) + Math.PI, 6, dt);
    H.anim.pose = this.egil ? 'saklan' : null;
    O.durum = [this.egil ? 1 : 0, Math.floor(this.cep)];
    /* top toplama: eğikken daha hızlı */ if (this.cep < 4) this.cep = Math.min(4, this.cep + dt * (this.egil && F.spd < 1 ? 1.7 : 0.75));
    if (this.cs !== Math.floor(this.cep)) {
      this.cs = Math.floor(this.cep);
      [...this.ce.children].forEach((c, i) => c.classList.toggle('v', i < this.cs));
    }
    for (const s of this.siper) {
      const y = [0, 0.4, 0.62, 0.82, 1][Math.max(0, s.can)];
      s.m.scale.y = damp(s.m.scale.y, y || 0.05, 10, dt);
      s.m.visible = s.can > 0;
    }
    for (let i = this.top.length - 1; i >= 0; i--) {
      const b = this.top[i];
      if (!b || t < b.T) continue; // set bitince dizi boşalır
      topYer(b, t, Q);
      b.m.visible = true;
      b.m.position.set(Q.x, Q.y, Q.z);
      b.m.rotation.x += dt * 9;
      if (b.kim !== O.ben && !b.gecti && !this.ara) {
        /* bana gelen: siper mi, ben mi */ const s = this.siper.find(
          s => s.y === this.yn && s.can > 0 && Math.abs(Q.x - s.x) < 1.3 && Math.abs(Q.z - s.z) < 0.5 && Q.y < DUZ + s.m.scale.y * 1.02,
        );
        if (s && !b.as) {
          b.gecti = 1;
          O.yolla('is', { n: b.n, k: 's', i: s.i });
          this.siperVur(s);
          this.sok(b, 1);
          continue;
        }
        const u = hyp(Q.x - p.x, Q.z - p.z),
          by = this.egil ? 0.85 : 1.4,
          v = b.as ? Q.y < DUZ + 1.2 && u < 0.95 : u < 0.62 && Q.y > DUZ && Q.y < DUZ + by;
        if (v && G.t > this.saglam) {
          b.gecti = 1;
          this.saglam = G.t + 1.1;
          this.sars = G.t + 0.5;
          this.can[O.ben] = Math.min(HEDEF, this.can[O.ben] + 1);
          O.yolla('is', { n: b.n, k: 'v', c: this.can[O.ben], s: this.sn });
          this.isabet[O.es]++;
          H.anim.play('hurt');
          sfx('guclu');
          G.shake = 0.25;
          this.leke();
          this.sok(b, 1);
          this.bak();
          continue;
        }
      }
      if (Q.y < DUZ - 0.1 || t - b.T > 4) this.sok(b, 1);
    }
    H.traverse && (H.visible = G.t > this.saglam || Math.sin(G.t * 28) > -0.4);
    if (F.fr % 8 === 0) {
      this.bak();
      const [a, b] = this.can;
      const k = Math.max(0, Math.ceil(SURE - (t - this.T0)));
      O.ustYaz(O.ben ? a : b, this.ara ? '' : String(Math.min(SURE, k)), O.ben ? b : a, `${this.sn}. set · ${this.set[O.ben]}-${this.set[O.es]}`);
    }
  }
  /** ekrana yapışan kar */
  leke() {
    const e = h(
      'div',
      'kts',
      [0, 1, 2, 3, 4].map(() => {
        const i = h('i');
        i.style.cssText = `left:${10 + Math.random() * 75}%;top:${5 + Math.random() * 70}%;width:${7 + Math.random() * 11}rem;height:${6 + Math.random() * 9}rem;background:${this.Y.iz}`;
        return i;
      }),
    );
    this.O.el.append(e);
    setTimeout(() => e.remove(), 1500);
  }
}
eklenti({
  hiz(v) {
    const s = G.ark?.et?.e.id === 'kartopu' && G.ark.et.s;
    if (!s) return v;
    return v * (s.egil ? 0.34 : G.t < s.sars ? 0.3 : 0.92);
  },
});
etkinlik({
  id: 'kartopu',
  n: 'Kartopu',
  ic: 'buz',
  renk: '#4f9fd8',
  ozet: 'Siper al, nişan al, isabet ettir',
  uzun: '“At” düz gider, siperlere takılır. “Aşırt” siperin arkasına düşer ama yeri bellidir, kaçılır. Eğilince hem korunur hem çabuk top toplarsın. Beş isabet bir set, iki set oyunu alır.',
  sure: '3 dk',
  yer: '3 meydan',
  cagri: 'kartopuna',
  basYazi: 'Başla!',
  yuru: 1,
  rk: v => v + ' isabet',
  secenek: () => [{ k: 'y', n: 'Meydan', L: Object.entries(YER).map(([k, y]) => [k, y.n]) }],
  temiz: a => (Object.prototype.hasOwnProperty.call(YER, a.y) ? { y: a.y } : null),
  davet: a =>
    `seni ${YER[a.y].n}’nda kartopuna çağırıyor.`
      .replace('Işık Gecesi’nda kartopuna', 'Işık Gecesi’nde ışık topu oynamaya')
      .replace('Güz Bahçesi’nda kartopuna', 'Güz Bahçesi’nde yaprak topu oynamaya'),
  async hazir(O) {
    const y = O.ben ? -1 : 1;
    await O.git('ik_top_' + O.a.y, { x: 0, z: y * 6, ry: y > 0 ? Math.PI : 0 }, { yeni: 1 });
    O.s = new Savas(O);
    O.sil(() => {
      O.s = null;
      if (F.hero) F.hero.visible = true;
    });
    O.s.yerim();
    O.ustKur({});
    O.eylem = () => (O.s && !O.s.bit ? O.s.dg : null);
    music(YER[O.a.y].mus);
  },
  anlik(O, d) {
    if (Array.isArray(d)) O.esEgik = !!d[0];
  },
  kare(O, dt, t) {
    O.s?.kare(dt, t);
  },
  async oyna(O) {
    const s = O.s;
    if (!s.bit) await new Promise(r => ((s.bitR = r), O.sil(r)));
    if (O.bitti || !s.bit) return null;
    await wait(1.8);
    const [a, b] = s.set;
    return {
      kaz: a === b ? -1 : a > b ? 0 : 1,
      oz: [a, b, s.can[0], s.can[1]],
      deger: s.isabet[O.ben],
      skor: `${s.set[O.ben]} - ${s.set[O.es]}`,
      L: [['İsabet', s.isabet[O.ben], s.isabet[O.es]]],
      pay: 90 + (a !== b && (a > b ? 0 : 1) === O.ben ? 50 : 0),
      dost: 14,
    };
  },
});
globalThis.__ik = Object.assign(globalThis.__ik || {}, { KAR: YER, hero: () => S.hero });
