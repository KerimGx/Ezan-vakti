// Kahramanlık izleri: başarımları izler, bildirir, ödülünü verir; menüde "İzler" sayfası
import { G } from '../core.js';
import { BASAMAK, IZ } from '../data/iz.js';
import { ELEM } from '../data/elements.js';
import { SPECIES } from '../data/species.js';
import { GOREV, gBitti } from '../data/gorev.js';
import { ZONES } from '../world/zones.js';
import { btn, h, icon, tap } from '../ui/dom.js';
import { toast } from '../ui/hud.js';
import { sekmeEkle } from '../ui/menu.js';
import { ITEMS } from '../data/items.js';
import { S, avgLv } from './state.js';
import { eklenti, olay } from './eklenti.js';
import { kulN } from './kultur.js';
import { ses } from './mek.js';
const say = f => Object.keys(S.fl).filter(k => S.fl[k] && f(k)).length;
/** kayıttan okunan sayaçlar */
const Y = {
  enLv: () => S.team.concat(S.box).reduce((a, c) => Math.max(a, c.lv), 0),
  parlak: () => Math.max(S.n.parlak || 0, S.team.concat(S.box).filter(c => c.sh).length),
  ruh: () => {
    const o = {};
    for (const k in S.got) for (const e of SPECIES[k]?.el || []) o[e] = (o[e] || 0) + 1;
    return Object.keys(ELEM).filter(e => o[e] >= 3).length;
  },
  bayrak: b => say(k => k.startsWith(b)),
  fener: () => ['f_ova', 'f_teras', 'f_vadi', 'f_magara', 'f_doruk', 'f_kale', 'son', 'f_liman', 'f_orman', 'f_bozkir'].filter(k => S.fl[k]).length,
  bolge: ic => say(k => k.startsWith('v_') && ZONES[k.slice(2)] && !!ZONES[k.slice(2)].indoor === !!ic),
  gorev: () => GOREV.filter(q => q.grup !== 'ilan' && gBitti(q)).length,
  kultur: () => (S.kul ? kulN() : 0),
};
/** S.iz: { kimlik: [bildirilen basamak, ödülü alınan basamak] } */
const K = id => ((S.iz = S.iz || {}), S.iz[id] || [0, 0]);
const deger = q => {
  try {
    return q[5](S, Y) || 0;
  } catch {
    return 0;
  }
};
const kademe = (q, d) => q[4].filter(n => d >= n).length;
const odulY = k => BASAMAK[k].para + (k + 1) * Math.round(avgLv() * 2);
/** [{ id, ad, d, ic, deger, hedef, hedefler, kademe 0-3, al: bekleyen ödül sayısı, odul }] */
export const izListe = () =>
  IZ.map(q => {
    const d = deger(q),
      k = kademe(q, d),
      n = Math.min(2, k),
      b = BASAMAK[n];
    return {
      id: q[0],
      ad: q[1],
      d: q[2].replace('{n}', q[4][n].toLocaleString('tr-TR')),
      ic: q[3],
      deger: d,
      hedef: q[4][n],
      hedefler: q[4],
      kademe: k,
      al: k - Math.min(k, K(q[0])[1]),
      odul: `${odulY(n)} akçe${b.es ? `, ${b.es[1]} ${ITEMS[b.es[0]].n}` : ''}`,
    };
  });
export const izYildiz = () => izListe().reduce((a, q) => a + q.kademe, 0);
/** bekleyen ödülleri verir */
export const izAl = (F, id) => {
  let p = 0,
    n = 0;
  const E = {};
  for (const q of izListe()) {
    if (id && q.id !== id) continue;
    const k = K(q.id);
    for (let i = k[1]; i < q.kademe; i++) {
      p += odulY(i);
      n++;
      const e = BASAMAK[i].es;
      if (e) E[e[0]] = (E[e[0]] || 0) + e[1];
    }
    if (q.al) S.iz[q.id] = [Math.max(k[0], q.kademe), q.kademe];
  }
  if (!n) return 0;
  F.A.money(p);
  for (const e in E) F.A.give(e, E[e]);
  ses('gorev_bitti', 'hazine');
  olay('izAl', { n });
  F.hud?.refresh?.();
  F.save();
  return n;
};
let kirli = 4;
const bak = () => {
  const yeni = [];
  for (const q of IZ) {
    const k = K(q[0]),
      n = kademe(q, deger(q));
    if (n > k[0]) {
      S.iz[q[0]] = [n, k[1]];
      yeni.push([q, n]);
    }
  }
  if (!yeni.length) return;
  // eski kayıtta birikmiş olanlar tek seferde bildirilir
  if (yeni.length > 3) toast(`Kahramanlık izlerin deftere işlendi: ${yeni.length} iz! Ödülleri menüde seni bekliyor.`, icon('iz'), 'gorev');
  else for (const [q, n] of yeni) toast(`${BASAMAK[n - 1].n} iz: ${q[1]}. Ödülü menüde, İzler sayfasında.`, icon('iz'), 'gorev');
  olay('iz', { n: yeni.length });
};
eklenti({
  kur() {
    kirli = 4;
  },
  kare(F, dt) {
    if (kirli <= 0 || F.busy || G.paused) return;
    kirli -= dt;
    if (kirli <= 0) bak();
  },
  olay(ad, v) {
    const n = S.n;
    if (ad === 'savas' && /win|bond/.test(v.res)) {
      if (v.ikili) n.ikili = (n.ikili || 0) + 1;
      if (v.foes?.some(c => c.mist)) n.sisli = (n.sisli || 0) + 1;
      if (v.wild && v.foes?.some(c => c.boss)) n.reis = (n.reis || 0) + 1;
    }
    if (ad === 'balik') {
      n.balik = (n.balik || 0) + 1;
      n.enBalik = Math.max(n.enBalik || 0, Math.round(v.cm || 0));
    }
    if (ad === 'bag' && v.c?.sh) n.parlak = (n.parlak || 0) + 1;
    if (ad === 'topla') (n.ot = n.ot || {})[v.k] = 1;
    if (!/^(iz|izAl|vakit|kayik)$/.test(ad) && kirli <= 0) kirli = 2.5;
  },
});
// ---------------- menü sayfası ----------------
const madalya = (q, k = '') => {
  const s = h('span', 'mizm ' + k + (q.kademe ? '' : ' yok'), icon(q.ic));
  s.style.setProperty('--c', q.kademe ? BASAMAK[q.kademe - 1].c : '#8a7f96');
  return s;
};
const izSayfa = (pg, F) => {
  let cur = null;
  const L = h('div', 'col'),
    R = h('div', 'sheet col sc');
  L.style.flex = '1.5';
  R.style.flex = '1';
  pg.append(L, R);
  const ciz = () => {
    const A = izListe().sort((a, b) => !!b.al - !!a.al || (b.kademe < 3) - (a.kademe < 3) || b.deger / b.hedef - a.deger / a.hedef),
      top = A.reduce((a, q) => a + q.kademe, 0),
      al = A.reduce((a, q) => a + q.al, 0),
      g = h('div', 'mizg sc');
    if (!cur) cur = A[0].id;
    for (const q of A) {
      const b = h('i', '');
      b.style.width = Math.min(100, (q.deger / q.hedef) * 100) + '%';
      g.append(
        tap(h('button', 'mizk' + (q.id === cur ? ' sel' : '') + (q.al ? ' al' : ''), madalya(q), h('div', '', h('b', '', q.ad), h('div', 'mizb', b))), () => {
          cur = q.id;
          ciz();
        }),
      );
    }
    const y0 = L.querySelector('.mizg')?.scrollTop || 0;
    L.replaceChildren(
      h(
        'div',
        'ph',
        h('h2', '', 'Kahramanlık İzleri'),
        h('small', '', `${top} / ${A.length * 3}`),
        al ? btn('gold sm', `Hepsini Al (${al})`, () => (izAl(F), ciz())) : '',
      ),
      g,
    );
    g.scrollTop = y0;
    const q = A.find(k => k.id === cur);
    R.replaceChildren(
      h('div', 'mkh', madalya(q, 'iri'), h('div', '', h('h2', '', q.ad), h('small', '', q.kademe ? BASAMAK[q.kademe - 1].n + ' iz' : 'Henüz iz bırakmadın'))),
      h('p', '', q.d),
      h(
        'div',
        'mizs',
        q.hedefler.map((n, i) => {
          const s = h(
            'div',
            'mizr' + (i < q.kademe ? ' on' : ''),
            icon(i < q.kademe ? 'ok' : 'yildiz'),
            h('span', '', BASAMAK[i].n),
            h('b', '', `${Math.min(q.deger, n).toLocaleString('tr-TR')} / ${n.toLocaleString('tr-TR')}`),
          );
          s.style.setProperty('--c', BASAMAK[i].c);
          return s;
        }),
      ),
      q.al
        ? h(
            'div',
            'row',
            btn('gold', 'Ödülü Al', () => (izAl(F, q.id), ciz())),
          )
        : h('p', 'hint', q.kademe === 3 ? 'Bu izi sonuna kadar sürdün.' : `Sıradaki ödül: ${q.odul}`),
    );
  };
  ciz();
};
sekmeEkle('iz', 'iz', 'İzler', izSayfa, () => Object.keys(S.iz || {}).length > 0, 7);
