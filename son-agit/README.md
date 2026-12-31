# Son Ağıt

Karanlık, hüzünlü bir aksiyon RPG'si. Android için yatay, dokunmatik, çevrimdışı.

Kral Ildır, ölen kızı Elâ gitmesin diye ağıtı yasakladı; kırk yıldır kimse ölemiyor. Sen adı okunmamış bir ağıtçısın: beş diyarda beş dizeyi toplayıp son ağıtı tamamlayacaksın.

- 3 sınıf: Yasbozan (kılıç), Gölgebiçen (hançer), Kandilci (asa)
- 5 perde, 40 ana bölge (çoğu iki aşamalı), 10 yan görev, köy, sonsuz Dipsiz Kuyu, 5 zorluk (Yas I–V)
- Demirhane (+15 yükseltme), nakışhane (özellik değiştirme, taş, efsane gücü), kandil ağacı, köy binaları, 60. seviyeden sonra Hatıra puanları

## Yapı

| Klasör | İçerik |
| --- | --- |
| `src/sim` | Oyun kuralları (three.js'siz; Node'da da çalışır) |
| `src/data` | Sınıflar, canavarlar, bölgeler, eşyalar, metinler |
| `src/render` | Işık, gölge, iskelet animasyonu, efektler |
| `src/ui`, `src/audio` | Arayüz ve ses |
| `android` | WebView kabuğu ve APK derleyici |
| `tools` | Derleme, model/ses üretimi, bot ve testler |

## Komutlar

```bash
npm install
node tools/build.mjs            # dist/ (--hizli: geliştirme)
bash android/derle.sh           # android/yapi/SonAgit.apk
tools/uc.sh 1 40                # üç sınıfla botu koştur: denge ve süre
node tools/harita_test.mjs 5 0  # her hedefe ulaşılabiliyor mu
node tools/dene.mjs oyun        # tarayıcı senaryosu (baslik, menu, hikaye, patron, kat, son)
```

İmza anahtarı (`android/sonagit.keystore`, `android/sifre.txt`) depoda **yoktur**. Güncellemelerin eski sürümün üstüne kurulması için aynı anahtar gerekir.

Ses kaynakları: `LISANSLAR.txt`.
