# Cihangir

On tarihsel devletin (Osmanlı, Selçuklu, Göktürk, Moğol, Babür, Çin, Japonya, Bizans, Viking, İngiltere) çarpıştığı, dokunmatik ekran için tasarlanmış gerçek zamanlı 3B strateji oyunu. Tek kişilik oyun tamamen çevrimdışıdır; arkadaşlarla internetten ya da aynı Wi‑Fi'de oynanır. Android 8 ve üzeri; tarayıcıda: <https://kerimgx.github.io/Ezan-vakti/cihangir/>

## Oyun

- **Dört çağ**: Oba, Beylik, Kale, Cihan. Her çağ yeni askerler açar. Köylülerle yiyecek, odun, altın ve taş toplayın; kurun, araştırın, savaşın.
- **Her devletin kendi karakteri**: farklı artı ve eksiler, sekizi özgün on üç asker türü, tarihine uygun kuşatma araçları (şahi topu, warwolf, helepolis, Hui‑hui mancınığı, zamzama, file yüklü gajnal…), kendi mimarisi, müziği ve Harikası.
- **Komutanlar**: her devletin üç tarihsel komutanı vardır (Osmanlı'da Fatih, Kanuni, Yavuz). Kale Çağı'nda biri seçilir; aynı anda tek komutan sahada olur, her birinin ayrı etkisi ve yeteneği vardır.
- **Sefer**: Söğüt'ten Fetih'e, Malazgirt'ten Panipat'a on bir görev. **Hızlı Savaş**: on iki harita, altı iklim, 1–3 rakip, beş zorluk. Üst düzeylerde yapay zekâ ordunuza göre asker seçer, köylülere baskın yapar, ezilince çekilir.
- **Arkadaşınla Oyna**: altı haneli oda koduyla 2–4 oyuncu, karşı karşıya ya da birlikte yapay zekâya karşı. Kopan oyuncu geri döner; kurucu giderse maç sürer.
- **On iki ayrı harita**: geniş ova, geçitli nehir, adalı göl, dağ geçidi, orman yolları, sığlıklarla bağlı adalar, kıstak, peribacası labirenti, çöl vahası, rampalı yayla, sönmüş yanardağ, deniz kıyısı. Hepsi tohumdan üretilir, oynanış ve kaynak düzeni birbirinden farklıdır.
- **Dört harita boyu** (176, 224, 272, 320 kare), ele geçirilen köyler, haydut kampları ve hazine sandıkları.
- **Ordu yönetimi**: dört düzen, üç duruş, devriye, kuleye sığınma, tehlike çanı, kıdem, yandan ve arkadan vuruş.
- **Görüntü**: geniş ışık aralığı (HDR), ışıma, ortam gölgelemesi, rüzgârda dalgalanan çim, iklime ve saate göre renk düzeni; hasar aldıkça büyüyen bina yangınları, parça parça çöken binalar; dört kalite düzeyi.
- **Gerçeğe yakın hareketler**: insanlar topuktan basıp parmak ucundan iterek yürür ve koşar; atlar hızına göre yürüyüş, tırıs ve dörtnala geçer; vuruşlar kalçadan başlayıp silaha ulaşır, darbe alan asker sarsılır. Basan ayak yerinde kalır, adım hızı birliğin gerçek hızına bağlıdır.
- **Menü renkleri**: ana menü ve savaş dışındaki ekranlar seçili devletin sancak rengine bürünür; zemin, düğme, madalyon, çerçeve ve logo birlikte değişir.
- **iOS ana ekranı**: oyun ekranın boyunu kendisi ölçer; uygulama alta alınıp geri açılınca görüntü esnemez, dokunuş kaymaz.
- **Sancaklar**: her devletin arması kendi sancaklarında, kale ve kışla bayraklarında, sancaktarlarında ve ele geçirdiği köylerde dalgalanır.
- **Gece ve gündüz**, seyrek ve ağır ağır gelip dinen yağmur, kar ve kum fırtınası; ağaç ve bina arkasındaki birlikler siluet olarak görünür.
- Surlar, kapılar, kuşatma araçları, savaş sisi, birlik grupları, otomatik kayıt.

## Dokunmatik oynanış

- **Sol başparmak** harita ve seçim (küçük haritanın dört köşesi, komutan ve üç birlik yuvası), **sağ başparmak** emirler. Köşedeki düğme her zaman *Bırak / Kapat / Vazgeç* olur. Ayarlar › Oynanış bölümünden düzen sol ele çevrilir.
- Tek parmak kaydırır, iki parmak yakınlaştırır; iki parmakla kısa dokunuş bir adım geri alır.
- Basılı tutunca büyüyen halka içindekileri seçer, basılıyken sürüklemek kutu çizer; çift dokunuş aynı türü seçer.
- *İnşa* ve *Eğit* her yerden çalışır; *Sürekli* bir birliği durmadan eğitir; köylü seçiliyken kaynak düğmeleri en uygun işi bulur.
- Tek kişilik oyunda duraklatma düğmesi oyunu dondurur, emir vermek serbest kalır.

`node tools/build.mjs && node tools/dokun.cjs 800 360` derlenmiş oyunu, `node tools/menu.cjs 800 360` başlangıç ekranını ve ana menüyü gerçek dokunma olaylarıyla dener (Playwright gerekir). Başlangıç ekranının görselini `tools/kapak` oyunun kendi motoruyla çizer.

## Klasörler

| Yol | İçerik |
| --- | --- |
| `src/sim` | Ekrandan bağımsız oyun mantığı: harita, yol bulma, savaş, ekonomi, yapay zekâ |
| `src/net` | Oda, şifreli kanallar (MQTT, WebRTC, yerel ağ) ve eşzamanlı oyun |
| `src/gfx` | three.js üzerinde özel gölgelendiriciler, örneklemeli çizim, arazi ve su, parçacıklar |
| `src/game`, `src/ui` | Oturum, sefer senaryoları, kayıt, arayüz ve dokunmatik girdi |
| `src/audio` | Müzik çalar (her medeniyete tek, sözsüz parça; menüde sürekli, savaşta başta çalıp yavaşça susar; künyeler) ve konumsal efektler; olayları sese `src/game/sesler.ts` çevirir |
| `public/gfx`, `public/snd` | Üretilmiş modeller ve dokular; gerçek kayıtlardan kurulmuş ses paketi (kaynaklar: `public/LISANSLAR.txt`) |
| `public/muzik` | Medeniyet başına bir sözsüz, gerçek müzik kaydı (kaynak ve lisanslar: `public/LISANSLAR.txt`) |
| `tools/art`, `tools/audio` | Bütün modelleri, dokuları ve ses paketini üreten, müzik kayıtlarını kesip düzeyleyen betikler (Blender Python, NumPy, FFmpeg) |
| `android` | WebView kabuğu |

## Derleme

```sh
npm install
npm run check                       # tür denetimi
npm test                            # görevler, yapay zekâ maçları, eşitlik ve ağ kopması senaryoları
node tools/build.mjs --android      # dist/ ve android varlıkları
cd android && gradle assembleRelease
```

## Tarayıcı sürümü

`node tools/build.mjs` çıktısı olan `dist/` sunucu gerektirmeyen bir sitedir ve `main` dalındaki `cihangir/` klasöründe yayınlanır. Bütün yollar görelidir. `?oda=KOD` bağlantısı katılma ekranını kodla açar. Aynı Wi‑Fi'de internetsiz oyun yalnız Android'dedir; tarayıcı ve telefon aynı internet odasında buluşabilir.

## Çok oyunculu nasıl çalışır?

Her cihaz aynı simülasyonu çalıştırır; ağdan yalnız emirler geçer. Kurucu emirleri adımlara dizer, diğerleri aynı adımda işler. Bunun için oyun mantığı bütün cihazlarda bit bit aynı sonucu vermelidir: `src/sim` içinde `Math.random`, `Math.sin` ve benzerleri kullanılmaz (`dm.ts`). Durum özetleri düzenli karşılaştırılır, fark çıkarsa kurucunun durumu yeniden yüklenir.

Paketler oda kodundan türetilen anahtarla (AES‑GCM) şifrelenir. İnternette herkese açık MQTT aracıları buluşma noktasıdır, olabiliyorsa bağlantı WebRTC ile doğrudan kurulur. Aynı Wi‑Fi'de `Lan.java` UDP duyurusu ve TCP kullanır, internet gerekmez.

İmzalı sürüm için `CIHANGIR_KEYSTORE` ve `CIHANGIR_KEYSTORE_PASS` ortam değişkenlerini verin. İmza anahtarı depoda **yoktur**.

Hareketler elle, yürüyüş incelemelerindeki eklem açısı ve adım ölçülerine göre kuruldu (`tools/art/insan.py`, `tools/art/dort.py`, `tools/art/anim.py`); at yürüyüşü ve tırısı Eadweard Muybridge'in 1887 tarihli, kamu malı fotoğraf dizileriyle karşılaştırıldı. Hazır hareket kaydı (motion capture) kullanılmadı.

Yazı tipleri Metamorphous ve Alegreya Sans (SIL OFL 1.1), çizim kitaplığı three.js (MIT): `public/LISANSLAR.txt`.
