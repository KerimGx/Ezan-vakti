// Beşinci fener · Tipide Üç Ateş: üç ateşi odunla besle, tipi dalgasında ateş başına ya da kar duvarının ardına sığın.
// Ayaz cinleri ateşi üflemeye gelir; fenerinle yaklaşınca dağılırlar
import { brazier, rock } from '../../world/props.js';
import { kutuk } from '../../world/props2.js';
import { sinavEkle } from './cekirdek.js';
import { V } from './arac.js';
import { alanBul, yakinYer } from './yol.js';
import { golgede } from './ova.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot;
sinavEkle('f_doruk', {
  z: 'doruk',
  ad: 'Tipide Üç Ateş',
  ic: 'buz',
  ara: 3,
  sure: 118,
  hata: 3,
  canAd: 'Isı',
  soz: ['Zirvenin feneri üç ateşten birden tutuşur. Üçü de sönmeden tipiyi atlatmalısın.', 'Üşüdüğünü söylemek ayıp değil. Ateşin yanına otur, sonra yeniden koş.'],
  nasil: [
    ['koz', 'Ortadaki yığından odun al, sönmeye yüz tutan ateşe at. Üç ateş de yanık kalsın.'],
    ['buz', 'Tipi gelince ateş başına ya da kar duvarının ardına sığın, yoksa ısın hızla düşer.'],
    ['golge', 'Ayaz cinleri ateşi söndürmeye gelir; üstlerine koşarsan dağılırlar.'],
  ],
  yar: { el: ['koz', 'buz'], iyi: 'tipi seni daha az üşütür' },
  sonuk: 'Çok üşüdün...',
  basari: 'Üç ateş zirveyi aydınlattı!',
  kur(E) {
    const d = E.d,
      W = E.W,
      [ox, oz] = (d.o = alanBul(W, 6, -13, 9, 8));
    d.A = [0, 1, 2].map(i => {
      const a = (i / 3) * 2 * PI,
        [x, z] = yakinYer(W, ox + S(a) * 8, oz + C(a) * 8, 1, 3),
        f = { i, x, z, y: W.height(x, z), k: 1 };
      E.engel(x, z, 0.55);
      if (!E.hizli) {
        E.esya(brazier(0), x, z, { s: 1.3 });
        f.g = E.parilti('#ff9a3a', 3, x, f.y + 1.7, z);
        f.h = E.halka(2.2, '#ffb45a', { a: 0.5 });
        f.h.koy(x, z);
      }
      return f;
    });
    d.O = [0, 1, 2].map(i => {
      const a = (i / 3) * 2 * PI + PI / 3,
        [x, z] = yakinYer(W, ox + S(a) * 5.2, oz + C(a) * 5.2, 1.3, 3);
      E.engel(x, z, 1.1);
      if (!E.hizli) {
        E.esya(rock(i, '#f4f8ff', '#bcd0e8'), x, z, { s: 1.7, ry: a });
        E.esya(rock(i + 1, '#ffffff', '#c8d8ee'), x + C(a) * 1.1, z - S(a) * 1.1, { s: 1.15 });
      }
      const o = { x, z, r: 1.35 };
      if (!E.hizli) o.g = E.daire(1.9, '#8affe0', { a: 0 });
      return o;
    });
    if (!E.hizli)
      for (let i = 0; i < 5; i++) E.esya(kutuk(i), ox + S(i * 1.4) * 0.5 * (i > 2 ? 0.4 : 1), oz + C(i * 1.4) * 0.5, { ry: i * 1.1, s: 0.42, dy: i > 2 ? 0.4 : 0.05 });
    d.oh = E.hizli ? null : E.halka(1.7, '#e8c890', { a: 0.6 });
    d.oh?.koy(ox, oz);
    d.r = E.ruzgar(34, '#ffffff');
    d.Q = [];
    E.vmax = 5.2;
    d.odun = 0;
    E.saat = 20.4;
  },
  basla(E, n) {
    const d = E.d;
    for (const f of d.A) f.k = 0.62 + E.rnd() * 0.25;
    for (const q of d.Q) q.g && E.cikar(q.g);
    d.Q = [];
    d.odun = 2;
    d.e = 'sakin';
    d.t = 5;
    d.kal = E.kalan = E.m(26, 32, 36) + n * 4;
    d.cin = 6;
    E.yer(d.o[0], d.o[1] + 1.9, PI);
    E.meydan(d.o, { d: 20, pitch: 0.95, iz: 0.2 });
    E.yaz(['Odun al, ateşlere paylaştır. Üçü de yanık kalsın!', 'Tipi yön değiştiriyor, ayaz cinleri de yolda!', 'Gecenin en soğuk vakti. Dayan, az kaldı!'][n], 5);
  },
  kare(E, dt) {
    const d = E.d,
      p = E.p,
      n = E.nokta;
    d.kal -= dt;
    E.kalan = d.kal;
    // tipi: sakin → uyarı → eser
    d.t -= dt;
    if (d.t <= 0) {
      if (d.e === 'sakin') {
        d.e = 'uyari';
        d.t = E.m(2.4, 1.6, 1.3);
        d.yon = (d.yon ?? E.rnd() * 6.28) + (n ? 1.2 + E.rnd() * 3 : 0);
        E.soyle('Tipi geliyor!', 'u');
        E.ses('yel', { r: 0.8 });
        for (const o of d.O) o.g?.koy(o.x + S(d.yon) * 2.3, o.z + C(d.yon) * 2.3);
      } else if (d.e === 'uyari') {
        d.e = 'es';
        d.t = E.m(3, 4, 4.6);
        d.v0 = 0;
        E.ses('ruzgar_es');
      } else {
        d.e = 'sakin';
        d.t = E.m(8, 6, 5.2) + E.rnd() * 1.5;
        if (d.v0 > 1.6) E.yanlisYap();
      }
    }
    const es = d.e === 'es';
    let yak = null,
      u = 1e9;
    for (const f of d.A) {
      const k0 = f.k;
      f.k = Math.max(0, f.k - (dt / E.m(46, 26, 23.5)) * (es ? 1.6 : 1));
      if (k0 > 0 && !f.k) {
        E.yanlisYap();
        E.soyle('Bir ateş söndü!', 'k');
        E.ses('fener_son');
        E.hasar(E.m(0.15, 0.42, 0.44), 'Ateşler birer birer söndü. En zayıf yanana önce odun at.');
        if (!E.on) return;
      }
      const q = hyp(f.x - p.x, f.z - p.z);
      if (q < u) {
        u = q;
        yak = f;
      }
    }
    // ısı
    const isik = yak.k > 0.05 && u < 2.9,
      sip = d.O.some(o => golgede(o, p, d.yon));
    if (isik) E.iyi(dt * (es ? 0.1 : 0.16));
    else {
      const k = es ? (sip ? 0.02 : E.m(0.1, 0.2, 0.24) * (E.yk ? 0.7 : 1)) : E.m(0.008, 0.016, 0.02);
      if (es && !sip) d.v0 += dt;
      E.can -= k * dt;
    }
    E.vk = es && !sip && !isik ? 0.72 : 1;
    if (E.can <= 0) {
      E.can = 0;
      return E.yenil('Isın bitti. Tipi uyarısını görünce ateş başına ya da kar duvarının ardına koş.');
    }
    // odun
    const od = hyp(d.o[0] - p.x, d.o[1] - p.z) < 1.75;
    if (od && d.odun < 3 && !(d.at > E.zaman)) {
      d.at = E.zaman + 0.32;
      d.odun++;
      E.ses('topla', { g: 0.7 });
    }
    E.sayac = 'Odun ' + d.odun;
    d.yak = u < 2.3 ? yak : null;
    E.tus(d.yak && d.odun ? (yak.k ? 'Odun at' : 'Yak') : null, 'koz');
    if (E.basildi && d.yak && d.odun) {
      d.odun--;
      yak.k = Math.min(1, yak.k + E.m(0.55, 0.42, 0.38));
      E.kahraman('attack');
      E.ses('alev');
      E.fx({
        kind: 'flame',
        n: 16,
        p: V(yak.x, yak.y + 1.5, yak.z),
        r: 0.3,
        sp: [0.6, 2],
        v: [0, 1.6, 0],
        c: ['#fff0a8', '#ff9a3a', '#ff5a2a'],
        s: 0.5,
        s1: 0.06,
        life: 0.7,
      });
    }
    // ayaz cinleri
    if (n) {
      d.cin -= dt;
      if (d.cin <= 0 && d.Q.length < n) {
        d.cin = E.m(13, 8, 6.5);
        const h = d.A[(E.rnd() * 3) | 0],
          a = Math.atan2(h.x - d.o[0], h.z - d.o[1]) + (E.rnd() - 0.5) * 1.4;
        d.Q.push({ h, x: h.x + S(a) * 11, z: h.z + C(a) * 11, f: E.rnd() * 6, g: E.hizli ? null : E.parilti('#8fd8ff', 2.1, 0, 0, 0) });
        E.soyle('Ayaz cini!', 'u');
        E.ses('isilti', { r: 0.6, g: 0.6 });
      }
      for (const q of [...d.Q]) {
        const dx = q.h.x - q.x,
          dz = q.h.z - q.z,
          m = hyp(dx, dz) || 1,
          v = E.m(1.1, 1.7, 2);
        q.x += (dx / m) * v * dt;
        q.z += (dz / m) * v * dt;
        const kac = hyp(q.x - p.x, q.z - p.z) < 2;
        if (kac || m < 0.9) {
          if (kac) {
            E.iyi(0.06);
            E.ses('buz_kir');
            E.ses('iyi', { g: 0.5 });
          } else {
            q.h.k = Math.max(0.03, q.h.k - E.m(0.25, 0.4, 0.45));
            E.soyle('Ateşi üfledi!', 'k');
            E.ses('hayir');
          }
          E.fx({ kind: 'flake', n: 22, p: V(q.x, E.W.height(q.x, q.z) + 1, q.z), r: 0.3, sp: [1, 3], c: ['#e2f6ff', '#8fd8ff'], s: 0.24, life: 0.8 });
          q.g && E.cikar(q.g);
          d.Q.splice(d.Q.indexOf(q), 1);
        }
      }
    }
    if (d.kal <= 0) {
      E.kalan = null;
      E.sayac = '';
      if (n >= 2) return E.basar();
      E.araNokta();
      this.basla(E, E.nokta);
    }
  },
  hep(E, dt) {
    if (E.hizli) return;
    const d = E.d,
      p = E.p,
      t = E.zaman,
      u = d.e === 'uyari',
      e = d.e === 'es';
    for (const f of d.A) {
      f.g.scale.setScalar((0.5 + f.k * 3.4) * (0.94 + S(t * 13 + f.i) * 0.06));
      f.g.visible = f.k > 0;
      f.h.material.opacity = f.k < 0.3 ? 0.5 + S(t * 9) * 0.45 : 0.4;
      f.h.material.color.set(f.k < 0.3 ? '#ff5a4a' : '#ffb45a');
      if (f.k > 0 && Math.random() < dt * (10 + f.k * 34))
        E.fx({
          kind: 'flame',
          p: V(f.x, f.y + 1.35, f.z),
          r: 0.22,
          v: e ? [S(d.yon) * 2, 1.2, C(d.yon) * 2] : [0, 1.5 + f.k, 0],
          c: ['#fff0a8', '#ff9a3a', '#ff5a2a'],
          s: 0.25 + f.k * 0.55,
          s1: 0.05,
          life: 0.6,
        });
    }
    d.r.ayar(d.yon || 0, e ? 1 : u ? 0.45 : 0, e ? 17 : 9);
    d.r.kare(dt, p.x, p.y, p.z);
    for (const o of d.O) o.g.material.opacity = u || e ? 0.4 : 0;
    if (e || Math.random() < 0.3)
      E.fx({
        kind: 'flake',
        n: e ? 3 : 1,
        p: V(p.x + (Math.random() - 0.5) * 18, p.y + 1 + Math.random() * 4, p.z + (Math.random() - 0.5) * 14),
        v: e ? [S(d.yon) * 11, -1, C(d.yon) * 11] : [0.4, -1, 0.2],
        c: '#ffffff',
        s: 0.16,
        life: 1.1,
        add: false,
      });
    for (const q of d.Q) {
      const y = E.W.height(q.x, q.z) + 1.1 + S(t * 4 + q.f) * 0.2;
      q.g.position.set(q.x, y, q.z);
      if (Math.random() < 0.6) E.fx({ kind: 'flake', p: V(q.x, y, q.z), r: 0.35, v: [0, 0.6, 0], c: ['#8fd8ff', '#ffffff'], s: 0.2, life: 0.6 });
    }
    d.oh.material.opacity = d.odun < 1 ? 0.6 + S(t * 8) * 0.35 : 0.4;
  },
});
