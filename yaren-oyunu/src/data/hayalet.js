// Hayalet ottomonların hikâyesi: "Sahipsizler Sofrası". Unutulmuş eşyalar gece sahibini arar; hatırlanınca gülümserler.
import { Geo } from '../world/kit.js';
import { ip } from '../world/yore.js';
import { S, addYaren, avgLv, fl } from '../game/state.js';
import { make } from '../game/rules.js';
import { geceBekle, geceMi, zincir } from '../game/adim.js';
import { esyaEkle, kisiEkle } from '../game/konuk.js';
import { toast } from '../ui/hud.js';
import { icon } from '../ui/dom.js';
import { P } from './story.js';
Object.assign(P, {
  hy_nevres: { n: 'Nevresik', m: 'nevresik', pt: 1.7 },
  hy_takunya: { n: 'Takunyacık', m: 'takunyacik', pt: 1.55 },
  hy_plak: { n: 'Taşplak', m: 'tasplak', pt: 0.9 },
  hy_kepenek: { n: 'Keçecik', m: 'kececik', pt: 0.75 },
  hy_fes: { n: 'Fesçik', m: 'fescik', pt: 1.2 },
});
const cl = (x, a, b) => Math.max(a, Math.min(b, x));
/** yere serilip saklanan çarşaf: iki düğme göz dışarıda kalmış */
let ortu_;
const ortu = () =>
  (ortu_ =
    ortu_ ||
    new Geo()
      .cyl(0, 0, 0, 0.42, 0.3, 0.16, 16, '#dfe6fb')
      .cyl(0, 0.16, 0, 0.3, 0.24, 0.22, 16, '#e9eeff')
      .cyl(0, 0.38, 0, 0.24, 0.08, 0.12, 16, '#f4f7ff')
      .box(-0.09, 0.27, 0.27, 0.05, 0.08, 0.03, '#2b2f55')
      .box(0.09, 0.27, 0.27, 0.05, 0.08, 0.03, '#2b2f55'));
const IP = [30.6, -1],
  SOFRA = [0.5, 12.5];
// Elif'in ipi hep oradadır
esyaEkle('koy', { id: 'hy_ip', x: IP[0], z: IP[1], r: 0.05, t: 'Bak', ic: 'goz', esya: () => ip(3.4, 2), ry: 1.2, do: async () => {} });
const uyandir = (A, n) => {
  A.sfx('s_hayalet');
  A.duman(n.a.position.x, n.a.position.z);
};
/** üç sahipsizin hikâyesi: [kim, x kayması, karşılama, seçenekler, yanıtlar, son] */
const SAHIPSIZ = [
  {
    who: 'hy_takunya',
    bas: [
      '* Tık tık. Tık tık tık. Islak taşın üstünde bir çift takunya, içinde kimse olmadan göbek atıyor.',
      'hy_takunya: Tık?',
      '* Durdu. Bir adım sana, bir adım yana. Sonra bekledi. Bu bir davetti.',
    ],
    sec: [
      ['Ayağını yere vur: tık tık!', 'cesaret'],
      ['Tempo tut, o oynasın.', 'sefkat'],
      ['Tabanında yazı var mı, bak.', 'akil'],
    ],
    yan: [
      '* Karşılıklı oynadınız. Sen üç kere kaydın, o hiç kaymadı. Sana çok nazik güldü.',
      '* Sen tempo tuttun, o döndü. Sular sıçradı. Yakındaki bir kurbağa da alkışladı, belki.',
      '* Ayağını kaldırıp gösterdi. Gıdıklandı ama dayandı.',
    ],
    son: [
      '* Tabanına iğneyle bir ad kazınmış: "Dilber". Bir zamanlar bu suların en güzel oynayanı oymuş.',
      '* Adı yüksek sesle söyledin. Takunya olduğu yerde kaldı. Sonra bütün gece hiç tıkırdamadığı kadar tıkırdadı.',
    ],
  },
  {
    who: 'hy_plak',
    bas: ['* Karanlıkta bir taş plak kendi kendine dönüyor. Hep aynı yerde takılıyor.', 'hy_plak: ...gelirim... gelirim... gelirim...'],
    sec: [
      ['Şarkının sonunu sen uydur.', 'cesaret'],
      ['İğneyi usulca kaldırıp koy.', 'sefkat'],
      ['Etiketini oku.', 'akil'],
    ],
    yan: [
      '* "Gelirim dedim, geldim işte, çayı koy!" diye bağırdın. Sesin çatladı. Plak bunu çok beğendi.',
      '* İğne bir çizgi ileri kondu. Bir çıtırtı. Sonra şarkı, sanki hiç durmamış gibi yürüdü.',
      '* Etikette mürekkeple bir not vardı: "Dönünce birlikte dinleriz."',
    ],
    son: ['hy_plak: ...gelirim demiştim. Geldim.', '* Şarkı yıllar sonra ilk kez bitti. Plak biraz sessiz döndü. Sonra çok memnun, baştan başladı.'],
  },
  {
    who: 'hy_kepenek',
    bas: ['* Karın üstünde bir kepenek dimdik duruyor. İçinde kimse yok. Yakasının karanlığında iki sarı ışık yandı.', 'hy_kepenek: ...Mee?'],
    sec: [
      ['Sen de mele.', 'cesaret'],
      ['Omzundaki karı silkele.', 'sefkat'],
      ['Kimi beklediğini sor.', 'akil'],
    ],
    yan: [
      '* Meledin. Kepenek heyecanla etrafına baktı, sürü sandı. Bir kuzu eksik saydı, sonra seni de saydı.',
      '* Kar yere düştü. Altından küçük bir yama çıktı: bir çocuk eli kadar, kırmızı.',
      '* Kolunu kaldırıp yamacı gösterdi. Orada artık ağıl yoktu. Ama o yine de gösterdi.',
    ],
    son: [
      '* Çobanı onu bir kış burada bırakmış, "Hemen dönerim," demiş. O da sürüyü beklemiş.',
      '* Kepenek kollarını açtı, seni içine aldı. Sıcacıktı. Sanki biri az önce çıkmış gibi.',
    ],
  },
];
const YER = [
  ['teras', -11.2, 10.8],
  ['vadi', 14.3, 29.2],
  ['doruk', 16.8, 26.9],
];
/** kişiyi sahne süresince başka yere alır → geri koyan işlev */
const tasin = (n, x, z, W) => {
  if (!n) return () => {};
  const p = n.a.position.clone();
  n.a.position.set(x, W.height(x, z), z);
  return () => n.a.position.copy(p);
};
zincir({
  id: 'hy_sofra',
  grup: 'diyar',
  n: 'Sahipsizler Sofrası',
  kim: 'Komşu Elif',
  acik: () => fl('f_ova'),
  duyum: "Çınaraltı Köyü'nde Komşu Elif'in çarşafı geceleri ipten kaçıyor.",
  odul: 'Gök Yağı, Bilge Cevizi, sahipsiz bir fes',
  ver: [
    ['gok_yag', 2],
    ['ceviz', 2],
    ['cay', 3],
  ],
  adim: [
    {
      t: 'Köyde Komşu Elif ile konuş.',
      sar: ['koy', 'k1_koy'],
      do: async A => {
        await A.konus(
          'k1_koy: Sana bir şey soracağım ama gülme.',
          'k1_koy: Çarşafım üç gecedir ipten kaçıyor. Sabah bir bakıyorum, yerinde. Hem de ütülü!',
          '* Rüzgâr çarşaf kaçırır, bu bilinir. Ama rüzgârın ütüsü yoktur.',
        );
        const i = await A.ask(['Bu gece ben beklerim.', 'Bedava ütücün var, karışma bence.']);
        await A.konus(
          i ? 'k1_koy: Onu ben de düşündüm. Ama yastık kılıfları kıskanıyor.' : 'k1_koy: Sahi mi? Ben beklerdim aslında. Ama yemek ocakta. Yani, ocağa koyacağım.',
          'k1_koy: Hava kararınca şu ipin başına gel. Ben de pencereden bakarım. Perde aralığından. Tek gözle.',
        );
      },
    },
    {
      t: "Hava kararınca Elif'in çamaşır ipine bak.",
      gece: 1,
      esya: { z: 'koy', x: IP[0] - 1.3, y: IP[1] + 0.7, r: 2.2, t: 'Çarşafa bak', ic: 'goz' },
      do: async (A, F) => {
        await A.konus('* İpte iki havlu, bir gömlek, bir de çarşaf. Çarşaf sana bakıyor.', '* Sen de ona baktın. Çarşaf bir adım yana kaydı. Çarşaflar adım atmaz.');
        const n = A.kisi('hy_nevres', IP[0] - 2.2, IP[1] + 1.6, { don: [F.p.x, F.p.z] });
        uyandir(A, n);
        A.bak('ben', n);
        A.kadraj([n, 'ben'], { d: 3.4 });
        await A.konus('hy_nevres: Böö!');
        const i = await A.ask(['Böö!', 'Merhaba.']);
        A.jest(n, i ? 'happy' : 'scared');
        await A.konus(
          i
            ? '* Çarşaf şaşırdı. Ona daha önce kimse merhaba dememişti. Utandı, bir ucunu çiğnedi.'
            : '* Çarşaf senden çok korktu. Kendi eteğine basıp düştü, sonra kalkıp hiç düşmemiş gibi yaptı.',
        );
        await A.dagil(n, ['#eef2ff', '#b9c6f4']);
        await A.konus('* Puf! Köyün içine doğru kaçtı. Kıkırtısı arkasından geldi, az daha onu da unutuyordu.');
      },
    },
    {
      t: 'Köyde saklanan çarşafı bul.',
      topla: {
        yer: [
          ['koy', 17, 9.2],
          ['koy', -20, -5],
          ['koy', 12.5, 17.9],
        ],
        t: 'Sobe!',
        ic: 'goz',
        esya: ortu,
        isik: '#a9bcff',
        onceDo: async (A, F) => {
          if (!(await geceBekle())) return false;
          A.duman(F.p.x + Math.sin(F.ry) * 1.2, F.p.z + Math.cos(F.ry) * 1.2);
          A.sfx('s_hayalet');
        },
        soz: [
          '* Yolun ortasında küçük bir kar tepesi vardı. Kar yağmamıştı. Dokununca hapşırdı ve kaçtı.',
          '* Yerde, köşeleri düzgünce katlanmış duruyordu. "Ben burada yokum," der gibi hışırdadı.',
          '* Taş taklidi yapıyordu. Çok da iyi yapıyordu. Yalnız taşlar kıkırdamaz.',
        ],
      },
      do: async A => A.konus('* Bu sefer kaçmadı. Eteğini topladı, nefes nefese ipin yolunu tuttu. Dönüp baktı: "Geliyor musun?"'),
    },
    {
      t: 'Çamaşır ipine dön.',
      gece: 1,
      esya: { z: 'koy', x: IP[0] - 1.3, y: IP[1] + 0.7, r: 2.2, t: 'Yaklaş', ic: 'duel' },
      do: async (A, F) => {
        await A.konus('* Nevresik ipin altında seni bekliyor. Kollarını sıvadı. Kolu yok ama sıvadı.', '* Saklambaçta kaybeden, düelloda şansını dener.');
        const lv = cl(Math.round(avgLv()), 6, 42);
        if (!(await A.wild('nevresik', lv, { noflee: 1, ai: 1, boss: 1.3 }))) return false;
        const n = A.kisi('hy_nevres', IP[0] - 2.2, IP[1] + 1.6, { don: [F.p.x, F.p.z] });
        A.kadraj([n, 'ben'], { d: 3.6 });
        await A.konus(
          'hy_nevres: Fışş...',
          '* Yorgun argın bir köşesini uzattı. Beyaz iplikle işlenmiş iki harf vardı: N. ve E.',
          'k1_koy: Gördüm! Perde aralığından hepsini gördüm!',
          'k1_koy: Dur. O harfler... Naciye. Anneannemin çeyizi bu. Kırk yıl sandıkta durdu, geçen hafta çıkardım.',
          '* Çarşaf kaçmıyormuş. Her gece evleri dolaşıp üstü açık uyuyanları örtüyormuş. Sabaha karşı da kırışmayayım diye kendini ütülüyormuş.',
          'k1_koy: Anneannem de öyle yapardı. Kapıyı gıcırdatmadan girerdi. Ben uyuyor taklidi yapardım.',
        );
        A.jest(n, 'happy');
        await A.konus('k1_koy: Nuri Dede anlar bu işlerden. Ona bir sor, ne olur. Ben gelemem, pencere buğulandı.');
        A.sil(n);
      },
    },
    {
      t: "Nuri Dede'ye Nevresik'i sor.",
      sar: ['koy', 'dede'],
      do: async A => {
        await A.konus(
          'dede: Çarşaf ha? Demek yine gezmeye başladılar. Hayalet ottomon derler onlara.',
          'dede: Korkma. Çok sevilen bir eşya unutulursa, gece kalkar, sahibini arar. Kötülüğünden değil, vefasından.',
          'dede: "Böö" demeleri de ondan. "Buradayım" demenin başka yolunu bilmezler.',
        );
        const i = await A.ask(['Başkaları da var mı?', 'Sahibi hatırlayınca ne olur?']);
        await A.konus(
          i
            ? 'dede: Gülümser. Bir daha da kimseyi korkutmaz. Bir iki kere belki. Alışkanlık işte.'
            : 'dede: Var ya! Benim sol çorabım da öyle gitti. Sağı hâlâ bekliyor.',
          "dede: Ak Teraslar'da biri tek başına oynarmış. Peri Vadisi'nde biri aynı şarkıyı söyler dururmuş. Ak Doruk'ta da sürüsüz bir çoban gezermiş.",
          'dede: Git, dinle onları. Çözmeye çalışma, dinle yeter. Sonra hepsini sofraya çağırırız.',
        );
      },
    },
    {
      t: 'Üç sahipsiz hayaleti geceleyin dinle.',
      topla: {
        yer: YER,
        t: 'Dinle',
        ic: 'konus',
        r: 2.4,
        esya: ['terlik', () => new Geo().cyl(0, 0.02, 0, 0.3, 0.3, 0.02, 24, '#23232e').cyl(0, 0.04, 0, 0.1, 0.1, 0.006, 16, '#c8503f'), 'atki'],
        isik: '#a9bcff',
        onceDo: async (A, F, k) => {
          if (!(await geceBekle())) return false;
          const q = SAHIPSIZ[k],
            [, x, z] = YER[k],
            n = A.kisi(q.who, x, z, { don: [F.p.x, F.p.z] });
          uyandir(A, n);
          A.bak('ben', n);
          A.kadraj([n, 'ben'], { d: 3.6 });
          await A.konus(...q.bas);
          const i = await A.sec(q.sec);
          A.jest(n, 'happy');
          await A.konus(q.yan[i], ...q.son);
          await A.dagil(n, ['#eef2ff', '#b9c6f4']);
        },
      },
      do: async A => A.konus('- Üçünü de dinledin. Üçü de köyün yolunu sordu. Nuri Dede çayı koymuştur.'),
    },
    {
      t: 'Gece olunca köydeki sofraya otur.',
      gece: 1,
      esya: { z: 'koy', x: SOFRA[0], y: SOFRA[1], r: 2.6, t: 'Sofraya otur', ic: 'cay', esya: 'cayTabure', isik: '#ffd98a' },
      do: async (A, F) => {
        await A.perde(1);
        const W = F.W,
          [x, z] = SOFRA,
          G = [tasin(A.bul('dede'), x + 1.9, z - 0.9, W), tasin(A.bul('k1_koy'), x - 1.9, z - 0.9, W)],
          d = A.bul('dede'),
          e = A.bul('k1_koy');
        for (const n of [d, e]) n && A.bak(n, [x, z]);
        const H = [
          ['hy_nevres', x - 2.3, z + 0.7],
          ['hy_takunya', x + 0.9, z - 2.1],
          ['hy_plak', x - 0.9, z - 2.1],
          ['hy_kepenek', x + 2.3, z + 0.8],
        ].map(([w, a, b]) => A.kisi(w, a, b, { don: [x, z] }));
        F.p.set(x, W.height(x, z + 1.9), z + 1.9);
        A.bak('ben', [x, z]);
        A.kam([x + 1.6, z + 6.2, 2.7], [x, z - 0.4, 0.8], 9);
        A.music('ani');
        await A.perde(0);
        await A.konus(
          'dede: Buyurun, buyurun. Eksik var mı?',
          '* Yedi bardak çay. Dördü kendi kendine karıştı.',
          'k1_koy: Şuna bak, anneannemin çarşafı sofra örtüsü olmak istiyor.',
          'hy_nevres: Fışş!',
          'hy_kepenek: Mee.',
          'dede: Şeker istiyor. İki tane.',
        );
        for (const n of H) A.jest(n, 'happy');
        await A.konus(
          '* Takunya tempo tuttu. Plak şarkısını başından sonuna, hiç takılmadan söyledi. Kepenek üşüyen kim varsa içine aldı.',
          '* Sonra herkes sustu. Işığın kıyısında biri duruyordu: altında kimse olmayan bir fes.',
        );
        const f = A.kisi('hy_fes', x + 3.4, z + 2.4, { don: [x, z] });
        uyandir(A, f);
        A.kam([x - 1.8, z + 5.6, 2.3], [x + 1.6, z + 1, 0.8], 5);
        await A.konus('hy_fes: Affedersiniz... Bu sofra dolu mu?');
        const i = await A.sec([
          ['Dolu. Ama sana hep yer var.', 'sefkat'],
          ['Gel, benim yanım boş!', 'cesaret'],
          ['Kimi arıyorsun?', 'akil'],
        ]);
        await A.konus(
          [
            'hy_fes: Hep... Bu çok güzel bir kelimeymiş.',
            'hy_fes: Yanınız mı? Ben genelde üstte otururum ama...',
            'hy_fes: Unuttum. Aradığımı unuttum. Ama aramayı unutmadım.',
          ][i],
          '* Fes havalandı, başına kondu. Şöyle bir sağa, bir sola döndü. Tam oldu.',
          'dede: Bak evladım. Karanlıktan herkes korkar. Ama karanlıkta bekleyenler de vardır. Onlara bir "merhaba" yeter.',
        );
        await A.perde(1);
        for (const n of [...H, f]) A.sil(n);
        for (const g of G) g();
        A.kamBirak();
        await A.perde(0);
      },
    },
  ],
  bitince: async (A, F) => {
    const c = make('fescik', cl(Math.round(avgLv()), 8, 60)),
      yer = addYaren(c);
    F.save();
    A.sfx('hazine');
    toast(yer === 'box' ? "Fesçik ottomonun oldu! Takımın dolu, Bakımevi'nin bahçesinde bekliyor." : 'Fesçik ottomonun oldu!', icon('can'), 'gorev');
    await A.say(null, 'Fesçik seninle gelmeye karar verdi. Artık geceleri köyde tanıdık yüzler de göreceksin.');
  },
});
// sofradan sonra: geceleri köyde gezinen konuklar
const konuk = (who, x, z, ry, ...L) =>
  kisiEkle('koy', {
    who,
    x,
    z,
    ry,
    if: () => fl('hy_sofra') && geceMi(),
    talk: async A => {
      A.sfx('s_hayalet');
      await A.konus(...L[((S.gun || 0) + ((S.saat || 0) | 0)) % L.length]);
    },
  });
konuk(
  'hy_nevres',
  IP[0] - 2.2,
  IP[1] + 1.6,
  -1,
  ['hy_nevres: Fışş!', '* Yakanı düzeltti, omzundaki tozu aldı. Üstün açık mı diye de baktı.'],
  ['hy_nevres: Böö.', '* Alışkanlık. Sonra özür diler gibi eğildi.'],
);
konuk(
  'hy_kepenek',
  16.4,
  17.4,
  2.4,
  ['hy_kepenek: Mee.', '* Köyün kedilerini sayıyor. Yedi. Dün altıydı, çok gururlu.'],
  ['* Kepeneğin içinden bir kedi başını uzattı, esnedi, geri girdi.', 'hy_kepenek: ...Mee.'],
);
