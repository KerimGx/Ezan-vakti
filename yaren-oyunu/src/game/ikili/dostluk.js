// Dostluk: birlikte yapılan her şey puan verir; düzeyler ikinize küçük güzellikler açar.
import * as THREE from 'three';
import { G } from '../../core.js';
import { U } from '../../gfx/materials.js';
import { glowSprite } from '../../gfx/fx.js';
import { S, give, save } from '../state.js';
import { icon, itIcon } from '../../ui/dom.js';
import { toast } from '../../ui/hud.js';
import { ITEMS } from '../../data/items.js';
import { sfx } from '../../audio.js';
import { gorevIleri } from './hedef.js';
/** p: gereken puan · n: ad · o: açılan güzellik · v: küçük armağan */
export const DUZEY = [
  { p: 0, n: 'Tanış', o: 'Yolun başı' },
  { p: 60, n: 'Komşu', o: 'Dört yeni söz', v: ['cay', 2] },
  { p: 160, n: 'Arkadaş', o: 'Eş fener renkleri', v: ['yag', 5] },
  { p: 320, n: 'Yoldaş', o: 'Birlikte duruşlar: Çak ve El ele', v: ['borek', 3] },
  { p: 550, n: 'Sofradaş', o: 'Günde bir hediye daha', v: ['baklava', 3] },
  { p: 850, n: 'Sırdaş', o: 'İkili unvanlar', v: ['altin_yag', 3] },
  { p: 1250, n: 'Omuzdaş', o: 'Ottomonuna dostluk renkleri', v: ['ceviz', 2] },
  { p: 1750, n: 'Candaş', o: 'Yan yana yürürken yıldızlı izler', v: ['mesir', 2] },
  { p: 2400, n: 'Can Dostu', o: 'Gökkuşağı fener ve yeni unvanlar', v: ['gok_yag', 2] },
  { p: 3200, n: 'Gönüldaş', o: 'Altın ad ve “Gönüldaş” unvanı', v: ['gok_yag', 5] },
];
const GUNLUK = 200;
export const duzey = (p = S.on?.dost || 0) => {
  let i = 0;
  while (i < 9 && p >= DUZEY[i + 1].p) i++;
  const a = DUZEY[i].p,
    b = DUZEY[i + 1]?.p;
  return { i, p, n: DUZEY[i].n, k: b ? (p - a) / (b - a) : 1, kalan: b ? b - p : 0 };
};
export const acik = i => duzey().i >= i;
/** eş fener renkleri: 0 kapalı */
export const FENER = [
  { n: 'Kendi ışığı', c: null },
  { n: 'Gök mavisi', c: '#6fc8ff' },
  { n: 'Gül pembesi', c: '#ff8fb8' },
  { n: 'Çimen yeşili', c: '#8fe08a' },
  { n: 'Menekşe', c: '#b99aff' },
  { n: 'Gökkuşağı', c: 'gok', d: 8 },
];
export const UNVAN = [
  { n: '' },
  { n: 'Fener Kardeşi' },
  { n: 'Yol Arkadaşı' },
  { n: 'Sofra Dostu' },
  { n: 'Sis Avcısı' },
  { n: 'Söz Ustası', d: 8 },
  { n: 'Yıldız İkizi', d: 8 },
  { n: 'Gönüldaş', d: 9 },
];
/** yaren kılığı: tüy rengi kayması */
export const KILIK = [
  { n: 'Kendi rengi', h: 0 },
  { n: 'Gün batımı', h: 0.5 },
  { n: 'Yosun', h: 2.1 },
  { n: 'Deniz', h: 3.4 },
  { n: 'Erguvan', h: 4.9 },
];
const bugun = () => new Date().toDateString();
export function gunDefteri() {
  const o = (S.on = S.on || {});
  if (o.dg?.g !== bugun()) o.dg = { g: bugun(), n: 0, il: {} };
  return o.dg;
}
/** dostluk puanı ver; ne: etkinlik kimliği (günün ilki iki kat) */
export function dostVer(n, ne = '') {
  const o = (S.on = S.on || {}),
    d = gunDefteri(),
    once = duzey(o.dost || 0).i;
  if (ne && !d.il[ne]) {
    d.il[ne] = 1;
    n *= 2;
  }
  if (d.n >= GUNLUK) n = Math.ceil(n / 5);
  n = Math.max(1, Math.round(n));
  d.n += n;
  o.dost = (o.dost || 0) + n;
  const y = duzey(o.dost);
  for (let i = once + 1; i <= y.i; i++) {
    const q = DUZEY[i];
    give(...q.v);
    setTimeout(
      () => {
        sfx('gorev');
        toast(`Dostluğunuz büyüdü: ${q.n}! ${q.o} açıldı.`, icon('dost'), null);
        toast(`${ITEMS[q.v[0]].n} ×${q.v[1]} aldın!`, itIcon(ITEMS[q.v[0]]), null);
      },
      900 + (i - once) * 700,
    );
  }
  gorevIleri();
  save();
  G.ark?.kim();
  return n;
}
/** ağdan gelen ya da kayıttaki süs seçimi geçerli mi */
export const susTemiz = (L, i, d = 9) => (Number.isInteger(i) && L[i] && (L[i].d || 0) <= d ? i : 0);
// ---------- görünüş ----------
const rk = new THREE.Color(),
  ANA = new THREE.Color('#ffc873');
const renk = (i, t) => {
  const f = FENER[i];
  return f?.c === 'gok' ? rk.setHSL((t * 0.08) % 1, 0.85, 0.68) : f?.c ? rk.set(f.c) : null;
};
/** fener ışığına renk: q = {a: Actor, isi: sprite}; ft: seçilen renk */
export function fenerRenk(q, ft, t) {
  const b = q.a?.anim.hold === 'lamp' ? q.a.B?.lamp : null,
    c = b && renk(ft, t);
  if (!c) {
    if (q.isi) q.isi.visible = false;
    return;
  }
  if (!q.isi || q.isiA !== q.a) {
    q.isi?.removeFromParent();
    q.isi = glowSprite('#ffffff', 1.5);
    q.isiA = q.a;
    b.add(q.isi);
    q.isi.position.set(0, -0.16, 0);
  }
  q.isi.visible = true;
  q.isi.material.color.copy(c);
  q.isi.material.opacity = 0.85 + Math.sin(t * 5) * 0.08;
}
const ben = { a: null };
let boyali = 0;
/** her kare: kendi fenerinin rengi, yaren kılığı, yan yana yıldızlı iz */
export function susKare(F, A, dt) {
  const o = S.on || {},
    ft = o.ft || 0;
  if (ben.a !== F.hero) {
    ben.a = F.hero;
    ben.isi = null;
  }
  if (ft) {
    fenerRenk(ben, ft, G.t);
    const c = renk(ft, G.t);
    if (c) {
      U.uLampCol.value.lerpColors(ANA, c, 0.6);
      boyali = 1;
    }
  } else if (boyali) {
    boyali = 0;
    U.uLampCol.value.copy(ANA);
    if (ben.isi) ben.isi.visible = false;
  }
  const f = F.follow;
  if (f && f.yk !== (o.yk || 0)) {
    f.yk = o.yk || 0;
    f.a.u.uHue.value = f.yk ? KILIK[f.yk]?.h || 0 : f.c.sh ? 1.35 : 0;
  }
  if (A.bagli && A.gor && F.spd > 1.6 && A.gor.v > 1.2 && duzey().i >= 7 && Math.random() < dt * 9) {
    const g = A.gor.p,
      p = F.p;
    if (Math.hypot(g.x - p.x, g.z - p.z) < 3.4)
      for (const q of [g, p])
        F.fx.emit({ kind: 'star', p: { x: q.x, y: q.y + 0.12, z: q.z }, r: 0.25, v: [0, 0.5, 0], c: ['#ffe9a0', '#8ff0e0', '#ffc4dc'], s: [0.14, 0.3], life: 0.9 });
  }
}
