// Kayıp fener · Serap: tuz aynasında üç kapı belirir, yalnız birinin yansıması kendisiyle aynıdır. Doğru kapıdan geç.
// Rüzgâr esince ayna bulanır, izler silinir
import * as THREE from 'three';
import { Geo } from '../../world/kit.js';
import { G as DONGU } from '../../core.js';
import { sinavEkle } from './cekirdek.js';
import { V } from './arac.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot;
const FLAMA = ['#e8443a', '#3a93e0', '#f0b41f', '#56b04a'],
  FENER = ['#ffd76f', '#7df0e4', '#ff9ec4'];
/** kapı: taş ayaklar, kiriş, n fener, iki flama, tepelik */
const kapiGeo = o => {
  const g = new Geo();
  for (const s of [-1, 1]) {
    g.box(s * 1.35, 0, 0, 0.46, 2.5, 0.46, '#e8dcc4', { top: '#f6ecd8' });
    g.box(s * 1.35, 0, 0, 0.66, 0.28, 0.66, '#c9b896');
    g.face(
      [
        [s * 1.7, 2.45, 0.1],
        [s * 2.35, 2.2, 0.1],
        [s * 1.7, 1.5, 0.1],
      ],
      FLAMA[o.f],
      { two: 1 },
    );
  }
  g.box(0, 2.5, 0, 3.4, 0.4, 0.56, '#d9c8a4', { top: '#f6ecd8' });
  if (o.t) g.blob(0, 3.25, 0, [0.4, 0.44, 0.24], '#e2a03a', { am: 0, seg: 9 });
  else for (const x of [-0.5, 0, 0.5]) g.box(x, 2.9, 0, 0.26, 0.42, 0.3, '#d9c8a4');
  for (let i = 0; i < o.n; i++) {
    const x = (i - (o.n - 1) / 2) * 0.72;
    g.rod([x, 2.5, 0], [x, 2.2, 0], 0.025, 0.025, 4, '#6b4a3a');
    g.blob(x, 2, 0, [0.2, 0.26, 0.2], FENER[o.c], { em: 1, am: 0, seg: 8 });
  }
  return g;
};
/** yansıma: köşeler kameradan bakınca ayna düzleminde görünecekleri yere izdüşürülür (önündekiler onu örter) */
class Yansima extends THREE.Mesh {
  constructor(g, y) {
    const b = g.clone(),
      q = g.attributes.acol.array,
      r = new Uint8Array((q.length / 4) * 3),
      m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.62, side: THREE.DoubleSide, depthWrite: false, fog: false });
    for (let i = 0, j = 0; i < q.length; i += 4) {
      r[j++] = q[i];
      r[j++] = q[i + 1];
      r[j++] = q[i + 2];
    }
    b.setAttribute('color', new THREE.BufferAttribute(r, 3, true));
    super(b, m);
    this.k = g.attributes.position.array.slice();
    this.y0 = y;
    this.frustumCulled = false;
    this.renderOrder = 3;
  }
  /** x, z, ry: kapının yeri · eg: yana yatıklık (serap kusuru) · dal: rüzgâr dalgası */
  yaz(x, z, ry, eg, dal, t) {
    const a = this.geometry.attributes.position.array,
      k = this.k,
      c = C(ry),
      s = S(ry),
      p = DONGU.cam.position,
      h = p.y - this.y0;
    for (let i = 0; i < k.length; i += 3) {
      const Y = k[i + 1],
        X = k[i] + (Y > 1.4 ? eg * (Y - 1.4) : 0),
        wx = x + X * c + k[i + 2] * s,
        wz = z - X * s + k[i + 2] * c,
        u = h / (h + Y),
        q = dal * S(Y * 5 + t * 7) * 0.5;
      a[i] = p.x + (wx - p.x) * u + q * c;
      a[i + 1] = this.y0 + 0.02 + (4 - Y) * 0.004;
      a[i + 2] = p.z + (wz - p.z) * u - q * s;
    }
    this.geometry.attributes.position.needsUpdate = true;
  }
}
sinavEkle('f_bozkir', {
  z: 'bozkir',
  ad: 'Serap',
  ic: 'goz',
  ara: 3,
  sure: 115,
  hata: 1,
  canAd: 'Serinlik',
  canIc: 'su',
  soz: ['Tuz aynası yalan söylemez, ama bozkırın güneşi söyler. Üç kapı görürsün, ikisi seraptır.', 'Gökteki kapıya değil, yerdeki yansımasına bak. İkisi aynıysa yürü.'],
  nasil: [
    ['goz', 'Her kapıyı yerdeki yansımasıyla karşılaştır: flama, fener sayısı, renk, tepelik.'],
    ['ok', 'Yansıması kendisiyle aynı olan kapıdan yürüyüp geç.'],
    ['yel', 'Rüzgâr esince ayna bulanır. Durulmasını bekle, acele karar verme.'],
  ],
  yar: { el: ['su', 'tas'], iyi: 'güneş seni daha az yorar' },
  sonuk: 'Seraba kapıldın...',
  basari: 'Bozkır sana doğruyu gösterdi!',
  kur(E) {
    const d = E.d,
      W = E.W;
    d.o = [33, 13];
    d.y = W.Z.water.y + 0.08;
    // tuz kabuğu: sınav sürerken gölün üstünde yürünür
    delete W.height;
    const y = W.height.bind(W);
    W.height = (x, z) => (hyp(x - d.o[0], z - d.o[1]) < 17 ? Math.max(d.y, y(x, z)) : y(x, z));
    d.G = [];
    if (!E.hizli) {
      const m = E.kat(
        new THREE.Mesh(
          new THREE.CircleGeometry(16.5, 56).rotateX(-PI / 2),
          new THREE.MeshBasicMaterial({ color: '#d8ecf4', transparent: true, opacity: 0.62, depthWrite: false, fog: false }),
        ),
      );
      m.position.set(d.o[0], d.y - 0.02, d.o[1]);
      m.renderOrder = 2;
      d.ay = m;
      d.r = E.ruzgar(26, '#fff4dc');
    }
    E.vmax = 5;
    E.saat = 17.3;
  },
  basla(E, n) {
    const d = E.d;
    d.tur = 0;
    d.yon = PI;
    d.es = 7;
    d.bul = 0;
    E.yer(d.o[0], d.o[1] + 8, PI);
    E.kk = { yaw: 0, pitch: 0.33, d: 9, hiz: 3 };
    E.F.cam.yaw = 0;
    this.kur3(E);
    E.yaz(
      ['Yansıması kendisiyle aynı olan kapıdan geç.', 'Seraplar kurnazlaştı: fenerlere ve tepeliğe bak.', 'Artık tek bir şey farklı. Rüzgâr dinince karar ver.'][n],
      5,
    );
  },
  sok(E) {
    for (const g of E.d.G) {
      if (g.m) {
        E.cikar(g.m);
        E.cikar(g.y);
      }
    }
    E.d.G = [];
  },
  /** yeni üç kapı: kahramanın baktığı yönde, bir yay üstünde */
  kur3(E) {
    const d = E.d,
      r = E.rnd,
      n = E.nokta,
      p = E.p;
    this.sok(E);
    // karşı kıyıya doğru
    d.yon = Math.atan2(d.o[0] - p.x, d.o[1] - p.z) + (r() - 0.5) * 0.3;
    const cx = p.x + S(d.yon) * 13,
      cz = p.z + C(d.yon) * 13,
      dogru = (r() * 3) | 0;
    for (let i = 0; i < 3; i++) {
      const o = { f: (r() * 4) | 0, c: (r() * 3) | 0, n: 1 + ((r() * 3) | 0), t: r() < 0.5 ? 1 : 0 },
        q = { ...o };
      let yok = 0,
        ters = 0;
      if (i !== dogru) {
        // serabın kusuru: ilk bölümde apaçık, sonda ince
        const k = r();
        if (n === 0) {
          if (k < 0.5) yok = 1;
          else {
            q.f = (o.f + 2) % 4;
            q.c = (o.c + 1) % 3;
          }
        } else if (n === 1) {
          if (k < 0.34) q.f = (o.f + 1 + ((r() * 3) | 0)) % 4;
          else if (k < 0.67) q.n = 1 + (o.n % 3);
          else {
            q.t = 1 - o.t;
            q.c = (o.c + 1) % 3;
          }
        } else if (k < 0.3) q.n = 1 + (o.n % 3);
        else if (k < 0.55) q.t = 1 - o.t;
        else if (k < 0.8) q.c = (o.c + 1 + ((r() * 2) | 0)) % 3;
        else ters = 1;
      }
      const y = (i - 1) * 6.2,
        g = {
          i,
          dogru: i === dogru,
          x: cx + C(d.yon) * y - S(d.yon) * Math.abs(i - 1) * 1.2,
          z: cz - S(d.yon) * y - C(d.yon) * Math.abs(i - 1) * 1.2,
          a: d.yon + PI,
          yok,
          ters,
          f: r() * 6,
        };
      if (!E.hizli) {
        g.m = E.esya(kapiGeo(o), g.x, g.z, { y: d.y, ry: g.a });
        g.y = E.kat(new Yansima(kapiGeo(q).build(), d.y));
        g.y.visible = !yok;
      }
      d.G.push(g);
    }
    d.no = (d.no || 0) + 1;
    d.gor = 0;
  },
  kare(E, dt) {
    const d = E.d,
      p = E.p;
    E.kk.yaw = d.yon + PI;
    E.can -= dt / (E.m(100, 48, 42) * (E.yk ? 1.25 : 1));
    if (E.can <= 0) {
      E.can = 0;
      return E.yenil('Güneş seni yordu. Önce yansımalara bak, farklı olanları ele.');
    }
    E.sayac = `${d.tur} / 3`;
    // rüzgâr aynayı bulandırır
    d.es -= dt;
    if (d.es <= 0) {
      if (d.bul) {
        d.bul = 0;
        d.es = E.m(9, 5.5, 4.6) + E.rnd() * 2;
      } else {
        d.bul = 1;
        d.es = E.m(1.4, 2.2, 2.6);
        E.ses('yel', { g: 0.6 });
        E.soyle('Ayna bulandı', 'u');
      }
    }
    if (!d.bul) d.gor += dt;
    for (const g of d.G) {
      const dx = p.x - g.x,
        dz = p.z - g.z,
        i = -(dx * S(g.a) + dz * C(g.a)),
        w = Math.abs(dx * C(g.a) - dz * S(g.a));
      if (i < -0.1 || i > 1.4 || w > 1.5) continue;
      if (g.dogru) {
        d.tur++;
        E.soyle('Gerçek kapı!', 'i');
        E.ses('isilti');
        E.iyi(E.m(0.35, 0.24, 0.2));
        E.fx({ kind: 'star', n: 36, p: V(g.x, d.y + 1.4, g.z), r: 1, sp: [1, 4], c: ['#ffe9a0', '#bff6ff'], s: [0.25, 0.7], life: 1 });
        if (d.tur >= 3) {
          E.sayac = '';
          this.sok(E);
          if (E.nokta >= 2) return E.basar();
          E.araNokta();
          this.basla(E, E.nokta);
          return;
        }
      } else {
        E.yanlisYap();
        E.soyle('Serapmış!', 'k');
        E.fx({ kind: 'smoke', n: 40, p: V(g.x, d.y + 1.3, g.z), r: 1.4, sp: [0.5, 2.4], c: ['#f0dcb4', '#e0c08a'], s: 0.6, s1: 1.8, life: 1.3, a: 0.6, add: false });
        E.hasar(E.m(0.12, 0.3, 0.34), 'Seraplar seni yordu. Yansıma bir şeyde bile farklıysa o kapı gerçek değildir.');
        if (!E.on) return;
      }
      E.kilit = 0.5;
      this.kur3(E);
      return;
    }
    // aynanın dışına çıkma
    const ox = p.x - d.o[0],
      oz = p.z - d.o[1],
      q = hyp(ox, oz);
    if (q > 14) {
      p.x = d.o[0] + (ox / q) * 14;
      p.z = d.o[1] + (oz / q) * 14;
    }
  },
  sil(E) {
    delete E.W.height;
  },
  hep(E, dt) {
    if (E.hizli) return;
    const d = E.d,
      t = E.zaman,
      p = E.p;
    d.bk = (d.bk || 0) + ((d.bul ? 1 : 0) - (d.bk || 0)) * Math.min(1, dt * 4);
    for (const g of d.G) {
      g.y.material.opacity = 0.62 * (1 - d.bk);
      if (g.y.visible) g.y.yaz(g.x, g.z, g.a, g.ters ? 0.45 : 0, 0.12 + d.bk * 0.9, t);
    }
    d.r.ayar(d.yon + 1.3, d.bul ? 0.9 : 0, 13);
    d.r.kare(dt, p.x, p.y, p.z);
  },
});
