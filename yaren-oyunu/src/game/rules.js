// Savaş kuralları: görselden bağımsız. io ile konuşur (io.choose, io.timing, io.guard, io.ev, io.bond)
// Reis kuralları reis.js, rakip zekâsı zeka.js dosyasındadır; ikisini çok kişilik savaş (meydan.js) da kullanır.
import { SPECIES } from '../data/species.js';
import { MOVES, ULT, esi } from '../data/moves.js';
import { eff, STATUS } from '../data/elements.js';
import { OZ, HUY, MARIFET, CV_MAX, EM_MAX, EM_TOP, cvK, emK } from '../data/ozellik.js';
import { ITEMS } from '../data/items.js';
import { Reis, unuttu } from './reis.js';
import { aiSev, degisSec, hamleSec, ikramSec, siradaki } from './zeka.js';
export const MAX_LV = 80,
  MAX_EN = 6,
  KOL = 0.5;
/** zorluk: 0 Masal, 1 Yolcu, 2 Usta. gelen: rakibin hasar çarpanı, odul: akçe ve tecrübe çarpanı */
export const ZOR = [
  { n: 'Masal', gelen: 0.72, odul: 1, d: 'Rahat bir yolculuk. Rakipler yumuşak vurur, ottomon değiştirmez.' },
  { n: 'Yolcu', gelen: 1.1, odul: 1, d: 'Dengeli. Ustalar düşünür, reisler kendi oyununu oynar.' },
  { n: 'Usta', gelen: 1.25, odul: 1.25, d: 'Zorlu. Her hoca akıllı oynar; akçe ve tecrübe dörtte bir fazladır.' },
];
/** yol uzadıkça rakipler de ustalaşır: takım beş kişi olunca (sv 16-32) vuruşları kademe kademe ağırlaşır. Masal'da yoktur */
export const kademe = (lv, zor) => (zor ? 1 + 0.35 * Math.max(0, Math.min(1, (lv - 16) / 16)) : 1);
export const zorluk = z => ZOR[z] || ZOR[1];
let uid = 1;
export const setUid = n => {
  uid = Math.max(uid, n);
};
export const need = lv => Math.round(16 + lv * 7 + lv * lv * 1.9);
const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
/** altı özellik: türün yaradılışı × seviye × cevher × emek × huy */
export function stats(c) {
  const B = SPECIES[c.sp].B,
    k = 1 + c.lv * 0.09,
    h = HUY[c.huy],
    o = {};
  for (let i = 0; i < 6; i++) {
    const q = OZ[i],
      g = cvK(c.cv ? c.cv[i] : 15) * (c.em ? emK(c.em[i]) : 1);
    o[q] = i ? Math.round(B[q] * k * g * (h?.a === q ? 1.1 : h?.e === q ? 0.9 : 1)) : Math.round((B.can * k * 1.95 + 12) * g * (c.boss || 1));
  }
  return o;
}
/** hareketin türü: yazılı değilse (Ottomon Nefesi, reislerin büyük vuruşu) sahibinin güçlü yanı */
export const turu = (m, c) => {
  if (m.tr) return m.tr;
  const s = stats(c);
  return s.guc >= s.yet ? 'f' : 'y';
};
const oran = c => c.hp / stats(c).can,
  ZAYIF = { yanik: { f: 0.72, y: 1 }, urkek: { f: 0.88, y: 0.62 } };
/** fiziksel vuruşta Güç ile Savunma, yetenek vuruşunda Yetenek ile Direnç karşılaşır. a vuran, d yiyen, sa/sd kademeleri → {t, n: ham hasar} */
export function carpis(a, sa, d, sd, m) {
  const t = turu(m, a),
    x = stats(a),
    y = stats(d),
    [p, q] = t === 'f' ? ['guc', 'sav'] : ['yet', 'dir'],
    A = x[p] * stage(sa[p]),
    D = y[q] * stage(sd[q]);
  return {
    t,
    n:
      (((m.pow / 50) * A * A) / (A + D)) *
      0.92 *
      (ZAYIF[a.st]?.[t] ?? 1) *
      (MARIFET[a.mr]?.v?.(a, d, t, oran) ?? 1) *
      (MARIFET[d.mr]?.g?.(d, t, oran) ?? 1),
  };
}
export const kritik = (c, m) => 0.06 + (m.crit || 0) + (c.mr === 'kismetli' ? 0.08 : 0);
/** durum etkisinin süresi (yarım: rastgele uzayan tur) */
export const durumSure = (c, st, yarim) => Math.max(1, STATUS[st].turns + (yarim ? 1 : 0) - (c.mr === 'sogukkanli' ? 1 : 0));
/** kademe değişimi tek yazıda çıksın diye aynı yöndeki eş özellikler birleşir → [[özellikler], değer] */
export function kademeler(b) {
  const L = [];
  for (const [x, y] of [
    ['guc', 'yet'],
    ['sav', 'dir'],
  ])
    if (b[x] && b[x] === b[y]) L.push([[x, y], b[x]]);
    else for (const k of [x, y]) if (b[k]) L.push([[k], b[k]]);
  if (b.hiz) L.push([['hiz'], b.hiz]);
  return L;
}
/** kademeleri işler: her küme için [ad ('guc+yet' gibi), değişim, yukarı mı] */
export const kademeIsle = (sg, b) =>
  kademeler(b).map(([K, v]) => {
    let d = 0;
    for (const k of K) {
      const o = sg[k];
      sg[k] = Math.max(-3, Math.min(3, o + v));
      if (sg[k] - o) d = sg[k] - o;
    }
    return [K.join('+'), d, v > 0];
  });
/** kartta görünecek kademeler: [ad, değer] */
export const kademeYaz = sg => kademeler(sg).map(([K, v]) => [K.join('+'), v]);
// ---------- cevher, emek, huy, marifet ----------
export const cevherTop = c => (c.cv || []).reduce((a, b) => a + b, 0);
export const emekTop = c => (c.em || []).reduce((a, b) => a + b, 0);
/** türün asıl vuruş özelliği */
export const asil = c => (SPECIES[c.sp].eg === 'y' ? 'yet' : SPECIES[c.sp].eg === 'f' ? 'guc' : stats({ ...c, huy: null }).yet > stats({ ...c, huy: null }).guc ? 'yet' : 'guc');
/** n emek ekler (tek özellik en çok 100, toplam 240); gerçekten eklenen döner */
export function emekVer(c, i, n) {
  c.em = c.em || [0, 0, 0, 0, 0, 0];
  const a = stats(c).can,
    v = Math.max(0, Math.min(Math.round(n), EM_MAX - c.em[i], EM_TOP - emekTop(c)));
  c.em[i] += v;
  if (!i && v && c.hp > 0) c.hp += stats(c).can - a;
  return v;
}
/** yenilen rakipten kazanılan emek → [[özellik sırası, miktar]] */
export function emekKazan(c, f, k = 1) {
  const L = [];
  SPECIES[f.sp].ye.forEach((n, i) => {
    if (!n) return;
    const v = emekVer(c, i, n * k * (f.basi ? 1.5 : f.boss ? 2.5 : 1) * (c.mr === 'caliskan' ? 1.5 : 1));
    if (v) L.push([i, v]);
  });
  return L;
}
/** iki kişinin karşısındaki reisin can payı: takımların emeği arttıkça büyür */
export const ciftPay = lv => 1 + 0.13 * Math.max(0, Math.min(1, (lv - 14) / 34));
/** [en az, en çok cevher, 54. seviyedeki emek] */
const YETIS = [
  [5, 20, 50],
  [5, 20, 50],
  [6, 21, 75],
  [6, 21, 70],
];
/** hocaların ve reislerin yetiştirilmiş ottomonu: sev 1 acemi, 2 usta, 3 bekçi */
export function yetistir(c, sev, r = Math.random) {
  const [lo, hi, top] = YETIS[Math.max(0, Math.min(3, sev))],
    s = asil(c),
    T = top * Math.max(0, Math.min(1, (c.lv - 8) / 46)),
    ek = c.lv % 2 ? 'sav' : 'dir';
  c.cv = OZ.map(() => lo + Math.floor(r() * (hi - lo + 1)));
  c.em = OZ.map(k => Math.min(EM_MAX, Math.round(T * (k === s ? 0.42 : k === 'can' ? 0.3 : k === 'hiz' ? 0.18 : k === ek ? 0.1 : 0))));
  if (sev > 1) {
    const L = Object.keys(HUY).filter(k => HUY[k].a && HUY[k].e !== s && (HUY[k].a === s || HUY[k].a === 'hiz'));
    c.huy = pick(L, r);
  }
  c.yt = 1;
  return c;
}
/** 2.2'den önceki ottomon: seviyesinin emeğini, ortalamanın üstünde bir cevheri ve yaradılışına uygun bir huyu olur; hareketleri türünün eşlerine döner */
export function gelistir(c) {
  if (c.cv && c.em && HUY[c.huy]) return false;
  let s = (Math.imul((c.id || 1) ^ 0x51ed27, 2654435761) ^ (c.lv * 7919 + SPECIES[c.sp].no * 104729)) >>> 0;
  const r = () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    k = c.hp / stats(c).can,
    a = asil(c),
    z = a === 'guc' ? 'yet' : 'guc',
    eski = { cesur: a, sabirli: 'dir', inatci: 'sav', kipir: 'hiz' }[c.huy];
  c.mr = MARIFET[c.huy] ? c.huy : c.mr || pick(Object.keys(MARIFET), r);
  c.cv = OZ.map(() => 14 + Math.floor(r() * 16));
  if (c.huy === 'sabirli') c.cv[0] = CV_MAX;
  c.huy = pick(
    Object.keys(HUY).filter(q => HUY[q].e === z && (!eski || HUY[q].a === eski)),
    r,
  );
  const T = 200 * Math.max(0, Math.min(1, (c.lv - 5) / 50));
  c.em = OZ.map(q => Math.min(EM_MAX, Math.round(T * (q === a ? 0.45 : q === 'can' ? 0.35 : q === 'hiz' ? 0.2 : 0))));
  const L = new Set(SPECIES[c.sp].L.map(x => x[1]));
  c.mv = c.mv.map(m => (!L.has(m) && L.has(esi(m)) && !c.mv.includes(esi(m)) ? esi(m) : m));
  c.hp = c.hp > 0 ? Math.max(1, Math.round(stats(c).can * Math.min(1, k))) : 0;
  return true;
}
export const learnable = (sp, lv) => SPECIES[sp].L.filter(([l]) => l <= lv).map(x => x[1]);
/** dengeli 4'lü: temel vuruş, ucuz ve güçlü bir hareket, ağır ya da başka elementten bir hareket, bir destek */
export function defaultMoves(sp, lv) {
  const all = learnable(sp, lv),
    at = all.filter(m => MOVES[m].pow),
    su = all.filter(m => !MOVES[m].pow),
    el = SPECIES[sp].el,
    B = SPECIES[sp].B,
    deg = m => MOVES[m].pow * (el.includes(MOVES[m].el) ? 1.2 : 1) * (MOVES[m].tr === 'f' ? B.guc : B.yet),
    out = [at[0]],
    al = L => {
      const m = L.filter(x => !out.includes(x)).sort((a, b) => deg(b) - deg(a))[0];
      if (m) out.push(m);
      return m;
    };
  const o = al(at.filter(m => MOVES[m].cost && MOVES[m].cost < 3)),
    baska = m => !o || MOVES[m].el !== MOVES[o].el;
  if (!al(at.filter(m => MOVES[m].cost > 2))) al(at.filter(m => MOVES[m].cost && baska(m))) || al(at.filter(m => MOVES[m].cost));
  if (su.length) out.push(su[su.length - 1]);
  else al(at.filter(m => MOVES[m].cost && baska(m)));
  for (const m of all) if (out.length < 4 && !out.includes(m)) out.push(m);
  return out.slice(0, 4);
}
/** doğuştan bir cevher (0-30). Düşük değerler daha sık gelir: 23 ottomondan ancak biri Nadide ya da üstü doğar */
const cvZar = r => Math.floor(r() ** 1.3 * (CV_MAX + 1));
export function make(sp, lv, o = {}) {
  const r = o.rnd || Math.random;
  const c = {
    id: o.id ?? uid++,
    sp,
    lv,
    xp: 0,
    huy: o.huy || pick(Object.keys(HUY), r),
    mr: o.mr || pick(Object.keys(MARIFET), r),
    cv: o.cv ? [...o.cv] : OZ.map(() => cvZar(r)),
    em: o.em ? [...o.em] : [0, 0, 0, 0, 0, 0],
    mv: o.mv || defaultMoves(sp, lv),
    kn: learnable(sp, lv),
    st: null,
    stT: 0,
  };
  // efsanelerin üç, ışıltılıların iki, sürü başlarının bir cevheri tamdır
  if (!o.cv && (o.shiny || o.basi || SPECIES[sp].leg)) {
    const L = [0, 1, 2, 3, 4, 5].sort((a, b) => c.cv[b] - c.cv[a]);
    for (const i of L.slice(0, SPECIES[sp].leg ? 3 : o.shiny ? 2 : 1)) c.cv[i] = CV_MAX;
  }
  if (o.boss && !o.basi) yetistir(c, 3, r);
  else if (o.mist) yetistir(c, 1, r);
  if (o.shiny) c.sh = 1;
  if (o.mist) c.mist = 1;
  if (o.boss) c.boss = o.boss;
  if (o.basi) c.basi = 1;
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
  c.xp += Math.round(n * (c.mr === 'merakli' ? 1.15 : 1));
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
  // 48'den sonra yol uzar; rakibini geçen yaren yavaşlar, geride kalan çabuk yetişir
  const uzun = 1 + 0.7 * Math.max(0, Math.min(1, (foe.lv - 46) / 8)),
    fazla = Math.max(0.2, 1 - 0.13 * Math.max(0, c.lv - foe.lv - 1));
  return (need(foe.lv) / (2.9 * uzun)) * Math.max(0.3, Math.min(2.2, (foe.lv / c.lv) ** 1.8)) * fazla * (trainer ? 1.35 : 1) * (0.85 + tot / 330);
};
export function bondChance(foe, oil, q, extra = 0) {
  const h = foe.hp / stats(foe).can,
    s = SPECIES[foe.sp];
  return Math.max(0.01, Math.min(1, s.r * (1.18 - 0.88 * h) * ITEMS[oil].k * (foe.st ? 1.3 : 1) * q + extra));
}

/** Ahenk: art arda farklı elementle vurdukça küçük ek (en çok üç basamak) */
export const UZUN = 20;
export const AHENK = 0.06;
export const ahenk = (S, m) => (S.zin?.el && S.zin.el !== m.el ? Math.min(3, S.zin.n + 1) : 0);
export const ahenkIsle = (S, m) => {
  S.zin = { el: m.el, n: ahenk(S, m) };
};
/** hareketin duruma bağlı ek gücü: fir = rakipte durum etkisi varken */
export const ekGuc = (m, d) => (m.fir && d.st ? m.fir : 1);
export const sifir = () => ({ guc: 0, yet: 0, sav: 0, dir: 0, hiz: 0 });

export class Battle {
  /**
   * o: {team, foes, wild, boss, ai(0-3), io, rnd, easy, first(+ışık), uyum, noflee, ult,
   *     zor (0-2), reis (reis kitabındaki ad), canta (rakibin yiyecekleri), saha (meydan kuralı), yab: 'kacar'|'kizar'}
   * saha: {n, el, k, isik, sifa, hepsi, ters, kalkan} · el+k: o element k kat güçlü
   */
  constructor(o) {
    Object.assign(this, { rnd: Math.random, ai: 0, easy: 1, uyum: 0, inv: {}, round: 0, bondX: 0, zor: 1, reis: null, saha: null, yab: null }, o);
    this.aiS = aiSev(this.ai, this.zor);
    this.canta = this.zor ? [...(o.canta || [])] : [];
    const yuva = (side, team, i, en) => ({ side, team, i, en, sg: sifir(), sh: 0, kol: 0, zin: null, unut: null, degis: 0, taze: 0 });
    this.S = [
      yuva(
        0,
        o.team,
        o.team.findIndex(c => c.hp > 0),
        2 + (o.first || 0),
      ),
      yuva(1, o.foes, 0, 2),
    ];
    this.rs = null;
    this.niy = null;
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
  // ---------- reis ----------
  /** sahneye reis çıktıysa kitabını aç */
  async reisGir() {
    const c = this.foe;
    if (!c.boss || c.basi || this.rs) return;
    this.rs = new Reis(this.reis || c.sp, {
      zor: this.zor,
      y: this.S[1],
      r: () => this.rnd(),
      c: () => this.foe,
      K: () => (this.me.hp > 0 ? [{ c: this.me, S: this.S[0], n: 0 }] : []),
      T: () => [this.S[0].team],
      ev: (t, d) => this.ev(t, { s: 1, ...d }),
      buff: b => this.buff(1, b),
      can: n => this.ev('heal', { s: 1, n }),
      durum: (h, st) => this.durum(0, st),
    });
    await this.rs.gir();
  }
  async durum(s, st) {
    const d = this.cur(s);
    d.st = st;
    d.stT = durumSure(d, st, this.rnd() < 0.5);
    await this.ev('status', { s, st });
  }
  spd(s) {
    const c = this.cur(s);
    return stats(c).hiz * stage(this.S[s].sg.hiz) * (c.st === 'donuk' ? 0.5 : 1);
  }
  /** uzayan savaşta yorgunluk: 20. turdan sonra vuruşlar ağırlaşır, şifa azalır (savaş kilitlenmez) */
  get yor() {
    return Math.max(0, this.round - UZUN);
  }
  /** beklenen hasar (zamanlama hariç) */
  dmg(s, m, o = {}) {
    const a = this.cur(s),
      d = this.cur(1 - s),
      S = this.S[s],
      sil = S.unut?.t === 'element',
      v = carpis(a, S.sg, d, this.S[1 - s].sg, m),
      k = sil ? 1 : eff(m.el, SPECIES[d.sp].el),
      sh = this.saha;
    return {
      k,
      t: v.t,
      n:
        v.n *
        (!sil && SPECIES[a.sp].el.includes(m.el) ? 1.2 : 1) *
        k *
        (s === 1 ? this.easy * kademe(a.lv, this.zor) : this.gucK || 1) *
        ekGuc(m, d) *
        (s === 0 || this.zor > 1 ? 1 + AHENK * ahenk(S, m) : 1) *
        (sh ? (sh.el === m.el ? sh.k : 1) * (sh.hepsi || 1) : 1) *
        (this.rs ? (s === 0 ? this.rs.al(m) : this.rs.ver(m, this.S[0], d)) : 1) *
        (1 + this.yor * 0.08) *
        (o.t || 1),
    };
  }
  addUyum(n) {
    if (this.S[0].unut?.t === 'uyum') return;
    this.uyum = Math.min(100, this.uyum + n * (this.me.mr === 'sicak' ? 1.3 : 1));
  }
  /** Yaren Nefesi hazır mı (Unutuş uyumu sildiyse değil) */
  get nefes() {
    return this.uyum >= 100 && this.S[0].unut?.t !== 'uyum';
  }
  /** rakibin bu turki işi. Reisinki oyuncu seçmeden önce bellidir ve ekranda niyet olarak görünür */
  async turBasi() {
    for (const x of this.S) x.kol = 0;
    this.niy = null;
    if (this.rs) {
      let p = await this.rs.tur();
      if (!p) {
        p = this.foeAct();
        this.rs.niyet(p);
      }
      this.niy = this.rs.nt;
      await this.ev('niyet', { s: 1, R: this.rs, nt: this.niy });
      return p;
    }
    return this.wild && this.yab && !this.foe.mist && !this.noflee ? this.yaban() : null;
  }
  /** yabaninin huyu: ürkek olan önce kaçacağını belli eder, öfkeli olan bir kez coşar */
  async yaban() {
    const c = this.foe,
      h = c.hp / stats(c).can;
    if (this.kacar) {
      this.kacar = 0;
      return { t: 'kac' };
    }
    if (this.yab === 'kacar' && this.zor && h < 0.4 && !this.kacti && this.rnd() < 0.45) {
      this.kacar = this.kacti = 1;
      this.niy = { t: 'kacacak' };
      await this.ev('niyet', { s: 1, nt: this.niy });
    } else if (this.yab === 'kizar' && h < 0.55 && !this.kizdi && this.rnd() < 0.55) {
      this.kizdi = 1;
      await this.ev('kizdi', { s: 1 });
      await this.buff(1, { guc: 1, yet: 1 });
    }
    return null;
  }
  async run() {
    await this.ev('start');
    if (this.saha?.kalkan) for (const s of [0, 1]) this.S[s].sh = Math.round(stats(this.cur(s)).can * this.saha.kalkan);
    if (this.saha) await this.ev('saha', { saha: this.saha });
    await this.reisGir();
    for (;;) {
      this.round++;
      const plan = await this.turBasi(),
        p = await this.io.choose(this);
      if (p.t === 'flee') {
        if (await this.flee()) return this.end('flee');
      }
      const f = plan || this.foeAct();
      const q = [];
      if (p.t === 'kolla') await this.kolla(0);
      if (f.t === 'kolla') await this.kolla(1);
      else if (f.t === 'swap') await this.swap(1, f.i);
      else if (f.t === 'ikram') await this.ikram(f.id);
      if (p.t === 'move' || p.t === 'ult') q.push([0, p]);
      else if (p.t === 'swap') {
        await this.swap(0, p.i);
      } else if (p.t === 'item') await this.item(p.id, p.i);
      else if (p.t === 'bond') {
        if (await this.bond(p.oil)) return this.end('bond');
      }
      if (['move', 'ult', 'buyuk', 'topla', 'bos'].includes(f.t)) q.push([1, f]);
      if (q.length === 2) {
        const pr = a => (a.t === 'move' ? MOVES[a.id].prio || 0 : 0),
          x = pr(p) - pr(f),
          sp = (this.spd(0) - this.spd(1)) * (this.saha?.ters ? -1 : 1);
        if (x < 0 || (x === 0 && (sp < 0 || (sp === 0 && this.rnd() < 0.5)))) q.reverse();
      }
      let stop = null;
      for (const [s, a] of q) {
        if (this.cur(s).hp <= 0 || this.cur(1 - s).hp <= 0) continue;
        await this.act(s, a);
        stop = await this.faints();
        if (stop) return this.end(stop);
      }
      if (f.t === 'kac' && this.foe.hp > 0) {
        const ok = !['uyku', 'donuk', 'uyusuk', 'sarmasik'].includes(this.foe.st);
        await this.ev('kacti', { s: 1, ok });
        if (ok) return this.end('flee');
      }
      for (const s of [0, 1]) await this.tick(s);
      stop = await this.faints();
      if (stop) return this.end(stop);
      if (this.rs) await this.rs.tick();
      for (const x of this.S) {
        x.taze = Math.max(0, x.taze - 1);
        if (x.side || !this.rs || this.rs.isikVar) x.en = Math.min(MAX_EN, x.en + 1 + (this.saha?.isik || 0));
      }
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
  /** Kolla: o tur gelen hasar yarıya iner, bir Işık fazladan dolar */
  async kolla(s) {
    this.S[s].kol = 1;
    this.S[s].en = Math.min(MAX_EN, this.S[s].en + 1);
    await this.ev('kolla', { s });
  }
  async swap(s, i, forced) {
    const S = this.S[s];
    await this.ev('recall', { s, forced });
    S.i = i;
    S.sg = sifir();
    S.sh = 0;
    S.f2 = 0;
    if (S.unut && S.unut.t !== 'uyum') S.unut = null;
    if (forced) S.en = Math.max(S.en, 2);
    else if (s === 1) {
      S.degis++;
      S.taze = 3;
    }
    if (s === 0) this.part.add(this.me.id);
    await this.ev('enter', { s, forced });
    if (s === 1) await this.reisGir();
  }
  async item(id, i) {
    const it = ITEMS[id],
      c = this.S[0].team[i ?? this.S[0].i];
    this.inv[id]--;
    if (it.en) this.S[0].en = Math.min(MAX_EN, this.S[0].en + it.en);
    const r = applyItem(it, c, this.S[0].team);
    await this.ev('item', { id, c, r });
  }
  /** rakip hoca cebinden yarenine bir şey yedirir */
  async ikram(id) {
    const c = this.foe,
      M = stats(c).can;
    this.canta.splice(this.canta.indexOf(id), 1);
    const n = Math.min(M - c.hp, Math.max(Math.round(M * 0.3), Math.min(Math.round(M * 0.5), ITEMS[id].heal || 0)));
    c.hp += n;
    if (ITEMS[id].cure) c.st = null;
    await this.ev('ikram', { s: 1, id, n });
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
      d = this.cur(1 - s),
      R = this.rs;
    if (c.st === 'uyku') {
      await this.ev('skip', { s, st: 'uyku' });
      return;
    }
    if (s === 1 && R && a.t !== 'bos' && R.d.x > 0) {
      R.d.x = 0;
      R.d.sr = 1;
      if (a.t === 'topla') R.d.tp = 0;
      await this.ev('bos', { s, R, nt: { t: 'sersem' } });
      return;
    }
    if ((c.st === 'uyusuk' || c.st === 'donuk') && this.rnd() < 0.27) {
      await this.ev('skip', { s, st: c.st });
      return;
    }
    if (a.t === 'bos') return this.ev('bos', { s, R, nt: R.nt });
    if (a.t === 'topla') return this.ev('topla', { s, R });
    let b = a.t === 'buyuk';
    if (b && !R.gecerli) {
      b = false;
      await this.ev('kural', { s, R, yaz: `${nameOf(c)} dengesini kaybetti, büyük vuruş boşa gitti!`, iyi: 1, ne: 'kir' });
      a = { t: 'move', id: c.mv.find(x => MOVES[x].pow && !MOVES[x].cost) || c.mv[0] };
    }
    const u = a.t === 'ult',
      m = b ? R.buyuk : u ? { id: 'ult', n: ULT[SPECIES[c.sp].el[0]], el: SPECIES[c.sp].el[0], pow: 165, cost: 0, an: 'nefes' } : MOVES[a.id];
    if (u) {
      if (s === 0) this.uyum = 0;
      else S.ulted = true;
    }
    S.en = Math.max(0, S.en - m.cost);
    if (!m.cost && m.pow && !u && !b) S.en = Math.min(MAX_EN, S.en + 1);
    await this.ev('use', { s, m, u, b });
    if (m.pow) {
      let g = 1;
      if (s === 0) g = await this.io.timing(this, m);
      else g = await this.io.guard(this, m);
      const tm = s === 0 ? [0, 1, 1.15, 1.35][g] : [0, 1, 0.82, 0.62][g];
      const cr = this.rnd() < kritik(c, m) && !(s === 1 && g === 3),
        ah = s === 0 || this.zor > 1 ? ahenk(S, m) : 0,
        e = this.dmg(s, m, { t: tm * (T.kol ? KOL : 1) });
      ahenkIsle(S, m);
      let n = Math.max(1, Math.round(e.n * (cr ? 1.5 : 1) * (0.93 + this.rnd() * 0.14)));
      let ab = 0;
      if (T.sh > 0) {
        ab = Math.min(T.sh, n);
        T.sh = m.kir ? 0 : T.sh - ab;
        if (!m.kir) n -= ab;
      }
      n = Math.min(n, d.hp - (s === 0 && R ? Math.min(d.hp, R.taban()) : 0));
      d.hp -= n;
      if (s === 0) this.addUyum((g === 3 ? 13 : g === 2 ? 8 : 5) + (e.k > 1 ? 3 : 0));
      else this.addUyum((g === 3 ? 9 : g === 2 ? 5 : 2) + 3 + (b && T.kol ? 10 : 0));
      const sav = s === 1 && (!!T.kol || g >= (this.zor ? 3 : 2) || (ab > 0 && !n));
      await this.ev('hit', { s, m, n, ab, k: e.k, tr: e.t, cr, g, u, b, ah, kol: T.kol, sav });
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
      if (R) {
        await R.zaman({ c: this.me, S: this.S[0], n: 0 }, g);
        if (s === 0) {
          await R.vuruldu({ m, k: e.k, g, n, c, S });
          await R.evre();
        } else {
          await R.vurdu({ m, S: T, c: d, n: 0, sav });
          if (b) await R.buyukSon();
        }
      }
    } else await this.ev('support', { s, m });
    if (m.heal) {
      const M = stats(c).can,
        h = Math.min(M - c.hp, Math.round(((M * m.heal) / (c.boss || 1)) * (this.saha?.sifa ?? 1) * Math.max(0.2, 1 - this.yor * 0.08)));
      c.hp += h;
      await this.ev('heal', { s, n: h });
    }
    if (m.cure && c.st) {
      const st = c.st;
      c.st = null;
      await this.ev('cure', { s, st });
    }
    if (m.shield) {
      S.sh = Math.max(S.sh, Math.round((stats(c).can * m.shield) / (c.boss || 1)));
      await this.ev('shield', { s, n: S.sh });
    }
    if (m.en) {
      S.en = Math.min(MAX_EN, S.en + m.en);
      await this.ev('energy', { s, n: m.en });
    }
    if (m.self) await this.buff(s, m.self);
    if (d.hp > 0) {
      if (m.temiz && Object.values(T.sg).some(x => x > 0)) {
        for (const k in T.sg) T.sg[k] = Math.min(0, T.sg[k]);
        await this.ev('temiz', { s: 1 - s });
      }
      if (m.foe) await this.buff(1 - s, m.foe);
      if (m.st && !d.st && this.rnd() < m.st[1] * (d.boss ? 0.5 : 1)) await this.durum(1 - s, m.st[0]);
      else if (m.st && !m.pow) await this.ev('nope', { s: 1 - s });
    }
  }
  async buff(s, b) {
    for (const [k, d, up] of kademeIsle(this.S[s].sg, b)) await this.ev('buff', { s, k, d, up });
  }
  async tick(s) {
    const c = this.cur(s),
      o = this.cur(1 - s);
    if (c.hp <= 0 || !c.st) return;
    if (c.st === 'yanik' || c.st === 'sarmasik') {
      const tb = s === 1 && this.rs ? this.rs.taban() : 0,
        n = Math.max(0, Math.min(c.hp - tb, Math.max(1, Math.round((stats(c).can / (c.boss || 1)) * (c.st === 'yanik' ? 0.065 : 0.06)))));
      c.hp -= n;
      await this.ev('dot', { s, n, st: c.st });
      if (c.st === 'sarmasik' && o.hp > 0) {
        const h = Math.min(n, stats(o).can - o.hp);
        o.hp += h;
        if (h) await this.ev('heal', { s: 1 - s, n: h });
      }
      if (s === 1 && this.rs) await this.rs.evre();
    }
    if (c.st && --c.stT <= 0 && c.hp > 0) {
      const st = c.st;
      c.st = null;
      await this.ev('cure', { s, st });
    }
  }
  async faints() {
    if (this.foe.hp <= 0 && !this.foe.gone && !(this.rs && (await this.rs.dus()))) {
      const f = this.foe;
      f.gone = true;
      f.st = null;
      this.rs = null;
      this.S[0].unut = null;
      await this.ev('faint', { s: 1 });
      const gain = [];
      for (const c of this.S[0].team) {
        const n = Math.round(
          xpFor(f, c, !this.wild) *
            (this.xpk || 1) *
            zorluk(this.zor).odul *
            (f.basi === 1 ? 1.5 : f.basi ? 1.15 : 1) *
            (c.hp <= 0 ? 0.5 : this.part.has(c.id) ? 1 : 0.65),
        );
        const from = { lv: c.lv, xp: c.xp };
        gain.push({ c, n, from, ups: addXp(c, n), em: this.part.has(c.id) ? emekKazan(c, f, this.wild ? 1 : 1.25) : [] });
      }
      await this.ev('xp', { gain });
      this.part = new Set(this.me.hp > 0 ? [this.me.id] : []);
      const nx = siradaki({ ai: this.aiS }, this.S[1], this.me.hp > 0 ? [this.me] : []);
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
  /** rakibin seçimi: değişme, ikram, siper ya da hareket (zeka.js) */
  foeAct() {
    const S = this.S[1],
      c = this.foe,
      me = this.me,
      b = {
        ai: this.aiS,
        r: () => this.rnd(),
        dmg: m => this.dmg(1, m),
        gelir: () => {
          let n = 0;
          for (const id of me.mv) if (MOVES[id].pow && MOVES[id].cost <= this.S[0].en) n = Math.max(n, this.dmg(0, MOVES[id]).n);
          return n;
        },
      };
    if (this.ult && c.boss && !this.rs && !S.ulted && c.hp / stats(c).can < 0.5) return { t: 'ult' };
    if (this.aiS > 1 && !this.wild) {
      const i = this.zor ? degisSec(b, S, [me]) : -1;
      if (i >= 0) return { t: 'swap', i };
      const id = ikramSec(b, S, this.canta);
      if (id) return { t: 'ikram', id };
    }
    if (this.aiS > 3 && this.nefes && !S.kold && this.rnd() < 0.6) {
      S.kold = 1;
      return { t: 'kolla' };
    }
    return hamleSec(b, S, [{ c: me, S: { ...this.S[0], uy: this.uyum }, n: 0 }]);
  }
  /** oyuncu bu hareketi seçebilir mi */
  olur(id) {
    return MOVES[id].cost <= this.S[0].en && !unuttu(this.S[0], id);
  }
}
export function applyItem(it, c, team) {
  if (it.gel) return 0;
  const one = x => {
    const M = stats(x).can;
    let n = 0;
    if (it.revive && x.hp <= 0) {
      x.hp = Math.round(M * it.revive);
      n = x.hp;
    } else if (it.heal && x.hp > 0) {
      const h = Math.min(M - x.hp, Math.round(it.heal * (x.mr === 'obur' ? 1.3 : 1)));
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
  if (it.gel) return it.em != null ? c.em[it.em] < EM_MAX && emekTop(c) < EM_TOP : it.cila ? c.cv.some(v => v < CV_MAX) : it.huyc ? true : emekTop(c) > 0;
  const M = stats(c).can;
  if (it.revive && it.use === 'yaren') return c.hp <= 0;
  if (it.heal && !it.revive) return c.hp > 0 && c.hp < M;
  if (it.cure) return !!c.st;
  if (it.lvl) return c.lv < MAX_LV && c.hp > 0;
  return true;
}
