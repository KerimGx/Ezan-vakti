// Zamanlama halkası: daralan çember hedefe değince dokun
import { h, html, root, pause } from './dom.js';
import { G, tween, E, wait } from '../core.js';
import { sfx } from '../audio.js';
import { SET } from '../game/state.js';
import { GEC, gecDur } from './hud.js';
const T0 = 50,
  R0 = 150,
  PF = 9,
  GD = 25;
export const GR = { 3: 'Kusursuz!', 2: 'İyi!', 1: 'Kaçtı' };
export function grade(x, y, g, guard) {
  const e = h('div', 'grade g' + g, g === 1 && guard ? '' : GR[g]);
  e.style.left = x + 'px';
  e.style.top = y + 'px';
  root().append(e);
  setTimeout(() => e.remove(), 850);
}
/** pos: ekran noktası döndüren fonksiyon; döner 1-3 */
export function ring(pos, { col = '#ffd76f', dur = 0.85, text = '', guard = false, auto = SET.oto, n = '' } = {}) {
  if (GEC.v > 1) return Promise.resolve(3);
  gecDur();
  if (auto)
    return wait(0.12).then(() => {
      const g = Math.random() < 0.28 ? 3 : 2;
      const p = pos();
      grade(p.x, p.y - 30, g, guard);
      return g;
    });
  return new Promise(res => {
    const el = html(
      'ring',
      `<svg viewBox="-160 -160 320 320"><circle r="${T0}" fill="rgba(31,22,54,.28)" stroke="#fff" stroke-width="9"/><circle r="${T0}" fill="none" stroke="${col}" stroke-width="4"/><circle class="m" r="${R0}" fill="none" stroke="${col}" stroke-width="7"/><circle class="m2" r="${R0}" fill="none" stroke="#fff" stroke-width="2.500"/>${guard ? '<path d="M0-24l20 8v14c0 14-9 21-20 26-11-5-20-12-20-26v-14z" fill="#fff" opacity=".9"/>' : '<path d="M0-22l6 15 16 1-12 10 4 16-14-9-14 9 4-16-12-10 16-1z" fill="#fff" opacity=".9"/>'}</svg>`,
    );
    if (text) el.append(h('div', 'tx', text));
    const all = h('div', 'tapall');
    root().append(all, el);
    const m = el.querySelectorAll('.m,.m2');
    let r = R0,
      done = false;
    const place = () => {
      const p = pos();
      el.style.left = p.x + 'px';
      el.style.top = p.y + 'px';
    };
    place();
    const fin = g => {
      if (done) return;
      done = true;
      all.remove();
      const p = pos();
      grade(p.x, p.y - 20, g, guard);
      sfx(g === 3 ? 'kusursuz' : g === 2 ? 'iyi' : guard ? '' : 'kacti');
      m.forEach(x => x.setAttribute('stroke', g === 3 ? '#fff' : g === 2 ? '#9ff0d0' : '#99a'));
      setTimeout(() => el.remove(), 130);
      window.__ring = null;
      res(g);
    };
    const hit = () => {
      const d = Math.abs(r - T0 - 2);
      fin(d <= PF ? 3 : d <= GD ? 2 : 1);
    };
    all.addEventListener('pointerdown', hit);
    window.__ring = { hit, r: () => r, T0 };
    tween(
      dur,
      k => {
        if (done) return;
        r = R0 + (18 - R0) * k;
        m.forEach(x => x.setAttribute('r', r));
        place();
      },
      E.lin,
    ).then(() => fin(1));
  });
}
