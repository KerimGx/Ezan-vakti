// Altıncı fener · Gölgelerin Arasından: dönen gölge gözcülerin bakışına yakalanmadan dört mührü çöz.
// Sütunlar bakışı keser (gerçek görüş hattı)
import { column, crystal } from '../../world/props.js';
import { sinavEkle } from './cekirdek.js';
import { V } from './arac.js';
import { yakinYer } from './yol.js';
import { fark } from './ova.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot,
  O = [0, -25];
/** gözcü: duran (a: orta yön, g: genlik; g 0 ise sürekli döner, v rad/sn) ya da devriye (yol) */
const GOZ = [
  [{ x: 0, z: -26.5, v: 0.62 }],
  [
    { x: -3.5, z: -31, a: 0.2, g: 1.5, v: 0.55 },
    { x: 4, z: -21.5, v: -0.6 },
  ],
  [
    { yol: [-8, -26, 8, -26], v: 2 },
    { x: 0, z: -32, a: 0, g: 1.3, v: 0.6 },
  ],
  [
    { yol: [-8, -23, 8, -23], v: 2.1 },
    { yol: [8, -29.5, -8, -29.5], v: 2.1 },
    { x: 0, z: -26, v: 0.7 },
  ],
];
const MUHUR = [
    [-8, -31.5],
    [8.2, -20],
    [8, -32],
    [-8.4, -19.5],
  ],
  // her mührün anahtar ışığı karşı köşede durur
  ANAHTAR = [
    [8.2, -20.6],
    [-8, -20.4],
    [-8.4, -27],
    [-8.2, -31.4],
  ],
  SUTUN = [
    [-5, -28.4],
    [5, -28.4],
    [-5, -23.6],
    [5, -23.6],
    [0, -29.6],
    [0, -21.4],
  ];
/** gözcünün q anındaki yeri ve bakışı */
export const gozYer = (g, q, o = { x: 0, z: 0, a: 0 }) => {
  if (g.yol) {
    const [x0, z0, x1, z1] = g.yol,
      L = hyp(x1 - x0, z1 - z0),
      T = L / g.v,
      D = 1.5,
      P = 2 * (T + D),
      t = ((q % P) + P) % P,
      y0 = Math.atan2(x1 - x0, z1 - z0),
      k = t < T ? t / T : t < T + D ? 1 : t < 2 * T + D ? 1 - (t - T - D) / T : 0,
      e = z => Math.min(1, Math.max(0, z)) ** 2 * (3 - 2 * Math.min(1, Math.max(0, z)));
    o.x = x0 + (x1 - x0) * k;
    o.z = z0 + (z1 - z0) * k;
    o.a = t < T ? y0 : t < T + D ? y0 + PI * e((t - T) / D) : t < 2 * T + D ? y0 + PI : y0 + PI + PI * e((t - 2 * T - D) / D);
  } else {
    o.x = g.x;
    o.z = g.z;
    o.a = g.g ? g.a + S(q * g.v) * g.g : q * g.v;
  }
  return o;
};
const tmp = { x: 0, z: 0, a: 0 };
sinavEkle('f_kale', {
  z: 'kale',
  ad: 'Gölgelerin Arasından',
  ic: 'golge',
  ara: 4,
  sure: 110,
  hata: 2,
  canAd: 'Cesaret',
  canIc: 'fener',
  tas: [4.5, -20.2],
  soz: [
    'Fenerin dört mührü var. Onları ben kapattım, gözcülerimi de başına diktim. Artık beni dinlemiyorlar.',
    'Bakışları ışığını emer. Sütunların ardında dur, sırtlarını dönünce yürü. Korkarsan... ben buradayım.',
  ],
  nasil: [
    ['goz', 'Gözcülerin mor bakışına girme: cesaretin hızla erir.'],
    ['kalkan', 'Sütunların ardı güvenlidir; bakış taşı geçemez.'],
    ['el', 'Altın ışığı al, parlayan mühre götür ve ÇÖZ düğmesini basılı tut. Dört mühür var.'],
  ],
  yar: { el: ['golge', 'isik', 'hayalet'], iyi: 'gözcülerin bakışı kısalır' },
  sonuk: 'Gölgeler seni sardı...',
  basari: 'Dört mühür de açıldı!',
  kur(E) {
    const d = E.d,
      W = E.W;
    d.S = SUTUN.map(([x, z]) => {
      E.engel(x, z, 0.62);
      if (!E.hizli) E.esya(column(3.4, 0), x, z, { s: 1.15 });
      return { x, z, r: 0.62 };
    });
    for (const c of W.cols) if (c.r > 0.3 && c.r < 3 && hyp(c.x - O[0], c.z - O[1]) < 14) d.S.push(c);
    d.M = MUHUR.map((q, i) => {
      const [x, z] = yakinYer(W, ...q, 0.7, 3),
        m = { i, x, z, y: W.height(x, z), k: 0 };
      if (!E.hizli) {
        m.m = E.esya(crystal('#c98cff', '#5a34a0', i, 0.4), x, z, { s: 0.9 });
        m.h = E.halka(1.35, '#ffe08a', { a: 0.3 });
        m.h.koy(x, z);
        m.g = E.parilti('#c98cff', 1.6, x, m.y + 1.1, z);
      }
      return m;
    });
    d.N = ANAHTAR.map(q => yakinYer(W, ...q, 0.6, 3));
    if (!E.hizli) {
      d.ng = E.parilti('#ffe08a', 1.7, 0, 0, 0);
      d.nh = E.halka(1.1, '#ffe08a', { a: 0.8 });
    }
    d.G = [];
    E.vmax = 4;
    E.saat = 21;
  },
  basla(E, n) {
    const d = E.d,
      b = n ? d.M[n - 1] : { x: 0.6, z: -17.6 };
    for (const g of d.G) {
      if (g.m) {
        E.cikar(g.m);
        E.cikar(g.k);
        E.cikar(g.e);
      }
    }
    d.G = GOZ[n].map((g, i) => {
      const o = { ...g, v: g.v * E.m(0.72, 1.15, 1.2), q: i * 1.7 + E.rnd() * 3, R: E.m(6, 8.8, 9) * (E.yk ? 0.82 : 1), A: E.m(0.32, 0.455, 0.48), gor: 0 };
      if (!E.hizli) {
        o.m = E.kisi('golge', 0, 0);
        o.m.scale.setScalar(1.15);
        o.e = E.parilti('#e0a0ff', 1.3, 0, 0, 0);
        o.k = E.koni(o.R, o.A, '#b06cff', { a: 0.55 });
        E.A.splice(E.A.indexOf(o.m), 1); // hareketi hep() yürütür
      }
      return o;
    });
    for (const m of d.M) m.k = m.i < n ? 1 : 0;
    const [x, z] = yakinYer(E.W, b.x + (n ? -Math.sign(b.x) * 1.1 : 0), b.z, 0.5, 3);
    E.yer(x, z, PI);
    E.meydan([0, -23.6], { d: 21, pitch: 0.98, iz: 0.15 });
    E.yaz(
      [
        'Önce altın ışığı al, sonra onu mor mühre götür.',
        'İki gözcü birden dönüyor. Sütunları kullan.',
        'Bu gözcü yürüyor. Sırtını dönünce geç!',
        'Son mühür! Sabırlı ol.',
      ][n],
      4.5,
    );
    d.gt = 1.2;
    d.an = false;
    d.h = d.N[n];
    d.nh?.koy(...d.N[n]);
  },
  /** (x, z) g gözcüsünün bakışında mı; dq saniye sonrası için de sorulur */
  gorur(E, g, x, z, dq = 0, pay = 0) {
    const o = gozYer(g, g.q + dq, tmp),
      dx = x - o.x,
      dz = z - o.z,
      m = hyp(dx, dz);
    if (m > g.R + pay) return 0;
    if (m > 0.9 && fark(Math.atan2(dx, dz), o.a) > g.A + pay * 0.12) return 0;
    for (const s of E.d.S) {
      const t = Math.max(0, Math.min(1, ((s.x - o.x) * dx + (s.z - o.z) * dz) / (m * m || 1)));
      if (t > 0.02 && t < 0.98 && hyp(o.x + dx * t - s.x, o.z + dz * t - s.z) < s.r) return 0;
    }
    return 1 - (m / g.R) * 0.4;
  },
  kare(E, dt) {
    const d = E.d,
      p = E.p,
      n = E.nokta,
      m = d.M[n];
    d.gt -= dt;
    let gor = 0;
    for (const g of d.G) {
      const v = d.gt < 0 ? this.gorur(E, g, p.x, p.z) : 0;
      if (v) {
        // gören gözcü duraksar
        g.gor = Math.min(1, g.gor + dt * 3);
        gor = Math.max(gor, v);
        g.q += dt * E.m(0.9, 0.35, 0.25);
      } else {
        g.gor = Math.max(0, g.gor - dt * 1.5);
        g.q += dt;
      }
    }
    if (gor) {
      if (!d.g0) {
        E.yanlisYap();
        E.ses('unlem');
        E.soyle('Görüldün!', 'k');
        E.vur();
      }
      E.can -= gor * E.m(0.28, 0.68, 0.74) * dt;
      if (E.can <= 0) {
        E.can = 0;
        return E.yenil('Gözcünün bakışı ışığını emdi. Sütunun ardında bekle, sırtını dönünce geç.');
      }
    } else if (E.can < 1) E.can = Math.min(1, E.can + dt * E.m(0.08, 0.03, 0.025));
    d.g0 = gor;
    if (!d.an && hyp(d.h[0] - p.x, d.h[1] - p.z) < 1.7) {
      d.an = true;
      d.h = [m.x, m.z];
      E.ses('topla');
      E.soyle('Işığı aldın!', 'i');
      E.iyi(0.12);
    }
    const yak = d.an && hyp(m.x - p.x, m.z - p.z) < 1.7;
    E.tus(yak ? 'Çöz' : null, 'el');
    E.vk = yak && E.basili ? 0 : 1;
    if (yak && E.basili) {
      m.k += dt / E.m(1.6, 3.6, 3.9);
      E.sayac = Math.round(Math.min(1, m.k) * 100) + '%';
      if (!(d.ses > E.zaman)) {
        d.ses = E.zaman + 0.35;
        E.ses('nota' + Math.min(3, (m.k * 4) | 0), { g: 0.4 });
      }
      if (m.k >= 1) {
        E.sayac = '';
        E.sok(V(m.x, m.y + 0.4, m.z), '#ffe08a', 5, 1);
        E.fx({ kind: 'star', n: 34, p: V(m.x, m.y + 1.2, m.z), r: 0.4, sp: [1, 4], c: ['#ffe9a0', '#c98cff', '#ffffff'], s: [0.25, 0.7], life: 1.1 });
        if (n >= 3) return E.basar();
        E.araNokta();
        this.basla(E, E.nokta);
      }
    } else {
      E.sayac = '';
      if (m.k < 1) m.k = Math.max(0, m.k - dt * 0.12);
    }
  },
  hep(E, dt) {
    if (E.hizli) return;
    const d = E.d,
      n = E.nokta,
      W = E.W;
    E.alevKare(dt);
    for (const g of d.G) {
      const o = gozYer(g, g.q, tmp),
        a = g.m;
      a.position.set(o.x, W.height(o.x, o.z), o.z);
      a.rotation.y = o.a;
      a.anim.speed = g.yol && g.gor < 0.3 ? 0.42 : 0;
      a.update(dt);
      g.e.position.set(o.x, a.position.y + 1.9, o.z);
      g.k.koy(o.x, o.z, o.a);
      g.k.material.color.set(g.gor > 0.05 ? '#ff5a7a' : '#a060ff');
      g.k.material.opacity = 0.5 + g.gor * 0.4 + S(E.zaman * 5) * 0.06;
    }
    d.nh.visible = !d.an;
    if (d.an) d.ng.position.lerp(V(E.p.x, E.p.y + 1.9, E.p.z), Math.min(1, dt * 8));
    else d.ng.position.set(d.N[n][0], W.height(...d.N[n]) + 0.9 + S(E.zaman * 3) * 0.15, d.N[n][1]);
    for (const m of d.M) {
      const y = m.i === n && d.an,
        ac = m.i < n || m.k >= 1;
      m.h.material.opacity = y ? 0.65 + S(E.zaman * 5) * 0.3 : 0.08;
      m.g.material.color.set(ac ? '#ffe08a' : '#c98cff');
      m.g.scale.setScalar(ac ? 2.6 : y ? 1.8 + m.k * 2 : 0.9);
      m.m.rotation.y += dt * (y ? 0.8 + m.k * 6 : 0.2);
    }
  },
});
