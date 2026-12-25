// Sırayla geçilen ışık halkaları: ilk biniş, ulak koşusu, şamandıralar
import * as THREE from 'three';
import { G } from '../core.js';
import { gosterge } from '../ui/hudek.js';
import { eklenti } from './eklenti.js';
import { ses, V, hyp } from './mek.js';
let P = null,
  geo = null;
const mat = (c, a) =>
  new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
/**
 * o: { no: [[x,z],...], r (geçme yarıçapı), sure (sn; yoksa süresiz), renk, ic, y(x,z) (yükseklik; yoksa arazi), t(i,n) görev yazısı, s görev başlığı,
 *      gec(i) (geçilince), bitti(kalan), doldu() (süre bitti), kosul() (yanlışsa halka sayılmaz) }
 */
export function parkurKur(F, o) {
  parkurSil(F);
  geo = geo || new THREE.TorusGeometry(1.45, 0.085, 6, 34);
  const g = new THREE.Group(),
    L = o.no.map(([x, z], i) => {
      const m = new THREE.Mesh(geo, mat(o.renk || '#ffd76f', 0.3)),
        q = o.no[i + 1] || o.no[i - 1] || [F.p.x, F.p.z];
      m.userData.keep = 1;
      m.position.set(x, (o.y ? o.y(x, z) : F.W.height(x, z)) + 1.15, z);
      m.rotation.y = Math.atan2(q[0] - x, q[1] - z);
      g.add(m);
      return m;
    });
  F.W.scene.add(g);
  P = { o, g, L, i: 0, kalan: o.sure || 0, F, W: F.W };
  yaz(F);
  return P;
}
const yaz = F => {
  const { o, i } = P,
    [x, z] = o.no[i];
  F.hedefKoy({ z: F.zone, x, y: z, t: o.t ? o.t(i, o.no.length) : `Işık halkalarından geç (${i}/${o.no.length}).`, s: o.s || 'Koşu' });
};
export function parkurSil(F) {
  if (!P) return;
  P.W.scene.remove(P.g);
  for (const m of P.L) m.material.dispose();
  P = null;
  gosterge('parkur');
  if (F?.hedef) {
    F.hedef = null;
    if (F.W) F.refresh();
  }
}
export const parkurVar = () => P;
eklenti({
  sil: parkurSil,
  kare(F, dt) {
    if (!P) return;
    const o = P.o;
    P.L.forEach((m, k) => {
      const s = k === P.i;
      m.visible = k >= P.i;
      m.material.opacity = s ? 0.75 + Math.sin(G.t * 6) * 0.2 : k === P.i + 1 ? 0.32 : 0.14;
      m.scale.setScalar(s ? 1 + Math.sin(G.t * 6) * 0.05 : 1);
      if (s) m.rotation.z += dt;
    });
    if (F.busy) return;
    if (o.sure) {
      P.kalan -= dt;
      const k = Math.max(0, Math.ceil(P.kalan));
      gosterge('parkur', 'saat', `${(k / 60) | 0}:${String(k % 60).padStart(2, '0')}`, P.kalan < 8);
      if (P.kalan <= 0) {
        parkurSil(F);
        ses('ani_ac', 'dus');
        o.doldu?.();
        return;
      }
    } else gosterge('parkur', o.ic || 'halka', `${P.i}/${o.no.length}`);
    const [x, z] = o.no[P.i];
    if (hyp(x - F.p.x, z - F.p.z) < (o.r || 1.9) && (!o.kosul || o.kosul())) {
      const c = P.L[P.i].position;
      F.fx.emit({ kind: 'star', n: 16, p: V(c.x, c.y, c.z), r: 1, sp: [1, 2.6], c: [o.renk || '#ffd76f', '#ffffff'], s: [0.2, 0.42], life: 0.7 });
      ses('ani_ac', 'boncuk');
      o.gec?.(P.i);
      if (!P) return;
      P.i++;
      if (P.i >= o.no.length) {
        const k = P.kalan;
        parkurSil(F);
        o.bitti?.(k);
      } else yaz(F);
    }
  },
});
