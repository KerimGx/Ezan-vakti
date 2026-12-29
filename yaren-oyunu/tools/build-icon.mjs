// Uygulama simgesi: lale sorguçlu kavuğuyla Suvan, altın "O" halkasının içinde; zemin İznik çinisi → android/res/mipmap-*, android/simge-512.png
import { createRequire } from 'module';
import { build } from 'esbuild';
import path from 'path';
import fs from 'fs';
import { serve } from './dev/serve.mjs';
const require = createRequire(import.meta.url),
  { chromium } = require('playwright'),
  root = path.resolve(import.meta.dirname, '..'),
  s = await serve(root);
const b = await build({
  stdin: {
    contents: `
import * as THREE from 'three';
import { initModels, Actor, kaplamaBekle } from './src/gfx/models.js';
import { U } from './src/gfx/materials.js';
const PI = Math.PI, N = 1296;
const mat = (c, r = 0.6, m = 0, e = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, emissive: c, emissiveIntensity: e, side: THREE.DoubleSide });
/** lale: üç yapraklı, k boy, renk ve iç renk */
function lale(k, c, ic) {
  const g = new THREE.Group(), yap = (x, eg, w, m, z) => {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(-w, 0.12, -w * 0.95, 0.6, eg, 1); s.bezierCurveTo(w * 0.95, 0.6, w, 0.12, 0, 0);
    const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.05, bevelSegments: 4, curveSegments: 20 }), m); o.position.set(x, 0, z); return o; };
  g.add(yap(-0.16, -0.2, 0.36, mat(c, 0.4, 0, 0.12), 0), yap(0.16, 0.2, 0.36, mat(c, 0.4, 0, 0.12), 0), yap(0, 0, 0.3, mat(ic, 0.4, 0, 0.12), 0.08)); g.scale.setScalar(k); return g;
}
/** kavuk: dilimli kırmızı tepe, sarılmış beyaz tülbent, altın sorguç; taban yarıçapı 1 */
function kavuk() {
  const g = new THREE.Group(), P = [];
  for (let i = 0; i <= 26; i++) { const t = i / 26; P.push(new THREE.Vector2(Math.max(0.001, 0.86 * Math.pow(Math.cos(t * PI / 2), 0.62)), 0.18 + 1.5 * Math.sin(t * PI / 2))); }
  const q = new THREE.LatheGeometry(P, 160), p = q.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 - 0.085 * Math.pow(Math.abs(Math.sin(a * 6)), 0.35) + 0.085; const m = 0.915 + (k - 1) * 0.9; p.setX(i, x * m); p.setZ(i, z * m); }
  q.computeVertexNormals(); g.add(new THREE.Mesh(q, mat('#d3302f', 0.7, 0, 0.1)));
  const dg = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), mat('#ffc83d', 0.3, 0.35, 0.25)); dg.position.y = 1.72; g.add(dg);
  const bz = mat('#fffaf0', 0.85, 0, 0.1);
  for (let k = 0; k < 7; k++) { const t = k / 6, r = 0.235 - Math.abs(t - 0.45) * 0.07, e = new THREE.Mesh(new THREE.TorusGeometry(0.92 + Math.sin(t * PI) * 0.09 - t * 0.05, r, 22, 90), bz); e.rotation.x = PI / 2 + (k % 2 ? 0.13 : -0.1); e.rotation.y = (k % 3 - 1) * 0.13; e.position.y = 0.02 + t * 0.5; g.add(e); }
  // sorguç: altın çerçeve, zümrüt, lale ve iki tüy
  const S = new THREE.Group(), al = mat('#ffc233', 0.28, 0.4, 0.28); const cer = new THREE.Mesh(new THREE.SphereGeometry(0.27, 32, 24), al); cer.scale.set(1, 1.15, 0.5); const zu = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 24), mat('#0fae86', 0.12, 0, 0.3)); zu.scale.set(1, 1.15, 0.6); zu.position.z = 0.1; S.add(cer, zu);
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, o = new THREE.Mesh(new THREE.SphereGeometry(0.055, 14, 10), mat('#fffdf5', 0.2, 0, 0.3)); o.position.set(Math.cos(a) * 0.27, Math.sin(a) * 0.31, 0.06); S.add(o); }
  const L = lale(0.7, '#ff4a3d', '#ffd24a'); L.position.set(0, 0.24, 0.02); S.add(L); S.scale.setScalar(0.86); S.position.set(0, 0.3, 1.22); S.rotation.x = -0.1; g.add(S); return g;
}
const cv = (w, f) => { const c = document.createElement('canvas'); c.width = c.height = w; f(c.getContext('2d'), w); return c; };
/** çini lalesi (2B) */
function cini(g, x, y, k, a, r1, r2) {
  g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); g.lineJoin = 'round'; g.lineWidth = 0.075; g.strokeStyle = '#0c2a63';
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(0.05, 0.5, 0, 1.05); g.lineWidth = 0.13; g.strokeStyle = '#2fb59b'; g.stroke(); g.lineWidth = 0.075; g.strokeStyle = '#0c2a63';
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 1); g.bezierCurveTo(s * 0.55, 0.85, s * 0.62, 0.35, s * 0.42, 0.1); g.bezierCurveTo(s * 0.4, 0.5, s * 0.2, 0.75, 0, 1); g.fillStyle = '#2fb59b'; g.fill(); g.stroke(); }
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 0.05); g.bezierCurveTo(s * 0.62, 0, s * 0.5, -0.6, s * 0.46, -1); g.bezierCurveTo(s * 0.1, -0.75, 0, -0.4, 0, 0.05); g.fillStyle = r1; g.fill(); g.stroke(); }
  g.beginPath(); g.moveTo(0, 0.05); g.bezierCurveTo(-0.36, -0.25, -0.24, -0.75, 0, -1.05); g.bezierCurveTo(0.24, -0.75, 0.36, -0.25, 0, 0.05); g.fillStyle = r2; g.fill(); g.stroke(); g.restore();
}
window.go = async o => {
  initModels(await (await fetch('/assets/models.bin')).arrayBuffer()); await kaplamaBekle(['suvan']);
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(N, N); r.setClearColor(0, 0);
  U.uFogP.value.set(900, 1000, -99, 0); U.uSun.value.set(-0.35, 0.75, 0.6).normalize(); U.uSunCol.value.set('#fff2dc');
  const sc = new THREE.Scene(), a = new Actor('suvan', { shadow: false }), sun = new THREE.DirectionalLight('#fff0d8', 2.5); sun.position.set(-2, 4, 3.4);
  const arka = new THREE.DirectionalLight('#8fd8ff', 1.3); arka.position.set(3, 2, -2); sc.add(sun, arka, new THREE.HemisphereLight('#f2f6ff', '#f0dccb', 2.5), a);
  a.anim.t = 3; a.anim.seed = 0; a.anim.blink = 9; a.rotation.y = -0.22; a.update(0.001); a.updateMatrixWorld(true);
  const H = a.height, K = kavuk(), kb = a.B?.head || a.B?.kafa || null; K.scale.setScalar(H * o.kk); K.position.set(H * o.kx, H * o.ky, H * o.kz); K.rotation.set(o.rx, -0.22, o.rz); sc.add(K);
  const cam = new THREE.PerspectiveCamera(20, 1, 0.1, 50); cam.position.set(0, H * o.cy + H * 0.06, H * o.cd); cam.lookAt(0, H * o.cy, 0); r.render(sc, cam); const kedi = r.domElement;
  const zemin = cv(N, (g, w) => {
    let q = g.createRadialGradient(w * 0.5, w * 0.5, w * 0.2, w * 0.5, w * 0.5, w * 0.72); q.addColorStop(0, '#25b3bd'); q.addColorStop(0.5, '#1767a8'); q.addColorStop(1, '#0e2c6b'); g.fillStyle = q; g.fillRect(0, 0, w, w);
    const m = w / 2;
    for (let i = 0; i < 4; i++) { const t = PI / 4 + i * PI / 2; cini(g, m + Math.cos(t) * w * 0.306, m + Math.sin(t) * w * 0.306, w * 0.084, t + PI / 2, i % 2 ? '#ffffff' : '#ef4b3e', i % 2 ? '#7fd6ea' : '#ffd76f'); }
    for (let i = 0; i < 4; i++) for (const e of [-0.36, -0.24, 0.24, 0.36]) { const t = i * PI / 2 + e; g.beginPath(); g.arc(m + Math.cos(t) * w * 0.321, m + Math.sin(t) * w * 0.321, w * (Math.abs(e) > 0.3 ? 0.0085 : 0.0055), 0, 7); g.fillStyle = '#ffffff'; g.fill(); }
    // halkanın içi: fener ışığı
    const R = w * 0.272; g.save(); g.beginPath(); g.arc(m, m, R, 0, 7); g.clip(); q = g.createRadialGradient(m, m * 0.96, w * 0.02, m, m, R); q.addColorStop(0, '#fff0b8'); q.addColorStop(0.45, '#ffc25a'); q.addColorStop(1, '#ee6f3c'); g.fillStyle = q; g.fillRect(0, 0, w, w); g.translate(m, m); for (let i = 0; i < 16; i++) { g.rotate(PI / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(-w * 0.03, -R); g.lineTo(w * 0.03, -R); g.fillStyle = 'rgba(255,250,215,.2)'; g.fill(); } g.restore();
    // altın halka: "O"
    const hal = (k, l, c) => { g.beginPath(); g.arc(m, m, R + k, 0, 7); g.lineWidth = l; g.strokeStyle = c; g.stroke(); }; g.save(); g.shadowColor = 'rgba(5,15,50,.6)'; g.shadowBlur = w * 0.02; hal(0, w * 0.056, '#7a3d12'); g.restore(); q = g.createLinearGradient(0, m - R, 0, m + R); q.addColorStop(0, '#fff2ae'); q.addColorStop(0.35, '#ffc93c'); q.addColorStop(0.7, '#f09a1c'); q.addColorStop(1, '#ffd766'); hal(0, w * 0.043, q); hal(w * 0.013, w * 0.005, 'rgba(255,255,255,.65)');
    for (let i = 0; i < 40; i++) { const t = i / 40 * PI * 2; g.beginPath(); g.arc(m + Math.cos(t) * R, m + Math.sin(t) * R, w * 0.0055, 0, 7); g.fillStyle = '#b3541a'; g.fill(); }
  });
  const on = cv(N, (g, w) => { const m = w / 2, k = w * o.bk; g.save(); g.beginPath(); g.rect(0, 0, w, m); g.arc(m, m, w * 0.25, 0, PI); g.lineTo(0, m); g.clip(); g.shadowColor = 'rgba(70,20,20,.55)'; g.shadowBlur = w * 0.022; g.shadowOffsetY = w * 0.01; g.drawImage(kedi, m - k / 2 + w * o.bx, w * o.by, k, k); g.restore(); });
  const hep = cv(N, (g, w) => { const k = o.yak; g.beginPath(); g.roundRect(w * 0.04, w * 0.04, w * 0.92, w * 0.92, w * 0.22); g.clip(); for (const c of [zemin, on]) g.drawImage(c, w * (1 - k) / 2, w * (1 - k) / 2, w * k, w * k); });
  const dolu = cv(N, (g, w) => { const k = o.yak; for (const c of [zemin, on]) g.drawImage(c, w * (1 - k) / 2, w * (1 - k) / 2, w * k, w * k); });
  const to = (c, n) => cv(n, (g, w) => { g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, w); }).toDataURL('image/png'), R = {};
  for (const [d, m] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) R[d] = { ic_launcher: to(hep, 48 * m), ic_on: to(on, 108 * m), ic_zemin: to(zemin, 108 * m) };
  R.buyuk = to(hep, 512); R.sekme = to(hep, 96); R.dokunma = to(dolu, 192); return R;
};`,
    resolveDir: root,
  },
  bundle: true,
  write: false,
  format: 'iife',
});
const AYAR = { kk: 0.2, kx: -0.045, ky: 0.9, kz: 0.02, rx: -0.06, rz: 0.12, cy: 0.8, cd: 3.4, bk: 0.7, bx: 0.02, by: 0.14, yak: 1.4, ...JSON.parse(process.env.AYAR || '{}') };
const br = await chromium.launch(),
  p = await br.newPage();
p.on('pageerror', e => console.log('ERR', e.message));
await p.goto('http://localhost:' + s.address().port + '/');
await p.addScriptTag({ content: b.outputFiles[0].text });
const r = await p.evaluate(o => go(o), AYAR),
  cik = process.env.CIK || path.join(root, 'android'),
  w = (f, u) => {
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64'));
  };
for (const d in r) if (typeof r[d] === 'object') for (const k in r[d]) w(path.join(cik, 'res/mipmap-' + d, k + '.png'), r[d][k]);
w(path.join(cik, 'simge-512.png'), r.buyuk);
w(path.join(root, 'tools/site/simge.png'), r.sekme);
w(path.join(root, 'tools/site/dokunma.png'), r.dokunma);
console.log('simge tamam');
await br.close();
process.exit(0);
