// Karşılaştırma sayfası: aynı ottomonun şimdiki ve yeni hâli, aynı ışık ve aynı kamera, ortada kayan çizgi
import * as THREE from 'three';
import { initModels, Actor, kaplamaBekle } from '../../../src/gfx/models.js';
import { U } from '../../../src/gfx/materials.js';
const $ = i => document.getElementById(i),
  TUR = [
    ['kozkuzu', 'Közkuzu', '#c8472b', 'Yünü artık kabartmalı bukleler. Aralarında kor parlıyor, başındaki alev dalgalanıyor.'],
    ['suvan', 'Suvan', '#1f6fae', 'Tel tel tüyler, kabarık göğüs ve kuyruk, bıyıklar, ışınlı yanak yüzgeçleri.'],
    ['findicik', 'Fındıcık', '#3c7d2c', 'Yumuşak tüyler, tombul yanaklar, damarlı yapraklar ve parlak gerçek bir fındık.'],
    ['karetta', 'Karetta', '#0f7078', 'Pullu deri, damarlı kabuk, sırtında taş kenarlı Pamukkale havuzları ve mercanlar.'],
  ],
  HAR = [
    ['dur', 'Dur'],
    ['yuru', 'Yürü'],
    ['happy', 'Sevin'],
    ['attack', 'Saldır'],
    ['uyu', 'Uyu'],
  ],
  az = matchMedia('(prefers-reduced-motion: reduce)').matches;
let tur = 0,
  har = 'dur',
  bol = 0.5,
  aci = 0.55,
  egim = 0.16,
  yakin = 1,
  dokun = 0,
  cift = null;
const r = new THREE.WebGLRenderer({ canvas: $('c'), antialias: true, alpha: true, powerPreference: 'high-performance' });
r.toneMapping = THREE.NoToneMapping;
r.shadowMap.enabled = true;
r.setScissorTest(true);
r.setClearColor(0, 0);
U.uFogP.value.set(900, 1000, 0, 0);
U.uWave.value.w = 0;
U.uSun.value.set(0.45, 0.75, 0.55).normalize();
const cam = new THREE.PerspectiveCamera(26, 1, 0.1, 60);
function sahne(ad) {
  const s = new THREE.Scene(),
    a = new Actor(ad, { cull: false }),
    g = new THREE.DirectionalLight('#fff0dc', 2.5);
  s.add(a);
  g.position.copy(U.uSun.value).multiplyScalar(9);
  g.castShadow = true;
  Object.assign(g.shadow.camera, { left: -1.7, right: 1.7, top: 1.7, bottom: -1.7 });
  g.shadow.mapSize.set(1024, 1024);
  const y = new THREE.Mesh(new THREE.CircleGeometry(1.15, 72), new THREE.MeshLambertMaterial({ color: '#a4d186' }));
  y.rotation.x = -Math.PI / 2;
  y.receiveShadow = true;
  s.add(g, g.target, new THREE.HemisphereLight('#dfeaff', '#b98f86', 1.55), y);
  a.anim.t = 3;
  a.anim.seed = 0;
  a.update(1 / 60);
  return { s, a };
}
const kur = {};
function sec(i) {
  tur = i;
  const ad = TUR[i][0];
  cift = kur[ad] = kur[ad] || [sahne(ad + '_e'), sahne(ad)];
  $('ne').textContent = TUR[i][3];
  $('e2').style.background = TUR[i][2];
  [...$('tur').children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  oyna(har);
}
function oyna(n) {
  har = n;
  [...$('har').children].forEach((b, k) => b.setAttribute('aria-pressed', HAR[k][0] === n));
  for (const { a } of cift) {
    a.anim.sleep = n === 'uyu';
    a.anim.speed = n === 'yuru' ? 0.55 : 0;
    if (n === 'happy' || n === 'attack') a.anim.play(n);
  }
}
function boya(id, L, f) {
  L.forEach((q, k) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = q[1];
    if (id === 'tur') b.style.setProperty('--c', q[2]);
    b.addEventListener('click', () => f(k));
    $(id).append(b);
  });
}
const cizgi = v => {
  bol = Math.max(0, Math.min(1, v));
  $('tut').style.left = `clamp(24px, ${bol * 100}%, calc(100% - 24px))`;
  $('tut').setAttribute('aria-valuenow', Math.round(bol * 100));
  $('e1').style.opacity = bol < 0.12 ? 0 : 1;
  $('e2').style.opacity = bol > 0.88 ? 0 : 1;
};
{
  const t = $('tut');
  t.addEventListener('pointerdown', e => t.setPointerCapture(e.pointerId));
  t.addEventListener('pointermove', e => {
    if (!t.hasPointerCapture(e.pointerId)) return;
    const k = $('c').getBoundingClientRect();
    cizgi((e.clientX - k.left) / k.width);
  });
  t.addEventListener('keydown', e => {
    const d = { ArrowLeft: -0.05, ArrowRight: 0.05 }[e.key];
    if (d) cizgi(bol + d);
  });
  const c = $('c'),
    P = new Map();
  let ara = 0;
  c.addEventListener('pointerdown', e => {
    c.setPointerCapture(e.pointerId);
    P.set(e.pointerId, [e.clientX, e.clientY]);
    dokun = 1;
    ara = 0;
  });
  c.addEventListener('pointermove', e => {
    const o = P.get(e.pointerId);
    if (!o) return;
    if (P.size === 1) {
      aci += (e.clientX - o[0]) * 0.011;
      egim = Math.max(-0.05, Math.min(0.9, egim + (e.clientY - o[1]) * 0.005));
    }
    P.set(e.pointerId, [e.clientX, e.clientY]);
    if (P.size === 2) {
      const [a, b] = [...P.values()],
        d = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (ara) yakin = Math.max(0.42, Math.min(1.5, (yakin * ara) / d));
      ara = d;
    }
  });
  for (const n of ['pointerup', 'pointercancel'])
    c.addEventListener(n, e => {
      P.delete(e.pointerId);
      ara = 0;
    });
  c.addEventListener(
    'wheel',
    e => {
      e.preventDefault();
      yakin = Math.max(0.42, Math.min(1.5, yakin * Math.exp(e.deltaY * 0.0012)));
    },
    { passive: false },
  );
}
let son = 0,
  say = 0,
  bas = 0,
  W = 0,
  H = 0;
function kare(t) {
  requestAnimationFrame(kare);
  const dt = Math.min(0.05, (t - son) / 1000 || 0.016),
    c = $('c');
  son = t;
  if (c.clientWidth !== W || c.clientHeight !== H) {
    W = c.clientWidth;
    H = c.clientHeight;
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    r.setSize(W, H, false);
  }
  if (!W || !H) return;
  if (!dokun && !az) aci += dt * 0.35;
  U.uTime.value = t / 1000;
  const [e, y] = cift,
    h = Math.max(y.a.height, y.a.radius * 1.5),
    dar = Math.max(1, 1 / (W / H)),
    d = h * 3.15 * dar * yakin;
  cam.aspect = W / H;
  cam.updateProjectionMatrix();
  cam.position.set(0, y.a.height * 0.5 + Math.sin(egim) * d, Math.cos(egim) * d);
  cam.lookAt(0, y.a.height * (0.52 + 0.06 * (1 - yakin)), 0);
  const x = Math.round(W * bol);
  [
    [e, 0, x],
    [y, x, W - x],
  ].forEach(([o, sx, sw]) => {
    o.a.update(dt);
    o.a.rotation.y = aci;
    if (sw < 1) return;
    r.setViewport(0, 0, W, H);
    r.setScissor(sx, 0, sw, H);
    r.render(o.s, cam);
  });
  say++;
  if (t - bas > 1000) {
    if (bas) $('hiz').textContent = `Bu cihazda saniyede ${Math.round((say * 1000) / (t - bas))} kare çiziliyor (eski ve yeni birlikte)`;
    say = 0;
    bas = t;
  }
}
(async () => {
  try {
    const y = await fetch('modeller.bin'),
      o = y.body.getReader(),
      L = [];
    let n = 0;
    for (;;) {
      const { done, value } = await o.read();
      if (done) break;
      L.push(value);
      n += value.length;
      $('yuk').firstChild.textContent = `Yükleniyor: ${(n / 1048576).toFixed(1)} MB`;
    }
    initModels(await new Blob(L).arrayBuffer());
    await kaplamaBekle(TUR.map(q => q[0]));
    boya('tur', TUR, sec);
    boya('har', HAR, k => oyna(HAR[k][0]));
    sec(0);
    cizgi(0.5);
    $('yuk').hidden = true;
    $('yuk').style.display = 'none';
    requestAnimationFrame(kare);
  } catch (e) {
    $('yuk').firstChild.textContent = 'Açılamadı. Sayfayı yenileyip tekrar dene.';
    console.error(e);
  }
})();
