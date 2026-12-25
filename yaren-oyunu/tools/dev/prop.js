// Eşya vitrini: verilen modüldeki parçaları ızgarada çizer
import * as IL from '../../src/world/ilang.js';
import * as THREE from 'three';
import { toon, U } from '../../src/gfx/materials.js';
import * as M from '../../src/world/mobilya.js';
import * as X from '../../src/world/props2.js';
import * as P from '../../src/world/props.js';
import * as CM from '../../src/world/cami.js';
import * as PA from '../../src/world/parca.js';
import * as EG from '../../src/world/engelg.js';
import { OTG, tarifKagit, kampOcak, kazan } from '../../src/world/otg.js';
window.propShot = async (list, cols, w, h, step = 3, o = {}) => {
  const all = { ...P, ...X, ...M, ...CM, ...PA, ...EG, ...OTG, ...IL, tarifKagit, kampOcak, kazan },
    sc = new THREE.Scene();
  sc.background = new THREE.Color('#b9c4a8');
  const mat = toon({ attr: 'acol', sway: 'aux', key: 'stat' });
  U.uFogP.value.set(200, 900, 0, 0);
  U.uWave.value.set(0, 0, 9999, 0);
  if (o.gece) {
    U.uGece.value = o.gece;
    sc.background.set('#2b3160');
  }
  U.uSun.value.set(0.45, 0.75, 0.5).normalize();
  U.uSunCol.value.set('#fff0d8');
  const gr = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#a9b894' }));
  gr.position.y = -0.02;
  gr.receiveShadow = true;
  sc.add(gr);
  const rows = Math.ceil(list.length / cols);
  list.forEach((q, i) => {
    const [n, ...a] = q;
    const g = all[n](...a);
    const m = new THREE.Mesh(g.build(), mat);
    m.position.set(((i % cols) - (cols - 1) / 2) * step, o.dy?.[n] || 0, (((i / cols) | 0) - (rows - 1) / 2) * step);
    m.rotation.y = o.ry ?? 0.35;
    m.castShadow = m.receiveShadow = true;
    sc.add(m);
  });
  const s = new THREE.DirectionalLight(o.gece ? '#8fa8ff' : '#ffe9c4', o.gece ? 0.7 : 2.7);
  s.position.set(20, 36, 24);
  s.castShadow = true;
  Object.assign(s.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30, far: 120 });
  s.shadow.mapSize.set(2048, 2048);
  s.shadow.bias = -0.0006;
  s.shadow.normalBias = 0.05;
  sc.add(s, new THREE.HemisphereLight(o.gece ? '#6a7ad0' : '#cfe4ff', '#b9a58a', o.gece ? 0.7 : 1.45));
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(w, h);
  r.toneMapping = THREE.NoToneMapping;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  const p = o.p ?? 0.62,
    D = o.d || Math.max((cols * step) / (w / h), rows * step * Math.sin(p) + 2) * 1.75;
  const cam = new THREE.PerspectiveCamera(32, w / h, 0.1, 500);
  cam.position.set(0, Math.sin(p) * D + 1, Math.cos(p) * D);
  cam.lookAt(0, o.ty ?? 0.6, 0);
  r.render(sc, cam);
  return r.domElement.toDataURL('image/png');
};
