// Savaş kuralları: görselden bağımsız. io ile konuşur (io.choose, io.timing, io.guard, io.ev, io.bond)
import { SPECIES } from '../data/species.js';
import { MOVES, ULT } from '../data/moves.js';
import { eff, STATUS, HUY } from '../data/elements.js';
import { ITEMS } from '../data/items.js';
export const MAX_LV = 60,
  MAX_EN = 6;
let uid = 1;
export const setUid = n => {
  uid = Math.max(uid, n);
};
export const need = lv => Math.round(16 + lv * 7 + lv * lv * 1.9);
const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
export function stats(c) {
  const b = SPECIES[c.sp].b,
    k = 1 + c.lv * 0.09,
    h = c.huy;
  return {
    can: Math.round((b[0] * k * 1.95 + 12) * (h === 'sabirli' ? 1.1 : 1) * (c.boss || 1)),
    guc: Math.round(b[1] * k * (h === 'cesur' ? 1.1 : 1)),
    sav: Math.round(b[2] * k * (h === 'inatci' ? 1.1 : 1)),
    hiz: Math.round(b[3] * k * (h === 'kipir' ? 1.1 : 1)),
  };
}
export const learnable = (sp, lv) => SPECIES[sp].L.filter(([l]) => l <= lv).map(x => x[1]);
/** tek element vuruşuna saplanmayan, dengeli 4'lü */
export function defaultMoves(sp, lv) {
  const all = learnable(sp, lv);
  const at = all.filter(m => MOVES[m].pow),
    su = all.filter(m => !MOVES[m].pow);
  const out = [at[0]],
    rest = at.slice(1).sort((a, b) => MOVES[b].pow * (SPECIES[sp].el.includes(MOVES[b].el) ? 1.2 : 1) - MOVES[a].pow * (SPECIES[sp].el.includes(MOVES[a].el) ? 1.2 : 1));
  const top = rest.slice(0, su.length ? 2 : 3).sort((a, b) => MOVES[a].cost - MOVES[b].cost);
  out.push(...top);
  if (su.length) out.push(su[su.length - 1]);
  for (const m of all) if (out.length < 4 && !out.includes(m)) out.push(m);
  return out.slice(0, 4);
}
export function make(sp, lv, o = {}) {
  const r = o.rnd || Math.random;
  const c = { id: o.id ?? uid++, sp, lv, xp: 0, huy: o.huy || pick(Object.keys(HUY), r), mv: o.mv || defaultMoves(sp, lv), kn: learnable(sp, lv), st: null, stT: 0 };
  if (o.shiny) c.sh = 1;
  if (o.mist) c.mist = 1;
  if (o.boss) c.boss = o.boss;
  if (o.nick) c.nick = o.nick;
  c.hp = stats(c).can;
  return c;
}
export const nameOf = c => c.nick || SPECIES[c.sp].n;
export function heal(c) {
  c.hp = stats(c).can;
  c.st = null;
  c.stT = 0;
}
export const stage = s => (s >= 0 ? 1 + s * 0.25 : 1 / (1 - s * 0.25));
/** xp ekler, olan olayları döndürür */
export function addXp(c, n) {
  const ev = [];
  if (c.lv >= MAX_LV) return ev;
  c.xp += Math.round(n * (c.huy === 'merakli' ? 1.15 : 1));
  while (c.lv < MAX_LV && c.xp >= need(c.lv)) {
    c.xp -= need(c.lv);
    const a = stats(c);
    c.lv++;
    const b = stats(c);
    if (c.hp > 0) c.hp = Math.min(b.can, c.hp + b.can - a.can);
    const nw = SPECIES[c.sp].L.filter(([l, m]) => l === c.lv && !c.kn.includes(m)).map(x => x[1]);
    for (const m of nw) {
      c.kn.push(m);
      if (c.mv.length < 4) c.mv.push(m);
    }
    ev.push({ lv: c.lv, a, b, nw });
  }
  if (c.lv >= MAX_LV) c.xp = 0;
  return ev;
}
export const canEvolve = c => {
  const e = SPECIES[c.sp].ev;
  return e && c.lv >= e[0] ? e[1] : null;
};
export function evolve(c, to) {
  const a = stats(c);
  c.sp = to;
  const b = stats(c);
  if (c.hp > 0) c.hp = Math.max(1, Math.round((c.hp / a.can) * b.can));
  for (const m of learnable(to, c.lv)) if (!c.kn.includes(m)) c.kn.push(m);
}
export const xpFor = (foe, c, trainer) => {
  const s = SPECIES[foe.sp],
    tot = (s.b[0] + s.b[1] + s.b[2] + s.b[3]) / 4;
  return (need(foe.lv) / 2.9) * Math.max(0.3, Math.min(2.2, (foe.lv / c.lv) ** 1.8)) * (trainer ? 1.35 : 1) * (0.85 + tot / 330);
};
export function bondChance(foe, oil, q, extra = 0) {
  const h = foe.hp / stats(foe).can,
    s = SPECIES[foe.sp];
  return Math.max(0.01, Math.min(1, s.r * (1.18 - 0.88 * h) * ITEMS[oil].k * (foe.st ? 1.3 : 1) * q + extra));
}

export class Battle {
  /** o: {team, foes, wild, boss, ai(0-3), io, rnd, easy, first(+ışık), uyum, noflee, ult} */
  constructor(o) {
    Object.assign(this, { rnd: Math.random, ai: 0, easy: 1, uyum: 0, inv: {}, round: 0, bondX: 0 }, o);
    this.S = [
      { side: 0, team: o.team, i: o.team.findIndex(c => c.hp > 0), en: 2 + (o.first || 0), sg: { guc: 0, sav: 0, hiz: 0 }, sh: 0 },
      { side: 1, team: o.foes, i: 0, en: 2, sg: { guc: 0, sav: 0, hiz: 0 }, sh: 0 },
    ];
    this.part = new Set([this.me.id]);
    this.ups = [];
    this.log = [];
  }
  get me() {
    return this.S[0].team[this.S[0].i];
  }
  get foe() {
    return this.S[1].team[this.S[1].i];
  }
  cur(s) {
    return this.S[s].team[this.S[s].i];
  }
  ev(t, d = {}) {
    return this.io.ev ? this.io.ev(t, d, this) : null;
  }
  spd(s) {
    const c = this.cur(s);
    return stats(c).hiz * stage(this.S[s].sg.hiz) * (c.st === 'donuk' ? 0.5 : 1);
  }
  /** beklenen hasar (zamanlama hariç) */
  dmg(s, m, o = {}) {
    const a = this.cur(s),
      d = this.cur(1 - s),
      A = stats(a).guc * stage(this.S[s].sg.guc) * (a.st === 'yanik' ? 0.85 : 1),
      D = stats(d).sav * stage(this.S[1 - s].sg.sav),
      k = eff(m.el, SPECIES[d.sp].el);
    return {
      k,
      n:
        (((m.pow / 50) * A * A) / (A + D)) *
        0.92 *
        (SPECIES[a.sp].el.includes(m.el) ? 1.2 : 1) *
        k *
        (a.st === 'urkek' ? 0.72 : 1) *
        (s === 1 ? this.easy : this.gucK || 1) *
        (o.t || 1),
    };
  }
  addUyum(n) {
    this.uyum = Math.min(100, this.uyum + n * (this.me.huy === 'sicak' ? 1.3 : 1));
  }
  async run() {
    await this.ev('start');
    for (;;) {
      this.round++;
      const p = await this.io.choose(this);
      if (p.t === 'flee') {
        if (await this.flee()) return this.end('flee');
      }
      const f = this.foeAct();
      const q = [];
      if (p.t === 'move' || p.t === 'ult') q.push([0, p]);
      else if (p.t === 'swap') {
        await this.swap(0, p.i);
      } else if (p.t === 'item') await this.item(p.id, p.i);
      else if (p.t === 'bond') {
        if (await this.bond(p.oil)) return this.end('bond');
      }
      q.push([1, f]);
      if (q.length === 2) {
        const pr = a => (a.t === 'move' ? MOVES[a.id].prio || 0 : 0),
          x = pr(p) - pr(f),
          sp = this.spd(0) - this.spd(1);
        if (x < 0 || (x === 0 && (sp < 0 || (sp === 0 && this.rnd() < 0.5)))) q.reverse();
      }
      let stop = null;
      for (const [s, a] of q) {
        if (this.cur(s).hp <= 0 || this.cur(1 - s).hp <= 0) continue;
        await this.act(s, a);
        stop = await this.faints();
        if (stop) return this.end(stop);
      }
      for (const s of [0, 1]) await this.tick(s);
      stop = await this.faints();
      if (stop) return this.end(stop);
      for (const x of this.S) x.en = Math.min(MAX_EN, x.en + 1);
      await this.ev('round');
    }
  }
  async end(r) {
    this.result = r;
    for (const c of this.S[0].team) {
      if (c.st === 'uyku' || c.st === 'urkek' || c.st === 'sarmasik') {
        c.st = null;
        c.stT = 0;
      }
    }
    await this.ev('end', { r });
    return r;
  }
  async flee() {
    const c = Math.min(0.97, 0.62 + (this.spd(0) / this.spd(1) - 1) * 0.4 + this.round * 0.08);
    const ok = this.rnd() < c;
    await this.ev('flee', { ok });
    return ok;
  }
  async swap(s, i, forced) {
    const S = this.S[s];
    await this.ev('recall', { s, forced });
    S.i = i;
    S.sg = { guc: 0, sav: 0, hiz: 0 };
    S.sh = 0;
    if (forced) S.en = Math.max(S.en, 2);
    if (s === 0) this.part.add(this.me.id);
    await this.ev('enter', { s, forced });
  }
  async item(id, i) {
    const it = ITEMS[id],
      c = this.S[0].team[i ?? this.S[0].i];
    this.inv[id]--;
    if (it.en) this.S[0].en = Math.min(MAX_EN, this.S[0].en + it.en);
    const r = applyItem(it, c, this.S[0].team);
    await this.ev('item', { id, c, r });
  }
  async bond(oil) {
    this.inv[oil]--;
    const q = await this.io.bond(this, oil);
    const c = bondChance(this.foe, oil, q, this.bondX),
      ok = this.rnd() < c;
    this.bondX += 0.05;
    await this.ev('bond', { ok, c, oil, near: this.rnd() < c + 0.3 ? 2 : 1 });
    return ok;
  }
  async act(s, a) {
    const c = this.cur(s),
      S = this.S[s],
      T = this.S[1 - s],
      d = this.cur(1 - s);
    if (c.st === 'uyku') {
      await this.ev('skip', { s, st: 'uyku' });
      return;
    }
    if ((c.st === 'uyusuk' || c.st === 'donuk') && this.rnd() < 0.27) {
      await this.ev('skip', { s, st: c.st });
      return;
    }
    const u = a.t === 'ult',
      m = u ? { id: 'ult', n: ULT[SPECIES[c.sp].el[0]], el: SPECIES[c.sp].el[0], pow: 165, cost: 0, an: 'nefes' } : MOVES[a.id];
    if (u) {
      if (s === 0) this.uyum = 0;
      else S.ulted = true;
    }
    S.en -= m.cost;
    if (!m.cost && m.pow && !u) S.en = Math.min(MAX_EN, S.en + 1);
    await this.ev('use', { s, m, u });
    if (m.pow) {
      let g = 1;
      if (s === 0) g = await this.io.timing(this, m);
      else g = await this.io.guard(this, m);
      const tm = s === 0 ? [0, 1, 1.15, 1.35][g] : [0, 1, 0.82, 0.62][g];
      const cr = this.rnd() < 0.06 + (m.crit || 0) + (c.huy === 'kismetli' ? 0.08 : 0) && !(s === 1 && g === 3),
        e = this.dmg(s, m, { t: tm });
      let n = Math.max(1, Math.round(e.n * (cr ? 1.5 : 1) * (0.93 + this.rnd() * 0.14)));
      let ab = 0;
      if (T.sh > 0) {
        ab = Math.min(T.sh, n);
        T.sh -= ab;
        n -= ab;
      }
      n = Math.min(n, d.hp);
      d.hp -= n;
      if (s === 0) this.addUyum((g === 3 ? 13 : g === 2 ? 8 : 5) + (e.k > 1 ? 3 : 0));
      else this.addUyum((g === 3 ? 9 : g === 2 ? 5 : 2) + 3);
      await this.ev('hit', { s, m, n, ab, k: e.k, cr, g, u });
      if (m.drain && n) {
        const h = Math.min(stats(c).can - c.hp, Math.round(n * m.drain));
        if (h > 0) {
          c.hp += h;
          await this.ev('heal', { s, n: h });
        }
      }
      if (d.st === 'uyku' && d.hp > 0 && this.rnd() < 0.6) {
        d.st = null;
        await this.ev('cure', { s: 1 - s, st: 'uyku' });
      }
    } else await this.ev('support', { s, m });
    if (m.heal) {
      const M = stats(c).can,
        h = Math.min(M - c.hp, Math.round((M * m.heal) / (c.boss || 1)));
      c.hp += h;
      await this.ev('heal', { s, n: h });
    }
    if (m.cure && c.st) {
      const st = c.st;
      c.st = null;
      await this.ev('cure', { s, st });
    }
    if (m.shield) {
      S.sh = Math.round((stats(c).can * m.shield) / (c.boss || 1));
      await this.ev('shield', { s, n: S.sh });
    }
    if (m.en) {
      S.en = Math.min(MAX_EN, S.en + m.en);
      await this.ev('energy', { s, n: m.en });
    }
    if (m.self) await this.buff(s, m.self);
    if (d.hp > 0) {
      if (m.foe) await this.buff(1 - s, m.foe);
      if (m.st && !d.st && this.rnd() < m.st[1] * (d.boss ? 0.5 : 1)) {
        d.st = m.st[0];
        d.stT = STATUS[d.st].turns + (this.rnd() < 0.5 ? 1 : 0);
        await this.ev('status', { s: 1 - s, st: d.st });
      } else if (m.st && !m.pow) await this.ev('nope', { s: 1 - s });
    }
  }
  async buff(s, b) {
    const S = this.S[s];
    for (const k in b) {
      const o = S.sg[k];
      S.sg[k] = Math.max(-3, Math.min(3, o + b[k]));
      await this.ev('buff', { s, k, d: S.sg[k] - o, up: b[k] > 0 });
    }
  }
  async tick(s) {
    const c = this.cur(s),
      o = this.cur(1 - s);
    if (c.hp <= 0 || !c.st) return;
    if (c.st === 'yanik' || c.st === 'sarmasik') {
      const n = Math.min(c.hp, Math.max(1, Math.round((stats(c).can / (c.boss || 1)) * (c.st === 'yanik' ? 0.065 : 0.06))));
      c.hp -= n;
      await this.ev('dot', { s, n, st: c.st });
      if (c.st === 'sarmasik' && o.hp > 0) {
        const h = Math.min(n, stats(o).can - o.hp);
        o.hp += h;
        if (h) await this.ev('heal', { s: 1 - s, n: h });
      }
    }
    if (--c.stT <= 0 && c.hp > 0) {
      const st = c.st;
      c.st = null;
      await this.ev('cure', { s, st });
    }
  }
  async faints() {
    if (this.foe.hp <= 0 && !this.foe.gone) {
      const f = this.foe;
      f.gone = true;
      f.st = null;
      await this.ev('faint', { s: 1 });
      const gain = [];
      for (const c of this.S[0].team) {
        const n = Math.round(xpFor(f, c, !this.wild) * (this.xpk || 1) * (c.hp <= 0 ? 0.5 : this.part.has(c.id) ? 1 : 0.65));
        const from = { lv: c.lv, xp: c.xp };
        gain.push({ c, n, from, ups: addXp(c, n) });
      }
      await this.ev('xp', { gain });
      this.part = new Set(this.me.hp > 0 ? [this.me.id] : []);
      const nx = this.S[1].team.findIndex(c => c.hp > 0);
      if (nx < 0) return 'win';
      if (this.me.hp > 0) await this.swap(1, nx, true);
      else this.pend = nx;
    }
    if (this.me.hp <= 0) {
      this.me.st = null;
      await this.ev('faint', { s: 0 });
      if (!this.S[0].team.some(c => c.hp > 0)) return 'lose';
      const i = await this.io.next(this);
      await this.swap(0, i, true);
      if (this.pend != null) {
        const n = this.pend;
        this.pend = null;
        await this.swap(1, n, true);
      }
    }
    return null;
  }
  foeAct() {
    const S = this.S[1],
      c = this.foe,
      d = this.me,
      r = this.rnd,
      M = stats(c),
      h = c.hp / M.can;
    if (this.ult && c.boss && !S.ulted && h < 0.5) return { t: 'ult' };
    const L = c.mv.map(id => MOVES[id]).filter(m => m.cost <= S.en);
    if (!this.ai) {
      const w = L.map(m => (m.pow ? 1 + m.cost * 0.6 : 0.5)),
        T = w.reduce((a, b) => a + b, 0);
      let x = r() * T;
      for (let i = 0; i < L.length; i++) if ((x -= w[i]) <= 0) return { t: 'move', id: L[i].id };
      return { t: 'move', id: L[0].id };
    }
    let best = null,
      bs = -1;
    for (const m of L) {
      let s;
      if (m.pow) {
        const n = this.dmg(1, m).n;
        s = Math.min(1.25, n / d.hp) * 1.1 + (n >= d.hp ? 0.8 : 0) - m.cost * 0.05 + (m.st && !d.st ? m.st[1] * 0.15 : 0);
      } else {
        s = 0;
        if (m.heal) s += h < 0.45 ? 0.95 : 0;
        if (m.shield) s += S.sh ? 0 : 0.42;
        if (m.self) s += (m.self.guc ? (S.sg.guc < 2 ? 0.4 : 0) : 0.12) * (h > 0.5 ? 1 : 0.4);
        if (m.en) s += S.en < 3 ? 0.42 : 0;
        if (m.st) s += d.st ? 0 : 0.5 * m.st[1];
        if (m.foe) s += S.f2 ? 0.05 : 0.32;
      }
      s *= 1 + (r() - 0.5) * (this.ai === 1 ? 0.9 : this.ai === 2 ? 0.5 : 0.25);
      if (s > bs) {
        bs = s;
        best = m;
      }
    }
    if (best.foe && !best.pow) S.f2 = true;
    return { t: 'move', id: best.id };
  }
}
export function applyItem(it, c, team) {
  const one = x => {
    const M = stats(x).can;
    let n = 0;
    if (it.revive && x.hp <= 0) {
      x.hp = Math.round(M * it.revive);
      n = x.hp;
    } else if (it.heal && x.hp > 0) {
      const h = Math.min(M - x.hp, Math.round(it.heal * (x.huy === 'obur' ? 1.3 : 1)));
      x.hp += h;
      n = h;
    }
    if (it.cure) {
      x.st = null;
      x.stT = 0;
    }
    return n;
  };
  if (it.use === 'takim') {
    team.forEach(one);
    return -1;
  }
  if (it.lvl) {
    return addXp(c, need(c.lv) - c.xp);
  }
  return one(c);
}
export function canUse(it, c) {
  const M = stats(c).can;
  if (it.revive && it.use === 'yaren') return c.hp <= 0;
  if (it.heal && !it.revive) return c.hp > 0 && c.hp < M;
  if (it.cure) return !!c.st;
  if (it.lvl) return c.lv < MAX_LV && c.hp > 0;
  return true;
}
