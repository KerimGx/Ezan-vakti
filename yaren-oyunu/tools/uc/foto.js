// Resim çekimi: window.cek(ad, { boy, yon, uz, y, act, at }) → dataURL
import * as THREE from 'three';
import { Canli } from './canli.js';
import { sahneKur } from './sahne.js';
import { SAAT, KAT } from './malzeme.js';
import { TURLER } from './turler.js';
let r, S, zemin;
const hazir = {};
window.cek = (ad, o = {}) => {
  const [W, H] = o.boy || [700, 700];
  if (!r) {
    r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    S = sahneKur(r, { golge: 2048 });
    zemin = new THREE.Mesh(new THREE.CircleGeometry(6, 64).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#8fae9f', roughness: 1 }));
    zemin.receiveShadow = true;
    S.s.add(zemin);
    S.s.fog = new THREE.Fog('#a9c4b8', 4, 7);
  }
  r.setSize(W, H);
  r.setClearColor(o.fon || '#a9c4b8');
  zemin.material.color.set(o.fon || '#a9c4b8');
  S.s.fog.color.set(o.fon || '#a9c4b8');
  KAT.value = o.kat || 22;
  const t0 = performance.now(),
    A = (hazir[ad] ??= new Canli(TURLER[ad])),
    sure = performance.now() - t0;
  if (o.tuysuz !== undefined) A.tuyler?.forEach(t => (t.visible = !o.tuysuz));
  S.gun.castShadow = !o.golgesiz;
  for (const k in hazir) hazir[k].removeFromParent();
  S.s.add(A);
  A.rotation.y = o.yon ?? 0.42;
  A.anim.seed = 0;
  A.anim.t = 3;
  A.anim.speed = 0;
  A.anim.blink = 9;
  A.anim.act = null;
  A.anim.sleep = !!o.uyku;
  if (o.hiz) A.anim.speed = o.hiz;
  if (o.uyku) for (let i = 0; i < 60; i++) A.update(0.05);
  for (let i = 0; i < 12; i++) A.update(0.03);
  if (o.act) {
    A.anim.play(o.act);
    for (let t = 0; t < (o.at || 0.4); t += 0.02) A.update(0.02);
  }
  if (o.yuz) {
    A.setFace(...o.yuz);
    A.yuzHedef = o.yuz;
    const e = A.anim.update;
    A.anim.update = () => {};
    for (let i = 0; i < 20; i++) A.update(0.05);
    A.anim.update = e;
  }
  A.anim.blink = 9;
  SAAT.value = o.saat ?? 1.3;
  const c = new THREE.PerspectiveCamera(o.fov || 24, W / H, 0.05, 50),
    uz = o.uz || 3.1,
    y = o.y ?? 0.56,
    e = o.eg ?? 0.16;
  c.position.set(0, y + Math.sin(e) * uz, Math.cos(e) * uz);
  c.lookAt(0, y, 0);
  r.render(S.s, c);
  let uc = 0;
  A.traverse(
    m => m.isMesh && (uc += ((m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3) * (m.geometry.isInstancedBufferGeometry ? 1 : 1)),
  );
  if (o.dok) A.traverse(m => m.isMesh && (m.geometry.index?.count || 0) / 3 > 900 && console.log((m.geometry.index.count / 3) | 0, m.geometry.type, m.material.type));
  return { u: r.domElement.toDataURL('image/png'), sure, uc: Math.round(uc), cizim: r.info.render.calls, ucgen: r.info.render.triangles };
};
