"use strict";
// =====================================================================
//  Dünya: bölgeler, karakterler, eğitmenler ve hikâye olayları
// =====================================================================
const STIL = {
  bilge: { sac: '#d8d8d8', sacTip: 'uzun', ust: '#f4f4f4', alt: '#5a5a6a' },
  deniz: { sac: '#2a4a8a', sacTip: 'diken', ust: '#2a8a6a', alt: '#3a3a3a', canta: '#8a4a2a' },
  anne: { sac: '#7a3a1a', sacTip: 'uzun', ust: '#e07a8a', alt: '#5a4a6a' },
  sis: { sac: '#3a3a3a', ust: '#6a6a78', alt: '#3a3a48', sapka: '#4a4a58', sapkaTip: 'bere', maske: '#9a9aa8', amblem: '#c8c8d8' },
  komutan: { sac: '#2a2a2a', ust: '#4a4a5a', alt: '#2a2a3a', pelerin: '#6a6a7a', sapka: '#2a2a3a', sapkaTip: 'bere', amblem: '#e8c050' },
  baron: { sac: '#e8e8f0', sacTip: 'uzun', ust: '#2a1a3a', alt: '#1a1a2a', pelerin: '#5a2a7a', amblem: '#e8c050' },
  dalga: { sac: '#1a5aa8', sacTip: 'atkuyrugu', ust: '#3a8ae8', alt: '#2a4a8a' },
  demir: { sac: '#3a3a3a', ust: '#8a7a5a', alt: '#4a3a2a', sapka: '#e8c030', sakal: true },
  alev: { sac: '#c8301a', sacTip: 'diken', ust: '#e86a2a', alt: '#3a2a2a' },
  kirag: { sac: '#e8f4ff', sacTip: 'uzun', ust: '#7ac8e0', alt: '#e8f0f8' },
  cocuk: { sac: '#5a3a1a', ust: '#e05a8a', alt: '#4a4a6a' },
  yasli: { sac: '#dddddd', sacTip: 'kel', ust: '#8a6a4a', alt: '#4a3a2a', sakal: true },
  balikci: { sac: '#2a2a2a', ust: '#4a8a5a', alt: '#3a4a5a', sapka: '#d8c070' },
  kiz: { sac: '#e8b040', sacTip: 'uzun', ust: '#d66ad0', alt: '#5a4a8a' },
  genc: { sac: '#2a1a0a', sacTip: 'diken', ust: '#4a7ad8', alt: '#3a3a4a', sapka: '#3a8a3a' },
  avci: { sac: '#7a2a1a', sacTip: 'atkuyrugu', ust: '#3a9a6a', alt: '#4a3a2a' },
  kampci: { sac: '#3a2a1a', ust: '#c06a2a', alt: '#4a4a3a', sapka: '#6a4a2a', canta: '#4a6a3a' },
  yuzucu: { sac: '#e8a040', sacTip: 'atkuyrugu', ust: '#e84a6a', alt: '#e84a6a' },
  madenci: { sac: '#3a2a1a', ust: '#7a6a5a', alt: '#3a3a3a', sapka: '#e8c030', sakal: true },
  dagci: { sac: '#5a3a2a', sacTip: 'atkuyrugu', ust: '#c84a3a', alt: '#3a3a4a', canta: '#4a5a8a' },
  kayakci: { sac: '#e8d8a0', ust: '#e8e8f0', alt: '#3a5a9a', sapka: '#e84a4a', sapkaTip: 'bere' },
  satici: { sac: '#4a3a2a', ust: '#3c6fd0', alt: '#3a3a4a', sapka: '#3c6fd0' },
  bekci: { sac: '#3a3a3a', ust: '#8a6a3a', alt: '#4a3a2a', sapka: '#6a4a2a', sakal: true },
  hemsire: { sac: '#e88aa8', sacTip: 'uzun', ust: '#ffffff', alt: '#f0a0b8' }
};
const B = () => O.bayrak;
const rozetSayisi = () => O.rozet.length;
function rakipSoyu() { const b = O.baslangic; return b === 'kivilcik' ? 1 : b === 'damlacik' ? 2 : 0; }
function rakipAsama(asama) { return SOYLAR[rakipSoyu()].ids[asama - 1]; }

const HARITALAR = {
  kasaba: {
    ad: 'Gündoğdu Kasabası', zemin: '.', kenar: 'T', muzik: 'kasaba', arka: 'cayir', kuzey: 'cayir', magaza: 'kasaba',
    npc: [
      { id: 'bilge', x: 6, y: 12, yon: 'asagi', stil: STIL.bilge, ad: 'Bilge Ayşe', ozel: () => bilgeKonus() },
      { id: 'deniz0', x: 8, y: 12, yon: 'asagi', stil: STIL.deniz, ad: 'Deniz', gorunur: () => !B().deniz1, sozler: ['Deniz: Dedemin araştırmaları bitmek bilmiyor. Hadi, yaratığımızı seçelim!'] },
      { id: 'anne', x: 16, y: 12, yon: 'sol', stil: STIL.anne, ad: 'Annen', sozler: ['Annen: Yorulursan eve gel, sıcak bir çorba hazır!', 'Annen: Yaratıklarını iyi besle ve onlara iyi davran, olur mu?'] },
      { id: 'cocuk', x: 16, y: 6, yon: 'sol', stil: STIL.cocuk, sozler: ['Çimenlerde yürürken vahşi yaratıklar karşına çıkabilir!', 'Önce yaratığı zayıflat, sonra küre at. Canı ne kadar azsa yakalamak o kadar kolay!'] },
      { id: 'balikci', x: 12, y: 15, yon: 'yukari', stil: STIL.balikci, sozler: ['Su, ateşi söndürür. Ateş, bitkiyi yakar. Bitki de suyu emer!', 'Elektrik, taşa hiç işlemez. Taş tipi yaratıklar yere sağlam basar.'] }
    ],
    tabela: { '11,6': 'GÜNDOĞDU KASABASI — Güneşin ilk doğduğu yer.' }
  },
  cayir: {
    ad: 'Çayır Yolu', zemin: '.', kenar: 'T', muzik: 'rota', arka: 'cayir', kuzey: 'orman', guney: 'kasaba',
    vahsi: [['pofuduk', 2, 4, 30], ['esintik', 2, 4, 25], ['kozacik', 2, 4, 20], ['kedicik', 3, 5, 15], ['fokurtu', 3, 5, 10]],
    npc: [
      { id: 'elif', x: 7, y: 5, yon: 'sag', stil: STIL.kiz, ad: 'Gezgin Elif', egitmen: { gorus: 4, takim: [['fokurtu', 6], ['kozacik', 6]], para: 300, sozler: ['Hey! Gözlerimiz buluştu, demek ki savaşacağız!'], yenilgi: 'Vay be, çok güçlüsün!', sonra: 'Ormanda tuhaf gri kıyafetli adamlar dolaşıyormuş. Dikkatli ol!' } },
      { id: 'ali', x: 12, y: 17, yon: 'sol', stil: STIL.genc, ad: 'Genç Ali', egitmen: { gorus: 4, takim: [['pofuduk', 4], ['esintik', 5]], para: 200, sozler: ['Yaratıklarım yeni yakalandı ama çok hevesliler!'], yenilgi: 'Olamaz! Kaybettim...', sonra: 'Daha çok çalışıp seni yeneceğim!' } },
      { id: 'yasli', x: 13, y: 22, yon: 'asagi', stil: STIL.yasli, sozler: ['Gençken ben de yaratık avcısıydım...', 'Taş tipi; ateşi de rüzgârı da durdurur. Rüzgâr ise bitkileri savurur.'] },
      { id: 'deniz2', x: 10, y: 1, yon: 'asagi', stil: STIL.deniz, ad: 'Deniz', gorunur: () => B().deniz1 && !B().deniz2, ozel: () => deniz2Olay() }
    ],
    engel: [{ x: 9, y: 1, aktif: () => B().deniz1 && !B().deniz2, olay: () => deniz2Olay() }, { x: 9, y: 0, aktif: () => !B().deniz2, olay: () => deniz2Olay() }, { x: 10, y: 0, aktif: () => !B().deniz2, olay: () => deniz2Olay() }],
    esya: [{ id: 'c1', x: 17, y: 12, esya: 'kure', adet: 2 }, { id: 'c2', x: 2, y: 21, esya: 'iksir', adet: 1 }],
    tabela: { '7,23': 'ÇAYIR YOLU — Kuzey: Fısıltı Ormanı · Güney: Gündoğdu Kasabası' }
  },
  orman: {
    ad: 'Fısıltı Ormanı', zemin: '.', kenar: 'T', muzik: 'orman', arka: 'orman', ortam: 'yaprak', kuzey: 'liman', guney: 'cayir',
    vahsi: [['kozacik', 5, 8, 20], ['kozalak', 7, 9, 8], ['mantarcik', 6, 9, 20], ['citircik', 6, 9, 15], ['kedicik', 6, 8, 12], ['esintik', 6, 9, 12], ['hayaletcik', 7, 9, 8], ['pofuduk', 6, 8, 5]],
    npc: [
      { id: 'sis1', x: 8, y: 9, yon: 'sag', stil: STIL.sis, ad: 'Sis Askeri', egitmen: { gorus: 4, takim: [['kedicik', 7], ['kozacik', 8]], para: 350, sozler: ['Dur bakalım! Sis Örgütü\'nün işine burnunu sokma!'], yenilgi: 'Ugh... Bir çocuğa yenildim!', sonra: 'Baron Karasis bunu duymasın...' } },
      { id: 'sis2', x: 11, y: 16, yon: 'sol', stil: STIL.sis, ad: 'Sis Askeri', egitmen: { gorus: 4, takim: [['hayaletcik', 9]], para: 400, sozler: ['Tapınağa giden yolu kapatıyoruz. Geri dön!'], yenilgi: 'Sis dağıldı... Şimdilik!', sonra: 'Tapınakta komutanımız bekliyor. Göreceksin!' } },
      { id: 'sis3', x: 15, y: 12, yon: 'sol', stil: STIL.sis, ad: 'Sis Askeri', gorunur: () => !B().sis3, egitmen: { gorus: 2, takim: [['citircik', 11], ['kedicik', 12]], para: 600, sozler: ['Ha! Geç kaldın! Kristal artık bizim!'], yenilgi: 'Ne?! Bu kadar güçlü olamazsın!', sonrasi: () => sis3Sonrasi() } },
      { id: 'zeynep', x: 4, y: 18, yon: 'sag', stil: STIL.avci, ad: 'Avcı Zeynep', egitmen: { gorus: 4, takim: [['esintik', 10], ['kedicik', 10]], para: 500, sozler: ['Bu ormanda en hızlı avcı benim!'], yenilgi: 'Hızım yetmedi...', sonra: 'Kozacıklar biraz büyüyünce önce koza, sonra kelebek olur!' } },
      { id: 'gezgin', x: 16, y: 22, yon: 'sol', stil: STIL.kampci, sozler: ['Bu ormanda bir tapınak var. Orman Kristali binlerce yıldır orada dururmuş.', 'Ama son günlerde gri bir sis çöktü buraya...'] }
    ],
    esya: [{ id: 'o1', x: 2, y: 4, esya: 'iksir', adet: 2 }, { id: 'o2', x: 16, y: 9, esya: 'kure', adet: 3 }, { id: 'o3', x: 2, y: 13, esya: 'sifaOtu', adet: 1 }],
    tabela: { '7,22': 'FISILTI ORMANI — Kuzey: Liman Kenti' }
  },
  liman: {
    ad: 'Liman Kenti', zemin: '.', kenar: 'T', muzik: 'sehir', arka: 'sahil', guney: 'orman', dogu: 'sahil', magaza: 'liman',
    npc: [
      { id: 'dalga', x: 12, y: 5, yon: 'asagi', stil: STIL.dalga, ad: 'Usta Dalga', egitmen: { gorus: 0, muzik: 'boss', takim: [['fokurtu', 15], ['foki', 16], ['golkurbaga', 19]], para: 2000, rozet: 'dalga', sozler: ['Liman Arenası\'na hoş geldin! Ben Usta Dalga.', 'Denizler kadar derin ve dalgalar kadar güçlüyüm. Hazır mısın?'], yenilgi: 'Harika bir savaştı! Dalga Rozeti\'ni hak ettin!', sonra: 'Sis Örgütü\'nün üssü Kristal Mağarası\'ndaymış. Doğudaki Sahil Yolu\'ndan git!' } },
      { id: 'bekci', x: 17, y: 9, yon: 'sag', stil: STIL.bekci, sozler: ['Sahil Yolu tehlikeli. Usta Dalga\'nın rozeti olmayan geçemez!'], ozel: () => rozetSayisi() >= 1 ? say('Bekçi: Dalga Rozeti! Geçebilirsin, iyi yolculuklar!') : say('Bekçi: Sahil Yolu tehlikeli. Usta Dalga\'nın rozeti olmayan geçemez!') },
      { id: 'sis4', x: 20, y: 4, yon: 'sol', stil: STIL.sis, ad: 'Sis Askeri', gorunur: () => !O.yenilen.sis4, egitmen: { gorus: 2, takim: [['pilcik', 15], ['kazicik', 16]], para: 700, sozler: ['Balıkçının teknesini arıyorduk... Deniz Kristali burada bir yerde olmalı!'], yenilgi: 'Planımız suya düştü!', sonrasi: async () => { await say('Sis Askeri: Hah! Önemli değil. Komutan Duman, Toprak Kristali\'ni çoktan mağarada buldu!'); await say('Sis Askeri kaçtı!'); } } },
      { id: 'balikci2', x: 22, y: 4, yon: 'sol', stil: STIL.balikci, sozler: ['Balıkçı: Sağ ol evlat! O gri adamlar teknemi didik didik etti.', 'Balıkçı: Deniz Kristali\'ni Usta Dalga koruyor. Merak etme, güvende!'] },
      { id: 'kiz2', x: 6, y: 14, yon: 'asagi', stil: STIL.kiz, sozler: ['Arena\'daki Usta Dalga su tipi yaratıklar kullanır.', 'Bitki ya da elektrik tipi bir yaratığın varsa işin kolay!'] },
      { id: 'hemsire', x: 5, y: 8, yon: 'asagi', stil: STIL.hemsire, sozler: ['Şifa Evi\'ne girip yaratıklarını iyileştirebilirsin.', 'Ayrıca fıskiyenin suyu da yorgunluğu alır derler!'] }
    ],
    engel: [{ x: 18, y: 8, aktif: () => rozetSayisi() < 1, olay: () => say('Bekçi: Dur! Sahil Yolu tehlikeli. Önce Usta Dalga\'yı yenip rozetini al!') }, { x: 18, y: 9, aktif: () => rozetSayisi() < 1, olay: () => say('Bekçi: Dur! Sahil Yolu tehlikeli. Önce Usta Dalga\'yı yenip rozetini al!') }],
    esya: [{ id: 'l1', x: 16, y: 11, esya: 'super', adet: 1 }],
    tabela: { '11,17': 'LİMAN KENTİ — Denizin kalbi. Arena kuzeyde.' }
  },
  sahil: {
    ad: 'Sahil Yolu', zemin: 'K', kenar: 'T', muzik: 'sahil', arka: 'sahil', bati: 'liman',
    isinlar: { '28,7': ['magara', 1, 19, 'sag'] },
    vahsi: [['fokurtu', 14, 18, 20], ['foki', 14, 18, 20], ['yilancik', 15, 17, 5], ['esintik', 15, 18, 10], ['firtinakus', 17, 19, 5], ['pilcik', 14, 17, 15], ['kazicik', 15, 18, 15], ['kedicik', 15, 17, 10]],
    npc: [
      { id: 'ece', x: 8, y: 8, yon: 'asagi', stil: STIL.yuzucu, ad: 'Yüzücü Ece', egitmen: { gorus: 3, takim: [['foki', 16], ['fokurtu', 17]], para: 700, sozler: ['Denizin tadını çıkarıyordum ki sen geldin!'], yenilgi: 'Suya düştüm resmen!', sonra: 'Mağara doğuda, kayalıkların içinde.' } },
      { id: 'riza', x: 18, y: 6, yon: 'asagi', stil: STIL.balikci, ad: 'Balıkçı Rıza', egitmen: { gorus: 4, takim: [['yilancik', 17], ['fokurtu', 16]], para: 800, sozler: ['Oltama bak! Bugün nadir bir yaratık yakaladım!'], yenilgi: 'Ağlarım boş kaldı...', sonra: 'Yılancık çok nadir bir yaratık. Büyüyünce ejdere dönüşürmüş!' } },
      { id: 'mert', x: 24, y: 8, yon: 'sol', stil: STIL.kampci, ad: 'Kampçı Mert', egitmen: { gorus: 4, takim: [['kazicik', 17], ['pilcik', 18]], para: 800, sozler: ['Kamp ateşimin başına izinsiz gelen kim?'], yenilgi: 'Ateşim söndü...', sonra: 'Mağarada gri adamlar gördüm. Bir şeyler kazıyorlardı.' } }
    ],
    esya: [{ id: 's1', x: 15, y: 3, esya: 'super', adet: 1 }, { id: 's2', x: 30, y: 10, esya: 'superKure', adet: 2 }],
    tabela: { '2,7': 'SAHİL YOLU — Doğu: Kristal Mağarası' }
  },
  magara: {
    ad: 'Kristal Mağarası', zemin: 'C', kenar: 'c', muzik: 'magara', arka: 'magara', ortam: 'karanlik', heryer: 'C',
    isinlar: { '0,19': ['sahil', 27, 7, 'sol'], '8,0': ['volkan', 10, 24, 'yukari'] },
    vahsi: [['cakilcan', 18, 23, 25], ['kazicik', 18, 22, 20], ['hayaletcik', 19, 23, 15], ['pilcik', 19, 22, 15], ['tunelci', 22, 24, 8], ['kayadev', 22, 24, 5], ['fenercik', 20, 22, 12]],
    npc: [
      { id: 'hasan', x: 8, y: 11, yon: 'asagi', stil: STIL.madenci, ad: 'Madenci Hasan', egitmen: { gorus: 1, takim: [['cakilcan', 21], ['kazicik', 22]], para: 900, sozler: ['Bu kristaller benim! Hey, sen kimsin?'], yenilgi: 'Kazmam kırıldı...', sonra: 'Maden kampında Usta Demir var. Çok sert biridir!' } },
      { id: 'sis5', x: 11, y: 15, yon: 'asagi', stil: STIL.sis, ad: 'Sis Askeri', egitmen: { gorus: 3, takim: [['hayaletcik', 21], ['pilcik', 21]], para: 900, sozler: ['Mağaraya kimse giremez! Emir böyle!'], yenilgi: 'Komutan Duman beni ezecek...', sonra: 'Komutan kuzey çıkışında. Seni bekliyor...' } },
      { id: 'demir', x: 18, y: 16, yon: 'sol', stil: STIL.demir, ad: 'Usta Demir', egitmen: { gorus: 0, muzik: 'boss', takim: [['kazicik', 22], ['cakilcan', 23], ['tunelci', 25], ['kayadev', 27]], para: 3000, rozet: 'kaya', sozler: ['Ben Usta Demir! Bu madenin ve kayaların ustası.', 'Sis Örgütü madenimi bastı, sinirim tepemde! Hadi gücünü göster!'], yenilgi: 'Kaya gibi sağlam bir yürekmiş seninki! Kaya Rozeti senin!', sonra: 'Duman denen herif kuzey çıkışında. Onu durdur!' } },
      { id: 'duman', x: 19, y: 9, yon: 'asagi', stil: STIL.komutan, ad: 'Komutan Duman', gorunur: () => !B().duman, egitmen: { gorus: 3, muzik: 'boss', takim: [['golgecan', 24], ['sarjor', 24], ['tunelci', 25]], para: 2500, sozler: ['Demek askerlerimi geçtin...', 'Ben Sis Örgütü\'nün komutanı Duman! Toprak Kristali artık bizim. Seni burada durduracağım!'], yenilgi: 'Bu... imkânsız...', sonrasi: async () => { B().duman = 1; await say('Komutan Duman: Fark etmez! Kristal çoktan Baron\'a gönderildi.'); await say('Komutan Duman: Volkanın zirvesinde Komutan Kül seni bekliyor olacak. Hahaha!'); await perde(1, 300); await perde(0, 300); await say('Komutan Duman dumanlar içinde kayboldu!'); } } }
    ],
    esya: [{ id: 'm1', x: 2, y: 6, esya: 'canlandir', adet: 1 }, { id: 'm2', x: 1, y: 5, esya: 'superKure', adet: 3 }, { id: 'm3', x: 20, y: 18, esya: 'hiper', adet: 1 }],
    tabela: {}
  },
  volkan: {
    ad: 'Kızıl Volkan', zemin: 'v', kenar: 'V', muzik: 'volkan', arka: 'volkan', ortam: 'kul', kuzey: 'karli', magaza: 'volkan',
    isinlar: { '10,25': ['magara', 8, 1, 'asagi'] },
    vahsi: [['kozcuk', 25, 30, 25], ['alevkertenkele', 28, 31, 8], ['kayadev', 27, 30, 15], ['fenercik', 26, 30, 15], ['simsekkirpi', 28, 31, 12], ['citircik', 25, 28, 10], ['sarjor', 27, 30, 10], ['tunelci', 27, 30, 5]],
    npc: [
      { id: 'alev', x: 15, y: 20, yon: 'asagi', stil: STIL.alev, ad: 'Usta Alev', egitmen: { gorus: 0, muzik: 'boss', takim: [['kozcuk', 29], ['alevkertenkele', 31], ['alazkurt', 31], ['volkankurt', 34]], para: 4000, rozet: 'alev', sozler: ['Kor Köyü\'ne hoş geldin! Ben Usta Alev!', 'Yüreğindeki ateş ne kadar güçlü? Görelim bakalım!'], yenilgi: 'Ateşin beni bile yaktı! Alev Rozeti senin!', sonra: 'Kül denen komutan zirveye giden yolu tutuyor. Dikkat et!' } },
      { id: 'satici', x: 5, y: 21, yon: 'asagi', stil: STIL.satici, ad: 'Gezgin Satıcı', ozel: () => market() },
      { id: 'sis6', x: 13, y: 10, yon: 'sol', stil: STIL.sis, ad: 'Sis Askeri', egitmen: { gorus: 3, takim: [['fenercik', 28], ['kozcuk', 29]], para: 1100, sozler: ['Burası çok sıcak ama emir emirdir!'], yenilgi: 'Erimiş gibiyim...', sonra: 'Komutan Kül Ateş Kristali\'ni almak için zirvede.' } },
      { id: 'sena', x: 7, y: 12, yon: 'sag', stil: STIL.dagci, ad: 'Dağcı Sena', egitmen: { gorus: 2, takim: [['kayadev', 29], ['simsekkirpi', 29]], para: 1100, sozler: ['Bu volkana tırmanan ilk kişi ben olacağım!'], yenilgi: 'Zirve uzakta kaldı...', sonra: 'Lav nehirlerine yaklaşma, botların erir!' } },
      { id: 'kul', x: 10, y: 2, yon: 'asagi', stil: STIL.komutan, ad: 'Komutan Kül', gorunur: () => !B().kul, egitmen: { gorus: 2, muzik: 'boss', takim: [['alevkertenkele', 31], ['ruhfener', 32], ['ejderkor', 34]], para: 3500, sozler: ['Duman\'ı yenen çocuk sen misin?', 'Ben Komutan Kül! Ateş Kristali artık bizim. Seni küle çevireceğim!'], yenilgi: 'Küllerim savruldu...', sonrasi: async () => { B().kul = 1; await say('Komutan Kül: Dört kristalden üçü Baron\'da! Sonuncusu da çok yakında...'); await say('Komutan Kül: Gök Tapınağı\'nda Kristal Ejderi uyandığında tüm dünya sise gömülecek!'); await say('Komutan Kül kül olup rüzgârla dağıldı!'); } } }
    ],
    engel: [{ x: 11, y: 2, aktif: () => !B().kul, olay: () => { const n = HARITALAR.volkan.npc.find(n => n.id === 'kul'); n.yon = 'sag'; return egitmenSavasi(n); } }],
    esya: [{ id: 'v1', x: 2, y: 8, esya: 'hiper', adet: 1 }, { id: 'v2', x: 19, y: 13, esya: 'ultraKure', adet: 2 }],
    tabela: { '8,23': 'KOR KÖYÜ — Kızıl Volkan\'ın eteğinde. Zirve kuzeyde.' }
  },
  karli: {
    ad: 'Karlı Zirve', zemin: 'N', kenar: 'n', muzik: 'kar', arka: 'kar', ortam: 'kar', guney: 'volkan', kuzey: 'tapinak', magaza: 'karli',
    vahsi: [['kartopu', 32, 36, 25], ['buzayi', 35, 38, 10], ['foki', 32, 35, 12], ['buzfok', 35, 38, 10], ['golgecan', 34, 37, 12], ['firtinakus', 34, 38, 12], ['ruhfener', 36, 38, 10], ['pamukkulak', 33, 36, 9]],
    npc: [
      { id: 'kirag', x: 5, y: 22, yon: 'asagi', stil: STIL.kirag, ad: 'Usta Kırağı', egitmen: { gorus: 0, muzik: 'boss', takim: [['buzfok', 37], ['buzayi', 38], ['golgecan', 38], ['kutupdev', 41]], para: 5000, rozet: 'kirag', sozler: ['Buzyaka Arenası\'na hoş geldin. Ben Usta Kırağı.', 'Karın sessizliği, buzun keskinliği... İkisini de hissedeceksin!'], yenilgi: 'Buzlarım eridi... Kırağı Rozeti senin!', sonra: 'Dört rozetin var. Tapınak Bekçisi artık seni geçirecektir.' } },
      { id: 'satici2', x: 14, y: 22, yon: 'asagi', stil: STIL.satici, ad: 'Gezgin Satıcı', ozel: () => market() },
      { id: 'can', x: 17, y: 9, yon: 'sol', stil: STIL.kayakci, ad: 'Kayakçı Can', egitmen: { gorus: 4, takim: [['kartopu', 34], ['buzayi', 35]], para: 1400, sozler: ['Pistten çekil! Ya da savaş!'], yenilgi: 'Düştüm, kalktım, yine kaybettim!', sonra: 'Zirvenin üstünde dev bir tapınak var. Hiç içine giren olmamış.' } },
      { id: 'deniz3', x: 10, y: 6, yon: 'asagi', stil: STIL.deniz, ad: 'Deniz', gorunur: () => B().deniz2 && !B().deniz3, ozel: () => deniz3Olay() },
      { id: 'bekci2', x: 12, y: 1, yon: 'sol', stil: STIL.bekci, ad: 'Tapınak Bekçisi', ozel: () => rozetSayisi() >= 4 ? say('Tapınak Bekçisi: Dört rozet... Sen seçilmiş kişisin. Kristal Ejderi\'ni kurtar!') : say(`Tapınak Bekçisi: Gök Tapınağı\'na yalnızca dört rozeti olanlar girebilir. Sende ${rozetSayisi()} tane var.`) }
    ],
    tetik: [{ alan: [1, 7, 20, 8], aktif: () => B().deniz2 && !B().deniz3, olay: () => deniz3Olay() }],
    engel: [{ x: 10, y: 0, aktif: () => rozetSayisi() < 4, olay: () => say(`Tapınak Bekçisi: Dur! Gök Tapınağı\'na yalnızca dört rozeti olanlar girebilir. Sende ${rozetSayisi()} tane var.`) }, { x: 11, y: 0, aktif: () => rozetSayisi() < 4, olay: () => say(`Tapınak Bekçisi: Dur! Gök Tapınağı\'na yalnızca dört rozeti olanlar girebilir. Sende ${rozetSayisi()} tane var.`) }],
    esya: [{ id: 'k1', x: 3, y: 3, esya: 'ultraKure', adet: 3 }, { id: 'k2', x: 19, y: 16, esya: 'hiper', adet: 2 }, { id: 'k3', x: 3, y: 10, esya: 'canlandir', adet: 1 }],
    tabela: { '12,23': 'BUZYAKA KÖYÜ — Kuzey: Gök Tapınağı' }
  },
  tapinak: {
    ad: 'Gök Tapınağı', zemin: 'm', kenar: 'U', muzik: 'tapinak', arka: 'tapinak', ortam: 'isilti', guney: 'karli',
    vahsi: [['kasirgakartal', 40, 44, 10], ['gecefener', 41, 44, 8], ['kabusdev', 41, 44, 8], ['derinyilan', 40, 44, 10], ['yildirimkirpi', 40, 44, 10], ['megavolt', 41, 44, 8], ['kutupdev', 41, 44, 8], ['mantarbaba', 40, 44, 10], ['bulutbey', 40, 44, 10], ['aslanbey', 41, 44, 8], ['morsdev', 41, 44, 5], ['yeraltikral', 41, 44, 5], ['bataklikral', 41, 44, 5], ['dagzirh', 41, 44, 5]],
    npc: [
      { id: 'sis7', x: 6, y: 15, yon: 'sag', stil: STIL.sis, ad: 'Sis Askeri', egitmen: { gorus: 3, takim: [['kabusdev', 42], ['megavolt', 42]], para: 2000, sozler: ['Tören başlamak üzere! Kimse Baron\'u rahatsız edemez!'], yenilgi: 'Tören... bozulacak...', sonra: 'Baron, Kristal Ejderi\'ni uyandırıyor. Artık çok geç!' } },
      { id: 'sis8', x: 13, y: 10, yon: 'sol', stil: STIL.sis, ad: 'Sis Askeri', egitmen: { gorus: 3, takim: [['gecefener', 43], ['bataklikral', 43]], para: 2000, sozler: ['Buraya kadar gelebildiğine inanamıyorum!'], yenilgi: 'Sis... dağılıyor...', sonra: 'Baron... onu yenemezsin...' } },
      { id: 'baron', x: 10, y: 4, yon: 'asagi', stil: STIL.baron, ad: 'Baron Karasis', gorunur: () => !B().baron, egitmen: { gorus: 3, muzik: 'boss', takim: [['kabusdev', 46], ['megavolt', 46], ['kasirgakartal', 47], ['dagzirh', 47], ['denizejderi', 48], ['gecefener', 50]], para: 10000, sozler: ['Demek sen o meşhur çocuksun...', 'Dört kristali topladım. Kristal Ejderi uyandığında bütün yaratıklar benim emrime girecek!', 'Dünya sonsuz bir sisin içinde, benim kurallarımla yaşayacak!', 'Önce seni ortadan kaldırayım. Gel bakalım!'], yenilgi: 'Hayır... HAYIR! Bu nasıl olur?!', sonrasi: () => finalOlay() } }
    ],
    esya: [{ id: 't1', x: 2, y: 3, esya: 'hiper', adet: 2 }, { id: 't2', x: 17, y: 21, esya: 'canlandir', adet: 2 }],
    tabela: {}
  }
};
for (const k in HARITALAR) {
  const h = HARITALAR[k];
  h.satir = HARITA_SATIR[k]; h.W = h.satir[0].length; h.H = h.satir.length;
  h.m = h.satir.map(s => s.split(''));
  h.engel = h.engel || []; h.esya = h.esya || []; h.tetik = h.tetik || []; h.isinlar = h.isinlar || {};
  h.npc.forEach(n => { n.x0 = n.x; n.y0 = n.y; n.yon0 = n.yon; n.harita = k; });
}

// ------------------------------ HİKÂYE OLAYLARI ----------------------
function hedefMetni() {
  const b = O.bayrak, r = id => O.rozet.includes(id);
  if (!b.deniz1) return 'Bilge Ayşe ile konuş.';
  if (!b.deniz2) return 'Kuzeydeki Çayır Yolu\'ndan geçerek Fısıltı Ormanı\'na git.';
  if (!b.sis3) return 'Fısıltı Ormanı\'ndaki tapınağa git ve Sis Örgütü\'nü durdur.';
  if (!r('dalga')) return 'Liman Kenti\'ndeki Arena\'da Usta Dalga\'yı yen.';
  if (!r('kaya')) return 'Sahil Yolu\'nun doğusundaki Kristal Mağarası\'nda Usta Demir\'i bul.';
  if (!b.duman) return 'Kristal Mağarası\'nın kuzey çıkışındaki Komutan Duman\'ı durdur.';
  if (!r('alev')) return 'Kızıl Volkan\'ın eteğindeki Kor Köyü\'nde Usta Alev\'i yen.';
  if (!b.kul) return 'Volkanın zirvesine giden yolu kesen Komutan Kül\'ü durdur.';
  if (!r('kirag')) return 'Karlı Zirve\'deki Buzyaka Köyü\'nde Usta Kırağı\'yı yen.';
  if (!b.baron) return 'Gök Tapınağı\'na gir ve Baron Karasis\'i durdur!';
  return 'Tüm yaratıkları yakalayıp Yaratık Defteri\'ni tamamla!';
}
async function bilgeKonus() {
  const b = O.bayrak;
  if (b.baron && !b.yumurta) {
    b.yumurta = 1;
    await say('Bilge Ayşe: Kahramanım! Sis dağıldı ve kristaller yerlerine döndü. Hepsi senin sayende!');
    await say('Bilge Ayşe: Sana bir hediyem var. Laboratuvarda kalan diğer iki yaratık da seninle gelmek istiyor.');
    for (const id of ['kivilcik', 'damlacik', 'filizcik']) if (id !== O.baslangic) await yaratikVer(yeniYaratik(id, 5));
    kaydet(); return;
  }
  const gor = Object.keys(O.gorulen).length, yak = Object.keys(O.yakalanan).length;
  await say(`Bilge Ayşe: Defterinde ${gor} yaratık gördün, ${yak} tanesini yakaladın. Toplam ${TUR_SIRA.length} tür var!`);
  if (yak >= TUR_SIRA.length) { await say('Bilge Ayşe: İnanılmaz! Defteri tamamladın! Sen gerçek bir yaratık bilginisin! 🎉'); return; }
  if (!O.canta.kure && !O.canta.superKure && !O.canta.ultraKure) { O.canta.kure = 5; melodi([880, 1175]); await say('Bilge Ayşe: Küren kalmamış! Al, sana 5 Yakalama Küresi.'); kaydet(); }
  await say('Bilge Ayşe: ' + hedefMetni());
}
async function deniz1Olay() {
  const dz = npcGetir('kasaba', 'deniz0');
  const rk = rakipAsama(1);
  await say(`Deniz: O zaman ben de ${TUR[rk].ad}'ı alıyorum! ${TIP[TUR[rk].tip].ad} tipi, seninkine karşı çok güçlü!`);
  await say('Deniz: Hadi, hemen bir deneme savaşı yapalım!');
  const s = await savas([yeniYaratik(rk, 5)], { ad: 'Deniz', id: 'deniz1', para: 300, yenilgi: 'Ne?! İlk savaşta yenildim!', stil: STIL.deniz, kaybedilebilir: true, muzik: 'egitmen' });
  B().deniz1 = 1;
  if (s === 'kaybetti') await say('Deniz: Hahaha! Ben kazandım! Ama üzülme, yaratığın daha çok küçük.');
  else await say('Deniz: Çok iyisin... Ama bir dahaki sefere ben kazanacağım!');
  iyilestir();
  await say('Deniz: Ben önden gidiyorum! Kuzeyde görüşürüz!');
  for (let i = 0; i < 3; i++) await npcYuru(dz, 0, -1);
  await perde(.5, 150); await perde(0, 150);
  await say('Bilge Ayşe: Gençler... Neyse! Al, bunlar da senin.');
  O.canta.kure = (O.canta.kure || 0) + 5; O.canta.iksir = (O.canta.iksir || 0) + 3; melodi([784, 988, 1175]);
  await say('5 Yakalama Küresi ve 3 İksir aldın!');
  await say('Bilge Ayşe: Son zamanlarda "Sis Örgütü" adında bir grup, efsanevi dört kristali çalmaya çalışıyormuş.');
  await say('Bilge Ayşe: Fısıltı Ormanı\'ndaki tapınaktan tuhaf haberler geliyor. Lütfen git ve neler olduğunu öğren!');
  await say('Bilge Ayşe: Yaratıkların yorulursa Şifa Evi\'ne (kırmızı çatı) ya da evine uğra. Market\'te (mavi çatı) alışveriş yapabilirsin.');
  await say('Bilge Ayşe: Ne yapacağını unutursan MENÜ\'deki "Görev" bölümüne bak. Haydi, yolun açık olsun!');
  kaydet();
}
async function deniz2Olay() {
  const n = npcGetir('cayir', 'deniz2');
  n.unlem = true; await bekle(500); n.unlem = false;
  await say('Deniz: Hey! Sonunda geldin! Ben de yaratıklarımı eğitiyordum.');
  await say('Deniz: Hadi bakalım, ne kadar geliştiğini görelim!');
  const s = await savas([yeniYaratik('esintik', 9), yeniYaratik(rakipAsama(1), 11)], { ad: 'Deniz', id: 'deniz2', para: 600, yenilgi: 'Off! Yine mi kaybettim?!', stil: STIL.deniz, muzik: 'egitmen' });
  if (s !== 'kazandi') return;
  B().deniz2 = 1;
  await say('Deniz: Bu arada ormanda gri giysili tuhaf adamlar gördüm. Tapınağın oraya gidiyorlardı.');
  await say('Deniz: Ben yaratık avına devam ediyorum. Sen git onlara bir bak! Görüşürüz!');
  kaydet();
}
async function sis3Sonrasi() {
  B().sis3 = 1;
  await say('Sis Askeri: Hah! Çok geç kaldın! Orman Kristali çoktan Baron Karasis\'e ulaştı!');
  await say('Sis Askeri: Liman\'daki kristal de yakında bizim olacak. Sis Örgütü\'ne karşı koyamazsın!');
  await perde(1, 250); await perde(0, 250);
  await say('Sis Askeri gri bir sisin içinde kayboldu...');
  await say('Tapınağın ortasındaki kaide bomboş. Orman Kristali çalınmış!');
  await say('Kuzeydeki Liman Kenti\'ne gidip Usta Dalga\'yı uyarmalısın!');
  kaydet();
}
async function deniz3Olay() {
  const n = npcGetir('karli', 'deniz3');
  n.unlem = true; await bekle(500); n.unlem = false;
  await say('Deniz: Sen de buradasın demek! Sis Örgütü\'nü takip ederek buraya kadar geldim.');
  await say('Deniz: Baron yukarıdaki Gök Tapınağı\'nda. Ama önce... yolculuğumuzun ne kadar güçlendirdiğini görelim!');
  const takim = [['firtinakus', 36], ['kayadev', 36], ['simsekkirpi', 37], [rakipAsama(3), 40]];
  const s = await savas(takim.map(([t, l]) => yeniYaratik(t, l)), { ad: 'Deniz', id: 'deniz3', para: 3000, yenilgi: 'İşte bu! Sen gerçekten çok güçlendin!', stil: STIL.deniz, muzik: 'boss' });
  if (s !== 'kazandi') return;
  B().deniz3 = 1;
  await say('Deniz: Baron\'u durdurabilecek biri varsa o da sensin.');
  await say('Deniz: Al, bunlar sana lazım olacak!');
  O.canta.hiper = (O.canta.hiper || 0) + 3; O.canta.canlandir = (O.canta.canlandir || 0) + 2; melodi([784, 988, 1175]);
  await say('3 Hiper İksir ve 2 Canlandırıcı aldın!');
  await say('Deniz: Tapınak Bekçisi yalnızca dört rozeti olanları geçiriyor. Bol şans, dostum!');
  kaydet();
}
async function finalOlay() {
  B().baron = 1; kaydet();
  await say('Baron Karasis: Kristaller... ne oluyor?!');
  MUZIK.cal('final');
  await perde(.0, 10);
  for (let i = 0; i < 4; i++) { flasDunya('#ffffff', 300); await bekle(350); }
  await say('Dört kristal göz kamaştırıcı bir ışıkla parlamaya başladı!');
  await say('Gri sis, ışığın içinde eriyip yok oluyor...');
  await say('Baron Karasis: Hayır! Sis... benim sisim!');
  await perde(1, 500);
  await say('Baron Karasis ışığın içinde kayboldu. Sis Örgütü dağıldı!');
  await perde(0, 500);
  await say('Sunağın üstünde kristalden bir yumurta belirdi... Çatlıyor!');
  for (let i = 0; i < 3; i++) { flasDunya('#c8a8ff', 250); bip(600 + i * 200, .15, 'triangle', .07); await bekle(400); }
  const m = yeniYaratik('kristalcik', 30);
  await say('Yumurtadan Kristal Ejderi\'nin yavrusu, Kristalcik çıktı! Sana sevgiyle bakıyor.');
  await yaratikVer(m);
  await hikayeEkrani([
    'Dört kristal yeniden tapınakta parlıyor.',
    'Sis kalktı. Diyarın gökyüzü yeniden masmavi.',
    'Ve sen... Yaratık Diyarı\'nın kahramanı oldun.',
    '— SON —',
    'Oynadığın için teşekkürler!\nMaceran sürüyor: Tüm yaratıkları yakalayıp defterini tamamla.\nBilge Ayşe\'nin de sana bir sürprizi var!'
  ], 'final');
  MUZIK.cal(harita().muzik);
  kaydet();
}
