// İki kemikli uzuv çözücü: eli ya da ayağı istenen noktaya götüren açıları bulur (iskelet eski duruşundan ölçülür)
import { Euler, Quaternion, Vector3 } from 'three';
const u = new Vector3(),
  f = new Vector3(),
  n = new Vector3(),
  p = new Vector3(),
  e = new Vector3(),
  d = new Vector3(),
  q = new Quaternion(),
  q2 = new Quaternion(),
  eu = new Euler();
/** kök k'dan (x, y, z) noktasına: ux.. üst kemik, fx.. alt kemik (dinlenme hâli), px.. dirsek ya da dizin baktığı yön, w etki */
export function uzuv(r, ust, alt, kx, ky, kz, U, F, x, y, z, px, py, pz, w = 1) {
  const l1 = U.length(),
    l2 = F.length();
  d.set(x - kx, y - ky, z - kz);
  let D = d.length() || 1e-4;
  n.copy(d).divideScalar(D);
  D = Math.max(Math.abs(l1 - l2) + 0.015, Math.min((l1 + l2) * 0.996, D));
  const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D),
    h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  p.set(px, py, pz);
  p.addScaledVector(n, -p.dot(n));
  if (p.lengthSq() < 1e-6) p.set(0, 0, 1);
  p.normalize();
  e.copy(n).multiplyScalar(a).addScaledVector(p, h);
  u.copy(U).divideScalar(l1);
  q.setFromUnitVectors(u, f.copy(e).divideScalar(l1));
  eu.setFromQuaternion(q);
  r(ust, eu.x * w, eu.y * w, eu.z * w);
  d.copy(n).multiplyScalar(D).sub(e).divideScalar(l2).applyQuaternion(q.invert());
  q2.setFromUnitVectors(u.copy(F).divideScalar(l2), d);
  eu.setFromQuaternion(q2);
  r(alt, eu.x * w, eu.y * w, eu.z * w);
}
const EL = { L: new Vector3(0.047, -0.155, 0.052), R: new Vector3(-0.047, -0.155, 0.052) },
  AYAK = { L: new Vector3(0.005, -0.155, 0.035), R: new Vector3(-0.005, -0.155, 0.035) };
/** el (x, y, z): gövde dimdikken model uzayı. Dirsek dışa ve aşağı bakar; (px, py, pz) ile değişir */
export function elUzat(r, A, s, x, y, z, px, py = -0.8, pz = -0.35, w = 1) {
  const R = A.a.rest,
    k = R['arm' + s],
    c = 0.55;
  if (!k || !R['arm' + s + '2']) return;
  uzuv(r, 'arm' + s, 'arm' + s + '2', k.x, k.y + c, k.z, R['arm' + s + '2'], EL[s], x, y, z, px ?? (s === 'L' ? 0.9 : -0.9), py, pz, w);
}
/** ayak ortası (x, y, z): kalça dönmemişken model uzayı; dy: kalçanın ne kadar alçaldığı. Diz öne bakar */
export function ayakBas(r, A, s, x, y, z, dy = 0, px = 0, py = 0.2, pz = 1, w = 1) {
  const R = A.a.rest,
    k = R['leg' + s];
  if (!k || !R['leg' + s + '2']) return;
  uzuv(r, 'leg' + s, 'leg' + s + '2', k.x, k.y + (R.hips?.y || 0.4), k.z, R['leg' + s + '2'], AYAK[s], x, y + dy, z, px, py, pz, w);
}
