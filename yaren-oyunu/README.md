# Yaren: Sönen Fenerler

Anadolu masallarından ilham alan, tamamen özgün, Türkçe ve çevrimdışı bir yaren (yaratık) dostluğu macerası.
On bir şehir, aralarında uzun yollar, 278 yaren, girilebilen 46 bina (on şehirde on ayrı büyük cami), sisin uğramadığı Mekke ve Kâbe, baştan sona umre, her şehirde yöresel evler, oyun ekibi ve zanaat ustası (`kultur.js`, `yore.js`, `ritim.js`), gün ve gece, beş vakit namaz, olta sistemi, zamanlama halkalı sıra tabanlı düellolar, fener ustaları, yan görevler ve hikâye sonrası içerik.

## Derleme

```bash
npm install
node tools/build-models.mjs      # 3B modeller        → assets/models.bin
node tools/build-portraits.mjs   # yaren portreleri   → assets/portreler.webp
python3 tools/build_audio.py     # müzik ve sesler    → assets/ses/   (numpy + ffmpeg)
node tools/build-web.mjs         # web sürümü         → dist/
ANDROID_HOME=... tools/build-apk.sh   # imzalı APK    → dist-apk/
node tools/build-site.mjs        # tarayıcıda oynanan site paketi → dist-site/
```

`assets/`, `dist/` ve `dist-apk/` üretilen dosyalardır, depoda tutulmaz. `build-apk.sh` eksik olanları kendisi üretir.

İmza anahtarı depoya girmez. `YAREN_KEYSTORE` ve `YAREN_KEYPASS` verilmezse `.cache/yaren.keystore` içinde yeni bir anahtar oluşturulur.
Telefondaki oyunu kayıt silinmeden güncelleyebilmek için hep aynı anahtar gerekir: ilk anahtarı sakla.

## Klasörler

| Yol | İçerik |
| --- | --- |
| `src/game` | Kurallar, savaş, dünya gezintisi, olta (`olta.js`), vakitler (`vakit.js`), abdest ve namaz (`abdest.js`, `namaz.js`), cami hayatı (`camihayat.js`), su ve oda canlıları (`canli.js`), kayıt |
| `src/data` | Yarenler, hareketler, rakipler, hikâye (`story.js`, `story2.js`), yaşam alanları (`yasam.js`), eşya |
| `src/world`, `src/gfx` | Arazi, bölgeler, yollar (`yollar.js`), camiler (`cami.js`, `camiic.js`), gün ışığı (`gun.js`), duruşlar (`poz.js`), iç mekânlar (`rooms.js`, `mobilya.js`), modeller, parçacıklar |
| `src/ui` | Arayüz, menüler, harita |
| `src/audio.js` | Müzik ve efekt çalar |
| `tools` | Model, ses, web ve APK üreticileri |
| `tools/dev` | Deneme oyuncusu (`bot.js`), ekran görüntüsü, yerleşim (`yer.cjs`) ve içerik (`elde.mjs`) denetimleri |
| `android` | WebView kabuğu, simge ve bildirim dosyası |

Modellerin, müziklerin ve metinlerin tamamı bu oyun için üretildi; dışarıdan yalnızca three.js ve fflate (MIT) ile Nunito, Baloo 2 ve Lemonada yazı tipleri (OFL) kullanıldı.
