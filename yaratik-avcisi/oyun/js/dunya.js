"use strict";
// =====================================================================
//  Dünya: bölgeler, karakterler, eğitmenler ve hikâye olayları
// =====================================================================
const STIL = {
  bilge: { osm: 1, sac: '#d8d8d8', sacTip: 'uzun', ust: '#f4f4f4', alt: '#5a5a6a', sapka: '#3a6aa8', sapkaTip: 'yemeni', kaftan: '#2a5a8a' },
  deniz: { osm: 1, sac: '#2a4a8a', sacTip: 'diken', ust: '#f4efe4', alt: '#3a3a3a', canta: '#8a4a2a', yelek: '#2a8a6a', kusak: '#c8402e' },
  anne: { osm: 1, sac: '#7a3a1a', sacTip: 'uzun', ust: '#f4e8d8', alt: '#5a4a6a', sapka: '#e07a8a', sapkaTip: 'yemeni', kaftan: '#c8607a' },
  sis: { sac: '#3a3a3a', ust: '#6a6a78', alt: '#3a3a48', sapka: '#4a4a58', sapkaTip: 'bere', maske: '#9a9aa8', amblem: '#c8c8d8' },
  komutan: { sac: '#2a2a2a', ust: '#4a4a5a', alt: '#2a2a3a', pelerin: '#6a6a7a', sapka: '#2a2a3a', sapkaTip: 'bere', amblem: '#e8c050' },
  baron: { sac: '#e8e8f0', sacTip: 'uzun', ust: '#2a1a3a', alt: '#1a1a2a', pelerin: '#5a2a7a', amblem: '#e8c050' },
  dalga: { osm: 1, sac: '#1a5aa8', sacTip: 'atkuyrugu', ust: '#f4f4f8', alt: '#2a4a8a', yelek: '#3a8ae8', kusak: '#f4f4f8' },
  demir: { osm: 1, sac: '#3a3a3a', ust: '#8a7a5a', alt: '#4a3a2a', sapka: '#5a4636', sapkaTip: 'kalpak', yelek: '#5a4a3a', kusak: '#a8432c', sakal: true },
  alev: { sac: '#c8301a', sacTip: 'diken', ust: '#e86a2a', alt: '#3a2a2a' },
  kirag: { sac: '#e8f4ff', sacTip: 'uzun', ust: '#7ac8e0', alt: '#e8f0f8' },
  cocuk: { sac: '#5a3a1a', ust: '#e05a8a', alt: '#4a4a6a' },
  yasli: { osm: 1, sac: '#dddddd', sacTip: 'kel', ust: '#f4efe4', alt: '#4a3a2a', sakal: true, sapka: '#5a4a3a', sapkaTip: 'kavuk', kaftan: '#6a5a4a' },
  balikci: { sac: '#2a2a2a', ust: '#4a8a5a', alt: '#3a4a5a', sapka: '#d8c070' },
  kiz: { osm: 1, sac: '#8a4a1a', sacTip: 'uzun', ust: '#f4e8f0', alt: '#5a4a8a', yelek: '#d66ad0', kusak: '#f0c040' },
  genc: { osm: 1, sac: '#2a1a0a', sacTip: 'diken', ust: '#f4efe4', alt: '#3a3a4a', sapka: '#c8302a', sapkaTip: 'fes', yelek: '#3a8a3a', kusak: '#e8b030' },
  avci: { sac: '#7a2a1a', sacTip: 'atkuyrugu', ust: '#3a9a6a', alt: '#4a3a2a' },
  kampci: { sac: '#3a2a1a', ust: '#c06a2a', alt: '#4a4a3a', sapka: '#6a4a2a', canta: '#4a6a3a' },
  yuzucu: { sac: '#e8a040', sacTip: 'atkuyrugu', ust: '#e84a6a', alt: '#e84a6a' },
  madenci: { sac: '#3a2a1a', ust: '#7a6a5a', alt: '#3a3a3a', sapka: '#e8c030', sakal: true },
  dagci: { sac: '#5a3a2a', sacTip: 'atkuyrugu', ust: '#c84a3a', alt: '#3a3a4a', canta: '#4a5a8a' },
  kayakci: { sac: '#e8d8a0', ust: '#e8e8f0', alt: '#3a5a9a', sapka: '#e84a4a', sapkaTip: 'bere' },
  satici: { osm: 1, sac: '#4a3a2a', ust: '#f4efe4', alt: '#3a3a4a', sapka: '#c8302a', sapkaTip: 'fes', yelek: '#3c6fd0', kusak: '#e8b030', sakal: true },
  bekci: { osm: 1, sac: '#3a3a3a', ust: '#f4efe4', alt: '#4a3a2a', sapkaTip: 'bork', kaftan: '#2a4a8a', kusak: '#e8b030', sakal: true },
  hemsire: { osm: 1, sac: '#5a3a2a', sacTip: 'uzun', ust: '#ffffff', alt: '#f0a0b8', sapka: '#f4f4f8', sapkaTip: 'yemeni', kaftan: '#e48aa6' },
  volt: { sac: '#f8e040', sacTip: 'diken', ust: '#2a2a3a', alt: '#e8c020', amblem: '#f8e040' },
  yosun: { sac: '#3a7a3a', sacTip: 'uzun', ust: '#6a9a3a', alt: '#4a3a2a', sapka: '#8a6a3a' },
  golge: { sac: '#8a5ac8', sacTip: 'uzun', ust: '#2a1a3a', alt: '#1a1a2a', pelerin: '#4a2a6a' },
  ejderusta: { osm: 1, sac: '#2a2a5a', sacTip: 'atkuyrugu', ust: '#f4efe4', alt: '#2a2a4a', pelerin: '#3a2a8a', sapka: '#5a4ad8', sapkaTip: 'kavuk', kaftan: '#4a3ac8', kusak: '#e8c050' },
  bilimci: { sac: '#5a5a5a', ust: '#ffffff', alt: '#3a3a5a', amblem: '#5a9ae8' },
  coban: { osm: 1, sac: '#6a4a2a', ust: '#a8743a', alt: '#4a4a3a', sapka: '#5a4636', sapkaTip: 'kalpak', yelek: '#6a5038', sakal: true },
  medyum: { sac: '#2a1a3a', sacTip: 'uzun', ust: '#7a3a8a', alt: '#3a1a4a', sapka: '#5a2a6a', sapkaTip: 'bere' },
  kesis: { sac: '#dddddd', sacTip: 'kel', ust: '#d86a2a', alt: '#a84a1a' }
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
      { id: 'deniz0', x: 8, y: 12, yon: 'asagi', stil: STIL.deniz, ad: 'Deniz', gorunur: () => !B().deniz1, sozler: ['Deniz: Dedemin araştırmaları bitmek bilmiyor. Hadi, ottomonumuzu seçelim!'] },
      { id: 'anne', x: 16, y: 12, yon: 'sol', stil: STIL.anne, ad: 'Annen', sozler: ['Annen: Yorulursan eve gel, sıcak bir çorba hazır!', 'Annen: Ottomonlarını iyi besle ve onlara iyi davran, olur mu?'] },
      { id: 'cocuk', x: 16, y: 6, yon: 'sol', stil: STIL.cocuk, sozler: ['Çimenlerde yürürken vahşi ottomonlar karşına çıkabilir!', 'Önce ottomonu zayıflat, sonra küre at. Canı ne kadar azsa yakalamak o kadar kolay!'] },
      { id: 'balikci', x: 12, y: 15, yon: 'yukari', stil: STIL.balikci, sozler: ['Su, ateşi söndürür. Ateş, bitkiyi yakar. Bitki de suyu emer!', 'Elektrik, taşa hiç işlemez. Taş tipi ottomonlar yere sağlam basar.'] }
    ],
    tabela: { '11,6': 'GÜNDOĞDU KASABASI — Güneşin ilk doğduğu yer.' }
  },
  cayir: {
    ad: 'Çayır Yolu', zemin: '.', kenar: 'T', muzik: 'rota', arka: 'cayir', kuzey: 'orman', guney: 'kasaba',
    vahsi: [['pofuduk', 2, 4, 30], ['esintik', 2, 4, 25], ['kozacik', 2, 4, 20], ['kedicik', 3, 5, 15], ['fokurtu', 3, 5, 10], ['aricik', 3, 5, 12], ['ugurcuk', 3, 5, 12], ['kuzucuk', 3, 5, 8]],
    npc: [
      { id: 'elif', x: 7, y: 5, yon: 'sag', stil: STIL.kiz, ad: 'Gezgin Elif', egitmen: { gorus: 4, takim: [['fokurtu', 6], ['kozacik', 6]], para: 300, sozler: ['Hey! Gözlerimiz buluştu, demek ki savaşacağız!'], yenilgi: 'Vay be, çok güçlüsün!', sonra: 'Ormanda tuhaf gri kıyafetli adamlar dolaşıyormuş. Dikkatli ol!' } },
      { id: 'ali', x: 12, y: 17, yon: 'sol', stil: STIL.genc, ad: 'Genç Ali', egitmen: { gorus: 4, takim: [['pofuduk', 4], ['esintik', 5]], para: 200, sozler: ['Ottomonlarım yeni yakalandı ama çok hevesliler!'], yenilgi: 'Olamaz! Kaybettim...', sonra: 'Daha çok çalışıp seni yeneceğim!' } },
      { id: 'yasli', x: 13, y: 22, yon: 'asagi', stil: STIL.yasli, sozler: ['Gençken ben de ottomon avcısıydım...', 'Taş tipi; ateşi de rüzgârı da durdurur. Rüzgâr ise bitkileri savurur.'] },
      { id: 'deniz2', x: 10, y: 1, yon: 'asagi', stil: STIL.deniz, ad: 'Deniz', gorunur: () => B().deniz1 && !B().deniz2, ozel: () => deniz2Olay() }
    ],
    engel: [{ x: 9, y: 1, aktif: () => B().deniz1 && !B().deniz2, olay: () => deniz2Olay() }, { x: 9, y: 0, aktif: () => !B().deniz2, olay: () => deniz2Olay() }, { x: 10, y: 0, aktif: () => !B().deniz2, olay: () => deniz2Olay() }],
    esya: [{ id: 'c1', x: 17, y: 12, esya: 'kure', adet: 2 }, { id: 'c2', x: 2, y: 21, esya: 'iksir', adet: 1 }],
    tabela: { '7,23': 'ÇAYIR YOLU — Kuzey: Fısıltı Ormanı · Güney: Gündoğdu Kasabası' }
  },
  orman: {
    ad: 'Fısıltı Ormanı', zemin: '.', kenar: 'T', muzik: 'orman', arka: 'orman', ortam: 'yaprak', kuzey: 'liman', guney: 'cayir',
    vahsi: [['kozacik', 5, 8, 20], ['kozalak', 7, 9, 8], ['mantarcik', 6, 9, 20], ['citircik', 6, 9, 15], ['kedicik', 6, 8, 12], ['esintik', 6, 9, 12], ['hayaletcik', 7, 9, 8], ['pofuduk', 6, 8, 5], ['baykuscuk', 7, 9, 12], ['ugurcuk', 6, 8, 8], ['aricik', 6, 9, 8]],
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
      { id: 'dalga', x: 12, y: 5, yon: 'asagi', stil: STIL.dalga, ad: 'Usta Dalga', egitmen: { gorus: 0, muzik: 'boss', takim: [['fokurtu', 15], ['foki', 16], ['golkurbaga', 19]], para: 2000, rozet: 'dalga', sozler: ['Liman Er Meydanı\'na hoş geldin! Ben Usta Dalga.', 'Denizler kadar derin ve dalgalar kadar güçlüyüm. Hazır mısın?'], yenilgi: 'Harika bir savaştı! Dalga Rozeti\'ni hak ettin!', sonra: 'Sis Örgütü\'nün üssü Kristal Mağarası\'ndaymış. Doğudaki Sahil Yolu\'ndan git!' } },
      { id: 'bekci', x: 17, y: 9, yon: 'sag', stil: STIL.bekci, sozler: ['Sahil Yolu tehlikeli. Usta Dalga\'nın rozeti olmayan geçemez!'], ozel: () => rozetSayisi() >= 1 ? say('Bekçi: Dalga Rozeti! Geçebilirsin, iyi yolculuklar!') : say('Bekçi: Sahil Yolu tehlikeli. Usta Dalga\'nın rozeti olmayan geçemez!') },
      { id: 'sis4', x: 20, y: 4, yon: 'sol', stil: STIL.sis, ad: 'Sis Askeri', gorunur: () => !O.yenilen.sis4, egitmen: { gorus: 2, takim: [['pilcik', 15], ['kazicik', 16]], para: 700, sozler: ['Balıkçının teknesini arıyorduk... Deniz Kristali burada bir yerde olmalı!'], yenilgi: 'Planımız suya düştü!', sonrasi: async () => { await say('Sis Askeri: Hah! Önemli değil. Komutan Duman, Toprak Kristali\'ni çoktan mağarada buldu!'); await say('Sis Askeri kaçtı!'); } } },
      { id: 'balikci2', x: 22, y: 4, yon: 'sol', stil: STIL.balikci, sozler: ['Balıkçı: Sağ ol evlat! O gri adamlar teknemi didik didik etti.', 'Balıkçı: Deniz Kristali\'ni Usta Dalga koruyor. Merak etme, güvende!'] },
      { id: 'kiz2', x: 6, y: 14, yon: 'asagi', stil: STIL.kiz, sozler: ['Er Meydanı\'ndaki Usta Dalga su tipi ottomonlar kullanır.', 'Bitki ya da elektrik tipi bir ottomonun varsa işin kolay!'] },
      { id: 'hemsire', x: 5, y: 8, yon: 'asagi', stil: STIL.hemsire, sozler: ['Şifahane\'ye girip ottomonlarını iyileştirebilirsin. Kubbeli bina orası.', 'Ayrıca mermer çeşmenin suyu da yorgunluğu alır derler!'] }
    ],
    engel: [{ x: 18, y: 8, aktif: () => rozetSayisi() < 1, olay: () => say('Bekçi: Dur! Sahil Yolu tehlikeli. Önce Usta Dalga\'yı yenip rozetini al!') }, { x: 18, y: 9, aktif: () => rozetSayisi() < 1, olay: () => say('Bekçi: Dur! Sahil Yolu tehlikeli. Önce Usta Dalga\'yı yenip rozetini al!') }],
    esya: [{ id: 'l1', x: 16, y: 11, esya: 'super', adet: 1 }],
    tabela: { '11,17': 'LİMAN KENTİ — Denizin kalbi. Er Meydanı kuzeyde, Şifahane ve Çarşı batıda.' }
  },
  sahil: {
    ad: 'Sahil Yolu', zemin: 'K', kenar: 'T', muzik: 'sahil', arka: 'sahil', bati: 'liman',
    isinlar: { '28,7': ['magara', 1, 19, 'sag'] },
    vahsi: [['fokurtu', 14, 18, 20], ['foki', 14, 18, 20], ['yilancik', 15, 17, 5], ['esintik', 15, 18, 10], ['firtinakus', 17, 19, 5], ['pilcik', 14, 17, 15], ['kazicik', 15, 18, 15], ['kedicik', 15, 17, 10], ['balikcik', 14, 17, 16], ['salyancik', 14, 16, 8], ['pengucuk', 14, 16, 5]],
    npc: [
      { id: 'ece', x: 8, y: 8, yon: 'asagi', stil: STIL.yuzucu, ad: 'Yüzücü Ece', egitmen: { gorus: 3, takim: [['foki', 16], ['fokurtu', 17]], para: 700, sozler: ['Denizin tadını çıkarıyordum ki sen geldin!'], yenilgi: 'Suya düştüm resmen!', sonra: 'Mağara doğuda, kayalıkların içinde.' } },
      { id: 'riza', x: 18, y: 6, yon: 'asagi', stil: STIL.balikci, ad: 'Balıkçı Rıza', egitmen: { gorus: 4, takim: [['yilancik', 17], ['fokurtu', 16]], para: 800, sozler: ['Oltama bak! Bugün nadir bir ottomon yakaladım!'], yenilgi: 'Ağlarım boş kaldı...', sonra: 'Suyılan çok nadir bir ottomon. Büyüyünce ejdere dönüşürmüş!' } },
      { id: 'mert', x: 24, y: 8, yon: 'sol', stil: STIL.kampci, ad: 'Kampçı Mert', egitmen: { gorus: 4, takim: [['kazicik', 17], ['pilcik', 18]], para: 800, sozler: ['Kamp ateşimin başına izinsiz gelen kim?'], yenilgi: 'Ateşim söndü...', sonra: 'Mağarada gri adamlar gördüm. Bir şeyler kazıyorlardı.' } }
    ],
    esya: [{ id: 's1', x: 15, y: 3, esya: 'super', adet: 1 }, { id: 's2', x: 26, y: 11, esya: 'superKure', adet: 2 }],
    tabela: { '2,7': 'SAHİL YOLU — Doğu: Kristal Mağarası' }
  },
  magara: {
    ad: 'Kristal Mağarası', zemin: 'C', kenar: 'c', muzik: 'magara', arka: 'magara', ortam: 'karanlik', heryer: 'C',
    isinlar: { '0,19': ['sahil', 27, 7, 'sol'], '8,0': ['volkan', 10, 24, 'yukari'] },
    vahsi: [['cakilcan', 18, 23, 25], ['kazicik', 18, 22, 20], ['hayaletcik', 19, 23, 15], ['pilcik', 19, 22, 15], ['tunelci', 22, 24, 8], ['kayadev', 22, 24, 5], ['fenercik', 20, 22, 12], ['yarasacik', 18, 22, 18], ['camurcuk', 18, 21, 8], ['robocuk', 19, 22, 5]],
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
    vahsi: [['kozcuk', 25, 30, 25], ['alevkertenkele', 28, 31, 8], ['kayadev', 27, 30, 15], ['fenercik', 26, 30, 15], ['simsekkirpi', 28, 31, 12], ['citircik', 25, 28, 10], ['sarjor', 27, 30, 10], ['tunelci', 27, 30, 5], ['gecekanat', 28, 31, 8]],
    npc: [
      { id: 'alev', x: 15, y: 20, yon: 'asagi', stil: STIL.alev, ad: 'Usta Alev', egitmen: { gorus: 0, muzik: 'boss', takim: [['kozcuk', 29], ['alevkertenkele', 31], ['alazkurt', 31], ['volkankurt', 34]], para: 4000, rozet: 'alev', sozler: ['Kor Köyü\'ne hoş geldin! Ben Usta Alev!', 'Yüreğindeki ateş ne kadar güçlü? Görelim bakalım!'], yenilgi: 'Ateşin beni bile yaktı! Alev Rozeti senin!', sonra: 'Kül denen komutan zirveye giden yolu tutuyor. Dikkat et!' } },
      { id: 'satici', x: 5, y: 21, yon: 'asagi', stil: STIL.satici, ad: 'Gezgin Satıcı', ozel: () => market() },
      { id: 'sis6', x: 13, y: 10, yon: 'sol', stil: STIL.sis, ad: 'Sis Askeri', egitmen: { gorus: 3, takim: [['fenercik', 28], ['kozcuk', 29]], para: 1100, sozler: ['Burası çok sıcak ama emir emirdir!'], yenilgi: 'Erimiş gibiyim...', sonra: 'Komutan Kül Ateş Kristali\'ni almak için zirvede.' } },
      { id: 'sena', x: 7, y: 12, yon: 'sag', stil: STIL.dagci, ad: 'Dağcı Sena', egitmen: { gorus: 2, takim: [['kayadev', 29], ['simsekkirpi', 29]], para: 1100, sozler: ['Bu volkana tırmanan ilk kişi ben olacağım!'], yenilgi: 'Zirve uzakta kaldı...', sonra: 'Lav nehirlerine yaklaşma, botların erir!' } },
      { id: 'kul', x: 10, y: 2, yon: 'asagi', stil: STIL.komutan, ad: 'Komutan Kül', gorunur: () => !B().kul, egitmen: { gorus: 2, muzik: 'boss', takim: [['alevkertenkele', 31], ['ruhfener', 32], ['ejderkor', 34]], para: 3500, sozler: ['Duman\'ı yenen çocuk sen misin?', 'Ben Komutan Kül! Ateş Kristali artık bizim. Seni küle çevireceğim!'], yenilgi: 'Küllerim savruldu...', sonrasi: async () => { B().kul = 1; await say('Komutan Kül: Dört kristalden üçü Baron\'da! Sonuncusu da çok yakında...'); await say('Komutan Kül: Gök Tapınağı\'nda Billur Ejderi uyandığında tüm dünya sise gömülecek!'); await say('Komutan Kül kül olup rüzgârla dağıldı!'); } } }
    ],
    engel: [{ x: 11, y: 2, aktif: () => !B().kul, olay: () => { const n = HARITALAR.volkan.npc.find(n => n.id === 'kul'); n.yon = 'sag'; return egitmenSavasi(n); } }],
    esya: [{ id: 'v1', x: 2, y: 8, esya: 'hiper', adet: 1 }, { id: 'v2', x: 19, y: 13, esya: 'ultraKure', adet: 2 }],
    tabela: { '8,23': 'KOR KÖYÜ — Kızıl Volkan\'ın eteğinde. Zirve kuzeyde.' }
  },
  karli: {
    ad: 'Karlı Zirve', zemin: 'N', kenar: 'n', muzik: 'kar', arka: 'kar', ortam: 'kar', guney: 'volkan', kuzey: 'yayla', magaza: 'karli',
    vahsi: [['kartopu', 32, 36, 25], ['buzayi', 35, 38, 10], ['foki', 32, 35, 12], ['buzfok', 35, 38, 10], ['golgecan', 34, 37, 12], ['firtinakus', 34, 38, 12], ['ruhfener', 36, 38, 10], ['pamukkulak', 33, 36, 9], ['pengucuk', 32, 35, 14], ['buzpengu', 35, 38, 8]],
    npc: [
      { id: 'kirag', x: 5, y: 22, yon: 'asagi', stil: STIL.kirag, ad: 'Usta Kırağı', egitmen: { gorus: 0, muzik: 'boss', takim: [['buzfok', 37], ['buzayi', 38], ['golgecan', 38], ['kutupdev', 41]], para: 5000, rozet: 'kirag', sozler: ['Buzyaka Er Meydanı\'na hoş geldin. Ben Usta Kırağı.', 'Karın sessizliği, buzun keskinliği... İkisini de hissedeceksin!'], yenilgi: 'Buzlarım eridi... Kırağı Rozeti senin!', sonra: 'Dört rozetin var! Yayla Bekçisi artık seni kuzeye geçirir. Gök Tapınağı\'na girmek içinse sekiz rozet gerekiyor.' } },
      { id: 'satici2', x: 14, y: 22, yon: 'asagi', stil: STIL.satici, ad: 'Gezgin Satıcı', ozel: () => market() },
      { id: 'can', x: 17, y: 9, yon: 'sol', stil: STIL.kayakci, ad: 'Kayakçı Can', egitmen: { gorus: 4, takim: [['kartopu', 34], ['buzayi', 35]], para: 1400, sozler: ['Pistten çekil! Ya da savaş!'], yenilgi: 'Düştüm, kalktım, yine kaybettim!', sonra: 'Zirvenin üstünde dev bir tapınak var. Hiç içine giren olmamış.' } },
      { id: 'deniz3', x: 10, y: 6, yon: 'asagi', stil: STIL.deniz, ad: 'Deniz', gorunur: () => B().deniz2 && !B().deniz3, ozel: () => deniz3Olay() },
      { id: 'bekci2', x: 12, y: 1, yon: 'sol', stil: STIL.bekci, ad: 'Yayla Bekçisi', ozel: () => rozetSayisi() >= 4 ? say('Yayla Bekçisi: Dört rozet! Geçebilirsin. Kuzeyde Rüzgâr Yaylası ve Şimşekkent var.') : say(`Yayla Bekçisi: Kuzeydeki yaylaya yalnızca dört rozeti olanlar geçebilir. Sende ${rozetSayisi()} tane var.`) }
    ],
    tetik: [{ alan: [1, 7, 20, 8], aktif: () => B().deniz2 && !B().deniz3, olay: () => deniz3Olay() }],
    engel: [{ x: 10, y: 0, aktif: () => rozetSayisi() < 4, olay: () => say(`Yayla Bekçisi: Dur! Kuzeydeki yaylaya yalnızca dört rozeti olanlar geçebilir. Sende ${rozetSayisi()} tane var.`) }, { x: 11, y: 0, aktif: () => rozetSayisi() < 4, olay: () => say(`Yayla Bekçisi: Dur! Kuzeydeki yaylaya yalnızca dört rozeti olanlar geçebilir. Sende ${rozetSayisi()} tane var.`) }],
    esya: [{ id: 'k1', x: 3, y: 3, esya: 'ultraKure', adet: 3 }, { id: 'k2', x: 19, y: 16, esya: 'hiper', adet: 2 }, { id: 'k3', x: 3, y: 10, esya: 'canlandir', adet: 1 }],
    tabela: { '12,23': 'BUZYAKA KÖYÜ — Kuzey: Rüzgâr Yaylası' }
  },
  yayla: {
    ad: 'Rüzgâr Yaylası', zemin: '.', kenar: 'T', muzik: 'yayla', arka: 'yayla', ortam: 'yaprak', guney: 'karli', dogu: 'simsek',
    vahsi: [['bulutkoc', 36, 40, 18], ['balarisi', 36, 40, 16], ['ugurbocek', 36, 39, 14], ['gecebaykus', 37, 40, 14], ['firtinakus', 37, 40, 10], ['kuzucuk', 30, 34, 10], ['aricik', 28, 32, 8], ['pamukkulak', 36, 39, 10]],
    npc: [
      { id: 'oya', x: 7, y: 7, yon: 'sag', stil: STIL.kiz, ad: 'Yaylacı Oya', egitmen: { gorus: 4, takim: [['bulutkoc', 38], ['balarisi', 39]], para: 1600, sozler: ['Yaylanın rüzgârı ottomonlarımı çok güçlendirdi!'], yenilgi: 'Rüzgârım kesildi...', sonra: 'Doğudaki Şimşekkent\'te Usta Volt var. Elektrik tipine dikkat!' } },
      { id: 'kaan', x: 12, y: 17, yon: 'sol', stil: STIL.genc, ad: 'Genç Kaan', egitmen: { gorus: 4, takim: [['firtinakus', 38], ['ugurbocek', 38], ['gecebaykus', 39]], para: 1600, sozler: ['Rakip arıyordum, tam zamanında geldin!'], yenilgi: 'Daha çok antrenman lazım...', sonra: 'Uğurböcekleri görene şans getirirmiş. Bana getirmedi ama!' } },
      { id: 'sis9', x: 17, y: 4, yon: 'asagi', stil: STIL.sis, ad: 'Sis Askeri', egitmen: { gorus: 1, takim: [['gecekanat', 39], ['sarjor', 39]], para: 1700, sozler: ['Baron\'un emriyle Şimşekkent\'in elektriğini çalacağız!'], yenilgi: 'Elektriğim kesildi!', sonra: 'Komutan Pus bataklıkta. Oradan kimse geçemez!' } },
      { id: 'coban', x: 5, y: 24, yon: 'yukari', stil: STIL.coban, sozler: ['Çoban Hüseyin: Kuzucuklarım bu yaylada otlar. Yünleri bulut kadar yumuşaktır!', 'Çoban Hüseyin: Büyüyünce Bulutkoç olur, sonra da fırtınaları yöneten Fırtınakoç!'] }
    ],
    esya: [{ id: 'y1', x: 19, y: 13, esya: 'ultraKure', adet: 2 }, { id: 'y2', x: 2, y: 15, esya: 'hiper', adet: 1 }, { id: 'y3', x: 20, y: 1, esya: 'canlandir', adet: 1 }],
    tabela: { '9,23': 'RÜZGÂR YAYLASI — Doğu: Şimşekkent · Güney: Buzyaka Köyü' }
  },
  simsek: {
    ad: 'Şimşekkent', zemin: '.', kenar: 'T', muzik: 'sehir', arka: 'sehir', bati: 'yayla', kuzey: 'bataklik', magaza: 'ust',
    vahsi: [['robocuk', 38, 41, 30], ['robotek', 41, 43, 10], ['pilcik', 38, 40, 15], ['sarjor', 40, 43, 10], ['balikcik', 38, 41, 15], ['voltbalik', 41, 43, 10], ['citircik', 38, 40, 10]],
    npc: [
      { id: 'volt', x: 17, y: 4, yon: 'asagi', stil: STIL.volt, ad: 'Usta Volt', egitmen: { gorus: 0, muzik: 'boss', takim: [['sarjor', 44], ['voltbalik', 45], ['simsekkirpi', 45], ['titanbot', 46], ['megavolt', 48]], para: 6000, rozet: 'volt', sozler: ['Şimşekkent Er Meydanı\'na hoş geldin! Ben Usta Volt!', 'Bu şehrin bütün ışıkları benim ottomonlarımın enerjisiyle yanar. Çarpılmaya hazır ol!'], yenilgi: 'Şok oldum! Volt Rozeti senin!', sonra: 'Sis Örgütü kuzeydeki Sisli Bataklık\'ta bir şeyler çeviriyor. Dikkatli ol!' } },
      { id: 'nil', x: 5, y: 8, yon: 'sag', stil: STIL.bilimci, ad: 'Bilimci Nil', egitmen: { gorus: 4, takim: [['robotek', 43], ['sarjor', 43]], para: 1800, sozler: ['Robotlarımın verimlilik testine katılır mısın? Katılacaksın!'], yenilgi: 'Hesaplarımda hata var!', sonra: 'Robocuklar şehrin parkındaki çimenlerde dolaşır. Hurda ararlar.' } },
      { id: 'efe', x: 20, y: 13, yon: 'sol', stil: STIL.kampci, ad: 'Teknisyen Efe', egitmen: { gorus: 4, takim: [['voltbalik', 43], ['simsekkirpi', 44]], para: 1800, sozler: ['Kabloları tamir ediyordum. Ara vermek iyi olur!'], yenilgi: 'Sigortalar attı...', sonra: 'Voltbalık suda yaşar ama elektrik tipidir. İlginç değil mi?' } },
      { id: 'hemsire2', x: 4, y: 6, yon: 'asagi', stil: STIL.hemsire, sozler: ['Şifahane kubbeli bina. Çarşı da küçük kubbeli, tenteli olan!', 'Şehrin lambaları ottomonlar sayesinde hiç sönmez.'] },
      { id: 'cocuk2', x: 13, y: 16, yon: 'sol', stil: STIL.cocuk, sozler: ['Usta Volt çok havalı! Saçları hep diken diken!', 'Taş tipi ottomonlara elektrik hiç işlemez. Bunu bil!'] }
    ],
    esya: [{ id: 'si1', x: 22, y: 8, esya: 'superKure', adet: 3 }, { id: 'si2', x: 1, y: 17, esya: 'sifaOtu', adet: 2 }],
    tabela: { '10,6': 'ŞİMŞEKKENT — Asla kararmayan şehir. Kuzey: Sisli Bataklık' }
  },
  bataklik: {
    ad: 'Sisli Bataklık', zemin: 'j', kenar: 'T', muzik: 'bataklik', arka: 'bataklik', ortam: 'sis', guney: 'simsek', bati: 'perili', magaza: 'ust',
    vahsi: [['salyancik', 40, 43, 15], ['kabukcan', 43, 46, 10], ['camurcuk', 40, 43, 15], ['balcikdev', 43, 46, 10], ['golkurbaga', 42, 45, 12], ['sporcuk', 42, 45, 12], ['yarasacik', 40, 43, 10], ['gecekanat', 43, 46, 8], ['fokurtu', 40, 42, 8]],
    npc: [
      { id: 'yosun', x: 11, y: 4, yon: 'asagi', stil: STIL.yosun, ad: 'Usta Yosun', egitmen: { gorus: 0, muzik: 'boss', takim: [['kabukcan', 47], ['balcikdev', 47], ['mantarbaba', 48], ['bataklikral', 49], ['yosunkale', 51]], para: 7000, rozet: 'yosun', sozler: ['Bataklık Er Meydanı\'na hoş geldin. Ben Usta Yosun.', 'Bataklık sabırlıdır; kökler yavaş ama derin büyür. Bakalım sen ne kadar dayanıklısın!'], yenilgi: 'Köklerim söküldü... Yosun Rozeti senin!', sonra: 'Batıdaki Ayışığı Kasabası\'nda hiç güneş doğmaz. Orada Usta Gölge seni bekler.' } },
      { id: 'pus', x: 1, y: 15, yon: 'sag', stil: STIL.komutan, ad: 'Komutan Pus', gorunur: () => !B().pus, egitmen: { gorus: 3, muzik: 'boss', takim: [['gecekanat', 46], ['balcikdev', 46], ['kabusdev', 47]], para: 4500, sozler: ['Bu sisi ben yaydım! Bataklıktan kimse geçemez!', 'Ben Komutan Pus! Baron, kristallerin gücünü Gök Tapınağı\'nda topluyor. Seni ona ulaştırmayacağım!'], yenilgi: 'Sisim... dağılıyor...', sonrasi: () => pusSonrasi() } },
      { id: 'tuna', x: 8, y: 13, yon: 'sag', stil: STIL.balikci, ad: 'Balıkçı Tuna', egitmen: { gorus: 3, takim: [['bataklikral', 45], ['voltbalik', 45]], para: 2000, sozler: ['Bu sisli sularda en iyi balıkçı benim!'], yenilgi: 'Oltam çamura saplandı...', sonra: 'Salyancıklar yağmurdan sonra kabuklarından çıkar.' } },
      { id: 'sis10', x: 15, y: 7, yon: 'sol', stil: STIL.sis, ad: 'Sis Askeri', egitmen: { gorus: 3, takim: [['golgecan', 45], ['balcikdev', 45]], para: 2000, sozler: ['Sisin içinde kaybolmak ister misin?'], yenilgi: 'Ben kayboldum galiba...', sonra: 'Komutan Pus batı çıkışını tutuyor.' } },
      { id: 'satici3', x: 9, y: 5, yon: 'asagi', stil: STIL.satici, ad: 'Gezgin Satıcı', ozel: () => market() },
      { id: 'kurbagaci', x: 20, y: 22, yon: 'sol', stil: STIL.yasli, sozler: ['Bu sis doğal değil evlat. Gri giysililer geldiğinden beri bataklık hiç açılmadı.', 'Çamurcuklar bataklığın dibinde uyur. Üstlerine basma!'] }
    ],
    engel: [{ x: 1, y: 16, aktif: () => !B().pus, olay: () => { const n = HARITALAR.bataklik.npc.find(n => n.id === 'pus'); n.yon = 'asagi'; return egitmenSavasi(n); } }],
    esya: [{ id: 'b1', x: 21, y: 13, esya: 'hiper', adet: 2 }, { id: 'b2', x: 2, y: 13, esya: 'ultraKure', adet: 2 }, { id: 'b3', x: 22, y: 1, esya: 'canlandir', adet: 1 }],
    tabela: { '13,21': 'SİSLİ BATAKLIK — Batı: Ayışığı Kasabası · Güney: Şimşekkent' }
  },
  perili: {
    ad: 'Ayışığı Kasabası', zemin: '.', kenar: 't', muzik: 'perili', arka: 'perili', ortam: 'gece', dogu: 'bataklik', kuzey: 'zirve', magaza: 'ust',
    vahsi: [['golgecan', 45, 48, 18], ['ruhfener', 45, 48, 16], ['kuklacan', 45, 48, 18], ['bezbebek', 40, 44, 10], ['gecekanat', 45, 48, 14], ['gecebaykus', 45, 48, 14], ['hayaletcik', 40, 43, 10]],
    npc: [
      { id: 'golge', x: 15, y: 5, yon: 'asagi', stil: STIL.golge, ad: 'Usta Gölge', egitmen: { gorus: 0, muzik: 'boss', takim: [['kuklacan', 51], ['gecekanat', 51], ['ruhfener', 52], ['kabusdev', 53], ['kuklausta', 55]], para: 8000, rozet: 'golge', sozler: ['Ayışığı Er Meydanı\'na hoş geldin... Ben Usta Gölge.', 'Gölgeler her yerdedir; ışığın olduğu her yerde. Korkunu yenebilecek misin?'], yenilgi: 'Işığın gölgelerimi dağıttı... Gölge Rozeti senin.', sonra: 'Kuzeydeki Ejder Zirvesi\'nde son usta, Usta Ejder bekliyor.' } },
      { id: 'leyla', x: 13, y: 7, yon: 'sol', stil: STIL.medyum, ad: 'Medyum Leyla', egitmen: { gorus: 3, takim: [['kuklacan', 49], ['golgecan', 49]], para: 2200, sozler: ['Kartlarım geleceğini gösteriyor... Bir yenilgi görüyorum!'], yenilgi: 'Kartlarım yanılmış!', sonra: 'Bezbebekler eski oyuncaklara ruh girmesiyle doğarmış.' } },
      { id: 'cemil', x: 1, y: 18, yon: 'sag', stil: STIL.yasli, ad: 'Mezarcı Cemil', egitmen: { gorus: 2, takim: [['ruhfener', 48], ['gecebaykus', 48], ['hayaletcik', 47]], para: 2200, sozler: ['Gece yarısı mezarlıkta ne işin var?'], yenilgi: 'Hayaletler bile senden korkar!', sonra: 'Gecebaykuşlar burada nöbet tutar.' } },
      { id: 'sis11', x: 18, y: 14, yon: 'asagi', stil: STIL.sis, ad: 'Sis Askeri', egitmen: { gorus: 2, takim: [['kabusdev', 49], ['gecekanat', 49]], para: 2300, sozler: ['Karanlık bizim dostumuz!'], yenilgi: 'Biri ışıkları açsın!', sonra: 'Baron tapınakta tören hazırlığında...' } },
      { id: 'kiz3', x: 6, y: 6, yon: 'asagi', stil: STIL.kiz, sozler: ['Bu kasabada hiç güneş doğmaz. Ama ay ışığı çok güzel, değil mi?', 'Mezarlıktaki çimenlerde ruh tipi ottomonlar dolaşıyor...'] },
      { id: 'satici4', x: 19, y: 6, yon: 'asagi', stil: STIL.satici, ad: 'Gezgin Satıcı', ozel: () => market() }
    ],
    esya: [{ id: 'p1', x: 20, y: 1, esya: 'hiper', adet: 2 }, { id: 'p2', x: 20, y: 20, esya: 'ultraKure', adet: 3 }, { id: 'p3', x: 2, y: 9, esya: 'canlandir', adet: 1 }],
    tabela: { '9,3': 'AYIŞIĞI KASABASI — Kuzey: Ejder Zirvesi · Doğu: Sisli Bataklık' }
  },
  zirve: {
    ad: 'Ejder Zirvesi', zemin: 'd', kenar: 'x', muzik: 'zirve', arka: 'zirve', ortam: 'kar', guney: 'perili', kuzey: 'tapinak', magaza: 'ust',
    vahsi: [['pulcan', 50, 53, 6], ['ejdercik', 46, 49, 6], ['kasirgakartal', 50, 53, 12], ['dagzirh', 50, 53, 12], ['firtinakoc', 50, 53, 12], ['kraliceari', 50, 53, 10], ['kalkanbocek', 50, 53, 10], ['imparatorpengu', 50, 53, 8], ['kayadev', 48, 51, 12], ['firtinakus', 48, 51, 12]],
    npc: [
      { id: 'ejder', x: 16, y: 19, yon: 'asagi', stil: STIL.ejderusta, ad: 'Usta Ejder', egitmen: { gorus: 0, muzik: 'boss', takim: [['pulcan', 55], ['derinyilan', 55], ['ejderkor', 56], ['denizejderi', 57], ['gokejder', 59]], para: 10000, rozet: 'ejder', sozler: ['Ejder Zirvesi\'ne kadar gelmişsin. Ben Usta Ejder, ustaların sonuncusu.', 'Ejderler yalnızca kendilerine layık olanı tanır. Göster bakalım!'], yenilgi: 'Ejderlerim seni kabul etti... Ejder Rozeti senin!', sonra: 'Sekiz rozet! Artık Zirve Bekçisi seni Gök Tapınağı\'na geçirecek. Baron\'u durdur!' } },
      { id: 'bora', x: 12, y: 9, yon: 'sol', stil: STIL.dagci, ad: 'Ejderci Bora', egitmen: { gorus: 2, takim: [['pulcan', 51], ['alevkertenkele', 51]], para: 2500, sozler: ['Ejderlerin izini sürüyorum. Önce sana bir bakayım!'], yenilgi: 'Ejder gibi güçlüsün!', sonra: 'Ejdercikler çok nadirdir. Sabırlı ol.' } },
      { id: 'mira', x: 9, y: 15, yon: 'sag', stil: STIL.kayakci, ad: 'Dağcı Mira', egitmen: { gorus: 2, takim: [['dagzirh', 51], ['imparatorpengu', 52]], para: 2500, sozler: ['Zirveye çıkmadan önce beni geçmelisin!'], yenilgi: 'Ayağım kaydı!', sonra: 'Yukarıda rüzgâr çok sert esiyor.' } },
      { id: 'sis12', x: 12, y: 22, yon: 'sol', stil: STIL.sis, ad: 'Sis Askeri', egitmen: { gorus: 2, takim: [['karanlikkanat', 52], ['titanbot', 52]], para: 2600, sozler: ['Zirveden öteye geçemezsin!'], yenilgi: 'Baron bana çok kızacak...', sonra: 'Tören neredeyse tamamlandı. Hah!' } },
      { id: 'deniz4', x: 10, y: 6, yon: 'asagi', stil: STIL.deniz, ad: 'Deniz', gorunur: () => B().deniz3 && !B().deniz4, ozel: () => deniz4Olay() },
      { id: 'satici5', x: 5, y: 20, yon: 'asagi', stil: STIL.satici, ad: 'Gezgin Satıcı', ozel: () => market() },
      { id: 'kesis', x: 3, y: 9, yon: 'sag', stil: STIL.kesis, sozler: ['Keşiş: Efsaneye göre Billur Ejderi bu dağın üstünde, gökyüzüne en yakın yerde uyur.', 'Keşiş: Yalnızca sekiz ustanın da onayını almış biri tapınağa girebilir.'] },
      { id: 'bekci3', x: 12, y: 1, yon: 'sol', stil: STIL.bekci, ad: 'Zirve Bekçisi', ozel: () => rozetSayisi() >= 8 ? say('Zirve Bekçisi: Sekiz rozet... Sen gerçek bir kahramansın. Billur Ejderi\'ni kurtar!') : say(`Zirve Bekçisi: Gök Tapınağı\'na yalnızca sekiz rozeti olanlar girebilir. Sende ${rozetSayisi()} tane var.`) }
    ],
    tetik: [{ alan: [1, 7, 20, 8], aktif: () => B().deniz3 && !B().deniz4, olay: () => deniz4Olay() }],
    engel: [{ x: 10, y: 0, aktif: () => rozetSayisi() < 8, olay: () => say(`Zirve Bekçisi: Dur! Gök Tapınağı\'na yalnızca sekiz rozeti olanlar girebilir. Sende ${rozetSayisi()} tane var.`) }, { x: 11, y: 0, aktif: () => rozetSayisi() < 8, olay: () => say(`Zirve Bekçisi: Dur! Gök Tapınağı\'na yalnızca sekiz rozeti olanlar girebilir. Sende ${rozetSayisi()} tane var.`) }],
    esya: [{ id: 'z1', x: 2, y: 2, esya: 'hiper', adet: 3 }, { id: 'z2', x: 20, y: 10, esya: 'ultraKure', adet: 3 }, { id: 'z3', x: 2, y: 24, esya: 'canlandir', adet: 2 }],
    tabela: { '9,23': 'EJDER ZİRVESİ — Kuzey: Gök Tapınağı. Yalnızca sekiz rozetliler!' }
  },
  tapinak: {
    ad: 'Gök Tapınağı', zemin: 'm', kenar: 'U', muzik: 'tapinak', arka: 'tapinak', ortam: 'isilti', guney: 'zirve',
    vahsi: [['kasirgakartal', 52, 56, 8], ['gecefener', 52, 56, 6], ['kabusdev', 52, 56, 6], ['derinyilan', 52, 56, 8], ['yildirimkirpi', 52, 56, 6], ['megavolt', 52, 56, 6], ['kutupdev', 52, 56, 6], ['mantarbaba', 52, 56, 6], ['bulutbey', 52, 56, 6], ['aslanbey', 52, 56, 6], ['morsdev', 52, 56, 4], ['yeraltikral', 52, 56, 4], ['bataklikral', 52, 56, 4], ['dagzirh', 52, 56, 4],
      ['firtinakoc', 52, 56, 5], ['kraliceari', 52, 56, 5], ['titanbot', 52, 56, 4], ['firtinabalik', 52, 56, 4], ['yosunkale', 52, 56, 4], ['bataklikdev', 52, 56, 4], ['kuklausta', 52, 56, 4], ['karanlikkanat', 52, 56, 5], ['imparatorpengu', 52, 56, 4], ['bilgebaykus', 52, 56, 4], ['kalkanbocek', 52, 56, 4], ['gokejder', 54, 56, 2]],
    npc: [
      { id: 'sis7', x: 6, y: 15, yon: 'sag', stil: STIL.sis, ad: 'Sis Askeri', egitmen: { gorus: 3, takim: [['kabusdev', 56], ['megavolt', 56]], para: 3500, sozler: ['Tören başlamak üzere! Kimse Baron\'u rahatsız edemez!'], yenilgi: 'Tören... bozulacak...', sonra: 'Baron, Billur Ejderi\'ni uyandırıyor. Artık çok geç!' } },
      { id: 'sis8', x: 13, y: 10, yon: 'sol', stil: STIL.sis, ad: 'Sis Askeri', egitmen: { gorus: 3, takim: [['gecefener', 57], ['bataklikral', 57]], para: 3500, sozler: ['Buraya kadar gelebildiğine inanamıyorum!'], yenilgi: 'Sis... dağılıyor...', sonra: 'Baron... onu yenemezsin...' } },
      { id: 'baron', x: 10, y: 4, yon: 'asagi', stil: STIL.baron, ad: 'Baron Karasis', gorunur: () => !B().baron, egitmen: { gorus: 3, muzik: 'boss', takim: [['kabusdev', 60], ['karanlikkanat', 60], ['megavolt', 61], ['dagzirh', 61], ['denizejderi', 62], ['gecefener', 64]], para: 15000, sozler: ['Demek sen o meşhur çocuksun... Sekiz rozet, öyle mi?', 'Dört kristali topladım. Billur Ejderi uyandığında bütün ottomonlar benim emrime girecek!', 'Dünya sonsuz bir sisin içinde, benim kurallarımla yaşayacak!', 'Önce seni ortadan kaldırayım. Gel bakalım!'], yenilgi: 'Hayır... HAYIR! Bu nasıl olur?!', sonrasi: () => finalOlay() } }
    ],
    esya: [{ id: 't1', x: 2, y: 3, esya: 'hiper', adet: 2 }, { id: 't2', x: 17, y: 21, esya: 'canlandir', adet: 2 }],
    tabela: {}
  }
};
// v8: haritalar büyüdü. Eski (çekirdek) koordinatlar, haritanın kaydırma payı kadar ötelenir.
for (const k in HARITALAR) {
  const h = HARITALAR[k], [ox, oy] = HARITA_OFS[k] || [0, 0];
  h.ofs = [ox, oy];
  for (const n of h.npc) { n.x += ox; n.y += oy; }
  for (const e of h.esya || []) { e.x += ox; e.y += oy; }
  for (const e of h.engel || []) { e.x += ox; e.y += oy; }
  for (const t of h.tetik || []) t.alan = [t.alan[0] + ox, t.alan[1] + oy, t.alan[2] + ox, t.alan[3] + oy];
  const tasi = (o, f) => { const r = {}; for (const key in o) { const [x, y] = key.split(',').map(Number); r[(x + ox) + ',' + (y + oy)] = f ? f(o[key]) : o[key]; } return r; };
  if (h.tabela) h.tabela = tasi(h.tabela);
  if (h.isinlar) h.isinlar = tasi(h.isinlar, v => { const o2 = HARITA_OFS[v[0]] || [0, 0]; return [v[0], v[1] + o2[0], v[2] + o2[1], v[3]]; });
}
for (const k in HARITALAR) {
  const h = HARITALAR[k];
  h.satir = HARITA_SATIR[k]; h.W = h.satir[0].length; h.H = h.satir.length;
  h.m = h.satir.map(s => s.split(''));
  h.engel = h.engel || []; h.esya = h.esya || []; h.tetik = h.tetik || []; h.isinlar = h.isinlar || {};
  h.npc.forEach(n => { n.x0 = n.x; n.y0 = n.y; n.yon0 = n.yon; n.harita = k; });
}
vahsiGenislet(HARITALAR);
// ------------------------------ v8: YENİ BÖLGELER ------------------------------
// Tabelalar, gizli bahçeler, saklı eşyalar ve yeni bölgelerin sakinleri/eğitmenleri
const OTO_AD = ['Arda', 'Begüm', 'Cansu', 'Ecrin', 'Furkan', 'Gizem', 'Hakan', 'Irmak', 'Kerem', 'Lale', 'Murat', 'Nazlı', 'Onur', 'Pelin', 'Selin', 'Tolga', 'Umut', 'Yasemin', 'Zehra', 'Barış',
  'Defne', 'Emre', 'Feride', 'Gökhan', 'Harun', 'İlkay', 'Kaya', 'Melis', 'Nehir', 'Ozan', 'Sarp', 'Tuğçe', 'Ufuk', 'Yiğit', 'Aslı', 'Batu', 'Ceren', 'Doruk', 'Elçin', 'Fırat', 'Güneş', 'Hande', 'İpek', 'Koray', 'Mina', 'Oğuz', 'Rana', 'Sinan', 'Toprak', 'Yaren'];
const OTO_SINIF = {
  kasaba: [], cayir: [['Gezgin', 'kiz'], ['Genç', 'genc'], ['Böcekçi', 'avci']], orman: [['Avcı', 'avci'], ['Kampçı', 'kampci'], ['Ormancı', 'yosun']],
  liman: [['Denizci', 'balikci'], ['Yüzücü', 'yuzucu']], sahil: [['Yüzücü', 'yuzucu'], ['Balıkçı', 'balikci']], magara: [['Madenci', 'madenci'], ['Dağcı', 'dagci']],
  volkan: [['Dağcı', 'dagci'], ['Ateşçi', 'alev'], ['Madenci', 'madenci']], karli: [['Kayakçı', 'kayakci'], ['Dağcı', 'dagci']], tapinak: [['Keşiş', 'kesis'], ['Medyum', 'medyum']],
  yayla: [['Yaylacı', 'kiz'], ['Çoban', 'coban'], ['Genç', 'genc']], simsek: [['Bilimci', 'bilimci'], ['Teknisyen', 'kampci']], bataklik: [['Balıkçı', 'balikci'], ['Ormancı', 'yosun']],
  perili: [['Medyum', 'medyum'], ['Mezarcı', 'yasli']], zirve: [['Ejderci', 'dagci'], ['Dağcı', 'kayakci']]
};
const OTO_SOZ = ['Yeni bölgeye hoş geldin! Önce benimle bir savaş!', 'Buraları benim antrenman yerim. Göster bakalım neler yapabildiğini!', 'Ottomonlarım sabırsızlanıyor!', 'Gözlerimiz buluştu, kaçış yok!',
  'Bu patikadan geçen herkes benimle savaşır!', 'Gizli yerleri arıyorum ama önce seninle bir kozumuz var!', 'Rüzgâr bugün savaştan yana esiyor!'];
const OTO_YEN = ['Hay aksi! Çok güçlüymüş.', 'Peki peki, kabul ediyorum, sen kazandın.', 'Ottomonlarımla daha çok çalışmalıyım.', 'Bu kadar hızlı biteceğini düşünmemiştim!', 'Vay be, harikaydın!'];
const OTO_SONRA = ['Ağaçları sallarsan bazen bir şey düşer. Bazen de bir ottomon!', 'Kayaların ve ağaçların dibinde parıltı görürsen A ile incele.', 'Meyve çalıları bir süre sonra yeniden meyve verir.',
  'Her bölgede ağaçların arasında gizli bir bahçe varmış diyorlar. Duvar gibi görünen bir yerden geçiliyormuş!', 'Sandıkları açmayı unutma, içlerinde güzel şeyler olur.', 'Menüdeki haritaya bakarak yolunu bulabilirsin.'];
const SAKIN_SOZ = {
  ortak: ['Bu mahalle yeni kuruldu, her yer pırıl pırıl.', 'Akşamları ottomonlar sokak lambalarının altında toplanır.', 'Ağaçları salla, bakalım ne düşecek!',
    'Gizli bahçelerin girişi ağaç gibi görünürmüş. Yürümeye çalışmadan bilemezsin!', 'Meyve çalılarından topladığın meyveler ottomonlarını iyileştirir.',
    'İlk ottomonun peşinden yürüyor, değil mi? Ne kadar tatlı!', 'Menüdeki 🗺️ Harita ile bütün bölgeyi görebilirsin.', 'Evlere girip sakinlerle konuş; bazen hediye verirler.'],
  kasaba: ['Gündoğdu büyüdü! Yeni mahallelere bak, kuyunun başına git.', 'Bağlar Mahallesi\'nde yeni evler yapıldı.'],
  liman: ['Fener Yolu\'ndan denizi seyretmek çok güzel.', 'Balıkçılar çarşısında her sabah taze balık var.']
};
function otoTakim(vahsi, seed, lvEk) {
  const r = tohum(seed), v = (vahsi || []).filter(x => TUR[x[0]]);
  if (!v.length) return null;
  const n = 2 + Math.floor(r() * 2), t = [];
  for (let i = 0; i < n; i++) { const s = v[Math.floor(r() * v.length)]; t.push([s[0], s[2] + lvEk + Math.floor(r() * 2)]); }
  return t;
}
for (const k in HARITA_EK) {
  const h = HARITALAR[k], ek = HARITA_EK[k]; if (!h) continue;
  h.gizli = ek.gizli; h.gizliKaro = ek.gizliKaro; h.gizliEsya = []; h.yeniKapi = ek.kapilar;
  for (const key in ek.tabela) h.tabela[key] = `${h.ad} — ${ek.tabela[key]}`;
  const r = tohum(k.length * 977 + k.charCodeAt(0) * 31);
  const HAVUZ = ['iksir', 'super', 'superKure', 'sifaOtu', 'kure', 'hiper', 'ultraKure', 'canlandir'];
  ek.gizliEsya.forEach(([x, y], i) => h.gizliEsya.push({ id: `gz_${k}_${x}_${y}`, x, y, esya: HAVUZ[Math.min(HAVUZ.length - 1, Math.floor(r() * 4) + Math.floor(Object.keys(HARITALAR).indexOf(k) / 3))], adet: 1 + (r() < .3 ? 1 : 0) }));
  // sakinler ve eğitmenler
  const yer = ek.npcYer.slice().sort((a, b) => b[3] - a[3]);
  const sinif = OTO_SINIF[k] || [];
  const egSay = sinif.length ? Math.min(3, Math.floor(yer.length / 3)) : 0;
  let i = 0;
  for (; i < egSay; i++) {
    const [x, y, yon] = yer[i], [unvan, stil] = sinif[i % sinif.length], ad = OTO_AD[(k.length * 7 + i * 11 + k.charCodeAt(1)) % OTO_AD.length];
    const id = `oto_${k}_${i}`, seed = x * 131 + y * 17 + i, lvEk = (k === 'liman' ? -1 : 2) + i;
    const kaynak = () => h.vahsi || (k === 'liman' ? HARITALAR.sahil.vahsi : null);
    const takim = () => otoTakim(kaynak(), seed, lvEk) || [['kivilcik', 5]];
    if (!h.vahsi && k !== 'liman') continue;
    h.npc.push({ id, x, y, yon, stil: STIL[stil] || STIL.genc, ad: `${unvan} ${ad}`, egitmen: { gorus: 3, takim, para: 0, sozler: [OTO_SOZ[(seed >> 1) % OTO_SOZ.length]], yenilgi: OTO_YEN[seed % OTO_YEN.length], sonra: OTO_SONRA[(seed >> 2) % OTO_SONRA.length] } });
    const e = h.npc[h.npc.length - 1].egitmen; Object.defineProperty(e, 'para', { get: () => Math.max(...takim().map(t => t[1])) * 45 });
  }
  const sakinSay = Math.min(yer.length - i, k === 'kasaba' || k === 'liman' || k === 'simsek' ? 5 : 2);
  const stiller = ['cocuk', 'yasli', 'kiz', 'genc', 'balikci', 'kampci', 'coban', 'satici'];
  for (let j = 0; j < sakinSay; j++) {
    const [x, y, yon] = yer[i + j], havuz = [...(SAKIN_SOZ[k] || []), ...SAKIN_SOZ.ortak];
    const a = (x * 7 + y * 3 + j) % havuz.length;
    h.npc.push({ id: `sakin_${k}_${j}`, x, y, yon: ['asagi', 'sol', 'sag', 'yukari'][(x + y) % 4], stil: STIL[stiller[(x + j) % stiller.length]], sozler: [havuz[a], havuz[(a + 3) % havuz.length]] });
  }
}
for (const k in HARITALAR) HARITALAR[k].npc.forEach(n => { if (n.x0 === undefined) { n.x0 = n.x; n.y0 = n.y; n.yon0 = n.yon; n.harita = k; } });
// Efsanevi ottomonlar: Baron Karasis yenildikten sonra diyarın dört bir yanında uyanırlar
const efsaneYakalandi = e => !!B()['ef_' + e.id];
for (const e of EFSANEVI) {
  const [hk, x0, y0] = e.yer, x = x0 + HARITALAR[hk].ofs[0], y = y0 + HARITALAR[hk].ofs[1];
  HARITALAR[hk].npc.push({ id: 'ef_' + e.id, x, y, x0: x, y0: y, yon: 'asagi', yon0: 'asagi', harita: hk, ad: e.ad, yaratik: e.id,
    gorunur: () => !!B().baron && !efsaneYakalandi(e), ozel: () => efsaneSavasi(e) });
}
async function efsaneSavasi(e) {
  MUZIK.cal('perili');
  for (let i = 0; i < 2; i++) { flasDunya(e.s.v || '#ffffff', 260); await bekle(320); }
  await say(`${e.ad}: ...`);
  await say(`Kadim ${e.ad} sana derin, ışıl ışıl gözlerle bakıyor. Etrafındaki hava titriyor...`);
  const i = await menu(['Yaklaş', 'Geri çekil'], { iptal: true });
  if (i !== 0) { MUZIK.cal(harita().muzik); return say('Sessizce geri çekildin.'); }
  const s = await savas([yeniYaratik(e.id, 60)], null, { muzik: 'boss', efsane: true });
  if (s === 'yakalandi') { B()['ef_' + e.id] = 1; await say(`Efsanevi ${e.ad} artık seninle! Diyarın gökyüzünde bir yıldız daha parladı.`); }
  else if (s === 'kazandi') await say(`${e.ad} bir ışık patlamasıyla gözden kayboldu... ama gücü burada hâlâ hissediliyor. Yeniden ortaya çıkacak.`);
  kaydet();
}
function efsaneIpucu() {
  const kalan = EFSANEVI.filter(e => !efsaneYakalandi(e));
  if (!kalan.length) return null;
  const e = kalan[0];
  return `${kalan.length} efsanevi ottomon hâlâ uyanık. Söylentiye göre ${e.ad}, ${HARITALAR[e.yer[0]].ad} civarında görülmüş.`;
}

// ------------------------------ HİKÂYE OLAYLARI ----------------------
function hedefMetni() {
  const b = O.bayrak, r = id => O.rozet.includes(id);
  if (!b.deniz1) return 'Bilge Ayşe ile konuş.';
  if (!b.deniz2) return 'Kuzeydeki Çayır Yolu\'ndan geçerek Fısıltı Ormanı\'na git.';
  if (!b.sis3) return 'Fısıltı Ormanı\'ndaki tapınağa git ve Sis Örgütü\'nü durdur.';
  if (!r('dalga')) return 'Liman Kenti\'ndeki Er Meydanı\'nda Usta Dalga\'yı yen.';
  if (!r('kaya')) return 'Sahil Yolu\'nun doğusundaki Kristal Mağarası\'nda Usta Demir\'i bul.';
  if (!b.duman) return 'Kristal Mağarası\'nın kuzey çıkışındaki Komutan Duman\'ı durdur.';
  if (!r('alev')) return 'Kızıl Volkan\'ın eteğindeki Kor Köyü\'nde Usta Alev\'i yen.';
  if (!b.kul) return 'Volkanın zirvesine giden yolu kesen Komutan Kül\'ü durdur.';
  if (!r('kirag')) return 'Karlı Zirve\'deki Buzyaka Köyü\'nde Usta Kırağı\'yı yen.';
  if (!r('volt')) return 'Kuzeydeki Rüzgâr Yaylası\'ndan doğuya, Şimşekkent\'e git ve Usta Volt\'u yen.';
  if (!r('yosun')) return 'Şimşekkent\'in kuzeyindeki Sisli Bataklık\'ta Usta Yosun\'u yen.';
  if (!b.pus) return 'Sisli Bataklık\'ın batı çıkışını tutan Komutan Pus\'u durdur.';
  if (!r('golge')) return 'Batıdaki Ayışığı Kasabası\'nda Usta Gölge\'yi yen.';
  if (!r('ejder')) return 'Kuzeydeki Ejder Zirvesi\'nde son usta Usta Ejder\'i yen.';
  if (!b.baron) return 'Gök Tapınağı\'na gir ve Baron Karasis\'i durdur!';
  return efsaneIpucu() || 'Tüm ottomonları yakalayıp Ottomon Defteri\'ni tamamla!';
}
async function bilgeKonus() {
  const b = O.bayrak;
  if (b.baron && !b.yumurta) {
    b.yumurta = 1;
    await say('Bilge Ayşe: Kahramanım! Sis dağıldı ve kristaller yerlerine döndü. Hepsi senin sayende!');
    await say('Bilge Ayşe: Sana bir hediyem var. Konakta kalan diğer iki ottomon da seninle gelmek istiyor.');
    for (const id of ['kivilcik', 'damlacik', 'filizcik']) if (id !== O.baslangic) await yaratikVer(yeniYaratik(id, 5));
    await say('Bilge Ayşe: Bir şey daha... Kristaller uyanınca diyarın kadim efsaneleri de uyandı. Zümrüdüanka, Şahmeran, Tulpar, Bozkurt...');
    await say('Bilge Ayşe: Onları bulmak kolay değil. Ama bulursan, belki de seni yanlarında görmek isterler. Görev listene bakmayı unutma!');
    kaydet(); return;
  }
  const gor = Object.keys(O.gorulen).length, yak = Object.keys(O.yakalanan).length;
  await say(`Bilge Ayşe: Defterinde ${gor} ottomon gördün, ${yak} tanesini yakaladın. Toplam ${TUR_SIRA.length} tür var!`);
  if (yak >= TUR_SIRA.length) { await say('Bilge Ayşe: İnanılmaz! Defteri tamamladın! Sen gerçek bir ottomon bilginisin! 🎉'); return; }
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
  if (s === 'kaybetti') await say('Deniz: Hahaha! Ben kazandım! Ama üzülme, ottomonun daha çok küçük.');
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
  await say('Bilge Ayşe: Ottomonların yorulursa kubbeli Şifahane\'ye ya da evine uğra. Çarşı\'dan alışveriş yapabilirsin. Binaların hepsine girebilirsin, konak sakinleri güzel hikâyeler anlatır!');
  await say('Bilge Ayşe: Ne yapacağını unutursan MENÜ\'deki "Görev" bölümüne bak. Haydi, yolun açık olsun!');
  kaydet();
}
async function deniz2Olay() {
  const n = npcGetir('cayir', 'deniz2');
  n.unlem = true; await bekle(500); n.unlem = false;
  await say('Deniz: Hey! Sonunda geldin! Ben de ottomonlarımı eğitiyordum.');
  await say('Deniz: Hadi bakalım, ne kadar geliştiğini görelim!');
  const s = await savas([yeniYaratik('esintik', 9), yeniYaratik(rakipAsama(1), 11)], { ad: 'Deniz', id: 'deniz2', para: 600, yenilgi: 'Off! Yine mi kaybettim?!', stil: STIL.deniz, muzik: 'egitmen' });
  if (s !== 'kazandi') return;
  B().deniz2 = 1;
  await say('Deniz: Bu arada ormanda gri giysili tuhaf adamlar gördüm. Tapınağın oraya gidiyorlardı.');
  await say('Deniz: Ben ottomon avına devam ediyorum. Sen git onlara bir bak! Görüşürüz!');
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
  await say('Deniz: Baron, kuzeydeki Ejder Zirvesi\'nin ötesindeki Gök Tapınağı\'na çekilmiş. Ama önce... yolculuğumuzun ne kadar güçlendirdiğini görelim!');
  const takim = [['firtinakus', 36], ['kayadev', 36], ['simsekkirpi', 37], [rakipAsama(3), 40]];
  const s = await savas(takim.map(([t, l]) => yeniYaratik(t, l)), { ad: 'Deniz', id: 'deniz3', para: 3000, yenilgi: 'İşte bu! Sen gerçekten çok güçlendin!', stil: STIL.deniz, muzik: 'boss' });
  if (s !== 'kazandi') return;
  B().deniz3 = 1;
  await say('Deniz: Baron\'u durdurabilecek biri varsa o da sensin.');
  await say('Deniz: Al, bunlar sana lazım olacak!');
  O.canta.hiper = (O.canta.hiper || 0) + 3; O.canta.canlandir = (O.canta.canlandir || 0) + 2; melodi([784, 988, 1175]);
  await say('3 Hiper İksir ve 2 Canlandırıcı aldın!');
  await say('Deniz: Tapınağa girmek için sekiz rozet gerekiyormuş. Ben de yolda antrenman yapacağım. Zirvede görüşürüz!');
  kaydet();
}
async function pusSonrasi() {
  B().pus = 1;
  await say('Komutan Pus: Hıh! Yine de geç kaldın. Baron dört kristalin gücünü birleştirmek üzere!');
  await say('Komutan Pus: Tören tamamlandığında bütün diyar sise gömülecek!');
  await perde(1, 300); await perde(0, 300);
  await say('Komutan Pus sisin içinde kayboldu. Bataklığın üstündeki sis biraz hafifledi!');
  kaydet();
}
async function deniz4Olay() {
  const n = npcGetir('zirve', 'deniz4');
  n.unlem = true; await bekle(500); n.unlem = false;
  await say('Deniz: İşte geldin! Ben de zirveye yeni ulaştım.');
  await say('Deniz: Baron\'la yüzleşmeden önce son bir kez savaşalım. Bu sefer tüm gücümle!');
  const takim = [['kasirgakartal', 56], ['dagzirh', 56], ['yildirimkirpi', 57], ['imparatorpengu', 57], ['pulcan', 57], [rakipAsama(3), 60]];
  const s = await savas(takim.map(([t, l]) => yeniYaratik(t, l)), { ad: 'Deniz', id: 'deniz4', para: 6000, yenilgi: 'Harikasın! Artık senden geri kalmadığımı söyleyemem...', stil: STIL.deniz, muzik: 'boss' });
  if (s !== 'kazandi') return;
  B().deniz4 = 1;
  await say('Deniz: Sen gerçek bir şampiyonsun. Baron\'u durdur ve diyarı kurtar!');
  O.canta.hiper = (O.canta.hiper || 0) + 5; O.canta.canlandir = (O.canta.canlandir || 0) + 3; O.canta.ultraKure = (O.canta.ultraKure || 0) + 3; melodi([784, 988, 1175]);
  await say('5 Hiper İksir, 3 Canlandırıcı ve 3 Ultra Küre aldın!');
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
  const m = yeniYaratik('kristalcik', 40);
  await say('Yumurtadan Billur Ejderi\'nin yavrusu, Billur çıktı! Sana sevgiyle bakıyor.');
  await yaratikVer(m);
  await hikayeEkrani([
    'Dört kristal yeniden tapınakta parlıyor.',
    'Sis kalktı. Diyarın gökyüzü yeniden masmavi.',
    'Ve sen... Ottomon Diyarı\'nın kahramanı oldun.',
    '— SON —',
    'Ama kristallerin ışığı, diyarın derinliklerinde uyuyan kadim efsaneleri de uyandırdı...',
    'Oynadığın için teşekkürler!\nMaceran sürüyor: Efsanevi ottomonları bul ve defterini tamamla.\nBilge Ayşe\'nin de sana bir sürprizi var!'
  ], 'final');
  MUZIK.cal(harita().muzik);
  kaydet();
}
