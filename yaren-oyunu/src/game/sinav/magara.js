// Dördüncü fener · Kristal Ezgisi: mağaranın söylediği ezgiyi dinle, kristalleri aynı sırayla koşarak çal.
// Yankı yalnızca soluk bir pırıltıdır; ezgiden değildir
import { crystal } from '../../world/props.js';
import { sinavEkle } from './cekirdek.js';
import { V } from './arac.js';
import { alanBul, yakinYer } from './yol.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot,
  RENK = [
    ['#6fe8ff', '#2a7fd0'],
    ['#ff8fd0', '#b03f9a'],
    ['#b98cff', '#6a3fd0'],
    ['#9dffcf', '#2f9f8f'],
    ['#ffe08a', '#d09a2a'],
  ];
const UZUN = [
  [3, 4],
  [4, 5],
  [5, 6],
];
sinavEkle('f_magara', {
  z: 'magara',
  ad: 'Kristal Ezgisi',
  ic: 'nota',
  ara: 3,
  sure: 125,
  hata: 1,
  canAd: 'Işık',
  soz: [
    'Bu mağara yüzlerce yıldır aynı ezgiyi mırıldanır. Fener, onu baştan sona çalabilene yanar.',
    'Yankılara aldanma. Yankı, sesin gölgesidir; parlamaz, yalnızca titrer.',
  ],
  nasil: [
    ['nota', 'Ezgiyi dinle: hangi kristal parlayıp halka saçarsa aklında tut.'],
    ['hiz', 'Kristallere aynı sırayla koş ve ÇAL. Uzaktayken YENİDEN DİNLE diyebilirsin.'],
    ['golge', 'Soluk titreyen kristal yankıdır, ezgiye katılmaz.'],
  ],
  yar: { el: ['isik', 'simsek'], iyi: 'ezgi daha yavaş söylenir' },
  sonuk: 'Ezgi karanlıkta kayboldu...',
  basari: 'Mağara seninle şarkı söyledi!',
  kur(E) {
    const d = E.d,
      W = E.W,
      [ox, oz] = (d.o = alanBul(W, -21, -4, 6.5, 14));
    d.K = RENK.map((c, i) => {
      const a = (i / 5) * 2 * PI + 0.3,
        [x, z] = yakinYer(W, ox + S(a) * 5.8, oz + C(a) * 5.8, 0.9, 3),
        k = { i, x, z, c: c[0], t: 0, y: W.height(x, z) };
      E.engel(x, z, 0.6);
      if (!E.hizli) {
        k.m = E.esya(crystal(c[0], c[1], i, 0.55), x, z, { s: 1.7 });
        k.g = E.parilti(c[0], 2, x, k.y + 1.3, z);
        k.h = E.halka(1.5, c[0], { a: 0.35 });
        k.h.koy(x, z);
      }
      return k;
    });
    E.vmax = 5.3;
  },
  basla(E, n) {
    const d = E.d;
    d.tur = 0;
    E.yer(d.o[0], d.o[1], PI);
    E.meydan(d.o, { d: 17.5, pitch: 0.98 });
    if (E.d.K[0].m) for (const k of d.K) k.t = 0;
    this.yeni(E);
    E.yaz(['Önce dinle, sonra aynı sırayla çal.', 'Dikkat, artık yankı da var: soluk titreyene aldanma!', 'Son ezgi en uzunu. Nefeslen ve dinle.'][n], 4.5);
  },
  yeni(E) {
    const d = E.d,
      L = Math.max(3, UZUN[E.nokta][d.tur] + (E.z < 0.75 ? -1 : 0) + (E.z > 1.1 && d.tur ? 1 : 0)),
      r = E.rnd;
    d.ez = [];
    while (d.ez.length < L) {
      const q = (r() * 5) | 0;
      if (q !== d.ez[d.ez.length - 1]) d.ez.push(q);
    }
    this.dinlet(E);
  },
  dinlet(E) {
    const d = E.d,
      r = E.rnd;
    // çalınacak olaylar: gerçek notalar ve aralara karışan yankılar
    d.ol = [];
    d.ez.forEach((q, i) => {
      if (E.nokta && r() < [0, 0.45, 0.6][E.nokta] * E.m(0.5, 1, 1.2)) d.ol.push({ y: 1, q: (q + 1 + ((r() * 4) | 0)) % 5 });
      d.ol.push({ q });
    });
    d.f = 'dinle';
    d.t = 0.6;
    d.oi = 0;
    d.si = 0;
    E.tus(null);
  },
  cal(E, q, yanki) {
    const k = E.d.K[q];
    k.t = yanki ? 0.35 : 1;
    k.ya = yanki;
    E.ses('nota' + Math.min(3, q), { r: (q === 4 ? 1.26 : 1) * (yanki ? 0.5 : 1), g: yanki ? 0.3 : 1 });
    if (!yanki) {
      E.sok(V(k.x, k.y + 0.2, k.z), k.c, 3.4, 0.7);
      E.fx({ kind: 'star', n: 12, p: V(k.x, k.y + 1.6, k.z), r: 0.4, sp: [0.8, 2.2], c: [k.c, '#ffffff'], s: [0.2, 0.5], life: 0.8 });
    }
  },
  kare(E, dt) {
    const d = E.d,
      p = E.p,
      hizi = E.m(0.8, 0.6, 0.52) * (E.yk ? 1.2 : 1);
    for (const k of d.K) k.t = Math.max(0, k.t - dt * 1.7);
    if (d.f === 'dinle') {
      E.sayac = 'Dinle';
      d.t -= dt;
      if (d.t <= 0) {
        const o = d.ol[d.oi++];
        if (!o) {
          d.f = 'cal';
          d.t = 0;
          E.soyle('Şimdi sen!', 'i');
          return;
        }
        this.cal(E, o.q, o.y);
        d.t = o.y ? hizi * 0.75 : hizi;
      }
      return;
    }
    E.sayac = `${d.si} / ${d.ez.length}`;
    E.can -= dt / E.m(60, 21, 18);
    if (E.can <= 0) {
      E.can = 0;
      return E.yenil('Işığın söndü, ezgi yarım kaldı. Emin olamazsan YENİDEN DİNLE.');
    }
    let y = null,
      u = 2.1;
    for (const k of d.K) {
      const q = hyp(k.x - p.x, k.z - p.z);
      if (q < u) {
        u = q;
        y = k;
      }
    }
    d.yak = y;
    E.tus(y ? 'Çal' : 'Dinle', y ? 'nota' : 'geri');
    if (!E.basildi) return;
    if (!y) {
      E.can -= E.m(0, 0.12, 0.16);
      this.dinlet(E);
      E.soyle('Yeniden dinle', 'u');
      return;
    }
    if (y.i === d.ez[d.si]) {
      this.cal(E, y.i);
      d.si++;
      E.iyi(0.05);
      if (d.si < d.ez.length) return;
      d.tur++;
      E.iyi(0.35);
      E.ses('hazine', { g: 0.7 });
      E.sayac = '';
      if (d.tur < 2) {
        E.soyle('Güzel! Bir tane daha', 'i');
        this.yeni(E);
        d.t = 1.3;
      } else if (E.nokta >= 2) E.basar();
      else {
        E.araNokta();
        this.basla(E, E.nokta);
        d.t = 1.6;
      }
    } else {
      y.t = 0.4;
      E.yanlisYap();
      E.soyle('Ezgi bozuldu', 'k');
      E.hasar(E.m(0.12, 0.3, 0.36), 'Ezgi üst üste bozuldu, ışığın söndü. Yankılara aldanma, sırayı içinden söyle.');
      if (E.on) {
        this.dinlet(E);
        d.t = 1.1;
      }
    }
  },
  hep(E) {
    if (E.hizli) return;
    const d = E.d;
    for (const k of d.K) {
      const q = k.t;
      k.g.scale.setScalar(1.3 + q * (k.ya ? 2 : 5));
      k.g.material.opacity = k.ya ? 0.25 + q * 0.5 * (S(E.zaman * 40) > 0 ? 1 : 0.3) : 0.35 + q * 0.65;
      k.m.scale.setScalar(1.7 * (1 + (k.ya ? 0 : q * 0.18)));
      k.h.material.opacity = d.yak === k && d.f === 'cal' ? 0.95 : 0.3 + (k.ya ? 0 : q * 0.6);
    }
  },
});
