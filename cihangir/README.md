# Cihangir

Altı tarihsel devletin (Osmanlı, Göktürk, Viking, Bizans, İngiltere, Japonya) çarpıştığı, dokunmatik ekran için tasarlanmış gerçek zamanlı 3B strateji oyunu. Tamamen çevrimdışı çalışır; Android 8 ve üzeri.

## Oyun

- **Dört çağ**: Oba, Beylik, Kale, Cihan. Köylülerle yiyecek, odun, altın ve taş toplayın; kurun, araştırın, savaşın.
- **Her devletin kendi karakteri**: farklı artı ve eksiler, iki özgün birlik, kahraman ve onun gücü, kendi mimarisi, müziği ve Harikası.
- **Sefer**: Söğüt'ten Fetih'e yedi görev. **Hızlı Savaş**: beş harita türü, beş iklim, 1–3 rakip, dört zorluk.
- Surlar, kapılar, kuşatma araçları, savaş sisi, birlik grupları, otomatik kayıt.

## Klasörler

| Yol | İçerik |
| --- | --- |
| `src/sim` | Ekrandan bağımsız oyun mantığı: harita, yol bulma, savaş, ekonomi, yapay zekâ |
| `src/gfx` | three.js üzerinde özel gölgelendiriciler, örneklemeli çizim, arazi ve su, parçacıklar |
| `src/game`, `src/ui` | Oturum, sefer senaryoları, kayıt, arayüz ve dokunmatik girdi |
| `src/audio` | Çift katmanlı müzik (sakin + savaş) ve konumsal efektler |
| `public/gfx`, `public/snd` | Üretilmiş modeller, dokular ve sesler |
| `tools/art`, `tools/audio` | Bütün modelleri, dokuları, müziği ve efektleri üreten betikler (Blender Python, NumPy) |
| `android` | WebView kabuğu |

## Derleme

```sh
npm install
npm run check                       # tür denetimi
npm test                            # görevler + yapay zekâ maçları
node tools/build.mjs --android      # dist/ ve android varlıkları
cd android && gradle assembleRelease
```

İmzalı sürüm için `CIHANGIR_KEYSTORE` ve `CIHANGIR_KEYSTORE_PASS` ortam değişkenlerini verin. İmza anahtarı depoda **yoktur**.

Yazı tipleri Metamorphous ve Alegreya Sans (SIL OFL 1.1), çizim kitaplığı three.js (MIT): `public/LISANSLAR.txt`.
