// Çalgı ve el eşyalarını kişinin kemiklerine takar: davulcu davulu boynuna asar, kemençeci yayını sağ eline alır
import * as THREE from 'three';
import { toon } from './materials.js';
import { CALGI } from '../world/yore.js';
const B0 = { chest: [0, 0.55, 0], head: [0, 0.86, 0], armL2: [0.2, 0.58, 0.01], armR2: [-0.2, 0.58, 0.01], root: [0, 0, 0] },
  GEO = {};
let M = null;
/** rol: [eşya, kemik, yer (model uzayında), dönüş, boy, renk] */
const ROL = {
  davul: [
    ['davul', 'chest', [0.02, 0.47, 0.33], [0.12, 0.12, -0.1]],
    ['tokmak', 'armR2', [-0.27, 0.44, 0.05], [0, 0.35, 0]],
    ['tokmak', 'armL2', [0.27, 0.44, 0.05], [0, -0.35, 0], 0.8],
  ],
  zurna: [['zurna', 'head', [0, 0.955, 0.24], [1.95, 0, 0]]],
  ney: [['ney', 'head', [0.02, 0.955, 0.24], [2.15, 0, 0.5]]],
  saz: [['saz', 'chest', [-0.1, 0.47, 0.25], [-0.12, 0, -1.16], 0.95]],
  kemence: [
    ['kemence', 'chest', [0.13, 0.42, 0.27], [-0.1, 0, 0.06]],
    ['yay', 'armR2', [-0.24, 0.44, 0.1], [0, -0.3, 0]],
  ],
  def: [['def', 'armL2', [0.27, 0.44, 0.08], [1.35, 0, 0.2]]],
  kasik: [
    ['kasik', 'armR2', [-0.275, 0.44, 0.03], [0.5, 0, 0.5]],
    ['kasik', 'armL2', [0.275, 0.44, 0.03], [0.5, 0, -0.5]],
  ],
  mendil: [['mendil', 'armR2', [-0.275, 0.43, 0.03], [0, 0, 1.1], 1.25]],
  mendilK: [['mendil', 'armR2', [-0.275, 0.43, 0.03], [0, 0, 1.1], 1.25, '#d8443a']],
};
/** a: Actor, rol: ROL anahtarı */
export function tak(a, rol) {
  const L = ROL[rol];
  if (!L) return;
  M = M || toon({ attr: 'acol', key: 'calgi' });
  for (const [n, k, p, q, s = 1, c] of L) {
    const b = a.B[k];
    if (!b) continue;
    const g = (GEO[n + (c || '')] = GEO[n + (c || '')] || CALGI[n](c).build()),
      m = new THREE.Mesh(g, M),
      o = B0[k];
    m.position.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]);
    m.rotation.set(...q);
    m.scale.setScalar(s);
    m.castShadow = true;
    m.userData.keep = 1;
    b.add(m);
  }
}
export const ROLLER = Object.keys(ROL);
