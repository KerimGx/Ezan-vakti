# Âlemlere Rahmet

Hz. Muhammed'in (s.a.v.) hayatını anlatan yaklaşık 5 dakikalık kısa film. 1920×1080, 24 kare/sn, Türkçe seslendirme ve gömülü altyazı.

- **Film:** `alemlere-rahmet.mp4`
- **Tasvir yoktur:** Peygamber Efendimiz, ashâbı ve melekler hiçbir şekilde resmedilmez; filmde hiç insan figürü bulunmaz. Anlatım manzara, yapı, ışık ve yazıyladır.
- Uygulama bu klasörü kullanmaz; `index.html` ve `sw.js` değiştirilmemiştir.

## Metin kaynakları

| Bölüm | Kaynak |
|---|---|
| "Yaratan Rabbinin adıyla oku!" | Alak sûresi, 1 |
| "Üzülme, Allah bizimle beraberdir." | Tevbe sûresi, 40 |
| "Biz seni ancak âlemlere rahmet olarak gönderdik." | Enbiyâ sûresi, 107 |
| İsrâ | İsrâ sûresi, 1 |
| Vedâ Hutbesi bölümü | Ahmed b. Hanbel, *Müsned*, V, 411 |
| "Ne dinar bıraktı ne dirhem" | Buhârî, Vesâyâ, 1 |

## Yapım

Görüntüler `kaynak/` içindeki kodla üretilmiştir: 3B sahneler Blender/Cycles (`lib3d.py`, `shots.py`, `camel.py`), kurgu ve ışık HTML canvas (`comp.js`, `render.js`), müzik ve ortam sesleri numpy ile sentez (`music.py`, `mix.py`).
Seslendirme yapay sestir: Piper `tr_TR-fahrettin-medium` (CC0). Yazı tipleri: Amiri, Amiri Quran, Cormorant Garamond, EB Garamond (OFL).

Sıra: `voice.py` → `timeline.py` → `music.py` → `mix.py`; `shots.py <sahneler> lay 1920 10` ve `camel.py spr`; ardından `film.sh`. Ses modeli, yazı tipleri (`f/`) ve kara verisi (`web/`, world-atlas) depoda değildir. `voice.py` ses modelini `FILM_HOME` altında arar.
