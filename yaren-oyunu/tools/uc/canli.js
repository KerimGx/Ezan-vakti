// Three.js ottomonu: iskelet + yontulan gövde + takılan parçalar. Oyunun hareket çekirdeği (src/gfx/anim.js) olduğu gibi çalıştırır
import * as THREE from 'three';
import { Animator } from '../../src/gfx/anim.js';
import { Iskelet, Parca, ag, v, cl, lp } from './yontu.js';
import { govdeMat, tuyAgi, gozMat, agizMat, KAT } from './malzeme.js';
const V = p => new THREE.Vector3(...p),
  YUZ = [
    // üst kapak, alt kapak (yükseklik, derece), kaş eğimi
    [62, -62, 0],
    [32, -48, -0.3],
    [-24, -26, 0],
    [34, 30, 0],
    [24, -36, 0.32],
  ],
  AGIZ = [
    // açıklık, gülümseme
    [0, 1],
    [1, 0.7],
    [0.12, -0.8],
    [0.72, 1.1],
    [0.5, 0.1],
  ];
export class Canli extends THREE.Group {
  /** t: { ad, meta, boy, en, kur(K) } */
  constructor(t) {
    super();
    this.modelName = t.ad;
    this.meta = t.meta;
    this.isk = new Iskelet();
    this.gozler = [];
    this.tikler = [];
    t.iskelet(this.isk);
    this.bones = this.isk.L.map(b => Object.assign(new THREE.Bone(), { name: b[0] }));
    this.rest = {};
    this.isk.L.forEach((b, i) => {
      const u = b[1] < 0 ? [0, 0, 0] : this.isk.L[b[1]].slice(2);
      this.bones[i].position.set(b[2] - u[0], b[3] - u[1], b[4] - u[2]);
      if (b[1] >= 0) this.bones[b[1]].add(this.bones[i]);
      this.rest[b[0]] = this.bones[i].position.clone();
    });
    this.B = Object.fromEntries(this.bones.map(b => [b.name, b]));
    this.add(this.bones[0]);
    this.updateMatrixWorld(true);
    this.iskelet = new THREE.Skeleton(this.bones);
    this.yuzHedef = [0, 0];
    this.yuzSimdi = { ust: 62, alt: -62, eg: 0, ac: 0, gul: 1 };
    t.kur(this);
    this.height = t.boy;
    this.radius = t.en;
    this.ent = { h: { bones: this.isk.L, meta: t.meta, bb: [0, t.boy, t.en] }, g: this.olcuAgi };
    this.anim = new Animator(this);
    this.bakX = this.bakY = 0;
  }
  parca(k) {
    return new Parca(this.isk, k);
  }
  /** iskelete bağlı ağ */
  deri(g, m, o = {}) {
    const a = new THREE.SkinnedMesh(g, m);
    a.bind(this.iskelet, new THREE.Matrix4());
    a.frustumCulled = false;
    a.castShadow = o.golge !== false;
    a.receiveShadow = o.al !== false;
    if (o.sira) a.renderOrder = o.sira;
    this.add(a);
    return a;
  }
  /** yontulmuş, desenli ve isteğe göre tüylü gövde */
  govde(P, o, mal) {
    const g = ag(P, o);
    this.olcuAgi ??= g;
    const a = this.deri(g, govdeMat(mal));
    if (o.tuy) {
      const T = tuyAgi(g),
        t = this.deri(T, govdeMat(mal, true), { golge: false });
      t.onBeforeRender = () => (T.instanceCount = Math.round(KAT.value));
      (this.tuyler ??= []).push(t);
    }
    return a;
  }
  /** kemiğe katı parça takar; yer: modelin duruş uzayında */
  tak(kemik, nesne, yer, o = {}) {
    const b = this.isk.yer(kemik);
    nesne.position.set(yer[0] - b[0], yer[1] - b[1], yer[2] - b[2]);
    nesne.traverse(m => {
      if (m.isMesh && o.golge !== false) m.castShadow = m.receiveShadow = true;
    });
    this.B[kemik].add(nesne);
    return nesne;
  }
  /** küre göz: yüzeye gömülür, kapakları döner. o: x, y, r (üç yarıçap), gom, don (dışa bakış), mal (gozMat ayarı), kapak rengi, egim */
  goz(P, s, o) {
    const h = P.vur([s * o.x, o.y, 2], [0, 0, -1]),
      g = new THREE.Group(),
      y = v.n([h.n[0] * (o.don ?? 0.6), h.n[1] * 0.3, 1]),
      c = v.c(h.p, v.k(y, o.r[2] * (o.gom ?? 0.45)));
    this.tak('head', g, c, { golge: false });
    g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), V(y));
    const ic = new THREE.Group();
    ic.scale.set(...o.r);
    ic.rotation.z = -s * (o.yatik || 0);
    g.add(ic);
    const top = new THREE.Mesh((this.gozAg ??= new THREE.SphereGeometry(1, 40, 28)), gozMat(s > 0 ? o.mal : o.mal2 || o.mal));
    top.receiveShadow = false;
    ic.add(top);
    const km = new THREE.MeshStandardMaterial({ color: o.kapak || '#fff', roughness: 0.9, side: THREE.DoubleSide }),
      km2 = o.kapak2 ? new THREE.MeshStandardMaterial({ color: o.kapak2, roughness: 0.9, side: THREE.DoubleSide }) : km,
      kir = new THREE.MeshStandardMaterial({ color: o.kirpik || '#1d1216', roughness: 0.6 }),
      kub = (this.kapakAg ??= new THREE.SphereGeometry(1.05, 32, 12, 0, Math.PI * 2, 0, Math.PI / 2)),
      sim = (this.simAg ??= new THREE.TorusGeometry(1.055, 0.055, 8, 40, Math.PI).rotateX(Math.PI / 2)),
      sim2 = (this.simAg2 ??= new THREE.TorusGeometry(1.04, 0.028, 6, 36, Math.PI * 0.86).rotateZ(Math.PI * 0.07).rotateX(Math.PI / 2)),
      ust = new THREE.Group(),
      alt = new THREE.Group(),
      a = new THREE.Mesh(kub, km),
      b = new THREE.Mesh(kub, km2),
      c1 = new THREE.Mesh(sim, kir),
      c2 = new THREE.Mesh(sim2, kir);
    b.rotation.z = Math.PI;
    ust.add(a, c1);
    alt.add(b, c2);
    // dış kirpikler
    for (let i = 0; i < (o.kirpikN || 0); i++) {
      const q = 0.42 + i * 0.3,
        t = new THREE.Mesh((this.kirAg ??= new THREE.ConeGeometry(0.05, 0.34, 6).translate(0, 0.15, 0)), kir);
      t.position.set(s * Math.cos(q) * 1.06, 0, Math.sin(q) * 1.06);
      t.rotation.set(0.75, 0, -s * (1.15 - i * 0.24));
      ust.add(t);
    }
    ic.add(ust, alt);
    this.gozler.push({ s, ust, alt, ic, top, yatik: o.yatik || 0, acik: o.acik ?? 62, altAcik: o.altAcik ?? -62 });
    return g;
  }
  /** ağız: yüzeye oturan yama. y: orta yükseklik, w: yarım genişlik */
  agiz(P, y, w, o = {}) {
    const N = 26,
      M = 20,
      h = w * (o.boy || 1),
      poz = [],
      nor = [],
      yer = [],
      ix = [],
      b = this.isk.yer('head');
    for (let j = 0; j <= M; j++)
      for (let i = 0; i <= N; i++) {
        const u = (i / N) * 2 - 1,
          t = (j / M) * 1.8 - 1.2,
          q = P.vur([u * w, y + t * h, 2], [0, 0, -1]) || { p: [u * w, y + t * h, -9], n: [0, 0, 1] },
          p = v.a(q.p, v.k(q.n, 0.0025));
        poz.push(p[0] - b[0], p[1] - b[1], p[2] - b[2]);
        nor.push(...q.n);
        yer.push(u, t);
      }
    for (let j = 0; j < M; j++)
      for (let i = 0; i < N; i++) {
        const a = j * (N + 1) + i,
          c = a + N + 1;
        if ([a, a + 1, c, c + 1].some(k => poz[k * 3 + 2] + b[2] < -1)) continue;
        ix.push(a, a + 1, c + 1, a, c + 1, c);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(poz, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('yer', new THREE.Float32BufferAttribute(yer, 2));
    g.setIndex(ix);
    const m = new THREE.Mesh(g, agizMat(o));
    m.renderOrder = 3;
    this.B.head.add(m);
    this.agizU = m.material.userData.u;
    this.agizK = o.gul ?? 0.6;
    return m;
  }
  setFace(e, m) {
    if (e != null) this.yuzHedef[0] = e;
    if (m != null) this.yuzHedef[1] = m;
  }
  update(dt) {
    this.anim.update(dt);
    const f = this.yuzSimdi,
      h = YUZ[this.yuzHedef[0]] || YUZ[0],
      a = AGIZ[this.yuzHedef[1]] || AGIZ[0],
      k = 1 - Math.exp(-dt * 26),
      ka = 1 - Math.exp(-dt * 16),
      acik = this.yuzHedef[0] === 0;
    f.ust = lp(f.ust, h[0], k);
    f.alt = lp(f.alt, h[1], k);
    f.eg = lp(f.eg, h[2], k);
    f.ac = lp(f.ac, a[0], ka);
    f.gul = lp(f.gul, a[1], ka);
    for (const g of this.gozler) {
      const D = Math.PI / 180,
        us = acik ? Math.min(f.ust, g.acik) : cl(f.ust, -90, g.acik);
      g.ust.rotation.x = -us * D;
      g.alt.rotation.x = -Math.max(f.alt, g.altAcik) * D;
      g.ust.rotation.z = 0;
      g.ic.rotation.z = -g.s * g.yatik;
      g.ust.rotation.order = 'ZXY';
      g.ust.rotation.z = -g.s * f.eg;
      g.top.material.userData.u.uBak.value.set(cl(this.bakX, -0.32, 0.32), cl(this.bakY, -0.24, 0.24));
    }
    if (this.agizU) {
      this.agizU.uAc.value = f.ac < 0.02 ? 0 : f.ac;
      this.agizU.uGul.value = f.gul * this.agizK;
    }
    for (const t of this.tikler) t(dt, this);
  }
}
