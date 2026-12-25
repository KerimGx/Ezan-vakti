// Vefa Postası: elli yıl geç kalan mektuplar. Ak Sis'in sildiği adlar geri gelince sahiplerine tek tek götürülür.
import { Geo } from '../world/kit.js';
import * as M from '../world/mobilya.js';
import { S, addYaren, fl, set } from '../game/state.js';
import { make } from '../game/rules.js';
import { zincir } from '../game/adim.js';
import { esyaEkle, sar } from '../game/konuk.js';
import { gorevEkle } from './gorev.js';
import { KAF_EV } from '../world/yeni/kaf.js';
import { kapi } from './yan2.js';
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
/** oyuncuyu sahne yerine koyar */
const koy = (F, x, z, ry) => {
  F.p.set(x, F.W.height(x, z), z);
  F.hero.position.copy(F.p);
  F.ry = F.hero.rotation.y = ry;
};
/** zarfı açar, okurken okuma duruşuna geçer */
async function ac(A, n, ...L) {
  A.sfx('kumas');
  A.poz(n, 'mektup');
  await A.konus(...L);
  A.poz(n, null);
}
const MEKTUP = [];
/** bir teslimat: ada göre ortak alanları doldurur */
const posta = q => {
  if (!q.ek) MEKTUP.push(q.id);
  zincir({
    grup: 'gonul',
    ver: [['gok_yag', 1]],
    odul: 'Gök Yağı ve elli yıllık bir borcun hafifliği',
    ...q,
    n: 'Mektup: ' + q.n,
    acik: () => fl('vp_bas') && (!q.acik || q.acik()),
    duyum: `Zarfın üstünde: "${q.zarf}"`,
  });
};
const kalan = () => MEKTUP.filter(k => !fl(k)).length;

zincir({
  id: 'vp_bas',
  grup: 'gonul',
  n: 'Vefa Postası',
  kim: 'Vefa',
  acik: () => fl('son2'),
  duyum: 'Çınarın altında Vefa, dizine bir torba koymuş, zarfları güneşe tutuyor.',
  odul: 'Dokuz mektup, dokuz sahip',
  adim: [
    {
      t: 'Köyde Vefa ile konuş.',
      sar: ['koy', 'vefa'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.6 });
        A.esya('torba', n.x + 0.8, n.z + 0.7, {});
        await A.konus(
          'vefa: Bak ne geldi. Postacı Pembe adadan yollamış. Ak Sis zamanında adı silinen mektuplar. Adlar geri gelmiş.',
          '* Torbayı açtı. İçinden deniz, reçine, bir de çok eski kâğıt kokusu geldi.',
          'vefa: On yedisini kendi dağıtmış. Dokuzu kalmış. Hepsi elli yıllık. Hepsi benim gittiğim kıştan.',
          'vefa: Bir mektubun ulaşmaması nasıl olur, ben bilirim. Yazan "okudu da cevap vermedi" sanır. Bekleyen "yazmadı" sanır. İkisi de yanılır, ikisi de küser.',
        );
        const i = await A.ask(['Ben götürürüm!', 'Elli yıl sonra ne değişir ki?']);
        await A.konus(
          i ? 'vefa: Ben de elli yıl geç kaldım. Abim çayı yine de sıcak tuttu.' : 'vefa: Bacakların genç. Ben ancak çınarın öbür yanına kadar postacıyım.',
          'vefa: Zarfları deftere yazdım. Kiminin üstünde tam bir ad yok. Bulursun. Sen ad bulmakta iyisin.',
          '- Dokuz mektup görev defterine eklendi. İstediğin sırayla götürebilirsin.',
        );
      },
    },
  ],
});

// ------------------------------------------------------------ 1. büyümüş Hatice'ye
posta({
  id: 'vp_nine',
  n: "Büyümüş Hatice'ye",
  kim: 'Hatice Nine',
  zarf: "Çınaraltı Köyü, büyümüş Hatice'ye. Küçükken açmasın.",
  adim: [
    {
      t: "Mektubu köydeki Hatice Nine'ye ver.",
      sar: ['koy', 'nine'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.4 });
        await A.konus('nine: Bana mı? Kim yazar bana kuzum? Yazacak herkes zaten yemeğe geliyor.');
        await ac(
          A,
          n,
          '* Zarfı açtı. Yazı kocaman, eğri büğrüydü. "R" harflerinin hepsi ters duruyordu.',
          '* "Büyümüş Hatice. Ben küçük Hatice. On yaşındayım. Umarım dişlerin tamamdır."',
          'nine: Dört tane kaldı. Devam et.',
          '* "Sana üç sorum var. Bir: Böreği annem gibi yapabiliyor musun?"',
          'nine: Ondan iyi. Ama aramızda kalsın.',
          '* "İki: Korkunca ne yapıyorsun? Ben yorganın altına giriyorum."',
          '* Nine mektubu dizine indirdi. Köye baktı. Herkesin kapısının önüne.',
          'nine: Ben de yufka açıyorum küçüğüm. Herkesi örtecek kadar.',
          '* "Üç: Hâlâ ip atlıyor musun?"',
        );
        await A.konus('nine: ...', "nine: Ece'de ip vardır. Git al gel. Çocuğa cevap borçluyuz.");
      },
    },
    {
      t: "Ece'den ip iste.",
      sar: ['koy', 'ece'],
      do: async (A, F, n) => {
        await A.konus('ece: İp mi? Kime? ...NİNEME Mİ?', 'ece: NİNEM İP Mİ ATLAYACAK?');
        A.jest(n, 'happy');
        await A.konus(
          '* İpi verdi. Sonra geri aldı, düğümünü çözdü, yine verdi. "Yumuşak tarafı bu," dedi.',
          'ece: Ben çitin arkasından bakacağım. Bakmıyormuş gibi bakacağım.',
        );
      },
    },
    {
      t: "İpi Hatice Nine'ye götür.",
      sar: ['koy', 'nine'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 4.4 });
        await A.konus('nine: Çevir bakalım. Yavaş. ...O kadar yavaş değil.', '* İpin bir ucunu çite bağladın. Öbür ucu sendeydi. Tam yere değerken bas.');
        const g = await A.halka([n.x, n.z, 0.9], '#ffd98a', 1);
        A.jest(n, 'lift');
        A.sfx('isilti');
        A.parla(n.x, n.z, { n: 26, h: 0.5 });
        await A.konus(
          g > 1 ? '* Nine atladı. Bir kere. Tertemiz.' : '* İp biraz erken geldi. Nine bir saniye durdu, sonra yine de atladı. İp kenara çekildi sanki.',
          '* Köyün bütün tavukları sustu. Çitin arkasından biri "YAŞASIN!" dedi, sonra "ben yokum burada" dedi.',
          'nine: Yaz kuzum, yaz. "Evet. Bugün. Bir kere."',
          'nine: Altına da şunu yaz: "Dizim için özür dilerim, ona da sen iyi bakmamışsın, çok düşmüşsün."',
          '* Mektubu katladı. Cebine değil, un küpünün üstündeki rafa koydu. En sevdiği yer orasıydı.',
        );
      },
    },
  ],
});

// ------------------------------------------------------------ 2. ters taş
posta({
  id: 'vp_tas',
  n: 'Ters Taş',
  kim: 'Çiftçi Rıza',
  zarf: 'Gelincik Ovası, değirmene bakan evin oğluna.',
  adim: [
    {
      t: "Gelincik Ovası'nda Rıza'ya mektubunu ver.",
      sar: ['ova', 'riza'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.4 });
        await ac(
          A,
          n,
          '* "Evladım. Doğudaki değirmenin duvarını ben ördüm. Bir taşını ters koymuşum. Akşam olunca fark ettim."',
          "* \"Ertesi gün söyleyecektim, yağmur yağdı. Sonra ayıp oldu. Sonra ün saldım, 'Salim Usta'nın taşı kaymaz' dediler. Hiç söyleyemedim.\"",
          '* "Değirmen yıkılırsa benim yüzümdendir. Affet. Duvarcı Salim."',
        );
        await A.konus(
          'riza: Ters taş mı? Elli yıldır o duvara sırtımı dayarım. Hiç batmadı.',
          'riza: Adam bunu taşımış içinde. Taşı duvara koymuş, ağırlığını eve götürmüş.',
          'riza: Git bak hele, neredeymiş bu taş? Ben bakarsam sevgimden göremem.',
        );
      },
    },
    {
      t: 'Doğudaki değirmenin duvarında ters duran taşı bul.',
      esya: { z: 'ova', x: 31.5, y: 18.7, t: 'Duvara bak', ic: 'goz', isik: '#ffe9a8', isikB: 0.7, esya: 'rtas', ne: ['#d9c8b0'] },
      do: async A => {
        A.sfx('isilti');
        await A.konus(
          '* Doğruydu. Bir taş ters duruyordu. Dar yüzü dışarıda, geniş yüzü içeride. Yanında avuç kadar bir oyuk kalmıştı.',
          '* Oyuğun içinde bir serçe yuvası vardı. Eskisinin üstüne yenisi, onun üstüne daha yenisi. Kat kat. Elli kat belki.',
          '* Bir serçe başını çıkardı, "ne var" der gibi baktı.',
        );
      },
    },
    {
      t: "Gördüğünü Rıza'ya anlat.",
      sar: ['ova', 'riza'],
      do: async A => {
        await A.konus('* Anlattın. Rıza şapkasını çıkardı, içine baktı, taktı.');
        const i = await A.ask(['Düzeltecek misin?', 'Bence kalsın.']);
        await A.konus(
          i ? 'riza: Kalsın tabii! Kalsın!' : 'riza: Düzeltmek mi? Elli kuşak serçe o hatanın içinde büyümüş. Onlara ne diyeceğim?',
          "riza: Salim Usta'ya bir cevap yaz. Nereye gideceğini bilmiyorum ama yaz.",
          'riza: "Taş tam yerinde usta. Duvar sağlam. Kiracıların da selamı var."',
        );
      },
    },
  ],
});
sus('ova', 'serce_tas', 31.5, 18.7, 'rtas', {
  ne: ['#d9c8b0'],
  if: () => fl('vp_tas'),
  soz: ['* Duvarda küçük bir tahta: "Salim Usta\'nın Taşı. Lütfen düzeltmeyiniz."', '* İçeriden cik cik sesleri geliyor. Elli birinci kuşak.'],
});

// ------------------------------------------------------------ 3. iki kuruş
let tk_;
const tasKus = () =>
  (tk_ =
    tk_ ||
    new Geo()
      .cyl(0, 0, 0, 0.34, 0.3, 0.75, 8, '#d8cdb8')
      .cyl(0, 0.75, 0, 0.38, 0.38, 0.08, 8, '#efe6d2')
      .blob(0, 1.02, 0, [0.15, 0.16, 0.27], '#b9b2aa', { seg: 9, rows: 6, am: 0.03 })
      .blob(0, 1.2, 0.2, [0.1, 0.1, 0.11], '#b9b2aa', { seg: 8, rows: 6, am: 0.02 })
      .rod([0, 1.19, 0.29], [0, 1.17, 0.4], 0.03, 0.008, 5, '#8f8880')
      .blob(-0.14, 1.06, -0.03, [0.04, 0.1, 0.21], '#a49c94', { seg: 7, rows: 5, am: 0.02 })
      .blob(0.15, 1.08, -0.03, [0.05, 0.12, 0.24], '#f4ecd8', { seg: 7, rows: 5, am: 0, gl: 0.9 }));
posta({
  id: 'vp_kurus',
  n: 'İki Kuruş',
  kim: 'Usta Kaya',
  zarf: 'Peri Vadisi, taş dükkânı. İçinde para var, sallamayın.',
  adim: [
    {
      t: "Peri Vadisi'nde Usta Kaya'ya mektubunu ver.",
      sar: ['vadi', 'kaya'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.4 });
        A.sfx('para');
        await ac(
          A,
          n,
          '* Zarfı eğdi. Avcuna iki kuruş, bir de düğme düştü.',
          '* "Usta. Dükkânından bir taş kuş aldım. Kuşun parasını verdim, kanadının parasını unuttum. Üç köy sonra fark ettim."',
          '* "Dönmeye utandım. Kanat için iki kuruş. Geç kaldığım için bir düğme. Bekir oğlu Yusuf. Ak Teraslar, denizi gören incir ağacı."',
        );
        await A.konus(
          'kaya: O kuşu babam yontmuştu. Anlatırdı. "Kanadı benden hediye olsun" demiş adama.',
          'kaya: Adam duymamış demek. Çekiç sesinden.',
          'kaya: ...Elli yıl iki kuruşu içinde taşımış. Ben kırk yıldır taş taşırım. O kadar ağırını görmedim.',
          'kaya: Git evlat. O ağacı bul. Bir şey yazacağım, onu bırak oraya.',
          '* Küçük bir taşa üç kelime kazıdı. Taş tozunu üfledi. Taşı sana verdi.',
        );
      },
    },
    {
      t: "Ak Teraslar'da denizi gören incir ağacının dibinde taş kuşu bul.",
      esya: { z: 'teras', x: 17.4, y: 3.6, t: 'Kuşa bak', ic: 'goz', esya: tasKus() },
      do: async (A, F) => {
        koy(F, 16.3, 4.3, 2.2);
        A.kam([19.3, 7, 1.75], [17, 3.8, 1]);
        await A.konus(
          '* Küçük bir taş kuş, yüzü denize dönük. Bir kanadı mattı. Öbür kanadı cam gibi parlıyordu.',
          '* Biri o kanadı elli yıl boyunca okşamıştı. Hep o kanadı. Parasını veremediği kanadı.',
          "* Usta Kaya'nın taşını kuşun ayağının dibine bıraktın. Üstünde şöyle yazıyordu:",
          '* "KANADI HEDİYEYDİ."',
        );
        A.parla(17.4, 3.6, { h: 1.2, n: 18 });
      },
    },
  ],
});
sus('teras', 'taskus', 17.4, 3.6, tasKus(), {
  if: () => fl('vp_kurus'),
  kati: 0.4,
  soz: ['* Taş kuş denize bakıyor. Dibinde küçük bir taş: "KANADI HEDİYEYDİ."', '* Birisi yanına bir incir bırakmış. Mat kanadı da biraz parlamaya başlamış.'],
});

// ------------------------------------------------------------ 4. yıldızlar gündüz nereye gider
posta({
  id: 'vp_yildiz',
  n: 'Yıldızlar Nereye Gider?',
  kim: 'Yıldız',
  zarf: 'Kristal Mağara, yıldızlara bakan kişiye. Acele.',
  adim: [
    {
      t: "Kristal Mağara'da Yıldız'a mektubunu ver.",
      sar: ['magara', 'yildiz'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.4 });
        await ac(
          A,
          n,
          '* "Sayın yıldızcı. Yıldızlar gündüz nereye gidiyor?"',
          '* "Cevap gelene kadar gündüzleri yukarı bakmayacağım. Ayıp olmasın diye. Rasim, altı yaşında, İmbat Adası."',
        );
        await A.konus(
          'yildiz: Benden önceki yıldızcıya yazılmış. Altmış yıla yakın olmuş. ...Çocuk hâlâ bekliyor olabilir mi?',
          'yildiz: Birlikte yazalım. Doğru yazalım ama. Altı yaşındakiler yalanı hemen anlar. Yıldızlar gündüz nereye gider?',
        );
        for (;;) {
          const i = await A.ask(['Uyumaya.', 'Denizin altına.', 'Hiçbir yere. Güneş parlak, göremeyiz.']);
          if (i === 2) break;
          await A.konus(
            [
              'yildiz: Çok güzel. Ama yarın bir gündüz uyumaz da gökyüzüne bakarsa bize inanmaz.',
              'yildiz: Adada büyümüş. Denizin altını benden iyi bilir. Bir daha düşün.',
            ][i],
          );
        }
        await A.konus(
          '* Yıldız yazdı: "Sevgili Rasim. Hiçbir yere gitmiyorlar. Hep oradalar. Güneş çok parlak olduğu için göremiyoruz."',
          '* Biraz düşündü, bir satır daha ekledi: "Göremediğin şey gitmiş demek değildir."',
          'yildiz: Bunu kendime de astım bir yere. Al, uç!',
        );
      },
    },
    {
      t: "Cevabı İmbat Adası'nda Rasim'e götür.",
      sar: ['ada', 'rasim'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.4 });
        await A.konus('rasim: Bana mı? Mağaradan mı? Ben mağaraya hiç...', '* Zarfın arkasındaki çocuk yazısını gördü.', 'rasim: ...Ben yazdım bunu. Altı yaşındaydım.');
        await ac(A, n, '* "...Hep oradalar. Güneş çok parlak olduğu için göremiyoruz."');
        await A.konus(
          'rasim: "Cevap gelene kadar gündüzleri yukarı bakmayacağım" demişim. Unutmuşum gitmiş.',
          'rasim: Hep aşağı bakmışım. Denizin dibine. Yirmi yıl.',
          'rasim: Ondan mı dalgıç oldum ben?',
          '* Başını kaldırdı. Yavaş yavaş, boynu alışık değildi. Gökyüzü masmaviydi. Bir tane bile yıldız görünmüyordu.',
          'rasim: Hepsi orada yani. Şu anda. Bana bakıyorlar.',
        );
        if (fl('ky_sunger')) await A.konus('* İskeledeki çana baktı, sonra yine göğe. Kimi düşündüğünü anladın. Sormadın.');
        await A.konus('* El salladı. Gündüz vakti, bomboş bir gökyüzüne. İskelede kimse gülmedi. Nermin de salladı.');
        A.jest(n, 'wave');
      },
    },
  ],
});

// ------------------------------------------------------------ 5. yazısız mektup
posta({
  id: 'vp_cicek',
  n: 'Yazısız Mektup',
  kim: 'Ayaz',
  zarf: 'Ak Doruk, fener kulübesi. (Adresi başkasına yazdırılmış.)',
  adim: [
    {
      t: "Ak Doruk'ta Ayaz'a mektubu ver.",
      sar: ['doruk', 'ayaz'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.4 });
        await A.konus('* Ayaz zarfı açtı. İçinde yazı yoktu. Yalnız kurumuş bir çiçek vardı. Sarı bir çiğdem.');
        await A.ask(['Kâğıt düşmüş olabilir mi?', 'Bu bir şey mi demek?']);
        await A.konus(
          'ayaz: Anneannem yazma bilmezdi. Dedem de okuma. Dedem her kış burada feneri beklerdi. Anneannem aşağıda, ovada.',
          'ayaz: Çiğdem kar kalkınca açar. Yani: "Kar kalktı. Yol açık. Gel."',
          'ayaz: O yıl dedem geç inmiş. "Haber salmadın," demiş. Anneannem "saldım," demiş. İkisi de haklıymış. Bir hafta ayrı çorba içmişler.',
          '* Çiçeği iki parmağıyla tuttu. Buz gibi parmaklarıyla, erimesin der gibi.',
          "ayaz: Ovada bir bankları var. Lale'nin fenerinin orada. İkisi hep orada otururdu. Bunu oraya koyar mısın? Geç kaldı ama... yolu biliyor artık.",
        );
      },
    },
    {
      t: "Çiğdemi Gelincik Ovası'ndaki iki kişilik banka bırak.",
      esya: { z: 'ova', x: 10, y: -31.6, t: 'Çiçeği bırak', ic: 'el', esya: 'bank', kati: 0.8, r: 2.2 },
      do: async (A, F) => {
        A.kam([11.8, -28, 1.8], [10, -31.6, 0.6]);
        A.music('sessiz');
        await A.konus(
          '* İki kişilik bir banktı. İki yanı da aynı yerinden aşınmıştı.',
          '* Çiçeği sol yana koydun. Rüzgâr geldi, çiçeği aldı, sağ yana bıraktı.',
          '* Bir daha esmedi.',
        );
        A.parla(10, -31.6, { n: 14, h: 0.7 });
        await A.konus('* Bankın önünde toprak çatlamıştı. Çatlaktan sarı bir uç bakıyordu. Çiğdem mevsimi değildi.');
      },
    },
  ],
});
sus('ova', 'cigdem_bank', 10, -31.6, 'bank', {
  if: () => fl('vp_cicek'),
  kati: 0.8,
  t: 'Otur biraz',
  ic: 'el',
  soz: ['* Oturdun. Yanında bir kişilik yer vardı. Boş gibi durmuyordu.', '* Bankın önünde üç sarı çiğdem açmış.'],
});
let cg_;
const cigdem = () => {
  if (cg_) return cg_;
  const g = new Geo();
  for (const [x, z, h] of [
    [-0.3, 0, 0.3],
    [0.05, 0.12, 0.36],
    [0.34, -0.04, 0.27],
  ])
    g.rod([x, 0, z], [x, h, z], 0.015, 0.012, 5, '#7fbf6a').blob(x, h + 0.05, z, [0.055, 0.085, 0.055], '#ffc92e', { seg: 7, rows: 5, am: 0.05 });
  return (cg_ = g);
};
sus('ova', 'cigdem', 10, -30.5, cigdem(), { if: () => fl('vp_cicek') });

// ------------------------------------------------------------ 6. dikilmeyen tohum
let fd_;
const fide = () =>
  (fd_ =
    fd_ ||
    new Geo()
      .blob(0, 0.03, 0, [0.42, 0.09, 0.42], '#8a5f42', { seg: 10, rows: 5, am: 0.1 })
      .rod([0, 0, 0], [0.03, 0.62, 0], 0.03, 0.018, 6, '#8a6a48')
      .blob(0.03, 0.7, 0, [0.16, 0.13, 0.16], '#8fd86a', { seg: 7, rows: 5, am: 0.15 })
      .blob(0.17, 0.5, 0.05, [0.1, 0.05, 0.08], '#a5e87c', { seg: 6, rows: 4 })
      .blob(-0.12, 0.42, -0.03, [0.1, 0.05, 0.08], '#7fcf5e', { seg: 6, rows: 4 }));
posta({
  id: 'vp_tohum',
  n: 'Dikilmeyen Tohum',
  kim: 'Yaprak Ana',
  zarf: 'Fısıltı Ormanı, Ağaç Teyze.',
  acik: () => fl('f_orman'),
  adim: [
    {
      t: "Fısıltı Ormanı'nda Yaprak Ana'ya mektubunu ver.",
      sar: ['orman', 'yaprak'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.4 });
        await ac(
          A,
          n,
          '* "Ağaç Teyze. Bana verdiğin tohumu dikmedim. Yağmur yağacaktı, ıslanır diye korktum."',
          '* "Yolun kenarındaki yassı taşın altına sakladım, kuru kalsın. Söyleyince kızarsın diye söylemedim. Tohumların ıslanınca büyüdüğünü dün öğrendim. Özür dilerim."',
        );
        A.jest(n, 'happy');
        await A.konus(
          'yaprak: "Islanır diye." Ah kuzum. Ah.',
          'yaprak: Elli yıldır ormanda bir ses eksikti. Her baharda sayardım, bir fısıltı az çıkardı. Meğer taşın altında bekliyormuş.',
          'yaprak: Gözlerim yassı taşı seçemez artık. Batıdaki patikada olmalı. Sen bakar mısın?',
        );
      },
    },
    {
      t: 'Batı patikasındaki yassı taşın altına bak.',
      esya: { z: 'orman', x: -12, y: 2, t: 'Taşı kaldır', ic: 'el', esya: 'rtas', ne: ['#9aa68c'], s: 1.5, isik: '#c8ff9a', isikB: 0.6 },
      do: async A => {
        A.sfx('tik');
        await A.konus(
          '* Taşı kaldırdın. Altında bir kibrit kutusu, içinde pamuk, pamuğun içinde bir tohum. Üstünü bir mendille örtmüşler. Üşümesin diye.',
          '* Tohum kupkuru, küçücük ve çok inatçıydı.',
        );
      },
    },
    {
      t: "Tohumu Yaprak Ana'nın yanında dik.",
      sar: ['orman', 'yaprak'],
      do: async (A, F, n) => {
        await A.konus('yaprak: Ver bana değil. Sen dik. Ellerin genç, toprak genç eli sever.');
        A.poz('ben', 'topla');
        await A.es(1.2);
        A.sfx('su');
        A.poz('ben', null);
        const m = A.esya(fide(), 0.2, 36.6, { s: 0.05 });
        A.kam([2.6, 33.4, 1.6], [0.7, 37, 0.65]);
        await A.konus('* Toprağı açtın, bıraktın, örttün. Bir avuç su. Yaprak Ana eğilip toprağa bir şey fısıldadı. "Yağmurdan korkma," dedi galiba.');
        A.sfx('isilti');
        await A.gecis(2.6, k => m.scale.setScalar(0.05 + k * 0.95));
        A.parla(0.2, 36.6, { n: 24, h: 0.8 });
        await A.konus(
          'yaprak: Tohumun vakti geçmez evlat. Geç kaldım diye üzülen bir tek insandır.',
          '* Rüzgâr geçti. Bütün orman fısıldadı. Sonunda, en küçük, en ince bir ses daha.',
          'yaprak: ...Tamam oldu. Şimdi tamam.',
        );
      },
    },
  ],
});
sus('orman', 'fide', 0.2, 36.6, fide(), {
  s: 1.25,
  if: () => fl('vp_tohum'),
  soz: ['* Elli yaşında bir fidan. Boyu dizinde. Yağmur yağınca en çok o seviniyormuş.'],
});

// ------------------------------------------------------------ 7. denizi ilk kez gören torunuma
posta({
  id: 'vp_deniz',
  n: 'Denizi İlk Kez Görene',
  kim: 'Yörük Elvan',
  zarf: 'Denizi ilk kez gören torunuma.',
  acik: () => fl('f_bozkir'),
  adim: [
    {
      t: "Tuz Gölü Bozkırı'nda Yörük Elvan'a mektubunu ver.",
      sar: ['bozkir', 'elvan'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.4 });
        await A.konus(
          'elvan: Dedemin yazısı bu! Develerle limana tuz götürürdü. Beni götürmeye söz vermişti.',
          '* Zarfı çevirdi, kokladı, üstünü bir daha okudu. Açmadı.',
          'elvan: "Denizi ilk kez gören torunuma." Ben daha görmedim ki.',
          'elvan: Şimdi açarsam yalan olur. Dedem yalan sevmezdi.',
        );
        const i = await A.ask(['Öyleyse gidelim!', 'Liman o kadar uzak değil.']);
        await A.konus(
          i ? 'elvan: Uzak değil. Kırk yıldır uzak değil. İnsan yakın olana hep yarın gidiyor.' : 'elvan: Şimdi mi? Sürü... çadır... Şimdi. Tamam. Şimdi!',
          "elvan: Yakamoz Limanı'nın batı kıyısında buluşalım. Önce sen git. Geldiğimde yanımda biri olsun.",
        );
      },
    },
    {
      t: "Yakamoz Limanı'nın batı kıyısında Elvan ile buluş.",
      kisi: { z: 'liman', who: 'elvan', x: -19.6, y: 7.5, ry: 0 },
      do: async (A, F, n) => {
        koy(F, -18.2, 7.3, 0);
        A.kam([-16.6, 2.4, 2.3], [-19.2, 10, 1.15]);
        A.music('sessiz');
        await A.konus(
          '* Elvan kıyıda duruyordu. Elinde zarf. Gözleri kapalıydı.',
          'elvan: Sesini duyuyorum. Bozkırın rüzgârı gibi. Ama ıslak.',
          'elvan: Say. Üçe kadar.',
        );
        await A.ask(['Bir. İki. Üç.']);
        A.jest(n, 'scared');
        A.sfx('su');
        await A.konus('* Açtı.', 'elvan: ...', 'elvan: Hepsi mi? Hepsi su mu bunun?', 'elvan: Nerede bitiyor? ...Bitmiyor mu? Bozkır gibi. Bozkır gibi ama kıpırdıyor!');
        await ac(
          A,
          n,
          '* Zarfı açtı. Elleri titriyordu.',
          '* "Torunum. Demek gördün. Ben de ilk gördüğümde ağladım. Utandım, yüzümü denizle yıkadım."',
          '* "Merak etme, kimse anlamaz. Gözyaşı da tuzlu, o da. Soran olursa rüzgârdan dersin."',
        );
        await A.konus('* Elvan yüzünü sildi.', 'elvan: Rüzgârdan.', '* "Evet," dedin. "Çok esiyor."', '* Yaprak kıpırdamıyordu.');
        const m = await A.sec([
          ['Yanında dur, konuşma.', 'sefkat'],
          ['Ayakkabılarını çıkar, koş!', 'cesaret'],
          ['Dedesi ne derdi, sor.', 'akil'],
        ]);
        await A.konus(
          [
            '* Bir şey demedin. Dalgalar da kısa kısa konuştu. Uzun zaman öyle durdunuz. İyi geldi.',
            '* İkiniz de koştunuz. Deniz bileklerinize kadar geldi, "hoş geldin" dedi, gitti, unuttuğu bir şeyi almaya yine geldi.',
            'elvan: "Dönünce deveye anlat," derdi. "O da görmek ister ama gururundan söylemez."',
          ][m],
          "elvan: Bir avuç su götüreceğim bozkıra. Tuz Gölü'ne dökeceğim. Kardeşler onlar. Tanışsınlar.",
        );
      },
    },
  ],
});
sus('bozkir', 'deniz_sise', 6.6, 37.4, 'sise', {
  ne: [0],
  s: 1.3,
  if: () => fl('vp_deniz'),
  soz: ['* Bir şişe deniz. Üstünde bir etiket: "Dedemin borcu. Ödendi."', '* Kulağına tutunca hâlâ dalga sesi geliyor. Şişe bu, deniz kabuğu değil. Yine de geliyor.'],
});

// ------------------------------------------------------------ 8. eksik olan
posta({
  id: 'vp_corba',
  n: 'Eksik Olan',
  kim: 'Aşçı Fatma',
  zarf: 'Derin Şehir, Ortak Mutfak. Ablama.',
  adim: [
    {
      t: "Derin Şehir'deki Ortak Mutfak'ta Aşçı Fatma'ya mektubunu ver.",
      sar: ['o_mutfak', 'fatma'],
      hedef: () => kapi('o_mutfak'),
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.2 });
        await ac(
          A,
          n,
          '* "Abla. O gün çorban çok güzeldi. Ben \'nanesi eksik\' dedim. Sen kepçeyi bıraktın. Ben kapıyı çarptım, yaylaya gelin gittim."',
          '* "Nanesi eksik değildi. Herkes senin çorbanı övüyordu, kıskandım. Eksik olan bende idi. Affet. Emine."',
        );
        await A.konus(
          '* Fatma kepçeyi tencerenin içinde unuttu. Kepçe yavaş yavaş battı.',
          'fatma: Elli yıldır bu çorbaya nane koyarım. Her gün. İki avuç. "Eksik" demesin kimse diye.',
          'fatma: Emine... Bulut Yaylası\'nda, taş evde oturur. Ben hiç gitmedim. O da hiç gelmedi. İkimiz de "o küs" dedik.',
          '* Bir kavanoz doldurdu. Üstünü bezle bağladı. Düğümü üç kere sıktı.',
          'fatma: Sıcak yetişmez. Olsun. Isıtır.',
        );
      },
    },
    {
      t: "Çorbayı Bulut Yaylası'ndaki taş evde Emine Yenge'ye götür.",
      sar: ['o_yayla', 'emine2'],
      hedef: () => kapi('o_yayla'),
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.2 });
        await A.konus(
          'emine2: Ablam mı yolladı? ...Mektubum bugün mü ulaştı? BUGÜN MÜ?',
          'emine2: Ben elli yıl "okudu da cevap vermedi" dedim. Yemin ettim, bir daha yazmam dedim. Meğer o beni hiç...',
          '* Kavanozu ocağın kenarına koydu. Bekleyemedi. Soğukken bir kaşık aldı.',
          '* Uzun bir sessizlik oldu.',
          'emine2: Nanesi fazla.',
          '* Birbirinize baktınız. Sonra ikiniz de güldünüz. Emine Yenge gülerken ağlıyordu da, ama kaşığı bırakmadı.',
          'emine2: Yarın iniyorum aşağı. Yetmiş yaşında, yerin yedi kat altına. Söyle ablama, kepçeyi elinden bırakmasın. Bu sefer kapıyı yavaş kapatacağım. İçeriden.',
        );
        A.jest(n, 'happy');
      },
    },
  ],
});

// ------------------------------------------------------------ 9. boş şişeler
posta({
  id: 'vp_sise',
  n: 'Boş Şişeler',
  kim: 'Piraye Kaptan',
  zarf: 'Zarf yok. Bir ip, ipin ucunda bir mantar tıpa.',
  acik: () => fl('f_liman'),
  odul: 'Gök Yağı, her akşam okunacak iki satır',
  adim: [
    {
      t: "Yakamoz Limanı'nda Piraye Kaptan'a şişeleri sor.",
      sar: ['liman', 'piri'],
      do: async A =>
        A.konus(
          'piri: Mantar mı? Hah! Demek onun. Her sabah kıyıya bir şişe vurur, elli yıldır. İçi hep boş. Atacak oldum, atamadım. Sandıkta yüzlercesi var.',
          'piri: Dün gece birine lamba tuttum. İçinde yazı belirmiş! Hepsi aynı kelimeyle başlıyor: "Abi".',
          'piri: Bu sabah da üç tane vurmuş batı kıyısına. Topla da sandığı köye yollayalım. Sahibi belli artık.',
        ),
    },
    {
      t: 'Batı kıyısına vuran üç şişeyi topla.',
      topla: {
        yer: [
          ['liman', -15.5, 8],
          ['liman', -5, 8],
          ['liman', 7, 8],
        ],
        t: 'Şişeyi al',
        ic: 'el',
        esya: 'sise',
        isik: '#9fe8d8',
        isikB: 0.6,
        s: 1.2,
        soz: [
          '* "Abi, bugün kar yağdı. Senin yaptığın kardan adamın aynısını yaptım. Şapkasını rüzgâr aldı. Üşümüştür o da."',
          '* "Abi, bugün feneri yaktım. Sen de yaktın. Gördüm desem inanmazsın. Gördüm."',
          '* "Abi, bugün hiçbir şey olmadı. Onu yazayım dedim."',
        ],
      },
      do: async A => A.konus('* Üç şişe, üç gün. Elli yılda kaç gün var? Hesaplamaya başladın, vazgeçtin.', '- Piraye Kaptan sandığı köye yolladı. Nuri Dede bekliyor.'),
    },
    {
      t: "Şişeleri köyde Nuri Dede'ye götür.",
      sar: ['koy', 'dede'],
      do: async (A, F, n) => {
        const v = A.bul('vefa');
        A.kadraj([n, v || 'ben', 'ben'], { d: 4.2 });
        for (let i = 0; i < 6; i++) A.esya('sise', 2.2 + (i % 3) * 0.35, 1.4 + ((i / 3) | 0) * 0.35, { ry: i });
        await A.konus(
          '* Şişeleri çınarın altına dizdiniz. Köyün bütün masaları doldu, yine bitmedi.',
          'dede: Kaç tane bunlar?',
          'vefa: Her gün bir tane.',
          '* Nuri Dede hesapladı. Parmakları yetmedi. Durdu.',
          'dede: Ben de sana her akşam bir bardak koydum.',
          'vefa: Biliyorum abi.',
          'dede: Öyleyse her akşam bir şişe açarız. Elli yıl sürer.',
          'vefa: Abi, sen yetmiş beş yaşındasın.',
          'dede: ...Öyleyse iki tane açarız.',
        );
        A.jest(n, 'happy');
        if (v) A.jest(v, 'happy');
        await A.konus(
          '* İkisi de güldü. Aynı yerden başlayıp aynı yerde bitti gülüşleri.',
          '* İlk mantarı Nuri Dede çıkardı. İkinci mantarı Vefa. Okumayı sana bıraktılar. Gözlükler yine kayıptı.',
        );
      },
    },
  ],
});
sus('koy', 'siseler', 4.6, 2.2, 'sise', {
  s: 1.2,
  if: () => fl('vp_sise'),
  t: 'Oku',
  ic: 'kitap',
  soz: () => [
    '* Bu akşamın iki şişesi:',
    ...[
      ['* "Abi, bugün bir geyik geldi. Adını sordum. Söylemedi. Sen de böyleydin sabahları."', '* "Abi, ayakkabım küçüldü. Yani ben büyüdüm. Haberin olsun."'],
      ['* "Abi, bugün senin gibi öksürdüm. Kendi sesimden korktum, sonra sevindim."', '* "Abi, ninninin ikinci satırını unuttum sandım. Unutmamışım. Ağzım uyuyormuş."'],
      ['* "Abi, bugün aynaya baktım. Sen çıktın. Saçların ağarmış. Yakışmış."', '* "Abi, soğan çorbası yaptım. Seninki gibi olmadı. İki kere yaptım. Yine olmadı."'],
      ['* "Abi, bir yıldız kaydı. Dilek tutmadım. Zaten aynısını tutacaktım."', '* "Abi, bugün hiç üzülmedim. Bunu da bil istedim."'],
    ][(S.gun || 0) % 4],
  ],
});

// ------------------------------------------------------------ Suna'nın kapısı (yan görevi bitirene)
posta({
  id: 'vp_kapi',
  ek: 1,
  n: 'Kapının Cevabı',
  kim: 'Ressam Suna',
  zarf: 'Kaf Dağı, onuncu yeşili bulan kızımıza.',
  acik: () => fl('ky_yesil'),
  adim: [
    {
      t: "Kaf Dağı'nda Suna'ya evinden gelen mektubu ver.",
      sar: ['kaf', 'suna'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.4 });
        await A.konus('suna: ...Cevap mı geldi?', '* Fırçayı bıraktı. Ellerini önlüğüne sildi. Bir daha sildi. Eller çoktan temizdi.');
        await ac(
          A,
          n,
          '* "Kızım. Resmin geldi. Kapının yanına astık."',
          '* "Kapıyı on bir yıldır boyamadık. Boyamız yok değil. Senin vurduğun yer belli olsun istedik. Dönünce şaşırmayasın."',
          '* "Aralık bıraktık. İçeri soğuk giriyor. Çabuk gel."',
        );
        A.jest(n, 'hurt');
        await A.konus(
          '* Suna mektubu katladı. Açtı. Yine katladı.',
          'suna: Soğuk giriyormuş.',
          'suna: Dokuz yeşil denedim bu dağda. Hiçbirini götürmüyorum. Onuncusu zaten orada.',
          '* Şövalesini topladı. Bir ucunu bağladı, sonra geri çözdü. "Yarın sabah," dedi. "Bu gece bir resim daha. Senin için."',
        );
      },
    },
  ],
});
sus('koy', 'suna_resim2', 13.2, 5.4, M.tablo(0), {
  dy: 0.9,
  ry: -0.6,
  s: 1.2,
  if: () => fl('vp_kapi'),
  soz: ['* Suna\'nın resmi: Bir çınar, altında iki ihtiyar, etrafında bütün köy. Köşesinde bir not: "Kapıyı yavaş açtım. Çorba vardı."'],
});

// ------------------------------------------------------------ son mektup: adı olmayana
const KU = [KAF_EV.vefa[0], KAF_EV.vefa[1] + 5.8],
  AD_L = ['Duru', 'Pamuk', 'Hatır', 'Unutuş'];
zincir({
  id: 'vp_son',
  grup: 'gonul',
  n: 'Adı Olmayan Mektup',
  kim: 'Vefa',
  acik: () => fl('vp_bas') && !kalan(),
  duyum: 'Vefa torbayı ters çevirmiş, dibinde kalan son zarfa bakıyor.',
  odul: 'Üçüncü bardak ve çok eski bir dost',
  adim: [
    {
      t: 'Bütün mektuplar ulaştı. Köyde Vefa ile konuş.',
      sar: ['koy', 'vefa'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.4 });
        A.music('sessiz');
        await A.konus(
          'vefa: Torba bitti sandım. Dibinde bir zarf daha varmış. Üstünde hiçbir şey yazmıyor.',
          'vefa: Bunu ben yazmıştım. Elli yıl karşımda oturan birine. Adını bilmiyordum. Adı yoktu zaten.',
          '* "Unutuş" dedin.',
          'vefa: O ad değil evlat. Şikâyet.',
          'vefa: Feneri yakınca dağıldı ya... Gitmedi. Çok küçüldü. Son geceler kulübenin arkasından bir ses geliyordu. İnce, sis gibi bir ses. Ağlıyordu galiba. Ben de o sesi bilirim.',
          'vefa: Götürür müsün? Ben götürsem yine karşılıklı susarız. Alışmışız.',
        );
      },
    },
    {
      t: "Kaf Dağı'nda, Vefa'nın kulübesinin arkasındaki sese kulak ver.",
      yer: ['kaf', KU[0], KU[1], 4.5],
      do: async (A, F) => {
        const [x, z] = KU,
          u = A.kisi({ n: '???', m: 'unutus', pt: 1.2 }, x, z, { boy: 0.34, ry: 0 });
        A.kimlik({ u: u.who });
        A.kam([x + 1.9, z + 3, 1.3], [x, z, 0.4]);
        A.music('unutus');
        await A.konus('* Küçücüktü. Eskiden dağ kadardı, şimdi avuç kadar. Yüzünü duvara dönmüştü.', 'u: Herkes hatırladı. İyi. Güzel.', 'u: ...Beni kim hatırlayacak?');
        A.jest('ben', 'lift');
        A.sfx('kumas');
        await A.konus(
          "* Zarfı açtın. Vefa'nın çocuk yazısıydı.",
          '* "Sana. Adını bilmiyorum. Elli yıldır karşımda oturuyorsun. Önce kızgınsın sandım. Sonra anladım, sen de bekliyormuşsun."',
          '* "Bütün düğmeleri, ninnileri, verilmiş sözleri sen topladın. Çalmak için değil. Kimse almaya gelmedi diye. Bir bardak da sana koysaydım keşke."',
          '* Beyaz şey sana döndü. Yüzü olması gereken yerde, ilk defa, iki küçük nokta vardı. Göz olabilirdi.',
        );
        const i = await A.sec([
          ['Gel, bizimle yaşa.', 'sefkat'],
          ['Artık kimse seni unutmayacak. Söz.', 'cesaret'],
          ['Birinin hatırlaması gerekirse, onlara sen yardım et.', 'akil'],
        ]);
        await A.konus(
          [
            'u: Bizim... mizim. Biz. O kelimenin içinde ben de var mıyım?',
            'u: Söz mü? Bende çok söz var. Hepsi tutulmamış. ...Bu ilk tutulan olsun.',
            'u: Saklamayı bilirim. Geri vermeyi bilmiyorum. Öğrenir miyim?',
          ][i],
          'u: Bir ad... Şikâyet olmayan bir ad verir misin bana?',
        );
        const a = await A.ask(AD_L);
        A.sfx('isilti');
        A.parla(x, z, { n: 40, h: 0.6 });
        await A.konus(
          a === 3 ? 'u: Eski adım mı? ...Sen söyleyince şikâyet gibi olmadı.' : `u: ${AD_L[a]}. ${AD_L[a]}... Kısa. Unutulmaz.`,
          '* Beyazlığı biraz parladı. Bir adım attı. Arkasında sis değil, küçük bir ışık izi kaldı.',
        );
        if (!S.got.unutus) {
          const y = make('unutus', Math.min(70, Math.max(60, S.team[0]?.lv || 60)), a === 3 ? {} : { nick: AD_L[a] }),
            nere = addYaren(y);
          A.sfx('hazine');
          A.bilgi(nere === 'team' ? `${AD_L[a]} yarenin oldu!` : `${AD_L[a]} yarenin oldu, seni Yaren Bahçesi'nde bekliyor!`);
        }
        S.unutus_ad = AD_L[a];
        A.jest(u, 'happy');
        await A.konus('* Avcuna tırmandı. Hiç ağırlığı yoktu. Ama oradaydı.');
      },
    },
    {
      t: "Köye dön, Nuri Dede'nin yanına uğra.",
      sar: ['koy', 'dede'],
      do: async (A, F, n) => {
        const v = A.bul('vefa');
        A.kadraj([n, v || 'ben', 'ben'], { d: 4 });
        const u = A.kisi({ n: S.unutus_ad || 'Unutuş', m: 'unutus', pt: 1.2 }, 2.6, 1.2, { boy: 0.34, ry: Math.PI });
        A.kimlik({ u: u.who });
        await A.konus(
          'dede: Bu küçük de kim?',
          `* "${S.unutus_ad || 'Unutuş'}," dedin. "Bizden."`,
          'dede: İyi. Otursun. Şeker kaç tane?',
          '* Beyaz şey uzun uzun düşündü. Ona daha önce hiç soru sorulmamıştı.',
          'u: ...İki.',
          'vefa: İki şeker benim! ...Peki. Paylaşırız.',
        );
        A.sfx('dem');
        A.esya('bardak', 2.6, 0.7, { dy: 0.02, s: 1.4 });
        await A.konus(
          '* Nuri Dede üçüncü bardağı doldurdu. Elleri hiç titremedi.',
          'dede: Biz bu köyde bardak saymayız evlat. Gelen oturur.',
          '* Akşam oldu. Bir yerlerde biri bir ismi unuttu. Hemen sonra, nedense, hatırladı.',
        );
      },
    },
  ],
});
sus('koy', 'ucuncu_bardak', 2.6, 0.75, 'bardak', {
  dy: 0.02,
  s: 1.4,
  if: () => fl('vp_son'),
  soz: () => [`* Üçüncü bardak. İki şekerli. ${S.unutus_ad || 'Unutuş'} her akşam bir yudum alıp gerisini çiçeklere veriyormuş.`],
});
gorevEkle({
  id: 'vp_hepsi',
  grup: 'gonul',
  n: 'Vefa Postası',
  kim: 'Vefa',
  t: () => (kalan() ? 'Elli yıllık mektupları sahiplerine götür.' : "Son mektup için Vefa'ya dön."),
  hedef: () => null,
  ileri: () => [MEKTUP.length - kalan(), MEKTUP.length],
  alindi: () => fl('vp_bas'),
  bitti: () => fl('vp_son'),
  acik: () => false,
  odul: 'Son zarfın sahibi',
});

// ================================================================ Vefa Gecesi'nden sonra: kişilerin yeni sözleri (bir kez, sonra eski sohbetler)
const SONRA = {
  koy: {
    dede: [
      ['dede: Elli yıl aynı saatte çay demledim, demimi beğenen olmadı. Vefa "acı olmuş" dedi dün. Öyle sevindim ki.'],
      ['dede: Fener mi? Onu artık sırayla yakıyoruz. Bir akşam ben, bir akşam o. Sen gelirsen üç günde bire düşer.'],
    ],
    nine: [
      [
        'nine: Bizim ihtiyarlar börekte de yarışır oldu. Biri "ben altı yedim" diyor, öbürü "ben sekiz yaşımdan alacaklıyım" diyor.',
        'nine: Tepsiyi büyüttüm. Tartışmayı bitiren tek şey budur.',
      ],
    ],
    ece: [
      [
        'ece: Vefa Dede bana dürbününü verdi! Bir gün için. Tersinden bakınca herkes küçücük oluyor. Düzünden bakınca... yine küçücük ama yakın.',
        'ece: Kaf\'taki çiçeğe mektup yazdım. "Nasılsın" dedim. Çiçekler geç cevap veriyormuş. Bekliyorum.',
      ],
    ],
    aras: [
      [
        'aras: Cilt 2 bitti sayılır! İçinde üç yengi var. Bir de "yenildim ama çok güzeldi" diye bir bölüm açtım. En kalın bölüm o.',
        'aras: Birinci cildi sakla sen. Olur da bir daha unutursam okursun. Unutmam ama. Kolay kolay.',
      ],
    ],
    gece: [
      [
        'gece: Geceleri artık uyuyorum. İlk hafta fener söner diye üç kere kalktım. Vefa kapıda oturuyordu. "Ben bakarım," dedi. "Benim uykum elli yıllık birikti."',
        'gece: Bir bekçinin duyabileceği en güzel cümle buymuş: "Sen yat, ben bakarım."',
      ],
    ],
    zeynep: [['zeynep: Unutulmuş kelimeler defteri tutuyorum. Dün Nuri Dede "mırıldak" dedi. Ne demek diye sordum, o da unutmuş. Yazdım. Bekliyoruz.']],
    murat: [['murat: Vefa Amca bana dağda nasıl ateş yaktığını anlattı. Bir kibritle altı gün! Ben bir kibritle altı kibrit daha yaktım. O başkaymış.']],
  },
  ova: {
    lale: [
      [
        "lale: Kaf'taki fener yanınca değirmenler bir an durdu, sonra hepsi aynı anda döndü. Selam verdiler bence.",
        'lale: O geceden beri sessizlik daha kısa sürüyor. Ya da ben daha uzun dinliyorum.',
      ],
    ],
    riza: [['riza: Dağdan bir amca gelmiş köye, elli yıl kayıpmış. Ben de kaybolan kuzuyu elli dakika ararım, sinirim bozulur. Abisi nasıl dayanmış?']],
  },
  teras: { poyraz: [['poyraz: Ufukta on dört ışık saydım. Sonra bir daha saydım, çünkü... çünkü güzeldi. Hata payı sıfır. Sevinç payı yüksek.']] },
  vadi: { kaya: [['kaya: Bir taş aldım, iki ihtiyar yontacağım. Biri önde, biri arkada. ...Yok. Yan yana. Bir daha başlıyorum.']] },
  magara: { yildiz: [['yildiz: Haritama on dördüncü yıldızı ekledim. Kaf hep boş duruyordu orada. Boşluk sanıyordum. Yazılmayı bekleyen bir yermiş.']] },
  doruk: {
    ayaz: [
      [
        'ayaz: Vefa\'nın dağı benimkinden de soğukmuş. Sordum: "Nasıl dayandın?" "Çay demledim," dedi. "İki bardak."',
        'ayaz: ...Ben de artık iki bardak koyuyorum. İkincisini bazen kedi içiyor.',
      ],
    ],
  },
  liman: {
    piri: [['piri: Haritama o adayı ben yazdım! Kendi elimle! Artık gidince nereye gittiğimi hatırlıyorum. Zeytinleri kimin verdiğini de. Borcum varmış meğer.']],
  },
  orman: { yaprak: [['yaprak: Ağaçlar o gece çiçek açtı. Mevsimi değildi. Sordum. "Biri döndü ya," dediler.']] },
  bozkir: { elvan: [['elvan: Bozkırdan bakınca en uzaktaki ışık seninki değilmiş, onunkiymiş. Develer bile o yöne döndü yattı.']] },
  ada: {
    beste: [
      [
        "beste: En eski çanı Vefa Dede'ye yolladım. Geri yollamış. İçine yeni bir harf kazımış: benimkini. B.",
        'beste: Şimdi çan "Ve... Be..." diye çalıyor. Kekeme bir çan. Çok seviyorum.',
      ],
    ],
  },
  derin: {
    halit: [["halit: O küçük oğlan döndü geldi, kapıda kendi E'sini buldu. Eğildi, parmağını soktu harfe. Parmak sığmadı artık. Bir güldü ki, sekiz kat yankılandı."]],
  },
  yayla: {
    gokce: [
      [
        'gokce: Vefa Dede geldi, tulum istedi! Çaldım, ağladı, bir daha istedi. "Dayanamıyorsan niye istiyorsun?" dedim. "Dayanabildiğim için," dedi. Uy anam, ben de ağladım!',
      ],
    ],
  },
};
for (const z in SONRA)
  for (const k in SONRA[z])
    SONRA[z][k].forEach((L, i) =>
      sar(z, k, {
        if: () => fl('son2') && !fl(`sn_${k}${i}`) && (!i || fl('vp_bas')),
        do: async A => {
          await A.konus(...L);
          set(`sn_${k}${i}`);
        },
      }),
    );
