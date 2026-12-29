// İkinci Kitap'ın gezilerde karşılaşılan efsaneleri. main.js bütün hikâye yüklendikten sonra efsaneYerlestir() çağırır.
import { S, fl } from '../game/state.js';
import { geceBekle, geceMi } from '../game/adim.js';
import { STORY } from './story.js';
const lv = (ek, a, b) => Math.max(a, Math.min(b, (S.team[0]?.lv || a) + ek));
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
/** yalnız gece görünen efsane: gündüz yerinde küçük bir iz bulunur, istersen akşamı beklersin */
const geceLig = (sp, x, z, kosul, sv, sozler, iz) => [
  lig(sp, x, z, () => kosul() && geceMi(), sv, sozler),
  {
    id: sp + '_iz',
    x,
    z,
    r: 2.4,
    t: 'İzi incele',
    ic: 'goz',
    esya: 'iz',
    isik: '#a9bcff',
    if: () => kosul() && !geceMi() && !fl('leg_' + sp),
    do: async (A, F) => {
      await A.say(null, iz);
      if (await geceBekle()) F.refresh();
    },
  },
];
/** [tür, ne zaman, yazı, bölge, x, z] ; yan görev defterindeki EFSANE satırlarıyla aynı biçim */
export const EFSANE2 = [
  ['imbathan', "İmbat Adası'nda rüzgâr uyanmış, birini arıyor.", 'ada', -38, 20.4],
  ['yedibas', "Derin Şehir'in en dibinde yedi ses aynı anda tartışıyor.", 'derin', 48.2, 27],
  ['zumrutay', "Kaf Dağı'nda iki ay birden doğdu, biri boynuzların arasında.", 'kaf', -40, 5],
  ['akgeyik', "Fısıltı Ormanı'nda geceleri ak bir geyik, yolunu yitirenlere pınarı gösteriyormuş.", 'orman', 13.9, 22],
  ['kervankiran', 'Bozkır yolunda gece yarısı erken doğan bir yıldız kervanları şaşırtıyor.', 'yol_bozkir', 20, 20],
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
  akgeyik: [
    () => fl('f_orman'),
    () => lv(3, 40, 72),
    [
      'Ağaçların arasından ak bir ışık süzüldü. Bir geyik, sisten yapılmış gibi. Bastığı yerde çiçek açıyor.',
      '"Avcılar okunu bana çevirir, ben onları pınara götürürüm. Suyu içen, oku orada bırakır."',
      '"Sen okla değil, fenerle gelmişsin. Bakalım peşimden ayrılmayacak kadar inatçı mısın?"',
    ],
  ],
  kervankiran: [
    () => fl('f_bozkir'),
    () => lv(3, 46, 74),
    [
      'Gökyüzünden bir yıldız yola kadar alçaldı. Sabah yıldızına benziyor. Ama sabaha daha çok var.',
      '"Bir gece çok parladım. Bir kervan beni sabah sandı, yola çıktı. O geceden beri kimseyi yanıltmamak için gizlenirim."',
      '"Bana güvenecek biri lazım. Işığım seni doğru yola götürür mü, gel birlikte deneyelim."',
    ],
  ],
};
/** yalnız gece görünenlerin gündüz izleri */
const GECE = {
  akgeyik: 'Çiğde ince toynak izleri. İçlerinde minik ak çiçekler açmış. İzler akşama doğru gidiyor gibi.',
  kervankiran: 'Kumda yanmış, yıldız biçimli bir iz. Hâlâ ılık. Sahibi gökyüzü kararmadan dönmez.',
};
/** hikâyenin bölge nesnelerine ekler; ikinci çağrı bir şey değiştirmez */
export function efsaneYerlestir() {
  for (const sp in L) {
    const [z, x, y] = YER[sp],
      st = (STORY[z] ||= { npc: [] });
    if (!st.obj?.some(o => o.id === sp)) st.obj = [...(st.obj || []), ...(GECE[sp] ? geceLig(sp, x, y, ...L[sp], GECE[sp]) : [lig(sp, x, y, ...L[sp])])];
  }
}
