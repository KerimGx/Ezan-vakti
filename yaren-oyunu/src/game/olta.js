// Olta: at, bekle, vur, çek. Yakalanan balıkla dost olunabilir ya da suya bırakılır
import * as THREE from 'three';
import { G, wait, tween, damp, E, toScreen } from '../core.js';
import { Geo } from '../world/kit.js';
import { Actor, modelInfo } from '../gfx/models.js';
import { SPECIES } from '../data/species.js';
import { BALIK, evAt } from '../data/yasam.js';
import { S, SET, fl, set, give, buzz, save } from './state.js';
import { make, stats } from './rules.js';
import { outer } from '../world/zones.js';
import { geceVakti } from './vakit.js';
import { runBattle } from './battle.js';
import { olay } from './eklenti.js';
import { sec, seviye, suY, sicrat } from './canli.js';
import { h, icon, btn, pic, root, elTag } from '../ui/dom.js';
import { toast, say } from '../ui/hud.js';
import { sfx } from '../audio.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  r = Math.random,
  hyp = Math.hypot,
  cl = (x, a, b) => Math.max(a, Math.min(b, x));
export const OLTA = [
  null,
  { n: 'Eski Olta', c: '#a8703f', d: "Can'ın dedesinden kalma. Kıyıdaki balıklara yeter.", zor: 1 },
  { n: 'Uğurlu Olta', c: '#c8392f', d: "Temel Reis'in kardeş oltası. Balıklar daha çabuk gelir, büyükleri de çeker.", zor: 0.84 },
  { n: 'Yakamoz Oltası', c: '#2f6fd0', d: 'Ay ışığıyla örülmüş misinası derin suların sakinlerine ulaşır.', zor: 0.7 },
];
/** önünde olta atılacak derin su var mı */
export function suNokta(F) {
  const W = F.W;
  if (!S.olta || W.Z.indoor) return null;
  for (const q of W.Z.delik || []) if (hyp(q.x - F.p.x, q.z - F.p.z) < 3.2) return { x: q.x, z: q.z, delik: 1 };
  // iskelede altı derin olsa da ayak yere basar: suyun derinliği değil, durulan yerin yüksekliği ölçülür
  if (!W.Z.water || !BALIK[F.zone] || (W.Z.water.y - W.height(F.p.x, F.p.z) > 0.5 && F.kayik?.tur !== 'kayik')) return null;
  const s = Math.sin(F.ry),
    c = Math.cos(F.ry);
  let b = null;
  for (let d = 1.6; d < 6.6; d += 0.5) {
    const x = F.p.x + s * d,
      z = F.p.z + c * d;
    if (W.depth(x, z) > 0.62 && W.height(x, z) < W.Z.water.y) {
      b = { x, z };
      if (d > 4.4) break;
    } else if (b) break;
  }
  return b;
}
export class Takim {
  // olta, misina, mantar
  constructor(F, t) {
    const W = F.W;
    this.F = F;
    this.g = new THREE.Group();
    this.seg = [];
    let par = this.g;
    const c = OLTA[t].c,
      n = 6,
      L = 0.36;
    for (let i = 0; i < n; i++) {
      const g = new Geo();
      g.rod([0, 0, 0], [0, 0, L], 0.026 - i * 0.003, 0.023 - i * 0.003, 6, i ? (i % 2 ? c : '#e9cf9a') : '#5a3a2a');
      if (!i) {
        g.cyl(0, -0.09, 0.16, 0.05, 0.05, 0.06, 9, '#5a5560', { gl: 0.8 });
        g.rod([0.05, -0.06, 0.16], [0.1, -0.06, 0.16], 0.012, 0.012, 4, '#d9a03f');
      }
      const m = new THREE.Mesh(g.build(), W.static.children[0].material);
      m.castShadow = true;
      const q = new THREE.Group();
      q.position.z = i ? L : 0;
      q.add(m);
      par.add(q);
      par = q;
      this.seg.push(q);
    }
    this.uc = new THREE.Object3D();
    this.uc.position.z = L;
    par.add(this.uc);
    W.scene.add(this.g);
    this.man = W.mesh(new Geo().blob(0, 0.02, 0, 0.09, '#ffffff', { c2: '#e8443a', seg: 10, am: 0 }).rod([0, 0.08, 0], [0, 0.2, 0], 0.012, 0.012, 4, '#e8443a'), 0, 0, 0);
    this.n = 14;
    const N = this.n,
      P = new Float32Array(N * 6),
      I = [];
    for (let i = 0; i < N - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(P, 3));
    lg.setIndex(I);
    this.mis = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, side: THREE.DoubleSide, depthWrite: false }));
    this.mis.frustumCulled = false;
    this.mis.renderOrder = 4;
    W.scene.add(this.mis);
    this.b = V(0, 0, 0);
    this.eg = 0.15;
    this.ger = 0;
    this.kal = 0.75;
    this.e = V(0, 0, 0);
    this.u = V(0, 0, 0);
  }
  ucu() {
    this.uc.updateWorldMatrix(true, false);
    return this.u.setFromMatrixPosition(this.uc.matrixWorld);
  }
  update(dt) {
    const H = this.F.hero;
    H.updateMatrixWorld(true);
    this.g.position.setFromMatrixPosition(H.B.lamp.matrixWorld);
    const yon = Math.atan2(this.b.x - H.position.x, this.b.z - H.position.z);
    this.eg = damp(this.eg, this.ger, 8, dt);
    this.g.rotation.set(-this.kal, yon + (this.yan || 0), 0, 'YXZ');
    this.seg.forEach((s, i) => {
      if (i) s.rotation.x = this.eg * (0.05 + i * 0.055);
    });
    this.man.position.copy(this.b);
    const u = this.ucu(),
      a = this.mis.geometry.attributes.position,
      c = G.cam.position,
      N = this.n,
      sark = (1 - Math.min(1, this.ger * 2.2)) * 0.5;
    for (let i = 0; i < N; i++) {
      const k = i / (N - 1);
      this.e.lerpVectors(u, this.b, k);
      this.e.y -= Math.sin(k * Math.PI) * sark;
      const w = 0.0045 * Math.max(2, c.distanceTo(this.e)) * 0.32;
      a.setXYZ(i * 2, this.e.x - w, this.e.y, this.e.z);
      a.setXYZ(i * 2 + 1, this.e.x + w, this.e.y + w * 0.4, this.e.z);
    }
    a.needsUpdate = true;
  }
  dispose() {
    const s = this.F.W?.scene;
    if (!s) return;
    s.remove(this.g, this.man, this.mis);
    this.g.traverse(o => o.geometry?.dispose());
    this.man.geometry.dispose();
    this.mis.geometry.dispose();
    this.mis.material.dispose();
  }
}
const kamera = (F, q) => {
  const p = F.p,
    dx = q.x - p.x,
    dz = q.z - p.z,
    L = hyp(dx, dz) || 1,
    W = F.W;
  let best = null;
  for (const a of [0.55, -0.55, 0.2, -0.2, 0.95, -0.95]) {
    const c = Math.cos(a),
      s = Math.sin(a),
      ux = -(dx * c - dz * s) / L,
      uz = -(dx * s + dz * c) / L,
      cx = p.x + ux * 3.7,
      cz = p.z + uz * 3.7;
    let bad = Math.max(0, W.height(cx, cz) - p.y - 1) * 2 + Math.abs(Math.abs(a) - 0.55) * 0.6;
    for (const o of W.cols) if (hyp(o.x - cx, o.z - cz) < o.r + 1) bad += 2;
    for (const b of W.boxes)
      for (const t of [0.25, 0.5, 0.75, 1, 1.15]) {
        const X = p.x + ux * 3.7 * t - b.x,
          Y = p.z + uz * 3.7 * t - b.z;
        if (Math.abs(X * b.c - Y * b.s) < b.w + 0.45 && Math.abs(X * b.s + Y * b.c) < b.d + 0.45) {
          bad += 4;
          break;
        }
      }
    if (!best || bad < best.bad) best = { cx, cz, bad, a };
  }
  const f = F.follow;
  if (f) {
    let k = null;
    const sd = best.a > 0 ? 1 : -1;
    for (const [l, g] of [
      [1.7, 0.1],
      [2.1, -0.5],
      [-1.7, 0.1],
      [-2.1, -0.5],
      [1.4, -0.9],
    ]) {
      const x = p.x + (dz / L) * l * sd + (dx / L) * g,
        z = p.z - (dx / L) * l * sd + (dz / L) * g,
        y = W.height(x, z),
        u = hyp(best.cx - x, best.cz - z);
      if (Math.abs(y - p.y) < 0.5 && W.depth(x, z) < 0.15 && W.walkable(x, z, y) && u > 2.4 + f.a.radius && W.cols.every(c => hyp(c.x - x, c.z - z) > c.r + 0.3)) {
        k = { x, z, ry: Math.atan2(q.x - x, q.z - z) };
        break;
      }
    }
    F.folYer = k || { gizle: 1 };
  }
  F.camFix = { p: V(best.cx, Math.max(p.y + 2.1, W.height(best.cx, best.cz) + 1), best.cz), l: V(p.x + dx * 0.55, p.y + 0.5, p.z + dz * 0.55), k: 3 };
};
/** oltanın çektiği tür */
const cek = (F, T) => {
  const B = BALIK[F.zone];
  if (T > 2 && B.dip && r() < 0.3) return [sec(B.dip.filter(q => q[0] !== 'vangol' || !fl('leg_vangol'))), 1];
  return [sec(B.gece && geceVakti() ? [...B.t, ...B.gece] : B.t), 0];
};
const boy = (sp, lv) => {
  const q = modelInfo(sp).bb,
    L = Math.max(q[1], q[2] * 2);
  return Math.round(L * 34 * (0.82 + r() * 0.36) * (1 + lv * 0.006));
};
const HAZ = [
    [['kabuk', 3], 5],
    [['kabuk', 6], 2],
    [['yag', 3], 3],
    [['altin_yag', 2], 2],
    [['lokum', 2], 2],
    [['cay', 1], 1.5],
    [['ceviz', 1], 0.7],
    [['gok_yag', 1], 0.7],
  ],
  COP = [
    'Eski bir çizme! İçinden bir yengeç yavrusu el salladı.',
    'Paslı bir ibrik. Ovalarsan cin çıkar mı acaba? Çıkmadı.',
    'Koca bir yosun tutamı. Saçına çok yakışırdı.',
    'Şişe içinde bir not: "Balık tutmak, beklemeyi sevmektir."',
  ];
export async function oltaAt(F, A, q) {
  const W = F.W,
    T = S.olta || 1,
    z = outer(F.zone),
    H = F.hero;
  S.balik = S.balik || {};
  F.face(q);
  F.camFix = null;
  kamera(F, q);
  H.rotation.y = F.ry;
  H.anim.hold = 'olta';
  H.anim.gerili = 0;
  const wy = q.delik ? W.height(q.x, q.z) + 0.06 : W.Z.water.y;
  let O = new Takim(F, T),
    cb = null;
  O.b.copy(O.ucu());
  F.tik = dt => {
    H.rotation.y = F.ry;
    O?.update(dt);
    cb?.(dt);
  };
  const iz = f =>
    new Promise(res => {
      cb = dt => {
        const v = f(dt);
        if (v !== undefined) {
          cb = null;
          res(v);
        }
      };
    });
  const topla = () => {
    F.tik = null;
    cb = null;
    O?.dispose();
    O = null;
    H.anim.hold = null;
    H.anim.gerili = 0;
  };
  let el = null;
  try {
    // at
    H.anim.play('attack');
    O.kal = 1.5;
    await tween(0.3, k => (O.kal = 0.75 + k * 0.9));
    sfx('at');
    const u0 = O.ucu().clone(),
      to = V(q.x, wy, q.z);
    await tween(
      0.55,
      k => {
        O.kal = 1.65 - Math.min(1, k * 2) * 1.05;
        O.b.lerpVectors(u0, to, k);
        O.b.y += Math.sin(k * Math.PI) * 1.5;
      },
      E.lin,
    );
    q.delik ? F.fx.shock(to, '#e8fbff', 1, 0.5) : sicrat(F, q.x, q.z, 0.8);
    sfx('mantar');
    // bekle
    let b = null;
    if (!q.delik) {
      let bd = 8.5;
      for (const x of F.balik) {
        const d = hyp(x.p.x - q.x, x.p.z - q.z);
        if (d < bd && x.hal !== 'olta') {
          bd = d;
          b = x;
        }
      }
    }
    let sp,
      lv,
      dip = 0,
      haz = null,
      sh = 0;
    if (b) {
      sp = b.sp;
      lv = b.lv;
      sh = b.sh;
      if (T > 2 && BALIK[F.zone].dip && r() < 0.22) {
        b = null;
      }
    }
    if (!b) {
      const k = r();
      if (k < 0.1) haz = 'cop';
      else if (k < 0.24) haz = 'haz';
      [sp, dip] = cek(F, T);
      lv = seviye(F, BALIK[F.zone].lv);
      if (sp !== 'vangol') sp = evAt(sp, lv, T > 1 ? 0.4 : 0.15);
      sh = !haz && r() < 0.02;
    }
    if (b) {
      b.hal = 'olta';
      b.tx = q.x;
      b.tz = q.z;
      b.hiz = T > 1 ? 2.2 : 1.6;
    }
    let vaz = 0;
    const bosver = btn('soft sm', 'Topla', () => {
      vaz = 1;
    });
    el = h('div', 'olta', h('div', 'ot', S.n.olta > 3 ? 'Bekle...' : 'Mantarı izle. Dibe dalınca dokun!'), bosver);
    root().append(el);
    let t = 0,
      vur = 0;
    const tap = h('div', 'tapall');
    tap.addEventListener('pointerdown', () => {
      vur = 1;
    });
    root().append(tap);
    el.style.zIndex = 9;
    const sure = (T > 1 ? 1.4 : 2.2) + r() * (T > 1 ? 2.4 : 3.4),
      sal = (dt, y = 0) => {
        O.b.set(q.x, wy + 0.02 + Math.sin(G.t * 2.2) * 0.03 - y, q.z);
        O.ger = damp(O.ger, 0.12, 4, dt);
      };
    window.__olta = {
      hal: 'bekle',
      dokun: () => {
        vur = 1;
      },
    };
    const temiz = () => {
      tap.remove();
      el?.remove();
      el = null;
      window.__olta = null;
    };
    let s = await iz(dt => {
      t += dt;
      sal(dt);
      if (vaz) return 'vaz';
      if (vur) {
        vur = 0;
        if (t > 0.6) return 'erken';
      }
      if (b ? (hyp(b.p.x - q.x, b.p.z - q.z) < 0.6 + b.a.radius && t > 1) || t > 12 : t > sure) return 'yokla';
    });
    if (s === 'yokla') {
      const n = (r() * 3) | 0;
      for (let i = 0; i < n && s === 'yokla'; i++) {
        let k = 0;
        sfx('tik', { g: 0.5 });
        F.fx.shock(V(q.x, wy + 0.03, q.z), '#ffffff', 0.8, 0.5);
        s = await iz(dt => {
          k += dt;
          sal(dt, Math.sin(Math.min(1, k * 4) * Math.PI) * 0.07);
          if (vaz) return 'vaz';
          if (vur) {
            vur = 0;
            return SET.oto ? undefined : 'erken';
          }
          if (k > 0.5 + r() * 0.5) return 'yokla';
        });
      }
    }
    if (s === 'yokla') {
      let k = 0;
      vur = 0;
      sfx('dalis');
      buzz(45);
      q.delik ? F.fx.shock(V(q.x, wy + 0.03, q.z), '#ffffff', 1.4, 0.5) : sicrat(F, q.x, q.z);
      const e = h('div', 'mark', '!');
      e.style.cssText = 'font-size:3rem;color:#ffd76f';
      root().append(e);
      const lim = (S.n.olta > 5 ? 0.85 : 1.15) + (T - 1) * 0.12;
      window.__olta = {
        hal: 'vur',
        dokun: () => {
          vur = 1;
        },
      };
      s = await iz(dt => {
        k += dt;
        sal(dt, 0.17 + Math.sin(k * 30) * 0.03);
        O.ger = 0.5;
        const g = toScreen(V(q.x, wy + 0.8, q.z));
        e.style.left = g.x + 'px';
        e.style.top = g.y + 'px';
        if (vur || (SET.oto && k > 0.35)) return 'tut';
        if (k > lim) return 'gec';
      });
      e.remove();
    }
    if (s !== 'tut') {
      temiz();
      if (b) {
        b.hal = 'kac';
        b.t = 2;
        b.tx = b.g.x;
        b.tz = b.g.z;
      }
      topla();
      if (s === 'erken') {
        toast('Erken çektin, balık ürktü.', icon('olta'), 'hayir');
      } else if (s === 'gec') toast('Geç kaldın, yemi kapıp kaçtı!', icon('olta'), 'hayir');
      await wait(0.35);
      return s === 'vaz' ? 'vaz' : 'kac';
    }
    // çek
    S.n.olta = (S.n.olta || 0) + 1;
    el.remove();
    let ho = 0;
    const gb = h('i'),
      gi = h('div', 'oger', h('b'), gb),
      pf = h('i', '', haz ? icon('sandik') : icon('balik')),
      pb = h('div', 'oyol', h('u', '', icon('olta')), pf),
      ip = h('div', 'ot', 'Basılı tut, çek. Balık asılınca bırak!');
    el = h('div', 'olta', pb, gi, ip);
    el.style.zIndex = 9;
    root().append(el);
    const bas = v => {
      ho = v;
      el?.classList.toggle('bas', !!v);
    };
    tap.onpointerdown = () => bas(1);
    for (const x of ['pointerup', 'pointercancel', 'pointerleave']) tap.addEventListener(x, () => bas(0));
    const kd = e => {
      if (e.key === ' ' || e.key === 'e') bas(e.type === 'keydown' ? 1 : 0);
    };
    addEventListener('keydown', kd);
    addEventListener('keyup', kd);
    const a = b ? b.a : haz ? null : new Actor(sp, { lo: true });
    if (a && !b) {
      if (sh) a.u.uHue.value = 1.35;
      a.position.set(q.x, wy - 1, q.z);
      W.scene.add(a);
    }
    if (b) {
      F.balik.splice(F.balik.indexOf(b), 1);
      b.g.live--;
      b.g.t0 = 20 + r() * 20;
    }
    let pr = 0.18,
      ge = 0.34,
      as = 0,
      at = 0.8 + r(),
      gev = 0,
      tt = 0,
      sar = 0;
    const Z = OLTA[T].zor * (haz ? 0.75 : 1 + (1 - SPECIES[sp].r) * 0.42 + (dip ? 0.12 : 0)) * (S.n.olta < 4 ? 0.8 : 1) * ([0.8, 1, 1.12][SET.zor] || 1),
      dx = q.x - F.p.x,
      dz = q.z - F.p.z,
      L = hyp(dx, dz);
    window.__olta = {
      hal: 'cek',
      tut: bas,
      get ge() {
        return ge;
      },
      get as() {
        return as > 0;
      },
      get pr() {
        return pr;
      },
    };
    s = await iz(dt => {
      tt += dt;
      at -= dt;
      if (as > 0) {
        as -= dt;
        if (as <= 0) at = 1 + r() * 1.7;
      } else if (at < 0) {
        as = 0.55 + r() * 0.75;
        sfx('makara');
        buzz(18);
      }
      const K = as > 0;
      if (SET.oto) bas(!K && ge < 0.7 ? 1 : 0);
      const iyi = ge > 0.34 && ge < 0.82;
      ge += (ho ? 0.4 + (K ? 0.85 : 0) : -0.62 + (K ? 0.34 : 0)) * dt * (ho ? Z : 1);
      pr += (ho ? (K ? 0.03 : 0.23) * (iyi ? 1.35 : 1) : -0.035 - (K ? 0.07 : 0)) * dt;
      ge = cl(ge, 0, 1.02);
      pr = cl(pr, 0, 1);
      gev = ge < 0.05 ? gev + dt : 0;
      sar = damp(sar, K ? Math.sin(tt * 5) * 1.1 : Math.sin(tt * 1.7) * 0.5, 4, dt);
      const k = L * (1 - pr * 0.72),
        nx = q.delik ? 0 : (-dz / L) * sar,
        nz = q.delik ? 0 : (dx / L) * sar;
      O.b.set(F.p.x + (dx / L) * (q.delik ? L : k) + nx, wy - 0.05 + (K ? Math.sin(tt * 26) * 0.06 : 0), F.p.z + (dz / L) * (q.delik ? L : k) + nz);
      O.ger = 0.3 + ge * 0.8;
      O.yan = -sar * 0.1;
      O.kal = 0.62 + (ho ? 0.22 : 0);
      H.anim.gerili = damp(H.anim.gerili || 0, ho ? 0.5 + ge * 0.5 : 0.15, 6, dt);
      if (a) {
        a.position.set(O.b.x, suY(W, a, q.delik ? 0.9 : 0.5) + (q.delik ? wy - W.Z.water.y - 0.4 : 0) + (K ? Math.abs(Math.sin(tt * 7)) * 0.22 : 0), O.b.z);
        a.rotation.y = Math.atan2(dx, dz) + sar * 0.7 + Math.sin(tt * 9) * 0.15;
        a.anim.speed = 1;
        a.update(dt);
      }
      if (r() < dt * (K ? 16 : 6))
        F.fx.emit({ kind: 'drop', p: V(O.b.x, wy + 0.05, O.b.z), r: 0.25, sp: [0.6, 1.6], v: [0, 1.6, 0], c: '#ffffff', s: [0.06, 0.16], life: 0.5, g: 6 });
      F.camFix.l.set(F.p.x + (O.b.x - F.p.x) * 0.6, F.p.y + 0.45, F.p.z + (O.b.z - F.p.z) * 0.6);
      gb.style.height = ge * 100 + '%';
      gi.className = 'oger' + (ge > 0.85 ? ' cok' : iyi ? ' iyi' : ' az');
      pf.style.left = (1 - pr) * 100 + '%';
      el.classList.toggle('as', K);
      if (K !== (ip.k || false)) {
        ip.k = K;
        ip.textContent = K ? 'Asılıyor! Bırak!' : 'Şimdi çek!';
      }
      if (ge >= 1) return 'kop';
      if (gev > 1.5 || pr <= 0) return 'gevs';
      if (pr >= 1) return 'tamam';
    });
    removeEventListener('keydown', kd);
    removeEventListener('keyup', kd);
    temiz();
    const birak = () => {
      if (a) {
        W.scene.remove(a);
        a.dispose();
      }
    };
    if (s !== 'tamam') {
      G.shake = 0.15;
      sfx('kop');
      birak();
      topla();
      toast(s === 'kop' ? 'Misina koptu! Balık asılınca bırakmayı dene.' : 'Misina gevşedi, balık kurtuldu.', icon('olta'), null);
      await wait(0.4);
      return 'kac';
    }
    // karaya al
    if (haz) {
      O.b.y = wy + 0.3;
      sfx('hazine');
      topla();
      if (haz === 'cop') {
        await say(null, COP[(r() * COP.length) | 0]);
        A.give('kabuk', 1);
      } else {
        let u = r() * 17,
          k = HAZ[0][0];
        for (const [x, w] of HAZ)
          if ((u -= w) <= 0) {
            k = x;
            break;
          }
        A.give(k[0], k[1]);
      }
      save();
      return 'haz';
    }
    sfx('sicra');
    sicrat(F, O.b.x, O.b.z, 1.4);
    if (F.follow && F.folYer) {
      const x = F.p.x - (dz / L) * 1.75 - (dx / L) * 0.5,
        z = F.p.z + (dx / L) * 1.75 - (dz / L) * 0.5,
        y = W.height(x, z);
      F.folYer = Math.abs(y - F.p.y) < 0.6 && W.walkable(x, z, y) && W.depth(x, z) < 0.15 ? { x, z, ry: F.ry } : { gizle: 1 };
    }
    const p0 = a.position.clone(),
      yn = Math.max(0.75, 0.45 + a.radius),
      p1 = V(F.p.x + (dx / L) * 1.15 + (dz / L) * yn, F.p.y + 0.8, F.p.z + (dz / L) * 1.15 - (dx / L) * yn);
    F.camFix = {
      p: V(F.p.x + (dx / L) * (3.9 + a.radius) + (dz / L) * 0.9, F.p.y + 1.3, F.p.z + (dz / L) * (3.9 + a.radius) - (dx / L) * 0.9),
      l: V(F.p.x + (dx / L) * 0.6 + (dz / L) * yn * 0.5, F.p.y + 0.68, F.p.z + (dz / L) * 0.6 - (dx / L) * yn * 0.5),
      k: 6,
    };
    const hf = W.height(F.camFix.p.x, F.camFix.p.z);
    F.camFix.p.y = Math.max(F.camFix.p.y, hf + 0.8);
    O.dispose();
    O = null;
    H.anim.hold = null;
    H.anim.gerili = 0;
    await tween(
      0.6,
      k => {
        a.position.lerpVectors(p0, p1, k);
        a.position.y += Math.sin(k * Math.PI) * 1.4;
        a.rotation.y = F.ry + 1.2 + k * 1.2;
        a.update(0.016);
      },
      E.lin,
    );
    H.anim.play('happy');
    cb = dt => {
      a.position.y = p1.y + Math.sin(G.t * 3) * 0.05;
      a.update(dt);
      if (r() < dt * 9) F.fx.emit({ kind: 'drop', p: a.position.clone().add(V(0, 0.2, 0)), r: a.radius * 0.6, v: [0, -0.3, 0], c: '#dff8ff', s: 0.1, life: 0.5, g: 5 });
    };
    sfx('gorev');
    const cm = Math.round(boy(sp, lv) * (F.kayik ? 1.22 : 1)), // açık suda balığın irisi
      K = S.balik[sp],
      ilk = !K,
      rek = K && cm > K.max;
    olay('balik', { sp, cm });
    S.balik[sp] = { n: (K?.n || 0) + 1, max: Math.max(cm, K?.max || 0) };
    S.seen[sp] = 1;
    S.n.tut = (S.n.tut || 0) + 1;
    S.tut = S.tut || {};
    if (!S.tut[z] || S.tutTur?.[z]) {
      const T = ((S.tutTur = S.tutTur || {})[z] = S.tutTur[z] || []);
      if (!T.includes(sp)) T.push(sp);
    }
    S.tut[z] = (S.tut[z] || 0) + 1;
    const kb = 1 + (SPECIES[sp].r < 0.6 ? 1 : 0) + (SPECIES[sp].b.reduce((x, y) => x + y) > 280 ? 2 : 0) + (ilk ? 3 : 0) + (rek ? 1 : 0);
    const sc = await kart(sp, sh, lv, cm, ilk, rek, kb);
    cb = null;
    if (!sc) {
      const s0 = a.position.clone();
      await tween(
        0.5,
        k => {
          a.position.lerpVectors(s0, V(q.x, wy - 0.8, q.z), k);
          a.position.y += Math.sin(k * Math.PI) * 1.2;
          a.update(0.016);
        },
        E.lin,
      );
      q.delik || sicrat(F, q.x, q.z);
      birak();
      topla();
      A.give('kabuk', kb);
      save();
      return 'birak';
    }
    birak();
    topla();
    if (sp === 'vangol') {
      await A.legend(
        'vangol',
        Math.max(34, lv),
        1.5,
        ['Tuz gölünün dibinden kadim bir gölge yükseliyor. Pulları sodalı suyun renginde.', '"Bu gölü ben ağladım" diyor derin bir ses. "Sen neden geldin, küçük ışık?"'],
        { arena: 'su_' + z },
      );
      return 'dost';
    }
    const c = make(sp, lv, { shiny: sh });
    c.hp = Math.max(1, Math.round(stats(c).can * 0.75));
    const x = await runBattle({ arena: 'su_' + z, foes: [c], wild: 1, first: 1, ...F.bopt() });
    await F.afterBattle(x.res);
    if (x.res === 'win') A.give('kabuk', kb);
    return 'dost';
  } finally {
    F.folYer = null;
    if (F.follow) F.follow.a.visible = true;
    window.__kart = null;
    el?.remove();
    document.querySelectorAll('.tapall').forEach(e => e.remove());
    window.__olta = null;
    if (O || F.tik) topla();
  }
}
const kart = (sp, sh, lv, cm, ilk, rek, kb) =>
  new Promise(res => {
    const s = SPECIES[sp],
      p = pic(sp, 'disc', { sh }),
      e = h(
        'div',
        'panel balikk',
        p,
        h(
          'div',
          '',
          h('h2', '', s.n + (sh ? ' ✦' : '')),
          h('div', 'tags', s.el.map(elTag)),
          h('p', '', `${cm} cm · Sv ${lv}`, ilk ? h('b', 'yeni', 'Yeni tür!') : rek ? h('b', 'yeni', 'Rekor!') : null),
        ),
        h(
          'div',
          'row',
          btn('gold sm', 'Dost olmayı dene', () => window.__kart?.(1)),
          btn('soft sm', `Suya bırak (+${kb} kabuk)`, () => window.__kart?.(0)),
        ),
      );
    root().append(e);
    window.__kart = v => {
      e.remove();
      window.__kart = null;
      res(v);
    };
  });
export const balikN = () => Object.keys(S.balik || {}).length;
