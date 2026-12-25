// Şehirlerin insanları: ekip başları, zanaat ustaları, ikram edenler ve yöresini anlatan hemşeriler (1.3)
import { fl, set, S, give, inv, kadinMi, beadN, gotN } from '../game/state.js';
import { STORY, P, SIDE, chat } from './story.js';
import { KYER } from '../world/kultur.js';
import { YORE, ZANAAT, SEHIR, OYUNAD, Kl, kulN, oyna, izle, zanaat, golgeOyunu, semaIzle } from '../game/kultur.js';
import { ITEMS } from './items.js';
import './story2.js';
const PI = Math.PI,
  H = PI / 2,
  S1 = Math.sin,
  C1 = Math.cos,
  r = Math.random,
  sec = L => L[(r() * L.length) | 0];
/** [ekip başı, usta, ikramcı, hemşeri 1, hemşeri 2]: [ad, model, ses] */
const K = {
  koy: [
    ['Halaybaşı Durmuş', 'yr_koy_e', 0.8],
    ['Dokumacı Fadime', 'yr_koy_k', 1.1],
    ['Gözlemeci Satı', 'yr_koy_k', 1.02],
    ['Komşu Elif', 'yr_koy_k', 1.25],
    ['Dülger Kâzım', 'yr_koy_e', 0.75],
  ],
  ova: [
    ['Ekipbaşı Şaban', 'yr_ova_e', 0.9],
    ['Süpürgeci Raşit', 'yr_ova_e', 0.78],
    ['Ezmeci Nazlı', 'yr_ova_k', 1.15],
    ['Ayçiçekçi Remzi', 'yr_ova_e', 0.85],
    ['Gelin Şengül', 'yr_ova_k', 1.2],
  ],
  teras: [
    ['Efe Halil', 'yr_teras_e', 0.72],
    ['Zeytinci Nermin', 'yr_teras_k', 1.08],
    ['Fırıncı Melek', 'yr_teras_k', 1.16],
    ['Balıkçı Tuncay', 'yr_teras_e', 0.85],
    ['Bahçıvan Sevgi', 'yr_teras_k', 1.12],
  ],
  vadi: [
    ['Kaşıkçı Döne', 'yr_vadi_k', 1.12],
    ['Çömlekçi Mestan', 'yr_vadi_u', 0.78],
    ['Aşçı Hamza', 'yr_vadi_e', 0.84],
    ['Bağcı Emine', 'yr_vadi_k', 1.05],
    ['Güvercinci Yaşar', 'yr_vadi_e', 0.82],
  ],
  magara: [
    ['Berfin Abla', 'yr_magara_k', 1.14],
    ['Telkârici İshak', 'yr_magara_e', 0.8],
    ['Zinnet Hanım', 'yr_magara_k', 1.02],
    ['Bakırcı Veysi', 'yr_magara_e', 0.74],
    ['Taşçı Cemil', 'yr_magara_e', 0.86],
  ],
  doruk: [
    ['Barbaşı Dursun', 'yr_doruk_e', 0.7],
    ['Taş Ustası Nurettin', 'yr_doruk_e', 0.82],
    ['Cağcı Muammer', 'yr_doruk_e', 0.76],
    ['Semaverci Hanife', 'yr_doruk_k', 1.0],
    ['Kızakçı Yusuf', 'yr_doruk_e', 0.9],
  ],
  kale: [
    ['Mehterbaşı İlyas', 'yr_kale_m', 0.7],
    ['Ebrucu Safiye', 'hanim2', 1.12],
    ['Şerbetçi Yakup', 'yr_kale_h', 0.84],
    ['Hattat Rıfat', 'yr_kale_h', 0.8],
    ['Bahçıvanbaşı Tahsin', 'yr_kale_m2', 0.78],
  ],
  liman: [
    ['Horonbaşı İdris', 'yr_liman_e', 0.92],
    ['Taka Ustası Cemal', 'yr_liman_e', 0.74],
    ['Havva Teyze', 'yr_liman_k', 1.04],
    ['Çaycı Gülizar', 'yr_liman_k', 1.15],
    ['Fındıkçı Hızır', 'yr_liman_e', 0.86],
  ],
  orman: [
    ['Hayalî Sadık', 'yr_orman_e', 0.84],
    ['Oymacı Ahmet Usta', 'yr_orman_e', 0.72],
    ['Arıcı Zeliha', 'yr_orman_k', 1.1],
    ['Kunduracı Şükrü', 'yr_orman_e', 0.82],
    ['Orman Bekçisi Nail', 'yr_orman_e', 0.78],
  ],
  bozkir: [
    ['Semazenbaşı Hüsrev', 'yr_bozkir_s', 0.74],
    ['Keçeci Süleyman', 'koylu2', 0.8],
    ['Aşçı Bahri', 'cemaat1', 0.84],
    ['Yörük Hatun', 'yr_bozkir_k', 1.08],
    ['Kerpiççi Osman', 'cemaat4', 0.76],
  ],
};
const ON = ['eb_', 'us_', 'lz_', 'k1_', 'k2_'];
for (const z in K)
  K[z].forEach(([n, m, pt], i) => {
    P[ON[i] + z] = { n, m, pt };
  });
P.asikveysel = { n: 'Âşık Sefer', m: 'asik', pt: 0.78 };
/** ekip başının anlattıkları */
const ANLAT = {
  koy: [
    'Halay, omuz omuza, el ele çekilir. Sıranın başındaki mendili sallar, davul ne derse ayaklar onu yapar.',
    'Halayda kimse öne geçmez. Biri düşecek olsa, iki yanındaki tutar.',
  ],
  ova: [
    'Bizim ezgi dokuz vuruşludur: iki, iki, iki, üç! Son üçte bir nefeslik durursun.',
    'Karşılama düğünde, bayramda oynanır. Karşı karşıya geçer, birbirimize "hoş geldin" deriz.',
  ],
  teras: ['Zeybek ağırdır evlat. Kollar kartal kanadı gibi açılır, diz toprağa değer, baş hiç eğilmez.', 'Acele eden oynayamaz. Yiğitlik hızda değil, duruştadır.'],
  vadi: ['Elimizde şimşir kaşıklar, dilimizde türkü! Kaşık sazla konuşur, ayak kaşığa cevap verir.', 'Kaşığı avucunda kuş tutar gibi tut: ne sık, ne bırak.'],
  magara: [
    'Reyhani, reyhan dalı demek. Rüzgârda nasıl salınırsa öyle: ağır, ince, kokulu.',
    'Taş evlerin damında, yıldızların altında oynanır. Burada yıldız niyetine kristaller var!',
  ],
  doruk: ['Barın ilk oyunu "başbar"dır, ağır başlar. Omuz omuza verirsin, sıra kale duvarı olur.', 'Ayağını yere sağlam basacaksın ki dadaşlar üşümesin!'],
  kale: [
    'Mehter, dünyanın en eski askerî mızıkalarındandır. Kös, davul, zurna, boru, zil... hepsi tek yürek.',
    'Yürüyüşümüz bellidir: iki adım at, dur, bir sağa bir sola selam ver.',
  ],
  liman: [
    'Horon, ağa takılan hamsinin çırpınışıdır! Omuzlar titrer, ayaklar yerinde duramaz.',
    'Ben "alaşağı" deyince eğileceksun, sonra bir zıplayacaksun ki dağlar duysun!',
  ],
  orman: [
    'Gölge oyununda tasvirler deve derisinden kesilir, boyanır, arkasına ışık konur. Bir tek hayalî, bütün sesleri çıkarır.',
    'Karagöz sözü ters anlar, Hacivat düzeltir. Biz güleriz ama düşünmeden de duramayız.',
  ],
  bozkir: [
    'Semâ bir oyun değil, dönerek yapılan bir zikirdir. O yüzden alkışlamayız, edeple seyrederiz.',
    'Sağ avuç göğe bakar, sol avuç yere. "Hak\'tan alır, halka dağıtırız" deriz.',
  ],
};
const ekip = z => async A => {
  const F = A.F,
    k = F.kul,
    I = P['eb_' + z],
    ad = OYUNAD[z];
  if (k?.sus > 0) {
    await A.say(I, 'Vakit girdi, çalgı sustu. Namazdan sonra kaldığımız yerden devam ederiz.');
    return;
  }
  if (!fl('eb_' + z)) {
    set('eb_' + z);
    await A.say(I, sec(['Hoş geldin {ad}!', 'Vay, buyur {ad}!', 'Tam zamanında geldin {ad}!']));
    for (const l of ANLAT[z]) await A.say(I, l);
  } else
    await A.say(
      I,
      Kl().o[z]
        ? sec([`Seni gören ${ad} özlüyor. Yine geldin ha?`, 'Ayakların bu yörenin yolunu öğrenmiş!', 'Buyur, yerin hazır.'])
        : 'Düşündün mü? Yerin hazır, bekliyoruz.',
    );
  const L =
    z === 'orman'
      ? [
          ['Oyunu izle', 1],
          ['Bana anlat', 2],
          ['Hoşça kal', 0],
        ]
      : z === 'bozkir'
        ? [
            ['Semâyı izle', 1],
            ['Bana anlat', 2],
            ['Hoşça kal', 0],
          ]
        : [
            [z === 'kale' && kadinMi() ? 'Nevbete katıl' : 'Oyuna katıl', 1],
            ['Yalnız izleyeyim', 3],
            ['Bana anlat', 2],
            ['Hoşça kal', 0],
          ];
  for (;;) {
    const q = L[await A.ask(L.map(x => x[0]))][1];
    if (!q) {
      await A.say(I, 'Yolun açık olsun!');
      return;
    }
    if (q === 2) {
      for (const l of ANLAT[z]) await A.say(I, l);
      continue;
    }
    if (q === 3) {
      await izle(F);
      return;
    }
    if (z === 'orman') await golgeOyunu(F, A);
    else if (z === 'bozkir') {
      await semaIzle(F, A);
      await A.say(I, 'Sükûtun da bir semâ idi. Gönlün hep açık olsun.');
    } else {
      const o = await oyna(F, A);
      if (o.vaz) await A.say(I, 'Yoruldun mu? Olur. Ayaklar dinlensin, yine bekleriz.');
      else
        await A.say(
          I,
          [
            '',
            'Başlangıç için güzel! Bir daha gelişinde davulu daha iyi dinle.',
            'Maşallah, kulağın var senin! Az kaldı, tam bizden oldun.',
            'Sen bu yörede doğmuşsun da haberin yok!',
          ][o.yildiz],
        );
    }
    return;
  }
};
const USTA = {
  koy: [
    'Bu tezgâhta anamın anası da dokudu. Her motifin bir sözü var: elibelinde bereketi, koçboynuzu yiğitliği anlatır.',
    'Gel otur, bir sıra da sen at. Kilim dediğin, çok elin izini taşır.',
  ],
  ova: [
    'Süpürge otu ovada biter, ben de onu gelin gibi süslerim. Aynalısı çeyize konur, eve bereket süpürür.',
    'İnce iştir ama öğrenilir. Bir demet de sen bağla bakalım.',
  ],
  teras: [
    'Zeytin ağacı yüzlerce yıl yaşar. Dedemin diktiğini ben toplarım, benim diktiğimi torunum toplayacak.',
    'Taş ağırdır ama iki kişi çevirince hafifler. Tutar mısın ucundan?',
  ],
  vadi: [
    'Kızılırmak bize kırmızı kili verir, biz ona testiyi, çömleği. Bu vadide çark hiç durmaz.',
    'Çamur aceleyi sevmez. Otur, ellerini ıslat, birlikte bir çömlek çekelim.',
  ],
  magara: [
    'Telkâri, gümüşü saç teli gibi inceltip dantel gibi örmektir. Gözün yorulur, gönlün dinlenir.',
    'Bir lale yapalım. Teli kır da canını sıkma, kırılan da erir, yeniden tel olur.',
  ],
  doruk: [
    'Oltu taşı topraktan yumuşak çıkar, hava aldıkça sertleşir. Ovarsan ısınır, saman çöpünü bile çeker.',
    'Tespih yapacağız. Doksan dokuz tane, hepsi birbirinin aynı. Var mısın?',
  ],
  kale: ['Ebru, suyun üstüne resim yapmaktır. Fırçam gül dalından, kılı at kuyruğundan.', 'Suya söz geçmez, onunla anlaşılır. Gel, bir lale açtıralım.'],
  liman: ['Taka, kestane ağacından yapılır. Kestane suyu sever, su da onu.', 'Bir çivi eğri giderse deniz hemen bilir. Al şu çekici, kaburgayı birlikte çakalım.'],
  orman: [
    'Ağaç kesilmeden önce ona teşekkür ederim. Sonra kaşık olur, sofrada yaşamaya devam eder.',
    'Kütüğün içinde kaşık zaten var, biz yalnız fazlasını alıyoruz. Denemek ister misin?',
  ],
  bozkir: ['Keçe ne dokunur ne örülür. Yünü ıslatır, tepersin; her tel ötekine sarılır, bir olur.', 'Ayağına kuvvet lazım bana. Bir güneş serelim, birlikte tepelim.'],
};
const ustaIle = z => async A => {
  const F = A.F,
    I = P['us_' + z],
    Z = ZANAAT[z],
    ilk = !fl('us_' + z);
  if (ilk) {
    set('us_' + z);
    for (const l of USTA[z]) await A.say(I, l);
  } else await A.say(I, Kl().z[z] ? sec(['Ellerin işi unutmamıştır. Bir daha deneyelim mi?', 'Geçen seferki çok beğenildi, müşteri seni soruyor!']) : USTA[z][1]);
  if ((await A.ask([Z.ad + ' öğren', 'Şimdi değil'])) !== 0) {
    await A.say(I, 'Tezgâh burada, ben buradayım. Ne zaman istersen.');
    return;
  }
  const o = await zanaat(F, A);
  await A.say(
    I,
    o.vaz
      ? 'Yarım kalan iş yarına bereket olur. Yine gel.'
      : ['', 'İlk seferde benimki daha kötüydü, inan!', 'Elin yatkın. Bir iki daha yapsan çırağım olursun.', 'Ustasını geçen çırağa helal olsun!'][o.yildiz],
  );
};
/** yöre yemeği: günde bir ikram */
const LZ = {
  koy: ['gozleme', 'Sacım kızgın, hamurum ince! Bu otlar sabah yamaçtan toplandı.'],
  ova: ['ezme', 'Badem ezmesiz düğün olmaz bizde. Ağzın tatlansın!'],
  teras: ['boyoz', 'Boyozu fırından yeni çıkardım, yanında haşlanmış yumurtayla yenir.'],
  vadi: ['testik', 'Testi kebabı ateşte üç saat bekler, sonra ağzını kırarız: tak!'],
  magara: ['icli', 'İçli köftenin kabuğu incecik olacak ki ustalığın belli olsun.'],
  doruk: ['cag', 'Cağ kebabı yatık döner, odunla pişer. Şişten yenir, soğutma!'],
  kale: ['serbet', 'Demirhindi şerbeti! Saray usulü, kırk yıllık tarif.'],
  liman: ['kuymak', 'Kuymağı kaldır bakayım, uzuyor mu peyniri? Uzuyorsa olmuştur!'],
  orman: ['helva', 'Çekme helva kırk kişi kırk kat çekilir. Bal benden, ormanın kestane balı.'],
  bozkir: ['etliekmek', 'Etli ekmek dediğin bir kulaç olur. Kopar kopar ye!'],
};
const ikram = z => async A => {
  const I = P['lz_' + z],
    [it, s] = LZ[z],
    g = Kl().l;
  await A.say(I, s);
  if (g[z] === S.gun) {
    await A.say(I, 'Bugünkü ikramını aldın, yarın yine beklerim. Afiyet olsun!');
    return;
  }
  g[z] = S.gun;
  const n = Kl().o[z] && Kl().z[z] ? 2 : 1;
  A.give(it, n);
  await A.say(I, n > 1 ? 'Artık sen de bizdensin, sana iki tane. Ottomonuna da ver!' : 'Buyur, ikramımızdır. Para mara istemem!');
  A.save();
};
/** hemşeriler: [x, z, yön, sözler…] */
const HM = {
  koy: [
    [27, -3, 0.2, ['Kapının önüne sardunya dikmeyen, komşudan sayılmaz bizim köyde!', 'Akşam olunca sedire oturur, gelen geçene çay veririz. Sen de otur.']],
    [
      34.3,
      -3.2,
      -0.5,
      [
        'Bu evlerin üst katı sokağa taşar, cumba deriz. Hem gölge olur hem komşuyu görürsün.',
        'Ahşabı ben çaktım, kerpici babam kardı. Ev dediğin iki kuşakta tamam olur.',
      ],
    ],
  ],
  ova: [
    [-23.2, 0.6, 0.3, ["Ayçiçeği güneşe bakar, biz ona bakarız. Trakya'da yaz sapsarı geçer.", 'Tarlanın içinden geç ama başlarına dokunma, kuşlar da payını bekler.']],
    [-8.3, 10.4, 2.8, ["Hıdırellez'de ateşin üstünden atlar, dileklerimizi gül dalına asarız.", 'Verandadaki biberler benim. Kurudu mu, kış boyu sofrada güneş olur.']],
  ],
  teras: [
    [6.4, 0.8, -1.2, ['Evler bembeyaz ki güneş girmesin, kapılar masmavi ki deniz girsin!', 'Balıktan dönünce zeybek dinlerim. Deniz bile ağırlaşır o vakit.']],
    [
      -3.7,
      32.7,
      1.5,
      ['Begonvil duvara tutunur, biz de birbirimize. Susuz kalır ama çiçeğini esirgemez.', 'Şu tepedeki taş basamaklar eski bir tiyatro. Fısıldasan en üstten duyulur.'],
    ],
  ],
  vadi: [
    [5.6, 40, -1.4, ['Bağımız taşın üstünde biter, üzümü ondan tatlıdır. Sabrı taştan öğrenmiş.']],
    [
      -14.3,
      -3.4,
      0.8,
      ['Şu oyuklar güvercinlik. Dedelerimiz kuşlara ev yapmış, kuşlar da bağlara gübre vermiş.', 'Testi ağacına bir dilek testisi de sen as. Ağaç sır tutar.'],
    ],
  ],
  magara: [
    [
      -15.9,
      0.1,
      -1.9,
      ['Tak tak tak! Bakırı döve döve konuştururum. Her tasın sesi başkadır.', 'Çarşıda ustaların çekici birbirine karışmaz, herkes ötekinin vuruşunu bekler.'],
    ],
    [
      24.7,
      5.8,
      -1.3,
      [
        'Bu taş ocaktan çıktığında yumuşaktır, güneşi gördükçe bal rengi olur, sertleşir.',
        'Kapıların üstündeki işlemeyi elimle oydum. Taş da nakış tutar, yeter ki incitmeyesin.',
      ],
    ],
  ],
  doruk: [
    [9.1, 40.2, -2.36, ['Semaver kaynar, laf uzar! Bizde çay kıtlama içilir: şekeri dişinin arasına koyarsın.', 'Dışarısı ne kadar soğuksa, bardağın o kadar sıcaktır.']],
    [-5.4, 28.4, 1.2, ['Kızağı büyükler yapar, küçükler kayar. Yalan! Büyükler de kayar.', 'Evlerin duvarında tahta hatıllar var. Yer sallansa, taş ağaca tutunur.']],
  ],
  kale: [
    [
      5,
      20.4,
      -1.4,
      ['Harfe acele edilmez. Bir elif çekmek için nefesini tutarsın, çizgi titremesin diye.', 'Kamışı ben açarım, mürekkebi is yapar. Sabır ikisine de iyi gelir.'],
    ],
    [
      -4.8,
      7.6,
      -1.9,
      ['Lale bizim çiçeğimizdir; bahçeye de girer, çiniye de, kaftana da.', 'Fıskiyenin sesi sır saklar derler. Saraylarda konuşulan duyulmasın diye açılırmış.'],
    ],
  ],
  liman: [
    [
      -14.6,
      -10.2,
      0.5,
      ['Şu direkli ambar serender. Mısırı oraya koyarız, fare o direklere tırmanamaz!', 'Çayı yağmurda toplarız. Yağmuru beklersek hiç toplayamayız ki!'],
    ],
    [
      -11.2,
      -28.2,
      0.2,
      ['Bizim burada düz yer yoktur, fındık bile yokuşa tutunur.', 'Fıkra anlatayım mı? Temel denize taş atmış... Aman, sonunu unuttum. Deniz de unuttu zaten.'],
    ],
  ],
  orman: [
    [-9.2, -11.8, 1.3, ['Bu ev çantı usulü. Kütükler birbirine geçmeli; tek çivi yok, ama fırtınayı bilir.', 'Ormanın içinde yaşayanın kapısı kilitlenmez.']],
    [-8.4, -33.3, 1.4, ['Arı kovanlarına renk renk boya sürdük. Arı renkten evini tanır.', 'Yaşlı ağaçları kesmeyiz, onlara dede deriz. Bir de selam veririz.']],
  ],
  bozkir: [
    [
      4.7,
      -13.6,
      -1.5,
      ['Yazın yayla, kışın ova. Göç yolunda çadır evimiz, deve komşumuz.', 'Kıl çadır yağmurda şişer, su geçirmez. Güneşte gözenekleri açılır, serin tutar.'],
    ],
    [
      5.5,
      17.9,
      -1.4,
      [
        'Kerpiç toprak, saman ve sudur. Yazın serin, kışın sıcak tutar. Bozkırın en akıllı taşıdır.',
        'Damda kuruyan kayısıyla biberi görüyor musun? Bizim kiler oradadır.',
      ],
    ],
  ],
};
/** Âşık Sefer: yolculuğa göre dörtlük söyler */
const KOSMA = [
  () => `Bir yolcu gördüm ki adı ${S.name},\nFeneri elinde, ottomonu yanı.\nBozkırın tuzunda ayak izi var,\nIsıtır gittiği her handa canı.`,
  () => `Boncuk toplamışsın, ${beadN()} tane,\nHer biri nazara bir küçük hane.\nKörü körüne de yürüyen varmış,\nSen baktın yıldıza, yol oldu bahane.`,
  () => `Defterinde ${gotN()} ottomon yazılı,\nKimi tüylü olur, kimi kanatlı.\nDost sayısı ile ölçülür insan,\nMalı mülkü sayma, onlar kaç adlı?`,
  () => 'Bağlamamın teli üçtür, sözü bin,\nKırılırsa bağla, küsme, dönme kin.\nBir gönül yaptıysan bayram et, sevin,\nBir gönül yıktıysan ağlasın için.',
];
async function asikla(A) {
  const I = P.asikveysel;
  if (!fl('asik_sefer')) {
    set('asik_sefer');
    await A.say(I, 'Saz benim, söz yolcunun. Otur hele {ad}, sana bir dörtlük düşüreyim.');
  }
  const n = (S.asikN = (S.asikN || 0) + 1) - 1,
    L = KOSMA[n % KOSMA.length]().split('\n');
  await A.say(I, `"${L[0]} ${L[1]}"`);
  await A.say(I, `"${L[2]} ${L[3]}"`);
  if (S.kul?.l?.asik !== S.gun) {
    Kl().l.asik = S.gun;
    S.nam.huz = Math.min(9, (S.nam.huz || 0) + 1);
    await A.say(null, 'Sazın sesi içini hafifletti.');
  }
}
for (const z of SEHIR) {
  const y = KYER[z],
    [ox, oz, a] = y.oyun,
    Y = YORE[z],
    ok = z === 'kale' ? () => fl('f_kale') : z === 'koy' ? () => fl('starter') : null,
    o = ok ? { if: ok } : {},
    u = Y ? -0.62 - Y.e.length * Y.ara - 1.35 : z === 'orman' ? 2.9 : 0,
    v = Y ? 0.7 : z === 'orman' ? 1.7 : 5.1,
    us = y.usta,
    Z = ZANAAT[z],
    p = Z.poz;
  STORY[z].npc.push(
    {
      who: 'eb_' + z,
      x: +(ox + C1(a) * u + S1(a) * v).toFixed(2),
      z: +(oz - S1(a) * u + C1(a) * v).toFixed(2),
      ry: a,
      mark: () => (Kl().o[z] ? null : 'nota'),
      talk: ekip(z),
      ...o,
    },
    { who: 'us_' + z, x: us[0], z: us[1], ry: us[2], poz: p, sabit: 1, mark: () => (Kl().z[z] ? null : 'zanaat'), talk: ustaIle(z), ...o },
    { who: 'lz_' + z, x: y.lezzet[0], z: y.lezzet[1], ry: y.lezzet[2], mark: () => (Kl().l[z] === S.gun ? null : ITEMS[LZ[z][0]].ic), talk: ikram(z), ...o },
    ...HM[z].map(([x, q, ry, L], i) => chat(`k${i + 1}_${z}`, x, q, ry, L, o)),
  );
}
STORY.bozkir.npc.push({
  who: 'asikveysel',
  x: KYER.bozkir.asik[0],
  z: KYER.bozkir.asik[1],
  ry: KYER.bozkir.asik[2],
  poz: 't_saz',
  cal: 'saz',
  sabit: 1,
  dy: -0.17,
  talk: asikla,
});
SIDE.push({
  f: 'kul_tam',
  n: "Anadolu'nun renkleri",
  get t() {
    return `On şehirde oyuna katıl, on ustadan zanaat öğren. (${kulN()}/20)`;
  },
  open: () => kulN() > 0,
});
