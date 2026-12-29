// Ana menü: takım, bahçe, çanta, defter, harita, görevler, ayarlar. Ayrıca dükkân ve Fener Taşı.
import { OYUNAD, ZANAAT, Kl, kulN } from '../game/kultur.js';
import { h, html, tap, btn, icon, elTag, elIcon, itIcon, pic, root, fmt } from './dom.js';
import { HAVA, HAVA_NOT } from '../data/havalar.js';
import { S, SET, saveSettings, save, fl, inv, beadN, gotN, TEAM } from '../game/state.js';
import { ZOR, stats, nameOf, need, canUse, applyItem, MAX_LV, addXp, canEvolve, evolve, heal } from '../game/rules.js';
import { SPECIES } from '../data/species.js';
import { MOVES } from '../data/moves.js';
import { ELEM, strongOf, weakOf } from '../data/elements.js';
import { HUY, MARIFET, TUR, OZ, OZN } from '../data/ozellik.js';
import { ITEMS, SHOPS, TAKAS, TALIM } from '../data/items.js';
import { ozellikler, gelisimSayfa, gelisimIlk, cevherTag, talimEsya, turIc } from './gelisim.js';
import { ZONES, outer } from '../world/zones.js';
import { objective } from '../data/story.js';
import { GOREV, gBitti, gAlindi } from '../data/gorev.js';
import { gorevSayfa } from './gorev.js';
import { nerede } from '../data/yasam.js';
import { BONCUK } from '../data/places.js';
import { OLTA, balikN } from '../game/olta.js';
import { suda } from '../data/species.js';
import { KITAP } from '../data/story2.js';
import { mapSvg, ORDER, pin, MP } from './map.js';
import { yarenRow, pickYaren, moveRow, learnDialog } from './pick.js';
import { toast, confirm, itemToast } from './hud.js';
import { sfx, cry, setVol, music } from '../audio.js';
import { applyQuality } from '../quality.js';
import { G } from '../core.js';
const TABS = [
  ['takim', 'pati', 'Takım'],
  ['bahce', 'can', 'Bahçe'],
  ['canta', 'canta', 'Çanta'],
  ['defter', 'defter', 'Defter'],
  ['hatira', 'kitap', 'Hatıra'],
  ['harita', 'harita', 'Harita'],
  ['gorev', 'gorev', 'Görevler'],
  ['ayar', 'ayar', 'Ayarlar'],
];
/** başka dosyalardan menü sekmesi: sayfa(pg, F, go, close), acik() doğruysa görünür */
export const sekmeEkle = (k, ic, n, sayfa, acik, sira = 3) => {
  TABS.splice(sira, 0, [k, ic, n, acik]);
  PAGES[k] = sayfa;
};
const col = (w, ...k) => {
  const e = h('div', 'col', k);
  e.style.flex = w;
  return e;
};
const sheet = (w, ...k) => {
  const e = h('div', 'sheet col', k);
  e.style.flex = w;
  return e;
};
let last = 'takim';
export function openMenu(tab, F) {
  return new Promise(res => {
    const pg = h('div', 'pg'),
      tb = {};
    const go = t => {
      last = t;
      for (const k in tb) tb[k].classList.toggle('on', k === t);
      pg.replaceChildren();
      pg.className = 'pg p-' + t;
      PAGES[t](pg, F, go, close);
    };
    const close = () => {
      window.__menuClose = null;
      el.remove();
      saveSettings();
      res();
    };
    window.__menuClose = close;
    const el = h(
      'div',
      'menu',
      h(
        'div',
        'tabs' + (TABS.filter(q => !q[3] || q[3]()).length > 7 ? ' cok' : ''),
        TABS.filter(q => !q[3] || q[3]()).map(([k, i, n]) => (tb[k] = tap(h('button', 'tab', icon(i), n), () => go(k)))),
      ),
      pg,
    );
    const x = tap(h('div', 'key touch x', icon('kapat')), close, 'geri');
    el.append(x);
    root().append(el);
    go(typeof tab === 'string' ? tab : last === 'harita' ? 'takim' : last);
  });
}
/** yaren kartı: istatistik ve hareketler */
/** kartın açık sekmesi: 0 hareketler, 1 gelişim */
let KS = 0;
export function card(c, o = {}) {
  const s = SPECIES[c.sp],
    M = stats(c),
    xp = h('i'),
    hb = h('i');
  xp.style.width = (c.lv >= MAX_LV ? 100 : (c.xp / need(c.lv)) * 100) + '%';
  hb.style.width = (c.hp / M.can) * 100 + '%';
  const p = pic(c.sp, '', { sh: c.sh });
  p.style.cssText += ';width:7.2rem;height:7.2rem;border-radius:1.4rem;background-color:' + ELEM[s.el[0]].l;
  tap(p, () => cry(c.sp), null).classList.add('touch');
  const mv = h('div', o.edit === 2 ? 'mvs' : '');
  const draw = () => mv.replaceChildren(...c.mv.map((m, i) => moveRow(m, o.edit ? () => swapMove(c, i, draw) : null)));
  draw();
  const ic = h('div', ''),
    sekme = h('div', 'seg ks'),
    ciz = () => {
      sekme.replaceChildren(
        ...['Hareketler', 'Gelişim'].map((t, i) =>
          tap(h('button', i === KS ? 'on' : '', t, i && !S.n.gel ? h('i', 'ynk') : null), () => {
            KS = i;
            if (i) gelisimIlk();
            ciz();
          }),
        ),
      );
      ic.replaceChildren(
        ...(KS ? [gelisimSayfa(c)] : [ozellikler(c), h('div', 'mh', 'Hareketler', o.edit && c.kn.length > 4 && h('small', '', 'Değiştirmek için dokun')), mv]),
      );
    };
  ciz();
  return [
    h(
      'div',
      'ch',
      p,
      h(
        'div',
        'ci',
        h('h2', '', nameOf(c) + (c.sh ? ' ✦' : '')),
        h('div', 'sb', s.t + (c.nick ? ` · ${s.n}` : '')),
        h('div', 'tags', s.el.map(elTag)),
        h('div', 'hu', h('b', '', HUY[c.huy].n), ' · ' + MARIFET[c.mr].n, ' ', cevherTag(c)),
      ),
    ),
    h('div', 'lvx', h('b', '', 'Sv ' + c.lv), h('div', 'bar xp', xp), h('small', '', c.lv >= MAX_LV ? 'En yüksek' : `${c.xp}/${need(c.lv)}`)),
    sekme,
    ic,
    o.foot,
  ];
}
function swapMove(c, i, done) {
  const rest = c.kn.filter(m => !c.mv.includes(m));
  if (!rest.length) {
    toast(nameOf(c) + ' başka hareket bilmiyor.', icon('pati'), null);
    return;
  }
  const sh = h('div', 'shade'),
    L = h(
      'div',
      'col',
      rest.map(m =>
        moveRow(m, () => {
          c.mv[i] = m;
          sh.remove();
          done();
        }),
      ),
    );
  L.style.cssText = 'max-height:56vh;width:32rem;padding:.3rem';
  sh.append(
    h(
      'div',
      'panel modal',
      h('h2', '', `${MOVES[c.mv[i]].n} yerine`),
      L,
      h(
        'div',
        'row',
        btn('soft sm', 'Vazgeç', () => sh.remove()),
      ),
    ),
  );
  root().append(sh);
}
function rename(c, done) {
  const sh = h('div', 'shade'),
    i = h('input');
  i.maxLength = 12;
  i.value = c.nick || '';
  i.placeholder = SPECIES[c.sp].n;
  const ok = () => {
    c.nick = i.value.trim() || undefined;
    i.blur();
    sh.remove();
    done();
  };
  const m = h(
    'div',
    'panel modal',
    h('h2', '', 'Ona nasıl seslenelim?'),
    i,
    h(
      'div',
      'row',
      btn('gold', 'Tamam', ok),
      btn('soft', 'Vazgeç', () => sh.remove()),
    ),
  );
  i.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Enter') ok();
  });
  m.classList.add('nam');
  m.style.top = '34%';
  sh.append(m);
  root().append(sh);
  setTimeout(() => i.focus(), 50);
}
const PAGES = {
  takim(pg, F, go) {
    let cur = S.team[0];
    const L = col('0 1 20rem'),
      R = sheet('1.25 0 19rem');
    R.classList.add('sc');
    const draw = () => {
      L.replaceChildren(
        ...S.team.map(c =>
          yarenRow(
            c,
            () => {
              cur = c;
              draw();
            },
            { sel: c === cur },
          ),
        ),
        h('div', 'hint', S.team.length ? 'En üstteki ottomon peşinden gelir ve savaşa ilk girer.' : "Henüz ottomonun yok. Çınarın altındaki Nuri Dede'yi bul."),
      );
      if (!cur) {
        R.replaceChildren(h('h2', '', 'Yol seni bekliyor'), h('p', '', 'İlk ottomonunu Nuri Dede verecek.'));
        return;
      }
      const k = S.team.indexOf(cur);
      R.replaceChildren(
        ...[
          card(cur, {
            edit: 1,
            foot: h(
              'div',
              'row ft',
              k > 0 &&
                btn('sm', 'Öne al', () => {
                  S.team.splice(k, 1);
                  S.team.unshift(cur);
                  draw();
                }),
              btn('soft sm', 'Ad ver', () => rename(cur, draw)),
              S.team.length > 1 &&
                btn('soft sm', 'Bahçeye gönder', () => {
                  if (S.team.filter(x => x !== cur && x.hp > 0).length === 0) {
                    sfx('hayir');
                    toast('Takımda ayakta bir ottomon kalmalı.', icon('pati'), null);
                    return;
                  }
                  S.team.splice(k, 1);
                  heal(cur);
                  S.box.push(cur);
                  cur = S.team[0];
                  draw();
                }),
            ),
          }),
        ]
          .flat()
          .filter(Boolean),
      );
      R.scrollTop = 0;
    };
    pg.append(L, R);
    draw();
  },
  bahce(pg, F, go) {
    let cur = S.box[0];
    const L = col('1'),
      R = sheet('0 0 27rem');
    R.classList.add('sc');
    const draw = () => {
      const g = h(
        'div',
        'grid',
        S.box.map(c =>
          tap(h('div', 'cell touch' + (c === cur ? ' sel' : ''), pic(c.sp, 'disc', { sh: c.sh }), h('span', '', nameOf(c)), h('small', '', 'Sv ' + c.lv)), () => {
            cur = c;
            draw();
          }),
        ),
      );
      L.replaceChildren(h('div', 'ph', h('h2', '', 'Ottomon Bahçesi'), h('span', '', `${S.box.length} ottomon dinleniyor`)), g);
      R.replaceChildren(
        ...(cur
          ? card(cur, {
              edit: 1,
              foot: h(
                'div',
                'row ft',
                btn('gold sm', 'Takıma al', async () => {
                  const i = S.box.indexOf(cur);
                  if (S.team.length < TEAM) {
                    S.box.splice(i, 1);
                    S.team.push(cur);
                  } else {
                    const o = await pickYaren({ title: 'Kim bahçeye geçsin?' });
                    if (!o) return;
                    S.team[S.team.indexOf(o)] = cur;
                    heal(o);
                    S.box[i] = o;
                  }
                  sfx('gel');
                  cur = S.box[Math.min(i, S.box.length - 1)];
                  draw();
                }),
                btn('soft sm', 'Ad ver', () => rename(cur, draw)),
                btn('soft sm', 'Doğaya sal', async () => {
                  if (await confirm(`${nameOf(cur)} ile vedalaşmak istediğine emin misin? Geri dönmez.`)) {
                    S.box.splice(S.box.indexOf(cur), 1);
                    cur = S.box[0];
                    draw();
                  }
                }),
              ),
            })
              .flat()
              .filter(Boolean)
          : [h('h2', '', 'Bahçe boş'), h('p', '', 'Takımın doluyken bağ kurduğun ottomonlar burada dinlenir. Takımını buradan dilediğin gibi değiştirebilirsin.')]),
      );
    };
    pg.append(L, R);
    draw();
  },
  canta(pg) {
    let cur = null;
    const L = col('1.150'),
      R = sheet('1');
    R.classList.add('sc');
    const draw = () => {
      const ids = Object.keys(ITEMS).filter(k => inv(k) > 0);
      if (!ids.includes(cur)) cur = ids[0];
      L.replaceChildren(
        h('div', 'ph', h('h2', '', 'Çanta'), h('span', '', icon('akce'), ' ' + fmt(S.money) + ' akçe')),
        ...ids.map(k =>
          tap(h('button', 'itr' + (k === cur ? ' sel' : ''), itIcon(ITEMS[k]), h('div', '', ITEMS[k].n), h('span', 'q', '×' + inv(k))), () => {
            cur = k;
            draw();
          }),
        ),
      );
      if (!ids.length) L.append(h('div', 'hint', 'Çantan boş. Dükkânlara uğra, sandıkları aç.'));
      const it = ITEMS[cur];
      if (!it) {
        R.replaceChildren();
        return;
      }
      const big = itIcon(it);
      big.style.cssText += ';width:6rem;height:6rem';
      const can = it.use === 'yaren' ? S.team.some(c => canUse(it, c)) : it.use === 'takim' ? S.team.some(c => c.hp < stats(c).can || c.st) : false;
      R.replaceChildren(
        h(
          'div',
          'big',
          big,
          h('h2', '', it.n),
          h('p', '', it.d),
          it.use === 'bag' || it.use === 'savas' || it.use === 'takas'
            ? h(
                'div',
                'hint2',
                it.use === 'bag'
                  ? 'Yabani ottomonlarla savaşırken "Bağ Kur" ile kullanılır.'
                  : it.use === 'takas'
                    ? "Yakamoz Limanı'ndaki Oltacı'da takas edilir."
                    : 'Yalnızca savaşta kullanılır.',
              )
            : btn('gold' + (can ? '' : ' off'), 'Kullan', () => useItem(cur, draw)),
        ),
      );
    };
    pg.append(L, R);
    draw();
  },
  defter(pg) {
    let cur = null,
      fil = 'hepsi',
      el = null;
    const all = Object.values(SPECIES),
      L = col('1'),
      R = sheet('0 0 21rem'),
      no = s => '#' + String(s.no).padStart(3, '0');
    R.classList.add('sc');
    const onc = new Map(all.filter(s => s.ev).map(s => [s.ev[1], s]));
    const FL = [
      ['hepsi', 'Hepsi', () => 1],
      ['dost', 'Dostlarım', s => S.got[s.id]],
      ['eksik', 'Eksikler', s => !S.got[s.id]],
      ['kara', 'Karada', s => !suda(s.id)],
      ['su', 'Suda', s => suda(s.id)],
      ['gece', 'Gece', s => nerede(s.id).some(q => /^gece/.test(q[1]))],
      ['efsane', 'Efsane', s => s.leg],
    ];
    const cells = new Map(),
      cell = s => {
        let e = cells.get(s);
        if (!e) {
          const g = S.got[s.id],
            n = S.seen[s.id];
          e = tap(
            h(
              'div',
              'cell touch' + (n || g ? '' : ' un'),
              n || g ? pic(s.id, 'disc' + (g ? '' : ' faint')) : pic(s.id, '', { dark: 1 }),
              h('span', '', n || g ? s.n : no(s)),
            ),
            () => {
              cur = s;
              draw();
            },
          );
          cells.set(s, e);
        }
        return e;
      };
    const gr = h('div', 'grid'),
      fr = h('div', 'seg fil'),
      er = h('div', 'elf'),
      doldur = () => {
        gr.replaceChildren(
          ...all
            .filter(FL.find(f => f[0] === fil)[2])
            .filter(s => !el || s.el.includes(el))
            .map(cell),
        );
        er.replaceChildren(
          ...Object.keys(ELEM).map(e => {
            const b = tap(h('button', 'touch' + (e === el ? ' on' : ''), elIcon(e)), () => {
              el = e === el ? null : e;
              cur = null;
              doldur();
              draw();
            });
            b.setAttribute('aria-label', ELEM[e].n);
            return b;
          }),
        );
        if (!gr.children.length) gr.append(h('div', 'hint', 'Burada henüz kimse yok.'));
        fr.replaceChildren(
          ...FL.map(([k, n]) =>
            tap(h('button', k === fil ? 'on' : '', n), () => {
              fil = k;
              doldur();
            }),
          ),
        );
      };
    const draw = () => {
      for (const [s, e] of cells) e.classList.toggle('sel', s === cur);
      if (!cur && el) {
        const B = all.filter(s => s.el.includes(el)),
          ic = q => q.map(e => elTag(e));
        R.replaceChildren(
          h('div', 'elb', elIcon(el)),
          h('h2', 'c', ELEM[el].n),
          h('p', 'c', ELEM[el].t),
          h('div', 'ln', 'Güçlü olduğu:'),
          h('div', 'tags', ic(strongOf(el))),
          h('div', 'ln', 'Zorlandığı:'),
          h('div', 'tags', ic(Object.keys(ELEM).filter(e => strongOf(e).includes(el)))),
          h('div', 'ln', 'Az işlediği:'),
          h('div', 'tags', ic(weakOf(el))),
          h('div', 'dx', h('b', '', B.filter(s => S.got[s.id]).length), ` / ${B.length} bağ kuruldu`),
        );
        R.scrollTop = 0;
        return;
      }
      if (!cur) {
        R.replaceChildren(
          h('h2', '', 'Ottomon Defteri'),
          h('p', '', 'Tanıştığın her ottomon bu sayfalara geçer. Toprakta yaşayanlar otların arasında, suda yaşayanlar göllerde ve denizde bulunur.'),
          h('p', '', 'Yukarıdaki element simgelerine dokunursan o elementin ottomonlarını ve güçlü yanlarını görürsün.'),
          h('div', 'dx', h('b', '', gotN()), ' bağ kuruldu'),
          h('div', 'dx', h('b', '', Object.keys(S.seen).length), ' görüldü'),
          h('div', 'dx', h('b', '', all.length), ' toplam'),
          S.olta ? h('div', 'dx', h('b', '', balikN()), ' tür balık tutuldu') : '',
          S.olta ? h('div', 'ln', icon('olta'), ' ' + OLTA[S.olta].n) : '',
        );
        return;
      }
      const s = cur,
        g = S.got[s.id],
        n = S.seen[s.id];
      const p = pic(s.id, '', n || g ? {} : { dark: 1 });
      p.style.cssText += `;width:10.500rem;height:10.500rem;margin:0 auto;border-radius:1.6rem;background-color:${n || g ? ELEM[s.el[0]].l : '#e6dcc4'}`;
      const yer = nerede(s.id).map(
          ([z, t]) =>
            (S.fl['v_' + z] ? ZONES[z].name : 'Bilinmeyen diyar') + ({ su: ' (suda)', dip: ' (derin suda)', gece: ' (geceleri)', geceSu: ' (geceleri suda)' }[t] || ''),
        ),
        wh = [...new Set(yer)],
        pre = onc.get(s.id);
      if (!n && !g) {
        R.replaceChildren(
          p,
          h('h2', 'c', '???'),
          h('div', 'sb c', no(s)),
          h('p', 'c', 'Henüz karşılaşmadınız.'),
          wh.length
            ? h('div', 'ln', 'İpucu: ' + wh.slice(0, 2).join(', '))
            : pre
              ? h('div', 'ln', `${S.seen[pre.id] ? pre.n : 'Bir ottomon'} büyüyünce bu hâli alır.`)
              : null,
        );
        return;
      }
      tap(p, () => cry(s.id), null).classList.add('touch');
      const W = [...new Set(Object.keys(ELEM).filter(e => s.el.reduce((k, x) => k * (strongOf(e).includes(x) ? 1.6 : weakOf(e).includes(x) ? 0.62 : 1), 1) > 1.1))],
        b = S.balik?.[s.id];
      R.replaceChildren(
        p,
        h('h2', 'c', s.n),
        h('div', 'sb c', `${no(s)} · ${s.t}`),
        h('div', 'tags c', s.el.map(elTag)),
        h('p', '', g ? s.d : 'Bağ kurunca hikâyesi buraya yazılacak.'),
        h('div', 'ln', 'Yaradılışı: ', s.eg === 'k' ? [turIc('f'), turIc('y'), ' Fiziksel ve yetenek'] : [turIc(s.eg), ' ' + TUR[s.eg].n]),
        h(
          'div',
          'ln',
          'Zorlandığı: ',
          W.map(e => elIcon(e, 'sm')),
        ),
        h(
          'div',
          'ln',
          wh.length
            ? 'Yaşadığı yer: ' + wh.join(', ')
            : pre
              ? `${S.seen[pre.id] ? pre.n : '???'} büyüyünce bu hâli alır.`
              : s.leg
                ? 'Yalnızca efsanelerde geçer.'
                : 'Nadiren görülür.',
        ),
        wh.length && pre ? h('div', 'ln', `${S.seen[pre.id] ? pre.n : '???'} ottomonunun büyümüş hâli.`) : null,
        s.ev && h('div', 'ln', `Sv ${s.ev[0]} olunca değişir: ${S.seen[s.ev[1]] ? SPECIES[s.ev[1]].n : '???'}`),
        b && h('div', 'ln', icon('olta'), ` ${b.n} kez tutuldu, en büyüğü ${b.max} cm`),
      );
      R.scrollTop = 0;
    };
    L.append(h('div', 'ph', h('h2', '', 'Ottomon Defteri'), h('span', '', `${gotN()} / ${all.length}`)), fr, er, gr);
    doldur();
    pg.append(L, R);
    draw();
  },
  harita(pg, F) {
    const o = objective(),
      bu = outer(F.zone),
      hd = o.z && outer(o.z),
      igne = Object.values(
        GOREV.reduce((a, q) => {
          const z = !gBitti(q) && gAlindi(q) && q.hedef?.()?.z;
          if (!z || (q.grup === 'usta' && S.izle !== q.id)) return a;
          const k = outer(z);
          (a[k] ||= { z: k, n: 0, iz: 0 }).n++;
          if (S.izle === q.id) a[k].iz = 1;
          return a;
        }, {}),
      );
    let sel = bu;
    const m = h('div', 'map touch'),
      i = h('div', 'mi panel');
    const draw = () => {
      const es = G.ark?.harita(),
        ep = es && pin(es.z, es.p);
      m.innerHTML = mapSvg(bu, sel, hd, pin(bu, F.p), ep && { x: ep[0] + (es.z === bu ? 34 : 0), y: ep[1] - 40, ad: es.ad }, igne);
      m.append(i);
      i.classList.toggle('mil', (MP[sel]?.[0] > 640 && MP[sel][1] > 300) || ['yol_mekke', 'yol_kaf', 'yol_yayla'].includes(sel));
      const s = fl('v_' + sel),
        L = sel === 'koy' ? fl('son') : fl(ZONES[sel].lit),
        M = ZONES[sel].aydin;
      i.replaceChildren(
        ...[
          h('b', '', s ? ZONES[sel].name : 'Bilinmeyen diyar'),
          h(
            'span',
            '',
            !s
              ? 'Henüz oraya gitmedin.'
              : ZONES[sel].yol
                ? ZONES[sel].sub + '. ' + ZONES[sel].yol.map(z => ZONES[z].name).join(' ile ') + ' arasında.'
                : ZONES[sel].sub + '. ' + (M ? 'Buraya sis hiç uğramadı.' : L ? 'Feneri yanıyor.' : 'Feneri sönük.'),
          ),
          s && ZONES[sel].cami ? h('div', 'mc', icon(fl('v_o_cami_' + sel) ? 'ok' : 'cami'), ZONES[sel].cami.ad) : null,
          s && OYUNAD[sel]
            ? h(
                'div',
                'mk',
                h('span', Kl().o[sel] ? 'ok' : '', icon(Kl().o[sel] ? 'ok' : 'nota'), OYUNAD[sel]),
                h('span', Kl().z[sel] ? 'ok' : '', icon(Kl().z[sel] ? 'ok' : 'zanaat'), ZANAAT[sel].ad),
              )
            : null,
          h('small', '', "Uzak diyarlara Fener Taşı'na dokunarak geçebilirsin."),
        ].filter(Boolean),
      );
      m.querySelectorAll('[data-z]').forEach(g =>
        g.addEventListener('pointerup', () => {
          sel = g.dataset.z;
          sfx('tik');
          draw();
        }),
      );
    };
    draw();
    pg.append(m);
  },
  hatira: (pg, F, go, close) => F.hatira(pg, F, go, close),
  gorev: gorevSayfa,
  ayar(pg, F, go, close) {
    const zorAc = h('p', 'zrac', (ZOR[SET.zor] || ZOR[1]).d);
    pg.append(
      sheet(
        '1',
        h('h2', '', 'Ses'),
        ...sound(),
        h('h2', 'mt', 'Kontrol'),
        seg(
          'El',
          'sol',
          [
            [0, 'Sağ'],
            [1, 'Sol'],
          ],
          () => F?.hud?.home(),
        ),
        seg('Titreşim', 'titre', [
          [1, 'Açık'],
          [0, 'Kapalı'],
        ]),
        seg('Savaş kamerası', 'kamera', [
          [1, 'Canlı'],
          [0, 'Sakin'],
        ]),
      ),
      sheet(
        '1.250',
        h('h2', '', 'Oyun'),
        seg(
          'Zorluk',
          'zor',
          [
            [0, 'Masal'],
            [1, 'Yolcu'],
            [2, 'Usta'],
          ],
          () => (zorAc.textContent = ZOR[SET.zor].d),
        ),
        zorAc,
        seg('Zamanlama', 'oto', [
          [0, 'Elle'],
          [1, 'Kendiliğinden'],
        ]),
        seg('Savaş hızı', 'hiz', [
          [0, '1×'],
          [1, '1,35×'],
          [2, '1,8×'],
        ]),
        seg(
          'Görüntü',
          'grafik',
          [
            ['oto', 'Oto'],
            ['az', 'Hafif'],
            ['orta', 'Orta'],
            ['cok', 'Yüksek'],
          ],
          applyQuality,
        ),
        seg('Kare hızı', 'kare', [
          [30, '30 (pil dostu)'],
          [60, '60'],
        ]),
        h('div', 'set', 'Oyun havaları', btn('soft sm', 'Kimler çaldı?', kayitPanel)),
        F &&
          h(
            'div',
            'row ft',
            btn('gold sm', 'Kaydet', () => {
              F.save();
              toast('Yolculuk kaydedildi.', icon('fener'), 'gorev');
            }),
            btn('soft sm', 'Ana menü', async () => {
              if (await confirm('Kaydedip ana menüye dönelim mi?')) {
                F.save();
                location.reload();
              }
            }),
          ),
      ),
    );
  },
};
const seg = (n, k, o, f) => {
  const b = o.map(([v, t]) =>
    tap(h('button', SET[k] === v ? 'on' : '', t), () => {
      SET[k] = v;
      b.forEach((x, i) => x.classList.toggle('on', o[i][0] === v));
      saveSettings();
      f?.();
    }),
  );
  return h('div', 'set', n, h('div', 'seg', b));
};
const sound = () =>
  [
    ['muz', 'Müzik'],
    ['ses', 'Efektler'],
  ].map(([k, n]) => {
    const i = document.createElement('input');
    i.type = 'range';
    i.min = 0;
    i.max = 1;
    i.step = 0.05;
    i.value = SET[k];
    i.oninput = () => {
      SET[k] = +i.value;
      setVol();
    };
    i.onchange = () => {
      sfx('tik');
      saveSettings();
    };
    return h('div', 'set', n, i);
  });
/** halk oyunlarının gerçek kayıtları ve sahipleri */
function kayitPanel() {
  const eski = window.__menuClose,
    el = h(
      'div',
      'menu solo',
      h(
        'div',
        'pg p-kayit',
        sheet(
          '',
          h('h2', '', 'Oyun havaları'),
          h('p', 'zrac', HAVA_NOT),
          ...HAVA.map(([, oyun, eser, kim, izin, yer]) =>
            h('div', 'hvk', h('b', '', oyun), h('p', '', `${eser} · ${kim}`), h('small', '', `${izin} · ${decodeURI(yer).replace('https://', '')}`)),
          ),
        ),
      ),
    ),
    c = () => {
      el.remove();
      window.__menuClose = eski;
    };
  window.__menuClose = c;
  el.append(tap(h('div', 'key touch x', icon('kapat')), c, 'geri'));
  root().append(el);
}
export const settingsPanel = () =>
  new Promise(r => {
    const pg = h('div', 'pg p-ayar'),
      el = h('div', 'menu solo', pg);
    const c = () => {
      saveSettings();
      el.remove();
      window.__menuClose = null;
      r();
    };
    window.__menuClose = c;
    PAGES.ayar(pg, null);
    el.append(tap(h('div', 'key touch x', icon('kapat')), c, 'geri'));
    root().append(el);
  });
async function useItem(k, done) {
  const it = ITEMS[k];
  let c = S.team[0];
  if (it.use === 'yaren') {
    c = await pickYaren({ title: `${it.n} kime?`, ok: c => canUse(it, c) });
    if (!c) return;
  }
  if (it.gel) {
    const n = await talimEsya(k, it, c);
    if (!n) return;
    S.inv[k] -= n;
    sfx('ye');
    setTimeout(() => sfx('sifa'), 250);
    toast(
      it.em != null
        ? `${nameOf(c)}: ${OZN[OZ[it.em]].n} emeği ${c.em[it.em]}`
        : it.cila
          ? `${nameOf(c)} parladı!`
          : it.huyc
            ? `${nameOf(c)} artık ${HUY[c.huy].n.toLocaleLowerCase('tr')} huylu.`
            : `${nameOf(c)} yeniden başlamaya hazır.`,
      itIcon(it),
      null,
    );
    done();
    return;
  }
  S.inv[k]--;
  if (it.lvl) {
    const e = addXp(c, need(c.lv) - c.xp + 1);
    sfx('seviye');
    toast(`${nameOf(c)} Sv ${c.lv} oldu!`, icon('yukari'), null);
    done();
    for (const u of e) for (const m of u.nw) if (!c.mv.includes(m)) await learnDialog(c, m);
    const to = canEvolve(c);
    if (to) {
      const n = nameOf(c);
      evolve(c, to);
      S.got[to] = S.seen[to] = 1;
      music2();
      const sh = h('div', 'shade');
      const p = pic(to, '', { sh: c.sh });
      p.style.cssText += ';width:13rem;height:13rem;margin:0 auto';
      await new Promise(r => {
        sh.append(
          h(
            'div',
            'panel modal',
            h('h2', '', 'Büyüdü!'),
            p,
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
  } else {
    applyItem(it, c, S.team);
    sfx('ye');
    setTimeout(() => sfx('sifa'), 250);
  }
  done();
}
const music2 = () => music('evrim', { once: true });
// ---- dükkân ----
/** buralarda yalnız yiyecek ve kendi işi satılır */
const YEMEKCI = ['firin', 'kahve', 'sifa', 'han', 'hali'];
export function openShop(z) {
  return new Promise(res => {
    const L = h('div', 'col'),
      pr = h('span', ''),
      el = h('div', 'shade');
    let sy = 0;
    const sg = h('div', 'seg ks');
    L.style.cssText = 'max-height:62vh;width:40rem;padding:.2rem .3rem';
    const draw = () => {
      pr.replaceChildren(icon('akce'), ' ' + fmt(S.money));
      L.replaceChildren(
        ...(sy ? TALIM : SHOPS[z]).map(k => {
          const it = ITEMS[k],
            b = n =>
              btn(
                (n > 1 ? 'soft' : 'gold') + ' sm' + (S.money < it.p * n ? ' off' : ''),
                n > 1 ? '×5' : `${it.p} akçe`,
                () => {
                  S.money -= it.p * n;
                  S.inv[k] = inv(k) + n;
                  draw();
                },
                'para',
              );
          return h('div', 'itr', itIcon(it), h('div', '', it.n, h('small', '', it.d)), h('small', 'have', 'Sende: ' + inv(k)), b(5), b(1));
        }),
      );
    };
    const c = () => {
      el.remove();
      save();
      res();
    };
    const m = h(
      'div',
      'panel modal shop',
      h('div', 'sh', h('h2', '', 'Dükkân'), YEMEKCI.includes(z) ? null : sg, pr),
      L,
      h('div', 'row', btn('red sm', 'Çık', c, 'geri')),
    );
    const sek = () =>
      sg.replaceChildren(
        ...['Çarşı', 'Talim'].map((t, i) =>
          tap(h('button', i === sy ? 'on' : '', t), () => {
            sy = i;
            sek();
            draw();
            L.scrollTop = 0;
          }),
        ),
      );
    sek();
    el.append(m);
    root().append(el);
    draw();
  });
}
// ---- fener taşı ----
export function openStone(F, ad = 'Fener Taşı', yz = 'Ottomonların dinlendi, yolculuğun kaydedildi.') {
  return new Promise(res => {
    const el = h('div', 'shade'),
      done = v => {
        el.remove();
        res(v);
      };
    const zs = ORDER.filter(z => fl('v_' + z) && z !== outer(F.zone));
    el.append(
      h(
        'div',
        'panel modal',
        h('h2', '', ad),
        h('p', '', yz),
        zs.length ? h('p', 'sb', 'Başka bir diyara geç:') : null,
        h(
          'div',
          'row trv',
          zs.map(z => btn('sm', ZONES[z].name, () => done(z), 'gel')),
        ),
        h(
          'div',
          'row',
          btn('soft', 'Buradayım', () => done(null)),
        ),
      ),
    );
    root().append(el);
  });
}
// ---- sedef kabuk takası ----
export function openTakas() {
  return new Promise(res => {
    const L = h('div', 'col'),
      pr = h('span', ''),
      el = h('div', 'shade');
    L.style.cssText = 'max-height:62vh;width:36rem;padding:.2rem .3rem';
    const draw = () => {
      pr.replaceChildren(icon('kabuk'), ' ' + inv('kabuk'));
      L.replaceChildren(
        ...TAKAS.map(([k, n]) => {
          const it = ITEMS[k];
          return h(
            'div',
            'itr',
            itIcon(it),
            h('div', '', it.n, h('small', '', it.d)),
            h('small', 'have', 'Sende: ' + inv(k)),
            btn(
              'gold sm' + (inv('kabuk') < n ? ' off' : ''),
              [icon('kabuk'), ' ' + n],
              () => {
                S.inv.kabuk -= n;
                S.inv[k] = inv(k) + 1;
                draw();
              },
              'para',
            ),
          );
        }),
      );
    };
    const c = () => {
      el.remove();
      save();
      res();
    };
    el.append(h('div', 'panel modal shop', h('div', 'sh', h('h2', '', 'Kabuk takası'), pr), L, h('div', 'row', btn('red sm', 'Çık', c, 'geri'))));
    root().append(el);
    draw();
  });
}
