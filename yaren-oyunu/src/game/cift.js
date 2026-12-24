// Çevrim dışı ikili savaş: hikâyedeki yol arkadaşı, meydan motorunda arkadaşın yerini tutar. Ağ yoktur; seçimleri burada yapılır.
import { wait } from '../core.js';
import { S, SET, kilik } from './state.js';
import { make, stats, zorluk } from './rules.js';
import { MOVES } from '../data/moves.js';
import { genis } from './reis.js';
import { ortakKur } from '../data/ortak.js';
const r = Math.random,
  sec = L => L[(r() * L.length) | 0];
/** Kopru'nun yerel karşılığı (kopru.js ile aynı yüz) */
export class YerelKopru {
  constructor(o) {
    Object.assign(this, { ben: 0, es: 1, yerel: 1, bos: 1, devir: false }, o);
    this.soylenen = new Set();
  }
  beklenen() {
    return null;
  }
  gozle() {}
  devret() {}
  soyle(k, sans = 1) {
    const L = this.o.soz[k];
    if (!L?.length || r() > sans || (this.sonSoz && this.b.tur_ - this.sonSoz < 2 && k !== 'son')) return;
    const Y = L.filter(x => !this.soylenen.has(x));
    if (!Y.length) return;
    const t = sec(Y);
    this.soylenen.add(t);
    this.sonSoz = this.b.tur_;
    this.s.konus(this.es, t);
  }
  not(q) {
    const x = r();
    return x < q * 0.45 ? 3 : x < q ? 2 : 1;
  }
  io(s) {
    this.s = s;
    const benim = y => y.n === this.ben;
    return {
      ev: (t, d) => this.olay(t, d),
      sec: async (b, y) => {
        if (benim(y)) return s.sec(b, y);
        await wait(0.5 + r() * 0.5);
        const a = b.suz(y, this.dusun(b, y));
        s.esSecti(y.n, a);
        return a;
      },
      vurus: (b, y, m, T) => (benim(y) ? s.vurus(b, y, m, T) : this.not(this.o.q)),
      kalkan: (b, y, m) => (benim(y) ? s.kalkan(b, y, m) : this.not(this.o.q)),
      sonraki: (b, y) => (benim(y) ? s.sonraki(b, y) : y.team.findIndex(c => c.hp > 0)),
      bag: (b, y, yag) => (benim(y) ? s.bagla(b, y, yag) : 0.5),
    };
  }
  async olay(t, d) {
    const b = this.b;
    const x = await this.s['e_' + t]?.(d);
    if (!b) return x;
    if (t === 'basla') this.soyle('basla');
    else if (t === 'bayildi' && d.h.n === this.ben) this.soyle('zor');
    else if (t === 'vurdu' && d.y.n === this.ben && (d.V.some(v => v.cr) || d.g === 3)) this.soyle('iyi', 0.3);
    else if (t === 'bitti' && d.r === 'win') this.soyle('son');
    return x;
  }
  /** yol arkadaşının aklı: büyük vuruşta kollar, yorgun dostu iyileştirir, gerisini zeka.js seçer */
  dusun(b, y) {
    if (y.bos) return { t: 'moral', g: 2 };
    const es = b.Y[this.ben],
      rs = b.Y.find(q => q.rs && !q.bos),
      nt = rs?.rs.nt,
      c = b.cur(y),
      k = c.hp / stats(c).can;
    if (nt?.t === 'buyuk') {
      const g = genis(rs.rs.buyuk);
      if ((g || nt.h === y.n) && r() < 0.75) return { t: 'kolla' };
      if (nt.h === es.n && !es.bos && k > 0.45 && r() < 0.7) {
        this.soyle('kolla');
        return { t: 'kolla' };
      }
      this.soyle('buyuk', 0.7);
    }
    if (b.dost >= 100 && !es.bos && r() < 0.5) {
      this.soyle('dost');
      return { t: 'dost' };
    }
    if (b.nefes(y)) {
      const L = b.canli(1).sort((p, q) => b.cur(p).hp - b.cur(q).hp);
      return { t: 'ult', h: L[L.length - 1]?.n };
    }
    if (!es.bos) {
      const e = b.cur(es),
        m = c.mv.find(id => MOVES[id].heal && !MOVES[id].pow && b.olur(y, id));
      if (m && e.hp > 0 && e.hp < stats(e).can * 0.4 && k > 0.4) return { t: 'move', id: m, h: es.n };
    }
    return b.dusun(y);
  }
}
const kopya = c => JSON.parse(JSON.stringify(c));
/** t: {trainer?, foes, boss?, wild?, ai, reis, canta, ...}; o: {ortak, lv, soz, arena} → MeydanSahne seçenekleri */
export function ciftKur(t, o = {}) {
  const P = ortakKur(o.ortak || 'aras', o),
    kopru = new YerelKopru({ o: P }),
    foes = t.foes,
    tek = foes.length < 2;
  return {
    tur: 'ikili',
    ben: 0,
    yuva: [
      { t: 0, s: 'a', team: S.team.map(kopya), uy: S.uyum || 0, ad: S.name, hr: kilik() },
      { t: 0, s: 'b', team: P.T.map(([s, l]) => make(s, l)), uy: 0, ad: P.ad, hr: P.hr, pr: P.hr },
      ...(tek
        ? [{ t: 1, s: 'ai', team: foes, cift: 1 }]
        : [
            { t: 1, s: 'ai', team: foes },
            { t: 1, s: 'ai', team: foes },
          ]),
    ],
    tohum: (r() * 2 ** 31) | 0,
    kopru,
    wild: t.trainer ? 0 : 1,
    trainer: t.trainer || null,
    ai: t.ai ?? t.trainer?.ai ?? 3,
    zor: SET.zor,
    ease: zorluk(SET.zor).gelen * (t.ease || 1),
    reis: t.reis || null,
    canta: t.canta || t.trainer?.canta || [],
    nobond: 1,
    noflee: 1,
    mus: t.mus || null,
    arena: o.arena,
    xpk: t.xpk,
    yaz: 1,
    pay: t.pay ?? (t.trainer ? t.trainer.pay || 100 : 0),
    hide: t.hide,
    back: t.back,
  };
}
