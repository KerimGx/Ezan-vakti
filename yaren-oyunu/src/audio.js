// Ses katmanı: müzik (geçişli döngü), efektler, ortam, yaren sesleri. Dosyalar tools/build_audio.py ile üretilir.
import { SET } from './game/state.js';
import { SPECIES } from './data/species.js';
let C = null,
  mg,
  mb,
  sg,
  ag,
  man = null;
const buf = new Map();
let cur = null,
  amb0 = null,
  want = null,
  ambW = null;
const last = {};
export function initAudio(m) {
  man = m;
  const go = () => {
    if (!C) {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      C = new A({ latencyHint: 'interactive' });
      const cp = C.createDynamicsCompressor();
      cp.threshold.value = -12;
      cp.ratio.value = 4;
      cp.connect(C.destination);
      mg = C.createGain();
      mb = C.createGain();
      mb.connect(mg);
      sg = C.createGain();
      ag = C.createGain();
      mg.connect(cp);
      sg.connect(cp);
      ag.connect(cp);
      setVol();
      preload();
    }
    if (C.state !== 'running') C.resume();
    if (want && !cur) music(want);
    if (ambW && !amb0) amb(ambW);
  };
  for (const e of ['pointerdown', 'touchend', 'keydown', 'click']) addEventListener(e, go, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!C) return;
    document.hidden ? C.suspend() : C.resume();
  });
  go();
}
export function setVol() {
  if (!C) return;
  mg.gain.value = SET.muz * 0.95;
  sg.gain.value = SET.ses;
  ag.gain.value = SET.ses * 0.4;
}
export function duck(on) {
  if (C) C[on ? 'suspend' : 'resume']();
}
const load = u => {
  if (!buf.has(u))
    buf.set(
      u,
      fetch(u)
        .then(r => {
          if (!r.ok) throw 0;
          return r.arrayBuffer();
        })
        .then(b => new Promise((a, e) => C.decodeAudioData(b, a, e)))
        .catch(() => null),
    );
  return buf.get(u);
};
let SP = null;
const preload = async () => {
  SP = await load('ses/efekt.ogg');
};
const play = (n, r = 1, g = 1) => {
  const q = man?.fx[n];
  if (!C || !SP || !q || C.state !== 'running') return;
  const s = C.createBufferSource(),
    v = C.createGain();
  s.buffer = SP;
  s.playbackRate.value = r;
  v.gain.value = g;
  s.connect(v);
  v.connect(sg);
  s.start(0, q[0], q[1]);
};
/** bu adda bir efekt yüklü mü */
export const sesVar = n => !!(man?.fx[n] || man?.v?.[n]);
export function sfx(n, o = {}) {
  if (!C) return;
  const t = C.currentTime;
  if (last[n] && t - last[n] < 0.035) return;
  last[n] = t;
  const k = man?.v?.[n] || 1;
  const i = k > 1 ? 1 + ((Math.random() * k) | 0) : '';
  play(n + i, (o.r || 1) * (n === 'adim' || n === 'adim_kar' || n === 'konus' ? 0.92 + Math.random() * 0.16 : 1), o.g || 1);
}
/** ses paketinde varsa n, yoksa yedek çalar */
export const sfxYa = (n, yedek) => sfx(man?.fx?.[n] || man?.v?.[n] ? n : yedek);
const BIG = {
  karabasan: 0.55,
  sahmeran: 0.8,
  tepegoz: 0.6,
  anka: 1,
  tulpar: 0.85,
  cemresu: 0.8,
  cemretoprak: 0.62,
  cemreyel: 1,
  nemrutan: 0.5,
  vangol: 0.55,
  evrencik: 1.5,
  yedibas: 0.52,
  imbathan: 0.72,
  zumrutay: 0.95,
  unutus: 0.66,
  vefakus: 1.3,
};
export function cry(sp, p = 1, g = 1) {
  const s = SPECIES[sp];
  if (!s || !man) return;
  const kok = s.kok || sp, // aynı soyun sesi aynıdır, büyüdükçe kalınlaşır
    h = [...kok].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7),
    k = 1 + (h % (man.cry || 6)),
    lv = s.b[0] + s.b[2];
  play('ses' + k, (BIG[sp] || (BIG[kok] && BIG[kok] * 0.9) || Math.max(0.62, 1.55 - lv / 175)) * p * (0.95 + (h % 11) / 100), 0.85 * g);
}
/** bu adda bir ezgi var mı (ses listesi yüklenmediyse yok sayılır) */
export const varMuzik = n => !!man?.mus?.[n];
/** bu ad ses listesinde var mı (müzik) */
export async function music(n, o = {}) {
  if (o.once) {
    const g = cur;
    if (g && C) {
      g.v.gain.cancelScheduledValues(C.currentTime);
      g.v.gain.setTargetAtTime(0.12, C.currentTime, 0.12);
      const d = man?.mus[n]?.d || 3;
      clearTimeout(music.t);
      music.t = setTimeout(() => {
        if (cur === g) g.v.gain.setTargetAtTime(1, C.currentTime, 0.5);
      }, d * 1000);
    }
    if (C && man?.mus[n]) {
      const b = await load(`ses/${n}.ogg`);
      if (b) {
        const s = C.createBufferSource();
        s.buffer = b;
        s.connect(mg);
        s.start();
      }
    }
    return;
  }
  want = n;
  if (!C) return;
  if (cur && cur.n === n && o.at == null) return;
  const old = cur;
  cur = null;
  if (old) {
    old.v.gain.cancelScheduledValues(C.currentTime);
    old.v.gain.setTargetAtTime(0, C.currentTime, 0.28);
    setTimeout(() => {
      try {
        old.s.stop();
      } catch {}
      if (!KEEP.has(old.n)) buf.delete(`ses/${old.n}.ogg`);
    }, 1600);
  }
  if (!n || !man?.mus[n]) return;
  const b = await load(`ses/${n}.ogg`);
  if (!b || want !== n || cur) {
    if (want !== n && cur?.n !== n && !KEEP.has(n)) buf.delete(`ses/${n}.ogg`);
    return;
  }
  const s = C.createBufferSource(),
    v = C.createGain();
  s.buffer = b;
  s.loop = !man.mus[n].once;
  if (s.loop) {
    s.loopStart = man.mus[n].a || 0;
    s.loopEnd = man.mus[n].b || b.duration;
  }
  v.gain.value = 0;
  s.connect(v);
  v.connect(mb);
  const t0 = C.currentTime + 0.02,
    at = o.at?.() || 0, // ezginin ortasından başlat (iki kişilik düette ortak saat)
    a0 = s.loopStart,
    b0 = s.loopEnd;
  s.start(t0, s.loop && at >= b0 ? a0 + ((at - a0) % (b0 - a0)) : at);
  v.gain.setTargetAtTime(1, C.currentTime, old ? 0.3 : 0.12);
  cur = { n, s, v, t0: t0 - at };
}
/** bu ad pakette var mı? (yoksa çağıran yedek seçer) */
export const muzikVar = n => !!man?.mus[n];
const KEEP = new Set(['savas', 'zafer', 'bag_jingle']);
export const bolgeMuzigi = m => !want || want === m || want === 'gece' || want === yo?.n;
/** çalan parçanın kulağa ulaşan zamanı (sn); çalmıyorsa null */
const zaman = q => (q && C?.state === 'running' ? Math.max(0, C.currentTime - q.t0 - Math.min(0.25, C.outputLatency || C.baseLatency || 0.03)) : null);
export const muzikYukle = n => (C && man?.mus[n] ? load(`ses/${n}.ogg`) : null);
export const muzikZaman = n => (cur?.n === n ? zaman(cur) : null),
  yoreZaman = n => (yo?.n === n ? zaman(yo) : null);
/** yöresel ezgi: oyun alanına yaklaştıkça açılır, bölgenin müziği o ölçüde geri çekilir */
let yo = null,
  yoW = null,
  yoK = 0;
export async function yore(n, k = 0) {
  yoK = k;
  if (!C || !man) return;
  const g = mb.gain;
  if (!n || k <= 0.01) {
    if (yo) {
      const o = yo;
      yo = null;
      o.v.gain.setTargetAtTime(0, C.currentTime, 0.35);
      setTimeout(() => {
        try {
          o.s.stop();
        } catch {}
        if (cur?.n !== o.n && yo?.n !== o.n && want !== o.n) buf.delete(`ses/${o.n}.ogg`);
      }, 2200);
    }
    g.setTargetAtTime(1, C.currentTime, 0.5);
    return;
  }
  if (!man.mus[n]) return;
  if (yo?.n !== n) {
    if (yo) await yore(null);
    yoK = k;
    if (yoW === n) return;
    yoW = n;
    const b = await load(`ses/${n}.ogg`);
    const ok = yoW === n;
    yoW = null;
    if (!b || !ok || yo || yoK <= 0.01) return;
    const s = C.createBufferSource(),
      v = C.createGain();
    s.buffer = b;
    s.loop = true;
    v.gain.value = 0;
    s.connect(v);
    v.connect(mg);
    const t0 = C.currentTime + 0.02;
    s.start(t0);
    yo = { n, s, v, t0 };
  }
  yo.v.gain.setTargetAtTime(yoK, C.currentTime, 0.3);
  g.setTargetAtTime(1 - 0.88 * yoK, C.currentTime, 0.3);
}
export async function amb(z) {
  ambW = z;
  if (!C || !man) return;
  const k =
    {
      koy: 'kus',
      ova: 'ruzgar',
      teras: 'dalga_ses',
      vadi: 'ruzgar',
      magara: 'damla',
      doruk: 'tipi',
      kale: 'tipi',
      liman: 'dalga_ses',
      orman: 'kus',
      bozkir: 'ruzgar',
      ada: 'dalga_ses',
      yol_ada: 'dalga_ses',
      acikdeniz: 'dalga_ses',
      derin: 'damla',
      yol_derin: 'ruzgar',
      yayla: 'ruzgar',
      yol_yayla: 'kus',
      kaf: 'ruzgar',
      yol_kaf: 'ruzgar',
      gz_sarnic: 'damla',
      gz_kovuk: 'damla',
      gz_ayna: 'damla',
      ic: 'ocak',
    }[z] || z;
  if (amb0?.k === k) return;
  if (amb0) {
    const o = amb0;
    o.v.gain.setTargetAtTime(0, C.currentTime, 0.4);
    setTimeout(() => {
      try {
        o.s.stop();
      } catch {}
    }, 2000);
    amb0 = null;
  }
  if (!k || !man.amb?.[k]) return;
  const b = await load(`ses/${k}.ogg`);
  if (!b || ambW !== z || amb0) return;
  const s = C.createBufferSource(),
    v = C.createGain();
  s.buffer = b;
  s.loop = true;
  v.gain.value = 0;
  s.connect(v);
  v.connect(ag);
  s.start();
  v.gain.setTargetAtTime(1, C.currentTime, 0.8);
  amb0 = { k, s, v };
}

// ---------- hava sesleri: bölgenin ortam sesinin üstüne binen ikinci kat ----------
let hv = null,
  gurul = null;
/** yumuşak gürültü tamponu: yağmur hışırtısı ve gök gürlemesi buradan süzülür */
const hisirti = () => {
  if (gurul) return gurul;
  const n = C.sampleRate * 3,
    b = C.createBuffer(1, n, C.sampleRate),
    d = b.getChannelData(0);
  let a = 0,
    c = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    a = 0.97 * a + 0.03 * w;
    c = w * 0.35 + a * 2.2;
    d[i] = c * 0.5 * Math.min(1, i / 2000, (n - i) / 2000);
  }
  return (gurul = b);
};
const HV = { yagmur: [0.2, 1500], firtina: [0.3, 1150], ruzgar: [0.8, 0, 'ruzgar'], kar: [0.5, 0, 'tipi'] };
/** t: hava türü; değişince eskisi söner, yenisi yavaşça açılır */
export async function havaSes(t, k = 1) {
  if (!C || !man) return;
  const q = HV[t];
  if (!q) t = null;
  if ((hv?.t ?? null) === t) return;
  if (hv) {
    const o = hv;
    hv = null;
    o.v?.gain.setTargetAtTime(0, C.currentTime, 1.2);
    setTimeout(() => {
      try {
        o.s?.stop();
      } catch {}
    }, 6000);
  }
  if (!t) return;
  const h = (hv = { t }),
    b = q[2] ? man.amb?.[q[2]] && amb0?.k !== q[2] && (await load(`ses/${q[2]}.ogg`)) : hisirti();
  if (!b || hv !== h) return;
  const s = (h.s = C.createBufferSource()),
    v = (h.v = C.createGain());
  s.buffer = b;
  s.loop = true;
  v.gain.value = 0;
  if (q[1]) {
    const f = C.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = q[1];
    f.Q.value = 0.35;
    s.connect(f);
    f.connect(v);
  } else s.connect(v);
  v.connect(ag);
  s.start();
  v.gain.setTargetAtTime(q[0] * (0.6 + 0.4 * k), C.currentTime, 2);
}
/** uzaktan yuvarlanan gök gürlemesi */
export function gokGurle() {
  if (!C || C.state !== 'running') return;
  const s = C.createBufferSource(),
    f = C.createBiquadFilter(),
    v = C.createGain(),
    t = C.currentTime;
  s.buffer = hisirti();
  s.loop = true;
  s.playbackRate.value = 0.35;
  f.type = 'lowpass';
  f.frequency.setValueAtTime(190, t);
  f.frequency.exponentialRampToValueAtTime(60, t + 3);
  v.gain.setValueAtTime(0, t);
  v.gain.linearRampToValueAtTime(0.75, t + 0.12);
  v.gain.linearRampToValueAtTime(0.35, t + 0.5);
  v.gain.linearRampToValueAtTime(0.55, t + 0.9);
  v.gain.exponentialRampToValueAtTime(0.001, t + 3.6);
  s.connect(f);
  f.connect(v);
  v.connect(ag);
  s.start();
  s.stop(t + 3.8);
}
