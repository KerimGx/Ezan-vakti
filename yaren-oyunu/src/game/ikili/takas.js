// Yaren takası ve hediye. Takas iki aşamalıdır ve her adım kayda yazılır: bağlantı ne zaman koparsa kopsun yaren ne kaybolur ne çoğalır.
//   çağıran (0)                           davetli (1)
//   yarenini günlüğe ayırır, tk1  →
//                                 ←  tk2  kendi yarenini ayırır; artık sözlüdür, tek başına dönemez
//   KESİNLEŞİR (gelen eklenir, deftere yazılır), tk3  →  gelen eklenir
// Çağıran kesinleşmeden önce tek başına vazgeçebilir (tk0). Davetli haber alamazsa yeniden buluşunca sorar (tq).
import { G } from '../../core.js';
import { S, give, inv, save, gunNo } from './ortak.js';
import { F } from '../field.js';
import { olay } from '../eklenti.js';
import { coz, paketle } from '../kopru.js';
import { evolve, heal, make, nameOf } from '../rules.js';
import { SPECIES } from '../../data/species.js';
import { ITEMS } from '../../data/items.js';
import { icon, itIcon } from '../../ui/dom.js';
import { toast } from '../../ui/hud.js';
import { sfx } from '../../audio.js';
import { etkinlik } from './cekirdek.js';
import { acik, dostVer } from './dostluk.js';
import { gorevIleri } from './hedef.js';
import { takasAc } from '../../ui/takaspanel.js';
/** el değiştirince büyüyen yarenler: tür → [en az seviye, dönüştüğü tür] */
export const YOLEV = {
  devecan: [20, 'kervansah'],
  taycik: [18, 'yilkihan'],
  kandilik: [18, 'avizar'],
  nazarcik: [20, 'nazarhan'],
  yildizik: [22, 'takimyildiz'],
  masalik: [52, 'kissahan'],
};
const HAFTA = 7 * 864e5,
  rid = () => Math.random().toString(36).slice(2, 12),
  on = () => (S.on = S.on || {});
export const paket = c => [paketle({ ...c, mist: 0, boss: 0, basi: 0 }, 1), c.xp | 0, c.kn || [], c.ilk || S.name];
/** gelen paket → yeni yaren (bozuksa null) */
export function acPaket(p) {
  if (!Array.isArray(p)) return null;
  const q = coz(p[0]);
  if (!q || SPECIES[q.sp].leg) return null;
  const c = make(q.sp, q.lv, { huy: q.huy, mr: q.mr, cv: q.cv, em: q.em, mv: q.mv, shiny: q.sh, nick: q.nick });
  c.xp = Math.max(0, Math.min(1e6, p[1] | 0));
  const D = c.kn;
  c.kn = [...new Set([...D, ...q.mv, ...(Array.isArray(p[2]) ? p[2].filter(m => typeof m === 'string').slice(0, 40) : [])])].filter(
    m => SPECIES[q.sp].L.some(x => x[1] === m) || q.mv.includes(m) || D.includes(m),
  );
  if (typeof p[3] === 'string') c.ilk = p[3].slice(0, 14);
  return c;
}
/** bu yaren verilebilir mi */
export function verilir(c) {
  if (SPECIES[c.sp].leg) return 'Efsaneler takas edilmez.';
  if (c.mist || c.gone) return 'Bu ottomon şimdi verilemez.';
  if (F.binek && F.binek.c === c) return 'Önce bineğinden in.';
  if (S.team.includes(c) && S.team.length < 2) return 'Takımında en az bir ottomon kalmalı.';
  return '';
}
export function alinir(c) {
  const u = Math.max(5, ...S.team.map(x => x.lv), ...S.box.map(x => x.lv)) + 5;
  return c.lv > u ? `Bu ottomon sana göre çok güçlü (en çok Sv ${u}).` : '';
}
const ayir = id => {
  for (const k of ['team', 'box']) {
    const i = S[k].findIndex(c => c.id === id);
    if (i >= 0) return [S[k].splice(i, 1)[0], k, i];
  }
  return null;
};
const koy = (c, k, i) => {
  if (k === 'team' && S.team.length < 5) S.team.splice(Math.min(i, S.team.length), 0, c);
  else S.box.push(c);
};
export const TK = {
  /** ekrandaki takas: { A, onay: {benim no, onun no, benim id, benim paket, onun paket}, son(sonuç) } */
  ek: null,
  /** çağıran: iki onay da tamam */
  basla(o) {
    const q = ayir(o.bid);
    if (!q) return false;
    const id = rid();
    on().tk = { id, rol: 0, ver: q[0], yk: q[1], yi: q[2], al: o.op, es: G.ark.oda?.es?.c, z: Date.now() };
    save();
    G.ark.yolla({ t: 'tk1', id, u: [o.bno, o.ono] });
    this.zam = setTimeout(() => this.geri(id), 14000 / (G.ark.hiz > 4 ? 2 : 1));
    return true;
  },
  /** çağıran: kesinleşmeden vazgeç */
  geri(id, sessiz) {
    const t = on().tk;
    if (!t || t.rol !== 0 || (id && t.id !== id)) return;
    clearTimeout(this.zam);
    koy(t.ver, t.yk, t.yi);
    delete on().tk;
    save();
    G.ark?.yolla({ t: 'tk0', id: t.id });
    if (!sessiz) this.ek?.son(null);
  },
  /** iki tarafta da: gelen yaren eklenir */
  tamam(t) {
    clearTimeout(this.zam);
    const c = acPaket(t.al),
      o = on();
    let ev = null;
    if (c) {
      const y = YOLEV[c.sp];
      if (y && c.lv >= y[0] && SPECIES[y[1]]) {
        ev = [c.sp, y[1]];
        evolve(c, y[1]);
      }
      heal(c);
      koy(c, t.yk, t.yi);
      S.got[c.sp] = S.seen[c.sp] = 1;
      if (ev) S.got[ev[0]] = S.seen[ev[0]] = 1;
    } else koy(t.ver, t.yk, t.yi);
    o.tkl = [...(o.tkl || []), t.id].slice(-30);
    o.tkn = (o.tkn || 0) + 1;
    delete o.tk;
    save();
    if (c) olay('bag', { sp: c.sp, c });
    F.setFollow?.();
    F.hud?.refresh();
    return { c, ev, ver: t.ver, id: t.id };
  },
  /** açılışta ve buluşmada: yarım kalan takas */
  yukle() {
    const t = on().tk;
    if (!t) return;
    if (t.rol === 0) this.geri(t.id, 1);
    else if (Date.now() - t.z > HAFTA) {
      koy(t.ver, t.yk, t.yi);
      delete on().tk;
      save();
      toast(`${nameOf(t.ver)} yoldan döndü; takas tamamlanmadı.`, icon('degis'), null);
    }
  },
  bulus(A) {
    this.yukle();
    const t = on().tk;
    if (t?.rol === 1 && t.es === A.oda?.es?.c) A.yolla({ t: 'tq', id: t.id });
    HD.bulus(A);
  },
  yolda: () => on().tk?.ver,
};
/** takas penceresi dışında da çalışan iletiler */
export function takasDinle(A) {
  A.dinle = A.dinle || {};
  Object.assign(A.dinle, {
    tk1(m) {
      const e = TK.ek,
        o = e?.onay,
        t = on().tk;
      if (typeof m.id !== 'string') return;
      if (!o || t || !Array.isArray(m.u) || m.u[0] !== o.ono || m.u[1] !== o.bno) {
        A.yolla({ t: 'tkx', id: m.id });
        return;
      }
      const q = ayir(o.bid);
      if (!q) {
        A.yolla({ t: 'tkx', id: m.id });
        return;
      }
      on().tk = { id: m.id, rol: 1, ver: q[0], yk: q[1], yi: q[2], al: o.op, es: A.oda?.es?.c, z: Date.now() };
      save();
      A.yolla({ t: 'tk2', id: m.id });
    },
    tk2(m) {
      const t = on().tk;
      if (t?.rol === 0 && t.id === m.id) {
        const r = TK.tamam(t);
        A.yolla({ t: 'tk3', id: t.id });
        bitti(A, r);
      } else A.yolla({ t: (on().tkl || []).includes(m.id) ? 'tk3' : 'tk0', id: m.id });
    },
    tk3(m) {
      const t = on().tk;
      if (t?.rol === 1 && t.id === m.id) bitti(A, TK.tamam(t));
    },
    tk0(m) {
      const t = on().tk;
      if (t?.rol !== 1 || t.id !== m.id) return;
      koy(t.ver, t.yk, t.yi);
      delete on().tk;
      save();
      if (TK.ek) TK.ek.son(null);
      else toast(`Takas tamamlanmadı; ${nameOf(t.ver)} yanına döndü.`, icon('degis'), null);
    },
    tkx(m) {
      if (on().tk?.id === m.id) TK.geri(m.id);
    },
    tq(m) {
      const t = on().tk;
      if (t?.rol === 0 && t.id === m.id && TK.ek) return;
      if (t?.rol === 0 && t.id === m.id) TK.geri(m.id, 1);
      else A.yolla({ t: (on().tkl || []).includes(m.id) ? 'tk3' : 'tk0', id: m.id });
    },
    // ---------- hediye ----------
    hd(m) {
      if (typeof m.id !== 'string') return;
      const o = on(),
        L = (o.hal = o.hal || []);
      A.yolla({ t: 'ha', id: m.id });
      if (L.includes(m.id)) return;
      const g = gunNo('ha');
      const n = Math.max(1, Math.min(m.k === 'para' ? 500 : 5, m.n | 0));
      if ((m.k !== 'para' && !hediyelik(m.k)) || g.ha >= 12) return;
      L.push(m.id);
      if (L.length > 60) L.shift();
      g.ha = (g.ha || 0) + 1;
      if (m.k === 'para') S.money += n;
      else give(m.k, n);
      save();
      F.hud?.refresh();
      sfx('esya');
      toast(
        `${A.ad} sana hediye gönderdi: ${m.k === 'para' ? n + ' akçe' : ITEMS[m.k].n + (n > 1 ? ' ×' + n : '')}`,
        m.k === 'para' ? icon('akce') : itIcon(ITEMS[m.k]),
        null,
      );
    },
    ha(m) {
      const o = on();
      if (!o.hg?.some(x => x.id === m.id)) return;
      o.hg = o.hg.filter(x => x.id !== m.id);
      save();
    },
  });
}
function bitti(A, r) {
  dostVer(18, 'takas');
  gorevIleri();
  if (TK.ek) TK.ek.son(r);
  else {
    sfx('gorev');
    toast(r.c ? `Yoldaki takas tamamlandı: ${nameOf(r.c)} artık seninle!` : 'Takas tamamlanamadı, ottomonun döndü.', icon('degis'), null);
  }
}
// ---------- hediye ----------
export const hediyelik = k =>
  !!ITEMS[k] && Object.prototype.hasOwnProperty.call(ITEMS, k) && ['bag', 'yaren', 'takim', 'savas'].includes(ITEMS[k].use) && (ITEMS[k].p || 0) <= 1000 && !ITEMS[k].lvl;
export const HD = {
  hak: () => 3 + (acik(4) ? 1 : 0),
  kalan() {
    return Math.max(0, this.hak() - (gunNo('hv').hv || 0));
  },
  /** hediye gönder: eşya hemen çantadan çıkar, karşı taraf aldım diyene dek deftere yazılı kalır */
  ver(A, k, n) {
    if (!A.bagli || this.kalan() < 1) return false;
    if (k === 'para' ? S.money < n : inv(k) < n) return false;
    if (k === 'para') S.money -= n;
    else give(k, -n);
    const g = gunNo('hv'),
      q = { id: rid(), k, n, z: Date.now(), es: A.oda.es?.c },
      o = on();
    g.hv = (g.hv || 0) + 1;
    o.hg = [...(o.hg || []), q];
    save();
    A.yolla({ t: 'hd', id: q.id, k, n });
    dostVer(6, 'hediye');
    F.hud?.refresh();
    return true;
  },
  bulus(A) {
    const o = on();
    for (const q of o.hg || []) if (q.es === A.oda?.es?.c) A.yolla({ t: 'hd', id: q.id, k: q.k, n: q.n });
    /* bir hafta içinde ulaşmayan hediye geri döner */ const e = (o.hg || []).filter(q => Date.now() - q.z > HAFTA && q.es !== A.oda?.es?.c);
    if (!e.length) return;
    for (const q of e) q.k === 'para' ? (S.money += q.n) : give(q.k, q.n);
    o.hg = o.hg.filter(q => !e.includes(q));
    save();
  },
};
etkinlik({
  id: 'takas',
  n: 'Ottomon Takası',
  ic: 'degis',
  renk: '#8a5fc0',
  ozet: 'Birer ottomon seçin, bakın, onaylayın',
  uzun: 'İkiniz de vermek istediğiniz ottomonu seçersiniz. Karşılıklı onaylayınca ottomonlar el değiştirir. Bazı ottomonlar yeni yolculuğun heyecanıyla büyüyüverir!',
  sure: '1 dk',
  yer: '',
  cagri: 'takasa',
  is: 1,
  saysiz: 1,
  basYazi: '',
  rk: null,
  davet: () => 'seninle ottomon takası yapmak istiyor.',
  oynanir: () =>
    TK.yolda()
      ? `${nameOf(TK.yolda())} hâlâ yolda. Takas ettiğin arkadaşınla buluşunca tamamlanır.`
      : S.team.length + S.box.length < 2
        ? 'Takas için en az iki ottomonun olmalı.'
        : '',
  async oyna(O) {
    const r = await takasAc(O);
    TK.ek = null;
    return r ? { oz: r.id, b: r.ev ? 'Yolda büyüdü!' : 'Takas tamam!', y: r.y, dost: 1, deger: undefined } : null;
  },
});
