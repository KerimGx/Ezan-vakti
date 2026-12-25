// Birinci Kitap'ın küçük anları: yol üstünde kendiliğinden başlayan ya da bir kişiyle konuşunca açılan kısa sahneler.
// Seçenekler S.huyum'a işler; bayraklar an_<ad>
import { S, fl, set } from '../game/state.js';
import { STORY, P } from './story.js';
import { an, birKez, esyaEkle, sar } from '../game/konuk.js';
import './kisiler.js';
import './story2.js';
const mills = () => [0, 1, 2].filter(i => fl('mill' + i)).length,
  inci = () => [0, 1, 2].filter(i => fl('inci' + i)).length,
  uclu = () => [1, 2, 3].filter(i => fl('t_uclu' + i)).length,
  mesale = () => [0, 1, 2].filter(i => fl('mesale' + i)).length;
// ------------------------------------------------------------ KÖY
an(
  {
    id: 'veda',
    z: 'koy',
    yer: [36, 1],
    r: 5,
    if: () => fl('t_aras0') && !fl('ova_giris'),
    gizle: ['nine'],
    async do(A, F) {
      const n = A.kisi('nine', F.p.x - 8, F.p.z + 0.6, { don: [F.p.x, F.p.z] });
      A.yuru(n, F.p.x - 1.7, F.p.z + 0.3, { hiz: 3.4 });
      await A.konus('* Arkandan terlik sesi geldi. Telaşlı, tek tek.');
      await A.es(0.8);
      A.bak('ben', n);
      A.kadraj([n, 'ben'], { d: 4 });
      await A.konus(
        'nine: Dur kuzum, dur! Terliğimin teki yolda kaldı.',
        'nine: Azıksız yola çıkılır mı? Al şu çıkını. Börek kavgadan önce yenir. Yarısında kavga biter zaten.',
        'nine: Korkuyor musun?',
      );
      const c = await A.sec([
        ['Köyü bırakmak zor geliyor.', 'sefkat'],
        ['Hiç korkmuyorum!', 'cesaret'],
        ['Korkuyorum ama planım var.', 'akil'],
      ]);
      await A.konus(
        [
          'nine: Köy bir yere gitmez. Bıraktığın yerde, terliğimin tekiyle bekler.',
          'nine: Ben de ilk günümde öyle demiştim. Sonra bir tavuktan kaçtım.',
          'nine: Planı olan yolda kalmaz. Ama içine bir de mola koy, e mi?',
        ][c],
        'nine: Hadi git. Arkana bakma. Bakarsan ağladığımı görürsün.',
        '* Baktın. Ağlıyordu, bir yandan da terliğiyle el sallıyordu.',
      );
      A.jest(n, 'wave');
      A.give('simit', 2);
      A.give('borek', 1);
      A.cik(n, F.p.x - 12, F.p.z + 1, 2.4);
      await A.es(0.5);
    },
  },
  {
    id: 'oyun',
    z: 'koy',
    yer: [8.6, 9],
    r: 5.5,
    if: () => fl('f_ova') && !fl('son'),
    gizle: ['ece', 'can'],
    gor: [
      ['ece', 7, 10, { ry: 1.2 }],
      ['can', 9, 10.6, { ry: -1.4 }],
    ],
    async do(A, F, [ece, can]) {
      A.esya('elfener', 8, 10.9, { ne: [1], s: 0.8, isik: '#ffd98a' });
      A.kadraj([ece, can, 'ben'], { d: 4.6 });
      A.bak(ece, 'ben');
      await A.konus(
        '* Ece bir kabağın içini oymuş, sapına kaşık takmış. Buna fener diyor.',
        'ece: Ben bekçiyim! Can da Sis oluyor.',
        'can: Ben hep Sis oluyorum. Sis olmak çok sıkıcı, hiç konuşmuyor.',
        'ece: Konuşuyor. "Huuu" diyor.',
        'can: O konuşmak değil ki.',
        'ece: {ad}! Sen karar ver.',
      );
      const c = await A.sec([
        ['Sis ben olurum.', 'sefkat'],
        ['Can bekçi olsun, Ece Sis!', 'cesaret'],
        ['Her turda değişin.', 'akil'],
      ]);
      if (c === 0) {
        A.jest('ben', 'scared');
        A.jest(can, 'happy');
        await A.konus('can: Oley!', '* Üç tur Sis oldun. Üçünde de yenildin. Üçüncüde biraz fazla gerçekçi yenildin, dizin çimen oldu.');
      } else if (c === 1) {
        A.jest(ece, 'lift');
        await A.konus('ece: Huuu. Huuuuu!', 'can: Vay! Çok iyi yapıyor!', 'ece: Sis olmak güzelmiş. Herkes kaçıyor.');
      } else
        await A.konus(
          'can: O zaman Sis de bazen yener mi?',
          'ece: Yenemez. Fener var ya.',
          'can: Fener sönerse?',
          '* İkisi de kabağa baktı. Ece kabağı biraz daha sıkı tuttu.',
        );
      A.jest(ece, 'happy');
      await A.konus(
        'ece: Büyüyünce en uzaktaki fener benim olacak.',
        'can: En uzaktaki nerede ki?',
        'ece: Bilmiyorum. Nuri Dede bir kere söyledi. Sonra söylediğini unuttu.',
      );
    },
  },
);
esyaEkle('koy', {
  id: 'cay_koy',
  x: 3.9,
  z: -2,
  r: 1.3,
  t: 'Bak',
  ic: 'cay',
  esya: 'cayTabure',
  ne: [1, 1],
  if: () => !fl('k2_vefa'),
  do: async A => {
    await A.konus('* Bir tabure, iki bardak çay. Biri yarım. Öteki ağzına kadar dolu ve buz gibi.');
    if (!fl('im_cay1')) {
      set('im_cay1');
      await A.konus('dede: Onu bırak evladım. O şeyin... Neyse. Dursun.');
    } else await A.konus('* Dolu olanın başında hâlâ kimse yok.');
  },
});
sar(
  'koy',
  'dede',
  birKez(
    'an_iki_bardak',
    () => fl('son') && !fl('k2'),
    async A => {
      await A.konus('dede: Otur evladım. Çay koydum.', '* Tepside iki bardak vardı. İkisini de sana uzatmadı. Üçüncüyü doldurdu.');
      const i = await A.ask(['Bu ikinci bardak kimin?', 'Biri mi gelecek?']);
      await A.konus(
        i ? 'dede: Kim gelecek ki bu saatte? ...Kim gelecekti?' : 'dede: Kimsenin. Alışkanlık.',
        'dede: Altmış yıldır her akşam iki bardak. Elim koyar, aklım sormaz.',
        '* Fenerin ışığı bardağa vurdu. Bir an sanki kenarında bir ad yazacaktı. Yazmadı.',
      );
    },
  ),
);
// ------------------------------------------------------------ OVA
an(
  {
    id: 'aras_kusku',
    z: 'ova',
    yer: [-10, 9.6],
    r: 5,
    if: () => mills() >= 1 && !fl('f_ova'),
    gor: [['aras', -9, 11.4, { ry: 2.8, poz: 'otur' }]],
    async do(A, F, [a]) {
      A.kadraj([a, 'ben'], { d: 4 });
      await A.konus('* Aras yol kenarına oturmuş, papatya yoluyor. "Fenerci... değil... fenerci... değil..."');
      A.poz(a, null);
      A.bak(a, 'ben');
      await A.konus('aras: Ha. Sen misin. Değirmeni döndürmüşsün, bütün ova duydu.', 'aras: Dede feneri sana verdi ya... Ben hemen arkandaydım. Elimi bile uzatmıştım.');
      const c = await A.sec([
        ['İstersen sırayla taşırız.', 'sefkat'],
        ['O zaman yetiş, yan yana gidelim!', 'cesaret'],
        ['Neden bana verdi, ben de bilmiyorum.', 'akil'],
      ]);
      S.aras_yol = c;
      await A.konus(
        [
          'aras: Sırayla mı? ...Yok. Acıyarak verilen fener ısıtmaz. Ama söyledin ya, aklımda.',
          'aras: Yetişirim! Hatta geçerim! Beni arkada değil, önde ara!',
          'aras: Dürüst cevap. Sinir bozucu ama dürüst.',
        ][c],
        'aras: Ben de kendi yolumu bulacağım. Dede de görecek.',
        '* Elinde son yaprak kalmıştı. "Değil" çıkmıştı. Onu yere atmadı, cebine koydu.',
      );
      A.cik(a, 6, 7, 3.6);
      await A.es(0.7);
    },
  },
  {
    id: 'agac_is',
    z: 'ova',
    yer: [12, 4.6],
    r: 4.8,
    if: () => mills() >= 2 && !fl('f_ova'),
    gor: [['is', 13.2, 2.4, { ry: 0.2, boy: 0.92 }]],
    async do(A, F, [is]) {
      const dal = A.esya('tac', 13.2, 2.4, { ne: ['#5f9a3e'], dy: 1.52, s: 1.5 });
      A.jest(is, 'lift');
      A.kadraj([is, 'ben'], { d: 4 });
      await A.konus('* Yolun kenarında bir ağaç var. Dün burada ağaç yoktu. Ağacın pabuçları da var.');
      const i = await A.ask(['Merhaba, ağaç.', 'Ağaçlar hapşırır mı?']);
      await A.konus(
        ...(i ? ['is: Hapşırmaz. Ağacım ben. Ağaçlar... Hap... HAPŞU!'] : ['is: Ben... ağacım. Ağaçlar cevap vermez. Verdim ama. Verdim mi?']),
        'is: Ciddi bir ağacım. Çınarım. Yok, meşeyim. Hangisi daha ciddi?',
      );
      dal.userData.kalk();
      A.esya('tac', 12.4, 3, { ne: ['#e8443a'] });
      A.jest(is, 'scared');
      await A.konus(
        '* Pelerininin cebinden kurutulmuş gelincikler döküldü. Toplamak için eğilince dallarını da düşürdü.',
        'is: Onlar Lonca işi! Gizli! Annem kurutulmuş gelincik sever, o kadar. Yani... sis yapımında kullanılıyor.',
      );
      const c = await A.sec([
        ['Annene bir demet de benden götür.', 'sefkat'],
        ['Lonca burada ne arıyor?', 'cesaret'],
        ['Önce kökünü sakla, pabucun görünüyor.', 'akil'],
      ]);
      await A.konus(
        [
          'is: Gerçekten mi? ...Kırmızısından ver. Rengi kaçmamış olandan.',
          'is: Değirmenleri uyutuyoruz. Kimse koşmasın, kimse düşmesin diye. Hanım öyle dedi. Kötü bir şey değil ki!',
          'is: Pabuç mu? Off. Kurum söylemişti. Çalı olayım ben, çalının ayağı olmaz.',
        ][c],
        'is: Sen beni görmedin! Ağaç gördün. Yürüyen bir ağaç.',
      );
      await A.cik(is, 25, 0, 4.4);
    },
  },
  {
    id: 'gece_ova',
    z: 'ova',
    if: () => fl('f_ova') && !fl('f_teras'),
    async do(A, F) {
      const g = A.kisi('gece', -12, -40, { don: [2, -43] });
      A.kam([-7.4, -36.4, 2.1], [-12, -40, 1.1], 1.5);
      await A.es(1);
      await A.konus(
        '* Işık ovaya yayılırken karşı yamaçta bir gölge kaçmadı.',
        '* Siyah pelerinli, uzun boylu bir kadın. Fenere bakıyordu. Kızgın gibi değil. Üşümüş gibi.',
      );
      A.jest(g, 'lift');
      await A.es(0.8);
      await A.konus('* Elini ışığa doğru uzattı. Sonra eli yanmış gibi geri çekti.');
      await A.dagil(g, ['#4a3a6a', '#6a5a8a']);
      await A.konus('* Durduğu yerde yalnız ezilmiş bir tutam gelincik kaldı.');
    },
  },
);
sar(
  'ova',
  'lale',
  birKez(
    'an_lale',
    () => fl('f_ova'),
    async A => {
      await A.konus(
        'lale: Sana bir şey söyleyeyim mi? Gülmek yok ama.',
        'lale: Ben sessizlikten korkarım. Rüzgâr kesildiği gün kulağımın içini duydum. Bomboş bir oda gibiydi.',
        'lale: O yüzden hep konuşurum. Çiçeklerle, taşla, yanlış yöne giden arıyla.',
      );
      const c = await A.sec([
        ['Bana da anlat, dinlerim.', 'sefkat'],
        ['Ben de ses çıkarırım: Huuu!', 'cesaret'],
        ['Sessizlikte en uzak ses duyulur.', 'akil'],
      ]);
      await A.konus(
        ...[
          ['lale: Dinleyeni bulunca ne anlatacağımı unuttum. Dur... Tamam. Bu sabah bir tırtılla tanıştım.'],
          ['lale: Ay! Ödüm koptu. ...Bir daha yap.'],
          ['* İkiniz de sustunuz. Çok uzakta bir eşek anırdı.', 'lale: Haklıymışsın. Eşek iyiymiş.'],
        ][c],
      );
    },
  ),
);
// ------------------------------------------------------------ TERAS
sar(
  'teras',
  'poyraz',
  birKez(
    'an_poyraz',
    () => fl('teras_giris') && !fl('f_teras'),
    async (A, F, n) => {
      await A.konus(
        '* Poyraz suyun tam kıyısında duruyor. Tahtası kolunun altında, paçaları kupkuru.',
        'poyraz: Dalga provası yapıyorum! Şey... karadan. Karadan daha zordur, bilmezsin.',
      );
      A.jest(n, 'scared');
      A.sfx('su');
      await A.konus('* Bir dalga ayağına değdi. Şampiyon üç adım geri sıçradı.');
      const c = await A.sec([
        ['İstersen suya birlikte girelim.', 'sefkat'],
        ['Sen sudan mı korkuyorsun?', 'cesaret'],
        ['Pabuçların hiç ıslanmamış.', 'akil'],
      ]);
      await A.konus(
        [
          'poyraz: Birlikte mi? Elimi bırakmadan mı? ...Başka gün. Bugün su çok sulu.',
          'poyraz: Korkmak mı? Ben mi? ...Sesini alçalt.',
          'poyraz: Yeniler de ondan. Üç yıldır yeniler.',
        ][c],
        'poyraz: Küçükken denize düştüm. Fenerin ışığı suya vuruyordu, ona doğru yüzdüm. Sonra fener sönünce yön de söndü.',
        'poyraz: Kimseye söyleme. Ben dalgaların şampiyonuyum.',
      );
      return 'devam';
    },
  ),
);
sar(
  'teras',
  { tr: 'sis1' },
  birKez(
    'an_sis1',
    () => fl('t_sis1'),
    async A => {
      A.kimlik({ b: { n: 'Lonca Üyesi', m: 'golge', pt: 0.8 } });
      await A.konus(
        '* Kapüşonunu biraz geri itti. Altından yorgun, güneş yanığı bir yüz çıktı.',
        'b: Balıkçıydım ben. Ağım boştu, sandalım delikti. Hanım geldi, "Karanlığa alışan karanlıktan korkmaz" dedi.',
        'b: Üç ayda alıştım. Korkmuyorum artık. Ama sevinmiyorum da. Onu da alıp gitmiş karanlık.',
      );
      const c = await A.sec([
        ['Ağını birlikte onarırız.', 'sefkat'],
        ['Eve dön. O da cesaret ister.', 'cesaret'],
        ['Sis seçmez, ne bulursa alır.', 'akil'],
      ]);
      await A.konus(
        [
          'b: Ağ evde, duvarda asılı. Düğümlerini unutmadım. Elim kendi bilir.',
          'b: Kapıyı çalınca ne diyeceğim? "Üç aylığına çay içmeye çıkmıştım" mı?',
          'b: Bize seçer demişlerdi. Kötüyü alır, iyiyi bırakır demişlerdi.',
        ][c],
        "b: Al şunu. Lonca'nın yağı. Karanlık için ne kadar da güzel yanıyor, tuhaf değil mi?",
      );
      A.give('altin_yag', 2);
    },
  ),
);
esyaEkle('teras', { id: 'cay_teras', x: -12.4, z: 15.4, r: 0.1, t: 'Bak', ic: 'cay', esya: 'cayTabure', ne: [1, 1], do() {} });
sar(
  'teras',
  'gulce',
  birKez(
    'an_gulce',
    () => fl('teras_giris'),
    async (A, F, n) => {
      A.kadraj([n, [-12.4, 15.4, 0.7]], { d: 3.6 });
      await A.konus(
        'gulce: Şu taburedeki bardaklara bakma öyle, unutmadım onları. Nuri Dede yılda bir gelir, hep iki kişilik ister.',
        'gulce: Tek başına oturur. İkincinin şekerini bile karıştırır. Bol şekerli.',
      );
      const i = await A.ask(['Kimi bekliyor?', 'Hiç sormadın mı?']);
      await A.konus(i ? 'gulce: Sordum. "Kimseyi" dedi. Sonra dönüp kapıya baktı.' : 'gulce: Ben de sordum. "Kimseyi" dedi. Sonra dönüp kapıya baktı.');
      set('im_cay2');
      return 'devam';
    },
  ),
);
an({
  id: 'gece_teras',
  z: 'teras',
  if: () => fl('f_teras') && !fl('f_vadi'),
  async do(A, F) {
    const g = A.kisi('gece', 44, -26, { don: [54, -30] });
    A.kam([40.6, -22.8, 2], [44.4, -26.4, 1], 1.5);
    await A.es(1);
    await A.konus(
      '* Denizin rengi geri gelirken o kadın yine oradaydı. Bu kez daha yakın.',
      'gece: Ne kadar çok ışık...',
      '* Rüzgâr sesini sana kadar getirdi. Kızgın değildi. Uykusuzdu.',
      'gece: Işık ne kadar çoksa, söndüğü gece o kadar karanlık olur. Bunu kimse çocuklara söylemiyor.',
    );
    A.sfx('dalga');
    await A.dagil(g, ['#4a3a6a', '#6a5a8a']);
    await A.konus('* Bir dalga geldi. Dalga çekildiğinde o da gitmişti.');
  },
});
// ------------------------------------------------------------ VADİ
const KAMP = [6, -13];
an(
  {
    id: 'kamp',
    z: 'vadi',
    yer: KAMP,
    r: 6.5,
    if: () => uclu() >= 3 && !fl('f_vadi'),
    gor: [
      ['kurum', 4.7, -12.5, { don: KAMP, poz: 'otur' }],
      ['is', 7.3, -12.4, { don: KAMP, poz: 'otur', boy: 0.92 }],
      ['duman', 6, -14.6, { don: KAMP, poz: 'otur' }],
    ],
    async do(A, F, [ku, is, du]) {
      A.kam([6.4, -8.2, 2.4], [6, -13.4, 0.8]);
      await A.konus(
        '* Üç pelerin, bir tencere, tek kaşık.',
        'kurum: Kaşık sırası bendeydi.',
        'is: Sen iki kere aldın. Saydım.',
        'duman: Susun. Anahtarları zaten verdik, bari çorbayı bölüşelim.',
      );
      for (const n of [ku, is, du]) A.bak(n, 'ben');
      A.kadraj([ku, is, du, 'ben'], { d: 5.6 });
      A.jest(ku, 'shake');
      await A.konus(
        '* Seni gördüler. Kurum hemen saçını düzeltti. Kapüşonunun üstünden.',
        'kurum: Kaçacak mıyız?',
        'duman: Çorba sıcakken kaçılmaz. Otur bari sen de. Mercimek. Tuzu eksik. İs biraz ağladı da idare ediyor.',
        'is: Soğandı o!',
      );
      const c = await A.sec([
        ['Tuz bende var, alın.', 'sefkat'],
        ['Niye sis yayıyorsunuz?', 'cesaret'],
        ['Gece Hanım sizi nasıl buldu?', 'akil'],
      ]);
      await A.konus(
        ...[
          ['duman: Düşmanın tuzu da tuzdur. Sağ ol.', 'is: Düşman mıyız hâlâ? Ben karıştırıyorum.'],
          [
            'duman: Bizim köyün feneri söndü. Üçümüz kaldık karanlıkta. Karanlık en çok tek kalana zordur.',
            'duman: Herkes karanlıkta olursa kimse tek kalmaz dedik. Kulağa mantıklı gelmişti.',
          ],
          ['kurum: Biz onu bulduk. Kalenin kapısında uyuyorduk. "Burada uyunmaz, üşürsünüz" dedi.', 'kurum: Battaniye getirdi. Üç tane. En yakışıklısı benimkiydi.'],
        ][c],
        'is: Ben anneme mektup yazıyorum. "İyi bir işe girdik" diye başladım. Gerisi gelmiyor.',
      );
      S.is_mektup = await A.sec([
        ['"Yakında geliyoruz" yaz.', 'sefkat'],
        ['Doğrusunu yaz.', 'cesaret'],
        ['Çorbanın tarifiyle başla.', 'akil'],
      ]);
      A.jest(is, 'nod');
      await A.konus(
        [
          'is: "Yakında." Güzel kelime. Hem söz, hem değil.',
          'is: "Sevgili anne, sis yayıyoruz." ...Terliği fırlatır. Buradan tutturur.',
          'is: "Önce soğanı kavuruyoruz..." Oldu! Kendi kendine geliyor!',
        ][S.is_mektup],
        'duman: Hadi git, usta bekler. Biz seni görmedik.',
        'kurum: Ben gördüm ama gözüm kamaştı derim. Kendi yansımamdan.',
      );
    },
  },
  {
    id: 'gunbatimi',
    z: 'vadi',
    if: () => fl('f_vadi') && !fl('f_magara'),
    async do(A, F) {
      const L = [
        ['kurum', 28.6, -19.4],
        ['is', 29.9, -19],
        ['duman', 31.2, -19.4],
      ].map(([w, x, z]) => A.kisi(w, x, z, { ry: -0.2, poz: 'otur', boy: w === 'is' ? 0.92 : 1 }));
      A.kam([27.2, -14.4, 2.2], [30, -19.6, 0.9], 1.4);
      await A.es(0.9);
      await A.konus(
        '* Vadi turuncuya boyanırken üç pelerin yan yana oturmuş, ağızları açık bakıyordu.',
        'is: Ağlamıyorum.',
        'kurum: Gözüne güneş kaçtı.',
        'is: Evet. Koca güneş.',
        'duman: Üç yıldır gün batımı görmemişim. Sırasını unutmuşum. Önce turuncu, sonra... bu ne renk?',
        'kurum: Pembe. Benim rengim.',
        'duman: Hanım da görse.',
      );
      for (const n of L) A.poz(n, null);
      await A.konus('* Üçü de sustu. Sonra kalktılar. Işığa sırtlarını dönmeye kıyamadılar, geri geri yürüdüler.');
    },
  },
);
for (const d of STORY.vadi.npc) if (/^uclu/.test(d.tr || '')) d.if = () => !fl('an_kamp');
esyaEkle('vadi', {
  id: 'kamp_ates',
  x: KAMP[0],
  z: KAMP[1],
  r: 1.6,
  t: 'Bak',
  ic: 'koz',
  esya: 'tencere',
  if: () => uclu() >= 3 && !fl('f_vadi'),
  do: async A => A.konus('* Tencerenin dibinde bir kaşık mercimek kalmış. Üçü de ötekine bırakmış.'),
});
esyaEkle('vadi', { id: 'cay_vadi', x: 30.6, z: -24, r: 0.1, t: 'Bak', ic: 'cay', esya: 'cayTabure', ne: [1, 1], do() {} });
sar(
  'vadi',
  'kaya',
  birKez(
    'an_kaya',
    () => fl('vadi_giris') && !fl('f_vadi'),
    async (A, F, n) => {
      A.kadraj([n, [30.6, -24, 0.7]], { d: 3.8 });
      await A.konus(
        '* Usta Kaya bir taburenin üstüne iki bardak çay koymuş. Yalnız birinin başında oturuyor.',
        'kaya: Bu mu? Eski bir âdet. Kırk yıl önce bir fenerci gelmişti buraya. Nuri derlerdi.',
        'kaya: Uzaktaki dağa baktı, iki çay söyledi. Birini içti. Ötekine baktı baktı, gitti.',
        'kaya: Niye diye sormadım. Taş ustası çatlağı görür ama deşmez. O gün bugündür ben de iki koyarım.',
      );
      const c = await A.sec([
        ['İkincisini ben içeyim mi?', 'sefkat'],
        ['Hangi dağa bakıyordu?', 'akil'],
      ]);
      await A.konus(
        c ? 'kaya: Şu, bulutun üstünde kalana. Adı... Dur hele. Bildiğim dağ, dilimden kaymış.' : 'kaya: İçme evlat. O çay içilsin diye değil, beklesin diye.',
      );
      set('im_cay3');
      return 'devam';
    },
  ),
);
// ------------------------------------------------------------ MAĞARA
an({
  id: 'ninni',
  z: 'magara',
  yer: [-15, -20],
  r: 7,
  if: () => (S.fl.kristal || 0) >= 3 && !fl('f_magara'),
  gor: [['gece', -13, -26, { ry: 2.4 }]],
  async do(A, F, [g]) {
    A.kadraj([g, 'ben'], { d: 5 });
    await A.konus(
      '* Kristaller bir ninniyi yavaş yavaş tekrarlıyor. Söyleyen uzakta değil.',
      'gece: Var git karanlık, eşikte dur. Elimde fener, avcumda...',
      '* Sesi orada kırıldı.',
    );
    A.bak(g, 'ben');
    await A.konus(
      'gece: Yaklaşma. Işığın gözlerimi acıtıyor.',
      'gece: Kristalleri ben susturdum. Kötülük olsun diye değil. Geceleri çocukları uyandırıyorlardı.',
      'gece: Ben çocukları uyutmak istedim. Hepsi bu.',
    );
    const c = await A.sec([
      ['Sen ne zamandır uyumuyorsun?', 'sefkat'],
      ['Uyutmak başka, karartmak başka!', 'cesaret'],
      ['Bu ninniyi kimden öğrendin?', 'akil'],
    ]);
    await A.konus(
      [
        'gece: Saymayı bıraktım. Sayınca uzuyor.',
        'gece: Biliyorum. ...Biliyordum. Artık emin değilim.',
        'gece: Ustamdan. İki bardak çayla oturan bir adamdı. Kime söylediğini o da bilmezdi.',
      ][c],
      'gece: Git, şarkını bitir. Duymazdan gelirim. Bunu iyi yaparım.',
    );
    await A.dagil(g, ['#4a3a6a', '#6a5a8a']);
  },
});
sar(
  'magara',
  'yildiz',
  birKez(
    'an_yildiz',
    () => fl('f_magara'),
    async A => {
      await A.konus(
        'yildiz: Sana bir hatamı göstereceğim. Kimseye göstermem.',
        '* Haritasını serdi. Yüz on üç yıldız, hepsi numaralı. Köşede küçük, boş bir halka.',
        'yildiz: Burada bir yıldız olmalı. Ötekilerin duruşundan belli, hepsi ona doğru eğilmiş.',
        'yildiz: Her gece sayarım, her gece atlarım. Gözüm oraya gelince utanıyor sanki.',
      );
      const c = await A.sec([
        ['Belki o seni sayıyordur.', 'sefkat'],
        ['Gidip bakalım!', 'cesaret'],
        ['Yanına bir soru işareti koy.', 'akil'],
      ]);
      await A.konus(
        ...[
          ['* Yıldız kalemini düşürdü.', 'yildiz: Bunu hesaba katmamıştım.'],
          ['yildiz: Yönü kuzeydoğu. Uzaklığı... insan adımıyla bir ömür. Şimdilik not alıyorum.'],
          ['yildiz: Soru işareti... Bilimsel. Kabul.'],
        ][c],
      );
    },
  ),
);
// ------------------------------------------------------------ DORUK
an(
  {
    id: 'nobet',
    z: 'doruk',
    yer: [21.4, -14.6],
    r: 5,
    if: () => fl('doruk_giris') && !fl('mesale2'),
    gor: [['duman', 21.4, -15.6, { don: [23.5, -17] }]],
    async do(A, F, [d]) {
      A.kadraj([d, 'ben'], { d: 4 });
      await A.konus(
        '* Duman, donmuş meşalenin başında ellerini ovuşturuyor. Buza üflüyor. Buz da ona.',
        'duman: Nöbetteyim, yaklaşma! Yani yaklaş da... az yaklaş. Sıcaksın.',
        'duman: Görevim meşale yanmasın diye beklemek. Bekliyorum. Yanmıyor. Çok fena yanmıyor.',
      );
      const c = await A.sec([
        ['Al, ellerini fenerimde ısıt.', 'sefkat'],
        ['Çekil, meşaleyi yakacağım.', 'cesaret'],
        ['Nöbetin bitmedi mi senin?', 'akil'],
      ]);
      if (c === 1) A.jest(d, 'hurt');
      await A.konus(
        ...[
          ['* Ellerini fenere uzattı. Uzun süre bir şey söylemedi.', 'duman: Bu... parmak. Benim parmaklarım varmış.'],
          ['duman: O zaman bir yere düşmem lazım. Savaştım ama yenildim derim.', '* Kendini kara usulca bıraktı.', 'duman: Ah. Yenildim.'],
          ['duman: Kum saati dondu. Demek vakit geçmiyor. Demek nöbet de yok! Çok iyi düşündün.'],
        ][c],
        'duman: Kurum ile İs aşağıda kar topu oynuyor. Güya iz siliyorlar. Gidip azarlayayım bari.',
      );
      A.cik(d, 12, -8, 3);
      await A.es(0.7);
    },
  },
  {
    id: 'aras_tipi',
    z: 'doruk',
    yer: [3.6, -2],
    r: 8.5,
    if: () => mesale() >= 2 && !fl('f_doruk'),
    async do(A, F) {
      const X = [-20, 7],
        a = A.kisi('aras', X[0], X[1], { ry: 1.4, poz: 'oturS' });
      A.sis(F.p.x, F.p.z, { c: ['#ffffff', '#e8f2ff'], n: 40, r: 6, a: 0.5 });
      A.sfx('ruzgar_es');
      await A.konus('* Tipi birden bastırdı. Rüzgârın içinde biri bağırıyordu.', '* "...kimse yok mu? Bir... iki... üç... Tamam, sakinim. Sakin değilim!"');
      await A.izSur({
        t: 'Tipide ayak izlerini sür. Bu pabuçları tanıyorsun.',
        yol: [
          [0.4, 1.4],
          [-4, 7.6],
          [-11.6, 8.4],
          [-17.6, 7.4],
        ],
        pusula: 1,
        goster: i =>
          F.hud.quest(
            [
              'İzler taze. Bir ayağı içe basıyor.',
              'Burada düşmüş. Kalkmış. Yine düşmüş.',
              'Karda bir papatya yaprağı. Cebinden düşmüş.',
              'İzler bir kayanın dibinde bitiyor.',
            ][i] || 'Yakınlarda olmalı.',
            'Tipide',
          ),
      });
      A.bak('ben', a);
      A.kadraj([a, 'ben'], { d: 3.8 });
      await A.konus(
        '* Aras bir kayanın dibine büzülmüştü. Dudakları mor, gözleri kocaman.',
        'aras: Geldin mi? Hayal değilsin, değil mi? Az önce bir börek gördüm, o hayaldi.',
        'aras: Kestirmeden gideyim dedim. Senden önce varayım, Dede de görsün...',
      );
      A.poz(a, null);
      A.bak(a, 'ben');
      await A.konus('aras: Dede feneri sana verdiği gece uyuyamadım. "Niye ben değil" diye yüz kere sordum.', 'aras: Yüzüncüde kendi sesim bana çirkin geldi.');
      const c = await A.sec([
        ['Ben sensiz buraya gelemezdim.', 'sefkat'],
        ['Al feneri, şimdi sen tut.', 'cesaret'],
        ['Dede bana fener verdi, sana yol.', 'akil'],
      ]);
      await A.konus(
        ...[
          ['aras: Öyle deme şimdi. ...Bir daha de.'],
          ['* Feneri eline aldı. Titreyen ışık, titreyen elinde durdu.', 'aras: Ağırmış bu. Hep mi böyle ağırdı? Hiç söylemedin.'],
          ['aras: Yol mu? ...Bana "istediğin yere kadar git" demişti. Ben beni kovuyor sandım.'],
        ][c],
        'aras: Al, bu benim düdüğüm. Dedem yontmuştu. Başın sıkışırsa üç kere çal, nerede olsam gelirim.',
      );
      set('duduk');
      A.sfx('hazine');
      A.bilgi("Aras'ın düdüğü");
      await A.konus('aras: Artık kıskanmıyorum. Yani... azıcık. Bir börek kadar.', '* Yola birlikte döndünüz. Kar iki çift ayak izini birbirinden ayıramadı.');
      A.cik(a, -9, 8, 3.4);
      await A.es(0.8);
    },
  },
);
sar(
  'doruk',
  'ayaz',
  birKez(
    'an_ayaz',
    () => fl('f_doruk'),
    async A => {
      await A.konus(
        'ayaz: Bir şey soracağım. Kaç kış geçti?',
        '* Söylemesi zordu. Üç parmağını kaldırdın.',
        'ayaz: Üç. ...Çaydanlığı ocakta bırakmıştım.',
        'ayaz: Buzun içinde hep aynı rüyayı gördüm. Çok uzakta bir fener daha yanıyordu. Başında küçük biri bekliyordu.',
        'ayaz: Uyanınca saydım. Bizim fenerlerin hiçbiri değildi.',
      );
      const c = await A.sec([
        ['Sana yeni bir çaydanlık bulalım.', 'sefkat'],
        ['Bir gün gidip bakarız!', 'cesaret'],
        ['Ya rüya değilse?', 'akil'],
      ]);
      await A.konus(
        [
          'ayaz: Olur. Ama fokurdayanından. Üç kıştır hiçbir şey fokurdamadı.',
          'ayaz: "Bakarız." Biz demek ne güzelmiş. Buzun içinde hiç biz yoktu.',
          'ayaz: O zaman biri, üç kıştan çok daha uzun süredir bekliyor demektir.',
        ][c],
      );
    },
  ),
);
// ------------------------------------------------------------ KALE
an(
  {
    id: 'uclu_kale',
    z: 'kale',
    yer: [0, 13],
    r: 5,
    if: () => fl('t_muhafiz1') && !fl('t_muhafiz2'),
    gor: [
      ['kurum', -2.6, 9, { ry: 0.3 }],
      ['is', -1.2, 8.4, { ry: 0.1, boy: 0.92 }],
      ['duman', 0.3, 8.8, { ry: 0 }],
    ],
    async do(A, F, [ku, is, du]) {
      A.kam([2.4, 13.4, 2.3], [-1, 8.8, 0.9]);
      await A.konus(
        '* Üç pelerin yolun kenarına boy sırasına göre dizilmiş. Savaşacak gibi durmuyorlar. Okul gezisi gibi duruyorlar.',
        'duman: Dur. Dövüşmeye gelmedik.',
        'kurum: Ben hazırdım da saçım müsait değil.',
        'is: Hanım uyumuyor.',
        'duman: Hiç uyumuyor. Herkesi uyutuyor, kendisi uyumuyor. Kapısında bekliyoruz, içeriden hep aynı ninni. Sonunu hiç getirmiyor.',
        'is: Onu yenmeye mi gidiyorsun?',
      );
      const c = await A.sec([
        ['Onu eve getirmeye.', 'sefkat'],
        ['Karanlığı yenmeye.', 'cesaret'],
        ['Önce dinlemeye.', 'akil'],
      ]);
      await A.konus(
        [
          'is: Eve mi? ...Onun da bir evi mi vardı?',
          'duman: Karanlık başka, o başka. Karıştırma, olur mu?',
          'kurum: Onu kimse dinlemedi. Biz bile. Biz hep emir bekledik.',
        ][c],
        'duman: Al, şu battaniyeyi ona götür. İlk gece bize o vermişti.',
      );
      set('battaniye');
      A.sfx('esya');
      A.bilgi('Üç kişilik battaniye');
      A.cik(du, -14, 16, 2.6);
      A.cik(is, -15, 15, 2.6);
      A.cik(ku, -16, 16, 2.4);
      await A.es(0.8);
    },
  },
  {
    id: 'aras_kapi',
    z: 'kale',
    yer: [0, -6.5],
    r: 3.6,
    if: () => fl('t_muhafiz2') && !fl('t_muhafiz3'),
    async do(A, F) {
      const a = A.kisi('aras', F.p.x + 0.8, F.p.z + 9, { don: [F.p.x, F.p.z] });
      A.sis(0, 6, { n: 34, r: 5, a: 0.6 });
      await A.yuru(a, F.p.x + 1.1, F.p.z + 2.2, { hiz: 5.4 });
      A.bak('ben', a);
      A.kadraj([a, 'ben'], { d: 4 });
      await A.konus('aras: Dur... nefes... tamam! Arkadan sis geliyor! Sen geç, ben burayı tutarım!');
      A.bak(a, [0, 8]);
      A.jest(a, 'lift');
      await A.konus(
        '* Dönüp iki kolunu açtı, koca sise karşı durdu. Boyu yetmiyordu. Yine de durdu.',
        [
          'aras: Sırayla demiştin ya. Taşıma sırası sende, bekleme sırası bende.',
          'aras: Yan yana demiştin ya. İşte yetiştim. Şimdi sen öne geç!',
          'aras: Dede feneri sana niye verdi, buldum. Sen durup dinliyorsun. Ben olsam çoktan içeri dalmıştım.',
        ][S.aras_yol ?? 1],
        'aras: Git hadi! Bir de... dikkat et. Kahraman dediğin akşam yemeğine döner.',
      );
      A.give('borek', 1);
    },
  },
);
sar(
  'kale',
  'gece',
  birKez(
    'an_gece_huy',
    () => !fl('t_gece') && !fl('f_kale'),
    async (A, F, n) => {
      if (fl('battaniye')) {
        A.jest(n, 'look');
        await A.konus('gece: O kolundaki... Benim battaniyem o.', '* Yüzünü bir an battaniyeye gömdü. Sonra kendini toplayıp doğruldu.');
      }
      await A.konus(
        {
          sefkat: 'gece: Yolda herkesin derdini dinlemişsin. Peki seninkini kim dinledi?',
          cesaret: 'gece: Hiç durmamışsın. Ben de durmazdım. Duran düşer sanırdım.',
          akil: 'gece: Her şeyi soruyormuşsun. O zaman bunu da sor: Bir fener niye söner?',
        }[A.baskin()],
      );
      return 'devam';
    },
  ),
);
an({
  id: 'kapi_kale',
  z: 'kale',
  if: () => fl('f_kale') && !fl('son'),
  async do(A, F) {
    const g = A.kisi('gece', F.p.x + 1.8, F.p.z - 0.4, { don: [F.p.x, F.p.z] });
    A.kadraj([g, 'ben'], { d: 3.8 });
    await A.konus(
      'gece: Garip. O geceyi düşünüyorum. Yağ doluydu. Cam tertemizdi.',
      'gece: Herkes uyuduğumu söyledi, ben de inandım. Ama gördüğüm bir rüyayı hatırlamıyorum. İnsan uyursa rüya görür.',
    );
    const c = await A.sec([
      ['Yorgundun. Artık kendini suçlama.', 'sefkat'],
      ['Uyumadıysan?', 'akil'],
    ]);
    await A.konus(
      c ? '* Sana uzun uzun baktı.' : 'gece: Suçlamıyorum. Merak ediyorum. İkisi çok başkaymış.',
      c ? 'gece: Uyumadıysam... feneri kim söndürdü?' : 'gece: Uyumadıysam feneri kim söndürdü?',
      '* Rüzgâr durdu. Bir an, yalnız bir an, avludaki sisin rengi bembeyazdı.',
      'gece: Neyse. Köyünüze bir ışık borcum var. Hadi, birlikte gidelim.',
    );
  },
});
// ------------------------------------------------------------ KAYIP FENERLERİN DİYARLARI
esyaEkle('liman', {
  id: 'sise_kiyi',
  x: -8,
  z: 8,
  r: 1.7,
  t: 'Al',
  ic: 'su',
  esya: 'sise',
  isik: '#bff4e6',
  if: () => !fl('im_sise'),
  do: async A => {
    set('im_sise');
    A.sfx('hazine');
    await A.konus(
      '* Rıhtımın kenarına bir şişe vurmuş. Mektubun çoğunu su içmiş.',
      '* "...atkıyı hâlâ takıyorum. Burada kar boyumu geçti. Sen niye hiç..." Gerisi yok.',
      '* Kime yazıldığı belli değil. Mürekkebin tam orada, adın yerinde, bembeyaz bir leke var.',
    );
    A.refresh();
    A.save();
  },
});
an({
  id: 'sandal',
  z: 'liman',
  yer: [12, 7],
  r: 4.5,
  if: () => fl('f_liman'),
  gor: [['temel', 13.6, 8.2, { ry: -2, poz: null }]],
  async do(A, F, [t]) {
    A.esya('kayikcik', 15, 8.6, { ry: 0.6, s: 1.3 });
    A.kadraj([t, 'ben'], { d: 4 });
    await A.konus(
      'temel: Uy, sen misin! Bak hele, yeni sandal. İki kişilik.',
      'temel: Adını koyamadım. "Bekleyen" diyecektim. Sonra "Dönen" daha güzel geldi.',
      'temel: Bizim reisler anlatır: Haritanın kenarında bir ada varmış. Pusula ona yaklaşınca utanır, başka yana bakarmış.',
    );
    const c = await A.sec([
      ['Bir gün birlikte gidelim.', 'sefkat'],
      ['Hemen açılalım!', 'cesaret'],
      ['Adanın adı neydi?', 'akil'],
    ]);
    await A.konus(
      [
        'temel: Gidelim ya. İkinci kürek senin. Boş kürek uğursuzdur.',
        'temel: Dur hele, boyası kurumadı. Kıçın mavi olur.',
        'temel: Adı... Zeytin kokardı adı. İ ile başlardı. Dedem bilirdi. Ben de bilirdim, geçen haftaya kadar.',
      ][c],
    );
  },
});
sar(
  'orman',
  'yaprak',
  birKez(
    'an_yaprak',
    () => fl('f_orman'),
    async A => {
      A.kimlik({ y: { ...P.yaprak } });
      await A.konus(
        'y: Ağaçlar unutmaz evladım, yalnız geç hatırlar. Ulu çınar dün gece güldü.',
        'y: Kırk yıl önce duyduğu bir kahkahayı anca bitirmiş.',
        '* Kulağını gövdeye dayadın. Çok uzaktan iki çocuk sesi geldi. Sonra yapraklar araya girdi.',
        'y: İki kişiydiler. Birini tanıdım, köyün fenercisi. Ötekini çınar da çıkaramadı. Oysa çınar kimseyi unutmaz.',
      );
      return 'devam';
    },
  ),
);
sar(
  'bozkir',
  'elvan',
  birKez(
    'an_elvan',
    () => fl('f_bozkir'),
    async A => {
      A.kimlik({ e: { ...P.elvan } });
      await A.konus(
        'e: Çadırımın direğinde kırk çentik var. Her konakta birinin adını söylerim, unutulmasın diye.',
        'e: Geçen güz bir çentiğe geldim, dilim durdu. Çentik var, ad yok. Ninem kazımış.',
        'e: Ninem boşuna çentik atmazdı. O gün bugündür o çentiğe gelince susuyoruz. Obanın en uzun sessizliği o.',
      );
      return 'devam';
    },
  ),
);
esyaEkle('o_kervan', {
  id: 'oynak_tas',
  x: 4.2,
  z: -1.75,
  r: 1.5,
  t: 'Taşı kaldır',
  ic: 'el',
  esya: 'zarf',
  isik: '#ffe9b0',
  if: () => fl('ani_bozkir') && !fl('bos_zarf'),
  do: async A => {
    set('bos_zarf');
    A.sfx('hazine');
    await A.konus(
      '* Oynak taşın altında bir zarf duruyor. Köşeleri yumuşamış, mührü kırılmamış.',
      '* Üstü bomboş. Ama ışığa tutunca, kâğıt orada bir ad varmış gibi parlıyor.',
    );
    A.bilgi('Bomboş zarf');
    A.refresh();
    A.save();
  },
});
