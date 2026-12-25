// Hazırlık adımlarının küçük masa oyunları: dişliye sıkışan taşlar, inci dalışı, kristal ezgisi, kervan çanı.
// Hepsi oyun döngüsüyle ilerler (duraklatınca durur), dokunma ve klavyeyle oynanır; kaybetmek yoktur, bırakmak vardır
import { SET } from '../state.js';
import { h, icon, root, tap } from '../../ui/dom.js';
import { sfx } from '../../audio.js';
import { rng } from '../../world/kit.js';
import { eklenti } from '../eklenti.js';
const S = Math.sin,
  C = Math.cos,
  PI = Math.PI,
  kis = (x, a, b) => Math.max(a, Math.min(b, x));
let AC = null;
const NS = 'http://www.w3.org/2000/svg';
const sv = (t, o = {}, ...k) => {
  const e = document.createElementNS(NS, t);
  for (const a in o) e.setAttribute(a, o[a]);
  e.append(...k.flat().filter(Boolean));
  return e;
};
const ayar = (e, o) => {
  for (const a in o) e.setAttribute(a, o[a]);
};
/** pencereyi açar; oyun(O) kurar ve O.kare / O.bas / O.birak / O.yon tanımlar → true bitti, false bırakıldı */
const masa = (o, oyun) =>
  new Promise(res => {
    const O = { t: 0, on: true, rnd: rng(((Math.random() * 1e5) | 0) + 1), yum: 0 };
    /** Masal, Yolcu, Usta değerleri; üst üste hata yapınca Masal'a doğru yumuşar */
    O.m = (a, b, c) => {
      const v = [a, b, c][SET.zor] ?? b;
      return v + (a - v) * Math.min(0.75, O.yum * 0.2);
    };
    const yazi = h('div', 'my', o.nasil),
      sayac = h('span', 'mx', ''),
      dg = o.dugme && h('div', 'btn gold touch md', icon(o.dIc || 'el'), h('span', '', o.dugme)),
      sahne = h('div', 'ms');
    O.yaz = (t, c = '') => {
      yazi.textContent = t;
      yazi.className = 'my ' + c;
      void yazi.offsetWidth;
      yazi.className = 'my a ' + c;
    };
    O.say = t => (sayac.textContent = t);
    O.sahne = e => sahne.replaceChildren(e);
    const birak = h('div', 'btn soft', 'Bırak');
    const sh = h(
      'div',
      'shade mas',
      h(
        'div',
        'panel modal mso',
        h('div', 'mb', icon(o.ic), h('h2', '', o.ad), sayac),
        sahne,
        yazi,
        h(
          'div',
          'row',
          dg,
          tap(birak, () => O.bitir(false)),
        ),
      ),
    );
    const kd = e => {
      const k = e.key,
        y = { ArrowLeft: -1, a: -1, ArrowRight: 1, d: 1 }[k];
      if (k === 'Escape' && e.type === 'keydown') return O.bitir(false);
      if (y && e.type === 'keydown') O.yon?.(y);
      else if (/^[1-4]$/.test(k) && e.type === 'keydown' && !e.repeat) O.sec?.(+k - 1);
      else if (k === ' ' || k === 'Enter' || k === 'ArrowDown' || k === 's') {
        if (e.type === 'keydown') !e.repeat && O.bas?.();
        else O.birak?.();
      } else return;
      e.preventDefault();
      e.stopPropagation();
    };
    const bas = e => {
        e.preventDefault();
        O.bas?.(e);
      },
      bir = () => O.birak?.();
    if (o.dugme) for (const e of [dg, sahne]) e.addEventListener('pointerdown', bas);
    addEventListener('pointerup', bir);
    addEventListener('pointercancel', bir);
    addEventListener('keydown', kd, true);
    addEventListener('keyup', kd, true);
    O.bitir = ok => {
      if (!O.on) return;
      O.on = false;
      AC = null;
      window.__masa = null;
      window.__menuClose = null;
      removeEventListener('pointerup', bir);
      removeEventListener('pointercancel', bir);
      removeEventListener('keydown', kd, true);
      removeEventListener('keyup', kd, true);
      sh.remove();
      res(ok);
    };
    root().append(sh);
    window.__menuClose = () => O.bitir(false);
    O.ad = o.k;
    oyun(O);
    AC = window.__masa = O;
  });
eklenti({
  kare: (F, dt) => {
    if (!AC) return;
    AC.t += dt;
    AC.kare?.(dt);
  },
  sil: () => AC?.bitir(false),
});
/** bittiğinde kısa bir sevinç payı bırakır */
const kazan = (O, t) => {
  O.son = O.t + 1.1;
  O.yaz(t, 'i');
  sfx('hazine');
};
// ---------------------------------------------------------------- değirmenin dişlisi
const icinde = (P, x, y) => {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++)
    if (P[i][1] > y !== P[j][1] > y && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c;
  return c;
};
const TASR = ['#9a93a8', '#b3a894', '#8a9aa6', '#a99a8a', '#8f8a9e', '#b0a6b4', '#97a396'];
export const taslar = i =>
  masa({ k: 'tas', ad: 'Sıkışan Dişli', ic: 'ayar', nasil: 'Taşlar üst üste. Üstü boş olan taşı çek; altta kalanı zorlarsan yığın kayar.' }, O => {
    const r = O.rnd,
      n = O.m(4, 5, 6) + i,
      T = [];
    const yap = (x, y, R) => {
      const a0 = r() * 6,
        P = Array.from({ length: 9 }, (_, j) => {
          const a = a0 + (j / 9) * PI * 2,
            q = R * (0.8 + r() * 0.34);
          return [x + C(a) * q * 1.15, y + S(a) * q * 0.86];
        }),
        N = [];
      for (let u = -5; u <= 5; u++) for (let v = -5; v <= 5; v++) if (icinde(P, x + (u / 5) * R * 1.2, y + (v / 5) * R)) N.push([x + (u / 5) * R * 1.2, y + (v / 5) * R]);
      return { x, y, P, N, ust: [], var: true };
    };
    const pay = (a, b) => a.N.filter(q => icinde(b.P, q[0], q[1])).length / a.N.length;
    for (let k = 0; k < Math.round(n); k++) {
      let s = null;
      for (let d = 0; d < 400 && !s; d++) {
        const a = r() * PI * 2,
          u = k ? 30 + r() * 78 : 0,
          t = yap(200 + C(a) * u * 1.25, 112 + S(a) * u * 0.62, 32 + r() * 11);
        if (t.y < 40 || t.y > 186) continue;
        const F = T.map(e => pay(e, t));
        // örtüşme ya hiç olmasın ya da gözle görülsün; her taşın bir köşesi açıkta kalsın
        if (F.some(f => f > 0 && f < 0.15)) continue;
        if (k && !F.some(f => f)) continue;
        if (T.some((e, j) => e.N.filter(q => [...e.ust.map(z => T[z]), F[j] ? t : null].filter(Boolean).some(z => icinde(z.P, q[0], q[1]))).length > e.N.length * 0.68))
          continue;
        F.forEach((f, j) => f && T[j].ust.push(k));
        s = t;
      }
      if (s) T.push(s);
    }
    const cark = sv('g'),
      esen = sv('g', { stroke: '#fff', 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0 }),
      ust = sv('g');
    for (let j = 0; j < 12; j++)
      cark.append(sv('rect', { x: -11, y: -104, width: 22, height: 26, rx: 4, fill: '#a8713f', stroke: '#6e4526', 'stroke-width': 3, transform: `rotate(${j * 30})` }));
    cark.append(
      sv('circle', { r: 84, fill: '#c08a52', stroke: '#6e4526', 'stroke-width': 4 }),
      sv('circle', { r: 62, fill: 'none', stroke: '#8d5d34', 'stroke-width': 4 }),
      sv('circle', { r: 20, fill: '#8d5d34', stroke: '#6e4526', 'stroke-width': 4 }),
    );
    for (let j = 0; j < 6; j++) cark.append(sv('rect', { x: -5, y: -62, width: 10, height: 44, fill: '#a8713f', transform: `rotate(${j * 60})` }));
    for (let j = 0; j < 7; j++) esen.append(sv('path', { d: `M${-60 + j * 9} ${30 + j * 26} q40 -12 80 0 t80 0` }));
    const g0 = sv('g', { transform: 'translate(200 112)' }, cark);
    T.forEach((t, k) => {
      const d = 'M' + t.P.map(p => p.map(q => q.toFixed(1)).join(' ')).join('L') + 'Z',
        c = TASR[(k * 3 + i) % TASR.length];
      t.e = sv(
        'g',
        { class: 'mt' },
        sv('path', { d, fill: 'rgba(40,24,50,.35)', transform: 'translate(3 7)' }),
        sv('path', { d, fill: c, stroke: '#4c4358', 'stroke-width': 3.4, 'stroke-linejoin': 'round' }),
        sv('path', { d: `M${t.x - 17} ${t.y - 9} q9 -11 22 -9`, fill: 'none', stroke: 'rgba(255,255,255,.55)', 'stroke-width': 4, 'stroke-linecap': 'round' }),
      );
      t.e.addEventListener('pointerdown', e => {
        e.preventDefault();
        O.cek(k);
      });
      ust.append(t.e);
    });
    O.sahne(
      sv(
        'svg',
        { viewBox: '0 0 400 224' },
        sv('rect', { width: 400, height: 224, rx: 18, fill: '#6b5a78' }),
        sv('rect', { x: 8, y: 8, width: 384, height: 208, rx: 13, fill: '#7d6b88' }),
        g0,
        ust,
        esen,
      ),
    );
    O.T = T;
    let L = [],
      kilit = 0,
      es = O.m(8, 5, 4),
      don = 0,
      sec = -1;
    const kalan = () => T.filter(t => t.var).length;
    O.bos = k => T[k].var && !T[k].ust.some(j => T[j].var);
    O.say(`${kalan()} taş`);
    const salla = t => {
      t.e.classList.remove('sar');
      void t.e.getBoundingClientRect();
      t.e.classList.add('sar');
    };
    O.cek = k => {
      const t = T[k];
      if (O.son || kilit > 0 || !t.var) return;
      if (O.es) {
        salla(t);
        sfx('hayir');
        kilit = 0.5;
        O.yaz('Rüzgâr dişliyi oynattı! Dinmesini bekle.', 'k');
        return;
      }
      if (O.bos(k)) {
        t.var = false;
        L.push(k);
        t.e.classList.add('git');
        t.e.style.setProperty('--gx', (t.x < 200 ? -1 : 1) * (150 + r() * 80) + 'px');
        sfx('adim');
        sfx('iyi', { g: 0.5 });
        don += 16;
        if (!kalan()) {
          kazan(O, 'Dişli kurtuldu! Kanatlar dönmeye başlıyor...');
        } else O.yaz('Bir taş daha çıktı!', 'i');
      } else {
        salla(t);
        sfx('hayir');
        kilit = 0.6;
        O.yum += 0.5;
        const g = SET.zor ? L.pop() : null;
        if (g != null) {
          T[g].var = true;
          T[g].e.classList.remove('git');
          O.yaz('Üstünde taş vardı, yığın kaydı! Biri yerine düştü.', 'k');
        } else O.yaz('Bu taşın üstünde başka taş var.', 'k');
      }
      O.say(kalan() ? `${kalan()} taş` : '');
    };
    O.yon = y => {
      const V = T.map((t, k) => k).filter(k => T[k].var);
      if (!V.length) return;
      const j = V.indexOf(sec);
      sec = V[(j + y + V.length) % V.length];
      T.forEach((t, k) => t.e.classList.toggle('sec', k === sec));
    };
    O.bas = () => sec >= 0 && O.cek(sec);
    let a = 0;
    O.kare = dt => {
      kilit -= dt;
      es -= dt;
      if (O.son) {
        don += dt * 260;
        if (O.t > O.son) return O.bitir(true);
      } else if (es <= 0) {
        O.es = !O.es;
        es = O.es ? O.m(0.8, 1.2, 1.4) : O.m(8, 4.6, 3.8) + r() * 1.5;
        if (O.es) sfx('yel', { g: 0.5 });
      }
      a += (don - a) * Math.min(1, dt * 5);
      const uy = !O.es && es < 0.7 && !O.son ? 1 : 0;
      cark.setAttribute('transform', `rotate(${(a + (O.es ? S(O.t * 34) * 5 : uy * S(O.t * 40) * 1.4)).toFixed(2)})`);
      ayar(esen, { opacity: O.es ? 0.75 : uy * 0.35, transform: `translate(${((O.t * 420) % 460) - 60} 0)` });
    };
  });
// ---------------------------------------------------------------- inci dalışı
export const dalis = i =>
  masa(
    { k: 'dalis', ad: 'İnci Dalışı', ic: 'su', dugme: 'Dal', dIc: 'asagi', nasil: 'Basılı tut, dal; bırak, yüksel. Akıntı kuşağı durulunca geç, soluğuna bak.' },
    O => {
      const r = O.rnd,
        yer = [[128], [98, 166], [82, 130, 178]][i],
        DIP = 206,
        B = yer.map((y, k) => ({ y, f: 1 + r() * 1.5 + k * 0.4, on: false, yon: k % 2 ? -1 : 1 })),
        K = [...yer.slice(1).map((y, k) => (y + yer[k]) / 2), DIP - 16].map((y, k) => ({ y, x: 240 + (k % 2 ? 1 : -1) * 4, al: 0 })),
        suG = sv(
          'linearGradient',
          { id: 'msu', x1: 0, y1: 0, x2: 0, y2: 1 },
          sv('stop', { offset: 0, 'stop-color': '#8fe6ea' }),
          sv('stop', { offset: 1, 'stop-color': '#1f6f9a' }),
        );
      const D = sv('g'),
        kol = sv('path', { d: 'M4 -4 L16 6', stroke: '#e8783a', 'stroke-width': 5, 'stroke-linecap': 'round' }),
        bac = sv(
          'g',
          {},
          sv('path', { d: 'M-4 -10 L-8 -24', stroke: '#2f5f7a', 'stroke-width': 6, 'stroke-linecap': 'round' }),
          sv('path', { d: 'M4 -10 L8 -24', stroke: '#2f5f7a', 'stroke-width': 6, 'stroke-linecap': 'round' }),
        ),
        gov = sv(
          'g',
          {},
          bac,
          sv('ellipse', { rx: 8.5, ry: 12, cy: -2, fill: '#2f7f9a' }),
          kol,
          sv('circle', { cy: 14, r: 9, fill: '#24586e' }),
          sv('ellipse', { cy: 16, rx: 6.4, ry: 5, fill: '#f0c29a' }),
          sv('rect', { x: -7, y: 12, width: 14, height: 5, rx: 2.4, fill: '#ffd15c' }),
        ),
        elI = sv('circle', { cx: 0, cy: 28, r: 6, fill: '#fff6f0', stroke: '#ffd0e0', 'stroke-width': 2, opacity: 0 });
      D.append(gov, elI);
      const ist = sv(
          'g',
          { transform: `translate(240 ${DIP + 14})` },
          sv('path', { d: 'M-20 0 Q0 16 20 0 Z', fill: '#e79ab4', stroke: '#a85a78', 'stroke-width': 2 }),
          sv('path', { d: 'M-20 -2 Q-6 -26 20 -6 Z', fill: '#f4b9cc', stroke: '#a85a78', 'stroke-width': 2 }),
          (O.inE = sv('circle', { cx: 1, cy: -4, r: 6, fill: '#fff6f0', stroke: '#ffd0e0', 'stroke-width': 2 })),
        ),
        kus = B.map(b => {
          const g = sv('g');
          for (let k = 0; k < 3; k++)
            g.append(
              sv('path', {
                d: `M-60 ${b.y - 7 + k * 7} ` + 'q15 -5 30 0 t30 0 '.repeat(10),
                fill: 'none',
                stroke: '#e8fdff',
                'stroke-width': 2.6,
                'stroke-dasharray': '34 26',
              }),
            );
          b.r = sv('rect', { x: 0, y: b.y - 12, width: 480, height: 24, fill: '#dffcff', opacity: 0.1 });
          b.e = g;
          return [b.r, g];
        }),
        kabE = K.map(
          k =>
            (k.e = sv(
              'g',
              {},
              sv('circle', { cx: k.x, cy: k.y, r: 8, fill: 'rgba(255,255,255,.35)', stroke: '#fff', 'stroke-width': 2 }),
              sv('circle', { cx: k.x - 3, cy: k.y - 3, r: 2, fill: '#fff' }),
            )),
        ),
        nef = sv('rect', { x: 14, y: 215, width: 12, height: 0, rx: 6, fill: '#9ff0ff' });
      const otlar = Array.from({ length: 16 }, (_, k) => {
        const x = 20 + k * 30 + r() * 14;
        return Math.abs(x - 240) < 34
          ? null
          : sv('path', {
              d: `M${x} 228 q${-6 + r() * 12} ${-14 - r() * 12} ${-3 + r() * 6} ${-26 - r() * 18}`,
              stroke: ['#3fae8a', '#e58f6a', '#c86f9a'][k % 3],
              'stroke-width': 5,
              'stroke-linecap': 'round',
              fill: 'none',
            });
      });
      O.sahne(
        sv(
          'svg',
          { viewBox: '0 0 480 236' },
          sv('defs', {}, suG),
          sv('rect', { width: 480, height: 236, rx: 16, fill: '#d8f6f2' }),
          sv('rect', { y: 30, width: 480, height: 206, rx: 16, fill: 'url(#msu)' }),
          sv('path', { d: 'M0 32 q20 -7 40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0 t40 0', fill: 'none', stroke: '#fff', 'stroke-width': 3 }),
          sv('path', { d: 'M0 236 V222 Q120 212 240 222 T480 220 V236 Z', fill: '#f0dcb0' }),
          otlar,
          kus,
          kabE,
          ist,
          D,
          sv('rect', { x: 11, y: 62, width: 18, height: 156, rx: 9, fill: 'rgba(20,50,80,.45)' }),
          nef,
        ),
      );
      Object.assign(O, { y: 34, v: 0, nefes: 1, B, DIP, tut: false, inci: false, ser: 0 });
      const top = 34,
        sureN = () => O.m(22, 12.5, 11) * (1 + i * 0.16);
      O.bas = () => (O.tut = true);
      O.birak = () => (O.tut = false);
      const cik = t => {
        O.y = top;
        O.v = 0;
        O.nefes = 1;
        O.inci = false;
        O.yum++;
        for (const k of K) k.al = 0;
        sfx('damla');
        O.yaz(t, 'k');
      };
      O.kare = dt => {
        if (O.son) {
          if (O.t > O.son) O.bitir(true);
          return;
        }
        O.ser -= dt;
        const h0 = O.ser > 0 ? -30 : O.tut ? 58 : -40;
        O.v += (h0 - O.v) * Math.min(1, dt * 6);
        O.y = kis(O.y + O.v * dt, top, DIP);
        if (O.y <= top + 1) O.nefes = Math.min(1, O.nefes + dt * 1.2);
        else O.nefes -= dt / sureN();
        for (const b of B) {
          b.f -= dt;
          if (b.f <= 0) {
            b.on = !b.on;
            b.f = b.on ? O.m(0.9, 1.2, 1.35) : O.m(2.8, 1.9, 1.6) + r() * 0.5;
          }
          if (b.on && O.ser <= 0 && Math.abs(O.y - b.y) < 13) {
            O.ser = 0.9;
            O.v = -90;
            O.nefes -= O.m(0.08, 0.2, 0.24);
            sfx('sicra');
            O.yaz('Akıntı seni yukarı savurdu!', 'k');
          }
        }
        for (const k of K)
          if (!k.al && Math.abs(O.y - k.y) < 9) {
            k.al = 1;
            O.nefes = Math.min(1, O.nefes + 0.34);
            sfx('boncuk');
          }
        if (O.y >= DIP - 1 && !O.inci) {
          O.inci = true;
          for (const k of K) k.al = 0;
          sfx('topla');
          O.yaz('İnci elinde! Şimdi yukarı, akıntılara dikkat.', 'i');
        }
        if (O.nefes <= 0) cik('Soluğun bitti, yunuslar seni yukarı itti. Yeniden dene.');
        if (O.inci && O.y <= top + 1) kazan(O, 'İnciyi çıkardın!');
        // çizim
        D.setAttribute(
          'transform',
          `translate(${240 + (O.ser > 0 ? S(O.t * 22) * 12 : S(O.t * 1.7) * 3)} ${O.y}) rotate(${O.ser > 0 ? S(O.t * 16) * 40 : O.v > 0 ? 0 : 180 * kis(-O.v / 40, 0, 1)})`,
        );
        bac.setAttribute('transform', `rotate(${S(O.t * 9) * 9})`);
        elI.setAttribute('opacity', O.inci ? 1 : 0);
        O.inE.setAttribute('opacity', O.inci ? 0 : 1);
        ayar(nef, { y: 215 - 150 * Math.max(0, O.nefes), height: 150 * Math.max(0, O.nefes), fill: O.nefes < 0.3 ? '#ff8a7a' : '#9ff0ff' });
        for (const b of B) {
          const uy = !b.on && b.f < 0.45;
          b.r.setAttribute('opacity', b.on ? 0.42 : uy ? 0.24 + S(O.t * 40) * 0.12 : 0.16);
          ayar(b.e, { opacity: b.on ? 0.95 : uy ? 0.6 : 0.36, transform: `translate(${(((O.t * (b.on ? 210 : 26) * b.yon) % 60) + 60) % 60} 0)` });
        }
        for (const k of K) ayar(k.e, { opacity: k.al ? 0 : 0.9, transform: `translate(0 ${S(O.t * 2 + k.y) * 2})` });
      };
    },
  );
// ---------------------------------------------------------------- kristal ezgisi
export const KRC = [
  ['#6fe8ff', '#2a7fd0', 'Mavi'],
  ['#ff8fd0', '#b03f9a', 'Pembe'],
  ['#b98cff', '#6a3fd0', 'Mor'],
  ['#9dffcf', '#2f9f8f', 'Yeşil'],
];
export const ezgi = i =>
  masa({ k: 'ezgi', ad: 'Kristalin Şarkısı', ic: 'nota', nasil: 'Kristal bir ezgi mırıldanıyor. Dinle, sonra aynı sırayla dokun.' }, O => {
    const r = O.rnd,
      n = Math.round(O.m(2, 3, 4)) + [0, 1, 1, 2][i],
      E = [];
    for (let k = 0; k < n; k++) {
      let c;
      do c = (r() * 4) | 0;
      while (k && c === E[k - 1] && r() < 0.8);
      E.push(c);
    }
    // son ses sıradaki kristalin sesidir
    if (i < 3) E[n - 1] = i + 1;
    const K = KRC.map(([a, b], k) => {
      const x = 62 + k * 92,
        e = sv(
          'g',
          { class: 'mk' },
          sv('ellipse', { cx: x, cy: 168, rx: 36, ry: 9, fill: 'rgba(0,0,0,.3)' }),
          sv('circle', { class: 'mh', cx: x, cy: 106, r: 58, fill: a, opacity: 0 }),
          sv('path', {
            d: `M${x - 26} 164 L${x - 32} 92 L${x - 8} 44 L${x + 14} 56 L${x + 30} 100 L${x + 24} 164 Z`,
            fill: b,
            stroke: '#fff',
            'stroke-width': 2.4,
            'stroke-linejoin': 'round',
          }),
          sv('path', { d: `M${x - 8} 44 L${x + 14} 56 L${x + 6} 164 L${x - 12} 164 Z`, fill: a }),
          sv('path', { d: `M${x - 32} 92 L${x - 8} 44 L${x - 12} 100 Z`, fill: '#fff', opacity: 0.45 }),
          sv('rect', { x: x - 44, y: 26, width: 88, height: 156, fill: 'transparent' }),
        );
      e.addEventListener('pointerdown', q => {
        q.preventDefault();
        O.sec(k);
      });
      return e;
    });
    O.sahne(
      sv(
        'svg',
        { viewBox: '0 0 400 196' },
        sv('rect', { width: 400, height: 196, rx: 18, fill: '#2c2148' }),
        sv('ellipse', { cx: 200, cy: 180, rx: 190, ry: 26, fill: '#3c2f60' }),
        K,
      ),
    );
    Object.assign(O, { E, f: 'dinle', j: 0, son: 0 });
    let t = 0.9,
      yak = 0;
    const cal = k => {
      sfx('nota' + k);
      K.forEach((e, q) => e.classList.toggle('on', q === k));
      yak = 0.32;
    };
    O.sec = k => {
      if (O.f !== 'sen' || O.son) return;
      cal(k);
      if (k !== E[O.j]) {
        O.f = 'dinle';
        O.j = 0;
        O.yum++;
        t = 1.2;
        sfx('hayir', { g: 0.5 });
        O.yaz('Ezgi karıştı. Bir daha dinle.', 'k');
        O.say('');
        return;
      }
      O.j++;
      O.say(`${O.j} / ${n}`);
      if (O.j >= n) kazan(O, i < 3 ? 'Kristal seninle söyledi! Son sesi aklında tut...' : 'Dördüncü ses de uyandı!');
    };
    O.kare = dt => {
      if ((yak -= dt) <= 0) for (const e of K) e.classList.remove('on');
      if (O.son) return void (O.t > O.son && O.bitir(true));
      if (O.f !== 'dinle' || (t -= dt) > 0) return;
      if (O.j < n) {
        cal(E[O.j++]);
        t = O.m(0.85, 0.62, 0.52);
      } else {
        O.f = 'sen';
        O.j = 0;
        O.yaz('Şimdi sıra sende!', 'i');
        O.say(`0 / ${n}`);
      }
    };
  });
// ---------------------------------------------------------------- kervan çanı
export const canSalla = i =>
  masa(
    { k: 'can', ad: 'Çanı Uyandır', ic: 'nota', dugme: 'Vur', dIc: 'nota', nasil: 'Tokmak altın yaya gelince dokun. Üst üste tutturursan çan sesini hatırlar.' },
    O => {
      const n = Math.round(O.m(3, 4, 5)) + (i > 1 ? 1 : 0),
        yayD = (a, w) => {
          const p = q => `${(200 + S(q) * 132).toFixed(1)} ${(34 + C(q) * 132).toFixed(1)}`;
          return `M${p(a - w)} A132 132 0 0 0 ${p(a + w)}`;
        },
        hed = sv('path', { fill: 'none', stroke: '#ffd15c', 'stroke-width': 18, 'stroke-linecap': 'round' }),
        tok = sv(
          'g',
          {},
          sv('path', { d: 'M0 0 V118', stroke: '#8d5d34', 'stroke-width': 6 }),
          sv('circle', { cy: 132, r: 15, fill: '#e2a03a', stroke: '#8a5a1e', 'stroke-width': 4 }),
          sv('circle', { cx: -4, cy: 127, r: 4, fill: '#ffe9a8' }),
        ),
        can = sv(
          'g',
          {},
          sv('path', { d: 'M-46 62 Q-40 52 -36 24 Q-30 -10 0 -10 Q30 -10 36 24 Q40 52 46 62 Z', fill: '#d8963a', stroke: '#8a5a1e', 'stroke-width': 4 }),
          sv('path', { d: 'M-22 8 Q-26 30 -30 50', fill: 'none', stroke: '#ffe2a0', 'stroke-width': 6, 'stroke-linecap': 'round' }),
          sv('path', { d: 'M-38 36 H38', stroke: '#b3382c', 'stroke-width': 6 }),
        );
      const nok = Array.from({ length: n }, (_, k) => sv('circle', { cx: 200 + (k - (n - 1) / 2) * 24, cy: 206, r: 7, fill: 'rgba(255,255,255,.25)' }));
      O.sahne(
        sv(
          'svg',
          { viewBox: '0 0 400 220' },
          sv('rect', { width: 400, height: 220, rx: 18, fill: '#4b3a5e' }),
          sv('path', { d: yayD(0, 1.02), fill: 'none', stroke: 'rgba(255,255,255,.16)', 'stroke-width': 18, 'stroke-linecap': 'round' }),
          hed,
          sv('g', { transform: 'translate(200 34)' }, tok, can),
          nok,
        ),
      );
      Object.assign(O, { a: 0, h: 0.5, w: O.m(0.24, 0.155, 0.13), v: 0, son: 0, f: 0 });
      let kilit = 0.4;
      const yeni = () => {
        const e = O.h;
        do O.h = (O.rnd() * 2 - 1) * 0.72;
        while (Math.abs(O.h - e) < 0.35);
        O.w = O.m(0.24, 0.155, 0.13) * (1 - O.v * 0.05);
        hed.setAttribute('d', yayD(O.h, O.w));
      };
      yeni();
      O.bas = () => {
        if (O.son || kilit > 0) return;
        kilit = 0.28;
        if (Math.abs(O.a - O.h) < O.w + 0.045) {
          O.v++;
          sfx('nota' + ((O.v - 1) % 4));
          can.setAttribute('class', '');
          void can.getBoundingClientRect();
          can.setAttribute('class', 'cin');
          if (O.v >= n) {
            for (const e of nok) e.setAttribute('fill', '#ffd15c');
            return kazan(O, 'Çan sesini hatırladı!');
          }
          O.yaz(['Güzel!', 'Bir daha!', 'Tam üstüne!'][O.v % 3], 'i');
          yeni();
        } else {
          O.v = Math.max(0, O.v - 1);
          O.yum += 0.5;
          sfx('hayir');
          O.yaz(O.a < O.h === C(O.f) > 0 ? 'Biraz erken vurdun.' : 'Biraz geç kaldın.', 'k');
        }
        nok.forEach((e, k) => e.setAttribute('fill', k < O.v ? '#ffd15c' : 'rgba(255,255,255,.25)'));
      };
      O.kare = dt => {
        kilit -= dt;
        if (O.son) return void (O.t > O.son && O.bitir(true));
        O.f += dt * O.m(1.7, 2.35, 2.7) * (1 + O.v * 0.07);
        O.a = S(O.f) * 0.98;
        tok.setAttribute('transform', `rotate(${((-O.a * 180) / PI).toFixed(2)})`);
      };
    },
  );
