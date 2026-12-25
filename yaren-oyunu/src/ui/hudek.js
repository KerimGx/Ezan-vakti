// Gezinti ekranının ek düğmeleri (binek...) ve üstteki küçük göstergeler (süre, sofra bereketi)
import { h, icon, show } from './dom.js';
import { eklenti } from '../game/eklenti.js';
import './simge_mek.js';
const D = new Map(),
  C = new Map();
let kut = null,
  ust = null;
const kur = F => {
  if (!F.hud || kut?.parentNode === F.hud.el) return !!kut;
  kut = h('div', 'ekd');
  ust = h('div', 'ekg');
  F.hud.el.append(kut, ust);
  for (const d of D.values()) kut.append(d.el);
  for (const c of C.values()) ust.append(c.el);
  return true;
};
/** eylem düğmesinin yanına düğme: { ic, t, bas(), tus } → { goster(v), yaz(ic, t), acik(v) } */
export function dugme(id, o) {
  const i = h('span', ''),
    t = h('span', ''),
    el = h('div', 'ekb touch hide', i, t);
  let vis = false,
    key = '';
  const q = {
    el,
    o,
    goster(v) {
      if (v === vis) return;
      vis = v;
      show(el, v);
    },
    yaz(ic, tx) {
      if (key === ic + tx) return;
      key = ic + tx;
      i.replaceChildren(typeof ic === 'string' ? icon(ic) : ic);
      t.textContent = tx;
    },
    acik(v) {
      el.classList.toggle('on', !!v);
    },
    bas() {
      if (vis && !globalThis.F.busy) o.bas();
    },
  };
  q.yaz(o.ic, o.t);
  el.addEventListener('pointerdown', e => {
    e.stopPropagation();
    el.classList.add('dn');
    q.bas();
  });
  for (const x of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(x, () => el.classList.remove('dn'));
  D.set(id, q);
  kut?.append(el);
  return q;
}
addEventListener('keydown', e => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;
  for (const q of D.values()) if (q.o.tus === e.key.toLowerCase()) q.bas();
});
/** üst göstergeyi yazar; metin boşsa kaldırır. uyar: kırmızı yanıp söner */
export function gosterge(id, ic, metin, uyar) {
  let c = C.get(id);
  if (!metin) {
    if (c) {
      c.el.remove();
      C.delete(id);
    }
    return;
  }
  if (!c) {
    c = { t: h('b', ''), m: '' };
    c.el = h('div', 'ekc', icon(ic), c.t);
    C.set(id, c);
    ust?.append(c.el);
  }
  if (c.m !== metin) c.t.textContent = c.m = metin;
  c.el.classList.toggle('uyar', !!uyar);
}
eklenti({ kare: kur });
