// Uğraş dosyalarının ortak küçük araçları
import * as THREE from 'three';
import { G, toScreen } from '../core.js';
import { rng } from '../world/kit.js';
import { sfx, sesVar } from '../audio.js';
import { S } from './state.js';
import { h, icon, root } from '../ui/dom.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z),
  hyp = Math.hypot,
  sik = (x, a, b) => Math.max(a, Math.min(b, x));
/** ses paketi yeni efekti içermiyorsa benzeri çalınır */
export const ses = (ad, yedek, o) => sfx(sesVar(ad) ? ad : yedek, o);
export const gunN = () => S.gun || 1;
/** metinden tohumlu rastgelelik: aynı gün aynı yerde aynı sonuç */
export const tohum = s => {
  let a = 2166136261;
  for (let i = 0; i < s.length; i++) a = Math.imul(a ^ s.charCodeAt(i), 16777619);
  const r = rng((a >>> 0) % 999983);
  r();
  return r;
};
export const sec1 = (L, r = Math.random) => L[Math.min(L.length - 1, (r() * L.length) | 0)];
/** tohumla karıştırılmış kopya */
export const karis = (L, r) => {
  const a = L.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = (r() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
/** verilen noktanın en yakın boş, yürünür komşusu */
export const bosYer = (W, x, z, m = 0.6, R = 9) => {
  const ok = (a, b) => W.walkable(a, b, W.height(a, b)) && W.free(a, b, m) && W.T.slope(a, b) < 0.55;
  if (ok(x, z)) return [x, z];
  for (let r = 0.7; r < R; r += 0.7)
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283 + r,
        q = x + Math.sin(a) * r,
        w = z + Math.cos(a) * r;
      if (ok(q, w)) return [q, w];
    }
  return null;
};
/** dünyadaki bir noktanın üstünde duran küçük yazı (görev nesneleri): kare() ile izler, sil() ile kalkar */
export const etiket = (ic, ad, renk) => {
  const el = h('div', 'mark mekn', icon(ic), ad ? h('span', '', ad) : null);
  if (renk) el.style.setProperty('--m', renk);
  root().append(el);
  const v = V(0, 0, 0);
  return {
    el,
    kare(x, y, z, gor = true) {
      const s = gor && toScreen(v.set(x, y + Math.sin(G.t * 3) * 0.05, z));
      el.style.display = s && s.v ? '' : 'none';
      if (s) {
        el.style.left = s.x + 'px';
        el.style.top = s.y + 'px';
      }
    },
    sil: () => el.remove(),
  };
};
