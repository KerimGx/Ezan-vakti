# Ottomon: Kristal Efsanesi

Türkçe, özgün bir yaratık toplama ve sıra tabanlı savaş oyunu. Tamamen piksel grafik, chiptune müzik ve hikâye içerir. Android için APK olarak paketlenir.

## Kurulum (Android)
`apk/Ottomon.apk` dosyasını telefona indirip açın ("Bilinmeyen kaynaklardan yükleme" izni gerekebilir). Önceki "Yaratık Avcısı" sürümünün üzerine güncelleme olarak kurulur.

## v27 yenilikleri — piksel yok, pürüzsüz HD görünüm
- **Ottomonlar HD:** Nakış motoru artık 256/336 piksel çözünürlükte, yumuşak hücre gölgelendirme ile çiziyor (dither ve sert bantlar yok). Kenar yumuşatma (siluet alt-örnekleme + FXAA benzeri geçiş), yumuşak düşen gölge, kenar ışığı, yumuşak kenarlı desenler (şerit, benek, kaplan, çini...), pürüzsüz dış kontur, yeni kaş ve göz kapağı çizimleri.
- **Aura ve parıltılar** tuval kenarında kesilmeden yumuşakça söner; nesne Ottomonlarının eski motora düşmesine yol açan hata giderildi, mıknatıs modeli yenilendi.
- **Dünya, savaş ve başlık ekranı** 4× tamponda, yumuşak örneklemeyle çiziliyor. Karakter, bina, ağaç ve karolar kenar yönlü Scale2x/4x büyütme ve hafif yumuşatmayla pürüzsüzleştiriliyor; savaş dekorları yüksek çözünürlüklü.
- Menü, defter ve bilgi ekranlarındaki resimler artık pikselli değil.
- Yavaş cihazlarda dünya kendiliğinden eski hafif tampona geçer; takımdaki Ottomonların resimleri boşta önceden hazırlanır.
- Tüm oyun özellikleri korunmuştur.

## v26.1 yenilikleri
- **Ottotop:** Yakalama küresi oyuna özgü Ottotop'a dönüştü. Üç çeşidi var:
  - **Ottotop:** İznik firuzesi kapak, krem gövde, altın çift kuşak, yakut düğme.
  - **Süper Ottotop:** lâciverdî kapak, beyaz çini çiçekleri, firuze düğme.
  - **Ultra Ottotop:** al kapak, altın lale motifi, gece mavisi gövde, zümrüt düğme.
- Hepsinin tepesinde altın topuz, ortasında altın halkalı taş düğme var.
- Atış, yakalama, savaşa gönderme, eğitmen elindeki top, yerdeki eşyalar ve rakip takım göstergesi Ottotop ile çiziliyor. Çarşıda ve çantada simgeleri görünüyor.
- Yakalanan ottomon, yakalandığı Ottotop'u hatırlıyor ve savaşa o topla çıkıyor.

## v26 yenilikleri
- **Yeni "nakış" çizim motoru:** Ottomonlar artık düz şekillerle boyanmıyor. Her biri hacimli parçalardan kuruluyor: elipsoit gövde ve baş, eklemli tüp bacak, kuyruk ve boynuz, dönel cisim (vazo, çan, mantar), şişirilmiş kanat, yaprak ve alev. Motor her piksel için derinlik ve yüzey yönünü hesaplıyor ve aynı gruptaki parçaları yumuşakça kaynaştırıyor.
- **Piksel illüstrasyon gölgelemesi:** Her renk için 6 tonluk rampa var (gölgeler mora, ışıklar sarıya kayıyor). Ayrıca titreşimli ton geçişleri, parçaların birbirine düşürdüğü gölge, parlama, kenar ışığı, iç ve dış kontur kullanılıyor. Kürke tüy dokusu, sürüngene pul, kayaya çatlak, kumaşa dokuma işleniyor. Yeleler ve kabarık kuyruklar tüy tutamlarıyla çiziliyor.
- **Ayrıntılı yüzler:** iris geçişli, çift parıltılı iri gözler; burun, ağız, diş, yanak allığı, kaş çıkıntısı.
- **Tek tek modelleme:** 174 soyun her aşaması kendi tasarımından yeni şablonlara çevriliyor. Şablonlar: dört ayaklı (22 iskelet), iki ayaklı/dik (7 tip, 6 gövde biçimi, baş biçimi, kulak ve burun çeşidi), kuş (7), yılan ve denizatı, balık ve deniz canlıları (9), böcek ve eklembacaklılar (15), bitki (9), ruh (7), ahtapot, kalamar ve denizanası, balçık, kurbağa, salyangoz ve 40'tan fazla canlanmış nesne (semaver, kandil, sandık, saat, kılıç, kum saati...). Kıvılay soyu elle ayarlandı.
- Takılar (altın kolye ve taş sarkaç), alev kuyrukları, kristal sırtlar, kanatlar ve taçlar şablonların parçası olarak hacimli çiziliyor.

## v25 yenilikleri
- **Ayrıntılı piksel illüstrasyon tarzı:** Tüm Ottomonlar önce büyük tuvalde çiziliyor. Çizime doygun renk, hacim gölgesi, kenar ışığı ve gövdeye göre doku ekleniyor (tüy çizgileri, pul, taş çatlağı, metal parıltısı, yaprak damarı). Sonra 128 piksellik keskin ızgaraya indirilip rengine uygun koyu bir dış hatla çevriliyor.
- **Altın takılar:** Kafası olan Ottomonların boynunda, türüne göre renkli taşı olan altın kolye ve sarkaç var.
- **Daha iri ve parlak gözler**, çerçeveyi daha çok dolduran büyük resimler.
- **Yeni başlangıç üçlüsü:** alev kuyruklu kor tilkisi Kıvılay, palamut başlı filiz Filizen, yalıçapkını kuşu Damlay. Yeni `alevpuf` kabarık alev kuyruğu eklendi.

## v24 yenilikleri
- **Pürüzsüz Ottomonlar:** Ottomonlar artık piksel piksel değil; 256/336 piksellik tuvalde kenar yumuşatmalı çiziliyor, yumuşak dış hat ve hafif ışık-gölge hacmi alıyor. Savaş ve evrim sahnesi 4× tamponda çiziliyor; menü, defter ve takım resimleri de yumuşak ölçekleniyor.
- **Fantastik melezler:** 174 soyun tamamı gerçek canlılarla fantastik öğeler harmanlanarak yeniden tasarlandı (ör. kor tilkisi → alev kanatlı börü → boynuzlu güneş kurdu). Evrimlerde iskelet ve gövde tipi değişiyor.
- **Büyülü katman:** aura (alev, buz, ışın), parlayan Göktürk damgası rünleri, ışık kanatları, yörünge küreleri, ışıltılar ve ruh dumanı. Bu öğeler evrimle birlikte artıyor; efsaneviler ışın aurası ve yıldızlarla parlıyor.
- **Büyüyen kentler:** Liman, Derinkuyu, Korkent, Buzyaka, Şimşekkent, Sazkent, Ayışığı ve Ejderkent genişledi. Yeni mahalleler, daha çok ev, çeşmeli ve fenerli meydanlar ile süsler eklendi. Eski kayıtlar korunuyor; konum geçersizse en yakın boş kareye taşınıyor.

## v23 yenilikleri

- **Daha geniş görüş alanı:** Dünyada yakınlaştırma 1.28'den dikeyde 1.08'e, yatayda 1.0'a indi. Ekranda belirgin şekilde daha çok yer görünüyor.
- **Konuşan kişi yanına gelir:** Bir hikâye konuşmasında konuşan kişi uzaktaysa önce yürüyüp yanına geliyor (engellerin etrafından dolaşarak), sana dönüyor, sonra konuşuyor. Oyunun başında Bilge Ayşe artık uzaktan değil, yanına gelip konuşuyor.
- **Dolaşan kasabalılar:** Sıradan kasabalılar (dükkân sahibi, eğitmen ya da hikâye kişisi olmayanlar) yerlerinin etrafında kendi kendilerine dolaşıyor ya da etrafa bakınıyor. Dışarıda en fazla 2, ev içinde en fazla 1 kare uzaklaşıyorlar. Kapılara basmıyorlar ve yolunu kesmiyorlar. Konuşurken, menüdeyken ve namazda duruyorlar.

## v22 yenilikleri

- **İç mekânlar ekrana sığıyor:** Cami, ev, çarşı, şifahane, konak ve arenada yakınlaştırma odanın tamamı görünecek şekilde otomatik hesaplanıyor. Camideki abdest muslukları gibi köşeler artık ekran dışında kalmıyor. Oda yine sığmazsa kamera o yönde oyuncuyu takip ediyor.
- **Daha büyük yön tuşları:** Dikeyde 178 px'e, yatayda 166 px'e kadar büyüdü. A/B tuşları da büyüdü. MENÜ tuşu sol üst köşeye taşındı, böylece yön tuşlarıyla çakışmıyor.
- **Ana menüye dönüş:** Menüdeki "Ana Menü" kartı oyunu kaydedip başlık ekranına dönüyor. Oradan "Devam Et" ile kaldığın yerden sürdürebilirsin.

## v21 yenilikleri

- **Yön tuşları geri geldi (joystick kaldırıldı):** Altın çerçeveli, ortası sekiz köşeli yıldızlı Osmanlı tarzı bir yön tuşu var. Parmağını kaldırmadan başka yöne kaydırınca karakter hemen o yöne döner ve yürür. Parmak tuşun dışına taşsa da takip devam eder. Ortadaki küçük ölü bölge ve eksen değişimindeki hafif gecikme titremeyi önler.
- **Yatay ekran için ayarlandı:** Tuş boyutu ekran yüksekliğine göre küçülüyor (138/124/110 px). Yön tuşu ile A/B tuşları çentik ve güvenli alan payına göre konumlanıyor. Dikeyde MENÜ tuşuyla çakışmıyor.
- **Osmanlı tarzı savaş arayüzü:** Lacivert-altın tezhipli can kutuları (çini şerit, köşe gülleri, kırmızı mühür seviye rozeti, altın CAN madalyonu). Komut paneli yıldız desenli ve altın çerçeveli. Savaş/Çanta/Takım/Kaç tuşları altın kenarlı ve madalyon desenli. Hamle kartlarının çerçevesi altın.

## v20 yenilikleri

- **Yumuşak çizgiler:** Ottomonların dış konturu artık daha yumuşak, renkli bir tonda. Merdiven gibi kırılan kenar köşelerine yarı saydam ara pikseller ekleniyor. İç çizgiler daha ince ve daha açık. Gölge bantlarındaki tek piksellik tırtıklar temizleniyor.
- **Osmanlı tarzı menü:** Panel lacivert zemin üstünde sekiz köşeli yıldız deseni, altın tezhip çerçeve ve çini şeritlerle süslendi. Başlık altın bir kartuşta, Geri tuşu kırmızı bir mühür.
- **Yeni ana menü:** oyuncu kartı (ad, unvan, akçe, rozet, defter, oyun süresi), canlı takım şeridi (can çubuklarıyla), her bölüm için renkli madalyon ikonlu kartlar ve alt bilgiler (sıradaki namaz vakti, bulunduğun yer, görev özeti…). Yatay ekranda 4 sütunlu düzen.

## v19 yenilikleri

- **Yeni anatomi motoru:** Ottomonlar artık daire ve üçgenlerden değil, omurgaya giydirilmiş "deri" eğrilerinden (Catmull-Rom) çiziliyor. Her gövde bir iskelet hattı ve kalınlık profiliyle oluşuyor; bacaklar eklemli, kollar dirsekli.
- **12+ iskelet tipi:** dört ayaklı (kurt, at, geyik, fil, timsah, kirpi, zürafa… 22 varyant), kuş (kartal, baykuş, penguen, tavus…), dik gövdeli, iki ayaklı, ruh/hayalet, bitki, böcek/örümcek/akrep, kurbağa, nesne (kandil, semaver, davul, kılıç, dişli…), balık/yunus/vatoz, yılan/denizatı, salyangoz, balçık, ahtapot/denizanası.
- **Parametrik parçalar:** 11 kulak, 8 boynuz, 14 kuyruk, 7 kanat, 9 ayak ve 9 el tipi; her parametre (uzunluk, açı, kıvrım) Ottomon başına tohumlanıyor. Böylece aynı kulak/kol tipi bile iki Ottomonda aynı görünmüyor.
- **Profil kafa:** burun/gaga uzunluğu, yele, favori, hortum, diş/fildişi, tepe süsü (kavuk, sorguç, hilal, hale…).
- **13 desen:** şerit, kaplan, benek, halka, pul, zırh, rumi, çini…
- 500 Ottomonun tamamı yeni motorla yeniden tasarlandı. Hiçbir iki Ottomonun tarifi aynı değil. Bir Ottomonun çizimi ortalama 6 ms sürüyor.

## v18 yenilikleri
- **Uzun çimenler büyüdü:** Yabani otlar artık yerde düz bir leke değil; dik duran, rüzgârda salınan, karakterin bacaklarını saklayan ot tutamları.
- **Savaşta görüş alanı daraldı:** Savaş kamerası biraz daha yakın (yakınlaştırma 1.14).
- **Evrim gösterisi:** "…evrimleşiyor!" der demez ekran kararır; Ottomon renkli bir hâle içinde süzülür, dönen altın Osmanlı yıldızı (sekiz köşeli geçme) belirir, yükselen kıvılcımlar ve zemin halkaları çıkar; dönüşüm sırasında da yıldız süslemesi döner ve sonda genişleyerek söner. Evrim sırasında joystick ve butonlar gizlenir.
- **Osmanlı müziği:** Müzik motoruna üç saz eklendi: **ney** (nefes sesi ve titreşimle), **zurna** (genizden, parlak), **kanun** (mızrapla çekilen tel). Mehter davul usulü (kös, nakkare, zil), sakin aksak usul ve Uşşak'ın koma sesi eklendi.
  - Başlık: Hicaz makamında ney taksimi havasında.
  - Kasaba: Uşşak makamında ney ve kanun.
  - Rota: Hicaz'da kanun.
  - **Savaş: yeni, akılda kalan mehter marşı** (zurna, kös, nakkare, zil). Eğitmen ve büyük savaşlarda daha hızlı ve sert Hicaz mehterleri.
  - Diğer bölgelerin melodileri ney, kanun ya da zurna ile çalıyor.
- **Fırlatma kolu:** Savaş başında karakter kolunu geriye alır, öne doğru savurur ve küreyi elinden bırakır; savurma izi görünür, sonra karakter çekilir.

## v17.1

- **Daha dar görüş alanı:** Dünyada kamera yaklaşık %28 daha yakın; karakter, binalar ve yollar daha büyük görünüyor, ekranda daha az alan görünüyor. Savaş ekranı aynı kaldı.
- Dikey ekranda sol kenarda beliren açık renkli şerit düzeltildi.

![v17.1 görüş alanı](ekran/v17-1-gorus-alani.png)

## v17 yenilikleri

- **Tam ekran:** Oyun artık telefonun bütün ekranını kaplıyor; durum ve gezinme çubukları gizleniyor (kenardan kaydırınca geçici görünür). Dikeyde dünya yukarı doğru ufka ve gökyüzüne kadar uzanıyor, yatayda yanlara genişliyor. Savaş arenası da ekranın tamamına yayılıyor.
- **Saydam kontroller oyunun üzerinde:** Ayrı bir buton alanı yok. Joystick sol altta, A/B sağ altta, MENÜ altta ortada; hepsi yarı saydam ve basınca belirginleşiyor. Konuşma kutusu kontrollerin üstünde duruyor.
- **Savaşta:** Kontroller gizleniyor; komut ve hamle menüsü sahnenin alt kısmında (yatayda sağda) yarı saydam bir alanda çıkıyor. Menüler köşedeki ✖ ile kapatılıyor.
- **Belirgin mermiler:** Uzaktan saldırılar artık hedefe gerçekten uçarak gidiyor. Ateş, arkasında alev ve duman bırakan bir kuyruklu yıldız gibi; su damlalar saçarak, yaprak dönerek, kaya toz kaldırarak, buz kar taneleri bırakarak, elektrik kıvılcım ve şimşekle uçuyor. Mermilerin parlak bir kuyruğu ve zeminde gölgesi var. Yakın dövüş hamlelerinde saldırandan hedefe hız çizgileri çiziliyor.
- Mini harita ve vakit göstergesi ekranın sağ üst köşesine yapışık.

![v17 tam ekran dünya](ekran/v17-tam-ekran-dunya.png)
![v17 tam ekran savaş](ekran/v17-tam-ekran-savas.png)
![v17 mermiler](ekran/v17-mermiler.png)

## v16 yenilikleri

- **Yazısız hamleler:** Bir yetenek kullanıldığında savaş ekranında artık hiçbir yazı çıkmıyor. Büyük hamle adı şeridi, "X, Y kullandı!" mesajı ve uçuşan "KRİTİK!", "ÇOK ETKİLİ!", hasar sayısı yazıları kaldırıldı. Hamlenin tipi renkle, gücü efektle anlaşılıyor; can çubukları hasarı gösteriyor.
- **2.5D hamle animasyonları:** Saldıran ottomon derinlikte rakibine doğru atılıyor. Oyuncu tarafı ileri giderken uzaklaşıp küçülüyor, rakip öne atılırken büyüyor. Gölgeler yaratıkla birlikte zeminde kayıyor, zıplayınca küçülüyor.
- **Belirgin efektler:**
  - Hamle başlarken saldıranın platformunda tip renginde bir zemin halkası ve ışık sütunu yükseliyor.
  - Parçacıklar parlak bir ışıma (bloom) ile çiziliyor ve derinliğe göre ölçekleniyor: yakındakiler büyük, uzaktakiler küçük.
  - Ateş topu, su topu gibi uçan mermilerin zeminde gölgesi var.
  - Her vuruşta hedefin ayağında yere yatık bir şok dalgası ve zemin tozu oluşuyor; kamera darbe yönüne kısa bir itki yapıyor.
  - Çok etkili vuruşlar tip renginde ışık patlaması ve çift şok halkasıyla, kritik vuruşlar altın yıldız patlamasıyla, az etkili vuruşlar sönük gri tozla belli oluyor.
- Ekran sarsıntısı artık kameranın içinde yapılıyor; sarsılırken kenarlarda siyah boşluk kalmıyor.

![v16 hamle efektleri](ekran/v16-hamle-efektleri.png)

## v15 yenilikleri

- **2.5D savaş ekranı:** Arenanın zemini perspektifle çiziliyor: ufka doğru uzayan çimen, kum, karlı ova, kaldırım, mermer ya da kor zemin. Ottomonlar kalın, gölgeli 3D platformların üstünde duruyor. Yanlarda derinliğe göre büyüyüp küçülen ağaçlar, çam, palmiye, kaya, kristal, fener, mezar taşı ve sütunlar var. Uzak manzara ufukta pusa karışıyor.
- **Sinematik savaş kamerası:** Savaş başında kamera rakibe yakınlaşıp sonra sahneye açılıyor. Savaş boyunca hafifçe salınıyor; saldırılarda vurulan tarafa doğru kısa bir yakınlaşma yapıyor.
- **Daha yavaş yürüme:** Karakter artık daha sakin bir hızla yürüyor (kare başına 165 ms yerine 220 ms).
- **Koşu yalnızca B ile:** Joystick'i sonuna kadar itmek artık koşturmuyor; koşmak için B tuşunu basılı tutman gerekiyor.
- Ayarlardaki "2.5D görünüm" seçeneği kapatılırsa savaş ekranı da eski düz görünüme döner.

![v15 çayır savaşı](ekran/v15-savas-cayir.png)
![v15 savaşlar](ekran/v15-savas-bolgeler.png)

## v14 yenilikleri

- **2.5D dünya:** Zemin eğik bir kamerayla perspektif olarak çiziliyor. Uzak yerler küçülüyor, yakın yerler büyüyor. Ağaçlar, kayalar, fenerler, tabelalar, çitler, sandıklar, binalar, insanlar ve ottomonlar zemine dik duruyor. Ufukta hafif hava sisi var, bina gölgeleri zemine düşüyor, iç mekânlar küçük bir maket gibi görünüyor.
- Oyuncunun önündeki bina, minare ya da ağaç onu örtünce yarı saydam oluyor; ağaç arkasında kalan oyuncunun silueti görünüyor.
- **Haritalar süslendi:** Çimenlerde çiçekler, ot tutamları ve çakıllar var. Karda kar tümsekleri ve buz kristalleri, kumda deniz kabukları, bataklıkta sazlar, mağarada kristaller, volkanda korlar görülüyor. Kelebekler uçuşuyor, evlerin bacalarından duman tütüyor.
- **Yumuşak yürüme:** Kamera oyuncuyu yumuşakça izliyor ve kareler arasında duraksamadan akıcı biçimde yürünüyor.
- **Camiler kent merkezinde:** 8 kentte cami en merkezî yere taşındı. Yollar ve kapı önleri açık kalacak biçimde denetleniyor. Derinkuyu yeraltı kenti olduğu için camisi yerinde kaldı.
- **Mini harita:** Sağ üstte cami (hilal), şifahane (artı), yenilmemiş eğitmenler ve oyuncu görünüyor. **Mini haritaya dokununca hızlı yolculuk** açılıyor: gezdiğin kentlerin camisinin önüne anında gidebilirsin.
- **Joystick:** Yön tuşlarının yerine sanal joystick geldi. Menülerde de çalışıyor. (v15'ten beri koşmak için B tuşu kullanılıyor.)
- Ayarlara "2.5D dünya görünümü" ve "Mini harita" aç/kapa seçenekleri eklendi.

![v14 kasaba](ekran/v14-kasaba-25d.png)
![v14 Korkent](ekran/v14-korkent.png)
![v14 iç mekân](ekran/v14-icmekan.png)
![v14 hızlı yolculuk](ekran/v14-hizli-yolculuk.png)

## v13 yenilikleri

- **Bütün Ottomonlar baştan tasarlandı (174 soy, 500 tür).** Yeni, önden bakan, simetrik ve süslemeli bir fantastik yaratık stili geldi.
- Gerçek eşyalar ya da hayvanlar artık birebir Ottomon olarak çizilmiyor (yüzlü semaver, mantar, kutu ve benzerleri yok). Gerçek dünyadan yalnızca **motif** alınıyor: boynuz, yele, kristal, alev tacı, rumi/çini desenleri gibi.
- Her evrim aşaması belirgin biçimde farklı: 1. aşama küçük ve sevimli, 2. aşamada yeni uzuvlar ve yeni bir gövde biçimi, 3. aşama büyük, heybetli ve süslemeli.
- Çok başlı Ottomonlarda (İkibaş, Beşbaş, Yelbegen…) ek başlar artık gerçekten görünüyor. Tepegöz tek gözlü.
- Savaşta arkadan görünüşte karın deseni artık sırtta çizilmiyor.

![v13 Ottomonlar 1](ekran/v13-ottomonlar-1.png)
![v13 Ottomonlar 2](ekran/v13-ottomonlar-2.png)
![v13 savaş](ekran/v13-savas.png)

## v12 yenilikleri

- **Yeni çizim motoru:** Ottomon çizimleri baştan yazılan bir motorla (`js/tasarim.js`) yeniden çiziliyor. Eski şablonlu yüz ve gövdeler kaldırıldı.
  - Her parça (gövde, baş, bacak, kanat, kuyruk) önce koyu bir siluet olarak çiziliyor, sonra hücre gölgesi ve ışık katmanları üst üste kırpılıyor.
  - Renkler 5 tonlu, ton kaymalı rampalardan geliyor: gölgeler mora ya da maviye, ışıklar sarıya kayıyor.
  - Görüntü küçük bir palete oturtuluyor ve tek piksellik çıkıntılar temizleniyor. Kontur seçici: dış çizgi komşu rengin koyusu, alt ve sağ kenarda daha da koyu.
- **174 soyun tasarımı yenilendi** (`js/tasarim_veri.js`). Her soy kendi silueti, paleti ve özellikleriyle tek tek tasarlandı.
  - 17 beden planı var: tombul yavru, dört ayaklı, iki ayaklı, kuş, balık, yılan/ejder, ruh, dev, böcek, eşya ruhu, ahtapot, kıskaçlı, salyangoz, örümcek, denizatı, vatoz ve kırkayak.
  - Ayrıca 100'e yakın eşya çizici var; nazar boncuğu, semaver, çini, saz, usturlap ve kilim bunlardan birkaçı.
- **Evrimler artık gerçekten farklı:** Aşamalar arasında yalnızca boy ve renk değişmiyor; beden planı, uzuvlar, göz biçimi ve aksesuarlar da değişiyor.
  - 1. aşama: küçük, iri ve parlak gözlü, açık renkli.
  - 2. aşama: yeni bir gövde ile yeni uzuvlar ve badem gözler.
  - 3. aşama: büyük ve dramatik, keskin bakışlı, koyu ve doygun renkli; taç, hale, kristal ya da aura gibi süsler taşıyor.
- **Efsaneviler** (Zümrüdüanka, Şahmeran, Tulpar, Bozkurt, Umay…) kendilerine özgü tasarımlarla ve gövdelerinin ardındaki aura yaylarıyla çiziliyor.
- Savaş ön ve arka görüntüleri, takipçi ottomon, defter siluetleri ve evrim ekranı yeni motoru kullanıyor. Bir tasarım bulunamazsa eski çizim yedek olarak devreye giriyor.

## v11 yenilikleri

- **Sekiz kent, sekiz rozet:** Her rozet artık kendi kentinde alınır. Kentler sırasıyla Liman Kenti, Derinkuyu Kenti (Kristal Mağarası'nın içindeki yeraltı kenti), Korkent, Buzyaka Kenti, Şimşekkent, Sazkent, Ayışığı Kenti ve Ejderkent. Her kentte er meydanı, şifahane, çarşı ve cami var. Usta Demir artık Derinkuyu'nun yeraltı er meydanında bekliyor.
- **Kademeli zorluk:** Ustaların takımı 3'ten 6 ottomona kadar büyür, seviyeleri düzenli artar (14 → 60). Rozet sırası ilerledikçe soy (IV) ve emek (EV) puanları yükselir. Rakipler etkili hamleyi daha sık seçer, etkisiz hamleden kaçınır ve canları azalınca kendilerini iyileştirmeye daha çok yönelir. Sıradan eğitmenler de rozet sayısına göre biraz güçlenir.
- **Belirgin hamleler:** Her hamlede, hamlenin tip renginde kayan büyük bir afiş çıkar (tip etiketi, hamle adı, güç çubukları). Saldıranın çevresinde tip renginde parıltı belirir, ekran kenarları tip rengine bürünür ve hedefte renkli bir halka açılır.
- **Yumuşak yürüyüş:** Adım arasındaki zıplama kaldırıldı. Bacak ve kol salınımı yumuşatıldı, takipçi ottomonun sekmesi azaltıldı.

## v10 yenilikleri
- **Beş vakit namaz:** Oyun, cihazın saatine göre gerçek namaz vakitlerini hesaplıyor (Ezan Vakti uygulamasındaki Diyanet yöntemi: imsak 18°, yatsı 17°, temkinler dahil). 81 ilden biri seçilebiliyor; varsayılan İstanbul.
  - Dünya ekranının sağ üstünde içinde bulunulan vakit ve sıradaki vakte kalan süre görünüyor. Kılınan vakitte ✓ çıkıyor.
  - Vakit girince ekranın altında bir bildirim çıkıyor ve yumuşak bir çan çalıyor (ezan taklit edilmiyor). Bildirim de gösterge de Menü → 🕌 Namaz'dan kapatılabiliyor.
  - Menü → 🕌 Namaz: bugünün vakitleri, namaz defteri (son günlerde hangi vakitlerin kılındığı), şehir seçimi.
- **Camiler ve mescitler:** Dört şehre (Gündoğdu, Liman Kenti, Şimşekkent, Ayışığı Kasabası) kubbeli, minareli büyük birer cami kondu. Dört meydan bölgesine (Kızıl Volkan, Karlı Zirve, Sisli Bataklık, Ejder Zirvesi) tek kubbeli birer mescit kondu.
  - Dış görünüşte kurşun kaplı ana kubbe, yarım kubbeler, pencereli kasnak var. Bunlara şerefeli ve külahlı minareler, hilalli alemler, sütunlu son cemaat yeri revakı ve çini kuşaklı taç kapı eşlik ediyor.
  - İçeride çinili mihrap, mermer minber, vaaz kürsüsü, hat levhaları, saf saf seccade desenli halı, rahleler, abdest muslukları ve kandilli avize var.
  - İçeride İmam Efendi, Müezzin Efendi ve cemaat bulunuyor. Müezzin sıradaki ezanın saatini söylüyor, cemaat sohbet ediyor.
- **Cemaatle namaz:** Vakit girdiğinde önce girişin yanındaki musluklarda abdest alınıyor, sonra İmam Efendi ile konuşuluyor.
  - Herkes imamın arkasında saf tutuyor. Her rekâtta kıyam, rükû, kavme, secde ve celse sırayla oynatılıyor; ilk ve son oturuşla selamla bitiyor. Rekât sayısı farza göre: Sabah 2, Öğle 4, İkindi 4, Akşam 3, Yatsı 4.
  - Cuma günü öğle vakti Cuma namazı kılınıyor: önce kısa bir hutbe okunuyor, sonra 2 rekât kılınıyor.
  - Namazdan sonra ottomonlar dinleniyor. Bazen cemaatten biri ikramda bulunuyor; Cuma günü avluda hediye dağıtılıyor.
  - Bir günde beş vaktin hepsi kılınırsa İmam Efendi bir Canlandırma Otu veriyor.
  - Kılınan vakitler defterde tutuluyor. 1, 10, 40 ve 100 vakitte unvan kazanılıyor; unvan Kâşif Kartı'nda görünüyor.
- **Ayrıntılı dünya karakterleri:** Bütün insan karakterler iki kat çözünürlükte (32×40) baştan çizildi. Yüzlerde kaş, göz parıltısı, burun ve yanak var. Kıyafetlerde kıvrımlı şalvar, altın şeritli ve düğmeli kaftan, sırma işlemeli yelek, düğümlü kuşak ve çapraz kayışlı çanta var. Başlıklar da yenilendi: püskülü yürürken sallanan fes, sarılı kavuk, oyalı yemeni, kaşıklıklı börk ve tüylü kalpak.
- **Ayrıntılı binalar:** Bütün binalar iki kat çözünürlükte çiziliyor. Kiremit oluklarında ışık ve gölge, ahşapta damar, kapılarda tahta aralıkları ve pirinç tokmaklar var. Camlarda yansıma, taşlarda doku var; kubbe kaburgaları parlıyor. Pencere önlerinde çiçek saksıları, kapı önlerinde basamak taşları var. Dünya artık 2× tamponda çiziliyor (yaklaşık 1,7 ms/kare).
- Eski kayıtlar korunuyor. Bazı mahallelerde bir evin yerine cami yapıldı; o evin içinde kaydedilmiş bir oyun açılırsa oyuncu caminin önüne alınıyor.

## v9 yenilikleri
- **Ayrıntılı ottomon çizimleri:** 500 ottomonun hepsi artık iki kat çözünürlükte çiziliyor (ön görünüş 128×128, savaştaki sırt görünüşü 168×168). Savaş, evrim ve başlık ekranları bu ayrıntıyı gösterebilmek için 2× tamponla çiziliyor; dünya haritası hız için eskisi gibi kalıyor.
- **El çizimi sprite tarzı:** Çizim sırasında her parça (gövde, baş, bacak, kol, kuyruk, kanat, göz) ayrı ayrı izleniyor. Önde duran büyük parçaların çevresine koyu iç kontur çekiliyor, dış kontur kalınlaştı. Işık sol üstten geliyor; soğuk tonlu gölge bantları ve parlama noktaları eklendi.
- **Daha temiz desenler:** Kuşak ve sırt desenleri artık yalnızca gövdeye uygulanıyor (başın üstünden geçmiyor); pul ve baklava desenleri yumuşatıldı.
- **Defter:** Hücreler büyüdü; ottomonlar artık kesilmeden, tam boy görünüyor.
- Görülen ottomonların resimleri oyun boştayken arka planda hazırlanıyor, defter hızlı açılıyor.

## v8 yenilikleri
- **Büyüyen dünya:** Bütün haritalar büyüdü. Başlangıç kasabası 40×33 kare, diğer bölgeler 32–40 kare genişliğinde. Her bölgenin çevresinde yeni mahalleler, korular, göletler, çiçek tarlaları ve uzun otluklar var. Haritalar arası geçişler korundu.
- **Evler:** Her bölgede yeni evler var; hepsine girilebiliyor ve içlerinde sohbet edilecek ev halkı yaşıyor (toplam 82 iç mekân).
- **Gizli bahçeler:** Her bölgede, duvar gibi görünen ağaçların arasından geçilen gizli bir bahçe var. İçinde değerli eşyalı bir sandık, meyve çalısı ve daha güçlü, evrimleşmiş vahşi ottomonlar çıkan otlar bulunuyor. Bahçe bulunana kadar haritada görünmez.
- **Yeni eylemler:**
  - **Sandık açmak:** İçinden ilerlemene göre eşya ve akçe çıkar.
  - **Meyve toplamak:** Çalılardan dut, ahududu ve alıç toplanır; çalılar zamanla yeniden meyve verir.
  - **Ağaç sallamak:** Ağaçtan meyve, akçe kesesi ya da vahşi bir ottomon düşebilir.
  - **Saklı eşyalar:** Kaya ve ağaç diplerinde parıldayan eşyalar bulunur.
  - **Peşinden yürüyen ottomon:** Takımındaki ilk ottomon seni takip eder; ona dönüp konuşabilirsin. Ayarlardan kapatılabilir.
  - **Köylü istekleri:** Her bölgede bir sakin belirli türden bir ottomon görmek ister; gösterirsen ödül verir.
  - **Bölge haritası:** Menüdeki "🗺️ Harita", yenilmemiş eğitmenleri, sandıkları ve çıkışları gösterir.
  - **Tabelalar ve kalabalık:** Bölgelere tabelalar, 38 yeni eğitmen ve 37 yeni sakin eklendi.
- **Gün döngüsü:** Telefonun saatine göre akşam kızıllığı ve fenerli gece karanlığı gelir (ayarlardan kapatılabilir).
- **Ottomon:** Oyunda artık "yaratık" değil, her yerde "ottomon" yazıyor.
- **Yeni isimler:** 151 evrim soyu, "-cık/-cik" ekli isimler yerine daha zarif adlar aldı (Kıvılay → Alazbörü → Kızılbörü, Billur → Billurkanat → Billurejder…). Kayıtlı oyunlar etkilenmez.
- **Çizim rötuşu:** Bütün ottomon çizimlerinde tek piksellik delikler ve çıkıntılar temizlendi, desen gürültüsü azaltıldı ve sol üstten ışık alan hacimli gölgelendirme eklendi. Çok küçük kalan ilk aşamalar büyütüldü.
- **Eski kayıtlar:** Eski kayıt otomatik olarak yeni harita düzenine taşınır.

## v7 yenilikleri
- **Ottomon bilgi ekranı düzeldi:** Hamleler artık en üstte; her hamlenin tipi, gücü, isabeti ve etkisi yazıyor, sıradaki öğrenilecek hamleler de görünüyor. İçerik kaydırılabiliyor (parmakla ya da yukarı/aşağı tuşlarıyla); yatay ekranda iki sütun.
- **Yatay oynama:** Telefonun otomatik döndürme kilidi açık olmasa bile oyun yan çevrilince döner. Ana menüde tek dokunuşla "📱 Yatay oyna / Dikey oyna" seçeneği var. Yatay ekranda menüler ve paneller geniş açılır, yön tuşlarını örtmez.
- **500 yaratık:** 52 yeni evrim soyu (156 yeni yaratık), her biri kendine ait yeni bir beden planıyla: Tesla kulesi, mıknatıs, şimşek ruhu, kırkayak, zürafa, hava balonu, deve, tavus kuşu, cin lambası, lale, kum saati, semaver, top, kovan, çini vazo, bukalemun, hilal, kalkan, yel değirmeni, kalamar, köpekbalığı, hayalet kadırga, ıstakoz, buzdağı, amonit, kunduz, yusufçuk, peygamberdevesi, kuyrukluyıldız, gezegen, kum kurdu, nar, kabak, sargılı, cadı kazanı, kale, dişli çark, yanardağ, gökkuşağı, yatağan, bağlama, üzüm, usturlap, ayna, uçan halı, kar küresi, çan, mehter kösü ve büyü kitabı. Her biri 3 aşamada biçim değiştirir.
- **Daha çok Elektrik türü:** 9 yeni Elektrik soyu (Bobincik → Teslahan, Mıknacık → Manyetar, Çakımcık → Gökçakan, Voltayak, Dikenvolt, Kıvılkarınca, Direkçik, Uçançık → Zeplinhan, Akımcık → Gerilimtimsah) ve 12 yeni elektrik hamlesi (Plazma Topu, Volt Hücumu, Manyetik Fırtına, Tesla Kafesi, Şarj...).
- **Yetenekler çeşitlendi:** 90'a yakın yeni hamle; çok vuruşlu (Tokat, Tohum Yağmuru), geri tepmeli (Öfke Nöbeti, Volt Hücumu), can yenileyen (Dinlenme, Kök Salma, Su Halkası, Meditasyon) hamleler. Artık her soyun kendine özgü bir öğrenme listesi var: tipine, ikinci tipine ve bedenine (kanat, pençe, boynuz, diken, kabuk, kuyruk) göre farklı hamleler öğrenir.
- **Savaş animasyonları:** Savaş başında eğitmen (ve sen) küreyi fırlatır; küre yay çizip yere değer, seker, havada açılır ve yaratık ışıktan bir siluet olarak çıkar. Vahşi yaratıklar yaprakların arasından kayarak gelir, efsaneviler karanlık ve şimşekle belirir. Yaratık değiştirirken kırmızı ışınla geri çağırma, güçlü hamlelerden önce tip renginde güç toplama, seviye atlayınca ışık halkaları, kazanınca sevinç zıplaması.
- **Evrim gösterisi:** Yaratığın tipine göre parçacık fırtınası (ateşte alevler, suda kabarcıklar, elektrikte şimşekler, buzda kar...), etrafında kapanıp çatlayan kristal koza, patlama ve evrim sonrası güç artışı özeti.

## v6 yenilikleri
- **Yatay ekran:** Telefonu yan çevirince oyun ortada, yön tuşları solda, savaş yazıları ve A/B tuşları sağda olacak şekilde yeniden dizilir. Ayarlar'dan "Ekran yönü: Otomatik / Hep yatay / Hep dikey" seçilebilir.
- **Soy Değeri (IV), Mizaç ve Emek Puanı (EV):** Her yaratık 0–31 arası gizli soy değerleriyle doğar, 12 mizaçtan birini taşır (bir değeri %10 artırır, birini %10 azaltır) ve yendiği yaratıkların en güçlü yanından emek puanı toplar (değer başına 252, toplam 510). Bilgi ekranında hepsi tablo hâlinde görünür.
- **Yeni yakalama animasyonu:** Küre yaratığa çarpar, havaya seker, havada kapağı açılır, ışık huzmesi yaratığı içine çeker, kapanıp yere düşer, iki kez seker ve sallanır.
- **Daha canlı yürüme:** Gerçek adım döngüsü (bacak açılması, kol sallama, gövde salınımı) ve koşarken/kumda/çimende adım tozu.
- **Su yaratıkları ve olta:** Gündoğdu Kasabası'ndaki Balıkçı Hasan Reis'ten olta al, suya bakıp A'ya bas; şamandıra dalınca hemen A'ya basarak yakala. Yalnızca suda yaşayanlar artık çimende çıkmaz; kurbağa, kaplumbağa, fok gibi hem karada hem suda yaşayanlar ikisinde de çıkar. Yeni 6 su soyu (18 yaratık) ve yeni gövdeler: Şişkocuk (balon balığı), Atçık (denizatı), Vatozcuk, İncicik (istiridye), Yunuscuk ve Balinacık (sırtında ada taşıyan Ummanbaba'ya evrimleşir). Orman, Ayışığı, Karlı Zirve, Şimşekkent ve Ejder Zirvesi'ne göletler eklendi; olta savaşları açık denizde geçer.
- **Bütün yaratıklar elden geçti:** Her soya kendine özgü desen (kaplan çizgisi, kilim baklavası, pul, halka, dalga, zikzak...), boy oranı ve aynı kalıbı paylaşanlara farklı kulak/kuyruk verildi. Evrimde imza büyür: yavruda sırtta silik iz, ikinci aşamada tam desen, son aşamada desen parıldar ve yaratığı gizemli bir hale sarar. Evrim gösterisi baştan yapıldı: içe çöken halkalar, ışık sütunu, hızlanan nabız, şok dalgası ve ışınlar.
- **Dünya haritası:** Göller yuvarlak kıyılı, sığdan derine geçen, köpüklü ve nilüferli; lav ve bataklık havuzları da aynı şekilde yumuşatıldı. Yolların kenarına ot saçakları, gündüz ışık huzmeleri, kelebekler ve kenar karartması eklendi.

## Özellikler
- **Osmanlı ve Türk mitolojisi esintisi (v5):** Kubbeli şifahaneler, çini panolar, kafesli pencereli cumbalı konaklar, tenteli bedesten çarşıları, tuğ ve sancaklı Er Meydanları (arenalar), kaldırım taşlı sokaklar, servi ağaçları, lale tarhları ve mermer çeşmeler. Fesli, kavuklu, yemenili, börklü karakterler; para birimi akçe.
- **Binaların içine girilebilir:** 27 bina, her birinin özenle döşenmiş iç mekânı var: kilimler, sedirler, mangallar, ocaklar, kitaplıklar, Emanet Sandığı, şifa havuzu. Konak sakinleri Dede Korkut, Tepegöz, Umay Ana, Ergenekon, Şahmeran, Nasreddin Hoca ve Karagöz-Hacivat gibi hikâyeler anlatır, ilk ziyarette hediye verir. Ustalar artık Er Meydanı'nın içinde bekler.
- **Savaş ekranı açık (v5.1):** Savaşta yazılar ve hamle seçimi ekranın altındaki kontrol alanında gösterilir; yaratıklar hiç örtülmez. Uzun otlar (çalılıklar) koyu, kenarlı ve rüzgârda salınan yapraklarla çok daha belirgin.
- **Yeni savaş düzeni ve grafikler (v5.2):** Savaş yazıları ekran ile tuşlar arasındaki ayrı, çini süslü bir şeritte; ne yaratıklar ne de A/B tuşları örtülür. Savaş arka planlarında güneş huzmeleri, ufuk pusu, derinlikli zemin, otlu/taşlı platformlar, vinyet ve süzülen ışık zerreleri; can kutuları altın çerçeveli.
- **Belirgin vuruşlar:** Darbe anında kısa duraksama, beyaz parlama, geri savrulma, darbe yıldızı, kıvılcımlar, güçlü ekran sarsıntısı, uçuşan hasar sayıları ("KRİTİK!", "ÇOK ETKİLİ!") ve can çubuğunda kırmızı iz.
- **Hikâye:** Gri Sis örgütü, efsanevi Kristal Ejderi'nin dört kristalini çalmaya çalışıyor. Rakibin Deniz ile birlikte sekiz ustayı yen ve diyarı kurtar.
- **14 bölge:** Gündoğdu Kasabası, Çayır Yolu, Fısıltı Ormanı, Liman Kenti, Sahil Yolu, Kristal Mağarası, Kızıl Volkan, Karlı Zirve, Rüzgâr Yaylası, Şimşekkent, Sisli Bataklık, Ayışığı Kasabası, Ejder Zirvesi ve Gök Tapınağı.
- **500 yaratık:** 163 evrim soyu (her biri 3 aşama) ve **11 efsanevi yaratık**. Evrimler gerçekten dönüşür: her aşamada boyut, gövde yapısı ve süsler belirgin biçimde değişir.
- **15 tip:** Normal, Ateş, Su, Bitki, Rüzgâr, Taş, Elektrik, Buz, Ruh, Ejder, **Hayalet, Karanlık, Zehir, Metal, Peri**. Hayalet türler yarı saydam, efsaneviler ışıltılı çizilir.
- **Efsaneviler:** Zümrüdüanka, Şahmeran, Tulpar, Bozkurt, Karakoncolos, Tepegöz, Yelbeğen, Umay, Erlik, Ayaz Ata ve Su İyesi. Baron Karasis yenildikten sonra diyarın dört bir yanında uyanırlar; her birinin kendine özel hamlesi vardır.
- **8 arena ustası ve 8 rozet**, 30'dan fazla eğitmen, Sis komutanları ve finalde efsanevi Kristal Ejderi.
- **100'den fazla hamle:** Her hamlenin kendi görsel efekti var. Yanık, felç, donma, uyku ve zehir durumları.
- **Atmosfer:** Gece kasabasında lamba ışıkları ve ateş böcekleri, bataklıkta sis, mağarada karanlık, gezinen bulut gölgeleri, kar ve kül.
- **Müzik:** 22 özgün chiptune parça (WebAudio ile üretilir); iç mekânlarda hicaz makamında bir ezgi, Er Meydanlarında mehter esintili bir marş.
- Yaratık yakalamak da takıma tecrübe puanı (TP) kazandırır (yenmenin yarısı kadar).
- Savaşta seçili hamle parlak çerçeve ve ▶ işaretiyle vurgulanır; altta tipi, gücü, isabeti ve etkisi yazar.
- Yaratık Defteri, market, Şifa Evi, yaratık kutusu, otomatik kayıt.

## Kontroller
Yön tuşları ile yürü, **A** konuş/seç, **B** geri (basılı tutunca koşar), **MENÜ** ana menü.
Klavyede: ok tuşları / WASD, Z = A, X = B, M = menü.

## Geliştirme
- `oyun/` — oyunun kendisi (HTML + JS). Tarayıcıda `oyun/index.html` açılarak da oynanabilir.
  - `js/veri.js` tipler, hamleler, eşyalar · `js/yaratiklar.js` yaratık soyları, efsaneviler ve tasarımları · `js/muzik.js` müzik · `js/grafik.js` piksel grafik üretimi · `js/osmanli.js` Osmanlı esintili binalar, iç mekân karoları ve kıyafetler · `js/icmekan.js` bina iç mekânları ve sakinleri · `js/efekt.js` hamle efektleri · `js/dunya.js` haritalar, NPC'ler, hikâye · `js/oyun.js` oyun motoru
- `araclar/haritalar.py` — haritaları üretip doğrular, `oyun/js/harita_veri.js` dosyasını yazar.
- `android/` — WebView tabanlı Android projesi. Derleme:
  ```
  cd android && ANDROID_HOME=/path/to/sdk ./gradlew assembleRelease
  ```
