// Sahnelerin içindeki küçük oyunlar: çay doldurma, ninni notaları, eşleştirme, sıralama, ayıklama, harf dizme, uyanık kalma.
// Hepsi söz (Promise) döndürür: yapılan yanlış sayısı. Kaybetmek yoktur; yanlışta usulca yeniden denenir.
import { SET, buzz } from './state.js';
import { btn, h, html, icon, root } from '../ui/dom.js';
import { GEC, gecDur } from '../ui/hud.js';
import { sfx } from '../audio.js';
import { G, wait } from '../core.js';
/** her karede çağrılacak işler (sahne.js eklentisi yürütür) */
export const KARE = new Set();
const karistir = a => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
};
/** ortak kabuk. coz(): denemelerde oyunu doğru çözer; yardim: iki yanlıştan sonra çıkan kolaylık */
function kabuk(ad, o, govde, coz) {
  const y = btn('soft sm', 'Yardım et', () => coz()),
    el = h('div', 'uoy uoy-' + ad, h('div', 'uob', h('b', '', o.baslik || ''), o.ipucu ? h('span', '', o.ipucu) : null), govde, h('div', 'uoyr', y));
  y.classList.add('hide');
  root().append(el);
  const K = {
    el,
    yanlis: 0,
    hata() {
      K.yanlis++;
      sfx('hayir');
      buzz(25);
      if (K.yanlis >= 2) y.classList.remove('hide');
    },
    yaz(t) {
      const s = el.querySelector('.uob span');
      if (s) s.textContent = t;
    },
    async bitir(res) {
      window.__mini = null;
      KARE.delete(K.kare);
      y.classList.add('hide');
      await wait(0.45);
      el.remove();
      res(K.yanlis);
    },
  };
  window.__mini = { ad, coz };
  return K;
}
/** oyuncu sahneden çıkıyorsa oyun hiç açılmaz */
const atla = () => {
  if (GEC.v > 1) return true;
  gecDur();
  return false;
};
// ---------- çay doldurma ----------
/** o: { baslik, ipucu, n: bardak sayısı, dem: dem payı da sorulsun } */
export function doldur(o = {}) {
  if (atla()) return Promise.resolve(0);
  return new Promise(res => {
    const N = o.n || 2,
      H = 0.8,
      T = 0.085,
      B = [],
      govde = h('div', 'cayd');
    let i = 0,
      bas = false,
      son = false;
    for (let k = 0; k < N; k++) {
      const e = html(
        'cayb',
        `<svg viewBox="0 0 100 170"><defs><clipPath id="cb${k}"><path d="M22 12 C24 50 38 62 38 84 C38 106 26 118 30 146 L70 146 C74 118 62 106 62 84 C62 62 76 50 78 12 Z"/></clipPath></defs><ellipse cx="50" cy="154" rx="46" ry="9" fill="#fff" stroke="#d9bd88" stroke-width="3"/><g clip-path="url(#cb${k})"><rect x="10" y="8" width="80" height="140" fill="#eafafa" opacity=".6"/><rect class="s" x="10" y="146" width="80" height="0" fill="#c2401f"/><rect class="s2" x="10" y="146" width="80" height="4" fill="#e9824f"/></g><path d="M22 12 C24 50 38 62 38 84 C38 106 26 118 30 146 L70 146 C74 118 62 106 62 84 C62 62 76 50 78 12" fill="none" stroke="#8fb9c0" stroke-width="3.500"/><path d="M12 ${146 - 134 * H}h12M76 ${146 - 134 * H}h12" stroke="#ec6a4c" stroke-width="4" stroke-linecap="round"/></svg>`,
      );
      B.push({ e, v: 0, s: e.querySelector('.s'), s2: e.querySelector('.s2') });
      govde.append(e);
    }
    const dk = h('div', 'cayt touch', icon('cay'), h('b', '', 'Basılı tut'));
    govde.append(dk);
    const ciz = b => {
        const y = 134 * Math.min(1, b.v);
        b.s.setAttribute('y', 146 - y);
        b.s.setAttribute('height', y);
        b.s2.setAttribute('y', 146 - y - 2);
      },
      isaret = () => B.forEach((b, k) => b.e.classList.toggle('on', k === i && !son));
    const K = kabuk('cay', { baslik: o.baslik || 'Çayı doldur', ipucu: o.ipucu || 'Basılı tut, çizgiye gelince bırak.' }, govde, () => {
      if (son) return;
      for (; i < N; i++) {
        B[i].v = H;
        ciz(B[i]);
      }
      tamam();
    });
    const tamam = () => {
      son = true;
      isaret();
      sfx('isilti');
      off();
      K.bitir(res);
    };
    const ac = e => {
        e?.preventDefault?.();
        e?.stopPropagation?.();
        if (son || bas) return;
        bas = true;
        dk.classList.add('dn');
        sfx('su');
      },
      birak = () => {
        if (!bas || son) return;
        bas = false;
        dk.classList.remove('dn');
        const b = B[i];
        if (b.v < H - T) return;
        if (b.v > H + T) {
          b.v = 0;
          b.e.classList.add('tas');
          setTimeout(() => b.e.classList.remove('tas'), 500);
          ciz(b);
          K.hata();
          K.yaz('Taştı! Tabağı silip yeniden doldur.');
          return;
        }
        sfx('nota' + (i % 4));
        b.e.classList.add('ok');
        i++;
        K.yaz(i < N ? o.ara || 'Şimdi öteki bardak.' : 'Tam kıvamında.');
        isaret();
        if (i >= N) tamam();
      };
    const kd = e => {
      if (e.key !== ' ' && e.key !== 'e' && e.key !== 'Enter') return;
      if (e.type === 'keydown') {
        if (!e.repeat) ac(e);
      } else birak();
    };
    dk.addEventListener('pointerdown', ac);
    addEventListener('pointerup', birak);
    addEventListener('pointercancel', birak);
    addEventListener('keydown', kd);
    addEventListener('keyup', kd);
    const off = () => {
      removeEventListener('pointerup', birak);
      removeEventListener('pointercancel', birak);
      removeEventListener('keydown', kd);
      removeEventListener('keyup', kd);
    };
    K.kare = dt => {
      if (!bas || son) return;
      const b = B[i];
      b.v += dt * (o.hiz || 0.42);
      if (SET.oto && b.v >= H) {
        birak();
        return;
      }
      if (b.v > 1.02) birak();
      else ciz(b);
    };
    KARE.add(K.kare);
    isaret();
  });
}
// ---------- ninni notaları ----------
const NOTA = [
  ['#6fc8ef', 'Mavi'],
  ['#ff8fd0', 'Pembe'],
  ['#ffd15c', 'Sarı'],
  ['#8fdc8a', 'Yeşil'],
];
/** o: { baslik, dizi: [nota...], dize: ['her turda söylenen söz'], tur: [2,3,4] kaçar nota } */
export function ezgi(o) {
  if (atla()) return Promise.resolve(0);
  return new Promise(res => {
    const D = o.dizi,
      tur = o.tur || [2, 3, D.length],
      govde = h('div', 'ezg'),
      soz = h('p', 'ezs', ''),
      T = NOTA.map(([c, n], i) => {
        const e = h('div', 'ezn touch', h('i'), h('small', '', i + 1));
        e.style.setProperty('--n', c);
        e.setAttribute('aria-label', n);
        e.addEventListener('pointerdown', x => {
          x.stopPropagation();
          vur(i);
        });
        return e;
      });
    govde.append(soz, h('div', 'ezt', T));
    let t = 0,
      k = 0,
      dinle = true,
      bit = false;
    const K = kabuk('ezgi', { baslik: o.baslik || 'Ninniyi hatırla', ipucu: 'Önce dinle, sonra aynı taşlara sırayla dokun.' }, govde, () => {
      if (bit) return;
      t = tur.length;
      son();
    });
    const yak = i => {
        sfx('nota' + i);
        T[i].classList.remove('yan');
        void T[i].offsetWidth;
        T[i].classList.add('yan');
      },
      cal = async () => {
        dinle = true;
        govde.classList.add('dinle');
        K.yaz('Dinle...');
        await wait(0.5);
        for (let i = 0; i < tur[t] && !bit; i++) {
          yak(D[i]);
          await wait(0.52);
        }
        if (bit) return;
        dinle = false;
        k = 0;
        govde.classList.remove('dinle');
        K.yaz('Şimdi sen.');
      },
      son = () => {
        bit = true;
        removeEventListener('keydown', kd);
        soz.textContent = (o.dize || []).join(' ');
        sfx('isilti');
        K.bitir(res);
      },
      vur = i => {
        if (dinle || bit) return;
        yak(i);
        if (i !== D[k]) {
          K.hata();
          dinle = true;
          wait(0.6).then(cal);
          return;
        }
        if (++k < tur[t]) return;
        soz.textContent = o.dize?.[t] || '';
        t++;
        dinle = true;
        if (t >= tur.length) wait(0.7).then(son);
        else wait(1.1).then(cal);
      },
      kd = e => {
        if (!e.repeat && e.key >= '1' && e.key <= '4') vur(+e.key - 1);
      };
    addEventListener('keydown', kd);
    window.__mini.vur = vur;
    window.__mini.sira = () => (dinle || bit ? -1 : D[k]);
    cal();
  });
}
// ---------- eşleştirme ----------
/** o: { baslik, ipucu, sol: [metin], sag: [metin] (aynı sıradaki eşidir) } */
export function esle(o) {
  if (atla()) return Promise.resolve(0);
  return new Promise(res => {
    const govde = h('div', 'esl');
    let sec = -1,
      n = 0;
    const kart = (t, c, f) => {
        const e = h('div', 'esk touch ' + c, t);
        e.addEventListener('pointerdown', x => {
          x.stopPropagation();
          f();
        });
        return e;
      },
      A = o.sol.map((t, i) =>
        kart(t, 'a', () => {
          if (A[i].classList.contains('ok')) return;
          sec = i;
          sfx('tik');
          A.forEach((e, k) => e.classList.toggle('sel', k === i));
        }),
      ),
      B = o.sag.map((t, i) => kart(t, 'b', () => dene(i)));
    const K = kabuk('esle', { baslik: o.baslik, ipucu: o.ipucu || 'Önce soldakine, sonra eşine dokun.' }, govde, () => {
        o.sol.forEach((_, i) => {
          if (!A[i].classList.contains('ok')) {
            sec = i;
            dene(i);
          }
        });
      }),
      dene = i => {
        if (B[i].classList.contains('ok')) return;
        if (sec < 0) {
          K.yaz('Önce soldan birini seç.');
          return;
        }
        if (i !== sec) {
          K.hata();
          for (const e of [A[sec], B[i]]) {
            e.classList.add('no');
            setTimeout(() => e.classList.remove('no'), 420);
          }
          return;
        }
        sfx('nota' + (n % 4));
        A[i].classList.remove('sel');
        A[i].classList.add('ok');
        B[i].classList.add('ok');
        o.olunca?.(i);
        sec = -1;
        if (++n === A.length) {
          sfx('isilti');
          K.bitir(res);
        }
      };
    govde.append(h('div', 'esc', karistir(A)), h('div', 'esc', karistir(B)));
  });
}
// ---------- sıralama ----------
/** o: { baslik, ipucu, parca: [doğru sırada metinler], alt } dokundukça cümle kurulur */
export function sirala(o) {
  if (atla()) return Promise.resolve(0);
  return new Promise(res => {
    let k = 0;
    const yazi = h('p', 'sry', ''),
      T = o.parca.map((t, i) => {
        const e = h('div', 'esk touch', t);
        e.addEventListener('pointerdown', x => {
          x.stopPropagation();
          dene(i);
        });
        return e;
      }),
      dene = i => {
        if (T[i].classList.contains('ok')) return;
        if (o.parca[i] !== o.parca[k]) {
          K.hata();
          T[i].classList.add('no');
          setTimeout(() => T[i].classList.remove('no'), 420);
          return;
        }
        T[i].classList.add('ok');
        sfx('nota' + (k % 4));
        yazi.textContent = o.parca.slice(0, k + 1).join(o.ara ?? ' ');
        if (++k === o.parca.length) {
          sfx('isilti');
          K.bitir(res);
        }
      },
      K = kabuk('sirala', { baslik: o.baslik, ipucu: o.ipucu || 'Parçalara doğru sırayla dokun.' }, h('div', 'srl', yazi, h('div', 'srk', karistir(T))), () => {
        for (let i = 0; i < T.length; i++) if (!T[i].classList.contains('ok')) dene(i);
      });
  });
}
// ---------- ayıklama ----------
/** o: { baslik, ipucu, sol, sag: düğme yazıları, kart: [{ t, alt, y: 0 sol | 1 sağ, not }] } */
export function ayikla(o) {
  if (atla()) return Promise.resolve(0);
  return new Promise(res => {
    let k = 0,
      kilit = false;
    const yer = h('div', 'ayk'),
      ciz = () => {
        const c = o.kart[k];
        yer.replaceChildren(h('div', 'ayz', h('small', '', c.alt || ''), h('b', '', c.t), h('i', '', `${k + 1} / ${o.kart.length}`)));
      },
      koy = async y => {
        if (kilit) return;
        const c = o.kart[k];
        kilit = true;
        if (c.y !== y) {
          K.hata();
          yer.firstChild.classList.add('no');
          if (c.not) K.yaz(c.not);
          await wait(0.5);
          yer.firstChild?.classList.remove('no');
          kilit = false;
          return;
        }
        sfx('nota' + (k % 4));
        yer.firstChild.classList.add(y ? 'sag' : 'sol');
        await wait(0.3);
        k++;
        kilit = false;
        if (k >= o.kart.length) {
          yer.replaceChildren();
          sfx('isilti');
          K.bitir(res);
        } else ciz();
      },
      K = kabuk(
        'ayikla',
        { baslik: o.baslik, ipucu: o.ipucu },
        h(
          'div',
          'ayg',
          btn('soft', o.sol, () => koy(0)),
          yer,
          btn('', o.sag, () => koy(1)),
        ),
        async () => {
          while (k < o.kart.length && window.__mini) {
            await koy(o.kart[k].y);
            await wait(0.05);
          }
        },
      );
    ciz();
  });
}
// ---------- harf dizme ----------
/** o: { baslik, ipucu, harf: ['V','E','F','A'], renk } harfler sürüklenir ya da sırayla dokunulur */
export function harfDiz(o) {
  if (atla()) return Promise.resolve(0);
  return new Promise(res => {
    const N = o.harf.length,
      Y = o.harf.map((_, i) => {
        const e = h('div', 'hfy');
        e.dataset.i = i;
        return e;
      }),
      dolu = Array(N).fill(false),
      saha = h('div', 'hfs'),
      govde = h('div', 'hfd', saha, h('div', 'hfr', Y));
    let biten = 0;
    const K = kabuk('harf', { baslik: o.baslik, ipucu: o.ipucu || 'Harfleri yerlerine sürükle.' }, govde, () => H.forEach((x, i) => !x.ok && yerles(x, i))),
      yerles = (x, j) => {
        x.ok = true;
        dolu[j] = true;
        x.e.classList.add('ok');
        x.e.classList.remove('tut');
        const a = Y[j].getBoundingClientRect(),
          b = saha.getBoundingClientRect();
        x.e.style.left = a.left + a.width / 2 - b.left + 'px';
        x.e.style.top = a.top + a.height / 2 - b.top + 'px';
        Y[j].classList.add('ok');
        sfx('nota' + (j % 4));
        biten++;
        o.olunca?.(j, biten);
        if (biten === N) {
          sfx('isilti');
          K.bitir(res);
        }
      },
      H = o.harf.map((t, i) => {
        const e = h('div', 'hfh touch', t),
          x = { e, i, ok: false };
        return x;
      }),
      yer = karistir(H.map((_, i) => i));
    H.forEach((x, i) => {
      const X = 14 + (72 / Math.max(1, N - 1)) * yer[i],
        Yy = 26 + (yer[i] % 2) * 30,
        ev = () => {
          x.e.style.left = X + '%';
          x.e.style.top = Yy + '%';
        };
      ev();
      x.e.style.setProperty('--g', `${-0.4 * yer[i]}s`);
      saha.append(x.e);
      let p = null;
      x.e.addEventListener('pointerdown', q => {
        q.stopPropagation();
        if (x.ok) return;
        p = { x: q.clientX, y: q.clientY, t: G.t, oy: 0 };
        x.e.setPointerCapture?.(q.pointerId);
        x.e.classList.add('tut');
        sfx('tik');
      });
      x.e.addEventListener('pointermove', q => {
        if (!p || x.ok) return;
        const b = saha.getBoundingClientRect();
        p.oy = Math.max(p.oy, Math.hypot(q.clientX - p.x, q.clientY - p.y));
        x.e.style.left = q.clientX - b.left + 'px';
        x.e.style.top = q.clientY - b.top + 'px';
      });
      const birak = q => {
        if (!p || x.ok) return;
        const dokun = p.oy < 8;
        p = null;
        x.e.classList.remove('tut');
        // dokunuş: sıradaki boş yere; sürükleme: üstüne bırakılan yere
        let j = -1;
        if (dokun) j = dolu.indexOf(false);
        else
          Y.forEach((y, k) => {
            const a = y.getBoundingClientRect(),
              m = a.width * 0.35;
            if (q.clientX > a.left - m && q.clientX < a.right + m && q.clientY > a.top - m && q.clientY < a.bottom + m) j = k;
          });
        if (j >= 0 && !dolu[j] && o.harf[j] === x.e.textContent) {
          yerles(x, j);
          return;
        }
        if (j >= 0) {
          K.hata();
          if (o.yanlis) K.yaz(o.yanlis);
        }
        ev();
      };
      x.e.addEventListener('pointerup', birak);
      x.e.addEventListener('pointercancel', birak);
    });
  });
}
// ---------- uyanık kalma ----------
/** göz kapakları ağırlaşır; her dokunuş biraz aralar. o: { sure, ipucu, soz: ['sırayla görünen iç ses'] } */
export function uyanik(o = {}) {
  if (atla()) return Promise.resolve(0);
  return new Promise(res => {
    const S = o.sure || 12,
      ust = h('div', 'gk u'),
      alt = h('div', 'gk a'),
      yazi = h('p', 'gks', ''),
      yol = h('i'),
      el = h('div', 'gkp touch', ust, alt, yazi, h('div', 'gkc', yol), h('small', '', o.ipucu || o.ipucu || 'Uyuma! Gözlerin kapanırken ekrana dokun.'));
    root().append(el);
    let t = 0,
      k = 0.15,
      n = 0,
      bit = false,
      q = -1;
    const kare = dt => {
        if (bit) return;
        t += dt;
        k = Math.min(1, k + dt * (0.16 + 0.17 * (t / S)));
        if (k >= 1) {
          k = 0.55;
          n++;
          buzz(40);
          sfx('kalp');
        }
        if (SET.oto && k > 0.7) k = 0.2;
        ust.style.height = alt.style.height = 6 + k * 46 + '%';
        yol.style.width = Math.min(100, (t / S) * 100) + '%';
        const j = Math.min((o.soz || []).length - 1, ((t / S) * (o.soz || []).length) | 0);
        if (j !== q && j >= 0) {
          q = j;
          yazi.textContent = o.soz[j];
          yazi.classList.remove('gel');
          void yazi.offsetWidth;
          yazi.classList.add('gel');
        }
        if (t >= S) son();
      },
      bas = e => {
        e?.stopPropagation?.();
        k = Math.max(0.05, k - 0.34);
        sfx('tik');
      },
      kd = e => {
        if (!e.repeat && (e.key === ' ' || e.key === 'e' || e.key === 'Enter')) bas();
      },
      son = () => {
        if (bit) return;
        bit = true;
        KARE.delete(kare);
        removeEventListener('keydown', kd);
        window.__mini = null;
        el.remove();
        res(n);
      };
    el.addEventListener('pointerdown', bas);
    addEventListener('keydown', kd);
    window.__mini = { ad: 'uyanik', coz: son, bas };
    KARE.add(kare);
  });
}
