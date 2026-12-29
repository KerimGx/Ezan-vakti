// İlan tahtası: her şehirde her gün üç ilan; ün, rütbe, ödüller
import { G, tween, wait } from '../core.js';
import { ASAN, DAGILAN, DUELLOCU, FENER_RENK, KAYIP, KOMSU, LAKAP, METIN, PANO, RUTBE, YANYOL } from '../data/ilan.js';
import { BITKI, MLZ, TARIF } from '../data/tarif.js';
import { TOPLA_YER } from '../data/topla_yer.js';
import { HUNER } from '../data/huner.js';
import { BINEK } from '../data/binek.js';
import { ELEM } from '../data/elements.js';
import { SPECIES } from '../data/species.js';
import { P, STORY } from '../data/story.js';
import { TR } from '../data/trainers.js';
import { BALIK } from '../data/yasam.js';
import { gorevEkle } from '../data/gorev.js';
import { ZONES } from '../world/zones.js';
import { Actor } from '../gfx/models.js';
import { U } from '../gfx/materials.js';
import { icon } from '../ui/dom.js';
import { say, toast } from '../ui/hud.js';
import { gosterge } from '../ui/hudek.js';
import { pickYaren } from '../ui/pick.js';
import { ilanPanel, rutbeKart } from '../ui/ilan.js';
import * as IG from '../world/ilang.js';
import { S, avgLv, fl, set } from './state.js';
import { nameOf } from './rules.js';
import { eklenti, olay } from './eklenti.js';
import { KAYIKLAR } from './kayik.js';
import { kilimVer } from './eyer.js';
import { hunerBitti, hunerId } from './huner.js';
import { parkurKur, parkurVar } from './parkur.js';
import { bitkiler, mlz, mlzVer, tarifBilir, tarifVer } from './toplama.js';
import { V, etiket, gunN, hyp, karis, sec1, ses, sik, tohum } from './mek.js';
const YUVA = 3; // aynı anda en çok bu kadar iş
/** S.ilan: { g gün, l: { bölge: [ilan...] }, e: [etkin], n biten, r alınmış rütbe, t: { tür: sayı } } */
export const IL = () => {
  const q = (S.ilan = S.ilan || { e: [], n: 0, r: 0, t: {} });
  if (q.g !== gunN()) {
    q.g = gunN();
    q.l = {};
  }
  return q;
};
export const un = () => S.un || 0;
export const rutbe = () => {
  let i = 0;
  while (RUTBE[i + 1] && un() >= RUTBE[i + 1].u) i++;
  return i;
};
const FR = () => (S.fener = S.fener || { renk: 0, renkler: [0] });
export const fenerRenk = k => {
  if (k != null) {
    FR().renk = k;
    if (!FR().renkler.includes(k)) FR().renkler.push(k);
  }
  U.uLampCol.value.set(FENER_RENK[S.fener?.renk || 0].c);
};
const gez = z => fl('v_' + z),
  Zn = z => ZONES[z]?.name || '',
  karanlik = W => W.Z.dark || U.uGece.value > 0.45,
  ad = sp => SPECIES[sp].n;
// ---------------- ilan üretimi ----------------
/** bölgeden boş noktalar: tohumla k tane; en az uz metre arayla */
const nokta = (z, r, n, uz = 9) => {
  const Y = TOPLA_YER[z] || [],
    o = [];
  for (let u = uz; o.length < n && u > 1; u *= 0.7)
    for (const i of karis(
      Y.map((q, i) => i).filter(i => i !== 2 && !(Y[i][2] & 1)),
      r,
    ))
      if (o.length < n && !o.includes(i) && o.every(j => hyp(Y[i][0] - Y[j][0], Y[i][1] - Y[j][1]) > u)) o.push(i);
  return o;
};
/** birbirini izleyen noktalar: her adım a-b metre, geri dönmeden */
const zincir = (z, r, n, bas, a, b) => {
  const Y = TOPLA_YER[z],
    o = [];
  let p = bas;
  while (o.length < n) {
    const c = Y.map((q, i) => [i, hyp(q[0] - p[0], q[1] - p[1]), Math.min(...o.map(j => hyp(q[0] - Y[j][0], q[1] - Y[j][1])), 99)]).filter(
      q => !o.includes(q[0]) && q[0] !== 2,
    );
    if (!c.length) break;
    const uy = c.filter(q => q[1] > a && q[1] < b && q[2] > a * 0.8),
      k = uy.length ? sec1(uy, r) : c.sort((q, w) => Math.abs(q[1] - (a + b) / 2) - Math.abs(w[1] - (a + b) / 2))[0];
    o.push(k[0]);
    p = Y[k[0]];
  }
  return o;
};
const kisiler = z => (STORY[z]?.npc || []).filter(q => typeof q.who === 'string' && P[q.who]?.n && typeof q.x === 'number' && !q.if && !q.tr && q.who !== 'asikveysel');
const yabanlar = z =>
  (ZONES[z]?.wild || []).flatMap(g => (g.t || []).filter(q => q.length <= 4 && SPECIES[q[0]] && q[1] > 1).map(q => ({ sp: q[0], x: g.x, z: g.z, gc: g.gc || 0 })));
/** en alt biçim: yabani büyümüş de olsa aynı aile sayılır */
const ONCE = {};
for (const k in SPECIES) if (SPECIES[k].ev) ONCE[SPECIES[k].ev[1]] = k;
export const kokSp = sp => {
  while (ONCE[sp]) sp = ONCE[sp];
  return sp;
};
/** türler: o olabilir mi, u üret (alanları döner), p akçe katsayısı, un, ic simge, pano: iş tahtada teslim edilir */
export const ILT = {
  teslim: {
    ic: 'paket',
    p: 1,
    un: 2,
    u(z, r) {
      const L = [z, ...KOMSU[z].filter(gez)].flatMap(q => kisiler(q).map(k => ({ z: q, k })));
      if (!L.length) return null;
      const uz = L.filter(q => q.z !== z),
        q = sec1(uz.length && r() < 0.6 ? uz : L, r);
      return {
        hz: q.z,
        w: q.k.who,
        x: q.k.x,
        y: q.k.z,
        sure: q.z === z ? 100 : 260,
        kalan: q.z === z ? 100 : 260,
        pk: q.z === z ? 1 : 1.5,
        a: { k: P[q.k.who].n },
      };
    },
    t: e =>
      e.gec
        ? `Paketi ${Zn(e.hz)} bölgesindeki ${P[e.w].n} adlı kişiye götür. Geciktin ama hâlâ bekliyor.`
        : `Paketi ${Zn(e.hz)} bölgesindeki ${P[e.w].n} adlı kişiye yetiştir.`,
    h: e => ({ z: e.hz, x: e.x, y: e.y }),
  },
  yaban: {
    ic: 'nisan',
    p: 1.1,
    un: 2,
    u(z, r) {
      const hz = sec1([z, z, ...YANYOL[z].filter(gez)], r),
        L = yabanlar(hz);
      if (!L.length) return null;
      const q = sec1(L, r);
      return { hz, sp: kokSp(q.sp), x: q.x, y: q.z, n: 2 + (r() < 0.4 ? 1 : 0), gc: q.gc, a: { x: ad(q.sp) } };
    },
    t: e => `${Zn(e.hz)} bölgesinde ${e.n} ${ad(e.sp)} sakinleştir ya da dost edin.${e.gc ? ' Yalnız geceleri çıkarlar.' : ''}`,
    h: e => ({ z: e.hz, x: e.x, y: e.y }),
  },
  balik: {
    ic: 'balik',
    p: 1.2,
    un: 2,
    o: z => BALIK[z] && fl('olta'),
    u(z, r) {
      const L = BALIK[z].t.filter(q => q[1] > 1 && SPECIES[q[0]]);
      if (!L.length) return null;
      const sp = sec1(L, r)[0];
      return { sp, a: { x: ad(sp) } };
    },
    t: e => `${Zn(e.hz)} sularında bir ${ad(e.sp)} tut.`,
    h: e => {
      const q = TOPLA_YER[e.hz]?.find(k => k[2] & 1) || PANO[e.hz];
      return { z: e.hz, x: q[0], y: q[1] };
    },
  },
  yemek: {
    ic: 'kepce',
    p: 1.3,
    un: 3,
    pano: 1,
    o: () => fl('g_ot'),
    u(z, r) {
      const L = Object.keys(TARIF).filter(tarifBilir);
      if (!L.length) return null;
      const id = sec1(L, r);
      return { id, a: { x: TARIF[id].n } };
    },
    t: e => (yemVar(e.id) ? `${TARIF[e.id].n} hazır. ${Zn(e.z)} ilan tahtasına bırak.` : `Bir ocakta ${TARIF[e.id].n} pişir, ${Zn(e.z)} ilan tahtasına getir.`),
    h: e => pan(e),
    hazir: e => yemVar(e.id),
  },
  ot: {
    ic: 'ot',
    p: 0.9,
    un: 2,
    pano: 1,
    o: z => fl('topla') && BITKI[z],
    u(z, r) {
      const L = BITKI[z].slice(1).filter(q => q[1] > 1 && !MLZ[q[0]].gece);
      const id = sec1(L, r)[0];
      return { id, n: 3 + ((r() * 2) | 0), a: { x: MLZ[id].n } };
    },
    t: e => (mlz(e.id) >= e.n ? `${MLZ[e.id].n} tamam. ${Zn(e.z)} ilan tahtasına bırak.` : `${Zn(e.z)} çevresinden ${e.n} ${MLZ[e.id].n} topla.`),
    h: (e, F) => {
      if (mlz(e.id) >= e.n || F?.zone !== e.z) return pan(e);
      const q = bitkiler()
        .filter(k => k.k === e.id)
        .sort((a, b) => hyp(a.x - F.p.x, a.z - F.p.z) - hyp(b.x - F.p.x, b.z - F.p.z))[0];
      return q ? { z: e.z, x: q.x, y: q.z } : pan(e);
    },
    i: e => [Math.min(e.n, mlz(e.id)), e.n],
    hazir: e => mlz(e.id) >= e.n,
  },
  kayip: {
    ic: 'ayakizi',
    p: 1.3,
    un: 3,
    u(z, r) {
      const hz = sec1([z, ...YANYOL[z].filter(gez)], r),
        b = PANO[hz] || TOPLA_YER[hz]?.[0];
      if (!b) return null;
      return { hz, sp: sec1(KAYIP, r), lk: sec1(LAKAP, r), p: zincir(hz, r, 5, b, 9, 26), n: 5 };
    },
    son: e => (e.a = { x: e.lk }),
    t: e => (e.k < 4 ? `${Zn(e.hz)} bölgesinde ${e.lk} adlı ottomonun ayak izlerini sür.` : `${e.lk} çok yakında. Usulca yaklaş.`),
    h: e => yerH(e, e.p[Math.min(4, e.k)]),
  },
  goster: {
    ic: 'pati',
    p: 1.1,
    un: 2,
    pano: 1,
    u(z, r) {
      const b = r() < 0.65,
        E = Object.keys(ELEM),
        el = sec1(E, r),
        lv = Math.max(5, Math.round(avgLv()) + 2);
      return b ? { el, a: { x: `${ELEM[el].n} ruhlu` } } : { lv, a: { x: `en az ${lv}. seviye` } };
    },
    t: e => `${e.el ? ELEM[e.el].n + ' ruhlu' : `en az ${e.lv}. seviye`} bir ottomonu ${Zn(e.z)} ilan tahtasında göster.`.replace(/^e/, 'E'),
    h: e => pan(e),
    hazir: e => S.team.some(c => uygun(e, c)),
  },
  devriye: {
    ic: 'fener',
    p: 1.3,
    un: 3,
    u: (z, r) => ({ p: nokta(z, r, 5, 14), n: 5, al: [] }),
    t: (e, F) => (F && F.zone === e.hz && !karanlik(F.W) ? `Güneş batınca ${Zn(e.hz)} kandillerini yak.` : `${Zn(e.hz)} bölgesindeki sönük kandilleri yak.`),
    h: (e, F) => enYakin(e, F),
  },
  duello: {
    ic: 'duel',
    p: 1.5,
    un: 3,
    u(z, r) {
      const d = (r() * DUELLOCU.length) | 0,
        L = [...new Set([z, ...YANYOL[z], ...KOMSU[z]].filter(gez).flatMap(q => yabanlar(q).map(k => k.sp)))];
      if (L.length < 2) return null;
      return { d, p: nokta(z, r, 1), T: karis(L, r).slice(0, avgLv() > 14 ? 3 : 2), a: { k: DUELLOCU[d].n } };
    },
    t: e => `${Zn(e.hz)} bölgesinde ${DUELLOCU[e.d].n} seni düelloya bekliyor.`,
    h: e => yerH(e, e.p[0]),
  },
  sis: {
    ic: 'sis',
    p: 1.4,
    un: 3,
    u(z, r) {
      const hz = sec1([z, ...YANYOL[z].filter(gez)], r),
        L = yabanlar(hz);
      return L.length && TOPLA_YER[hz] ? { hz, p: nokta(hz, r, 2, 18), n: 2, al: [], T: [sec1(L, r).sp, sec1(L, r).sp] } : null;
    },
    t: e => `${Zn(e.hz)} bölgesindeki sis yumaklarını dağıt.`,
    h: (e, F) => enYakin(e, F),
  },
  ulak: {
    ic: 'eyer',
    p: 1.3,
    un: 3,
    pano: 1,
    o: () => fl('g_eyer') && S.team.some(c => BINEK[c.sp] && BINEK[c.sp].tur !== 'su'),
    u: (z, r) => ({ p: zincir(z, r, 8, PANO[z], 12, 26) }),
    t: e => `${Zn(e.z)} ilan tahtasından başla, bineğinle halkalardan vaktinde geç.`,
    h: e => pan(e),
    hazir: () => !parkurVar(),
    dugme: 'Koşuya Başla',
  },
  kayik: {
    ic: 'kayik',
    p: 1.2,
    un: 2,
    o: z => KAYIKLAR[z] && fl('kayik'),
    u: () => ({ n: 3 }),
    t: e => `${Zn(e.hz)} sularında kayıkla yüzen ${e.n} parçayı topla.`,
    h: e => ({ z: e.hz, x: KAYIKLAR[e.hz][0][0], y: KAYIKLAR[e.hz][0][1] }),
  },
  huner: {
    ic: 'huner',
    p: 1.4,
    un: 3,
    o: z => fl('g_huner') && acikHuner(z).length,
    u: () => ({}),
    t: e => `${Zn(e.hz)} bölgesinde ottomonlarının hüneriyle kapalı bir yeri aç.`,
    h: e => {
      const i = acikHuner(e.hz)[0],
        q = i != null ? HUNER[e.hz][i] : [0, ...PANO[e.hz]];
      return { z: e.hz, x: q[1], y: q[2] };
    },
  },
  dagilan: {
    ic: 'nisan',
    p: 0.9,
    un: 2,
    u(z, r) {
      const d = (r() * DAGILAN.length) | 0;
      return { d, p: nokta(z, r, 6, 8), n: 6, al: [], a: { x: DAGILAN[d][0] } };
    },
    t: e => `${Zn(e.hz)} bölgesine dağılan ${DAGILAN[e.d][0]} topla.`,
    h: (e, F) => enYakin(e, F),
  },
};
const pan = e => ({ z: e.z, x: PANO[e.z][0], y: PANO[e.z][1] }),
  yerH = (e, i) => {
    const q = TOPLA_YER[e.hz][i];
    return { z: e.hz, x: q[0], y: q[1] };
  },
  enYakin = (e, F) => {
    const Y = TOPLA_YER[e.hz],
      L = e.p.filter((_, i) => !e.al.includes(i));
    if (!L.length) return null;
    const p = F?.zone === e.hz ? F.p : { x: Y[L[0]][0], z: Y[L[0]][1] };
    return yerH(e, L.sort((a, b) => hyp(Y[a][0] - p.x, Y[a][1] - p.z) - hyp(Y[b][0] - p.x, Y[b][1] - p.z))[0]);
  },
  yemVar = id => (S.yem?.[id] || []).some(n => n > 0),
  uygun = (e, c) => (e.el ? SPECIES[c.sp].el.includes(e.el) : c.lv >= e.lv),
  acikHuner = z => (HUNER[z] || []).map((_, i) => i).filter(i => !hunerBitti(z, i) && HUNER[z][i][0] !== 'hortum');
const doldur = (s, a) => s.replace(/\{(\w)\}/g, (_, k) => a[k] ?? '');
/** şehrin bugünkü üç ilanı */
export const ilanlar = z => {
  const q = IL();
  if (q.l[z]) return q.l[z];
  const r = tohum('ilan' + z + gunN()),
    L = [];
  for (const t of karis(Object.keys(ILT), r)) {
    if (L.length === 3) break;
    const T = ILT[t];
    if (T.o && !T.o(z)) continue;
    // ikisinden biri hep basit bir iş olsun
    const e = T.u(z, r);
    if (!e) continue;
    const m = sec1(METIN[t], r);
    e.hz = e.hz || z;
    T.son?.(e);
    const a = { n: e.n || '', y: Zn(e.hz), ...e.a };
    delete e.a;
    L.push({
      ...e,
      t,
      z,
      k: 0,
      ad: doldur(m[0], a),
      m: doldur(m[1], a),
      as: sec1(ASAN, r),
      un: T.un,
      para: Math.round(((55 + avgLv() * 7) * T.p * (e.pk || 1) * (0.92 + r() * 0.2)) / 5) * 5,
    });
  }
  q.l[z] = L;
  return L;
};
const ilanE = () => S.ilan?.e || [];
export const ilanIleri = e => (ILT[e.t].i ? ILT[e.t].i(e) : e.n ? [Math.min(e.k, e.n), e.n] : null);
export const ilanT = e => ILT[e.t].t(e, F0);
export const ilanHazir = e => !!ILT[e.t].hazir?.(e);
// ---------------- dünya ----------------
let F0 = null,
  Pn = null, // tahta
  D = [], // ilanların dünyadaki nesneleri
  yaz = null; // tahtanın üstündeki simge
const temizle = F => {
  for (const q of D) {
    if (q.m) F.W.scene.remove(q.m);
    q.a?.dispose?.();
  }
  D = [];
};
const kurIl = F => {
  temizle(F);
  const W = F.W;
  if (!W || W.Z.indoor) return;
  for (const e of ilanE()) {
    if (e.hz !== F.zone) continue;
    const Y = TOPLA_YER[e.hz],
      kon = (g, i, o = {}) => {
        const [x, z] = Y[e.p[i]],
          y = W.T.h(x, z),
          m = W.mesh(g, x, y + (o.y || 0), z);
        m.rotation.y = o.ry ?? i * 1.7;
        D.push({ e, i, m, x, z, y, ...o });
        return m;
      };
    if (e.t === 'dagilan') e.p.forEach((_, i) => !e.al.includes(i) && kon(IG[DAGILAN[e.d][1]](), i).scale.setScalar(1.25));
    if (e.t === 'devriye') e.p.forEach((_, i) => kon(IG.sokakKandil(e.al.includes(i) ? 1 : 0), i));
    if (e.t === 'sis') e.p.forEach((_, i) => !e.al.includes(i) && kon(IG.sisYumak(), i));
    if (e.t === 'kayip') {
      const i = Math.min(4, e.k),
        [x, z] = Y[e.p[i]];
      if (i < 4) {
        const [x1, z1] = Y[e.p[i + 1]];
        kon(IG.patiIz(), i, { ry: Math.atan2(x1 - x, z1 - z), y: 0.02 }).scale.setScalar(1.25);
      } else {
        const a = new Actor(e.sp);
        a.position.set(x, W.height(x, z), z);
        W.scene.add(a);
        D.push({ e, i, m: a, a, x, z, y: a.position.y });
      }
    }
  }
};
const parla = (F, q, c, n = 14) =>
  F.fx.emit({
    kind: 'star',
    n,
    p: V(q.x, (q.y || 0) + 0.7, q.z),
    r: 0.4,
    sp: [0.8, 2.2],
    v: [0, 1, 0],
    c: c || ['#ffe9a0', '#ffffff'],
    s: [0.18, 0.4],
    life: 0.8,
  });
/** ödülü ver, listeden düş */
const bitir = (F, e, ek = '') => {
  const q = IL(),
    r0 = rutbe();
  q.e = q.e.filter(k => k !== e);
  q.n = (q.n || 0) + 1;
  q.t = q.t || {};
  q.t[e.t] = (q.t[e.t] || 0) + 1;
  S.n.ilan = q.n;
  const p = Math.round((e.para * (e.gec ? 0.6 : 1)) / 5) * 5;
  S.un = un() + e.un;
  S.money += p;
  ses('gorev_bitti', 'hazine');
  toast(`${e.ad}: tamamlandı! ${p} akçe, ${e.un} ün${ek}`, icon('ilan'), null);
  if (e.oz) F.A.give(...e.oz);
  gosterge('ilan');
  if (rutbe() > r0) setTimeout(() => toast(`Rütben yükseldi: ${RUTBE[rutbe()].n}! Ödülün ilan tahtasında.`, icon('yildiz'), 'gorev'), 1400);
  olay('ilan', { t: e.t, un: S.un, z: e.z });
  olay('gorev', { id: 'ilan' });
  if (/^il\d$/.test(S.izle || '')) S.izle = null;
  F.hud?.refresh?.();
  kurIl(F);
  F.refresh();
  F.save();
};
const ilerle = (F, e, n = 1) => {
  e.k += n;
  if (e.k >= (e.n || 1)) return bitir(F, e);
  F.refresh();
};
/** etkin ilanlardan t türündekiler */
const etkin = (t, z) => ilanE().filter(e => e.t === t && (!z || e.hz === z));
// ---------------- tahta başı ----------------
const rutbeOdul = async F => {
  const q = IL();
  while ((q.r || 0) < rutbe()) {
    const r = RUTBE[(q.r = (q.r || 0) + 1)],
      o = r.o || {};
    await rutbeKart(r, q.r);
    if (o.kilim != null) kilimVer(o.kilim);
    if (o.renk != null) fenerRenk(o.renk);
    if (o.para) F.A.money(o.para);
    if (o.es) F.A.give(...o.es);
    if (o.tarif) tarifVer(o.tarif);
    olay('rutbe', { r: q.r });
    F.save();
  }
};
const teslimEt = async (F, e) => {
  if (e.t === 'ot') {
    mlzVer(e.id, -e.n);
    await say(null, `${e.n} ${MLZ[e.id].n} tahtanın altındaki sepete bıraktın. ${e.as} birazdan alır.`);
  } else if (e.t === 'yemek') {
    const Y = S.yem[e.id],
      y = Y.findIndex(n => n > 0);
    Y[y]--;
    e.para = Math.round((e.para * (1 + y * 0.25)) / 5) * 5;
    await say(
      null,
      `${TARIF[e.id].n} tabağını örtüp rafa koydun. ${['Tadına bakan memnun kalır.', 'Kokusunu alan döndü baktı.', 'Kokusu bütün meydanı sardı! Bahşişi de hak ettin.'][y]}`,
    );
  } else if (e.t === 'goster') {
    const c = await pickYaren({ title: 'Kimi göstereceksin?', ok: c => uygun(e, c) });
    if (!c) return;
    await say(
      { n: e.as },
      sec1([
        `Aman ne güzel şey bu ${ad(c.sp)}! Gözlerine bak, ışıl ışıl.`,
        `${nameOf(c)}, ha? Tam aradığım gibi. Teşekkür ederim!`,
        `Şuna bakın, kıpırdamadan durdu! Al, hak ettin.`,
      ]),
    );
  } else if (e.t === 'ulak') return ulak(F, e);
  bitir(F, e);
};
/** Kaf Dağında yollar dolanır, süre de ona göre uzar */
export const ulakSure = (z, L) => Math.round((L / 5.2) * (z === 'kaf' ? 2.7 : 1) + 14);
const ulak = (F, e) => {
  const Y = TOPLA_YER[e.z],
    no = e.p.map(i => [Y[i][0], Y[i][1]]);
  let L = hyp(no[0][0] - F.p.x, no[0][1] - F.p.z);
  for (let i = 1; i < no.length; i++) L += hyp(no[i][0] - no[i - 1][0], no[i][1] - no[i - 1][1]);
  const sure = ulakSure(e.z, L);
  toast(`Bineğine bin, ${sure} saniyen var!`, icon('saat'), 'gorev');
  parkurKur(F, {
    no,
    sure,
    r: 2.4,
    ic: 'eyer',
    s: 'Ulak Koşusu',
    t: (i, n) => `Bineğinle ışık halkalarından geç (${i}/${n}).`,
    kosul: () => !!F.binek,
    doldu: () => toast('Süre doldu. Tahtadan yeniden başlayabilirsin.', icon('saat'), null),
    bitti: () => bitir(F, e),
  });
};
const tahta = async F => {
  const z = F.zone;
  if (!gez('ova')) return void (await say(null, 'Boş bir ilan tahtası. Üstünde soluk bir yazı: "İş arayan Gelincik Ovasına baksın, orada tahta hiç boş kalmaz."'));
  if (!fl('ilan0')) {
    await say(null, 'Tahtada rengârenk kâğıtlar asılı. Köylülerin küçük dertleri, büyük ricaları.');
    await say(null, 'Her gün her şehirde üç yeni ilan asılır. Yaptıkça ünün artar, ünün arttıkça rütben yükselir. Çıraklıktan Baş Fenerciliğe!');
    set('ilan0');
  }
  for (;;) {
    await rutbeOdul(F);
    const r = await ilanPanel(F, { z, L: ilanlar(z), dolu: ilanE().length >= YUVA });
    if (!r) return;
    if (r.al) {
      const e = { ...r.al };
      r.al.alindi = 1;
      IL().e.push(e);
      ses('dalis', 'esya');
      F.izle('il' + (IL().e.length - 1));
      kurIl(F);
      toast(ILT[e.t].t(e, F), icon('ilan'), 'gorev');
      olay('ilanAl', { t: e.t });
      F.save();
      if (e.t === 'teslim') return; // saat işliyor
    } else if (r.birak) {
      IL().e = ilanE().filter(k => k !== r.birak);
      if (/^il\d$/.test(S.izle || '')) S.izle = null;
      if (r.birak.t === 'teslim') gosterge('ilan');
      kurIl(F);
      F.refresh();
    } else if (r.ver) {
      await teslimEt(F, r.ver);
      if (r.ver.t === 'ulak') return;
    }
  }
};
// ---------------- eklenti ----------------
eklenti({
  kur(F) {
    F0 = F;
    Pn = null;
    D = [];
    fenerRenk();
    const q = PANO[F.zone],
      W = F.W;
    if (q && !W.Z.indoor) {
      Pn = { x: q[0], z: q[1], y: W.T.h(q[0], q[1]) };
      W.mesh(IG.ilanTahta(), q[0], Pn.y, q[1]).rotation.y = q[2];
      for (const s of [-0.8, 0, 0.8]) W.collide(q[0] + Math.cos(q[2]) * s, q[1] - Math.sin(q[2]) * s, 0.36);
    }
    kurIl(F);
  },
  sil(F) {
    temizle(F);
    Pn = null;
    yaz?.sil();
    yaz = null;
    gosterge('ilan');
  },
  kare(F, dt) {
    const p = F.p;
    if (Pn) {
      const g =
        !F.busy &&
        !F.kayik &&
        gez('ova') &&
        hyp(Pn.x - p.x, Pn.z - p.z) < 15 &&
        (!fl('ilan0') || (IL().r || 0) < rutbe() || ilanE().some(e => e.z === F.zone && ilanHazir(e)));
      if (g && !yaz) yaz = etiket(fl('ilan0') ? 'yildiz' : 'unlem');
      yaz?.kare(Pn.x, Pn.y + 3, Pn.z, g);
    }
    // süreli teslimat: yalnız gezerken işler
    const T = ilanE().find(e => e.t === 'teslim' && !e.gec);
    if (T && !F.busy && !G.paused) {
      T.kalan -= dt;
      const k = Math.max(0, Math.ceil(T.kalan));
      if (!parkurVar()) gosterge('ilan', 'paket', `${(k / 60) | 0}:${String(k % 60).padStart(2, '0')}`, k < 20);
      if (T.kalan <= 0) {
        T.gec = 1;
        gosterge('ilan');
        toast('Süre doldu, yine de götürebilirsin. Ödül biraz azalır.', icon('saat'), null);
      }
    }
    for (const q of D) {
      const d = hyp(q.x - p.x, q.z - p.z);
      if (q.a) {
        q.a.update(dt);
        if (d < 9) q.a.rotation.y = Math.atan2(p.x - q.x, p.z - q.z);
      }
      if (d > 26 || F.busy) continue;
      if (q.e.t === 'dagilan') {
        q.m.position.y = q.y + Math.abs(Math.sin(G.t * 2.4 + q.i)) * 0.14;
        if (Math.random() < dt) parla(F, q, null, 1);
        if (d < (F.binek ? 1.9 : 1.25) && !q.e.al.includes(q.i)) {
          q.e.al.push(q.i);
          F.W.scene.remove(q.m);
          D = D.filter(k => k !== q);
          parla(F, q);
          ses('esya', 'esya', { g: 0.8 });
          toast(`${DAGILAN[q.e.d][2]} ${q.e.k + 1}/${q.e.n}`, icon('ok'), null);
          ilerle(F, q.e);
          return;
        }
      } else if (q.e.t === 'sis') {
        q.m.position.y = q.y + 0.1 + Math.sin(G.t * 1.6 + q.i) * 0.1;
        q.m.rotation.y = Math.atan2(p.x - q.x, p.z - q.z);
        if (Math.random() < dt * 5)
          F.fx.emit({
            kind: 'smoke',
            p: V(q.x, q.y + 0.7, q.z),
            r: 0.7,
            v: [0.2, 0.3, 0.1],
            c: ['#8a80a6', '#6a5f86'],
            s: 0.5,
            s1: 1.3,
            life: 1.6,
            a: 0.35,
            add: false,
          });
      } else if (q.e.t === 'devriye' && !q.e.al.includes(q.i) && Math.random() < dt * 1.5) parla(F, { ...q, y: q.y + 0.7 }, ['#ffd57a'], 1);
      else if (q.e.t === 'kayip' && Math.random() < dt * 2) parla(F, q, q.a ? ['#ffa3c0'] : ['#ffe9a0'], 1);
    }
  },
  yakin(F, px, pz) {
    if (F.kayik) return null;
    let b = null;
    const ek = (d, m, t, ic, f) => {
      if (d < m && (!b || d < b.d)) b = { d, t, ic, do: f };
    };
    if (Pn) ek(hyp(Pn.x - px, Pn.z - pz), 2.3, 'İlanlar', 'ilan', () => tahta(F));
    for (const e of ilanE()) {
      if (e.hz !== F.zone) continue;
      if (e.t === 'teslim') {
        const n = F.npcs.find(q => q.d.who === e.w),
          x = n ? n.x : e.x,
          z = n ? n.z : e.y;
        const d = hyp(x - px, z - pz);
        if (d < 2.4)
          ek(d * 0.05 - 1, 2.4, 'Teslim Et', 'paket', async () => {
            F.face({ x, z });
            if (n)
              await say(
                P[e.w],
                e.gec
                  ? 'Geç oldu ama geldi ya, ona bakarım. Eline sağlık yavrum.'
                  : sec1(['Vay, ne çabuk! Ayağına taş değmesin.', 'Tam da bunu bekliyordum. Hem hızlı hem sapasağlam!', `${e.as} göndermiş, öyle mi? Sağ olasın ulak!`]),
              );
            else await say(null, 'Evde kimse yok. Paketi kapının önüne, serin bir köşeye bıraktın.');
            bitir(F, e);
          });
      }
    }
    for (const q of D) {
      const e = q.e,
        d = hyp(q.x - px, q.z - pz);
      if (d > 3) continue;
      if (e.t === 'devriye' && !e.al.includes(q.i) && karanlik(F.W))
        ek(d, 1.8, 'Yak', 'fener', async () => {
          F.face(q);
          F.hero.anim.play('wave');
          ses('fener', 'fener', { g: 0.7 });
          await wait(0.35);
          e.al.push(q.i);
          parla(F, { ...q, y: q.y + 0.7 }, ['#ffd57a', '#fff3c8'], 22);
          kurIl(F);
          await wait(0.3);
          ilerle(F, e);
        });
      if (e.t === 'kayip' && !q.a)
        ek(d, 2, 'İncele', 'ayakizi', async () => {
          F.face(q);
          await say(
            null,
            [
              'Minicik pati izleri. Taze, daha yeni geçmiş.',
              'İzler burada bir tur dönmüş. Kelebek kovalamış galiba.',
              'Bir tutam tüy! Doğru yoldasın.',
              'İzler sıklaşıyor. Yorulmuş, yakında bir yerde dinleniyor olmalı.',
            ][Math.min(3, e.k)],
          );
          e.k++;
          parla(F, q);
          kurIl(F);
          F.refresh();
        });
      if (e.t === 'kayip' && q.a)
        ek(d, 2.3, 'Çağır', 'kalp', async () => {
          F.face(q);
          await say(null, `${e.lk} kulaklarını dikti. Elini uzatıp usulca adını söyledin.`);
          q.a.anim.play('jump');
          ses('sevinc', 'kalp');
          F.fx.emit({
            kind: 'heart',
            n: 9,
            p: V(q.x, q.y + 1, q.z),
            r: 0.4,
            sp: [0.5, 1.4],
            v: [0, 1.2, 0],
            c: ['#ff7f9a', '#ffb3c6'],
            s: [0.25, 0.45],
            life: 1.1,
          });
          await wait(0.9);
          await say(null, `${e.lk} seni bir güzel kokladı, sonra evinin yolunu tuttu. ${e.as} çok sevinecek.`);
          const x0 = q.m.position.x,
            z0 = q.m.position.z,
            a = F.ry;
          q.m.rotation.y = a;
          await tween(0.7, k => {
            q.m.position.x = x0 + Math.sin(a) * k * 4;
            q.m.position.z = z0 + Math.cos(a) * k * 4;
            q.m.scale.setScalar(1 - k * 0.95);
          });
          e.k = e.n;
          bitir(F, e);
        });
      if (e.t === 'sis')
        ek(d, 2.6, 'Dağıt', 'sis', async A => {
          await say(null, sec1(['Yumağın içinden boğuk bir ses geliyor. Fenerini kaldırdın.', 'Sis kabardı, içinden iki parlak göz açıldı!']));
          const lv = Math.max(4, Math.round(avgLv()) + 1);
          if (!(await A.wild(e.T[q.i], sik(lv, 4, 70), { mist: 1 }))) return;
          e.al.push(q.i);
          kurIl(F);
          ilerle(F, e);
        });
    }
    return b;
  },
  olay(ad, v, F) {
    if (!S.ilan || !F) return;
    if (ad === 'savas' && v.wild && /win|bond/.test(v.res)) for (const e of etkin('yaban', F.zone)) if (v.foes.some(c => kokSp(c.sp) === e.sp)) ilerle(F, e);
    if (ad === 'balik') for (const e of etkin('balik', F.zone)) if (v.sp === e.sp) ilerle(F, e);
    if (ad === 'yuzer') for (const e of etkin('kayik', F.zone)) ilerle(F, e);
    if (ad === 'huner') for (const e of etkin('huner', v.z)) if (HUNER[v.z].some((_, i) => hunerId(v.z, i) === v.id)) ilerle(F, e);
    if (ad === 'topla' && etkin('ot', F.zone).length) F.refresh();
  },
});
// düellocu, ilanın gösterdiği yerde bekler
P.ilan_d = {
  get n() {
    return DUELLOCU[etkin('duello')[0]?.d || 0].n;
  },
  get m() {
    return DUELLOCU[etkin('duello')[0]?.d || 0].m;
  },
};
for (const z in PANO) {
  const E = () => etkin('duello', z)[0];
  STORY[z] = STORY[z] || { npc: [], obj: [] };
  STORY[z].npc.push({
    who: 'ilan_d',
    get x() {
      return TOPLA_YER[z][E()?.p[0] ?? 0][0];
    },
    get z() {
      return TOPLA_YER[z][E()?.p[0] ?? 0][1];
    },
    ry: 0,
    if: () => !!E(),
    mark: () => 'duel',
    talk: async A => {
      const e = E(),
        d = DUELLOCU[e.d],
        lv = Math.max(4, Math.round(avgLv()));
      await A.say(P.ilan_d, 'İlanımı gören sen misin? Ottomonlarının gözünden belli, boş gelmemişsin.');
      if ((await A.ask(['Başlayalım!', 'Biraz hazırlanayım'])) !== 0) return void (await A.say(P.ilan_d, 'Acelem yok, buradayım. Çayım da var.'));
      TR.ilan_d = {
        n: d.n,
        m: d.m,
        ai: 2,
        team: e.T.map((sp, i) => [evol(sp, lv), Math.max(3, lv - (i ? 1 : 0))]),
        pay: 0,
        win: 'Helal olsun! Uzun zamandır böyle terlememiştim.',
      };
      const ok = await A.duel('ilan_d');
      delete TR.ilan_d;
      delete S.fl.t_ilan_d;
      if (!ok) return;
      await A.say(P.ilan_d, 'Vallahi hak ettin. Ününü gittiğim her yerde anlatırım!');
      bitir(A.F, e);
    },
  });
}
const evol = (sp, lv) => {
  for (let e = SPECIES[sp].ev; e && lv >= e[0] + 1; e = SPECIES[sp].ev) sp = e[1];
  return sp;
};
for (let i = 0; i < YUVA; i++)
  gorevEkle({
    id: 'il' + i,
    grup: 'ilan',
    get n() {
      return ilanE()[i]?.ad || 'İlan';
    },
    t: () => (ilanE()[i] ? ILT[ilanE()[i].t].t(ilanE()[i], F0) : ''),
    hedef: () => (ilanE()[i] ? ILT[ilanE()[i].t].h(ilanE()[i], F0) : null),
    ileri: () => (ilanE()[i] ? ilanIleri(ilanE()[i]) : null),
    bitti: () => false,
    alindi: () => !!ilanE()[i],
    get odul() {
      const e = ilanE()[i];
      return e ? `${e.para} akçe, ${e.un} ün` : '';
    },
  });
