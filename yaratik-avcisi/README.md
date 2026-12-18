# Ottomon: Kristal Efsanesi

Türkçe, özgün bir yaratık toplama ve sıra tabanlı savaş oyunu. Tamamen piksel grafik, chiptune müzik ve hikâye içerir. Android için APK olarak paketlenir.

## Kurulum (Android)
`apk/Ottomon.apk` dosyasını telefona indirip açın ("Bilinmeyen kaynaklardan yükleme" izni gerekebilir). Önceki "Yaratık Avcısı" sürümünün üzerine güncelleme olarak kurulur.

## Özellikler
- **Osmanlı ve Türk mitolojisi esintisi (v5):** Kubbeli şifahaneler, çini panolar, kafesli pencereli cumbalı konaklar, tenteli bedesten çarşıları, tuğ ve sancaklı Er Meydanları (arenalar), kaldırım taşlı sokaklar, servi ağaçları, lale tarhları ve mermer çeşmeler. Fesli, kavuklu, yemenili, börklü karakterler; para birimi akçe.
- **Binaların içine girilebilir:** 27 bina, her birinin özenle döşenmiş iç mekânı var: kilimler, sedirler, mangallar, ocaklar, kitaplıklar, Emanet Sandığı, şifa havuzu. Konak sakinleri Dede Korkut, Tepegöz, Umay Ana, Ergenekon, Şahmeran, Nasreddin Hoca ve Karagöz-Hacivat gibi hikâyeler anlatır, ilk ziyarette hediye verir. Ustalar artık Er Meydanı'nın içinde bekler.
- **Savaş ekranı açık (v5.1):** Savaşta yazılar ve hamle seçimi ekranın altındaki kontrol alanında gösterilir; yaratıklar hiç örtülmez. Uzun otlar (çalılıklar) koyu, kenarlı ve rüzgârda salınan yapraklarla çok daha belirgin.
- **Yeni savaş düzeni ve grafikler (v5.2):** Savaş yazıları ekran ile tuşlar arasındaki ayrı, çini süslü bir şeritte; ne yaratıklar ne de A/B tuşları örtülür. Savaş arka planlarında güneş huzmeleri, ufuk pusu, derinlikli zemin, otlu/taşlı platformlar, vinyet ve süzülen ışık zerreleri; can kutuları altın çerçeveli.
- **Belirgin vuruşlar:** Darbe anında kısa duraksama, beyaz parlama, geri savrulma, darbe yıldızı, kıvılcımlar, güçlü ekran sarsıntısı, uçuşan hasar sayıları ("KRİTİK!", "ÇOK ETKİLİ!") ve can çubuğunda kırmızı iz.
- **Hikâye:** Gri Sis örgütü, efsanevi Kristal Ejderi'nin dört kristalini çalmaya çalışıyor. Rakibin Deniz ile birlikte sekiz ustayı yen ve diyarı kurtar.
- **14 bölge:** Gündoğdu Kasabası, Çayır Yolu, Fısıltı Ormanı, Liman Kenti, Sahil Yolu, Kristal Mağarası, Kızıl Volkan, Karlı Zirve, Rüzgâr Yaylası, Şimşekkent, Sisli Bataklık, Ayışığı Kasabası, Ejder Zirvesi ve Gök Tapınağı.
- **326 yaratık:** 105 evrim soyu (her biri 3 aşama) ve **11 efsanevi yaratık**. Evrimler gerçekten dönüşür: her aşamada boyut, gövde yapısı ve süsler belirgin biçimde değişir.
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
