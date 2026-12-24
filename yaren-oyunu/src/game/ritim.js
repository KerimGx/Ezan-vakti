// Ritim: ezginin vuruşunda ekrana dokunma. Halay, zeybek, horon ve bütün zanaatlar aynı düzeni kullanır
import { SET, buzz } from './state.js';
import { h, icon, btn, root } from '../ui/dom.js';
import { sfx, music, muzikZaman } from '../audio.js';
const TAM = 0.125,
  GUZEL = 0.25,
  ONU = 2.1; // tam ve güzel vuruş payı (sn); işaretin ekrana girişinden hedefe varışı
class Ekran {
  constructor(o) {
    this.t = h('small', '', o.ust || '');
    this.z = h('b', '', o.ad);
    this.m = h('span', '', '');
    this.bi = h('i');
    this.kart = h('div', 'nk', this.t, this.z, this.m, h('div', 'nb', this.bi));
    this.oto = !!SET.oto;
    this.ot = btn('soft sm', '', () => {
      this.oto = !this.oto;
      this.otoYaz();
    });
    this.otoYaz();
    this.br = btn('soft sm', 'Bırak', () => {
      this.vaz = 1;
    });
    this.vur = [];
    this.he = h('div', 'rh');
    this.geri = h('div', 'rg');
    this.yol = h('div', 'ry', this.he, this.geri);
    this.yol.style.setProperty('--r', o.renk || '#e8553a');
    this.not = Array.from({ length: 9 }, () => {
      const e = h('i');
      this.yol.append(e);
      return { e, k: -1 };
    });
    this.tb = h('div', 'nd tek touch sn', icon(o.ic || 'nota'), h('span', '', o.tus));
    this.alan = h('div', 'ra touch');
    this.el = h('div', 'nmz umr rit', this.alan, this.kart, h('div', 'nx2', this.ot, this.br), this.yol, h('div', 'nt', this.tb));
    root().append(this.el);
    const bas = e => {
      e.stopPropagation?.();
      this.vur.push(1);
      this.tb.classList.remove('vur');
      void this.tb.offsetWidth;
      this.tb.classList.add('vur');
    };
    this.alan.addEventListener('pointerdown', bas);
    this.tb.addEventListener('pointerdown', bas);
    this.kd = e => {
      if ((e.key === ' ' || e.key === 'e' || e.key === 'Enter') && !e.repeat) bas(e);
    };
    addEventListener('keydown', this.kd);
    this.W = this.yol.clientWidth || 400;
    window.__ritim = this;
  }
  otoYaz() {
    this.ot.textContent = this.oto ? 'Kendim yapayım' : 'Kendiliğinden';
  }
  soyle(t, c) {
    this.geri.textContent = t;
    this.geri.className = 'rg';
    void this.geri.offsetWidth;
    this.geri.className = 'rg a ' + c;
  }
  kapat() {
    if (window.__ritim === this) window.__ritim = null;
    removeEventListener('keydown', this.kd);
    this.el.remove();
  }
}
/** vuruş zamanları: ölçü ölçü kalıplardan. L: [[ölçü sayısı, adımlar]…] */
export function dizi(Y, L) {
  const B = Y.olcu * Y.adim,
    V = [];
  let o = Math.ceil(2.6 / B);
  for (const [n, K] of L) for (let i = 0; i < n; i++, o++) for (const a of K) V.push((o * Y.olcu + a) * Y.adim);
  return V;
}
/** o: { ad, ust, tus, ic, renk, Y, L, satir, kare(dt, t, ek), vurus(k) } → { tam, guzel, N, yildiz, oto, vaz } */
export async function ritim(F, o) {
  const V = dizi(o.Y, o.L),
    N = V.length,
    dur = new Array(N).fill(0);
  await music(o.Y.mus);
  const E = new Ekran(o);
  let t = 0,
    i0 = 0,
    tam = 0,
    guzel = 0,
    seri = 0,
    enSeri = 0,
    otoN = 0,
    sat = -1;
  const X0 = 0.17,
    son = V[N - 1] + 1.1;
  E.m.textContent = 'Ezgiyi dinle. İşaret halkaya gelince dokun!';
  const isle = (k, d) => {
    const q = d <= TAM ? 2 : 1;
    dur[k] = q;
    if (q > 1) tam++;
    else guzel++;
    seri++;
    enSeri = Math.max(enSeri, seri);
    E.soyle(q > 1 ? (seri > 3 ? `Tam! ×${seri}` : 'Tam!') : 'Güzel', q > 1 ? 't' : 'g');
    E.he.classList.remove('v');
    void E.he.offsetWidth;
    E.he.classList.add('v');
    buzz(8);
    (o.ses || (() => sfx('tik', { g: 0.5 })))(k, q);
    o.vurus?.(q, k);
  };
  const sonuc = await new Promise(res => {
    F.tik = dt => {
      dt = Math.min(dt, 0.08);
      t += dt;
      const g = muzikZaman(o.Y.mus);
      if (g != null && !window.__manual) {
        const e = g - t;
        t += Math.abs(e) > 0.3 ? e : e * Math.min(1, dt * 6);
      }
      if (E.vaz) {
        F.tik = null;
        res('vaz');
        return;
      }
      while (E.vur.length) {
        E.vur.pop();
        if (E.oto) continue;
        let b = -1,
          bd = 9;
        for (let k = i0; k < N && V[k] < t + 0.5; k++)
          if (!dur[k]) {
            const d = Math.abs(V[k] - t + 0.02);
            if (d < bd) {
              bd = d;
              b = k;
            }
          }
        if (b >= 0 && bd <= GUZEL) isle(b, bd);
      }
      if (E.oto)
        for (let k = i0; k < N && V[k] <= t; k++)
          if (!dur[k]) {
            otoN++;
            isle(k, 0);
          }
      while (i0 < N && (dur[i0] || t > V[i0] + GUZEL)) {
        if (!dur[i0]) {
          dur[i0] = -1;
          seri = 0;
          E.soyle('Kaçtı', 'k');
          o.vurus?.(0, i0);
        }
        i0++;
      }
      let n = 0;
      for (let k = Math.max(0, i0 - 2); k < N && n < E.not.length; k++) {
        const u = (V[k] - t) / ONU;
        if (u > 1.02) break;
        if (dur[k] > 0 || u < -0.22) continue;
        const e = E.not[n++];
        const x = (X0 + u * (1 - X0)) * E.W;
        e.e.style.transform = `translate(${x.toFixed(1)}px,-50%) rotate(45deg)`;
        e.e.style.opacity = dur[k] < 0 ? 0.25 : Math.min(1, (1.02 - u) * 6);
      }
      for (; n < E.not.length; n++) E.not[n].e.style.opacity = 0;
      E.bi.style.width = Math.min(1, i0 / N) * 100 + '%';
      if (o.satir) {
        const s = Math.min(o.satir.length - 1, ((i0 / N) * o.satir.length) | 0);
        if (s !== sat && t > V[0] - 0.6) {
          sat = s;
          E.m.textContent = o.satir[s];
        }
      }
      o.kare?.(dt, t, i0 / N);
      if (t > son) {
        F.tik = null;
        res('tamam');
      }
    };
  });
  E.kapat();
  const p = (tam + guzel * 0.6) / N;
  let yildiz = p >= 0.8 ? 3 : p >= 0.5 ? 2 : 1;
  if (otoN > N * 0.4) yildiz = Math.min(2, yildiz);
  return { tam, guzel, N, enSeri, yildiz, oto: otoN > 0, vaz: sonuc === 'vaz' };
}
