// Bölge sahnesi: araziyi kurar, eşyaları hücrelere pişirir, çarpışma, ışık, atmosfer
import * as THREE from 'three';
import { toon, U } from '../gfx/materials.js';
import { Terrain, makeGrass, makeWater, makeSky, makeMountains } from './env.js';
import { ZONES, ARENAS, suArena } from './zones.js';
import * as P from './props.js';
import { rng, Geo, ss, lerp } from './kit.js';
import { PLACES } from '../data/places.js';
import { glowSprite } from '../gfx/fx.js';
import { GUN, gunUygula, gunK } from './gun.js';
const S = Math.sin,
  C = Math.cos;
const statMat = () => toon({ attr: 'acol', sway: 'aux', key: 'stat', extraF: YAKIN });
let SM = null;
/** kameranın dibine giren dal, flama ve direkler noktalanarak saydamlaşır */
const YAKIN =
  '{ float nd=distance(cameraPosition,vWP); if(nd<3.4){ float t=smoothstep(1.5,3.4,nd), b=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))); if(b>=t) discard; } }';
export const Q = { grass: 9000, shadow: 1536, far: 1, dpr: 2 };
class Baker {
  // hücrelere ayrılmış birleşik ağlar
  constructor(cell = 24) {
    this.cell = cell;
    this.m = new Map();
  }
  add(g, M) {
    const e = M.elements,
      k = Math.round(e[12] / this.cell) + ',' + Math.round(e[14] / this.cell);
    let a = this.m.get(k);
    if (!a) this.m.set(k, (a = []));
    a.push([g, M]);
  }
  build(group) {
    const nm = new THREE.Matrix3();
    for (const list of this.m.values()) {
      let nv = 0,
        ni = 0;
      for (const [g] of list) {
        nv += g.nv;
        ni += g.i.length;
      }
      const p = new Float32Array(nv * 3),
        n = new Int8Array(nv * 4),
        c = new Uint8Array(nv * 4),
        a = new Uint8Array(nv * 4),
        ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni);
      let v = 0,
        q = 0;
      for (const [g, M] of list) {
        const e = M.elements;
        nm.getNormalMatrix(M);
        const R = nm.elements,
          N = g.nv;
        for (let i = 0; i < N; i++) {
          const x = g.p[i * 3],
            y = g.p[i * 3 + 1],
            z = g.p[i * 3 + 2],
            o = (v + i) * 3,
            w = (v + i) * 4;
          p[o] = e[0] * x + e[4] * y + e[8] * z + e[12];
          p[o + 1] = e[1] * x + e[5] * y + e[9] * z + e[13];
          p[o + 2] = e[2] * x + e[6] * y + e[10] * z + e[14];
          const a1 = g.n[i * 3],
            b = g.n[i * 3 + 1],
            d = g.n[i * 3 + 2];
          let X = R[0] * a1 + R[3] * b + R[6] * d,
            Y = R[1] * a1 + R[4] * b + R[7] * d,
            Z = R[2] * a1 + R[5] * b + R[8] * d;
          const l = 127 / (Math.hypot(X, Y, Z) || 1);
          n[w] = X * l;
          n[w + 1] = Y * l;
          n[w + 2] = Z * l;
          for (let k = 0; k < 4; k++) {
            const cv = g.c[i * 4 + k] * 255,
              av = g.a[i * 4 + k] * 255;
            c[w + k] = cv > 255 ? 255 : cv < 0 ? 0 : cv;
            a[w + k] = av > 255 ? 255 : av < 0 ? 0 : av;
          }
        }
        for (let i = 0; i < g.i.length; i++) ix[q + i] = v + g.i[i];
        v += N;
        q += g.i.length;
      }
      const G = new THREE.BufferGeometry();
      G.setAttribute('position', new THREE.BufferAttribute(p, 3));
      G.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(n, 4), 3, 0, true));
      G.setAttribute('acol', new THREE.BufferAttribute(c, 4, true));
      G.setAttribute('aux', new THREE.BufferAttribute(a, 4, true));
      G.setIndex(new THREE.BufferAttribute(ix, 1));
      G.computeBoundingSphere();
      const m = new THREE.Mesh(G, SM);
      m.castShadow = m.receiveShadow = true;
      group.add(m);
    }
    this.m.clear();
  }
}
function beamGeo() {
  const g = new THREE.ConeGeometry(2.6, 26, 20, 8, true).translate(0, -13, 0).rotateX(-Math.PI / 2),
    p = g.attributes.position,
    c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) {
    const k = Math.max(0, 1 - Math.abs(p.getZ(i)) / 26) ** 1.6;
    c.fill(k, i * 3, i * 3 + 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  return g;
}
/** yerel göl: su yalnızca [x, z, yarıçap] içinde */
const suIci = (w, x, z) => !w.at || Math.hypot(x - w.at[0], z - w.at[1]) < w.at[2];
export class World {
  constructor(id, { arena = false, lit = true } = {}) {
    SM = SM || statMat();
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
      this.towerGlow = glowSprite('#ffd98a', 9);
      this.towerGlow.position.copy(this.towerLamp.position);
      this.scene.add(this.towerGlow);
      const bm = new THREE.Mesh(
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
      this.beam = new THREE.Group();
      this.beam.add(bm, bm.clone());
      this.beam.children[1].rotation.y = Math.PI;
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
      const gl = glowSprite('#ffc46a', 3.4);
      gl.position.set(Z.shrine.x, y + 1.72, Z.shrine.z);
      this.scene.add(gl);
      this.anim.push(t => {
        fl.scale.set(1 + S(t * 9) * 0.08, 1 + S(t * 7.3) * 0.14, 1 + C(t * 8.1) * 0.08);
        gl.material.opacity = 0.55 + S(t * 5) * 0.08;
      });
    }
    this.baker.build(this.static);
    if (Q.grass && (Z.grassH ?? 1) > 0) {
      this.grass = makeGrass(this.T, Z, arena ? Math.round(Q.grass * 0.8) : Q.grass, arena ? 15 : 22);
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
    this.sun.castShadow = Q.shadow > 0;
    const sc = this.sun.shadow;
    sc.mapSize.set(Q.shadow, Q.shadow);
    const R = arena ? 13 : 20;
    Object.assign(sc.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 90 });
    sc.bias = -0.0006;
    sc.normalBias = 0.045;
    sc.radius = 2.5;
    this.scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight(l.sky, l.gr, l.hi);
    this.scene.add(this.hemi);
  }
  /** iç mekân: arazi, gökyüzü ve su yok; ışık önden ve tavandan gelir */
  indoor(Z) {
    this.static = new THREE.Group();
    this.scene.add(this.static);
    this.baker = new Baker(40);
    Z.build(this);
    this.baker.build(this.static);
    this.scene.background = new THREE.Color(Z.bg || '#1b1330');
    const l = Z.light;
    this.sun = new THREE.DirectionalLight(l.c, l.i);
    this.sunDir = new THREE.Vector3(...l.sun).normalize();
    this.sun.castShadow = Q.shadow > 0;
    const sc = this.sun.shadow,
      R = Math.max(Z.room.w, Z.room.d) * 0.5 + 3;
    sc.mapSize.set(Math.min(1024, Q.shadow || 512), Math.min(1024, Q.shadow || 512));
    Object.assign(sc.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 60 });
    sc.bias = -0.0006;
    sc.normalBias = 0.04;
    sc.radius = 3;
    this.scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight(l.sky, l.gr, l.hi);
    this.scene.add(this.hemi);
  }
  /** ateş ya da kandil parıltısı */
  glow(x, y, z, c = '#ffb04a', s = 2.4, k = 1) {
    const g = glowSprite(c, s);
    g.position.set(x, y, z);
    this.scene.add(g);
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
    this.baker.add(g, M);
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
    return c;
  }
  uncollide(c) {
    const i = this.cols.indexOf(c);
    if (i >= 0) this.cols.splice(i, 1);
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
    for (const b of [this.bridge, this.pier, ...this.decks])
      if (b) {
        let u, w;
        if (b.ry !== undefined) {
          const c = C(b.ry),
            s = S(b.ry),
            dx = x - b.x,
            dz = z - b.z;
          w = dx * c - dz * s;
          u = dx * s + dz * c;
          if (u > -0.4 && u < b.L && Math.abs(w) < b.w / 2) {
            const y = b.y1 === undefined ? b.y : lerp(b.y, b.y1, u / b.L);
            if (y > h) {
              h = y;
              this.rampa = b.y1 !== undefined;
            }
          }
        } else {
          u = b.ns ? z - b.z : x - b.x;
          w = b.ns ? x - b.x : z - b.z;
          if (Math.abs(u) < b.L / 2 && Math.abs(w) < b.w / 2 - 0.1) h = Math.max(h, b.y + 1.5 * S(Math.PI * (u / b.L + 0.5)) * 0.9 + 0.12);
        }
      }
    return h;
  }
  walkable(x, z, y) {
    const q = this.Z.room;
    if (q) {
      if (z > q.d / 2 - 0.4) return Math.abs(x) < 0.66 && z < q.d / 2 + 2;
      return q.R ? Math.hypot(x, z) < q.R - 0.3 : Math.abs(x) < q.w / 2 - 0.3 && z > -q.d / 2 + 0.3;
    }
    const o = this.T.off - 2;
    if (Math.abs(x) > o || Math.abs(z) > o) return false;
    const h = this.height(x, z);
    if (this.Z.deniz) return this.depth(x, z) > 0.45;
    if (this.Z.water && !this.suGec && h < this.Z.water.y - 0.42 && suIci(this.Z.water, x, z)) return false;
    if (h - y > 0.55) return false;
    return true;
  }
  move(p, dx, dz, r = 0.32) {
    // kayarak hareket
    const tryM = (x, z) => {
      if (!this.walkable(x, z, p.y)) return false;
      const L = Math.hypot(x - p.x, z - p.z),
        h = this.height(x, z) - p.y;
      const e = h / (L + 1e-6);
      // uçurum kenarı: aşağı adım da engel; duvar dibindeki alçak set değil (0,7 m önde ne kadar aşağı iniyor)
      if (h <= 0) return !(this.Z.ucurum && h < -0.12 && e < -1.8 && this.height(p.x + ((x - p.x) / L) * 0.7, p.z + ((z - p.z) / L) * 0.7) - p.y < -0.95);
      if (e < 1.35 || (this.rampa && h < 0.35) || (e < 1.9 && !this.Z.room && this.T.pd(x, z) < 1)) return true; // geçit yolları dik olsa da çıkılır
      // alçak basamak: önü düzse üstüne çıkılır (dik yamaçta takılmaya devam eder)
      return h < 0.4 && L > 1e-4 && this.height(p.x + ((x - p.x) / L) * 0.4, p.z + ((z - p.z) / L) * 0.4) - p.y < 0.4;
    };
    let x = p.x + dx,
      z = p.z + dz;
    if (!tryM(x, z)) {
      if (tryM(p.x + dx, p.z)) z = p.z;
      else if (tryM(p.x, p.z + dz)) x = p.x;
      else return false;
    }
    const x0 = x,
      z0 = z;
    for (let k = 0; k < 2; k++) {
      for (const c of this.cols) {
        const ex = x - c.x,
          ez = z - c.z,
          d = Math.hypot(ex, ez),
          m = c.r + r;
        if (d < m) {
          if (d < 1e-4) {
            x += m;
            continue;
          }
          x = c.x + (ex / d) * m;
          z = c.z + (ez / d) * m;
        }
      }
      for (const b of this.boxes) {
        const ex = x - b.x,
          ez = z - b.z;
        let u = ex * b.c - ez * b.s,
          w = ex * b.s + ez * b.c;
        const W = b.w + r,
          D = b.d + r;
        if (Math.abs(u) < W && Math.abs(w) < D) {
          if (W - Math.abs(u) < D - Math.abs(w)) u = Math.sign(u) * W;
          else w = Math.sign(w) * D;
          x = b.x + u * b.c + w * b.s;
          z = b.z - u * b.s + w * b.c;
        }
      }
    }
    if (!this.walkable(x, z, p.y + 0.2)) return false;
    const up = this.height(x, z) - p.y; // engelin ittiği yer dik yamaçsa oraya çıkılmaz
    if (up > 0.3 && (x !== x0 || z !== z0) && !this.rampa && up > Math.hypot(x - p.x, z - p.z) * 1.9) return false;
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
    U.uFogP.value.set(f.near * Q.far, f.far * Q.far, f.y, f.h);
    U.uRim.value.set(l.c);
    U.uRimP.value = Z.dark ? 0.7 : 0.42;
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
  update(dt, t, focus, cam) {
    if (Math.abs(GUN.h - (this.gh ?? 99)) > 0.012) {
      this.gh = GUN.h;
      gunUygula(this);
    }
    U.uTime.value = t;
    U.uPlayer.value.copy(focus);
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
    const s = this.sun,
      k = 40 / Math.max(512, Q.shadow),
      fx = Math.round(focus.x / k) * k,
      fz = Math.round(focus.z / k) * k;
    if (this.Z.indoor) s.target.position.set(0, 0, 0);
    else s.target.position.set(fx, focus.y, fz);
    s.position.copy(this.sunDir).multiplyScalar(42).add(s.target.position);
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
  dispose() {
    this.scene.traverse(o => {
      if (o.isMesh || o.isPoints || o.isSprite) {
        if (o.geometry && !o.isSprite && !o.userData.keep && !o.isSkinnedMesh) o.geometry.dispose();
        if (o.material && o.material !== SM && !Array.isArray(o.material)) o.material.dispose();
      }
      if (o.isLight && o.shadow?.map) o.shadow.map.dispose();
    });
    this.T.gtex?.dispose();
    this.T.htex?.dispose();
  }
}
