# Ottomon: Sönen Fenerler

> Oyunun ilk adı "Yaren"di. Kodda, paket adında (`com.yaren.oyun`), kayıt anahtarlarında ve ağ adlarında `yaren` bilerek duruyor: değişirse eski kayıtlar ve üstüne kurma bozulur.

Anadolu masallarından ilham alan, tamamen özgün, Türkçe bir ottomon (yaratık) dostluğu macerası. Tek başına çevrimdışı oynanır; istenirse bir arkadaşla çevrim içi oynanır.
On beş diyar (dördü İkinci Kitap'la açılır), aralarında uzun yollar, 606 ottomon, girilebilen 64 iç mekân (13 büyük cami dâhil), sisin uğramadığı Mekke ve Kâbe, baştan sona umre, beş vakit namaz, her şehirde yöresel evler ve oyunlar.

2.0 ile gelenler: iki kitaplık hikâye, on üç gönül görevi, Vefa Postası, on dört fenerin kendine özgü sınavı, reis savaşları, ottomon sırtında yolculuk, kayık, hüner engelleri, toplama ve ocak, ilan tahtası, izler (başarımlar), hava durumu, iki kişilik etkinlikler ve yol gösteren görev izi.

2.2 ile gelenler: savaşta fiziksel ve yetenek hasarı, altı özellik, 48 yeni hareket ve her ottomonu ötekinden ayıran gelişim (aşağıda).

3.1 ile gelenler: Hayalet elementi ve 22 hayalet ottomon (çoğu yalnızca geceleri çıkar, bakılınca saklanır), "Sahipsizler Sofrası" görevi, iki gece efsanesi, türe göre değişen gözler, yeniden düzenlenen elementler ve defterde element sayfaları.

4.0 ile gelenler: efsaneler dışındaki her ottomon iki kez evrimleşir (261 yeni ottomon, efsaneler bir kez), defterde evrim zinciri, evrim sahnesi, baştan çizilen savaş efektleri (151 hareket, on nefes), evrilmiş bineklerle 85 binek.

## Savaş ve gelişim

Kurallar `src/data/ozellik.js` (özellikler, huylar, marifetler, yaradılış), `src/data/moves.js` (hareketler) ve `src/game/rules.js` içindedir; çok kişilik motor (`meydan.js`) aynı işlevleri kullanır.

- **Altı özellik:** Can, Güç, Yetenek, Savunma, Direnç, Hız. Fiziksel hareketlerde Güç ile Savunma, yetenek hareketlerinde Yetenek ile Direnç karşılaşır.
- **Yaradılış:** her tür fiziksele, yeteneğe ya da ikisine birden yatkındır; soy boyunca değişmez. Hareketlerin çoğunun öbür türden bir eşi vardır, tür kendine uyanı öğrenir.
- **Cevher:** doğuştan gelir, özellik başına 0-30 (±%9). Toplamına göre Ham, Sıradan, Parlak, Nadide, Eşsiz, Kusursuz. Tamamen şansa bağlıdır (ilk ottomon dahil) ve düşük değerler daha sıktır: yaklaşık 23 ottomondan biri Nadide ya da üstü doğar. Efsanelerin üç, ışıltılıların iki, sürü başlarının bir cevheri tamdır.
- **Emek:** savaşa giren ottomon, yendiğinin güçlü yanından emek kazanır; özellik başına en çok 100, toplam 240 (100 emek +%16).
- **Huy:** 25 huy; yirmisi bir özelliği %10 artırıp başkasını %10 azaltır.
- **Marifet:** 14 küçük hüner.
- **Talim eşyaları:** altı macun (10 emek), Arınma Şerbeti (emeği siler), Cevher Cilası (+6 cevher), Huy Çayı (huyu değiştirir).

2.2'den önceki kayıtlar açılırken `gelistir()` her ottomona seviyesine göre emek, ortalamanın üstünde cevher ve yaradılışına uygun bir huy verir. Arkadaşla oyunda herkes kendi seviyesiyle savaşır (2.2.1); yalnız sürpriz takım Sv 40'tır. Ağ sürümü (`SURUM`) 4: 2.2.1 ile eski sürümler birlikte oynayamaz. Denge ölçümü: `node tools/dev/sim.mjs [koşu] [zorluk]`.

## Derleme

```bash
npm install
# 3B modeller: her model bir kez pişirilir (.cache/yeni), sonra hepsi paketlenir. BPY: içinde bpy ve pillow kurulu python (pip install bpy pillow)
BPY=... node tools/yeni/pisir.mjs $(node tools/yeni/adlar.mjs)   # 713 model, uzun sürer
node tools/yeni/paket.mjs assets/models.bin                      # → assets/models.bin
node tools/efekt/cizim.mjs && python3 tools/efekt/paket.py       # savaş efekti dokuları → assets/efekt.webp, muhur.webp
BPY=... node tools/yeni/yuzey.mjs                                # taş, ahşap, kiremit... yüzey dokuları → assets/doku/
node tools/build-portraits.mjs   # ottomon portreleri   → assets/portreler.webp, portreler2.webp
python3 tools/build_audio.py     # müzik ve sesler    → assets/ses/   (numpy + ffmpeg)
node tools/build-web.mjs         # web sürümü         → dist/
ANDROID_HOME=... tools/build-apk.sh   # imzalı APK    → dist-apk/
node tools/build-site.mjs        # tarayıcıda oynanan site paketi → dist-site/
```

`assets/`, `dist/` ve `dist-apk/` üretilen dosyalardır, depoda tutulmaz. `build-apk.sh` eksik ses ve portreleri kendisi üretir; modeller ile yüzey dokuları önceden üretilmiş olmalıdır.

İmza anahtarı depoya girmez. `YAREN_KEYSTORE` ve `YAREN_KEYPASS` verilmezse `.cache/yaren.keystore` içinde yeni bir anahtar oluşturulur.
Telefondaki oyunu kayıt silinmeden güncelleyebilmek için hep aynı anahtar gerekir: ilk anahtarı sakla.

## Arkadaşınla oyna

Oyuncular altı harfli bir oda koduyla (ya da `#oda=KOD` bağlantısıyla) buluşur; hesap ve oyun sunucusu yoktur.

- **Bağlantı** (`src/net`): Oda kodundan türetilen anahtarla (PBKDF2 → AES-GCM) şifrelenen iletiler, herkese açık MQTT aktarıcıları (`oda.js` içindeki `AKTARICILAR`) üzerinden gider; ağ izin verirse WebRTC ile doğrudan bağlantıya geçilir. Aktarıcılar ücretsiz genel hizmetlerdir, süreklilik güvencesi vermezler; bu yüzden birkaçı birden kullanılır.
- **Gezinti** (`arkadas.js`, `arkpanel.js`): aynı bölgede birbirini görme, yanına gitme, çağırma, hazır sözler, haritada yer.
- **Savaş** (`meydan.js` kurallar, `kopru.js` eşitleme, `meydansahne.js` sahne): düello, iki kişilik ikili savaş (yabani, hoca, reis) ve Sis Nöbeti. İki cihaz aynı tohumla aynı kuralları yürütür, yalnızca seçimler ve halka sonuçları gider; her tur özet karşılaştırılır. Arkadaşın bağlantısı koparsa ottomonunu yapay oyuncu sürdürür.

- **Birlikte** (`src/game/ikili`): ottomon takası ve hediye, yarış, ikiz sınavlar, kartopu, saklambaç, olta yarışması, halay düeti, define, kamp. Yeni etkinlik `etkinlik({...})` ile kaydedilir.

Denemek için kendi aktarıcını verebilirsin: `window.YAREN_AG = { uc: ['ws://…'], rtc: false }`. Motorun denetimi: `node tools/dev/meydansim.mjs`.

## Klasörler

| Yol | İçerik |
| --- | --- |
| `src/game` | Kurallar, savaş, dünya gezintisi, olta (`olta.js`), vakitler (`vakit.js`), abdest ve namaz (`abdest.js`, `namaz.js`), cami hayatı (`camihayat.js`), su ve oda canlıları (`canli.js`), kayıt |
| `src/data` | Ottomonlar, hareketler, rakipler, hikâye (`story.js`, `story2.js`, `kitap2.js`, `gonul.js`, `yan2.js`, `posta.js`, `ani.js`), reisler (`reisler.js`), tarifler, ilanlar, izler, görev kaydı (`gorevler.js`), yaşam alanları (`yasam.js`), eşya |
| `src/world`, `src/gfx` | Arazi, bölgeler, yollar (`yollar.js`), camiler (`cami.js`, `camiic.js`), gün ışığı (`gun.js`), hava (`hava.js`), yeni diyarlar (`yeni/`), duruş ve hareket (`poz.js`, `insan.js`, `yaratik.js`, `jest.js`), iç mekânlar (`rooms.js`, `mobilya.js`), modeller, parçacıklar |
| `src/net` | Arkadaş odası: aktarıcı bağlantısı, şifreleme, doğrudan bağlantı |
| `src/ui` | Arayüz, menüler, harita |
| `src/audio.js` | Müzik ve efekt çalar |
| `tools` | Model, ses, web ve APK üreticileri |
| `tools/dev` | Deneme oyuncusu (`bot.js`), ekran görüntüsü, yerleşim (`yer.cjs`) ve içerik (`elde.mjs`) denetimleri; yürünebilirlik (`erisim.cjs`), görev botu (`gorevbot.cjs`), hız (`hiz.cjs`), tek ve iki kişilik senaryolar (`senaryo/`, `ow.cjs` ve `iki.cjs` ile koşulur) |
| `android` | WebView kabuğu, simge ve bildirim dosyası |

Modellerin, müziklerin ve metinlerin tamamı bu oyun için üretildi; dışarıdan yalnızca three.js ve fflate (MIT) ile Nunito, Baloo 2 ve Lemonada yazı tipleri (OFL) kullanıldı.
