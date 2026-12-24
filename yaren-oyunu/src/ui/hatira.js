// Hatıra Defteri sayfası: ışığın hatırladığı on sahne; görülenler yeniden yaşanabilir
import { ZONES } from '../world/zones.js';
import { aniListe, aniOyna } from '../game/ani.js';
import { F } from '../game/field.js';
import { btn, h, icon, tap } from './dom.js';
/** menü sayfası: pg içine çizer. close(): menüyü kapatır */
export function hatiraSayfa(pg, _, go, close) {
  let sec = aniListe().find(q => q.acik && !q.gordu) || [...aniListe()].reverse().find(q => q.gordu) || aniListe()[0];
  const sol = h('div', 'sheet hts'),
    sag = h('div', 'sheet hta'),
    ciz = () => {
      const L = aniListe();
      sol.replaceChildren(
        h('h2', '', 'Hatıra Defteri'),
        h('p', '', `Işığın hatırladığı ${L.length} sahneden ${L.filter(q => q.gordu).length} tanesi deftere geçti.`),
        h(
          'div',
          'htl',
          L.map(q => {
            const e = h(
              'div',
              'htk touch' + (q.gordu ? ' var' : q.acik ? ' acik' : '') + (q.id === sec.id ? ' sel' : ''),
              h('b', '', q.sira),
              h('span', '', q.gordu ? q.n : q.acik ? 'Bir kıvılcım bekliyor' : '...'),
            );
            return tap(e, () => {
              sec = q;
              ciz();
            });
          }),
        ),
      );
      const q = L.find(x => x.id === sec.id);
      sag.replaceChildren(
        ...(q.gordu
          ? [
              h('small', '', `${q.sira}. sayfa · ${ZONES[q.z].name}`),
              h('h2', '', q.n),
              h('i', 'alt', q.alt),
              h('p', '', q.kart),
              h('p', 'ip', icon('isik'), q.ipucu),
              btn('gold', 'Yeniden yaşa', () => {
                close?.();
                // menü kapanışı F.busy sayacını bir sonraki turda indirir
                const git = () => (F.busy ? setTimeout(git, 30) : aniOyna(q.id));
                setTimeout(git, 30);
              }),
            ]
          : [
              h('small', '', `${q.sira}. sayfa`),
              h('h2', '', q.acik ? 'Bir kıvılcım bekliyor' : 'Boş sayfa'),
              h(
                'p',
                '',
                q.acik
                  ? `${q.nerede} yandı. Dibindeki kıvılcıma dokunursan ışık ne hatırladığını gösterir.`
                  : `${q.nerede} yanınca bu sayfa kendiliğinden dolmaya başlayacak.`,
              ),
            ]),
      );
    };
  ciz();
  pg.append(sol, sag);
}
F.hatira = hatiraSayfa;
