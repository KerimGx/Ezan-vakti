// Konuklar: bölgelere sonradan kişi/eşya ekleme, var olan kişilerin konuşmasını sarma ve kendiliğinden başlayan kısa sahneler
import { STORY } from '../data/story.js';
import { TR } from '../data/trainers.js';
import { fl, set } from './state.js';
import { eklenti } from './eklenti.js';
import { F } from './field.js';
import { A } from './betik.js';
import { Sahne, muzikGeri } from './sahne.js';
const hyp = Math.hypot,
  yer = z => {
    const s = (STORY[z] = STORY[z] || { npc: [] });
    s.npc = s.npc || [];
    s.obj = s.obj || [];
    return s;
  };
/** kişi ekler. d: field'in kişi kaydı ({ who, x, z, ry, if, mark, talk, poz, dy }) */
export const kisiEkle = (z, ...L) => yer(z).npc.push(...L);
/** eşya ekler. d: { id, x, z, r, t, ic, if, do, esya: ad | Geo, ne: [], y, dy, ry, s, isik, kati: yarıçap } */
export const esyaEkle = (z, ...L) => yer(z).obj.push(...L);
/**
 * var olan bir kişinin konuşmasının önüne geçer. kim: 'poyraz' | { tr: 'temel' }
 * s: { if, mark, do: async (A, F, n) → 'devam' dönerse eski konuşma da yapılır, once }
 */
export function sar(z, kim, s) {
  const L = yer(z).npc.filter(d => (kim.tr ? d.tr === kim.tr : d.who === kim));
  if (!L.length) throw new Error(`sar: ${z} içinde ${kim.tr || kim} yok`);
  for (const d of L) {
    if (!d.on) {
      d.on = [];
      const isr = d.mark,
        bul = () => d.on.find(q => q.if());
      d.mark = () => {
        const q = bul();
        return (q && (typeof q.mark === 'function' ? q.mark() : q.mark)) || (isr ? isr() : d.tr && !fl('t_' + d.tr) ? 'duel' : null);
      };
      const ad = d.tr ? 'after' : 'talk',
        eski = d[ad];
      d[ad] = async A => {
        const q = bul();
        if (q) {
          const n = F.npcs.find(x => x.d === d);
          if ((await q.do(A, F, n)) !== 'devam') return;
        }
        if (eski) return eski(A);
        const t = TR[d.tr];
        await A.say({ n: t.n, m: t.m, pt: 1 }, t.post || t.win);
      };
    }
    d.on.push(s);
  }
}
/** bir kez olur: bayrağı kendisi yazan sarma */
export const birKez = (id, kosul, sahne, o = {}) => ({
  if: () => !fl(id) && kosul(),
  mark: o.mark,
  do: async (A, F, n) => {
    const r = await sahne(A, F, n);
    set(id);
    F.save();
    return r || o.sonra;
  },
});
// ---------- kendiliğinden başlayan anlar ----------
const AN = [],
  bay = q => 'an_' + q.id;
/**
 * o: { id, z, yer: [x, z] | yok (koşul doğunca), r, if, gor: [[kim, x, z, { ...A.kisi, id }]], gizle: ['nine'], tekrar, do: async (A, F, K) }
 * gor'dakiler koşul doğruyken bölgede durur; K sırayla onlar.
 */
export const an = (...L) => AN.push(...L);
export const anSay = () => AN.length;
let D = null; // { W, K: Map(q → kişiler) }
const kur = () => {
    if (F.ani || !F.W) return;
    if (!D || D.W !== F.W) D = { W: F.W, K: new Map(), t: 0.8 };
    for (const q of AN) {
      if (q.z !== F.zone || !q.gor) continue;
      const ok = !fl(bay(q)) && q.if(),
        k = D.K.get(q);
      if (ok && !k)
        D.K.set(
          q,
          q.gor.map(([w, x, z, o]) => {
            const n = Sahne.kisi(w, x, z, { ...o, kal: 1 });
            // vazgeçip yanında kalan oyuncu konuşunca sahne yeniden başlar
            n.d.mark = () => (q.sus ? 'unlem' : null);
            n.d.talk = async () => {
              q.sus = 0;
              if (D) D.t = 0;
            };
            return n;
          }),
        );
      else if (!ok && k) {
        for (const n of k) Sahne.sil(n);
        D.K.delete(q);
      }
    }
  },
  baslat = async q => {
    const K = D.K.get(q) || [];
    D.K.delete(q);
    for (const n of K) n.kal = 0;
    const G = (q.gizle || []).map(w => Sahne.bul(w)).filter(Boolean);
    await F.run(async () => {
      for (const n of G) n.a.visible = false;
      if (!q.tekrar) set(bay(q));
      if (K.length && !q.uzak) {
        // sahne kişilerin yanında başlasın
        const x = K.reduce((a, n) => a + n.x, 0) / K.length,
          z = K.reduce((a, n) => a + n.z, 0) / K.length,
          d = hyp(F.p.x - x, F.p.z - z),
          m = K.length > 1 ? 2.7 : 2;
        if (d > m + 0.6) {
          F.hud.visible(false);
          await A.yuru('ben', x + ((F.p.x - x) / d) * m, z + ((F.p.z - z) / d) * m, { hiz: 4.6 });
        }
      }
      await q.do(A, F, K);
      muzikGeri();
      await A.es(0.1);
      for (const n of K) if (!n.gitti) Sahne.sil(n);
      for (const n of G) if (n.a) n.a.visible = true;
    });
    if (q.sus && F.W) F.refresh();
    F.save();
  };
eklenti({
  kur,
  yenile: kur,
  sil: () => (D = null),
  kare(_, dt) {
    if (!D || F.gecici || window.ARK?.et || F.busy || F.auto || F.serbest || F.gec || !F.hud) return;
    if ((D.t -= dt) > 0) return;
    D.t = 0.2;
    for (const q of AN) {
      if (q.z !== F.zone || fl(bay(q))) continue;
      if (q.yer && hyp(F.p.x - q.yer[0], F.p.z - q.yer[1]) > (q.r || 4)) {
        q.sus = 0;
        continue;
      }
      if (q.sus) continue;
      if (!q.if()) continue;
      D.t = 1.5;
      if (q.soguk) q.sus = 1; // vazgeçilirse uzaklaşıp dönünce yeniden sorar
      baslat(q);
      return;
    }
  },
});
/** deneme araçları ve defter için: bütün anların bayrakları */
export const anListe = () => AN.map(q => ({ id: bay(q), z: q.z, yer: q.yer, r: q.r, acik: !fl(bay(q)) && q.if() }));
globalThis.__an = { AN, anListe, sar, tr: Object.keys(TR) };
