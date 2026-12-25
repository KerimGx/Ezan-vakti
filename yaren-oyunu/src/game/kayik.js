// Suda yolculuk: iskele kayıkları, su binekleri, açık deniz, yüzen armağanlar
import * as THREE from 'three';
import { G, damp, dampA } from '../core.js';
import { Actor } from '../gfx/models.js';
import { BINEK } from '../data/binek.js';
import { YUZER } from '../data/suyer.js';
import { YER2 } from '../data/yer2.js';
import { P, STORY } from '../data/story.js';
import { gorevEkle } from '../data/gorev.js';
import { icon } from '../ui/dom.js';
import { IN, say, toast } from '../ui/hud.js';
import { kurek as kurekGeo, sandal, sise, yuzenSandik } from '../world/parca.js';
import * as PR from '../world/props.js';
import { samandira } from '../world/props2.js';
import { S, fl, set } from './state.js';
import { eklenti, olay } from './eklenti.js';
import { V, gunN, hyp, karis, sec1, ses, sik, tohum } from './mek.js';
import { SBL, KALCA, eyerTak } from './eyer.js';
import { parkurKur, parkurVar } from './parkur.js';
const PI = Math.PI;
/** iskelelerde bağlı kayıklar: [x, z, yön, renk] */
export const KAYIKLAR = {
  teras: [[43.4, 9.2, PI / 2, '#e2a03f']],
  koy: [[-20.6, -17.6, -2.2, '#d9654a']],
  liman: [
    [-15, 22.4, 0, '#2f9a8f'],
    [19, 22.4, 0, '#d9654a'],
  ],
  yol_liman: [[-41, 26, -PI / 2, '#e2a03f']],
  yol_orman: [[17.6, 36, 0, '#6f9a45']],
  orman: [[-9.5, 21.6, -1, '#6f9a45']],
  ada: [
    [-14, -43.6, PI, '#3f8fc0'],
    [14.5, -43.6, PI, '#d9654a'],
  ],
};
/** kayıkların yanaştığı yeni küçük iskeleler: [x, z, yön, boy] */
const ISKELE = { teras: [[37.6, 7.4, PI / 2, 7]] };
let K = null, // sudaki taşıt: { tur: 'kayik' | 'binek', d: 'cik' | 'ust' | 'in', x, z, ry, v, w, m | a, evre, ... }
  bos = [], // boş duran kayıklar
  yuz = [], // yüzen armağanlar
  iz = null,
  kiyi = null;
export const kayikVar = () => fl('kayik');
export const kayikta = () => K;
/** kayık ya da su bineği bu noktadan geçer mi */
export const suGecer = (W, x, z, r = 0.62, der = 0.45) => {
  const w = W.Z.water;
  if (!w || W.depth(x, z) < der) return false;
  const h = W.height(x, z);
  if (h > w.y + 0.06 && h < w.y + 1.1) return false; // iskele ya da alçak köprü
  for (const c of W.cols) if (hyp(c.x - x, c.z - z) < c.r + r) return false;
  for (const b of W.boxes) {
    const dx = x - b.x,
      dz = z - b.z;
    if (Math.abs(dx * b.c - dz * b.s) < b.w + r && Math.abs(dx * b.s + dz * b.c) < b.d + r) return false;
  }
  return true;
};
/** yakındaki su bineği için yeterince derin nokta */
const suNok = (F, R = 4.4) => {
  const W = F.W;
  if (!W.Z.water || W.Z.indoor) return null;
  let b = null;
  for (let i = 0; i < 14; i++) {
    const a = F.ry + (i / 14) * 2 * PI,
      k = Math.abs(((i / 14 + 0.5) % 1) - 0.5) * 2;
    for (let d = 1.4; d <= R; d += 0.75) {
      const x = F.p.x + Math.sin(a) * d,
        z = F.p.z + Math.cos(a) * d;
      if (suGecer(W, x, z, 0.5, 0.62)) {
        const s = d + k * 1.6;
        if (!b || s < b.s) b = { x, z, s };
        break;
      }
    }
  }
  return b;
};
export const suYakin = F => {
  if (F.W !== suYakin.W || F.fr - suYakin.fr > 14 || F.fr < suYakin.fr) {
    suYakin.W = F.W;
    suYakin.fr = F.fr;
    suYakin.v = suNok(F);
  }
  return suYakin.v;
};
export const kayikKur = (F, x, z, ry, c) => {
  const W = F.W,
    g = new THREE.Group(),
    m = W.mesh(sandal(c || '#3f8fc0'), 0, 0, 0),
    kl = W.mesh(kurekGeo(), 0.6, 0.46, 0.1),
    kr = W.mesh(kurekGeo(), -0.6, 0.46, 0.1);
  g.add(m, kl, kr);
  kr.scale.x = -1;
  g.rotation.order = 'YXZ';
  g.position.set(x, W.Z.water.y, z);
  g.rotation.y = ry;
  W.scene.add(g);
  const b = { g, kl, kr, x, z, ry, c, e: Math.random() * 6 };
  kurekler(b, 0, 0);
  return b;
};
/** kürek hareketi: q 0..1 çekiş evresi (duruş kurek ile aynı), v güç */
export const kurekler = (b, q, v) => {
  const y = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)),
    a = (p, r) => y((q - p) / (r - p)),
    cek = (a(0.04, 0.46) - a(0.56, 1)) * v,
    su = a(0, 0.06) * (1 - a(0.44, 0.52)) * v,
    s = v ? 0.42 - cek * 0.95 : -0.9;
  b.kl.rotation.set(0, -s, v ? (1 - su) * 0.24 - 0.06 : 0.16);
  b.kr.rotation.set(0, s, v ? -((1 - su) * 0.24 - 0.06) : -0.16);
};
const dalga = (W, x, z, t) => {
  const k = W.Z.deniz ? 1.7 : W.Z.water.seaSize || W.Z.seaSize ? 1.2 : 0.7;
  return (Math.sin(t * 1.25 + x * 0.31) * 0.035 + Math.sin(t * 0.83 + z * 0.27) * 0.03) * k;
};
const damla = (F, x, y, z, n = 4) =>
  F.fx.emit({
    kind: 'drop',
    n,
    p: V(x, y, z),
    r: 0.12,
    sp: [0.4, 1.3],
    v: [0, 1.5, 0],
    g: -5,
    c: ['#e8fbff', '#bfeaff'],
    s: [0.08, 0.17],
    life: [0.35, 0.6],
    add: false,
  });
const kopuk = (F, x, z, s = 0.5) =>
  F.fx.emit({ kind: 'smoke', p: V(x, F.W.Z.water.y + 0.06, z), r: 0.16, v: [0, 0.05, 0], c: '#f2fdff', s: s * 0.7, s1: s * 1.9, life: 1.1, a: 0.42, add: false });
// ---- iz köpüğü: geriye uzanan ince şerit ----
class Iz {
  constructor(W) {
    this.N = 26;
    const n = this.N,
      g = (this.g = new THREE.BufferGeometry()),
      I = [];
    this.P = new Float32Array(n * 4 * 3);
    const C = new Float32Array(n * 4 * 4);
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 4; k++) {
        const o = (i * 4 + k) * 4;
        C[o] = C[o + 1] = C[o + 2] = 1;
        C[o + 3] = k === 1 || k === 2 ? 0.55 * (1 - i / n) ** 1.4 : 0;
      }
    for (let i = 0; i < n - 1; i++)
      for (const k of [0, 2]) {
        const a = i * 4 + k;
        I.push(a, a + 1, a + 4, a + 1, a + 5, a + 4);
      }
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('color', new THREE.BufferAttribute(C, 4));
    g.setIndex(I);
    this.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: '#ffffff', vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
    this.m.frustumCulled = false;
    this.m.renderOrder = 3;
    this.W = W;
    W.scene.add(this.m);
    this.L = [];
  }
  kare(x, z, ry, v, y) {
    const L = this.L;
    if (!L.length) for (let i = 0; i < this.N; i++) L.push({ x, z, s: Math.sin(ry), c: Math.cos(ry), v: 0 });
    const q = L[1];
    if (hyp(q.x - x, q.z - z) > 0.42) {
      const e = L.pop();
      e.x = L[0].x;
      e.z = L[0].z;
      e.s = L[0].s;
      e.c = L[0].c;
      e.v = L[0].v;
      L.splice(1, 0, e);
    }
    L[0].x = x;
    L[0].z = z;
    L[0].s = Math.sin(ry);
    L[0].c = Math.cos(ry);
    L[0].v = v;
    for (let i = 0; i < this.N; i++) {
      const e = L[i],
        a = (0.42 + i * 0.075) * Math.min(1, e.v / 2.4),
        b = a + 0.1 + i * 0.012;
      [-b, -a, a, b].forEach((u, k) => {
        const o = (i * 4 + k) * 3;
        this.P[o] = e.x + e.c * u;
        this.P[o + 1] = y + 0.035;
        this.P[o + 2] = e.z - e.s * u;
      });
      e.v *= 0.997;
    }
    this.g.attributes.position.needsUpdate = true;
  }
  sil() {
    this.W.scene.remove(this.m);
    this.g.dispose();
    this.m.material.dispose();
  }
}
const basla = (F, k) => {
  K = k;
  K.t = 0;
  K.v = 0;
  K.w = 0;
  K.evre = 0;
  K.p0 = F.p.clone();
  F.kayik = { tur: k.tur, sp: k.c?.sp, g: k.g || k.a };
  if (!F.W.Z.deniz) F.kiyi = { x: F.p.x, z: F.p.z };
  F.folYer = { gizle: 1 };
  F.p.x = K.x;
  F.p.z = K.z;
  F.sabitY = F.W.Z.water.y;
  iz?.sil();
  iz = new Iz(F.W);
  kiyi = null;
};
/** bağlı duran kayığa biner */
export function kayigaBin(F, b, hemen) {
  if (K) return;
  bos = bos.filter(q => q !== b);
  basla(F, { ...b, tur: 'kayik', d: hemen ? 'ust' : 'cik' });
  if (!hemen) {
    ses('binis', 'sicra');
    olay('kayik', {});
  }
  if (!fl('kayik0') && !hemen) {
    set('kayik0');
    toast('Çubukla kürek çek. Kıyıya ya da iskeleye yanaşınca inebilirsin.', icon('kurek'), null);
  }
}
/** su yareninin sırtına biner */
export function suBinegi(F, c) {
  const q = suNok(F),
    W = F.W,
    b = BINEK[c.sp];
  if (K || !q) return false;
  const a = new Actor(c.sp);
  if (c.sh) a.u.uHue.value = 1.35;
  a.scale.setScalar(b.s);
  a.rotation.order = 'YXZ';
  const ry = Math.atan2(q.x - F.p.x, q.z - F.p.z);
  W.scene.add(a);
  const ey = eyerTak(a, c.sp, SBL().renk, W);
  basla(F, { tur: 'binek', d: 'cik', c, a, ey, x: q.x, z: q.z, ry, bat: a.height * b.s * (b.y - 0.12), s: b.s, e: 0 });
  a.position.set(q.x, W.Z.water.y - 1.2, q.z);
  a.rotation.y = ry;
  F.binek = { sp: c.sp, a, su: 1 };
  SBL().id = c.id;
  ses('sicrama', 'su');
  damla(F, q.x, W.Z.water.y + 0.1, q.z, 16);
  olay('binek', { sp: c.sp, su: 1 });
  return true;
}
/** taşıttan ayrılır; kayık olduğu yerde kalır */
const ayril = F => {
  const W = F.W,
    H = F.hero,
    k = K;
  K = null;
  F.kayik = null;
  F.binek = null;
  F.sabitY = null;
  F.kiyi = null;
  F.folYer = null;
  if (k.a) {
    W.scene.remove(k.a);
    k.a.dispose();
  } else {
    k.d = null;
    kurekler(k, 0, 0);
    bos.push(k);
  }
  iz?.sil();
  iz = null;
  H.anim.pose = null;
  H.anim.evre = null;
  H.anim.binek = null;
  H.anim.k = 1;
  H.rotation.order = 'XYZ';
  H.rotation.x = H.rotation.z = 0;
  F.cam.d = 7.4;
  F.cam.h = 0;
  if (F.follow) {
    F.setPosFollow();
    F.follow.p.y = F.follow.a.position.y = W.height(F.follow.p.x, F.follow.p.z);
    F.follow.a.visible = true;
    F.follow.a.rotation.y = F.ry;
  }
};
const in_ = (F, q) => {
  K.d = 'in';
  K.t = 0;
  K.p0 = F.hero.position.clone();
  K.v = 0;
  K.hedef = V(q.x, q.y, q.z);
  F.sabitY = null;
  F.p.set(q.x, q.y, q.z);
  F.ry = Math.atan2(q.x - K.x, q.z - K.z);
  ses('binis', 'sicra', { r: 0.85 });
};
/** taşıttan inilebilecek en yakın kıyı ya da iskele noktası */
const kiyiBul = F => {
  const W = F.W,
    y = W.Z.water.y;
  let b = null;
  for (let i = 0; i < 16; i++) {
    const a = K.ry + (i / 16) * 2 * PI;
    for (let d = 1; d < 3.1; d += 0.4) {
      const x = K.x + Math.sin(a) * d,
        z = K.z + Math.cos(a) * d,
        h = W.height(x, z);
      if (h < y - 0.16 || h > y + 1.5 || !W.walkable(x, z, h) || W.T.slope(x, z) > 0.9 || !kuru(W, x, z)) continue;
      const s = d + (h > y + 0.4 ? -0.5 : 0);
      if (!b || s < b.s) b = { x, y: h, z, s };
      break;
    }
  }
  return b;
};
/** çevresinde engel yok mu (iskele üstü de olur) */
const kuru = (W, x, z) =>
  W.cols.every(c => hyp(c.x - x, c.z - z) > c.r + 0.3) &&
  !W.boxes.some(b => {
    const dx = x - b.x,
      dz = z - b.z;
    return Math.abs(dx * b.c - dz * b.s) < b.w + 0.3 && Math.abs(dx * b.s + dz * b.c) < b.d + 0.3;
  });
const _v = new THREE.Vector3();
/** şamandıra sallanır; kayık değince yana kayar, sonra yerine döner */
const samSalla = (q, y, dt) => {
  let x = q.x,
    z = q.z;
  if (K) {
    const dx = q.m.position.x - K.x,
      dz = q.m.position.z - K.z,
      d = hyp(dx, dz) || 1;
    if (d < 1.5) {
      x = K.x + (dx / d) * 1.55;
      z = K.z + (dz / d) * 1.55;
      q.i = 1.2;
    }
  }
  q.i = damp(q.i || 0, 0, 1.4, dt);
  q.m.position.x = damp(q.m.position.x, x, q.i > 0.9 ? 12 : 1.6, dt);
  q.m.position.z = damp(q.m.position.z, z, q.i > 0.9 ? 12 : 1.6, dt);
  q.m.position.y = y + 0.05 + Math.sin(G.t * 1.1 + q.x) * 0.05;
  q.m.rotation.z = Math.sin(G.t * 0.9 + q.z) * 0.1 + Math.sin(G.t * 5) * 0.16 * q.i;
};
// ---------- yüzen armağanlar ----------
const SISE = [
  'Deniz her gece aynı masalı anlatır, her sabah yenisini duyarsın.',
  'Bu şişeyi bulan, akşam bir dostuna selam versin.',
  'Pusulam bozuldu, martıları izledim. Hiç pişman değilim.',
  'Küçükken ettiğim dileği suya bıraktım. Bulan sensen, o da senin olsun.',
  'Rüzgâr sana karşı esiyorsa yelkenini çevir, yüreğini değil.',
  'Annemin çorbası tuzluydu, denizi ondan severim.',
  'Fenerin ışığını gördüysen eve az kalmış demektir.',
  'Bir balıkla göz göze geldim. İkimiz de utandık.',
  'Kürek çekerken türkü söyle: su, türküyü taşır.',
  'Yarın hava açar. Açmazsa öbür gün açar.',
  'Bu şişeyi üç dalga taşıdı. Dördüncüsü senin ellerin.',
  'Yıldızları saydım, bir tanesi eksikti. Suda yüzüyordu.',
];
const yuzKur = F => {
  const L = YUZER[F.zone];
  yuz = [];
  if (!L || !fl('starter')) return;
  const g = gunN(),
    Y = (S.yuzer = S.yuzer?.g === g ? S.yuzer : { g, k: {} }),
    r = tohum('yuz' + g + F.zone);
  karis(L, r)
    .slice(0, F.W.Z.deniz ? 7 : 4)
    .forEach(([x, z], i) => {
      const id = F.zone + i,
        t = r() < 0.42 ? 'sise' : r() < 0.5 ? 'sandik' : 'kabuk';
      if (Y.k[id]) return;
      const m = F.W.mesh(t === 'sandik' ? yuzenSandik() : sise(), x, F.W.Z.water.y, z);
      m.rotation.set(t === 'sise' || t === 'kabuk' ? 0.9 : 0.1, r() * 6, 0.2);
      yuz.push({ id, x, z, t, m, e: r() * 6, r: r() });
    });
};
const yuzAl = (F, q) => {
  yuz = yuz.filter(k => k !== q);
  S.yuzer.k[q.id] = 1;
  S.n.yuzer = (S.n.yuzer || 0) + 1;
  F.W.scene.remove(q.m);
  damla(F, q.x, F.W.Z.water.y + 0.1, q.z, 12);
  F.fx.emit({ kind: 'star', n: 12, p: V(q.x, F.W.Z.water.y + 0.5, q.z), r: 0.4, sp: [0.6, 1.8], v: [0, 1.2, 0], c: ['#fff2b8', '#bfeaff'], s: [0.18, 0.36], life: 0.8 });
  ses('topla', 'esya');
  if (q.t === 'sise') {
    const k = (S.sise = S.sise || []),
      y = SISE.map((_, i) => i).filter(i => !k.includes(i)),
      i = y.length ? y[(q.r * y.length) | 0] : (q.r * SISE.length) | 0;
    if (!k.includes(i)) k.push(i);
    F.run(async () => {
      await say(null, `Şişenin içinden bir kâğıt çıktı: "${SISE[i]}"`);
      F.A.money(15 + ((q.r * 20) | 0));
    });
  } else if (q.t === 'sandik') {
    F.A.money(40 + ((q.r * 50) | 0));
    F.A.give(
      ...sec1(
        [
          ['yag', 2],
          ['cay', 1],
          ['lokum', 2],
          ['altin_yag', 1],
          ['ayran', 2],
        ],
        () => q.r,
      ),
    );
  } else F.A.give('kabuk', 2 + ((q.r * 3) | 0));
  olay('yuzer', { t: q.t });
  F.save();
};
eklenti({
  kur(F) {
    const W = F.W;
    K = null;
    F.kayik = null;
    bos = [];
    iz = null;
    if (!W.Z.water) return;
    for (const [x, z, ry, L] of ISKELE[F.zone] || []) {
      W.mesh(PR.pier(L), x, 0.1, z).rotation.y = ry;
      W.decks.push({ x, z, L: L + 0.6, w: 1.9, y: 0.55, ry });
    }
    if (W.Z.deniz) {
      const b = kayikKur(F, F.p.x, F.p.z, F.ry, '#3f8fc0');
      kayigaBin(F, b, true);
    } else for (const [x, z, ry, c] of KAYIKLAR[F.zone] || []) bos.push(kayikKur(F, x, z, ry, c));
    yuzKur(F);
  },
  sil(F) {
    if (K?.a) {
      F.W.scene.remove(K.a);
      K.a.dispose();
    }
    K = null;
    F.kayik = null;
    bos = [];
    yuz = [];
    iz?.sil();
    iz = null;
    if (F.hero) F.hero.anim.k = 1;
    F.cam.d = 7.4;
    F.cam.h = 0;
  },
  yakin(F, px, pz) {
    if (K) {
      if (K.d !== 'ust' || F.W.Z.deniz || !kiyi || K.v > 3.2) return null;
      const q = kiyi;
      return { d: 0.5, t: 'Karaya Çık', ic: 'inis', hizli: () => K && in_(F, q), do: async () => {} };
    }
    if (!fl('kayik') && !fl('g_kayik_a')) return null;
    let b = null,
      bd = 3.4;
    for (const k of bos) {
      const d = hyp(k.x - F.p.x, k.z - F.p.z);
      if (d < bd) {
        bd = d;
        b = k;
      }
    }
    return b && !F.binek ? { d: Math.min(1.2, bd), t: 'Kayığa Bin', ic: 'kayik', hizli: () => kayigaBin(F, b), do: async () => {} } : null;
  },
  hiz(v, F, dt) {
    if (!K) return v;
    if (K.d !== 'ust') return 0;
    const W = F.W;
    if (hyp(F.p.x - K.x, F.p.z - K.z) > 1.2 && W.Z.deniz) {
      K.x = F.p.x;
      K.z = F.p.z;
      K.ry = F.ry;
    }
    const m = F.busy ? 0 : Math.min(1, hyp(IN.x, IN.y)),
      it = m > 0.08,
      bi = K.tur === 'binek';
    let d = 0;
    if (it) {
      d = (Math.atan2(IN.x, IN.y) + F.cam.yaw - K.ry) % (2 * PI);
      if (d > PI) d -= 2 * PI;
      if (d < -PI) d += 2 * PI;
    }
    const wt = it ? sik(d * 2.4, -1, 1) * (bi ? 2.5 : 1.7) : 0;
    K.w = damp(K.w, wt, bi ? 5 : 2.6, dt);
    K.ry += K.w * dt;
    // kürek: her çekişte ileri atılır, arada süzülür
    const g = it ? m * Math.max(0.12, Math.cos(d)) : 0;
    if (bi) K.v = damp(K.v, g * 8.4, g ? 1.9 : 1.1, dt);
    else {
      if (it || K.evre > 0.02) {
        const e0 = K.evre;
        K.evre = (K.evre + (dt * (0.5 + m * 0.32)) / 0.95) % 1;
        if (!it && K.evre < e0) K.evre = 0;
        if (e0 < 0.05 && K.evre >= 0.05 && it) {
          ses('kurek', 'su', { g: 0.7, r: 0.94 + Math.random() * 0.12 });
          for (const s of [-1, 1]) damla(F, K.x + Math.cos(K.ry) * s * 1.7, W.Z.water.y + 0.05, K.z - Math.sin(K.ry) * s * 1.7, 3);
        }
      }
      const cek = K.evre > 0.04 && K.evre < 0.5 ? 1 : 0.28;
      K.v += (g * 7.2 * cek - K.v * (0.72 + (it ? 0 : 0.25))) * dt;
      K.gv = damp(K.gv || 0, it || K.evre ? 1 : 0, 6, dt);
    }
    const s = Math.sin(K.ry),
      c = Math.cos(K.ry),
      r = bi ? 0.55 : 0.68,
      dx = s * K.v * dt,
      dz = c * K.v * dt,
      ok = (x, z) => suGecer(W, x, z, r) && suGecer(W, x + s * 0.9, z + c * 0.9, 0.35, 0.3);
    if (Math.abs(K.v) > 0.02) {
      if (ok(K.x + dx, K.z + dz)) {
        K.x += dx;
        K.z += dz;
      } else {
        const sert = K.v;
        if (ok(K.x + dx, K.z)) K.x += dx;
        else if (ok(K.x, K.z + dz)) K.z += dz;
        else if (suGecer(W, K.x + dx, K.z + dz, r, 0.3)) {
          K.x += dx * 0.5;
          K.z += dz * 0.5;
        }
        K.v *= Math.exp(-3.5 * dt);
        // burnunu kendiliğinden açık suya çevirir
        for (const a of [0.45, -0.45, 0.9, -0.9, 1.4, -1.4])
          if (suGecer(W, K.x + Math.sin(K.ry + a) * 1.5, K.z + Math.cos(K.ry + a) * 1.5, r)) {
            K.ry += Math.sign(a) * dt * 2.2;
            break;
          }
        if (sert > 2.4 && !(K.carp > G.t)) {
          K.carp = G.t + 1.2;
          ses('kir', 'adim_tahta', { g: 0.35, r: 0.8 });
          K.sars = 0.09;
        }
      }
    }
    K.yol = (K.yol || 0) + Math.abs(K.v) * dt;
    if (K.yol > 50) {
      S.n.kurek = (S.n.kurek || 0) + 50;
      K.yol -= 50;
    }
    F.p.x = K.x;
    F.p.z = K.z;
    F.ry = K.ry;
    F.sabitY = W.Z.water.y;
    F.spd = 0;
    return 0;
  },
  yolda: v => v || (!!K && K.d !== 'ust'),
  kare(F, dt) {
    const W = F.W,
      wy = W.Z.water?.y;
    for (const b of bos) {
      b.g.position.set(b.x, wy - 0.02 + dalga(W, b.x, b.z, G.t + b.e), b.z);
      b.g.rotation.x = Math.sin(G.t * 1.1 + b.e) * 0.02;
      b.g.rotation.z = Math.sin(G.t * 0.9 + b.e * 2) * 0.035;
    }
    for (const q of yuz) {
      q.m.position.y = wy - (q.t === 'sandik' ? 0.16 : 0.06) + dalga(W, q.x, q.z, G.t) * 1.2;
      q.m.rotation.y += dt * 0.15;
      q.m.rotation.z = 0.2 + Math.sin(G.t * 1.3 + q.e) * 0.14;
      if (!F.busy && Math.random() < dt * 0.9 && hyp(q.x - F.p.x, q.z - F.p.z) < 34)
        F.fx.emit({ kind: 'star', p: V(q.x, wy + 0.5, q.z), r: 0.3, v: [0, 0.4, 0], c: ['#fff6c8', '#ffffff'], s: [0.25, 0.5], life: 0.9 });
      if (K && !F.busy && hyp(q.x - K.x, q.z - K.z) < 1.7) {
        yuzAl(F, q);
        break;
      }
    }
    if (!K) return;
    const H = F.hero,
      A = H.anim,
      bi = K.tur === 'binek',
      t = G.t;
    if (H.modelName !== undefined && F.yuzen && bi) F.yuzen.a.visible = false;
    F.folYer = { gizle: 1 };
    K.t += dt;
    K.sars = damp(K.sars || 0, 0, 4, dt);
    const y = wy + dalga(W, K.x, K.z, t),
      yat = K.w * (bi ? 0.13 : 0.075),
      burun = Math.sin(t * 1.15 + K.x * 0.2) * 0.022 * (W.Z.deniz ? 1.8 : 1) - K.v * (bi ? 0.012 : 0.008) + Math.sin(t * 40) * K.sars * 0.4,
      s = Math.sin(K.ry),
      c = Math.cos(K.ry);
    let sx, sy, sz;
    if (bi) {
      const a = K.a;
      const by = y - K.bat;
      a.position.set(K.x, K.d === 'cik' ? damp(a.position.y, by, 9, dt) : by, K.z);
      a.rotation.set(burun, K.ry, -yat);
      a.anim.speed = 0.15 + K.v / 7;
      a.update(dt);
      K.ey.updateWorldMatrix(true, false);
      _v.setFromMatrixPosition(K.ey.matrixWorld);
      sx = _v.x;
      sy = _v.y - KALCA;
      sz = _v.z;
    } else {
      const g = K.g;
      g.position.set(K.x, y - 0.02, K.z);
      g.rotation.set(burun, K.ry, -yat + Math.sin(t * 0.95 + K.e) * 0.025);
      kurekler(K, K.evre, F.tik ? 0 : K.gv || 0);
      sx = K.x + s * 0.02;
      sy = y - 0.06;
      sz = K.z + c * 0.02;
      // yoldaş pruvada
      const f = F.follow;
      if (f && K.d === 'ust' && f.a.radius < 0.7) {
        f.a.visible = true;
        f.p.set(K.x + s * 1.02, y + 0.14, K.z + c * 1.02);
        f.a.position.copy(f.p);
        f.a.rotation.y = K.ry;
        f.a.anim.speed = 0;
        f.a.anim.otur = 1;
        f.a.update(dt);
      }
    }
    if (K.d === 'ust') {
      if (F.tik && A.hold === 'olta') {
        // ayakta olta atıyor
        A.pose = null;
        A.evre = null;
        A.k = 1;
        H.position.set(sx, y + 0.02, sz);
        H.rotation.x = H.rotation.z = 0;
      } else {
        A.pose = bi ? 'bin' : 'kurek';
        A.k = 0;
        if (bi) A.binek = K.a.anim;
        else A.evre = K.evre;
        H.position.set(sx, sy, sz);
        H.rotation.order = 'YXZ';
        H.rotation.set(burun * 0.8, K.ry, -yat * 0.7);
      }
      iz.kare(K.x - s * (bi ? 0.6 : 1.2), K.z - c * (bi ? 0.6 : 1.2), K.ry, K.v, wy);
      if (K.v > 1.6 && Math.random() < dt * (5 + K.v * 2))
        kopuk(F, K.x + s * 1.1 + (Math.random() - 0.5) * 0.8, K.z + c * 1.1 + (Math.random() - 0.5) * 0.8, bi ? 0.55 : 0.4);
      if ((F.fr & 7) === 0) kiyi = K.v < 3.4 && !W.Z.deniz ? kiyiBul(F) : null;
      // kamera
      const q = F.cam;
      if (K.v > 0.6 && t - IN.drag > 1.1 && !F.busy) {
        let d = (K.ry + PI - q.yaw) % (2 * PI);
        if (d > PI) d -= 2 * PI;
        if (d < -PI) d += 2 * PI;
        if (Math.abs(d) < 2.5) q.yaw += d * dt * 0.7 * Math.min(1, K.v / 4);
      }
      q.d = damp(q.d, 9.2 + (bi ? K.v * 0.12 : 0), 2, dt);
      q.h = damp(q.h || 0, 0.35, 3, dt);
    } else {
      const ic = K.d === 'cik',
        k = Math.min(1, K.t / 0.5),
        e = k * k * (3 - 2 * k),
        h = ic ? V(sx, sy, sz) : K.hedef;
      H.position.lerpVectors(K.p0, h, e);
      H.position.y += Math.sin(k * PI) * 0.7;
      A.pose = (ic ? k > 0.55 : k < 0.3) ? (bi ? 'bin' : 'kurek') : null;
      if (bi) A.binek = K.a.anim;
      if (ic) F.ry = dampA(F.ry, K.ry, 9, dt);
      if (k >= 1) {
        if (ic) {
          K.d = 'ust';
          K.sars = 0.12;
          damla(F, K.x, wy + 0.05, K.z, 8);
        } else ayril(F);
      }
    }
  },
  olay(ad, v, F) {
    // yenilgide Fener Taşı'na dönülür: taşıt bırakılır
    if (ad === 'savas' && v.res === 'lose' && K && !F.W.Z.deniz) ayril(F);
  },
});
// ================= kayık öğreticisi: Kayıkçı Yunus (Ak Teraslar) =================
P.kayikci = { n: 'Kayıkçı Yunus', m: 'balikci', pt: 0.9 };
const KY = { x: 36.2, z: 9.6 },
  SAM = [
    [52, 15],
    [56, 2],
    [49, -10],
    [47.5, 11],
  ];
let sam = [];
const samKur = F => {
  if (sam.length || F.zone !== 'teras') return;
  sam = SAM.slice(0, 3).map(([x, z], i) => {
    const m = F.W.mesh(samandira(['#e8443a', '#f0a428', '#2f9a8f'][i]), x, 0.06, z);
    return { m, x, z };
  });
};
eklenti({
  kur(F) {
    sam = [];
    if (F.zone === 'teras' && fl('g_kayik_a')) samKur(F);
  },
  sil() {
    sam = [];
  },
  kare(F, dt) {
    for (const q of sam) samSalla(q, 0, dt);
  },
});
const samTur = F =>
  parkurKur(F, {
    no: SAM.slice(0, 3),
    r: 2.6,
    renk: '#7fe0ff',
    s: 'Kayık',
    y: () => 0.1,
    kosul: () => F.kayik?.tur === 'kayik',
    t: (i, n) => (F.kayik ? `Şamandıralara yanaş, fenerlerini yak (${i}/${n}).` : 'İskelenin ucundaki kayığa bin.'),
    gec: i => {
      ses('fener', 'fener');
      set('ky' + i);
      const q = sam[i];
      if (q) F.fx.shock(V(q.x, 1, q.z), '#ffd98a', 3, 0.8);
    },
    bitti: () => {
      set('ky_ok');
      toast('Üç şamandıra da ışıldıyor! Yunus iskelede seni bekliyor.', icon('kayik'), 'gorev');
      F.refresh();
    },
  });
STORY.teras.npc.push({
  who: 'kayikci',
  x: KY.x,
  z: KY.z,
  ry: 1.2,
  mark: () => (fl('g_kayik') ? null : !fl('g_kayik_a') ? 'unlem' : fl('ky_ok') ? 'yildiz' : null),
  talk: async A => {
    const s = P.kayikci,
      F = A.F;
    if (fl('g_kayik')) {
      await A.say(s, 'Kayığım iskelede, kürekleri yağladım. Al, gez, dön. Deniz paylaşıldıkça büyür.');
      if (!parkurVar() && (await A.ask(['Şamandıra turu atayım', 'Sağ ol Yunus'])) === 0) {
        await A.say(s, 'Bin kayığa, halkaların içinden geç, başladığın yere dön. Ben buradan sayıyorum!');
        parkurKur(F, {
          no: SAM,
          r: 2.6,
          renk: '#7fe0ff',
          s: 'Şamandıra Turu',
          y: () => 0.1,
          kosul: () => !!F.kayik,
          t: (i, n) => (F.kayik ? `Işık halkalarından geç (${i}/${n}).` : 'İskelenin ucundaki kayığa bin.'),
          bitti: () => turOdul(F, 'teras'),
        });
      }
      return;
    }
    if (!fl('g_kayik_a')) {
      await A.say(s, 'Hoş geldin evlat. Kayıkçı Yunus derler bana. Ağ çekerken bileğimi burktum, kürek tutamıyorum.');
      await A.say(s, 'Açıkta üç şamandıram var. Akşam olmadan fenerlerini yakmazsam balıkçılar yolunu şaşırır.');
      await A.say(s, 'Kürek çekmesini bilir misin? Bilmesen de olur, kayık öğretir. Usul usul çek, dönüşlerde acele etme.');
      A.set('g_kayik_a');
      A.quest('Üç Şamandıra');
      samKur(F);
      samTur(F);
      return;
    }
    if (!fl('ky_ok')) {
      if (!parkurVar()) samTur(F);
      await A.say(s, 'Kayık şu iskelenin ucunda. Yanına varınca binersin. Şamandıraların dibinden geçmen yeter.');
      return;
    }
    await A.say(s, 'Gördüm gördüm! Üçü de ateş böceği gibi. Ellerin pişmiş senin, bak kürek de seni sevmiş.');
    await A.say(s, 'Bütün iskelelerin kayıkçıları ahbabımdır. Adımı ver, hangisine istersen bin. Açık suda balığın irisi olur, oltanı da al yanına.');
    A.set('kayik');
    A.set('g_kayik');
    olay('gorev', { id: 'g_kayik' });
    toast('Artık iskelelerdeki kayıklara binebilirsin!', icon('kayik'), 'gorev');
    A.money(180);
    A.give('kabuk', 4);
    A.save();
  },
});
/** şamandıra turunun ödülü günde bir kez */
const turOdul = (F, z) => {
  const g = gunN(),
    T = (S.tur = S.tur || {});
  S.n.tur = (S.n.tur || 0) + 1;
  ses('bitis', 'gorev');
  if (T[z] !== g) {
    T[z] = g;
    F.A.money(90);
    F.A.give('kabuk', 3);
  } else toast('Güzel kürek! Bugünün armağanını almıştın.', icon('kayik'), null);
  olay('tur', { z });
  F.save();
};
gorevEkle({
  id: 'g_kayik',
  grup: 'usta',
  n: 'Üç Şamandıra',
  t: () =>
    !fl('g_kayik_a')
      ? "Ak Teraslar'ın iskelesinde bileği sarılı bir kayıkçı ufka bakıyor."
      : fl('ky_ok')
        ? "Kayıkçı Yunus'a dön."
        : 'İskeledeki kayığa bin, üç şamandıranın fenerini yak.',
  hedef: () => ({ z: 'teras', x: KY.x, y: KY.z }),
  ileri: () => (fl('g_kayik_a') && !fl('ky_ok') ? [[0, 1, 2].filter(i => fl('ky' + i)).length, 3] : null),
  acik: () => fl('v_teras'),
  odul: 'İskele kayıkları: suda serbest gezinti, açık suda iri balık',
});
// ================= açık deniz: şamandıra yarışı =================
/** yol_ada'da başlangıç şamandırası: dokununca süreli tur */
let acikSam = [];
/** adacıkların ve kayaların çevresinden dolaştıran ara halkalar (tools/dev/mek.cjs turayak yol_ada) */
const ADA_ARA = {
  2: [[4.5, -10.5]],
  6: [
    [36, 45],
    [33, 49.5],
  ],
  9: [[-16.5, 18]],
  10: [
    [-39, -4.5],
    [-34.5, -10.5],
  ],
  11: [[-6, -40.5]],
};
eklenti({
  kur(F) {
    const L = F.W.Z.deniz && YER2[F.zone]?.tur;
    F.acikTur = null;
    if (!L) return;
    acikSam = L.map(([x, z], i) => ({ m: F.W.mesh(samandira(i ? '#f0a428' : '#e8443a'), x, F.W.Z.water.y + 0.05, z), x, z }));
    F.acikTur = L;
    F.acikYol = [...L.slice(1), L[0]].flatMap((q, i) => [...(ADA_ARA[i] || []), q]);
  },
  sil(F) {
    F.acikTur = null;
    acikSam = [];
  },
  kare(F, dt) {
    for (const q of acikSam) samSalla(q, F.W.Z.water.y, dt);
  },
  yakin(F) {
    const L = F.acikTur;
    if (!L || parkurVar()) return null;
    const d = hyp(L[0][0] - F.p.x, L[0][1] - F.p.z);
    return d < 3.6
      ? {
          d: 0.8,
          t: 'Kayık Yarışı',
          ic: 'saat',
          do: async A => {
            const en = S.tur?.enada;
            await A.say(null, `Kırmızı şamandıranın üstünde bir çan asılı: "Çanı çal, turu tamamla, dalgayı geç."${en ? ` En iyi süren: ${en} saniye.` : ''}`);
            if ((await A.ask(['Çanı çal!', 'Başka zaman'])) !== 0) return;
            ses('basla', 'unlem');
            const s0 = 120;
            parkurKur(F, {
              no: F.acikYol,
              r: 3.4,
              sure: s0,
              renk: '#7fe0ff',
              s: 'Kayık Yarışı',
              y: () => F.W.Z.water.y,
              t: (i, n) => `Şamandıraları sırayla geç (${i}/${n}).`,
              bitti: k => {
                const sn = Math.round(s0 - k),
                  T = (S.tur = S.tur || {});
                if (!T.enada || sn < T.enada) {
                  T.enada = sn;
                  toast(`Yeni rekor: ${sn} saniye!`, icon('izler'), 'gorev');
                } else toast(`${sn} saniye. Rekorun ${T.enada} saniye.`, icon('saat'), null);
                turOdul(F, 'yol_ada');
              },
              doldu: () => toast('Dalgalar bu sefer daha hızlıydı. Çan seni bekliyor.', icon('saat'), 'hayir'),
            });
          },
        }
      : null;
  },
});
