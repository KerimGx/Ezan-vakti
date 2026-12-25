// Takas penceresi ve hediye sayfası
import { S } from '../game/state.js';
import { h, icon, itIcon, pic, tap, btn, elIcon, fmt } from './dom.js';
import { toast } from './hud.js';
import { nameOf, sifir } from '../game/rules.js';
import { cevherTag, savasAyrinti } from './gelisim.js';
import { SPECIES } from '../data/species.js';
import { ITEMS } from '../data/items.js';
import { sfx } from '../audio.js';
import { TK, HD, acPaket, alinir, hediyelik, paket, verilir } from '../game/ikili/takas.js';
import { SAYFA } from './ikisayfa.js';
/** dokununca huyu, cevheri ve özellikleri görünür */
const kart = (c, ad, bos) => {
  const e = h(
    'div',
    'tkk' + (c ? '' : ' bos'),
    h('small', '', ad),
    c ? pic(c.sp, 'disc', { sh: c.sh }) : h('div', 'pic disc bs', icon('pati')),
    h('b', '', c ? nameOf(c) + (c.sh ? ' ✦' : '') : bos),
    c
      ? h(
          'span',
          '',
          `Sv ${c.lv}`,
          SPECIES[c.sp].el.map(e => elIcon(e, 'sm')),
          cevherTag(c),
        )
      : null,
  );
  return c ? tap(e, () => savasAyrinti(c, sifir(), { yab: 1 })) : e;
};
/** sonuç: { id, ev, y } | null */
export function takasAc(O) {
  return new Promise(son => {
    const A = O.A;
    let ben = null,
      bno = 0,
      op = null,
      onun = null,
      ono = 0,
      onay = 0,
      esOnay = 0,
      kilit = 0,
      bitti = 0;
    const L = [...S.team, ...S.box],
      ust = h('div', 'tku'),
      g = h('div', 'tkg'),
      dr = h('p', 'tkd', ''),
      tamam = btn('gold', 'Onayla', () => ver()),
      cik = btn('soft', 'Vazgeç', () => (kilit ? sfx('hayir') : O.kes('ben'))),
      sh = h('div', 'shade tk', h('div', 'panel modal tkp', h('h2', '', 'Ottomon Takası'), ust, g, dr, h('div', 'row', tamam, cik)));
    O.el.append(sh);
    const bitir = r => {
      if (bitti) return;
      bitti = 1;
      sh.remove();
      TK.ek = null;
      son(r);
    };
    O.sil(() => bitir(null));
    const yaz = () => {
      const e = onun && alinir(onun);
      dr.textContent = kilit
        ? 'Ottomonlar yola çıktı...'
        : e
          ? e
          : !ben
            ? 'Vermek istediğin ottomona dokun.'
            : !onun
              ? `${A.ad} seçiyor...`
              : onay
                ? `${A.ad} onaylayınca takas olur.`
                : esOnay
                  ? `${A.ad} onayladı! Sen de onaylarsan takas olur.`
                  : 'İkinize de uyuyorsa onayla.';
      tamam.classList.toggle('off', !ben || !onun || !!e || !!onay || !!kilit);
      cik.classList.toggle('off', !!kilit);
      ust.replaceChildren(
        kart(ben, 'Sen verirsin', 'Seç'),
        h('div', 'tkok', icon('degis'), h('i', onay ? 'v' : ''), h('i', esOnay ? 'v' : '')),
        kart(onun, `${A.ad} verir`, '...'),
      );
      g.replaceChildren(
        ...L.map(c => {
          const n = verilir(c);
          return tap(
            h('button', 'tkc' + (c === ben ? ' on' : '') + (n ? ' kp' : ''), pic(c.sp, 'disc', { sh: c.sh }), h('small', '', nameOf(c)), h('em', '', c.lv)),
            () => {
              if (kilit) return;
              if (n) {
                sfx('hayir');
                toast(n, icon('kilit'), null);
                return;
              }
              ben = c;
              bno++;
              onay = esOnay = 0;
              O.yolla('sec', { n: bno, p: paket(c) });
              yaz();
            },
          );
        }),
      );
    };
    const ver = () => {
      if (kilit || onay || !ben || !onun || alinir(onun)) return;
      onay = 1;
      TK.ek.onay = { bno, ono, bid: ben.id, op };
      O.yolla('ony', [bno, ono]);
      yaz();
      bak();
    };
    const bak = () => {
      if (!onay || !esOnay || kilit) return;
      kilit = 1;
      yaz();
      sfx('karsilas');
      if (!O.ben && !TK.basla(TK.ek.onay)) {
        kilit = onay = esOnay = 0;
        yaz();
      }
    };
    TK.ek = {
      onay: null,
      son(r) {
        if (!r) {
          kilit = onay = esOnay = 0;
          bno++;
          ben = null;
          TK.ek.onay = null;
          toast('Takas tamamlanmadı, ottomonlar yerinde.', icon('degis'), 'hayir');
          O.yolla('sec', { n: bno, p: null });
          yaz();
          return;
        }
        goster(r).then(() => bitir({ id: r.id, ev: r.ev, y: r.c ? `${nameOf(r.c)} artık seninle${r.c.ilk ? `. İlk dostu: ${r.c.ilk}` : ''}.` : 'Ottomonun geri döndü.' }));
      },
    };
    O.karsila('sec', v => {
      if (kilit || !v || typeof v !== 'object') return;
      ono = v.n | 0;
      op = v.p;
      onun = v.p ? acPaket(v.p) : null;
      onay = esOnay = 0;
      if (TK.ek) TK.ek.onay = null;
      sfx('tik');
      yaz();
    });
    O.karsila('ony', v => {
      if (!Array.isArray(v) || v[0] !== ono || v[1] !== bno || !ben || !onun) return;
      esOnay = 1;
      sfx('selam');
      yaz();
      bak();
    });
    /** el değiştirme canlandırması */
    const goster = r =>
      new Promise(z => {
        const a = pic(r.ver.sp, 'disc uc1', { sh: r.ver.sh }),
          b = pic(r.ev ? r.ev[0] : r.c?.sp || r.ver.sp, 'disc uc2', { sh: r.c?.sh }),
          e = h('div', 'tku uc', a, b);
        ust.replaceWith(e);
        g.remove();
        tamam.parentNode.remove();
        dr.textContent = `Güle güle ${nameOf(r.ver)}, hoş geldin ${r.c ? nameOf(r.c) : ''}!`;
        sfx('yel');
        setTimeout(() => {
          sfx('isilti');
          if (r.ev) {
            b.classList.add('buyu');
            setTimeout(() => {
              const y = pic(r.ev[1], 'disc uc2 yeni', { sh: r.c.sh });
              b.replaceWith(y);
              dr.textContent = `${SPECIES[r.ev[0]].n} yolculuğun heyecanıyla büyüdü: ${SPECIES[r.ev[1]].n}!`;
              sfx('gorev');
            }, 900);
          }
          setTimeout(z, r.ev ? 3200 : 1500);
        }, 1500);
      });
    yaz();
  });
}
// ---------- hediye ----------
const HS = { k: null, n: 1 };
SAYFA.hediye = (A, ac, ciz) => {
  const kalan = HD.kalan(),
    L = Object.keys(S.inv).filter(k => S.inv[k] > 0 && hediyelik(k));
  if (HS.k && HS.k !== 'para' && !L.includes(HS.k)) HS.k = null;
  const en = HS.k === 'para' ? Math.floor(S.money / 100) : Math.min(3, S.inv[HS.k] || 0),
    para = HS.k === 'para';
  HS.n = Math.max(1, Math.min(para ? Math.min(5, en) : en, HS.n));
  const sec = k => () => {
    HS.k = k;
    HS.n = 1;
    ciz();
  };
  return [
    h('h2', '', 'Hediye'),
    h('p', 'dip', kalan ? `${A.ad} için bir şey seç. Bugün ${kalan} hediye daha gönderebilirsin.` : 'Bugünkü hediyelerini gönderdin. Yarın yine bekleriz!'),
    h(
      'div',
      'hdyg',
      S.money >= 100 ? tap(h('button', 'hdyk' + (para ? ' on' : ''), icon('akce'), h('b', '', 'Akçe'), h('em', '', fmt(S.money))), sec('para')) : null,
      L.map(k => tap(h('button', 'hdyk' + (HS.k === k ? ' on' : ''), itIcon(ITEMS[k]), h('b', '', ITEMS[k].n), h('em', '', '×' + S.inv[k])), sec(k))),
    ),
    HS.k
      ? h(
          'div',
          'hdys',
          btn('soft sm', '−', () => {
            HS.n = Math.max(1, HS.n - 1);
            ciz();
          }),
          h('b', '', para ? `${HS.n * 100} akçe` : `${ITEMS[HS.k].n} ×${HS.n}`),
          btn('soft sm', '+', () => {
            HS.n++;
            ciz();
          }),
        )
      : null,
    h(
      'div',
      'row',
      (() => {
        const b = btn('gold', [icon('can'), 'Gönder'], () => {
          if (HD.ver(A, HS.k, para ? HS.n * 100 : HS.n)) {
            sfx('kalp');
            toast(`Hediyen ${A.ad} için yola çıktı!`, icon('can'), null);
            HS.k = null;
            ciz();
          } else sfx('hayir');
        });
        b.classList.toggle('off', !HS.k || !kalan);
        return b;
      })(),
      btn('soft', 'Geri', () => ac('birlikte'), 'geri'),
    ),
  ];
};
