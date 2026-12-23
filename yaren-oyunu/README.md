# Yaren: Sönen Fenerler

Anadolu masallarından ilham alan, tamamen özgün, Türkçe bir yaren (yaratık) dostluğu macerası. Tek başına çevrimdışı oynanır; istenirse bir arkadaşla çevrim içi oynanır.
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

## Arkadaşınla oyna

Oyuncular altı harfli bir oda koduyla (ya da `#oda=KOD` bağlantısıyla) buluşur; hesap ve oyun sunucusu yoktur.

- **Bağlantı** (`src/net`): Oda kodundan türetilen anahtarla (PBKDF2 → AES-GCM) şifrelenen iletiler, herkese açık MQTT aktarıcıları (`oda.js` içindeki `AKTARICILAR`) üzerinden gider; ağ izin verirse WebRTC ile doğrudan bağlantıya geçilir. Aktarıcılar ücretsiz genel hizmetlerdir, süreklilik güvencesi vermezler; bu yüzden birkaçı birden kullanılır.
- **Gezinti** (`arkadas.js`, `arkpanel.js`): aynı bölgede birbirini görme, yanına gitme, çağırma, hazır sözler, haritada yer.
- **Savaş** (`meydan.js` kurallar, `kopru.js` eşitleme, `meydansahne.js` sahne): düello, iki kişilik ikili savaş (yabani, hoca, reis) ve üç dalgalı Sis Nöbeti. İki cihaz aynı tohumla aynı kuralları yürütür, yalnızca seçimler ve halka sonuçları gider; her tur özet karşılaştırılır. Arkadaşın bağlantısı koparsa yarenini yapay oyuncu sürdürür.

Denemek için kendi aktarıcını verebilirsin: `window.YAREN_AG = { uc: ['ws://…'], rtc: false }`. Motorun denetimi: `node tools/dev/meydansim.mjs`.

## Klasörler

| Yol | İçerik |
| --- | --- |
| `src/game` | Kurallar, savaş, dünya gezintisi, olta (`olta.js`), vakitler (`vakit.js`), abdest ve namaz (`abdest.js`, `namaz.js`), cami hayatı (`camihayat.js`), su ve oda canlıları (`canli.js`), kayıt |
| `src/data` | Yarenler, hareketler, rakipler, hikâye (`story.js`, `story2.js`), yaşam alanları (`yasam.js`), eşya |
| `src/world`, `src/gfx` | Arazi, bölgeler, yollar (`yollar.js`), camiler (`cami.js`, `camiic.js`), gün ışığı (`gun.js`), duruşlar (`poz.js`), iç mekânlar (`rooms.js`, `mobilya.js`), modeller, parçacıklar |
| `src/net` | Arkadaş odası: aktarıcı bağlantısı, şifreleme, doğrudan bağlantı |
| `src/ui` | Arayüz, menüler, harita |
| `src/audio.js` | Müzik ve efekt çalar |
| `tools` | Model, ses, web ve APK üreticileri |
| `tools/dev` | Deneme oyuncusu (`bot.js`), ekran görüntüsü, yerleşim (`yer.cjs`) ve içerik (`elde.mjs`) denetimleri |
| `android` | WebView kabuğu, simge ve bildirim dosyası |

Modellerin, müziklerin ve metinlerin tamamı bu oyun için üretildi; dışarıdan yalnızca three.js ve fflate (MIT) ile Nunito, Baloo 2 ve Lemonada yazı tipleri (OFL) kullanıldı.
