// Eyerin bineğe takılması (binek ve su bineği birlikte kullanır)
import { BINEK } from '../data/binek.js';
import { eyer } from '../world/parca.js';
import { S } from './state.js';
/** S.binek: { id: son binilen, renk: kilim, renkler: [açılmış kilimler] } */
export const SBL = () => (S.binek = S.binek || {});
export const eyerTak = (a, sp, k, W) => {
  const b = BINEK[sp],
    m = W.mesh(eyer(k || 0), 0, 0, 0),
    h = a.height,
    r = a.B.root;
  W.scene.remove(m);
  m.scale.setScalar(1 / b.s);
  m.position.set(0, h * b.y, h * b.z);
  if (r) {
    m.position.sub(a.rest.root);
    r.add(m);
  } else a.add(m);
  return m;
};
/** ilan rütbesinin ödülü: yeni eyer kilimi */
export const kilimVer = k => {
  const q = SBL();
  q.renkler = q.renkler || [0];
  if (!q.renkler.includes(k)) q.renkler.push(k);
  q.renk = k;
};
/** binicinin kökü eyerin ne kadar altında durur (kalça eyere otursun) */
export const KALCA = 0.33;
