// Bölgenin yürünebilir haritasını yazıyla döker (sınav alanı seçmek için)
import { World, Q } from '../../src/world/world.js';
import { ZONES } from '../../src/world/zones.js';
import { STORY } from '../../src/data/story.js';
import '../../src/data/story2.js';
import { acik } from '../../src/game/sinav/yol.js';
Q.grass = 0;
Q.shadow = 0;
window.harita = (id, st = 2, r = 0.5) => {
  const W = new World(id),
    f = W.Z.size / 2,
    L = [],
    T = W.Z.tower;
  for (let z = -f; z <= f; z += st) {
    let s = '';
    for (let x = -f; x <= f; x += st) {
      const y = W.height(x, z);
      let c = !W.walkable(x, z, y) ? (W.depth(x, z) > 0.3 ? '~' : '#') : !acik(W, x, z, r) ? 'o' : y < 0 ? ',' : y < 10 ? String(Math.floor(y)) : String.fromCharCode(97 + Math.floor(y) - 10);
      if (T && Math.hypot(x - T.x, z - T.z) < st * 0.7) c = 'T';
      for (const n of STORY[id]?.npc || []) if (Math.hypot(x - n.x, z - n.z) < st * 0.7) c = n.keeper || n.who === 'gece' ? 'B' : 'n';
      s += c;
    }
    L.push(String(z).padStart(4) + ' ' + s);
  }
  return `${id} ${W.Z.size} x: ${-f}..${f} adım ${st}\n` + L.join('\n');
};
