// Cami hayatı: imamlar, cemaat, şadırvan, sadaka taşı, güneş saati, avlu güvercinleri, seccade ve namazgâh
import * as THREE from 'three';
import { G, wait, damp } from '../core.js';
import { Geo } from '../world/kit.js';
import { Actor } from '../gfx/models.js';
import { Q } from '../world/world.js';
import { ZONES } from '../world/zones.js';
import { CAMILER } from '../world/cami.js';
import { camiId } from '../world/camiler.js';
import { SAF0, SAFA } from '../world/camiic.js';
import { S, fl, set, give, save, healAll } from './state.js';
import { STORY, P, SIDE } from '../data/story.js';
import { VAKIT, simdiki, sonraki, kildi, kazalar, bekleSaat, cumaMi, abdestli, saatYaz } from './vakit.js';
import { abdest, suYeri } from './abdest.js';
import { namaz, rekatN, tespih, yerUygun, kibleBul } from './namaz.js';
import { haremde } from '../world/mekke.js';
import { icon } from '../ui/dom.js';
import { toast, fade } from '../ui/hud.js';
import { namazNasil, abdestNasil } from '../ui/namazpanel.js';
import { sfx, music } from '../audio.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z),
  r = Math.random,
  hyp = Math.hypot,
  PI = Math.PI,
  kadin = () => /[24]$/.test(S.hero);
/** imam: ad, model, caminin sözü, kapıdaki karşılama */
const IMAM = {
  koy: ['Harun Hoca', 'imam', 'Bu camiyi köylü imece usulü yapmış. Her evden bir taş, bir de tas çorba.'],
  ova: ['Yusuf Hoca', 'imam2', 'Hasat zamanı kapımız geceye kadar açık. Yorgun ayak, serin halıyı sever.'],
  teras: ['Salih Hoca', 'imam', 'Mermeri teraslardan geldi. Öğle vakti kubbeye suyun ışığı vurur, duvarlar dalga dalga olur.'],
  vadi: ['Musa Hoca', 'imam2', 'Bu cami kayaya yaslanır. Yazın serin, kışın ılık. Taş, sabrı insandan iyi bilir.'],
  magara: ['İdris Hoca', 'imam', 'Yerin altında gün doğmaz. Biz vakti kristallerin renginden biliriz.'],
  doruk: ['Davut Hoca', 'imam2', 'Tipide yolunu kaybeden, minarenin kandiline bakar. O yüzden burada kandil hiç sönmez.'],
  kale: ['Zekeriya Hoca', 'imam', 'Sis kaleyi sardığında bile bu kapıyı kapatmadık. Karanlıkta en çok kapı aranır.'],
  liman: ['İlyas Hoca', 'imam2', 'Denizciler sefere çıkmadan burada helalleşir. Kubbenin altındaki maketleri onlar asar.'],
  orman: ['Yunus Hoca', 'imam', 'Bu camide tek çivi yok. Kerestesi geçme, gönlü bütün.'],
  bozkir: ['Yakup Hoca', 'imam2', 'Kervanlar bin yıldır bu taç kapıdan geçer. Taşındaki her yıldızı bir usta, bir dua ile oymuş.'],
  ada: ['Halil Hoca', 'imam', 'Rüzgâr dinince minareye ilk ben çıktım, bayrak kıpırdamıyordu. Dua, rüzgârı beklemeyi de öğretir insana.'],
  derin: ['Eyüp Hoca', 'imam2', 'Bu camide tek taş taşınmadı. Ustalar kayayı sabırla eksilttiler, geriye mihrap kaldı.'],
  yayla: ['Bekir Hoca', 'imam', 'Yaz gelince obalarla birlikte ben de çıkarım. Bulut avluya dolunca safları el yordamıyla buluruz.'],
};
/** rahledeki sayfalar: söz, kaynak */
const SAYFA = [
  ["Dikkat edin, kalpler ancak Allah'ı anmakla huzura kavuşur.", "Ra'd, 28"],
  ['Gerçekten, güçlükle beraber bir kolaylık vardır.', 'İnşirah, 6'],
  ['Sabır ve namazla yardım dileyin. Allah, muhakkak ki sabredenlerle beraberdir.', 'Bakara, 153'],
  ['Doğrusu iyilikler kötülükleri giderir.', 'Hûd, 114'],
  ["Allah'ın rahmetinden umudunuzu kesmeyin.", 'Zümer, 53'],
  ['Karanlıklarda mescitlere yürüyenleri kıyamet gününde tam bir nur ile müjdele.', 'Hadis, Tirmizî'],
  ['Ameller ancak niyetlere göredir ve her kişi için ancak niyet ettiği şey vardır.', 'Hadis, Buhârî ve Müslim'],
  ['Sizi milletler ve kabileler haline koyduk ki birbirinizi kolayca tanıyasınız.', 'Hucurât, 13'],
  ['Cemaatle kılınan namaz, tek başına kılınan namazdan yirmi yedi derece daha üstündür.', 'Hadis, Tirmizî'],
  ['Yol üstünde insanlara zarar veren bir dal vardı. Bir adam o dalı yoldan uzaklaştırdı ve bundan dolayı cennete girdi.', 'Hadis, İbn Mâce'],
  ['Müminler ancak kardeştirler.', 'Hucurât, 10'],
  ['Kolaylaştırınız, zorlaştırmayınız; müjdeleyiniz, nefret ettirmeyiniz.', 'Hadis, Buhârî ve Müslim'],
  ['Rabbimiz! Bize dünyada da iyilik ver, ahirette de iyilik ver.', 'Bakara, 201'],
];
export const KIDS = Object.keys(IMAM);
const gezilen = () => KIDS.filter(k => fl('v_' + camiId(k))).length;
for (const k of KIDS) P['im_' + k] = { n: IMAM[k][0], m: IMAM[k][1], pt: k.length % 2 ? 0.78 : 0.84 };
SIDE.push(
  { f: 'q_vakit', n: 'Beş vaktin ışığı', t: 'Bir günde beş vakit namazın hepsini kıl. Şehirlerin camilerinde ya da yolda seccadenle.', open: () => fl('imam0') },
  {
    f: 'q_cami',
    n: 'On şehrin kubbesi',
    get t() {
      return `On şehrin camisini ziyaret et. (${Math.min(10, gezilen())}/10)`;
    },
    open: () => fl('imam0'),
  },
);
// ---------- namaza çağrı ve seçim ----------
const git = async (F, A) => {
  const Z = F.W.Z,
    kapi = Z.indoor ? Z.par : null;
  await A.say(
    null,
    'Namazdan önce abdest almalısın.' + (Z.indoor && Z.cami ? ' Şadırvan avluda, kapıdan çıkınca hemen solda.' : ' Bir şadırvan ya da temiz bir su bul.'),
  );
  if (Z.sad) F.hedefKoy({ z: F.zone, x: Z.sad.x + 3, y: Z.sad.z, t: 'Meydandaki şadırvanda abdest al.', bit: abdestli });
  if (kapi && ZONES[kapi].cami) F.hedefKoy({ z: kapi, x: ZONES[kapi].cami.sad[0], y: ZONES[kapi].cami.sad[1], t: 'Şadırvanda abdest al.', bit: abdestli });
};
/** hangi namaz? → {v, kaza, sunnet} | {bekle: v} | null */
export async function sec(F, A, cami) {
  const v = simdiki(),
    kz = kazalar(),
    L = [];
  if (v && !kildi(v)) L.push([cami && v.id === 'ogle' && cumaMi() ? 'Cuma namazı' : `${v.n} namazı`, { v }]);
  if (kz.length) L.push([`${kz[0].n} namazının kazası`, { v: kz[0], kaza: 1 }]);
  const sn = sonraki();
  if (!L.length) {
    await A.say(
      null,
      v ? `${v.n} namazını kıldın. Sıradaki vakit ${sn.n}, saat ${saatYaz(sn.b)}.` : `Şimdi bir namaz vakti değil. Sıradaki vakit ${sn.n}, saat ${saatYaz(sn.b)}.`,
    );
    if (!cami) return null;
  }
  if (cami) L.push([`${sn.n} vaktini bekle`, { bekle: sn }]);
  L.push(['Vazgeç', null]);
  const o = L.length === 2 && !cami && L[0][1] ? L[0][1] : L[await A.ask(L.map(x => x[0]))][1];
  if (!o || o.bekle) return o;
  if (!abdestli()) {
    await git(F, A);
    return null;
  }
  const cuma = cami && !o.kaza && o.v.id === 'ogle' && cumaMi(),
    a = rekatN(o.v, 0, cuma),
    b = rekatN(o.v, 1, cuma);
  if (o.kaza) return o;
  const c = await A.ask([`Farzı kıl (${a} rekât)`, `Sünnetleriyle kıl (${b} rekât)`, 'Vazgeç']);
  return c === 2 ? null : { ...o, sunnet: c };
}
export async function bekle(F, A, v) {
  await fade(1);
  const ev = bekleSaat(v);
  healAll();
  for (const e of ev) F.vakitOlay(e, 1);
  F.cemKur();
  await wait(0.5);
  F.hud.refresh();
  save();
  await fade(0);
  sfx('selam');
  toast(`${v.n} vakti girdi.`, icon(v.ic), null);
}
/** Mescid-i Haram'da, Kâbe'nin karşısında cemaatle */
export async function haremNamaz(F, A) {
  const o = await sec(F, A, 1);
  if (!o) return;
  if (o.bekle) return bekle(F, A, o.bekle);
  const s = await namaz(F, A, { yer: 'harem', ...o });
  if (!s) return;
  if (s.tam) set('q_vakit');
  if (!fl('mk_namaz')) {
    set('mk_namaz');
    await A.say(null, 'Ömrün boyunca döndüğün yönün tam karşısında durdun. Arada artık hiçbir şey yok.');
  }
  if (!S.nam.secc) {
    S.nam.secc = 1;
    sfx('hazine');
    await A.say(P.mkimam, 'Bu seccade senin olsun {ad}. Nereye serersen ser, ucu hep buraya bakar.');
    toast('Seccade artık senin!', icon('seccade'), 'gorev');
    save();
  }
}
export async function camiNamaz(F, A) {
  const o = await sec(F, A, 1);
  if (!o) return;
  if (o.bekle) return bekle(F, A, o.bekle);
  const s = await namaz(F, A, { yer: 'cami', ...o });
  if (!s) return;
  if (s.tam) set('q_vakit');
  const n = F.npcs.find(q => q.d.imam),
    I = P[n?.d.who];
  if (n && !S.nam.secc) {
    F.two(n);
    await A.say(I, 'Allah kabul etsin {ad}. İlk namazını birlikte kıldık, bunu unutmam.');
    await A.say(I, 'Al, bu seccade senin olsun. Yolda vakit girerse serersin; pusulası kıbleyi gösterir.');
    S.nam.secc = 1;
    sfx('hazine');
    toast('Seccade artık senin!', icon('seccade'), 'gorev');
    await A.say(I, 'Sağ üstteki saate dokunursan vakitleri görür, seccadeni oradan serersin.');
    save();
  } else if (n && s.tam) {
    F.two(n);
    await A.say(I, 'Beş vaktin beşi de tamam. Yüzünden belli, için aydınlanmış.');
  }
}
/** dışarıda seccadeyle ya da yol namazgâhında */
export async function acikNamaz(F, A, gah) {
  if (F.zone === 'mekke' && haremde(F.p.x, F.p.z)) return haremNamaz(F, A);
  if (!gah && !S.nam.secc) {
    await A.say(null, 'Seccaden yok. Bir şehrin camisinde imamla ilk namazını kıl, sana bir seccade versin.');
    return;
  }
  if (F.W.Z.indoor && F.W.Z.cami) return camiNamaz(F, A);
  const o = await sec(F, A, 0);
  if (!o) return;
  if (gah) {
    await fade(1);
    F.p.set(F.W.Z.namaz.x, F.W.height(F.W.Z.namaz.x, F.W.Z.namaz.z), F.W.Z.namaz.z);
    F.hero.position.copy(F.p);
    F.snap();
    await fade(0);
  } else if (!yerUygun(F)) {
    await A.say(null, 'Burası seccade için uygun değil. Düz, kuru ve açık bir yer bul.');
    return;
  }
  if (!(await kibleBul(F))) return;
  const s = await namaz(F, A, { yer: 'acik', ...o });
  if (s?.tam) set('q_vakit');
}
export async function abdestAl(F, A) {
  const q = suYeri(F);
  if (!q) {
    await A.say(null, 'Yakında temiz su yok. Şadırvan, çeşme ya da bir su kenarı bul.');
    return;
  }
  if (await abdest(F, A, q)) {
    F.hedef = null;
    F.refresh();
    save();
    const v = simdiki();
    toast(v && !kildi(v) ? `Abdestlisin. ${v.n} namazını kılabilirsin.` : 'Abdestlisin.', icon('su'), 'gorev');
  }
}
// ---------- imam ----------
async function imamla(F, A, k) {
  const I = P['im_' + k],
    [, , soz] = IMAM[k];
  if (!fl('imam0')) {
    set('imam0');
    await A.say(I, `Hoş geldin {ad}! Ben ${I.n}. ${soz}`);
    await A.say(I, 'Günde beş kez burada buluşuruz: sabah, öğle, ikindi, akşam, yatsı. Vakti sağ üstteki saatten izlersin.');
    await A.say(I, 'Önce avludaki şadırvanda abdest al, sonra gel birlikte saf tutalım. Beş vaktin beşini kılan günün sonunda eli boş dönmez.');
    set('imam_' + k);
    A.quest('Beş vaktin ışığı');
    save();
  } else if (!fl('imam_' + k)) {
    set('imam_' + k);
    await A.say(I, `Hoş geldin {ad}. Ben ${I.n}. ${soz}`);
  }
  // hangi imamla konuşulursa konuşulsun: on caminin onu da görüldüyse
  if (gezilen() >= KIDS.length && !fl('q_cami')) {
    set('q_cami');
    const g = A.odul(
      [
        ['gok_yag', 3],
        ['ceviz', 2],
      ],
      1500,
    );
    await A.say(I, 'Demek on şehrin onuna da uğradın! Ayağına toz değmiş, kalbine nur.');
    g();
  }
  for (;;) {
    const v = simdiki(),
      kl = v && !kildi(v);
    await A.say(
      I,
      kl
        ? `${v.id === 'ogle' && cumaMi() ? 'Bugün Cuma. ' : ''}${v.n} vakti girdi, saflar kuruluyor. ${abdestli() ? 'Buyur, birlikte kılalım.' : 'Abdestini al da gel.'}`
        : `Saat ${saatYaz()}. ${sonraki().n} vaktine daha var. İstersen burada bekle, istersen iki laf edelim.`,
    );
    const c = await A.ask([kl || kazalar().length ? 'Namaz kılalım' : `${sonraki().n} vaktini bekle`, 'Bir şey soracağım', 'Hoşça kal']);
    if (c === 2) return;
    if (c === 0) {
      if (kl || kazalar().length) await camiNamaz(F, A);
      else await bekle(F, A, sonraki());
      return;
    }
    const q = await A.ask(['Namaz nasıl kılınır?', 'Abdest nasıl alınır?', 'Neden beş vakit?', 'Bu cami']);
    if (q === 0) await namazNasil();
    else if (q === 1) await abdestNasil();
    else if (q === 2) {
      await A.say(I, 'Gün uzundur {ad}. İnsan koştururken kendini unutur.');
      await A.say(I, 'Beş vakit, günün beş durağıdır. Durur, nefes alır, şükredersin. Sonra yola daha hafif devam edersin.');
    } else await A.say(I, soz);
  }
}
const saatObj = (id, x, z, t, R = 1.6) => ({
  id,
  x,
  z,
  r: R,
  t,
  ic: 'vakit',
  do: async A => {
    await A.F.namazPanel(1);
  },
});
for (const k of KIDS) {
  const c = ZONES[k].cami,
    id = camiId(k),
    i = KIDS.indexOf(k);
  STORY[id] = {
    npc: [
      {
        who: 'im_' + k,
        x: -2.5,
        z: -4.85,
        ry: 0.3,
        imam: 1,
        mark: () => {
          const v = simdiki();
          return v && !kildi(v) ? 'cami' : fl('imam_' + k) ? null : 'yildiz';
        },
        talk: A => imamla(A.F, A, k),
      },
    ],
    obj: [
      {
        id: 'mihrap',
        get x() {
          return 0.5;
        },
        get z() {
          return kadin() ? SAF0 + 4 * SAFA : SAF0 + 0.2;
        },
        r: 1.7,
        t: 'Namaz',
        ic: 'seccade',
        do: A => camiNamaz(A.F, A),
      },
      saatObj('levha', 6.7, 0.2, 'Vakitler', 1.5),
      {
        id: 'rahle',
        x: -5.7,
        z: 1.25,
        r: 1.5,
        t: 'Oku',
        ic: 'kitap',
        do: async A => {
          const [a, b] = SAYFA[i];
          await A.say(null, `"${a}" (${b})`);
          set('sayfa_' + k);
        },
      },
      {
        id: 'tespihlik',
        x: 6.6,
        z: 4.6,
        r: 1.4,
        t: 'Tespih çek',
        ic: 'tespih',
        do: async A => {
          let cb = null;
          const F = A.F;
          F.hero.anim.pose = 'otur';
          F.tik = dt => cb?.(dt);
          try {
            const n = await tespih({
              iz: f =>
                new Promise(res => {
                  cb = dt => {
                    const v = f(dt);
                    if (v !== undefined) {
                      cb = null;
                      res(v);
                    }
                  };
                }),
            });
            if (n === 3) toast('Doksan dokuz tane, bir uzun nefes.', icon('tespih'), null);
          } finally {
            F.tik = null;
            F.hero.anim.pose = null;
          }
        },
      },
    ],
  };
  if (!STORY[k]) continue;
  const st = STORY[k];
  st.obj = [
    ...(st.obj || []),
    { id: 'sadirvan', x: c.sad[0], z: c.sad[1], r: 4.1, t: 'Abdest', ic: 'su', dead: () => abdestli(), do: A => abdestAl(A.F, A) },
    saatObj('gunes', c.gns[0], c.gns[1], 'Saate bak', 1.7),
    { id: 'sadaka', x: c.sdk[0], z: c.sdk[1], r: 1.6, t: 'Sadaka taşı', ic: 'akce', do: sadaka },
  ];
}
async function sadaka(A) {
  if (!fl('sadaka0')) {
    set('sadaka0');
    await A.say(null, 'Sadaka taşı. Veren, içine gizlice bırakır; ihtiyacı olan, gizlice alır. Kimse kimseyi görmez.');
  }
  if (S.nam.sad) {
    await A.say(null, 'Bugün buraya uğradın. Taş yarına kadar nöbetini tutar.');
    return;
  }
  const c = await A.ask(['50 akçe bırak', 'İhtiyacım var', 'Vazgeç']);
  if (c === 2) return;
  if (c === 0) {
    if (S.money < 50) {
      await A.say(null, 'Kesende elli akçe yok. Niyetin de sadakadır.');
      return;
    }
    S.money -= 50;
    S.nam.sad = 1;
    S.nam.huz = Math.min(9, S.nam.huz + 1);
    sfx('para');
    toast(`Huzur: ${S.nam.huz} savaşta +%25 tecrübe`, icon('isik'), 'gorev');
    A.F.hud.refresh();
    save();
    return;
  }
  if (S.money >= 100) {
    await A.say(null, 'Elini uzattın, sonra kesene baktın. Senden daha çok ihtiyacı olan biri vardır.');
    return;
  }
  S.nam.sad = 1;
  A.money(100);
  await A.say(null, 'Bir avuç akçe aldın. Bolluğa erince sen de bırakırsın.');
  save();
}
/** yol namazgâhları: namaz yeri ve çeşme. main.js bütün hikâye yüklendikten sonra çağırır (yoksa sonradan kurulan diyar bunları siler) */
export function namazgahlar() {
  for (const z in ZONES) {
    const n = ZONES[z].namaz,
      c = ZONES[z].cesme;
    if (!n || STORY[z]?.obj?.some(o => o.id === 'namazgah')) continue;
    const st = (STORY[z] ||= { npc: [] });
    st.obj = [
      ...(st.obj || []),
      { id: 'namazgah', x: n.x, z: n.z, r: 2.1, t: 'Namaz', ic: 'seccade', do: A => acikNamaz(A.F, A, 1) },
      { id: 'cesme', x: c[0], z: c[1], r: 1.8, t: 'Abdest', ic: 'su', dead: () => abdestli(), do: A => abdestAl(A.F, A) },
    ];
  }
}
// ---------- cemaat ----------
const SAF1 = [-0.5, 1.5, -1.5, 2.5, -2.5, 3.5, -3.5],
  BEK = [2.5, -1.5, 3.5, -2.5, 4.5, -3.5, 5.4],
  KADIN1 = [-0.5, 1.5, -1.5, 2.5],
  ERK = ['cemaat1', 'cemaat2', 'cemaat3', 'cemaat4', 'koylu2'],
  KDN = ['hanim1', 'hanim2'];
export const Cami = {
  cemSil() {
    for (const c of this.cem || []) {
      if (c.col) this.W.uncollide(c.col);
      this.W?.scene.remove(c.a);
      c.a.dispose();
    }
    this.cem = [];
  },
  /** vakitte saf dolar, vakit dışında bir iki kişi oturur */
  cemKur() {
    const W = this.W;
    if (!W?.Z.indoor || !W.Z.cami) return;
    this.cemSil();
    const v = simdiki(),
      dolu = v && !kildi(v),
      kd = kadin(),
      az = Q.shadow ? 0 : 3,
      s = this.zone.length * 3 + (S.gun || 1),
      koy = (m, x, z, kad, k, ry = PI, p = 'otur') => {
        const a = new Actor(m, { lo: true });
        a.position.set(x, 0, z);
        a.rotation.y = ry;
        a.anim.pose = p;
        a.anim.bekle = false;
        a.anim.t = r() * 20;
        W.scene.add(a);
        this.cem.push({ a, m, kad, k, x, z, ry, p, col: W.collide(x, z, 0.26) });
      };
    if (dolu) {
      for (let i = 0; i < 7 - az; i++) koy(ERK[(s + i) % 5], BEK[i], SAF0 + 0.05, 0, (i * 0.37) % 1);
      for (let i = 0; i < (kd ? 4 : 2) - (az ? 1 : 0); i++)
        koy(KDN[(s + i) % 2], kd ? KADIN1[i] * 1.0 + (KADIN1[i] > 0 ? 1 : -1) : 1.5 + i, SAF0 + (kd ? 4 : 5) * SAFA, 1, (i * 0.43 + 0.2) % 1);
    } else {
      koy(ERK[s % 4], 3.5, SAF0 + SAFA, 0, 0.2, PI, s % 2 ? 'dua' : 'otur');
      if (s % 3) koy(KDN[s % 2], -3.4, SAF0 + 4 * SAFA, 1, 0.6);
    }
  },
  /** namaz başlarken saflar sıklaşır, bitince yerlerine otururlar */
  cemaatDiz(on) {
    if (on && !(simdiki() && (this.cem || []).length > 2)) {
      if ((this.cem || []).length < 3) {
        /* kaza ya da boş cami: oturanlar yerinde kalır */ return;
      }
    }
    let e = 0,
      k = 0;
    for (const c of this.cem || []) {
      const x = on ? (c.kad ? KADIN1[k++] : SAF1[e++]) : c.x,
        z = on ? SAF0 + (c.kad ? (kadin() ? 4 : 5) * SAFA : 0) : c.z;
      c.a.position.set(x, 0, z);
      c.a.rotation.y = on ? PI : c.ry;
      c.a.anim.pose = on ? 'dik' : 'otur';
      c.a.anim.selam = 0;
    }
  },
  camiCanli(dt) {
    const av = this.W.avize;
    if (av) av.position.y = damp(av.position.y, this.camFix ? 4.35 : 4.35 + Math.max(0, Math.min(1, (2.4 - this.p.z) / 3.4)) * 2.6, 4, dt);
    for (const c of this.cem || []) c.a.update(dt);
    this.kuslar(dt);
  },
  // ---------- avlu güvercinleri ----------
  kusKur() {
    const c = this.W.Z.cami,
      K = (this.kusY =
        this.W.Z.kusYer ||
        (c?.Y && {
          x: c.x,
          z: c.z,
          h: c.h,
          yer: () => c.Y.p(-2.5 + r() * 7, 12.4 + r() * 5.6),
          dam: () => {
            const [x, z] = c.Y.p(-6.5 + r() * 13, r() < 0.5 ? 7.2 : 5);
            return [x, c.h + 5.7 + r() * 0.3, z];
          },
          ic: (x, z) => {
            const [u, v] = c.Y.t(x, z);
            return Math.abs(u) < 5.6 && v > 11.9 && v < 18.8 && u > -3.4;
          },
        }));
    this.kus = null;
    if (this.W.Z.indoor || !K) return;
    const mat = this.W.static.children[0]?.material;
    if (!mat) return;
    const L = [];
    for (let i = 0; i < (K.n || 7) * (Q.shadow ? 1 : 0.6); i++) {
      const cc = [
          ['#f4f1ee', '#d8d4d8'],
          ['#aab2c4', '#7f8aa4'],
          ['#ffffff', '#e8e4e8'],
          ['#c9b8a8', '#a08c7c'],
        ][i % 4],
        g = new THREE.Group(),
        gv = new THREE.Mesh(kusGov(cc), mat),
        kn = [1, -1].map(s => {
          const m = new THREE.Mesh(kusKan(cc, s), mat);
          m.position.set(s * 0.05, 0.15, -0.01);
          g.add(m);
          return m;
        });
      gv.castShadow = true;
      g.add(gv);
      const [x, z] = K.yer();
      g.position.set(x, K.h + 0.06, z);
      g.rotation.y = r() * 6;
      this.W.scene.add(g);
      L.push({ g, gv, kn, hal: 'yer', t: r() * 3, x, z, y0: K.h + 0.06, f: r() * 6 });
    }
    this.kus = L;
  },
  kuslar(dt) {
    const L = this.kus;
    if (!L) return;
    const p = this.p,
      c = this.kusY;
    if (hyp(c.x - p.x, c.z - p.z) > 52) {
      if (!L.gizli) {
        L.gizli = 1;
        L.forEach(b => (b.g.visible = false));
      }
      return;
    }
    if (L.gizli) {
      L.gizli = 0;
      L.forEach(b => (b.g.visible = true));
    }
    for (const b of L) {
      b.t -= dt;
      const P0 = b.g.position,
        d = hyp(P0.x - p.x, P0.z - p.z);
      if (b.hal === 'yer') {
        if (d < 2.1 && this.spd > 0.8) {
          const [x, y, z] = c.dam();
          b.hal = 'uc';
          b.k = 0;
          b.a = P0.clone();
          b.b = V(x, y, z);
          b.sr = 1.5 + r() * 0.7;
          if (!this.kusS || G.t - this.kusS > 1.2) {
            this.kusS = G.t;
            sfx('kumas', { r: 1.7 });
          }
        } else if (b.t < 0) {
          b.t = 0.4 + r() * 2.6;
          b.is = r();
          if (b.is < 0.45) {
            b.ry = b.g.rotation.y + (r() - 0.5) * 2.4;
            b.yur = 0.3 + r() * 0.5;
          }
        }
        if (b.yur > 0) {
          b.yur -= dt;
          b.g.rotation.y += (b.ry - b.g.rotation.y) * Math.min(1, dt * 6);
          const nx = P0.x + Math.sin(b.g.rotation.y) * dt * 0.55,
            nz = P0.z + Math.cos(b.g.rotation.y) * dt * 0.55;
          if (c.ic(nx, nz)) {
            P0.x = nx;
            P0.z = nz;
          }
          b.gv.rotation.x = Math.sin(G.t * 22 + b.f) * 0.1;
        } else b.gv.rotation.x = b.is > 0.55 ? Math.max(0, Math.sin(G.t * 9 + b.f)) * 0.75 : 0;
        for (const [i, k] of b.kn.entries()) k.rotation.z = (i ? 1 : -1) * 1.35;
      } else if (b.hal === 'uc' || b.hal === 'in') {
        b.k += dt / b.sr;
        const q = Math.min(1, b.k),
          e = q * q * (3 - 2 * q);
        P0.lerpVectors(b.a, b.b, e);
        P0.y += Math.sin(q * PI) * (b.hal === 'uc' ? 1.3 : 0.6);
        b.g.rotation.y = Math.atan2(b.b.x - b.a.x, b.b.z - b.a.z);
        b.gv.rotation.x = b.hal === 'uc' ? -0.35 * (1 - q) : -0.3 * q;
        const w = Math.sin(G.t * (b.hal === 'uc' ? 34 : 22) + b.f) * 0.95 + 0.1;
        b.kn[0].rotation.z = w;
        b.kn[1].rotation.z = -w;
        if (q >= 1) {
          b.hal = b.hal === 'uc' ? 'dam' : 'yer';
          b.t = b.hal === 'dam' ? 6 + r() * 7 : 1;
          b.gv.rotation.x = 0;
          b.kn[0].rotation.z = -1.35;
          b.kn[1].rotation.z = 1.35;
        }
      } else if (b.t < 0 && d > 6) {
        const [x, z] = c.yer();
        b.hal = 'in';
        b.k = 0;
        b.a = P0.clone();
        b.b = V(x, b.y0, z);
        b.sr = 1.7 + r() * 0.6;
      }
    }
  },
  kusSil() {
    for (const b of this.kus || []) this.W?.scene.remove(b.g);
    this.kus = null;
  },
};
const KG = {};
const kusGov = ([a, b]) =>
  (KG['g' + a] =
    KG['g' + a] ||
    (() => {
      const g = new Geo();
      g.blob(0, 0.15, 0, [0.075, 0.08, 0.14], a, { c2: b, seg: 9, rows: 6 });
      g.blob(0, 0.27, 0.09, [0.05, 0.055, 0.055], a, { seg: 8, rows: 6, am: 0 });
      g.blob(0, 0.2, 0.07, [0.048, 0.07, 0.05], b, { seg: 7, rows: 5, am: 0 });
      g.rod([0, 0.265, 0.13], [0, 0.255, 0.18], 0.016, 0.004, 5, '#e8a05a');
      g.box(0, 0.13, -0.2, 0.09, 0.02, 0.16, b, { rx: 0.15 });
      for (const s of [-1, 1]) {
        g.rod([s * 0.03, 0.08, 0.01], [s * 0.03, 0.0, 0.03], 0.008, 0.008, 4, '#e2705a');
        g.blob(s * 0.045, 0.285, 0.115, 0.011, '#2b2142', { seg: 5, rows: 4, am: 0 });
      }
      return g.build();
    })());
const kusKan = ([a, b], s) =>
  (KG['k' + a + s] =
    KG['k' + a + s] ||
    (() => {
      const g = new Geo();
      g.face(
        [
          [0, 0, 0.08],
          [s * 0.16, 0, 0.05],
          [s * 0.3, 0, -0.05],
          [s * 0.16, 0, -0.1],
          [0, 0, -0.1],
        ]
          .slice()
          [s > 0 ? 'slice' : 'reverse'](),
        a,
      );
      g.face(
        [
          [0, -0.004, 0.08],
          [s * 0.16, -0.004, 0.05],
          [s * 0.3, -0.004, -0.05],
          [s * 0.16, -0.004, -0.1],
          [0, -0.004, -0.1],
        ][s > 0 ? 'reverse' : 'slice'](),
        b,
      );
      return g.build();
    })());
