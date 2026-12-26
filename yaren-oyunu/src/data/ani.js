// Işığın Hatırladıkları: fenerler yandıkça açılan on oynanabilir hatıra.
// sahne(A, F, K): K.sonuc'a yazılanlar hatıra bitince kayda geçer (S.ani_...). Yer: kıvılcımın bugünkü yeri (z: bölge)
import * as PR from '../world/props.js';
import * as M from '../world/mobilya.js';
import './kisiler.js';
const solgun = o => ({ ...o, solgun: 1 }),
  SIL = { n: '???', m: 'vefac', pt: 1.4, sil: 1 },
  NURI = solgun({ n: 'Genç Nuri', m: 'nuric', pt: 1 }),
  USTA = solgun({ n: 'Nuri Usta', m: 'dede', pt: 0.75 });
/** ninni: dizelerin ilk harfleri bir ad saklar */
export const NINNI = ['Var git karanlık, eşikte dur.', 'Elimde fener, avcumda nur.', 'Fısıldar rüzgâr, dağlar uyur.', 'Abin yanında, sen de uyu.'];
const kardes = (A, x, z, o = {}) => A.kisi(SIL, x, z, { boy: 0.92, ...o });
export const ANI = [
  // ------------------------------------------------------------ 1
  {
    id: 'ova',
    f: 'f_ova',
    n: 'İlk Kıvılcım',
    alt: 'Fenerlerin olmadığı bir gece',
    nerede: "Gelincik Ovası'nın feneri",
    z: 'ova',
    yer: [6.4, -38.6],
    at: { x: 15.4, z: 5, ry: 0.6 },
    saat: 4.4,
    lit: 0,
    kart: "Nur Ana, Kaf Dağı'nın tepesindeki kök ateşten kopardığı kıvılcımı kırk gün avcunda taşıdı. İlk fener böyle yandı.",
    ipucu: 'Bütün fenerlerin kökü tek bir ateş. Kök sönerse dallar da üşür.',
    async sahne(A, F) {
      const G = [17.6, 4],
        ana = A.kisi('nurana', ...G, { don: [15.4, 5], tut: 'lamp' });
      A.kimlik({ ana: solgun({ n: 'Nur Ana', m: 'nurana', pt: 0.9 }) });
      const siper = [
        [12.8, -6.5],
        [9.4, -17],
        [6.2, -26.5],
      ];
      siper.forEach(([x, z], i) => A.esya(PR.rock(i, '#a59a94', '#6f6672', 1), x, z, { s: 1.25 }));
      A.kadraj([ana, 'ben'], { d: 4.2 });
      await A.konus('* Fenerlerin olmadığı bir gece. O zamanlar karanlık basınca kapılar sürgülenir, insanlar birbirlerinin adını fısıldayarak söylerdi.');
      A.jest(ana, 'nod');
      await A.konus('ana: Geldin mi çırağım? Aç avcunu. Ama önce nefesini tut.');
      A.parla(F.p.x, F.p.z, { h: 0.8, n: 10 });
      A.sfx('s_koz');
      await A.konus(
        '* Avcuna nohut kadar bir kıvılcım bıraktı. Sıcacıktı. Sanki içinden biri sana bakıyordu.',
        "ana: Kaf'ın tepesinden buraya kırk gün taşıdım. Kökünden ayrılmış bir filiz say.",
        'ana: Rüzgâr esince dur, gövdeni siper et. Koşan söndürür, duran ısıtır. Hadi, tepeye!',
      );
      A.yuru(ana, 6.6, -38.4, {
        hiz: 2.3,
        yol: [
          [14.6, -4],
          [11, -16],
          [5, -29],
          [3.5, -34],
        ],
        bak: [2, -30],
      });
      const sonme = await A.tasi({ t: 'Kıvılcımı tepeye taşı. Rüzgâr esince dur!', hedef: [4.4, -37.6], r: 1.7, siper: siper.map(([x, z]) => [x, z, 2.4]), ara: 4.6 });
      F.ani.saat = 5.4;
      ana.a.position.set(6.6, F.W.height(6.6, -38.4), -38.4);
      A.bak(ana, 'ben');
      A.kadraj([ana, 'ben'], { d: 4 });
      await A.konus(
        sonme ? 'ana: Yolda söndü, gördüm. Yine de geri dönmedin. Kıvılcım en çok bunu sever.' : 'ana: Bir kez olsun titretmedin. Avcun, avuç değil mangalmış senin.',
        'ana: Şimdi söyle bakalım. Bu ışık önce kime yansın?',
      );
      const c = await A.sec([
        ['Yolunu kaybedene.', 'sefkat'],
        ['Karanlıkta yürüyene.', 'cesaret'],
        ['Merak edene.', 'akil'],
      ]);
      await A.konus(
        [
          'ana: Yolunu kaybeden en çok kendini azarlar. Işık azarlamaz, gösterir. Güzel.',
          'ana: Cesaret dediğin, dizlerin titrerken bir adım daha atmaktır. Ona da yansın.',
          'ana: Merak, karanlığın hiç sevmediği şeydir. Kapıyı çalmadan girer. Güzel.',
        ][c],
      );
      A.jest('ben', 'lift');
      A.kam([12, -26, 3], [2, -43, 6], 1.3);
      await A.es(1.1);
      A.sfx('fener');
      F.W.ignite();
      A.parla(2, -43, { y: F.W.towerY, h: 0, n: 50, r: 0.8 });
      for (let i = 0; i < 12; i++) {
        F.ani.saat += 0.1;
        await A.es(0.16);
      }
      await A.konus('* Ovanın üstü bir anda sarardı. Uzakta bir kapı açıldı. Sonra bir tane daha.');
      A.kadraj([ana, 'ben'], { d: 4.4 });
      await A.konus(
        'ana: Işık yalnız göstermez çırağım, hatırlar da. Bugün burada durduğunu unutmaz.',
        "ana: Yedi diyara yedi dal dikeceğim. Belki daha da çok. Ama kök hep orada, Kaf'ın tepesinde duracak.",
      );
      const d = await A.sec([
        ['Peki orada kim bekleyecek?', 'sefkat'],
        ['Kök hiç sönmez mi?', 'akil'],
      ]);
      await A.konus(
        d
          ? 'ana: Sönerse dallar da üşür. Önce kimse anlamaz. Sonra herkes, niye üşüdüğünü unutur.'
          : 'ana: En zoru da o ya. Uzakta duranın adını sık sık anmak gerekir. Anmazsan...',
      );
      A.jest(ana, 'look');
      await A.konus('* Cümlenin sonunu rüzgâr aldı. Işık, hatırladığı kadarını gösterdi.');
    },
  },
  // ------------------------------------------------------------ 2
  {
    id: 'teras',
    f: 'f_teras',
    n: 'Abi Bekle!',
    alt: 'Beyaz taşların yalınayak basılmadığı bir yaz',
    nerede: "Ak Teraslar'ın feneri",
    z: 'teras',
    yer: [31.6, -28.4],
    at: { x: 6.6, z: 36.4, ry: 2.6 },
    hero: 'vefac',
    saat: 16.6,
    kart: 'Genç Nuri önde, küçük bir çocuk arkada: "Abi bekle!" Nuri adını söyledi; dudakları kımıldadı ama ses gelmedi.',
    ipucu: "Nuri Dede'nin yanında hep küçük bir çocuk vardı. Işık onun yüzünü de adını da gösteremiyor.",
    async sahne(A, F) {
      A.kimlik({ nuri: NURI, k: SIL });
      const nuri = A.kisi(NURI, 5.2, 34, { don: [6.6, 36.4] });
      A.kadraj([nuri, 'ben'], { d: 4 });
      await A.konus(
        '* Yaz. Beyaz taşlar öyle sıcak ki yalınayak basılmaz. Sen yine de basıyorsun.',
        'nuri: Bak hele, yine peşimde. Tamam, yarışalım. Fenere son varan bulaşıkları yıkar!',
      );
      A.jest(nuri, 'happy');
      A.yuru(nuri, 29.4, 12.4, { hiz: 4.8, kosu: 1, yol: [[19, 22.5]], bak: [40, 12] });
      await A.es(0.5);
      await A.konus('k: Abi! Abi bekle! Pabucumun biri kaldı!');
      await A.gez({ t: 'Abine yetiş! Kumsala doğru koştu.', hedef: [28, 13.6], r: 2 });
      nuri.a.position.set(29.4, F.W.height(29.4, 12.4), 12.4);
      A.kadraj([nuri, 'ben'], { d: 4.2 });
      await A.konus(
        'nuri: Pabuçsuz da koşuyormuşsun işte. Gel, sana bir sır vereceğim.',
        'nuri: Şu yassı taşı al. Eğil, bileğini kır, suya küsmüş gibi at. Halka küçülünce bırak.',
      );
      let sek = 0;
      for (let i = 0; i < 3; i++) {
        A.kam([25.4, 14.6, 1.9], [34, 11.6, 0.4]);
        A.jest('ben', 'wave');
        const g = await A.halka([33 + i * 1.2, 11.6, 0.6], '#7fe0e6', 0.95 - i * 0.12);
        A.sfx('su');
        const n = g === 3 ? 3 : g === 2 ? 2 : 0;
        for (let q = 0; q <= n; q++) {
          A.damla(34.5 + i * 0.6 + q * 2.1, 11.6 - q * 0.4);
          await A.es(0.22);
        }
        sek += n + 1;
      }
      A.kadraj([nuri, 'ben'], { d: 4 });
      await A.konus(
        sek > 9
          ? `nuri: Üç taş, ${sek} sekme! Bunu köyde kimse yapamaz. Ben bile. Kimseye söyleme.`
          : `nuri: ${sek} sekme etti. Biri battı ama güzel battı, hakkını yemeyelim.`,
        'k: Abi, bana hepsini öğretirsin, değil mi? Denizi, feneri, ıslık çalmayı...',
        'nuri: Hepsini. Ama önce bacakların uzasın. Hadi, son düzlük!',
      );
      A.yuru(nuri, 18, -19, {
        hiz: 4.8,
        kosu: 1,
        yol: [
          [19, 0],
          [9, -13],
        ],
        bak: [8, -12],
      });
      await A.gez({ t: 'Koş! Bulaşıklar sana kalacak.', hedef: [8.6, -12.6], r: 2.2 });
      A.jest('ben', 'hurt');
      A.sfx('kacti');
      A.duman(F.p.x, F.p.z);
      nuri.a.position.set(F.p.x + 1.7, F.W.height(F.p.x + 1.7, F.p.z - 1.1), F.p.z - 1.1);
      A.bak(nuri, 'ben');
      A.kadraj([nuri, 'ben'], { d: 3.6 });
      await A.konus(
        '* Bir taş ayağına takıldı. Ya da sen taşa. Önündeki ayak sesleri birden sustu.',
        'nuri: Ağlama bakayım. Ağlayınca boyun kısalır.',
        'k: Ağlamıyorum. Gözüme taş kaçtı.',
        'nuri: Koca taş mı? Ver elini. Bundan sonra yavaş yürürüz.',
      );
      await A.gez({
        t: 'Abinin elini bırakma. Fenere birlikte gidin.',
        hedef: [33.4, -28.4],
        r: 2.4,
        kare: dt => A.yanimda(nuri, dt),
      });
      F.ani.saat = 18.9;
      A.bak(nuri, [44, -20]);
      A.kadraj([nuri, 'ben'], { d: 4.4 });
      await A.konus(
        'nuri: Bak. Güneş denize batarken cızırdar derler, dinle... Yok, bugün de cızırdamadı.',
        'nuri: Büyüyünce bir fenerim olacak benim. Sen de yağını taşırsın.',
        'k: Olmaz! Benim de fenerim olsun.',
        'nuri: Hay hay efendim. Zatınızınki nerede olsun?',
      );
      const c = await A.sec([
        ['Seninkinin yanında!', 'sefkat'],
        ['En uzakta, en yüksekte!', 'cesaret'],
        ['Seninkini gördüğüm yerde.', 'akil'],
      ]);
      await A.konus(
        [
          'nuri: Yan yana iki fener mi olurmuş? Gemiler şaşırır. Olsun, şaşırsınlar.',
          'nuri: O kadar uzağa gidersen akşam yemeğine yetişemezsin ama.',
          'nuri: Akıllısın sen. Akşamları ışıkla selamlaşırız o zaman.',
        ][c],
        'nuri: Söz mü söz. Nereye gidersen git, akşam oldu mu ışığını ararım. "İşte orada" derim, "işte benim..."',
      );
      A.jest(nuri, 'nod');
      await A.konus(
        '* Adını söyledi. Dudaklarının kımıldadığını gördün. Ama ses yoktu; biri o sözcüğü kâğıttan kazımış gibiydi.',
        'nuri: Hadi, bir daha yarışalım. Bu sefer önden başla!',
        'k: Abi bekle!',
      );
    },
  },
  // ------------------------------------------------------------ 3
  {
    id: 'vadi',
    f: 'f_vadi',
    n: 'Uzak Feneri Kim Bekleyecek?',
    alt: 'Herkesin ayakkabısına baktığı gün',
    nerede: "Peri Vadisi'nin feneri",
    z: 'vadi',
    yer: [31, -23.4],
    at: { x: 0.6, z: 8.4, ry: Math.PI },
    hero: 'vefac',
    saat: 15,
    kart: 'Koca meydanda "Uzak feneri kim bekleyecek?" diye soruldu. Kimseden ses çıkmadı. Sonra küçük bir el kalktı.',
    ipucu: "Kaf Dağı'ndaki uzak fenerin bekçisi bir çocuktu. Nuri de elini kaldırmıştı, ama yarısına kadar.",
    async sahne(A, F) {
      const KOCA = solgun({ n: 'Koca Fenerci', m: 'usta', pt: 0.65 });
      A.kimlik({
        koca: KOCA,
        nuri: NURI,
        k: SIL,
        demirci: solgun({ n: 'Demirci', m: 'koylu2', pt: 0.8 }),
        ebe: solgun({ n: 'Ebe Kadın', m: 'nine', pt: 0.9 }),
        coban: solgun({ n: 'Çoban', m: 'coban', pt: 1 }),
      });
      const C = [0.4, 2.2],
        koca = A.kisi(KOCA, C[0], C[1], { ry: 0 }),
        kalabalik = [
          ['koylu2', -4.6, 4.2],
          ['nine', 4.8, 4.4],
          ['coban', -3.8, 8.2],
          ['yr_vadi_k', 5.2, 7.4],
          ['yr_vadi_e', -5.6, 6.4],
          ['koylu1', 3.4, 9.6],
        ].map(([m, x, z]) => A.kisi({ n: '', m, pt: 1 }, x, z, { don: C })),
        nuri = A.kisi(NURI, 2.2, 8.2, { don: C });
      A.kam([0.4, 13.4, 2.7], [0.4, 3.2, 1]);
      await A.konus('* Vadinin bütün bacaları susmuştu. Meydanda otuz kişi vardı, ama bir çift pabucun gıcırtısı duyuluyordu.');
      A.kadraj([koca], { d: 3.4 });
      await A.konus('koca: Yedi fenerin yedi bekçisi tamam. Kaldı bir. En uzaktaki.', "koca: Kaf Dağı'nın fenerini kim bekleyecek?");
      A.kam([0.4, -1.4, 2.3], [0.4, 7.6, 0.8]);
      await A.es(0.8);
      await A.konus('* Bir rüzgâr geçti. Bir köpek esnedi. Başka hiçbir şey olmadı.');
      const dinle = (n, L) => ({
        x: n.x,
        z: n.z,
        r: 2,
        t: 'Kulak ver',
        ic: 'konus',
        do: async () => (A.kadraj([n, 'ben'], { d: 3.2 }), A.jest(n, 'look'), await A.konus(L)),
      });
      await A.gez({
        t: 'Kalabalığa kulak ver.',
        nokta: [
          dinle(kalabalik[0], ['demirci: Benim örsüm var. Soğursa çatlar.', 'demirci: Yoksa giderdim ha. Koşa koşa.']),
          dinle(kalabalik[1], ['ebe: Dört bebek bekliyorum bu ay. Bebek dağ tepe dinler mi?', 'ebe: Hem orası çok uzak. Uzak yerin ekmeği bayat olur.']),
          dinle(kalabalik[2], ['coban: Koyunlar beni tanıyor. Orada kim tanıyacak beni?']),
          dinle(nuri, ['* Nuri ağzını açtı. "Ben giderim" diyecekti, belliydi. Sonra dönüp sana baktı.', 'nuri: Seni kime bırakırım ki?']),
        ],
      });
      A.kadraj([koca], { d: 3.2 });
      await A.konus('koca: Kimse yok mu?');
      A.kam([0.4, 13, 2.4], [0.4, 3.4, 0.8]);
      await A.konus('* Herkes ayakkabısına bakıyordu. Ayakkabılar da yere.');
      for (let i = 0; i < 2; i++) {
        if ((await A.ask(['Elini kaldır.', 'Bekle.'])) === 0) break;
        await A.konus(i ? '* Koca Fenerci defterini kapatmaya başladı. Kapağın gıcırtısı bile utandı.' : '* Bir nefes daha bekledin. Sessizlik biraz daha ağırlaştı.');
      }
      A.jest('ben', 'lift');
      A.kadraj(['ben'], { d: 2.8 });
      await A.es(0.7);
      await A.konus('k: Ben beklerim.', '* Önce bir gülen oldu. Sonra gülen de sustu. Çünkü o küçük el inmedi.');
      A.yuru(koca, 0.5, 5.2, { hiz: 1.4 });
      await A.es(1);
      A.kadraj([koca, 'ben'], { d: 3.8 });
      await A.konus('koca: Kaç yaşındasın sen?', 'k: Sekiz. Ama erken kalkarsam dokuz gibi oluyorum.', 'koca: Karanlıktan korkmaz mısın?');
      const c = await A.sec([
        ['Korkarım. Fener de korkmasın.', 'sefkat'],
        ['Korkunca şarkı söylerim.', 'cesaret'],
        ['Fenerin dibi hep aydınlık.', 'akil'],
      ]);
      await A.konus(
        [
          'koca: Demek kendi korkunu değil, onunkini düşündün.',
          'koca: O zaman dağ da biraz ezgi öğrenir.',
          'koca: Bunu bana altmış yılda öğrettiler, sen ayakta söyledin.',
        ][c],
        'koca: Yazın öyleyse. Uzak fenerin bekçisi...',
        '* Kalem kâğıda bir ad yazdı. Mürekkep daha kurumadan soldu.',
      );
      A.jest(nuri, 'lift');
      A.kadraj([nuri], { d: 2.9 });
      await A.es(0.6);
      await A.konus("* Nuri'nin eli de havadaydı. Ama yarısına kadar. Kimse görmedi. Bir tek ışık gördü.");
      A.bak(nuri, 'ben');
      A.kadraj([nuri, 'ben'], { d: 3.8 });
      await A.konus('nuri: Ben de kaldıracaktım.', 'k: Biliyorum abi. Sen köyünkine bak. Biri aşağıda durmalı ki yukarıdaki dönecek yer bilsin.');
    },
  },
  // ------------------------------------------------------------ 4
  {
    id: 'magara',
    f: 'f_magara',
    n: 'Yüzsüz Karanlık',
    alt: 'Bir çırağın ilk gecesi',
    nerede: "Kristal Mağara'nın feneri",
    z: 'magara',
    yer: [2.6, 6.4],
    at: { x: 0.8, z: 18.6, ry: Math.PI },
    hero: 'gecec',
    saat: 23,
    tut: 1,
    kart: 'Çırak küçük Gece uyuyamayınca Nuri Usta ona bir ninni öğretti: "Var git karanlık, eşikte dur. Elimde fener, avcumda nur. Fısıldar rüzgâr, dağlar uyur. Abin yanında, sen de uyu."',
    ipucu: 'Nuri Usta bu ninniyi uydurmuş, ama kime söylediğini hatırlamıyor. Dört dize, dört ilk harf.',
    async sahne(A, F) {
      A.kimlik({ nuri: USTA, g: solgun({ n: 'Küçük Gece', m: 'gecec', pt: 1.35 }) });
      const nuri = A.kisi(USTA, -1.6, 16.4, { ry: 0.9, poz: 'otur' });
      A.esya('cayTabure', -2.5, 17.3, { ne: [1, 1] });
      A.kadraj([nuri, 'ben'], { d: 4 });
      await A.konus(
        '* Çıraklığının ilk gecesi. Mağara damlıyor. Her damla, bir adım sesine benziyor.',
        'g: Usta... Uyudun mu?',
        'nuri: Uyudum.',
        'g: E, konuşuyorsun?',
        'nuri: Uykumda konuşurum ben. Söyle bakalım, neymiş seni uyutmayan?',
      );
      A.jest('ben', 'scared');
      await A.konus(
        'g: Karanlık bana bakıyor.',
        'nuri: Baksın. Sen de ona bak. Göz göze gelince utanır.',
        'g: ...',
        'g: Utanmadı.',
        'nuri: Yüzsüzmüş. O zaman eski usule başvuracağız. Şu parlayan dört taşa sırayla bas bakalım.',
      );
      await A.tasEzgi({
        t: 'Parlayan taşlara sırayla bas.',
        tas: [
          [-2.2, 21.6],
          [0, 23.4],
          [2.4, 21.8],
          [1.9, 19.2],
        ],
        dizi: [0, 1, 2, 3],
        soz: NINNI,
      });
      await A.yuru('ben', 0.8, 18.2);
      A.bak('ben', nuri);
      A.kadraj([nuri, 'ben'], { d: 4 });
      await A.konus('nuri: Bastıkça taş söyledi, gördün mü? Şimdi sıra sende. Sen söyle, karanlık dinlesin.');
      await A.ezgi({ baslik: 'Ninni', dizi: [0, 2, 1, 3], tur: [2, 3, 4], dize: [NINNI[0], NINNI[1] + ' ' + NINNI[2], NINNI[3]] });
      A.sfx('isilti');
      A.parla(F.p.x, F.p.z, { n: 20, h: 1.2 });
      A.kadraj([nuri, 'ben'], { d: 3.6 });
      await A.konus(
        'nuri: Bak, esnedin bile.',
        'g: Esnemedim. Ağzım kendi açıldı.',
        'g: Usta, bu ninniyi sana kim öğretti?',
        'nuri: Kimse. Ben uydurdum. Şey uyusun diye... Şey...',
        '* Durdu. Yanındaki iki bardağa baktı. Birini eline aldı, öbürünü almadı.',
        'nuri: Kime söylerdim ben bunu? Dur, dilimin ucunda.',
      );
      const c = await A.sec([
        ['Şimdi bana söylüyorsun ya.', 'sefkat'],
        ['Bekleriz, gelir aklına!', 'cesaret'],
        ['Belki kendine söylüyordun.', 'akil'],
      ]);
      await A.konus(
        [
          'nuri: Hah, kızım. Ninninin yeri belli olsun da, eskisi kime aitse aitmiş.',
          'nuri: Bekleyelim bakalım. Ben beklemeyi iyi bilirim. Neyi beklediğimi bilmesem de.',
          'nuri: Olabilir. Ama insan kendine "abin yanında" demez ki.',
        ][c],
        'nuri: Bir gün sen de birilerine söyle, olur mu? Ninni saklanırsa küser.',
        '* Fenerin alevi titredi. Son dizede bir çocuk daha mırıldanıyordu sanki. Sen de duydun.',
      );
    },
  },
  // ------------------------------------------------------------ 5
  {
    id: 'doruk',
    f: 'f_doruk',
    n: 'Karda Ayrılık',
    alt: 'Uyandırılmayan bir ağabey',
    nerede: "Ak Doruk'un feneri",
    z: 'doruk',
    yer: [-3.4, -30],
    at: { x: 5.4, z: 45.4, ry: Math.PI },
    hero: 'nuric',
    saat: 7.6,
    kart: 'Çocuk, abisi ağlamasın diye onu uyandırmadan yola çıktı. Nuri ayak izlerini sürdü. "Her yıl bir mektup yazarım" sözü orada verildi.',
    ipucu: 'Her yıl bir mektup. Nuri de her akşam uzaktaki fenere bakmaya söz verdi.',
    async sahne(A, F, K) {
      A.kimlik({ nuri: NURI, k: SIL });
      A.kadraj(['ben'], { d: 3.6 });
      await A.konus(
        '* Uyandığında yanındaki yatak soğuktu. Yastığın üstünde katlanmış bir battaniye, bir de küçük bir not vardı.',
        '* "Uyandırsam ağlardın."',
        'nuri: Ben mi ağlardım? Seni bacaksız...',
      );
      const Y = [
        [5, 43],
        [4.4, 36.5],
        [13.6, 30],
        [24.4, 17.4],
        [19.4, 2.4],
        [5.4, -2],
      ];
      const kar = kardes(A, 1.8, -2.6, { ry: 1.2 });
      await A.izSur({
        t: 'Karda ayak izlerini sür.',
        yol: Y,
        sahte: {
          2: [
            [22, 36],
            [30, 37],
          ],
        },
        sahteRenk: '#b0a48f',
        pusula: 1,
        goster: i =>
          A.kart(
            [
              '',
              'İzler küçük. Pabuçlarını ters bağlamış yine.',
              'Burada durmuş. Kar çiğnenmiş, uzun durmuş.',
              'Bir kere geri dönmüş. Sonra yine yola çıkmış.',
              'Burada oturup bir şey yemiş. Ceviz kabukları.',
              '',
            ][i] || 'İzler burada bitiyor.',
            'Karda iz',
          ),
        yanildi: () => A.kart('Bu bir tilkinin izi. Tilkiler vedalaşmaz.', 'Karda iz'),
      });
      A.bak(kar, 'ben');
      A.bak('ben', kar);
      A.kadraj([kar, 'ben'], { d: 4 });
      await A.konus('k: Uyanmışsın.', 'nuri: Uyandırmamışsın.', 'k: Not bıraktım ya.', 'nuri: Nota sarılınmaz. Gel buraya.');
      await A.yuru('ben', 3.1, -2.4);
      A.bak('ben', kar);
      A.jest(kar, 'happy');
      A.kadraj([kar, 'ben'], { d: 3.2 });
      await A.konus('* Çocuk bir süre konuşmadı. Kar da konuşmadı.', 'nuri: Bir şey alacaksın yanına. Boş elle dağa çıkılmaz. Seç.');
      const H = [
          ['atki', 'atki', 'Atkı', 5.4, -0.6],
          ['fener', 'elfener', 'İlk fenerin', 6.4, -2.4],
          ['ceviz', 'torba', 'Bir kese ceviz', 5.6, -4.2],
        ],
        E = H.map(([, g, , x, z]) => A.esya(g, x, z, { ne: g === 'torba' ? [0] : [], isik: '#ffe0a0', s: g === 'torba' ? 0.6 : 1 }));
      let sec = 'atki';
      await A.gez({
        t: 'Ona ne vereceksin? Atkın mı, ilk fenerin mi, bir kese ceviz mi?',
        nokta: H.map(([id, , t, x, z], i) => ({
          x,
          z,
          r: 1.5,
          t: 'Bunu ver',
          ic: 'el',
          son: 1,
          do: () => {
            sec = id;
            E[i].userData.kalk();
            A.sfx('esya');
            A.bilgi(t);
          },
        })),
      });
      K.sonuc.ani_hediye = sec;
      await A.yuru('ben', 3.1, -2.4);
      A.bak('ben', kar);
      A.kadraj([kar, 'ben'], { d: 3.4 });
      await A.konus(
        ...{
          atki: ['k: Bu kaşındırıyor.', 'nuri: Kaşındıkça beni hatırlarsın.'],
          fener: ['k: Ama bu senin ilk fenerin!', 'nuri: İkincisini alırım. Kardeşin ikincisi satılmıyor.'],
          ceviz: ['k: Bu kadar cevizi kim yer?', 'nuri: Günde bir tane. Bitince dönersin.'],
        }[sec],
        'k: Her yıl bir mektup yazarım.',
        'nuri: Her ay yaz.',
        'k: Postacının dizleri kopar abi.',
        'nuri: Peki. Her yıl. Ben de her akşam fenerine bakarım.',
        'k: Köyden görünmez ki.',
        'nuri: Olsun. Ben baktığımı bilirim.',
      );
      const c = await A.sec([
        ['Bir kere daha sarıl.', 'sefkat'],
        ['Hadi git. Arkana bakma.', 'cesaret'],
        ['Yolu ezberle ki dönebilesin.', 'akil'],
      ]);
      await A.konus(
        [
          '* Kollarının arasında bir kuş kadardı. Ama bekçilerin duruşu vardı üstünde.',
          '* Üç adım attı, arkasına baktı. Beş adım attı, yine baktı.',
          'k: Ezberledim bile. Çınardan sola, buluttan sağa.',
        ][c],
      );
      const p = A.yuru(kar, 8, -21, {
        hiz: 1.5,
        yol: [
          [-4, -4],
          [-2, -13],
        ],
      });
      A.kam([5.6, 1.4, 2], [-1, -11, 0.9], 1);
      await A.es(2.4);
      A.sis(-2, -9, { n: 26, r: 3, a: 0.4 });
      await A.konus('* Kar, izlerini usul usul doldurdu.', '* Nuri akşama kadar orada durdu. Kimse ona niye durduğunu sormadı. O da kimseye söylemedi.');
      await Promise.race([p, A.es(0.1)]);
    },
  },
  // ------------------------------------------------------------ 6
  {
    id: 'kale',
    f: 'f_kale',
    n: 'Uyumayan Bekçi',
    alt: 'Herkesin yanlış bildiği gece',
    nerede: "Sis Kalesi'nin avlusu",
    z: 'kale',
    yer: [-4, -25.6],
    at: { x: 1.8, z: -19.6, ry: Math.PI },
    hero: 'gece',
    saat: 2,
    kart: 'Gece Hanım o gece hiç uyumadı. Alev, yağ doluyken, rüzgâr yokken, bembeyaz bir sisin içinde kendiliğinden söndü.',
    ipucu: 'Gece Hanım uyumamıştı! Feneri korku değil, bembeyaz bir sis söndürdü.',
    async sahne(A, F) {
      A.kimlik({
        g: solgun({ n: 'Gece', m: 'gece', pt: 1.05 }),
        c: solgun({ n: 'Penceredeki Çocuk', m: 'cocuk1', pt: 1.4 }),
        h: solgun({ n: 'Kaleli', m: 'yr_kale_h', pt: 1.1 }),
        e: solgun({ n: 'Muhafız', m: 'yr_kale_m', pt: 0.8 }),
      });
      const L = [0, -23],
        fen = A.esya('elfener', L[0], L[1], { ne: [1], s: 4.2, isik: '#ffcf6a', isikB: 1.7 }),
        cocuk = A.kisi({ n: '', m: 'cocuk1' }, 7.4, -17.4, { don: L });
      A.kadraj(['ben', [L[0], L[1], 1.2]], { d: 4.6 });
      await A.konus(
        '* Kalenin en uzun gecesi. Şehirde ateşli bir hastalık vardı. Fener yanarsa çocuklar daha az sayıklıyordu.',
        'g: Bir gece daha. Yalnız bir gece daha uyanık kalayım.',
      );
      await A.gez({
        t: 'Feneri geceye hazırla.',
        nokta: [
          {
            x: -5.6,
            z: -18.6,
            r: 1.9,
            t: 'Yağı al',
            ic: 'yag',
            do: async () => (A.sfx('su'), await A.konus('g: Testi dolu. Ağzına kadar. Sabaha yeter, öğlene bile kalır.')),
          },
          {
            x: L[0],
            z: L[1] + 1.4,
            r: 1.9,
            t: 'Camı sil',
            ic: 'isik',
            do: async () => (
              A.jest('ben', 'wave'),
              A.parla(L[0], L[1], { h: 1, n: 14 }),
              await A.konus('g: Cam tertemiz. Kendimi görüyorum. Gözlerimin altı da fener isi olmuş.')
            ),
          },
          {
            x: cocuk.x,
            z: cocuk.z,
            r: 2.2,
            t: 'El salla',
            ic: 'el',
            do: async () => {
              A.kadraj([cocuk, 'ben'], { d: 3.6 });
              A.jest(cocuk, 'wave');
              await A.konus('c: Gece abla! Masal?', 'g: Sen yat. Yarın iki tane anlatırım.', 'c: Söz mü?', 'g: Bekçi sözü.');
            },
          },
        ],
      });
      A.sil(cocuk);
      await A.yuru('ben', 1.6, -21.4);
      A.bak('ben', L);
      A.kadraj(['ben', [...L, 1.2]], { d: 4 });
      await A.konus('g: Şimdi otur. Yok, oturma. Oturan uyur.');
      const n = await A.uyanik({
        sure: 15,
        soz: [
          'Üçüncü gecedir uyumadın.',
          'Ayaklarım üşüyor. İyi. Üşüyen uyumaz.',
          'Ninniyi söyle. Hayır, söyleme, uykun gelir.',
          'Elimde fener, avcumda nur...',
          'Az kaldı. Horozlar neredeyse uyanır.',
        ],
      });
      F.ani.saat = 4.2;
      A.kadraj(['ben', [...L, 1.2]], { d: 4.2 });
      await A.konus(n ? '* Kapakların bir an ağırlaştı. Ama hiç kapanmadı. Işık bunu gördü.' : '* Bir an bile kapamadın gözlerini. Işık bunu gördü.');
      for (let i = 0; i < 5; i++) {
        A.sis(-9 + i * 3.4, -27 + (i % 2) * 5, { c: ['#ffffff', '#f4f7ff'], n: 16, r: 2.2, a: 0.6 });
        await A.es(0.35);
      }
      A.sfx('ruzgar_es');
      await A.konus('* Sonra beyaz bir şey geldi. Kapıdan değil, pencereden değil. Unutulmuş bir sözcük gibi, birdenbire oradaydı.', 'g: Kim var orada?');
      A.sis(L[0], L[1], { c: ['#ffffff'], n: 30, r: 1.4, a: 0.75 });
      await A.es(0.8);
      fen.userData.kalk();
      const f2 = A.esya('elfener', L[0], L[1], { ne: [0], s: 4.2 });
      F.W.setLit(false);
      A.sfx('fener_son');
      await A.konus('* Yağ doluydu. Rüzgâr yoktu. Alev, kendi adını unutmuş gibi bir an durdu. Ve söndü.', 'g: Hayır. Hayır, hayır... Şimdi yanıyordu!');
      for (let i = 0; i < 3; i++) {
        const g = await A.halka([L[0], L[1]], '#ff9a3a', 0.9 - i * 0.1);
        A.sfx(g > 1 ? 's_koz' : 'hayir');
        if (g > 1)
          F.fx.emit({
            kind: 'flame',
            n: 8,
            p: f2.position.clone().setY(f2.position.y + 0.7),
            r: 0.2,
            v: [0, 1.4, 0],
            c: ['#ffd05a', '#ff8a2e'],
            s: [0.2, 0.5],
            life: 0.6,
            rot: 0,
          });
        await A.es(0.4);
      }
      await A.konus('* Fitil tutuşuyor, ama ışık gelmiyordu. Hatırlanmayan bir ateş ısıtmaz.');
      F.ani.saat = 7;
      const e = A.kisi({ n: 'Muhafız', m: 'yr_kale_m' }, -3.4, -11.6, { ry: Math.PI }),
        h = A.kisi({ n: 'Kaleli', m: 'yr_kale_h' }, 3.6, -11.2, { ry: Math.PI });
      A.yuru(e, -0.6, -17.6, { hiz: 2.4, bak: L });
      await A.yuru(h, 3, -17.8, { hiz: 2.4, bak: L });
      A.kadraj([e, h, 'ben'], { d: 5 });
      await A.konus(
        'e: Fener sönmüş! Uyuyakalmış bu!',
        'g: Uyumadım...',
        'h: Uyumuş, uyumuş. Yazık, gencecik kız.',
        'g: Uyumadım ki. Yani... uyumuş olmalıyım. Başka nasıl olur?',
      );
      A.kadraj(['ben'], { d: 2.9 });
      await A.konus(
        '* Bir yanlışı herkes birden söylerse, insan kendi gözlerine inanmaz olur.',
        '* Gece Hanım o sabah kendine inanmayı bıraktı. Ama ışık gördüğünü unutmadı: O uyanıktı.',
      );
    },
  },
  // ------------------------------------------------------------ 7
  {
    id: 'koy',
    f: 'son',
    n: 'İki Bardak',
    alt: 'Üç kış, bir tepsi',
    nerede: "Çınaraltı Köyü'nün feneri",
    z: 'koy',
    yer: [3.2, -27.2],
    git: 'o_dede',
    at: { x: 0.2, z: 2.6, ry: Math.PI },
    saat: 19.4,
    kart: 'Nuri Dede her akşam iki bardak çay koydu. Önce kardeşi içindi. Sonra adını unuttu. Sonra yalnızca "Dursun" dedi.',
    ipucu: "İkinci bardak, Nuri Dede'nin kardeşi içindi. Bardağı kaldırınca içi üşüyor, nedenini bilmiyor.",
    async sahne(A, F) {
      const GEN = solgun({ n: 'Nuri', m: 'nuric', pt: 0.95 });
      A.kimlik({ genc: GEN, nuri: USTA, dede: solgun({ n: 'Nuri Dede', m: 'dede', pt: 0.68 }) });
      const T = [0.2, 0.3];
      let nuri = A.kisi(GEN, 0.2, -0.75, { ry: 0 }),
        tep = A.esya('tepsi', ...T, { ne: [0, 0], y: 0.82 });
      const bardak = async (o, dolu = 1) => {
        A.kam([0.2, 3.4, 2], [0.2, 0.2, 0.9]);
        await A.doldur(o);
        tep.userData.kalk();
        tep = A.esya('tepsi', ...T, { ne: [dolu, 1], y: 0.82 });
      };
      A.kadraj([nuri, 'ben'], { d: 3.8, yan: 1.5 });
      await A.konus(
        '* Birinci kış. Işık seni bir komşu çocuğunun yerine koydu.',
        'genc: Gel gel, kapıyı kapa, kar giriyor! Çayı yeni demledim.',
        'genc: Bu bardak benim. Öteki de dağdaki haylazın. Mektubu bugünlerde gelir, belki kendi de gelir.',
        'genc: İkisini de sen doldur. Onunki dudak payı istemez, o çayın hepsini ister.',
      );
      await bardak({ n: 2, baslik: 'İki bardak çay', ipucu: 'Basılı tut, çizgiye gelince bırak.', ara: 'Şimdi dağdakinin bardağı.' });
      await A.konus('genc: Tamamdır. Soğumadan gelirse şanslı. Soğuyunca gelirse yenisini koyarız.');
      await A.perde(1);
      A.sil(nuri);
      nuri = A.kisi(USTA, 0.2, -0.75, { ry: 0 });
      tep.userData.kalk();
      tep = A.esya('tepsi', ...T, { ne: [0, 0], y: 0.82 });
      A.kadraj([nuri, 'ben'], { d: 3.8, yan: -1.5 });
      await A.perde(0);
      await A.konus(
        '* Yirmi kış sonra. Işık seni bir çırağın yerine koydu. Masadaki mektup destesi inceydi. En üsttekinin tozu alınmamıştı.',
        'nuri: Geç kaldın evlat. Doldur bakalım. İkisini de.',
      );
      const a = await A.sec([
        ['İkinci bardak kimin?', 'akil'],
        ['Misafir mi bekliyoruz?', 'sefkat'],
      ]);
      await A.konus(a ? 'nuri: Misafir değil o. O şeyin... kardeşimin.' : 'nuri: Kardeşimin tabii. Kardeşimin...');
      A.jest(nuri, 'look');
      await A.konus('nuri: Adı neydi canım? İnsan kardeşinin adını unutur mu? Dilimin üstünde, üflesem uçacak.', 'nuri: Neyse. Sen doldur. Gelince kendisi söyler.');
      await bardak({ n: 2, baslik: 'İki bardak çay', ipucu: 'Çizgiye gelince bırak.', ara: 'Şimdi adı dilin ucunda olanın bardağı.', hiz: 0.5 });
      await A.konus('* O akşam ikinci bardağın başında uzun uzun oturdu. Kimseye bir şey söylemedi.');
      await A.perde(1);
      A.poz(nuri, 'otur');
      nuri.a.position.set(-0.9, 0.02, -0.5);
      F.p.set(1.4, 0, 1.7);
      tep.userData.kalk();
      tep = A.esya('tepsi', ...T, { ne: [0, 0], y: 0.82 });
      A.bak('ben', T);
      A.kadraj([nuri, 'ben'], { d: 3.8, yan: 1.2 });
      await A.perde(0);
      await A.konus('* Bir kış daha. Belki geçen kış, belki ondan önceki. Masada mektup yoktu.', 'dede: Ha, sen misin. Otur. Çay koy.');
      await bardak({ n: 2, baslik: 'İki bardak çay', ipucu: 'Çizgiye gelince bırak.', ara: 'Bir tane daha koydun. Elin öyle alışmış.', hiz: 0.58 });
      const b = await A.sec([
        ['İkinciyi kaldırayım mı?', 'akil'],
        ['Bu da dursun mu?', 'sefkat'],
      ]);
      await A.konus(b ? 'dede: Dursun, dursun. Ben de bilmiyorum niye. Dursun.' : 'dede: Yok. Dursun.', 'dede: Kaldırınca içim üşüyor.');
      A.kam([0.9, 1.7, 1.35], [T[0] + 0.1, T[1], 0.9], 1.4);
      await A.konus('* O günden sonra kimse sormadı. Bardak her akşam doldu, her akşam soğudu.', '* Işık, bardağın belinde bir parmak izi hatırlıyor. Küçük bir parmak.');
    },
  },
  // ------------------------------------------------------------ 8
  {
    id: 'liman',
    f: 'f_liman',
    n: 'Ulaşmamış Mektuplar',
    alt: 'Dibi görünmeyen bir torba',
    nerede: "Yakamoz Limanı'nın feneri",
    z: 'liman',
    yer: [34.4, 33.4],
    at: { x: 2.4, z: 6.2, ry: 0.6 },
    saat: 21.4,
    kart: 'Dağa giden de, dağdan gelen de aynı torbada kalmıştı. İki kardeş, birbirini küs sandı. Mektuplar şişelere konup denize bırakıldı.',
    ipucu: 'Mektuplar hiç ulaşmadı. Şişeler denize bırakıldı: Belki bir kıyıya vurmuşlardır.',
    async sahne(A, F) {
      const PO = solgun({ n: 'Postacı Cemal', m: 'koylu2', pt: 0.9 });
      A.kimlik({ p: PO });
      const p = A.kisi(PO, 4.4, 7.2, { don: [2.4, 6.2], tut: 'lamp' });
      A.esya('torba', 3.4, 8.4, { ne: [1], s: 1.2 });
      A.kadraj([p, 'ben'], { d: 4 });
      await A.konus(
        '* Fırtınalı bir kış. Limandan ne gemi çıkıyor ne mektup.',
        'p: Tut şu torbanın ucundan. Ulaşmayanların torbası bu. Adresi ıslanmış, yolu kapanmış, sahibi taşınmış.',
        'p: Dağa gidecekleri sola ayır, köye gidecekleri sağa. Bakarsın yol açılır.',
      );
      await A.ayikla({
        baslik: 'Ulaşmayanların torbası',
        ipucu: 'Bu mektup nereye gidiyordu?',
        sol: 'Dağa',
        sag: 'Köye',
        kart: [
          { alt: 'Islanmış zarf', t: '"Kaf Dağı, uzak fenerin bekçisine"', y: 0 },
          { alt: 'Tertemiz zarf', t: '"Çınaraltı Köyü, fenerci Nuri\'ye"', y: 1 },
          { alt: 'Çay lekeli', t: '"Atkın eskidiyse söyle, yenisini öreyim."', y: 0, not: 'Atkıyı ören köydeydi.' },
          { alt: 'Eğri büğrü çocuk yazısı', t: '"Abi, bu yıl kar boyumu geçti!"', y: 1, not: 'Kar boyunu geçiyorsa dağdan yazmış.' },
          { alt: 'Kalemi bastıra bastıra', t: '"Niye yazmıyorsun? Küstün mü bana?"', y: 0, not: 'Çay kokuyor. Köyden dağa.' },
          { alt: 'Aynı bastırılmış kalem', t: '"Abi, mektubum gelmedi mi? Küstün mü bana?"', y: 1, not: '"Abi" diyor. Dağdan köye.' },
        ],
      });
      A.kadraj([p, 'ben'], { d: 3.6 });
      A.jest(p, 'look');
      await A.konus('p: Bak şu işe. İkisi de ötekini küs sanıyor.', 'p: Oysa mektuplar burada, torbanın dibinde birbirine sarılmış yatıyor.');
      const c = await A.sec([
        ['Denize verelim, belki bulur.', 'sefkat'],
        ['Ben götürürüm!', 'cesaret'],
        ['Şişeye koyalım, ıslanmasın.', 'akil'],
      ]);
      await A.konus(
        [
          'p: Denize mi? Deniz okuma bilmez ama taşımayı iyi bilir.',
          'p: Dağ yolu üç bahardır kapalı evlat. Sen gidersen seni de bu torbaya koyarız.',
          'p: Şişe... Bak bunu otuz yıllık postacı düşünemedi.',
        ][c],
        'p: Şurada boş şişeler var. İskelenin ucundan bırakalım. Deniz kimseye kapı kapatmaz.',
      );
      const Z = [
        [2, 13.4],
        [2, 16.4],
        [2, 19.4],
      ];
      A.yuru(p, 2.2, 10.8, { hiz: 2, yol: [[2.6, 9]], bak: [2, 30] });
      await A.gez({
        t: 'Üç şişeyi iskeleden denize bırak.',
        nokta: Z.map(([x, z], i) => ({
          x,
          z,
          r: 2,
          t: 'Şişeyi bırak',
          ic: 'su',
          do: async () => {
            const yan = -1,
              s = A.esya('sise', x, z, { y: F.W.Z.water.y + 0.05, isik: '#bff4e6' });
            s.position.x += yan * 1.7;
            s.rotation.z = 0.9;
            A.sfx('su');
            A.damla(x + yan * 1.7, z);
            A.kam([x + 0.2, z - 2.9, 3.2], [x + yan * 2, z + 1.2, 0.4]);
            A.surukle(s, yan * 5, 11, 9);
            await A.konus(
              [
                '* Birinci şişe. İçinde bir mektup, kenarında ceviz lekesi.',
                '* İkinci şişe. "Atkımı takıyor musun?" diye başlıyordu.',
                '* Üçüncü şişe. "Abi, burada yıldızlar çok yakın. Sana bir tane ayırdım."',
              ][i],
            );
          },
        })),
      });
      A.kam([2, 14.8, 4.6], [-1.6, 22.5, 0], 1.6);
      await A.konus('* Şişeler birer birer karanlığa karıştı. Hiçbiri batmadı.', 'p: Bir gün biri bulur. Bulan okur. Okuyan da anlar ki kimse kimseye küsmemiş.');
    },
  },
  // ------------------------------------------------------------ 9
  {
    id: 'orman',
    f: 'f_orman',
    n: 'Çınardaki Harf',
    alt: 'Tek tanığı bir sincap olan sır',
    nerede: "Ulu Orman'ın feneri",
    z: 'orman',
    yer: [3.4, 38.6],
    at: { x: 7.6, z: 4.6, ry: -2 },
    hero: 'findicik',
    yaren: 1,
    saat: 14,
    kart: 'İki kardeş ulu çınara iki harf kazıdı. Biri N. Ötekinin üstünü ağaç bile unutup kapattı.',
    ipucu: 'İkinci harf: iki yol yukarıda ayrı başlıyor, aşağıda buluşuyor.',
    async sahne(A, F) {
      A.kimlik({ nuri: NURI, k: SIL, usta: USTA });
      // çınarın güneydoğu eteği
      const Q = [4.9, 2.2],
        nuri = A.kisi(NURI, Q[0], Q[1] + 1.1, { don: [1, 2] }),
        kar = kardes(A, Q[0] - 0.1, Q[1] - 0.7, { don: [1, 2] });
      A.kadraj([nuri, kar, 'ben'], { d: 5 });
      await A.konus(
        '* Işık bu kez sana iki ayak değil, dört pati verdi. O gün çınarın dibinde küçük bir ottomondan başka tanık yoktu.',
        'nuri: Önce benimki. İki direk, bir çapraz. Al sana N.',
        'k: Şimdi benimki! Ben kazıyacağım.',
        'nuri: Parmağını kesersin.',
        'k: Parmağım küçük, ama harfim büyük olacak.',
      );
      const CV = [
          [7.8, -1.4],
          [6.4, 8],
          [-1.4, 7.4],
        ],
        E = CV.map(([x, z]) => A.esya(M.tabure('#9a6b3f'), x, z, { s: 0.28, isik: '#ffd98a' })),
        L = [
          ['k: Abi, ağaç büyüyünce harfler de büyür mü?', 'nuri: Büyür tabii. Biz kocayınca ev kadar olurlar. Uzaktan okuruz.'],
          ['nuri: Senin harfin kolaymış. İki çizgi, bitti gitti.', 'k: Kolay değil! Ortada buluşturması zor.'],
          ['k: Kaybolursak burada buluşalım mı?', 'nuri: Kaybolmayız ki.', 'k: Olsun. Yine de burada.'],
        ];
      await A.gez({
        t: 'Onlar kazırken üç kestane topla.',
        nokta: CV.map(([x, z], i) => ({
          x,
          z,
          r: 1.7,
          t: 'Kap',
          ic: 'pati',
          do: async () => {
            E[i].userData.kalk();
            A.sfx('esya');
            A.jest('ben', 'happy');
            A.kadraj([nuri, kar], { d: 4 });
            await A.konus(L[i]);
          },
        })),
      });
      await A.perde(1);
      A.sil(nuri);
      A.sil(kar);
      const yas = A.kisi(USTA, 4.6, 0.6, { don: [1, 2] });
      F.p.set(6.6, F.W.height(6.6, 4), 4);
      F.ani.saat = 17.6;
      A.bak('ben', yas);
      A.kadraj([yas, 'ben'], { d: 4.4 });
      await A.perde(0);
      await A.konus(
        '* Kırk yaz geçti. O ottomonun torununun torunu aynı dalın dibindeydi. Bir adam geldi, elini kabukta gezdirdi.',
        "usta: Buradaydı. N'nin yanında bir harf daha vardı.",
        'usta: Kime sorsam "ağaç kabuğu işte" diyor. Ben de öyle demeye başlayacağım yakında.',
      );
      const c = await A.sec([
        ['Pabucunu dürt: "Buraya bak!"', 'cesaret'],
        ['Avcuna bir kestane bırak.', 'sefkat'],
        ['Harfin yosununu temizle.', 'akil'],
      ]);
      await A.konus(
        [
          'usta: Hişt, bağcığımı yeme. Ne var orada? Yosun işte.',
          'usta: Bana mı? Sağ ol. Biri bana kış için... Yok, ben birine verirdim. Kimeydi?',
          'usta: Kazı bakalım yaramaz. İkimiz de bir şey arıyoruz.',
        ][c],
      );
      A.kam([6.9, 3.4, 1.7], [3.4, 2.1, 1.25]);
      A.kazi('N', [5.4, 2.9, 1.25], [1, 2.4], { em: 0.15, c: '#c9a878' });
      const vh = A.kazi('V', [5.4, 1.9, 1.25], [1, 1.6], { em: 0.7 });
      vh.visible = false;
      for (let i = 0; i < 3; i++) {
        const g = await A.halka([3.4, 2, 1.3], '#a8d86a', 0.95 - i * 0.08);
        A.sfx(g > 1 ? 'topla' : 'hayir');
        F.fx.emit({ kind: 'leaf', n: 10, p: A.nokta(3.5, 2, 1.3), r: 0.4, sp: [0.4, 1.4], c: ['#5f8f4a', '#8ab05a'], s: [0.1, 0.24], life: 1.1, g: 2, add: false });
        await A.es(0.35);
      }
      vh.visible = true;
      A.sfx('isilti');
      await A.konus('* Yosun döküldü. Altından iki yol çıktı. Yukarıda ayrı başlıyor, aşağıda buluşuyorlardı.');
      A.kadraj(['ben', yas], { d: 4.6 });
      await A.yuru(yas, 4.6, 9.6, { hiz: 1.3 });
      await A.konus('* Ama adam çoktan arkasını dönmüştü. Gözlüğü evdeydi, akşam oluyordu, çay demlenecekti. İki bardak.');
    },
  },
  // ------------------------------------------------------------ 10
  {
    id: 'bozkir',
    f: 'f_bozkir',
    n: 'Bomboş Zarf',
    alt: 'Son mektubun yolculuğu',
    nerede: "Altın Bozkır'ın feneri",
    z: 'bozkir',
    yer: [5.4, 39.6],
    git: 'o_kervan',
    at: { x: 1.8, z: 3.2, ry: Math.PI },
    saat: 22,
    kart: 'Son mektup kervansaraya kadar geldi. Üstündeki ad, kervancının gözü önünde silindi. Zarf bir taşın altına saklandı.',
    ipucu: 'Zarf hâlâ kervansaraydaki sütunun dibinde olmalı. Git, bak.',
    async sahne(A, F) {
      const BE = solgun({ n: 'Genç Bekir', m: 'mkkervan', pt: 0.95 });
      A.kimlik({ b: BE });
      const b = A.kisi(BE, 3.6, 2.6, { don: [1.8, 3.2] });
      A.kadraj([b, 'ben'], { d: 3.8 });
      await A.konus(
        '* Kervansarayın en rüzgârlı gecesi. Develer bile kapıya sırtını dönmüş.',
        'b: Bu zarf için kırk konak yol geldim. Dağın eteğinde bir çoban verdi. "Bekçi artık aşağı inemiyor" dedi.',
        'b: Üstünde ad vardı. Vardı yani. Dün akşam okudum.',
      );
      const zf = A.esya('zarf', 2.4, -1.2, { ne: [0], y: 0.95, isik: '#ffe9b0', s: 1.3 });
      A.esya(M.tabure(), 2.4, -1.2, { s: 1.9 });
      await A.gez({ t: 'Zarfa yakından bak.', nokta: [{ x: 2.4, z: -1.2, r: 1.9, t: 'Bak', ic: 'goz' }] });
      await A.yuru('ben', 1.2, -0.9);
      A.bak('ben', [2.4, -1.2]);
      A.kam([2.5, 0.7, 2], [2.2, -1.2, 0.95]);
      await A.konus(
        '* Mürekkep kar gibi eriyordu. Son harfin kuyruğu, sen bakarken kâğıda çekildi.',
        'b: Dur, dur! Kalanını kurtaralım. Ezberimdeydi. Sen parçaları diz, ben söyleyeyim.',
      );
      await A.sirala({
        baslik: 'Zarfın üstünde ne yazıyordu?',
        ipucu: 'Sözleri doğru sıraya koy.',
        parca: ['Bu mektup', 'çınarın altındaki', 'köyün fenerini yakan', 'abime', 'ulaşsın.'],
      });
      A.kadraj([b, 'ben'], { d: 3.6 });
      await A.konus('b: Tamam! Aynen böyleydi! Altındaki ad neydi peki?');
      const c = await A.sec([
        ['Sen okumuştun!', 'cesaret'],
        ['Zorlama, belki gelir.', 'sefkat'],
        ['İlk harfi neydi?', 'akil'],
      ]);
      await A.konus(
        [
          'b: Okudum. Okudum ama... Ağzımda tadı var, sözü yok.',
          'b: Gelmiyor. Dün gelirdi. Düne kadar gelirdi.',
          'b: İlk harfi... İki çizgi mi vardı? Elim biliyor sanki, dilim bilmiyor.',
        ][c],
      );
      A.sis(-5, 3, { n: 14, r: 1.6, a: 0.4, c: ['#ffffff'] });
      await A.konus(
        '* Dışarıda bembeyaz bir sis kervansarayın duvarına yaslandı. Ses çıkarmadı. Unutuş zaten ses çıkarmaz.',
        'b: Atmaya kıyamam. Şu sütunun dibinde oynak bir taş var. Sahibi bir gün gelir, alır.',
      );
      await A.gez({
        t: 'Zarfı sütunun dibindeki taşın altına sakla.',
        nokta: [{ x: 4.2, z: -1.7, r: 1.7, t: 'Sakla', ic: 'el', do: () => (zf.userData.kalk(), A.sfx('hazine')) }],
      });
      const d = await A.sec([
        ['Ben hatırlayacağım.', 'cesaret'],
        ['Üşümesin, mendile saralım.', 'sefkat'],
        ['Taşa bir işaret koyalım.', 'akil'],
      ]);
      A.kadraj([b, 'ben'], { d: 3.8 });
      await A.konus(
        [
          'b: Birinin hatırlaması yeter derler. Bir tek kişinin.',
          'b: Zarf üşür mü? Üşür galiba. Ver mendilimi de sar.',
          'b: Koy bir işaret. Ama okunur bir şey olsun, benim yazım gibi değil.',
        ][d],
        '* Taş yerine oturdu. Kervan sabah yola çıktı. Zarf ise bekledi. Beklemek ailede vardı.',
      );
    },
  },
];
export const aniBul = id => ANI.find(q => q.id === id);
