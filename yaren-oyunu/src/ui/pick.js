// Yaren seçme listesi ve hareket öğrenme penceresi
import { S, SET } from '../game/state.js';
import { stats, nameOf, need } from '../game/rules.js';
import { MOVES } from '../data/moves.js';
import { SPECIES } from '../data/species.js';
import { STATUS } from '../data/elements.js';
import { h, tap, btn, pic, elIcon, root, icon } from './dom.js';
import { turIc } from './gelisim.js';
export function yarenRow(c, f, o = {}) {
  const M = stats(c),
    k = c.hp / M.can,
    i = h('i');
  i.style.width = k * 100 + '%';
  const st = c.st ? h('span', 'tag', STATUS[c.st].n) : null;
  if (st) st.style.setProperty('--c', STATUS[c.st].c);
  return tap(
    h(
      'button',
      'yr' + (c.hp <= 0 ? ' dead' : '') + (o.off ? ' off' : '') + (o.sel ? ' sel' : ''),
      pic(c.sp, 'disc', { sh: c.sh }),
      h(
        'div',
        'in',
        h('div', '', h('span', '', nameOf(c) + (c.sh ? ' ✦' : '')), h('small', '', 'Sv ' + c.lv)),
        h('div', 'bar' + (k < 0.22 ? ' low' : k < 0.5 ? ' mid' : ''), i),
        h('small', '', `${c.hp} / ${M.can}`, ' ', st),
      ),
      h(
        'div',
        'tags',
        SPECIES[c.sp].el.map(e => elIcon(e, 'sm')),
        SPECIES[c.sp].eg === 'k' ? [turIc('f'), turIc('y')] : turIc(SPECIES[c.sp].eg),
      ),
    ),
    f,
  );
}
export function pickYaren({ title, ok = () => true, force = false, list = S.team }) {
  return new Promise(r => {
    const sh = h('div', 'shade'),
      done = c => {
        sh.remove();
        r(c);
      };
    const L = h(
      'div',
      'col',
      list.map(c => {
        const e = yarenRow(c, () => done(c), { off: !ok(c) });
        if (!ok(c)) e.style.opacity = 0.5;
        return e;
      }),
    );
    L.style.cssText = 'max-height:66vh;width:29rem;padding:.35rem';
    sh.append(
      h(
        'div',
        'panel modal',
        h('h2', '', title),
        L,
        !force &&
          h(
            'div',
            'row',
            btn('soft sm', 'Vazgeç', () => done(null)),
          ),
      ),
    );
    root().append(sh);
  });
}
export function moveRow(id, f, on) {
  const m = MOVES[id];
  return tap(
    h(
      'button',
      'mvl' + (on ? ' on' : ''),
      elIcon(m.el),
      h('div', '', m.n, h('small', '', m.d)),
      h('span', 'pw', m.pow ? [turIc(m.tr), ' ' + m.pow] : 'Destek', h('br'), m.cost ? m.cost + ' Işık' : '+1 Işık'),
    ),
    f || (() => {}),
    f ? 'tik' : null,
  );
}
export function learnDialog(c, id) {
  return new Promise(r => {
    const m = MOVES[id],
      sh = h('div', 'shade'),
      done = () => {
        sh.remove();
        r();
      };
    const L = h(
      'div',
      '',
      c.mv.map((x, i) =>
        moveRow(x, () => {
          c.mv[i] = id;
          done();
        }),
      ),
    );
    L.className = 'lrn';
    sh.append(
      h(
        'div',
        'panel modal lrnm',
        h('h2', '', `${nameOf(c)} yeni bir şey öğrendi!`),
        moveRow(id, null, true),
        h('p', '', 'Hangisinin yerine geçsin?'),
        L,
        h('div', 'row', btn('soft sm', 'Şimdilik kalsın', done)),
      ),
    );
    root().append(sh);
  });
}
