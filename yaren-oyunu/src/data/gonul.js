// Gönül görevleri: kişilerin iç dünyasına açılan küçük zincirler. Her biri bitince dünyada bir iz bırakır.
import * as M from '../world/mobilya.js';
import * as PR from '../world/props.js';
import { S, fl, has, set } from '../game/state.js';
import { eklenti } from '../game/eklenti.js';
import { SPECIES } from './species.js';
import { P } from './story.js';
import { adimNo, geceBekle, zincir } from '../game/adim.js';
import { esyaEkle, kisiEkle } from '../game/konuk.js';
import './anlar.js';
Object.assign(P, {
  anne: { n: "İs'in Annesi", m: 'koylu1', pt: 0.9 },
  firinci: { n: 'Fırıncı Oğuz', m: 'asci', pt: 0.8 },
  kaleli1: { n: 'Muhafız Turgut', m: 'yr_kale_m', pt: 0.75 },
  kaleli2: { n: 'Terzi Halide', m: 'hanim1', pt: 1.05 },
});
/** yalnız bakılan, kalıcı süs */
const sus = (z, id, x, y, esya, o = {}) =>
  esyaEkle(z, {
    id,
    x,
    z: y,
    r: o.soz ? 1.7 : 0.05,
    t: o.t || 'Bak',
    ic: o.ic || 'goz',
    esya,
    ...o,
    do: async A => o.soz && (await A.konus(...[].concat(typeof o.soz === 'function' ? o.soz() : o.soz))),
  });
/** doğru sözü bulana dek sorar. S: [[söz, cevap satırları, doğru mu], ...] → yanlış sayısı */
async function dogruSoz(A, L) {
  for (let y = 0; ; y++) {
    const i = await A.ask(L.map(q => q[0]));
    await A.konus(...[].concat(L[i][1]));
    if (L[i][2]) return y;
  }
}
// ------------------------------------------------------------ 1. LALE
const CAN = [
  ['ova', 29.4, 14.4],
  ['ova', 2, 8],
  ['ova', -20, 26],
];
zincir({
  id: 'gn_lale',
  n: 'Sessizliğin Ezgisi',
  kim: 'Lale',
  acik: () => fl('an_lale'),
  odul: 'Gök Yağı, Bilge Cevizi, ovada üç rüzgâr çanı',
  ver: [
    ['gok_yag', 2],
    ['ceviz', 2],
  ],
  adim: [
    {
      t: "Gelincik Ovası'nda Lale ile konuş.",
      sar: ['ova', 'lale'],
      do: async A => {
        await A.konus(
          'lale: Sessizlikten korktuğumu kimseye söylemedin, değil mi? ...Sağ ol.',
          'lale: Bir şey fark ettim. Rüzgâr her yerde aynı konuşmuyor! Değirmende homurdanıyor, suyun başında ıslık çalıyor, tarlada fısıldıyor.',
          'lale: Üç çan yaptım. Üçünü o üç yere asarsan sessizlik gelirken önce onlara uğramak zorunda kalır.',
          '* Avcuna üç küçük çan koydu. Biri yamuktu. "O benim ilkim," dedi. "En çok onu severim."',
        );
      },
    },
    {
      t: 'Üç rüzgâr çanını as: değirmene, suyun başına, tarlaya.',
      topla: {
        yer: CAN,
        t: 'Çanı as',
        ic: 'nota',
        esya: 'iz',
        ne: ['#ffd98a'],
        isik: '#ffe9a8',
        onceDo: async (A, F, k) => {
          A.sfx('yel');
          const g = await A.halka([CAN[k][1], CAN[k][2], 1.5], '#ffe08a', 1);
          A.sfx('nota' + (k + 1));
          if (g < 2) await A.konus('* Çan elinden kaydı, ama düşmedi. Rüzgâr onu tuttu.');
        },
        soz: [
          '* Çan homurdandı. Değirmen ona aynı sesle cevap verdi.',
          '* Çan ıslık gibi öttü. Suyun altındaki balıklar durup dinledi.',
          '* Çan fısıldadı. Ne dediğini anlamadın. Zaten sana söylemiyordu, başaklara söylüyordu.',
        ],
      },
      do: async A => A.konus('* Üç çan birbirini duydu. Bir an ovanın ortasında görünmez bir üçgen çınladı.'),
    },
    {
      t: 'Bu gece rüzgâr duracak. Lale seni yanında istiyor.',
      sar: ['ova', 'lale'],
      gece: 1,
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.8 });
        await A.konus('lale: Birazdan rüzgâr duracak. Kemiklerimden biliyorum. Yanımda durur musun?');
        A.music?.('sessiz');
        await A.konus('* Rüzgâr durdu. Değirmenler sustu. Koca ova nefesini tuttu.', 'lale: İşte. Geldi. Bomboş oda.');
        A.jest(n, 'scared');
        await A.es(1.2);
        await A.konus('* Elini tuttun. Bir süre hiçbir şey olmadı. Sonra çok hafif bir ses geldi: Tık... tık... tık.', 'lale: Bu ne?');
        const c = await A.sec([
          ['Senin kalbin.', 'sefkat'],
          ['Yamuk çan! Rüzgârsız çalıyor!', 'cesaret'],
          ['Sessizliğin kendi sesi.', 'akil'],
        ]);
        await A.konus(
          [
            'lale: Benim mi? Bunca zamandır orada mıymış?',
            'lale: O olur, o yapar! Zaten hiç laf dinlemez.',
            'lale: Demek o da konuşuyormuş. Yalnız çok kısık sesle. Belki utanıyordur.',
          ][c],
          'lale: Bir ezgisi var bunun. Dinle, sonra sen çal.',
        );
        await A.ezgi({ baslik: 'Sessizliğin ezgisi', dizi: [0, 2, 3, 1, 0], tur: [3, 4, 5] });
        A.jest(n, 'happy');
        await A.konus('lale: Korkmuyorum. Yok, korkuyorum da... artık tanıyorum onu. İnsan tanıdığından daha az korkuyor.', 'lale: Bu ezgiye bir ad lazım.');
        const ad = ['Tık Tık Türküsü', 'Rüzgârın Molası', 'Yamuk Çan Havası'],
          i = await A.ask(ad);
        S.lale_ezgi = ad[i];
        await A.konus(`lale: "${ad[i]}"... Bunu yarın arıya da öğreteceğim. Yanlış yöne gidene.`);
      },
    },
    {
      t: 'Sabah Lale seni bekliyor.',
      sar: ['ova', 'lale'],
      do: async A =>
        A.konus(
          `lale: Dün gece uyurken pencereyi açık bıraktım. Sessizlik içeri girdi, oturdu, gitti.`,
          `lale: Giderken ıslıkla "${S.lale_ezgi}" çalıyordu. Yemin ederim.`,
          'lale: Bunlar senin. Çanlar ovada kalsın. Sen geçerken selam verirler.',
        ),
    },
  ],
});
CAN.forEach(([z, x, y], k) =>
  esyaEkle(z, {
    id: 'can_lale' + k,
    x,
    z: y,
    r: 1.7,
    t: 'Dinle',
    ic: 'nota',
    esya: 'can',
    ne: [['#e0b45a', '#8fc4d8', '#d98a9a'][k]],
    kati: 0.3,
    if: () => adimNo('gn_lale') > 1 || (adimNo('gn_lale') === 1 && !!S.gonul.gn_lale.k[k]),
    do: async A => {
      A.sfx('nota' + (k + 1));
      await A.konus(['* Çan homurdandı. Değirmen de.', '* Çan ıslık çaldı. Su bir halka açtı.', '* Çan fısıldadı. Başaklar kıkırdadı.'][k]);
    },
  }),
);
// ------------------------------------------------------------ 2. POYRAZ
zincir({
  id: 'gn_poyraz',
  n: 'Karadan Yüzme Dersi',
  kim: 'Poyraz',
  acik: () => fl('f_teras') && fl('an_poyraz'),
  odul: 'Gök Yağı, Bal Baklavası, bir rekorun tanığı olmak',
  ver: [
    ['gok_yag', 2],
    ['baklava', 2],
  ],
  akce: 250,
  adim: [
    {
      t: "Ak Teraslar'da Poyraz ile konuş.",
      sar: ['teras', 'poyraz'],
      do: async A => {
        await A.konus(
          'poyraz: Fener yandı, deniz turkuaz, herkes "Hadi Poyraz, göster kendini!" diyor.',
          'poyraz: Ben de "Bugün dalga uygun değil" diyorum. Üç gündür dalga hiç uygun değil.',
          'poyraz: Bana yüzme bilen biri lazım. Ama gizli. Gece kadar gizli.',
        );
        const i = await A.ask(['Temel Reis bilir.', 'Ben de pek bilmiyorum ki.']);
        await A.konus(
          i
            ? 'poyraz: O zaman ikimiz de bir bilene soralım. Temel Reis! Balıklar ondan öğrenmiş derler.'
            : 'poyraz: Temel Reis mi? Balıklar bile yüzmeyi ondan öğrenmiş derler. Tam adamı!',
          'poyraz: Ama benim adımı verme. "Bir arkadaşımın arkadaşı" de.',
        );
      },
    },
    {
      t: 'Temel Reis\'e "bir arkadaşın arkadaşı" için yüzmeyi sor.',
      sar: ['teras', { tr: 'temel' }],
      do: async A =>
        A.konus(
          'temel: Bir arkadaşının arkadaşı ha? Poyraz yani.',
          '* Hiçbir şey söylemedin. Kulakların söyledi.',
          'temel: Üç şey lazım ona. Bir: su kabağı, belini tutar. İki: sabır, hiçbir dükkânda satılmaz. Üç: yanında duracak biri. O da sensin.',
          'temel: Kabaklarım fırtınada kumsala saçıldı. Üçünü bul, onundur.',
        ),
    },
    {
      t: 'Kumsala saçılan üç su kabağını topla.',
      topla: {
        yer: [
          ['teras', 38.4, 15.4],
          ['teras', 45.6, 20.8],
          ['teras', 50.6, 25.4],
        ],
        esya: 'sukabagi',
        soz: [
          '* Kabağın içinde bir yengeç kiracı oturuyormuş. Nazikçe çıkardın. Kirayı ödemeden gitti.',
          '* Bir martı üstüne oturmuş, yumurtası sanıyor. Uzun uzun bakıştınız. Verdi ama küstü.',
          '* Bu tertemiz. Fazla temiz. Kesin bir işler çevirmiş.',
        ],
      },
      do: async A => A.konus('- Üç kabak tamam. Poyraz akşam kumsalda bekliyor. Kimse görmesin diye gözlük bile takmış.'),
    },
    {
      t: 'Akşam kumsalda Poyraz ile buluş.',
      kisi: { z: 'teras', who: 'poyraz', x: 41.2, y: 18.4, ry: 2.3 },
      gece: 1,
      do: async (A, F, n) => {
        await A.konus('* Kabakları beline bağladınız. Üç kabakla bir salkım üzüme benzedi.', 'poyraz: Gülme.', '* Gülmedin. Çok zor oldu.');
        const su = F.W.Z.water?.y ?? 0,
          gir = async (x, z, k) => {
            const p = n.a.position,
              [x0, y0, z0] = [p.x, p.y, p.z];
            A.bak(n, [x, z]);
            await A.gecis(0.9, q => p.set(x0 + (x - x0) * q, y0 + (su - k - y0) * q, z0 + (z - z0) * q));
            A.damla(x, z);
            A.sfx('su');
            n.x = x;
            n.z = z;
          };
        await A.yuru('ben', 41.6, 17.2, { hiz: 3 });
        A.kam([46.8, 20.4, 1.8], [43, 16.2, 0.7]);
        await gir(42.6, 16.4, 0.15);
        await A.konus('* Su ayak bileğinde.', 'poyraz: Bu su... çok ıslak.');
        await dogruSoz(A, [
          ['Hadi canım, çocuk musun?', ['poyraz: ...Evet. Galiba şu an evet.', '* Bir adım geri gitti.']],
          ['Islak olmak onun işi. Bak, sıcakmış da.', ['poyraz: Aa, sıcakmış. Kimse söylemedi bana sıcak olduğunu.'], 1],
          ['Şampiyonlar üşümez!', ['poyraz: Ben de öyle diyordum üç yıldır. İşe yaramıyor.']],
        ]);
        await gir(43.5, 15.5, 0.45);
        await A.konus('* Su dizinde.', 'poyraz: AYAĞIMA BİR ŞEY DEĞDİ! Ahtapot! Yok, ejderha!');
        await dogruSoz(A, [
          ['KAÇ!', ['* İkiniz de kaçtınız. Kıyıda durup nefeslendiniz. Ejderha bir tutam yosunmuş.', 'poyraz: Bunu kimseye anlatmıyoruz.']],
          ['Denizde bundan büyükleri de var.', ['poyraz: BU NASIL BİR TESELLİ?!']],
          ['Yosundur. Sana merhaba diyor.', ['poyraz: ...Merhaba yosun. Ben Poyraz. Memnun oldum.'], 1],
        ]);
        await gir(44.3, 14.6, 0.75);
        await A.konus('* Su belinde. Bu kez şaka yapmadı.', 'poyraz: {ad}... Küçükken fenere doğru yüzüyordum, söndü. Şimdi de sönerse?');
        await dogruSoz(A, [
          ['Sönmez, merak etme.', ['poyraz: O gün de öyle demişlerdi.']],
          [
            'Sönerse sesime yüz. Buradayım.',
            ['* Uzun bir nefes aldı. İlk kez kıyıya değil, sana baktı.', 'poyraz: Tamam. Konuşmaya devam et ama. Ne olursa söyle. Çorba tarifi bile olur.'],
            1,
          ],
          ['O zaman vazgeçelim.', ['poyraz: Yok. Buraya kadar geldik, yosunla da tanıştım.']],
        ]);
        A.jest(n, 'lift');
        await A.konus(
          '* Kabakları bıraktı. Bir an battı. Sonra su onu geri verdi.',
          'poyraz: YÜZÜYORUM! KARADAN DEĞİL! SUDAN!',
          '* Karanlığın içinden bir ses geldi.',
          'temel: Arkadaşının arkadaşına söyle, kollarını daha geniş açsın!',
          'poyraz: ...Beni mi görüyormuş?!',
        );
      },
    },
    {
      t: 'Poyraz sabah seni fenerin yanında bekliyor.',
      sar: ['teras', 'poyraz'],
      do: async A =>
        A.konus(
          'poyraz: Bu sabah dalgaya çıktım. Tahtanın üstünde tam üç saniye durdum! Dünya rekoru!',
          'poyraz: Kime göre? Bana göre. En zor rakibim o zaten.',
          'poyraz: Kabakları astım şuraya. Bir daha korkarsam bakar, gülerim. Al, bu da senin payın. Rekorun yarısı.',
        ),
    },
  ],
});
[
  [33.4, -28.6],
  [33.9, -28.2],
  [33.5, -27.9],
].forEach(([x, y], i) =>
  sus('teras', 'kabak_anit' + i, x, y, 'sukabagi', {
    if: () => fl('gn_poyraz'),
    soz: i ? null : ['* Üç su kabağı, bir ipte. Altında bir yazı: "Üç saniye. Dünya rekoru."'],
  }),
);
// ------------------------------------------------------------ 3. USTA KAYA
zincir({
  id: 'gn_kaya',
  n: 'Yüzü Olmayan Taş',
  kim: 'Usta Kaya',
  acik: () => fl('f_vadi') && fl('an_kaya'),
  odul: 'Bilge Cevizi, vadide yarım kalmış bir kabartma',
  ver: [
    ['ceviz', 3],
    ['cay', 2],
  ],
  adim: [
    {
      t: "Peri Vadisi'nde Usta Kaya ile konuş.",
      sar: ['vadi', 'kaya'],
      do: async A =>
        A.konus(
          'kaya: Gel hele. Kırk yıldır örtülü duran bir şey göstereceğim sana.',
          '* Örtüyü kaldırdı. Taşta yan yana iki çocuk. Birinin yüzü bitmiş. Ötekininki dümdüz.',
          'kaya: Nuri ısmarlamıştı. "İki çocuk olsun, biri ötekinden bir karış kısa" dedi. Kısanın yüzünü uzun uzun tarif etti.',
          'kaya: Ertesi sabah kalktım, tarif aklımda yok. Koca usta kendi yazdığı nota baktı, okuyamadı.',
          'kaya: Bitireyim artık. Gözleri için üç renk taş lazım: biri köz gibi, biri duman gibi, biri bal gibi.',
        ),
    },
    {
      t: 'Vadide üç renkli taş bul: köz, duman, bal.',
      topla: {
        yer: [
          ['vadi', -30, -8],
          ['vadi', 8, -28],
          ['vadi', 26, 12],
        ],
        esya: 'rtas',
        ne: [['#e8703a'], ['#8a8494'], ['#e8b04a']],
        soz: [
          '* Köz gibi bir taş. Güneş batmış ama o haberi almamış.',
          '* Duman gibi bir taş. Bir tarafında küçük bir el izi var. Yok canım, taş işte.',
          '* Bal gibi bir taş. Arılar etrafında dönüp duruyor, hayal kırıklığına uğramışlar.',
        ],
      },
      do: async A => A.konus("- Üç taş da tamam. Usta Kaya'ya götür."),
    },
    {
      t: "Taşları Usta Kaya'ya götür.",
      sar: ['vadi', 'kaya'],
      do: async (A, F, n) => {
        const k = A.esya('kabartma', 34.6, -23.4, { ne: [-1], ry: -0.5 });
        A.kadraj([n, [34.6, -23.4, 1]], { d: 4 });
        await A.konus(
          'kaya: Güzel taşlar. Şimdi keskiyi sen tutacaksın, benim dizler gibi eller de emekli.',
          'kaya: Taşa vurmanın bir sırası var. Söyle bakalım, nasıldı?',
        );
        await A.sirala({ baslik: "Usta Kaya'nın dört sözü", ipucu: 'Taş ustası önce ne yapar?', parca: ['Önce dinle,', 'sonra çiz,', 'sonra vur,', 'en son üfle.'] });
        for (let i = 0; i < 3; i++) {
          const g = await A.halka([34.6, -23.4, 1], '#ffd9a0', 0.95 - i * 0.12);
          A.sfx(g > 1 ? 's_tas' : 'hayir');
          F.fx.emit({ kind: 'dust', n: 8, p: A.nokta(34.6, -23.2, 1), r: 0.3, sp: [0.4, 1.2], c: ['#e6c49c', '#c49a70'], s: [0.08, 0.2], life: 0.8, g: 2, add: false });
          await A.es(0.35);
        }
        await A.konus('kaya: Dur. Şimdi yüzü. Sen söyle: Bu çocuk nasıl bir çocuktu sence?');
        const c = await A.sec([
          ['Gülen biri.', 'sefkat'],
          ['Çenesi havada, inatçı.', 'cesaret'],
          ['Kaşları hep merakta.', 'akil'],
        ]);
        S.kaya_yuz = c;
        k.userData.kalk();
        A.esya('kabartma', 34.6, -23.4, { ne: [c], ry: -0.5 });
        A.sfx('isilti');
        A.parla(34.6, -23.2, { h: 1, n: 24 });
        await A.konus(
          '* Keski üç kere vurdu, bir kere durdu. Taşın içinden biri sana baktı.',
          'kaya: İşte bu. Ben bu çocuğu tanıyorum.',
          'kaya: ...Nereden?',
          "kaya: Nuri'ye haber ver. Kırk yıllık siparişi hazır de. Gecikme için de özür dile.",
        );
      },
    },
    {
      t: "Nuri Dede'ye kabartmanın bittiğini söyle.",
      sar: ['koy', 'dede'],
      do: async A => {
        await A.konus(
          'dede: Kabartma mı? Ben mi ısmarlamışım?',
          '* Eski ceketinin iç cebini karıştırdı. Sararmış bir kâğıt çıktı. Kendi yazısıydı.',
          '* "İki çocuk. Kısa olan önde dursun."',
          'dede: Önde dursun demişim. Demek hep önden koşarmış.',
        );
        const c = await A.sec([
          ['Yüzünü görmek ister misin?', 'sefkat'],
          ['Kâğıtta ad yok mu?', 'akil'],
        ]);
        await A.konus(
          c ? '* Kâğıdı çevirdi. Arkasında ıslanıp kurumuş gibi yuvarlak bir leke vardı. Bir ad kadar.' : 'dede: İsterim. Ama... bilmem. Ya tanımazsam?',
          'dede: Al bunları evladım. Sen bana bir şey getirdin. Ne getirdiğini bilmiyorum ama ağır.',
        );
      },
    },
  ],
});
esyaEkle('vadi', {
  id: 'kabartma',
  x: 34.6,
  z: -23.4,
  r: 2,
  t: 'Bak',
  ic: 'goz',
  ry: -0.5,
  kati: 0.7,
  esya: 'kabartma',
  ne: [-1],
  if: () => fl('gn_kaya_a') && adimNo('gn_kaya') < 3,
  do: async A => A.konus('* İki çocuk. Birinin yüzü dümdüz, hiç başlanmamış gibi.'),
});
for (const c of [0, 1, 2])
  esyaEkle('vadi', {
    id: 'kabartma' + c,
    x: 34.6,
    z: -23.4,
    r: 2,
    t: 'Bak',
    ic: 'goz',
    ry: -0.5,
    kati: 0.7,
    esya: 'kabartma',
    ne: [c],
    if: () => adimNo('gn_kaya') >= 3 && S.kaya_yuz === c,
    do: async A =>
      A.konus(
        fl('k2_vefa')
          ? '* Nuri ile Vefa. Altına Usta Kaya sonradan iki ad kazımış. Kısa olan önde.'
          : '* İki çocuk yan yana. Kısa olan bir adım önde. Yüzünü sen seçtin.',
      ),
  });
// ------------------------------------------------------------ 4. YILDIZ
const GOZLEM = [
  ['koy', 5.4, -26.6],
  ['teras', 30.4, -33.6],
  ['doruk', 4.6, -26.4],
];
zincir({
  id: 'gn_yildiz',
  n: 'Yüz On Dördüncü',
  kim: 'Yıldız',
  acik: () => fl('f_magara') && fl('an_yildiz'),
  odul: 'Bilge Cevizi, Gök Yağı, gökte yeni bir yer',
  ver: [
    ['ceviz', 3],
    ['gok_yag', 3],
  ],
  adim: [
    {
      t: "Kristal Mağara'da Yıldız ile konuş.",
      sar: ['magara', 'yildiz'],
      do: async A =>
        A.konus(
          'yildiz: O boş halka aklımdan çıkmıyor. Dün gece ona "sen" dedim. Bir halkaya. Bu bilimsel değil.',
          'yildiz: Üç ayrı yerden aynı boşluğa bakarsak nerede olduğunu buluruz. Köy, teraslar, doruk. Üçüne de birer usturlap koydum.',
          'yildiz: Yalnız gece bak. Bir de ters tutma. Ters tutunca dünü gösteriyor.',
        ),
    },
    {
      t: 'Gece, üç usturlaptan aynı boşluğa bak: köy, teraslar, doruk.',
      topla: {
        yer: GOZLEM,
        t: 'Bak',
        ic: 'yildiz',
        esya: 'usturlap',
        isik: '#cfe4ff',
        onceDo: async (A, F, k) => {
          if (!(await geceBekle())) return false;
          const [, x, z] = GOZLEM[k];
          A.kam([x - 0.6, z + 2.6, 1.2], [x + 2.6, z - 5, 6.4], 1.2);
          await A.es(1.2);
          for (let i = 0; i < 2; i++) await A.halka([x + 1.3, z - 2, 3.4], '#cfe4ff', 1 - i * 0.12);
          A.sfx('isilti');
        },
        soz: [
          '* Kuzeydoğu, otuz iki derece. Nuri Dede pencereden sana el salladı. Sonra o da aynı yere baktı.',
          '* Kuzeydoğu, kırk bir derece. Dalgalar bir an durdu. Deniz de oraya bakıyordu.',
          '* Tam karşıda, elli derece. Orada bulut yok. Yıldız da yok. Ama yeri var.',
        ],
      },
      do: async A => A.konus("- Üç ölçü de defterinde. Yıldız'a götür."),
    },
    {
      t: "Üç ölçüyü Yıldız'a götür.",
      sar: ['magara', 'yildiz'],
      do: async (A, F, n) => {
        await A.konus('yildiz: Getirdin mi? Dur, ellerimi yıkayayım. Tamam. Hangi açı nereden?');
        await A.esle({
          baslik: 'Açıları yerine koy',
          ipucu: 'Yükseldikçe açı da büyüyordu.',
          sol: ['Köy', 'Teraslar', 'Doruk'],
          sag: ['32 derece', '41 derece', '50 derece'],
        });
        A.jest(n, 'look');
        await A.konus(
          '* Üç çizgi çizdi. Üçü de haritanın dışında, masanın tahtasında birleşti.',
          'yildiz: Masanın üstünde yıldız olmaz.',
          'yildiz: Demek gökte değil. Yerde. Ama göğe çok yakın bir yerde.',
          'yildiz: {ad}... Bu bir yıldız değil. Bu bir ışık. Biri yakıyor.',
          'yildiz: Bu gece doruğa çıkalım. En yakın orası. Atkını al, ben iki tane takıyorum.',
        );
      },
    },
    {
      t: "Gece Ak Doruk'un zirvesinde Yıldız ile buluş.",
      kisi: { z: 'doruk', who: 'yildiz', x: 5.6, y: -25.4, ry: 2.6 },
      gece: 1,
      do: async (A, F, n) => {
        A.kam([5.6, -21.6, 1.7], [6.6, -31, 4.6], 1.2);
        await A.konus(
          '* Gece yarısına kadar baktınız. Hiçbir şey olmadı.',
          'yildiz: Hesaplarım doğruydu.',
          "* Bir saat daha baktınız. Yıldız'ın burnu mavi oldu.",
          'yildiz: Doğruydu. Üç kere kontrol ettim.',
        );
        const c = await A.sec([
          ['Biraz daha bekleyelim.', 'sefkat'],
          ['Hey! Oradaki! Buradayız!', 'cesaret'],
          ['Belki yakması zaman alıyordur.', 'akil'],
        ]);
        if (c === 1) await A.konus('* Sesin dağlarda dolaştı, geri geldi, yine gitti.');
        await A.es(1);
        const g = A.isikNokta([13, -58, 15], '#fff2c0');
        A.sfx('isilti');
        await A.es(1.6);
        g.kalk();
        A.jest(n, 'scared');
        await A.konus(
          '* Sonra o boşlukta, bir göz kırpması kadar, küçücük bir ışık yandı. Ve söndü.',
          'yildiz: ...',
          'yildiz: Yüz on dört.',
          '* Haritasına yazamadı. Kalem elinden düştü, kara saplandı. İkiniz de almadınız.',
          'yildiz: Dürbünümü burada bırakıyorum. Kim geçerse bir baksın. Bakılınca daha çok yanıyormuş gibi geldi bana.',
        );
      },
    },
  ],
});
sus('doruk', 'teleskop', 5.4, -26.8, 'teleskop', {
  ry: 0.6,
  kati: 0.4,
  ic: 'yildiz',
  if: () => fl('gn_yildiz'),
  soz: () =>
    fl('f_kaf')
      ? ['* Artık her gece yanıyor. Kocaman. Yıldız altına küçük bir not iliştirmiş: "114: Vefa."']
      : ['* Boşluğa baktın. Boşluk da sana baktı. Sonra bir kere kırpıştı.'],
});
// ------------------------------------------------------------ 5. AYAZ
zincir({
  id: 'gn_ayaz',
  n: 'Fokurdayan Şey',
  kim: 'Ayaz',
  acik: () => fl('f_doruk') && fl('an_ayaz'),
  odul: 'Gök Yağı, Tavşan Kanı Çay, dorukta sıcak bir köşe',
  ver: [
    ['gok_yag', 3],
    ['cay', 3],
  ],
  adim: [
    {
      t: "Ak Doruk'ta Ayaz ile konuş.",
      sar: ['doruk', 'ayaz'],
      do: async A =>
        A.konus(
          'ayaz: Çaydanlığım çatlamış. Üç kış ocakta kalınca...',
          'ayaz: Yenisini istemiyorum. Yeni çaydanlık beni tanımaz.',
          "ayaz: Tüccar Hayri'de eski bir tane varmış. Önemli olan sesi. Fokurdamayan çaydanlık, konuşmayan arkadaş gibidir. Olur ama eksik olur.",
        ),
    },
    {
      t: "Doruktaki Tüccar Hayri'den eski çaydanlığı al.",
      sar: ['doruk', 'hayri'],
      do: async A => {
        let f = 900;
        await A.konus('hayri: Çaydanlık mı? Ooo! Bu çaydanlık var ya, padişahın... aşçısının... komşusunun! 900 akçe.');
        const T = [
          [
            ['Altı delik gibi duruyor?', ['hayri: Delik değil o, hava alıyor. ...Peki, 500.'], 1],
            ['Padişahın komşusu kimmiş?', ["hayri: Adı... Hayri'ydi galiba. Bırak şimdi onu. 900!"]],
            ['Tamam, alıyorum!', ['hayri: Dur yahu! Pazarlık etmeden olur mu? Ayıp. Baştan başla.']],
          ],
          [
            ['Çok ağırmış, taşıyamam.', ['hayri: Ağır olan değerlidir! 500!']],
            ['Bu Ayaz için. Üç kıştır çay içmemiş.', ['hayri: Üç kış mı? Çaysız mı? ...Burnuma kar kaçtı. 120.'], 1],
            ['Öteki Hayri daha ucuza verir.', ['hayri: Öteki Hayri mi? HANGİ öteki Hayri?! ...500.']],
          ],
        ];
        for (const [i, L] of T.entries()) {
          await dogruSoz(A, L);
          f = i ? 120 : 500;
        }
        const v = Math.min(f, S.money);
        S.money -= v;
        A.sfx('para');
        await A.konus(
          v < f ? 'hayri: O kadar akçen yok mu? Ver ne varsa. Üstü çay parası olsun.' : 'hayri: Hayırlı fokurtular. Bir gün yolum düşerse bir bardak da bana.',
          '- Eski çaydanlığı aldın. Altı gerçekten hava alıyor.',
        );
        A.refresh();
      },
    },
    {
      t: "Ayaz'ın çaydanlığına fokurdamayı öğretecek bir Semavur bul ve Ayaz'a göster.",
      sar: ['doruk', 'ayaz'],
      if: () => has('semavur'),
      bekle: [
        'ayaz: Güzel çaydanlık. Ama sessiz. Ona fokurdamayı öğretecek biri lazım.',
        "- Takımında ya da bahçende bir Semavur olsa... Peri Vadisi'nde, bacaların arasında gezerler.",
      ],
      do: async (A, F, n) => {
        A.cry('semavur');
        A.esya('caydanlik', 4.4, -28.4, {});
        A.kadraj([n, 'ben', [4.4, -28.4, 0.6]], { d: 4.2 });
        await A.konus(
          '* Semavur, çaydanlığın yanına kuruldu. Önce kendisi fokurdadı. Sonra bekledi.',
          '* Çaydanlık sustu. Semavur daha yavaş fokurdadı, hece hece.',
          '* "Fok."',
          'ayaz: ...',
          '* "Fok fok. Fokur fokur fokur!"',
        );
        A.jest(n, 'happy');
        await A.konus('ayaz: Üç kış. Üç kıştır beklediğim ses buymuş.', 'ayaz: Doldur. Üç bardak.');
        await A.doldur({ n: 3, baslik: 'Üç bardak çay', ipucu: 'Basılı tut, çizgiye gelince bırak.', ara: 'Bir bardak daha.' });
        const c = await A.sec([
          ['Üçüncüsü kimin?', 'akil'],
          ['Üçüncüyü soğutmayalım.', 'sefkat'],
        ]);
        await A.konus(
          c ? 'ayaz: Soğusun, zararı yok. Rüyamdaki küçük bekçinin payı o.' : 'ayaz: Rüyamdaki küçük bekçinin. İçmeye gelemez ama adı geçsin. ...Adını bilsem, geçerdi.',
          'ayaz: Tek kişiye üç bardak çok. Aşağıda Aslı var, onu da çağırır mısın? Üç yıldır komşuyuz, bir merhabamız yok. Ben hep buzdum.',
        );
      },
    },
    {
      t: "Aslı'yı Ayaz'ın çayına çağır.",
      sar: ['doruk', { tr: 'kerem' }],
      do: async A =>
        A.konus(
          'asli: Kim? Ayaz mı? Çay mı demledi? AYAZ MI?',
          'asli: O adam yazın bile eldivenle tokalaşır!',
          "asli: ...Geliyorum. Dur, Pamuk'u da alayım. Buzdan adam görmek isterdi hep.",
        ),
    },
    {
      t: "Ayaz'ın ocağına dön.",
      sar: ['doruk', 'ayaz'],
      do: async (A, F, n) => {
        A.esya('caydanlik', 4.4, -28.4, {});
        const a = A.kisi('asli', 6.2, -28, { don: [4.4, -28.4], poz: 'otur' }),
          k = A.kisi('hayri', 5.2, -26.8, { don: [4.4, -28.4], poz: 'otur' });
        A.kadraj([n, a, k, 'ben'], { d: 5 });
        await A.konus(
          'hayri: Yolum düştü. Tesadüf. Bardağımı da getirmişim, tesadüf.',
          'asli: Ayaz... Sen gülünce kaşlarından kar dökülüyor, biliyor musun?',
          'ayaz: Bilmiyordum. Uzun zamandır aynaya da gülmedim.',
          '* Dört kişi, bir ocak, altı delik bir çaydanlık. Kimse önemli bir şey söylemedi. Çok güzeldi.',
          'ayaz: Soğuk her şeyi saklar demiştim. Yanılmışım. Bunu saklayamaz.',
        );
        A.jest(a, 'happy');
      },
    },
  ],
});
sus('doruk', 'ocak_ayaz', 4.4, -28.4, 'caydanlik', {
  kati: 0.4,
  ic: 'cay',
  t: 'Isın',
  if: () => fl('gn_ayaz'),
  soz: ['* "Fokur fokur." Başında hep fazladan bir bardak duruyor.'],
});
// ------------------------------------------------------------ 6. GECE HANIM
zincir({
  id: 'gn_gece',
  n: 'Yarın İki Tane',
  kim: 'Gece Hanım',
  acik: () => fl('son') && fl('ani_kale'),
  odul: 'Bilge Cevizi, Gök Yağı, otuz yıllık bir sözün sonu',
  ver: [
    ['ceviz', 4],
    ['gok_yag', 3],
  ],
  adim: [
    {
      t: "Çınaraltı Köyü'nde Gece Hanım ile konuş.",
      sar: ['koy', 'gece'],
      do: async A =>
        A.konus(
          'gece: Işık sana o geceyi göstermiş. Benim de aklımdan çıkmıyor. Fener değil... Pencereden el sallayan çocuk.',
          'gece: "Yarın iki tane anlatırım" dedim ona. Yarın hiç gelmedi. Otuz yıl oldu.',
          'gece: Adını bilmiyorum. Kalenin alt sokağında otururdu. Sol kulağının arkasında hep un olurdu.',
          'gece: Ben gidip soramam. Kapılarını yüzüme kapatırlar diye değil. Ya açarlarsa diye.',
        ),
    },
    {
      t: "Sis Kalesi'nde otuz yıl önceki çocuğu bul. Sol kulağının arkasında un vardı.",
      yer: ['kale', 4, 33, 6],
      gor: [
        ['kaleli1', 1.4, 31.4, { ry: 0.4 }],
        ['kaleli2', 6.8, 28.2, { ry: -0.6 }],
        ['firinci', 4, 29.4, { ry: 0 }],
      ],
      do: async (A, F, [m, h, f]) => {
        await A.konus('- Kalenin girişinde üç kişi laflıyor. Hepsi kırk yaşlarında. Hepsi bir zamanlar çocuktu.');
        let bul = 0;
        await A.gez({
          t: 'Otuz yıl önce pencereden el sallayan çocuk hangisi?',
          ust: 'Yarın İki Tane',
          nokta: [
            {
              x: m.x,
              z: m.z,
              r: 1.9,
              t: 'Sor',
              ic: 'konus',
              tekrar: 1,
              do: async () => (
                A.kadraj([m, 'ben'], { d: 3.4 }),
                await A.konus('kaleli1: Masal mı? Ben masala inanmam. Koca muhafızım.', 'kaleli1: ...Hangi masal bu arada? Ejderhalıysa dinlerim. İşim yok yani şu an.')
              ),
            },
            {
              x: h.x,
              z: h.z,
              r: 1.9,
              t: 'Sor',
              ic: 'konus',
              tekrar: 1,
              do: async () => (
                A.kadraj([h, 'ben'], { d: 3.4 }),
                await A.konus(
                  'kaleli2: Fenerci kız mı? Hatırlamaz mıyım. Uyudu dediler, ben de dedim. O gün herkes ne diyorsa onu dedim.',
                  'kaleli2: Masalları karşı evin oğluna anlatırdı. Fırının olduğu ev.',
                )
              ),
            },
            {
              x: f.x,
              z: f.z,
              r: 1.9,
              t: 'Sor',
              ic: 'konus',
              tekrar: 1,
              do: async () => {
                A.kadraj([f, 'ben'], { d: 3.2 });
                await A.konus('firinci: Un mu? Nerede? ...Kulağımın arkasında mı? Günde elli kere siliyorum, yine çıkıyor. Babamda da vardı.');
                if ((await A.ask(['"Yarın iki tane anlatırım."', 'Ekmek taze mi?'])) === 0) {
                  bul = 1;
                  A.jest(f, 'shake');
                  await A.konus('* Elindeki bez yere düştü.', 'firinci: ...Bekçi sözü.');
                } else await A.konus('firinci: Taze tabii. Sabahın dördünde kalkıyorum. Alışkanlık. Küçükken de o saatte pencereye çıkardım.');
              },
            },
          ],
          bitti: () => bul,
        });
        A.kadraj([f, 'ben'], { d: 3.2 });
        await A.konus(
          'firinci: Ertesi gece pencereye çıktım. Sonraki gece de. Bir yıl çıktım.',
          'firinci: Sonra büyüdüm. Beklediğimi unuttum. Yalnız uykum hep yarım kaldı, sebebini bilmiyordum.',
          'firinci: Kızgın mıyım? Yok. Alacaklıyım. İki masal.',
        );
      },
    },
    {
      t: "Haberi Gece Hanım'a götür.",
      sar: ['koy', 'gece'],
      do: async A => {
        await A.konus(
          'gece: Fırıncı mı olmuş? ...Elbette fırıncı olmuş.',
          'gece: Birinci masal aklımda. İkincisini otuz yıldır toparlayamıyorum, parçaları uçuşuyor. Tutar mısın onları?',
        );
        await A.sirala({
          baslik: 'İkinci masal',
          ipucu: 'Masalın parçalarını sıraya diz.',
          parca: [
            'Bir ateşböceği varmış,',
            'ışığını kaybettim sanırmış.',
            'Dağ dağ gezmiş, bulamamış.',
            'Bir gece bir çocuk ona bakmış:',
            '"Ne güzel parlıyorsun," demiş.',
          ],
        });
        await A.konus(
          '* Gece Hanım masalı içinden bir daha okudu. Dudakları kımıldadı.',
          'gece: Işığını kendi göremiyormuş meğer. Ben bu masalı... Tamam. Biliyorum artık sonunu.',
          'gece: Bu gece kalenin avlusuna gel. Yalnız gitmeyeyim.',
        );
      },
    },
    {
      t: "Gece, Sis Kalesi'nin avlusunda Gece Hanım'la buluş.",
      kisi: { z: 'kale', who: 'gece', x: 0, y: -21.4, ry: 0 },
      gece: 1,
      do: async (A, F, g) => {
        A.esya(PR.rug('#8f3f6a'), 0, -19.2, { s: 1.4, dy: 0.02 });
        A.esya('elfener', 1.7, -20.6, { ne: [1], s: 1.6, isik: '#ffd98a' });
        const f = A.kisi('firinci', 0.2, -14, { don: [0, -21] }),
          a = A.kisi({ n: '', m: 'cocuk1', pt: 1.4 }, -1.8, -14, { don: [0, -21] }),
          b = A.kisi({ n: 'Fırıncının Kızı', m: 'cocuk2', pt: 1.45 }, 1.8, -14, { don: [0, -21] });
        A.kimlik({ kiz: { n: 'Fırıncının Kızı', m: 'cocuk2', pt: 1.45 } });
        A.kam([3.2, -14.4, 2.3], [0, -20.4, 0.8]);
        await Promise.all([A.yuru(f, 0.1, -18.6, { hiz: 2 }), A.yuru(a, -1.3, -18.8, { hiz: 2.2 }), A.yuru(b, 1.4, -18.8, { hiz: 2.2 })]);
        for (const n of [f, a, b]) {
          A.bak(n, g);
          A.poz(n, 'otur');
        }
        await A.konus(
          '* Uzun bir sessizlik oldu. Otuz yıl uzunluğunda.',
          'firinci: Gece abla. ...Masal?',
          'gece: Bekçi sözü.',
          '* Birinci masalı anlattı. Fırıncı başını hep aynı yerlerde salladı, ezberindeymiş gibi.',
          'kiz: Baba, sen bunu biliyor musun?',
          'firinci: Sus kızım. Bekledim ben bunu.',
        );
        await A.es(0.6);
        await A.konus(
          '* İkinci masalın ortasında, tam ateşböceği dağları gezerken, koca fırıncı kızının dizine başını koydu ve uyudu.',
          'kiz: Uyudu! Babam hiç uyumaz ki!',
          'gece: ...Işığını kaybettim sanırmış meğer. Meğer hep yanıyormuş.',
          '* Sonra Gece Hanım esnedi. Otuz yıldır ilk kez, saklamadan.',
        );
        A.jest(g, 'stretch');
        await A.konus('gece: Her yarın buradayım. İki tane. Bazen üç.');
      },
    },
  ],
});
sus('kale', 'masal_kilim', 0, -19.6, PR.rug('#8f3f6a'), { s: 1.4, if: () => fl('gn_gece') });
sus('kale', 'masal_fener', 1.9, -20.8, 'elfener', {
  ne: [1],
  s: 1.5,
  kati: 0.3,
  ic: 'isik',
  isik: '#ffd98a',
  if: () => fl('gn_gece'),
  soz: ['* Kilimin başında bir fener. Yanında çocuk yazısıyla bir tabela: "Bu gece: 2 masal. Belki 3."'],
});
kisiEkle('kale', {
  who: 'firinci',
  x: 3.6,
  z: 31.4,
  ry: -0.3,
  if: () => fl('gn_gece'),
  talk: async A => {
    await A.konus('firinci: Dün gece yine uyuyakalmışım masalın ortasında. Hiç sonunu bilmiyorum. Ne güzel, değil mi?');
    if (S.gonul.firin !== S.gun) {
      S.gonul.firin = S.gun;
      await A.konus('firinci: Al, bugünün simidi. Uykusunu almış bir fırıncının simidi başka olur.');
      A.give('simit', 2);
      A.save();
    }
  },
});
// ------------------------------------------------------------ 7. KURUM, İS, DUMAN
const TEZ = [-15.5, -1.5];
const uclu_koy = () => fl('son');
[
  ['kurum', TEZ[0] - 1.4, TEZ[1] + 1.5, 0.5],
  ['is', TEZ[0], TEZ[1] + 2, 0.2],
  ['duman', TEZ[0] + 1.5, TEZ[1] + 1.5, -0.2],
].forEach(([who, x, z, ry]) =>
  kisiEkle('koy', {
    who,
    x,
    z,
    ry,
    if: uclu_koy,
    talk: async A => {
      if (fl('gn_uclu')) {
        if (who === 'duman') {
          await A.konus('duman: Çorba hazır. Ottomonların da içsin. Sıra beklemek yok, sizde her zaman kredi var.');
          if ((await A.ask(['Bir tas çorba!', 'Sonra'])) === 0) await A.rest();
        } else
          await A.konus(
            who === 'is'
              ? 'is: Tuzunu ben atıyorum. Ağlamadan! Çoğu zaman.'
              : 'kurum: Müşterinin yarısı çorbaya geliyor. Öbür yarısı bana bakmaya. Birinci yarı daha kalabalık.',
          );
        return;
      }
      await A.konus(
        {
          kurum: 'kurum: İşsizlik bana yakışmıyor. Bana her şey yakışır oysa.',
          is: 'is: Köyde herkes bize gülümsüyor. Tuhaf. Kaşınıyorum.',
          duman: 'duman: Üç kişiyiz, sıfır işimiz var. Bölüyorum, olmuyor.',
        }[who],
      );
    },
  }),
);
zincir({
  id: 'gn_uclu',
  n: 'İyi Bir İş',
  kim: 'Kurum, İs ve Duman',
  acik: () => fl('son'),
  odul: 'Köyde her gün sıcak çorba, Bal Baklavası, 600 akçe',
  ver: [
    ['baklava', 3],
    ['ceviz', 2],
  ],
  akce: 600,
  adim: [
    {
      t: 'Köyde eski Lonca üçlüsüyle, Duman ile konuş.',
      sar: ['koy', 'duman'],
      do: async A => {
        await A.konus(
          'duman: Lonca kapandı. Üçümüzün ustalıkları şunlar: pelerin giymek, uzaktan bakmak, sis.',
          'kurum: Bir de yakışıklılık.',
          'duman: Köyde üç iş varmış. Üç kişiye üç iş. Hangimize hangisi, onu çözemedik. Sen bizi en çok yenen kişisin, bizi tanırsın.',
        );
        await A.esle({
          baslik: 'Kime hangi iş?',
          ipucu: 'Huylarını düşün: biri süslü, biri sulu gözlü, biri azarcı.',
          sol: ['Kurum', 'İs', 'Duman'],
          sag: ['Terziye ayna tutmak', 'Aşevinde soğan doğramak', 'Muhtara düzen vermek'],
        });
        await A.konus('duman: Mantıklı. Yarın başlıyoruz.', 'is: İlk iş günüm! Pelerinimi ütüleyeyim.');
        await A.perde(1);
        await A.wait(0.6);
        await A.perde(0);
        await A.konus(
          '* Ertesi gün.',
          'kurum: Aynayı tuttum. Ama kendime. Terzi, damadın kolunu paçaya dikmiş.',
          'duman: Muhtarı azarladım. Hoşuna gitmedi.',
          'is: Ben çok iyi soğan doğradım! Yalnız çorbaya ağladım. Kimse içemedi, deniz gibiydi.',
        );
      },
    },
    {
      t: "Üçlünün yeni fikrini İs'ten dinle.",
      sar: ['koy', 'is'],
      do: async A =>
        A.konus(
          'is: Dün gece düşündüm. Biz ayrı ayrı olmuyoruz.',
          'is: Ama hani vadide, tencerenin başında... O gün çorba güzeldi. Üçümüz yapmıştık. Dördümüz. Sen de oturmuştun.',
          'duman: Çorba tezgâhı. Üç kişilik tek iş. Kurum çağırır, ben düzen veririm, İs karıştırır.',
          'kurum: Tabelaya benim resmimi koyuyoruz.',
          'duman: Koymuyoruz. {ad}, bize ovadan malzeme lazım: soğan, mercimek, kimyon.',
        ),
    },
    {
      t: "Gelincik Ovası'ndan soğan, mercimek ve kimyon topla.",
      topla: {
        yer: [
          ['ova', -22, 33],
          ['ova', 18, 38],
          ['ova', 26, -14],
        ],
        esya: 'cuvalcik',
        ne: [
          ['#d9c08a', '#d9a05a'],
          ['#c8a878', '#c85a2a'],
          ['#e0d0a8', '#8a6a3a'],
        ],
        soz: [
          '* Bir çuval soğan. Gözlerin şimdiden doldu. İs haklıymış.',
          '* Bir çuval mercimek. Bir tanesi yere düştü. Karıncalar bayram etti.',
          '* Kimyon. Hapşırmamak için kendini tuttun. Ottomonun tutamadı.',
        ],
      },
      do: async A => A.konus("- Malzeme tamam. Köye, İs'e götür."),
    },
    {
      t: "Malzemeyi İs'e götür.",
      sar: ['koy', 'is'],
      do: async (A, F, n) => {
        const ku = A.bul('kurum'),
          du = A.bul('duman');
        A.esya('tencere', TEZ[0], TEZ[1] + 0.6, { s: 1.2 });
        const t = A.esya('terlik', F.p.x + 1, F.p.z + 1.4, { dy: 1.4 });
        A.sfx('kacti');
        await A.konus('* Köy yolundan bir terlik uçarak geldi. Hemen arkasından sahibi.');
        t.userData.kalk();
        const an = A.kisi('anne', n.x + 6, n.z + 7, { don: [n.x, n.z] });
        await A.yuru(an, n.x + 1.4, n.z + 2, { hiz: 4.2 });
        A.bak(n, an);
        A.jest(n, 'scared');
        A.kadraj([an, n, 'ben'], { d: 4.6 });
        await A.konus(
          'anne: Üç ay! Üç ayda bir mektup!',
          ['is: Yazdım ya anne! "Yakında" dedim!', 'is: Ama doğrusunu yazdım anne! "Sis yayıyoruz" dedim!', 'is: Yazdım ya anne! Tarifi yazdım!'][S.is_mektup ?? 0],
          [
            'anne: Yakında dediğin üç ay mı? Tavuk bile daha çabuk geliyor!',
            'anne: Onu okudum. Bir terlik de onun için getirdim.',
            'anne: Tarif yanlıştı! Yanlış tarifi düzeltmeye geldim ben buraya!',
          ][S.is_mektup ?? 0],
          'anne: Bu ne, pelerin mi? Çıkar onu, yıkayacağım.',
          '* Kapüşonun altından kıpkırmızı iki kulak çıktı. Kurum ile Duman yanlış yöne bakmak için çok uğraştı.',
          'anne: Siz ikiniz! Zayıflamışsınız. Durun, tencereyi görelim.',
        );
        await A.sirala({
          baslik: 'Annenin mercimek çorbası',
          ipucu: 'Önce ne yapılır?',
          parca: ['Soğanı kavur,', 'mercimeği kat,', 'suyunu ver,', 'en son, ağlamadan, tuzu at.'],
        });
        await A.konus(
          '* Anne bir kaşık aldı. Üç eski Lonca üyesi nefesini tuttu.',
          'anne: ...Tuzu az.',
          'anne: Ama olmuş. Oğlum, olmuş.',
          '* İs bu sefer gerçekten ağladı. Kimse "soğan" demedi.',
        );
        for (const q of [ku, du, n]) q && A.jest(q, 'happy');
        await A.konus('duman: Tezgâhın adı ne olsun?');
        const L = ['Üç Kaşık Çorbacısı', 'Sisli Tencere', 'Annemin Terliği'];
        S.tezgah = L[await A.ask(L)];
        await A.konus(`kurum: "${S.tezgah}." Tabelaya güzel gider. Resmimin altına.`, 'duman: Resim yok.');
      },
    },
  ],
});
sus('koy', 'tezgah', TEZ[0], TEZ[1] - 0.4, PR.stall('#7a5a9a', 1), { kati: 1.2, if: () => fl('gn_uclu') });
sus('koy', 'tezgah_kazan', TEZ[0] + 2.6, TEZ[1] + 0.6, 'tencere', {
  kati: 0.4,
  ic: 'koz',
  if: () => fl('gn_uclu'),
  soz: () => [`* "${S.tezgah}." Tencerenin yanında küçük bir terlik asılı. Uyarı olarak.`],
});
// ------------------------------------------------------------ 8. HATİCE NİNE
zincir({
  id: 'gn_nine',
  n: 'Terliğin Teki',
  kim: 'Hatice Nine',
  acik: () => fl('f_ova') && fl('an_veda'),
  odul: 'Bal Baklavası, çift çift patik, yeni komşular',
  ver: [
    ['baklava', 2],
    ['altin_yag', 3],
  ],
  adim: [
    {
      t: "Çınaraltı Köyü'nde Hatice Nine ile konuş.",
      sar: ['koy', 'nine'],
      do: async A =>
        A.konus(
          'nine: Seni uğurladığım gün terliğimin teki düşmüştü ya. Hâlâ yok! Kaç gündür tek ayak sekiyorum.',
          'nine: Köy yolunda düştü, doğu kapısına giderken. Ama bıraktığım yerde yok. Terlik dediğin yürümez ki.',
          '* Bir an durdu, düşündü. "Yürür mü yoksa?"',
        ),
    },
    {
      t: 'Köyün doğu yolunda terliğin izini sür.',
      yer: ['koy', 31, 1.4, 4],
      do: async A => {
        await A.konus('* Yolda küçük, yuvarlak pati izleri. Arada bir de sürüklenmiş bir şeyin çizgisi.');
        await A.izSur({
          t: 'Pati izlerini sür.',
          yol: [
            [31, 3.6],
            [27.6, 7.6],
            [24.4, 10.6],
            [21.4, 12.6],
          ],
          pusula: 1,
        });
        A.esya('terlik', 20.6, 13.4, { ne: [1], isik: '#ffe0a0', s: 1.3 });
        A.kam([21.6, 11.2, 1.4], [20.6, 13.4, 0.2]);
        await A.konus('* Terlik bir çalının dibinde duruyor. İçi ot ve tüy dolu. Tüylerin arasında üç minicik burun.', '* Burunların en küçüğü sana hapşırdı.');
        const c = await A.sec([
          ['Olduğu yerde bırak, sessizce git.', 'sefkat'],
          ['Üstüne yapraktan bir çatı yap.', 'cesaret'],
          ["Hatice Nine'ye soralım.", 'akil'],
        ]);
        await A.konus(
          [
            '* Parmak uçlarında geri çekildin. Ottomonun da. Onunki daha zordu.',
            '* Çatı biraz yamuk oldu. İçeriden memnun bir mırıltı geldi.',
            '* Terlik onundu ama artık başkalarının da eviydi. Zor soru. Nineler zor soruları sever.',
          ][c],
        );
      },
    },
    {
      t: "Terliğin nerede olduğunu Hatice Nine'ye anlat.",
      sar: ['koy', 'nine'],
      do: async A =>
        A.konus(
          'nine: Terliğimde bebek mi var?',
          'nine: ...Kaç tane?',
          'nine: ÜÇ MÜ? E, sıkışmışlardır!',
          '* İçeri gitti, öbür tekiyle döndü.',
          "nine: Bunu da götür. Biri yatak odası, biri salon olur. Bana da patik öreriz. Rıza'nın siyah koyunundan yün iste, kir göstermez.",
        ),
    },
    {
      t: "Ovadaki Çiftçi Rıza'dan patiklik yün iste.",
      sar: ['ova', 'riza'],
      do: async A =>
        A.konus(
          "riza: Hatice Nine'ye mi? Al, al! Hepsini al!",
          'riza: O kadın bana kırk yıl önce bir atkı ördü, hâlâ boynumda. Bir tek ilmeği kaçmadı.',
          'riza: Yalnız atkıya fazladan bir çift eldiven iliştirmişti. Küçücük. "Bu kime?" dedim, "Bilmem, elim durmadı" dedi.',
        ),
    },
    {
      t: "Yünü Hatice Nine'ye götür.",
      sar: ['koy', 'nine'],
      do: async A => {
        A.jest('ben', 'nod');
        await A.konus('* Şişler o akşam hiç durmadı. Tık tık tık. Sen iki masal dinledin, üç börek yedin.');
        await A.perde(1);
        await A.wait(0.5);
        await A.perde(0);
        await A.konus(
          'nine: Bitti! Bir çift bana.',
          '* Sonra kucağına baktı. Bir çift daha vardı. Daha küçük.',
          'nine: Ayol, bunu ne ara ördüm? Elim durmamış yine.',
          "nine: Kimin ayağına olur ki bu? Senin değil. Ece'nin değil. Sekiz yaşında birine olur bu.",
          '* Küçük patikleri sana verdi. "Sahibi çıkana kadar sende dursun," dedi. "Bana bakarken içim cız ediyor."',
        );
        set('patik');
        A.bilgi('Sahibini bekleyen patikler');
      },
    },
  ],
});
esyaEkle('koy', {
  id: 'terlik_ev',
  x: 20.6,
  z: 13.4,
  r: 1.7,
  t: 'Bak',
  ic: 'pati',
  esya: 'terlik',
  ne: [1],
  s: 1.3,
  if: () => adimNo('gn_nine') >= 2,
  do: async A => A.konus(fl('gn_nine') ? '* Biri yatak odası, biri salon. Salonda misafir var.' : '* Üç minicik burun. Uyuyorlar. Rüyada yürüyorlar.'),
});
sus('koy', 'terlik_ev2', 21.3, 13.9, 'terlik', { ry: 1.2, s: 1.3, if: () => adimNo('gn_nine') >= 3 });
// ------------------------------------------------------------ 9. ARAS
zincir({
  id: 'gn_aras',
  n: 'Kaybetmenin Ustası',
  kim: 'Aras',
  acik: () => fl('son'),
  odul: 'Bilge Cevizi, köy meydanında bir okul',
  ver: [
    ['ceviz', 4],
    ['borek', 3],
  ],
  adim: [
    {
      t: 'Köyde Aras ile konuş.',
      sar: ['koy', 'aras'],
      do: async A =>
        A.konus(
          'aras: Sana bir şey göstereceğim, gülersen küserim.',
          '* Kalın bir defter. Kapağında: "Yenilgilerim, Cilt 1."',
          'aras: Her yenilgiden sonra ne öğrendiğimi yazdım. Defter doldu! Yani en çok ben öğrenmişim!',
          'aras: Can ile Ece "Bize de öğret" diyor. Öğretmen olabilir miyim ki ben? Yalnız ilk ders saklambaç olsun diye tutturdular. Ebe de senmişsin.',
        ),
    },
    {
      t: 'Saklambaç! Köy meydanında ebe ol.',
      yer: ['koy', 6, 6, 5],
      gizle: ['ece', 'can', 'aras'],
      do: async A => {
        await A.konus('* Yüzünü çınara döndün. "Sekiz... dokuz... on! Önüm arkam sağım solum..."');
        const Y = [
            ['ece', 13.2, 12.2, 'ece: Beni nasıl buldun?! Çok sessizdim!', '* Bütün yol boyunca kıkırdamıştı.'],
            ['can', -8.2, -7.6, 'can: Ben saklanmıyordum. Düşünüyordum. Tamam, saklanıyordum.', '* Pantolonunun paçası dışarıdaydı.'],
            ['aras', -13.4, 12.4, 'aras: Hah! En son beni buldun! Bu bir ZAFER!', '* Defterini çıkarıp yazdı: "Saklambaç. Sonuncu bulundum. Öğrendiğim: Sabır."'],
          ],
          n = Y.map(([w, x, z]) => A.kisi(w, x, z, { ry: Math.atan2(x, z), poz: 'oturS' }));
        const ip = [
          'Kuzeydoğu evlerinin oradan kıkırtı geliyor.',
          'Kuleye giden tarafta bir paça görünüyor.',
          "Nine'nin evinin arkasında biri kahraman gibi nefes alıyor.",
        ];
        await A.gez({
          t: 'Saklananları bul! ' + ip[0],
          ust: 'Saklambaç',
          nokta: Y.map(([w, x, z, a, b], i) => ({
            x,
            z,
            r: 1.9,
            t: 'Sobe!',
            ic: 'el',
            do: async (A, F) => {
              A.poz(n[i], null);
              A.bak(n[i], 'ben');
              A.jest(n[i], 'happy');
              A.kadraj([n[i], 'ben'], { d: 3.4 });
              await A.konus(a, b);
            },
          })),
        });
      },
    },
    {
      t: "Aras'ın ilk dersine yardım et.",
      sar: ['koy', 'aras'],
      do: async (A, F, n) => {
        A.esya('tahta', n.x + 1.6, n.z + 1.2, { ry: -2.4 });
        await A.konus('aras: Tamam. Asıl ders. Konu: Kim kime karşı güçlü? Ben sorayım, sen bana yardım et. Yani onlara. Yani bana.');
        await A.ayikla({
          baslik: "Aras Hoca'nın ilk dersi",
          ipucu: 'Saldıran taraf güçlü mü, zayıf mı?',
          sol: 'Güçlü',
          sag: 'Zayıf',
          kart: [
            { alt: 'Su saldırıyor', t: 'Karşısında Köz var', y: 0, not: 'Su közü söndürür.' },
            { alt: 'Köz saldırıyor', t: 'Karşısında Yaprak var', y: 0, not: 'Köz yaprağı kavurur.' },
            { alt: 'Köz saldırıyor', t: 'Karşısında Su var', y: 1, not: 'Suya karşı köz cız eder, o kadar.' },
            { alt: 'Aras saldırıyor', t: 'Karşısında {ad} var'.replace('{ad}', S.name || 'sen'), y: 1, not: 'Deftere bakınız: Cilt 1.' },
          ],
        });
        await A.konus(
          'ece: Hocam, siz niye hep yeniliyorsunuz?',
          'aras: ...',
          '* Aras kızardı. Defterini kapattı. Sonra yeniden açtı.',
          'aras: Çünkü hep kendimden iyileriyle oynuyorum. Yenildiğim gün eve gidip bir şey öğreniyorum. Kazandığım gün yalnızca eve gidiyorum.',
          'can: Ben de yenilmek istiyorum!',
          'aras: Sırayla, sırayla.',
        );
      },
    },
    {
      t: "Aras'ın sana bir sözü var.",
      sar: ['koy', 'aras'],
      do: async A =>
        A.konus(
          'aras: Dede geçerken durdu, dersi dinledi. Sonra defterimi istedi. Baştan sona okudu.',
          'aras: "Altmış yıl fenercilik yaptım, benim defterim daha kalındır," dedi. "Yalnız ben kimseye göstermedim. Sen benden cesursun."',
          '* Gözlerini sildi. "Tebeşir tozu," dedi.',
          'aras: Cilt 2\'ye başladım. İlk sayfası senin. "Yenilgi: 0. Öğrendiğim: Arkadaş."',
        ),
    },
  ],
});
sus('koy', 'okul_tahta', 7.4, 5.6, 'tahta', {
  ry: -2.3,
  kati: 0.5,
  ic: 'kitap',
  if: () => adimNo('gn_aras') >= 3,
  soz: () => ['* Tahtada tebeşirle: "Bugünkü ders: Yenilmek. Yarınki ders: Bir daha denemek."'],
});
// ------------------------------------------------------------ 10. TEMEL REİS
zincir({
  id: 'gn_temel',
  n: 'Lüfer mi, Levrek mi?',
  kim: 'Temel Reis',
  acik: () => fl('f_liman') && fl('q_temel'),
  odul: 'Gök Yağı, 800 akçe, iki kişilik bir sandal',
  ver: [
    ['gok_yag', 3],
    ['ceviz', 2],
  ],
  akce: 800,
  adim: [
    {
      t: "Ak Teraslar'da Temel Reis ile konuş.",
      sar: ['teras', { tr: 'temel' }],
      do: async A => {
        await A.konus(
          'temel: Limana gitmişsin. ...Piraye Kaptan nasıl? Merak ettiğimden değil. Hava nasıl der gibi soruyorum.',
          'temel: Yirmi yıl önce küstük. Bir balık yüzünden. O "levrek" dedi, ben "lüfer" dedim.',
          'temel: Ona de ki... Yok, bir şey deme. Yani de ama ben demişim gibi olmasın.',
        );
        S.temel_soz = await A.sec([
          ['"Seni özlemiş" derim.', 'sefkat'],
          ['"Yeter artık, barışın" derim.', 'cesaret'],
          ['"Sandalı iki kişilik yapmış" derim.', 'akil'],
        ]);
        await A.konus(
          [
            'temel: Özlemek mi? Ben mi? ...Öyle deme. Yani de. Kısık sesle de.',
            'temel: Öyle dan diye mi? Piraye dan diyeni sever aslında.',
            'temel: Onu nereden bildin? Tahtası ucuzdu, ondan iki kişilik. ...Onu söyle.',
          ][S.temel_soz],
        );
      },
    },
    {
      t: "Yakamoz Limanı'nda Piraye Kaptan ile konuş.",
      sar: ['liman', 'piri'],
      do: async (A, F, n) => {
        await A.konus('piri: Temel mi? Temel diye birini tanımam.', '* Tanıyordu. Pusulasını tersten okuyordu.');
        await dogruSoz(A, [
          ['Lüfer olduğunu kabul edecekmişsin.', ['piri: LEVREKTİ O! Levrek! Pulundan belliydi! Git söyle!', '* Rıhtımdaki bütün martılar havalandı.']],
          ['Balığa ne oldu peki?', ['piri: Balığa mı?', '* Uzun bir sessizlik oldu.', 'piri: Yemedik ki. Biz bağrışırken martı kaptı.'], 1],
          ['Ben de küserim öyle.', ['piri: Aferin. Küsmek ciddi iştir. ...Yorucu ama.']],
        ]);
        await A.konus(
          ['* "Seni özlemiş," dedin. Kısık sesle.', '* "Yeter artık, barışın," dedin. Dan diye.', '* "Sandalı iki kişilik yapmış," dedin.'][S.temel_soz || 0],
        );
        A.jest(n, 'look');
        await A.konus(
          'piri: ...Yirmi yıl, bir martı yüzünden mi yani?',
          'piri: Peki. Ama önce o balık tutulacak. Bu denizden taze bir balık getir. Levrek mi, lüfer mi, birlikte bakacağız.',
        );
      },
    },
    {
      t: "Yakamoz Limanı'nda ya da Ak Teraslar'da oltayla bir balık tut, Piraye Kaptan'a götür.",
      sar: ['liman', 'piri'],
      hedef: () => (fl('gn_temel_b') ? ['liman', 38.8, 32.2] : ['liman', 2, 17]),
      if: () => fl('gn_temel_b'),
      bekle: ["piri: Balık yok, barış yok. Olta At düğmesi suya yaklaşınca çıkar. Oltan yoksa köydeki Can'a danış."],
      do: async A =>
        A.konus(
          'piri: Oho! Canlı canlı! Bu... Bu lüf... Yok. Bu levr...',
          'piri: Buna tek başıma karar veremem. Git, onu rıhtıma çağır. Yok, ben çağırdım. Çoktan. Yola çıkmıştır.',
        ),
    },
    {
      t: 'Rıhtımda iki reis bekliyor.',
      kisi: { z: 'liman', who: 'temel', x: 5.4, y: 8, ry: 1.2 },
      do: async (A, F, t) => {
        const p = A.kisi('piri', 7.4, 8.2, { don: [5.4, 8] });
        A.bak(t, p);
        A.kadraj([t, p, 'ben'], { d: 4.6 });
        await A.konus(
          '* Balığı ikisi birden tuttu. Biri başından, biri kuyruğundan. Yirmi yıldır ilk kez aynı şeyi tutuyorlardı.',
          'temel: Lüfer.',
          'piri: Levrek.',
          'temel: ...',
          'piri: ...',
        );
        A.sfx('kacti');
        A.damla(4, 12.6);
        A.jest(t, 'shake');
        A.jest(p, 'shake');
        await A.konus(
          '* Balık ikisinin de elinden kaydı, havada bir takla attı, denize döndü.',
          'piri: Kefaldi o.',
          'temel: Kefaldi değil mi?!',
          '* Önce Temel Reis güldü. Sonra Piraye Kaptan. Sonra rıhtım, martılar ve büyük ihtimalle kefal.',
          'temel: Sandal iki kişilik, Piraye.',
          'piri: Biliyorum. Boyasını da yanlış renk yapmışsın. Kayıyor mu bari?',
          'temel: {ad}, sandalın adını koyduk: "Dönen." İçinde hep bir boş yer olacak. Beklediği olan biner.',
        );
      },
    },
  ],
});
eklenti({ olay: (ad, v) => ad === 'balik' && adimNo('gn_temel') === 2 && !fl('gn_temel_b') && (set('gn_temel_b'), globalThis.F?.refresh()) });
sus('liman', 'sandal_donen', 8.6, 14.2, PR.boat('#4a9fe0'), { y: -0.1, ry: 0.4, if: () => fl('gn_temel') });
kisiEkle('liman', {
  who: 'temel',
  x: 5.4,
  z: 8,
  ry: 1.2,
  if: () => fl('gn_temel'),
  talk: async A => A.konus('temel: Sabah birlikte açıldık. Üç kere küstük, dört kere barıştık. Çok güzel gündü.'),
});
// ------------------------------------------------------------ 11. KERVANCI BEKİR
kisiEkle('o_kervan', {
  who: 'bekir',
  x: 2.8,
  z: -1.2,
  ry: 0.2,
  if: () => fl('f_bozkir'),
  talk: async A =>
    A.konus(
      fl('gn_bekir')
        ? 'bekir: Bu akşam çorbamı o kaşıkla içtim. Kırk yıldır içtiğim en iyi çorbaydı. Çorba aynı çorbaydı.'
        : 'bekir: Kırk yıl kervan güttüm. Deveden çok yük, yükten çok hikâye taşıdım.',
    ),
});
zincir({
  id: 'gn_bekir',
  n: 'Adsız Emanet',
  kim: 'Kervancı Bekir',
  acik: () => fl('f_bozkir'),
  odul: 'Bilge Cevizi, Gök Yağı, kırk yıllık bir düğümün çözülmesi',
  ver: [
    ['ceviz', 3],
    ['gok_yag', 3],
  ],
  adim: [
    {
      t: 'Kervansarayda Kervancı Bekir ile konuş.',
      sar: ['o_kervan', 'bekir'],
      do: async A => {
        A.esya('bohca', 3.7, -0.7, { dy: 0 });
        await A.konus(
          'bekir: Kırk yıl kervan güttüm, kimsenin emanetini kaybetmedim. Mektup, bilezik, bir keresinde bir keçi.',
          'bekir: Şimdi sandıkta bir tek bu kaldı. Küçük bir bohça. Kimin olduğunu unuttum.',
          '* Bohçada tahta bir kaşık, bir gömlek düğmesi, bir de kurumuş üzerlik dalı vardı.',
          'bekir: Eşya sahibini söyler derler. Benim kulağım ağır artık. Sen soruştur bakalım. Üzerliği yörükler bilir, düğmeyi Çoban Veli.',
        );
      },
    },
    {
      t: "Üzerlik dalını Yörük Elvan'a sor.",
      sar: ['bozkir', 'elvan'],
      do: async A =>
        A.konus(
          'elvan: Üzerlik bu. Bizim oradan.',
          'elvan: Analar yola çıkan evladının bohçasına koyar. Kem gözden korusun diye değil yalnız. Kokusunu alınca evi hatırlasın, dönsün diye.',
          'elvan: Bu dal hiç koklanmamış. Düğümü hiç açılmamış demek ki.',
        ),
    },
    {
      t: "Düğmeyi Çoban Veli'ye sor.",
      sar: ['bozkir', 'veli'],
      do: async A =>
        A.konus(
          'veli: Ver bakayım. Hımm. Çocuk gömleği düğmesi bu. On yaşında, bilemedin on bir.',
          'veli: İpi de duruyor bak, ilmeği sağlam. Ana dikişi. Koparılmamış, yedek konmuş. "Büyürken düğmen kopar" demiş koymuş.',
          'veli: O yaşta kervana çırak verilen çok olurdu eskiden. Bizim Bekir de öyle çıkmış yola.',
        ),
    },
    {
      t: "Öğrendiklerini Kervancı Bekir'e anlat.",
      sar: ['o_kervan', 'bekir'],
      do: async (A, F, n) => {
        A.esya('bohca', 3.7, -0.7, { dy: 0 });
        await A.konus('bekir: Anlat hele, ne söyledi bizim eşya?');
        await A.esle({
          baslik: 'Eşya ne söylüyor?',
          ipucu: 'Elvan ile Veli ne demişti?',
          sol: ['Üzerlik dalı', 'Gömlek düğmesi', 'Çözülmemiş düğüm'],
          sag: ['Annesi dönsün istemiş', 'Sahibi on yaşında bir çocuk', 'Sahibi onu hiç açmamış'],
        });
        await A.konus('bekir: On yaşında bir çırak, anası uğurlamış, bohçayı hiç açmamış... Vah yavrum. Kimmiş ki bu?');
        await dogruSoz(A, [
          ['Bir yolcu.', ['bekir: Bir yolcu tabii. Ama hangisi? Kervandan bin yolcu geçti.']],
          ['Küçük bir çırak.', ['bekir: Evet, evet. O yıl kervanda bir tek çırak vardı. O da...']],
          ['Sen.', ['* Kervansarayda bütün sesler durdu. Deve bile çiğnemeyi bıraktı.'], 1],
        ]);
        A.jest(n, 'shake');
        await A.konus(
          'bekir: Ben mi? Benim emanetim mi olurmuş? Ben hep başkalarının...',
          '* Kaşığı çevirdi. Sapında, çocuk eliyle kazınmış bir harf vardı: B.',
          'bekir: "Dönünce aç" demişti anam. Ben hiç dönmedim ki. Hep bir konak daha dedim.',
        );
        const c = await A.sec([
          ['Şimdi dönmüş say.', 'sefkat'],
          ['Aç! Birlikte açalım!', 'cesaret'],
          ['Emaneti sahibine teslim ettin.', 'akil'],
        ]);
        await A.konus(
          [
            'bekir: Sayılır mı ki? ...Üzerlik hâlâ kokuyor. Sayılırmış.',
            '* Bohçanın dibini birlikte açtınız.',
            'bekir: Ettim ya. Kırk yıl geç, ama tek parça. Ustalık budur.',
          ][c],
          '* Dipte, taş kesilmiş küçük bir peksimet vardı. Bekir onu yedi. Çok uzun sürdü.',
          'bekir: Anamın peksimeti hep sertti zaten.',
        );
      },
    },
  ],
});
// ------------------------------------------------------------ 12. KÜÇÜK ECE
zincir({
  id: 'gn_ece',
  n: 'Kabak Feneri Alayı',
  kim: 'Küçük Ece',
  acik: () => fl('f_vadi') && fl('q_ece'),
  odul: 'Gül Lokumu, Altın Yağ, geceleri ışıldayan bir meydan',
  ver: [
    ['lokum', 4],
    ['altin_yag', 4],
    ['ceviz', 1],
  ],
  adim: [
    {
      t: 'Köyde küçük Ece ile konuş.',
      sar: ['koy', 'ece'],
      do: async A =>
        A.konus(
          'ece: {ad}! Çok önemli bir işim var. Alay yapacağım!',
          'ece: Dalga geçmek olan alay değil. Fener alayı! Herkesin elinde ışık, hep birlikte yürüyeceğiz.',
          'ece: Üç kocaman kabak lazım. Ovadaki kabaklar en kafa kafalıları. Yani yuvarlakları.',
        ),
    },
    {
      t: "Gelincik Ovası'ndan üç kabak getir.",
      topla: {
        yer: [
          ['ova', 24, 38.6],
          ['ova', -34, 28],
          ['ova', -6, 20],
        ],
        esya: 'kabakfener',
        ne: [0, 0],
        soz: [
          '* Kocaman bir kabak. Kucağına sığmadı, ottomonuna yükledin. O da sana baktı.',
          '* Bir kabak daha. Bunun saçı var. Yok, sapıymış.',
          '* Üçüncü kabak yokuş aşağı kaçtı. Kovaladın. Kabak çok hızlıydı ama düz gidiyordu.',
        ],
      },
      do: async A => A.konus('- Üç kabak da tamam. Ece kaşığını bilemiş, bekliyor.'),
    },
    {
      t: "Kabakları Ece'ye götür, yüzlerini oyun.",
      sar: ['koy', 'ece'],
      do: async (A, F, n) => {
        S.kabak = [];
        for (const [i, s] of [
          'ece: Bu birincisi, alayın başı. Nasıl baksın?',
          "ece: Bu Can'ın. Ona benzesin.",
          "ece: Bu da... bu Nuri Dede'nin ikinci bardağının. Onun da bir ışığı olsun. Nasıl olsun yüzü?",
        ].entries()) {
          await A.konus(s);
          const c = await A.ask(['Gülsün.', 'Şaşırsın.', 'Uykulu olsun.']);
          S.kabak.push(c);
          const k = A.esya('kabakfener', n.x + 0.9, n.z + 1.1, { ne: [c, 1], isik: '#ffcf7a' });
          A.sfx('isilti');
          await A.konus(
            [
              ['ece: Gülen kabak! Dişi eksik ama benim de eksik.', 'ece: Uf, çok şaşırmış. Ne gördü acaba?', 'ece: Uyuyan bekçi! Olsun, kabaklar uyuyabilir.'],
              ['ece: Can bu kadar gülmez ama gülsün.', 'ece: Tıpkı Can! Kabak olduğuna o da şaşırmış.', "ece: Can'ın sabahki hâli!"],
              ['ece: Kime gülüyor, bilmiyoruz. Ama gülüyor.', 'ece: O da kim olduğunu merak ediyor galiba.', 'ece: Çok beklemiş, uykusu gelmiş.'],
            ][i][c],
          );
          k.userData.kalk();
        }
        await A.konus('ece: Bu gece! Herkes gelsin! Sen önde yürüyeceksin, çünkü senin fenerin gerçek.');
      },
    },
    {
      t: "Gece Ece'nin fener alayına öncülük et.",
      sar: ['koy', 'ece'],
      gece: 1,
      do: async (A, F, n) => {
        const kat = [],
          ekle = (w, x, z) => {
            const q = A.kisi(w, x, z, { tut: 'lamp' });
            kat.push(q);
            return q;
          };
        n.a.visible = false;
        ekle('ece', n.x, n.z);
        await A.konus('ece: Alay... yürüüü!');
        const D = [
          { x: -4.5, z: 7.6, w: 'can', s: ['can: Beni bekleyin! Kabağım uyuyakalmış!'] },
          { x: -8.6, z: 11, w: 'nine', s: ['nine: Terliklerimi giydim, geldim. Kim bu önden giden aslan?'] },
          { x: 3.6, z: 13.6, w: 'murat', s: ['murat: Ben yalnız bakacaktım... Verin bari şu feneri.'] },
          { x: 14, z: 4, w: 'zeynep', s: ['zeynep: Çocukken biz de yapardık bunu. Ne zaman bırakmışız?'] },
        ];
        await A.gez({
          t: 'Işıkları takip ettir! Kapıları çal, herkesi alaya kat.',
          ust: 'Fener Alayı',
          kare: dt => kat.forEach((q, i) => A.yanimda(q, dt, { yan: i % 2 ? 0.8 : -0.8, arka: 1.2 + i * 0.75 })),
          nokta: D.map(d => ({
            x: d.x,
            z: d.z,
            r: 2.2,
            t: 'Çağır',
            ic: 'fener',
            do: async () => {
              const q = ekle(d.w, d.x, d.z);
              A.bak(q, 'ben');
              A.kadraj([q, 'ben'], { d: 3.6 });
              A.sfx('nota' + (kat.length % 4));
              await A.konus(...d.s);
            },
          })),
        });
        kat.forEach((q, i) => {
          const a = 0.5 + (i / kat.length) * 2.4;
          q.a.position.set(3.4 + Math.sin(a) * 3.4, F.W.height(3.4 + Math.sin(a) * 3.4, 2.4 + Math.cos(a) * 3), 2.4 + Math.cos(a) * 3);
          q.want = Math.atan2(1.8 - q.a.position.x, -0.8 - q.a.position.z);
        });
        [0, 1, 2].forEach(i => A.esya('kabakfener', 2.2 + i * 1.1, 1.2, { ne: [S.kabak[i], 1], isik: '#ffcf7a' }));
        F.p.set(4.6, F.W.height(4.6, 5.4), 5.4);
        A.bak('ben', [1.8, -0.8]);
        A.kam([7.8, 7.6, 3], [2.6, 0.6, 1], 1.4);
        await A.konus('* Alay çınarın altında durdu. Kabaklar, el fenerleri, bir de sen.');
        await A.konus(
          ...(fl('son')
            ? ['* Büyük fener de yukarıdan bakıyordu. Bu gece onu kimse fark etmedi. Alınmadı.']
            : ['* Köyün büyük feneri sönüktü. Kimse ona bakmıyordu. Herkes birbirinin yüzüne bakıyordu.']),
          'ece: Bak dede! Bu üçüncü kabak senin ikinci bardağının!',
          '* Nuri Dede kabağa uzun uzun baktı.',
          'dede: Uzaktaki fener de böyle küçük görünür. İnsan "sönmüş" sanır. Yaklaşınca anlar ki kocamanmış.',
          'ece: Hangi uzaktaki fener?',
          'dede: ...Hangi?',
        );
        n.a.visible = true;
      },
    },
  ],
});
[0, 1, 2].forEach(i =>
  [0, 1, 2].forEach(c =>
    sus('koy', `kabak${i}${c}`, [4.6, 6, -1.6][i], [-3.4, 0.6, 1.2][i], 'kabakfener', {
      ne: [c, 1],
      ry: [0.6, -0.6, 0.4][i],
      isik: '#ffcf7a',
      if: () => fl('gn_ece') && S.kabak?.[i] === c,
      soz: i === 2 ? ['* İkinci bardağın kabağı. Her sabah biri yanına bir ceviz bırakıyor. Kim olduğunu soran yok.'] : null,
    }),
  ),
);
// ------------------------------------------------------------ 13. TÜCCAR HAYRİ
zincir({
  id: 'gn_hayri',
  n: 'Her Yerdeki Hayri',
  kim: 'Tüccar Hayri',
  acik: () => fl('f_doruk'),
  odul: 'Üç kardeşten üç hediye',
  ver: [
    ['altin_yag', 5],
    ['baklava', 2],
    ['gok_yag', 1],
  ],
  adim: [
    {
      t: "Ak Doruk'taki Tüccar Hayri'nin mendili dikkatini çekti.",
      sar: ['doruk', 'hayri'],
      do: async A => {
        await A.konus('* Hayri burnunu kırmızı bir mendille sildi. Oysa köyde mendili maviydi. Vadide sarı.', '* Bir de köyden buraya senden önce nasıl geldi?');
        const c = await A.sec([
          ['Kaç tanesin sen?', 'cesaret'],
          ['Mendilin değişmiş?', 'akil'],
        ]);
        await A.konus(
          c
            ? 'hayri: Mendil mi? Bende hep kırmızı olur. Annem kırmızı verdi bana.'
            : 'hayri: Kaç tane mi? Bir taneyim! Annem de "Sen bir tanesin" derdi. Yanındakine de derdi ama.',
          'hayri: Köyde mi görmüşsün beni? Ben köyde hiç bulunmadım ki!',
          '* Bir an ikiniz de sustunuz.',
          'hayri: ...Köydeki Hayri nasıl? Zayıflamış mı?',
        );
      },
    },
    {
      t: "Köydeki Tüccar Hayri'ye doruktaki Hayri'yi sor.",
      sar: ['koy', 'hayri'],
      do: async A =>
        A.konus(
          'hayri: Dorukta mı? Ben dorukta hiç durmam, üşürüm!',
          'hayri: Kırmızı mendil mi dedin? ...Hayri. O Hayri.',
          'hayri: Biz üç kardeşiz. Annem üçümüze de Hayri dedi. "Hangisi gelirse gelsin, ekmeği o alsın" diye.',
          'hayri: On beş yıl önce hesap defteri yüzünden ayrıldık. Üç akçe açık çıkmıştı. Vadidekine de sor bakalım, üç akçe onda mı?',
        ),
    },
    {
      t: "Vadideki Tüccar Hayri'ye üç akçeyi sor.",
      sar: ['vadi', 'hayri'],
      do: async A => {
        await A.konus(
          'hayri: Üç akçe mi? ÜÇ AKÇE Mİ?',
          '* Cebinden bir düğüm çıkardı. İçinde üç eski akçe.',
          'hayri: Ertesi gün buldum bunları. Astarın içine kaçmış. Söyleyemedim. Bir gün geçti, bir ay geçti, sonra on beş yıl geçti.',
          'hayri: Küçük bir utanç taşıdıkça ağırlaşıyormuş. Bak, şu üç akçe bir çuval kadar.',
        );
        const c = await A.sec([
          ['Bırak, birlikte taşıyalım.', 'sefkat'],
          ['Hadi gidip söyle!', 'cesaret'],
          ['Üçe bölünce birer akçe eder.', 'akil'],
        ]);
        await A.konus(
          [
            'hayri: Sen de tüccar olursan aç kalırsın. Ama dostun çok olur.',
            'hayri: Kapıyı çalıp "Hayri, ben Hayri" mi diyeceğim? ...Diyeceğim!',
            'hayri: Birer akçe... Hafifmiş. On beş yıldır bölmek aklıma gelmedi!',
          ][c],
          'hayri: Köyde buluşalım. Ötekine de haber salarım. Dükkâna da "Birazdan döneceğim" yazarım.',
        );
      },
    },
    {
      t: 'Köyde üç Hayri buluşuyor!',
      sar: ['koy', 'hayri'],
      do: async (A, F, n) => {
        const a = A.kisi('hayri', n.x + 7, n.z + 3, { don: [n.x, n.z] }),
          b = A.kisi('hayri', n.x - 6, n.z + 5, { don: [n.x, n.z] });
        A.kimlik({
          mavi: { ...P.hayri, n: 'Mavi Mendilli Hayri' },
          kirmizi: { ...P.hayri, n: 'Kırmızı Mendilli Hayri', pt: 0.88 },
          sari: { ...P.hayri, n: 'Sarı Mendilli Hayri', pt: 0.72 },
        });
        await Promise.all([A.yuru(a, n.x + 1.6, n.z + 1.4, { hiz: 2.6 }), A.yuru(b, n.x - 1.2, n.z + 1.8, { hiz: 2.6 })]);
        A.bak(a, n);
        A.bak(b, n);
        A.kadraj([n, a, b, 'ben'], { d: 4.8 });
        await A.konus(
          'mavi: Hayri.',
          'kirmizi: Hayri.',
          'sari: Hayri.',
          '* Ottomonun üçüne birden baktı, sonra sana, sonra yere oturdu.',
          'sari: Üç akçe bendeydi.',
          'kirmizi: Biliyoruz.',
          'sari: ...Biliyor muydunuz?',
          'mavi: On beş yıldır biliyoruz. Söylemeni bekliyorduk.',
          'kirmizi: Biz de ayıp olmasın diye başka diyarlara dükkân açtık.',
        );
        for (const q of [n, a, b]) A.jest(q, 'happy');
        await A.konus(
          '* Üç Hayri birbirine sarıldı. Hangisinin kolu hangisinin, uzun süre anlaşılmadı.',
          'mavi: Al bakalım, üçümüzden. İndirim yok ama. Kardeşlik başka, ticaret başka.',
        );
      },
    },
  ],
});
export const GONUL = ['lale', 'poyraz', 'kaya', 'yildiz', 'ayaz', 'gece', 'uclu', 'nine', 'aras', 'temel', 'bekir', 'ece', 'hayri'].map(k => 'gn_' + k);
export const gonulN = () => GONUL.filter(fl).length;
