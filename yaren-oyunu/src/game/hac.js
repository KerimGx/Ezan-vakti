// Mekke'nin hayatı: tavaf eden, sa'y yapan, oturan hacılar; namazda hep birlikte saf tutarlar
import * as THREE from 'three';
import { damp, dampA } from '../core.js';
import { Geo, rng } from '../world/kit.js';
import { Actor } from '../gfx/models.js';
import { toon } from '../gfx/materials.js';
import { KARE } from '../gfx/kare.js';
import { Q } from '../world/world.js';
import { KB, HACER, enYakin, IMAMYER, SAY, kp, haremde } from '../world/mekke.js';
import { icon } from '../ui/dom.js';
import { toast } from '../ui/hud.js';
import { fl, set } from './state.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  hyp = Math.hypot;
// ---------- sade hacı heykelcikleri (kalabalık için; hepsi kodla) ----------
const TIP = [
  { ten: '#f1c6a0', sac: '#5a3d2c' },
  { ten: '#cf9870', sac: '#2b1d18' },
  { ten: '#7d533b', sac: '#1c1412' },
  { k: 1, ten: '#f1c6a0', c: '#e9dcc4', e: '#fbf5ea' },
  { k: 1, ten: '#cf9870', c: '#2f6f63', e: '#e9f1ea' },
  { k: 1, ten: '#f1c6a0', c: '#3a4a78', e: '#cfd9ee' },
  { k: 1, ten: '#7d533b', c: '#94505f', e: '#f3dcd6' },
];
const BEZ = '#f7f2e8',
  BEZ2 = '#ddd4c4';
function ust(t, poz) {
  const g = new Geo(),
    k = t.k,
    b = { seg: 9, rows: 6, am: 0 },
    B = { seg: 13, rows: 9, am: 0 };
  if (k) {
    g.lathe(
      [
        [0.17, 0],
        [0.2, 0.12],
        [0.2, 0.26],
        [0.12, 0.38],
      ],
      9,
      t.c,
    );
    g.lathe(
      [
        [0.275, 0.15],
        [0.25, 0.27],
        [0.19, 0.4],
        [0.16, 0.46],
      ],
      10,
      t.e,
    );
    g.blob(0, 0.6, -0.01, [0.262, 0.27, 0.255], t.e, B);
    g.blob(0, 0.585, 0.1, [0.17, 0.185, 0.165], t.ten, b);
  } else {
    g.lathe(
      [
        [0.18, 0],
        [0.205, 0.12],
        [0.2, 0.27],
        [0.1, 0.39],
      ],
      9,
      BEZ,
    );
    g.face(
      [
        [-0.16, 0.37, 0.1],
        [-0.19, 0.16, 0.16],
        [0.17, 0.05, 0.2],
        [0.15, 0.2, 0.2],
      ].reverse(),
      BEZ2,
    );
    g.blob(0.13, 0.33, 0.03, [0.1, 0.08, 0.1], t.ten, { ...b, seg: 7 });
    g.rod([0, 0.34, 0], [0, 0.46, 0], 0.07, 0.07, 7, t.ten);
    g.blob(0, 0.6, 0, [0.235, 0.245, 0.23], t.ten, B);
    g.blob(0, 0.632, -0.035, [0.246, 0.247, 0.238], t.sac, { ...B, cut: 0.3 });
    g.blob(0, 0.6, -0.09, [0.238, 0.215, 0.17], t.sac, B);
  }
  for (const s of [-1, 1]) {
    g.blob(s * 0.075, 0.59, k ? 0.262 : 0.222, [0.02, 0.032, 0.012], '#2b2142', { seg: 5, rows: 4, am: 0 });
    const sl = k ? t.c : s > 0 ? t.ten : BEZ,
      el =
        poz === 'yuru'
          ? [s * 0.235, 0.04, 0.03]
          : poz === 'secde'
            ? [s * 0.24, 0.42, 0.26]
            : poz === 'ruku' || poz === 'otur'
              ? [s * 0.15, 0.0, 0.26]
              : [s * 0.04, 0.2, 0.24];
    g.rod([s * 0.17, 0.31, 0], el, 0.062, 0.05, 6, sl);
    g.blob(...el, 0.055, t.ten, { seg: 6, rows: 4, am: 0 });
  }
  return g;
}
function kisi(t, poz) {
  const g = new Geo(),
    k = t.k,
    c = k ? t.c : BEZ,
    u = ust(t, poz);
  if (poz === 'secde' || poz === 'otur') {
    g.blob(0, 0.13, poz === 'otur' ? 0.02 : -0.2, [0.25, 0.17, 0.29], c, { seg: 10, rows: 6, am: 0, cut: -0.75 });
    for (const s of [-1, 1]) g.blob(s * 0.1, 0.05, (poz === 'otur' ? 0.02 : -0.2) - 0.3, [0.06, 0.05, 0.08], k ? c : t.ten, { seg: 6, rows: 4, am: 0 });
    g.add(u, poz === 'otur' ? { y: 0.2 } : { y: 0.33, z: -0.16, rx: 1.86 });
  } else {
    g.lathe(
      k
        ? [
            [0.27, 0.01],
            [0.25, 0.2],
            [0.18, 0.46],
          ]
        : [
            [0.215, 0.05],
            [0.215, 0.22],
            [0.185, 0.46],
          ],
      10,
      c,
    );
    if (!k)
      g.lathe(
        [
          [0.217, 0.05],
          [0.22, 0.09],
        ],
        10,
        BEZ2,
      );
    for (const s of [-1, 1]) g.blob(s * 0.1, 0.035, 0.06, [0.065, 0.04, 0.1], k ? '#4a3a3a' : t.ten, { seg: 6, rows: 4, am: 0 });
    g.add(u, { y: 0.43, rx: poz === 'ruku' ? 1.35 : 0 });
  }
  return g;
}
const GEO = {},
  geo = (t, p) => (GEO[t + p] = GEO[t + p] || kisi(TIP[t], p).build());
const POZ = { tekbir: 'dik', kiyam: 'dik', dik: 'dik', ruku: 'ruku', secde: 'secde', otur: 'otur', dua: 'otur' };
const YAKIN =
  '{ float nd=distance(cameraPosition,vWP); if(nd<2.6){ float t=smoothstep(.9,2.6,nd), b=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715)))); if(b>=t) discard; } }';
/** halkanın yarıçapı: Kâbe'ye ve Hicr duvarına göre açılır */
export const halka = (a, k) => Math.max(7.7 + 0.84 * k, enYakin(a) + 0.45 + k * 0.42);
export const A0 = (3 * PI) / 4;
/** saf yarıçapları: üç sıra erkek, iki sıra kadın */ export const SAF = [15.8, 17.2, 18.6, 20.4, 21.8];
export class Hac {
  constructor(F) {
    const W = (this.W = F.W),
      az = !Q.shadow,
      r = rng(17),
      L = (this.L = []);
    this.F = F;
    this.t = 0;
    this.kuy = [];
    this.saf = 0;
    this.bek = { x: -20.6, z: 5.6, ry: PI / 2, otur: 1, hac: 1 };
    const mat = (this.mat = toon({ attr: 'acol', key: 'hac', extraF: YAKIN }));
    const er = () => (r() * 3) | 0,
      ka = () => 3 + ((r() * 4) | 0);
    for (let k = 0; k < (az ? 6 : 9); k++) {
      const n = [13, 14, 14, 13, 12, 11, 10, 9, 8][k] - (az ? 3 : 0),
        w = (1.32 - k * 0.03 + (k % 3) * 0.1) / (7.7 + 0.84 * k);
      for (let i = 0; i < n; i++)
        L.push({ m: 't', t: r() < 0.56 ? er() : ka(), a: ((i + (r() - 0.5) * 0.5) / n) * 2 * PI + k * 1.3, k, j: (r() - 0.5) * 0.22, w, f: r() * 6, it: 0 });
    }
    for (let i = 0; i < (az ? 12 : 24); i++) {
      const d = i % 2 ? 1 : -1;
      L.push({ m: 's', t: r() < 0.5 ? er() : ka(), z: -24 + r() * 48, d, l: 0.7 + r() * 2.4, x: 0, v: 1.15 + r() * 0.5, f: r() * 6, it: 0, ry: d > 0 ? 0 : PI });
    }
    const ot = [];
    for (let i = 0; i < (az ? 10 : 26); i++) {
      const s = i % 4,
        u = -19 + r() * 38,
        q = 20.4 + r() * 2.4;
      if (Math.abs(u) < 3.4) continue;
      const x = KB.x + (s < 2 ? u : s === 2 ? -q : q),
        z = s < 2 ? (s ? -q : q) : u;
      if (hyp(x - 31.6, z - 14.6) < 5 || hyp(x - IMAMYER[0], z - IMAMYER[1]) < 7 || hyp(x + 9.6, z - 12) < 3) continue;
      ot.push({ m: 'o', t: r() < 0.5 ? er() : ka(), x, z, f: r() * 6 });
    }
    L.push(...ot);
    // birkaç hacı gerçek kahramanlar gibi canlanır
    const AK = [
      ['hac1i', 0],
      ['hacK1', 1],
      ['hac2i', 0],
      ['hacK2', 1],
      ['hac3i', 0],
      ['hacK3', 1],
      ['hac4i', 0],
      ['hacK4', 1],
    ];
    let n = 0;
    for (const g of L)
      if (n < (az ? 4 : 8) && g.m === 't' && g.k > 0 && g.k < 5 && (n * 7 + g.k) % 3 === 0) {
        const [m, k] = AK[n++];
        g.t = k ? 3 : 0;
        g.A = new Actor(m, { lo: true });
        g.A.anim.bekle = false;
        g.A.anim.t = r() * 20;
        W.scene.add(g.A);
      }
    this.M = TIP.map((_, t) => {
      const m = new THREE.InstancedMesh(geo(t, 'yuru'), mat, t < 3 ? 60 : 34);
      m.frustumCulled = false;
      m.castShadow = true;
      m.receiveShadow = false;
      m.userData.keep = 1;
      m.count = 0;
      W.scene.add(m);
      return m;
    });
    this.O = TIP.map((_, t) => {
      const m = new THREE.InstancedMesh(geo(t, 'otur'), mat, 12);
      m.frustumCulled = false;
      m.castShadow = true;
      m.userData.keep = 1;
      m.count = 0;
      W.scene.add(m);
      return m;
    });
    this.otur(ot);
    this.update(0);
  }
  otur(L) {
    const n = TIP.map(() => 0);
    this.ot = L.filter(g => n[g.t]++ < 12);
    for (const g of this.ot) {
      g.X = g.x;
      g.Z = g.z;
      g.M = new THREE.Matrix4().makeRotationY(Math.atan2(KB.x - g.x, KB.z - g.z)).setPosition(g.x, this.W.height(g.x, g.z) + 0.03, g.z);
    }
    this.doldur(this.O, this.ot);
  }
  /** yalnızca ekrandakiler çizilir; gölgesi düşecek yakındakiler başa yazılır */
  doldur(M, L) {
    const n = _N,
      p = KARE.p;
    n.fill(0);
    for (let k = 0; k < 2; k++) {
      for (const g of L) {
        if (!g.M) continue;
        const uzak = hyp(g.X - p.x, g.Z - p.z) > 21 ? 1 : 0;
        if (uzak !== k) continue;
        if (KARE.n) {
          _K.center.set(g.X, 1.8, g.Z);
          if (!KARE.kesit.intersectsSphere(_K)) continue;
        }
        if (n[g.t] < M[g.t].instanceMatrix.count) M[g.t].setMatrixAt(n[g.t]++, g.M);
      }
      if (!k) for (let i = 0; i < M.length; i++) M[i].userData.golgeN = n[i];
    }
    for (let i = 0; i < M.length; i++) {
      M[i].count = n[i];
      M[i].visible = n[i] > 0;
      M[i].instanceMatrix.needsUpdate = true;
    }
  }
  /** oyuncuya en yakın hacı: [uzaklık, x, z] */
  yakin(x, z) {
    let b = null;
    for (const g of this.L)
      if (g.m !== 'o') {
        const d = hyp(g.X - x, g.Z - z);
        if (!b || d < b[0]) b = [d, g.X, g.Z, g];
      }
    return b;
  }
  update(dt) {
    this.t += dt;
    for (let i = this.kuy.length - 1; i >= 0; i--) if ((this.kuy[i].t -= dt) <= 0) this.kuy.splice(i, 1)[0].f();
    const F = this.F,
      p = F.p,
      W = this.W,
      E = _E,
      q = _Q,
      v = _V,
      s1 = _S,
      y0 = 1.03;
    if (this.saf) {
      for (const g of this.L)
        if (g.A) {
          g.A.anim.speed = 0;
          g.A.update(dt);
        }
      return;
    }
    for (const g of this.L) {
      let x,
        z,
        ry,
        vv = 1;
      if (g.m === 'o') continue;
      if (g.m === 't') {
        g.a += g.w * dt;
        const R = halka(g.a, g.k),
          R2 = halka(g.a + 0.04, g.k),
          dr = (R2 - R) / 0.04;
        let it = 0;
        if (g.X != null) {
          const dx = g.X - p.x,
            dz = g.Z - p.z,
            d = hyp(dx, dz);
          if (d < 1.25) it = (dx * S(g.a) + dz * C(g.a) >= 0 ? 1 : -1) * (1.25 - d) * 0.8;
        }
        g.it = damp(g.it, it, 3, dt);
        const rr = R + g.j + g.it;
        x = KB.x + S(g.a) * rr;
        z = KB.z + C(g.a) * rr;
        ry = Math.atan2(C(g.a) * rr + S(g.a) * dr, -S(g.a) * rr + C(g.a) * dr);
      } else {
        const ye = g.z > SAY.y0 && g.z < SAY.y1 && g.t < 3 ? 1.6 : 1;
        vv = ye;
        g.z += g.d * g.v * ye * dt;
        if (Math.abs(g.z) > 24.6 && g.z * g.d > 0) g.d *= -1;
        const tx = -g.d * g.l;
        g.x = damp(g.x || tx, tx, 0.9, dt);
        let it = 0;
        if (g.X != null) {
          const dx = g.X - p.x,
            d = hyp(dx, g.Z - p.z);
          if (d < 1.2) it = (dx >= 0 ? 1 : -1) * (1.2 - d) * 0.8;
        }
        g.it = damp(g.it, it, 3, dt);
        x = SAY.x + Math.max(-3.4, Math.min(3.4, g.x + g.it));
        z = g.z;
        g.ry = dampA(g.ry, g.d > 0 ? 0 : PI, 3, dt);
        ry = g.ry;
      }
      g.X = x;
      g.Z = z;
      if (g.A) {
        g.A.position.set(x, y0, z);
        g.A.rotation.y = ry;
        g.A.anim.speed = 0.36 * vv;
        g.A.update(dt);
        continue;
      }
      const f = this.t * 7.4 * vv + g.f;
      E.set(0.04, ry + S(f) * 0.07, S(f) * 0.055, 'YXZ');
      (g.M || (g.M = new THREE.Matrix4())).compose(v.set(x, y0 + Math.abs(C(f)) * 0.035, z), q.setFromEuler(E), s1.setScalar(0.96 + (g.f % 1) * 0.1));
    }
    this.doldur(this.M, this.Y || (this.Y = this.L.filter(g => g.m !== 'o' && !g.A)));
    if ((this.on_ = (this.on_ || 0) + 1) % 5 === 0) this.doldur(this.O, this.ot);
    if (!F.busy) {
      const ic = haremde(p.x, p.z),
        f = F.folYer;
      if (ic && !f) {
        F.folYer = this.bek;
        if (F.follow && !fl('harem_y')) {
          set('harem_y');
          toast("Ottomonun Harem'in kapısında seni bekliyor.", icon('cami'), null);
        }
      } else if (!ic && f === this.bek) F.folYer = null;
    }
  }
  /** namaz safları: Kâbe'nin çevresinde halka halka. kadin: oyuncunun yeri kadın saflarında */
  safKur(on, kadin) {
    this.kuy = [];
    for (const m of this.O) m.visible = !on;
    this.saf = on ? 1 : 0;
    this.M.forEach((m, t) => {
      m.geometry = geo(t, on ? 'dik' : 'yuru');
      m.visible = true;
      m.userData.golgeN = undefined;
    });
    for (const g of this.L)
      if (g.A) {
        g.A.anim.pose = on ? 'dik' : null;
        g.A.anim.selam = 0;
      }
    if (!on) {
      this.update(0);
      return;
    }
    const r = rng(5),
      er = this.L.filter(g => g.A && g.t < 3),
      ka = this.L.filter(g => g.A && g.t > 2),
      n = TIP.map(() => 0),
      E = _E,
      M4 = _M,
      y0 = 1.03,
      koy = (g, a, R) => {
        const [x, z] = kp(a, R),
          ry = a + PI;
        if (g?.A) {
          g.A.position.set(x, y0, z);
          g.A.rotation.y = ry;
          g.X = x;
          g.Z = z;
          return;
        }
        const i = n[g.t];
        if (i >= this.M[g.t].instanceMatrix.count) return;
        n[g.t]++;
        E.set(0, ry, 0, 'YXZ');
        this.M[g.t].setMatrixAt(i, M4.compose(_V.set(x, y0, z), _Q.setFromEuler(E), _S.setScalar(0.96 + r() * 0.1)));
      };
    SAF.forEach((R, s) => {
      const kd = s > 2,
        st = 0.94 / R,
        N = kd ? 12 : 17,
        ben = kd === !!kadin && (s === 0 || s === 3);
      for (let i = 1; i <= N; i++)
        for (const y of [-1, 1]) {
          const u = ben ? y * i : y * (i - 0.5),
            A = (kd ? ka : er).shift();
          koy(A || { t: kd ? 3 + ((r() * 4) | 0) : (r() * 3) | 0 }, A0 + (ben ? 0.5 / R : 0) + u * st, R);
        }
    });
    for (let i = 0; i < 26; i++) {
      const a = A0 + 1.35 + i * 0.138;
      koy({ t: (r() * 3) | 0 }, a, Math.max(13.2, enYakin(a) + 2));
    }
    for (const g of [...er, ...ka]) {
      g.A.position.y = -30;
    }
    this.M.forEach((m, i) => {
      m.count = n[i];
      m.instanceMatrix.needsUpdate = true;
    });
  }
  /** imamla birlikte hareket: her küme biraz sonra uyar */
  dalga(p, s) {
    const g0 = p && POZ[p];
    if (g0)
      this.M.forEach((m, t) =>
        this.kuy.push({
          t: 0.14 + ((t * 3) % 7) * 0.055,
          f: () => {
            m.geometry = geo(t, g0);
          },
        }),
      );
    this.L.forEach((g, i) => {
      if (g.A)
        this.kuy.push({
          t: 0.16 + ((i * 0.37) % 1) * 0.42,
          f: () => {
            if (p) g.A.anim.pose = p;
            if (s != null) g.A.anim.selam = s;
          },
        });
    });
  }
  sil() {
    for (const g of this.L)
      if (g.A) {
        this.W.scene.remove(g.A);
        g.A.dispose();
      }
    for (const m of [...this.M, ...this.O]) {
      this.W.scene.remove(m);
      m.dispose();
    }
    this.mat.dispose();
    if (this.F.folYer === this.bek) this.F.folYer = null;
  }
}
const _E = new THREE.Euler(),
  _Q = new THREE.Quaternion(),
  _V = new THREE.Vector3(),
  _S = new THREE.Vector3(),
  _M = new THREE.Matrix4(),
  _K = new THREE.Sphere(new THREE.Vector3(), 2.4),
  _N = new Uint8Array(16);
export { HACER };
