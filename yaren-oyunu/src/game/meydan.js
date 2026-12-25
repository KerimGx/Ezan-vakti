// Çok kişilik savaş kuralları: arkadaş düellosu (1'e 1) ve ikili savaş (2'ye 2). Görüntüden ve ağdan bağımsızdır.
// İki cihazda aynı tohum ve aynı girdilerle adım adım aynı yürür: sonucu etkileyen her rastgelelik this.r() ile çekilir.
// io: sec(b,y) seçim · vurus(b,y,m) · kalkan(b,y,m) · sonraki(b,y) · bag(b,y,yag) · ev(tür, veri, b)
import { stats, stage, applyItem, bondChance, nameOf, MAX_EN, KOL, AHENK, ahenk, ahenkIsle, ekGuc, kademe } from './rules.js';
import { Reis, genis, unuttu } from './reis.js';
import { aiSev, degisSec, hamleSec, ikramSec, siradaki } from './zeka.js';
import { SPECIES } from '../data/species.js';
import { MOVES, ULT } from '../data/moves.js';
import { eff, STATUS } from '../data/elements.js';
import { ITEMS } from '../data/items.js';
/** tohumlu rastgele sayı üreteci; durumu okunup yazılabilir */
export const tohumla = s => {
  s |= 0;
  const f = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.al = () => s;
  f.koy = v => {
    s = v | 0;
  };
  return f;
};
/** hareket dosta mı yapılır (iyileştirme, kalkan, güçlendirme) yoksa rakibe mi */
export const dostca = m => !m.pow && !m.st && !m.foe;
export const YAY = 0.75,
  OMUZ = 1.2,
  KOLLA = 0.62;
/** tek yuvada en çok iki kez aynı işi yapan reisin ikinci vuruşu için yavaşlık */
const CIFT = 0.45;
const sifir = () => ({ guc: 0, sav: 0, hiz: 0 });

export class Meydan {
  /** o: {tur:'duello'|'ikili', yuva:[{t:taraf, s:'a'|'b'|'ai', team, uy, cift}], tohum, io, ai, wild, easy, ult, zor, reis, canta} */
  constructor(o) {
    Object.assign(this, { ai: 0, easy: 1, wild: 0, ult: 0, zor: 1, reis: null }, o);
    this.aiS = aiSev(this.ai, this.zor);
    this.canta = this.zor ? [...(o.canta || [])] : [];
    this.r = tohumla(o.tohum || 1);
    this.tur_ = 0;
    this.dost = 0;
    this.bagX = 0;
    this.yenilen = [];
    this.K = new Map();
    const dolu = new Map();
    this.Y = o.yuva.map((q, n) => {
      const al = dolu.get(q.team) || new Set();
      dolu.set(q.team, al);
      let i = q.team.findIndex((c, k) => c.hp > 0 && !al.has(k));
      const bos = i < 0;
      if (bos) i = 0;
      else al.add(i);
      return {
        n,
        t: q.t,
        s: q.s,
        team: q.team,
        cift: q.cift || 0,
        uy: Math.max(0, Math.min(100, Math.round(q.uy || 0))),
        i,
        en: 2,
        sg: sifir(),
        sh: 0,
        bos,
        zin: null,
        unut: null,
        degis: 0,
        taze: 0,
      };
    });
    this.katil();
  }
  cur(y) {
    return y.team[y.i];
  }
  canli(t) {
    return this.Y.filter(y => y.t === t && !y.bos && this.cur(y).hp > 0);
  }
  es(y) {
    return this.tur === 'ikili' ? this.Y.find(q => q !== y && q.t === y.t && q.s !== 'ai' && y.s !== 'ai') : null;
  }
  ev(t, d = {}) {
    return this.io.ev ? this.io.ev(t, d, this) : null;
  }
  /** hangi rakiple kim karşılaştı (tecrübe paylaşımı) */
  katil() {
    for (const f of this.Y)
      if (f.s === 'ai' && !f.bos) {
        const c = this.cur(f),
          m = this.K.get(c) || {};
        this.K.set(c, m);
        for (const y of this.Y) if (y.s !== 'ai' && !y.bos) (m[y.n] = m[y.n] || new Set()).add(this.cur(y).id);
      }
  }
  /** yuvadaki reise kitabını aç */
  async reisGir(y) {
    const c = this.cur(y);
    if (y.s !== 'ai' || y.bos || !c.boss || c.basi || y.rs) return;
    y.rs = new Reis(this.reis || c.sp, {
      zor: this.zor,
      y,
      r: () => this.r(),
      c: () => this.cur(y),
      K: () => this.canli(1 - y.t).map(q => ({ c: this.cur(q), S: q, n: q.n })),
      T: () => this.Y.filter(q => q.t !== y.t).map(q => q.team),
      ev: (t, d) => this.ev(t, { s: y.n, ...d }),
      buff: b => this.buff(y, b),
      can: n => this.ev('can', { h: y, n }),
      durum: (h, st) => this.durum(h.S, st, y),
    });
    await y.rs.gir();
  }
  async durum(h, st, y) {
    const d = this.cur(h);
    d.st = st;
    d.stT = STATUS[st].turns + (this.r() < 0.5 ? 1 : 0);
    h.sar = y.n;
    await this.ev('durum', { h, st });
  }
  hiz(y) {
    const c = this.cur(y);
    return stats(c).hiz * stage(y.sg.hiz) * (c.st === 'donuk' ? 0.5 : 1);
  }
  /** uzayan savaş kilitlenmesin: 14. turdan sonra vuruşlar güçlenir, iyileşme azalır */
  get yor() {
    return Math.max(0, this.tur_ - 14);
  }
  get sifa() {
    return Math.max(0, 1 - this.yor * 0.1);
  }
  /** beklenen hasar (zamanlama hariç) */
  dmg(y, h, m, k0 = 1) {
    const a = this.cur(y),
      d = this.cur(h),
      sil = y.unut?.t === 'element',
      A = stats(a).guc * stage(y.sg.guc) * (a.st === 'yanik' ? 0.85 : 1),
      D = stats(d).sav * stage(h.sg.sav),
      k = sil ? 1 : eff(m.el, SPECIES[d.sp].el);
    return {
      k,
      n:
        (((m.pow / 50) * A * A) / (A + D)) *
        0.92 *
        (!sil && SPECIES[a.sp].el.includes(m.el) ? 1.2 : 1) *
        k *
        (a.st === 'urkek' ? 0.72 : 1) *
        (y.s === 'ai' ? this.easy * kademe(a.lv, this.zor) : 1) *
        (1 + this.yor * 0.12) *
        ekGuc(m, d) *
        (y.s !== 'ai' || this.zor > 1 ? 1 + AHENK * ahenk(y, m) : 1) *
        (h.rs ? h.rs.al(m) : 1) *
        (y.rs ? y.rs.ver(m, h, d) : 1) *
        k0,
    };
  }
  uyum(y, n) {
    if (y.s !== 'ai' && y.unut?.t !== 'uyum') y.uy = Math.min(100, y.uy + Math.round(n * (this.cur(y).huy === 'sicak' ? 1.3 : 1)));
  }
  dostluk(n) {
    if (this.tur === 'ikili') this.dost = Math.min(100, this.dost + n);
  }
  /** seçilebilir mi: ağdan gelen seçim de aynı süzgeçten geçer */
  temel(y) {
    const c = this.cur(y),
      id = c.mv.find(x => MOVES[x].cost === 0 && MOVES[x].pow) || c.mv.find(x => this.olur(y, x)) || c.mv[0];
    return { t: 'move', id };
  }
  /** hareket seçilebilir mi: Işığı yetiyor ve Unutuş onu silmemiş */
  olur(y, id) {
    return MOVES[id].cost <= y.en && !unuttu(y, id);
  }
  /** Yaren Nefesi hazır mı */
  nefes(y) {
    return y.uy >= 100 && y.unut?.t !== 'uyum';
  }
  suz(y, a) {
    if (!a || typeof a !== 'object') a = { t: '-' };
    const es = this.es(y);
    if (a.t === 'pes' && this.tur === 'duello') return { t: 'pes' };
    if (a.t === 'kac' && this.wild && this.kac) return { t: 'kac' };
    if (y.bos) return { t: 'moral', g: a.g === 3 ? 3 : a.g === 2 ? 2 : 1 };
    const c = this.cur(y);
    if (a.t === 'move' && c.mv.includes(a.id) && this.olur(y, a.id)) return { t: 'move', id: a.id, h: a.h | 0 };
    if (a.t === 'ult' && this.nefes(y)) return { t: 'ult', h: a.h | 0 };
    if (a.t === 'dost' && this.dost >= 100 && es && !es.bos) return { t: 'dost' };
    if (a.t === 'kolla') return { t: 'kolla' };
    if (a.t === 'swap') {
      const i = a.i | 0;
      if (i !== y.i && y.team[i]?.hp > 0) return { t: 'swap', i };
    }
    if (a.t === 'item' && this.tur === 'ikili' && ITEMS[a.id] && !['bag', 'takas'].includes(ITEMS[a.id].use) && !ITEMS[a.id].lvl) {
      const es2 = a.es && es && !es.bos ? 1 : 0;
      return { t: 'item', id: a.id, es: es2, i: Math.max(0, Math.min(y.team.length - 1, a.i ?? y.i)) };
    }
    if (a.t === 'bag' && this.bagOlur() && (this.bagKim == null || this.bagKim === y.n) && ITEMS[a.yag]?.use === 'bag') return { t: 'bag', yag: a.yag };
    return this.temel(y);
  }
  bagOlur() {
    return !!this.wild && !this.nobond && this.canli(1).length === 1 && !this.Y.some(f => f.t === 1 && f.team.some(c => c.hp > 0 && c !== this.cur(this.canli(1)[0])));
  }
  async run() {
    await this.ev('basla');
    for (const y of this.Y) await this.reisGir(y);
    for (;;) {
      this.tur_++;
      for (const y of this.Y) y.kol = 0;
      this.vur = new Map();
      /* reisin bu turki işi seçimlerden önce bellidir */
      const N = new Map();
      for (const y of this.Y)
        if (y.rs && !y.bos) {
          let a = await y.rs.tur();
          if (!a) {
            a = this.dusun(y);
            y.rs.niyet(a);
          }
          N.set(y, a);
          await this.ev('niyet', { s: y.n, R: y.rs, nt: y.rs.nt });
        }
      const I = this.Y.filter(y => y.s !== 'ai' && (!y.bos || (this.es(y) && !this.es(y).bos))),
        P = await Promise.all(I.map(y => this.io.sec(this, y))),
        A = new Map(I.map((y, i) => [y, this.suz(y, P[i])]));
      await this.ev('secildi', { A });
      const pes = I.filter(y => A.get(y).t === 'pes');
      if (pes.length) return this.bitir(pes.length > 1 ? 'berabere' : pes[0].t === 0 ? 'lose' : 'win', { pes: 1 });
      for (const y of I)
        if (A.get(y).t === 'kac') {
          const f = this.canli(1),
            h = f.reduce((s, q) => s + this.hiz(q), 0) / (f.length || 1),
            ok = this.r() < Math.min(0.97, 0.66 + ((y.bos ? h : this.hiz(y)) / h - 1) * 0.4 + this.tur_ * 0.08);
          await this.ev('kac', { y, ok });
          if (ok) return this.bitir('flee');
          break;
        }
      /* usta rakipler: değişme ve ikram */
      for (const y of this.Y)
        if (y.s === 'ai' && !y.bos && !y.rs && !this.wild && this.aiS > 1) {
          const b = this.akil(y),
            K = this.canli(1 - y.t).map(q => this.cur(q)),
            i = this.zor ? degisSec(b, y, K, this.dolu(y)) : -1;
          if (i >= 0) {
            y.degis++;
            y.taze = 3;
            N.set(y, { t: 'swap' });
            await this.gir(y, i);
            continue;
          }
          const id = ikramSec(b, y, this.canta);
          if (id) {
            N.set(y, { t: 'ikram' });
            await this.ikram(y, id);
          }
        }
      for (const y of I) {
        const a = A.get(y);
        if (a.t === 'kolla') {
          y.kol = 1;
          y.en = Math.min(MAX_EN, y.en + 1);
          await this.ev('kolla', { y });
        } else if (a.t === 'swap') await this.gir(y, a.i);
        else if (a.t === 'item') await this.item(y, a);
        else if (a.t === 'moral') await this.moral(y, a.g);
      }
      for (const y of I) {
        const a = A.get(y);
        if (a.t === 'bag' && (await this.bag(y, a.yag))) return this.bitir('bond', { y });
      }
      const q = [];
      for (const y of this.Y) {
        const z = this.r();
        if (y.bos) continue;
        const c = this.cur(y);
        if (y.s === 'ai') {
          const a = N.get(y) || this.dusun(y);
          if (a.t === 'swap' || a.t === 'ikram') continue;
          q.push({ y, c, a, sp: this.hiz(y), z });
          if (y.cift && !['bos', 'topla', 'buyuk'].includes(a.t)) {
            const d = this.canli(0).find(h => h.n !== a.h);
            if (d) q.push({ y, c, a: { ...this.temel(y), h: d.n }, sp: this.hiz(y) * CIFT, z });
          }
        } else {
          const a = A.get(y);
          if (['move', 'ult', 'dost'].includes(a.t)) q.push({ y, c, a, sp: this.hiz(y), z });
        }
      }
      const pr = e => (e.a.t === 'dost' ? 3 : e.a.t === 'move' ? MOVES[e.a.id].prio || 0 : 0);
      q.sort((a, b) => pr(b) - pr(a) || b.sp - a.sp || a.z - b.z);
      for (const e of q) {
        if (e.y.bos || this.cur(e.y) !== e.c || e.c.hp <= 0) continue;
        await this.yap(e.y, e.a);
        const s = await this.bayilan();
        if (s) return this.bitir(s);
      }
      for (const y of this.Y) if (!y.bos) await this.tik(y);
      const s = await this.bayilan();
      if (s) return this.bitir(s);
      const isik = this.Y.every(y => !y.rs || y.rs.isikVar);
      for (const y of this.Y) if (y.rs && !y.bos) await y.rs.tick();
      for (const y of this.Y) {
        y.taze = Math.max(0, y.taze - 1);
        if (y.s === 'ai' || isik) y.en = Math.min(MAX_EN, y.en + 1 + (y.cift ? 1 : 0));
      }
      await this.ev('tur');
    }
  }
  async bitir(r, d = {}) {
    this.sonuc = r;
    await this.ev('bitti', { r, ...d });
    return r;
  }
  /** a: seçim; hedef artık yoksa ayaktaki ilk rakip */
  hedef(y, h) {
    const L = this.canli(1 - y.t);
    return L.find(q => q.n === h) || L[0] || null;
  }
  async gir(y, i, zor) {
    await this.ev('don', { y, zor });
    y.i = i;
    y.sg = sifir();
    y.sh = 0;
    y.f2 = 0;
    if (y.unut && y.unut.t !== 'uyum') y.unut = null;
    if (zor) y.en = Math.max(y.en, 2);
    this.katil();
    await this.ev('gir', { y, zor });
    await this.reisGir(y);
  }
  /** takımı paylaşan öteki yuvanın sahadaki yareni */
  dolu(y) {
    return this.Y.filter(q => q !== y && !q.bos && q.team === y.team).map(q => q.i);
  }
  /** rakip hoca cebinden yarenine bir şey yedirir */
  async ikram(y, id) {
    const c = this.cur(y),
      M = stats(c).can,
      n = Math.min(M - c.hp, Math.round(M * 0.4 * this.sifa));
    this.canta.splice(this.canta.indexOf(id), 1);
    c.hp += n;
    await this.ev('ikram', { s: y.n, id, n });
  }
  async item(y, a) {
    const it = ITEMS[a.id],
      h = a.es ? this.es(y) : y,
      c = a.es ? this.cur(h) : y.team[a.i];
    if (it.en) h.en = Math.min(MAX_EN, h.en + it.en);
    const r = applyItem(it, c, it.use === 'takim' ? y.team : h.team);
    await this.ev('item', { y, h, id: a.id, c, r });
  }
  async moral(y, g) {
    const e = this.es(y);
    if (!e || e.bos) return;
    const c = this.cur(e);
    let n = 0;
    if (g > 1) e.en = Math.min(MAX_EN, e.en + 1);
    if (g === 3) {
      n = Math.min(stats(c).can - c.hp, Math.round(stats(c).can * 0.06));
      c.hp += n;
    }
    this.dostluk(g * 3);
    await this.ev('moral', { y, h: e, g, n });
  }
  async bag(y, yag) {
    const f = this.canli(1)[0];
    if (!f) return false;
    const q = Math.max(0.24, Math.min(1.28, +(await this.io.bag(this, y, yag)) || 0.24)),
      c = bondChance(this.cur(f), yag, q, this.bagX),
      ok = this.r() < c;
    this.bagX += 0.05;
    await this.ev('bag', { y, h: f, ok, yag, az: this.r() < c + 0.3 ? 2 : 1 });
    return ok;
  }
  async buff(h, b) {
    for (const k in b) {
      const o = h.sg[k];
      h.sg[k] = Math.max(-3, Math.min(3, o + b[k]));
      await this.ev('buff', { h, k, d: h.sg[k] - o, up: b[k] > 0 });
    }
  }
  g(v) {
    return v === 3 ? 3 : v === 2 ? 2 : 1;
  }
  async yap(y, a) {
    const c = this.cur(y);
    if (c.st === 'uyku') {
      await this.ev('atla', { y, st: 'uyku' });
      return;
    }
    const R = y.rs;
    if (R && a.t !== 'bos' && R.d.sr) return;
    if (R && a.t !== 'bos' && R.d.x > 0) {
      R.d.x = 0;
      R.d.sr = 1;
      if (a.t === 'topla') R.d.tp = 0;
      await this.ev('bos', { s: y.n, R, nt: { t: 'sersem' } });
      return;
    }
    if ((c.st === 'uyusuk' || c.st === 'donuk') && this.r() < 0.27) {
      await this.ev('atla', { y, st: c.st });
      return;
    }
    if (a.t === 'bos') return this.ev('bos', { s: y.n, R, nt: R.nt });
    if (a.t === 'topla') return this.ev('topla', { s: y.n, R });
    if (a.t === 'dost') return this.dostNefes(y);
    let b = a.t === 'buyuk';
    if (b && !R.gecerli) {
      b = false;
      await this.ev('kural', { s: y.n, R, yaz: `${nameOf(c)} dengesini kaybetti, büyük vuruş boşa gitti!`, iyi: 1, ne: 'kir' });
      a = { ...this.temel(y), h: a.h };
    }
    const u = a.t === 'ult',
      m = b ? R.buyuk : u ? { id: 'ult', n: ULT[SPECIES[c.sp].el[0]], el: SPECIES[c.sp].el[0], pow: 165, cost: 0, an: 'nefes' } : MOVES[a.id];
    if (m.cost > y.en || (!u && !b && unuttu(y, m.id))) return;
    if (u) {
      if (y.s === 'ai') y.ulted = 1;
      else y.uy = 0;
    }
    y.en -= m.cost;
    if (!m.cost && m.pow && !u && !b) y.en = Math.min(MAX_EN, y.en + 1);
    const es = this.es(y),
      D = dostca(m) ? (es && !es.bos && es.n === a.h ? es : y) : y;
    const KO = this.tur === 'duello' ? KOL : KOLLA;
    let T = dostca(m) ? [] : [this.hedef(y, a.h)].filter(Boolean),
      kol = 1;
    if (!dostca(m) && !T.length) return;
    if (T.length && m.pow && this.canli(1 - y.t).length > 1 && (m.an === 'dalga' || (u && y.s === 'ai') || (b && genis(m)))) T = this.canli(1 - y.t);
    else if (T.length) {
      const k = this.es(T[0]);
      if (k && k.kol && !k.bos && this.cur(k).hp > 0 && !T[0].kol) {
        await this.ev('siper', { y: k, h: T[0] });
        T = [k];
      }
      if (T[0].kol) kol = KO;
    }
    await this.ev('kullan', { y, m, u, b, T, D });
    if (m.pow) {
      const G = await Promise.all([y.s === 'ai' ? 1 : this.io.vurus(this, y, m, T), ...T.map(h => (h.s === 'ai' ? 1 : this.io.kalkan(this, h, m, y)))]).then(L =>
          L.map(v => this.g(v)),
        ),
        tv = y.s === 'ai' ? 1 : [0, 1, 1.15, 1.35][G[0]],
        yay = T.length > 1 ? YAY : 1,
        V = [];
      let top = 0;
      const ah = y.s !== 'ai' || this.zor > 1 ? ahenk(y, m) : 0;
      for (const [i, h] of T.entries()) {
        const d = this.cur(h),
          g = G[i + 1],
          tk = h.s === 'ai' ? 1 : [0, 1, 0.82, 0.62][g],
          omuz = !!es && [...(this.vur.get(h.n) || [])].some(n => n !== y.n),
          e = this.dmg(y, h, m, tv * tk * yay * (T.length > 1 && h.kol ? KO : kol) * (omuz ? OMUZ : 1)),
          cr = this.r() < 0.06 + (m.crit || 0) + (c.huy === 'kismetli' ? 0.08 : 0) && !(h.s !== 'ai' && g === 3);
        let n = Math.max(1, Math.round(e.n * (cr ? 1.5 : 1) * (0.93 + this.r() * 0.14))),
          ab = 0;
        if (h.sh > 0) {
          ab = Math.min(h.sh, n);
          h.sh = m.kir ? 0 : h.sh - ab;
          if (!m.kir) n -= ab;
        }
        n = Math.min(n, d.hp - (h.rs ? Math.min(d.hp, h.rs.taban()) : 0));
        d.hp -= n;
        top += n;
        V.push({ h, n, ab, k: e.k, cr, g, omuz, ah, kol: h.kol, sav: !!h.kol || g >= (this.zor ? 3 : 2) || (ab > 0 && !n) });
        if (es) {
          const q = this.vur.get(h.n) || new Set();
          q.add(y.n);
          this.vur.set(h.n, q);
          if (omuz) this.dostluk(10);
        }
        this.uyum(h, (g === 3 ? 9 : g === 2 ? 5 : 2) + 3);
        if (h.s !== 'ai') this.dostluk(g === 3 ? 4 : g === 2 ? 3 : 1);
        this.uyum(y, i ? 0 : (G[0] === 3 ? 13 : G[0] === 2 ? 8 : 5) + (e.k > 1 ? 3 : 0));
      }
      ahenkIsle(y, m);
      if (y.s !== 'ai') this.dostluk(G[0] === 3 ? 9 : G[0] === 2 ? 6 : 3);
      await this.ev('vurdu', { y, m, u, b, g: G[0], V });
      if (m.drain && top) {
        const h = Math.min(stats(c).can - c.hp, Math.round(top * m.drain * this.sifa));
        if (h > 0) {
          c.hp += h;
          await this.ev('can', { h: y, n: h });
        }
      }
      for (const { h } of V) {
        const d = this.cur(h);
        if (d.st === 'uyku' && d.hp > 0 && this.r() < 0.6) {
          d.st = null;
          d.stT = 0;
          await this.ev('gecti', { h, st: 'uyku' });
        }
      }
      for (const v of V) {
        const h = v.h;
        if (h.rs && this.cur(h).hp > 0) {
          for (const f of this.Y) if (f.rs && y.s !== 'ai') await f.rs.zaman({ c, S: y, n: y.n }, G[0]);
          await h.rs.vuruldu({ m, k: v.k, g: G[0], n: v.n, c, S: y });
          await h.rs.evre();
        }
        if (R) {
          await R.zaman({ c: this.cur(h), S: h, n: h.n }, v.g);
          await R.vurdu({ m, S: h, c: this.cur(h), n: h.n, sav: v.sav });
        }
      }
      if (b) await R.buyukSon();
    } else await this.ev('destek', { y, m, T, D });
    const dc = this.cur(D);
    if (m.heal) {
      const M = stats(dc).can,
        n = Math.min(M - dc.hp, Math.round((M * m.heal * this.sifa) / (dc.boss || 1)));
      dc.hp += n;
      await this.ev('can', { h: D, n });
      if (D !== y) this.dostluk(8);
    }
    if (m.cure && dc.st) {
      const st = dc.st;
      dc.st = null;
      dc.stT = 0;
      await this.ev('gecti', { h: D, st });
    }
    if (m.shield) {
      D.sh = Math.max(D.sh, Math.round((stats(dc).can * m.shield * this.sifa) / (dc.boss || 1)));
      await this.ev('zirh', { h: D, n: D.sh });
      if (D !== y) this.dostluk(8);
    }
    if (m.en) {
      D.en = Math.min(MAX_EN, D.en + m.en);
      await this.ev('isik', { h: D, n: m.en });
    }
    if (m.self) await this.buff(D, m.self);
    for (const h of T) {
      const d = this.cur(h);
      if (d.hp <= 0) continue;
      if (m.temiz && Object.values(h.sg).some(x => x > 0)) {
        for (const k in h.sg) h.sg[k] = Math.min(0, h.sg[k]);
        await this.ev('temiz', { s: h.n });
      }
      if (m.foe) await this.buff(h, m.foe);
      if (m.st && !d.st && this.r() < m.st[1] * (d.boss ? 0.5 : 1)) await this.durum(h, m.st[0], y);
      else if (m.st && !m.pow) await this.ev('bosa', { h });
    }
  }
  /** iki oyuncunun birlikte yaptığı ortak nefes: bütün rakiplere, iki yarenin en uygun elementiyle */
  async dostNefes(y) {
    const L = this.canli(y.t).filter(q => q.s !== 'ai'),
      T = this.canli(1 - y.t);
    if (!T.length) return;
    this.dost = 0;
    await this.ev('dostluk', { y, L, T });
    const G = await Promise.all(
      L.map(q => this.io.vurus(this, q, { id: 'dost', n: 'Dostluk Nefesi', el: SPECIES[this.cur(q).sp].el[0], an: 'nefes', pow: 100, dost: 1 }, T)),
    ).then(a => a.map(v => this.g(v)));
    const V = [];
    for (const h of T) {
      const d = this.cur(h);
      let t = 0,
        k = 1;
      L.forEach((q, i) => {
        let b = null;
        for (const el of SPECIES[this.cur(q).sp].el) {
          const e = this.dmg(q, h, { el, pow: 100 }, [0, 1, 1.15, 1.35][G[i]]);
          if (!b || e.n > b.n) b = e;
        }
        t += b.n;
        k = Math.max(k, b.k);
      });
      let n = Math.max(1, Math.round(t * (0.96 + this.r() * 0.08))),
        ab = 0;
      if (h.sh > 0) {
        ab = Math.min(h.sh, n);
        h.sh -= ab;
        n -= ab;
      }
      n = Math.min(n, d.hp - (h.rs ? Math.min(d.hp, h.rs.taban()) : 0));
      d.hp -= n;
      V.push({ h, n, ab, k, cr: false, g: 1 });
    }
    await this.ev('dostvurdu', { y, L, V, G });
    for (const v of V)
      if (v.h.rs && this.cur(v.h).hp > 0) {
        await v.h.rs.vuruldu({ m: { el: SPECIES[this.cur(L[0]).sp].el[0], pow: 200 }, k: v.k, g: Math.max(...G), n: v.n, c: this.cur(y), S: y });
        await v.h.rs.evre();
      }
  }
  async tik(y) {
    const c = this.cur(y);
    if (c.hp <= 0 || !c.st) return;
    if (c.st === 'yanik' || c.st === 'sarmasik') {
      const n = Math.max(0, Math.min(c.hp - (y.rs ? y.rs.taban() : 0), Math.max(1, Math.round((stats(c).can / (c.boss || 1)) * (c.st === 'yanik' ? 0.065 : 0.06)))));
      c.hp -= n;
      await this.ev('kemir', { h: y, n, st: c.st });
      const o = this.Y[y.sar];
      if (c.st === 'sarmasik' && o && !o.bos && this.cur(o).hp > 0) {
        const q = this.cur(o),
          h = Math.min(n, stats(q).can - q.hp);
        q.hp += h;
        if (h > 0) await this.ev('can', { h: o, n: h });
      }
      if (y.rs) await y.rs.evre();
    }
    if (c.st && --c.stT <= 0 && c.hp > 0) {
      const st = c.st;
      c.st = null;
      c.stT = 0;
      await this.ev('gecti', { h: y, st });
    }
  }
  kalan(t) {
    return this.Y.some(y => y.t === t && y.team.some(c => c.hp > 0));
  }
  /** yere düşenler, yerine geçecekler ve savaşın bitip bitmediği */
  async bayilan() {
    const D = [];
    for (const y of this.Y) if (!y.bos && this.cur(y).hp <= 0 && !(y.rs && (await y.rs.dus()))) D.push(y);
    if (!D.length) return null;
    for (const y of D) {
      const c = this.cur(y);
      if (y.rs) {
        y.rs = null;
        for (const q of this.Y) q.unut = null;
      }
      c.st = null;
      c.stT = 0;
      if (y.s === 'ai') this.yenilen.push({ c, m: this.K.get(c) || {} });
      await this.ev('bayildi', { h: y });
    }
    const b = this.kalan(0),
      r = this.kalan(1);
    if (!b && !r) return this.tur === 'duello' ? 'berabere' : 'win';
    if (!r) return 'win';
    if (!b) return 'lose';
    const sira = D.filter(y => y.s !== 'ai'),
      N = await Promise.all(
        sira.map(y => {
          const L = y.team.map((c, i) => (c.hp > 0 ? i : -1)).filter(i => i >= 0);
          return !L.length ? -1 : L.length === 1 ? L[0] : Promise.resolve(this.io.sonraki(this, y)).then(i => (L.includes(i) ? i : L[0]));
        }),
      );
    for (const y of D) {
      let i;
      if (y.s === 'ai') {
        i = siradaki(
          { ai: this.aiS },
          y,
          this.canli(1 - y.t).map(q => this.cur(q)),
          this.dolu(y),
        );
      } else i = N[sira.indexOf(y)];
      if (i < 0) {
        y.bos = true;
        y.sh = 0;
        await this.ev('tukendi', { y });
      } else await this.gir(y, i, true);
    }
    return null;
  }
  /** zeka.js'in bu yuva için gözü */
  akil(y) {
    return {
      ai: y.s === 'ai' ? this.aiS : 3,
      r: () => this.r(),
      dmg: (m, o) => this.dmg(y, this.Y[o.n], m),
      gelir: () => {
        let n = 0;
        for (const q of this.canli(1 - y.t)) for (const id of this.cur(q).mv) if (MOVES[id].pow && MOVES[id].cost <= q.en) n = Math.max(n, this.dmg(q, y, MOVES[id]).n);
        return n;
      },
    };
  }
  /** yapay rakip (ya da yoldaş): hareket ve hedefi birlikte tartar */
  dusun(y) {
    const c = this.cur(y),
      H = this.canli(1 - y.t);
    if (!H.length) return this.temel(y);
    if (this.ult && c.boss && !y.rs && !y.ulted && c.hp / stats(c).can < 0.5) return { t: 'ult', h: H[(this.r() * H.length) | 0].n };
    if (!c.mv.some(id => this.olur(y, id))) return this.temel(y);
    return hamleSec(
      this.akil(y),
      y,
      H.map(q => ({ c: this.cur(q), S: q, n: q.n })),
    );
  }
  // --- iki cihazın aynı kaldığını denetleme ---
  ozet() {
    return (
      this.Y.map(y =>
        [
          y.i,
          y.en,
          y.sh,
          y.uy,
          y.bos ? 1 : 0,
          y.sg.guc,
          y.sg.sav,
          y.sg.hiz,
          y.team.map(c => c.hp + (c.st || '') + c.stT).join(','),
          y.rs ? y.rs.ozet() : '',
          y.unut ? y.unut.t + y.unut.k : '',
        ].join('/'),
      ).join('|') +
      '#' +
      this.dost +
      '#' +
      this.r.al()
    );
  }
  al() {
    return {
      r: this.r.al(),
      t: this.tur_,
      d: this.dost,
      x: this.bagX,
      k: [...this.canta],
      y: this.Y.map(y => ({
        i: y.i,
        en: y.en,
        sh: y.sh,
        uy: y.uy,
        bos: !!y.bos,
        sg: { ...y.sg },
        u: y.ulted || 0,
        f: y.f2 || 0,
        s: y.sar,
        z: y.zin,
        n: y.unut && { ...y.unut },
        g: [y.degis, y.taze],
        rs: y.rs ? y.rs.al_() : null,
        c: y.team.map(c => [c.hp, c.st, c.stT]),
      })),
    };
  }
  koy(q) {
    this.r.koy(q.r);
    this.dost = q.d;
    this.bagX = q.x;
    this.canta = [...(q.k || [])];
    q.y.forEach((v, n) => {
      const y = this.Y[n];
      Object.assign(y, {
        i: v.i,
        en: v.en,
        sh: v.sh,
        uy: v.uy,
        bos: v.bos,
        sg: { ...v.sg },
        ulted: v.u,
        f2: v.f,
        sar: v.s,
        zin: v.z || null,
        unut: v.n || null,
        degis: v.g?.[0] || 0,
        taze: v.g?.[1] || 0,
      });
      if (v.rs && y.rs) y.rs.koy(v.rs);
      v.c.forEach(([hp, st, t], i) => Object.assign(y.team[i], { hp, st, stT: t }));
    });
  }
}
