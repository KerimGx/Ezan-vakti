// İkinci fener · Işığı Sektir: inci mercekleri döndür, hüzmeyi mercekten merceğe sektirip fenere ulaştır.
// Yansıma gerçektir (gelen yön, merceğin normaline göre yansır). Sular yükselince mercek suyun altında kalır, ışık kesilir
import * as THREE from 'three';
import { Geo } from '../../world/kit.js';
import { brazier, column } from '../../world/props.js';
import { IN } from '../../ui/hud.js';
import { sinavEkle } from './cekirdek.js';
import { V } from './arac.js';
import { acik, yakinYer } from './yol.js';
import { fark } from './ova.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot,
  ORTA = [13, -22];
const kaide = () => {
  const g = new Geo();
  g.cyl(0, 0, 0, 0.75, 0.6, 0.35, 14, '#efe6d8');
  g.cyl(0, 0.35, 0, 0.26, 0.2, 0.75, 10, '#d9cbb4');
  g.cyl(0, 1.08, 0, 0.36, 0.36, 0.1, 12, '#d9a03f', { gl: 1 });
  return g;
};
const bas = () => {
  const g = new Geo(),
    P = [];
  for (let i = 0; i <= 18; i++) P.push([S((i / 18) * 2 * PI) * 0.72, 0.78 + C((i / 18) * 2 * PI) * 0.72, 0]);
  for (let i = 0; i < 18; i++) g.rod(P[i], P[i + 1], 0.09, 0.09, 6, '#e8b64a', { gl: 1 });
  g.blob(0, 0.78, 0, [0.64, 0.64, 0.12], '#f4fbff', { c2: '#bfe6ff', em: 0.45, am: 0, seg: 16, rows: 10, gl: 1 });
  g.rod([0, 0.78, 0.1], [0, 0.78, 0.62], 0.05, 0.001, 6, '#ff9ec4', { em: 0.6 });
  return g;
};
const yuva = () => {
  const g = new Geo();
  g.cyl(0, 0, 0, 0.6, 0.5, 0.9, 10, '#efe6d8');
  g.blob(0, 1.5, 0, [0.5, 0.62, 0.5], '#7df0e4', { c2: '#3aa8b8', em: 0.7, flat: 1, am: 0.02, seg: 7, gl: 1 });
  return g;
};
/** doğru parçası a→b, c çemberine r'den yakın geçiyor mu */
const deger = (ax, az, bx, bz, cx, cz, r) => {
  const dx = bx - ax,
    dz = bz - az,
    L = dx * dx + dz * dz || 1,
    t = Math.max(0, Math.min(1, ((cx - ax) * dx + (cz - az) * dz) / L));
  return hyp(ax + dx * t - cx, az + dz * t - cz) < r;
};
export const yansi = (a, n) => 2 * n - a + PI;
sinavEkle('f_teras', {
  z: 'teras',
  ad: 'Işığı Sektir',
  ic: 'isik',
  ara: 3,
  sure: 110,
  hata: 0,
  canAd: 'Gün ışığı',
  canIc: 'isik',
  soz: [
    'Üç inciyi merceklere yerleştirdim. Ama gün batıyor; son ışık feneri tutuşturmazsa yarını bekleriz.',
    'Suya bakan bilir: ışık geldiği açıyla döner. Sular yükselince de sabırla bekler.',
  ],
  nasil: [
    ['isik', 'Merceğe yaklaş, TUT düğmesine bas, yön çubuğuyla sağa sola çevir. Yeniden basınca bırakırsın.'],
    ['yildiz', 'Hüzmeyi mercekten merceğe sektir ve parlayan taşa ulaştır.'],
    ['su', 'Yükselen su merceği örter, ışığı keser ve merceği biraz oynatır. Taş dolana dek hüzmeyi üstünde tut.'],
  ],
  yar: { el: ['su', 'isik'], iyi: 'sular daha az yükselir' },
  sonuk: 'Güneş battı...',
  basari: 'Işık fenere ulaştı!',
  kur(E) {
    const d = E.d;
    d.o = yakinYer(E.W, ...ORTA, 1);
    d.y = E.W.height(...d.o);
    d.M = [];
    d.B = [];
    d.gl = null;
    E.vmax = 5.2;
  },
  /** n + 1 mercekli yeni düzen: her ışın açık alandan geçer */
  duzen(E, n) {
    const d = E.d,
      W = E.W,
      [ox, oz] = d.o,
      T = W.Z.tower,
      r = E.rnd,
      temiz = (a, b) => !d.K.some(c => deger(a.x, a.z, b.x, b.z, c.x, c.z, c.r + 0.5));
    let en = null;
    for (let t = 0; t < 260; t++) {
      const a0 = r() * 2 * PI,
        nok = [];
      for (let i = 0; i < n + 1 + (n === 2 ? 0 : 1) + 1; i++) {
        for (let q = 0; q < 24; q++) {
          const a = r() * 2 * PI,
            m = 3 + r() * 7.5,
            x = ox + S(a) * m,
            z = oz + C(a) * m;
          if (!acik(W, x, z, 1.1) || Math.abs(W.height(x, z) - d.y) > 0.6 || nok.some(k => hyp(k.x - x, k.z - z) < 5.6)) continue;
          nok.push({ x, z });
          break;
        }
      }
      if (nok.length < n + 2 + (n === 2 ? 0 : 1)) continue;
      const K = nok.shift(),
        H = n === 2 ? { x: T.x, z: T.z, kule: 1 } : nok.pop(),
        z = [K, ...nok, H];
      // dönüşler ne çok dar ne düz olsun; hiçbir ışın başka bir merceğe takılmasın
      let iyi = 0,
        ok = true;
      for (let i = 0; i < z.length - 1 && ok; i++) {
        for (let j = 0; j < z.length; j++) if (j !== i && j !== i + 1 && deger(z[i].x, z[i].z, z[i + 1].x, z[i + 1].z, z[j].x, z[j].z, 1.9)) ok = false;
        if (i) {
          const u = fark(Math.atan2(z[i].x - z[i - 1].x, z[i].z - z[i - 1].z), Math.atan2(z[i + 1].x - z[i].x, z[i + 1].z - z[i].z));
          if (u < 0.55 || u > 2.6) ok = false;
        }
        if (!temiz(z[i], z[i + 1])) iyi--;
      }
      if (!ok) continue;
      if (!en || iyi > en.iyi) en = { iyi, z, a0 };
      if (iyi === 0) break;
    }
    return (
      en?.z ||
      [
        { x: ox - 8, z: oz },
        { x: ox, z: oz + 5 },
        { x: ox + 8, z: oz - 3 },
      ].slice(0, 3)
    );
  },
  basla(E, n) {
    const d = E.d,
      W = E.W;
    d.K = W.cols.filter(c => hyp(c.x - d.o[0], c.z - d.o[1]) < 13 && !c.sn);
    for (const m of d.M) {
      E.engelKaldir(m.col);
      for (const o of m.g || []) E.cikar(o);
    }
    for (const o of d.B) E.cikar(o);
    if (d.L) for (const o of d.L) E.cikar(o);
    const z = this.duzen(E, n);
    d.kay = z[0];
    d.hed = { ...z[z.length - 1] };
    d.hed.r = d.hed.kule ? 1.7 : E.m(1.25, 1.0, 0.9);
    d.hed.y = d.hed.kule ? W.towerY : W.height(d.hed.x, d.hed.z) + 1.5;
    d.M = z.slice(1, -1).map((p, i) => {
      const a = Math.atan2(p.x - z[i].x, p.z - z[i].z),
        b = Math.atan2(z[i + 2].x - p.x, z[i + 2].z - p.z),
        dogru = (a + b + PI) / 2,
        y = W.height(p.x, p.z);
      const m = { ...p, y, i, r: E.m(1.1, 0.85, 0.75), dogru, a: dogru + (E.rnd() < 0.5 ? -1 : 1) * (0.5 + E.rnd() * 0.6), v: 0, faz: E.rnd() * 6.28, su: 0 };
      m.col = E.engel(p.x, p.z, 0.62);
      m.col.sn = 1;
      if (!E.hizli) {
        const h = E.esya(bas(), p.x, p.z, { y: y + 1.1 }),
          s = E.kat(
            new THREE.Mesh(
              new THREE.CylinderGeometry(1.45, 1.45, 1, 28).translate(0, -0.5, 0),
              new THREE.MeshBasicMaterial({ color: '#58d0e0', transparent: true, opacity: 0.5, depthWrite: false }),
            ),
          );
        s.position.set(p.x, y, p.z);
        s.renderOrder = 5;
        m.h = h;
        m.s = s;
        m.g = [E.esya(kaide(), p.x, p.z), h, s, E.halka(1.5, '#ffffff', { a: 0.5, w: 0.12 })];
      }
      return m;
    });
    d.B = [];
    d.L = [];
    if (!E.hizli) {
      d.B.push(E.esya(brazier(1), d.kay.x, d.kay.z), E.parilti('#ffd98a', 2.6, d.kay.x, W.height(d.kay.x, d.kay.z) + 1.9, d.kay.z));
      if (!d.hed.kule) d.B.push(E.esya(yuva(), d.hed.x, d.hed.z));
      d.B.push((d.hg = E.parilti('#7df0e4', 2, d.hed.x, d.hed.y, d.hed.z)));
      const dk = E.isin('#7df0e4', 0.16, 0.4);
      d.B.push(dk.ger(V(d.hed.x, d.hed.y, d.hed.z), V(d.hed.x, d.hed.y + 9, d.hed.z)));
      if (n) {
        const [x, z] = yakinYer(W, d.o[0] + 11, d.o[1] + 6, 1);
        d.B.push(E.esya(column(3.4, 1), x, z));
      }
      d.L = Array.from({ length: n + 2 }, () => E.isin('#ffc94a', 0.1, 0.95));
    }
    d.tut = null;
    d.dol = 0;
    d.ses = 0;
    const [x, zz] = yakinYer(W, d.o[0] - 1, d.o[1] + 2.5, 0.7);
    E.yer(x, zz, PI);
    E.kk = { yaw: 0, pitch: 0.86, d: 13.5 };
    E.yaz(['Merceğe yaklaşıp TUT. Hüzmeyi parlayan taşa çevir!', 'Bu kez iki mercek var ve sular yükseliyor.', 'Son düzen: üç mercekle ışığı kuleye ulaştır!'][n], 5);
  },
  /** hüzmeyi izle: d.yol noktaları, d.zin isabet eden mercek sayısı, d.vardi hedefe ulaştı mı */
  iz(E) {
    const d = E.d,
      M = d.M;
    let x = d.kay.x,
      z = d.kay.z,
      a = Math.atan2(M[0].x - x, M[0].z - z);
    const yol = (d.yol = [[x, z, 1.75]]);
    d.vardi = false;
    d.zin = 0;
    const g = new Set();
    for (let k = 0; k <= M.length; k++) {
      let en = 34,
        b = null;
      const dx = S(a),
        dz = C(a),
        dene = (c, r, tip) => {
          const u = (c.x - x) * dx + (c.z - z) * dz,
            y = Math.abs((c.x - x) * dz - (c.z - z) * dx);
          if (u > 0.9 && y < r && u < en) {
            en = u;
            b = { c, tip };
          }
        };
      for (const m of M) if (!g.has(m)) dene(m, m.r, 'm');
      dene(d.hed, d.hed.r, 'h');
      if (!b) {
        yol.push([x + dx * en, z + dz * en, 1.9]);
        break;
      }
      yol.push([b.c.x, b.c.z, b.tip === 'h' && d.hed.kule ? d.hed.y - E.W.height(x, z) : 1.9]);
      if (b.tip === 'h') {
        d.vardi = d.zin === M.length;
        break;
      }
      d.zin++;
      g.add(b.c);
      if (b.c.ort) break;
      x = b.c.x;
      z = b.c.z;
      a = yansi(a, b.c.a);
    }
  },
  kare(E, dt) {
    const d = E.d,
      n = E.nokta,
      p = E.p;
    E.can -= dt / (E.m(110, 32, 30) + n * 21);
    if (E.can <= 0) {
      E.can = 0;
      return E.yenil('Son ışık fenere yetişemedi. Önce kaynağa en yakın merceği çevir, sonra sıradakini.');
    }
    // sular: ilk düzende yok; sonra her mercek ayrı zamanda örtülür
    const tepe = n ? E.m(0.7, 0.96, 1.1) * (E.yk ? 0.9 : 1) : 0;
    for (const m of d.M) {
      m.su = n ? Math.max(0, S(E.zaman * E.m(0.42, 0.48, 0.55) + m.faz)) * tepe : 0;
      const o = m.su > 0.82;
      if (o && !m.ort) {
        E.ses('su', { g: 0.35 });
        // akıntı, örttüğü merceği biraz oynatır
        if (d.tut !== m && E.z > 0.7) m.a += (E.rnd() < 0.5 ? -1 : 1) * E.m(0, 0.045, 0.06) * (0.7 + E.rnd() * 0.6) * (E.yk ? 0.5 : 1);
      }
      m.ort = o;
    }
    // tut / bırak
    const y = d.tut || d.M.reduce((a, m) => (hyp(m.x - p.x, m.z - p.z) < (a ? hyp(a.x - p.x, a.z - p.z) : 2.3) ? m : a), null);
    E.tus(y ? (d.tut ? 'Bırak' : 'Tut') : null, d.tut ? 'ok' : 'el');
    if (E.basildi && y) {
      if (d.tut) {
        // bırakınca küçük kaymalar ortalanır
        const f = fark(d.tut.a, d.tut.dogru);
        if (Math.min(f, PI - f) < 0.05) d.tut.a = d.tut.dogru;
        d.tut = null;
      } else {
        d.tut = y;
        E.ses('cark');
      }
      E.F.spd = 0;
    }
    E.mod = d.tut ? 'cevir' : 'yuru';
    if (d.tut) {
      const m = d.tut,
        h = Math.abs(IN.x) > 0.12 ? IN.x : 0;
      m.v = h ? Math.sign(h) * Math.min(Math.abs(h) ** 1.5 * E.m(0.5, 0.6, 0.6), Math.abs(m.v) + dt * 0.55 + 0.02) : 0;
      m.a -= m.v * dt;
      E.F.ry = Math.atan2(m.x - p.x, m.z - p.z);
      if (h && E.zaman > d.ses) {
        d.ses = E.zaman + 0.28;
        E.ses('tik', { g: 0.35 });
      }
    }
    const z0 = d.zin;
    this.iz(E);
    if (d.zin > z0) E.ses('nota' + Math.min(3, d.zin), { g: 0.8 });
    if (d.vardi) {
      d.dol += dt / E.m(1.3, 2.4, 2.8);
      if (!d.v0) E.soyle('Işığı tut!', 'u');
    } else d.dol = Math.max(0, d.dol - dt * 0.25);
    d.v0 = d.vardi;
    E.sayac = d.dol > 0 ? Math.round(Math.min(1, d.dol) * 100) + '%' : '';
    if (d.dol >= 1) {
      E.sayac = '';
      E.mod = 'yuru';
      if (n >= 2) return E.basar();
      E.araNokta();
      this.basla(E, E.nokta);
    }
  },
  hep(E, dt) {
    if (E.hizli) return;
    const d = E.d,
      W = E.W;
    E.saat = 18.2 + (1 - E.can) * 2;
    for (const m of d.M) {
      m.h.rotation.y = m.a;
      m.s.position.y = m.y + 0.06 + m.su * 1.9;
      m.s.scale.y = 0.1 + m.su * 1.9;
      m.s.visible = m.su > 0.02;
      m.g[3].material.opacity = d.tut === m ? 1 : 0.45;
    }
    d.L.forEach((o, i) => {
      const a = d.yol?.[i],
        b = d.yol?.[i + 1];
      o.visible = !!b;
      if (!b) return;
      const p = V(a[0], W.height(a[0], a[1]) + a[2], a[1]),
        q = V(b[0], i + 2 === d.yol.length && !d.vardi && b[2] === 1.9 ? p.y : W.height(a[0], a[1]) + b[2], b[1]);
      o.ger(p, q);
      o.material.opacity = 0.75 + S(E.zaman * 9 + i) * 0.15;
      if (Math.random() < dt * 14) {
        const k = Math.random();
        E.fx({ kind: 'star', p: V(p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k, p.z + (q.z - p.z) * k), c: '#fff6c8', s: [0.12, 0.3], life: 0.5, v: [0, 0.3, 0] });
      }
    });
    d.hg.scale.setScalar(1.6 + d.dol * 3 + S(E.zaman * 5) * 0.2);
  },
});
