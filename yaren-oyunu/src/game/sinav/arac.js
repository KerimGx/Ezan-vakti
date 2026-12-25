// Sınav sahnesi araçları: zemine oturan halka ve koni, ışık çizgisi, rüzgâr çizgileri. Hepsi temizle() ile kalkar
import * as THREE from 'three';
import { hunerler } from '../huner.js';
import { glowSprite, tex } from '../../gfx/fx.js';
import { Actor } from '../../gfx/models.js';
import { rng } from '../../world/kit.js';
const S = Math.sin,
  C = Math.cos;
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const v1 = V(),
  v2 = V(),
  yuk = V(0, 1, 0),
  m4 = new THREE.Matrix4(),
  q4 = new THREE.Quaternion();
const isikM = (c, a = 1, o = {}) =>
  new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false, ...o });
/** zemine oturan ağ: köşeler her yer değişiminde arazinin yüksekliğine iner */
class Zemin extends THREE.Mesh {
  constructor(W, g, m) {
    super(g, m);
    this.W = W;
    this.b = g.attributes.position.array.slice();
    this.frustumCulled = false;
    this.renderOrder = 4;
    this.dy = 0.09;
  }
  koy(x, z, ry = 0, s = 1) {
    const p = this.geometry.attributes.position,
      a = p.array,
      b = this.b,
      c = C(ry),
      n = S(ry);
    this.position.set(x, 0, z);
    for (let i = 0; i < a.length; i += 3) {
      const u = b[i] * s,
        w = b[i + 2] * s,
        X = u * c + w * n,
        Z = -u * n + w * c;
      a[i] = X;
      a[i + 2] = Z;
      a[i + 1] = this.yuk ?? this.W.height(x + X, z + Z) + this.dy;
    }
    p.needsUpdate = true;
    this.x = x;
    this.z = z;
    return this;
  }
}
/** halka ya da dilim: r0..r1 yarıçap, a yarım açı (rad; tam halka için PI) */
const dilim = (r0, r1, a, nr, na) => {
  const p = [],
    u = [],
    ix = [];
  for (let j = 0; j <= nr; j++)
    for (let i = 0; i <= na; i++) {
      const t = -a + (i / na) * 2 * a,
        r = r0 + ((r1 - r0) * j) / nr;
      p.push(S(t) * r, 0, C(t) * r);
      u.push(j / nr, i / na);
      if (j < nr && i < na) {
        const k = j * (na + 1) + i;
        ix.push(k, k + 1, k + na + 1, k + 1, k + na + 2, k + na + 1);
      }
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  g.setIndex(ix);
  return g;
};
export class Arac {
  constructor(W, fx, hizli) {
    this.W = W;
    this.fxp = fx;
    this.hizli = hizli;
    this.L = [];
    this.K = [];
    this.A = [];
  }
  /** sahneye eklenen her şey buradan geçer */
  kat(o) {
    this.W.scene.add(o);
    this.L.push(o);
    return o;
  }
  cikar(o) {
    const i = this.L.indexOf(o);
    if (i >= 0) this.L.splice(i, 1);
    this.at(o);
  }
  at(o) {
    this.W.scene.remove(o);
    if (o instanceof Actor) {
      o.dispose();
      return;
    }
    o.traverse?.(m => {
      if (m.isSprite) m.material.dispose();
      else if (m.isMesh || m.isLine || m.isPoints) {
        m.geometry.dispose();
        if (!m.userData.ortak) m.material.dispose();
      }
    });
  }
  /** hüner engelleri sınav alanını daraltmasın: sınav bitene dek kaldırılır, temizle() geri koyar */
  kenaraAl() {
    const W = this.W,
      al = (L, P) => {
        const q = P.filter(c => L.includes(c));
        for (const c of q) L.splice(L.indexOf(c), 1);
        return q;
      };
    this.kn = hunerler()
      .filter(e => e.W === W && e.par)
      .map(e => ({ c: al(W.cols, e.par[0]), b: al(W.boxes, e.par[1]), m: e.par[2].filter(m => m.visible) }));
    for (const k of this.kn) for (const m of k.m) m.visible = false;
  }
  temizle() {
    for (const k of this.kn || []) {
      this.W.cols.push(...k.c);
      this.W.boxes.push(...k.b);
      for (const m of k.m) m.visible = true;
    }
    this.kn = null;
    for (const o of this.L) this.at(o);
    for (const c of this.K) this.W.uncollide(c);
    this.L = [];
    this.K = [];
    this.A = [];
  }
  /** eşya geometrisi (props) */
  esya(g, x, z, o = {}) {
    const y = o.y ?? this.W.height(x, z) + (o.dy || 0),
      m = this.W.mesh(g, x, y, z);
    m.userData.ortak = 1;
    m.rotation.y = o.ry || 0;
    m.scale.setScalar(o.s || 1);
    if (o.golge === 0) m.castShadow = false;
    this.L.push(m);
    if (o.col) m.col = this.engel(x, z, o.col * (o.s || 1));
    return m;
  }
  engel(x, z, r) {
    const c = this.W.collide(x, z, r);
    this.K.push(c);
    return c;
  }
  engelKaldir(c) {
    const i = this.K.indexOf(c);
    if (i >= 0) this.K.splice(i, 1);
    this.W.uncollide(c);
  }
  kisi(ad, x, z, ry = 0) {
    const a = new Actor(ad);
    a.position.set(x, this.W.height(x, z), z);
    a.rotation.y = ry;
    this.A.push(a);
    return this.kat(a);
  }
  halka(r, c = '#ffd76f', o = {}) {
    const g = dilim(r - (o.w || 0.16), r, Math.PI, 1, o.n || 40),
      m = new Zemin(this.W, g, isikM(c, o.a ?? 0.8, o.m));
    return this.kat(m);
  }
  daire(r, c = '#ffd76f', o = {}) {
    const m = new Zemin(this.W, dilim(0.01, r, Math.PI, 4, 28), isikM(c, o.a ?? 0.3, o.m));
    return this.kat(m);
  }
  koni(r, a, c = '#c98cff', o = {}) {
    const m = new Zemin(this.W, dilim(0.3, r, a, o.nr || 7, o.na || 12), isikM(c, o.a ?? 0.34, o.m)),
      n = m.geometry.attributes.uv.count,
      k = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) k.fill(0.35 + 0.65 * (1 - m.geometry.attributes.uv.getX(i)), i * 3, i * 3 + 3);
    m.geometry.setAttribute('color', new THREE.BufferAttribute(k, 3));
    m.material.vertexColors = true;
    return this.kat(m);
  }
  /** kendi biçimin: araziye oturan ağ */
  zemin(g, m) {
    return this.kat(new Zemin(this.W, g, m));
  }
  /** zeminde yön oku (+z'ye bakar) */
  ok(s, c = '#ffe08a', o = {}) {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      'position',
      new THREE.Float32BufferAttribute(
        [
          [0, 0.8],
          [0.75, -0.1],
          [0.75, -0.6],
          [0, 0.25],
          [-0.75, -0.6],
          [-0.75, -0.1],
        ].flatMap(([x, z]) => [x * s, 0, z * s]),
        3,
      ),
    );
    g.setIndex([0, 3, 1, 1, 3, 2, 0, 5, 3, 5, 4, 3]);
    return this.kat(new Zemin(this.W, g, isikM(c, o.a ?? 0.8, o.m)));
  }
  parilti(c, s, x, y, z, kind) {
    const g = glowSprite(c, s, kind);
    g.position.set(x, y, z);
    return this.kat(g);
  }
  /** iki nokta arasına gerilen ışık çubuğu; .ger(a, b) ile yerleştirilir */
  isin(c, r = 0.07, a = 0.85) {
    const g = new THREE.CylinderGeometry(r, r, 1, 7, 1, true).translate(0, 0.5, 0),
      m = new THREE.Mesh(g, isikM(c, a));
    m.frustumCulled = false;
    m.renderOrder = 7;
    m.ger = (p, q) => {
      v1.subVectors(q, p);
      const L = v1.length() || 0.001;
      m.position.copy(p);
      m.quaternion.setFromUnitVectors(yuk, v1.divideScalar(L));
      m.scale.set(1, L, 1);
      return m;
    };
    return this.kat(m);
  }
  /** rüzgâr çizgileri: çevre(x,z) içinde yön boyunca akan ince şeritler */
  ruzgar(n = 26, c = '#e8fbff') {
    if (this.hizli) return { ayar() {}, kare() {} };
    const g = new THREE.PlaneGeometry(1, 1).translate(0, 0, 0),
      m = new THREE.InstancedMesh(g, isikM(c, 0, { map: tex('dot'), blending: THREE.NormalBlending }), n),
      r = rng(7),
      P = Array.from({ length: n }, () => ({ u: r(), v: r() * 2 - 1, y: 0.25 + r() * 2.4, h: 0.7 + r() * 0.7, L: 1.6 + r() * 2.6 }));
    m.frustumCulled = false;
    m.renderOrder = 8;
    this.kat(m);
    const R = { yon: 0, k: 0, h: 9 };
    return {
      ayar(yon, k, h = 9) {
        R.yon = yon;
        R.k = k;
        R.h = h;
      },
      kare: (dt, x, y, z) => {
        m.material.opacity += (R.k * 0.62 - m.material.opacity) * Math.min(1, dt * 7);
        m.visible = m.material.opacity > 0.02;
        if (!m.visible) return;
        const sx = S(R.yon),
          cz = C(R.yon);
        q4.setFromAxisAngle(yuk, R.yon - Math.PI / 2);
        P.forEach((p, i) => {
          p.u = (p.u + (dt * R.h * p.h) / 18) % 1;
          const a = (p.u - 0.5) * 18,
            b = p.v * 6.5,
            X = x + sx * a + cz * b,
            Z = z + cz * a - sx * b,
            k = S(p.u * Math.PI);
          v1.set(X, Math.max(y, this.W.height(X, Z)) + p.y + S(p.u * 9 + i) * 0.12, Z);
          v2.set(p.L * (0.4 + k), 0.045 * k + 0.01, 1);
          m.setMatrixAt(i, m4.compose(v1, q4, v2));
        });
        m.instanceMatrix.needsUpdate = true;
      },
    };
  }
  fx(o) {
    if (!this.hizli) this.fxp.emit(o);
  }
  sok(p, c, r, d) {
    if (!this.hizli) this.fxp.shock(p, c, r, d);
  }
}
