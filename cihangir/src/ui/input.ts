/** Dokunmatik ve fare girdisi: kaydır, yakınlaştır, dokun, çift dokun, basılı tutup topla, kutu seç, yerleştir */
import type { Session } from '../game/session';
interface Pt { x: number; y: number; sx: number; sy: number; t: number; b: number }
/** basılı tutma halkası: başlangıç ve son yarıçap (px), büyüme süresi (sn) */
const HALKA = [46, 170, 1.1];
/** ekran kenarına bu kadar yaklaşınca harita kendiliğinden kayar */
const KENAR = 46;
export class Input {
  pts = new Map<number, Pt>(); mode: 'none' | 'tap' | 'pan' | 'pinch' | 'box' | 'ghost' | 'halka' = 'none'; hold = 0; vx = 0; vz = 0; lastTap = { t: 0, x: 0, y: 0 }; keys = new Set<string>(); pd = 0; pm = { x: 0, y: 0 };
  private off: (() => void)[] = []; private boxEl: HTMLElement; private ring: HTMLElement; private ringT = 0; private ringB = 0; /** kutunun haritadaki başlangıcı: ekran kaysa da yerinde kalır */ private bw = { x: 0, z: 0 };
  /** iki parmakla kısa dokunuş: başlangıç anı; parmaklar oynarsa 0 */ private two = 0;
  constructor(public s: Session, public cv: HTMLCanvasElement) {
    const mk = (c: string) => { const e = document.createElement('div'); e.className = c; document.body.append(e); return e; }; this.boxEl = mk('selbox'); this.ring = mk('selring');
    const on = (t: EventTarget, k: string, f: any, o?: any) => { t.addEventListener(k, f, o); this.off.push(() => t.removeEventListener(k, f, o)); };
    on(cv, 'pointerdown', (e: PointerEvent) => this.down(e)); on(cv, 'pointermove', (e: PointerEvent) => this.move(e)); on(cv, 'pointerup', (e: PointerEvent) => this.up(e)); on(cv, 'pointercancel', (e: PointerEvent) => this.up(e, true)); on(cv, 'contextmenu', (e: Event) => e.preventDefault());
    on(cv, 'wheel', (e: WheelEvent) => { e.preventDefault(); const q = this.s.st.yer(e); this.s.zoom(Math.exp(e.deltaY * .0012), q.x, q.y); }, { passive: false });
    on(window, 'keydown', (e: KeyboardEvent) => this.key(e)); on(window, 'blur', () => { this.keys.clear(); this.birak(); }); /* uygulama alta alınınca parmağın kalktığı haberi gelmeyebilir */ on(document, 'visibilitychange', () => this.birak()); on(window, 'pagehide', () => this.birak()); on(window, 'keyup', (e: KeyboardEvent) => this.keys.delete(e.key.toLowerCase()));
  }
  dispose() { this.off.forEach(f => f()); this.boxEl.remove(); this.ring.remove(); clearTimeout(this.hold); }
  private key(e: KeyboardEvent) {
    if (e.target instanceof HTMLInputElement) return; const s = this.s, k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey; if (!mod && !e.altKey) this.keys.add(k); if (k.startsWith('arrow') || k === ' ') e.preventDefault(); if (e.repeat || document.querySelector('.modal')) return;
    if (/^Digit[123]$/.test(e.code)) { s.group(+e.code.slice(5) - 1, mod || e.shiftKey); if (mod) e.preventDefault(); return; }
    if (mod || e.altKey) return; const K: Record<string, () => void> = { q: () => s.idle(), e: () => s.hero(), h: () => s.home(), r: () => s.army(), b: () => s.hud.panelle('insa'), t: () => s.hud.panelle('egit'), p: () => s.durdur(), escape: () => s.geri(), ' ': () => s.onMenu() }; K[k]?.();
  }
  down(e: PointerEvent) {
    this.s.st.olc(); const s = this.s, { x, y } = s.st.yer(e), fare = e.pointerType === 'mouse'; this.cv.setPointerCapture?.(e.pointerId); this.pts.set(e.pointerId, { x, y, sx: x, sy: y, t: e.timeStamp, b: e.button }); this.vx = this.vz = 0; clearTimeout(this.hold); s.touch = !fare;
    if (this.pts.size === 1) {
      this.two = 0; if (e.button === 2) { this.mode = 'none'; if (s.place) s.cancelPlace(); else s.tap(x, y, false, true); return; }
      if (s.ghostHit(x, y)) { this.mode = 'ghost'; s.ghostGrab(x, y); return; } if (s.boxMode) { this.boxStart(); return; } this.mode = 'tap';
      if (!s.place && !fare) this.hold = window.setTimeout(() => { if (this.mode === 'tap') this.ringStart(); }, 330);
    } else if (this.pts.size === 2) { const kisa = this.mode === 'tap' || this.mode === 'ghost'; this.clear(); this.mode = 'pinch'; this.pinch(true); this.two = kisa ? e.timeStamp : 0; } else this.two = 0;
  }
  private pinch(init: boolean) { const [a, b] = [...this.pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y) || 1, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2; if (!init) { this.s.zoom(this.pd / d, x, y); this.s.pan(this.pm.x, this.pm.y, x, y); } this.pd = d; this.pm = { x, y }; }
  move(e: PointerEvent) {
    const p = this.pts.get(e.pointerId); if (!p) return; const ox = p.x, oy = p.y, fare = e.pointerType === 'mouse', q = this.s.st.yer(e); p.x = q.x; p.y = q.y; const d = Math.hypot(p.x - p.sx, p.y - p.sy);
    if (this.mode === 'pinch' && this.pts.size >= 2) { /* parmaklar belirgin oynayana dek bu bir "geri" dokunuşu olabilir */ if (this.two) { if (d < 14) return; this.two = 0; this.pinch(true); return; } this.pinch(false); return; }
    if (this.mode === 'ghost') { this.s.ghostDrag(p.x, p.y); return; }
    /* sayaç ekran takıldığı için gecikse de yeterince beklemiş parmak basılı tutmadır */ if (this.mode === 'tap' && !fare && !this.s.place && d > 13 && e.timeStamp - p.t > 330) { clearTimeout(this.hold); this.ringStart(); }
    if (this.mode === 'halka') { if (d > 24) { this.ring.style.display = 'none'; this.boxStart(); } else return; }
    if (this.mode === 'tap' && d > (fare ? 6 : 13)) { clearTimeout(this.hold); if (fare && p.b === 0 && !this.s.place) this.boxStart(); else this.mode = 'pan'; }
    if (this.mode === 'pan') { const v = this.s.pan(ox, oy, p.x, p.y); this.vx = this.vx * .6 + v.x * .4; this.vz = this.vz * .6 + v.z * .4; } if (this.mode === 'box') this.box();
  }
  /** yarım kalan dokunuşu unut: yoksa dönüşteki ilk dokunuş ikinci parmak sanılır */
  private birak() { if (!this.pts.size) return; this.pts.clear(); this.clear(); this.mode = 'none'; this.two = 0; this.vx = this.vz = 0; }
  private get p1() { return [...this.pts.values()][0] as Pt | undefined; }
  private clear() { clearTimeout(this.hold); this.boxEl.style.display = this.ring.style.display = 'none'; }
  // --- basılı tutma: parmağın çevresinde büyüyen halka; bırakınca içindekiler seçilir, kaydırınca kutuya döner ---
  private ringStart() { const p = this.p1; if (!p) return; this.mode = 'halka'; this.ringT = 0; this.ringB = performance.now(); this.s.boxHint(); const r = this.ring.style; r.left = p.sx + 'px'; r.top = p.sy + 'px'; r.display = 'block'; this.ringDraw(); }
  private get ringR() { const [a, b, T] = HALKA; return a + (b - a) * Math.min(1, this.ringT / T); }
  private ringDraw() { this.ringT = (performance.now() - this.ringB) / 1000; const d = this.ringR * 2 + 'px', r = this.ring; r.style.width = r.style.height = d; /* halka üst çubuğun arkasına uzanınca sayı aşağı iner, hep okunur */ r.style.paddingTop = Math.max(4, 66 - (this.p1!.sy - this.ringR)) + 'px'; const n = String(this.s.v.ringPick(this.p1!.sx, this.p1!.sy, this.ringR).length || ''); if (r.textContent !== n) r.textContent = n; }
  private boxStart() { const p = this.p1; if (!p) return; this.mode = 'box'; this.bw = this.s.v.world(p.sx, p.sy); this.box(); }
  private box() { const p = this.p1; if (!p) return; const b = this.boxEl.style; b.display = 'block'; b.left = Math.min(p.sx, p.x) + 'px'; b.top = Math.min(p.sy, p.y) + 'px'; b.width = Math.abs(p.x - p.sx) + 'px'; b.height = Math.abs(p.y - p.sy) + 'px'; }
  up(e: PointerEvent, cancel = false) {
    const s = this.s, p = this.pts.get(e.pointerId); this.pts.delete(e.pointerId); clearTimeout(this.hold); if (!p) return; let m = this.mode; const d = Math.hypot(p.x - p.sx, p.y - p.sy);
    /* ekran takıldığı için geç işlenen kısa dokunuş basılı tutma sayılmaz: süre parmağın gerçek anından ölçülür */ if (m === 'halka' && e.timeStamp - p.t < 300) { this.clear(); m = 'tap'; }
    /* tersi de geçerli: sayaç hiç işleyemeden kalkan ama uzun süre basmış parmak, süresi kadar büyümüş halkadır */ else if (m === 'tap' && !cancel && e.pointerType !== 'mouse' && !s.place && e.timeStamp - p.t > 380) { this.ringT = (e.timeStamp - p.t - 330) / 1000; m = 'halka'; }
    if (m === 'pinch') { if (this.pts.size) { const q = this.p1!; q.sx = q.x; q.sy = q.y; if (!this.two) { this.mode = this.pts.size > 1 ? 'pinch' : 'pan'; if (this.pts.size > 1) this.pinch(true); } this.vx = this.vz = 0; return; } this.mode = 'none'; if (this.two && !cancel && e.timeStamp - this.two < 420) s.geri(); this.two = 0; return; }
    if (m === 'halka') { this.clear(); if (!cancel) s.halka(p.sx, p.sy, this.ringR); }
    else if (m === 'box') { this.clear(); if (cancel) s.boxMode = false; else if (d > 12) s.box(p.sx, p.sy, p.x, p.y); else { s.boxMode = false; s.hud.dirty = true; } }
    else if (m === 'ghost') { if (!cancel && d < 13 && e.timeStamp - p.t < 350) s.ghostTap(p.x, p.y); }
    else if (m === 'tap' && !cancel && p.b === 0) { const n = e.timeStamp, L = this.lastTap, dbl = n - L.t < 340 && Math.hypot(p.x - L.x, p.y - L.y) < 38; this.lastTap = { t: dbl ? 0 : n, x: p.x, y: p.y }; s.tap(p.x, p.y, dbl, false); }
    if (!this.pts.size) this.mode = 'none';
  }
  frame(dt: number) {
    const s = this.s; if (this.mode !== 'pan' && Math.hypot(this.vx, this.vz) > .0005) { s.nudge(this.vx, this.vz); const k = Math.exp(-dt * 6); this.vx *= k; this.vz *= k; } else if (this.mode === 'pan') { this.vx *= .85; this.vz *= .85; }
    if (this.mode === 'halka' && this.p1) this.ringDraw(); const go = (x: number, y: number, v: number) => s.nudge((x + y) * .707 * v, (y - x) * .707 * v);
    /* yapı ya da kutu kenara sürüklenince harita o yana kayar */ if (this.mode === 'ghost' || this.mode === 'box') { const p = this.p1; if (p && Math.hypot(p.x - p.sx, p.y - p.sy) > 24) { const W = s.st.w, H = s.st.h, f = (a: number) => Math.max(0, Math.min(1, (KENAR - a) / KENAR)), x = f(W - p.x) - f(p.x), y = f(H - p.y) - f(p.y); if (x || y) { go(x, y, dt * s.dist * .85); if (this.mode === 'ghost') s.ghostDrag(p.x, p.y); } } if (p && this.mode === 'box') { const q = s.v.screen(this.bw, 0); p.sx = q.x; p.sy = q.y; this.box(); } }
    const K = this.keys; let x = 0, y = 0; if (K.has('w') || K.has('arrowup')) y--; if (K.has('s') || K.has('arrowdown')) y++; if (K.has('a') || K.has('arrowleft')) x--; if (K.has('d') || K.has('arrowright')) x++; if (x || y) go(x, y, dt * s.dist * .75);
  }
}
