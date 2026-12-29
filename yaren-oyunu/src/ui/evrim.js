// Evrim yolu: soyun bütün hâlleri yan yana, aralarında büyüme seviyesi. Defterde ve ottomon kartında görünür.
import { h, tap, pic, btn, icon, root } from './dom.js';
import { S } from '../game/state.js';
import { SOYU, SPECIES } from '../data/species.js';
import { canEvolve, evolve, nameOf } from '../game/rules.js';
import { cry, music, sfx } from '../audio.js';
/** o: {lv: şimdiki seviye, sec: dokununca (tür)}. Tanışılmamış hâller gölge görünür */
export function evrimYolu(sp, o = {}) {
  const k = h('div', 'evy' + (o.kucuk ? ' kc' : ''));
  SOYU[sp].forEach((x, i, Z) => {
    const s = SPECIES[x],
      n = S.seen[x] || S.got[x] || x === sp;
    if (i) {
      const [lv] = SPECIES[Z[i - 1]].ev;
      k.append(h('div', 'evo' + (o.lv >= lv ? ' ol' : ''), h('i'), h('small', '', 'Sv ' + lv)));
    }
    const e = h(
      'div',
      'evh' + (x === sp ? ' bu' : ''),
      n ? pic(x, 'disc' + (!S.got[x] && x !== sp ? ' faint' : ''), { sh: o.sh }) : h('div', 'pic disc evg', pic(x, '', { dark: 1 })),
      h('span', n && s.n.length > 8 ? 'uzn' : '', n ? s.n : '???'),
    );
    k.append(o.sec && x !== sp ? tap(e, () => o.sec(s)) : e);
    if (o.sec && x !== sp) e.classList.add('touch');
  });
  return k;
}
/** menüden büyüme: ışık içinde eski hâlinden yeni hâline döner */
export async function evrimKutla(c, to) {
  const n = nameOf(c),
    a = pic(c.sp, 'evza', { sh: c.sh }),
    b = pic(to, 'evzb', { sh: c.sh });
  evolve(c, to);
  S.got[to] = S.seen[to] = 1;
  sfx('seviye');
  music('evrim', { once: true });
  setTimeout(() => cry(to), 1500);
  const sh = h('div', 'shade');
  await new Promise(r => {
    sh.append(
      h(
        'div',
        'panel modal evk',
        h('h2', '', 'Evrimleşti!'),
        h('div', 'evzs', h('i'), a, b),
        h('p', '', `${n} artık bir ${SPECIES[to].n}!`),
        h(
          'div',
          'row',
          btn('gold', 'Harika!', () => {
            sh.remove();
            r();
          }),
        ),
      ),
    );
    root().append(sh);
  });
}
/** seviyesi yetmiş bekleyen ottomon için düğme; yoksa null */
export function evrimDugme(c, sonra) {
  const to = canEvolve(c);
  if (!to) return null;
  return btn('gold sm evd', [icon('yukari'), ' Evrimleştir'], () => evrimKutla(c, to).then(sonra));
}
