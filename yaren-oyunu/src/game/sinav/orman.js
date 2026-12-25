// Kayıp fener · Ateşböceklerinin İzi: ateşböcekleri yolu bir kez gösterir, sonra söner. Yolu aklında tutup karanlıkta yürü,
// yolu kesen köklerin üstünden zıpla
import { Geo } from '../../world/kit.js';
import { sinavEkle } from './cekirdek.js';
import { V } from './arac.js';
import { rota, yakinYer, yolYer, yolda } from './yol.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot;
/** durak noktaları: patikadan fenere, kıvrıla kıvrıla */
const DUR = [
  [
    [-1, 25],
    [-13, 29],
    [-17, 38],
    [-6, 36],
  ],
  [
    [-6, 36],
    [2, 29],
    [13, 27],
    [15, 36],
    [7, 36],
  ],
  [
    [7, 36],
    [16, 42],
    [22, 34],
    [28, 26],
    [14, 22],
  ],
  [
    [14, 22],
    [5, 28],
    [-6, 24],
    [-14, 31],
    [-8, 40],
    [0, 38],
  ],
];
export const kokGeo = () => {
  const g = new Geo();
  for (let j = 0; j < 3; j++) {
    let a = null;
    for (let i = 0; i <= 8; i++) {
      const x = (i / 8 - 0.5) * 4.4,
        p = [x, 0.05 + S((i / 8) * PI) * (0.34 - j * 0.07) + S(i * 2 + j) * 0.05, (j - 1) * 0.22 + S(i * 1.3 + j * 2) * 0.14];
      if (a) g.rod(a, p, 0.13 - j * 0.02, 0.13 - j * 0.02, 6, j ? '#7a5638' : '#8c6442');
      a = p;
    }
  }
  for (const x of [-1.5, 0.2, 1.4]) g.blob(x, 0.42, 0.1, [0.13, 0.08, 0.13], '#9ff0c8', { em: 0.9, am: 0, seg: 7 });
  return g;
};
sinavEkle('f_orman', {
  z: 'orman',
  ad: 'Ateşböceklerinin İzi',
  ic: 'yaprak',
  ara: 4,
  sure: 120,
  hata: 2,
  canAd: 'Işık',
  soz: ['Koca Ağaç uyurken orman yol göstermez. Yalnız ateşböcekleri, onlar da bir kez.', 'Gözünle değil, ayağınla hatırla. Kökleri de incitme, üstlerinden atla.'],
  nasil: [
    ['yaprak', 'Ateşböcekleri yolu bir kez çizer: dikkatle izle, aklında tut.'],
    ['iz', 'Sönünce aynı yoldan yürü. Yoldan çıkarsan dikenler ışığını kemirir.'],
    ['yukari', 'Yolu kesen köklere gelince ZIPLA.'],
  ],
  yar: { el: ['yaprak', 'isik'], iyi: 'ateşböcekleri yolda ara ara göz kırpar' },
  sonuk: 'Yolunu yitirdin...',
  basari: 'Orman seni tanıdı!',
  kur(E) {
    const d = E.d,
      W = E.W;
    d.L = DUR.map(q => {
      const p = q.map(([x, z]) => yakinYer(W, x, z, 0.9, 4)),
        f = E.rnd() * 9;
      return rota(W, p, { r: 0.75, buda: 1.8, bedel: (x, z) => 1.6 + 1.6 * S(x * 0.55 + f) * C(z * 0.5 - f) });
    });
    // kökler: yolun açık yerlerine, yola dik
    d.K = d.L.map((L, i) => {
      const T = L[L.length - 1][2],
        n = [2, 3, 3, 4][i],
        R = [];
      for (let k = 0; k < n; k++) {
        const u = T * ((k + 0.75 + (E.rnd() - 0.5) * 0.3) / (n + 0.5)),
          q = yolda(L, u);
        const o = { u, x: q[0], z: q[1], a: q[2] };
        if (!E.hizli) o.m = E.esya(kokGeo(), o.x, o.z, { ry: o.a });
        R.push(o);
      }
      return R;
    });
    d.B = E.hizli
      ? []
      : Array.from({ length: 52 }, () => {
          const b = E.parilti('#e8f08a', 0.7, 0, -20, 0);
          b.renderOrder = 20;
          return b;
        });
    d.n0 = 0;
    E.vmax = 4.2;
    E.saat = 0;
  },
  basla(E, n) {
    const d = E.d,
      L = (d.l = d.L[n]),
      q = yolda(L, 0);
    d.T = L[L.length - 1][2];
    d.u = 0;
    d.yi = -1;
    d.iyi = 0;
    d.f = 'goster';
    d.t = 0;
    d.sure = E.m(6.5, 4.4, 3.8) + n * 0.9;
    d.geri = 0;
    for (const k of d.K[n]) k.ok = 0;
    E.renk = 4;
    E.yer(q[0], q[1], q[2]);
    // yol gösterilirken kamera tepeden bakar
    let x = 0,
      z = 0;
    for (const p of L) {
      x += p[0] / L.length;
      z += p[1] / L.length;
    }
    d.o = [x, z];
    E.meydan(d.o, { d: 25 + n * 3, pitch: 1.05, yaw: 0, iz: 0 });
    E.tus(null);
    E.yaz(
      [
        'İzle! Ateşböcekleri yolu çiziyor.',
        'Yol uzadı. Dönüşleri aklında tut.',
        'Ağaçların arasından dolanıyor. Gözünü ayırma.',
        'Son yol en dolambaçlısı. Derin bir nefes al.',
      ][n],
      5,
    );
  },
  kare(E, dt) {
    const d = E.d,
      p = E.p,
      L = d.l;
    d.t += dt;
    if (d.f === 'goster') {
      E.mod = 'izle';
      E.sayac = 'İzle';
      if (d.t > d.sure + 1.1) {
        d.f = 'yuru';
        d.t = 0;
        E.mod = 'yuru';
        E.sayac = '';
        E.md = null;
        E.F.camFix = null;
        E.kk = { yaw: 0, pitch: 0.78, d: 10.5 };
        E.F.cam.yaw = 0;
        if (E.ayak) E.ayak.visible = false;
        E.soyle('Şimdi sen!', 'i');
        E.ses('kacti', { g: 0.4 });
        E.tus('Zıpla', 'yukari');
      }
      return;
    }
    const y = yolYer(L, p.x, p.z, d.yi);
    d.yi = y.i;
    // en yakın parçaya dik uzaklık
    const q = yolda(L, y.u),
      sap = (d.sap = Math.abs((p.x - q[0]) * C(q[2]) - (p.z - q[1]) * S(q[2])) * (y.d < 3 ? 1 : 0) + (y.d < 3 ? 0 : y.d)),
      pay = E.m(2.4, 1.46, 1.35);
    d.u = y.u;
    E.can -= dt / E.m(140, 75, 62);
    if (sap > pay) {
      if (!d.dis) {
        E.yanlisYap();
        E.soyle('Dikenler!', 'k');
        E.ses('hayir');
        E.vur();
      }
      d.dis = 1;
      E.can -= dt * E.m(0.12, 0.36, 0.42);
      E.vk = 0.7;
      if (sap > pay + 3 || (d.dt = (d.dt || 0) + dt) > 3.2) {
        // çok uzaklaştı: ateşböcekleri son sağlam yere geri getirir
        const g = yolda(L, d.iyi);
        d.dt = 0;
        d.dis = 0;
        d.yi = -1;
        E.can -= E.m(0.05, 0.12, 0.15);
        E.yer(g[0], g[1], g[2]);
        E.F.cam.yaw = 0;
        E.soyle('Ateşböcekleri seni geri getirdi', 'u');
        d.goz = E.zaman + 1.4;
      }
    } else {
      d.dis = 0;
      d.dt = 0;
      E.vk = 1;
      if (y.u > d.iyi && y.u < d.iyi + 6) d.iyi = y.u;
    }
    if (E.can <= 0) {
      E.can = 0;
      return E.yenil('Karanlıkta yol kayboldu. Dönüşleri say: önce sola mı, sağa mı?');
    }
    // zıplama ve kökler
    if (E.basildi) E.zipla(4.9);
    for (const k of d.K[E.nokta]) {
      if (k.ok) continue;
      const dx = p.x - k.x,
        dz = p.z - k.z,
        i = dx * S(k.a) + dz * C(k.a),
        w = Math.abs(dx * C(k.a) - dz * S(k.a));
      if (Math.abs(i) < 0.4 && w < 2.3) {
        if (E.yz > 0.28) {
          k.ok = 1;
          E.ses('iyi', { g: 0.5 });
          E.iyi(0.05);
        } else if (E.yz <= 0.05 && E.F.spd > 0.5) {
          k.ok = 1;
          E.kilit = 0.8;
          E.F.spd = 0;
          E.yanlisYap();
          E.soyle('Takıldın!', 'k');
          E.kahraman('hurt');
          E.hasar(E.m(0.06, 0.16, 0.2), 'Köklere takıla takıla ışığın söndü. Yaklaşınca zıpla.');
          if (!E.on) return;
        }
      }
    }
    if (d.u > d.T - 1.5 && y.d < 2.4) {
      if (E.nokta >= 3) return E.basar();
      E.araNokta();
      this.basla(E, E.nokta);
    }
  },
  hep(E, dt) {
    if (E.hizli) return;
    const d = E.d,
      t = E.zaman,
      L = d.l,
      n = d.B.length,
      W = E.W;
    E.renk = d.f === 'goster' ? 4 : 2.6 + E.can * 3;
    if (d.f !== 'goster') E.alevKare(dt, '#e8f08a');
    const kirp = d.goz > t || (E.yk && d.f === 'yuru' && t % 6.5 < 0.9) || E.z < 0.7;
    // yol gösterilirken ışıklar dalların arkasından da görünür
    const on = d.f !== 'goster';
    if (d.B[0].material.depthTest !== on) for (const b of d.B) b.material.depthTest = on;
    d.B.forEach((b, i) => {
      const u = (i / (n - 1)) * d.T,
        q = yolda(L, u);
      let a = 0;
      if (d.f === 'goster') {
        const k = (d.t / d.sure) * 1.05 - i / n;
        a = k > 0 ? Math.min(1, k * 8) * (d.t > d.sure ? Math.max(0, 1 - (d.t - d.sure) / 1.1) : 1) : 0;
      } else if (kirp && u > d.u && u < d.u + 5) a = 0.85;
      else if (u > d.T - 0.5) a = 1;
      b.material.opacity += (a - b.material.opacity) * Math.min(1, dt * 8);
      b.visible = b.material.opacity > 0.02;
      if (b.visible) {
        b.position.set(q[0] + S(t * 2 + i * 1.7) * 0.18, W.height(q[0], q[1]) + 0.7 + S(t * 3 + i) * 0.16, q[1] + C(t * 2.3 + i) * 0.18);
        b.scale.setScalar((u > d.T - 0.5 ? 2.4 : d.f === 'goster' ? 1.7 : 0.8) + S(t * 9 + i * 2) * 0.12);
      }
    });
    for (const k of d.K[E.nokta]) k.m.visible = true;
  },
});
