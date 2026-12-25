// Üçüncü fener · Balonla Yükseliş: ateşi harlayınca balon yükselir, bırakınca alçalır; yön çubuğu rüzgâra yaslar.
// Halkalar yakıt verir, sis kuşları ateşi üfler, peri bacalarına çarpan balon sarsılır
import * as THREE from 'three';
import { Geo } from '../../world/kit.js';
import { balloon } from '../../world/props.js';
import { damp } from '../../core.js';
import { IN } from '../../ui/hud.js';
import { sinavEkle } from './cekirdek.js';
import { V } from './arac.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot;
/** bölüm bölüm halkalar: [x, z, yerden yükseklik, oynaklık] */
const HALKA = [
  [
    [2, 14, 4.5],
    [-8, 24, 7],
    [-22, 22, 10],
    [-33, 10, 8],
    [-34, -4, 5.5],
  ],
  [
    [-28, -14, 8, 0.8],
    [-14, -14, 11],
    [-10, -26, 7, 1.2],
    [-18, -38, 10],
    [-4, -40, 13, 1.4],
    [8, -32, 9],
  ],
  [
    [4, -16, 13, 1.6],
    [16, -4, 17],
    [16, 12, 13, 2],
    [32, 14, 17],
    [38, 0, 20, 2],
    [36, -14, 15, 1.5],
    [36, -25, 14],
  ],
];
const kusGeo = () => {
  const g = new Geo();
  g.blob(0, 0, 0, [0.34, 0.3, 0.55], '#5a4a80', { c2: '#2f2450', am: 0.1, seg: 8 });
  g.blob(0, 0.12, 0.5, 0.2, '#6b5a94', { am: 0, seg: 7 });
  for (const s of [-1, 1]) {
    g.blob(s * 0.1, 0.18, 0.66, 0.045, '#ffd76f', { em: 1, am: 0, seg: 5 });
    g.face(
      [
        [s * 0.2, 0.05, 0.3],
        [s * 1.35, 0.42, -0.1],
        [s * 0.2, 0.05, -0.35],
      ],
      '#4a3c70',
      { two: 1 },
    );
  }
  g.rod([0, 0.08, 0.66], [0, 0.02, 0.86], 0.06, 0.001, 5, '#f0a040');
  return g;
};
sinavEkle('f_vadi', {
  z: 'vadi',
  ad: 'Balonla Yükseliş',
  ic: 'yukari',
  ara: 3,
  sure: 120,
  hata: 6,
  canAd: 'Ateş',
  soz: ['Bu vadide kuleye merdiven yok evlat. Dedemin balonu var.', 'Ateşi harlarsan yükselir, bırakırsan iner. Sis kuşlarına da selam verme; ateşi sevmezler.'],
  nasil: [
    ['koz', 'ATEŞ düğmesini basılı tut: balon yükselir. Bırakınca yavaşça alçalır.'],
    ['yildiz', 'Yön çubuğuyla süzül, sıradaki parlak halkadan geç: her halka ateşini tazeler.'],
    ['golge', 'Sis kuşları süzülürken altlarına ya da üstlerine kaç; peri bacalarına çarpma.'],
  ],
  yar: { el: ['koz', 'yel'], iyi: 'balon ateşi daha uzun dayanır' },
  sonuk: 'Balonun ateşi bitti...',
  basari: 'Balon kuleye yanaştı!',
  kur(E) {
    const d = E.d,
      W = E.W;
    d.b = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0 };
    // bacaların tepesi: yükseğe çıkınca üstünden aşılır
    d.K = W.cols.filter(c => c.r > 1.2).map(c => ({ x: c.x, z: c.z, r: c.r * 0.82, h: W.height(c.x, c.z) + Math.min(13, c.r * 4.2) }));
    // büyük yapılar da dört duvarıyla engeldir
    d.D = W.boxes.filter(q => q.w > 1 && q.d > 1).map(q => ({ b: q, h: W.height(q.x, q.z) + 7 }));
    if (!E.hizli) {
      d.m = E.esya(balloon(), 0, 0);
      d.g = E.parilti('#ffb04a', 1.4, 0, 0, 0);
      d.halka = [0, 1].map(i => {
        const m = E.kat(
          new THREE.Mesh(
            new THREE.TorusGeometry(2.3, 0.16, 8, 32),
            new THREE.MeshBasicMaterial({ color: i ? '#fff0c0' : '#ffc94a', transparent: true, opacity: i ? 0.4 : 1, fog: false, depthTest: !!i }),
          ),
        );
        m.renderOrder = 9;
        return m;
      });
      d.ip = E.isin('#ffe08a', 0.05, 0.35);
      d.dp = E.halka(1.2, '#ffe08a', { a: 0.5 });
      d.golge = E.daire(1.1, '#2a1c40', { a: 0.4, m: { blending: THREE.NormalBlending } });
    }
    d.R = HALKA.map(L => L.map(([x, z, y, o]) => ({ x, z, y0: this.ustu(E, x, z, y), o: o || 0 })));
    E.mod = 'uc';
  },
  /** halkanın yüksekliği: bacaya denk gelirse üstüne çıkar */
  ustu(E, x, z, y) {
    let h = Math.max(E.W.height(x, z), 1) + y;
    for (const k of E.d.K) if (hyp(k.x - x, k.z - z) < k.r + 3) h = Math.max(h, k.h + 3);
    for (const { b, h: H } of E.d.D) if (hyp(b.x - x, b.z - z) < Math.max(b.w, b.d) + 2.5) h = Math.max(h, H + 3);
    return h;
  },
  basla(E, n) {
    const d = E.d,
      b = d.b,
      H = d.R[n],
      o = n ? d.R[n - 1][d.R[n - 1].length - 1] : { x: 0, z: 4, y0: E.W.height(0, 4) + 2.6 };
    Object.assign(b, { x: o.x, y: o.y0, z: o.z, vx: 0, vy: 0, vz: 0 });
    d.i = 0;
    d.sars = 0;
    d.kaz = 0;
    d.kor = 0;
    d.sira = E.zaman + 3;
    for (const k of d.Q || []) k.m && E.cikar(k.m);
    // sis kuşları iki halka arasında devriye gezer
    d.Q = [];
    const say = [1, 3, 4][n];
    for (let i = 0; i < say; i++) {
      const j = 1 + Math.floor(((i + 0.5) / say) * (H.length - 1)),
        a = H[j - 1],
        c = H[j],
        k = {
          x: (a.x + c.x) / 2,
          y: (a.y0 + c.y0) / 2,
          z: (a.z + c.z) / 2,
          a: Math.atan2(c.x - a.x, c.z - a.z) + PI / 2,
          f: E.rnd() * 6.28,
          g: 5 + E.rnd() * 2,
          t: 1,
          vur: 0,
        };
      k.X = k.x;
      k.Y = k.y;
      k.Z = k.z;
      if (!E.hizli) {
        k.m = E.esya(kusGeo(), k.x, k.z, { y: k.y, s: 1.5 });
      }
      d.Q.push(k);
    }
    E.p.set(b.x, b.y - 1.6, b.z);
    E.F.ry = Math.atan2(H[0].x - b.x, H[0].z - b.z);
    E.F.cam.yaw = E.F.ry + PI;
    d.cy = E.F.cam.yaw;
    this.kam(E, 1, true);
    E.tus('Ateş', 'koz');
    E.yaz(['ATEŞ ile yüksel, parlayan halkanın içinden geç!', 'Halkalar artık inip çıkıyor. Kuşların uçuşunu izle!', 'Son tırmanış! Kule göründü.'][n], 5);
  },
  kam(E, dt, snap) {
    if (E.hizli) return;
    const d = E.d,
      b = d.b,
      f = E.F,
      D = 13,
      cf = (f.camFix = f.camFix || { p: V(), l: V(), k: 6 });
    cf.p.set(b.x + S(d.cy) * D, b.y + 2.2, b.z + C(d.cy) * D);
    cf.p.y = Math.max(cf.p.y, E.W.height(cf.p.x, cf.p.z) + 1.5);
    cf.l.set(b.x - S(d.cy) * 3, b.y + 0.9, b.z - C(d.cy) * 3);
    if (snap) f.camUp(1, true);
  },
  kare(E, dt) {
    const d = E.d,
      b = d.b,
      W = E.W,
      H = d.R[E.nokta],
      h = H[d.i],
      yan = E.basili,
      hy = h.y0 + S(E.zaman * 0.8 + d.i) * h.o;
    // ateş ve yakıt
    E.can -= dt * (E.m(0.007, 0.016, 0.019) + (yan ? E.m(0.02, 0.044, 0.05) : 0)) * (E.yk ? 0.75 : 1);
    if (E.can <= 0) {
      E.can = 0;
      return E.yenil('Ateş bitti, balon usulca yere indi. Düğmeyi kısa kısa kullan, halkaları kaçırma.');
    }
    b.vy += ((yan ? 5.2 : -2.6) - b.vy * 1.15) * dt;
    const m = Math.min(1, hyp(IN.x, IN.y)),
      a = Math.atan2(IN.x, IN.y) + d.cy,
      T = d.sars > 0 ? 0 : m > 0.08 ? m * E.m(4.2, 4.3, 4.5) : 0;
    b.vx += (S(a) * T - b.vx) * Math.min(1, dt * 1.7);
    b.vz += (C(a) * T - b.vz) * Math.min(1, dt * 1.7);
    // üçüncü bölümde yandan esinti
    if (E.nokta === 2) {
      const r = S(E.zaman * 0.7) * E.m(0.2, 0.7, 1);
      b.x += C(d.cy) * r * dt;
      b.z -= S(d.cy) * r * dt;
    }
    d.sars -= dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;
    const L = W.Z.size / 2 - 8;
    b.x = Math.max(-L, Math.min(L, b.x));
    b.z = Math.max(-L, Math.min(L, b.z));
    const yer = W.height(b.x, b.z) + 2;
    if (b.y < yer) {
      if (b.vy < -1.6 && d.kor < E.zaman) {
        d.kor = E.zaman + 1.5;
        E.yanlisYap();
        E.hasar(E.m(0.04, 0.1, 0.12), 'Balon yere sürttü, ateş bitti.');
        E.soyle('Yere değdin!', 'k');
      }
      b.y = yer;
      b.vy = Math.max(b.vy, 0.6);
    }
    b.y = Math.min(b.y, 34);
    for (const k of d.K) {
      const x = b.x - k.x,
        z = b.z - k.z,
        q = hyp(x, z),
        r = k.r + 1.5;
      if (q < r && b.y - 1.6 < k.h) {
        b.x = k.x + (x / (q || 1)) * r;
        b.z = k.z + (z / (q || 1)) * r;
        if (d.kor < E.zaman) {
          d.kor = E.zaman + 1.4;
          d.sars = 0.35;
          b.vx = (x / (q || 1)) * 3;
          b.vz = (z / (q || 1)) * 3;
          E.yanlisYap();
          E.soyle('Bacaya çarptın!', 'k');
          E.hasar(E.m(0.06, 0.14, 0.17), 'Balon peri bacalarına çarpa çarpa ateşini kaybetti.');
          if (!E.on) return;
        }
      }
    }
    for (const { b: q, h } of d.D) {
      if (b.y - 1.6 > h) continue;
      const x = b.x - q.x,
        z = b.z - q.z,
        u = x * q.c - z * q.s,
        w = x * q.s + z * q.c,
        pu = q.w + 1.4 - Math.abs(u),
        pw = q.d + 1.4 - Math.abs(w);
      if (pu <= 0 || pw <= 0) continue;
      const du = pu < pw ? Math.sign(u) * pu : 0,
        dw = pu < pw ? 0 : Math.sign(w) * pw;
      b.x += du * q.c + dw * q.s;
      b.z += dw * q.c - du * q.s;
    }
    for (const k of d.Q) {
      // devriye → balonu görünce havada durup öter → bir çizgide dalar → yerine döner
      if (!k.dal) k.f += dt * E.m(0.55, 0.85, 1);
      const X = k.x + S(k.a) * S(k.f) * k.g,
        Z = k.z + C(k.a) * S(k.f) * k.g,
        Y = k.y + S(k.f * 2) * 0.6;
      if (k.vur > 0) k.vur -= dt;
      k.t -= dt;
      if (!k.dal) {
        const v = Math.min(1, dt * 2.5);
        k.X += (X - k.X) * v;
        k.Y += (Y - k.Y) * v;
        k.Z += (Z - k.Z) * v;
        if (k.t <= 0 && d.sira < E.zaman && hyp(b.x - k.X, b.z - k.Z) < 8.5 && Math.abs(b.y - k.Y) < 6) {
          k.dal = 1;
          d.sira = E.zaman + E.m(6, 3.6, 3); // aynı anda tek kuş dalar
          k.t = E.m(1.5, 1, 0.8);
          E.ses('unlem', { g: 0.6 });
          E.soyle('Kuş dalıyor!', 'u');
        }
      } else if (k.dal === 1) {
        if (k.t <= 0) {
          const q = hyp(b.x - k.X, b.y - k.Y, b.z - k.Z) || 1,
            v = E.m(7, 9, 10);
          k.vx = ((b.x + b.vx * 0.3 - k.X) / q) * v;
          k.vy = ((b.y - 0.4 - k.Y) / q) * v;
          k.vz = ((b.z + b.vz * 0.3 - k.Z) / q) * v;
          k.dal = 2;
          k.t = q / v + 0.7;
          E.ses('kacti', { g: 0.4 });
        }
      } else {
        k.X += k.vx * dt;
        k.Y += k.vy * dt;
        k.Z += k.vz * dt;
        if (k.t <= 0) {
          k.dal = 0;
          k.t = E.m(8, 5.5, 4.5);
        }
      }
      if (k.vur <= 0 && hyp(b.x - k.X, b.z - k.Z) < 1.6 && Math.abs(k.Y - b.y + 0.4) < 1.7) {
        k.vur = 4;
        d.sars = 0.5;
        E.yanlisYap();
        E.soyle('Sis kuşu!', 'k');
        E.hasar(E.m(0.12, 0.25, 0.27), 'Sis kuşları ateşi üfledi. Yaklaşınca yüksel ya da alçal.');
        if (!E.on) return;
      }
    }
    const u = hyp(h.x - b.x, h.z - b.z),
      dy = hy - b.y;
    E.sayac = Math.abs(dy) > 1.4 ? (dy > 0 ? '▲ ' : '▼ ') + Math.round(Math.abs(dy)) + ' m' : '';
    if (u < 2.1 && Math.abs(dy) < 2.2) {
      d.i++;
      E.iyi(E.m(0.3, 0.17, 0.15));
      E.ses('nota' + Math.min(3, d.i % 4));
      E.soyle(d.i < H.length ? `${d.i} / ${H.length}` : 'Harika!', 'i');
      E.fx({ kind: 'star', n: 26, p: V(h.x, hy, h.z), r: 1.6, sp: [1, 3], c: ['#ffe9a0', '#ffb84a'], s: [0.25, 0.6], life: 0.9 });
      if (d.i >= H.length) {
        E.sayac = '';
        if (E.nokta >= 2) return E.basar();
        E.araNokta();
        const s = { ...b },
          cy = d.cy;
        this.basla(E, E.nokta);
        Object.assign(b, s);
        d.cy = cy;
      }
    }
    E.p.x = b.x;
    E.p.z = b.z;
    E.p.y = b.y - 1.6;
    if (!E.hizli) E.F.sabitY = b.y - 1.6;
    // kamera sıradaki halkaya döner
    const g = H[Math.min(d.i, H.length - 1)],
      hd = Math.atan2(g.x - b.x, g.z - b.z) + PI;
    if (hyp(g.x - b.x, g.z - b.z) > 2.5) {
      let f = (hd - d.cy) % (2 * PI);
      if (f > PI) f -= 2 * PI;
      if (f < -PI) f += 2 * PI;
      d.cy += f * Math.min(1, dt * 1.3);
    }
  },
  hep(E, dt) {
    if (E.hizli) return;
    const d = E.d,
      b = d.b,
      t = E.zaman,
      H = d.R[E.nokta];
    this.kam(E, dt);
    E.F.sabitY = b.y - 1.6;
    E.F.ry = d.cy + PI;
    d.m.position.set(b.x, b.y, b.z);
    d.eg = damp(d.eg || 0, d.sars > 0 ? S(t * 22) * 0.16 : 0, 9, dt);
    d.m.rotation.set(b.vz * 0.02 + d.eg, d.m.rotation.y + dt * 0.12, -b.vx * 0.02);
    d.g.position.set(b.x, b.y - 0.3, b.z);
    d.g.scale.setScalar((E.basili ? 3.4 : 1.4) + S(t * 23) * 0.2);
    if (E.basili && E.on) {
      E.fx({ kind: 'flame', p: V(b.x, b.y - 0.35, b.z), r: 0.1, v: [0, 2.4, 0], c: ['#fff0a8', '#ff9a3a'], s: 0.4, s1: 0.06, life: 0.4 });
      if (!(d.af > t)) {
        d.af = t + 0.55;
        E.ses('alev', { g: 0.35 });
      }
    }
    for (let i = 0; i < 2; i++) {
      const h = H[d.i + i],
        o = d.halka[i];
      o.visible = !!h;
      if (!h) continue;
      const y = h.y0 + S(t * 0.8 + d.i + i) * h.o,
        q = H[d.i + i - 1] || (i ? h : b);
      o.position.set(h.x, y, h.z);
      o.rotation.y = Math.atan2(h.x - (q === b ? b.x : q.x), h.z - (q === b ? b.z : q.z));
      if (!i) {
        o.scale.setScalar(1 + S(t * 5) * 0.04);
        d.ip.ger(V(h.x, E.W.height(h.x, h.z), h.z), V(h.x, y - 2.3, h.z));
        if (d.dp.x !== h.x || d.dp.z !== h.z) d.dp.koy(h.x, h.z);
      }
    }
    const hh = H[d.i];
    E.isaret(hh ? [{ x: hh.x, y: hh.y0, z: hh.z }] : []);
    d.golge.koy(b.x, b.z);
    for (const k of d.Q) {
      const x = k.m.position.x,
        z = k.m.position.z;
      if (k.dal !== 1 && hyp(k.X - x, k.Z - z) > 0.005) k.m.rotation.y = Math.atan2(k.X - x, k.Z - z);
      k.m.position.set(k.X, k.Y + S(t * 9 + k.f) * 0.18, k.Z);
      k.m.rotation.z = S(t * (k.dal === 1 ? 26 : 9) + k.f) * 0.25;
      k.m.scale.setScalar(k.dal === 1 ? 1.9 : 1.5);
      if (k.dal === 1) k.m.rotation.y = Math.atan2(b.x - k.X, b.z - k.Z);
      if (Math.random() < dt * 7) E.fx({ kind: 'smoke', p: k.m.position, r: 0.3, c: ['#6b5a94', '#8a78b8'], s: 0.4, s1: 1, life: 0.9, a: 0.35, add: false });
    }
  },
});
