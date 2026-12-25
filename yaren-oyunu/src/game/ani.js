// Işığın Hatırladıkları: anı kıvılcımları, hatıra sahnesinin kurulup kapanması ve Hatıra Defteri
import * as THREE from 'three';
import { G } from '../core.js';
import { ZONES } from '../world/zones.js';
import { glowSprite } from '../gfx/fx.js';
import { S, SET, fl, set } from './state.js';
import { ANI, aniBul } from '../data/ani.js';
import { gorevEkle } from '../data/gorev.js';
import { btn, h, icon, root, tap } from '../ui/dom.js';
import { GEC, confirm, fade, gecKur, modal, toast, toastSil } from '../ui/hud.js';
import { music, sfx, muzikVar } from '../audio.js';
import { eklenti } from './eklenti.js';
import { F } from './field.js';
import { A } from './betik.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  hyp = Math.hypot,
  r = Math.random;
export const aniAcik = q => fl(q.f),
  aniGordu = q => fl('ani_' + q.id),
  aniN = () => ANI.filter(aniGordu).length;
/** defter ve başka ekranlar için: { id, sira, n, alt, nerede, z, acik, gordu, kart, ipucu } */
export const aniListe = () =>
  ANI.map((q, i) => ({ id: q.id, sira: i + 1, n: q.n, alt: q.alt, nerede: q.nerede, z: q.z, acik: aniAcik(q), gordu: aniGordu(q), kart: q.kart, ipucu: q.ipucu }));
/** kıvılcım toplansın diye görev kaydı */
gorevEkle(
  ...ANI.map(q => ({
    id: 'g_ani_' + q.id,
    grup: 'fener',
    n: 'Işığın Hatırladığı: ' + q.n,
    t: () => `${q.nerede} yandı. Yanı başında parlayan anı kıvılcımına dokun.`,
    hedef: () => ({ z: q.z, x: q.yer[0], y: q.yer[1] }),
    odul: 'Hatıra Defteri sayfası, Bilge Cevizi',
    acik: () => aniAcik(q) && !aniGordu(q),
    alindi: () => aniAcik(q),
    bitti: () => aniGordu(q),
  })),
);
// ---------- kıvılcım ----------
let K = null;
const sok = () => {
    if (!K) return;
    F.W?.scene.remove(K.a, K.b);
    K = null;
  },
  kur = () => {
    if (F.ani || !F.W) return;
    const q = ANI.find(q => q.z === F.zone && aniAcik(q) && !aniGordu(q));
    if (K && K.q === q) return;
    sok();
    if (!q) return;
    const [x, z] = q.yer,
      y = F.W.height(x, z) + 1.05,
      a = glowSprite('#ffd98a', 2.2),
      b = glowSprite('#ffffff', 0.7);
    a.position.set(x, y, z);
    b.position.set(x, y, z);
    F.W.scene.add(a, b);
    K = { q, x, z, y, a, b };
  };
eklenti({
  kur,
  yenile: kur,
  sil: sok,
  kare(_, dt) {
    if (!K) return;
    const t = G.t * 1.7,
      y = K.y + Math.sin(t) * 0.16;
    K.a.position.y = K.b.position.y = y;
    K.a.scale.setScalar(2 + Math.sin(t * 1.3) * 0.35);
    if (r() < dt * 7) F.fx.emit({ kind: 'star', p: V(K.x, y, K.z), r: 0.5, v: [0, 0.6, 0], c: ['#fff2c0', '#ffd15c', '#ffc0d8'], s: [0.1, 0.3], life: 1.3 });
  },
  yakin(_, px, pz) {
    if (!K) return null;
    const d = hyp(K.x - px, K.z - pz);
    return d < 2 ? { d: d - 0.6, t: 'Hatırla', ic: 'isik', do: () => dokun(K.q) } : null;
  },
});
async function dokun(q) {
  const ilk = !fl('ani_ilk');
  A.kadraj(['ben', [K.x, K.z, 1.1]], { d: 3.6 });
  if (ilk) {
    await A.konus(
      '* Fenerin dibinde bir kıvılcım duruyor. Yanmıyor, düşünüyor sanki.',
      '* Işık yalnız aydınlatmaz, hatırlar da. Dokunursan sana gördüğü bir şeyi gösterecek.',
    );
    set('ani_ilk');
  }
  const i = await A.ask(['Kıvılcıma dokun', 'Sonra']);
  if (i) return;
  await aniOyna(q.id);
}
// ---------- hatıra kipi ----------
let cer = null;
const suz = on => {
  const c = G.r?.domElement;
  if (c) c.style.filter = on && SET.grafik !== 'az' ? 'sepia(.5) saturate(.82) contrast(.97) brightness(1.05)' : '';
  cer?.remove();
  cer = null;
  if (on) {
    cer = h('div', 'anicer' + (SET.grafik === 'az' ? ' az' : ''));
    root().append(cer);
  }
};
/** hatırayı oynatır. F.run içinden de dışından da çağrılabilir → bitti mi */
export async function aniOyna(id) {
  const q = aniBul(id);
  if (!q || F.ani) return false;
  if (!F.busy) {
    let s;
    await F.run(async () => (s = await oyna(q)));
    return s;
  }
  return oyna(q);
}
async function oyna(q) {
  const tekrar = !!aniGordu(q),
    don = { z: F.zone, p: { x: F.p.x, z: F.p.z, ry: F.ry } },
    D = { sonuc: {} };
  F.save();
  gecKur(0);
  toastSil();
  A.sfx('ani_ac');
  A.sfx('isilti');
  F.fx.emit({ kind: 'star', n: 40, p: V(F.p.x, F.p.y + 1, F.p.z), r: 1.2, sp: [0.5, 2], v: [0, 1, 0], c: ['#fff2c0', '#ffd98a'], s: [0.2, 0.5], life: 1.4 });
  await A.wait(0.7);
  const bas = h('div', 'anibas', h('small', '', `Işığın Hatırladıkları · ${ANI.indexOf(q) + 1} / ${ANI.length}`), h('h1', '', q.n), h('p', '', q.alt));
  bas.style.opacity = 0;
  root().append(bas);
  void bas.offsetWidth;
  bas.style.opacity = 1;
  await A.wait(0.65);
  let bitti = false;
  const cik = btn('soft sm', 'Hatıradan çık', async () => {
    if (GEC.v > 1) return;
    if (!(await confirm('Hatıradan çıkmak istiyor musun? Kıvılcım seni bekler, sonra baştan izlersin.', 'Çık', 'Kal'))) return;
    bas.replaceChildren();
    bas.style.opacity = 1;
    bas.style.display = '';
    gecKur(2);
    window.__ask?.(0);
    window.__mini?.coz?.();
    window.__dlg?.();
    window.__dlg?.();
  });
  cik.classList.add('anicik');
  try {
    await F.load(q.git || q.z, q.at, {
      ani: { id: q.id, hero: q.hero, saat: q.saat, lit: q.lit ?? 1, tut: q.tut, tekrar, mus: q.mus || (muzikVar('ani') ? 'ani' : 'huzur') },
      nofade: 1,
      stay: 1,
      noenter: 1,
      nosave: 1,
    });
    F.hud.visible(false);
    await fade(0);
    suz(true);
    await A.wait(1.7);
    bas.style.opacity = 0;
    await A.wait(0.6);
    if (GEC.v < 2) bas.style.display = 'none';
    root().append(cik);
    await q.sahne(A, F, D);
    bitti = GEC.v < 2;
  } catch (e) {
    console.error(e);
  }
  cik.remove();
  if (bitti) await A.wait(0.4);
  await fade(1, bitti);
  gecKur(0);
  bas.remove();
  suz(false);
  await F.load(don.z, don.p, { nofade: 1, stay: 1, noenter: 1, nosave: 1 });
  F.hud.visible(false);
  await fade(0, bitti);
  if (!bitti) {
    F.save();
    return false;
  }
  if (!tekrar) {
    Object.assign(S, D.sonuc);
    set('ani_' + q.id);
    sok();
  }
  sfx('gorev');
  await modal(
    q.n,
    h('div', 'anikart', h('p', '', q.kart), h('p', 'ip', icon('isik'), q.ipucu), tekrar ? null : h('small', '', `Hatıra Defteri: ${aniN()} / ${ANI.length}`)),
    tekrar ? 'Defteri kapat' : 'Deftere yaz',
  );
  if (!tekrar) {
    A.give('ceviz', 1);
    if (aniN() === ANI.length && !fl('ani_tam')) await tamam();
  }
  F.save();
  F.refresh();
  return true;
}
async function tamam() {
  await A.konus(
    '* On sayfa yan yana durunca bir şey fark ettin.',
    '* Hepsinde bir çocuk var. Kimi sayfada koşuyor, kimi sayfada el kaldırıyor. Birinde yalnızca bir bardağın kenarındaki parmak izi.',
    fl('f_kaf') ? '* Artık biliyorsun: O çocuğun adı Vefa.' : "* Yüzü hepsinde silik. Adı hepsinde boş. Ama ışık onu hep aynı yerde hatırlıyor: Nuri Dede'nin yanında.",
  );
  set('ani_tam');
  A.give('ceviz', 5);
  A.give('gok_yag', 5);
  toast('Hatıra Defteri tamamlandı!', icon('defter'), 'gorev');
}
