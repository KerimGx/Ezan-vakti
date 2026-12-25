// Film şeridi: hareketi kare kare tek resimde gösterir.
//   node tools/dev/serit.mjs çıktı.png hücre sütun "satır" "satır" ...
// satır: model ~ her karede çalışan kod ~ aralık(sn) ~ ısınma(sn) ~ bakış açısı ~ yakınlık
// kodda: a (Actor), A (Animator), t, dt; ilerle(v, böl) yürütür, don(w) döndürür, bir(f) bir kez çalıştırır, YOK hiçbir şey
// env: SRC = başka bir kaynak kökü (önce/sonra karşılaştırması), BIN
import { createRequire } from 'module';
import { build } from 'esbuild';
import path from 'path';
import fs from 'fs';
import { serve } from './serve.mjs';
const require = createRequire(import.meta.url),
  { chromium } = require('playwright'),
  root = process.env.SRC || path.resolve(import.meta.dirname, '../..');
const [out, hucre, sutun, ...L] = process.argv.slice(2);
const js = `import * as THREE from 'three';
import { initModels, Actor } from '../../src/gfx/models.js';
import { U } from '../../src/gfx/materials.js';
import * as CAL from '../../src/gfx/calgi.js';
window.ciz = async (L, cell, cols, bin) => {
  initModels(await (await fetch(bin)).arrayBuffer());
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(cols * cell, L.length * cell);
  document.body.style.margin = 0;
  document.body.append(r.domElement);
  r.setScissorTest(true);
  r.shadowMap.enabled = true;
  U.uFogP.value.set(900, 1000, 0, 0);
  U.uWave.value.w = 0;
  U.uSun.value.set(0.45, 0.75, 0.55).normalize();
  const cv = document.createElement('canvas');
  cv.width = cv.height = 256;
  const g2 = cv.getContext('2d');
  g2.fillStyle = '#8fbf8f'; g2.fillRect(0, 0, 256, 256);
  g2.fillStyle = '#7fae82'; g2.fillRect(0, 0, 128, 128); g2.fillRect(128, 128, 128, 128);
  const tx = new THREE.CanvasTexture(cv);
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(60, 60); tx.colorSpace = THREE.SRGBColorSpace;
  L.forEach((s, row) => {
    const [model, kod = '', ara = '0.1', isin = '0', yaw = '1.25', yakin = '1'] = s.split('~').map(x => x.trim());
    const sc = new THREE.Scene();
    sc.background = new THREE.Color('#a9cdb8');
    const a = new Actor(model, { cull: false }), A = a.anim;
    sc.add(a);
    A.t = 3; A.seed = 0; A.blink = 9; A.bekle = false;
    const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshLambertMaterial({ map: tx }));
    g.rotation.x = -Math.PI / 2; g.receiveShadow = true; sc.add(g);
    const sun = new THREE.DirectionalLight('#fff0dc', 2.5);
    sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -2.4, right: 2.4, top: 2.4, bottom: -2.4 }); sun.shadow.mapSize.set(512, 512);
    sc.add(sun, sun.target, new THREE.HemisphereLight('#dfeaff', '#b98f86', 1.55));
    let t = 0; const yap = new Set(), dt = 1 / 60;
    const ilerle = (v, bol = 5) => { a.position.x += Math.sin(a.rotation.y) * v * dt; a.position.z += Math.cos(a.rotation.y) * v * dt; A.speed = v / bol; };
    const don = w => { a.rotation.y += w * dt; };
    const bir = f => { const k = String(f); if (!yap.has(k)) { yap.add(k); f(); } };
    const f = new Function('a', 'A', 't', 'dt', 'ilerle', 'don', 'bir', 'THREE', 'CAL', kod);
    const adim = () => { f(a, A, t, dt, ilerle, don, bir, THREE, CAL); a.update(dt); t += dt; };
    for (let k = 0; k < Math.round(+isin * 60); k++) adim();
    const n = Math.max(1, Math.round(+ara * 60)), h = Math.max(1.3, a.height, a.radius * 1.7) / +yakin, cam = new THREE.PerspectiveCamera(26, 1, 0.1, 80);
    for (let i = 0; i < cols; i++) {
      if (i) for (let k = 0; k < n; k++) adim(); else adim();
      const p = a.position, y = +yaw;
      sun.position.copy(U.uSun.value).multiplyScalar(9).add(p); sun.target.position.copy(p); sun.target.updateMatrixWorld();
      cam.position.set(p.x + Math.sin(y) * h * 2.65, h * 0.78, p.z + Math.cos(y) * h * 2.65); cam.lookAt(p.x, h * 0.45, p.z);
      const X = i * cell, Y = (L.length - 1 - row) * cell;
      r.setViewport(X, Y, cell, cell); r.setScissor(X, Y, cell, cell); r.render(sc, cam);
    }
  });
};`;
const s = await serve(root),
  b = await build({ stdin: { contents: js, resolveDir: path.join(root, 'tools/dev') }, bundle: true, write: false, format: 'iife' }),
  br = await chromium.launch(),
  p = await br.newPage({ viewport: { width: 1600, height: 1200 } });
p.on('pageerror', e => console.log('HATA', e.message));
p.on('console', m => /error/i.test(m.type()) && console.log(m.text().slice(0, 300)));
await p.goto('http://localhost:' + s.address().port + '/');
await p.addScriptTag({ content: b.outputFiles[0].text });
await p.evaluate(([L, c, n, B]) => ciz(L, c, n, B), [L, +hucre, +sutun, process.env.BIN || '/assets/models.bin']);
fs.writeFileSync(out, Buffer.from((await p.evaluate(() => document.querySelector('canvas').toDataURL('image/jpeg', 0.92))).split(',')[1], 'base64'));
await br.close();
process.exit(0);
