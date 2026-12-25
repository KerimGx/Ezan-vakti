// Görev zincirleri: adım adım ilerleyen hikâyeler (gönül görevleri, yan görevler, Vefa Postası).
// zincir({ id, grup, n, kim, acik, odul, ver, akce, adim: [...], bitince })  ·  ana: 1 → ana hikâye (görev defterine objective() ile girer)
import { S, fl, set } from './state.js';
import { GUN } from '../world/gun.js';
import { STORY, objective } from '../data/story.js';
import { GOREV, gorevEkle } from '../data/gorev.js';
import { olay } from './eklenti.js';
import { icon } from '../ui/dom.js';
import { fade, toast } from '../ui/hud.js';
import { sfx } from '../audio.js';
import { ilerlet } from './vakit.js';
import { F } from './field.js';
import { A } from './betik.js';
import { muzikGeri } from './sahne.js';
import { an, esyaEkle, kisiEkle, sar } from './konuk.js';
export const ZINCIR = [];
/** şu anki adım (alınmadıysa 0, bittiyse adım sayısı) */
export const adimNo = id => (fl(id) ? 99 : S.gonul?.[id]?.a || 0);
const kay = id => ((S.gonul = S.gonul || {})[id] = S.gonul[id] || { a: 0, k: {} });
export const geceMi = () => (S.saat ?? GUN.h) >= 18.5 || (S.saat ?? GUN.h) < 5;
/** gece değilse bekletmeyi önerir → gece oldu mu */
export async function geceBekle() {
  if (geceMi()) return true;
  await A.konus(S.nam?.top ? '- Bunun için akşam olmalı. Beklersen aradaki vakitler geçebilir.' : '- Bunun için akşam olmalı.');
  if ((await A.ask(['Akşamı bekle', 'Sonra gelirim'])) !== 0) return false;
  await fade(1);
  ilerlet(20.2 - S.saat);
  await A.wait(0.4);
  await fade(0);
  return true;
}
const yazi = t => (typeof t === 'function' ? t() : t);
/**
 * adım: {
 *   t           görev cümlesi (metin ya da işlev)
 *   sar         [bölge, kim]: var olan kişiyle konuşunca
 *   kisi        { z, who, x, y, ... }: yalnız bu adımda orada duran kişi (y: dünyadaki z)
 *   esya        { z, x, y, t, ic, esya, ... }: orada duran eşya
 *   yer         [bölge, x, y, r]: oraya varınca kendiliğinden
 *   topla       { yer: [[z, x, y], ...], esya, t, ic, isik, soz: [...] }: hepsi bulununca do çalışır
 *               sirali: yanlış sırayla dokununca söylenecek satırlar (sıra yer dizisinin sırasıdır)
 *   gece        1: yalnız gece
 *   if, bekle   ek koşul ve tutmayınca söylenecek satırlar
 *   hedef       [bölge, x, y]: görev oku (yoksa yukarıdakilerden)
 *   do          async (A, F, n) → false dönerse adım ilerlemez
 * }
 */
export function zincir(q) {
  const N = q.adim.length,
    al = () => fl(q.id + '_a'),
    aktif = i => !fl(q.id) && (i ? al() && kay(q.id).a === i : !al() && q.acik());
  const hedefi = i => {
    const s = q.adim[i];
    if (!s) return null;
    let h = yazi(s.hedef);
    if (!h && s.topla) h = s.topla.yer.find((_, k) => !kay(q.id).k[k]);
    if (!h && s.yer) h = s.yer;
    if (!h && s.esya) h = [s.esya.z, s.esya.x, s.esya.y];
    if (!h && s.kisi) h = [s.kisi.z, s.kisi.x, s.kisi.y];
    if (!h && s.sar) h = kisiYeri(...s.sar);
    return h && { z: h[0], x: h[1], y: h[2] };
  };
  const bitir = async () => {
      set(q.id);
      for (const [k, n] of q.ver || []) A.give(k, n);
      if (q.akce) A.money(q.akce);
      // yan görevlerin kutlaması ve olayı game/gorevisik.js'te
      if (q.ana) olay('gorev', { id: q.id });
      await q.bitince?.(A, F);
    },
    calis = i => async (A, F, n) => {
      const s = q.adim[i];
      if (s.gece && !(await geceBekle())) return;
      const r = await s.do(A, F, n);
      muzikGeri();
      if (r === false) return;
      const k = kay(q.id);
      if (!i) set(q.id + '_a');
      k.a = i + 1;
      k.k = {};
      if (i + 1 >= N) await bitir();
      else {
        const t = yazi(q.adim[i + 1].t);
        // ana hikâye ve izlenen görev zaten görev kartında değişir
        if (t && !q.ana && S.izle !== q.id) i ? toast(t, icon('gorev'), 'gorev') : A.quest(t);
      }
      F.save();
      F.refresh();
    };
  q.adim.forEach((s, i) => {
    const do_ = calis(i),
      hazir = () => aktif(i) && (!s.if || s.if());
    if (s.sar) {
      sar(...s.sar, { if: hazir, mark: i === N - 1 ? 'yildiz' : 'unlem', do: do_ });
      if (s.if && s.bekle) sar(...s.sar, { if: () => aktif(i) && !s.if(), do: async A => void (await A.konus(...yazi(s.bekle))) });
    }
    if (s.kisi) {
      const { z, y, ...o } = s.kisi;
      kisiEkle(z, {
        ...o,
        z: y,
        if: () => aktif(i),
        mark: () => (hazir() ? 'unlem' : null),
        talk: async A =>
          hazir()
            ? do_(
                A,
                F,
                F.npcs.find(n => n.d.who === o.who && n.x === o.x),
              )
            : void (await A.konus(...yazi(s.bekle))),
      });
    }
    if (s.esya) {
      const { z, y, ...o } = s.esya;
      esyaEkle(z, {
        r: 1.8,
        ic: 'el',
        id: `${q.id}_${i}`,
        ...o,
        z: y,
        if: () => aktif(i),
        do: async A => (hazir() ? do_(A, F) : void (await A.konus(...yazi(s.bekle)))),
      });
    }
    if (s.topla) {
      const { yer, soz, esya, ne, ...o } = s.topla;
      yer.forEach(([z, x, y], k) =>
        esyaEkle(z, {
          r: 1.8,
          t: 'Al',
          ic: 'el',
          ...o,
          esya: Array.isArray(esya) ? esya[k] : esya,
          ne: Array.isArray(ne?.[0]) ? ne[k] : ne,
          id: `${q.id}_${i}_${k}`,
          x,
          z: y,
          if: () => aktif(i) && !kay(q.id).k[k],
          do: async A => {
            if (o.sirali && k !== Object.keys(kay(q.id).k).length) {
              sfx('hayir');
              await A.konus(...yazi(o.sirali));
              if (kay(q.id).k[0]) {
                kay(q.id).k = {};
                F.refresh();
              }
              return;
            }
            if (o.onceDo && (await o.onceDo(A, F, k)) === false) return;
            kay(q.id).k[k] = 1;
            sfx('esya');
            const n = Object.keys(kay(q.id).k).length;
            if (soz?.[k]) await A.konus(...[].concat(soz[k]));
            if (n >= yer.length) await do_(A, F);
            else {
              toast(`${n} / ${yer.length}`, icon(o.ic || 'el'), null);
              F.save();
              F.refresh();
            }
          },
        }),
      );
    }
    if (s.yer) {
      const a = {
        id: `${q.id}_${i}`,
        z: s.yer[0],
        yer: [s.yer[1], s.yer[2]],
        r: s.yer[3] || 4,
        if: hazir,
        gor: s.gor,
        gizle: s.gizle,
        tekrar: 1,
        soguk: 1,
        do: async (A, F, K) => do_(A, F, K),
      };
      an(a);
      // vazgeçip yerinde kalan oyuncu düğmeyle yeniden başlatır
      esyaEkle(s.yer[0], {
        id: `${q.id}_${i}_y`,
        x: s.yer[1],
        z: s.yer[2],
        r: (s.yer[3] || 4) * 0.9,
        t: 'Hazırım',
        ic: 'ok',
        if: () => aktif(i) && !!a.sus,
        do: async () => void (a.sus = 0),
      });
    }
  });
  /** şu anki adımın cümlesi ve yeri */
  q.metin = () => {
    const i = fl(q.id) ? N - 1 : Math.min(kay(q.id).a, N - 1),
      s = q.adim[i],
      a = s.topla ? ` (${Object.keys(kay(q.id).k).length}/${s.topla.yer.length})` : '';
    return yazi(s.t) + a;
  };
  /** toplanacak bir şey varsa [bulunan, toplam] */
  q.sayi = () => {
    const s = q.adim[Math.min(kay(q.id).a, N - 1)];
    return s.topla ? [Object.keys(kay(q.id).k).length, s.topla.yer.length] : null;
  };
  q.hedefi = () => hedefi(Math.min(kay(q.id).a, N - 1));
  q.no = () => Math.min(kay(q.id).a, N);
  if (!q.ana)
    gorevEkle({
      id: q.id,
      grup: q.grup || 'gonul',
      n: q.n,
      kim: q.kim,
      t: () => (al() || q.acikla ? q.metin() : q.duyum || `${q.kim || 'Birinin'} sana bir şey söylemek istiyor.`),
      hedef: q.hedefi,
      ileri: () => [q.no(), N],
      acik: () => !fl(q.id) && q.acik(),
      odul: q.odul,
    });
  ZINCIR.push(q);
}
/** kişinin bölgede o an durduğu yer */
export function kisiYeri(z, kim) {
  const L = STORY[z].npc.filter(d => (kim.tr ? d.tr === kim.tr : d.who === kim));
  const d = L.find(d => !d.if || d.if()) || L[0];
  return d && [z, d.x, d.z];
}
/** denemeler için */
globalThis.__zincir = Object.assign(ZINCIR, { GOREV, olay, objective, STORY });
