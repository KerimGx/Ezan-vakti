// İlan tahtası ekranı: asılı üç kâğıt, elindeki işler, ün ve rütbe
import { FENER_RENK, RUTBE } from '../data/ilan.js';
import { ZONES } from '../world/zones.js';
import { S } from '../game/state.js';
import { ILT, fenerRenk, ilanHazir, ilanIleri, ilanT, rutbe, un } from '../game/ilan.js';
import { btn, h, icon, root, tap } from './dom.js';
/** { al: ilan } | { birak: ilan } | { ver: ilan } | null */
export const ilanPanel = (F, { z, L, dolu }) =>
  new Promise(ok => {
    const el = h('div', 'menu ocp'),
      pg = h('div', 'pg p-ilan'),
      bit = v => {
        el.remove();
        window.__ilanKapat = null;
        ok(v);
      };
    window.__ilanKapat = () => bit(null);
    const E = S.ilan.e,
      r = rutbe(),
      R = RUTBE[r],
      N = RUTBE[r + 1],
      dolum = h('i', ''),
      bas = h(
        'div',
        'ilb',
        h('div', 'ilr', icon('yildiz'), h('div', '', h('small', '', 'Rütben'), h('b', '', R.n))),
        h(
          'div',
          'ilu',
          h('div', 'ilbar', dolum),
          h('small', '', N ? `${un()} ün. ${N.n} olmak için ${N.u - un()} ün daha: ${N.d}.` : `${un()} ün. Fenerciliğin en yüksek basamağındasın.`),
        ),
      ),
      kart = h('div', 'ilk');
    dolum.style.width = (N ? Math.min(100, ((un() - R.u) / (N.u - R.u)) * 100) : 100) + '%';
    for (const e of L) {
      const T = ILT[e.t],
        bu = E.find(q => q.z === e.z && q.ad === e.ad && q.m === e.m);
      kart.append(
        h(
          'div',
          'ilp' + (e.alindi ? ' bit' : ''),
          h('div', 'ilt', icon(T.ic), h('b', '', e.ad)),
          h('p', '', e.m),
          h('small', 'ila', e.as),
          h('div', 'ilo', icon('akce'), h('span', '', e.para), icon('yildiz'), h('span', '', `${e.un} ün`)),
          e.alindi ? h('div', 'ilm', bu ? 'Sende' : 'Tamamlandı') : btn('gold sm' + (dolu ? ' off' : ''), dolu ? 'Elin dolu' : 'Al', () => bit({ al: e })),
        ),
      );
    }
    const isler = h('div', 'ili');
    if (!E.length) isler.append(h('div', 'hint', 'Elinde iş yok. Aynı anda en çok üç ilan alabilirsin; yarın yenileri asılır.'));
    for (const e of E) {
      const k = ilanIleri(e),
        v = e.z === z && ILT[e.t].pano && ilanHazir(e);
      isler.append(
        h(
          'div',
          'ilis',
          icon(ILT[e.t].ic),
          h('div', '', h('b', '', e.ad + (k ? `  ${k[0]}/${k[1]}` : '')), h('small', '', e.z === z ? ilanT(e) : `${ZONES[e.z].name}: ${ilanT(e)}`)),
          v ? btn('gold sm', ILT[e.t].dugme || 'Teslim Et', () => bit({ ver: e })) : tap(h('button', 'ilx', icon('kapat')), () => bit({ birak: e })),
        ),
      );
    }
    const renk = S.fener?.renkler || [0];
    if (renk.length > 1) {
      const s = h('div', 'ilf', h('small', '', 'Fener ışığın'));
      for (const i of renk) {
        const b = tap(h('button', 'ilc' + ((S.fener.renk || 0) === i ? ' on' : '')), () => {
          fenerRenk(i);
          for (const c of s.querySelectorAll('.ilc')) c.classList.toggle('on', c === b);
        });
        b.style.background = FENER_RENK[i].c;
        s.append(b);
      }
      bas.append(s);
    }
    pg.append(bas, h('div', 'ilg', kart, isler));
    el.append(
      pg,
      tap(h('div', 'key touch x', icon('kapat')), () => bit(null), 'geri'),
    );
    root().append(el);
  });
export const rutbeKart = (r, i) =>
  new Promise(ok => {
    const el = h('div', 'shade'),
      y = h('div', 'ilrz', icon('yildiz'));
    el.append(
      h(
        'div',
        'sheet modal',
        y,
        h('small', '', `${i}. basamak`),
        h('h2', '', `Artık bir ${r.n} oldun!`),
        h('p', '', r.d + '.'),
        h(
          'div',
          'row',
          btn('gold', 'Teşekkürler', () => {
            el.remove();
            ok();
          }),
        ),
      ),
    );
    root().append(el);
  });
