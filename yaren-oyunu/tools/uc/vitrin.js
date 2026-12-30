// Vitrin: yeni (three.js ile kurulan) ve eski ottomonları yan yana döndürerek gösteren sayfa
import * as THREE from 'three';
import { Canli } from './canli.js';
import { sahneKur } from './sahne.js';
import { SAAT, KAT, govdeMat, R } from './malzeme.js';
import { TURLER } from './turler.js';
import { initModels, kaplamaBekle, Actor } from '../../src/gfx/models.js';
import { U } from '../../src/gfx/materials.js';
import { cl, lp } from './yontu.js';
const $ = s => document.querySelector(s),
  /** zemin rengi, yazı rengi, kaide deseni */
  RENK = {
    kozkuzu: [
      '#f4b98d',
      '#3b1a10',
      `vec3 renk(vec3 p,vec3 n){ float a=abs(gur(vec3(p.xz*5.,1.))-.5)+abs(gur(vec3(p.xz*11.,4.))-.5)*.5; return mix(${R('#2a1512')},${R('#6b4038')},smoothstep(.02,.35,a))*(.85+.3*gur(p*60.)); }`,
      `vec3 isi(vec3 p,vec3 n){ float a=abs(gur(vec3(p.xz*5.,1.))-.5)+abs(gur(vec3(p.xz*11.,4.))-.5)*.5; return ${R('#ff5a14')}*smoothstep(.07,.0,a)*(1.6+.6*sin(uSaat*1.6+p.x*6.)); }`,
    ],
    suvan: [
      '#a4dcec',
      '#0b3a4c',
      `vec3 renk(vec3 p,vec3 n){ vec2 q=p.xz*4.+vec2(sin(p.z*7.+uSaat*.7),cos(p.x*6.+uSaat*.6))*.35; float a=abs(gur(vec3(q*1.4,uSaat*.25))-.5)*2.; float r=length(p.xz); return mix(${R('#1c94b4')},${R('#7fe0ea')},smoothstep(.25,.0,a)*.8+.25*smoothstep(.2,.8,r)); }`,
    ],
    findicik: [
      '#d3dfa0',
      '#2c3410',
      `vec3 renk(vec3 p,vec3 n){ float a=fbm(vec3(p.x*9.,p.y*4.,p.z*9.)),b=gur(vec3(p.x*70.,1.,p.z*24.)); return mix(${R('#4f7f2a')},${R('#a5c653')},a*.7+b*.35); }`,
    ],
    anka: [
      '#f5d9c6',
      '#4a1f14',
      `vec3 renk(vec3 p,vec3 n){ float r=length(p.xz),a=atan(p.z,p.x); float y=abs(fract(a/6.2832*8.)-.5)*2.; float yl=smoothstep(.01,-.01,r-mix(.62,.3,y)); vec3 c=mix(${R('#7d2f2a')},${R('#e8a83c')},max(yl*.85,smoothstep(.012,.004,abs(r-.66)))); return c*(.88+.24*gur(p*50.)); }`,
    ],
    nevresik: ['#4c5a94', '#ffffff', `vec3 renk(vec3 p,vec3 n){ return mix(${R('#8ea2e0')},${R('#dfe8ff')},fbm(p*vec3(5.,3.,5.)+vec3(0.,0.,uSaat*.05))); }`],
  },
  HAREKET = {
    quad: ['Dur', 'Yürü', 'Koş', 'Saldır', 'Sevin', 'Uyu'],
    biped: ['Dur', 'Yürü', 'Koş', 'Saldır', 'Sevin', 'Uyu'],
    bird: ['Dur', 'Yürü', 'Uç', 'Saldır', 'Sevin', 'Uyu'],
    spirit: ['Dur', 'Süzül', 'Uç', 'Saldır', 'Sevin', 'Uyu'],
  },
  ADLAR = Object.keys(TURLER),
  D = { ad: null, gor: 'yeni', har: 'Dur', yaw: 0.45, pit: 0.14, uz: 1, oto: !matchMedia('(prefers-reduced-motion:reduce)').matches, vy: 0 },
  M = {}; // kurulanlar
const tuval = $('canvas'),
  r = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' }),
  yeniS = sahneKur(r, { golge: 1024 }),
  kam = new THREE.PerspectiveCamera(24, 1, 0.05, 40);
let pr = Math.min(devicePixelRatio || 1, 2);
KAT.value = 20;
r.setPixelRatio(pr);
r.setScissorTest(true);
// eski modeller oyundaki ışıkla ayrı sahnede
const eskiS = new THREE.Scene(),
  eg = new THREE.DirectionalLight('#fff0d8', 2.7);
eg.position.set(-1.8, 3.2, 2.4);
eg.castShadow = true;
eg.shadow.mapSize.set(1024, 1024);
Object.assign(eg.shadow.camera, { left: -1.4, right: 1.4, top: 1.6, bottom: -1, near: 1, far: 8 });
eskiS.add(eg, new THREE.HemisphereLight('#dfeaff', '#c9a88f', 1.7));
U.uFogP.value.set(900, 1000, -99, 0);
U.uSun.value.set(-0.45, 0.75, 0.5);
// kaide
const kg = new THREE.LatheGeometry(
    [
      [0, 0],
      [0.3, 0],
      [0.6, 0],
      [0.74, -0.002],
      [0.765, -0.012],
      [0.775, -0.035],
      [0.77, -0.075],
      [0.74, -0.09],
      [0, -0.09],
    ].map(a => new THREE.Vector2(...a)),
    72,
  ),
  nk = kg.attributes.position.count;
kg.setAttribute('aAo', new THREE.BufferAttribute(new Float32Array(nk).fill(1), 1));
kg.setAttribute('aTuy', new THREE.BufferAttribute(new Float32Array(nk * 4), 4));
kg.index.array.reverse();
kg.computeVertexNormals();
const zemin = s => {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(9, 9).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.24 }));
    g.position.y = -0.09;
    g.receiveShadow = true;
    s.add(g);
    return g;
  },
  z1 = zemin(yeniS.s),
  z2 = zemin(eskiS),
  kaide = {};
function kur(ad) {
  if (M[ad]) return M[ad];
  const t = performance.now(),
    A = new Canli(TURLER[ad]),
    [, , renk, isi] = RENK[ad],
    m = govdeMat({ renk, isi, puruz: ad === 'suvan' ? 0.12 : 0.85, rimK: 0.15 });
  kaide[ad] = [new THREE.Mesh(kg, m), new THREE.Mesh(kg, m)];
  kaide[ad].forEach(k => (k.receiveShadow = true));
  M[ad] = { A, sure: performance.now() - t };
  return M[ad];
}
let eskiHazir;
/** eski modellerin paketi sayfanın içinde durur; ilk istendiğinde açılır */
async function eskiKur(ad) {
  eskiHazir ??= (async () => {
    const b = atob($('#eskiler').textContent.trim()),
      u = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    initModels(u.buffer);
  })();
  await eskiHazir;
  await kaplamaBekle([ad]);
  if (!M[ad].E) {
    // karşılaştırma adil olsun: eski model de yeniyle aynı boyda durur
    const E = (M[ad].E = new Actor(ad, { cull: false }));
    E.scale.setScalar((TURLER[ad].boy / E.height) * (ad === 'anka' ? 1.08 : 1));
  }
  return M[ad].E;
}
function uygula(a) {
  if (!a) return;
  const h = D.har;
  a.anim.sleep = h === 'Uyu';
  a.anim.speed = h === 'Yürü' ? 1.3 : h === 'Süzül' ? 1.6 : h === 'Koş' ? 3.4 : h === 'Uç' ? 4 : 0;
  if (h === 'Saldır') a.anim.play('attack', null, { tur: 'atil' });
  if (h === 'Sevin') a.anim.play('happy');
}
const bekle = () => new Promise(f => requestAnimationFrame(() => setTimeout(f, 0)));
let sira = 0;
async function sec(ad) {
  const no = ++sira;
  D.ad = ad;
  const [fon, yazi] = RENK[ad],
    t = TURLER[ad];
  document.body.style.setProperty('--fon', fon);
  document.body.style.setProperty('--yazi', yazi);
  document.body.classList.toggle('gece', yazi === '#ffffff');
  $('h1').textContent = t.isim;
  $('#soz').textContent = SOZ[ad];
  document.querySelectorAll('#turler button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ad === ad));
  hareketler(t.meta.plan);
  if (!M[ad]) {
    $('#durum').textContent = t.isim + ' kuruluyor…';
    await bekle();
  }
  kur(ad);
  if (D.gor !== 'yeni') {
    if (!M[ad].E) $('#durum').textContent = 'Eski model açılıyor…';
    await eskiKur(ad).catch(e => console.error(e));
  }
  if (no !== sira) return;
  for (const k of ADLAR)
    if (M[k]) {
      M[k].A.removeFromParent();
      M[k].E?.removeFromParent();
      kaide[k].forEach(q => q.removeFromParent());
    }
  yeniS.s.add(M[ad].A, kaide[ad][0]);
  if (M[ad].E) eskiS.add(M[ad].E, kaide[ad][1]);
  yeniS.s.background = eskiS.background = new THREE.Color(fon);
  const kg2 = new THREE.Color(fon).multiplyScalar(0.35);
  z1.material.color.copy(kg2);
  z2.material.color.copy(kg2);
  $('#durum').textContent = '';
  uygula(M[ad].A);
  uygula(M[ad].E);
  boyut();
}
const SOZ = {
  kozkuzu: 'Yünü burgu burgu közden kıvrımlar; gözünde alev, tepesinde sahiden yanan ateş.',
  suvan: 'Tek tek tüyler, iki ayrı renkte cam gözler, ışığı geçiren yanak yüzgeçleri.',
  findicik: 'Peluş gibi kürk, damarlı yapraktan yaka, tepesinde cilalı bir fındık.',
  anka: 'Her teleği ayrı ayrı yerleştirildi; kuyruğu ve kanat uçları kor gibi ışır.',
  nevresik: 'Eteği delikli dantel, çiçekleri işleme; içinden ay ışığı sızar.',
};
function hareketler(plan) {
  const L = HAREKET[plan];
  if (!L.includes(D.har)) D.har = 'Dur';
  $('#hareket').replaceChildren(
    ...L.map(h => {
      const b = document.createElement('button');
      b.textContent = h;
      b.type = 'button';
      b.setAttribute('aria-pressed', h === D.har);
      b.onclick = () => {
        D.har = h;
        for (const q of $('#hareket').children) q.setAttribute('aria-pressed', q === b);
        uygula(M[D.ad]?.A);
        uygula(M[D.ad]?.E);
      };
      return b;
    }),
  );
}
let W = 1,
  H = 1,
  ust = 0,
  alt = 0;
function boyut() {
  W = innerWidth;
  H = innerHeight;
  r.setSize(W, H, false);
  ust = $('header').getBoundingClientRect().bottom;
  document.body.style.setProperty('--ust', ust + 'px');
  alt = H - $('footer').getBoundingClientRect().top;
}
addEventListener('resize', boyut);
// ---- parmak ve fare
const P = new Map();
let ara = 0;
tuval.addEventListener('pointerdown', e => {
  tuval.setPointerCapture(e.pointerId);
  P.set(e.pointerId, [e.clientX, e.clientY]);
  D.oto = false;
  ara = 0;
});
tuval.addEventListener('pointermove', e => {
  const p = P.get(e.pointerId);
  if (!p) return;
  const dx = e.clientX - p[0],
    dy = e.clientY - p[1];
  P.set(e.pointerId, [e.clientX, e.clientY]);
  if (P.size === 1) {
    D.yaw += dx * 0.009;
    D.vy = dx * 0.009;
    D.pit = cl(D.pit + dy * 0.006, -0.12, 1.1);
  } else {
    const [a, b] = [...P.values()],
      m = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (ara) D.uz = cl((D.uz * ara) / m, 0.34, 1.6);
    ara = m;
  }
});
const birak = e => {
  P.delete(e.pointerId);
  ara = 0;
};
tuval.addEventListener('pointerup', birak);
tuval.addEventListener('pointercancel', birak);
tuval.addEventListener(
  'wheel',
  e => {
    e.preventDefault();
    D.uz = cl(D.uz * Math.exp(e.deltaY * 0.0012), 0.34, 1.6);
  },
  { passive: false },
);
tuval.addEventListener('keydown', e => {
  const k = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
  if (!k) return;
  e.preventDefault();
  D.oto = false;
  D.yaw += k[0];
  D.pit = cl(D.pit + k[1], -0.12, 1.1);
});
const yk = new THREE.Vector3();
function ciz(s, x, w, A) {
  const t = TURLER[D.ad],
    h = Math.max(60, H - ust - alt),
    uc = D.har === 'Uç' ? 1 : 0,
    boy = t.boy * (1.16 + uc * 0.34) + 0.1,
    en = t.en * (2.1 + uc * 0.5),
    tg = Math.tan((kam.fov * Math.PI) / 360),
    // ottomon, başlık ile düğmeler arasındaki boşluğa sığsın
    uz = Math.max(((boy / 2) * H) / h / tg, ((en / 2) * H) / w / tg) * D.uz,
    y = lp(t.boy * (0.5 + uc * 0.2), t.boy * (0.66 + uc * 0.3), cl((1 - D.uz) / 0.6));
  kam.aspect = w / H;
  kam.setViewOffset(w, H, 0, ((alt - ust) / 2) * Math.min(1, D.uz + 0.2), w, H);
  kam.position.set(0, y + Math.sin(D.pit) * uz, Math.cos(D.pit) * uz);
  kam.lookAt(0, y, 0);
  A.rotation.y = D.yaw;
  if (A instanceof Canli) {
    // gözler bakana bakar
    yk.copy(kam.position);
    A.B.head.worldToLocal(yk).normalize();
    const g = yk.z > 0.1 && D.har !== 'Uyu' ? 1 : 0;
    A.bakX = lp(A.bakX, g * yk.x * 0.4, 0.1);
    A.bakY = lp(A.bakY, g * yk.y * 0.3, 0.1);
  }
  r.setViewport(x, 0, w, H);
  r.setScissor(x, 0, w, H);
  r.toneMapping = s === yeniS.s ? THREE.NeutralToneMapping : THREE.NoToneMapping;
  r.render(s, kam);
}
let son = 0,
  yavas = 0,
  n = 0;
function kare(t) {
  requestAnimationFrame(kare);
  const ham = (t - son) / 1000,
    dt = Math.min(0.05, ham);
  son = t;
  const m = M[D.ad];
  if (!m || !m.A.parent || D.dur === 0) return;
  if (D.dur) D.dur--; // deneme: verilen sayıda kare çizip durur
  // cihaz yetişemiyorsa önce tüy katmanı, sonra çözünürlük iner
  if (ham < 0.5 && !document.hidden) {
    yavas = lp(yavas, ham, 0.05);
    if (++n > 50 && yavas > 0.03 && (KAT.value > 10 || pr > 1)) {
      if (KAT.value > 10) KAT.value -= 4;
      else r.setPixelRatio((pr = Math.max(1, pr - 0.35)));
      boyut();
      n = 0;
      yavas = 0.02;
    }
  }
  SAAT.value += dt;
  U.uTime.value += dt;
  if (D.oto) D.yaw += dt * 0.28;
  else if (!P.size) {
    D.yaw += D.vy;
    D.vy *= 0.92;
  }
  const cift = D.gor === 'yan' && m.E;
  if (D.gor !== 'eski' || !m.E) {
    m.A.update(dt);
    ciz(yeniS.s, cift ? W / 2 : 0, cift ? W / 2 : W, m.A);
  }
  if (D.gor !== 'yeni' && m.E) {
    m.E.update(dt);
    ciz(eskiS, 0, cift ? W / 2 : W, m.E);
  }
}
for (const b of document.querySelectorAll('#gorunum button'))
  b.onclick = () => {
    D.gor = b.dataset.g;
    for (const q of document.querySelectorAll('#gorunum button')) q.setAttribute('aria-pressed', q === b);
    document.body.classList.toggle('yan', D.gor === 'yan');
    sec(D.ad);
  };
for (const b of document.querySelectorAll('#turler button')) b.onclick = () => sec(b.dataset.ad);
window.VITRIN = { D, M, sec, r, KAT, kur, yeniS, eskiS, kam };
boyut();
document.fonts?.ready.then(boyut);
sec(ADLAR.includes(location.hash.slice(1)) ? location.hash.slice(1) : ADLAR[0]).then(() => requestAnimationFrame(kare));
