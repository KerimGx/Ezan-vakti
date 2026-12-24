// Vakit paneli: beş vaktin durumu, abdest, seri ve anlatımlar
import { h, icon, btn, root, tap } from './dom.js';
import { S } from '../game/state.js';
import { VAKIT, simdiki, sonraki, kildi, gecti, gunN, abdestli, saatYaz, gunAdi, kalan, SAAT } from '../game/vakit.js';
import { ADIM } from '../game/abdest.js';
const kat = (cl, baslik, govde, ...dg) =>
  new Promise(res => {
    const sh = h('div', 'shade'),
      son = v => {
        sh.remove();
        window.__menuClose = null;
        res(v);
      };
    window.__menuClose = () => son(null);
    sh.append(
      h(
        'div',
        'panel modal ' + cl,
        h('h2', '', baslik),
        govde,
        h(
          'div',
          'row',
          dg.map(([t, v, c, o]) => btn((c || 'soft') + ' sm' + (o ? ' off' : ''), t, () => son(v))),
        ),
      ),
    );
    root().append(sh);
  });
/** → 'seccade' | 'abdest' | 'yol' | null. o: {su: yakında su var, ic: içeride} */
export async function vakitPanel(o = {}) {
  for (;;) {
    const v = simdiki(),
      sn = sonraki(),
      N = S.nam,
      dk = Math.max(1, Math.round((kalan(sn) * SAAT) / 60));
    const g = h(
      'div',
      'vkp',
      VAKIT.map(q => {
        const k = N.k[q.id],
          cl = k ? 'ok' : q === v ? 'su' : gecti(q) ? 'gc' : '';
        const e = h(
          'div',
          'vkk ' + cl,
          icon(q.ic),
          h('b', '', q.n),
          h('span', '', saatYaz(q.b)),
          h('small', '', k === 1 ? 'Kılındı' : k === 2 ? 'Kaza edildi' : q === v ? 'Şimdi' : gecti(q) ? 'Kaçtı' : 'Bekliyor'),
        );
        e.style.setProperty('--v', q.c);
        return e;
      }),
    );
    const alt = h(
        'div',
        'vka',
        h('div', '', icon('su'), abdestli() ? 'Abdestlisin' : 'Abdestin yok'),
        h('div', '', icon('yildiz'), N.seri ? `Seri: ${N.seri} gün` : 'Seri henüz başlamadı'),
        N.huz ? h('div', '', icon('isik'), `Huzur: ${N.huz} savaş`) : null,
      ),
      n = gunN(),
      sz =
        n === 5
          ? 'Bugünün beş vakti tamam. Yarın sabah yeni bir gün.'
          : n
            ? `Bugün ${n} vakit kıldın. Beşini de kılana ödül var.`
            : 'Bir günde beş vaktin beşini de kılana ödül var.';
    const c = await kat(
      'vkm',
      `${gunAdi()}, saat ${saatYaz()}`,
      h('div', '', g, h('p', '', sz + (v ? '' : ` ${sn.n} vaktine ${dk} dakika var.`)), alt),
      ...(N.secc && !o.ic ? [['Seccadeyi ser', 'seccade', 'gold', !(v && !kildi(v)) && !VAKIT.some(q => gecti(q) && !kildi(q))]] : []),
      ...(o.su && !abdestli() ? [['Abdest al', 'abdest', '']] : []),
      ...(o.ic ? [] : [['Camiye yol göster', 'yol', '']]),
      ['Nasıl kılınır?', 'nasil'],
      ['Kapat', null],
    );
    if (c === 'nasil') {
      await namazNasil();
      continue;
    }
    return c;
  }
}
const say = (L, sinif = 'nsl') =>
  h(
    'div',
    'col touch ' + sinif,
    L.map(([ic, a, b]) => h('div', 'nsr', icon(ic), h('div', '', h('b', '', a), h('small', '', b)))),
  );
export const namazNasil = () =>
  kat(
    'nsm',
    'Namaz nasıl kılınır?',
    say([
      ['su', 'Abdest', 'Şadırvanda, çeşmede ya da su kenarında alınır. Bayılınca, yatakta uyuyunca ve yeni günle birlikte tazelenir.'],
      ['tekbir', 'Tekbir', 'Niyet edilir, eller kaldırılıp "Allâhu Ekber" denir.'],
      ['kiyam', 'Kıyam', 'Eller bağlanır; Sübhâneke, Fâtiha ve bir sûre okunur.'],
      ['ruku', 'Rükû', 'Eğilip üç kez "Sübhâne Rabbiye\'l-azîm" denir, sonra doğrulunur.'],
      ['secde', 'Secde', 'İki kez secde edilir, her birinde üç kez "Sübhâne Rabbiye\'l-a\'lâ" denir. Arada kısa bir oturuş vardır.'],
      ['otur', 'Oturuş', 'İki rekâtta bir ve sonda oturulur, Ettehiyyâtü okunur.'],
      ['selam', 'Selam', 'Önce sağa, sonra sola selam verilir. Ardından tesbih ve dua.'],
      ['isik', 'Huşû', 'Oyunda çubuk dolmadan acele etme, dolunca sıradaki duruşa geç. Camide imamı izle. Sakin kılınan namazın bereketi çok olur.'],
    ]),
    ['Anladım', null, 'gold'],
  );
export const abdestNasil = () =>
  kat('nsm', 'Abdest nasıl alınır?', say(ADIM.map(([a, , , d, f], i) => ['su', `${i + 1}. ${a}${f ? ' (farz)' : ''}`, d])), ['Anladım', null, 'gold']);
