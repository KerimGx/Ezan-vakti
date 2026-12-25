// Gün ve gece: saatle birlikte güneş, gökyüzü, sis ve ışıklar yumuşakça değişir. GUN.h saat (0–24)
import * as THREE from 'three';
import { U } from '../gfx/materials.js';
import { ss } from './kit.js';
import { Q } from './world.js';
export const GUN = { h: 10, g: 0, a: 0 };
const c1 = new THREE.Color(),
  ax = new THREE.Vector3(0, 1, 0);
/** gecelik (0 gündüz, 1 gece) ve şafak/gün batımı (0–1) */
export const geceK = h => (h < 12 ? 1 - ss(4.7, 6.7, h) : ss(19.1, 20.8, h));
export const alaca = h => {
  const b = (c, w) => {
    const k = Math.max(0, 1 - Math.abs(h - c) / w);
    return k * k * (3 - 2 * k);
  };
  return Math.max(b(6.3, 1.5), b(18.9, 1.7));
};
/** bölge saatten ne kadar etkilenir: mağara hiç, alacakaranlık diyarları yarı, diğerleri tam */
export const gunK = Z => (Z.dark ? 0 : Z.sky?.stars ? 0.45 : 1);
const mix = (t, base, d, a, n, g) => t.set(base).lerp(c1.set(d), a).lerp(c1.set(n), g);
export function gunUygula(W, h = GUN.h) {
  const Z = W.Z,
    l = Z.light,
    G = geceK(h),
    A = alaca(h);
  GUN.g = G;
  GUN.a = A;
  if (Z.indoor) {
    const g = G * 0.5,
      a = A * 0.4;
    mix(W.sun.color, l.c, '#ffb27a', a * 0.6, '#a8b0f0', g * 0.8);
    W.sun.intensity = l.i * (1 - 0.42 * g * 2 * 0.8);
    mix(W.hemi.color, l.sky, '#ffcfa8', a * 0.5, '#a8a4e8', g * 0.7);
    W.hemi.intensity = l.hi * (1 - 0.3 * g);
    U.uSunCol.value.copy(W.sun.color).multiplyScalar(Math.min(1, W.sun.intensity / 2.6));
    U.uGece.value = 0;
    return;
  }
  const k = gunK(Z),
    g = G * k,
    a = A * k,
    f = Z.fog,
    s = Z.sky;
  U.uGece.value = Z.dark ? 1 : Math.max(g, k < 1 ? 0.8 : 0, a * 0.45);
  mix(W.sun.color, l.c, '#ff9a5a', a * 0.62, '#8ea4ff', g * 0.92);
  W.sun.intensity = l.i * (1 - 0.12 * a) * (1 - 0.64 * g);
  mix(W.hemi.color, l.sky, '#f0a8b8', a * 0.5, '#6274d0', g * 0.85);
  mix(W.hemi.groundColor, l.gr, '#9a6a72', a * 0.4, '#37336a', g * 0.85);
  W.hemi.intensity = l.hi * (1 - 0.3 * g);
  if (Z.geceIsik && g > 0) {
    /* gece boyu ışıklandırılan şehir */ W.hemi.color.lerp(c1.set('#fff0d6'), 0.62 * g);
    W.hemi.groundColor.lerp(c1.set('#c9b596'), 0.6 * g);
    W.hemi.intensity *= 1 + Z.geceIsik * g;
    W.sun.color.lerp(c1.set('#fff2dc'), 0.4 * g);
  }
  U.uSunCol.value.copy(W.sun.color).multiplyScalar(Math.min(1, W.sun.intensity / 2.6) * (1 + 0.25 * g));
  U.uRim.value.copy(W.sun.color);
  U.uRimP.value = Z.dark ? 0.7 : 0.42 + 0.16 * g;
  mix(U.uFogA.value, f.a, '#d8a0a8', a * 0.55, '#27336a', g * 0.92);
  mix(U.uFogB.value, f.b, '#ffb07a', a * 0.8, '#3f4b8c', g * 0.92);
  // Ak Sis (hikâye): 0-1, sis beyazlaşır ve yaklaşır
  const ak = W.akSis || 0;
  if (ak || W.akVar) {
    W.akVar = ak > 0;
    const gn = 1 - 0.55 * g;
    U.uFogA.value.lerp(c1.setRGB(0.9 * gn, 0.91 * gn, 0.96 * gn), ak * 0.85);
    U.uFogB.value.lerp(c1.setRGB(0.98 * gn, 0.97 * gn, gn), ak * 0.85);
    U.uFogP.value.x = f.near * Q.far * (1 - 0.86 * ak);
    U.uFogP.value.y = f.far * Q.far * (1 - 0.5 * ak);
  }
  // güneş gün boyu döner, sabah akşam alçalır
  W.gunes = W.gunes || new THREE.Vector3(...l.sun).normalize();
  W.sunDir.copy(W.gunes).applyAxisAngle(ax, 0.55 * k * Math.sin(((h - 12) / 12) * Math.PI));
  W.sunDir.y *= 1 - 0.36 * a;
  W.sunDir.normalize();
  U.uSun.value.copy(W.sunDir);
  W.mount?.traverse(o => {
    if (o.material?.color) mix(o.material.color, '#ffffff', '#ffc4a4', a * 0.7, '#3b4788', g * 0.92);
  });
  const u = W.sky?.u;
  if (!u) return;
  mix(u.uTop.value, s.top, '#4a5aa8', a * 0.5, '#0d1238', g);
  mix(u.uMid.value, s.mid, '#f0a494', a * 0.75, '#202c66', g);
  mix(u.uLow.value, s.low, '#ffc27a', a * 0.9, '#475392', g);
  mix(u.uCloud.value, s.cc || '#ffffff', '#ffb9a0', a * 0.7, '#424d82', g);
  mix(u.uCloudS.value, s.cs || '#bccfe8', '#b07a9a', a * 0.7, '#252d5a', g);
  u.uSP.value.set(s.cloud ?? 0.5, Math.max(s.stars || 0, g * 0.95), s.aurora || 0, (s.sun ?? 1) * (1 - 0.5 * g));
}
