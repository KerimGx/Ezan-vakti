// Ottomonun gelişimi: cevher, emek, huy ve marifet sayfası; savaştaki ayrıntı paneli; talim eşyaları
import { h, tap, btn, icon, elIcon, pic, root, simgeEkle } from './dom.js';
import { S, inv } from '../game/state.js';
import { stats, stage, nameOf, asil, cevherTop, emekTop, emekVer } from '../game/rules.js';
import { SPECIES } from '../data/species.js';
import { ELEM, STATUS, strongOf, weakOf } from '../data/elements.js';
import { OZ, OZN, TUR, HUY, MARIFET, huyYaz, cevherAd, CV_MAX, EM_MAX, EM_TOP } from '../data/ozellik.js';
const P = (d, a = '') => `<path d="${d}" ${a}/>`,
  W = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
simgeEkle({
  // yumruk: fiziksel · yıldızlı halka: yetenek · dalgalı kalkan: direnç
  fiz: P('M5 11.500c0-1.200 1-2 2.200-2V7.300a1.900 1.900 0 0 1 3.700-.5 1.900 1.900 0 0 1 3.500.2 1.800 1.800 0 0 1 3.300 1 1.700 1.700 0 0 1 1.800 1.700v4.800c0 3.800-2.700 6.500-6.700 6.500-3.600 0-5.400-1.700-6.600-4.400z') + P('M10.900 7v4M14.400 7.200v4M17.700 8.400v3M7.200 9.500v3.800h4.300', 'fill="none" stroke="rgba(40,18,50,.45)" stroke-width="1.300" stroke-linecap="round"'),
  yet: P('M12 6.200l1.700 4.100 4.100 1.700-4.100 1.700-1.700 4.100-1.700-4.100L6.200 12l4.100-1.700z') + P('M4.300 8.500A8.700 8.700 0 0 1 12 3.200M20.700 12A8.700 8.700 0 0 1 12 20.700M4.300 8.500l-.6-3M4.300 8.500l2.900-.7M20.700 12l1.300 2.700M20.700 12l-2.500 1.600', W),
  direnc: P('M12 2.500l8 3v6c0 5-3.300 8.300-8 10-4.700-1.700-8-5-8-10v-6z') + P('M7 10c1.700-1.700 3.300-1.700 5 0s3.300 1.700 5 0M7 14c1.700-1.700 3.300-1.700 5 0s3.300 1.700 5 0', 'fill="none" stroke="#fff" stroke-width="1.700" stroke-linecap="round"'),
  cevher: P('M7 4h10l4 5.500L12 21 3 9.500z') + P('M3 9.500h18M9 9.500L12 21l3-11.500L12 4z', 'fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.200" stroke-linejoin="round"'),
  emek: P('M3.500 18.500c3-1 3.500-4 3.500-6.500M20.500 18.500c-3-1-3.500-4-3.500-6.500', W) + '<circle cx="12" cy="6" r="2.800"/>' + P('M6 12.500l3.500-3h5l3.500 3-2 1.700-1.500-1V21h-5v-7.800l-1.500 1z'),
  macun: '<rect x="5.500" y="8.500" width="13" height="12.500" rx="3.500"/><rect x="4.500" y="4.500" width="15" height="4" rx="1.600" fill="#fff" opacity=".9"/>' + P('M12 11l1 2.200 2.400.3-1.800 1.600.5 2.400-2.100-1.200-2.100 1.200.5-2.400-1.800-1.600 2.400-.3z', 'fill="#fff" opacity=".92"'),
  bilgi: '<circle cx="12" cy="12" r="10"/>' + P('M12 10.800v6.200M12 7v.1', 'fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round"'),
});
const renk = (e, c) => (e.style.setProperty('--c', c), e);
export const turIc = t => renk(icon(TUR[t].ic, 'tur'), TUR[t].c);
/** "Nadide" gibi cevher derecesi etiketi */
export const cevherTag = c => {
  const q = cevherAd(cevherTop(c));
  return renk(h('span', 'cvt', icon('cevher'), q.n), q.c);
};
const ok = v => (v ? h('i', v > 0 ? 'arti' : 'eksi', v > 0 ? '▲' : '▼') : null);
const cub = (v, m, c) => {
  const i = h('i');
  i.style.width = (100 * v) / m + '%';
  return h('span', 'gb ' + c, h('b', '', v), h('span', 'bar', i));
};
/** hareketler sekmesindeki altı özellik */
export function ozellikler(c) {
  const M = stats(c),
    q = HUY[c.huy];
  return h(
    'div',
    'stats alti',
    OZ.map(k => h('div', '', renk(icon(OZN[k].ic), OZN[k].c), h('span', '', OZN[k].n), ok(q.a === k ? 1 : q.e === k ? -1 : 0), h('b', '', M[k]))),
  );
}
/** Gelişim sekmesi */
export function gelisimSayfa(c) {
  const M = stats(c),
    q = HUY[c.huy],
    d = cevherAd(cevherTop(c)),
    e = SPECIES[c.sp].eg;
  return h(
    'div',
    'glsm',
    h('div', 'gs gbas', h('span'), h('span', '', ''), h('b', '', ''), renk(h('span', 'gh', icon('cevher'), 'Cevher'), '#c08a1e'), renk(h('span', 'gh', icon('emek'), 'Emek'), '#1f8d80')),
    OZ.map((k, i) =>
      h('div', 'gs', renk(icon(OZN[k].ic), OZN[k].c), h('span', '', OZN[k].n, ok(q.a === k ? 1 : q.e === k ? -1 : 0)), h('b', '', M[k]), cub(c.cv[i], CV_MAX, 'cv' + (c.cv[i] === CV_MAX ? ' dol' : '')), cub(c.em[i], EM_MAX, 'em')),
    ),
    h('div', 'gt', h('span', '', cevherTag(c), ` ${cevherTop(c)}/${CV_MAX * 6}`), h('span', '', `Emek ${emekTop(c)}/${EM_TOP}`)),
    h('div', 'hmk', h('b', '', q.n), h('small', '', 'Huy'), h('p', '', huyYaz(c.huy) + '.')),
    h('div', 'hmk', h('b', '', MARIFET[c.mr].n), h('small', '', 'Marifet'), h('p', '', MARIFET[c.mr].d)),
    h('div', 'hmk', h('b', '', e === 'f' ? 'Fiziksele yatkın' : e === 'y' ? 'Yeteneğe yatkın' : 'İkisine de yatkın'), h('small', '', 'Yaradılış'), h('p', '', e === 'f' ? 'Gücü, Yeteneğinden yüksektir.' : e === 'y' ? 'Yeteneği, Gücünden yüksektir.' : 'Gücü ve Yeteneği birbirine denktir.')),
    btn('soft sm', [icon('bilgi'), ' Bunlar ne demek?'], () => gelisimYardim()),
  );
}
/** yeni dost: resmi, cevher derecesi, huyu ve marifeti */
export function yeniKart(c, soz) {
  return new Promise(r => {
    const sp = SPECIES[c.sp],
      sh = h('div', 'shade'),
      p = pic(c.sp, 'disc', { sh: c.sh });
    sh.style.background = 'rgba(26,16,48,.3)';
    p.style.cssText += 'width:7rem;height:7rem;margin:0 auto .3rem';
    sh.append(
      h(
        'div',
        'panel modal',
        p,
        h('h2', '', sp.n + (c.sh ? ' ✦' : '')),
        h('p', '', h('b', '', sp.t), h('br'), sp.d),
        h('div', 'ykr', cevherTag(c), h('span', '', h('b', '', HUY[c.huy].n), ' huylu'), h('span', '', h('b', '', MARIFET[c.mr].n))),
        h('p', '', soz),
        h(
          'div',
          'row',
          btn('gold', 'Hoş geldin!', () => {
            sh.remove();
            r();
          }),
        ),
      ),
    );
    root().append(sh);
  });
}
/** her şeyi bir ekranda anlatan pencere */
export function gelisimYardim() {
  return new Promise(r => {
    const sh = h('div', 'shade'),
      s = (ic, c, b, t) => h('div', 'gy', renk(icon(ic), c), h('div', '', h('b', '', b), ' ' + t));
    sh.append(
      h(
        'div',
        'panel modal gyrd',
        h('h2', '', 'Her ottomon kendine özgüdür'),
        h(
          'div',
          'col',
          s('fiz', TUR.f.c, 'Fiziksel hareketler', 'Güç ile vurur, rakibin Savunmasıyla karşılanır.'),
          s('yet', TUR.y.c, 'Yetenek hareketleri', 'Yetenek ile vurur, rakibin Direnciyle karşılanır.'),
          s('cevher', '#c08a1e', 'Cevher', `doğuştan gelir. Her özellikte 0 ile ${CV_MAX} arasındadır ve şansa bağlıdır; Nadide ve üstü çok seyrek çıkar.`),
          s('emek', '#1f8d80', 'Emek', `savaştıkça birikir. Yendiğin ottomon hangi yanıyla güçlüyse o özelliğe eklenir. Bir özellikte en çok ${EM_MAX}, toplamda ${EM_TOP}.`),
          s('can', '#e2574c', 'Huy', 'bir özelliği %10 artırır, bir başkasını %10 azaltır.'),
          s('yildiz', '#8a5fc8', 'Marifet', 'savaşta kendiliğinden işleyen küçük bir hünerdir.'),
          h('p', 'sb', 'Dükkânların Talim bölümündeki macunlar emek verir, Cevher Cilası cevheri parlatır, Huy Çayı huyu değiştirir.'),
        ),
        h(
          'div',
          'row',
          btn('gold', 'Anladım', () => {
            sh.remove();
            r();
          }),
        ),
      ),
    );
    root().append(sh);
  });
}
/** savaşta karta dokununca: seninkinde sayılar, rakipte güçlü ve zayıf yanlar. sg kademeler, ben: karşılaştırılacak kendi ottomonun {c, sg}, yab: yabani */
export function savasAyrinti(c, sg, { foe, ben, yab } = {}) {
  const M = stats(c),
    q = HUY[c.huy],
    el = SPECIES[c.sp].el,
    V = k => M[k] * (sg[k] ? stage(sg[k]) : 1),
    en = Math.max(...OZ.slice(1).map(V)),
    sh = h('div', 'shade ayr'),
    kapat = () => sh.remove(),
    K = Object.keys(ELEM).map(e => [e, el.reduce((k, x) => k * (strongOf(e).includes(x) ? 1.6 : weakOf(e).includes(x) ? 0.62 : 1), 1)]),
    ics = f => K.filter(f).map(([e]) => elIcon(e, 'sm')),
    zy = ics(x => x[1] > 1.1),
    dy = ics(x => x[1] < 0.9),
    o = V('dir') / V('sav');
  const satir = OZ.filter(k => k !== 'can' || !foe).map(k => {
    const i = h('i');
    i.style.width = Math.min(100, k === 'can' ? (100 * c.hp) / M.can : (100 * V(k)) / en) + '%';
    i.style.background = OZN[k].c;
    return h(
      'div',
      'ays',
      renk(icon(OZN[k].ic), OZN[k].c),
      h('span', '', OZN[k].n, foe ? null : ok(q.a === k ? 1 : q.e === k ? -1 : 0)),
      h('span', 'bar', i),
      h('b', '', foe ? '' : k === 'can' ? `${Math.max(0, c.hp)}/${M.can}` : Math.round(V(k))),
      h('em', sg[k] > 0 ? 'arti' : 'eksi', sg[k] ? (sg[k] > 0 ? '+' : '−') + Math.abs(sg[k]) : ''),
    );
  });
  const ip = [];
  if (foe) {
    if (o > 1.09) ip.push([turIc('f'), 'Savunması Direncinden düşük: fiziksel hareketler daha çok işler.']);
    else if (o < 0.92) ip.push([turIc('y'), 'Direnci Savunmasından düşük: yetenek hareketleri daha çok işler.']);
    if (ben) {
      const x = V('hiz') * (c.st === 'donuk' ? 0.5 : 1),
        y = stats(ben.c).hiz * stage(ben.sg.hiz) * (ben.c.st === 'donuk' ? 0.5 : 1);
      ip.push([renk(icon('hiz'), OZN.hiz.c), x > y ? 'Senden hızlı: önce o vurur.' : x < y ? 'Senden yavaş: önce sen vurursun.' : 'Hızınız denk.']);
    }
  }
  if (c.st) ip.push([renk(icon('unlem'), STATUS[c.st].c), `${STATUS[c.st].n}: ${STATUS[c.st].d}`]);
  sh.append(
    h(
      'div',
      'panel modal ayrp',
      h('h2', '', nameOf(c), h('small', '', ' Sv ' + c.lv), !foe || yab ? cevherTag(c) : null),
      h(
        'div',
        'ayi',
        h('div', '', satir),
        h(
          'div',
          '',
          h('div', 'hmk', h('b', '', q.n), h('small', '', 'Huy'), h('p', '', huyYaz(c.huy))),
          h('div', 'hmk', h('b', '', MARIFET[c.mr].n), h('small', '', 'Marifet'), h('p', '', MARIFET[c.mr].d)),
          zy.length ? h('div', 'ln', 'Zorlandığı: ', zy) : null,
          dy.length ? h('div', 'ln', 'Dayandığı: ', dy) : null,
        ),
      ),
      ip.map(([i, t]) => h('div', 'aip', i, h('span', '', t))),
      h('div', 'row', btn('soft sm', 'Kapat', kapat, 'geri')),
    ),
  );
  sh.addEventListener('pointerdown', e => e.target === sh && kapat());
  root().append(sh);
}
/** ödül penceresinde kazanılan emek */
export const emekSatir = em => {
  const L = OZ.map((k, i) => [k, em?.[i]]).filter(x => x[1]);
  return L.length ? h('span', 'emk', 'Emek', L.map(([k, v]) => renk(h('span', '', icon(OZN[k].ic), '+' + v), OZN[k].c))) : null;
};
/** can üst sınırı değişse de can oranı aynı kalsın */
const oranli = (c, f) => {
  const k = c.hp / stats(c).can;
  f();
  c.hp = c.hp > 0 ? Math.max(1, Math.round(k * stats(c).can)) : 0;
};
/** talim eşyasını verir; kaç tane harcandığını döndürür (vazgeçilirse 0) */
export function talimEsya(k, it, c) {
  return new Promise(r => {
    const sh = h('div', 'shade'),
      g = h('div', 'tlm'),
      ver = btn('gold', 'Ver', () => {
        const n = yap();
        if (!n) return;
        sh.remove();
        r(n);
      });
    let yap = () => 0;
    const buton = (L, sec, f) =>
      h(
        'div',
        'ozs',
        L.map(([q, alt, kp]) => {
          const e = renk(tap(h('button', (sec === q ? 'on' : '') + (kp ? ' off' : ''), icon(OZN[q].ic), h('b', '', OZN[q].n), alt != null && h('small', '', alt)), () => !kp && f(q)), OZN[q].c);
          return e;
        }),
      );
    if (it.em != null) {
      let n = 1;
      const mx = Math.min(inv(k), Math.ceil(Math.min(EM_MAX - c.em[it.em], EM_TOP - emekTop(c)) / 10)),
        q = OZ[it.em];
      const ciz = () => {
        const s = { ...c, em: [...c.em], hp: 0 },
          a = stats(c)[q];
        emekVer(s, it.em, 10 * n);
        g.replaceChildren(
          h('div', 'tls', btn('soft sm' + (n > 1 ? '' : ' off'), '−', () => (n--, ciz())), h('b', '', n + ' tane'), btn('soft sm' + (n < mx ? '' : ' off'), '+', () => (n++, ciz())), mx > 2 && btn('soft sm' + (n < mx ? '' : ' off'), 'Hepsi', () => ((n = mx), ciz()))),
          h('div', 'gs', renk(icon(OZN[q].ic), OZN[q].c), h('span', '', OZN[q].n), h('b', '', a, h('i', 'arti', ` → ${stats(s)[q]}`)), cub(s.em[it.em], EM_MAX, 'em')),
          h('p', 'sb', `Toplam emek ${emekTop(s)}/${EM_TOP}`),
        );
      };
      yap = () => {
        emekVer(c, it.em, 10 * n);
        return n;
      };
      ciz();
    } else if (it.cila) {
      let s = null;
      const ciz = () => {
        ver.classList.toggle('off', !s);
        g.replaceChildren(
          h('p', '', 'Hangi cevher parlasın?'),
          buton(
            OZ.map((q, i) => [q, c.cv[i] >= CV_MAX ? 'Tam parlak' : `${c.cv[i]} → ${Math.min(CV_MAX, c.cv[i] + it.cila)}`, c.cv[i] >= CV_MAX]),
            s,
            q => ((s = q), ciz()),
          ),
        );
      };
      yap = () => {
        if (!s) return 0;
        const i = OZ.indexOf(s);
        oranli(c, () => (c.cv[i] = Math.min(CV_MAX, c.cv[i] + it.cila)));
        return 1;
      };
      ciz();
    } else if (it.huyc) {
      let a = HUY[c.huy].a || asil(c),
        e = HUY[c.huy].e || (asil(c) === 'guc' ? 'yet' : 'guc');
      const bul = () => (a === e ? 'dengeli' : Object.keys(HUY).find(q => HUY[q].a === a && HUY[q].e === e)),
        ciz = () => {
          const y = bul(),
            L = OZ.slice(1);
          ver.classList.toggle('off', y === c.huy);
          g.replaceChildren(
            h('p', '', 'Hangisi artsın?'),
            buton(L.map(q => [q]), a, q => ((a = q), ciz())),
            h('p', '', 'Hangisi azalsın?'),
            buton(L.map(q => [q]), e, q => ((e = q), ciz())),
            h('div', 'hmk', h('b', '', HUY[y].n), h('small', '', y === c.huy ? 'Şimdiki huyu' : 'Yeni huyu'), h('p', '', huyYaz(y))),
          );
        };
      yap = () => {
        const y = bul();
        if (y === c.huy) return 0;
        oranli(c, () => (c.huy = y));
        return 1;
      };
      ciz();
    } else {
      g.append(h('p', '', `${nameOf(c)} şimdiye dek ${emekTop(c)} emek biriktirdi. Şerbeti içerse hepsi silinir, baştan dilediğin gibi yetiştirirsin.`));
      yap = () => {
        oranli(c, () => (c.em = [0, 0, 0, 0, 0, 0]));
        return 1;
      };
    }
    sh.append(
      h(
        'div',
        'panel modal tlmm',
        h('h2', '', `${it.n}: ${nameOf(c)}`),
        g,
        h(
          'div',
          'row',
          ver,
          btn('soft', 'Vazgeç', () => {
            sh.remove();
            r(0);
          }, 'geri'),
        ),
      ),
    );
    root().append(sh);
  });
}
/** Gelişim sekmesi ilk açıldığında bir kez anlatılır */
export function gelisimIlk() {
  if (S.n.gel) return;
  S.n.gel = 1;
  gelisimYardim();
}
