// Evrim tarifleri: E(id, ad, unvan, elementler, rol, hikâye, göz, model). Soy zinciri ve seviyeler soylar.mjs'te durur.
import { TUR } from '../yarenler.mjs';
import '../yarenler3.mjs';
import { def, defs } from '../creatures.mjs';
import { GOZ, coz } from '../yeni/gozler.mjs';
import { miras } from '../yeni/tur2.mjs';
import { KOMSU } from './soylar.mjs';
import { ESKITARIF } from './gorkem.mjs';
export const YENI = {};
// eski tarifler: temel() bunları kendi modeline çizdirir
for (const id in defs) ESKITARIF[id] = defs[id].f;
/** sıralı: E('id', …). yz: gövde yüzeyi değişiyorsa {y, boy, parca:{…}} */
export const E = (id, n, t, el, rol, d, goz, f, yz) => {
  if (YENI[id]) throw Error('iki kez: ' + id);
  if (!KOMSU[id]) throw Error('soyu yok: ' + id);
  def(id, f);
  ESKITARIF[id] = f;
  miras(id, KOMSU[id], yz);
  GOZ[id] = coz(goz);
  YENI[id] = { id, n, t, el, rol, d };
  TUR.push(YENI[id]);
};
