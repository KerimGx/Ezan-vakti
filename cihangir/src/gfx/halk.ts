/** Tarafsız köylerin halkı: evlerin arasında gezinir, asker yaklaşınca kaçar, tehlike geçince döner.
 *  Yalnız görüntüdür; simülasyona girmez, seçilemez, kimseye engel olmaz. */
import type { View } from './view'; import { anim } from './assets'; import { GAIA, type Site } from '../sim/sim';
interface Kisi { x: number; z: number; tx: number; tz: number; yaw: number; sp: number; run: boolean; t: number; ph: number; c: string; o: string; op: number; w: number; f: boolean; y: number; job: string }
interface Koy { L: Kisi[]; fear: number; scan: number; cry: number; own: number }
const N = 5, STR: Record<string, number> = { w: 1.071, r: 1.265 }, R = Math.random;
export class Halk {
  private K = new Map<number, Koy>(); /** kaçış başlarken: kadın mı, nerede */ onFlee: ((f: boolean, x: number, z: number) => void) | null = null;
  constructor(private v: View) { }
  private free(x: number, z: number) { const g = this.v.g, n = g.n; return x > 1 && z > 1 && x < n - 1 && z < n - 1 && g.nav.g[(z | 0) * n + (x | 0)] === 0; }
  /** a'dan b'ye düz çizgi açık mı; değilse kaç kare gidilebildiği */
  private reach(x: number, z: number, dx: number, dz: number, m: number) { let d = .5; for (; d <= m; d += .5) if (!this.free(x + dx * d, z + dz * d)) break; return d - .5; }
  private spot(s: Site, k: Kisi) { for (let i = 0; i < 12; i++) { const a = R() * 6.283, r = 2.3 + R() * 1.7, x = s.x + Math.cos(a) * r, z = s.z + Math.sin(a) * r; if (this.free(x, z)) { k.tx = x; k.tz = z; return; } } }
  private make(s: Site): Koy { const L: Kisi[] = []; for (let i = 0; i < N; i++) { const k: Kisi = { x: s.x, z: s.z, tx: 0, tz: 0, yaw: R() * 6.283, sp: 0, run: false, t: 1 + R() * 6, ph: R(), c: '', o: '', op: 0, w: 0, f: i % 2 === 1, y: 0, job: '' }; k.tx = s.x + 2.8; k.tz = s.z; this.spot(s, k); k.x = k.tx; k.z = k.tz; k.y = this.v.h(k.x, k.z); L.push(k); } return { L, fear: 0, scan: R() * .3, cry: 0, own: s.own }; }
  /** köyün sahibine dost olmayan en yakın asker */
  private foe(s: Site) { const g = this.v.g; let b: { x: number; z: number } | null = null, D = 9.5; for (const u of g.units) { if (u.p === GAIA || u.t === 'vil' || Math.abs(u.x - s.x) > D || Math.abs(u.z - s.z) > D) continue; if (s.own >= 0 && g.ally(u.p, s.own)) continue; const d = Math.hypot(u.x - s.x, u.z - s.z); if (d < D) { D = d; b = u; } } return b; }
  private flee(s: Site, k: Kisi, e: { x: number; z: number }) {
    let bs = -1e9, bx = k.x, bz = k.z; const a0 = Math.atan2(k.x - e.x, k.z - e.z); for (let i = 0; i < 13; i++) { const a = a0 + (i - 6) * .32 + (R() - .5) * .2, sx = Math.sin(a), sz = Math.cos(a), m = this.reach(k.x, k.z, sx, sz, 11), q = Math.min(m, 7 + R() * 4); if (q < 1) continue; const x = k.x + sx * q, z = k.z + sz * q, v = Math.hypot(x - e.x, z - e.z) + q * .3 - Math.abs(i - 6) * .25; if (v > bs) { bs = v; bx = x; bz = z; } }
    k.tx = bx; k.tz = bz; k.run = true; k.job = ''; void s;
  }
  /** görünen köy için her karede */
  draw(s: Site, dt: number) {
    const v = this.v, g = v.g; let K = this.K.get(s.id); if (!K) this.K.set(s.id, K = this.make(s));
    if (dt && (K.scan -= dt) < 0) {
      K.scan = .3; const e = this.foe(s); if (e) { const first = K.fear <= 0; K.fear = 7; for (const k of K.L) { const near = Math.hypot(k.x - e.x, k.z - e.z); if (first) k.t = R() * .45; else if (!k.run && near < 7 && k.t <= 0) this.flee(s, k, e); if (first || k.t > 0 && near < 9) { k.t -= .3; if (k.t <= 0) { this.flee(s, k, e); if (K.cry <= 0) { this.onFlee?.(k.f, k.x, k.z); K.cry = .35 + R() * .5; } } } } }
      else if (K.fear > 0 && (K.fear -= .3) <= 0) for (const k of K.L) { this.spot(s, k); k.run = false; k.t = R() * 2; k.job = 'don'; }
    }
    K.cry -= dt; const clips = anim.clips, near = v.s.q.hq ? 21 : v.s.q.name === 'Orta' ? 13 : 0;
    for (let i = 0; i < K.L.length; i++) {
      const k = K.L[i], dx = k.tx - k.x, dz = k.tz - k.z, d = Math.hypot(dx, dz), go = d > .12, want = go ? k.run ? 1.95 : .85 : 0; if (dt) {
        k.sp += (want - k.sp) * (1 - Math.exp(-dt * 8)); if (go) { const st = Math.min(d, k.sp * dt); let ux = dx / d, uz = dz / d; if (!this.free(k.x + ux * .5, k.z + uz * .5) && this.free(k.x, k.z)) { let f = false; for (const a of [.7, -.7, 1.4, -1.4]) { const c = Math.cos(a), q = Math.sin(a), nx = ux * c - uz * q, nz = ux * q + uz * c; if (this.free(k.x + nx * .5, k.z + nz * .5)) { ux = nx; uz = nz; f = true; break; } } if (!f) { k.tx = k.x; k.tz = k.z; } } k.x += ux * st; k.z += uz * st; let y = Math.atan2(ux, uz) - k.yaw; y -= Math.round(y / 6.2832) * 6.2832; k.yaw += y * (1 - Math.exp(-dt * 11)); }
        else { if (k.run) k.run = false; if (K.fear <= 0) { if (k.job === 'don') k.job = ''; if ((k.t -= dt) < 0) { k.t = 3 + R() * 8; const r = R(); if (r < .5) { k.job = ''; this.spot(s, k); } else k.job = r < .7 ? 'hoe' : r < .85 ? 'gather' : ''; } } }
      }
      const mv = k.sp > .28 && go, nm = k.f ? 'vilf' : 'vilm', gp = v.civ(s.own >= 0 ? s.own : g.me), cl = v.mdl(gp, nm).clips, kind = cl?.[0].slice(cl[0].indexOf('_') + 1) ?? ''; const c = mv ? (k.sp > 1.25 ? 'r_' : 'w_') + kind : K.fear <= 0 && k.job && clips[k.job] ? k.job : K.fear > 0 && clips['g_' + kind] ? 'g_' + kind : cl![0], C = clips[c]; if (!C) continue;
      if (c !== k.c) { if (k.c) { k.o = k.c; k.op = k.ph; k.w = 1; } k.c = c; if (!/^[wr]_/.test(k.o) || !mv) k.ph = mv ? R() : 0; } k.w = Math.max(0, k.w - dt / .2); k.ph += mv ? k.sp * dt / STR[c[0]] : dt / (c === 'hoe' ? 1.75 : c === 'gather' ? 3.1 : 7);
      const O = k.w > 0 ? clips[k.o] : null, at = (q: typeof C, p: number) => q.row + (q.loop ? p % 1 : Math.min(.999, p % 1)) * (q.loop ? q.n : q.n - 1), r0 = at(C, k.ph), y = v.h(k.x, k.z); k.y += (y - k.y) * Math.min(1, dt * 14); if (!g.all && !v.lit(k.x, k.z)) continue; const lo = v.far(k.x, k.y, k.z) > near + i ? '~' : '', tm = s.own >= 0 ? v.col(s.own) : 8;
      v.pool(gp, nm + lo).add(k.x, k.y, k.z, k.yaw, 1.02, tm, 1, 0, r0, O ? at(O, k.op) : r0, O ? k.w * k.w * (3 - 2 * k.w) : 0, 0); if (c === 'hoe') v.pool('common', 'tool_hoe').add(k.x, k.y, k.z, k.yaw, 1.02, tm, 1, 0, r0, r0, 0, 0);
    }
  }
}
