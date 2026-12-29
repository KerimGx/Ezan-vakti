// İkinci Kitap "Unutulan Fener": ana hikâye. Bölümler: önsöz, İmbat Adası, Derin Şehir, Bulut Yaylası, Kaf Dağı, Vefa Gecesi.
// Her bölüm bir zincirdir (game/adim.js, ana: 1); sıradaki adım kitap2Adim() ile objective() satırına girer.
import { S, addYaren, fl, kilik, set } from '../game/state.js';
import { eklenti } from '../game/eklenti.js';
import { F as F_ } from '../game/field.js';
import { make } from '../game/rules.js';
import { SPECIES } from './species.js';
import { P, duel, ekle } from './story.js';
import { EFSANE, sonra as kayipFenerler } from './story2.js';
import { EFSANE2 } from './efsane2.js';
import { YER2 } from './yer2.js';
import * as PR from '../world/props.js';
import { KAF_EV } from '../world/yeni/kaf.js';
import { NINNI } from './ani.js';
import { TR } from './trainers.js';
import { GUN } from '../world/gun.js';
import { OZET, gorevEkle } from './gorev.js';
import { ZINCIR, adimNo, zincir as kurZincir } from '../game/adim.js';
import { esyaEkle, kisiEkle } from '../game/konuk.js';
const { ada: AD, derin: DE, yayla: YA, kaf: KA } = YER2,
  yer = ([x, z]) => [x, z],
  YAZI = ['V', 'E', 'F', 'A'],
  Z = [], // bölümler; kişiler yerleşince (dosyanın sonunda) kurulur
  zincir = q => Z.push(q);
/** kişi kaydı: YER2 noktasında */
const kisi = (z, who, [x, y, ry], o = {}) => kisiEkle(z, { who, x: x + (o.dx || 0), z: y + (o.dy2 || 0), ry: o.ry ?? ry, ...o });
/** bir düelloyu bir kez kazandırır; fener yakılamazsa yeniden dövüşülmez */
const yen = async (A, k) => fl('t_' + k) || (await A.duel(k));
/** fenerin sınavı ve töreni → yandı mı. n: bekçi (vazgeçilirse kendi sözüyle bekler) */
const yak = async (A, f, m, n, sonra) => {
  if (fl(f)) return true;
  if (await A.ceremony(f, m, n.d.who ? P[n.d.who] : n.who)) return true;
  A.kadraj([n, 'ben'], { d: 3.4 });
  await A.konus(...sonra);
  return false;
};
async function dogru(A, L) {
  for (;;) {
    const i = await A.ask(L.map(q => q[0]));
    await A.konus(...[].concat(L[i][1]));
    if (L[i][2]) return i;
  }
}
/** oyuncuyu sahne yerine koyar (perde kapalıyken) */
const koy = (F, x, z, ry) => {
  F.p.set(x, F.W.height(x, z), z);
  F.hero.position.copy(F.p);
  if (ry != null) F.ry = F.hero.rotation.y = ry;
};
/** bulunan harf: bekçiyle oyuncunun arasında, havada büyür */
async function harfBul(A, F, i, n) {
  const x = (n.a.position.x + F.p.x) / 2,
    z = (n.a.position.z + F.p.z) / 2,
    h = 1.4;
  A.kadraj([n, 'ben'], { d: 4, ust: 0.15 });
  const c = F.camFix.p,
    yon = Math.atan2(c.x - x, c.z - z),
    m = A.esya('harf', x, z, { dy: h, ne: [YAZI[i], '#ffd15c', 0.75], s: 0.01, isik: '#ffc04a', isikB: 0.8 });
  A.sfx('ani_ac');
  A.parla(x, z, { h, n: 30 });
  await A.gecis(1.1, k => {
    m.scale.setScalar(0.01 + k * 1.5);
    m.rotation.y = yon + (1 - k) * 5;
  });
  await A.es(0.5);
  set('harf' + i);
  A.bilgi(`Bir harf buldun: ${YAZI.map((c, k) => (fl('harf' + k) ? c : '·')).join(' ')}`);
  return m;
}
// ------------------------------------------------------------ Ak Sis: köyde yerde sürünen beyaz tutamlar
let sis = 0,
  duvar = null, // sahnedeki sis duvarı: { x, z, a: uzandığı yön, b: yarı boy, W }
  hazir = false;
/** sisin yoğunluğu: köyde bölüm bölüm incelir, uzak diyarlarda fener yanınca kalkar */
const akSis = F => {
  if (!F.W) return;
  const z = F.zone,
    n = ['f_ada', 'f_derin', 'f_yayla'].filter(fl).length;
  F.W.akSis =
    F.ani || fl('f_kaf') || (z === 'kaf' && fl('k2_ad'))
      ? 0
      : z === 'koy'
        ? fl('k2_koy_a')
          ? 0.8 - 0.12 * n
          : 0
        : z === 'kaf'
          ? 0.5
          : ['ada', 'yayla'].includes(z) && !fl('f_' + z)
            ? 0.4
            : 0;
};
/** Ak Sis varken köyün ezgisi değişir */
F_.mzEk = () => (F_.zone === 'koy' && fl('k2_koy_a') && !fl('f_kaf') ? 'kitap2' : null);
eklenti({
  kur(F) {
    if (F.zone === 'koy' && fl('son')) hazir = true;
    akSis(F);
  },
  yenile: F => akSis(F || F_),
  kare(F, dt) {
    if (duvar) {
      if (duvar.W !== F.W || !F.busy) {
        // sahne bitti ya da oyuncu vazgeçti
        duvar = null;
        akSis(F);
        if (F.W.akSis != null) F.W.apply();
      } else if ((duvar.t = (duvar.t || 0) - dt) < 0) {
        duvar.t = 0.09;
        const q = (Math.random() * 2 - 1) * duvar.b,
          x = duvar.x + Math.sin(duvar.a) * q,
          z = duvar.z + Math.cos(duvar.a) * q;
        F.fx.emit({
          kind: 'smoke',
          n: 3,
          p: F.p.clone().set(x, F.W.height(x, z) + 0.9, z),
          r: 1.2,
          sp: [0.1, 0.5],
          v: [0, 0.25, 0],
          c: ['#ffffff', '#f2f0fa'],
          s: 2.2,
          s1: 4.4,
          life: [1.8, 3.2],
          a: 0.6,
          add: false,
        });
      }
    }
    if (F.zone !== 'koy' || !fl('k2_koy_a') || fl('f_kaf') || F.ani) return;
    if ((sis -= dt) > 0) return;
    sis = 0.5 + 0.28 * ['f_ada', 'f_derin', 'f_yayla'].filter(fl).length;
    const a = Math.random() * 6.28,
      r = 4 + Math.random() * 9,
      x = F.p.x + Math.sin(a) * r,
      z = F.p.z + Math.cos(a) * r;
    F.fx.emit({
      kind: 'smoke',
      n: 2,
      p: F.p.clone().set(x, F.W.height(x, z) + 0.35, z),
      r: 1,
      sp: [0.05, 0.3],
      v: [0.25, 0.06, 0.1],
      c: ['#ffffff', '#f2f0fa'],
      s: 1.6,
      s1: 3.4,
      life: [2.6, 4.2],
      a: 0.34,
      add: false,
    });
  },
});
// ================================================================ ÖNSÖZ: AK SABAH
zincir({
  id: 'k2_koy',
  ana: 1,
  n: 'Ak Sabah',
  acik: () => fl('son') && hazir,
  adim: [
    {
      t: "Çınaraltı Köyü'ne dön.",
      yer: ['koy', 0, 0, 90],
      do: async (A, F) => {
        await A.perde(1);
        F.W.akSis = 0.95;
        F.W.apply();
        koy(F, 3.4, 3, -2.6);
        A.music('kitap2');
        for (let i = 0; i < 10; i++) A.sis(Math.sin(i * 0.63) * 8, Math.cos(i * 0.63) * 8, {});
        A.kam([7.4, 8.6, 3.4], [1.4, -0.6, 1], 9);
        await A.perde(0);
        await A.konus(
          '* Köye girdin. Bir şey eksikti, ama ne olduğunu hemen anlayamadın.',
          '* Sonra anladın: Ses. Sabahın bu saatinde köyde hiç bu kadar az ses olmazdı.',
        );
        const n = A.kisi('nine', 5.6, 1.6, { don: [3.4, 3] });
        A.kadraj([n, 'ben'], { d: 3.6 });
        await A.konus(
          'nine: Günaydın kuzum. Bak hele, sana bir şey soracağım.',
          '* Elinde oklava vardı.',
          'nine: Bu ne?',
          '* ...',
          'nine: Sabah elimde buldum. Tahta. Uzun. Baston desem, kısa. Kırk yıldır elimdeymiş gibi oturuyor avucuma.',
        );
        const e = A.kisi('ece', 0.6, 4.6, { don: [3.4, 3] }),
          c = A.kisi('can', -0.6, 3.4, { don: [0.6, 4.6] });
        A.kadraj([e, c], { d: 3.8 });
        await A.konus(
          'ece: Var git... var git... Sonra neydi?',
          'can: Neyin sonrası?',
          'ece: Ninninin! Dün biliyordum! Ağzımın ucunda duruyor ama ağzımın ucu nerede, onu bulamıyorum.',
        );
        const d = A.bul('dede');
        A.kadraj([d, 'ben'], { d: 3.8 });
        A.music('sessiz');
        await A.konus(
          '* Yerde ince, bembeyaz bir sis dolaşıyordu. Kara Sis gibi soğuk değildi. Hiçbir şey gibi değildi.',
          '* Çınarın altında Nuri Dede iki bardak çay doldurdu. Başını kaldırdı, sana gülümsedi.',
          'dede: Geç otur, soğuyor. Nerede kaldın Vefa?',
        );
        A.jest(d, 'shake');
        await A.es(1);
        await A.konus(
          '* Çınarın bütün yaprakları aynı anda sustu.',
          'dede: ...Ne dedim ben?',
          'dede: Kim dedim?',
          '* Ottomonun kulaklarını dikti. Bu adı ilk kez duyuyordun. Ama fenerin, belinde, bir kerecik kırpıştı.',
        );
        A.jest(n, 'look');
        await A.konus("nine: Nuri'ye de bir şey oldu. Kuzum, sen önce bana yardım et. Şu tahtayla ne yapıyordum ben?");
      },
    },
    {
      t: "Hatice Nine'ye böreğini hatırlat.",
      sar: ['koy', 'nine'],
      do: async (A, F, n) => {
        await A.konus(
          'nine: Un var. Peynir var. Bir de bu tahta. Üçü birbirini tanıyor gibi ama tanıştıramıyorum.',
          '* Kaç kere yemiştin o böreği. Ellerini kaç kere izlemiştin.',
        );
        await A.sirala({
          baslik: "Hatice Nine'nin böreği",
          ipucu: 'Nine nasıl yapardı? Sırayla dokun.',
          parca: ['Hamuru yoğur,', 'incecik aç,', 'peyniri serp,', 'rulo yap,', 'fırına ver,', 'komşuya da götür.'],
        });
        A.jest(n, 'happy');
        await A.konus(
          'nine: Komşuya da götür... Komşuya da götür!',
          'nine: Oklava! Bu oklava! Ay benim kuzum! Ellerim biliyormuş, başım unutmuş!',
          'nine: Demek unutulan şey kaybolmuyor. Biri tutup ucundan söyleyince geri geliyor. Çocuklara da söyle hele.',
        );
        A.give('borek', 3);
      },
    },
    {
      t: "Ece'ye ninninin sırasını hatırlat.",
      sar: ['koy', 'ece'],
      do: async (A, F, n) => {
        await A.konus('ece: {ad}! Sen hiç unutmazsın! Ninninin dizeleri kafamda dönüyor ama hepsi birbirine girdi.');
        await A.sirala({ baslik: "Ece'nin ninnisi", ipucu: 'Dizelere sırasıyla dokun.', parca: NINNI, ara: ' ' });
        A.jest(n, 'happy');
        await A.konus(
          'ece: "...Abin yanında, sen de uyu." Evet! Evet!',
          'ece: Nuri Dede bunu bana söylerken hep "abin" der. "Deden" demez. Neden ki? Benim abim yok ki.',
          '* Çocuklar tuhaf şeyleri kolayca fark eder. Büyükler de kolayca "hadi bakalım" der.',
          'ece: Ona sorsana!',
        );
      },
    },
    {
      t: "Nuri Dede'ye Vefa'nın kim olduğunu sor.",
      sar: ['koy', 'dede'],
      do: async (A, F, d) => {
        const ar = A.bul('aras') || A.kisi('aras', 4.4, 1.2, { don: [1.8, -0.8] }),
          g = A.kisi('gece', 0.2, 1.6, { don: [1.8, -0.8] });
        A.kadraj([d, g, ar, 'ben'], { d: 5 });
        await A.konus(
          'dede: Bütün sabah o adı kendi kendime söyledim. Söyledikçe ellerim ısınıyor. Yüzü yok. Sesi yok. Yalnız ellerim ısınıyor.',
          'gece: Kara Sis korkudan olur, onu tanırım. Bu başka. Buna eski bekçiler Ak Sis derdi. Unutulan şeylerin üstüne iner.',
          'aras: Unutulan bir şey yani. Ya da biri.',
        );
        await A.konus(
          ...(fl('bos_zarf')
            ? ['* Cebinden kervansarayda bulduğun boş zarfı çıkardın. Nuri Dede elinden aldı, çevirdi, kokladı.', 'dede: Çınar kokuyor. Bizim çınar.']
            : ['* Fenerini kaldırdın. Işığı çınara değil, uzağa, denizin üstüne düştü.', 'dede: Bak, o da bir yeri gösteriyor.']),
        );
        await A.konus(
          '* Dede sandıktan eski bir harita çıkardı. Senin bildiğin haritadan daha genişti. Kenarında dört boşluk vardı.',
          '* Boşlukların çevresi yıpranmıştı. Birisi oraları çok kere silmiş. Ya da çok kere okşamış.',
          'gece: Bizim haritalarda on fener vardı. Burada on dört yer var.',
          'dede: Dört fener daha varmış öyleyse. Dördünü de unutmuşuz. Koskoca fenerler, evladım. İnsan bir feneri nasıl unutur?',
          'aras: Ben geçen hafta sol çorabımı unuttum. Ama fener... Fener büyük.',
        );
        const c = await A.sec([
          ['Yüzünü bulup getireceğim dede.', 'sefkat'],
          ['Dört fener mi? Dördünü de yakarız!', 'cesaret'],
          ['Önce denizin ötesi. Işık orayı gösterdi.', 'akil'],
        ]);
        await A.konus(
          [
            'dede: Getir evladım. Tanımazsam kızma. Getir yine de.',
            'dede: Yakarsın sen. Ben senin gözünü bilirim. Ama bu sefer hızlı koşmak yetmez, iyi hatırlamak lazım.',
            'dede: Denizin ötesi... Piraye Kaptan bilir. O kadın haritada olmayan yere iki kere gitmiştir.',
          ][c],
          'aras: Ben de geliyorum. Olur da yolda bir şey unutursan, bana sorarsın. Ben hiçbir yenilgimi unutmam!',
          'gece: Ben burada kalıp köyün başını bekleyeceğim. Hatırlayan biri kalmalı. Sıkışırsanız gelirim.',
          '* Nuri Dede ikinci bardağa baktı. Hâlâ dumanı tütüyordu.',
          'dede: Bunu ben dökmem. Belki akşama lazım olur.',
        );
        set('k2');
      },
    },
    {
      t: "Yakamoz Limanı'na git, Piraye Kaptan'dan seni denizin ötesine götürmesini iste.",
      sar: ['liman', 'piri'],
      if: () => fl('f_liman'),
      do: async (A, F, n) => {
        await A.konus(
          'piri: Haritada boş bir yer mi? Göster. ...Hah. Orası.',
          'piri: Oraya iki kere gittim. İkisinde de dönünce nereye gittiğimi hatırlamadım. Sandalımda zeytin buldum. Limanda zeytin ağacı yok!',
          'piri: Üçüncüsünde bir hatırlayanla gitmek isterdim. Atla.',
        );
        await A.perde(1);
        await denizGecisi(A, F);
        await A.load('ada', { x: AD.giris[0], z: AD.giris[1] - 1.5, ry: AD.giris[2] }, { nofade: 1, noenter: 1, stay: 1 });
        await A.perde(0);
      },
    },
  ],
});
/** açık denizde kısa sandal sahnesi */
async function denizGecisi(A, F) {
  const [x, z] = [0, 58];
  await A.load('yol_ada', { x, z, ry: 0 }, { nofade: 1, noenter: 1, nosave: 1, stay: 1 });
  const su = F.W.Z.water?.y ?? 0,
    s = A.esya(PR.boat('#c8504a'), x, z + 0.4, { y: su - 0.12, s: 1.5 });
  A.gecis(60, k => ((s.rotation.z = Math.sin(k * 90) * 0.04), (s.position.y = su - 0.12 + Math.sin(k * 70) * 0.05)));
  F.sabitY = su + 0.2;
  koy(F, x, z + 0.7, Math.PI);
  F.p.y = F.sabitY;
  F.hero.position.y = F.sabitY;
  A.poz('ben', 'otur');
  const p = A.kisi('piri', x, z - 1.1, { ry: 0 }),
    a = A.kisi('aras', x - 0.1, z + 1.9, { ry: Math.PI, poz: 'otur' });
  p.a.position.y = a.a.position.y = su + 0.2;
  A.music('acikdeniz');
  F.camFix = { p: F.p.clone().set(x + 6.2, su + 2.2, z + 3.4), l: F.p.clone().set(x, su + 1, z), k: 60 };
  await A.perde(0);
  await A.konus(
    '* Kıyı önce küçüldü, sonra ince bir çizgi oldu, sonra hiç olmadı.',
    'aras: Deniz ne kadar... çok.',
    'piri: Denizde yol sorulmaz evlat, yıldız sorulur. Şu yıldızın altında hiç ışık olmazdı. Dün gece bir şey kırpıştı.',
  );
  if (fl('im_sise')) await A.konus('* Sandalın yanından boş bir şişe geçti. Ağzında mantar, içinde kum. Birisi çok uzaktan, çok kere atmış gibi.');
  await A.konus('piri: Sis başlıyor. Adınızı söyleyin.', 'aras: Ne için?', 'piri: Söyleyin siz. Burada adını söylemeyen, adını düşürür.');
  const i = await A.ask(['{ad}!'.replace('{ad}', S.name || 'Ben buradayım'), 'Aras da burada!']);
  await A.konus(
    i ? 'aras: Heh. Ben de tam onu diyecektim. {ad} da burada!' : 'aras: Aras! Aras da burada! Büyük A ile!',
    '* İki ad suyun üstünde sekti, sisin içine girdi. Sis azıcık çekildi. Ada göründü.',
  );
  await A.perde(1);
  F.sabitY = null;
  A.poz('ben', null);
}
// ================================================================ 1. İMBAT ADASI
const KAPI_NOT = [
    'Her sabah ağ onarır. Ellerine bak, düğüm atar durur.',
    'Ekmeği o yapar. Kirpiğinde bile un vardır.',
    'Çok güler. Ama sola doğru.',
    'Denizden korkar, kimse bilmesin diye her gün kıyıya oturur.',
  ],
  ADALI = ['Süreyya', 'Cevat', 'Mualla', 'Bedri'];
Object.assign(P, {
  adali1: { n: 'Kadın', m: 'adali_k', pt: 1 },
  adali2: { n: 'Adam', m: 'adali_e', pt: 0.86 },
  adali3: { n: 'Gülen Kadın', m: 'adali_k', pt: 1.14 },
  adali4: { n: 'Kıyıdaki Adam', m: 'adali_e', pt: 0.74 },
});
const CANLAR = [AD.g5, AD.g8, AD.g6],
  CAN_R = ['#f2c14e', '#4a9fe0', '#e2574c'];
zincir({
  id: 'k2_ada',
  ana: 1,
  n: 'V Harfi',
  acik: () => fl('k2_koy') || (fl('k2') && fl('ada_giris')),
  adim: [
    {
      t: "İmbat Adası'na çık.",
      yer: ['ada', ...yer(AD.giris), 9],
      gor: [
        ['adali2', AD.giris[0] + 3.4, AD.giris[1] + 4.6, { ry: -1.2 }],
        ['aras', AD.giris[0] - 1.6, AD.giris[1] + 1.2, { ry: 0.6 }],
      ],
      do: async (A, F, [k, a]) => {
        set('ada_giris');
        A.kadraj([k, 'ben'], { d: 4 });
        await A.konus(
          '* Beyaz evler, mavi kapılar. Ve her kapıda iğneyle tutturulmuş küçük bir kâğıt.',
          '* Bir adam kendi kapısındaki kâğıdı okuyordu. "Burası senin evin. Kapıyı it, çekme."',
          '* Adam kapıyı çekti. Uzun uzun çekti.',
        );
        A.jest(k, 'look');
        await A.konus(
          'aras: Merhaba! Adınız ne?',
          'adali2: Adım... Yazmıştım bir yere.',
          '* Ceplerini karıştırdı. On iki kâğıt çıktı. Hepsinde "Adını unutma" yazıyordu. Adı yazmıyordu.',
          'aras: ...Bu, dünyanın en üzücü kâğıdı.',
          'adali2: Meydandakiler de böyle. Birbirimize not yazdık, unutmayalım diye. Sonra hangi not kimin, onu unuttuk.',
        );
        A.jest(a, 'nod');
      },
    },
    {
      t: 'Meydandaki adalılarla konuş, kapı notlarını sahipleriyle eşleştir.',
      yer: ['ada', ...yer(AD.meydan), 6],
      gor: [
        ['adali1', AD.meydan[0] - 4.2, AD.meydan[1] + 1.4, { ry: 1.4 }],
        ['adali2', AD.meydan[0] + 3.6, AD.meydan[1] + 2, { ry: -1.4 }],
        ['adali3', AD.meydan[0] - 2.4, AD.meydan[1] - 4, { ry: 0.6 }],
        ['adali4', AD.meydan[0] + 3, AD.meydan[1] - 4.4, { ry: 3 }],
      ],
      do: async (A, F, K) => {
        await A.konus('* Meydanda dört kişi vardı. Dördü de birbirine nazikçe gülümsüyordu. Tanımadığın birine gülümsenen gibi.');
        const Z = [
          [
            '* Kadın konuşurken elleri durmadı. Havada görünmez bir ipe görünmez düğümler attı.',
            'adali1: Kusura bakma, elime bir iş verirsen dururlar. Ne iş olduğunu bilmiyorum.',
          ],
          [
            '* Adam göz kırptı. Kirpiğinden küçücük beyaz bir toz düştü.',
            'adali2: Sabahın dördünde kalkıyorum. Kalkıp ne yapacağımı bilmiyorum. Fırının önünde oturuyorum. Sıcak orası.',
          ],
          ['adali3: Ha ha ha! Adımı mı sordun? Bilmiyorum! Ha ha!', '* Gülerken ağzı sola kaydı. Seni de güldürdü.'],
          ['adali4: Denizi çok severim. Her gün gelir otururum kıyıya.', '* Bir dalga geldi. Adam, denizi çok seven biri için epey hızlı kaçtı.'],
        ];
        await A.gez({
          t: 'Dört adalıyı dinle, sonra notları okuyacağız.',
          ust: 'V Harfi',
          nokta: K.map((n, i) => ({
            x: n.x,
            z: n.z,
            r: 2,
            t: 'Dinle',
            ic: 'konus',
            do: async A => {
              A.bak(n, 'ben');
              A.kadraj([n, 'ben'], { d: 3.3 });
              await A.konus(...Z[i]);
            },
          })),
        });
        await A.konus('aras: Kapılardan notları topladım. Dört not, dört kişi. Hangisi kimin?');
        await A.esle({
          baslik: 'Notlar ve sahipleri',
          ipucu: 'Kim nasıl biriydi?',
          sol: ['Eli durmayan kadın', 'Göz kırpan adam', 'Gülen kadın', 'Dalgadan kaçan adam'],
          sag: KAPI_NOT,
        });
        for (const [i, n] of K.entries()) {
          A.jest(n, 'happy');
          A.parla(n.x, n.z, { h: 1.2, n: 8 });
          A.sfx('nota' + i);
        }
        A.kadraj(K, { d: 7 });
        await A.konus(
          '* Notların arkasında da birer kelime vardı. Kâğıtları çevirdiler.',
          `adali1: "${ADALI[0]}." Süreyya! Benim! Ağlarım nerede?`,
          `adali2: "${ADALI[1]}." Ekmek! Fırın! Dört saat gecikmişim!`,
          `adali3: "${ADALI[2]}." Mualla mıymışım? Ha ha! Yakışmış!`,
          `adali4: "${ADALI[3]}." ...Korktuğumu da yazmışlar. Kim yazdı bunu?`,
          'adali3: Ben yazdım Bedri. Kırk yıldır biliyorum. Yanına onun için oturuyorum.',
        );
        await A.konus(
          'adali1: Bizi çanlar korurdu eskiden. Fenerin yanındaki rüzgâr çanları. Sustular. Bekçi kız da orada oturuyor ama o da bilmiyor niye oturduğunu.',
          'adali2: Bir de mektuplar var. Dalga getiriyor. Şişede. Açmadık, bize değil diye.',
        );
      },
    },
    {
      t: 'Kıyıya vuran üç şişedeki mektupları bul.',
      topla: {
        yer: [AD.g2, AD.g4, AD.g7].map(q => ['ada', ...yer(q)]),
        t: 'Şişeyi aç',
        ic: 'nota',
        esya: 'sise',
        isik: '#cfe8ff',
        soz: [
          [
            '* Kâğıt nemliydi ama yazı duruyordu. Büyük, acele, çocuk harfleri.',
            '* "Abi. Buradan sizin fener görünüyor. Küçücük. Parmağımla örtünce kayboluyor, çekince geri geliyor. Çok güzel oyun."',
          ],
          [
            '* Yazı büyümüştü. Harfler düzelmişti.',
            '* "Abi. Bu yıl fırtına çoktu. Mektuplar gitmiyor olabilir. Olsun, yazınca da konuşmuş sayılırım. Çayı nasıl içiyordun, unuttum. Unutmamak için ben de öyle içiyorum: iki şeker. Doğru mu?"',
          ],
          [
            '* Son şişenin mektubu bir satırdı. Harfler titriyordu, bir ihtiyarın eli gibi.',
            '* "Abi. Işığım küçüldü. Kızgın değilim. Yalnız ara sıra adımı yüksek sesle söylüyorum, ses olsun diye."',
            '* Altında imza yoktu. Ad yerinde küçük, beyaz bir boşluk vardı.',
          ],
        ],
      },
      do: async A => A.konus('* Üç mektup. Bir çocuk, bir genç, bir ihtiyar. Üçü de aynı kişi.', '- Mektupları fenerin yanındaki bekçiye göster.'),
    },
    {
      t: 'Fenerin yanında oturan bekçi kıza mektupları göster.',
      sar: ['ada', 'beste'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.8 });
        await A.konus(
          'beste: Merhaba. Oturmak ister misin? Ben hep buradayım. Neden, bilmiyorum. Kalkınca içim huzursuz oluyor.',
          '* Mektupları uzattın. İkincisinde durdu. Parmağı yazının üstünden bir daha geçti.',
          'beste: Bu yazıyı biliyorum. Her bahar bana da bir satır yazardı. "Küçük bekçi, çanların sesi buraya kadar geliyor." derdi.',
          'beste: Küçük bekçi... Bekçi. BEKÇİYİM BEN!',
          '* Ayağa fırladı. Sonra çanlara baktı ve yüzü düştü.',
          'beste: Uyumuşlar. Ben onları unutunca onlar da kendilerini unutmuş. Belli bir sırayla uyanırlardı. Annem bana bilmece gibi öğretmişti...',
          'beste: "Önce güneş, sonra deniz, en son gelincik." Kurdelelerine bak. Yanlış sırayla uyandırırsan küserler. Çanlar çok alıngandır.',
        );
      },
    },
    {
      t: 'Rüzgâr çanlarını sırayla uyandır: önce güneş, sonra deniz, en son gelincik.',
      topla: {
        yer: CANLAR.map(q => ['ada', ...yer(q)]),
        t: 'Uyandır',
        ic: 'nota',
        esya: 'can',
        ne: CAN_R.map(c => [c]),
        isik: '#ffffff',
        s: 1.35,
        sirali: ['* Çan yüzünü öbür yana çevirdi. Küsmüş. "Önce güneş, sonra deniz, en son gelincik," demişti Beste.', '- Sarı, mavi, kırmızı.'],
        onceDo: async (A, F, k) => {
          const [x, z] = CANLAR[k];
          for (let i = 0; i < 2 + (k > 1); i++) {
            const g = await A.halka([x, z, 1.6], CAN_R[k], 1 - i * 0.14);
            A.sfx(g > 1 ? 'nota' + k : 'tik');
          }
          A.parla(x, z, { h: 1.6 });
        },
        soz: [
          '* Güneş çanı esnedi. Uzun, sarı bir esneme. Zeytin yaprakları da esnedi.',
          '* Deniz çanı gözünü açar açmaz sordu: "Dın?" Dalga cevap verdi: "Dın."',
          '* Gelincik çanı bir kere çaldı. Bütün adada kapılar açıldı.',
        ],
      },
      do: async A => A.konus('* Üç çan birbirini buldu. Rüzgâr adaya geri geldi ve ilk iş herkesin saçını bozdu.', '- Beste fenerin yanında seni bekliyor.'),
    },
    {
      t: "Fenerin yanındaki Beste'ye dön.",
      sar: ['ada', 'beste'],
      do: async (A, F, n) => {
        if (!fl('t_beste')) {
          await A.konus(
            'beste: Duydun mu? DUYDUN MU? Üçü birden! Şimdi hepsini hatırlıyorum! Annemi, ilk nöbetimi, çanlardan düştüğüm günü!',
            'beste: Bir şeyi daha hatırladım. Fener öyle herkese yanmaz. Bekçisini yenene yanar. Kural bu. Annem koymuş.',
          );
          if ((await A.ask(['Hazırım!', 'Biraz daha hazırlanayım'])) !== 0) {
            await A.konus('beste: Tamam. Ben buradayım. Bu sefer neden burada olduğumu biliyorum!');
            return false;
          }
          if (!(await yen(A, 'beste'))) return false;
          await A.konus('beste: Vay! Rüzgâr senden yanaydı. Benden yana olsaydı da kazanırdın galiba.', 'beste: Hadi. Kaldır fenerini.');
        }
        if (!(await yak(A, 'f_ada', 'Çan Mührü', n, ['beste: Olsun. Çanlar uyumaz, ben de uyumam. Soluğun yerine gelince söyle, rüzgârı yeniden çağırırız.'])))
          return false;
        await A.konus('* Işık çanlara vurdu. En eskisinin içinde, dilin asıldığı yerde, kazınmış bir şey parladı.');
        await harfBul(A, F, 0, n);
        await A.konus(
          'beste: V. Annem derdi ki, bu çanları uzaktaki bekçi yapmış. Usta işine ilk harfini koyarmış.',
          'aras: V ile ne başlar? Vişne. Vapur. Vantuz.',
          '* Vefa, dedin içinden. Yüksek sesle söylemedin. Daha üç harf vardı, emin olmak istedin.',
          'beste: O bekçinin mektupları bana bir de yerin altından söz ederdi. "Derin Şehir\'in halkı ışığı aşağı akıtır," derdi. Vadinin ardında, kanyonun dibinde.',
        );
        A.give('gok_yag', 3);
        A.give('ceviz', 2);
        A.jest(n, 'wave');
        await A.konus('beste: Git, yolun uzun. Ben her akşam bir çan çalacağım. Duyarsan bil ki seni unutmadım.');
      },
    },
  ],
});
kisi('ada', 'beste', AD.bekci, {
  if: () => fl('k2'),
  mark: () => (fl('son2') && !fl('t_beste2') ? 'yildiz' : null),
  talk: async A => {
    if (!fl('f_ada'))
      return A.konus(
        adimNo('k2_ada') > 3
          ? 'beste: "Önce güneş, sonra deniz, en son gelincik." Kurdelelerine bak.'
          : 'beste: Merhaba. Oturmak ister misin? Ben hep buradayım. Neden, bilmiyorum.',
      );
    if (fl('son2') && !fl('t_beste2')) return yeniden(A, 'beste', 'beste: Çanlar çok sıkıldı. "Şu {ad} yine gelse de gürültü yapsak," diyorlar. Yapalım mı?');
    await A.konus(
      fl('son2')
        ? 'beste: Vefa Dede dün geldi, çanları akort etti. "Bunu sekiz yaşındayken yanlış asmışım," dedi. Elli yıldır yanlış çalıyormuş. Ben güzel sanıyordum!'
        : fl('f_yayla')
          ? 'beste: Dört harf mi? Üçünü buldun mu? Söyleme söyleme! ...Söyle. Yok, söyleme!'
          : 'beste: Bu akşamın çanı senin içindi. Duydun mu? Duymadıysan da çaldı.',
    );
  },
});
/** bekçiyle yeniden düello */
async function yeniden(A, k, soz) {
  await A.konus(soz);
  if ((await A.ask(['Düelloya varım!', 'Sonra'])) !== 0) return;
  if (await A.duel(k + '2')) {
    A.give('ceviz', 2);
    A.give('gok_yag', 2);
    A.save();
  }
}
// ================================================================ 2. DERİN ŞEHİR
const KAPILAR = [DE.g6, DE.g7, DE.g1],
  KAPI_R = ['#7fd0e8', '#e8a060', '#ffe08a'],
  KAYIP = [
    ['Hüsniye', DE.g2, 'derinli_k', 'Evimi arıyorum. Üç kere aynı testinin yanından geçtim. Testi artık selam veriyor.'],
    ['Şakir', DE.g3, 'derinli_e', 'Kaybolmadım ben! Yalnızca yol beni bulamıyor.'],
    ['Zeliha', DE.zanaat, 'derinli_k', 'Oğlum beni arar diye bir yerde duruyorum. Hangi yerde durduğumu bilmiyorum.'],
  ];
Object.assign(P, {
  derinli1: { n: 'Nöbetçi', m: 'derinli_e', pt: 0.9 },
  derinli2: { n: 'Testi Taşıyan Kadın', m: 'derinli_k', pt: 1 },
  kucuk: { n: 'Küçük Yunus', m: 'cocuk1', pt: 1.42 },
});
zincir({
  id: 'k2_derin',
  ana: 1,
  n: 'E Harfi',
  acik: () => fl('k2_ada'),
  adim: [
    {
      t: "Peri Vadisi'nin ardındaki kanyondan Derin Şehir'e in.",
      yer: ['derin', ...yer(DE.giris), 9],
      gor: [
        ['aras', DE.giris[0] + 2.4, DE.giris[1] + 2.4, { ry: -1 }],
        ['derinli1', DE.giris[0] + 5, DE.giris[1] - 0.6, { ry: -1.5 }],
      ],
      do: async (A, F, [a, n]) => {
        A.kadraj([n, a, 'ben'], { d: 4.6 });
        await A.konus(
          '* Yerin altında bir şehir. Sokaklar, kapılar, kandiller. Gökyüzü olması gereken yerde tavan.',
          'derinli1: Hoş geldiniz, hoş geldiniz! Çıkış şu tarafta. ...Yok, bu tarafta. Siz nereden girdiniz?',
          'aras: Buradan. Arkamızdaki yerden.',
          'derinli1: Harika! Demek çıkış orası! Dur yazayım.',
          '* Yazdı. Kalemini cebine koydu. Başını kaldırdı.',
          'derinli1: Hoş geldiniz, hoş geldiniz!',
          'aras: {ad}. Ben bu işten hiç hoşlanmadım.',
        );
      },
    },
    {
      t: "Şehrin meydanında Usta Halit'i bul.",
      sar: ['derin', 'halit'],
      do: async (A, F, n) => {
        const k = A.kisi('derinli2', n.x - 4, n.z - 3, { don: [n.x, n.z] });
        A.kadraj([n, k, 'ben'], { d: 4.8 });
        await A.konus(
          'derinli2: Usta, testiyi oraya koydum.',
          'halit: Eline sağlık. Şimdi buraya getir.',
          'derinli2: Buradan oraya mı?',
          'halit: Oradan buraya.',
          '* Kadın memnun memnun gitti. Usta Halit arkasından baktı, gülümsemesi yavaşça söndü.',
        );
        A.kadraj([n, 'ben'], { d: 3.4 });
        await A.konus(
          'halit: Gülme. O testi üç gündür gidip geliyor. Eli iş tutan insan korkmaz. Korkarlarsa koşarlar, koşarlarsa bu dehlizlerde...',
          'halit: Çıkışı kimse hatırlamıyor. Ben de herkese "Ben biliyorum, işim bitsin açacağım" diyorum.',
          'halit: Eğil hele, kulağına söyleyeyim.',
          '* "Ben de bilmiyorum," diye fısıldadı. "Kapıların ustasıyım. Kırk yıl taş kapı yonttum. Hangisi önce açılırdı, bilmiyorum."',
        );
        const c = await A.sec([
          ['Bu yükü tek başına taşımışsın.', 'sefkat'],
          ['Kapıyı birlikte buluruz!', 'cesaret'],
          ['Taş hatırlamaz mı? Taşa soralım.', 'akil'],
        ]);
        await A.konus(
          [
            'halit: Taşıdım. Bir usta "bilmiyorum" derse çırakları ağlar sandım. ...Belki de yalnız ben ağlardım.',
            'halit: Birlikte. Güzel kelime. Uzun zamandır kimse bana onu söylememişti, ben de kimseye.',
            'halit: Taşa... Yankı! Kuzeydeki kuyu odasında bir yankı vardır. Çocukken ona şarkı söylerdik, o tersinden söylerdi. Belki yolu o tutmuştur aklında.',
          ][c],
          c === 2
            ? 'halit: Git, bir seslen. Nazik ol ama. Yankı ne duyarsa onu verir.'
            : 'halit: Kuzeydeki kuyu odasında bir yankı vardır, eskiden ona şarkı söylerdik. Belki yolu o tutmuştur aklında. Git, bir seslen.',
        );
      },
    },
    {
      t: 'Kuyu odasındaki yankıya seslen.',
      yer: ['derin', ...yer(DE.g2), 4],
      do: async (A, F) => {
        const [x, z] = DE.g2;
        A.bak('ben', [x, z - 4]);
        await A.konus(
          '* Duvarın dibinde karanlık bir oyuk vardı. "Merhaba?" dedin.',
          '* "...aba?" dedi oyuk.',
          '* Ottomonun ona havladı mı, miyavladı mı, belli değil. Oyuk aynısını daha iyi yaptı. Ottomonun küstü.',
          '* Sonra oyuk kendi kendine bir ezgi mırıldandı. Sanki birisi cevap verene kadar beklemeye niyetliydi.',
        );
        await A.ezgi({ baslik: 'Yankının ezgisi', ust: 'Dinle, sonra sen söyle.', dizi: [3, 1, 2, 0, 3, 2], tur: [3, 4, 6] });
        await A.konus(
          '* Yankı sustu. Uzun zamandır kimse onu sonuna kadar dinlememişti.',
          '* Sonra taşların içinden, bir çocuk sesiyle, bir tekerleme geldi:',
          '* "Suyunki açılmadan, ateşinki açılmaz. Ateşinki açılmadan, güneşinki açılmaz."',
          '* "Kapıları üç kere çevir, dördüncüde kapı seni çevirir."',
          '- Taş kapıların sırası: su, ateş, güneş.',
        );
      },
    },
    {
      t: 'Taş kapıları doğru sırayla döndür: su, ateş, güneş.',
      topla: {
        yer: KAPILAR.map(q => ['derin', ...yer(q)]),
        t: 'Döndür',
        ic: 'tas',
        esya: 'taskapi',
        ne: KAPI_R.map(c => [c]),
        kati: 0.9,
        r: 2.3,
        sirali: ['* Kapı yerinden kıpırdamadı. Taşın içinden "cık cık cık" diye bir ses geldi.', '- Su mavisi, ateş turuncusu, güneş sarısı. Sırası bu.'],
        onceDo: async (A, F, k) => {
          const [x, z] = KAPILAR[k];
          for (let i = 0; i < 3; i++) {
            const g = await A.halka([x, z, 1.2], KAPI_R[k], 1 - i * 0.1);
            A.sfx(g > 1 ? 'cark' : 'tas');
            F.fx.emit({ kind: 'dust', n: 6, p: A.nokta(x, z, 0.3), r: 0.8, sp: [0.3, 1], c: ['#cfa679', '#e6c49c'], s: [0.1, 0.3], life: 0.8, g: 1, add: false });
          }
        },
        soz: [
          '* Su kapısı döndü. Arkasında yüz yıldır kimsenin içmediği bir çeşme vardı. Öksürdü, sonra aktı.',
          '* Ateş kapısı döndü. Sıcak ekmek kokusu geldi. Yüz yıllık olamaz, dedin. Yine de kokuyordu.',
          '* Güneş kapısı döndü. Toz tanelerinin arasından, incecik, gerçek bir ışık girdi.',
        ],
      },
      do: async A => A.konus('* Üç kapı da açık. Uzaktan sesler geliyordu: "Kim var orada?" "Neredeyim?" Dehlizlerde kalanlar seni duymuştu.'),
    },
    {
      t: 'Dehlizlerde yolunu kaybedenleri sesle topla, meydana getir.',
      yer: ['derin', ...yer(DE.meydan), 5],
      do: async (A, F) => {
        await A.konus('* Meydanın ortasında durdun. "Sesime gelin!" diye bağırdın.', '* Taş duvarlar sesini aldı, ufaladı, her sokağa birer parça bıraktı.');
        const L = [];
        await A.gez({
          t: 'Sesleri takip et, kaybolanları yanına al.',
          ust: 'E Harfi',
          kare: dt => L.forEach((q, i) => A.yanimda(q, dt, { yan: i % 2 ? 0.8 : -0.8, arka: 1.1 + i * 0.8 })),
          nokta: KAYIP.map(([ad, q, m, soz], i) => {
            const n = A.kisi({ n: ad, m, pt: 1 - i * 0.08 }, q[0] + 1.2, q[1] + 0.6, { ry: i * 2 });
            return {
              x: n.x,
              z: n.z,
              r: 2.1,
              t: 'Buradayım!',
              ic: 'el',
              do: async A => {
                A.kimlik({ k: n.who });
                A.bak(n, 'ben');
                A.jest(n, 'wave');
                A.kadraj([n, 'ben'], { d: 3.4 });
                await A.konus(
                  'k: ' + soz,
                  [
                    '* Elini uzattın. Tuttu. Eli testi gibi serindi.',
                    '* "Yol buradan geçiyor," dedin. "Haa, demek burada saklanmış," dedi.',
                    '* "Oğlun Yunus mu?" dedin. Kadının yüzü kandil gibi yandı. "Yunus! Evet! Yunus!"',
                  ][i],
                );
                L.push(n);
                n.col = null;
              },
            };
          }),
        });
        await A.gez({
          t: 'Hepsini meydana götür.',
          ust: 'E Harfi',
          hedef: yer(DE.meydan),
          r: 2.6,
          kare: dt => L.forEach((q, i) => A.yanimda(q, dt, { yan: i % 2 ? 0.8 : -0.8, arka: 1.1 + i * 0.8 })),
        });
        const c = A.kisi('kucuk', F.p.x + 5, F.p.z + 2, { don: [F.p.x, F.p.z] });
        await A.yuru(c, L[2]?.a.position.x + 0.7 || F.p.x + 1, L[2]?.a.position.z + 0.3 || F.p.z, { hiz: 4 });
        A.kadraj([c, L[2] || 'ben', 'ben'], { d: 4 });
        A.jest(c, 'happy');
        await A.konus(
          'kucuk: ANNE! Ben seni aramadım, çünkü sen "yerinden kıpırdama" dedin. Ben de kıpırdamadım. Üç gün!',
          '* Zeliha oğlunu öyle sıktı ki çocuk gıkırdadı.',
          'kucuk: Teşekkür ederim. Senin sesin çok büyük.',
          '- Şehir toparlanıyor. Fener için ışık lazım: havalandırma bacasından inen güneş ışığı.',
        );
      },
    },
    {
      t: 'Havalandırma bacasının altındaki ışığı al.',
      yer: ['derin', ...yer(DE.kaynak), 3.4],
      do: async (A, F) => {
        const [x, z] = DE.kaynak;
        A.isikNokta([x, z, F.W.height(x, z) + 1.2], '#fff2c0', 2.4);
        await A.konus(
          '* Tavandaki delikten bir tutam güneş inmişti. Kuyu gibi: ucunu göremedin, ama sıcaktı.',
          '* Avcunu açtın. Işık, kuş gibi, avcuna kondu.',
          'halit: Aşağı akıt onu evladım! Bizim fener göğe değil, aşağıya bakar! Dehliz rüzgârına dikkat et!',
        );
        await A.tasi({
          t: 'Işığı söndürmeden fenere götür. Rüzgâr esince dur.',
          ust: 'E Harfi',
          hedef: yer(DE.fener),
          r: 3,
          siper: [DE.g2, DE.meydan, DE.g7].map(q => [q[0], q[1], 3]),
          ara: 5.5,
          renk: '#ffe08a',
          sonunce: '* Işık söndü. Ama avcun hâlâ sıcaktı. Üfledin, geri geldi.',
        });
        await A.konus('* Işığı fenerin taş merdivenine bıraktın. Orada durdu, bekledi. Kimi beklediğini biliyor gibiydi.', '- Usta Halit ile konuş.');
      },
    },
    {
      t: 'Fenerin önünde Usta Halit ile konuş.',
      sar: ['derin', 'halit'],
      do: async (A, F, n) => {
        if (!fl('t_halit')) {
          A.kadraj([n, 'ben'], { d: 3.6 });
          await A.konus(
            'halit: Kapılar açıldı. Herkes evini buldu. Bana teşekkür ediyorlar. Bana!',
            'halit: Dur. Bunu böyle bırakmam.',
            '* Usta bir kasanın üstüne çıktı. Sesi titredi, ama taştan bir sesti, kırılmadı.',
            'halit: Komşular! Ben çıkışı bilmiyordum! Üç gün size yalan söyledim! Kapıları açan ben değilim, bu çocuk!',
            '* Meydan sustu. Testi taşıyan kadın ellerini beline koydu.',
          );
          await A.konus('derinli2: Biliyorduk usta.', 'halit: ...Biliyor muydunuz?', 'derinli2: Üç gün aynı testi taşınır mı? Sen korkmayasın diye taşıdık.');
          A.jest(n, 'shake');
          await A.konus(
            'halit: Yahu ben sizi, siz beni...',
            '* Bir şehir dolusu insan aynı anda güldü. Yerin altında gülmek çok yankılanır.',
            'halit: Gel bakalım. Bu fenerin de bir töresi var. Ustasını yenen yakar!',
          );
          if ((await A.ask(['Hazırım!', 'Biraz daha hazırlanayım'])) !== 0) {
            await A.konus('halit: Acele işe taş karışır. Ben buradayım. Bir yere gitmeyi bilmiyorum zaten. Ha ha!');
            return false;
          }
          if (!(await yen(A, 'halit'))) return false;
        }
        if (!(await yak(A, 'f_derin', 'Taş Mühür', n, ['halit: Taş bir günde yontulmaz. Ben buradayım. Bu sefer nerede olduğumu da biliyorum!']))) return false;
        await A.konus('* Işık yukarı değil, aşağı aktı. Sokak sokak, kapı kapı indi. En son, en alttaki kapının arkasına düştü.');
        await harfBul(A, F, 1, n);
        await A.konus(
          'halit: E. Bu kapıyı babamla birlikte yontmuş bir konuk varmış. Küçük bir oğlan, uzağa gidiyormuş. "Adımı buraya yaz ki dönerken bulayım," demiş.',
          'aras: V, E... Ve. VE! "Ve" ne demek? Yarım kalmış bir cümle!',
          '* Aras bunu şaka diye söylemişti. Ama kimse gülmedi.',
        );
        A.give('gok_yag', 3);
        A.give('ceviz', 2);
        await A.konus('- Şehrin girişinden bağrışmalar geliyor. Aras koştu!');
      },
    },
    {
      t: 'Şehrin girişine koş! Aras orada.',
      yer: ['derin', ...yer(DE.giris), 8],
      gor: [
        ['aras', DE.giris[0] + 0.4, DE.giris[1] + 0.8, { ry: -1.6 }],
        ['derinli2', DE.giris[0] + 3.6, DE.giris[1] + 2.4, { ry: -1.6 }],
      ],
      do: arasUnutur,
    },
  ],
});
async function arasUnutur(A, F, [a, k]) {
  const [gx, gz] = DE.giris,
    dis = [gx - 5.4, gz + 0.4];
  A.music('kitap2');
  duvar = { x: gx - 6.4, z: gz, a: 0, b: 6, W: F.W };
  F.W.akSis = 0.55;
  F.W.apply();
  A.kadraj([a, k, 'ben'], { d: 5 });
  await A.konus(
    '* Girişte sis bir duvar gibi duruyordu. Bembeyaz. İçinden hiç ses gelmiyordu.',
    'derinli2: Yunus! Top peşinden koştu, dışarı çıktı! Sisin içinde!',
    '* Bir adım attın. Kolundan biri tuttu.',
  );
  A.bak(a, 'ben');
  A.kadraj([a, 'ben'], { d: 3 });
  await A.konus(
    'aras: Dur. Sen gidemezsin.',
    'aras: Sen unutursan, dört feneri kim yakacak? Harfleri kim bilecek?',
    'aras: Ben unutursam... Ben zaten hep yenilirim. Kalkmayı da en iyi ben bilirim.',
  );
  await A.sec([
    ['Gitme Aras.', 'sefkat'],
    ['O zaman birlikte gideriz!', 'cesaret'],
    ['Bir ip bağlayalım, bir yolu vardır.', 'akil'],
  ]);
  await A.konus(
    '* Aras güldü. Çantasından kalın bir defter çıkarıp göğsüne bastırdı, sonra senin eline verdi.',
    'aras: "Yenilgilerim, Cilt 1." Sakla. Olur da bana lazım olursa, okursun.',
    "aras: {ad}. İyi ki o gün Köy Yolu'nda beni yendin.",
  );
  A.music('sessiz');
  await A.yuru(a, ...dis, { hiz: 4.6 });
  a.a.visible = false;
  A.kam([gx + 3.4, gz + 1.8, 1.7], [gx - 6, gz + 0.4, 1.1]);
  await A.es(1.6);
  await A.konus('* Bir.', '* İki.', '* Üçe kadar sayacaktın. Elliye kadar saydın.');
  a.a.visible = true;
  const c = A.kisi('kucuk', dis[0], dis[1] + 0.9, { ry: 1.6 });
  await Promise.all([A.yuru(a, gx - 0.6, gz + 0.4, { hiz: 1.9 }), A.yuru(c, gx + 1.6, gz + 1.7, { hiz: 2.4 })]);
  A.jest(k, 'happy');
  await A.konus(
    'kucuk: Anne! Top yok ama bir abi buldum!',
    '* Aras sisten çıktı. Üstü başı bembeyazdı. Çocuğu annesine teslim etti, ellerini silkeledi.',
    '* Koşup yanına gittin.',
  );
  await A.yuru('ben', gx + 0.7, gz + 0.6, { hiz: 4 });
  A.bak(a, 'ben');
  A.bak('ben', a);
  A.kadraj([a, 'ben'], { d: 2.8 });
  await A.es(0.8);
  await A.konus('aras: Merhaba.', '* ...', 'aras: Kusura bakma, bir an tanıdık geldin. Birine benzettim galiba.', 'aras: Ben Aras. Memnun oldum. Sen kimsin?');
  A.jest('ben', 'hurt');
  const i = await A.ask(['Benim. {ad}.'.replace('{ad}', S.name || 'Ben'), '...']);
  await A.konus(
    i ? '* Bir şey söylemek istedin. Sesin çıkmadı.' : 'aras: Güzel isim. Unutmam.',
    'aras: Neyse, ben gideyim. Yukarılarda bir yayla varmış, bulutların orada. Neden bilmem, içimden bir ses "yukarı çık" diyor. Yukarıda yenilmek daha zormuş.',
    '* El salladı. Tanımadığın birine sallanan gibi, kibarca.',
  );
  await A.cik(a, gx - 6, gz + 2, 2.4);
  A.kadraj(['ben'], { d: 3.6 });
  await A.konus('* Elinde bir defter kaldı. Kapağı hâlâ sıcaktı.', '* İlk sayfayı açtın. "Yenilgi 1: Köy Yolu. {ad}. Öğrendiğim: Bu biri benim arkadaşım olacak."');
  duvar = null;
  akSis(F);
  F.W.apply();
  set('aras_unuttu');
  A.bilgi("Aras'ın defteri");
}
kisi('derin', 'halit', DE.bekci, {
  if: () => fl('k2'),
  mark: () => (fl('son2') && !fl('t_halit2') ? 'yildiz' : null),
  talk: async A => {
    if (!fl('f_derin'))
      return A.konus(
        [
          'halit: Şu testiyi... Yok, sana testi yok. Sen konuksun.',
          'halit: Kuzeydeki yankıya bir seslen evladım. Nazikçe.',
          'halit: "Su, ateş, güneş." Kapıların işaretine bak.',
        ][Math.min(2, Math.max(0, adimNo('k2_derin') - 1))],
      );
    if (fl('son2') && !fl('t_halit2'))
      return yeniden(A, 'halit', 'halit: Yeni bir kapı yaptım. İçinden geçilmiyor, yalnız güzel. Denemek için sağlam birine ihtiyacım var. Gel, bir düello edelim!');
    await A.konus(
      fl('son2')
        ? 'halit: Vefa geldi, kapıdaki harfini torunuma gösterdi. "Dönerken bulayım demiştim, biraz geç döndüm," dedi. Elli yıl. Taş için kısa zaman.'
        : fl('aras_unuttu') && !fl('t_aras4')
          ? "halit: O delikanlı bizim Yunus'u getirdi, kendini orada bıraktı. Kapı gibi çocukmuş. Kapılar da böyledir: açılır, herkes geçer, kendisi eşikte kalır."
          : 'halit: Artık bilmediğim şeye "bilmiyorum" diyorum. Çok dinlendirici. Dene.',
    );
  },
});
// ================================================================ 3. BULUT YAYLASI
const SURU = [YA.g1, YA.g2, YA.g3, YA.g7],
  YENIL = [
    ["Köy Yolu'nda, ilk düellomuzda.", ['aras: Köy yolu mu? ...Toprak kokuyordu. Yok, uydurdum galiba.'], 1],
    ['Dün, burada, kahvaltıda.', ['aras: Dün kahvaltıda peynir yedim. Onu hatırlıyorum. Peynirle dövüşmedim.']],
    ['Hiç yenilmedin.', ['aras: Vay! ...Bir dakika. Bu bana hiç benzemiyor.']],
  ];
zincir({
  id: 'k2_yayla',
  ana: 1,
  n: 'F Harfi',
  acik: () => fl('k2_derin'),
  adim: [
    {
      t: "Fısıltı Ormanı'nın yukarısından Bulut Yaylası'na çık.",
      yer: ['yayla', ...yer(YA.giris), 9],
      gor: [['gokce', YA.giris[0] + 4, YA.giris[1] + 1, { ry: -1.6 }]],
      do: async (A, F, [g]) => {
        await A.konus('* Bulutların üstünde bir yayla. Dereler havaya akıyor gibiydi. Uzaktan bir tulum sesi geldi. Sonra ses hıçkırdı ve sustu.');
        A.kadraj([g, 'ben'], { d: 3.6 });
        await A.konus(
          'gokce: Oy! Bir gelen var! Hoş geldin, sefa geldin! Ben Gökçe. Buranın tulumcusuyum, bekçisiyim, bir de gürültüsüyüm.',
          'gokce: Yalnız tulumum küstü. Yarısını çalıyor, yarısını yutuyor. Horonun ortası kayıp. Ortası olmayan horon, koşup koşup durmaya benziyor.',
        );
        const i = await A.ask(['Buraya Aras adında biri geldi mi?', 'Ak Sis buraya da mı çıktı?']);
        await A.konus(
          i
            ? 'gokce: Çıktı ya! Bulut sandık önce, hoş geldin dedik. Ayıp olmasın diye.'
            : 'gokce: Aras mı? O çocuk adını bile zor söyledi ama öyle bir şeydi. Çalışkan! Üç kere düştü, dört kere kalktı.',
          'gokce: Sis koyunların arasına girdi. Beyaz beyaza karıştı. Hangisi koyun, hangisi sis, belli değil. Bana yardım edersen, sonra ne istersen sor.',
        );
      },
    },
    {
      t: "Yaylaya dağılan dört Bulutçuk'u topla.",
      yer: ['yayla', ...yer(YA.meydan), 6],
      do: async (A, F) => {
        const L = [];
        await A.konus('gokce: Bizim sürü Bulutçuk sürüsüdür. Çağırınca gelmezler, yaklaşınca kaçmazlar. Yanlarında durursan arkana takılırlar. O kadar!');
        const S2 = [
          '* Bulutçuk önce sana baktı, sonra otuna, sonra yine sana. Sen kazandın.',
          '* Bu koyun değil, sis çıktı. İçinden elini geçirdin. Arkasında asıl koyun gülüyordu.',
          '* Bulutçuk bir çalıya takılmış. Kurtardın. Yününde bir çiçek kaldı, yakıştı.',
          '* Sonuncusu uyuyordu. Yanına oturdun. Uyanınca seni annesi sandı.',
        ];
        await A.gez({
          t: 'Bulutçukların yanına git, peşine takılsınlar.',
          ust: 'F Harfi',
          kare: dt => L.forEach((q, i) => A.yanimda(q, dt, { yan: i % 2 ? 0.9 : -0.9, arka: 1.3 + i * 0.7 })),
          nokta: SURU.map(([x, z], i) => {
            const n = A.kisi({ n: 'Bulutçuk', m: 'bulutcuk', pt: 1 }, x, z, { ry: i * 1.7 });
            return {
              x,
              z,
              r: 2.2,
              t: 'Sev',
              ic: 'pati',
              do: async A => {
                A.cry('bulutcuk');
                A.jest(n, 'happy');
                await A.konus(S2[i]);
                L.push(n);
              },
            };
          }),
        });
        await A.gez({
          t: "Sürüyü meydana, Gökçe'ye götür.",
          ust: 'F Harfi',
          hedef: yer(YA.meydan),
          r: 3,
          kare: dt => L.forEach((q, i) => A.yanimda(q, dt, { yan: i % 2 ? 0.9 : -0.9, arka: 1.3 + i * 0.7 })),
        });
        const a = A.kisi('aras', F.p.x + 6, F.p.z + 3, { don: [F.p.x, F.p.z] });
        await A.yuru(a, F.p.x + 1.9, F.p.z + 0.9, { hiz: 2.4 });
        A.bak(a, 'ben');
        A.kadraj([a, 'ben'], { d: 3.4 });
        await A.konus(
          '* Karşıdan biri elinde bir kucak otla geldi.',
          'aras: Aa, dördünü de bulmuşsun! Ben sabahtan beri bir tane buldum, o da sis çıktı. Merhaba misafir!',
          '* Misafir.',
          'aras: Gökçe Abla iş verdi bana. Güzel yer burası. Yalnız geceleri rüyamda hep birisiyle dövüşüyorum. Hep yeniliyorum. Ve uyanınca... gülüyorum. Tuhaf değil mi?',
        );
        const c = await A.sec([
          ['Hiç tuhaf değil.', 'sefkat'],
          ['O bendim!', 'cesaret'],
          ['Rüyandakinin yüzü var mıydı?', 'akil'],
        ]);
        await A.konus(
          [
            'aras: Öyle mi? İyi. Senin yanında rahat hissediyorum misafir. Yün gibi.',
            'aras: Ha ha! Sen mi? Yok canım. Sen çok kibar birine benziyorsun.',
            'aras: Yok. Yalnız turuncu bir ışığı vardı. Sönmeyen.',
          ][c],
          'aras: Hadi ben gideyim, varagelede yük bekliyor.',
        );
      },
    },
    {
      t: "Varagelede Aras'a yardım et.",
      yer: ['yayla', ...yer(YA.g4), 4.5],
      gor: [['aras', YA.g4[0] + 1.2, YA.g4[1] - 0.8, { ry: 0.4 }]],
      do: async (A, F, [a]) => {
        const [x, z] = YA.g4,
          Y = [
            ['Peynir', '#fff2c8', 'aras: Hafif gönder, peynir sarsılınca tereyağı olur diye korkuyorlar.'],
            ['Yumurta', '#ffe0b0', 'aras: Yumurta! Nefes bile alma! Ben almıyorum. Bak, morardım.'],
            ['Davul', '#e2574c', 'aras: Davulu niye gönderiyoruz? ...Karşıda düğün varmış!'],
          ];
        A.kadraj([a, 'ben', [x, z, 1.2]], { d: 5 });
        await A.konus(
          '* Vadinin iki yakası arasında bir ip gerilmişti. İpe asılı küçük bir sepet. Yaylada yük insandan önce uçardı.',
          'aras: Tam ortadan geçerken rüzgâr yakalıyor. İpi doğru anda çekmek lazım.',
        );
        for (const [ad, c, s] of Y) {
          await A.konus(s);
          const m = A.esya('sepet', x, z - 2, { ne: [c], dy: 2 }),
            y0 = m.position.y;
          let iyi = 0;
          for (let i = 0; i < 2; i++) {
            const g = await A.halka([x, z - 2 - i * 5, 2.4], c, 0.95);
            if (g > 1) iyi++;
            A.sfx(g > 1 ? 'yel' : 'hayir');
            await A.gecis(0.8, k => m.position.set(x + Math.sin(k * 6) * (g > 1 ? 0.1 : 0.5), y0 + i * 0.8 + k * 0.8, z - 2 - (i + k) * 5));
          }
          m.userData.kalk();
          await A.konus(
            iyi > 1 ? `* ${ad} karşıya kuş gibi kondu. Karşıdan bir mendil sallandı.` : `* ${ad} karşıya biraz sallanarak vardı. Karşıdan "Oluur!" diye bir ses geldi.`,
          );
        }
        A.jest(a, 'happy');
        await A.konus(
          'aras: Biz iyi bir ikiliyiz misafir! Sanki daha önce de birlikte... Sanki...',
          '* Bir an durdu. Elini cebine attı. Cebinde bir şey arıyordu, ne olduğunu bilmeden.',
        );
        if (fl('duduk')) {
          A.sfx('nota3');
          await A.konus(
            '* Sende onun düdüğü vardı. Çıkarıp bir kere üfledin.',
            '* Aras irkildi. Ayağı kendiliğinden bir adım öne gitti. "Geldim!" dedi. Sonra şaşırdı: "Nereye geldim?"',
          );
        }
        await A.konus("- Aras çok yakınında. Ama önce Gökçe'nin horonu tamamlanmalı: Yayla hep birlikte hatırlar.");
      },
    },
    {
      t: 'Meydandaki horon halkasında kayıp adımları bul.',
      yer: ['yayla', YA.oyun[0], YA.oyun[1], 5],
      gor: [['gokce', YA.oyun[0], YA.oyun[1] - 3.4, { ry: 0 }]],
      do: async (A, F, [g]) => {
        const [x, z] = YA.oyun;
        A.kadraj([g, 'ben'], { d: 4 });
        await A.konus('gokce: Horonun ortası yok dedim ya. Ben çalayım, sen yere bak. Işık hangi taşa düşerse oraya bas. Ayak unutmaz, baş unutur!');
        const K = [0, 1, 2, 3].map(i =>
          A.kisi({ n: '', m: i % 2 ? 'yaylaci_e' : 'yaylaci_k', pt: 1 }, x + Math.sin(i * 0.7 - 1.05) * 5.4, z - Math.cos(i * 0.7 - 1.05) * 5.4 + 1, {
            don: [x, z],
            poz: 'horon',
          }),
        );
        await A.tasEzgi({
          t: 'Işıklı taşlara sırayla bas.',
          ust: 'Horon',
          tas: [
            [x - 1.9, z],
            [x + 1.9, z],
            [x, z + 2],
            [x, z - 1.2],
          ],
          dizi: [0, 1, 0, 2, 3, 2, 1, 0],
          soz: ['Sola bir!', 'Sağa bir!', 'Yine sola!', 'Geri çek!', 'İleri bas!', 'Çök, kalk!', 'Sağdan dön!', 'Omuz omuza!'],
        });
        A.kam([x + 3.4, z + 6.4, 2.4], [x, z - 1.6, 1]);
        A.poz('ben', 'horon');
        A.poz(g, 'horon');
        A.sfx('dem');
        await A.es(1.6);
        await A.konus(
          '* Tulum hıçkırmayı bıraktı. Horon ortasını buldu. Yayla bir an tek bir ayak gibi yere bastı.',
          'gokce: OY! İşte bu! "Omuz omuza!" Bunu unutmuşuz! Koskoca horonun adı bu!',
        );
        A.poz('ben', null);
        A.poz(g, null);
        for (const n of K) A.jest(n, 'happy');
        await A.konus('gokce: Senin o arkadaşın var ya. Bak, kenarda oturuyor. Ayağı ritim tutuyor ama kendi bilmiyor. Git, ona yalnız onun bildiği bir şeyi oku.');
      },
    },
    {
      t: "Aras'a defterini oku.",
      kisi: { z: 'yayla', who: 'aras', x: YA.g5[0], y: YA.g5[1], ry: YA.g5[2] },
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3 });
        A.music('ani');
        if (!fl('aras_okundu')) {
          await A.konus(
            'aras: Merhaba misafir. Gün batımını izliyordum. Güzel, değil mi?',
            '* Defteri çıkardın.',
            'aras: "Yenilgilerim, Cilt 1." Vay be. Kim bu kadar çok yenilmiş?',
            '* "Yenilgi 1," diye okudun.',
          );
          await dogru(A, YENIL);
          await A.konus('* Sayfayı çevirdin. "Yenilgi 4: Ak Doruk. Tipi. Beni tipiden o çıkardı. Öğrendiğim: Yardım istemek de bir hamle."');
          await dogru(A, [
            [
              'Tipide "imdat" diye bağırmıştın.',
              [
                'aras: Ben mi? Ben bağırmam. ...Rüzgâra karşı alıştırma yapıyordum.',
                '* Bunu söyler söylemez ağzını kapattı. Çünkü bunu daha önce de söylemişti. Kelimesi kelimesine.',
              ],
              1,
            ],
            ['Tipide beni sen kurtarmıştın.', ['aras: Ooo, kahramanmışım! ...Niye inanmadım?']],
            ['Tipi mipi yoktu.', ['aras: Ama defterde kar lekesi var.']],
          ]);
          await A.konus(
            '* Son sayfaya geldin. Yazı tazeydi. Mürekkebi derinde, sisin önünde kurumuştu.',
            '* "Yenilgi 0. {ad} ile hiç dövüşmedim bugün. Yan yana durduk. Öğrendiğim:"',
            '* Cümle yarım kalmıştı.',
            'aras: ...Öğrendiğim ne?',
            '* Aras ayağa kalktı. Elleri titriyordu.',
            'aras: Bilmiyorum misafir. Ama bir şey biliyorum: Ben bir şeyi öğrenmek istersem... dövüşürüm!',
          );
          set('aras_okundu');
          A.save();
        } else await A.konus('aras: Yine geldin misafir. O yarım cümle aklımdan çıkmıyor. "Öğrendiğim:" Ne öğrenmişim?');
        if ((await A.ask(["Hadi o zaman, Köy Yolu'ndaki gibi!", 'Biraz bekle'])) !== 0) return false;
        if (!(await yen(A, 'aras4'))) return false;
        A.music('ani');
        const a = A.bul('aras') || n;
        A.kadraj([a, 'ben'], { d: 2.8 });
        A.poz(a, 'otur');
        await A.konus('* Aras yere oturdu. Uzun süre kalkmadı. Sonra omuzları sarsıldı. Ağlıyor sandın.', '* Gülüyordu.');
        A.poz(a, null);
        A.jest(a, 'happy');
        await A.konus(
          'aras: Köy Yolu! Toprak kokuyordu! Sen o gün ayakkabını ters giymiştin, söylememiştim!',
          'aras: {ad}! {ad} {ad} {ad}! Bak, üç kere söyledim, artık çıkmaz!',
          '* Sana öyle bir sarıldı ki defter ikinizin arasında kaldı.',
          'aras: Seni unuttuğumu unutmam bunu. Yani... Bunu hiç unutmam. Of, anladın işte!',
          '* Yarım cümleyi birlikte tamamladınız. "Öğrendiğim: İnsan kendini, onu tanıyanda da saklarmış."',
        );
        const c = await A.sec([
          ['Hoş geldin Aras.', 'sefkat'],
          ['Bir daha öyle dalma sise!', 'cesaret'],
          ['Yenilgi sayın kaç oldu?', 'akil'],
        ]);
        await A.konus(['aras: Hoş buldum. ...Çok hoş buldum.', 'aras: Dalarım! Sen olsan dalmaz mıydın? Dalardın. Sus.', 'aras: Yüz bir! En sevdiğim bu oldu.'][c]);
      },
    },
    {
      t: 'Ak Sis fenere tırmanıyor! Aras ile omuz omuza fenerin yolunu aç.',
      yer: ['yayla', ...yer(YA.bekci), 9],
      gor: [
        ['gokce', YA.bekci[0], YA.bekci[1], { ry: YA.bekci[2] }],
        ['aras', YA.bekci[0] - 3, YA.bekci[1] + 1.4, { ry: 1 }],
      ],
      do: async (A, F, [g, a]) => {
        const [x, z] = YA.bekci;
        A.music('gerilim');
        duvar = { x: x + 2.4, z: z + 2, a: 0, b: 5, W: F.W };
        A.kadraj([g, a, 'ben'], { d: 5 });
        await A.konus(
          'gokce: Geldiler! Sis kendine asker yapmış! Unutulanların gölgelerinden!',
          '* İki gölge fenerin yolunu kesti. Yüzleri yoktu. Yalnız yüz olması gereken yerleri vardı.',
          'aras: İki tane mi? Biz de iki taneyiz. Bu sefer karşında değilim, yanındayım!',
          'aras: Çok yakışacağız. Defter hazır mı?',
        );
        if ((await A.ask(['Omuz omuza!', 'Bir nefes alalım'])) !== 0) return false;
        if (!fl('t_aksis1') && !(await A.duel('aksis1'))) return false;
        duvar = null;
        await A.konus(
          'aras: YENDİK! Ben! Yendim! Yenilgi sayım artmadı! Bunu nereye yazacağım, benim defterim bu değil!',
          'gokce: Cilt 2 al uşağum, Cilt 2!',
          '- Gökçe fener için seni bekliyor.',
        );
      },
    },
    {
      t: 'Fenerin önünde Gökçe ile konuş.',
      sar: ['yayla', 'gokce'],
      do: async (A, F, n) => {
        if (!fl('t_gokce')) {
          await A.konus('gokce: Bizim fenerin töresi başka. Önce horon, sonra düello, sonra yine horon. Birincisini yaptık!', 'gokce: Hazırsan tulumu şişiriyorum!');
          if ((await A.ask(['Hazırım!', 'Biraz daha hazırlanayım'])) !== 0) {
            await A.konus('gokce: Olur, olur. Ben o arada nefes biriktireyim.');
            return false;
          }
          if (!(await yen(A, 'gokce'))) return false;
          await A.konus('gokce: Oy benim canım! Tulumun bile ağzı açık kaldı! Yani hep açık da, bu sefer şaşkınlıktan.');
        }
        if (!(await yak(A, 'f_yayla', 'Bulut Mührü', n, ['gokce: Koyun bu, bazen o seni güder! Dinlen de gel uşağum, düelloyu yeniden etmeyiz. Tulum buna dayanmaz.'])))
          return false;
        await A.konus('* Işık bulutun içine girdi. Bulut turuncu oldu, sonra pembe, sonra uzun uzun güldü.');
        await harfBul(A, F, 2, n);
        await A.konus(
          'gokce: F! Tulumumun içinde yazılıydı bu! Dedem derdi ki, kardan çıkan küçük bir oğlan onlarda bir gece kalmış. Tulum dinlemiş, ağlamış, "Abim de bunu severdi" demiş.',
          'aras: V, E, F...',
          "* Aras sana baktı. Sen Aras'a baktın. İkiniz de biliyordunuz. İkiniz de söylemediniz.",
          'aras: Son harfi duymadan söylemeyelim. Ad yarım söylenirse incinir.',
          'gokce: Yaylanın ardında Kaf Dağı var. Gitme derler, dönen yok derler. Yalan. Dönen var da anlatacak bir şey hatırlamıyor.',
          "gokce: Al şunları. Bir de bu akşam ben size tulum çalacağım. Rüzgâr götürür. Kaf'a kadar götürür.",
        );
        A.give('gok_yag', 4);
        A.give('ceviz', 3);
      },
    },
  ],
});
kisi('yayla', 'gokce', YA.bekci, {
  if: () => fl('k2') && (adimNo('k2_yayla') >= 6 || fl('k2_yayla')),
  mark: () => (fl('son2') && !fl('t_gokce2') ? 'yildiz' : null),
  talk: async A => {
    if (fl('son2') && !fl('t_gokce2'))
      return yeniden(A, 'gokce', 'gokce: Yayla düğün yeri, bekçi düğün sahibi! Halaya durmadan önce bir düello edelim de karnımız acıksın!');
    await A.konus(
      fl('son2')
        ? "gokce: Vefa Dede'ye tulum çaldım. Bu sefer ağlamadı. Yok, ağladı. Ama abisi de yanındaydı, ikisi birden ağladı. Güzel ağlamak da varmış."
        : 'gokce: Kaf yolunda ayağın üşürse horon tep. Dizlerin ısınır, aklın yerine gelir.',
    );
  },
});
kisi('yayla', 'gokce', YA.meydan, {
  dx: 1.6,
  dy2: 1,
  if: () => fl('k2') && adimNo('k2_yayla') < 6 && adimNo('k2_yayla') !== 3 && !fl('k2_yayla'),
  talk: async A => A.konus('gokce: Koyunlar şurada burada. O arkadaşın da varagelede. Yaylada kimse kaybolmaz, yalnız biraz gezer.'),
});
// ================================================================ 4. KAF DAĞI
const HEYK = [0, 1, 2].map(i => {
    const a = -0.9 + (i - 1.5) * 1.22 + Math.PI;
    return ['kaf', 31.4 + Math.sin(a) * 4.4, -12 + Math.cos(a) * 4.4];
  }),
  MASAL = [
    [
      'Gökten Düşen Elma',
      ['Gökten üç elma düşmüş:', 'biri anlatana,', 'biri dinleyene,', 'biri de henüz gelmeyene.'],
      ['* Taş çocuk gözünü kırptı. Elindeki taş elma bir an kıpkırmızı oldu.', '* "Henüz gelmeyene..." dedi heykel. "Doğru ya. Birini bekliyordum ben."'],
    ],
    [
      'İnmek İstemeyen At',
      ['Bir at varmış, hiç inmek istemezmiş.', 'Bir çocuk onu yerde beklemiş.', 'Gün geçmiş, yıl geçmiş, çocuk gitmemiş.', 'At inmiş, çünkü biri beklemiş.'],
      ['* Taş at kişnedi. Kanadından bir avuç toz döküldü, toz havada kaldı.', '* "Sonunu bilmiyordum," dedi at. "Hep uçuyorum sanıyordum."'],
    ],
    [
      'Uçmayan Halı',
      ['Halı bir türlü havalanmamış.', 'Çocuk cebindeki taşları boşaltmış.', 'Halı yine kalkmamış.', 'Kırgınlığını da bırakınca uçuvermiş.'],
      ['* Taş halının ucu kıvrıldı. Altından bir rüzgâr çıktı, saçını karıştırdı.', '* Üç heykel birden sustu. Bu sefer taş gibi değil, dinler gibi sustular.'],
    ],
  ];
zincir({
  id: 'k2_kaf',
  ana: 1,
  n: 'A Harfi',
  acik: () => fl('k2_yayla'),
  adim: [
    {
      t: "Bulut Yaylası'nın ardındaki geçitten Kaf Dağı'na çık.",
      yer: ['kaf', ...yer(KA.giris), 9],
      gor: [
        ['aras', KA.giris[0] - 2, KA.giris[1] - 3, { ry: 0.6 }],
        ['gece', KA.giris[0] + 1.8, KA.giris[1] - 4, { ry: -0.3 }],
      ],
      do: async (A, F, [a, g]) => {
        A.kadraj([g, a, 'ben'], { d: 4.8 });
        await A.konus(
          '* Dağ zümrüt gibiydi. Taş at, taş halı, taş çocuklar... Yarım kalmış bütün masallar buraya gelip durmuştu.',
          'gece: Geç kaldınız.',
          'aras: Gece Hanım? Buraya nasıl geldin?',
          'gece: Uyumadan. Alışkanlık.',
          'gece: Köyde sis kalınlaşıyor. Nuri Dede bu sabah çınarın adını sordu bana. Çınarın. Vaktimiz az.',
          'aras: Peki burada kim yaşıyor?',
          '* Üçünüz birden aynı yöne baktınız. Az ileride küçük, yuvarlak bir kulübe vardı. Bacası soğuktu. Penceresinde bir saksı duruyordu. Çiçek canlıydı.',
          'gece: Birisi onu her gün suluyor.',
        );
      },
    },
    {
      t: 'Yuvarlak kulübeye gir.',
      yer: ['o_vefa', 0, 1.6, 6],
      do: kulube,
    },
    {
      t: 'Masal heykellerine masallarının sonunu oku.',
      topla: {
        yer: HEYK,
        t: 'Masalını oku',
        ic: 'kitap',
        esya: 'defter',
        isik: '#8ff0c8',
        r: 2.2,
        onceDo: async (A, F, k) => {
          A.kam([31.4 + (F.p.x - 31.4) * 0.2, -12 + (F.p.z + 12) * 0.2, 2.6], [HEYK[k][1] + (HEYK[k][1] - 31.4) * 0.4, HEYK[k][2] + (HEYK[k][2] + 12) * 0.4, 1.8]);
          await A.sirala({ baslik: MASAL[k][0], ipucu: 'Masalı baştan sona sırala.', parca: MASAL[k][1] });
          A.parla(HEYK[k][1], HEYK[k][2], { h: 2, n: 24, c: ['#8ff0c8', '#ffffff', '#ffe9a0'] });
        },
        soz: MASAL.map(m => m[2]),
      },
      do: async A => A.konus('* Uçan at başıyla aşağıyı gösterdi. Gölü.', '* "Gölde kendini bulamayan, yukarı çıkamaz," dedi. "Biz bulamadık. O yüzden taş kaldık."'),
    },
    {
      t: 'Ayna gölün kıyısında kendi yansımanı bul.',
      yer: ['kaf', -1, 27.2, 4],
      do: aynaGol,
    },
    {
      t: 'Fenere çıkan basamakların tekerlemesini çöz.',
      yer: ['kaf', ...yer(KA.g6), 4],
      do: async (A, F) => {
        const [x, z] = KA.g6;
        await A.konus(
          '* Yokuşun başında dört ışıklı taş. Bir de taşa kazınmış bir tekerleme.',
          '* "Bir ileri, bir geri, / Bilmeyen kalır yeri. / Abi önde, ben ardında, / Ay doğar tepenin ardında."',
          'aras: Bunu bir çocuk yazmış. Can sıkıntısından. Kendi kendine oynamış.',
          '* Tek başına oynanan bir oyunun taşları. Ortadakiler epey aşınmıştı.',
        );
        await A.tasEzgi({
          t: 'Taşlara sırayla bas.',
          ust: 'Basamak tekerlemesi',
          tas: [
            [x, z - 2],
            [x - 1.9, z],
            [x + 1.9, z],
            [x, z + 2],
          ],
          dizi: [3, 0, 3, 0, 1, 2, 0],
          soz: ['Bir ileri,', 'bir geri,', 'bilmeyen', 'kalır yeri.', 'Abi önde,', 'ben ardında,', 'ay doğar tepenin ardında!'],
        });
        await A.konus(
          '* Taşlar bir arada parladı. Yukarıda, sislerin içinde, merdivenler tek tek ortaya çıktı.',
          '* İkinci bir ayak sesi duydun sanki. Senin adımına uyan, küçük bir ayak sesi.',
        );
      },
    },
    {
      t: 'Yokuşta Gece Hanım seni bekliyor.',
      kisi: { z: 'kaf', who: 'gece', x: KA.g8[0], y: KA.g8[1], ry: KA.g8[2] },
      do: geceGercegi,
    },
    {
      t: "Ak Sis'in muhafızları fener yolunu kesti!",
      yer: ['kaf', KA.bekci[0], KA.bekci[1], 6],
      gor: [
        ['aras', KA.bekci[0] - 3.4, KA.bekci[1] + 4, { ry: 3 }],
        ['gece', KA.bekci[0] + 1, KA.bekci[1] + 4.4, { ry: 3 }],
      ],
      do: async (A, F, [a, g]) => {
        A.music('gerilim');
        duvar = { x: KA.fener[0], z: KA.fener[1] + 2.5, a: Math.PI / 2, b: 5, W: F.W };
        A.kadraj([a, g, 'ben'], { d: 5 });
        await A.konus(
          '* Fenerin kapısında iki muhafız. Sisten zırhları, sisten kılıçları vardı. Kime çalıştıklarını onlar da bilmiyordu.',
          'gece: İki kişiler. Biri benim.',
          'aras: Hayır, benim!',
          'gece: ...',
          'aras: ...',
          '* İkisi birden sana baktı.',
        );
        const i = await A.ask(['Gece Hanım, yanımda ol.', 'Aras, omuz omuza!', 'Bir nefes alalım.']);
        if (i === 2) return false;
        await A.konus(i ? 'gece: Peki. Arkanızı ben kollarım. Uyumam, merak etmeyin.' : 'aras: Tamam. Ben defteri tutarım! Birinin yazması lazım bunları.');
        if (!fl('t_aksis2') && !(await A.cift('aksis2', { ortak: i ? 'aras' : 'gece' }))) return false;
        duvar = null;
        await A.konus('* Zırhlar boşaldı. Sis yere çöktü. Kapı artık açıktı. Kapının önünde kocaman, beyaz, sessiz bir şey oturuyordu.');
      },
    },
    {
      t: () => (fl('k2_ad') ? "Unutulan Fener'i Vefa ile birlikte yak." : "Unutulan Fener'in önünde Unutuş ile yüzleş."),
      yer: ['kaf', ...yer(KA.son), 5],
      do: buyukFinal,
    },
  ],
});
/** Vefa'nın kulübesi: iki bardak, atılmamış mektuplar, fener günlüğü */
async function kulube(A, F) {
  const g = A.kisi('gece', -1.4, 2.2, { ry: 2.6 }),
    a = A.kisi('aras', 1.5, 2.6, { ry: 3.2 });
  A.music('ani');
  A.esya('bardak', 0.05, 0.3, { dy: 0.42 });
  A.esya('bardak', 0.4, 0.3, { dy: 0.42 });
  A.kam([2.6, 3, 2.3], [-0.4, -0.8, 0.8]);
  await A.konus(
    '* İçerisi küçüktü, derli topluydu, biraz üşümüştü. Kimse yoktu.',
    'aras: Sofraya bak.',
    '* Yer sofrasında iki bardak vardı. İkisi de temizdi. Birinin ağzı hiç aşınmamıştı.',
  );
  let gor = 0;
  await A.gez({
    t: 'Kulübeye bak.',
    ust: 'A Harfi',
    nokta: [
      {
        x: 2.2,
        z: -1.2,
        r: 1.6,
        t: 'Dürbüne bak',
        ic: 'goz',
        do: async A => {
          gor++;
          await A.konus(
            '* Dürbün göğe değil, aşağıya dönüktü. Gözünü dayadın.',
            '* Çok, çok uzakta, bir çınar. Altında minicik bir ihtiyar. İki bardak çay dolduruyordu.',
            '* Dürbünün altındaki tahta, dirsek yerinden çökmüştü. Birisi buraya elli yıl dirseğini dayamış.',
          );
        },
      },
      {
        x: 0.3,
        z: -2,
        r: 1.6,
        t: 'Masaya bak',
        ic: 'kitap',
        do: async A => {
          gor++;
          await A.konus(
            '* Masada katlanmış mektuplar. Hepsi "Abi" diye başlıyordu. Gönderilmemişlerdi; postacı artık gelmiyordu.',
            '* En üstteki: "Abi. Bugün adımı söyledim, sesim çıkmadı. Korkma, ağlamadım. Çiçeği suladım."',
          );
        },
      },
      {
        x: -2.4,
        z: -0.4,
        r: 1.6,
        t: 'Yatağa bak',
        ic: 'yatak',
        do: async A => {
          gor++;
          await A.konus('* Yatağın altında küçücük bir çift ayakkabı. Sekiz yaşında birinin. Bağları çift düğümlü, bir abinin bağladığı gibi.');
          if (fl('patik'))
            await A.konus(
              "* Hatice Nine'nin ördüğü küçük patikleri çıkardın. Yanına koydun. Tıpatıp aynı boydu.",
              '* "Elim durmamış," demişti Nine. Onun da elleri biliyormuş demek.',
            );
        },
      },
    ],
  });
  A.kadraj([g, 'ben'], { d: 2.6 });
  await A.konus(
    '* Gece Hanım rafta kalın bir defter bulmuştu. Kapağında: "Fener Günlüğü."',
    'gece: Sonra okuruz. Önce ışığı bulalım.',
    '* Defteri kapatırken bir sayfada kendi adını gördü sanki. Sana söylemedi. Ama yüzü değişti.',
  );
  if (gor < 0) return false;
}
/** ayna göl: üç yansımadan doğrusu */
async function aynaGol(A, F) {
  const x = -1,
    z = 27.2,
    su = F.W.Z.water?.y ?? F.W.height(x, z - 6),
    m = kilik(),
    Y = [
      [-3, 1.35, 0],
      [0, 1, 0],
      [3, 1, 1],
    ].map(([dx, boy, dost], i) => {
      const n = A.kisi({ n: '', m, pt: 1 }, x + dx, z - 5.4, { ry: 0, boy });
      n.a.position.y = su - 0.05;
      if (dost) {
        for (const [q, ex] of [
          ['rakip', 1],
          [S.team[0]?.sp || 'komur', -1.2],
        ]) {
          const d = A.kisi({ n: '', m: q, pt: 1 }, x + dx + ex, z - 6, { ry: 0 });
          d.a.position.y = su - 0.05;
        }
      }
      A.damla(x + dx, z - 5.4);
      return n;
    });
  koy(F, x, z, Math.PI);
  A.music('sessiz');
  A.kam([x + 0.4, z + 4, 2.6], [x, z - 5, 0.6]);
  await A.konus('* Göl cam gibiydi. Eğildin. Suda bir değil, üç kişi vardı. Üçü de sendin.', '* Göl sordu, sessizce: "Hangisi sensin?"');
  await dogru(A, [
    ['Soldaki. Kocaman ve güçlü.', ['* Soldaki yansıma göğsünü kabarttı. Sonra tek başına olduğunu fark etti. Suya karıştı.', '* Göl bekledi.']],
    ['Ortadaki. Tek başına, hiç yenilmemiş.', ['* Ortadaki yansıma başını salladı. Arkasına baktı, kimse yoktu. O da suya karıştı.', '* Göl bekledi.']],
    [
      'Sağdaki. Yanında arkadaşları olan.',
      ['* Sağdaki yansıma sana el salladı. Ottomonun da, Aras da salladı.', '* "Evet," dedi göl. "İnsan kendini, yanındakinden tanır."'],
      1,
    ],
  ]);
  for (const n of Y) A.jest(n, 'wave');
  A.parla(x, z - 5, { h: 0.6, n: 30, c: ['#8ff0c8', '#ffffff'] });
  await A.konus(
    '* Suyun üstünde bir yansıma daha belirdi. Senin değildi. Yaşlı bir adamdı, ama çocuk gibi çömelmişti.',
    '* Parmağının ucuyla suya dokundu. Halka sana kadar geldi. Sonra yüzü silindi.',
    '- Yol açıldı. Yukarıdaki basamaklara git.',
  );
}
/** Gece Hanım gerçeği öğrenir */
async function geceGercegi(A, F, n) {
  A.kadraj([n, 'ben'], { d: 3.2 });
  A.music('ani');
  if (!fl('gece_gercek')) {
    await A.konus(
      '* Gece Hanım bir taşa oturmuş, kucağında günlük. Sayfanın kenarı ıslaktı.',
      'gece: Otur {ad}. Bunu tek başıma okuyamadım. Üç kere başladım.',
      '* "Bu gece ışığım bitti," yazıyordu günlükte. "Kökten bitince bütün fenerler titredi. En çok da kaledeki."',
      '* "Oradaki bekçi küçücük bir kız. Dürbünle baktım. Camın önünde, ayakta. Fenerini üfleye üfleye geri getirmeye çalışıyordu."',
      '* "Sabaha kadar uyumadı. Ona söyleyemedim: Küçük bekçi, senin suçun değil. Benimdi."',
    );
    A.jest(n, 'shake');
    await A.konus('gece: Uyumamışım.', 'gece: Otuz yıl. Otuz yıl "Uyuyakaldım" dedim. Herkes söyledi diye, sonunda ben de inandım.');
    const c = await A.sec([
      ['Hiçbir şey söyleme, yanında otur.', 'sefkat'],
      ['Sen hep nöbetteydin!', 'cesaret'],
      ['Vefa görmüş. Tanığın varmış.', 'akil'],
    ]);
    await A.konus(
      [
        '* Oturdun. O da oturdu. Rüzgâr sayfayı çevirmek istedi, ikiniz birden elinizi koydunuz.',
        'gece: Nöbette... Evet. Hem de ayakta.',
        'gece: Tanığım varmış. Elli yıldır unutulmuş bir adam, beni bir gece bile unutmamış.',
      ][c],
      'gece: İçimde o geceden kalan bir şey var. Ağır. Taşıya taşıya alıştığım bir şey. Bana bir iyilik yap: Bütün gücünle gel. Onu yenelim.',
    );
    set('gece_gercek');
    A.save();
  } else await A.konus('gece: Hazırım. Bu sefer saklamadan, bütün gecemle dövüşeceğim.');
  if ((await A.ask(['Hazırım!', 'Biraz daha hazırlanayım'])) !== 0) return false;
  if (!(await yen(A, 'gece2'))) return false;
  await A.konus(
    '* Gece Hanım başını göğe kaldırdı. Derin, uzun, otuz yıllık bir nefes verdi.',
    'gece: Hafifledim. Ne tuhaf. Hiçbir şey vermedim sana, ama hafifledim.',
    'gece: Şimdi sıra onda. Kendi ışığı bitince bile benimkine üzülen adamda. Gidip onu alalım.',
  );
}
// ------------------------------------------------------------ final
const UFUK = [
  ['Gelincik Ovası', '#ffe08a'],
  ['Ak Teraslar', '#9fe8ff'],
  ['Peri Vadisi', '#ffb27a'],
  ['Kristal Mağara', '#d9a8ff'],
  ['Ak Doruk', '#e8f6ff'],
  ['Sis Kalesi', '#b8a0ff'],
  ['Çınaraltı Köyü', '#ffd15c'],
  ['Yakamoz Limanı', '#8fd8ff'],
  ['Fısıltı Ormanı', '#a8f09a'],
  ['Tuz Gölü Bozkırı', '#ffc8d8'],
  ['İmbat Adası', '#8fc8ff'],
  ['Derin Şehir', '#ffb060'],
  ['Bulut Yaylası', '#ffe0f0'],
  ['Kaf Dağı', '#9ff5cf'],
];
async function buyukFinal(A, F) {
  const [x, z] = KA.son,
    [fx, fz] = KA.fener;
  if (!fl('unutus_yendi')) {
    koy(F, x, z + 1.6, Math.PI);
    A.music('kitap2');
    const u = A.kisi({ n: 'Unutuş', m: 'unutus', pt: 1 }, x, fz + 3.6, { ry: 0, boy: 1.35 });
    A.kimlik({ u: u.who });
    duvar = { x, z: fz + 3, a: Math.PI / 2, b: 6, W: F.W };
    A.kam([x + 3.2, z + 5.4, 2.5], [x, fz + 4, 1.5]);
    await A.konus(
      '* Kocamandı. Bembeyazdı. Yüzü olması gereken yerde yumuşak bir boşluk vardı.',
      'u: Kim geldi?',
      'u: Hatırlamıyorum. Birini bekliyordum. O kadar çok bekledim ki kimi beklediğimi yedim.',
    );
    const i = await A.ask(['Sen kimsin?', 'Vefa nerede?']);
    await A.konus(
      i
        ? 'u: Ve... O kelimeyi söyleme. Acıtıyor. Tamamını söylemeden acıtıyor.'
        : 'u: Unutulan her şeyim ben. Bir düğme. Bir ninni. Söz verilip gidilmemiş bir ziyaret. Hepsi buraya geliyor. Ben hepsini tutuyorum. Ağır.',
      'u: Işık getirmişsin. Işık hatırlatır. Hatırlamak acır. Götür onu buradan!',
    );
    if ((await A.ask(['Götürmüyorum.', 'Biraz geri çekileyim'])) !== 0) return false;
    if (!(await A.reis('unutus'))) return false;
    A.sil(u);
    set('unutus_yendi');
    A.save();
  }
  if (!fl('k2_ad')) await adiniSoyle(A, F);
  // Vefa
  koy(F, x + 0.3, fz + 5.6, Math.PI);
  const v = A.bul('vefa') || A.kisi('vefa', x, fz + 3, { ry: 0, poz: 'otur' });
  const birak = () => {
    // yerini bölgenin kendi Vefa'sına bırakır
    if (v.sahne) A.sil(v);
    F.refresh();
    return false;
  };
  if (!(await vefayiBul(A, v))) return birak();
  if (
    !(await yak(A, 'f_kaf', 'Vefa Mührü', v, [
      'vefa: Olsun. Ben bu kapıda elli yıl bekledim. Sen gelince beklemek de kısaldı.',
      'vefa: Dinlen. Ateş bende. İkimiz de buradayız.',
    ]))
  )
    return birak();
  // on dört fener: güneş batar, ufuk belirir
  const h0 = Math.min(S.saat, 20.6);
  await A.gecis(2.4, k => {
    S.saat = GUN.h = h0 + (20.8 - h0) * k;
    F.W.apply();
  });
  koy(F, x, z - 1, 0);
  v.a.position.set(x - 1.1, F.W.height(x - 1.1, z - 1), z - 1);
  v.x = x - 1.1;
  v.z = z - 1;
  A.bak(v, [x, z + 30]);
  A.music('toren');
  A.kam([x + 0.6, z - 6.4, 3.4], [x, z + 14, 6.4], 1);
  await A.konus('* Unutulan Fener yandı. Işık dağdan aşağı aktı. Ve ufuk cevap verdi.');
  const y0 = F.W.height(x, z);
  for (const [i, [ad, r]] of UFUK.entries()) {
    const a = -0.86 + (i / 13) * 1.72 + (i % 2 ? 0.05 : -0.04),
      R = 34;
    A.isikNokta([x + Math.sin(a) * R, z + Math.cos(a) * R, y0 + 8 + (i % 3) * 2 + Math.sin(i * 2.1)], r, 5);
    A.sfx('nota' + (i % 4));
    A.bilgi(`${ad} (${i + 1}/14)`);
    await A.es(0.42);
  }
  await A.es(0.8);
  await A.konus(
    '* On dört fener. Hepsi aynı anda, bir göz gibi, bir kere kırpıştı.',
    'vefa: Bak... Bak, hepsi burada. Hepsi hâlâ burada.',
    'aras: Ben ağlamıyorum. Gözüme fener kaçtı.',
    'gece: On dördünün de.',
    'vefa: Hadi. Eve gidelim. Çay soğumasın.',
  );
  set('k2_vefa_bulundu');
  A.save();
}
// sınavdan dönülürse Vefa kapıda, elinde fenerle bekler
kisi('kaf', 'vefa', [KA.fener[0], KA.fener[1] + 3, 0], {
  poz: 'otur',
  if: () => fl('k2_ad') && !fl('k2_kaf'),
  mark: () => 'yildiz',
  talk: A => A.konus('vefa: Hazır olunca söyle. Ben de bu arada adımı tekrar ediyorum. Vefa. Vefa. Alıştım galiba.'),
});
/** adı söyleme: harfler dizilir, sis dağılır */
async function adiniSoyle(A, F) {
  const [x, z] = KA.son,
    fz = KA.fener[1];
  koy(F, x, z + 1.2, Math.PI);
  A.music('unutus');
  const u = A.kisi({ n: 'Unutuş', m: 'unutus', pt: 1 }, x, fz + 3.6, { ry: 0, boy: 1.1 });
  A.kimlik({ u: u.who, v: { ...P.vefa, n: '???', sil: 1 }, vefa: P.vefa });
  duvar = { x, z: fz + 2.6, a: Math.PI / 2, b: 6, W: F.W };
  A.kam([x + 2.8, z + 4.8, 2.2], [x, fz + 4, 1.3]);
  await A.konus(
    '* Unutuş yere çöktü. Dağıldı. Sonra yeniden toplandı. Yine kocaman, yine bembeyaz.',
    'u: Yendin. Ne değişti?',
    '* Haklıydı. Sis hâlâ oradaydı.',
    'u: Beni yenen çok oldu. Beni yenip gittiler. Gidince unuttular. Ben yine büyüdüm.',
    '* Fenerin kapısında, sisin en koyu yerinde, biri oturuyordu. Dizlerini karnına çekmişti. Elinde sönük bir fener vardı.',
    'v: ...Kim var orada?',
    'v: Kimse yok, biliyorum. Ben yine de soruyorum. Alışkanlık.',
    '* Dört bölge gezmiştin. Üç harf bulmuştun. Dördüncüsü hiçbir çanda, hiçbir kapıda yoktu.',
    '* Çünkü dördüncüsü onun elindeydi. Fenerinin camına, parmağıyla, buğuya yazmıştı: A.',
  );
  set('harf3');
  A.music('sessiz');
  await A.konus('* Güç bu sise işlemezdi. Bir kelime işlerdi. Yalnızca bir kelime.');
  await A.harfDiz({ baslik: 'Adını söyle', ipucu: 'Harfleri kendi ellerinle diz.', harf: YAZI });
  const H = [];
  for (const [i, c] of YAZI.entries()) {
    const m = A.esya('harf', x - 1.8 + i * 1.2, fz + 4.4, { dy: 2.7, ne: [c, '#ffd15c', 0.75], s: 0.01, isik: '#ffc04a', isikB: 0.9 });
    H.push(m);
    A.sfx('nota' + i);
    await A.gecis(0.5, k => m.scale.setScalar(0.01 + k * 2));
  }
  await A.ask(['VEFA!']);
  A.sfx('gurle');
  for (const m of H) A.parla(m.position.x, m.position.z, { y: m.position.y - 1, n: 20 });
  F.fx.shock(H[1].position, '#fff6d0', 16, 1.6);
  await A.konus(
    '* Ad dağa çarptı. Dağ geri verdi: "Vefa!" Göl söyledi. Taş at söyledi. Uçan halı söyledi.',
    '* Sis bir an nefesini tuttu. Sonra, çok uzun bir uykudan uyanır gibi, gözlerini açtı. Gözleri varmış.',
  );
  for (const m of H) m.userData.kalk();
  await A.konus('u: Vefa... Ben onu saklıyordum. Kimse almaya gelmeyince yanlışlıkla kendimi de içine sakladım.', 'u: Sen geldin. Artık tutmama gerek yok.');
  duvar = null;
  F.W.akSis = 0;
  F.W.apply();
  await A.dagil(u, ['#ffffff', '#fff2c0']);
  set('k2_ad');
  A.save();
}
/** fenerin kapısındaki ihtiyar: ilk karşılaşma, sınavdan dönülürse kısa bir çağrı */
async function vefayiBul(A, v) {
  if (fl('f_kaf')) return true;
  A.music('ani');
  if (fl('k2_vefa_gor')) {
    A.poz(v, null);
    A.kadraj([v, 'ben'], { d: 3.4 });
    await A.konus('vefa: Geldin. Geleceğini biliyordum. Bilmek ne güzel şeymiş.', 'vefa: Birlikte bir daha?');
    return (await A.ask(['Birlikte!', 'Biraz daha dinleneyim'])) === 0;
  }
  A.kadraj([v, 'ben'], { d: 3.4 });
  await A.es(0.8);
  await A.konus('* Kapıdaki ihtiyar başını kaldırdı. Saçları bembeyazdı. Ama bakışı sekiz yaşındaydı.', 'vefa: ...Sen mi söyledin?');
  A.poz(v, null);
  await A.konus('vefa: Bir daha söyler misin?');
  await A.ask(['Vefa.']);
  A.jest(v, 'shake');
  await A.konus(
    '* Elini ağzına kapattı. Omuzları güldü mü, ağladı mı, ayırt edemedin. İkisi aynı kapıdan çıkıyordu.',
    'vefa: Vefa. Evet. Benim adım. Ne kadar kısaymış. Bütün dağ taşımış onu, ben unutmuşum.',
    'vefa: Abim mi yolladı seni?',
  );
  const c = await A.sec([
    ['Her akşam iki bardak çay koyuyor.', 'sefkat'],
    ['Hayır, kendim geldim. Seni götüreceğim!', 'cesaret'],
    ['Adını unuttu. Ama elleri unutmamış.', 'akil'],
  ]);
  await A.konus(
    ['vefa: İki... Hâlâ mı?', 'vefa: Götürür müsün? Yol uzun. Ben de yavaş yürürüm artık.', 'vefa: Elleri... Ayakkabımı o bağlardı. Çift düğüm. Çözülmesin diye.'][c],
    '* Uzun süre konuşmadı. Sonra sönük fenerini sana uzattı.',
    'vefa: Bunu tek başıma yakamadım. Denedim. Çok denedim. Demek tek başına yakılmıyormuş.',
    'vefa: Birlikte?',
  );
  set('k2_vefa_gor');
  A.save();
  return true;
}
// ================================================================ SONSÖZ: VEFA GECESİ
zincir({
  id: 'k2_son',
  ana: 1,
  n: 'Vefa Gecesi',
  acik: () => fl('k2_kaf'),
  adim: [{ t: "Vefa'yı Çınaraltı Köyü'ne, abisine götür.", yer: ['koy', 0, 0, 90], do: vefaGecesi }],
});
async function vefaGecesi(A, F) {
  await A.perde(1);
  S.saat = 19.6;
  F.W.apply?.();
  for (const w of ['aras', 'gece', 'ece', 'can', 'nine']) {
    const n = A.bul(w);
    if (n) n.a.visible = false;
  }
  koy(F, 9.6, 6.8, -2.2);
  const v = A.kisi('vefa', 8.4, 6.2, { don: [1.8, -0.8] }),
    d = A.bul('dede');
  A.poz(d, 'otur');
  A.music('ani');
  A.kam([12.4, 9.8, 2.6], [3, 0.6, 1]);
  await A.perde(0);
  await A.konus(
    '* Akşam olmuştu. Köyün fenerleri yanıyordu. Çınarın altında Nuri Dede tek başına oturmuş, çay demliyordu.',
    '* Bir bardak doldurdu. Bir bardak daha doldurdu.',
  );
  A.kadraj([v, 'ben'], { d: 3 });
  await A.konus('* Vefa durdu. Elli yıldır her gece dürbünden baktığı yere on adım kalmıştı. On adımı atamadı.', 'vefa: Ya tanımazsa?');
  const c = await A.sec([
    ['Elini tut.', 'sefkat'],
    ['Hafifçe sırtından it.', 'cesaret'],
    ['İkinci bardağı göster.', 'akil'],
  ]);
  await A.konus(
    [
      '* Elini tuttun. Parmakları üşümüştü. Bir çocuk gibi sıkı tuttu.',
      '* İttin. "Hop," dedi. "Abim de böyle iterdi, dereye."',
      '* Gösterdin. İkinci bardaktan ince bir duman yükseliyordu. Birini çağırır gibi.',
    ][c],
  );
  await A.yuru(v, 4.1, 1.4, { hiz: 1.5 });
  A.bak(v, d);
  A.kam([4.9, 4.2, 1.9], [2.4, -0.3, 0.9]);
  await A.es(0.8);
  await A.konus(
    '* Nuri Dede arkasına dönmedi. Şekerleri sayıyordu.',
    'dede: Geç otur, soğuyor.',
    '* Elli yıldır her akşam söylediği gibi.',
    'vefa: ...İki şeker mi?',
    "* Nuri Dede'nin eli havada kaldı.",
  );
  A.music('sessiz');
  await A.es(1.4);
  A.poz(d, null);
  A.bak(d, v);
  await A.es(0.8);
  A.kadraj([d, v], { d: 2.9 });
  await A.konus(
    'dede: Tek.',
    'dede: İki şekeri sen içerdin. Dişlerin çürüyecek diye söylenirdim.',
    '* Bir sessizlik oldu. İçine elli yıl sığdı.',
    'vefa: Abi, bekle demiştim. "Abi bekle!" Hatırlar mısın? Hep arkandan bağırırdım.',
    'dede: Bekledim ya.',
    'dede: Kimi beklediğimi unuttum. Beklemeyi unutmadım.',
    'dede: Vefa.',
  );
  await Promise.all([A.yuru(v, 2.9, 0.3, { hiz: 2.4 }), A.yuru(d, 2.3, -0.3, { hiz: 2.4 })]);
  A.parla(2.6, 0, { h: 1.4, n: 40 });
  A.music('huzur');
  await A.es(1.2);
  await A.konus('* Sarıldılar. Çınar, bütün yapraklarıyla birden, tuttuğu nefesi bıraktı.');
  // oturup çay
  await A.perde(1);
  d.a.position.set(1.4, F.W.height(1.4, -0.6), -0.6);
  v.a.position.set(3.4, F.W.height(3.4, 0.2), 0.2);
  Object.assign(v, { x: 3.4, z: 0.2 });
  A.bak(d, [3.4, 0.2]);
  A.bak(v, [1.4, -0.6]);
  A.poz(d, 'ic');
  A.poz(v, 'ic');
  koy(F, 3.2, 3.2, Math.PI);
  A.esya('cayTabure', 2.4, -0.1, {});
  const N = [
    ['nine', 5.4, 1.4],
    ['ece', 1.2, 2.6],
    ['aras', 5.2, 3.2],
    ['gece', 0, 1.6],
  ].map(([w, px, pz]) => A.kisi(w, px, pz, { don: [2.4, 0] }));
  A.kam([5.6, 5, 2.4], [2.3, 0, 0.8]);
  await A.perde(0);
  await A.konus('* İki bardak çay. İkisi de sıcaktı. İkisi de içiliyordu.');
  const H = {
    atki: [
      "vefa: Bak, atkın. Kaf'ın rüzgârı çok sertti, bu daha sertti. Hiç çıkarmadım. ...Yıkadım ama.",
      'dede: Onu ben örmüştüm. Belli, bir kolu var. Atkıya kol yapmışım.',
    ],
    fener: [
      'vefa: Verdiğin küçük fener hâlâ duruyor abi. Camını üç kere değiştirdim. Işığı hep aynı.',
      'dede: Onu karanlıktan korkmayasın diye vermiştim. "Ben korkmam" demiştin. Sonra bütün gece yakmıştın.',
    ],
    ceviz: [
      '* Vefa cebinden bir şey çıkardı. Kurumuş, parlamış, elli yıllık bir ceviz.',
      'vefa: "Acıkınca ye" demiştin. Acıktım. Yemedim. Bitsin istemedim.',
      'dede: Yahu, ağaçta bin tane var! ...Ver, bölüşelim.',
    ],
  }[S.ani_hediye];
  if (H) await A.konus(...H);
  if (fl('bos_zarf'))
    await A.konus(
      '* Cebindeki boş zarf ısındı. Çıkardın. Üstündeki yazı, sanki şimdi yazılıyormuş gibi, harf harf geri geliyordu.',
      '* "Abi. Her akşam iki bardak koy. Ben kokusunu alıyorum. Vefa."',
      'dede: Bu mektup bana hiç gelmedi.',
      'nine: Gelmedi ama sen dediğini yaptın Nuri. Her akşam.',
    );
  if (fl('patik'))
    await A.konus(
      '* Patikleri çıkardın. Vefa baktı, güldü, ikisini başparmaklarına geçirdi.',
      'nine: Biraz geç kaldım galiba. Ver onları, büyüğünü öreyim!',
      'vefa: Olmaz. Bunlar tam geldi.',
    );
  A.kadraj([N[1], v], { d: 3 });
  await A.konus(
    'ece: Sen kimsin?',
    "vefa: Ben Vefa. Nuri'nin kardeşiyim. Küçük olan.",
    'ece: Küçük mü? Ama sen çok yaşlısın!',
    'vefa: Kardeşin küçüğü hep küçük kalır.',
    'ece: En uzaktaki feneri sen mi yakıyordun? Ben o feneri görüyordum! Pencereden! Kimse inanmadı!',
    'vefa: Ben de her gece bir pencerede el sallayan birini görüyordum. O sen miydin?',
  );
  A.jest(N[1], 'happy');
  await A.konus(
    'ece: Ninniyi de biliyor musun?',
    '* Vefa sustu. Nuri Dede sustu. Sonra ikisi birden söyledi.',
    `* "${NINNI[0]}"`,
    `* "${NINNI[1]}"`,
    `* "${NINNI[2]}"`,
    `* "${NINNI[3]}"`,
    'dede: Bunu ona ben uydurmuştum. Karanlıktan korkardı. İlk harflerine hiç baktın mı Ece?',
    '* Ece parmağıyla havaya yazdı. V. E. F. A.',
    'ece: Bütün gece adını söylemişiz! Her gece! Hepimiz!',
  );
  await vefaSenligi(A, F, d, v, N);
}
async function vefaSenligi(A, F, d, v, N) {
  await A.perde(1);
  A.poz(d, null);
  A.poz(v, null);
  d.a.position.set(1.6, F.W.height(1.6, 1.4), 1.4);
  v.a.position.set(3, F.W.height(3, 1.4), 1.4);
  Object.assign(v, { x: 3, z: 1.4 });
  for (const n of N) A.sil(n);
  const L = ['aras', 'gece', 'nine', 'ece', 'can', 'lale', 'poyraz', 'kaya', 'yildiz', 'ayaz', 'piri', 'yaprak', 'elvan', 'beste', 'halit', 'gokce'].map((w, i) => {
    const a = 0.35 + (i / 15) * 3.9 - 0.4,
      x = 2.6 + Math.sin(a + 0.6) * 5.2,
      z = 3 + Math.cos(a + 0.6) * 4.4;
    return A.kisi(w, x, z, { don: [2.3, 1.4], tut: 'lamp' });
  });
  S.saat = 21;
  F.W.apply?.();
  koy(F, 2.3, 3, Math.PI);
  A.kam([2.4, 13, 5], [2.3, 1.4, 1.6]);
  A.music('kitap2');
  await A.perde(0);
  await A.konus(
    '* O gece kimse uyumadı. Beste çan getirdi, Halit taş masa, Gökçe tulum, Yaprak Ana gölge, Piraye Kaptan balık.',
    '* Herkes bir fenerle geldi. On dört diyardan, on dört ışık.',
  );
  for (const n of L) A.jest(n, 'lift');
  F.fx.emit({
    kind: 'star',
    n: 60,
    p: A.nokta(2.3, 1.4, 3),
    r: 3,
    sp: [0.5, 2.4],
    v: [0, 1.2, 0],
    c: ['#fff2c0', '#ffd15c', '#9ff5cf', '#ffb0c8'],
    s: [0.2, 0.6],
    life: [1.5, 3],
  });
  await A.konus(
    'dede: Komşular. Benim bir kardeşim var. Adı Vefa.',
    '* Bütün köy bir ağızdan söyledi. "VEFA!" Kaf Dağı bile duydu.',
    'dede: Bu geceye bir ad koyalım. Her yıl bugün, unuttuğumuz birini hatırlayalım. Kapısını çalalım. Bir bardak fazla koyalım.',
  );
  A.kadraj([v, d, 'ben'], { d: 3.6 });
  await A.konus(
    'vefa: {ad}. Sana verecek bir şeyim yok. Dağda çok az şey vardı.',
    "* Tam o sırada, gökten küçük bir ışık indi. Boynunda minicik bir fener, kanadında Kaf'ın yeşili.",
    'vefa: Ama o seninle gelmek istiyor galiba. Sen adımı söylediğinde sesinden doğdu. Buralarda ona Vefakuş derler.',
  );
  A.cry('vefakus');
  const k = A.kisi({ n: 'Vefakuş', m: 'vefakus', pt: 1 }, 3.6, 3, { ry: -1.6 });
  A.jest(k, 'happy');
  if (!S.got.vefakus) {
    const y = make('vefakus', Math.min(68, Math.max(60, S.team[0]?.lv || 60))),
      nere = addYaren(y);
    A.sfx('hazine');
    A.bilgi(nere === 'team' ? 'Vefakuş ottomonun oldu!' : "Vefakuş ottomonun oldu, seni Ottomon Bahçesi'nde bekliyor!");
  }
  await A.konus(
    '* Vefakuş omzuna kondu. Kulağına bir şey söyledi. Kendi adındı.',
    'aras: Hey! Şenlikte düello olmaz diyen var mı? Yok! {ad}! Yarın! Köy meydanında! En eski rakibin olarak söylüyorum!',
    "vefa: Abi, fener ne olacak? Kaf'ta kim bekleyecek?",
  );
  const el = [L[3], L[4], L[0], L[13]];
  for (const n of el) A.jest(n, 'lift');
  await A.konus(
    '* Ece elini kaldırdı. Can kaldırdı. Aras, Beste, Halit, Gökçe kaldırdı. Meydanda kalkmayan el kalmadı.',
    '* Elli yıl önce tek bir küçük el kalkmıştı.',
    'dede: Sırayla. Her ay biri. Kimse uzak fenerde tek başına kalmayacak. Bu da yeni töremiz.',
    '* Vefa elini indirdi. Bu sefer indirebilirdi.',
  );
  await A.perde(1);
  set('k2_vefa');
  set('son2');
  await A.jenerik([
    ['OTTOMON', 'İkinci Kitap: Unutulan Fener'],
    ['V', 'Var git karanlık, eşikte dur.'],
    ['E', 'Elimde fener, avcumda nur.'],
    ['F', 'Fısıldar rüzgâr, dağlar uyur.'],
    ['A', 'Abin yanında, sen de uyu.'],
    ['Ottomonların', S.team.map(c => c.nick || SPECIES[c.sp].n).join(', ')],
    ['Fenerci', S.name || ''],
    ['', 'Bu akşam bir bardak fazla koy. Birini hatırla. Belki kokusunu alır.'],
    ['SON', 'Ama çay hâlâ sıcak...'],
  ]);
  for (const n of L) A.sil(n);
  A.sil(k);
  A.give('ceviz', 5);
  A.give('gok_yag', 5);
  F.muzik();
  await A.perde(0);
  await A.konus(
    '- Vefa artık çınarın altında. Postacı torbasında elli yıllık mektuplar var, sahiplerini bekliyor.',
    '- Bekçiler ve Aras yeniden düello istiyor. Dört uzak diyarda da efsaneler uyandı.',
  );
  A.save();
}
kisiEkle('koy', {
  who: 'vefa',
  x: 3.6,
  z: 0.4,
  ry: -2,
  if: () => fl('k2_vefa'),
  mark: () => null,
  talk: async A => {
    const G = [
      "vefa: Köyde kırk tane pencere varmış. Dağdan sayardım, otuz dokuz çıkardı. Biri hep kapalıymış, Muhtar Hayrettin'in mutfağı.",
      'vefa: Abim hâlâ önden yürüyor. Ama artık dönüp bakıyor.',
      'vefa: İnsan unutulunca küsmez aslında. Üşür. Bir ad, bir battaniye kadar ısıtır.',
      'vefa: Kaf\'taki çiçeği Ece\'ye emanet ettim. Mektup yazdı: "Çiçek iyi. Ben de iyiyim. Bugün üç kere el salladım."',
      'vefa: Dürbünümü sattım mı diye soruyorlar. Satmadım. Artık ters tutuyorum. Burada her şey zaten yakın.',
    ];
    await A.konus(G[(S.gun || 0) % G.length]);
  },
});
esyaEkle('koy', {
  id: 'cay_vefa',
  x: 2.7,
  z: -0.1,
  r: 1.4,
  t: 'Bak',
  ic: 'cay',
  esya: 'cayTabure',
  if: () => fl('k2_vefa'),
  do: async A =>
    A.konus(
      ['* İki bardak. İkisi de yarım. İkisi de sıcak.', '* İkinci bardağın dibinde iki şeker eriyor.', '* Bir üçüncü bardak daha koymuşlar. Senin için.'][
        (S.gun || 0) % 3
      ],
    ),
});
// ================================================================ yol arkadaşı Aras: bölgelerde durur, konuşur
const arasSoz = (z, [x, y, ry], kosul, L, o = {}) =>
  kisi(z, 'aras', [x, y, ry], { ...o, if: () => fl('k2') && !fl('k2_vefa') && kosul(), talk: async A => A.konus(...L()) });
arasSoz(
  'ada',
  AD.meydan,
  () => adimNo('k2_ada') > 1 && !fl('k2_derin'),
  () => [
    fl('f_ada')
      ? 'aras: Yerin altında şehir varmış! Ben yerin altında hiç yenilmedim. Hiç gitmedim de.'
      : 'aras: Ben bütün adalıların kapısına kendi adımı da yazdım. Unuturlarsa bari beni hatırlasınlar.',
  ],
  { dx: 5, dy2: -1.6 },
);
arasSoz(
  'derin',
  DE.meydan,
  () => adimNo('k2_derin') > 0 && adimNo('k2_derin') < 7 && !fl('k2_derin'),
  () => [
    adimNo('k2_derin') < 4
      ? 'aras: Usta bana da testi verdi. Üç kere götürdüm. Ben anladım bir numara olduğunu. ...Dördüncüde anladım.'
      : 'aras: Burada gökyüzü yok ya, içim daralıyor. Çıkınca ilk işim bir buluta bakmak olacak.',
  ],
  { dx: -3.4, dy2: 2 },
);
arasSoz(
  'yayla',
  YA.bekci,
  () => adimNo('k2_yayla') === 6,
  () => ['aras: Cilt 2 alacağım. İlk sayfaya bu sefer "Yengi 1" yazacağım. Yengi diye bir söz varmış, Gökçe Abla söyledi. Hiç kullanmamıştım!'],
  { dx: -4, dy2: 2.4 },
);
arasSoz(
  'kaf',
  KA.meydan,
  () => adimNo('k2_kaf') > 0 && !fl('k2_kaf'),
  () => ['aras: Bu dağda çok sessiz konuşuyorum, fark ettin mi? Biri uyuyor gibi. Uyandıracağız ama. Nazikçe.'],
  { dx: -2.4 },
);
// ================================================================ yol ve şehir hocaları
const HOCA = {
  yol_ada: ['yelkenci', 'dalyanci', 'kayikci'],
  ada: ['zeytinci', 'degirmenci', 'bagci', 'ucurtmaci'],
  yol_derin: ['guvercinci', 'comlekci', 'yolcu'],
  derin: ['kandilci', 'kuyucu', 'mahzenci', 'kilitci'],
  yol_yayla: ['cayci', 'koprucu', 'siscoban'],
  yayla: ['kemenceci', 'varagelci', 'kovanci', 'horoncu'],
  yol_kaf: ['ipci', 'dinleyen', 'adsiz'],
  kaf: ['masalci', 'aynaci', 'tekerlemeci', 'tasadam'],
};
/** hocaların noktaları: görev noktalarıyla çakışmayan yerler, küçük kaydırmayla */
const HYER = {
  yol_ada: ['iskele', 'iskele2', 'iskele3'],
  ada: ['g1', 'g3', 'manzara', 'oyun'],
  yol_derin: ['g1', 'g2', 'g3'],
  derin: ['g4', 'g5', 'g8', 'manzara'],
  yol_yayla: ['g1', 'g2', 'g3'],
  yayla: ['g6', 'g8', 'zanaat', 'iskele'],
  yol_kaf: ['g1', 'g2', 'g3'],
  kaf: ['g1', 'g2', 'g5', 'g7'],
};
for (const z in HOCA)
  HOCA[z].forEach((k, i) => {
    const q = YER2[z][HYER[z][i]] || YER2[z]['g' + (i + 1)];
    if (TR[k] && q) kisiEkle(z, { ...duel(k, q[0], q[1], q[2]), if: () => fl('k2') });
  });
// ================================================================ sıradaki ana adım
Z.forEach(kurZincir);
const BOLUM = ['k2_koy', 'k2_ada', 'k2_derin', 'k2_yayla', 'k2_kaf', 'k2_son'],
  AD_ = {
    k2_koy: 'Ak Sabah',
    k2_ada: '1. Bölüm: İmbat Adası',
    k2_derin: '2. Bölüm: Derin Şehir',
    k2_yayla: '3. Bölüm: Bulut Yaylası',
    k2_kaf: '4. Bölüm: Kaf Dağı',
    k2_son: 'Vefa Gecesi',
  },
  /** bölümün yolu bu kayıp fener yanmadan açılmaz */
  ONCE = { k2_koy: ['f_liman', 4], k2_yayla: ['f_orman', 0], k2_kaf: ['f_bozkir', 0] };
export function kitap2Adim(g) {
  const id = BOLUM.find(k => !fl(k));
  if (!id) return null;
  const q = ZINCIR.find(q => q.id === id),
    basla = fl(id + '_a');
  if (!basla && !(id === 'k2_koy' ? fl('son') && (hazir || fl('f_liman')) : q.acik())) return null;
  const o = ONCE[id];
  if (o && !fl(o[0]) && q.no() >= o[1]) return null;
  const h = q.hedefi();
  const s = h && g(q.metin(), h.z, h.x, h.y, AD_[id]),
    k = s && q.sayi();
  if (k) s.k = k;
  return s;
}
/** İkinci Kitap'ın neresindeyiz: 0-6 (bitince 6) */
export const kitap2No = () => BOLUM.filter(fl).length;
export const KITAP2 = { BOLUM, AD: AD_, UFUK };
ekle({
  sonra: g => kitap2Adim(g) || kayipFenerler(g),
  efsane: [...EFSANE.filter(e => !EFSANE2.includes(e)), ...EFSANE2],
});
// ---------- görev defteri: yeni efsaneler ve "Şimdiye dek" özeti
gorevEkle(
  ...EFSANE2.map(([k, t, z, x, y]) => ({
    id: 'leg_' + k,
    n: SPECIES[k].n,
    kim: SPECIES[k].t,
    grup: 'efsane',
    alindi: () => fl({ ada: 'f_ada', derin: 'f_derin', kaf: 'f_kaf', orman: 'f_orman', yol_bozkir: 'f_bozkir' }[z]),
    t,
    hedef: () => ({ z, x, y }),
    odul: `${SPECIES[k].n} ottomonun olur`,
  })),
);
OZET.push(
  {
    t: "Yedi fener yanarken köye Ak Sis indi: kimse kızmıyor, kimse üzülmüyor, herkes birer birer unutuyordu. Nuri Dede'nin ikinci bardağının sahibini aramaya çıktın.",
    if: () => fl('k2_koy'),
  },
  { t: "İmbat Adası'nda rüzgâr çanlarını uyandırdın. En eski çanın içinde ilk harfi buldun: V.", if: () => fl('f_ada') },
  {
    t: "Derin Şehir'de kaybolanları topladın, güneş ışığını avcunda taşıdın. İkinci harf: E. Çıkışta Aras seni korumak için Ak Sis'e girdi ve seni unuttu.",
    if: () => fl('aras_unuttu'),
  },
  { t: "Bulut Yaylası'nda Aras'a kendi defterini okudun. Yenilgilerini hatırladı, sonra seni. Üçüncü harf: F.", if: () => fl('f_yayla') },
  { t: "Kaf Dağı'nda, Unutuş'un karşısında son harfi dizdin ve adı söyledin: Vefa. On dört fener bir kere göz kırptı.", if: () => fl('f_kaf') },
  { t: 'Vefa evine döndü. Çınarın altında iki bardak çay, ikisi de sıcak.', if: () => fl('son2') },
);
