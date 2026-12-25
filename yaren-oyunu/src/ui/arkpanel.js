// Arkadaş paneli: oda kurma, davet, düello ve nöbet ayarları, takım seçme, sonuç
import { S } from '../game/state.js';
import { h, icon, pic, tap, btn, root, show } from './dom.js';
import { yarenRow } from './pick.js';
import { toast } from './hud.js';
import { ZONES } from '../world/zones.js';
import { SPECIES } from '../data/species.js';
import { make } from '../game/rules.js';
import { sfx } from '../audio.js';
import { kodDuzelt, kodYaz } from '../net/oda.js';
import { DURUM } from '../game/arkadas.js';
import { KURAL, NOBET, acikMi, dalga, hafta, haftaKural } from '../game/ikili/nobet.js';
import { sozler } from '../game/ikili/soz.js';
import { birlikteSayfa, dostRozet, dostSayfa, etSayfa, seg } from './ikipanel.js';
import { SAYFA } from './ikisayfa.js';
const kutucuk = (ic, t, s, f, c = '') => tap(h('button', 'akt ' + c, icon(ic), h('div', '', t, h('small', '', s))), f);
/** kod yazma kutusu */
export function kodKutu(f) {
  const i = h('input', 'kodi');
  i.maxLength = 7;
  i.placeholder = 'ABC DEF';
  i.autocomplete = 'off';
  i.spellcheck = false;
  i.setAttribute('autocapitalize', 'characters');
  i.setAttribute('aria-label', 'Oda kodu');
  const git = () => {
    const k = kodDuzelt(i.value);
    if (k.length < 6) {
      sfx('hayir');
      toast('Oda kodu 6 harf ya da rakamdır.', icon('kilit'), null);
      return;
    }
    i.blur();
    f(k);
  };
  i.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'Enter') git();
  });
  i.addEventListener('keyup', e => e.stopPropagation());
  return [i, git];
}
const AY = { n: 3, e: 1, g: 0, s: 0 };
let haftalik = 1; // nöbet haftanın kuralıyla mı
export function panelAc(A) {
  return new Promise(r => {
    const pn = h('div', 'panel modal arkp'),
      sh = h('div', 'shade', pn);
    let gor = null,
      bitti = false,
      z = null;
    const kapat = () => {
      if (bitti) return;
      bitti = true;
      clearInterval(z);
      window.__menuClose = null;
      sh.remove();
      r();
    };
    window.__menuClose = kapat;
    const X = () => tap(h('div', 'key touch x', icon('kapat')), kapat, 'geri');
    const giris = () => {
      const [i, git] = kodKutu(k => {
        A.gir(k);
      });
      return [
        h('h2', '', 'Arkadaşınla Oyna'),
        h(
          'div',
          'ark2',
          h(
            'div',
            'sheet',
            icon('fener', 'bk'),
            h('h3', '', 'Oda kur'),
            h('p', '', 'Sana bir kod verilir. Kodu ya da bağlantıyı arkadaşına gönder.'),
            btn('gold', 'Oda kur', () => A.gir(null, true)),
          ),
          h('div', 'sheet', icon('kapi', 'bk'), h('h3', '', 'Odaya katıl'), h('p', '', 'Arkadaşının söylediği kodu yaz.'), i, btn('', 'Katıl', git)),
        ),
        h('p', 'dip', 'Aynı dünyada gezer, düello yapar, ikili savaşlara birlikte girersiniz. İkinizin de internete bağlı olması gerekir.'),
      ];
    };
    const bekle = () => {
      const o = A.oda,
        d = o.durum,
        ag = o.aktarici,
        ge = Date.now() - (o.t0 || Date.now()) > 9000;
      const y =
        d === 'destek'
          ? 'Bu tarayıcı güvenli bağlantı kuramıyor. Tarayıcını güncelle.'
          : d === 'dolu'
            ? 'Bu odada zaten iki kişi var. Kodu kontrol et ya da yeni oda kur.'
            : d === 'surum'
              ? A.surumYazi()
              : d === 'ayrildi'
                ? 'Arkadaşın odadan ayrıldı. Dönerse yeniden buluşursunuz.'
                : !ag
                  ? ge
                    ? 'Sunucuya ulaşılamadı. İnternetini kontrol et; bazı ağlar bu bağlantıyı engeller.'
                    : 'Bağlanılıyor...'
                  : A.kurdum
                    ? 'Arkadaşın bekleniyor. Kodu ya da bağlantıyı ona gönder.'
                    : 'Arkadaşın bu odada henüz yok. Kodu doğru yazdığından emin ol.';
      return [
        h('h2', '', 'Oda Kodu'),
        h('div', 'kod', kodYaz(o.kod)),
        h('p', 'dur' + (ag && d !== 'dolu' && d !== 'surum' ? ' iyi' : ''), h('i'), y),
        h(
          'div',
          'row',
          d === 'dolu' ? btn('gold', 'Yeni oda kur', () => A.gir(null, 1)) : btn('gold', [icon('konus'), 'Davet gönder'], () => A.paylas()),
          d !== 'dolu' && btn('soft', 'Kopyala', () => A.kopyala()),
          btn('red', d === 'dolu' ? 'Vazgeç' : 'Odayı kapat', () => A.cik()),
        ),
        d !== 'dolu' && h('p', 'dip', 'Bu pencereyi kapatıp oynamaya devam edebilirsin; arkadaşın gelince haber veririm.'),
      ].filter(Boolean);
    };
    const E = () => A.E,
      yer = () => {
        const e = E();
        return e?.zone ? ZONES[e.zone].name : 'Yolda';
      };
    const bagli = () => {
      const e = E(),
        o = A.on(),
        ms = A.oda.gecikme,
        nerede = [e.lv ? 'Sv ' + e.lv : null, yer(), DURUM[e.dur]].filter(Boolean).join(' · ');
      return [
        h(
          'div',
          'arkb',
          pic(e.hr.slice(0, 5), 'disc'),
          h('div', '', h('h2', '', e.ad), h('small', '', nerede)),
          dostRozet(() => ac('dost')),
          h(
            'span',
            'ms' + (A.oda.durum !== 'bagli' ? ' kop' : ms > 350 ? ' orta' : ''),
            h('i'),
            A.oda.durum !== 'bagli' ? 'Bağlantı aranıyor' : ms > 5000 ? 'Bağlı' : ms + ' ms',
          ),
        ),
        tap(h('button', 'brl', icon('dost'), h('div', '', 'Birlikte', h('small', '', 'Yarış, takas, sınav, saklambaç, kamp ve daha fazlası')), icon('ileri')), () =>
          ac('birlikte'),
        ),
        h(
          'div',
          'arkg',
          kutucuk('duel', 'Düello', o.gal || o.mag ? `Sen ${o.gal || 0} · ${e.ad} ${o.mag || 0}` : 'Birbirinizle savaşın', () => ac('duel'), 'kr'),
          kutucuk('golge', 'Sis Nöbeti', `Bu hafta: ${KURAL[haftaKural()].ad}`, () => ac('nobet'), 'mr'),
          kutucuk('pusula', 'Yanına git', e.zone ? ZONES[e.zone].name : '...', () => A.git()),
          kutucuk('el', 'Yanıma çağır', 'Ona haber gönder', () => {
            A.cagir();
            kapat();
          }),
        ),
        h(
          'div',
          'sozl',
          sozler().map(([i, t]) =>
            tap(h('button', 'sozb', t), () => {
              A.soyle(i);
              kapat();
            }),
          ),
        ),
        h(
          'div',
          'arka',
          tap(h('button', 'cek' + (A.ikili ? ' on' : ''), h('i'), 'Yan yanayken savaşlar ikili olsun'), function () {
            A.on().tek = A.ikili ? 1 : 0;
            ciz();
          }),
          btn('soft sm', 'Odadan çık', () => A.cik()),
        ),
      ];
    };
    const duel = () => {
      const yok = !S.team.length;
      if (yok) AY.s = 1;
      const sv = h(
        'div',
        'set',
        h('span', '', 'Seviye'),
        seg(
          [
            [1, 'Eşit (Sv 40)'],
            [0, 'Kendi seviyesi'],
          ],
          AY.e,
          k => {
            AY.e = k;
          },
        ),
      );
      const gv = h(
        'div',
        'set',
        h('span', '', 'Cevher ve emek'),
        seg(
          [
            [0, 'Kendininki'],
            [1, 'Herkese eşit'],
          ],
          AY.g,
          k => {
            AY.g = k;
          },
        ),
      );
      show(sv, !AY.s);
      show(gv, !AY.s);
      return [
        h('h2', '', 'Düello'),
        h(
          'div',
          'arks',
          h(
            'div',
            'set',
            h('span', '', 'Takım'),
            seg(
              yok
                ? [[1, 'Sürpriz takım']]
                : [
                    [0, 'Kendi ottomonlarım'],
                    [1, 'Sürpriz takım'],
                  ],
              AY.s,
              k => {
                AY.s = k;
                show(sv, !k);
                show(gv, !k);
              },
            ),
          ),
          h(
            'div',
            'set',
            h('span', '', 'Kaça kaç?'),
            seg(
              [
                [1, "1'e 1"],
                [3, "3'e 3"],
                [5, "5'e 5"],
              ],
              AY.n,
              k => {
                AY.n = k;
              },
            ),
          ),
          sv,
          gv,
        ),
        h('p', 'dip', 'İkiniz de aynı anda seçersiniz; vuruş ve savunma halkalarını herkes kendi ekranında tutturur. Düelloda ottomonların yorulmaz, çanta kullanılmaz.'),
        h(
          'div',
          'row',
          btn('gold', 'Düelloya çağır', () => A.duello({ ...AY })),
          btn('soft', 'Geri', () => ac(null), 'geri'),
        ),
      ];
    };
    const nobet = () => {
      const kr = haftalik ? haftaKural() : -1,
        K = KURAL[haftaKural()],
        o = A.on(),
        bu = o.nh?.w === hafta() ? o.nh.z : [];
      return [
        h('h2', '', 'Sis Nöbeti'),
        tap(
          h(
            'button',
            'nkr' + (haftalik ? ' ac' : ''),
            icon(haftalik ? 'ok' : 'ay'),
            h(
              'div',
              '',
              h('b', '', `Haftanın kuralı: ${K.ad}`),
              h('small', '', haftalik ? `${K.d} Haftanın ilk bitirişi fazladan ödüllü.` : 'Kapalı. Nöbet her zamanki gibi.'),
            ),
          ),
          () => {
            haftalik = !haftalik;
            ciz(1);
          },
        ),
        h(
          'div',
          'arkn',
          NOBET.map((n, z) => {
            const ac2 = acikMi(z);
            return tap(
              h(
                'button',
                `nob n${z}${ac2 ? '' : ' kp'}`,
                h('b', '', n.ad),
                h('small', '', ac2 ? n.d : `Önce “${NOBET[n.ac - 1].ad}” nöbetini tamamlayın.`),
                h('span', '', ac2 ? icon('akce') : icon('kilit'), ac2 ? ` ${Math.round(n.para * (kr >= 0 ? K.para || 1.2 : 1))}+ · ${dalga(z, kr)} dalga` : ''),
                ((o.nb || 0) > z || bu.includes(z)) && h('em', '', icon(kr >= 0 && bu.includes(z) ? 'yildiz' : 'ok')),
              ),
              () => (ac2 ? A.nobet(z, kr) : toast('Bu nöbet henüz kapalı.', icon('kilit'), 'hayir')),
            );
          }),
        ),
        h(
          'div',
          'row',
          btn('soft', 'Geri', () => ac(null), 'geri'),
        ),
      ];
    };
    const sayfa = g =>
      g === 'birlikte'
        ? birlikteSayfa(A, ac)
        : g === 'dost'
          ? dostSayfa(A, ac)
          : g.startsWith('et:')
            ? etSayfa(A, g.slice(3), ac)
            : SAYFA[g]
              ? SAYFA[g](A, ac, () => ciz(1))
              : bagli();
    const ac = g => {
      gor = g;
      ciz(1);
    };
    let im = '';
    const ciz = zor => {
      if (bitti) return;
      const o = A.oda,
        es = !!E() && o;
      if (!es && gor) gor = null;
      const k = [!!o, o?.durum, o?.aktarici > 0, !!es, gor].join(),
        giriyor = !o && document.activeElement?.classList.contains('kodi');
      if (giriyor && !zor && k === im) return;
      if ((gor || !o) && !zor && k === im) return;
      im = k;
      pn.classList.toggle('gen', !!es || !o);
      pn.classList.toggle('brl2', !!gor && gor !== 'duel' && gor !== 'nobet');
      pn.scrollTop = 0;
      pn.replaceChildren(X(), ...(!o ? giris() : !es ? bekle() : gor === 'duel' ? duel() : gor === 'nobet' ? nobet() : gor ? sayfa(gor) : bagli()));
    };
    A.P = { ciz, kapat };
    ciz(1);
    root().append(sh);
    let t = 0;
    z = setInterval(() => {
      const o = A.oda;
      if (!o) return;
      const k = [o.durum, o.aktarici > 0, Date.now() - (o.t0 || 0) > 9000, Math.round(o.gecikme / 40)].join();
      if (k !== t && !gor) {
        t = k;
        if (![...pn.querySelectorAll('.dn')].length) ciz();
      }
    }, 1000);
  });
}
/** gelen davet: geri sayımlı pencere. {soz: Promise<bool>, kapat()} */
export function davetAc({ b, y, e, h: hy, sn, hr, ic }) {
  let bit;
  const soz = new Promise(r => {
      bit = r;
    }),
    c = h('i'),
    sh = h('div', 'shade');
  let k = false;
  const son = v => {
    if (k) return;
    k = true;
    clearTimeout(z);
    sh.remove();
    bit(v);
  };
  const z = setTimeout(() => son(false), sn * 1000);
  c.style.transition = `width ${sn}s linear`;
  sh.append(
    h(
      'div',
      'panel modal dvt',
      hr && h('div', 'dvp', pic(hr.slice(0, 5), 'disc'), ic && icon(ic)),
      h('h2', '', b),
      h('p', '', y),
      h('div', 'bar', c),
      h(
        'div',
        'row',
        btn('gold', e, () => son(true)),
        btn('soft', hy, () => son(false)),
      ),
    ),
  );
  root().append(sh);
  sfx('unlem');
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      c.style.width = '0%';
    }),
  );
  return { soz, kapat: () => son(false) };
}
/** düello takımı: dokunuş sırası giriş sırasıdır. Vazgeçilirse null */
export function takimSec(a, team, sn) {
  let L = team;
  if (a.s) {
    const pool = Object.values(SPECIES).filter(s => !s.leg && !s.ev && s.id !== 'karabasan');
    L = [];
    const el = new Set();
    for (let k = 0; L.length < 6 && k < 300; k++) {
      const s = pool[(Math.random() * pool.length) | 0];
      if (L.some(c => c.sp === s.id) || (k < 200 && el.has(s.el[0]))) continue;
      el.add(s.el[0]);
      L.push(make(s.id, 40));
    }
  }
  const n = Math.min(a.n, L.length);
  return new Promise(r => {
    const sec = [],
      sh = h('div', 'shade'),
      sy = h('span', 'sya'),
      T0 = Date.now();
    let k = false;
    const son = v => {
        if (k) return;
        k = true;
        clearInterval(z);
        sh.remove();
        r(v);
      },
      tam = () => {
        for (const c of L) if (sec.length < n && !sec.includes(c)) sec.push(c);
        return sec.slice(0, n);
      };
    const z = setInterval(() => {
      const q = sn - (Date.now() - T0) / 1000;
      sy.textContent = Math.max(0, Math.ceil(q));
      if (q <= 0) son(tam());
    }, 250);
    const g = h('div', 'tsec'),
      ok = btn('gold', 'Hazırım', () => son(sec.slice()));
    const ciz = () => {
      g.replaceChildren(
        ...L.map(c => {
          const i = sec.indexOf(c),
            t = a.s || a.e ? { ...c, lv: 40, hp: 1 } : c,
            e = yarenRow(
              { ...t, st: null },
              () => {
                if (i >= 0) sec.splice(i, 1);
                else if (sec.length < n) sec.push(c);
                else {
                  sec.pop();
                  sec.push(c);
                }
                ciz();
              },
              { sel: i >= 0 },
            );
          e.querySelector('.bar')?.remove();
          const s = e.querySelectorAll('.in small');
          if (s[1]) s[1].textContent = SPECIES[c.sp].t || '';
          e.classList.remove('dead');
          if (i >= 0) e.append(h('b', 'sno', i + 1));
          return e;
        }),
      );
      ok.classList.toggle('off', sec.length !== n);
    };
    ciz();
    sh.append(
      h(
        'div',
        'panel modal tsm',
        h('h2', '', a.s ? 'Sürpriz takım: ' + n + ' ottomon seç' : n > 1 ? `Sırayla ${n} ottomon seç` : 'Bir ottomon seç'),
        g,
        h(
          'div',
          'row',
          ok,
          btn('soft', 'Vazgeç', () => son(null)),
          sy,
        ),
      ),
    );
    root().append(sh);
  });
}
/** düello sonucu; true: rövanş */
export function duelSonuc({ x, ad, od, on, hr }) {
  return new Promise(r => {
    const sh = h('div', 'shade'),
      son = v => {
        sh.remove();
        window.__dson = null;
        r(v);
      },
      yz = h('p', ''),
      w = x.res === 'win',
      b = x.koptu ? 'Düello yarıda kaldı' : w ? 'Kazandın!' : x.res === 'lose' ? `${ad} kazandı!` : 'Berabere!';
    if (!x.koptu) sfx(w ? 'gorev' : 'selam');
    sh.append(
      h(
        'div',
        'panel modal dsn',
        h('h2', '', b),
        h('div', 'skr', pic(S.hero, 'disc'), h('b', '', `${on.gal || 0} – ${on.mag || 0}`), pic((hr || 'hero1').slice(0, 5), 'disc')),
        yz,
        od ? h('p', 'odl', icon('akce'), ` +${od} akçe`) : null,
        h(
          'div',
          'row',
          !x.koptu && btn('gold', 'Rövanş', () => son(true)),
          btn('soft', 'Tamam', () => son(false)),
        ),
      ),
    );
    yz.textContent = x.koptu
      ? 'Arkadaşının bağlantısı koptu. Bu düello sayılmadı.'
      : w
        ? 'Güzel oynadın! Dostlar savaşınca da dost kalır.'
        : x.res === 'lose'
          ? 'Kaybetmek de oyunun bir parçası. Bir daha?'
          : 'İkiniz de aynı anda düştünüz!';
    son.yaz = t => {
      if (yz.textContent !== t) {
        yz.textContent = t;
        yz.className = 'rov';
        sfx('karsilas');
      }
    };
    root().append(sh);
    window.__dson = son;
  });
}
