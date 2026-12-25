// Mutfak sayfası: tarif defteri, pişmiş yemekler, dağarcık. Menüde sekme, ocak başında pişirme ekranı.
import { BER, KILER, MLZ, SOFRA_N, TARIF, mlzB } from '../data/tarif.js';
import { S, fl } from '../game/state.js';
import { mlz, tarifBilir, tarifN } from '../game/toplama.js';
import { btn, h, icon, root, tap } from './dom.js';
import { sekmeEkle } from './menu.js';
const simge = (ic, c, k = '') => {
  const s = icon(ic, 'it ' + k);
  s.style.setProperty('--c', c);
  return s;
};
const yildiz = n => {
  const s = h('span', 'yld');
  for (let i = 0; i < 3; i++) s.append(icon('yildiz', i < n ? 'on' : ''));
  return s;
};
export const yemSay = id => (S.yem?.[id] || [0, 0, 0]).reduce((a, b) => a + b, 0);
/** eksik malzemeler ve kilerin tutarı */
export const gerek = id => {
  const m = TARIF[id].m,
    ek = [];
  let p = 0;
  for (const k in m)
    if (KILER[k]) p += KILER[k].p * m[k];
    else if (mlz(k) < m[k]) ek.push([k, m[k] - mlz(k)]);
  return { ek, p, ok: !ek.length && S.money >= p };
};
/** o: { ocak: 1, sec(r) } ; r: { tarif } | { dene: {malzeme: n} } */
export function mutfakSayfa(pg, F, o = {}) {
  let sek = 'tarif',
    cur = null,
    den = null; // deneme tenceresi
  const L = h('div', 'col'),
    R = h('div', 'sheet col sc');
  L.style.flex = '1.150';
  R.style.flex = '1';
  const seg = h('div', 'mkseg'),
    list = h('div', 'mkl sc');
  L.append(seg, list);
  pg.append(L, R);
  const satir = (k, ic, ad, alt, q) =>
    tap(h('button', 'itr' + (k === cur ? ' sel' : ''), ic, h('div', '', ad, alt ? h('small', '', alt) : null), q || null), () => {
      cur = k;
      den = null;
      ciz();
    });
  const bereket = (id, y) => {
    const b = BER[TARIF[id].b];
    return h('div', 'mkb', icon(b.ic), h('div', '', h('b', '', b.n), h('small', '', b.y(b.v[y - 1]))));
  };
  const malz = (k, n, v) =>
    h('div', 'mkm' + (v < n && !KILER[k] ? ' yok' : ''), simge(mlzB(k).ic, mlzB(k).c), h('span', '', mlzB(k).n), h('b', '', KILER[k] ? `${n} · kiler` : `${v}/${n}`));
  const ciz = () => {
    seg.replaceChildren(
      ...[
        ['tarif', 'kepce', `Tarifler ${tarifN()}/${Object.keys(TARIF).length}`],
        ['yemek', 'sofra', 'Yemekler'],
        ['dag', 'ot', 'Dağarcık'],
      ].map(([k, i, t]) =>
        tap(h('button', 'mks' + (sek === k ? ' on' : ''), icon(i), t), () => {
          sek = k;
          cur = null;
          den = null;
          ciz();
        }),
      ),
    );
    list.replaceChildren();
    R.replaceChildren();
    if (sek === 'tarif') {
      if (o.ocak)
        list.append(
          tap(
            h(
              'button',
              'itr' + (den ? ' sel' : ''),
              simge('tencere', '#8f6ad0'),
              h('div', '', 'Deneme Tenceresi', h('small', '', 'Malzemeleri karıştır, yeni tarif bul')),
            ),
            () => {
              den = den || {};
              cur = null;
              ciz();
            },
          ),
        );
      const ids = Object.keys(TARIF).sort((a, b) => tarifBilir(b) - tarifBilir(a) || (o.ocak ? gerek(b).ok - gerek(a).ok : 0));
      if (!den && !cur) cur = ids[0];
      for (const id of ids) {
        const t = TARIF[id],
          b = tarifBilir(id),
          g = b && gerek(id);
        list.append(
          satir(
            id,
            simge(b ? t.kap : 'kilit', b ? t.c : '#8a7f96'),
            b ? t.n : 'Bilinmeyen Tarif',
            b ? (g.ek.length ? 'Eksik: ' + g.ek.map(q => mlzB(q[0]).n).join(', ') : 'Malzemeler hazır') : t.y,
            b ? yildiz(S.pis?.[id] || 0) : null,
          ),
        );
      }
      if (den) return denCiz();
      const t = TARIF[cur];
      if (!tarifBilir(cur)) {
        R.append(h('h2', '', 'Bilinmeyen Tarif'), h('p', '', t.y), h('p', 'hint', 'Uçuşan sayfaları topla, ustalarla konuş ya da ocakta dene.'));
        return;
      }
      const g = gerek(cur);
      R.append(
        h('div', 'mkh', simge(t.kap, t.c, 'buyuk'), h('div', '', h('h2', '', t.n), yildiz(S.pis?.[cur] || 0))),
        h('p', '', t.d),
        ...Object.entries(t.m).map(([k, n]) => malz(k, n, mlz(k))),
        bereket(cur, Math.max(1, S.pis?.[cur] || 1)),
      );
      if (o.ocak) {
        const id = cur;
        R.append(
          h(
            'div',
            'row',
            btn('gold' + (g.ok ? '' : ' off'), g.p ? `Pişir (${g.p} akçe kiler)` : 'Pişir', () => o.sec({ tarif: id })),
          ),
        );
        if (!g.ok) R.append(h('p', 'hint', g.ek.length ? 'Eksik malzemeler var. Bölgelerde parlayan otlara, dallara bak.' : 'Kilerden almak için akçen yetmiyor.'));
      } else R.append(h('p', 'hint', 'Evlerdeki ocaklarda ya da Fener Taşlarının yanındaki kamp ocağında pişirebilirsin.'));
    } else if (sek === 'yemek') {
      const ids = Object.keys(TARIF).filter(yemSay);
      const C = ids.flatMap(id => [2, 1, 0].filter(i => S.yem[id][i]).map(i => [id, i + 1]));
      if (!C.length) {
        list.append(h('div', 'hint', 'Sakladığın yemek yok. Bir ocak bul, tencereyi koy.'));
        return;
      }
      if (!C.some(([a, b]) => a + b === cur)) cur = C[0][0] + C[0][1];
      for (const [id, y] of C) {
        const e = satir(id + y, simge(TARIF[id].kap, TARIF[id].c), TARIF[id].n, BER[TARIF[id].b].n, h('span', 'q', yildiz(y), ' ×' + S.yem[id][y - 1]));
        list.append(e);
      }
      const [id, y] = C.find(([a, b]) => a + b === cur),
        t = TARIF[id];
      R.append(
        h('div', 'mkh', simge(t.kap, t.c, 'buyuk'), h('div', '', h('h2', '', t.n), yildiz(y))),
        h('p', '', t.d),
        bereket(id, y),
        h('p', 'hint', `Sofraya koyunca takım can toplar, bereketi sonraki ${SOFRA_N} savaş sürer. Bir seferde tek sofra kurulur.`),
      );
      if (S.sofra?.n) R.append(h('p', 'hint', `Şimdiki sofra: ${TARIF[S.sofra.id].n}, ${S.sofra.n} savaş kaldı.`));
      R.append(
        h(
          'div',
          'row',
          btn('gold', 'Sofraya Koy', () => {
            window.__sofra(id, y);
            ciz();
          }),
        ),
      );
    } else {
      const g = h('div', 'mkg');
      for (const k in MLZ) {
        const n = mlz(k);
        g.append(
          tap(h('button', 'mkc' + (n ? '' : ' yok') + (cur === k ? ' sel' : ''), simge(MLZ[k].ic, MLZ[k].c), h('span', '', MLZ[k].n), h('b', '', '×' + n)), () => {
            cur = k;
            ciz();
          }),
        );
      }
      list.append(g);
      const m = MLZ[cur];
      if (m)
        R.append(
          ...[
            h('div', 'mkh', simge(m.ic, m.c, 'buyuk'), h('div', '', h('h2', '', m.n), h('small', '', 'Dağarcığında ' + mlz(cur)))),
            h('p', '', m.d),
            m.gece ? h('p', 'hint', 'Yalnız geceleri ve karanlık yerlerde görünür.') : null,
            m.yagmur ? h('p', 'hint', 'Yağmurdan sonra çoğalır.') : null,
            h(
              'p',
              'hint',
              'Kullanıldığı tarifler: ' +
                (Object.keys(TARIF)
                  .filter(t => TARIF[t].m[cur] && tarifBilir(t))
                  .map(t => TARIF[t].n)
                  .join(', ') || 'henüz bilmiyorsun'),
            ),
          ].filter(Boolean),
        );
      else R.append(h('h2', '', 'Dağarcık'), h('p', '', 'Topladığın otlar, meyveler ve armağanlar burada durur. Bölgeler her gün yeni ürün verir.'));
    }
  };
  const denCiz = () => {
    const top = Object.values(den).reduce((a, b) => a + b, 0),
      ucret = Object.keys(den).reduce((a, k) => a + (KILER[k] ? KILER[k].p * den[k] : 0), 0),
      kap = h('div', 'mkden');
    for (let i = 0, l = Object.entries(den).flatMap(([k, n]) => Array(n).fill(k)); i < 4; i++) {
      const k = l[i];
      kap.append(
        k
          ? tap(h('button', 'mkq', simge(mlzB(k).ic, mlzB(k).c)), () => {
              if (!--den[k]) delete den[k];
              ciz();
            })
          : h('div', 'mkq bos'),
      );
    }
    const g = h('div', 'mkg kucuk');
    for (const k of [...Object.keys(KILER), ...Object.keys(MLZ).filter(k => k !== 'cakil' && mlz(k))]) {
      const kal = KILER[k] ? 9 : mlz(k) - (den[k] || 0);
      g.append(
        tap(
          h(
            'button',
            'mkc' + (kal > 0 && top < 4 ? '' : ' yok'),
            simge(mlzB(k).ic, mlzB(k).c),
            h('span', '', mlzB(k).n),
            h('b', '', KILER[k] ? KILER[k].p + ' akçe' : '×' + kal),
          ),
          () => {
            if (kal < 1 || top >= 4) return;
            den[k] = (den[k] || 0) + 1;
            ciz();
          },
        ),
      );
    }
    R.append(
      h('h2', '', 'Deneme Tenceresi'),
      h('p', '', 'İki ile dört malzeme koy. Doğru karışım yeni bir tarif öğretir.'),
      kap,
      g,
      h(
        'div',
        'row',
        btn('gold' + (top > 1 && S.money >= ucret ? '' : ' off'), ucret ? `Kaynat (${ucret} akçe)` : 'Kaynat', () => o.sec({ dene: { ...den }, p: ucret })),
      ),
    );
  };
  ciz();
}
/** ocak başı ekranı: { tarif } | { dene } | null döner */
export const ocakPanel = F =>
  new Promise(ok => {
    const pg = h('div', 'pg p-mutfak'),
      kap = r => {
        window.__ocakKapat = null;
        el.remove();
        ok(r);
      },
      el = h('div', 'menu ocp', pg);
    window.__ocakKapat = () => kap(null);
    el.append(tap(h('div', 'key touch x', icon('kapat')), () => kap(null), 'geri'));
    root().append(el);
    mutfakSayfa(pg, F, { ocak: 1, sec: kap });
  });
sekmeEkle(
  'mutfak',
  'kepce',
  'Mutfak',
  (pg, F) => mutfakSayfa(pg, F),
  () => fl('topla'),
);
