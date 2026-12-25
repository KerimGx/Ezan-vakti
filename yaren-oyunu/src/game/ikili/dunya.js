// Dünyada birlikte küçük şeyler: arkadaşın bineği ve kayığı, yer işareti, "peşinden git", arkadaşın görev hedefi
import * as THREE from 'three';
import { G, damp, dampA } from '../../core.js';
import { S } from '../state.js';
import { F } from '../field.js';
import { Actor } from '../../gfx/models.js';
import { BINEK } from '../../data/binek.js';
import { ZONES, outer } from '../../world/zones.js';
import { KALCA, eyerTak } from '../eyer.js';
import { kayigaBin, kayikKur, kurekler } from '../kayik.js';
import { adaylar, bin, in_ } from '../binek.js';
import { IN, toast } from '../../ui/hud.js';
import { icon } from '../../ui/dom.js';
import { sfx } from '../../audio.js';
import { okIsaret, isikli } from './arac.js';
import { hyp, sayi } from './cekirdek.js';
const _v = new THREE.Vector3();
const kalk = q => {
  const b = q.bk;
  if (!b) return;
  q.bk = null;
  q.W.scene.remove(b.a || b.g);
  b.a?.dispose();
  const A = q.a;
  A.anim.binek = null;
  A.anim.k = 1;
  A.anim.evre = null;
  A.rotation.order = 'XYZ';
  A.rotation.x = A.rotation.z = 0;
};
/** arkadaşın altındaki binek ya da kayık */
function binekKare(q, dt) {
  const E = this.E,
    W = q.W,
    bn = !this.et && E.bn && BINEK[E.bn[0]] ? E.bn : null,
    ky = !this.et && !bn && E.ky && W.Z.water ? E.ky : null,
    su = ky && ky[1] && BINEK[ky[1]] ? ky[1] : null,
    key = bn ? 'b' + bn.join() : ky ? 'k' + (su || '') : null;
  if (q.bkk !== key) {
    q.bkk = key;
    kalk(q);
    if (bn || su) {
      const sp = bn ? bn[0] : su,
        a = new Actor(sp);
      if (bn?.[1]) a.u.uHue.value = 1.35;
      a.scale.setScalar(BINEK[sp].s);
      a.rotation.order = 'YXZ';
      W.scene.add(a);
      q.bk = { a, ey: eyerTak(a, sp, 0, W), tur: BINEK[sp].tur, y: null };
    } else if (ky) q.bk = kayikKur({ W }, q.p.x, q.p.z, q.a.rotation.y, '#d9654a');
  }
  const b = q.bk;
  if (!b) return;
  const A = q.a,
    H = A.anim,
    ry = A.rotation.y;
  H.k = 0;
  if (b.a) {
    const y = bn ? (b.tur === 'hava' ? q.p.y + 0.45 + Math.sin(G.t * 2.4) * 0.06 : q.p.y) : W.Z.water.y - 0.12;
    b.a.position.set(q.p.x, (b.y = b.y == null ? y : damp(b.y, y, 12, dt)), q.p.z);
    b.a.rotation.y = ry;
    b.a.anim.speed = q.v / 6.8;
    b.a.visible = A.visible;
    if (A.visible) b.a.update(dt);
    b.ey.updateWorldMatrix(true, false);
    _v.setFromMatrixPosition(b.ey.matrixWorld);
    A.position.set(_v.x, _v.y - KALCA, _v.z);
    H.pose = 'bin';
    H.binek = b.a.anim;
  } else {
    const y = W.Z.water.y + Math.sin(G.t * 1.25 + q.p.x * 0.31) * 0.035;
    b.gv = damp(b.gv || 0, q.v > 0.3 ? 1 : 0, 6, dt);
    b.evre = b.gv > 0.02 ? ((b.evre || 0) + dt * (0.55 + q.v * 0.08)) % 1 : 0;
    b.g.position.set(q.p.x, y - 0.02, q.p.z);
    b.g.rotation.y = ry;
    kurekler(b, b.evre, b.gv);
    b.g.visible = A.visible;
    A.position.set(q.p.x + Math.sin(ry) * 0.02, y - 0.06, q.p.z + Math.cos(ry) * 0.02);
    H.pose = 'kurek';
    H.evre = b.evre;
  }
}
/** görev hedefim: arkadaşım da görebilsin diye */
function hedefim() {
  const o = F.adim;
  if (!o?.z || !ZONES[o.z] || this.et) return 0;
  return { z: o.z, x: o.x == null ? null : Math.round(o.x), y: o.y == null ? null : Math.round(o.y), t: String(o.t || o.s || '').slice(0, 90) };
}
// ---------- işaret ----------
let IS = null;
const isKaldir = () => {
  IS?.g?.parent?.remove(IS.g);
  if (IS) IS.g = null;
};
function isYap() {
  const g = new THREE.Group(),
    s = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 9, 16, 1, true), isikli('#8ff0e0', 0.32));
  s.position.y = 4.5;
  const o = okIsaret('#8ff0e0');
  o.position.y = 1.5;
  g.add(s, o);
  g.ok = o;
  return g;
}
/** durduğum yerin önüne ışık bırak: ikimiz de görürüz */
function isaretBirak() {
  if (!F.W || this.et || F.W.Z.indoor) return;
  const x = +(F.p.x + Math.sin(F.ry) * 1.6).toFixed(1),
    z = +(F.p.z + Math.cos(F.ry) * 1.6).toFixed(1);
  this.yolla({ t: 'isr', z: F.zone, x, y: z });
  isKoy(F.zone, x, z);
  sfx('isik');
  window.__menuClose?.();
  toast(`${this.ad} işaretini görüyor.`, icon('goz'), null);
}
function isKoy(z, x, y) {
  isKaldir();
  IS = { z, x, y, son: G.t + 60 };
}
// ---------- peşinden git ----------
const IZ = { on: 0, L: [], x: 0, y: 0 };
function izleGec(v) {
  IZ.on = v ?? !IZ.on;
  IZ.L.length = 0;
  if (!IZ.on) F.hud?.stop();
  window.__menuClose?.();
  toast(IZ.on ? `${this.ad} nereye, sen oraya. Bırakmak için yürümen yeter.` : 'Artık kendi yolundasın.', icon('ileri'), null);
}
function izleBirak() {
  if (!IZ.on) return;
  IZ.on = 0;
  IN.x = IN.y = 0;
}
function kareEk(dt) {
  /* işaret */ if (IS) {
    if (G.t > IS.son || !F.W) {
      isKaldir();
      IS = null;
    } else if (F.zone === IS.z && !this.et) {
      if (!IS.g || IS.g.parent !== F.W.scene) {
        IS.g = isYap();
        F.W.scene.add(IS.g);
        IS.g.position.set(IS.x, F.W.height(IS.x, IS.y), IS.y);
      }
      IS.g.ok.position.y = 1.6 + Math.sin(G.t * 4) * 0.25;
      IS.g.ok.rotation.y = G.t * 2;
    } else if (IS.g) isKaldir();
  }
  /* izleme: arkadaşın bastığı yerlerden yürü */ if (!IZ.on) return;
  const q = this.gor;
  if (this.et || F.busy) {
    IZ.L.length = 0;
    return;
  }
  if (!this.E || IN.on || Math.abs(IN.x - IZ.x) > 0.01 || Math.abs(IN.y - IZ.y) > 0.01) {
    IZ.on = 0;
    if (!this.E) IN.x = IN.y = 0;
    return;
  }
  IN.x = IN.y = IZ.x = IZ.y = 0;
  if (!q) return;
  const p = F.p,
    L = IZ.L,
    s = L[L.length - 1];
  if (!s || hyp(s[0] - q.p.x, s[1] - q.p.z) > 0.6) L.push([q.p.x, q.p.z]);
  if (L.length > 160) L.shift();
  while (L.length > 1 && hyp(L[0][0] - p.x, L[0][1] - p.z) < 0.8) L.shift();
  /* iz üstünde en yakın noktadan sürdür */ const d = hyp(q.p.x - p.x, q.p.z - p.z);
  if (d < 2) {
    L.length = 0;
    return;
  }
  const h = L[0] || [q.p.x, q.p.z],
    a = Math.atan2(h[0] - p.x, h[1] - p.z),
    g = Math.min(1, 0.45 + (d - 2) * 0.25);
  F.cam.yaw = dampA(F.cam.yaw, a + Math.PI, 1.4, dt);
  IN.x = IZ.x = Math.sin(a - F.cam.yaw) * g;
  IN.y = IZ.y = Math.cos(a - F.cam.yaw) * g;
}
/** arkadaşın hedefini kendine geçici hedef yap */
function yardimEt() {
  const h = this.E?.hd;
  if (!h) return;
  F.hedefKoy({ z: h.z, ...(h.x == null ? {} : { x: h.x, y: h.y }), t: `${this.E.ad} için: ${h.t}`, s: 'Yardım' });
  window.__menuClose?.();
  toast('Pusula arkadaşının hedefini gösteriyor.', icon('pusula'), null);
}
export function dunyaKur(A) {
  Object.assign(A, { binekKare, hedefim, isaretBirak, izleGec, izleBirak, kareEk, yardimEt, binekKalk: kalk, izliyor: () => !!IZ.on });
  A.dinle.isr = m => {
    const z = typeof m.z === 'string' && Object.prototype.hasOwnProperty.call(ZONES, m.z) ? m.z : null;
    if (!z || G.t < (A.isrT || 0)) return;
    A.isrT = G.t + 1;
    isKoy(z, sayi(m.x, -200, 200, 0), sayi(m.y, -200, 200, 0));
    sfx('unlem');
    toast(z === F.zone ? `${A.E?.ad}: Buraya bak!` : `${A.E?.ad}, ${ZONES[outer(z)]?.name || 'uzakta'} bir yer işaretledi.`, icon('goz'), null);
  };
}
export const birlikteKisa = A => {
  if (!A.E || A.et) return [];
  const h = A.E.hd;
  return [
    !F.W?.Z.indoor && ['Buraya bak', 'goz', () => A.isaretBirak()],
    A.yakin?.() && ['Peşinden git', 'ileri', () => A.izleGec(1)],
    h && S.fl['v_' + outer(h.z)] && ['Hedefine yardım et', 'pusula', () => A.yardimEt()],
  ].filter(Boolean);
};
globalThis.__ik = Object.assign(globalThis.__ik || {}, { BINEK, bin, in_, adaylar, kayigaBin });
