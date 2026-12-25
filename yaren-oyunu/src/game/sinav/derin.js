// Derin Şehir · Sekiz Kat Işık: feneri sarmal sokaktan sekiz kat aşağı indir. Taş kapılar kimi kendi düzeninde döner,
// kimi çarkla açılıp hemen kapanır; hava bacalarının ışığı alevi besler, yuvarlanan taşlardan şerit değiştirerek kaçılır
import { Geo } from '../../world/kit.js';
import { sarmal, sarmalP } from '../../world/yeni/sekil.js';
import { sinavEkle } from './cekirdek.js';
import { V } from './arac.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot,
  kis = (x, a, b) => Math.max(a, Math.min(b, x));
/** bölüm başlangıç evreleri ve kapılar: t ritimli, c çarklı */
const BAS = [1.62, 1.03, 0.43],
  KAPI = [
    [1.5, 't'],
    [1.3, 'c'],
    [1.1, 't'],
    [0.92, 'c'],
    [0.72, 't'],
    [0.5, 'c'],
    [0.31, 't'],
    [0.1, 'c'],
  ],
  BACA = [1.41, 1.19, 0.82, 0.6, 0.21];
/** kat: hangi bölümde kaç kapı geçilmiş sayılır */
const KATB = [0, 3, 6];
/** o evrede bir turun uzunluğu (metre) */
const tur1 = p => 2 * PI * (9 + 6.5 * (p + 0.42));
/** sokağın aşağı inen yönü (dünya açısı) */
const asagi = p => {
  const a = sarmalP(p, 0.42),
    b = sarmalP(p - 0.006, 0.42);
  return Math.atan2(b[0] - a[0], b[1] - a[1]);
};
const tasGeo = R => {
  const g = new Geo(),
    t = new Geo();
  // yarım taş iki yana birden eklenir: iki yüzü de oymalı
  t.cyl(0, 0, 0, R, R, 0.28, 26, '#b9ada0', { top: '#cabfb2' });
  t.cyl(0, 0.28, 0, R * 0.8, R * 0.76, 0.07, 24, '#a3968a', { top: '#b7ab9e' });
  t.cyl(0, 0.33, 0, R * 0.22, R * 0.18, 0.14, 12, '#8f8276', { top: '#4a3f3a' });
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * PI * 2;
    t.box(S(a) * R * 0.48, 0.34, C(a) * R * 0.48, 0.1, 0.05, R * 0.44, '#8f8276', { ry: a });
    if (i % 2) t.blob(S(a) * R * 0.88, 0.3, C(a) * R * 0.88, 0.1, '#ffc46f', { em: 0.7, am: 0, seg: 6 });
  }
  g.add(t, { rx: PI / 2 });
  g.add(t, { rx: -PI / 2 });
  return g;
};
const carkGeo = () => {
  const g = new Geo();
  g.cyl(0, 0, 0, 0.24, 0.18, 0.95, 9, '#8f8074', { top: '#a4988c' });
  return g;
};
const kolGeo = () => {
  const g = new Geo();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * PI * 2;
    g.rod([0, 0, 0], [S(a) * 0.62, 0, C(a) * 0.62], 0.055, 0.05, 6, '#a8713f');
    g.blob(S(a) * 0.62, 0, C(a) * 0.62, 0.1, '#ffd15c', { seg: 7, am: 0, em: 0.3 });
  }
  g.blob(0, 0.03, 0, 0.17, '#6e4a30', { seg: 8, am: 0 });
  return g;
};
sinavEkle('f_derin', {
  z: 'derin',
  ad: 'Sekiz Kat Işık',
  ic: 'fener',
  ara: 3,
  sure: 120,
  hata: 2,
  canAd: 'Işık',
  soz: [
    'Bu şehir sekiz kat iner. Işık en alta kadar hiç yalnız inmemiştir; hep bir çocuk taşımıştır.',
    'Taş kapılarım kimseyi dinlemez. Kimi kendi bildiğince döner, kimini çarkından çevirirsin. Oyalanma!',
  ],
  nasil: [
    ['asagi', 'Sokağı aşağı izle. Dönüp duran taş kapı açılınca hemen geç.'],
    ['ayar', 'Kapalı kapının çarkında ÇEVİR düğmesini basılı tut, sonra kapanmadan koş.'],
    ['isik', 'Hava bacasının ışığından geç, alevin tazelensin. Yuvarlanan taşlardan şerit değiştirerek kaç.'],
  ],
  yar: { el: ['tas', 'isik'], iyi: 'çark daha çabuk döner' },
  sonuk: 'Işık derinlikte kayboldu...',
  basari: 'Sekiz kat da aydınlandı!',
  kur(E) {
    const d = E.d;
    d.sP = sarmalP;
    d.K = KAPI.map(([p, tur], i) => {
      const [x, z] = sarmalP(p, 0.42),
        k = { i, p, tur, x, z, a: asagi(p), k: 1, f: E.rnd() * 3, ac: 0 };
      if (tur === 'c') {
        const q = sarmalP(p + 6.4 / tur1(p), 0.16);
        k.cx = q[0];
        k.cz = q[1];
      }
      if (!E.hizli) {
        k.y = E.W.height(x, z);
        k.m = E.esya(tasGeo(2.15), x, z, { ry: k.a });
        if (tur === 'c') {
          k.g1 = E.esya(carkGeo(), k.cx, k.cz);
          k.g2 = E.esya(kolGeo(), k.cx, k.cz, { dy: 1.02 });
          k.h = E.halka(1.35, '#ffd15c', { a: 0.8, w: 0.16 });
          k.h.koy(k.cx, k.cz);
        }
      }
      return k;
    });
    d.B = BACA.map(p => {
      const [x, z] = sarmalP(p, 0.4),
        b = { p, x, z, al: 0 };
      if (!E.hizli) {
        const y = E.W.height(x, z);
        b.i = E.isin('#ffe9b8', 1.25, 0.24);
        b.i.ger(V(x, y, z), V(x + 1.5, y + 9, z - 1));
        b.d = E.daire(1.3, '#ffe9b8', { a: 0.5 });
        b.d.koy(x, z);
      }
      return b;
    });
    d.T = [];
    E.vmax = 4.7;
    E.kk = { yaw: 0, pitch: 0.52, d: 10, hiz: 2.6 };
    E.saat = null;
  },
  basla(E, n) {
    const d = E.d,
      p = BAS[n],
      q = sarmalP(p, 0.42);
    for (const t of d.T) if (t.m) E.cikar(t.m);
    d.T = [];
    d.tt = 2.5;
    d.p = p;
    for (const k of d.K) {
      k.gec = k.p > p;
      k.e = 1.05 / tur1(k.p);
      k.ac = 0;
      k.tam = 0;
    }
    for (const b of d.B) if (b.p < p) b.al = 0;
    this.kam(E, p);
    E.F.cam.yaw = E.kk.yaw;
    E.yer(q[0], q[1], asagi(p));
    E.tus(null);
    E.yaz(
      ['Işığı aşağı taşı. Önce kapının düzenini izle.', 'Dikkat, taşlar yokuş yukarı yuvarlanıyor! Kenara kaç.', 'Son iki kat. En derindeki fener ışığını bekliyor!'][n],
      5,
    );
  },
  /** kamera arkadan, çukurun yanından bakar */
  kam(E, p) {
    const a = asagi(Math.max(0.01, p - 0.045)) + PI,
      q = sarmalP(p, 0.42),
      i = sarmalP(p, 0),
      ic = Math.atan2(i[0] - q[0], i[1] - q[1]);
    let f = ic - a;
    f -= Math.round(f / (2 * PI)) * 2 * PI;
    E.kk.yaw = a + Math.sign(f) * 0.1;
  },
  kare(E, dt) {
    const d = E.d,
      P = E.p,
      n = E.nokta,
      t = E.zaman;
    let s = sarmal(P.x, P.z),
      p = s.p,
      w = s.w;
    // sokakta tut
    const y0 = BAS[n] + 0.02;
    if (w < 0.1 || w > 0.72 || p > y0) {
      p = Math.min(p, y0);
      w = kis(w, 0.1, 0.72);
      const q = sarmalP(p, w);
      P.x = q[0];
      P.z = q[1];
    }
    // çark
    let ck = null;
    for (const k of d.K) if (k.tur === 'c' && !k.gec && hyp(k.cx - P.x, k.cz - P.z) < 1.5) ck = k;
    E.tus(ck ? 'Çevir' : null, 'ayar');
    E.yalnizDon = !!(ck && E.basili);
    for (const k of d.K) {
      if (k.tur === 't') {
        // ritim: açık kal, kapan, bekle
        const A = E.m(2.8, 1.42, 1.32) - n * 0.08,
          K = E.m(1.2, 1.95, 2.15),
          u = (t + k.f) % (A + K);
        k.k = u < A ? Math.max(0, 1 - u / 0.35) : Math.min(1, (u - A) / 0.35);
        k.kal = u < A ? A - u : 0;
      } else {
        if (k === ck && E.basili) k.ac = Math.min(1, k.ac + (dt / E.m(1.3, 2, 2.3)) * (E.yk ? 1.3 : 1));
        else k.ac = Math.max(0, k.ac - dt / E.m(7, 4.15, 3.75));
        k.k = 1 - Math.min(1, k.ac * 1.25);
        if (k.ac >= 1 && !k.tam) {
          k.tam = 1;
          E.ses('nota2');
          E.soyle('Açıldı, koş!', 'i');
        }
        if (k.ac < 0.3) k.tam = 0;
      }
      if (k.gec) continue;
      // kapı kapalıyken geçilmez; arasında kalan geri itilir
      if (p < k.p + k.e) {
        if (k.k > 0.45) {
          const q = sarmalP(k.p + k.e * 1.03, w);
          if (d.p < k.p + k.e && !k.vur) {
            k.vur = 1;
            E.yanlisYap();
            E.soyle('Kapı kapandı!', 'k');
            E.hasar(E.m(0.06, 0.14, 0.16), 'Kapılar seni oyaladı. Taş dönmeye başlayınca hemen geç.');
            if (!E.on) return;
          }
          P.x = q[0];
          P.z = q[1];
          p = k.p + k.e * 1.03;
        } else if (p < k.p - k.e) {
          k.gec = 1;
          k.vur = 0;
          E.ses('fener', { g: 0.5 });
          E.soyle(`${k.i + 1}. kat`, 'i');
        }
      } else k.vur = 0;
    }
    d.p = p;
    d.w = w;
    this.kam(E, p);
    // hava bacaları
    for (const b of d.B)
      if (!b.al && Math.abs(b.p - p) < 0.02 && hyp(b.x - P.x, b.z - P.z) < 1.5) {
        b.al = 1;
        E.iyi(E.m(0.5, 0.38, 0.34));
        E.ses('isilti');
        E.soyle('Işık tazelendi', 'i');
      }
    E.can -= dt / E.m(110, 37, 34.5);
    if (E.can <= 0) {
      E.can = 0;
      return E.yenil('Alev derinde söndü. Kapıda beklerken kapının düzenini say, bacaların ışığına uğra.');
    }
    // yuvarlanan taşlar: aşağıdan yukarı, iç ya da dış şeritte
    if (n > 0 && (d.tt -= dt) <= 0) {
      d.tt = E.m(4.4, 2.5, 2.1) + E.rnd() * 1.1;
      const o = { p: p - 0.125, w: E.rnd() < 0.5 ? 0.22 : 0.58, h: E.m(0.024, 0.036, 0.04) };
      if (o.p > 0.02) {
        if (!E.hizli) {
          o.m = E.esya(
            new Geo().blob(0, 0, 0, 0.78, '#b9ada0', { c2: '#8f8074', seg: 11, rows: 8, am: 0.1 }).rod([-0.8, 0, 0], [0.8, 0, 0], 0.16, 0.16, 8, '#6f6258'),
            0,
            0,
          );
          o.g = E.daire(0.9, '#ff7a5a', { a: 0.4 });
        }
        d.T.push(o);
        E.ses('kir', { g: 0.35 });
      }
    }
    for (const o of [...d.T]) {
      o.p += o.h * dt;
      const q = sarmalP(o.p, o.w),
        u = hyp(q[0] - P.x, q[1] - P.z);
      o.x = q[0];
      o.z = q[1];
      if (!o.vur && u < 1.12) {
        o.vur = 1;
        E.yanlisYap();
        E.soyle('Taş çarptı!', 'k');
        E.kahraman('hurt');
        E.kilit = 0.55;
        const g = sarmalP(Math.min(y0, p + 0.018), w);
        P.x = g[0];
        P.z = g[1];
        E.hasar(E.m(0.1, 0.24, 0.27), 'Taşlar ışığını hırpaladı. Taş hangi şeritten geliyorsa öbürüne geç.');
        if (!E.on) return;
      }
      if (o.p > p + 0.05 || o.p > y0 + 0.03) {
        d.T.splice(d.T.indexOf(o), 1);
        if (o.m) {
          E.cikar(o.m);
          E.cikar(o.g);
        }
      }
    }
    const kat = d.K.filter(k => k.gec).length;
    E.sayac = `${kat} / 8 kat`;
    if (n < 2 && kat >= KATB[n + 1] && p < BAS[n + 1]) {
      E.araNokta();
      this.basla(E, E.nokta);
    } else if (n === 2 && kat >= 8 && p < 0.045) E.basar();
  },
  hep(E, dt) {
    if (E.hizli) return;
    const d = E.d,
      t = E.zaman;
    E.alevKare(dt);
    for (const k of d.K) {
      const o = (1 - k.k) * 4.3;
      // dış duvara doğru yuvarlanır
      const q = sarmalP(k.p, 0.9),
        ux = q[0] - k.x,
        uz = q[1] - k.z,
        L = hyp(ux, uz) || 1;
      k.m.position.set(k.x + (ux / L) * o, k.y + 1.95, k.z + (uz / L) * o);
      k.m.rotation.z = o / 2.15;
      if (k.h) {
        k.h.visible = !k.gec;
        k.h.material.opacity = 0.55 + S(t * 6) * 0.3;
        k.g2.rotation.y = k.ac * 9;
      }
    }
    for (const b of d.B) {
      b.i.material.opacity = b.al ? 0.06 : 0.2 + S(t * 2 + b.p * 9) * 0.05;
      b.d.material.opacity = b.al ? 0.1 : 0.5;
    }
    for (const o of d.T) {
      if (!o.m || o.x == null) continue;
      o.m.position.set(o.x, E.W.height(o.x, o.z) + 0.75, o.z);
      o.m.rotation.set(-t * 4.2, asagi(o.p), 0, 'YXZ');
      o.g.koy(o.x, o.z);
    }
  },
});
