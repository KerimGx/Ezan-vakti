// Çalgı ve el eşyalarını kişinin kemiklerine takar: davulcu davulu boynuna asar, kemençeci yayını sağ eline alır
import * as THREE from 'three'; import { toon } from './materials.js'; import { CALGI } from '../world/yore.js';
const B0 = { chest: [0, .55, 0], head: [0, .86, 0], armL2: [.2, .58, .01], armR2: [-.2, .58, .01], root: [0, 0, 0] }, GEO = {}; let M = null;
/** rol: [eşya, kemik, yer (model uzayında), dönüş, boy, renk] */
const ROL = {
  davul: [['davul', 'chest', [.02, .47, .33], [.12, .12, -.1]], ['tokmak', 'armR2', [-.27, .44, .05], [0, .35, 0]], ['tokmak', 'armL2', [.27, .44, .05], [0, -.35, 0], .8]],
  zurna: [['zurna', 'head', [0, .955, .24], [1.95, 0, 0]]], ney: [['ney', 'head', [.02, .955, .24], [2.15, 0, .5]]],
  saz: [['saz', 'chest', [-.1, .47, .25], [-.12, 0, -1.16], .95]], kemence: [['kemence', 'chest', [.13, .42, .27], [-.1, 0, .06]], ['yay', 'armR2', [-.24, .44, .1], [0, -.3, 0]]],
  def: [['def', 'armL2', [.27, .44, .08], [1.35, 0, .2]]], kasik: [['kasik', 'armR2', [-.275, .44, .03], [.5, 0, .5]], ['kasik', 'armL2', [.275, .44, .03], [.5, 0, -.5]]],
  mendil: [['mendil', 'armR2', [-.275, .43, .03], [0, 0, 1.1], 1.25]], mendilK: [['mendil', 'armR2', [-.275, .43, .03], [0, 0, 1.1], 1.25, '#d8443a']],
};
/** a: Actor, rol: ROL anahtarı */
export function tak(a, rol) { const L = ROL[rol]; if (!L) return; M = M || toon({ attr: 'acol', key: 'calgi' }); for (const [n, k, p, q, s = 1, c] of L) { const b = a.B[k]; if (!b) continue; const g = GEO[n + (c || '')] = GEO[n + (c || '')] || CALGI[n](c).build(), m = new THREE.Mesh(g, M), o = B0[k]; m.position.set(p[0] - o[0], p[1] - o[1], p[2] - o[2]); m.rotation.set(...q); m.scale.setScalar(s); m.castShadow = true; m.userData.keep = 1; b.add(m); } }
export const ROLLER = Object.keys(ROL);
