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
/** havanın payı (hava.js yazar): k kapalılık, s sis, g bulut gölgesi, x gökkuşağı */
export const GH = { k: 0, s: 0, g: 0, x: 0, kar: 0 };
const mix = (t, base, d, a, n, g) => t.set(base).lerp(c1.set(d), a).lerp(c1.set(n), g);
const can = (h, c, w) => {
  const d = Math.abs(((h - c + 36) % 24) - 12),
    k = Math.max(0, 1 - d / w);
  return k * k * (3 - 2 * k);
};
const GRI = new THREE.Color('#aeb8c6'),
  lum = c => c.r * 0.3 + c.g * 0.59 + c.b * 0.11,
  /** kapalı havada renk: kendi parlaklığında kurşuniye döner */
  gri = (c, k, p = 1) => {
    const l = lum(c) * p * 1.5;
    c.lerp(c1.copy(GRI).multiplyScalar(l), k);
  };
/** gölgenin renk tonu: gölgede kalan yer göğün rengini alır */
function golgeTonu(W, k) {
  const c = c1.copy(W.hemi.color),
    l = lum(c) || 1;
  U.uGolT.value.setRGB(1 + (c.r / l - 1) * k, 1 + (c.g / l - 1) * k, 1 + (c.b / l - 1) * k).multiplyScalar(0.94);
}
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
    U.uTemP.value.y = 0.28 + 0.5 * G;
    U.uBulG.value = 0;
    golgeTonu(W, 0.35);
    return;
  }
  const k = gunK(Z),
    g = G * k,
    a = A * k,
    K = GH.k * k,
    f = Z.fog,
    s = Z.sky;
  const gece = (U.uGece.value = Z.dark ? 1 : Math.max(g, k < 1 ? 0.8 : 0, a * 0.45, K * 0.22));
  U.uTemP.value.y = gece * (Z.geceIsik ? 0.6 : 1.05);
  // güneş ile ay ışığı yer değiştirirken ışık bir an kısılır: gölge yönü fark edilmeden döner
  const ay = h > 19.95 || h < 5.45,
    dal = 1 - 0.92 * k * Math.max(can(h, 19.95, 0.42), can(h, 5.45, 0.42));
  mix(W.sun.color, l.c, '#ff9248', a * 0.68, '#93abff', g * 0.92);
  W.sun.intensity = l.i * (1 - 0.1 * a) * (1 - 0.62 * g) * dal * (1 - 0.62 * K);
  mix(W.hemi.color, l.sky, '#ee9fb8', a * 0.5, '#6578d6', g * 0.85);
  mix(W.hemi.groundColor, l.gr, '#a06a6a', a * 0.4, '#37336a', g * 0.85);
  W.hemi.intensity = l.hi * (1 - 0.28 * g) * (1 + 0.1 * (1 - dal)) * (1 + 0.14 * K);
  if (Z.geceIsik && g > 0) {
    /* gece boyu ışıklandırılan şehir */ W.hemi.color.lerp(c1.set('#fff0d6'), 0.62 * g);
    W.hemi.groundColor.lerp(c1.set('#c9b596'), 0.6 * g);
    W.hemi.intensity *= 1 + Z.geceIsik * g;
    W.sun.color.lerp(c1.set('#fff2dc'), 0.4 * g);
  }
  if (K > 0) {
    gri(W.sun.color, K * 0.6, 1);
    gri(W.hemi.color, K * 0.45, 1);
  }
  U.uSunCol.value.copy(W.sun.color).multiplyScalar(Math.min(1, W.sun.intensity / 2.6) * (1 + 0.25 * g));
  U.uRim.value.copy(W.sun.color);
  U.uRimP.value = (Z.dark ? 0.7 : 0.44 + 0.16 * g + 0.14 * a) * (1 - 0.3 * K);
  golgeTonu(W, 0.5);
  mix(U.uFogA.value, f.a, '#dd9fa6', a * 0.6, '#25316a', g * 0.92);
  mix(U.uFogB.value, f.b, '#ffa765', a * 0.88, '#46529a', g * 0.92);
  gri(U.uFogA.value, K * 0.6, 1 - 0.12 * K);
  gri(U.uFogB.value, K * 0.75, 1 - 0.12 * K);
  const S = GH.s * k;
  if (S > 0) {
    c1.set('#dfe6ea').multiplyScalar((1 - 0.8 * g) * (1 - 0.18 * a));
    U.uFogA.value.lerp(c1, S * 0.7);
    U.uFogB.value.lerp(c1.setRGB(1, 0.93, 0.8).multiplyScalar(1 - 0.8 * g), S * 0.55);
  }
  const ac = Z.dark ? 1.2 : 1.55; // açık havada uzak yapılar seçilsin
  U.uFogP.value.set(ac * f.near * W.uzakK * (1 - 0.72 * S) * (1 - 0.2 * K), ac * f.far * W.uzakK * (1 - 0.6 * S) * (1 - 0.14 * K), f.y + S * 1.6, f.h * 0.7 + S * 0.3);
  // Ak Sis (hikâye): 0-1, sis beyazlaşır ve yaklaşır
  const ak = W.akSis || 0;
  if (ak) {
    const gn = 1 - 0.55 * g;
    U.uFogA.value.lerp(c1.setRGB(0.9 * gn, 0.91 * gn, 0.96 * gn), ak * 0.85);
    U.uFogB.value.lerp(c1.setRGB(0.98 * gn, 0.97 * gn, gn), ak * 0.85);
    U.uFogP.value.x *= 1 - 0.86 * ak;
    U.uFogP.value.y *= 1 - 0.5 * ak;
  }
  // güneş gün boyu döner, sabah akşam alçalır; gece aynı yayı ay izler
  W.gunes = W.gunes || new THREE.Vector3(...l.sun).normalize();
  const yon = W.sunDir.copy(W.gunes);
  if (ay && k === 1) {
    const t = ((h + 24 - 19.95) % 24) / 9.5; // gecenin geçen payı
    yon.applyAxisAngle(ax, 1.35 - 2.1 * t);
    yon.y = Math.max(yon.y, 0.55) * (0.82 + 0.28 * Math.sin(t * Math.PI));
  } else {
    yon.applyAxisAngle(ax, 0.62 * k * Math.sin(((h - 12) / 12) * Math.PI));
    yon.y *= 1 - 0.46 * a;
  }
  yon.normalize();
  U.uSun.value.copy(yon);
  U.uBulG.value = Z.dark ? 0 : GH.g * (1 - 0.6 * g) * (1 - K);
  if (W.mount) {
    const t = W.mount.u.uTon.value;
    mix(t, '#ffffff', '#ffb894', a * 0.75, '#34407e', g * 0.92);
    gri(t, K * 0.5, 0.95);
    W.mount.u.uPus.value = S * 0.75 + K * 0.16;
  }
  const u = W.sky?.u;
  if (!u) return;
  mix(u.uTop.value, s.top, '#41549f', a * 0.55, '#0b1036', g);
  mix(u.uMid.value, s.mid, '#ee9088', a * 0.8, '#1d2a66', g);
  mix(u.uLow.value, s.low, '#ffb65c', a * 0.95, '#43529a', g);
  mix(u.uCloud.value, s.cc || '#ffffff', '#ffb896', a * 0.78, '#414c84', g);
  mix(u.uCloudS.value, s.cs || '#bccfe8', '#a86f98', a * 0.75, '#232b5a', g);
  if (K > 0) {
    gri(u.uTop.value, K * 0.82, 1.02);
    gri(u.uMid.value, K * 0.82, 0.9);
    gri(u.uLow.value, K * 0.7, 0.92);
    gri(u.uCloud.value, K * 0.8, 0.8);
    gri(u.uCloudS.value, K * 0.85, 0.72);
  }
  if (S > 0) {
    u.uLow.value.lerp(U.uFogA.value, S * 0.85);
    u.uMid.value.lerp(U.uFogA.value, S * 0.7);
  }
  U.uGokT.value.copy(u.uTop.value);
  U.uGokM.value.copy(u.uMid.value);
  const diz = Math.max(0, 1 - G * 1.4) * (1 - K) * (1 - S * 0.6);
  u.uSP.value.set(
    Math.min(1.45, Math.max(s.cloud ?? 0.5, K * 1.4)),
    Math.max(s.stars || 0, g * 0.95) * (1 - K),
    (s.aurora || 0) * (1 - K),
    (s.sun ?? 1) * (1 - 0.5 * g) * (1 - 0.75 * K),
  );
  // güneş diski ufka dek iner: doğuş ve batış gerçekten görünür
  const gun = u.uGunes.value,
    yk = k === 1 ? Math.sin(((h - 5.55) / 13.9) * Math.PI) : 0.7,
    yt = Math.hypot(yon.x, yon.z) || 1;
  if (ay && k === 1) gun.w = 0;
  else {
    const e = Math.max(-0.12, Math.min(1.1, yk * 1.05 - 0.02));
    gun.set((yon.x / yt) * Math.cos(e), Math.sin(e), (yon.z / yt) * Math.cos(e), diz);
  }
  const ay4 = u.uAy.value;
  if (g > 0.05 && k === 1 && ay) {
    // ay ışığın geldiği yönde, göğün görünen yüksekliğinde durur
    const e = 0.2 + 0.32 * Math.sin((((h + 24 - 19.95) % 24) / 9.5) * Math.PI);
    ay4.set((yon.x / yt) * Math.cos(e), Math.sin(e), (yon.z / yt) * Math.cos(e), g * (1 - K) * (1 - S * 0.5));
  } else ay4.w = 0;
  const dk = U.uDisk.value;
  if (ay4.w > 0.05) dk.set(ay4.x, ay4.y, ay4.z, ay4.w * 1.5);
  else if (gun.w > 0.02) dk.set(gun.x, Math.max(0.03, gun.y), gun.z, gun.w * (0.75 + 0.9 * a));
  else dk.set(yon.x, yon.y, yon.z, 0.5 * (1 - K));
  u.uEvre.value = GUN.evre ?? 0.5;
  u.uKusak.value = GH.x * (1 - g);
}
