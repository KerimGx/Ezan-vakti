// Görev defteri sayfası
import { h, icon, root } from './dom.js';
import { S, fl, beadN } from '../game/state.js';
import { SPECIES, suda } from '../data/species.js';
import { ZONES } from '../world/zones.js';
import { objective, SIDE } from '../data/story.js';
import { BONCUK } from '../data/places.js';
import { balikN } from '../game/olta.js';
import { KITAP } from '../data/story2.js';
import { kulN } from '../game/kultur.js';
const sheet = (w, ...k) => {
  const e = h('div', 'sheet col', k);
  e.style.flex = w;
  return e;
};
export function gorevSayfa(pg, F, go, close) {
  const o = objective(),
    Z = ['f_ova', 'f_teras', 'f_vadi', 'f_magara', 'f_doruk', 'f_kale', 'son'],
    N = ['Ova', 'Teras', 'Vadi', 'Mağara', 'Doruk', 'Kale', 'Köy'];
  pg.append(
    sheet(
      '1',
      h('h2', '', o.s),
      h('p', 'mq', o.t),
      o.z && h('div', 'ln', icon('harita'), ' ' + ZONES[o.z].name + (ZONES[o.z].indoor ? ', ' + ZONES[ZONES[o.z].par].name : '')),
      h('h2', 'mt', 'Yedi fener'),
      h(
        'div',
        'fen',
        Z.map((f, i) => {
          const e = h('div', fl(f) ? 'on' : '', icon('fener'), N[i]);
          return e;
        }),
      ),
      h('div', 'ln mt', icon('goz'), ` Nazar boncuğu: ${beadN()} / ${BONCUK}`),
      h('div', 'ln', icon('fener'), ` Kayıp fener: ${['f_liman', 'f_orman', 'f_bozkir'].filter(fl).length} / 3`),
      S.olta ? h('div', 'ln', icon('balik'), ` Tutulan balık türü: ${balikN()} / ${Object.keys(SPECIES).filter(suda).length}`) : null,
      KITAP.some(k => fl('ktp_' + k)) ? h('div', 'ln', icon('kitap'), ` Fener defteri: ${KITAP.filter(k => fl('ktp_' + k)).length} / ${KITAP.length}`) : null,
      S.nam?.top
        ? h(
            'div',
            'ln',
            icon('cami'),
            ` Bugün ${Object.keys(S.nam.k).length} / 5 vakit · Kılınan namaz: ${S.nam.top}${S.nam.enseri ? ` · En uzun seri: ${S.nam.enseri} gün` : ''}`,
          )
        : null,
      S.kul && kulN() ? h('div', 'ln', icon('halay'), ` Yöre kültürü: ${kulN()} / 20`) : null,
      S.tower ? h('div', 'ln', icon('yildiz'), ` Bin Bir Gece rekoru: ${S.tower} gece`) : null,
    ),
    sheet(
      '1',
      h('h2', '', 'Yan görevler'),
      SIDE.filter(q => fl(q.f) || fl(q.f + '_a') || q.open?.()).map(q =>
        h('div', 'sq' + (fl(q.f) ? ' ok' : ''), icon(fl(q.f) ? 'ok' : 'gorev'), h('div', '', h('b', '', q.n), h('small', '', fl(q.f) ? 'Tamamlandı' : q.t))),
      ),
      !SIDE.some(q => fl(q.f) || fl(q.f + '_a') || q.open?.()) && h('p', '', 'Henüz yan görevin yok. Başında ünlem olan kişilerle konuş.'),
    ),
  );
}
