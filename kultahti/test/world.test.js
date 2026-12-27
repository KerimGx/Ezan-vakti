import test from 'node:test';
import assert from 'node:assert/strict';
import { generate } from '../src/world/gen.js';
import { Grid, FLOOR, WALL } from '../src/world/grid.js';

const props = [{ k: 'a', w: 1, solid: true, opaque: true }, { k: 'b', w: 2 }];
for (const kind of ['mezar', 'magara', 'kir']) for (const arena of [0, 8])
  test(`${kind} arena=${arena}: 250 harita da baştan sona oynanabilir`, () => {
    let packs = 0;
    for (let seed = 1; seed <= 250; seed++) {
      const m = generate({ kind, w: 72, h: 72, seed: seed * 104729, density: 1, arena, props, waypoint: true });
      const g = m.grid, d = g.distance(m.start.x, m.start.y), at = o => d[g.i(o.x, o.y)];
      for (const o of [m.exit, m.waypoint, ...m.packs, ...m.chests, ...m.shrines].filter(Boolean)) assert.ok(at(o) >= 0, `tohum ${seed}: ulaşılamayan nokta`);
      for (const p of m.packs) assert.ok(at(p) >= 13, 'sürü başlangıca çok yakın');
      for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) if (g.get(x, y) === FLOOR)
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) assert.ok(g.get(x + a, y + b) === FLOOR || g.get(x + a, y + b) === WALL, 'zemin boşluğa açılıyor');
      packs += m.packs.length;
    }
    assert.ok(packs / 250 >= 8, 'ortalama sürü sayısı az: ' + packs / 250);
  });

test('aynı tohum aynı haritayı verir', () => {
  const o = { kind: 'mezar', w: 60, h: 60, seed: 42, props };
  assert.deepEqual(generate(o).grid.cells, generate(o).grid.cells);
});

test('mesafe alanını izleyen canavar oyuncuya ulaşır, duvara girmez', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const m = generate({ kind: 'mezar', w: 60, h: 60, seed: seed * 31, props }), g = m.grid;
    const d = g.distance(m.start.x, m.start.y), o = { x: m.exit.x + 0.5, y: m.exit.y + 0.5 };
    let n = 0;
    while (Math.hypot(o.x - m.start.x - 0.5, o.y - m.start.y - 0.5) > 1 && n++ < 9000) {
      const v = g.descend(d, o.x, o.y);
      if (!v) break;
      g.move(o, v.x * 0.08, v.y * 0.08);
      assert.ok(g.free(o.x, o.y, 0.28));
    }
    assert.ok(Math.hypot(o.x - m.start.x - 0.5, o.y - m.start.y - 0.5) <= 1.5, `tohum ${seed}: canavar takıldı (${o.x},${o.y})`);
  }
});

test('görüş: duvar arkası görünmez, görüş hattı karşılıklıdır', () => {
  const g = new Grid(20, 20);
  for (let y = 1; y < 19; y++) for (let x = 1; x < 19; x++) g.cells[g.i(x, y)] = FLOOR;
  for (let y = 0; y < 20; y++) g.cells[g.i(10, y)] = WALL;
  const vis = new Uint8Array(400);
  g.fov(5, 10, 14, vis);
  assert.equal(vis[g.i(8, 10)], 1); assert.equal(vis[g.i(10, 10)], 1); assert.equal(vis[g.i(13, 10)], 0);
  assert.equal(g.los(5.5, 10.5, 15.5, 10.5), false);
  assert.equal(g.los(5.5, 3.2, 8.5, 15.7), true);
});
