// Tarayıcı sürümünde oyun açıldıktan sonra arkadan indirilebilecek modeller: yolun başında hiç karşılaşılmayacak olanlar.
import { SPECIES, SOYU } from '../../src/data/species.js';
import { evAt, nerede } from '../../src/data/yasam.js';
import { TR, starters } from '../../src/data/trainers.js';
import { S } from '../../src/game/state.js';
/** yolun başında adıyla sahneye çıkanlar: ilk ottomonlar ve seviyesi 18'i geçmeyen takımlar */
S.team = [{ lv: 6 }]; // seviyesini oyuncudan alan takımlar yolun başındaki hâliyle hesaplansın
const ERKEN = new Set(starters);
for (const k in TR)
  for (const st of starters) {
    const t = typeof TR[k].team === 'function' ? TR[k].team(st) : TR[k].team;
    if (t?.every(q => q[1] <= 18)) for (const [sp, lv, o] of t) ERKEN.add(o?.boss ? sp : evAt(sp, lv)).add(sp);
  }
const SON = /^(yol_ada|ada|yol_derin|derin|yol_yayla|yayla|yol_kaf|kaf|bozkir|yol_bozkir|kale|yol_kale|doruk|yol_doruk|magara|yol_magara|vadi|yol_vadi)$/,
  bilinen = new Map();
export function gec(ad) {
  const s = SPECIES[ad.split('@')[0]];
  if (!s) return false;
  if (!bilinen.has(s.id)) {
    const once = s.as > 1 && SPECIES[SOYU[s.id][s.as - 2]].ev[0],
      N = nerede(s.id);
    bilinen.set(s.id, !ERKEN.has(s.id) && (s.leg ? s.as > 1 : s.as === 3 || once >= 18 || (N.length > 0 && N.every(([z]) => SON.test(z)))));
  }
  return bilinen.get(s.id);
}
