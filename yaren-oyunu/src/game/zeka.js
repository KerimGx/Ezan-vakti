// Rakip zekâsı: tek kişilik ve çok kişilik savaşın ortak düşünme payı. Her rastgelelik b.r() ile çekilir.
import { MOVES } from '../data/moves.js';
import { SPECIES } from '../data/species.js';
import { eff } from '../data/elements.js';
import { asil, stats } from './rules.js';
/** ai: 0 yabani · 1 acemi · 2 usta · 3 bekçi · 4 bin bir gece / Usta zorluğu */
const OYNAK = [0, 0.9, 0.5, 0.25, 0.12];
/** zorluk: 0 Masal, 1 Yolcu, 2 Usta */
export const aiSev = (ai, zor) => (!ai ? 0 : zor === 0 ? Math.max(1, ai - 1) : zor === 2 ? Math.min(4, ai + 1) : ai);
/** bir yarenin karşıdakine en iyi element çarpanı ve ondan yiyebileceği en kötüsü */
export function denk(c, d) {
  let v = 0.4;
  for (const id of c.mv) {
    const m = MOVES[id];
    if (m.pow) v = Math.max(v, eff(m.el, SPECIES[d.sp].el) * (SPECIES[c.sp].el.includes(m.el) ? 1.2 : 1));
  }
  const y = Math.max(...SPECIES[d.sp].el.map(e => eff(e, SPECIES[c.sp].el)));
  return Math.log2(v / 1.2) - Math.log2(y);
}
/** kötü eşleşmede kim girsin: takım sırası ya da -1. S: yuva {team, i, degis}, D: karşıdakiler */
export function degisSec(b, S, D, dolu = []) {
  const c = S.team[S.i],
    hak = b.ai >= 3 ? 2 : b.ai === 2 ? 1 : 0;
  if (!hak || (S.degis || 0) >= hak || (c.boss && !c.basi) || S.taze || !D.length) return -1;
  const h = c.hp / stats(c).can;
  if (h < 0.3) return -1;
  const ort = x => D.reduce((a, d) => a + denk(x, d), 0) / D.length,
    v = ort(c);
  if (v > -0.25) return -1;
  let en = -1,
    ev = v + 0.5;
  S.team.forEach((x, i) => {
    if (i === S.i || x.hp <= 0 || (x.boss && !x.basi) || dolu.includes(i) || x.hp < stats(x).can * 0.45) return;
    const q = ort(x);
    if (q > ev) {
      ev = q;
      en = i;
    }
  });
  return en >= 0 && b.r() < (b.ai === 2 ? 0.6 : 0.85) ? en : -1;
}
/** yorulan yarenin yerine gelecek olan: usta rakip karşısındakine göre seçer, reis hep sona kalır */
export function siradaki(b, S, D, dolu = []) {
  const L = S.team.map((c, i) => i).filter(i => S.team[i].hp > 0 && !dolu.includes(i));
  if (!L.length) return -1;
  const N = L.filter(i => !S.team[i].boss),
    Q = N.length ? N : L;
  if (b.ai < 2 || Q.length < 2 || !D.length) return Q[0];
  let en = Q[0],
    ev = -99;
  for (const i of Q) {
    const v = D.reduce((a, d) => a + denk(S.team[i], d), 0);
    if (v > ev + 0.01) {
      ev = v;
      en = i;
    }
  }
  return en;
}
/** b: {ai, r, dmg(m, h) → {n, k}, gelir() → karşıdan beklenen en ağır vuruş} S: kendi yuvası, H: [{c, S, n}] hedefler → {t:'move', id, h} */
export function hamleSec(b, S, H) {
  const c = S.team[S.i],
    r = b.r,
    M = stats(c).can,
    h = c.hp / M,
    L = c.mv.map(id => MOVES[id]).filter(m => m.cost <= S.en),
    ai = b.ai;
  if (!L.length || !H.length) return { t: 'move', id: (L[0] || MOVES[c.mv[0]]).id, h: H[0]?.n };
  if (!ai) {
    const w = L.map(m => (m.pow ? 1 + m.cost * 0.6 : 0.5)),
      T = w.reduce((a, q) => a + q, 0),
      hd = H[H.length > 1 ? Math.floor(r() * H.length) : 0].n;
    let x = r() * T;
    for (let i = 0; i < L.length; i++) if ((x -= w[i]) <= 0) return { t: 'move', id: L[i].id, h: hd };
    return { t: 'move', id: L[0].id, h: hd };
  }
  const akil = ai >= 2,
    as = asil(c),
    vur = m => (m.self[as] ? as : null),
    gelen = akil ? b.gelir() : 0,
    tehlike = akil && gelen >= c.hp,
    omur = gelen ? c.hp / gelen - 0.6 : 2,
    oyn = OYNAK[ai] ?? 0.25;
  let top = 0,
    oldur = false;
  if (akil)
    for (const m of L)
      if (m.pow)
        for (const o of H) {
          const n = b.dmg(m, o).n;
          top = Math.max(top, n);
          if (n * 0.94 >= o.c.hp + (o.S.sh || 0)) oldur = true;
        }
  /* bir iki tur ışık biriktirmeye değer mi: çok daha ağır bir hareket az ötede */
  let birik = false;
  if (akil && !oldur && !tehlike && h > 0.4)
    for (const id of c.mv) {
      const m = MOVES[id];
      if (m.pow && m.cost > S.en && m.cost <= S.en + 2) for (const o of H) if (b.dmg(m, o).n > top * 1.45) birik = true;
    }
  let best = null,
    bs = -1;
  for (const m of L)
    for (const o of H) {
      const d = o.c,
        dh = d.hp / stats(d).can;
      let s;
      if (m.pow) {
        const n = b.dmg(m, o).n,
          can = d.hp + (akil ? o.S.sh || 0 : 0),
          ol = n >= can;
        s = Math.min(1.25, n / can) * 1.1 + (ol ? 0.8 : 0) - m.cost * (akil && ol ? 0.09 : 0.05) + (m.st && !d.st ? m.st[1] * 0.15 : 0);
        if (H.length > 1 && m.an === 'dalga') s += 0.3;
        if (akil) {
          if (birik && !m.cost) s += 0.45;
          if (tehlike && ol && (m.prio || 0) > 0) s += 0.4;
          if (m.drain && h < 0.6) s += 0.15;
          if (m.foe && !ol) s += 0.06;
        }
      } else if (!akil) {
        s = 0;
        if (m.heal) s += h < 0.45 ? 0.95 : 0;
        if (m.shield) s += S.sh ? 0 : 0.42;
        if (m.self) s += (vur(m) ? (S.sg[vur(m)] < 2 ? 0.4 : 0) : 0.12) * (h > 0.5 ? 1 : 0.4);
        if (m.en) s += S.en < 3 ? 0.42 : 0;
        if (m.st) s += d.st ? 0 : 0.5 * m.st[1];
        if (m.foe) s += S.f2 ? 0.05 : 0.32;
      } else {
        s = 0;
        const rahat = !oldur && !tehlike;
        if (m.heal) s += h < 0.5 && gelen < c.hp + M * m.heal * 0.9 ? 1.05 - h * 0.4 : 0;
        if (m.shield) s += S.sh || h < 0.2 ? 0 : (oldur ? 0.2 : 0.5) + (o.S.uy >= 90 ? 0.35 : 0);
        if (m.self) s += rahat && h > 0.5 ? (vur(m) ? (S.sg[vur(m)] < 2 ? 0.62 : 0) : (m.self.sav && S.sg.sav < 2) || (m.self.dir && S.sg.dir < 2) ? 0.3 : 0.1) : 0;
        if (m.en) s += rahat && S.en < 3 ? 0.5 : 0;
        if (m.st) s += d.st || oldur ? 0 : 0.85 * m.st[1] * (dh > 0.45 ? 1 : 0.4);
        if (m.foe) s += oldur || S.f2 ? 0.03 : 0.46 * (dh > 0.5 ? 1 : 0.5);
        s *= 0.7 * Math.min(1, omur);
      }
      s *= 1 + (r() - 0.5) * oyn;
      if (s > bs) {
        bs = s;
        best = { m, o };
      }
    }
  if (best.m.foe && !best.m.pow) S.f2 = 1;
  return { t: 'move', id: best.m.id, h: best.o.n };
}
/** cebindeki yiyeceği kullansın mı: eşya adı ya da null */
export function ikramSec(b, S, canta) {
  const c = S.team[S.i],
    h = c.hp / stats(c).can;
  if (!canta?.length || b.ai < 2 || c.boss || h > 0.4 || h < 0.08 || S.team.filter(x => x.hp > 0).length > 3) return null;
  return b.r() < 0.6 ? canta[0] : null;
}
