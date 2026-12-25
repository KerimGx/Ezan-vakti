// Çizici, ana döngü, zaman ve ara geçiş yardımcıları
import * as THREE from 'three';
import { Q } from './world/world.js';
import { golgeKare, GOLGE } from './gfx/golge.js';
import { kareBas } from './gfx/kare.js';
export const G = { t: 0, dt: 0, scene: null, cam: new THREE.PerspectiveCamera(44, 2, 0.1, 420), update: null, paused: false, speed: 1, shake: 0, don: 0 };
const jobs = new Set();
/** süre boyunca f(k) çağırır (k 0→1), bitince çözülür */
export const tween = (d, f, e = k => k * k * (3 - 2 * k)) =>
  new Promise(res => {
    const j = { t: 0, d: Math.max(0.001, d), f, e, res };
    jobs.add(j);
    f && f(e(0));
  });
export const wait = d => tween(d, null);
export const clearJobs = () => jobs.clear();
export const E = { lin: k => k, out: k => 1 - (1 - k) ** 3, in: k => k * k * k, io: k => k * k * (3 - 2 * k), back: k => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2 };
export const damp = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));
export const dampA = (a, b, l, dt) => {
  let d = (b - a) % 6.28319;
  if (d > Math.PI) d -= 6.28319;
  if (d < -Math.PI) d += 6.28319;
  return a + d * (1 - Math.exp(-l * dt));
};
export function initCore(canvas) {
  const r = (G.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false }));
  r.toneMapping = THREE.NoToneMapping;
  r.shadowMap.enabled = false; // gölgeler gfx/golge.js'te
  r.info.autoReset = true;
  r.info.golge = GOLGE;
  r.debug.checkShaderErrors = !!window.__manual;
  const size = (G.resize = () => {
    const w = innerWidth,
      h = innerHeight;
    r.setPixelRatio(Math.min(devicePixelRatio || 1, Q.dpr));
    r.setSize(w, h, false);
    G.cam.aspect = w / h;
    G.cam.updateProjectionMatrix();
  });
  addEventListener('resize', size);
  size();
  let last = 0,
    acc = 0,
    n = 0;
  const loop = now => {
    G.raf = requestAnimationFrame(loop);
    step(Math.min(0.05, (now - last) / 1000 || 0.016));
    const ms = now - last;
    last = now;
    if (ms < 1500 && !G.paused) {
      acc += Math.min(ms, 400);
      if (++n >= 90 || acc > 2400) {
        G.fps = (1000 * n) / acc;
        acc = n = 0;
        G.onfps && G.onfps(G.fps);
      }
    }
  };
  G.start = () => {
    G.start = () => {};
    last = performance.now();
    if (!window.__manual) G.raf = requestAnimationFrame(loop);
  }; // başlık hazır olunca: yavaş telefonda boş döngü yüklemenin sırasını almasın
}
const sv = new THREE.Vector3();
export function step(raw, draw = true) {
  if (!G.paused) {
    const dt = raw * G.speed * (G.don > 0 ? 0.1 : 1);
    if (G.don > 0) G.don -= raw;
    G.dt = dt;
    G.t += dt;
    for (const j of [...jobs]) {
      if (!jobs.has(j)) continue;
      j.t += dt;
      const k = Math.min(1, j.t / j.d);
      j.f && j.f(j.e(k));
      if (k >= 1) {
        jobs.delete(j);
        j.res();
      }
    }
    G.update && G.update(dt);
  }
  if (G.scene && draw) {
    if (G.shake > 0.001) {
      sv.set((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake, 0).applyQuaternion(G.cam.quaternion);
      G.cam.position.add(sv);
      ciz();
      G.cam.position.sub(sv);
      G.shake *= Math.exp(-7 * raw);
    } else ciz();
  }
}
/** bir kare: dünya matrisleri tek kez hesaplanır, gölge ve asıl çizim onları paylaşır */
function ciz() {
  const s = G.scene,
    W = s.userData.W;
  G.cam.updateMatrixWorld();
  kareBas(G.cam);
  s.updateMatrixWorld();
  if (W) {
    W.ayikla(G.cam);
    golgeKare(G.r, W, G.cam, Q);
  }
  s.matrixWorldAutoUpdate = false;
  G.r.render(s, G.cam);
  s.matrixWorldAutoUpdate = true;
}
/** dünya noktasını ekran pikseline çevirir */
export function toScreen(p, out = {}) {
  sv.copy(p).project(G.cam);
  out.x = (sv.x * 0.5 + 0.5) * innerWidth;
  out.y = (-sv.y * 0.5 + 0.5) * innerHeight;
  out.v = sv.z < 1;
  return out;
}
