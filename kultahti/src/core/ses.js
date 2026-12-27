// Bütün sesler ve müzik çalışma anında üretilir; dosya yoktur.
const HICAZ = [0, 1, 4, 5, 7, 8, 10], KOK = 55;
const nota = (d, o = 0) => KOK * 2 ** (o + Math.floor(d / 7) + HICAZ[((d % 7) + 7) % 7] / 12);
export class Ses {
  constructor() { this.acik = localStorage.getItem('kt-ses') !== '0'; this.son = {}; this.gerilim = 0; this.ortam = 'kamp'; }
  basla() {
    if (this.c) { if (this.c.state !== 'running') this.c.resume(); return; }
    const c = this.c = new (window.AudioContext || window.webkitAudioContext)(), k = c.createDynamicsCompressor(); this.ana = c.createGain(); this.ana.gain.value = this.acik ? 0.8 : 0; this.ana.connect(k); k.connect(c.destination);
    const n = c.sampleRate, b = this.gur = c.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // Mezar yankısı: üstel sönen gürültüden dürtü yanıtı.
    const ir = c.createBuffer(2, n * 2.6, n); for (let q = 0; q < 2; q++) { const x = ir.getChannelData(q); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length) ** 3.2; }
    this.yan = c.createConvolver(); this.yan.buffer = ir; const yg = c.createGain(); yg.gain.value = 0.32; this.yan.connect(yg); yg.connect(this.ana);
    this.muz = c.createGain(); this.muz.gain.value = 0.5; this.muz.connect(this.ana); this.muz.connect(this.yan); this.t = c.currentTime + 0.2; this.adim = 0; this._zemin();
  }
  degistir() { this.acik = !this.acik; localStorage.setItem('kt-ses', this.acik ? '1' : '0'); if (this.ana) this.ana.gain.setTargetAtTime(this.acik ? 0.8 : 0, this.c.currentTime, 0.05); }
  sus(v) { if (this.c) v ? this.c.suspend() : this.c.resume(); }
  _zemin() {
    const c = this.c, f = c.createBiquadFilter(), g = c.createGain(); f.type = 'lowpass'; f.frequency.value = 190; g.gain.value = 0.1; f.connect(g); g.connect(this.muz);
    for (const [h, d] of [[KOK, -6], [KOK, 5], [KOK * 1.5, 3], [KOK * 2, -4]]) { const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = h; o.detune.value = d; o.connect(f); o.start(); }
    const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 0.06; lg.gain.value = 90; l.connect(lg); lg.connect(f.frequency); l.start();
  }
  ton(f, s, { t = this.c.currentTime, tip = 'sine', v = 0.2, f2 = f, at = 0.004, yan = false, hedef = this.ana } = {}) { const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = tip; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + s); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0008, t + s); o.connect(g); g.connect(hedef); if (yan) g.connect(this.yan); o.start(t); o.stop(t + s + 0.02); }
  hisir(s, { t = this.c.currentTime, f = 1000, f2 = f, q = 1, v = 0.2, tip = 'bandpass', at = 0.003, yan = false, hedef = this.ana } = {}) { const c = this.c, b = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); b.buffer = this.gur; b.loop = true; k.type = tip; k.Q.value = q; k.frequency.setValueAtTime(f, t); k.frequency.exponentialRampToValueAtTime(f2, t + s); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0008, t + s); b.connect(k); k.connect(g); g.connect(hedef); if (yan) g.connect(this.yan); b.start(t, Math.random() * 0.8); b.stop(t + s + 0.02); }
  cal(ad, k = 1) {
    if (!this.c || !this.acik || this.c.state !== 'running') return; const t = this.c.currentTime; if (t - (this.son[ad] || -9) < 0.045) return; this.son[ad] = t; const r = 0.92 + Math.random() * 0.16;
    ({
      tik: () => this.ton(520, 0.05, { tip: 'triangle', v: 0.08, f2: 380 }), savur: () => this.hisir(0.24, { f: 420 * r, f2: 1900 * r, q: 1.6, v: 0.2, at: 0.09 }),
      vurus: () => { this.ton(150 * r, 0.14, { v: 0.4, f2: 48 }); this.hisir(0.11, { f: 1500 * r, f2: 320, v: 0.32, q: 0.7 }); }, kemik: () => { this.ton(180 * r, 0.1, { v: 0.28, f2: 60 }); for (let i = 0; i < 3; i++) this.hisir(0.035, { t: t + i * 0.022, f: 2600 * r + i * 500, q: 7, v: 0.42 }); },
      krit: () => { this.ton(110, 0.3, { v: 0.5, f2: 34, yan: true }); this.hisir(0.2, { f: 2800, f2: 260, v: 0.4, q: 0.6, yan: true }); this.ton(1900 * r, 0.22, { tip: 'triangle', v: 0.06, f2: 1500 }); },
      yara: () => { this.ton(210 * r, 0.2, { tip: 'sawtooth', v: 0.16, f2: 90 }); this.hisir(0.12, { f: 700, f2: 250, v: 0.3 }); }, oldu: () => { this.ton(170 * r, 0.5, { tip: 'sawtooth', v: 0.12, f2: 42, yan: true }); this.hisir(0.4, { f: 900, f2: 160, v: 0.2, yan: true }); },
      altin: () => { for (let i = 0; i < 3; i++) this.ton((2300 + i * 480) * r, 0.16, { t: t + i * 0.045, tip: 'triangle', v: 0.09 }); }, iksir: () => { for (let i = 0; i < 4; i++) this.ton(260 + i * 90, 0.1, { t: t + i * 0.07, v: 0.16, f2: 420 + i * 120 }); },
      seviye: () => { [0, 2, 4, 7, 9, 11].forEach((d, i) => this.ton(nota(d, 2), 1.3, { t: t + i * 0.09, tip: 'triangle', v: 0.13, yan: true })); this.ton(55, 1.4, { v: 0.4, f2: 40, yan: true }); }, patla: () => { this.ton(95 * r, 0.6, { v: 0.6, f2: 26, yan: true }); this.hisir(0.6, { f: 1100, f2: 90, v: 0.42, q: 0.4, tip: 'lowpass', yan: true }); },
      nara: () => { for (const f of [98, 147, 103]) this.ton(f * r, 0.75, { tip: 'sawtooth', v: 0.12, f2: f * 0.8, at: 0.06, yan: true }); this.hisir(0.7, { f: 600, f2: 300, v: 0.16, yan: true }); }, kusan: () => { this.hisir(0.09, { f: 3200, f2: 1800, q: 5, v: 0.25 }); this.ton(660 * r, 0.16, { tip: 'triangle', v: 0.1, f2: 500 }); },
      nadir: () => [7, 9, 11, 14].forEach((d, i) => this.ton(nota(d, 2), 0.9, { t: t + i * 0.07, v: 0.11, yan: true })), buyu: () => { this.ton(700 * r, 0.32, { v: 0.1, f2: 230, tip: 'triangle', yan: true }); this.hisir(0.26, { f: 3000, f2: 900, v: 0.1 }); }, sandik: () => { this.hisir(0.35, { f: 300, f2: 700, q: 9, v: 0.4 }); this.ton(120, 0.2, { t: t + 0.25, v: 0.3, f2: 70 }); },
      sunak: () => [0, 4, 7].forEach((d, i) => this.ton(nota(d, 2), 1.6, { t: t + i * 0.05, v: 0.12, at: 0.2, yan: true })), atilim: () => this.hisir(0.32, { f: 300, f2: 2400, v: 0.3, q: 0.8, at: 0.05 }), olum: () => { [7, 5, 4, 1, 0].forEach((d, i) => this.ton(nota(d, 1), 1.8, { t: t + i * 0.32, tip: 'sawtooth', v: 0.09, at: 0.08, yan: true })); this.ton(50, 2.5, { v: 0.5, f2: 28, yan: true }); },
      boss: () => { for (const f of [55, 58, 82]) this.ton(f, 2.4, { tip: 'sawtooth', v: 0.15, f2: f * 0.94, at: 0.15, yan: true }); this.ton(41, 2.2, { v: 0.6, f2: 30, yan: true }); }, homur: () => this.ton(92 * r, 0.42, { tip: 'sawtooth', v: 0.1, f2: 58, at: 0.05, yan: true }),
    }[ad] || (() => {}))();
  }
  // Müzik ileriye dönük planlanır; gerilim 0–1 davulları açar.
  guncelle(gerilim, ortam) {
    if (!this.c || this.c.state !== 'running') return; this.gerilim += (gerilim - this.gerilim) * 0.02; const c = this.c; if (this.t < c.currentTime) this.t = c.currentTime + 0.05;
    while (this.t < c.currentTime + 0.25) {
      const a = this.adim++, t = this.t, g = this.gerilim, h = this.muz; this.t += 0.2;
      if (g > 0.25) { const D = 'x..x..x.x..x.xx.'[a % 16] === 'x', v = Math.min(1, g) * 0.55; if (D) { this.ton(92, 0.3, { t, v, f2: 38, hedef: h }); this.hisir(0.05, { t, f: 500, v: v * 0.35, hedef: h }); } else if (g > 0.6 && a % 2) this.hisir(0.05, { t, f: 3400, q: 3, v: v * 0.22, hedef: h }); if (a % 32 === 0) this.ton(KOK, 3, { t, tip: 'sawtooth', v: 0.07, at: 0.3, hedef: h }); }
      if (a % 64 === 0) { this.cumle = Array.from({ length: 7 }, (_, i) => i ? Math.max(-2, Math.min(9, 4 + ((Math.random() * 7) | 0) - 3)) : 7); this.cumle[6] = Math.random() < 0.7 ? 0 : 4; }
      const s = a % 64, yer = [2, 8, 12, 18, 24, 28, 36].indexOf(s); if (yer >= 0 && g < 0.75 && this.cumle) { const f = nota(this.cumle[yer], ortam === 'kamp' ? 2 : 1), u = yer === 6 ? 3.6 : 1.7; this.ton(f, u, { t, tip: 'triangle', v: 0.085, at: 0.16, hedef: h }); this.ton(f * 2.003, u * 0.8, { t, v: 0.022, at: 0.22, hedef: h }); this.hisir(u * 0.6, { t, f: f * 2, q: 22, v: 0.05, at: 0.2, hedef: h }); }
      if (s === 44) this.ton(nota([0, 1, 4][(Math.random() * 3) | 0], 3), 4, { t, v: 0.03, at: 0.01, hedef: h });
      if (ortam !== 'kamp' && Math.random() < 0.012) this.ton(1400 + Math.random() * 900, 0.12, { t, v: 0.03, f2: 2400, yan: true });
    }
  }
}
