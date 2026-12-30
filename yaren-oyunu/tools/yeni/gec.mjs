// Tarayıcı sürümünde oyun açıldıktan sonra arkadan indirilebilecek modeller: yolun başında hiç karşılaşılmayacak olanlar.
import { SPECIES, SOYU } from '../../src/data/species.js';
import { nerede } from '../../src/data/yasam.js';
const SON = /^(yol_ada|ada|yol_derin|derin|yol_yayla|yayla|yol_kaf|kaf|bozkir|yol_bozkir|kale|yol_kale|doruk|yol_doruk|magara|yol_magara|vadi|yol_vadi)$/,
  bilinen = new Map();
export function gec(ad) {
  const s = SPECIES[ad.split('@')[0]];
  if (!s) return false;
  if (!bilinen.has(s.id)) {
    const once = s.as > 1 && SPECIES[SOYU[s.id][s.as - 2]].ev[0],
      N = nerede(s.id);
    bilinen.set(s.id, s.leg ? s.as > 1 : s.as === 3 || once >= 18 || (N.length > 0 && N.every(([z]) => SON.test(z))));
  }
  return bilinen.get(s.id);
}
