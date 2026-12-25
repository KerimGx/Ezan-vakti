// İklim: hangi bölgede hangi günün hangi saatinde hava nasıl olur. Aynı gün aynı saatte iki arkadaş aynı havayı görür.
import { HAVA, HAVA_AD } from '../world/hava.js';
import { eklenti, olay } from './eklenti.js';
import { S, fl } from './state.js';
import { GUN } from '../world/gun.js';
import { havaSes, gokGurle } from '../audio.js';
const DILIM = 3; // oyun saati
const TUR = {
  iliman: { acik: 42, bulut: 20, yagmur: 17, ruzgar: 10, sis: 6, firtina: 5 },
  deniz: { acik: 40, bulut: 17, yagmur: 15, ruzgar: 14, sis: 6, firtina: 8 },
  orman: { acik: 32, bulut: 18, yagmur: 26, sis: 14, ruzgar: 5, firtina: 5 },
  yayla: { acik: 34, bulut: 17, yagmur: 12, sis: 17, ruzgar: 13, kar: 7 },
  soguk: { acik: 34, bulut: 17, kar: 32, ruzgar: 12, sis: 5 },
  kurak: { acik: 50, bulut: 16, ruzgar: 24, yagmur: 6, firtina: 4 },
  mekke: { acik: 82, bulut: 18 }, // mübarek beldede sis ve fırtına yok
};
const YER = {
  liman: 'deniz',
  teras: 'deniz',
  ada: 'deniz',
  acikdeniz: 'deniz',
  orman: 'orman',
  doruk: 'soguk',
  kale: 'soguk',
  bozkir: 'kurak',
  derin: 'kurak',
  yayla: 'yayla',
  kaf: 'yayla',
  mekke: 'mekke',
};
const iklim = (z, Z) => TUR[Z?.snow ? 'soguk' : YER[z] || YER[z.replace(/^yol_/, '')] || 'iliman'];
const kar = (a, b, c) => {
  // sayıdan sayı: her cihazda aynı
  let h = Math.imul(a ^ (b * 374761393), 668265263) ^ Math.imul(c + 17, 1274126177);
  h = Math.imul(h ^ (h >>> 15), 2246822519);
  h = Math.imul(h ^ (h >>> 13), 3266489917);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
/** z bölgesinin o gün ve saatteki havası: { t, k } */
export function havaNe(z, gun, saat, Z = globalThis.__dev?.ZONES?.[z]) {
  let n = 0;
  for (const c of z.replace(/^yol_/, '')) n = (Math.imul(n, 31) + c.charCodeAt(0)) | 0;
  const L = iklim(z, Z),
    d = Math.floor(saat / DILIM),
    top = Object.values(L).reduce((a, b) => a + b, 0);
  let r = kar(n, gun, d) * top;
  for (const t in L) if ((r -= L[t]) < 0) return { t, k: +(0.6 + 0.4 * kar(n + 5, gun, d)).toFixed(2) };
  return { t: 'acik', k: 0 };
}
const sec = (F, hemen) => {
  GUN.evre = ((((S.gun || 1) + 9) % 24) + 0.5) / 24; // ay yirmi dört günde bir dolunay olur
  const W = F.W,
    Z = W?.Z;
  if (!Z) return;
  let q = { t: 'acik', k: 0 };
  // yolculuğun başında, iç mekânda ve yer altında hava açıktır; sisli (feneri sönük) diyarda sert hava olmaz
  if (HAVA.zor && !Z.indoor && !Z.dark) q = HAVA.zor;
  else if (!Z.indoor && !Z.dark && fl('starter')) {
    q = havaNe(F.zone, S.gun || 1, S.saat ?? 10, Z);
    if (!W.lit && /firtina|ruzgar/.test(q.t)) q = { t: 'bulut', k: q.k };
  }
  HAVA.ol(q.t, q.k);
  if (hemen) HAVA.simdi = true;
};
// mübarek beldede sis, fırtına ve kar hiçbir hikâyede olmaz
HAVA.izin = t => !(globalThis.F?.zone === 'mekke' && /sis|firtina|kar/.test(t));
HAVA.degis = (t, once) => olay('hava', { t, once, ad: HAVA_AD[t], k: HAVA.k });
let bek = 0,
  cak = 0,
  bul = 0;
const YAPRAK = { sonbahar: ['#d98a3a', '#e8b04a', '#b5552e'], yaz: ['#8fc45a', '#c5d86a', '#e0c050'] };
eklenti({
  kur(F) {
    sec(F, true);
  },
  kare(F, dt) {
    if ((bek -= dt) < 0) {
      bek = 1.5;
      if (!F.busy) sec(F); // sahne oynarken hava değişmez
      const W = F.W;
      havaSes(!W || W.Z.indoor || W.Z.dark ? 'acik' : HAVA.t, HAVA.k);
    }
    if (HAVA.cak !== cak) {
      cak = HAVA.cak;
      setTimeout(gokGurle, 500 + Math.random() * 1400);
    }
    // sert rüzgârda yaprak uçuşur
    if (HAVA.t === 'ruzgar' || HAVA.t === 'firtina') {
      bul += dt * 6;
      if (bul > 1 && F.fx && F.W && !F.W.Z.indoor && !F.W.Z.dark) {
        bul = 0;
        const p = F.p,
          L = F.W.Z.snow ? ['#ffffff', '#e4ecff'] : F.zone === 'bozkir' ? YAPRAK.sonbahar : YAPRAK.yaz;
        F.fx.emit({
          kind: F.W.Z.snow ? 'dot' : 'leaf',
          p: { x: p.x - 9 + Math.random() * 6, y: p.y + 0.6 + Math.random() * 3, z: p.z + (Math.random() - 0.5) * 14 },
          v: [5.5, 0.2, 1.4],
          sp: 0.8,
          c: L,
          s: F.W.Z.snow ? 0.06 : 0.15,
          life: 3.2,
          spin: 5,
          add: false,
        });
      }
    }
  },
});
