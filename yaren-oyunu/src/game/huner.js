// Hüner: yarenler elementleriyle dünyadaki engelleri açar (oyuklar, kuleler, kapılar, bilmeceler)
import * as THREE from 'three';
import { E as EG, G, damp, toScreen, tween, wait } from '../core.js';
import { Actor } from '../gfx/models.js';
import { ELEM } from '../data/elements.js';
import { HTUR, HUNER } from '../data/huner.js';
import { P, STORY } from '../data/story.js';
import { gorevEkle } from '../data/gorev.js';
import { SPECIES } from '../data/species.js';
import { h, icon, root } from '../ui/dom.js';
import { ask, say, toast } from '../ui/hud.js';
import { ring } from '../ui/ring.js';
import { gosterge } from '../ui/hudek.js';
import * as X from '../world/engelg.js';
import { well } from '../world/props.js';
import { S, SET, avgLv, fl, healAll, set } from './state.js';
import { tarifVer } from './toplama.js';
import { eklenti, olay } from './eklenti.js';
import { V, gunN, hyp, karis, ses, tohum } from './mek.js';
const PI = Math.PI,
  sin = Math.sin,
  cos = Math.cos;
/** S.huner: { kimlik: evre } ; evre 1 ve üstü açılmış, HSON.tür tamamlanmış */
const H = () => (S.huner = S.huner || {});
const HSON = { yazi: 2, duzenek: 2, kandil: 2, ayna: 2, semaver: 2 },
  bitis = t => HSON[t] || 1;
export const hunerId = (z, i) => z + i;
export const hunerBitti = (z, i) => (S.huner?.[z + i] || 0) >= bitis(HUNER[z][i][0]);
/** bölgede açılan / toplam */
export const hunerSay = z => [(HUNER[z] || []).filter((_, i) => hunerBitti(z, i)).length, (HUNER[z] || []).length];
/** şu anki bölgenin engelleri (denetim) */
export const hunerler = () => L;
export const hunerToplam = () => Object.keys(HUNER).reduce((a, z) => a + hunerSay(z)[0], 0);
let L = [], // bu bölgedeki engeller
  yaren = null, // hüner gösteren geçici yaren
  akan = null;
/** yerel noktayı dünyaya çevirir */
const yer = (e, u, v, ry = e.ry) => [e.x + u * cos(ry) + v * sin(ry), e.z - u * sin(ry) + v * cos(ry)];
const kon = (e, g, x, y, z, ry = 0) => {
  const m = e.W.mesh(g, x, y, z);
  m.rotation.y = ry;
  return m;
};
/** noktanın çevresindeki alçak ve orta zemin arası: eğimde parça havada kalmaz */
const taban = (W, x, z, R) => {
  let m = 99,
    t = 0;
  for (let i = 0; i < 8; i++) {
    const y = W.T.h(x + sin(i * 0.785) * R, z + cos(i * 0.785) * R);
    m = Math.min(m, y);
    t += y / 8;
  }
  return Math.min(W.T.h(x, z), (m + t) / 2);
};
const col = (e, x, z, r) => e.W.collide(x, z, r);
const carp = (e, u, v, r) => col(e, ...yer(e, u, v), r);
const kalkCarp = e => {
  for (const c of e.kc || []) e.W.uncollide(c);
  e.kc = [];
};
/** sandık: { x, y, z, ry } ; engelin ödülü */
const sandik = (F, e, x, y, z, ry) => {
  const q = { id: 'h_' + e.id, x, z, y, sy: y != null, r: 1.9 }; // sy: yüksekliği belli (kule tepesi, adacık)
  if (!e.hafif) F.sandikKur(q, ry);
  q.col = y == null ? col(e, x, z, 0.6) : null;
  e.s = q;
  return q;
};
const toz = (F, p, c, n = 14, s = 0.7) =>
  F.fx.emit({ kind: 'smoke', n, p, r: 0.9, sp: [0.4, 1.4], v: [0, 0.6, 0], c, s, s1: s * 2.4, life: [0.6, 1.2], a: 0.5, add: false });
const kivilcim = (F, p, c, n = 16) => F.fx.emit({ kind: 'star', n, p, r: 0.4, sp: [0.8, 2.4], v: [0, 1.6, 0], c, s: [0.2, 0.42], life: [0.5, 1.1] });
const kirinti = (F, p, c, n = 22) => F.fx.emit({ kind: 'chip', n, p, r: 0.7, sp: [1.5, 4], v: [0, 2.6, 0], g: -9, c, s: [0.12, 0.3], life: [0.6, 1.1], add: false });
// ---------------- oyuklu türler: ağzı kapalı taş halka ----------------
const oyukKur = (F, e) => {
  e.y = taban(e.W, e.x, e.z, 2.4);
  kon(e, X.oyuk(F.zone), e.x, e.y, e.z, e.ry);
  for (const [x, z, r] of X.OYUK) carp(e, x, z, r);
  const [ax, az] = yer(e, 0, 2.15);
  e.ax = ax;
  e.az = az;
  e.ay = e.W.T.h(ax, az);
  const [sx, sz] = yer(e, 0, -0.75);
  sandik(F, e, sx, undefined, sz, e.ry);
};
const agizKapat = e => {
  e.kc = [-0.8, 0, 0.8].map(u => carp(e, u, 2.15, 0.5));
};
const oyukT = (geo, ac) => ({
  kur(F, e) {
    oyukKur(F, e);
    if (!e.ev) {
      e.m = kon(e, geo(F), e.ax, e.ay, e.az, e.ry);
      agizKapat(e);
    } else if (e.t === 'catlak') kon(e, X.moloz(F.zone), e.ax, e.ay, e.az, e.ry);
  },
  async ac(F, e) {
    await ac(F, e);
    e.W.scene.remove(e.m);
    e.m = null;
    kalkCarp(e);
  },
});
const kucult = (e, sn, f) =>
  tween(sn, k => {
    e.m.scale.set(1 - k * 0.25, Math.max(0.02, 1 - k), 1 - k * 0.25);
    f?.(k);
  });
const T = {
  diken: oyukT(
    () => X.diken(),
    async (F, e) => {
      ses('alev', 's_koz');
      await kucult(e, 1.3, k => {
        if (Math.random() < 0.8)
          F.fx.emit({
            kind: 'flame',
            n: 3,
            p: V(...yer3(e, (Math.random() - 0.5) * 2.2, 2.15, 0.2 + (1 - k) * Math.random())),
            r: 0.2,
            v: [0, 1.5, 0],
            c: ['#ffd27a', '#ff8a3a', '#ff5a2a'],
            s: [0.4, 0.9],
            life: [0.35, 0.7],
          });
      });
      toz(F, V(e.ax, e.ay + 0.3, e.az), '#7a6a70', 10);
    },
  ),
  buz: oyukT(
    () => X.buzKapi(),
    async (F, e) => {
      ses('su', 'su');
      await kucult(e, 1.5, k => {
        if (Math.random() < 0.8)
          F.fx.emit({
            kind: 'drop',
            n: 3,
            p: V(...yer3(e, (Math.random() - 0.5) * 2.2, 2.2, 0.2 + (1 - k) * Math.random() * 1.4)),
            r: 0.2,
            v: [0, 0.8, 0],
            g: -5,
            c: ['#e6f8ff', '#9fd8f6'],
            s: [0.14, 0.3],
            life: [0.4, 0.8],
            add: false,
          });
      });
      toz(F, V(e.ax, e.ay + 0.4, e.az), '#f4fbff', 12);
    },
  ),
  catlak: oyukT(
    F => X.catlak(F.zone),
    async (F, e) => {
      const x = e.m.position.x;
      for (let i = 0; i < 2; i++) {
        ses('kir', 's_tas', { r: 0.9 + i * 0.15 });
        kirinti(F, V(e.ax, e.ay + 0.9, e.az), X.tasR(F.zone).slice(0, 2), 12);
        await tween(0.22, k => {
          e.m.position.x = x + sin(k * 25) * 0.07 * (1 - k);
        });
      }
      ses('gurle', 'kir');
      G.shake = 0.35;
      kirinti(F, V(e.ax, e.ay + 0.7, e.az), X.tasR(F.zone).slice(0, 2), 34);
      toz(F, V(e.ax, e.ay + 0.6, e.az), '#d8cabb', 16, 0.9);
      kon(e, X.moloz(F.zone), e.ax, e.ay, e.az, e.ry);
      e.m.visible = false;
      await wait(0.3);
    },
  ),
  toz: oyukT(
    F => X.toz(/doruk|yayla/.test(F.zone) ? 1 : 0),
    async (F, e) => {
      ses('ruzgar_es', 's_yel');
      const c = /doruk|yayla/.test(F.zone) ? ['#ffffff', '#dfeaf8'] : ['#ecd7a8', '#d9bf8a'];
      await kucult(e, 1.2, () => {
        if (Math.random() < 0.9)
          F.fx.emit({
            kind: 'smoke',
            n: 2,
            p: V(...yer3(e, (Math.random() - 0.5) * 2.4, 2, 0.4)),
            r: 0.3,
            v: [-sin(e.ry) * 3.4, 1.7, -cos(e.ry) * 3.4],
            c,
            s: 0.6,
            s1: 1.8,
            life: [0.6, 1.1],
            a: 0.6,
            add: false,
          });
      });
    },
  ),
  kapi: {
    kur(F, e) {
      oyukKur(F, e);
      const [gx, gz] = yer(e, 3.1, 3.2);
      e.gx = gx;
      e.gz = gz;
      const y = e.W.T.h(gx, gz);
      kon(e, X.gulDirek(), gx, y, gz, e.ry);
      col(e, gx, gz, 0.34);
      const [cx, cz] = yer(e, 3.1, 3.46);
      e.cark = kon(e, X.gulCark(), cx, y + 2.2, cz, e.ry);
      e.cark.rotation.order = 'YXZ';
      e.v = e.ev ? 2.4 : 0;
      if (!e.ev) {
        e.m = kon(e, X.tasKapi(F.zone), e.ax, e.ay, e.az, e.ry);
        agizKapat(e);
      }
    },
    kare(F, e, dt) {
      e.v = damp(e.v, e.ev ? 2.4 : 0, 0.8, dt);
      e.cark.rotation.z -= (e.v + (e.ev ? 0 : Math.max(0, sin(G.t * 0.7)) * 0.08)) * dt;
    },
    async ac(F, e) {
      ses('ruzgar_es', 's_yel');
      e.v = 16;
      await wait(0.7);
      ses('gurle', 'kir', { g: 0.6 });
      const y = e.m.position.y;
      await tween(1.3, k => {
        e.m.position.y = y - k * 2.05;
        G.shake = 0.08;
        if (Math.random() < 0.4) toz(F, V(e.ax, e.ay + 0.1, e.az), '#d8cabb', 1, 0.5);
      });
      e.W.scene.remove(e.m);
      kalkCarp(e);
    },
  },
  // ---------------- kule: sarmaşıkla tırmanılır ----------------
  kule: {
    kur(F, e) {
      e.y = taban(e.W, e.x, e.z, 1.5);
      kon(e, X.kule(F.zone), e.x, e.y, e.z, e.ry);
      for (let i = 0; i < 6; i++) carp(e, sin(i * 1.047) * 0.78, cos(i * 1.047) * 0.78, 0.72);
      e.ust = e.y + X.KULE_H;
      const [ax, az] = yer(e, 0, 1.72);
      e.ax = ax;
      e.az = az;
      e.ay = e.W.T.h(ax, az);
      e.f = kon(e, X.filiz(), ax, e.ay + 0.02, az, e.ry);
      if (e.ev) this.sar(e, 1);
      const [sx, sz] = yer(e, 0, -0.45);
      sandik(F, e, sx, e.ust, sz, e.ry);
    },
    sar(e, k) {
      if (!e.m) e.m = kon(e, X.sarmasik(), ...yer3b(e, 0, 1.78, e.y), e.ry);
      e.m.scale.y = Math.max(0.02, k);
      e.f.visible = k < 0.1;
    },
    async ac(F, e) {
      ses('gorev_adim', 'esya');
      await tween(1.5, k => {
        this.sar(e, k);
        if (Math.random() < 0.7)
          F.fx.emit({
            kind: 'leaf',
            n: 2,
            p: V(e.ax, e.y + k * X.KULE_H, e.az),
            r: 0.4,
            sp: [0.4, 1],
            v: [0, 0.6, 0],
            c: ['#8fd06a', '#ffe07a', '#ff9ac0'],
            s: [0.18, 0.32],
            life: [0.6, 1.1],
            add: false,
          });
      });
    },
  },
  // ---------------- kuyu: kova yüzeye çıkar, ödül doğrudan ----------------
  kuyu: {
    kur(F, e) {
      e.y = taban(e.W, e.x, e.z, 0.8);
      kon(e, well(), e.x, e.y, e.z, e.ry);
      col(e, e.x, e.z, 0.95);
      e.ax = e.x;
      e.az = e.z;
      e.ay = e.y;
      e.su = new THREE.Mesh(suG(), new THREE.MeshBasicMaterial({ color: e.ev ? '#58b8e0' : '#3d3440' }));
      e.su.userData.keep = 1;
      e.su.position.set(e.x, e.y + (e.ev ? 0.62 : 0.31), e.z);
      e.W.scene.add(e.su);
      if (e.ev && !fl('h_' + e.id)) e.k = kon(e, X.kova(), e.x, e.y + 0.55, e.z, 0.4);
    },
    sil(e) {
      e.su.material.dispose();
    },
    kare(F, e) {
      if (e.k && e.ev) e.k.position.y = e.y + 0.55 + sin(G.t * 1.6) * 0.03;
      if (e.k && !F.busy && Math.random() < 0.03) kivilcim(F, V(e.x, e.y + 1.1, e.z), ['#ffe9a0'], 1);
    },
    async ac(F, e) {
      ses('su', 'su');
      e.su.material.color.set('#58b8e0');
      e.k = kon(e, X.kova(), e.x, e.y + 0.2, e.z, 0.4);
      await tween(1.4, k => {
        e.su.position.y = e.y + 0.31 + k * 0.31;
        e.k.position.y = e.y + 0.2 + k * 0.35;
        if (Math.random() < 0.6)
          F.fx.emit({
            kind: 'drop',
            n: 2,
            p: V(e.x, e.y + 0.8, e.z),
            r: 0.4,
            sp: [0.4, 1.2],
            v: [0, 1.6, 0],
            g: -5,
            c: ['#e8fbff', '#8fd8ff'],
            s: [0.12, 0.24],
            life: 0.6,
            add: false,
          });
      });
    },
  },
  // ---------------- yazıt: kazı yerini gösterir ----------------
  yazi: {
    kur(F, e) {
      e.y = taban(e.W, e.x, e.z, 0.5);
      kon(e, X.yazit(F.zone), e.x, e.y, e.z, e.ry);
      col(e, e.x, e.z, 0.62);
      const [ax, az] = yer(e, 0, 0.7);
      e.ax = ax;
      e.az = az;
      e.ay = e.y + 0.4;
      if (e.ev) kon(e, X.yazitIsik(), e.x, e.y, e.z, e.ry);
      if (e.ev === 1) this.goster(F, e);
      if (e.ev === 2) this.sand(F, e);
    },
    goster(F, e) {
      const [x, z] = e.o.b;
      e.m = kon(e, X.kazi(), x, e.W.T.h(x, z), z, 0.5);
    },
    sand(F, e) {
      const [x, z, ry] = e.o.b;
      sandik(F, e, x, undefined, z, ry);
    },
    kare(F, e) {
      if (e.ev === 1 && !F.busy && Math.random() < 0.06)
        F.fx.emit({ kind: 'glow', p: V(e.o.b[0], e.W.T.h(...e.o.b) + 0.2, e.o.b[1]), r: 0.4, v: [0, 1, 0], c: '#fff0b0', s: 0.4, life: 1.6 });
    },
    async ac(F, e) {
      const m = kon(e, X.yazitIsik(), e.x, e.y, e.z, e.ry);
      ses('fener', 'isilti');
      await tween(1.1, k => {
        m.scale.setScalar(0.96 + k * 0.04);
        if (Math.random() < 0.5)
          F.fx.emit({ kind: 'glow', p: V(e.ax, e.y + 0.5 + Math.random(), e.az), r: 0.4, v: [0, 0.5, 0], c: ['#fff2b0', '#ffc9dd'], s: 0.35, life: 0.9 });
      });
      this.goster(F, e);
      await say({ n: 'Dilsiz Yazıt' }, e.o.soz);
      F.hedefKoy({ z: F.zone, x: e.o.b[0], y: e.o.b[1], t: 'Yazıtın anlattığı yeri bul, toprağı kaz.', s: 'Yazıtın Sırrı' });
    },
  },
  // ---------------- ezgi kutusu ----------------
  duzenek: {
    kur(F, e) {
      e.y = taban(e.W, e.x, e.z, 1);
      kon(e, X.duzenek(), e.x, e.y, e.z, e.ry);
      for (const u of [-0.6, 0, 0.6]) carp(e, u, 0, 0.5);
      const [ax, az] = yer(e, 0, 0.5);
      e.ax = ax;
      e.az = az;
      e.ay = e.y + 0.4;
      e.amp = [0, 1, 2, 3].map(i => {
        const [x, z] = yer(e, -0.63 + i * 0.42, 0);
        const a = kon(e, X.ampul(i), x, e.y + 1.04, z),
          b = kon(e, X.ampulY(i), x, e.y + 1.04, z);
        b.visible = e.ev === 2;
        a.visible = !b.visible;
        return { a, b, x, z };
      });
      const [sx, sz] = yer(e, 2, 0.5);
      if (e.ev === 2) sandik(F, e, sx, undefined, sz, e.ry);
      e.sx = sx;
      e.sz = sz;
    },
    yak(F, e, i, v) {
      const q = e.amp[i];
      q.b.visible = v;
      q.a.visible = !v;
      if (v) {
        ses('nota' + i, 'nota0');
        F.fx.emit({ kind: 'glow', p: V(q.x, e.y + 1.25, q.z), c: X.DUZ_RENK[i], s: 1.6, s1: 2.2, life: 0.5 });
      }
    },
    async ac(F, e) {
      ses('s_simsek', 'fener');
      for (let k = 0; k < 6; k++) {
        this.yak(F, e, k % 4, true);
        await wait(0.09);
        this.yak(F, e, k % 4, false);
      }
    },
    async oyna(F, e) {
      const n = e.o.n || 4,
        r = tohum(e.id + 'ezgi'),
        D = Array.from({ length: n }, () => (r() * 4) | 0);
      for (let i = 1; i < n; i++) if (D[i] === D[i - 1]) D[i] = (D[i] + 1 + ((r() * 3) | 0)) % 4;
      if (window.__dev) window.__dev.ezgi = D;
      const cal = async k => {
        for (const i of D.slice(0, k)) {
          this.yak(F, e, i, true);
          await wait(0.42);
          this.yak(F, e, i, false);
          await wait(0.14);
        }
      };
      if (!fl('duzenek0')) {
        set('duzenek0');
        await say(null, 'Düzenek bir ezgi çalıyor, her turda bir ses uzuyor. Camların sırasını aklında tut, sonra sen çal.');
      }
      for (let k = 2; k <= n; k++) {
        await wait(0.35);
        await cal(k);
        const g = SET.oto
          ? D.slice(0, k)
          : await sirala(D.slice(0, k), i => {
              this.yak(F, e, i, true);
              setTimeout(() => e.amp && this.yak(F, e, i, false), 260);
            });
        if (!g) return false;
        if (g.some((v, i) => v !== D[i])) {
          ses('hayir', 'hayir');
          toast('Sıra şaştı. Düzenek baştan çalmaya hazır.', icon('nota'), null);
          return false;
        }
      }
      ses('gorev_adim', 'hazine');
      for (const q of e.amp) {
        q.b.visible = true;
        q.a.visible = false;
      }
      await cikar(F, e, e.sx, e.sz, e.ry);
      return true;
    },
  },
  // ---------------- kandil bilmecesi ----------------
  kandil: {
    kur(F, e) {
      e.y = taban(e.W, e.x, e.z, 0.6);
      kon(e, X.anaKandil(), e.x, e.y, e.z, e.ry);
      col(e, e.x, e.z, 0.78);
      e.ax = e.x;
      e.az = e.z;
      e.ay = e.y + 0.5;
      const L = karis(e.o.sira, tohum(e.id)),
        n = L.length;
      e.K = L.map((k, i) => {
        const a = PI * (0.62 + (0.76 * i) / (n - 1)) * 1.0 + (n > 3 ? -0.0 : 0),
          [x, z] = yer(e, sin(a) * 2.65, cos(a) * 2.65),
          y = e.W.T.h(x, z);
        kon(e, X.kandilTas(k), x, y, z, e.ry + a + PI);
        col(e, x, z, 0.42);
        return { k, x, z, y, on: e.ev === 2 };
      });
      e.dizi = [];
      if (e.ev === 2) this.sand(F, e);
    },
    sand(F, e) {
      const [x, z] = yer(e, 0, 1.9);
      sandik(F, e, x, undefined, z, e.ry);
    },
    kare(F, e, dt) {
      if (F.busy > 1) return;
      const al = (x, y, z, s) =>
        F.fx.emit({ kind: 'flame', p: V(x, y, z), r: 0.1, v: [0, 1, 0], c: ['#ffd27a', '#ff9a3a', '#ff6a2a'], s: [s * 0.6, s], life: [0.3, 0.6] });
      if (hyp(F.p.x - e.x, F.p.z - e.z) > 40) return;
      if (e.ev && Math.random() < dt * 26) al(e.x, e.y + 1.15, e.z, 0.75);
      for (const q of e.K) if (q.on && Math.random() < dt * 16) al(q.x, q.y + 1.42, q.z, 0.42);
    },
    async ac(F, e) {
      ses('alev', 's_koz');
      F.fx.shock(V(e.x, e.y + 1, e.z), '#ffb45a', 3, 0.7);
      await wait(0.5);
      await say({ n: 'Kandil Bilmecesi' }, e.o.soz);
      await say(null, 'Taş kandilleri bilmecenin sırasıyla yak. Şaşırırsan hepsi söner, yeniden denersin.');
    },
    async yak(F, e, q) {
      F.face(q);
      F.hero.anim.pose = 'isaret';
      ses('alev', 's_koz', { r: 1.2 });
      const a = V(F.p.x, F.p.y + 1, F.p.z),
        b = V(q.x, q.y + 1.4, q.z);
      await tween(0.35, k => F.fx.emit({ kind: 'flame', p: a.clone().lerp(b, k), v: [0, 0.4, 0], c: '#ffb45a', s: 0.4, life: 0.4 }));
      F.hero.anim.pose = null;
      q.on = true;
      e.dizi.push(q.k);
      const i = e.dizi.length - 1;
      if (e.dizi[i] !== e.o.sira[i]) {
        await wait(0.35);
        ses('hayir', 'hayir');
        for (const k of e.K) {
          if (k.on) toz(F, V(k.x, k.y + 1.5, k.z), '#a9a0b0', 5, 0.35);
          k.on = false;
        }
        e.dizi = [];
        toast('Alevler söndü. Bilmeceyi büyük kandilden yeniden okuyabilirsin.', icon('ates'), null);
        return;
      }
      ses('nota' + (i % 4), 'tik');
      if (e.dizi.length === e.o.sira.length) {
        ses('gorev_adim', 'hazine');
        const [x, z] = yer(e, 0, 1.9);
        await cikar(F, e, x, z, e.ry);
        await bitir(F, e);
      }
    },
  },
  // ---------------- ayna bilmecesi ----------------
  ayna: {
    N: [
      [-2.5, -1.5],
      [2.2, -1.7],
      [-1.6, 1.1],
      [2.5, 1.7],
    ],
    kur(F, e) {
      e.y = taban(e.W, e.x, e.z, 2.6);
      e.Q = this.N.map(([u, v], i) => {
        const [x, z] = yer(e, u, v),
          y = e.W.T.h(x, z);
        col(e, x, z, i % 3 ? 0.46 : 0.55);
        return { x, z, y };
      });
      const [a, , , d] = e.Q;
      e.ax = a.x;
      e.az = a.z;
      e.ay = a.y + 0.4;
      e.y1 = Math.max(...e.Q.map(q => q.y)) + 1.25;
      e.a0 = kon(e, X.billur(e.ev ? 1 : 0), a.x, a.y, a.z, 0);
      e.b0 = kon(e, X.billur(e.ev === 2 ? 1 : 0), d.x, d.y, d.z, 1);
      const r = tohum(e.id);
      for (const i of [1, 2]) {
        const q = e.Q[i],
          n = e.Q[i + 1];
        kon(e, X.aynaAyak(), q.x, q.y, q.z, 0);
        q.dog = Math.atan2(n.x - q.x, n.z - q.z);
        q.k = e.ev === 2 ? 0 : 1 + ((r() * 3) | 0);
        q.bas = kon(e, X.aynaBas(), q.x, e.y1, q.z, q.dog + q.k * (PI / 2));
      }
      e.isin = [0, 1, 2].map(() => {
        const m = new THREE.Mesh(
          isinG(),
          new THREE.MeshBasicMaterial({ color: '#fff0b8', transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false }),
        );
        m.userData.keep = 1;
        m.visible = false;
        e.W.scene.add(m);
        return m;
      });
      this.ciz(e);
      if (e.ev === 2) this.sand(F, e);
    },
    sil(e) {
      for (const m of e.isin) m.material.dispose();
    },
    sand(F, e) {
      const [x, z] = yer(e, 0.4, 0.2);
      sandik(F, e, x, undefined, z, e.ry);
    },
    ciz(e, ev = e.ev) {
      const koy = (m, a, x, z) => {
        const L = hyp(x - a.x, z - a.z);
        m.visible = true;
        m.position.set((a.x + x) / 2, e.y1, (a.z + z) / 2);
        m.rotation.set(0, Math.atan2(x - a.x, z - a.z), 0);
        m.scale.set(1, 1, L);
      };
      for (const m of e.isin) m.visible = false;
      if (!ev) return;
      koy(e.isin[0], e.Q[0], e.Q[1].x, e.Q[1].z);
      for (const i of [1, 2]) {
        const q = e.Q[i];
        if (q.k % 4) {
          const a = q.dog + q.k * (PI / 2);
          koy(e.isin[i], q, q.x + sin(a) * 3.2, q.z + cos(a) * 3.2);
          return;
        }
        koy(e.isin[i], q, e.Q[i + 1].x, e.Q[i + 1].z);
      }
    },
    kare(F, e) {
      if (e.ev) for (const m of e.isin) m.material.opacity = 0.6 + sin(G.t * 5) * 0.12;
    },
    async ac(F, e) {
      ses('fener', 'isilti');
      e.W.scene.remove(e.a0);
      e.a0 = kon(e, X.billur(1), e.Q[0].x, e.Q[0].y, e.Q[0].z, 0);
      this.ciz(e, 1);
      kivilcim(F, V(e.ax, e.y1, e.az), ['#fff0b8', '#ffc9dd']);
      await wait(0.6);
    },
    async cevir(F, e, i) {
      const q = e.Q[i];
      F.face(q);
      ses('cark', 'tik', { r: 1.1 });
      const a = q.bas.rotation.y;
      await tween(0.35, k => {
        q.bas.rotation.y = a + (PI / 2) * k;
      });
      q.k = (q.k + 1) % 4;
      this.ciz(e);
      if (!q.k) {
        ses('isilti', 'tik');
        kivilcim(F, V(q.x, e.y1, q.z), ['#fff0b8'], 8);
      }
      if (!e.Q[1].k && !e.Q[2].k) {
        const d = e.Q[3];
        e.W.scene.remove(e.b0);
        e.b0 = kon(e, X.billur(1), d.x, d.y, d.z, 1);
        F.fx.shock(V(d.x, e.y1, d.z), '#fff0b8', 3.5, 0.8);
        ses('gorev_adim', 'hazine');
        await wait(0.4);
        const [x, z] = yer(e, 0.4, 0.2);
        await cikar(F, e, x, z, e.ry);
        await bitir(F, e);
      }
    },
  },
  // ---------------- gölge kapısı ----------------
  golge: {
    kur(F, e) {
      e.G = [[e.x, e.z, e.ry], e.o.b].map(([x, z, ry]) => {
        const y = taban(e.W, x, z, 0.9);
        kon(e, X.golgeKapi(), x, y, z, ry);
        for (const s of [-1, 1]) col(e, x + s * 1.02 * cos(ry), z - s * 1.02 * sin(ry), 0.36);
        const m = new THREE.Mesh(perdeG(), perdeM());
        m.userData.keep = 1;
        m.position.set(x, y + 1.18, z);
        m.rotation.y = ry;
        m.visible = !!e.ev;
        e.W.scene.add(m);
        return { x, z, y, ry, m };
      });
      e.ax = e.x;
      e.az = e.z;
      e.ay = e.G[0].y + 0.8;
      e.y = e.G[0].y;
    },
    sil(e) {
      for (const g of e.G) g.m.material.dispose();
    },
    kare(F, e) {
      if (!e.ev) return;
      for (const g of e.G) {
        g.m.material.uniforms.t.value = G.t;
        if (!F.busy && Math.random() < 0.05 && hyp(F.p.x - g.x, F.p.z - g.z) < 30)
          F.fx.emit({
            kind: 'smoke',
            p: V(g.x, g.y + 0.6 + Math.random(), g.z),
            r: 0.5,
            v: [0, 0.6, 0],
            c: '#9a7ae0',
            s: 0.3,
            s1: 0.9,
            life: 1.4,
            a: 0.35,
            add: false,
          });
      }
    },
    async ac(F, e) {
      ses('s_golge', 'kapi');
      for (const g of e.G) g.m.visible = true;
      await tween(0.9, k => {
        for (const g of e.G) g.m.scale.setScalar(Math.max(0.01, k));
      });
    },
    async gec(F, e, i) {
      const a = e.G[i],
        b = e.G[1 - i];
      F.face(a);
      ses('s_golge', 'kapi');
      const H0 = F.hero.position.clone();
      F.fx.emit({
        kind: 'smoke',
        n: 16,
        p: V(a.x, a.y + 1, a.z),
        r: 0.5,
        sp: [0.4, 1.4],
        c: ['#9a7ae0', '#5a3fa0'],
        s: 0.5,
        s1: 1.4,
        life: 0.9,
        a: 0.6,
        add: false,
      });
      await tween(0.45, k => {
        F.p.x = H0.x + (a.x - H0.x) * k;
        F.p.z = H0.z + (a.z - H0.z) * k;
        F.hero.scale.setScalar(F.hero.userData.s0 * (1 - k * 0.9));
      });
      const o = yolBos(e.W, b);
      F.p.set(o[0], e.W.height(o[0], o[1]), o[1]);
      F.ry = Math.atan2(o[0] - b.x, o[1] - b.z);
      F.hero.position.copy(F.p);
      if (F.follow) F.setPosFollow();
      F.snap();
      ses('s_golge', 'kapi', { r: 1.2 });
      F.fx.emit({
        kind: 'smoke',
        n: 16,
        p: V(b.x, b.y + 1, b.z),
        r: 0.5,
        sp: [0.4, 1.4],
        c: ['#9a7ae0', '#5a3fa0'],
        s: 0.5,
        s1: 1.4,
        life: 0.9,
        a: 0.6,
        add: false,
      });
      await tween(0.4, k => F.hero.scale.setScalar(F.hero.userData.s0 * (0.1 + k * 0.9)));
      S.n.golge = (S.n.golge || 0) + 1;
    },
  },
  // ---------------- buz basamakları ----------------
  basamak: {
    kur(F, e) {
      const W = e.W,
        [bx, bz] = e.o.b,
        wy = W.Z.water.y;
      e.wy = wy;
      e.y = W.height(e.x, e.z);
      const L = hyp(bx - e.x, bz - e.z),
        ux = (bx - e.x) / L,
        uz = (bz - e.z) / L,
        a = Math.atan2(ux, uz);
      e.ry = a;
      // kırağı taşı kıyının iki adım gerisinde, yanda
      let k = null;
      for (const [g, y] of [
        [1.1, 1.3],
        [1.1, -1.3],
        [0.3, 1.5],
        [0.3, -1.5],
        [1.8, 1.4],
        [1.8, -1.4],
        [2.2, 0],
      ]) {
        const x = e.x - ux * g + uz * y,
          z = e.z - uz * g - ux * y;
        if (W.free(x, z, 0.55) && W.depth(x, z) < 0.1) {
          k = [x, z];
          break;
        }
      }
      k = k || [e.x - ux * 1.4, e.z - uz * 1.4];
      e.kx = k[0];
      e.kz = k[1];
      kon(e, X.kiragi(), k[0], W.T.h(...k), k[1], a + PI);
      col(e, k[0], k[1], 0.4);
      kon(e, X.adacik(F.zone), bx, wy, bz, a);
      // adacığın üstü ve basamaklar
      W.decks.push({ x: bx - ux * 1.5, z: bz - uz * 1.5, L: 3, w: 3, y: wy + 0.38, ry: a });
      e.D = [];
      const son = L - 1.75;
      let d = 0;
      while (d < son && W.depth(e.x + ux * d, e.z + uz * d) < 0.12) d += 0.25;
      const n = Math.max(2, Math.ceil((son - d) / 1.35));
      for (let i = 0; i < n; i++) {
        const q = d + 0.45 + ((son - d - 0.45) * i) / (n - 1);
        e.D.push([e.x + ux * q, e.z + uz * q, i, 0]);
      }
      // dik kıyıda ilk basamaklar eğimli iner
      const ky = W.height(e.x - ux * 0.6, e.z - uz * 0.6) - wy;
      e.rk = null;
      if (ky > 0.3) {
        const R = d + 0.7;
        e.rk = { x: e.x - ux * 0.6, z: e.z - uz * 0.6, L: R + 0.6, w: 1.5, y: wy + ky, y1: wy + 0.14, ry: a };
        for (const t of [0.3, 0.72]) e.D.unshift([e.x + ux * (R * t - 0.3), e.z + uz * (R * t - 0.3), 7 + t * 4, (ky - 0.1) * (1 - t)]);
      }
      e.dk = { x: e.x + ux * (d - 0.4), z: e.z + uz * (d - 0.4), L: son - d + 1.6, w: 1.5, y: wy + 0.14, ry: a };
      e.ax = e.x + ux * 2;
      e.az = e.z + uz * 2;
      e.ay = wy;
      sandik(F, e, bx + ux * 0.4, wy + 0.4, bz + uz * 0.4, a + PI);
      e.m = [];
      if (e.ev) this.diz(F, e, true);
    },
    zemin(e) {
      if (e.rk) e.W.decks.push(e.rk);
      e.W.decks.push(e.dk);
    },
    diz(F, e, hemen) {
      e.D.forEach(([x, z, i, y]) => {
        const m = kon(e, X.buzDisk((i | 0) % 3), x, e.wy + 0.04 + y, z, i * 1.3);
        m.userData.y = e.wy + 0.04 + y;
        m.scale.setScalar(hemen ? 1 : 0.01);
        e.m.push(m);
      });
      if (hemen) this.zemin(e);
    },
    kare(F, e) {
      e.m.forEach((m, i) => {
        m.position.y = m.userData.y + sin(G.t * 1.2 + i) * 0.02;
      });
    },
    async ac(F, e) {
      this.diz(F, e);
      for (const m of e.m) {
        ses('s_buz', 'tik', { g: 0.6 });
        F.fx.emit({
          kind: 'flake',
          n: 10,
          p: V(m.position.x, m.position.y + 0.4, m.position.z),
          r: 0.6,
          sp: [0.3, 1],
          v: [0, 0.6, 0],
          c: ['#ffffff', '#bfe8fb'],
          s: [0.14, 0.3],
          life: 0.9,
        });
        await tween(0.24, k => m.scale.setScalar(Math.max(0.01, EG.back(k))));
      }
      this.zemin(e);
    },
  },
  // ---------------- rüzgâr halkası ----------------
  hortum: {
    kur(F, e) {
      e.G = [
        [e.x, e.z],
        [e.o.b[0], e.o.b[1]],
      ].map(([x, z]) => {
        const y = taban(e.W, x, z, 1.4) + 0.04;
        kon(e, X.hortumTas(F.zone), x, y, z, 0);
        for (const [a, b, r] of X.HORTUM_K) if (Math.abs(sin(Math.atan2(a, b) * 1)) > -1) col(e, x + a, z + b, r);
        const g = new THREE.Group();
        for (let i = 0; i < 3; i++) {
          const m = new THREE.Mesh(yelG(), yelM());
          m.userData.keep = 1;
          m.position.y = 0.4 + i * 0.75;
          m.scale.setScalar(0.62 + i * 0.3);
          m.rotation.set(0.12 * (i - 1), i * 2, 0);
          g.add(m);
        }
        g.position.set(x, y, z);
        g.visible = !!e.ev;
        e.W.scene.add(g);
        return { x, z, y, g };
      });
      e.ax = e.x;
      e.az = e.z;
      e.ay = e.G[0].y;
      e.y = e.G[0].y;
    },
    kare(F, e, dt) {
      if (e.ev)
        for (const q of e.G)
          q.g.children.forEach((m, i) => {
            m.rotation.y += dt * (3.6 - i * 0.7);
            m.position.y = 0.35 + i * 0.75 + sin(G.t * 2 + i) * 0.1;
          });
    },
    async ac(F, e) {
      ses('ruzgar_es', 's_yel');
      for (const q of e.G) q.g.visible = true;
      await tween(0.9, k => {
        for (const q of e.G) q.g.scale.set(k, k, k);
      });
    },
    async uc(F, e, i) {
      const a = e.G[i],
        b = e.G[1 - i],
        W = e.W,
        A = F.hero.anim;
      F.folYer = { gizle: 1 };
      const x0 = F.p.x,
        z0 = F.p.z;
      await tween(0.3, k => {
        F.p.x = x0 + (a.x - x0) * k;
        F.p.z = z0 + (a.z - z0) * k;
      });
      F.ry = Math.atan2(b.x - a.x, b.z - a.z);
      ses('ruzgar_es', 's_yel');
      ses('sicra', 'sicra');
      const D = hyp(b.x - a.x, b.z - a.z),
        sn = Math.min(3.6, 1.2 + D / 26),
        tepe = Math.min(17, 6 + D * 0.14);
      let tp = 0;
      for (let q = 0; q <= 1; q += 0.05) tp = Math.max(tp, W.T.h(a.x + (b.x - a.x) * q, a.z + (b.z - a.z) * q) + 3 - (a.y + (b.y - a.y) * q) - 4 * tepe * q * (1 - q));
      A.pose = 'ucus';
      await tween(
        sn,
        k => {
          F.p.x = a.x + (b.x - a.x) * k;
          F.p.z = a.z + (b.z - a.z) * k;
          F.sabitY = a.y + (b.y - a.y) * k + 4 * tepe * k * (1 - k) + tp * sin(k * PI);
          F.p.y = F.sabitY;
          F.hero.position.copy(F.p);
          F.hero.rotation.z = sin(k * PI * 2) * 0.35;
          if (Math.random() < 0.7)
            F.fx.emit({ kind: 'smoke', p: V(F.p.x, F.p.y + 0.3, F.p.z), r: 0.3, c: ['#e8fffb', '#ffffff'], s: 0.3, s1: 1, life: 0.8, a: 0.4, add: false });
        },
        k => k * k * (3 - 2 * k) * 0.5 + k * 0.5,
      );
      A.pose = null;
      F.hero.rotation.z = 0;
      F.sabitY = null;
      const o = yolBos(W, { ...b, ry: F.ry });
      await tween(0.35, k => {
        F.p.x = b.x + (o[0] - b.x) * k;
        F.p.z = b.z + (o[1] - b.z) * k;
      });
      ses('sicra', 'adim', { r: 0.8 });
      toz(F, V(F.p.x, F.p.y + 0.1, F.p.z), '#e8e0d0', 10, 0.5);
      F.folYer = null;
      if (F.follow) F.setPosFollow();
      S.n.hortum = (S.n.hortum || 0) + 1;
    },
  },
  // ---------------- dev semaver: su, sonra ateş ----------------
  semaver: {
    kur(F, e) {
      e.y = taban(e.W, e.x, e.z, 0.9);
      kon(e, X.semaver(), e.x, e.y, e.z, e.ry);
      col(e, e.x, e.z, 1.0);
      const [ax, az] = yer(e, 0, 0.9);
      e.ax = ax;
      e.az = az;
      e.ay = e.y + 0.6;
      const [sx, sz] = yer(e, 1.9, 0.6);
      e.sx = sx;
      e.sz = sz;
      if (e.ev === 2) sandik(F, e, sx, undefined, sz, e.ry);
    },
    kare(F, e, dt) {
      if (e.ev !== 2 || hyp(F.p.x - e.x, F.p.z - e.z) > 40) return;
      if (Math.random() < dt * 6)
        F.fx.emit({ kind: 'smoke', p: V(e.x, e.y + 2.8, e.z), r: 0.1, v: [0.1, 0.9, 0], c: '#ffffff', s: 0.3, s1: 1.1, life: 1.8, a: 0.35, add: false });
      if (Math.random() < dt * 14) F.fx.emit({ kind: 'flame', p: V(e.x, e.y + 0.35, e.z), r: 0.3, v: [0, 0.5, 0], c: ['#ffd27a', '#ff8a3a'], s: [0.2, 0.4], life: 0.4 });
    },
    async ac(F, e) {
      if (!e.ev) {
        ses('su', 'su');
        await tween(1, () =>
          F.fx.emit({
            kind: 'drop',
            n: 2,
            p: V(e.x, e.y + 2.9, e.z),
            r: 0.4,
            v: [0, 0.4, 0],
            g: -5,
            c: ['#e8fbff', '#8fd8ff'],
            s: [0.14, 0.26],
            life: 0.6,
            add: false,
          }),
        );
        return;
      }
      ses('alev', 's_koz');
      await tween(1.3, k => {
        F.fx.emit({
          kind: 'smoke',
          n: 1,
          p: V(e.x, e.y + 2.8, e.z),
          r: 0.2,
          v: [0, 1 + k * 2.4, 0],
          c: '#ffffff',
          s: 0.4,
          s1: 1.6,
          life: 1.2,
          a: 0.5,
          add: false,
        });
        G.shake = 0.05;
      });
      ses('dem', 'su');
      ses('serbest', 'yel');
      await cikar(F, e, e.sx, e.sz, e.ry);
    },
    async ic(F, e) {
      const g = gunN(),
        C = (S.cay = S.cay || {});
      if (C[e.id] === g) return void (await say(null, 'Semaver usul usul fokurduyor. Bugünkü çayını içmiştin, yarın yine demlenir.'));
      C[e.id] = g;
      ses('dem', 'su');
      await wait(0.6);
      healAll();
      ses('sifa', 'sifa');
      F.fx.emit({ kind: 'heart', n: 8, p: V(F.p.x, F.p.y + 1.2, F.p.z), r: 0.6, v: [0, 0.8, 0], c: ['#ff9ab0', '#ffd98a'], s: [0.2, 0.36], life: 1.1 });
      await say(null, 'Tavşan kanı bir bardak çay. Senin de ottomonlarının da içi ısındı, herkes dinlendi.');
    },
  },
};
const yer3 = (e, u, v, y) => {
  const [x, z] = yer(e, u, v);
  return [x, e.ay + y, z];
};
const yer3b = (e, u, v, y) => {
  const [x, z] = yer(e, u, v);
  return [x, y, z];
};
// paylaşılan küçük geometriler (bölge değişince kalır)
let _isin, _perde, _yel, _yelM, _su;
const suG = () => (_su = _su || new THREE.CircleGeometry(0.6, 20).rotateX(-PI / 2));
const isinG = () => (_isin = _isin || new THREE.CylinderGeometry(0.05, 0.05, 1, 6, 1, true).rotateX(PI / 2));
const perdeG = () => (_perde = _perde || new THREE.PlaneGeometry(1.75, 2.5, 1, 1));
const perdeM = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec2 u; void main(){ u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader:
      'varying vec2 u; uniform float t; void main(){ vec2 p=u*vec2(.9,1.); float d=length(max(vec2(abs(p.x)-.42,abs(p.y)-.5),0.)); float r=length(p),a=atan(p.y,p.x); float s=sin(a*3.+r*9.-t*2.6)*.5+.5; vec3 c=mix(vec3(.20,.10,.42),vec3(.62,.44,.98),s*(1.-r*.6)); c+=vec3(.7,.6,1.)*smoothstep(.35,.5,d)*.35; gl_FragColor=vec4(c,(1.-smoothstep(.4,.5,d))*.86); }',
  });
const yelG = () => (_yel = _yel || new THREE.TorusGeometry(1, 0.09, 4, 40, 4.6).rotateX(PI / 2));
const yelM = () => (_yelM = _yelM || new THREE.MeshBasicMaterial({ color: '#d8fff6', transparent: true, opacity: 0.42, depthWrite: false }));
/** kapının önünde basılabilir nokta */
const yolBos = (W, g) => {
  for (const d of [1.7, 2.2, 2.7])
    for (const a of [0, 0.5, -0.5, PI, 1.1, -1.1, PI - 0.6, PI + 0.6]) {
      const x = g.x + sin(g.ry + a) * d,
        z = g.z + cos(g.ry + a) * d;
      if (W.walkable(x, z, W.height(x, z)) && W.free(x, z, 0.4)) return [x, z];
    }
  return [g.x, g.z];
};
/** sandık yerden yükselir */
const cikar = async (F, e, x, z, ry) => {
  sandik(F, e, x, undefined, z, ry);
  const m = e.s.mesh,
    y = m.position.y;
  ses('gurle', 'kir', { g: 0.4, r: 1.3 });
  toz(F, V(x, y + 0.2, z), '#d8cabb', 12, 0.6);
  await tween(0.9, k => {
    m.position.y = y - 1 + k;
  });
  kivilcim(F, V(x, y + 0.9, z), ['#ffe9a0', '#ffd15c']);
};
/** ezgi kutusunun dört düğmesi: basılan sıra ya da null (vazgeç) */
const sirala = (D, bas) =>
  new Promise(ok => {
    const g = [],
      kap = h('div', 'hnd'),
      bit = v => {
        removeEventListener('keydown', tus);
        kap.remove();
        ok(v);
      },
      vur = i => {
        bas(i);
        g.push(i);
        if (g.length >= D.length || g[g.length - 1] !== D[g.length - 1]) setTimeout(() => bit(g), 340);
      },
      kilit = () => g.length >= D.length || (g.length && g[g.length - 1] !== D[g.length - 1]),
      tus = v => {
        const i = '1234'.indexOf(v.key);
        if (i >= 0 && !kilit()) vur(i);
        if (v.key === 'Escape') bit(null);
      };
    X.DUZ_RENK.forEach((c, i) => {
      const b = h('div', 'hnb touch');
      b.style.setProperty('--r', c);
      b.dataset.i = i;
      b.addEventListener('pointerdown', v => {
        v.stopPropagation();
        if (!kilit()) vur(i);
      });
      kap.append(b);
    });
    const v = h('div', 'btn', 'Bırak');
    v.addEventListener('pointerup', () => bit(null));
    kap.append(v);
    addEventListener('keydown', tus);
    root().append(kap);
  });
// ---------------- hüner gösterme ----------------
const AKIS = {
  koz: { kind: 'flame', c: ['#ffd27a', '#ff8a3a', '#ff5a2a'], s: [0.35, 0.75], life: [0.35, 0.6] },
  su: { kind: 'drop', c: ['#e8fbff', '#6fc0ff'], s: [0.16, 0.32], life: [0.35, 0.6], g: -2, add: false },
  yaprak: { kind: 'leaf', c: ['#8fd06a', '#5fa84a', '#ffe07a'], s: [0.2, 0.36], life: [0.5, 0.9], add: false },
  tas: { kind: 'chip', c: ['#c9a57a', '#8a6a4a'], s: [0.16, 0.34], life: [0.4, 0.7], add: false },
  yel: { kind: 'smoke', c: ['#e8fffb', '#bff0ea'], s: 0.35, s1: 1.1, life: [0.4, 0.8], a: 0.5, add: false },
  simsek: { kind: 'bolt', c: ['#fff6c0', '#ffd15c'], s: [0.5, 1], life: [0.15, 0.3] },
  buz: { kind: 'flake', c: ['#ffffff', '#bfe8fb'], s: [0.18, 0.36], life: [0.5, 0.9] },
  hayalet: { kind: 'smoke', c: ['#cfe0ff', '#8fa0f0'], s: 0.35, s1: 1, life: [0.4, 0.8], a: 0.5, add: false },
  golge: { kind: 'smoke', c: ['#9a7ae0', '#5a3fa0'], s: 0.35, s1: 1, life: [0.4, 0.8], a: 0.6, add: false },
  isik: { kind: 'glow', c: ['#fff2b0', '#ffc9dd'], s: [0.35, 0.7], life: [0.4, 0.8] },
};
/** takımda bu elementten, ayakta bir yaren */
export const hunerli = el => S.team.find(c => c.hp > 0 && SPECIES[c.sp].el.includes(el));
/** yaren öne çıkar, hünerini gösterir; hedef: {x, y, z}. Döner: 0 yok, 2 iyi, 3 kusursuz */
export async function hunerGoster(F, el, hd) {
  const c = hunerli(el),
    W = F.W;
  if (!c) return 0;
  if (F.binek) await wait(0.6);
  const dx = hd.x - F.p.x,
    dz = hd.z - F.p.z,
    u = hyp(dx, dz) || 1,
    a = new Actor(c.sp);
  if (c.sh) a.u.uHue.value = 1.35;
  let yx = F.p.x,
    yz = F.p.z;
  for (const [s, g] of [
    [1.25, 0.1],
    [-1.25, 0.1],
    [1, -0.9],
    [-1, -0.9],
    [0, -1.3],
  ]) {
    const x = F.p.x + (dz / u) * s + (dx / u) * g,
      z = F.p.z - (dx / u) * s + (dz / u) * g;
    if (W.walkable(x, z, F.p.y) && W.free(x, z, Math.min(0.7, a.radius * 0.8))) {
      yx = x;
      yz = z;
      break;
    }
  }
  a.position.set(yx, W.height(yx, yz), yz);
  a.rotation.y = Math.atan2(hd.x - yx, hd.z - yz);
  W.scene.add(a);
  yaren = a;
  F.folYer = { gizle: 1 };
  F.face(hd);
  ses('fener', 'fener');
  a.anim.play('spawn');
  F.fx.emit({ kind: 'glow', n: 8, p: V(yx, a.position.y + 0.6, yz), r: 0.5, sp: [0.4, 1.2], c: ELEM[el].l, s: [0.3, 0.6], life: 0.7 });
  // yandan bakış
  const s = Math.abs(((Math.atan2(dx, dz) + PI - F.cam.yaw + PI * 5) % (2 * PI)) - PI) < 0 ? -1 : 1,
    kx = F.p.x - (dx / u) * 3.6 + (dz / u) * 2.7 * s,
    kz = F.p.z - (dz / u) * 3.6 - (dx / u) * 2.7 * s;
  F.camFix = { p: V(kx, Math.max(F.p.y + 2.9, W.height(kx, kz) + 1.7), kz), l: V((hd.x + F.p.x) / 2, (hd.y + F.p.y) / 2 + 0.9, (hd.z + F.p.z) / 2), k: 4 };
  await wait(0.55);
  F.hero.anim.pose = 'isaret';
  let g = 1;
  for (let i = 0; i < 2 && g < 2; i++)
    g = await ring(() => toScreen(V(hd.x, hd.y + 0.7, hd.z)), { col: ELEM[el].c, dur: 0.95, text: i ? 'Bir daha dene!' : 'Tam yerinde dokun!' });
  a.anim.play('cast');
  await wait(0.35);
  ses('s_' + el, 'guclu');
  akan = { t: 0.65, el, a: V(yx, a.position.y + a.height * 0.6, yz), b: V(hd.x, hd.y + 0.6, hd.z) };
  await wait(0.55);
  F.hero.anim.pose = null;
  if (g === 3) {
    kivilcim(F, V(hd.x, hd.y + 1, hd.z), ['#fff6c0', ELEM[el].l], 22);
    S.n.hunerTam = (S.n.hunerTam || 0) + 1;
  }
  S.n.hunerEl = S.n.hunerEl || {};
  S.n.hunerEl[el] = (S.n.hunerEl[el] || 0) + 1;
  return Math.max(2, g);
}
const yarenGit = F => {
  if (!yaren) return;
  F.W.scene.remove(yaren);
  yaren.dispose();
  yaren = null;
  F.folYer = null;
  if (F.follow) F.setPosFollow();
};
const elAd = el => ELEM[el].n;
/** engelin önünde: anlat, yaren seç, hüneri göster, aç */
const dene = async (F, e) => {
  const t = HTUR[e.t],
    i = e.t === 'semaver' ? e.ev : 0,
    el = t.el[i],
    ip = Array.isArray(t.ip) ? t.ip[i] : t.ip,
    ok = Array.isArray(t.ok) ? t.ok[i] : t.ok;
  if (!fl('huner0')) {
    set('huner0');
    await say(null, 'Ottomonlar hünerlerini yalnız savaşta göstermez. Yolda da elinden tutarlar: yakar, kırar, üfler, büyütürler.');
  }
  await say({ n: t.n }, t.bak);
  const c = hunerli(el);
  if (!c) {
    const k = S.box.find(c => SPECIES[c.sp].el.includes(el)),
      y = S.team.find(c => SPECIES[c.sp].el.includes(el));
    return void (await say(
      null,
      ip + (y ? ` ${y.nk || SPECIES[y.sp].n} şimdi çok yorgun, önce dinlensin.` : k ? ` Bakımevi'nde bekleyen ${k.nk || SPECIES[k.sp].n} bu işin ustası.` : ''),
    ));
  }
  if ((await ask([`${c.nk || SPECIES[c.sp].n}, göster hünerini! (${elAd(el)})`, 'Sonra'])) !== 0) return;
  await hunerGoster(F, el, { x: e.ax, y: e.ay, z: e.az });
  F.camFix && (F.camFix.k = 2);
  await T[e.t].ac(F, e);
  e.ev++;
  H()[e.id] = e.ev;
  toast(ok, icon(el), null);
  await wait(0.45);
  yarenGit(F);
  F.camFix = null;
  S.n.hunerAc = (S.n.hunerAc || 0) + 1;
  if (e.ev >= bitis(e.t)) await bitir(F, e);
  else F.save();
  if (e.t === 'kuyu') await odul(F, e);
  if (e.t === 'duzenek') await cozD(F, e);
};
const cozD = async (F, e) => {
  if (await T.duzenek.oyna(F, e)) await bitir(F, e);
};
/** engel tamamlandı */
const bitir = async (F, e) => {
  e.ev = bitis(e.t);
  H()[e.id] = e.ev;
  S.n.huner = hunerToplam();
  olay('huner', { id: e.id, t: e.t, z: F.zone });
  const [a, b] = hunerSay(F.zone);
  if (a === b && !fl('hz_' + F.zone)) {
    set('hz_' + F.zone);
    toast('Bu bölgenin bütün hüner köşeleri açıldı!', icon('huner'), 'gorev');
    F.A.money(120 + ((avgLv() * 6) | 0));
  }
  gosterF(F);
  F.save();
};
const odul = async (F, e) => {
  const o = e.o;
  set('h_' + e.id);
  if (e.s) {
    ses('sandik', 'sandik');
    if (o.yaren === 'sandukkan') {
      await tween(0.7, k => {
        e.s.mesh.rotation.z = sin(k * 40) * 0.06;
      });
      e.s.mesh.rotation.z = 0;
    }
    await e.s.ac(1);
    kivilcim(F, V(e.s.x, e.s.y + 0.7, e.s.z), ['#ffe9a0', '#ffd15c'], 18);
    await wait(0.4);
    e.s.bosalt();
  } else if (e.k) {
    ses('topla', 'esya');
    e.W.scene.remove(e.k);
    e.k = null;
  }
  if (o.es) F.A.give(o.es[0], o.es[1]);
  if (o.tarif) tarifVer(o.tarif);
  F.A.money(25 + ((avgLv() * 4) | 0));
  olay('hazine', { id: e.id });
  F.save();
  if (o.yaren) await gizliYaren(F, e, o.yaren);
};
const GIZLI = {
  sandukkan: 'Sandık birden sırıttı! Meğer içinde değil, kendisi canlıymış!',
  kuyucuk: 'Kovanın dibinden iki parlak göz bakıyor. Kuyunun sahibi uyanmış!',
  aynacik: 'Aynalardan biri göz kırptı. Işıktan minik biri süzülüp önüne kondu!',
  semavur: 'Semaverin arkasından tıpkısının küçüğü çıktı, burnundan buhar püskürtüyor!',
  hilalik: 'Perdenin içinden ince bir hilal süzüldü, çevrende bir tur attı.',
  _: 'Sandığın arkasında biri saklanıyormuş. Uyandı, sana doğru geliyor!',
};
const gizliYaren = async (F, e, sp) => {
  await say(null, GIZLI[sp] || GIZLI._);
  await F.A.wild(sp, Math.max(3, Math.min(70, Math.round(avgLv() + 1))));
};
// ---------------- bölge ----------------
const gosterF = F => {
  if (!fl('huner_n') || F.W.Z.indoor || !HUNER[F.zone]) return gosterge('huner');
  const [a, b] = hunerSay(F.zone);
  gosterge('huner', 'huner', a < b ? `${a}/${b}` : '');
};
/** engelleri kurar (denetim aracı da kullanır): F yerine { W, zone, sandikKur } yeter */
export const hunerKur = (F, evre) => {
  const W = F.W;
  return (HUNER[F.zone] || []).map(([t, x, z, ry, o], i) => {
    const id = F.zone + i,
      e = { id, t, x, z, ry, o, W, ev: evre != null ? Math.min(evre, bitis(t)) : H()[id] || 0, hafif: evre != null };
    const n = [W.cols.length, W.boxes.length, W.scene.children.length];
    T[t].kur(F, e);
    // engelin bütün parçaları: fener sınavı sürerken geçici olarak kenara alınır (sinav/arac.js)
    e.par = [W.cols.slice(n[0]), W.boxes.slice(n[1]), W.scene.children.slice(n[2])];
    return e;
  });
};
eklenti({
  kur(F) {
    L = [];
    yaren = null;
    akan = null;
    if (F.W.Z.indoor || !HUNER[F.zone] || !fl('starter')) return;
    if (F.hero) F.hero.userData.s0 = F.hero.scale.x;
    L = hunerKur(F);
    gosterF(F);
  },
  sil() {
    for (const e of L) T[e.t].sil?.(e);
    L = [];
    yaren = null;
    akan = null;
  },
  kare(F, dt) {
    for (const e of L) T[e.t].kare?.(F, e, dt);
    yaren?.update(dt);
    if (akan) {
      akan.t -= dt;
      const q = AKIS[akan.el],
        k = Math.random();
      for (let i = 0; i < 2; i++)
        F.fx.emit({
          r: 0.18,
          ...q,
          n: 2,
          p: akan.a.clone().lerp(akan.b, k * 0.6 + i * 0.2),
          v: [(akan.b.x - akan.a.x) * 1.5, (akan.b.y - akan.a.y) * 1.5 + 0.4, (akan.b.z - akan.a.z) * 1.5],
        });
      if (akan.t < 0) akan = null;
    }
  },
  yakin(F, px, pz) {
    if (F.kayik || !L.length) return null;
    let b = null;
    const ek = (d, r, t, ic, fn) => {
      if (d < r && (!b || d < b.d)) b = { d: d * 0.8, t, ic, do: fn };
    };
    for (const e of L) {
      if (Math.abs(e.x - px) > 60 || Math.abs(e.z - pz) > 60) continue;
      const el = HTUR[e.t].el[e.t === 'semaver' ? Math.min(1, e.ev) : 0],
        s = e.s;
      if (s && !fl('h_' + e.id) && Math.abs(F.p.y - s.y) < 1.1) {
        const d = hyp(s.x - px, s.z - pz);
        const kapali = !e.ev && e.kc?.length;
        if (!kapali) ek(d, 1.75, 'Aç', 'sandik', () => odul(F, e));
      }
      if (e.t === 'basamak') {
        if (!e.ev) ek(hyp(e.kx - px, e.kz - pz), 1.9, 'Hüner', el, () => dene(F, e));
        continue;
      }
      if (e.t === 'kapi') {
        if (!e.ev) ek(Math.min(hyp(e.gx - px, e.gz - pz), hyp(e.ax - px, e.az - pz) + 0.3), 1.9, 'Hüner', el, () => dene(F, e));
        continue;
      }
      if (e.t === 'golge' || e.t === 'hortum') {
        e.G.forEach((g, i) => {
          const d = hyp(g.x - px, g.z - pz);
          if (e.ev) ek(d, e.t === 'golge' ? 1.6 : 2.1, e.t === 'golge' ? 'Geç' : 'Uç', el, () => (e.t === 'golge' ? T.golge.gec(F, e, i) : T.hortum.uc(F, e, i)));
          else
            ek(d, 2.3, 'Hüner', el, () => {
              e.ax = g.x;
              e.az = g.z;
              e.ay = g.y + 0.5;
              return dene(F, e).then(() => (e.o.yaren && e.ev && !fl('h_' + e.id) ? (set('h_' + e.id), gizliYaren(F, e, e.o.yaren)) : null));
            });
        });
        continue;
      }
      const d = hyp(e.ax - px, e.az - pz);
      if (!e.ev || (e.t === 'semaver' && e.ev === 1)) {
        ek(d, e.t === 'kuyu' || e.t === 'kandil' || e.t === 'semaver' ? 2.1 : 1.9, 'Hüner', el, () => dene(F, e));
        continue;
      }
      if (e.t === 'kule') {
        if (F.p.y > e.ust - 0.6) ek(1.3, 2, 'Aşağı İn', 'inis', () => inKule(F, e));
        else ek(d, 1.6, 'Tırman', 'yaprak', () => cikKule(F, e));
      } else if (e.t === 'kuyu' && !fl('h_' + e.id)) ek(d, 2.1, 'Al', 'kap', () => odul(F, e));
      else if (e.t === 'yazi') {
        ek(d, 1.8, 'Oku', 'kitap', () => say({ n: 'Dilsiz Yazıt' }, e.o.soz));
        if (e.ev === 1) ek(hyp(e.o.b[0] - px, e.o.b[1] - pz), 1.8, 'Kaz', 'kilcanak', () => kaz(F, e));
      } else if (e.t === 'duzenek' && e.ev === 1) ek(d, 1.9, 'Ezgiyi Çöz', 'nota', () => cozD(F, e));
      else if (e.t === 'kandil' && e.ev === 1) {
        ek(d, 1.7, 'Bilmece', 'kitap', () => say({ n: 'Kandil Bilmecesi' }, e.o.soz));
        for (const q of e.K) if (!q.on) ek(hyp(q.x - px, q.z - pz), 1.5, 'Yak', 'ates', () => T.kandil.yak(F, e, q));
      } else if (e.t === 'ayna' && e.ev === 1) for (const i of [1, 2]) ek(hyp(e.Q[i].x - px, e.Q[i].z - pz), 1.6, 'Çevir', 'halka', () => T.ayna.cevir(F, e, i));
      else if (e.t === 'semaver' && e.ev === 2) ek(d, 1.8, 'Çay İç', 'cay', () => T.semaver.ic(F, e));
    }
    return b;
  },
});
const kaz = async (F, e) => {
  const [x, z] = e.o.b;
  F.face({ x, z });
  const A = F.hero.anim;
  A.pose = 'topla';
  for (let i = 0; i < 2; i++) {
    await tween(0.9, k => {
      A.evre = k;
    });
    ses('adim_kar', 'adim', { r: 0.7 });
    kirinti(F, V(x, e.W.T.h(x, z) + 0.2, z), ['#8f6a4a', '#6f4f38'], 10);
  }
  A.pose = null;
  A.evre = null;
  e.W.scene.remove(e.m);
  await cikar(F, e, x, z, Math.atan2(F.p.x - x, F.p.z - z));
  if (F.hedef?.s === 'Yazıtın Sırrı') F.hedef = null;
  await bitir(F, e);
};
const cikKule = async (F, e) => {
  const A = F.hero.anim,
    [ax, az] = yer(e, 0, 1.98),
    [ux, uz] = yer(e, 0, 0.75),
    x0 = F.p.x,
    z0 = F.p.z,
    y0 = F.p.y;
  if (F.binek) await wait(0.6);
  F.folYer = { gizle: 1 };
  F.ry = e.ry + PI;
  await tween(0.25, k => {
    F.p.x = x0 + (ax - x0) * k;
    F.p.z = z0 + (az - z0) * k;
  });
  A.pose = 'tirman';
  let n = 0;
  await tween(
    1.9,
    k => {
      F.sabitY = y0 + (e.ust - 0.35 - y0) * k;
      const q = 1.98 - 0.3 * k;
      [F.p.x, F.p.z] = yer(e, 0, q);
      F.hero.position.set(F.p.x, F.sabitY, F.p.z);
      if (k * 5 > n) {
        n++;
        ses('adim', 'adim', { r: 1.2 });
      }
    },
    EG.lin,
  );
  A.pose = null;
  const x1 = F.p.x,
    z1 = F.p.z,
    y1 = F.sabitY;
  if (!e.dk) e.W.decks.push((e.dk = { x: e.x - sin(e.ry) * 1.2, z: e.z - cos(e.ry) * 1.2, L: 2.4, w: 2.4, y: e.ust, ry: e.ry }));
  for (const c of e.W.cols.filter(c => hyp(c.x - e.x, c.z - e.z) < 0.9 && c.r === 0.72)) e.W.uncollide(c);
  await tween(0.35, k => {
    F.p.x = x1 + (ux - x1) * k;
    F.p.z = z1 + (uz - z1) * k;
    F.sabitY = y1 + (e.ust - y1) * k + sin(k * PI) * 0.35;
  });
  F.p.y = e.ust;
  F.sabitY = null;
  ses('sicra', 'adim', { r: 0.9 });
};
const inKule = async (F, e) => {
  const x0 = F.p.x,
    z0 = F.p.z,
    y0 = F.p.y,
    [ax, az] = yer(e, 0, 2.5),
    y1 = e.W.T.h(ax, az);
  F.ry = e.ry;
  ses('sicra', 'sicra');
  await tween(0.75, k => {
    F.p.x = x0 + (ax - x0) * k;
    F.p.z = z0 + (az - z0) * k;
    F.sabitY = y0 + (y1 - y0) * k + sin(k * PI) * 1.1;
  });
  F.sabitY = null;
  kuleKapa(F, e);
  toz(F, V(F.p.x, F.p.y + 0.1, F.p.z), '#d8cabb', 8, 0.5);
  F.folYer = null;
  if (F.follow) F.setPosFollow();
};
/** tepeden inilince kulenin gövdesi yeniden engel olur */
const kuleKapa = (F, e) => {
  if (!e.dk) return;
  const W = e.W;
  W.decks.splice(W.decks.indexOf(e.dk), 1);
  e.dk = null;
  for (let i = 0; i < 6; i++) carp(e, sin(i * 1.047) * 0.78, cos(i * 1.047) * 0.78, 0.72);
};
eklenti({
  // kuleden kenara yürüyerek düşülürse gövde kapanır, yoldaş döner
  kare(F) {
    for (const e of L)
      if (e.dk && e.t === 'kule' && !F.busy && F.p.y < e.ust - 1) {
        const d = hyp(F.p.x - e.x, F.p.z - e.z);
        if (d < 1.95) {
          F.p.x = e.x + ((F.p.x - e.x) / (d || 1)) * 2;
          F.p.z = e.z + ((F.p.z - e.z) / (d || 1)) * 2;
        }
        kuleKapa(F, e);
        F.folYer = null;
        if (F.follow) F.setPosFollow();
      }
  },
});
// ================= vadi ustası: Hünerbaşı Sırma =================
P.hunerbasi = { n: 'Hünerbaşı Sırma', m: 'yaylaci_k', pt: 1.1 };
const HB = { x: 4.5, z: 24.5 };
STORY.vadi.npc.push({
  who: 'hunerbasi',
  x: HB.x,
  z: HB.z,
  ry: 2.6,
  mark: () => (fl('g_huner') ? null : !fl('g_huner_a') ? 'unlem' : hunerToplam() >= S.huner0 + 3 ? 'yildiz' : null),
  talk: async A => {
    const s = P.hunerbasi,
      F = A.F;
    if (fl('g_huner')) {
      const t = hunerToplam();
      await A.say(
        s,
        `Şimdiye dek ${t} köşe açmışsın. ${t > 40 ? 'Ben bile bu kadarını görmedim, elini öpeyim!' : 'Taşların arasında daha neler neler var, üşenme bak.'}`,
      );
      return;
    }
    if (!fl('g_huner_a')) {
      await A.say(s, 'Ottomonun var, feneri var, peki hüneri var mı? Hünerbaşı Sırma derler bana, kırk yıldır ottomonlara bakarım.');
      await A.say(
        s,
        'Köz yakar, Taş kırar, Yel üfler, Su doldurur, Yaprak büyütür. Işık gizliyi gösterir, Gölge kapı aralar, Buz basamak dizer, Şimşek uyuyanı uyandırır.',
      );
      await A.say(s, 'Dünya kapalı köşelerle dolu. Üç tanesini ottomonlarınla aç, gel anlat. Sana ustaların işaretini vereyim.');
      S.huner0 = hunerToplam();
      A.set('g_huner_a');
      A.quest('Hünerin Dili');
      return;
    }
    const k = hunerToplam() - S.huner0;
    if (k < 3) {
      await A.say(s, `${k ? `${k} köşe açmışsın, ${3 - k} kaldı.` : 'Daha başlamamışsın.'} Takımında türlü türlü ottomon gezdir, her birinin eli başka işe yatkın.`);
      return;
    }
    await A.say(s, 'Gözlerinden belli, bir şeyler öğrenmişsin! Al bu nişanı, gittiğin yerde kaç kapalı köşe kaldığını sana fısıldar.');
    await A.say(s, 'Bir de sır: bazı işler tek hünerle olmaz. Yollarda dev semaverler görürsen önce suyunu, sonra ateşini düşün.');
    A.set('huner_n');
    A.set('g_huner');
    A.give('gok_yag', 2);
    A.money(250);
    gosterF(F);
    A.save();
  },
});
gorevEkle({
  id: 'g_huner',
  grup: 'usta',
  n: 'Hünerin Dili',
  t: () =>
    !fl('g_huner_a')
      ? 'Peri Vadisi’nde ottomonları dikkatle süzen bir usta var.'
      : hunerToplam() >= (S.huner0 || 0) + 3
        ? "Hünerbaşı Sırma'ya dön."
        : 'Ottomonlarının hünerleriyle üç kapalı köşe aç: diken yak, kaya kır, kuyu doldur...',
  hedef: () => ({ z: 'vadi', x: HB.x, y: HB.z }),
  ileri: () => (fl('g_huner_a') && !fl('g_huner') ? [Math.min(3, hunerToplam() - (S.huner0 || 0)), 3] : null),
  acik: () => fl('v_vadi'),
  odul: 'Hüner Nişanı: bölgede kalan kapalı köşeleri gösterir',
});
