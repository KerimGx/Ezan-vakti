// Harita üretimi. Hücre = 1 birim. solid: 0 açık, 1 duvar, 2 süs engeli.
import { koyMap } from './koy.js';
import { Rng, hash, noise, fbm } from './rng.js';
import { SETS } from '../data/bolgeler.js';

export class GameMap {
  constructor(n) { this.n = n; this.solid = new Uint8Array(n * n).fill(1); this.path = new Uint8Array(n * n); this.region = new Uint8Array(n * n); this.props = []; this.lights = []; this.seen = new Uint8Array(n * n); }
  at(x, z) { const n = this.n; return x < 0 || z < 0 || x >= n || z >= n ? 1 : this.solid[z * n + x]; }
  open(x, z) { return this.at(Math.floor(x), Math.floor(z)) === 0; }
  wall(x, z) { return this.at(Math.floor(x), Math.floor(z)) === 1; }
  disc(cx, cz, r, v = 0, jag = 0, seed = 0) {
    const n = this.n, R = Math.ceil(r + 2);
    for (let z = Math.max(2, Math.floor(cz - R)); z <= Math.min(n - 3, cz + R); z++) for (let x = Math.max(2, Math.floor(cx - R)); x <= Math.min(n - 3, cx + R); x++) {
      const d = Math.hypot(x + .5 - cx, z + .5 - cz) + (jag ? (noise(x * .35, z * .35, seed) - .5) * jag : 0); if (d < r) this.solid[z * n + x] = v;
    }
  }
  rect(x0, z0, w, h, v = 0) { const n = this.n; for (let z = Math.max(2, z0); z < Math.min(n - 2, z0 + h); z++) for (let x = Math.max(2, x0); x < Math.min(n - 2, x0 + w); x++) this.solid[z * n + x] = v; }
  // düz çizgide engel var mı (duvar)
  los(x0, z0, x1, z1, walls = false) {
    const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), k = Math.ceil(L * 2.2); for (let i = 1; i < k; i++) { const s = this.at(Math.floor(x0 + dx * i / k), Math.floor(z0 + dz * i / k)); if (s === 1 || (!walls && s === 2)) return false; } return true;
  }
  // çemberi engellerden dışarı it
  slide(o, r) {
    const n = this.n; let hit = false;
    for (let it = 0; it < 2; it++) { const x0 = Math.floor(o.x - r), x1 = Math.floor(o.x + r), z0 = Math.floor(o.z - r), z1 = Math.floor(o.z + r);
      for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { if (!this.at(x, z)) continue; const cx = Math.max(x, Math.min(o.x, x + 1)), cz = Math.max(z, Math.min(o.z, z + 1)); let dx = o.x - cx, dz = o.z - cz, d = Math.hypot(dx, dz);
        if (d >= r) continue; hit = true;
        if (d < 1e-4) { const l = o.x - x, ri = x + 1 - o.x, u = o.z - z, dn = z + 1 - o.z, m = Math.min(l, ri, u, dn); if (m === l) o.x = x - r; else if (m === ri) o.x = x + 1 + r; else if (m === u) o.z = z - r; else o.z = z + 1 + r; }
        else { o.x = cx + dx / d * r; o.z = cz + dz / d * r; } } }
    o.x = Math.max(1.5, Math.min(n - 1.5, o.x)); o.z = Math.max(1.5, Math.min(n - 1.5, o.z)); return hit;
  }
}

const flood = (m, sx, sz) => { const n = m.n, d = new Int32Array(n * n).fill(-1), q = new Int32Array(n * n); let h = 0, t = 0; const s = Math.floor(sz) * n + Math.floor(sx); d[s] = 0; q[t++] = s; while (h < t) { const c = q[h++], x = c % n, z = (c / n) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + a, nz = z + b, k = nz * n + nx; if (nx < 0 || nz < 0 || nx >= n || nz >= n || d[k] >= 0 || m.solid[k]) continue; d[k] = d[c] + 1; q[t++] = k; } } return d; };

export function genMap(zone, seedStr, acc) {
  const seed = hash(zone.id + ':' + seedStr), R = new Rng(seed), n = zone.final || zone.town ? zone.size : Math.round(zone.size * (zone.tut ? 1.1 : zone.well ? 1.1 : 1.32)), m = new GameMap(n), set = SETS[zone.set];
  m.set = zone.set; m.kind = set.kind; m.nodes = []; m.seed = seed;
  if (zone.town) { koyMap(m, R, acc); m.dist = flood(m, m.start.x, m.start.z); m.area = n * n; return m; }
  if (zone.final) arena(m, R, n); else if (set.kind === 'acik') outdoor(m, R, n, seed); else dungeon(m, R, n);
  // Erişilemeyen cepleri kapat
  const D = flood(m, m.start.x, m.start.z); for (let i = 0; i < n * n; i++) if (!m.solid[i] && D[i] < 0) m.solid[i] = 1;
  m.dist = D; decorate(m, R, zone, set);
  const D2 = flood(m, m.start.x, m.start.z); m.dist = D2; m.area = 0; for (let i = 0; i < n * n; i++) if (D2[i] >= 0) m.area++;
  // Düğümler erişilebilir hücreye taşınır
  for (const k of [...m.nodes, m.exit]) snap(m, k);
  return m;
}
export function snap(m, k) { const n = m.n; let bx = Math.floor(k.x), bz = Math.floor(k.z); if (m.dist[bz * n + bx] >= 0 && !m.solid[bz * n + bx]) return k; for (let r = 1; r < 24; r++) for (let z = bz - r; z <= bz + r; z++) for (let x = bx - r; x <= bx + r; x++) if (Math.max(Math.abs(x - bx), Math.abs(z - bz)) === r && x > 1 && z > 1 && x < n - 2 && z < n - 2 && m.dist[z * n + x] >= 0) { k.x = x + .5; k.z = z + .5; return k; } return k; }

function carve(m, a, b, r, R, seed, wob = 4) {
  const L = Math.hypot(b.x - a.x, b.z - a.z), k = Math.ceil(L), px = -(b.z - a.z) / L, pz = (b.x - a.x) / L, ph = R.f(0, 100);
  for (let i = 0; i <= k; i++) { const t = i / k, w = Math.sin(t * Math.PI) * (noise(t * 3.2 + ph, ph, seed) - .5) * 2 * wob, x = a.x + (b.x - a.x) * t + px * w, z = a.z + (b.z - a.z) * t + pz * w; m.disc(x, z, r * (0.85 + noise(t * 6, ph, seed + 3) * .4), 0, 2.2, seed);
    const n = m.n; for (let zz = Math.floor(z - 3); zz <= z + 3; zz++) for (let xx = Math.floor(x - 3); xx <= x + 3; xx++) if (xx > 0 && zz > 0 && xx < n && zz < n) { const d = Math.hypot(xx + .5 - x, zz + .5 - z), v = Math.max(0, Math.min(255, (1.9 - d) * 200)); if (v > m.path[zz * n + xx]) m.path[zz * n + xx] = v; } }
}
function outdoor(m, R, n, seed) {
  const e = 12, flip = R.chance(.5), A = { x: e, z: R.f(n * .3, n * .8) }, B = { x: n - e, z: R.f(n * .15, n * .7) }; if (flip) { const s = A.x; A.x = B.x; B.x = s; }
  const k = Math.max(3, Math.round(n / 19)), pts = [A]; for (let i = 1; i < k; i++) { const t = i / k; pts.push({ x: A.x + (B.x - A.x) * t + R.f(-5, 5), z: R.f(e, n - e) * .75 + (A.z + (B.z - A.z) * t) * .25 }); } pts.push(B);
  for (let i = 0; i < pts.length; i++) { m.disc(pts[i].x, pts[i].z, i && i < pts.length - 1 ? R.f(7.5, 11) : 7, 0, 5, seed); if (i) carve(m, pts[i - 1], pts[i], R.f(4, 5.4), R, seed + i, 7); }
  for (let i = 1; i < pts.length - 1; i++) m.nodes.push({ x: pts[i].x, z: pts[i].z, main: 1 });
  // Yan yollar
  const br = Math.round(n / 17); for (let i = 0; i < br; i++) { const s = pts[R.i(1, pts.length - 2)]; for (let t = 0; t < 12; t++) { const a = R.f(0, 6.28), d = R.f(17, 30), q = { x: s.x + Math.cos(a) * d, z: s.z + Math.sin(a) * d }; if (q.x < e || q.z < e || q.x > n - e || q.z > n - e) continue; if (m.nodes.some(o => Math.hypot(o.x - q.x, o.z - q.z) < 13)) continue; m.disc(q.x, q.z, R.f(5.5, 8), 0, 5, seed); carve(m, s, q, R.f(2.8, 3.8), R, seed + 40 + i, 5); m.nodes.push({ x: q.x, z: q.z, end: 1 }); break; } }
  // Açıklıkları birleştiren halkalar
  if (m.nodes.length > 5) for (let i = 0; i < 2; i++) { const a = R.pick(m.nodes), b = R.pick(m.nodes); if (a !== b && Math.hypot(a.x - b.x, a.z - b.z) < 40) carve(m, a, b, 3, R, seed + 80 + i, 5); }
  // Kenar yumuşatma
  const c = m.solid.slice(); for (let z = 2; z < n - 2; z++) for (let x = 2; x < n - 2; x++) { let s = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) s += c[(z + a) * n + x + b]; m.solid[z * n + x] = s >= 6 ? 1 : s <= 3 ? 0 : c[z * n + x]; }
  m.start = { x: A.x + (flip ? 2 : -2), z: A.z }; m.exit = { x: B.x + (flip ? -2 : 2), z: B.z }; m.disc(m.start.x, m.start.z, 4); m.disc(m.exit.x, m.exit.z, 4); m.disc((m.start.x + A.x) / 2, A.z, 4);
}
function dungeon(m, R, n) {
  const rooms = [], want = Math.round(n * n / 420); for (let t = 0; t < 500 && rooms.length < want; t++) { const big = R.chance(.25), w = R.i(big ? 15 : 9, big ? 20 : 14), h = R.i(big ? 15 : 9, big ? 20 : 14), x = R.i(4, n - w - 5), z = R.i(4, n - h - 5); if (rooms.some(r => x < r.x + r.w + 4 && x + w + 4 > r.x && z < r.z + r.h + 4 && z + h + 4 > r.z)) continue; rooms.push({ x, z, w, h, cx: x + w / 2, cz: z + h / 2, big }); }
  rooms.sort((a, b) => a.cx + a.cz - b.cx - b.cz);
  for (const r of rooms) { const sh = R.i(0, 5); if (sh === 0 && r.big) m.disc(r.cx, r.cz, Math.min(r.w, r.h) / 2); else if (sh === 1) { m.rect(r.x + 2, r.z, r.w - 4, r.h); m.rect(r.x, r.z + 2, r.w, r.h - 4); } else m.rect(r.x, r.z, r.w, r.h);
    if (r.big || R.chance(.3)) { const k = r.big ? 3 : 2.5; if (r.w > 11 && r.h > 11) for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { m.props.push({ k: 'sutunB', x: Math.floor(r.cx + a * (r.w / 2 - k)) + .5, z: Math.floor(r.cz + b * (r.h / 2 - k)) + .5, rot: 0, s: 1, solid: 1 }); } } }
  // En küçük yayılan ağaç + birkaç ek bağ
  const con = new Set([0]), E = []; while (con.size < rooms.length) { let bd = 1e9, bi = 0, bj = 0; for (const i of con) for (let j = 0; j < rooms.length; j++) if (!con.has(j)) { const d = Math.hypot(rooms[i].cx - rooms[j].cx, rooms[i].cz - rooms[j].cz); if (d < bd) { bd = d; bi = i; bj = j; } } con.add(bj); E.push([bi, bj]); }
  for (let i = 0; i < rooms.length * .3; i++) { const a = R.i(0, rooms.length - 1); let bd = 1e9, b = -1; for (let j = 0; j < rooms.length; j++) { const d = Math.hypot(rooms[a].cx - rooms[j].cx, rooms[a].cz - rooms[j].cz); if (j !== a && d < bd && !E.some(e => (e[0] === a && e[1] === j) || (e[1] === a && e[0] === j))) { bd = d; b = j; } } if (b >= 0 && bd < 34) E.push([a, b]); }
  const n2 = m.n; for (const [a, b] of E) { const A = rooms[a], B = rooms[b], w = R.i(3, 5), x0 = Math.floor(A.cx), z0 = Math.floor(A.cz), x1 = Math.floor(B.cx), z1 = Math.floor(B.cz), hx = R.chance(.5); const H = (x, y, z) => m.rect(Math.min(x, y) - (w >> 1), z - (w >> 1), Math.abs(x - y) + w, w), V = (z, y, x) => m.rect(x - (w >> 1), Math.min(z, y) - (w >> 1), w, Math.abs(z - y) + w); if (hx) { H(x0, x1, z0); V(z0, z1, x1); } else { V(z0, z1, x0); H(x0, x1, z1); } }
  const deg = rooms.map((_, i) => E.filter(e => e.includes(i)).length), S = rooms[0]; m.start = { x: S.cx, z: S.cz }; const D = flood(m, S.cx, S.cz); let far = null, fd = -1; for (const r of rooms) { r.d = D[Math.floor(r.cz) * n2 + Math.floor(r.cx)]; if (r.d > fd && Math.min(r.w, r.h) >= 9) { fd = r.d; far = r; } }
  if (Math.min(far.w, far.h) < 15) { m.rect(Math.floor(far.cx - 8), Math.floor(far.cz - 8), 16, 16); }
  m.exit = { x: far.cx, z: far.cz }; m.rooms = rooms; rooms.forEach((r, i) => { if (r !== S && r !== far) m.nodes.push({ x: r.cx, z: r.cz, main: deg[i] > 1, end: deg[i] === 1, room: 1 }); }); m.path.fill(0);
  for (const r of rooms) if (r.big) for (let z = Math.floor(r.cz - 2); z < r.cz + 2; z++) for (let x = r.x; x < r.x + r.w; x++) m.path[z * n2 + x] = 255;
}
function arena(m, R, n) { const c = n / 2; m.disc(c, c - 4, 17.5); m.rect(Math.floor(c - 3), Math.floor(c + 8), 6, n - Math.floor(c + 8) - 6); m.disc(c, n - 10, 5); m.start = { x: c, z: n - 9 }; m.exit = { x: c, z: c - 4 }; m.arena = { x: c, z: c - 4, r: 17 }; m.nodes = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .39; m.props.push({ k: 'sutunB', x: Math.floor(c + Math.cos(a) * 14.4) + .5, z: Math.floor(c - 4 + Math.sin(a) * 14.4) + .5, rot: 0, s: 1.15, solid: 1 }); } }

// Süsler: duvar kenarları, serpme, ışıklar
const SOLID = new Set(['mezar', 'mezar2', 'oluagac', 'kaya', 'fener', 'lahit', 'sutun', 'sutun2', 'mesale', 'yanikagac', 'yanikagac2', 'kutuk', 'kortas', 'besik', 'kok', 'mantar', 'tuzkristal', 'gemikaburga', 'capa', 'mercanc', 'sandal', 'fici', 'sandik0', 'karliagac', 'buzdiken', 'sira', 'mumluk', 'heykel', 'kitaplik', 'dikenlicit', 'araba', 'kafes', 'ayna', 'vazo', 'cit', 'ocak', 'yikikev', 'turbe', 'kuyu', 'batik', 'fenerk', 'cadir', 'karaev', 'cesme']);
const LIT = { fener: 1, mesale: 1, mumluk: 1, ocak: 1.6, fenerk: 1.6, mantar: .7, kortas: .7, tuzkristal: .5 };
export const BIG_R = { ocak: 1.4, yikikev: 2.6, turbe: 2.2, kuyu: 1.2, batik: 3, fenerk: 1.8, cadir: 1.6, karaev: 2.8, cesme: 1.8 };
function decorate(m, R, zone, set) {
  const n = m.n, solid = m.solid, near = (x, z, r) => Math.hypot(x - m.start.x, z - m.start.z) < r || Math.hypot(x - m.exit.x, z - m.exit.z) < r;
  for (const p of m.props) if (p.solid) solid[Math.floor(p.z) * n + Math.floor(p.x)] = 2;
  const free = (x, z, r) => { for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (m.at(x + b, z + a)) return false; return true; };
  // büyük yapılar açıklık kenarlarına
  if (set.big.length && !zone.final) for (const nd of m.nodes) if (R.chance(.75)) { const k = R.pick(set.big), r = BIG_R[k]; for (let t = 0; t < 25; t++) { const a = R.f(0, 6.28), d = R.f(4.5, 8.5), x = nd.x + Math.cos(a) * d, z = nd.z + Math.sin(a) * d; if (near(x, z, 9) || !free(Math.floor(x), Math.floor(z), Math.ceil(r))) continue; const rot = Math.round(Math.atan2(nd.x - x, nd.z - z) / (Math.PI / 4)) * Math.PI / 4; m.props.push({ k, x, z, rot, s: 1, solid: 1, big: 1 }); const q = Math.ceil(r); for (let zz = -q; zz <= q; zz++) for (let xx = -q; xx <= q; xx++) if (Math.hypot(xx, zz) <= r) { const i = (Math.floor(z) + zz) * n + Math.floor(x) + xx; if (!solid[i]) solid[i] = 2; } if (LIT[k]) m.lights.push({ x, z, y: k === 'fenerk' ? 6 : 1.4, i: LIT[k] }); break; } }
  // serpme süsler
  const dens = set.kind === 'acik' ? .062 : .04; for (let z = 3; z < n - 3; z++) for (let x = 3; x < n - 3; x++) { if (solid[z * n + x] || near(x, z, 5)) continue; let edge = 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (solid[(z + a) * n + x + b] === 1) edge++;
    const clump = fbm(x * .13, z * .13, m.seed & 1023), pth = m.path[z * n + x] > 60, w = dens * (edge ? 2.6 : (clump > .56 ? 1.5 : .35)) * (pth && set.kind === 'acik' ? .1 : 1); if (!R.chance(w)) continue; let k = R.pick(set.props); const isL = LIT[k]; if (isL && !edge && k !== 'mantar' && k !== 'kortas' && k !== 'tuzkristal') k = R.pick(set.props);
    if (SOLID.has(k)) { // geçidi tıkama
      let op = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0], [0, 2], [0, -2]]) if (!m.at(x + a, z + b)) op++; if (op < (edge ? 5 : 8)) continue; solid[z * n + x] = 2; }
    const p = { k, x: x + .5 + (SOLID.has(k) ? 0 : R.f(-.3, .3)), z: z + .5 + (SOLID.has(k) ? 0 : R.f(-.3, .3)), rot: R.f(0, 6.28), s: R.f(.82, 1.22), solid: SOLID.has(k) ? 1 : 0 }; m.props.push(p); if (LIT[k] && SOLID.has(k)) m.lights.push({ x: p.x, z: p.z, y: k === 'mesale' ? 1.9 : 1.6, i: LIT[k] }); }
  // düzenli ışıklar: karanlıkta kalan yerlere
  const lk = set.kind === 'acik' ? 'fener' : (set.props.includes('mumluk') ? 'mumluk' : 'mesale'), gap = set.kind === 'acik' ? 15 : 10; for (let z = 4; z < n - 4; z++) for (let x = 4; x < n - 4; x++) { if (solid[z * n + x] || near(x, z, 3)) continue; let e = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (solid[(z + b) * n + x + a] === 1) e++; if (!e || !R.chance(.2)) continue; if (m.lights.some(l => Math.hypot(l.x - x, l.z - z) < gap)) continue; if (!free(x, z, 0)) continue; solid[z * n + x] = 2; m.props.push({ k: lk, x: x + .5, z: z + .5, rot: R.f(0, 6.28), s: 1, solid: 1 }); m.lights.push({ x: x + .5, z: z + .5, y: 1.9, i: 1 }); }
  if (zone.final) for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, x = m.arena.x + Math.cos(a) * 15.5, z = m.arena.z + Math.sin(a) * 15.5; m.props.push({ k: lk, x, z, rot: 0, s: 1.1, solid: 1 }); m.lights.push({ x, z, y: 1.9, i: 1.1 }); const i2 = Math.floor(z) * n + Math.floor(x); if (!solid[i2]) solid[i2] = 2; }
}
