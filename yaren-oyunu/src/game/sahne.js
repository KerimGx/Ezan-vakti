// Sahne araçları: kişi getirme ve yürütme, kadraj, sahne içinde serbest gezinti, taşıma ve iz sürme oyunları. Hepsi A'ya eklenir
import * as THREE from 'three';
import { E, G, damp, dampA, toScreen, tween, wait } from '../core.js';
import { Actor } from '../gfx/models.js';
import { glowSprite } from '../gfx/fx.js';
import { S, SET, buzz } from './state.js';
import { P } from '../data/story.js';
import { GEC, ask, cine, closeDialog, fade, gecDur, gecKare, gecKur, say, toast } from '../ui/hud.js';
import { icon } from '../ui/dom.js';
import { ring } from '../ui/ring.js';
import { music, sfx } from '../audio.js';
import { eklenti } from './eklenti.js';
import { KARE } from './ufakoyun.js';
import * as UO from './ufakoyun.js';
import * as HE from '../world/hikayeesya.js';
import { F } from './field.js';
import { A } from './betik.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  hyp = Math.hypot,
  r = Math.random,
  PI = Math.PI,
  cl = (x, a, b) => (x < a ? a : x > b ? b : x);
// ---------- huy: oyuncunun seçimleri ----------
/** { sefkat, cesaret, akil }: konuşmalarda verdiği cevapların toplamı */
export const huyum = () => (S.huyum = S.huyum || { sefkat: 0, cesaret: 0, akil: 0 });
/** en ağır basan huy; henüz belli değilse 'sefkat' */
export const baskin = () => {
  const h = huyum();
  return h.cesaret > h.sefkat && h.cesaret >= h.akil ? 'cesaret' : h.akil > h.sefkat ? 'akil' : 'sefkat';
};
// ---------- yer bilgisi ----------
/** 'ben' | kişi | [x, z, h?] → { x, y, z, ry, bas: baş yüksekliği } */
function yer(q) {
  if (q === 'ben') return { x: F.p.x, y: F.p.y, z: F.p.z, ry: F.ry, bas: F.hero.anim.pose === 'otur' ? 0.75 : 1.05 };
  if (Array.isArray(q)) return { x: q[0], y: F.W.height(q[0], q[1]), z: q[1], ry: null, bas: q[2] ?? 0.8 };
  const p = q.a.position,
    s = q.a.scale.y;
  return { x: p.x, y: p.y, z: p.z, ry: q.want ?? q.a.rotation.y, bas: (q.a.anim.pose && /^otur/.test(q.a.anim.pose) ? 0.72 : 1.05) * s };
}
const IZ = new THREE.Raycaster(),
  konan = new Set(); // sahnenin koyduğu ağlar
let sahneMuz = null;
/** sahne ezgi değiştirdiyse bölgeninkini geri getirir */
export const muzikGeri = () => {
  if (sahneMuz) F.muzik();
  sahneMuz = null;
};
export const Sahne = {
  // ---------- kişiler ----------
  /** sahneye kişi getirir. o: { ry, m, boy, poz, dy, tut, kati, don: [x, z] ona dönük } */
  kisi(who, x, z, o = {}) {
    const k = typeof who === 'string' ? P[who] : who,
      a = new Actor(o.m || k.m);
    a.position.set(x, F.W.height(x, z) + (o.dy || 0), z);
    a.rotation.y = o.don ? Math.atan2(o.don[0] - x, o.don[1] - z) : (o.ry ?? 0);
    if (o.boy) a.scale.setScalar(o.boy);
    if (o.poz) {
      a.anim.pose = o.poz;
      a.anim.bekle = false;
    }
    if (o.tut) a.anim.hold = o.tut;
    F.W.scene.add(a);
    const n = { a, who: k, x, z, ry: a.rotation.y, d: { sabit: !!o.poz, talk() {} }, sahne: 1, kal: o.kal, n: k.n, col: o.kati ? F.W.collide(x, z, 0.38) : null };
    F.npcs.push(n);
    return n;
  },
  /** o bölgede duran kişi (P anahtarıyla) */
  bul: who => F.npcs.find(n => n.d.who === who || n.who === P[who]),
  /** yürütür. n: kişi ya da 'ben'. o: { hiz: m/sn (en çok 3,8; yarışta kosu: 1 sınırı kaldırır), yol: [[x, z]...] ara duraklar, ry: varınca bakacağı yön, bak: [x, z] } */
  async yuru(n, x, z, o = {}) {
    for (const [a, b] of [...(o.yol || []), [x, z]]) if (await adimla(n, a, b, o)) return; // yolu değişti
    if (o.bak) Sahne.bak(n, o.bak);
    else if (o.ry != null) n === 'ben' ? (F.ry = o.ry) : (n.want = n.ry = o.ry);
  },
  /** döner: hedef kişi, 'ben' ya da [x, z] */
  bak(n, q) {
    const h = yer(q);
    if (n === 'ben') F.ry = Math.atan2(h.x - F.p.x, h.z - F.p.z);
    else n.want = Math.atan2(h.x - n.a.position.x, h.z - n.a.position.z);
  },
  /** küçük hareket: wave, nod, happy, lift, scared, shake, look, hurt */
  jest(n, ad) {
    (n === 'ben' ? F.hero : n.a).anim.play(ad);
  },
  /** duruş: otur, oturS, ic, yazi, dik... null eski hâl */
  poz(n, p) {
    const a = (n === 'ben' ? F.hero : n.a).anim;
    a.pose = p || null;
    a.bekle = !p;
    if (n !== 'ben') n.d.sabit = !!p;
  },
  /** konuşma arasında kısa bekleyiş (hızlı geçerken beklemez) */
  es: (s = 0.6) => (GEC.v ? Promise.resolve() : wait(s)),
  /** yürüyüp uzaklaşır ve kaybolur (beklemeden de çağrılır) */
  async cik(n, x, z, hiz = 2.6) {
    if (!n || n.gitti) return;
    n.gitti = 1;
    const W = F.W;
    if (x == null) {
      const a = Math.atan2(n.a.position.x - F.p.x, n.a.position.z - F.p.z);
      x = n.a.position.x + Math.sin(a) * 9;
      z = n.a.position.z + Math.cos(a) * 9;
    }
    n.a.anim.pose = null;
    await adimla(n, x, z, { hiz, serbest: 1 });
    if (F.W === W) Sahne.sil(n);
  },
  sil(n) {
    const i = F.npcs.indexOf(n);
    if (i < 0) return;
    F.npcs.splice(i, 1);
    F.drop(n);
  },
  /** sise karışıp yok olur */
  async dagil(n, c = ['#efeaf8', '#cfc6e6']) {
    if (!n) return;
    const p = n.a.position;
    F.fx.emit({ kind: 'smoke', n: 26, p: V(p.x, p.y + 0.7, p.z), r: 0.5, sp: [0.2, 1], v: [0, 0.5, 0], c, s: 0.5, s1: 1.7, life: [0.7, 1.4], a: 0.6, add: false });
    sfx('yel');
    if (!GEC.v) await tween(0.5, k => n.a.scale.setScalar(Math.max(0.01, 1 - k)));
    Sahne.sil(n);
  },
  // ---------- eşya ----------
  /** kucağa ya da yere konan küçük nesne; run bitince kalkar. ad: hikayeesya işlevi ya da hazır Geo */
  esya(ad, x, z, o = {}) {
    const g = typeof ad === 'string' ? HE[ad](...(o.ne || [])) : ad,
      m = F.W.mesh(g, x, o.y ?? F.W.height(x, z) + (o.dy || 0), z);
    m.rotation.y = o.ry || 0;
    if (o.s) m.scale.setScalar(o.s);
    if (o.isik) {
      const gl = glowSprite(o.isik, o.isikB || 1.2);
      gl.material.opacity = 0.6;
      gl.position.y = 0.2;
      m.add(gl);
    }
    if (!o.kal) konan.add(m);
    m.userData.kalk = () => {
      konan.delete(m);
      m.parent?.remove(m);
    };
    return m;
  },
  /** harfi bir yüzeye kazır: k=[x, z, yükseklik] noktasından h=[x, z] yönüne bakıp ilk çarptığı yere yapıştırır */
  kazi(ad, k, h, o = {}) {
    const y = F.W.height(k[0], k[1]) + (k[2] ?? 1.2),
      a = V(k[0], y, k[1]),
      yon = V(h[0] - k[0], 0, h[1] - k[1]).normalize();
    IZ.set(a, yon);
    IZ.far = 9;
    const M = [];
    F.W.scene.traverseVisible(m => m.isMesh && !m.isSkinnedMesh && !m.isInstancedMesh && M.push(m));
    const c = IZ.intersectObjects(M, false).find(c => c.face),
      b = c ? c.point.addScaledVector(yon, -0.03) : a.addScaledVector(yon, 1),
      m = Sahne.esya('harf', b.x, b.z, { y: b.y, ry: Math.atan2(-yon.x, -yon.z), ne: [ad, o.c || '#ffe2a0', o.em ?? 0.5], s: o.s || 1, kal: o.kal });
    return m;
  },
  // ---------- görüntü ----------
  /** elle kamera: p ve l = [x, z, yerden yükseklik] */
  kam(p, l, k = 2.6) {
    const W = F.W,
      ly = Math.max(W.height(l[0], l[1]), W.Z.water?.y ?? -99);
    F.camFix = { p: V(p[0], Math.max(W.height(p[0], p[1]) + 0.45, ly + p[2]), p[1]), l: V(l[0], ly + (l[2] ?? 0.9), l[1]), k };
  },
  kamBirak() {
    F.camFix = null;
  },
  /** verilenleri (kişi, 'ben', [x, z]) önü açık bir açıdan gören kamera. o: { d, h, yan: önden 0, yandan 1, ust: bakış yüksekliği, k } */
  kadraj(L, o = {}) {
    const W = F.W,
      Q = L.map(yer);
    let mx = 0,
      mz = 0,
      my = -99,
      by = 0;
    for (const q of Q) {
      mx += q.x / Q.length;
      mz += q.z / Q.length;
      my = Math.max(my, q.y);
      by += (q.y + q.bas * 0.82) / Q.length;
    }
    const R = Math.max(...Q.map(q => hyp(q.x - mx, q.z - mz))),
      D = o.d ?? Math.max(3.1, R * 1.75 + 2.3),
      H = o.h ?? 0.95 + D * 0.13,
      ly = by + (o.ust ?? -0.24); // konuşma kutusu altta: yüzler ekranın üst yarısında kalsın
    if (W.Z.indoor) {
      const sn = W.Z.room.w / 2 - 0.7,
        cz = Math.min(mz + Math.min(D, 4.2), W.Z.room.d / 2 + 2.4);
      let en = -99,
        cx = mx;
      // yan yana dursunlar: açıları en ayrık, kimsenin merceğe yapışmadığı konum
      for (let i = -8; i <= 8; i++) {
        const x = cl(mx + i * 0.45, -sn, sn),
          A_ = Q.map(q => Math.atan2(q.x - x, cz - q.z)).sort((a, b) => a - b);
        let n = -Math.abs(x - (mx * 0.9 + (o.yan ?? 0))) * 0.16;
        for (let j = 1; j < A_.length; j++) n += Math.min(0.42, A_[j] - A_[j - 1]) * 3;
        for (const q of Q) n -= Math.max(0, 2.2 - hyp(q.x - x, q.z - cz)) * 1.4;
        if (n > en) ((en = n), (cx = x));
      }
      F.camFix = { p: V(cx, my + H + 0.35, cz), l: V(mx, ly, mz - 0.1), k: o.k || 3.4 };
      return;
    }
    let b = null;
    const y0 = Math.atan2(G.cam.position.x - mx, G.cam.position.z - mz);
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * PI * 2,
        cx = mx + Math.sin(a) * D,
        cz = mz + Math.cos(a) * D,
        cy = Math.max(my + H, W.height(cx, cz) + 0.5);
      let bad = Math.max(0, cy - my - H) * 1.4;
      // yüzleri görsün, ama tam karşıdan değil
      for (const q of Q)
        if (q.ry != null) {
          const f = Math.abs(((a - q.ry + 9.4248 + 6.2832) % 6.2832) - PI);
          bad += (f < 0.35 ? 0.25 : f > 1.75 ? (f - 1.75) * 1.7 : 0) / Q.length + (o.yan != null ? Math.abs(f - o.yan * 1.57) * 0.5 : 0);
        }
      // art arda dizilenler birbirini örtmesin
      if (R > 0.4)
        for (let u = 0; u < Q.length; u++)
          for (let v = u + 1; v < Q.length; v++) {
            const dx = Q[v].x - Q[u].x,
              dz = Q[v].z - Q[u].z,
              l = hyp(dx, dz) || 1,
              yan = Math.abs((dx * Math.cos(a) - dz * Math.sin(a)) / l) * l;
            if (yan < 0.75) bad += (0.75 - yan) * 2.2;
          }
      // hiç kimse merceğe yapışmasın
      for (const q of Q) bad += Math.max(0, D * 0.74 - hyp(q.x - cx, q.z - cz)) * 2.6;
      bad += engel(cx, cy, cz, mx, ly, mz, L);
      const s = Math.abs(((a - y0 + 9.4248 + 6.2832) % 6.2832) - PI);
      bad += s * 0.16;
      if (!b || bad < b.bad) b = { bad, cx, cy, cz };
    }
    F.camFix = { p: V(b.cx, b.cy, b.cz), l: V(mx, ly, mz), k: o.k || 3.2 };
    return b.bad;
  },
  /** sahne ezgisi; 'sessiz' susturur, sahne bitince F.muzik() bölgeninkine döner */
  music(n) {
    sahneMuz = n;
    music(n);
  },
  /** sn boyunca f(0→1) */
  gecis: (sn, f) => tween(GEC.v ? 0.05 : sn, f),
  /** gökte ya da uzakta parlayan nokta: p = [x, z, y]; kalk() ile söner */
  isikNokta(p, c = '#fff2c0', b = 3) {
    const gl = glowSprite(c, b),
      m = F.W.mesh(HE.zarre(c), p[0], p[2], p[1]);
    m.add(gl);
    konan.add(m);
    m.kalk = m.userData.kalk = () => {
      konan.delete(m);
      m.parent?.remove(m);
    };
    return m;
  },
  /** ışık tozu */
  parla(x, z, o = {}) {
    const y = (o.y ?? F.W.height(x, z)) + (o.h ?? 1);
    F.fx.emit({
      kind: 'star',
      n: o.n || 16,
      p: V(x, y, z),
      r: o.r || 0.4,
      sp: [0.4, 1.6],
      v: [0, 0.9, 0],
      c: o.c || ['#ffe9a0', '#ffd15c', '#ffffff'],
      s: [0.14, 0.4],
      life: [0.7, 1.5],
    });
  },
  /** sis öbeği */
  sis(x, z, o = {}) {
    const y = F.W.height(x, z) + (o.h ?? 0.6);
    F.fx.emit({
      kind: 'smoke',
      n: o.n || 18,
      p: V(x, y, z),
      r: o.r || 0.9,
      sp: [0.1, 0.7],
      v: [0, 0.25, 0],
      c: o.c || ['#f4f1fb', '#dcd6ee'],
      s: 0.8,
      s1: 2.4,
      life: [1.2, 2.4],
      a: o.a || 0.5,
      add: false,
    });
  },
  // ---------- söz ----------
  /** anlatıcı satırı */
  anlat: t => say({ anlat: 1 }, t),
  /** kısa konuşma: 'lale: Merhaba.' satırları; '*' anlatıcı, '-' düz bilgi */
  async konus(...L) {
    for (const s of L.flat()) {
      if (s.startsWith('*')) {
        await say({ anlat: 1 }, s.slice(1).trim());
        continue;
      }
      const i = s.indexOf(':'),
        k = s.slice(0, i),
        t = s.slice(i + 1).trim();
      await A.say(kimlik[k] || P[k] || null, t);
    }
  },
  /** bu sahnede geçerli konuşmacı adları: { nuri: {n, m, pt, sil, solgun} } */
  kimlik(o) {
    Object.assign(kimlik, o);
  },
  /** seçenekler: [[metin, 'sefkat'|'cesaret'|'akil'|null], ...] → sıra; seçim huya yazılır */
  async sec(L) {
    const i = await ask(L.map(q => q[0]));
    if (L[i][1] && !F.ani?.tekrar) huyum()[L[i][1]]++;
    return i;
  },
  huyum,
  baskin,
  /** sahne içi gezintide görev kartının yazısı */
  kart: (t, ust) => F.hud.quest({ t, s: ust || (F.ani ? 'Hatıra' : 'Görev'), tur: 'yol', id: 'gezi' }),
  // ---------- sahne içinde gezinti ----------
  /**
   * Oyuncu yürür, sahne sürer. o: {
   *   t, ust        görev yazısı ve üst başlığı
   *   hedef         [x, z] ya da () => [x, z]   pusulanın gösterdiği yer
   *   r             hedefe bu kadar yaklaşınca biter (varsayılan 1.7; 0: kendiliğinden bitmez)
   *   nokta         [{ x, z, r, t, ic, do(A), if(), son }]   eylem düğmesi çıkan yerler; son: 1 yapılınca biter
   *   kare(dt), bitti()   her kare; true dönerse biter
   * }
   */
  gez(o) {
    if (GEC.v > 1) return Promise.resolve();
    gecDur();
    closeDialog();
    cine(false);
    F.camFix = null;
    return new Promise(res => {
      const N = o.nokta || [],
        hedef = () => (typeof o.hedef === 'function' ? o.hedef() : o.hedef),
        g = (q = N.reduce((a, k) => (k.bit || (k.if && !k.if()) || (a && (a.v || 0) <= (k.v || 0)) ? a : k), null)) => hedef() || (q && [q.x, q.z]);
      let bit = false,
        eylem = false;
      const kur = () => {
          F.serbest = K;
          F.hud.visible(true);
          F.hud.el.classList.add('gezi');
          A.kart(o.t, o.ust);
        },
        kapat = () => {
          F.serbest = null;
          F.near = null;
          F.hud.setAct(null);
          F.hud.point(null);
          F.hud.el.classList.remove('gezi');
          F.hud.visible(false);
          F.yon = F.yonBul(F.adim);
        },
        son = () => {
          if (bit) return;
          bit = true;
          if (F.serbest === K) kapat();
          window.__gez = null;
          res();
        },
        K = {
          hedef: () => {
            const q = g();
            return q && { z: F.zone, x: q[0], y: q[1] };
          },
          yakin: () => {
            let b = null,
              bd = 9;
            const px = F.p.x + Math.sin(F.ry) * 0.5,
              pz = F.p.z + Math.cos(F.ry) * 0.5;
            for (const q of N) {
              if (q.bit || (q.if && !q.if())) continue;
              const d = hyp(q.x - px, q.z - pz);
              if (d < (q.r || 1.9) && d < bd) {
                bd = d;
                b = q;
              }
            }
            return b && { t: b.t, ic: b.ic, q: b };
          },
          bas: async () => {
            const q = K.yakin()?.q;
            if (!q || eylem) return;
            eylem = true;
            kapat();
            F.face(q);
            await q.do?.(A);
            closeDialog();
            F.camFix = null;
            eylem = false;
            q.v = (q.v || 0) + 1;
            if (!q.tekrar) q.bit = 1;
            if (q.son || GEC.v > 1 || o.bitti?.() || (!o.hedef && !o.bitti && N.every(k => k.bit))) return son();
            cine(false);
            kur();
          },
          kare: dt => {
            if (bit || eylem) return;
            if (GEC.v > 1) return son();
            o.kare?.(dt);
            const q = hedef(),
              R = o.r ?? 1.7;
            if (o.bitti?.() || (q && R && hyp(q[0] - F.p.x, q[1] - F.p.z) < R)) son();
          },
          son,
        };
      window.__gez = { K, o, hedef: g, noktalar: N };
      kur();
      F.grace = 1;
    });
  },
  /**
   * Kıvılcım taşıma: rüzgâr esince dur ya da siper al, yoksa alev küçülür; sönerse son duraktan yeniden yanar.
   * o: { t, hedef: [x, z], r, siper: [[x, z, r]...], ara: esintiler arası sn, renk, sonunce: söylenen söz }
   */
  async tasi(o) {
    if (GEC.v > 1) return 0;
    const gl = glowSprite(o.renk || '#ffb84a', 1.1),
      cv = glowSprite('#fff3c4', 0.42);
    F.W.scene.add(gl, cv);
    let can = 1,
      t = 0,
      es = 0,
      uy = 0,
      sonme = 0,
      son = { x: F.p.x, z: F.p.z },
      dur = 0;
    const ara = o.ara || 4.2,
      bar = document.createElement('div');
    bar.className = 'kvb';
    bar.innerHTML = '<i></i><b></b>';
    document.getElementById('ui').append(bar);
    const yon = r() * 6.28,
      wx = Math.sin(yon),
      wz = Math.cos(yon);
    await Sahne.gez({
      t: o.t,
      ust: o.ust,
      hedef: o.hedef,
      r: o.r || 1.8,
      kare: dt => {
        t += dt;
        const p = F.hero.position,
          sip = (o.siper || []).some(s => hyp(s[0] - p.x, s[1] - p.z) < s[2]) || F.W.cols.some(c => c.r > 0.5 && hyp(c.x - p.x, c.z - p.z) < c.r + 0.75);
        if (es > 0) {
          es -= dt;
          if (r() < dt * 40)
            F.fx.emit({
              kind: r() < 0.3 ? 'petal' : 'smoke',
              p: V(p.x - wx * 5 + (r() - 0.5) * 6, p.y + 0.3 + r() * 1.6, p.z - wz * 5 + (r() - 0.5) * 6),
              v: [wx * 9, 0.1, wz * 9],
              c: ['#ffffff', '#ffe9c4'],
              s: 0.12,
              s1: 0.3,
              life: 1.1,
              a: 0.55,
              add: false,
            });
          if (F.spd > 0.9 && !sip) can -= dt * (SET.oto ? 0.2 : 0.62);
          else can = Math.min(1, can + dt * 0.12);
          if (es <= 0) dur = ara * (0.75 + r() * 0.5);
        } else if (uy > 0) {
          uy -= dt;
          if (uy <= 0) {
            es = 2.1;
            sfx('ruzgar_es');
            sfx('yel');
            buzz(30);
          }
        } else if ((dur -= dt) < 0) {
          uy = 1.05;
          sfx('yel');
        }
        if (es <= 0) can = Math.min(1, can + dt * 0.16);
        bar.className = 'kvb' + (uy > 0 ? ' uy' : es > 0 ? ' es' : '');
        bar.firstChild.style.width = can * 100 + '%';
        bar.lastChild.textContent =
          uy > 0 ? 'Rüzgâr geliyor, dur!' : es > 0 ? (F.spd > 0.9 && !sip ? 'Alev titriyor!' : sip ? 'Siperdesin' : 'Dur, avcunla sakla') : 'Kıvılcım';
        if (can <= 0) {
          sonme++;
          can = 1;
          es = 0;
          dur = 3;
          sfx('hayir');
          Sahne.sis(p.x, p.z, { n: 8, r: 0.3, a: 0.4 });
          F.p.set(son.x, F.W.height(son.x, son.z), son.z);
          F.hero.position.copy(F.p);
        }
        // yolun dörtte birini geçince yeni durak
        if (es <= 0 && uy <= 0 && can > 0.8 && hyp(o.hedef[0] - F.p.x, o.hedef[1] - F.p.z) < hyp(o.hedef[0] - son.x, o.hedef[1] - son.z) - 7)
          son = { x: F.p.x, z: F.p.z };
        const b = 0.55 + can * 0.55 + Math.sin(t * 11) * 0.05 * (es > 0 ? 3 : 1),
          X = p.x + Math.sin(F.ry) * 0.42,
          Z = p.z + Math.cos(F.ry) * 0.42;
        gl.position.set(X, p.y + 0.78, Z);
        cv.position.copy(gl.position);
        gl.scale.setScalar(1.5 * b);
        cv.scale.setScalar(0.5 * b);
        if (r() < dt * 9)
          F.fx.emit({ kind: 'star', p: V(X, p.y + 0.85, Z), v: [es > 0 ? wx * 2 : 0, 0.8, es > 0 ? wz * 2 : 0], c: ['#ffd76f', '#ff9a3a'], s: 0.12, life: 0.6 });
      },
    });
    bar.remove();
    F.W?.scene.remove(gl, cv);
    return sonme;
  },
  /**
   * İz sürme: ayak izleri sen yaklaştıkça belirir.
   * o: { t, yol: [[x, z]...], renk, ad: geometri, sahte: [[[x, z]...]] yanıltan izler, sahteSoz, goster(i) }
   */
  async izSur(o) {
    if (GEC.v > 1) return;
    const M = [],
      iz = (x, z, a, c) => {
        const m = F.W.mesh(o.ad ? HE[o.ad]() : HE.iz(c || o.renk || '#8fa6c8'), x, F.W.height(x, z) + 0.035, z);
        m.rotation.y = a;
        m.castShadow = false;
        M.push(m);
      },
      doseR = (L, c) => {
        for (let i = 1; i < L.length; i++) {
          const [ax, az] = L[i - 1],
            [bx, bz] = L[i],
            d = hyp(bx - ax, bz - az),
            a = Math.atan2(bx - ax, bz - az);
          for (let q = 0; q < d; q += 1.05) iz(ax + ((bx - ax) * q) / d + (r() - 0.5) * 0.16, az + ((bz - az) * q) / d + (r() - 0.5) * 0.16, a, c);
        }
      };
    let k = 0;
    const Y = o.yol,
      ac = () => {
        if (k + 1 < Y.length) doseR([Y[k], Y[k + 1]]);
        const s = o.sahte?.[k];
        if (s) doseR([Y[k], ...s], o.sahteRenk);
      };
    ac();
    let sahteS = 0;
    await Sahne.gez({
      t: o.t,
      hedef: () => (o.pusula ? Y[Math.min(k + 1, Y.length - 1)] : null),
      r: 0,
      bitti: () => k >= Y.length - 1,
      kare: () => {
        const n = Y[k + 1];
        if (n && hyp(n[0] - F.p.x, n[1] - F.p.z) < 2.6) {
          k++;
          sfx('nota' + (k % 4));
          o.goster?.(k);
          ac();
        }
        const s = o.sahte?.[k],
          u = s && s[s.length - 1];
        if (u && G.t > sahteS && hyp(u[0] - F.p.x, u[1] - F.p.z) < 2.2) {
          sahteS = G.t + 9;
          F.emote({ a: F.hero }, '?');
          o.yanildi?.();
        }
      },
    });
    for (const m of M) m.parent?.remove(m);
  },
  /** 3B'de notaya basma: yerdeki dört taş; sırayla üstüne basılır. o: { tas: [[x, z]...], dizi, t, soz: [dize...] } */
  async tasEzgi(o) {
    if (GEC.v > 1) return;
    const C = ['#6fc8ef', '#ff8fd0', '#ffd15c', '#8fdc8a'],
      T = o.tas.map(([x, z], i) => {
        const g = glowSprite(C[i % 4], 1.9);
        g.position.set(x, F.W.height(x, z) + 0.25, z);
        g.material.opacity = 0.4;
        F.W.scene.add(g);
        return { x, z, g, p: 0 };
      });
    let k = 0,
      ust = -1;
    const yak = i => {
      T[i].p = 1;
      sfx('nota' + (i % 4));
      F.fx.shock(V(T[i].x, F.W.height(T[i].x, T[i].z) + 0.1, T[i].z), C[i % 4], 2, 0.6);
    };
    await Sahne.gez({
      t: o.t,
      hedef: () => (k < o.dizi.length ? [T[o.dizi[k]].x, T[o.dizi[k]].z] : null),
      r: 0,
      bitti: () => k >= o.dizi.length,
      kare: dt => {
        for (const q of T) {
          q.p = Math.max(0, q.p - dt * 1.4);
          q.g.material.opacity = 0.34 + q.p * 0.6 + (T[o.dizi[k]] === q ? 0.16 + Math.sin(G.t * 5) * 0.12 : 0);
        }
        const i = T.findIndex(q => hyp(q.x - F.p.x, q.z - F.p.z) < 0.95);
        if (i !== ust) {
          ust = i;
          if (i >= 0) {
            yak(i);
            if (i === o.dizi[k]) {
              if (o.soz?.[k]) A.kart(o.soz[k], o.ust || 'Ninni');
              k++;
            }
          }
        }
      },
    });
    for (const q of T) F.W?.scene.remove(q.g);
  },
  // ---------- ufak tefek ----------
  /** yerdeki bir noktada zamanlama halkası → 1-3 */
  halka(q, col, dur = 0.9) {
    const c = Sahne.nokta(q[0], q[1], q[2] ?? 1);
    return ring(() => toScreen(c), { col, dur });
  },
  nokta: (x, z, h = 0) => V(x, F.W.height(x, z) + h, z),
  /** suya düşen damla halkası */
  damla(x, z) {
    const y = F.W.Z.water ? F.W.Z.water.y : F.W.height(x, z);
    F.fx.shock(V(x, y + 0.05, z), '#e8fbff', 1.5, 0.7);
    F.fx.emit({ kind: 'drop', n: 8, p: V(x, y + 0.1, z), r: 0.15, sp: [0.6, 1.6], v: [0, 1.9, 0], c: ['#ffffff', '#c8f4ff'], s: [0.06, 0.16], life: 0.6, g: 6 });
  },
  duman(x, z) {
    F.fx.emit({ kind: 'smoke', n: 9, p: V(x, F.W.height(x, z) + 0.15, z), r: 0.35, v: [0, 0.5, 0], c: F.W.Z.pal.path, s: 0.2, s1: 0.8, life: 0.7, a: 0.45, add: false });
  },
  bilgi: t => toast(t, icon('el'), null),
  /** ekran kararır (1) ya da açılır (0); hızlı geçerken beklemez */
  perde: on => (GEC.v ? Promise.resolve() : fade(on)),
  /** kişi oyuncunun yanında yürür; gez({ kare }) içinden çağrılır */
  yanimda(n, dt, o = {}) {
    const a = n.a,
      yan = o.yan ?? 0.95,
      tx = F.p.x + Math.cos(F.ry) * yan - Math.sin(F.ry) * (o.arka || 0),
      tz = F.p.z - Math.sin(F.ry) * yan - Math.cos(F.ry) * (o.arka || 0),
      dx = tx - a.position.x,
      dz = tz - a.position.z,
      d = hyp(dx, dz),
      hz = d < 0.18 ? 0 : Math.min(d * 2.6, Math.max(2.8, F.spd * 1.15)); // yanına yürüyerek gelir, yalnız sen koşarken koşar
    n.want = null;
    if (d > 14) a.position.set(tx, F.W.height(tx, tz), tz);
    else if (hz) {
      a.position.x += (dx / d) * hz * dt;
      a.position.z += (dz / d) * hz * dt;
    }
    a.position.y = damp(a.position.y, F.W.height(a.position.x, a.position.z), 14, dt);
    a.rotation.y = dampA(a.rotation.y, d > 0.5 ? Math.atan2(dx, dz) : F.ry, 8, dt);
    a.anim.speed = damp(a.anim.speed, Math.min(1, hz / 5), 8, dt);
    n.x = a.position.x;
    n.z = a.position.z;
    n.ry = a.rotation.y;
  },
  /** nesne akıntıda sürüklenir (beklenmez) */
  surukle(m, dx, dz, sn = 8) {
    const x = m.position.x,
      z = m.position.z,
      y = m.position.y;
    return tween(
      sn,
      k => {
        m.position.set(x + dx * k, y + Math.sin(k * sn * 2) * 0.07, z + dz * k);
        m.rotation.y = k * 2.4;
      },
      E.lin,
    );
  },
  // ---------- küçük oyunlar ----------
  doldur: UO.doldur,
  ezgi: UO.ezgi,
  esle: UO.esle,
  sirala: UO.sirala,
  ayikla: UO.ayikla,
  harfDiz: UO.harfDiz,
  uyanik: UO.uyanik,
};
const kimlik = {};
/** kameradan hedefe bakışı kapatan ağaç, duvar, tepe, kişi */
function engel(cx, cy, cz, tx, ty, tz, L) {
  const W = F.W,
    n = 9;
  let bad = 0;
  const g = L.filter(q => q !== 'ben' && q.a);
  for (let i = 0; i <= n; i++) {
    const k = i / (n + 1),
      x = cx + (tx - cx) * k,
      y = cy + (ty - cy) * k,
      z = cz + (tz - cz) * k;
    if (W.T.h(x, z) > y - 0.15) bad += 1.6;
    for (const b of W.boxes) {
      const ex = x - b.x,
        ez = z - b.z;
      if (Math.abs(ex * b.c - ez * b.s) < b.w + 0.25 && Math.abs(ex * b.s + ez * b.c) < b.d + 0.25) {
        bad += 2.2;
        break;
      }
    }
    for (const c of W.cols) {
      const d = hyp(c.x - x, c.z - z);
      if (d < c.r + (k < 0.45 ? 0.75 : 0.12)) {
        // sahnedekilerin kendi çarpışması sayılmaz
        if (g.some(q => q.col === c)) continue;
        bad += k < 0.45 ? 1 : 0.7;
      }
    }
  }
  for (const q of F.npcs) {
    if (g.includes(q)) continue;
    const p = q.a.position,
      dx = tx - cx,
      dz = tz - cz,
      l2 = dx * dx + dz * dz || 1,
      u = ((p.x - cx) * dx + (p.z - cz) * dz) / l2;
    if (u > -0.1 && u < 0.85 && hyp(cx + dx * u - p.x, cz + dz * u - p.z) < 0.6) bad += 1.5;
  }
  return bad;
}
async function adimla(n, x, z, o) {
  const W = F.W;
  if (n === 'ben') {
    const d = hyp(x - F.p.x, z - F.p.z);
    if (d < 0.25) return;
    const koy = () => {
      F.p.set(x, W.height(x, z), z);
      F.hero.position.copy(F.p);
    };
    if (GEC.v) return koy();
    await new Promise(res => {
      const q = (F.auto = Object.assign([x, z], { done: res }));
      tween(d / 2.1 + 1.4, null, E.lin, 1).then(() => {
        if (F.auto === q) {
          F.auto = null;
          if (GEC.v && F.W === W) koy();
        }
        res();
      });
    });
    F.spd = 0;
    return;
  }
  const a = n.a,
    x0 = a.position.x,
    z0 = a.position.z,
    y0 = a.position.y - W.height(x0, z0),
    L = hyp(x - x0, z - z0);
  if (L < 0.05) return;
  if (n.col) {
    W.uncollide(n.col);
    n.col = null;
  }
  n.want = null;
  if (a.anim.pose) {
    a.anim.pose = null;
    a.anim.bekle = true;
  }
  const hz = o.kosu ? o.hiz : Math.min(3.8, o.hiz || 1.9),
    tur = (n.adim = (n.adim || 0) + 1), // aynı kişiye yeni yol verilirse eskisi bırakılır
    yon = Math.atan2(x - x0, z - z0),
    ry0 = a.rotation.y;
  let dr = (yon - ry0) % 6.2832;
  if (dr > PI) dr -= 6.2832;
  if (dr < -PI) dr += 6.2832;
  a.anim.speed = Math.min(1, hz / 4.2 + 0.12);
  if (!GEC.v)
    await tween(
      L / hz,
      k => {
        if (F.W !== W || n.adim !== tur || !F.npcs.includes(n)) return;
        const X = x0 + (x - x0) * k,
          Z = z0 + (z - z0) * k;
        a.rotation.y = ry0 + dr * Math.min(1, (k * L) / 0.7);
        a.position.set(X, W.height(X, Z) + (k > 0.1 ? 0 : y0), Z);
        n.x = X;
        n.z = Z;
      },
      E.lin,
      1,
    );
  if (F.W !== W || n.adim !== tur) return true;
  a.position.set(x, W.height(x, z), z);
  a.rotation.y = yon;
  n.x = x;
  n.z = z;
  n.ry = yon;
  a.anim.speed = 0;
}
Object.assign(A, Sahne);
/** F.run bitince: sahnenin getirdikleri dağılır, hız ve gezinti sıfırlanır */
F.toparla = () => {
  gecKur(0);
  F.serbest = null;
  F.hud?.el.classList.remove('gezi');
  for (const m of [...konan]) m.userData.kalk();
  for (const n of [...F.npcs]) if (n.sahne && !n.gitti && !n.kal) Sahne.cik(n);
  for (const k in kimlik) delete kimlik[k];
};
eklenti({
  ani: 1,
  kare(_, dt) {
    gecKare(dt);
    if (F.tik) gecDur(); // namaz, umre, olta... sıra oyuncuda
    F.serbest?.kare(dt);
    for (const f of KARE) f(dt);
  },
  sil() {
    konan.clear();
  },
});
