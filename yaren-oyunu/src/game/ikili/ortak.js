// İkili modüllerin ortak kısa yolları
export { S, give, inv, save, fl, set } from '../state.js';
import { S } from '../state.js';
/** bugünün sayaçları (S.on.gs); gece yarısı sıfırlanır */
export function gunNo() {
  const o = (S.on = S.on || {}),
    g = new Date().toDateString();
  if (o.gun !== g) {
    o.gun = g;
    o.gs = {};
  }
  return (o.gs = o.gs || {});
}
