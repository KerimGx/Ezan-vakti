// Ortak geometri parçaları: burgulu yün lülesi, boynuz, alev damlası, yaprak, telek; hepsi three.js BufferGeometry
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { v, lp, zar } from './yontu.js';
export { mergeGeometries };
/** yüzeye eşit aralıklı noktalar serper: en az ara kadar uzak, sec(p, n) onaylarsa. Dönen: { p, n, si, sw } */
export function serp(g, ara, sec, tohum = 1, deneme = 9) {
  const r = zar(tohum),
    P = g.attributes.position,
    N = g.attributes.normal,
    I = g.attributes.skinIndex,
    W = g.attributes.skinWeight,
    T = g.attributes.aTuy,
    L = [],
    n = P.count;
  for (let t = 0; t < n * deneme; t++) {
    const i = (r() * n) | 0,
      p = [P.getX(i), P.getY(i), P.getZ(i)],
      m = [N.getX(i), N.getY(i), N.getZ(i)],
      a = typeof ara === 'function' ? ara(p, m) : ara;
    if (sec && !sec(p, m)) continue;
    if (L.some(q => (q.p[0] - p[0]) ** 2 + (q.p[1] - p[1]) ** 2 + (q.p[2] - p[2]) ** 2 < (Math.max(a, q.a) * 0.98) ** 2)) continue;
    L.push({ p, n: m, a, si: [0, 1, 2, 3].map(k => I.getComponent(i, k)), sw: [0, 1, 2, 3].map(k => W.getComponent(i, k)), c: T && [T.getY(i), T.getZ(i), T.getW(i)] });
  }
  return L;
}
/** çerçeve: n dışa, t1/t2 yüzeyde (c verilirse t1 = c yönü) */
export function cerceve(n, c) {
  let t = c && Math.hypot(...c) > 0.1 ? c : Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  t = v.n(v.c(t, v.k(n, v.d(t, n))));
  return [t, v.n(v.x(n, t)), n];
}
/** köşe köşe geometri biriktirici: her parça bir kemik karışımına bağlı */
export class Yigin {
  constructor() {
    this.p = [];
    this.n = [];
    this.si = [];
    this.sw = [];
    this.ao = [];
    this.uv = [];
    this.ek = [];
    this.ix = [];
  }
  /** şerit ağ: f(i, j) → { p, n, ao, uv, ek } ; U × W hücre */
  agla(U, W, f, bag) {
    const b = this.p.length / 3;
    for (let i = 0; i <= U; i++)
      for (let j = 0; j <= W; j++) {
        const q = f(i / U, j / W);
        this.p.push(...q.p);
        this.n.push(...(q.n || [0, 1, 0]));
        this.ao.push(q.ao ?? 1);
        this.uv.push(...(q.uv || [i / U, j / W]));
        this.ek.push(...(q.ek || [0, 0, 0, 0]));
        this.si.push(...(q.si || bag.si));
        this.sw.push(...(q.sw || bag.sw));
      }
    for (let i = 0; i < U; i++)
      for (let j = 0; j < W; j++) {
        const a = b + i * (W + 1) + j,
          c = a + W + 1;
        this.ix.push(a, a + 1, c, a + 1, c + 1, c);
      }
  }
  bitir(normal) {
    const g = new THREE.BufferGeometry(),
      n = this.p.length / 3;
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setAttribute('skinIndex', new THREE.Uint8BufferAttribute(this.si, 4));
    g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(this.sw, 4));
    g.setAttribute('aAo', new THREE.Float32BufferAttribute(this.ao, 1));
    g.setAttribute('aTuy', new THREE.Float32BufferAttribute(this.ek, 4));
    g.setIndex(n > 65535 ? new THREE.Uint32BufferAttribute(this.ix, 1) : new THREE.Uint16BufferAttribute(this.ix, 1));
    if (normal) g.computeVertexNormals();
    return g;
  }
}
/** burgulu yün lülesi: yarım küreye sarılan, dışa doğru incelmeyen ip */
export function lule(Y, k, R, o = {}) {
  const [t1, t2, n] = cerceve(k.n),
    don = o.don || 0,
    yon = o.yon || 1,
    tur = o.tur || 2.15,
    yay = (o.yay || 108) * (Math.PI / 180),
    ip = o.ip || 0.36,
    yer = s => {
      const q = Math.pow(s, 0.86) * yay,
        a = don + yon * tur * Math.PI * 2 * s,
        x = Math.sin(q) * Math.cos(a),
        y = Math.sin(q) * Math.sin(a),
        z = Math.cos(q) * (o.boy || 0.95);
      return [0, 1, 2].map(i => k.p[i] + R * (t1[i] * x + t2[i] * y + n[i] * (z - 0.12)));
    },
    U = o.U || 32,
    W = o.W || 8;
  Y.agla(
    U,
    W,
    (u, w) => {
      const c = yer(u),
        e = v.n(v.c(yer(Math.min(1, u + 0.01)), yer(Math.max(0, u - 0.01)))),
        d0 = v.n(v.c(c, v.a(k.p, v.k(n, -0.1 * R)))),
        d = v.n(v.c(d0, v.k(e, v.d(d0, e)))),
        b = v.x(e, d),
        a = w * Math.PI * 2,
        r = R * ip * (u < 0.08 ? lp(0.35, 1, u / 0.08) : u > 0.93 ? lp(1, 0.3, (u - 0.93) / 0.07) : 1),
        N = v.a(v.k(d, Math.cos(a)), v.k(b, Math.sin(a))),
        p = v.a(c, v.k(N, r)),
        h = v.d(v.c(p, k.p), n) / R;
      return { p, n: N, ao: Math.max(0.1, Math.min(1, 0.32 + h * 0.62 + Math.cos(a) * 0.12)), ek: [0, h, k.ton || 0, k.kor ?? 1] };
    },
    k,
  );
}
/** eğri boyunca boru: N noktalar, r(t) kalınlık, yas: yassılık */
export function boru(N, r, o = {}) {
  const e = new THREE.CatmullRomCurve3(N.map(p => new THREE.Vector3(...p))),
    U = o.U || 24,
    W = o.W || 12,
    F = e.computeFrenetFrames(U),
    poz = [],
    uv = [],
    ix = [];
  for (let i = 0; i <= U; i++) {
    const c = e.getPointAt(i / U),
      q = r(i / U);
    for (let j = 0; j <= W; j++) {
      const a = (j / W) * Math.PI * 2,
        x = Math.cos(a) * q,
        y = Math.sin(a) * q * (o.yas || 1);
      poz.push(c.x + F.normals[i].x * x + F.binormals[i].x * y, c.y + F.normals[i].y * x + F.binormals[i].y * y, c.z + F.normals[i].z * x + F.binormals[i].z * y);
      uv.push(i / U, j / W);
    }
  }
  for (let i = 0; i < U; i++)
    for (let j = 0; j < W; j++) {
      const a = i * (W + 1) + j,
        c = a + W + 1;
      ix.push(a, a + 1, c, a + 1, c + 1, c);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(ix);
  g.computeVertexNormals();
  // dikişte normaller ortaklaşsın
  const n = g.attributes.normal;
  for (let i = 0; i <= U; i++) {
    const a = i * (W + 1),
      b = a + W,
      q = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize();
    n.setXYZ(a, q.x, q.y, q.z);
    n.setXYZ(b, q.x, q.y, q.z);
  }
  return g;
}
/** alev damlası: boyu 1 */
export function alevAg() {
  const L = [];
  for (let i = 0; i <= 18; i++) {
    const h = i / 18;
    L.push(new THREE.Vector2(Math.max(0.001, 0.34 * Math.pow(Math.sin(Math.PI * Math.pow(h * 0.94 + 0.06, 0.62)), 0.9) * (1 - h * 0.25)), h));
  }
  return new THREE.LatheGeometry(L, 20);
}
