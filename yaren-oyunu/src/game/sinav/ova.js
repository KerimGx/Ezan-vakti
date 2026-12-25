// Birinci fener · Rüzgârı Dizginle: alevi üç değirmenin arasından kuleye taşı. Esinti gelmeden önce rüzgâr çizgileri ve ok görünür:
// ya rüzgâra sırtını dönüp siper alırsın ya da saman yığınının, değirmenin rüzgâr gölgesine girersin
import { balya } from '../../world/props2.js';
import { sinavEkle } from './cekirdek.js';
import { V } from './arac.js';
import { rota, yolYer, yolda, yakinYer } from './yol.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot;
const DUR = [
  [-33, 9],
  [31, 15.5],
  [36, -19.5],
  [2.4, -38.2],
];
const ARA = [[[4.6, 4.7]], [[33, -2]], [[8, -24]]];
/** iki açı arasındaki fark (0..PI) */
const fark = (a, b) => Math.abs(((((a - b + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI);
sinavEkle('f_ova', {
  z: 'ova',
  ad: 'Rüzgârı Dizginle',
  ic: 'yel',
  muz: 'sinav',
  ara: 3,
  sure: 105,
  hata: 1,
  soz: [
    'Fenerin ateşi ovanın öbür ucunda yanıyor. Onu üç değirmenin arasından kuleye sen taşıyacaksın.',
    'Rüzgâr kötü değildir, yalnızca acelecidir. Çizgilerini gör, sırtını dön, alevini koru.',
  ],
  nasil: [
    ['fener', 'Yerdeki okları izle, alevi kuleye ulaştır.'],
    ['yel', 'Çizgiler belirince SİPER düğmesini basılı tut ve rüzgârın estiği yöne dön: sırtın rüzgâra gelsin.'],
    ['kalkan', 'Saman yığınlarının ardındaki yeşil gölgede rüzgâr sana dokunamaz.'],
  ],
  yar: { el: ['yel'], iyi: 'esintiler daha hafif eser' },
  sonuk: 'Alev söndü...',
  basari: 'Alev kuleye vardı!',
  kur(E) {
    const W = E.W,
      d = E.d;
    d.K = DUR.map(q => yakinYer(W, ...q, 0.8));
    d.L = ARA.map((a, i) => rota(W, [d.K[i], ...a, d.K[i + 1]], { r: 0.75 }));
    // yol boyunca saman yığınları: rüzgâr gölgesi
    d.O = [];
    d.L.forEach((L, i) => {
      const T = L[L.length - 1][2],
        n = [4, 3, 3][i];
      for (let k = 0; k < n; k++) {
        const u = ((k + 0.7) / (n + 0.4)) * T,
          q = yolda(L, u),
          s = (k + i) % 2 ? 1 : -1,
          [x, z] = yakinYer(W, q[0] + C(q[2]) * 2.3 * s, q[1] - S(q[2]) * 2.3 * s, 1.1, 2.5),
          y = yolYer(L, x, z);
        if (y.d < 1.5 || d.O.some(o => hyp(o.x - x, o.z - z) < 5)) continue;
        d.O.push({ x, z, r: 0.95, i });
        if (!E.hizli) {
          E.esya(balya(), x, z, { ry: q[2] + 0.4, s: 1.15 });
          E.esya(balya(), x + 0.2, z + 0.1, { ry: q[2] + 1.2, s: 0.8, dy: 1.15 });
        }
        E.engel(x, z, 0.85);
      }
    });
    for (const m of W.mills) d.O.push({ x: m.x, z: m.z, r: 2.3, i: -1 });
    for (const o of d.O) if (!E.hizli) o.g = E.daire(1.7, '#8affa8', { a: 0 });
    d.ok = E.hizli ? null : E.ok(2.1, '#bff6ff', { a: 0 });
    d.r = E.ruzgar(30);
    d.H = [];
    E.saat = 16.5;
  },
  basla(E, n) {
    const d = E.d,
      L = (d.l = d.L[n]),
      q = yolda(L, 0);
    if (!E.izler) E.izKur(L);
    E.izL = L;
    for (const o of E.izler) o.du = null;
    E.vmax = 3.9;
    E.yer(q[0], q[1], q[2]);
    d.u = 0;
    d.yi = -1;
    d.e = 'sakin';
    d.t = n ? 2.4 : 3.2;
    d.sayi = 0;
    d.k = 0;
    // ikinci bölümden sonra toz hortumları yolu keser
    for (const h of d.H) h.o && E.cikar(h.o);
    d.H = [];
    const T = L[L.length - 1][2];
    for (let i = 0; i < [0, 2, 3][n]; i++) {
      const p = yolda(L, T * [0.42, 0.72, 0.9][i]);
      d.H.push({ x: p[0], z: p[1], a: p[2] + PI / 2, f: E.rnd() * 6, o: E.hizli ? null : E.halka(0.95, '#ffcf8a', { a: 0.5, w: 0.3 }) });
    }
    E.kk.d = 9;
    E.kk.pitch = 0.56;
    E.kamYol(0);
    E.tus('Siper', 'kalkan');
    E.yaz(
      n === 0 ? 'Okları izle. Rüzgâr çizgilerini görünce siper al!' : n === 1 ? 'Rüzgâr artık çift eser. Toz hortumlarına da dikkat!' : 'Son düzlük! Kule tam karşında.',
      5,
    );
  },
  kare(E, dt) {
    const d = E.d,
      p = E.p,
      L = d.l,
      y = yolYer(L, p.x, p.z, d.yi);
    d.yi = y.i;
    d.u = y.u;
    E.can = Math.max(0.02, E.can - dt * 0.006);
    // siper duruşu
    const sip = E.basili;
    E.yalnizDon = sip;
    if (sip && !d.sip0) {
      E.kahraman('guard');
      E.ses('tik');
    }
    d.sip0 = sip;
    // rüzgâr düzeni: sakin → uyarı → esinti (sonraki bölümlerde yön değiştiren ikinci esinti)
    d.t -= dt;
    const uyar = E.m(2.1, 1.45, 1.1) + (E.yk ? 0.25 : 0),
      golge = d.e === 'sakin' ? null : d.O.find(o => golgede(o, p, d.yon));
    if (d.e === 'sakin') {
      if (d.t <= 0) {
        d.yon = yolda(L, d.u + 4)[2] + [PI, PI / 2, -PI / 2, PI * 0.8, -PI * 0.8][(E.rnd() * 5) | 0] + (E.rnd() - 0.5) * 0.5;
        d.e = 'uyari';
        d.t = uyar;
        d.zar = 0;
        E.ses('yel', { g: 0.4, r: 1.3 });
        for (const o of d.O)
          if (o.g) {
            o.g.visible = hyp(o.x - p.x, o.z - p.z) < 22;
            if (o.g.visible) o.g.koy(o.x + S(d.yon) * (o.r + 1.2), o.z + C(d.yon) * (o.r + 1.2));
          }
      }
    } else if (d.e === 'uyari') {
      if (d.t <= 0) {
        d.e = 'es';
        d.t = d.es = E.m(1.2, 1.7, 2);
        E.ses('ruzgar_es');
      }
    } else {
      const kor = golge || (sip && fark(E.F.ry, d.yon) < E.m(1.6, 1.15, 0.95));
      if (!kor) {
        const k = E.m(0.24, 0.42, 0.55) * (E.yk ? 0.65 : 1) * dt;
        d.zar += k;
        E.can -= k;
        E.it(S(d.yon) * 1.5 * dt, C(d.yon) * 1.5 * dt);
        if (!d.vur) {
          d.vur = 1;
          E.vur();
          E.soyle(sip ? 'Sırtını rüzgâra dön!' : 'Siper al!', 'k');
        }
        if (E.can <= 0) {
          E.can = 0;
          return E.yenil(sip ? 'Alev rüzgâra karşı kaldı. Okun gösterdiği yöne dönüp siper al.' : 'Rüzgâr alevi üfledi. Çizgileri görünce SİPER düğmesini basılı tut.');
        }
      }
      if (d.t <= 0) {
        if (d.zar < 0.05) {
          E.soyle(golge ? 'Rüzgâr gölgesi!' : 'Güzel siper!', 'i');
          E.iyi(0.05);
          E.ses('iyi', { g: 0.6 });
        } else E.yanlisYap(d.zar > 0.2 ? 1 : 0);
        d.vur = 0;
        d.sayi++;
        // ardışık esinti
        if (d.k < (E.nokta ? 1 : 0) && E.rnd() < E.m(0.35, 0.65, 0.85)) {
          d.k++;
          d.yon += (E.rnd() < 0.5 ? -1 : 1) * (1.1 + E.rnd() * 1.2);
          d.e = 'uyari';
          d.t = uyar * 0.72;
          d.zar = 0;
          E.soyle('Yön değişti!', 'u');
          for (const o of d.O) if (o.g?.visible) o.g.koy(o.x + S(d.yon) * (o.r + 1.2), o.z + C(d.yon) * (o.r + 1.2));
        } else {
          d.k = 0;
          d.e = 'sakin';
          d.t = E.m(3.6, 2.7, 2.2) + E.rnd() * 1.2;
        }
      }
    }
    // toz hortumları yolun iki yanı arasında gidip gelir
    for (const h of d.H) {
      h.f += dt * E.m(0.8, 1.15, 1.4);
      const x = h.x + S(h.a) * S(h.f) * 3.4,
        z = h.z + C(h.a) * S(h.f) * 3.4;
      h.X = x;
      h.Z = z;
      h.o?.koy(x, z);
      const q = V(x, E.W.height(x, z), z);
      for (let i = 0; i < 2 && !E.hizli; i++) {
        const t = E.zaman * 9 + i * 3.1,
          r = 0.25 + ((E.zaman * 1.7) % 1) * 0.6;
        E.fx({
          kind: 'smoke',
          p: V(x + S(t) * r, q.y + r * 2.6, z + C(t) * r),
          v: [0, 1.2, 0],
          c: ['#e8c890', '#cfa868'],
          s: 0.35,
          s1: 0.8,
          life: 0.55,
          a: 0.55,
          add: false,
        });
      }
      if (hyp(x - p.x, z - p.z) < 1.05 && !(h.bek > E.zaman)) {
        h.bek = E.zaman + 1.6;
        E.yanlisYap();
        E.soyle('Hortum!', 'k');
        E.hasar(E.m(0.12, 0.24, 0.32), 'Toz hortumu alevi savurdu. Geçmesini bekle, sonra yürü.');
        if (!E.on) return;
      }
    }
    if (d.u > L[L.length - 1][2] - 1.6 && y.d < 3) {
      if (E.nokta >= 2) return E.basar();
      E.araNokta();
      this.basla(E, E.nokta);
    }
  },
  hep(E, dt) {
    if (E.hizli) return;
    const d = E.d,
      p = E.p,
      u = d.e === 'uyari',
      e = d.e === 'es';
    E.alevKare(dt);
    E.yolIz(d.u);
    E.kamYol(d.u);
    d.r.ayar(d.yon || 0, e ? 1 : u ? 0.55 : 0, e ? 15 : 8);
    d.r.kare(dt, p.x, p.y, p.z);
    d.ok.material.opacity = u ? 0.5 + S(E.zaman * 12) * 0.25 : e ? 0.35 : 0;
    d.ok.visible = u || e;
    if (d.ok.visible) d.ok.koy(p.x + S(d.yon) * 1.6, p.z + C(d.yon) * 1.6, d.yon);
    for (const o of d.O) o.g.material.opacity = u || e ? 0.42 : 0;
  },
});
/** nokta, engelin rüzgâr gölgesinde mi? */
export function golgede(o, p, yon) {
  const x = p.x - o.x,
    z = p.z - o.z,
    i = x * S(yon) + z * C(yon),
    y = Math.abs(x * C(yon) - z * S(yon));
  return i > 0 && i < o.r + 2.9 && y < o.r + 0.35;
}
export { fark };
