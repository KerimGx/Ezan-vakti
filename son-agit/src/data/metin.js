// Hikâye metinleri: ağıt, perdeler, bölge notları, konuşmalar, isim taşları.

export const VERSES = [
  ['Çan sustu köy uykusunda', 'Adın kaldı kuyusunda', 'Kim ağlarsa korkusunda', 'Bir mum yansın, git kuzum git'],
  ['Kül yağdı beşik üstüne', 'Kök sarıldı kök üstüne', 'Ninni yığdım söz üstüne', 'Dal bıraktı, git kuzum git'],
  ['Deniz çekti suyunu da', 'Tuz bıraktı koyunda da', 'Kaptan ağlar uykuda da', 'Yelken açtım, git kuzum git'],
  ['Dikmişler dilin ucunu', 'Kar örtmüş sözün ucunu', 'Ben çözdüm ipin ucunu', 'Ses verdim ben, git kuzum git'],
  ['Kırk yıl kapı kapanmadı', 'Baban elin bırakmadı', 'Kimse sana ağlamadı', 'Ben ağladım, git kuzum git'],
];

export const INTRO = [
  'Bu ülkede eskiden ölenin ardından ağıt yakılırdı. Ağıt bir şarkı değildi. Ağıt bir yoldu: ölen, ağıdın üstünden yürür giderdi.',
  'Sonra Kral Ildır’ın kızı Elâ öldü. Kral ağıtçıları susturdu. “Ona ağlarsanız gider” dedi. “Gitmesin.”',
  'Gitmedi. O günden sonra ölen kimse gidemedi. Toprak doldu, taştı. Kırk yıldır kimse ölemiyor, kimse ağlayamıyor.',
  'Sen de öldün. Seni adsız bir çukura koydular ve kimse senin için ağlamadı. Ama bu gece, biri başucuna bir kandil bıraktı.',
];

export const ACT_TEXT = {
  1: { in: ['Son Ocak: ülkede dumanı tüten son köy. Komşusu Ağlamayan Köy’de ise kırk yıldır çan çalmaz.', 'Çanı bir dev yuttu derler. Çanın içinde, senin yarım bıraktığın ağıdın ilk sözü duruyor.'],
    out: ['Dev düşünce karnından bir uğultu yükseldi. Çan, kırk yıl sonra bir kez daha çaldı.', 'Köylüler evlerinden çıktı. Biri ağlamaya başladı. Kimse onu susturmadı.', 'Boğazında bir söz hatırladın. Sesin sana yabancı gelmedi.'] },
  2: { in: ['Köyün doğusunda orman kırk yıldır yanıyor. Ağaçlar kül oldu ama devrilmedi; kökler bırakmıyor.', 'Kökana üç çocuğunu yangında kaybetti. Onları hâlâ kucağında sallıyor.'],
    out: ['Kökler gevşedi. Üç küçük ışık, annelerinin parmaklarının arasından çıkıp göğe karıştı.', 'Kökana son nefesinde sana baktı: “O gece de sen vardın. Kapının önünde. Türkü söylüyordun.”', 'Hangi gece olduğunu sormadın. Bilmek istemedin.'] },
  3: { in: ['Deniz bir gecede çekildi. Bilenler “ağlayacak suyu kalmadı” der.', 'Kaptan Dipsiz’in gemisi son seferinde bir tutsak taşımıştı: Kralın önünde türkü söylemeye kalkan birini.'],
    out: ['Kaptan şapkasını çıkardı ve tuzun üstüne koydu. “Seni ben götürdüm,” dedi. “Yolda hiç susmadın. Tayfam ağladı. O yüzden hepsini batırdılar.”', 'Tuzun altında, çok derinde, bir damla su kıpırdadı.'] },
  4: { in: ['Dağın başındaki manastırda kelimeler kesilir. Buyruğu yazan el orada yaşar.', 'Seni susturan da o.'],
    out: ['Dikişler söküldü. Baş Susturan’ın ilk ve son sözü senin adın oldu; ama rüzgâr aldı, duyamadın.', 'Artık hatırlıyorsun: Elâ öldüğü gece saray kapısında ağıda sen başladın. Dördüncü sözde boğazını kestiler.', 'Ağıt yarım kaldı. Elâ kapıda kaldı. Bütün ülke kapıda kaldı.'] },
  5: { in: ['Gecekale’de kırk yıldır sabah olmadı. Kral tahtında oturuyor ve her gece kızının odasına aynı masalı okuyor.', 'Son söz orada. Bitirmek sana kaldı.'],
    out: ['Kral dizlerinin üstüne çöktü. “Ben sadece biraz daha kalsın istedim,” dedi. Siyah bir yaş yere düştü ve ilk kez ağladı.', 'Ama kapının ardında Elâ’dan başka bir şey büyümüş. Kırk yıl boyunca bırakılmayan her şey, orada, onun yatağında.'] },
};

export const ENDING = [
  'Son sözü söyledin. Oda sessizleşti. Yatağın kenarında küçük bir kız oturuyordu.',
  '“Çok uzun sürdü,” dedi Elâ. “Ama güzel söyledin.” Elini babasının elinden çekti. Kral bu kez tutmadı.',
  'Kapı kapandı. Ülkenin dört yanında kandiller birer birer yandı; altlarından usulca yürüyüp gittiler. Köylüler, askerler, çocuklar, balinalar.',
  'Sıra sana geldi. Eşikte durdun. Zühre Ana koluna dokundu.',
  '“İlk gün adını sordum, hatırlamadın,” dedi. “Ben biliyordum. Söyleseydim giderdin.” Kör gözlerinden iki damla yaş indi.',
  '“{ad},” dedi. “Senin adın {ad}. Hakkını helal et.” Ve kırk yıldır ilk kez, biri senin için ağladı.',
  'Yol açıktı. Gidebilirdin. Ama aşağıda, kuyunun dibinde hâlâ sesler vardı. Kandilini aldın. “Önce onlar,” dedin.',
];

export const NPCS = {
  zuhre: { name: 'Zühre Ana', title: 'Kör Ağıtçı', model: 'zuhre', lines: {
    0: ['Dur, kımıldama. Üstünde toprak var hâlâ. Adın ne senin? … Hatırlamıyorsun. Olsun. Adsızım, ben sana Adsız derim.', 'Bu kandili başucuna ben koydum. Kırk yıldır her mezara bir tane koyarım. İlk kez biri kalktı.'],
    1: ['Çanın karnındaki söz senin sözün. Nereden mi biliyorum? Kör olan kulağım değil, gözüm.', 'Ağlamak yasak burada. Ben ağlamıyorum zaten, yaşlılık işte; göz sulanıyor.'],
    2: ['Ormandan gelen dumanı koklayınca süt kokusu alıyorum. Yanık süt.', 'Kökana kötü değil evladım. Yalnızca bırakmayı bilmiyor. Bilen var mı ki?'],
    3: ['Deniz çekildiğinde kızım kıyıdaydı. Kabuk toplamaya gitmişti. Neyse. Sen işine bak.', 'Kaptan iyi adamdı. İyi adamlar emir alınca daha çok üzülür.'],
    4: ['Dağa çıkarken yüzünü ört. Oradakiler dudak okur.', 'Hatırlıyorsun, değil mi? Yüzün değişmiş. Kör de olsam anlarım.'],
    5: ['Elâ’nın sütannesiydim ben. O gece kapının önünde söylediğin türküyü ben de duydum. Eşlik etmeye korktum.', 'Bitir şunu kuzum. Kapı çok cereyan yapıyor, üşüyor çocuk.'],
    6: ['Gitmedin demek. İnatçı. Otur, çorba koydum. Ölüler çorba içmez mi? Sen iç gene de.', 'Kuyunun dibinden sesler geliyor. Acele etme. Onlar da beklemeyi öğrendi.'] } },
  haydar: { name: 'Kor Haydar', title: 'Demirci', model: 'haydar', lines: {
    0: ['Örsüm çatlak, körüğüm delik. Ama elim hâlâ tutuyor. Getir bakalım ne buldun.'],
    1: ['Demir, dövülünce ağlar. Duyarsın. Bir tek ona ses etmediler.', 'Kılıcın ağzını değil, sapını sev. Seni o tutar.'],
    2: ['Orman yandığında ocağımı suçladılar. Belki de haklılardı.'],
    3: ['Tuz demiri yer. Eve dönünce sil kılıcını. Eve dönünce. Ne güzel laf.'],
    4: ['Soğukta demir kırılgan olur. İnsan da.'],
    5: ['O kalenin kapı kollarını ben dövdüm. Sağdakini it, soldaki takılır.'],
    6: ['Oğlumu gördüm dün gece. Rüyamda değil. Yoldan geçti, el salladı. Gitti. Sağ ol.'] } },
  mihri: { name: 'Nakkaş Mihri', title: 'Nakışçı', model: 'mihri', lines: {
    0: ['İğnemi kaybettim. Bulunca konuşuruz.'],
    1: ['Her eşyanın bir kaderi vardır, ben yalnızca ters dikişleri sökerim.', 'Şu gömleğin sahibi kırk yaşındaymış. Dikişinden belli.'],
    2: ['Kül kumaşa siner, çıkmaz. Ben de çıkarmam. Yakışıyor.'],
    3: ['Annem yelken dikerdi. Rüzgârı içeri alma derdi, yalnızca yaslan.'],
    4: ['Ağızları diken ipliği tanıdım. Benim ustamın ipliğiydi o.'],
    5: ['Elâ’nın gelinliğini ben işleyecektim. Daha yedi yaşındaydı ama ısmarlamıştı. “Papatyalı olsun” dedi.'],
    6: ['Papatyaları bitirdim. Kapının eşiğine bıraktım. Sabah yoktu.'] } },
  veli: { name: 'Sarı Veli', title: 'Mezarcı', model: 'veli', lines: {
    0: ['Seni ben gömdüm. Kusura bakma. Çukur biraz kısa oldu, dizlerini büktüm.'],
    1: ['İsim taşı bulursan getir. İsmi okunan, toprağın altında rahat döner.', 'Kürek bende, isim sende. Anlaştık mı?'],
    2: ['Yanmış adam gömmek kolaydır. Hafif olurlar. Akşam o hafiflik kolundan çıkmaz.'],
    3: ['Denizde öleni nereye gömersin? Ben boş çukur kazarım. Dolu say derim.'],
    4: ['Don toprağı kazma kesmez. Baharı beklersin. Bahar gelmezse sen de beklersin.'],
    5: ['Kral mezar kazdırmadı kızına. Dedim ki bir tane kazayım, dursun. Kovdu beni.'],
    6: ['Biliyor musun, dün akşam hiç çukur kazmadım. Ellerimi nereye koyacağımı bilemedim.'] } },
  umut: { name: 'Umut', title: 'Kandilci Çocuk', model: 'umut', lines: {
    0: ['Sen ölü müsün? Ben de bazen öyle hissediyorum. Kandilini görebilir miyim?'],
    1: ['Kandilin ruhla yanıyor. Getirirsen fitilini uzatırım. Dedem öğretti. Dedem… neyse.'],
    2: ['Büyüyünce ağıtçı olacağım. Kimseye söyleme.'],
    3: ['Denizi hiç görmedim. Büyük bir su birikintisiymiş, öyle mi?'],
    4: ['Kar ses çıkarmıyor. O yüzden sevmiyorum.'],
    5: ['Elâ benim yaşımdaymış. Kırk yıldır benim yaşımda.'],
    6: ['Dün ağladım. Hiçbir şey olmadı! Yalnızca burnum aktı.'] } },
};

// Bölgeye girerken okunan tek cümle ve bölgede bulunan not
export const ZONE_TEXT = {
  z11: ['Üstündeki toprak henüz ılık.', '“Bugün on iki kişi gömdük. İsimlerini sormadık. Sormak ağlamaya yol açıyor.” — Mezarcı defteri'],
  z12: ['Sazlar rüzgâr olmadan eğiliyor.', '“Yolu kandille işaretledik ki gidenler dönüş yolunu bulmasın. Yanlış anlamışız.”'],
  z13: ['Ekin yok, korkuluk çok.', '“Korkulukları babam yaptı. Kuşları değil, komşuları korkutmak için. Ağlayanı buraya bağladılar.”'],
  z14: ['Değirmen dönüyor. Su yok.', '“Buğday bitti. Hamza taşı durdurmadı. Sesini sevdiğini söyledi.”'],
  z15: ['Derenin yatağında ayakkabılar dizili.', '“Çan parçalarını dereye attık. Su taşısın diye. Su da gitti.”'],
  z16: ['Meydanda masa kurulmuş. Tabaklar tozlu.', '“Düğün günüydü. Haber gelince çalgıcılar sustu. Kimse masadan kalkmadı.”'],
  z17: ['Merdivenler aşağıya, çan sesi yukarıya gitmeliydi.', '“Kethüda her çukura bir taş koydu. Taşlara isim yazmadı. Yazamıyordu, söylemeye utandı.”'],
  z18: ['Karanlıkta büyük bir şey nefes alıyor. Her nefeste bir çan titriyor.', '“Çanı susturun demişlerdi. O da en iyi bildiği şeyi yaptı.”'],
  z21: ['Kül, kar gibi yağıyor.', '“Yangın üç gün sürdü dediler. Kırk yıl oldu, hâlâ üçüncü gün.”'],
  z22: ['Toprak tabanlarını yakıyor.', '“Ateşin yanında ağlarsan duman sanırlar. Buraya onun için geldik.”'],
  z23: ['Obadan kahkaha gibi bir çıtırtı geliyor.', '“Körük her gece ocağı besliyor. Ne yaktığını sorduk. ‘Hatıra’ dedi.”'],
  z24: ['Kökler nabız gibi atıyor.', '“Kovuğa saklanan çocuklar iyiymiş. Kökler söyledi. Kökler yalan söylemez.”'],
  z25: ['Duman, bir şeyin şeklini almaya çalışıyor.', '“Tahta at, bez top, düdük. Say ve sırala. Sahipleri sorarsa kaybolmasın.”'],
  z26: ['Dallarda beşikler sallanıyor. Hepsi boş.', '“Ninni bitince uyanıyorlar. Onun için bitirmiyor.”'],
  z27: ['Aşağıda bir anne şarkı söylüyor.', '“Buraya kadar geldiysen geri dön. Bir anneden çocuğunu isteyecek kadar gaddar değilsin.”'],
  z28: ['Kökler bir kucak gibi kapanıyor.', '“Üçü de burada. Üstleri örtülü. Üşümüyorlar.”'],
  z31: ['Deniz gitmiş, sesi kalmış.', '“Sabah kalktık, ufuk yürümüş.”'],
  z32: ['Gemiler hâlâ rüzgâr bekliyor.', '“Kaptan çapayı atmamızı istedi. Neye, dedik. Bakmadı bile.”'],
  z33: ['Mercanlar ölünce beyazlar. İnsanlar gibi.', '“Yengeç, lostromonun küpesini takıyordu. Sonra lostromonun kulağını.”'],
  z34: ['Güverte altında biri hâlâ nöbet zili çalıyor.', '“Seyir defteri: Tutsak yine türkü söyledi. Tayfa sessizce dinledi. Kayda geçirmedim.”'],
  z35: ['Burada tuz, göz pınarı gibi bir çukurda birikmiş.', '“Denizin son içtiği yer burası. Dudak izi duruyor.”'],
  z36: ['İskelede bekleyenler var. Kırk yıldır.', '“Nazlı feneri yakmadı çünkü babası o gece denizdeydi. Yakarsa gelir, gelmezse… Yakmadı.”'],
  z37: ['Su damlıyor. Bulsan içerdin.', '“Bir kandil bıraktık. Deniz dönerse yolu görsün.”'],
  z38: ['Kaptan sırtı dönük oturuyor. Geldiğini biliyor.', '“Son emir: Tutsağı teslim et, tayfayı batır. İmza: Ildır.”'],
  z41: ['Kar yağıyor ve hiçbir şey söylemiyor.', '“Geçit açık. Dönüş kapalı.”'],
  z42: ['Kurtlar ağızlarını açıyor. Ses çıkmıyor.', '“Sürü lideri uluyordu. Rahipler gelip konuştu. Bir daha ulumadı.”'],
  z43: ['Her mum bir çocuk. Yarısı sönük.', '“Mumları saymayı bıraktık. Her sabah bir eksik çıkıyordu.”'],
  z44: ['Basamaklarda diz izleri var.', '“Çıraklar merdiveni dizleriyle çıkar. En üstte konuşma hakkını bırakır.”'],
  z45: ['Yukarıda bir şey uyuyor. Alçak sesle yürü.', '“Dede’ye ‘çık oradan’ dedik. ‘Biraz daha’ dedi. Çığ da öyle dedi.”'],
  z46: ['Binlerce sayfa. Hepsinde aynı cümle.', '“Ağlamak yasaktır. Ağlamak yasaktır. Ağlamak yasa” — mürekkep dağılmış'],
  z47: ['Duvarlarda tırnak yazıları.', '“Dilimi aldılar. Yazmayı unuttular. Buradayım.”'],
  z48: ['Burada kendi kalp atışını bile duymuyorsun.', '“O ağıtçıyı ben kestim. Dördüncü sözdeydi. Beşinciyi hep merak ettim.”'],
  z51: ['Surlar içeriden yıkılmış.', '“Düşman gelmedi. Biz çıkmak istedik.”'],
  z52: ['Tezgâhlarda mendil satılmış. Yasaklanana kadar.', '“Mendil bulundurmanın cezası beş kırbaç. Islak mendilin cezası Sadık.”'],
  z53: ['Kütüğün üstü sıvazlanmaktan parlamış.', '“Kör Sadık’ın gözünü kral oymadı. Kendi oydu. Baltayı indirirken bakmasın diye.”'],
  z54: ['Bahçede papatyalar siyah açıyor.', '“Elâ papatya severdi. Kral bütün ülkede papatya bırakmadı; hepsini buraya dikti.”'],
  z55: ['Aynalarda sen varsın. Bir adım geriden geliyorsun.', '“Aynaları örtmeyi yasakladı. Belki birinde görünür diye.”'],
  z56: ['Halı, ayak izlerinden iki şerit hâlinde aşınmış: gidip gelen bir baba.', '“Her gece aynı saatte geçer. Elinde masal kitabı. Eğilmezsek görmez bizi.”'],
  z57: ['“Sus,” diyor biri. “Yeni uyudu.”', '“Bir gün daha. Yalnızca bir gün daha. Her gün.” — Kralın eli'],
  z58: ['Çocuk odası. Yatak dolu.', '“Bir varmış, bir yokmuş. Baba, yokmuş kısmını geç.”'],
  y11: ['Kuyunun dibinden adını söylüyorlar. Yanlış ad.', '“Kovayla yemek indirdik bir süre. Sonra kova boş inip dolu çıktı.”'],
  y12: ['Duvarlarda küçük bir el izi, isle basılmış.', '“Baba, ocağa bakar mısın dedin. Baktım.”'],
  y21: ['Bir körük, kimse yokken nefes alıyor.', '“Ateşi biz yakmadık. Sadece üşüyen birine yer gösterdik.”'],
  y22: ['Çaputlar köklere bağlı, tersinden okunuyor.', '“Dilek tutma. Tutulan şey gitmez.”'],
  y31: ['Yelkenler nefes alıyor.', '“İlmek at, düğüm at, adını at.”'],
  y32: ['Kaburgalar bir tapınak gibi yükseliyor.', '“Balinalar ölürken dibe şarkıyla iner. Bu inemedi.”'],
  y41: ['Tahtada yarım kalmış bir yoklama.', '“Ali? Burada. Ayşe? Burada. Hasan? … Hasan?”'],
  y42: ['Kuyu fısıldıyor. Her fısıltı bir özür.', '“Söyleyemediğimi buraya söylüyorum: Seni seviyordum.”'],
  y51: ['Çay takımı kurulu. Bir fincan sıcak.', '“Bebekler sırayla oturur. Baba en sonda. Baba hep geç kalır.”'],
  y52: ['Ranzalar toplu, postallar boyalı.', '“Terhisime üç gün kaldı.”'],
};

// İsim taşları: bulunur, mezarlıkta gömülür. Her biri küçük ve kalıcı güç verir.
const N = (ad, soz, st) => ({ ad, soz, st });
export const NAMES = [
  N('Fadime', 'Hamur yoğururken türkü mırıldanırdı. Ekmeği o yüzden kabarırdı derler.', 'can'), N('Topal Cemal', 'Yarışları hep o başlatırdı. Hiç koşamadı.', 'yuru'), N('Küçük Hasan', 'Yoklamada adı okunurken dişi sallanıyordu.', 'krit'),
  N('Gülizar', 'Üç kez istediler, üçünde de “bekliyorum” dedi.', 'can'), N('Bekçi Rıza', 'Geceleri köpeğe masal anlatırdı.', 'zirh'), N('Saadet Nine', 'Reçel kavanozlarına yıl değil, kimin geldiğini yazardı.', 'can'),
  N('Yusuf', 'Kuyudan adı seslenildi. Cevap verdi. Bir tek o verdi.', 'direnc'), N('Emine ile Emin', 'Aynı gün doğdular. Birbirlerine küsken öldüler.', 'dmgp'), N('Deli İbram', 'Bulutlara yol tarif ederdi. Bir gün dinlediler.', 'yuru'),
  N('Zeliha', 'Saçını kesip oğlunun beşiğine ördü.', 'can'), N('Arabacı Nuri', 'Atı ondan uzun yaşadı. Kapıda bekledi.', 'yuru'), N('Hafize', 'Ezberindeki bütün isimler yaşayanlara aitti. Sonra değil.', 'direnc'),
  N('Çoban Sefer', 'Son koyunu sayana kadar ölmedi.', 'can'), N('Nazif Usta', 'Yaptığı kapılar hiç gıcırdamazdı. Evdekiler geç kaldığını bilirdi.', 'zirh'), N('Menekşe', 'Daha çiçeğini görmeden adını koydular.', 'krit'),
  N('Kömürcü Halil', 'Elleri düğününde bile karaydı. Gelin beyaz eldiven takmadı.', 'dmgp'), N('Safiye', 'Mektupları yakmak için geldi, okurken yandı.', 'kritd'), N('Yetim Osman', 'Kendine bir soyadı seçti: Osman.', 'can'),
  N('İkiz Fidan', 'Ağaca ilk çıkan oydu. İnen öteki.', 'yuru'), N('Ebe Hatice', 'Bütün köyü o karşıladı. Onu uğurlayan olmadı.', 'can'), N('Kavalcı Duran', 'Nefesi yetmediğinde sustu. Herkes şarkı bitti sandı.', 'kaynr'),
  N('Şirin', 'Kaybolan bebeği için ilan astı. Bebek bezdendi.', 'krit'), N('Ormancı Kâzım', 'Yaşını halkalarından sayardı.', 'zirh'), N('Döne', 'Adı “bir daha kız olmasın” diye konmuştu. En çok o dönüp baktı.', 'can'),
  N('Miço Tahir', 'Denizi ilk ve son kez aynı gün gördü.', 'yuru'), N('Balıkçı Sıtkı', 'Ağına takılan ay parçalarını geri atardı.', 'sans'), N('Marika', 'Limandaki her dilde “hoşça kal” derdi.', 'direnc'),
  N('Dümenci Agop', 'Yıldızları tanırdı. Hiçbiri onu tanımadı.', 'kritd'), N('Selvi', 'İskelede el sallarken kolu yoruldu, ötekiyle sürdürdü.', 'can'), N('Tuzcu Ramazan', 'Yarasına tuz basarlardı. “Evim gibi” derdi.', 'zirh'),
  N('Aşçı Bodur', 'Gemi batarken çorbanın altını kıstı.', 'can'), N('Deniz', 'Annesi ona denizin adını verdi. İkisi de çekildi.', 'dmgp'), N('Halatçı Musa', 'Bağladığı hiçbir düğüm çözülmedi. Bu da onlardan.', 'zirh'),
  N('Fener Bekçisi Şükrü', 'Işığı kızına bıraktı. Kızı karanlıkta bekledi.', 'isikp'), N('Çırak Lütfü', 'Dilini vermeden önce son sözü “su” oldu.', 'direnc'), N('Rahibe Mina', 'Sessizlik yemini etti ama hapşırdı.', 'krit'),
  N('Kar Topu', 'Bir köpekti. Mezarına kemik yerine sahibinin eldiveni kondu.', 'yuru'), N('Muallim Naci', 'Yanlış cevaplara da artı koyardı.', 'xp'), N('Hasan (diğeri)', 'Yoklamada hep “ben hangisiyim” diye sorardı.', 'can'),
  N('Dağcı Perihan', 'Zirveye bir taş bıraktı. Taş indi, o inmedi.', 'zirh'), N('Kâtip Behçet', 'Buyruğu kopya ederken bir harfi bilerek eksik bıraktı.', 'kaynr'), N('Cemile', 'Mektubun zarfını yaladı, içini boş yolladı.', 'kritd'),
  N('Nöbetçi İsmail', '“Kim var orada?” diye bağırdı. Hâlâ bekliyor.', 'zirh'), N('Terzi Eftal', 'Kefenlere gizlice cep dikerdi.', 'sans'), N('Soytarı Mırnav', 'Kral gülmedi. Aşçı kadın güldü. Yetti.', 'krit'),
  N('Kör Sadık’ın Annesi', 'Oğlunun mesleğini fırıncı bilirdi.', 'can'), N('Bahçıvan Reşit', 'Siyah papatyaları sulamayı reddetti.', 'dmgp'), N('Dadı Şöhret', 'Ninninin ikinci kıtasını kimse bilmezdi, uydururdu.', 'kaynr'),
  N('Aynacı Leon', 'Her aynanın köşesine küçük bir kusur koyardı, bakan kendini sevsin diye.', 'kritd'), N('Elâ', 'Yedi yaşında. Papatya severdi. Karanlıktan değil, unutulmaktan korkardı.', 'dmgp'),
];
export const NAME_VAL = { can: 14, yuru: .8, krit: .5, zirh: 14, direnc: 4, dmgp: 1.2, kritd: 3, kaynr: 2, sans: 3, isikp: 2, xp: 2 };

export const TIPS = [
  'Kaçınırken hasar almazsın. Yerdeki kızıl halkayı görünce yuvarlan.', 'Vurduğun düşman sarsılırsa hamlesi yarıda kalır. Ağır vuruşlar daha çok sarsar.', 'Demirci Haydar eşyanı güçlendirir. +5, +10 ve +15’te silahın görünüşü de değişir.',
  'Bulduğun isim taşlarını Sarı Veli’ye götür. Gömülen her isim sana kalıcı güç verir.', 'Bir yeteneği 3. kademeye çıkarınca mühür seçebilirsin. Mühür, yeteneğin davranışını değiştirir.', 'Efsanevi bir eşyanın gücünü Mihri’ye söktürüp başka eşyaya işletebilirsin.',
  'Kandil ağacı bütün kahramanların için ortaktır.', 'Mavi halkalı kandiller dinlenme noktasıdır; aralarında yolculuk edebilirsin.', 'Seçkin düşmanların üstünde isimleri yazar. Zorludurlar, iyi eşya düşürürler.', 'Kefen Soyan’ı görürsen koş. Kaçarken akçe saçar.',
  'Çantada karşılaştırma okları, eşyanın seni güçlendirip güçlendirmeyeceğini gösterir.', 'Gözyaşı şişesi düşman öldürdükçe dolar.', 'Kabuklu düşmanın kalkanını önce kır; kalkan varken sarsılmaz.',
];
