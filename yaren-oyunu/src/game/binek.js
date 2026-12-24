// Binek: sırtı geniş yarenlere binmek. Biniş, dörtnala, atlama, iniş; eyer görevi
import * as THREE from 'three';
import { G, damp, dampA } from '../core.js';
import { Actor } from '../gfx/models.js';
import { BINEK } from '../data/binek.js';
import { SPECIES, suda } from '../data/species.js';
import { P, STORY } from '../data/story.js';
import { gorevEkle } from '../data/gorev.js';
import { icon, pic } from '../ui/dom.js';
import { toast } from '../ui/hud.js';
import { dugme } from '../ui/hudek.js';
import { eyer } from '../world/parca.js';
import * as PR from '../world/props.js';
import { S, avgLv, fl, has, ihramda, inv, set } from './state.js';
import { eklenti, olay } from './eklenti.js';
import { V, bosYer, hyp, ses, sik } from './mek.js';
import { parkurKur, parkurVar } from './parkur.js';
import { suBinegi, suYakin } from './kayik.js';
const PI = Math.PI;
let B = null, // binilen: { c, sp, a, s, tur, d: 'cik'|'ust'|'in', t, v, ry, h, vz, ... }
  tasi = null, // bölge değişince sürecek binek
  sira = null, // iniş sonrası takım sırası
  tekrar = 0;
const SBL = () => (S.binek = S.binek || {});
export const eyerVar = () => fl('eyer');
const izin = F => F.W && !F.W.Z.indoor && F.zone !== 'mekke' && !F.W.Z.deniz && !F.kayik && !ihramda();
/** sırtına binilebilecek yarenler: önce takım, sonra bahçe */
export const adaylar = F =>
  [...S.team.filter(c => c.hp > 0), ...S.box].filter(c => {
    const b = BINEK[c.sp];
    return b && (b.tur !== 'su' || (F && suYakin(F)));
  });
const secili = F => {
  const L = adaylar(F);
  return L.find(c => c.id === SBL().id) || L[0];
};
const puf = (F, x, y, z, n = 10, c = ['#fff6d8', '#ffe0a0']) =>
  F.fx.emit({ kind: 'star', n, p: V(x, y + 0.5, z), r: 0.5, sp: [0.5, 1.8], v: [0, 0.9, 0], c, s: [0.18, 0.4], life: [0.4, 0.8] });
const toz = (F, x, y, z, n = 3, s = 1) =>
  F.fx.emit({ kind: 'smoke', n, p: V(x, y + 0.08, z), r: 0.22, sp: [0.2, 0.7], v: [0, 0.45, 0], c: F.W.Z.pal.path, s: 0.2 * s, s1: 0.75 * s, life: 0.6, a: 0.42, add: false });
/** eyer yalnız giydirildiyse görünür; rengi S.binek.renk */
export const eyerTak = (a, sp, k, W) => {
  const b = BINEK[sp],
    m = W.mesh(eyer(k || 0), 0, 0, 0),
    h = a.height,
    r = a.B.root;
  W.scene.remove(m);
  m.scale.setScalar(1 / b.s);
  m.position.set(0, h * b.y, h * b.z);
  if (r) {
    m.position.sub(a.rest.root);
    r.add(m);
  } else a.add(m);
  return m;
};
/** F.p yakınındaki boş yan nokta */
const yan = F => {
  for (const [s, g] of [
    [1, 0],
    [-1, 0],
    [1, -0.6],
    [-1, -0.6],
    [0, -1.2],
    [0, 1.2],
  ]) {
    const x = F.p.x + Math.cos(F.ry) * s * 1.15 + Math.sin(F.ry) * g,
      z = F.p.z - Math.sin(F.ry) * s * 1.15 + Math.cos(F.ry) * g,
      y = F.W.height(x, z);
    if (Math.abs(y - F.p.y) < 0.7 && F.W.walkable(x, z, F.p.y) && F.W.free(x, z, 0.25)) return V(x, y, z);
  }
  return F.p.clone();
};
export function bin(F, c, hemen) {
  const b = BINEK[c.sp];
  if (B || !b || !izin(F)) return false;
  if (b.tur === 'su') return suBinegi(F, c);
  const a = new Actor(c.sp),
    W = F.W,
    f = F.follow;
  if (c.sh) a.u.uHue.value = 1.35;
  a.scale.setScalar(b.s);
  a.rotation.order = 'YXZ';
  let p = F.p.clone(),
    ry = F.ry;
  if (!hemen) {
    if (f && f.c === c && hyp(f.p.x - F.p.x, f.p.z - F.p.z) < 3.4 && W.free(f.p.x, f.p.z, 0.4)) {
      p = f.p.clone();
      ry = f.a.rotation.y;
    } else {
      p = yan(F);
      puf(F, p.x, p.y, p.z, 14);
    }
  }
  p.y = W.height(p.x, p.z);
  a.position.copy(p);
  a.rotation.y = ry;
  W.scene.add(a);
  B = { c, sp: c.sp, a, s: b.s, tur: b.tur, d: hemen ? 'ust' : 'cik', t: 0, v: 0, ry, h: 0, vz: 0, hy: b.tur === 'hava' ? 0.45 : 0, egim: 0, p0: F.p.clone(), adN: 0, yol: 0 };
  B.ey = eyerTak(a, c.sp, SBL().renk, W);
  F.p.copy(p);
  if (hemen) F.ry = ry;
  F.binek = { sp: c.sp, a };
  F.folYer = { gizle: 1 };
  F.yc = 0.44;
  W.suGec = b.tur === 'hava';
  const i = S.team.indexOf(c);
  if (i > 0) {
    if (!sira) sira = S.team.map(q => q.id);
    S.team.splice(i, 1);
    S.team.unshift(c);
    F.hud?.refresh();
  }
  SBL().id = c.id;
  for (const k of W.atlaCol || []) k.r = -9;
  if (!hemen) {
    ses('binis', 'sicra');
    a.anim.play('happy');
    olay('binek', { sp: c.sp });
  }
  return true;
}
const sirala = F => {
  if (!sira) return;
  const s = sira;
  sira = null;
  S.team.sort((x, y) => (s.indexOf(x.id) + 1 || 99) - (s.indexOf(y.id) + 1 || 99));
  F.setFollow();
  F.hud?.refresh();
};
/** sırttan iner. hemen: canlandırmasız (savaş, bölge değişimi) */
export function in_(F, hemen) {
  if (!B || B.d === 'in') return;
  const W = F.W;
  if (B.tur === 'hava' && W.Z.water && W.T.h(F.p.x, F.p.z) < W.Z.water.y - 0.35) {
    if (!F.busy) toast('Suyun üstünde inilmez. Önce kıyıya yaklaş.', icon('inis'), 'hayir');
    return;
  }
  if (hemen) {
    birak(F);
    return;
  }
  const q = yan(F);
  B.d = 'in';
  B.t = 0;
  B.p0 = F.hero.position.clone();
  B.m0 = F.p.clone();
  B.v = 0;
  F.spd = 0;
  F.p.copy(q);
  ses('binis', 'sicra', { r: 0.85 });
}
/** bineği kaldırır, yoldaş yerini alır */
function birak(F) {
  const W = F.W,
    H = F.hero,
    b = B;
  B = null;
  F.binek = null;
  F.folYer = null;
  F.yc = null;
  if (W) {
    W.suGec = false;
    W.scene.remove(b.a);
    b.a.dispose();
    for (const k of W.atlaCol || []) k.r = k.r0;
  }
  if (H) {
    H.anim.pose = null;
    H.anim.k = 1;
    H.rotation.order = 'XYZ';
    H.rotation.x = H.rotation.z = 0;
  }
  F.cam.d = 7.4;
  F.cam.h = 0;
  const f = F.follow;
  if (f && W) {
    if (f.c === b.c) {
      f.p.copy(b.a.position);
      f.p.y = W.height(f.p.x, f.p.z);
      f.a.rotation.y = b.a.rotation.y;
      f.buyu = b.s;
    } else {
      const q = yan(F);
      f.p.copy(q);
      puf(F, b.a.position.x, b.a.position.y, b.a.position.z);
    }
    f.a.position.copy(f.p);
    f.a.visible = true;
    F.trail = [];
  } else if (W) puf(F, b.a.position.x, b.a.position.y, b.a.position.z);
}
/** önündeki çit ya da kütük: atlanacak mı */
const engel = (F, v) => {
  const L = F.W.citler;
  if (!L) return null;
  const s = Math.sin(F.ry),
    c = Math.cos(F.ry),
    q = v * 0.2 + 0.7;
  for (const e of L) {
    const dx = F.p.x - e.x,
      dz = F.p.z - e.z;
    if (Math.abs(dx) + Math.abs(dz) > e.L + 6) continue;
    const C = Math.cos(e.ry),
      Z = Math.sin(e.ry),
      u = dx * C - dz * Z,
      w = dx * Z + dz * C,
      w1 = (dx + s * q) * Z + (dz + c * q) * C,
      u1 = (dx + s * q) * C - (dz + c * q) * Z,
      a = e.orta ? -e.L / 2 : 0;
    if (w * w1 < 0 && Math.min(u, u1) < a + e.L + 0.4 && Math.max(u, u1) > a - 0.4) return e;
  }
  return null;
};
const _v = new THREE.Vector3();
export const HIZ = { kara: 9.5, hava: 10.2 };
const D = dugme('binek', {
    ic: 'binek',
    t: 'Bin',
    tus: 'b',
    bas() {
      const F = globalThis.F;
      if (F.kayik?.tur === 'binek') return;
      if (B) return in_(F);
      const c = secili(F);
      if (c) bin(F, c);
      else toast('Yanında sırtına binilecek bir yaren yok. Taycık, Kervanşah, Mandabaş gibi geniş sırtlı dostlar seni taşır.', icon('eyer'), 'hayir');
    },
  }),
  D2 = dugme('binek2', {
    ic: 'degis',
    t: '',
    tus: 'v',
    bas() {
      const F = globalThis.F,
        L = adaylar(F),
        i = L.indexOf(secili(F));
      SBL().id = L[(i + 1) % L.length].id;
      D.sp = null;
      ses('tik', 'tik');
    },
  });
D2.el.classList.add('kucuk');
const dugmeler = F => {
  const v = eyerVar() && izin(F) && fl('starter');
  D.goster(v);
  if (!v) {
    D2.goster(false);
    return;
  }
  if (B) {
    D.yaz('inis', 'İn');
    D.acik(true);
    D.sp = null;
    D2.goster(false);
    return;
  }
  D.acik(false);
  const c = secili(F),
    sp = c ? c.sp : '-';
  if (D.sp !== sp) {
    D.sp = sp;
    D.yaz('eyer', 'Bin');
    if (c) {
      const p = pic(c.sp, 'disc', { sh: c.sh });
      p.style.cssText += ';width:2.7rem;height:2.7rem';
      D.yaz(p, 'Bin');
    }
  }
  D2.goster(adaylar(F).length > 1);
};
eklenti({
  kur(F) {
    const W = F.W,
      t = tasi;
    tasi = null;
    B = null;
    F.binek = null;
    W.atlaCol = [];
    for (const [x, z, ry] of ATLA[F.zone] || []) {
      const m = W.mesh(PR.fence(2, '#c99a62'), x, W.height(x, z), z);
      m.rotation.y = ry;
      (W.citler = W.citler || []).push({ x, z, ry, L: 2.2 });
      for (const u of [0.4, 1.1, 1.8]) {
        const k = W.collide(x + Math.cos(ry) * u, z - Math.sin(ry) * u, 0.3);
        k.r0 = 0.3;
        W.atlaCol.push(k);
      }
    }
    if (t && izin(F)) {
      const c = [...S.team, ...S.box].find(q => q.id === t);
      if (c && c.hp > 0) bin(F, c, true);
    }
  },
  sil(F) {
    tasi = B && !B.kal ? B.c.id : null;
    if (B) birak(F);
    if (sira) sirala(F);
  },
  hiz(v, F, dt) {
    if (!B) return v;
    if (B.d !== 'ust') return 0;
    const az = HIZ[B.tur] || 9.5,
      w = v > 4.8 ? az : v * 1.35;
    B.v = damp(B.v, w, w > B.v ? 2.6 : 5, dt);
    if (w === 0 && B.v < 0.3) B.v = 0;
    let d = (F.ry - B.ry) % (2 * PI);
    if (d > PI) d -= 2 * PI;
    if (d < -PI) d += 2 * PI;
    const m = (8.5 - 4.6 * sik(B.v / az, 0, 1)) * dt;
    B.ry += sik(d, -m, m);
    F.ry = B.ry;
    F.spd = B.v; // yaya hızının yumuşatması bineğin ivmesine karışmasın
    B.x0 = F.p.x;
    B.z0 = F.p.z;
    return B.v;
  },
  sezgi: k => (B ? k * 0.6 : k),
  bopt(o, F) {
    if (B) B.savas = 1;
    return o;
  },
  yolda: v => v || (!!B && B.d !== 'ust'),
  kare(F, dt) {
    if ((F.fr & 7) === 0) dugmeler(F);
    const f = F.follow;
    if (f?.buyu) {
      f.buyu = damp(f.buyu, 1, 7, dt);
      if (Math.abs(f.buyu - 1) < 0.01) f.buyu = 0;
      f.a.scale.setScalar(f.buyu || 1);
    }
    if (!B) {
      if (sira && !F.busy) sirala(F);
      return;
    }
    const W = F.W,
      a = B.a,
      H = F.hero,
      A = a.anim,
      p = F.p;
    if (!izin(F)) {
      birak(F);
      return;
    }
    if (F.busy && !B.savas && B.d === 'ust') in_(F);
    if (!B) return;
    if (!F.busy) B.savas = 0;
    F.folYer = { gizle: 1 };
    B.t += dt;
    const az = HIZ[B.tur] || 9.5;
    if (B.d === 'ust') {
      // takıldıysa yavaşla
      const re = hyp(p.x - B.x0, p.z - B.z0);
      if (B.v > 2 && re < B.v * dt * 0.35) B.v *= 0.86;
      B.yol += re;
      if (B.yol > 50) {
        S.n.binek = (S.n.binek || 0) + 50;
        B.yol -= 50;
      }
      // atlama
      if (B.h <= 0 && B.v > 3.2 && B.tur === 'kara') {
        const e = engel(F, B.v);
        if (e && e !== B.son) {
          B.son = e;
          B.vz = 4.7;
          B.h = 0.001;
          S.n.atla = (S.n.atla || 0) + 1;
          ses('binis', 'sicra', { r: 1.1 });
          olay('atla', {});
        } else if (!e) B.son = null;
      }
      if (B.h > 0) {
        B.vz -= 13.5 * dt;
        B.h += B.vz * dt;
        if (B.h <= 0) {
          B.h = 0;
          toz(F, p.x, p.y, p.z, 7, 1.2);
          ses('nal', 'adim', { r: 0.7, g: 0.9 });
        }
      }
      const gy = p.y + B.h + (B.tur === 'hava' ? B.hy + Math.sin(G.t * 2.4) * 0.06 : 0);
      a.position.set(p.x, B.h > 0 ? gy : damp(a.position.y, gy, 18, dt), p.z);
      if (Math.abs(a.position.y - gy) > 1.5) a.position.y = gy;
      const s = Math.sin(F.ry) * 0.6,
        c = Math.cos(F.ry) * 0.6,
        e = B.tur === 'hava' ? -B.v * 0.012 : B.h > 0 ? -B.vz * 0.06 : -Math.atan2(W.height(p.x + s, p.z + c) - W.height(p.x - s, p.z - c), 1.2) * 0.75;
      B.egim = damp(B.egim, sik(e, -0.5, 0.5), B.h > 0 ? 14 : 7, dt);
      a.rotation.y = F.ry;
      a.rotation.x = B.egim;
      A.speed = B.h > 0 ? 0.35 : B.v / 6.8;
      // nal sesi ve toz
      const ad = Math.floor(A.phase / (B.v > 7 ? 2.1 : PI));
      if (ad !== B.adN && B.v > 0.5 && B.h <= 0) {
        B.adN = ad;
        if (B.tur === 'kara') ses('nal', W.Z.snow ? 'adim_kar' : 'adim', { r: 0.72 + Math.random() * 0.14, g: B.v > 6 ? 0.9 : 0.6 });
        if (B.v > 5 && B.tur === 'kara') toz(F, p.x - s * 0.8, p.y, p.z - c * 0.8, 2);
        else if (B.tur === 'hava' && B.v > 4)
          F.fx.emit({ kind: 'glow', n: 2, p: V(p.x - s, a.position.y + 0.1, p.z - c), r: 0.4, v: [0, 0.2, 0], c: ['#d8f0ff', '#fff2b8'], s: 0.22, life: 0.7 });
      }
    } else A.speed = 0;
    a.update(dt);
    // binicinin yeri: eyerin üstü
    B.ey.updateWorldMatrix(true, false);
    _v.setFromMatrixPosition(B.ey.matrixWorld);
    _v.y += 0.04;
    H.anim.k = 0;
    if (B.d === 'cik') {
      const k = Math.min(1, B.t / 0.5),
        e = k * k * (3 - 2 * k);
      H.position.lerpVectors(B.p0, _v, e);
      H.position.y += Math.sin(k * PI) * 0.75;
      F.ry = B.ry = dampA(F.ry, a.rotation.y, 9, dt);
      if (k > 0.45) duruver(H, 0, 0);
      if (k >= 1) {
        B.d = 'ust';
        B.v = 0;
        B.ry = a.rotation.y;
        F.ry = B.ry;
        toz(F, p.x, p.y, p.z, 4);
        if (!fl('binek0')) {
          set('binek0');
          toast('Çubuğu sonuna kadar it, dörtnala koşsun. Çitlerin üstünden kendiliğinden atlar!', icon('binek'), null);
        }
      }
    } else if (B.d === 'in') {
      const k = Math.min(1, B.t / 0.42),
        e = k * k * (3 - 2 * k);
      H.position.lerpVectors(B.p0, p, e);
      H.position.y += Math.sin(k * PI) * 0.6;
      if (k > 0.35) H.anim.pose = null;
      H.rotation.x = 0;
      if (k >= 1) birak(F);
    } else {
      H.position.copy(_v);
      duruver(H, sik(B.v / az, 0, 1), A.phase);
      H.rotation.order = 'YXZ';
      H.rotation.y = F.ry;
      const rt = a.B.root;
      H.rotation.x = B.egim * 0.7 + (rt ? rt.rotation.x * 0.5 : 0);
      H.rotation.z = rt ? rt.rotation.z * 0.8 : 0;
    }
    // kamera dörtnala geriler
    if (B) {
      const k = sik((B.v - 4) / 5, 0, 1);
      F.cam.d = damp(F.cam.d, 8.3 + k * 1.9, 2.4, dt);
      F.cam.h = damp(F.cam.h || 0, 0.55, 3, dt);
      if (!F.camFix) fovAyar(damp(G.cam.fov, 44 + k * 6, 2.6, dt));
    }
  },
  olay(ad, v, F) {
    if (!B) return;
    if (ad === 'savas') {
      if (v.res === 'lose' || !v.wild || B.c.hp <= 0) {
        birak(F);
        fovAyar(44);
      }
    }
  },
});
const duruver = (H, v, f) => {
  const A = H.anim;
  A.pose = 'bin';
  A.binV = v;
  A.binF = f;
};
const fovAyar = f => {
  if (Math.abs(G.cam.fov - f) < 0.02) return;
  G.cam.fov = f;
  G.cam.updateProjectionMatrix();
};
eklenti({
  kare(F, dt) {
    if (!B && !F.camFix && !F.kayik && G.cam.fov !== 44 && !F.busy) fovAyar(Math.abs(G.cam.fov - 44) < 0.1 ? 44 : damp(G.cam.fov, 44, 4, dt));
  },
});
// ================= eyer görevi: Saraç Bekir (Gelincik Ovası) =================
/** atlama çitleri: [x, z, yön] */
const ATLA = {
  ova: [
    [27.5, -4.6, 1.75],
    [36.6, -13, 0.25],
    [16, 26, 0.9],
    [-22, 42, 0.2],
    [44, 22, -0.6],
    [-40, -30, 0.5],
  ],
};
export const atlaEkle = (z, ...L) => (ATLA[z] = ATLA[z] || []).push(...L);
P.sarac = { n: 'Saraç Bekir', m: 'usta', pt: 0.9 };
const SY = { x: 15.6, z: -7.2 },
  PARCA = [
    ['ey0', 21, 16, 'Deri kolan', 'Sepetin dibinde kalmış.'],
    ['ey1', -9, -16, 'Gümüş üzengi', 'Irmak kıyısında güneşe göz kırpıyor.'],
    ['ey2', 42, -28, 'Kırmızı püskül', 'Rüzgâr onu değirmenin ardına uçurmuş.'],
  ];
const kac = () => PARCA.filter(q => fl(q[0])).length;
const TUR = [
  [22.5, 1.5],
  [31, -3.2],
  [38.2, -14],
  [36, -22],
  [38.2, -8],
  [27, -2.4],
  [14, 0.5],
];
export const biniciTuru = (F, bitti) =>
  parkurKur(F, {
    no: TUR,
    r: 2.3,
    renk: '#ffb84a',
    s: 'İlk Biniş',
    kosul: () => !!F.binek,
    t: (i, n) => (F.binek ? `Halkalardan at sırtında geç (${i}/${n}).` : 'Bin düğmesine dokun, sonra halkalardan geç.'),
    bitti,
  });
STORY.ova.npc.push({
  who: 'sarac',
  x: SY.x,
  z: SY.z,
  ry: 0.5,
  if: () => fl('f_ova'),
  mark: () => (fl('g_eyer') ? null : !fl('g_eyer_a') ? 'unlem' : kac() === 3 || fl('eyer') ? 'gorev' : null),
  talk: async A => {
    const s = P.sarac,
      F = A.F;
    if (fl('g_eyer')) {
      const L = adaylar();
      await A.say(s, L.length ? `Nasıl, ${SPECIES[L[0].sp].n} alıştı mı eyere? Kolanı çok sıkma, iki parmak girsin arasına.` : 'Sırtı geniş bir dost bulunca uğra, eyerini ona göre ayarlarız.');
      const n = (SBL().renkler || [0]).length;
      if (n > 1 && (await A.ask(['Kilimi değiştirelim', 'Hoşça kal'])) === 0) await kilimSec(A);
      return;
    }
    if (!fl('g_eyer_a')) {
      await A.say(s, 'Ovanın feneri yandı ya, elim yine iğneye gitti. Ben Saraç Bekir. Kırk yıldır eyer dikerim.');
      await A.say(s, 'Ama sis basınca bir hırıltılı rüzgâr esti, tezgâhımı üç yana dağıttı: kolan bir yana, üzengi bir yana, püskül bir yana.');
      await A.say(s, 'Onları toplayıp getirirsen sana yüreğimle bir eyer dikerim. Uzun yollar yürümekle bitmez evlat, bazen bir dostun sırtı gerekir.');
      A.set('g_eyer_a');
      A.quest('Eyer Takımı');
      return;
    }
    if (kac() < 3) {
      const q = PARCA.find(q => !fl(q[0]));
      await A.say(s, `Eksik olan: ${PARCA.filter(q => !fl(q[0])).map(q => q[3].toLocaleLowerCase('tr')).join(', ')}. ${q[4]}`);
      return;
    }
    if (!fl('eyer')) {
      await A.say(s, 'Kolan, üzengi, püskül! Hepsi tamam. Şöyle bir otur, iki dikiş atayım...');
      F.hero.anim.play('nod');
      for (let i = 0; i < 3; i++) {
        A.sfx('zanaat');
        ses('makas', 'tik');
        await A.wait(0.4);
      }
      await A.say(s, 'Al bakalım. Altına da anamın kiliminden bir parça koydum. Yarenin sırtını acıtmaz, seni de düşürmez.');
      A.set('eyer');
      SBL().renkler = SBL().renkler || [0];
      ses('hazine', 'hazine');
      toast('Yaren eyeri senin oldu!', icon('eyer'), 'gorev');
      if (!has('taycik') && !has('yilkihan')) {
        await A.say(s, 'Bir de şu Taycık var. Sürüden ayrı düşmüş, kapımda büyüdü. Bacakları koşmak istiyor, benimki istemiyor. Sana emanet olsun mu?');
        A.hediyeYaren('taycik', sik(Math.round(avgLv() - 3), 8, 30));
        await A.wait(0.8);
        await A.say(s, 'Takımında yer yoksa bile ıslığını duyar, bahçeden koşup gelir.');
      }
    }
    await A.say(s, 'Hadi bir tur at. Ekranın sağındaki eyer düğmesi: bir dokunuşta biner, bir dokunuşta inersin. Halkaları izle, çitlerden çekinme!');
    biniciTuru(F, () => turBitti(F));
  },
});
const turBitti = F =>
  F.run(async () => {
    const A = F.A;
    F.hero.anim.play('happy');
    ses('bitis', 'gorev');
    set('g_eyer');
    olay('gorev', { id: 'g_eyer' });
    await A.wait(0.5);
    await A.say(null, `Rüzgâr kulağında, yeleler avucunda... ${F.name || ''}Artık uzun yollar daha kısa.`);
    A.money(150);
    A.give('yag', 3);
    A.save();
  });
async function kilimSec(A) {
  const { EYER } = await import('../world/parca.js'),
    L = SBL().renkler || [0],
    i = await A.ask([...L.map(k => EYER[k].n), 'Kalsın']);
  if (i < L.length) {
    SBL().renk = L[i];
    ses('kumas', 'kumas');
    await A.say(P.sarac, `${EYER[L[i]].n}. Güle güle kullan, yakıştı doğrusu.`);
  }
}
/** ilan rütbesinin ödülü: yeni eyer kilimi */
export const kilimVer = k => {
  const q = SBL();
  q.renkler = q.renkler || [0];
  if (!q.renkler.includes(k)) q.renkler.push(k);
  q.renk = k;
};
STORY.ova.obj = STORY.ova.obj || [];
for (const [id, x, z, n, d] of PARCA)
  STORY.ova.obj.push({
    id,
    x,
    z,
    r: 1.7,
    t: 'Al',
    ic: 'eyer',
    if: () => fl('g_eyer_a') && !fl(id),
    do: async A => {
      A.F.hero.anim.play('lift');
      ses('topla', 'esya');
      A.set(id);
      toast(`${n} bulundu! (${kac()}/3)`, icon('eyer'), null);
      await A.wait(0.5);
      if (kac() === 3) await A.say(null, 'Eyerin üç parçası da tamam. Saraç Bekir köprünün doğusunda bekliyor.');
      else await A.say(null, `${n}. ${d}`);
    },
  });
gorevEkle({
  id: 'g_eyer',
  grup: 'usta',
  n: 'Eyer Takımı',
  t: () =>
    !fl('g_eyer_a')
      ? "Gelincik Ovası'nda köprünün doğusunda bir saraç, dağılmış tezgâhının başında dertleniyor."
      : kac() < 3
        ? `Rüzgârın dağıttığı eyer parçalarını bul (${kac()}/3).`
        : !fl('eyer')
          ? "Parçaları Saraç Bekir'e götür."
          : 'Saraç Bekir ile konuş, ilk biniş turunu tamamla.',
  hedef: () => {
    if (!fl('g_eyer_a') || kac() === 3) return { z: 'ova', x: SY.x, y: SY.z };
    const q = PARCA.find(q => !fl(q[0]));
    return { z: 'ova', x: q[1], y: q[2] };
  },
  ileri: () => (fl('g_eyer_a') && !fl('eyer') ? [kac(), 3] : null),
  acik: () => fl('f_ova'),
  odul: 'Yaren eyeri: büyük yarenlerin sırtında yolculuk',
});
