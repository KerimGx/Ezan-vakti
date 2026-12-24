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
