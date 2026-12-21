# Ruhdaş: Kadim Bağ

Sıra tabanlı, hikâyeli, 3 boyutlu canavar toplama oyunu (Android). Bu klasör Ezan Vakti uygulamasından tamamen bağımsızdır.

- 519 toplanabilir Ruhdaş, 14 element, 129 hamle, 10 bölge, 9 muhafız, 12 efsanevi
- Three.js (WebGL2); bütün modeller, dokular, müzik ve sesler kodla üretilir
- İnternet izni yoktur; kayıt cihazda tutulur

## Derleme

```sh
npm install
node build.mjs                      # oyunu android/app/src/main/assets/index.html içine paketler
echo "sdk.dir=/yol/Android/sdk" > android/local.properties
cd android && gradle assembleRelease # app/build/outputs/apk/release/app-release.apk
```

Gereksinim: Node 18+, JDK 17+, Android SDK 35.

`android/debug.keystore` bilinen parolalı bir **deneme** anahtarıdır; yalnızca güncellemelerin eski sürümün
üstüne kurulabilmesi içindir. Play Store'a yüklemeden önce kendi gizli anahtarınızı üretin.

## Kaynak

`data.js` canavar/hamle verisi · `mesh.js`, `creature.js` model ve animasyon · `world.js` bölgeler ve çizim ·
`story.js` hikâye · `battle.js` savaş kuralları · `fx.js`, `audio.js` efekt ve ses · `ui.js`, `main.js` arayüz ve oyun akışı ·
`anim.js` canavar hareketleri · `evo.js` evrim sahnesi · `poly.js` eski Android WebView uyumluluğu
