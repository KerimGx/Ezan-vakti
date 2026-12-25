// Toplama: her gün yenilenen otlar, meyveler, bal, tuz; uçuşan tarif sayfaları; dağarcık (S.mlz)
import { G } from '../core.js';
import { BITKI, MLZ, SAYFA, TARIF, mlzB } from '../data/tarif.js';
import { TOPLA_YER } from '../data/topla_yer.js';
import { itIcon, icon } from '../ui/dom.js';
import { toast } from '../ui/hud.js';
import { U } from '../gfx/materials.js';
import { OTG, tarifKagit } from '../world/otg.js';
import { S, fl } from './state.js';
import { eklenti, olay } from './eklenti.js';
import { V, gunN, hyp, karis, ses, tohum } from './mek.js';
export const mlz = k => S.mlz?.[k] || 0;
export const mlzVer = (k, n = 1, sessiz) => {
  S.mlz = S.mlz || {};
  S.mlz[k] = (S.mlz[k] || 0) + n;
  if (n > 0 && !sessiz) toast(`${mlzB(k).n}${n > 1 ? ` ×${n}` : ''}`, itIcon(mlzB(k)), null);
};
export const tarifBilir = id => !!S.tarif?.[id];
export const tarifN = () => Object.keys(S.tarif || {}).filter(k => TARIF[k]).length;
/** tarifi öğretir; yeniyse doğru döner */
export const tarifVer = id => {
  S.tarif = S.tarif || {};
  if (S.tarif[id]) return false;
  S.tarif[id] = 1;
  ses('gorev_adim', 'kitap');
  toast(`Yeni tarif: ${TARIF[id].n}`, icon('kepce'), 'gorev');
  olay('tarif', { id });
  return true;
};
let F0 = null,
  L = [], // bu bölgedeki bitkiler
  sayfa = null,
  T = null, // süren toplama
  hava = 'acik';
const karanlik = W => W.Z.dark || U.uGece.value > 0.45;
const kayit = z => {
  const g = gunN();
  if (S.topla?.g !== g) S.topla = { g, k: {} };
  return (S.topla.k[z] = S.topla.k[z] || []);
};
/** gün ve bölge tohumlu dağıtım: [{ i, x, z, k, n }] */
export const dagit = (z, g, yagis) => {
  const b = BITKI[z],
    yer = TOPLA_YER[z];
  if (!b || !yer) return [];
  const r = tohum('ot' + g + z),
    B = karis(
      yer.map((q, i) => i).filter(i => i !== 2),
      r,
    ),
    tur = b.slice(1),
    top = tur.reduce((a, q) => a + q[1], 0),
    out = [],
    al = k => {
      const f = MLZ[k].yer === 'k' ? 1 : MLZ[k].yer === 'a' ? 2 : 0;
      let j = f ? B.findIndex(i => yer[i][2] & f) : B.findIndex(i => !(yer[i][2] & 1));
      if (j < 0) j = 0;
      const i = B.splice(j, 1)[0];
      if (i == null) return;
      out.push({ i, x: yer[i][0], z: yer[i][1], k, n: r() < 0.38 ? 2 : 1, ry: r() * 6 });
    };
  for (let q = 0; q < b[0]; q++) {
    let c = r() * top,
      k = tur[0][0];
    for (const [ad, w] of tur)
      if ((c -= w) <= 0) {
        k = ad;
        break;
      }
    al(k);
  }
  // yağmur mantarları uyandırır
  if (yagis && tur.some(q => q[0] === 'mantar')) for (let q = 0; q < 4; q++) al('mantar');
  return out;
};
const kurBitki = F => {
  const W = F.W;
  for (const q of L) W.scene.remove(q.m);
  L = [];
  if (!fl('topla') || W.Z.indoor || !BITKI[F.zone]) return;
  // bugün toplanmış ya da bir ilanın kullandığı yerler boş kalır
  const al = kayit(F.zone).concat((S.ilan?.e || []).flatMap(e => (e.hz === F.zone && e.p) || []));
  for (const q of dagit(F.zone, gunN(), /yagmur|firtina/.test(hava))) {
    if (al.includes(q.i)) continue;
    const m = W.mesh(OTG[MLZ[q.k].g](), q.x, W.T.h(q.x, q.z), q.z);
    m.rotation.y = q.ry;
    m.scale.setScalar(1.12);
    L.push({ ...q, m, y: m.position.y, gece: MLZ[q.k].gece });
  }
};
const kurSayfa = F => {
  const id = SAYFA[F.zone],
    yer = TOPLA_YER[F.zone]?.[2];
  if (sayfa) F.W.scene.remove(sayfa.m);
  sayfa = null;
  if (!id || !yer || tarifBilir(id) || !fl('ocak')) return;
  sayfa = { id, x: yer[0], z: yer[1], y: F.W.T.h(yer[0], yer[1]) + 0.75 };
  sayfa.m = F.W.mesh(tarifKagit(), sayfa.x, sayfa.y, sayfa.z);
  sayfa.m.scale.setScalar(1.25);
};
const gorunur = (F, q) => !q.gece || karanlik(F.W);
const al = (F, q) => {
  L = L.filter(k => k !== q);
  kayit(F.zone).push(q.i);
  F.W.scene.remove(q.m);
  mlzVer(q.k, q.n);
  S.n.topla = (S.n.topla || 0) + q.n;
  ses('topla', 'esya', { r: 0.95 + Math.random() * 0.1 });
  F.fx.emit({
    kind: 'leaf',
    n: 7,
    p: V(q.x, q.y + 0.35, q.z),
    r: 0.2,
    sp: [0.5, 1.4],
    v: [0, 1.4, 0],
    g: -3,
    c: [MLZ[q.k].c, '#8fd06a'],
    s: [0.12, 0.22],
    life: [0.4, 0.8],
    add: false,
  });
  olay('topla', { k: q.k, n: q.n });
  if (fl('g_ot_a') && !fl('g_ot')) F.refresh(); // görev oku sıradaki ota dönsün
};
const birak = F => {
  if (!T) return;
  T = null;
  F.hero.anim.pose = null;
  F.hero.anim.evre = null;
};
eklenti({
  kur(F) {
    F0 = F;
    L = [];
    T = null;
    sayfa = null;
    kurBitki(F);
    kurSayfa(F);
  },
  sil() {
    L = [];
    T = null;
    sayfa = null;
  },
  yenile(F) {
    if (!L.length && fl('topla') && !T) kurBitki(F);
    if (!sayfa || tarifBilir(sayfa.id)) kurSayfa(F);
  },
  hiz: v => (T ? 0 : v),
  kare(F, dt) {
    if (T) {
      const A = F.hero.anim;
      if (F.busy) return birak(F);
      T.t += dt;
      A.pose = 'topla';
      A.evre = Math.min(0.99, T.t / 1.15);
      if (T.q && A.evre > 0.45) {
        al(F, T.q);
        T.q = null;
      }
      if (T.t >= 1.15) birak(F);
    }
    const p = F.p;
    for (const q of L) {
      const v = gorunur(F, q);
      q.m.visible = v;
      if (v && !F.busy && Math.random() < dt * 0.8 && hyp(q.x - p.x, q.z - p.z) < 17)
        F.fx.emit({ kind: 'star', p: V(q.x, q.y + 0.45, q.z), r: 0.3, v: [0, 0.4, 0], c: ['#fff6c8', '#ffffff'], s: [0.16, 0.32], life: 0.9 });
    }
    if (sayfa) {
      sayfa.m.position.y = sayfa.y + Math.sin(G.t * 1.7) * 0.12;
      sayfa.m.rotation.y = G.t * 0.9;
      sayfa.m.rotation.z = Math.sin(G.t * 1.2) * 0.14;
      if (!F.busy && Math.random() < dt * 2 && hyp(sayfa.x - p.x, sayfa.z - p.z) < 26)
        F.fx.emit({ kind: 'star', p: V(sayfa.x, sayfa.y + 0.3, sayfa.z), r: 0.4, v: [0, 0.4, 0], c: ['#ffe9a0'], s: [0.2, 0.4], life: 0.9 });
    }
  },
  yakin(F, px, pz) {
    if (T || F.kayik) return null;
    if (sayfa && hyp(sayfa.x - px, sayfa.z - pz) < 1.9)
      return {
        d: 0.6,
        t: 'Al',
        ic: 'kitap',
        do: async A => {
          const q = sayfa;
          F.W.scene.remove(q.m);
          sayfa = null;
          await A.say(null, `Rüzgârın getirdiği bir sayfa: "${TARIF[q.id].n}". ${TARIF[q.id].d}`);
          tarifVer(q.id);
          S.n.sayfa = (S.n.sayfa || 0) + 1;
          F.save();
        },
      };
    let b = null,
      bd = F.binek ? 2.1 : 1.45;
    for (const q of L) {
      const d = hyp(q.x - px, q.z - pz);
      if (d < bd && gorunur(F, q)) {
        bd = d;
        b = q;
      }
    }
    return b
      ? {
          d: bd,
          t: 'Topla',
          ic: MLZ[b.k].ic,
          hizli: () => {
            if (T || F.busy) return;
            if (F.binek) return al(F, b); // eyerden eğilip alır
            F.face(b);
            T = { q: b, t: 0 };
          },
          do: async () => {},
        }
      : null;
  },
  olay(ad, v, F) {
    if ((ad === 'gun' || ad === 'ilanAl') && F?.W && !T) kurBitki(F);
    if (ad === 'hava') {
      const o = /yagmur|firtina/.test(hava);
      hava = v.t;
      if (F?.W && !T && /yagmur|firtina/.test(hava) !== o) kurBitki(F);
    }
    if (ad === 'bayrak' && v.k === 'topla' && F?.W) kurBitki(F);
  },
});
export const bitkiler = () => L;
/** bölgedeyken görünen en yakın bitki */
export const enYakinBitki = z =>
  F0?.zone === z ? L.filter(q => gorunur(F0, q)).sort((a, b) => hyp(a.x - F0.p.x, a.z - F0.p.z) - hyp(b.x - F0.p.x, b.z - F0.p.z))[0] : null;
