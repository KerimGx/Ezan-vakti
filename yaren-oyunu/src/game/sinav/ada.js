// İmbat Adası · Çanları Uyandır: bir tutam rüzgâr yelkenden yelkene uçar, değdiği çanı uyandırır.
// Oyuncu rüzgârın önünden koşup yelkenleri sıradaki çana çevirir; bütün çanlar tek zincirde çalınca burun uyanır
import { Geo } from '../../world/kit.js';
import { sinavEkle } from './cekirdek.js';
import { V } from './arac.js';
import { alanBul, yakinYer } from './yol.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot;
/** bölümlerin yelken yerleri (meydanın ortasına göre) */
const DUZEN = [
  [
    [-6.4, 0],
    [-1.4, -5.4],
    [5.4, -4.2],
    [5.8, 3],
    [-0.8, 4.6],
  ],
  [
    [-6.8, 3.4],
    [-6.2, -3.4],
    [0, -5.8],
    [6.4, -3.4],
    [6.8, 3.4],
    [0, 5.4],
  ],
  // altı yelken çevrede, biri ortada
  [...Array.from({ length: 6 }, (_, i) => [S((i / 6) * PI * 2) * 7.4, C((i / 6) * PI * 2) * 6]), [0, 0]],
  // yedi yelken çevrede, biri ortada
  [...Array.from({ length: 7 }, (_, i) => [S((i / 7) * PI * 2 + 0.45) * 8, C((i / 7) * PI * 2 + 0.45) * 6.4]), [0, 0]],
];
const BEZ = ['#ff8f7a', '#ffd15c', '#7fd0f0', '#9fe08a', '#d8a0f0', '#ffb0c8'];
const direkGeo = i => {
  const g = new Geo();
  g.cyl(0, -0.2, 0, 0.42, 0.34, 0.45, 9, '#d9cbb4', { top: '#efe4d0' });
  g.rod([0, 0, 0], [0, 3, 0], 0.07, 0.05, 7, '#f4ecdc');
  g.blob(0, 3.05, 0, 0.12, '#e2a03a', { seg: 8, am: 0 });
  // çan: direğin arkasındaki kolda
  g.rod([0, 1.75, 0], [0, 1.85, -0.75], 0.04, 0.035, 5, '#c9a878');
  g.lathe(
    [
      [0.02, 1.8],
      [0.12, 1.76],
      [0.17, 1.55],
      [0.27, 1.34],
    ].map(([r, y]) => [r, y]),
    10,
    '#d8963a',
    { z: -0.72, two: 1 },
  );
  g.blob(0, 1.3, -0.72, 0.07, '#8a5a1e', { seg: 6, am: 0 });
  // yelken: esintiyle şişmiş üçgen bez
  const c = BEZ[i % BEZ.length];
  const p = [
    [0, 2.95, 0.03],
    [-0.95, 0.75, 0.1],
    [0, 0.85, 0.75],
    [0.95, 0.75, 0.1],
    [0, 1.7, 0.62],
  ];
  for (const [a, b, d] of [
    [0, 1, 4],
    [1, 2, 4],
    [2, 3, 4],
    [3, 0, 4],
  ])
    g.face([p[a], p[b], p[d]], a % 2 ? '#fffaf0' : c, { two: 1 });
  return g;
};
sinavEkle('f_ada', {
  z: 'ada',
  ad: 'Çanları Uyandır',
  ic: 'yel',
  ara: 4,
  sure: 100,
  hata: 3,
  canAd: 'Esinti',
  canIc: 'yel',
  soz: [
    'Bu burunda bir zamanlar rüzgâr bekçilik ederdi. Çanlar onun adımlarıydı.',
    'Bir tutam imbat kaldı elimizde. Yelkenleri doğru çevirirsen çandan çana koşar, hepsini uyandırır.',
  ],
  nasil: [
    ['yel', 'Esinti yelkene varınca yelkenin baktığı çana uçar. Yerdeki çizgi yönü gösterir.'],
    ['degis', 'Esintinin önüne geç, yelkenin yanında ÇEVİR düğmesine dokun.'],
    ['nota', 'Bütün çanları uyandır. Uyanmış çana dönen esinti gücünü yitirir.'],
  ],
  yar: { el: ['yel', 'su'], iyi: 'esinti daha ağır uçar, sana zaman kalır' },
  sonuk: 'Esinti dağıldı...',
  basari: 'Bütün ada çınlıyor!',
  kur(E) {
    const d = E.d;
    d.o = alanBul(E.W, 33, 14, 9.5, 9);
    d.Y = [];
    E.vmax = 5.4;
    E.meydan(d.o, { d: 22, pitch: 0.95, yaw: 0, iz: 0.12 });
    if (!E.hizli) d.r = E.ruzgar(22, '#eafcff');
  },
  kaldir(E) {
    for (const y of E.d.Y) {
      E.engelKaldir?.(y.k);
      for (const k of ['m', 'c', 'g', 'e', 'h', 'h2']) if (y[k]) E.cikar(y[k]);
    }
    E.d.Y = [];
  },
  basla(E, n) {
    const d = E.d,
      W = E.W;
    this.kaldir(E);
    d.Y = DUZEN[n].map(([x, z], i) => {
      const [X, Z] = yakinYer(W, d.o[0] + x, d.o[1] + z, 0.6, 2);
      return { i, x: X, z: Z, y: W.height(X, Z), can: 0, t: 0 };
    });
    for (const a of d.Y) {
      a.N = d.Y.filter(b => b !== a && hyp(a.x - b.x, a.z - b.z) < [9, 9.4, 8, 8.2][n]).map(b => b.i);
      a.N.sort((p, q) => Math.atan2(d.Y[p].x - a.x, d.Y[p].z - a.z) - Math.atan2(d.Y[q].x - a.x, d.Y[q].z - a.z));
      a.s = (E.rnd() * a.N.length) | 0;
      a.k = E.engel(a.x, a.z, 0.45);
      a.ry = 0;
      if (!E.hizli) {
        a.m = E.esya(direkGeo(a.i), a.x, a.z, { s: 1.35 });
        a.h = E.halka(1.15, '#7fe0ff', { a: 0.9, w: 0.2, n: 28 });
        a.h.koy(a.x, a.z);
        a.h2 = E.daire(1.1, '#ffd15c', { a: 0 });
        a.h2.koy(a.x, a.z);
        a.c = E.isin('#d8f4ff', 0.09, 0.5);
        a.e = E.ok(0.62, '#ffffff', { a: 0.85 });
        a.g = E.parilti('#ffd76f', 0.1, a.x, a.y + 2.1, a.z);
      }
    }
    const q = d.Y[0],
      a = Math.atan2(q.x - d.o[0], q.z - d.o[1]);
    d.p = { x: q.x + S(a) * 8, z: q.z + C(a) * 8, h: 0, f: 'uc', t: 0 };
    d.gc = 0;
    d.yy = null;
    d.yt = 4;
    E.yer(...yakinYer(W, q.x - S(a) * 1.6, q.z - C(a) * 1.6 + 0.6, 0.4, 3), a);
    if (!E.hizli) d.pg = d.pg || E.parilti('#d8fbff', 2.6, 0, 0, 0);
    E.can = 1;
    E.yaz(
      [
        'Esinti ilk yelkene geliyor! Yelkeni sıradaki çana çevir.',
        'Altı çan. Titreyen yelkene dikkat, yan rüzgâr onu kendi başına çevirir!',
        'Ortadaki yelken her çana bakabilir. Ona ne zaman uğrayacağını iyi seç.',
        'Sekiz çan, hızlı bir esinti. Hep iki yelken önde ol!',
      ][n],
      5,
    );
  },
  /** yakındaki yelken */
  yakin(E) {
    let b = null,
      bu = 2.1;
    for (const y of E.d.Y) {
      const u = hyp(y.x - E.p.x, y.z - E.p.z);
      if (u < bu) {
        bu = u;
        b = y;
      }
    }
    return b;
  },
  kare(E, dt) {
    const d = E.d,
      p = d.p,
      Y = d.Y,
      n = E.nokta;
    d.gc += dt;
    // yan rüzgâr: ara ara bir yelkeni kendiliğinden çevirir (önce titretir)
    if (n && (d.yt -= dt) <= 0) {
      if (d.yy) {
        d.yy.s = (d.yy.s + 1) % d.yy.N.length;
        E.ses('yel', { g: 0.4 });
        d.yy = null;
        d.yt = E.m(9, 5, 4.2) + E.rnd() * 2;
      } else {
        const L = Y.filter(o => !o.can && o.i !== p.h);
        d.yy = L[(E.rnd() * L.length) | 0] || null;
        d.yt = 1.1;
      }
    }
    const y = (d.yk = this.yakin(E));
    E.tus(y ? 'Çevir' : null, 'degis');
    if (y && E.basildi) {
      y.s = (y.s + 1) % y.N.length;
      y.t = 1;
      E.ses('cark', { g: 0.4 });
    }
    // esintinin gücü zamanla azalır
    E.can -= dt / E.m(95, 40, 34);
    const h = (E.m(2, 3.9, 4.2) + n * 0.2) * (E.yk ? 0.86 : 1);
    if (p.f === 'uc') {
      const q = Y[p.h],
        dx = q.x - p.x,
        dz = q.z - p.z,
        u = hyp(dx, dz);
      if (u > h * dt) {
        p.x += (dx / u) * h * dt;
        p.z += (dz / u) * h * dt;
        p.a = Math.atan2(dx, dz);
      } else {
        p.x = q.x;
        p.z = q.z;
        p.f = 'dur';
        p.t = E.m(1.5, 0.55, 0.45);
        if (!q.can) {
          q.can = 1;
          const k = Y.filter(o => o.can).length;
          E.ses('nota' + ((k - 1) % 4));
          E.ses('isilti', { g: 0.5 });
          E.iyi(E.m(0.3, 0.16, 0.14));
          E.fx({ kind: 'star', n: 16, p: V(q.x, q.y + 1.8, q.z), r: 0.5, sp: [1, 3], c: ['#ffe9a0', '#d8fbff'], s: [0.2, 0.5], life: 0.9 });
          if (k === Y.length) {
            for (const o of Y) E.fx({ kind: 'star', n: 14, p: V(o.x, o.y + 2, o.z), r: 0.6, sp: [1, 3.4], c: ['#ffe9a0', '#ffffff'], s: [0.25, 0.6], life: 1.2 });
            E.sayac = '';
            if (n >= 3) return E.basar();
            E.araNokta();
            this.basla(E, E.nokta);
            return;
          }
        } else {
          E.yanlisYap();
          E.soyle('Bu çan uyanıktı!', 'k');
          E.hasar(E.m(0.06, 0.17, 0.2), 'Esinti uyanmış çanlar arasında dolandı. Yolu baştan planla, her çana bir kez uğra.');
          if (!E.on) return;
        }
      }
    } else if ((p.t -= dt) <= 0) {
      const q = Y[p.h];
      p.f = 'uc';
      p.h = q.N[q.s];
      E.ses('ruzgar_es', { g: 0.35 });
    }
    E.sayac = `${Y.filter(o => o.can).length} / ${Y.length} çan`;
    if (E.can <= 0) {
      E.can = 0;
      E.yenil('Esinti yolda söndü. Bir yelkeni çevirince hemen sıradakine koş.');
    }
  },
  sil(E) {
    this.kaldir(E);
  },
  hep(E, dt) {
    if (E.hizli) return;
    const d = E.d,
      t = E.zaman,
      p = d.p;
    if (!p) return;
    for (const y of d.Y) {
      const q = d.Y[y.N[y.s]],
        a = Math.atan2(q.x - y.x, q.z - y.z),
        u = hyp(q.x - y.x, q.z - y.z),
        sira = p.h === y.i;
      let f = a - y.ry;
      f -= Math.round(f / (2 * PI)) * 2 * PI;
      y.ry += f * Math.min(1, dt * 12);
      y.m.rotation.y = y.ry;
      y.m.rotation.z = y === d.yy ? S(t * 38) * 0.09 : y.can ? S(t * 5 + y.i) * 0.03 : 0;
      y.c.ger(V(y.x + S(a) * 1, y.y + 0.25, y.z + C(a) * 1), V(y.x + S(a) * (u - 1.1), q.y + 0.25, y.z + C(a) * (u - 1.1)));
      y.c.material.color.set(sira ? '#ffe08a' : '#cfeeff');
      y.c.material.opacity = sira ? 0.85 : y.can ? 0.18 : 0.42;
      const k = 1.4 + ((t * 1.6) % 1) * (u - 2.8);
      y.e.koy(y.x + S(a) * k, y.z + C(a) * k, a);
      y.e.material.color.set(sira ? '#ffe08a' : '#ffffff');
      y.e.material.opacity = sira ? 0.95 : 0.4;
      y.h.material.color.set(y.can ? '#ffd15c' : sira ? '#ffffff' : '#5fc8ff');
      y.h.material.opacity = sira ? 0.65 + S(t * 12) * 0.35 : 0.85;
      y.h2.material.opacity = y.can ? 0.5 : 0;
      y.g.scale.setScalar(y.can ? 2.3 + S(t * 4 + y.i) * 0.3 : 0.01);
    }
    const Yy = E.W.height(p.x, p.z) + 1.5;
    d.pg.position.set(p.x, Yy + S(t * 6) * 0.15, p.z);
    d.pg.scale.setScalar(1.6 + E.can * 2);
    if (Math.random() < dt * 60) E.fx({ kind: 'dot', p: V(p.x, Yy, p.z), r: 0.5, sp: [0.3, 1.2], c: ['#d8fbff', '#ffffff', '#a8ecff'], s: [0.1, 0.3], life: 0.7 });
    d.r.ayar(p.a || 0, p.f === 'uc' ? 0.7 : 0.3, 9);
    d.r.kare(dt, p.x, Yy - 1.4, p.z);
  },
});
