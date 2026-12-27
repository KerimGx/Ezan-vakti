// Dokunmatik kumanda + klavye/fare. Sol yarı: yüzen çubuk. Yetenek düğmesinden sürükleyince nişan alınır.
import { dunyaYon } from '../gfx/sahne.js';
export class Girdi {
  constructor(oyun) {
    this.o = oyun; this.tus = new Set(); this.cubuk = null; this.vur = false; this.yet = null; this.nisan = null; this.iksir = null; const cv = document.getElementById('cv'), C = document.getElementById('cubuk');
    cv.addEventListener('pointerdown', e => { oyun.ses.basla(); if (oyun.panelAcik || !oyun.oynuyor) return; if (e.pointerType === 'mouse' ? e.button === 2 : e.clientX < innerWidth * 0.46) { if (this.cubuk) return; this.cubuk = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; cv.setPointerCapture(e.pointerId); C.hidden = false; C.style.left = e.clientX + 'px'; C.style.top = e.clientY + 'px'; C.firstElementChild.style.transform = ''; } else if (e.pointerType === 'mouse') { this.fare = true; this._fare(e); } });
    cv.addEventListener('pointermove', e => { const k = this.cubuk; if (this.fare) this._fare(e); if (!k || k.id !== e.pointerId) return; const R = C.offsetWidth * 0.36 || 40; let x = e.clientX - k.x, y = e.clientY - k.y; const l = Math.hypot(x, y); if (l > R) { x *= R / l; y *= R / l; } k.dx = x / R; k.dy = y / R; C.firstElementChild.style.transform = `translate(${x}px,${y}px)`; });
    const birak = e => { if (this.cubuk?.id === e.pointerId) { this.cubuk = null; C.hidden = true; } if (e.pointerType === 'mouse') this.fare = false; }; cv.addEventListener('pointerup', birak); cv.addEventListener('pointercancel', birak); addEventListener('contextmenu', e => e.preventDefault());
    const bv = document.getElementById('bv'); bv.addEventListener('pointerdown', e => { bv.setPointerCapture(e.pointerId); this.vur = true; }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) bv.addEventListener(t, () => { this.vur = false; });
    for (let i = 0; i < 4; i++) { const b = document.getElementById('y' + i); let s = null; b.addEventListener('pointerdown', e => { if (!oyun.h.bar[i]) { oyun.ui.ac('yetenek'); return; } b.setPointerCapture(e.pointerId); s = [e.clientX, e.clientY]; this.yet = i; this.nisan = null; }); b.addEventListener('pointermove', e => { if (!s) return; const x = e.clientX - s[0], y = e.clientY - s[1]; if (Math.hypot(x, y) > 18) this.nisan = birim(dunyaYon(x, y)); }); for (const t of ['pointerup', 'pointercancel']) b.addEventListener(t, () => { s = null; if (this.yet === i) this.yet = null; this.nisan = null; }); }
    addEventListener('keydown', e => { if (e.repeat) return; oyun.ses.basla(); const k = e.code; if (k === 'Escape') return oyun.geri(); if (!oyun.oynuyor) return; const P = { KeyI: 'canta', KeyK: 'yetenek', KeyC: 'kisi' }[k]; if (P) return oyun.panelAcik ? oyun.ui.kapat() : oyun.ui.ac(P); if (oyun.panelAcik) return; if (k === 'KeyF') return oyun.etkiles(); if (k === 'KeyQ') this.iksir = 'can'; if (k === 'KeyE') this.iksir = 'mana'; this.tus.add(k); });
    addEventListener('keyup', e => this.tus.delete(e.code)); addEventListener('blur', () => this.sifirla());
  }
  _fare(e) { const p = this.o.w.p, [x, y] = this.o.sahne.ekran(p.x, p.y, 0.8); this.nisan = birim(dunyaYon(e.clientX - x, e.clientY - y)); }
  sifirla() { this.tus.clear(); this.cubuk = null; this.vur = this.fare = false; this.yet = null; this.nisan = null; document.getElementById('cubuk').hidden = true; }
  oku() {
    const T = this.tus, h = this.o.h; let x = (T.has('KeyD') || T.has('ArrowRight')) - (T.has('KeyA') || T.has('ArrowLeft')), y = (T.has('KeyS') || T.has('ArrowDown')) - (T.has('KeyW') || T.has('ArrowUp')); if (this.cubuk) { x = this.cubuk.dx; y = this.cubuk.dy; } else if (x && y) { x *= 0.71; y *= 0.71; }
    const v = x || y ? dunyaYon(x, y) : { x: 0, y: 0 }; let yi = this.yet; for (let i = 0; i < 4; i++) if (T.has('Digit' + (i + 1))) yi = i; const r = { mx: v.x, my: v.y, vur: this.vur || this.fare || T.has('KeyJ') || T.has('Space'), yetenek: yi !== null ? h.bar[yi] : null, nisan: this.nisan, iksir: this.iksir }; this.iksir = null; return r;
  }
}
const birim = v => { const l = Math.hypot(v.x, v.y) || 1; return { x: v.x / l, y: v.y / l }; };
