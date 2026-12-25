// Etkinliklerin ortak üç boyutlu parçaları: kümeler, halkalar, işaretler, ekrandaki yazılar
import * as THREE from 'three';
import { G, toScreen } from '../../core.js';
import { F } from '../field.js';
import { toon } from '../../gfx/materials.js';
import { glowSprite } from '../../gfx/fx.js';
import { Geo } from '../../world/kit.js';
import { h } from '../../ui/dom.js';
export { Geo, glowSprite };
let M = null;
const mal = () => (M = M || toon({ attr: 'acol' }));
/** Geo → sahne nesnesi */
export function parca(g, golge = 1) {
  const m = new THREE.Mesh(g.build(), mal());
  m.castShadow = !!golge;
  m.receiveShadow = false;
  return m;
}
/** etkinliğin nesne kümesi: tur bitince kendiliğinden kalkar */
export function kume(O) {
  const k = new THREE.Group(),
    W = F.W;
  W.scene.add(k);
  O.sil(() => {
    W.scene?.remove(k);
    k.traverse(o => {
      if (o.geometry && !o.isSprite) o.geometry.dispose();
      if (o.material && o.material !== M) o.material.dispose();
    });
  });
  return k;
}
/** ışıklı, saydam düz malzeme */
export const isikli = (c, a = 0.8, add = 1) =>
  new THREE.MeshBasicMaterial({
    color: c,
    transparent: true,
    opacity: a,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
    blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
  });
export const halka = (r, c, ince = 0.07, a = 0.9) => new THREE.Mesh(new THREE.TorusGeometry(r, ince, 8, 36), isikli(c, a, 0));
/** yerde yatan daire/halka */
export function yerHalka(r0, r1, c, a = 0.55, add = 1) {
  const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 40).rotateX(-Math.PI / 2), isikli(c, a, add));
  m.renderOrder = 3;
  return m;
}
/** havada zıplayan ok */
export function okIsaret(c = '#ffd76f') {
  const g = new Geo();
  g.lathe(
    [
      [0.001, 0],
      [0.34, 0.5],
      [0.14, 0.5],
      [0.14, 0.95],
      [0.001, 0.95],
    ],
    10,
    c,
    { em: 0.7 },
  );
  return parca(g, 0);
}
const v = new THREE.Vector3();
/** dünyadaki bir noktaya yazı bağla */
export class Etiket {
  constructor(O, c, ...k) {
    this.el = h('div', 'mark ' + c, ...k);
    O.el.append(this.el);
  }
  yer(x, y, z, uz = 40) {
    v.set(x, y, z);
    const s = toScreen(v),
      ac = s.v && v.distanceTo(G.cam.position) < uz && s.x > -80 && s.x < innerWidth + 80;
    if (this.ac !== ac) {
      this.ac = ac;
      this.el.style.display = ac ? '' : 'none';
    }
    if (ac) this.el.style.transform = `translate(-50%,-100%) translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`;
  }
}
export const kivilcim = (x, y, z, c = ['#ffe9a0', '#ffffff'], n = 14, o = {}) =>
  F.fx?.emit({ kind: 'star', n, p: { x, y, z }, r: 0.3, sp: [0.8, 2.2], v: [0, 1.2, 0], c, s: [0.16, 0.36], life: 0.8, ...o });
export const toz = (x, y, z, c, n = 8) =>
  F.fx?.emit({ kind: 'smoke', n, p: { x, y, z }, r: 0.3, sp: [0.5, 1.4], v: [0, 0.6, 0], c: c || F.W.Z.pal.path, s: 0.2, s1: 0.9, life: 0.7, a: 0.5, add: false });
