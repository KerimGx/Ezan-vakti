// Gezinti göstergeleri, dokunmatik kontrol, konuşma ve bildirimler
import { h, html, root, pause, icon, itIcon, pic, tap, btn, show, fmt } from './dom.js';
import { S, SET, lead } from '../game/state.js';
import { stats } from '../game/rules.js';
import { ITEMS } from '../data/items.js';
import { sfx, sfxYa } from '../audio.js';
import { G } from '../core.js';
import { simdiki, sonraki, kildi, saatYaz } from '../game/vakit.js';
let F = null;
export async function fade(on, white) {
  if (!F) {
    F = h('div', 'fade');
    root().parentNode.append(F);
  }
  F.classList.toggle('white', !!white);
  F.classList.toggle('on', !!on);
  await pause(window.__manual ? 30 : on ? 420 : 200);
}
let TB = null;
export const toastSil = () => {
  TB?.replaceChildren();
  document.querySelectorAll('.zone').forEach(b => b.remove());
};
/** bildirimler görev kartının ve bölge adının altından başlar */
const bildirimYeri = () => {
  if (!TB || !TB.isConnected) return;
  let t = 0;
  for (const e of document.querySelectorAll('.hud:not(.hide) .quest, .zone:not(.oda)')) {
    if (e.classList.contains('zone')) t = Math.max(t, e.offsetTop + e.offsetHeight + 8);
    else if (e.offsetHeight) t = Math.max(t, e.getBoundingClientRect().bottom + 5);
  }
  TB.style.top = t ? Math.round(Math.min(t, innerHeight * 0.62)) + 'px' : '';
};
export function toast(t, ic, s = 'esya') {
  if (!TB || !TB.isConnected) root().append((TB = h('div', 'toasts')));
  const e = h('div', 'toast', ic, h('span', '', t));
  TB.append(e);
  bildirimYeri();
  s && sfx(s);
  setTimeout(() => e.remove(), 2800);
}
export const itemToast = (id, n = 1) => toast(`${ITEMS[id].n}${n > 1 ? ' ×' + n : ''} aldın!`, itIcon(ITEMS[id]));
export function banner(a, b, oda) {
  for (const x of document.querySelectorAll('.zone')) x.remove();
  const e = h('div', oda ? 'zone oda' : 'zone', h('h1', '', a), h('p', '', b));
  root().append(e);
  bildirimYeri();
  setTimeout(() => {
    e.remove();
    bildirimYeri();
  }, 3600);
}
// ---- girdi ----
export const IN = { x: 0, y: 0, yaw: 0, pitch: 0, on: false, drag: 0, act: false };
export class Hud {
  constructor(o) {
    this.o = o;
    this.lead = h('div', 'lead', (this.lp = h('div', '')), (this.ls = html('', '')), (this.ll = h('b', '')));
    this.q = tap(
      h(
        'div',
        'quest touch',
        h('div', 'qg', (this.qs = h('small', '', '')), (this.qt = h('span', 'qt')), h('div', 'qd', (this.qk = h('span', 'qk')), (this.qu = h('span', 'qu')))),
        h('div', 'qok', icon('ok')),
      ),
      () => {
        if (!o.busy()) o.gorev?.();
      },
    );
    this.izk = tap(h('div', 'key touch izk', icon('iz')), () => {
      if (!o.busy()) o.iz?.();
    });
    this.purse = h('div', 'purse', icon('akce'), (this.pt = h('span', '')));
    ((this.vk = tap(h('div', 'vkt touch', (this.vi = h('span', '')), (this.vs = h('b', '')), (this.vn = h('small', ''))), () => o.vakit())),
      (this.mk = tap(h('div', 'key touch', icon('menu')), () => o.menu())),
      (this.hk = tap(h('div', 'key touch', icon('harita')), () => o.menu('harita'))));
    this.dk = tap(h('div', 'key touch dst2 yok', icon('dost'), h('i')), () => {
      if (!o.busy()) o.dost?.();
    });
    this.act = h('div', 'act touch none', (this.ai = h('span', '')), (this.at = h('span', '')));
    this.act.addEventListener('pointerdown', e => {
      e.stopPropagation();
      this.act.classList.add('dn');
      if (!o.busy()) o.action();
    });
    for (const x of ['pointerup', 'pointerleave', 'pointercancel']) this.act.addEventListener(x, () => this.act.classList.remove('dn'));
    this.joy = h('div', 'joy idle', (this.jk = h('i')));
    this.arrow = html(
      'arrow',
      '<svg viewBox="0 0 40 40"><path d="M20 3l13 27-13-7-13 7z" fill="#ffd76f" stroke="#2b2142" stroke-width="3" stroke-linejoin="round"/></svg>',
    );
    this.q.prepend(this.arrow);
    this.el = h(
      'div',
      'hud',
      h('div', 'tl', this.lead, this.q, this.izk),
      h('div', 'tr', h('div', 'trs', this.vk, this.purse), this.dk, this.hk, this.mk),
      this.joy,
      this.act,
    );
    this.pad = h('div', 'pad touch');
    // kart bir satır uzayınca ekrandaki bildirim de aşağı kayar
    if (window.ResizeObserver) new ResizeObserver(() => TB?.childElementCount && bildirimYeri()).observe(this.q);
    root().append(this.pad, this.el);
    this.home();
    this.input();
    this.refresh();
  }
  home() {
    const u = parseFloat(getComputedStyle(document.documentElement).fontSize);
    this.jx = u * 8.2;
    this.jy = innerHeight - u * 7.2;
    if (SET.sol) this.jx = innerWidth - this.jx;
    this.joy.style.left = this.jx + 'px';
    this.joy.style.top = this.jy + 'px';
    this.el.classList.toggle('sol', !!SET.sol);
  }
  input() {
    const P = this.pad,
      T = new Map();
    let j = null;
    const R = () => parseFloat(getComputedStyle(document.documentElement).fontSize) * 3.4;
    const half = x => (SET.sol ? x > innerWidth * 0.55 : x < innerWidth * 0.45);
    P.addEventListener('pointerdown', e => {
      P.setPointerCapture?.(e.pointerId);
      if (j === null && half(e.clientX)) {
        j = e.pointerId;
        this.jx = e.clientX;
        this.jy = e.clientY;
        this.joy.style.left = this.jx + 'px';
        this.joy.style.top = this.jy + 'px';
        this.joy.classList.remove('idle');
        IN.on = true;
      } else T.set(e.pointerId, [e.clientX, e.clientY]);
    });
    P.addEventListener('pointermove', e => {
      if (e.pointerId === j) {
        const r = R();
        let dx = (e.clientX - this.jx) / r,
          dy = (e.clientY - this.jy) / r;
        const l = Math.hypot(dx, dy);
        if (l > 1) {
          dx /= l;
          dy /= l;
        }
        this.jk.style.transform = `translate(${dx * r}px,${dy * r}px)`;
        const d = Math.hypot(dx, dy);
        IN.x = d < 0.12 ? 0 : dx;
        IN.y = d < 0.12 ? 0 : dy;
      } else if (T.has(e.pointerId)) {
        const q = T.get(e.pointerId);
        IN.yaw -= (e.clientX - q[0]) * 0.0058;
        IN.pitch += (e.clientY - q[1]) * 0.0036;
        IN.drag = G.t;
        q[0] = e.clientX;
        q[1] = e.clientY;
      }
    });
    const up = e => {
      if (e.pointerId === j) {
        j = null;
        this.stop();
      }
      T.delete(e.pointerId);
    };
    P.addEventListener('pointerup', up);
    P.addEventListener('pointercancel', up);
    this.stop = () => {
      IN.x = IN.y = 0;
      IN.on = false;
      this.jk.style.transform = '';
      this.joy.classList.add('idle');
      j = null;
      this.home();
    };
    const K = {};
    this.kd = e => {
      K[e.key.toLowerCase()] = e.type === 'keydown';
      const x = (K.d || K.arrowright ? 1 : 0) - (K.a || K.arrowleft ? 1 : 0),
        y = (K.s || K.arrowdown ? 1 : 0) - (K.w || K.arrowup ? 1 : 0),
        l = Math.hypot(x, y) || 1;
      if (j === null) {
        IN.x = x / l;
        IN.y = y / l;
      }
      if (e.type === 'keydown' && !e.repeat && (e.key === ' ' || e.key === 'e' || e.key === 'Enter') && !this.o.busy()) this.o.action();
      if (e.type === 'keydown' && !e.repeat && (e.key === 't' || e.key === 'T') && !this.o.busy() && !/INPUT|TEXTAREA/.test(e.target?.tagName)) this.o.iz?.();
    };
    addEventListener('keydown', this.kd);
    addEventListener('keyup', this.kd);
    addEventListener('blur', () => {
      for (const k in K) K[k] = false;
      if (j === null) IN.x = IN.y = 0;
    });
  }
  refresh() {
    const c = lead();
    if (c) {
      this.lp.replaceChildren(pic(c.sp, 'disc', { sh: c.sh }));
      const k = c.hp / stats(c).can;
      this.ls.innerHTML = `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="#1f1636" stroke-opacity=".55" stroke-width="7"/><circle cx="50" cy="50" r="46" fill="none" stroke="${k < 0.22 ? '#f0533f' : k < 0.5 ? '#f5b83d' : '#63cf6d'}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${289 * k} 400"/></svg>`;
      this.ll.textContent = c.lv;
    }
    show(this.lead, !!c);
    this.pt.textContent = fmt(S.money);
    show(this.vk, !!S.fl?.starter);
    this.vakit();
  }
  /** saat ve vakit göstergesi */
  vakit() {
    if (!S.nam) return;
    const v = simdiki(),
      k = v && kildi(v),
      q = v || sonraki(),
      key = saatYaz() + q.id + (v ? 1 : 0) + (k ? 1 : 0);
    if (this.vkk === key) return;
    this.vkk = key;
    this.vi.replaceChildren(icon(k ? 'ok' : q.ic));
    this.vi.style.color = k ? '#8be08a' : q.c;
    this.vs.textContent = saatYaz();
    this.vn.textContent = v ? q.n : '› ' + q.n;
    this.vk.classList.toggle('su', !!v && !k);
    this.vk.classList.toggle('bk', !v);
  }
  /** görev kartı. o: { t, s, k, tur, id }. Adım değişince önce onay, sonra yeni adım; ilerleme artınca kart parlar */
  quest(o) {
    if (this.el.classList.contains('hide') && this.qo) {
      this.qb = o;
      return;
    }
    const e = this.qo,
      key = q => `${q.s}|${q.t}`.replace(/\d+/g, '#');
    this.qo = o;
    if (!e || (e.tur === o.tur && e.id === o.id && key(e) === key(o))) {
      if (!this.qz) this.qyaz();
      if (e?.k && o.k && o.k[0] > e.k[0]) this.qpar('art', 'gorev_adim');
      return;
    }
    if (e.tur !== o.tur || e.id !== o.id) {
      clearTimeout(this.qz);
      this.qz = 0;
      this.qyaz();
      this.qpar('yeni');
      return;
    }
    clearTimeout(this.qz);
    this.qpar('oldu', 'gorev_adim');
    this.qz = setTimeout(() => {
      this.qz = 0;
      this.qyaz();
      this.qpar('yeni');
    }, 950);
  }
  /** kartın içini yazar */
  qyaz() {
    const o = this.qo,
      k = o.k;
    this.qs.textContent = o.s || 'Görev';
    this.qt.textContent = (o.t || '').replace(/\s*\(\d+\s*\/\s*\d+[^)]*\)/, '');
    this.qk.replaceChildren(...(!k ? [] : k[1] <= 6 ? Array.from({ length: k[1] }, (_, i) => h('i', i < k[0] ? 'on' : '')) : [`${k[0]}/${k[1]}`]));
    this.q.dataset.tur = o.tur || 'ana';
    show(this.q, !!o.t);
    show(this.izk, !!o.t);
  }
  /** kartı canlandırır: oldu (onay), yeni (büyüyüp oturur), art (parlar) */
  qpar(c, ses) {
    this.q.classList.remove('oldu', 'yeni', 'art');
    void this.q.offsetWidth;
    this.q.classList.add(c);
    if (ses) sfxYa(ses, 'gorev');
  }
  uzaklik(t) {
    if (this.qut !== t) this.qu.textContent = this.qut = t;
  }
  point(a) {
    a = a == null ? null : Math.round(a * 50) / 50;
    if (a === this.pa) return;
    if ((a == null) !== (this.pa == null)) this.arrow.style.opacity = a == null ? 0 : 1;
    this.pa = a;
    if (a != null) this.arrow.style.transform = `rotate(${a}rad)`;
  }
  setAct(o) {
    if (this.cur === o) return;
    this.cur = o;
    this.act.classList.toggle('none', !o);
    if (o) {
      this.ai.replaceChildren(icon(o.ic || 'el'));
      this.at.textContent = o.t || 'Bak';
    }
  }
  /** yürüyüş modu: yalnız yön çubuğu görünür */
  yuru(v) {
    this.el.classList.toggle('yuruyor', !!v);
    this.el.classList.toggle('hide', !v);
    this.pad.classList.toggle('hide', !v);
    if (!v) this.stop();
    IN.yaw = IN.pitch = 0;
  }
  visible(v) {
    this.el.classList.remove('yuruyor');
    this.el.classList.toggle('hide', !v);
    if (TB?.childElementCount) bildirimYeri();
    this.pad.classList.toggle('hide', !v);
    if (!v) this.stop();
    else if (this.qb) {
      const o = this.qb;
      this.qb = null;
      this.quest(o);
    }
  }
}
// ---- konuşma ----
/** hızlı geçme. 1: bir sonraki seçime, oyuna, düelloya ya da yeni gelen kişiye dek satırları atla; 2: sahneyi bütünüyle bitir. bos: son atlanan satırdan bu yana geçen süre */
export const GEC = { v: 0, bos: 0 };
export const gecKur = v => {
  GEC.v = v;
  GEC.bos = 0;
  G.atla = v > 1 ? 40 : v ? 5 : 1;
};
/** oyuncunun karar vereceği yere gelindi: atlamayı durdur (sahneden çıkılıyorsa durmaz) */
export const gecDur = () => {
  if (GEC.v === 1) gecKur(0);
};
/** her kare: epeydir atlanacak satır gelmediyse atlama biter; unutulup açık kalmaz */
export const gecKare = dt => {
  if (GEC.v === 1 && (GEC.bos += dt) > 3) gecKur(0);
};
let D = null;
export function closeDialog() {
  D?.el.remove();
  D = null;
}
/** who: { n, m, pt } kişi · { anlat: 1 } anlatıcı · null düz bilgi. who.sil: yüzü ve adı silik, who.solgun: hatıradaki solgun yüz */
export function say(who, text, o = {}) {
  if (GEC.v) {
    GEC.bos = 0;
    closeDialog();
    o.onDone?.();
    return pause(0);
  }
  return new Promise(res => {
    if (!D) {
      D = { el: h('div', 'panel dlg') };
      root().append(D.el);
    }
    const p = who?.m ? pic(who.m) : null,
      tx = h('span', ''),
      nx = icon('asagi', 'nx');
    D.el.className = 'panel dlg' + (p ? '' : ' nop') + (who?.anlat ? ' anl' : '') + (who?.sil ? ' silik' : who?.solgun ? ' solgun' : '');
    const gec = h('button', 'gecd', 'Geç', icon('ileri'));
    gec.addEventListener('pointerdown', e => {
      e.stopPropagation();
      gecKur(1);
      fin();
      next();
    });
    D.el.replaceChildren(...[p, who?.n && h('div', 'who', who.n), tx, nx, gec].filter(Boolean));
    nx.style.visibility = 'hidden';
    const T = [...text.split('{ad}').join(S.name)];
    let i = 0,
      done = false;
    const b = Math.random() < 0.5;
    const iv = setInterval(() => {
      for (let k = 0; k < 2 && i < T.length; k++) i++;
      tx.textContent = T.slice(0, i).join('');
      if (i % 6 < 2 && who) sfx('konus', { r: who.pt || 1 });
      if (i >= T.length) fin();
    }, 30);
    const fin = () => {
      if (done) return;
      done = true;
      clearInterval(iv);
      tx.textContent = T.join('');
      nx.style.visibility = '';
      o.onDone?.();
    };
    const next = () => {
      if (!done) {
        fin();
        return;
      }
      all.remove();
      sfx('tik');
      window.__dlg = null;
      if (!o.keep) closeDialog();
      res();
    };
    const all = h('div', 'tapall');
    all.style.zIndex = 4;
    D.el.style.zIndex = 5;
    root().append(all);
    all.addEventListener('pointerdown', next);
    D.el.onpointerdown = next;
    window.__dlg = next;
    o.start?.();
  });
}
export function ask(opts) {
  if (GEC.v > 1) return Promise.resolve(0);
  gecDur();
  return new Promise(r => {
    const b = h(
      'div',
      'opts',
      opts.map((t, i) =>
        btn(i ? 'soft' : '', t, () => son(i)),
      ),
    );
    const son = i => {
      window.__ask = null;
      b.remove();
      r(i);
    };
    window.__ask = son;
    root().append(b);
  });
}
export function modal(title, body, ok = 'Tamam') {
  if (GEC.v > 1) return Promise.resolve();
  gecDur();
  return new Promise(r => {
    const sh = h('div', 'shade');
    sh.append(
      h(
        'div',
        'panel modal',
        h('h2', '', title),
        body,
        h(
          'div',
          'row',
          btn('gold', ok, () => {
            sh.remove();
            r();
          }),
        ),
      ),
    );
    root().append(sh);
  });
}
export function confirm(t, a = 'Evet', b = 'Hayır') {
  return new Promise(r => {
    const sh = h('div', 'shade'),
      d = v => {
        sh.remove();
        r(v);
      };
    sh.append(
      h(
        'div',
        'panel modal',
        h('p', '', t),
        h(
          'div',
          'row',
          btn('red', a, () => d(true)),
          btn('soft', b, () => d(false)),
        ),
      ),
    );
    root().append(sh);
  });
}
export function cine(on) {
  const u = root();
  u.classList.toggle('cine', !!on);
  if (!u.querySelector('.lb')) u.prepend(h('div', 'lb t'), h('div', 'lb b'));
}
