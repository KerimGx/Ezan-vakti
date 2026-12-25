// Kayıp fener · Fırtınada Mercek: deniz fenerinin ışığını denizde elle gezdir. Işıkta kalan kayık yolunu bulur,
// karanlıkta kalan kayalıklara sürüklenir. Sis düdüğü bütün kayıkları bir an yerinde tutar
import { rock } from '../../world/props.js';
import { tekne } from '../../world/props2.js';
import { IN } from '../../ui/hud.js';
import { sinavEkle } from './cekirdek.js';
import { V } from './arac.js';
import { yakinYer } from './yol.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot,
  BATI = -PI / 2;
/** rotalar: açık denizden rıhtıma; k: sürüklendiği kayalık */
const ROTA = [
  { b: [20, 57], s: [12, 17], k: [27, 33] },
  { b: [4, 57], s: [-4, 17], k: [12, 38] },
  { b: [-14, 56], s: [-20, 17], k: [-3, 30] },
  { b: [-30, 52], s: [-33, 18], k: [-19, 40] },
];
const RENK = ['#e8443a', '#3a93e0', '#f0b41f', '#56b04a', '#b75d80', '#38b8b0'];
/** bölümler: kayıkların çıkış anı ve rotası */
const DALGA = [
  [0, 1, 6, 0, 11, 2, 17, 1],
  [0, 2, 2.5, 0, 9, 3, 11, 1, 17, 0, 20, 2],
  [0, 0, 2, 3, 6, 1, 10, 2, 12, 0, 17, 3, 19, 1, 23, 0],
];
sinavEkle('f_liman', {
  z: 'liman',
  ad: 'Fırtınada Mercek',
  ic: 'su',
  ara: 3,
  sure: 150,
  hata: 3,
  canAd: 'Umut',
  canIc: 'fener',
  soz: [
    'Fırtına patladı evlat, kayıklar dışarıda kaldı! Fenerin çarkı yanıyor ama kendi dönmüyor.',
    'Mercek senin elinde. Işığı gören kayık yolunu bulur, göremeyen kayalara sürüklenir.',
  ],
  nasil: [
    ['isik', 'Yön çubuğuyla ışığı denizde gezdir, kayıkları aydınlat.'],
    ['su', 'Karanlıkta kalan kayığın halkası kızarır ve kayalığa sürüklenir. Sırayla hepsine bak.'],
    ['nota', 'DÜDÜK bütün kayıkları kısa süre yerinde tutar; sonra soluğunu toplaman gerekir.'],
  ],
  yar: { el: ['su', 'simsek'], iyi: 'ışık daha geniş bir yeri aydınlatır' },
  sonuk: 'Kayıklar kayalara vurdu...',
  basari: 'Bütün kayıklar limanda!',
  kur(E) {
    const d = E.d,
      W = E.W,
      T = W.Z.tower;
    d.T = [T.x, T.z];
    d.sy = W.Z.water.y + 0.12;
    d.R = ROTA.map(q => ({ ...q, L: hyp(q.s[0] - q.b[0], q.s[1] - q.b[1]) }));
    d.G = E.m(6.2, 4.5, 4.1) * (E.yk ? 1.18 : 1);
    d.x = 2;
    d.z = 38;
    if (!E.hizli) {
      for (const [i, q] of d.R.entries()) {
        for (let j = 0; j < 3; j++)
          E.esya(rock(j, '#8d87a0', '#565070'), q.k[0] + S(j * 2.2) * 1.5, q.k[1] + C(j * 2.2) * 1.3, { y: d.sy - 0.5, s: 1.5 - j * 0.3, ry: i + j });
      }
      d.h = E.daire(d.G, '#fff0b0', { a: 0.42 });
      d.h2 = E.halka(d.G, '#fffbe0', { a: 0.9, w: 0.22, n: 40 });
      d.h.yuk = d.h2.yuk = d.sy + 0.12;
      d.isin = E.isin('#fff0b0', 1.1, 0.2);
      d.gz = E.parilti('#fff2c0', 5, T.x, W.towerY, T.z);
    }
    d.B = [];
    E.mod = 'mercek';
    E.saat = 21.3;
    const [x, z] = yakinYer(W, T.x - 3.4, T.z + 1.5, 0.5, 4);
    d.yer = [x, z];
  },
  basla(E, n) {
    const d = E.d;
    for (const b of d.B) this.kaldir(E, b);
    d.B = [];
    d.D = [];
    for (let i = 0; i < DALGA[n].length; i += 2) d.D.push([DALGA[n][i] * E.m(1.5, 1, 0.9), DALGA[n][i + 1]]);
    d.t = 1;
    d.gec = 0;
    d.vx = d.vz = 0;
    d.dud = 0;
    d.bekle = 0;
    E.yer(d.yer[0], d.yer[1], BATI);
    E.meydan([6, 32], { d: 47, pitch: 0.78, yaw: PI / 2, iz: 0 });
    if (E.ayak) E.ayak.visible = false;
    E.tus('Düdük', 'nota');
    E.yaz(['Işığı denizde gezdir, kayığı ışıkta tut!', 'İki kayık birden! Gözün ikisinde olsun.', 'Fırtına en azgın yerinde. Son kayıklar geliyor!'][n], 5);
  },
  kaldir(E, b) {
    for (const k of ['m', 'h', 'g']) if (b[k]) E.cikar(b[k]);
    b.m = b.h = b.g = null;
  },
  kare(E, dt) {
    const d = E.d;
    d.t += dt;
    // ışık: yön çubuğu nereye iterse oraya kayar, mercek ağır olduğu için usulca hızlanır
    const it = Math.min(1, hyp(IN.x, IN.y)),
      yn = Math.atan2(IN.x, IN.y) + E.F.cam.yaw,
      h = it > 0.12 ? it * E.m(15, 14, 14) : 0,
      kv = Math.min(1, dt * (h ? 5 : 9));
    d.vx += (S(yn) * h - d.vx) * kv;
    d.vz += (C(yn) * h - d.vz) * kv;
    d.x = Math.max(-38, Math.min(28, d.x + d.vx * dt));
    d.z = Math.max(15, Math.min(60, d.z + d.vz * dt));
    d.bekle = Math.max(0, d.bekle - dt);
    d.dud = Math.max(0, d.dud - dt);
    E.tus(d.bekle ? null : 'Düdük', 'nota');
    if (E.basildi && !d.bekle) {
      d.dud = E.m(4.5, 3.2, 2.8);
      d.bekle = E.m(9, 13, 15);
      E.ses('duduk');
      E.soyle('Kayıklar demir attı', 'u');
      E.sok(V(d.T[0], E.W.towerY || 10, d.T[1]), '#bff6ff', 16, 1);
    }
    while (d.D.length && d.D[0][0] <= d.t - 1) {
      const [, r] = d.D.shift(),
        q = d.R[r],
        b = { q, u: 0, s: 0.12, x: q.b[0], z: q.b[1], a: 0, n: d.gec + d.B.length };
      if (!E.hizli) {
        b.m = E.esya(tekne(RENK[b.n % 6]), b.x, b.z, { y: d.sy, s: 1.25 });
        b.h = E.halka(2.3, '#8be08a', { a: 0.9, w: 0.3 });
        b.h.yuk = d.sy + 0.16;
        b.g = E.parilti('#ffd98a', 1.4, 0, 0, 0);
      }
      d.B.push(b);
      E.ses('unlem', { g: 0.4 });
    }
    for (const b of [...d.B]) {
      const q = b.q;
      b.i = hyp(b.x - d.x, b.z - d.z) < d.G + 0.5;
      const hiz = d.dud ? 0 : b.i ? E.m(2.6, 2.5, 2.5) : E.m(1.8, 1.5, 1.4);
      b.u += (hiz * dt) / q.L;
      if (b.i) b.s = Math.max(0, b.s - dt * E.m(0.8, 0.72, 0.71));
      else if (!d.dud) b.s += dt * E.m(0.06, 0.084, 0.087) * (1 + E.nokta * 0.1);
      const x = q.b[0] + (q.s[0] - q.b[0]) * b.u,
        z = q.b[1] + (q.s[1] - q.b[1]) * b.u,
        // kayalığa çekilme: rotanın kayaya en yakın yerinde en güçlü
        k = b.s * b.s * (3 - 2 * Math.min(1, b.s));
      b.x = x + (q.k[0] - x) * k * 0.92;
      b.z = z + (q.k[1] - z) * k * 0.92;
      if (b.s >= 1) {
        E.yanlisYap();
        E.soyle('Kayalığa vurdu!', 'k');
        E.fx({ kind: 'drop', n: 40, p: V(b.x, d.sy + 0.4, b.z), r: 0.8, sp: [2, 6], g: 9, c: ['#dff6ff', '#8fd0ff'], s: [0.2, 0.5], life: 1.1 });
        E.yaz('Yunuslar tayfayı kurtardı, kayığı kıyıya çekiyorlar.', 3);
        this.kaldir(E, b);
        d.B.splice(d.B.indexOf(b), 1);
        E.hasar(E.m(0.2, 0.3, 0.34), 'Çok kayık kayalıklara sürüklendi. Halkası kızaranı önce aydınlat, sıkışınca düdüğü çal.');
        if (!E.on) return;
      } else if (b.u >= 1) {
        d.gec++;
        E.soyle('Limana girdi!', 'i');
        E.ses('iyi');
        E.iyi(0.06);
        E.fx({ kind: 'star', n: 20, p: V(b.x, d.sy + 1.5, b.z), r: 0.8, sp: [1, 3], c: ['#ffe9a0', '#ffffff'], s: [0.3, 0.7], life: 1 });
        this.kaldir(E, b);
        d.B.splice(d.B.indexOf(b), 1);
      }
    }
    E.sayac = `${d.gec} kayık`;
    if (!d.D.length && !d.B.length) {
      E.sayac = '';
      if (E.nokta >= 2) return E.basar();
      E.araNokta();
      this.basla(E, E.nokta);
    }
  },
  hep(E, dt) {
    if (E.hizli) return;
    const d = E.d,
      t = E.zaman,
      ty = E.W.towerY || 10;
    d.h.koy(d.x, d.z);
    d.h2.koy(d.x, d.z);
    d.isin.ger(V(d.T[0], ty, d.T[1]), V(d.x, d.sy + 0.4, d.z));
    d.gz.position.y = ty;
    d.gz.scale.setScalar(5 + S(t * 7) * 0.4);
    E.F.ry = Math.atan2(d.x - d.T[0], d.z - d.T[1]);
    for (const b of d.B) {
      if (!b.m) continue;
      const dx = b.x - b.m.position.x,
        dz = b.z - b.m.position.z;
      if (hyp(dx, dz) > 0.004) b.m.rotation.y = Math.atan2(dx, dz);
      b.m.position.set(b.x, d.sy + S(t * 2.2 + b.n) * 0.18, b.z);
      b.m.rotation.z = S(t * 1.8 + b.n * 2) * (b.i ? 0.07 : 0.2);
      b.h.koy(b.x, b.z);
      b.h.material.color.set(b.s < 0.35 ? '#8be08a' : b.s < 0.65 ? '#ffd15c' : '#ff4a3a');
      b.h.material.opacity = b.s > 0.65 ? 0.6 + S(t * 14) * 0.4 : 0.8;
      b.g.position.set(b.x, d.sy + 2.4, b.z);
    }
    if (Math.random() < dt * 40)
      E.fx({ kind: 'dot', p: V(2 + (Math.random() - 0.5) * 60, 14, 34 + (Math.random() - 0.5) * 40), v: [-3, -22, 1], c: '#bfe0ff', s: 0.12, life: 0.6, a: 0.6 });
    if (!(d.sim > t)) {
      d.sim = t + 7 + Math.random() * 8;
      E.ses('gurle', { g: 0.35 });
    }
  },
});
