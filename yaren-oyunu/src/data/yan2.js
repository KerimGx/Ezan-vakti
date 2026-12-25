// İkinci Kitap'ın yan görevleri: dört uzak diyarda dokuz küçük hikâye. Her biri dünyada bir iz bırakır.
import { Geo } from '../world/kit.js';
import * as M from '../world/mobilya.js';
import * as PR from '../world/props.js';
import { hayvan } from '../world/yeni/hayvan.js';
import { S, fl } from '../game/state.js';
import { eklenti } from '../game/eklenti.js';
import { zincir } from '../game/adim.js';
import { esyaEkle, kisiEkle } from '../game/konuk.js';
import { ZONES } from '../world/zones.js';
import { P } from './story.js';
import { YER2 } from './yer2.js';
import './kitap2.js';
Object.assign(P, {
  sk_yunus: { n: 'Yunus', m: 'cocuk1', pt: 1.42 },
  sk_kadriye: { n: 'Kadriye', m: 'cocuk2', pt: 1.3 },
  sk_idris: { n: 'İdris', m: 'cocuk1', pt: 1.24 },
  sk_testi: { n: 'Testi', m: 'cocuk1', pt: 1.6 },
  elif: { n: 'Mavi Hırkalı Kız', m: 'cocuk2', pt: 1.46 },
  tascocuk1: { n: 'Taş Çocuk', m: 'cocuk1', pt: 1.2 },
  tascocuk2: { n: 'Taş Çocuk', m: 'cocuk2', pt: 1.34 },
});
/** odanın dışarıdaki kapısı: görev oku oraya gösterir */
export const kapi = id => {
  const d = ZONES[ZONES[id].par].doors.find(d => d.to === id);
  return [ZONES[id].par, d.x, d.z];
};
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
/** sonradan gelen hayvanlar: [bölge, koşul, W => yerleştir] */
export const CANLI = [];
const canli = F => {
  const W = F?.W;
  if (!W || F.ani) return;
  W.canli = W.canli || new Set();
  for (const c of CANLI)
    if (c[0] === F.zone && !W.canli.has(c) && c[1]()) {
      W.canli.add(c);
      c[2](W);
    }
};
eklenti({ kur: canli, yenile: canli });
/** oyuncuyu sahne yerine koyar */
const koy = (F, x, z, ry) => {
  F.p.set(x, F.W.height(x, z), z);
  F.hero.position.copy(F.p);
  F.ry = F.hero.rotation.y = ry;
};
const { ada: AD, derin: DE, yayla: YA, kaf: KA } = YER2;

// ================================================================ İMBAT ADASI
let sp_;
const sapka = () =>
  (sp_ =
    sp_ ||
    new Geo()
      .cyl(0, 0, 0, 0.36, 0.34, 0.03, 16, '#ffd24a')
      .cyl(0, 0.03, 0, 0.21, 0.19, 0.17, 14, '#ffd968')
      .cyl(0, 0.035, 0, 0.222, 0.216, 0.05, 14, '#e2452f')
      .box(0.24, 0.05, 0.06, 0.16, 0.02, 0.05, '#e2452f'));
const YUVA = AD.g6;
zincir({
  id: 'ky_sapka',
  grup: 'diyar',
  n: 'Uçan Şapka',
  kim: 'Defne',
  acik: () => fl('ada_giris'),
  duyum: "İmbat Adası'nın tepesindeki Defne, gökyüzüne bakıp birine sesleniyor.",
  odul: 'Gök Yağı, Gül Lokumu, tepede kalabalık bir aile',
  ver: [
    ['gok_yag', 2],
    ['lokum', 3],
  ],
  adim: [
    {
      t: 'Tepedeki Defne ile konuş.',
      sar: ['ada', 'defne2'],
      do: async (A, F, n) => {
        await A.konus(
          'defne2: Rüzgâr şapkamı aldı, kızmadım dedim ya. Biraz kızdım.',
          'defne2: Sarı. Kenarı kırmızı kurdeleli. Dedem "bunu takarsan uçmazsın" demişti. Doğru söylemiş. Ben uçmadım, şapka uçtu.',
        );
        A.sfx('yel');
        A.jest(n, 'scared');
        await A.konus('* Tam o sırada çalıların üstünden sarı bir şey yuvarlana yuvarlana geçti.', 'defne2: ORADA! Tut onu! Ama nazik tut, o da korkmuştur!');
      },
    },
    {
      t: 'Şapkayı kovala! Tepenin arkasına, gelinciklere doğru uçtu.',
      yer: ['ada', AD.g5[0], AD.g5[1], 5],
      do: async (A, F) => {
        const Y = [AD.g5, [-7.4, 41], AD.g7, YUVA],
          SOZ = ['', 'Az kalsın! Şapka göle doğru kaçtı.', 'Kurdelesini salladı. Dalga geçiyor bu!', 'Yoruldu galiba. Alçaktan uçuyor.'],
          m = A.esya(sapka(), Y[0][0] + 2.4, Y[0][1], { dy: 0.25 });
        let i = 0,
          u = null,
          t = 0;
        await A.gez({
          t: 'Şapkanın peşinden koş!',
          ust: 'Uçan Şapka',
          r: 0,
          hedef: () => [m.position.x, m.position.z],
          kare: dt => {
            t += dt;
            m.rotation.y += dt * (u ? 9 : 1.2);
            if (u) {
              u.k = Math.min(1, u.k + dt / 2.1);
              const e = u.k * u.k * (3 - 2 * u.k),
                x = u.a[0] + (u.b[0] - u.a[0]) * e,
                z = u.a[1] + (u.b[1] - u.a[1]) * e;
              m.position.set(x + Math.sin(u.k * 9) * 0.8, F.W.height(x, z) + 0.25 + Math.sin(u.k * Math.PI) * 3.4, z);
              if (u.k === 1) u = null;
              return;
            }
            m.position.y = F.W.height(m.position.x, m.position.z) + 0.25 + Math.abs(Math.sin(t * 3)) * 0.18;
            if (i < Y.length - 1 && Math.hypot(m.position.x - F.p.x, m.position.z - F.p.z) < 2.8) {
              i++;
              u = { k: 0, a: [m.position.x, m.position.z], b: Y[i] };
              A.sfx('yel');
              A.bilgi(SOZ[i]);
            }
          },
          bitti: () => !u && i === Y.length - 1 && Math.hypot(m.position.x - F.p.x, m.position.z - F.p.z) < 1.9,
        });
        const [x, z] = YUVA,
          k = hayvan(F.W, 'marti', x, z, { y: F.W.height(x, z) + 0.14, ry: 0.5, s: 1.15, col: 0 });
        m.scale.setScalar(1.5);
        m.position.set(x, F.W.height(x, z) + 0.05, z);
        koy(F, x - 1.7, z, Math.PI / 2);
        A.kam([x + 0.9, z + 3, 1.5], [x - 0.5, z, 0.55]);
        await A.konus('* Şapka bu sefer kaçmadı. Kaçamazdı. İçinde bir martı oturuyordu.', '* Martı sana baktı. "Burası dolu," der gibiydi.');
        const s = await A.ask(['Altına usulca bakayım.', 'Rahatsız etmeyeyim.']);
        await A.konus(
          s
            ? '* Geri çekildin. Martı da biraz kalktı, yerini düzeltti. Altında üç benekli yumurta gördün. Kendi göstermişti.'
            : '* Eğildin. Martı kanadını bir parmak kaldırdı. Altında üç benekli yumurta vardı. Sonra kanadını kapattı: müze kapandı.',
          '- Bunu Defne duymalı.',
        );
        k.parent?.remove(k);
      },
    },
    {
      t: "Şapkanın yeni sahibini Defne'ye anlat.",
      sar: ['ada', 'defne2'],
      do: async (A, F, n) => {
        await A.konus('defne2: Tuttun mu? Ellerin boş. Neden ellerin boş?');
        await A.ask(['Şapkan bulundu. Ama içinde biri oturuyor.', 'Şapkan anne oldu.']);
        await A.konus(
          '* Anlattın. Defne ağzını açtı, kapattı, yeniden açtı.',
          'defne2: Kaç yumurta?',
          'defne2: Üç mü? ...Üç.',
          '* Çimene oturdu. Uzun uzun düşündü. Altı yaşındaki biri için çok uzun.',
        );
        A.jest(n, 'nod');
        await A.konus('defne2: O zaman o artık şapka değil. Beşik.', 'defne2: Ama dedem sorarsa ne diyeceğim? "Takarsan uçmazsın" demişti.');
        const i = await A.sec([
          ['Üç kuş uçmadan önce onu taktı, dersin.', 'sefkat'],
          ['Doğruyu söyle: Verdim, dersin.', 'cesaret'],
          ['Uçmayan şapka, uçanlara lazımmış dersin.', 'akil'],
        ]);
        await A.konus(
          [
            'defne2: Üç kişi birden mi? Dedem çok sevinir. O hep "bol dik, büyür" der.',
            'defne2: Verdim. ...Verdim! Söyleyince büyüdüm biraz. Gördün mü?',
            'defne2: Bunu dedem demiş gibi söyleyeceğim. O da "ben ne zaman dedim" diyecek. Sonra beğenecek.',
          ][i],
          'defne2: Ama rüzgâr yine gelirse beşiği de alır. Etrafına taş dizelim! Sen büyük olanları getir. Ben de... ben de büyük olanları beğeneyim.',
        );
      },
    },
    {
      t: 'Yuvanın etrafına koymak için üç taş getir.',
      topla: {
        yer: [
          ['ada', 21.4, 26],
          ['ada', 14.4, 24.4],
          ['ada', 17.6, 19],
        ],
        t: 'Taşı al',
        ic: 'tas',
        esya: 'rtas',
        ne: [['#b8b4c4'], ['#e6c9a0'], ['#9ab6c8']],
        soz: [
          '* Ağır, düz, ciddi bir taş. Rüzgârla pazarlık etmez.',
          '* Bu taşın üstünde iki minik çukur var. Bakıyor gibi. Nöbetçi olur bu.',
          '* Taşı kaldırınca altından bir salyangoz çıktı. Özür diledin. Kabul etti, ama ağır ağır.',
        ],
      },
      do: async A => A.konus('- Üç taş tamam. Defne yuvanın başında bekliyor.'),
    },
    {
      t: 'Taşları Defne ile yuvanın çevresine diz.',
      yer: ['ada', YUVA[0], YUVA[1], 3.4],
      gor: [['defne2', YUVA[0] + 1.5, YUVA[1] + 0.9, { don: YUVA }]],
      gizle: ['defne2'],
      do: async (A, F, [n]) => {
        const [x, z] = YUVA;
        A.kam([x - 1.4, z + 3.4, 1.9], [x + 0.3, z, 0.45]);
        A.esya(sapka(), x, z, { dy: 0.05, s: 1.5 });
        const k = hayvan(F.W, 'marti', x, z, { y: F.W.height(x, z) + 0.14, ry: 0.5, s: 1.15, col: 0 });
        [
          [-0.75, 0.1],
          [-0.35, -0.7],
          [0.5, -0.65],
        ].forEach(([a, b], i) => A.esya('rtas', x + a, z + b, { ne: [['#b8b4c4', '#e6c9a0', '#9ab6c8'][i]], s: 1.5 }));
        A.sfx('esya');
        await A.konus('* Taşları dizdiniz. Defne her birini bir kere okşadı. "Sen kuzeye bak. Sen denize. Sen de bana," dedi.', '* Sonra bir şey oldu. Çıt.');
        A.jest(n, 'happy');
        A.sfx('isilti');
        await A.konus(
          '* Çıt. Çıt. Üç gagacık, üç delik, üç çok öfkeli ses.',
          'defne2: DOĞDULAR! Üçü de! Çok çirkinler! ÇOK GÜZELLER!',
          'defne2: Ad lazım. Sen büyüksün, sen söyle. Ben beğenmezsem değiştiririm.',
        );
        const L = [
          ['Püskül', 'Kurdele', 'Düğme'],
          ['Uç', 'Uçma', 'Uçarım'],
          ['Lodos', 'İmbat', 'Meltem'],
        ];
        S.marti = L[await A.ask(L.map(q => q.join(', ')))];
        await A.konus(
          `defne2: ${S.marti[0]}, ${S.marti[1]}, ${S.marti[2]}... Beğendim! Hangisi hangisi?`,
          '* İkiniz de baktınız. Üçü de aynıydı. "Olsun," dedi Defne. "Onlar biliyordur."',
          'defne2: Dedem dün bana yeni şapka örmeye başlamış. Bunu hiç söylemeden. Biliyor muymuş yani?',
          '* Martı kanadını üç yavrunun üstüne kapattı. Rüzgâr geldi, taşlara baktı, vazgeçti.',
        );
        k.parent?.remove(k);
      },
    },
  ],
});
sus('ada', 'sapka_yuva', YUVA[0], YUVA[1], sapka(), {
  dy: 0.05,
  s: 1.5,
  if: () => fl('ky_sapka'),
  soz: () => [`* Şapkanın içinde ${(S.marti || ['Püskül', 'Kurdele', 'Düğme']).join(', ')} uyuyor. Hangisi hangisi, yine belli değil.`],
});
for (const [a, b, c] of [
  [-1.1, 0.2, '#b8b4c4'],
  [-0.5, -1, '#e6c9a0'],
  [0.8, -0.95, '#9ab6c8'],
])
  sus('ada', 'yuva_tas' + c, YUVA[0] + a, YUVA[1] + b, 'rtas', { ne: [c], s: 1.5, if: () => fl('ky_sapka') });
CANLI.push([
  'ada',
  () => fl('ky_sapka'),
  W => {
    const [x, z] = YUVA,
      y = W.height(x, z);
    hayvan(W, 'marti', x + 1, z + 0.5, { ry: -1.8, s: 1.2, col: 0 });
    for (const [a, b, r] of [
      [-0.14, 0.05, 0.4],
      [0.12, 0.1, -0.6],
      [0, -0.14, 2.6],
    ])
      hayvan(W, 'marti', x + a, z + b, { y: y + 0.12, ry: r, s: 0.45, col: 0 });
  },
]);

const ISK = [0, -41.8];
zincir({
  id: 'ky_sunger',
  grup: 'diyar',
  n: 'Dipteki Çan',
  kim: 'Süngerci Rasim',
  acik: () => fl('f_ada'),
  duyum: "İmbat Adası'nda Süngerci Rasim iskelenin ucunda oturmuş, denizi dinliyor.",
  odul: 'Gök Yağı, Bilge Cevizi, iskelede sisten korkmayan bir çan',
  ver: [
    ['gok_yag', 2],
    ['ceviz', 2],
  ],
  adim: [
    {
      t: 'Süngerci Rasim ile konuş.',
      sar: ['ada', 'rasim'],
      do: async A => {
        await A.konus(
          'rasim: Yirmi yıl sünger çıkardım dedim ya... Sünger bahaneydi. Bunu kimseye söylemedim. Sana niye söylüyorum, onu da bilmiyorum.',
          'rasim: On iki yaşımdaydım. Sisli bir sabah Süleyman Usta beni kıyıda bulamamış. Denize açıldı sanmış. Atlamış kayığa, çanını çala çala beni aramış.',
          'rasim: Ben o sırada ters çevrilmiş bir teknenin altında uyuyordum.',
          '* Kasketini çıkardı, içine baktı. İçinde bir şey yoktu.',
          'rasim: Usta döndü, çok şükür. Kayık dönmedi. Bana tek laf etmedi. "Kayık bulunur, çırak bulunmaz," dedi, o kadar.',
          'rasim: O gün bugün dalarım. O kayığın çanını arıyorum. Fener yandı yanalı geceleri dipten bir ses geliyor ama benim kulak ağırlaştı.',
        );
        await A.ask(['Benimki hafif. Dinleyeyim.', 'Nereden geliyor ses?']);
        await A.konus('rasim: Üç yere git, kulağını tahtaya daya. Deniz tahtaya söyler, tahta sana. Biz eskiler böyle haberleşirdik.');
      },
    },
    {
      t: 'Üç iskelede kulağını tahtaya daya, dipteki çanı dinle.',
      topla: {
        yer: [
          ['ada', -14, -39.4],
          ['ada', 14, -39.4],
          ['ada', 0, -42.4],
        ],
        t: 'Dinle',
        ic: 'nota',
        isik: '#8fd8ff',
        esya: 'iz',
        ne: ['#8fd8ff'],
        soz: [
          '* Kulağını tahtaya dayadın. Dalga. Dalga. Bir yengecin ayak sesi. Dalga. Yengeç geri döndü, bir şey unutmuştu galiba.',
          '* Tahtanın altında bir ahtapot oturuyordu. O seni dinliyordu. Bir süre birbirinizi dinlediniz.',
          '* Dalga. Dalga. Sonra çok aşağıdan, çok uzaktan... tın. Biri suyun altında bardağa kaşıkla vuruyordu sanki.',
        ],
      },
      do: async A => A.konus('* Büyük iskelenin ucundan geliyordu ses. Tın. Sabırlı bir sesti. Elli yıl bekleyen bir ses.', '- Rasim ipini alıp büyük iskeleye geldi.'),
    },
    {
      t: 'Büyük iskelenin ucunda Rasim ile buluş.',
      yer: ['ada', ISK[0], ISK[1], 3],
      gor: [['rasim', 0.5, -40, { ry: Math.PI }]],
      gizle: ['rasim'],
      do: async (A, F, [n]) => {
        A.kadraj([n, 'ben'], { d: 4 });
        await A.konus(
          'rasim: Bu ip benim ipim. Ucuna ustamın düğümü. Üç kere çekersen çekerim. Bir kere çekersen balıktır, karışmam.',
          '* Beline ipi bağladı. Düğümü iki kere yokladı. Sonra bir kere daha.',
        );
        if ((await A.ask(['Hazırım!', 'Biraz ısınayım.'])) !== 0) {
          await A.konus('rasim: Isın, ısın. Deniz bekler. O işin ustasıdır.');
          return false;
        }
        await A.perde(1);
        A.sfx('su');
        A.music('sessiz');
        const k = A.esya(new Geo().box(0, 0, 0, 400, 0.2, 400, '#0d2c4a'), 0, -60, { y: 30 });
        A.kam([0, -60, 34], [0, -59, 30]);
        await A.perde(0);
        await A.konus('* Su soğuktu, sonra değildi. Işık yukarıda kaldı. Aşağısı mavi, daha mavi, sonra lacivertti.');
        await A.uyanik({
          sure: 11,
          ipucu: 'Karanlık basarken dokun, kulaç at!',
          soz: ['Kulaç at. Sonra bir kulaç daha.', 'Kulakların uğulduyor. Yutkun.', 'Tın. Yaklaştın.', 'Nefesin bir avuç kaldı.', 'Tın! Hemen orada!'],
        });
        await A.konus(
          '* Elin soğuk, yuvarlak bir şeye değdi. Yosun bağlamış bir çan. İçinde bir balık ailesi oturuyordu.',
          '* Balıklar sırayla çıktı. En küçüğü geri döndü, bir şeyini aldı, yine çıktı.',
          '* Üç kere çektin ipi.',
        );
        await A.perde(1);
        k.userData.kalk();
        A.sfx('su');
        const c = A.esya('can', 0, -41.3, { ne: ['#7fae8a'], s: 1.1 });
        koy(F, -0.5, -42, 0);
        A.bak('ben', n);
        A.kadraj([n, 'ben'], { d: 3.6 });
        await A.perde(0);
        await A.konus(
          '* İskeleye çıktınız. Aranızda yosunlu çan, ikinizin altında küçük bir göl.',
          'rasim: Bu... Bu o. Şu çentik. Ben yapmıştım onu, ustam görmesin diye çamur sürmüştüm.',
          '* Rasim yosunu başparmağıyla sildi. Çanın karnından bir yazı çıktı. Ustanın el yazısı.',
        );
        A.jest(n, 'hurt');
        await A.konus(
          '* "RASİM\'İN KAYIĞI."',
          'rasim: ...',
          'rasim: Benimmiş.',
          'rasim: Kayığı bana yapıyormuş. Beni aramaya benim kayığımla çıkmış. Batan benimkiymiş.',
          'rasim: "Kayık bulunur," dedi. Kimin olduğunu söylemedi. Üzülmeyeyim diye söylemedi.',
        );
        const i = await A.sec([
          ['O zaman çanı çalalım. Duysun.', 'sefkat'],
          ['O zaman bir kayık yapalım!', 'cesaret'],
          ['Usta çırağını bulmuş. Çan da sahibini buldu.', 'akil'],
        ]);
        await A.konus(
          [
            'rasim: Duyar mı dersin? Duyar. Onun kulağı benimkinden iyiydi.',
            'rasim: Bu yaştan sonra mı? ...Bu yaştan sonra. Tam sırası.',
            'rasim: Sen denize dalıp çan çıkarmadın evlat. Sen benden bir taş çıkardın.',
          ][i],
        );
        await A.ezgi({ baslik: "Süleyman Usta'nın çanı", dizi: [0, 0, 3], tur: [2, 3], dize: ['Biri sis için,', 'biri kayık için, biri de çırak için.'] });
        for (let q = 0; q < 3; q++) {
          A.sfx('can');
          A.halka([0, -41.3, 0.6], '#ffe9a8', 0.8);
          await A.es(0.7);
        }
        await A.konus(
          '* İskelede herkes durdu. Martılar bile. Nermin dükkânın kapısına çıktı, eli kalbinde.',
          'rasim: Buraya asıyorum. Sis inerse çalarım. Bir daha kimse, kimseyi, boş yere aramasın.',
          'rasim: Kayığın da adı hazır. "Süleyman". Olur mu? Çan "Rasim" der, kayık "Süleyman". Yan yana dururlar.',
        );
        c.userData.kalk();
      },
    },
  ],
});
sus('ada', 'dip_can', 0.95, -39, 'can', {
  ne: ['#e0b45a'],
  s: 1.2,
  t: 'Çal',
  ic: 'nota',
  if: () => fl('ky_sunger'),
  soz: ['* Tın. "RASİM\'İN KAYIĞI." Altına yeni bir satır kazınmış: "Bulundu."'],
});
sus('ada', 'suleyman_kayik', 2.7, -42, PR.boat('#3f9a6a'), { y: -0.1, ry: 0.15, s: 1.05, if: () => fl('ky_sunger') });

// ================================================================ DERİN ŞEHİR
const SK = [
  [
    'sk_yunus',
    DE.manzara[0] - 1,
    DE.manzara[1] + 0.8,
    'Testinin arkasında biri rüzgâr taklidi yapıyor.',
    ['sk_yunus: Fuuu... fuuu... Beni rüzgâr sandın, değil mi?', '* "Yerin altında rüzgâr olmaz," dedin. "Haa," dedi Yunus. "Ondan bulundum."'],
  ],
  [
    'sk_kadriye',
    DE.meydan[0] - 5,
    DE.meydan[1] - 5.5,
    'Biri saklanmış ama şarkı mırıldanıyor.',
    ['sk_kadriye: Saklanmıyorum, oturuyorum. Kimse aramayınca oturmaya dönüştü.', '* Yerinden kalkarken "yerimi kimse kapmasın" dedi, oraya bir taş koydu.'],
  ],
  [
    'sk_idris',
    DE.h1[0] + 2.3,
    DE.h1[1] + 4,
    'Bir gölge esniyor.',
    ['sk_idris: Bulundum mu? Ne güzel! Acıkmıştım zaten.', '* Cebinden yarım gözleme çıkardı. "Bunu saklanırken yemedim," dedi. "Ses çıkarır diye."'],
  ],
  [
    'sk_testi',
    -30.6,
    -11,
    'Şu testi az önce hapşırdı mı?',
    ['* Kocaman testinin kapağı kalktı.', 'sk_testi: Yanlış testi.', '* Kapak kapandı. Bekledin. Kapak yine kalktı. "Tamam, doğru testi," dedi.'],
  ],
];
zincir({
  id: 'ky_sobe',
  grup: 'diyar',
  n: 'Beşinci Çocuk',
  kim: 'Kerim',
  acik: () => fl('k2_derin'),
  duyum: "Derin Şehir'de Kerim gözlerini yummuş, bin yedi yüze kadar saymış.",
  odul: 'Gök Yağı, Gül Lokumu, altı kişilik bir oyun',
  ver: [
    ['gok_yag', 2],
    ['lokum', 4],
  ],
  adim: [
    {
      t: "Derin Şehir'de Kerim ile konuş.",
      sar: ['derin', 'kerim'],
      do: async A => {
        await A.konus(
          'kerim: Ebe oldum. Yüze kadar saydım. Sonra bir yüz daha saydım, çünkü yirmi yediyi atlamışım.',
          'kerim: Dört kişi saklandı. Yunus, Kadriye, İdris, bir de Testi. Testi lakabı. Hep testinin içine saklanıyor, biz de hep başka yere bakıyoruz ayıp olmasın diye.',
          'kerim: Ama bu sefer hiçbirini bulamıyorum! Şehir artık aydınlık ya, daha iyi saklanıyorlar.',
        );
        await A.ask(['Birlikte arayalım!', 'Ben bulurum, sen sobele.']);
        await A.konus('kerim: Görürsen bağırma! Önce ben bulmuş gibi yapacağım. Ebelik onuru var.');
      },
    },
    {
      t: 'Şehirde saklanan dört çocuğu bul.',
      yer: ['derin', DE.manzara[0] + 3, DE.manzara[1], 5],
      do: async (A, F) => {
        await A.gez({
          t: 'Dört çocuk saklanıyor. Kıpırdayan testiye, esneyen gölgeye bak.',
          ust: 'Beşinci Çocuk',
          nokta: SK.map(([w, x, z, ip, L], i) => {
            const n = A.kisi(w, x, z, { ry: i * 2, poz: i === 1 ? 'otur' : null, boy: 0.95 });
            if (w === 'sk_testi') {
              n.a.visible = false;
              A.esya(M.kup(1.3), x, z, { s: 1 });
            }
            return {
              x,
              z,
              r: 2.2,
              t: i === 3 ? 'Testiye bak' : 'Buldum seni!',
              ic: 'goz',
              do: async A => {
                n.a.visible = true;
                if (w === 'sk_testi') n.a.position.x += 0.8;
                A.bak(n, 'ben');
                A.jest(n, 'happy');
                A.kadraj([n, 'ben'], { d: 3.6 });
                await A.konus('* ' + ip, ...L);
                A.sfx('gorev');
              },
            };
          }),
        });
        await A.konus("- Dördü de bulundu! Hepsi koşarak Kerim'in yanına gitti.");
      },
    },
    {
      t: "Kerim'in yanına dön.",
      yer: ['derin', -13.4, -19.6, 4],
      gor: [
        ['sk_yunus', -15.6, -18.4, { ry: 1.5 }],
        ['sk_kadriye', -15.4, -20.4, { ry: 1.2 }],
        ['sk_idris', -14.4, -21.6, { ry: 0.6 }],
        ['sk_testi', -12, -21.4, { ry: -0.5 }],
      ],
      do: async (A, F, N) => {
        const k = A.bul('kerim');
        A.kadraj([k, N[0], N[3], 'ben'], { d: 5 });
        await A.konus(
          'kerim: Dördü de tamam! Ben buldum! Yani... sen buldun, ben sevindim!',
          '* Küçük Testi başını iki yana salladı.',
          'sk_testi: Beş.',
          'kerim: Ne beşi? Dördüz biz.',
        );
        A.music('sessiz');
        await A.konus(
          'sk_testi: Mavi hırkalı kız da saklandı. Sen sayarken o da koştu. Gülüyordu. Ben testiden gördüm.',
          '* Kimse bir şey demedi. Mavi hırkalı kız üç gün önce yukarıdan gelmişti. Adını soran olmamıştı.',
          'kerim: Ama... Oynadığını bize söylemedi ki.',
        );
        const i = await A.sec([
          ['Siz sordunuz mu?', 'akil'],
          ['Hâlâ bulunmayı bekliyordur.', 'sefkat'],
          ['Ne duruyoruz? Koşun!', 'cesaret'],
        ]);
        await A.konus(
          ['* Kerim ayakkabısına baktı. Ayakkabısı da ona baktı.', 'kerim: ...Sabahtan beri mi?', 'kerim: Dağılın! Bu sefer gerçekten arıyoruz!'][i],
          'sk_testi: Aşağıdaki eski deponun oraya koştu. En uzağa.',
        );
      },
    },
    {
      t: 'Şehrin en uzak köşesinde mavi hırkalı kızı bul.',
      kisi: { z: 'derin', who: 'elif', x: DE.g6[0], y: DE.g6[1], ry: 0.4, poz: 'otur' },
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.4 });
        A.music('sessiz');
        await A.konus('* Dizlerini karnına çekmiş, duvarın dibinde oturuyordu. Çok iyi saklanmıştı. Kimse aramadığı için, çok ama çok iyi.', 'elif: ...Bulundum mu?');
        const i = await A.ask(['Bulundun!', 'Kay biraz. Ben de saklanıyorum.']);
        if (i) A.poz('ben', 'otur');
        await A.konus(
          i ? '* Kaydı. Yan yana oturdunuz. Duvar soğuktu ama iki kişiye daha az soğuktu.' : '* Gülümsedi. Kalkmadı. Kalkarsa oyun biterdi.',
          'elif: İlk başta çok güzeldi. "Ne iyi saklandım," diye güldüm. Ağzımı tuttum, ses çıkmasın diye.',
          'elif: Sonra düşündüm. Belki oyunda olduğumu bilmiyorlardır.',
          'elif: Adım Elif. Söylemedim. Biri sorar diye bekledim.',
        );
        await A.konus('* Uzaktan ayak sesleri geldi. Bir sürü ayak sesi. Yer altında on kat fazla duyuluyordu.');
        const L = ['kerim', 'sk_yunus', 'sk_kadriye', 'sk_idris', 'sk_testi'].map((w, k) =>
          A.kisi(w, F.p.x + 1.4 + k * 0.5, F.p.z + 4 + (k % 2) * 0.8, { don: [n.x, n.z] }),
        );
        if (i) A.poz('ben', null);
        await Promise.all(L.map((q, k) => A.yuru(q, n.x + 1.6 - k * 0.85, n.z + 2 + (k % 2) * 0.7, { hiz: 4 })));
        A.kadraj([L[0], n, 'ben'], { d: 5 });
        A.poz(n, null);
        A.jest(L[0], 'lift');
        A.sfx('gorev');
        A.music('ani');
        P.elif.n = 'Elif';
        await A.konus(
          'kerim: SOBE! ELİF! SOBE!',
          'elif: Adımı nereden biliyorsun?',
          'kerim: Burası yankı yapıyor. Fısıldasan bütün şehir duyar. "Adım Elif" dedin ya, ekmekçi bile duydu.',
          'kerim: Bizim bir kuralımız var: En iyi saklanan ebe olur! ...Yani istersen. Şimdi uydurdum zaten.',
          '* Elif ayağa kalktı, hırkasını düzeltti, duvara döndü, gözlerini yumdu.',
          'elif: Kaç kişiyiz?',
          '* Kerim parmaklarını saydı. Bir daha saydı. Bu sefer yirmi yediyi atlayan biri gibi değil.',
          'kerim: Yedi. Yedi kişiyiz.',
          '* Seni de saymıştı.',
        );
      },
    },
  ],
});
const KY = [
  [
    'elif',
    -12,
    -17.4,
    2.4,
    ['Artık hep ben kazanıyorum. Kerim "yavaş saklan" diyor, o nasıl oluyor bilmiyorum.', 'Yeni gelen birini görünce ilk ben soruyorum: "Adın ne?"'],
  ],
  ['sk_testi', -15.4, -21, 0.6, ['Testi değilim bugün, dolabım.', 'Beni burada görmedin.']],
];
for (const [who, x, y, ry, L] of KY)
  kisiEkle('derin', {
    who,
    x,
    z: y,
    ry,
    if: () => fl('ky_sobe'),
    talk: async A => {
      P.elif.n = 'Elif';
      await A.konus(...L.map(s => `${who}: ${s}`));
    },
  });
eklenti({
  kur() {
    P.elif.n = fl('ky_sobe') ? 'Elif' : 'Mavi Hırkalı Kız';
  },
});
sus('derin', 'cetele', -16.4, -18, 'tahta', {
  if: () => fl('ky_sobe'),
  soz: ['* Tebeşirle yedi çizgi çekilmiş. Altında: "OYNAYANLAR. Eksik varsa oyun başlamaz."'],
});

const SON_SATIR = [
  'Işığı hiç görmedi ama seslerden anladı: Herkes evindeydi.',
  'Cebini de hiç diktirmedi.',
  'O yolların üstüne bir şehir kuruldu. Adına Derin Şehir dediler.',
];
zincir({
  id: 'ky_sonsayfa',
  grup: 'diyar',
  n: 'Son Sayfası Uçan Kitap',
  kim: 'Kitapçı Yusuf',
  acik: () => fl('k2_derin'),
  duyum: "Derin Şehir'in okuma odasında çocuklar bir masalın sonunu bekliyor.",
  odul: 'Bilge Cevizi, Gök Yağı, kitapta bir imza',
  ver: [
    ['ceviz', 3],
    ['gok_yag', 1],
  ],
  adim: [
    {
      t: "Derin Şehir'deki Okuma Odası'nda Kitapçı Yusuf ile konuş.",
      sar: ['o_okuma', 'yusufe'],
      hedef: () => kapi('o_okuma'),
      do: async A => {
        await A.konus(
          'yusufe: Şu kitaba bak. "Işığı Cebinde Taşıyan Köstebek". Elli sayfa masal, elli birincisi bembeyaz. Sis gitti, yazı dönmedi.',
          'yusufe: Çocuklar soruyor: "Sonra ne oldu?" Kırk yıllık kitapçıyım, ilk defa "bilmiyorum" diyorum.',
          'yusufe: Bu şehirde o masalla büyümüş üç kişi var. Sucu Halil, Bakkal Selime, Aşçı Fatma. Kulaklarında bir şey kalmıştır belki.',
          '* Kitabı kapattı ama parmağını son sayfada bıraktı. Kaybolmasın diye.',
        );
      },
    },
    {
      t: "Masalın sonunu Sucu Halil'e sor.",
      sar: ['derin', 'halil'],
      do: async A =>
        A.konus(
          'halil: Köstebek mi? Ah! Güneşten bir parça bulur, cebine koyar. Ama cebi delinir!',
          'halil: Nereye gitse arkasında ince bir ışık yolu kalır. Benim testi damlayınca hep onu hatırlarım. "Halil," derim, "sen de köstebeksin."',
          'halil: Sonunu mu? Orasını Selime bilir. Yanlış bilir ama bilir.',
        ),
    },
    {
      t: "Masalın sonunu Bakkal Selime'ye sor.",
      sar: ['derin', 'selime'],
      do: async A =>
        A.konus(
          'selime: Halil sana "cebi delindi" dedi, değil mi? Yanlış! Cebi delinmez. Kendisi DELER! Bile bile! Paylaşmak için!',
          'selime: Kırk yıldır bu yüzden kavga ederiz. Her sabah suyumu getirir, "delindi" der. Ben "deldi" derim. Öyle uyanırım.',
          "selime: Sonu mu? Ben hep o kavgaya takıldım, sonunu dinlememişim. Fatma'nın annesi çok güzel anlatırdı.",
        ),
    },
    {
      t: "Ortak Mutfak'ta Aşçı Fatma ile konuş.",
      sar: ['o_mutfak', 'fatma'],
      hedef: () => kapi('o_mutfak'),
      do: async A => {
        A.music('sessiz');
        await A.konus(
          'fatma: Annem o masalı hep çorba karıştırırken anlatırdı. Çorba olunca masal yarım kalırdı. Biz de "çorba geç olsun" diye dua ederdik.',
          'fatma: Ama bir kere çorba taştı. Annem ocağı söndürdü, geldi, oturdu, sonuna kadar anlattı.',
          '* Kepçeyi bıraktı.',
          'fatma: Köstebekler görmez ya... Meğer o da görmüyormuş. Işığı cebinde taşıyor ama kendisi hiç görmüyormuş.',
          'fatma: "Peki neden taşıyormuş anne?" dedim. "Başkaları görsün diye," dedi. Sonra gitti, taşan çorbayı sildi.',
        );
      },
    },
    {
      t: "Duyduklarını Okuma Odası'nda Yusuf'a anlat.",
      sar: ['o_okuma', 'yusufe'],
      hedef: () => kapi('o_okuma'),
      do: async (A, F, n) => {
        await A.konus('yusufe: Üçü de mi hatırladı? Dur, dur. Kalemim. Gözlüğüm. Gözlüğüm gözümdeymiş. Söyle!');
        await A.sirala({
          baslik: 'Elli birinci sayfa',
          ipucu: 'Masalın sonunu sırasına koy.',
          parca: [
            'Köstebek ışığı cebine koydu.',
            'Cebinde küçük bir delik vardı.',
            'Geçtiği her yol aydınlandı.',
            'Kendisi ışığı hiç görmedi,',
            'ama herkes evini buldu.',
          ],
        });
        await A.konus('yusufe: "...ama herkes evini buldu." Bir satır daha lazım. Masal böyle bitmez, nefes ister. Onu sen söyle.');
        S.son_satir = await A.ask(SON_SATIR);
        A.sfx('isilti');
        await A.konus(
          `* Yusuf yazdı. Sesli sesli, harf harf: "${SON_SATIR[S.son_satir]}"`,
          'yusufe: Altına da adını yazıyorum. {ad}. Ve bir dipnot: "Cebin delindiği mi, delindirildiği mi, Halil ile Selime arasında tartışmalıdır."',
          '* Kitabı kapattı. Bu sefer parmağını arasında bırakmadı.',
          'yusufe: Kırk yıldır kitap saklarım. İlk defa birinin sonunu saklıyorum.',
        );
        A.jest(n, 'happy');
      },
    },
  ],
});
esyaEkle('o_okuma', {
  id: 'kostebek',
  x: 1.9,
  z: 1.2,
  r: 1.5,
  t: 'Oku',
  ic: 'kitap',
  esya: 'defter',
  ne: ['#3f8f6a'],
  dy: 0.02,
  s: 1.5,
  if: () => fl('ky_sonsayfa'),
  do: async A =>
    A.konus(
      '* "Işığı Cebinde Taşıyan Köstebek", elli birinci sayfa.',
      `* "...ama herkes evini buldu. ${SON_SATIR[S.son_satir || 0]}"`,
      '* Altında {ad} yazıyor. Kenarına bir çocuk köstebek çizmiş. Cebinden güneş damlıyor.',
    ),
});

const ZK = [DE.h2[0], DE.h2[1] - 1.6];
let zk_, sd_;
/** Zehra Teyze'nin kapısı: taş cephe, yeşil kapı, temiz eşik */
const zehraKapi = () =>
  (zk_ =
    zk_ ||
    new Geo()
      .box(0, 0, -0.3, 2.5, 2.7, 0.6, '#dba877', { top: '#ecc294' })
      .box(0, 2.6, -0.28, 2.8, 0.22, 0.8, '#c98f5e')
      .box(0, 0, 0.02, 1.32, 2.12, 0.08, '#b98256')
      .box(0, 0, 0.07, 1.08, 1.98, 0.07, '#5f9a82')
      .box(0, 0, 0.11, 0.04, 1.98, 0.04, '#4a7d69')
      .blob(0.2, 1.02, 0.15, 0.06, '#e8c25a', { seg: 7, rows: 5, am: 0 })
      .box(0, 2.18, 0.05, 0.86, 0.26, 0.06, '#fff0d2')
      .box(0, 0, 0.5, 1.7, 0.1, 0.7, '#efd2a6'));
/** kıpkırmızı sardunya */
const sardunya = () => {
  if (sd_) return sd_;
  const g = new Geo().cyl(0, 0, 0, 0.2, 0.28, 0.36, 12, '#c8623f').cyl(0, 0.33, 0, 0.3, 0.3, 0.06, 12, '#d97a52');
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      r = i ? 0.22 : 0;
    g.blob(Math.sin(a) * r, 0.52 + (i % 3) * 0.07, Math.cos(a) * r, [0.15, 0.1, 0.15], i % 2 ? '#4f9a4a' : '#62b055', { seg: 6, rows: 4 });
  }
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + 0.3,
      r = i ? 0.24 : 0,
      y = 0.78 + (i % 3) * 0.09;
    g.blob(Math.sin(a) * r, y, Math.cos(a) * r, 0.105, i % 2 ? '#e8343a' : '#ff5a4a', { seg: 7, rows: 5, am: 0.12 });
  }
  return (sd_ = g);
};
esyaEkle('derin', { id: 'zehra_kapi', x: ZK[0], z: ZK[1], r: 0.05, t: 'Bak', esya: zehraKapi(), kati: 0.9, if: () => fl('k2_derin'), do() {} });
zincir({
  id: 'ky_yuz',
  grup: 'diyar',
  n: 'Yüzüncü Kapı',
  kim: 'Sucu Halil',
  acik: () => fl('ky_sonsayfa'),
  duyum: "Derin Şehir'de Sucu Halil kuyunun başında tek ayak üstünde duruyor.",
  odul: 'Gök Yağı, Altın Yağ, yüz kere eline sağlık',
  ver: [
    ['gok_yag', 2],
    ['altin_yag', 3],
  ],
  adim: [
    {
      t: 'Kuyunun başında Sucu Halil ile konuş.',
      sar: ['derin', 'halil'],
      do: async A =>
        A.konus(
          'halil: Ayağımı burktum. Yüz kapı su bekler, ayak bir tane. Yani iki tane de, biri bugün izinli.',
          'halil: Doksan dördünü komşular taşıdı. Altı kapı kaldı. Beşi kolay.',
          'halil: Altıncısını... görünce anlarsın. Oraya da mutlaka götür. Ses gelmezse şaşırma.',
          '* Altı küçük testi verdi. Altısı da ağzına kadar doluydu. Dökmeden yürüyünce insan ister istemez efendileşiyor.',
        ),
    },
    {
      t: 'Beş kapıya su bırak.',
      topla: {
        yer: [
          ['derin', -22, -14.4],
          ['derin', DE.meydan[0] + 3, DE.meydan[1] + 2.4],
          ['derin', -6, -20],
          ['derin', DE.g1[0], DE.g1[1]],
          ['derin', DE.h1[0] + 2.3, DE.h1[1] + 4],
        ],
        t: 'Suyu bırak',
        ic: 'damla',
        esya: M.kup(0.7, '#d98a5a'),
        isik: '#8fd8ff',
        isikB: 0.8,
        soz: [
          '* "Eline sağlık!" dedi içeriden bir ses. Kapı aralandı, bir el çıktı, avcuna iki kuru kayısı bıraktı, geri girdi.',
          '* "Halil nerede? Ayağı mı? Dur!" Kapı kapandı, açıldı. Artık elinde su değil, sıcak bir lapa vardı. "Üstüne sarsın. İçmesin!"',
          '* Kapıyı bir kedi açtı. Nasıl yaptığını sormadın. O da söylemedi.',
          '* "Eline sağlık yavrum. Sen kimlerdensin?" Anlatmaya başladın. Beş dakika sonra akraba çıktınız.',
          '* Kapının altından bir kâğıt uzandı: "Bebek uyuyor. ELİNE SAĞLIK (fısıltıyla)."',
        ],
      },
      do: async A => A.konus('* Beş kapı, beş "eline sağlık". Kollarının yorgunluğu gerçekten gitmişti. Bir testi kaldı.'),
    },
    {
      t: 'Altıncı testiyi şehrin batı ucundaki sessiz kapıya götür.',
      esya: { z: 'derin', x: ZK[0] + 1.15, y: ZK[1] + 0.75, t: 'Kapıyı çal', ic: 'el', esya: sardunya(), s: 1.1, r: 2.2, isik: '#ffb0a0', isikB: 0.5 },
      do: async (A, F) => {
        koy(F, ZK[0] - 0.2, ZK[1] + 1.5, Math.PI);
        A.kam([ZK[0] + 2.4, ZK[1] + 4.2, 1.9], [ZK[0] + 0.1, ZK[1], 1.05]);
        A.music('sessiz');
        A.sfx('tik');
        await A.konus(
          '* Kapıya vurdun. Ses gelmedi.',
          '* Bir daha vurdun. Kapının üstünde solmuş bir ad: "Zehra". Kapı kilitliydi, ama eşiği tertemizdi.',
          '* Eşiğin yanında kocaman bir sardunya duruyordu. Yerin yedi kat altında, kıpkırmızı.',
        );
        const i = await A.ask(['Suyu sardunyaya dök.', 'Testiyi eşiğe bırak.']);
        A.sfx('su');
        await A.konus(
          i
            ? '* Testiyi eşiğe bıraktın. Sardunyanın bir yaprağı testiye doğru eğikti. Anladın. Suyu ona verdin.'
            : '* Suyu ağır ağır döktün. Toprak hemen içti. Alışkın bir toprak gibi.',
          '* Yapraklardan biri kıpırdadı. Buralarda rüzgâr olmaz.',
        );
      },
    },
    {
      t: "Halil'e dön.",
      sar: ['derin', 'halil'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.4 });
        await A.konus(
          'halil: Gördün demek.',
          'halil: Zehra Teyze iki kış önce göçtü. Yirmi yıl her sabah o kapıyı açtı, "Halil, bugün ne kadar güzelsin," dedi. Bana! Şu burna bak.',
          'halil: O kapıyı atlasam doksan dokuz kalır. Kimse fark etmez. Ben ederim.',
          'halil: Sardunya da o gün bugündür açıyor. Kışın bile. Kim kime su veriyor, karıştırdım artık.',
        );
        const i = await A.ask(['Yarın birlikte gidelim.', 'Halil Ağabey, bugün ne kadar güzelsin.']);
        A.jest(n, i ? 'hurt' : 'happy');
        await A.konus(
          i
            ? '* Halil arkasını döndü. Kuyuya uzun uzun baktı. "Suya bir şey kaçtı galiba," dedi. Suya değil, gözüne kaçmıştı.'
            : 'halil: Olur. Sen sağ testiyi al, ben sol ayağı. İkimizden bir sucu çıkar.',
          'halil: Yüz kapı tamam. Eline sağlık {ad}. Bunu da ben diyeyim, yüz bir olsun.',
        );
      },
    },
  ],
});
sus('derin', 'zehra', ZK[0] + 1.15, ZK[1] + 0.75, sardunya(), {
  s: 1.25,
  t: 'Su ver',
  ic: 'damla',
  if: () => fl('ky_yuz'),
  soz: ['* Sardunyaya biraz su verdin. "Bugün ne kadar güzelsin," dedin. Kimse duymadı. Bir çiçek daha açmış.'],
});

// ================================================================ BULUT YAYLASI
zincir({
  id: 'ky_bulut',
  grup: 'diyar',
  n: 'Yirmi Üç Bulut',
  kim: 'Çoban Mustafa',
  acik: () => fl('k2_yayla_a'),
  duyum: "Bulut Yaylası'nda Çoban Mustafa sürüyü beşinci kez sayıyor.",
  odul: 'Gök Yağı, Bilge Cevizi, yirmi dördüncü bulut',
  ver: [
    ['gok_yag', 2],
    ['ceviz', 1],
  ],
  adim: [
    {
      t: "Bulut Yaylası'nda Çoban Mustafa ile konuş.",
      sar: ['yayla', 'mustafa'],
      do: async A => {
        await A.konus('mustafa: Dur, konuşma! ...yirmi bir, yirmi iki. Yirmi iki! Yine yirmi iki! Dün yirmi üçtü bunlar!', 'mustafa: Bulut kayıp.');
        const i = await A.ask(['Hangi Bulut?', 'Hepsinin adı Bulut değil mi?']);
        await A.konus(
          i ? 'mustafa: Evet. Ama kayıp olan BULUT.' : 'mustafa: Bulut işte! Öbürleri de Bulut, ama bu... Nasıl anlatayım. Bu BULUT.',
          'mustafa: Kendi başına gezer, kimseye bakmaz, bir tek ben üşüyünce gelir yanıma oturur. Çanı çatlaktır. "Tın" demez, "tank" der.',
          'mustafa: Benim kulak çana alıştı, hepsini aynı duyuyor. Sen bir dinle etrafı.',
        );
      },
    },
    {
      t: 'Yayladaki çan seslerini takip et. Bulut\'un çanı "tank" der.',
      topla: {
        yer: [
          ['yayla', YA.g1[0], YA.g1[1]],
          ['yayla', YA.g2[0], YA.g2[1]],
          ['yayla', YA.h2[0] + 4.4, YA.h2[1] - 1.2],
        ],
        t: 'Sese bak',
        ic: 'nota',
        esya: 'iz',
        ne: ['#fff2c0'],
        isik: '#fff2c0',
        soz: [
          '* "Tın." Çalının arkasından bir keçi çıktı. Boynunda çan, ağzında birinin tek çorabı. Seni görmezden geldi, işi vardı.',
          '* "Tın tın tın!" Küçük bir çocuk çan sallıyordu. "Ben koyunum," dedi. "Ama kayıp değilim, annem nerede olduğumu biliyor."',
          '* "Tın... tın..." Eski bir çit kapısına asılmış bir çan. Rüzgâr çalıyor, kimse açmıyor.',
        ],
      },
      do: async A => {
        await A.konus(
          '* Üçü de "tın" dedi. Tam dönüyordun ki...',
          '* "...tank."',
          '* Vadinin yamacından, sisin toplandığı çukurdan. "Tank." Bir de çok ince, çok yeni bir ses daha.',
        );
      },
    },
    {
      t: 'Yamaçtaki çukura in. Ses oradan geliyor!',
      yer: ['yayla', YA.h3[0], YA.h3[1], 4],
      do: async (A, F) => {
        const [x, z] = YA.h3,
          a = hayvan(F.W, 'koyun', x + 0.6, z - 1, { c: '#fbf6ea', ry: 0.5, col: 0 }),
          b = hayvan(F.W, 'koyun', x - 0.5, z - 0.4, { c: '#fffaf0', ry: 0.9, s: 0.42, col: 0 });
        A.kam([x - 1.4, z + 2.6, 1.3], [x + 0.1, z - 0.7, 0.4]);
        A.music('ani');
        await A.konus(
          '* Bulut çukurda yatıyordu. Yaralı değildi. Yanında ıslak, minicik, ayakları daha kendine ait olmayan bir şey vardı.',
          '* Kuzu kalktı. Düştü. Kalktı. Sana baktı, "me" demeye çalıştı, hapşırdı.',
        );
        const m = A.kisi('mustafa', x + 4, z + 3.4, { don: [x, z] });
        await A.yuru(m, x + 1.9, z + 0.5, { hiz: 3.4 });
        A.kadraj([m, 'ben'], { d: 4.4 });
        await A.konus(
          'mustafa: BULUT! Deli kız! Dün gece... Demek ondan. Kaybolmamış. Saklanmış. Doğuracak sakin yer aramış.',
          '* Mustafa ceketini çıkardı, kuzuya sardı. Kendi gömlekle kaldı. Yaylanın soğuğu ona bir şey demedi.',
          'mustafa: Yirmi dört oldular. Yirmi dört! Baştan mı sayacağım ben şimdi?',
          'mustafa: Sen buldun, adını sen koy.',
        );
        const L = ['Duman', 'Pamuk', 'Tank', 'Bulut'],
          i = await A.ask(L);
        S.kuzu = L[i];
        A.sfx('isilti');
        await A.konus(
          i === 3
            ? 'mustafa: İşte bu! Yaylanın kuralını öğrenmişsin! Bak nasıl da benziyor adına!'
            : `mustafa: ${L[i]}... Güzel. ${L[i]} Bulut. Soyadı Bulut olsun, ailesi belli olsun.`,
          '* Kuzu bir daha hapşırdı. Kabul etmişti.',
        );
        await A.perde(1);
        a.parent?.remove(a);
        b.parent?.remove(b);
        A.sil(m);
        await A.perde(0);
      },
    },
    {
      t: 'Sürünün yanında Çoban Mustafa ile konuş.',
      sar: ['yayla', 'mustafa'],
      do: async A =>
        A.konus(
          `mustafa: ${S.kuzu || 'Bulut'} daha ilk günden çana göz dikti. Annesinin çatlak çanını istiyor, yenisini beğenmiyor.`,
          'mustafa: Çocukken ben de saymayı böyle öğrendim. Babam "kaç oldular" derdi. Eksik çıkınca kızmazdı. Şapkasını alır, giderdi. Bulmadan da dönmezdi.',
          'mustafa: Çobanlık saymak değilmiş aslında. Eksiği merak etmekmiş.',
        ),
    },
  ],
});
CANLI.push([
  'yayla',
  () => fl('ky_bulut'),
  W => {
    hayvan(W, 'koyun', -32.2, 3.4, { c: '#fbf6ea', ry: 1.2 });
    hayvan(W, 'koyun', -31.4, 2.4, { c: '#fffaf0', ry: 0.4, s: 0.45, gez: 0.5 });
  },
]);
esyaEkle('yayla', {
  id: 'kuzu_sev',
  x: -31.6,
  z: 2.6,
  r: 1.8,
  t: 'Sev',
  ic: 'el',
  if: () => fl('ky_bulut'),
  do: async A => A.konus(`* ${S.kuzu || 'Bulut'} avcunu yaladı, sonra kolunun yenini yemeye başladı.`, '* Annesi "tank" dedi. Bıraktı.'),
});

zincir({
  id: 'ky_alt',
  grup: 'diyar',
  n: 'Bulutun Altı',
  kim: 'Nazlı',
  acik: () => fl('f_yayla'),
  duyum: "Bulut Yaylası'nda Nazlı aşağıya kâğıt atıyor.",
  odul: 'Gök Yağı, Gül Lokumu, geceleri göz kırpan bir bulut',
  ver: [
    ['gok_yag', 2],
    ['lokum', 3],
  ],
  adim: [
    {
      t: "Bulut Yaylası'nda Nazlı ile konuş.",
      sar: ['yayla', 'nazli'],
      do: async A => {
        await A.konus('nazli: Sana gizli bir şey soracağım. Bulutun altında biri var mı?');
        const i = await A.ask(['Var tabii!', 'Sence?']);
        await A.konus(
          i ? 'nazli: Bence var. Ama emin değilim.' : 'nazli: Dedem de "var" diyor. Ama dedem tavukların rüya gördüğünü de söylüyor.',
          'nazli: Ben her gün aşağı bir not atıyorum. Kırk üç gün oldu. Hiç cevap gelmedi.',
          'nazli: Ya kimse yok, ya da kırk üç kere ayıp ettiler.',
          'nazli: Sen iniyorsun ya. Bak bakalım, düşmüş mü bir yere? Ak Doruk tam altımızda. Dedem öyle diyor. Tavukları da o söyledi ama.',
        );
      },
    },
    {
      t: "Ak Doruk'ta Ayaz'a gökten kâğıt düşüp düşmediğini sor.",
      sar: ['doruk', 'ayaz'],
      do: async A => {
        await A.konus(
          'ayaz: Kâğıt mı? ...Bekle.',
          '* Ayaz kulübeye girdi. Tahta bir kutuyla çıktı. İçi ağzına kadar kâğıttı. Her biri kurutulmuş, düzeltilmiş, sıraya konmuştu.',
          'ayaz: Karla birlikte yağıyorlar. Kırk iki tane. İlkini martı düşürdü sandım.',
          '* En üstteki: "Merhaba. Burada hava güzel. Orada?"',
          '* Altındaki: "Bugün aşağı su döktüm. Islandıysan özür dilerim."',
          '* Onun altındaki: "Ben Nazlı. Yedi yaşındayım. Sen kaçsın?"',
        );
        await A.ask(['Neden cevap yazmadın?', 'Hepsini saklamışsın.']);
        await A.konus(
          'ayaz: Yazdım. Kırk iki tane.',
          '* Kutunun altından bir deste daha çıkardı.',
          'ayaz: Ama yukarı düşmüyorlar. Denedim. Kar topuna sardım, uçurtmaya bağladım. Hep geri geldiler. Biri başıma geldi.',
          'ayaz: Sen çıkıyorsun ya. Götürür müsün? ...Yüzünü görürsen, nasıl sevindiğini bana anlatma. Yok, anlat.',
        );
      },
    },
    {
      t: "Ayaz'ın kırk iki cevabını Nazlı'ya götür.",
      sar: ['yayla', 'nazli'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.4 });
        A.jest(n, 'scared');
        await A.konus(
          'nazli: Bunlar ne? ...CEVAP MI? HEPSİ Mİ?',
          '* Çimene oturdu, desteyi dizine koydu. Okumayı yeni öğrenmişti. Harf harf, sesli sesli okudu.',
          '* "Islandım. Sorun değil. Burası zaten kar."',
          '* "Ben Ayaz. Senden büyüğüm. Kaç olduğumu söylemem, kendimi küçük hissediyorum."',
          '* "Bugün notun gelmedi. Merak ettim. Akşam geldi. Merak etmedim."',
        );
        A.jest(n, 'happy');
        await A.konus(
          'nazli: Var! Birisi var! Ve beni merak etmiş! ...Ama bunlar kırk iki. Ben kırk üç gün dedim.',
          '* Cebinden buruşuk bir kâğıt çıkardı. Kırk üçüncü. Atmamıştı. Üstünde "Cevap gelmezse artık yazmayacağım" yazıyordu.',
          '* Kâğıdı dizinde düzeltti. Arkasını çevirdi. Kocaman harflerle yazdı: "GELDİ."',
          'nazli: Bunu yarın atarım. Ama bu gece ışıkla selam verelim! Manzara yerinden! Işık kâğıttan hızlı düşer!',
        );
      },
    },
    {
      t: 'Gece olunca Nazlı ile manzara yerinde buluş, aşağıya ışıkla selam verin.',
      kisi: { z: 'yayla', who: 'nazli', x: YA.manzara[0], y: YA.manzara[1], ry: 0.9, tut: 'lamp' },
      gece: 1,
      do: async (A, F, n) => {
        const [x, z] = YA.manzara;
        A.kadraj([n, 'ben'], { d: 4.6 });
        await A.konus('nazli: Nasıl yapacağız? Bir kere yakarsak "merhaba". İki kere yakarsak... o da "merhaba". Üç kere yakalım, duymadıysa diye.');
        for (let i = 0; i < 3; i++) {
          await A.halka([x + 0.8, z + 0.8, 1.5], '#ffe9a8', 1 - i * 0.1);
          A.sfx('fener');
          A.parla(x + 0.8, z + 0.8, { h: 1.6, n: 14 });
          await A.es(0.3);
        }
        A.music('sessiz');
        await A.konus('* Aşağıda bulut denizi, ay ışığında kıpırdamadan duruyordu.', '* Beklediniz.', 'nazli: ...Uyumuştur belki. Geç oldu. Büyükler erken...');
        const c = F.camFix?.p,
          yon = c ? Math.atan2(x - c.x, z - c.z) : 0.8;
        for (let i = 0; i < 3; i++) {
          const g = A.isikNokta([x + Math.sin(yon) * 16, z + Math.cos(yon) * 16, F.W.height(x, z) - 1.5], '#9fdcff', 7);
          A.sfx('nota' + i);
          await A.es(0.8);
          (g?.kalk || g?.userData?.kalk)?.();
          await A.es(0.4);
        }
        A.jest(n, 'lift');
        A.music('ani');
        await A.konus(
          '* Bulutun içinde soluk mavi bir ışık. Bir. İki. Üç.',
          'nazli: ...',
          'nazli: Var.',
          'nazli: VAR! VAAAR!',
          '* Sesi buluttan aşağı düştü. Bir yerlerde, çok aşağıda, birinin çayı elinde kaldı ve güldü.',
          'nazli: Yarın ilk işim ne biliyor musun? Dedeme gidip tavukları soracağım.',
        );
      },
    },
  ],
});
sus('yayla', 'nazli_isik', YA.manzara[0] + 0.9, YA.manzara[1] + 0.9, 'elfener', {
  if: () => fl('ky_alt'),
  soz: () => [
    (S.saat ?? 12) >= 18.5 || (S.saat ?? 12) < 5
      ? '* Feneri üç kere kapatıp açtın. Aşağıdan üç mavi ışık cevap verdi. Bu saatte bile.'
      : '* Yanında bir kutu var: "GELEN: 58, GİDEN: 59. Bir tane borcu var."',
  ],
});

// ================================================================ KAF DAĞI
zincir({
  id: 'ky_yesil',
  grup: 'diyar',
  n: 'Tutmayan Yeşil',
  kim: 'Ressam Suna',
  acik: () => fl('k2_kaf_a'),
  duyum: "Kaf Dağı'nda Ressam Suna dokuzuncu kez aynı yeşili karıştırıyor.",
  odul: 'Gök Yağı, Bilge Cevizi, bitmiş bir resim',
  ver: [
    ['gok_yag', 2],
    ['ceviz', 2],
  ],
  adim: [
    {
      t: "Kaf Dağı'nda Ressam Suna ile konuş.",
      sar: ['kaf', 'suna'],
      do: async A => {
        await A.konus(
          'suna: Dokuzuncu yeşil. Bunun adı "çürük elma" oldu. Sekizincisi "hasta kurbağa"ydı.',
          'suna: Dağa bakıyorum, elim başka bir yeri boyuyor.',
          "* Tuvale baktın. Dağ güzeldi. Ama başka bir dağdı. Eteğinde küçük bir ev vardı. Kaf'ta öyle bir ev yoktu.",
        );
        await A.ask(['Bu ev kimin?', 'Evi güzel çizmişsin.']);
        await A.konus(
          'suna: Ev mi? Hangi ev? Ben ev çizmedim ki.',
          '* Baktı. Uzun baktı. Fırçasını kulağının arkasına koydu. Yanağı da yeşil oldu.',
          'suna: ...Bana taş lazım. Bu dağın yeşili taşların altında saklanır. Üç ayrı yerden üç taş getir. Bu sefer gözüme değil, taşa inanacağım.',
        );
      },
    },
    {
      t: "Kaf Dağı'ndan üç yeşil renk taşı getir.",
      topla: {
        yer: [
          ['kaf', KA.h2[0] + 1.2, KA.h2[1] - 4.4],
          ['kaf', KA.h6[0] - 2.3, KA.h6[1] + 4],
          ['kaf', KA.g3[0] + 1, KA.g3[1] - 5],
        ],
        t: 'Taşı al',
        ic: 'tas',
        esya: 'rtas',
        ne: [['#5f9a4a'], ['#9fd86a'], ['#3f8a7a']],
        isik: '#9ff5cf',
        soz: [
          '* Yosun yeşili. Avcuna alınca ıslak taş kokusu geldi. Bir de kovanın kuyuya çarpma sesi. Kovayı kim atmıştı?',
          '* Soğan yeşili. Nedense karnın acıktı. Taze ekmek düşündün. Sen değil de taş düşünmüştü sanki.',
          '* Kapı yeşili. Boyası kabarmış, kenarı çok tutulmuş, eski bir kapının yeşili. Taş biraz da sıcaktı.',
        ],
      },
      do: async A => A.konus('- Üç yeşil tamam. Suna bekliyor.'),
    },
    {
      t: "Taşları Suna'ya götür.",
      sar: ['kaf', 'suna'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.6 });
        await A.konus(
          'suna: Ver bakayım. ...Islak taş. Bizim avludaki kuyu böyle kokardı.',
          'suna: Bu karnımı acıktırdı. Anneannem tarladan soğan koparır, ekmeğin arasına koyardı. Yıkamadan. "Toprak ayıp değil," derdi.',
          'suna: Bu da...',
          '* Üçüncü taşı tutmadı. Sadece baktı.',
        );
        await A.esle({
          baslik: 'Yeşiller nereden?',
          ipucu: 'Her yeşili geldiği yere götür.',
          sol: ['Yosun yeşili', 'Soğan yeşili', 'Kabarmış yeşil'],
          sag: ['Avludaki kuyu', 'Anneannenin tarlası', 'Evin kapısı'],
        });
        A.music('sessiz');
        await A.konus(
          "suna: Ben Kaf'ı boyamıyormuşum. On bir yıldır, nereye gitsem, evi boyuyormuşum.",
          'suna: Kızgın çıktım o kapıdan. "Ressamlık iş mi," dediler. Kapıyı bir çarptım, boyası kabardı. Ses hâlâ kulağımda.',
        );
        const i = await A.sec([
          ['Belki kapıyı hiç boyamamışlardır. Sen dönünce tanı diye.', 'sefkat'],
          ['Git, bu sefer yavaş aç.', 'cesaret'],
          ['Önce resmi yolla. Resim kapıyı senden önce çalsın.', 'akil'],
        ]);
        await A.konus(
          [
            'suna: ...Bunu düşünmemiştim. On bir yıl düşünmemişim.',
            'suna: Yavaş. Evet. En zoru o. Çarpmak kolaydı.',
            'suna: Resim benden cesurdur. O gitsin, ben arkasından bakarım.',
          ][i],
          '* Suna bir solukta karıştırdı: yosun, soğan, kapı. Fırçayı vurdu.',
        );
        A.sfx('isilti');
        A.jest(n, 'happy');
        await A.konus(
          "* Oldu. Onuncu yeşil. Dağ hem Kaf'tı, hem başka bir dağdı. Eteğindeki evin kapısı aralıktı.",
          'suna: Bunun adını buldum. "Az kaldı" yeşili.',
          'suna: Bunun bir küçüğünü eve yolluyorum. Bakalım cevap gelir mi. Gelmezse de... artık nereye baktığımı biliyorum.',
        );
      },
    },
  ],
});
sus('kaf', 'suna_resim', 28.6, -4.2, M.tablo(1), {
  dy: 0.9,
  ry: 2.2,
  s: 1.3,
  if: () => fl('ky_yesil'),
  soz: ['* "Az Kaldı". Bir dağ, bir ev, aralık bir kapı. Kapının önünde minicik biri var. Elinde fener. Sana benziyor.'],
});

zincir({
  id: 'ky_avci',
  grup: 'diyar',
  n: "Masal Avcısı'nın Masalı",
  kim: 'Masal Avcısı Haydar',
  acik: () => fl('k2_kaf'),
  duyum: "Kaf Dağı'nda Haydar'ın dili tutulmuş. Kırk yıldır ilk kez.",
  odul: 'Bilge Cevizi, Gök Yağı, dört yüz on üçüncü masal',
  ver: [
    ['ceviz', 3],
    ['gok_yag', 2],
  ],
  adim: [
    {
      t: "Kaf Dağı'nda Masal Avcısı Haydar ile konuş.",
      sar: ['kaf', 'haydar'],
      do: async A => {
        await A.konus(
          'haydar: Dört yüz on iki masal topladım. Hepsi heybemde. Dün gece şu taş çocuklar dile geldi, "bir tane de sen anlat" dediler.',
          'haydar: Ağzımı açtım. Dört yüz on iki masal, hepsi başkasının. Kendiminki yok.',
          'haydar: Kırk yıl yol yürümüş adamın kendi masalı olmaz mı? Olmazmış.',
        );
        await A.ask(['Yola neden çıkmıştın?', 'Bir yerde düşürmüş olmayasın?']);
        await A.konus(
          'haydar: ...Hatırlamıyorum. Bu gölün kıyısından ilk geçtiğimde yüküm ağır gelmişti, üç şey bırakmıştım. Ne olduğunu da hatırlamıyorum.',
          'haydar: Belki masal onlarda kalmıştır. Sen bakar mısın? Ben... bakmaya çekiniyorum.',
        );
      },
    },
    {
      t: "Haydar'ın yıllar önce göl çevresine bıraktığı üç eşyayı bul.",
      topla: {
        yer: [
          ['kaf', -18, 34],
          ['kaf', KA.h1[0] + 6.1, KA.h1[1] - 3.5],
          ['kaf', KA.zanaat[0], KA.zanaat[1]],
        ],
        t: 'Bak',
        ic: 'el',
        esya: ['terlik', 'duduk', 'bohca'],
        ne: [[0, '#4a8fd9'], [], ['#c8504a']],
        isik: '#ffe9a8',
        isikB: 0.6,
        soz: [
          '* Bir çift küçük çarık. Tabanı delik. İçinde katlanmış bir kâğıt: "Haydar, bir numara büyük aldım. Yolda ayağın büyür. Annen."',
          '* Küçük bir düdük. Üstünde diş izleri var. Çok küçük dişler. Yola çıktığında süt dişleri dururmuş daha.',
          '* Bir bohça. İçinde taş gibi olmuş bir kurabiye ve bir not: "Sonunu bulursan bana da anlat."',
        ],
      },
      do: async A => A.konus('* Üç eşyayı yan yana koydun. Yıllar geçmişti ama üçü de aynı evi kokuyordu.'),
    },
    {
      t: "Bulduklarını Haydar'a götür.",
      sar: ['kaf', 'haydar'],
      do: async (A, F, n) => {
        A.kadraj([n, 'ben'], { d: 3.4 });
        A.music('sessiz');
        await A.konus(
          '* Haydar çarıkları eline aldı. Avcuna sığdılar. Uzun zaman bir şey demedi. Dört yüz on iki masal bilen adam, bir cümle bulamadı.',
          'haydar: Dur. Geliyor. Bozma. Yardım et, sıraya koyalım, kaçmasın.',
        );
        await A.sirala({
          baslik: 'Dört yüz on üçüncü masal',
          ipucu: "Haydar'ın masalını sırasına koy.",
          parca: [
            'Bir varmış, bir Haydar varmış.',
            'Annesi her gece masal anlatırmış,',
            'ama Haydar sonuna gelmeden uyurmuş.',
            'Bir sabah masalların sonunu aramaya çıkmış',
            've kırk yıl dönmemiş.',
          ],
        });
        await A.konus(
          'haydar: ...Sonları arıyormuşum. Çünkü hep uyumuşum.',
          '* Güldü. Gülmesi bir yerinde takıldı.',
          'haydar: Annem her gece, uyuyan bir çocuğa, sonuna kadar anlatmış. Sonu duyan olmamış. Yine de anlatmış.',
        );
        const i = await A.sec([
          ['Uyuduysan masal işe yaramış.', 'sefkat'],
          ['O zaman sonunu sen anlat!', 'cesaret'],
          ['Belki de sonu buydu: Çocuk uyudu.', 'akil'],
        ]);
        await A.konus(
          [
            'haydar: ...Kırk yıl masal ararım, bunu bana ilk sen söyledin.',
            'haydar: Anlatırım. Bu gece. O taş çocuklara.',
            'haydar: Çocuk uyudu. Ve herkes... Ah. Ah be anne.',
          ][i],
          'haydar: Gece olsun, ayna gölün başına gel. Dört yüz on üçüncüyü anlatacağım. Biri uyanık kalmalı, sonunu duysun diye.',
        );
      },
    },
    {
      t: "Gece olunca Haydar'ın masalını dinle.",
      kisi: { z: 'kaf', who: 'haydar', x: KA.h1[0] + 3, y: KA.h1[1] + 3, ry: 0.6 },
      gece: 1,
      do: async (A, F, n) => {
        const C = [
          ['tascocuk1', 1.7, 1.2],
          ['tascocuk2', 0.5, 2.1],
          ['tascocuk1', -1.1, 1.8],
        ].map(([w, a, b]) => A.kisi(w, n.x + a, n.z + b, { don: [n.x, n.z], poz: 'otur' }));
        A.esya('elfener', n.x + 0.6, n.z + 0.9, {});
        A.kadraj([n, C[1], 'ben'], { d: 5 });
        A.music('ani');
        await A.konus(
          '* Taş çocuklar kaidelerinden inmişti. Yürürken tıkırdıyorlardı. Oturunca yumuşadılar.',
          'haydar: Bir varmış, bir Haydar varmış. Annesi ona her gece masal anlatırmış...',
          'tascocuk1: Sonra?',
          'haydar: Sonra Haydar sonları aramaya çıkmış. Dağları aşmış, dört yüz on iki son bulmuş. Hiçbiri onunki değilmiş.',
          'tascocuk2: Sonra?',
          'haydar: Sonra bir çocuk gelmiş. Eski bir çarık, bir düdük, bir de taş kurabiye bulmuş. Adı {ad} imiş.',
          'tascocuk1: Son...ra?',
        );
        A.poz(C[2], 'uzan');
        await A.konus(
          '* Üçüncü çocuk uyumuştu. Sonra ikincisi. Birincisi bir gözünü açık tutmaya çalıştı, onu da göz kapağı yendi.',
          '* Haydar sustu. Baktı. Sesini alçalttı.',
          '* Ve masalı sonuna kadar anlattı.',
          "haydar: \"...ve eve dönmüş. Kapıyı açmış. Annesi, 'Geç kaldın,' demiş, 'tam sonuna geldim.'\"",
          '* Bunu bir tek sen duydun.',
        );
      },
    },
  ],
});
sus('kaf', 'haydar_defter', -22.4, 23.6, 'defter', {
  ne: ['#c8803a'],
  if: () => fl('ky_avci'),
  t: 'Oku',
  ic: 'kitap',
  soz: ['* "413. Haydar\'ın Masalı. Anlatan: Kendisi. Dinleyen: {ad}. Uyuyan: Üç kişi."', '* Altında: "Yarın yola çıkıyorum. Bu sefer eve doğru."'],
});
