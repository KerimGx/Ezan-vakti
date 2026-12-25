// Hazırlık adımları: meşale harlama, iz sürme, su taşıma (üç boyutlu) ve masa oyunları. A.hazirlik(ad, i) buradan geçer.
// Kaybetmek yoktur: yarıda bırakılırsa adım yapılmamış sayılır, yeniden denenince baştan başlar
import * as THREE from 'three';
import { Geo } from '../../world/kit.js';
import { IN } from '../../ui/hud.js';
import { hafifOyna, sinavEkle } from './cekirdek.js';
import { canSalla, dalis, ezgi, taslar } from './masa.js';
import { V } from './arac.js';
import { kokGeo } from './orman.js';
import { acik, rota, yakinYer, yolYer, yolda } from './yol.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot,
  kis = (x, a, b) => Math.max(a, Math.min(b, x));
const MASA = { tas: taslar, dalis, ezgi, can: canSalla };
/** hazırlık oyunu → true bitti, false bırakıldı. ad: tas, dalis, ezgi, can, mesale, iz, kova · i: kaçıncısı (0..) */
export const hazirlik = (ad, i = 0, o = {}) => (window.__sinavGec ? Promise.resolve(true) : MASA[ad] ? MASA[ad](i) : hafifOyna('h_' + ad, i, o));
// ---------------------------------------------------------------- meşale: harla, rüzgâr gelince önüne geç
sinavEkle('h_mesale', {
  ad: 'Meşaleyi Harla',
  ic: 'koz',
  hafif: 1,
  ara: 1,
  canIc: 'koz',
  yar: { el: ['koz', 'buz'], iyi: 'alev daha çabuk büyür' },
  birak: 'Meşale seni bekler, acele yok.',
  kur(E) {
    const d = E.d,
      [x, z] = E.o.yer;
    d.x = x;
    d.z = z;
    d.y = E.W.height(x, z) + 1.35;
    // kamera: bakılan yöne en yakın, önü en açık yan
    let en = -1;
    for (let k = 0; k < 9; k++) {
      const a = E.F.cam.yaw + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.7;
      let m = 0;
      while (m < 9 && acik(E.W, x + S(a) * (m + 1.6), z + C(a) * (m + 1.6), 0.7)) m++;
      if (m > en) {
        en = m;
        d.yaw = a;
      }
      if (m >= 9) break;
    }
    d.s = 0;
    if (!E.hizli) {
      d.r = E.ruzgar(30, '#eaf6ff');
      d.g = E.parilti('#ffb45a', 1, x, d.y, z);
    }
    E.mod = 'mesale';
    E.meydan([x, z], { d: 8.6, pitch: 0.42, yaw: d.yaw, iz: 0, dy: 0.5 });
    if (E.ayak) E.ayak.visible = false;
  },
  basla(E) {
    const d = E.d;
    E.can = 0.1;
    d.f = 'sakin';
    d.t = 2.6;
    d.yon = E.rnd() < 0.5 ? 1 : -1;
    this.dur(E, 1);
    E.tus('Harla', 'koz');
    E.yaz('HARLA düğmesini basılı tut. Rüzgâr nereden eserse çubukla o yana geç, sırtını siper et!', 7);
  },
  /** kahraman meşalenin çevresinde, s: -1 sol, 1 sağ */
  dur(E, dt) {
    const d = E.d,
      h = Math.abs(IN.x) > 0.35 ? Math.sign(IN.x) : d.f === 'es' ? Math.round(d.s) : 0;
    d.s += (h - d.s) * Math.min(1, dt * 7);
    const a = d.yaw + d.s * 1.35,
      p = E.p,
      x = d.x + S(a) * 1.15,
      z = d.z + C(a) * 1.15;
    E.F.spd = hyp(x - p.x, z - p.z) > 0.012 ? 2.4 : 0;
    p.set(x, E.W.height(x, z), z);
    E.F.ry = Math.atan2(d.x - x, d.z - z);
  },
  kare(E, dt) {
    const d = E.d;
    this.dur(E, dt);
    d.t -= dt;
    if (d.t <= 0) {
      if (d.f === 'sakin') {
        d.f = 'haber';
        d.t = E.m(1.4, 0.95, 0.8) - E.kol * 0.06;
        if (E.rnd() < 0.62) d.yon = -d.yon;
        E.soyle(d.yon > 0 ? 'Rüzgâr sağdan!' : 'Rüzgâr soldan!', 'u');
        E.ses('ruzgar_es', { g: 0.5 });
      } else if (d.f === 'haber') {
        d.f = 'es';
        d.t = E.m(1.3, 1.7, 1.9);
      } else {
        d.f = 'sakin';
        d.t = E.m(3.4, 2.5, 2.1) + E.rnd() * 0.9 - E.kol * 0.15;
      }
    }
    const h = E.m(0.13, 0.085, 0.075) * (E.yk ? 1.2 : 1);
    d.sip = d.s * d.yon > 0.55;
    if (d.f === 'es' && !d.sip) {
      E.can -= dt * (E.basili ? 0.3 : 0.2) * E.m(0.6, 1, 1.15);
      if (!d.yk) {
        E.yanlisYap();
        E.ses('hayir', { g: 0.5 });
      }
      d.yk = 1;
    } else {
      d.yk = 0;
      if (E.basili) E.can += dt * h * (d.f === 'es' ? 0.6 : 1);
    }
    E.can = Math.max(0.05, E.can);
    E.durus(d.f === 'es' && d.sip ? 'siper' : E.basili ? 'ufle' : null);
    if (E.can >= 1) {
      E.can = 1;
      E.soyle('Harlandı!', 'i');
      E.basar();
    }
  },
  hep(E, dt) {
    if (E.hizli) return;
    const d = E.d,
      k = E.can;
    d.g.scale.setScalar((1 + k * 3.4) * (0.94 + S(E.zaman * 19) * 0.06));
    d.g.position.x = d.x - (d.f === 'es' && !d.sip ? C(d.yaw) * d.yon * 0.4 : 0);
    if (Math.random() < dt * (10 + k * 40)) {
      const w = d.f === 'es' ? (d.sip ? 0.6 : 3) : 0;
      E.fx({
        kind: 'flame',
        p: V(d.x, d.y - 0.15, d.z),
        r: 0.1 + k * 0.1,
        v: [-C(d.yaw) * d.yon * w, 1 + k, S(d.yaw) * d.yon * w],
        c: ['#fff0b0', '#ffb45a', '#ff7a3a'],
        s: 0.25 + k * 0.4,
        s1: 0.05,
        life: 0.55,
      });
    }
    d.r.ayar(Math.atan2(-C(d.yaw) * d.yon, S(d.yaw) * d.yon), d.f === 'es' ? 1 : d.f === 'haber' ? 0.35 : 0, d.f === 'es' ? 17 : 8);
    d.r.kare(dt, d.x, d.y - 1.2, d.z);
  },
});
// ---------------------------------------------------------------- iz sürme: doğru çizmenin izinden git
/** ayak izleri: üstten görünüş parçaları [x, z, rx, rz] */
const IZ = {
  sivri: {
    n: 'sivri burunlu, ince topuklu',
    p: [
      [0, 0.1, 0.11, 0.24],
      [0, 0.36, 0.05, 0.1],
      [0, -0.26, 0.05, 0.05],
    ],
  },
  genis: {
    n: 'geniş, küt burunlu',
    p: [
      [0, 0.12, 0.19, 0.2],
      [0, -0.22, 0.15, 0.12],
    ],
  },
  civi: {
    n: 'üç çivili topuklu',
    p: [
      [0, 0.13, 0.13, 0.22],
      [-0.09, -0.2, 0.045, 0.045],
      [0.09, -0.2, 0.045, 0.045],
      [0, -0.3, 0.045, 0.045],
    ],
  },
  pati: {
    n: '',
    p: [
      [0, -0.05, 0.14, 0.12],
      [-0.15, 0.13, 0.05, 0.07],
      [0, 0.19, 0.05, 0.08],
      [0.15, 0.13, 0.05, 0.07],
    ],
  },
  toynak: {
    n: '',
    p: [
      [-0.08, 0, 0.065, 0.17],
      [0.08, 0, 0.065, 0.17],
    ],
  },
};
const izGeo = t => {
  const p = [],
    ix = [];
  for (const [x, z, a, b] of IZ[t].p) {
    const o = p.length / 3;
    p.push(x, 0, z);
    for (let i = 0; i < 12; i++) p.push(x + S((i / 12) * PI * 2) * a, 0, z + C((i / 12) * PI * 2) * b);
    for (let i = 0; i < 12; i++) ix.push(o, o + 1 + i, o + 1 + ((i + 1) % 12));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(ix);
  return g;
};
const KIM = [
  { ara: [-28, -21], t: 'genis', y: ['pati', 'toynak', 'sivri'], ad: 'Kurum' },
  { ara: [11, 15], t: 'sivri', y: ['toynak', 'civi', 'genis'], ad: 'İs' },
  { ara: [-9, -12], t: 'civi', y: ['pati', 'genis', 'sivri'], ad: 'Duman' },
];
sinavEkle('h_iz', {
  ad: 'İz Sürme',
  ic: 'iz',
  hafif: 1,
  kal: 1,
  yoldas: 'yanda',
  ara: 1,
  canAd: 'İz',
  canIc: 'iz',
  birak: 'İzler hâlâ taze. Hazır olunca yine bak.',
  kur(E) {
    const d = E.d,
      W = E.W,
      k = KIM[E.kol];
    d.L = rota(
      W,
      [E.o.yer, k.ara, E.o.son].map(q => yakinYer(W, ...q, 0.8, 5)),
      {
        r: 0.75,
        buda: 1.6,
        bedel: (x, z) => 1.4 + 1.3 * S(x * 0.42 + E.kol * 2) * C(z * 0.38),
      },
    );
    d.T = d.L[d.L.length - 1][2];
    d.I = [];
    const ek = (x, z, a, t, yan, dal) => d.I.push({ x: x + C(a) * yan, z: z - S(a) * yan, a, t, dal });
    // çatallar: yanlış iz ya tam tersi yana ya da az farkla sapar
    d.C = [0.24, 0.5, 0.76].map((o, j) => {
      const u = d.T * o,
        q = yolda(d.L, u);
      let e = null;
      for (const s of E.rnd() < 0.5 ? [1, -1] : [-1, 1])
        for (const w of [0.75, 1, 1.3]) {
          let m = 0;
          while (m < 9 && acik(W, q[0] + S(q[2] + s * w) * (m + 1), q[1] + C(q[2] + s * w) * (m + 1), 0.6)) m++;
          if (!e || m > e.m) e = { m, a: q[2] + s * w };
          if (m >= 8) break;
        }
      return { u, x: q[0], z: q[1], a: e.a, m: e.m, t: k.y[j] };
    });
    for (let u = 0.6, n = 0; u < d.T - 1; u += 0.95, n++) {
      const q = yolda(d.L, u);
      ek(q[0], q[1], q[2], k.t, n % 2 ? 0.24 : -0.24, null);
    }
    for (const c of d.C) for (let u = 1.3, n = 0; u < c.m; u += 0.95, n++) ek(c.x + S(c.a) * u, c.z + C(c.a) * u, c.a, c.t, n % 2 ? 0.24 : -0.24, c);
    if (!E.hizli) {
      const M = new THREE.MeshBasicMaterial({
        color: '#2a1d3a',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      });
      for (const o of d.I) {
        o.m = E.zemin(izGeo(o.t), M.clone());
        o.m.koy(o.x, o.z, o.a);
      }
    }
    d.yi = -1;
    E.vmax = 3.9;
    E.kk = { yaw: null, pitch: 0.82, d: 8.6 };
  },
  basla(E) {
    const d = E.d,
      q = yolda(d.L, 0),
      k = KIM[E.kol];
    E.yer(q[0], q[1], q[2]);
    E.tus(null);
    E.can = 1;
    d.yi = -1;
    E.yaz(`${k.ad} buradan geçmiş. Aradığın iz ${IZ[k.t].n} çizme. Çatallarda dikkatle bak!`, 8);
  },
  kare(E) {
    const d = E.d,
      p = E.p,
      y = yolYer(d.L, p.x, p.z, d.yi);
    if (y.d < 4) d.yi = y.i;
    d.u = y.u;
    E.can = kis(y.u / d.T, 0.03, 1);
    E.sayac = `${Math.max(0, Math.round(d.T - y.u))} adım`;
    for (const c of d.C) {
      const a = (p.x - c.x) * S(c.a) + (p.z - c.z) * C(c.a),
        w = Math.abs((p.x - c.x) * C(c.a) - (p.z - c.z) * S(c.a));
      if (!c.b && a > Math.min(4.6, c.m * 0.7) && w < 2 && y.d > 2) {
        c.b = 1;
        E.yanlisYap();
        E.ses('hayir', { g: 0.6 });
        E.soyle({ pati: 'Bu bir tilki izi!', toynak: 'Bu bir keçi izi!' }[c.t] || 'Bu başka bir çizme!', 'k');
        E.yaz('Çatala dön, öteki ize bak.', 4);
      }
    }
    if (y.u > d.T - 1.6 && y.d < 2.5) {
      E.soyle('Buldun!', 'i');
      E.basar();
    }
  },
  hep(E, dt) {
    if (E.hizli) return;
    const p = E.p;
    for (const o of E.d.I) {
      const u = hyp(o.x - p.x, o.z - p.z),
        a = o.dal?.b ? 0.12 : kis((7.4 - u) / 2, 0, 1) * 0.72,
        m = o.m.material;
      m.opacity += (a - m.opacity) * Math.min(1, dt * 5);
      o.m.visible = m.opacity > 0.02;
    }
  },
});
// ---------------------------------------------------------------- su taşıma: kovayı dökmeden fidana götür
const kovaGeo = () => {
  const g = new Geo();
  g.rod([0, 0, 0], [0, 0.34, 0], 0.17, 0.215, 12, '#b9794a');
  g.rod([0, 0.07, 0], [0, 0.1, 0], 0.19, 0.195, 12, '#6e4a30');
  g.rod([0, 0.25, 0], [0, 0.28, 0], 0.212, 0.218, 12, '#6e4a30');
  return g;
};
const KAYNAK = [
  [
    [-3, -20],
    [-4, -30],
    [-12, -26],
  ],
  [
    [18.5, 14.5],
    [28, 8],
    [24, 0],
  ],
  [
    [-8, 25],
    [-12, 34],
    [-19, 27],
  ],
];
sinavEkle('h_kova', {
  z: 'orman',
  ad: 'Can Suyu',
  ic: 'su',
  hafif: 1,
  kal: 1,
  ara: 1,
  canAd: 'Su',
  canIc: 'su',
  sonuk: 'Kova boşaldı!',
  yar: { el: ['su', 'yaprak'], iyi: 'su daha az çalkalanır' },
  birak: 'Fidan susuz ama sabırlı. Seni bekler.',
  kur(E) {
    const d = E.d,
      W = E.W,
      i = E.kol;
    d.L = rota(
      W,
      [...KAYNAK[E.o.kaynak ?? i], E.o.yer].map(q => yakinYer(W, ...q, 0.8, 5)),
      {
        r: 0.75,
        buda: 1.6,
        bedel: (x, z) => 1.4 + 1.3 * S(x * 0.5 + i) * C(z * 0.46),
      },
    );
    d.T = d.L[d.L.length - 1][2];
    const n = 2 + i;
    d.K = Array.from({ length: n }, (_, k) => {
      const u = (d.T * (k + 0.8)) / (n + 0.6),
        q = yolda(d.L, u);
      if (!E.hizli) E.esya(kokGeo(), q[0], q[1], { ry: q[2] });
      return { u, x: q[0], z: q[1], a: q[2] };
    });
    if (!E.hizli) {
      E.izKur(d.L, '#9fe8ff');
      d.kova = E.esya(kovaGeo(), 0, 0, { y: -9 });
      d.su = E.kat(
        new THREE.Mesh(new THREE.CircleGeometry(0.2, 16).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#8fe0ff', transparent: true, opacity: 0.9 })),
      );
      d.pr = E.parilti('#8ff0c0', 2.4, ...[d.L[d.L.length - 1]].flatMap(q => [q[0], W.height(q[0], q[1]) + 0.9, q[1]]));
    }
    E.vmax = 4.8;
    E.kk = { yaw: null, pitch: 0.58, d: 8.4 };
  },
  basla(E) {
    const d = E.d,
      q = yolda(d.L, 0);
    E.can = 1;
    d.w = 0;
    d.vx = d.vz = 0;
    d.yi = -1;
    d.dk = 0;
    for (const k of d.K) k.ok = 0;
    E.yer(q[0], q[1], q[2]);
    E.tus('Dengele', 'yel');
    E.yaz('Kovayı fidana götür. Köklerde, dönüşlerde DENGELE düğmesini basılı tut, su çalkalanmasın.', 7);
  },
  kare(E, dt) {
    const d = E.d,
      p = E.p,
      F = E.F,
      y = yolYer(d.L, p.x, p.z, d.yi);
    d.yi = y.i;
    d.u = y.u;
    E.vk = E.basili ? 0.5 : 1;
    // çalkantı: hızın yönü ve büyüklüğü ne kadar çabuk değişirse o kadar artar
    const vx = S(F.ry) * F.spd,
      vz = C(F.ry) * F.spd,
      dv = hyp(vx - d.vx, vz - d.vz);
    d.vx = vx;
    d.vz = vz;
    d.w += dv * (E.basili ? 0.03 : 0.085) * (E.yk ? 0.75 : 1);
    d.w += (F.spd / 4.8) ** 2 * dt * E.m(0.15, 0.32, 0.37);
    d.w = Math.max(0, d.w - d.w * dt * (E.basili ? 2.6 : 1.05));
    for (const k of d.K) {
      const i = (p.x - k.x) * S(k.a) + (p.z - k.z) * C(k.a),
        q = Math.abs((p.x - k.x) * C(k.a) - (p.z - k.z) * S(k.a));
      if (!k.ok && Math.abs(i) < 0.3 && q < 2.2) {
        k.ok = 1;
        d.w += (F.spd / 4.8) ** 2 * E.m(0.5, 0.95, 1.05);
        if (F.spd > 3) E.soyle('Köke bastın!', 'k');
        E.zipla(1.6);
      }
    }
    const es = E.m(0.5, 0.34, 0.3);
    if (d.w > es) {
      const q = (d.w - es) * E.m(0.22, 0.42, 0.46) * dt;
      E.can -= q;
      d.dk += q;
      if (d.dk > 0.12) {
        d.dk = 0;
        E.ses('damla');
        E.vur();
      }
    }
    E.can -= dt * E.m(0.002, 0.011, 0.013); // kovanın dibi biraz sızdırır
    if (E.can <= 0.3) return E.yenil();
    if (y.u > d.T - 1.4 && y.d < 2.2) {
      E.soyle('Fidana su!', 'i');
      E.ses('su');
      E.basar();
    }
  },
  hep(E, dt) {
    if (E.hizli) return;
    const d = E.d,
      p = E.p,
      ry = E.F.ry,
      t = E.zaman,
      x = p.x + S(ry) * 0.46,
      z = p.z + C(ry) * 0.46,
      y = p.y + E.yz + 0.62,
      w = Math.min(0.5, d.w * 0.5);
    E.durus('tasi');
    E.yolIz(d.u || 0);
    d.kova.position.set(x, y, z);
    d.kova.rotation.y = ry;
    d.su.position.set(x, y + 0.06 + E.can * 0.26, z);
    d.su.rotation.set(S(t * 11) * w, 0, C(t * 9) * w);
    if (d.w > 0.34 && Math.random() < dt * 40 * d.w)
      E.fx({ kind: 'drop', p: V(x, y + 0.36, z), r: 0.14, sp: [0.4, 1.2], v: [0, 1.6, 0], g: 7, c: ['#8fe0ff', '#dff8ff'], s: 0.13, life: 0.6 });
  },
});
