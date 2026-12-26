/** Müzik çaları: gerçek kayıtları sırayla çalar, savaş başlayınca savaş parçasına geçer, savaş bitince kaldığı yerden sürdürür.
 *  Parçalar bütünüyle belleğe açılmaz; <audio> öğesinden akar (uzun kayıtlar telefonda yüzlerce MB tutardı). */
import type { CivId } from '../sim/data'; import { PIECES, type Piece } from './pieces';
const SIL = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';
interface Deck { el: HTMLAudioElement; g: GainNode; p: Piece | null; url: string; ok: boolean; off: number; open: boolean }
export class Music {
  private pool: Deck[] = []; private at = { calm: null as Deck | null, war: null as Deck | null }; private seq: Record<string, Piece[]> = {}; private civ: CivId | null = null; private solo: Deck | null = null; private mode: 'calm' | 'war' = 'calm'; private hot = 0; private heat = 0; private since = 0; private bad = 0; private wait = 0; private stop = false; private over = false;
  /** yeni parça başlayınca haber verir */
  onPiece: ((p: Piece) => void) | null = null;
  constructor(private c: AudioContext, out: AudioNode) {
    for (let i = 0; i < 4; i++) { const el = new Audio(); el.preload = 'auto'; const g = c.createGain(); g.gain.value = 0; c.createMediaElementSource(el).connect(g); g.connect(out); const d: Deck = { el, g, p: null, url: '', ok: false, off: 0, open: false }; el.addEventListener('ended', () => this.ended(d)); el.addEventListener('error', () => { if (d.p && d.ok) this.fail(d); }); this.pool.push(d); }
    setInterval(() => this.tick(), 300);
  }
  /** ilk dokunuşta: bazı tarayıcılar her ses öğesinin bir kez dokunuşla başlatılmasını ister */
  unlock() { for (const d of this.pool) if (!d.open) { d.open = true; if (!d.ok) d.el.src = SIL; d.el.play().then(() => { if (!d.ok) d.el.pause(); }).catch(() => { d.open = d.ok; }); } }
  hold(v: boolean) { if (this.stop === v) return; this.stop = v; const a = this.now(); if (v) for (const d of this.pool) d.el.pause(); else if (a?.p) this.run(a); }
  /** bir medeniyetin müziğine geç; null: sus */
  set(civ: CivId | null) { this.mode = 'calm'; this.hot = this.heat = this.since = 0; this.over = false; if (civ === this.civ) return; this.civ = civ; for (const k of ['calm', 'war'] as const) { const d = this.at[k]; this.at[k] = null; if (d) this.free(d); } this.bad = 0; this.wait = civ ? performance.now() + 250 : 0; }
  /** 0..1 savaş yoğunluğu */
  tension(v: number) { if (!this.over) this.heat = v; }
  /** maç sonu: zaferde savaş ezgisi baştan, yenilgide sakin parça */
  finale(win: boolean) { this.hot = this.heat = 0; this.over = true; if (!this.civ) return; const w = this.at.war; this.at.war = null; if (w) this.free(w); this.since = performance.now() + (win ? 6e5 : 0); this.mode = win ? 'war' : 'calm'; this.tick(); }
  /** müzik listesinden tek parça dinle; null: olağan akışa dön */
  listen(p: Piece | null) { const s = this.solo; this.solo = null; if (s) this.free(s); if (p) { const d = this.take(p); if (d) this.solo = d; } this.tick(); }
  get hearing(): Piece | null { return this.solo?.p ?? null; }
  get playing(): Piece | null { return this.now()?.p ?? null; }
  private now() { return this.solo ?? this.at[this.mode] ?? null; }
  private next(war: boolean): Piece | null { const civ = this.civ!, k = civ + (war ? '!' : ''); let q = this.seq[k]; if (!q?.length) { const all = PIECES.filter(p => p.civ === civ && !!p.war === war); if (!all.length) return null; const last = q && (q as any).last; q = all.map(p => [Math.random(), p] as const).sort((a, b) => a[0] - b[0]).map(x => x[1]); if (q.length > 1 && q[0] === last) q.push(q.shift()!); this.seq[k] = q; } const p = q.shift()!; (q as any).last = p; return p; }
  private take(p: Piece): Deck | null { const d = this.pool.find(x => !x.p) ?? this.pool.find(x => x !== this.solo && x !== this.at.calm && x !== this.at.war); if (!d) return null; this.drop(d); d.p = p; d.ok = false; d.off = 0; void fetch(`muzik/${p.f}.mp3`).then(r => { if (!r.ok) throw 0; return r.blob(); }).then(b => { if (d.p !== p) return; d.url = URL.createObjectURL(b.type.startsWith('audio') ? b : new Blob([b], { type: 'audio/mpeg' })); d.el.src = d.url; d.ok = true; this.bad = 0; if (this.now() === d && !this.stop) this.run(d, true); }).catch(() => { if (d.p === p) this.fail(d); }); return d; }
  private fail(d: Deck) { this.bad++; this.forget(d); this.drop(d); this.wait = performance.now() + Math.min(60, 2 ** this.bad) * 1e3; }
  private forget(d: Deck) { if (this.solo === d) this.solo = null; if (this.at.calm === d) this.at.calm = null; if (this.at.war === d) this.at.war = null; }
  private drop(d: Deck) { d.p = null; d.ok = false; d.off = 0; d.el.pause(); d.g.gain.cancelScheduledValues(0); d.g.gain.value = 0; if (d.url) { d.el.src = SIL; URL.revokeObjectURL(d.url); d.url = ''; } }
  /** yavaşça sustur, sonra bırak */
  private free(d: Deck) { this.ramp(d, 0, .35); d.off = -(performance.now() + 1500); }
  private ramp(d: Deck, v: number, t: number) { const n = this.c.currentTime; d.g.gain.cancelScheduledValues(n); d.g.gain.setTargetAtTime(v, n, t); }
  private run(d: Deck, first = false) { if (!d.ok || this.c.state !== 'running') return; d.off = 0; this.ramp(d, 1, first ? .12 : .5); d.el.play().then(() => { if (first && d.p) this.onPiece?.(d.p); }).catch(e => { if (e?.name === 'NotAllowedError') d.open = false; }); }
  private ended(d: Deck) { if (!d.p || !d.ok) return; if (this.solo === d) { d.el.currentTime = 0; void d.el.play().catch(() => { }); return; } if (this.at.war === d && this.mode === 'war') { const n = this.civ ? this.next(true) : null; if (n && n !== d.p) { this.at.war = null; this.drop(d); this.at.war = this.take(n); } else { d.el.currentTime = 0; void d.el.play().catch(() => { }); } return; } this.forget(d); this.drop(d); this.wait = performance.now() + 1800; }
  private tick() {
    const n = performance.now(); for (const d of this.pool) if (d.off < 0 && n > -d.off) this.drop(d);
    if (this.stop) return; if (this.heat > .3) this.hot = n;
    if (this.civ) {
      if (this.mode === 'calm' && this.heat > .3) { this.mode = 'war'; this.since = n; } else if (this.mode === 'war' && n - this.hot > 9000 && n - this.since > 2e4) { this.mode = 'calm'; const w = this.at.war; this.at.war = null; if (w) this.free(w); }
      if (n > this.wait && !this.solo && !this.at[this.mode]) { const p = this.next(this.mode === 'war') ?? this.next(false); if (p) this.at[this.mode] = this.take(p); }
    }
    const a = this.now(); for (const d of this.pool) { if (!d.ok || d.off < 0) continue; if (d === a) { if (d.el.paused && !d.el.ended || d.off) this.run(d, d.el.currentTime === 0); } else if (!d.el.paused) { if (!d.off) { this.ramp(d, 0, .55); d.off = n + 2200; } else if (n > d.off) { d.el.pause(); d.off = 0; } } }
  }
}
