// Bölge üretimi. Üç yerleşim: mezar (odalar ve koridorlar), mağara, kır.
import { Rng } from '../core/rng.js';
import { Grid, FLOOR, WALL, VOID } from './grid.js';

const carve = (g, x0, y0, x1, y1) => {
  for (let y = Math.max(2, y0); y <= Math.min(g.h - 3, y1); y++)
    for (let x = Math.max(2, x0); x <= Math.min(g.w - 3, x1); x++) g.cells[g.i(x, y)] = FLOOR;
};
const centre = r => ({ x: (r.x + r.w / 2) | 0, y: (r.y + r.h / 2) | 0 });

function corridor(g, rng, a, b, wide) {
  const h = wide >> 1, x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y);
  const horizFirst = rng.chance(0.5), ky = horizFirst ? a.y : b.y, kx = horizFirst ? b.x : a.x;
  carve(g, x0 - h, ky - h, x1 - h + wide - 1, ky - h + wide - 1);
  carve(g, kx - h, y0 - h, kx - h + wide - 1, y1 - h + wide - 1);
}

function crypt(g, rng) {
  const rooms = [];
  const split = (x, y, w, h, depth) => {
    const canW = w >= 20, canH = h >= 20;
    if (depth > 0 && (canW || canH)) {
      const vert = canW && (!canH || (w > h * 1.2 ? true : h > w * 1.2 ? false : rng.chance(0.5)));
      const c = Math.floor((vert ? w : h) * rng.range(0.4, 0.6));
      const A = vert ? split(x, y, c, h, depth - 1) : split(x, y, w, c, depth - 1);
      const B = vert ? split(x + c, y, w - c, h, depth - 1) : split(x, y + c, w, h - c, depth - 1);
      corridor(g, rng, centre(A), centre(B), rng.pick([2, 2, 3]));
      return rng.chance(0.5) ? A : B;
    }
    const rw = rng.int(6, Math.min(13, w - 3)), rh = rng.int(6, Math.min(13, h - 3));
    const r = { x: x + rng.int(1, w - rw - 2), y: y + rng.int(1, h - rh - 2), w: rw, h: rh };
    carve(g, r.x, r.y, r.x + rw - 1, r.y + rh - 1);
    // Sütunlu salonlar düz dikdörtgen odaları kırar.
    if (rw >= 9 && rh >= 9 && rng.chance(0.55))
      for (let py = r.y + 2; py < r.y + rh - 2; py += 4) for (let px = r.x + 2; px < r.x + rw - 2; px += 4) g.cells[g.i(px, py)] = WALL;
    rooms.push(r);
    return r;
  };
  split(1, 1, g.w - 2, g.h - 2, 5);
  // Fazladan bağlantılar: tek yollu ağaç yerine kaçış imkânı veren döngüler.
  for (let i = 0; i < Math.max(2, rooms.length >> 2); i++) corridor(g, rng, centre(rng.pick(rooms)), centre(rng.pick(rooms)), 2);
  return rooms;
}

function organic(g, rng, fill, passes) {
  const { w, h } = g;
  let a = new Uint8Array(w * h), b = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    a[y * w + x] = x < 3 || y < 3 || x > w - 4 || y > h - 4 ? 1 : rng.chance(fill) ? 1 : 0;
  for (let p = 0; p < passes; p++) {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (x < 2 || y < 2 || x > w - 3 || y > h - 3) { b[y * w + x] = 1; continue; }
      let n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy) n += a[(y + dy) * w + x + dx];
      b[y * w + x] = n > 4 || (n === 4 && a[y * w + x]) ? 1 : 0;
    }
    [a, b] = [b, a];
  }
  for (let i = 0; i < w * h; i++) g.cells[i] = a[i] ? VOID : FLOOR;
}

// En büyük parça dışındaki adacıkları kapatır, kalan zemin sayısını döndürür.
function keepLargest(g) {
  const seen = new Uint8Array(g.w * g.h);
  let best = [];
  for (let s = 0; s < seen.length; s++) {
    if (seen[s] || g.cells[s] !== FLOOR) continue;
    const comp = [s]; seen[s] = 1;
    for (let k = 0; k < comp.length; k++)
      for (const n of [comp[k] + 1, comp[k] - 1, comp[k] + g.w, comp[k] - g.w])
        if (!seen[n] && g.cells[n] === FLOOR) { seen[n] = 1; comp.push(n); }
    if (comp.length > best.length) best = comp;
  }
  const keep = new Uint8Array(g.w * g.h);
  for (const c of best) keep[c] = 1;
  for (let i = 0; i < keep.length; i++) if (g.cells[i] === FLOOR && !keep[i]) g.cells[i] = VOID;
  return best.length;
}

function farthest(g, d) {
  let bi = 0;
  for (let i = 0; i < d.length; i++) if (d[i] > d[bi]) bi = i;
  return { x: bi % g.w, y: (bi / g.w) | 0 };
}
const openAround = (g, x, y, r = 1) => {
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (!g.walk(x + dx, y + dy)) return false;
  return true;
};

/**
 * opt: { kind:'mezar'|'magara'|'kir', w, h, seed, density, arena, props:[{k,w,solid,opaque}] }
 * Dönen: { grid, start, exit, packs, chests, shrines, props, waypoint, arena }
 */
export function generate(opt) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const out = tryGenerate(opt, new Rng((opt.seed + attempt * 7919) >>> 0));
    if (out) return out;
  }
  throw new Error('bölge üretilemedi: ' + JSON.stringify(opt));
}

function tryGenerate(opt, rng) {
  const g = new Grid(opt.w, opt.h);
  if (opt.kind === 'mezar') crypt(g, rng);
  else if (opt.kind === 'magara') organic(g, rng, 0.45, 5);
  else organic(g, rng, 0.37, 4);
  const size = keepLargest(g);
  if (size < g.w * g.h * (opt.kind === 'mezar' ? 0.2 : 0.3)) return null;

  // Başlangıç ve çıkış haritanın iki ucu: rastgele noktadan en uzağa, oradan yine en uzağa.
  const floor = [];
  for (let i = 0; i < g.cells.length; i++) if (g.cells[i] === FLOOR) floor.push(i);
  const r0 = rng.pick(floor);
  const start = farthest(g, g.distance(r0 % g.w, (r0 / g.w) | 0));
  let dist = g.distance(start.x, start.y);
  const exit = farthest(g, dist);

  let arena = null;
  if (opt.arena) {
    // Boss alanı: çıkışın çevresinde geniş daire, kenarda birkaç siper.
    const R = opt.arena, cx = Math.min(g.w - R - 4, Math.max(R + 3, exit.x)), cy = Math.min(g.h - R - 4, Math.max(R + 3, exit.y));
    for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R) g.cells[g.i(cx + x, cy + y)] = FLOOR;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + 0.4;
      g.cells[g.i(Math.round(cx + Math.cos(a) * R * 0.62), Math.round(cy + Math.sin(a) * R * 0.62))] = WALL;
    }
    arena = { x: cx, y: cy, r: R };
    exit.x = cx; exit.y = cy;
    keepLargest(g);
    dist = g.distance(start.x, start.y);
    if (Math.hypot(start.x - cx, start.y - cy) < R + 10) return null;
  }
  carve(g, start.x - 1, start.y - 1, start.x + 1, start.y + 1);
  carve(g, exit.x - 1, exit.y - 1, exit.x + 1, exit.y + 1);

  for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
    if (g.get(x, y) !== VOID) continue;
    let near = false;
    for (let dy = -1; dy <= 1 && !near; dy++) for (let dx = -1; dx <= 1; dx++) if (g.get(x + dx, y + dy) === FLOOR) { near = true; break; }
    if (near) g.cells[g.i(x, y)] = WALL;
  }
  dist = g.distance(start.x, start.y);
  const pathLen = dist[g.i(exit.x, exit.y)];
  if (pathLen < (g.w + g.h) * 0.4) return null;

  const cells = [];
  for (let i = 0; i < dist.length; i++) if (dist[i] >= 0) cells.push(i);
  rng.shuffle(cells);
  const taken = [];
  const spot = (minStart, gap, r, ok = () => true) => {
    for (const c of cells) {
      const x = c % g.w, y = (c / g.w) | 0;
      if (dist[c] < minStart || !openAround(g, x, y, r) || !ok(x, y)) continue;
      if (Math.hypot(x - exit.x, y - exit.y) < 4) continue;
      if (arena && Math.hypot(x - arena.x, y - arena.y) < arena.r + 3) continue;
      if (taken.some(t => Math.hypot(t.x - x, t.y - y) < Math.min(gap, t.gap))) continue;
      const p = { x, y, gap }; taken.push(p);
      return p;
    }
    return null;
  };

  const waypoint = opt.waypoint ? spot(Math.floor(pathLen * 0.3), 6, 1) : null;
  const packs = [];
  const want = Math.round((cells.length / 85) * (opt.density ?? 1));
  for (let i = 0; i < want; i++) {
    const p = spot(13, 7, 1);
    if (!p) break;
    // Çıkışa yaklaştıkça sürüler kalabalıklaşır, seçkinler sıklaşır.
    const depth = Math.min(1, dist[g.i(p.x, p.y)] / pathLen);
    packs.push({ x: p.x, y: p.y, depth, rank: rng.chance(0.07 + depth * 0.09) ? 'essiz' : rng.chance(0.12) ? 'sampiyon' : 'sıradan' });
  }
  const chests = [], shrines = [];
  for (let i = 0; i < Math.max(2, Math.round(cells.length / 420)); i++) { const p = spot(10, 5, 1); if (p) chests.push({ x: p.x, y: p.y }); }
  for (let i = 0; i < Math.max(1, Math.round(cells.length / 900)); i++) { const p = spot(14, 8, 1); if (p) shrines.push({ x: p.x, y: p.y }); }

  const props = [];
  if (opt.props?.length) for (let i = 0; i < cells.length / 26; i++) {
    const p = spot(3, 2.2, 1);
    if (!p) break;
    const k = rng.weighted(opt.props);
    props.push({ x: p.x, y: p.y, k: k.k });
    if (k.solid) g.block[g.i(p.x, p.y)] = 1;
    if (k.opaque) g.opaque[g.i(p.x, p.y)] = 1;
  }
  // Eşyalar yolu tıkamış olabilir: tıkadıysa bu denemeyi at.
  dist = g.distance(start.x, start.y);
  for (const o of [exit, ...packs, ...chests, ...shrines, ...(waypoint ? [waypoint] : [])]) if (dist[g.i(o.x, o.y)] < 0) return null;
  return { grid: g, start, exit, packs, chests, shrines, props, waypoint, arena, pathLen, floor: cells.length };
}
