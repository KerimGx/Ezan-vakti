// Yedinci fener · Yedi Işığın Koşusu: altı fenerin ışığı köye iner; halkasında bekleyip karşıla, çift çift kuleye götür.
// Her ışık bekçisinin sözünü taşır
import { S as KAYIT } from '../state.js';
import { sinavEkle } from './cekirdek.js';
import { V } from './arac.js';
import { yakinYer, yolBul } from './yol.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot;
export const ISIK = [
  { c: '#ff6a4a', s: 'Lale: Rüzgâr artık sırtında, koş {ad}!', a: 1.6 },
  { c: '#7df0e4', s: 'Poyraz: Sularımın ışığı sana selam söyledi.', a: 0.9 },
  { c: '#ffb04a', s: 'Usta Kaya: Dedemin balonu bile bu kadar yükseğe çıkmamıştı.', a: 1.3 },
  { c: '#ff8fd0', s: 'Yıldız: Mağara hâlâ senin ezgini mırıldanıyor.', a: 0.3 },
  { c: '#9fe8ff', s: 'Ayaz: Üç ateşin sıcağı buraya kadar geliyor.', a: -0.3 },
  { c: '#c98cff', s: 'Gece Hanım: Bu, benim söndürdüğüm ışık. Şimdi sen taşı.', a: 2.6 },
];
const YER = [
  [9, 12],
  [-9, 8],
  [18, -4],
  [-6, -12],
  [14, -18],
  [-14, 18],
  [4, 22],
  [-22, 4],
  [22, 12],
  [10, 0],
];
sinavEkle('son', {
  z: 'koy',
  ad: 'Yedi Işığın Koşusu',
  ic: 'fener',
  ara: 3,
  sure: 105,
  hata: 1,
  canAd: 'Umut',
  canIc: 'isik',
  yoldas: 'yanda',
  soz: ['Bak, altı fenerin ışığı yola çıkmış. Birazdan köye iner; onları sen karşıla.', 'Yedinci ışık nerede diye sorma. Onu en başından beri sen taşıyorsun.'],
  nasil: [
    ['isik', 'Gökten inen ışığın halkasına koş, yere değerken içinde ol.'],
    ['fener', 'İki ışık toplayınca onları kulenin dibine götür.'],
    ['golge', 'Son sis bulutlarına değme; ışığını soldururlar.'],
  ],
  yar: { el: ['isik', 'yel', 'koz', 'su', 'yaprak', 'tas', 'simsek', 'buz', 'golge', 'hayalet'], iyi: 'yanında koşar, ışıklar seni daha uzun bekler' },
  sonuk: 'Işıklar dağıldı...',
  basari: 'Yedi ışık bir arada!',
  kur(E) {
    const d = E.d,
      W = E.W,
      T = W.Z.tower;
    d.Y = YER.map(q => yakinYer(W, ...q, 2, 7));
    d.kapi = yakinYer(W, T.x + 0.5, T.z + 5.5, 0.9, 5);
    d.I = [];
    d.Q = [];
    if (!E.hizli) {
      d.kh = E.halka(2.4, '#ffe08a', { a: 0 });
      d.kh.koy(...d.kapi);
      d.iz = E.isin('#ffe08a', 0.12, 0);
      d.iz.ger(V(d.kapi[0], W.height(...d.kapi), d.kapi[1]), V(d.kapi[0], W.height(...d.kapi) + 14, d.kapi[1]));
    }
    E.vmax = 5.5;
    E.saat = 20.2;
  },
  sil(E) {
    for (const q of E.d.I) q.g = null;
  },
  indir(E, i) {
    const d = E.d,
      p = E.p,
      L = d.Y.filter(q => !d.son?.includes(q)).map(q => ({ q, u: hyp(q[0] - p.x, q[1] - p.z) })),
      uy = L.filter(o => o.u > 12 && o.u < 28),
      s = (uy.length ? uy : L)[(E.rnd() * (uy.length || L.length)) | 0].q,
      yol = yolBul(E.W, [p.x, p.z], s, { r: 0.5 }),
      u = yol ? yol.reduce((a, k, j) => a + (j ? hyp(k[0] - yol[j - 1][0], k[1] - yol[j - 1][1]) : 0), 0) : hyp(s[0] - p.x, s[1] - p.z) * 1.4,
      o = { i, x: s[0], z: s[1], y: E.W.height(...s), T: u / 5 + E.m(4, 0.22, 0.05) + (E.yk ? 0.4 : 0), t: 0, r: E.m(2.2, 1.4, 1.35) };
    d.son = [d.son?.[1], s];
    if (!E.hizli) {
      o.g = E.parilti(ISIK[i].c, 2.4, o.x, 40, o.z);
      o.h = E.halka(o.r, ISIK[i].c, { a: 0.9, w: 0.22 });
      o.h.koy(o.x, o.z);
      o.d = E.halka(1, '#ffffff', { a: 0.5, w: 0.1 });
      o.c = E.isin(ISIK[i].c, 0.1, 0.35);
    }
    d.I.push(o);
    E.ses('isilti', { g: 0.7 });
  },
  topla(E, o) {
    if (!o.h) return;
    for (const k of ['h', 'd', 'c']) E.cikar(o[k]);
    o.h = o.d = o.c = null;
  },
  basla(E, n) {
    const d = E.d;
    for (const o of d.I) {
      this.topla(E, o);
      o.g && E.cikar(o.g);
    }
    d.I = [];
    d.al = 0;
    d.sira = 0;
    d.bek = n ? 1 : 1.6;
    d.git = 0;
    d.son = null;
    const b = n ? d.kapi : yakinYer(E.W, 3, 3, 0.7);
    E.yer(b[0], b[1], n ? 0 : PI);
    E.kk = { yaw: null, pitch: 0.62, d: 11, hiz: 1.3 };
    // kuleye önceden getirilen ışıklar
    for (let i = 0; i < n * 2; i++) d.I.push({ i, ev: 1, g: E.hizli ? null : E.parilti(ISIK[i].c, 1.6, 0, 0, 0) });
    for (const q of d.Q) q.g && E.cikar(q.g);
    d.Q = [];
    for (let i = 0; i < [0, 2, 4][n]; i++) {
      const y = d.Y[(i * 3 + 1) % d.Y.length];
      d.Q.push({ x: y[0], z: y[1], X: y[0], Z: y[1], a: E.rnd() * 6, f: E.rnd() * 6, bek: 0, g: null });
    }
    E.yaz(['Işıklar geliyor! Halkanın içinde bekle.', 'Dağlardan iki ışık daha! Sis bulutlarına değme.', 'Son iki ışık. Köy seni izliyor!'][n], 4);
  },
  kare(E, dt) {
    const d = E.d,
      p = E.p,
      n = E.nokta;
    // sis bulutları usulca gezer
    for (const q of d.Q) {
      q.f += dt * E.m(0.35, 0.68, 0.78);
      q.x = q.X + S(q.f) * 5;
      q.z = q.Z + S(q.f * 1.7 + q.a) * 4;
      if (q.bek > 0) q.bek -= dt;
      else if (hyp(q.x - p.x, q.z - p.z) < 1.5) {
        q.bek = 3;
        d.yavas = 1.1;
        E.yanlisYap();
        E.soyle('Sis!', 'k');
        E.hasar(E.m(0.08, 0.32, 0.35), 'Sis umudunu soldurdu. Bulutların çevresinden dolaş.');
        if (!E.on) return;
      }
    }
    // kamera hedefe usulca döner
    const hd = d.git ? { x: d.kapi[0], z: d.kapi[1] } : d.I.find(o => o.T);
    E.kk.yaw = hd && hyp(hd.x - p.x, hd.z - p.z) > 4 ? Math.atan2(hd.x - p.x, hd.z - p.z) + PI : null;
    d.yavas = Math.max(0, (d.yavas || 0) - dt);
    E.vk = d.yavas > 0 ? 0.55 : 1;
    E.can = Math.min(1, E.can + dt * 0.012);
    if (d.git) {
      E.sayac = 'Kuleye!';
      d.kal -= dt;
      E.can -= d.kal < 0 ? dt * 0.12 : 0;
      if (E.can <= 0) return E.yenil('Işıklar beklemekten yoruldu. Topladıktan sonra oyalanmadan kuleye koş.');
      if (hyp(p.x - d.kapi[0], p.z - d.kapi[1]) < 2.4) {
        d.git = 0;
        E.sayac = '';
        for (const o of d.I) if (o.al) o.ev = 1;
        E.ses('hazine');
        if (n >= 2) return E.basar();
        E.araNokta();
        this.basla(E, E.nokta);
      }
      return;
    }
    E.sayac = `${n * 2 + d.al} / 6`;
    const havada = d.I.filter(o => o.T);
    d.bek -= dt;
    // üçüncü bölümde ikinci ışık, birincisi inmeden görünür
    if (d.sira < 2 && d.bek <= 0 && (!havada.length || (n === 2 && havada[0].t > havada[0].T * 0.55))) {
      this.indir(E, n * 2 + d.sira);
      d.sira++;
      d.bek = 1.2;
      if (n === 2 && havada.length) d.I[d.I.length - 1].T += havada[0].T - havada[0].t;
    }
    for (const o of havada) {
      o.t += dt;
      if (o.t < o.T) continue;
      if (hyp(o.x - p.x, o.z - p.z) < o.r + 0.25) {
        o.T = 0;
        o.al = 1;
        d.al++;
        this.topla(E, o);
        E.iyi(0.1);
        E.ses('nota' + Math.min(3, d.al));
        E.ses('fener', { g: 0.6 });
        E.kahraman('happy');
        E.yaz(ISIK[o.i].s.replace('{ad}', KAYIT.name || 'evladım'), 4.5);
        E.sok(V(o.x, o.y + 0.2, o.z), ISIK[o.i].c, 4, 0.9);
        E.fx({ kind: 'star', n: 40, p: V(o.x, o.y + 1, o.z), r: 0.6, sp: [1, 4], c: [ISIK[o.i].c, '#fff6d0'], s: [0.25, 0.7], life: 1.2 });
      } else {
        // karşılanamayan ışık seker, başka yere iner
        E.yanlisYap();
        E.soyle('Işık kaçtı!', 'k');
        this.topla(E, o);
        o.g && E.cikar(o.g);
        d.I.splice(d.I.indexOf(o), 1);
        E.hasar(E.m(0.15, 0.5, 0.5), 'Işıklar karşılanmayınca gökte dağıldı. Halkayı görünce hemen koş.');
        if (!E.on) return;
        this.indir(E, o.i);
      }
    }
    if (d.al === 2 && !d.git) {
      d.git = 1;
      d.kal = E.m(22, 7.5, 7.2);
      E.soyle('Kuleye götür!', 'u');
    }
  },
  hep(E, dt) {
    if (E.hizli) return;
    const d = E.d,
      p = E.p,
      t = E.zaman,
      W = E.W,
      T = W.Z.tower;
    d.kh.material.opacity = d.git ? 0.6 + S(t * 6) * 0.3 : 0;
    d.iz.material.opacity = d.git ? 0.45 : 0;
    E.isaret(d.git ? [{ x: d.kapi[0], y: W.height(...d.kapi) + 1, z: d.kapi[1] }] : d.I.filter(o => o.T).map(o => ({ x: o.x, y: o.y + 0.5, z: o.z, c: ISIK[o.i].c })));
    d.I.forEach((o, j) => {
      if (!o.g) return;
      if (o.T) {
        const k = Math.min(1, o.t / o.T),
          e = 1 - k;
        o.g.position.set(o.x + S(ISIK[o.i].a) * e * 26, o.y + 0.9 + e * e * 26, o.z + C(ISIK[o.i].a) * e * 26);
        o.g.scale.setScalar(2.2 + S(t * 9) * 0.3);
        o.d.koy(o.x, o.z, 0, o.r * (0.3 + e * 2.2));
        o.c.ger(V(o.x, o.y, o.z), V(o.x, o.y + 11, o.z));
        E.fx({ kind: 'star', n: 2, p: o.g.position, r: 0.3, c: [ISIK[o.i].c, '#ffffff'], s: [0.25, 0.6], s1: 0.05, life: 0.9, g: 0.3 });
      } else {
        // toplananlar kahramanın, eve varanlar kulenin çevresinde döner
        const a = t * (o.ev ? 0.9 : 2.2) + j * 2.1,
          r = o.ev ? 2.6 : 1.1,
          x = o.ev ? T.x : p.x,
          z = o.ev ? T.z : p.z,
          y = o.ev ? W.towerY - 1.2 + S(t + j) * 0.5 : p.y + 1.6 + S(t * 3 + j) * 0.2;
        o.g.position.lerp(V(x + S(a) * r, y, z + C(a) * r), Math.min(1, dt * 5));
        o.g.scale.setScalar(o.ev ? 1.8 : 1.2);
        if (Math.random() < dt * 9) E.fx({ kind: 'star', p: o.g.position, c: ISIK[o.i].c, s: 0.25, life: 0.7 });
      }
    });
    for (const q of d.Q)
      if (Math.random() < dt * 26)
        E.fx({
          kind: 'smoke',
          p: V(q.x, W.height(q.x, q.z) + 0.8, q.z),
          r: 0.9,
          v: [0, 0.35, 0],
          c: ['#6b5a94', '#8a78b8', '#4a3c70'],
          s: 0.9,
          s1: 2,
          life: 1.3,
          a: q.bek > 0 ? 0.2 : 0.6,
          add: false,
        });
  },
});
