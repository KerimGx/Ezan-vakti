/** Tarayıcı sürümüne özgü parçalar: tam ekran, yan çevirme uyarısı, oda bağlantısı */
import { el, press } from './dom'; import { glyph } from './glyphs';
export const SITE = 'https://kerimgx.github.io/Ezan-vakti/cihangir/';
export const isWeb = !(globalThis as any).Android;
export const mouse = isWeb && matchMedia('(pointer:fine)').matches;
const D = document as any, R = document.documentElement as any;
const on = () => !!(D.fullscreenElement || D.webkitFullscreenElement);
export const canFull = isWeb && !!(D.fullscreenEnabled || D.webkitFullscreenEnabled) && !!(R.requestFullscreen || R.webkitRequestFullscreen);
/** Tam ekranı açar ya da kapatır; telefonda yatay kilitler. Bir dokunuşun içinden çağrılmalıdır. */
export async function full(want = !on()) {
  try { if (!want) { await (D.exitFullscreen ?? D.webkitExitFullscreen).call(D); return; } if (!on()) await (R.requestFullscreen ?? R.webkitRequestFullscreen).call(R, { navigationUI: 'hide' }); await (screen.orientation as any)?.lock?.('landscape'); } catch { /* izin yoksa pencerede sürer */ }
}
export const fullBtn = (wide = false) => press(el('button.btn' + (wide ? '' : '.ib.full'), { title: 'Tam ekran' }, glyph('full'), wide ? el('span', null, 'Tam ekran') : null), () => void full());
/** Davet bağlantısındaki oda kodu (?oda=ABC123); okununca adresten silinir. */
export function roomLink(): string { const q = new URLSearchParams(location.search), c = (q.get('oda') ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); if (c) { q.delete('oda'); const s = q.toString(); history.replaceState(null, '', location.pathname + (s ? '?' + s : '')); } return c; }
/** Dikey tutulan telefonda "yan çevir" ekranı */
export function initWeb() {
  if (!isWeb) return; const r = el('div.rot', null, '<i></i>', el('p', null, 'Cihangir yatay oynanır. Telefonunuzu yan çevirin.'), canFull ? press(el('button.btn.pri', null, glyph('full'), el('span', null, 'Tam ekran aç')), () => void full(true)) : null); document.body.append(r);
}
