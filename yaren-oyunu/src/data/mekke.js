// Mekke ve Hicaz Yolu: insanlar, çarşı, umre noktaları ve kervan (1.3)
import { fl, set, S, ihramda, kadinMi } from '../game/state.js';
import { ZONES } from '../world/zones.js';
import { STORY, P, SIDE, chat, shop } from './story.js';
import { PLACES } from './places.js';
import { ihram, ihramSor, tavaf, tavafNamazi, zemzem, say7, sac, BERBER, SAFA, hacer, NAMAZYER } from '../game/umre.js';
import { haremNamaz } from '../game/camihayat.js';
import { simdiki, kildi, abdestli, kazalar, sonraki, saatYaz } from '../game/vakit.js';
import { kp, MAKAM, KB, ZEMZEM, SAY } from '../world/mekke.js';
import { abdestAl } from '../game/camihayat.js';
import { A0 } from '../game/hac.js';
const IMY = kp(A0 - 0.44, 17.6),
  PI = Math.PI,
  r = Math.random,
  kb = (x, z) => Math.atan2(KB.x - x, KB.z - z),
  a = () => S.umre?.a || 0,
  sec =
    (...L) =>
    () =>
      L[(r() * L.length) | 0];
Object.assign(P, {
  selman: { n: 'Rehber Selman', m: 'mkselman', pt: 0.85 },
  zehra: { n: 'Zehra Abla', m: 'mkzehra', pt: 1.15 },
  mikatci: { n: 'Mîkat Görevlisi Yusuf', m: 'mkgorevli', pt: 0.95 },
  zemzemci: { n: 'Zemzem Görevlisi Salih', m: 'mkgorevli', pt: 1 },
  mkimam: { n: 'Harem İmamı', m: 'mkhoca', pt: 0.78 },
  emin: { n: 'Küçük Emin', m: 'mkcocuk', pt: 1.45 },
  berber: { n: 'Berber Hayri', m: 'yr_magara_e', pt: 0.9 },
  hurmaci: { n: 'Hurmacı Mansur', m: 'mkhurmaci', pt: 0.8 },
  attar: { n: 'Attar Nefise', m: 'sifaci', pt: 1.1 },
  tespihci: { n: 'Tespihçi Kemal Dede', m: 'dede', pt: 0.8 },
  kumasci: { n: 'Kumaşçı Hamdi', m: 'tuccar', pt: 0.85 },
  kervan2: { n: 'Kervancı Bekir', m: 'mkkervan', pt: 0.85 },
  h_sene: { n: 'Senegalli Musa', m: 'hac1i', pt: 0.8 },
  h_endo: { n: 'Endonezyalı Siti', m: 'hacK2', pt: 1.2 },
  h_bos: { n: 'Bosnalı Emina', m: 'hacK1', pt: 1.15 },
  h_ozb: { n: 'Özbek Rüstem', m: 'hac3i', pt: 0.85 },
  h_pak: { n: 'Pakistanlı İkbal', m: 'hac2i', pt: 0.82 },
  h_mor: { n: 'Faslı Leyla', m: 'hacK3', pt: 1.12 },
  h_tur: { n: 'Konyalı Hacı Dede', m: 'hac4i', pt: 0.75 },
  h_nij: { n: 'Nijeryalı Amina', m: 'hacK4', pt: 1.1 },
});
/** Mekke'ye ilk gelen için yol tarifi */
async function selmanla(A) {
  const I = P.selman,
    F = A.F;
  if (!fl('mk_selman')) {
    set('mk_selman');
    await A.say(I, "Hoş geldin, safalar getirdin {ad}! Ben Selman. Allah'ın misafirlerine yol gösteririm.");
    await A.say(I, 'Burası sisin hiç uğramadığı şehirdir. Gündüzü de aydınlıktır, gecesi de.');
    await A.say(I, "Şu kapıdan gir, sütunların arasından geç. Kâbe'yi görünce acele etme; ilk bakış, ömür boyu hatırlanır.");
  }
  for (;;) {
    const L = [
        ['Umreyi nasıl yaparım?', 'um'],
        ["Kâbe'yi anlat", 'kb'],
        ['Safa ile Merve nerede?', 'sm'],
        ['Hoşça kal', 0],
      ],
      q = L[await A.ask(L.map(x => x[0]))][1];
    if (!q) return;
    if (q === 'um') {
      if (ihramda())
        await A.say(
          I,
          [
            '',
            "Kâbe'nin yanındaki yeşil çizgiden başla. Yedi kez dön, Kâbe hep solunda kalsın.",
            "Tavafın tamam. Makam-ı İbrahim'in ardında iki rekât namaz kıl.",
            'Avlunun doğu köşesinde zemzem var, kana kana iç.',
            "Şimdi Safa'ya git. Avlunun doğusundaki uzun koridorun güney ucunda.",
            "Merve'de saçını kısalt, umren tamam.",
          ][a()],
        );
      else {
        await A.say(I, "Umreye ihramla gelinir. Hicaz Yolu'nun ortasındaki beyaz mescide, mîkata git; görevli Yusuf seni hazırlar.");
        await A.say(I, "İhramsız da Kâbe'yi ziyaret eder, nafile tavaf yaparsın. Kapı herkese açık.");
        if ((await A.ask(['Mîkata yol göster', 'Sonra giderim'])) === 0) {
          F.hedefKoy({ z: 'yol_mekke', x: 19.4, y: -14, t: 'Mîkat mescidinde Yusuf ile konuş.' });
          return;
        }
      }
    } else if (q === 'kb') {
      await A.say(I, "Kâbe'yi Hz. İbrahim ile oğlu Hz. İsmail yükseltti. Dünyanın neresinde olursa olsun, namaza duran yüzünü buraya döner.");
      await A.say(I, "Siyah örtüsüne kisve denir, her yıl yenilenir. Köşedeki gümüş çerçeveli taş Hacerülesved'dir; tavaf oradan başlar.");
      await A.say(I, "Kuzeyindeki yarım duvarın içine Hicr denir. Orası da Kâbe'den sayılır, o yüzden dışından dönülür.");
    } else {
      await A.say(I, "Harem'in doğu yanındaki uzun koridor. Güney ucu Safa, kuzey ucu Merve.");
      await A.say(I, "Hz. Hâcer oğluna su ararken o iki tepe arasında yedi kez gidip geldi. Sa'y onun izinden yürümektir.");
    }
  }
}
async function zehrayla(A) {
  const I = P.zehra;
  if (a() === 5 && kadinMi()) {
    await A.say(I, "Sa'yını bitirmişsin, maşallah! Merve tarafında buluşalım, saçını orada kısaltırız.");
    return;
  }
  if (!fl('mk_zehra')) {
    set('mk_zehra');
    await A.say(I, 'Hoş geldin {ad}! Ben Zehra. Hanım hacılara rehberlik ederim, ama sorusu olan herkese kapım açık.');
  }
  for (;;) {
    const q = await A.ask(['Hanımların umresi farklı mı?', "Harem'de nelere dikkat edilir?", 'Hoşça kal']);
    if (q === 2) return;
    if (q === 0) {
      await A.say(I, 'Adımlar aynıdır. Yalnız hanımlar kendi elbisesiyle ihrama girer; saçı örtülü, yüzü açık olur.');
      await A.say(I, "Tavafta koşar adım yürümez, sa'yde hervele yapmaz, telbiyeyi sessizce söyler. Sonunda da saçının ucundan azıcık keser.");
    } else {
      await A.say(I, 'Kimseyi itme, yol ver. Yerde oturan yaşlılara, çocuklara dikkat et.');
      await A.say(I, "Harem'in kuşu ürkütülmez, otu koparılmaz. Burada herkes ve her şey emniyettedir.");
    }
  }
}
async function imamla(A) {
  const I = P.mkimam,
    v = simdiki(),
    kl = v && !kildi(v);
  if (!fl('mk_imam')) {
    set('mk_imam');
    await A.say(I, 'Hoş geldin {ad}. Dünyanın bütün safları buraya bakar. Sen bugün o safların tam ortasındasın.');
  }
  await A.say(
    I,
    kl
      ? `${v.n} vakti girdi. Saflar Kâbe'nin çevresinde halka halka kuruluyor. ${abdestli() ? 'Buyur, birlikte kılalım.' : 'Abdestini al da gel.'}`
      : `Saat ${saatYaz()}. ${sonraki().n} vaktine daha var. Dilersen otur, Kâbe'ye bakarak bekle.`,
  );
  const c = await A.ask([kl || kazalar().length ? 'Namaz kılalım' : `${sonraki().n} vaktini bekle`, 'Hoşça kal']);
  if (c === 0) await haremNamaz(A.F, A);
}
/** kervanla mîkata */
async function kervanla(A, I) {
  const F = A.F;
  if (!fl('mk_kervan')) {
    set('mk_kervan');
    await A.say(I, "Selam {ad}! Bizim kervan Hicaz'a gider. Bozkırın ötesinde, sisin hiç uğramadığı bir şehre: Mekke'ye.");
    await A.say(I, 'Yol uzundur ama develerimiz sabırlıdır. İstersen seni mîkata, umre yolcularının hazırlandığı mescide bırakırım.');
  } else await A.say(I, "Kervan hazır {ad}. Hicaz'a gidelim mi?");
  if ((await A.ask(["Hicaz'a gidelim", 'Şimdi değil'])) !== 0) {
    await A.say(I, 'Acelesi yok. Çınarın altında deve yükler, seni beklerim.');
    return;
  }
  await A.say(I, 'Bismillah! Çek bakalım deveyi.');
  F.gec = { z: 'yol_mekke', at: { x: 15.5, z: -11, ry: 2.2 } };
}
const hacilar = [
  chat('h_sene', -27.5, 6.2, 2.6, ["Senegal'den geldim. Köyüm üç yıl para biriktirdi, kura bana çıktı. Hepsi için dua ediyorum."]),
  chat('h_endo', -28.9, 6.6, 2.2, [
    "Yakarta'dan on iki saat uçtum! Dilini bilmem ama selamını bilirim: selamün aleyküm!",
    'Burada kimse kimsenin dilini bilmez, herkes birbirini anlar. Ne güzel değil mi?',
  ]),
  chat('h_bos', -23.4, 11.2, -2.2, ["Saraybosna'da mahallemizin camisi savaşta yıkılmıştı. Yeniden yaptık. Oradaki herkesin selamını getirdim."]),
  chat('h_ozb', -31.2, -6.2, 1.2, ["Buhara'dan geliyorum. Dedem bu yolu deveyle altı ayda gelmiş. Ben her adımda onu düşünüyorum."]),
  chat('h_pak', -2.5, 20.2, kb(-2.5, 20.2), ["Lahor'da öğretmenim. Çocuklara haritada kıbleyi gösterirdim. Şimdi parmağımın ucunda."]),
  chat('h_mor', 30.2, -19.8, kb(30.2, -19.8), ["Fas'tan annemle geldim. Annem her şavtta başka bir komşumuza dua etti. Liste bitmedi, yarın yine döneceğiz."]),
  chat('h_tur', -9.4, -14.6, kb(-9.4, -14.6), [
    "Konya'dan yürüyerek geleceğim derdim, dizler izin vermedi. Otobüsle geldim ama niyetim yürüyerek geldi evlat!",
    'Ölmeden bir göreyim dedim. Gördüm. Şimdi doyamıyorum.',
  ]),
  chat('h_nij', 27.8, 21.4, kb(27.8, 21.4), [
    'Nijerya\'dan geldim. "Sizi milletler ve kabileler haline koyduk ki birbirinizi kolayca tanıyasınız." (Hucurât, 13)',
    'İşte burada tanışıyoruz. Sen neredensin?',
  ]),
];
const alim = f => async A => {
  await f(A.F, A);
};
STORY.mekke = {
  npc: [
    { who: 'selman', x: -22.6, z: 3.8, ry: -1.9, mark: () => (fl('mk_selman') ? null : 'yildiz'), talk: selmanla },
    { who: 'zehra', x: -22.6, z: 5.5, ry: -1.7, if: () => !(a() === 5 && kadinMi()), talk: zehrayla },
    { who: 'zehra', x: BERBER[0], z: BERBER[1], ry: 0.6, if: () => a() === 5 && kadinMi(), mark: () => 'yildiz', talk: A => sac(A.F, A) },
    { who: 'berber', x: BERBER[0], z: BERBER[1], ry: 0.6, if: () => !(a() === 5 && kadinMi()), mark: () => (a() === 5 ? 'yildiz' : null), talk: A => sac(A.F, A) },
    {
      who: 'zemzemci',
      x: ZEMZEM[0] + 1.9,
      z: ZEMZEM[1] + 1.7,
      ry: kb(...ZEMZEM),
      talk: async A => {
        await A.say(P.zemzemci, "Buyur, zemzem! Hz. Hâcer'in oğlu İsmail için aradığı su bu. O günden beri hiç kesilmedi.");
        await A.say(P.zemzemci, "Kâbe'ye dön, besmele çek, üç nefeste iç. Şişeni de getirdiysen doldur, evdekilere götür.");
      },
    },
    {
      who: 'mkimam',
      x: IMY[0],
      z: IMY[1],
      ry: kb(...IMY) + 2.2,
      imam: 1,
      mark: () => {
        const v = simdiki();
        return v && !kildi(v) ? 'cami' : null;
      },
      talk: imamla,
    },
    chat(
      'emin',
      -43.6,
      2.2,
      2.4,
      sec(
        ["Ben Mekke'de doğdum! Evimizin damından Kâbe'nin minareleri görünüyor."],
        ['Güvercinlere buğday atıyorum. Hepsinin adını koydum, ama hepsi aynı adı duyunca geliyor: Bıcı!'],
        ['Sen çok uzaktan mı geldin? Bizim sokakta her gün başka bir dil konuşuluyor. Yirmi dilde teşekkür bilirim!'],
      ),
    ),
    shop('mekke', 'hurmaci', -36.8, 6.75, PI, 'Buyur, Medine hurması! Acve, amber, sukkari... Ottomonların da bayılır.'),
    shop('mekke', 'attar', -41.4, -6.95, 0, 'Gül suyu, buhur, şifalı otlar... Kokusu bile yorgunluğu alır.'),
    chat(
      'tespihci',
      -46.2,
      6.75,
      PI,
      sec(['Bu tespih zeytin çekirdeğinden. Otuz üç tane, her biri bir şükür.'], ['Hediyeni buradan al derler. Asıl hediye, dönüşte anlatacağın güzel sözdür evlat.']),
    ),
    chat(
      'kumasci',
      -47.8,
      -6.85,
      0,
      sec(['Yemen kumaşı, Hint ipeği, Şam işi... Dünya bu tezgâhta buluşur.'], ['İhram kumaşı en sade kumaştır. Zengin de aynısını giyer, fakir de.']),
    ),
    {
      who: 'kervan2',
      x: -55,
      z: 3.6,
      ry: 2.4,
      talk: async A => {
        const I = P.kervan2,
          F = A.F;
        if (ihramda()) {
          await A.say(I, 'Umren bitmeden dönülmez {ad}. Tamamla, kervan seni bekler.');
          return;
        }
        await A.say(I, "Çınaraltı'na dönen kervan hazır. Köyüne götüreyim mi seni?");
        if ((await A.ask(['Köye dönelim', 'Biraz daha kalacağım'])) === 0) {
          await A.say(I, 'Hadi bakalım. Arkana son bir kez bak.');
          F.gec = { z: 'koy', at: KERVAN };
        }
      },
    },
    ...hacilar,
  ],
  obj: [
    {
      id: 'tavaf',
      get x() {
        return hacer(11.2)[0];
      },
      get z() {
        return hacer(11.2)[1];
      },
      r: 3,
      get t() {
        return S.umre?.n ? 'Devam Et' : 'Tavafa Başla';
      },
      ic: 'cami',
      if: () => a() < 2,
      do: alim(tavaf),
    },
    {
      id: 'tnamaz',
      get x() {
        return NAMAZYER()[0];
      },
      get z() {
        return NAMAZYER()[1];
      },
      r: 2.8,
      t: 'Tavaf Namazı',
      ic: 'seccade',
      if: () => a() === 2,
      do: alim(tavafNamazi),
    },
    {
      id: 'hnamaz',
      get x() {
        return NAMAZYER()[0];
      },
      get z() {
        return NAMAZYER()[1];
      },
      r: 2.4,
      t: 'Namaz',
      ic: 'seccade',
      if: () => a() !== 2,
      do: alim(haremNamaz),
    },
    { id: 'zemzem', x: ZEMZEM[0] - 0.9, z: ZEMZEM[1] - 0.9, r: 2.4, t: 'Zemzem İç', ic: 'su', if: () => a() !== 1 && a() !== 2, do: alim(zemzem) },
    {
      id: 'safa',
      x: SAFA[0],
      z: SAFA[1],
      r: 3.4,
      get t() {
        return a() === 4 ? (S.umre.n ? 'Devam Et' : "Sa'ye Başla") : 'Safa Tepesi';
      },
      ic: 'ileri',
      do: alim(say7),
    },
    {
      id: 'merve',
      x: SAY.x,
      z: -24.4,
      r: 3,
      t: 'Merve Tepesi',
      ic: 'goz',
      if: () => a() !== 5,
      do: async A => {
        if (a() === 4 && S.umre.n) return say7(A.F, A);
        await A.say(null, "Merve tepesi. Hz. Hâcer buradan bir kez daha ufka bakmıştı. Sa'y burada biter.");
      },
    },
    {
      id: 'msad',
      get x() {
        return ZONES.mekke.sad.x;
      },
      get z() {
        return ZONES.mekke.sad.z;
      },
      r: 4.1,
      t: 'Abdest',
      ic: 'su',
      dead: () => abdestli(),
      do: A => abdestAl(A.F, A),
    },
    {
      id: 'hira',
      x: -42.6,
      z: -46.6,
      r: 2.6,
      t: 'Hira Mağarası',
      ic: 'goz',
      do: async A => {
        await A.say(null, "Nur Dağı'nın tepesinde küçücük bir mağara: Hira. İlk vahiy burada geldi.");
        await A.say(null, '"Yaratan Rabbinin adıyla oku!" (Alak, 1)');
        await A.say(null, 'Aşağıda şehir ışıl ışıl. Burada rüzgârın sesi bile alçak.');
        set('hira');
      },
    },
    {
      id: 'makam',
      x: MAKAM[0],
      z: MAKAM[1],
      r: 1.7,
      t: 'Makam-ı İbrahim',
      ic: 'goz',
      do: async A => {
        await A.say(null, "Makam-ı İbrahim. Hz. İbrahim'in Kâbe'yi yükseltirken üstüne bastığı taş, bu altın kafesin içinde.");
      },
    },
    {
      id: 'kuyu',
      x: -37.5,
      z: 38,
      r: 2,
      t: 'Kuyu',
      ic: 'su',
      do: async A => {
        await A.say(null, 'Develer sırayla içiyor. Kervancı önce hayvanları suluyor, en son kendisi.');
      },
    },
  ],
  enter: async A => {
    const F = A.F;
    if (!fl('mk_giris')) {
      set('mk_giris');
      await A.say(null, 'Dağların arasından bir vadi açıldı. Beyaz minareler göğe doğru uzanıyor.');
      await A.say(null, 'Burada sis yok. Hiç olmamış. Elindeki fener bile kendiliğinden parladı.');
      await A.say(null, ihramda() ? 'Harem doğuda, meydanın sonunda. Tavaf seni bekliyor.' : 'Harem doğuda, meydanın sonunda. Rehber Selman kapının önünde bekliyor.');
      if (!ihramda()) A.quest('Umre yolculuğu');
      F.refresh();
    }
  },
};
const M = 'mikatci';
STORY.yol_mekke = {
  npc: [
    {
      who: M,
      x: 19.6,
      z: -14,
      ry: -PI / 2,
      mark: () => (ihramda() ? null : fl('q_umre') ? 'cami' : 'yildiz'),
      talk: async A => {
        const I = P[M],
          F = A.F;
        if (!fl('mk_mikat')) {
          set('mk_mikat');
          await A.say(I, "Hoş geldin {ad}. Burası mîkat: Mekke'ye umre niyetiyle gidenlerin ihrama girdiği yer.");
          await A.say(I, 'Buradan öteye niyetle, temiz elbiseyle ve güzel sözle gidilir.');
        }
        if (ihramda()) {
          await ihram(F, A, I);
          return;
        }
        const c = await A.ask([fl('q_umre') ? 'Yeniden umreye niyetlendim' : 'İhrama girmek istiyorum', 'Bir şey soracağım', 'Hoşça kal']);
        if (c === 0) await ihram(F, A, I);
        else if (c === 1) await ihramSor(A, I);
        else await A.say(I, 'Yolun açık olsun. Mekke doğuda, vaha batıda.');
      },
    },
    shop('yol_mekke', 'seyyar', -38.4, 41.2, 1.2, 'Kervan mola verdi, tezgâh açıldı! Hurma var, su var, gölge bedava.'),
    chat('kervan2', -43.2, 41, 1.4, ['Burada mola veririz. Deve yorulmaz sanırlar; yorulur da belli etmez. İyi yolcu bunu gözünden anlar.']),
    chat('h_endo', 17.6, -20.6, 1.7, ['Niyetimi ettim, kalbim gümbür gümbür. Sen de umreye mi?']),
    {
      ...chat(
        'h_ozb',
        -8,
        1,
        0,
        sec(['Lebbeyk Allâhümme lebbeyk... Dilim söylüyor, ayağım hafifliyor.'], ["Buhara'dan çıkarken ayakkabım yeniydi. Şimdi o da hacı oldu sayılır!"]),
      ),
      gez: [
        [-8, 1.6],
        [2, -3.2],
        [16, -4.2],
        [32, -0.4],
        [47, 6.6],
      ],
    },
  ],
  obj: [
    {
      id: 'vaha',
      x: -22,
      z: -6,
      r: 2.6,
      t: 'Vaha',
      ic: 'goz',
      do: async A => {
        await A.say(null, 'Kumun ortasında bir avuç su, suyun çevresinde bir dünya hayat. Hurmaların gölgesi serin.');
      },
    },
  ],
};
// köydeki kervan
const KERVAN = { x: 17.5, z: 27.6, ry: PI };
P.kervan3 = { ...P.kervan2 };
STORY.koy.npc.push({
  who: 'kervan3',
  x: 16,
  z: 26,
  ry: 0.4,
  if: () => fl('t_aras0'),
  mark: () => (fl('mk_kervan') ? null : 'yildiz'),
  talk: A => kervanla(A, P.kervan3),
});
SIDE.push({
  f: 'q_umre',
  n: 'Umre yolculuğu',
  get t() {
    return ihramda()
      ? "İhramdasın. Tavaf, namaz, zemzem, sa'y ve saç kısaltma adımlarını tamamla."
      : "Hicaz Yolu'ndaki mîkatta ihrama gir, Mekke'de umreni yap. Köydeki Kervancı Bekir seni götürür.";
  },
  open: () => fl('mk_kervan') || fl('mk_giris'),
});
Object.assign(PLACES, {
  mekke: {
    chest: [
      [-52.5, -31.5, 0.9],
      [-22, 38.5, 2.8],
      [-33.5, 45.2, 2.9],
      [24, -37.6, 0.1],
    ],
    bead: [],
  },
  yol_mekke: {
    chest: [
      [-33.5, 47, 2.9],
      [34.5, 44, -2.2],
      [-15.5, -20, 0.6],
    ],
    bead: [],
  },
});
