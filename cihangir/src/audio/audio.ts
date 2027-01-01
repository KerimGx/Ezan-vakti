/** Müzik ve gerçek ses kayıtları: konumsal efektler, savaş uğultusu, ortam döngüleri */
import type { CivId } from '../sim/data'; import { Music } from './deck'; import type { Piece } from './pieces';
type Buf = AudioBuffer; type Seg = [number, number];
interface Voice { s: AudioBufferSourceNode; g: GainNode; w: number; n: string; end: number }
interface Bed { g: GainNode; s: AudioBufferSourceNode[]; v: number; off: number }
/** ses adı → [yükseklik, en sık aralık (ms), aynı anda en çok, öncelik, ne kadar uzaktan duyulur] */
const T: Record<string, [number, number, number, number, number]> = {
  clash: [.78, 42, 9, 2, 1], shield: [.66, 70, 5, 2, 1], plate: [.55, 60, 5, 2, 1], flesh: [.62, 60, 5, 2, .9], spear: [.55, 55, 6, 2, 1], swing: [.4, 60, 5, 1, .7], draw: [.5, 300, 2, 3, 1],
  bow: [.5, 38, 7, 1, .9], ahit: [.45, 50, 5, 1, .8], awood: [.45, 60, 5, 1, .9], throw: [.5, 60, 4, 1, .9], gun: [.95, 45, 8, 3, 1.7], cannon: [1.25, 90, 5, 5, 2.6], boom: [1.1, 90, 4, 5, 2.2], catapult: [.85, 90, 3, 3, 1.4], rock: [.95, 80, 4, 4, 1.6], ram: [1, 90, 3, 4, 1.6], flame: [.7, 160, 3, 2, 1.1],
  grunt: [.5, 130, 3, 2, .9], pain: [.55, 150, 3, 3, 1], die: [.72, 110, 4, 4, 1.15], fdie: [.65, 110, 2, 4, 1.15], screamf: [.6, 260, 3, 4, 1.3], screamm: [.55, 260, 2, 4, 1.2], shout: [.7, 500, 2, 4, 1.3], charge: [1, 2500, 1, 6, 1.8], cheer: [.8, 4000, 1, 6, 1.6], flee: [.7, 4500, 1, 5, 1.5], moan: [.6, 5000, 1, 3, 1.1], fall: [.5, 90, 4, 1, .8],
  horse: [.6, 420, 2, 3, 1.3], snort: [.4, 350, 2, 1, .8], horsedie: [.7, 200, 2, 4, 1.3], elephant: [.95, 700, 2, 5, 1.8], sheep: [.42, 400, 2, 1, .9], deer: [.5, 600, 1, 1, 1], cow: [.4, 900, 1, 1, 1], goat: [.4, 600, 1, 1, .9], rooster: [.4, 3000, 1, 1, 1.2], goose: [.35, 2000, 1, 1, 1], crow: [.4, 2000, 1, 1, 1.3], donkey: [.4, 3000, 1, 1, 1.1],
  chop: [.5, 95, 4, 1, .8], pick: [.45, 95, 4, 1, .8], build: [.42, 95, 4, 1, .8], hoe: [.35, 120, 2, 0, .6], gather: [.3, 120, 2, 0, .6], chopb: [.7, 70, 5, 2, 1.1], tree: [.7, 250, 2, 2, 1.2], raze: [1.3, 180, 3, 6, 2], anvil: [.35, 300, 2, 1, 1], creak: [.35, 800, 1, 1, .8], horn: [.8, 3000, 1, 6, 2], heal: [.6, 150, 2, 2, 1], power: [1.1, 200, 2, 6, 1.6], train: [.6, 120, 2, 3, 1.2],
};
/** döngülerin yüksekliği */
const BED: Record<string, number> = { savas: .6, nal: .7, yuru: .42, ates: .5, birds: .3, forest: .3, cold: .34, rain: .5, night: .26 };
const MAX = 34;
class Snd {
  c: AudioContext | null = null; mg!: GainNode; md!: GainNode; sg!: GainNode; ag!: GainNode; /** son düğüm (ölçüm için) */ son!: AudioNode; sfx: Buf | null = null; loops: Buf | null = null; map: Record<string, Seg[]> = {}; bmap: Record<string, Seg> = {}; mv = .6; sv = .8; mus: Music | null = null; civ: CivId | null = null; paused = false; onPiece: ((p: Piece) => void) | null = null;
  private last: Record<string, number> = {}; private lv: Record<string, number> = {}; private V: Voice[] = []; private B: Record<string, Bed> = {}; private want: Record<string, number> = {}; private ambW: string | null = null; private heat = 0; private ex = 0; private ez = 0; private ed = 24;
  private init() {
    if (this.c) return this.c; try {
      const C = window.AudioContext ?? (window as any).webkitAudioContext; if (!C) return null; const c = this.c = new C({ latencyHint: 'interactive' }); const G = (to: AudioNode, v = 1) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; };
      // efektler kendi sıkıştırıcısından, sonra müzikle birlikte sınırlayıcıdan geçer: kalabalık savaşta patlamaz
      const lim = c.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 3; lim.ratio.value = 14; lim.attack.value = .002; lim.release.value = .12; lim.connect(c.destination); this.son = lim; const cp = c.createDynamicsCompressor(); cp.threshold.value = -17; cp.knee.value = 12; cp.ratio.value = 3; cp.attack.value = .006; cp.release.value = .16; cp.connect(lim);
      this.mg = G(lim); this.md = G(this.mg); this.sg = G(cp); this.ag = G(this.sg); this.vol(this.mv, this.sv); this.mus = new Music(c, this.md); this.mus.onPiece = p => this.onPiece?.(p);
      void fetch('snd/sfx.json?170').then(r => r.json()).then(j => { this.map = j.s; this.bmap = j.y; void this.load('sfx').then(b => { this.sfx = b; }); void this.load('yatak').then(b => { this.loops = b; this.beds(); }); }).catch(() => { });
    } catch { this.c = null; } return this.c;
  }
  /** 32 kHz'de açılır: kulağa aynı gelir, telefonda belleğin üçte ikisini tutar */
  private load(n: string): Promise<Buf | null> { return fetch(`snd/${n}.ogg?170`).then(r => r.arrayBuffer()).then(b => { let d: BaseAudioContext = this.c!; try { d = new OfflineAudioContext(1, 1, 32000); } catch { /* cihazın kendi hızında */ } return d.decodeAudioData(b); }).catch(() => null); }
  vol(m: number, s: number) { this.mv = m; this.sv = s; if (!this.c) return; this.mg.gain.setTargetAtTime(m * m * 1.12, this.c.currentTime, .05); this.sg.gain.setTargetAtTime(s * s * 1.5, this.c.currentTime, .05); }
  resume() { const c = this.init(); this.paused = false; if (c && c.state !== 'running') void c.resume().catch(() => { }); this.mus?.unlock(); this.mus?.hold(false); }
  pause() { this.paused = true; this.mus?.hold(true); void this.c?.suspend().catch(() => { }); }
  /** çalınacak medeniyet müziği (sürekli) */
  music(civ: CivId | null) { this.civ = civ; if (this.init()) this.mus?.set(civ); }
  /** savaş ekranı açıldı: müzik bir süre sonra kısılıp susar, öteki sesler sürer */
  battle() { this.mus?.battle(); }
  /** ortam sesi (kuş, rüzgâr, yağmur, gece); null: savaş alanından çıkıldı, bütün döngüler susar */
  amb(n: string | null, k = 1) { if (n && n === this.ambW) { if (Math.abs(this.want[n] - k) > .06) { this.want[n] = k; this.beds(); } return; } if (this.ambW) this.want[this.ambW] = 0; this.ambW = n; if (n) this.want[n] = k; else { for (const k in this.want) this.want[k] = 0; this.heat = 0; this.duck(); } this.beds(); }
  /** sahne: kameranın gördüğü yerdeki savaş, atlı, yürüyüş ve yangın yoğunluğu (0-1) */
  scene(o: { savas: number; nal: number; yuru: number; ates: number }) { for (const k in o) this.want[k] = o[k as 'savas']; this.heat = o.savas; this.duck(); this.beds(); }
  private duck() { const c = this.c; if (!c) return; this.md.gain.setTargetAtTime(1 - .5 * this.heat, c.currentTime, .9); this.ag.gain.setTargetAtTime(1 - .55 * this.heat, c.currentTime, .9); }
  private beds() {
    const c = this.c, b = this.loops; if (!c || !b) return; for (const n in this.want) {
      const v = this.want[n], m = this.bmap[n]; if (!m) continue; let B = this.B[n]; if (v < .02) { if (B) { if (B.v) { B.v = 0; B.off = c.currentTime + 4; setTimeout(() => this.beds(), 4500); B.g.gain.cancelScheduledValues(c.currentTime); B.g.gain.setTargetAtTime(0, c.currentTime, .8); } else if (c.currentTime > B.off) { for (const s of B.s) s.stop(); B.g.disconnect(); delete this.B[n]; } } continue; }
      if (!B) {
        const g = c.createGain(); g.gain.value = 0; const sc = n === 'savas' || n === 'nal' || n === 'yuru' || n === 'ates'; g.connect(sc ? this.sg : this.ag); B = this.B[n] = { g, s: [], v: 0, off: 0 };
        // aynı döngü iki yanda, farklı yerinden: tek kanallı kayıt geniş duyulur
        const o = Math.random() * m[1]; for (const k of [0, 1]) { const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = m[0]; s.loopEnd = m[0] + m[1]; let t: AudioNode = g; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = k ? .75 : -.75; p.connect(g); t = p; } s.connect(t); s.start(0, m[0] + (o + k * m[1] * .47) % m[1]); B.s.push(s); }
      }
      if (Math.abs(v - B.v) > .015) { const up = v > B.v; B.v = v; B.g.gain.setTargetAtTime(v * (BED[n] ?? .3), c.currentTime, up ? .5 : 1.4); }
    }
  }
  private play(n: string, vol: number, pan: number, rate: number, pri: number, cut: number, wait = 0) {
    const c = this.c, L = this.map[n]; if (!c || !this.sfx || !L || c.state !== 'running' || vol < .008) return; let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === this.lv[n]) i = (i + 1 + Math.floor(Math.random() * (L.length - 1))) % L.length; this.lv[n] = i; const m = L[i], w = pri + vol;
    if (this.V.length >= MAX) { let k = 0; for (let j = 1; j < this.V.length; j++) if (this.V[j].w < this.V[k].w) k = j; const o = this.V[k]; if (o.w > w) return; this.V.splice(k, 1); o.g.gain.setTargetAtTime(0, c.currentTime, .015); o.s.stop(c.currentTime + .08); }
    const s = c.createBufferSource(); s.buffer = this.sfx; s.playbackRate.value = rate; const g = c.createGain(); g.gain.value = vol; let o: AudioNode = s; if (cut < 9000) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = .3; f.frequency.value = cut; s.connect(f); o = f; } o.connect(g);
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = Math.max(-.85, Math.min(.85, pan)); g.connect(p); p.connect(this.sg); } else g.connect(this.sg); const v: Voice = { s, g, w, n, end: 0 }; this.V.push(v); s.onended = () => { const k = this.V.indexOf(v); if (k >= 0) this.V.splice(k, 1); g.disconnect(); }; s.start(wait ? c.currentTime + wait : 0, m[0], m[1]);
  }
  ear(x: number, z: number, d: number) { this.ex = x; this.ez = z; this.ed = d; }
  /** haritadaki bir noktadan ses; r: tizlik katı, wait: saniye gecikme */
  at(n: string, x: number, z: number, v = 1, r = 1, wait = 0) {
    const t = T[n] ?? [.7, 40, 6, 2, 1], now = performance.now(); if (now - (this.last[n] ?? -1e9) < t[1]) return false; const dx = x - this.ex, dz = z - this.ez, d = Math.hypot(dx, dz), R = (this.ed * 1.15 + 8) * t[4]; if (d > R * 1.6) return false; let k = 0; for (const q of this.V) if (q.n === n) k++; if (k >= t[2]) return false; this.last[n] = now;
    const f = 1 / (1 + (d / (R * .45)) ** 2) * (1.18 - this.ed / 70); this.play(n, v * t[0] * f, (dx - dz) * .707 / (this.ed * .9), r * (.93 + Math.random() * .14), t[3], 17000 / (1 + (d / R) ** 2 * 5 + this.ed / 42), wait); return true;
  }
  ui(n: string, v = .8) { this.init(); if (n === 'win') { this.play('cheer', .9, 0, 1, 7, 2e4, .5); n = 'age'; } else if (n === 'lose') { this.play('moan', .8, 0, 1, 7, 2e4, .7); n = 'alarm'; } const now = performance.now(); if (now - (this.last['u' + n] ?? -1e9) < 60) return; this.last['u' + n] = now; this.play(n, v, 0, n.startsWith('sel') || n === 'draw' ? .95 + Math.random() * .1 : 1, 7, 2e4); }
}
export const snd = new Snd();
