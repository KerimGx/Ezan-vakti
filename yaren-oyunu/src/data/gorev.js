// Yan görev kaydı. Yeni görevler buraya gorevEkle ile yazılır; görev defteri, harita ve izci buradan okur.
import { fl } from '../game/state.js';
/**
 * {
 *   id      'g_…' : bitince fl(id) olur, alınınca fl(id + '_a') olur
 *   grup    'gonul' (kişilerin hikâyesi) | 'diyar' (yan görev) | 'fener' (kayıp fenerler) | 'efsane' | 'usta' (uğraşlar) | 'ilan' (günlük)
 *   n       ad
 *   t       () => o anki adımın kısa cümlesi (metin de olabilir)
 *   hedef   () => { z, x, y } | null    y = dünyadaki z koordinatı
 *   ileri   () => [yapılan, toplam] | null
 *   acik    () => alınmadan önce defterde "duyum" olarak görünsün mü
 *   odul    'Neler kazandırır' yazısı (isteğe bağlı)
 *   bitti, alindi   () => bool  (yoksa bayraklardan okunur)
 * }
 */
export const GOREV = [];
export const gorevEkle = (...g) => {
  for (const q of g) {
    if (GOREV.some(x => x.id === q.id)) throw new Error('aynı görev iki kez: ' + q.id);
    GOREV.push(q);
  }
};
export const gBitti = q => (q.bitti ? !!q.bitti() : fl(q.id));
export const gAlindi = q => (q.alindi ? !!q.alindi() : fl(q.id + '_a'));
/** görevin şu anki cümlesi */
export const gMetin = q => (typeof q.t === 'function' ? q.t() : q.t) || '';
/** alınmamış ama kulağa gelen görev mi */
export const gAcik = q => !gAlindi(q) && !!q.acik?.();
/** görev izlenebilir mi: bitmemiş ve ya alınmış ya da duyulmuş */
export const gCanli = q => !gBitti(q) && (gAlindi(q) || gAcik(q));
export const gBul = id => GOREV.find(q => q.id === id);
/** izlenen görevin adımı: HUD ve oklar bunu gösterir ({t, s, z, x, y, k, id}) */
export function gAdim(q) {
  const h = q.hedef?.() || null,
    o = { t: gMetin(q), s: q.n, z: null, x: 0, y: 0, id: q.id };
  if (h) {
    o.z = h.z;
    o.x = h.x;
    o.y = h.y;
    o.r = h.r;
  }
  const k = q.ileri?.();
  if (k && k[1] > 1) o.k = k;
  return o;
}
/** hikâyenin özeti: [{ t, if }] ("Şimdiye dek"); data/gorevler.js doldurur */
export const OZET = [];
/** SIDE'a yazılıp kayda geçmemiş görevleri de deftere katar (gövdesi data/gorevler.js'te) */
export const eski = { tamamla() {} };
