import { BINEK } from '../../src/data/binek.js';
import * as THREE from 'three';
import { initModels, Actor, modelNames, kaplamaBekle } from '../../src/gfx/models.js';
import { U } from '../../src/gfx/materials.js';
window.shots = async (names, cols, cell, opt = {}) => {
  initModels(await (await fetch('/assets/models.bin')).arrayBuffer());
  if (!names) names = modelNames();
  if (typeof names === 'string') names = modelNames().filter(n => new RegExp(names).test(n));
  await kaplamaBekle(names);
  const rows = Math.ceil(names.length / cols);
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: !!opt.alpha });
  r.setSize(cols * cell, rows * cell);
  document.body.style.margin = 0;
  document.body.appendChild(r.domElement);
  r.toneMapping = THREE.NoToneMapping;
  r.setScissorTest(true);
  r.shadowMap.enabled = true;
  U.uFogP.value.set(900, 1000, 0, 0);
  U.uWave.value.w = 0;
  U.uSun.value.set(0.45, 0.75, 0.55).normalize();
  window.info = [];
  names.forEach((n, i) => {
    const sc = new THREE.Scene();
    if (!opt.alpha) sc.background = new THREE.Color(opt.bg || '#a9cdb8');
    const a = new Actor(n, { cull: false, lo: opt.lo });
    sc.add(a);
    a.anim.t = 3;
    a.anim.seed = 0;
    a.anim.blink = 9;
    if (opt.act) {
      a.anim.play(opt.act);
      a.update(opt.at || 0.4);
    }
    if (opt.uyku) {
      a.update(0.0001);
      a.anim.sleep = true;
      for (let j = 0; j < 72; j++) a.update(1 / 30); // büyük adım yayları patlatır
    }
    if (opt.speed) {
      a.anim.speed = opt.speed;
      a.anim.phase = opt.phase ?? 1.2;
    }
    a.update(0.0001);
    if (opt.binici && BINEK[n]) {
      // binek denetimi: oturma noktasına hero1 yerleştirir
      const k = BINEK[n],
        q = new Actor('hero1', { cull: false });
      q.update(0.0001);
      q.position.set(0, a.height * k.y - 0.4 / k.s, a.height * k.z);
      q.scale.setScalar(1 / k.s);
      for (const [b, z] of [['legL', 0.55], ['legR', -0.55]]) q.B[b].rotation.set(-1.15, 0, z);
      for (const b of ['legL2', 'legR2']) q.B[b].rotation.x = 1.0;
      a.add(q);
    }
    a.rotation.y = opt.yaw ?? 0.5;
    const s = new THREE.DirectionalLight('#fff0dc', 2.5);
    s.position.copy(U.uSun.value).multiplyScalar(9);
    sc.add(s, s.target, new THREE.HemisphereLight('#dfeaff', '#b98f86', 1.55));
    if (!opt.alpha) {
      const g = new THREE.Mesh(new THREE.CircleGeometry(1.2, 40), new THREE.MeshLambertMaterial({ color: '#8fbf8f' }));
      g.rotation.x = -Math.PI / 2;
      g.receiveShadow = true;
      sc.add(g);
      s.castShadow = true;
      s.shadow.camera.left = s.shadow.camera.bottom = -2;
      s.shadow.camera.right = s.shadow.camera.top = 2;
      s.shadow.mapSize.set(512, 512);
    }
    const h = Math.max(a.height, a.radius * 1.55);
    const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 50);
    const d = h * (opt.zoom || 2.75);
    if (opt.head) {
      const p = new THREE.Vector3();
      a.B.head.getWorldPosition(p);
      cam.position.set(0, p.y + 0.15, opt.zoom || 2.2);
      cam.lookAt(0, p.y + 0.1, 0);
    } else {
      cam.position.set(0, h * 0.62 + d * 0.16, d);
      cam.lookAt(0, a.height * 0.5, 0);
    }
    const x = (i % cols) * cell,
      y = (rows - 1 - Math.floor(i / cols)) * cell;
    r.setViewport(x, y, cell, cell);
    r.setScissor(x, y, cell, cell);
    r.render(sc, cam);
  });
  return names;
};
