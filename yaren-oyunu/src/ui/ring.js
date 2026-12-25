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
  root().append(e);
  yerBul(e, x, y);
  setTimeout(() => e.remove(), 850);
}
/** uçuşan yazıya yer bulur: ekranda kalır; öteki yazıların, kartların ve konuşma şeridinin üstüne binmez */
export function yerBul(e, x, y) {
  const w = e.offsetWidth / 2 + 4,
    b = e.offsetHeight || 1,
    K = root().getBoundingClientRect(),
    W = K.width,
    Y = K.height,
    L = [];
  for (const q of document.querySelectorAll('.num,.grade,.bt .say:not(.no),.bt .card:not(.hide),.bt:not(.busy) .cmds .mv')) {
    if (q === e) continue;
    if (q.classList.contains('num') || q.classList.contains('grade')) {
      const a = parseFloat(q.style.left),
        c = parseFloat(q.style.top),
        v = q.offsetWidth / 2,
        n = q.offsetHeight;
      L.push([a - v, c - n * 1.05, a + v, c + n * 0.35]);
    } else {
      const r = q.getBoundingClientRect();
      if (r.width) L.push([r.left - K.left, r.top - K.top, r.right - K.left, r.bottom - K.top]);
    }
  }
  x = Math.max(w, Math.min(W - w, x));
  const alt = b * 1.15,
    ust = Y - b * 0.4,
    y0 = Math.max(alt, Math.min(ust, y)),
    adim = Math.max(9, b * 0.3);
  let en = y0,
    ex = x,
    ec = 1e9;
  // en yakın boş yer: aşağı yukarı kayar, gerekirse yana da geçer
  for (let k = 0; k < 40 && ec > 0; k++)
    for (const yon of k ? [1, -1] : [1]) {
      const v = y0 + yon * k * adim;
      if (v < alt || v > ust) continue;
      for (const dx of [0, -w * 0.9, w * 0.9]) {
        const a = Math.max(w, Math.min(W - w, x + dx));
        let c = 0;
        for (const r of L) {
          const ox = Math.min(a + w, r[2]) - Math.max(a - w, r[0]),
            oy = Math.min(v + b * 0.35, r[3]) - Math.max(v - b * 1.05, r[1]);
          if (ox > 0 && oy > 0) c += ox * oy;
        }
        c += c ? k * adim * 4 : 0;
        if (c < ec) ((ec = c), (en = v), (ex = a));
        if (!c) break;
      }
      if (!ec) break;
    }
  e.style.left = ex + 'px';
  e.style.top = en + 'px';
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
