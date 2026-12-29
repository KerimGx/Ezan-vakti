// Bölge sahnesi: araziyi kurar, eşyaları hücrelere pişirir, çarpışma, ışık, atmosfer
import * as THREE from 'three';
import { toon, U } from '../gfx/materials.js';
import { Terrain, makeGrass, makeWater, makeSky, makeMountains } from './env.js';
import { ZONES, ARENAS, suArena } from './zones.js';
import * as P from './props.js';
import { rng, Geo, ss, lerp, kuvYaz } from './kit.js';
import { PLACES } from '../data/places.js';
import { Isiltilar } from '../gfx/fx.js';
import { GUN, gunUygula, gunK } from './gun.js';
import { temasKur, haleKur } from './temas.js';
import { havaKare, HAVA } from './hava.js';
import { G } from '../core.js';
const S = Math.sin,
  C = Math.cos;
const statMat = () => toon({ attr: 'acol', sway: 'aux', key: 'stat', extraF: YAKIN }),
  /** yaprak kartları: çok örnekli çizimde kenarları yumuşak örtülür */
  kartMat = () => toon({ attr: 'acol', sway: 'aux', key: 'kart', extraF: YAKIN, kart: G.r?.getContextAttributes().antialias ? 2 : 1, side: THREE.DoubleSide });
let SM = null,
  KM = null;
/** kameranın dibine giren dal, flama ve direkler noktalanarak saydamlaşır */
const YAKIN =
  '{ float nd=distance(cameraPosition,vWP); if(nd<3.4){ float t=smoothstep(1.5,3.4,nd), b=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))); if(b>=t) discard; } }';
export const Q = { grass: 3, shadow: 1536, far: 1, dpr: 2, depo: 4 }; // grass: çim basamağı (0–3); depo: saklanan kurulu bölge sayısı
/** parçanın en büyük kenarı: küçük eşya uzakta ve gölgede çizilmez */
const enBoy = g => {
  if (g._boy) return g._boy;
  const a = [9, 9, 9],
    b = [-9, -9, -9],
    p = g.p;
  for (let i = 0; i < p.length; i++) {
    const k = i % 3;
    if (p[i] < a[k]) a[k] = p[i];
    if (p[i] > b[k]) b[k] = p[i];
  }
  return (g._boy = Math.max(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
};
/** en hafif düzeyde yaprak kartları çizilmez; çam, servi, eğrelti ve palmiye dalları kalır */
const kartlar = g => (Q.grass ? g.j : g.jd || (g.jd = dallar(g)));
const dallar = g => {
  const o = [];
  for (let i = 0; i < g.j.length; i += 3) if (g.k[g.j[i] * 4 + 1] === 2) o.push(g.j[i], g.j[i + 1], g.j[i + 2]);
  return o;
};
class Baker {
  // hücrelere ayrılmış birleşik ağlar
  constructor(cell = 24) {
    this.cell = cell;
    this.m = new Map();
    this.L = [];
  }
  /** dy: parçanın dibinin yerden yüksekliği */
  add(g, M, dy = 0) {
    g.bitir();
    const e = M.elements,
      k = Math.round(e[12] / this.cell) + ',' + Math.round(e[14] / this.cell);
    let a = this.m.get(k);
    if (!a) this.m.set(k, (a = []));
    const q = [g, M, dy];
    a.push(q);
    this.L.push(q);
  }
  build(group) {
    const nm = new THREE.Matrix3();
    for (const list of this.m.values()) {
      let nv = 0,
        ni = 0,
        nj = 0;
      for (const q of list) {
        const e = q[1].elements;
        q[3] = enBoy(q[0]) * Math.sqrt(e[4] * e[4] + e[5] * e[5] + e[6] * e[6]);
        nv += q[0].nv;
        ni += q[0].i.length;
        nj += kartlar(q[0]).length;
      }
      list.sort((a, b) => b[3] - a[3]); // büyükten küçüğe: baştan bir bölümü çizmek yeter
      const p = new Float32Array(nv * 3),
        n = new Int8Array(nv * 4),
        c = new Uint8ClampedArray(nv * 4),
        a = new Uint8ClampedArray(nv * 4),
        T = nv > 65535 ? Uint32Array : Uint16Array,
        ix = new T(ni),
        jx = new T(nj),
        ku = new Int16Array(nv * 2),
        kd = new Uint8ClampedArray(nv * 4);
      let v = 0,
        q = 0,
        w0 = 0,
        nG = 0,
        nU = 0,
        yG = 0,
        yU = 0;
      for (const [g, M, dy, boy] of list) {
        const [e0, e1, e2, , e4, e5, e6, , e8, e9, e10, , e12, e13, e14] = M.elements;
        nm.getNormalMatrix(M);
        const [r0, r1, r2, r3, r4, r5, r6, r7, r8] = nm.elements,
          N = g.nv,
          gp = g.p,
          gn = g.n,
          gc = g.c,
          ga = g.a,
          gi = g.i,
          y0 = dy - e13;
        for (let i = 0, o = v * 3, w = v * 4, i3 = 0, i4 = 0; i < N; i++, o += 3, w += 4, i3 += 3, i4 += 4) {
          const x = gp[i3],
            y = gp[i3 + 1],
            z = gp[i3 + 2],
            Y0 = e1 * x + e5 * y + e9 * z + e13;
          p[o] = e0 * x + e4 * y + e8 * z + e12;
          p[o + 1] = Y0;
          p[o + 2] = e2 * x + e6 * y + e10 * z + e14;
          const a1 = gn[i3],
            b = gn[i3 + 1],
            d = gn[i3 + 2],
            X = r0 * a1 + r3 * b + r6 * d,
            Y = r1 * a1 + r4 * b + r7 * d,
            Z = r2 * a1 + r5 * b + r8 * d,
            l = 127 / (Math.sqrt(X * X + Y * Y + Z * Z) || 1),
            h = (Y0 + y0) * 10; // yerden yükseklik (12,7 m'ye dek)
          n[w] = X * l;
          n[w + 1] = Y * l;
          n[w + 2] = Z * l;
          n[w + 3] = 127 - (h < 0 ? 0 : h > 127 ? 127 : h);
          c[w] = gc[i4] * 255;
          c[w + 1] = gc[i4 + 1] * 255;
          c[w + 2] = gc[i4 + 2] * 255;
          c[w + 3] = gc[i4 + 3] * 255;
          a[w] = ga[i4] * 255;
          a[w + 1] = ga[i4 + 1] * 255;
          a[w + 2] = ga[i4 + 2] * 255;
          a[w + 3] = ga[i4 + 3] * 255;
        }
        kuvYaz(g.u, ku, v * 2);
        const gk = g.k,
          olc = boy / enBoy(g);
        for (let i = 0, o = v * 4; i < gk.length; i += 4, o += 4) {
          kd[o] = gk[i];
          kd[o + 1] = gk[i + 1];
          kd[o + 2] = gk[i + 2];
          kd[o + 3] = gk[i + 3] * olc;
        }
        const gj = kartlar(g);
        for (let i = 0; i < gj.length; i++) jx[w0 + i] = v + gj[i];
        w0 += gj.length;
        const M3 = gi.length;
        for (let i = 0; i < M3; i++) ix[q + i] = v + gi[i];
        v += N;
        q += M3;
        if (boy > 0.42) (nG = q), (yG = w0);
        if (boy > 0.95) (nU = q), (yU = w0);
      }
      const G = new THREE.BufferGeometry(),
        nb = new THREE.InterleavedBuffer(n, 4);
      G.setAttribute('position', new THREE.BufferAttribute(p, 3));
      G.setAttribute('normal', new THREE.InterleavedBufferAttribute(nb, 3, 0, true));
      G.setAttribute('yer', new THREE.InterleavedBufferAttribute(nb, 1, 3, true));
      G.setAttribute('acol', new THREE.BufferAttribute(c, 4, true));
      G.setAttribute('aux', new THREE.BufferAttribute(a, 4, true));
      G.setAttribute('kuv', new THREE.BufferAttribute(ku, 2));
      G.setAttribute('kd', new THREE.BufferAttribute(kd, 4));
      G.setIndex(new THREE.BufferAttribute(ix, 1));
      G.computeBoundingSphere();
      G.userData.golgeN = nG;
      G.userData.uzakN = nU;
      const m = new THREE.Mesh(G, SM);
      m.castShadow = m.receiveShadow = true;
      m.matrixAutoUpdate = false;
      group.add(m);
      if (!nj) continue;
      const K = new THREE.BufferGeometry();
      for (const k in G.attributes) K.setAttribute(k, G.attributes[k]);
      K.setIndex(new THREE.BufferAttribute(jx, 1));
      K.boundingSphere = G.boundingSphere;
      K.userData.golgeN = yG;
      K.userData.uzakN = yU;
      const y = new THREE.Mesh(K, KM);
      y.castShadow = y.receiveShadow = true;
      y.kart = 1;
      y.matrixAutoUpdate = false;
      group.add(y);
    }
    this.m.clear();
  }
}
/** fenerin iki yana uzanan ışığı */
function beamGeo() {
  const g = new THREE.ConeGeometry(2.6, 26, 20, 8, true).translate(0, -13, 0).rotateX(-Math.PI / 2),
    p = g.attributes.position,
    n = p.count,
    c = new Float32Array(n * 6),
    q = new Float32Array(n * 6),
    ix = [...g.index.array];
  for (let i = 0; i < n; i++) {
    const k = Math.max(0, 1 - Math.abs(p.getZ(i)) / 26) ** 1.6;
    c.fill(k, i * 3, i * 3 + 3);
    c.fill(k, (i + n) * 3, (i + n) * 3 + 3);
    q.set([p.getX(i), p.getY(i), p.getZ(i)], i * 3);
    q.set([-p.getX(i), p.getY(i), -p.getZ(i)], (i + n) * 3);
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.BufferAttribute(q, 3));
  o.setAttribute('color', new THREE.BufferAttribute(c, 3));
  o.setIndex([...ix, ...ix.map(i => i + n)]);
  return o;
}
/** yerel göl: su yalnızca [x, z, yarıçap] içinde */
const suIci = (w, x, z) => !w.at || Math.sqrt((x - w.at[0]) * (x - w.at[0]) + (z - w.at[1]) * (z - w.at[1])) < w.at[2];
/** kurulmuş bölgeler: sık gidilen yer ve savaş alanı yeniden kurulmaz */
const DEPO = new Map(),
  EN_COK = 5;
const MERKEZ = new THREE.Vector3(),
  G0 = new THREE.Object3D(), // kamera henüz yokken
  HUC = 4, // çarpışma ızgarasının hücresi (m)
  PAY = 1.5; // bundan ince gövdeler ızgaradan sorulur
export class World {
  /** kurulmuşu varsa onu, yoksa yenisini verir */
  static al(id, o = {}) {
    const k = id + (o.arena ? '*' : ''),
      W = DEPO.get(k);
    if (!W) return new World(id, o);
    DEPO.delete(k);
    W.lit = o.lit ?? true;
    return W;
  }
  /** bekleyen bölgeleri bırak (görüntü kalitesi değişti ya da bellek dar) */
  static bosalt(kalan = 0) {
    for (const [k, W] of DEPO) {
      if (DEPO.size <= kalan) break;
      DEPO.delete(k);
      W.yoket();
    }
  }
  constructor(id, { arena = false, lit = true } = {}) {
    SM = SM || statMat();
    KM = KM || kartMat();
    this.odak = new THREE.Vector3();
    this.isik = [];
    this.isilti = new Isiltilar();
    this.izg = [];
    this.id = id;
    this.arena = arena;
    const A = arena ? ARENAS[id] || suArena(id) : null,
      Z0 = ZONES[A ? A.from : id];
    const Z = (this.Z = A
      ? {
          ...Z0,
          size: 64,
          h: A.h || ((x, z) => 0.15 + ss(9, 24, Math.hypot(x, z * 1.05)) * (A.sea ? -(z < 0 ? 3.4 : 0.4) : 4.5) * (z > 6 ? 0.35 : 1)),
          paths: [],
          rivers: null,
          flats: null,
          water: A.su ? { ...Z0.water, y: -0.12 } : A.sea ? Z0.water : null,
          fish: null,
          doors: null,
          deniz: 0,
          exits: [],
          wild: [],
          mount: Z0.mount && { ...Z0.mount },
          paint: Z0.snow ? () => ({ g: 0 }) : null,
        }
      : Z0);
    this.scene = new THREE.Scene();
    this.scene.userData.W = this;
    this.scene.matrixAutoUpdate = false; // yoksa her kare bütün çocukları yeniden hesaplatır
    this.lit = lit;
    this.anim = [];
    this.cols = [];
    this.boxes = [];
    this.rnd = rng(id.length * 77 + 5);
    this.lights = [];
    this.decks = [];
    this.sand = arena ? [] : PLACES[id]?.chest || [];
    this.T = new Terrain(Z);
    if (Z.indoor) {
      this.indoor(Z);
      this.damga();
      return;
    }
    const ter = this.T.mesh();
    this.scene.add(ter);
    this.ground = ter;
    this.static = new THREE.Group();
    this.scene.add(this.static);
    this.baker = new Baker();
    (A || Z).build(this);
    if (Z.tower && !A) {
      const t = Z.tower,
        g = t.g ? t.g() : P.tower({ h: t.h, r: t.r || 1.7, ...(t.c ? { c: t.c } : {}), ...(t.c2 ? { c2: t.c2 } : {}) });
      this.put(g, t.x, t.z, { col: (t.r || 1.7) * 1.6, ry: t.ry ?? Math.atan2(-t.x, -t.z + 3) });
      this.towerY = this.T.h(t.x, t.z) + g.lampY;
      const L = new Geo().blob(0, 0, 0, 0.62, '#ffe9a0', { em: 1, seg: 12, am: 0 }).build();
      this.towerLamp = new THREE.Mesh(L, toon({ attr: 'acol' }));
      this.towerLamp.position.set(t.x, this.towerY, t.z);
      this.scene.add(this.towerLamp);
      this.towerGlow = this.isilti.ekle('#ffd98a', 9);
      this.towerGlow.position.copy(this.towerLamp.position);
      this.scene.add(this.towerGlow);
      this.beam = new THREE.Mesh(
        beamGeo(),
        new THREE.MeshBasicMaterial({
          color: '#ffe9b0',
          vertexColors: true,
          transparent: true,
          opacity: 0.2,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        }),
      );
      this.beam.position.copy(this.towerLamp.position);
      this.scene.add(this.beam);
    }
    if (Z.shrine && !A) {
      this.put(P.shrine(), Z.shrine.x, Z.shrine.z, { col: 1.05 });
      const y = this.T.h(Z.shrine.x, Z.shrine.z);
      const fl = new THREE.Mesh(
        new Geo()
          .lathe(
            [
              [0.02, 0, '#ff9a3a'],
              [0.17, 0.14, '#ffb84a'],
              [0.12, 0.32, '#ffe07a'],
              [0.001, 0.56, '#fff6c8'],
            ],
            9,
            '#ffc04a',
            { em: 1 },
          )
          .build(),
        toon({ attr: 'acol' }),
      );
      fl.position.set(Z.shrine.x, y + 1.46, Z.shrine.z);
      this.scene.add(fl);
      const gl = this.isilti.ekle('#ffc46a', 3.4);
      gl.position.set(Z.shrine.x, y + 1.72, Z.shrine.z);
      this.scene.add(gl);
      this.anim.push(t => {
        fl.scale.set(1 + S(t * 9) * 0.08, 1 + S(t * 7.3) * 0.14, 1 + C(t * 8.1) * 0.08);
        gl.material.opacity = 0.55 + S(t * 5) * 0.08;
      });
    }
    this.pisir(this.T.N);
    if (Q.grass && (Z.grassH ?? 1) > 0) {
      this.grass = makeGrass(this.T, Z, Q.grass, arena);
      this.scene.add(this.grass);
    }
    if (Z.water) {
      const a = Z.water.at;
      this.scene.add((this.water = makeWater(this.T, Z.water, a ? a[2] * 2 : Z.seaSize || Z.size * 1.0)));
      if (a) this.water.position.set(a[0], Z.water.y, a[1]);
    }
    this.sky = makeSky();
    this.scene.add(this.sky);
    this.sky.scale.setScalar(50);
    const mt = makeMountains(Z);
    if (mt) {
      this.scene.add(mt);
      this.mount = mt;
    }
    if (Z.snow) this.snow();
    const l = Z.light;
    this.sun = new THREE.DirectionalLight(l.c, l.i);
    this.sunDir = new THREE.Vector3(...l.sun).normalize();
    this.scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight(l.sky, l.gr, l.hi);
    this.scene.add(this.hemi);
    this.damga();
  }
  /** eşyaları pişirir, temas haritasını ve gece halelerini kurar. B: alanın kenarı (m) */
  pisir(B) {
    this.baker.build(this.static);
    const t = temasKur(this.baker.L, this.isik, B);
    this.temas = { tex: t.tex, k: 1 / B };
    this.hale = haleKur(t.hale, U);
    if (this.hale) this.scene.add(this.hale);
    this.baker = null;
  }
  /** kurulduğu andaki hâli: bölge yeniden kullanılırken buraya döner */
  damga() {
    const k = a => a.map(o => ({ o, d: { ...o } })),
      dizi = Object.entries(this).filter(([a, v]) => Array.isArray(v) && !['izg', 'cols', 'boxes', 'anim'].includes(a));
    this.ilk = {
      cocuk: [...this.scene.children],
      anim: this.anim.length,
      isil: this.isilti.L.length,
      cols: k(this.cols),
      boxes: k(this.boxes),
      dizi: dizi.map(([, v]) => [v, [...v]]),
      ad: null,
    };
    this.ilk.ad = Object.fromEntries(Object.entries(this).filter(([a]) => !['ilk', 'izg'].includes(a)));
  }
  /** çizimden önce: uzaktaki hücrelerin küçük eşyası atlanır, çim yaması bakılan yöne kayar */
  ayikla(cam) {
    if (this.isilti.ag.parent !== this.scene) this.scene.add(this.isilti.ag);
    this.isilti.kare(this.scene);
    const p = cam.position,
      L = this.static.children;
    for (let i = 0; i < L.length; i++) {
      const g = L[i].geometry,
        u = g?.userData.uzakN;
      if (u == null) continue;
      const s = g.boundingSphere,
        d = Math.sqrt((s.center.x - p.x) ** 2 + (s.center.z - p.z) ** 2) - s.radius;
      g.setDrawRange(0, d > 34 * Q.far ? u : d > 18 * Q.far ? g.userData.golgeN : Infinity);
    }
    const c = U.uCim.value,
      e = cam.matrixWorld.elements,
      m = Math.sqrt(e[8] * e[8] + e[10] * e[10]) || 1,
      k = this.arena ? 0 : [4, 5, 7, 9][Q.grass] || 0,
      o = this.arena ? MERKEZ : this.odak;
    c.set(o.x - (e[8] / m) * k, o.z - (e[10] / m) * k, p.x, p.z);
  }
  /** gölge haritasının sabit alanı (iç mekân, savaş alanı); açık bölgede yok */
  golgeAlan() {
    const r = this.Z.room;
    if (!r && !this.arena) return null;
    return (this.ga = this.ga || { c: new THREE.Vector3(0, r ? 0 : 0.5, 0), R: r ? Math.max(r.w || 2 * r.R, r.d || 2 * r.R) * 0.5 + 3 : 14 });
  }
  /** iç mekân: arazi, gökyüzü ve su yok; ışık önden ve tavandan gelir */
  indoor(Z) {
    this.static = new THREE.Group();
    this.scene.add(this.static);
    this.baker = new Baker(40);
    Z.build(this);
    this.pisir(Math.max(Z.room.w || 2 * Z.room.R, Z.room.d || 2 * Z.room.R) + 8);
    this.scene.background = new THREE.Color(Z.bg || '#1b1330');
    const l = Z.light;
    this.sun = new THREE.DirectionalLight(l.c, l.i);
    this.sunDir = new THREE.Vector3(...l.sun).normalize();
    this.scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight(l.sky, l.gr, l.hi);
    this.scene.add(this.hemi);
  }
  /** ateş ya da kandil parıltısı */
  glow(x, y, z, c = '#ffb04a', s = 2.4, k = 1) {
    const g = this.isilti.ekle(c, s);
    g.position.set(x, y, z);
    this.scene.add(g);
    if (this.baker) this.isik.push([x, y - (this.Z.indoor ? 0 : this.T.h(x, z)), z, c, (s / 2.4) * k]);
    const o = 0.5 * k;
    g.material.opacity = o;
    this.anim.push(t => {
      g.material.opacity = o * (1 + S(t * 7 + x * 3) * 0.1 + S(t * 11 + z) * 0.07);
    });
    return g;
  }
  /** duvar içinde su yüzeyi (akvaryum, havuz) */
  sheet(x, y, z, w, d, c = '#5fdbe8', a = 0.55) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false }),
    );
    m.position.set(x, y, z);
    m.renderOrder = 2;
    this.scene.add(m);
    this.anim.push(t => {
      m.position.y = y + S(t * 1.3) * 0.015;
    });
    return m;
  }
  v(x, y, z) {
    return new THREE.Vector3(x, y, z);
  }
  glass(x, y, z, w, h, d, c = '#8fe6f4', a = 0.2) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: a, depthWrite: false }));
    m.position.set(x, y, z);
    m.renderOrder = 4;
    this.scene.add(m);
    return m;
  }
  // --- yerleştirme ---
  put(g, x, z, o = {}) {
    if (this.alan && this.alan(x, z)) return;
    if (o.col && this.Z.doors) for (const k of this.Z.doors) if (Math.hypot(k.x + k.nx * 1.1 - x, k.z + k.nz * 1.1 - z) < 0.6 + o.col * (o.s || 1)) return;
    const y = o.y ?? this.T.h(x, z) + (o.dy || 0),
      s = o.s || 1;
    const M = new THREE.Matrix4().compose(
      new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ')),
      new THREE.Vector3(s, s, s),
    );
    this.baker.add(g, M, y - (this.Z.indoor ? 0 : this.T.h(x, z)));
    if (g.cit) (this.citler = this.citler || []).push({ x, z, ry: o.ry || 0, L: g.cit * s });
    if (o.col) this.collide(x, z, o.col * s);
    if (o.box) this.boxes.push({ x, z, w: (o.box[0] / 2) * s, d: (o.box[1] / 2) * s, c: C(o.ry || 0), s: S(o.ry || 0) });
  }
  mesh(g, x, y, z) {
    const m = new THREE.Mesh(g.build(), SM);
    m.position.set(x, y, z);
    m.castShadow = true;
    this.scene.add(m);
    return m;
  }
  collide(x, z, r) {
    const c = { x, z, r };
    this.cols.push(c);
    this.izs = -1;
    return c;
  }
  uncollide(c) {
    const i = this.cols.indexOf(c);
    if (i >= 0) this.cols.splice(i, 1);
    this.izs = -1;
  }
  free(x, z, m = 1.2) {
    for (const s of this.sand) if (Math.hypot(x - s[0], z - s[1]) < 1.9 + m) return false;
    for (const s of this.rez || []) if (Math.hypot(x - s[0], z - s[1]) < s[2] + m * 0.5) return false;
    for (const c of this.cols) if (Math.hypot(x - c.x, z - c.z) < c.r + m) return false;
    for (const b of this.boxes) {
      const dx = x - b.x,
        dz = z - b.z,
        u = dx * b.c - dz * b.s,
        w = dx * b.s + dz * b.c;
      if (Math.abs(u) < b.w + m && Math.abs(w) < b.d + m) return false;
    }
    const Z = this.Z;
    if (Z.shrine && Math.hypot(x - Z.shrine.x, z - Z.shrine.z) < 3.5 + m) return false;
    if (Z.tower && Math.hypot(x - Z.tower.x, z - Z.tower.z) < 5 + m) return false;
    return true;
  }
  scatter(n, f, o = {}) {
    const r = this.rnd,
      R = o.r1 || 40;
    let t = 0;
    for (let i = 0; i < n && t < n * 14; t++) {
      const x = (r() * 2 - 1) * R,
        z = (r() * 2 - 1) * R;
      if (o.r0 && Math.hypot(x, z) < o.r0) continue;
      if (this.T.pd(x, z) < (o.pd ?? 1.5)) continue;
      const h = this.T.h(x, z);
      if (h < (o.minY ?? (this.Z.water && suIci(this.Z.water, x, z) ? this.Z.water.y + 0.5 : -9))) continue;
      if (this.T.slope(x, z) > (o.slope ?? 0.7)) continue;
      if (!this.free(x, z, o.avoid ?? 1) || this.alan?.(x, z, 0.8)) continue;
      f(x, z, r);
      i++;
    }
  }
  ring(n, r0, r1, f) {
    const r = this.rnd;
    for (let i = 0; i < n; i++) {
      const a = ((i + r() * 0.7) / n) * 6.283,
        q = r0 + r() * (r1 - r0),
        m = Math.max(Math.abs(S(a)), Math.abs(C(a))),
        x = (S(a) * q) / m,
        z = (C(a) * q) / m;
      if (Math.abs(x) > this.T.off - 1 || Math.abs(z) > this.T.off - 1) continue;
      if (this.T.pd(x, z) < 3.2 || this.alan?.(x, z, 0.6)) continue;
      if (this.Z.water && suIci(this.Z.water, x, z) && this.T.h(x, z) < this.Z.water.y + 0.4) continue;
      f(x, z, r);
    }
  }
  mill(x, z, ry) {
    this.put(P.millBody(), x, z, { ry, col: 2.3 });
    const y = this.T.h(x, z),
      m = this.mesh(P.millBlades(), x + S(ry) * 2.3, y + 4.75, z + C(ry) * 2.3);
    m.rotation.y = ry;
    m.rotation.order = 'YXZ';
    const M = { x, z, on: true, mesh: m, sp: 1 };
    (this.mills = this.mills || []).push(M);
    this.anim.push((t, dt) => {
      M.sp = lerp(M.sp, M.on ? 1 : 0.0, dt * 0.8);
      m.rotation.z += dt * 0.9 * M.sp;
    });
  }
  pool(x, z, s) {
    const y = this.T.h(x, z) + 0.16;
    this.put(P.travPool(2.2), x, z, { y, s });
  }
  cave(x, z, ry = 0) {
    const g = new Geo();
    for (let i = 0; i < 9; i++) {
      const a = -1.75 + (i / 8) * 3.5;
      g.blob(S(a) * 3.1, 1.2 + C(a) * 2.4, 0, [1.25, 1.2, 1.4], this.Z.dark ? '#524a86' : '#d99f7c', {
        c2: this.Z.dark ? '#2f2856' : '#9a6a5c',
        am: 0.28,
        flat: 1,
        seed: i * 3,
        seg: 9,
      });
    }
    g.box(0, -0.5, -0.7, 5.4, 4.2, 0.3, '#120d22', { em: 1 });
    this.put(g, x, z, { ry });
  }
  floatBalloon(x, y, z, k) {
    const cs = [
      ['#ff6b5e', '#fff4dc', '#58c4d6', '#ffd15c'],
      ['#8f5fb0', '#ffd15c', '#ff8f5a', '#fff4dc'],
      ['#3f8fc0', '#fff4dc', '#e2574c', '#ffd15c'],
      ['#5fb87a', '#fff4dc', '#ffb03f', '#ffffff'],
    ][k % 4];
    const m = this.mesh(P.balloon(cs), x, y, z);
    m.castShadow = false;
    this.anim.push(t => {
      m.position.y = y + S(t * 0.3 + k * 2) * 1.2;
      m.position.x = x + S(t * 0.08 + k) * 5;
      m.rotation.y = t * 0.06 + k;
    });
  }
  snow() {
    const n = 420,
      p = new Float32Array(n * 3),
      r = rng(4);
    for (let i = 0; i < n * 3; i++) p[i] = r();
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: { uTime: U.uTime, uC: { value: new THREE.Vector3() }, uS: { value: 1 } },
      vertexShader:
        'uniform float uTime,uS; uniform vec3 uC; varying float a; void main(){ vec3 q=position*vec3(26.,15.,26.); q.y-=uTime*(1.1+position.x*.8); q.x+=sin(uTime*.7+position.z*20.)*.7+uTime*.5; q=mod(q-uC,vec3(26.,15.,26.))-vec3(13.,7.5,13.)+uC; vec4 v=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*v; gl_PointSize=uS*(.07+position.y*.07)/-v.z; a=smoothstep(.8,3.,-v.z); }',
      fragmentShader: 'varying float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(1.,1.,1.,smoothstep(.5,.15,d)*.9*a); }',
    });
    const pt = new THREE.Points(g, m);
    pt.frustumCulled = false;
    pt.renderOrder = 5;
    this.scene.add(pt);
    this.snowU = m.uniforms;
  }
  // --- fizik ---
  /** noktadaki su yüzünün kotu; su yoksa çok aşağısı (göl bölgenin yalnız bir köşesinde olabilir) */
  suKotu(x, z) {
    const w = this.Z.water;
    return w && suIci(w, x, z) ? w.y : -1e9;
  }
  /** su derinliği (kara için eksi) */
  depth(x, z) {
    const w = this.Z.water;
    return w && suIci(w, x, z) && Math.abs(x) < this.T.off - 1 && Math.abs(z) < this.T.off - 1 ? w.y - this.T.h(x, z) : -9;
  }
  height(x, z) {
    let h = this.T.h(x, z);
    /* eğimli şerit üstünde mi (ek yerlerindeki küçük basamağa izin) */ this.rampa = false;
    /* açık deniz: kayık suyun yüzünde; suGec: süzülen binek */ if (this.Z.deniz) return Math.max(h, this.Z.water.y);
    if (this.suGec && this.Z.water && suIci(this.Z.water, x, z)) h = Math.max(h, this.Z.water.y);
    if (this.bridge) h = this.serit(this.bridge, x, z, h);
    if (this.pier) h = this.serit(this.pier, x, z, h);
    const D = this.decks;
    for (let i = 0; i < D.length; i++) if (D[i]) h = this.serit(D[i], x, z, h);
    return h;
  }
  /** köprü, iskele, basamak: noktadaki yüksekliği h ile karşılaştırır */
  serit(b, x, z, h) {
    const dx = x - b.x,
      dz = z - b.z;
    if (b.ry !== undefined) {
      const m = b.L + b.w + 1;
      if (dx * dx + dz * dz > m * m) return h;
      const c = C(b.ry),
        s = S(b.ry),
        w = dx * c - dz * s,
        u = dx * s + dz * c;
      if (u > -0.4 && u < b.L && Math.abs(w) < b.w / 2) {
        const y = b.y1 === undefined ? b.y : lerp(b.y, b.y1, u / b.L);
        if (y > h) {
          h = y;
          this.rampa = b.y1 !== undefined;
        }
      }
    } else {
      const u = b.ns ? dz : dx,
        w = b.ns ? dx : dz;
      if (Math.abs(u) < b.L / 2 && Math.abs(w) < b.w / 2 - 0.1) h = Math.max(h, b.y + 1.5 * S(Math.PI * (u / b.L + 0.5)) * 0.9 + 0.12);
    }
    return h;
  }
  walkable(x, z, y) {
    const q = this.Z.room;
    if (q) {
      if (z > q.d / 2 - 0.4) return Math.abs(x) < 0.66 && z < q.d / 2 + 2;
      return q.R ? Math.sqrt(x * x + z * z) < q.R - 0.3 : Math.abs(x) < q.w / 2 - 0.3 && z > -q.d / 2 + 0.3;
    }
    const o = this.T.off - 2;
    if (Math.abs(x) > o || Math.abs(z) > o) return false;
    const h = this.height(x, z);
    if (this.Z.deniz) return this.depth(x, z) > 0.45;
    if (this.Z.water && !this.suGec && h < this.Z.water.y - 0.42 && suIci(this.Z.water, x, z)) return false;
    if (h - y > 0.55) return false;
    return true;
  }
  /** noktanın hücresindeki engeller {c: yuvarlak, b: kutu}; sıraları asıl listelerdeki gibidir */
  hucre(x, z) {
    if (this.izs !== this.cols.length || this.izb !== this.boxes.length) this.izgara();
    const k = (((x + 256) / HUC) | 0) * 128 + (((z + 256) / HUC) | 0);
    return this.izg[k] || (this.izg[k] = this.hucKur(k));
  }
  izgara() {
    const L = this.cols,
      B = this.boxes;
    this.izg = [];
    this.izs = L.length;
    this.izb = B.length;
    const y = (this.izy = new Float64Array(L.length * 2));
    this.izo = [...L];
    for (let i = 0; i < L.length; i++) {
      L[i].sr = i;
      y[i * 2] = L[i].x;
      y[i * 2 + 1] = L[i].z;
    }
    for (let i = 0; i < B.length; i++) B[i].sr = i;
  }
  hucKur(k) {
    const x0 = ((k / 128) | 0) * HUC - 256,
      z0 = (k % 128) * HUC - 256,
      var_ = (x, z, r) => {
        const dx = x < x0 ? x0 - x : x > x0 + HUC ? x - x0 - HUC : 0,
          dz = z < z0 ? z0 - z : z > z0 + HUC ? z - z0 - HUC : 0;
        return dx * dx + dz * dz < r * r;
      };
    return {
      k,
      c: this.cols.filter(c => c.oynak || var_(c.x, c.z, c.r + PAY + 0.4)),
      b: this.boxes.filter(b => var_(b.x, b.z, Math.sqrt((b.w + PAY) ** 2 + (b.d + PAY) ** 2))),
    };
  }
  /** kare başı: yeri değişen engeller (yürüyen kişiler) artık her hücrede sayılır */
  izBak() {
    const L = this.cols;
    if (this.izs !== L.length || this.izb !== this.boxes.length) return;
    const y = this.izy,
      o = this.izo;
    for (let i = 0; i < L.length; i++) {
      const c = L[i];
      if (c !== o[i]) this.izs = -1;
      else if (!c.oynak && (c.x !== y[i * 2] || c.z !== y[i * 2 + 1])) {
        c.oynak = 1;
        this.izs = -1;
      }
    }
  }
  adimOlur(p, x, z) {
    if (!this.walkable(x, z, p.y)) return false;
    const dx = x - p.x,
      dz = z - p.z,
      L = Math.sqrt(dx * dx + dz * dz),
      h = this.height(x, z) - p.y;
    const e = h / (L + 1e-6);
    // uçurum kenarı: aşağı adım da engel; duvar dibindeki alçak set değil (0,7 m önde ne kadar aşağı iniyor)
    // zaten yamaçtaysa (arkası dik yükseliyorsa) aşağı kayabilir: arada sıkışıp kalmaz
    if (h <= 0)
      return !(
        this.Z.ucurum &&
        h < -0.12 &&
        e < -1.8 &&
        this.height(p.x + (dx / L) * 0.7, p.z + (dz / L) * 0.7) - p.y < -0.95 &&
        this.height(p.x - (dx / L) * 0.4, p.z - (dz / L) * 0.4) - p.y < 0.5
      );
    if (e < 1.35 || (this.rampa && h < 0.35) || (e < 1.9 && !this.Z.room && this.T.pd(x, z) < 1)) return true; // geçit yolları dik olsa da çıkılır
    // alçak basamak: önü düzse üstüne çıkılır (dik yamaçta takılmaya devam eder)
    return h < 0.4 && L > 1e-4 && this.height(p.x + (dx / L) * 0.4, p.z + (dz / L) * 0.4) - p.y < 0.4;
  }
  move(p, dx, dz, r = 0.32) {
    // kayarak hareket
    let x = p.x + dx,
      z = p.z + dz;
    if (!this.adimOlur(p, x, z)) {
      if (this.adimOlur(p, p.x + dx, p.z)) z = p.z;
      else if (this.adimOlur(p, p.x, p.z + dz)) x = p.x;
      else return false;
    }
    const x0 = x,
      z0 = z,
      ince = r < PAY;
    let H = ince ? this.hucre(x, z) : { c: this.cols, b: this.boxes, k: -1 };
    for (let k = 0; k < 2; k++) {
      // itilince başka hücreye geçilirse o hücrenin listesinde kaldığı sıradan sürer
      let L = H.c;
      for (let i = 0; i < L.length; i++) {
        const c = L[i],
          ex = x - c.x,
          ez = z - c.z,
          m = c.r + r,
          d2 = ex * ex + ez * ez;
        if (m <= 0 || d2 >= m * m) continue; // m <= 0: kapatılmış engel (binekle atlanan çit)
        const d = Math.sqrt(d2);
        if (d < 1e-4) x += m;
        else {
          x = c.x + (ex / d) * m;
          z = c.z + (ez / d) * m;
        }
        if (ince) {
          const Y = this.hucre(x, z);
          if (Y !== H) {
            H = Y;
            L = H.c;
            for (i = 0; i < L.length && L[i].sr <= c.sr; i++);
            i--;
          }
        }
      }
      L = H.b;
      for (let i = 0; i < L.length; i++) {
        const b = L[i],
          ex = x - b.x,
          ez = z - b.z,
          W = b.w + r,
          D = b.d + r;
        let u = ex * b.c - ez * b.s,
          w = ex * b.s + ez * b.c;
        if (Math.abs(u) >= W || Math.abs(w) >= D) continue;
        if (W - Math.abs(u) < D - Math.abs(w)) u = Math.sign(u) * W;
        else w = Math.sign(w) * D;
        x = b.x + u * b.c + w * b.s;
        z = b.z - u * b.s + w * b.c;
        if (ince) {
          const Y = this.hucre(x, z);
          if (Y !== H) {
            H = Y;
            L = H.b;
            for (i = 0; i < L.length && L[i].sr <= b.sr; i++);
            i--;
          }
        }
      }
    }
    if (!this.walkable(x, z, p.y + 0.2)) return false;
    const up = this.height(x, z) - p.y; // engelin ittiği yer dik yamaçsa oraya çıkılmaz
    if (up > 0.3 && (x !== x0 || z !== z0) && !this.rampa && up > Math.sqrt((x - p.x) * (x - p.x) + (z - p.z) * (z - p.z)) * 1.9) return false;
    p.x = x;
    p.z = z;
    p.y = this.height(x, z);
    return true;
  }
  // --- atmosfer ---
  apply() {
    const Z = this.Z,
      f = Z.fog,
      l = Z.light,
      s = Z.sky;
    U.uSun.value.copy(this.sunDir);
    U.uSunCol.value.set(l.c).multiplyScalar(Math.min(1, l.i / 2.6));
    U.uFogA.value.set(f.a);
    U.uFogB.value.set(f.b);
    this.uzakK = Q.far;
    HAVA.simdi = true;
    havaKare(this, 0, U.uTime.value, this.odak, G0, Q.grass);
    U.uFogP.value.set(f.near * Q.far, f.far * Q.far, f.y, f.h);
    U.uRim.value.set(l.c);
    U.uRimP.value = Z.dark ? 0.7 : 0.42;
    U.uTemas.value = this.temas.tex;
    U.uTemP.value.set(this.temas.k, 0, 1, 0);
    if (this.Z.indoor) {
      this.setLit(true);
      gunUygula(this);
      return;
    }
    const u = this.sky.u;
    u.uTop.value.set(s.top);
    u.uMid.value.set(s.mid);
    u.uLow.value.set(s.low);
    u.uCloud.value.set(s.cc || '#ffffff');
    u.uCloudS.value.set(s.cs || '#bccfe8');
    u.uSP.value.set(s.cloud ?? 0.5, s.stars || 0, s.aurora || 0, s.sun ?? 1);
    this.setLit(this.lit);
    gunUygula(this);
  }
  setLit(on) {
    this.lit = on;
    const w = U.uWave.value;
    if (on || this.arena || this.Z.indoor) w.set(0, 0, 9999, 0);
    else w.set(0, 0, 8, 0.62);
    if (this.towerLamp) {
      this.towerLamp.visible = this.towerGlow.visible = this.beam.visible = on;
    }
  }
  // renk dalgası: feneri yak
  ignite(done) {
    const t = this.Z.tower || { x: 0, z: -30 };
    const w = U.uWave.value;
    w.set(t.x, t.z, 0, 0.62);
    if (this.towerLamp) this.towerLamp.visible = this.towerGlow.visible = this.beam.visible = true;
    this.lit = true;
    this.wave = { r: 0, done };
  }
  // rengi çek: fener sönünce dalga geri kapanır
  darken(d) {
    this.dk = { r: 90, v: 82 / d };
  }
  darkDone() {
    this.dk = null;
    this.wave = null;
    this.setLit(false);
  }
  /** 0 gündüz, 1 gece: parlamanın gücü buna bakar */
  get karanlik() {
    return this.Z.indoor ? 0.18 : this.Z.dark && this.Z.sky?.cloud ? 0.3 : U.uGece.value;
  }
  update(dt, t, focus, cam) {
    havaKare(this, dt, t, focus, cam, Q.grass);
    if (Math.abs(GUN.h - (this.gh ?? 99)) > 0.012) {
      this.gh = GUN.h;
      gunUygula(this);
    }
    U.uTime.value = t;
    U.uPlayer.value.copy(focus);
    this.odak.copy(focus);
    this.izBak();
    for (const a of this.anim) a(t, dt);
    if (this.dk) {
      const t0 = this.Z.tower || { x: 0, z: -30 },
        w = U.uWave.value;
      this.dk.r = Math.max(0.01, this.dk.r - dt * this.dk.v);
      w.set(focus.x * 0.9, focus.z * 0.9, this.dk.r, 0.62);
    } else if (this.wave) {
      const w = U.uWave.value;
      this.wave.r += dt * (6 + this.wave.r * 0.55);
      w.z = this.wave.r;
      if (this.wave.r > 170) {
        w.set(0, 0, 9999, 0);
        const d = this.wave.done;
        this.wave = null;
        d && d();
      }
    } else if (!this.lit && !this.arena) {
      U.uWave.value.x = focus.x;
      U.uWave.value.y = focus.z;
    }
    if (this.beam) this.beam.rotation.y = t * 0.5;
    if (this.towerGlow) this.towerGlow.material.opacity = 0.75 + S(t * 3) * 0.08;
    if (this.sky) this.sky.position.set(0, 0, 0);
    if (this.mount && !this.arena) this.mount.position.set(focus.x * 0.35, 0, focus.z * 0.35);
    if (this.snowU) {
      this.snowU.uC.value.copy(focus);
      this.snowU.uS.value = innerHeight * Math.min(devicePixelRatio, Q.dpr);
    }
    this.sun.position.copy(this.sunDir).multiplyScalar(42).add(this.sun.target.position);
    const lamp = this.Z.lamp;
    if (this.ates) U.uLamp.value.set(this.ates[0], this.ates[1], this.ates[2], this.ates[3] * (1 + S(t * 7) * 0.05 + S(t * 12.3) * 0.03));
    else if (this.Z.indoor) {
      const q = this.Z.lampAt || [0, 2.6, 0, 9];
      U.uLamp.value.set(q[0], q[1], q[2], q[3] * (1 + S(t * 5) * 0.012));
    } else if (lamp && !this.arena) {
      U.uLamp.value.set(focus.x, focus.y + 1.3, focus.z, lamp);
    } else if (this.Z.dark) U.uLamp.value.set(0, 4, 3, 16);
    else {
      const g = GUN.g * gunK(this.Z);
      if (g > 0.02) this.arena ? U.uLamp.value.set(0, 3.4, 2, 13 * g) : U.uLamp.value.set(focus.x, focus.y + 1.3, focus.z, 7 * g);
      else U.uLamp.value.w = 0;
    }
  }
  /** bölgeden çıkıldı: eklenenler sökülür, kurulu hâli bir süre saklanır */
  dispose() {
    const I = this.ilk,
      ek = this.scene.children.filter(o => !I.cocuk.includes(o));
    for (const o of ek) {
      this.scene.remove(o);
      sok(o);
    }
    if (!Q.depo || I.cocuk.some(o => o.parent !== this.scene)) return this.yoket();
    this.anim.length = I.anim;
    for (const a of ['cols', 'boxes']) {
      const L = this[a];
      L.length = 0;
      for (const { o, d } of I[a]) {
        for (const k in o) if (!(k in d)) delete o[k];
        L.push(Object.assign(o, d));
      }
    }
    for (const [v, k] of I.dizi) v.splice(0, v.length, ...k);
    this.isilti.L.length = I.isil;
    for (const k of Object.keys(this)) if (!(k in I.ad) && k !== 'ilk') delete this[k];
    Object.assign(this, I.ad);
    this.izg = [];
    this.izs = -1;
    const k = this.id + (this.arena ? '*' : '');
    DEPO.get(k)?.yoket();
    DEPO.delete(k);
    DEPO.set(k, this);
    World.bosalt(Math.min(EN_COK, Q.depo));
  }
  /** belleği bırakır */
  yoket() {
    sok(this.scene);
    this.temas.tex.dispose();
    this.T.gtex?.dispose();
    this.T.htex?.dispose();
  }
}
const sok = k =>
  k.traverse(o => {
    if (o.userData.hava) return;
    if (o.isMesh || o.isPoints || o.isSprite) {
      if (o.geometry && !o.isSprite && !o.userData.keep && !o.isSkinnedMesh) o.geometry.dispose();
      if (o.material && o.material !== SM && !Array.isArray(o.material)) o.material.dispose();
    }
  });
