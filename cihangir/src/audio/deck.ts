/** Müzik çaları: seçilen medeniyetin tek parçasını kesintisiz döndürür; barışta da savaşta da aynı ezgi sürer.
 *  Parçalar bütünüyle belleğe açılmaz; <audio> öğesinden akar (uzun kayıtlar telefonda onlarca MB tutardı). */
import type { CivId } from '../sim/data'; import { PIECES, type Piece } from './pieces';
const SIL = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
interface Deck { el: HTMLAudioElement; g: GainNode; p: Piece | null; url: string; ok: boolean; off: number; open: boolean; said: boolean }
export class Music {
  private pool: Deck[] = []; private main: Deck | null = null; private solo: Deck | null = null; private civ: CivId | null = null; private bad = 0; private wait = 0; private stop = false;
  /** parça çalmaya başlayınca bir kez haber verir */
  onPiece: ((p: Piece) => void) | null = null;
  constructor(private c: AudioContext, out: AudioNode) {
    for (let i = 0; i < 4; i++) { const el = new Audio(); el.preload = 'auto'; const g = c.createGain(); g.gain.value = 0; c.createMediaElementSource(el).connect(g); g.connect(out); const d: Deck = { el, g, p: null, url: '', ok: false, off: 0, open: false, said: false }; el.addEventListener('error', () => { if (d.p && d.ok) this.fail(d); }); this.pool.push(d); }
    setInterval(() => this.tick(), 300);
  }
  /** ilk dokunuşta: bazı tarayıcılar her ses öğesinin bir kez dokunuşla başlatılmasını ister */
  unlock() { for (const d of this.pool) if (!d.open) { d.open = true; if (!d.ok) d.el.src = SIL; d.el.play().then(() => { if (!d.ok) d.el.pause(); }).catch(() => { d.open = d.ok; }); } }
  hold(v: boolean) { if (this.stop === v) return; this.stop = v; const a = this.now(); if (v) for (const d of this.pool) d.el.pause(); else if (a) this.run(a); }
  /** bir medeniyetin müziğine geç; null: sus */
  set(civ: CivId | null) { if (civ === this.civ) return; this.civ = civ; const d = this.main; this.main = null; if (d) this.free(d); this.bad = 0; this.wait = civ ? performance.now() + 250 : 0; }
  /** müzik listesinden dinle; null: seçili medeniyetin müziğine dön */
  listen(p: Piece | null) { const s = this.solo; this.solo = null; if (s) this.free(s); if (p) this.solo = this.take(p); this.tick(); }
  get hearing(): Piece | null { return this.solo?.p ?? null; }
  get playing(): Piece | null { return this.now()?.p ?? null; }
  private now() { return this.solo ?? this.main; }
  private take(p: Piece): Deck | null { const d = this.pool.find(x => !x.p) ?? this.pool.find(x => x !== this.solo && x !== this.main); if (!d) return null; this.drop(d); d.p = p; void fetch(`muzik/${p.f}.mp3`).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { if (d.p !== p) return; d.url = URL.createObjectURL(b.type.startsWith('audio') ? b : new Blob([b], { type: 'audio/mpeg' })); d.el.src = d.url; d.el.loop = true; d.ok = true; this.bad = 0; if (this.now() === d && !this.stop) this.run(d); }).catch(() => { if (d.p === p) this.fail(d); }); return d; }
  private fail(d: Deck) { this.bad++; if (this.solo === d) this.solo = null; if (this.main === d) this.main = null; this.drop(d); this.wait = performance.now() + Math.min(60, 2 ** this.bad) * 1e3; }
  private drop(d: Deck) { d.p = null; d.ok = d.said = false; d.off = 0; d.el.pause(); d.el.loop = false; d.g.gain.cancelScheduledValues(0); d.g.gain.value = 0; if (d.url) { d.el.src = SIL; URL.revokeObjectURL(d.url); d.url = ''; } }
  /** yavaşça sustur, sonra bırak */
  private free(d: Deck) { this.ramp(d, 0, .35); d.off = -(performance.now() + 1500); }
  private ramp(d: Deck, v: number, t: number) { const n = this.c.currentTime; d.g.gain.cancelScheduledValues(n); d.g.gain.setTargetAtTime(v, n, t); }
  private run(d: Deck) { if (!d.ok || this.c.state !== 'running') return; d.off = 0; this.ramp(d, 1, d.said ? .5 : .12); d.el.play().then(() => { if (!d.said && d.p) { d.said = true; this.onPiece?.(d.p); } }).catch(e => { if (e?.name === 'NotAllowedError') d.open = false; }); }
  private tick() {
    const n = performance.now(); for (const d of this.pool) if (d.off < 0 && n > -d.off) this.drop(d);
    if (this.stop) return; if (this.civ && !this.main && !this.solo && n > this.wait) { const p = PIECES.find(p => p.civ === this.civ); if (p) this.main = this.take(p); }
    // yalnız geçerli parça çalar; dinleme sürerken medeniyetin parçası kısılıp bekletilir
    const a = this.now(); for (const d of this.pool) { if (!d.ok || d.off < 0) continue; if (d === a) { if (d.el.paused || d.off) this.run(d); } else if (!d.el.paused) { if (!d.off) { this.ramp(d, 0, .55); d.off = n + 2200; } else if (n > d.off) { d.el.pause(); d.off = 0; } } }
  }
}
