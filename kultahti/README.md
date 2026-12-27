# Kül Tahtı

Diablo 2 tarzında, dokunmatik, izometrik aksiyon RPG (Android). İnternetsiz çalışır, reklam ve hesap yoktur.

- `tools/derle.sh`: `art/` içindeki çizimleri atlasa paketler, `web/app.js` dosyasını üretir (`atlassiz` yalnız kodu derler).
- `npm test`: harita, eşya, kahraman ve savaş sınamaları. `node test/bot.js 1 2 3`: oyunu baştan sona oynayan bot (zorluk ölçümü).
- `node test/akis.cjs`: telefon boyutunda uçtan uca dokunmatik sınama. `node test/ekran.cjs <klasör>`: ekran görüntüleri.
- APK: önce `tools/derle.sh`, sonra `cd android && KT_ANAHTAR=<jks> KT_PAROLA=<parola> gradle assembleRelease`. İmza anahtarı depoda değildir; güncellemeler aynı anahtarla imzalanmalıdır.
- Çizimler PixelLab ile üretildi (`tools/pixellab.py`, `art/sayfa`); eksikler `tools/kes.py` ile türetildi. Lisanslar: `web/LISANSLAR.txt`.
