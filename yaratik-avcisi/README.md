# Yaratık Diyarı: Kristal Efsanesi

Türkçe, özgün bir yaratık toplama ve sıra tabanlı savaş oyunu. Tamamen piksel grafik, chiptune müzik ve hikâye içerir. Android için APK olarak paketlenir.

## Kurulum (Android)
`apk/YaratikDiyari.apk` dosyasını telefona indirip açın ("Bilinmeyen kaynaklardan yükleme" izni gerekebilir). Önceki "Yaratık Avcısı" sürümünün üzerine güncelleme olarak kurulur.

## Özellikler
- **Hikâye:** Gri Sis örgütü, efsanevi Kristal Ejderi'nin dört kristalini çalmaya çalışıyor. Rakibin Deniz ile birlikte sekiz ustayı yen ve diyarı kurtar.
- **14 bölge:** Gündoğdu Kasabası, Çayır Yolu, Fısıltı Ormanı, Liman Kenti, Sahil Yolu, Kristal Mağarası, Kızıl Volkan, Karlı Zirve, Rüzgâr Yaylası, Şimşekkent, Sisli Bataklık, Ayışığı Kasabası, Ejder Zirvesi ve Gök Tapınağı.
- **96 yaratık:** 32 evrim soyu, her birinde 3 aşama. 10 tip (Normal, Ateş, Su, Bitki, Rüzgâr, Taş, Elektrik, Buz, Ruh, Ejder).
- **8 arena ustası ve 8 rozet**, 30'dan fazla eğitmen, Sis komutanları ve finalde efsanevi Kristal Ejderi.
- **~63 hamle:** Her hamlenin kendi görsel efekti var. Yanık, felç, donma, uyku ve zehir durumları.
- **Atmosfer:** Gece kasabasında lamba ışıkları ve ateş böcekleri, bataklıkta sis, mağarada karanlık, gezinen bulut gölgeleri, kar ve kül.
- **Müzik:** 20 özgün chiptune parça (WebAudio ile üretilir).
- Yaratık yakalamak da takıma tecrübe puanı (TP) kazandırır (yenmenin yarısı kadar).
- Yaratık Defteri, market, Şifa Evi, yaratık kutusu, otomatik kayıt.

## Kontroller
Yön tuşları ile yürü, **A** konuş/seç, **B** geri (basılı tutunca koşar), **MENÜ** ana menü.
Klavyede: ok tuşları / WASD, Z = A, X = B, M = menü.

## Geliştirme
- `oyun/` — oyunun kendisi (HTML + JS). Tarayıcıda `oyun/index.html` açılarak da oynanabilir.
  - `js/veri.js` yaratıklar, hamleler, eşyalar · `js/muzik.js` müzik · `js/grafik.js` piksel grafik üretimi · `js/efekt.js` hamle efektleri · `js/dunya.js` haritalar, NPC'ler, hikâye · `js/oyun.js` oyun motoru
- `araclar/haritalar.py` — haritaları üretip doğrular, `oyun/js/harita_veri.js` dosyasını yazar.
- `android/` — WebView tabanlı Android projesi. Derleme:
  ```
  cd android && ANDROID_HOME=/path/to/sdk ./gradlew assembleRelease
  ```
