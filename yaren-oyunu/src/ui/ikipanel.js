// Birlikte sayfaları: etkinlik ızgarası, ayrıntı, dostluk; etkinlik içi pencereler (bekleme, sonuç, söz çubuğu)
import { S, save } from '../game/state.js';
import { h, icon, itIcon, pic, tap, btn, root } from './dom.js';
import { sfx } from '../audio.js';
import { ITEMS } from '../data/items.js';
import { ET, SIRA, kayit, neden } from '../game/ikili/cekirdek.js';
import { DUZEY, FENER, KILIK, UNVAN, duzey } from '../game/ikili/dostluk.js';
import { HD } from '../game/ikili/takas.js';
import { sozler } from '../game/ikili/soz.js';
import { birlikteKisa } from '../game/ikili/dunya.js';
import { durusDugme } from '../game/ikili/durus.js';
export const seg = (L, v, f, c = '') => {
  const e = h(
    'div',
    'seg ' + c,
    L.map(([k, t, kp]) =>
      tap(h('button', (k === v ? 'on' : '') + (kp ? ' off' : ''), t), () => {
        [...e.children].forEach((b, i) => b.classList.toggle('on', L[i][0] === k));
        f(k);
      }),
    ),
  );
  return e;
};
const SEC = {};
const secim = (e, A) => {
  const q = (SEC[e.id] = SEC[e.id] || {});
  for (const s of e.secenek?.(A) || []) {
    const v = s.L.find(x => x[0] === q[s.k] && !x[2]) || s.L.find(x => !x[2]) || s.L[0];
    q[s.k] = v[0];
  }
  return q;
};
const iyi = e => {
  const k = S.on.et?.[e.id];
  if (!k?.oyn) return '';
  return k.rekor != null && e.rk ? e.rk(k.rekor) : e.is ? `${k.oyn} kez` : `${k.kaz}/${k.oyn}`;
};
export const dostRozet = f => {
  const d = duzey(),
    b = h('i');
  b.style.width = d.k * 100 + '%';
  return tap(h('button', 'dsr', icon('can'), h('b', '', d.n), h('span', 'dsb', b)), f);
};
/** etkinlik olmayan kartlar: sayfa adı → kart */
export const EK = {
  hediye: { n: 'Hediye', ic: 'can', renk: '#d9587a', ozet: () => 'Eşya, yemek ya da akçe gönder', alt: () => `Bugün ${HD.kalan()} hakkın var` },
};
/** Birlikte ızgarası */
export function birlikteSayfa(A, ac) {
  const kart = e => {
    const n = neden(e, secim(e, A)),
      r = iyi(e);
    const k = h(
      'button',
      'brk' + (n ? ' kp' : ''),
      icon(e.ic),
      h('div', '', h('b', '', e.n), h('small', '', e.ozet), h('em', '', [n ? icon('kilit') : null, n && e.yer ? e.yer : `${e.sure}${e.yer ? ' · ' + e.yer : ''}`])),
      r && h('span', 'rk', r),
    );
    k.style.setProperty('--c', e.renk || '#1d8b8c');
    return tap(k, () => ac(e.sayfa || 'et:' + e.id));
  };
  return [
    h(
      'div',
      'brb',
      h('h2', '', 'Birlikte'),
      dostRozet(() => ac('dost')),
    ),
    h(
      'div',
      'brc',
      [...durusDugme(A), ...birlikteKisa(A)].map(([n, i, f]) => tap(h('button', 'brcb', icon(i), n), f)),
    ),
    h(
      'div',
      'brg',
      SIRA.filter(e => !e.gizli).map(kart),
      Object.entries(EK).map(([k, e]) => {
        const b = h('button', 'brk', icon(e.ic), h('div', '', h('b', '', e.n), h('small', '', e.ozet()), h('em', '', e.alt())));
        b.style.setProperty('--c', e.renk);
        return tap(b, () => ac(k));
      }),
    ),
    h(
      'div',
      'row',
      btn('soft sm', 'Geri', () => ac(null), 'geri'),
    ),
  ];
}
/** tek etkinliğin ayrıntısı ve davet düğmesi */
export function etSayfa(A, id, ac) {
  const e = ET[id],
    q = secim(e, A),
    k = kayit(id),
    ny = h('p', 'ned', ''),
    b = btn('gold', [icon('dost'), e.dugme || `${A.ad} ile başla`], () => A.etkinlik(id, { ...q }));
  const bak = () => {
    const n = neden(e, q);
    ny.textContent = n;
    ny.style.display = n ? '' : 'none';
    b.classList.toggle('off', !!n);
    if (e.bilgi) {
      const x = e.bilgi(q);
      bl.replaceChildren(...(x ? [x].flat() : []));
    }
  };
  const bl = h('div', 'etbl'),
    L = (e.secenek?.(A) || []).map(s =>
      h(
        'div',
        'set',
        h('span', '', s.n),
        seg(
          s.L,
          q[s.k],
          v => {
            q[s.k] = v;
            bak();
          },
          s.L.length > 4 ? 'cok' : '',
        ),
      ),
    );
  bak();
  const ik = icon(e.ic, 'bk');
  ik.style.setProperty('--c', e.renk || '#1d8b8c');
  return [
    h(
      'div',
      'eth',
      ik,
      h(
        'div',
        '',
        h('h2', '', e.n),
        h('small', '', [e.sure, e.yer, k.oyn ? `${k.oyn} kez oynadınız${e.is ? '' : `, ${k.kaz} kez kazandın`}` : 'Henüz oynamadınız'].filter(Boolean).join(' · ')),
      ),
    ),
    h('p', 'uz', e.uzun),
    L.length ? h('div', 'arks', L) : null,
    bl,
    ny,
    h(
      'div',
      'row',
      b,
      btn('soft', 'Geri', () => ac('birlikte'), 'geri'),
    ),
  ].filter(Boolean);
}
/** Dostluk sayfası: düzey, açılanlar, süsler */
export function dostSayfa(A, ac) {
  const o = A.on(),
    d = duzey(),
    b = h('i');
  b.style.width = d.k * 100 + '%';
  const sus = (ad, k, L, sv, dug) =>
    d.i >= sv
      ? h(
          'div',
          'set',
          h('span', '', ad),
          h(
            'div',
            'susl',
            L.map((x, i) =>
              (x.d || 0) > d.i
                ? null
                : tap(h('button', 'sus' + ((o[k] || 0) === i ? ' on' : ''), dug(x, i)), () => {
                    o[k] = i;
                    save();
                    A.kim();
                    ac('dost');
                  }),
            ),
          ),
        )
      : null;
  const renk = c => {
    const e = h('i', 'rnk');
    e.style.background = c === 'gok' ? 'conic-gradient(#ff8f8f,#ffe08a,#9fe58f,#7fd0ff,#c79aff,#ff8f8f)' : c || '#ffd98a';
    return e;
  };
  return [
    h('h2', '', d.n),
    h('div', 'dsk', b),
    h('p', 'dip', d.kalan ? `${d.p} dostluk puanı. ${DUZEY[d.i + 1].n} olmaya ${d.kalan} kaldı.` : `${d.p} dostluk puanı. En yüksek düzeydesiniz!`),
    h(
      'div',
      'dsl',
      DUZEY.map((q, i) =>
        h(
          'div',
          'dsd' + (i <= d.i ? ' ac' : ''),
          icon(i <= d.i ? 'can' : 'kilit'),
          h('b', '', q.n),
          h('small', '', q.o),
          q.v && h('em', '', itIcon(ITEMS[q.v[0]]), `×${q.v[1]}`),
        ),
      ),
    ),
    h(
      'div',
      'dss',
      sus('Fener ışığı', 'ft', FENER, 2, x => renk(x.c)),
      sus('Yaren rengi', 'yk', KILIK, 6, x => x.n),
      sus('Unvan', 'un', UNVAN, 5, x => x.n || 'Yok'),
    ),
    h(
      'div',
      'row',
      btn('soft sm', 'Geri', () => ac('birlikte'), 'geri'),
    ),
  ];
}
// ---------- etkinlik içi pencereler ----------
/** arkadaşın beklendiği yarı saydam perde */
export function bekleAc(t, cik) {
  const p = h('p', '', t),
    c = h('small', '', ''),
    b = btn('soft sm', 'Etkinlikten çık', cik),
    e = h('div', 'shade bkl', h('div', 'panel modal', h('div', 'don', h('i'), h('i'), h('i')), p, c, b)),
    t0 = Date.now(),
    z = setInterval(() => {
      const s = Math.round((Date.now() - t0) / 1000);
      if (s > 3) c.textContent = `${s} sn`;
    }, 500);
  root().append(e);
  return {
    yaz: x => {
      if (x && p.textContent !== x) p.textContent = x;
    },
    kapat: () => {
      clearInterval(z);
      e.remove();
    },
  };
}
/** etkinlik sonucu. cevap(true): rövanş, cevap(false): tamam */
export function sonucAc(O, r, cevap) {
  const A = O.A,
    e = O.e,
    is = r.kaz === undefined,
    ben = r.kaz === O.ben,
    b = r.fark ? 'Sonuç tutmadı' : r.b || (is ? 'Başardınız!' : r.kaz === -1 ? 'Berabere!' : ben ? 'Kazandın!' : `${A.ad} kazandı!`),
    yz = h(
      'p',
      'alt',
      r.fark
        ? 'İki ekranın sayımı farklı çıktı; bu tur sayılmadı.'
        : r.y || (is ? 'Birlikte daha güzel oldu.' : ben ? 'Güzel oynadın!' : r.kaz === -1 ? 'İkiniz de aynı anda!' : 'Kaybetmek de oyunun bir parçası.'),
    ),
    iyiki = btn('gold', e.is ? 'Bir daha' : 'Rövanş', () => {
      iyiki.classList.add('off');
      yz.className = 'alt rov';
      yz.textContent = `${A.ad} bekleniyor...`;
      cevap(true);
    }),
    sh = h(
      'div',
      'shade',
      h(
        'div',
        'panel modal ets2',
        h('h2', '', b),
        r.yildiz != null &&
          h(
            'div',
            'yld',
            [0, 1, 2].map(i => icon('yildiz', i < r.yildiz ? 'dolu' : '')),
          ),
        h('div', 'skr', pic(S.hero, 'disc'), h('b', '', r.skor || (is ? '' : `${r.K.kaz}/${r.K.oyn}`)), pic((A.E?.hr || 'hero1').slice(0, 5), 'disc')),
        r.L?.length > 0 &&
          h(
            'table',
            'etl',
            r.L.map(([t, x, y]) => h('tr', '', h('td', 'b', x ?? ''), h('th', '', t), h('td', 'e', y ?? ''))),
          ),
        yz,
        !r.fark &&
          h(
            'p',
            'odl',
            r.rekor ? h('b', 'rkr', 'Yeni rekor!') : null,
            r.pay ? [icon('akce'), ` +${r.pay} `] : null,
            [icon('can'), ` +${r.dost}`],
            (r.ek || []).map(([k, n]) => [itIcon(ITEMS[k]), ` ×${n} `]),
          ),
        h(
          'div',
          'row',
          iyiki,
          btn('soft', 'Tamam', () => cevap(false)),
        ),
      ),
    );
  root().append(sh);
  return {
    es(v) {
      if (v === 1) {
        if (!iyiki.classList.contains('off')) {
          yz.textContent = e.is ? `${A.ad} bir daha oynamak istiyor!` : `${A.ad} rövanş istiyor!`;
          yz.className = 'alt rov';
          sfx('karsilas');
        }
      } else if (v === -1) {
        iyiki.classList.add('off');
        yz.className = 'alt';
        yz.textContent = `${A.ad} dünyasına döndü.`;
      }
    },
    kapat: () => sh.remove(),
  };
}
/** etkinlikte hızlı sözler (oyunu durdurmaz) */
export function sozCubugu(A, kapat, ek) {
  const e = h(
    'div',
    'sczb',
    sozler(ek).map(([i, t]) =>
      tap(h('button', 'sozb', t), () => {
        A.soyle(i);
        kapat();
      }),
    ),
  );
  root().append(e);
  setTimeout(() => e.isConnected && kapat(), 7000);
  return e;
}
