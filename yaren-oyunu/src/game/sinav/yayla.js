// Bulut Yaylası · Bulutların Üstünde: dağılan sürüyü ışık halkasına topla, varagele sepetinde dengeni koruyarak
// bulutların üstünden geç, sis inmişken sürüyü bir kez daha topla
import { Geo } from '../../world/kit.js';
import { hayvan } from '../../world/yeni/hayvan.js';
import { IN } from '../../ui/hud.js';
import { sinavEkle } from './cekirdek.js';
import { V } from './arac.js';
import { acik, alanBul, yakinYer } from './yol.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot,
  kis = (x, a, b) => Math.max(a, Math.min(b, x));
const R = 11; // meydan
/** varagele yolu: yaylanın doğu ucundan bulutların üstüne açılıp fenerin yanına döner */
const HAT = [
  [44, 15.2, 30],
  [60, 17, 16],
  [66, 18, -2],
  [62, 18, -20],
  [47, 14.6, -29],
];
const hatYer = u => {
  const k = kis(u, 0, 0.9999) * (HAT.length - 1),
    i = Math.floor(k),
    t = k - i,
    P = j => HAT[kis(j, 0, HAT.length - 1)],
    [a, b, c, d] = [P(i - 1), P(i), P(i + 1), P(i + 2)];
  return [0, 1, 2].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t));
};
const sepetGeo = () => {
  const g = new Geo();
  g.rod([0, 0, 0], [0, 1.3, 0], 0.04, 0.04, 6, '#6a6f74').box(0, -0.08, 0, 0.12, 0.2, 0.6, '#8a8f94');
  g.box(0, -2.95, 0, 1.7, 0.14, 1.5, '#a8713f');
  for (const x of [-1, 1]) {
    g.box(x * 0.82, -2.85, 0, 0.08, 0.6, 1.5, '#c08a52');
    g.box(0, -2.85, x * 0.72, 1.7, 0.6, 0.08, '#c08a52');
    for (const z of [-1, 1]) g.rod([x * 0.78, -2.3, z * 0.68], [0, -0.05, 0], 0.03, 0.03, 5, '#8a6a4a');
  }
  return g;
};
sinavEkle('f_yayla', {
  z: 'yayla',
  ad: 'Bulutların Üstünde',
  ic: 'pati',
  ara: 3,
  sure: 115,
  hata: 2,
  canAd: 'Gün',
  canIc: 'vakit',
  soz: [
    'Uy, bulut kalkti! Koyunlar dağildi, varagele da rüzgâra kaldi. Fener yanacaksa sürü tamam olacak!',
    'Koyun inatçidur: kovalarsan kaçar, arkasina geçersen önune düşer. Hayde, göreyim seni!',
  ],
  nasil: [
    ['pati', 'Koyun senden kaçar. Arkasına geç, onu ışık halkasına doğru yürüt.'],
    ['nota', 'ISLIK yakındaki koyunları sana çağırır. Kenara sıkışana iyi gelir.'],
    ['degis', 'Varagelede sepet yana yatınca çubuğu öbür yana it, dengeni koru.'],
  ],
  yar: { el: ['yel', 'yaprak'], iyi: 'koyunlar ona güvenir, daha sakin yürür' },
  sonuk: 'Bulut yaylayı kapattı...',
  basari: 'Sürü tamam, yayla aydınlık!',
  kur(E) {
    const d = E.d;
    d.o = alanBul(E.W, 33, -19, R, 8);
    d.K = [];
    d.B = [];
    if (!E.hizli) {
      d.h = E.halka(2.9, '#ffe08a', { a: 0.9, w: 0.24, n: 48 });
      d.dd = E.daire(2.8, '#ffe9a8', { a: 0.34 });
      d.gz = E.parilti('#ffe9a8', 5, 0, 0, 0);
      d.isin = E.isin('#fff0b8', 1.2, 0.2);
      d.r = E.ruzgar(28, '#ffffff');
    }
    E.vmax = 5.2;
  },
  temiz(E) {
    const d = E.d;
    for (const k of d.K) if (k.m) E.cikar(k.m);
    for (const b of d.B) if (b.m) E.cikar(b.m);
    for (const k of ['sp', 'hl']) {
      if (d[k]) E.cikar(d[k]);
      d[k] = null;
    }
    d.K = [];
    d.B = [];
    E.F.sabitY = null;
  },
  basla(E, n) {
    const d = E.d,
      W = E.W,
      o = d.o;
    this.temiz(E);
    d.n = n;
    E.can = 1;
    if (n === 1) {
      d.u = 0;
      d.a = 0;
      d.v = 0;
      d.w = 0;
      d.wt = 2.6;
      E.mod = 'sepet';
      E.md = null;
      E.F.camFix = null;
      E.tus(null);
      if (E.ayak) E.ayak.visible = false;
      const q = hatYer(0),
        q2 = hatYer(0.03),
        a = Math.atan2(q2[0] - q[0], q2[2] - q[2]);
      E.kk = { yaw: a + PI, pitch: 0.4, d: 8.5, hiz: 3 };
      if (!E.hizli) {
        d.sp = E.kat(W.mesh(sepetGeo(), 0, 0, 0));
        d.sp.userData.ortak = 1;
        d.sp.rotation.order = 'YXZ';
        const g = new Geo();
        let b = null;
        for (let i = 0; i <= 40; i++) {
          const p = hatYer(i / 40);
          if (b) g.rod([b[0], b[1] + 1.3, b[2]], [p[0], p[1] + 1.3, p[2]], 0.045, 0.045, 5, '#5a5a60');
          b = p;
        }
        d.hl = E.kat(W.mesh(g, 0, 0, 0));
        d.hl.userData.ortak = 1;
        for (const k of ['h', 'dd', 'gz', 'isin']) d[k].visible = false;
      }
      E.yer(q[0], q[2], a);
      E.F.p.y = q[1] - 2.8;
      E.F.sabitY = E.hizli ? null : E.F.p.y;
      if (!E.hizli) {
        E.F.hero.position.copy(E.F.p);
        E.F.snap();
      }
      E.yaz('Varagele bulutların üstünde! Sepet yatınca çubuğu öbür yana it.', 6);
      return;
    }
    // sürü
    E.mod = 'yuru';
    if (E.ayak) E.ayak.visible = true;
    const son = n === 2;
    d.f = yakinYer(W, o[0] + (son ? 0 : 3.4), o[1] + (son ? 0 : -2.4), 1, 3);
    if (!E.hizli) {
      for (const k of ['h', 'dd', 'gz', 'isin']) d[k].visible = true;
      d.h.koy(...d.f);
      d.dd.koy(...d.f);
      const y = W.height(...d.f);
      d.gz.position.set(d.f[0], y + 1.6, d.f[1]);
      d.isin.ger(V(d.f[0], y, d.f[1]), V(d.f[0] + 2, y + 12, d.f[1] - 2));
    }
    const say = son ? 6 : 4;
    for (let i = 0; i < say; i++) {
      let q = null;
      for (let k = 0; k < 40 && !q; k++) {
        const a = E.rnd() * PI * 2,
          r = R * (0.62 + E.rnd() * 0.3),
          x = o[0] + S(a) * r,
          z = o[1] + C(a) * r;
        if (acik(W, x, z, 0.5) && hyp(x - d.f[0], z - d.f[1]) > 4.4 && d.K.every(q => hyp(q.x - x, q.z - z) > 1.4)) q = [x, z];
      }
      q = q || yakinYer(W, o[0] - 6, o[1] + 5, 0.5, 4);
      const k = { x: q[0], z: q[1], a: E.rnd() * 6, v: 0, f: E.rnd() * 9, ic: 0 };
      if (!E.hizli) {
        const N = W.anim.length;
        k.m = E.kat(hayvan(W, 'koyun', k.x, k.z, { c: ['#fbf6ea', '#efe4d0', '#ffffff', '#e8d8c8'][i % 4], col: 0, s: 1.35 }));
        W.anim.length = N; // yürüyüşünü sınav yönetir
        k.m.userData.ortak = 1;
        k.b = k.m.children[0];
        k.g = E.halka(0.75, '#ffb0a0', { a: 0.7, w: 0.12, n: 20 });
      }
      d.K.push(k);
    }
    if (son)
      for (let i = 0; i < 2; i++) {
        const b = { f: i * PI, r: 7.4, h: (i ? -1 : 1) * E.m(0.16, 0.3, 0.34) };
        if (!E.hizli) b.m = E.parilti('#f4f0ff', 5.5, 0, -20, 0);
        d.B.push(b);
      }
    d.is = 0;
    d.cag = 0;
    E.tus('Islık', 'nota');
    E.yer(...yakinYer(W, o[0], o[1] + 1.5, 0.5, 4), PI);
    E.meydan(o, { d: 22, pitch: 0.95, yaw: 0, iz: 0.15 });
    E.yaz(son ? 'Ak bulut indi! Koyunları ürkütüyor, elini çabuk tut.' : 'Dört koyun çayıra dağılmış. Arkalarına geç, ışığa yürüt.', 5);
  },
  sepet(E, dt) {
    const d = E.d,
      x = Math.abs(IN.x) > 0.12 ? IN.x : 0;
    d.u += dt / E.m(24, 26, 28);
    // rüzgâr: önce haber verir, sonra iter
    d.wt -= dt;
    if (d.wt <= 0) {
      if (d.wh) {
        d.w = d.wh * E.m(0.7, 2.15, 2.45) * (0.85 + E.rnd() * 0.3);
        d.wh = 0;
        d.wt = E.m(0.8, 1.15, 1.25);
        d.es = 1;
      } else if (d.es) {
        d.w = 0;
        d.es = 0;
        d.wt = E.m(2.2, 0.95, 0.75) + E.rnd() * 0.8;
      } else {
        d.wh = E.rnd() < 0.5 ? -1 : 1;
        d.wt = E.m(1, 0.62, 0.52);
        E.soyle(d.wh > 0 ? 'Rüzgâr soldan!' : 'Rüzgâr sağdan!', 'u');
        E.ses('ruzgar_es', { g: 0.45 });
      }
    }
    d.v += (d.a * E.m(1, 1.95, 2.3) + d.w * (E.yk ? 0.82 : 1) + x * 4.6 - d.v * 0.9) * dt;
    d.a += d.v * dt;
    if (Math.abs(d.a) > 0.66) {
      E.yanlisYap();
      E.soyle('Sepet savruldu!', 'k');
      d.a *= 0.25;
      d.v = 0;
      E.hasar(E.m(0.12, 0.25, 0.3), 'Sepet çok sallandı. Rüzgârın geldiği yana değil, yattığı yanın tersine it; küçük küçük.');
      if (!E.on) return;
    }
    E.iyi(dt * 0.012);
    const q = hatYer(d.u),
      q2 = hatYer(d.u + 0.02),
      a = Math.atan2(q2[0] - q[0], q2[2] - q[2]);
    d.ya = a;
    E.kk.yaw = a + PI;
    E.F.ry = a;
    E.F.spd = 0;
    // asılı sepet: yatınca yol yönüne dik kayar
    E.p.set(q[0] - S(d.a) * 2.85 * C(a), q[1] - 2.85 * C(d.a), q[2] + S(d.a) * 2.85 * S(a));
    if (!E.hizli) E.F.sabitY = E.p.y;
    E.sayac = `%${Math.min(100, Math.round(d.u * 100))}`;
    if (d.u >= 1) {
      E.sayac = '';
      E.araNokta();
      if (!E.hizli) E.F.hero.rotation.z = 0;
      this.basla(E, 2);
    }
  },
  kare(E, dt) {
    const d = E.d,
      p = E.p,
      W = E.W,
      o = d.o;
    if (d.n === 1) return this.sepet(E, dt);
    // gün azalır
    E.can -= dt / E.m(150, d.n ? 36 : 33, d.n ? 33 : 30);
    if (E.can <= 0) {
      E.can = 0;
      return E.yenil('Bulut bastırdı. Bir koyunla uğraşma, yakın duranları birlikte sür; sıkışana ıslık çal.');
    }
    d.is = Math.max(0, d.is - dt);
    d.cag = Math.max(0, d.cag - dt);
    E.tus(d.is ? null : 'Islık', 'nota');
    if (E.basildi && !d.is) {
      d.is = E.m(3.5, 5.5, 6.5);
      d.cag = 1.7;
      E.ses('islik');
      E.sok(V(p.x, p.y + 0.4, p.z), '#fff0b8', 8, 0.7);
    }
    for (const b of d.B) {
      b.f += b.h * dt;
      b.x = o[0] + S(b.f) * b.r;
      b.z = o[1] + C(b.f) * b.r * 0.85;
    }
    const kc = E.m(2.5, 3.1, 3.3) * (E.yk ? 0.88 : 1);
    let ic = 0;
    for (const k of d.K) {
      const hx = k.x - p.x,
        hz = k.z - p.z,
        u = hyp(hx, hz) || 1,
        fx = d.f[0] - k.x,
        fz = d.f[1] - k.z,
        fu = hyp(fx, fz) || 1;
      let vx = 0,
        vz = 0;
      if (k.ic) {
        // halkada sakin durur
        ic++;
        if (fu > 1.7) {
          vx = (fx / fu) * 0.9;
          vz = (fz / fu) * 0.9;
        }
      } else {
        if (u < kc) {
          const g = E.m(2.6, 3.6, 3.9) * (0.45 + 0.55 * (1 - u / kc)),
            s = S(E.zaman * 1.3 + k.f) * E.m(0.15, 0.42, 0.5),
            a = Math.atan2(hx, hz) + s;
          vx += S(a) * g;
          vz += C(a) * g;
          // ışığa yakınken içeri çekilir
          if (fu < 4.6) {
            vx += (fx / fu) * 1.1;
            vz += (fz / fu) * 1.1;
          }
        } else if (d.cag > 0 && u < 8) {
          vx -= (hx / u) * 1.9;
          vz -= (hz / u) * 1.9;
        } else if (S(E.zaman * 0.5 + k.f) > 0.35) {
          vx += S(k.f + E.zaman * 0.3) * 0.6;
          vz += C(k.f + E.zaman * 0.3) * 0.6;
        }
        for (const b of d.B) {
          const bx = k.x - b.x,
            bz = k.z - b.z,
            bu = hyp(bx, bz) || 1;
          if (bu < 3) {
            vx += (bx / bu) * 2.4;
            vz += (bz / bu) * 2.4;
          }
        }
        // meydanın kenarı içeri iter
        const ox = k.x - o[0],
          oz = k.z - o[1],
          ou = hyp(ox, oz);
        if (ou > R - 1.4) {
          vx -= (ox / ou) * (ou - R + 1.4) * 3;
          vz -= (oz / ou) * (ou - R + 1.4) * 3;
        }
      }
      for (const q of d.K) {
        if (q === k) continue;
        const x = k.x - q.x,
          z = k.z - q.z,
          w = hyp(x, z) || 1;
        if (w < 1.15) {
          vx += (x / w) * 1.4;
          vz += (z / w) * 1.4;
        }
      }
      k.vx = (k.vx || 0) + (vx - (k.vx || 0)) * Math.min(1, dt * 6);
      k.vz = (k.vz || 0) + (vz - (k.vz || 0)) * Math.min(1, dt * 6);
      // önünde engel varsa çevresinden dolanır (son döndüğü yanı yeğler)
      const hv = hyp(k.vx, k.vz);
      if (hv > 0.05) {
        const y0 = Math.atan2(k.vx, k.vz),
          yn = k.yn || 1;
        for (const s of [0, 0.7 * yn, 1.4 * yn, -0.7 * yn, -1.4 * yn]) {
          const ux = S(y0 + s),
            uz = C(y0 + s);
          if (!acik(W, k.x + ux * 0.4, k.z + uz * 0.4, 0.35) || !acik(W, k.x + ux * hv * dt, k.z + uz * hv * dt, 0.35)) continue;
          k.x += ux * hv * dt;
          k.z += uz * hv * dt;
          if (s) k.yn = Math.sign(s);
          break;
        }
      }
      if (!k.ic && fu < 2.7) {
        k.ic = 1;
        ic++;
        E.ses('iyi');
        E.ses('koyun', { g: 0.6 });
        E.iyi(0.08);
        E.soyle(['Bir koyun daha!', 'Aferin!', 'Işığa geldi!'][ic % 3], 'i');
        E.fx({ kind: 'star', n: 14, p: V(k.x, W.height(k.x, k.z) + 1, k.z), r: 0.5, sp: [0.8, 2.4], c: ['#ffe9a0', '#ffffff'], s: [0.2, 0.5], life: 0.9 });
      }
    }
    E.sayac = `${ic} / ${d.K.length} koyun`;
    // sis öbeği kahramanı yavaşlatır, alevi kemirir
    E.vk = 1;
    for (const b of d.B)
      if (hyp(b.x - p.x, b.z - p.z) < 2) {
        E.vk = 0.6;
        E.can -= dt * E.m(0.02, 0.06, 0.07);
      }
    const ox = p.x - o[0],
      oz = p.z - o[1],
      q = hyp(ox, oz);
    if (q > R + 0.6) {
      p.x = o[0] + (ox / q) * (R + 0.6);
      p.z = o[1] + (oz / q) * (R + 0.6);
    }
    if (ic >= d.K.length) {
      E.sayac = '';
      if (d.n === 2) return E.basar();
      E.araNokta();
      this.basla(E, 1);
      if (!E.hizli) E.F.snap();
    }
  },
  sil(E) {
    this.temiz(E);
  },
  hep(E, dt) {
    if (E.hizli) return;
    const d = E.d,
      t = E.zaman,
      W = E.W;
    if (d.n === 1) {
      const q = hatYer(d.u || 0);
      d.sp.position.set(q[0], q[1], q[2]);
      d.sp.rotation.set(0, d.ya ?? E.F.ry, -(d.a || 0));
      E.F.hero.rotation.z = -(d.a || 0);
      E.durus('denge');
      const yan = (d.ya || 0) + PI / 2;
      d.r.ayar(d.w ? (d.w > 0 ? yan : yan + PI) + PI : yan, d.w ? 1 : d.wh ? 0.3 : 0.08, 16);
      d.r.kare(dt, q[0], q[1] - 3, q[2]);
      return;
    }
    E.durus(null);
    d.r.ayar(1, 0.05, 4);
    d.r.kare(dt, E.p.x, E.p.y, E.p.z);
    d.h.material.opacity = 0.7 + S(t * 3) * 0.2;
    for (const k of d.K) {
      const v = hyp(k.vx || 0, k.vz || 0);
      if (v > 0.25) {
        let f = Math.atan2(k.vx, k.vz) - k.a;
        f -= Math.round(f / (2 * PI)) * 2 * PI;
        k.a += f * Math.min(1, dt * 7);
      }
      k.f2 = (k.f2 || 0) + v * dt * 5;
      k.m.position.set(k.x, W.height(k.x, k.z) + Math.abs(S(k.f2)) * 0.09 * Math.min(1, v), k.z);
      k.m.rotation.y = k.a;
      k.m.rotation.x = S(k.f2) * 0.05 * Math.min(1, v);
      if (k.b) k.b.rotation.x = v < 0.3 ? Math.max(0, S(t * 0.6 + k.f)) * 0.7 : 0;
      k.g.koy(k.x, k.z);
      k.g.visible = !k.ic;
    }
    for (const b of d.B) {
      b.m.position.set(b.x, W.height(b.x, b.z) + 1.2, b.z);
      b.m.scale.setScalar(5.6 + S(t * 1.4 + b.f) * 0.5);
      if (Math.random() < dt * 14)
        E.fx({
          kind: 'smoke',
          p: V(b.x, W.height(b.x, b.z) + 0.8, b.z),
          r: 1.4,
          sp: [0.1, 0.6],
          c: ['#ffffff', '#e8e4f8'],
          s: 1.1,
          s1: 2.2,
          life: 1.4,
          a: 0.5,
          add: false,
        });
    }
    E.isaret(d.K.filter(k => !k.ic).map(k => ({ x: k.x, y: W.height(k.x, k.z) + 0.6, z: k.z, c: '#ffd0c0' })));
  },
});
