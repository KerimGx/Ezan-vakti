// Arkadaşla yapılan işlerin görev defterindeki hedefleri
import { S, fl, set, give } from '../state.js';
import { gorevEkle } from '../../data/gorev.js';
import { ITEMS } from '../../data/items.js';
import { icon, itIcon } from '../../ui/dom.js';
import { toast } from '../../ui/hud.js';
import { sfx } from '../../audio.js';
import { olay } from '../eklenti.js';
const et = () => S.on?.et || {},
  oyn = id => et()[id]?.oyn || 0;
/** defterde sayılan etkinlikler (panel sırası) */
const HEP = ['yaris', 'saklambac', 'kartopu', 'olta', 'halay', 'sinav', 'define', 'kamp'];
const L = [
  { id: 'g_ik_yaris', n: 'Dostunla İlk Yarış', t: 'Arkadaşınla bir yarışı sonuna kadar koş.', i: () => [oyn('yaris'), 1], v: ['simit', 5], pa: 200 },
  { id: 'g_ik_takas', n: 'Emanet Dostlar', t: 'Arkadaşınla bir yaren takası yap.', i: () => [S.on?.tkn || 0, 1], v: ['yag', 5], pa: 200 },
  { id: 'g_ik_halay', n: 'Aynı Ezgide', t: 'Arkadaşınla üç ayrı yörenin düetini oyna.', i: () => [Object.keys(S.on?.yr || {}).length, 3], v: ['baklava', 3], pa: 300 },
  { id: 'g_ik_define', n: 'İki Yarım Harita', t: 'Arkadaşınla bir defineyi gün ışığına çıkar.', i: () => [oyn('define'), 1], v: ['ceviz', 1], pa: 300 },
  { id: 'g_ik_sinav', n: 'İkiz Yollar', t: 'İkiz Sınavlar’ın ilk üç bölümünü arkadaşınla bitir.', i: () => [Object.keys(S.on?.sv || {}).length, 3], v: ['altin_yag', 3], pa: 500 },
  { id: 'g_ik_hep', n: 'Her Şeyi Birlikte', t: 'Arkadaşınla bütün etkinlikleri en az bir kez yap.', i: () => [HEP.filter(oyn).length, HEP.length], v: ['mesir', 2], pa: 800 },
  { id: 'g_ik_dost', n: 'Bir Fincan Kahve', t: 'Dostluğunuzu “Sofradaş” düzeyine çıkar.', i: () => [Math.min(550, S.on?.dost || 0), 550], v: ['gok_yag', 2], pa: 600 },
];
for (const q of L)
  gorevEkle({
    id: q.id,
    grup: 'usta',
    n: q.n,
    t: () => q.t,
    hedef: () => null,
    ileri: () => {
      const [a, b] = q.i();
      return [Math.min(a, b), b];
    },
    acik: () => false,
    alindi: () => !!S.on?.bul,
    odul: `${q.pa} akçe, ${ITEMS[q.v[0]].n} ×${q.v[1]}`,
  });
/** tamamlanan hedefler: bayrak, armağan, bildirim */
export function gorevIleri() {
  for (const q of L) {
    if (fl(q.id)) continue;
    const [a, b] = q.i();
    if (a < b) continue;
    set(q.id);
    set(q.id + '_a');
    S.money += q.pa;
    give(...q.v);
    sfx('gorev');
    toast(`${q.n} tamam! +${q.pa} akçe`, icon('gorev'), null);
    toast(`${ITEMS[q.v[0]].n} ×${q.v[1]} aldın!`, itIcon(ITEMS[q.v[0]]), null);
    olay('gorev', { id: q.id });
  }
}
