/** Ekranın gerçek boyu ve yeri. iOS'ta ana ekrana eklenen uygulama geri açılınca WebKit sayfayı haber vermeden ("resize" gelmeden) başka boyda ya da kaydırılmış
 * bırakabiliyor (yatayda 430 yerine 371: bugs.webkit.org 336512, 313800; klavye kapanınca kayan dokunuş: 254861): görüntü esniyor, dokunuş yukarı ya da aşağı kayıyor. Bu yüzden habere güvenilmez; boy tuvalin kendisinden ölçülür, değiştiyse çizim ona uyar. */
import type { Stage } from '../gfx/stage'; import { isWeb } from './web';
/** ana ekrana eklenmiş iOS uygulaması */ export const iosApp = isWeb && (navigator as any).standalone === true;
const V = window.visualViewport, yazi = () => { const a = document.activeElement; return a instanceof HTMLInputElement && a.type === 'text'; };
export class Ekran {
  private kir = true; private say = 0;
  constructor(private st: Stage, private degis: () => void) {
    const k = () => { this.kir = true; }, don = () => this.don(); if ('ResizeObserver' in window) new ResizeObserver(k).observe(st.canvas); V?.addEventListener('resize', k); V?.addEventListener('scroll', k); addEventListener('scroll', k);
    for (const e of ['resize', 'orientationchange', 'pageshow', 'focus', /* klavye kapandı */ 'focusout']) addEventListener(e, don); document.addEventListener('visibilitychange', () => { if (!document.hidden) don(); }); /* iki parmakla sayfayı büyütme yok: yakınlaştırma oyunundur */ document.addEventListener('gesturestart', e => e.preventDefault(), { passive: false });
  }
  /** geri dönüşte boy birkaç adımda oturur: bir süre üst üste ölçülür */
  private don() { this.kir = true; for (const t of [60, 250, 600, 1200, 2500]) setTimeout(() => { this.kir = true; /* kaydırma konumunu yeniden yazmak WebKit'in görünür alanını yerine oturtur */ if (iosApp && !yazi()) scrollTo(0, 0); }, t); }
  /** her kare çağrılır; gerçek ölçüm haber gelince ya da yarım saniyede bir yapılır */
  bak() { if (!this.kir && ++this.say < 30) return; this.kir = false; this.say = 0; if ((scrollX || scrollY || V && V.scale < 1.01 && (V.offsetTop > .5 || V.offsetLeft > .5)) && !yazi()) scrollTo(0, 0); if (this.st.olc()) { this.st.resize(); this.degis(); } }
}
