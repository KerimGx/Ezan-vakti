// Izgara yardımcıları: geçilebilirlik, mesafe alanı, görüş hattı, görüş alanı, çarpışma.
export const VOID = 0, FLOOR = 1, WALL = 2;

export class Grid {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.cells = new Uint8Array(w * h);
    this.block = new Uint8Array(w * h);   // zemin üstünde yürümeyi engelleyen eşya
    this.opaque = new Uint8Array(w * h);  // görüşü kesen eşya
  }
  i(x, y) { return y * this.w + x; }
  inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  get(x, y) { return this.inside(x, y) ? this.cells[y * this.w + x] : VOID; }
  walk(x, y) {
    if (!this.inside(x, y)) return false;
    const i = y * this.w + x;
    return this.cells[i] === FLOOR && !this.block[i];
  }
  sight(x, y) {
    if (!this.inside(x, y)) return false;
    const i = y * this.w + x;
    return this.cells[i] === FLOOR && !this.opaque[i];
  }

  // (sx,sy) hücresinden bütün hücrelere adım sayısı; ulaşılamayan = -1.
  // max verilirse o mesafede durur (canavarlar için oyuncunun çevresi yeter).
  distance(sx, sy, max = Infinity, out = null) {
    const d = out || new Int16Array(this.w * this.h);
    d.fill(-1);
    if (!this.walk(sx, sy)) return d;
    const q = this._q || (this._q = new Int32Array(this.w * this.h));
    let a = 0, b = 0;
    q[b++] = this.i(sx, sy); d[q[0]] = 0;
    while (a < b) {
      const c = q[a++], x = c % this.w, y = (c / this.w) | 0, n = d[c] + 1;
      if (n > max) break;
      if (d[c + 1] < 0 && this.walk(x + 1, y)) { d[c + 1] = n; q[b++] = c + 1; }
      if (d[c - 1] < 0 && this.walk(x - 1, y)) { d[c - 1] = n; q[b++] = c - 1; }
      if (d[c + this.w] < 0 && this.walk(x, y + 1)) { d[c + this.w] = n; q[b++] = c + this.w; }
      if (d[c - this.w] < 0 && this.walk(x, y - 1)) { d[c - this.w] = n; q[b++] = c - this.w; }
    }
    return d;
  }

  // Mesafe alanında aşağı iniş yönü; köşe kesmez. null = yol yok ya da varıldı.
  descend(d, fx, fy) {
    const x = Math.floor(fx), y = Math.floor(fy);
    if (!this.inside(x, y)) return null;
    let best = d[this.i(x, y)], bx = 0, by = 0;
    if (best < 0) best = 32767;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      if (!this.walk(x + dx, y + dy)) continue;
      if (dx && dy && !(this.walk(x + dx, y) && this.walk(x, y + dy))) continue;
      const v = d[this.i(x + dx, y + dy)];
      if (v >= 0 && v < best) { best = v; bx = dx; by = dy; }
    }
    if (!bx && !by) return null;
    const tx = x + bx + 0.5 - fx, ty = y + by + 0.5 - fy, l = Math.hypot(tx, ty) || 1;
    return { x: tx / l, y: ty / l };
  }

  // Kesintisiz görüş hattı (DDA).
  los(x0, y0, x1, y1) {
    let x = Math.floor(x0), y = Math.floor(y0);
    const ex = Math.floor(x1), ey = Math.floor(y1);
    const dx = x1 - x0, dy = y1 - y0;
    const sx = Math.sign(dx), sy = Math.sign(dy);
    const ddx = dx ? Math.abs(1 / dx) : Infinity, ddy = dy ? Math.abs(1 / dy) : Infinity;
    let tx = dx ? (sx > 0 ? x + 1 - x0 : x0 - x) * ddx : Infinity;
    let ty = dy ? (sy > 0 ? y + 1 - y0 : y0 - y) * ddy : Infinity;
    for (let n = Math.abs(ex - x) + Math.abs(ey - y) + 1; n > 0; n--) {
      if (!this.sight(x, y)) return false;
      if (x === ex && y === ey) return true;
      if (tx < ty) { x += sx; tx += ddx; } else { y += sy; ty += ddy; }
    }
    return true;
  }

  // Özyinelemeli gölge düşürme. vis[i] = 1: hücre görünür (duvarlar dahil).
  fov(cx, cy, r, vis) {
    vis.fill(0);
    if (!this.inside(cx, cy)) return;
    vis[this.i(cx, cy)] = 1;
    const M = [[1, 0, 0, 1], [0, 1, 1, 0], [0, -1, 1, 0], [-1, 0, 0, 1], [-1, 0, 0, -1], [0, -1, -1, 0], [0, 1, -1, 0], [1, 0, 0, -1]];
    for (const m of M) this._cast(cx, cy, 1, 1, 0, r, m, vis);
  }
  _cast(cx, cy, row, start, end, r, m, vis) {
    if (start < end) return;
    let ns = start;
    for (let j = row; j <= r; j++) {
      let blocked = false;
      for (let dx = -j, dy = -j; dx <= 0; dx++) {
        const X = cx + dx * m[0] + dy * m[1], Y = cy + dx * m[2] + dy * m[3];
        const l = (dx - 0.5) / (dy + 0.5), rr = (dx + 0.5) / (dy - 0.5);
        if (start < rr) continue;
        if (end > l) break;
        if (dx * dx + dy * dy <= r * r && this.inside(X, Y)) vis[this.i(X, Y)] = 1;
        const solid = !this.sight(X, Y);
        if (blocked) {
          if (solid) ns = rr; else { blocked = false; start = ns; }
        } else if (solid && j < r) {
          blocked = true;
          this._cast(cx, cy, j + 1, start, l, r, m, vis);
          ns = rr;
        }
      }
      if (blocked) break;
    }
  }

  // Daire gövdeyi eksen eksen kaydırarak taşır; duvar boyunca akar.
  move(o, dx, dy, r = 0.28) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 0.2));
    let hit = false;
    for (let s = 0; s < steps; s++) {
      const nx = o.x + dx / steps;
      if (this.free(nx, o.y, r)) o.x = nx; else hit = true;
      const ny = o.y + dy / steps;
      if (this.free(o.x, ny, r)) o.y = ny; else hit = true;
    }
    return hit;
  }
  free(x, y, r) {
    return this.walk(Math.floor(x - r), Math.floor(y - r)) && this.walk(Math.floor(x + r), Math.floor(y - r)) &&
      this.walk(Math.floor(x - r), Math.floor(y + r)) && this.walk(Math.floor(x + r), Math.floor(y + r));
  }
}
