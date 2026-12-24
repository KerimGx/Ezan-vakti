// Bölgeye kuşbakışı bakar: ızgara, koordinatlar, kişiler ve verilen işaretler (tarayıcıda çalışır; kus.cjs sürer)
import * as THREE from 'three';
import { U } from '../../src/gfx/materials.js';
import { World, Q } from '../../src/world/world.js';
import { newGame } from '../../src/game/state.js';
import { STORY } from '../../src/data/story.js';
import '../../src/data/yolcular.js';
import '../../src/data/mekke.js';
import '../../src/data/kultur.js';
Q.grass = 0;
newGame('x', 'hero1');
window.kus = (id, px, isaret = [], kes) => {
  const W = new World(id, { lit: true }),
    r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }),
    [x0, z0, x1, z1] = kes || [-W.Z.size / 2, -W.Z.size / 2, W.Z.size / 2, W.Z.size / 2],
    k = px / (x1 - x0),
    H = Math.round((z1 - z0) * k);
  r.setSize(px, H);
  document.body.style.margin = 0;
  document.body.style.position = 'relative';
  document.body.append(r.domElement);
  W.apply();
  U.uFogP.value.set(900, 1000, 0, 0);
  const c = new THREE.OrthographicCamera(x0, x1, -z0, -z1, 0.1, 300);
  c.position.set(0, 120, 0);
  c.rotation.set(-Math.PI / 2, 0, 0);
  W.update(0.016, 1, new THREE.Vector3(0, 0, 0), c);
  c.updateMatrixWorld();
  U.uFogP.value.set(900, 1000, 0, 0);
  r.render(W.scene, c);
  const yz = (x, z, t, col, s = 11) => {
    const e = document.createElement('div');
    e.textContent = t;
    e.style.cssText = `position:absolute;left:${(x - x0) * k}px;top:${(z - z0) * k}px;transform:translate(-50%,-50%);font:700 ${s}px sans-serif;color:${col};text-shadow:0 0 2px #000,0 0 2px #000`;
    document.body.append(e);
  };
  for (let a = Math.ceil(x0 / 10) * 10; a < x1; a += 10) for (let b = Math.ceil(z0 / 10) * 10; b < z1; b += 10) yz(a, b, a % 20 || b % 20 ? '+' : `${a},${b}`, '#fff', 9);
  for (const n of STORY[id]?.npc || []) yz(n.x, n.z, n.who || n.tr, '#ffd23f');
  for (const o of STORY[id]?.obj || []) yz(o.x, o.z, o.id || 'n', '#7fe0ff');
  for (const g of W.Z.wild || []) yz(g.x, g.z, 'Y' + g.r, '#ff8f8f');
  for (const q of isaret) yz(q[0], q[1], q[2] || 'X', q[3] || '#ff40ff', 12);
};
