// İkinci Kitap'ın gezilerde karşılaşılan efsaneleri. main.js bütün hikâye yüklendikten sonra efsaneYerlestir() çağırır.
import { S, fl } from '../game/state.js';
import { STORY } from './story.js';
const lv = (ek, a, b) => Math.max(a, Math.min(b, (S.party[0]?.lv || a) + ek));
/** bir kez görünen efsane: koşul tutunca belirir, bağ kurulunca ya da gidince kaybolur */
const lig = (sp, x, z, kosul, sv, sozler) => ({
  id: sp,
  x,
  z,
  r: 3.2,
  t: 'Yaklaş',
  ic: 'konus',
  look: 'leg',
  sp,
  if: () => kosul() && !fl('leg_' + sp),
  do: async A => A.legend(sp, sv(), 1.5, sozler),
});
/** [tür, ne zaman, yazı, bölge, x, z] ; yan görev defterindeki EFSANE satırlarıyla aynı biçim */
export const EFSANE2 = [
  ['imbathan', "İmbat Adası'nda rüzgâr uyanmış, birini arıyor.", 'ada', -38, 20.4],
  ['yedibas', "Derin Şehir'in en dibinde yedi ses aynı anda tartışıyor.", 'derin', 48.2, 27],
  ['zumrutay', "Kaf Dağı'nda iki ay birden doğdu, biri boynuzların arasında.", 'kaf', -40, 5],
];
const YER = Object.fromEntries(EFSANE2.map(([sp, , z, x, y]) => [sp, [z, x, y]]));
const L = {
  imbathan: [
    () => fl('f_ada'),
    () => lv(3, 54, 72),
    [
      'Zeytin yaprakları aynı yöne eğildi. Uzun, ipek gibi bir gövde kayaların arasından süzülüyor.',
      '"Çanlar çalınca uyandım. Bin yıldır kimse bu kadar güzel uyandırmamıştı beni."',
      '"Rüzgârım kime yelken olsun diye düşünüyordum. Hele bir göster bakalım, ne kadar ağırsın?"',
    ],
  ],
  yedibas: [
    () => fl('f_derin'),
    () => lv(3, 58, 74),
    [
      'Karanlıkta yedi çift göz açıldı. Hepsi aynı anda konuşmaya başladı.',
      '"Hoş geldin!" "Kim geldi?" "Karnım aç." "Sus, misafir var!" "Benim kulağım kaşınıyor." "Oyun oynayalım mı?"',
      'Ortadaki baş iç çekti: "Bin yıldır böyle. Bize bir karar verdirebilirsen seninle geliriz."',
    ],
  ],
  zumrutay: [
    () => fl('f_kaf'),
    () => lv(4, 66, 78),
    [
      'Bembeyaz bir geyik, boynuzlarının arasında hilalle göle bakıyor. Suda iki ay var.',
      '"Vefa yalnızken geceleri yanına inerdim. Şimdi feneri yanıyor, ay artık bana ağır geliyor."',
      '"Onu birlikte taşıyacak bir dost arıyorum. Gözlerin yıldızlara alışık mı?"',
    ],
  ],
};
/** hikâyenin bölge nesnelerine ekler; ikinci çağrı bir şey değiştirmez */
export function efsaneYerlestir() {
  for (const sp in L) {
    const [z, x, y] = YER[sp],
      st = (STORY[z] ||= { npc: [] });
    if (!st.obj?.some(o => o.id === sp)) st.obj = [...(st.obj || []), lig(sp, x, y, ...L[sp])];
  }
}
